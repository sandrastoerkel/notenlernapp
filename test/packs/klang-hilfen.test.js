// Hilfen des Pakets „Hören 2“ (src/packs/klang-hilfen.js; Welle „Hören 2“, AP 3a, PLAN Abschnitte 4, 8 und 10).
// Zusage Z6: Hörbeispiele klingen nie wie die Aufgabe – Stufen 1/3: Anfangston ≠ tiefster Ton der Aufgabe (MIDI),
// Stufen 5/7: die Beispiel-Tonart klingt anders als die Tonart der Aufgabe; sonst sind die Hilfen einer Stufe für alle
// Aufgaben gleich (jeder Eintrag bei vz 7, 5/7 auch bei vz 2 bis 6). Jeder Knopf ergibt über parsePlayAttr einen
// gültigen Klang; die Tabellen und die Aussagen der Hilfen 5 und 7 werden an allen 15 Dur-Tonarten mit music.js
// nachgerechnet (Tonleiter, MIDI, Stammtöne – nicht mit den Funktionen des Kerns). Wortliste und kombinierende Zeichen
// direkt am Modul (das Paket ist noch nicht in PACKS).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as H from "../../src/packs/klang-hilfen.js";
import { vorrat, hearOf as klangHearOf } from "../../src/packs/klang-kern.js";
import { BEISPIEL_C, BEISPIEL_G } from "../../src/packs/hoeren-hilfen.js";
import hoeren from "../../src/packs/hoeren.js";
import {
  N, LETTERS, MAJOR_KEYS, midi, dia, pc, helm, gName, majorScale, intervalName, intervalNumber, intervalSemitones,
} from "../../src/music.js";
import { parsePlayAttr, playAttrQuestion, hearEvents, hearChordsOf, playButton, helpsHtml, MUTED_TEXT } from "../../src/engine.js";
import { setMuted, isMuted } from "../../src/audio.js";

const VZS = [2, 3, 4, 5, 6, 7];
// Strich zwischen zwei Symbolen (wie die Kadenz-Formel, von Hand geschrieben): geschütztes Leerzeichen, Strich,
// Wortverbinder, geschütztes Leerzeichen
const STRICH = "\u00a0–\u2060\u00a0";
const FORBIDDEN = /nachhilfe|therapie|champion|mühelos|revolutionier|begabung|fehler|falsch|(?<!noten)held|tutoring|wrong|mistake|\bfail|hero|effortless|streak/i;
// keine Wirkung beschreiben (F11), kein „fröhlich/traurig“, „hell/dunkel“
const WIRKUNG = /fröhlich|traurig|\bhell|dunkel|düster|spannung|reibung|reibt/i;
const MARK = /\p{M}/u;

// Knöpfe mit data-play aus dem HTML: { dataset, text, aria, cls }
const ATTR = { "data-play": "play", "data-beats": "beats", "data-count-in": "countIn", "data-together": "together", "data-pulse": "pulse", "data-chords": "chords" };
function knoepfe(html) {
  return [...html.matchAll(/<button([^>]*)>([^<]*)<\/button>/g)].map((m) => {
    const dataset = {};
    for (const a of m[1].matchAll(/(data-[\w-]+)(?:="([^"]*)")?/g)) {
      assert.ok(ATTR[a[1]], `unbekanntes Attribut ${a[1]}`);
      dataset[ATTR[a[1]]] = a[2] === undefined ? "" : a[2];
    }
    const aria = (/aria-label="([^"]*)"/.exec(m[1]) || [])[1];
    return { dataset, text: m[2], aria, cls: (/class="([^"]*)"/.exec(m[1]) || [])[1] };
  });
}
const mid = (b) => parsePlayAttr(b.dataset).notes;
const chordsOf = (b) => parsePlayAttr(b.dataset).chords;
// Zeilen einer Tabelle: [Kopf, Zellen …] (Zellen als HTML)
// (Prüfung AP 3a, C3: je Zeile genau eine Kopfzelle <th scope="row"> vorn, im Kopf jede Zelle <th scope="col">)
function zeilen(html) {
  const rows = [...(/<tbody>([\s\S]*?)<\/tbody>/.exec(html)[1]).matchAll(/<tr>([\s\S]*?)<\/tr>/g)];
  for (const r of rows) {
    assert.equal((r[1].match(/<th[\s>]/g) || []).length, 1, r[1]);
    assert.ok(r[1].startsWith('<th scope="row">'), r[1]);
  }
  return rows.map((r) => [...r[1].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map((c) => c[1]));
}
function kopf(html) {
  const head = /<thead>([\s\S]*?)<\/thead>/.exec(html)[1];
  const zellen = [...head.matchAll(/<th[^>]*>([^<]*)<\/th>/g)];
  assert.equal((head.match(/<th scope="col">/g) || []).length, zellen.length, head);
  assert.equal((head.match(/<t[hd][\s>]/g) || []).length, zellen.length, head);
  return zellen.map((m) => m[1]);
}
// die Note mit Buchstabe und Vorzeichen von n, die als MIDI m klingt (Oktave gesucht)
function noteAls(n, m) {
  for (let o = 0; o <= 9; o++) if (midi(N(n.letter, o, n.acc)) === m) return N(n.letter, o, n.acc);
  return null;
}
// Note aus der Helmholtz-Schreibweise („c'“, „fis'“, „es''“, „b'“ = H mit ♭; deutsche Namen), unabhängig von helm
function noteAus(t) {
  const m = /^([a-h])(is|es|s)?('+)$/.exec(t);
  assert.ok(m, t);
  const oct = 3 + m[3].length;
  if (m[1] === "b") return N("H", oct, -1);
  return N(m[1].toUpperCase(), oct, m[2] === "is" ? 1 : m[2] ? -1 : 0);
}
// Halbtöne über dem ersten Ton
const ab = (ms) => ms.map((m) => m - ms[0]);
// alle Aufgaben einer Stufe mit Hilfen (1/3 ohne vz, 5/7 über alle vz)
const aufgaben = (no) => (no === 1 || no === 3 ? vorrat(no, 7) : VZS.flatMap((vz) => vorrat(no, vz)));

test("Exporte: endgültige Namen (AP 3a), HILFE_STUFEN 1, 3, 5, 7, Titel und Texte eingefroren; sonst leer", () => {
  for (const f of ["hilfeHtml", "beispielTonart", "akkordBtn", "tonartHtml"]) assert.equal(typeof H[f], "function", f);
  assert.deepEqual([...H.HILFE_STUFEN], [1, 3, 5, 7]);
  assert.ok(Object.isFrozen(H.HILFE_STUFEN) && Object.isFrozen(H.HILFE_TITEL) && Object.isFrozen(H.HILFE_TEXT));
  assert.deepEqual(Object.keys(H.HILFE_TITEL), ["1", "3", "5", "7"]);
  assert.deepEqual(Object.keys(H.HILFE_TEXT), ["1", "3", "5", "7"]);
  for (let no = 0; no <= 9; no++) {
    const html = H.hilfeHtml(no);
    if (H.HILFE_STUFEN.includes(no)) assert.match(html, new RegExp(`^<div class="kl-hilfe" data-stufe="${no}" `), `Stufe ${no}`);
    else assert.equal(html, "", `Stufe ${no}`);
  }
  for (const no of [1, 2, 3, 4, 6, 8]) assert.equal(H.tonartHtml(no, MAJOR_KEYS[7]), "");
});

test("Überschriften und Texte wie im Plan (Abschnitt 4, T36–T39); Stufe 3 wie Hören 7", () => {
  assert.deepEqual({ ...H.HILFE_TITEL }, { 1: "Hilfen: Hörbeispiele", 3: "Hilfen: Hörbeispiele", 5: "Hilfen: Leitton und Septime", 7: "Hilfen: Hörbeispiele" });
  assert.equal(H.HILFE_TEXT[1], "Vergleiche mit den Beispielen. Summ erst den tieferen Ton, dann den höheren.");
  assert.equal(H.HILFE_TEXT[3], "Erst der Abstand, dann klein oder groß. Die kleine Form ist einen Halbton enger.");
  assert.equal(H.HILFE_TEXT[3], hoeren.levels[6].helpText);
  assert.equal(H.HILFE_TITEL[3], hoeren.levels[6].helpsTitle);
  assert.equal(H.HILFE_TEXT[5], "Die Terz des Dominantseptakkords ist der Leitton: Er geht einen Halbton aufwärts zum Grundton der Tonika. Die Septime geht einen Halbton abwärts zur Terz der Tonika.");
  // geschütztes Leerzeichen nach „IV.“ und „V.“ (wie „Kadenz“, Hilfe 5): „Stufe“ steht nie allein am Zeilenanfang
  assert.equal(H.HILFE_TEXT[7], "Die IV.\u00a0Stufe liegt eine Quarte über der Tonika, die V.\u00a0Stufe eine Quinte. Hör auf den Sprung vom ersten zum zweiten Akkord.");
});

/* ---------- Z6 ---------- */

test("Z6: beispielTonart – C-Dur, klingt die Aufgabe wie C-Dur G-Dur; ohne Aufgabe C-Dur", () => {
  assert.equal(H.beispielTonart().name, "C-Dur");
  assert.equal(H.beispielTonart(null).name, "C-Dur");
  assert.equal(H.BEISPIEL_C_DUR.name, "C-Dur");
  assert.equal(H.BEISPIEL_G_DUR.name, "G-Dur");
  for (const k of MAJOR_KEYS) {
    const erwartet = pc(midi(k.tonic)) === 0 ? "G-Dur" : "C-Dur";
    assert.equal(H.beispielTonart({ k }).name, erwartet, k.name);
  }
  // Stufen 1–4 haben keine Tonart: C-Dur
  for (const it of vorrat(1)) assert.equal(H.beispielTonart(it).name, "C-Dur");
});

test("Z6: Stufen 1 und 3 – kein Hörbeispiel beginnt auf dem tiefsten Ton der Aufgabe und keins klingt wie sie (jeder Eintrag, über MIDI)", () => {
  let n = 0;
  for (const no of [1, 3]) for (const it of vorrat(no, 7)) {
    const bs = knoepfe(H.hilfeHtml(no, it));
    assert.equal(bs.length, no === 1 ? 8 : 12, `${no} ${it.key}`);
    const aufgabe = [midi(it.low), midi(it.high)];
    for (const b of bs) {
      assert.notEqual(mid(b)[0], aufgabe[0], `${no} ${it.key}: ${b.aria}`);
      assert.notDeepEqual(mid(b), aufgabe, `${no} ${it.key}: ${b.aria}`);
      n++;
    }
  }
  assert.equal(n, 71 * 8 + 71 * 12);
});

test("Z6: Stufen 5 und 7 – die Beispiel-Tonart klingt anders als die Tonart der Aufgabe, kein Klang des Beispiels gleicht dem Klang der Aufgabe (jeder Eintrag, vz 2 bis 7)", () => {
  let n = 0;
  for (const no of [5, 7]) for (const it of aufgaben(no)) {
    const html = H.hilfeHtml(no, it), k = H.beispielTonart(it);
    assert.notEqual(pc(midi(k.tonic)), pc(midi(it.k.tonic)), `${no} ${it.key}`);
    assert.ok(html.includes(`data-tonart="${k.sig}"`));
    // die Klänge der Aufgabe (vor der Antwort, über die Lesefunktion der Engine) als Tonhöhenklassen
    const q = klangHearOf(it), klaenge = hearChordsOf(q, 0).map((c) => c.map(midi).map(pc).sort((a, b) => a - b).join(","));
    const tonika = klaenge[no === 5 ? 1 : 0];
    for (const b of knoepfe(html)) {
      if (!b.dataset.chords) {
        // Leitton und Septime des Beispiels sind nie die zwei Töne der Stimme der Aufgabe (Prüfung AP 3a, C1)
        if (no === 5) assert.notDeepEqual(mid(b), [midi(it.von), midi(it.nach)], `${no} ${it.key}: ${b.aria}`);
        continue;
      }
      const bk = chordsOf(b).map((c) => c.map(pc).sort((a, b2) => a - b2).join(","));
      // die Tonika des Beispiels ist nie die Tonika der Aufgabe, der erste Klang nie der erste der Aufgabe
      assert.notEqual(bk[no === 5 ? 1 : 0], tonika, `${no} ${it.key}: ${b.aria}`);
      assert.notEqual(bk[0], klaenge[0], `${no} ${it.key}: ${b.aria}`);
      n++;
    }
  }
  assert.ok(n > 0);
});

test("Z6: die Hilfen einer Stufe sind sonst für alle Aufgaben gleich – genau zwei Fassungen, bestimmt nur durch beispielStart bzw. beispielTonart", () => {
  for (const no of H.HILFE_STUFEN) {
    const fassungen = new Map();
    for (const it of aufgaben(no)) {
      const html = H.hilfeHtml(no, it);
      const besonders = no === 1 || no === 3 ? midi(it.low) === midi(BEISPIEL_C) : pc(midi(it.k.tonic)) === 0;
      fassungen.set(html, (fassungen.get(html) || new Set()).add(besonders));
      // ohne Besonderheit dasselbe HTML wie ohne Aufgabe (Lerntafel)
      if (!besonders) assert.equal(html, H.hilfeHtml(no), `${no} ${it.key}`);
    }
    assert.equal(fassungen.size, 2, `Stufe ${no}`);
    for (const s of fassungen.values()) assert.equal(s.size, 1, `Stufe ${no}: eine Fassung gehört genau zu einer Art Aufgabe`);
  }
  // Anfangston: c' bzw. g' (aus „Hören“)
  const c = vorrat(1).find((it) => midi(it.low) === 60);
  assert.ok(H.hilfeHtml(1, c).includes('data-start="G"') && H.hilfeHtml(1).includes('data-start="C"'));
  assert.equal(midi(BEISPIEL_G), 67);
});

/* ---------- Knöpfe ---------- */

test("Jeder Knopf jeder Hilfe (jede Aufgabe, ohne Aufgabe, jede der 15 Tonarten): parsePlayAttr gültig, hearEvents plant Töne, sichtbar „▶“, aria-label „Hörbeispiel … abspielen“, Klassen wie playBtn", () => {
  const htmls = [];
  for (const no of H.HILFE_STUFEN) for (const it of [undefined, ...aufgaben(no)]) htmls.push(H.hilfeHtml(no, it));
  for (const k of MAJOR_KEYS) htmls.push(H.tonartHtml(5, k), H.tonartHtml(7, k));
  let n = 0, akk = 0;
  for (const html of htmls) for (const b of knoepfe(html)) {
    const p = parsePlayAttr(b.dataset);
    assert.ok(p, b.aria);
    assert.ok(p.notes.length >= 2 && p.notes.every((x) => Number.isInteger(x)), b.aria);
    const ev = hearEvents(playAttrQuestion(p));
    assert.equal(ev.filter((e) => e.note !== undefined).length, p.notes.length, b.aria);
    assert.ok(b.text === "▶" || b.text.startsWith("▶ "), b.text);
    assert.match(b.aria, /^Hörbeispiel .+ abspielen$/);
    assert.equal(b.cls, "btn hr-hilfe-play");
    if (b.dataset.chords !== undefined) {
      akk++;
      assert.ok(p.chords.length >= 2, b.aria);
      assert.equal(hearChordsOf(playAttrQuestion(p)), p.chords);
    } else assert.ok(!("chords" in p));
    n++;
  }
  // 1: 72 Fassungen × 8, 3: 72 × 12, 5: (1 + 2 · 60) × 3, 7: (1 + 4 · 60) × 2, dazu 15 Tonarten × (3 + 2); davon mit
  // Klängen 121 + 241 · 2 + 15 · 3
  assert.deepEqual([n, akk], [72 * 8 + 72 * 12 + 121 * 3 + 241 * 2 + 15 * 5, 121 + 241 * 2 + 15 * 3]);
});

test("akkordBtn: data-play mit allen Tönen der Reihe nach, data-chords mit den Größen; weniger als zwei Klänge oder ein leerer Klang wirft", () => {
  const html = H.akkordBtn("▶ x", "Hörbeispiel x abspielen", [[N("G", 4), N("H", 4), N("D", 5), N("F", 5)], [N("C", 5), N("E", 5), N("G", 5)]]);
  assert.equal(html, '<button type="button" class="btn hr-hilfe-play" data-play="67,71,74,77,72,76,79" data-chords="4,3" aria-label="Hörbeispiel x abspielen">▶ x</button>');
  const [b] = knoepfe(html);
  assert.deepEqual(chordsOf(b), [[67, 71, 74, 77], [72, 76, 79]]);
  for (const bad of [[], [[N("C", 4)]], [[N("C", 4)], []], null, [[N("C", 4)], "x"]]) assert.throws(() => H.akkordBtn("▶", "a", bad), String(bad));
  // playBtn aus „Hören“ bekommt keine neue Option (Plan AP 3a)
  const src = readFileSync(new URL("../../src/packs/hoeren-hilfen.js", import.meta.url), "utf8");
  const pb = src.slice(src.indexOf("export function playBtn"), src.indexOf("\n}\n", src.indexOf("export function playBtn")));
  assert.ok(!/chords/.test(pb), "playBtn ohne data-chords");
});

test("Ton aus: jeder Knopf der Hilfen (auch mit data-chords) spielt nicht, dahinter steht der Satz MUTED_TEXT", () => {
  const vorher = isMuted();
  setMuted(true);
  try {
    for (const no of H.HILFE_STUFEN) for (const k of knoepfe(H.hilfeHtml(no))) {
      const after = [];
      const b = { dataset: k.dataset, nextElementSibling: null, ownerDocument: { createElement: () => ({ setAttribute(n, v) { this[n] = v; } }) }, after: (x) => after.push(x) };
      assert.equal(playButton(b), null, k.aria);
      assert.equal(after.length, 1);
      assert.equal(after[0].textContent, MUTED_TEXT);
    }
  } finally { setMuted(vorher); }
});

/* ---------- Tabellen der Stufen 1 und 3, mit music.js nachgerechnet ---------- */

test("Stufe 1: Tabelle „Intervall · Stufen · Halbtöne · zusammen · nacheinander“, je Abstand die große bzw. reine Form über dem Anfangston", () => {
  for (const it of [undefined, ...vorrat(1)]) {
    const html = H.hilfeHtml(1, it), s = midi(it && midi(it.low) === 60 ? BEISPIEL_G : BEISPIEL_C);
    assert.deepEqual(kopf(html), ["Intervall", "Stufen", "Halbtöne", "zusammen", "nacheinander"]);
    const rows = zeilen(html);
    assert.deepEqual(rows.map((r) => r[0]), ["große Sekunde", "große Terz", "reine Quarte", "reine Quinte"]);
    for (const [name, stufen, halb, zus, nach] of rows) {
      const [z] = knoepfe(zus), [a] = knoepfe(nach);
      assert.deepEqual(mid(z), mid(a));
      assert.equal(mid(z)[0], s);
      assert.equal(z.dataset.together, "");
      assert.ok(!("together" in a.dataset));
      // Töne aus dem aria-label (Helmholtz) gegen den Klang, Name, Stufen und Halbtöne mit music.js
      const m = new RegExp(`^Hörbeispiel ${name} (\\S+) bis (\\S+) zusammen abspielen$`).exec(z.aria);
      assert.ok(m, z.aria);
      assert.equal(a.aria, z.aria.replace(" zusammen ", " nacheinander "));
      const lo = noteAus(m[1]), hi = noteAus(m[2]);
      assert.deepEqual([midi(lo), midi(hi)], mid(z), z.aria);
      assert.equal(intervalName(lo, hi), name);
      assert.equal(intervalNumber(lo, hi), +stufen);
      assert.equal(intervalSemitones(lo, hi), +halb);
      assert.equal(mid(z)[1] - mid(z)[0], +halb);
      assert.equal(z.text, "▶");
    }
  }
});

test("Stufe 3: alle sechs Intervalle mit Halbtönen (1, 2, 3, 4, 5, 7), je zusammen und nacheinander, nachgerechnet", () => {
  for (const it of [undefined, ...vorrat(3)]) {
    const html = H.hilfeHtml(3, it), s = it && midi(it.low) === 60 ? 67 : 60, rows = zeilen(html);
    assert.deepEqual(kopf(html), ["Intervall", "Halbtöne", "zusammen", "nacheinander"]);
    assert.deepEqual(rows.map((r) => r[0]), ["kleine Sekunde", "große Sekunde", "kleine Terz", "große Terz", "reine Quarte", "reine Quinte"]);
    assert.deepEqual(rows.map((r) => +r[1]), [1, 2, 3, 4, 5, 7]);
    for (const [name, halb, zus, nach] of rows) {
      const [z] = knoepfe(zus), [a] = knoepfe(nach);
      assert.deepEqual(mid(z), [s, s + +halb]);
      assert.deepEqual(mid(a), mid(z));
      assert.equal(z.dataset.together, "");
      assert.ok(!("together" in a.dataset));
      assert.ok(z.aria.startsWith(`Hörbeispiel ${name} ${s === 60 ? "c'" : "g'"} bis `) && z.aria.endsWith(" zusammen abspielen"), z.aria);
      assert.ok(a.aria.endsWith(" nacheinander abspielen"), a.aria);
      // die Schreibweise des oberen Tons passt zum Namen (z. B. kleine Sekunde c'–des', nicht c'–cis')
      const [, x, y] = /^Hörbeispiel .+ (\S+) bis (\S+) zusammen abspielen$/.exec(z.aria);
      const lo = noteAus(x), hi = noteAus(y);
      assert.deepEqual([midi(lo), midi(hi)], mid(z), z.aria);
      assert.equal(intervalName(lo, hi), name);
    }
  }
  assert.ok(H.hilfeHtml(3).includes("Hörbeispiel kleine Sekunde c' bis des' zusammen abspielen"));
});

/* ---------- Hilfen 5 und 7 an allen 15 Tonarten, mit music.js nachgerechnet ---------- */

test("Hilfe 5 in jeder der 15 Dur-Tonarten: Dominantseptakkord (V. Stufe, große Terz, Quinte, kleine Septime) und Tonika; Leitton = Terz des D7 = VII. Stufe, einen Halbton und einen Stammton aufwärts zum Grundton der Tonika; Septime = IV. Stufe, einen Halbton und einen Stammton abwärts zur Terz der Tonika", () => {
  for (const k of MAJOR_KEYS) {
    const sc = majorScale(k.tonic), html = H.tonartHtml(5, k), bs = knoepfe(html);
    assert.equal(bs.length, 3, k.name);
    const [akk, lt, sp] = bs;
    // die Knöpfe stehen in der Knopfreihe (Prüfung AP 3a, C4)
    assert.ok(html.startsWith('<div class="kl-hilfe-knoepfe"><button'), k.name);
    // Leitton und Septime klingen nacheinander, nicht zusammen (Prüfung AP 3a, B1)
    for (const b of [lt, sp]) {
      assert.ok(!("together" in b.dataset), `${k.name}: ${b.aria}`);
      assert.equal(playAttrQuestion(parsePlayAttr(b.dataset)).hearMode, "sequence", `${k.name}: ${b.aria}`);
    }
    // Klänge: vier Töne, dann drei
    assert.equal(akk.dataset.chords, "4,3");
    const [dom, ton] = chordsOf(akk);
    assert.deepEqual(ab(dom), [0, 4, 7, 10], k.name);
    assert.deepEqual(ab(ton), [0, 4, 7], k.name);
    assert.equal(pc(dom[0]), pc(midi(sc[4])), `${k.name}: Grundton des D7 = V. Stufe`);
    assert.equal(pc(ton[0]), pc(midi(sc[0])), `${k.name}: Tonika`);
    assert.equal(ton[0] - dom[0], 5, `${k.name}: Grundton der Tonika eine Quarte über dem Grundton des D7`);
    // Symbole (deutsche Namen aus der Tonleiter)
    const d7s = gName(sc[4]) + "7", ts = gName(sc[0]);
    assert.equal(akk.text, `▶ Dominant\u00adseptakkord und Tonika (${d7s}${STRICH}${ts})`);
    assert.equal(akk.aria, `Hörbeispiel Dominantseptakkord und Tonika ${d7s} – ${ts} abspielen`);
    // Leitton: Terz des D7, VII. Stufe, geht einen Halbton aufwärts zum Grundton der Tonika
    const [lv, ln] = mid(lt);
    assert.equal(lv, dom[1], `${k.name}: Leitton = Terz des D7`);
    assert.equal(ln, ton[0], `${k.name}: Ziel = Grundton der Tonika`);
    assert.equal(ln - lv, 1, `${k.name}: Halbton aufwärts`);
    const lvN = noteAls(sc[6], lv), lnN = noteAls(sc[0], ln);
    assert.ok(lvN && lnN, k.name);
    assert.equal(dia(lnN) - dia(lvN), 1, `${k.name}: ein Stammton aufwärts`);
    assert.equal(lt.text, `▶ Leitton ${helm(lvN)}–${helm(lnN)}`);
    assert.equal(lt.aria, `Hörbeispiel Leitton ${helm(lvN)} bis ${helm(lnN)} abspielen`);
    // Septime: IV. Stufe, geht einen Halbton abwärts zur Terz der Tonika
    const [sv, sn] = mid(sp);
    assert.equal(sv, dom[3], `${k.name}: Septime des D7`);
    assert.equal(sn, ton[1], `${k.name}: Ziel = Terz der Tonika`);
    assert.equal(sv - sn, 1, `${k.name}: Halbton abwärts`);
    const svN = noteAls(sc[3], sv), snN = noteAls(sc[2], sn);
    assert.ok(svN && snN, k.name);
    assert.equal(dia(svN) - dia(snN), 1, `${k.name}: ein Stammton abwärts`);
    assert.equal(sp.text, `▶ Septime ${helm(svN)}–${helm(snN)}`);
    assert.equal(sp.aria, `Hörbeispiel Septime ${helm(svN)} bis ${helm(snN)} abspielen`);
    // Leitton und Septime: verminderte Quinte (6 Halbtöne, 5 Stammtöne) → große Terz (4, 3)
    assert.equal(sv - lv, 6);
    assert.equal(dia(svN) - dia(lvN) + 1, 5);
    assert.equal(sn - ln, 4);
    assert.equal(dia(snN) - dia(lnN) + 1, 3);
  }
  // die Beispiel-Tonarten der App: C-Dur wie im Plan (G7 – C, h'–c'', f''–e''), G-Dur (D7 – G)
  assert.deepEqual(knoepfe(H.hilfeHtml(5)).map((b) => b.text), [`▶ Dominant\u00adseptakkord und Tonika (G7${STRICH}C)`, "▶ Leitton h'–c''", "▶ Septime f''–e''"]);
  assert.ok(knoepfe(H.hilfeHtml(5, vorrat(5)[0]))[0].text.endsWith(`(D7${STRICH}G)`));
  // der Text der Hilfe 5 sagt genau das (Regel, nicht die Aufgabe): beide Stimmen, beide Richtungen
  const t = H.HILFE_TEXT[5];
  assert.ok(t.includes("Terz des Dominantseptakkords ist der Leitton") && t.includes("Halbton aufwärts zum Grundton der Tonika") && t.includes("Septime geht einen Halbton abwärts zur Terz der Tonika"));
});

test("Hilfe 7 in jeder der 15 Dur-Tonarten: Tonika – IV. Stufe eine Quarte (5 Halbtöne, IV. Ton der Tonleiter) darüber, Tonika – V. Stufe eine Quinte (7, V. Ton) darüber, alle Dur in Grundstellung; darunter das Schema der Kadenz", () => {
  for (const k of MAJOR_KEYS) {
    const sc = majorScale(k.tonic), html = H.tonartHtml(7, k), bs = knoepfe(html);
    assert.ok(html.startsWith('<div class="kl-hilfe-knoepfe"><button'), k.name);
    assert.equal(bs.length, 2, k.name);
    for (const [b, deg, halb, roem] of [[bs[0], 3, 5, "IV"], [bs[1], 4, 7, "V"]]) {
      assert.equal(b.dataset.chords, "3,3");
      const [t, x] = chordsOf(b);
      assert.deepEqual(ab(t), [0, 4, 7], k.name);
      assert.deepEqual(ab(x), [0, 4, 7], k.name);
      assert.equal(pc(t[0]), pc(midi(sc[0])), k.name);
      assert.equal(pc(x[0]), pc(midi(sc[deg])), `${k.name}: ${roem}. Stufe`);
      assert.equal(x[0] - t[0], halb, `${k.name}: ${roem}. Stufe über der Tonika`);
      const ts = gName(sc[0]), xs = gName(sc[deg]);
      assert.equal(b.text, `▶ Tonika – ${roem}.\u00a0Stufe (${ts}${STRICH}${xs})`);
      assert.equal(b.aria, `Hörbeispiel Tonika – ${roem}. Stufe ${ts} – ${xs} abspielen`);
    }
    // Schema „I – IV – V – I“ mit den Namen der Hauptstufen aus „Kadenz“
    assert.ok(html.endsWith('<div class="kd-hilfe-schema"><p class="kd-hilfe-stufen">I\u00a0–\u2060\u00a0IV\u00a0–\u2060\u00a0V\u00a0–\u2060\u00a0I</p><p class="kd-hilfe-namen">Tonika\u00a0– Subdominante\u00a0– Dominante\u00a0– Tonika</p></div>'), k.name);
  }
  assert.deepEqual(knoepfe(H.hilfeHtml(7)).map((b) => b.text), [`▶ Tonika – IV.\u00a0Stufe (C${STRICH}F)`, `▶ Tonika – V.\u00a0Stufe (C${STRICH}G)`]);
  // in der Aufgabe stehen IV und V ebenso über der Tonika (dieselbe Hörstrategie): jede Folge bei vz 7
  for (const it of vorrat(7, 7)) {
    const [t, x] = it.chords;
    assert.equal(midi(x[0]) - midi(t[0]), it.folge[0] === 4 ? 5 : 7, it.key);
  }
});

/* ---------- Form, Wortliste, Glyphen, Quelltext, CSS ---------- */

test("Klassen: eigene nur mit kl-hilfe-, die Knöpfe mit btn hr-hilfe-play, das Schema aus „Kadenz“ (kd-hilfe-); keine Farben, kein style; Tags gehen auf", () => {
  const htmls = [...H.HILFE_STUFEN.map((no) => H.hilfeHtml(no)), ...MAJOR_KEYS.flatMap((k) => [H.tonartHtml(5, k), H.tonartHtml(7, k)])];
  for (const h of htmls) {
    for (const m of h.matchAll(/class="([^"]+)"/g)) for (const c of m[1].split(" ")) assert.ok(/^(kl-hilfe|btn$|hr-hilfe-play$|kd-hilfe-)/.test(c), c);
    assert.ok(!/#[0-9a-f]{3,6}\b|rgb\(|style=/i.test(h));
    for (const tag of ["table", "tr", "td", "th", "div", "button", "thead", "tbody", "p"]) {
      const auf = (h.match(new RegExp(`<${tag}[\\s>]`, "g")) || []).length, zu = (h.match(new RegExp(`</${tag}>`, "g")) || []).length;
      assert.equal(auf, zu, `<${tag}>`);
    }
  }
});

test("Wortliste, keine Wirkung und kombinierende Zeichen: direkt an allen Texten, Titeln und dem HTML aller Hilfen; deutsche Namen", () => {
  const alles = [...Object.values(H.HILFE_TITEL), ...Object.values(H.HILFE_TEXT), H.ZUSAMMEN_KOPF, H.NACHEINANDER_KOPF];
  for (const no of H.HILFE_STUFEN) for (const it of [undefined, ...aufgaben(no)]) alles.push(H.hilfeHtml(no, it));
  for (const k of MAJOR_KEYS) alles.push(H.tonartHtml(5, k), H.tonartHtml(7, k));
  for (const s of alles) {
    assert.ok(!FORBIDDEN.test(s), s.slice(0, 200));
    assert.ok(!WIRKUNG.test(s.replace(/<[^>]+>/g, " ")), s.slice(0, 200));
    assert.ok(!MARK.test(s), s.slice(0, 200));
    assert.ok(!/\b[A-H]b\d?\b|\bflat\b|\bsharp\b/.test(s.replace(/<[^>]+>/g, " ")), s.slice(0, 200));
  }
  // der ganze Quelltext (Kommentare eingeschlossen) ohne Wort der Wortliste
  const src = readFileSync(new URL("../../src/packs/klang-hilfen.js", import.meta.url), "utf8");
  assert.ok(!FORBIDDEN.test(src));
  assert.ok(!MARK.test(src));
  // Gegenprobe der Prüfungen
  assert.ok(FORBIDDEN.test("Das war falsch") && FORBIDDEN.test("Held") && !FORBIDDEN.test("Notenheld") && FORBIDDEN.test("wrong"));
  assert.ok(WIRKUNG.test("klingt hell") && !WIRKUNG.test("Halbton"));
  assert.ok(MARK.test("a\u0301") && !MARK.test("\u00ad\u2060\u00a0"));
});

// geändert (Welle Hören 2, AP 5a): „keine Registrierung in PACKS“ → index.js liest das Modul nicht direkt (nur über
// klang.js); die Registrierung selbst (klang.js in index.js) ist seit AP 5a gewollt
test("Quelltext: liest nur die Module des Plans (music.js, hoeren-kern, hoeren-hilfen, kadenz-hilfen, kadenz-kern, dreiklang-kern, klang-kern); index.js liest das Modul nicht direkt", () => {
  const src = readFileSync(new URL("../../src/packs/klang-hilfen.js", import.meta.url), "utf8");
  // jede Zeile mit „import“ (auch ohne „from“, Gegenprobe AP 3a: `import "./hoeren.js";` blieb sonst unbemerkt) und
  // kein dynamisches import(…)
  const zeilenImport = src.split("\n").filter((l) => /^\s*import\b/.test(l));
  const imports = zeilenImport.map((l) => (/["']([^"']+)["'];?\s*$/.exec(l) || [, l])[1]).sort();
  assert.ok(!/\bimport\s*\(/.test(src), "kein dynamisches import");
  assert.deepEqual(imports, ["../music.js", "./dreiklang-kern.js", "./hoeren-hilfen.js", "./hoeren-kern.js", "./kadenz-hilfen.js", "./kadenz-kern.js", "./klang-kern.js"]);
  const index = readFileSync(new URL("../../src/packs/index.js", import.meta.url), "utf8");
  assert.ok(!/\.\/klang-hilfen/.test(index));
  assert.deepEqual([...index.matchAll(/from "(\.\/klang[^"]*)"/g)].map((m) => m[1]), ["./klang.js"]);
});

test("So nutzt es AP 4: helpsHtml mit helpTable (ctx) => hilfeHtml(no, ctx.q.item) zeigt Text und Hörbeispiele zur Aufgabe", () => {
  for (const no of H.HILFE_STUFEN) for (const it of aufgaben(no).slice(0, 40)) {
    const level = { no, helps: ["tabelle"], helpsTitle: H.HILFE_TITEL[no], helpText: H.HILFE_TEXT[no], helpTable: (ctx) => H.hilfeHtml(no, ctx.q.item) };
    const html = helpsHtml(level, { item: it }, {});
    assert.ok(html.includes(H.hilfeHtml(no, it)), `${no} ${it.key}`);
    assert.ok(html.includes(H.HILFE_TEXT[no]), `${no}`);
  }
});

test("CSS „Hören 2: Hilfen“: nach „Kadenz“, direkt vor „Hören 2: Schritte“ (vor „Lehrkräfte: Tonarten“), nur kl-hilfe-Klassen, Farben nur über Tokens; jede kl-hilfe-Klasse des Moduls hat eine Regel", () => {
  const css = readFileSync(new URL("../../css/style.css", import.meta.url), "utf8");
  const kopfI = css.indexOf("/* ===== Hören 2: Hilfen ("), next = css.indexOf("/* ===== Hören 2: Schritte (");
  assert.ok(kopfI > css.indexOf("/* ===== Kadenz ("), "nach „Kadenz“");
  assert.ok(next > kopfI && css.indexOf("/* ===== Lehrkräfte: Tonarten (") > kopfI);
  assert.equal(css.slice(css.indexOf("*/", kopfI) + 2, next).indexOf("/* ====="), -1, "direkt vor „Hören 2: Schritte“");
  const body = css.slice(css.indexOf("*/", kopfI) + 2, next).replace(/\/\*[\s\S]*?\*\//g, "");
  const klassen = [...new Set([...body.matchAll(/\.([a-zA-Z_][\w-]*)/g)].map((m) => m[1]))];
  for (const c of klassen) assert.ok(c.startsWith("kl-hilfe-"), c);
  assert.doesNotMatch(body, /#[0-9a-f]{3,8}\b|\b(rgba?|hsla?)\(/i);
  for (const v of body.matchAll(/var\((--[a-z0-9-]+)\)/g)) assert.match(css, new RegExp(`:root[^{]*\\{[^}]*${v[1]}\\s*:`), v[1]);
  const src = readFileSync(new URL("../../src/packs/klang-hilfen.js", import.meta.url), "utf8");
  const benutzt = [...new Set([...src.matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1].split(" ")).filter((c) => c.startsWith("kl-hilfe-")))];
  assert.deepEqual(benutzt.sort(), ["kl-hilfe-knoepfe", "kl-hilfe-tab"]);
  for (const c of benutzt) assert.ok(klassen.includes(c), `Regel für .${c}`);
});

// geändert (Welle Hören 2, AP 6a): CACHE ist jetzt -29 statt unverändert -28 – die Zeile CACHE ändert nach dem Plan
// nur AP 6a (PLAN Welle „Hören 2“, Abschnitt 11), bis dahin blieb sie -28.
// geändert (Welle Liedanfänge, AP 5): statt der festen Nummer -29 „mindestens 29“ wie test/sw.test.js – sonst wird der
// Test bei jedem Cache-Schritt rot (Regelvorschlag LESSONS 21.12.2026; PLAN Welle „Liedanfänge“, Abschnitt 11, AP 5)
test("Cache: klang-hilfen.js direkt nach klang-kern.js in sw.js (PRECACHE) und src/mebis-paket.js (PAKET_DATEIEN); CACHE seit AP 6a mindestens -29", () => {
  for (const f of ["../../sw.js", "../../src/mebis-paket.js"]) {
    const s = readFileSync(new URL(f, import.meta.url), "utf8");
    assert.ok(s.includes('  "./src/packs/klang-kern.js",\n  "./src/packs/klang-hilfen.js",\n'), f);
  }
  const n = +readFileSync(new URL("../../sw.js", import.meta.url), "utf8").match(/^const CACHE = "notenheld-v[\d.]+-(\d+)";$/m)[1];
  assert.ok(n >= 29, String(n));
});
