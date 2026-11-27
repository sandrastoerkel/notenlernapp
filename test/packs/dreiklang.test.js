// Paket „Dreiklänge“ (Welle 13, Schritt 2): Gerüst mit 16 Stufen, Vorräte je Tonarten-Auswahl, Rechenkern, Kanten,
// Jahrgang, statKeys. Alles gegen music.js nachgerechnet; die Tabellen aus docs/PLAN.md, Welle 13, Abschnitt 2.
// Tests, die aus dem früheren test/packs/akkorde.test.js stammen, sind mit „(wie alt n)“ gekennzeichnet.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import dreiklang, { pick, toeneKnoepfe, subtitleOf } from "../../src/packs/dreiklang.js";
import {
  vorrat, statOf, d7, symbol, tonartVon, tonartKnoepfe, terzen, terzenText, schichtung, reihenfolgen, ueberBass, stellung,
  triadLabel, INVERSION_LABELS, D7_LABELS, D7_STELLUNGEN, DEGREE_TYPES, SCHRITTE, ART, STUFEN_MIT_VZ, VZ_BEREICH, VZ_VOR,
  tonarten, keyBySig, sigLabel,
} from "../../src/packs/dreiklang-kern.js";
import * as hilfen from "../../src/packs/dreiklang-hilfen.js";
import * as demos from "../../src/packs/dreiklang-demo.js";
import { PACKS } from "../../src/packs/index.js";
import { VZ_MIN, VZ_MAX, VZ_STANDARD, VZ_WERTE } from "../../src/klasse.js";
import { fresh } from "../../src/store.js";
import { makeRound, makeMixed, hasHelps, usesNames, helpsHtml } from "../../src/engine.js";
import {
  N, LETTERS, gName, helm, midi, pc, dia, staffPos, triadTypeOf, inversionOf, triadRoot, MAJOR_KEYS, ROMAN, INVERSIONS,
  degreeTriad, majorScale, intervalNumber, parseNoteName,
} from "../../src/music.js";
import { keyAcc, chordSvg } from "../../src/chord.js";
import { staffSvg } from "../../src/staff.js";

const names = (ns) => ns.map(helm).join("-");
const L = Object.fromEntries(dreiklang.levels.map((l) => [l.no, l]));
const NOS = Array.from({ length: 16 }, (_, i) => i + 1);
const stateVz = (vz) => ({ ...fresh(), klasse: { jahrgang: 7, zweig: null, dran: { dreiklang: 14 }, ...(vz === 4 ? {} : { vz }) } });
// Aufgabe einer Stufe mit passender Bedingung suchen (Zufall)
function find(level, pred, ctx, tries = 8000) {
  for (let i = 0; i < tries; i++) { const q = level.question(null, ctx); if (pred(q)) return q; }
  throw new Error("nicht gefunden");
}

/* ---------- Paket und Stufen ---------- */

test("Paket in der Registry, 16 Stufen dreiklang-1 … -16, Hilfen in den ungeraden", () => {
  assert.ok(PACKS.includes(dreiklang));
  assert.equal(PACKS[PACKS.length - 1], dreiklang, "das letzte Paket");
  assert.equal(dreiklang.id, "dreiklang");
  assert.equal(dreiklang.title, "Dreiklänge");
  assert.equal(dreiklang.short, "Dreiklänge");
  assert.equal(dreiklang.subtitle, "Dreiklangstypen, Umkehrungen, Stufen, Dominantseptakkord");
  assert.deepEqual(dreiklang.levels.map((l) => l.id), NOS.map((n) => `dreiklang-${n}`));
  for (const l of dreiklang.levels) {
    assert.ok(l.title && l.hint && l.subtitle, l.id);
    assert.ok(l.example.startsWith("<svg") && l.example === l.example.trim(), l.id);
    assert.ok(["letters", "choices"].includes(l.input), l.id);
    assert.equal(hasHelps(l), l.no % 2 === 1, `${l.id}: Hilfen`);
    assert.equal(!!l.demo, l.no % 2 === 1, `${l.id}: Vorführung`);
    assert.ok(!("requires" in l), `${l.id}: kein requires`);
    // bis Schritt 3 einschrittig
    assert.ok(!l.twoSteps, l.id);
  }
  assert.deepEqual(dreiklang.levels.filter(usesNames).map((l) => l.no), [8, 11, 12]);
  assert.deepEqual(dreiklang.levels.filter((l) => l.namesOnly).map((l) => l.no), [11, 12]);
  assert.deepEqual(dreiklang.levels.filter((l) => l.autoNext === false).map((l) => l.no), [10, 12, 14, 16]);
  // Titel mit weichem Trennzeichen in „Dominant\u00adseptakkord“ (320 px)
  assert.deepEqual(dreiklang.levels.map((l) => l.title.replace(/\u00ad/g, "")), [
    "Dur oder Moll", "Dur oder Moll ohne Hilfen", "Vier Dreiklangstypen", "Vier Dreiklangstypen ohne Hilfen",
    "Umkehrungen", "Umkehrungen ohne Hilfen", "Grundton bestimmen", "Grundton bestimmen ohne Hilfen",
    "Stufendreiklänge in Dur", "Stufendreiklänge in Dur ohne Hilfen", "Dominantseptakkord aufbauen",
    "Dominantseptakkord: Welcher Ton fehlt?", "Akkordsymbol und Tonart", "Akkordsymbol und Tonart ohne Hilfen",
    "Umkehrungen des Dominantseptakkords", "Umkehrungen des Dominantseptakkords ohne Hilfen",
  ]);
});

test("Hilfen: Überschrift, Satz und Tabelle je Stufe (Abschnitt 3), gleiches HTML für jede Aufgabe einer Stufe", () => {
  const titles = { 1: "Hilfen: Klaviatur und Terzen", 3: "Hilfen: Klaviatur und Terzen", 5: "Hilfen: Stellungen", 7: "Hilfen: Terzenreihe",
    9: "Hilfen: Stufen in Dur", 11: "Hilfen: Klaviatur und Terzen", 13: "Hilfen: Klaviatur und Akkordsymbol", 15: "Hilfen: Terzenreihe und Stellungen" };
  for (const [no, t] of Object.entries(titles)) {
    const l = L[no];
    assert.equal(l.helpsTitle, t);
    assert.equal(l.helps.includes("klaviatur"), t.includes("Klaviatur"), l.id);
    const a = l.question(null), b = l.question(a);
    // ohne Klaviatur ist das HTML für alle Aufgaben gleich
    if (!l.helps.includes("klaviatur")) assert.equal(helpsHtml(l, a), helpsHtml(l, b), l.id);
    assert.ok(/<table|<p class="small">G7/.test(helpsHtml(l, a)), l.id);
  }
  assert.ok(L[1].helpText.includes("4 = große Terz, 3 = kleine Terz"));
});

test("question liefert gültige Aufgaben, check erkennt richtig und falsch (wie alt), Felder für die parallelen Schritte", () => {
  for (const vz of [2, 4, 7]) for (const l of dreiklang.levels) {
    const ctx = { state: stateVz(vz) };
    let prev = null;
    for (let i = 0; i < 150; i++) {
      const q = l.question(prev, ctx);
      assert.ok(q.svg.startsWith("<svg"), l.id);
      assert.ok(q.display && q.answer !== undefined && q.prompt && q.reveal.endsWith("."), l.id);
      assert.ok(l.check(q, q.answer), l.id);
      assert.ok(q.item && q.clef === q.item.clef && Array.isArray(q.helpMarks) && q.statKey, `${l.id}: q.item, q.clef, q.helpMarks, q.statKey`);
      assert.equal(q.statKey, statOf(l.no, q.item), l.id);
      assert.equal(q.playTogether, true);
      assert.deepEqual(q.play, q.item.notes);
      if (l.input === "choices") {
        assert.ok(q.choices.includes(q.answer), `${l.id}: ${q.answer} in ${q.choices}`);
        assert.equal(new Set(q.choices).size, q.choices.length, l.id);
        assert.ok(q.choices.length >= 2, l.id);
        for (const c of q.choices) if (c !== q.answer) assert.ok(!l.check(q, c), l.id);
      } else {
        assert.ok(!l.check(q, { letter: q.answer.letter, acc: q.answer.acc === 0 ? 1 : 0 }), l.id);
        assert.ok(!l.check(q, null));
      }
      if (prev) assert.notEqual(q.item.key, prev.item.key, `${l.id}: nie zweimal dieselbe hintereinander`);
      prev = q;
    }
  }
});

test("question kommt ohne ctx und ohne Spielstand aus (Voreinstellung bis 4 Vorzeichen)", () => {
  for (const l of dreiklang.levels) {
    for (const ctx of [undefined, {}, { notes: {}, round: [] }, { state: null }]) {
      const q = l.question(null, ctx);
      assert.ok(l.items.some((it) => it.key === q.item.key), l.id);
    }
    assert.equal(l.items, vorrat(l.no), l.id);
  }
});

/* ---------- Vorräte ---------- */

const ZAHLEN = { // Abschnitt 2: Stufen 9/10, 11 und 13, 12, 14, 15/16 je vz
  2: [70, 10, 40, 15, 40], 3: [98, 14, 56, 21, 56], 4: [126, 18, 72, 27, 72], 5: [154, 22, 88, 33, 88], 6: [182, 26, 104, 39, 104], 7: [210, 30, 120, 45, 120],
};

test("Vorräte: Zahl jeder Stufe für jedes vz wie die Tabellen in Abschnitt 2; Stufen 1 bis 8 hängen nicht von vz ab", () => {
  for (const vz of VZ_WERTE) {
    for (const no of [1, 2]) assert.equal(vorrat(no, vz).length, 46);
    for (const no of [3, 4]) assert.equal(vorrat(no, vz).length, 78);
    for (const no of [5, 6, 7, 8]) assert.equal(vorrat(no, vz).length, 138);
    const [s9, s11, s12, s14, s15] = ZAHLEN[vz], n = 2 * vz + 1;
    assert.equal(s9, 14 * n); assert.equal(s11, 2 * n); assert.equal(s12, 8 * n); assert.equal(s14, 3 * n); assert.equal(s15, 8 * n);
    assert.equal(vorrat(9, vz).length, s9); assert.equal(vorrat(10, vz).length, s9);
    assert.equal(vorrat(11, vz).length, s11); assert.equal(vorrat(13, vz).length, s11);
    assert.equal(vorrat(12, vz).length, s12); assert.equal(vorrat(14, vz).length, s14);
    assert.equal(vorrat(15, vz).length, s15); assert.equal(vorrat(16, vz).length, s15);
    assert.equal(tonarten(vz).length, n);
  }
  // Stufen 5 = 6 = 7 = 8, 1 = 2, 3 = 4 (gleiche Einträge)
  const keys = (no) => vorrat(no).map((it) => it.key);
  assert.deepEqual(keys(6), keys(5)); assert.deepEqual(keys(7), keys(5)); assert.deepEqual(keys(8), keys(5));
  assert.deepEqual(keys(2), keys(1)); assert.deepEqual(keys(4), keys(3));
  assert.deepEqual(keys(10), keys(9)); assert.deepEqual(keys(13), keys(11)); assert.deepEqual(keys(16), keys(15));
  // ungültiges vz gilt als 4; gleiche Liste (gemerkt)
  for (const bad of [undefined, null, 1, 8, 4.5, "3"]) assert.equal(vorrat(9, bad), vorrat(9, 4));
  assert.throws(() => vorrat(17));
  // gleiche Grenzen wie klasse.js
  assert.deepEqual(VZ_BEREICH, [VZ_MIN, VZ_MAX]);
  assert.equal(VZ_VOR, VZ_STANDARD);
});

test("Vorräte: keine Aufgabe doppelt, jede Tonart mit höchstens vz Vorzeichen, beide Schlüssel, tiefster Ton in der Lage −2 bis 4", () => {
  for (const vz of VZ_WERTE) for (const no of NOS) {
    const items = vorrat(no, vz);
    assert.equal(new Set(items.map((it) => it.key)).size, items.length, `${no} ${vz}`);
    assert.ok(items.some((it) => it.clef === "treble") && items.some((it) => it.clef === "bass"), `${no}`);
    for (const it of items) {
      if (it.k) assert.ok(Math.abs(it.k.sig) <= vz, `${no} ${vz} ${it.k.name}`);
      const ps = it.notes.map((n) => staffPos(n, it.clef));
      assert.ok(ps[0] >= -2 && ps[0] <= 4, `${no} ${it.key}`);
      for (let i = 1; i < ps.length; i++) assert.ok(ps[i] > ps[i - 1], `${no} ${it.key}: von unten nach oben`);
      // höchstens bis zur ersten Hilfslinie über der Zeile (Lage 10)
      assert.ok(Math.max(...ps) <= 10, `${no} ${it.key}`);
      assert.ok(it.notes.every((n) => Math.abs(n.acc) <= 1));
    }
    if (STUFEN_MIT_VZ.includes(no)) {
      // jede Tonart der Auswahl kommt vor
      assert.deepEqual([...new Set(items.map((it) => it.k.sig))].sort((a, b) => a - b), tonarten(vz).map((k) => k.sig).sort((a, b) => a - b));
      assert.ok(new Set(items.map((it) => it.key)).size >= 10, `${no} ${vz}: mindestens 10 Aufgaben`);
    }
  }
});

test("Stufen 1 bis 8: Typ, Stellung und Grundton passen zu den Tönen (music.js); 13 Grundtöne ohne Eis, His, Fes, Ces", () => {
  for (const no of [1, 3, 5]) for (const it of vorrat(no)) {
    assert.equal(triadTypeOf(it.notes), it.type, it.key);
    assert.equal(inversionOf(it.notes), it.inv, it.key);
    assert.equal(triadRoot(it.notes), it.root, it.key);
    assert.ok(!it.notes.some((n) => (n.acc === 1 && "EH".includes(n.letter)) || (n.acc === -1 && "FC".includes(n.letter))), it.key);
  }
  assert.deepEqual([...new Set(vorrat(1).map((it) => it.type))], ["dur", "moll"]);
  assert.deepEqual([...new Set(vorrat(3).map((it) => it.type))], ["dur", "moll", "vermindert", "uebermaessig"]);
  assert.deepEqual([...new Set(vorrat(1).map((it) => it.inv))], [0]);
  assert.deepEqual([...new Set(vorrat(5).map((it) => it.inv))], [0, 1, 2]);
  // je Schlüssel 12 Dur, 11 Moll, 8 vermindert, 8 übermäßig (Abschnitt 2)
  const count = (t) => vorrat(3).filter((it) => it.clef === "treble" && it.type === t).length;
  assert.deepEqual(["dur", "moll", "vermindert", "uebermaessig"].map(count), [12, 11, 8, 8]);
  // Beispiele (wie alt 1, 2, 4)
  const find1 = (no, pred) => vorrat(no).find(pred);
  assert.equal(names(find1(3, (it) => it.clef === "treble" && it.type === "vermindert" && it.root.letter === "H").notes), "h'-d''-f''");
  assert.equal(names(find1(3, (it) => it.clef === "treble" && it.type === "uebermaessig" && gName(it.root) === "C").notes), "c'-e'-gis'");
  assert.equal(names(find1(5, (it) => it.clef === "bass" && it.type === "dur" && gName(it.root) === "C" && it.inv === 1).notes), "E-G-c");
  assert.equal(names(find1(5, (it) => it.clef === "treble" && it.type === "dur" && gName(it.root) === "C" && it.inv === 2).notes), "g'-c''-e''");
});

test("Stufen 9, 10: Stufendreiklänge leitereigen, Typ nach DEGREE_TYPES, Vorzeichnung macht Vorzeichen an den Noten überflüssig (wie alt 6)", () => {
  assert.deepEqual(DEGREE_TYPES, ["dur", "moll", "moll", "dur", "dur", "moll", "vermindert"]);
  for (const vz of VZ_WERTE) for (const it of vorrat(9, vz)) {
    assert.equal(triadTypeOf(it.notes), DEGREE_TYPES[it.deg - 1]);
    assert.deepEqual(it.notes.map(gName), degreeTriad(it.k.tonic, it.deg).map(gName));
    for (const n of it.notes) assert.equal(n.acc, keyAcc(n.letter, it.k.sig), it.key);
    assert.ok(!chordSvg(it.notes, it.clef, 170, { keySig: it.k.sig }).includes('class="acc"'));
  }
  const vi = find(L[10], (q) => q.prompt === "Welche Stufe in G-Dur?" && q.answer === "VI" && q.clef === "treble");
  assert.equal(names(vi.play), "e'-g'-h'");
  assert.equal(vi.display, "e-Moll-Dreiklang, Stufe VI");
  assert.ok(vi.svg.includes('class="keysig"'));
  const vii = find(L[10], (q) => q.prompt === "Welche Stufe in G-Dur?" && q.answer === "VII" && q.clef === "treble");
  assert.equal(vii.reveal, "Richtig wäre: VII. Der Grundton Fis ist die VII. Stufe von G-Dur (fis vermindert).");
  assert.deepEqual(vii.choices, ROMAN);
  // Startkarte wie alt 6: VI. Stufe in G-Dur mit Vorzeichnung
  assert.ok(L[10].example.includes('class="keysig"'));
  assert.equal(vorrat(10)[12].deg, 6);
  assert.equal(vorrat(10)[12].k.name, "G-Dur");
});

/* ---------- Dominantseptakkord ---------- */

// Abschnitt 2: Tonart · Symbol · Töne (15 Tonarten)
const D7_TABELLE = [
  ["C-Dur", "G7", "G – H – D – F"], ["G-Dur", "D7", "D – Fis – A – C"], ["D-Dur", "A7", "A – Cis – E – G"],
  ["A-Dur", "E7", "E – Gis – H – D"], ["E-Dur", "H7", "H – Dis – Fis – A"], ["H-Dur", "Fis7", "Fis – Ais – Cis – E"],
  ["Fis-Dur", "Cis7", "Cis – Eis – Gis – H"], ["Cis-Dur", "Gis7", "Gis – His – Dis – Fis"],
  ["F-Dur", "C7", "C – E – G – B"], ["B-Dur", "F7", "F – A – C – Es"], ["Es-Dur", "B7", "B – D – F – As"],
  ["As-Dur", "Es7", "Es – G – B – Des"], ["Des-Dur", "As7", "As – C – Es – Ges"], ["Ges-Dur", "Des7", "Des – F – As – Ces"],
  ["Ces-Dur", "Ges7", "Ges – B – Des – Fes"],
];

test("Die 15 Dominantseptakkorde Ton für Ton (4, 3, 3 Halbtöne, Septime 10), Symbol deutsch, Tonart zurück", () => {
  assert.equal(D7_TABELLE.length, 15);
  for (const [tonart, sym, toene] of D7_TABELLE) {
    const k = MAJOR_KEYS.find((m) => m.name === tonart);
    const t = d7(k);
    assert.equal(t.map(gName).join(" – "), toene, tonart);
    assert.equal(symbol(t[0]), sym, tonart);
    assert.deepEqual(t.slice(1).map((n, i) => midi(n) - midi(t[i])), [4, 3, 3], tonart);
    assert.equal(midi(t[3]) - midi(t[0]), 10, tonart);
    // Grundton = V. Stufe, Septime = IV. Stufe der Tonleiter, Dreiklang = degreeTriad V
    const sc = majorScale(k.tonic);
    assert.equal(gName(t[0]), gName(sc[4]));
    assert.equal(gName(t[3]), gName(sc[3]));
    assert.deepEqual(t.slice(0, 3).map(gName), degreeTriad(k.tonic, 5).map(gName));
    assert.equal(tonartVon(t[0]).name, tonart);
    assert.deepEqual(terzen(t), ["gross", "klein", "klein"]);
    // in Terzen gestapelt: jeder Buchstabe zwei weiter
    for (let i = 1; i < 4; i++) assert.equal(intervalNumber(t[i - 1], t[i]), 3);
  }
  // Entscheidung 5: H7 und B7, nie „B7“ für H oder „Hes“
  assert.equal(symbol(N("H", 4)), "H7");
  assert.equal(symbol(N("H", 4, -1)), "B7");
  assert.equal(symbol(N("E", 4, -1)), "Es7");
  assert.equal(tonartVon(N("G", 4, 1)).name, "Cis-Dur");
  assert.equal(tonartVon(N("D", 4, 1)), null, "Gis-Dur gibt es nicht (8 ♯)");
});

test("Stufe 11: Dur-Dreiklang der V. Stufe in der Zeile, gesucht die Septime; die Hilfe-Klaviatur zeigt nur den Grundton der Tonart", () => {
  for (const vz of VZ_WERTE) for (const it of vorrat(11, vz)) {
    assert.equal(it.inv, 0);
    assert.deepEqual(it.notes.map(gName), d7(it.k).map(gName));
  }
  const q = find(L[11], (x) => x.item.k.name === "A-Dur" && x.clef === "treble");
  assert.deepEqual(q.answer, { letter: "D", acc: 0 });
  assert.equal(q.reveal, "Richtig wäre: D. Der Dominantseptakkord von A-Dur ist E7: E – Gis – H – D.");
  assert.equal((q.svg.match(/class="notehead/g) || []).length, 3);
  assert.equal((q.revealSvg.match(/class="notehead/g) || []).length, 4);
  assert.equal(q.helpMarks.length, 1);
  assert.equal(gName(q.helpMarks[0]), "A");
  assert.ok(!q.helpMarks.some((n) => pc(midi(n)) === pc(midi(q.note))));
  // die Schreibweise zählt
  assert.ok(L[11].check(q, { letter: "D", acc: 0 }));
  const b = find(L[11], (x) => x.item.k.name === "F-Dur");
  assert.deepEqual(b.answer, { letter: "H", acc: -1 });
  assert.ok(!L[11].check(b, { letter: "A", acc: 1 }), "Ais ist nicht B");
  assert.ok(!L[11].check(b, 10), "keine Klaviatur (namesOnly)");
});

test("Stufe 12: jeder der vier Töne fehlt gleich oft; jede Aufgabe hat genau eine Lösung unter den 21 Namen", () => {
  const NAMEN = LETTERS.flatMap((l) => [0, 1, -1].map((acc) => ({ letter: l, acc })));
  for (const vz of VZ_WERTE) {
    const items = vorrat(12, vz);
    for (let f = 0; f < 4; f++) assert.equal(items.filter((it) => it.fehlt === f).length, items.length / 4);
    for (const it of items) {
      const shown = it.notes.filter((_, i) => i !== it.fehlt);
      const want = d7(it.k).map(gName).sort().join();
      const loes = NAMEN.filter((n) => [...shown.map(gName), gName(N(n.letter, 4, n.acc))].sort().join() === want);
      assert.equal(loes.length, 1, it.key);
      assert.equal(gName(N(loes[0].letter, 4, loes[0].acc)), gName(it.notes[it.fehlt]));
    }
  }
  const q = find(L[12], (x) => x.item.fehlt === 0);
  assert.equal((q.svg.match(/class="notehead/g) || []).length, 3);
  assert.ok(L[12].check(q, { letter: q.note.letter, acc: q.note.acc }));
  // Prüfung Schritt 2: Die Antwort ist der fehlende Ton – für jeden der vier Plätze (nicht nur den Grundton), in jeder
  // Tonart; die anderen drei Töne des Akkords sind falsch, die Zeile zeigt genau die drei anderen
  for (const k of MAJOR_KEYS) for (let f = 0; f < 4; f++) {
    const x = find(L[12], (y) => y.item.fehlt === f && y.item.k === k, { state: stateVz(7) });
    const t = x.item.notes, miss = t[f];
    assert.deepEqual(x.answer, { letter: miss.letter, acc: miss.acc }, `${k.name} ${f}`);
    assert.ok(L[12].check(x, { letter: miss.letter, acc: miss.acc }));
    for (const n of t) if (n !== miss) assert.ok(!L[12].check(x, { letter: n.letter, acc: n.acc }), `${k.name} ${f}: ${gName(n)}`);
    assert.ok(x.reveal.startsWith(`Richtig wäre: ${gName(miss)}. `) && x.display.startsWith(`${gName(miss)} fehlte: `), x.reveal);
    assert.deepEqual(x.helpMarks, t.filter((n) => n !== miss));
    assert.equal(x.svg, staffSvg(x.clef, chordSvg(t.filter((n) => n !== miss), x.clef, 170, { keySig: 0 })));
  }
});

test("Stufen 13, 14: Tonarten-Knöpfe – vier Nachbarn im Quintenzirkel, nie zwei gleich klingende; 14 gemischt Noten und Symbol", () => {
  for (const k of MAJOR_KEYS) for (let r = 0; r < 1; r += 0.05) {
    const kn = tonartKnoepfe(k, () => r);
    assert.equal(kn.length, 4);
    assert.ok(kn.includes(k.name));
    const sigs = kn.map((n) => MAJOR_KEYS.find((m) => m.name === n).sig);
    for (let i = 1; i < 4; i++) assert.equal(sigs[i], sigs[i - 1] + 1, "Reihenfolge des Quintenzirkels");
    assert.equal(new Set(kn.map((n) => pc(midi(MAJOR_KEYS.find((m) => m.name === n).tonic)))).size, 4, kn.join());
  }
  // jede Lage des Fensters kommt vor (z. B. C-Dur: F…A, … C…E … bis C-Dur ganz vorn)
  const lagen = new Set(Array.from({ length: 40 }, (_, i) => tonartKnoepfe(keyBySig(0), () => i / 40).indexOf("C-Dur")));
  assert.deepEqual([...lagen].sort(), [0, 1, 2, 3]);
  const arten = vorrat(14).map((it) => it.art);
  assert.equal(arten.filter((a) => a === "noten").length, 18);
  assert.equal(arten.filter((a) => a === "symbol").length, 9);
  const s = find(L[14], (x) => x.item.art === "symbol" && x.item.k.name === "A-Dur");
  assert.equal(s.prompt, "Welche Töne hat E7?");
  assert.equal(s.answer, "E – Gis – H – D");
  assert.ok(!s.svg.includes("notehead"), "nur die leere Zeile");
  const n = find(L[14], (x) => x.item.art === "noten");
  assert.equal(n.prompt, "Zu welcher Dur-Tonart gehört dieser Dominantseptakkord?");
  assert.ok(n.choices.includes(n.answer) && n.choices.length === 4);
});

test("Stufe 14: Ablenker „Welche Töne hat …?“ auf demselben Grundton mit spell gerechnet, mindestens drei Knöpfe", () => {
  for (const vz of VZ_WERTE) for (const it of vorrat(14, vz).filter((x) => x.art === "symbol")) {
    const kn = toeneKnoepfe(it.root, () => 0.3);
    assert.ok(kn.length >= 3 && kn.length <= 4, it.key);
    assert.equal(new Set(kn).size, kn.length);
    assert.ok(kn.includes(d7(it.k).map(gName).join(" – ")));
    for (const t of kn) assert.ok(t.startsWith(gName(it.root) + " – "), t);
  }
  // Prüfung Schritt 2: Zahl der Knöpfe je Symbol – vier, wo alle drei Ablenker ohne Doppelvorzeichen gehen; drei, wo
  // einer entfällt (Gis7: große Septime Fisis; Es7, As7, Des7: verminderte Quinte mit Doppel-♭) und bei Ges7 (zwei
  // entfallen, dafür der Ersatz). Der Ersatz (übermäßiger Dreiklang mit kleiner Septime) steht nur bei Ges7.
  const zahl = Object.fromEntries(MAJOR_KEYS.map((k) => { const r = d7(k)[0]; return [symbol(r), toeneKnoepfe(r, () => 0.3).length]; }));
  assert.deepEqual(zahl, { Ges7: 3, Des7: 3, As7: 3, Es7: 3, B7: 4, F7: 4, C7: 4, G7: 4, D7: 4, A7: 4, E7: 4, H7: 4, Fis7: 4, Cis7: 4, Gis7: 3 });
  for (const k of MAJOR_KEYS) {
    const r = d7(k)[0], kn = toeneKnoepfe(r, () => 0.3);
    // übermäßige Quinte über dem Grundton (8 Halbtöne) nur im Ersatz
    const ueb = kn.filter((t) => { const q5 = parseNoteName(t.split(" – ")[2]); return pc(midi(N(q5.letter, 4, q5.acc)) - midi(r)) === 8; });
    assert.equal(ueb.length, symbol(r) === "Ges7" ? 1 : 0, symbol(r));
  }
  // Ges7 (vz 7): nur der Dur-Dreiklang mit großer Septime geht ohne Doppel-♭, dazu der Ersatz
  assert.deepEqual(toeneKnoepfe(N("G", 4, -1), () => 0.5).slice().sort(), ["Ges – B – D – Fes", "Ges – B – Des – F", "Ges – B – Des – Fes"]);
  // E7: Ablenker E-Dur mit großer Septime, e-Moll mit kleiner Septime, e vermindert mit kleiner Septime
  assert.deepEqual(toeneKnoepfe(N("E", 4), () => 0.99).slice().sort(), ["E – G – B – D", "E – G – H – D", "E – Gis – H – D", "E – Gis – H – Dis"]);
});

test("Stufen 15, 16: alle vier Stellungen, Stellung und Schichtung aus dem Kern", () => {
  assert.deepEqual(D7_STELLUNGEN, ["Grundstellung", "Quintsextakkord", "Terzquartakkord", "Sekundakkord"]);
  assert.deepEqual(D7_LABELS, ["Grundstellung", "Quintsextakkord (1. Umkehrung)", "Terzquartakkord (2. Umkehrung)", "Sekundakkord (3. Umkehrung)"]);
  for (const vz of VZ_WERTE) for (const it of vorrat(15, vz)) {
    assert.equal(stellung(it.notes), it.inv, it.key);
    assert.deepEqual(schichtung(it.notes).map(gName), d7(it.k).map(gName), it.key);
    assert.deepEqual(ueberBass(it.notes), [[3, 5, 7], [3, 5, 6], [3, 4, 6], [2, 4, 6]][it.inv], it.key);
    assert.equal(gName(it.root), gName(d7(it.k)[0]));
  }
  for (let inv = 0; inv < 4; inv++) assert.equal(vorrat(15).filter((it) => it.inv === inv).length, 18);
  const g = vorrat(15).filter((it) => it.clef === "treble" && it.k.sig === 0).map((it) => names(it.notes));
  assert.deepEqual(g, ["g'-h'-d''-f''", "h'-d''-f''-g''", "d'-f'-g'-h'", "f'-g'-h'-d''"]);
  const q = find(L[16], (x) => x.item.inv === 1 && x.item.k.sig === 0);
  assert.equal(q.answer, "Quintsextakkord (1. Umkehrung)");
  assert.deepEqual(q.choices, D7_LABELS);
});

/* ---------- Rechenkern ---------- */

test("Kern: terzen, schichtung, reihenfolgen, ueberBass, stellung (Dreiklänge)", () => {
  const C = [N("C", 4), N("E", 4), N("G", 4)], S6 = [N("E", 4), N("G", 4), N("C", 5)], Q64 = [N("G", 4), N("C", 5), N("E", 5)];
  assert.deepEqual(terzen(C), ["gross", "klein"]);
  assert.equal(terzenText(C), "groß – klein");
  assert.equal(terzenText([N("A", 4), N("C", 5), N("E", 5)]), "klein – groß");
  assert.equal(terzenText([N("H", 4), N("D", 5), N("F", 5)]), "klein – klein");
  assert.equal(terzenText([N("C", 4), N("E", 4), N("G", 4, 1)]), "groß – groß");
  for (const x of [C, S6, Q64]) {
    assert.deepEqual(schichtung(x).map(gName), ["C", "E", "G"]);
    assert.equal(terzenText(x), "groß – klein");
  }
  // Schichtung von unten: der Grundton höchstens auf der Höhe des tiefsten Tons
  assert.deepEqual(schichtung(S6).map(helm), ["c'", "e'", "g'"]);
  assert.deepEqual(reihenfolgen(S6), [["C", "E", "G"], ["E", "G", "C"], ["G", "C", "E"]]);
  assert.deepEqual([C, S6, Q64].map(ueberBass), [[3, 5], [3, 6], [4, 6]]);
  assert.deepEqual([C, S6, Q64].map(stellung), [0, 1, 2]);
  assert.equal(schichtung([N("C", 4), N("D", 4), N("G", 4)]), null);
  assert.equal(terzen([N("C", 4), N("D", 4), N("G", 4)]), null);
  assert.equal(schichtung([N("C", 4), N("E", 4)]), null);
  assert.equal(stellung([N("C", 4), N("D", 4), N("G", 4)]), -1);
  // über alle Dreiklänge des Pakets: Schichtung = Grundton, Terz, Quinte; genau eine Reihenfolge ist eine Schichtung
  for (const it of vorrat(5)) {
    const s = schichtung(it.notes);
    assert.equal(gName(s[0]), gName(it.root));
    assert.equal(stellung(it.notes), it.inv);
    assert.equal(terzenText(it.notes), { dur: "groß – klein", moll: "klein – groß" }[it.type]);
    const r = reihenfolgen(it.notes);
    assert.equal(r.length, 3);
    const isStack = (ns) => ns.every((n, i) => i === 0 || (LETTERS.indexOf(n[0]) - LETTERS.indexOf(ns[i - 1][0]) + 7) % 7 === 2);
    assert.equal(r.filter(isStack).length, 1, it.key);
  }
  // Inversion-Namen wie music.js
  assert.deepEqual(INVERSION_LABELS.map((l) => l.split(" ")[0]), INVERSIONS);
});

test("Kern: SCHRITTE und ART wie im Plan (Abschnitt 12)", () => {
  assert.deepEqual(SCHRITTE, {
    terzen: ["1 · Terzen", "2 · Name"], stellung: ["1 · Intervalle", "2 · Stellung"], grundton: ["1 · Terzen schichten", "2 · Grundton"],
    stufe: ["1 · Stufe", "2 · Dreiklang"], bauen: ["1 · Grundton", "2 · Terzen"], symbol: ["1 · Akkordsymbol", "2 · Tonart"],
    d7stellung: ["1 · Terzen schichten", "2 · Stellung"],
  });
  assert.deepEqual(NOS.map((n) => ART[n]), ["terzen", "terzen", "terzen", "terzen", "stellung", "stellung", "grundton", "grundton",
    "stufe", "stufe", "bauen", "bauen", "symbol", "symbol", "d7stellung", "d7stellung"]);
  for (const no of NOS) assert.ok(SCHRITTE[ART[no]], `${no}`);
  assert.equal(triadLabel(N("A", 4), "moll"), "a-Moll-Dreiklang");
  assert.equal(triadLabel(N("E", 4, -1), "uebermaessig"), "übermäßiger Dreiklang auf es");
  assert.equal(sigLabel(-3), "3 ♭");
});

/* ---------- Texte, Knöpfe, Untertitel ---------- */

test("Knöpfe mit Notennamen in der Reihenfolge der Stammtöne (Stufe 7), Anzahl der Knöpfe je Stufe", () => {
  for (const it of vorrat(7)) {
    const q = makeFromItem(7, it);
    const stamm = q.choices.map((c) => LETTERS.indexOf(parseNoteName(c).letter));
    assert.deepEqual(stamm, stamm.slice().sort((a, b) => a - b), q.choices.join());
    assert.deepEqual(q.choices.slice().sort(), it.notes.map(gName).sort());
  }
  const counts = { 1: 2, 2: 2, 3: 4, 4: 4, 5: 3, 6: 3, 7: 3, 9: 3, 10: 7, 13: 4, 15: 4, 16: 4 };
  for (const [no, n] of Object.entries(counts)) assert.equal(L[no].question(null).choices.length, n, `Stufe ${no}`);
  assert.deepEqual(L[1].question(null).choices, ["Dur", "Moll"]);
  assert.deepEqual(L[3].question(null).choices, ["Dur", "Moll", "vermindert", "übermäßig"]);
  assert.deepEqual(L[6].question(null).choices, INVERSION_LABELS);
});
// Aufgabe genau zu einem Eintrag: so lange ziehen, bis er kommt (Vorräte bis 138 Einträge)
function makeFromItem(no, it) {
  for (let i = 0; i < 20000; i++) { const q = L[no].question(null); if (q.item.key === it.key) return q; }
  throw new Error(`Stufe ${no}: ${it.key} nie gezogen`);
}

test("Untertitel: Stufen 1 bis 8 fest, 9 bis 16 mit der Tonarten-Auswahl und der Zahl der Aufgaben (Zusage 7)", () => {
  assert.equal(L[1].subtitle, "Beide Schlüssel · 46 Dreiklänge · mit Hilfen");
  assert.equal(L[2].subtitle, "Beide Schlüssel · 46 Dreiklänge");
  assert.equal(L[8].subtitle, "Beide Schlüssel · 138 Akkorde");
  assert.equal(L[10].subtitle({}), "Dur bis 4 Vorzeichen · beide Schlüssel · 126 Akkorde");
  for (const vz of VZ_WERTE) for (const no of STUFEN_MIT_VZ) {
    const t = L[no].subtitle({ state: stateVz(vz) });
    assert.ok(t.startsWith(`Dur bis ${vz} Vorzeichen · beide Schlüssel · ${vorrat(no, vz).length} `), t);
    assert.equal(t, subtitleOf(no, { state: stateVz(vz) }));
    assert.equal(t.endsWith(" · mit Hilfen"), no % 2 === 1);
  }
  for (const no of NOS.filter((n) => !STUFEN_MIT_VZ.includes(n))) assert.equal(typeof L[no].subtitle, "string");
});

test("Hinweise der Startkarte wie Abschnitt 2 (Auswahl)", () => {
  assert.equal(L[1].hint, "Ein Dreiklang besteht aus zwei Terzen übereinander. Dur: unten die große Terz (4 Halbtöne), oben die kleine (3). Moll: umgekehrt.");
  assert.equal(L[2].hint, "Dur: große Terz unten (4 Halbtöne), kleine oben (3). Moll: kleine Terz unten, große oben. Hör nach der Antwort genau hin.");
  assert.ok(L[8].hint.startsWith("Ordne die Töne so, dass nur Terzen übereinanderstehen.") && L[8].hint.includes("z. B. Fis oder B"));
  assert.equal(L[9].hint, L[10].hint);
  assert.equal(L[11].hint, "Der Dominantseptakkord steht auf der V. Stufe: ein Dur-Dreiklang und darüber noch eine kleine Terz. Vier Töne, drei Terzen: groß – klein – klein.");
  assert.equal(L[16].hint, "Grundton unten: Grundstellung. Terz unten: Quintsextakkord. Quinte unten: Terzquartakkord. Septime unten: Sekundakkord.");
});

test("Texte: keine verbotenen Wörter, kein „Lage“ für Stellungen, reveal ohne „Das war ein“ vor Tonarten (wie alt)", () => {
  const banned = /Fehler!|falsch|mühelos|Held|Champion/;
  for (const l of dreiklang.levels) for (let i = 0; i < 200; i++) {
    const q = l.question(null);
    const all = [l.title, typeof l.subtitle === "function" ? l.subtitle({}) : l.subtitle, l.hint, q.prompt, q.display, q.reveal, ...(q.choices || [])].join(" ");
    assert.ok(!banned.test(all), l.id);
    assert.ok(!/\bLage\b/.test(all), `${l.id}: ${all}`);
    assert.ok(!/Das war ein (\d|keine|[A-H][a-z]*-Dur[,.]|[A-H][a-z]*-Dur$)/.test(q.reveal), q.reveal);
  }
  const s6 = find(L[6], (q) => q.display === "Sextakkord von C-Dur");
  assert.equal(s6.reveal, "Richtig wäre: Sextakkord (1. Umkehrung). Unten liegt E, die Terz des C-Dur-Dreiklangs.");
  const h = find(L[4], (q) => q.display === "verminderter Dreiklang auf h");
  assert.equal(h.reveal, "Richtig wäre: vermindert. Das war ein verminderter Dreiklang auf h.");
  const g = find(L[8], (q) => q.item.inv === 1 && gName(q.item.root) === "C" && q.item.type === "dur");
  assert.equal(g.reveal, "Der Grundton ist C. Das war ein Sextakkord von C-Dur.");
  assert.ok(L[8].check(g, 0) && L[8].check(g, 12) && !L[8].check(g, 4), "Stufe 8: Klaviatur nach Tonklasse (wie alt 3)");
});

/* ---------- statKeys und gewichtete Auswahl (Abschnitt 11) ---------- */

test("statKeys: je Gruppe wie Abschnitt 11, Stufe mit und ohne Hilfen teilen sich den Eintrag, keiner gleicht einem anderen Paket", () => {
  const byNo = (no) => [...new Set(vorrat(no, 7).map((it) => statOf(no, it)))];
  assert.ok(byNo(1).includes("Dur-Dreiklang (Violin)") && byNo(3).includes("übermäßiger Dreiklang (Bass)"));
  assert.deepEqual(byNo(5).sort(), ["Grundstellung (Bass)", "Grundstellung (Violin)", "Quartsextakkord (Bass)", "Quartsextakkord (Violin)", "Sextakkord (Bass)", "Sextakkord (Violin)"]);
  assert.ok(byNo(7).includes("Grundton im Sextakkord (Violin)"));
  assert.deepEqual(byNo(9), ROMAN.map((r) => `Stufe ${r} in Dur`));
  assert.deepEqual(byNo(11).sort(), D7_TABELLE.map((r) => r[1]).sort());
  // Prüfung Schritt 2: auch 13 und 14 je Symbol (11 bis 14 teilen sich die Einträge)
  for (const no of [12, 13, 14]) assert.deepEqual(byNo(no).sort(), byNo(11).sort(), `Stufe ${no}`);
  assert.deepEqual(byNo(15), ["Dominantseptakkord in Grundstellung", "Quintsextakkord", "Terzquartakkord", "Sekundakkord"]);
  for (const [a, b] of [[1, 2], [3, 4], [5, 6], [7, 8], [9, 10], [11, 12], [13, 14], [15, 16]]) assert.deepEqual(byNo(a).sort(), byNo(b).sort());
  // keine Gleichheit mit statKeys anderer Pakete (aus deren Aufgaben gesammelt)
  const fremd = new Set();
  for (const p of PACKS.filter((x) => x !== dreiklang)) for (const l of p.levels) {
    let prev = null;
    for (let i = 0; i < 200; i++) { prev = l.question(prev, { state: fresh(), notes: {} }); if (prev.statKey) fremd.add(prev.statKey); }
  }
  assert.ok(fremd.size > 50);
  const eigene = new Set(NOS.flatMap(byNo));
  for (const k of eigene) assert.ok(!fremd.has(k), k);
});

test("gewichtete Auswahl: eine unsichere Gruppe kommt öfter; ohne notes gleichverteilt; nie dieselbe wie prev", () => {
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const notes = { "Moll-Dreiklang (Bass)": { ok: 1, bad: 9, hist: "0000000001" } };
  // sicher sind alle anderen Gruppen
  for (const k of ["Dur-Dreiklang (Violin)", "Dur-Dreiklang (Bass)", "Moll-Dreiklang (Violin)"]) notes[k] = { ok: 10, bad: 0, hist: "1111111111", last: "2026-11-27" };
  let hit = 0, n = 4000, prev = null;
  for (let i = 0; i < n; i++) {
    const it = pick(vorrat(2), 2, prev, { notes, rand, heute: "2026-11-27" });
    if (prev) assert.notEqual(it.key, prev.item.key);
    prev = { item: it };
    if (statOf(2, it) === "Moll-Dreiklang (Bass)") hit++;
  }
  // gleichverteilt wäre gut ein Viertel; gewichtet (4 gegen 1) deutlich mehr
  assert.ok(hit / n > 0.45, `${hit / n}`);
  let plain = 0;
  for (let i = 0; i < n; i++) if (statOf(2, pick(vorrat(2), 2, null, { rand })) === "Moll-Dreiklang (Bass)") plain++;
  assert.ok(plain / n > 0.18 && plain / n < 0.3, `${plain / n}`);
});

/* ---------- Tonarten-Auswahl in den Aufgaben ---------- */

test("Tonarten-Auswahl: Stufen 9 bis 16 folgen vzOf(state), auch in makeRound und makeMixed; 1 bis 8 nie", () => {
  for (const vz of VZ_WERTE) {
    const state = stateVz(vz);
    for (const no of STUFEN_MIT_VZ) {
      const round = makeRound(L[no], 10, { notes: {}, state });
      assert.equal(round.length, 10);
      for (const q of round) assert.ok(Math.abs(q.item.k.sig) <= vz, `${no} ${vz}`);
      // über viele Runden kommen auch die äußersten Tonarten der Auswahl vor
      const sigs = new Set();
      for (let i = 0; i < 40; i++) for (const q of makeRound(L[no], 10, { notes: {}, state })) sigs.add(Math.abs(q.item.k.sig));
      assert.ok(sigs.has(vz), `${no} ${vz}`);
    }
    const mixed = makeMixed(PACKS, [{ id: "dreiklang-10", n: 4 }, { id: "dreiklang-12", n: 3 }, { id: "dreiklang-16", n: 3 }], { notes: {}, state });
    assert.equal(mixed.length, 10);
    for (const q of mixed) assert.ok(Math.abs(q.item.k.sig) <= vz, `gemischt ${vz}`);
  }
  // kanonische Form: vz fehlt im Stand → 4; der Stand wird nie direkt als klasse.vz gelesen
  const ohne = { ...fresh(), klasse: { jahrgang: 7, zweig: null, dran: { dreiklang: 14 } } };
  for (let i = 0; i < 200; i++) assert.ok(Math.abs(L[9].question(null, { state: ohne }).item.k.sig) <= 4);
  const src = readFileSync(new URL("../../src/packs/dreiklang.js", import.meta.url), "utf8")
    + readFileSync(new URL("../../src/packs/dreiklang-kern.js", import.meta.url), "utf8");
  assert.ok(!/klasse\.vz|\bk\.vz/.test(src.replace(/^\s*\/\/.*$/gm, "")), "vz nur über vzOf lesen");
});

test("Zusage an Lehrkräfte: „Gilt für die Stufen 9 bis 16 von „Dreiklänge““ – genau diese Stufen hängen von vz ab", () => {
  const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
  const m = /Gilt für die Stufen (\d+) bis (\d+) von „([^“]+)“\./.exec(html);
  assert.ok(m, "Satz in index.html");
  assert.equal(m[3], dreiklang.title);
  const von = +m[1], bis = +m[2];
  // abhängig = für irgendein Paar vz die Aufgaben (Schlüssel) verschieden
  const haengt = NOS.filter((no) => VZ_WERTE.some((a) => VZ_WERTE.some((b) => vorrat(no, a).map((it) => it.key).join() !== vorrat(no, b).map((it) => it.key).join())));
  assert.deepEqual(haengt, NOS.filter((n) => n >= von && n <= bis));
  assert.deepEqual(haengt, [...STUFEN_MIT_VZ]);
  // und auch in den Aufgaben selbst (question mit Spielstand)
  for (const no of NOS) {
    const sigs = new Set();
    for (let i = 0; i < 300; i++) { const q = L[no].question(null, { state: stateVz(7) }); if (q.item.k) sigs.add(Math.abs(q.item.k.sig)); }
    assert.equal([...sigs].some((s) => s > 4), STUFEN_MIT_VZ.includes(no), `Stufe ${no}`);
  }
});

/* ---------- Gerüste Hilfen und Vorführungen ---------- */

test("Gerüst dreiklang-hilfen.js: endgültige Namen, gültiges HTML, Werte aus music.js", () => {
  for (const f of ["terzTabelle", "typenTabelle", "stellungTabelle", "terzenreihe", "stufenTabelle", "symbolZeile", "d7StellungTabelle"]) {
    assert.equal(typeof hilfen[f], "function", f);
    const h = hilfen[f]();
    assert.ok(typeof h === "string" && h.startsWith("<"), f);
    assert.ok(!/#[0-9a-f]{3,6}\b/i.test(h), `${f}: Farben nur über Tokens`);
  }
  assert.deepEqual(hilfen.TERZENREIHE, ["C", "E", "G", "H", "D", "F", "A", "C"]);
  const t = hilfen.typenTabelle();
  for (const s of ["groß – klein", "klein – groß", "klein – klein", "groß – groß", "4 + 3", "3 + 4", "3 + 3", "4 + 4"]) assert.ok(t.includes(s), s);
  assert.ok(hilfen.symbolZeile().includes("G7 = Dominantseptakkord auf G (G – H – D – F)"));
  for (const l of INVERSION_LABELS) assert.ok(hilfen.stellungTabelle().includes(l));
  for (const l of D7_LABELS) assert.ok(hilfen.d7StellungTabelle().includes(l));
});

test("Gerüst dreiklang-demo.js: endgültige Namen, jede Vorführung gültig (Frage, zwei Schritte, Ergebnis) für jede Aufgabe ihrer Stufe", () => {
  for (const f of ["terzenDemo", "stellungDemo", "grundtonDemo", "stufenDemo", "d7Demo", "symbolDemo", "d7StellungDemo", "boards", "circleRing", "circleHtml"]) {
    assert.equal(typeof demos[f], "function", f);
  }
  const check = (d, art, id) => {
    assert.deepEqual(d.steps, SCHRITTE[art], id);
    assert.ok(d.frames.length >= 2 && d.frames.length <= 6, id);
    assert.equal(d.frames[0].step, 0);
    assert.ok(d.frames[d.frames.length - 1].result && d.frames[d.frames.length - 1].result.title, id);
    for (const fr of d.frames) assert.ok(fr.body.includes("<svg"), id);
  };
  for (const no of [1, 3, 5, 7, 9, 11, 13, 15]) for (const vz of [2, 7]) {
    for (let i = 0; i < 40; i++) {
      const q = L[no].question(null, { state: stateVz(vz) });
      check(L[no].demo(q), ART[no], `${L[no].id}`);
    }
  }
  for (const k of MAJOR_KEYS) for (const clef of ["treble", "bass"]) check(demos.d7Demo(k, clef), "bauen", k.name);
});

test("Lerntafeln: Dreiklangstypen je Schlüssel und Quintenzirkel wie bisher (wie alt)", () => {
  assert.equal(dreiklang.learn.length, 3);
  assert.deepEqual(dreiklang.learn.map((c) => [c.title, c.clef]), [["Dreiklangstypen", "treble"], ["Dreiklangstypen", "bass"], ["Quintenzirkel", undefined]]);
  const t = dreiklang.learn[0].render();
  assert.ok(t.includes("4 + 3") && t.includes("3 + 4") && t.includes("3 + 3") && t.includes("4 + 4"));
  assert.ok(t.includes("c'-e'-gis'") && t.includes("c'-es'-ges'"));
  assert.ok(dreiklang.learn[1].render().includes("c-es-g"));
  const ring = demos.circleRing();
  assert.deepEqual(ring.map((e) => e.major), ["C", "G", "D", "A", "E", "H/Ces", "Fis/Ges", "Cis/Des", "As", "Es", "B", "F"]);
  assert.deepEqual(ring.map((e) => e.minor), ["a", "e", "h", "fis", "cis", "gis/as", "dis/es", "ais/b", "f", "c", "g", "d"]);
  const c = dreiklang.learn[2].render({ state: fresh() });
  assert.ok(c.includes("<svg") && c.includes("Fis/Ges"));
  assert.ok(!/#[0-9a-f]{3,6}\b/i.test(t + c));
  assert.ok(staffSvg("treble", "").startsWith("<svg"));
});

/* ---------- Höhe der Notenzeile (für Schritt 3 und 6) ---------- */

test("Notenzeile jeder Aufgabe mit derselben Höhe (viewBox) wie die Startkarte; auch revealSvg", () => {
  const vb = (svg) => /viewBox="([^"]+)"/.exec(svg)[1].split(" ")[3];
  for (const l of dreiklang.levels) {
    const h = vb(l.example);
    for (let i = 0; i < 60; i++) {
      const q = l.question(null, { state: stateVz(7) });
      assert.equal(vb(q.svg), h, l.id);
      if (q.revealSvg) assert.equal(vb(q.revealSvg), h, `${l.id}: revealSvg`);
    }
  }
});

/* ---------- Prüfung Schritt 2: Texte der Auflösung über jeden Eintrag der Vorräte ---------- */

// Aufgabe zu genau einem Eintrag des Vorrats: Der erste Zug des Zufalls wählt den Eintrag (pick ohne ctx.notes),
// die weiteren mischen nur Knöpfe
function frageZu(level, vz, i, n) {
  let c = 0;
  return level.question(null, { state: stateVz(vz), rand: () => (c++ === 0 ? (i + 0.5) / n : 0.37) });
}

test("Auflösung nennt Stufe, Ton unten und V. Stufe richtig – jeder Eintrag der Stufen 9, 10, 13 bis 16 bei vz 7 (aus music.js nachgerechnet)", () => {
  const ROLLE = { 0: "der Grundton", 2: "die Terz", 4: "die Quinte", 6: "die Septime" };
  const abstand = (a, b) => (LETTERS.indexOf(b.letter) - LETTERS.indexOf(a.letter) + 7) % 7;
  for (const no of [9, 10, 13, 14, 15, 16]) {
    const items = vorrat(no, 7);
    items.forEach((it, i) => {
      const q = frageZu(L[no], 7, i, items.length);
      assert.equal(q.item, it, `${L[no].id}: Eintrag ${i}`);
      const sc = majorScale(it.k.tonic);
      if (no <= 10) {
        // Stufe = Platz des Grundtons in der Tonleiter der Tonart
        const deg = sc.findIndex((n) => n.letter === it.root.letter && n.acc === it.root.acc) + 1;
        assert.ok(deg >= 1 && deg === it.deg, it.key);
        if (no === 9) {
          assert.ok(q.prompt.includes(`auf der ${ROMAN[deg - 1]}. Stufe von ${it.k.name}`), q.prompt);
          assert.ok(q.display.startsWith(`${ROMAN[deg - 1]}. Stufe · ${q.answer} → `), q.display);
          assert.ok(q.reveal.includes(`Auf der ${ROMAN[deg - 1]}. Stufe von ${it.k.name} steht ein `), q.reveal);
        } else {
          assert.equal(q.answer, ROMAN[deg - 1]);
          assert.ok(q.display.endsWith(`, Stufe ${ROMAN[deg - 1]}`), q.display);
          assert.ok(q.reveal.startsWith(`Richtig wäre: ${ROMAN[deg - 1]}. Der Grundton ${gName(it.root)} ist die ${ROMAN[deg - 1]}. Stufe von ${it.k.name}`), q.reveal);
        }
        return;
      }
      // Dominantseptakkord: Der Grundton ist der fünfte Ton der Tonleiter
      assert.equal(gName(it.root), gName(sc[4]), it.key);
      if (no === 13 || (no === 14 && it.art === "noten")) {
        assert.equal(q.answer, it.k.name);
        assert.equal(q.reveal, `Richtig wäre: ${it.k.name}. ${gName(sc[4])} ist die V. Stufe von ${it.k.name}.`);
        assert.equal(q.display, `${gName(sc[4])}7 · ${gName(sc[4])} ist die V. Stufe → ${it.k.name}`);
      } else if (no === 14) {
        const t = [sc[4], sc[6], sc[1], sc[3]].map(gName).join(" – ");
        assert.equal(q.answer, t);
        assert.equal(q.reveal, `Richtig wäre: ${t}. ${gName(sc[4])}7 ist der Dominantseptakkord auf ${gName(sc[4])}: groß – klein – klein.`);
        assert.equal(q.display, `${gName(sc[4])}7: ${t} (V. Stufe von ${it.k.name})`);
      } else {
        const low = it.notes.slice().sort((a, b) => dia(a) - dia(b))[0], d = abstand(it.root, low);
        assert.equal(q.answer, D7_LABELS[[0, 2, 4, 6].indexOf(d)], it.key);
        assert.equal(q.reveal, `Richtig wäre: ${q.answer}. Unten liegt ${gName(low)}, ${ROLLE[d]} von ${gName(sc[4])}7.`);
        assert.equal(q.display, `${q.answer} von ${gName(sc[4])}7 (unten ${gName(low)})`);
      }
    });
  }
});
