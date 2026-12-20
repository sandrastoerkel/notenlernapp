// Tests für src/repeat.js: Karteikasten (Wiederholung über Tage, Welle 11, Schritt 4)
// Welle 16: Alle Stufen-IDs von „Tonleitern“ in dieser Datei sind auf die neuen IDs umgeschrieben (geändert
// (Welle 16): alt tonleitern-1 … -3 → schritte-1 … -3, alt tonleitern-n → tonleitern-(n − 3)); Kommentare und
// Testtitel nennen teils noch die alte Nummer. Inhaltliche Änderungen sind einzeln mit „geändert (Welle 16)“ markiert.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ABSTAENDE, FAECHER, RUNDE_WIEDERHOLEN, RUNDE_GRUNDLAGEN, MAX_STUFEN, MIN_AUFGABEN_RATEN,
  inBox, boxIds, enter, due, nextDue, reviewPlan, passed, applyReview, afterRound, dueText, dayText, withGuess, verdictOf,
  needsOf, stepNeedsOf, skillOf, needsText,
  basicsPlan, basicsOffer, afterBasics, afterBasicsLevels, MIN_AUFGABEN_GRUNDLAGE, gapsOf, LUECKE_AB,
} from "../src/repeat.js";
import { fresh, addDays, UMSTELLUNG_JE_TAG, reset, migrateWiederholen } from "../src/store.js";
import { PACKS } from "../src/packs/index.js";

const T = "2026-11-25";
const level = (id) => PACKS.flatMap((p) => p.levels).find((l) => l.id === id);

// Kleine Pakete für reviewPlan (unabhängig von den echten Paketen)
const FAKE = [
  { id: "a", levels: [{ id: "a-1" }, { id: "a-2", guess: true }, { id: "a-3" }] },
  { id: "b", levels: [{ id: "b-1", helps: ["tabelle"] }, { id: "b-2", guess: true }, { id: "b-3" }, { id: "b-4", guess: true }] },
];
const withRep = (rep) => ({ ...fresh(), rep });
const dueOn = (ids, day = T) => withRep(Object.fromEntries(ids.map((id) => [id, { fach: 1, faellig: day, zuletzt: null }])));

test("Konstanten nach Sandras Entscheidung (24.11.2026)", () => {
  assert.deepEqual(ABSTAENDE, [1, 3, 7, 14, 30]);
  assert.equal(FAECHER, 5);
  assert.equal(RUNDE_WIEDERHOLEN, 10);
  assert.equal(RUNDE_GRUNDLAGEN, 6);
  assert.equal(MAX_STUFEN, 3);
  assert.equal(MIN_AUFGABEN_RATEN, 4);
  // die Umstellung in store.js verteilt je Tag so viele Stufen, wie eine Runde fasst
  assert.equal(UMSTELLUNG_JE_TAG, MAX_STUFEN);
});

test("inBox und boxIds: nur Stufen ohne Hilfen, in der Reihenfolge der Pakete", () => {
  assert.ok(inBox(level("noten-3")));
  assert.ok(!inBox(level("noten-1")), "seit Welle 12 mit Hilfen");
  assert.ok(inBox(level("intervall-2")));
  assert.ok(!inBox(level("intervall-1")));
  assert.ok(!inBox(level("notenwerte-4")));
  assert.ok(inBox({ id: "x", helps: [] }));
  assert.ok(!inBox(null));
  const ids = boxIds(PACKS);
  for (const id of ids) assert.ok(inBox(level(id)), id);
  for (const p of PACKS) for (const l of p.levels) assert.equal(ids.includes(l.id), !(l.helps && l.helps.length), l.id);
  // Reihenfolge: Pakete wie PACKS, innerhalb in Stufenfolge
  const order = PACKS.flatMap((p) => p.levels.map((l) => l.id));
  assert.deepEqual(ids, order.filter((id) => ids.includes(id)));
  assert.deepEqual(ids.slice(0, 8), ["noten-3", "noten-5", "noten-8", "noten-10", "noten-12", "noten-14", "noten-15", "notenwerte-3"]);
  // Welle 12: 30 Stufen im Kasten (bisher 31); Welle 13: 32 (− 6 + 8, die Stufen ohne Hilfen von „Dreiklänge“);
  // Welle 14: 37 (+ 5, die Stufen ohne Hilfen von „Hören“)
  // geändert (Welle Kadenz, AP 6): 41 (+ 4, die Stufen ohne Hilfen von „Kadenz“: 2, 4, 6, 8)
  // geändert (Welle Hören 2, AP 5a): 45 (+ 4, die Stufen ohne Hilfen von „Hören 2“: 2, 4, 6, 8; aus dem Code nachgezählt)
  assert.equal(ids.length, 45);
});

test("enter: Fach 1, fällig morgen, nur ohne vorhandenen Eintrag", () => {
  const s = fresh();
  assert.deepEqual(enter(s, "noten-5", T), { fach: 1, faellig: "2026-11-26", zuletzt: T });
  s.rep["noten-5"].fach = 4;
  assert.equal(enter(s, "noten-5", "2026-12-01"), null);
  assert.equal(s.rep["noten-5"].fach, 4);
  // ohne rep (alter Stand) legt enter das Feld an
  const o = { ...fresh(), rep: undefined };
  enter(o, "noten-1", T);
  assert.ok(o.rep["noten-1"]);
});

test("due: fällig bis heute, am längsten fällig zuerst, bei Gleichstand Grundlagen zuerst", () => {
  const s = withRep({
    "tonleitern-2": { fach: 2, faellig: "2026-11-25", zuletzt: null },
    "noten-12": { fach: 2, faellig: "2026-11-25", zuletzt: null },
    "intervall-4": { fach: 1, faellig: "2026-11-25", zuletzt: null },
    "noten-5": { fach: 1, faellig: "2026-11-25", zuletzt: null },
    "dreiklang-2": { fach: 3, faellig: "2026-11-20", zuletzt: null }, // am längsten fällig
    "notenwerte-5": { fach: 1, faellig: "2026-11-26", zuletzt: null }, // morgen: nicht fällig
    "intervall-3": { fach: 1, faellig: "2026-11-20", zuletzt: null }, // mit Hilfen: nie im Kasten
    "gibt-es-nicht": { fach: 1, faellig: "2026-11-20", zuletzt: null },
  });
  assert.deepEqual(due(s, PACKS, T), ["dreiklang-2", "noten-5", "noten-12", "intervall-4", "tonleitern-2"]);
  assert.deepEqual(due(s, PACKS, "2026-11-19"), []);
  assert.deepEqual(due(fresh(), PACKS, T), []);
  assert.deepEqual(due({ ...fresh(), rep: undefined }, PACKS, T), []);
});

test("nextDue: frühester künftiger Tag oder null", () => {
  const s = withRep({
    "noten-5": { fach: 1, faellig: "2026-11-25", zuletzt: null },
    "noten-10": { fach: 3, faellig: "2026-12-02", zuletzt: null },
    "noten-12": { fach: 2, faellig: "2026-11-28", zuletzt: null },
  });
  assert.equal(nextDue(s, T), "2026-11-28");
  assert.equal(nextDue(s, "2026-12-02"), null);
  assert.equal(nextDue(fresh(), T), null);
});

test("reviewPlan: höchstens drei Stufen, 10 / 5 + 5 / 4 + 3 + 3, Reihenfolge wie due", () => {
  assert.deepEqual(reviewPlan(fresh(), PACKS, T), []);
  assert.deepEqual(reviewPlan(dueOn(["noten-5"]), PACKS, T), [{ id: "noten-5", n: 10 }]);
  assert.deepEqual(reviewPlan(dueOn(["intervall-2", "noten-5"]), PACKS, T), [{ id: "noten-5", n: 5 }, { id: "intervall-2", n: 5 }]);
  assert.deepEqual(reviewPlan(dueOn(["tonleitern-2", "intervall-2", "noten-5", "noten-12", "dreiklang-2"]), PACKS, T),
    [{ id: "noten-5", n: 4 }, { id: "noten-12", n: 3 }, { id: "intervall-2", n: 3 }]);
  for (const ids of [["a-1"], ["a-1", "a-3"], ["a-1", "a-3", "b-3"], ["a-2", "b-2", "b-4"], ["a-1", "a-2", "a-3", "b-2"]]) {
    const plan = reviewPlan(dueOn(ids), FAKE, T);
    assert.equal(plan.reduce((a, e) => a + e.n, 0), RUNDE_WIEDERHOLEN, ids.join());
    assert.ok(plan.length <= MAX_STUFEN);
    for (const e of plan) assert.ok(e.n >= 3, `${e.id}: mindestens drei Aufgaben`);
  }
});

test("reviewPlan: Stufen mit zwei Knöpfen (guess) bekommen den größten Anteil, mindestens vier", () => {
  // eine Ratestufe unter drei: sie bekommt die 4, auch wenn sie nicht vorn steht
  assert.deepEqual(reviewPlan(dueOn(["a-1", "a-2", "a-3"]), FAKE, T), [{ id: "a-1", n: 3 }, { id: "a-2", n: 4, guess: true }, { id: "a-3", n: 3 }]);
  // zwei Ratestufen unter drei fälligen: 4 + 4 + 2 ließe der dritten nur zwei Aufgaben → nur die ersten zwei (5 + 5)
  assert.deepEqual(reviewPlan(dueOn(["a-1", "a-2", "b-2"]), FAKE, T), [{ id: "a-1", n: 5 }, { id: "a-2", n: 5, guess: true }]);
  assert.deepEqual(reviewPlan(dueOn(["a-2", "b-2", "b-4"]), FAKE, T), [{ id: "a-2", n: 5, guess: true }, { id: "b-2", n: 5, guess: true }]);
  // zwei Stufen: 5 + 5 reicht auch für zwei Ratestufen
  assert.deepEqual(reviewPlan(dueOn(["b-2", "a-3"]), FAKE, T), [{ id: "a-3", n: 5 }, { id: "b-2", n: 5, guess: true }]);
  // die Stufe mit Hilfen (b-1) kommt nie in die Runde
  assert.deepEqual(reviewPlan(dueOn(["b-1"]), FAKE, T), []);
});

test("passed: höchstens ⌊n / 5⌋ Fehler", () => {
  assert.ok(passed(3, 0)); assert.ok(!passed(3, 1));
  assert.ok(passed(4, 0)); assert.ok(!passed(4, 1));
  assert.ok(passed(5, 1)); assert.ok(!passed(5, 2));
  assert.ok(passed(10, 2)); assert.ok(!passed(10, 3)); // 8 von 10
});

// Wahrscheinlichkeit, mit Raten (jede Antwort mit Wahrscheinlichkeit q richtig) zu bestehen
const binom = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; };
const passChance = (n, guess, q = 0.5) => {
  let p = 0;
  for (let f = 0; f <= n; f++) if (passed(n, f, guess)) p += binom(n, f) * q ** (n - f) * (1 - q) ** f;
  return p;
};

test("passed für Ratestufen (W-B1): höchstens 2 · ⌊n / 10⌋ Fehler; Raten besteht höchstens in 6,3 %", () => {
  // 4 und 5 Aufgaben: alle richtig; 10: zwei daneben erlaubt (wie 8 von 10)
  assert.ok(passed(4, 0, true)); assert.ok(!passed(4, 1, true));
  assert.ok(passed(5, 0, true)); assert.ok(!passed(5, 1, true));
  assert.ok(passed(10, 2, true)); assert.ok(!passed(10, 3, true));
  // Zahlen aus dem Bericht Wissenschaft (B1): bisher 5 Aufgaben 18,8 %, 4 Aufgaben 6,3 %, 10 Aufgaben 5,5 %
  assert.equal(Math.round(passChance(5, false) * 1000) / 10, 18.8);
  assert.equal(Math.round(passChance(4, true) * 1000) / 10, 6.3);
  assert.equal(Math.round(passChance(5, true) * 1000) / 10, 3.1);
  assert.equal(Math.round(passChance(10, true) * 1000) / 10, 5.5);
  for (const n of [4, 5, 10]) assert.ok(passChance(n, true) <= 0.063, `${n} Aufgaben`);
  // Tonleitern 3 mit „immer Ganzton“ (Anteil der Halbtonschritte HALF_P = 0,4): bisher bei 5 Aufgaben 33,7 %, jetzt 7,8 %
  assert.equal(Math.round(passChance(5, false, 0.6) * 1000) / 10, 33.7);
  assert.equal(Math.round(passChance(5, true, 0.6) * 1000) / 10, 7.8);
  // ohne guess bleibt alles wie bisher
  assert.equal(passed(5, 1), true);
});

test("withGuess und applyReview: Ratestufe mit 5 Aufgaben und einem Fehler sitzt nicht mehr", () => {
  const plan = [{ id: "schritte-3", n: 5, guess: true }, { id: "noten-5", n: 5 }];
  const perLevel = withGuess([{ id: "schritte-3", n: 5, ok: 4 }, { id: "noten-5", n: 5, ok: 4 }], plan);
  assert.deepEqual(perLevel, [{ id: "schritte-3", n: 5, ok: 4, guess: true }, { id: "noten-5", n: 5, ok: 4 }]);
  const s = withRep({ "schritte-3": { fach: 2, faellig: T, zuletzt: null }, "noten-5": { fach: 2, faellig: T, zuletzt: null } });
  const [g, n] = applyReview(s, perLevel, T);
  assert.equal(g.sitzt, false);
  assert.equal(n.sitzt, true);
  // ohne Fehler sitzt auch die Ratestufe
  assert.equal(applyReview(s, [{ id: "schritte-3", n: 5, ok: 5, guess: true }], T)[0].sitzt, true);
  // echte Pakete: reviewPlan trägt guess an Tonleitern 3 und Dreiklänge 2
  const plan2 = reviewPlan(dueOn(["noten-5", "schritte-3"]), PACKS, T);
  assert.deepEqual(plan2, [{ id: "noten-5", n: 5 }, { id: "schritte-3", n: 5, guess: true }]);
  // normale Runde in einer Ratestufe: 10 Aufgaben, 8 von 10 wie bisher
  const t = withRep({ "dreiklang-2": { fach: 1, faellig: T, zuletzt: null } });
  assert.equal(afterRound(t, level("dreiklang-2"), 8, T).sitzt, true);
});

test("applyReview: Fach 1 → 2 → 3 → 4 → 5 mit 1, 3, 7, 14, 30 Tagen; Fach 5 bleibt und kommt nach 30 Tagen wieder", () => {
  const s = fresh();
  enter(s, "noten-5", "2026-11-24");
  let day = "2026-11-25";
  const seen = [];
  for (let i = 0; i < 6; i++) {
    const [r] = applyReview(s, [{ id: "noten-5", n: 10, ok: 9 }], day);
    seen.push([r.fach, r.inTagen]);
    assert.equal(r.sitzt, true);
    assert.deepEqual(s.rep["noten-5"], { fach: r.fach, faellig: addDays(day, r.inTagen), zuletzt: day });
    day = s.rep["noten-5"].faellig;
  }
  assert.deepEqual(seen, [[2, 3], [3, 7], [4, 14], [5, 30], [5, 30], [5, 30]]);
});

test("applyReview: nicht bestanden → ein Fach zurück (nicht unter 1), morgen wieder", () => {
  const s = withRep({ "noten-12": { fach: 3, faellig: T, zuletzt: null }, "noten-5": { fach: 1, faellig: T, zuletzt: null } });
  const res = applyReview(s, [{ id: "noten-12", n: 4, ok: 2 }, { id: "noten-5", n: 3, ok: 0 }], T);
  assert.deepEqual(res, [
    { id: "noten-12", n: 4, richtig: 2, urteil: "wacklig", sitzt: false, fach: 2, inTagen: 1, faellig: "2026-11-26" },
    { id: "noten-5", n: 3, richtig: 0, urteil: "wacklig", sitzt: false, fach: 1, inTagen: 1, faellig: "2026-11-26" },
  ]);
  assert.deepEqual(s.rep["noten-12"], { fach: 2, faellig: "2026-11-26", zuletzt: T });
  assert.deepEqual(s.rep["noten-5"], { fach: 1, faellig: "2026-11-26", zuletzt: T });
  // 5 Aufgaben, eine daneben: sitzt
  assert.equal(applyReview(s, [{ id: "noten-12", n: 5, ok: 4 }], T)[0].sitzt, true);
  // beschädigter Eintrag gilt als Fach 1
  const b = withRep({ "noten-1": { fach: "x", faellig: T } });
  assert.deepEqual(applyReview(b, [{ id: "noten-1", n: 10, ok: 10 }], T)[0],
    { id: "noten-1", n: 10, richtig: 10, urteil: "sitzt", sitzt: true, fach: 2, inTagen: 3, faellig: "2026-11-28" });
});

test("applyReview (W-B2): ein Fehler bei 3 oder 4 Aufgaben → „fast“, Fach bleibt, morgen wieder; zurück erst ab zwei", () => {
  const s = withRep({ "noten-12": { fach: 3, faellig: T, zuletzt: null }, "noten-5": { fach: 2, faellig: T, zuletzt: null },
    "intervall-2": { fach: 4, faellig: T, zuletzt: null } });
  const res = applyReview(s, [{ id: "noten-12", n: 4, ok: 3 }, { id: "noten-5", n: 3, ok: 2 }, { id: "intervall-2", n: 3, ok: 1 }], T);
  assert.deepEqual(res.map((r) => [r.id, r.urteil, r.fach, r.inTagen, r.richtig, r.n]), [
    ["noten-12", "fast", 3, 1, 3, 4],
    ["noten-5", "fast", 2, 1, 2, 3],
    ["intervall-2", "wacklig", 3, 1, 1, 3],
  ]);
  assert.deepEqual(s.rep["noten-12"], { fach: 3, faellig: "2026-11-26", zuletzt: T });
  assert.equal(res[0].sitzt, false);
  // n ≥ 5 wie bisher: ⌊n / 5⌋ Fehler sitzen, darüber ein Fach zurück (kein „fast“)
  assert.deepEqual(applyReview(s, [{ id: "noten-12", n: 5, ok: 3 }], T).map((r) => [r.urteil, r.fach]), [["wacklig", 2]]);
  assert.deepEqual(applyReview(s, [{ id: "noten-12", n: 10, ok: 7 }], T).map((r) => [r.urteil, r.fach]), [["wacklig", 1]]);
  // Fach 1 bleibt bei „fast“ Fach 1
  const t = withRep({ "noten-5": { fach: 1, faellig: T, zuletzt: null } });
  assert.deepEqual(applyReview(t, [{ id: "noten-5", n: 3, ok: 2 }], T).map((r) => [r.urteil, r.fach]), [["fast", 1]]);
  // Ratestufe: ein Fehler bei 4 oder 5 Aufgaben → „fast“ (kein Aufstieg, kein Rückschritt), zwei → zurück
  const g = withRep({ "schritte-3": { fach: 3, faellig: T, zuletzt: null } });
  assert.deepEqual(applyReview(g, [{ id: "schritte-3", n: 5, ok: 4, guess: true }], T).map((r) => [r.urteil, r.fach]), [["fast", 3]]);
  assert.deepEqual(applyReview(g, [{ id: "schritte-3", n: 4, ok: 2, guess: true }], T).map((r) => [r.urteil, r.fach]), [["wacklig", 2]]);
});

test("verdictOf: sitzt / fast / wacklig für n = 3, 4, 5, 10 (mit und ohne guess)", () => {
  const row = (n, guess) => Array.from({ length: n + 1 }, (_, f) => verdictOf(n, f, guess)[0]).join("");
  // s = sitzt, f = fast, w = wacklig; Index = Zahl der Fehler
  assert.equal(row(3), "sfww");
  assert.equal(row(4), "sfwww");
  assert.equal(row(5), "sswwww");
  assert.equal(row(10), "ssswwwwwwww");
  assert.equal(row(4, true), "sfwww");
  assert.equal(row(5, true), "sfwwww");
  assert.equal(row(10, true), "ssswwwwwwww");
  // bei 1 oder 2 Aufgaben kein „fast“ (ein Fehler wäre die Hälfte)
  assert.equal(verdictOf(2, 1), "wacklig");
  assert.equal(verdictOf(1, 1), "wacklig");
});

test("afterRound: normale Runde nimmt auf, zählt nur, wenn fällig", () => {
  const s = fresh();
  // mit Hilfen: nichts
  assert.equal(afterRound(s, level("intervall-1"), 10, T), null);
  assert.deepEqual(s.rep, {});
  // ohne Hilfen, unter 8: nichts
  assert.equal(afterRound(s, level("intervall-2"), 7, T), null);
  assert.deepEqual(s.rep, {});
  // ab 8: Fach 1, fällig morgen
  assert.deepEqual(afterRound(s, level("intervall-2"), 8, T), { id: "intervall-2", sitzt: true, fach: 1, inTagen: 1, neu: true });
  assert.deepEqual(s.rep["intervall-2"], { fach: 1, faellig: "2026-11-26", zuletzt: T });
  // am selben Tag noch einmal gut: nicht fällig, nichts ändert sich
  assert.equal(afterRound(s, level("intervall-2"), 10, T), null);
  assert.deepEqual(s.rep["intervall-2"], { fach: 1, faellig: "2026-11-26", zuletzt: T });
  // am selben Tag schwach: schon morgen fällig, bleibt morgen (W-B7)
  assert.deepEqual(afterRound(s, level("intervall-2"), 2, T),
    { id: "intervall-2", n: 10, richtig: 2, sitzt: false, fach: 1, inTagen: 1, faellig: "2026-11-26", vorgezogen: true });
  assert.deepEqual(s.rep["intervall-2"], { fach: 1, faellig: "2026-11-26", zuletzt: T });
  // fällig und ≥ 8: wie bestanden
  assert.deepEqual(afterRound(s, level("intervall-2"), 8, "2026-11-26"),
    { id: "intervall-2", n: 10, richtig: 8, urteil: "sitzt", sitzt: true, fach: 2, inTagen: 3, faellig: "2026-11-29" });
  // fällig und < 8: wie nicht bestanden
  assert.deepEqual(afterRound(s, level("intervall-2"), 7, "2026-11-30"),
    { id: "intervall-2", n: 10, richtig: 7, urteil: "wacklig", sitzt: false, fach: 1, inTagen: 1, faellig: "2026-12-01" });
  assert.deepEqual(s.rep["intervall-2"], { fach: 1, faellig: "2026-12-01", zuletzt: "2026-11-30" });
});

test("afterRound (W-B7): schwache normale Runde in einer nicht fälligen Stufe → morgen fällig, Fach bleibt", () => {
  // Bericht Wissenschaft B7: Fach 4, fällig in 9 Tagen, normale Runde 2 / 10 änderte nichts
  const s = withRep({ "intervall-2": { fach: 4, faellig: addDays(T, 9), zuletzt: addDays(T, -5) } });
  const v = afterRound(s, level("intervall-2"), 2, T);
  assert.deepEqual(v, { id: "intervall-2", n: 10, richtig: 2, sitzt: false, fach: 4, inTagen: 1, faellig: addDays(T, 1), vorgezogen: true });
  assert.deepEqual(s.rep["intervall-2"], { fach: 4, faellig: addDays(T, 1), zuletzt: addDays(T, -5) });
  // 7 von 10 ebenso, ab 8 nichts
  const t = withRep({ "intervall-2": { fach: 3, faellig: addDays(T, 4), zuletzt: T } });
  assert.equal(afterRound(t, level("intervall-2"), 8, T), null);
  assert.equal(t.rep["intervall-2"].faellig, addDays(T, 4));
  assert.equal(afterRound(t, level("intervall-2"), 7, T).faellig, addDays(T, 1));
  // morgen entscheidet die Wiederholung: bestanden → Fach 4 (14 Tage), nicht bestanden → Fach 2
  const tomorrow = addDays(T, 1);
  assert.deepEqual(due(t, PACKS, tomorrow), ["intervall-2"]);
  const [r] = applyReview(t, [{ id: "intervall-2", n: 10, ok: 9 }], tomorrow);
  assert.deepEqual([r.fach, r.inTagen], [4, 14]);
  // Stufe mit Hilfen: weiter nichts
  assert.equal(afterRound(t, level("intervall-1"), 0, T), null);
});

test("Uhr vorgestellt und zurück (W-C1): Eintrag aus der „Zukunft“ ist heute fällig, nichts verschwindet", () => {
  // Bericht Wissenschaft C1: Wiederholung am 1.1.2030 → fällig 8.1.2030; zurück im Jahr 2026 war nichts fällig
  const s = fresh();
  enter(s, "noten-5", "2029-12-28");
  applyReview(s, [{ id: "noten-5", n: 10, ok: 10 }], "2029-12-29"); // Fach 2, fällig 1.1.2030
  applyReview(s, [{ id: "noten-5", n: 10, ok: 10 }], "2030-01-01"); // Fach 3, fällig 8.1.2030
  assert.deepEqual(s.rep["noten-5"], { fach: 3, faellig: "2030-01-08", zuletzt: "2030-01-01" });
  assert.deepEqual(due(s, PACKS, T), ["noten-5"]);
  assert.equal(nextDue(s, T), null);
  assert.deepEqual(reviewPlan(s, PACKS, T), [{ id: "noten-5", n: 10 }]);
  // nach der Wiederholung stimmt alles wieder: Fach 4, in 14 Tagen
  const [r] = applyReview(s, [{ id: "noten-5", n: 10, ok: 10 }], T);
  assert.deepEqual([r.fach, r.inTagen], [4, 14]);
  assert.deepEqual(due(s, PACKS, T), []);
  assert.equal(nextDue(s, T), addDays(T, 14));
  // faellig weiter weg als das Fach erlaubt (zuletzt nicht in der Zukunft): ebenso fällig
  const t = withRep({ "noten-12": { fach: 2, faellig: addDays(T, 20), zuletzt: addDays(T, -1) } });
  assert.deepEqual(due(t, PACKS, T), ["noten-12"]);
  // Normalfall: genau der Abstand des Fachs ist nicht verdächtig
  for (let fach = 1; fach <= FAECHER; fach++) {
    const u = withRep({ "noten-12": { fach, faellig: addDays(T, ABSTAENDE[fach - 1]), zuletzt: T } });
    assert.deepEqual(due(u, PACKS, T), [], `Fach ${fach}`);
    assert.equal(nextDue(u, T), addDays(T, ABSTAENDE[fach - 1]));
  }
  // Reise nach Westen (der örtliche Tag springt einen Tag zurück): nichts wird vorgezogen
  const w = withRep({ "noten-12": { fach: 2, faellig: addDays(T, 4), zuletzt: addDays(T, 1) } });
  assert.deepEqual(due(w, PACKS, T), []);
  // zurückgestellt ist auch „fällig“ für die Empfehlung und für die normale Runde
  const v = withRep({ "noten-5": { fach: 3, faellig: "2030-01-08", zuletzt: "2030-01-01" } });
  played(v, "noten-5", 9); played(v, "noten-10", 9); played(v, "noten-12", 9);
  assert.deepEqual(basicsOffer(v, PACKS, "noten-15", T).reason, { kind: "faellig", id: "noten-5" });
  assert.equal(afterRound(v, level("noten-5"), 9, T).fach, 4);
});

test("W-C1 und die Umstellung: verteilte Einträge (zuletzt: null) bleiben verteilt", () => {
  // alle Stufen ohne Hilfen geschafft → Umstellung verteilt je Tag 3; heute sind genau die ersten 3 fällig
  const ids = boxIds(PACKS);
  assert.ok(Math.ceil(ids.length / UMSTELLUNG_JE_TAG) - 1 <= ABSTAENDE[FAECHER - 1]);
  const s = fresh();
  s.migrated = s.migrated.filter((m) => m !== "wiederholen");
  for (const id of ids) s.levels[id] = { stars: 3, best: 9, played: 1 };
  migrateWiederholen(s, ids, T, -480);
  assert.equal(due(s, PACKS, T).length, UMSTELLUNG_JE_TAG);
  assert.equal(nextDue(s, T), addDays(T, 1));
  assert.equal(due(s, PACKS, addDays(T, 1)).length, 2 * UMSTELLUNG_JE_TAG);
  // ein Eintrag der Umstellung weiter als 30 Tage in der Zukunft (Uhr war bei der Umstellung vorgestellt): fällig
  const t = withRep({ "noten-5": { fach: 1, faellig: addDays(T, 400), zuletzt: null } });
  assert.deepEqual(due(t, PACKS, T), ["noten-5"]);
});

test("dueText und dayText", () => {
  assert.equal(dueText(0), "heute");
  assert.equal(dueText(-2), "heute");
  assert.equal(dueText(1), "morgen");
  assert.equal(dueText(3), "in 3 Tagen");
  assert.equal(dueText(30), "in 30 Tagen");
  assert.equal(dayText("2026-11-24"), "24.11.");
  assert.equal(dayText("2026-12-05"), "5.12.");
  assert.equal(dayText("2027-01-01"), "1.1.");
});

/* ---------- Voraussetzungen (Schritt 5) ---------- */

// Die ganze Tabelle aus docs/PLAN.md (Welle 11, Abschnitt 1; „Noten lesen“ und die Kanten dorthin nach Welle 12,
// Abschnitt 7; „Dreiklänge“: PLAN Welle 13, Abschnitt 7) als erwartete Werte: jede der 64 Stufen, so wie needsOf sie liefert (gesetztes Feld oder Voreinstellung).
const NEEDS = {
  "noten-1": [], "noten-2": [], "noten-3": [], "noten-4": ["noten-3"], "noten-5": ["noten-3"],
  "noten-6": [], "noten-7": [], "noten-8": [], "noten-9": ["noten-8"], "noten-10": ["noten-8"],
  "noten-11": ["noten-5"], "noten-12": ["noten-5"], "noten-13": ["noten-10", "noten-12"], "noten-14": ["noten-10", "noten-12"],
  "noten-15": ["noten-5", "noten-10", "noten-12", "noten-14"],
  "notenwerte-1": [], "notenwerte-2": [], "notenwerte-3": [],
  "notenwerte-4": ["notenwerte-3"], "notenwerte-5": ["notenwerte-3"],
  "notenwerte-6": ["notenwerte-3", "notenwerte-5"], "notenwerte-7": ["notenwerte-5"],
  "notenwerte-8": ["notenwerte-5", "notenwerte-7"], "notenwerte-9": ["notenwerte-5", "notenwerte-7"],
  "notenwerte-10": ["notenwerte-3", "notenwerte-5", "notenwerte-7", "notenwerte-9"],
  // Welle 16: Paket schritte (bis dahin tonleitern-1 … -3, dieselben Voraussetzungen)
  "schritte-1": ["noten-5", "noten-10"], "schritte-2": ["noten-12"], "schritte-3": ["noten-12", "noten-14"],
  "intervall-1": ["noten-5"], "intervall-2": ["noten-5", "noten-10"],
  // geändert (Welle 16, Nachtrag B1): Intervalle 3 und 4 brauchen schritte-3
  "intervall-3": ["intervall-2", "noten-12", "schritte-3"], "intervall-4": ["intervall-2", "noten-12", "noten-14", "schritte-3"],
  "intervall-5": ["intervall-4"], "intervall-6": ["intervall-4"], "intervall-7": ["intervall-6"],
  "intervall-8": ["intervall-6", "noten-12"], "intervall-9": ["intervall-7", "noten-12"], "intervall-10": ["intervall-9"],
  "tonleitern-1": ["schritte-3", "noten-12"], "tonleitern-2": ["schritte-3", "noten-12", "noten-14"],
  "tonleitern-3": ["tonleitern-2"], "tonleitern-4": ["tonleitern-2"],
  "tonleitern-5": ["tonleitern-2"], "tonleitern-6": ["tonleitern-2"],
  "tonleitern-7": ["tonleitern-6"], "tonleitern-8": ["tonleitern-6"],
  "tonleitern-9": ["intervall-2", "schritte-3"], "tonleitern-10": ["intervall-2", "schritte-3"],
  "dreiklang-1": ["intervall-4", "noten-15"], "dreiklang-2": ["intervall-4", "noten-15"],
  "dreiklang-3": ["dreiklang-2", "intervall-4"], "dreiklang-4": ["dreiklang-2", "intervall-4"],
  "dreiklang-5": ["dreiklang-2", "intervall-2"], "dreiklang-6": ["dreiklang-2", "intervall-2"],
  "dreiklang-7": ["dreiklang-6", "noten-15"], "dreiklang-8": ["dreiklang-6", "noten-15"],
  "dreiklang-9": ["tonleitern-6", "dreiklang-4"], "dreiklang-10": ["tonleitern-6", "dreiklang-4"],
  "dreiklang-11": ["dreiklang-10", "intervall-4", "tonleitern-6"], "dreiklang-12": ["dreiklang-10", "intervall-4", "tonleitern-6"],
  "dreiklang-13": ["dreiklang-12", "tonleitern-6"], "dreiklang-14": ["dreiklang-12", "tonleitern-6"],
  "dreiklang-15": ["dreiklang-12", "dreiklang-8"], "dreiklang-16": ["dreiklang-12", "dreiklang-8"],
  // geändert (Welle Kadenz, AP 6): das registrierte Paket „Kadenz“ (PLAN Welle Kadenz, Abschnitt 7; 7 und 8 mit der
  // Voreinstellung kadenz-6)
  "kadenz-1": ["dreiklang-2"], "kadenz-2": ["dreiklang-2"],
  "kadenz-3": ["kadenz-2", "intervall-4"], "kadenz-4": ["kadenz-2", "intervall-4"],
  "kadenz-5": ["dreiklang-10", "kadenz-2"], "kadenz-6": ["dreiklang-10", "kadenz-2"],
  "kadenz-7": ["kadenz-6"], "kadenz-8": ["kadenz-6"],
  // Welle 14 (PLAN Welle 14, Abschnitt 7)
  "hoeren-1": ["schritte-3"], "hoeren-2": ["schritte-3"], "hoeren-3": ["notenwerte-5"], "hoeren-4": ["notenwerte-5", "notenwerte-7"],
  "hoeren-5": ["hoeren-2", "intervall-2"], "hoeren-6": ["hoeren-2", "intervall-2"],
  "hoeren-7": ["hoeren-6", "intervall-4"], "hoeren-8": ["hoeren-6", "intervall-4"],
  "hoeren-9": ["hoeren-8", "dreiklang-2"], "hoeren-10": ["hoeren-8", "dreiklang-2"],
  // geändert (Welle Hören 2, AP 5a): das registrierte Paket „Hören 2“ (PLAN Welle „Hören 2“, Abschnitt 7)
  "klang-1": ["hoeren-6"], "klang-2": ["hoeren-6"],
  "klang-3": ["klang-2", "hoeren-8"], "klang-4": ["klang-2", "hoeren-8"],
  "klang-5": ["hoeren-2", "dreiklang-12"], "klang-6": ["hoeren-2", "dreiklang-12"],
  "klang-7": ["hoeren-6", "kadenz-6"], "klang-8": ["hoeren-6", "kadenz-6"],
};
// Voraussetzungen je Denkschritt (zweischrittige Stufen laut Tabelle)
const STEP_NEEDS = {
  "noten-4": [["noten-3"], []], "noten-9": [["noten-8"], []],
  "noten-11": [["noten-5"], []], "noten-13": [["noten-10"], ["noten-12"]],
  "notenwerte-4": [["notenwerte-3"], []],
  "notenwerte-6": [["notenwerte-3"], ["notenwerte-5"]],
  "notenwerte-8": [["notenwerte-5", "notenwerte-7"], ["notenwerte-5", "notenwerte-7"]],
  // geändert (Welle 16, Nachtrag B1): Schritt 2 (Halbtöne zählen) → schritte-3, vorher ohne Grundlage
  "intervall-3": [["intervall-2"], ["schritte-3"]], "intervall-4": [["intervall-2"], ["schritte-3"]],
  "intervall-5": [["intervall-2"], ["intervall-4"]], "intervall-6": [["intervall-2"], ["intervall-4"]],
  "intervall-7": [["intervall-2"], ["intervall-6"]],
  "tonleitern-1": [["schritte-3"], ["noten-12"]],
  "tonleitern-9": [["intervall-2"], ["schritte-3"]],
  "dreiklang-1": [["intervall-4"], []], "dreiklang-3": [["intervall-4"], ["dreiklang-2"]],
  "dreiklang-5": [["intervall-2"], []], "dreiklang-7": [["noten-15"], []],
  "dreiklang-9": [["tonleitern-6"], ["dreiklang-4"]], "dreiklang-11": [["tonleitern-6"], ["intervall-4"]],
  "dreiklang-13": [["noten-15"], ["tonleitern-6"]], "dreiklang-15": [["dreiklang-8"], []],
  // geändert (Welle Kadenz, AP 6): Paket „Kadenz“ (PLAN Welle Kadenz, Abschnitt 7)
  "kadenz-1": [["dreiklang-2"], []], "kadenz-3": [["kadenz-2"], ["intervall-4"]],
  "kadenz-5": [["dreiklang-10"], ["kadenz-2"]], "kadenz-7": [[], ["kadenz-6"]],
  "hoeren-3": [[], ["notenwerte-5"]], "hoeren-7": [["hoeren-6"], ["intervall-4"]], "hoeren-9": [["hoeren-8"], ["dreiklang-2"]],
  // geändert (Welle Hören 2, AP 5a): Paket „Hören 2“ (PLAN Welle „Hören 2“, Abschnitt 7)
  "klang-3": [["klang-2"], ["hoeren-8"]], "klang-5": [["hoeren-2"], ["dreiklang-12"]],
};
const SKILLS = {
  "noten-3": "Linien und Zwischenräume im Violinschlüssel", "noten-5": "Noten im Violinschlüssel",
  "noten-8": "Linien und Zwischenräume im Bassschlüssel", "noten-10": "Noten im Bassschlüssel",
  "noten-12": "Vorzeichen im Violinschlüssel", "noten-14": "Vorzeichen im Bassschlüssel", "noten-15": "Noten in beiden Schlüsseln",
  "notenwerte-3": "Notenwerte und Pausen erkennen", "notenwerte-5": "Dauer in Schlägen", "notenwerte-7": "Punktierte Noten",
  "notenwerte-9": "Takt füllen",
  "intervall-2": "Notenstufen zählen (Prime bis Oktave)", "intervall-4": "Intervalle rein, klein, groß",
  "intervall-6": "Verminderte und übermäßige Intervalle", "intervall-7": "Intervalle abwärts", "intervall-9": "Intervalle bauen",
  "schritte-3": "Ganz- und Halbtonschritte", "tonleitern-2": "Dur-Tonleitern", "tonleitern-6": "Vorzeichen der Dur-Tonleitern",
  "dreiklang-2": "Dur- und Moll-Dreiklang", "dreiklang-4": "Dreiklangstypen",
  "dreiklang-6": "Umkehrungen", "dreiklang-8": "Grundton eines Dreiklangs", "dreiklang-10": "Stufendreiklänge in Dur",
  "dreiklang-12": "Dominantseptakkord aufbauen",
  // geändert (Welle Kadenz, AP 6): Paket „Kadenz“ (PLAN Welle Kadenz, Abschnitt 7; skill nur an Zielen einer Kante)
  "kadenz-2": "Akkordsymbole Dur und Moll", "kadenz-6": "Haupt- und Nebenstufen als Akkordsymbol",
  // Welle 14 (Abschnitt 7; skill nur an Zielen einer Kante, darum nicht an hoeren-4 und -10)
  "hoeren-2": "Ganz- und Halbtonschritt hören", "hoeren-6": "Intervalle bis zur Quinte hören", "hoeren-8": "Groß, klein und rein hören",
  // geändert (Welle Hören 2, AP 5a): Paket „Hören 2“ (Abschnitt 7; skill nur an klang-2, dem einzigen Ziel im Paket)
  "klang-2": "Intervalle im Zusammenklang hören",
};
const ALL = PACKS.flatMap((p, pi) => p.levels.map((l, li) => ({ l, pi, li })));
const posOf = (id) => ALL.find((e) => e.l.id === id);
// Aufgaben einer Stufe (genug, um jede Form zu sehen)
function sample(l, n = 200) {
  const out = []; let prev = null;
  for (let k = 0; k < n; k++) { prev = l.question(prev, { state: fresh(), notes: {} }); out.push(prev); }
  return out;
}

// geändert (Welle Kadenz, AP 6): 82 Stufen (+ 8 aus „Kadenz“; aus dem Code nachgezählt)
// geändert (Welle Hören 2, AP 5a): 90 Stufen (+ 8 aus „Hören 2“; aus dem Code nachgezählt)
test("Voraussetzungen: die ganze Tabelle (jede der 90 Stufen; Welle Kadenz: 82, Welle 14: 74, Welle 13: 64)", () => {
  assert.equal(ALL.length, 90);
  assert.deepEqual(Object.keys(NEEDS).sort(), ALL.map((e) => e.l.id).sort());
  for (const { l } of ALL) assert.deepEqual(needsOf(PACKS, l.id), NEEDS[l.id], l.id);
  // stepNeeds genau an den Stufen der Tabelle
  for (const { l } of ALL) assert.deepEqual(l.stepNeeds, STEP_NEEDS[l.id], `${l.id}: stepNeeds`);
  // unbekannte Stufe: keine
  assert.deepEqual(needsOf(PACKS, "gibt-es-nicht"), []);
});

test("Voraussetzungen: needs nur, wo die Voreinstellung etwas anderes ergäbe", () => {
  for (const { l, pi, li } of ALL) {
    if (!Array.isArray(l.needs)) continue;
    const prev = PACKS[pi].levels.slice(0, li).filter(inBox).pop();
    assert.notDeepEqual(l.needs, prev ? [prev.id] : [], `${l.id}: needs gleich der Voreinstellung`);
  }
});

test("Voraussetzungen: Regeln – ID vorhanden, Ziel ohne Hilfen, früher im selben oder in einem früheren Paket", () => {
  for (const { l, pi, li } of ALL) {
    const targets = [...needsOf(PACKS, l.id), ...(l.stepNeeds || []).flat()];
    for (const id of targets) {
      const t = posOf(id);
      assert.ok(t, `${l.id} → ${id}: gibt es nicht`);
      assert.ok(inBox(t.l), `${l.id} → ${id}: Ziel hat Hilfen`);
      assert.ok(t.pi < pi || (t.pi === pi && t.li < li), `${l.id} → ${id}: nicht früher`);
      assert.ok(skillOf(t.l) === SKILLS[id] && t.l.skill === SKILLS[id], `${l.id} → ${id}: skill fehlt oder falsch`);
    }
    // keine doppelten Einträge
    assert.equal(new Set(needsOf(PACKS, l.id)).size, needsOf(PACKS, l.id).length, l.id);
  }
  // skill genau an den Stufen, auf die verwiesen wird
  const referenced = new Set(ALL.flatMap(({ l }) => [...needsOf(PACKS, l.id), ...(l.stepNeeds || []).flat()]));
  assert.deepEqual([...referenced].sort(), Object.keys(SKILLS).sort());
  for (const { l } of ALL) assert.equal(l.skill, SKILLS[l.id], `${l.id}: skill`);
});

// Kreis im Graphen der Voraussetzungen (needsOf und stepNeeds)? Gibt den ersten gefundenen Kreis zurück oder null.
function findCycle(packs) {
  const lv = Object.fromEntries(packs.flatMap((p) => p.levels).map((l) => [l.id, l]));
  const mark = {};
  const visit = (id, path) => {
    if (mark[id] === 1) return [...path, id];
    if (mark[id] === 2 || !lv[id]) return null;
    mark[id] = 1;
    for (const n of new Set([...needsOf(packs, id), ...(lv[id].stepNeeds || []).flat()])) {
      const c = visit(n, [...path, id]);
      if (c) return c;
    }
    mark[id] = 2;
    return null;
  };
  for (const id of Object.keys(lv)) { const c = visit(id, []); if (c) return c; }
  return null;
}

test("Voraussetzungen: kein Kreis (Tiefensuche über alle Kanten)", () => {
  assert.equal(findCycle(PACKS), null);
  // Gegenprobe: ein Ziel weiter hinten ergibt mit der Voreinstellung einen Kreis, die Suche findet ihn
  const loop = [{ id: "x", levels: [{ id: "x-1", needs: ["x-2"] }, { id: "x-2" }] }];
  assert.deepEqual(findCycle(loop), ["x-1", "x-2", "x-1"]);
  const step = [{ id: "y", levels: [{ id: "y-1", needs: [], stepNeeds: [["y-2"], []] }, { id: "y-2" }] }];
  assert.ok(findCycle(step));
});

test("Voraussetzungen: stepNeeds hat so viele Einträge wie die Stufe Schritte", () => {
  for (const { l } of ALL) {
    const qs = sample(l);
    const maxSteps = Math.max(...qs.map((q) => (Array.isArray(q.steps) ? q.steps.length : 1)));
    if (l.stepNeeds) {
      assert.equal(l.stepNeeds.length, maxSteps, `${l.id}: ${l.stepNeeds.length} Einträge, ${maxSteps} Schritte`);
      assert.equal(maxSteps, 2, l.id);
      for (const e of l.stepNeeds) assert.ok(Array.isArray(e), l.id);
    }
  }
});

test("stepNeedsOf: Schritt der Aufgabe, sonst der Stufe, sonst null", () => {
  const l4 = level("intervall-4"), qs = sample(l4);
  const two = qs.find((q) => q.steps.length === 2), one = qs.find((q) => q.steps.length === 1);
  assert.ok(two && one, "Intervalle 4 hat Aufgaben mit einem und mit zwei Schritten");
  assert.deepEqual(stepNeedsOf(l4, two, 0), ["intervall-2"]);
  assert.deepEqual(stepNeedsOf(l4, two, 1), ["schritte-3"]); // geändert (Welle 16, Nachtrag B1): vorher []
  // Aufgaben mit nur einem Schritt (z. B. Quinte): nur Schritt 0 = Notenstufen zählen
  assert.deepEqual(stepNeedsOf(l4, one, 0), ["intervall-2"]);
  const t4 = level("tonleitern-1"), tq = sample(t4, 20)[0];
  assert.deepEqual(stepNeedsOf(t4, tq, 0), ["schritte-3"]);
  assert.deepEqual(stepNeedsOf(t4, tq, 1), ["noten-12"]);
  assert.deepEqual(stepNeedsOf(level("intervall-7"), null, 1), ["intervall-6"]);
  // einschrittige Stufe: null (dann zählt needsOf als Ganzes)
  assert.equal(stepNeedsOf(level("tonleitern-2"), sample(level("tonleitern-2"), 1)[0], 0), null);
  // die Aufgabe kann ihre Stufe überstimmen
  assert.deepEqual(stepNeedsOf(t4, { steps: [{ needs: ["noten-5"] }, {}] }, 0), ["noten-5"]);
  assert.deepEqual(stepNeedsOf(t4, { steps: [{ needs: ["noten-5"] }, {}] }, 1), ["noten-12"]);
  // die Rückgabe ist eine Kopie
  stepNeedsOf(t4, tq, 0).push("x");
  assert.deepEqual(t4.stepNeeds[0], ["schritte-3"]);
});

test("skillOf und needsText", () => {
  assert.equal(skillOf(level("noten-12")), "Vorzeichen im Violinschlüssel");
  assert.equal(skillOf(level("noten-13")), "Vorzeichen im Bassschlüssel"); // ohne skill: Titel
  assert.equal(skillOf(level("intervall-3")), "Rein, klein, groß"); // ohne skill: Titel
  assert.equal(skillOf(null), "");
  // geändert (Welle 16, Entscheidung 9): „· Ganz- und Halbtonschritte“ aus skill von schritte-3 ergänzt
  assert.equal(needsText(PACKS, "intervall-3"), "Notenstufen zählen (Prime bis Oktave) · Vorzeichen im Violinschlüssel · Ganz- und Halbtonschritte");
  assert.equal(needsText(PACKS, "intervall-4"), "Notenstufen zählen (Prime bis Oktave) · Vorzeichen im Violinschlüssel · Vorzeichen im Bassschlüssel · Ganz- und Halbtonschritte");
  assert.equal(needsText(PACKS, "dreiklang-2"), "Intervalle rein, klein, groß · Noten in beiden Schlüsseln");
  assert.equal(needsText(PACKS, "notenwerte-5"), "Notenwerte und Pausen erkennen");
  assert.equal(needsText(PACKS, "noten-1"), "");
  assert.equal(needsText(PACKS, "notenwerte-1"), "");
  // needsOf gibt eine Kopie zurück
  needsOf(PACKS, "noten-15").push("x");
  assert.deepEqual(level("noten-15").needs, ["noten-5", "noten-10", "noten-12", "noten-14"]);
});

test("guess: genau die Stufen mit zwei Antwortknöpfen (Tonschritte 1–3, bis Welle 16 Tonleitern 1–3, Dreiklänge 2)", () => {
  const guess = ALL.filter(({ l }) => l.guess === true).map(({ l }) => l.id);
  // Welle 14: Hören 1, 2 (Ganz- oder Halbtonschritt) und 10 (Dur oder Moll ohne Hilfen)
  // geändert (Welle Hören 2, AP 5a): dazu Hören 2, Stufe 6 (Leitton oder Septime, zwei Knöpfe; PLAN Abschnitt 7)
  assert.deepEqual(guess, ["schritte-1", "schritte-2", "schritte-3", "dreiklang-2", "hoeren-1", "hoeren-2", "hoeren-10", "klang-6"]);
  for (const { l } of ALL) {
    const qs = sample(l, 100);
    const twoButtons = qs.every((q) => {
      const steps = Array.isArray(q.steps) ? q.steps : [q];
      return steps.length === 1 && Array.isArray(steps[0].choices) && steps[0].choices.length === 2;
    });
    assert.equal(twoButtons, l.guess === true, `${l.id}: guess`);
  }
  // in der Runde „Wiederholen“ bekommt Dreiklänge 2 den größten Anteil
  assert.deepEqual(reviewPlan(dueOn(["noten-5", "intervall-2", "dreiklang-2"]), PACKS, T),
    [{ id: "noten-5", n: 3 }, { id: "intervall-2", n: 3 }, { id: "dreiklang-2", n: 4, guess: true }]);
});

/* ---------- „Grundlagen wiederholen“ und Fehlermuster (Welle 11, Schritt 7) ---------- */

test("basicsPlan: 6 Aufgaben gleich verteilt für 1, 2, 3, 4 Voraussetzungen; only; ohne Voraussetzungen leer", () => {
  assert.equal(RUNDE_GRUNDLAGEN, 6);
  assert.deepEqual(basicsPlan(PACKS, "intervall-1"), [{ id: "noten-5", n: 6 }]);
  assert.deepEqual(basicsPlan(PACKS, "dreiklang-2"), [{ id: "intervall-4", n: 3 }, { id: "noten-15", n: 3 }]);
  assert.deepEqual(basicsPlan(PACKS, "noten-15"), [{ id: "noten-5", n: 2 }, { id: "noten-10", n: 2 }, { id: "noten-12", n: 1 }, { id: "noten-14", n: 1 }]);
  assert.deepEqual(basicsPlan(PACKS, "noten-14"), [{ id: "noten-10", n: 3 }, { id: "noten-12", n: 3 }]);
  assert.deepEqual(basicsPlan(PACKS, "notenwerte-10"),
    [{ id: "notenwerte-3", n: 2 }, { id: "notenwerte-5", n: 2 }, { id: "notenwerte-7", n: 1 }, { id: "notenwerte-9", n: 1 }]);
  assert.deepEqual(basicsPlan(PACKS, "intervall-4", 6, "intervall-2"), [{ id: "intervall-2", n: 6 }]);
  assert.deepEqual(basicsPlan(PACKS, "tonleitern-10", 6, ["intervall-2", "schritte-3"]), [{ id: "intervall-2", n: 3 }, { id: "schritte-3", n: 3 }]);
  assert.deepEqual(basicsPlan(PACKS, "noten-1"), []);
  assert.deepEqual(basicsPlan(PACKS, "gibt-es-nicht"), []);
  // jede Stufe mit Voraussetzungen: zusammen 6 Aufgaben, nur Stufen ohne Hilfen
  for (const l of PACKS.flatMap((p) => p.levels)) {
    const plan = basicsPlan(PACKS, l.id);
    if (!needsOf(PACKS, l.id).length) { assert.deepEqual(plan, [], l.id); continue; }
    assert.equal(plan.reduce((a, e) => a + e.n, 0), 6, l.id);
    assert.ok(plan.every((e) => inBox(level(e.id))), l.id);
  }
});

const played = (s, id, last, day = "2026-11-20", best = Math.max(last, 0)) => { s.levels[id] = { stars: 0, best, played: 1, last, day }; };

test("basicsOffer: show bei Voraussetzungen; Empfehlung bei nie gespielt, fällig, zuletzt unter 8", () => {
  assert.deepEqual(basicsOffer(fresh(), PACKS, "noten-1", T), { show: false, recommend: false, reason: null });
  // nie gespielt (auch eine über den Jahrgang geöffnete Stufe zählt so)
  let s = fresh();
  assert.deepEqual(basicsOffer(s, PACKS, "dreiklang-2", T), { show: true, recommend: true, reason: { kind: "nie", id: "intervall-4" } });
  played(s, "intervall-4", 9);
  assert.deepEqual(basicsOffer(s, PACKS, "dreiklang-2", T).reason, { kind: "nie", id: "noten-15" });
  played(s, "noten-15", 8);
  assert.deepEqual(basicsOffer(s, PACKS, "dreiklang-2", T), { show: true, recommend: false, reason: null });
  // zuletzt unter 8 (last), nicht die beste Runde
  played(s, "noten-15", 6, "2026-11-21", 10);
  assert.deepEqual(basicsOffer(s, PACKS, "dreiklang-2", T).reason, { kind: "schwach", id: "noten-15" });
  // ältere Stände ohne last: die beste Runde zählt
  s.levels["noten-15"] = { stars: 1, best: 7, played: 2 };
  assert.deepEqual(basicsOffer(s, PACKS, "dreiklang-2", T).reason, { kind: "schwach", id: "noten-15" });
  s.levels["noten-15"] = { stars: 2, best: 8, played: 2 };
  assert.equal(basicsOffer(s, PACKS, "dreiklang-2", T).recommend, false);
  // fällig im Karteikasten
  s.rep = { "intervall-4": { fach: 2, faellig: T, zuletzt: "2026-11-22" } };
  assert.deepEqual(basicsOffer(s, PACKS, "dreiklang-2", T).reason, { kind: "faellig", id: "intervall-4" });
  s.rep["intervall-4"].faellig = addDays(T, 1);
  assert.equal(basicsOffer(s, PACKS, "dreiklang-2", T).recommend, false);
});

test("basicsOffer und afterBasics: Empfehlung verschwindet nach einer Runde mit höchstens einem Fehler und kommt wieder", () => {
  const s = fresh();
  played(s, "intervall-4", 9);
  // noten-15 nie gespielt → empfohlen
  assert.equal(basicsOffer(s, PACKS, "dreiklang-2", T).recommend, true);
  // zwei Fehler: kein Merker
  assert.equal(afterBasics(s, "dreiklang-2", 4, 6, T), false);
  assert.equal(s.basics["dreiklang-2"], undefined);
  assert.equal(basicsOffer(s, PACKS, "dreiklang-2", T).recommend, true);
  // ein Fehler: Merker, Empfehlung weg (auch wenn noten-15 weiter nie in einer normalen Runde lag)
  assert.equal(afterBasics(s, "dreiklang-2", 5, 6, T), true);
  assert.equal(s.basics["dreiklang-2"], T);
  assert.deepEqual(basicsOffer(s, PACKS, "dreiklang-2", T), { show: true, recommend: false, reason: null });
  // nur für diese Stufe: dreiklang-4 (braucht dreiklang-2, nie gespielt) bleibt empfohlen
  assert.equal(basicsOffer(s, PACKS, "dreiklang-4", T).recommend, true);
  // schwache Runde am selben Tag weckt nichts, am nächsten Tag schon
  played(s, "intervall-4", 5, T, 9);
  assert.equal(basicsOffer(s, PACKS, "dreiklang-2", T).recommend, false);
  played(s, "intervall-4", 5, addDays(T, 1), 9);
  assert.deepEqual(basicsOffer(s, PACKS, "dreiklang-2", addDays(T, 1)).reason, { kind: "schwach", id: "intervall-4" });
  // neue Grundlagen-Runde ohne Fehler am Tag darauf: wieder weg
  afterBasics(s, "dreiklang-2", 6, 6, addDays(T, 1));
  assert.equal(basicsOffer(s, PACKS, "dreiklang-2", addDays(T, 1)).recommend, false);
  // fällig: schon am Tag des Merkers fällig zählt nicht neu, später fällig schon
  s.rep = { "intervall-4": { fach: 1, faellig: addDays(T, 1), zuletzt: T } };
  assert.equal(basicsOffer(s, PACKS, "dreiklang-2", addDays(T, 3)).recommend, false);
  s.rep["intervall-4"].faellig = addDays(T, 3);
  assert.deepEqual(basicsOffer(s, PACKS, "dreiklang-2", addDays(T, 3)).reason, { kind: "faellig", id: "intervall-4" });
  // Zurücksetzen löscht den Merker (Fortschritt)
  assert.deepEqual(fresh().basics, {});
});

test("W-B4 (a): fehlerfreie Grundlage zählt auch für die Nachbarstufe (Intervalle 3 → 4), nur fehlerfrei", () => {
  // Bericht Wissenschaft B4: nach fehlerfreien Grundlagen zu Intervalle 3 empfahl Intervalle 4 sofort wieder
  // „Noten mit Vorzeichen“ hast du in der App noch nicht geübt.
  // seit Welle 12 braucht Intervalle 4 dazu noten-14 (Vorzeichen im Bassschlüssel); die beiden gemeinsamen
  // Grundlagen zählen weiter für beide Stufen
  // geändert (Welle 16, Nachtrag B1): beide brauchen dazu schritte-3 (am Ende); Intervalle 4 = Intervalle 3 + noten-14
  assert.deepEqual(needsOf(PACKS, "intervall-3"), ["intervall-2", "noten-12", "schritte-3"]);
  assert.deepEqual(needsOf(PACKS, "intervall-4"), ["intervall-2", "noten-12", "noten-14", "schritte-3"]);
  const s = fresh();
  assert.equal(basicsOffer(s, PACKS, "intervall-4", T).recommend, true);
  // geändert (Welle 16): n 3 → 2 je Grundlage – die Runde „Grundlagen wiederholen“ hat 6 Aufgaben, mit der dritten
  // Grundlage schritte-3 also 2 + 2 + 2 statt 3 + 3 (passend zu afterBasics(…, 6, 6, …))
  const perLevel = [{ id: "intervall-2", n: 2, ok: 2 }, { id: "noten-12", n: 2, ok: 2 }, { id: "schritte-3", n: 2, ok: 2 }];
  afterBasics(s, "intervall-3", 6, 6, T);
  assert.deepEqual(afterBasicsLevels(s, PACKS, perLevel, T), []);
  assert.deepEqual(s.basicsOk, { "intervall-2": T, "noten-12": T, "schritte-3": T });
  assert.equal(basicsOffer(s, PACKS, "intervall-3", T).recommend, false);
  // Intervalle 4: offen ist nur noch die eigene Grundlage noten-14
  assert.deepEqual(basicsOffer(s, PACKS, "intervall-4", T), { show: true, recommend: true, reason: { kind: "nie", id: "noten-14" } });
  afterBasicsLevels(s, PACKS, [{ id: "noten-14", n: 6, ok: 6 }], T);
  assert.deepEqual(basicsOffer(s, PACKS, "intervall-4", T), { show: true, recommend: false, reason: null });
  // nur fehlerfreie Grundlagen: noten-12 mit einem Fehler bleibt bei Intervalle 4 empfohlen („nie“)
  const t = fresh();
  afterBasics(t, "intervall-3", 5, 6, T);
  afterBasicsLevels(t, PACKS, [{ id: "intervall-2", n: 3, ok: 3 }, { id: "noten-12", n: 3, ok: 2 }], T);
  assert.deepEqual(t.basicsOk, { "intervall-2": T });
  assert.equal(basicsOffer(t, PACKS, "intervall-3", T).recommend, false); // Merker der Zielstufe (höchstens ein Fehler)
  assert.deepEqual(basicsOffer(t, PACKS, "intervall-4", T).reason, { kind: "nie", id: "noten-12" });
  // eine Runde nur zu den übrigen Grundlagen (nach einem Fehlermuster) zählt für diese
  afterBasicsLevels(t, PACKS, [{ id: "noten-12", n: 3, ok: 3 }, { id: "noten-14", n: 3, ok: 3 }, { id: "schritte-3", n: 3, ok: 3 }], addDays(T, 1)); // geändert (Welle 16): mit schritte-3
  assert.equal(basicsOffer(t, PACKS, "intervall-4", addDays(T, 1)).recommend, false);
  // später neu zutreffend: eine schwache normale Runde nach dem Tag weckt die Empfehlung wieder
  played(t, "noten-12", 5, addDays(T, 2));
  assert.deepEqual(basicsOffer(t, PACKS, "intervall-4", addDays(T, 2)).reason, { kind: "schwach", id: "noten-12" });
  // derselbe Merker gilt für jede Stufe mit dieser Voraussetzung (Tonleitern 2 braucht noten-12)
  const u = fresh();
  afterBasicsLevels(u, PACKS, [{ id: "noten-12", n: 6, ok: 6 }], T);
  assert.equal(basicsOffer(u, PACKS, "schritte-2", T).recommend, false);
  // Fortschritt: Zurücksetzen löscht ihn
  assert.deepEqual(reset(u).basicsOk, {});
});

test("W-B4 (b): fällige Grundlage mit mindestens 3 Aufgaben, bestanden → zählt als Wiederholung", () => {
  assert.equal(MIN_AUFGABEN_GRUNDLAGE, 3);
  const rep = () => ({ "noten-12": { fach: 2, faellig: T, zuletzt: "2026-11-22" }, "intervall-2": { fach: 1, faellig: T, zuletzt: "2026-11-24" } });
  // bestanden (3 von 3), fällig: ein Fach weiter; nicht bestanden (2 von 3): bleibt fällig, kein Rückschritt
  const s = withRep(rep());
  const v = afterBasicsLevels(s, PACKS, [{ id: "intervall-2", n: 3, ok: 2 }, { id: "noten-12", n: 3, ok: 3 }], T);
  assert.deepEqual(v.map((x) => [x.id, x.urteil, x.fach, x.inTagen]), [["noten-12", "sitzt", 3, 7]]);
  assert.deepEqual(s.rep["noten-12"], { fach: 3, faellig: addDays(T, 7), zuletzt: T });
  assert.deepEqual(s.rep["intervall-2"], rep()["intervall-2"]);
  assert.deepEqual(due(s, PACKS, T), ["intervall-2"]);
  // weniger als 3 Aufgaben (drei Voraussetzungen, 2 + 2 + 2): kein Urteil, bleibt fällig
  const t = withRep(rep());
  assert.deepEqual(afterBasicsLevels(t, PACKS, [{ id: "noten-12", n: 2, ok: 2 }], T), []);
  assert.deepEqual(t.rep["noten-12"], rep()["noten-12"]);
  // nicht fällig: nichts
  const u = withRep({ "noten-12": { fach: 2, faellig: addDays(T, 2), zuletzt: "2026-11-24" } });
  assert.deepEqual(afterBasicsLevels(u, PACKS, [{ id: "noten-12", n: 6, ok: 6 }], T), []);
  assert.equal(u.rep["noten-12"].faellig, addDays(T, 2));
  // nicht im Kasten: nichts (kein neuer Eintrag)
  const w = fresh();
  assert.deepEqual(afterBasicsLevels(w, PACKS, [{ id: "noten-12", n: 6, ok: 6 }], T), []);
  assert.deepEqual(w.rep, {});
  // 6 Aufgaben, ein Fehler: ⌊6 / 5⌋ = 1 → sitzt
  const x = withRep(rep());
  assert.equal(afterBasicsLevels(x, PACKS, [{ id: "noten-12", n: 6, ok: 5 }], T)[0].urteil, "sitzt");
  // Ratestufe (Tonleitern 3) mit 3 Aufgaben: nur fehlerfrei
  const g = withRep({ "schritte-3": { fach: 1, faellig: T, zuletzt: null } });
  assert.deepEqual(afterBasicsLevels(g, PACKS, [{ id: "schritte-3", n: 6, ok: 5 }], T), []);
  assert.equal(afterBasicsLevels(g, PACKS, [{ id: "schritte-3", n: 3, ok: 3 }], T)[0].urteil, "sitzt");
  // danach ist die Empfehlung „ist wieder dran“ weg (nicht mehr fällig)
  const y = withRep(rep());
  played(y, "noten-12", 9); played(y, "intervall-2", 9);
  played(y, "schritte-3", 9); // geändert (Welle 16): Intervalle 3 braucht auch schritte-3, hier gespielt und nicht fällig
  assert.deepEqual(basicsOffer(y, PACKS, "intervall-3", T).reason, { kind: "faellig", id: "intervall-2" });
  afterBasicsLevels(y, PACKS, [{ id: "intervall-2", n: 3, ok: 3 }, { id: "noten-12", n: 3, ok: 3 }], T);
  assert.equal(basicsOffer(y, PACKS, "intervall-3", T).recommend, false);
});

// Rundenprotokoll wie engine.finish: je Aufgabe { id, ok, oks }
const entry = (id, oks) => ({ id, ok: oks.every(Boolean), oks });
const logOf = (id, list) => list.map((oks) => entry(id, oks));

test("gapsOf: Muster aus docs/PLAN.md, Abschnitt 2 (echte Stufen)", () => {
  assert.equal(LUECKE_AB, 3);
  const g = (id, list) => gapsOf(PACKS, level(id), logOf(id, list));
  const F = [false, true], S = [true, false], B = [false, false], OK = [true, true];
  // Intervalle 4: Schritt 1 daneben → intervall-2; erst ab drei Fehlern
  assert.deepEqual(g("intervall-4", [F, F, OK, OK]), []);
  assert.deepEqual(g("intervall-4", [F, F, F, OK]), [{ need: "intervall-2", count: 3, step: 0 }]);
  // Aufgaben mit nur einem Schritt (Prime, Quarte …) zählen für Schritt 1
  assert.deepEqual(g("intervall-4", [F, [false], [false]]), [{ need: "intervall-2", count: 3, step: 0 }]);
  // geändert (Welle 16, Nachtrag B1): Intervalle 3 und 4, Schritt 2 daneben → Grundlage schritte-3 (vorher in
  // Intervalle 4 „Stufe 3 mit Hilfen“ mit helps: true, in Intervalle 3 kein Angebot)
  assert.deepEqual(g("intervall-4", [S, S, S, B]), [{ need: "schritte-3", count: 4, step: 1 }]);
  assert.deepEqual(g("intervall-3", [S, S, S]), [{ need: "schritte-3", count: 3, step: 1 }]);
  assert.deepEqual(g("intervall-3", [S, S, OK]), []);
  // Intervalle 5/6: Schritt 2 → intervall-4; Intervalle 7: → intervall-6
  assert.deepEqual(g("intervall-6", [S, S, S]), [{ need: "intervall-4", count: 3, step: 1 }]);
  assert.deepEqual(g("intervall-7", [S, B, S]), [{ need: "intervall-6", count: 3, step: 1 }]);
  // Tonleitern 4: Schritt 1 → tonleitern-3, Schritt 2 → noten-12; nach Zahl geordnet
  assert.deepEqual(g("tonleitern-1", [F, F, F]), [{ need: "schritte-3", count: 3, step: 0 }]);
  assert.deepEqual(g("tonleitern-1", [F, F, F, S, S, S, B]),
    [{ need: "schritte-3", count: 4, step: 0 }, { need: "noten-12", count: 4, step: 1 }]);
  assert.deepEqual(g("tonleitern-1", [B, S, S, S, F]),
    [{ need: "noten-12", count: 4, step: 1 }]);
  // Tonleitern 5 (ein Schritt): beide als Ganzes
  assert.deepEqual(g("tonleitern-2", [[false], [false], [false]]),
    [{ need: "schritte-3", count: 3, step: null }, { need: "noten-12", count: 3, step: null }, { need: "noten-14", count: 3, step: null }]);
  // Tonleitern 12: Stammton → intervall-2, Molltonart → tonleitern-3; Tonleitern 13: beide als Ganzes
  assert.deepEqual(g("tonleitern-9", [F, F, F]), [{ need: "intervall-2", count: 3, step: 0 }]);
  assert.deepEqual(g("tonleitern-9", [S, S, S]), [{ need: "schritte-3", count: 3, step: 1 }]);
  assert.deepEqual(g("tonleitern-10", [[false], [false], [false]]),
    [{ need: "intervall-2", count: 3, step: null }, { need: "schritte-3", count: 3, step: null }]);
  // Notenwerte 4 und 6: Notenwert daneben → notenwerte-3; Notenwerte 6, Dauer → notenwerte-5
  assert.deepEqual(g("notenwerte-4", [F, F, F]), [{ need: "notenwerte-3", count: 3, step: 0 }]);
  assert.deepEqual(g("notenwerte-4", [S, S, S]), [], "Notenwerte 4, Schritt 2: führt die Dauer selbst ein (mit Hilfen)");
  assert.deepEqual(g("notenwerte-6", [F, F, F, S, S, S]),
    [{ need: "notenwerte-3", count: 3, step: 0 }, { need: "notenwerte-5", count: 3, step: 1 }]);
  // Notenwerte 8: Zählen daneben → notenwerte-5 und -7; beide Schritte daneben zählt einmal
  assert.deepEqual(g("notenwerte-8", [B, B, B]),
    [{ need: "notenwerte-5", count: 3, step: null }, { need: "notenwerte-7", count: 3, step: null }]);
  assert.deepEqual(g("notenwerte-8", [F, F, F]),
    [{ need: "notenwerte-5", count: 3, step: 0 }, { need: "notenwerte-7", count: 3, step: 0 }]);
  assert.deepEqual(g("notenwerte-8", [F, S, F]),
    [{ need: "notenwerte-5", count: 3, step: null }, { need: "notenwerte-7", count: 3, step: null }]);
  // einschrittige Stufe mit einer Voraussetzung
  assert.deepEqual(g("noten-12", [[false], [true], [false], [false]]), [{ need: "noten-5", count: 3, step: null }]);
  // Stufe ohne Voraussetzungen: nichts
  assert.deepEqual(g("noten-1", [[false], [false], [false], [false]]), []);
});

test("gapsOf: nur Einträge der Stufe, richtige zählen nicht, leeres Protokoll", () => {
  const lv = level("intervall-4");
  assert.deepEqual(gapsOf(PACKS, lv, []), []);
  assert.deepEqual(gapsOf(PACKS, lv, undefined), []);
  assert.deepEqual(gapsOf(PACKS, null, []), []);
  const log = [entry("intervall-4", [false, true]), entry("intervall-5", [false, true]), entry("intervall-4", [true, true]),
    entry("intervall-4", [false, true]), entry("intervall-6", [false, true])];
  assert.deepEqual(gapsOf(PACKS, lv, log), []);
  log.push(entry("intervall-4", [false, false]));
  assert.deepEqual(gapsOf(PACKS, lv, log), [{ need: "intervall-2", count: 3, step: 0 }]);
});

/* ---------- Welle 14, AP 2: „Wiederholen“ ohne Ton (PLAN Welle 14, Abschnitt 8) ---------- */
import { isHearLevel, hearOnlyWaiting } from "../src/repeat.js";

// Kleine Pakete: Hörstufen nur über level.hear erkannt (auch in einem anderen Paket, nicht über die ID)
const HEAR_FAKE = [
  { id: "a", levels: [{ id: "a-1" }, { id: "a-2", hear: true }, { id: "a-3" }] },
  { id: "hoeren", levels: [{ id: "hoeren-1", helps: ["h"], hear: true }, { id: "hoeren-2", hear: true, guess: true }, { id: "hoeren-3" }, { id: "hoeren-4", hear: true }] },
];

test("reviewPlan ohne Ton: Stufen mit level.hear fehlen, die anderen rücken nach; mit Ton wie bisher", () => {
  const s = dueOn(["hoeren-2", "a-2", "a-1", "hoeren-4", "hoeren-3", "a-3"]);
  assert.deepEqual(reviewPlan(s, HEAR_FAKE, T), [{ id: "a-1", n: 4 }, { id: "a-2", n: 3 }, { id: "a-3", n: 3 }]);
  const stumm = { ...s, muted: true };
  assert.deepEqual(reviewPlan(stumm, HEAR_FAKE, T), [{ id: "a-1", n: 4 }, { id: "a-3", n: 3 }, { id: "hoeren-3", n: 3 }]);
  // nur Hörstufen fällig: leer ohne Ton, mit Ton die Hörstufen (Ratestufe mit mindestens vier Aufgaben)
  const nurHoeren = dueOn(["hoeren-2", "hoeren-4"]);
  assert.deepEqual(reviewPlan({ ...nurHoeren, muted: true }, HEAR_FAKE, T), []);
  assert.deepEqual(reviewPlan(nurHoeren, HEAR_FAKE, T), [{ id: "hoeren-2", n: 5, guess: true }, { id: "hoeren-4", n: 5 }]);
  // nur muted === true zählt als „Ton aus“
  for (const muted of [false, undefined, null, 0, "ja"]) assert.deepEqual(reviewPlan({ ...nurHoeren, muted }, HEAR_FAKE, T), reviewPlan(nurHoeren, HEAR_FAKE, T));
  // erkannt nur über level.hear: hoeren-3 (ohne hear) bleibt, a-2 (hear, anderes Paket) fällt weg
  assert.equal(isHearLevel({ id: "hoeren-3" }), false);
  assert.equal(isHearLevel({ id: "x", hear: true }), true);
  assert.equal(isHearLevel({ id: "x", hear: "ja" }), false);
  assert.equal(isHearLevel(null), false);
});

test("reviewPlan ohne Ton liest nur: Fach und Fälligkeit der Hörstufen bleiben, due nennt sie weiter", () => {
  const s = { ...withRep({ "hoeren-2": { fach: 3, faellig: "2026-11-20", zuletzt: "2026-11-13" }, "a-1": { fach: 2, faellig: T, zuletzt: "2026-11-22" } }), muted: true };
  const vorher = JSON.stringify(s);
  const plan = reviewPlan(s, HEAR_FAKE, T);
  assert.deepEqual(plan, [{ id: "a-1", n: 10 }]);
  applyReview(s, [{ id: "a-1", n: 10, ok: 10 }], T);
  assert.deepEqual(s.rep["hoeren-2"], JSON.parse(vorher).rep["hoeren-2"]);
  assert.deepEqual(due(s, HEAR_FAKE, T), ["hoeren-2"]);
  assert.equal(hearOnlyWaiting(s, HEAR_FAKE, T), true);
  assert.equal(hearOnlyWaiting({ ...s, muted: false }, HEAR_FAKE, T), false);
  assert.equal(hearOnlyWaiting({ ...s, rep: {} }, HEAR_FAKE, T), false);
  assert.equal(hearOnlyWaiting({ ...s, rep: { ...s.rep, "a-3": { fach: 1, faellig: T, zuletzt: null } } }, HEAR_FAKE, T), false);
  // die echten Pakete ohne „Hören“: nichts ändert sich mit Ton aus
  const echt = dueOn(["tonleitern-2", "intervall-2", "noten-5", "noten-12", "dreiklang-2"]);
  assert.deepEqual(reviewPlan({ ...echt, muted: true }, PACKS, T), reviewPlan(echt, PACKS, T));
  assert.equal(hearOnlyWaiting({ ...echt, muted: true }, PACKS, T), false);
});

/* ---------- „Wiederholen nach Stoff“ (Welle 15 C, PLAN Feinplan Welle 15 C) ---------- */

import { stoffOf, setStoff, stoffPlan, afterStoffLevels, stoffSuggest } from "../src/repeat.js";
import { dranFor, sections } from "../src/klasse.js";
import { isUnlocked, setKlasse, today } from "../src/store.js";

// Kleine Pakete für die Stoff-Runde: a-4 mit Hilfen, Hörstufen nur über level.hear, Ratestufen über guess
const SF = [
  { id: "a", levels: [{ id: "a-1" }, { id: "a-2" }, { id: "a-3", guess: true }, { id: "a-4", helps: ["h"] }, { id: "a-5", guess: true }] },
  { id: "h", levels: [{ id: "h-1", hear: true }, { id: "h-2", hear: true, guess: true }, { id: "h-3" }] },
];
// Stand mit allem offen (unlockAll) und gewählter Auswahl
const sf = (stoff, extra = {}) => ({ ...fresh(), unlockAll: true, stoff, ...extra });
const idsOf = (plan) => plan.map((e) => e.id);

test("stoffOf (Welle 15 C): fehlt oder Müll → [], sonst nur Stufen ohne Hilfen, ohne Doppelte, in Paketreihenfolge", () => {
  assert.deepEqual(stoffOf(fresh(), PACKS), []);
  for (const stoff of [null, undefined, "noten-3", 3, { 0: "noten-3" }, true, [], [null, 7, {}, ["noten-3"]], ["gibt-es-nicht", "noten-1"]]) {
    assert.deepEqual(stoffOf({ ...fresh(), stoff }, PACKS), [], JSON.stringify(stoff));
  }
  assert.deepEqual(stoffOf(null, PACKS), []);
  // noten-1 hat Hilfen, xyz gibt es nicht; dreiklang-4 doppelt; Reihenfolge nach den Paketen, nicht nach der Eingabe
  const s = { ...fresh(), stoff: ["dreiklang-4", "noten-1", "xyz", "intervall-2", "dreiklang-4", "noten-12", 5] };
  assert.deepEqual(stoffOf(s, PACKS), ["noten-12", "intervall-2", "dreiklang-4"]);
  // liest nur
  assert.deepEqual(s.stoff, ["dreiklang-4", "noten-1", "xyz", "intervall-2", "dreiklang-4", "noten-12", 5]);
});

test("stoffOf (Welle 15 C): gesperrte Stufen bleiben gemerkt", () => {
  const s = { ...fresh(), stoff: ["dreiklang-16", "noten-15"] };
  assert.equal(isUnlocked(s, PACKS.find((p) => p.id === "dreiklang"), "dreiklang-16"), false);
  assert.deepEqual(stoffOf(s, PACKS), ["noten-15", "dreiklang-16"]);
});

test("setStoff (Welle 15 C): speichert die bereinigte Liste; leer oder Müll löscht das Feld", () => {
  const s = fresh();
  assert.deepEqual(setStoff(s, PACKS, ["tonleitern-2", "noten-3", "noten-3", "noten-2", "quatsch"]), ["noten-3", "tonleitern-2"]);
  assert.deepEqual(s.stoff, ["noten-3", "tonleitern-2"]);
  assert.deepEqual(stoffOf(s, PACKS), s.stoff);
  // eine eigene Kopie, nicht die übergebene Liste
  const ids = ["noten-5"];
  setStoff(s, PACKS, ids);
  ids.push("noten-8");
  assert.deepEqual(s.stoff, ["noten-5"]);
  for (const leer of [[], ["noten-1"], null, "noten-5", undefined]) {
    const t = { ...fresh(), stoff: ["noten-3"] };
    assert.deepEqual(setStoff(t, PACKS, leer), []);
    assert.equal("stoff" in t, false, JSON.stringify(leer));
  }
  // sonst bleibt der Stand, wie er war
  const u = fresh(); u.xp = 40;
  setStoff(u, PACKS, ["noten-3"]);
  assert.deepEqual(u, { ...fresh(), xp: 40, stoff: ["noten-3"] });
});

test("stoffPlan (Welle 15 C): nichts gewählt → leer; eine Stufe 10, zwei 5 + 5, drei 4 + 3 + 3, höchstens drei", () => {
  assert.deepEqual(stoffPlan(fresh(), PACKS, T), []);
  assert.deepEqual(stoffPlan(sf(["a-1"]), SF, T), [{ id: "a-1", n: 10 }]);
  assert.deepEqual(stoffPlan(sf(["a-2", "a-1"]), SF, T), [{ id: "a-1", n: 5 }, { id: "a-2", n: 5 }]);
  assert.deepEqual(stoffPlan(sf(["h-3", "a-2", "a-1", "h-1"]), SF, T), [{ id: "a-1", n: 4 }, { id: "a-2", n: 3 }, { id: "h-1", n: 3 }]);
  // die Stufe mit Hilfen kommt nie in die Runde
  assert.deepEqual(stoffPlan(sf(["a-4"]), SF, T), []);
});

test("stoffPlan (Welle 15 C): Reihenfolge fällig → nie im Kasten → nach zuletzt (fehlt zuerst) → Paketreihenfolge", () => {
  const rep = {
    "a-1": { fach: 2, faellig: addDays(T, 2), zuletzt: "2026-11-20" },
    "a-2": { fach: 1, faellig: addDays(T, 1), zuletzt: null },
    "h-3": { fach: 3, faellig: T, zuletzt: "2026-11-18" },
    "h-1": { fach: 3, faellig: addDays(T, -3), zuletzt: "2026-11-15" },
  };
  const s = sf(["a-1", "a-2", "a-3", "h-1", "h-2", "h-3"], { rep });
  // fällig: h-1 (seit drei Tagen) vor h-3 (heute); dann ohne Eintrag a-3, h-2 (Paketreihenfolge); dann a-2 (zuletzt fehlt), a-1
  const alle = (done) => idsOf(stoffPlan(s, SF, T, {}, { done }));
  assert.deepEqual(alle([]).slice(0, 2), ["h-1", "h-3"]);
  assert.deepEqual(alle(["h-1", "h-3"]), ["a-3", "h-2"], "zwei Ratestufen: 5 + 5");
  assert.deepEqual(alle(["h-1", "h-3", "a-3", "h-2"]), ["a-2", "a-1"]);
  // übrige nach zuletzt aufsteigend, bei Gleichstand Paketreihenfolge
  const t = sf(["a-1", "a-2", "h-3"], { rep: {
    "a-1": { fach: 2, faellig: addDays(T, 3), zuletzt: "2026-11-22" },
    "a-2": { fach: 2, faellig: addDays(T, 3), zuletzt: "2026-11-20" },
    "h-3": { fach: 2, faellig: addDays(T, 3), zuletzt: "2026-11-20" },
  } });
  assert.deepEqual(idsOf(stoffPlan(t, SF, T)), ["a-2", "h-3", "a-1"]);
  // fällig nach derselben Regel wie due (dueDay): ein Eintrag aus der „Zukunft“ (Uhr zurückgestellt) ist heute fällig
  const u = sf(["a-1", "a-2"], { rep: {
    "a-1": { fach: 1, faellig: addDays(T, 2), zuletzt: addDays(T, -1) },
    "a-2": { fach: 1, faellig: addDays(T, 40), zuletzt: addDays(T, 39) },
  } });
  assert.deepEqual(due(u, SF, T), ["a-2"]);
  assert.deepEqual(idsOf(stoffPlan(u, SF, T)), ["a-2", "a-1"]);
});

test("stoffPlan (Welle 15 C): nur offene Stufen; gesperrte bleiben in der Auswahl", () => {
  const s = { ...fresh(), stoff: ["noten-3", "noten-5", "dreiklang-16"] };
  // fresh: noten-3 gesperrt (noten-2 nicht geschafft) – nichts offen
  assert.deepEqual(stoffPlan(s, PACKS, T), []);
  s.levels["noten-2"] = { stars: 2, best: 8, played: 1 };
  assert.deepEqual(stoffPlan(s, PACKS, T), [{ id: "noten-3", n: 10 }]);
  assert.deepEqual(stoffOf(s, PACKS), ["noten-3", "noten-5", "dreiklang-16"]);
  // über den Jahrgang geöffnet: zählt wie offen
  const k = { ...fresh(), stoff: ["noten-5", "dreiklang-16"] };
  setKlasse(k, { jahrgang: 5, zweig: null, dran: dranFor(5) });
  assert.deepEqual(stoffPlan(k, PACKS, T), [{ id: "noten-5", n: 10 }]);
  // auch über ids: gesperrte fallen heraus
  assert.deepEqual(stoffPlan(fresh(), PACKS, T, {}, { ids: ["noten-3", "dreiklang-16"] }), []);
});

test("stoffPlan (Welle 15 C): ohne Ton fallen Hörstufen heraus (muted bzw. sound: false), mit Ton nicht", () => {
  const s = sf(["h-1", "a-1", "h-2", "h-3"]);
  assert.deepEqual(idsOf(stoffPlan(s, SF, T)), ["a-1", "h-1", "h-2"]);
  assert.deepEqual(idsOf(stoffPlan({ ...s, muted: true }, SF, T)), ["a-1", "h-3"]);
  assert.deepEqual(idsOf(stoffPlan(s, SF, T, { sound: false })), ["a-1", "h-3"]);
  // nur muted === true bzw. sound === false zählt
  for (const muted of [false, undefined, null, 0, "ja"]) assert.deepEqual(stoffPlan({ ...s, muted }, SF, T), stoffPlan(s, SF, T));
  for (const sound of [true, undefined, null, 0]) assert.deepEqual(stoffPlan(s, SF, T, { sound }), stoffPlan(s, SF, T));
});

test("stoffPlan (Welle 15 C): nur Hörstufen gewählt und kein Ton → die Hörstufen bleiben (das Ton-Tor erscheint)", () => {
  const s = sf(["h-1", "h-2"], { muted: true });
  assert.deepEqual(stoffPlan(s, SF, T), [{ id: "h-1", n: 5 }, { id: "h-2", n: 5, guess: true }]);
  assert.deepEqual(stoffPlan({ ...s, muted: false }, SF, T, { sound: false }), stoffPlan(s, SF, T));
  // eine offene Nicht-Hörstufe genügt, dann ohne Hörstufen
  assert.deepEqual(idsOf(stoffPlan({ ...s, stoff: ["h-1", "h-2", "a-2"] }, SF, T)), ["a-2"]);
  // die andere Stufe gesperrt: es bleiben nur Hörstufen → wieder mit Hörstufen
  const g = { ...fresh(), muted: true, stoff: ["noten-3", "hoeren-2"] };
  g.levels["hoeren-1"] = { stars: 3, best: 9, played: 1 };
  assert.deepEqual(stoffPlan(g, PACKS, T), [{ id: "hoeren-2", n: 10, guess: true }]);
  // echte Hörstufen mit Ton aus, dazu eine offene Stufe aus „Noten lesen“: ohne Hörstufen
  g.levels["noten-2"] = { stars: 2, best: 8, played: 1 };
  assert.deepEqual(stoffPlan(g, PACKS, T), [{ id: "noten-3", n: 10 }]);
});

test("stoffPlan (Welle 15 C): „Noch eine Runde“ über done, waren alle dran, von vorn", () => {
  const s = sf(["a-1", "a-2", "h-3", "a-3", "a-5"]);
  const r1 = idsOf(stoffPlan(s, SF, T));
  assert.deepEqual(r1, ["a-1", "a-2", "a-3"]);
  const r2 = idsOf(stoffPlan(s, SF, T, {}, { done: r1 }));
  assert.deepEqual(r2, ["a-5", "h-3"], "die übrigen zwei");
  // alle schon dran: von vorn wie ohne done
  assert.deepEqual(stoffPlan(s, SF, T, {}, { done: [...r1, ...r2] }), stoffPlan(s, SF, T));
  // done mit fremden IDs oder kein Array: wie ohne
  assert.deepEqual(stoffPlan(s, SF, T, {}, { done: ["x", "b-9"] }), stoffPlan(s, SF, T));
  assert.deepEqual(stoffPlan(s, SF, T, {}, { done: "a-1" }), stoffPlan(s, SF, T));
  // done greift nach dem Ton-Filter: ohne Ton und a-1, a-2, a-3 dran → a-5, nicht die Hörstufen
  assert.deepEqual(idsOf(stoffPlan(sf(["a-1", "h-1", "a-5"], { muted: true }), SF, T, {}, { done: ["a-1"] })), ["a-5"]);
  // ohne Ton nur noch a-1 übrig und schon dran: von vorn mit a-1, nicht die Hörstufe h-1
  assert.deepEqual(idsOf(stoffPlan(sf(["a-1", "h-1"], { muted: true }), SF, T, {}, { done: ["a-1"] })), ["a-1"]);
});

test("stoffPlan (Welle 15 C): Ratestufen bekommen den größten Anteil, mindestens vier; drei Ratestufen → zwei", () => {
  assert.deepEqual(stoffPlan(sf(["a-1", "a-2", "a-3"]), SF, T), [{ id: "a-1", n: 3 }, { id: "a-2", n: 3 }, { id: "a-3", n: 4, guess: true }]);
  assert.deepEqual(stoffPlan(sf(["a-3", "a-5", "h-2"]), SF, T), [{ id: "a-3", n: 5, guess: true }, { id: "a-5", n: 5, guess: true }]);
  for (const stoff of [["a-1"], ["a-1", "a-3"], ["a-3", "a-5", "h-2", "a-1"], ["a-1", "a-2", "h-3", "h-1"]]) {
    const plan = stoffPlan(sf(stoff), SF, T);
    assert.equal(plan.reduce((a, e) => a + e.n, 0), RUNDE_WIEDERHOLEN, stoff.join());
    assert.ok(plan.length <= MAX_STUFEN);
    for (const e of plan) assert.ok(e.n >= (e.guess ? MIN_AUFGABEN_RATEN : 3), e.id);
  }
});

test("stoffPlan (Welle 15 C): ids ersetzt die Auswahl nur für diese Runde und ändert state.stoff nicht; liest nur", () => {
  const s = sf(["a-1"], { rep: { "a-2": { fach: 2, faellig: T, zuletzt: "2026-11-22" } } });
  const vorher = JSON.stringify(s);
  assert.deepEqual(idsOf(stoffPlan(s, SF, T, {}, { ids: ["h-3", "a-2", "a-4", "zz", "h-3"] })), ["a-2", "h-3"]);
  assert.equal(JSON.stringify(s), vorher);
  assert.deepEqual(s.stoff, ["a-1"]);
  // ids = [] ist eine leere Runde, nicht die gemerkte Auswahl; ids = null wie ohne
  assert.deepEqual(stoffPlan(s, SF, T, {}, { ids: [] }), []);
  assert.deepEqual(stoffPlan(s, SF, T, {}, { ids: null }), [{ id: "a-1", n: 10 }]);
  // ohne gemerkte Auswahl über ids
  const t = sf(undefined);
  delete t.stoff;
  assert.deepEqual(stoffPlan(t, SF, T, {}, { ids: ["a-1"] }), [{ id: "a-1", n: 10 }]);
  assert.equal("stoff" in t, false);
  assert.equal(JSON.stringify(s), vorher);
});

test("reviewPlan nach dem Herausziehen von shareOut (Welle 15 C): gleiche Pläne wie stoffPlan mit denselben Stufen", () => {
  // stoffPlan mit lauter fälligen Stufen in der Reihenfolge von due ergibt dieselbe Aufteilung wie reviewPlan
  for (const ids of [["a-1"], ["a-1", "a-3"], ["a-1", "a-2", "a-3"], ["a-3", "a-5", "h-2"], ["a-1", "a-3", "a-5"]]) {
    const s = { ...dueOn(ids), unlockAll: true, stoff: ids };
    assert.deepEqual(stoffPlan(s, SF, T), reviewPlan(s, SF, T), ids.join());
  }
});

// Stufe noten-5: ohne Hilfen, keine Ratestufe
const N5 = "noten-5";
const box = (fach, faellig, zuletzt = "2026-11-20") => ({ [N5]: { fach, faellig, zuletzt } });

test("afterStoffLevels (Welle 15 C): Kasten über alle Zustände", () => {
  const fall = (name, { rep = {}, levels = {}, n, ok }) => {
    const s = { ...fresh(), rep: JSON.parse(JSON.stringify(rep)), levels: JSON.parse(JSON.stringify(levels)) };
    const out = afterStoffLevels(s, PACKS, [{ id: N5, n, ok }], T);
    return { s, out, name };
  };
  // nie gespielt, kein Eintrag, alle richtig (3 und 10 Aufgaben) → Fach 1, morgen
  for (const n of [3, 4, 10]) {
    const { s, out } = fall("nie gespielt", { n, ok: n });
    assert.deepEqual(out, [{ id: N5, n, richtig: n, urteil: "sitzt", sitzt: true, neu: true, fach: 1, inTagen: 1 }]);
    assert.deepEqual(s.rep[N5], { fach: 1, faellig: addDays(T, 1), zuletzt: T });
  }
  // played: 0 und der Merker offen zählen als nie gespielt
  for (const lv of [{ stars: 0, best: 0, played: 0 }, { stars: 0, best: 0, played: 0, offen: true }]) {
    assert.equal(fall("played 0", { levels: { [N5]: lv }, n: 3, ok: 3 }).out.length, 1);
  }
  // gespielt ohne Eintrag: nichts (dafür gibt es die normale Runde mit 8 von 10)
  {
    const { s, out } = fall("gespielt", { levels: { [N5]: { stars: 1, best: 6, played: 2 } }, n: 10, ok: 10 });
    assert.deepEqual(out, []); assert.deepEqual(s.rep, {});
  }
  // Eintrag nicht fällig, alle richtig: nichts
  {
    const { s, out } = fall("nicht fällig", { rep: box(2, addDays(T, 2)), n: 10, ok: 10 });
    assert.deepEqual(out, []); assert.deepEqual(s.rep, box(2, addDays(T, 2)));
  }
  // fällig, bestanden: ein Fach weiter
  {
    const { s, out } = fall("fällig bestanden", { rep: box(2, T), n: 4, ok: 4 });
    assert.deepEqual(out.map((v) => [v.id, v.urteil, v.fach, v.inTagen]), [[N5, "sitzt", 3, 7]]);
    assert.deepEqual(s.rep[N5], { fach: 3, faellig: addDays(T, 7), zuletzt: T });
  }
  // fällig, nicht bestanden: nichts, bleibt fällig, kein Rückschritt
  for (const ok of [0, 2, 3]) {
    const { s, out } = fall("fällig nicht bestanden", { rep: box(3, T), n: 4, ok });
    assert.deepEqual(out, []); assert.deepEqual(s.rep, box(3, T));
  }
  // nur 2 Aufgaben: weder Aufnahme noch Wiederholung
  {
    assert.deepEqual(fall("2 neu", { n: 2, ok: 2 }).out, []);
    assert.deepEqual(fall("2 neu", { n: 2, ok: 2 }).s.rep, {});
    const { s, out } = fall("2 fällig", { rep: box(2, T), n: 2, ok: 2 });
    assert.deepEqual(out, []); assert.deepEqual(s.rep, box(2, T));
  }
  // nie gespielt, nicht alle richtig: Fach 1, morgen fällig, ohne Urteil (geändert nach Sandras Entscheidung B2 c,
  // 08.12.2026; vorher: nichts) – auch mit nur 1 oder 2 Aufgaben
  for (const [n, ok] of [[1, 0], [2, 1], [3, 2], [4, 3], [10, 9], [10, 0]]) {
    const { s, out } = fall("nicht alle", { n, ok });
    assert.deepEqual(out, [], `${ok}/${n}`); assert.deepEqual(s.rep, { [N5]: { fach: 1, faellig: addDays(T, 1), zuletzt: T } }, `${ok}/${n}`);
  }
  // gespielt ohne Eintrag, mit Fehler: weiter nichts (B2 gilt nur für nie gespielte Stufen)
  {
    const { s, out } = fall("gespielt mit Fehler", { levels: { [N5]: { stars: 1, best: 6, played: 2 } }, n: 4, ok: 1 });
    assert.deepEqual(out, []); assert.deepEqual(s.rep, {});
  }
});

test("afterStoffLevels (Welle 15 C): Stufen mit Hilfen, unbekannte, leere und doppelte Einträge", () => {
  const s = fresh();
  assert.deepEqual(afterStoffLevels(s, PACKS, [{ id: "noten-1", n: 4, ok: 4 }, { id: "zz-9", n: 4, ok: 4 }, { id: N5, n: 0, ok: 0 }, null], T), []);
  assert.deepEqual(s.rep, {});
  assert.deepEqual(afterStoffLevels(s, PACKS, null, T), []);
  // doppelt: nur ein Urteil
  const out = afterStoffLevels(s, PACKS, [{ id: N5, n: 3, ok: 3 }, { id: N5, n: 3, ok: 3 }], T);
  assert.equal(out.length, 1);
  // Urteile aus afterBasicsLevels kommen mit (zuerst), basicsOk wird gesetzt
  const t = { ...fresh(), rep: { "noten-12": { fach: 1, faellig: T, zuletzt: null } } };
  const v = afterStoffLevels(t, PACKS, [{ id: "intervall-2", n: 3, ok: 3 }, { id: "noten-12", n: 4, ok: 4 }], T);
  assert.deepEqual(v.map((x) => [x.id, x.fach, !!x.neu]), [["noten-12", 2, false], ["intervall-2", 1, true]]);
  assert.deepEqual(t.basicsOk, { "intervall-2": T, "noten-12": T });
  // Ratestufe, nie gespielt, 4 von 4: kommt in Fach 1
  const g = fresh();
  assert.equal(afterStoffLevels(g, PACKS, [{ id: "schritte-3", n: 4, ok: 4, guess: true }], T)[0].fach, 1);
});

test("afterStoffLevels (Welle 15 C): stuft nie zurück und schreibt nie state.levels", () => {
  const LEVELS = [{}, { [N5]: { stars: 1, best: 6, played: 2, last: 6, day: "2026-11-20" } }];
  for (const levels of LEVELS) for (let fach = 1; fach <= FAECHER; fach++) for (const faellig of [addDays(T, -2), T, addDays(T, 3)]) {
    for (const n of [2, 3, 4, 5, 10]) for (let ok = 0; ok <= n; ok++) {
      const s = { ...fresh(), levels: JSON.parse(JSON.stringify(levels)), rep: box(fach, faellig) };
      const vorher = JSON.stringify(s.levels);
      const out = afterStoffLevels(s, PACKS, [{ id: N5, n, ok }], T);
      assert.ok(s.rep[N5].fach >= fach, `Fach ${fach} → ${s.rep[N5].fach} bei ${ok}/${n}`);
      // ohne Urteil bleibt der Eintrag, wie er war; ein Urteil ist immer „sitzt“
      if (!out.length) assert.deepEqual(s.rep, box(fach, faellig));
      for (const v of out) assert.equal(v.urteil, "sitzt");
      assert.equal(JSON.stringify(s.levels), vorher);
    }
  }
  // auch ohne Eintrag: levels bleiben, es entsteht höchstens Fach 1
  for (const levels of LEVELS) for (const [n, ok] of [[3, 3], [10, 10], [4, 2]]) {
    const s = { ...fresh(), levels: JSON.parse(JSON.stringify(levels)) };
    const vorher = JSON.stringify(s.levels);
    afterStoffLevels(s, PACKS, [{ id: N5, n, ok }], T);
    assert.equal(JSON.stringify(s.levels), vorher);
    if (s.rep[N5]) assert.equal(s.rep[N5].fach, 1);
  }
});

test("stoffSuggest (Welle 15 C): ohne Jahrgang leer; mit Jahrgang die Voraussetzungen von „Jetzt dran“, offen, ohne Hilfen", () => {
  assert.deepEqual(stoffSuggest(fresh(), PACKS), []);
  assert.deepEqual(stoffSuggest({ ...fresh(), klasse: { jahrgang: 4, zweig: null, dran: {} } }, PACKS), []);
  const order = boxIds(PACKS);
  for (const j of [5, 6, 7, 8]) {
    const s = fresh();
    setKlasse(s, { jahrgang: j, zweig: null, dran: dranFor(j) });
    const out = stoffSuggest(s, PACKS);
    const union = new Set(sections(s, PACKS).jetzt.flatMap((id) => needsOf(PACKS, id)));
    const erwartet = order.filter((id) => union.has(id) && isUnlocked(s, PACKS.find((p) => p.levels.some((l) => l.id === id)), id));
    assert.deepEqual(out, erwartet, `Jahrgang ${j}`);
    assert.equal(new Set(out).size, out.length);
  }
  const s7 = fresh();
  setKlasse(s7, { jahrgang: 7, zweig: null, dran: dranFor(7) });
  // geändert (Welle Kadenz, AP 6): Jahrgang 7 hat jetzt auch Kadenz 1–8 unter „Jetzt dran“; deren Voraussetzungen
  // dreiklang-2 (Kadenz 1/2), kadenz-2 (3–6) und kadenz-6 (7/8) kommen dazu, alle offen und ohne Hilfen
  // geändert (Welle Hören 2, AP 5a): dazu Hören 2, Stufen 5–8 unter „Jetzt dran“; deren Voraussetzungen hoeren-2 (5/6)
  // und hoeren-6 (7/8) kommen dazu (dreiklang-12 und kadenz-6 standen schon da), offen und ohne Hilfen; Liste und
  // Reihenfolge aus dem Lauf (Reihenfolge der Pakete)
  assert.deepEqual(stoffSuggest(s7, PACKS), ["intervall-4", "tonleitern-6", "dreiklang-2", "dreiklang-4", "dreiklang-10", "dreiklang-12", "kadenz-2", "kadenz-6", "hoeren-2", "hoeren-6"]);
  // Jahrgang 8 bringt nichts Neues: leer (der Knopf erscheint dann nicht)
  const s8 = fresh();
  setKlasse(s8, { jahrgang: 8, zweig: null, dran: dranFor(8) });
  assert.deepEqual(stoffSuggest(s8, PACKS), []);
  // eigener Zuschnitt nur mit Intervallen: Voraussetzungen in „Noten lesen“ (noten-12, -14) sind gesperrt → fehlen
  // geändert (Welle Hören 2, AP 5a): dazu klang: 0 – „klang“ steht in NEU_SEIT_W14, ein fehlender Schlüssel gälte als
  // Voreinstellung (Jahrgang 6: 4) und der Zuschnitt wäre nicht mehr „nur Intervalle“ (dann käme klang-2 dazu, unten)
  const ohneKlang = { jahrgang: 6, zweig: null, dran: { noten: 0, notenwerte: 0, intervalle: 6, tonleitern: 0, dreiklang: 0, hoeren: 0 } };
  assert.deepEqual(stoffSuggest({ ...fresh(), klasse: ohneKlang }, PACKS), ["intervall-2", "intervall-4", "klang-2"]);
  const z = { ...fresh(), klasse: { jahrgang: 6, zweig: null, dran: { noten: 0, notenwerte: 0, intervalle: 6, tonleitern: 0, dreiklang: 0, hoeren: 0, klang: 0 } } };
  const zu = new Set(sections(z, PACKS).jetzt.flatMap((id) => needsOf(PACKS, id)));
  assert.ok(zu.has("noten-12") && zu.has("noten-14"));
  assert.deepEqual(stoffSuggest(z, PACKS), ["intervall-2", "intervall-4"]);
  z.levels["noten-11"] = { stars: 2, best: 8, played: 1 };
  assert.deepEqual(stoffSuggest(z, PACKS), ["noten-12", "intervall-2", "intervall-4"]);
});

test("stoffPlan (Welle 15 C): fällige Stufen am längsten fällig zuerst, auch gegen die Paketreihenfolge", () => {
  const s = sf(["a-1", "a-2", "h-3"], { rep: {
    "a-1": { fach: 2, faellig: T, zuletzt: "2026-11-22" },
    "a-2": { fach: 2, faellig: addDays(T, -1), zuletzt: "2026-11-21" },
    "h-3": { fach: 2, faellig: addDays(T, -5), zuletzt: "2026-11-17" },
  } });
  assert.deepEqual(idsOf(stoffPlan(s, SF, T)), ["h-3", "a-2", "a-1"]);
  // dieselbe Reihenfolge wie due
  assert.deepEqual(idsOf(stoffPlan(s, SF, T)), due(s, SF, T));
});

test("afterStoffLevels (Welle 15 C): Eintrag aus der „Zukunft“ (Uhr zurückgestellt) gilt wie bei due als fällig", () => {
  const s = withRep({ [N5]: { fach: 2, faellig: addDays(T, 6), zuletzt: addDays(T, 3) } });
  assert.deepEqual(due(s, PACKS, T), [N5]);
  const out = afterStoffLevels(s, PACKS, [{ id: N5, n: 5, ok: 5 }], T);
  assert.deepEqual(out.map((v) => [v.urteil, v.fach]), [["sitzt", 3]]);
  assert.deepEqual(s.rep[N5], { fach: 3, faellig: addDays(T, 7), zuletzt: T });
});

test("Stoff-Runde im Ablauf (Welle 15 C): neu aufgenommen, morgen fällig und dann zuerst; mit der echten Uhr", () => {
  const heute = today();
  const s = fresh();
  s.levels["noten-2"] = { stars: 3, best: 10, played: 1 };
  s.levels["noten-4"] = { stars: 3, best: 10, played: 1 };
  setStoff(s, PACKS, ["noten-3", "noten-5"]);
  assert.deepEqual(stoffPlan(s, PACKS, heute), [{ id: "noten-3", n: 5 }, { id: "noten-5", n: 5 }]);
  const out = afterStoffLevels(s, PACKS, [{ id: "noten-3", n: 5, ok: 5 }, { id: "noten-5", n: 5, ok: 4 }], heute);
  // geändert nach Sandras Entscheidung B2 (c, 08.12.2026): noten-5 (nie gespielt, ein Fehler) kommt auch in Fach 1,
  // ohne Urteil auf der Ergebniskarte; vorher blieb sie draußen
  assert.deepEqual(out.map((v) => v.id), ["noten-3"]);
  assert.deepEqual(Object.keys(s.rep).sort(), ["noten-3", "noten-5"]);
  assert.deepEqual(s.rep["noten-5"], { fach: 1, faellig: addDays(heute, 1), zuletzt: heute });
  assert.deepEqual(s.levels, { "noten-2": { stars: 3, best: 10, played: 1 }, "noten-4": { stars: 3, best: 10, played: 1 } });
  // heute: beide im Kasten, nicht fällig (Paketreihenfolge); morgen beide fällig
  assert.deepEqual(idsOf(stoffPlan(s, PACKS, heute)), ["noten-3", "noten-5"]);
  assert.deepEqual(idsOf(stoffPlan(s, PACKS, addDays(heute, 1))), ["noten-3", "noten-5"]);
  assert.deepEqual(due(s, PACKS, addDays(heute, 1)), ["noten-3", "noten-5"]);
});

test("Stoff und Zurücksetzen (Welle 15 C): nach reset ist nichts gewählt, die Stoff-Runde leer", () => {
  const s = fresh();
  s.unlockAll = true;
  setStoff(s, PACKS, ["dreiklang-4", "noten-3"]);
  assert.equal(stoffPlan(s, PACKS, T).length, 2);
  const r = reset(s);
  assert.deepEqual(stoffOf(r, PACKS), []);
  assert.deepEqual(stoffPlan({ ...r, unlockAll: true }, PACKS, T), []);
});

test("stoffSuggest (Welle 15 C): Musisches Gymnasium – dieselben Eigenschaften, liest nur", () => {
  for (const j of [5, 6, 7, 9]) {
    const s = fresh();
    setKlasse(s, { jahrgang: j, zweig: "mug", dran: dranFor(j, "mug") });
    const vorher = JSON.stringify(s);
    const out = stoffSuggest(s, PACKS);
    assert.equal(JSON.stringify(s), vorher);
    const order = boxIds(PACKS);
    assert.deepEqual(out, order.filter((id) => out.includes(id)), "Paketreihenfolge");
    for (const id of out) {
      assert.ok(inBox(level(id)), id);
      assert.ok(sections(s, PACKS).jetzt.some((x) => needsOf(PACKS, x).includes(id)), id);
    }
  }
});

/* ---------- Welle 15 C, Korrektur nach der Prüfung (B1, Sandra 08.12.2026): Merker „geübt“ je Stufe ---------- */
import { practiced, markPracticed, afterMixedAnswer, enterAfterMistake } from "../src/repeat.js";

test("practiced/markPracticed (B1): Feldform geuebt, fehlt in fresh(), Müll zählt nicht, s.levels bleibt unberührt", () => {
  assert.equal("geuebt" in fresh(), false);
  const s = fresh();
  assert.equal(practiced(s, N5), false);
  // normale Runde gespielt
  s.levels["noten-3"] = { stars: 1, best: 6, played: 1 };
  assert.equal(practiced(s, "noten-3"), true);
  // played 0 und der Merker offen zählen nicht
  s.levels[N5] = { stars: 0, best: 0, played: 0, offen: true };
  assert.equal(practiced(s, N5), false);
  const before = JSON.stringify(s.levels);
  // nur Einträge mit n > 0 und Text-ID; Tag der Runde
  assert.deepEqual(markPracticed(s, [{ id: N5, n: 3, ok: 1 }, { id: "intervall-2", n: 0, ok: 0 }, null, { n: 4, ok: 4 }], T), [N5]);
  assert.deepEqual(s.geuebt, { [N5]: T });
  assert.equal(practiced(s, N5), true);
  assert.equal(practiced(s, "intervall-2"), false);
  assert.equal(JSON.stringify(s.levels), before, "s.levels unverändert");
  // späterer Tag überschreibt (Tag der letzten beantworteten Aufgabe)
  markPracticed(s, [{ id: N5, n: 10, ok: 10 }], addDays(T, 2));
  assert.deepEqual(s.geuebt, { [N5]: addDays(T, 2) });
  // nichts beantwortet: das Feld entsteht nicht
  const leer = fresh();
  assert.deepEqual(markPracticed(leer, [], T), []);
  assert.deepEqual(markPracticed(leer, undefined, T), []);
  assert.equal("geuebt" in leer, false);
  // Müll im Feld: zählt nicht, markPracticed ersetzt ihn
  for (const bad of [[N5], "noten-5", 7, null, { [N5]: 1 }, { [N5]: true }]) {
    const m = { ...fresh(), geuebt: bad };
    assert.equal(practiced(m, N5), false, JSON.stringify(bad));
    markPracticed(m, [{ id: N5, n: 3, ok: 3 }], T);
    assert.equal(m.geuebt[N5], T);
    assert.ok(!Array.isArray(m.geuebt));
  }
  // ohne Stand
  assert.equal(practiced(null, N5), false);
  assert.equal(practiced(undefined, N5), false);
});

test("practiced (B1): alter Stand ohne geuebt – geübt heißt gespielt, sonst nie; reset löscht den Merker", () => {
  const alt = fresh();
  alt.levels["intervall-4"] = { stars: 2, best: 9, played: 1 };
  assert.equal("geuebt" in alt, false);
  assert.deepEqual(basicsOffer(alt, PACKS, "dreiklang-2", T).reason, { kind: "nie", id: "noten-15" });
  markPracticed(alt, [{ id: "noten-15", n: 3, ok: 1 }], T);
  assert.equal(practiced(alt, "noten-15"), true);
  const r = reset(alt);
  assert.equal("geuebt" in r, false, "Fortschritt: reset löscht den Merker");
  assert.equal(practiced(r, "noten-15"), false);
  assert.equal(alt.geuebt["noten-15"], T, "reset ändert den alten Stand nicht");
});

test("Tipp „… noch nicht geübt“ (B1) über alle Zustände: nie → gemischt mit Fehler → gemischt richtig → fällig → normale Runde", () => {
  // dreiklang-2 braucht intervall-4, dann noten-15; intervall-4 ist mit 9 gespielt, es geht um noten-15
  const neu = () => { const s = fresh(); played(s, "intervall-4", 9); return s; };
  const reason = (s, day = T) => basicsOffer(s, PACKS, "dreiklang-2", day).reason;
  // nie geübt → „nie“
  assert.deepEqual(reason(neu()), { kind: "nie", id: "noten-15" });
  // nur in einer gemischten Runde mit Fehlern (Grundlagen, Wiederholen oder Stoff – alle über markPracticed):
  // nicht mehr „nie“ und auch nicht „schwach“ („lag zuletzt unter 8 von 10“ setzt eine normale Runde voraus). Hier nur
  // der Merker; in der App steht die Stufe nach dem Fehler zudem im Kasten (B2) und wird morgen „faellig“ – siehe den
  // Test „„Grundlagen wiederholen“ (B2) über Tage“
  for (const ok of [0, 1, 2, 3]) {
    const s = neu();
    markPracticed(s, [{ id: "noten-15", n: 3, ok }], T);
    assert.equal(reason(s), null, `${ok}/3`);
    assert.equal(basicsOffer(s, PACKS, "dreiklang-2", T).recommend, false);
  }
  // auch Tage später kein „schwach“ (es gibt keine normale Runde)
  {
    const s = neu();
    markPracticed(s, [{ id: "noten-15", n: 10, ok: 2 }], T);
    assert.equal(reason(s, addDays(T, 20)), null);
  }
  // gemischt geübt und im Kasten fällig → „faellig“ (der einzige Auslöser, der noch zutreffen kann)
  {
    const s = neu();
    markPracticed(s, [{ id: "noten-15", n: 4, ok: 4 }], T);
    afterStoffLevels(s, PACKS, [{ id: "noten-15", n: 4, ok: 4 }], T);
    assert.deepEqual(s.rep["noten-15"], { fach: 1, faellig: addDays(T, 1), zuletzt: T });
    assert.equal(reason(s), null, "heute noch nicht fällig");
    assert.deepEqual(reason(s, addDays(T, 1)), { kind: "faellig", id: "noten-15" });
  }
  // mit Merker der Zielstufe (seit): fällig zählt nur, wenn erst danach fällig (wie bei gespielten Stufen)
  {
    const s = neu();
    markPracticed(s, [{ id: "noten-15", n: 3, ok: 1 }], T);
    s.rep = { "noten-15": { fach: 1, faellig: addDays(T, 1), zuletzt: T } };
    afterBasics(s, "dreiklang-2", 6, 6, addDays(T, 1));
    assert.equal(reason(s, addDays(T, 3)), null, "fällig am Tag des Merkers");
    s.rep["noten-15"].faellig = addDays(T, 3);
    assert.deepEqual(reason(s, addDays(T, 3)), { kind: "faellig", id: "noten-15" });
  }
  // nie geübt mit Merker der Zielstufe: wie bisher keine Empfehlung „nie“
  {
    const s = neu();
    afterBasics(s, "dreiklang-2", 6, 6, T);
    assert.equal(reason(s), null);
  }
  // danach eine normale Runde unter 8 → „schwach“ wie bisher; mit 8 → nichts
  {
    const s = neu();
    markPracticed(s, [{ id: "noten-15", n: 3, ok: 1 }], T);
    played(s, "noten-15", 6, addDays(T, 1));
    assert.deepEqual(reason(s, addDays(T, 1)), { kind: "schwach", id: "noten-15" });
    played(s, "noten-15", 9, addDays(T, 1));
    assert.equal(reason(s, addDays(T, 1)), null);
  }
});

test("Kasten-Regel bleibt bei played (B1): gemischt geübt, später alles richtig → trotzdem Fach 1; mit Fehler schon vorher (B2)", () => {
  // geändert nach Sandras Entscheidung B2 (c, 08.12.2026): vorher blieb die Stufe nach der Runde mit Fehler draußen
  // gemerkt, aber ohne Fehler und ohne Rundenende (abgebrochene Runde, nur richtige Antworten): kein Eintrag; die
  // spätere Stoff-Runde mit allem richtig nimmt die Stufe auf (es zählt played, nicht practiced)
  const s = fresh();
  afterMixedAnswer(s, PACKS, "stoff", { id: N5, ok: true }, T);
  assert.equal(practiced(s, N5), true);
  assert.deepEqual(s.rep, {});
  const day = addDays(T, 1);
  markPracticed(s, [{ id: N5, n: 4, ok: 4 }], day);
  const out = afterStoffLevels(s, PACKS, [{ id: N5, n: 4, ok: 4 }], day);
  assert.deepEqual(out.map((v) => [v.id, v.neu, v.fach]), [[N5, true, 1]]);
  assert.deepEqual(s.rep[N5], { fach: 1, faellig: addDays(day, 1), zuletzt: day });
  assert.equal((s.levels[N5] || { played: 0 }).played, 0, "s.levels unberührt");
  // gemischt geübt mit Fehler: schon in Fach 1 (B2); am nächsten Tag fällig, alles richtig → ein Fach weiter
  const f = fresh();
  markPracticed(f, [{ id: N5, n: 4, ok: 2 }], T);
  assert.deepEqual(afterStoffLevels(f, PACKS, [{ id: N5, n: 4, ok: 2 }], T), []);
  assert.deepEqual(f.rep, { [N5]: { fach: 1, faellig: day, zuletzt: T } });
  const v = afterStoffLevels(f, PACKS, [{ id: N5, n: 4, ok: 4 }], day);
  assert.deepEqual(v.map((x) => [x.id, x.urteil, x.fach, !!x.neu]), [[N5, "sitzt", 2, false]]);
  // eine normal gespielte Stufe ohne Eintrag kommt weiter nicht über die Stoff-Runde hinein, auch nicht mit Fehler
  for (const ok of [4, 1]) {
    const g = fresh();
    g.levels[N5] = { stars: 1, best: 6, played: 1 };
    markPracticed(g, [{ id: N5, n: 4, ok }], T);
    assert.deepEqual(afterStoffLevels(g, PACKS, [{ id: N5, n: 4, ok }], T), []);
    assert.deepEqual(g.rep, {});
  }
});

/* ---------- Welle 15 C, Nachprüfung (B2 c, C-N1; Sandra 08.12.2026): Kasten nach Fehlern, Merker je Antwort ---------- */

test("enterAfterMistake (B2): nur nie gespielte Stufen ohne Hilfen ohne Eintrag kommen in Fach 1; sonst ändert sich nichts", () => {
  const entry = (day = T) => ({ fach: 1, faellig: addDays(day, 1), zuletzt: day });
  // nie gespielt, ohne Eintrag (auch played 0 und offen) → Fach 1, morgen fällig
  for (const lv of [undefined, { stars: 0, best: 0, played: 0 }, { stars: 0, best: 0, played: 0, offen: true }]) {
    const s = fresh();
    if (lv) s.levels[N5] = { ...lv };
    const vorher = JSON.stringify(s.levels);
    assert.equal(enterAfterMistake(s, PACKS, N5, T), true);
    assert.deepEqual(s.rep, { [N5]: entry() });
    assert.equal(JSON.stringify(s.levels), vorher, "s.levels unberührt");
  }
  // gespielt: nichts; schon im Kasten (jedes Fach, fällig oder nicht): Eintrag bleibt genau so (kein Rückschritt)
  {
    const s = fresh(); s.levels[N5] = { stars: 1, best: 6, played: 1 };
    assert.equal(enterAfterMistake(s, PACKS, N5, T), false); assert.deepEqual(s.rep, {});
  }
  for (let fach = 1; fach <= FAECHER; fach++) for (const faellig of [addDays(T, -3), T, addDays(T, 5)]) {
    const s = withRep(box(fach, faellig));
    assert.equal(enterAfterMistake(s, PACKS, N5, T), false);
    assert.deepEqual(s.rep, box(fach, faellig));
  }
  // Stufe mit Hilfen, unbekannte Stufe: nichts
  for (const id of ["noten-1", "zz-9"]) {
    const s = fresh();
    assert.equal(enterAfterMistake(s, PACKS, id, T), false); assert.deepEqual(s.rep, {});
  }
});

test("afterMixedAnswer (C-N1, B2): Merker ab der ersten Antwort; falsch in Grundlagen/Stoff → Kasten, in „Wiederholen“ nicht", () => {
  for (const kind of ["grundlagen", "stoff", "wiederholen"]) {
    // richtig: nur der Merker
    const s = fresh();
    afterMixedAnswer(s, PACKS, kind, { id: N5, ok: true }, T);
    assert.deepEqual([s.geuebt, s.rep], [{ [N5]: T }, {}], kind);
    // falsch: Merker, dazu in Grundlagen und Stoff Fach 1
    const f = fresh();
    afterMixedAnswer(f, PACKS, kind, { id: N5, ok: false }, T);
    assert.deepEqual(f.geuebt, { [N5]: T });
    assert.deepEqual(f.rep, kind === "wiederholen" ? {} : { [N5]: { fach: 1, faellig: addDays(T, 1), zuletzt: T } }, kind);
    // weitere Antworten (auch richtige) am nächsten Tag ändern den Eintrag nicht, der Merker nimmt den Tag
    const vorher = JSON.stringify(f.rep);
    afterMixedAnswer(f, PACKS, kind, { id: N5, ok: false }, addDays(T, 1));
    afterMixedAnswer(f, PACKS, kind, { id: N5, ok: true }, addDays(T, 1));
    assert.equal(JSON.stringify(f.rep), vorher);
    assert.deepEqual(f.geuebt, { [N5]: addDays(T, 1) });
  }
  // ohne Antwort oder ohne ID: nichts
  const s = fresh();
  afterMixedAnswer(s, PACKS, "stoff", null, T);
  afterMixedAnswer(s, PACKS, "stoff", { ok: false }, T);
  assert.equal("geuebt" in s, false); assert.deepEqual(s.rep, {});
});

test("„Grundlagen wiederholen“ (B2) über Tage: nach Fehlern zu einer nie gespielten Voraussetzung kommt die Empfehlung über „fällig“ wieder", () => {
  // dreiklang-2 braucht intervall-4 (gespielt, 9) und noten-15 (nie gespielt) – der Fall aus der Nachprüfung
  const neu = () => { const s = fresh(); played(s, "intervall-4", 9); return s; };
  const offer = (s, day) => basicsOffer(s, PACKS, "dreiklang-2", day);
  // Ablauf wie in practice.js: je Antwort afterMixedAnswer, am Ende afterBasics und afterBasicsLevels
  const grundlagen = (s, per, day) => {
    for (const e of per) for (let i = 0; i < e.n; i++) afterMixedAnswer(s, PACKS, "grundlagen", { id: e.id, ok: i < e.ok }, day);
    const ok = per.reduce((a, e) => a + e.ok, 0), n = per.reduce((a, e) => a + e.n, 0);
    afterBasics(s, "dreiklang-2", ok, n, day);
    return afterBasicsLevels(s, PACKS, per, day);
  };
  assert.deepEqual(offer(neu(), T).reason, { kind: "nie", id: "noten-15" });
  // 3 von 6 (noten-15 0 von 3) und 5 von 6 (noten-15 2 von 3, Merker der Zielstufe gesetzt)
  for (const per of [[{ id: "intervall-4", n: 3, ok: 3 }, { id: "noten-15", n: 3, ok: 0 }], [{ id: "intervall-4", n: 3, ok: 3 }, { id: "noten-15", n: 3, ok: 2 }]]) {
    const s = neu();
    const out = grundlagen(s, per, T);
    assert.deepEqual(out, [], "kein Urteil, kein neuer Text");
    assert.deepEqual(s.rep["noten-15"], { fach: 1, faellig: addDays(T, 1), zuletzt: T });
    assert.equal(offer(s, T).recommend, false, "heute nicht (geübt, noch nicht fällig)");
    for (const d of [1, 2, 7, 30, 120]) assert.deepEqual(offer(s, addDays(T, d)).reason, { kind: "faellig", id: "noten-15" }, `Tag +${d}`);
    // „Wiederholen“ am Tag +1 bestanden → Fach 2, Empfehlung weg, bis die Stufe wieder fällig ist
    applyReview(s, [{ id: "noten-15", n: 4, ok: 4 }], addDays(T, 1));
    assert.equal(s.rep["noten-15"].fach, 2);
    assert.equal(offer(s, addDays(T, 2)).recommend, false);
    assert.deepEqual(offer(s, addDays(T, 4)).reason, { kind: "faellig", id: "noten-15" });
  }
  // dasselbe nach einer Stoff-Runde mit Fehler und nach einer abgebrochenen Runde (nur eine falsche Antwort)
  {
    const s = neu();
    afterMixedAnswer(s, PACKS, "stoff", { id: "noten-15", ok: false }, T);
    afterStoffLevels(s, PACKS, [{ id: "noten-15", n: 4, ok: 3 }], T);
    assert.deepEqual(offer(s, addDays(T, 1)).reason, { kind: "faellig", id: "noten-15" });
    const a = neu();
    afterMixedAnswer(a, PACKS, "grundlagen", { id: "noten-15", ok: false }, T);
    assert.equal(offer(a, T).recommend, false);
    assert.deepEqual(offer(a, addDays(T, 1)).reason, { kind: "faellig", id: "noten-15" });
  }
  // alles richtig in der Grundlagen-Runde: kein Kasten (wie bisher), Empfehlung weg (gezeigtes Können, basicsOk)
  {
    const s = neu();
    grundlagen(s, [{ id: "intervall-4", n: 3, ok: 3 }, { id: "noten-15", n: 3, ok: 3 }], T);
    assert.deepEqual(s.rep, {});
    for (const d of [0, 1, 30]) assert.equal(offer(s, addDays(T, d)).recommend, false);
  }
});

// Welle 16, Nachtrag B1: Die Sonderregel „Schritt ohne Grundlage in einer Stufe ohne Hilfen, davor eine Stufe mit
// Hilfen → jene Stufe mit Hilfen (helps: true)“ bleibt, auch wenn keine echte Stufe sie mehr braucht (Probe-Paket)
test("gapsOf: Schritt ohne Grundlage → Stufe mit Hilfen davor (Probe-Paket, Welle 16)", () => {
  const H = { helps: ["klaviatur"] };
  const probe = { id: "probe", levels: [
    { id: "probe-1", no: 1 },
    { id: "probe-2", no: 2, ...H },
    { id: "probe-3", no: 3, needs: ["probe-1"], stepNeeds: [["probe-1"], []] },
    { id: "probe-4", no: 4, ...H, needs: ["probe-1"], stepNeeds: [["probe-1"], []] },
  ] };
  const packs = [probe];
  const lv = (id) => probe.levels.find((l) => l.id === id);
  const S = [true, false], F = [false, true];
  const g = (id, list) => gapsOf(packs, lv(id), logOf(id, list));
  assert.deepEqual(g("probe-3", [S, S, S]), [{ need: "probe-2", count: 3, step: 1, helps: true }]);
  assert.deepEqual(g("probe-3", [F, F, F]), [{ need: "probe-1", count: 3, step: 0 }]);
  // die Stufe hat selbst Hilfen: kein Angebot für den Schritt ohne Grundlage
  assert.deepEqual(g("probe-4", [S, S, S]), []);
  // in den echten Paketen trifft die Regel seit Welle 16 keine Stufe mehr (bis dahin Intervalle 4)
  const echt = PACKS.flatMap((p) => p.levels.map((l, i) => ({ l, before: p.levels[i - 1] })))
    .filter(({ l, before }) => inBox(l) && before && !inBox(before) && (l.stepNeeds || []).some((x) => x.length === 0))
    .map(({ l }) => l.id);
  assert.deepEqual(echt, []);
});

/* ---------- Welle 15 E: Vorschlag der Lehrkraft (PLAN Welle 15 E, Abschnitte 2 und 3.3; Z1–Z4, Z6, Z11) ---------- */

import { readdirSync as w15eReaddir, readFileSync as w15eRead, statSync as w15eStat } from "node:fs";
import { stoffLkOf, stoffLkGleich, stoffLkHolen, uebernimmKlasse, klasseStoffNote, STOFF_NOTE_NEU, STOFF_NOTE_ERSETZT,
  STOFF_NOTE_ENTFAELLT, isHearLevel as hearLv } from "../src/repeat.js";
import { parseLink, buildLink, stoffVon, JAHRGAENGE } from "../src/klasse.js";
import { clearKlasse, recordRound, recordMixedRound, unlockedBy } from "../src/store.js";
import { backupText, readBackup, mergeImport } from "../src/sicherung.js";
import { stoffToggle, stoffDone } from "../src/views/practice.js";

const LK_BASE = "https://sandrastoerkel.github.io/notenlernapp/";
const WAEHL = boxIds(PACKS);
// Vorschläge A und B (mit Stufen, die ohne Fortschritt gesperrt sind, und mit Rate- und Hörstufen)
const LK_A = ["noten-3", "noten-15", "schritte-3", "intervall-4", "dreiklang-2", "dreiklang-16", "hoeren-10"];
const LK_B = ["notenwerte-3", "intervall-2", "tonleitern-10", "dreiklang-4", "hoeren-2"];
// Prüfung AP 1, B1: C ist so groß wie A, eine Stufe anders (noten-15 → noten-12)
const LK_C = LK_A.map((id) => (id === "noten-15" ? "noten-12" : id));
// Vorschlag mit einer getauschten Stufe (gleich groß, anders): die erste vorgeschlagene Stufe gegen eine nicht
// vorgeschlagene Stufe ohne Hilfen (nach Zufall r)
const getauscht = (ids, r) => {
  const frei = boxIds(PACKS).filter((id) => !ids.includes(id));
  return [...ids.slice(1), frei[Math.floor(r * frei.length)]];
};
const jsonEq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sameSet = (a, b) => a.length === b.length && new Set([...a, ...b]).size === new Set(a).size;
// Link über den echten Weg (buildLink → parseLink)
const lkLink = (jahrgang, zweig, stoff) => {
  const k = { jahrgang, zweig, dran: dranFor(jahrgang, zweig), ...(stoff && stoff.length ? { stoff } : {}) };
  const out = parseLink(buildLink(LK_BASE, k, PACKS), PACKS);
  assert.ok(out, JSON.stringify(k));
  return out;
};
const offenIds = (s) => new Set(PACKS.flatMap((p) => p.levels.filter((l) => isUnlocked(s, p, l.id)).map((l) => l.id)));
const offenListe = (s) => PACKS.flatMap((p) => p.levels.map((l) => isUnlocked(s, p, l.id)));

test("Welle 15 E: stoffLkOf liest klasse.stoff bereinigt wie stoffOf (nur Stufen ohne Hilfen, Paketreihenfolge); liest nur", () => {
  assert.deepEqual(stoffLkOf(fresh(), PACKS), []);
  assert.deepEqual(stoffLkOf(null, PACKS), []);
  assert.deepEqual(stoffLkOf({ ...fresh(), klasse: { jahrgang: 7, zweig: null, dran: {} } }, PACKS), []);
  for (const stoff of ["noten-3", 5, {}, [null], ["noten-1"], ["tonleitern-12"]]) {
    assert.deepEqual(stoffLkOf({ ...fresh(), klasse: { jahrgang: 7, zweig: null, dran: {}, stoff } }, PACKS), [], JSON.stringify(stoff));
  }
  const s = { ...fresh(), klasse: { jahrgang: 7, zweig: null, dran: {}, stoff: ["dreiklang-16", "noten-1", "x", "noten-3", "noten-3", "tonleitern-12"] } };
  const vorher = JSON.stringify(s);
  assert.deepEqual(stoffLkOf(s, PACKS), ["noten-3", "dreiklang-16"]);
  assert.equal(JSON.stringify(s), vorher);
  // gesperrte Stufen gehören dazu (dreiklang-16 ist ohne Fortschritt zu)
  assert.equal(isUnlocked(s, PACKS.find((p) => p.id === "dreiklang"), "dreiklang-16"), false);
  // state.stoff zählt nicht als Vorschlag
  assert.deepEqual(stoffLkOf({ ...fresh(), stoff: ["noten-3"] }, PACKS), []);
});

test("Welle 15 E: stoffLkGleich – nur mit Vorschlag, gleiche Menge wie stoffOf (bereinigt)", () => {
  const k = lkLink(7, null, LK_A);
  const s = setKlasse(fresh(), k);
  assert.equal(stoffLkGleich(fresh(), PACKS), false, "ohne Vorschlag und ohne Auswahl: nicht gleich");
  assert.equal(stoffLkGleich(s, PACKS), false, "Vorschlag, keine Auswahl");
  setStoff(s, PACKS, [...LK_A].reverse());
  assert.equal(stoffLkGleich(s, PACKS), true);
  setStoff(s, PACKS, LK_A.slice(1));
  assert.equal(stoffLkGleich(s, PACKS), false, "Teilmenge");
  setStoff(s, PACKS, [...LK_A, "noten-5"]);
  assert.equal(stoffLkGleich(s, PACKS), false, "Obermenge");
  // eine nicht mehr vorhandene ID im Vorschlag zählt nicht (bereinigt)
  const t = { ...fresh(), klasse: { ...k, stoff: [...LK_A, "tonleitern-12"] }, stoff: [...LK_A] };
  assert.equal(stoffLkGleich(t, PACKS), true);
  // gleiche Länge, andere Stufen
  const u = { ...fresh(), klasse: { ...k, stoff: ["noten-3"] }, stoff: ["noten-5"] };
  assert.equal(stoffLkGleich(u, PACKS), false);
});

test("Welle 15 E, Z3: stoffLkHolen aus allen fünf Ausgangslagen → stoffOf = stoffLkOf (auch gesperrte); ohne Vorschlag ändert es nichts", () => {
  const k = lkLink(5, null, LK_A);
  const lagen = { leer: undefined, eigene: ["notenwerte-5", "intervall-2"], obermenge: [...LK_A, "noten-5"],
    teilmenge: LK_A.slice(0, 2), gesperrt: ["dreiklang-14", "noten-3"] };
  for (const [name, stoff] of Object.entries(lagen)) {
    const s = setKlasse(fresh(), k);
    if (stoff) s.stoff = [...stoff];
    if (name === "gesperrt") assert.equal(isUnlocked(s, PACKS.find((p) => p.id === "dreiklang"), "dreiklang-14"), false);
    const vorher = { ...s, stoff: undefined };
    const r = stoffLkHolen(s, PACKS);
    assert.deepEqual(stoffOf(s, PACKS), stoffLkOf(s, PACKS), name);
    assert.deepEqual(r, stoffLkOf(s, PACKS), name);
    assert.deepEqual(s.stoff, WAEHL.filter((id) => LK_A.includes(id)), name);
    // sonst bleibt alles
    assert.deepEqual({ ...s, stoff: undefined }, vorher, name);
  }
  for (const stoff of [undefined, ["noten-5"]]) {
    const s = setKlasse(fresh(), lkLink(5, null, null));
    if (stoff) s.stoff = stoff;
    const vorher = JSON.stringify(s);
    assert.deepEqual(stoffLkHolen(s, PACKS), stoff || []);
    assert.equal(JSON.stringify(s), vorher);
  }
});

test("Welle 15 E, Z4: uebernimmKlasse – Tabelle bisher × neu × Auswahl; ersetzt nur bei neuem oder anderem Vorschlag", () => {
  const vorschlaege = { kein: null, A: LK_A, B: LK_B, C: LK_C };
  const auswahlen = { leer: undefined, gleichA: [...LK_A], eigene: ["notenwerte-5", "noten-10"] };
  let n = 0;
  for (const [bn, bisher] of Object.entries(vorschlaege)) for (const [nn, neu] of Object.entries(vorschlaege)) for (const [an, auswahl] of Object.entries(auswahlen)) {
    for (const jahrgangNeu of [7, 9]) {
      const tag = `bisher ${bn}, neu ${nn}, Auswahl ${an}, Jahrgang ${jahrgangNeu}`;
      const s = setKlasse(fresh(), lkLink(7, null, bisher));
      if (auswahl) s.stoff = [...auswahl];
      const vor = stoffOf(s, PACKS);
      const k = lkLink(jahrgangNeu, null, neu);
      const note = klasseStoffNote(s, PACKS, k);
      const r = uebernimmKlasse(s, PACKS, k);
      const soll = !!neu && bn !== nn;
      assert.deepEqual(r, { ersetzt: soll }, tag);
      assert.deepEqual(stoffOf(s, PACKS), soll ? WAEHL.filter((id) => neu.includes(id)) : vor, tag);
      // die Einstellung ist die neue (samt Vorschlag bzw. ohne)
      assert.deepEqual(s.klasse, k, tag);
      // Dialog sagt dasselbe: Zusatz „angehakt“ genau dann, wenn ersetzt wird; „wird ersetzt“ nur mit anderer eigener Auswahl
      assert.equal(note.startsWith(STOFF_NOTE_NEU), soll, tag);
      assert.equal(note.includes(STOFF_NOTE_ERSETZT), soll && vor.length > 0 && !sameSet(vor, WAEHL.filter((id) => neu.includes(id))), tag);
      assert.equal(note === STOFF_NOTE_ENTFAELLT, !!bisher && !neu, tag);
      if (!soll && !(bisher && !neu)) assert.equal(note, "", tag);
      n++;
    }
  }
  // geändert nach der Prüfung AP 1 (B1): vierter Vorschlag C (vorher 3 × 3 × 3 × 2)
  assert.equal(LK_C.length, LK_A.length);
  assert.equal(n, 4 * 4 * 3 * 2);
  // #klasse=keine: nimmt den Vorschlag mit dem Jahrgang, die Auswahl bleibt
  for (const auswahl of [undefined, ["noten-5"], [...LK_A]]) {
    const s = setKlasse(fresh(), lkLink(7, null, LK_A));
    if (auswahl) s.stoff = [...auswahl];
    assert.equal(klasseStoffNote(s, PACKS, { keine: true }), STOFF_NOTE_ENTFAELLT);
    assert.deepEqual(uebernimmKlasse(s, PACKS, { keine: true }), { ersetzt: false });
    assert.equal(s.klasse, null);
    assert.deepEqual(s.stoff, auswahl);
    assert.equal(klasseStoffNote(s, PACKS, { keine: true }), "", "ohne Vorschlag kein Zusatz");
  }
  // unbrauchbare Einstellung: wirft, nichts geschrieben
  for (const k of [null, { jahrgang: 4, zweig: null, dran: {} }, { jahrgang: 7, zweig: null, dran: {}, stoff: ["<b>"] }, { jahrgang: 7, zweig: null, dran: {}, stoff: [] },
    { jahrgang: 4, zweig: null, dran: {}, stoff: [...LK_A] }, { jahrgang: 7, zweig: null, dran: { noten: -1 }, stoff: [...LK_A] }]) {
    const s = setKlasse(fresh(), lkLink(7, null, LK_B));
    s.stoff = ["noten-5"];
    const vorher = JSON.stringify(s);
    assert.throws(() => uebernimmKlasse(s, PACKS, k), JSON.stringify(k));
    assert.equal(JSON.stringify(s), vorher);
  }
  assert.equal(klasseStoffNote(fresh(), PACKS, null), "");
});

test("Welle 15 E, Z4/C3: Vergleich „anderer Vorschlag?“ roh über stoffVon – veraltete ID im bisherigen Vorschlag", () => {
  // bisher A plus eine ID, die es nicht mehr gibt (bereinigt = A); neu A → roh verschieden → wird angehakt
  const s = setKlasse(fresh(), { ...lkLink(7, null, null), stoff: [...LK_A, "tonleitern-12"] });
  s.stoff = ["noten-5"];
  assert.deepEqual(stoffLkOf(s, PACKS), WAEHL.filter((id) => LK_A.includes(id)));
  const k = lkLink(7, null, LK_A);
  assert.equal(klasseStoffNote(s, PACKS, k), `${STOFF_NOTE_NEU} ${STOFF_NOTE_ERSETZT}`);
  assert.deepEqual(uebernimmKlasse(s, PACKS, k), { ersetzt: true });
  assert.deepEqual(stoffOf(s, PACKS), stoffLkOf(s, PACKS));
  assert.deepEqual(s.klasse.stoff, k.stoff);
  // derselbe Vorschlag in anderer Reihenfolge: roh dieselbe Menge → nichts
  const t = setKlasse(fresh(), lkLink(7, null, LK_A));
  t.stoff = ["noten-5"];
  assert.deepEqual(uebernimmKlasse(t, PACKS, { ...lkLink(9, "mug", null), stoff: [...LK_A].reverse() }), { ersetzt: false });
  assert.deepEqual(t.stoff, ["noten-5"]);
});

test("Welle 15 E: Vorschlag ohne eine vorhandene Stufe (nur veraltete IDs) – nichts wird angehakt, die Auswahl bleibt", () => {
  // über parseLink nicht erreichbar, aber eine Einstellung dieser Form nimmt setKlasse an (Form „paket-n“)
  for (const auswahl of [undefined, ["noten-5"]]) {
    const s = fresh();
    if (auswahl) s.stoff = [...auswahl];
    const k = { ...lkLink(7, null, null), stoff: ["tonleitern-12", "akkorde-3"] };
    assert.equal(klasseStoffNote(s, PACKS, k), "");
    assert.deepEqual(uebernimmKlasse(s, PACKS, k), { ersetzt: false });
    assert.deepEqual(s.stoff, auswahl);
    assert.deepEqual(s.klasse.stoff, ["tonleitern-12", "akkorde-3"]);
    assert.deepEqual(stoffLkOf(s, PACKS), []);
  }
});

test("Welle 15 E: klasseStoffNote – Wortlaut K6 und „wird ersetzt“ nur mit eigener, anderer Auswahl", () => {
  assert.equal(STOFF_NOTE_NEU, "Bei „Wiederholen nach Stoff“ sind dann die Stufen angehakt, die deine Lehrkraft vorschlägt. Du kannst die Auswahl jederzeit ändern.");
  assert.equal(STOFF_NOTE_ERSETZT, "Deine bisherige Auswahl dort wird ersetzt.");
  assert.equal(STOFF_NOTE_ENTFAELLT, "Der Vorschlag deiner Lehrkraft zum Wiederholen entfällt. Deine Auswahl bleibt.");
  const k = lkLink(7, null, LK_A);
  assert.equal(klasseStoffNote(fresh(), PACKS, k), STOFF_NOTE_NEU);
  assert.equal(klasseStoffNote({ ...fresh(), stoff: [...LK_A] }, PACKS, k), STOFF_NOTE_NEU, "Auswahl = Vorschlag: nichts wird ersetzt");
  assert.equal(klasseStoffNote({ ...fresh(), stoff: ["noten-1"] }, PACKS, k), STOFF_NOTE_NEU, "Müll in der Auswahl zählt nicht");
  assert.equal(klasseStoffNote({ ...fresh(), stoff: ["noten-5"] }, PACKS, k), `${STOFF_NOTE_NEU} ${STOFF_NOTE_ERSETZT}`);
  assert.equal(klasseStoffNote({ ...fresh(), stoff: LK_A.slice(1) }, PACKS, k), `${STOFF_NOTE_NEU} ${STOFF_NOTE_ERSETZT}`);
  // Prüfung AP 1, B1: eigene Auswahl gleich groß wie der neue Vorschlag, aber anders → „wird ersetzt“
  assert.equal(klasseStoffNote({ ...fresh(), stoff: [...LK_C] }, PACKS, k), `${STOFF_NOTE_NEU} ${STOFF_NOTE_ERSETZT}`);
  // bisheriger Vorschlag gleich groß, aber anders → neuer Vorschlag (angehakt); Auswahl = alter Vorschlag → ersetzt
  const alt = setKlasse(fresh(), lkLink(7, null, LK_C));
  alt.stoff = [...LK_C];
  assert.equal(klasseStoffNote(alt, PACKS, k), `${STOFF_NOTE_NEU} ${STOFF_NOTE_ERSETZT}`);
  assert.deepEqual(uebernimmKlasse(alt, PACKS, k), { ersetzt: true });
  assert.deepEqual(stoffOf(alt, PACKS), WAEHL.filter((id) => LK_A.includes(id)));
  assert.equal(klasseStoffNote(fresh(), PACKS, lkLink(7, null, null)), "");
  assert.equal(klasseStoffNote(fresh(), PACKS, { keine: true }), "");
  // liest nur
  const s = { ...fresh(), stoff: ["noten-5"] };
  const vorher = JSON.stringify(s);
  klasseStoffNote(s, PACKS, k);
  assert.equal(JSON.stringify(s), vorher);
});

test("Welle 15 E, Z2 (Quelltext): klasse.stoff wird nur in store.setKlasse geschrieben", () => {
  const dateien = [];
  const lauf = (dir) => {
    for (const f of w15eReaddir(dir)) {
      const p = `${dir}/${f}`;
      if (w15eStat(p).isDirectory()) lauf(p);
      else if (p.endsWith(".js")) dateien.push(p);
    }
  };
  lauf(new URL("../src", import.meta.url).pathname);
  assert.ok(dateien.length > 20);
  const SCHREIBEN = [/klasse\s*\??\.\s*stoff\s*(=(?!=)|\.\s*(push|splice|pop|shift|unshift|sort|reverse|fill|copyWithin)\b|\.length\s*=)/,
    /klasse\s*\[\s*["'`]stoff["'`]\s*\]\s*=(?!=)/, /delete\s+[\w.]*klasse\s*\.\s*stoff/];
  for (const d of dateien) {
    const src = w15eRead(d, "utf8");
    for (const re of SCHREIBEN) assert.ok(!re.test(src), `${d}: ${re}`);
  }
  // in store.js steht ein Feld „stoff:“ (Objekt-Literal) nur in setKlasse; die Umstellungen kopieren klasse mit „...“
  const store = w15eRead(new URL("../src/store.js", import.meta.url), "utf8")
    .split("\n").map((z) => (z.trim().startsWith("//") ? "" : z)).join("\n");
  const von = store.indexOf("export function setKlasse"), bis = store.indexOf("export function clearKlasse");
  const stellen = [...store.matchAll(/\bstoff\s*:/g)].map((m) => m.index);
  assert.ok(stellen.length >= 1);
  for (const i of stellen) assert.ok(i > von && i < bis, `stoff: außerhalb von setKlasse bei Zeichen ${i}`);
  assert.match(store.slice(von, bis), /s\.klasse = \{[^;]*stoff: \[\.\.\.stoff\]/);
});

/* Folgen-Test (Z1, Z2, Z3, Z4, Z6, Z11; PLAN Welle 15 E, Abschnitt 2): zwei Läufe mit denselben Aktionen, Lauf A mit
Vorschlägen in den Links, Lauf B mit denselben Links ohne Vorschlag. Startstände aus fresh() × Jahrgang × Fortschritt. */
const LK_HEUTE = "2026-12-13";
const LK_NOW = new Date("2026-12-13T10:00:00Z");
const rndOf = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const KLASSEN_START = { ohne: null, j5: [5, null], j7: [7, null], j7mug: [7, "mug"] };
function startStand(klasse, fortschritt) {
  const s = fresh();
  if (klasse) setKlasse(s, lkLink(klasse[0], klasse[1], null));
  if (fortschritt === "teil") {
    for (const p of PACKS) p.levels.slice(0, Math.ceil(p.levels.length / 3)).forEach((l) => recordRound(s, l.id, 8, LK_NOW));
  }
  if (fortschritt === "alle") s.unlockAll = true;
  return s;
}
// Zweiter Stand für mergeImport: mit und ohne Jahrgang (mit Vorschlag), eigener Auswahl und Fortschritt
const ZWEITE = (() => {
  const a = fresh(); recordRound(a, "noten-1", 9, LK_NOW); recordRound(a, "intervall-1", 10, LK_NOW);
  setKlasse(a, lkLink(6, null, LK_B)); a.stoff = ["notenwerte-5", "noten-3"];
  const b = fresh(); recordRound(b, "noten-2", 8, LK_NOW); b.stoff = ["dreiklang-16"];
  return [a, b];
})();

// Z11: jede angehakte offene Stufe steht nach höchstens ⌈n / MAX_STUFEN⌉ Runden (mit zwei und mehr Ratestufen ⌈n / 2⌉,
// siehe PLAN Welle 15 E „Umgesetzt AP 1“, Abweichung vom Wortlaut Z11) mit fortgeschriebenem done einmal im
// Plan; eine gesperrte nie (Ausnahme: Hörstufen ohne Ton, solange andere Stufen da sind)
function pruefeZ11(s, tag) {
  for (const muted of [false, true]) {
    const t = { ...s, muted };
    const offen = offenIds(t);
    const gewaehlt = stoffOf(t, PACKS);
    let erwartet = gewaehlt.filter((id) => offen.has(id));
    if (muted) {
      const ohneHoer = erwartet.filter((id) => !hearLv(level(id)));
      if (ohneHoer.length) erwartet = ohneHoer;
    }
    // Grenze: ⌈n / MAX_STUFEN⌉ Runden, solange höchstens eine Ratestufe dabei ist. Mit zwei und mehr Ratestufen nimmt
    // eine Runde nach der Ratestufen-Regel (shareOut, Welle 15 C) nur zwei Stufen; dann gilt ⌈n / 2⌉ (Abweichung vom
    // Wortlaut des Plans Z11, gemeldet in PLAN „Umgesetzt AP 1“; die Zusage K3/T4 „kommt in die Runde“ bleibt wahr).
    const raten = erwartet.filter((id) => level(id).guess === true).length;
    const runden = Math.ceil(erwartet.length / (raten <= 1 ? MAX_STUFEN : 2));
    let done = [];
    const gesehen = new Set();
    for (let i = 0; i < runden; i++) {
      const plan = stoffPlan(t, PACKS, LK_HEUTE, {}, { done });
      for (const e of plan) {
        assert.ok(offen.has(e.id), `${tag}: gesperrte Stufe ${e.id} im Plan`);
        gesehen.add(e.id);
      }
      done = stoffDone(done, plan);
    }
    const fehlt = erwartet.filter((id) => !gesehen.has(id));
    assert.deepEqual(fehlt, [], `${tag}, muted ${muted}: nach ${runden} Runden nicht im Plan`);
  }
}

function folgenLauf(startA, seed, schritte) {
  const rnd = rndOf(seed);
  const pick = (list) => list[Math.floor(rnd() * list.length)];
  let A = JSON.parse(JSON.stringify(startA));
  let B = JSON.parse(JSON.stringify(startA));
  const zaehler = {};
  for (let i = 0; i < schritte; i++) {
    const r = rnd();
    const art = r < 0.3 ? "haken" : r < 0.38 ? "alle" : r < 0.42 ? "jahrgangVorschlag" : r < 0.5 ? "holen" : r < 0.56 ? "linkA"
      : r < 0.62 ? "linkB" : r < 0.66 ? "linkOhne" : r < 0.7 ? "linkGleich" : r < 0.73 ? "nicht" : r < 0.76 ? "keine"
        : r < 0.79 ? "reset" : r < 0.83 ? "sicherung" : r < 0.86 ? "merge" : r < 0.9 ? "runde" : r < 0.94 ? "linkGetauscht"
          : r < 0.98 ? "stoffRunde" : "unlockAll";
    zaehler[art] = (zaehler[art] || 0) + 1;
    const tag = `Seed ${seed}, Schritt ${i}, ${art}`;
    const vorA = JSON.parse(JSON.stringify(A));
    const offenVorA = offenIds(A);
    const jahrgang = pick(JAHRGAENGE), zweig = rnd() < 0.3 ? "mug" : null;
    let toggleOp = null;
    let tauschR = null;
    // Aktion auf beide Läufe (Links in B ohne Vorschlag)
    const tu = (s, lauf) => {
      switch (art) {
        case "haken": case "alle": {
          if (!toggleOp) toggleOp = art === "haken" ? { id: pick(WAEHL), on: rnd() < 0.6 } : { pack: pick(PACKS).id, on: rnd() < 0.6 };
          setStoff(s, PACKS, stoffToggle(s, PACKS, stoffOf(s, PACKS), toggleOp));
          return s;
        }
        case "jahrgangVorschlag": setStoff(s, PACKS, stoffSuggest(s, PACKS)); return s;
        case "holen": stoffLkHolen(s, PACKS); return s;
        case "linkA": case "linkB": case "linkOhne": case "linkGleich": case "linkGetauscht": {
          if (tauschR === null) tauschR = rnd();
          const bisher = stoffVon(vorA.klasse).length ? stoffVon(vorA.klasse) : LK_A;
          const vorschlag = art === "linkA" ? LK_A : art === "linkB" ? LK_B : art === "linkOhne" ? null
            : art === "linkGetauscht" ? getauscht(bisher, tauschR) : bisher;
          uebernimmKlasse(s, PACKS, lkLink(jahrgang, zweig, lauf === "A" ? vorschlag : null));
          return s;
        }
        case "nicht": parseLink(buildLink(LK_BASE, { jahrgang, zweig, dran: dranFor(jahrgang, zweig), stoff: LK_B }, PACKS), PACKS); return s;
        case "keine": uebernimmKlasse(s, PACKS, parseLink("#klasse=keine", PACKS)); return s;
        case "reset": return reset(s);
        case "sicherung": {
          const r = readBackup(backupText(s, LK_NOW), WAEHL, LK_NOW);
          assert.equal(r.ok, true, tag);
          assert.deepEqual(r.stand, s, `${tag}: Z9 Rundlauf`);
          return r.stand;
        }
        case "merge": return mergeImport(s, JSON.parse(JSON.stringify(ZWEITE[i % 2])));
        case "runde": {
          const offen = PACKS.flatMap((p) => p.levels.filter((l) => isUnlocked(s, p, l.id)));
          recordRound(s, offen[Math.floor((i * 7919) % offen.length)].id, 8 + (i % 3), LK_NOW);
          return s;
        }
        case "stoffRunde": {
          // „Dieses Paket wiederholen“: ids hängt nicht von der Auswahl ab (beide Läufe spielen dieselbe Runde)
          const p = PACKS[i % PACKS.length];
          const plan = stoffPlan(s, PACKS, LK_HEUTE, {}, { ids: p.levels.filter(inBox).map((l) => l.id) });
          afterStoffLevels(s, PACKS, plan.map((e) => ({ id: e.id, n: e.n, ok: e.n - (i % 2) })), LK_HEUTE);
          recordMixedRound(s, "stoff", 9, 10, LK_NOW);
          return s;
        }
        // Demo-Freischaltung an und wieder aus (geändert nach Prüfung AP 3, B1: vorher nur „an“; der Schalter geht in der
        // App in beide Richtungen, home.js)
        case "unlockAll": s.unlockAll = !s.unlockAll; return s;
      }
      throw new Error(art);
    };
    A = tu(A, "A");
    B = tu(B, "B");

    // Z1: der Vorschlag öffnet und sperrt nichts
    assert.deepEqual(offenListe(A), offenListe(B), `${tag}: Z1 isUnlocked`);
    assert.deepEqual(sections(A, PACKS), sections(B, PACKS), `${tag}: Z1 sections`);
    assert.ok(jsonEq(A.levels, B.levels) && jsonEq(A.rep, B.rep) && jsonEq(A.klasseOffen, B.klasseOffen), `${tag}: Z1 levels/rep/klasseOffen`);
    const ohneStoff = (k) => (k ? (({ stoff, ...rest }) => rest)(k) : k);
    assert.deepEqual(ohneStoff(A.klasse), ohneStoff(B.klasse), `${tag}: Z1 klasse`);
    // Z6 und Leitsatz: keine Aktion außer reset schließt eine offene Stufe
    const offenA = offenIds(A);
    // geändert (Prüfung AP 3, B1): ausgenommen ist auch das Aufheben der Demo-Freischaltung – das schließt gewollt, was nur
    // die Demo geöffnet hat (wie bisher in der App, unabhängig vom Vorschlag; Z1 vergleicht A und B weiter nach jedem Schritt)
    if (!["reset", "merge"].includes(art) && !(art === "unlockAll" && !A.unlockAll)) for (const id of offenVorA) assert.ok(offenA.has(id), `${tag}: ${id} geschlossen`);

    const link = ["linkA", "linkB", "linkOhne", "linkGleich", "linkGetauscht", "keine"].includes(art);
    // Z2: klasse.stoff ändert sich nur über einen Link (bei merge bleibt der Vorschlag des Geräts, wenn es einen Jahrgang hat)
    if (!link && !(art === "merge" && !vorA.klasse)) assert.deepEqual(A.klasse && A.klasse.stoff, vorA.klasse && vorA.klasse.stoff, `${tag}: Z2`);
    if (art === "haken" || art === "alle") {
      const soll = stoffToggle(vorA, PACKS, stoffOf(vorA, PACKS), toggleOp);
      const ohne = { ...JSON.parse(JSON.stringify(vorA)), klasse: ohneStoff(vorA.klasse) };
      setStoff(ohne, PACKS, stoffToggle(ohne, PACKS, stoffOf(ohne, PACKS), toggleOp));
      assert.deepEqual(stoffOf(A, PACKS), WAEHL.filter((id) => soll.includes(id)), `${tag}: Z2 Häkchen`);
      assert.deepEqual(stoffOf(A, PACKS), stoffOf(ohne, PACKS), `${tag}: Z2 wie ohne Vorschlag`);
    }
    // Z3: zurückholen
    if (art === "holen") {
      if (stoffLkOf(vorA, PACKS).length) assert.deepEqual(stoffOf(A, PACKS), stoffLkOf(A, PACKS), `${tag}: Z3`);
      else assert.deepEqual(A, vorA, `${tag}: Z3 ohne Vorschlag`);
    }
    // Z4: übernehmen
    if (art === "nicht") assert.deepEqual(A, vorA, `${tag}: Z4 nicht übernehmen`);
    if (art === "linkGetauscht" && stoffVon(vorA.klasse).length) {
      // gleich groß, eine Stufe anders: ein anderer Vorschlag – wird angehakt
      assert.equal(stoffVon(A.klasse).length, stoffVon(vorA.klasse).length, tag);
      assert.deepEqual(stoffOf(A, PACKS), stoffLkOf(A, PACKS), `${tag}: Z4 getauscht`);
    }
    if (["linkA", "linkB", "linkOhne", "linkGleich", "linkGetauscht"].includes(art)) {
      const neu = stoffVon(A.klasse);
      const anders = neu.length > 0 && !sameSet(neu, stoffVon(vorA.klasse));
      assert.deepEqual(stoffOf(A, PACKS), anders ? stoffLkOf(A, PACKS) : stoffOf(vorA, PACKS), `${tag}: Z4`);
      // ohne Vorschlag und derselbe Vorschlag (mit anderem Jahrgang) lassen die Auswahl, wie sie ist
      if (art === "linkOhne" || (art === "linkGleich" && stoffVon(vorA.klasse).length)) assert.deepEqual(A.stoff, vorA.stoff, `${tag}: Z4 bleibt`);
    }
    // Z6: entfernen
    if (art === "keine") {
      assert.deepEqual(stoffLkOf(A, PACKS), [], `${tag}: Z6`);
      assert.deepEqual(A.stoff, vorA.stoff, `${tag}: Z6 Auswahl`);
      assert.ok(jsonEq(A.levels, vorA.levels) && jsonEq(A.rep, vorA.rep), `${tag}: Z6 Fortschritt`);
    }
    // reset behält den Vorschlag (Teil von klasse)
    if (art === "reset") assert.deepEqual(A.klasse, vorA.klasse, `${tag}: reset`);
    // Z11 nach jedem Schritt
    pruefeZ11(A, tag);
  }
  return zaehler;
}

test("Welle 15 E, Folgen-Test Z1–Z4, Z6, Z11: 12 Startstände × 2000 Schritte, Lauf mit und ohne Vorschlag", () => {
  let n = 0;
  const alle = {};
  let seed = 150;
  for (const [kn, klasse] of Object.entries(KLASSEN_START)) for (const fortschritt of ["nichts", "teil", "alle"]) {
    const z = folgenLauf(startStand(klasse, fortschritt), seed++, 2000);
    for (const [k, v] of Object.entries(z)) alle[k] = (alle[k] || 0) + v;
    n++;
    assert.ok(kn);
  }
  assert.equal(n, 12);
  // jede Aktion kam oft vor
  for (const art of ["haken", "alle", "jahrgangVorschlag", "holen", "linkA", "linkB", "linkOhne", "linkGleich", "linkGetauscht", "nicht", "keine",
    "reset", "sicherung", "merge", "runde", "stoffRunde", "unlockAll"]) assert.ok((alle[art] || 0) >= 100, `${art}: ${alle[art]}`);
});
