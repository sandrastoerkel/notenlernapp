// Vorführungen und Lerntafeln des Pakets „Hören 2“ (Welle „Hören 2“, AP 3b; PLAN Welle „Hören 2“, Abschnitte 4 und 10).
// Rein (in node testbar), src/demo.js zeigt die Bilder unverändert (Format dort). klang.js setzt level.demo
// aus VORFUEHRUNGEN und learn: boards() (AP 4); das Paket steht seit AP 5a in PACKS.
// Jede Vorführung liest nur den Eintrag des Vorrats (q.item aus klang-kern.vorrat), nie den Spielstand. Alles, was ein
// Bild zeigt, sagt oder spielt, wird aus music.js und den Kernen gerechnet: Töne und Lagen aus dem Eintrag
// (klang-kern), Symbole über symbol/akkordSymbol, Intervallnamen aus hoeren-kern (IV), Stufen und Halbtöne aus music.js.
// Vorführungen (Titel nur hier und im PLAN; die App zeigt Vorführungen ohne Titel):
//   3 „So hörst du ein Intervall im Zusammenklang“ (intervallDemo): Gerüst und Bausteine wie hoeren-demo.intervallDemo
//     (Zeile mit Stufen aus intervalle.demoStaffSvg, Klaviatur demoKeysSvg, COUNT_RULE), nur gelesen;
//   5 „So löst sich der Dominantseptakkord auf“ (aufloesungDemo); 7 „So hörst du die Kadenz“ (kadenzDemo).
// Klang: jedes Bild mit Tönen klingt über die Planung (planned bzw. beats, demo.timedFrame): „Abspielen“ wartet, bis der
// Klang zu Ende ist (demo.frameMs), wie in „Hören“. Ein Bild spielt höchstens einen Zusammenklang (demo.js).
// Notensatz nur über src/chord.js (chordSvg, symbolSvg, chordRowSvg mit KADENZ_X, KADENZ_W) bzw. die Zeilen aus
// „Intervalle“; Ringe sitzen auf den Köpfen (x über kopfX aus „Dreiklänge“, y über staffPos), nie an festen Zahlen.
// Bühne: nur .demo-staff, .demo-keys (order im Abschnitt „Vorführung“) und der Satz zum Zählen .kl-demo-regel (order
// im Abschnitt „Hören 2: Vorführung“; unter 600 px ist die Bühne display: contents, LESSONS). Markierungen tragen die
// Klasse ihres Schritts (kl-demo-t1 violett, kl-demo-t2 grün, kl-demo-t0 ohne Schritt; gefärbte Akkorde über
// kl-demo-s1/-s2). Lerntafeln tragen data-kl-board, nie das Attribut der Intervall-Tafel (PLAN Abschnitt 4, Planprüfung
// C4). Texte: Entwurf (PLAN Abschnitt 10 und „Umgesetzt AP 3b“), nach Sandras Rückkehr prüfen.
import { midi, helm, staffPos, ROMAN, intervalNumber, intervalSemitones, intervalQuality } from "../music.js";
import { staffSvg, BOTTOM, S } from "../staff.js";
import { chordSvg, symbolSvg, chordRowSvg, KADENZ_X, KADENZ_W } from "../chord.js";
import { demoHtml, mountDemo, COUNT_RULE } from "../demo.js";
import { demoStaffSvg, demoKeysSvg } from "./intervalle.js";
import { kopfX } from "./dreiklang-demo.js";
import { symbol } from "./dreiklang-kern.js";
import { akkordSymbol, FORMEL_STRICH } from "./kadenz-kern.js";
import { CLEF, IV, LEER_LABEL, paarText, halbtoeneText } from "./hoeren-kern.js";
import { stufenNoten, hoeheOf, HEAR_BEATS, BEISPIEL_TERZ } from "./hoeren-demo.js";
import { SCHRITTE, RICHTUNG, STIMMEN, vorrat } from "./klang-kern.js";
import { hilfeHtml, akkordBtn, HILFE_TEXT, BEISPIEL_C_DUR } from "./klang-hilfen.js";
import { ariaOf, PLAY } from "./hoeren-hilfen.js";
import { kadenzSchema } from "./kadenz-hilfen.js";

const r2 = (v) => Math.round(v * 100) / 100;
const yOf = (n) => r2(BOTTOM - staffPos(n, CLEF) * (S / 2));
const staffBox = (svg) => `<div class="demo-staff">${svg}</div>`;
const chips = (a, b) => [{ step: 1, text: a }, { step: 2, text: b }];
// Langes Wort mit weichem Trennzeichen in der Anzeige (Regel CLAUDE.md, LESSONS)
const D7_WORT = "Dominant\u00adseptakkord";
// „IV.\u00a0Stufe“ mit geschütztem Leerzeichen wie in „Kadenz“ und den Hilfen
const stufeText = (deg) => `${ROMAN[deg - 1]}.\u00a0Stufe`;

/* ---------- Klang der Bilder (über die Planung, demo.timedFrame) ---------- */

// Töne nacheinander im Abstand wie vor der Antwort in „Hören“ (HEAR_BEATS), ein Ton allein ebenso
const nacheinander = (notes) => ({ tones: notes.slice(), beats: notes.map(() => HEAR_BEATS) });
// Zusammenklang (je Ton TONE_VOL / √n, CHORD_RING lang, wie hearMode "together")
const zusammen = (notes) => ({ tones: notes.slice(), together: true, planned: true });

/* ---------- 3. „So hörst du ein Intervall im Zusammenklang“ (Stufe 3): Abstand → groß oder klein ---------- */

// Zeile mit nur dem tieferen Ton: die Zeile aus „Intervalle“ (demoStaffSvg ohne Stufen) ohne die zweite Note – gleiche
// Lage, gleiche Höhe wie die Bilder danach
export function tieferAllein(low, high) {
  const svg = demoStaffSvg(low, high, CLEF, 0, false);
  const notes = [...svg.matchAll(/<g class="note [^"]*">[\s\S]*?<\/g>/g)];
  if (notes.length !== 2) throw new Error("demoStaffSvg: zwei Noten erwartet");
  return svg.slice(0, notes[1].index) + svg.slice(notes[1].index + notes[1][0].length);
}
// Bilder: Frage (beide Töne zusammen, leere Zeile) → violett der tiefere Ton allein (Note erscheint) → violett der
// höhere Ton allein, Stufen gezählt → grün die Halbtöne an der Klaviatur (Starttaste, COUNT_RULE) → Ergebnis (beide
// zusammen). item: { low, high, iv } aus dem Vorrat der Stufen 1–4.
export function intervallDemo(item) {
  const { low, high } = item, num = intervalNumber(low, high), semi = intervalSemitones(low, high), t = IV[item.iv];
  const h = hoeheOf(demoStaffSvg(low, high, CLEF, num, true));
  const leer = staffSvg(CLEF, "", { height: h }).replace('aria-label="Notenzeile"', `aria-label="${LEER_LABEL}"`);
  const zeile = (k) => staffBox(demoStaffSvg(low, high, CLEF, k, k > 0));
  const frames = [
    { step: 0, text: "Hör zu: zwei Töne zusammen.", ...zusammen([low, high]), body: staffBox(leer) },
    { step: 1, text: `Der tiefere Ton allein: ${helm(low)}.`, ...nacheinander([low]), body: staffBox(tieferAllein(low, high)) },
    { step: 1, text: `${stufenNoten(low, high).map(helm).join(" – ")}: ${num} Stufen, eine ${t.grob}`, ...nacheinander([high]), body: zeile(num) },
    { step: 2, text: `${halbtoeneText(semi)}: ${t.name}`, ...nacheinander([low, high]),
      body: zeile(num) + demoKeysSvg(low, high, semi, true) + `<p class="small kl-demo-regel">${COUNT_RULE}</p>` },
    { step: 3, ...zusammen([low, high]), result: { title: `${t.name} (${paarText(low, high)})`, chips: chips(t.grob, intervalQuality(low, high)) },
      body: zeile(num) + demoKeysSvg(low, high, semi, false).replace('class="demo-keys dim"', 'class="demo-keys"') },
  ];
  return { steps: SCHRITTE.intervall.slice(), frames };
}

/* ---------- 5. „So löst sich der Dominantseptakkord auf“ (Stufe 5): Richtung → Stimme ---------- */

// Ring um den Kopf des Tons n (dasselbe Objekt wie in notes) in der Säule an x; step 0, 1 oder 2
export const ring = (notes, n, x, step) => `<ellipse class="kl-demo-ring kl-demo-t${step}" data-ton="${helm(n)}" cx="${kopfX(notes, CLEF, n, x)}" cy="${yOf(n)}" rx="14" ry="10"/>`;
// Zeile in der Breite der Zeile nach der Antwort (KADENZ_W, mit Vorzeichnung der Tonart), alle Bilder gleich groß
const breit = (sig, inner) => staffBox(staffSvg(CLEF, inner, { keySig: sig, width: KADENZ_W }));
// Teile der Auflösung aus dem Eintrag: Leitton = Terz des Dominantseptakkords (d7[1]) zum Grundton der Tonika
// (tonika[0]), Septime (d7[3]) zur Terz der Tonika (tonika[1]) – wie klang-kern.aufloesungVon, dieselben Objekte
export function teileOf(item) {
  const { d7, tonika } = item;
  return {
    d7, tonika, d7Symbol: symbol(d7[0]), tonikaSymbol: akkordSymbol(tonika[0], "dur"),
    leitton: { von: d7[1], nach: tonika[0] }, septime: { von: d7[3], nach: tonika[1] },
  };
}
const stimmeIndex = (item) => STIMMEN.findIndex((s) => s.toLowerCase() === item.stimme);
// Bilder (Abschnitt 4): Dominantseptakkord mit Symbol → Ring um die Terz (Leitton) → Ring um die Septime, beide klingen
// zusammen (verminderte Quinte) → violett: Tonika erscheint, Leitton und Ziel nacheinander → violett: Septime und Ziel →
// grün: beide Zieltöne zusammen (große Terz) → Ergebnis mit der gehörten Stimme, die Tonika klingt. item: Eintrag der
// Stufen 5/6 ({ k, stimme, d7, tonika, von, nach }).
export function aufloesungDemo(item) {
  const a = teileOf(item), sig = item.k.sig, [x0, x1] = KADENZ_X, L = a.leitton, Se = a.septime;
  const nurD7 = chordRowSvg([{ notes: a.d7, symbol: a.d7Symbol }, null], CLEF, { keySig: sig, gap: "" });
  const beide = chordRowSvg([{ notes: a.d7, symbol: a.d7Symbol }, { notes: a.tonika, symbol: a.tonikaSymbol }], CLEF, { keySig: sig });
  const rv = (v, step) => ring(a.d7, v.von, x0, step) + ring(a.tonika, v.nach, x1, step);
  const i = stimmeIndex(item), v = i === 0 ? L : Se, richtung = RICHTUNG[i], stimme = STIMMEN[i];
  const ziel = i === 0 ? "zum Grundton der Tonika" : "zur Terz der Tonika";
  const frames = [
    { step: 0, text: `Der ${D7_WORT} von ${item.k.name}: ${a.d7.map(helm).join(" – ")}.`, ...zusammen(a.d7), body: breit(sig, nurD7) },
    { step: 0, text: `Die Terz ${helm(L.von)} ist der Leitton.`, ...nacheinander([L.von]), body: breit(sig, nurD7 + ring(a.d7, L.von, x0, 0)) },
    { step: 0, text: `${helm(Se.von)} ist die Septime. Zwischen Leitton und Septime liegt eine verminderte Quinte (6 Halbtöne).`,
      ...zusammen([L.von, Se.von]), body: breit(sig, nurD7 + ring(a.d7, L.von, x0, 0) + ring(a.d7, Se.von, x0, 0)) },
    { step: 1, text: `Der Leitton geht einen Halbton aufwärts: ${helm(L.von)} → ${helm(L.nach)}, Grundton der Tonika.`,
      ...nacheinander([L.von, L.nach]), body: breit(sig, beide + rv(L, 1)) },
    { step: 1, text: `Die Septime geht einen Halbton abwärts: ${helm(Se.von)} → ${helm(Se.nach)}, Terz der Tonika.`,
      ...nacheinander([Se.von, Se.nach]), body: breit(sig, beide + rv(Se, 1)) },
    { step: 2, text: `Aus der verminderten Quinte wird die große Terz ${helm(L.nach)}–${helm(Se.nach)}.`,
      ...zusammen([L.nach, Se.nach]), body: breit(sig, beide + ring(a.tonika, L.nach, x1, 2) + ring(a.tonika, Se.nach, x1, 2)) },
    { step: 3, ...zusammen(a.tonika),
      result: { title: `${stimme} ${paarText(v.von, v.nach)}`, chips: chips(`Halbton ${richtung}`, stimme),
        note: `${richtung} → ${stimme} (${paarText(v.von, v.nach)}, ${ziel}; ${a.d7Symbol} → ${a.tonikaSymbol})` },
      body: breit(sig, beide + rv(v, 2)) },
  ];
  return { steps: SCHRITTE.aufloesung.slice(), frames };
}

/* ---------- 7. „So hörst du die Kadenz“ (Stufe 7): zweiter Akkord → dritter Akkord ---------- */

const INTERVALL = { 4: "Quarte", 5: "Quinte" };
// Formel der Folge in Stufen („I – IV – V – I“, Strich der Kadenz-Formel)
export const formelOf = (folge) => [1, folge[0], folge[1], 1].map((d) => ROMAN[d - 1]).join(FORMEL_STRICH);
// Zeile mit den Akkorden 0 bis bis (je mit Symbol), der Akkord farbig in der Farbe seines Schritts (über --ink);
// danach leere Takte. Jeder Akkord und jedes Symbol über chord.js an KADENZ_X.
function reihe(item, bis, farbig, step) {
  const sig = item.k.sig;
  let s = chordRowSvg(item.chords.map((notes, j) => (j <= bis && j !== farbig ? { notes, symbol: item.syms[j] } : null)), CLEF, { keySig: sig, gap: "" });
  if (farbig >= 0) {
    const notes = item.chords[farbig], x = KADENZ_X[farbig];
    s += `<g class="kl-demo-s${step}">${chordSvg(notes, CLEF, x, { keySig: sig })}${symbolSvg(item.syms[farbig], x, { notes, clef: CLEF, keySig: sig })}</g>`;
  }
  return breit(sig, s);
}
// Bilder (Abschnitt 4): je ein Akkord der gehörten Folge mit Symbol und Klang – Tonika → violett der zweite Akkord →
// grün der dritte → Ergebnis „Zurück zur Tonika“. item: Eintrag der Stufen 7/8 ({ k, folge, chords, syms }).
export function kadenzDemo(item) {
  const [d2, d3] = item.folge, c = item.chords, sy = item.syms, T = sy[0];
  const dritter = `${stufeText(d3)}, ${sy[2]}.` + (d2 === 4 && d3 === 5 ? ` Ein Ganzton über der ${stufeText(4)}.` : "");
  const einfach = d2 === 4 && d3 === 5;
  const frames = [
    { step: 0, text: `Tonika: ${T}.`, ...zusammen(c[0]), body: reihe(item, 0, -1) },
    { step: 1, text: `Eine ${INTERVALL[d2]} höher: die ${stufeText(d2)}, ${sy[1]}.`, ...zusammen(c[1]), body: reihe(item, 1, 1, 1) },
    { step: 2, text: dritter, ...zusammen(c[2]), body: reihe(item, 2, 2, 2) },
    { step: 3, ...zusammen(c[3]),
      result: { title: formelOf(item.folge), chips: chips(stufeText(d2), stufeText(d3)),
        note: `Zurück zur Tonika: ${T}.${einfach ? " Das ist die einfache Kadenz." : ""}` },
      body: reihe(item, 3, -1) },
  ];
  return { steps: SCHRITTE.folge.slice(), frames };
}

// Vorführungen der Stufen 3, 5, 7 (AP 4 setzt sie als level.demo): nur q.item
export const VORFUEHRUNGEN = Object.freeze({
  3: (q) => intervallDemo(q.item),
  5: (q) => aufloesungDemo(q.item),
  7: (q) => kadenzDemo(q.item),
});

/* ---------- Lerntafeln, Reiter „Hören 2“ (Abschnitt 4) ---------- */

// Feste Beispiele (Abschnitt 4): große Terz c'–e' (wie „Hören“), C-Dur mit dem Leitton, C-Dur mit I – IV – V – I – aus
// den Vorräten, gesetzt wie die Aufgaben (Tonarten-Auswahl ohne Wahl der Lehrkraft; C-Dur ist in jeder Auswahl)
export const BEISPIEL_INTERVALL = vorrat(3).find((it) => midi(it.low) === midi(BEISPIEL_TERZ.low) && midi(it.high) === midi(BEISPIEL_TERZ.high));
export const BEISPIEL_AUFLOESUNG = vorrat(5).find((it) => it.k.sig === BEISPIEL_C_DUR.sig && it.stimme === "leitton");
export const BEISPIEL_FOLGE = vorrat(7).find((it) => it.k.sig === BEISPIEL_C_DUR.sig && it.folge[0] === 4 && it.folge[1] === 5);

// Satz über der Tafel 1 (T50); Tafel 3 und 5 beginnen mit den Sätzen der Hilfe 5 bzw. 7 (T51, Abschnitt 4)
export const TAFEL_SATZ = Object.freeze({
  1: "Zwei Töne zugleich: Du hörst denselben Abstand wie nacheinander – nur auf einmal.",
  3: HILFE_TEXT[5],
  5: HILFE_TEXT[7],
});
const satz = (t) => `<p class="small kl-demo-satz">${t}</p>`;
// Tafel 1: Tabelle der sechs Intervalle über c' mit ▶ zusammen und ▶ nacheinander (Hilfe 3 ohne Aufgabe)
const intervallTafel = () => satz(TAFEL_SATZ[1]) + hilfeHtml(3);
// Tafel 3: die Knöpfe der Hilfe 5 in C-Dur (Dominantseptakkord und Tonika, Leitton, Septime)
const d7Tafel = () => satz(TAFEL_SATZ[3]) + hilfeHtml(5);
// Tafel 5: Schema der Kadenz, darunter vier Knöpfe „▶ I – IV – V – I“ … (je vier Akkorde, die vier Folgen in der
// Reihenfolge von FOLGEN) in C-Dur
export function folgenKnoepfe(k = BEISPIEL_C_DUR) {
  return vorrat(7).filter((it) => it.k.sig === k.sig).map((it) => akkordBtn(`${PLAY} ${formelOf(it.folge)}`,
    ariaOf(`Folge ${[1, it.folge[0], it.folge[1], 1].map((d) => ROMAN[d - 1]).join(" – ")} in ${it.k.name}`), it.chords)).join("");
}
const kadenzTafel = () => satz(TAFEL_SATZ[5]) + kadenzSchema() + `<div class="kl-demo-knoepfe">${folgenKnoepfe()}</div>`;

// Vorführungen als Lerntafel (ein festes Beispiel, keine Wahl); mount verdrahtet
const DEMOS = {
  intervall: { make: intervallDemo, ex: () => BEISPIEL_INTERVALL },
  aufloesung: { make: aufloesungDemo, ex: () => BEISPIEL_AUFLOESUNG },
  kadenz: { make: kadenzDemo, ex: () => BEISPIEL_FOLGE },
};
export const BOARD_IDS = Object.freeze(Object.keys(DEMOS));
export function boardHtml(id) {
  const d = DEMOS[id];
  return `<div class="demo-board" data-kl-board="${id}"><div class="demo" data-demo-root>${demoHtml(d.make(d.ex()), 0)}</div></div>`;
}
// Knöpfe der Tafel verdrahten; ein zweiter Aufruf setzt die Vorführung neu auf
export const mountBoard = (id) => (container) => {
  const board = container && container.querySelector(`[data-kl-board="${id}"]`);
  if (!board) return;
  const d = DEMOS[id];
  if (board._klDemo) board._klDemo.stop();
  board._klDemo = mountDemo(board.querySelector("[data-demo-root]"), d.make(d.ex()));
};

// Titel der Lerntafeln (Abschnitt 4, T47–T49; die Tafeln mit Vorführung tragen die Titel der Vorführungen), in dieser
// Reihenfolge
export const TAFELN = Object.freeze([
  "Intervalle im Zusammenklang", "So hörst du ein Intervall im Zusammenklang",
  "Dominantseptakkord und Tonika", "So löst sich der Dominantseptakkord auf",
  "Die Kadenz hören", "So hörst du die Kadenz",
]);
const INHALT = [intervallTafel, "intervall", d7Tafel, "aufloesung", kadenzTafel, "kadenz"];
const tafel = (i, html) => `<section class="kl-demo-tafel" data-tafel="${i + 1}">${html}</section>`;
// Lerntafeln (Paket.learn; ohne clef, also ohne Schlüsselwahl, wie „Hören“)
export function boards() {
  return TAFELN.map((title, i) => (typeof INHALT[i] === "string"
    ? { title, render() { return tafel(i, boardHtml(INHALT[i])); }, mount: mountBoard(INHALT[i]) }
    : { title, render() { return tafel(i, INHALT[i]()); } }));
}
