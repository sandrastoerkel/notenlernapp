// Notensatz eines Akkords als Säule ganzer Noten (Welle 13, Schritt 2: unverändert aus dem früheren
// src/packs/akkorde.js hierher gezogen, damit „Dreiklänge“ und spätere Pakete ihn teilen). Rein, ohne DOM.
// Schritt 6 ergänzt hier den Vierklang (Sekunde im Akkord, vier Vorzeichen, Akkordsymbol); die Signatur von
// chordSvg(notes, clef, x, opts) bleibt.
import { N, dia, helm, staffPos } from "./music.js";
import { noteSvg, BOTTOM, S, ACC_DY } from "./staff.js";

const r2 = (v) => Math.round(v * 100) / 100;
const yOf = (p) => BOTTOM - p * (S / 2);

/* ---------- Akkord als Säule ganzer Noten ---------- */

// Maße in Linienabständen (LA) nach Verovio 6.4.1 / Bravura, gemessen an Akkorden aus ganzen Noten
// (Fis-Dur, Es-Dur, c vermindert, Des-Dur-Sextakkord, As-Dur-Quartsextakkord, A-Dur über der Zeile
// und 40 Paaren/Dreiergruppen aus ♯ und ♭ im Abstand Terz bis Septime):
// - Hilfslinien: eine gemeinsame Linie je Lage, 0,27 LA links und 0,25 LA rechts über den Kopf
//   (ganze Note 1,71 LA breit) → halbe Länge 1,12 LA.
// - Vorzeichen: das oberste steht in der ersten Spalte (0,25 LA vor dem Kopf), dann das unterste,
//   zuletzt das mittlere. Ein Vorzeichen weicht nach links aus, wenn es einem schon gesetzten zu nahe
//   kommt; zwischen zwei Spalten bleiben 0,16 LA.
const HEAD_HALF = 10.28; // halbe Breite der ganzen Note (staff.js, OPEN_HEADS[1])
const LEDGER_HALF = r2(1.12 * S);
const ACC_GAP = 0.25 * S; // Abstand des ersten Vorzeichens zum Kopf
// Noto Music bei 44px (staff.js): rechte Kante der Glyphe ab x und Breite der Tinte
const ACC_RIGHT = { sharp: 12.1, flat: 11.0 };
const ACC_W = { sharp: 9.84, flat: 8.76 };
// Bravura ist etwas breiter als Noto Music; teilweise Einrückungen werden mit diesem Verhältnis übernommen
const WIDTH_RATIO = 0.82;
// Hilfslinien-Freiraum wie in staff.js (ACC_LEDGER_SHIFT): ragt ein Vorzeichen der ersten Spalte senkrecht
// in eine Hilfslinie des Akkords, rückt es 1,9 (0,16 LA) weiter nach links. Verovio 6.4.1/Bravura,
// nachgemessen am 06.11.2026 (cis'-e'-gis', c'-eis'-g', E-Gis-H, a''-cis'''-e''', ces'-g', as''-c''',
// ges''-b'', fes''-a'', his'' über f''): ♯ 1,24 → 1,39 LA, ♭ 1,15 → 1,29 LA (linke Kante zur Kopfkante).
// ♯ ist symmetrisch und berührt Hilfslinien bis zwei halbe Stufen darüber oder darunter; ♭ reicht nach
// oben, es berührt Hilfslinien auf seiner Stufe und bis zwei halbe Stufen darüber (es'' unter a'' und
// es' über c' bleiben frei).
const ACC_LEDGER_SHIFT = 1.9;
export const accTouchesLedger = (kind, p, q) => (kind === "sharp" ? Math.abs(q - p) <= 2 : q - p >= 0 && q - p <= 2);

// Wie weit muss das Vorzeichen `low` (tiefer) gegenüber `up` (höher) ausweichen?
// d = Abstand in halben Stufen. Ergebnis: { full: Lücke in LA } (ganz links daneben),
// { part: Einrückung in LA } (rechte Kanten um so viel versetzt) oder null (gleiche Spalte).
// Werte aus Verovio (Bravura): Tabelle im Kommentar oben, Messung vom 06.11.2026.
export function accClash(up, low, d) {
  if (up === "sharp" && low === "sharp") return d <= 3 ? { full: 0.16 } : d === 4 ? { full: 0 } : d === 5 ? { full: -0.13 } : null;
  if (up === "flat" && low === "sharp") return d <= 3 ? { full: 0.16 } : d === 4 ? { full: 0 } : null;
  if (up === "sharp" && low === "flat") return d <= 3 ? { full: 0.16 } : d === 4 ? { full: 0.03 } : d === 5 ? { part: 0.51 } : d === 6 ? { part: 0.37 } : null;
  // beide ♭: der Bauch des unteren passt teilweise unter das obere
  return d <= 2 ? { full: 0.16 } : d <= 5 ? { part: 0.41 } : null;
}

// Rechte Kanten der Vorzeichen relativ zur Kopfmitte. accs: [{ p, kind }] (beliebige Reihenfolge).
// Liefert dieselben Objekte mit r (rechte Kante, negativ = links vom Kopf).
// ledgers: Stufen der Hilfslinien des Akkords (z. B. [-2]); berührte Vorzeichen halten Abstand.
export function placeAccidentals(accs, ledgers = []) {
  const sorted = accs.slice().sort((a, b) => b.p - a.p);
  // Reihenfolge: oberstes, unterstes, dann von außen nach innen
  const order = [];
  let i = 0, j = sorted.length - 1;
  while (i <= j) { order.push(sorted[i++]); if (i <= j) order.push(sorted[j--]); }
  const placed = [];
  for (const a of order) {
    let r = -HEAD_HALF - ACC_GAP - (ledgers.some((q) => accTouchesLedger(a.kind, a.p, q)) ? ACC_LEDGER_SHIFT : 0);
    for (const b of placed) {
      const up = a.p > b.p ? a : b, low = a.p > b.p ? b : a;
      const c = accClash(up.kind, low.kind, Math.abs(a.p - b.p));
      if (!c) continue;
      // Teilweise einrücken darf nur das tiefere Zeichen; muss das höhere ausweichen, geht es ganz daneben
      const full = c.full !== undefined ? c.full : a.p > b.p ? 0.16 : null;
      const bound = full !== null ? b.r - ACC_W[b.kind] - full * S : b.r - c.part * S * WIDTH_RATIO;
      r = Math.min(r, bound);
    }
    a.r = r2(r);
    placed.push(a);
  }
  return accs;
}

// Vorzeichen eines Buchstabens in der Vorzeichnung (sig ♯ positiv, ♭ negativ)
const SHARP_ORDER = ["F", "C", "G", "D", "A", "E", "H"];
const FLAT_ORDER = ["H", "E", "A", "D", "G", "C", "F"];
export const keyAcc = (letter, sig) => (sig > 0 ? (SHARP_ORDER.indexOf(letter) < sig ? 1 : 0) : sig < 0 ? (FLAT_ORDER.indexOf(letter) < -sig ? -1 : 0) : 0);

// Akkord: ganze Noten übereinander an x, eine gemeinsame Hilfslinien-Reihe, Vorzeichen versetzt.
// opts.keySig: Vorzeichnung; Töne, die ihr entsprechen, bekommen kein Vorzeichen.
// Abweichungen von der Vorzeichnung (Auflösungszeichen) kommen in diesem Paket nicht vor.
export function chordSvg(notes, clef, x, opts = {}) {
  const sig = opts.keySig || 0;
  const ps = notes.map((n) => staffPos(n, clef));
  let s = `<g class="chord">`;
  const lo = Math.min(...ps), hi = Math.max(...ps), ledgers = [];
  for (let q = -2; q >= lo; q -= 2) ledgers.push(q);
  for (let q = 10; q <= hi; q += 2) ledgers.push(q);
  for (const q of ledgers) s += `<line class="ledger" x1="${r2(x - LEDGER_HALF)}" x2="${r2(x + LEDGER_HALF)}" y1="${yOf(q)}" y2="${yOf(q)}"/>`;
  const accs = [];
  notes.forEach((n, i) => {
    if (n.acc !== keyAcc(n.letter, sig)) {
      if (n.acc === 0) throw new Error("Auflösungszeichen nicht vorgesehen: " + helm(n));
      accs.push({ p: ps[i], kind: n.acc > 0 ? "sharp" : "flat" });
    }
    // Kopf aus staff.js ohne eigene Hilfslinien und ohne Vorzeichen
    s += noteSvg(N(n.letter, n.octave, 0), clef, x, "", { value: 1 }).replace(/<line class="ledger"[^>]*\/>/g, "");
  });
  placeAccidentals(accs, ledgers).forEach((a) => {
    s += `<text class="acc" x="${r2(x + a.r - ACC_RIGHT[a.kind])}" y="${yOf(a.p) + ACC_DY[a.kind]}">${a.kind === "sharp" ? "♯" : "♭"}</text>`;
  });
  return s + "</g>";
}

// Tiefster Ton in die Lage −2 bis 4 der Zeile (Violin c' bis h', Bass E bis d): höchstens eine Hilfslinie unten
export function placeLow(letter, acc, clef) {
  const base = clef === "treble" ? 30 : 18;
  for (let o = 1; o <= 6; o++) {
    const p = dia(N(letter, o)) - base;
    if (p >= -2 && p <= 4) return N(letter, o, acc);
  }
  return null;
}
