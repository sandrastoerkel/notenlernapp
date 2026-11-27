// Paket „Dreiklänge“ (Welle 13 „Dreiklänge Schritt für Schritt“, PLAN Welle 13): 16 Stufen von „Dur oder Moll“ bis
// zu den Umkehrungen des Dominantseptakkords, je eine Stufe mit Hilfen (ungerade Nummern) und eine ohne. Ersetzt das
// Paket „Dreiklänge und Quintenzirkel“ (akkorde-1 … -6; Umstellung alter Spielstände: migrateDreiklang in store.js).
// Rechenkern in dreiklang-kern.js, Hilfen in dreiklang-hilfen.js, Vorführungen und Lerntafeln in dreiklang-demo.js,
// Notensatz in src/chord.js.
// Stand Schritt 2 (Gerüst): Alle Stufen sind noch einschrittig. Die Stufen mit Hilfen fragen bis Schritt 3 nur nach
// der Antwort ihres zweiten Denkschritts und warten auf „Nächste Aufgabe“; Schritt 3 baut die zwei Schritte (q.steps)
// und die Texte. Die Stufen 9 bis 16 nehmen ihre Aufgaben aus den Tonarten der Auswahl der Lehrkraft (vzOf, nie
// klasse.vz direkt); level.items ist der Vorrat für die Voreinstellung (bis 4 Vorzeichen).
import { LETTERS, midi, pc, gName, ROMAN, INVERSIONS, triadName, spell } from "../music.js";
import { staffSvg } from "../staff.js";
import { chordSvg, placeLow } from "../chord.js";
import { pickAmong } from "../adapt.js";
import { vzOf } from "../klasse.js";
import { COUNT_RULE } from "../demo.js";
import {
  vorrat, statOf, TYPE_NAMES, TYPEN_DUR_MOLL, TYPEN_ALLE, INVERSION_LABELS, D7_LABELS, triadLabel, terzenText, d7,
  symbol, tonartKnoepfe, STUFEN_MIT_VZ,
} from "./dreiklang-kern.js";
import { terzTabelle, typenTabelle, stellungTabelle, terzenreihe, stufenTabelle, symbolZeile, d7StellungTabelle, d7TerzenZeile } from "./dreiklang-hilfen.js";
import { terzenDemo, stellungDemo, grundtonDemo, stufenDemo, d7Demo, symbolDemo, d7StellungDemo, boards } from "./dreiklang-demo.js";

// Aus dem Kern weitergereicht (Aufrufer und Tests)
export { vorrat, statOf, INVERSION_LABELS, D7_LABELS, triadLabel };

const CHORD_X = 170;
const namen = (notes) => notes.map(gName).join(" – ");
// Knöpfe mit Notennamen bzw. Symbolen in der Reihenfolge der Stammtöne (C D E F G A H), nie in der Reihenfolge der
// Noten im Bild (sonst verriete der Platz die Antwort; PLAN Abschnitt 6)
const stammOrdnung = (notes) => notes.slice().sort((a, b) => LETTERS.indexOf(a.letter) - LETTERS.indexOf(b.letter) || a.acc - b.acc);
const shuffle = (a, rand) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/* ---------- Auswahl einer Aufgabe ---------- */

// Nie dieselbe Aufgabe wie prev (Vergleich über item.key). Mit ctx.notes gewichtet nach dem Fortschritt (adapt.js,
// wie „Intervalle“): erst die Gruppe (statKey) gewichtet, dann gleichverteilt in der Gruppe (ctx.heute, ctx.rand).
export function pick(items, no, prev, ctx) {
  const rand = (ctx && ctx.rand) || Math.random;
  const pk = prev && prev.item ? prev.item.key : prev && prev.key;
  const cand = items.filter((it) => it.key !== pk);
  const list = cand.length ? cand : items;
  if (ctx && ctx.notes) {
    const groups = [...new Set(list.map((it) => statOf(no, it)))];
    const g = pickAmong(groups, (x) => x, ctx.notes, rand, ctx.heute);
    const inG = list.filter((it) => statOf(no, it) === g);
    return inG[Math.min(inG.length - 1, Math.floor(rand() * inG.length))];
  }
  return list[Math.min(list.length - 1, Math.floor(rand() * list.length))];
}

/* ---------- Bausteine der Aufgaben ---------- */

const chordStaff = (notes, clef, sig = 0) => staffSvg(clef, chordSvg(notes, clef, CHORD_X, { keySig: sig }), sig ? { keySig: sig } : undefined);
// Grundlage jeder Aufgabe; die Töne klingen nach der Antwort zusammen. q.item, q.clef, q.helpMarks und q.statKey
// lesen die parallelen Schritte (Hilfen, Vorführungen); q.item ist der Eintrag des Vorrats, unverändert.
const base = (no, it, sig = 0) => ({
  svg: chordStaff(it.notes, it.clef, sig),
  prompt: "",
  play: it.notes,
  playTogether: true,
  clef: it.clef,
  key: it.key,
  item: it,
  helpMarks: it.notes,
  statKey: statOf(no, it),
});
const checkChoice = (q, value) => value === q.answer;
// Namensraster (Stufen 8, 11, 12): { letter, acc } genau gleich; die Klaviatur (Zahl) nach Tonklasse, nur in Stufe 8
// (11 und 12 haben namesOnly: die Schreibweise zählt, B ist nicht Ais)
function checkName(q, value) {
  if (typeof value === "number") return !q.namesOnly && pc(midi(q.note)) === pc(value);
  return !!value && value.letter === q.answer.letter && value.acc === q.answer.acc;
}
const nameAnswer = (n) => ({ letter: n.letter, acc: n.acc });
const stellungsName = (it) => (it.inv === 0 ? `${triadLabel(it.root, it.type)} in Grundstellung` : `${INVERSIONS[it.inv]} von ${triadName(it.root, it.type)}`);
const dasWar = (it) => (it.inv === 0 ? `ein ${triadLabel(it.root, it.type)}` : `ein ${INVERSIONS[it.inv]} von ${triadName(it.root, it.type)}`);
const d7Text = (k) => { const t = d7(k); return `Der Dominantseptakkord von ${k.name} ist ${symbol(t[0])}: ${namen(t)}.`; };

/* ---------- Aufgaben je Stufe ---------- */

// Stufen 1 bis 4: Dreiklangstyp (1, 3: Antwort des zweiten Schritts „Name“)
const typAufgabe = (no, types, prompt) => (it) => ({
  ...base(no, it), prompt, answer: TYPE_NAMES[it.type], choices: types.map((t) => TYPE_NAMES[t]),
  display: triadLabel(it.root, it.type),
  reveal: `Richtig wäre: ${TYPE_NAMES[it.type]}. Das war ein ${triadLabel(it.root, it.type)}.`,
});
// Stufen 5, 6: Stellung (wie alt 4)
const stellungAufgabe = (no) => (it) => ({
  ...base(no, it), prompt: "Welche Stellung?", answer: INVERSION_LABELS[it.inv], choices: INVERSION_LABELS.slice(), cols: 1,
  display: stellungsName(it),
  reveal: `Richtig wäre: ${INVERSION_LABELS[it.inv]}. Unten liegt ${gName(it.notes[0])}, ${["der Grundton", "die Terz", "die Quinte"][it.inv]} des ${triadLabel(it.root, it.type)}s.`,
});
// Stufe 7: Grundton als Auswahl aus den drei Tönen (Antwort des zweiten Schritts)
const grundtonAuswahl = (no) => (it) => ({
  ...base(no, it), prompt: "Welcher Ton ist der Grundton?", answer: gName(it.root), choices: stammOrdnung(it.notes).map(gName),
  display: `${stellungsName(it)}, Grundton ${gName(it.root)}`,
  reveal: `Der Grundton ist ${gName(it.root)}. Das war ${dasWar(it)}.`,
});
// Stufe 8: Grundton mit Namensraster (wie alt 3, jetzt aus allen drei Stellungen)
const grundtonName = (no) => (it) => ({
  ...base(no, it), prompt: "Wie heißt der Grundton?", answer: nameAnswer(it.root), note: it.root,
  display: `${stellungsName(it)}, Grundton ${gName(it.root)}`,
  reveal: `Der Grundton ist ${gName(it.root)}. Das war ${dasWar(it)}.`,
});
// Stufe 9: Dreiklang auf der Stufe (Antwort des zweiten Schritts); Stufe 10: welche Stufe (wie alt 6)
const STUFE_TYPEN = ["dur", "moll", "vermindert"];
const stufenDreiklang = (no) => (it) => ({
  ...base(no, it, it.k.sig), prompt: `Welcher Dreiklang steht auf der ${ROMAN[it.deg - 1]}. Stufe von ${it.k.name}?`,
  answer: TYPE_NAMES[it.type], choices: STUFE_TYPEN.map((t) => TYPE_NAMES[t]),
  display: `${ROMAN[it.deg - 1]}. Stufe · ${TYPE_NAMES[it.type]} → ${triadLabel(it.root, it.type)}`,
  reveal: `Richtig wäre: ${TYPE_NAMES[it.type]}. Auf der ${ROMAN[it.deg - 1]}. Stufe von ${it.k.name} steht ein ${triadLabel(it.root, it.type)}.`,
});
const welcheStufe = (no) => (it) => ({
  ...base(no, it, it.k.sig), prompt: `Welche Stufe in ${it.k.name}?`, answer: ROMAN[it.deg - 1],
  display: `${triadLabel(it.root, it.type)}, Stufe ${ROMAN[it.deg - 1]}`,
  reveal: `Richtig wäre: ${ROMAN[it.deg - 1]}. Der Grundton ${gName(it.root)} ist die ${ROMAN[it.deg - 1]}. Stufe von ${it.k.name} (${triadName(it.root, it.type)}).`,
  // Alle sieben Stufen zur Wahl (Ausnahme von „4 bis 6 Knöpfe“, damit nichts durch Weglassen verraten wird)
  choices: ROMAN,
});
// Stufe 11: der vierte Ton über dem Dur-Dreiklang der V. Stufe (Antwort des zweiten Schritts). Hilfe-Klaviatur: nur
// der Grundton der Tonart (vor der Antwort keine Markierung der Lösung). Sie beginnt mit dem C auf oder unter diesem
// Ton (q.helpFrom wie in „Tonleitern“): Sonst läge ces' (Ces-Dur im Violinschlüssel, Taste H unter c') links neben der
// Klaviatur, und nichts wäre markiert (Prüfung Schritt 2).
const bauen = (no) => (it) => {
  const t = it.notes, k = it.k, ton = placeLow(k.tonic.letter, k.tonic.acc, it.clef);
  return {
    ...base(no, it), svg: chordStaff(t.slice(0, 3), it.clef),
    prompt: `Dominantseptakkord von ${k.name}: Über ${gName(t[0])} steht der Dur-Dreiklang ${namen(t.slice(0, 3))}. Welcher Ton kommt als dritte Terz dazu?`,
    answer: nameAnswer(t[3]), note: t[3], namesOnly: true,
    revealSvg: chordStaff(t, it.clef),
    helpMarks: [ton], helpFrom: 12 * Math.floor(midi(ton) / 12),
    display: `V. Stufe ${gName(t[0])} · groß – klein – klein → ${symbol(t[0])} (${namen(t)})`,
    reveal: `Richtig wäre: ${gName(t[3])}. ${d7Text(k)}`,
  };
};
// Stufe 12: drei der vier Töne, welcher fehlt?
const fehlt = (no) => (it) => {
  const t = it.notes, shown = t.filter((_, i) => i !== it.fehlt), miss = t[it.fehlt];
  return {
    ...base(no, it), svg: chordStaff(shown, it.clef), revealSvg: chordStaff(t, it.clef), helpMarks: shown,
    prompt: `Dominantseptakkord von ${it.k.name}: Welcher Ton fehlt?`,
    answer: nameAnswer(miss), note: miss, namesOnly: true,
    display: `${gName(miss)} fehlte: ${symbol(t[0])} (${namen(t)})`,
    reveal: `Richtig wäre: ${gName(miss)}. ${d7Text(it.k)}`,
  };
};
// Stufe 13 (Antwort des zweiten Schritts) und 14 (Akkord in Noten): Tonart zum Akkord
const tonart = (no, rand, prompt) => (it) => ({
  ...base(no, it), prompt: prompt(it), answer: it.k.name, choices: tonartKnoepfe(it.k, rand),
  display: `${symbol(it.root)} · ${gName(it.root)} ist die V. Stufe → ${it.k.name}`,
  reveal: `Richtig wäre: ${it.k.name}. ${gName(it.root)} ist die V. Stufe von ${it.k.name}.`,
});
// Stufe 14 (nur das Symbol): Welche Töne hat E7? Ablenker auf demselben Grundton (mit spell gerechnet): Dur-Dreiklang
// mit großer Septime, Moll-Dreiklang mit kleiner Septime, verminderter Dreiklang mit kleiner Septime. Bräuchte einer
// ein Doppelvorzeichen, entfällt er.
const VIERKLANG_ABLENKER = [[4, 7, 11], [3, 7, 10], [3, 6, 10]];
// Ersatz, nur damit es mindestens drei Knöpfe sind (betrifft nur Ges7 bei vz 7: Moll- und verminderter Dreiklang auf
// Ges bräuchten Doppel-♭): übermäßiger Dreiklang mit kleiner Septime, ebenfalls nur als Tonfolge ohne Namen.
// [OFFEN Sandra/Prüfung: im Plan nicht genannt, Welle 13, Schritt 2]
const ABLENKER_ERSATZ = [4, 8, 10];
export function toeneKnoepfe(root, rand = Math.random) {
  const echt = namen(d7Like(root, [4, 7, 10]));
  const ablenker = VIERKLANG_ABLENKER.map((s) => d7Like(root, s)).filter(Boolean).map(namen);
  if (ablenker.length < 2 && d7Like(root, ABLENKER_ERSATZ)) ablenker.push(namen(d7Like(root, ABLENKER_ERSATZ)));
  return shuffle([echt, ...ablenker], rand);
}
function d7Like(root, [a, b, c]) {
  const t = [root, spell(root, 2, a), spell(root, 4, b), spell(root, 6, c)];
  return t.every(Boolean) ? t : null;
}
const toene = (no, rand) => (it) => {
  const sym = symbol(it.root), t = it.notes;
  return {
    ...base(no, it), svg: staffSvg(it.clef, ""), revealSvg: chordStaff(t, it.clef), helpMarks: [],
    prompt: `Welche Töne hat ${sym}?`, answer: namen(t), choices: toeneKnoepfe(it.root, rand), cols: 1,
    display: `${sym}: ${namen(t)} (V. Stufe von ${it.k.name})`,
    reveal: `Richtig wäre: ${namen(t)}. ${sym} ist der Dominantseptakkord auf ${gName(it.root)}: groß – klein – klein.`,
  };
};
// Stufen 15, 16: Stellung des Dominantseptakkords
const d7Stellung = (no, prompt) => (it) => ({
  ...base(no, it), prompt, answer: D7_LABELS[it.inv], choices: D7_LABELS.slice(), cols: 1,
  display: `${D7_LABELS[it.inv]} von ${symbol(it.root)} (unten ${gName(it.notes[0])})`,
  reveal: `Richtig wäre: ${D7_LABELS[it.inv]}. Unten liegt ${gName(it.notes[0])}, ${["der Grundton", "die Terz", "die Quinte", "die Septime"][it.inv]} von ${symbol(it.root)}.`,
});

/* ---------- Hilfen und Vorführungen ---------- */

const helps = (kinds, helpsTitle, helpText, helpTable, demo) => ({ helps: kinds, helpsTitle, helpText, helpTable, demo });
const H = {
  1: helps(["klaviatur", "tabelle"], "Hilfen: Klaviatur und Terzen", `Zähle die Halbtöne von Ton zu Ton: 4 = große Terz, 3 = kleine Terz. ${COUNT_RULE}`,
    () => terzTabelle() + typenTabelle(TYPEN_DUR_MOLL), (q) => terzenDemo(q.item)),
  3: helps(["klaviatur", "tabelle"], "Hilfen: Klaviatur und Terzen", `Zähle die Halbtöne von Ton zu Ton: 4 = große Terz, 3 = kleine Terz. ${COUNT_RULE}`,
    () => terzTabelle() + typenTabelle(TYPEN_ALLE), (q) => terzenDemo(q.item)),
  5: helps(["tabelle"], "Hilfen: Stellungen", "Zähle die Stufen vom tiefsten Ton zu jedem der beiden anderen. Beide Noten zählen mit.",
    () => stellungTabelle(), (q) => stellungDemo(q.item)),
  7: helps(["tabelle"], "Hilfen: Terzenreihe", "Ordne die Töne so, dass sie in der Terzenreihe nebeneinanderstehen. Vorzeichen ändern die Reihenfolge nicht.",
    () => terzenreihe(), (q) => grundtonDemo(q.item)),
  9: helps(["tabelle"], "Hilfen: Stufen in Dur", "Zähle vom Grundton der Tonart. Der Grundton selbst ist die I. Stufe.",
    () => stufenTabelle(), (q) => stufenDemo(q.item)),
  11: helps(["klaviatur", "tabelle"], "Hilfen: Klaviatur und Terzen", "V. Stufe: fünf Töne der Tonleiter, der Grundton zählt mit. Darüber große Terz, kleine Terz, kleine Terz.",
    () => terzTabelle() + d7TerzenZeile(), (q) => d7Demo(q.item.k, q.item.clef)),
  13: helps(["klaviatur", "tabelle"], "Hilfen: Klaviatur und Akkordsymbol", "Der unterste Ton ist der Grundton, er gibt dem Symbol den Namen. Von ihm fünf Töne abwärts (er zählt mit) liegt der Grundton der Tonart.",
    () => symbolZeile(), (q) => symbolDemo(q.item)),
  15: helps(["tabelle"], "Hilfen: Terzenreihe und Stellungen", "Schichte erst in Terzen. Dann: Welcher Ton der Schichtung liegt im Akkord unten?",
    () => terzenreihe() + d7StellungTabelle(), (q) => d7StellungDemo(q.item)),
};

/* ---------- Die 16 Stufen ---------- */

// „Dominantseptakkord“ mit weichem Trennzeichen in den Titeln der Stufenkarten: Das Wort allein ist in der Schrift
// der Titel 168 px breit und schob die Startseite bei 320 px auf 335 px (Browserprüfung Schritt 2)
const D7 = "Dominant\u00adseptakkord";
const D7_SATZ = "Der Dominantseptakkord steht auf der V. Stufe: ein Dur-Dreiklang und darüber noch eine kleine Terz. Vier Töne, drei Terzen: groß – klein – klein.";
const STUFEN_SATZ = "Zähle vom Grundton der Tonart bis zum Grundton des Dreiklangs. In Dur sind I, IV und V Dur-Dreiklänge, II, III und VI Moll, VII ist vermindert.";
// make(rand) → Aufgabe aus einem Eintrag; rand für Knöpfe mit Zufall (Tonarten, Tonfolgen)
const RAW = [
  { title: "Dur oder Moll", input: "choices", wort: "Dreiklänge", make: () => typAufgabe(1, TYPEN_DUR_MOLL, "Dur oder Moll?"),
    hint: "Ein Dreiklang besteht aus zwei Terzen übereinander. Dur: unten die große Terz (4 Halbtöne), oben die kleine (3). Moll: umgekehrt." },
  { title: "Dur oder Moll ohne Hilfen", input: "choices", wort: "Dreiklänge", make: () => typAufgabe(2, TYPEN_DUR_MOLL, "Dur oder Moll?"),
    hint: "Dur: große Terz unten (4 Halbtöne), kleine oben (3). Moll: kleine Terz unten, große oben. Hör nach der Antwort genau hin." },
  { title: "Vier Dreiklangstypen", input: "choices", wort: "Dreiklänge", make: () => typAufgabe(3, TYPEN_ALLE, "Welcher Dreiklangstyp?"),
    hint: "Lies die beiden Terzen von unten: Dur groß – klein, Moll klein – groß, vermindert klein – klein, übermäßig groß – groß." },
  { title: "Vier Dreiklangstypen ohne Hilfen", input: "choices", wort: "Dreiklänge", make: () => typAufgabe(4, TYPEN_ALLE, "Welcher Dreiklangstyp?"),
    hint: "Zähle die Halbtöne: Dur 4 + 3, Moll 3 + 4, vermindert 3 + 3, übermäßig 4 + 4." },
  { title: "Umkehrungen", input: "choices", wort: "Akkorde", make: () => stellungAufgabe(5),
    hint: "Lies die Intervalle über dem tiefsten Ton. Grundstellung: Terz und Quinte. Sextakkord: Terz und Sexte. Quartsextakkord: Quarte und Sexte." },
  { title: "Umkehrungen ohne Hilfen", input: "choices", wort: "Akkorde", make: () => stellungAufgabe(6),
    hint: "Welche Stellung hat der Akkord? Grundstellung: Grundton unten. Sextakkord (1. Umkehrung): Terz unten (vom Bass zum Grundton eine Sexte). Quartsextakkord (2. Umkehrung): Quinte unten (Quarte und Sexte über dem Bass)." },
  { title: "Grundton bestimmen", input: "choices", wort: "Akkorde", make: () => grundtonAuswahl(7),
    hint: "Ordne die Töne so, dass nur Terzen übereinanderstehen. Der unterste Ton dieser Schichtung ist der Grundton." },
  { title: "Grundton bestimmen ohne Hilfen", input: "letters", acc: true, wort: "Akkorde", make: () => grundtonName(8),
    // Hinweis kurz (Prüfung Schritt 2): Mit der Empfehlung „Grundlagen wiederholen“ lag der erste Knopf bei 320 × 640
    // sonst unter dem Menü (571–633, Grenze 580; jetzt 502–564). Wie getippt wird, steht in der Zeile „Tastatur: …“.
    hint: "Ordne die Töne in Terzen: Der unterste Ton ist der Grundton. Tippe den ganzen Namen an, z. B. Fis oder B, oder schreib ihn." },
  { title: "Stufendreiklänge in Dur", input: "choices", wort: "Akkorde", make: () => stufenDreiklang(9), hint: STUFEN_SATZ },
  { title: "Stufendreiklänge in Dur ohne Hilfen", input: "choices", wort: "Akkorde", make: () => welcheStufe(10), hint: STUFEN_SATZ, example: 12 },
  { title: `${D7} aufbauen`, input: "letters", acc: true, namesOnly: true, wort: "Akkorde", make: () => bauen(11), hint: D7_SATZ },
  { title: `${D7}: Welcher Ton fehlt?`, input: "letters", acc: true, namesOnly: true, wort: "Aufgaben", make: () => fehlt(12),
    hint: "Drei Töne des Dominantseptakkords stehen da. Welcher fehlt? Tippe den ganzen Namen an oder schreib ihn." },
  { title: "Akkordsymbol und Tonart", input: "choices", wort: "Akkorde",
    make: (rand) => tonart(13, rand, (it) => `${symbol(it.root)}: ${gName(it.root)} ist die V. Stufe – von welcher Dur-Tonart?`),
    hint: "Das Akkordsymbol nennt den Grundton und die Septime: G7 ist der Dominantseptakkord auf G. Sein Grundton ist die V. Stufe der Tonart." },
  { title: "Akkordsymbol und Tonart ohne Hilfen", input: "choices", wort: "Aufgaben",
    make: (rand) => { const n = tonart(14, rand, () => "Zu welcher Dur-Tonart gehört dieser Dominantseptakkord?"), s = toene(14, rand); return (it) => (it.art === "symbol" ? s(it) : n(it)); },
    hint: "Mal steht der Akkord in Noten da, mal nur sein Symbol." },
  { title: `Umkehrungen des ${D7}s`, input: "choices", wort: "Akkorde", make: () => d7Stellung(15, "Welche Stellung hat der Akkord?"),
    hint: "Auch der Dominantseptakkord lässt sich umkehren. Schichte die vier Töne in Terzen und sieh nach, welcher davon unten liegt." },
  { title: `Umkehrungen des ${D7}s ohne Hilfen`, input: "choices", wort: "Akkorde", make: () => d7Stellung(16, "Welche Stellung?"),
    hint: "Grundton unten: Grundstellung. Terz unten: Quintsextakkord. Quinte unten: Terzquartakkord. Septime unten: Sekundakkord." },
];

// Voraussetzungen (PLAN Welle 13, Abschnitt 7) je Stufennummer: needs = direkte Voraussetzungen, stepNeeds = je
// Denkschritt, skill = was man in der Stufe kann (ohne skill der Titel), guess = nur zwei Antwortknöpfe. Ziele sind
// Stufen ohne Hilfen (repeat.js).
const VORAUSSETZUNGEN = {
  1: { needs: ["intervall-4", "noten-15"], stepNeeds: [["intervall-4"], []] },
  2: { needs: ["intervall-4", "noten-15"], skill: "Dur- und Moll-Dreiklang", guess: true },
  3: { needs: ["dreiklang-2", "intervall-4"], stepNeeds: [["intervall-4"], ["dreiklang-2"]] },
  4: { needs: ["dreiklang-2", "intervall-4"], skill: "Dreiklangstypen" },
  5: { needs: ["dreiklang-2", "intervall-2"], stepNeeds: [["intervall-2"], []] },
  6: { needs: ["dreiklang-2", "intervall-2"], skill: "Umkehrungen" },
  7: { needs: ["dreiklang-6", "noten-15"], stepNeeds: [["noten-15"], []] },
  8: { needs: ["dreiklang-6", "noten-15"], skill: "Grundton eines Dreiklangs" },
  9: { needs: ["tonleitern-9", "dreiklang-4"], stepNeeds: [["tonleitern-9"], ["dreiklang-4"]] },
  10: { needs: ["tonleitern-9", "dreiklang-4"], skill: "Stufendreiklänge in Dur" },
  11: { needs: ["dreiklang-10", "intervall-4", "tonleitern-9"], stepNeeds: [["tonleitern-9"], ["intervall-4"]] },
  12: { needs: ["dreiklang-10", "intervall-4", "tonleitern-9"], skill: "Dominantseptakkord aufbauen" },
  13: { needs: ["dreiklang-12", "tonleitern-9"], stepNeeds: [["noten-15"], ["tonleitern-9"]] },
  14: { needs: ["dreiklang-12", "tonleitern-9"] },
  15: { needs: ["dreiklang-12", "dreiklang-8"], stepNeeds: [["dreiklang-8"], ["dreiklang-6"]] },
  16: { needs: ["dreiklang-12", "dreiklang-8"] },
};

// Untertitel: Stufen 1 bis 8 fest („Beide Schlüssel · 46 Dreiklänge“), 9 bis 16 mit der Tonarten-Auswahl aus dem
// Spielstand („Dur bis 4 Vorzeichen · beide Schlüssel · 126 Akkorde“). Bei Stufen mit Hilfen „· mit Hilfen“ (Schritt 3
// ergänzt „· zwei Schritte“).
export function subtitleOf(no, ctx) {
  const r = RAW[no - 1], mit = H[no] ? " · mit Hilfen" : "";
  if (!STUFEN_MIT_VZ.includes(no)) return `Beide Schlüssel · ${vorrat(no).length} ${r.wort}${mit}`;
  const vz = vzOf(ctx && ctx.state);
  return `Dur bis ${vz} Vorzeichen · beide Schlüssel · ${vorrat(no, vz).length} ${r.wort}${mit}`;
}

const levels = RAW.map((r, i) => {
  const no = i + 1, items = vorrat(no), mitVz = STUFEN_MIT_VZ.includes(no);
  const exampleMake = r.make(() => 0);
  return {
    id: "dreiklang-" + no,
    no,
    title: r.title,
    subtitle: mitVz ? (ctx) => subtitleOf(no, ctx) : subtitleOf(no),
    hint: r.hint,
    input: r.input,
    ...(r.acc ? { acc: true } : {}),
    ...(r.namesOnly ? { namesOnly: true } : {}),
    items,
    ...(H[no] || {}),
    // Stufen ohne Hilfen mit Tonart warten auch nach „richtig“ fest (die Engine befragt die Stufe ohne Spielstand;
    // die Länge der Texte hinge sonst von der Auswahl ab, PLAN Abschnitt 6)
    ...([10, 12, 14, 16].includes(no) ? { autoNext: false } : {}),
    example: exampleMake(items[r.example || 0]).svg,
    question(prev, ctx) {
      const pool = mitVz ? vorrat(no, vzOf(ctx && ctx.state)) : items;
      return r.make((ctx && ctx.rand) || Math.random)(pick(pool, no, prev, ctx));
    },
    check: r.input === "choices" ? checkChoice : checkName,
    ...VORAUSSETZUNGEN[no],
  };
});

export default {
  id: "dreiklang",
  title: "Dreiklänge",
  // Kurzname für Aufzählungen (Karte „Heute“, Ergebniskarte „Wiederholen“)
  short: "Dreiklänge",
  subtitle: "Dreiklangstypen, Umkehrungen, Stufen, Dominantseptakkord",
  levels,
  learn: boards(),
  blitz: null,
};
