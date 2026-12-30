// Vorführungen und Lerntafeln des Pakets „Hören 2“ (src/packs/klang-demo.js; Welle „Hören 2“, AP 3b, PLAN Abschnitte 4,
// 10 und 11). Jedes Bild jeder Vorführung für jeden Eintrag (Stufen 5/7 bei vz 7): Töne, Texte und Ringe – die
// Erwartung aus music.js neu gerechnet (Tonleiter, MIDI, Stammtöne, Helmholtz), nicht mit den Funktionen des Kerns;
// jeder Ring gegen die Köpfe im SVG. Sechs Lerntafeln, drei mit mount, Attribut data-kl-board (nie das der
// Intervall-Tafel). order je Teil der Bühne, Wortliste und kombinierende Zeichen direkt am Modul (das Paket ist noch
// nicht in PACKS), CSS-Ort und Cache-Zeilen.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as D from "../../src/packs/klang-demo.js";
import { vorrat, hearOf as klangHearOf, SCHRITTE } from "../../src/packs/klang-kern.js";
import { hilfeHtml, HILFE_TEXT } from "../../src/packs/klang-hilfen.js";
import { kadenzSchema } from "../../src/packs/kadenz-hilfen.js";
import {
  N, midi, helm, gName, pc, dia, staffPos, majorScale, range, intervalNumber, intervalSemitones, intervalName,
  intervalQuality, INTERVAL_NAMES,
} from "../../src/music.js";
import { BOTTOM, S } from "../../src/staff.js";
import { demoStaffSvg, demoKeysSvg } from "../../src/packs/intervalle.js";
import { KADENZ_X, KADENZ_W, SECOND_SHIFT } from "../../src/chord.js";
import { demoHtml, sayHtml, toneSteps, timedFrame, frameMs, frameEvents, FRAME_MS, COUNT_RULE } from "../../src/demo.js";
import { scheduleLength, BEAT_MS } from "../../src/audio.js";
import { parsePlayAttr, hearEvents, HEAR_GAP } from "../../src/engine.js";

const VZ = 7;
const STRICH = "\u00a0–\u2060\u00a0";
const NBSP = "\u00a0";
const FORBIDDEN = /nachhilfe|therapie|champion|mühelos|revolutionier|begabung|fehler|falsch|(?<!noten)held|tutoring|wrong|mistake|\bfail|hero|effortless|streak/i;
const WIRKUNG = /fröhlich|traurig|\bhell|dunkel|düster|spannung|reibung|reibt/i;
const MARK = /\p{M}/u;
const SRC = readFileSync(new URL("../../src/packs/klang-demo.js", import.meta.url), "utf8");
const CSS = readFileSync(new URL("../../css/style.css", import.meta.url), "utf8");

/* ---------- Hilfsmittel: SVG lesen ---------- */

const r2 = (v) => Math.round(v * 100) / 100;
// Mitte jedes Notenkopfs: <ellipse class="notehead" cx cy> bzw. hohler Kopf als Pfad (Mitte der ersten beiden Punkte)
function koepfe(svg) {
  const out = [];
  for (const m of svg.matchAll(/<(ellipse|path) class="notehead[^"]*" ([^>]*)\/>/g)) {
    if (m[1] === "ellipse") out.push({ x: +/cx="([\d.-]+)"/.exec(m[2])[1], y: +/cy="([\d.-]+)"/.exec(m[2])[1] });
    else { const p = /d="M([\d.-]+) ([\d.-]+)A[^A]* ([\d.-]+) ([\d.-]+)A/.exec(m[2]); out.push({ x: (+p[1] + +p[3]) / 2, y: (+p[2] + +p[4]) / 2 }); }
  }
  return out;
}
const ringe = (svg) => [...svg.matchAll(/<ellipse class="kl-demo-ring kl-demo-t(\d)" data-ton="([^"]+)" cx="([\d.-]+)" cy="([\d.-]+)" rx="14" ry="10"\/>/g)]
  .map((m) => ({ step: +m[1], ton: m[2], x: +m[3], y: +m[4] }));
const symbole = (svg) => [...svg.matchAll(/<text class="dk-satz-symbol"[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
// Lage eines Tons im Violinschlüssel, unabhängig vom Modul gerechnet (e' auf der untersten Linie)
const yExp = (n) => r2(BOTTOM - staffPos(n, "treble") * (S / 2));
const viewBox = (html) => /viewBox="([^"]+)"/.exec(html)[1];
const midis = (f) => (f.tones || []).map(midi);
const ohneTags = (s) => s.replace(/<[^>]+>/g, "");
// Elemente der obersten Ebene eines HTML-Stücks (Teile der Bühne): ihre Klassen
function oberste(html) {
  const out = [];
  let depth = 0;
  for (const m of html.matchAll(/<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>/g)) {
    if (m[1]) { depth--; continue; }
    if (depth === 0) out.push(((/class="([^"]*)"/.exec(m[3]) || [])[1] || "").split(/\s+/).filter(Boolean));
    if (!m[4]) depth++;
  }
  assert.equal(depth, 0, "HTML geschlossen");
  return out;
}
// Klassen mit order unter 600 px (dort ist .demo-stage display: contents)
const MIT_ORDER = new Set();
for (const m of CSS.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/@media \(max-width: 599px\) \{([\s\S]*?\})\s*\}/g)) {
  for (const r of m[1].matchAll(/([^{}]+)\{([^}]*)\}/g)) if (/\border\s*:/.test(r[2])) for (const c of r[1].matchAll(/\.([\w-]+)/g)) MIT_ORDER.add(c[1]);
}
// Knöpfe mit data-play
function knoepfe(html) {
  return [...html.matchAll(/<button([^>]*)>([^<]*)<\/button>/g)].map((m) => {
    const dataset = {};
    for (const a of m[1].matchAll(/data-(play|chords|together|beats|count-in|pulse)(?:="([^"]*)")?/g)) dataset[a[1] === "count-in" ? "countIn" : a[1]] = a[2] ?? "";
    return { dataset, text: m[2], aria: (/aria-label="([^"]*)"/.exec(m[1]) || [])[1] };
  });
}

const PAAR = (a, b) => `${helm(a)}–${helm(b)}`;
const ALLE = () => [
  ...vorrat(3).map((it) => ["intervall", it, D.intervallDemo(it)]),
  ...vorrat(5, VZ).map((it) => ["aufloesung", it, D.aufloesungDemo(it)]),
  ...vorrat(7, VZ).map((it) => ["folge", it, D.kadenzDemo(it)]),
];

/* ---------- Form ---------- */

test("Exporte und Form: Vorführungen 3, 5, 7 aus q.item, Marken aus dem Kern, Bilder gültig für src/demo.js", () => {
  assert.deepEqual(Object.keys(D.VORFUEHRUNGEN), ["3", "5", "7"]);
  assert.ok(Object.isFrozen(D.VORFUEHRUNGEN));
  const make = { 3: D.intervallDemo, 5: D.aufloesungDemo, 7: D.kadenzDemo };
  for (const no of [3, 5, 7]) for (const it of vorrat(no, VZ)) {
    // liest nur q.item (anderes im q ändert nichts)
    assert.deepEqual(D.VORFUEHRUNGEN[no]({ item: it, answer: "x", steps: [{}], hearChords: [[N("C", 4)]] }), make[no](it), it.key);
  }
  const STEPS = { intervall: [0, 1, 1, 2, 3], aufloesung: [0, 0, 0, 1, 1, 2, 3], folge: [0, 1, 2, 3] };
  for (const [art, it, d] of ALLE()) {
    assert.deepEqual(d.steps, SCHRITTE[art], it.key);
    assert.notEqual(d.steps, SCHRITTE[art], "Kopie, nicht das eingefrorene Array");
    assert.deepEqual(d.frames.map((f) => f.step), STEPS[art], it.key);
    d.frames.forEach((f, i) => {
      assert.equal(typeof f.body, "string");
      assert.equal(typeof demoHtml(d, i, false), "string");
      if (i < d.frames.length - 1) assert.ok(typeof f.text === "string" && f.text && !f.result, `${it.key} ${i}`);
    });
    const last = d.frames[d.frames.length - 1];
    assert.ok(last.result && last.result.title && last.result.chips.map((c) => c.step).join() === "1,2", it.key);
  }
  assert.deepEqual(SCHRITTE.aufloesung, ["1 · Richtung", "2 · Stimme"]);
  assert.deepEqual(SCHRITTE.folge, ["1 · Zweiter Akkord", "2 · Dritter Akkord"]);
  assert.deepEqual(SCHRITTE.intervall, ["1 · Abstand", "2 · Groß oder klein"]);
});

test("Bühne: jedes Teil hat ein order unter 600 px, die Notenzeile steht zuerst; alle Bilder einer Vorführung gleich groß", () => {
  assert.ok(["demo-staff", "demo-keys", "kl-demo-regel"].every((c) => MIT_ORDER.has(c)), [...MIT_ORDER].join());
  let n = 0;
  for (const [, it, d] of ALLE()) for (const f of d.frames) {
    const teile = oberste(f.body);
    assert.ok(teile[0].includes("demo-staff"), it.key);
    for (const cls of teile) { assert.ok(cls.some((c) => MIT_ORDER.has(c)), `${it.key}: ${cls.join(".")}`); n++; }
  }
  assert.ok(n > 700, `${n} Teile`);
  for (const [art, it, d] of ALLE()) {
    assert.equal(new Set(d.frames.map((f) => viewBox(f.body))).size, 1, it.key);
    if (art !== "intervall") assert.ok(viewBox(d.frames[0].body).startsWith(`0 0 ${KADENZ_W} `), it.key);
  }
});

test("Klang: jedes Bild mit Tönen läuft über die Planung, „Abspielen“ wartet sein Ende ab", () => {
  let n = 0;
  for (const [, it, d] of ALLE()) for (const f of d.frames) {
    assert.ok((f.tones || []).length, `${it.key}: jedes Bild klingt`);
    assert.equal(timedFrame(f), true, it.key);
    const len = scheduleLength(frameEvents(toneSteps(f))) * 1000;
    assert.ok(frameMs(f) >= len - 1e-6 && frameMs(f) >= FRAME_MS, it.key);
    n++;
  }
  assert.ok(n > 700, `${n} Bilder`);
});

/* ---------- 3. „So hörst du ein Intervall im Zusammenklang“ ---------- */

test("Vorführung 3: jeder Satz, jeder Ton und jeder Kopf mit music.js nachgerechnet (jede der 71 Aufgaben)", () => {
  assert.equal(vorrat(3).length, 71);
  for (const it of vorrat(3)) {
    const { low, high } = it, d = D.intervallDemo(it), f = d.frames, num = intervalNumber(low, high), semi = intervalSemitones(low, high);
    const stamm = range(low, high).map((n, i, a) => (i === 0 ? low : i === a.length - 1 ? high : n));
    assert.equal(f[0].text, "Hör zu: zwei Töne zusammen.");
    assert.equal(f[1].text, `Der tiefere Ton allein: ${helm(low)}.`);
    assert.equal(f[2].text, `${stamm.map(helm).join(" – ")}: ${num} Stufen, eine ${INTERVAL_NAMES[num - 1]}`);
    assert.equal(f[3].text, `${semi} ${semi === 1 ? "Halbton" : "Halbtöne"}: ${intervalName(low, high)}`);
    assert.equal(f[4].result.title, `${intervalName(low, high)} (${PAAR(low, high)})`);
    assert.deepEqual(f[4].result.chips.map((c) => c.text), [INTERVAL_NAMES[num - 1], intervalQuality(low, high)]);
    // Töne: zusammen · tiefer allein · höher allein · nacheinander · zusammen
    assert.deepEqual(f.map(midis), [[midi(low), midi(high)], [midi(low)], [midi(high)], [midi(low), midi(high)], [midi(low), midi(high)]], it.key);
    assert.deepEqual(f.map((x) => !!x.together), [true, false, false, false, true], it.key);
    assert.deepEqual(toneSteps(f[3]).map((t) => [t.at, midi(t.notes[0])]), [[0, midi(low)], [HEAR_GAP, midi(high)]]);
    // Köpfe: vor dem Hören keine Note; dann der tiefere allein; dann alle Stufen (num Köpfe, der tiefste und der höchste
    // auf ihrer Lage)
    assert.equal(koepfe(f[0].body).length, 0, it.key);
    assert.ok(f[0].body.includes('aria-label="Notenzeile ohne Noten – hör zu"'));
    assert.deepEqual(koepfe(f[1].body).map((k) => k.y), [yExp(low)], it.key);
    for (const x of f.slice(2)) {
      const ks = koepfe(x.body), ys = ks.map((k) => k.y);
      assert.equal(ks.length, num, it.key);
      assert.equal(Math.max(...ys), yExp(low), it.key);
      assert.equal(Math.min(...ys), yExp(high), it.key);
    }
    // der tiefere Ton allein steht, wo er danach steht (kein Sprung)
    const k1 = koepfe(f[1].body)[0], k2 = koepfe(f[2].body).find((k) => k.y === yExp(low));
    assert.equal(k1.x, k2.x, it.key);
    // Klaviatur mit Startregel in Bild 4, im Ergebnis nicht blass
    assert.ok(f[3].body.includes('class="demo-keys"') && f[3].body.includes(`<p class="small kl-demo-regel">${COUNT_RULE}</p>`), it.key);
    assert.ok(/kstart/.test(f[3].body) && f[4].body.includes('class="demo-keys"') && !f[4].body.includes("dim"), it.key);
    // Prüfung AP 3b, B2: Bilder 3–5 zählen die Stufen 1 … num (je ein Kreis dm-num) unter genau einer Klammer, Bilder
    // 1–2 ohne; die Klaviatur in Bild 4 und 5 Zeichen für Zeichen die aus „Intervalle“ (alle Halbtöne gezählt, im
    // Ergebnis nicht blass)
    f.forEach((x, i) => {
      const zahlen = [...x.body.matchAll(/<g class="dm-num"><circle [^>]*\/><text [^>]*>(\d+)<\/text><\/g>/g)].map((m) => +m[1]);
      assert.equal((x.body.match(/class="dm-num"/g) || []).length, zahlen.length, it.key);
      assert.deepEqual(zahlen, i < 2 ? [] : Array.from({ length: num }, (_, j) => j + 1), `${it.key} Bild ${i + 1}`);
      assert.equal((x.body.match(/class="dm-bracket"/g) || []).length, i < 2 ? 0 : 1, `${it.key} Bild ${i + 1}`);
    });
    const tasten = (active) => demoKeysSvg(low, high, semi, active).replace('class="demo-keys dim"', 'class="demo-keys"');
    assert.ok(f[3].body.includes(demoKeysSvg(low, high, semi, true)), `${it.key}: Klaviatur Bild 4`);
    assert.ok(f[4].body.includes(tasten(false)) && !tasten(false).includes(" dim"), `${it.key}: Klaviatur Ergebnis`);
    assert.equal(f[3].body, `<div class="demo-staff">${demoStaffSvg(low, high, "treble", num, true)}</div>${demoKeysSvg(low, high, semi, true)}<p class="small kl-demo-regel">${COUNT_RULE}</p>`, it.key);
    assert.equal(f[4].body, `<div class="demo-staff">${demoStaffSvg(low, high, "treble", num, true)}</div>${tasten(false)}`, it.key);
  }
  const d = D.intervallDemo(D.BEISPIEL_INTERVALL);
  assert.deepEqual([d.frames[2].text, d.frames[3].text, d.frames[4].result.title], ["c' – d' – e': 3 Stufen, eine Terz", "4 Halbtöne: große Terz", "große Terz (c'–e')"]);
});

test("Vorführung 3: Frage und Ergebnis klingen wie die Aufgabe vor der Antwort (beide Töne zugleich, hearEvents mit hearOf aus dem Kern)", () => {
  const form = (evs) => evs.map((e) => [Math.round(e.at * 1000), midi(e.note), e.dur, e.vol === undefined ? null : +e.vol.toFixed(6)])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  for (const it of vorrat(3)) {
    const d = D.intervallDemo(it), task = form(hearEvents(klangHearOf(it)));
    assert.equal(klangHearOf(it).hearMode, "together");
    assert.deepEqual(form(frameEvents(toneSteps(d.frames[0]))), task, it.key);
    assert.deepEqual(form(frameEvents(toneSteps(d.frames[4]))), task, it.key);
  }
});

/* ---------- 5. „So löst sich der Dominantseptakkord auf“ ---------- */

// Teile der Auflösung aus music.js: Tonleiter der Tonart, Stufen V, VII, II, IV im Dominantseptakkord, I, III, V in der
// Tonika (gefunden über die Tonhöhenklasse in den Tönen des Eintrags, geprüft über Halbtöne und Stammtöne)
function erwartet(it) {
  const sc = majorScale(it.k.tonic), finde = (notes, deg) => notes.find((n) => pc(midi(n)) === pc(midi(sc[deg - 1])) && n.letter === sc[deg - 1].letter);
  const d7 = [5, 7, 2, 4].map((g) => finde(it.d7, g)), t = [1, 3, 5].map((g) => finde(it.tonika, g));
  assert.ok(d7.every(Boolean) && t.every(Boolean), it.key);
  // Grundstellung von unten nach oben, Tonika einen Halbton über dem Leitton
  assert.deepEqual(it.d7.map(midi), d7.map(midi), it.key);
  assert.deepEqual(it.tonika.map(midi), t.map(midi), it.key);
  const [, L, , Se] = d7, [G, Tz] = t;
  assert.equal(midi(G) - midi(L), 1, it.key);
  assert.equal(dia(G) - dia(L), 1, it.key);
  assert.equal(midi(Se) - midi(Tz), 1, it.key);
  assert.equal(dia(Se) - dia(Tz), 1, it.key);
  assert.equal(midi(Se) - midi(L), 6, it.key);
  assert.equal(dia(Se) - dia(L), 4, it.key);
  assert.equal(midi(Tz) - midi(G), 4, it.key);
  assert.equal(dia(Tz) - dia(G), 2, it.key);
  return { sc, d7, t, L, Se, G, Tz, d7Sym: `${gName(sc[4])}7`, tSym: gName(sc[0]) };
}

test("Vorführung 5: jeder Satz mit music.js nachgerechnet (jede Aufgabe bei vz 7, beide Stimmen)", () => {
  const its = vorrat(5, VZ);
  assert.equal(its.length, 30);
  for (const it of its) {
    const e = erwartet(it), f = D.aufloesungDemo(it).frames, leit = it.stimme === "leitton";
    assert.equal(f.length, 7);
    assert.equal(f[0].text, `Der Dominant\u00adseptakkord von ${it.k.name}: ${e.d7.map(helm).join(" – ")}.`);
    assert.equal(f[1].text, `Die Terz ${helm(e.L)} ist der Leitton.`);
    assert.equal(f[2].text, `${helm(e.Se)} ist die Septime. Zwischen Leitton und Septime liegt eine verminderte Quinte (6 Halbtöne).`);
    assert.equal(f[3].text, `Der Leitton geht einen Halbton aufwärts: ${helm(e.L)} → ${helm(e.G)}, Grundton der Tonika.`);
    assert.equal(f[4].text, `Die Septime geht einen Halbton abwärts: ${helm(e.Se)} → ${helm(e.Tz)}, Terz der Tonika.`);
    assert.equal(f[5].text, `Aus der verminderten Quinte wird die große Terz ${helm(e.G)}–${helm(e.Tz)}.`);
    const [von, nach] = leit ? [e.L, e.G] : [e.Se, e.Tz];
    const r = f[6].result;
    assert.equal(r.title, `${leit ? "Leitton" : "Septime"} ${PAAR(von, nach)}`);
    assert.deepEqual(r.chips.map((c) => c.text), [`Halbton ${leit ? "aufwärts" : "abwärts"}`, leit ? "Leitton" : "Septime"]);
    assert.equal(r.note, `${leit ? "aufwärts" : "abwärts"} → ${leit ? "Leitton" : "Septime"} (${PAAR(von, nach)}, ${leit ? "zum Grundton" : "zur Terz"} der Tonika; ${e.d7Sym} → ${e.tSym})`);
    // die gehörte Stimme ist die Stimme des Eintrags (von, nach)
    assert.equal(midi(it.von), midi(von), it.key);
    assert.equal(midi(it.nach), midi(nach), it.key);
  }
  const b = D.aufloesungDemo(D.BEISPIEL_AUFLOESUNG).frames;
  assert.deepEqual(b.slice(0, 6).map((x) => x.text), [
    "Der Dominant\u00adseptakkord von C-Dur: g' – h' – d'' – f''.", "Die Terz h' ist der Leitton.",
    "f'' ist die Septime. Zwischen Leitton und Septime liegt eine verminderte Quinte (6 Halbtöne).",
    "Der Leitton geht einen Halbton aufwärts: h' → c'', Grundton der Tonika.",
    "Die Septime geht einen Halbton abwärts: f'' → e'', Terz der Tonika.",
    "Aus der verminderten Quinte wird die große Terz c''–e''.",
  ]);
  assert.equal(b[6].result.title, "Leitton h'–c''");
});

test("Vorführung 5: Töne je Bild und Ringe auf ihren Köpfen (gegen das SVG), Symbole und Säulen an KADENZ_X", () => {
  let nRinge = 0;
  for (const it of vorrat(5, VZ)) {
    const e = erwartet(it), f = D.aufloesungDemo(it).frames, leit = it.stimme === "leitton";
    const [von, nach] = leit ? [e.L, e.G] : [e.Se, e.Tz];
    // Töne: D7 zusammen · Leitton · Leitton und Septime zusammen · Leitton → Ziel · Septime → Ziel · beide Ziele zusammen ·
    // Tonika zusammen
    assert.deepEqual(f.map(midis), [e.d7.map(midi), [midi(e.L)], [midi(e.L), midi(e.Se)], [midi(e.L), midi(e.G)], [midi(e.Se), midi(e.Tz)], [midi(e.G), midi(e.Tz)], e.t.map(midi)], it.key);
    assert.deepEqual(f.map((x) => !!x.together), [true, false, true, false, false, true, true], it.key);
    // Ringe: [Ton, Säule, Schritt]
    const soll = [[], [[e.L, 0, 0]], [[e.L, 0, 0], [e.Se, 0, 0]], [[e.L, 0, 1], [e.G, 1, 1]], [[e.Se, 0, 1], [e.Tz, 1, 1]], [[e.G, 1, 2], [e.Tz, 1, 2]], [[von, 0, 2], [nach, 1, 2]]];
    f.forEach((x, i) => {
      const rs = ringe(x.body), ks = koepfe(x.body);
      assert.equal(rs.length, soll[i].length, `${it.key} Bild ${i + 1}`);
      // keine Ellipse mit einer anderen Form (jeder Ring wird gelesen)
      assert.equal((x.body.match(/kl-demo-ring/g) || []).length, rs.length);
      soll[i].forEach(([n, col, step], j) => {
        const r = rs[j];
        assert.equal(r.step, step, `${it.key} Bild ${i + 1}`);
        assert.equal(r.ton, helm(n));
        assert.equal(r.y, yExp(n), `${it.key} Bild ${i + 1}: Ring auf der Lage von ${helm(n)}`);
        const kopf = ks.filter((k) => Math.abs(k.x - r.x) < 0.01 && Math.abs(k.y - r.y) < 0.01);
        assert.equal(kopf.length, 1, `${it.key} Bild ${i + 1}: Ring um ${helm(n)} sitzt auf einem Kopf`);
        assert.ok(Math.abs(r.x - KADENZ_X[col]) <= SECOND_SHIFT, `${it.key}: Säule ${col + 1}`);
        nRinge++;
      });
      // Köpfe: Bilder 1–3 nur der Dominantseptakkord (4), danach mit der Tonika (7); alle an KADENZ_X[0] bzw. [1]
      assert.equal(ks.length, i < 3 ? 4 : 7, `${it.key} Bild ${i + 1}`);
      assert.deepEqual(ks.slice(0, 4).map((k) => k.y), e.d7.map(yExp));
      if (i >= 3) assert.deepEqual(ks.slice(4).map((k) => k.y), e.t.map(yExp));
      assert.deepEqual(symbole(x.body), i < 3 ? [e.d7Sym] : [e.d7Sym, e.tSym], it.key);
      // Prüfung AP 3b, B3: leere Säulen ohne „?“ der Kadenz-Lücke
      assert.ok(!x.body.includes("kd-luecke"), `${it.key} Bild ${i + 1}`);
      // Vorzeichnung der Tonart, kein Vorzeichen an einer Note
      assert.equal((x.body.match(/class="keysig"/g) || []).length, Math.abs(it.k.sig), it.key);
      assert.ok(!/class="acc/.test(x.body), it.key);
    });
  }
  assert.equal(nRinge, 30 * 11);
});

test("Vorführung 5: Ringe über kopfX und staffPos (Quelltext), nie an festen Zahlen", () => {
  assert.match(SRC, /cx="\$\{kopfX\(notes, CLEF, n, x\)\}" cy="\$\{yOf\(n\)\}"/);
  assert.ok(!/cx="\d/.test(SRC) && !/cy="\d/.test(SRC));
});

/* ---------- 7. „So hörst du die Kadenz“ ---------- */

test("Vorführung 7: jeder Satz, jeder Akkord und jedes Symbol mit music.js nachgerechnet (jede Folge bei vz 7)", () => {
  const its = vorrat(7, VZ);
  assert.equal(its.length, 60);
  const ROEM = { 4: "IV", 5: "V" }, IVL = { 4: "Quarte", 5: "Quinte" };
  for (const it of its) {
    const sc = majorScale(it.k.tonic), f = D.kadenzDemo(it).frames, [d2, d3] = it.folge, c = it.chords;
    // Akkorde aus music.js: Tonika, IV bzw. V in Grundstellung (Dur), eine Quarte (5) bzw. Quinte (7) über der Tonika
    const degs = [1, d2, d3, 1];
    c.forEach((ch, j) => {
      assert.deepEqual(ch.map((n) => midi(n) - midi(ch[0])), [0, 4, 7], it.key);
      assert.equal(ch[0].letter, sc[degs[j] - 1].letter, it.key);
      assert.equal(pc(midi(ch[0])), pc(midi(sc[degs[j] - 1])), it.key);
      assert.equal(midi(ch[0]) - midi(c[0][0]), { 1: 0, 4: 5, 5: 7 }[degs[j]], it.key);
    });
    const sym = degs.map((g) => gName(sc[g - 1])), T = sym[0];
    assert.equal(f[0].text, `Tonika: ${T}.`);
    assert.equal(f[1].text, `Eine ${IVL[d2]} höher: die ${ROEM[d2]}.${NBSP}Stufe, ${sym[1]}.`);
    const ganz = midi(c[2][0]) - midi(c[1][0]) === 2;
    assert.equal(ganz, d2 === 4 && d3 === 5, it.key);
    assert.equal(f[2].text, `${ROEM[d3]}.${NBSP}Stufe, ${sym[2]}.` + (ganz ? ` Ein Ganzton über der IV.${NBSP}Stufe.` : ""));
    const r = f[3].result, einfach = d2 === 4 && d3 === 5;
    assert.equal(r.title, ["I", ROEM[d2], ROEM[d3], "I"].join(STRICH));
    assert.deepEqual(r.chips.map((x) => x.text), [`${ROEM[d2]}.${NBSP}Stufe`, `${ROEM[d3]}.${NBSP}Stufe`]);
    assert.equal(r.note, `Zurück zur Tonika: ${T}.${einfach ? " Das ist die einfache Kadenz." : ""}`);
    // Töne: je Bild ein Akkord der Folge, zusammen
    assert.deepEqual(f.map(midis), c.map((ch) => ch.map(midi)), it.key);
    assert.ok(f.every((x) => x.together), it.key);
    // Zeile: Akkorde 1 bis j (Köpfe auf ihren Lagen an KADENZ_X), Symbole der Reihe nach, der neue Akkord farbig
    f.forEach((x, j) => {
      const ks = koepfe(x.body);
      assert.equal(ks.length, 3 * (j + 1), `${it.key} Bild ${j + 1}`);
      for (let a = 0; a <= j; a++) {
        const soll = c[a].map(yExp).sort((p, q) => p - q), ist = ks.filter((k) => Math.abs(k.x - KADENZ_X[a]) < 0.01).map((k) => k.y).sort((p, q) => p - q);
        assert.deepEqual(ist, soll, `${it.key} Bild ${j + 1} Akkord ${a + 1}`);
      }
      assert.deepEqual(symbole(x.body), sym.slice(0, j + 1), it.key);
      assert.ok(!x.body.includes("kd-luecke"), `${it.key} Bild ${j + 1}: leere Säulen ohne „?“ (Prüfung AP 3b, B3)`);
      assert.equal((x.body.match(/class="keysig"/g) || []).length, Math.abs(it.k.sig), it.key);
      assert.ok(!/class="acc/.test(x.body), it.key);
      // genau der Akkord des Schritts steht in dessen Farbe (Bild 2 violett, Bild 3 grün)
      const farbe = [...x.body.matchAll(/<g class="kl-demo-s(\d)">/g)].map((m) => +m[1]);
      assert.deepEqual(farbe, j === 1 ? [1] : j === 2 ? [2] : [], it.key);
      if (farbe.length) {
        const teil = x.body.slice(x.body.indexOf('<g class="kl-demo-s'));
        assert.deepEqual(koepfe(teil).map((k) => [k.x, k.y]), c[j].map((n) => [KADENZ_X[j], yExp(n)]), it.key);
        assert.equal(symbole(teil)[0], sym[j]);
      }
    });
  }
  const b = D.kadenzDemo(D.BEISPIEL_FOLGE).frames;
  assert.deepEqual(b.slice(0, 3).map((x) => x.text), ["Tonika: C.", `Eine Quarte höher: die IV.${NBSP}Stufe, F.`, `V.${NBSP}Stufe, G. Ein Ganzton über der IV.${NBSP}Stufe.`]);
  assert.equal(b[3].result.note, "Zurück zur Tonika: C. Das ist die einfache Kadenz.");
});

/* ---------- Lerntafeln ---------- */

test("Lerntafeln: sechs Tafeln in der Reihenfolge des Plans, drei mit Vorführung (mount), ohne Schlüssel; data-kl-board, nie data-demo-board", () => {
  assert.deepEqual([...D.TAFELN], ["Intervalle im Zusammenklang", "So hörst du ein Intervall im Zusammenklang", "Dominantseptakkord und Tonika",
    "So löst sich der Dominantseptakkord auf", "Die Kadenz hören", "So hörst du die Kadenz"]);
  assert.ok(Object.isFrozen(D.TAFELN));
  const b = D.boards();
  assert.deepEqual(b.map((c) => c.title), [...D.TAFELN]);
  assert.deepEqual(b.map((c) => !!c.mount), [false, true, false, true, false, true]);
  for (const c of b) assert.equal(c.clef, undefined);
  const html = b.map((c) => c.render({})).join("");
  assert.ok(!html.includes("data-demo-board") && !SRC.includes("data-demo-board"));
  assert.deepEqual([...html.matchAll(/data-kl-board="(\w+)"/g)].map((m) => m[1]), ["intervall", "aufloesung", "kadenz"]);
  assert.deepEqual(D.BOARD_IDS, ["intervall", "aufloesung", "kadenz"]);
  b.forEach((c, i) => assert.match(c.render({}), new RegExp(`^<section class="kl-demo-tafel" data-tafel="${i + 1}">[\\s\\S]*</section>$`)));
  // Tafeln mit Vorführung: die Vorführung am festen Beispiel (große Terz c'–e'; C-Dur, Leitton; C-Dur, I – IV – V – I)
  assert.deepEqual([midi(D.BEISPIEL_INTERVALL.low), midi(D.BEISPIEL_INTERVALL.high)], [60, 64]);
  assert.deepEqual([D.BEISPIEL_AUFLOESUNG.k.name, D.BEISPIEL_AUFLOESUNG.stimme], ["C-Dur", "leitton"]);
  assert.deepEqual([D.BEISPIEL_FOLGE.k.name, [...D.BEISPIEL_FOLGE.folge]], ["C-Dur", [4, 5]]);
  const make = [[1, D.intervallDemo(D.BEISPIEL_INTERVALL)], [3, D.aufloesungDemo(D.BEISPIEL_AUFLOESUNG)], [5, D.kadenzDemo(D.BEISPIEL_FOLGE)]];
  for (const [i, d] of make) {
    assert.equal(b[i].render({}), `<section class="kl-demo-tafel" data-tafel="${i + 1}"><div class="demo-board" data-kl-board="${D.BOARD_IDS[(i - 1) / 2]}"><div class="demo" data-demo-root>${demoHtml(d, 0)}</div></div></section>`);
  }
});

test("Lerntafeln 1, 3, 5: Sätze (T50, T51 = Hilfe 5 und 7) und die Knöpfe aus klang-hilfen.js; Tafel 5 mit vier Folgen in C-Dur", () => {
  const b = D.boards().map((c) => c.render({}));
  assert.equal(D.TAFEL_SATZ[1], "Zwei Töne zugleich: Du hörst denselben Abstand wie nacheinander – nur auf einmal.");
  assert.equal(D.TAFEL_SATZ[3], HILFE_TEXT[5]);
  assert.equal(D.TAFEL_SATZ[5], HILFE_TEXT[7]);
  const satz = (t) => `<p class="small kl-demo-satz">${t}</p>`;
  assert.equal(b[0], `<section class="kl-demo-tafel" data-tafel="1">${satz(D.TAFEL_SATZ[1])}${hilfeHtml(3)}</section>`);
  assert.equal(b[2], `<section class="kl-demo-tafel" data-tafel="3">${satz(D.TAFEL_SATZ[3])}${hilfeHtml(5)}</section>`);
  assert.ok(b[4].startsWith(`<section class="kl-demo-tafel" data-tafel="5">${satz(D.TAFEL_SATZ[5])}${kadenzSchema()}<div class="kl-demo-knoepfe">`));
  // Tafel 1: die sechs Intervalle über c' (Hilfe 3 ohne Aufgabe), je zusammen und nacheinander
  const k1 = knoepfe(b[0]);
  assert.equal(k1.length, 12);
  assert.ok(k1.every((k) => parsePlayAttr(k.dataset).notes[0] === 60));
  // Tafel 5: vier Knöpfe, je vier Akkorde der Folge in C-Dur (aus music.js), in der Reihenfolge der Stufe 8
  const sc = majorScale(N("C", 4)), k5 = knoepfe(b[4]);
  const folgen = [[4, 5], [5, 4], [4, 4], [5, 5]], ROEM = { 1: "I", 4: "IV", 5: "V" };
  assert.equal(k5.length, 4);
  k5.forEach((k, i) => {
    const p = parsePlayAttr(k.dataset), degs = [1, ...folgen[i], 1];
    assert.ok(p && p.chords && p.chords.length === 4, k.text);
    assert.equal(k.dataset.chords, "3,3,3,3");
    p.chords.forEach((ch, j) => {
      assert.deepEqual(ch.map((m) => m - ch[0]), [0, 4, 7]);
      assert.equal(pc(ch[0]), pc(midi(sc[degs[j] - 1])));
      assert.equal(ch[0] - p.chords[0][0], { 1: 0, 4: 5, 5: 7 }[degs[j]], "IV und V über der Tonika");
    });
    assert.equal(k.text, `▶ ${degs.map((d) => ROEM[d]).join(STRICH)}`);
    assert.equal(k.aria, `Hörbeispiel Folge ${degs.map((d) => ROEM[d]).join(" – ")} in C-Dur abspielen`);
    // die Knöpfe klingen über hearEvents (vier Klänge nacheinander)
    assert.equal(new Set(hearEvents({ hearChords: p.chords.map((c) => c.map((m) => m)) }).map((e) => e.at)).size, 4);
  });
  // Tafel 3: die Knöpfe der Hilfe 5 in C-Dur
  assert.deepEqual(knoepfe(b[2]).map((k) => k.text), [`▶ Dominant\u00adseptakkord und Tonika (G7${STRICH}C)`, "▶ Leitton h'–c''", "▶ Septime f''–e''"]);
});

test("mountBoard: verdrahtet die Vorführung der Tafel, ein zweiter Aufruf setzt sie neu auf; ohne Tafel nichts", () => {
  const el = () => ({
    innerHTML: "", textContent: "", disabled: false, dataset: {}, attrs: {}, isConnected: true,
    classList: { set: new Set(), add(c) { this.set.add(c); }, contains(c) { return this.set.has(c); } },
    setAttribute(k, v) { this.attrs[k] = v; },
  });
  const make = { intervall: () => D.intervallDemo(D.BEISPIEL_INTERVALL), aufloesung: () => D.aufloesungDemo(D.BEISPIEL_AUFLOESUNG), kadenz: () => D.kadenzDemo(D.BEISPIEL_FOLGE) };
  for (const id of D.BOARD_IDS) {
    const btnAct = { prev: el(), play: el(), next: el() }, parts = { ".demo-steps": el(), ".demo-say": el(), ".demo-stage": el(), ".demo-count": el() };
    const root = el();
    root.querySelector = (s) => { const m = s.match(/data-act="(\w+)"/); return m ? btnAct[m[1]] : parts[s]; };
    root.contains = () => true;
    const board = el();
    board.querySelector = (s) => (s === "[data-demo-root]" ? root : null);
    const container = { querySelector: (s) => (s === `[data-kl-board="${id}"]` ? board : null) };
    D.mountBoard(id)(container);
    assert.ok(root.innerHTML.includes(make[id]().frames[0].body), id);
    assert.ok(root.classList.contains("demo"));
    // jedes Bild der verdrahteten Vorführung ist das des festen Beispiels (Gegenprobe AP 3b: ein anderes Intervall mit
    // derselben leeren Zeile in Bild 1 blieb sonst unbemerkt)
    make[id]().frames.forEach((f, i) => {
      board._klDemo.show(i);
      assert.equal(parts[".demo-stage"].innerHTML, f.body, `${id} Bild ${i + 1}`);
      assert.equal(parts[".demo-say"].innerHTML, sayHtml(f), `${id} Bild ${i + 1}`);
    });
    const alt = board._klDemo;
    let gestoppt = false;
    alt.stop = () => { gestoppt = true; };
    D.mountBoard(id)(container);
    assert.ok(gestoppt && board._klDemo !== alt, id);
    board._klDemo.stop();
  }
  // Prüfung AP 3b, B1: die Tafeln 2, 4, 6 aus boards() verdrahten je ihre eigene Vorführung (ein Container, der nur die
  // eigene Tafel kennt)
  const b = D.boards();
  [[1, "intervall"], [3, "aufloesung"], [5, "kadenz"]].forEach(([i, id]) => {
    const btnAct = { prev: el(), play: el(), next: el() }, parts = { ".demo-steps": el(), ".demo-say": el(), ".demo-stage": el(), ".demo-count": el() };
    const root = el();
    root.querySelector = (s) => { const m = s.match(/data-act="(\w+)"/); return m ? btnAct[m[1]] : parts[s]; };
    root.contains = () => true;
    const board = el();
    board.querySelector = (s) => (s === "[data-demo-root]" ? root : null);
    b[i].mount({ querySelector: (s) => (s === `[data-kl-board="${id}"]` ? board : null) });
    assert.ok(board._klDemo, `${b[i].title}: verdrahtet`);
    const d = make[id]();
    assert.equal(parts[".demo-stage"].innerHTML, "", "noch kein Blättern");
    assert.ok(root.innerHTML.includes(d.frames[0].body) && root.innerHTML.includes(sayHtml(d.frames[0])), b[i].title);
    board._klDemo.show(d.frames.length - 1);
    assert.equal(parts[".demo-say"].innerHTML, sayHtml(d.frames[d.frames.length - 1]), b[i].title);
    board._klDemo.stop();
  });
  assert.doesNotThrow(() => D.mountBoard("kadenz")({ querySelector: () => null }));
  assert.doesNotThrow(() => D.mountBoard("kadenz")(null));
});

/* ---------- Wortliste, Glyphen, Quelltext, CSS, Cache ---------- */

test("Wortliste, keine Wirkung, kombinierende Zeichen, deutsche Namen: alle Texte, Bilder und Tafeln, dazu der ganze Quelltext", () => {
  const alles = [...D.TAFELN, ...Object.values(D.TAFEL_SATZ), ...D.boards().map((c) => c.render({}))];
  for (const [, , d] of ALLE()) for (const f of d.frames) {
    alles.push(f.text || "", f.body);
    if (f.result) alles.push(f.result.title, f.result.note || "", ...f.result.chips.map((c) => c.text));
  }
  for (const s of alles) {
    assert.ok(!FORBIDDEN.test(s), s.slice(0, 200));
    assert.ok(!WIRKUNG.test(ohneTags(s)), s.slice(0, 200));
    assert.ok(!MARK.test(s), s.slice(0, 200));
    assert.ok(!/\b[A-H]b\d?\b|\bflat\b|\bsharp\b/.test(ohneTags(s)), s.slice(0, 200));
  }
  assert.ok(!FORBIDDEN.test(SRC) && !MARK.test(SRC));
  // „Dominantseptakkord“ in den Sätzen der Bilder mit weichem Trennzeichen
  for (const it of vorrat(5, VZ)) for (const f of D.aufloesungDemo(it).frames) assert.ok(!/Dominantseptakkord/.test(f.text || ""), it.key);
  assert.ok(FORBIDDEN.test("falsch") && WIRKUNG.test("Spannung") && MARK.test("a\u0301"));
});

// geändert (Welle Hören 2, AP 5a): „keine Registrierung in PACKS“ → index.js liest das Modul nicht direkt (nur über
// klang.js); die Registrierung selbst (klang.js in index.js) ist seit AP 5a gewollt
test("Quelltext: liest nur die Module des Plans; index.js liest das Modul nicht direkt", () => {
  const zeilen = SRC.split("\n").filter((l) => /^\s*import\b/.test(l) || /^\s*\}\s*from\b/.test(l));
  assert.ok(!/\bimport\s*\(/.test(SRC));
  const imports = [...SRC.matchAll(/^import[\s\S]*?from "([^"]+)";$/gm)].map((m) => m[1]).sort();
  assert.equal((SRC.match(/^import\b/gm) || []).length, imports.length, "jede import-Zeile mit from");
  assert.ok(zeilen.length >= imports.length);
  assert.deepEqual(imports, ["../chord.js", "../demo.js", "../music.js", "../staff.js", "./dreiklang-demo.js", "./dreiklang-kern.js",
    "./hoeren-demo.js", "./hoeren-hilfen.js", "./hoeren-kern.js", "./intervalle.js", "./kadenz-hilfen.js", "./kadenz-kern.js", "./klang-hilfen.js", "./klang-kern.js"]);
  const index = readFileSync(new URL("../../src/packs/index.js", import.meta.url), "utf8");
  assert.ok(!/\.\/klang-demo/.test(index));
  assert.deepEqual([...index.matchAll(/from "(\.\/klang[^"]*)"/g)].map((m) => m[1]), ["./klang.js"]);
});

test("CSS „Hören 2: Vorführung“: nach „Kadenz“, vor „Hören 2: Hilfen“; nur kl-demo-Klassen, Farben nur über Tokens; jede kl-demo-Klasse des Moduls hat eine Regel, kl-demo-regel ein order", () => {
  const kopf = "/* ===== Hören 2: Vorführung (", a = CSS.indexOf(kopf);
  assert.equal(CSS.split(kopf).length, 2, "genau ein Abschnitt");
  assert.ok(a > CSS.indexOf("/* ===== Kadenz ("), "nach „Kadenz“");
  assert.ok(a < CSS.indexOf("/* ===== Hören 2: Hilfen ("), "vor „Hören 2: Hilfen“");
  const ende = CSS.indexOf("/* =====", a + 10), body = CSS.slice(CSS.indexOf("*/", a) + 2, ende).replace(/\/\*[\s\S]*?\*\//g, "");
  const klassen = [...new Set([...body.matchAll(/\.([a-zA-Z_][\w-]*)/g)].map((m) => m[1]))];
  for (const c of klassen) assert.ok(c.startsWith("kl-demo-"), c);
  assert.doesNotMatch(body, /#[0-9a-f]{3,8}\b|\b(rgba?|hsla?)\(/i);
  for (const v of body.matchAll(/var\((--[a-z0-9-]+)\)/g)) assert.match(CSS, new RegExp(`:root[^{]*\\{[^}]*${v[1]}\\s*:`), v[1]);
  const benutzt = [...new Set([...SRC.matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1].split(" ")).flatMap((c) => (c.includes("${") ? [c.replace(/\$\{[^}]*\}?$/, "")] : [c])).filter((c) => c.startsWith("kl-demo-")))];
  for (const c of [...benutzt.filter((c) => !/-[ts]$/.test(c)), "kl-demo-t0", "kl-demo-t1", "kl-demo-t2", "kl-demo-s1", "kl-demo-s2"]) assert.ok(klassen.includes(c), `Regel für .${c}`);
  assert.match(body, /@media \(max-width: 599px\) \{ \.kl-demo-regel \{ order: 4; \} \}/);
  assert.match(body, /\.kl-demo-ring\.kl-demo-t1 \{ stroke: var\(--step1\); \}/);
  assert.match(body, /\.kl-demo-ring\.kl-demo-t2 \{ stroke: var\(--step2\); \}/);
  assert.match(body, /\.kl-demo-ring \{ fill: none; stroke-width: 2\.2; \}/);
  assert.match(body, /\.kl-demo-s1 \{ --ink: var\(--step1\); \}/);
  assert.match(body, /\.kl-demo-s2 \{ --ink: var\(--step2\); \}/);
  // Prüfung AP 3b, B3 und C1: 44 × 44 px zum Tippen, Ring vor den Schritten in der Farbe der Schrift, Tafel über die
  // ganze Breite, Satz zum Zählen grau
  assert.match(body, /\.kl-demo-tafel \[data-play\] \{ min-height: 44px; min-width: 44px; \}/);
  assert.match(body, /\.kl-demo-ring\.kl-demo-t0 \{ stroke: var\(--fg\); \}/);
  assert.match(body, /\.kl-demo-tafel \{ grid-column: 1 \/ -1;[^}]*\}/);
  assert.match(body, /\.kl-demo-regel \{ margin: 0; color: var\(--muted\); \}/);
});

// geändert (Welle Hören 2, AP 6a): CACHE ist jetzt -29 statt unverändert -28 – die Zeile CACHE ändert nach dem Plan
// nur AP 6a (PLAN Welle „Hören 2“, Abschnitt 11), bis dahin blieb sie -28.
// geändert (Welle Liedanfänge, AP 5): statt der festen Nummer -29 „mindestens 29“ wie test/sw.test.js – sonst wird der
// Test bei jedem Cache-Schritt rot (Regelvorschlag LESSONS 21.12.2026; PLAN Welle „Liedanfänge“, Abschnitt 11, AP 5)
test("Cache: klang-demo.js direkt nach klang-hilfen.js in sw.js (PRECACHE) und src/mebis-paket.js (PAKET_DATEIEN); CACHE seit AP 6a mindestens -29", () => {
  for (const f of ["../../sw.js", "../../src/mebis-paket.js"]) {
    const s = readFileSync(new URL(f, import.meta.url), "utf8");
    assert.ok(s.includes('  "./src/packs/klang-kern.js",\n  "./src/packs/klang-hilfen.js",\n  "./src/packs/klang-demo.js",\n'), f);
  }
  const n = +readFileSync(new URL("../../sw.js", import.meta.url), "utf8").match(/^const CACHE = "notenheld-v[\d.]+-(\d+)";$/m)[1];
  assert.ok(n >= 29, String(n));
});
