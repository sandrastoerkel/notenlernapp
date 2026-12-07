// Paket „Hören“ (Welle 14, AP 3; PLAN Welle 14, Abschnitte 2, 7, 10, 11, 12): Stufen, Vorräte, Klang, Ablenker,
// Felder für die parallelen Schritte, Voraussetzungen, statKeys, gewichtete Auswahl, CSS, PRECACHE, längster Link.
// Alles wird aus music.js, den Notenwerten und dem Vorrat der Dreiklänge nachgerechnet (nicht aus dem Kern).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { N, LETTERS, SEMI, midi, gName, intervalName, intervalNumber, INTERVAL_NAMES } from "../../src/music.js";
import { PACKS } from "../../src/packs/index.js";
import hoeren, { pick } from "../../src/packs/hoeren.js";
import {
  vorrat, IV, IV_KEYS, GROB, ALLE_TAKTE, ablenker, tonZahlKnoepfe, hearOf, playOf, klangKey, statOf, alleStatKeys,
  leereZeile, revealOf, taktWahlSvg, SCHRITTE, einsaetzeOf, LEER_LABEL, RHYTHMUS_LABEL, rhythmusName, einsatzText,
} from "../../src/packs/hoeren-kern.js";
import { vorrat as dreiklangVorrat, terzen } from "../../src/packs/dreiklang-kern.js";
import { parseBar, beatsOf, onsetsOf } from "../../src/packs/notenwerte.js";
import { hearEvents, playMode, PLAY_MODES } from "../../src/engine.js";
import { needsOf, stepNeedsOf, boxIds, inBox } from "../../src/repeat.js";
import { fresh, isUnlocked } from "../../src/store.js";
import { dranFor, JAHRGAENGE } from "../../src/klasse.js";
import { linkFor, qrHtml, qrLabel } from "../../src/views/lehrkraft.js";
import { svgModule, lies } from "../qrleser.js";

const L = hoeren.levels;
const lv = (no) => L[no - 1];
const A4 = midi(N("A", 4));
// fester Zufall (Park-Miller)
const seeded = (seed = 11) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
function many(level, n = 300, ctx = {}) {
  const out = []; let prev = null;
  for (let i = 0; i < n; i++) { prev = level.question(prev, { notes: {}, round: [], ...ctx }); out.push(prev); }
  return out;
}
const RARE = (n) => (n.acc === 1 && (n.letter === "E" || n.letter === "H")) || (n.acc === -1 && (n.letter === "F" || n.letter === "C"));

/* ---------- Paket und Stufen ---------- */

test("Paket „Hören“: sechstes und letztes Paket, 10 Stufen hoeren-1 … -10, alle Hörstufen, Hilfen in den ungeraden", () => {
  assert.deepEqual(PACKS.map((p) => p.id), ["noten", "notenwerte", "intervalle", "tonleitern", "dreiklang", "hoeren"]);
  assert.equal(PACKS.at(-1), hoeren);
  assert.equal(hoeren.title, "Hören");
  assert.equal(hoeren.short, "Hören");
  assert.equal(hoeren.subtitle, "Intervalle, Dur und Moll, Rhythmus – erst hören, dann antworten");
  assert.equal(hoeren.blitz, null);
  assert.deepEqual(L.map((l) => l.id), Array.from({ length: 10 }, (_, i) => `hoeren-${i + 1}`));
  assert.deepEqual(L.map((l) => l.no), Array.from({ length: 10 }, (_, i) => i + 1));
  for (const l of L) {
    assert.equal(l.hear, true, `${l.id}: hear`);
    assert.equal(l.input, "choices", l.id);
    assert.equal(l.autoNext, false, `${l.id}: wartet auf „Nächste Aufgabe“`);
    assert.equal(l.requires, undefined, `${l.id}: der Reihe nach`);
    assert.equal(!!(l.helps && l.helps.length), l.no % 2 === 1, `${l.id}: Hilfen nur in den ungeraden`);
    assert.equal(l.example, leereZeile(), `${l.id}: Startkarte ohne Noten`);
  }
  // Karteikasten: die fünf Stufen ohne Hilfen
  assert.deepEqual(boxIds([hoeren]), ["hoeren-2", "hoeren-4", "hoeren-6", "hoeren-8", "hoeren-10"]);
  // nur hoeren-1 ist bei frischem Stand offen
  assert.deepEqual(L.filter((l) => isUnlocked(fresh(), hoeren, l.id)).map((l) => l.id), ["hoeren-1"]);
  // Vorführen in 3, 7, 9 (Abschnitt 3; Gerüst bis AP 5)
  assert.deepEqual(L.filter((l) => l.demo).map((l) => l.no), [3, 7, 9]);
});

test("Titel, Untertitel (mit den nachgezählten Zahlen) und Hinweise wie Abschnitt 2", () => {
  assert.deepEqual(L.map((l) => l.title), [
    "Ganz- oder Halbtonschritt", "Ganz- oder Halbtonschritt ohne Hilfen", "Rhythmus hören", "Rhythmus hören ohne Hilfen",
    "Intervalle bis zur Quinte", "Intervalle bis zur Quinte ohne Hilfen", "Groß, klein, rein", "Groß, klein, rein ohne Hilfen",
    "Dur oder Moll", "Dur oder Moll ohne Hilfen",
  ]);
  assert.deepEqual(L.map((l) => l.subtitle), [
    "Aufwärts · 22 Aufgaben · mit Hilfen", "Aufwärts · 22 Aufgaben", "4/4-Takt · 27 Aufgaben · zwei Schritte · mit Hilfen",
    "4/4-Takt mit Pausen und Punkten · 137 Aufgaben", "Sekunde bis Quinte · mit Hilfen", "Sekunde bis Quinte",
    "Sekunde bis Quinte · zwei Schritte · mit Hilfen", "Sekunde bis Quinte · sechs Intervalle",
    "Dreiklänge · zwei Schritte · mit Hilfen", "Dreiklänge in Grundstellung",
  ]);
  assert.deepEqual(L.map((l) => l.hint), [
    "Zwei Töne nacheinander. Liegen sie einen Halbton auseinander (wie e–f) oder einen Ganzton (wie f–g)?",
    "Ganz oder halb? Hör genau hin – „Nochmal anhören“ geht so oft du willst.",
    "Erst zählt die App vor (vier Klicks), dann klingt ein Takt. Zähle die Töne, dann wähle das passende Notenbild.",
    "Jetzt auch mit Pausen und Punkten. Der leise Klick ist der Grundschlag.",
    "Zwei Töne nacheinander, aufwärts. Wie weit liegen sie auseinander: Sekunde, Terz, Quarte oder Quinte?",
    "Zwei Töne nacheinander. Wie weit liegen sie auseinander: Sekunde, Terz, Quarte oder Quinte?",
    "Erst der Abstand, dann genauer: Sekunden und Terzen gibt es klein und groß, Quarte und Quinte sind rein.",
    "Sechs Intervalle bis zur Quinte. Erst hören, dann wählen.",
    "Ein Dreiklang klingt, erst zusammen, dann Ton für Ton. Hör auf die untere Terz: groß → Dur, klein → Moll.",
    "Dur oder Moll? Die untere Terz entscheidet.",
  ]);
  // Untertitel mit Zahl: die Zahl ist die Länge des Vorrats
  for (const no of [1, 2, 3, 4]) assert.ok(lv(no).subtitle.includes(` ${vorrat(no).length} Aufgaben`), `Stufe ${no}`);
  // Hilfen: Überschriften und Sätze wie Abschnitt 3
  assert.deepEqual([1, 3, 5, 7, 9].map((no) => lv(no).helpsTitle), ["Hilfen: Hörbeispiele", "Hilfen: Grundschlag und Zählen", "Hilfen: Hörbeispiele", "Hilfen: Hörbeispiele", "Hilfen: Hörbeispiele"]);
  assert.deepEqual([1, 3, 5, 7, 9].map((no) => lv(no).helpText), [
    "Halbtonschritt: zwei Tasten direkt nebeneinander. Ganztonschritt: eine Taste liegt dazwischen.",
    "Zähle beim Hören mit. Jeder Ton, der neu anfängt, zählt – auch zwei gleiche hintereinander.",
    "Vergleiche mit den Beispielen. Je weiter der zweite Ton springt, desto größer das Intervall.",
    "Erst der Abstand, dann klein oder groß. Die kleine Form ist einen Halbton enger.",
    "Dur: unten die große Terz (4 Halbtöne). Moll: unten die kleine Terz (3 Halbtöne).",
  ]);
});

/* ---------- Vorräte (Abschnitt 2; Zahlen nachgerechnet) ---------- */

test("Vorräte: Zahl jeder Stufe – 22, 27, 137, 71, 23 (wie im Plan nachgerechnet); keine Aufgabe doppelt", () => {
  assert.deepEqual(Array.from({ length: 10 }, (_, i) => vorrat(i + 1).length), [22, 22, 27, 137, 71, 71, 71, 71, 23, 23]);
  // 29 bzw. 139 Takte aus den Bausteinen, davon 27 bzw. 137 im Vorrat
  assert.equal(ALLE_TAKTE[3].length, 29);
  assert.equal(ALLE_TAKTE[4].length, 139);
  for (let no = 1; no <= 10; no++) {
    const keys = vorrat(no).map((it) => it.key);
    assert.equal(new Set(keys).size, keys.length, `Stufe ${no}: doppelt`);
    assert.ok(Object.isFrozen(vorrat(no)), `Stufe ${no}: Vorrat unveränderlich`);
    assert.equal(vorrat(no), vorrat(no), "gemerkt");
  }
  // paarweise gleiche Vorräte
  for (const [a, b] of [[1, 2], [5, 6], [5, 7], [5, 8], [9, 10]]) assert.equal(vorrat(a).length, vorrat(b).length);
  assert.throws(() => vorrat(11));
  assert.throws(() => vorrat(0));
});

test("Intervalle Ton für Ton aus music.js: je Intervall 9, 13, 11, 12, 13, 13; tiefster Ton c' bis h' in 13 Schreibweisen; kein Eis, His, Ces, Fes", () => {
  // die sechs Intervalle aus music.js
  assert.deepEqual(IV_KEYS, ["k2", "g2", "k3", "g3", "r4", "r5"]);
  assert.deepEqual(IV_KEYS.map((k) => [IV[k].name, IV[k].grob, IV[k].stufen, IV[k].halbtoene]), [
    ["kleine Sekunde", "Sekunde", 2, 1], ["große Sekunde", "Sekunde", 2, 2], ["kleine Terz", "Terz", 3, 3],
    ["große Terz", "Terz", 3, 4], ["reine Quarte", "Quarte", 4, 5], ["reine Quinte", "Quinte", 5, 7],
  ]);
  assert.deepEqual(GROB, ["Sekunde", "Terz", "Quarte", "Quinte"]);
  for (const k of IV_KEYS) assert.equal(IV[k].grob, INTERVAL_NAMES[IV[k].stufen - 1]);
  // unabhängig nachgerechnet: alle Paare (Tiefton in den 13 Schreibweisen, Hochton jede Note mit höchstens einem
  // Vorzeichen), deren Intervallname einer der sechs ist, ohne seltene Schreibweisen
  const LOWS = ["C", "Cis", "Des", "D", "Es", "E", "F", "Fis", "G", "As", "A", "B", "H"];
  const notes = [4, 5].flatMap((o) => LETTERS.flatMap((l) => [-1, 0, 1].map((a) => N(l, o, a))));
  const want = [];
  for (const low of notes.filter((n) => n.octave === 4 && LOWS.includes(gName(n)))) for (const high of notes) {
    const name = intervalName(low, high);
    const k = IV_KEYS.find((x) => IV[x].name === name);
    if (k && !RARE(high) && !RARE(low)) want.push(`${k}|${gName(low)}-${gName(high)}`);
  }
  const pool = vorrat(5);
  assert.deepEqual(pool.map((it) => it.key).sort(), want.sort());
  assert.deepEqual(IV_KEYS.map((k) => pool.filter((it) => it.iv === k).length), [9, 13, 11, 12, 13, 13]);
  for (const it of pool) {
    assert.equal(it.art, "intervall");
    assert.equal(intervalName(it.low, it.high), IV[it.iv].name, it.key);
    assert.equal(midi(it.high) - midi(it.low), IV[it.iv].halbtoene, it.key);
    assert.equal(intervalNumber(it.low, it.high), IV[it.iv].stufen, it.key);
    assert.equal(it.low.octave, 4, it.key);
    assert.ok(midi(it.low) >= 59 && midi(it.low) <= 71, it.key); // Ces wäre 59, kommt aber nicht vor (RARE)
    for (const n of [it.low, it.high]) { assert.ok(!RARE(n), it.key); assert.ok(Math.abs(n.acc) <= 1, it.key); }
  }
  for (const no of [6, 7, 8]) assert.deepEqual(vorrat(no).map((it) => it.key), pool.map((it) => it.key));
  // alle 13 Schreibweisen kommen als tiefster Ton vor
  assert.deepEqual([...new Set(pool.map((it) => gName(it.low)))].sort(), LOWS.slice().sort());
});

test("Stufen 1, 2: genau die kleinen (9) und großen (13) Sekunden; halb ⇔ 1 Halbton", () => {
  const s = vorrat(1);
  assert.equal(s.filter((it) => it.halb).length, 9);
  assert.equal(s.filter((it) => !it.halb).length, 13);
  const sek = vorrat(5).filter((it) => it.iv === "k2" || it.iv === "g2");
  assert.deepEqual(s.map((it) => `${gName(it.low)}-${gName(it.high)}`), sek.map((it) => `${gName(it.low)}-${gName(it.high)}`));
  for (const it of s) {
    assert.equal(it.art, "schritt");
    assert.equal(it.halb, midi(it.high) - midi(it.low) === 1, it.key);
    assert.equal(intervalNumber(it.low, it.high), 2, it.key);
  }
  assert.deepEqual(vorrat(2), vorrat(1));
});

test("Stufen 9, 10: jeder Dreiklang aus dem Vorrat von „Dreiklänge“ Stufe 1 im Violinschlüssel (12 Dur, 11 Moll)", () => {
  const dk = dreiklangVorrat(1).filter((it) => it.clef === "treble");
  const pool = vorrat(9);
  assert.equal(pool.length, dk.length);
  assert.equal(pool.filter((it) => it.type === "Dur").length, 12);
  assert.equal(pool.filter((it) => it.type === "Moll").length, 11);
  pool.forEach((it, i) => {
    assert.equal(it.art, "dreiklang");
    assert.equal(it.notes, dk[i].notes, "dieselben Töne (aus dem Vorrat, nicht neu gerechnet)");
    assert.equal(it.root, dk[i].root);
    assert.equal(it.type, { dur: "Dur", moll: "Moll" }[dk[i].type]);
    // Terz-Regel aus den Halbtönen: groß unten → Dur
    const t = terzen(it.notes);
    assert.deepEqual(t, it.type === "Dur" ? ["gross", "klein"] : ["klein", "gross"], it.key);
    assert.equal(midi(it.notes[1]) - midi(it.notes[0]), it.type === "Dur" ? 4 : 3);
    assert.equal(midi(it.notes[2]) - midi(it.notes[0]), 7);
    // tiefster Ton c' bis h'
    assert.ok(midi(it.notes[0]) >= 60 && midi(it.notes[0]) <= 71, it.key);
    for (const n of it.notes) assert.ok(!RARE(n), it.key);
  });
  assert.deepEqual(vorrat(10), pool);
});

test("Rhythmus: jeder Takt hat 4 Schläge; Stufe 3 nur Halbe, Viertel, zwei Achtel; Einsätze und Tonzahl aus den Notenwerten", () => {
  for (const no of [3, 4]) for (const it of [...ALLE_TAKTE[no].map((bar) => ({ bar })), ...vorrat(no)]) {
    const els = parseBar(it.bar);
    assert.equal(els.reduce((a, e) => a + beatsOf(e), 0), 4, it.bar);
  }
  for (const it of vorrat(3)) {
    for (const t of it.bar.split(" ")) assert.ok(["2", "4", "8"].includes(t), it.bar);
    assert.ok(!/8/.test(it.bar.replace(/8 8/g, "")), `${it.bar}: Achtel nur paarweise`);
  }
  for (const it of vorrat(4)) for (const t of it.bar.split(" ")) assert.ok(["2", "4", "8", "r4", "4."].includes(t), it.bar);
  for (const no of [3, 4]) for (const it of vorrat(no)) {
    const els = parseBar(it.bar), on = onsetsOf(els).filter((_, i) => !els[i].rest);
    assert.deepEqual(it.einsaetze, on, it.bar);
    assert.deepEqual(einsaetzeOf(it.bar), on);
    assert.equal(it.toene, on.length);
    assert.equal(it.art, "rhythmus");
    assert.equal(it.key, `rhythmus|${it.bar}`);
  }
  // Tonzahlen: Stufe 3 von 3 bis 7 Tönen (2 und 8 haben je nur einen Takt), Stufe 4 von 1 bis 7 (ohne den Takt ohne Ton)
  const zahlen = (no) => [...new Set(vorrat(no).map((it) => it.toene))].sort((a, b) => a - b);
  assert.deepEqual(zahlen(3), [3, 4, 5, 6, 7]);
  assert.deepEqual(zahlen(4), [1, 2, 3, 4, 5, 6, 7]);
  assert.ok(!vorrat(4).some((it) => it.bar === "r4 r4 r4 r4"));
  // jeder Takt der Stufe 3 steht auch in Stufe 4
  for (const it of vorrat(3)) assert.ok(vorrat(4).some((x) => x.bar === it.bar), it.bar);
  // Regel des Vorrats: genau die Takte einer Tonzahl, zu der es mindestens drei verschiedene Einsatzfolgen gibt
  // (unabhängig nachgerechnet über alle Takte aus den Bausteinen)
  for (const no of [3, 4]) {
    const alle = ALLE_TAKTE[no].map((bar) => ({ bar, e: einsaetzeOf(bar) })), sets = {};
    for (const t of alle) (sets[t.e.length] ||= new Set()).add(t.e.join());
    assert.deepEqual(vorrat(no).map((it) => it.bar), alle.filter((t) => sets[t.e.length].size >= 3).map((t) => t.bar));
    assert.ok(Object.values(sets).every((x) => x.size === 1 || x.size >= 3), "Grenzfall 2 kommt nicht vor (Regel ≥ 3 und ≥ 2 gleichwertig)");
  }
  // verschiedene Einsatzfolgen: Stufe 3 alle 27 verschieden, Stufe 4 107 verschiedene unter 137 Takten
  assert.equal(new Set(vorrat(3).map((it) => it.einsaetze.join())).size, 27);
  assert.equal(new Set(vorrat(4).map((it) => it.einsaetze.join())).size, 107);
});

test("Ablenker: je Rhythmus-Aufgabe zwei Takte mit gleich vielen Tönen und anderen Einsätzen (auch untereinander), aus dem Vorrat der Stufe", () => {
  for (const no of [3, 4]) for (const it of vorrat(no)) for (const seed of [1, 5, 99]) {
    const rand = seeded(seed), ab = ablenker(it, rand, no);
    assert.equal(ab.length, 2, it.bar);
    const sets = [it, ...ab].map((x) => x.einsaetze.join());
    assert.equal(new Set(sets).size, 3, `${it.bar}: Einsätze verschieden`);
    for (const a of ab) { assert.equal(a.toene, it.toene, it.bar); assert.ok(vorrat(no).includes(a), `${a.bar} aus Stufe ${no}`); }
  }
  // ohne no: Stufe 3 für Einträge aus Stufe 3 (kein Ablenker mit Pause oder Punkt)
  for (const it of vorrat(3)) for (const a of ablenker(it, seeded(3))) assert.ok(vorrat(3).includes(a), it.bar);
  // jede Aufgabe der Stufen 3 und 4: drei Takte A, B, C; der gehörte steht an der Stelle der Antwort
  for (const no of [3, 4]) for (const q of many(lv(no), 400)) {
    assert.deepEqual(q.choices, ["A", "B", "C"]);
    assert.equal(q.takte.length, 3);
    assert.equal(q.takte["ABC".indexOf(q.answer)], q.item);
    assert.equal(new Set(q.takte.map((x) => x.einsaetze.join())).size, 3);
    for (const t of q.takte) { assert.equal(t.toene, q.item.toene); assert.ok(vorrat(no).includes(t)); }
    assert.equal(q.svg, taktWahlSvg(q.takte));
  }
  // der richtige Takt steht über die Aufgaben auf jedem Platz
  const plaetze = new Set(many(lv(4), 200).map((q) => q.answer));
  assert.deepEqual([...plaetze].sort(), ["A", "B", "C"]);
});

test("tonZahlKnoepfe: vier aufeinanderfolgende Zahlen, die richtige dabei an jeder Stelle, nie unter 2", () => {
  for (let n = 2; n <= 8; n++) {
    const pos = new Set();
    for (let i = 0; i < 40; i++) {
      const k = tonZahlKnoepfe(n, () => i / 40).map(Number);
      assert.equal(k.length, 4);
      for (let j = 1; j < 4; j++) assert.equal(k[j], k[0] + j);
      assert.ok(k.includes(n) && k[0] >= 2, `${n}: ${k}`);
      pos.add(k.indexOf(n));
    }
    assert.equal(pos.size, Math.min(4, n - 1), `${n}: Plätze`);
  }
});

/* ---------- Aufgaben und Felder (Abschnitt 12) ---------- */

test("question: gültige Aufgaben, check nimmt nur die Antwort; Felder für die parallelen Schritte", () => {
  for (const l of L) {
    const items = vorrat(l.no);
    for (const q of many(l, 200)) {
      assert.ok(items.includes(q.item), `${l.id}: q.item aus dem Vorrat (unverändert)`);
      assert.equal(q.clef, "treble");
      assert.equal(q.statKey, statOf(l.no, q.item));
      assert.ok(q.choices.includes(q.answer), `${l.id}: ${q.answer}`);
      assert.equal(new Set(q.choices).size, q.choices.length);
      assert.ok(q.choices.length >= 2);
      assert.equal(l.check(q, q.answer), true);
      for (const c of q.choices) if (c !== q.answer) assert.equal(l.check(q, c), false, `${l.id}: ${c}`);
      // Klang vor der Antwort
      const h = hearOf(q.item);
      assert.deepEqual(q.hear, h.hear);
      assert.equal(q.hearMode, h.hearMode);
      assert.equal(q.countIn || 0, h.countIn);
      assert.equal(!!q.pulse, h.pulse);
      // Notenzeile: vor der Antwort keine Noten (Stufen 3/4: die drei Takte), danach die Noten der Aufgabe
      if (q.item.art !== "rhythmus") assert.equal(q.svg, leereZeile());
      assert.equal(q.revealSvg, revealOf(q.item));
      assert.ok(q.display && q.reveal, l.id);
      // Töne, die die Hilfe-Klaviatur nach der Antwort markiert
      const marks = q.item.art === "dreiklang" ? q.item.notes : q.item.art === "rhythmus" ? [] : [q.item.low, q.item.high];
      assert.deepEqual(q.helpMarks, marks);
    }
  }
  assert.ok(leereZeile().includes(`aria-label="${LEER_LABEL}"`));
  assert.equal(LEER_LABEL, "Notenzeile ohne Noten – hör zu");
  assert.ok(!/class="note/.test(leereZeile()), "keine Note in der leeren Zeile");
  assert.ok(revealOf(vorrat(3)[0]).includes(`aria-label="${RHYTHMUS_LABEL}"`));
});

test("Klang: Intervalle nacheinander aufwärts, Dreiklänge erst zusammen, dann nacheinander; Rhythmus auf a' mit Vorzähler 4 und Grundschlag", () => {
  for (const no of [1, 2, 5, 6, 7, 8]) for (const it of vorrat(no)) {
    const ev = hearEvents({ ...hearOf(it) });
    assert.deepEqual(ev.map((e) => e.note), [it.low, it.high], it.key);
    assert.ok(ev[0].at < ev[1].at && midi(ev[0].note) < midi(ev[1].note), `${it.key}: aufwärts`);
    assert.equal(ev.filter((e) => e.click).length, 0);
  }
  for (const it of vorrat(9)) {
    const h = hearOf(it);
    assert.equal(h.hearMode, "both");
    assert.deepEqual(h.hear, it.notes);
    const ev = hearEvents(h);
    assert.deepEqual(ev.filter((e) => e.at === 0).map((e) => e.note), it.notes, "zusammen");
    const seq = ev.filter((e) => e.at > 0);
    assert.deepEqual(seq.map((e) => e.note), it.notes, "dann nacheinander aufwärts");
  }
  for (const no of [3, 4]) for (const it of vorrat(no)) {
    const h = hearOf(it);
    assert.equal(h.countIn, 4); assert.equal(h.pulse, true);
    const ev = hearEvents(h);
    const clicks = ev.filter((e) => e.click), tones = ev.filter((e) => !e.click);
    assert.equal(clicks.length, 8, `${it.bar}: 4 Klicks Vorzähler, 4 Schläge Grundschlag`);
    assert.equal(tones.length, it.toene);
    for (const t of tones) assert.equal(midi(t.note), A4, "a'");
    // Einsätze nach dem Vorzähler (4 Schläge) in Schlägen wie it.einsaetze
    const beat = clicks[1].at - clicks[0].at;
    assert.deepEqual(tones.map((t) => Math.round((t.at / beat - 4) * 1000) / 1000), it.einsaetze, it.bar);
  }
});

test("Klang nach der Antwort: Intervalle nacheinander, dann zusammen (playMode); Dreiklänge zusammen; Rhythmus mit Grundschlag", () => {
  for (const no of [1, 5, 8]) {
    const q = lv(no).question(null, { notes: {} });
    assert.equal(playMode(q), "sequence-together");
    assert.ok(PLAY_MODES.includes(q.playMode));
    const ev = hearEvents(q, 0, { play: true });
    assert.equal(ev.length, 4);
    assert.deepEqual(ev.slice(0, 2).map((e) => e.note), [q.item.low, q.item.high]);
    assert.equal(ev[2].at, ev[3].at);
  }
  const d = lv(9).question(null, { notes: {} });
  assert.equal(playMode(d), "together");
  assert.deepEqual(d.play, d.item.notes);
  const r = lv(3).question(null, { notes: {} });
  assert.equal(playMode(r), "sequence");
  assert.equal(r.pulse, true);
  assert.deepEqual(r.play, playOf(r.item).play);
  assert.ok(hearEvents(r, 0, { play: true }).some((e) => e.click), "Grundschlag nach der Antwort");
});

test("Rückmeldung (Wortlaut Abschnitt 6, Beispiele aus dem Plan)", () => {
  const find = (no, f) => { for (let s = 1; s < 4000; s++) { const q = lv(no).question(null, { notes: {}, rand: seeded(s) }); if (f(q.item)) return q; } return null; };
  const ef = find(1, (it) => gName(it.low) === "E" && gName(it.high) === "F");
  assert.equal(ef.display, "Halbtonschritt (e'–f', 1 Halbton)");
  const fg = find(1, (it) => gName(it.low) === "F" && gName(it.high) === "G");
  assert.equal(fg.reveal, "Richtig wäre: Ganztonschritt (f'–g', 2 Halbtöne).");
  assert.equal(fg.prompt, "Ganztonschritt oder Halbtonschritt?");
  assert.deepEqual(fg.choices, ["Ganztonschritt", "Halbtonschritt"]);
  const ce = find(5, (it) => it.key === "g3|C-E");
  assert.equal(ce.display, "Terz (c'–e', große Terz)");
  assert.equal(ce.prompt, "Welches Intervall hörst du?");
  const dg = find(5, (it) => it.key === "r4|D-G");
  assert.equal(dg.reveal, "Richtig wäre: Quarte (d'–g', reine Quarte, 5 Halbtöne).");
  assert.equal(find(7, (it) => it.key === "g3|C-E").display, "Terz → große Terz (c'–e', 4 Halbtöne)");
  assert.equal(find(7, (it) => it.key === "r4|D-G").display, "Quarte → reine Quarte (d'–g', 5 Halbtöne)");
  assert.equal(find(7, (it) => it.key === "g3|C-E").prompt, "Terz – klein oder groß?");
  assert.deepEqual(find(7, (it) => it.key === "g3|C-E").choices, ["kleine Terz", "große Terz"]);
  const acht = find(8, () => true);
  assert.deepEqual(acht.choices, ["kleine Sekunde", "große Sekunde", "kleine Terz", "große Terz", "reine Quarte", "reine Quinte"]);
  assert.equal(acht.cols, 2);
  const cdur = find(9, (it) => it.key === "dreiklang|dur|C");
  assert.equal(cdur.display, "große Terz unten → Dur (C-Dur-Dreiklang)");
  assert.equal(cdur.prompt, "Große Terz unten – Dur oder Moll?");
  const cmoll = find(10, (it) => it.key === "dreiklang|moll|C");
  assert.equal(cmoll.reveal, "Richtig wäre: Moll. Unten liegt eine kleine Terz (c'–es', 3 Halbtöne): c-Moll-Dreiklang.");
  assert.equal(cmoll.prompt, "Dur oder Moll?");
  assert.deepEqual(cmoll.choices, ["Dur", "Moll"]);
  const b = find(3, (it) => it.bar === "4 8 8 2");
  const L3 = b.answer;
  assert.equal(b.display, `4 Töne → Rhythmus ${L3}: Viertel, zwei Achtel, Halbe`);
  assert.equal(b.reveal, `Richtig wäre: ${L3} – Viertel, zwei Achtel, Halbe. Einsätze auf 1, 2, 2 + und 3.`);
  assert.equal(b.prompt, "4 Töne – welcher Rhythmus war es?");
  assert.equal(find(4, (it) => it.bar === "4 8 8 2").prompt, "Welchen Rhythmus hörst du?");
  assert.equal(rhythmusName("4 8 8 2"), "Viertel, zwei Achtel, Halbe");
  assert.deepEqual([0, 1, 1.5, 2, 3.5].map(einsatzText), ["1", "2", "2 +", "3", "4 +"]);
  // Alt-Text der drei Takte
  const svg = taktWahlSvg([vorrat(3).find((x) => x.bar === "4 8 8 2"), vorrat(3)[0], vorrat(3)[1]]);
  assert.ok(svg.includes('aria-label="Drei Rhythmen zur Wahl"'));
  assert.ok(svg.includes('aria-label="Rhythmus A: Viertel, zwei Achtel, Halbe"'));
});

test("nie dieselbe Aufgabe direkt hintereinander – verglichen wird, was man hört (auch gleich klingend anders geschrieben)", () => {
  for (const l of L) for (const ctx of [{}, { notes: {}, rand: seeded(4) }]) {
    let prev = null;
    for (let i = 0; i < 400; i++) {
      const q = l.question(prev, { notes: {}, round: [], ...ctx });
      if (prev) {
        assert.notEqual(klangKey(q.item), klangKey(prev.item), `${l.id}: ${q.item.key} nach ${prev.item.key}`);
        assert.notDeepEqual(q.hear.map((e) => (e.beats !== undefined ? `${e.rest}${e.beats}` : midi(e))), prev.hear.map((e) => (e.beats !== undefined ? `${e.rest}${e.beats}` : midi(e))));
      }
      prev = q;
    }
  }
  // Cis–Dis und Des–Es klingen gleich: nach dem einen nie das andere
  const a = vorrat(5).find((it) => it.key === "g2|Cis-Dis"), b = vorrat(5).find((it) => it.key === "g2|Des-Es");
  assert.equal(klangKey(a), klangKey(b));
  const drei = vorrat(5).filter((it) => it === a || it === b || it.key === "g3|C-E");
  for (let s = 1; s < 200; s++) assert.equal(pick(drei, 5, { item: a }, { rand: seeded(s) }).key, "g3|C-E");
  for (let s = 1; s < 200; s++) assert.equal(pick(drei, 5, { item: b }, { rand: seeded(s), notes: {} }).key, "g3|C-E");
});

test("question ohne Nebenwirkung (Probe-Aufruf der Startkarte): gleicher Zufall → gleiche Aufgabe, Vorrat unverändert", () => {
  for (const l of L) {
    const a = l.question(null, { notes: {}, round: [], rand: seeded(8) });
    l.question(null, { notes: {}, round: [] });
    const b = l.question(null, { notes: {}, round: [], rand: seeded(8) });
    assert.equal(a.item, b.item, l.id);
    assert.deepEqual(a.choices, b.choices, l.id);
    // ohne ctx
    assert.ok(l.question(null).choices.length >= 2);
  }
});

/* ---------- statKeys und gewichtete Auswahl (Abschnitt 11) ---------- */

test("statKeys: je Gruppe mit „(gehört)“; Stufe mit und ohne Hilfen teilen sich den Eintrag; keiner gleicht einem anderen Paket", () => {
  assert.deepEqual(alleStatKeys().sort(), [
    "Halbtonschritt (gehört)", "Ganztonschritt (gehört)",
    "Rhythmus mit 1 Ton (gehört)", ...[2, 3, 4, 5, 6, 7].map((n) => `Rhythmus mit ${n} Tönen (gehört)`),
    ...IV_KEYS.map((k) => `${IV[k].name} (gehört)`), "Dur-Dreiklang (gehört)", "Moll-Dreiklang (gehört)",
  ].sort());
  const byNo = (no) => [...new Set(vorrat(no).map((it) => statOf(no, it)))].sort();
  assert.deepEqual(byNo(1), byNo(2)); assert.deepEqual(byNo(5), byNo(6)); assert.deepEqual(byNo(7), byNo(8)); assert.deepEqual(byNo(9), byNo(10));
  // Stufe 4 hat die Gruppen der Stufe 3 und dazu 1 und 2 Töne
  for (const k of byNo(3)) assert.ok(byNo(4).includes(k));
  const fremd = new Set();
  for (const p of PACKS.filter((x) => x !== hoeren)) for (const l of p.levels) {
    let prev = null;
    for (let i = 0; i < 200; i++) { prev = l.question(prev, { state: fresh(), notes: {} }); if (prev.statKey) fremd.add(prev.statKey); }
  }
  assert.ok(fremd.size > 50);
  for (const k of alleStatKeys()) assert.ok(!fremd.has(k), k);
});

test("gewichtete Auswahl: eine unsichere Gruppe kommt öfter; ohne notes gleichverteilt über die Aufgaben", () => {
  const rand = seeded(7);
  const notes = { "Moll-Dreiklang (gehört)": { ok: 1, bad: 9, hist: "0000000001" }, "Dur-Dreiklang (gehört)": { ok: 10, bad: 0, hist: "1111111111" } };
  let moll = 0, prev = null;
  for (let i = 0; i < 2000; i++) { prev = lv(10).question(prev, { notes, rand }); if (prev.item.type === "Moll") moll++; }
  assert.ok(moll > 1200, `Moll ${moll} von 2000`);
  // ohne notes: Moll etwa 11 von 23
  let m0 = 0; prev = null;
  const r2 = seeded(9);
  for (let i = 0; i < 2000; i++) { prev = lv(10).question(prev, { rand: r2 }); if (prev.item.type === "Moll") m0++; }
  assert.ok(m0 > 800 && m0 < 1100, `ohne notes ${m0}`);
  // Intervalle: die unsichere Gruppe „kleine Terz (gehört)“ öfter als 1/6
  const n2 = { "kleine Terz (gehört)": { ok: 0, bad: 10, hist: "0000000000" } };
  let k3 = 0; prev = null;
  const r3 = seeded(12);
  for (let i = 0; i < 2000; i++) { prev = lv(8).question(prev, { notes: n2, rand: r3 }); if (prev.item.iv === "k3") k3++; }
  assert.ok(k3 > 500, `kleine Terz ${k3}`);
});

/* ---------- Voraussetzungen (Abschnitt 7) ---------- */

test("Voraussetzungen wie Abschnitt 7; keine Kante aus einem anderen Paket zeigt auf „Hören“", () => {
  assert.deepEqual(L.map((l) => needsOf(PACKS, l.id)), [
    ["tonleitern-3"], ["tonleitern-3"], ["notenwerte-5"], ["notenwerte-5"], ["hoeren-2", "intervall-2"], ["hoeren-2", "intervall-2"],
    ["hoeren-6", "intervall-4"], ["hoeren-6", "intervall-4"], ["hoeren-8", "dreiklang-2"], ["hoeren-8", "dreiklang-2"],
  ]);
  assert.deepEqual(L.map((l) => l.stepNeeds || null), [null, null, [[], ["notenwerte-5"]], null, null, null,
    [["hoeren-6"], ["intervall-4"]], null, [["hoeren-8"], ["dreiklang-2"]], null]);
  assert.deepEqual(L.filter((l) => l.guess).map((l) => l.no), [1, 2, 10]);
  assert.deepEqual(L.filter((l) => l.skill).map((l) => [l.no, l.skill]), [[2, "Ganz- und Halbtonschritt hören"], [6, "Intervalle bis zur Quinte hören"], [8, "Groß, klein und rein hören"]]);
  for (const p of PACKS.filter((x) => x !== hoeren)) for (const l of p.levels) {
    const t = [...needsOf(PACKS, l.id), ...(l.stepNeeds || []).flat(), ...[0, 1].flatMap((i) => stepNeedsOf(l, null, i) || [])];
    assert.ok(!t.some((id) => id.startsWith("hoeren-")), `${l.id} → Hören`);
  }
  // Ziele ohne Hilfen
  for (const l of L) for (const id of needsOf(PACKS, l.id)) assert.ok(inBox(PACKS.flatMap((p) => p.levels).find((x) => x.id === id)), `${l.id} → ${id}`);
});

/* ---------- CSS, PRECACHE, Reiter, längster Link ---------- */

const css = readFileSync(new URL("../../css/style.css", import.meta.url), "utf8");
function abschnitte(text) {
  const heads = [...text.matchAll(/\/\* ===== ([^(=]+?)\s*(\([^)]*\))?\s*===== \*\//g)];
  return heads.map((h, i) => [h[1].trim(), text.slice(h.index + h[0].length, i + 1 < heads.length ? heads[i + 1].index : text.length)]);
}
const klassenIn = (body) => {
  const t = body.replace(/\/\*[\s\S]*?\*\//g, "");
  const sels = [...t.matchAll(/([^{}]+)\{/g)].map((m) => m[1]).filter((s) => !s.trim().startsWith("@"));
  return [...new Set(sels.flatMap((s) => [...s.matchAll(/\.([a-zA-Z_][\w-]*)/g)].map((m) => m[1])))];
};
const HR_ABSCHNITTE = [["Hören: Baukasten", "hr-bk-"], ["Hören: Schritte", "hr-schritt-"], ["Hören: Hilfen", "hr-hilfe-"], ["Hören: Vorführung", "hr-demo-"]];

test("CSS: die vier Abschnitte „Hören: …“ als Block direkt vor „Lehrkräfte: Tonarten“, je nur Klassen mit dem eigenen Vorsatz", () => {
  const a = abschnitte(css), titel = a.map(([t]) => t);
  const i = titel.indexOf("Hören: Baukasten");
  assert.deepEqual(titel.slice(i, i + 5), [...HR_ABSCHNITTE.map(([t]) => t), "Lehrkräfte: Tonarten"]);
  for (const [t, vorsatz] of HR_ABSCHNITTE) {
    const body = a.find(([x]) => x === t)[1];
    for (const k of klassenIn(body)) assert.ok(k.startsWith(vorsatz), `${t}: .${k}`);
    // Farben nur über Tokens
    assert.ok(!/#[0-9a-f]{3,8}\b|rgb\(|hsl\(/i.test(body.replace(/\/\*[\s\S]*?\*\//g, "")), `${t}: Farbe ohne Token`);
  }
  // Klassen „hr-…“ in den Dateien des Pakets haben einen der Vorsätze
  for (const f of ["hoeren.js", "hoeren-kern.js", "hoeren-hilfen.js", "hoeren-demo.js"]) {
    const src = readFileSync(new URL(`../../src/packs/${f}`, import.meta.url), "utf8");
    for (const m of src.matchAll(/\bhr-[\w-]+/g)) assert.ok(HR_ABSCHNITTE.some(([, v]) => m[0].startsWith(v)) || m[0] === "hr-hilfe" || m[0] === "hr-", `${f}: ${m[0]}`);
    // Farben nur über Tokens (auch in SVG-Texten)
    assert.ok(!/fill:\s*#|fill="#|color:\s*#/.test(src), f);
  }
});

test("PRECACHE: die vier Dateien des Pakets", () => {
  const sw = readFileSync(new URL("../../sw.js", import.meta.url), "utf8");
  for (const f of ["hoeren.js", "hoeren-kern.js", "hoeren-hilfen.js", "hoeren-demo.js"]) assert.ok(sw.includes(`"./src/packs/${f}"`), f);
});

test("Lerntafeln im Reiter „Hören“ (ohne Schlüsselwahl), „Erst anschauen“ führt für alle 10 Stufen dorthin", async () => {
  const { LEARN_TABS, learnTabOf, tabHasClef } = await import("../../src/views/learn.js");
  assert.deepEqual(LEARN_TABS.at(-1), { id: "hoeren", label: "Hören" });
  assert.equal(tabHasClef(PACKS, "hoeren"), false);
  for (const l of L) assert.equal(learnTabOf(PACKS, l.id), "hoeren", l.id);
  assert.ok(hoeren.learn.length > 0);
  for (const c of hoeren.learn) assert.equal(c.clef, undefined);
});

test("SCHRITTE wie Abschnitt 12", () => {
  assert.deepEqual(SCHRITTE, {
    intervall: ["1 · Abstand", "2 · Groß oder klein"], dreiklang: ["1 · Untere Terz", "2 · Dur oder Moll"], rhythmus: ["1 · Töne zählen", "2 · Rhythmus wählen"],
  });
});

// Längster Link der Seite „Für Lehrkräfte“ mit sechs Paketen (alle abweichend, MuG, vz): gemessen (PLAN Abschnitt 9,
// [OFFEN Messung AP 3]): 148 Zeichen, QR-Code Version 8 – wie mit fünf Paketen (Bericht AP 2)
test("längster Link mit dem Paket „Hören“: Länge und QR-Version gemessen, liest sich zurück", () => {
  const BASE = "https://sandrastoerkel.github.io/notenlernapp/";
  let max = { len: 0 };
  for (const j of JAHRGAENGE) for (const vz of [2, 7]) {
    const def = dranFor(j, "mug");
    const dran = Object.fromEntries(PACKS.map((p) => [p.id, def[p.id] === p.levels.length ? p.levels.length - 1 : p.levels.length]));
    const f = { jahrgang: j, mug: true, dran, vz };
    const link = linkFor(BASE, f, PACKS);
    const svg = qrHtml(link, qrLabel(f));
    const m = svgModule(svg);
    assert.equal(lies(m).text, link);
    if (link.length > max.len) max = { len: link.length, version: m.version, link };
  }
  assert.equal(max.len, 148, max.link);
  assert.equal(max.version, 8);
});

// Prüfung M2: Die Hilfen bekommen die Aufgabe (ctx.q) – Hörbeispiele beginnen auf g', wenn die Aufgabe auf c' liegt
test("Hilfen: Anfangston der Hörbeispiele aus der Aufgabe (ctx.q.item), c' → g', sonst c'", async () => {
  const { helpsHtml } = await import("../../src/engine.js");
  const P = (await import("../../src/packs/hoeren.js")).default;
  for (const l of P.levels.filter((x) => x.helps)) {
    const seen = new Set();
    let prev = null;
    for (let i = 0; i < 400; i++) {
      const q = l.question(prev); prev = q;
      const low = q.item.art === "dreiklang" ? q.item.notes[0] : q.item.low;
      const start = !low ? "C" : low.letter === "C" && low.acc === 0 && low.octave === 4 ? "G" : "C";
      assert.ok(helpsHtml(l, q).includes(`data-start="${start}"`), `${l.id} ${q.key}`);
      seen.add(start);
    }
    if (l.no !== 3) assert.deepEqual([...seen].sort(), ["C", "G"], `${l.id}: beide Fälle gesehen`);
  }
});
