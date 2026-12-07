// Vorführungen und Lerntafeln des Pakets „Hören“ (Welle 14, PLAN Abschnitte 4 und 5). Die Bilder sind rein (in node
// testbar), src/demo.js zeigt sie; Format siehe src/demo.js. Endgültige Form aus AP 5.
// Jede Vorführung liest den Eintrag des Vorrats (q.item), nie den Spielstand; die Rhythmus-Vorführung nach der Antwort
// dazu die drei Takte der Aufgabe (q.takte, Entscheidung Sandra nach M3, 07.12.2026). Alles, was ein Bild zeigt, sagt oder
// spielt, wird aus music.js, den Notenwerten und dem Rechenkern gerechnet: der Klang aus hearOf/playOf (Tonhöhe des
// Rhythmus aus dem Kern), die Ablenker des Rhythmus aus ablenker (nicht hingeschrieben), die Lage der Einsätze aus
// layoutBar/elementCenter („Notenwerte“), die Köpfe der Akkorde über kopfX („Dreiklänge“).
// Bühne: nur .demo-staff, .demo-keys, .demo-table (order in „Vorführung“) und .hr-demo-regel (order im Abschnitt „Hören:
// Vorführung“) – unter 600 px ist die Bühne display: contents (LESSONS). Markierungen liegen im SVG der Notenzeile und
// tragen die Farbe ihres Schritts (hr-demo-t1 violett, hr-demo-t2 grün).
import { N, dia, midi, helm, fromDia, staffPos, intervalNumber, intervalSemitones, intervalQuality, triad } from "../music.js";
import { staffSvg, pianoSvg, BOTTOM, S } from "../staff.js";
import { chordSvg } from "../chord.js";
import { demoHtml, mountDemo, COUNT_RULE } from "../demo.js";
import { BEAT_MS } from "../audio.js";
import { HEAR_GAP, HEAR_CHORD_MS } from "../engine.js";
import { demoStaffSvg, demoKeysSvg } from "./intervalle.js";
import { parseBar, barSvg, layoutBar, elementCenter, countBarSvg, countLabels, syllableHtml, PITCH } from "./notenwerte.js";
import { kopfX } from "./dreiklang-demo.js";
import { triadLabel } from "./dreiklang-kern.js";
import {
  SCHRITTE, CLEF, CHORD_X, LEER_LABEL, IV, IV_KEYS, ABC, hearOf, playOf, leereZeile, taktWahlSvg, ablenker, vorrat,
  rhythmusName, einsatzText, paarText, halbtoeneText, ueberMitte,
} from "./hoeren-kern.js";
import { PLAY, playBtn, ariaOf, bisText, halbtonOf, ganztonOf, ueber } from "./hoeren-hilfen.js";

const r2 = (v) => Math.round(v * 100) / 100;
const yOf = (n) => BOTTOM - staffPos(n, CLEF) * (S / 2);
const staffBox = (svg) => `<div class="demo-staff">${svg}</div>`;
// Höhe einer Notenzeile (aus ihrem viewBox), damit alle Bilder einer Vorführung gleich hoch sind
export const hoeheOf = (svg) => +/viewBox="0 0 [\d.]+ ([\d.]+)"/.exec(svg)[1];
// Leere Zeile (nur der Violinschlüssel) in der Höhe h, Alt-Text wie vor der Antwort
const leer = (h) => staffSvg(CLEF, "", { height: h }).replace('aria-label="Notenzeile"', `aria-label="${LEER_LABEL}"`);
// Zwei Töne im Abstand und mit der Dauer wie vor der Antwort (HEAR_GAP; über beats, damit die Vorführung sie wie die
// Aufgabe über die Planung spielt)
export const HEAR_BEATS = HEAR_GAP / BEAT_MS;
const nacheinander = (notes) => ({ tones: notes.slice(), beats: notes.map(() => HEAR_BEATS) });
// Zusammenklang über die Planung (planned): „Abspielen“ wartet, bis er ausgeklungen ist (demo.frameMs, Prüfung M3)
const zusammen = (notes) => ({ tones: notes.slice(), together: true, planned: true });
// AP 7 (Prüfung M3 C 3, PLAN Abschnitt 4): „nacheinander, dann zusammen“ (wie hearMode/playMode "sequence-together":
// Zusammenklang ein HEAR_GAP nach dem letzten Einsatz) und „zusammen, dann nacheinander“ (wie "both": die Töne
// HEAR_CHORD_MS nach dem Zusammenklang) über demo.js chord
const nacheinanderZusammen = (notes) => ({ ...nacheinander(notes), chord: "after" });
const zusammenNacheinander = (notes) => ({ ...nacheinander(notes), chord: "before", chordBeats: HEAR_CHORD_MS / BEAT_MS });
const chips = (a, b) => [{ step: 1, text: a }, { step: 2, text: b }];
const und = (xs) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} und ${xs[xs.length - 1]}`);

/* ---------- 1. „So hörst du ein Intervall“ (Stufe 7): Abstand → groß oder klein ---------- */

// Stammtöne von low bis high (für „c' – d' – e'“): die untere und obere Note, dazwischen die Stammtöne
export function stufenNoten(low, high) {
  const num = intervalNumber(low, high);
  return Array.from({ length: num }, (_, k) => (k === 0 ? low : k === num - 1 ? high : fromDia(dia(low) + k)));
}
// Bilder: Frage (leere Zeile, die Töne klingen) → violett die Stufen gezählt (Zeile aus „Intervalle“) → grün die
// Halbtöne auf der Klaviatur (Starttaste, COUNT_RULE) → Ergebnis (die Töne nacheinander, dann zusammen, wie nach der
// Antwort). item: { low, high } aus dem Vorrat.
export function intervallDemo(item) {
  const { low, high } = item, num = intervalNumber(low, high), semi = intervalSemitones(low, high);
  const key = IV_KEYS.find((k) => IV[k].stufen === num && IV[k].halbtoene === semi), t = IV[key];
  const zeile = (k) => staffBox(demoStaffSvg(low, high, CLEF, k, k > 0));
  const h = hoeheOf(demoStaffSvg(low, high, CLEF, num, true));
  const frames = [
    { step: 0, text: "Hör zu: zwei Töne nacheinander.", ...nacheinander([low, high]), body: staffBox(leer(h)) },
    { step: 1, text: `${stufenNoten(low, high).map(helm).join(" – ")}: ${num} Stufen, eine ${t.grob}`, ...nacheinander([low, high]), body: zeile(num) },
    { step: 2, text: `${halbtoeneText(semi)}: ${t.name}`, ...nacheinander([low, high]),
      body: zeile(num) + demoKeysSvg(low, high, semi, true) + `<p class="small hr-demo-regel">${COUNT_RULE}</p>` },
    { step: 3, ...nacheinanderZusammen([low, high]), result: { title: `${t.name} (${paarText(low, high)})`, chips: chips(t.grob, intervalQuality(low, high)) },
      body: zeile(num) + demoKeysSvg(low, high, semi, false).replace('class="demo-keys dim"', 'class="demo-keys"') },
  ];
  return { steps: SCHRITTE.intervall.slice(), frames };
}

/* ---------- 2. „So hörst du Dur und Moll“ (Stufe 9): untere Terz → Name ---------- */

// Senkrechte Klammer rechts neben den Köpfen von a bis b (offen zum Akkord) in der Farbe des Schritts; x aus den
// Köpfen des Akkords (kopfX), nie fest
export const KLAMMER_ABSTAND = 16;
export function klammerX(notes, x = CHORD_X) {
  return r2(Math.max(...notes.map((n) => kopfX(notes, CLEF, n, x))) + KLAMMER_ABSTAND);
}
function klammer(notes, a, b, step) {
  const x = klammerX(notes), ya = yOf(a), yb = yOf(b), y0 = Math.max(ya, yb) + 3, y1 = Math.min(ya, yb) - 3;
  return `<path class="hr-demo-klammer hr-demo-t${step}" data-von="${helm(a)}" data-bis="${helm(b)}" d="M${x - 7} ${y0}H${x}V${y1}H${x - 7}"/>`;
}
// Akkord in der Zeile; step: ganzer Akkord in der Farbe des Schritts (über --ink)
const akkord = (notes, step = 0) => {
  const c = chordSvg(notes, CLEF, CHORD_X);
  return step ? `<g class="hr-demo-s${step}">${c}</g>` : c;
};
const terzWort = (n) => (n === IV.g3.halbtoene ? "große" : "kleine");
// Bilder: Frage (der Dreiklang klingt zusammen, dann Ton für Ton – wie vor der Antwort in Stufe 10) → violett die untere Terz (Klammer; nur Grundton und Terz klingen) →
// grün der Name (der Dreiklang Ton für Ton) → Ergebnis (zusammen). item: { notes, root, type: "Dur"|"Moll" }.
export function durMollDemo(item) {
  const [g, t] = item.notes, n = midi(t) - midi(g), terz = `${terzWort(n)} Terz`;
  const zeile = (inner) => staffBox(staffSvg(CLEF, inner));
  const typ = item.type === "Dur" ? "dur" : "moll", name = triadLabel(item.root, typ);
  const frames = [
    { step: 0, text: "Dur oder Moll?", ...zusammenNacheinander(item.notes), body: staffBox(leereZeile()) },
    { step: 1, text: `${paarText(g, t)}: ${terz}`, ...nacheinander([g, t]), body: zeile(akkord(item.notes) + klammer(item.notes, g, t, 1)) },
    // Wortlaut Sandra 07.12.2026 (Nachprüfung): „In Grundstellung: große Terz unten → Dur“; die Regel mit geschützten
    // Leerzeichen, bei 320 px also „In Grundstellung:“ / „große Terz unten → Dur“ (sonst „… große Terz“ / „unten → Dur“)
    { step: 2, text: `In Grundstellung: ${`${terz} unten → ${item.type}`.replace(/ /g, "\u00a0")}`, ...nacheinander(item.notes), body: zeile(akkord(item.notes, 2) + klammer(item.notes, g, t, 1)) },
    { step: 3, ...zusammen(item.notes), result: { title: name, chips: chips(terz, item.type) }, body: zeile(akkord(item.notes) + klammer(item.notes, g, t, 1)) },
  ];
  return { steps: SCHRITTE.dreiklang.slice(), frames };
}

/* ---------- 3. „So hörst du einen Rhythmus“ (Stufe 3): Töne zählen → Rhythmus wählen ---------- */

// Geht ein Ton über die Taktmitte (Schlag 2 → 3)? Solche Takte kommen nicht vor (Sandra, 07.12.2026). Eine Regel, aus
// dem Kern (AP 7, Prüfung M3 C 2); hier nur weitergereicht
export { ueberMitte };
// Fester Zufall aus dem Takt (Lerntafel ohne Aufgabe: dasselbe Beispiel zeigt immer dieselben Ablenker)
// (FNV-1a als Startwert, mulberry32 als Folge: auch ähnliche Startwörter ergeben verschiedene Folgen)
function zufall(seed) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return () => {
    h = (h + 0x6d2b79f5) >>> 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Die drei Takte des Bilds „Rhythmus wählen“ ohne Aufgabe (Lerntafel): der gehörte als B (Mitte), davor und dahinter
// zwei Ablenker aus dem Kern (gleich viele Töne, andere Einsätze); keiner geht über die Taktmitte
export const RICHTIG = 1;
export function demoTakte(item) {
  for (let k = 0; k < 50; k++) {
    const [a, c] = ablenker(item, zufall(item.key + "|" + k));
    if (!ueberMitte(a.bar) && !ueberMitte(c.bar)) return [a, item, c];
  }
  const [a, c] = ablenker(item, zufall(item.key));
  return [a, item, c];
}
// Klang des Takts aus dem Kern: vor der Antwort (mit Vorzähler) bzw. nach der Antwort (ohne), beide mit Grundschlag
const klang = (item, vorzaehler) => {
  const h = hearOf(item), list = vorzaehler ? h.hear : playOf(item).play;
  return { tones: list.map((e) => (e.rest ? null : e.note)), beats: list.map((e) => e.beats), ...(vorzaehler && h.countIn ? { countIn: h.countIn } : {}), pulse: true };
};
// Ring um jeden Kopf, der einsetzt: x aus layoutBar und elementCenter, y aus der Lage der Note im Notenbild (barSvg setzt
// alle Noten auf PITCH der Notenwerte) – nie feste Zahlen
export function einsatzRinge(bar, step = 1) {
  const els = parseBar(bar), xs = layoutBar(els), y = yOf(PITCH);
  return els.map((e, i) => (e.rest ? "" : `<ellipse class="hr-demo-ring hr-demo-t${step}" cx="${elementCenter(e, xs[i])}" cy="${y}" rx="11" ry="8"/>`)).join("");
}
const mitInhalt = (svg, extra) => svg.replace(/<\/svg>$/, `${extra}</svg>`);
// Rahmen um Takt i in den drei Takten zur Wahl: Lage aus taktWahlSvg selbst (y und Höhe der i-ten Zeile)
export function zeilenOf(svg) {
  return [...svg.matchAll(/<svg x="0" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)].map((m) => ({ y: +m[1], w: +m[2], h: +m[3] }));
}
export function rahmen(svg, i, step = 2) {
  const z = zeilenOf(svg)[i];
  return `<rect class="hr-demo-rahmen hr-demo-t${step}" x="2" y="${z.y + 2}" width="${z.w - 4}" height="${z.h - 4}" rx="8"/>`;
}
// Einsätze als Zählsilben „1, 2, 2 + und 3“ (die Zählsilbe „+“ abgesetzt wie in „Notenwerte“)
export const einsatzSilben = (item) => und(item.einsaetze.map((b) => einsatzText(b).replace("+", syllableHtml("+"))));
// Takte und Buchstabe des Bilds „Rhythmus wählen“: mit den drei Takten der Aufgabe (q.takte: genau drei Einträge, einer
// davon item) deren A/B/C, sonst (Lerntafel) die festen aus demoTakte mit item als B
export function wahlOf(item, takte) {
  const i = Array.isArray(takte) && takte.length === 3 ? takte.findIndex((t) => t && t.bar === item.bar) : -1;
  return i >= 0 ? { takte: takte.slice(), richtig: i } : { takte: demoTakte(item), richtig: RICHTIG };
}
// Bilder: Frage (Vorzähler und Takt klingen, leere Zeile) → violett der Takt mit Zählzeiten, jeder Einsatz umringt, Zahl
// der Töne → grün die drei Notenbilder, das richtige umrahmt → Ergebnis mit Zählzeiten und Zählleiste. takte
// (optional): die drei Takte der eben gelösten Aufgabe (q.takte), dann mit deren Buchstaben (Entscheidung Sandra nach M3)
export function rhythmusDemo(item, takte) {
  const w = wahlOf(item, takte), els = parseBar(item.bar), L = ABC[w.richtig], name = rhythmusName(item.bar);
  const gezaehlt = barSvg(els, -1, false, { counts: true });
  const wahl = taktWahlSvg(w.takte);
  const frames = [
    { step: 0, text: "Erst zählt die App vor (vier Klicks), dann klingt ein Takt.", ...klang(item, true), body: staffBox(leereZeile()) },
    { step: 1, text: `${item.toene} Töne`, ...klang(item, false), body: staffBox(mitInhalt(gezaehlt, einsatzRinge(item.bar, 1))) },
    { step: 2, text: `Nur ${L} setzt auf ${einsatzSilben(item)} ein.`, body: staffBox(mitInhalt(wahl, rahmen(wahl, w.richtig, 2))) },
    { step: 3, ...klang(item, false), result: { title: `Rhythmus ${L}: ${name}`, chips: chips(`${item.toene} Töne`, `Rhythmus ${L}`) },
      body: staffBox(gezaehlt) + `<div class="demo-table">${countBarSvg({ labels: countLabels(els) })}</div>` },
  ];
  return { steps: SCHRITTE.rhythmus.slice(), frames };
}

/* ---------- Lerntafeln (Abschnitt 5) ---------- */

// Beispiele der Lerntafeln (fest, PLAN Abschnitt 4): große Terz c'–e'; C-Dur und c-Moll; Takt „4 8 8 2“
export const BEISPIEL_TON = N("C", 4);
export const BEISPIEL_TERZ = { art: "intervall", low: BEISPIEL_TON, high: ueber(BEISPIEL_TON, "g3"), iv: "g3" };
export const BEISPIEL_DREIKLAENGE = ["dur", "moll"].map((typ) => ({
  art: "dreiklang", notes: triad(BEISPIEL_TON, typ), root: BEISPIEL_TON, type: typ === "dur" ? "Dur" : "Moll",
}));
export const BEISPIEL_TAKT = "4 8 8 2";
// Eintrag des Vorrats der Stufe 3 (Ablenker aus demselben Vorrat)
export const beispielRhythmus = () => vorrat(3).find((it) => it.bar === BEISPIEL_TAKT);

// Tafel 1: zwei Knöpfe ▶ und je eine Klaviatur-Zeile c'–cis' bzw. c'–d' (beide Töne markiert)
const tasten = (a, b) => `<div class="hr-demo-keys">${pianoSvg({ from: 12 * Math.floor(midi(a) / 12), octaves: 1, marks: [midi(a), midi(b)], interactive: false, fit: [midi(a), midi(b)] })}</div>`;
function schrittTafel() {
  const s = BEISPIEL_TON, h = halbtonOf(s), g = ganztonOf(s);
  const paar = (wort, b) => `<div class="hr-demo-paar">${playBtn(`${PLAY} ${wort} ${paarText(s, b)}`, ariaOf(`${wort} ${bisText(s, b)}`), [s, b])}${tasten(s, b)}</div>`;
  return `<div class="hr-demo-paare">${paar("Halbtonschritt", h)}${paar("Ganztonschritt", g)}</div>`;
}
// Tafel 2: Tabelle „Intervall · Beispiel · Halbtöne · ▶“, sechs Zeilen über c'
function intervallTafel() {
  const s = BEISPIEL_TON;
  const rows = IV_KEYS.map((k) => {
    const h = ueber(s, k);
    return `<tr><th scope="row">${IV[k].name}</th><td>${paarText(s, h)}</td><td>${IV[k].halbtoene}</td><td>${playBtn(PLAY, ariaOf(`${IV[k].name} ${bisText(s, h)}`), [s, h])}</td></tr>`;
  }).join("");
  return `<table class="hr-demo-tab"><thead><tr>${["Intervall", "Beispiel", "Halbtöne", PLAY].map((t) => `<th scope="col">${t}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table>`;
}
// Tafel 4: ▶ C-Dur, ▶ c-Moll, je mit Noten
function durMollTafel() {
  return `<div class="hr-demo-paare">${BEISPIEL_DREIKLAENGE.map((it) => {
    const typ = it.type === "Dur" ? "dur" : "moll", kurz = triadLabel(it.root, typ).replace(/-Dreiklang$/, "");
    return `<div class="hr-demo-paar">${playBtn(`${PLAY} ${kurz}`, ariaOf(triadLabel(it.root, typ)), it.notes, { together: true })}<div class="hr-demo-zeile">${staffSvg(CLEF, chordSvg(it.notes, CLEF, CHORD_X))}</div></div>`;
  }).join("")}</div>`;
}
// Tafel 6: ▶ Vorzähler, ▶ Takt mit Grundschlag, der Takt in Noten mit Zählzeiten
function rhythmusTafel() {
  const it = beispielRhythmus(), h = hearOf(it);
  const vor = playBtn(`${PLAY} Vorzähler`, ariaOf("Vorzähler"), [], { countIn: h.countIn });
  const takt = playBtn(`${PLAY} Takt mit Grundschlag`, ariaOf("Takt mit Grundschlag"), h.hear.map((e) => (e.rest ? null : e.note)),
    { beats: h.hear.map((e) => e.beats), countIn: h.countIn, pulse: h.pulse });
  return `<div class="hr-demo-knoepfe">${vor}${takt}</div><div class="hr-demo-zeile">${barSvg(parseBar(it.bar), -1, false, { counts: true })}</div>`;
}

// Vorführungen als Lerntafel: Beispiele zum Wählen (bei mehr als einem), die Vorführung darunter; mount verdrahtet
const DEMOS = {
  intervall: { make: intervallDemo, ex: () => [BEISPIEL_TERZ], label: (it) => paarText(it.low, it.high) },
  durmoll: { make: durMollDemo, ex: () => BEISPIEL_DREIKLAENGE, label: (it) => triadLabel(it.root, it.type === "Dur" ? "dur" : "moll") },
  rhythmus: { make: rhythmusDemo, ex: () => [beispielRhythmus()], label: (it) => it.bar },
};
export function boardHtml(id) {
  const d = DEMOS[id], ex = d.ex();
  const picks = ex.length > 1
    ? `<div class="row demo-pick" role="group" aria-label="Beispiel">${ex.map((b, i) => `<button class="btn${i ? "" : " on"}" data-ex="${i}" aria-pressed="${!i}">${d.label(b)}</button>`).join("")}</div>`
    : "";
  return `<div class="demo-board" data-hr-demo-board="${id}">${picks}<div class="demo" data-demo-root>${demoHtml(d.make(ex[0]), 0)}</div></div>`;
}
export const mountBoard = (id) => (container) => {
  const board = container && container.querySelector(`[data-hr-demo-board="${id}"]`);
  if (!board) return;
  const d = DEMOS[id], ex = d.ex(), root = board.querySelector("[data-demo-root]");
  const cur = () => { const b = board.querySelector("[data-ex].on"); return b ? +b.dataset.ex : 0; };
  if (board._hrDemo) board._hrDemo.stop();
  board._hrDemo = mountDemo(root, d.make(ex[cur()]));
  const pick = board.querySelector(".demo-pick");
  if (!pick) return;
  pick.onclick = (e) => {
    const btn = e.target.closest("[data-ex]");
    if (!btn) return;
    board._hrDemo.stop();
    board.querySelectorAll("[data-ex]").forEach((x) => { x.classList.toggle("on", x === btn); x.setAttribute("aria-pressed", String(x === btn)); });
    board._hrDemo = mountDemo(root, d.make(ex[+btn.dataset.ex]));
  };
};

// Titel der Lerntafeln im Reiter „Hören“ (Abschnitt 5, freigegeben), in dieser Reihenfolge
export const TAFELN = Object.freeze([
  "Ganz- und Halbtonschritt hören", "Intervalle bis zur Quinte", "So hörst du ein Intervall", "Dur und Moll",
  "So hörst du Dur und Moll", "Grundschlag und Rhythmus", "So hörst du einen Rhythmus",
]);
const INHALT = [schrittTafel, intervallTafel, "intervall", durMollTafel, "durmoll", rhythmusTafel, "rhythmus"];
const tafel = (i, html) => `<section class="hr-demo-tafel" data-tafel="${i + 1}">${html}</section>`;
// Lerntafeln (Paket.learn; ohne clef, also ohne Schlüsselwahl)
export function boards() {
  return TAFELN.map((title, i) => (typeof INHALT[i] === "string"
    ? { title, render() { return tafel(i, boardHtml(INHALT[i])); }, mount: mountBoard(INHALT[i]) }
    : { title, render() { return tafel(i, INHALT[i]()); } }));
}
