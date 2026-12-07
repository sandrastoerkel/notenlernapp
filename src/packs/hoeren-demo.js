// Vorführungen und Lerntafeln des Pakets „Hören“ (Welle 14, PLAN Abschnitte 4 und 5): Bilder rein, gezeigt von
// src/demo.js. Gerüst aus AP 3 mit den endgültigen Exportnamen und schlichten gültigen Ausgaben (ein Bild je
// Vorführung: die Noten der Aufgabe mit ihrem Klang); den Inhalt baut AP 5 (Besitzer dieser Datei und von
// test/packs/hoeren-demo.test.js). Vorführungen lesen nur q.item.
import { SCHRITTE, revealOf, hearOf } from "./hoeren-kern.js";

const gerust = (art, item) => {
  const h = hearOf(item);
  return { steps: SCHRITTE[art], frames: [{ step: 0, body: `<div class="hr-demo-buehne">${revealOf(item)}</div>`, tones: h.hear.map((e) => (e && e.beats !== undefined ? e.note || null : e)), ...(art === "rhythmus" ? { beats: h.hear.map((e) => e.beats), countIn: h.countIn, pulse: h.pulse } : {}) }] };
};
// „So hörst du ein Intervall“ (Stufe 7), „So hörst du Dur und Moll“ (Stufe 9), „So hörst du einen Rhythmus“ (Stufe 3)
export const intervallDemo = (item) => gerust("intervall", item);
export const durMollDemo = (item) => gerust("dreiklang", item);
export const rhythmusDemo = (item) => gerust("rhythmus", item);

// Titel der Lerntafeln im Reiter „Hören“ (Abschnitt 5, freigegeben), in dieser Reihenfolge
export const TAFELN = Object.freeze([
  "Ganz- und Halbtonschritt hören", "Intervalle bis zur Quinte", "So hörst du ein Intervall", "Dur und Moll",
  "So hörst du Dur und Moll", "Grundschlag und Rhythmus", "So hörst du einen Rhythmus",
]);
// Lerntafeln (Paket.learn; ohne clef, also ohne Schlüsselwahl). Gerüst: Titel und ein leerer Bereich.
export function boards() {
  return TAFELN.map((title, i) => ({ title, render() { return `<div class="hr-demo-tafel" data-tafel="${i + 1}"></div>`; } }));
}
