// Hilfen des Pakets „Hören 2“ (Welle „Hören 2“, AP 3a; PLAN Welle „Hören 2“, Abschnitte 4 und 10): HTML der
// Hörbeispiele je Stufe mit Hilfen (1, 3, 5, 7), dazu Überschrift und Text je Stufe. Rein, ohne DOM. Noch nicht in
// PACKS (AP 4 setzt helpTable: (ctx) => hilfeHtml(no, ctx.q.item), AP 5a registriert).
// Kein Hörbeispiel klingt wie die Aufgabe (Zusage Z6): Stufen 1 und 3 beginnen auf c', liegt die Aufgabe selbst auf
// c', auf g' (beispielStart aus „Hören“); Stufen 5 und 7 stehen in C-Dur, klingt die Aufgabe wie C-Dur, in G-Dur
// (beispielTonart). Sonst zeigt eine Stufe für jede Aufgabe dasselbe.
// Abspielknöpfe: Töne über playBtn aus hoeren-hilfen.js (data-play, data-together; unverändert), Klänge nacheinander
// über akkordBtn (data-play mit data-chords, engine.parsePlayAttr, Welle „Hören 2“, AP 1). Eigene Klassen nur mit dem
// Vorsatz kl-hilfe- (css/style.css, Abschnitt „Hören 2: Hilfen“); die Knöpfe tragen die Klassen von playBtn.
// Alles wird aus music.js und den Kernen gerechnet (Töne, Symbole, Halbtöne); Texte: Entwurf (PLAN Abschnitt 10),
// nach Sandras Rückkehr prüfen.
import { midi, pc } from "../music.js";
import { IV, IV_KEYS, paarText } from "./hoeren-kern.js";
import { playBtn, ariaOf, bisText, beispielStart, GROSS_REIN, ueber, PLAY } from "./hoeren-hilfen.js";
import { kadenzSchema } from "./kadenz-hilfen.js";
import { keyBySig } from "./dreiklang-kern.js";
import { FORMEL_STRICH } from "./kadenz-kern.js";
import { aufloesungVon, folgeVon } from "./klang-kern.js";

/* ---------- Beispiel-Tonart der Stufen 5 und 7 (Abschnitt 4) ---------- */

// C-Dur; klingt die Aufgabe wie C-Dur (Grundton der Tonart auf c, verglichen über den Klang), G-Dur – wie beispielStart:
// Hörbeispiele sollen verglichen, nicht „abgeglichen“ werden. Ohne Aufgabe (Lerntafel) C-Dur.
export const BEISPIEL_C_DUR = keyBySig(0), BEISPIEL_G_DUR = keyBySig(1);
const klingtWie = (k, j) => pc(midi(k.tonic)) === pc(midi(j.tonic));
export function beispielTonart(item) {
  return item && item.k && klingtWie(item.k, BEISPIEL_C_DUR) ? BEISPIEL_G_DUR : BEISPIEL_C_DUR;
}

/* ---------- Abspielknöpfe ---------- */

// Ein Knopf „▶ …“, der Klänge nacheinander spielt (je Klang alle Töne zugleich): chords = Arrays von Noten, mindestens
// zwei. data-play nennt alle Töne der Reihe nach, data-chords die Größe jedes Klangs (engine.parsePlayAttr). Dieselben
// Klassen wie playBtn (gleiches Aussehen).
export function akkordBtn(label, aria, chords) {
  if (!Array.isArray(chords) || chords.length < 2 || chords.some((c) => !Array.isArray(c) || !c.length)) throw new Error("akkordBtn braucht mindestens zwei Klänge");
  const play = chords.flat().map(midi).join(","), sizes = chords.map((c) => c.length).join(",");
  return `<button type="button" class="btn hr-hilfe-play" data-play="${play}" data-chords="${sizes}" aria-label="${aria}">${label}</button>`;
}
// Symbole zweier Akkorde „G7 – C“: der Strich der Kadenz-Formel (FORMEL_STRICH, unteilbar), im aria-label ein
// gewöhnliches „ – “
const paarSym = (a, b) => `${a}${FORMEL_STRICH}${b}`;
const paarSymAria = (a, b) => `${a} – ${b}`;

/* ---------- Bausteine ---------- */

const knoepfe = (html) => `<div class="kl-hilfe-knoepfe">${html}</div>`;
const tab = (head, rows) => `<table class="kl-hilfe-tab"><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead>`
  + `<tbody>${rows.map((r) => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
// Spaltenköpfe der zwei Abspielspalten (T40)
export const ZUSAMMEN_KOPF = "zusammen", NACHEINANDER_KOPF = "nacheinander";
// Zwei Knöpfe je Intervall key über s: „▶“ zusammen (data-together) und „▶“ nacheinander; die Töne nennt das aria-label
// („Hörbeispiel große Terz c' bis e' zusammen abspielen“, T40)
const ivKnoepfe = (s, key) => {
  const h = ueber(s, key), was = `${IV[key].name} ${bisText(s, h)}`;
  return [
    playBtn(PLAY, ariaOf(`${was} ${ZUSAMMEN_KOPF}`), [s, h], { together: true }),
    playBtn(PLAY, ariaOf(`${was} ${NACHEINANDER_KOPF}`), [s, h]),
  ];
};

/* ---------- Inhalt je Stufe (Abschnitt 4, Tabelle „Inhalt“) ---------- */

// Stufe 1: je Abstand die große bzw. reine Form über s, Tabelle „Intervall · Stufen · Halbtöne · zusammen · nacheinander“
const stufe1 = (s) => tab(["Intervall", "Stufen", "Halbtöne", ZUSAMMEN_KOPF, NACHEINANDER_KOPF],
  GROSS_REIN.map((k) => [IV[k].name, IV[k].stufen, IV[k].halbtoene, ...ivKnoepfe(s, k)]));
// Stufe 3: alle sechs Intervalle über s, Tabelle „Intervall · Halbtöne · zusammen · nacheinander“
const stufe3 = (s) => tab(["Intervall", "Halbtöne", ZUSAMMEN_KOPF, NACHEINANDER_KOPF],
  IV_KEYS.map((k) => [IV[k].name, IV[k].halbtoene, ...ivKnoepfe(s, k)]));
// Stufe 5 in der Tonart k: „▶ Dominantseptakkord und Tonika (G7 – C)“ (zwei Klänge), „▶ Leitton h'–c''“, „▶ Septime
// f''–e''“ (je zwei Töne nacheinander). Töne und Lagen aus klang-kern.aufloesungVon – dieselben Lagen, die die Aufgaben
// nehmen; k ist die Beispiel-Tonart der Hilfe (beispielTonart), nicht die Tonart der Aufgabe.
function stufe5(k) {
  const a = aufloesungVon(k), stimme = (name, { von, nach }) => playBtn(`${PLAY} ${name} ${paarText(von, nach)}`, ariaOf(`${name} ${bisText(von, nach)}`), [von, nach]);
  return knoepfe(
    akkordBtn(`${PLAY} Dominant\u00adseptakkord und Tonika (${paarSym(a.d7Symbol, a.tonikaSymbol)})`,
      ariaOf(`Dominantseptakkord und Tonika ${paarSymAria(a.d7Symbol, a.tonikaSymbol)}`), [a.d7, a.tonika])
    + stimme("Leitton", a.leitton) + stimme("Septime", a.septime));
}
// Stufe 7 in der Tonart k: „▶ Tonika – IV. Stufe (C – F)“, „▶ Tonika – V. Stufe (C – G)“ (je zwei Klänge; IV. und V.
// Stufe über der Tonika wie in der Aufgabe, klang-kern.folgeVon), darunter das Schema der Kadenz aus „Kadenz“
const STUFE_NAME = { 4: "IV.\u00a0Stufe", 5: "V.\u00a0Stufe" };
function stufe7(k) {
  const zwei = (deg) => {
    const { chords, syms } = folgeVon(k, deg === 4 ? [4, 5] : [5, 4]);
    return akkordBtn(`${PLAY} Tonika – ${STUFE_NAME[deg]} (${paarSym(syms[0], syms[1])})`,
      ariaOf(`Tonika – ${STUFE_NAME[deg].replace("\u00a0", " ")} ${paarSymAria(syms[0], syms[1])}`), [chords[0], chords[1]]);
  };
  return knoepfe(zwei(4) + zwei(5)) + kadenzSchema();
}

// Hörbeispiele der Stufe 5 bzw. 7 in einer beliebigen Dur-Tonart k (für die Tests an allen 15 Tonarten; in der App immer
// in beispielTonart). Andere Stufen: "".
export function tonartHtml(no, k) {
  if (no === 5) return stufe5(k);
  if (no === 7) return stufe7(k);
  return "";
}

// Hilfen der Stufe no (1, 3, 5, 7) zur Aufgabe item (optional; ohne Aufgabe beginnen die Beispiele auf c' bzw. stehen in
// C-Dur). Andere Stufen: "".
export const HILFE_STUFEN = Object.freeze([1, 3, 5, 7]);
export function hilfeHtml(no, item) {
  if (!HILFE_STUFEN.includes(no)) return "";
  if (no === 1 || no === 3) {
    const s = beispielStart(item);
    return `<div class="kl-hilfe" data-stufe="${no}" data-start="${s.letter}">${(no === 1 ? stufe1 : stufe3)(s)}</div>`;
  }
  const k = beispielTonart(item);
  return `<div class="kl-hilfe" data-stufe="${no}" data-tonart="${k.sig}">${tonartHtml(no, k)}</div>`;
}

/* ---------- Überschrift und Text je Stufe (Abschnitt 4; T36–T39) ---------- */

// Für level.helpsTitle und level.helpText (AP 4). Stufe 3: Überschrift und Text von „Hören“, Stufe 7 (wie Hören 7).
// „IV.\u00a0Stufe“ mit geschütztem Leerzeichen wie in „Kadenz“ (kadenz-hilfen.HILFE_TEXT 5).
export const HILFE_TITEL = Object.freeze({
  1: "Hilfen: Hörbeispiele",
  3: "Hilfen: Hörbeispiele",
  5: "Hilfen: Leitton und Septime",
  7: "Hilfen: Hörbeispiele",
});
export const HILFE_TEXT = Object.freeze({
  1: "Vergleiche mit den Beispielen. Summ erst den tieferen Ton, dann den höheren.",
  3: "Erst der Abstand, dann klein oder groß. Die kleine Form ist einen Halbton enger.",
  5: "Die Terz des Dominantseptakkords ist der Leitton: Er geht einen Halbton aufwärts zum Grundton der Tonika. Die Septime geht einen Halbton abwärts zur Terz der Tonika.",
  7: "Die IV.\u00a0Stufe liegt eine Quarte über der Tonika, die V.\u00a0Stufe eine Quinte. Hör auf den Sprung vom ersten zum zweiten Akkord.",
});
