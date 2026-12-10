// Korrektur iPhone (10.12.2026, K1): Safari/WebKit zeichnet ein kombinierendes Zeichen (Unicode-Kategorie M, z. B. die
// Fähnchen U+1D16E/U+1D16F) ohne Grundzeichen nicht – auf Sandras iPhone fehlte das Fähnchen der Achtelnote. Kein
// gezeichnetes SVG und kein Text der App enthält deshalb ein kombinierendes Zeichen: Notensatz (staff.js, chord.js),
// jede Aufgabe aller Stufen aus PACKS (Frage, Schritte, Auflösung, Hilfen, Vorführung), alle Lerntafeln, index.html.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PACKS } from "../src/packs/index.js";
import { noteSvg, restSvg, staffSvg, beamSvg, keySigSvg, FLAG_OUTLINES, GLYPHS } from "../src/staff.js";
import { learnCardsHtml } from "../src/views/learn.js";
import { fresh } from "../src/store.js";
import { N } from "../src/music.js";

const MARK = /\p{M}/u;
const hit = (s) => { const m = String(s).match(MARK); return m ? `U+${m[0].codePointAt(0).toString(16).toUpperCase()}` : null; };
// alle Zeichenketten in einem Wert (Aufgabe, Bild einer Vorführung), Funktionen werden mit ctx aufgerufen
function strings(v, ctx, out = [], depth = 0) {
  if (depth > 6 || v === null || v === undefined) return out;
  if (typeof v === "string") out.push(v);
  else if (typeof v === "function") { try { strings(v(ctx), ctx, out, depth + 1); } catch (e) { /* braucht anderes */ } }
  else if (Array.isArray(v)) v.forEach((x) => strings(x, ctx, out, depth + 1));
  else if (typeof v === "object") Object.values(v).forEach((x) => strings(x, ctx, out, depth + 1));
  return out;
}

test("Probe: die Prüfung erkennt die alten Fähnchen-Zeichen und andere kombinierende Zeichen", () => {
  assert.equal(hit('<text class="flag">\u{1D16E}</text>'), "U+1D16E");
  assert.equal(hit("\u{1D16F}"), "U+1D16F");
  assert.equal(hit("\u{1D165}"), "U+1D165");
  assert.equal(hit("á"), "U+301");
  assert.equal(hit("𝄞 ♯ ♭ ♮ \u{1D15F} \u{1D13D} ä ö ü ß ­  "), null, "Zeichen ohne Kombinieren bleiben erlaubt");
});

test("Notensatz: Noten aller Werte mit Hals nach oben und unten, Pausen, Balken, Vorzeichnungen – ohne kombinierendes Zeichen, Fähnchen als <path>", () => {
  const parts = [];
  for (const clef of ["treble", "bass"]) for (const n of [N("C", 3), N("G", 3), N("E", 4), N("G", 4), N("D", 5), N("A", 5), N("F", 4, 1), N("H", 4, -1)]) {
    for (const value of [1, 2, 4, 8, 16]) {
      const s = noteSvg(n, clef, 170, "", { value });
      parts.push(s);
      if (value >= 8) {
        assert.equal((s.match(/<path class="flag"/g) || []).length, 1, `${clef} ${value}`);
        assert.ok(!/<text[^>]*class="flag"/.test(s));
      }
    }
    for (let k = -7; k <= 7; k++) parts.push(staffSvg(clef, "", { keySig: k }), keySigSvg(clef, k));
  }
  for (const v of [1, 2, 4, 8, 16]) parts.push(restSvg(v, 100));
  parts.push(beamSvg([100, 130, 160], 60, true, [[0, 2]]));
  const bad = parts.map(hit).filter(Boolean);
  assert.deepEqual(bad, []);
  // die Umrisse selbst sind Pfade aus Zahlen und Befehlen
  for (const [k, o] of Object.entries(FLAG_OUTLINES)) assert.match(o.d, /^[MCLVHZ0-9 .-]+$/, k);
});

test("Jede Aufgabe aller Stufen aus PACKS (Frage, Schritte, Auflösung, Hilfen, Vorführung) und alle Lerntafeln: kein kombinierendes Zeichen", () => {
  const state = fresh();
  const bad = [];
  let n = 0, demos = 0;
  for (const pack of PACKS) for (const level of pack.levels) {
    if (typeof level.question !== "function") continue;
    let prev = null;
    for (let i = 0; i < 25; i++) {
      let q;
      try { q = level.question(prev, { notes: {}, round: [], state }); } catch (e) { q = level.question(prev); }
      prev = q;
      const ctx = { q, state };
      const texts = strings(q, ctx);
      for (const f of ["helpText", "helpTable", "intro", "hint", "subtitle", "title"]) strings(level[f], ctx, texts);
      if (typeof level.demo === "function") {
        let d = null;
        try { d = level.demo(q); } catch (e) { d = null; }
        if (d) { demos++; strings(d, ctx, texts); }
      }
      for (const t of texts) { n++; const h = hit(t); if (h) bad.push(`${level.id}: ${h}`); }
    }
  }
  for (const clef of ["treble", "bass"]) { const t = learnCardsHtml(PACKS, clef, { state }); n++; if (hit(t)) bad.push(`Lerntafeln ${clef}: ${hit(t)}`); }
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  if (hit(html)) bad.push(`index.html: ${hit(html)}`);
  assert.deepEqual([...new Set(bad)], []);
  assert.ok(n > 50000 && demos > 500, `${n} Texte, ${demos} Vorführungen geprüft`);
});

test("Zeichentabelle GLYPHS: kein Eintrag ist ein kombinierendes Zeichen (auch nicht die, die heute als Rechteck gezeichnet werden)", () => {
  const all = (v) => (typeof v === "string" ? [v] : Object.values(v).flatMap(all));
  const list = all(GLYPHS);
  assert.ok(list.length >= 12, String(list.length));
  assert.deepEqual(list.map(hit).filter(Boolean), []);
});
