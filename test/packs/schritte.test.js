// Paket „Ganz- und Halbtonschritte“ (Welle 16, docs/PLAN.md „Welle 16“, Abschnitt 3 und Zusage 7).
// Die Aufgaben selbst prüft weiter test/packs/tonleitern.test.js (dort als Stufen 1–3 in alter Zählung).
import { test } from "node:test";
import assert from "node:assert/strict";
import schritte from "../../src/packs/schritte.js";
import tonleitern, { ITEMS_1, ITEMS_2, ITEMS_3, STEP_WHOLE, STEP_HALF, planTable, HELP_TEXT_PLAN, stepDemo, stepQuestion, find } from "../../src/packs/tonleitern.js";
import { PACKS } from "../../src/packs/index.js";
import { gName, midi } from "../../src/music.js";
import { textOf, hasHelps, waitsForNext } from "../../src/engine.js";
import { needsOf, stepNeedsOf, skillOf } from "../../src/repeat.js";

const L = schritte.levels;
const POOLS = [ITEMS_1, ITEMS_2, ITEMS_3];
// fester Zufall (mulberry32), damit jeder Lauf gleich zieht
const prng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

test("Paket schritte: Form, Stelle in PACKS (zwischen Notenwerten und Intervallen), Kurzname", () => {
  // geändert (Welle Kadenz, AP 6): acht Pakete, „kadenz“ zwischen „dreiklang“ und „hoeren“
  // geändert (Welle Hören 2, AP 5a): neun Pakete, „klang“ nach „hoeren“
  assert.deepEqual(PACKS.map((p) => p.id), ["noten", "notenwerte", "schritte", "intervalle", "tonleitern", "dreiklang", "kadenz", "hoeren", "klang"]);
  assert.equal(schritte.id, "schritte");
  assert.equal(schritte.title, "Ganz- und Halbtonschritte");
  assert.equal(schritte.short, "Tonschritte");
  assert.equal(schritte.subtitle, "Ganzton, Halbton und der Bauplan der Dur-Tonleiter");
  assert.equal(schritte.blitz, null);
  assert.equal(schritte.grade, undefined);
  assert.deepEqual(L.map((l) => [l.id, l.no, l.input]), [["schritte-1", 1, "choices"], ["schritte-2", 2, "choices"], ["schritte-3", 3, "choices"]]);
  assert.ok(L.every((l) => l.requires === undefined && l.guess === true));
  assert.deepEqual(L.map((l, i) => l.items), POOLS);
});

test("Titel, Untertitel und Hinweise wörtlich wie Tonleitern 1–3 bis Welle 15", () => {
  assert.deepEqual(L.map((l) => l.title), ["Ganz- und Halbtonschritte in C-Dur", "Bauplan der Dur-Tonleiter", "Ganz- und Halbtonschritte ohne Hilfen"]);
  assert.deepEqual(L.map((l) => l.subtitle), [
    "Violin- und Bassschlüssel · mit Hilfen · 14 Schritte",
    "G-, D-, F- und B-Dur · mit Hilfen · 28 Schritte",
    "Violin- und Bassschlüssel · 9 Tonarten · 126 Schritte",
  ]);
  // ganzer Wortlaut wie Tonleitern 1–3 auf ce18ffd (src/packs/tonleitern.js:1019, :1028, :1037; Prüfung AP 1, B1)
  assert.deepEqual(L.map((l) => textOf(l.hint)), [
    "In C-Dur liegen die Halbtonschritte zwischen e und f und zwischen h und c, also zwischen der 3. und 4. und der 7. und 8. Stufe der Tonleiter. Auf der Klaviatur: Dort liegt keine schwarze Taste dazwischen.",
    "Jede Dur-Tonleiter hat denselben Bauplan: Ganz – Ganz – Halb – Ganz – Ganz – Ganz – Halb. Die Halbtöne liegen immer zwischen der 3. und 4. und der 7. und 8. Stufe der Tonleiter. Achte auf die Vorzeichen: In D-Dur ist e'–fis' ein Ganzton, fis'–g' ein Halbton.",
    "Jetzt alle neun Tonarten bis 4 Vorzeichen, in beiden Schlüsseln und ohne Hilfen. Zähle die Halbtöne zwischen den beiden Noten und achte auf die Vorzeichen: In Es-Dur ist g'–as' ein Halbton.",
  ]);
  // Beispielbild wie bisher: dieselbe Aufgabe wie auf ce18ffd (treble:C:2, treble:D:2, bass:A:2)
  assert.deepEqual(L.map((l) => l.example), [
    stepQuestion(find(ITEMS_1, "treble:C:2")).svg, stepQuestion(find(ITEMS_2, "treble:D:2")).svg, stepQuestion(find(ITEMS_3, "bass:A:2")).svg,
  ]);
  // Hilfen nur in 1 und 2, wie bisher
  assert.deepEqual(L.map(hasHelps), [true, true, false]);
  assert.deepEqual(L.map((l) => waitsForNext(l)), [true, true, false]);
  for (const l of L.slice(0, 2)) {
    assert.deepEqual(l.helps, ["klaviatur", "tabelle"]);
    assert.equal(l.helpText, HELP_TEXT_PLAN);
    assert.equal(l.helpTable, planTable());
  }
});

// Zusage 7: statKeys wörtlich wie bisher, für jeden Eintrag des Vorrats (der ganze Vorrat je Stufe). Erwartet wird
// ein hier unabhängig gebauter Text, nicht stepStat selbst (Gegenprobe: stepStat in schritte.js neu geschrieben).
test("Zusage 7: jede Aufgabe aller drei Vorräte liefert den statKey wie bisher („Halbton e–f“, Halbgeviertstrich)", () => {
  const expectStat = (it) => `${it.half ? "Halbton" : "Ganzton"} ${gName(it.notes[it.i]).toLowerCase()}–${gName(it.notes[it.i + 1]).toLowerCase()}`;
  L.forEach((l, k) => {
    const seen = new Map();
    const ctx = { notes: {}, heute: "2026-12-12", rand: prng(16 + k) };
    let prev = null;
    for (let n = 0; n < 6000 && seen.size < POOLS[k].length; n++) {
      prev = l.question(prev, ctx);
      seen.set(prev.key, prev);
    }
    assert.equal(seen.size, POOLS[k].length, `${l.id}: ganzer Vorrat gezogen`);
    for (const it of POOLS[k]) {
      const q = seen.get(it.key);
      assert.equal(q.statKey, expectStat(it), it.key);
      assert.deepEqual(q.choices, [STEP_WHOLE, STEP_HALF]);
      assert.equal(q.answer, midi(it.notes[it.i + 1]) - midi(it.notes[it.i]) === 1 ? STEP_HALF : STEP_WHOLE);
    }
  });
  assert.ok(L[0].question(null, { notes: {}, rand: () => 0 }).statKey.startsWith("Halbton "));
  assert.equal(expectStat(ITEMS_1.find((it) => it.key === "treble:C:2")), "Halbton e–f");
});

test("Vorführung in 1 und 2: das gefragte Notenpaar (wie bisher)", () => {
  for (const l of L.slice(0, 2)) {
    const q = l.question(null);
    assert.deepEqual(l.demo(q), stepDemo(q.notes, q.i, q.clef));
  }
});

test("Voraussetzungen der drei Stufen wie Tonleitern 1–3 bis Welle 15; skill nur an Stufe 3", () => {
  assert.deepEqual(L.map((l) => needsOf(PACKS, l.id)), [["noten-5", "noten-10"], ["noten-12"], ["noten-12", "noten-14"]]);
  assert.deepEqual(L.map((l) => l.stepNeeds), [undefined, undefined, undefined]);
  assert.equal(skillOf(L[2]), "Ganz- und Halbtonschritte");
  assert.deepEqual(L.slice(0, 2).map((l) => l.skill), [undefined, undefined]);
});

test("Kanten auf schritte-3 (Abschnitt 3): Tonleitern 1, 2, 9, 10, Intervalle 3, 4 (Schritt 2), Hören 1, 2", () => {
  const all = PACKS.flatMap((p) => p.levels);
  const on = all.filter((l) => (l.needs || []).includes("schritte-3")).map((l) => l.id);
  assert.deepEqual(on, ["intervall-3", "intervall-4", "tonleitern-1", "tonleitern-2", "tonleitern-9", "tonleitern-10", "hoeren-1", "hoeren-2"]);
  // keine Kante zeigt auf schritte-1 oder -2 (Stufen mit Hilfen)
  assert.ok(all.every((l) => !(l.needs || []).some((n) => n === "schritte-1" || n === "schritte-2")));
  for (const id of ["intervall-3", "intervall-4"]) {
    const l = all.find((x) => x.id === id);
    assert.deepEqual(l.stepNeeds, [["intervall-2"], ["schritte-3"]], id);
    assert.deepEqual(stepNeedsOf(l, null, 1), ["schritte-3"], id);
  }
  assert.deepEqual(all.find((x) => x.id === "tonleitern-1").stepNeeds, [["schritte-3"], ["noten-12"]]);
  assert.deepEqual(all.find((x) => x.id === "tonleitern-9").stepNeeds, [["intervall-2"], ["schritte-3"]]);
  // keine Stufe nennt noch eine Tonleitern-ID über 10
  assert.ok(all.every((l) => ![...(l.needs || []), ...(l.stepNeeds || []).flat()].some((n) => /^tonleitern-(1[1-9]|[2-9]\d)$/.test(n))));
});

test("Lerntafeln „Bauplan Dur“ je Schlüssel im Paket schritte, nicht mehr in Tonleitern", () => {
  assert.deepEqual(schritte.learn.map((b) => [b.title, b.clef]), [["Bauplan Dur", "treble"], ["Bauplan Dur", "bass"]]);
  assert.ok(!tonleitern.learn.some((b) => b.title === "Bauplan Dur" || b.clef));
  const t = schritte.learn[0].render(), b = schritte.learn[1].render();
  assert.ok(t.includes("e'–f'") && t.includes(planTable()));
  assert.ok(b.includes("e–f"));
});
