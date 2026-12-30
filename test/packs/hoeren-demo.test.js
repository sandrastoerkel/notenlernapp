// Vorführungen und Lerntafeln des Pakets „Hören“ (Welle 14; Besitzer AP 5). Gerüst-Tests aus AP 3 (PLAN Welle 14,
// AP 3): endgültige Exportnamen, gültige Vorführungen für src/demo.js, Titel der Lerntafeln. Dazu AP 5: jede Zeile und
// jeder Satz mit music.js bzw. den Schlägen nachgerechnet, jede Markierung gegen die Köpfe im SVG, order je Teil der
// Bühne, Klang aus dem Kern (hearOf/playOf), Ablenker aus dem Kern ohne Takt über die Mitte, Abspielknöpfe.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { N, midi, helm, same, range, intervalNumber, intervalSemitones, intervalName, intervalQuality, triadName, triadTypeOf, INTERVAL_NAMES } from "../../src/music.js";
import {
  intervallDemo, durMollDemo, rhythmusDemo, boards, TAFELN, demoTakte, ueberMitte, RICHTIG, BEISPIEL_TERZ,
  BEISPIEL_DREIKLAENGE, BEISPIEL_TAKT, beispielRhythmus, boardHtml, HEAR_BEATS, zeilenOf, wahlOf, rahmen,
} from "../../src/packs/hoeren-demo.js";
import { vorrat, SCHRITTE, hearOf, playOf, LEER_LABEL, ABC, rhythmusName, taktWahlSvg, ueberMitte as kernUeberMitte } from "../../src/packs/hoeren-kern.js";
import { demoHtml, toneSteps } from "../../src/demo.js";
import { BEAT_MS } from "../../src/audio.js";
import { parsePlayAttr, HEAR_GAP, HEAR_CHORD_MS, hearEvents } from "../../src/engine.js";
import { parseBar } from "../../src/packs/notenwerte.js";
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

// AP 7 geändert (Entscheidung Sandra nach M3): die Rhythmus-Vorführung (Stufe 3) liest dazu q.takte
test("Gerüst: Vorführungen zu jeder Aufgabe der Stufen 3, 7, 9 sind gültig und lesen nur q.item (Stufe 3 dazu q.takte)", () => {
  for (const it of vorrat(7)) gueltig(intervallDemo(it), SCHRITTE.intervall);
  for (const it of vorrat(9)) gueltig(durMollDemo(it), SCHRITTE.dreiklang);
  for (const it of vorrat(3)) gueltig(rhythmusDemo(it), SCHRITTE.rhythmus);
  for (const no of [3, 7, 9]) {
    const l = hoeren.levels[no - 1], q = l.question(null, { notes: {} });
    const nur = no === 3 ? { item: q.item, takte: q.takte } : { item: q.item };
    assert.deepEqual(l.demo(nur), l.demo(q), `Stufe ${no}: nur ${Object.keys(nur).map((k) => `q.${k}`).join(" und ")}`);
  }
});

test("Gerüst: Lerntafeln mit den Titeln aus Abschnitt 5, ohne Schlüssel, render liefert HTML", () => {
  assert.deepEqual([...TAFELN], ["Ganz- und Halbtonschritt hören", "Intervalle bis zur Quinte", "So hörst du ein Intervall", "Dur und Moll",
    "So hörst du Dur und Moll", "Grundschlag und Rhythmus", "So hörst du einen Rhythmus"]);
  const b = boards();
  assert.deepEqual(b.map((c) => c.title), [...TAFELN]);
  for (const c of b) { assert.equal(c.clef, undefined); assert.equal(typeof c.render({}), "string"); }
  // geändert (Welle Liedanfänge, AP 4): hoeren.learn hat acht Tafeln – die sieben aus TAFELN und „Liedanfänge als
  // Merkhilfe“ an vierter Stelle (PLAN Welle „Liedanfänge“, Abschnitt 6 „Verdrahtung“); TAFELN und boards() bleiben
  assert.deepEqual(hoeren.learn.map((c) => c.title), [...TAFELN.slice(0, 3), "Liedanfänge als Merkhilfe", ...TAFELN.slice(3)]);
});

/* ---------- Hilfsmittel: SVG lesen ---------- */

const r1 = (v) => Math.round(v * 10) / 10;
// Mitte jedes Notenkopfs: <ellipse class="notehead" cx cy> bzw. hohler Kopf als Pfad (Mitte der ersten beiden Punkte)
function koepfe(svg) {
  const out = [];
  for (const m of svg.matchAll(/<(ellipse|path) class="notehead[^"]*" ([^>]*)\/>/g)) {
    if (m[1] === "ellipse") out.push({ x: +/cx="([\d.-]+)"/.exec(m[2])[1], y: +/cy="([\d.-]+)"/.exec(m[2])[1] });
    else { const p = /d="M([\d.-]+) ([\d.-]+)A[^A]* ([\d.-]+) ([\d.-]+)A/.exec(m[2]); out.push({ x: (+p[1] + +p[3]) / 2, y: (+p[2] + +p[4]) / 2 }); }
  }
  return out;
}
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
const css = readFileSync(new URL("../../css/style.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const MIT_ORDER = new Set();
for (const m of css.matchAll(/@media \(max-width: 599px\) \{([\s\S]*?\})\s*\}/g)) {
  for (const r of m[1].matchAll(/([^{}]+)\{([^}]*)\}/g)) if (/\border\s*:/.test(r[2])) for (const c of r[1].matchAll(/\.([\w-]+)/g)) MIT_ORDER.add(c[1]);
}
const ALLE_DEMOS = () => [
  ...vorrat(7).map((it) => ["intervall", it, intervallDemo(it)]),
  ...vorrat(9).map((it) => ["dreiklang", it, durMollDemo(it)]),
  ...vorrat(3).map((it) => ["rhythmus", it, rhythmusDemo(it)]),
];

/* ---------- Form, order, Alt-Texte ---------- */

test("AP 5: Vorführungen – Frage, Schritt 1 (violett), Schritt 2 (grün), Ergebnis; höchstens 5 Bilder, Marken aus dem Kern", () => {
  for (const [art, it, d] of ALLE_DEMOS()) {
    assert.deepEqual(d.steps, SCHRITTE[art]);
    assert.deepEqual(d.frames.map((f) => f.step), [0, 1, 2, 3], it.key);
    assert.ok(d.frames.slice(0, 3).every((f) => typeof f.text === "string" && f.text && !f.result));
    assert.ok(d.frames[3].result && d.frames[3].result.chips.map((c) => c.step).join() === "1,2", it.key);
  }
  assert.deepEqual(SCHRITTE.intervall, ["1 · Abstand", "2 · Groß oder klein"]);
  assert.deepEqual(SCHRITTE.dreiklang, ["1 · Untere Terz", "2 · Dur oder Moll"]);
  assert.deepEqual(SCHRITTE.rhythmus, ["1 · Töne zählen", "2 · Rhythmus wählen"]);
});

test("AP 5: jedes Teil der Bühne hat ein order unter 600 px (LESSONS: sonst rutscht es vor die Notenzeile)", () => {
  assert.ok(["demo-staff", "demo-keys", "demo-table", "hr-demo-regel"].every((c) => MIT_ORDER.has(c)), [...MIT_ORDER].join());
  let n = 0;
  for (const [, it, d] of ALLE_DEMOS()) for (const f of d.frames) for (const cls of oberste(f.body)) {
    assert.ok(cls.some((c) => MIT_ORDER.has(c)), `${it.key}: ${cls.join(".")}`);
    n++;
  }
  assert.ok(n > 300);
  // die Notenzeile steht in jedem Bild zuerst
  for (const [, it, d] of ALLE_DEMOS()) for (const f of d.frames) assert.ok(oberste(f.body)[0].includes("demo-staff"), it.key);
});

test("AP 5: Alt-Texte – Frage mit der leeren Zeile („hör zu“), Klaviatur, Zählleiste, drei Rhythmen zur Wahl", () => {
  for (const [art, , d] of ALLE_DEMOS()) {
    assert.ok(d.frames[0].body.includes(`aria-label="${LEER_LABEL}"`));
    assert.ok(!koepfe(d.frames[0].body).length, "vor dem Hören keine Noten");
    if (art === "intervall") assert.ok(d.frames[2].body.includes('aria-label="Klaviatur"'));
    if (art === "rhythmus") {
      assert.ok(d.frames[2].body.includes('aria-label="Drei Rhythmen zur Wahl"'));
      assert.ok(d.frames[3].body.includes('aria-label="Zählleiste"'));
    }
  }
  assert.equal(LEER_LABEL, "Notenzeile ohne Noten – hör zu");
  // alle Bilder einer Vorführung gleich hoch (beim Blättern springt nichts)
  for (const [art, it, d] of ALLE_DEMOS()) {
    const hs = d.frames.map((f) => /viewBox="0 0 [\d.]+ ([\d.]+)"/.exec(f.body)[1]);
    // Rhythmus: Bild 3 zeigt die drei Takte untereinander (höher), die anderen Bilder gleich hoch
    if (art === "rhythmus") hs.splice(2, 1);
    assert.equal(new Set(hs).size, 1, it.key);
  }
});

/* ---------- 1. Intervall ---------- */

test("AP 5: „So hörst du ein Intervall“ – jeder Satz mit music.js nachgerechnet (jede Aufgabe der Stufe 7)", () => {
  for (const it of vorrat(7)) {
    const { low, high } = it, d = intervallDemo(it), num = intervalNumber(low, high), semi = intervalSemitones(low, high);
    const stamm = range(low, high).map((n, i, a) => (i === 0 ? low : i === a.length - 1 ? high : n));
    assert.equal(d.frames[0].text, "Hör zu: zwei Töne nacheinander.");
    assert.equal(d.frames[1].text, `${stamm.map(helm).join(" – ")}: ${num} Stufen, eine ${INTERVAL_NAMES[num - 1]}`);
    assert.equal(d.frames[2].text, `${semi} ${semi === 1 ? "Halbton" : "Halbtöne"}: ${intervalName(low, high)}`);
    assert.equal(d.frames[3].result.title, `${intervalName(low, high)} (${helm(low)}–${helm(high)})`);
    assert.deepEqual(d.frames[3].result.chips.map((c) => c.text), [INTERVAL_NAMES[num - 1], intervalQuality(low, high)]);
    // Startregel beim Zählen der Halbtöne (wie „Intervalle“)
    assert.ok(d.frames[2].body.includes("Die Starttaste"));
    assert.ok(/kstart/.test(d.frames[2].body));
  }
  const d = intervallDemo(BEISPIEL_TERZ);
  assert.deepEqual([d.frames[1].text, d.frames[2].text, d.frames[3].result.title], ["c' – d' – e': 3 Stufen, eine Terz", "4 Halbtöne: große Terz", "große Terz (c'–e')"]);
  assert.deepEqual(d.frames[3].result.chips.map((c) => c.text), ["Terz", "groß"]);
});

// AP 7 geändert (Prüfung M3 C 3, PLAN Abschnitt 4): im Ergebnis „nacheinander, dann zusammen“ statt nur zusammen
test("AP 5: „So hörst du ein Intervall“ – Töne wie vor der Antwort (nacheinander im Abstand HEAR_GAP), im Ergebnis nacheinander, dann zusammen", () => {
  assert.equal(HEAR_BEATS * BEAT_MS, HEAR_GAP);
  for (const it of vorrat(7)) {
    const d = intervallDemo(it);
    for (const f of d.frames.slice(0, 3)) {
      assert.deepEqual(toneSteps(f).map((t) => [t.at, midi(t.notes[0])]), [[0, midi(it.low)], [HEAR_GAP, midi(it.high)]], it.key);
    }
    assert.deepEqual(toneSteps(d.frames[3]).map((t) => [t.at, t.chord, t.notes.map(midi)]),
      [[0, false, [midi(it.low)]], [HEAR_GAP, false, [midi(it.high)]], [2 * HEAR_GAP, true, [midi(it.low), midi(it.high)]]]);
  }
});

test("AP 5: „So hörst du ein Intervall“ – Zahlenkreise der Stufen sitzen auf den Köpfen, Halbtöne auf der Klaviatur", () => {
  for (const it of vorrat(7)) {
    const d = intervallDemo(it), svg = d.frames[1].body, num = intervalNumber(it.low, it.high);
    const kreise = [...svg.matchAll(/<g class="dm-num"><circle cx="([\d.]+)"/g)].map((m) => +m[1]);
    const xs = [...new Set(koepfe(svg).map((k) => r1(k.x)))].sort((a, b) => a - b);
    assert.equal(kreise.length, num, it.key);
    assert.deepEqual(kreise.map(r1), xs, it.key);
    // Bild 3: genau die Halbtöne über dem unteren Ton gezählt (1 … semi), Start auf dem unteren Ton
    const keys = d.frames[2].body, semi = intervalSemitones(it.low, it.high);
    const counts = [...keys.matchAll(/class="kcount(?: on-black)?" x="[\d.]+" y="[\d.]+" text-anchor="middle">(\d+)</g)].map((m) => +m[1]);
    assert.deepEqual(counts.sort((a, b) => a - b), Array.from({ length: semi }, (_, i) => i + 1), it.key);
    assert.match(keys, new RegExp(`data-start="${midi(it.low)}"`));
  }
});

/* ---------- 2. Dur und Moll ---------- */

test("AP 5: „So hörst du Dur und Moll“ – Sätze nachgerechnet, nur die Terz-Regel (jede Aufgabe der Stufe 9)", () => {
  for (const it of vorrat(9)) {
    const d = durMollDemo(it), [g, t] = it.notes, semi = midi(t) - midi(g), typ = triadTypeOf(it.notes);
    const terz = semi === 4 ? "große Terz" : "kleine Terz", name = typ === "dur" ? "Dur" : "Moll";
    assert.equal(semi === 4, typ === "dur", it.key);
    assert.equal(d.frames[0].text, "Dur oder Moll?");
    assert.equal(d.frames[1].text, `${helm(g)}–${helm(t)}: ${terz}`);
    assert.equal(d.frames[2].text, `In Grundstellung: ${`${terz} unten → ${name}`.replace(/ /g, "\u00a0")}`, "Regel mit geschützten Leerzeichen");
    assert.equal(d.frames[3].result.title, `${triadName(it.root, typ)}-Dreiklang`);
    assert.deepEqual(d.frames[3].result.chips.map((c) => c.text), [terz, name]);
    const alles = d.frames.map((f) => (f.text || "") + JSON.stringify(f.result || "")).join(" ");
    assert.ok(!/hell|fröhlich|traurig|dunkel/i.test(alles));
  }
  const [dur, moll] = BEISPIEL_DREIKLAENGE.map(durMollDemo);
  assert.deepEqual([dur.frames[1].text, dur.frames[2].text, dur.frames[3].result.title], ["c'–e': große Terz", "In Grundstellung: große\u00a0Terz\u00a0unten\u00a0→\u00a0Dur", "C-Dur-Dreiklang"]); // Nachprüfung: Wortlaut Sandra 07.12.
  assert.deepEqual([moll.frames[1].text, moll.frames[2].text, moll.frames[3].result.title], ["c'–es': kleine Terz", "In Grundstellung: kleine\u00a0Terz\u00a0unten\u00a0→\u00a0Moll", "c-Moll-Dreiklang"]);
});

// AP 7 geändert (Prüfung M3 C 3, PLAN Abschnitt 4): Frage „zusammen, dann nacheinander“ statt nur zusammen
test("AP 5: „So hörst du Dur und Moll“ – Klang: Frage zusammen, dann nacheinander, Schritt 1 nur Grundton und Terz, Schritt 2 Ton für Ton, Ergebnis zusammen", () => {
  for (const it of vorrat(9)) {
    const d = durMollDemo(it), m = it.notes.map(midi);
    const ts = d.frames.map((f) => toneSteps(f).map((t) => [t.at, t.chord, t.notes.map(midi)]));
    assert.deepEqual(ts[0], [[0, true, m], ...m.map((x, k) => [HEAR_CHORD_MS + k * HEAR_GAP, false, [x]])]);
    assert.deepEqual(ts[1], [[0, false, [m[0]]], [HEAR_GAP, false, [m[1]]]]);
    assert.deepEqual(ts[2], m.map((x, k) => [k * HEAR_GAP, false, [x]]));
    assert.deepEqual(ts[3], [[0, true, m]]);
  }
});

test("AP 5: „So hörst du Dur und Moll“ – Klammer rechts neben den Köpfen umfasst genau Grundton und Terz (gegen die Köpfe im SVG)", () => {
  for (const it of vorrat(9)) {
    const d = durMollDemo(it);
    for (const f of d.frames.slice(1)) {
      const k = koepfe(f.body), p = /<path class="hr-demo-klammer hr-demo-t1"[^>]*d="M([\d.]+) ([\d.]+)H([\d.]+)V([\d.]+)H/.exec(f.body);
      assert.ok(p, it.key);
      assert.equal(k.length, 3, it.key);
      const x = +p[3], y0 = +p[2], y1 = +p[4];
      const [g, t, q] = [...k].sort((a, b) => b.y - a.y); // von unten
      // rechts neben allen Köpfen, nah dran
      for (const h of k) assert.ok(x > h.x + 8 && x < h.x + 30, `${it.key}: x ${x} gegen Kopf ${h.x}`);
      assert.ok(y0 >= g.y && y1 <= t.y, `${it.key}: Klammer umfasst Grundton und Terz`);
      assert.ok(y1 > q.y, `${it.key}: Quinte außerhalb`);
    }
  }
});

/* ---------- 3. Rhythmus ---------- */

const beatsOfEl = (e) => (4 / e.v) * (e.dot ? 1.5 : 1);
const silbe = (b) => (Number.isInteger(b) ? String(b + 1) : `${Math.floor(b) + 1} +`);
function einsaetze(bar) {
  let t = 0;
  return parseBar(bar).flatMap((e) => { const a = t; t += beatsOfEl(e); return e.rest ? [] : [a]; });
}
const ohneTags = (s) => s.replace(/<[^>]+>/g, "");

test("AP 5: „So hörst du einen Rhythmus“ – Zahl der Töne und Einsätze aus den Schlägen nachgerechnet; nur B hat diese Einsätze", () => {
  for (const it of vorrat(3)) {
    const d = rhythmusDemo(it), e = einsaetze(it.bar), takte = demoTakte(it);
    assert.equal(d.frames[0].text, "Erst zählt die App vor (vier Klicks), dann klingt ein Takt.");
    assert.equal(d.frames[1].text, `${e.length} Töne`);
    const s = e.map(silbe), liste = s.length < 2 ? s.join("") : `${s.slice(0, -1).join(", ")} und ${s[s.length - 1]}`;
    assert.equal(ohneTags(d.frames[2].text), `Nur ${ABC[RICHTIG]} setzt auf ${liste} ein.`);
    // die Zählsilbe „+“ abgesetzt wie in „Notenwerte“
    if (s.some((x) => x.includes("+"))) assert.ok(d.frames[2].text.includes('<span class="nw-und">+</span>'));
    assert.equal(d.frames[3].result.title, `Rhythmus ${ABC[RICHTIG]}: ${rhythmusName(it.bar)}`);
    assert.deepEqual(d.frames[3].result.chips.map((c) => c.text), [`${e.length} Töne`, `Rhythmus ${ABC[RICHTIG]}`]);
    // der richtige Takt steht an der Stelle B, die anderen haben gleich viele Töne und andere Einsätze
    assert.equal(takte[RICHTIG], it);
    for (const [k, x] of takte.entries()) {
      assert.ok(vorrat(3).includes(x), "aus dem Vorrat des Kerns");
      assert.equal(einsaetze(x.bar).length, e.length);
      if (k !== RICHTIG) assert.notDeepEqual(einsaetze(x.bar), e, it.key);
    }
    assert.notDeepEqual(einsaetze(takte[0].bar), einsaetze(takte[2].bar));
  }
  const d = rhythmusDemo(beispielRhythmus());
  assert.equal(ohneTags(d.frames[2].text), "Nur B setzt auf 1, 2, 2 + und 3 ein.");
  assert.equal(d.frames[1].text, "4 Töne");
  assert.equal(beispielRhythmus().bar, BEISPIEL_TAKT);
});

test("AP 5: Rhythmus – kein Takt der Vorführung geht über die Taktmitte (Entscheidung Sandra 07.12.2026), Ablenker fest je Aufgabe", () => {
  assert.equal(ueberMitte("2 2"), false); assert.equal(ueberMitte("4 2 4"), true); assert.equal(ueberMitte("4. 8 2"), false);
  assert.equal(ueberMitte("4 4. 8 4"), true); assert.equal(ueberMitte("4 r2 4"), false); assert.equal(ueberMitte("8 8 4 2"), false);
  assert.equal(ueberMitte(BEISPIEL_TAKT), false);
  // geprüft, wo der Vorrat zwei Ablenker ohne Takt über die Mitte hergibt (nach AP 4 enthält der Vorrat keine solchen Takte
  // mehr, dann gilt es für jede Aufgabe)
  const moeglich = (it) => new Set(vorrat(3).filter((x) => x.toene === it.toene && !ueberMitte(x.bar)).map((x) => einsaetze(x.bar).join())).size >= 3;
  let n = 0;
  for (const it of vorrat(3).filter((x) => !ueberMitte(x.bar) && moeglich(x))) {
    n++;
    for (const x of demoTakte(it)) assert.equal(ueberMitte(x.bar), false, `${it.bar}: ${x.bar}`);
    assert.deepEqual(demoTakte(it), demoTakte(it));
  }
  assert.ok(n >= 15, String(n));
});

test("AP 5: Rhythmus – Klang aus dem Kern (Tonhöhe, Dauern), Vorzähler nur in der Frage, Grundschlag überall, wo es klingt", () => {
  for (const it of vorrat(3)) {
    const d = rhythmusDemo(it), h = hearOf(it), p = playOf(it);
    const tonhoehe = h.hear.find((e) => !e.rest).note;
    const f0 = d.frames[0];
    assert.equal(f0.countIn, h.countIn); assert.equal(f0.pulse, true);
    assert.deepEqual(f0.beats, h.hear.map((e) => e.beats));
    assert.deepEqual(f0.tones.map((n) => (n ? midi(n) : null)), h.hear.map((e) => (e.rest ? null : midi(e.note))));
    const ts = toneSteps(f0), klicks = ts.filter((t) => t.click), toene = ts.filter((t) => !t.click);
    // vier Klicks Vorzähler, dann je Schlag ein Klick Grundschlag; die Töne auf ihren Einsätzen
    assert.deepEqual(klicks.slice(0, h.countIn).map((t) => t.at), Array.from({ length: h.countIn }, (_, k) => k * BEAT_MS));
    assert.equal(klicks.length, h.countIn + 4);
    assert.deepEqual(toene.map((t) => t.at), einsaetze(it.bar).map((b) => (h.countIn + b) * BEAT_MS));
    assert.ok(toene.every((t) => same(t.notes[0], tonhoehe)));
    for (const f of [d.frames[1], d.frames[3]]) {
      assert.equal(f.countIn, undefined); assert.equal(f.pulse, true);
      assert.deepEqual(f.tones.map((n) => (n ? midi(n) : null)), p.play.map((e) => (e.rest ? null : midi(e.note))));
    }
  }
});

test("AP 5: Rhythmus – Ringe sitzen auf den Köpfen der Einsätze, der Rahmen umfasst genau das richtige Notenbild (gegen das SVG)", () => {
  for (const it of vorrat(3)) {
    const d = rhythmusDemo(it), svg = d.frames[1].body;
    const ringe = [...svg.matchAll(/<ellipse class="hr-demo-ring hr-demo-t1" cx="([\d.]+)" cy="([\d.]+)"/g)].map((m) => ({ x: +m[1], y: +m[2] }));
    const k = koepfe(svg);
    assert.equal(ringe.length, einsaetze(it.bar).length, it.key);
    assert.equal(k.length, ringe.length, it.key);
    const sx = (a) => a.map((p) => `${r1(p.x)}|${r1(p.y)}`).sort();
    assert.deepEqual(sx(ringe), sx(k), it.key);
    // Bild 3: die Köpfe jeder Zeile (Lage aus taktWahlSvg) – nur die Zeile B liegt im Rahmen
    const wahl = d.frames[2].body, z = zeilenOf(wahl);
    assert.equal(z.length, 3);
    const r = /<rect class="hr-demo-rahmen hr-demo-t2" x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/.exec(wahl);
    const [rx, ry, rw, rh] = r.slice(1).map(Number);
    const teile = wahl.split(/(?=<svg x="0" y=")/).slice(1);
    teile.forEach((teil, i) => {
      const ks = koepfe(teil.slice(0, teil.indexOf("</svg>"))).map((p) => ({ x: p.x, y: p.y + z[i].y }));
      assert.ok(ks.length >= 2);
      const drin = ks.map((p) => p.x > rx && p.x < rx + rw && p.y > ry && p.y < ry + rh);
      assert.ok(drin.every((b) => b === (i === RICHTIG)), `${it.key}: Zeile ${ABC[i]}`);
    });
  }
});

/* ---------- Lerntafeln ---------- */

const ATTR = { "data-play": "play", "data-beats": "beats", "data-count-in": "countIn", "data-together": "together", "data-pulse": "pulse" };
function knoepfe(html) {
  return [...html.matchAll(/<button([^>]*)>([^<]*)<\/button>/g)].filter((m) => /data-play=/.test(m[1])).map((m) => {
    const dataset = {};
    for (const a of m[1].matchAll(/(data-[\w-]+)(?:="([^"]*)")?/g)) if (ATTR[a[1]]) dataset[ATTR[a[1]]] = a[2] === undefined ? "" : a[2];
    return { dataset, text: m[2], aria: (/aria-label="([^"]*)"/.exec(m[1]) || [])[1], p: parsePlayAttr(dataset) };
  });
}
const tafelHtml = (i) => boards()[i].render({});

test("AP 5: Lerntafeln – jeder Abspielknopf gültig (parsePlayAttr), aria-label „Hörbeispiel … abspielen“", () => {
  let n = 0;
  for (let i = 0; i < TAFELN.length; i++) for (const b of knoepfe(tafelHtml(i))) {
    assert.ok(b.p, `${TAFELN[i]}: ${b.text}`);
    assert.ok(b.text.startsWith("▶"), b.text);
    assert.match(b.aria, /^Hörbeispiel .+ abspielen$/);
    n++;
  }
  assert.equal(n, 2 + 6 + 2 + 2);
});

test("AP 5: Tafel „Ganz- und Halbtonschritt hören“ – c'–cis' (1 Halbton) und c'–d' (2), Klaviatur mit genau diesen Tönen", () => {
  const html = tafelHtml(0), bs = knoepfe(html);
  assert.deepEqual(bs.map((b) => b.text), ["▶ Halbtonschritt c'–cis'", "▶ Ganztonschritt c'–d'"]);
  assert.deepEqual(bs.map((b) => b.p.notes), [[60, 61], [60, 62]]);
  const tastaturen = html.split('<div class="hr-demo-keys">').slice(1);
  assert.equal(tastaturen.length, 2);
  tastaturen.forEach((t, i) => {
    const marks = [...t.matchAll(/class="[wb]key mark[^"]*" data-midi="(\d+)"/g)].map((m) => +m[1]);
    assert.deepEqual(marks.sort((a, b) => a - b), bs[i].p.notes);
    assert.match(t, /aria-label="Klaviatur"/);
  });
});

test("AP 5: Tafel „Intervalle bis zur Quinte“ – sechs Zeilen über c', jede Zeile mit music.js nachgerechnet", () => {
  const html = tafelHtml(1);
  assert.deepEqual([...html.matchAll(/<th scope="col">([^<]*)<\/th>/g)].map((m) => m[1]), ["Intervall", "Beispiel", "Halbtöne", "▶"]);
  const rows = [...html.matchAll(/<tr><th scope="row">([^<]*)<\/th><td>([^<]*)<\/td><td>([^<]*)<\/td><td>([\s\S]*?)<\/td><\/tr>/g)];
  assert.equal(rows.length, 6);
  const namen = [];
  for (const [, name, beispiel, halb, cell] of rows) {
    const [b] = knoepfe(cell), [a, c] = b.p.notes;
    assert.equal(a, 60);
    assert.equal(+halb, c - a);
    assert.ok(beispiel.startsWith("c'–"), beispiel);
    // Name aus der Schreibweise im Beispiel (music.js), Halbtöne aus dem Klang
    const hi = { "des'": N("D", 4, -1), "d'": N("D", 4), "es'": N("E", 4, -1), "e'": N("E", 4), "f'": N("F", 4), "g'": N("G", 4) }[beispiel.split("–")[1]];
    assert.equal(name, intervalName(N("C", 4), hi));
    assert.equal(midi(hi), c);
    assert.equal(b.aria, `Hörbeispiel ${name} c' bis ${helm(hi)} abspielen`);
    namen.push(name);
  }
  assert.deepEqual(namen, ["kleine Sekunde", "große Sekunde", "kleine Terz", "große Terz", "reine Quarte", "reine Quinte"]);
});

test("AP 5: Tafel „Dur und Moll“ – ▶ C-Dur, ▶ c-Moll (zusammen) je mit den Noten des Dreiklangs", () => {
  const html = tafelHtml(3), bs = knoepfe(html);
  assert.deepEqual(bs.map((b) => b.text), ["▶ C-Dur", "▶ c-Moll"]);
  assert.deepEqual(bs.map((b) => b.p.notes), [[60, 64, 67], [60, 63, 67]]);
  assert.ok(bs.every((b) => b.p.together));
  assert.deepEqual(bs.map((b) => b.aria), ["Hörbeispiel C-Dur-Dreiklang abspielen", "Hörbeispiel c-Moll-Dreiklang abspielen"]);
  const zeilen = html.split('<div class="hr-demo-zeile">').slice(1);
  assert.equal(zeilen.length, 2);
  zeilen.forEach((z) => assert.equal(koepfe(z).length, 3));
});

test("AP 5: Tafel „Grundschlag und Rhythmus“ – ▶ Vorzähler (vier Klicks), ▶ Takt mit Grundschlag (Klang aus dem Kern), Takt mit Zählzeiten", () => {
  const html = tafelHtml(5), [vor, takt] = knoepfe(html), it = beispielRhythmus(), h = hearOf(it);
  assert.equal(vor.text, "▶ Vorzähler");
  assert.deepEqual([vor.p.notes, vor.p.countIn, vor.p.pulse], [[], 4, false]);
  assert.equal(takt.text, "▶ Takt mit Grundschlag");
  assert.deepEqual(takt.p.beats, parseBar(BEISPIEL_TAKT).map(beatsOfEl));
  assert.deepEqual(takt.p.notes, h.hear.map((e) => (e.rest ? null : midi(e.note))));
  assert.deepEqual([takt.p.countIn, takt.p.pulse], [h.countIn, true]);
  // Zählzeiten unter den Noten: 1 · 2 · + · 3 (4)
  const silben = [...html.matchAll(/<text class="nw-cnt[^"]*"[^>]*>([\s\S]*?)<\/text>/g)].map((m) => ohneTags(m[1]));
  assert.deepEqual(silben, ["1", "2", "+", "3 (4)"].flatMap((x) => x.split(" ")));
});

test("AP 5: Tafeln mit Vorführung – Beispiele fest (große Terz c'–e'; C-Dur und c-Moll; „4 8 8 2“), Wahl nur bei Dur und Moll", () => {
  const b = boards();
  assert.deepEqual(b.map((c) => !!c.mount), [false, false, true, false, true, false, true]);
  assert.ok(same(BEISPIEL_TERZ.low, N("C", 4)) && same(BEISPIEL_TERZ.high, N("E", 4)));
  assert.deepEqual(BEISPIEL_DREIKLAENGE.map((x) => x.notes.map(midi)), [[60, 64, 67], [60, 63, 67]]);
  assert.match(boardHtml("intervall"), /data-hr-demo-board="intervall"/);
  assert.ok(!/data-ex=/.test(boardHtml("intervall")) && !/data-ex=/.test(boardHtml("rhythmus")));
  assert.deepEqual([...boardHtml("durmoll").matchAll(/data-ex="\d+" aria-pressed="(?:true|false)">([^<]*)</g)].map((m) => m[1]), ["C-Dur-Dreiklang", "c-Moll-Dreiklang"]);
  // jede Tafel steht über die ganze Breite (eigenes Element, nicht .legend > div)
  for (let i = 0; i < TAFELN.length; i++) assert.match(tafelHtml(i), new RegExp(`^<section class="hr-demo-tafel" data-tafel="${i + 1}">`));
});

// Prüfung M3 (AP 5 [OFFEN] 3): jedes Bild mit Klang läuft über die Planung, und „Abspielen“ bleibt stehen, bis sein
// Klang zu Ende ist (demo.frameMs) – kein Takt, kein Intervall, kein Akkord wird vom nächsten Bild abgeschnitten.
import { timedFrame, frameMs, frameEvents, FRAME_MS } from "../../src/demo.js";
import { scheduleLength } from "../../src/audio.js";
test("Prüfung M3: Vorführungen „Hören“ – jedes Bild mit Klang ist geplant, Abspielen wartet sein Ende ab", () => {
  const demos = [[3, rhythmusDemo], [7, intervallDemo], [9, durMollDemo]];
  let n = 0;
  for (const [no, make] of demos) for (const it of vorrat(no)) for (const f of make(it).frames) {
    if (!(f.tones || []).length) { assert.equal(frameMs(f), FRAME_MS); continue; }
    assert.equal(timedFrame(f), true, `${it.key}: Bild mit Klang über die Planung`);
    const len = scheduleLength(frameEvents(toneSteps(f))) * 1000;
    assert.ok(frameMs(f) >= len - 1e-6 && frameMs(f) >= FRAME_MS, `${it.key}: ${frameMs(f)} ≥ ${len}`);
    n++;
  }
  assert.ok(n > 300, `${n} Bilder`);
  // Beispiel: Rhythmus „4 8 8 2“ mit Vorzähler steht über 4 s, das Intervall c'–e' (zwei Töne im Abstand HEAR_GAP) über 1 s
  const r = rhythmusDemo(vorrat(3).find((it) => it.bar === "4 8 8 2")).frames[0];
  assert.ok(frameMs(r) >= 4 * BEAT_MS + 4 * BEAT_MS);
  const iv = intervallDemo(vorrat(7).find((it) => it.key === "g3|C-E")).frames[0];
  assert.ok(frameMs(iv) >= HEAR_GAP + 700);
});

// AP 7 (Entscheidung Sandra nach M3, 07.12.2026): Die Rhythmus-Vorführung nach der Antwort zeigt die A/B/C der eben
// gelösten Aufgabe (q.takte) – Takte, Buchstabe im Satz „Nur … setzt auf …“, Rahmen und Ergebnis; die Lerntafel (ohne
// Aufgabe) behält ihr festes Beispiel mit B.
test("AP 7: Rhythmus-Vorführung nach der Antwort – A/B/C, Buchstabe und Rahmen der eben gelösten Aufgabe (jede Lage A, B, C)", () => {
  const stufe3 = hoeren.levels[2];
  let s = 7;
  const rand = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const lagen = new Set();
  for (let k = 0; k < 300; k++) {
    const q = stufe3.question(null, { notes: {}, rand });
    const d = stufe3.demo(q), i = ABC.indexOf(q.answer), wahl = d.frames[2].body;
    lagen.add(q.answer);
    assert.equal(q.takte.length, 3);
    assert.equal(q.takte[i], q.item, "der Buchstabe der Aufgabe gehört zum gehörten Takt");
    // dieselben drei Takte in derselben Reihenfolge wie in der Aufgabe (gegen das SVG der Aufgabe, ohne Beschnitt)
    assert.equal(wahl, `<div class="demo-staff">${mitRahmen(taktWahlSvg(q.takte), i)}</div>`, q.item.key);
    const e = einsaetze(q.item.bar).map(silbe), liste = e.length < 2 ? e.join("") : `${e.slice(0, -1).join(", ")} und ${e[e.length - 1]}`;
    assert.equal(ohneTags(d.frames[2].text), `Nur ${q.answer} setzt auf ${liste} ein.`);
    assert.equal(d.frames[3].result.title, `Rhythmus ${q.answer}: ${rhythmusName(q.item.bar)}`);
    assert.deepEqual(d.frames[3].result.chips.map((c) => c.text), [`${q.item.toene} Töne`, `Rhythmus ${q.answer}`]);
    // nur die Zeile der Aufgabe liegt im Rahmen (Köpfe gegen das SVG)
    const z = zeilenOf(wahl), r = /<rect class="hr-demo-rahmen hr-demo-t2" x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/.exec(wahl);
    const [rx, ry, rw, rh] = r.slice(1).map(Number);
    wahl.split(/(?=<svg x="0" y=")/).slice(1).forEach((teil, j) => {
      const ks = koepfe(teil.slice(0, teil.indexOf("</svg>"))).map((p) => ({ x: p.x, y: p.y + z[j].y }));
      assert.ok(ks.every((p) => (p.x > rx && p.x < rx + rw && p.y > ry && p.y < ry + rh) === (j === i)), `${q.item.key}: Zeile ${ABC[j]}`);
    });
  }
  assert.deepEqual([...lagen].sort(), ["A", "B", "C"], "jede Lage kam vor");
  // ohne Aufgabe (Lerntafel) und mit ungültigen Takten: das feste Beispiel mit B
  const it = beispielRhythmus();
  for (const t of [undefined, null, [], [it], [it, it], demoTakte(it).slice(0, 2), vorrat(3).filter((x) => x !== it).slice(0, 3)]) {
    const d = rhythmusDemo(it, t);
    assert.equal(ohneTags(d.frames[2].text), "Nur B setzt auf 1, 2, 2 + und 3 ein.");
    assert.equal(d.frames[2].body, rhythmusDemo(it).frames[2].body);
  }
  assert.deepEqual(wahlOf(it), { takte: demoTakte(it), richtig: RICHTIG });
});
const mitRahmen = (svg, i) => svg.replace(/<\/svg>$/, `${rahmen(svg, i, 2)}</svg>`);

test("AP 7: Taktmitte – die Vorführung nimmt die Regel aus dem Kern (eine Regel, Prüfung M3 C 2)", () => {
  assert.equal(ueberMitte, kernUeberMitte);
  assert.ok(!/TAKTMITTE/.test(readFileSync(new URL("../../src/packs/hoeren-demo.js", import.meta.url), "utf8")));
});

// AP 7 (Prüfung M3 C 3): Die beiden Bilder klingen wie die Aufgabe – dieselben Einsätze, Töne und Lautstärken des
// Zusammenklangs wie hearEvents mit "sequence-together" (Intervall, nach der Antwort in Stufe 7) bzw. "both"
// (Dreiklang, vor der Antwort in Stufe 10); die Dauer der Einzeltöne darf abweichen (Bild: ein Abstand, Aufgabe HEAR_DUR).
test("AP 7: Vorführungen „Hören“ – „nacheinander, dann zusammen“ und „zusammen, dann nacheinander“ wie die Planung der Aufgabe", () => {
  const form = (evs) => evs.map((e) => [Math.round(e.at * 1000), midi(e.note), e.vol === undefined ? null : +e.vol.toFixed(6)])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  for (const it of vorrat(7)) {
    const f = intervallDemo(it).frames[3];
    assert.deepEqual(form(frameEvents(toneSteps(f))), form(hearEvents({ hear: [it.low, it.high], hearMode: "sequence-together" })), it.key);
    assert.equal(playOf(it).playMode, "sequence-together");
    assert.deepEqual(form(frameEvents(toneSteps(f))), form(hearEvents({ ...playOf(it) }, 0, { play: true })), `${it.key}: wie nach der Antwort`);
  }
  for (const it of vorrat(9)) {
    const f = durMollDemo(it).frames[0];
    assert.deepEqual(form(frameEvents(toneSteps(f))), form(hearEvents({ hear: it.notes, hearMode: "both" })), it.key);
    assert.equal(hearOf(it).hearMode, "both", "Dreiklang vor der Antwort: zusammen, dann nacheinander");
  }
  // chord nur mit einem bekannten Wert; ohne chord bleibt jedes Bild wie vorher
  assert.deepEqual(toneSteps({ tones: [60, 64], beats: [1, 1], chord: "quer" }).map((t) => t.chord), [false, false]);
  assert.deepEqual(toneSteps({ tones: [60, 64], chord: "after" }).map((t) => [t.at, t.chord]), [[0, false], [260, false], [520, true]]);
  assert.deepEqual(toneSteps({ tones: [60, 64], beats: [1, 1], chord: "before" }).map((t) => [t.at, t.chord]), [[0, true], [0, false], [BEAT_MS, false]]);
});
