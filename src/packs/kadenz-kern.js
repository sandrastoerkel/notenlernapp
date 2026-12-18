// Rechenkern des Pakets „Kadenz und Akkordsymbole“ (Welle Kadenz, AP 2; PLAN Welle Kadenz, Abschnitte 2, 3 und 6):
// Akkordsymbol, Vorräte je Stufe und Tonarten-Auswahl vz, Kadenz I – IV – V – I je Tonart und Schlüssel, Knöpfe,
// statKeys, Marken der Vorführungen. Rein, ohne DOM und ohne Spielstand (vz kommt als Zahl; die Stufen lesen sie in
// AP 5 über vzOf aus klasse.js). Noch nicht in PACKS (Registrierung in AP 6). Alles wird aus music.js gerechnet,
// nichts von Hand hingeschrieben (Tests in test/packs/kadenz-kern.test.js rechnen unabhängig nach).
import { N, LETTERS, gName, ROMAN, degreeTriad, majorScale, triadTypeOf } from "../music.js";
import { placeLow } from "../chord.js";
import { tonarten, VZ_BEREICH, VZ_VOR } from "./dreiklang-kern.js";

/* ---------- Akkordsymbol ---------- */

// Akkordsymbol mit deutschem Buchstaben (Welle 13, Entscheidung 5) und Moll als „m“ (Sandra 10.12.2026, Punkt 8):
// C, Cm, Fis, Fism, B, Bm, Es, Esm … Nur Dur und Moll; bei einem anderen Typ wirft die Funktion (die VII. Stufe hat
// in diesem Paket kein Symbol, F5).
export function akkordSymbol(root, type) {
  if (type !== "dur" && type !== "moll") throw new Error("Akkordsymbol nur für Dur und Moll: " + type);
  return gName(root) + (type === "moll" ? "m" : "");
}

/* ---------- Tonarten-Auswahl ---------- */

// Alle acht Stufen hängen von vz ab (F4): 1–4 die Dreiklänge der Stufen I–VI der Tonarten der Auswahl, 5–8 die
// Tonarten selbst. Die Skripte und die Zusage Z2 lesen diese Liste (wie STUFEN_MIT_VZ in dreiklang-kern.js).
export const KADENZ_MIT_VZ = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8]);
// Gültige Werte wie in dreiklang-kern.js (VZ_BEREICH, sonst VZ_VOR = 4)
const vzGueltig = (vz) => (Number.isInteger(vz) && vz >= VZ_BEREICH[0] && vz <= VZ_BEREICH[1] ? vz : VZ_VOR);

export const CLEFS = ["treble", "bass"];

// Töne so verschieben, dass der tiefste (in Grundstellung der Grundton) in der Lage −2 bis 4 liegt (placeLow); der
// höchste liegt dann höchstens in Lage 8 (höchstens eine Hilfslinie unten, keine oben)
function setzeTief(notes, clef) {
  const low = placeLow(notes[0].letter, notes[0].acc, clef);
  const shift = low.octave - notes[0].octave;
  return notes.map((n) => N(n.letter, n.octave + shift, n.acc));
}

// Dreiklang der Stufe deg (1 bis 6) von k, gesetzt im Schlüssel, mit Typ ("dur" | "moll") und Symbol
function stufenAkkord(k, deg, clef) {
  const notes = setzeTief(degreeTriad(k.tonic, deg), clef);
  const type = triadTypeOf(notes);
  return { notes, type, root: notes[0], sym: akkordSymbol(notes[0], type) };
}

/* ---------- Kadenz ---------- */

// Stufen der einfachen Kadenz (Sandra 10.12.2026, Punkt 8: I – IV – V – I in Dur, alle Akkorde in Grundstellung)
export const KADENZ_STUFEN = Object.freeze([1, 4, 5, 1]);
// Die Formel „I – IV – V – I“ für alle Texte des Pakets (Titel, Hinweis, Rückmeldung, Hilfen, Vorführung, Lerntafel),
// ganz unteilbar, damit sie bei 320 px nie mitten in der Formel umbricht (Korrektur-AP nach Prüfung AP 7b, B2): vor
// dem Strich ein geschütztes Leerzeichen, nach dem Strich der unsichtbare Wortverbinder U+2060 und ein geschütztes
// Leerzeichen. Nur „\u00a0–\u00a0“ reicht nicht: nach einem Strich darf der Browser auch vor einem geschützten
// Leerzeichen umbrechen (Unicode-Zeilenumbruch, Regel LB12a; in Chromium und WebKit bei 320 px gesehen, „(I – / IV –
// V – I)“). Wie keepTogether in engine.js („as–\u2060c'“). Texte nennen die Formel nur über diese Konstante.
export const FORMEL_STRICH = "\u00a0–\u2060\u00a0";
export const KADENZ_FORMEL = KADENZ_STUFEN.map((d) => ROMAN[d - 1]).join(FORMEL_STRICH);
// Die Kadenz der Dur-Tonart k im Schlüssel clef: chords = vier Akkorde (je drei Noten, Grundstellung, jeder einzeln
// mit placeLow gesetzt), syms = ihre Symbole (alle drei Hauptstufen sind Dur). Der letzte Akkord ist derselbe wie der
// erste.
export function kadenzVon(k, clef) {
  const akk = KADENZ_STUFEN.map((deg) => stufenAkkord(k, deg, clef));
  return { chords: akk.map((a) => a.notes), syms: akk.map((a) => a.sym) };
}

/* ---------- Vorräte (Abschnitt 2 und 6) ---------- */

// Stufen 1–4: die verschiedenen Dur- und Moll-Dreiklänge der Stufen I–VI aller Tonarten der Auswahl (verschieden
// nach Schreibweise, also nach Symbol), beide Schlüssel; je Schlüssel 4 · vz + 6. Reihenfolge: Tonarten wie
// tonarten(vz), darin die Stufen I bis VI, jedes Symbol beim ersten Vorkommen.
function symbolPool(vz) {
  const out = [];
  for (const clef of CLEFS) {
    const seen = new Set();
    for (const k of tonarten(vz)) for (let deg = 1; deg <= 6; deg++) {
      const a = stufenAkkord(k, deg, clef);
      if (seen.has(a.sym)) continue;
      seen.add(a.sym);
      out.push({ clef, type: a.type, root: a.root, notes: a.notes, sym: a.sym, key: `${clef}|${a.sym}`, task: a.sym });
    }
  }
  return out;
}

// Stufen 5–6: jede Stufe I–VI jeder Tonart der Auswahl, beide Schlüssel: 12 · T (T = 2 · vz + 1)
function stufenPool(vz) {
  const out = [];
  for (const clef of CLEFS) for (const k of tonarten(vz)) for (let deg = 1; deg <= 6; deg++) {
    const a = stufenAkkord(k, deg, clef);
    out.push({ clef, k, deg, type: a.type, root: a.root, notes: a.notes, sym: a.sym, key: `${clef}|${k.sig}|${deg}`, task: `${k.sig}|${deg}` });
  }
  return out;
}

// Stufen 7–8: je Tonart und Schlüssel die Kadenz, einmal ohne IV (fehlt 1), einmal ohne V (fehlt 2): 4 · T.
// fehlt ist der Index in chords.
function kadenzPool(vz) {
  const out = [];
  for (const clef of CLEFS) for (const k of tonarten(vz)) {
    const { chords, syms } = kadenzVon(k, clef);
    for (const fehlt of [1, 2]) out.push({ clef, k, fehlt, chords, syms, key: `${clef}|${k.sig}|${fehlt}`, task: `${k.sig}|${fehlt}` });
  }
  return out;
}

const POOLS = { 1: symbolPool, 2: symbolPool, 3: symbolPool, 4: symbolPool, 5: stufenPool, 6: stufenPool, 7: kadenzPool, 8: kadenzPool };
const istStufe = (no) => Number.isInteger(no) && Object.hasOwn(POOLS, no);
const cache = new Map();
// Vorrat der Stufe no (1 bis 8) für die Tonarten-Auswahl vz (2 bis 7, sonst 4). Gemerkt: derselbe Aufruf liefert
// dieselbe Liste (eingefroren, siehe friere). Einträge (Abschnitt 6):
//   1–4 { clef, type, root, notes, sym, key: "<clef>|<sym>", task: "<sym>" }
//   5–6 { clef, k, deg, type, root, notes, sym, key: "<clef>|<k.sig>|<deg>", task: "<k.sig>|<deg>" }
//   7–8 { clef, k, fehlt, chords, syms, key: "<clef>|<k.sig>|<fehlt>", task: "<k.sig>|<fehlt>" }
// task ist key ohne Schlüssel: dieselbe Aufgabe im anderen Schlüssel hat denselben task (pick schließt sie direkt
// danach aus, LESSONS).
export function vorrat(no, vz = VZ_VOR) {
  if (!istStufe(no)) throw new Error("Keine Stufe " + no);
  const v = KADENZ_MIT_VZ.includes(no) ? vzGueltig(vz) : VZ_VOR;
  const id = `${no}|${v}`;
  if (!cache.has(id)) cache.set(id, friere(POOLS[no](v)));
  return cache.get(id);
}
// Gemerkte Listen tief einfrieren (Prüfung AP 2, C2: in 7/8 teilen sich zwei Einträge ein chords-Array): Liste,
// Einträge, Noten-Arrays, Noten (root ist notes[0]), Akkorde, Symbole – an Ort und Stelle. k bleibt das Objekt aus
// MAJOR_KEYS (music.js).
const frierNoten = (notes) => { notes.forEach((n) => Object.freeze(n)); return Object.freeze(notes); };
function friere(items) {
  for (const it of items) {
    if (it.notes) frierNoten(it.notes);
    if (it.chords) { it.chords.forEach(frierNoten); Object.freeze(it.chords); Object.freeze(it.syms); }
    Object.freeze(it);
  }
  return Object.freeze(items);
}

/* ---------- Knöpfe (Abschnitt 3) ---------- */

const letterIdx = (n) => LETTERS.indexOf(n.letter);
const stammOrdnung = (notes) => notes.slice().sort((a, b) => letterIdx(a) - letterIdx(b));
// Je Ton das Dur- und das Moll-Symbol: zwei Spalten (die Stufe setzt cols: 2)
const durMoll = (tones) => tones.flatMap((n) => [akkordSymbol(n, "dur"), akkordSymbol(n, "moll")]);

// Stufen 1, 2: je Ton des Dreiklangs in der Reihenfolge der Stammtöne (C D E F G A H) das Dur- und das Moll-Symbol,
// bei A – C – E: ["C", "Cm", "E", "Em", "A", "Am"] (mit cols: 2 die Zeilen C · Cm / E · Em / A · Am). Jeder Ton kommt
// zweimal vor, jedes Tongeschlecht dreimal.
export function symbolKnoepfe(notes) {
  return durMoll(stammOrdnung(notes));
}

// Die 15 Paare aus den übrigen sechs Stufen (ohne deg), in fester Reihenfolge
const PAARE = (deg) => {
  const rest = [1, 2, 3, 4, 5, 6, 7].filter((d) => d !== deg), out = [];
  for (let i = 0; i < rest.length; i++) for (let j = i + 1; j < rest.length; j++) out.push([rest[i], rest[j]]);
  return out;
};
// Stufen 6, 7 (Schritt 2) und 8: der Grundton der Stufe deg (1 bis 7) der Dur-Tonart k und die Grundtöne zweier
// anderer, zufällig gewählter Stufen derselben Tonart (mit rand gleich verteilt über die 15 Paare der übrigen sechs),
// in der Reihenfolge der Stammtöne, je Dur und Moll (cols: 2). Alle drei sind Töne der Tonleiter von k: Wer die Stufe
// nicht zählt, kann den richtigen nicht erkennen (Planprüfung B1, Nachprüfung C-N1).
export function stufenKnoepfe(k, deg, rand = Math.random) {
  if (!Number.isInteger(deg) || deg < 1 || deg > 7) throw new Error("Keine Stufe " + deg);
  const paare = PAARE(deg);
  const [a, b] = paare[Math.min(paare.length - 1, Math.floor(rand() * paare.length))];
  const sc = majorScale(k.tonic);
  return durMoll(stammOrdnung([deg, a, b].map((d) => sc[d - 1])));
}

/* ---------- Denkschritte und Arten (Marken der Vorführungen) ---------- */

// Marken der zwei Denkschritte je Art (Farben violett/grün nach der Reihenfolge, wie im Baukasten)
export const SCHRITTE = Object.freeze({
  symbol: ["1 · Dur oder Moll", "2 · Symbol"],
  terz: ["1 · Dur oder Moll", "2 · Terz"],
  stufe: ["1 · Grundton", "2 · Symbol"],
  kadenz: ["1 · Stufe", "2 · Symbol"],
});
// Art je Stufennummer (die Stufe mit und die ohne Hilfen teilen sich die Art)
export const ART = Object.freeze({ 1: "symbol", 2: "symbol", 3: "terz", 4: "terz", 5: "stufe", 6: "stufe", 7: "kadenz", 8: "kadenz" });

/* ---------- statKeys (Abschnitt 2) ---------- */

const CLEF_WORT = { treble: "Violin", bass: "Bass" };
const TYP_WORT = { dur: "Dur", moll: "Moll" };
// statKey einer Aufgabe aus dem Vorrats-Eintrag (Gruppe der gewichteten Auswahl, „Schwache Stellen“). Stufe mit und
// ohne Hilfen teilen sich den Eintrag: 1–2 je Tongeschlecht und Schlüssel („Symbol zu Moll (Bass)“, 4 Gruppen), 3–4 je
// Symbol („Terz von Am“), 5–6 je Stufe („IV. Stufe als Symbol“, 6 Gruppen), 7–8 je Tonart („Kadenz in D-Dur“).
export function statOf(no, item) {
  if (!istStufe(no)) throw new Error("Keine Stufe " + no);
  if (no <= 2) return `Symbol zu ${TYP_WORT[item.type]} (${CLEF_WORT[item.clef]})`;
  if (no <= 4) return `Terz von ${item.sym}`;
  if (no <= 6) return `${ROMAN[item.deg - 1]}. Stufe als Symbol`;
  return `Kadenz in ${item.k.name}`;
}
// Alle statKeys aller Stufen bei vz 7 (der größten Auswahl), jeder einmal, Stufe für Stufe (für ueberlauf.mjs)
export function alleStatKeys() {
  const out = [];
  for (const no of Object.keys(POOLS).map(Number)) for (const it of vorrat(no, VZ_BEREICH[1])) {
    const s = statOf(no, it);
    if (!out.includes(s)) out.push(s);
  }
  return out;
}
