// Rechenkern des Pakets „Hören“ (Welle 14, PLAN Abschnitt 12 „Rechenkern“): Vorräte je Stufe, die sechs Intervalle,
// Ablenker im Rhythmus, Klang vor und nach der Antwort, Notenzeilen, Marken der Denkschritte, statKeys. Rein, ohne DOM
// und ohne Spielstand. In AP 3 fertig gebaut; AP 4 und 5 benutzen ihn nur. Alles wird aus music.js, den Notenwerten
// („Notenwerte“: parseBar, barSvg, onsetsOf) und dem Vorrat der Dreiklänge gerechnet, nichts von Hand hingeschrieben
// (Tests in test/packs/hoeren.test.js).
import { N, midi, gName, helm, spell, semitonesFor, intervalLabel, intervalNumber, INTERVAL_NAMES } from "../music.js";
import { staffSvg, noteSvg, H as STAFF_H, W as STAFF_W } from "../staff.js";
import { chordSvg } from "../chord.js";
import { parseBar, barSvg, beatsOf, onsetsOf, PITCH } from "./notenwerte.js";
import { vorrat as dreiklangVorrat } from "./dreiklang-kern.js";

export const CLEF = "treble";

/* ---------- Die sechs Intervalle (Stufen 1 bis 8) ---------- */

// [Schlüssel, Zahl, Qualität]; Name, Grobbestimmung, Stufen und Halbtöne aus music.js gerechnet
const IV_DEF = [["k2", 2, "klein"], ["g2", 2, "groß"], ["k3", 3, "klein"], ["g3", 3, "groß"], ["r4", 4, "rein"], ["r5", 5, "rein"]];
export const IV = Object.freeze(Object.fromEntries(IV_DEF.map(([key, num, q]) => [key, Object.freeze({
  key, name: intervalLabel(num, q), grob: INTERVAL_NAMES[num - 1], stufen: num, halbtoene: semitonesFor(num, q),
})])));
export const IV_KEYS = IV_DEF.map(([k]) => k);
// Grobbestimmung (Knöpfe der Stufen 5 bis 7, feste Reihenfolge): Sekunde · Terz · Quarte · Quinte
export const GROB = [...new Set(IV_KEYS.map((k) => IV[k].grob))];

// Tiefster Ton: c' bis h' in den 13 Schreibweisen der „Dreiklänge“ (C Cis Des D Es E F Fis G As A B H)
export const LOWS = Object.freeze([
  N("C", 4), N("C", 4, 1), N("D", 4, -1), N("D", 4), N("E", 4, -1), N("E", 4), N("F", 4), N("F", 4, 1), N("G", 4),
  N("A", 4, -1), N("A", 4), N("H", 4, -1), N("H", 4),
]);
// Schreibweisen, die nicht vorkommen sollen (Eis, His, Ces, Fes; Doppelvorzeichen liefert spell gar nicht)
export const RARE = (n) => (n.acc === 1 && (n.letter === "E" || n.letter === "H")) || (n.acc === -1 && (n.letter === "F" || n.letter === "C"));

function intervallPool(keys) {
  const out = [];
  for (const iv of keys) for (const low of LOWS) {
    const t = IV[iv], high = spell(low, t.stufen - 1, t.halbtoene);
    if (!high || RARE(high)) continue;
    out.push({ art: "intervall", low, high, iv, key: `${iv}|${gName(low)}-${gName(high)}` });
  }
  return out;
}
const schrittPool = () => intervallPool(["k2", "g2"]).map(({ low, high, iv }) => ({
  art: "schritt", low, high, halb: iv === "k2", key: `${iv === "k2" ? "halb" : "ganz"}|${gName(low)}-${gName(high)}`,
}));

/* ---------- Rhythmus (Stufen 3 und 4) ---------- */

// Bausteine eines 4/4-Takts in der Schreibweise von parseBar: Stufe 3 Halbe, Viertel, zwei Achtel; Stufe 4 dazu
// Viertelpause und punktierte Viertel mit Achtel
const TEILE_3 = ["2", "4", "8 8"];
const TEILE_4 = [...TEILE_3, "r4", "4. 8"];
const schlaege = (s) => parseBar(s).reduce((a, e) => a + beatsOf(e), 0);
export const TAKT_SCHLAEGE = 4;
// Alle Folgen der Bausteine mit genau vier Schlägen
function alleTakte(teile) {
  const out = [];
  const rec = (rest, acc) => {
    if (rest === 0) { out.push(acc.join(" ")); return; }
    for (const t of teile) if (schlaege(t) <= rest) rec(rest - schlaege(t), [...acc, t]);
  };
  rec(TAKT_SCHLAEGE, []);
  return out;
}
// Einsätze (Schläge ab 0) der Töne eines Takts; Pausen setzen nicht ein
export function einsaetzeOf(bar) {
  const els = parseBar(bar), on = onsetsOf(els);
  return on.filter((_, i) => !els[i].rest);
}
// Entscheidungen Sandra vor AP 4 (07.12.2026): Keine Note über die Taktmitte (eine Halbe oder punktierte Viertel, die
// vor Schlag 3 beginnt und darüber hinaus klingt; wie „Takt füllen“ in „Notenwerte“) – Stufen 3 und 4. In Stufe 4 dazu
// keine zwei Viertelpausen auf 1–2 bzw. 3–4 und kein Takt mit nur einem Ton.
export const MITTE = TAKT_SCHLAEGE / 2;
export function ueberMitte(bar) {
  const els = parseBar(bar), on = onsetsOf(els);
  return els.some((e, i) => !e.rest && on[i] < MITTE && on[i] + beatsOf(e) > MITTE);
}
export function zweiPausen(bar) {
  const els = parseBar(bar), on = onsetsOf(els), r = new Set(on.filter((_, i) => els[i].rest));
  return (r.has(0) && r.has(1)) || (r.has(2) && r.has(3));
}
const erlaubt = (no, bar) => !ueberMitte(bar) && (no === 3 || (!zweiPausen(bar) && einsaetzeOf(bar).length > 1));
const takt = (bar) => { const e = einsaetzeOf(bar); return { art: "rhythmus", bar, toene: e.length, einsaetze: e, key: `rhythmus|${bar}` }; };
const einsatzKey = (it) => it.einsaetze.join(",");
// Alle Takte aus den Bausteinen (gerechnet; Zahl im Test) und der Vorrat: erst Sandras Filter (erlaubt), dann nur
// Takte einer Tonzahl, zu der es mindestens drei verschiedene Einsatzfolgen gibt (sonst gäbe es keine zwei Ablenker
// mit gleich vielen Tönen und anderen Einsätzen)
export const ALLE_TAKTE = Object.freeze({ 3: alleTakte(TEILE_3), 4: alleTakte(TEILE_4) });
function rhythmusPool(no) {
  const all = ALLE_TAKTE[no].filter((bar) => erlaubt(no, bar)).map(takt), sets = new Map();
  for (const it of all) { if (!sets.has(it.toene)) sets.set(it.toene, new Set()); sets.get(it.toene).add(einsatzKey(it)); }
  return all.filter((it) => sets.get(it.toene).size >= 3);
}

/* ---------- Dreiklänge (Stufen 9 und 10) ---------- */

const TYP = { dur: "Dur", moll: "Moll" };
const dreiklangPool = () => dreiklangVorrat(1).filter((it) => it.clef === CLEF).map((it) => ({
  art: "dreiklang", notes: it.notes, root: it.root, type: TYP[it.type], key: `dreiklang|${it.type}|${gName(it.root)}`,
}));

/* ---------- Vorrat je Stufe ---------- */

const POOLS = {
  1: schrittPool, 2: schrittPool, 3: () => rhythmusPool(3), 4: () => rhythmusPool(4),
  5: () => intervallPool(IV_KEYS), 6: () => intervallPool(IV_KEYS), 7: () => intervallPool(IV_KEYS), 8: () => intervallPool(IV_KEYS),
  9: dreiklangPool, 10: dreiklangPool,
};
const cache = new Map();
// Vorrat der Stufe no (1 bis 10); gemerkt (derselbe Aufruf liefert dieselbe Liste, nicht verändern). Einträge:
// 1/2 { art: "schritt", low, high, halb, key }, 3/4 { art: "rhythmus", bar, toene, einsaetze, key },
// 5–8 { art: "intervall", low, high, iv, key }, 9/10 { art: "dreiklang", notes, root, type: "Dur"|"Moll", key }
export function vorrat(no) {
  if (!POOLS[no]) throw new Error("Keine Stufe " + no);
  if (!cache.has(no)) cache.set(no, Object.freeze(POOLS[no]()));
  return cache.get(no);
}

/* ---------- Was man hört ---------- */

// Ton des Rhythmus: h' wie das Notenbild auf der Mittellinie (PITCH aus „Notenwerte“; Entscheidung Sandra vor AP 4,
// ersetzt a'), ein Takt mit Vorzähler (vier Klicks) und leisem Grundschlag
export const RHYTHMUS_TON = PITCH;
export const VORZAEHLER = 4;
const rhythmusKlang = (bar) => parseBar(bar).map((e) => (e.rest ? { rest: true, beats: beatsOf(e) } : { note: RHYTHMUS_TON, beats: beatsOf(e) }));
const toeneOf = (item) => (item.art === "dreiklang" ? item.notes : item.art === "rhythmus" ? [] : [item.low, item.high]);

// Klang vor der Antwort (Felder der Aufgabe): Intervalle und Schritte nacheinander aufwärts, Dreiklänge erst zusammen,
// dann nacheinander aufwärts ("both"), Rhythmus auf h' mit Vorzähler und Grundschlag
export function hearOf(item) {
  if (item.art === "rhythmus") return { hear: rhythmusKlang(item.bar), hearMode: "sequence", countIn: VORZAEHLER, pulse: true };
  if (item.art === "dreiklang") return { hear: item.notes.slice(), hearMode: "both", countIn: 0, pulse: false };
  return { hear: [item.low, item.high], hearMode: "sequence", countIn: 0, pulse: false };
}
// Klang nach der Antwort (q.play, Festlegungen vor AP 3): Intervalle und Schritte erst nacheinander, dann zusammen
// (playMode "sequence-together", wirkt über die Planung der Hörstufe); Dreiklänge zusammen; Rhythmus wie gehört
// (Grundschlag über q.pulse)
export function playOf(item) {
  if (item.art === "rhythmus") return { play: rhythmusKlang(item.bar), playTogether: false };
  if (item.art === "dreiklang") return { play: item.notes.slice(), playTogether: true };
  return { play: [item.low, item.high], playTogether: false, playMode: "sequence-together" };
}
// Was man hört, als Text zum Vergleich (nie dieselbe Aufgabe direkt hintereinander, auch nicht gleich klingend
// anders geschrieben: Cis–Dis klingt wie Des–Es): MIDI-Nummern bzw. Dauern
export function klangKey(item) {
  const h = hearOf(item);
  return `${h.hearMode}|${h.countIn}|` + h.hear.map((e) => (e && e.beats !== undefined ? (e.rest ? `r${e.beats}` : `${midi(e.note)}:${e.beats}`) : midi(e))).join(",");
}

/* ---------- Ablenker im Rhythmus ---------- */

// Zwei andere Takte aus dem Vorrat der Stufe (3 bzw. 4) mit gleich vielen Tönen und anderen Einsätzen – auch
// untereinander verschieden. no fehlt: Stufe 3, wenn item aus dem Vorrat der Stufe 3 stammt, sonst 4.
export function ablenker(item, rand = Math.random, no) {
  const pool = vorrat(no || (vorrat(3).includes(item) ? 3 : 4));
  const cand = pool.filter((it) => it.toene === item.toene && einsatzKey(it) !== einsatzKey(item));
  const out = [];
  const rest = cand.slice();
  while (out.length < 2 && rest.length) {
    const it = rest.splice(Math.min(rest.length - 1, Math.floor(rand() * rest.length)), 1)[0];
    if (out.every((o) => einsatzKey(o) !== einsatzKey(it))) out.push(it);
  }
  if (out.length < 2) throw new Error("Keine zwei Ablenker zu " + item.bar);
  return out;
}
// Knöpfe „Wie viele Töne?“ (Stufe 3): fest die Tonzahlen des Vorrats, aufsteigend – „4 · 5 · 6 · 7“ (Entscheidung
// Sandra 07.12.2026, Korrektur M4; vorher vier Zahlen um die richtige an zufälliger Stelle: „7 · 8 · 9 · 10“ verriet 7,
// Raten aus den Knöpfen 43 % statt 25 %, Prüfung M4 Wissenschaft B1). Dieselbe Reihe bei jeder Aufgabe.
export function tonZahlKnoepfe(pool) {
  const zahlen = pool.map((it) => it.toene), lo = Math.min(...zahlen), hi = Math.max(...zahlen);
  return Array.from({ length: hi - lo + 1 }, (_, i) => String(lo + i));
}
// Zählsilben der Einsätze: 0 → „1“, 1,5 → „2 +“ (für „Einsätze auf 1, 2, 2 + und 3“)
export const einsatzText = (b) => (Number.isInteger(b) ? String(b + 1) : `${Math.floor(b) + 1} +`);

/* ---------- Notenzeilen ---------- */

const mitLabel = (svg, label) => svg.replace('aria-label="Notenzeile"', `aria-label="${label}"`);
// Leere Zeile vor der Antwort (nur der Violinschlüssel): nichts wird verraten
export const LEER_LABEL = "Notenzeile ohne Noten – hör zu";
export const leereZeile = () => mitLabel(staffSvg(CLEF, ""), LEER_LABEL);
// Lage der zwei Noten wie im Paket „Intervalle“ (X_LOW, X_HIGH, ganze Noten)
export const X_LOW = 145, X_HIGH = 205, CHORD_X = 170;
export const RHYTHMUS_LABEL = "Notenzeile: der gehörte Rhythmus";
// Zeile nach der Antwort: die Noten der Aufgabe (Takt über barSvg aus „Notenwerte“)
export function revealOf(item) {
  if (item.art === "rhythmus") return mitLabel(barSvg(parseBar(item.bar)), RHYTHMUS_LABEL);
  if (item.art === "dreiklang") return staffSvg(CLEF, chordSvg(item.notes, CLEF, CHORD_X));
  return staffSvg(CLEF, noteSvg(item.low, CLEF, X_LOW, "", { value: 1 }) + noteSvg(item.high, CLEF, X_HIGH, "", { value: 1 }));
}
// Namen der Bausteine eines Takts in Worten (Alt-Text „Rhythmus A: Viertel, zwei Achtel, Halbe“). Die Wörter für
// Viertelpause und punktierte Viertel mit Achtel stehen nicht im Plan (dort nur Viertel, zwei Achtel, Halbe) –
// gebildet wie dort, [OFFEN AP 4/Sandra].
const TEIL_NAME = { "2": "Halbe", "4": "Viertel", "8 8": "zwei Achtel", "r4": "Viertelpause", "4. 8": "punktierte Viertel, Achtel" };
export function teileOf(bar) {
  const t = bar.split(" "), out = [];
  for (let i = 0; i < t.length; i++) {
    const two = t[i] + " " + (t[i + 1] || "");
    if (TEIL_NAME[two] !== undefined && (two === "8 8" || two === "4. 8")) { out.push(two); i++; } else out.push(t[i]);
  }
  return out;
}
export const rhythmusName = (bar) => teileOf(bar).map((x) => TEIL_NAME[x]).join(", ");
// Buchstaben der drei Takte zur Wahl
export const ABC = ["A", "B", "C"];
// Drei Takte untereinander, beschriftet A, B, C (das ist die Aufgabe der Stufen 3 und 4). Höhe je Takt aus barSvg.
// opts.knapp (AP 4, die Aufgabe selbst): jede Zeile nur KNAPP_H hoch ab KNAPP_OBEN (viewBox der Zeile beschnitten), damit
// die drei Takte mit „Nochmal anhören“ und A · B · C auf den ersten Bildschirm passen. Grenzen aus der Tinte gemessen
// (Browser, Noto Music geladen, alle 99 Takte der Stufen 3/4 einzeln, 4-fach; oberste Farbe y 14,75, unterste y 102,
// beides der Violinschlüssel; TAKT_TINTE). Ohne opts unverändert (Zeilen STAFF_H, wie in AP 3; Vorführung AP 5).
export const TAKT_TINTE = Object.freeze({ oben: 14.75, unten: 102 });
export const KNAPP_OBEN = 11, KNAPP_H = 94;
export function taktWahlSvg(items, opts = {}) {
  const top = opts.knapp ? KNAPP_OBEN : 0, row = opts.knapp ? KNAPP_H : STAFF_H;
  const rows = items.map((it, i) => barSvg(parseBar(it.bar))
    .replace(`<svg viewBox="0 0 ${STAFF_W} ${STAFF_H}" `, `<svg viewBox="0 ${top} ${STAFF_W} ${row}" `)
    .replace("<svg ", `<svg x="0" y="${i * row}" width="${STAFF_W}" height="${row}" `)
    .replace('role="img" aria-label="Notenzeile"', `role="img" aria-label="Rhythmus ${ABC[i]}: ${rhythmusName(it.bar)}"`)
    + `<text class="hr-schritt-abc" x="9" y="${i * row + 62 - top}" text-anchor="middle" font-size="16" font-weight="700" style="fill:var(--ink)">${ABC[i]}</text>`);
  return `<svg viewBox="0 0 ${STAFF_W} ${items.length * row}" role="group" aria-label="Drei Rhythmen zur Wahl"${opts.knapp ? ' class="hr-schritt-wahl"' : ""}>${rows.join("")}</svg>`;
}

/* ---------- Denkschritte, Rückmeldung, statKeys ---------- */

// Marken der zwei Denkschritte je Art (Vorführungen, Abschnitt 4)
export const SCHRITTE = Object.freeze({
  intervall: ["1 · Abstand", "2 · Groß oder klein"],
  dreiklang: ["1 · Untere Terz", "2 · Dur oder Moll"],
  rhythmus: ["1 · Töne zählen", "2 · Rhythmus wählen"],
});
// Name der Töne „c'–e'“
export const paarText = (a, b) => `${helm(a)}–${helm(b)}`;
// Halbtöne als Wort: „1 Halbton“, „4 Halbtöne“
export const halbtoeneText = (n) => `${n} ${n === 1 ? "Halbton" : "Halbtöne"}`;
// Intervall eines Eintrags (aus den Tönen gerechnet, nicht aus iv)
export const ivOf = (item) => IV_KEYS.find((k) => IV[k].stufen === intervalNumber(item.low, item.high) && IV[k].halbtoene === midi(item.high) - midi(item.low));

// statKey je Gruppe mit dem Zusatz „(gehört)“ (Abschnitt 11); Stufe mit und ohne Hilfen teilen sich den Eintrag
export const GEHOERT = " (gehört)";
export function statOf(no, item) {
  if (item.art === "schritt") return (item.halb ? "Halbtonschritt" : "Ganztonschritt") + GEHOERT;
  if (item.art === "rhythmus") return `Rhythmus mit ${item.toene} ${item.toene === 1 ? "Ton" : "Tönen"}` + GEHOERT;
  if (item.art === "dreiklang") return `${item.type}-Dreiklang` + GEHOERT;
  return IV[item.iv].name + GEHOERT;
}
// Alle statKeys des Pakets (für Tests: kein Text gleicht einem Schlüssel eines anderen Pakets)
export const alleStatKeys = () => [...new Set(Object.keys(POOLS).flatMap((no) => vorrat(+no).map((it) => statOf(+no, it))))];
