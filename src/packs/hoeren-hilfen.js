// Hilfen des Pakets „Hören“ (Welle 14, PLAN Abschnitt 3): HTML der Tabellen und Hörbeispiele, rein, Klassen
// hr-hilfe-…. Gerüst aus AP 3 mit den endgültigen Exportnamen und schlichten gültigen Ausgaben; den Inhalt baut
// AP 5 (Besitzer dieser Datei und von test/packs/hoeren-hilfen.test.js).
import { N, same } from "../music.js";

// Hörbeispiele beginnen auf c' (fest); liegt die Aufgabe selbst auf c', auf g' (Abschnitt 3: so lässt sich nicht
// durch Vergleich gleicher Töne „abgleichen“). item: Eintrag des Vorrats (tiefster Ton low bzw. notes[0]); ohne
// Aufgabe (Lerntafel) c'.
export const BEISPIEL_C = N("C", 4), BEISPIEL_G = N("G", 4);
export function beispielStart(item) {
  const low = item ? (item.art === "dreiklang" ? item.notes[0] : item.low) : null;
  return low && same(low, BEISPIEL_C) ? BEISPIEL_G : BEISPIEL_C;
}

// Tabelle bzw. Hörbeispiele der Hilfen einer Stufe mit Hilfen (1, 3, 5, 7, 9) zur Aufgabe item (optional).
// Gerüst: ein leerer Bereich mit der Stufe (AP 5 füllt ihn).
export const HILFE_STUFEN = Object.freeze([1, 3, 5, 7, 9]);
export function hilfeHtml(no, item) {
  if (!HILFE_STUFEN.includes(no)) return "";
  return `<div class="hr-hilfe" data-stufe="${no}" data-start="${beispielStart(item).letter}"></div>`;
}
