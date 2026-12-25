// Rechenkern des Pakets „Hören 2“ (Welle „Hören 2“, AP 2; PLAN Welle „Hören 2“, Abschnitte 2, 3, 5 und 6): Vorräte je
// Stufe und Tonarten-Auswahl vz, Dominantseptakkord mit Auflösung (Leitton und Septime), Folgen aus I, IV, V, Klang vor
// und nach der Antwort, was man hört (klangKey), Notenzeilen vor und nach der Antwort (mit Ringen um die gehörte Stimme),
// Marken der Vorführungen, statKeys. Rein, ohne DOM und ohne Spielstand (vz kommt als Zahl). Das Paket steht seit
// AP 5a in PACKS (klang.js). Alles wird aus music.js und den vorhandenen Kernen gerechnet, nichts von Hand hingeschrieben
// (Tests in test/packs/klang-kern.test.js rechnen unabhängig mit music.js nach).
import { N, dia, midi, staffPos, ROMAN, degreeTriad } from "../music.js";
import { staffSvg, BOTTOM, S } from "../staff.js";
import { chordSvg, chordRowSvg, KADENZ_X, KADENZ_W } from "../chord.js";
import {
  CLEF, IV, CHORD_X, LEER_LABEL, GEHOERT, SCHRITTE as HOEREN_SCHRITTE, vorrat as hoerenVorrat,
} from "./hoeren-kern.js";
import { tonarten, d7, symbol, VZ_BEREICH, VZ_VOR } from "./dreiklang-kern.js";
import { akkordSymbol, FORMEL_STRICH } from "./kadenz-kern.js";
import { kopfX } from "./dreiklang-demo.js";

/* ---------- Festlegungen (Abschnitte 2, 3 und 5) ---------- */

// Stufen, deren Vorrat von vz abhängt (Dur-Tonarten der Auswahl der Lehrkraft); 1–4 nehmen den Vorrat von Hören 5–8
// ohne vz. Skripte und die Zusage Z12 lesen diese Liste (wie KADENZ_MIT_VZ).
export const KLANG_MIT_VZ = Object.freeze([5, 6, 7, 8]);
// Die zwei mittleren Akkorde der vier Folgen der Stufen 7/8 (der erste und der letzte sind die Tonika), in der
// Reihenfolge der Knöpfe der Stufe 8: I – IV – V – I, I – V – IV – I, I – IV – IV – I, I – V – V – I (F9)
export const FOLGEN = Object.freeze([Object.freeze([4, 5]), Object.freeze([5, 4]), Object.freeze([4, 4]), Object.freeze([5, 5])]);
// Knöpfe der Stufen 5/6 (Schritt 2 bzw. einschrittig) und der Stufe 5, Schritt 1. Gleicher Index gehört zusammen:
// der Leitton geht aufwärts, die Septime abwärts. Die Einträge des Vorrats tragen die Stimme klein („leitton“,
// „septime“ = STIMMEN[i] in Kleinbuchstaben).
export const STIMMEN = Object.freeze(["Leitton", "Septime"]);
export const RICHTUNG = Object.freeze(["aufwärts", "abwärts"]);
const STIMME_IDS = STIMMEN.map((s) => s.toLowerCase());
// Lagen (staffPos im Violinschlüssel) des tiefsten Tons: Dominantseptakkord in Grundstellung (Stufen 5/6) und Tonika
// in Grundstellung (Stufen 7/8). Je sieben Lagen, also genau eine Oktave für jeden Ton. Wer sie nach einer Messung
// ändert, ändert nur diese Konstanten (Abschnitt 5, „Maße, auf die sich Schritte verlassen“).
// Geändert nach der Messung in AP 2 (20.12.2026; Plan: [-3, 3] und [-4, 2]): Mit dem Plan-Wert stand in D- und
// Des-Dur (Tonika) bzw. G- und Ges-Dur (V. Stufe) ein Kopf in Lage 10 unter dem Akkordsymbol, gemessen 1,5 frei
// (Chromium, Tinte 4-fach; verlangt mindestens 3). Eine Lage tiefer reicht kein Kopf über Lage 9: 5/6 Lagen −4 bis 9
// (Lage −4 bei A7 und As7 in D- und Des-Dur), 7/8 Lagen −5 bis 9 (Lage −5 bei G- und Ges-Dur: der Kopf hängt unter der zweiten
// Hilfslinie). PLAN „Umgesetzt AP 2“.
export const D7_LAGE = Object.freeze([-4, 2]);
export const TONIKA_LAGE = Object.freeze([-5, 1]);
// Marken der zwei Denkschritte je Art (Vorführungen 3, 5, 7; Abschnitt 4 und T46). Vorführung 3 trägt die Marken von
// „Hören“ (dieselben Wörter, dasselbe Array).
export const SCHRITTE = Object.freeze({
  intervall: HOEREN_SCHRITTE.intervall,
  aufloesung: Object.freeze(["1 · Richtung", "2 · Stimme"]),
  folge: Object.freeze(["1 · Zweiter Akkord", "2 · Dritter Akkord"]),
});

const vzGueltig = (vz) => (Number.isInteger(vz) && vz >= VZ_BEREICH[0] && vz <= VZ_BEREICH[1] ? vz : VZ_VOR);

// Töne um ganze Oktaven so verschieben, dass der erste (der tiefste, Grundstellung) in der Lage lage liegt
function inLage(notes, lage) {
  const p = staffPos(notes[0], CLEF);
  let shift = 0;
  while (p + 7 * shift < lage[0]) shift++;
  while (p + 7 * shift > lage[1]) shift--;
  if (p + 7 * shift < lage[0]) throw new Error("Lage " + lage + " hat keinen Platz für " + notes[0].letter);
  return notes.map((n) => N(n.letter, n.octave + shift, n.acc));
}
// Töne um ganze Oktaven so verschieben, dass der erste genau in Stammton-Abstand stufen über dem Ton unter liegt
function ueber(notes, unter, stufen) {
  const shift = Math.round((dia(unter) + stufen - dia(notes[0])) / 7);
  const out = notes.map((n) => N(n.letter, n.octave + shift, n.acc));
  if (dia(out[0]) - dia(unter) !== stufen) throw new Error("Abstand nicht in ganzen Oktaven erreichbar");
  return out;
}

/* ---------- Dominantseptakkord und Tonika (Stufen 5/6) ---------- */

// Dominantseptakkord der Dur-Tonart k in Grundstellung (d7 aus „Dreiklänge“), der tiefste Ton in D7_LAGE; die Tonika
// als Dreiklang in Grundstellung, ihr Grundton eine Quarte über dem Grundton des Dominantseptakkords (vier Stammtöne;
// also einen Halbton über dem Leitton). Leitton = Terz des Dominantseptakkords (VII. Stufe), geht zum Grundton der
// Tonika; Septime = Septime des Dominantseptakkords (IV. Stufe), geht zur Terz der Tonika. von/nach sind dieselben
// Objekte wie in d7 bzw. tonika (Ringe über kopfX).
export function aufloesungVon(k) {
  const dom = inLage(d7(k), D7_LAGE);
  const tonika = ueber(degreeTriad(k.tonic, 1), dom[0], 3);
  return {
    k, d7: dom, tonika, d7Symbol: symbol(dom[0]), tonikaSymbol: akkordSymbol(tonika[0], "dur"),
    leitton: { von: dom[1], nach: tonika[0] },
    septime: { von: dom[3], nach: tonika[1] },
  };
}

/* ---------- Folgen aus I, IV, V (Stufen 7/8) ---------- */

// Die vier Akkorde der Folge I – folge[0] – folge[1] – I in der Dur-Tonart k: Tonika in Grundstellung mit dem Grundton
// in TONIKA_LAGE, IV. und V. Stufe in Grundstellung eine Quarte bzw. Quinte darüber (drei bzw. vier Stammtöne über dem
// Grundton der Tonika, nicht kadenzVon: dort ist jeder Akkord einzeln gesetzt; F10). Der letzte Akkord ist dasselbe
// Array wie der erste. syms: Akkordsymbole (alle drei Dur).
export function folgeVon(k, folge) {
  if (!FOLGEN.some((f) => f[0] === folge[0] && f[1] === folge[1])) throw new Error("Keine Folge " + folge);
  const tonika = inLage(degreeTriad(k.tonic, 1), TONIKA_LAGE);
  const stufe = (deg) => (deg === 1 ? tonika : ueber(degreeTriad(k.tonic, deg), tonika[0], deg - 1));
  const chords = [1, folge[0], folge[1], 1].map(stufe);
  return { chords, syms: chords.map((c) => akkordSymbol(c[0], "dur")) };
}

/* ---------- Vorräte (Abschnitte 2 und 6) ---------- */

// 5–6: je Tonart der Auswahl Leitton und Septime (2 · T)
function aufloesungPool(vz) {
  const out = [];
  for (const k of tonarten(vz)) {
    const a = aufloesungVon(k);
    for (const stimme of STIMME_IDS) {
      const { von, nach } = a[stimme];
      out.push({ art: "aufloesung", k, stimme, d7: a.d7, tonika: a.tonika, von, nach, key: `${k.sig}|${stimme}` });
    }
  }
  return out;
}
// 7–8: je Tonart der Auswahl die vier Folgen (4 · T)
function folgePool(vz) {
  const out = [];
  for (const k of tonarten(vz)) for (const folge of FOLGEN) {
    const { chords, syms } = folgeVon(k, folge);
    out.push({ art: "folge", k, folge, chords, syms, key: `${k.sig}|${folge.join("")}` });
  }
  return out;
}
const frierNoten = (notes) => { notes.forEach((n) => Object.freeze(n)); return Object.freeze(notes); };
function friere(items) {
  for (const it of items) {
    if (it.d7) { frierNoten(it.d7); frierNoten(it.tonika); }
    if (it.chords) { it.chords.forEach(frierNoten); Object.freeze(it.chords); Object.freeze(it.syms); }
    Object.freeze(it);
  }
  return Object.freeze(items);
}
const POOLS = { 5: aufloesungPool, 6: aufloesungPool, 7: folgePool, 8: folgePool };
const istStufe = (no) => Number.isInteger(no) && no >= 1 && no <= 8;
const cache = new Map();
// Vorrat der Stufe no (1 bis 8) für die Tonarten-Auswahl vz (2 bis 7, sonst 4; nur 5–8 hängen davon ab). Gemerkt und
// eingefroren. Einträge (Abschnitt 6):
//   1–4 die Einträge von Hören 5–8 selbst (hoeren-kern.vorrat(5), dieselbe Liste): { art: "intervall", low, high, iv, key }
//   5–6 { art: "aufloesung", k, stimme: "leitton" | "septime", d7 (4 Noten), tonika (3 Noten), von, nach, key: "<k.sig>|<stimme>" }
//   7–8 { art: "folge", k, folge ([4, 5] …), chords (4 Arrays von Noten), syms (4), key: "<k.sig>|<folge, z. B. 45>" }
export function vorrat(no, vz = VZ_VOR) {
  if (!istStufe(no)) throw new Error("Keine Stufe " + no);
  if (!KLANG_MIT_VZ.includes(no)) return hoerenVorrat(5);
  const id = `${no}|${vzGueltig(vz)}`;
  if (!cache.has(id)) cache.set(id, friere(POOLS[no](vzGueltig(vz))));
  return cache.get(id);
}

/* ---------- Was man hört (Abschnitt 5) ---------- */

// Klänge der Stufen 5–8 vor der Antwort (Form von q.hearChords: Arrays von Noten). 5/6: Dominantseptakkord, Tonika,
// dann die Stimme allein (ihr Ton im Dominantseptakkord, ihr Ton in der Tonika). 7/8: die vier Akkorde.
const klaenge = (item) => (item.art === "aufloesung"
  ? [item.d7.slice(), item.tonika.slice(), [item.von], [item.nach]]
  : item.chords.map((c) => c.slice()));
// Klang vor der Antwort (Felder der Aufgabe bzw. eines Schritts). schritt fehlt: der Klang der Aufgabe (q.…); schritt
// gesetzt: der Klang dieses Schritts (q.steps[schritt].…) – nur bei Folgen verschieden: Schritt 0 (Stufe 7) hört die
// Tonika und den zweiten Akkord, jeder andere Schritt alle vier (Abschnitt 5). Stufen 1–4: beide Töne zugleich
// (hearMode "together", vorhanden), 5–8: hearChords.
export function hearOf(item, schritt) {
  if (item.art === "intervall") return { hear: [item.low, item.high], hearMode: "together", countIn: 0, pulse: false };
  const ch = klaenge(item);
  return { hearChords: item.art === "folge" && schritt === 0 ? ch.slice(0, 2) : ch };
}
// Klang nach der Antwort: 1–4 erst nacheinander, dann zusammen (wie Hören 5–8); 5–8 dieselben Klänge wie vor der
// Antwort, alle (q.playChords)
export function playOf(item) {
  if (item.art === "intervall") return { play: [item.low, item.high], playTogether: false, playMode: "sequence-together" };
  return { playChords: klaenge(item) };
}
// Was man hört, als Text zum Vergleich („nie dieselbe Aufgabe direkt hintereinander“, Z7): MIDI-Nummern der Klänge in
// Reihenfolge, Klänge durch „|“ getrennt; bei 1–4 mit dem Zusatz „zusammen“. Gleich klingende Tonarten geben denselben
// Text (5/6: Fis-/Ges-Dur, H-/Ces-Dur; 7/8: H-/Ces-Dur, Cis-/Des-Dur); die übrigen gleich geschriebenen Paare liegen
// nach den Lagen eine Oktave auseinander und gelten als verschieden.
export function klangKey(item) {
  if (item.art === "intervall") return `zusammen|${midi(item.low)},${midi(item.high)}`;
  return klaenge(item).map((c) => c.map(midi).join(",")).join("|");
}

/* ---------- Notenzeilen (Abschnitt 5) ---------- */

const mitLabel = (svg, label) => svg.replace('aria-label="Notenzeile"', `aria-label="${label}"`);
// Leere Zeile vor der Antwort der Stufen 5–8: so breit wie die Zeile danach (KADENZ_W), ohne Vorzeichnung (die Tonart
// wird erst nach der Antwort genannt), damit die Zeile beim Auflösen nicht springt. Stufen 1–4: leereZeile() aus
// hoeren-kern.js.
export const leerBreit = () => mitLabel(staffSvg(CLEF, "", { width: KADENZ_W }), LEER_LABEL);
const r2 = (v) => Math.round(v * 100) / 100;
// Ring um den Kopf des Tons n im Akkord notes an der Säule x: x aus dem Notensatz (kopfX), y aus staffPos
const ring = (notes, n, x) => `<ellipse class="kl-schritt-ring" cx="${kopfX(notes, CLEF, n, x)}" cy="${r2(BOTTOM - staffPos(n, CLEF) * (S / 2))}" rx="14" ry="10"/>`;
// Zeile nach der Antwort. 1–4: die zwei Töne übereinander als ganze Noten (chordSvg, Sekunden nebeneinander,
// Vorzeichen an den Noten). 5/6: Dominantseptakkord und Tonika mit Vorzeichnung, Symbolen und Taktstrichen, zwei Ringe
// um die Köpfe der gehörten Stimme. 7/8: die vier Akkorde mit Vorzeichnung, Symbolen und Taktstrichen.
export function revealOf(item) {
  if (item.art === "intervall") return staffSvg(CLEF, chordSvg([item.low, item.high], CLEF, CHORD_X));
  const sig = item.k.sig, opts = { keySig: sig, width: KADENZ_W };
  if (item.art === "aufloesung") {
    const row = chordRowSvg([{ notes: item.d7, symbol: symbol(item.d7[0]) }, { notes: item.tonika, symbol: akkordSymbol(item.tonika[0], "dur") }], CLEF, { keySig: sig });
    return staffSvg(CLEF, row + ring(item.d7, item.von, KADENZ_X[0]) + ring(item.tonika, item.nach, KADENZ_X[1]), opts);
  }
  const row = chordRowSvg(item.chords.map((notes, i) => ({ notes, symbol: item.syms[i] })), CLEF, { keySig: sig });
  return staffSvg(CLEF, row, opts);
}

/* ---------- statKeys (Abschnitt 2, T53, T54) ---------- */

export const ZUSAMMEN = " (im Zusammenklang)";
const formel = (folge) => [1, folge[0], folge[1], 1].map((d) => ROMAN[d - 1]).join(FORMEL_STRICH);
// statKey einer Aufgabe (Gruppe der gewichteten Auswahl, „Schwache Stellen“); Stufe mit und ohne Hilfen und die
// Stufen 1–4 untereinander teilen sich die Einträge: 1–4 je Intervall (6), 5–6 je Stimme (2), 7–8 je Folge (4)
export function statOf(no, item) {
  if (!istStufe(no)) throw new Error("Keine Stufe " + no);
  if (item.art === "intervall") return IV[item.iv].name + ZUSAMMEN;
  if (item.art === "aufloesung") return STIMMEN[STIMME_IDS.indexOf(item.stimme)] + GEHOERT;
  return `Folge ${formel(item.folge)}` + GEHOERT;
}
// Alle statKeys aller Stufen bei vz 7 (der größten Auswahl), jeder einmal, Stufe für Stufe (für ueberlauf.mjs)
export function alleStatKeys() {
  const out = [];
  for (let no = 1; no <= 8; no++) for (const it of vorrat(no, VZ_BEREICH[1])) {
    const s = statOf(no, it);
    if (!out.includes(s)) out.push(s);
  }
  return out;
}
