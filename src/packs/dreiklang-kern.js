// Rechenkern des Pakets „Dreiklänge“ (Welle 13, PLAN Abschnitt 12 „Rechenkern“): Vorräte je Stufe und
// Tonarten-Auswahl vz, Terzen, Schichtung, Stellung, Dominantseptakkord, Akkordsymbol, statKeys. Rein, ohne DOM und
// ohne Spielstand (die Auswahl vz kommt als Zahl; die Stufen lesen sie über vzOf aus klasse.js). In Schritt 2
// fertig gebaut; die Schritte 3 bis 5 benutzen ihn nur. Alles wird aus music.js gerechnet, nichts von Hand
// hingeschrieben (Tests in test/packs/dreiklang.test.js).
import {
  N, LETTERS, dia, midi, pc, gName, triad, invert, INVERSIONS, TRIAD_TYPES, MAJOR_KEYS, majorScale, fifthDown,
  degreeTriad, ROMAN, triadName, intervalNumber,
} from "../music.js";
import { placeLow } from "../chord.js";

/* ---------- Namen ---------- */

// Aufschriften der Knöpfe „Welche Stellung?“ (Welle 10, A4): „Stellung“ ist der Fachbegriff für die Umkehrung,
// „Lage“ meint beim Akkord den Abstand der Oberstimme. Die kurzen Namen stehen in INVERSIONS (music.js).
export const INVERSION_LABELS = ["Grundstellung", "Sextakkord (1. Umkehrung)", "Quartsextakkord (2. Umkehrung)"];
// Stellungen des Dominantseptakkords (Entscheidung 3): welcher Ton der Schichtung unten liegt
export const D7_STELLUNGEN = ["Grundstellung", "Quintsextakkord", "Terzquartakkord", "Sekundakkord"];
export const D7_LABELS = ["Grundstellung", "Quintsextakkord (1. Umkehrung)", "Terzquartakkord (2. Umkehrung)", "Sekundakkord (3. Umkehrung)"];
// Dreiklangstyp der leitereigenen Stufen in Dur: I Dur, II Moll, III Moll, IV Dur, V Dur, VI Moll, VII vermindert
export const DEGREE_TYPES = ["dur", "moll", "moll", "dur", "dur", "moll", "vermindert"];
export const TYPE_NAMES = Object.fromEntries(Object.entries(TRIAD_TYPES).map(([k, t]) => [k, t.name]));
// Typen je Stufe 1 bis 4
export const TYPEN_DUR_MOLL = ["dur", "moll"];
export const TYPEN_ALLE = ["dur", "moll", "vermindert", "uebermaessig"];

// Bezeichnung eines Dreiklangs im Fließtext: „C-Dur-Dreiklang“, „verminderter Dreiklang auf h“
export function triadLabel(root, type) {
  if (type === "dur" || type === "moll") return triadName(root, type) + "-Dreiklang";
  return (type === "vermindert" ? "verminderter" : "übermäßiger") + " Dreiklang auf " + gName(root).toLowerCase();
}

// Dur-Tonart mit sig Vorzeichen (♯ positiv, ♭ negativ)
export const keyBySig = (sig) => MAJOR_KEYS.find((k) => k.sig === sig);
export const sigLabel = (sig) => (sig === 0 ? "keine Vorzeichen" : `${Math.abs(sig)} ${sig > 0 ? "♯" : "♭"}`);

/* ---------- Tonarten-Auswahl ---------- */

// Gültige Werte von vz wie in klasse.js (VZ_MIN … VZ_MAX); ein anderer Wert gilt als 4 (VZ_STANDARD). Hier als
// eigene Zahlen, damit der Kern ohne klasse.js auskommt (ein Test gleicht sie ab).
export const VZ_BEREICH = [2, 7];
export const VZ_VOR = 4;
const vzGueltig = (vz) => (Number.isInteger(vz) && vz >= VZ_BEREICH[0] && vz <= VZ_BEREICH[1] ? vz : VZ_VOR);
// Dur-Tonarten bis vz Vorzeichen in der Reihenfolge C, G, D … (♯), dann F, B, Es … (♭) – bei vz 4 genau die
// Reihenfolge der früheren Stufe „Stufenakkorde in Dur“ (Startkarte: Aufgabe 12 = VI. Stufe in G-Dur)
export const tonarten = (vz = VZ_VOR) => {
  const n = vzGueltig(vz);
  return [0, ...Array.from({ length: n }, (_, i) => i + 1), ...Array.from({ length: n }, (_, i) => -(i + 1))].map(keyBySig);
};
// Stufen, deren Vorrat von vz abhängt (alle Stufen mit Tonart; Satz auf der Seite „Für Lehrkräfte“: 9 bis 16)
export const STUFEN_MIT_VZ = Object.freeze([9, 10, 11, 12, 13, 14, 15, 16]);

/* ---------- Dreiklänge (Stufen 1 bis 8) ---------- */

// Schreibweisen, die erst später vorkommen sollen (Eis, His, Fes, Ces)
const RARE = (n) => (n.acc === 1 && (n.letter === "E" || n.letter === "H")) || (n.acc === -1 && (n.letter === "F" || n.letter === "C"));
const ROOTS = [
  N("C", 4), N("D", 4), N("E", 4), N("F", 4), N("G", 4), N("A", 4), N("H", 4),
  N("F", 4, 1), N("C", 4, 1), N("H", 4, -1), N("E", 4, -1), N("A", 4, -1), N("D", 4, -1),
];
export const CLEFS = ["treble", "bass"];

// Töne so verschieben, dass der tiefste in der Lage −2 bis 4 der Zeile liegt (placeLow)
function setzeTief(notes, clef) {
  const low = placeLow(notes[0].letter, notes[0].acc, clef);
  const shift = low.octave - notes[0].octave;
  return notes.map((n) => N(n.letter, n.octave + shift, n.acc));
}

// Alle Dreiklänge der Typen, gesetzt in den Schlüsseln; inv = Stellung (0 Grundstellung, 1 Sext-, 2 Quartsextakkord)
function triadPool(types, invs = [0]) {
  const out = [];
  for (const clef of CLEFS) for (const type of types) for (const r of ROOTS) {
    const base = triad(r, type);
    if (!base || base.some(RARE)) continue;
    for (const inv of invs) {
      const notes = setzeTief(invert(base, inv), clef);
      out.push({ clef, type, root: notes[(3 - inv) % 3], inv, notes, key: `${clef}|${type}|${gName(r)}|${inv}`, task: `${type}|${gName(r)}|${inv}` });
    }
  }
  return out;
}

/* ---------- Stufendreiklänge (Stufen 9, 10) ---------- */

function stufenPool(vz) {
  const out = [];
  for (const clef of CLEFS) for (const k of tonarten(vz)) for (let deg = 1; deg <= 7; deg++) {
    const notes = setzeTief(degreeTriad(k.tonic, deg), clef);
    out.push({ clef, k, deg, type: DEGREE_TYPES[deg - 1], root: notes[0], notes, key: `${clef}|${k.sig}|${deg}`, task: `${k.sig}|${deg}` });
  }
  return out;
}

/* ---------- Dominantseptakkord (Stufen 11 bis 16) ---------- */

// Die vier Töne des Dominantseptakkords der Dur-Tonart k in Grundstellung: der Dreiklang der V. Stufe
// (degreeTriad) und darüber die IV. Stufe der Tonleiter (Septime). Oktave wie degreeTriad (ab der Tonleiter von
// k.tonic).
export function d7(k) {
  const sc = majorScale(k.tonic);
  const tone = (i) => { const n = sc[i % 7]; return N(n.letter, n.octave + Math.floor(i / 7), n.acc); };
  return [...degreeTriad(k.tonic, 5), tone(10)];
}
// Akkordsymbol mit deutschem Buchstaben (Entscheidung 5): G7, H7, B7, Fis7, Es7 …
export const symbol = (root) => gName(root) + "7";
// Dur-Tonart, deren V. Stufe root ist (eine Quinte tiefer); null, wenn es sie nicht gibt (über 7 Vorzeichen)
export function tonartVon(root) {
  const t = fifthDown(root);
  return t ? MAJOR_KEYS.find((k) => k.tonic.letter === t.letter && k.tonic.acc === t.acc) || null : null;
}
// Vier Dur-Tonarten, die im Quintenzirkel nebeneinanderliegen und k enthalten (ein zufälliges Fenster), in der
// Reihenfolge des Quintenzirkels (♭-Seite zuerst: … F, C, G, D …). Vier aufeinanderfolgende Vorzeichenzahlen
// enthalten nie zwei gleich klingende Tonarten (die liegen 12 auseinander).
// Seit der Prüfung Welle 13 (Lehrkraft B3): Das Fenster liegt in der Tonarten-Auswahl der Lehrkraft (−vz … vz), sonst
// könnte man Knöpfe ausschließen, die nie richtig sind, und die Antwort ohne Rechnen finden. Es enthält immer die
// Dur-Tonart auf dem Grundton des Akkords (k.sig + 1, z. B. F-Dur zu F7 in B-Dur), wenn sie in der Auswahl liegt –
// der häufigste Fehler. Folge: Die Antwort steht dann nie ganz rechts (nur bei k.sig = vz). Weil vz mindestens 2 ist
// (VZ_BEREICH), hat die Auswahl immer mindestens fünf Tonarten, vier Knöpfe passen immer; bei kleinerem vz wären es
// so viele Knöpfe, wie Tonarten in der Auswahl liegen. Ohne vz: bis 7 Vorzeichen.
export function tonartKnoepfe(k, rand = Math.random, vz = VZ_BEREICH[1]) {
  const v = Math.max(Math.abs(k.sig), Number.isInteger(vz) ? vz : VZ_BEREICH[1]);
  const n = Math.min(4, 2 * v + 1), need = k.sig + 1 <= v ? k.sig + 1 : k.sig;
  const lo = Math.max(-v, need - (n - 1)), hi = Math.min(k.sig, v - (n - 1));
  const start = lo + Math.min(hi - lo, Math.floor(rand() * (hi - lo + 1)));
  return Array.from({ length: n }, (_, i) => keyBySig(start + i).name);
}

function d7Pool(vz, invs = [0]) {
  const out = [];
  for (const clef of CLEFS) for (const k of tonarten(vz)) {
    const base = d7(k);
    for (const inv of invs) {
      const notes = setzeTief(invert(base, inv), clef);
      out.push({ clef, k, inv, root: notes[(4 - inv) % 4], notes, key: `${clef}|${k.sig}|${inv}`, task: `${k.sig}|${inv}` });
    }
  }
  return out;
}

// Stufe 12: je Akkord jeder der vier Töne einmal als fehlender (fehlt = Index in notes, Grundstellung)
const fehltPool = (vz) => d7Pool(vz).flatMap((it) => [0, 1, 2, 3].map((fehlt) => ({ ...it, fehlt, key: `${it.key}|${fehlt}`, task: `${it.task}|${fehlt}` })));
// Stufe 14: je Tonart der Akkord in Noten in beiden Schlüsseln (art "noten") und einmal nur das Symbol über der
// leeren Zeile (art "symbol", Violinschlüssel)
const symbolPool = (vz) => [
  ...d7Pool(vz).map((it) => ({ ...it, art: "noten", key: `noten|${it.key}`, task: `noten|${it.task}` })),
  ...d7Pool(vz).filter((it) => it.clef === "treble").map((it) => ({ ...it, art: "symbol", key: `symbol|${it.k.sig}`, task: `symbol|${it.k.sig}` })),
];

/* ---------- Vorrat je Stufe ---------- */

const POOLS = {
  1: () => triadPool(TYPEN_DUR_MOLL), 2: () => triadPool(TYPEN_DUR_MOLL),
  3: () => triadPool(TYPEN_ALLE), 4: () => triadPool(TYPEN_ALLE),
  5: () => triadPool(TYPEN_DUR_MOLL, [0, 1, 2]), 6: () => triadPool(TYPEN_DUR_MOLL, [0, 1, 2]),
  7: () => triadPool(TYPEN_DUR_MOLL, [0, 1, 2]), 8: () => triadPool(TYPEN_DUR_MOLL, [0, 1, 2]),
  9: stufenPool, 10: stufenPool,
  11: (vz) => d7Pool(vz), 12: fehltPool, 13: (vz) => d7Pool(vz), 14: symbolPool,
  15: (vz) => d7Pool(vz, [0, 1, 2, 3]), 16: (vz) => d7Pool(vz, [0, 1, 2, 3]),
};
const cache = new Map();
// Vorrat der Stufe no (1 bis 16) für die Tonarten-Auswahl vz (2 bis 7, sonst 4). Die Stufen 1 bis 8 haben keine
// Tonart, ihr Vorrat hängt nicht von vz ab. Gemerkt: derselbe Aufruf liefert dieselbe Liste (nicht verändern).
// Einträge { clef, notes, root, key, task, … } mit type, inv (Dreiklänge), k, deg (Stufen), k, inv (Dominantseptakkord),
// fehlt (nur Stufe 12), art (nur Stufe 14). task ist key ohne Schlüssel: dieselbe Aufgabe im anderen Schlüssel hat
// denselben task (pick schließt sie direkt danach aus; Prüfung Welle 13, Wissenschaft B1).
export function vorrat(no, vz = VZ_VOR) {
  if (!POOLS[no]) throw new Error("Keine Stufe " + no);
  const v = STUFEN_MIT_VZ.includes(no) ? vzGueltig(vz) : VZ_VOR;
  const id = `${no}|${v}`;
  if (!cache.has(id)) cache.set(id, POOLS[no](v));
  return cache.get(id);
}

/* ---------- Terzen, Schichtung, Stellung ---------- */

const letterIdx = (n) => LETTERS.indexOf(n.letter);

// Die Töne in Terzen von unten (über die Stammtöne wie triadRoot in music.js): Grundton, Terz, Quinte (und Septime).
// Der Grundton steht in der höchsten Oktave, die nicht über dem tiefsten Ton des Akkords liegt; darüber je eine Terz.
// null, wenn sich die Töne nicht in Terzen schichten lassen (oder nicht drei bzw. vier Töne sind).
export function schichtung(notes) {
  if (!Array.isArray(notes) || (notes.length !== 3 && notes.length !== 4)) return null;
  const want = notes.length === 3 ? "0,2,4" : "0,2,4,6";
  const idx = notes.map(letterIdx);
  for (let i = 0; i < notes.length; i++) {
    const rel = idx.map((x) => (x - idx[i] + 7) % 7);
    if (rel.slice().sort().join() !== want) continue;
    const order = rel.map((r, j) => [r, j]).sort((a, b) => a[0] - b[0]).map(([, j]) => notes[j]);
    const lowest = Math.min(...notes.map(dia));
    const root = order[0];
    let oct = Math.floor((lowest - letterIdx(root)) / 7);
    const out = [N(root.letter, oct, root.acc)];
    for (const n of order.slice(1)) {
      const prev = out[out.length - 1];
      let o = prev.octave;
      while (o * 7 + letterIdx(n) <= dia(prev)) o++;
      out.push(N(n.letter, o, n.acc));
    }
    return out;
  }
  return null;
}

// Die Terzen der Schichtung von unten: "gross" (4 Halbtöne) bzw. "klein" (3); null, wenn eine Stelle keine große oder
// kleine Terz ist oder die Töne sich nicht schichten lassen
export const TERZ_TEXT = Object.freeze({ gross: "groß", klein: "klein" });
export function terzen(notes) {
  const s = schichtung(notes);
  if (!s) return null;
  const out = [];
  for (let i = 1; i < s.length; i++) {
    const d = pc(midi(s[i]) - midi(s[i - 1]));
    if (d !== 3 && d !== 4) return null;
    out.push(d === 4 ? "gross" : "klein");
  }
  return out;
}
// „groß – klein“
export const terzenText = (notes) => { const t = terzen(notes); return t ? t.map((x) => TERZ_TEXT[x]).join(" – ") : null; };

// Die Töne von unten nach oben (nach Tonhöhe der Notenzeile)
const vonUnten = (notes) => notes.slice().sort((a, b) => dia(a) - dia(b));
// Alle Drehungen der Schichtung als Namenslisten, die erste ist die Schichtung selbst (C – E – G, E – G – C,
// G – C – E). Die Knöpfe ordnet die Stufe (Schritt 3). null ohne Schichtung.
export function reihenfolgen(notes) {
  const s = schichtung(notes);
  if (!s) return null;
  const names = s.map(gName);
  return names.map((_, i) => [...names.slice(i), ...names.slice(0, i)]);
}
// Intervallzahlen über dem tiefsten Ton, aufsteigend: Grundstellung [3, 5], Sextakkord [3, 6], Quartsextakkord [4, 6];
// Dominantseptakkord [3, 5, 7], [3, 5, 6], [3, 4, 6], [2, 4, 6]
export function ueberBass(notes) {
  const [low, ...rest] = vonUnten(notes);
  return rest.map((n) => intervalNumber(low, n));
}
// Stellung: welcher Ton der Schichtung liegt unten (0 Grundton, 1 Terz, 2 Quinte, 3 Septime); -1 ohne Schichtung
export function stellung(notes) {
  const s = schichtung(notes);
  if (!s) return -1;
  const low = vonUnten(notes)[0];
  return s.findIndex((n) => n.letter === low.letter && n.acc === low.acc);
}

/* ---------- Denkschritte und Arten ---------- */

// Marken der zwei Denkschritte je Art (Vorführungen, Abschnitt 4; Farben violett/grün nach der Reihenfolge)
export const SCHRITTE = Object.freeze({
  terzen: ["1 · Terzen", "2 · Name"],
  stellung: ["1 · Intervalle", "2 · Stellung"],
  grundton: ["1 · Terzen schichten", "2 · Grundton"],
  stufe: ["1 · Stufe", "2 · Dreiklang"],
  bauen: ["1 · Grundton", "2 · Terzen"],
  symbol: ["1 · Akkordsymbol", "2 · Tonart"],
  d7stellung: ["1 · Terzen schichten", "2 · Stellung"],
});
// Art je Stufennummer (die Stufe mit und die ohne Hilfen teilen sich die Art)
export const ART = Object.freeze({
  1: "terzen", 2: "terzen", 3: "terzen", 4: "terzen", 5: "stellung", 6: "stellung", 7: "grundton", 8: "grundton",
  9: "stufe", 10: "stufe", 11: "bauen", 12: "bauen", 13: "symbol", 14: "symbol", 15: "d7stellung", 16: "d7stellung",
});

/* ---------- statKeys (Abschnitt 11) ---------- */

const CLEF_WORT = { treble: "Violin", bass: "Bass" };
const TYP_WORT = { dur: "Dur-Dreiklang", moll: "Moll-Dreiklang", vermindert: "verminderter Dreiklang", uebermaessig: "übermäßiger Dreiklang" };
const GRUNDTON_IN = ["Grundton in Grundstellung", "Grundton im Sextakkord", "Grundton im Quartsextakkord"];
// D7 in Grundstellung mit eigenem Wort: „Grundstellung“ allein wäre in der Liste „Schwache Stellen“ nicht von den
// Dreiklängen zu unterscheiden
const D7_STAT = ["Dominantseptakkord in Grundstellung", "Quintsextakkord", "Terzquartakkord", "Sekundakkord"];
// statKey einer Aufgabe aus dem Vorrats-Eintrag (Gruppe der gewichteten Auswahl). Stufe mit und ohne Hilfen teilen
// sich den Eintrag: 1–4 je Typ und Schlüssel („Dur-Dreiklang (Violin)“), 5–6 je Stellung („Sextakkord (Bass)“),
// 7–8 „Grundton im Sextakkord (Violin)“, 9–10 je Stufe („V. Stufe in Dur“, Schreibweise des Unterrichts wie in den Texten,
// nicht „Stufe V“ neben den Übungsstufen „Stufe 10“; Prüfung Welle 13, Lehrkraft B4), 11–14 je Symbol („G7“), 15–16 je Stellung
// („Quintsextakkord“).
export function statOf(no, item) {
  if (no <= 4) return `${TYP_WORT[item.type]} (${CLEF_WORT[item.clef]})`;
  if (no <= 6) return `${INVERSIONS[item.inv]} (${CLEF_WORT[item.clef]})`;
  if (no <= 8) return `${GRUNDTON_IN[item.inv]} (${CLEF_WORT[item.clef]})`;
  if (no <= 10) return `${ROMAN[item.deg - 1]}. Stufe in Dur`;
  if (no <= 14) return symbol(item.root);
  return D7_STAT[item.inv];
}
