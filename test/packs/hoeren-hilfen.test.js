// Hilfen des Pakets „Hören“ (Welle 14; Besitzer AP 5). Gerüst-Tests aus AP 3 (PLAN Welle 14, AP 3): endgültige
// Exportnamen, gültige Ausgaben, Regel für den Anfangston der Hörbeispiele (Abschnitt 3). Dazu AP 5: kein Hörbeispiel
// beginnt auf dem tiefsten Ton der Aufgabe (über jede Aufgabe jeder Stufe), jeder Knopf mit data-play (parsePlayAttr),
// aria-label und dem Satz bei „Ton aus“, jede Zeile der Tabellen mit music.js nachgerechnet, nur die Terz-Regel.
import { test } from "node:test";
import assert from "node:assert/strict";
import { N, same, midi, helm, intervalNumber, intervalSemitones, intervalName, triadName, INTERVAL_NAMES, TRIAD_TYPES } from "../../src/music.js";
import { beispielStart, hilfeHtml, HILFE_STUFEN, BEISPIEL_C, BEISPIEL_G } from "../../src/packs/hoeren-hilfen.js";
import { vorrat } from "../../src/packs/hoeren-kern.js";
import { parsePlayAttr, playAttrQuestion, hearEvents, playButton, helpsHtml, MUTED_TEXT } from "../../src/engine.js";
import { setMuted, isMuted } from "../../src/audio.js";
import { BEAT_MS } from "../../src/audio.js";
import hoeren from "../../src/packs/hoeren.js";
import { liedBlock } from "../../src/packs/hoeren-lieder.js";

test("Gerüst: Hilfen je Stufe mit Hilfen (1, 3, 5, 7, 9), Klassen hr-hilfe-, sonst leer", () => {
  assert.deepEqual([...HILFE_STUFEN], [1, 3, 5, 7, 9]);
  assert.deepEqual(hoeren.levels.filter((l) => l.helps && l.helps.length).map((l) => l.no), [...HILFE_STUFEN]);
  for (let no = 1; no <= 10; no++) {
    const html = hilfeHtml(no, vorrat(no)[0]);
    if (HILFE_STUFEN.includes(no)) {
      assert.equal(typeof html, "string");
      assert.ok(/class="hr-hilfe/.test(html), `Stufe ${no}`);
      // die Stufe zeigt das HTML als Tabelle der Hilfen
      // geändert (Welle Liedanfänge, AP 4): für 5 und 7 hängt der Block „Merkhilfe: Liedanfänge“ an (liedBlock); für
      // 1, 3, 9 liefert er "", das HTML bleibt hilfeHtml(no)
      assert.equal(hoeren.levels[no - 1].helpTable({}), hilfeHtml(no) + liedBlock(no));
      if (![5, 7].includes(no)) assert.equal(hoeren.levels[no - 1].helpTable({}), hilfeHtml(no));
    } else assert.equal(html, "");
  }
});

test("Hörbeispiele beginnen auf c', liegt die Aufgabe selbst auf c', auf g' (kein Abgleichen gleicher Töne)", () => {
  assert.ok(same(BEISPIEL_C, N("C", 4)) && same(BEISPIEL_G, N("G", 4)));
  assert.equal(beispielStart(), BEISPIEL_C);
  for (let no = 1; no <= 10; no++) for (const it of vorrat(no)) {
    const s = beispielStart(it);
    if (it.art === "rhythmus") { assert.equal(s, BEISPIEL_C); continue; }
    const low = it.art === "dreiklang" ? it.notes[0] : it.low;
    assert.ok(!same(s, low), `${it.key}: Hörbeispiel beginnt nicht auf dem tiefsten Ton der Aufgabe`);
    assert.equal(s, same(low, N("C", 4)) ? BEISPIEL_G : BEISPIEL_C, it.key);
  }
});

/* ---------- AP 5 ---------- */

// Knöpfe mit data-play aus dem HTML: { attrs, dataset, text, aria }
const ATTR = { "data-play": "play", "data-beats": "beats", "data-count-in": "countIn", "data-together": "together", "data-pulse": "pulse" };
function knoepfe(html) {
  return [...html.matchAll(/<button([^>]*)>([^<]*)<\/button>/g)].filter((m) => /data-play=/.test(m[1])).map((m) => {
    const dataset = {};
    for (const a of m[1].matchAll(/(data-[\w-]+)(?:="([^"]*)")?/g)) if (ATTR[a[1]]) dataset[ATTR[a[1]]] = a[2] === undefined ? "" : a[2];
    const aria = (/aria-label="([^"]*)"/.exec(m[1]) || [])[1];
    return { dataset, text: m[2], aria, cls: (/class="([^"]*)"/.exec(m[1]) || [])[1] };
  });
}
const mid = (b) => parsePlayAttr(b.dataset).notes;
// Ton zu einer MIDI-Nummer nur für Vergleiche über den Klang
const aufgabeTiefster = (it) => (it.art === "dreiklang" ? it.notes[0] : it.low);
const aufgabeToene = (it) => (it.art === "dreiklang" ? it.notes : [it.low, it.high]).map(midi);

test("AP 5: kein Hörbeispiel beginnt auf dem tiefsten Ton der Aufgabe (jede Aufgabe jeder Stufe mit Hilfen, über den Klang)", () => {
  let n = 0;
  for (const no of [1, 5, 7, 9]) for (const it of vorrat(no)) {
    const bs = knoepfe(hilfeHtml(no, it));
    assert.ok(bs.length >= 2, `${no} ${it.key}`);
    for (const b of bs) {
      const notes = mid(b);
      assert.notEqual(notes[0], midi(aufgabeTiefster(it)), `${no} ${it.key}: ${b.text}`);
      // auch nicht derselbe Klang wie die Aufgabe (gleiche Töne)
      assert.notDeepEqual(notes, aufgabeToene(it), `${no} ${it.key}: ${b.text}`);
      n++;
    }
  }
  assert.ok(n > 500);
  // Stufe 3 (Rhythmus): der Knopf spielt nur Klicks, keine Töne
  for (const it of vorrat(3)) for (const b of knoepfe(hilfeHtml(3, it))) assert.ok(mid(b).every((x) => x === null));
});

test("AP 5: jeder Knopf: data-play gültig (parsePlayAttr), sichtbar „▶ …“, aria-label „Hörbeispiel … abspielen“ mit den Tönen", () => {
  for (const no of HILFE_STUFEN) for (const it of [undefined, ...vorrat(no)]) {
    for (const b of knoepfe(hilfeHtml(no, it))) {
      const p = parsePlayAttr(b.dataset);
      assert.ok(p, `${no}: ${b.text}`);
      assert.ok(b.text.startsWith("▶ "), b.text);
      assert.match(b.aria, /^Hörbeispiel .+ abspielen$/);
      assert.ok(/\bhr-hilfe-play\b/.test(b.cls) && /\bbtn\b/.test(b.cls));
      // zwei Töne: das aria-label nennt sie „c' bis e'“ (Helmholtz), der Text „c'–e'“
      if (p.notes.length === 2 && !p.together) {
        const t = b.text.match(/([a-h]\w*'+)–([a-h]\w*'+)/);
        assert.ok(t, b.text);
        assert.ok(b.aria.includes(`${t[1]} bis ${t[2]}`), b.aria);
      }
    }
  }
});

// Intervallname aus den beiden Tönen des Knopfs, mit music.js (Schreibweise aus dem Text)
// (b = H mit ♭, deutsche Notennamen)
const noteAus = (t) => {
  const m = /^([a-h])(is|es|s)?('+)$/.exec(t), oct = 3 + m[3].length;
  if (m[1] === "b") return N("H", oct, -1);
  return N(m[1].toUpperCase(), oct, m[2] === "is" ? 1 : m[2] ? -1 : 0);
};

test("AP 5: Stufe 1 – Halbtonschritt (1 Halbton) und Ganztonschritt (2 Halbtöne) über dem Anfangston, Namen passen zum Klang", () => {
  for (const it of [undefined, ...vorrat(1)]) {
    const s = beispielStart(it), [h, g] = knoepfe(hilfeHtml(1, it));
    assert.deepEqual(mid(h), [midi(s), midi(s) + 1]);
    assert.deepEqual(mid(g), [midi(s), midi(s) + 2]);
    assert.ok(h.text.startsWith("▶ Halbtonschritt ") && g.text.startsWith("▶ Ganztonschritt "));
    for (const b of [h, g]) {
      const [a, c] = b.text.split(" ").pop().split("–");
      assert.deepEqual([midi(noteAus(a)), midi(noteAus(c))], mid(b), b.text);
      assert.equal(a, helm(s));
    }
  }
  assert.equal(knoepfe(hilfeHtml(1))[0].text, "▶ Halbtonschritt c'–cis'");
  assert.equal(knoepfe(hilfeHtml(1))[1].text, "▶ Ganztonschritt c'–d'");
  assert.equal(knoepfe(hilfeHtml(1))[0].aria, "Hörbeispiel Halbtonschritt c' bis cis' abspielen");
});

// Zeilen einer Tabelle: [Kopf, Zellen …] als Text (Knöpfe als ihr Text)
function zeilen(html) {
  const body = /<tbody>([\s\S]*?)<\/tbody>/.exec(html)[1];
  return [...body.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map((r) => [...r[1].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map((c) => c[1]));
}
const kopf = (html) => [...(/<thead>([\s\S]*?)<\/thead>/.exec(html)[1]).matchAll(/<th[^>]*>([^<]*)<\/th>/g)].map((m) => m[1]);
const knopfIn = (cell) => knoepfe(cell)[0];
test("AP 5: Stufe 5 – Tabelle „Intervall · Stufen · Halbtöne“, je Grobbestimmung die große bzw. reine Form, nachgerechnet", () => {
  for (const it of [undefined, ...vorrat(5)]) {
    const html = hilfeHtml(5, it), s = beispielStart(it);
    assert.deepEqual(kopf(html), ["Intervall", "Stufen", "Halbtöne", "▶"]);
    const rows = zeilen(html);
    assert.deepEqual(rows.map((r) => r[0].split(" ")[1]), INTERVAL_NAMES.slice(1, 5));
    for (const [name, stufen, halb, cell] of rows) {
      const b = knopfIn(cell), [a, c] = b.text.slice(2).split("–").map(noteAus);
      assert.ok(same(a, s));
      assert.deepEqual(mid(b), [midi(a), midi(c)]);
      assert.equal(name, intervalName(a, c));
      assert.ok(/^(große|reine) /.test(name), name);
      assert.equal(+stufen, intervalNumber(a, c));
      assert.equal(+halb, intervalSemitones(a, c));
      assert.equal(b.aria, `Hörbeispiel ${name} ${helm(a)} bis ${helm(c)} abspielen`);
    }
  }
});

test("AP 5: Stufe 7 – alle sechs Intervalle mit Halbtönen (1, 2, 3, 4, 5, 7), nachgerechnet", () => {
  for (const it of [undefined, ...vorrat(7)]) {
    const html = hilfeHtml(7, it), s = beispielStart(it), rows = zeilen(html);
    assert.deepEqual(kopf(html), ["Intervall", "Halbtöne", "▶"]);
    assert.deepEqual(rows.map((r) => r[0]), ["kleine Sekunde", "große Sekunde", "kleine Terz", "große Terz", "reine Quarte", "reine Quinte"]);
    assert.deepEqual(rows.map((r) => +r[1]), [1, 2, 3, 4, 5, 7]);
    for (const [name, halb, cell] of rows) {
      const b = knopfIn(cell), [a, c] = b.text.slice(2).split("–").map(noteAus);
      assert.ok(same(a, s));
      assert.equal(name, intervalName(a, c));
      assert.equal(+halb, intervalSemitones(a, c));
      assert.deepEqual(mid(b), [midi(a), midi(c)]);
    }
  }
});

test("AP 5: Stufe 9 – große und kleine Terz, Dur- und Moll-Dreiklang (zusammen) über dem Anfangston, Typen-Tabelle Dur/Moll", () => {
  for (const it of [undefined, ...vorrat(9)]) {
    const s = beispielStart(it), html = hilfeHtml(9, it), bs = knoepfe(html);
    assert.equal(bs.length, 4);
    const [g3, k3, dur, moll] = bs;
    assert.deepEqual(mid(g3), [midi(s), midi(s) + 4]); assert.ok(g3.text.startsWith("▶ große Terz "));
    assert.deepEqual(mid(k3), [midi(s), midi(s) + 3]); assert.ok(k3.text.startsWith("▶ kleine Terz "));
    for (const [b, type] of [[dur, "dur"], [moll, "moll"]]) {
      const [a, x, y] = TRIAD_TYPES[type].steps.reduce((acc, st) => [...acc, acc[acc.length - 1] + st], [midi(s)]);
      assert.deepEqual(mid(b), [a, x, y]);
      assert.equal(b.dataset.together, "");
      assert.equal(b.text, `▶ ${triadName(s, type)}-Dreiklang`);
      assert.equal(b.aria, `Hörbeispiel ${triadName(s, type)}-Dreiklang abspielen`);
    }
    // Typen-Tabelle nur Dur und Moll (aus „Dreiklänge“), mit den Halbtönen 4 + 3 bzw. 3 + 4
    const rows = zeilen(html);
    assert.deepEqual(rows.map((r) => r[0]), ["Dur", "Moll"]);
    assert.deepEqual(rows.map((r) => r[2]), ["4 + 3", "3 + 4"]);
  }
  assert.deepEqual(knoepfe(hilfeHtml(9)).map((b) => b.text), ["▶ große Terz c'–e'", "▶ kleine Terz c'–es'", "▶ C-Dur-Dreiklang", "▶ c-Moll-Dreiklang"]);
  assert.equal(knoepfe(hilfeHtml(9))[0].aria, "Hörbeispiel große Terz c' bis e' abspielen");
});

test("AP 5: Stufe 3 – „▶ Vorzähler und Grundschlag allein“: vier Klicks Vorzähler (der erste betont), dann vier Schläge Grundschlag, kein Ton; Zählleiste", () => {
  const html = hilfeHtml(3), [b] = knoepfe(html);
  assert.equal(b.text, "▶ Vorzähler und Grundschlag allein");
  assert.equal(b.aria, "Hörbeispiel Vorzähler und Grundschlag allein abspielen");
  const ev = hearEvents(playAttrQuestion(parsePlayAttr(b.dataset)));
  assert.ok(ev.every((e) => e.click));
  const beat = BEAT_MS / 1000;
  assert.deepEqual(ev.map((e) => [Math.round(e.at / beat * 1000) / 1000, e.accent]), [[0, true], [1, false], [2, false], [3, false], [4, true], [5, false], [6, false], [7, false]]);
  // Zählleiste „1 + 2 + 3 + 4 +“ aus „Notenwerte“
  assert.match(html, /aria-label="Zählleiste"/);
  const labels = [...html.matchAll(/class="nw-sum-label[^"]*"[^>]*>(.*?)<\/text>/g)].map((m) => m[1].replace(/<[^>]+>/g, ""));
  assert.deepEqual(labels, ["1", "+", "2", "+", "3", "+", "4", "+"]);
});

test("AP 5: Ton aus – jeder Abspielknopf der Hilfen spielt nicht, dahinter steht „Der Ton ist aus. Schalte ihn oben mit 🔊 ein.“", () => {
  const vorher = isMuted();
  setMuted(true);
  try {
    assert.equal(MUTED_TEXT, "Der Ton ist aus. Schalte ihn oben mit 🔊 ein.");
    for (const no of HILFE_STUFEN) for (const k of knoepfe(hilfeHtml(no))) {
      const after = [];
      const b = { dataset: k.dataset, nextElementSibling: null, ownerDocument: { createElement: () => ({ setAttribute(n, v) { this[n] = v; } }) }, after: (x) => after.push(x) };
      assert.equal(playButton(b), null, k.text);
      assert.equal(after.length, 1);
      assert.equal(after[0].textContent, MUTED_TEXT);
      assert.equal(after[0].role, "status");
    }
  } finally { setMuted(vorher); }
});

test("AP 5: Hilfen der Stufen – Aufgabe aus ctx.q (Anfangston), Überschrift und Text wie freigegeben, nur die Terz-Regel", () => {
  for (const no of HILFE_STUFEN) {
    const l = hoeren.levels[no - 1];
    for (let i = 0; i < 5; i++) {
      const q = l.question(null, { notes: {} });
      const html = helpsHtml(l, q, {});
      assert.ok(html.includes(hilfeHtml(no, q.item)), `${no}: Hilfe zur Aufgabe`);
    }
    // keine Zuschreibung wie „hell/fröhlich/traurig“ (Leitlinie „keine Mythen“, Abschnitt 3)
    const alles = hilfeHtml(no) + (typeof l.helpText === "function" ? l.helpText({}) : l.helpText);
    assert.ok(!/hell|fröhlich|traurig|dunkel|düster|lustig/i.test(alles.replace(/<[^>]+>/g, "")), `Stufe ${no}`);
  }
  assert.deepEqual(HILFE_STUFEN.map((no) => hoeren.levels[no - 1].helpsTitle),
    ["Hilfen: Hörbeispiele", "Hilfen: Grundschlag und Zählen", "Hilfen: Hörbeispiele", "Hilfen: Hörbeispiele", "Hilfen: Hörbeispiele"]);
  assert.equal(hoeren.levels[8].helpText, "Dreiklang in Grundstellung: Dur hat unten die große Terz (4 Halbtöne), Moll die kleine Terz (3 Halbtöne)."); // Korrektur M4
});
