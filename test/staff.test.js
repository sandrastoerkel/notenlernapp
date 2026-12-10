import { test } from "node:test";
import assert from "node:assert/strict";
import { N, range, staffPos } from "../src/music.js";
import { noteSvg, noteheadSvg, staffSvg, pianoSvg, restSvg, glyphSvg, keySigSvg, KEYSIG_DY, ACC_DY, ACC_SIZE, NAT_SIZE, HEAD, GLYPHS, BASS_CLEF_PATH, FLAG_OUTLINES, FLAG_BOX } from "../src/staff.js";

const count = (s, re) => (s.match(re) || []).length;

const S = 12, TOP = 34, BOTTOM = TOP + 4 * S, W = 320, H = 122, X0 = 18, X1 = 302, MID = TOP + 2 * S;
const attr = (svg, sel, name) => { const m = svg.match(new RegExp(`<${sel}[^>]*?\\s${name}="([^"]*)"`)); return m && m[1]; };

// Zeile ohne Noten: Linien wie in der ersten Fassung. Der Bassschlüssel ist der Umriss fClef aus Bravura
// (1000 Einheiten pro em = 4 LA, also Maßstab 12/250 = 0,048, y gespiegelt), Ursprung auf der F-Linie;
// der Violinschlüssel ist unverändert die Glyphe aus Noto Music.
function expectedStaff(clef, inner, extraCls) {
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Notenzeile" class="${extraCls || ""}">`;
  for (let i = 0; i < 5; i++) s += `<line class="staff-line" x1="${X0}" x2="${X1}" y1="${TOP + i * S}" y2="${TOP + i * S}"/>`;
  s += clef === "treble"
    ? `<text class="clef" x="22" y="${BOTTOM}" font-size="${S * 4.2}">𝄞</text>`
    : `<path class="clef" transform="translate(26 ${TOP + S}) scale(0.048 -0.048)" d="${BASS_CLEF_PATH}"/>`;
  return s + inner + "</svg>";
}

test("Bassschlüssel: Ursprung der Bravura-Glyphe auf der F-Linie, Kopf und Punkte daran ausgerichtet", () => {
  const svg = staffSvg("bass", "");
  const m = svg.match(/<path class="clef" transform="translate\(([\d.]+) ([\d.]+)\) scale\(([\d.]+) (-[\d.]+)\)"/);
  assert.ok(m, "Bassschlüssel als <path class=\"clef\">");
  // F-Linie = zweite Linie von oben
  assert.equal(Number(m[2]), TOP + S);
  // 1 em = 1000 Einheiten = 4 Linienabstände
  assert.equal(Number(m[3]), S / 250);
  assert.equal(Number(m[4]), -S / 250);
  // Umriss in Schrifteinheiten: Punkte mit Mitte bei y = ±125 (halber LA über/unter der F-Linie),
  // Kopf um y ≈ 0, Ende des Bogens bei −635 (2,54 LA unter der F-Linie, über der untersten Linie bei −750)
  const nums = BASS_CLEF_PATH.match(/-?\d+/g).map(Number);
  const ys = nums.filter((_, i) => i % 2 === 1);
  assert.equal(Math.min(...ys), -635);
  assert.equal(Math.max(...ys), 262);
  assert.ok(BASS_CLEF_PATH.includes("M629 180C598 180 574 156 574 125"));
  assert.ok(BASS_CLEF_PATH.includes("M630 -71C599 -71 576 -94 576 -125"));
  assert.ok(BASS_CLEF_PATH.includes("C186 -110 229 -66 229 -4"));
  // kein Text-Glyph mehr für den Bassschlüssel
  assert.ok(!svg.includes("𝄢"));
});

test("staffSvg: Linien und Schlüsselhöhe (gemessen gegen Verovio/Bravura)", () => {
  for (const clef of ["treble", "bass"]) {
    assert.equal(staffSvg(clef, "<g/>"), expectedStaff(clef, "<g/>"));
    assert.equal(staffSvg(clef, "", "ok"), expectedStaff(clef, "", "ok"));
    assert.equal(staffSvg(clef, "", { cls: "bad" }), expectedStaff(clef, "", "bad"));
  }
});

// Die Notenköpfe waren in der ersten Fassung 1,08 × 0,83 Linienabstände groß (zu flach); gemessen gegen
// Verovio 6.4.1 mit Bravura ist ein schwarzer Kopf 1,18 × 1,00 groß und um 31° gekippt.
test("noteSvg: Notenkopf, Hals und Vorzeichen nach Referenzmaßen", () => {
  const notes = [...range(N("A", 1), N("E", 6)), N("F", 4, 1), N("H", 4, -1), N("D", 5, -1), N("C", 4, 1), N("H", 3, -1), N("A", 5, -1), N("H", 5, 1), N("E", 2, -1), N("D", 4, 1)];
  for (const clef of ["treble", "bass"]) {
    for (const n of notes) {
      const p = staffPos(n, clef), cy = BOTTOM - p * (S / 2), svg = noteSvg(n, clef, 170);
      assert.ok(svg.includes(`<ellipse class="notehead" cx="170" cy="${cy}" rx="${HEAD.rx}" ry="${HEAD.ry}" transform="rotate(${HEAD.rot} 170 ${cy})"/>`));
      // Hals bündig mit der Außenkante des Kopfes, mindestens 3,5 Linienabstände lang, bei Noten
      // außerhalb der Zeile bis zur Mittellinie
      const up = p < 4, x1 = +attr(svg, 'line class="stem"', "x1"), y2 = +attr(svg, 'line class="stem"', "y2");
      assert.equal(x1, up ? 176.2 : 163.8);
      assert.equal(Math.abs(y2 - cy), Math.max(42, Math.abs(cy - MID)));
      if (Math.abs(cy - MID) > 42) assert.equal(y2, MID);
      for (const cls of [undefined, "", "ok", "bad", "ghost"]) assert.ok(noteSvg(n, clef, 170, cls).startsWith(`<g class="note ${cls || ""}">`));
      if (n.acc) {
        const sharp = n.acc > 0;
        // mit Hilfslinie 1,9 weiter links (Verovio hält das Vorzeichen von der Hilfslinie frei)
        const ax = Math.round(((sharp ? 148 : 149) - (p <= -2 || p >= 10 ? 1.9 : 0)) * 100) / 100;
        assert.ok(svg.includes(`<text class="acc" x="${ax}" y="${cy + (sharp ? ACC_DY.sharp : ACC_DY.flat)}">${sharp ? "♯" : "♭"}</text>`));
      }
    }
  }
  assert.equal(ACC_SIZE, 44);
});

// Ganze Note: Kopf 1,71 LA breit statt 1,19. Vorzeichen und Hilfslinien richten sich nach der Kopfbreite
// (Verovio 6.4.1/Bravura: Vorzeichen 0,25 LA vor dem Kopf, Hilfslinie 0,25–0,27 LA über den Kopf hinaus).
test("noteSvg: Vorzeichen und Hilfslinien der ganzen Note nach Kopfbreite", () => {
  const accX = (svg) => +attr(svg, 'text class="acc"', "x");
  const ledgerX = (svg) => [+attr(svg, 'line class="ledger"', "x1"), +attr(svg, 'line class="ledger"', "x2")];
  for (const [n, clef] of [[N("C", 4, 1), "treble"], [N("A", 5, -1), "treble"], [N("E", 2, -1), "bass"], [N("F", 4, 1), "treble"], [N("H", 4, -1), "treble"]]) {
    const q = noteSvg(n, clef, 170), w = noteSvg(n, clef, 170, "", { value: 1 }), h = noteSvg(n, clef, 170, "", { value: 2 });
    // halbe und Viertelnote unverändert, ganze Note 3,15 weiter links (halbe Kopfbreite 10,28 statt 7,13)
    assert.equal(accX(h), accX(q));
    assert.equal(accX(w), Math.round((accX(q) - 3.15) * 100) / 100);
    // Abstand rechte Kante des Vorzeichens (♯ 12,1, ♭ 11,0) zum Kopf (170 − 10,28) etwa 0,25 LA
    // Abstand rechte Kante des Vorzeichens zum Kopf: 0,25 LA, mit Hilfslinie etwa 0,4 LA
    const gap = (170 - 10.28) - (accX(w) + (n.acc > 0 ? 12.1 : 11.0)), led = w.includes('class="ledger"');
    assert.ok(led ? gap > 0.36 * S && gap < 0.44 * S : gap > 0.2 * S && gap < 0.3 * S, String(gap));
  }
  // Hilfslinie: ganze Note 13,4 zu jeder Seite (2,23 LA lang), schwarze und halbe Köpfe 11
  assert.deepEqual(ledgerX(noteSvg(N("C", 4), "treble", 170, "", { value: 1 })), [156.6, 183.4]);
  assert.deepEqual(ledgerX(noteSvg(N("A", 5), "treble", 170, "", { value: 1 })), [156.6, 183.4]);
  assert.deepEqual(ledgerX(noteSvg(N("E", 2), "bass", 170, "", { value: 1 })), [156.6, 183.4]);
  for (const value of [2, 4, 8, 16]) assert.deepEqual(ledgerX(noteSvg(N("C", 4), "treble", 170, "", { value })), [159, 181]);
  assert.equal(count(noteSvg(N("C", 6), "treble", 170, "", { value: 1 }), /x1="156.6" x2="183.4"/g), 2);
});

// Mit Hilfslinie (durch den Kopf oder direkt daneben) steht das Vorzeichen 0,38–0,40 LA vor dem Kopf und
// berührt die Hilfslinie nicht (Verovio 6.4.1, Bravura und Leipzig); ohne Hilfslinie unverändert.
test("noteSvg: Vorzeichen bei Hilfslinien frei von der Hilfslinie", () => {
  const accX = (svg) => +attr(svg, 'text class="acc"', "x");
  const right = { 1: 12.1, [-1]: 11.0 };
  for (const value of [1, 2, 4, 8]) {
    const half = value === 1 ? 10.28 : 7.13;
    for (const [n, clef] of [[N("C", 4, 1), "treble"], [N("H", 3, -1), "treble"], [N("A", 3, 1), "treble"], [N("A", 5, -1), "treble"], [N("H", 5, -1), "treble"], [N("D", 6, 1), "treble"], [N("E", 2, -1), "bass"], [N("D", 2, 1), "bass"], [N("D", 4, 1), "bass"]]) {
      const svg = noteSvg(n, clef, 170, "", { value }), x2 = right[n.acc] + accX(svg);
      const ledgerX1 = Math.min(...[...svg.matchAll(/class="ledger" x1="([\d.]+)"/g)].map((m) => +m[1]));
      const gap = 170 - half - x2;
      assert.ok(gap > 0.36 * S && gap < 0.44 * S, `${value} ${n.letter}${n.octave} ${gap}`);
      assert.ok(ledgerX1 - x2 > 0.05 * S, `${value} ${n.letter}${n.octave} Hilfslinie`);
    }
  }
  // ohne Hilfslinie byte-gleich wie vorher
  assert.equal(accX(noteSvg(N("G", 5, 1), "treble", 170)), 148);
  assert.equal(accX(noteSvg(N("D", 4, 1), "treble", 170)), 148);
  assert.equal(accX(noteSvg(N("F", 2, 1), "bass", 170)), 148);
  assert.equal(accX(noteSvg(N("H", 3, -1), "bass", 170)), 149);
  assert.equal(accX(noteSvg(N("C", 4, 1), "treble", 170)), 146.1);
});

test("staffSvg: fünf Linien und Schlüssel", () => {
  const t = staffSvg("treble", "");
  assert.equal(count(t, /class="staff-line"/g), 5);
  assert.ok(t.includes("𝄞"));
  const b = staffSvg("bass", "");
  assert.equal(count(b, /class="staff-line"/g), 5);
  assert.ok(b.includes('<path class="clef"'));
  assert.equal(GLYPHS.treble, "𝄞");
  assert.equal(GLYPHS.bass, "𝄢");
});

test("staffSvg: Höhe und Vorzeichen", () => {
  assert.ok(staffSvg("treble", "", { height: 160 }).startsWith('<svg viewBox="0 0 320 160"'));
  assert.ok(staffSvg("treble", "", { height: 80 }).startsWith('<svg viewBox="0 0 320 122"'));
  assert.equal(count(staffSvg("treble", "", { keySig: 3 }), /class="keysig"[^>]*>♯/g), 3);
  assert.equal(count(staffSvg("bass", "", { keySig: -7 }), /class="keysig"[^>]*>♭/g), 7);
  assert.equal(keySigSvg("treble", 0), "");
  assert.equal(keySigSvg("treble", undefined), "");
  // Fis steht im Violinschlüssel auf der obersten Linie (y = 34), im Bassschlüssel auf der vierten (y = 46);
  // die Grundlinie des ♯ liegt KEYSIG_DY.sharp (6) tiefer, damit die Glyphenmitte auf der Linie sitzt
  assert.ok(keySigSvg("treble", 1).includes('y="40"'));
  assert.ok(keySigSvg("bass", 1).includes('y="52"'));
  // B steht im Violinschlüssel auf der Mittellinie (y = 58); Bauch und Loch des ♭ sitzen dort (Grundlinie 63,5)
  assert.ok(keySigSvg("treble", -1).includes('y="63.5"'));
  // Bass-Vorzeichen beginnen weiter rechts als im Violinschlüssel (Abstand zu den Punkten des Schlüssels)
  assert.ok(xs(keySigSvg("bass", 1))[0] > xs(keySigSvg("treble", 1))[0]);
});

// Erwartete Lage aller Vorzeichen, aus den Notennamen abgeleitet (Standardnotation):
// Violinschlüssel ♯ f'' c'' g'' d'' a' e'' h', ♭ h' e'' a' d'' g' c'' f';
// Bassschlüssel dasselbe Muster zwei Oktaven tiefer (f c g d A e H bzw. H e A d G c F).
const KEYSIG_NOTES = {
  treble: {
    sharps: [N("F", 5), N("C", 5), N("G", 5), N("D", 5), N("A", 4), N("E", 5), N("H", 4)],
    flats: [N("H", 4), N("E", 5), N("A", 4), N("D", 5), N("G", 4), N("C", 5), N("F", 4)],
  },
  bass: {
    sharps: [N("F", 3), N("C", 3), N("G", 3), N("D", 3), N("A", 2), N("E", 3), N("H", 2)],
    flats: [N("H", 2), N("E", 3), N("A", 2), N("D", 3), N("G", 2), N("C", 3), N("F", 2)],
  },
};
const ys = (svg) => [...svg.matchAll(/y="([-\d.]+)"/g)].map((m) => +m[1]);
const xs = (svg) => [...svg.matchAll(/x="([-\d.]+)"/g)].map((m) => +m[1]);

test("keySigSvg: Reihenfolge und Lage aller Vorzeichen in beiden Schlüsseln", () => {
  for (const clef of ["treble", "bass"]) {
    for (const [kind, sign, count] of [["sharps", "♯", 7], ["flats", "♭", -7]]) {
      const svg = keySigSvg(clef, count);
      const dy = count > 0 ? KEYSIG_DY.sharp : KEYSIG_DY.flat;
      const expected = KEYSIG_NOTES[clef][kind].map((n) => BOTTOM - staffPos(n, clef) * (S / 2) + dy);
      assert.deepEqual(ys(svg), expected, `${clef} ${kind}`);
      assert.equal(svg.match(/[♯♭]/g).join(""), sign.repeat(7));
      // von links nach rechts in gleichmäßigem Abstand hinter dem Schlüssel
      const x = xs(svg);
      assert.ok(x[0] > 40 && x[0] < 80);
      for (let i = 1; i < x.length; i++) assert.ok(x[i] > x[i - 1]);
      // weniger Vorzeichen = Anfang derselben Reihe
      assert.deepEqual(ys(keySigSvg(clef, count > 0 ? 3 : -3)), expected.slice(0, 3));
    }
  }
  // das Fes im Bassschlüssel liegt unter der untersten Linie
  assert.equal(staffPos(N("F", 2), "bass"), -1);
  assert.equal(ys(keySigSvg("bass", -7))[6], BOTTOM + 6 + KEYSIG_DY.flat);
});

test("noteSvg: Hilfslinien, Hals, Vorzeichen", () => {
  assert.equal(count(noteSvg(N("C", 4), "treble", 170), /class="ledger"/g), 1);
  assert.equal(count(noteSvg(N("E", 4), "treble", 170), /class="ledger"/g), 0);
  assert.equal(count(noteSvg(N("A", 5), "treble", 170), /class="ledger"/g), 1);
  assert.equal(count(noteSvg(N("C", 6), "treble", 170), /class="ledger"/g), 2);
  // Hals nach oben (rechts vom Kopf) bei Position < 4, sonst nach unten (links)
  assert.ok(noteSvg(N("G", 4), "treble", 170).includes('class="stem" x1="176.2"'));
  assert.ok(noteSvg(N("H", 4), "treble", 170).includes('class="stem" x1="163.8"'));
  assert.ok(noteSvg(N("F", 4, 1), "treble", 170).includes(">♯<"));
  assert.ok(noteSvg(N("H", 4, -1), "treble", 170).includes(">♭<"));
});

test("noteSvg: Notenwerte und ohne Hals", () => {
  const n = N("G", 4);
  const whole = noteSvg(n, "treble", 170, "", { value: 1 });
  assert.equal(count(whole, /class="stem"/g), 0);
  assert.ok(whole.includes('class="notehead open"'));
  // hohle Köpfe: Fläche mit Loch (zwei Teilpfade)
  assert.equal(count(attr(whole, 'path class="notehead open"', "d"), /M/g), 2);
  const half = noteSvg(n, "treble", 170, "", { value: 2 });
  assert.equal(count(half, /class="stem"/g), 1);
  assert.ok(half.includes('class="notehead open"'));
  assert.equal(noteSvg(n, "treble", 170, "", { value: 4 }), noteSvg(n, "treble", 170));
  const bare = noteSvg(n, "treble", 170, "", { value: 8, stemless: true });
  assert.equal(count(bare, /class="stem"|class="flag"/g), 0);
});

// Korrektur iPhone (10.12.2026, K1): Fähnchen als Umriss aus Bravura (vorher Zeichen U+1D16E/U+1D16F, die Safari nicht
// zeichnet). Gefüllte Fläche (aus den Punkten des Pfads, die Umrisse haben Punkte an den Extrema) wie die alte Glyphe:
// links an der linken Halskante, Breite und Höhe aus FLAG_BOX, oben bzw. unten am Halsende.
const flagInk = (svg) => {
  const m = svg.match(/<path class="flag" transform="translate\(([-\d.]+) ([-\d.]+)\) scale\(([-\d.]+) ([-\d.]+)\)" d="([^"]+)"\/>/);
  assert.ok(m, "Fähnchen als <path> mit translate und scale");
  const [tx, ty, sx, sy] = m.slice(1, 5).map(Number);
  const nums = [], d = m[5];
  // Befehle M, C, L: Paare; V: nur y; H: nur x (relativ kommt nicht vor)
  let x = 0, y = 0;
  for (const [, c, args] of d.matchAll(/([MCLVHZ])([^MCLVHZ]*)/g)) {
    const v = args.trim() ? args.trim().split(/\s+/).map(Number) : [];
    if (c === "V") { y = v[0]; nums.push([x, y]); } else if (c === "H") { x = v[0]; nums.push([x, y]); }
    else for (let i = 0; i < v.length; i += 2) { x = v[i]; y = v[i + 1]; nums.push([x, y]); }
  }
  const X = nums.map(([px]) => tx + px * sx), Y = nums.map(([, py]) => ty + py * sy);
  return { x0: Math.min(...X), x1: Math.max(...X), y0: Math.min(...Y), y1: Math.max(...Y), d, sx, sy };
};
test("noteSvg: Fähnchen als Bravura-Umriss rechts vom Hals, Lage und Größe wie die bisherige Glyphe", () => {
  assert.deepEqual(FLAG_BOX, { 8: { w: 13.15, h: 36 }, 16: { w: 13.73, h: 39.26 } });
  assert.equal(GLYPHS.flags, undefined, "keine Fähnchen-Zeichen mehr");
  for (const clef of ["treble", "bass"]) for (const [n, up] of clef === "treble"
    ? [[N("G", 4), true], [N("E", 4), true], [N("A", 3), true], [N("D", 5), false], [N("F", 5), false], [N("C", 6), false]]
    : [[N("H", 2), true], [N("G", 2), true], [N("F", 3), false], [N("E", 4), false]]) {
    for (const v of [8, 16]) {
      const svg = noteSvg(n, clef, 170, "", { value: v });
      assert.equal(count(svg, /class="flag"/g), 1, "ein Umriss, bei Sechzehnteln mit zwei Fähnchen");
      assert.ok(!svg.includes("<text"), "kein Zeichen");
      const sx = +attr(svg, 'line class="stem"', "x1"), y1 = +attr(svg, 'line class="stem"', "y1"), y2 = +attr(svg, 'line class="stem"', "y2");
      assert.equal(y2 < y1, up, "Halsrichtung");
      const f = flagInk(svg), b = FLAG_BOX[v], key = `${v}${up ? "up" : "down"}`;
      assert.equal(f.d, FLAG_OUTLINES[key].d, key);
      const near = (a, e, what) => assert.ok(Math.abs(a - e) < 0.06, `${clef} ${key} ${what}: ${a} statt ${e}`);
      near(f.x0, sx - 0.9, "linke Kante an der linken Halskante");
      near(f.x1 - f.x0, b.w, "Breite");
      near(f.y1 - f.y0, b.h, "Höhe");
      if (up) near(f.y0, y2, "Oberkante am Halsende"); else near(f.y1, y2, "Unterkante am Halsende");
      // Schrift-y nach oben, SVG nach unten: senkrecht gespiegelt, nicht verzerrt über 13 % hinaus
      assert.ok(f.sx > 0 && f.sy < 0, key);
      assert.ok(f.sx / -f.sy > 0.95 && f.sx / -f.sy < 1.14, `${key}: ${f.sx / -f.sy}`);
    }
  }
  // Umrisse wie aus Bravura 1.482 ausgelesen: Box und Punkte stimmen überein, Hals nach oben hängt nach unten und umgekehrt
  for (const [k, o] of Object.entries(FLAG_OUTLINES)) {
    const f = flagInk(`<path class="flag" transform="translate(0 0) scale(1 1)" d="${o.d}"/>`);
    assert.deepEqual([f.x0, f.y0], [o.box[0], o.box[1]], k);
    assert.ok(f.x1 === o.box[2] && Math.abs(f.y1 - o.box[3]) <= 1, k);
    assert.equal(o.box[1] < -700, k.endsWith("up"), k);
  }
  // mit Fähnchen reicht der Hals einer Note außerhalb der Zeile einen halben Linienabstand über die Mittellinie
  const low = noteSvg(N("A", 3), "treble", 170, "", { value: 8 });
  assert.equal(+attr(low, 'line class="stem"', "y2"), MID - 6);
  assert.equal(+attr(noteSvg(N("A", 3), "treble", 170), 'line class="stem"', "y2"), MID);
});

test("restSvg: Lage der Pausen (gemessen gegen Verovio/Bravura)", () => {
  for (const v of [4, 8, 16]) {
    const r = restSvg(v, 100);
    assert.ok(r.includes('class="rest"'));
    assert.ok(r.includes(GLYPHS.rests[v]));
  }
  // Grundlinie so, dass die Glyphenmitte bei 2,0 / 2,13 / 2,625 Linienabständen unter der obersten Linie liegt
  const y = (v) => +attr(restSvg(v, 100), 'text class="rest"', "y");
  assert.equal(y(4), Math.round((TOP + 2 * S + 500.5 * 0.048) * 10) / 10);
  assert.equal(y(8), Math.round((TOP + 2.13 * S + 499.5 * 0.048) * 10) / 10);
  assert.equal(y(16), Math.round((TOP + 2.625 * S + 499.5 * 0.048) * 10) / 10);
  // ganze Pause hängt an der vierten Linie, halbe sitzt auf der Mittellinie
  const whole = restSvg(1, 100), half = restSvg(2, 100);
  assert.ok(whole.startsWith('<rect class="rest"') && half.startsWith('<rect class="rest"'));
  assert.equal(+attr(whole, "rect", "y"), TOP + S - 0.5);
  assert.equal(+attr(half, "rect", "y") + +attr(half, "rect", "height"), MID);
  assert.equal(+attr(whole, "rect", "width"), 14);
  // unbekannter Wert → Viertelpause
  assert.equal(restSvg(3, 100), restSvg(4, 100));
});

test("glyphSvg und Glyphentabelle", () => {
  assert.equal(GLYPHS.rests[1], "\u{1D13B}");
  assert.equal(GLYPHS.notes[16], "\u{1D161}");
  assert.equal(glyphSvg("𝄞", 10, 20, 30), '<text class="glyph" x="10" y="20" font-size="30">𝄞</text>');
});

test("pianoSvg: 13 Tasten, Fis = 6 genau einmal", () => {
  const p = pianoSvg();
  assert.equal(count(p, /<rect/g), 13);
  assert.equal(count(p, /data-semi="6"/g), 1);
  assert.equal(count(p, /data-semi="0"/g), 2);
});

test("pianoSvg mit Parametern: zwei Oktaven, nicht anklickbar, markierte Tasten (Hilfen)", () => {
  // ohne Parameter wie bisher (anklickbar, data-semi, keine data-midi)
  assert.ok(!pianoSvg().includes("data-midi") && !pianoSvg().includes("keys-static"));
  assert.equal(pianoSvg({}), pianoSvg());
  const p = pianoSvg({ from: 60, octaves: 2, marks: [64, 70], interactive: false });
  assert.equal(count(p, /class="wkey/g), 15);
  assert.equal(count(p, /class="bkey/g), 10);
  assert.ok(p.includes('class="keys-static keys-wide"') && !p.includes("data-semi"));
  assert.ok(p.includes('data-midi="60" data-id="w0"') && p.includes('data-midi="84" data-id="w14"'));
  assert.deepEqual([...p.matchAll(/class="[wb]key mark" data-midi="(\d+)"/g)].map((m) => +m[1]), [64, 70]);
  assert.equal(count(p, /class="klabel mark"/g), 1);
  // weiße Tasten mit Buchstaben C … H, C … H, C
  assert.deepEqual([...p.matchAll(/class="klabel[^"]*"[^>]*>([A-H])</g)].map((m) => m[1]).join(""), "CDEFGAHCDEFGAHC");
  // alle 25 Töne c' … c''' genau einmal
  assert.deepEqual([...p.matchAll(/data-midi="(\d+)"/g)].map((m) => +m[1]).sort((a, b) => a - b), Array.from({ length: 25 }, (_, i) => 60 + i));
});

test("noteheadSvg: derselbe Kopf wie in noteSvg, für jeden Notenwert", () => {
  const cy = BOTTOM - staffPos(N("G", 4), "treble") * (S / 2);
  assert.equal(noteheadSvg(170, cy), `<ellipse class="notehead" cx="170" cy="${cy}" rx="${HEAD.rx}" ry="${HEAD.ry}" transform="rotate(${HEAD.rot} 170 ${cy})"/>`);
  for (const value of [1, 2, 4, 8, 16]) {
    const head = noteheadSvg(170, cy, value);
    assert.ok(noteSvg(N("G", 4), "treble", 170, "", { value }).includes(head), String(value));
    assert.equal(head.includes("open"), value <= 2, String(value));
  }
});

test("pianoSvg: gezählte Tasten (counts) mit Zahl, auch schwarze", () => {
  const h = pianoSvg({ from: 60, octaves: 1, marks: [64, 67], counts: [[65, 1], [66, 2], [67, 3]], interactive: false });
  assert.ok(h.includes('class="wkey count" data-midi="65"'));
  assert.ok(h.includes('class="bkey count" data-midi="66"'));
  assert.ok(h.includes('class="wkey mark count" data-midi="67"'));
  assert.ok(h.includes('class="wkey mark" data-midi="64"'));
  assert.deepEqual([...h.matchAll(/class="kcount( on-black)?"[^>]*>(\d)</g)].map((m) => [m[2], !!m[1]]), [["1", false], ["3", false], ["2", true]]);
  // ohne counts wie bisher
  assert.ok(!pianoSvg({ from: 60, octaves: 1, interactive: false }).includes("count"));
  assert.ok(!pianoSvg().includes("count"));
});

// Welle 10, A3: Auflösungszeichen ♮ (Noto Music U+266E bei NAT_SIZE 46px). Gemessen gegen Verovio 6.4.1/Bravura:
// 2,70 LA hoch, 1,36 LA über und 1,34 LA unter der Linie, 0,245 LA vor dem Kopf (mit Hilfslinie 0,39).
test("noteSvg mit natural: ♮ an der Stelle der Vorzeichen, Lage und Größe wie Bravura", () => {
  const NAT = { right: 226, top: 486, bottom: -221 }; // Tinte der Glyphe in 1/1000 em (fontTools)
  assert.equal(NAT_SIZE, 46);
  assert.equal(ACC_DY.natural, 6);
  assert.equal(ACC_DY.sharp, KEYSIG_DY.sharp);
  assert.equal(ACC_DY.flat, KEYSIG_DY.flat);
  const em = NAT_SIZE / 1000;
  // Höhe 2,70 LA ± 0,05
  assert.ok(Math.abs(((NAT.top - NAT.bottom) * em) / S - 2.70) < 0.05);
  for (const value of [1, 2, 4]) {
    const half = value === 1 ? 10.28 : 7.13;
    for (const [n, clef] of [[N("D", 4), "treble"], [N("E", 4), "treble"], [N("H", 4), "treble"], [N("E", 5), "treble"], [N("G", 2), "bass"], [N("C", 4), "treble"], [N("E", 2), "bass"]]) {
      const svg = noteSvg(n, clef, 170, "", { value, natural: true });
      const m = svg.match(/<text class="acc nat" x="([\d.-]+)" y="([\d.-]+)">♮<\/text>/);
      assert.ok(m, svg);
      const x = +m[1], y = +m[2], line = BOTTOM - staffPos(n, clef) * (S / 2);
      const led = svg.includes('class="ledger"');
      const gap = (170 - half - (x + NAT.right * em)) / S;
      assert.ok(led ? gap > 0.36 && gap < 0.44 : gap > 0.22 && gap < 0.27, `${value} ${n.letter}${n.octave} ${gap}`);
      // Oberkante 1,36 und Unterkante 1,34 LA um die Linie (± 0,05)
      assert.ok(Math.abs((line - (y - NAT.top * em)) / S - 1.364) < 0.05);
      assert.ok(Math.abs((y - NAT.bottom * em - line) / S - 1.340) < 0.05);
    }
  }
  // ohne natural unverändert; eine Note mit eigenem Vorzeichen behält es
  assert.ok(!noteSvg(N("D", 4), "treble", 170).includes("acc"));
  const fis = noteSvg(N("F", 4, 1), "treble", 170, "", { natural: true });
  assert.ok(fis.includes(">♯<") && !fis.includes("♮"));
  // ♮ wird mit der Note gefärbt (Klasse acc, CSS .note.ok .acc / svg.bad .acc)
  assert.ok(noteSvg(N("D", 4), "treble", 170, "ok", { natural: true }).startsWith('<g class="note ok">'));
});

test("pianoSvg fit: nur der nötige Ausschnitt, je eine weiße Taste Rand, mindestens eine Oktave", () => {
  // e' bis a'' auf zwei Oktaven ab c': d' bis h'' (weiß 1 … 13)
  const p = pianoSvg({ from: 60, octaves: 2, marks: [64, 81], interactive: false, fit: [64, 81] });
  const ids = [...p.matchAll(/data-id="w(\d+)"/g)].map((m) => +m[1]);
  assert.deepEqual([ids[0], ids.at(-1), ids.length], [1, 13, 13]);
  assert.ok(p.includes("keys-wide"), "13 weiße Tasten: schmal");
  assert.match(p, /viewBox="0 0 392 /);
  // die erste sichtbare Taste beginnt am linken Rand
  assert.match(p, /class="wkey" data-midi="62" data-id="w1" x="1"/);
  // schwarze Tasten nur zwischen sichtbaren weißen
  assert.ok(!p.includes('data-id="b0"') && p.includes('data-id="b1"'));
  // kleiner Bereich: auf 8 weiße Tasten erweitert (erst nach oben), schwarze Ränder: weiße Taste darunter bzw. darüber
  const q = pianoSvg({ from: 60, octaves: 2, marks: [66, 68], interactive: false, fit: [66, 68] });
  const qi = [...q.matchAll(/data-id="w(\d+)"/g)].map((m) => +m[1]);
  assert.deepEqual([qi[0], qi.length], [2, 8]);
  assert.ok(!q.includes("keys-wide"));
  // oben am Ende: nach unten erweitert
  const r = pianoSvg({ from: 60, octaves: 2, interactive: false, fit: [84, 84] });
  const ri = [...r.matchAll(/data-id="w(\d+)"/g)].map((m) => +m[1]);
  assert.deepEqual([ri[0], ri.at(-1)], [7, 14]);
  // ohne fit unverändert
  assert.equal(pianoSvg({ from: 60, octaves: 2, interactive: false, fit: null }), pianoSvg({ from: 60, octaves: 2, interactive: false }));
});

test("Abschlussprüfung Welle 10: Starttaste ohne Ziffer (sonst zählt man sie mit)", async () => {
  const { START_SHORT, START_LABEL, pianoSvg } = await import("../src/staff.js");
  assert.equal(START_LABEL, "Start");
  assert.equal(START_SHORT, "S");
  assert.doesNotMatch(START_SHORT, /\d/);
  // schwarze Starttaste (Cis über c'): „S“
  assert.match(pianoSvg({ from: 60, octaves: 1, interactive: false, start: 61, counts: [[62, "1"]] }), /kstart"[^>]*>S</);
});
