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
import { PACKS } from "../../src/packs/index.js";
import { VZ_MIN, VZ_MAX, VZ_STANDARD, VZ_WERTE } from "../../src/klasse.js";
import { fresh } from "../../src/store.js";
import { makeRound, makeMixed, hasHelps, usesNames, helpsHtml, helpFrom, HELP_OCTAVES, stepInput, checkStep, levelNoteSteps, stepsFeedback, stepsResult, waitsAfter, feedbackText } from "../../src/engine.js";
import { gapsOf } from "../../src/repeat.js";
import { startHint, TWO_STEPS_NOTE } from "../../src/views/practice.js";
import {
  N, LETTERS, gName, helm, midi, pc, dia, staffPos, triadTypeOf, inversionOf, triadRoot, MAJOR_KEYS, ROMAN, INVERSIONS,
  degreeTriad, majorScale, intervalNumber, parseNoteName,
} from "../../src/music.js";
import { keyAcc, chordSvg, placeLow, symbolSvg } from "../../src/chord.js";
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

// Aufgabe zu genau einem Eintrag des Vorrats: Der erste Zug des Zufalls wählt den Eintrag (pick ohne ctx.notes),
// die weiteren mischen nur Knöpfe
function frageZu(level, vz, i, n) {
  let c = 0;
  return level.question(null, { state: stateVz(vz), rand: () => (c++ === 0 ? (i + 0.5) / n : 0.37) });
}

/* ---------- Paket und Stufen ---------- */

test("Paket in der Registry, 16 Stufen dreiklang-1 … -16, Hilfen in den ungeraden", () => {
  assert.ok(PACKS.includes(dreiklang));
  // seit Welle 14 steht „Hören“ dahinter (das letzte Paket); Vergleich über die IDs (ein Vergleich der Pakete selbst
  // schriebe beim Scheitern beide ganz aus)
  // geändert (Welle Kadenz, AP 6): „Kadenz“ steht zwischen „Dreiklänge“ und „Hören“ (F2); Dreiklänge jetzt drittletztes
  // geändert (Welle Hören 2, AP 5a): „Hören 2“ steht ganz hinten; Dreiklänge jetzt viertletztes Paket
  assert.deepEqual(PACKS.slice(-4).map((p) => p.id), ["dreiklang", "kadenz", "hoeren", "klang"], "Dreiklänge vor Kadenz, Hören und Hören 2, als viertletztes Paket");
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
    // seit Schritt 3: die Stufen mit Hilfen zweischrittig, die ohne einschrittig
    assert.equal(!!l.twoSteps, l.no % 2 === 1, `${l.id}: twoSteps`);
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
    // Die Tabelle der Stufe steht in den Hilfen, so wie dreiklang-hilfen.js sie liefert (ihr HTML prüft
    // test/packs/dreiklang-hilfen.test.js – Schritt 4 ändert es, ohne dass dieser Test bricht)
    const tab = l.helpTable();
    assert.ok(tab.length > 0 && helpsHtml(l, a).includes(tab), l.id);
  }
  assert.ok(L[1].helpText.includes("4 = große Terz, 3 = kleine Terz"));
  // welche Bausteine je Stufe (Abschnitt 3)
  const H = hilfen;
  assert.equal(L[1].helpTable(), H.terzTabelle() + H.typenTabelle(["dur", "moll"]));
  assert.equal(L[3].helpTable(), H.terzTabelle() + H.typenTabelle(["dur", "moll", "vermindert", "uebermaessig"]));
  assert.equal(L[5].helpTable(), H.stellungTabelle());
  assert.equal(L[7].helpTable(), H.terzenreihe());
  assert.equal(L[9].helpTable(), H.stufenTabelle());
  assert.equal(L[11].helpTable(), H.terzTabelle() + H.d7TerzenZeile());
  // geändert (Welle Kadenz, AP 3): unter der Symbol-Zeile die Leitton-Hilfe zum Aufklappen (PLAN Welle Kadenz, Abschnitt 9)
  assert.equal(L[13].helpTable(), H.symbolZeile() + H.leittonHilfe());
  assert.equal(L[15].helpTable(), H.terzenreihe() + H.d7StellungTabelle());
});

// Prüfung Schritt 2: Im Violinschlüssel liegt der Grundton von Ces-Dur (ces') unter dem c' – ohne q.helpFrom begann
// die Klaviatur der Stufe 11 erst darüber, und nichts war markiert
test("Hilfe-Klaviatur: jeder markierte Ton liegt auf der Klaviatur – jede Aufgabe der Stufen 1, 3, 11, 13 bei jedem vz", () => {
  for (const no of [1, 3, 11, 13]) for (const vz of VZ_WERTE) {
    const items = vorrat(no, vz);
    items.forEach((it, i) => {
      const q = frageZu(L[no], vz, i, items.length);
      const from = helpFrom(q), marks = q.helpMarks.map(midi);
      assert.ok(marks.length >= 1 && marks.every((m) => m >= from && m <= from + 12 * HELP_OCTAVES), `${L[no].id} ${it.key}: ${q.helpMarks.map(helm).join(" ")} ab ${from}`);
      const html = helpsHtml(L[no], q);
      for (const m of new Set(marks)) assert.match(html, new RegExp(`class="[wb]key mark" data-midi="${m}"`), `${L[no].id} ${it.key}`);
      if (no === 11) {
        assert.deepEqual(q.helpMarks.map(gName), [gName(it.k.tonic)], "nur der Grundton der Tonart");
        assert.equal(from % 12, 0); assert.ok(marks[0] - from < 12, "die Klaviatur beginnt mit dem C auf oder unter dem Grundton");
      }
    });
  }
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
  assert.equal(vi.display, "e-Moll-Dreiklang auf der VI. Stufe");
  // Prüfung Welle 13, Lehrkraft B4: überall „VI. Stufe“, nie „Stufe VI“
  for (const vz of VZ_WERTE) for (let i = 0; i < vorrat(10, vz).length; i++) {
    const q = frageZu(L[10], vz, i, vorrat(10, vz).length), R = ROMAN[q.item.deg - 1];
    assert.ok(q.display.endsWith(` ${R}. Stufe`) && !/Stufe [IV]/.test(q.display + q.reveal + q.statKey), q.display);
  }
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
  assert.equal(q.reveal, "Richtig wäre: D. Der Dominantseptakkord von A-Dur ist E7: E – Gis – H – D (V. Stufe, groß – klein – klein).");
  // Schritt 1 mit leerer Zeile, ab Schritt 2 der Dur-Dreiklang (Schritt 3)
  assert.equal((q.svg.match(/class="notehead/g) || []).length, 0);
  assert.equal(q.svg, staffSvg(q.clef, ""));
  assert.equal((q.steps[1].svg.match(/class="notehead/g) || []).length, 3);
  assert.equal(q.steps[1].svg, staffSvg(q.clef, chordSvg(q.item.notes.slice(0, 3), q.clef, 170, { keySig: 0 })));
  assert.equal((q.revealSvg.match(/class="notehead/g) || []).length, 4);
  // Startkarte: der Dur-Dreiklang (die Zeile des zweiten Schritts)
  assert.equal((L[11].example.match(/class="notehead/g) || []).length, 3);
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
  // die Lage der Antwort wechselt (C-Dur: F…A, B…E bzw. C…E); G-Dur (zu G7) steht immer daneben, deshalb ist die
  // Antwort nur am rechten Rand der Auswahl ganz rechts (Prüfung Welle 13, Lehrkraft B3)
  const lagen = new Set(Array.from({ length: 40 }, (_, i) => tonartKnoepfe(keyBySig(0), () => i / 40).indexOf("C-Dur")));
  assert.deepEqual([...lagen].sort(), [0, 1, 2]);
  assert.deepEqual(new Set(Array.from({ length: 40 }, (_, i) => tonartKnoepfe(keyBySig(7), () => i / 40).indexOf("Cis-Dur"))), new Set([3]));
  const arten = vorrat(14).map((it) => it.art);
  assert.equal(arten.filter((a) => a === "noten").length, 18);
  assert.equal(arten.filter((a) => a === "symbol").length, 9);
  const s = find(L[14], (x) => x.item.art === "symbol" && x.item.k.name === "A-Dur");
  assert.equal(s.prompt, "Welche Töne hat E7?");
  assert.equal(s.answer, "E – Gis – H – D");
  assert.ok(!s.svg.includes("notehead"), "keine Noten, nur das Symbol");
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
  assert.equal(L[1].subtitle, "Beide Schlüssel · 46 Dreiklänge · zwei Schritte · mit Hilfen");
  assert.equal(L[2].subtitle, "Beide Schlüssel · 46 Dreiklänge");
  assert.equal(L[8].subtitle, "Beide Schlüssel · 138 Akkorde");
  assert.equal(L[10].subtitle({}), "Dur bis 4 Vorzeichen · beide Schlüssel · 126 Akkorde");
  for (const vz of VZ_WERTE) for (const no of STUFEN_MIT_VZ) {
    const t = L[no].subtitle({ state: stateVz(vz) });
    assert.ok(t.startsWith(`Dur bis ${vz} Vorzeichen · beide Schlüssel · ${vorrat(no, vz).length} `), t);
    assert.equal(t, subtitleOf(no, { state: stateVz(vz) }));
    assert.equal(t.endsWith(" · zwei Schritte · mit Hilfen"), no % 2 === 1);
  }
  for (const no of NOS.filter((n) => !STUFEN_MIT_VZ.includes(n))) assert.equal(typeof L[no].subtitle, "string");
});

test("Hinweise der Startkarte wie Abschnitt 2 (Auswahl)", () => {
  assert.equal(L[1].hint, "Ein Dreiklang besteht aus zwei Terzen übereinander. Dur: unten die große Terz (4 Halbtöne), oben die kleine (3). Moll: umgekehrt.");
  assert.equal(L[2].hint, "Dur: große Terz unten (4 Halbtöne), kleine oben (3). Moll: kleine Terz unten, große oben. Hör nach der Antwort genau hin.");
  assert.equal(L[7].hint, "Ordne die Töne so, dass nur Terzen übereinanderstehen. Der unterste Ton dieser Schichtung ist der Grundton.");
  // Stufe 8: derselbe Gedanke und der Satz zur Eingabe, kurz (Prüfung Schritt 2: erster Knopf der Startkarte bei 320 × 640)
  assert.equal(L[8].hint, "Ordne die Töne in Terzen: Der unterste Ton ist der Grundton. Tippe den ganzen Namen an, z. B. Fis oder B, oder schreib ihn.");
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
  assert.equal(s6.reveal, "Richtig wäre: Sextakkord (1. Umkehrung). Über dem tiefsten Ton liegen Terz und Sexte. Unten liegt E, die Terz des C-Dur-Dreiklangs.");
  const h = find(L[4], (q) => q.display === "verminderter Dreiklang auf h");
  assert.equal(h.reveal, "Richtig wäre: vermindert. Das war ein verminderter Dreiklang auf h: unten eine kleine Terz (3 Halbtöne), oben eine kleine (3).");
  const g = find(L[8], (q) => q.item.inv === 1 && gName(q.item.root) === "C" && q.item.type === "dur");
  assert.equal(g.reveal, "Der Grundton ist C. In Terzen: C – E – G, der unterste Ton der Schichtung ist der Grundton. Das war ein Sextakkord von C-Dur.");
  assert.ok(L[8].check(g, 0) && L[8].check(g, 12) && !L[8].check(g, 4), "Stufe 8: Klaviatur nach Tonklasse (wie alt 3)");
});

/* ---------- statKeys und gewichtete Auswahl (Abschnitt 11) ---------- */

test("statKeys: je Gruppe wie Abschnitt 11, Stufe mit und ohne Hilfen teilen sich den Eintrag, keiner gleicht einem anderen Paket", () => {
  const byNo = (no) => [...new Set(vorrat(no, 7).map((it) => statOf(no, it)))];
  assert.ok(byNo(1).includes("Dur-Dreiklang (Violin)") && byNo(3).includes("übermäßiger Dreiklang (Bass)"));
  assert.deepEqual(byNo(5).sort(), ["Grundstellung (Bass)", "Grundstellung (Violin)", "Quartsextakkord (Bass)", "Quartsextakkord (Violin)", "Sextakkord (Bass)", "Sextakkord (Violin)"]);
  assert.ok(byNo(7).includes("Grundton im Sextakkord (Violin)"));
  assert.deepEqual(byNo(9), ROMAN.map((r) => `${r}. Stufe in Dur`));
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

/* ---------- Höhe der Notenzeile (für Schritt 3 und 6) ---------- */

test("Notenzeile jeder Aufgabe mit derselben Höhe (viewBox) wie die Startkarte; auch revealSvg", () => {
  const vb = (svg) => /viewBox="([^"]+)"/.exec(svg)[1].split(" ")[3];
  for (const l of dreiklang.levels) {
    const h = vb(l.example);
    for (let i = 0; i < 60; i++) {
      const q = l.question(null, { state: stateVz(7) });
      assert.equal(vb(q.svg), h, l.id);
      if (q.revealSvg) assert.equal(vb(q.revealSvg), h, `${l.id}: revealSvg`);
      // Schritt 3: auch die Zeile eines Schritts (q.steps[i].svg) – sonst springen die Antwortknöpfe beim Wechsel
      for (const st of q.steps || []) if (st.svg) assert.equal(vb(st.svg), h, `${l.id}: steps[i].svg`);
    }
  }
});

/* ---------- Prüfung Schritt 2: Texte der Auflösung über jeden Eintrag der Vorräte ---------- */

test("Auflösung nennt Stufe, Ton unten und V. Stufe richtig – jeder Eintrag der Stufen 9, 10, 13 bis 16 bei vz 7 (aus music.js nachgerechnet)", () => {
  const ROLLE = { 0: "der Grundton", 2: "die Terz", 4: "die Quinte", 6: "die Septime" };
  // Entscheidung 5 a: Tonika, Subdominante, Dominante nur in der Auflösung der Stufen I, IV, V
  const FN = { 1: "Tonika", 4: "Subdominante", 5: "Dominante" };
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
        const R = ROMAN[deg - 1], fn = FN[deg];
        if (no === 9) {
          assert.equal(q.steps[0].prompt, `Auf welcher Stufe von ${it.k.name} steht der Dreiklang?`);
          assert.equal(q.steps[0].answer, R);
          assert.equal(q.steps[0].ok, `Richtig: ${gName(it.root)} ist die ${R}. Stufe von ${it.k.name}.`);
          assert.equal(q.steps[1].prompt, `${R}. Stufe – welcher Dreiklang steht dort?`);
          assert.ok(q.display.startsWith(`${R}. Stufe · ${q.answer} → `), q.display);
          assert.ok(q.reveal.startsWith(`Richtig wäre: ${q.answer}. Der Grundton ${gName(it.root)} ist die ${R}. Stufe von ${it.k.name}, dort steht ein `), q.reveal);
          assert.equal(q.reveal.endsWith(fn ? `-Dreiklang (${fn}).` : "."), true, q.reveal);
          if (!fn) assert.ok(!/Tonika|Subdominante|Dominante/.test(q.reveal), q.reveal);
        } else {
          assert.equal(q.answer, R);
          assert.ok(q.display.endsWith(it.type === "vermindert" ? `, der ${R}. Stufe` : ` auf der ${R}. Stufe`), q.display);
          assert.ok(q.reveal.startsWith(`Richtig wäre: ${R}. Der Grundton ${gName(it.root)} ist die ${R}. Stufe von ${it.k.name}`), q.reveal);
          assert.equal(q.reveal.endsWith(fn ? `, ${fn}).` : ")."), true, q.reveal);
        }
        return;
      }
      // Dominantseptakkord: Der Grundton ist der fünfte Ton der Tonleiter, darüber 7., 2. und 4. Ton
      assert.equal(gName(it.root), gName(sc[4]), it.key);
      const g = gName(sc[4]), t = [sc[4], sc[6], sc[1], sc[3]].map(gName).join(" – ");
      if (no === 13 || (no === 14 && it.art === "noten")) {
        assert.equal(q.answer, it.k.name);
        assert.equal(q.reveal, `Richtig wäre: ${it.k.name}. ${g}7 = ${t} (groß – klein – klein); der Grundton ${g} ist die V. Stufe von ${it.k.name}.`);
        assert.equal(q.display, `${g}7 · ${g} ist die V. Stufe → ${it.k.name}`);
        if (no === 13) {
          assert.equal(q.steps[0].answer, `${g}7`);
          assert.equal(q.steps[0].ok, `Richtig: Der Grundton ist ${g}, also ${g}7.`);
          assert.equal(q.steps[1].prompt, `${g}7: ${g} ist die V. Stufe – von welcher Dur-Tonart?`);
          assert.equal(q.partial, `Die Tonart stimmt, das Symbol nicht: Grundton ${g} → ${g}7 → ${it.k.name}.`);
        }
      } else if (no === 14) {
        assert.equal(q.answer, t);
        assert.equal(q.reveal, `Richtig wäre: ${t}. ${g}7 ist der Dominantseptakkord auf ${g}: groß – klein – klein.`);
        assert.equal(q.display, `${g}7: ${t} (V. Stufe von ${it.k.name})`);
      } else {
        const low = it.notes.slice().sort((a, b) => dia(a) - dia(b))[0], d = abstand(it.root, low);
        const stellung = ["Grundstellung", "Quintsextakkord", "Terzquartakkord", "Sekundakkord"][[0, 2, 4, 6].indexOf(d)];
        assert.equal(q.answer, D7_LABELS[[0, 2, 4, 6].indexOf(d)], it.key);
        assert.equal(q.reveal, `Richtig wäre: ${q.answer}. In Terzen: ${t}. Unten liegt ${gName(low)}, ${ROLLE[d]} von ${g}7.`);
        if (no === 16) assert.equal(q.display, `${q.answer} von ${g}7 (unten ${gName(low)})`);
        else {
          assert.equal(q.steps[0].answer, t);
          assert.equal(q.steps[1].prompt, `Rechts daneben in Terzen: ${t}. Welche Stellung hat der Akkord?`);
          assert.equal(q.display, `Terzen ${t} · unten ${gName(low)}, ${ROLLE[d]} → ${d === 0 ? `${g}7 in Grundstellung` : `${stellung} von ${g}7`}`);
          assert.equal(q.partial, `Die Stellung stimmt, die Schichtung nicht: In Terzen ${t}, unten ${gName(low)} → ${stellung}.`);
        }
      }
    });
  }
});

/* ---------- Schritt 3: zwei Denkschritte (Abschnitt 1 und 6), über jede Aufgabe jeder Stufe und jedes vz ---------- */

const ZWEI = [1, 3, 5, 7, 9, 11, 13, 15];
// Jede Aufgabe einer Stufe für ein vz (Stufen 1 bis 8 haben nur einen Vorrat); r = Zufall für die übrigen Züge
function alle(no, f, rs = [0.37]) {
  for (const vz of STUFEN_MIT_VZ.includes(no) ? VZ_WERTE : [4]) {
    const items = vorrat(no, vz);
    for (const r of rs) items.forEach((it, i) => {
      let c = 0;
      const q = L[no].question(null, { state: stateVz(vz), rand: () => (c++ === 0 ? (i + 0.5) / items.length : r) });
      assert.equal(q.item, it);
      f(q, it, vz);
    });
  }
}
const wort = (t, w) => new RegExp(`(^|[^\\p{L}\\-])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^\\p{L}\\-])`, "u").test(t);
const antwortText = (set) => (typeof set.answer === "string" ? set.answer : gName(N(set.answer.letter, 4, set.answer.acc)));

test("Schritt 3: genau die acht Stufen mit Hilfen sind zweischrittig, mit „Beide Schritte müssen stimmen.“ und „· zwei Schritte“", () => {
  assert.deepEqual(dreiklang.levels.filter((l) => l.twoSteps).map((l) => l.no), ZWEI);
  for (const l of dreiklang.levels) {
    assert.equal(startHint(l).endsWith(TWO_STEPS_NOTE), ZWEI.includes(l.no), l.id);
    const sub = typeof l.subtitle === "function" ? l.subtitle({}) : l.subtitle;
    assert.equal(sub.includes(" · zwei Schritte · mit Hilfen"), ZWEI.includes(l.no), sub);
    const q = l.question(null);
    assert.equal(Array.isArray(q.steps), ZWEI.includes(l.no), l.id);
    // Stufen mit Hilfen warten nach jeder Antwort auf „Nächste Aufgabe“
    if (ZWEI.includes(l.no)) assert.equal(waitsAfter(l, true, feedbackText(q, true)), true);
  }
  // Noten-Schritte nur in Stufe 11 (Namensraster in beiden Schritten)
  assert.deepEqual(dreiklang.levels.filter((l) => levelNoteSteps(l).length).map((l) => [l.no, levelNoteSteps(l)]), [[11, ["names"]]]);
});

test("Schritt 3: jeder Schritt eindeutig – genau ein richtiger Knopf, keiner doppelt, nie weniger als zwei; check nimmt nur ihn", () => {
  for (const no of ZWEI) {
    const arten = new Set();
    alle(no, (q, it) => {
      assert.equal(q.steps.length, 2, `${L[no].id} ${it.key}`);
      arten.add(q.steps.map((_, i) => stepInput(q, i, L[no])).join());
      assert.equal(q.prompt, q.steps[0].prompt);
      assert.deepEqual(q.answer, q.steps[1].answer, "Antwort der Aufgabe = Antwort von Schritt 2");
      assert.ok(L[no].check(q, q.answer));
      for (const st of q.steps) {
        assert.ok(st.prompt, `${L[no].id}: Frage je Schritt`);
        assert.ok(checkStep(st, st.answer), `${L[no].id} ${it.key}`);
        if (st.note) {
          assert.equal(st.note, "names");
          // nur dieser eine der 21 Namen ist richtig (die Schreibweise zählt)
          const ok = LETTERS.flatMap((l) => [0, 1, -1].map((acc) => ({ letter: l, acc }))).filter((v) => checkStep(st, v));
          assert.deepEqual(ok, [{ letter: st.answer.letter, acc: st.answer.acc }]);
          continue;
        }
        assert.ok(st.choices.length >= 2, `${L[no].id}: ${st.choices}`);
        assert.equal(new Set(st.choices).size, st.choices.length, `${L[no].id}: ${st.choices}`);
        assert.equal(st.choices.filter((c) => c === st.answer).length, 1, `${L[no].id} ${it.key}: ${st.answer} in ${st.choices}`);
        assert.equal(st.choices.filter((c) => checkStep(st, c)).length, 1);
      }
      // Rückmeldung: beide richtig → display, nur Schritt 1 daneben → partial, sonst reveal
      assert.ok(q.display && q.reveal.endsWith(".") && q.partial.endsWith("."), L[no].id);
      assert.equal(stepsFeedback(q, [true, true]), `Richtig! ${q.display}`);
      assert.equal(stepsFeedback(q, [false, true]), q.partial);
      assert.equal(stepsResult(q, [false, true]), "part");
      assert.equal(stepsFeedback(q, [true, false]), q.reveal);
      assert.equal(stepsFeedback(q, [false, false]), q.reveal);
    });
    // alle Aufgaben einer Stufe mit derselben Folge von Schrittarten
    assert.equal(arten.size, 1, `${L[no].id}: ${[...arten]}`);
    assert.deepEqual([...arten][0].split(","), no === 11 ? ["names", "names"] : ["choices", "choices"]);
  }
});

test("Schritt 3: Wer Schritt 1 richtig hat, liest „Richtig: …“, sonst „Nicht ganz: …“ – ohne die Antwort von Schritt 2", () => {
  for (const no of ZWEI) alle(no, (q, it) => {
    const [s1, s2] = q.steps, a2 = antwortText(s2);
    assert.ok(s1.ok.startsWith("Richtig: ") && s1.bad.startsWith("Nicht ganz: "), `${L[no].id}: ${s1.ok}`);
    // derselbe Satz – außer in 7 und 15 (richtig: „C – E – G, nur Terzen.“, daneben: „In Terzen stehen C – E – G.“)
    if (no === 7 || no === 15) assert.deepEqual([s1.ok, s1.bad], [`Richtig: ${s1.answer}, nur Terzen.`, `Nicht ganz: In Terzen stehen ${s1.answer}.`]);
    else assert.equal(s1.ok.slice("Richtig: ".length), s1.bad.slice("Nicht ganz: ".length), "derselbe Satz");
    for (const t of [s1.ok, s1.bad, s2.prompt]) {
      // (Stufe 7: Die Schichtung nennt alle drei Töne – dort ist das Wort „Grundton“ die Antwort, unten geprüft)
      if (no !== 7) assert.ok(!wort(t, a2), `${L[no].id} ${it.key}: „${t}“ nennt „${a2}“`);
      // auch nicht der Typ, die Stellung oder der Dreiklang in anderer Form
      if (no <= 3 || no === 9) assert.ok(!/-Dreiklang|vermindert|übermäßig|\bMoll\b/.test(t), t);
      if (no === 5) for (const x of INVERSIONS) assert.ok(!t.includes(x), t);
      if (no === 7 && t !== s2.prompt) assert.ok(!t.includes("Grundton"), t);
      if (no === 13) assert.ok(!t.includes(it.k.name) && !/-Dur\b/.test(t.replace(/von welcher Dur-Tonart/, "")), t);
      if (no === 15) for (const x of D7_STELLUNGEN) assert.ok(!t.includes(x), t);
    }
    // die Frage von Schritt 2 nennt das Ergebnis von Schritt 1
    const a1 = antwortText(s1);
    assert.ok(s2.prompt.toLowerCase().includes(a1.toLowerCase()), `${L[no].id}: „${s2.prompt}“ ohne „${a1}“`);
    // die Frage von Schritt 2 sagt, was in der neuen Zeile zu sehen ist (Bildschirmleser, Schritt 0 C-Hinweis 2)
    if (s2.svg) assert.ok(/Rechts daneben in Terzen|steht der Dur-Dreiklang/.test(s2.prompt), s2.prompt);
  });
});

test("Schritt 3: Inhalt der Schritte aus music.js nachgerechnet (Terzen, Intervalle, Schichtung, Stufe, V. Stufe, Symbol)", () => {
  const halbtoene = (a, b) => pc(midi(b) - midi(a));
  const istSchichtung = (names) => names.map((x) => parseNoteName(x)).every((n, i, a) => i === 0 || (LETTERS.indexOf(n.letter) - LETTERS.indexOf(a[i - 1].letter) + 7) % 7 === 2);
  for (const no of ZWEI) alle(no, (q, it) => {
    const [s1, s2] = q.steps, ns = it.notes;
    if (no === 1 || no === 3) {
      // Terzen von unten aus den Halbtönen (Grundstellung)
      const want = [halbtoene(ns[0], ns[1]), halbtoene(ns[1], ns[2])].map((h) => ({ 4: "groß", 3: "klein" })[h]).join(" – ");
      assert.equal(s1.answer, want, it.key);
      assert.equal(s2.answer, { dur: "Dur", moll: "Moll", vermindert: "vermindert", uebermaessig: "übermäßig" }[triadTypeOf(ns)]);
      assert.deepEqual(s1.choices, no === 1 ? ["groß – klein", "klein – groß"] : ["groß – klein", "klein – groß", "klein – klein", "groß – groß"]);
      assert.equal(s1.cols, no === 3 ? 2 : undefined);
    }
    if (no === 5) {
      const iv = ns.slice(1).map((n) => ["Prime", "Sekunde", "Terz", "Quarte", "Quinte", "Sexte"][intervalNumber(ns[0], n) - 1]).join(" und ");
      assert.equal(s1.answer, iv, it.key);
      assert.equal(s2.answer, INVERSION_LABELS[inversionOf(ns)]);
      assert.deepEqual(s1.choices, ["Terz und Quinte", "Terz und Sexte", "Quarte und Sexte"]);
    }
    if (no === 7 || no === 15) {
      // genau eine Reihenfolge ist eine Terzschichtung, und sie besteht aus den Tönen des Akkords
      const st = s1.choices.map((c) => c.split(" – "));
      assert.equal(st.filter(istSchichtung).length, 1, s1.choices.join(" | "));
      assert.equal(s1.answer, st.find(istSchichtung).join(" – "));
      for (const x of st) assert.deepEqual(x.slice().sort(), ns.map(gName).sort());
      // Knöpfe nach dem Stammton des ersten Tons
      const first = st.map((x) => LETTERS.indexOf(parseNoteName(x[0]).letter));
      assert.deepEqual(first, first.slice().sort((a, b) => a - b), s1.choices.join(" | "));
      const root = no === 7 ? triadRoot(ns) : d7(it.k)[0];
      assert.equal(s1.answer.split(" – ")[0], gName(root));
      if (no === 7) {
        assert.equal(s2.answer, gName(triadRoot(ns)));
        const stamm = s2.choices.map((c) => LETTERS.indexOf(parseNoteName(c).letter));
        assert.deepEqual(stamm, stamm.slice().sort((a, b) => a - b));
      } else assert.equal(s2.answer, D7_LABELS[it.inv]);
      // Zeile ab Schritt 2: der Akkord wie in Schritt 1 und daneben (violett) die Schichtung, tiefster Ton in der Lage
      // −2 bis 4 (gerechnet: Grundton nach placeLow, darüber je eine Terz nach Buchstaben)
      const sch = [];
      for (const x of s1.answer.split(" – ").map(parseNoteName)) {
        if (!sch.length) { sch.push(placeLow(x.letter, x.acc, it.clef)); continue; }
        const prev = sch[sch.length - 1];
        let o = prev.octave;
        while (dia(N(x.letter, o)) <= dia(prev)) o++;
        sch.push(N(x.letter, o, x.acc));
      }
      assert.ok(sch.every((n) => staffPos(n, it.clef) >= -2 && staffPos(n, it.clef) <= 10), it.key);
      assert.ok(s2.svg.includes(chordSvg(ns, it.clef, 170)), "der Akkord bleibt stehen");
      assert.ok(s2.svg.includes(`<g class="note step1 dk-schritt-schichtung">${chordSvg(sch, it.clef, 252)}</g>`), it.key);
      assert.ok(s2.svg.includes(">in Terzen</text>"));
      assert.ok(!s1.svg, "Schritt 1 ohne eigene Zeile");
    }
    if (no === 9) {
      const sc = majorScale(it.k.tonic), deg = sc.findIndex((n) => gName(n) === gName(ns[0])) + 1;
      assert.equal(s1.answer, ROMAN[deg - 1]);
      assert.deepEqual(s1.choices, ROMAN);
      assert.equal(s2.answer, { dur: "Dur", moll: "Moll", vermindert: "vermindert" }[triadTypeOf(ns)]);
      assert.deepEqual(s2.choices, ["Dur", "Moll", "vermindert"]);
    }
    if (no === 11) {
      const sc = majorScale(it.k.tonic);
      assert.equal(gName(N(s1.answer.letter, 4, s1.answer.acc)), gName(sc[4]), "V. Stufe");
      assert.equal(gName(N(s2.answer.letter, 4, s2.answer.acc)), gName(sc[3]), "Septime = IV. Stufe der Tonleiter");
      assert.equal(halbtoene(ns[0], ns[3]), 10);
      assert.equal(q.svg, staffSvg(it.clef, ""), "Schritt 1: leere Zeile");
      assert.equal((s2.svg.match(/class="notehead/g) || []).length, 3);
      assert.ok(s2.prompt.includes(`Dur-Dreiklang ${ns.slice(0, 3).map(gName).join(" – ")}`));
      assert.equal(q.namesOnly, true);
    }
    if (no === 13) {
      assert.equal(s1.answer, gName(ns[0]) + "7");
      // vier Symbole aus den vier Tönen, in der Reihenfolge der Stammtöne
      assert.deepEqual(s1.choices.slice().sort(), ns.map((n) => gName(n) + "7").sort());
      const stamm = s1.choices.map((c) => LETTERS.indexOf(parseNoteName(c.slice(0, -1)).letter));
      assert.deepEqual(stamm, stamm.slice().sort((a, b) => a - b));
      assert.equal(s2.answer, it.k.name);
      assert.equal(gName(majorScale(it.k.tonic)[4]), gName(ns[0]));
      assert.equal(s2.choices.length, 4);
    }
  });
});

test("Schritt 3: der richtige Knopf steht über den Vorrat verteilt auf jedem Platz (jeder Schritt mit Knöpfen)", () => {
  for (const no of ZWEI.filter((n) => n !== 11)) {
    const plaetze = [new Map(), new Map()];
    alle(no, (q) => q.steps.forEach((st, i) => {
      const m = plaetze[i], n = st.choices.length;
      if (!m.has(n)) m.set(n, new Set());
      m.get(n).add(st.choices.indexOf(st.answer));
    }), [0.05, 0.37, 0.7, 0.95]);
    for (const [i, m] of plaetze.entries()) for (const [n, set] of m) {
      assert.equal(set.size, n, `${L[no].id}, Schritt ${i + 1}: Plätze ${[...set]} von ${n}`);
    }
  }
});

test("Schritt 3: Stufen ohne Hilfen bleiben einschrittig, ihre Auflösung nennt den Weg", () => {
  for (const no of [2, 4, 6, 8, 10, 12, 14, 16]) alle(no, (q, it) => {
    assert.ok(!q.steps, L[no].id);
    const weg = {
      2: () => q.reveal.includes(": unten eine "), 4: () => q.reveal.includes(": unten eine "),
      6: () => q.reveal.includes("Über dem tiefsten Ton liegen "), 8: () => q.reveal.includes("In Terzen: "),
      10: () => q.reveal.includes(". Stufe von "), 12: () => q.reveal.includes("(V. Stufe, groß – klein – klein)"),
      14: () => q.reveal.includes("groß – klein – klein"), 16: () => q.reveal.includes("In Terzen: "),
    }[no];
    assert.ok(weg(), `${L[no].id}: ${q.reveal}`);
  });
});

test("Schritt 3: Fehlermuster ab drei Fehlern desselben Schritts zeigen auf die Voraussetzung des Schritts (Abschnitt 8)", () => {
  const WANT = { 1: ["intervall-4", null], 3: ["intervall-4", "dreiklang-2"], 5: ["intervall-2", null], 7: ["noten-15", null],
    9: ["tonleitern-6", "dreiklang-4"], 11: ["tonleitern-6", "intervall-4"], 13: ["noten-15", "tonleitern-6"], 15: ["dreiklang-8", null] };
  // geändert (Welle 16): tonleitern-9 heißt jetzt tonleitern-6
  for (const [no, [a, b]] of Object.entries(WANT)) {
    const id = `dreiklang-${no}`, log = (oks, n = 3) => Array.from({ length: n }, () => ({ id, ok: false, oks }));
    assert.deepEqual(gapsOf(PACKS, L[no], log([false, true])).map((g) => [g.need, g.step]), [[a, 0]], `${id}, Schritt 1`);
    assert.deepEqual(gapsOf(PACKS, L[no], log([true, false])).map((g) => [g.need, g.step]), b ? [[b, 1]] : [], `${id}, Schritt 2`);
    // zwei Fehler sind noch kein Muster
    assert.deepEqual(gapsOf(PACKS, L[no], log([false, true], 2)), []);
  }
});

/* ---------- Prüfung Schritte 3 bis 6: Marke „in Terzen“ über der Schichtung ---------- */

test("Zeile ab Schritt 2 (Stufen 7, 15): die Marke „in Terzen“ beginnt rechts von jedem Vorzeichen der Schichtung", async () => {
  const { schichtungSvg, MARKE_X, SCHICHTUNG_MARKE } = await import("../../src/packs/dreiklang.js");
  let oben = 0;
  for (const no of [7, 15]) for (const it of vorrat(no, 7)) {
    const svg = schichtungSvg(it.notes, it.clef);
    const m = svg.match(/<text class="dk-schritt-marke" x="([\d.]+)" y="12">([^<]+)<\/text>/);
    assert.ok(m, `${it.key}: Marke linksbündig (ohne text-anchor)`);
    assert.equal(+m[1], MARKE_X); assert.equal(m[2], SCHICHTUNG_MARKE);
    // Vorzeichen der Schichtung (im violetten Teil): linke Kante x, Glyphe höchstens 12,1 breit → rechte Kante < Marke
    const teil = svg.slice(svg.indexOf("dk-schritt-schichtung"));
    for (const a of teil.matchAll(/<text class="acc" x="([\d.]+)" y="([\d.]+)">/g)) {
      assert.ok(+a[1] + 12.1 + 3 <= MARKE_X, `${it.key}: Vorzeichen bei x ${a[1]} reicht unter die Marke (ab ${MARKE_X})`);
      if (+a[2] <= 30) oben++;
    }
  }
  assert.ok(oben > 0, "es gibt Schichtungen mit einem Vorzeichen in der Höhe der Marke (sonst prüft der Test nichts)");
});

/* ---------- Prüfung Schritte 3 bis 6: Testlücken aus den Gegenproben am Quelltext ---------- */

test("Stufen 1 bis 4: der Satz zu den Terzen nennt unten und oben richtig (aus den Halbtönen neu gerechnet), Teilerfolg nennt den Weg", () => {
  const wort = { 4: "große", 3: "kleine" }, kurz = { 4: "groß", 3: "klein" };
  const ht = (a, b) => (((midi(b) - midi(a)) % 12) + 12) % 12;
  for (const no of [1, 2, 3, 4]) {
    const items = vorrat(no);
    items.forEach((it, i) => {
      const q = frageZu(L[no], 4, i, items.length), [a, b, c] = it.notes, u = ht(a, b), o = ht(b, c);
      const satz = `unten eine ${wort[u]} Terz (${u} Halbtöne), oben eine ${wort[o]} (${o})`;
      assert.ok(q.reveal.includes(satz), `${L[no].id} ${it.key}: ${q.reveal}`);
      if (!q.steps) return;
      assert.equal(q.steps[0].ok, `Richtig: ${satz}.`, it.key);
      assert.equal(q.steps[0].bad, `Nicht ganz: ${satz}.`, it.key);
      assert.equal(q.partial, `Der Name stimmt, die Terzen nicht: ${kurz[u]} – ${kurz[o]} → ${q.answer}.`, it.key);
    });
  }
});

test("Stufe 5: der Satz nach Schritt 1 nennt zu jedem Intervall den richtigen Ton (mittlerer, dann höchster)", () => {
  const items = vorrat(5);
  items.forEach((it, i) => {
    const q = frageZu(L[5], 4, i, items.length), [lo, mid, hi] = it.notes.slice().sort((x, y) => dia(x) - dia(y));
    const iv = (x) => ["Prime", "Sekunde", "Terz", "Quarte", "Quinte", "Sexte", "Septime"][dia(x) - dia(lo)];
    assert.equal(q.steps[0].ok, `Richtig: Über ${gName(lo)} liegen eine ${iv(mid)} (${gName(mid)}) und eine ${iv(hi)} (${gName(hi)}).`, it.key);
  });
});

test("Stufe 11: der Teilerfolg nennt die V. Stufe, das Symbol und alle vier Töne", () => {
  for (const vz of VZ_WERTE) {
    const items = vorrat(11, vz);
    items.forEach((it, i) => {
      const q = frageZu(L[11], vz, i, items.length), sc = majorScale(it.k.tonic), g = gName(sc[4]);
      const t = [4, 6, 8, 10].map((d) => gName(sc[d % 7]));
      assert.equal(t[0], g);
      assert.equal(q.partial, `Der vierte Ton stimmt, der Grundton nicht: Die V. Stufe von ${it.k.name} ist ${g} → ${g}7 (${t.join(" – ")}).`, `${vz} ${it.key}`);
    });
  }
});

// Welle 13, Schritt 8: symbolSvg (Schritt 6) eingesetzt – Auflösung der Stufe 11, Frage und Auflösung der Stufe 14
// in der Art „Symbol“; sonst steht nirgends ein Symbol über der Zeile (in Stufe 13 ist es die Antwort von Schritt 1)
test("Akkordsymbol über der Zeile: Stufe 11 in der Auflösung, Stufe 14 (Symbol) in Frage und Auflösung, sonst nie", () => {
  const sym = (svg) => [...(svg || "").matchAll(/<text class="dk-satz-symbol"[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
  for (const vz of VZ_WERTE) for (let no = 1; no <= 16; no++) {
    const items = vorrat(no, vz);
    for (let i = 0; i < items.length; i++) {
      const q = frageZu(L[no], vz, i, items.length), it = q.item, s = gName(it.notes[0]) + "7";
      const mit = staffSvg(it.clef, chordSvg(it.notes, it.clef, 170) + symbolSvg(s, 170, { notes: it.notes, clef: it.clef }));
      const zeilen = [q.svg, ...(q.steps || []).map((x) => x.svg)];
      if (no === 11) {
        assert.equal(q.revealSvg, mit, `${it.key}: Auflösung mit Symbol`);
        assert.deepEqual(sym(q.revealSvg), [s]);
      } else if (no === 14 && it.art === "symbol") {
        assert.equal(q.svg, staffSvg(it.clef, symbolSvg(s, 170)), `${it.key}: Frage nur mit dem Symbol`);
        assert.ok(!q.svg.includes("notehead"));
        assert.ok(q.prompt.includes(s));
        assert.equal(q.revealSvg, mit, `${it.key}: Auflösung mit Symbol`);
        continue;
      } else assert.deepEqual(sym(q.revealSvg), [], `${L[no].id}: kein Symbol in der Auflösung`);
      for (const z of zeilen) assert.deepEqual(sym(z), [], `${L[no].id} ${it.key}: kein Symbol in der Frage`);
    }
  }
});

// Prüfung Welle 13, Lehrkraft B1: Die Regel zum Grundton der Tonart nennt die reine Quinte (7 Halbtöne) – „fünf
// Töne abwärts“ allein verlor die Vorzeichen (F7 → H statt B). Die Regel stimmt für alle 15 Dominantseptakkorde.
test("Stufe 13: Hilfetext mit der reinen Quinte, die Regel stimmt für alle 15 Tonarten", () => {
  assert.equal(L[13].helpText, "Der unterste Ton ist der Grundton, er gibt dem Symbol den Namen. Eine reine Quinte (7 Halbtöne) tiefer liegt der Grundton der Tonart: fünf Stufen abwärts, der Grundton des Akkords zählt mit.");
  assert.ok(!/fünf Töne/.test(L[13].helpText));
  const seen = new Set();
  for (const it of vorrat(13, 7)) {
    const tonic = it.k.tonic, root = it.root;
    // fünf Stufen abwärts (beide zählen) = 4 Stammtöne Abstand, 7 Halbtöne; als Tonklasse und Buchstabe
    assert.equal((((midi(root) - midi(tonic)) % 12) + 12) % 12, 7, it.key);
    assert.equal((("CDEFGAH".indexOf(root.letter) - "CDEFGAH".indexOf(tonic.letter)) + 7) % 7, 4, it.key);
    seen.add(it.k.name);
  }
  assert.equal(seen.size, 15);
  for (const [sym, ton] of [["F7", "B-Dur"], ["B7", "Es-Dur"], ["Cis7", "Fis-Dur"], ["Ges7", "Ces-Dur"], ["Gis7", "Cis-Dur"], ["G7", "C-Dur"]]) {
    assert.equal(vorrat(13, 7).find((it) => gName(it.root) + "7" === sym).k.name, ton);
  }
});

// Prüfung Welle 13, Lehrkraft B3: Die Tonarten-Knöpfe der Stufen 13 und 14 liegen in der Tonarten-Auswahl der
// Lehrkraft (vz), und die Dur-Tonart auf dem Grundton des Akkords (F-Dur zu F7) ist immer dabei, wenn sie in der
// Auswahl liegt. Über jeden Eintrag des Vorrats und jede Lage des Fensters, bei vz 2 bis 7.
test("Stufen 13, 14: jeder Tonarten-Knopf liegt in der Tonarten-Auswahl, die Tonart des Grundtons ist dabei", () => {
  const sigOf = (name) => MAJOR_KEYS.find((m) => m.name === name).sig;
  for (const vz of [2, 3, 4, 5, 6, 7]) for (const no of [13, 14]) {
    const items = vorrat(no, vz);
    for (let i = 0; i < items.length; i++) for (const r of [0, 0.2, 0.4, 0.6, 0.8, 0.99]) {
      let c = 0;
      const q = L[no].question(null, { state: stateVz(vz), rand: () => (c++ === 0 ? (i + 0.5) / items.length : r) });
      if (q.item.art === "symbol") continue;
      const msg = `vz ${vz} ${L[no].id} ${q.item.key} r ${r}`;
      assert.equal(q.choices.length, 4, msg);
      const sigs = q.choices.map(sigOf);
      for (const x of sigs) assert.ok(Math.abs(x) <= vz, `${msg}: ${q.choices.join()}`);
      for (let j = 1; j < 4; j++) assert.equal(sigs[j], sigs[j - 1] + 1, msg);
      assert.ok(q.choices.includes(q.answer), msg);
      const grundtonDur = MAJOR_KEYS.find((m) => m.tonic.letter === q.item.root.letter && m.tonic.acc === q.item.root.acc);
      if (grundtonDur && Math.abs(grundtonDur.sig) <= vz) assert.ok(q.choices.includes(grundtonDur.name), `${msg}: ${grundtonDur.name}`);
      if (no === 13) assert.deepEqual(q.steps[1].choices, q.choices, msg);
    }
  }
  // bei vz 2 nur Fenster in F, B … D (A-Dur und Es-Dur liegen außerhalb); D7 → G-Dur mit D-Dur daneben
  assert.deepEqual(tonartKnoepfe(keyBySig(1), () => 0.99, 2), ["F-Dur", "C-Dur", "G-Dur", "D-Dur"]);
  assert.deepEqual(tonartKnoepfe(keyBySig(2), () => 0, 2), ["F-Dur", "C-Dur", "G-Dur", "D-Dur"]);
  assert.deepEqual(tonartKnoepfe(keyBySig(-2), () => 0, 2), ["B-Dur", "F-Dur", "C-Dur", "G-Dur"]);
});

// Prüfung Welle 13, Jugendliche B1: Startkarte der Stufe 6 erklärt wie Stufe 5 über die Intervalle über dem tiefsten
// Ton (ohne „Bass“ und „Grundton“); die Zuordnung stimmt mit ueberBass für jede Stellung jedes Vorrats-Eintrags
test("Stufe 6: Startkarte nennt die Intervalle über dem tiefsten Ton, passend zu jeder Stellung", () => {
  const h = L[6].hint;
  assert.equal(h, "Welche Intervalle liegen über dem tiefsten Ton? Terz und Quinte: Grundstellung. Terz und Sexte: Sextakkord. Quarte und Sexte: Quartsextakkord.");
  assert.ok(!/Bass|Grundton/.test(h));
  const NAME = { 3: "Terz", 4: "Quarte", 5: "Quinte", 6: "Sexte" };
  for (const it of vorrat(6)) {
    const [a, b] = ueberBass(it.notes);
    assert.ok(h.includes(`${NAME[a]} und ${NAME[b]}: ${INVERSIONS[it.inv]}.`), it.key);
  }
});

// Prüfung Welle 13, Jugendliche B2 / Wissenschaft C10: In den Stufen 1 und 3 wird nur in Halbtönen gezählt – der
// Hilfetext ohne „Stufen: Beide Noten zählen mit“; der Satz zur Starttaste wie in COUNT_RULE (Intervalle unverändert)
test("Stufen 1 und 3: Hilfetext nur mit den Halbtönen, Starttaste wie in COUNT_RULE", async () => {
  const { COUNT_RULE } = await import("../../src/demo.js");
  for (const no of [1, 3]) {
    assert.equal(L[no].helpText, "Zähle die Halbtöne von Ton zu Ton: 4 = große Terz, 3 = kleine Terz. Die Starttaste („Start“, kurz „S“) zählt nicht.");
    assert.ok(!/Stufen|Beide Noten/.test(L[no].helpText));
  }
  assert.ok(COUNT_RULE.includes("Die Starttaste („Start“, kurz „S“) zählt nicht"));
  assert.ok(COUNT_RULE.startsWith("Stufen: Beide Noten zählen mit."));
});

// Prüfung Welle 13, Wissenschaft B1: nie dieselbe Aufgabe direkt hintereinander, auch nicht im anderen Schlüssel
// (task = key ohne Schlüssel), in allen Stufen bei vz 2, 4, 7, mit und ohne gewichtete Auswahl (ctx.notes)
test("keine direkte Wiederholung derselben Aufgabe im anderen Schlüssel (task), alle Stufen, vz 2/4/7", () => {
  for (let no = 1; no <= 16; no++) for (const vz of [2, 4, 7]) {
    const items = vorrat(no, vz);
    // task = key ohne den Schlüssel; jeder task gehört zu genau einem Eintrag je Schlüssel
    for (const it of items) {
      assert.equal(it.task, it.key.split("|").filter((x) => x !== it.clef).join("|"), `${no} ${it.key}`);
      assert.equal(items.filter((x) => x.task === it.task && x.clef === it.clef).length, 1, `${no} ${it.key}`);
    }
    let seed = 11 + no + vz;
    const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (const notes of [undefined, {}]) {
      let prev = null;
      for (let i = 0; i < 400; i++) {
        const q = L[no].question(prev, { state: stateVz(vz), rand, ...(notes ? { notes, heute: "2026-12-04" } : {}) });
        if (prev) assert.notEqual(q.item.task, prev.item.task, `${L[no].id} vz ${vz} ${prev.item.key} → ${q.item.key}`);
        prev = q;
      }
    }
  }
});
