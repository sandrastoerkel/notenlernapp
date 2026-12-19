// Hilfen zum Aufklappen im Paket „Kadenz und Akkordsymbole“ (Welle Kadenz, AP 4; PLAN Welle Kadenz, Abschnitt 4):
// reine Funktionen, die HTML liefern, und je Stufe mit Hilfen (1, 3, 5, 7) Art, Überschrift, Text und Tabelle in der
// Form, die AP 5 in kadenz.js übernimmt (wie H in dreiklang.js, ohne die Vorführung: die liegt in kadenz-demo.js).
// Keine Hilfe hängt von der Aufgabe ab (jede Stufe zeigt für alle Aufgaben dasselbe HTML; die Klaviatur baut die
// Engine aus q.helpMarks, siehe hilfeMarken), und keine hebt vor der Antwort etwas hervor, das eine Antwort wäre
// (Zusage Z6). Die Tabellen der Terzen, Typen und Stufen kommen unverändert aus dreiklang-hilfen.js (Klassen
// dk-hilfe-); eigene Klassen nur mit dem Vorsatz kd-hilfe- (css/style.css, Abschnitt „Kadenz“). Texte: Entwurf (PLAN
// Abschnitt 10), nach Sandras Rückkehr prüfen.
import { N, midi, triadName, TRIAD_TYPES } from "../music.js";
import { terzTabelle, typenTabelle, stufenTabelle } from "./dreiklang-hilfen.js";
import { TYPEN_DUR_MOLL } from "./dreiklang-kern.js";
import { akkordSymbol, KADENZ_STUFEN, KADENZ_FORMEL } from "./kadenz-kern.js";

/* ---------- Bausteine ---------- */

// „C = C-Dur-Dreiklang · Cm = c-Moll-Dreiklang“ (aus akkordSymbol und triadName gerechnet; Beispiel auf C, in jeder
// Aufgabe gleich – es nennt beide Formen, verrät also kein Tongeschlecht)
const C = N("C", 4);
export const symbolRegel = () => `<p class="kd-hilfe-regel">${["dur", "moll"].map((t) => `${akkordSymbol(C, t)} = ${triadName(C, t)}-Dreiklang`).join(" · ")}</p>`;

// Namen der Hauptstufen in der Kadenz (wie Dreiklänge 9: „(Tonika)“, „(Subdominante)“, „(Dominante)“)
export const FUNKTIONEN = Object.freeze({ 1: "Tonika", 4: "Subdominante", 5: "Dominante" });
// „Tonika – Subdominante – Dominante – Tonika“ (aus KADENZ_STUFEN): vor jedem Strich ein geschütztes Leerzeichen, nach
// ihm ein gewöhnliches – die Zeile darf umbrechen, aber nur nach einem Strich, nie davor (bei 320 px begann die
// zweite Zeile sonst mit „–“: „Tonika – Subdominante / – Dominante – Tonika“, Prüfung Korrektur-AP, C1)
export const KADENZ_NAMEN = KADENZ_STUFEN.map((d) => FUNKTIONEN[d]).join("\u00a0– ");
// Zeile „I – IV – V – I“ (KADENZ_FORMEL, unteilbar), darunter KADENZ_NAMEN (bricht bei 320 px ausgewogen um, css
// .kd-hilfe-namen text-wrap: balance); ohne Tonart
export const kadenzSchema = () => `<div class="kd-hilfe-schema">`
  + `<p class="kd-hilfe-stufen">${KADENZ_FORMEL}</p>`
  + `<p class="kd-hilfe-namen">${KADENZ_NAMEN}</p></div>`;

/* ---------- Hilfen je Stufe (Abschnitt 4, Tabelle) ---------- */

// Halbtöne der Terzen aus TRIAD_TYPES (Dur = große + kleine Terz), damit die Zahlen in den Texten nicht von Hand stehen
const [GROSS, KLEIN] = TRIAD_TYPES.dur.steps;
export const HILFE_TEXT = Object.freeze({
  1: `Zähle die Halbtöne von Ton zu Ton: ${GROSS} = große Terz, ${KLEIN} = kleine Terz. Der Tonname im Symbol (C, Fis, Es …) ist der Grundton, in Grundstellung der unterste Ton. Moll bekommt ein „m“.`,
  3: `Ohne „m“: über dem Grundton eine große Terz (${GROSS} Halbtöne). Mit „m“: eine kleine Terz (${KLEIN} Halbtöne). Die Starttaste („Start“, kurz „S“) zählt nicht.`,
  5: "Zähle vom Grundton der Tonart, er ist die I.\u00a0Stufe. Hauptstufen I, IV, V: Dur. Nebenstufen II, III, VI: Moll, mit „m“.",
  7: `Die einfache Kadenz hat vier Akkorde: ${KADENZ_FORMEL}. I, IV und V sind die Hauptstufen, alle drei Dur.`,
});
const hilfe = (helps, helpsTitle, no, helpTable) => Object.freeze({ helps: Object.freeze(helps), helpsTitle, helpText: HILFE_TEXT[no], helpTable });
// Felder wie level.helps, level.helpsTitle, level.helpText, level.helpTable (engine.helpsHtml); AP 5 setzt sie mit der
// Vorführung (kadenz-demo.VORFUEHRUNGEN) an die Stufen 1, 3, 5, 7. helpTable ist eine Funktion ohne Bezug zur Aufgabe.
export const HILFEN = Object.freeze({
  1: hilfe(["klaviatur", "tabelle"], "Hilfen: Klaviatur und Akkordsymbol", 1, () => terzTabelle() + typenTabelle(TYPEN_DUR_MOLL) + symbolRegel()),
  3: hilfe(["klaviatur", "tabelle"], "Hilfen: Klaviatur und Terz", 3, () => terzTabelle() + symbolRegel()),
  5: hilfe(["tabelle"], "Hilfen: Haupt- und Nebenstufen", 5, () => stufenTabelle()),
  7: hilfe(["tabelle"], "Hilfen: Kadenz", 7, () => kadenzSchema() + stufenTabelle()),
});

// Marken der Hilfe-Klaviatur je Aufgabe (Felder für q, Zusage Z6): Stufen 1 und 2 genau die drei Töne der Zeile (sie
// stehen schon da), Stufen 3 und 4 nur der Grundton (er steht im Symbol; Terz und Quinte sind die Antwort). Die
// Klaviatur beginnt mit dem C auf oder unter dem tiefsten markierten Ton (q.helpFrom wie Dreiklänge 11; ohne helpFrom
// fehlte im Violinschlüssel das ces' von Ces-Dur, MIDI 59, unter dem festen Anfang c' – gefunden vom Test in AP 4). In
// 1 und 2 reichen die zwei Oktaven ab dort für alle drei Töne (bei vz 2 bis 7 nachgerechnet), die Engine zeigt davon
// nur den Ausschnitt über die Marken. In 3 und 4 liegt die Terz höchstens 4 Halbtöne über dem Grundton, also immer in
// den zwei Oktaven; mit einem markierten Ton zeigt die Engine beide Oktaven (kein Ausschnitt, der die Richtung
// verriete). Stufen 5 bis 8 haben keine Klaviatur: keine Marken.
const cUnter = (n) => 12 * Math.floor(midi(n) / 12);
export function hilfeMarken(no, item) {
  if (no === 1 || no === 2) return { helpMarks: item.notes.slice(), helpFrom: Math.min(...item.notes.map(cUnter)) };
  if (no === 3 || no === 4) return { helpMarks: [item.root], helpFrom: cUnter(item.root) };
  return { helpMarks: [] };
}
