// Vorführungen und Lerntafeln im Paket „Dreiklänge“ (src/packs/dreiklang-demo.js). Stand Schritt 2: Gerüst mit den
// endgültigen Namen und die Lerntafeln wie bisher; Schritt 5 baut die Bilderfolgen und die Tafeln aus und ergänzt hier
// die Tests. Eigene Datei seit der Prüfung von Schritt 2, damit Schritt 5 nicht in test/packs/dreiklang.test.js
// (Schritt 3) schreiben muss.
import { test } from "node:test";
import assert from "node:assert/strict";
import dreiklang from "../../src/packs/dreiklang.js";
import * as demos from "../../src/packs/dreiklang-demo.js";
import { SCHRITTE, ART } from "../../src/packs/dreiklang-kern.js";
import { fresh } from "../../src/store.js";
import { MAJOR_KEYS } from "../../src/music.js";
import { staffSvg } from "../../src/staff.js";

const L = Object.fromEntries(dreiklang.levels.map((l) => [l.no, l]));
const stateVz = (vz) => ({ ...fresh(), klasse: { jahrgang: 7, zweig: null, dran: { dreiklang: 14 }, ...(vz === 4 ? {} : { vz }) } });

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
