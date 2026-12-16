// Hilfen zum Aufklappen im Paket „Dreiklänge“ (Welle 13, PLAN Abschnitt 3): reine Funktionen, die HTML liefern.
// Endgültige Form aus Schritt 4. Keine Hilfe hängt von der Aufgabe ab: jede Stufe zeigt für alle Aufgaben dasselbe
// HTML (die Klaviatur baut die Engine aus q.helpMarks), und keine hebt etwas hervor, das eine Antwort wäre.
// Eigene Klassen nur mit dem Vorsatz dk-hilfe- (css/style.css, Abschnitt „Dreiklänge: Hilfen“). Text-Zellen stehen
// nicht in Kästchen (tt-box ist für kurze Zahlen gebaut und lief mit Wörtern bei 320 px über); nur die Terzenreihe
// (einzelne Buchstaben) ist eine Kästchenzeile aus grid.js.
import { gName, TRIAD_TYPES, ROMAN, MAJOR_KEYS } from "../music.js";
import { tileTable } from "../grid.js";
import { INVERSION_LABELS, DEGREE_TYPES, TYPE_NAMES, TERZ_TEXT, D7_LABELS, d7, symbol, terzenText } from "./dreiklang-kern.js";

// „Sextakkord (1. Umkehrung)“ → Name und darunter klein „(1. Umkehrung)“ (zwei Zeilen: in einer Zeile wäre die
// Spalte bei 320 px zu breit)
function nameMitZusatz(label) {
  const i = label.indexOf(" (");
  return i < 0 ? label : `${label.slice(0, i)} <span class="dk-hilfe-zusatz">${label.slice(i + 1)}</span>`;
}
// Schlichte Tabelle: Kopfzeile (optional), je Zeile ein Zeilenkopf und Zellen; Zeilen mit cls bekommen die Klasse
function tabelle(cls, head, rows) {
  const th = head ? `<thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead>` : "";
  const body = rows.map((r) => `<tr${r.cls ? ` class="${r.cls}"` : ""}><th scope="row">${r.label}</th>${r.cells.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("");
  return `<table class="dk-hilfe-tab ${cls}">${th}<tbody>${body}</tbody></table>`;
}

// „große Terz | 4 Halbtöne“, „kleine Terz | 3 Halbtöne“ (die Halbtöne aus TRIAD_TYPES: Dur = große + kleine Terz)
const [GROSS, KLEIN] = TRIAD_TYPES.dur.steps;
export const terzTabelle = () => tabelle("dk-hilfe-terz", null, [
  { label: "große Terz", cells: [`${GROSS} Halbtöne`] },
  { label: "kleine Terz", cells: [`${KLEIN} Halbtöne`] },
]);

// Je Typ „Dur | groß – klein | 4 + 3“ (aus TRIAD_TYPES, Terzen von unten)
const terzWort = (semi) => (semi === GROSS ? TERZ_TEXT.gross : TERZ_TEXT.klein);
export const typenTabelle = (types = Object.keys(TRIAD_TYPES)) => tabelle("dk-hilfe-typen", ["Dreiklang", "Terzen von unten", "Halbtöne"],
  types.map((t) => {
    const [a, b] = TRIAD_TYPES[t].steps;
    return { label: TYPE_NAMES[t], cells: [`${terzWort(a)} – ${terzWort(b)}`, `${a} + ${b}`] };
  }));

// „Terz und Quinte | Grundstellung“, „Terz und Sexte | Sextakkord (1. Umkehrung)“, „Quarte und Sexte | …“
export const UEBER_DREIKLANG = Object.freeze(["Terz und Quinte", "Terz und Sexte", "Quarte und Sexte"]);
export const stellungTabelle = () => tabelle("dk-hilfe-stellung", ["über dem tiefsten Ton", "Stellung"],
  INVERSION_LABELS.map((l, i) => ({ label: UEBER_DREIKLANG[i], cells: [nameMitZusatz(l)] })));

// Die Stammtöne im Terzabstand, fest für jede Aufgabe: C E G H D F A C (jeder zweite Stammton), als Kästchenzeile
// wie die Tasten; die leere Namensspalte von tileTable blendet das CSS aus
export const TERZENREIHE = Object.freeze(Array.from({ length: 8 }, (_, i) => ["C", "D", "E", "F", "G", "A", "H"][(2 * i) % 7]));
export const terzenreihe = () => `<div class="dk-hilfe-reihe"><p class="dk-hilfe-cap">Terzenreihe: die Stammtöne im Terzabstand</p>`
  + tileTable({ head: [], rows: [{ label: "", cells: TERZENREIHE.map((text) => ({ text })) }] }) + `</div>`;

// Je Stufe eine Zeile „I | Dur“ … „VII | vermindert“ (DEGREE_TYPES), die Hauptstufen I, IV, V hinterlegt (Prüfung
// Schritt 2: gedreht; mit sieben Spalten war die Tabelle bei 320 px 390 px breit). Wortlaut nach Abschnitt 13,
// Punkt 5 a: Hauptstufen I, IV, V, Nebenstufen II, III, VI; die VII. Stufe ohne Zuordnung.
export const HAUPTSTUFEN = Object.freeze([0, 3, 4]);
export const NEBENSTUFEN = Object.freeze([1, 2, 5]);
const roem = (is) => is.map((i) => ROMAN[i]).join(", ");
export const stufenTabelle = () => `<div class="dk-hilfe-stufen-wrap"><p class="dk-hilfe-cap">Hauptstufen: ${roem(HAUPTSTUFEN)} (hinterlegt)<br>Nebenstufen: ${roem(NEBENSTUFEN)}</p>`
  + tabelle("dk-hilfe-stufen", ["Stufe", "Dreiklang"],
    ROMAN.map((r, i) => ({ label: r, cells: [TYPE_NAMES[DEGREE_TYPES[i]]], cls: HAUPTSTUFEN.includes(i) ? "dk-hilfe-haupt" : "" })))
  + `</div>`;

// Zeile unter der Terz-Tabelle der Stufe 11: „Dominantseptakkord: groß – klein – klein“ (aus den Tönen von G7 gerechnet)
const C_DUR = MAJOR_KEYS.find((k) => k.sig === 0);
export const d7TerzenZeile = () => `<p class="dk-hilfe-zeile">Dominantseptakkord: ${terzenText(d7(C_DUR))}</p>`;

// „G7 = Dominantseptakkord auf G (G – H – D – F)“ (C-Dur, aus d7 gerechnet), darunter der Satz zur V. Stufe
export function symbolZeile() {
  const t = d7(C_DUR);
  return `<div class="dk-hilfe-symbol"><p class="dk-hilfe-zeile">${symbol(t[0])} = Dominantseptakkord auf ${gName(t[0])} <span class="dk-hilfe-toene">(${t.map(gName).join(" – ")})</span></p>`
    + `<p class="dk-hilfe-zeile">Der Grundton ist die V. Stufe der Tonart.</p></div>`;
}

// „Grundton unten | Grundstellung | Terz, Quinte, Septime“ … Die dritte Spalte nennt die Intervalle über dem
// tiefsten Ton, von denen die Namen kommen (test/packs/dreiklang-hilfen.test.js prüft sie gegen ueberBass an allen
// 15 Dominantseptakkorden). Auf Handys stehen Name und Intervalle untereinander, ohne Kopfzeile; dafür steht dort
// hinter den Intervallen „über dem tiefsten Ton“ (dk-hilfe-handy, ab 600 px ausgeblendet).
export const D7_UNTEN = Object.freeze(["Grundton unten", "Terz unten", "Quinte unten", "Septime unten"]);
export const D7_UEBER = Object.freeze(["Terz, Quinte, Septime", "Quinte und Sexte", "Terz und Quarte", "Sekunde"]);
export const d7StellungTabelle = () => tabelle("dk-hilfe-d7", ["im Akkord", "Stellung", "über dem tiefsten Ton"],
  D7_LABELS.map((l, i) => ({ label: D7_UNTEN[i], cells: [nameMitZusatz(l), `<span class="dk-hilfe-ueber">${D7_UEBER[i]}<span class="dk-hilfe-handy"> über dem tiefsten Ton</span></span>`] })));

// Zweite Hilfe zum Aufklappen in Stufe 13 (Welle Kadenz, AP 3; PLAN Abschnitt 9, Sandra 10.12.2026 Punkt 10): der
// Leitton als weiterer Weg zum Grundton der Tonart, unter symbolZeile, zu Beginn zugeklappt. Bewusst ohne Beispiel
// mit Tonart oder Symbol (Planprüfung C1: „G7 … C-Dur“ verriete bei jeder G7-Aufgabe die Antwort von Schritt 2).
// Klasse mit dem Vorsatz dk-hilfe- wie alle Hilfen dieser Datei (CSS-Abschnitt „Dreiklänge: Hilfen“,
// test/css.test.js). Das innere <details> löst kein toggle am äußeren .helps aus (das Ereignis steigt nicht auf).
export const LEITTON_TITEL = "Noch ein Weg: der Leitton";
export const LEITTON_SATZ = "Die Terz des Dominantseptakkords ist der Leitton – einen Halbton darüber liegt der Grundton der Tonart.";
export const LEITTON_ZUSATZ = "Schreib ihn mit dem nächsten Notennamen.";
export const leittonHilfe = () => `<details class="dk-hilfe-leitton"><summary class="dk-hilfe-leitton-titel">${LEITTON_TITEL}</summary>`
  + `<p class="dk-hilfe-leitton-text">${LEITTON_SATZ} ${LEITTON_ZUSATZ}</p></details>`;
