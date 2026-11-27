// Hilfen zum Aufklappen im Paket „Dreiklänge“ (Welle 13, PLAN Abschnitt 3): reine Funktionen, die HTML liefern.
// Gerüst aus Schritt 2 mit den endgültigen Namen und schlichten, gültigen Tabellen (Kästchentabelle aus grid.js);
// Aussehen und Feinheiten baut Schritt 4 (Klassen nur mit dem Vorsatz dk-hilfe-). Keine Hilfe hängt von der Aufgabe
// ab: jede Stufe zeigt für alle Aufgaben dasselbe HTML (die Klaviatur baut die Engine aus q.helpMarks).
import { gName, TRIAD_TYPES, ROMAN, MAJOR_KEYS } from "../music.js";
import { tileTable } from "../grid.js";
import { INVERSION_LABELS, DEGREE_TYPES, TYPE_NAMES, TERZ_TEXT, D7_LABELS, d7, symbol, terzenText } from "./dreiklang-kern.js";

const cell = (text) => ({ text });
// Schlichte Tabelle für Text-Zellen (Gerüst): Kästchen (tt-box) sind für kurze Zahlen gebaut, Wörter wie „groß – klein“
// liefen darin bei 320 px über bzw. übereinander (ueberlauf.mjs, Schritt 2). Schritt 4 baut die endgültige Form.
const textTabelle = ({ head, rows }) => `<table class="tt"><thead><tr>${head.map((h) => `<th class="tt-col">${h}</th>`).join("")}</tr></thead><tbody>`
  + rows.map((r) => `<tr><td class="tt-label">${r.label}</td>${r.cells.map((c) => `<td>${c.text}</td>`).join("")}</tr>`).join("")
  + `</tbody></table>`;

// „große Terz | 4 Halbtöne“, „kleine Terz | 3 Halbtöne“
export const terzTabelle = () => textTabelle({
  head: ["Terz", "Halbtöne"],
  rows: [{ label: "große Terz", cells: [cell("4")] }, { label: "kleine Terz", cells: [cell("3")] }],
});

// Je Typ „Dur | groß – klein | 4 + 3“ (aus TRIAD_TYPES, Terzen von unten)
const terzWort = (semi) => (semi === 4 ? TERZ_TEXT.gross : TERZ_TEXT.klein);
export const typenTabelle = (types = Object.keys(TRIAD_TYPES)) => textTabelle({
  head: ["Dreiklang", "Terzen von unten", "Halbtöne"],
  rows: types.map((t) => {
    const [a, b] = TRIAD_TYPES[t].steps;
    return { label: TYPE_NAMES[t], cells: [cell(`${terzWort(a)} – ${terzWort(b)}`), cell(`${a} + ${b}`)] };
  }),
});

// „Terz und Quinte | Grundstellung“, „Terz und Sexte | Sextakkord (1. Umkehrung)“, „Quarte und Sexte | …“
const UEBER_DREIKLANG = ["Terz und Quinte", "Terz und Sexte", "Quarte und Sexte"];
export const stellungTabelle = () => textTabelle({
  head: ["über dem<br>tiefsten Ton", "Stellung"],
  rows: INVERSION_LABELS.map((l, i) => ({ label: UEBER_DREIKLANG[i], cells: [cell(l)] })),
});

// Die Stammtöne im Terzabstand, fest für jede Aufgabe: C E G H D F A C (jeder zweite Stammton)
export const TERZENREIHE = Object.freeze(Array.from({ length: 8 }, (_, i) => ["C", "D", "E", "F", "G", "A", "H"][(2 * i) % 7]));
export const terzenreihe = () => `<p class="small">Terzenreihe:</p>` + tileTable({ head: [], rows: [{ label: "", cells: TERZENREIHE.map(cell) }] });

// Je Stufe „I | Dur“ … „VII | vermindert“ (DEGREE_TYPES), die Hauptstufen I, IV, V im Satz darüber.
// Gerüst: Die Form aus dem Plan (I bis VII als Spalten, Hauptstufen hinterlegt) war bei
// 320 px 390 px breit (Browserprüfung Schritt 2) – Schritt 4 entscheidet über die endgültige Form.
export const HAUPTSTUFEN = Object.freeze([0, 3, 4]);
export const stufenTabelle = () => `<p class="small">Hauptstufen: I, IV, V</p>` + textTabelle({
  head: ["Stufe", "Dreiklang"],
  rows: ROMAN.map((r, i) => ({ label: r, cells: [cell(TYPE_NAMES[DEGREE_TYPES[i]])] })),
});

// Zeile unter der Terz-Tabelle der Stufe 11: „Dominantseptakkord: groß – klein – klein“ (aus den Tönen von G7 gerechnet).
// Eigener Export seit der Prüfung von Schritt 2, damit das HTML aller Hilfen in dieser Datei liegt (Schritt 4).
export const d7TerzenZeile = () => `<p class="small">Dominantseptakkord: ${terzenText(d7(MAJOR_KEYS.find((k) => k.sig === 0)))}</p>`;

// „G7 = Dominantseptakkord auf G (G – H – D – F)“ (C-Dur, aus d7 gerechnet), darunter der Satz zur V. Stufe
const C_DUR = MAJOR_KEYS.find((k) => k.sig === 0);
export function symbolZeile() {
  const t = d7(C_DUR);
  return `<p class="small">${symbol(t[0])} = Dominantseptakkord auf ${gName(t[0])} (${t.map(gName).join(" – ")})</p>`
    + `<p class="small">Der Grundton ist die V. Stufe der Tonart.</p>`;
}

// „Grundton unten | Grundstellung | Terz, Quinte, Septime“ … (über dem tiefsten Ton: Schritt 4 prüft gegen ueberBass)
const D7_UNTEN = ["Grundton unten", "Terz unten", "Quinte unten", "Septime unten"];
const D7_UEBER = ["Terz, Quinte, Septime", "Quinte und Sexte", "Terz und Quarte", "Sekunde"];
export const d7StellungTabelle = () => textTabelle({
  head: ["im Akkord", "Stellung", "über dem<br>tiefsten Ton"],
  rows: D7_LABELS.map((l, i) => ({ label: D7_UNTEN[i], cells: [cell(l), cell(D7_UEBER[i])] })),
});
