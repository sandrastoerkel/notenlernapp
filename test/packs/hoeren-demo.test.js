// Vorführungen und Lerntafeln des Pakets „Hören“ (Welle 14; Besitzer AP 5). Gerüst-Tests aus AP 3 (PLAN Welle 14,
// AP 3): endgültige Exportnamen, gültige Vorführungen für src/demo.js, Titel der Lerntafeln. AP 5 erweitert diese Datei.
import { test } from "node:test";
import assert from "node:assert/strict";
import { intervallDemo, durMollDemo, rhythmusDemo, boards, TAFELN } from "../../src/packs/hoeren-demo.js";
import { vorrat, SCHRITTE } from "../../src/packs/hoeren-kern.js";
import { demoHtml, toneSteps } from "../../src/demo.js";
import hoeren from "../../src/packs/hoeren.js";

const gueltig = (d, steps) => {
  assert.deepEqual(d.steps, steps);
  assert.ok(Array.isArray(d.frames) && d.frames.length >= 1 && d.frames.length <= 5);
  d.frames.forEach((f, i) => {
    assert.ok(Number.isInteger(f.step) && f.step >= 0 && f.step <= steps.length + 1);
    assert.equal(typeof f.body, "string");
    assert.equal(typeof demoHtml(d, i, false), "string");
    assert.ok(Array.isArray(toneSteps(f)));
  });
};

test("Gerüst: Vorführungen zu jeder Aufgabe der Stufen 3, 7, 9 sind gültig und lesen nur q.item", () => {
  for (const it of vorrat(7)) gueltig(intervallDemo(it), SCHRITTE.intervall);
  for (const it of vorrat(9)) gueltig(durMollDemo(it), SCHRITTE.dreiklang);
  for (const it of vorrat(3)) gueltig(rhythmusDemo(it), SCHRITTE.rhythmus);
  for (const no of [3, 7, 9]) {
    const l = hoeren.levels[no - 1], q = l.question(null, { notes: {} });
    assert.deepEqual(l.demo({ item: q.item }), l.demo(q), `Stufe ${no}: nur q.item`);
  }
});

test("Gerüst: Lerntafeln mit den Titeln aus Abschnitt 5, ohne Schlüssel, render liefert HTML", () => {
  assert.deepEqual([...TAFELN], ["Ganz- und Halbtonschritt hören", "Intervalle bis zur Quinte", "So hörst du ein Intervall", "Dur und Moll",
    "So hörst du Dur und Moll", "Grundschlag und Rhythmus", "So hörst du einen Rhythmus"]);
  const b = boards();
  assert.deepEqual(b.map((c) => c.title), [...TAFELN]);
  for (const c of b) { assert.equal(c.clef, undefined); assert.equal(typeof c.render({}), "string"); }
  assert.deepEqual(hoeren.learn.map((c) => c.title), [...TAFELN]);
});
