// Paket „Hören“ (Welle 14 „Hörstufen“, PLAN Welle 14): 10 Stufen in fünf Paaren (mit Hilfen → ohne Hilfen):
// Ganz- oder Halbtonschritt, Rhythmus, Intervalle bis zur Quinte, groß/klein/rein, Dur oder Moll. Erst hören, dann
// antworten: alle Stufen sind Hörstufen (level.hear, Engine AP 1), die Aufgabe klingt vor der Antwort (q.hear), die
// Notenzeile bleibt bis zur Antwort leer (Stufen 3/4: die drei Takte zur Wahl), danach die Noten der Aufgabe.
// Rechenkern in hoeren-kern.js, Hilfen in hoeren-hilfen.js, Vorführungen und Lerntafeln in hoeren-demo.js.
// Zwei Denkschritte (AP 4, PLAN Abschnitt 1 und 6): 3 Töne zählen → Rhythmus, 7 Abstand → groß oder klein (Quarte
// und Quinte einschrittig), 9 untere Terz → Dur oder Moll (Schritt 1 klingt nur Grundton und Terz).
import { pickAmong } from "../adapt.js";
import { midi } from "../music.js";
import { triadLabel } from "./dreiklang-kern.js";
import {
  vorrat, statOf, IV, IV_KEYS, GROB, CLEF, hearOf, playOf, klangKey, ablenker, ABC, leereZeile, revealOf, taktWahlSvg,
  rhythmusName, einsatzText, paarText, halbtoeneText, tonZahlKnoepfe,
} from "./hoeren-kern.js";
import { hilfeHtml } from "./hoeren-hilfen.js";
import { intervallDemo, durMollDemo, rhythmusDemo, boards } from "./hoeren-demo.js";
import { liedTafel, liedBlock } from "./hoeren-lieder.js";

export { vorrat, statOf };

/* ---------- Auswahl einer Aufgabe ---------- */

// Nie dieselbe Aufgabe wie prev – verglichen wird, was man hört (klangKey: Cis–Dis klingt wie Des–Es). Mit ctx.notes
// gewichtet nach dem Fortschritt (adapt.js, wie „Intervalle“ und „Dreiklänge“): erst die Gruppe (statKey) gewichtet,
// dann gleichverteilt in der Gruppe (ctx.heute, ctx.rand). Ohne Nebenwirkung (nichts wird im Modul gemerkt).
export function pick(items, no, prev, ctx) {
  const rand = (ctx && ctx.rand) || Math.random;
  const pi = prev && prev.item ? prev.item : prev;
  const pk = pi && pi.art ? klangKey(pi) : null;
  const cand = items.filter((it) => klangKey(it) !== pk);
  const list = cand.length ? cand : items;
  if (ctx && ctx.notes) {
    const groups = [...new Set(list.map((it) => statOf(no, it)))];
    const g = pickAmong(groups, (x) => x, ctx.notes, rand, ctx.heute);
    const inG = list.filter((it) => statOf(no, it) === g);
    return inG[Math.min(inG.length - 1, Math.floor(rand() * inG.length))];
  }
  return list[Math.min(list.length - 1, Math.floor(rand() * list.length))];
}

const shuffle = (a, rand) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const cap = (t) => t[0].toUpperCase() + t.slice(1);
const andText = (xs) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} und ${xs[xs.length - 1]}`);

/* ---------- Grundlage jeder Aufgabe ---------- */

// Felder, die parallele Schritte lesen (PLAN Abschnitt 12): q.item (Eintrag des Vorrats, unverändert), q.clef,
// q.helpMarks (Töne der Aufgabe), q.statKey, q.hear, q.hearMode, q.countIn, q.pulse; dazu q.play/q.playTogether bzw.
// q.playMode (Klang nach der Antwort). Vor der Antwort eine leere Zeile, danach die Noten der Aufgabe.
function base(no, it) {
  const h = hearOf(it), p = playOf(it);
  return {
    svg: leereZeile(),
    revealSvg: revealOf(it),
    prompt: "",
    hear: h.hear, hearMode: h.hearMode,
    ...(h.countIn ? { countIn: h.countIn } : {}),
    ...(h.pulse ? { pulse: true } : {}),
    play: p.play,
    ...(p.playTogether ? { playTogether: true } : {}),
    ...(p.playMode ? { playMode: p.playMode } : {}),
    clef: CLEF,
    key: it.key,
    item: it,
    helpMarks: it.art === "dreiklang" ? it.notes : it.art === "rhythmus" ? [] : [it.low, it.high],
    statKey: statOf(no, it),
  };
}
const ht = (it) => halbtoeneText(midi(it.high) - midi(it.low));

/* ---------- Aufgaben je Art ---------- */

// Stufen 1, 2: Ganz- oder Halbtonschritt (Knöpfe in fester Reihenfolge)
const SCHRITT_KNOEPFE = ["Ganztonschritt", "Halbtonschritt"];
const schrittAufgabe = (no) => (it) => {
  const name = it.halb ? "Halbtonschritt" : "Ganztonschritt", weg = `${paarText(it.low, it.high)}, ${ht(it)}`;
  return { ...base(no, it), prompt: "Ganztonschritt oder Halbtonschritt?", answer: name, choices: SCHRITT_KNOEPFE,
    display: `${name} (${weg})`, reveal: `Richtig wäre: ${name} (${weg}).` };
};

// Stufen 3, 4: drei Takte A, B, C (der gehörte und zwei Ablenker in zufälliger Reihenfolge, Knöpfe immer A · B · C).
// Stufe 3 in zwei Schritten: Töne zählen (fest „4 · 5 · 6 · 7“, die Tonzahlen des Vorrats) → Rhythmus wählen. In Schritt 1 bleibt die
// Zeile leer – die drei Takte haben gleich viele Töne und verrieten die Zahl –, ab Schritt 2 stehen sie da
// (q.steps[1].svg). Kein eigenes hear in den Schritten: „Nochmal anhören“ spielt den Takt (Festlegungen vor AP 3, C 6).
// Knöpfe „Wie viele Töne?“ der Stufe 3: die Tonzahlen des Vorrats (4 bis 7)
export const TONZAHL_KNOEPFE = tonZahlKnoepfe(vorrat(3));
export const toeneText = (n) => `${n} ${n === 1 ? "Ton" : "Töne"}`;
const rhythmusAufgabe = (no, rand) => (it) => {
  const takte = shuffle([it, ...ablenker(it, rand, no)], rand), L = ABC[takte.indexOf(it)], name = rhythmusName(it.bar);
  const einsaetze = andText(it.einsaetze.map(einsatzText)), wahl = taktWahlSvg(takte, { knapp: true });
  const reveal = `Richtig wäre: ${L} – ${name}. Einsätze auf ${einsaetze}.`;
  if (no !== 3) {
    return { ...base(no, it), svg: wahl, takte, prompt: "Welchen Rhythmus hörst du?", answer: L, choices: ABC.slice(),
      display: `Rhythmus ${L}: ${name}`, reveal };
  }
  const n = it.toene, zahl = String(n), tz = toeneText(n);
  const s1 = { prompt: "Wie viele Töne hörst du?", choices: TONZAHL_KNOEPFE.slice(), answer: zahl,
    ok: `Richtig: ${tz}.`, bad: `Nicht ganz: Es waren ${tz}.` };
  return { ...base(no, it), takte, prompt: s1.prompt, answer: L, choices: ABC.slice(),
    steps: [s1, { prompt: `${tz} – welcher Rhythmus war es?`, choices: ABC.slice(), answer: L, svg: wahl }],
    display: `${tz} → Rhythmus ${L}: ${name}`, reveal,
    partial: `Das Bild stimmt, die Zahl nicht: Es waren ${tz}.` };
};

// Stufen 5, 6: Abstand (Sekunde, Terz, Quarte, Quinte)
const INTERVALL_FRAGE = "Welches Intervall hörst du?";
const grobAufgabe = (no) => (it) => {
  const t = IV[it.iv], paar = paarText(it.low, it.high);
  return { ...base(no, it), prompt: INTERVALL_FRAGE, answer: t.grob, choices: GROB.slice(),
    display: `${t.grob} (${paar}, ${t.name})`, reveal: `Richtig wäre: ${t.grob} (${paar}, ${t.name}, ${ht(it)}).` };
};
// Stufe 7: Abstand → klein oder groß (Knöpfe der zur richtigen Antwort passenden Intervalle, auch wenn Schritt 1
// daneben lag; wie „Intervalle“). Quarte und Quinte gibt es nur rein: ein Schritt (kein Schritt mit einem Knopf), die
// Rückmeldung nennt „reine …“. Kein eigenes hear in den Schritten (C 6).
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
// Stufe 8: sechs Knöpfe in zwei Spalten
const sechsAufgabe = (no) => (it) => {
  const t = IV[it.iv], weg = `${paarText(it.low, it.high)}, ${ht(it)}`;
  return { ...base(no, it), prompt: INTERVALL_FRAGE, answer: t.name, choices: IV_KEYS.map((k) => IV[k].name), cols: 2,
    display: `${t.name} (${weg})`, reveal: `Richtig wäre: ${t.name} (${weg}).` };
};

// Stufen 9, 10: Dur oder Moll. Stufe 9 in zwei Schritten: untere Terz (klingt: nur Grundton und Terz, nacheinander,
// dann zusammen – PLAN Abschnitt 1; q.steps[0].hear, hearMode "sequence-together", Prüfung M3) → Dur oder Moll (klingt: der Dreiklang noch einmal,
// q.steps[1].hear; die Engine spielt ihn beim Schrittwechsel von selbst). Knöpfe: kleine Terz · große Terz, Dur · Moll.
export const TERZ_KNOEPFE = ["kleine Terz", "große Terz"];
const durMollAufgabe = (no) => (it) => {
  const [g, t] = it.notes, n = midi(t) - midi(g), terz = n === 4 ? "große" : "kleine";
  const label = triadLabel(it.root, it.type === "Dur" ? "dur" : "moll"), h = hearOf(it);
  const q = { ...base(no, it), prompt: "Dur oder Moll?", answer: it.type, choices: ["Dur", "Moll"],
    display: `${terz} Terz unten → ${it.type} (${label})`,
    reveal: `Richtig wäre: ${it.type}. Unten liegt eine ${terz} Terz (${paarText(g, t)}, ${halbtoeneText(n)}): ${label}.` };
  if (no !== 9) return q;
  const s1 = { prompt: "Hör auf die untere Terz: klein oder groß?", choices: TERZ_KNOEPFE.slice(), answer: `${terz} Terz`,
    hear: [g, t], hearMode: "sequence-together", ok: `Richtig: unten eine ${terz} Terz.`, bad: `Nicht ganz: Unten liegt eine ${terz} Terz.` };
  return { ...q, prompt: s1.prompt,
    steps: [s1, { prompt: `${cap(terz)} Terz unten – Dur oder Moll?`, choices: ["Dur", "Moll"], answer: it.type, hear: h.hear.slice(), hearMode: h.hearMode }],
    partial: `Dur oder Moll stimmt, die Terz nicht: ${terz} Terz unten → ${it.type}.` };
};

/* ---------- Hilfen (Abschnitt 3; Inhalt AP 5) ---------- */

const H = {
  1: { helpsTitle: "Hilfen: Hörbeispiele", helpText: "Halbtonschritt: zwei Tasten direkt nebeneinander. Ganztonschritt: eine Taste liegt dazwischen." },
  3: { helpsTitle: "Hilfen: Grundschlag und Zählen", helpText: "Zähle beim Hören mit. Jeder Ton, der neu anfängt, zählt – auch zwei gleiche hintereinander.", demo: (q) => rhythmusDemo(q.item, q.takte) },
  5: { helpsTitle: "Hilfen: Hörbeispiele", helpText: "Vergleiche mit den Beispielen. Je weiter der zweite Ton springt, desto größer das Intervall." },
  7: { helpsTitle: "Hilfen: Hörbeispiele", helpText: "Erst der Abstand, dann klein oder groß. Die kleine Form ist einen Halbton enger.", demo: (q) => intervallDemo(q.item) },
  9: { helpsTitle: "Hilfen: Hörbeispiele", helpText: "Dreiklang in Grundstellung: Dur hat unten die große Terz (4 Halbtöne), Moll die kleine Terz (3 Halbtöne).", demo: (q) => durMollDemo(q.item) },
};
// Hilfen: Bereich aus hoeren-hilfen.js („tabelle“); Stufe 1 dazu die Klaviatur (PLAN Abschnitt 3: „Klaviatur (nach der
// Antwort markiert)“). In Hörstufen zeigt die Engine sie vor der Antwort ohne Marken und ohne Ausschnitt und markiert
// q.helpMarks erst nach der letzten Antwort (Vertrag „Geprüft M2“).
// helpTable bekommt die Aufgabe als ctx.q (Engine seit Prüfung M2): Anfangston der Hörbeispiele c' bzw. g'
export const HELPS = { 1: ["klaviatur", "tabelle"] };
// Seit Welle Liedanfänge (AP 4): hinter der Tabelle der Block „Merkhilfe: Liedanfänge“ (liedBlock; nur für die Stufen in
// LIED_STUFEN, 5 und 7 – für 1, 3, 9 liefert er "", ihr HTML bleibt gleich), mit den eigenen Beispielen aus ctx.state.
const helpsOf = (no) => (H[no] ? {
  helps: (HELPS[no] || ["tabelle"]).slice(),
  helpTable: (ctx) => { const item = ctx && ctx.q ? ctx.q.item : undefined; return hilfeHtml(no, item) + liedBlock(no, item, ctx && ctx.state); },
  ...H[no],
} : {});

/* ---------- Voraussetzungen (Abschnitt 7) ---------- */

const VORAUSSETZUNGEN = {
  // guess auch in Stufe 1 (zwei Knöpfe; Regel der Architektur „guess genau die Stufen mit nur zwei Knöpfen“, wie
  // Tonschritte 1, bis Welle 16 Tonleitern 1); der Plan nennt in Abschnitt 7 nur 2 und 10 – wirkt nur in „Wiederholen“, Stufe 1 kommt nicht in den Kasten
  1: { needs: ["schritte-3"], guess: true },
  2: { needs: ["schritte-3"], skill: "Ganz- und Halbtonschritt hören", guess: true },
  3: { needs: ["notenwerte-5"], stepNeeds: [[], ["notenwerte-5"]] },
  // skill nur an Stufen, auf die eine Kante zeigt (Architektur, Test in repeat.test.js); der Plan nennt in Abschnitt 7
  // auch „Rhythmus hören“ (4) und „Dur und Moll hören“ (10) – keine Stufe verweist dorthin, [OFFEN] im Bericht
  // Punktierte Viertel in Stufe 4 (Korrektur M4, Lehrkraft B1): Punktierungen übt erst Notenwerte 7 („Punktierungen
  // ohne Hilfen“), Notenwerte 5 hat keine punktierte Note
  4: { needs: ["notenwerte-5", "notenwerte-7"] },
  5: { needs: ["hoeren-2", "intervall-2"] },
  6: { needs: ["hoeren-2", "intervall-2"], skill: "Intervalle bis zur Quinte hören" },
  7: { needs: ["hoeren-6", "intervall-4"], stepNeeds: [["hoeren-6"], ["intervall-4"]] },
  8: { needs: ["hoeren-6", "intervall-4"], skill: "Groß, klein und rein hören" },
  9: { needs: ["hoeren-8", "dreiklang-2"], stepNeeds: [["hoeren-8"], ["dreiklang-2"]] },
  10: { needs: ["hoeren-8", "dreiklang-2"], guess: true },
};

/* ---------- Die 10 Stufen (Abschnitt 2; Texte freigegeben) ---------- */

const n = (no) => vorrat(no).length;
const RAW = [
  { title: "Ganz- oder Halbtonschritt", subtitle: `Aufwärts · ${n(1)} Aufgaben · mit Hilfen`, make: () => schrittAufgabe(1),
    // „e–\u2060f“: Wortverbinder nach dem Strich, kein Umbruch mitten im Tonpaar (Korrektur M4, Jugendliche B3)
    hint: "Zwei Töne nacheinander. Liegen sie einen Halbton auseinander (wie e–\u2060f) oder einen Ganzton (wie f–\u2060g)?" },
  { title: "Ganz- oder Halbtonschritt ohne Hilfen", subtitle: `Aufwärts · ${n(2)} Aufgaben`, make: () => schrittAufgabe(2),
    hint: "Ganz oder halb? Hör genau hin – „Nochmal anhören“ geht sooft du willst." },
  { title: "Rhythmus hören", subtitle: `4/4-Takt · ${n(3)} Aufgaben · zwei Schritte · mit Hilfen`, make: (rand) => rhythmusAufgabe(3, rand),
    hint: "Erst zählt die App vor (vier Klicks), dann klingt ein Takt. Zähle die Töne, dann wähle das passende Notenbild." },
  { title: "Rhythmus hören ohne Hilfen", subtitle: `4/4-Takt mit Pausen und Punkten · ${n(4)} Aufgaben`, make: (rand) => rhythmusAufgabe(4, rand),
    hint: "Jetzt auch mit Pausen und Punkten. Der leise Klick ist der Grundschlag." },
  { title: "Intervalle bis zur Quinte", subtitle: "Sekunde bis Quinte · mit Hilfen", make: () => grobAufgabe(5),
    hint: "Zwei Töne nacheinander, aufwärts. Wie weit liegen sie auseinander: Sekunde, Terz, Quarte oder Quinte?" },
  // Wortlaut „wie 5, ohne „aufwärts“ gekürzt“ (PLAN Abschnitt 2, nach Messung durch AP 4)
  { title: "Intervalle bis zur Quinte ohne Hilfen", subtitle: "Sekunde bis Quinte", make: () => grobAufgabe(6),
    hint: "Zwei Töne nacheinander. Wie weit liegen sie auseinander: Sekunde, Terz, Quarte oder Quinte?" },
  { title: "Groß, klein, rein", subtitle: "Sekunde bis Quinte · zwei Schritte · mit Hilfen", make: () => feinAufgabe(7),
    hint: "Erst der Abstand, dann genauer: Sekunden und Terzen gibt es klein und groß, Quarte und Quinte sind rein." },
  { title: "Groß, klein, rein ohne Hilfen", subtitle: "Sekunde bis Quinte · sechs Intervalle", make: () => sechsAufgabe(8),
    hint: "Sechs Intervalle bis zur Quinte. Erst hören, dann wählen." },
  { title: "Dur oder Moll", subtitle: "Dreiklänge · zwei Schritte · mit Hilfen", make: () => durMollAufgabe(9),
    hint: "Erst klingen Grundton und Terz, dann der ganze Dreiklang. Hör auf die untere Terz: groß → Dur, klein → Moll." },
  { title: "Dur oder Moll ohne Hilfen", subtitle: "Dreiklänge in Grundstellung", make: () => durMollAufgabe(10),
    // „In Grundstellung“: in einer Umkehrung liegt unten eine andere Terz (Entscheidung Sandra 07.12.2026, Korrektur M4)
    hint: "Dur oder Moll? In Grundstellung entscheidet die untere Terz." },
];

const checkChoice = (q, value) => value === q.answer;
export const ZWEI_SCHRITTE = [3, 7, 9];

const levels = RAW.map((r, i) => {
  const no = i + 1, items = vorrat(no);
  return {
    id: "hoeren-" + no,
    no,
    title: r.title,
    subtitle: r.subtitle,
    hint: r.hint,
    input: "choices",
    hear: true,
    // alle Hörstufen warten nach der Antwort auf „Nächste Aufgabe“ (Noten ansehen, noch einmal hören)
    autoNext: false,
    items,
    // zwei Denkschritte in 3, 7, 9 (Startkarte: „Beide Schritte müssen stimmen.“)
    ...(ZWEI_SCHRITTE.includes(no) ? { twoSteps: true } : {}),
    example: leereZeile(),
    ...helpsOf(no),
    question(prev, ctx) {
      return r.make((ctx && ctx.rand) || Math.random)(pick(items, no, prev, ctx));
    },
    check: checkChoice,
    ...VORAUSSETZUNGEN[no],
  };
});

export default {
  id: "hoeren",
  title: "Hören",
  short: "Hören",
  subtitle: "Intervalle, Dur und Moll, Rhythmus – erst hören, dann antworten",
  levels,
  // Lerntafeln: die sieben aus hoeren-demo.js, „Liedanfänge als Merkhilfe“ an vierter Stelle (Welle Liedanfänge, AP 4;
  // nach „So hörst du ein Intervall“)
  learn: ((b) => [...b.slice(0, 3), liedTafel(), ...b.slice(3)])(boards()),
  blitz: null,
};
