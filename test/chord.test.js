// Notensatz des Akkords (src/chord.js; Welle 13, Schritt 2: unverändert aus dem früheren Paket „Dreiklänge und
// Quintenzirkel“ hierher gezogen, die Tests ebenso)
import { test } from "node:test";
import assert from "node:assert/strict";
import { accClash, accTouchesLedger, placeAccidentals, keyAcc, chordSvg, placeLow } from "../src/chord.js";
import { N } from "../src/music.js";

const accXs = (svg) => [...svg.matchAll(/<text class="acc" x="([-\d.]+)" y="([-\d.]+)">(.)<\/text>/g)].map((m) => ({ x: +m[1], y: +m[2], ch: m[3] }));

test("keyAcc: Vorzeichnung je Buchstabe", () => {
  assert.equal(keyAcc("F", 1), 1);
  assert.equal(keyAcc("C", 1), 0);
  assert.equal(keyAcc("H", -1), -1);
  assert.equal(keyAcc("E", -2), -1);
  assert.equal(keyAcc("A", -2), 0);
  assert.equal(keyAcc("H", 7), 1);
  assert.equal(keyAcc("F", -7), -1);
  assert.equal(keyAcc("C", 0), 0);
});

test("placeLow: tiefster Ton zwischen Hilfslinie unten und Mittellinie", () => {
  assert.deepEqual(placeLow("C", 0, "treble"), N("C", 4));
  assert.deepEqual(placeLow("H", -1, "treble"), N("H", 4, -1));
  assert.deepEqual(placeLow("E", 0, "bass"), N("E", 2));
  assert.deepEqual(placeLow("D", 0, "bass"), N("D", 3));
});

test("chordSvg: ganze Noten, eine Reihe Hilfslinien", () => {
  const svg = chordSvg([N("C", 4), N("E", 4), N("G", 4)], "treble", 170);
  assert.equal((svg.match(/class="notehead open"/g) || []).length, 3);
  assert.equal((svg.match(/class="ledger"/g) || []).length, 1);
  assert.ok(!svg.includes('class="stem"'));
  // a'' c''' e''' über der Zeile: drei Hilfslinien, jede nur einmal
  const hi = chordSvg([N("A", 5), N("C", 6, 1), N("E", 6)], "treble", 170);
  assert.equal((hi.match(/class="ledger"/g) || []).length, 3);
  // Hilfslinie breiter als der ganze Kopf (1,71 LA): 1,12 LA je Seite
  assert.ok(svg.includes('x1="156.56" x2="183.44"'));
});

test("accClash: Abstände nach Verovio", () => {
  assert.deepEqual(accClash("sharp", "sharp", 2), { full: 0.16 });
  assert.equal(accClash("sharp", "sharp", 6), null);
  assert.deepEqual(accClash("flat", "flat", 4), { part: 0.41 });
  assert.equal(accClash("flat", "flat", 6), null);
  assert.equal(accClash("flat", "sharp", 5), null);
  assert.deepEqual(accClash("sharp", "flat", 5), { part: 0.51 });
});

test("Vorzeichen im Akkord: oberstes zuerst, dann unterstes, mittleres ganz links", () => {
  // Fis-Dur fis'-ais'-cis'': drei Spalten wie bei Verovio
  const fis = accXs(chordSvg([N("F", 4, 1), N("A", 4, 1), N("C", 5, 1)], "treble", 170));
  assert.equal(fis.length, 3);
  const [lo, mid, top] = fis.slice().sort((a, b) => b.y - a.y);
  assert.ok(top.x > lo.x && lo.x > mid.x);
  // keine Überdeckung: Abstand der Spalten mindestens die Breite eines ♯
  assert.ok(top.x - lo.x >= 9.84 && lo.x - mid.x >= 9.84);
  // erstes Vorzeichen 0,25 LA vor dem Kopf (ganze Note, halbe Breite 10,28)
  assert.equal(top.x, Math.round((170 - 10.28 - 3 - 12.1) * 100) / 100);
  // Es-Dur es'-g'-b': zwei ♭ eine Quinte auseinander, das untere nur teilweise eingerückt
  const es = accXs(chordSvg([N("E", 4, -1), N("G", 4), N("H", 4, -1)], "treble", 170)).sort((a, b) => a.y - b.y);
  assert.equal(es.length, 2);
  assert.ok(es[0].x - es[1].x > 0 && es[0].x - es[1].x < 8.76);
  // Abstand einer Septime: beide in derselben Spalte
  const far = placeAccidentals([{ p: 1, kind: "sharp" }, { p: 7, kind: "sharp" }]);
  assert.equal(far[0].r, far[1].r);
  // Terz: volle Spalte
  const near = placeAccidentals([{ p: 1, kind: "flat" }, { p: 3, kind: "flat" }]);
  assert.ok(near[1].r - near[0].r >= 8.76);
});

test("Akkord braucht keine Vorzeichen, wenn die Vorzeichnung passt", () => {
  const d = [N("D", 4), N("F", 4, 1), N("A", 4)];
  assert.equal(accXs(chordSvg(d, "treble", 170)).length, 1);
  assert.equal(accXs(chordSvg(d, "treble", 170, { keySig: 2 })).length, 0);
  assert.throws(() => chordSvg([N("F", 4)], "treble", 170, { keySig: 1 }));
});

test("Vorzeichen halten Abstand zur Hilfslinie des Akkords (wie staff.js, Verovio)", () => {
  // ♯ berührt Hilfslinien bis zwei halbe Stufen entfernt, ♭ nur auf seiner Stufe und darunter liegende bis zwei
  assert.ok(accTouchesLedger("sharp", -2, -2) && accTouchesLedger("sharp", 0, -2) && accTouchesLedger("sharp", 8, 10));
  assert.ok(!accTouchesLedger("sharp", 1, -2));
  assert.ok(accTouchesLedger("flat", -2, -2) && accTouchesLedger("flat", 8, 10));
  assert.ok(!accTouchesLedger("flat", 0, -2) && !accTouchesLedger("flat", 7, 10));
  const first = (svg) => Math.max(...accXs(svg).map((a) => a.x));
  const base = Math.round((170 - 10.28 - 3 - 12.1) * 100) / 100;
  // cis'-e'-gis': gis' (erste Spalte) ohne Hilfslinie, unverändert
  assert.equal(first(chordSvg([N("C", 4, 1), N("E", 4), N("G", 4, 1)], "treble", 170)), base);
  // E-Gis-H im Bass: das ♯ vor Gis ragt in die Hilfslinie des E → 1,9 weiter links
  assert.equal(first(chordSvg([N("E", 2), N("G", 2, 1), N("H", 2)], "bass", 170)), Math.round((base - 1.9) * 100) / 100);
  // a''-cis'''-e''': ♯ auf der Hilfslinie
  assert.equal(first(chordSvg([N("A", 5), N("C", 6, 1), N("E", 6)], "treble", 170)), Math.round((base - 1.9) * 100) / 100);
  // c'-es'-g': ♭ auf der untersten Linie berührt die Hilfslinie nicht
  const flatBase = Math.round((170 - 10.28 - 3 - 11.0) * 100) / 100;
  assert.equal(first(chordSvg([N("C", 4), N("E", 4, -1), N("G", 4)], "treble", 170)), flatBase);
  // ohne Hilfslinie wie bisher
  assert.equal(first(chordSvg([N("D", 4), N("F", 4, 1), N("A", 4)], "treble", 170)), base);
});
