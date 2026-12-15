// Notensatz des Akkords (src/chord.js; Welle 13, Schritt 2: unverändert aus dem früheren Paket „Dreiklänge und
// Quintenzirkel“ hierher gezogen, die Tests ebenso)
import { test } from "node:test";
import assert from "node:assert/strict";
import { accClash, accTouchesLedger, placeAccidentals, keyAcc, chordSvg, placeLow, stemUp, headSides, SECOND_SHIFT, symbolSvg, symbolXFor, SYMBOL_Y } from "../src/chord.js";
import { N, staffPos } from "../src/music.js";
import { staffSvg, BOTTOM, S, ACC_DY } from "../src/staff.js";
import { vorrat, symbol } from "../src/packs/dreiklang-kern.js";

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

/* ---------- Vierklang (Welle 13, Schritt 6) ---------- */

// Säule aus dem SVG lesen: Köpfe (Mitte), Vorzeichen (rechte Kante, Zeichen, Linie), Hilfslinien
const ACC_RIGHT_T = { "♯": 12.1, "♭": 11.0 };
function parse(svg) {
  const heads = [...svg.matchAll(/class="notehead open" d="M([\d.]+) ([\d.]+)/g)].map((m) => ({ cx: Math.round((+m[1] - 10.28) * 100) / 100, cy: +m[2] }));
  const accs = [...svg.matchAll(/<text class="acc" x="([-\d.]+)" y="([-\d.]+)">(.)<\/text>/g)].map((m) => {
    const ch = m[3], line = +m[2] - (ch === "♯" ? ACC_DY.sharp : ACC_DY.flat);
    return { x: +m[1], r: +m[1] + ACC_RIGHT_T[ch], ch, line };
  });
  const ledgers = [...svg.matchAll(/class="ledger" x1="([\d.]+)" x2="([\d.]+)" y1="([\d.]+)"/g)].map((m) => ({ x1: +m[1], x2: +m[2], y: +m[3] }));
  return { heads, accs, ledgers };
}
const label = (c) => `${c.clef} ${c.notes.map((n) => n.letter + n.octave + (n.acc > 0 ? "#" : n.acc < 0 ? "b" : "")).join(" ")}`;
// alle verschiedenen Säulen der Stufen 11 bis 16 bei vz 7 (Stufe 12 auch ohne den fehlenden Ton)
const pools = () => {
  const out = [], seen = new Set();
  for (let no = 11; no <= 16; no++) for (const it of vorrat(no, 7)) {
    const sets = [it.notes];
    if (it.fehlt !== undefined) sets.push(it.notes.filter((_, i) => i !== it.fehlt));
    for (const notes of sets) {
      const c = { no, clef: it.clef, notes };
      if (!seen.has(label(c))) { seen.add(label(c)); out.push(c); }
    }
  }
  return out;
};

test("Sekunde im Akkord: gedachter Hals und Seite der Köpfe (Verovio 6.4.1)", () => {
  const P = (...ns) => ns.map((n) => staffPos(n, "treble"));
  // h'–d''–f''–g'': höchster Ton weiter von der Mittellinie → Hals unten, f'' links neben g''
  assert.equal(stemUp(P(N("H", 4), N("D", 5), N("F", 5), N("G", 5))), false);
  assert.deepEqual(headSides(P(N("H", 4), N("D", 5), N("F", 5), N("G", 5))), [0, 0, -1, 0]);
  // d'–f'–g'–h': Hals oben, g' rechts neben f'
  assert.deepEqual(headSides(P(N("D", 4), N("F", 4), N("G", 4), N("H", 4))), [0, 0, 1, 0]);
  // zwei Sekunden c'–d'–f'–g': d' und g' rechts; Gleichstand g'–a'–c''–d'': Hals oben
  assert.deepEqual(headSides(P(N("C", 4), N("D", 4), N("F", 4), N("G", 4))), [0, 1, 0, 1]);
  assert.equal(stemUp(P(N("G", 4), N("A", 4), N("C", 5), N("D", 5))), true);
  assert.deepEqual(headSides(P(N("G", 4), N("A", 4), N("C", 5), N("D", 5))), [0, 1, 0, 1]);
  // drei Töne im Sekundabstand (g''–a''–h'', Hals unten): von oben gezählt rückt nur a'' nach links
  assert.deepEqual(headSides(P(N("G", 5), N("A", 5), N("H", 5))), [0, -1, 0]);
  // ohne Sekunde: alle in der Spalte
  assert.deepEqual(headSides(P(N("C", 4), N("E", 4), N("G", 4), N("H", 4, -1))), [0, 0, 0, 0]);
  // Versatz: Kopfbreite 20,56 minus die Überlappung von Verovio (0,106 LA)
  assert.equal(SECOND_SHIFT, 19.29);
});

test("Vierklänge der Stufen 11 bis 16 (vz 7, beide Schlüssel): Köpfe im Sekundabstand nebeneinander, sonst übereinander", () => {
  let n = 0, sek = 0;
  for (const c of pools()) {
    const { heads } = parse(chordSvg(c.notes, c.clef, 170));
    const ps = c.notes.map((x) => staffPos(x, c.clef));
    assert.equal(heads.length, ps.length);
    ps.forEach((p, i) => {
      const nb = ps.some((q) => Math.abs(q - p) === 1);
      if (!nb) assert.equal(heads[i].cx, 170, `${label(c)}: ohne Sekunde an x`);
    });
    for (let i = 0; i < ps.length; i++) for (let j = 0; j < ps.length; j++) {
      if (Math.abs(ps[i] - ps[j]) !== 1) continue;
      sek++;
      assert.equal(Math.round(Math.abs(heads[i].cx - heads[j].cx) * 100) / 100, SECOND_SHIFT, `${label(c)}: Sekunde nebeneinander`);
    }
    // in jeder Säule steht mindestens ein Kopf an x, kein Kopf weiter als ein Versatz weg
    assert.ok(heads.some((h) => h.cx === 170) && heads.every((h) => Math.abs(h.cx - 170) <= SECOND_SHIFT));
    n++;
  }
  assert.equal(n, 240);
  assert.ok(sek > 0);
});

// Referenz: Verovio 6.4.1 mit Bravura (30.11.2026), alle Säulen der Stufen 11 bis 16 bei vz 7 mit Sekunde oder
// mindestens drei Vorzeichen. Je Säule: Schlüssel (V/B) und Töne von unten (H4b = b'), Seiten der Köpfe (0 = Spalte,
// r/l = rechts/links daneben), Spalte jedes Vorzeichens (0 = am nächsten am Kopf, - = ohne Vorzeichen) und ob es
// rechts vom linkesten Kopf beginnt, also über oder unter einem links versetzten Kopf steht (e) oder nicht (_).
const VEROVIO = [
  "V F4# A4# C5# E5|0000|120-|___-",
  "V C4# E4# G4# H4|0000|120-|___-",
  "V G4# H4# D5# F5#|0000|0210|____",
  "V E4b G4 H4b D5b|0000|0-10|_-__",
  "V A4b C5 E5b G5b|0000|0-10|_-__",
  "V D4b F4 A4b C5b|0000|0-10|_-__",
  "V G4b H4b D5b F5b|0000|0210|____",
  "B F2# A2# C3# E3|0000|120-|___-",
  "B C3# E3# G3# H3|0000|120-|___-",
  "B G2# H2# D3# F3#|0000|0210|____",
  "B E2b G2 H2b D3b|0000|1-20|_-__",
  "B A2b C3 E3b G3b|0000|0-10|_-__",
  "B D3b F3 A3b C4b|0000|0-21|_-__",
  "B G2b H2b D3b F3b|0000|0210|____",
  "V F4# A4# C5#|000|120|___",
  "V C4# E4# G4#|000|120|___",
  "V H4# D5# F5#|000|120|___",
  "V G4# D5# F5#|000|010|___",
  "V G4# H4# F5#|000|010|___",
  "V G4# H4# D5#|000|120|___",
  "V E4b H4b D5b|000|010|___",
  "V A4b E5b G5b|000|010|___",
  "V D4b A4b C5b|000|010|___",
  "V H4b D5b F5b|000|120|___",
  "V G4b D5b F5b|000|010|___",
  "V G4b H4b F5b|000|010|___",
  "V G4b H4b D5b|000|120|___",
  "B F2# A2# C3#|000|120|___",
  "B C3# E3# G3#|000|120|___",
  "B H2# D3# F3#|000|120|___",
  "B G2# D3# F3#|000|010|___",
  "B G2# H2# F3#|000|010|___",
  "B G2# H2# D3#|000|120|___",
  "B E2b H2b D3b|000|120|___",
  "B A2b E3b G3b|000|010|___",
  "B D3b A3b C4b|000|021|___",
  "B H2b D3b F3b|000|120|___",
  "B G2b D3b F3b|000|010|___",
  "B G2b H2b F3b|000|010|___",
  "B G2b H2b D3b|000|120|___",
  "V H4 D5 F5 G5|00l0|----|----",
  "V D4 F4 G4 H4|00r0|----|----",
  "V F4 G4 H4 D5|0r00|----|----",
  "V F4# A4 C5 D5|000r|0---|_---",
  "V A4 C5 D5 F5#|0l00|---0|---_",
  "V C4 D4 F4# A4|0r00|--0-|--_-",
  "V C4# E4 G4 A4|000r|0---|_---",
  "V E4 G4 A4 C5#|00r0|---0|---_",
  "V G4 A4 C5# E5|l000|--0-|--_-",
  "V G4# H4 D5 E5|00l0|0---|_---",
  "V H4 D5 E5 G5#|0l00|---0|---_",
  "V D4 E4 G4# H4|0r00|--0-|--_-",
  "V D4# F4# A4 H4|000r|10--|__--",
  "V F4# A4 H4 D5#|00r0|1--0|_--_",
  "V A4 H4 D5# F5#|l000|--10|--_e",
  "V A4# C5# E5 F5#|00l0|12-0|__-_",
  "V C4# E4 F4# A4#|00r0|1-20|_-__",
  "V E4 F4# A4# C5#|0r00|-120|-___",
  "V E4# G4# H4 C5#|000r|12-0|__-_",
  "V G4# H4 C5# E5#|0l00|1-20|_-__",
  "V H4 C5# E5# G5#|l000|-120|-__e",
  "V H4# D5# F5# G5#|00l0|1320|____",
  "V D4# F4# G4# H4#|00r0|1320|____",
  "V F4# G4# H4# D5#|0r00|1320|____",
  "V E4 G4 H4b C5|000r|--0-|--_-",
  "V G4 H4b C5 E5|0l00|-0--|-_--",
  "V H4b C5 E5 G5|l000|0---|_---",
  "V A4 C5 E5b F5|00l0|--0-|--_-",
  "V C4 E4b F4 A4|00r0|-0--|-_--",
  "V E4b F4 A4 C5|0r00|0---|_---",
  "V D4 F4 A4b H4b|000r|--10|--__",
  "V F4 A4b H4b D5|00r0|-10-|-__-",
  "V A4b H4b D5 F5|l000|10--|__--",
  "V G4 H4b D5b E5b|00l0|-120|-___",
  "V H4b D5b E5b G5|0l00|120-|___-",
  "V D4b E4b G4 H4b|0r00|12-0|__-_",
  "V C4 E4b G4b A4b|000r|-120|-___",
  "V E4b G4b A4b C5|00r0|120-|___-",
  "V G4b A4b C5 E5b|l000|12-0|__-e",
  "V F4 A4b C5b D5b|000r|-120|-___",
  "V A4b C5b D5b F5|0l00|120-|___-",
  "V C4b D4b F4 A4b|0r00|12-0|__-_",
  "V H4b D5b F5b G5b|00l0|1320|____",
  "V D4b F4b G4b H4b|00r0|1320|____",
  "V F4b G4b H4b D5b|0r00|1320|____",
  "B H2 D3 F3 G3|00l0|----|----",
  "B D3 F3 G3 H3|0l00|----|----",
  "B F2 G2 H2 D3|0r00|----|----",
  "B F2# A2 C3 D3|000r|0---|_---",
  "B A2 C3 D3 F3#|00r0|---0|---_",
  "B C3 D3 F3# A3|l000|--0-|--_-",
  "B C3# E3 G3 A3|00l0|0---|_---",
  "B E2 G2 A2 C3#|00r0|---0|---_",
  "B G2 A2 C3# E3|0r00|--0-|--_-",
  "B G2# H2 D3 E3|000r|0---|_---",
  "B H2 D3 E3 G3#|0l00|---0|---_",
  "B D3 E3 G3# H3|l000|--0-|--_-",
  "B D3# F3# A3 H3|00l0|10--|__--",
  "B F2# A2 H2 D3#|00r0|1--0|_--_",
  "B A2 H2 D3# F3#|0r00|--10|--__",
  "B A2# C3# E3 F3#|000r|12-0|__-_",
  "B C3# E3 F3# A3#|0l00|1-20|_-__",
  "B E2 F2# A2# C3#|0r00|-120|-___",
  "B E2# G2# H2 C3#|000r|12-0|__-_",
  "B G2# H2 C3# E3#|00r0|1-20|_-__",
  "B H2 C3# E3# G3#|l000|-120|-__e",
  "B H2# D3# F3# G3#|00l0|1320|____",
  "B D3# F3# G3# H3#|0l00|1320|____",
  "B F2# G2# H2# D3#|0r00|1320|____",
  "B E2 G2 H2b C3|000r|--0-|--_-",
  "B G2 H2b C3 E3|00r0|-0--|-_--",
  "B H2b C3 E3 G3|l000|0---|_---",
  "B A2 C3 E3b F3|000r|--0-|--_-",
  "B C3 E3b F3 A3|0l00|-0--|-_--",
  "B E2b F2 A2 C3|0r00|0---|_---",
  "B D3 F3 A3b H3b|00l0|--10|--__",
  "B F2 A2b H2b D3|00r0|-10-|-__-",
  "B A2b H2b D3 F3|0r00|10--|__--",
  "B G2 H2b D3b E3b|000r|-120|-___",
  "B H2b D3b E3b G3|0l00|120-|___-",
  "B D3b E3b G3 H3b|l000|12-0|__-e",
  "B C3 E3b G3b A3b|00l0|-120|-___",
  "B E2b G2b A2b C3|00r0|120-|___-",
  "B G2b A2b C3 E3b|0r00|12-0|__-_",
  "B F2 A2b C3b D3b|000r|-120|-___",
  "B A2b C3b D3b F3|00r0|120-|___-",
  "B C3b D3b F3 A3b|l000|12-0|__-e",
  "B H2b D3b F3b G3b|00l0|1320|____",
  "B D3b F3b G3b H3b|0l00|1320|___e",
  "B F2b G2b H2b D3b|0r00|1320|____",
];
const parseRef = (line) => {
  const [head, side, rank, tuck] = line.split("|");
  const [cl, ...ns] = head.split(" ");
  const notes = ns.map((t) => { const m = t.match(/^([A-H])(\d)([#b]?)$/); return N(m[1], +m[2], m[3] === "#" ? 1 : m[3] === "b" ? -1 : 0); });
  return { clef: cl === "V" ? "treble" : "bass", notes, side, rank, tuck };
};

test("Notensatz der Vierklänge wie Verovio: Seiten, Spaltenfolge der Vorzeichen, eingerückte Vorzeichen", () => {
  assert.equal(VEROVIO.length, 130);
  for (const line of VEROVIO) {
    const c = parseRef(line), { heads, accs } = parse(chordSvg(c.notes, c.clef, 170));
    const side = heads.map((h) => (h.cx === 170 ? "0" : h.cx > 170 ? "r" : "l")).join("");
    assert.equal(side, c.side, `${line}: Seiten`);
    // Vorzeichen je Ton (über die Linie des Kopfs)
    const per = heads.map((h) => accs.find((a) => a.line === h.cy) || null);
    const rs = [...new Set(per.filter(Boolean).map((a) => a.r))].sort((a, b) => b - a);
    assert.equal(per.map((a) => (a ? rs.indexOf(a.r) : "-")).join(""), c.rank, `${line}: Spalten`);
    const left = Math.min(...heads.map((h) => h.cx)) - 10.28;
    assert.equal(per.map((a) => (a ? (a.r > left ? "e" : "_") : "-")).join(""), c.tuck, `${line}: eingerückt`);
  }
});

// Tinte als waagrechte Streifen: Noto Music (fontTools, je 20/1000 em die äußersten Kanten; u nach oben, bei 44px),
// ganzer Kopf als Ellipse 10,28 × 6,06, Hilfslinie 1,6 stark (css/style.css)
const INK = {
  "♯": [[-247,-220,97,128],[-220,-80,97,226],[-80,-40,50,226],[-40,-20,50,251],[-20,40,50,275],[40,60,77,275],[60,100,97,275],[100,160,97,226],[160,220,50,226],[220,280,50,275],[280,300,61,275],[300,340,97,275],[340,500,97,226],[500,509,195,226]],
  "♭": [[-55,-40,50,63],[-40,-20,50,81],[-20,0,50,103],[0,20,50,126],[20,40,50,150],[40,60,50,173],[60,80,50,196],[80,100,50,215],[100,120,50,231],[120,140,50,242],[140,160,50,247],[160,200,50,249],[200,220,50,247],[220,240,50,240],[240,260,50,224],[260,280,50,184],[280,615,50,81]],
};
const accBands = (a) => INK[a.ch].map(([u1, u2, l, r]) => ({ x1: a.x + l * 0.044, x2: a.x + r * 0.044, y1: a.line + (a.ch === "♯" ? ACC_DY.sharp : ACC_DY.flat) - u2 * 0.044, y2: a.line + (a.ch === "♯" ? ACC_DY.sharp : ACC_DY.flat) - u1 * 0.044 }));
const headBands = (h) => {
  const out = [];
  for (let k = 0; k < 48; k++) {
    const y1 = -6.06 + k * 0.2525, y2 = y1 + 0.2525, ym = Math.min(Math.abs(y1), Math.abs(y2)) * (y1 < 0 && y2 > 0 ? 0 : 1);
    const hw = 10.28 * Math.sqrt(Math.max(0, 1 - (ym / 6.06) ** 2));
    out.push({ x1: h.cx - hw, x2: h.cx + hw, y1: h.cy + y1, y2: h.cy + y2 });
  }
  return out;
};
const ledgerBands = (l) => [{ x1: l.x1, x2: l.x2, y1: l.y - 0.8, y2: l.y + 0.8 }];
const touch = (A, B) => A.some((a) => B.some((b) => a.x1 < b.x2 && b.x1 < a.x2 && a.y1 < b.y2 && b.y1 < a.y2));

test("Kein Vorzeichen überdeckt ein anderes, einen Kopf oder eine Hilfslinie (Stufen 11 bis 16, vz 7, Tinte gerechnet)", () => {
  for (const c of pools()) {
    const { heads, accs, ledgers } = parse(chordSvg(c.notes, c.clef, 170));
    const A = accs.map(accBands), H = heads.map(headBands), L = ledgers.map(ledgerBands);
    for (let i = 0; i < A.length; i++) {
      for (let j = i + 1; j < A.length; j++) assert.ok(!touch(A[i], A[j]), `${label(c)}: Vorzeichen ${i}/${j}`);
      H.forEach((h, j) => assert.ok(!touch(A[i], h), `${label(c)}: Vorzeichen ${i} und Kopf ${j}`));
      L.forEach((l, j) => assert.ok(!touch(A[i], l), `${label(c)}: Vorzeichen ${i} und Hilfslinie ${j}`));
    }
    // Köpfe im Sekundabstand berühren sich nicht
    for (let i = 0; i < H.length; i++) for (let j = i + 1; j < H.length; j++) {
      if (Math.abs(heads[i].cy - heads[j].cy) === 6) assert.ok(!touch(H[i], H[j]), `${label(c)}: Köpfe ${i}/${j}`);
    }
    // alles in der Zeile (viewBox 0 0 320 122) und rechts vom Schlüssel samt Vorzeichnung (x > 60)
    for (const b of [...A, ...H, ...L].flat()) assert.ok(b.y1 >= 0 && b.y2 <= 122 && b.x1 > 60 && b.x2 < 302, label(c));
  }
  // Gegenprobe: dasselbe Verfahren findet eine Überdeckung, wenn ein Vorzeichen 6 nach rechts rückt
  const { heads, accs } = parse(chordSvg([N("G", 4, 1), N("H", 4, 1), N("D", 5, 1), N("F", 5, 1)], "treble", 170));
  assert.ok(touch(accBands({ ...accs[0], x: accs[0].x + 6 }), heads.flatMap(headBands)));
});

test("Vier Vorzeichen in einer Säule: Gis7 und Ges7 in allen Stellungen, je Zeichen ein eigener Platz", () => {
  // Grundstellung gis'–his'–dis''–fis'' wie Verovio: fis'' und gis' in der ersten Spalte, dis'' in der zweiten, his'
  // in der dritten (Abstand Sexte: gleiche Spalte, accClash)
  const g = parse(chordSvg([N("G", 4, 1), N("H", 4, 1), N("D", 5, 1), N("F", 5, 1)], "treble", 170)).accs.sort((a, b) => a.line - b.line);
  assert.equal(g.length, 4);
  const [fis, dis, his, gis] = g;
  assert.equal(fis.r, gis.r);
  assert.ok(dis.r < fis.r && his.r < dis.r);
  for (const root of [[N("G", 4, 1), N("H", 4, 1), N("D", 5, 1), N("F", 5, 1)], [N("G", 4, -1), N("H", 4, -1), N("D", 5, -1), N("F", 5, -1)]]) {
    for (const clef of ["treble", "bass"]) for (let inv = 0; inv < 4; inv++) {
      const it = vorrat(15, 7).find((x) => x.clef === clef && x.inv === inv && x.notes.every((n, i) => n.acc === root[0].acc) && x.notes.length === 4 && x.notes.map((n) => n.letter).sort().join() === root.map((n) => n.letter).sort().join());
      assert.ok(it, `${clef} ${inv}`);
      assert.equal(parse(chordSvg(it.notes, clef, 170)).accs.length, 4);
    }
  }
});

test("Hilfslinien reichen über versetzte Köpfe (Verovio: h–c'–e', g''–a''–h''), sonst wie vorher", () => {
  // h–c'–e': Hals oben, c' rechts auf der Hilfslinie – die Linie reicht über beide Köpfe
  const a = parse(chordSvg([N("H", 3), N("C", 4), N("E", 4)], "treble", 170));
  assert.deepEqual(a.heads.map((h) => h.cx), [170, 189.29, 170]);
  assert.deepEqual(a.ledgers, [{ x1: 156.56, x2: 202.73, y: 94 }]);
  // g''–a''–h'': Hals unten, a'' links auf der Hilfslinie
  const b = parse(chordSvg([N("G", 5), N("A", 5), N("H", 5)], "treble", 170));
  assert.deepEqual(b.heads.map((h) => h.cx), [170, 150.71, 170]);
  assert.deepEqual(b.ledgers, [{ x1: 137.27, x2: 183.44, y: 22 }]);
  // Vorzeichen vor dem links versetzten as'' halten Abstand zur verlängerten Hilfslinie (wie die Spalte an x: 1,74)
  const c = parse(chordSvg([N("F", 5), N("A", 5, -1), N("H", 5, -1)], "treble", 170));
  const as = c.accs.find((x) => x.line === 22);
  assert.ok(as.r <= 137.27 - 1.74 + 1e-9);
  // Grundstellung ohne Sekunde: eine Hilfslinie an x wie bisher
  assert.deepEqual(parse(chordSvg([N("H", 4), N("D", 5, 1), N("F", 5, 1), N("A", 5)], "treble", 170)).ledgers, [{ x1: 156.56, x2: 183.44, y: 22 }]);
});

test("placeAccidentals: ohne versetzte Köpfe dieselben Kanten wie bisher, vor einem versetzten Kopf weiter links", () => {
  const triad = () => [{ p: 1, kind: "sharp" }, { p: 3, kind: "sharp" }, { p: 5, kind: "sharp" }];
  const old = placeAccidentals(triad()).map((a) => a.r);
  assert.deepEqual(placeAccidentals(triad(), [], { heads: [{ p: 1, dx: 0 }, { p: 3, dx: 0 }, { p: 5, dx: 0 }] }).map((a) => a.r), old);
  // a'–h'–d''–fis'' (Hals unten, a' links): das ♯ vor d'' muss links an a' vorbei, das vor fis'' bleibt am Kopf
  const ps = [3, 4, 6, 8], heads = ps.map((p) => ({ p, dx: p === 3 ? -SECOND_SHIFT : 0 }));
  const [d, f] = placeAccidentals([{ p: 6, kind: "sharp", dx: 0 }, { p: 8, kind: "sharp", dx: 0 }], [], { heads });
  assert.equal(f.r, -13.28);
  assert.ok(d.r <= -SECOND_SHIFT - 10.28 - 3 + 2.16 + 1e-9);
});

test("symbolSvg: Akkordsymbol über der Zeile, linksbündig mit dem Kopf, frei über einem Kopf in Lage 10", () => {
  assert.equal(symbolSvg("Fis7", 170), '<text class="dk-satz-symbol" x="159.72" y="13.5">Fis7</text>');
  assert.equal(symbolSvg("<B7>", 170), '<text class="dk-satz-symbol" x="159.72" y="13.5">&lt;B7&gt;</text>');
  // Grundlinie über dem Kopf in Lage 10 (Oberkante 22 − 6,06); Versalien ohne Unterlänge (gemessen: Tinte bis 13,75)
  assert.ok(SYMBOL_Y + 0.25 < BOTTOM - 10 * (S / 2) - 6.06 - 2);
  // Höhe der Zeile unverändert, auch mit Symbol und Akkord bis Lage 10
  const it = vorrat(11, 7).find((x) => x.clef === "bass" && x.notes.some((n) => staffPos(n, "bass") === 10 && n.acc));
  assert.ok(it, "Säule mit Vorzeichen in Lage 10");
  const svg = staffSvg(it.clef, chordSvg(it.notes, it.clef, 170) + symbolSvg("Des7", 170));
  assert.ok(svg.startsWith('<svg viewBox="0 0 320 122"'));
  // das Vorzeichen in Lage 10 endet links vor dem Symbol
  const acc = parse(svg).accs.find((a) => a.line === BOTTOM - 60);
  assert.ok(acc.r < 159.72);
});

// Prüfung Schritte 3 bis 6 (Gegenprobe am Quelltext): Hilfslinie vor einem links versetzten Kopf
test("♭ vor einem links versetzten Kopf auf der Hilfslinie hält denselben Abstand zur Hilfslinie wie in der Spalte an x", () => {
  const accX = (svg) => [...svg.matchAll(/<text class="acc" x="([\d.]+)"/g)].map((m) => +m[1]);
  // as'' allein in der Säule (as''–c'''): das ♭ berührt die Hilfslinie von a'' und rückt 1,9 weiter nach links
  const [gerade] = accX(chordSvg([N("A", 5, -1), N("C", 6)], "treble", 170));
  // g''–as''–h'': Hals unten, as'' steht links neben der Säule; Hilfslinie und ♭ rücken um SECOND_SHIFT mit
  const notes = [N("G", 5), N("A", 5, -1), N("H", 5)];
  assert.deepEqual(headSides(notes.map((n) => staffPos(n, "treble"))), [0, -1, 0]);
  const [versetzt] = accX(chordSvg(notes, "treble", 170));
  assert.equal(Math.round((gerade - versetzt) * 100) / 100, SECOND_SHIFT);
});

// Vor-Push-Prüfung Welle 13, B1: Abstand des Akkordsymbols zu jedem Vorzeichen der Säule darunter, über alle 30
// Dominantseptakkorde (15 Tonarten × 2 Schlüssel, so gesetzt wie in der Auflösung der Stufe 11). Tinte der Glyphen
// unabhängig von chord.js hier eingetragen (gemessen am 04.12.2026 in Chrome mit Noto Music bzw. Outfit 700, 8-fach,
// relativ zu x/y des Texts): ♯ x 2,25 … 12,12, y −22,38 … 10,88; ♭ x 2,25 … 11,0, y −27,12 … 2,25; Symbol x ab 0,25,
// y −11,5 … 0,25 (breitestes Ges7 bis 36,75).
const GLYPH = { "♯": [2.25, 12.12, -22.38, 10.88], "♭": [2.25, 11.0, -27.12, 2.25] };
const abstand = (a, b) => Math.max(b[0] - a[1], a[0] - b[1], b[2] - a[3], a[2] - b[3]);
function symbolLuecke(svg) {
  const m = svg.match(/<text class="dk-satz-symbol" x="([\d.]+)" y="([\d.]+)">/);
  const sx = +m[1], sy = +m[2], sym = [sx + 0.25, sx + 36.75, sy - 11.5, sy + 0.25];
  const accs = [...svg.matchAll(/<text class="acc" x="([\d.]+)" y="([\d.]+)">(.)<\/text>/g)]
    .map(([, x, y, g]) => { const [l, r, t, b] = GLYPH[g]; return [+x + l, +x + r, +y + t, +y + b]; });
  return accs.length ? Math.min(...accs.map((a) => abstand(sym, a))) : Infinity;
}
test("Akkordsymbol hält mindestens 1,5 Abstand zu jedem Vorzeichen, über alle 30 Dominantseptakkorde (B1)", () => {
  const seen = new Set();
  for (const it of vorrat(11, 7)) {
    seen.add(it.key);
    const svg = chordSvg(it.notes, it.clef, 170) + symbolSvg(symbol(it.root), 170, { notes: it.notes, clef: it.clef });
    assert.ok(symbolLuecke(svg) >= 1.5, `${it.key} ${symbol(it.root)}: ${symbolLuecke(svg)}`);
  }
  assert.equal(seen.size, 30);
  // auch in jeder Umkehrung (Stufe 15; dort heute ohne Symbol, die Regel gilt trotzdem)
  for (const it of vorrat(15, 7)) {
    const svg = chordSvg(it.notes, it.clef, 170) + symbolSvg(symbol(it.root), 170, { notes: it.notes, clef: it.clef });
    assert.ok(symbolLuecke(svg) >= 1.5, `${it.key}: ${symbolLuecke(svg)}`);
  }
});
test("Akkordsymbol rückt nach rechts, wenn ein Vorzeichen in sein Band und unter seinen Anfang reicht (symbolXFor)", () => {
  // ♯ in Lage 9 (reicht bis y 11,6 hinauf), rechte Kante 6,01 rechts der Spalte (wie vor einem rechts versetzten Kopf)
  const tx = symbolXFor(170, [{ p: 9, kind: "sharp", r: 6.01 }]);
  assert.equal(tx, 177.26);
  const svg = `<text class="acc" x="${170 + 6.01 - 12.12}" y="${BOTTOM - 9 * (S / 2) + ACC_DY.sharp}">♯</text><text class="dk-satz-symbol" x="${tx}" y="${SYMBOL_Y}">Gis7</text>`;
  assert.ok(symbolLuecke(svg) >= 1.5 && symbolLuecke(svg) < 1.6, String(symbolLuecke(svg)));
  // dasselbe ♯ zwei Lagen tiefer (Oberkante y 23,6) bleibt aus dem Band: kein Verschieben
  assert.equal(symbolXFor(170, [{ p: 7, kind: "sharp", r: 6.01 }]), 159.72);
  // ♭ in Lage 10 links vor dem Kopf (wie as'' in B7): kein Verschieben
  assert.equal(symbolXFor(170, [{ p: 10, kind: "flat", r: -15.18 }]), 159.72);
  // ohne chord bzw. ohne Vorzeichen in der Nähe: linksbündig mit dem Kopf wie bisher
  assert.equal(symbolSvg("Gis7", 170), '<text class="dk-satz-symbol" x="159.72" y="13.5">Gis7</text>');
  assert.equal(symbolSvg("C7", 170, { notes: [N("C", 4), N("E", 4), N("G", 4), N("B", 4)], clef: "treble" }), symbolSvg("C7", 170));
});

/* ---------- Welle Kadenz, AP 1: Notenzeile mit mehreren Akkorden (chordRowSvg; PLAN Welle Kadenz, Abschnitt 5) ---------- */
import { chordRowSvg, barSvg, KADENZ_X, KADENZ_STEP, KADENZ_W, symbolX, SYMBOL_INK } from "../src/chord.js";
import { barlineSvg } from "../src/packs/notenwerte.js";
import { keySigPos, TOP, W as STAFF_W, X1 as STAFF_X1, H as STAFF_H } from "../src/staff.js";
import { degreeTriad, gName } from "../src/music.js";
import { tonarten } from "../src/packs/dreiklang-kern.js";

// I – IV – V – I einer Tonart, jeder Akkord mit placeLow gesetzt (wie in Kadenz 7/8; der Rechenkern kommt in AP 2)
const kdSetze = (notes, clef) => { const low = placeLow(notes[0].letter, notes[0].acc, clef); return notes.map((n) => N(n.letter, n.octave + low.octave - notes[0].octave, n.acc)); };
const kdKadenz = (k, clef) => [1, 4, 5, 1].map((d) => kdSetze(degreeTriad(k.tonic, d), clef));
const kdZeilen = () => {
  const out = [];
  for (const k of tonarten(7)) for (const clef of ["treble", "bass"]) for (const fehlt of [null, 1, 2]) {
    const ch = kdKadenz(k, clef);
    out.push({ k, clef, fehlt, ch, chords: ch.map((notes, i) => (i === fehlt ? null : { notes, symbol: gName(notes[0]) })) });
  }
  return out;
};
const chordGroups = (svg) => [...svg.matchAll(/<g class="chord">(?:(?!<g class="chord">)[\s\S])*?<\/g><\/g>/g)].map((m) => m[0]);
const barXs = (svg) => [...svg.matchAll(/<line class="staff-line barline" x1="([-\d.]+)" x2="([-\d.]+)"/g)].map((m) => +m[1]);

test("barSvg: Taktstrich mit denselben Werten wie notenwerte.barlineSvg", () => {
  for (const x of [208, 264, 320, 376, 302, 100.5]) assert.equal(barSvg(x), barlineSvg(x));
  assert.match(barSvg(208), /y1="34" y2="82" style="stroke-width:1.8"/);
});

test("Kadenz-Zeile: feste Säulen, Taktstriche bei x + KADENZ_STEP / 2, der letzte am Ende der Linien", () => {
  assert.equal(KADENZ_STEP, 56);
  assert.deepEqual([...KADENZ_X], [180, 236, 292, 348]);
  assert.equal(KADENZ_W, 394);
  assert.ok(Object.isFrozen(KADENZ_X));
  KADENZ_X.forEach((x, i) => assert.equal(x, KADENZ_X[0] + i * KADENZ_STEP));
  // Ende der Linien in staffSvg mit width: KADENZ_W − (W − X1)
  assert.equal(KADENZ_X[3] + KADENZ_STEP / 2, KADENZ_W - (STAFF_W - STAFF_X1));
  const svg = staffSvg("treble", chordRowSvg(kdZeilen()[0].chords, "treble"), { width: KADENZ_W });
  assert.ok(svg.includes(`x2="${KADENZ_W - (STAFF_W - STAFF_X1)}" y1="${TOP}"`), "Linien enden am letzten Taktstrich");
  assert.deepEqual(barXs(svg), KADENZ_X.map((x) => x + KADENZ_STEP / 2));
});

test("chordRowSvg: jeder Akkord über chordSvg, jedes Symbol über symbolSvg, Reihenfolge Akkord · Symbol · Taktstrich", () => {
  let n = 0;
  for (const z of kdZeilen()) {
    const opts = { keySig: z.k.sig };
    const row = chordRowSvg(z.chords, z.clef, opts);
    let erwartet = "";
    z.chords.forEach((c, i) => {
      const x = KADENZ_X[i];
      if (c) erwartet += chordSvg(c.notes, z.clef, x, opts) + symbolSvg(c.symbol, x, { notes: c.notes, clef: z.clef, keySig: z.k.sig });
      else erwartet += `<text class="kd-luecke" x="${symbolX(x)}" y="${SYMBOL_Y}">?</text>`;
      erwartet += barSvg(x + KADENZ_STEP / 2);
    });
    assert.equal(row, erwartet, `${z.k.name} ${z.clef} ${z.fehlt}`);
    assert.equal(chordGroups(row).length, z.fehlt === null ? 4 : 3);
    n++;
  }
  assert.equal(n, 90);
  // Symbol fehlt → nur der Akkord
  const ohne = chordRowSvg([{ notes: kdZeilen()[0].ch[0] }, { notes: kdZeilen()[0].ch[1] }], "treble");
  assert.ok(!ohne.includes("dk-satz-symbol"));
  assert.equal(chordGroups(ohne).length, 2);
});

test("chordRowSvg: Lücke mit „?“ an symbolX(x) in der Höhe der Symbole; gap \"\" ohne Text; bars false ohne Taktstriche", () => {
  const [c, f, g] = kdKadenz(tonarten(7)[0], "treble");
  const row = chordRowSvg([{ notes: c, symbol: "C" }, null, { notes: g, symbol: "G" }, { notes: c, symbol: "C" }], "treble");
  const luecke = [...row.matchAll(/<text class="kd-luecke" x="([-\d.]+)" y="([-\d.]+)">([^<]*)<\/text>/g)];
  assert.equal(luecke.length, 1);
  assert.equal(+luecke[0][1], symbolX(KADENZ_X[1]));
  assert.equal(+luecke[0][1], KADENZ_X[1] - 10.28, "linksbündig mit dem gedachten Kopf");
  assert.equal(+luecke[0][2], SYMBOL_Y);
  assert.equal(luecke[0][3], "?");
  // kein Kopf in der Lücke
  assert.ok(!chordGroups(row).some((gr) => gr.includes(`M${KADENZ_X[1] + 10.28} `)));
  assert.equal(chordGroups(row).length, 3);
  // ohne Text, ohne Taktstriche
  assert.ok(!chordRowSvg([{ notes: c }, null], "treble", { gap: "" }).includes("kd-luecke"));
  assert.equal(barXs(chordRowSvg([{ notes: c }, { notes: f }], "treble", { bars: false })).length, 0);
  assert.equal(barXs(chordRowSvg([{ notes: c }, { notes: f }], "treble")).length, 2);
  // maskiert
  assert.ok(chordRowSvg([null], "treble", { gap: "<b>" }).includes(">&lt;b&gt;</text>"));
  // ungültig
  assert.throws(() => chordRowSvg([], "treble"));
  assert.throws(() => chordRowSvg([null, null, null, null, null], "treble"));
  assert.throws(() => chordRowSvg("C F G C", "treble"));
});

test("Kadenz-Zeile: mit Vorzeichnung kein Vorzeichen an einer Note (alle 15 Tonarten, beide Schlüssel); ohne Vorzeichnung schon", () => {
  let mitAcc = 0;
  for (const z of kdZeilen()) {
    assert.ok(!chordRowSvg(z.chords, z.clef, { keySig: z.k.sig }).includes('class="acc"'), `${z.k.name} ${z.clef}`);
    if (z.k.sig && z.fehlt === null) {
      // Gegenprobe: dieselbe ganze Kadenz ohne Vorzeichnung trägt Vorzeichen an den Noten (I, IV, V enthalten alle
      // sieben Töne der Tonleiter)
      assert.ok(chordRowSvg(z.chords, z.clef).includes('class="acc"'), `${z.k.name} ${z.clef} ohne Vorzeichnung`);
      mitAcc++;
    }
  }
  assert.equal(mitAcc, 28);
});

// Messung vom 15.12.2026 (PLAN Welle Kadenz, „Umgesetzt AP 1“): Chromium 158, Schriften der App (Outfit, Noto Music),
// Tinte 4-fach (Pixel heller als 250 zählen nicht), 90 Zeilen bei vz 7 je bei 288 und 388 px Breite; kleinster Abstand
// der Tinte in Einheiten der viewBox. Breite der breitesten Symbol-Tinte („Ges“): 28,18.
const KADENZ_GEMESSEN = Object.freeze({ vorzeichnungKopf: 17.77, symbolSymbol: 27.76, symbolTaktstrich: 21.69, kopfTaktstrich: 16.42, kopfSymbol: 12.65, ausserhalb: 0, symbolBreite: 28.18 });

test("Kadenz-Zeile: Maße aus der Messung – je mindestens 3 frei, und die Konstanten passen noch zu den gemessenen Zahlen", () => {
  Object.entries(KADENZ_GEMESSEN).forEach(([k, v]) => { if (k !== "ausserhalb" && k !== "symbolBreite") assert.ok(v >= 3, k); });
  assert.equal(KADENZ_GEMESSEN.ausserhalb, 0);
  // Ohne Browser, waagrecht (eine untere Schranke des Abstands der Tinte), über alle 90 Zeilen:
  let kopfTakt = Infinity, vzKopf = Infinity, symSym = Infinity, n = 0;
  for (const z of kdZeilen()) {
    const svg = staffSvg(z.clef, chordRowSvg(z.chords, z.clef, { keySig: z.k.sig }), { keySig: z.k.sig, width: KADENZ_W });
    const bars = barXs(svg);
    const groups = chordGroups(svg);
    const cols = groups.map((gr) => {
      const heads = [...gr.matchAll(/<path class="notehead open" d="M([-\d.]+) ([-\d.]+)A10\.28/g)].map((m) => ({ r: +m[1], l: +m[1] - 20.56, y: +m[2] }));
      const ledgers = [...gr.matchAll(/<line class="ledger" x1="([-\d.]+)" x2="([-\d.]+)" y1="([-\d.]+)"/g)].map((m) => ({ l: +m[1], r: +m[2], y: +m[3] }));
      const all = [...heads, ...ledgers];
      heads.forEach((h) => assert.ok(h.y >= 0 && h.y <= STAFF_H, "Kopf in der viewBox"));
      return { l: Math.min(...all.map((e) => e.l)), r: Math.max(...all.map((e) => e.r)), hl: Math.min(...heads.map((e) => e.l)), hr: Math.max(...heads.map((e) => e.r)) };
    });
    // Köpfe ↔ jeder Taktstrich (1,8 stark); Hilfslinien liegen unter bzw. über dem Taktstrich, waagrecht trotzdem ≥ 3
    const frei = (l, r, b) => (l > b ? l - (b + 0.9) : (b - 0.9) - r);
    for (const c of cols) for (const b of bars) {
      kopfTakt = Math.min(kopfTakt, frei(c.hl, c.hr, b));
      assert.ok(frei(c.l, c.r, b) >= 3, `${z.k.name} ${z.clef}: Hilfslinie ↔ Taktstrich`);
    }
    // Vorzeichnung ↔ erste Säule (rechte Kante des Kastens der Glyphe: ♯ 12,1, ♭ 11,0 nach x, wie ACC_RIGHT)
    const ks = keySigPos(z.clef, z.k.sig);
    // die erste Säule ist immer die I. Stufe (es fehlt nur IV oder V), cols[0] ist also immer ihr Akkord
    assert.ok(z.chords[0] !== null && groups.length === (z.fehlt === null ? 4 : 3));
    if (ks.length) {
      const last = Math.max(...ks.map((k) => k.x + (k.sharp ? 12.1 : 11.0)));
      vzKopf = Math.min(vzKopf, cols[0].l - last);
    }
    // Symbole: rechte Kante = x + SYMBOL_INK.left + gemessene Breite, linke Kante der nächsten = x + SYMBOL_INK.left
    const syms = [...svg.matchAll(/<text class="(?:dk-satz-symbol|kd-luecke)" x="([-\d.]+)"/g)].map((m) => +m[1]);
    assert.equal(syms.length, 4);
    for (let i = 0; i + 1 < syms.length; i++) symSym = Math.min(symSym, syms[i + 1] - (syms[i] + KADENZ_GEMESSEN.symbolBreite));
    assert.ok(syms[3] + SYMBOL_INK.left + KADENZ_GEMESSEN.symbolBreite <= KADENZ_W, "letztes Symbol in der viewBox");
    assert.ok(syms[0] + SYMBOL_INK.left >= 0);
    n++;
  }
  assert.equal(n, 90);
  // jede untere Schranke mindestens 3; sie liegt höchstens 1 über der Messung (sonst passen Konstanten und Messung
  // nicht mehr zusammen: nach einer Änderung an KADENZ_X/KADENZ_STEP neu messen und die Zahlen oben eintragen)
  for (const [geo, gem, name] of [[kopfTakt, KADENZ_GEMESSEN.kopfTaktstrich, "Kopf ↔ Taktstrich"], [vzKopf, KADENZ_GEMESSEN.vorzeichnungKopf, "Vorzeichnung ↔ Kopf"], [symSym, KADENZ_GEMESSEN.symbolSymbol, "Symbol ↔ Symbol"]]) {
    assert.ok(geo >= 3, `${name}: ${geo}`);
    assert.ok(Math.abs(geo - gem) <= 1, `${name}: berechnet ${geo}, gemessen ${gem}`);
  }
});

// Prüfung AP 1, B1: ein Eintrag mit leerem notes ist eine Lücke wie null (kein chordSvg mit leerer Säule)
test("chordRowSvg: Eintrag { notes: [] } ist eine Lücke wie null – genau ein „?“, eine Säule weniger", () => {
  const [c, f, g] = kdKadenz(tonarten(7)[0], "treble");
  const voll = chordRowSvg([{ notes: c }, { notes: f }, { notes: g }, { notes: c }], "treble");
  for (const leer of [{ notes: [] }, { notes: [], symbol: "F" }, null]) {
    const row = chordRowSvg([{ notes: c }, leer, { notes: g }, { notes: c }], "treble");
    assert.equal((row.match(/class="kd-luecke"/g) || []).length, 1, JSON.stringify(leer));
    assert.equal(chordGroups(row).length, chordGroups(voll).length - 1, JSON.stringify(leer));
    assert.equal(row, chordRowSvg([{ notes: c }, null, { notes: g }, { notes: c }], "treble"));
  }
});
