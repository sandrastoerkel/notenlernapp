// Rechenkern „Kadenz und Akkordsymbole“ (Welle Kadenz, AP 2; PLAN Welle Kadenz, Abschnitte 2, 3, 6 und 8): Vorräte =
// Formeln aus Abschnitt 2 für vz 2 bis 7, Z3 (Symbole stimmen), Z4 (Kadenz stimmt, Lage der Köpfe auch in 1–6), Knöpfe
// für jeden Eintrag, statKeys, Marken. Nachgerechnet mit music.js (Tonleiter, Halbtöne, spell), nie mit akkordSymbol
// selbst. Dazu die Nachprüfung C1 aus AP 1: symbolSvg ohne keySig bzw. ohne Säule über den Vorräten der Stufen 1–6.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  akkordSymbol, vorrat, kadenzVon, symbolKnoepfe, stufenKnoepfe, statOf, alleStatKeys, KADENZ_MIT_VZ, KADENZ_STUFEN,
  ART, SCHRITTE, CLEFS,
} from "../../src/packs/kadenz-kern.js";
import { tonarten, VZ_BEREICH, VZ_VOR } from "../../src/packs/dreiklang-kern.js";
import { N, LETTERS, gName, midi, pc, spell, staffPos, majorScale, MAJOR_KEYS, ROMAN } from "../../src/music.js";
import { symbolSvg, chordSvg, KADENZ_X } from "../../src/chord.js";

const VZS = [2, 3, 4, 5, 6, 7];
const NOS = [1, 2, 3, 4, 5, 6, 7, 8];
const li = (n) => LETTERS.indexOf(n.letter);
const gleich = (a, b) => a.letter === b.letter && a.acc === b.acc;
const halbtoene = (a, b) => pc(midi(b) - midi(a));
// Tongeschlecht aus den Halbtönen (Grundton–Terz, Terz–Quinte); null, wenn weder Dur noch Moll
const geschlecht = (notes) => {
  const a = halbtoene(notes[0], notes[1]), b = halbtoene(notes[1], notes[2]);
  return a === 4 && b === 3 ? "dur" : a === 3 && b === 4 ? "moll" : null;
};
// Symbol unabhängig von akkordSymbol: Name des Grundtons aus music.js, „m“ aus den Halbtönen
const symbolAus = (notes) => gName(notes[0]) + (halbtoene(notes[0], notes[1]) === 3 ? "m" : "");
// Dreiklang in Grundstellung: Buchstaben in Terzen über notes[0], Töne aufsteigend
const grundstellung = (notes) => notes.length === 3
  && (li(notes[1]) - li(notes[0]) + 7) % 7 === 2 && (li(notes[2]) - li(notes[0]) + 7) % 7 === 4
  && midi(notes[0]) < midi(notes[1]) && midi(notes[1]) < midi(notes[2]) && midi(notes[2]) - midi(notes[0]) === 7;
// Lage der Köpfe: tiefster −2 bis 4 (placeLow), alle −2 bis 8 (höchstens eine Hilfslinie unten, keine oben)
const lageOk = (notes, clef) => {
  const ps = notes.map((n) => staffPos(n, clef));
  return ps[0] >= -2 && ps[0] <= 4 && ps.every((p) => p >= -2 && p <= 8);
};
// Stufe deg (1 bis 7) der Dur-Tonleiter von k (Name, ohne Oktave)
const stufenTon = (k, deg) => majorScale(k.tonic)[deg - 1];
const T = (vz) => 2 * vz + 1;
// Stammton eines deutschen Namens („B“ ist H mit ♭, sonst der erste Buchstabe)
const stamm = (name) => (name[0] === "B" ? "H" : name[0]);

test("Kadenz AP 2: Vorräte = Formeln aus Abschnitt 2 für vz 2 bis 7 (1–4: 2 · (4 · vz + 6), 5–6: 12 · T, 7–8: 4 · T)", () => {
  for (const vz of VZS) {
    for (const no of [1, 2, 3, 4]) assert.equal(vorrat(no, vz).length, 2 * (4 * vz + 6), `${no} ${vz}`);
    for (const no of [5, 6]) assert.equal(vorrat(no, vz).length, 12 * T(vz), `${no} ${vz}`);
    for (const no of [7, 8]) assert.equal(vorrat(no, vz).length, 4 * T(vz), `${no} ${vz}`);
  }
  // Tabelle in Abschnitt 2 (vz 2 / 4 / 7)
  assert.deepEqual([2, 4, 7].map((vz) => vorrat(1, vz).length), [28, 44, 68]);
  assert.deepEqual([2, 4, 7].map((vz) => vorrat(5, vz).length), [60, 108, 180]);
  assert.deepEqual([2, 4, 7].map((vz) => vorrat(7, vz).length), [20, 36, 60]);
});

test("Vorrat: gemerkt, ungültiges vz gilt als 4, unbekannte Stufe wirft; KADENZ_MIT_VZ = alle acht Stufen", () => {
  assert.deepEqual([...KADENZ_MIT_VZ], NOS);
  assert.ok(Object.isFrozen(KADENZ_MIT_VZ));
  for (const no of NOS) {
    assert.equal(vorrat(no, 7), vorrat(no, 7), "gemerkt");
    assert.equal(vorrat(no), vorrat(no, VZ_VOR));
    for (const bad of [undefined, null, 1, 8, 0, -3, 4.5, "7", NaN]) assert.equal(vorrat(no, bad), vorrat(no, 4), `${no} ${bad}`);
  }
  for (const bad of [0, 9, -1, 1.5, "1", undefined]) assert.throws(() => vorrat(bad), /^Error: Keine Stufe /, String(bad));
  assert.deepEqual(VZ_BEREICH, [2, 7]);
});

test("Vorräte hängen in jeder Stufe von vz ab: zwei verschiedene vz, zwei verschiedene Mengen von Aufgaben (Z2, Teil Kern)", () => {
  for (const no of KADENZ_MIT_VZ) for (const a of VZS) for (const b of VZS) {
    if (a >= b) continue;
    const ka = new Set(vorrat(no, a).map((it) => it.key)), kb = vorrat(no, b).map((it) => it.key);
    // die kleinere Auswahl ist echt enthalten
    assert.ok([...ka].every((k) => kb.includes(k)), `${no}: ${a} in ${b}`);
    assert.ok(kb.length > ka.size, `${no}: ${a} < ${b}`);
  }
  // Abschnitt 8, Z2: bei vz 7 je Schlüssel 12 der 34 Symbole, die in vorrat(no, 4) fehlen
  for (const no of [1, 2, 3, 4]) for (const clef of CLEFS) {
    const s4 = new Set(vorrat(no, 4).filter((it) => it.clef === clef).map((it) => it.sym));
    const s7 = vorrat(no, 7).filter((it) => it.clef === clef).map((it) => it.sym);
    assert.equal(s7.length, 34);
    assert.equal(s7.filter((s) => !s4.has(s)).length, 12, `${no} ${clef}`);
  }
});

test("Vorräte: Form der Einträge wie Abschnitt 6, key eindeutig, task = key ohne Schlüssel, jede Aufgabe in beiden Schlüsseln", () => {
  for (const vz of VZS) for (const no of NOS) {
    const items = vorrat(no, vz);
    assert.equal(new Set(items.map((it) => it.key)).size, items.length, `${no} ${vz}`);
    for (const it of items) {
      assert.ok(CLEFS.includes(it.clef));
      assert.equal(it.key, `${it.clef}|${it.task}`, `${no} ${it.key}`);
      if (no <= 4) {
        assert.deepEqual(Object.keys(it).sort(), ["clef", "key", "notes", "root", "sym", "task", "type"]);
        assert.equal(it.task, it.sym);
      } else if (no <= 6) {
        assert.deepEqual(Object.keys(it).sort(), ["clef", "deg", "k", "key", "notes", "root", "sym", "task", "type"]);
        assert.equal(it.task, `${it.k.sig}|${it.deg}`);
        assert.ok(Number.isInteger(it.deg) && it.deg >= 1 && it.deg <= 6);
      } else {
        assert.deepEqual(Object.keys(it).sort(), ["chords", "clef", "fehlt", "k", "key", "syms", "task"]);
        assert.equal(it.task, `${it.k.sig}|${it.fehlt}`);
        assert.ok(it.fehlt === 1 || it.fehlt === 2);
      }
      if (it.k) assert.ok(Math.abs(it.k.sig) <= vz && tonarten(vz).includes(it.k), `${no} ${vz} ${it.k.name}`);
    }
    // jede Aufgabe (task) genau einmal je Schlüssel
    for (const clef of CLEFS) {
      const tasks = items.filter((it) => it.clef === clef).map((it) => it.task);
      assert.equal(tasks.length * 2, items.length, `${no} ${vz} ${clef}`);
      assert.equal(new Set(tasks).size, tasks.length);
    }
  }
});

test("Z3 Stufen 1–4: jeder Eintrag bei jedem vz – Symbol, Terz, Töne, Tongeschlecht aus music.js nachgerechnet; Menge = Dur- und Moll-Dreiklänge der Stufen I–VI", () => {
  for (const vz of VZS) for (const no of [1, 2, 3, 4]) {
    const items = vorrat(no, vz);
    for (const clef of CLEFS) {
      // erwartete Symbole: aus der Tonleiter jeder Tonart, Stufen I–VI, Tongeschlecht aus den Halbtönen der Tonleiter
      const erwartet = new Set();
      for (const k of tonarten(vz)) {
        const sc = majorScale(k.tonic);
        for (let d = 0; d < 6; d++) {
          const r = sc[d], t = sc[(d + 2) % 7];
          erwartet.add(gName(r) + (halbtoene(r, t) === 3 ? "m" : ""));
        }
      }
      const mine = items.filter((it) => it.clef === clef);
      assert.deepEqual(new Set(mine.map((it) => it.sym)), erwartet, `${no} ${vz} ${clef}`);
      assert.equal(mine.length, 4 * vz + 6);
      assert.equal(mine.filter((it) => it.type === "dur").length, 2 * vz + 3, "die Hälfte Dur");
      assert.equal(mine.filter((it) => it.type === "moll").length, 2 * vz + 3, "die Hälfte Moll");
    }
    for (const it of items) {
      const w = `${no} ${vz} ${it.key}`;
      assert.ok(grundstellung(it.notes), w);
      assert.equal(geschlecht(it.notes), it.type, w);
      assert.equal(it.sym, symbolAus(it.notes), w);
      assert.ok(gleich(it.root, it.notes[0]) && it.root.octave === it.notes[0].octave, w);
      // Terz mit spell: große Terz (4) bei Dur, kleine (3) bei Moll
      const terz = spell(it.notes[0], 2, it.type === "dur" ? 4 : 3);
      assert.ok(terz && gleich(terz, it.notes[1]) && terz.octave === it.notes[1].octave, w);
      assert.equal(it.sym.endsWith("m"), it.type === "moll", w);
    }
  }
});

test("Z3 Stufen 5–6: jede Stufe I–VI jeder Tonart in beiden Schlüsseln, Grundton = Ton der Tonleiter, Hauptstufen Dur, Nebenstufen Moll", () => {
  for (const vz of VZS) for (const no of [5, 6]) {
    const items = vorrat(no, vz);
    for (const clef of CLEFS) for (const k of tonarten(vz)) for (let deg = 1; deg <= 6; deg++) {
      const f = items.filter((it) => it.clef === clef && it.k === k && it.deg === deg);
      assert.equal(f.length, 1, `${no} ${vz} ${clef} ${k.name} ${deg}`);
    }
    for (const it of items) {
      const w = `${no} ${vz} ${it.key}`, sc = majorScale(it.k.tonic);
      assert.ok(grundstellung(it.notes), w);
      // die drei Töne sind die Stufen deg, deg + 2, deg + 4 der Tonleiter (Schreibweise der Tonart)
      [0, 2, 4].forEach((s, i) => assert.ok(gleich(it.notes[i], sc[(it.deg - 1 + s) % 7]), `${w} Ton ${i}`));
      assert.ok(gleich(it.root, stufenTon(it.k, it.deg)), w);
      // Grundton mit Oktave = tiefster Ton der Säule (Prüfung AP 2, B1)
      assert.deepEqual(it.root, it.notes[0], w);
      assert.equal(geschlecht(it.notes), [1, 4, 5].includes(it.deg) ? "dur" : "moll", w);
      assert.equal(it.type, geschlecht(it.notes), w);
      assert.equal(it.sym, symbolAus(it.notes), w);
    }
  }
});

test("Z4 Kadenz: in jeder Tonart I, IV, V, I aus der Tonleiter, alle Dur, Grundstellung, kein Vorzeichen gegen die Vorzeichnung, Lage −2 bis 8", () => {
  assert.deepEqual([...KADENZ_STUFEN], [1, 4, 5, 1]);
  for (const k of MAJOR_KEYS) for (const clef of CLEFS) {
    const { chords, syms } = kadenzVon(k, clef), sc = majorScale(k.tonic), w = `${k.name} ${clef}`;
    assert.equal(chords.length, 4, w);
    assert.equal(syms.length, 4, w);
    [1, 4, 5, 1].forEach((deg, i) => {
      const c = chords[i];
      assert.ok(grundstellung(c), `${w} ${i}`);
      assert.ok(gleich(c[0], sc[deg - 1]), `${w} ${i}: Grundton ${ROMAN[deg - 1]}`);
      assert.equal(geschlecht(c), "dur", `${w} ${i}`);
      assert.equal(syms[i], gName(sc[deg - 1]), `${w} ${i}: Symbol ohne „m“`);
      // mit der Vorzeichnung von k steht kein Vorzeichen an einer Note: jeder Ton wie in der Tonleiter
      for (const n of c) assert.ok(sc.some((s) => gleich(s, n)), `${w} ${i}: ${gName(n)} leitereigen`);
      assert.ok(lageOk(c, clef), `${w} ${i}: Lage`);
    });
    assert.deepEqual(chords[3], chords[0], `${w}: Schluss = Anfang`);
    assert.deepEqual(syms[3], syms[0]);
    // ohne Vorzeichnung: ein Vorzeichen genau an jedem Ton mit ♯/♭; mit Vorzeichnung keins (chordSvg)
    for (const c of chords) {
      assert.ok(!/class="acc"/.test(chordSvg(c, clef, 180, { keySig: k.sig })), `${w}: keine Vorzeichen`);
      const zahl = (chordSvg(c, clef, 180).match(/class="acc"/g) || []).length;
      assert.equal(zahl, c.filter((n) => n.acc !== 0).length, `${w}: Vorzeichen ohne Vorzeichnung`);
    }
  }
  // Beispiel aus dem Plan (Abschnitt 3, Startkarte 7): in C-Dur C – F – G – C
  assert.deepEqual(kadenzVon(MAJOR_KEYS.find((k) => k.sig === 0), "treble").syms, ["C", "F", "G", "C"]);
});

test("Z4 Stufen 7–8: Einträge tragen die Kadenz ihrer Tonart und ihres Schlüssels, je Tonart fehlt einmal IV, einmal V", () => {
  for (const vz of VZS) for (const no of [7, 8]) {
    const items = vorrat(no, vz);
    for (const clef of CLEFS) for (const k of tonarten(vz)) {
      const f = items.filter((it) => it.clef === clef && it.k === k);
      assert.deepEqual(f.map((it) => it.fehlt).sort(), [1, 2], `${no} ${vz} ${clef} ${k.name}`);
      for (const it of f) assert.deepEqual({ chords: it.chords, syms: it.syms }, kadenzVon(k, clef));
    }
  }
});

test("Z4 auch in den Stufen 1–6: jeder Kopf in Lage −2 bis 8, der tiefste −2 bis 4 (wie dreiklang.test.js)", () => {
  for (const vz of VZS) for (const no of NOS) for (const it of vorrat(no, vz)) {
    for (const c of it.chords || [it.notes]) assert.ok(lageOk(c, it.clef), `${no} ${vz} ${it.key}`);
  }
});

test("akkordSymbol: deutscher Name des Grundtons, „m“ bei Moll, nichts bei Dur; anderer Typ wirft", () => {
  assert.equal(akkordSymbol(N("A", 4), "moll"), "Am");
  assert.equal(akkordSymbol(N("C", 4), "dur"), "C");
  assert.equal(akkordSymbol(N("H", 3), "dur"), "H");
  assert.equal(akkordSymbol(N("H", 3, -1), "dur"), "B");
  assert.equal(akkordSymbol(N("H", 3, -1), "moll"), "Bm");
  assert.equal(akkordSymbol(N("F", 4, 1), "moll"), "Fism");
  assert.equal(akkordSymbol(N("E", 4, -1), "moll"), "Esm");
  assert.equal(akkordSymbol(N("D", 4, -1), "moll"), "Desm");
  assert.equal(akkordSymbol(N("A", 4, -1), "dur"), "As");
  for (const t of ["vermindert", "uebermaessig", undefined, "Dur", ""]) assert.throws(() => akkordSymbol(N("C", 4), t), String(t));
  // über alle Töne: Symbol = gName (+ „m“)
  for (const l of LETTERS) for (const acc of [-1, 0, 1]) {
    const n = N(l, 4, acc);
    assert.equal(akkordSymbol(n, "dur"), gName(n));
    assert.equal(akkordSymbol(n, "moll"), gName(n) + "m");
  }
});

// Knöpfe aus Paaren [Dur, Moll] je Grundton: Grundtöne in der Reihenfolge der Stammtöne, jeder Ton zweimal, jedes
// Tongeschlecht dreimal
function pruefeKnoepfe(ch, w) {
  assert.equal(ch.length, 6, w);
  assert.equal(new Set(ch).size, 6, w);
  for (let i = 0; i < 6; i += 2) assert.equal(ch[i + 1], ch[i] + "m", `${w}: Paar ${ch[i]} · ${ch[i]}m`);
  assert.equal(ch.filter((s) => s.endsWith("m")).length, 3, w);
  const grund = [ch[0], ch[2], ch[4]];
  const idx = grund.map((g) => LETTERS.indexOf(stamm(g)));
  assert.ok(idx[0] < idx[1] && idx[1] < idx[2], `${w}: Reihenfolge der Stammtöne ${grund}`);
  return grund;
}

test("symbolKnoepfe für jeden Eintrag der Stufen 1–4: die drei Töne des Dreiklangs je Dur und Moll, Antwort dabei, Reihenfolge der Stammtöne", () => {
  for (const vz of VZS) for (const no of [1, 2, 3, 4]) for (const it of vorrat(no, vz)) {
    const w = `${no} ${vz} ${it.key}`, ch = symbolKnoepfe(it.notes);
    const grund = pruefeKnoepfe(ch, w);
    assert.deepEqual(new Set(grund), new Set(it.notes.map(gName)), w);
    assert.ok(ch.includes(it.sym), w);
  }
  // Beispiel aus Abschnitt 3: A – C – E → C · Cm / E · Em / A · Am
  assert.deepEqual(symbolKnoepfe([N("A", 3), N("C", 4), N("E", 4)]), ["C", "Cm", "E", "Em", "A", "Am"]);
});

// rand-Werte, die nacheinander jedes der 15 Paare treffen
const RANDS = Array.from({ length: 15 }, (_, i) => (i + 0.5) / 15);
// Buchstabenkreis C D E F G A H: beide Nachbarn des Grundtons der Antwort stehen auch da
const mitBeidenNachbarn = (grund, antwort) => {
  const i = LETTERS.indexOf(stamm(antwort)), set = new Set(grund.map(stamm));
  return set.has(LETTERS[(i + 6) % 7]) && set.has(LETTERS[(i + 1) % 7]);
};
function pruefeStufenKnoepfe(k, deg, antwort, w) {
  const triples = new Set();
  let nachbarn = 0;
  for (const r of RANDS) {
    const ch = stufenKnoepfe(k, deg, () => r);
    const grund = pruefeKnoepfe(ch, w);
    assert.ok(ch.includes(antwort), `${w}: Antwort ${antwort}`);
    assert.ok(grund.includes(gName(stufenTon(k, deg))), `${w}: Grundton der Stufe`);
    // alle drei sind Töne der Tonleiter von k (Schreibweise der Tonart)
    const sc = majorScale(k.tonic).map(gName);
    for (const g of grund) assert.ok(sc.includes(g), `${w}: ${g} in ${k.name}`);
    triples.add(grund.join());
    if (mitBeidenNachbarn(grund, antwort)) nachbarn++;
  }
  // gleich verteilt über die 15 Paare der übrigen sechs Stufen
  assert.equal(triples.size, 15, `${w}: 15 verschiedene Paare`);
  // nur das Paar deg − 1, deg + 1 verrät die Antwort aus der Lage der Buchstaben (Z5: erwartet 1/15)
  assert.equal(nachbarn, 1, `${w}: Nachbarn`);
}

test("stufenKnoepfe für jeden Eintrag der Stufen 5–6: Grundton der Stufe und zwei andere Stufen der Tonart, 15 Paare gleich verteilt", () => {
  for (const vz of VZS) for (const no of [5, 6]) for (const it of vorrat(no, vz)) {
    pruefeStufenKnoepfe(it.k, it.deg, it.sym, `${no} ${vz} ${it.key}`);
  }
});

test("stufenKnoepfe für jeden Eintrag der Stufen 7–8: Grundton der fehlenden Stufe (IV bzw. V) und zwei andere Stufen", () => {
  for (const vz of VZS) for (const no of [7, 8]) for (const it of vorrat(no, vz)) {
    const deg = KADENZ_STUFEN[it.fehlt];
    assert.equal(deg, it.fehlt === 1 ? 4 : 5);
    pruefeStufenKnoepfe(it.k, deg, it.syms[it.fehlt], `${no} ${vz} ${it.key}`);
  }
});

test("stufenKnoepfe: nur Stufen 1 bis 7; rand an den Rändern; ohne rand Math.random", () => {
  const C = MAJOR_KEYS.find((k) => k.sig === 0);
  // mit der eigenen Meldung (nicht über einen Folgefehler; Gegenprobe AP 2, M19)
  for (const bad of [0, 8, -1, 1.5, "4", undefined]) assert.throws(() => stufenKnoepfe(C, bad, () => 0), /^Error: Keine Stufe /, String(bad));
  // VII. Stufe als Nachbar möglich (H in C-Dur), als Paar der übrigen sechs
  for (let deg = 1; deg <= 7; deg++) {
    assert.equal(stufenKnoepfe(C, deg, () => 0).length, 6);
    assert.equal(stufenKnoepfe(C, deg, () => 0.9999999999).length, 6);
    assert.equal(stufenKnoepfe(C, deg, () => 1).length, 6, "rand 1 bleibt im Bereich");
  }
  // erstes Paar (rand 0) bei deg 4: Stufen 1 und 2 → C, D, F; letztes (rand → 1): Stufen 6 und 7 → F, A, H
  assert.deepEqual(stufenKnoepfe(C, 4, () => 0), ["C", "Cm", "D", "Dm", "F", "Fm"]);
  assert.deepEqual(stufenKnoepfe(C, 4, () => 0.99), ["F", "Fm", "A", "Am", "H", "Hm"]);
  const ch = stufenKnoepfe(C, 5);
  assert.ok(ch.includes("G") && ch.length === 6);
});

test("statOf: 1–2 je Tongeschlecht und Schlüssel (4), 3–4 je Symbol, 5–6 je Stufe (6), 7–8 je Tonart (T); alleStatKeys = alle bei vz 7", () => {
  for (const vz of VZS) {
    const gruppen = (no) => new Set(vorrat(no, vz).map((it) => statOf(no, it)));
    for (const no of [1, 2]) assert.deepEqual(gruppen(no), new Set(["Symbol zu Dur (Violin)", "Symbol zu Moll (Violin)", "Symbol zu Dur (Bass)", "Symbol zu Moll (Bass)"]));
    for (const no of [3, 4]) {
      assert.equal(gruppen(no).size, 4 * vz + 6, `${no} ${vz}`);
      for (const it of vorrat(no, vz)) assert.equal(statOf(no, it), `Terz von ${it.sym}`);
    }
    for (const no of [5, 6]) assert.deepEqual(gruppen(no), new Set(ROMAN.slice(0, 6).map((r) => `${r}. Stufe als Symbol`)));
    for (const no of [7, 8]) assert.deepEqual(gruppen(no), new Set(tonarten(vz).map((k) => `Kadenz in ${k.name}`)));
    for (const no of NOS) for (const it of vorrat(no, vz)) assert.ok(alleStatKeys().includes(statOf(no, it)), `${no} ${vz}`);
  }
  for (const it of vorrat(1, 7)) assert.equal(statOf(1, it), `Symbol zu ${it.type === "dur" ? "Dur" : "Moll"} (${it.clef === "treble" ? "Violin" : "Bass"})`);
  for (const it of vorrat(5, 7)) assert.equal(statOf(5, it), `${ROMAN[it.deg - 1]}. Stufe als Symbol`);
  const alle = alleStatKeys();
  assert.equal(new Set(alle).size, alle.length, "jeder einmal");
  assert.equal(alle.length, 4 + 34 + 6 + 15);
  assert.ok(alle.includes("Kadenz in Ces-Dur") && alle.includes("Terz von Desm") && alle.includes("Terz von Gis"));
  for (const bad of [0, 9, "1", 1.5]) assert.throws(() => statOf(bad, vorrat(1, 4)[0]), /^Error: Keine Stufe /, String(bad));
});

test("ART und SCHRITTE: Marken der Vorführungen wie im Plan (AP 2)", () => {
  assert.deepEqual({ ...SCHRITTE }, {
    symbol: ["1 · Dur oder Moll", "2 · Symbol"],
    terz: ["1 · Dur oder Moll", "2 · Terz"],
    stufe: ["1 · Grundton", "2 · Symbol"],
    kadenz: ["1 · Stufe", "2 · Symbol"],
  });
  assert.deepEqual({ ...ART }, { 1: "symbol", 2: "symbol", 3: "terz", 4: "terz", 5: "stufe", 6: "stufe", 7: "kadenz", 8: "kadenz" });
  assert.ok(Object.isFrozen(SCHRITTE) && Object.isFrozen(ART));
  for (const no of NOS) assert.ok(SCHRITTE[ART[no]], String(no));
});

test("Nachprüfung C1 aus AP 1: über den Vorräten der Stufen 1–6 steht das Symbol mit Säule und keySig, ohne keySig und ohne Säule gleich", () => {
  // Stufen 1–4: Vorzeichen an den Noten (keine Vorzeichnung); 5–6: Vorzeichnung der Tonart. Säulen an x 170 (wie
  // dreiklang.js) und an den Säulen der Kadenz-Zeile.
  let n = 0;
  for (const vz of VZS) for (const no of [1, 2, 3, 4, 5, 6]) for (const it of vorrat(no, vz)) for (const x of [170, ...KADENZ_X]) {
    const keySig = it.k ? it.k.sig : 0;
    const mit = symbolSvg(it.sym, x, { notes: it.notes, clef: it.clef, keySig });
    assert.equal(symbolSvg(it.sym, x, { notes: it.notes, clef: it.clef }), mit, `${no} ${vz} ${it.key} ohne keySig`);
    assert.equal(symbolSvg(it.sym, x), mit, `${no} ${vz} ${it.key} ohne Säule`);
    n++;
  }
  assert.ok(n > 0);
});

test("Reihenfolge der Vorräte: Schlüssel Violin, Bass; darin Tonarten wie tonarten(vz), Stufen I bis VI, jedes Symbol beim ersten Vorkommen", () => {
  // Die Reihenfolge ist fest (Startkarte: erster Eintrag). Gegenprobe AP 2, M6 (Stufen 1–4 nur aus I–V) bleibt
  // gleichwertig: Die VI. Stufe einer Dur-Tonart (sig s) ist die II. der Tonart mit s + 1 und die III. der Tonart mit
  // s − 1, eine davon liegt immer in der Auswahl; Menge und Reihenfolge der Symbole sind für jedes vz 2–7 dieselben
  // (in einer Kopie gezeigt).
  for (const vz of VZS) {
    const erw1 = [], erw5 = [], erw7 = [];
    for (const clef of CLEFS) {
      const seen = new Set();
      for (const k of tonarten(vz)) {
        const sc = majorScale(k.tonic);
        for (let d = 0; d < 6; d++) {
          const s = gName(sc[d]) + (halbtoene(sc[d], sc[(d + 2) % 7]) === 3 ? "m" : "");
          erw5.push(`${clef}|${k.sig}|${d + 1}`);
          if (!seen.has(s)) { seen.add(s); erw1.push(`${clef}|${s}`); }
        }
        erw7.push(`${clef}|${k.sig}|1`, `${clef}|${k.sig}|2`);
      }
    }
    for (const no of [1, 2, 3, 4]) assert.deepEqual(vorrat(no, vz).map((it) => it.key), erw1, `${no} ${vz}`);
    for (const no of [5, 6]) assert.deepEqual(vorrat(no, vz).map((it) => it.key), erw5, `${no} ${vz}`);
    for (const no of [7, 8]) assert.deepEqual(vorrat(no, vz).map((it) => it.key), erw7, `${no} ${vz}`);
  }
  // erster Eintrag (Startkarte, level.example): C-Dur-Dreiklang bzw. I. Stufe von C-Dur bzw. Kadenz in C-Dur ohne IV
  assert.equal(vorrat(1, 4)[0].key, "treble|C");
  assert.equal(vorrat(5, 4)[0].key, "treble|0|1");
  assert.equal(vorrat(7, 4)[0].key, "treble|0|1");
});

test("Vorräte sind eingefroren: Liste, Einträge, Noten, Akkorde und Symbole (gemerkte Listen; Prüfung AP 2, C2)", () => {
  for (const vz of VZS) for (const no of NOS) {
    const items = vorrat(no, vz);
    assert.ok(Object.isFrozen(items), `${no} ${vz}`);
    for (const it of items) {
      assert.ok(Object.isFrozen(it), `${no} ${vz} ${it.key}`);
      for (const c of it.chords || [it.notes]) {
        assert.ok(Object.isFrozen(c), `${no} ${vz} ${it.key}: Akkord`);
        for (const n of c) assert.ok(Object.isFrozen(n), `${no} ${vz} ${it.key}: Note`);
      }
      if (it.syms) assert.ok(Object.isFrozen(it.syms));
      if (it.root) assert.ok(Object.isFrozen(it.root));
    }
  }
  assert.ok(Object.isFrozen(vorrat(7, 4)));
  assert.throws(() => { vorrat(7, 4)[0].chords[0].push(null); }, TypeError);
});
