// Hilfen des Pakets „Hören“ (Welle 14, PLAN Abschnitt 3): HTML der Hörbeispiele und Tabellen, rein, Klassen
// hr-hilfe-… (Abschnitt „Hören: Hilfen“ in css/style.css). Endgültige Form aus AP 5.
// Vor der Antwort verrät keine Hilfe die Lösung: Hörbeispiele beginnen auf c', liegt die Aufgabe selbst auf c', auf g'
// (beispielStart). Abspielknöpfe tragen data-play (MIDI-Nummern) und spielt die Engine (engine.playButton, AP 1); bei
// „Ton aus“ steht dort statt des Klangs der Satz MUTED_TEXT. Jeder Knopf hat ein aria-label „Hörbeispiel … abspielen“.
// Alles wird aus music.js und dem Rechenkern gerechnet (Halbtöne, Schreibweise der Töne, Namen der Dreiklänge).
import { N, same, midi, helm, spell, triad } from "../music.js";
import { IV, IV_KEYS, GROB, VORZAEHLER, paarText } from "./hoeren-kern.js";
import { triadLabel } from "./dreiklang-kern.js";
import { typenTabelle } from "./dreiklang-hilfen.js";
import { countBarSvg, COUNT_NOTE } from "./notenwerte.js";

// Hörbeispiele beginnen auf c' (fest); liegt die Aufgabe selbst auf c', auf g' (Abschnitt 3: so lässt sich nicht
// durch Vergleich gleicher Töne „abgleichen“). item: Eintrag des Vorrats (tiefster Ton low bzw. notes[0]); ohne
// Aufgabe (Lerntafel) c'.
export const BEISPIEL_C = N("C", 4), BEISPIEL_G = N("G", 4);
export function beispielStart(item) {
  const low = item ? (item.art === "dreiklang" ? item.notes[0] : item.low) : null;
  return low && same(low, BEISPIEL_C) ? BEISPIEL_G : BEISPIEL_C;
}

/* ---------- Abspielknöpfe (auch für die Lerntafeln in hoeren-demo.js) ---------- */

// Ein Knopf „▶ …“: notes (Töne nacheinander bzw. zusammen) oder opts.raw (Einträge des Rhythmus { note | rest, beats });
// aria: Wortlaut „Hörbeispiel … abspielen“ (Abschnitt 3)
export const PLAY = "▶";
export const ariaOf = (was) => `Hörbeispiel ${was} abspielen`;
export function playBtn(label, aria, notes, opts = {}) {
  const attrs = [`data-play="${notes.map((n) => (n === null ? "r" : midi(n))).join(",")}"`];
  if (opts.together) attrs.push("data-together");
  if (opts.beats) attrs.push(`data-beats="${opts.beats.join(",")}"`);
  if (opts.countIn) attrs.push(`data-count-in="${opts.countIn}"`);
  if (opts.pulse) attrs.push("data-pulse");
  return `<button type="button" class="btn hr-hilfe-play" ${attrs.join(" ")} aria-label="${aria}">${label}</button>`;
}
// Text „c' bis e'“ für aria-label (statt des Strichs)
export const bisText = (a, b) => `${helm(a)} bis ${helm(b)}`;

/* ---------- Beispiele über dem Anfangston s (gerechnet) ---------- */

// Stufe 1: Halbtonschritt s–s♯ (wie c'–cis', Abschnitt 3) und Ganztonschritt (große Sekunde)
export const halbtonOf = (s) => spell(s, 0, 1);
export const ganztonOf = (s) => spell(s, 1, IV.g2.halbtoene);
// Intervall key über s (aus IV: Stufen und Halbtöne)
export const ueber = (s, key) => spell(s, IV[key].stufen - 1, IV[key].halbtoene);
// Stufe 5: je Grobbestimmung die große bzw. reine Form (Sekunde, Terz, Quarte, Quinte)
export const GROSS_REIN = GROB.map((g) => IV_KEYS.filter((k) => IV[k].grob === g).pop());

const tab = (head, rows) => `<table class="hr-hilfe-tab"><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead>`
  + `<tbody>${rows.map((r) => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const knoepfe = (html) => `<div class="hr-hilfe-knoepfe">${html}</div>`;
// mitName: sichtbar „▶ große Terz c'–e'“ (Stufe 9), sonst „▶ c'–e'“ (in der Tabelle steht der Name davor)
const ivBtn = (s, key, mitName = false) => {
  const h = ueber(s, key);
  return playBtn(`${PLAY} ${mitName ? IV[key].name + " " : ""}${paarText(s, h)}`, ariaOf(`${IV[key].name} ${bisText(s, h)}`), [s, h]);
};

// Inhalt je Stufe mit Hilfen (Abschnitt 3, Tabelle „Inhalt“)
const INHALT = {
  // ▶ Halbtonschritt c'–cis' · ▶ Ganztonschritt c'–d' (die Klaviatur zeigt die Engine, Art „klaviatur“)
  1: (s) => {
    const h = halbtonOf(s), g = ganztonOf(s);
    return knoepfe(playBtn(`${PLAY} Halbtonschritt ${paarText(s, h)}`, ariaOf(`Halbtonschritt ${bisText(s, h)}`), [s, h])
      + playBtn(`${PLAY} Ganztonschritt ${paarText(s, g)}`, ariaOf(`Ganztonschritt ${bisText(s, g)}`), [s, g]));
  },
  // ▶ Vorzähler und Grundschlag allein (ein Takt ohne Töne: vier Klicks, dann der Grundschlag); Zählleiste
  3: () => knoepfe(playBtn(`${PLAY} Vorzähler und Grundschlag allein`, ariaOf("Vorzähler und Grundschlag allein"),
    [null, null, null, null], { beats: [1, 1, 1, 1], countIn: VORZAEHLER, pulse: true }))
    + `<figure class="nw-count-fig">${countBarSvg()}<figcaption class="nw-count-cap">${COUNT_NOTE}</figcaption></figure>`,
  // Tabelle „Intervall · Stufen · Halbtöne“ mit ▶ je Zeile (große bzw. reine Form über s)
  5: (s) => tab(["Intervall", "Stufen", "Halbtöne", PLAY], GROSS_REIN.map((k) => [IV[k].name, IV[k].stufen, IV[k].halbtoene, ivBtn(s, k)])),
  // alle sechs Intervalle über s, Tabelle mit Halbtönen und ▶ je Zeile
  7: (s) => tab(["Intervall", "Halbtöne", PLAY], IV_KEYS.map((k) => [IV[k].name, IV[k].halbtoene, ivBtn(s, k)])),
  // ▶ große Terz · ▶ kleine Terz · ▶ Dur-Dreiklang · ▶ Moll-Dreiklang über s; Typen-Tabelle Dur/Moll aus „Dreiklänge“
  9: (s) => {
    const dreiklang = (type) => { const name = triadLabel(s, type); return playBtn(`${PLAY} ${name}`, ariaOf(name), triad(s, type), { together: true }); };
    return knoepfe(ivBtn(s, "g3", true) + ivBtn(s, "k3", true) + dreiklang("dur") + dreiklang("moll"))
      + typenTabelle(["dur", "moll"]);
  },
};

// Tabelle bzw. Hörbeispiele der Hilfen einer Stufe mit Hilfen (1, 3, 5, 7, 9) zur Aufgabe item (optional; ohne Aufgabe
// beginnen die Beispiele auf c'). Andere Stufen: "".
export const HILFE_STUFEN = Object.freeze([1, 3, 5, 7, 9]);
export function hilfeHtml(no, item) {
  if (!HILFE_STUFEN.includes(no)) return "";
  const s = beispielStart(item);
  return `<div class="hr-hilfe" data-stufe="${no}" data-start="${s.letter}">${INHALT[no](s)}</div>`;
}
