// Paket „Hören“ (Welle 14, AP 3; PLAN Welle 14, Abschnitte 2, 7, 10, 11, 12): Stufen, Vorräte, Klang, Ablenker,
// Felder für die parallelen Schritte, Voraussetzungen, statKeys, gewichtete Auswahl, CSS, PRECACHE, längster Link.
// Alles wird aus music.js, den Notenwerten und dem Vorrat der Dreiklänge nachgerechnet (nicht aus dem Kern).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { N, LETTERS, SEMI, midi, gName, helm, intervalName, intervalNumber, INTERVAL_NAMES } from "../../src/music.js";
import { PACKS } from "../../src/packs/index.js";
import hoeren, { pick, TONZAHL_KNOEPFE } from "../../src/packs/hoeren.js";
import {
  vorrat, IV, IV_KEYS, GROB, ALLE_TAKTE, ablenker, ueberMitte, zweiPausen, RHYTHMUS_TON, KNAPP_OBEN, KNAPP_H, TAKT_TINTE, tonZahlKnoepfe, hearOf, playOf, klangKey, statOf, alleStatKeys,
  leereZeile, revealOf, taktWahlSvg, SCHRITTE, einsaetzeOf, LEER_LABEL, RHYTHMUS_LABEL, rhythmusName, einsatzText,
} from "../../src/packs/hoeren-kern.js";
import { vorrat as dreiklangVorrat, terzen } from "../../src/packs/dreiklang-kern.js";
import { parseBar, beatsOf, onsetsOf } from "../../src/packs/notenwerte.js";
import { hearEvents, HEAR_GAP, playMode, PLAY_MODES, hearChanged, helpsHtml, helpKeysHtml } from "../../src/engine.js";
import { needsOf, stepNeedsOf, boxIds, inBox } from "../../src/repeat.js";
import { fresh, isUnlocked } from "../../src/store.js";
import { dranFor, JAHRGAENGE } from "../../src/klasse.js";
import { linkFor, qrHtml, qrLabel } from "../../src/views/lehrkraft.js";
import { svgModule, lies } from "../qrleser.js";

const L = hoeren.levels;
const lv = (no) => L[no - 1];
// Rhythmus klingt auf h' (Entscheidung Sandra vor AP 4; 71 = h' in MIDI, 493,88 Hz)
const H4 = midi(N("H", 4));
// fester Zufall (Park-Miller)
const seeded = (seed = 11) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
function many(level, n = 300, ctx = {}) {
  const out = []; let prev = null;
  for (let i = 0; i < n; i++) { prev = level.question(prev, { notes: {}, round: [], ...ctx }); out.push(prev); }
  return out;
}
const RARE = (n) => (n.acc === 1 && (n.letter === "E" || n.letter === "H")) || (n.acc === -1 && (n.letter === "F" || n.letter === "C"));

/* ---------- Paket und Stufen ---------- */

// geändert (Welle Kadenz, AP 6): Titel „das achte“ statt „das siebte“; „kadenz“ vor „hoeren“ (PLAN Welle Kadenz, F2)
// geändert (Welle Hören 2, AP 5a): „Hören“ ist jetzt das vorletzte Paket, nach ihm „Hören 2“ (klang; PLAN Welle
// „Hören 2“, Abschnitt 11, AP 5a) – Titel und Paketliste
test("Paket „Hören“: vorletztes Paket (seit Welle Kadenz das achte, danach „Hören 2“), 10 Stufen hoeren-1 … -10, alle Hörstufen, Hilfen in den ungeraden", () => {
  // geändert (Welle 16): „schritte“ zwischen Notenwerten und Intervallen; „Hören“ bleibt das letzte Paket
  assert.deepEqual(PACKS.map((p) => p.id), ["noten", "notenwerte", "schritte", "intervalle", "tonleitern", "dreiklang", "kadenz", "hoeren", "klang"]);
  assert.equal(PACKS.at(-2), hoeren);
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
    "Aufwärts · 22 Aufgaben · mit Hilfen", "Aufwärts · 22 Aufgaben", "4/4-Takt · 21 Aufgaben · zwei Schritte · mit Hilfen",
    "4/4-Takt mit Pausen und Punkten · 99 Aufgaben", "Sekunde bis Quinte · mit Hilfen", "Sekunde bis Quinte",
    "Sekunde bis Quinte · zwei Schritte · mit Hilfen", "Sekunde bis Quinte · sechs Intervalle",
    "Dreiklänge · zwei Schritte · mit Hilfen", "Dreiklänge in Grundstellung",
  ]);
  assert.deepEqual(L.map((l) => l.hint), [
    "Zwei Töne nacheinander. Liegen sie einen Halbton auseinander (wie e–\u2060f) oder einen Ganzton (wie f–\u2060g)?", // Korrektur M4: Wortverbinder
    "Ganz oder halb? Hör genau hin – „Nochmal anhören“ geht sooft du willst.",
    "Erst zählt die App vor (vier Klicks), dann klingt ein Takt. Zähle die Töne, dann wähle das passende Notenbild.",
    "Jetzt auch mit Pausen und Punkten. Der leise Klick ist der Grundschlag.",
    "Zwei Töne nacheinander, aufwärts. Wie weit liegen sie auseinander: Sekunde, Terz, Quarte oder Quinte?",
    "Zwei Töne nacheinander. Wie weit liegen sie auseinander: Sekunde, Terz, Quarte oder Quinte?",
    "Erst der Abstand, dann genauer: Sekunden und Terzen gibt es klein und groß, Quarte und Quinte sind rein.",
    "Sechs Intervalle bis zur Quinte. Erst hören, dann wählen.",
    "Erst klingen Grundton und Terz, dann der ganze Dreiklang. Hör auf die untere Terz: groß → Dur, klein → Moll.", // AP 7: Entscheidung Sandra nach M3
    "Dur oder Moll? In Grundstellung entscheidet die untere Terz.", // Korrektur M4: Entscheidung Sandra 07.12.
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
    "Dreiklang in Grundstellung: Dur hat unten die große Terz (4 Halbtöne), Moll die kleine Terz (3 Halbtöne).", // Korrektur M4
  ]);
});

/* ---------- Vorräte (Abschnitt 2; Zahlen nachgerechnet) ---------- */

test("Vorräte: Zahl jeder Stufe – 22, 21, 99, 71, 23 (nach Sandras Filtern vor AP 4 nachgerechnet); keine Aufgabe doppelt", () => {
  assert.deepEqual(Array.from({ length: 10 }, (_, i) => vorrat(i + 1).length), [22, 22, 21, 99, 71, 71, 71, 71, 23, 23]);
  // 29 bzw. 139 Takte aus den Bausteinen, davon 21 bzw. 99 im Vorrat (Entscheidungen Sandra vor AP 4)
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
  // Tonzahlen nach Sandras Filtern (vor AP 4): Stufe 3 von 4 bis 7 Tönen, Stufe 4 von 2 bis 7
  const zahlen = (no) => [...new Set(vorrat(no).map((it) => it.toene))].sort((a, b) => a - b);
  assert.deepEqual(zahlen(3), [4, 5, 6, 7]);
  assert.deepEqual(zahlen(4), [2, 3, 4, 5, 6, 7]);
  assert.ok(!vorrat(4).some((it) => it.bar === "r4 r4 r4 r4"));
  // jeder Takt der Stufe 3 steht auch in Stufe 4
  for (const it of vorrat(3)) assert.ok(vorrat(4).some((x) => x.bar === it.bar), it.bar);
  // Regel des Vorrats: erst Sandras Filter (eigene Schlagrechnung unten), dann genau die Takte einer Tonzahl, zu der
  // es mindestens drei verschiedene Einsatzfolgen gibt (unabhängig nachgerechnet über alle Takte aus den Bausteinen)
  for (const no of [3, 4]) {
    const alle = ALLE_TAKTE[no].filter((bar) => erlaubtNach(no, bar)).map((bar) => ({ bar, e: einsaetzeOf(bar) })), sets = {};
    for (const t of alle) (sets[t.e.length] ||= new Set()).add(t.e.join());
    assert.deepEqual(vorrat(no).map((it) => it.bar), alle.filter((t) => sets[t.e.length].size >= 3).map((t) => t.bar));
  }
  // je Tonzahl so viele Takte (mindestens drei, Regel des Plans) und so viele verschiedene Einsatzfolgen
  const jeZahl = (no) => { const o = {}; for (const it of vorrat(no)) o[it.toene] = (o[it.toene] || 0) + 1; return o; };
  assert.deepEqual(jeZahl(3), { 4: 5, 5: 6, 6: 6, 7: 4 });
  assert.deepEqual(jeZahl(4), { 2: 9, 3: 24, 4: 28, 5: 22, 6: 12, 7: 4 });
  for (const no of [3, 4]) for (const [z, k] of Object.entries(jeZahl(no))) {
    assert.ok(k >= 3, `Stufe ${no}, ${z} Töne`);
    assert.ok(new Set(vorrat(no).filter((it) => it.toene === +z).map((it) => it.einsaetze.join())).size >= 3, `Stufe ${no}, ${z} Töne: Einsatzfolgen`);
  }
  // verschiedene Einsatzfolgen: Stufe 3 alle 21 verschieden, Stufe 4 80 verschiedene unter 99 Takten
  assert.equal(new Set(vorrat(3).map((it) => it.einsaetze.join())).size, 21);
  assert.equal(new Set(vorrat(4).map((it) => it.einsaetze.join())).size, 80);
});

// Eigene Schlagrechnung (nicht notenwerte.js): Einträge [Einsatz, Dauer, Pause?] eines Takts
const DAUER = { "2": 2, "4": 1, "8": 0.5, "r4": 1, "4.": 1.5 };
function teileVon(bar) { let t = 0; return bar.split(" ").map((x) => { const e = [t, DAUER[x], x[0] === "r"]; t += DAUER[x]; return e; }); }
const ueberDieMitte = (bar) => teileVon(bar).some(([on, d, rest]) => !rest && on < 2 && on + d > 2);
const pausenAuf = (bar) => teileVon(bar).filter(([, , rest]) => rest).map(([on]) => on);
const zweiViertelpausen = (bar) => { const p = pausenAuf(bar); return (p.includes(0) && p.includes(1)) || (p.includes(2) && p.includes(3)); };
const einTon = (bar) => teileVon(bar).filter(([, , rest]) => !rest).length <= 1;
const erlaubtNach = (no, bar) => !ueberDieMitte(bar) && (no === 3 || (!zweiViertelpausen(bar) && !einTon(bar)));

test("Entscheidungen Sandra vor AP 4: keine Halbe oder punktierte Viertel über die Taktmitte (3, 4); in Stufe 4 keine zwei Viertelpausen auf 1–2 bzw. 3–4, kein Takt mit nur einem Ton", () => {
  for (const no of [3, 4]) for (const it of vorrat(no)) {
    assert.ok(!ueberDieMitte(it.bar), `${it.bar}: über die Taktmitte`);
    // jede Note endet vor oder auf Schlag 3, wenn sie vor Schlag 3 beginnt
    for (const [on, d, rest] of teileVon(it.bar)) if (!rest && on < 2) assert.ok(on + d <= 2, it.bar);
  }
  for (const it of vorrat(4)) {
    assert.ok(!zweiViertelpausen(it.bar), `${it.bar}: zwei Viertelpausen`);
    assert.ok(it.toene >= 2, `${it.bar}: nur ein Ton`);
  }
  // die Filter greifen wirklich (Beispiele aus der Prüfung M2), und die Funktionen des Kerns rechnen dasselbe
  for (const bar of ["4 2 4", "8 8 2 4", "4 4. 8 4", "8 8 4. 8 r4"]) { assert.ok(ueberDieMitte(bar), bar); assert.equal(ueberMitte(bar), true, bar); }
  for (const bar of ["2 2", "4. 8 2", "2 4. 8", "4 4 2"]) { assert.ok(!ueberDieMitte(bar), bar); assert.equal(ueberMitte(bar), false, bar); }
  for (const bar of ["r4 r4 4 4", "4 4 r4 r4", "r4 r4 r4 4"]) { assert.ok(zweiViertelpausen(bar), bar); assert.equal(zweiPausen(bar), true, bar); }
  for (const bar of ["4 r4 r4 4", "r4 4 r4 4"]) { assert.ok(!zweiViertelpausen(bar), bar); assert.equal(zweiPausen(bar), false, bar); }
  for (const bar of ["4 2 4", "8 8 2 4", "r4 r4 4 4", "4 4 r4 r4", "r4 4 r4 r4", "2 r4 r4"]) assert.ok(!vorrat(4).some((it) => it.bar === bar), bar);
  // alle Takte, die die Filter durchlassen, sind gezählt: Stufe 3 25 von 29, Stufe 4 121 von 139 ohne Taktmitte, 100 nach Pausen und einem Ton
  assert.equal(ALLE_TAKTE[3].filter((b) => !ueberDieMitte(b)).length, 25);
  assert.equal(ALLE_TAKTE[4].filter((b) => !ueberDieMitte(b)).length, 121);
  assert.equal(ALLE_TAKTE[4].filter((b) => erlaubtNach(4, b)).length, 100);
  // „4 r4 r4 4“ (Pausen auf 2–3) bleibt: nur 1–2 und 3–4 sind ausgeschlossen
  assert.ok(vorrat(4).some((it) => it.bar === "4 r4 r4 4"));
});

test("Ablenker: je Rhythmus-Aufgabe zwei Takte mit gleich vielen Tönen und anderen Einsätzen (auch untereinander), aus dem Vorrat der Stufe", () => {
  for (const no of [3, 4]) for (const it of vorrat(no)) for (const seed of [1, 5, 99, 7, 23, 42, 1234, 31337]) {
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
    // Stufe 4: die drei Takte sind die Zeile der Aufgabe; Stufe 3: erst ab Schritt 2 (in Schritt 1 verrieten sie die
    // Zahl der Töne), vorher die leere Zeile
    if (no === 4) assert.equal(q.svg, taktWahlSvg(q.takte, { knapp: true }));
    else { assert.equal(q.svg, leereZeile()); assert.equal(q.steps[0].svg, undefined); assert.equal(q.steps[1].svg, taktWahlSvg(q.takte, { knapp: true })); }
  }
  // der richtige Takt steht über die Aufgaben auf jedem Platz
  const plaetze = new Set(many(lv(4), 200).map((q) => q.answer));
  assert.deepEqual([...plaetze].sort(), ["A", "B", "C"]);
});

// Entscheidung Sandra 07.12.2026 (Korrektur M4, Prüfung M4 Wissenschaft B1): fest „4 · 5 · 6 · 7“ – die Tonzahlen des
// Vorrats; die Reihe verrät nichts (dieselbe bei jeder Aufgabe)
test("tonZahlKnoepfe: die Tonzahlen des Vorrats aufsteigend; Stufe 3 fest „4 · 5 · 6 · 7“", () => {
  const zahlen = [...new Set(vorrat(3).map((it) => it.toene))].sort((a, b) => a - b);
  assert.deepEqual(zahlen, [4, 5, 6, 7], "Vorrat der Stufe 3: 4 bis 7 Töne");
  assert.deepEqual(tonZahlKnoepfe(vorrat(3)), ["4", "5", "6", "7"]);
  assert.deepEqual(tonZahlKnoepfe([{ toene: 3 }, { toene: 5 }]), ["3", "4", "5"]);
  assert.deepEqual(TONZAHL_KNOEPFE, ["4", "5", "6", "7"]);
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

test("Klang: Intervalle nacheinander aufwärts, Dreiklänge erst zusammen, dann nacheinander; Rhythmus auf h' mit Vorzähler 4 und Grundschlag", () => {
  assert.equal(H4, 71);
  assert.equal(midi(RHYTHMUS_TON), H4);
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
    for (const t of tones) assert.equal(midi(t.note), H4, "h'");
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
  // auch nach der Antwort klingt der Rhythmus auf h' (Entscheidung Sandra vor AP 4), in Stufe 3 und 4
  for (const no of [3, 4]) for (const q of many(lv(no), 60)) {
    const t = hearEvents(q, 0, { play: true }).filter((e) => !e.click);
    assert.equal(t.length, q.item.toene);
    for (const e of t) assert.equal(midi(e.note), H4, q.item.bar);
    for (const e of hearEvents(q, q.steps ? 1 : 0).filter((x) => !x.click)) assert.equal(midi(e.note), H4, q.item.bar);
  }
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
  assert.equal(find(7, (it) => it.key === "g3|C-E").prompt, "Welches Intervall hörst du?");
  assert.equal(find(7, (it) => it.key === "g3|C-E").steps[1].prompt, "Terz – klein oder groß?");
  assert.deepEqual(find(7, (it) => it.key === "g3|C-E").steps[1].choices, ["kleine Terz", "große Terz"]);
  assert.equal(find(7, (it) => it.key === "g3|C-E").steps[0].ok, "Richtig: eine Terz.");
  assert.equal(find(7, (it) => it.key === "g3|C-E").partial, "Klein oder groß stimmt, der Abstand nicht: Terz → große Terz.");
  const acht = find(8, () => true);
  assert.deepEqual(acht.choices, ["kleine Sekunde", "große Sekunde", "kleine Terz", "große Terz", "reine Quarte", "reine Quinte"]);
  assert.equal(acht.cols, 2);
  const cdur = find(9, (it) => it.key === "dreiklang|dur|C");
  assert.equal(cdur.display, "große Terz unten → Dur (C-Dur-Dreiklang)");
  assert.equal(cdur.prompt, "Hör auf die untere Terz: klein oder groß?");
  assert.equal(cdur.steps[0].ok, "Richtig: unten eine große Terz.");
  assert.equal(cdur.steps[1].prompt, "Große Terz unten – Dur oder Moll?");
  const cmoll = find(10, (it) => it.key === "dreiklang|moll|C");
  assert.equal(cmoll.reveal, "Richtig wäre: Moll. Unten liegt eine kleine Terz (c'–es', 3 Halbtöne): c-Moll-Dreiklang.");
  assert.equal(cmoll.prompt, "Dur oder Moll?");
  assert.deepEqual(cmoll.choices, ["Dur", "Moll"]);
  const b = find(3, (it) => it.bar === "4 8 8 2");
  const L3 = b.answer;
  assert.equal(b.display, `4 Töne → Rhythmus ${L3}: Viertel, zwei Achtel, Halbe`);
  assert.equal(b.reveal, `Richtig wäre: ${L3} – Viertel, zwei Achtel, Halbe. Einsätze auf 1, 2, 2 + und 3.`);
  assert.equal(b.prompt, "Wie viele Töne hörst du?");
  assert.equal(b.steps[0].ok, "Richtig: 4 Töne.");
  assert.equal(b.steps[0].bad, "Nicht ganz: Es waren 4 Töne.");
  assert.equal(b.steps[1].prompt, "4 Töne – welcher Rhythmus war es?");
  assert.equal(b.partial, "Das Bild stimmt, die Zahl nicht: Es waren 4 Töne.");
  assert.equal(find(4, (it) => it.bar === "4 8 8 2").display, `Rhythmus ${find(4, (it) => it.bar === "4 8 8 2").answer}: Viertel, zwei Achtel, Halbe`);
  assert.equal(find(4, (it) => it.bar === "4 8 8 2").prompt, "Welchen Rhythmus hörst du?");
  assert.equal(rhythmusName("4 8 8 2"), "Viertel, zwei Achtel, Halbe");
  assert.deepEqual([0, 1, 1.5, 2, 3.5].map(einsatzText), ["1", "2", "2 +", "3", "4 +"]);
  // Alt-Text der drei Takte
  const svg = taktWahlSvg([vorrat(3).find((x) => x.bar === "4 8 8 2"), vorrat(3)[0], vorrat(3)[1]]);
  assert.ok(svg.includes('aria-label="Drei Rhythmen zur Wahl"'));
  assert.ok(svg.includes('aria-label="Rhythmus A: Viertel, zwei Achtel, Halbe"'));
});

/* ---------- Zwei Denkschritte und alle Sätze der Rückmeldung (AP 4; PLAN Abschnitt 1 und 6) ---------- */

// Aufgabe zu Eintrag i: der erste Zug des Zufalls wählt den Eintrag (ohne notes gleichverteilt), danach fester Zufall
function frageZu(level, i, seed = 3) {
  const n = level.items.length, rest = seeded(seed); let c = 0;
  return level.question(null, { notes: undefined, round: [], rand: () => (c++ === 0 ? (i + 0.5) / n : rest()) });
}
function alleFragen(no, seeds = [3, 17]) {
  const out = [];
  for (const seed of seeds) vorrat(no).forEach((it, i) => { const q = frageZu(lv(no), i, seed); assert.equal(q.item, it, `Stufe ${no}: Eintrag ${i}`); out.push(q); });
  return out;
}
// Eigene Rechnung der Texte aus music.js (Namen, Halbtöne, Intervalle) bzw. aus der eigenen Schlagrechnung
const paar = (a, b) => `${helm(a)}–${helm(b)}`;
const halb = (a, b) => { const n = midi(b) - midi(a); return `${n} ${n === 1 ? "Halbton" : "Halbtöne"}`; };
const ivName = (a, b) => intervalName(a, b);
const grobName = (a, b) => INTERVAL_NAMES[intervalNumber(a, b) - 1];
const dreiklangName = (it) => (it.type === "Dur" ? `${gName(it.root)}-Dur-Dreiklang` : `${gName(it.root).toLowerCase()}-Moll-Dreiklang`);
const WORT = { "2": "Halbe", "4": "Viertel", "8 8": "zwei Achtel", "r4": "Viertelpause", "4. 8": "punktierte Viertel, Achtel" };
function rhythmusWorte(bar) {
  const t = bar.split(" "), out = [];
  for (let i = 0; i < t.length; i++) { const two = `${t[i]} ${t[i + 1]}`; if (two === "8 8" || two === "4. 8") { out.push(WORT[two]); i++; } else out.push(WORT[t[i]]); }
  return out.join(", ");
}
const silbe = (on) => (on % 1 === 0 ? String(on + 1) : `${Math.floor(on) + 1} +`);
const einsaetzeSatz = (bar) => {
  const xs = teileVon(bar).filter(([, , rest]) => !rest).map(([on]) => silbe(on));
  return xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} und ${xs.at(-1)}`;
};
const toene = (n) => `${n} ${n === 1 ? "Ton" : "Töne"}`;

test("zweischrittig genau die Stufen 3, 7, 9 (twoSteps); 7 bei Quarte und Quinte einschrittig; die übrigen ohne Schritte", () => {
  assert.deepEqual(L.filter((l) => l.twoSteps).map((l) => l.no), [3, 7, 9]);
  for (const l of L) for (const q of many(l, 150)) {
    if (![3, 7, 9].includes(l.no)) { assert.equal(q.steps, undefined, l.id); continue; }
    const single = l.no === 7 && ["r4", "r5"].includes(q.item.iv);
    assert.equal(q.steps.length, single ? 1 : 2, `${l.id} ${q.item.key}`);
    // die Antwort der Aufgabe ist die des letzten Schritts, ihre Knöpfe die des letzten Schritts
    assert.equal(q.answer, q.steps.at(-1).answer);
    assert.deepEqual(q.choices, q.steps.at(-1).choices);
    assert.equal(q.prompt, q.steps[0].prompt);
    for (const st of q.steps) { assert.ok(st.choices.includes(st.answer)); assert.equal(new Set(st.choices).size, st.choices.length); assert.ok(st.choices.length >= 2, `${l.id}: kein Schritt mit einem Knopf`); }
    // kein Teilerfolg ohne zweiten Schritt
    assert.equal(!!q.partial, q.steps.length === 2, l.id);
  }
});

test("Stufe 3: Töne zählen → Rhythmus; jeder Satz aus der eigenen Schlagrechnung; Knöpfe fest 4 · 5 · 6 · 7, A · B · C", () => {
  for (const q of alleFragen(3)) {
    const it = q.item, n = teileVon(it.bar).filter(([, , r]) => !r).length, L3 = q.answer, w = rhythmusWorte(it.bar);
    assert.equal(it.toene, n);
    const [s1, s2] = q.steps;
    assert.equal(s1.prompt, "Wie viele Töne hörst du?");
    // fest „4 · 5 · 6 · 7“ bei jeder Aufgabe (Entscheidung Sandra 07.12.2026, Korrektur M4)
    assert.deepEqual(s1.choices, ["4", "5", "6", "7"]);
    assert.ok(s1.choices.includes(String(n)));
    assert.equal(s1.answer, String(n));
    assert.equal(s1.ok, `Richtig: ${toene(n)}.`);
    assert.equal(s1.bad, `Nicht ganz: Es waren ${toene(n)}.`);
    assert.equal(s2.prompt, `${toene(n)} – welcher Rhythmus war es?`);
    assert.deepEqual(s2.choices, ["A", "B", "C"]);
    assert.equal(q.display, `${toene(n)} → Rhythmus ${L3}: ${w}`);
    assert.equal(q.reveal, `Richtig wäre: ${L3} – ${w}. Einsätze auf ${einsaetzeSatz(it.bar)}.`);
    assert.equal(q.partial, `Das Bild stimmt, die Zahl nicht: Es waren ${toene(n)}.`);
    // kein eigenes hear in den Schritten (C 6): „Nochmal anhören“ spielt in beiden Schritten den Takt
    for (const st of q.steps) assert.equal(st.hear, undefined);
    // Schritt 1 ohne Notenbild (leere Zeile), Schritt 2 die drei Takte mit Alt-Texten aus den Notenwerten
    assert.equal(q.svg, leereZeile());
    assert.equal(s2.svg, taktWahlSvg(q.takte, { knapp: true }));
    q.takte.forEach((t, i) => assert.ok(s2.svg.includes(`aria-label="Rhythmus ${"ABC"[i]}: ${rhythmusWorte(t.bar)}"`), t.bar));
  }
  // die richtige Zahl steht über die Aufgaben auf jedem der vier Plätze
  const plaetze = new Set(many(lv(3), 400, { rand: seeded(5) }).map((q) => q.steps[0].choices.indexOf(q.steps[0].answer)));
  assert.deepEqual([...plaetze].sort(), [0, 1, 2, 3]);
});

test("Stufe 4: einschrittig, A · B · C; Auflösung aus der eigenen Schlagrechnung", () => {
  for (const q of alleFragen(4)) {
    const w = rhythmusWorte(q.item.bar);
    assert.equal(q.prompt, "Welchen Rhythmus hörst du?");
    assert.deepEqual(q.choices, ["A", "B", "C"]);
    assert.equal(q.display, `Rhythmus ${q.answer}: ${w}`);
    assert.equal(q.reveal, `Richtig wäre: ${q.answer} – ${w}. Einsätze auf ${einsaetzeSatz(q.item.bar)}.`);
    assert.equal(q.svg, taktWahlSvg(q.takte, { knapp: true }));
    assert.ok(q.svg.includes('aria-label="Drei Rhythmen zur Wahl"'));
  }
});

test("Stufe 7: Abstand → klein oder groß; Quarte und Quinte einschrittig mit „reine …“; jeder Satz aus music.js", () => {
  for (const q of alleFragen(7)) {
    const { low, high } = q.item, g = grobName(low, high), name = ivName(low, high), weg = `${paar(low, high)}, ${halb(low, high)}`;
    const s1 = q.steps[0];
    assert.equal(s1.prompt, "Welches Intervall hörst du?");
    assert.deepEqual(s1.choices, ["Sekunde", "Terz", "Quarte", "Quinte"]);
    assert.equal(s1.answer, g);
    for (const st of q.steps) assert.equal(st.hear, undefined, "kein eigenes hear (C 6)");
    if (g === "Quarte" || g === "Quinte") {
      assert.equal(q.steps.length, 1);
      assert.equal(name, `reine ${g}`);
      assert.equal(q.display, `${g} → ${name} (${weg})`);
      assert.equal(q.reveal, `Richtig wäre: ${g} (${paar(low, high)}, ${name}, ${halb(low, high)}).`);
      continue;
    }
    const [, s2] = q.steps;
    assert.equal(s1.ok, `Richtig: eine ${g}.`);
    assert.equal(s1.bad, `Nicht ganz: Es war eine ${g}.`);
    assert.equal(s2.prompt, `${g} – klein oder groß?`);
    assert.deepEqual(s2.choices, [`kleine ${g}`, `große ${g}`]);
    assert.equal(s2.answer, name);
    assert.equal(q.display, `${g} → ${name} (${weg})`);
    assert.equal(q.reveal, `Richtig wäre: ${name} (${weg}).`);
    assert.equal(q.partial, `Klein oder groß stimmt, der Abstand nicht: ${g} → ${name}.`);
  }
});

test("Stufe 9: untere Terz → Dur oder Moll; Schritt 1 klingt nur Grundton und Terz, Schritt 2 der Dreiklang; jeder Satz aus music.js", () => {
  for (const q of alleFragen(9)) {
    const it = q.item, [g, t, f] = it.notes, terz = midi(t) - midi(g) === 4 ? "große" : "kleine", typ = terz === "große" ? "Dur" : "Moll";
    assert.equal(ivName(g, t), `${terz} Terz`);
    assert.equal(it.type, typ);
    const [s1, s2] = q.steps;
    assert.equal(s1.prompt, "Hör auf die untere Terz: klein oder groß?");
    assert.deepEqual(s1.choices, ["kleine Terz", "große Terz"]);
    assert.equal(s1.answer, `${terz} Terz`);
    assert.equal(s1.ok, `Richtig: unten eine ${terz} Terz.`);
    assert.equal(s1.bad, `Nicht ganz: Unten liegt eine ${terz} Terz.`);
    assert.equal(s2.prompt, `${terz[0].toUpperCase()}${terz.slice(1)} Terz unten – Dur oder Moll?`);
    assert.deepEqual(s2.choices, ["Dur", "Moll"]);
    assert.equal(s2.answer, typ);
    assert.equal(q.display, `${terz} Terz unten → ${typ} (${dreiklangName(it)})`);
    assert.equal(q.reveal, `Richtig wäre: ${typ}. Unten liegt eine ${terz} Terz (${paar(g, t)}, ${halb(g, t)}): ${dreiklangName(it)}.`);
    assert.equal(q.partial, `Dur oder Moll stimmt, die Terz nicht: ${terz} Terz unten → ${typ}.`);
    // Klang: Schritt 1 nur Grundton und Terz, nacheinander, dann zusammen (PLAN Abschnitt 1; Prüfung M3: vorher erst
    // zusammen, dann nacheinander), Schritt 2 der ganze Dreiklang
    const e1 = hearEvents(q, 0), e2 = hearEvents(q, 1), gap = HEAR_GAP / 1000;
    assert.deepEqual([...new Set(e1.map((e) => midi(e.note)))].sort((a, b) => a - b), [midi(g), midi(t)], it.key);
    assert.ok(!e1.some((e) => midi(e.note) === midi(f)), `${it.key}: keine Quinte in Schritt 1`);
    assert.equal(s1.hearMode, "sequence-together");
    assert.deepEqual(e1.map((e) => [Math.round(e.at * 1000), midi(e.note)]),
      [[0, midi(g)], [Math.round(gap * 1000), midi(t)], [Math.round(2 * gap * 1000), midi(g)], [Math.round(2 * gap * 1000), midi(t)]],
      `${it.key}: Grundton, Terz im Abstand HEAR_GAP, ein Abstand danach zusammen`);
    assert.deepEqual([...new Set(e2.map((e) => midi(e.note)))].sort((a, b) => a - b), it.notes.map(midi));
    assert.deepEqual(e2.filter((e) => e.at === 0).map((e) => midi(e.note)), it.notes.map(midi));
    // eigener Klang je Schritt (q.steps[i].hear, Festlegung des Plans), Schritt 2 wieder der Dreiklang
    assert.deepEqual(s1.hear, [g, t]);
    assert.deepEqual(s2.hear, it.notes);
    assert.equal(s2.hearMode, "both");
    // die Engine spielt beim Wechsel zu Schritt 2 von selbst (Klang des Schritts anders)
    assert.equal(hearChanged(q, 0, 1), true);
    // nach der Antwort klingt der Dreiklang zusammen
    assert.deepEqual(hearEvents(q, 1, { play: true }).map((e) => midi(e.note)), it.notes.map(midi));
  }
  // Stufe 10 einschrittig, Auflösung wie 9
  for (const q of alleFragen(10)) {
    const it = q.item, [g, t] = it.notes, terz = midi(t) - midi(g) === 4 ? "große" : "kleine";
    assert.equal(q.prompt, "Dur oder Moll?");
    assert.deepEqual(q.choices, ["Dur", "Moll"]);
    assert.equal(q.display, `${terz} Terz unten → ${it.type} (${dreiklangName(it)})`);
    assert.equal(q.reveal, `Richtig wäre: ${it.type}. Unten liegt eine ${terz} Terz (${paar(g, t)}, ${halb(g, t)}): ${dreiklangName(it)}.`);
  }
});

test("Stufen 1, 2, 5, 6, 8: jeder Satz aus music.js", () => {
  for (const no of [1, 2]) for (const q of alleFragen(no)) {
    const { low, high } = q.item, name = midi(high) - midi(low) === 1 ? "Halbtonschritt" : "Ganztonschritt", weg = `${paar(low, high)}, ${halb(low, high)}`;
    assert.equal(q.prompt, "Ganztonschritt oder Halbtonschritt?");
    assert.deepEqual(q.choices, ["Ganztonschritt", "Halbtonschritt"]);
    assert.equal(q.display, `${name} (${weg})`);
    assert.equal(q.reveal, `Richtig wäre: ${name} (${weg}).`);
  }
  for (const no of [5, 6]) for (const q of alleFragen(no)) {
    const { low, high } = q.item, g = grobName(low, high), name = ivName(low, high);
    assert.equal(q.prompt, "Welches Intervall hörst du?");
    assert.deepEqual(q.choices, ["Sekunde", "Terz", "Quarte", "Quinte"]);
    assert.equal(q.display, `${g} (${paar(low, high)}, ${name})`);
    assert.equal(q.reveal, `Richtig wäre: ${g} (${paar(low, high)}, ${name}, ${halb(low, high)}).`);
  }
  for (const q of alleFragen(8)) {
    const { low, high } = q.item, name = ivName(low, high), weg = `${paar(low, high)}, ${halb(low, high)}`;
    assert.deepEqual(q.choices, ["kleine Sekunde", "große Sekunde", "kleine Terz", "große Terz", "reine Quarte", "reine Quinte"]);
    assert.equal(q.display, `${name} (${weg})`);
    assert.equal(q.reveal, `Richtig wäre: ${name} (${weg}).`);
  }
});

test("Knöpfe in fester Reihenfolge: in jeder Stufe und jedem Schritt unabhängig von der Aufgabe (Zahlen aufsteigend)", () => {
  for (const l of L) {
    const sets = new Map();
    for (const q of many(l, 300)) for (const [i, st] of (q.steps || [q]).entries()) {
      // Ordnung der Knöpfe: Text je Schritt; bei Stufe 7, Schritt 2 je Abstand; bei Stufe 3, Schritt 1 aufsteigende Zahlen
      if (l.no === 3 && i === 0) { const k = st.choices.map(Number); assert.deepEqual(k, k.slice().sort((a, b) => a - b)); continue; }
      const key = `${i}|${l.no === 7 && i === 1 ? q.steps[0].answer : ""}|${q.steps ? q.steps.length : 1}`;
      if (!sets.has(key)) sets.set(key, st.choices.join("·"));
      assert.equal(st.choices.join("·"), sets.get(key), `${l.id}, Schritt ${i + 1}`);
    }
  }
});

test("drei Takte zur Wahl in der Aufgabe beschnitten (knapp): Tinte und alle Linien, Balken und Hälse jedes Takts liegen in der Zeile", () => {
  // gemessene Tinte (Violinschlüssel) mit mindestens 2 Einheiten Rand
  assert.ok(KNAPP_OBEN <= TAKT_TINTE.oben - 2 && KNAPP_OBEN + KNAPP_H >= TAKT_TINTE.unten + 2);
  const zahlen = (svg, re) => [...svg.matchAll(re)].map((m) => +m[1]);
  for (const it of [...vorrat(3), ...vorrat(4)]) {
    const one = taktWahlSvg([it, it, it], { knapp: true }).split("<svg x=")[1];
    const ys = [...zahlen(one, / y[12]?="([\d.]+)"/g)].filter((y, i) => i > 0); // ohne das y der Zeile selbst
    const rects = [...one.matchAll(/<rect[^>]* y="([\d.]+)"[^>]* height="([\d.]+)"/g)].map((m) => [+m[1], +m[1] + +m[2]]);
    for (const y of ys) assert.ok(y >= KNAPP_OBEN && y <= KNAPP_OBEN + KNAPP_H, `${it.bar}: y ${y}`);
    for (const [a, b] of rects) assert.ok(a >= KNAPP_OBEN && b <= KNAPP_OBEN + KNAPP_H, `${it.bar}: rect ${a}–${b}`);
  }
  const k = taktWahlSvg(vorrat(4).slice(0, 3), { knapp: true });
  assert.ok(k.startsWith(`<svg viewBox="0 0 320 ${3 * KNAPP_H}" role="group" aria-label="Drei Rhythmen zur Wahl" class="hr-schritt-wahl">`));
  assert.equal((k.match(new RegExp(`viewBox="0 ${KNAPP_OBEN} 320 ${KNAPP_H}"`, "g")) || []).length, 3);
  // CSS „Hören: Schritte“: Höhe der drei Takte begrenzt (gemessen bei 320/420 × 640, Antwortknöpfe über dem Menü)
  const schritte = abschnitte(css).find(([t]) => t === "Hören: Schritte")[1];
  assert.match(schritte, /svg\.hr-schritt-wahl \{ max-height: 210px; max-height: max\(210px, calc\(100vh - 430px\)\);/);
  // ohne knapp wie in AP 3 (Zeilen 122 hoch, für die Vorführung)
  const v = taktWahlSvg(vorrat(4).slice(0, 3));
  assert.ok(v.startsWith('<svg viewBox="0 0 320 366" role="group" aria-label="Drei Rhythmen zur Wahl">'));
  assert.equal((v.match(/viewBox="0 0 320 122"/g) || []).length, 3);
  // Buchstabe je Zeile an derselben Stelle zur Notenzeile
  assert.deepEqual(zahlen(k, /class="hr-schritt-abc" x="9" y="([\d.]+)"/g), [0, 1, 2].map((i) => i * KNAPP_H + 62 - KNAPP_OBEN));
});

test("Hilfen: Stufe 1 mit Klaviatur und Tabelle, die übrigen nur Tabelle; Klaviatur vor der Antwort ohne Marken, danach mit den Tönen der Aufgabe", () => {
  assert.deepEqual(L.map((l) => l.helps || null), [["klaviatur", "tabelle"], null, ["tabelle"], null, ["tabelle"], null, ["tabelle"], null, ["tabelle"], null]);
  const l1 = lv(1);
  for (const q of alleFragen(1)) {
    const html = helpsHtml(l1, q, {});
    assert.ok(html.includes('class="help-keys"'), q.item.key);
    // vor der Antwort: Klaviatur ohne Marken (helpKeysHtml(q, false)), keine Taste markiert
    assert.ok(html.includes(helpKeysHtml(q, false)), q.item.key);
    assert.ok(!/key mark"/.test(html), `${q.item.key}: keine Marke vor der Antwort`);
    // nach der Antwort ersetzt die Engine die Klaviatur: Marken genau auf den zwei Tönen der Aufgabe
    const nach = helpKeysHtml(q, true);
    const marks = [...nach.matchAll(/key mark" data-midi="(\d+)"/g)].map((m) => +m[1]).sort((a, b) => a - b);
    assert.deepEqual(marks, [midi(q.item.low), midi(q.item.high)], q.item.key);
  }
  // die anderen Stufen mit Hilfen zeigen keine Klaviatur
  for (const no of [3, 5, 7, 9]) assert.ok(!helpsHtml(lv(no), lv(no).question(null, { notes: {} }), {}).includes('class="help-keys"'), `Stufe ${no}`);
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
    ...[2, 3, 4, 5, 6, 7].map((n) => `Rhythmus mit ${n} Tönen (gehört)`),
    ...IV_KEYS.map((k) => `${IV[k].name} (gehört)`), "Dur-Dreiklang (gehört)", "Moll-Dreiklang (gehört)",
  ].sort());
  const byNo = (no) => [...new Set(vorrat(no).map((it) => statOf(no, it)))].sort();
  assert.deepEqual(byNo(1), byNo(2)); assert.deepEqual(byNo(5), byNo(6)); assert.deepEqual(byNo(7), byNo(8)); assert.deepEqual(byNo(9), byNo(10));
  // Stufe 4 hat die Gruppen der Stufe 3 und dazu 2 und 3 Töne (kein Takt mit einem Ton mehr, Entscheidung Sandra)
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

// geändert (Welle Hören 2, AP 5a): „aus einem anderen Paket“ → „aus einer Stufe ohne hear“ – „Hören 2“ (selbst
// Hörstufen) verweist auf hoeren-2, -6, -8 (PLAN Welle „Hören 2“, Abschnitt 7; Zusage Z11: keine Stufe ohne hear hat
// eine Kante auf eine Hörstufe); dazu: jede Stufe, die auf „Hören“ zeigt, ist eine Hörstufe
test("Voraussetzungen wie Abschnitt 7; keine Kante aus einer Stufe ohne hear zeigt auf „Hören“", () => {
  // geändert (Welle 16): Hören 1, 2 → schritte-3 (alt tonleitern-3)
  assert.deepEqual(L.map((l) => needsOf(PACKS, l.id)), [
    ["schritte-3"], ["schritte-3"], ["notenwerte-5"], ["notenwerte-5", "notenwerte-7"], ["hoeren-2", "intervall-2"], ["hoeren-2", "intervall-2"],
    ["hoeren-6", "intervall-4"], ["hoeren-6", "intervall-4"], ["hoeren-8", "dreiklang-2"], ["hoeren-8", "dreiklang-2"],
  ]);
  assert.deepEqual(L.map((l) => l.stepNeeds || null), [null, null, [[], ["notenwerte-5"]], null, null, null,
    [["hoeren-6"], ["intervall-4"]], null, [["hoeren-8"], ["dreiklang-2"]], null]);
  assert.deepEqual(L.filter((l) => l.guess).map((l) => l.no), [1, 2, 10]);
  assert.deepEqual(L.filter((l) => l.skill).map((l) => [l.no, l.skill]), [[2, "Ganz- und Halbtonschritt hören"], [6, "Intervalle bis zur Quinte hören"], [8, "Groß, klein und rein hören"]]);
  for (const p of PACKS.filter((x) => x !== hoeren)) for (const l of p.levels) {
    const t = [...needsOf(PACKS, l.id), ...(l.stepNeeds || []).flat(), ...[0, 1].flatMap((i) => stepNeedsOf(l, null, i) || [])];
    assert.ok(l.hear === true || !t.some((id) => id.startsWith("hoeren-")), `${l.id} → Hören`);
  }
  // Ziele ohne Hilfen
  for (const l of L) for (const id of needsOf(PACKS, l.id)) assert.ok(inBox(PACKS.flatMap((p) => p.levels).find((x) => x.id === id)), `${l.id} → ${id}`);
});

// Korrektur M4 (Lehrkraft B1): Hat ein Rhythmus-Vorrat punktierte Noten, verweist die Stufe auf eine Stufe aus
// „Notenwerte“, deren Aufgaben Punktierungen üben (Notenwerte 5 hat keine punktierte Note)
test("Rhythmus-Stufen mit punktierten Noten verweisen auf eine Stufe, die Punktierungen übt", () => {
  const nwLevels = PACKS.find((p) => p.id === "notenwerte").levels;
  const uebtPunkt = (id) => { const l = nwLevels.find((x) => x.id === id); return !!l && (l.items || []).some((it) => it.dot === true || (it.el && it.el.dot === true)); };
  assert.equal(uebtPunkt("notenwerte-5"), false, "Notenwerte 5 ohne Punktierung");
  let geprueft = 0;
  for (const no of [3, 4]) {
    const punkt = vorrat(no).some((it) => parseBar(it.bar).some((e) => e.dot));
    if (!punkt) continue;
    geprueft++;
    assert.ok(needsOf(PACKS, lv(no).id).some(uebtPunkt), `hoeren-${no}: Grundlage für Punktierungen`);
  }
  assert.ok(geprueft >= 1, "Stufe 4 hat punktierte Noten");
});

// Korrektur M4 (Jugendliche B3): ein Tonpaar mit Strich („e–f“) bricht nicht um – nach dem Strich zwischen zwei
// Buchstaben steht der Wortverbinder U+2060 (Hinweis der Startkarte und Text der Hilfen, per textContent gesetzt)
test("Hinweise und Hilfetexte: kein Umbruch mitten in einem Tonpaar „x–y“ (Wortverbinder nach dem Strich)", () => {
  let paare = 0;
  for (const l of L) for (const t of [l.hint, l.helpText].filter((x) => typeof x === "string")) {
    assert.doesNotMatch(t, /[A-Za-z']–(?!\u2060)[A-Za-z]/, `${l.id}: ${t}`);
    paare += (t.match(/[A-Za-z']–\u2060[A-Za-z]/g) || []).length;
  }
  assert.ok(paare >= 2, "Stufe 1: e–f und f–g");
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

// Korrektur M4 (Jugendliche C5): Abspielknöpfe der Lerntafeln mindestens 44 × 44 px
test("CSS: Abspielknöpfe der Lerntafeln „Hören“ mindestens 44 px hoch und breit", () => {
  const body = abschnitte(css).find(([x]) => x === "Hören: Vorführung")[1].replace(/\/\*[\s\S]*?\*\//g, "");
  const m = body.match(/\.hr-demo-tafel \[data-play\] \{([^}]*)\}/);
  assert.ok(m, "Regel .hr-demo-tafel [data-play]");
  for (const p of ["min-height", "min-width"]) {
    const v = m[1].match(new RegExp(`${p}:\\s*(\\d+)px`));
    assert.ok(v && +v[1] >= 44, `${p}: ${v && v[1]}`);
  }
});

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

test("Lerntafeln im Reiter „Hören“ (ohne Schlüsselwahl), „Theorie lernen“ führt für alle 10 Stufen dorthin", async () => {
  const { LEARN_TABS, learnTabOf, tabHasClef } = await import("../../src/views/learn.js");
  // geändert (Welle Hören 2, AP 5a): „Hören“ ist der vorletzte Reiter, danach „Hören 2“ (bis AP 5a der letzte)
  assert.deepEqual(LEARN_TABS.slice(-2), [{ id: "hoeren", label: "Hören" }, { id: "klang", label: "Hören 2" }]);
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

// Längster Link der Seite „Für Lehrkräfte“ mit allen Paketen (alle abweichend, MuG, vz): gemessen (PLAN Abschnitt 9,
// Welle 16, C3): mit sieben Paketen 159 Zeichen, QR-Code Version 9 (gemessen 12.12.2026; geändert (Welle 16): bis
// Welle 15 mit sechs Paketen 148 Zeichen, Version 8)
// geändert (Welle Kadenz, AP 6): mit acht Paketen 168 Zeichen (159 + „,kadenz:8“), QR-Code weiter Version 9 (gemessen
// 16.12.2026 mit linkFor/qrHtml in Node; Jahrgang 5, MuG, vz 2)
// geändert (Welle Hören 2, AP 5a): mit neun Paketen 176 Zeichen (168 + „,klang:8“), QR-Code weiter Version 9 (gemessen
// 21.12.2026 mit linkFor/qrHtml in Node; Jahrgang 5, MuG, vz 2; PLAN Welle „Hören 2“, Abschnitt 15)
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
  assert.equal(max.len, 176, max.link);
  assert.equal(max.version, 9);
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

/* ---------- Welle Liedanfänge, AP 4: Block „Merkhilfe: Liedanfänge“ in den Hilfen, Tafel im Reiter ---------- */
import { hilfeHtml as hilfeHtmlL } from "../../src/packs/hoeren-hilfen.js";
import { liedBlock as liedBlockL, LIED_STUFEN as LIED_STUFEN_L, TEXTE as LIED_TEXTE } from "../../src/packs/hoeren-lieder.js";
import { fuegeHinzu as liedDazuL } from "../../src/lieder.js";

test("Welle Liedanfänge, AP 4: Hilfen von 5 und 7 = Tabelle + Block (mit den eigenen Beispielen aus ctx.state); 1, 3, 9 unverändert; Stufen ohne Hilfen ohne Block", () => {
  assert.deepEqual([...LIED_STUFEN_L], [5, 7]);
  const st = fresh();
  assert.equal(liedDazuL(st, "4-auf", "Mein Terzlied").ok, true);
  assert.equal(liedDazuL(st, "2-auf", "<b>fett</b>").ok, true);
  for (const l of hoeren.levels) {
    if (!l.helps) { assert.equal(l.helpTable, undefined, l.id); continue; }
    let prev = null;
    for (let i = 0; i < 60; i++) {
      const q = l.question(prev); prev = q;
      const ohne = l.helpTable({ q }), mit = l.helpTable({ q, state: st });
      if (LIED_STUFEN_L.includes(l.no)) {
        assert.equal(ohne, hilfeHtmlL(l.no, q.item) + liedBlockL(l.no, q.item), l.id);
        assert.equal(mit, hilfeHtmlL(l.no, q.item) + liedBlockL(l.no, q.item, st), l.id);
        assert.ok(mit.startsWith(hilfeHtmlL(l.no, q.item)), "das neue HTML beginnt mit dem alten");
        assert.ok(mit.includes(LIED_TEXTE.blockTitel));
        assert.ok(mit.includes("Mein Terzlied"), `${l.id}: eigenes Beispiel im Block`);
        assert.ok(!mit.includes("<b>fett</b>") && mit.includes("&lt;b&gt;fett&lt;/b&gt;"), "maskiert");
        assert.ok(!ohne.includes("Mein Terzlied"));
        // über die Engine (wie die Übungsansicht: helpsHtml mit { state })
        assert.ok(helpsHtml(l, q, { state: st }).includes("Mein Terzlied"));
      } else {
        assert.equal(ohne, hilfeHtmlL(l.no, q.item), l.id);
        assert.equal(mit, hilfeHtmlL(l.no, q.item), l.id);
        assert.ok(!mit.includes("lied-block"));
      }
    }
  }
  // Stufen mit Hilfen: genau 1, 3, 5, 7, 9; ohne: 2, 4, 6, 8, 10
  assert.deepEqual(hoeren.levels.filter((l) => l.helps).map((l) => l.no), [1, 3, 5, 7, 9]);
});

test("Welle Liedanfänge, AP 4: hoeren.learn trägt „Liedanfänge als Merkhilfe“ an vierter Stelle, ohne Schlüssel und ohne mount", () => {
  assert.equal(hoeren.learn.length, 8);
  const t = hoeren.learn[3];
  assert.equal(t.title, LIED_TEXTE.titel);
  assert.equal(t.clef, undefined);
  assert.equal(t.mount, undefined);
  assert.equal(t.tab, undefined);
  // kein anderes Paket hat die Tafel
  for (const p of PACKS) if (p.id !== "hoeren") assert.ok(!(p.learn || []).some((c) => c.title === LIED_TEXTE.titel), p.id);
});
