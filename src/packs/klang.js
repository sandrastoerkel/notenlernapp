// Paket „Hören 2“ (Welle „Hören 2“, AP 4; PLAN Welle „Hören 2“, Abschnitte 2, 3, 6, 7 und 10): 8 Stufen in vier Paaren
// (mit Hilfen → ohne Hilfen): Intervalle im Zusammenklang, erst der Abstand (1/2), dann groß, klein, rein (3/4);
// Dominantseptakkord und Tonika mit den zwei Stimmen Leitton und Septime (5/6); Kadenz hören – vier Akkorde aus I, IV,
// V (7/8). Erst hören, dann antworten: alle Stufen sind Hörstufen (level.hear), nur Violinschlüssel; vor der Antwort
// eine leere Zeile, danach die Noten. Stufen 1–4 nehmen den Vorrat von Hören 5–8 (ohne vz), 5–8 die Dur-Tonarten der
// Auswahl der Lehrkraft (vzOf, nie klasse.vz direkt; KLANG_MIT_VZ); level.items ist der Vorrat der Voreinstellung.
// Rechenkern in klang-kern.js, Hilfen in klang-hilfen.js, Vorführungen und Lerntafeln in klang-demo.js; die Aufgaben
// 1–4 entstehen wie Hören 5–8 (eigene kurze Fassungen, hoeren.js bleibt unverändert), nur Klang, Zeile und statKey
// sind anders. Klang vor der Antwort: 1–4 beide Töne zugleich (q.hear, hearMode "together"), 5–8 Klänge nacheinander
// (q.hearChords; in Stufe 7 hört Schritt 1 nur Tonika und zweiten Akkord, q.steps[0].hearChords). Nach der Antwort
// 1–4 nacheinander, dann zusammen (playMode), 5–8 dieselben Klänge (q.playChords).
// Noch nicht in PACKS (Registrierung in AP 5a). Texte: Entwurf (PLAN Abschnitt 10), nach Sandras Rückkehr prüfen.
import { pickAmong } from "../adapt.js";
import { midi, pc, ROMAN } from "../music.js";
import { vzOf } from "../klasse.js";
import { IV, IV_KEYS, GROB, CLEF, leereZeile, paarText, halbtoeneText } from "./hoeren-kern.js";
import { FORMEL_STRICH, KADENZ_FORMEL } from "./kadenz-kern.js";
import {
  vorrat, hearOf, playOf, klangKey, revealOf, leerBreit, statOf, aufloesungVon, FOLGEN, STIMMEN, RICHTUNG,
  KLANG_MIT_VZ,
} from "./klang-kern.js";
import { hilfeHtml, HILFE_TITEL, HILFE_TEXT, HILFE_STUFEN } from "./klang-hilfen.js";
import { VORFUEHRUNGEN, boards, formelOf } from "./klang-demo.js";

// Aus dem Kern weitergereicht (Aufrufer und Tests)
export { vorrat, statOf, KLANG_MIT_VZ };

/* ---------- Auswahl einer Aufgabe ---------- */

// Klingen zwei Einträge (fast) gleich? Gleich, was man hört (klangKey: Fis-/Ges-Dur in 5/6 klingen gleich), und in
// 5–8 auch dieselbe Stimme bzw. Folge in Tonarten mit demselben Grundton im Klang (Cis-/Des-Dur in 5/6, Fis-/Ges-Dur
// in 7/8: nach den Lagen eine Oktave auseinander, klangKey verschieden; Prüfung AP 2, C2).
const tonKlasse = (it) => pc(midi(it.k.tonic));
const was = (it) => (it.art === "aufloesung" ? it.stimme : it.folge.join(""));
export function klingtGleich(a, b) {
  if (klangKey(a) === klangKey(b)) return true;
  return a.art !== "intervall" && a.art === b.art && tonKlasse(a) === tonKlasse(b) && was(a) === was(b);
}
// Nie dieselbe Aufgabe wie prev – verglichen wird, was man hört (klingtGleich). Mit ctx.notes gewichtet nach dem
// Fortschritt (adapt.js, wie „Hören“): erst die Gruppe (statKey) gewichtet, dann gleichverteilt in der Gruppe
// (ctx.heute, ctx.rand). Ohne Nebenwirkung.
export function pick(items, no, prev, ctx) {
  const rand = (ctx && ctx.rand) || Math.random;
  const pi = prev && prev.item ? prev.item : prev;
  const cand = pi && pi.art ? items.filter((it) => !klingtGleich(it, pi)) : items;
  const list = cand.length ? cand : items;
  if (ctx && ctx.notes) {
    const groups = [...new Set(list.map((it) => statOf(no, it)))];
    const g = pickAmong(groups, (x) => x, ctx.notes, rand, ctx.heute);
    const inG = list.filter((it) => statOf(no, it) === g);
    return inG[Math.min(inG.length - 1, Math.floor(rand() * inG.length))];
  }
  return list[Math.min(list.length - 1, Math.floor(rand() * list.length))];
}

/* ---------- Grundlage jeder Aufgabe ---------- */

// Felder: q.item (Eintrag des Vorrats, unverändert; Hilfen und Vorführungen lesen nur ihn), q.clef, q.key, q.statKey;
// Klang vor der Antwort (1–4 q.hear/q.hearMode, 5–8 q.hearChords) und danach (1–4 q.play/q.playMode, 5–8
// q.playChords); vor der Antwort die leere Zeile (5–8 so breit wie die Zeile danach), danach die Noten.
function base(no, it) {
  const h = hearOf(it), p = playOf(it);
  const common = { prompt: "", revealSvg: revealOf(it), clef: CLEF, key: it.key, item: it, statKey: statOf(no, it) };
  if (it.art === "intervall") {
    return { ...common, svg: leereZeile(), hear: h.hear, hearMode: h.hearMode, play: p.play, playMode: p.playMode,
      helpMarks: [it.low, it.high] };
  }
  return { ...common, svg: leerBreit(), hearChords: h.hearChords, playChords: p.playChords };
}

/* ---------- Stufen 1–4: Intervalle im Zusammenklang (Fragen und Texte wie Hören 5–8) ---------- */

const ht = (it) => halbtoeneText(midi(it.high) - midi(it.low));
const INTERVALL_FRAGE = "Welches Intervall hörst du?";
// Stufen 1, 2: Abstand (Sekunde, Terz, Quarte, Quinte)
const grobAufgabe = (no) => (it) => {
  const t = IV[it.iv], paar = paarText(it.low, it.high);
  return { ...base(no, it), prompt: INTERVALL_FRAGE, answer: t.grob, choices: GROB.slice(),
    display: `${t.grob} (${paar}, ${t.name})`, reveal: `Richtig wäre: ${t.grob} (${paar}, ${t.name}, ${ht(it)}).` };
};
// Stufe 3: Abstand → klein oder groß; Quarte und Quinte einschrittig (es gibt sie nur rein). Kein eigener Klang je
// Schritt („Nochmal anhören“ spielt beide Töne zugleich).
const feinAufgabe = (no) => (it) => {
  const t = IV[it.iv], paar = paarText(it.low, it.high), weg = `${paar}, ${ht(it)}`;
  const s1 = { prompt: INTERVALL_FRAGE, choices: GROB.slice(), answer: t.grob };
  const knoepfe = IV_KEYS.filter((k) => IV[k].grob === t.grob).map((k) => IV[k].name);
  if (knoepfe.length < 2) {
    return { ...base(no, it), prompt: INTERVALL_FRAGE, answer: t.grob, choices: GROB.slice(), steps: [s1],
      display: `${t.grob} → ${t.name} (${weg})`, reveal: `Richtig wäre: ${t.grob} (${paar}, ${t.name}, ${ht(it)}).` };
  }
  return { ...base(no, it), prompt: INTERVALL_FRAGE, answer: t.name, choices: knoepfe,
    steps: [{ ...s1, ok: `Richtig: eine ${t.grob}.`, bad: `Nicht ganz: Es war eine ${t.grob}.` },
      { prompt: `${t.grob} – klein oder groß?`, choices: knoepfe, answer: t.name }],
    display: `${t.grob} → ${t.name} (${weg})`, reveal: `Richtig wäre: ${t.name} (${weg}).`,
    partial: `Klein oder groß stimmt, der Abstand nicht: ${t.grob} → ${t.name}.` };
};
// Stufe 4: sechs Knöpfe in zwei Spalten
const sechsAufgabe = (no) => (it) => {
  const t = IV[it.iv], weg = `${paarText(it.low, it.high)}, ${ht(it)}`;
  return { ...base(no, it), prompt: INTERVALL_FRAGE, answer: t.name, choices: IV_KEYS.map((k) => IV[k].name), cols: 2,
    display: `${t.name} (${weg})`, reveal: `Richtig wäre: ${t.name} (${weg}).` };
};

/* ---------- Stufen 5, 6: Dominantseptakkord – Leitton und Septime ---------- */

// Symbole „G7 → C“ aus klang-kern.aufloesungVon (dieselben wie über den Akkorden der Zeile nach der Antwort).
// Richtung und Stimme haben in RICHTUNG und STIMMEN denselben Index (Leitton aufwärts, Septime abwärts). Kein Klang je
// Schritt: In Stufe 5 nur q.hearChords (Prüfung AP 2, C6 – sonst klänge der Schrittwechsel neu); „Nochmal anhören“
// spielt alles.
const STIMME_SATZ = {
  leitton: { ziel: "zum Grundton der Tonika", pron: "Er" },
  septime: { ziel: "zur Terz der Tonika", pron: "Sie" },
};
function aufloesungTexte(it) {
  const i = STIMMEN.findIndex((s) => s.toLowerCase() === it.stimme), a = aufloesungVon(it.k);
  return { name: STIMMEN[i], r: RICHTUNG[i], s: STIMME_SATZ[it.stimme], paar: paarText(it.von, it.nach),
    weg: `${a.d7Symbol} → ${a.tonikaSymbol}` };
}
const aufloesungBasis = (no, it) => {
  const { name, r, s, paar, weg } = aufloesungTexte(it);
  return {
    ...base(no, it), answer: name, choices: STIMMEN.slice(),
    display: `${r} → ${name} (${paar}, ${s.ziel}; ${weg})`,
    reveal: `Richtig wäre: ${name}. ${s.pron} geht einen Halbton ${r} ${s.ziel} (${paar}, ${weg} in ${it.k.name}).`,
  };
};
// Stufe 5: Richtung → Stimme (F17: Schritt 1 ist das Hören, Schritt 2 das Benennen nach der Regel)
const aufloesungZweiSchritte = (no) => (it) => {
  const b = aufloesungBasis(no, it), { name, r } = aufloesungTexte(it);
  const s1 = { prompt: "Eine Stimme allein: Geht sie aufwärts oder abwärts?", choices: RICHTUNG.slice(), answer: r,
    ok: `Richtig: Die Stimme geht einen Halbton ${r}.`, bad: `Nicht ganz: Die Stimme geht einen Halbton ${r}.` };
  const s2 = { prompt: `Halbton ${r} – Leitton oder Septime?`, choices: STIMMEN.slice(), answer: name };
  return { ...b, prompt: s1.prompt, steps: [s1, s2],
    partial: `Die Stimme stimmt, die Richtung nicht: Halbton ${r} → ${name}.` };
};
// Stufe 6: einschrittig
const aufloesungAufgabe = (no) => (it) => ({ ...aufloesungBasis(no, it), prompt: "Leitton oder Septime?" });

/* ---------- Stufen 7, 8: Kadenz hören ---------- */

// ⟨F⟩ Folge in Stufen („I – IV – V – I“, unteilbar über FORMEL_STRICH, wie die Knöpfe der Stufe 8), ⟨S⟩ dieselbe Folge
// in Akkordsymbolen („D – G – A – D“, ebenso unteilbar). Nur I – IV – V – I heißt „die einfache Kadenz“ (F9).
export const FOLGEN_KNOEPFE = Object.freeze(FOLGEN.map(formelOf));
const STUFE = (deg) => `${ROMAN[deg - 1]}.\u00a0Stufe`;
const ABSTAND = { 4: IV.r4.grob, 5: IV.r5.grob };
const MITTE_KNOEPFE = [4, 5].map((d) => ROMAN[d - 1]);
const istEinfach = (folge) => formelOf(folge) === KADENZ_FORMEL;
const folgeBasis = (no, it) => {
  const F = formelOf(it.folge), S = it.syms.join(FORMEL_STRICH), einfach = istEinfach(it.folge);
  return {
    ...base(no, it), answer: F, choices: FOLGEN_KNOEPFE.slice(), cols: 2,
    display: `${F} (${S} in ${it.k.name})${einfach ? " – die einfache Kadenz" : ""}`,
    reveal: `Richtig wäre: ${F} (${S} in ${it.k.name}).${einfach ? " Das ist die einfache Kadenz." : ""}`,
  };
};
// Stufe 7: zweiter Akkord → dritter Akkord (je Schritt „IV · V“, ohne die zwei Spalten der Stufe 8). Schritt 1 hört
// nur Tonika und zweiten Akkord (steps[0].hearChords), Schritt 2 alle vier (q.hearChords; die Engine spielt sie beim
// Schrittwechsel von selbst, hearChanged). Jede Aufgabe mit steps[0].hearChords trägt auch q.hearChords (Prüfung AP 1,
// C3).
const folgeZweiSchritte = (no) => (it) => {
  const { cols, ...b } = folgeBasis(no, it), [zwei, drei] = it.folge, fakt = `${STUFE(zwei)}, eine ${ABSTAND[zwei]} über der Tonika.`;
  const s1 = { prompt: `Tonika, dann ein zweiter Akkord: IV. oder ${STUFE(5)}?`, choices: MITTE_KNOEPFE.slice(),
    answer: ROMAN[zwei - 1], hearChords: hearOf(it, 0).hearChords,
    ok: `Richtig: die ${fakt}`, bad: `Nicht ganz: Es war die ${fakt}` };
  const s2 = { prompt: "Jetzt alle vier Akkorde: Welche Stufe ist der dritte?", choices: MITTE_KNOEPFE.slice(), answer: ROMAN[drei - 1] };
  return { ...b, prompt: s1.prompt, answer: s2.answer, choices: s2.choices.slice(), steps: [s1, s2],
    partial: `Der dritte Akkord stimmt, der zweite nicht: ${formelOf(it.folge)}.` };
};
// Stufe 8: vier Folgen in zwei Spalten
const folgeAufgabe = (no) => (it) => ({ ...folgeBasis(no, it), prompt: "Welche Folge hörst du?" });

/* ---------- Hilfen und Vorführungen (Abschnitt 4) ---------- */

// Überschrift, Text und Hörbeispiele aus klang-hilfen.js (Bereich „tabelle“; die Hörbeispiele zur Aufgabe über
// ctx.q.item, Zusage Z6), Vorführungen 3, 5, 7 aus klang-demo.js
const H = Object.fromEntries(HILFE_STUFEN.map((no) => [no, {
  helps: ["tabelle"], helpsTitle: HILFE_TITEL[no], helpText: HILFE_TEXT[no],
  helpTable: (ctx) => hilfeHtml(no, ctx && ctx.q ? ctx.q.item : undefined),
  ...(VORFUEHRUNGEN[no] ? { demo: VORFUEHRUNGEN[no] } : {}),
}]));

/* ---------- Voraussetzungen (Abschnitt 7) ---------- */

// needs nur, wo die Voreinstellung (die letzte Stufe ohne Hilfen davor im Paket) etwas anderes ergäbe; Ziele ohne
// Hilfen, früher, mit skill (alle Ziele außer klang-2 tragen ihr skill schon). guess genau an der Stufe mit nur zwei
// Knöpfen in einem Schritt (6).
const VORAUSSETZUNGEN = {
  1: { needs: ["hoeren-6"] },
  2: { needs: ["hoeren-6"], skill: "Intervalle im Zusammenklang hören" },
  3: { needs: ["klang-2", "hoeren-8"], stepNeeds: [["klang-2"], ["hoeren-8"]] },
  4: { needs: ["klang-2", "hoeren-8"] },
  5: { needs: ["hoeren-2", "dreiklang-12"], stepNeeds: [["hoeren-2"], ["dreiklang-12"]] },
  6: { needs: ["hoeren-2", "dreiklang-12"], guess: true },
  7: { needs: ["hoeren-6", "kadenz-6"] },
  8: { needs: ["hoeren-6", "kadenz-6"] },
};

/* ---------- Die 8 Stufen (Abschnitte 2 und 3; Texte: Entwurf) ---------- */

const D7 = "Dominant\u00adseptakkord";
// make → Aufgabe aus einem Eintrag; wort: Untertitel der Stufen ohne Hilfen 6 und 8 (T11)
const RAW = [
  { title: "Intervalle im Zusammenklang", make: () => grobAufgabe(1),
    hint: "Zwei Töne klingen zusammen. Wie weit liegen sie auseinander: Sekunde, Terz, Quarte oder Quinte?" },
  { title: "Intervalle im Zusammenklang ohne Hilfen", make: () => grobAufgabe(2),
    hint: "Zwei Töne zusammen. Summ erst den tieferen, dann den höheren – wie weit liegen sie auseinander?" },
  { title: "Groß, klein, rein im Zusammenklang", make: () => feinAufgabe(3),
    hint: "Erst der Abstand, dann genauer: Sekunden und Terzen gibt es klein und groß, Quarte und Quinte sind rein." },
  { title: "Groß, klein, rein im Zusammenklang ohne Hilfen", make: () => sechsAufgabe(4),
    hint: "Sechs Intervalle bis zur Quinte, beide Töne zusammen. Erst hören, dann wählen." },
  { title: `${D7}: Leitton und Septime`, make: () => aufloesungZweiSchritte(5),
    hint: `Erst klingt der ${D7}, dann die Tonika. Danach hörst du eine Stimme allein: Geht sie aufwärts oder abwärts?` },
  { title: `${D7}: Leitton und Septime ohne Hilfen`, make: () => aufloesungAufgabe(6), wort: "Aufgaben",
    hint: "Der Leitton geht einen Halbton aufwärts, die Septime einen Halbton abwärts. Welche Stimme hörst du?" },
  { title: "Kadenz hören", make: () => folgeZweiSchritte(7),
    hint: `Vier Akkorde, der erste und der letzte sind die Tonika. Hör auf die zwei in der Mitte: IV. oder ${STUFE(5)}?` },
  { title: "Kadenz hören ohne Hilfen", make: () => folgeAufgabe(8), wort: "Folgen",
    hint: `Welche Folge hörst du? Die einfache Kadenz ist ${KADENZ_FORMEL}.` },
];

// Untertitel (Abschnitt 2): 1–4 fest (wie Hören 5–8), 5–8 mit der Tonarten-Auswahl aus dem Spielstand („Dur bis 4
// Vorzeichen · zwei Schritte · mit Hilfen“ bzw. „Dur bis 4 Vorzeichen · 18 Aufgaben“), die Zahl aus dem Vorrat der
// Auswahl
const SUB_1_4 = {
  1: "Sekunde bis Quinte · mit Hilfen",
  2: "Sekunde bis Quinte",
  3: "Sekunde bis Quinte · zwei Schritte · mit Hilfen",
  4: "Sekunde bis Quinte · sechs Intervalle",
};
export function subtitleOf(no, ctx) {
  if (SUB_1_4[no]) return SUB_1_4[no];
  const vz = vzOf(ctx && ctx.state), r = RAW[no - 1];
  return `Dur bis ${vz} Vorzeichen · ${r.wort ? `${vorrat(no, vz).length} ${r.wort}` : "zwei Schritte · mit Hilfen"}`;
}

const checkChoice = (q, value) => value === q.answer;
export const ZWEI_SCHRITTE = Object.freeze([3, 5, 7]);

const levels = RAW.map((r, i) => {
  const no = i + 1, items = vorrat(no), mitVz = KLANG_MIT_VZ.includes(no);
  return {
    id: "klang-" + no,
    no,
    title: r.title,
    subtitle: mitVz ? (ctx) => subtitleOf(no, ctx) : subtitleOf(no),
    hint: r.hint,
    input: "choices",
    hear: true,
    // alle Hörstufen warten nach der Antwort auf „Nächste Aufgabe“ (Noten ansehen, noch einmal hören)
    autoNext: false,
    items,
    // zwei Denkschritte in 3, 5, 7 (Startkarte: „Beide Schritte müssen stimmen.“)
    ...(ZWEI_SCHRITTE.includes(no) ? { twoSteps: true } : {}),
    // Startkarte: die leere Zeile wie vor der Antwort (5–8 in der Breite der Zeile danach)
    example: mitVz ? leerBreit() : leereZeile(),
    ...(H[no] || {}),
    question(prev, ctx) {
      const vz = vzOf(ctx && ctx.state);
      return r.make()(pick(mitVz ? vorrat(no, vz) : items, no, prev, ctx));
    },
    check: checkChoice,
    ...VORAUSSETZUNGEN[no],
  };
});

export default {
  id: "klang",
  title: "Hören 2",
  short: "Hören 2",
  // „Dominant\u00adseptakkord“ mit weichem Trennzeichen (Regel CLAUDE.md, LESSONS: lange Wörter in der Anzeige)
  subtitle: `Zusammenklänge: Intervalle, ${D7}, Kadenz – erst hören, dann antworten`,
  levels,
  learn: boards(),
  blitz: null,
};
