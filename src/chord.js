// Notensatz eines Akkords als Säule ganzer Noten (Welle 13, Schritt 2: unverändert aus dem früheren
// src/packs/akkorde.js hierher gezogen, damit „Dreiklänge“ und spätere Pakete ihn teilen). Rein, ohne DOM.
// Schritt 6: Vierklang (Sekunde im Akkord, bis zu vier Vorzeichen in einer Säule) und Akkordsymbol über der Zeile
// (symbolSvg). Die Signatur von chordSvg(notes, clef, x, opts) bleibt; Akkorde ohne Sekunde sehen aus wie vorher.
import { N, dia, helm, staffPos } from "./music.js";
import { noteSvg, TOP, BOTTOM, S, ACC_DY } from "./staff.js";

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

/* ---------- Vierklang: Sekunde im Akkord, Vorzeichen vor versetzten Köpfen (Welle 13, Schritt 6) ----------
   Gemessen am 30.11.2026 mit Verovio 6.4.1 und Bravura (Python-Paket verovio 6.4.1, 180 Einheiten pro LA) an allen
   240 Säulen der Stufen 11 bis 16 bei vz 7 in beiden Schlüsseln (120 Vierklänge, 120 Dreitonsäulen der Stufe 12)
   und 29 zusätzlichen Säulen (Gleichstand, Hilfslinien an versetzten Köpfen, ♯/♭ in jedem Abstand zu einem
   versetzten Kopf). Glyphen-Maße aus Verovios Bravura.xml (Aussparungen cutOutNE/NW/SE/SW), die Tinte von Noto Music
   mit fontTools in Streifen von 20/1000 em ausgelesen (je Streifen die äußerste Kante).
   - Richtung: Ganze Noten haben keinen Hals, gesetzt wird wie mit einem gedachten Hals (so setzt es Verovio). Er
     zeigt nach unten, wenn der höchste Ton weiter über der Mittellinie liegt als der tiefste darunter,
     sonst nach oben (Gleichstand: oben, gemessen an g'–a'–c''–d''). Alle 240 Säulen stimmen mit dieser Regel.
   - Hals oben: von unten nach oben rückt der obere Ton einer Sekunde nach rechts, Hals unten: von oben nach unten der
     untere nach links – jeweils nur, wenn sein Nachbar nicht schon versetzt ist (c'–d'–f'–g': d' und g' rechts).
     Die übrigen Köpfe bleiben in ihrer Spalte an x.
   - Versatz 284 Einheiten = 1,578 LA bei 303 breitem Kopf: die Köpfe überlappen 19 Einheiten (0,106 LA). Unser Kopf
     ist 20,56 breit; bei gleicher Überlappung (0,106 · 12 = 1,27) ist der Versatz 19,29.
   - Hilfslinien reichen über alle Köpfe, die sie brauchen, auf beiden Seiten 0,27 LA hinaus (h–c'–e': −48 bis 634,
     g''–a''–h'' mit a'' links: ebenso); eine Hilfslinie nur für die Spalte an x bleibt, wie sie war.
   - Vorzeichen: jedes steht zuerst 0,25 LA vor seinem eigenen Kopf (auch vor einem versetzten), muss dann Abstand
     halten zu jedem Kopf, der weiter links steht als sein eigener, und zu den schon gesetzten Vorzeichen (accClash,
     unverändert). Abstand zu einem Kopf: waagrecht 0,25 LA (45 Einheiten), gerechnet wie bei Verovio mit Rechtecken
     und Aussparungen (Kopf: cutOutNW; ♯: die Querbalken ragen rechts über den Strich; ♭: oben nur der Strich, unten
     der schmale Bauch). Senkrecht zählt ein Kopf schon, wenn er dem Vorzeichen näher als VM kommt: Verovio rückte
     bei 0,10–0,11 LA Lücke (♯ eine Quarte neben dem Kopf) und rückte nicht bei 0,24 LA (♭ eine Quinte unter dem Kopf),
     0,30 LA und 0,61 LA; mit unseren Glyphen sind dieselben Fälle 0,09–0,13 bzw. 0,20–0,34 LA → VM 0,16 LA.
     So bleibt ein Vorzeichen neben seinem Kopf, wenn der versetzte Kopf weit genug darunter oder darüber liegt
     (a'–h'–d''–fis'' mit a' links: das ♯ vor fis'' steht über a', wie bei Verovio).
     Ergebnis: alle 240 Säulen haben dieselben Seiten der Köpfe, dieselbe Spaltenfolge der Vorzeichen und dieselben
     eingerückten Vorzeichen wie bei Verovio; die rechten Kanten liegen bis 0,5 LA weiter rechts, weil ♯ und ♭ von
     Noto Music je 0,17 LA schmaler sind als in Bravura (Tabelle der Referenz in test/chord.test.js).
   - Hilfslinien vor versetzten Köpfen: dieselbe Regel wie in der Spalte an x (accTouchesLedger, 1,9 weiter links),
     gerechnet ab dem linken Ende der Hilfslinie; liegt die Linie weiter links als die Spalte an x, hält auch der
     Strich des ♭ und jeder Teil des ♯ Abstand von ihr. Das kommt in den Vorräten nicht vor (kein versetzter Kopf auf
     oder jenseits einer Hilfslinie); einzige Abweichung von Verovio unter den 29 Zusatzsäulen: fes'' unter dem links
     versetzten h'' (f''♭–a''–h''–c''') – Verovio rückt das ♭ halb unter den Kopf, wir setzen es links daneben.
   - Gegenprobe im Browser: alle 240 Säulen bei 320 und 420 px, jedes Vorzeichen, jeder Kopf, jede Hilfslinie mit
     der echten Schrift einzeln gezeichnet (8-fach): keine Überdeckung, nichts ragt aus der Zeile. */
export const SECOND_SHIFT = r2(2 * HEAD_HALF - 0.106 * S);
const VM = 0.16 * S;
// Rechte Kante der Tinte in Streifen (y ab der Linie bzw. dem Zwischenraum, nach unten positiv), als Abstand zur
// rechten Kante r des Vorzeichens; Noto Music bei 44px, Grundlinie ACC_DY unter der Linie (staff.js).
const ACC_RECTS = {
  // Strich bis 226/1000 em (u −247…509), die beiden Querbalken bis 275 (u −40…100 und 220…340)
  sharp: [{ y1: -16.4, y2: 16.87, off: -2.16 }, { y1: -8.96, y2: -3.68, off: 0 }, { y1: 1.6, y2: 7.76, off: 0 }],
  // Strich bis 81 (u 280…615), Bauch bis 249 (u 40…280), unten schmal bis 150 (u −55…40)
  flat: [{ y1: -21.56, y2: -6.82, off: -7.44 }, { y1: -6.82, y2: 3.74, off: -0.04 }, { y1: 3.74, y2: 7.92, off: -4.4 }],
};
// Ganzer Kopf (halbe Höhe 6,06) als Rechtecke wie Bravura noteheadWhole: oben links (cutOutNW 0,17/1,688 der
// Breite, ab 0,33/0,5 der halben Höhe) ausgespart. Liefert [{ y1, y2, left }] relativ zur Kopfmitte.
const HEAD_RY = 6.06;
const HEAD_RECTS = [
  { y1: -HEAD_RY, y2: -r2((0.33 / 0.5) * HEAD_RY), left: -HEAD_HALF + r2((0.17 / 1.688) * 2 * HEAD_HALF) },
  { y1: -r2((0.33 / 0.5) * HEAD_RY), y2: HEAD_RY, left: -HEAD_HALF },
];
const LEDGER_W = 1.6; // css/style.css .ledger
// Hilfslinien-Abstand wie in der Spalte an x: rechte Kante 1,74 vor dem linken Ende (−10,28 − 3 − 1,9 = −13,44 − 1,74)
const LEDGER_CLEAR = r2(HEAD_HALF + ACC_GAP + ACC_LEDGER_SHIFT - LEDGER_HALF);

// Gedachter Hals: true = nach oben (siehe oben). ps: Lagen der Köpfe (Mittellinie = 4).
export const stemUp = (ps) => Math.max(...ps) - 4 <= 4 - Math.min(...ps);
// Seite jedes Kopfs (in der Reihenfolge von ps): 0 = Spalte an x, 1 = rechts daneben, −1 = links daneben.
export function headSides(ps) {
  const up = stemUp(ps);
  const order = ps.map((p, i) => i).sort((a, b) => (up ? ps[a] - ps[b] : ps[b] - ps[a]));
  const side = ps.map(() => 0);
  for (let k = 1; k < order.length; k++) {
    const i = order[k], j = order[k - 1];
    if (Math.abs(ps[i] - ps[j]) === 1 && side[j] === 0) side[i] = up ? 1 : -1;
  }
  return side;
}

// Schranke für die rechte Kante r eines Vorzeichens (Linie bzw. Zwischenraum bei y) vor einem Kopf mit Mitte
// (hx, hy): r ≤ Ergebnis, oder Infinity, wenn sich die beiden senkrecht nicht nahekommen.
function headBound(kind, y, hx, hy) {
  let b = Infinity;
  for (const a of ACC_RECTS[kind]) for (const h of HEAD_RECTS) {
    if (y + a.y2 + VM > hy + h.y1 && y + a.y1 - VM < hy + h.y2) b = Math.min(b, hx + h.left - ACC_GAP - a.off);
  }
  return b;
}
// Schranke vor einer Hilfslinie auf der Höhe ly, die links bei x1 beginnt: Teile des Vorzeichens, die die Linie
// schneiden, bleiben LEDGER_CLEAR vor ihr (nur für Hilfslinien links der Spalte an x).
function ledgerBound(kind, y, ly, x1) {
  let b = Infinity;
  for (const a of ACC_RECTS[kind]) {
    if (y + a.y2 > ly - LEDGER_W / 2 && y + a.y1 < ly + LEDGER_W / 2) b = Math.min(b, x1 - LEDGER_CLEAR - a.off);
  }
  return b;
}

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

// Rechte Kanten der Vorzeichen relativ zur Kopfmitte. accs: [{ p, kind, dx }] (beliebige Reihenfolge; dx = Versatz
// des eigenen Kopfs, Standard 0). Liefert dieselben Objekte mit r (rechte Kante, negativ = links vom Kopf).
// ledgers: Stufen der Hilfslinien des Akkords (z. B. [-2]); berührte Vorzeichen halten Abstand.
// opts (Vierklang, Schritt 6): heads [{ p, dx }] alle Köpfe der Säule, spans { [q]: x1 } linkes Ende jeder
// Hilfslinie relativ zu x (Standard −LEDGER_HALF). Ohne versetzte Köpfe wie vorher.
export function placeAccidentals(accs, ledgers = [], opts = {}) {
  const heads = opts.heads || [], spans = opts.spans || {};
  const yAt = (p) => -p * (S / 2);
  const sorted = accs.slice().sort((a, b) => b.p - a.p);
  // Reihenfolge: oberstes, unterstes, dann von außen nach innen
  const order = [];
  let i = 0, j = sorted.length - 1;
  while (i <= j) { order.push(sorted[i++]); if (i <= j) order.push(sorted[j--]); }
  const placed = [];
  for (const a of order) {
    const dx = a.dx || 0;
    let r = dx - HEAD_HALF - ACC_GAP;
    for (const q of ledgers) {
      const x1 = spans[q] === undefined ? -LEDGER_HALF : spans[q];
      if (accTouchesLedger(a.kind, a.p, q)) r = Math.min(r, x1 + LEDGER_HALF - HEAD_HALF - ACC_GAP - ACC_LEDGER_SHIFT);
      if (x1 < -LEDGER_HALF) r = Math.min(r, ledgerBound(a.kind, yAt(a.p), yAt(q), x1));
    }
    // Köpfe weiter links als der eigene (links versetzt, bzw. die Spalte an x vor einem rechts versetzten Kopf)
    for (const h of heads) if (h.dx < dx) r = Math.min(r, headBound(a.kind, yAt(a.p), h.dx, yAt(h.p)));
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

// Akkord: ganze Noten übereinander an x, eine gemeinsame Hilfslinien-Reihe, Vorzeichen versetzt. Köpfe im
// Sekundabstand stehen nebeneinander (headSides), die Spalte an x bleibt.
// opts.keySig: Vorzeichnung; Töne, die ihr entsprechen, bekommen kein Vorzeichen.
// Abweichungen von der Vorzeichnung (Auflösungszeichen) kommen in diesem Paket nicht vor.
// Satz der Säule ohne SVG: Lagen, Versatz der Köpfe, Hilfslinien und gesetzte Vorzeichen (rechte Kante a.r relativ
// zur Spalte an x). Gemeinsam für chordSvg und symbolSvg (Abstand des Symbols zu den Vorzeichen).
function chordLayout(notes, clef, sig) {
  const ps = notes.map((n) => staffPos(n, clef));
  const dxs = headSides(ps).map((sd) => (sd ? sd * SECOND_SHIFT : 0));
  const lo = Math.min(...ps), hi = Math.max(...ps), ledgers = [], spans = {};
  for (let q = -2; q >= lo; q -= 2) ledgers.push(q);
  for (let q = 10; q <= hi; q += 2) ledgers.push(q);
  for (const q of ledgers) {
    // über alle Köpfe, die die Linie brauchen (auf ihr oder jenseits von ihr)
    const ds = dxs.filter((d, i) => (q < 0 ? ps[i] <= q : ps[i] >= q));
    spans[q] = { d1: Math.min(...ds), d2: Math.max(...ds) };
  }
  const accs = [];
  notes.forEach((n, i) => {
    if (n.acc !== keyAcc(n.letter, sig)) {
      if (n.acc === 0) throw new Error("Auflösungszeichen nicht vorgesehen: " + helm(n));
      accs.push({ p: ps[i], kind: n.acc > 0 ? "sharp" : "flat", dx: dxs[i] });
    }
  });
  const x1s = Object.fromEntries(ledgers.map((q) => [q, spans[q].d1 - LEDGER_HALF]));
  const placed = placeAccidentals(accs, ledgers, { heads: ps.map((p, i) => ({ p, dx: dxs[i] })), spans: x1s });
  return { ps, dxs, ledgers, spans, accs: placed };
}

export function chordSvg(notes, clef, x, opts = {}) {
  const { dxs, ledgers, spans, accs } = chordLayout(notes, clef, opts.keySig || 0);
  let s = `<g class="chord">`;
  for (const q of ledgers) {
    s += `<line class="ledger" x1="${r2(x + spans[q].d1 - LEDGER_HALF)}" x2="${r2(x + spans[q].d2 + LEDGER_HALF)}" y1="${yOf(q)}" y2="${yOf(q)}"/>`;
  }
  notes.forEach((n, i) => {
    // Kopf aus staff.js ohne eigene Hilfslinien und ohne Vorzeichen
    s += noteSvg(N(n.letter, n.octave, 0), clef, x + dxs[i], "", { value: 1 }).replace(/<line class="ledger"[^>]*\/>/g, "");
  });
  accs.forEach((a) => {
    s += `<text class="acc" x="${r2(x + a.r - ACC_RIGHT[a.kind])}" y="${yOf(a.p) + ACC_DY[a.kind]}">${a.kind === "sharp" ? "♯" : "♭"}</text>`;
  });
  return s + "</g>";
}

/* ---------- Akkordsymbol über der Zeile ---------- */

// Akkordsymbol (H7, B7, Fis7 …) über der Zeile, linksbündig mit dem Kopf der Säule an x (wie Akkordsymbole über
// Noten üblich stehen). Schrift der Beschriftungen (Outfit 700, css/style.css .dk-satz-symbol, 16px). Gemessen im
// Chrome bei 320 und 420 px (30.11.2026, alle 15 Symbole über allen Säulen der Stufen 11 und 15 bei vz 7, Tinte
// pixelgenau): y 2,0 bis 13,75, x ab x − 9,8 bis höchstens x + 26,5 (Ges7). Der Kopf eines Tons in Lage 10 (erste
// Hilfslinie über der Zeile) beginnt bei y 15,94 – 2,1 frei; ein ♭/♯ vor ihm endet links vor dem Symbol (3,25
// frei, Des7 im Bassschlüssel mit ces'). Die Zeile bleibt 122 hoch (viewBox unverändert), oben bleiben 2,0 frei.
// Mit chord = { notes, clef, keySig } (die Säule darunter, Prüfung Welle 13, Vor-Push B1) rückt das Symbol nach
// rechts, wenn ein Vorzeichen der Säule senkrecht in seine Nähe reicht und waagrecht weniger als SYMBOL_GAP Abstand
// hielte: linke Kante = max(Kopf links, rechte Kante des Vorzeichens + SYMBOL_GAP). Gerechnet mit dem ganzen Kasten
// der Tinte des Vorzeichens (ACC_INK, gemessen am 04.12.2026 in Chrome mit Noto Music, 8-fach) und der kleinsten
// linken Kante der Symbol-Tinte (0,25 ab x des Texts, A7 und As7). In den Vorräten der Welle 13 (Grundstellung, nur
// Stufen 11 und 14, auch in den Umkehrungen) reicht kein Vorzeichen so nah heran: Das Symbol steht dort überall
// wie ohne chord (Test). Die Regel ist eine Sicherung für andere Säulen (symbolXFor, Test mit gesetzten Vorzeichen).
export const SYMBOL_Y = 13.5;
export const SYMBOL_INK = Object.freeze({ top: 2.0, bottom: 13.75, left: 0.25 });
export const SYMBOL_GAP = 1.5;
// Tinte von ♯ und ♭ relativ zur rechten Kante a.r (x) und zur Linie bzw. zum Zwischenraum (y, nach unten positiv)
export const ACC_INK = Object.freeze({
  sharp: { left: r2(2.25 - ACC_RIGHT.sharp), top: r2(-22.38 + ACC_DY.sharp), bottom: r2(10.88 + ACC_DY.sharp) },
  flat: { left: r2(2.25 - ACC_RIGHT.flat), top: r2(-27.12 + ACC_DY.flat), bottom: r2(2.25 + ACC_DY.flat) },
});
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// x des Symbol-Texts über der Säule an x bei gesetzten Vorzeichen accs [{ p, kind, r }] (r wie placeAccidentals)
export function symbolXFor(x, accs = []) {
  let tx = x - HEAD_HALF;
  for (const a of accs) {
    const ink = ACC_INK[a.kind], y = yOf(a.p);
    if (y + ink.top >= SYMBOL_INK.bottom + SYMBOL_GAP || y + ink.bottom <= SYMBOL_INK.top - SYMBOL_GAP) continue;
    tx = Math.max(tx, x + a.r + SYMBOL_GAP - SYMBOL_INK.left);
  }
  return r2(tx);
}
// … für die Säule chord = { notes, clef, keySig } (ohne chord: linksbündig mit dem Kopf)
export const symbolX = (x, chord) => symbolXFor(x, chord && chord.notes ? chordLayout(chord.notes, chord.clef, chord.keySig || 0).accs : []);
export function symbolSvg(text, x, chord) {
  return `<text class="dk-satz-symbol" x="${symbolX(x, chord)}" y="${SYMBOL_Y}">${esc(text)}</text>`;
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

/* ---------- Notenzeile mit mehreren Akkorden (Welle Kadenz, AP 1; PLAN Welle Kadenz, Abschnitt 5) ---------- */

// Ganze Noten in einer Zeile, ein dünner Taktstrich nach jedem Akkord (der letzte am Ende der Linien), keine Taktangabe,
// kein Schlussstrich. Feste Säulen und feste Breite für alle Tonarten (Platz für 7 Vorzeichen in der Vorzeichnung: das
// letzte beginnt bei x 136 im Violin-, 139,5 im Bassschlüssel), damit die Zeile von Aufgabe zu Aufgabe gleich groß
// bleibt. Taktstriche bei x + KADENZ_STEP / 2; der letzte = Ende der Linien bei KADENZ_W − 18 (staffSvg: W − X1).
// Auf KADENZ_X, KADENZ_W und SYMBOL_Y verlassen sich Vorführung 7 und Lerntafel 3 (Marken und Stufen unter den Säulen
// nur über KADENZ_X); wer die Werte nach einer Messung ändert, ändert nur diese Konstanten.
// Gemessen am 15.12.2026 (PLAN Welle Kadenz, „Umgesetzt AP 1“): alle 90 Zeilen bei vz 7 (15 Tonarten × 2 Schlüssel ×
// ganz / Lücke IV / Lücke V) in Chromium mit den Schriften der App, Tinte 4-fach.
export const KADENZ_STEP = 56;
export const KADENZ_X = Object.freeze([180, 236, 292, 348]);
export const KADENZ_W = 394;
// Taktstrich wie notenwerte.barlineSvg (1,8 stark, TOP bis BOTTOM; ein Test gleicht beide ab)
export const barSvg = (x) => `<line class="staff-line barline" x1="${x}" x2="${x}" y1="${TOP}" y2="${BOTTOM}" style="stroke-width:1.8"/>`;
// chords: Einträge { notes, symbol? } oder null (Lücke), höchstens KADENZ_X.length; opts { keySig, gap: "?" | "", bars }
// (Voreinstellung gap "?", bars true). Jeder Akkord über chordSvg, jedes Symbol über symbolSvg (mit der Säule darunter);
// die Lücke bekommt kein Akkord, sondern gap als <text class="kd-luecke"> an symbolX(x) und SYMBOL_Y. Rückgabe: der
// Inhalt für staffSvg(clef, …, { keySig, width: KADENZ_W }).
export function chordRowSvg(chords, clef, opts = {}) {
  if (!Array.isArray(chords) || chords.length < 1 || chords.length > KADENZ_X.length) throw new Error("chordRowSvg: 1 bis " + KADENZ_X.length + " Akkorde");
  const keySig = opts.keySig || 0, gap = opts.gap === undefined ? "?" : String(opts.gap), bars = opts.bars !== false;
  let s = "";
  chords.forEach((c, i) => {
    const x = KADENZ_X[i];
    if (c && Array.isArray(c.notes) && c.notes.length) {
      s += chordSvg(c.notes, clef, x, { keySig });
      if (c.symbol) s += symbolSvg(c.symbol, x, { notes: c.notes, clef, keySig });
    } else if (gap) s += `<text class="kd-luecke" x="${symbolX(x)}" y="${SYMBOL_Y}">${esc(gap)}</text>`;
    if (bars) s += barSvg(x + KADENZ_STEP / 2);
  });
  return s;
}
