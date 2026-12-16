// Paket „Dreiklänge“ (Welle 13 „Dreiklänge Schritt für Schritt“, PLAN Welle 13): 16 Stufen von „Dur oder Moll“ bis
// zu den Umkehrungen des Dominantseptakkords, je eine Stufe mit Hilfen (ungerade Nummern) und eine ohne. Ersetzt das
// Paket „Dreiklänge und Quintenzirkel“ (akkorde-1 … -6; Umstellung alter Spielstände: migrateDreiklang in store.js).
// Rechenkern in dreiklang-kern.js, Hilfen in dreiklang-hilfen.js, Vorführungen und Lerntafeln in dreiklang-demo.js,
// Notensatz in src/chord.js.
// Seit Schritt 3: Die acht Stufen mit Hilfen fragen in zwei Denkschritten (q.steps, PLAN Abschnitt 1 und 6): Terzen →
// Name (1, 3), Intervalle → Stellung (5), Terzen schichten → Grundton (7), Stufe → Dreiklang (9), Grundton → Terzen
// (11), Akkordsymbol → Tonart (13), Terzen schichten → Stellung (15). Die Stufen ohne Hilfen bleiben einschrittig;
// ihre Auflösung nennt den Weg. Die Stufen 9 bis 16 nehmen ihre Aufgaben aus den Tonarten der Auswahl der Lehrkraft
// (vzOf, nie klasse.vz direkt); level.items ist der Vorrat für die Voreinstellung (bis 4 Vorzeichen).
import { N, LETTERS, dia, midi, pc, gName, ROMAN, INVERSIONS, INTERVAL_NAMES, TRIAD_TYPES, triad, invert, triadName, spell } from "../music.js";
import { staffSvg } from "../staff.js";
import { chordSvg, placeLow, symbolSvg } from "../chord.js";
import { pickAmong } from "../adapt.js";
import { vzOf } from "../klasse.js";
import {
  vorrat, statOf, TYPE_NAMES, TYPEN_DUR_MOLL, TYPEN_ALLE, INVERSION_LABELS, D7_LABELS, D7_STELLUNGEN, triadLabel, terzen, terzenText, d7,
  symbol, tonartKnoepfe, STUFEN_MIT_VZ, schichtung, reihenfolgen, ueberBass,
} from "./dreiklang-kern.js";
import { terzTabelle, typenTabelle, stellungTabelle, terzenreihe, stufenTabelle, symbolZeile, leittonHilfe, d7StellungTabelle, d7TerzenZeile } from "./dreiklang-hilfen.js";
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

// Nie dieselbe Aufgabe wie prev, auch nicht im anderen Schlüssel (Vergleich über item.task = key ohne Schlüssel;
// Prüfung Welle 13, Wissenschaft B1: in Stufe 11 ist die Zeile in Schritt 1 leer, die Aufgabe im anderen Schlüssel
// also wörtlich gleich). Mit ctx.notes gewichtet nach dem Fortschritt (adapt.js, wie „Intervalle“): erst die Gruppe
// (statKey) gewichtet, dann gleichverteilt in der Gruppe (ctx.heute, ctx.rand).
export function pick(items, no, prev, ctx) {
  const rand = (ctx && ctx.rand) || Math.random;
  const pi = prev && prev.item ? prev.item : prev;
  const pk = pi && pi.key, pt = pi && (pi.task || pi.key);
  const cand = items.filter((it) => it.key !== pk && (it.task || it.key) !== pt);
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
// Akkordsymbol über der Säule (symbolSvg aus chord.js, linksbündig mit dem Kopf; die Höhe der Zeile bleibt): in der
// Auflösung der Stufe 11 und in Stufe 14, Art „Symbol“ (Frage: nur das Symbol, Auflösung: Akkord mit Symbol). Die
// Säule geht mit, damit das Symbol Abstand zu ihren Vorzeichen hält (Vor-Push-Prüfung B1).
const mitSymbol = (notes, clef) => staffSvg(clef, chordSvg(notes, clef, CHORD_X) + symbolSvg(symbol(notes[0]), CHORD_X, { notes, clef }));
const nurSymbol = (root, clef) => staffSvg(clef, symbolSvg(symbol(root), CHORD_X));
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
// Der Weg steht in jeder Auflösung zum Dominantseptakkord: V. Stufe und die drei Terzen (PLAN Abschnitt 1, Punkt 3)
const d7Text = (k) => { const t = d7(k); return `Der Dominantseptakkord von ${k.name} ist ${symbol(t[0])}: ${namen(t)} (V. Stufe, ${terzenText(t)}).`; };

/* ---------- Bausteine der zwei Denkschritte (Schritt 3) ---------- */

// Ab Schritt 2 steht neben dem Akkord die Schichtung in Terzen (Stufen 7 und 15), violett wie Schritt 1 (Klassen
// note step1 aus dem Baukasten). Sie beginnt wie jeder Akkord des Pakets in der Lage −2 bis 4 (placeLow): So bleibt
// sie in der Höhe der Zeile (oberster Ton höchstens Lage 10, wie der Dominantseptakkord) und ändert die viewBox nicht.
const STACK_X = 252;
const cap = (t) => t[0].toUpperCase() + t.slice(1);
function schichtungTief(notes, clef) {
  const s = schichtung(notes), low = placeLow(s[0].letter, s[0].acc, clef), shift = low.octave - s[0].octave;
  return s.map((n) => N(n.letter, n.octave + shift, n.acc));
}
export const SCHICHTUNG_MARKE = "in Terzen";
// Die Marke beginnt über dem linken Rand der Köpfe (nicht mittig): Ein ♭ vor dem obersten Ton auf der ersten
// Hilfslinie (B7: as'' im Violinschlüssel) reicht bis in die Höhe der Schrift und steht links vom Kopf – mittig
// gesetzt lief sein Strich durch das „i“ (Prüfung Schritte 3 bis 6, im Browser gemessen: jetzt mindestens 4 frei).
export const MARKE_X = STACK_X - 9;
export function schichtungSvg(notes, clef) {
  const st = schichtungTief(notes, clef);
  return staffSvg(clef, chordSvg(notes, clef, CHORD_X)
    + `<g class="note step1 dk-schritt-schichtung">${chordSvg(st, clef, STACK_X)}</g>`
    + `<text class="dk-schritt-marke" x="${MARKE_X}" y="12">${SCHICHTUNG_MARKE}</text>`);
}
// Terzen von unten in Worten: „unten eine große Terz (4 Halbtöne), oben eine kleine (3)“ (aus den Halbtönen gerechnet)
const TERZ_ADJ = { gross: "große", klein: "kleine" }, TERZ_HT = { gross: 4, klein: 3 };
function terzSatz(notes) {
  const [u, o] = terzen(notes);
  return `unten eine ${TERZ_ADJ[u]} Terz (${TERZ_HT[u]} Halbtöne), oben eine ${TERZ_ADJ[o]} (${TERZ_HT[o]})`;
}
// Knöpfe „groß – klein“ … je Dreiklangstyp, aus den Halbtönen in TRIAD_TYPES (4 = groß, 3 = klein)
const terzKnopf = (type) => TRIAD_TYPES[type].steps.map((x) => (x === 4 ? "groß" : "klein")).join(" – ");
// Intervalle über dem tiefsten Ton je Stellung, gerechnet an C-Dur (Terz und Quinte, Terz und Sexte, Quarte und Sexte)
const intervallText = (nums) => nums.map((n) => INTERVAL_NAMES[n - 1]).join(" und ");
const STELLUNG_INTERVALLE = [0, 1, 2].map((i) => intervallText(ueberBass(invert(triad(N("C", 4), "dur"), i))));
const vonUnten = (notes) => notes.slice().sort((a, b) => dia(a) - dia(b));
// Reihenfolgen der Töne als Knöpfe „C – E – G“: die Drehungen der Schichtung (reihenfolgen, die erste ist die
// Schichtung), geordnet nach dem Stammton des ersten Tons (C D E F G A H; B als H mit ♭), damit der Platz die
// Schichtung nicht verrät. Genau eine ist eine Terzschichtung.
function reihenfolgeKnoepfe(notes) {
  const s = schichtung(notes), r = reihenfolgen(notes).map((x, i) => ({ text: x.join(" – "), first: s[i] }));
  return { answer: r[0].text, choices: r.slice().sort((a, b) => LETTERS.indexOf(a.first.letter) - LETTERS.indexOf(b.first.letter)).map((x) => x.text) };
}
// Namen der Tonika, Subdominante und Dominante (Entscheidung 5 a: nur in Lerntafel und Auflösung, nicht gefragt)
const FUNKTION = { 1: "Tonika", 4: "Subdominante", 5: "Dominante" };
const ROLLE_3 = ["der Grundton", "die Terz", "die Quinte"], ROLLE_4 = ["der Grundton", "die Terz", "die Quinte", "die Septime"];
// Die beiden Texte nach Schritt 1 (ohne die Antwort von Schritt 2, PLAN Abschnitt 6)
const nachSchritt1 = (fact) => ({ ok: `Richtig: ${fact}`, bad: `Nicht ganz: ${fact}` });

/* ---------- Aufgaben je Stufe ---------- */

// Stufen 1, 3: Terzen → Name. Stufen 2, 4: einschrittig, die Auflösung nennt die Terzen.
const typAuflösung = (it) => `Richtig wäre: ${TYPE_NAMES[it.type]}. Das war ein ${triadLabel(it.root, it.type)}: ${terzSatz(it.notes)}.`;
const typAufgabe = (no, types, prompt) => (it) => ({
  ...base(no, it), prompt, answer: TYPE_NAMES[it.type], choices: types.map((t) => TYPE_NAMES[t]),
  display: triadLabel(it.root, it.type),
  reveal: typAuflösung(it),
});
const typZweiSchritte = (no, types) => (it) => {
  const tz = terzenText(it.notes), name = TYPE_NAMES[it.type], choices = types.map((t) => TYPE_NAMES[t]);
  const s1 = { prompt: "Welche Terzen liegen übereinander? Lies von unten.", choices: types.map(terzKnopf), answer: tz,
    ...(types.length > 2 ? { cols: 2 } : {}), ...nachSchritt1(`${terzSatz(it.notes)}.`) };
  return {
    ...base(no, it), prompt: s1.prompt, answer: name, choices,
    steps: [s1, { prompt: `${cap(tz)}: Welcher Dreiklang?`, choices, answer: name }],
    display: `${tz} → ${name} (${triadLabel(it.root, it.type)})`,
    reveal: typAuflösung(it),
    partial: `Der Name stimmt, die Terzen nicht: ${tz} → ${name}.`,
  };
};
// Stufen 5, 6: Stellung (6 wie alt 4; die Auflösung nennt davor die Intervalle über dem tiefsten Ton)
const stellungAuflösung = (it) => `Richtig wäre: ${INVERSION_LABELS[it.inv]}. Über dem tiefsten Ton liegen ${STELLUNG_INTERVALLE[it.inv]}. Unten liegt ${gName(it.notes[0])}, ${ROLLE_3[it.inv]} des ${triadLabel(it.root, it.type)}s.`;
const stellungAufgabe = (no) => (it) => ({
  ...base(no, it), prompt: "Welche Stellung?", answer: INVERSION_LABELS[it.inv], choices: INVERSION_LABELS.slice(), cols: 1,
  display: stellungsName(it),
  reveal: stellungAuflösung(it),
});
const stellungZweiSchritte = (no) => (it) => {
  const iv = STELLUNG_INTERVALLE[it.inv], [low, mid, high] = vonUnten(it.notes);
  const fact = `Über ${gName(low)} liegen eine ${INTERVAL_NAMES[ueberBass(it.notes)[0] - 1]} (${gName(mid)}) und eine ${INTERVAL_NAMES[ueberBass(it.notes)[1] - 1]} (${gName(high)}).`;
  const s1 = { prompt: "Welche Intervalle liegen über dem tiefsten Ton?", choices: STELLUNG_INTERVALLE.slice(), answer: iv, cols: 1, ...nachSchritt1(fact) };
  return {
    ...base(no, it), prompt: s1.prompt, answer: INVERSION_LABELS[it.inv], choices: INVERSION_LABELS.slice(), cols: 1,
    steps: [s1, { prompt: `${iv} – welche Stellung?`, choices: INVERSION_LABELS.slice(), answer: INVERSION_LABELS[it.inv], cols: 1 }],
    display: `${iv} → ${stellungsName(it)}`,
    reveal: stellungAuflösung(it),
    partial: `Die Stellung stimmt, die Intervalle nicht: ${iv} → ${INVERSIONS[it.inv]}.`,
  };
};
// Stufe 7: Terzen schichten → Grundton; Stufe 8: Grundton mit Namensraster (wie alt 3, jetzt aus allen drei
// Stellungen), die Auflösung nennt die Schichtung
const grundtonAuflösung = (it) => `Der Grundton ist ${gName(it.root)}. In Terzen: ${namen(schichtung(it.notes))}, der unterste Ton der Schichtung ist der Grundton. Das war ${dasWar(it)}.`;
const grundtonZweiSchritte = (no) => (it) => {
  const { answer, choices } = reihenfolgeKnoepfe(it.notes), g = gName(it.root), names = stammOrdnung(it.notes).map(gName);
  const s1 = { prompt: "Wie stehen die Töne in Terzen übereinander? Lies von unten.", choices, answer, cols: 1,
    ok: `Richtig: ${answer}, nur Terzen.`, bad: `Nicht ganz: In Terzen stehen ${answer}.` };
  return {
    ...base(no, it), prompt: s1.prompt, answer: g, choices: names,
    steps: [s1, { prompt: `Rechts daneben in Terzen: ${answer}. Welcher Ton ist der Grundton?`, choices: names, answer: g, svg: schichtungSvg(it.notes, it.clef) }],
    display: `Terzen ${answer} → Grundton ${g} (${triadLabel(it.root, it.type)})`,
    reveal: grundtonAuflösung(it),
    partial: `Der Grundton stimmt, die Schichtung nicht: In Terzen ${answer} → Grundton ${g}.`,
  };
};
const grundtonName = (no) => (it) => ({
  ...base(no, it), prompt: "Wie heißt der Grundton?", answer: nameAnswer(it.root), note: it.root,
  display: `${stellungsName(it)}, Grundton ${gName(it.root)}`,
  reveal: grundtonAuflösung(it),
});
// Stufe 9: Stufe → Dreiklang; Stufe 10: welche Stufe (wie alt 6). I, IV, V mit ihrem Namen in der Auflösung.
const STUFE_TYPEN = ["dur", "moll", "vermindert"];
const stufenDreiklang = (no) => (it) => {
  const R = ROMAN[it.deg - 1], name = TYPE_NAMES[it.type], choices = STUFE_TYPEN.map((t) => TYPE_NAMES[t]), fn = FUNKTION[it.deg];
  const s1 = { prompt: `Auf welcher Stufe von ${it.k.name} steht der Dreiklang?`, choices: ROMAN.slice(), answer: R,
    ...nachSchritt1(`${gName(it.root)} ist die ${R}. Stufe von ${it.k.name}.`) };
  return {
    ...base(no, it, it.k.sig), prompt: s1.prompt, answer: name, choices,
    steps: [s1, { prompt: `${R}. Stufe – welcher Dreiklang steht dort?`, choices, answer: name }],
    display: `${R}. Stufe · ${name} → ${triadLabel(it.root, it.type)}`,
    reveal: `Richtig wäre: ${name}. Der Grundton ${gName(it.root)} ist die ${R}. Stufe von ${it.k.name}, dort steht ein ${triadLabel(it.root, it.type)}${fn ? ` (${fn})` : ""}.`,
    partial: `Der Dreiklang stimmt, die Stufe nicht: ${gName(it.root)} ist die ${R}. Stufe von ${it.k.name} → ${name}.`,
  };
};
const welcheStufe = (no) => (it) => ({
  ...base(no, it, it.k.sig), prompt: `Welche Stufe in ${it.k.name}?`, answer: ROMAN[it.deg - 1],
  // „e-Moll-Dreiklang auf der VI. Stufe“, „verminderter Dreiklang auf fis, der VII. Stufe“ (Schreibweise „VI. Stufe“
  // wie in allen Texten, nicht „Stufe VI“ neben den Übungsstufen; Prüfung Welle 13, Lehrkraft B4)
  display: it.type === "vermindert" ? `${triadLabel(it.root, it.type)}, der ${ROMAN[it.deg - 1]}. Stufe` : `${triadLabel(it.root, it.type)} auf der ${ROMAN[it.deg - 1]}. Stufe`,
  reveal: `Richtig wäre: ${ROMAN[it.deg - 1]}. Der Grundton ${gName(it.root)} ist die ${ROMAN[it.deg - 1]}. Stufe von ${it.k.name} (${triadName(it.root, it.type)}${FUNKTION[it.deg] ? `, ${FUNKTION[it.deg]}` : ""}).`,
  // Alle sieben Stufen zur Wahl (Ausnahme von „4 bis 6 Knöpfe“, damit nichts durch Weglassen verraten wird)
  choices: ROMAN,
});
// Stufe 11: Grundton (V. Stufe) → Terzen (der vierte Ton über dem Dur-Dreiklang), beide Schritte mit dem
// Namensraster (namesOnly: die Schreibweise zählt). Schritt 1 mit leerer Zeile, ab Schritt 2 steht der Dur-Dreiklang
// da. Hilfe-Klaviatur: nur der Grundton der Tonart (vor der Antwort keine Markierung der Lösung). Sie beginnt mit dem
// C auf oder unter diesem Ton (q.helpFrom wie in „Tonleitern“): Sonst läge ces' (Ces-Dur im Violinschlüssel, Taste H
// unter c') links neben der Klaviatur, und nichts wäre markiert (Prüfung Schritt 2).
const bauen = (no) => (it) => {
  const t = it.notes, k = it.k, ton = placeLow(k.tonic.letter, k.tonic.acc, it.clef), g = gName(t[0]), sym = symbol(t[0]);
  const s1 = { prompt: `Dominantseptakkord von ${k.name}: Auf welchem Ton steht er? (V. Stufe)`, note: "names", answer: nameAnswer(t[0]),
    ...nachSchritt1(`Die V. Stufe von ${k.name} ist ${g}.`) };
  const s2 = { prompt: `Über ${g} steht der Dur-Dreiklang ${namen(t.slice(0, 3))}. Welcher Ton kommt als dritte Terz dazu?`, note: "names",
    answer: nameAnswer(t[3]), svg: chordStaff(t.slice(0, 3), it.clef) };
  return {
    ...base(no, it), svg: staffSvg(it.clef, ""),
    prompt: s1.prompt, steps: [s1, s2],
    answer: nameAnswer(t[3]), note: t[3], namesOnly: true,
    revealSvg: mitSymbol(t, it.clef),
    helpMarks: [ton], helpFrom: 12 * Math.floor(midi(ton) / 12), helpOctaves: 3, helpFit: [midi(ton), midi(ton) + 17],
    display: `V. Stufe ${g} · ${terzenText(t)} → ${sym} (${namen(t)})`,
    reveal: `Richtig wäre: ${gName(t[3])}. ${d7Text(k)}`,
    partial: `Der vierte Ton stimmt, der Grundton nicht: Die V. Stufe von ${k.name} ist ${g} → ${sym} (${namen(t)}).`,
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
// Stufe 13: Akkordsymbol → Tonart; Stufe 14 (Akkord in Noten): Tonart zum Akkord. Die Auflösung nennt Symbol, Töne,
// Terzen und die V. Stufe.
const tonartAuflösung = (it) => `Richtig wäre: ${it.k.name}. ${symbol(it.root)} = ${namen(it.notes)} (${terzenText(it.notes)}); der Grundton ${gName(it.root)} ist die V. Stufe von ${it.k.name}.`;
const tonart = (no, rand, prompt, vz) => (it) => ({
  ...base(no, it), prompt: prompt(it), answer: it.k.name, choices: tonartKnoepfe(it.k, rand, vz),
  display: `${symbol(it.root)} · ${gName(it.root)} ist die V. Stufe → ${it.k.name}`,
  reveal: tonartAuflösung(it),
});
const symbolZweiSchritte = (no, rand, vz) => (it) => {
  const sym = symbol(it.root), g = gName(it.root), choices = tonartKnoepfe(it.k, rand, vz);
  const s1 = { prompt: "Welches Akkordsymbol hat dieser Dominantseptakkord?", choices: stammOrdnung(it.notes).map(symbol), answer: sym,
    ...nachSchritt1(`Der Grundton ist ${g}, also ${sym}.`) };
  return {
    ...base(no, it), prompt: s1.prompt, answer: it.k.name, choices,
    steps: [s1, { prompt: `${sym}: ${g} ist die V. Stufe – von welcher Dur-Tonart?`, choices, answer: it.k.name }],
    display: `${sym} · ${g} ist die V. Stufe → ${it.k.name}`,
    reveal: tonartAuflösung(it),
    partial: `Die Tonart stimmt, das Symbol nicht: Grundton ${g} → ${sym} → ${it.k.name}.`,
  };
};
// Stufe 14 (nur das Symbol): Welche Töne hat E7? Ablenker auf demselben Grundton (mit spell gerechnet): Dur-Dreiklang
// mit großer Septime, Moll-Dreiklang mit kleiner Septime, verminderter Dreiklang mit kleiner Septime. Bräuchte einer
// ein Doppelvorzeichen, entfällt er.
const VIERKLANG_ABLENKER = [[4, 7, 11], [3, 7, 10], [3, 6, 10]];
// Ersatz, nur damit es mindestens drei Knöpfe sind (betrifft nur Ges7 bei vz 7: Moll- und verminderter Dreiklang auf
// Ges bräuchten Doppel-♭): übermäßiger Dreiklang mit kleiner Septime, ebenfalls nur als Tonfolge ohne Namen.
// (In der Prüfung von Schritt 2 angenommen, PLAN Abschnitt 6.)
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
    ...base(no, it), svg: nurSymbol(it.root, it.clef), revealSvg: mitSymbol(t, it.clef), helpMarks: [],
    prompt: `Welche Töne hat ${sym}?`, answer: namen(t), choices: toeneKnoepfe(it.root, rand), cols: 1,
    display: `${sym}: ${namen(t)} (V. Stufe von ${it.k.name})`,
    reveal: `Richtig wäre: ${namen(t)}. ${sym} ist der Dominantseptakkord auf ${gName(it.root)}: groß – klein – klein.`,
  };
};
// Stufen 15, 16: Stellung des Dominantseptakkords; 15 in zwei Schritten (Terzen schichten → Stellung), die Auflösung
// nennt die Schichtung
const d7StellungAuflösung = (it) => `Richtig wäre: ${D7_LABELS[it.inv]}. In Terzen: ${namen(schichtung(it.notes))}. Unten liegt ${gName(it.notes[0])}, ${ROLLE_4[it.inv]} von ${symbol(it.root)}.`;
const d7Stellung = (no, prompt) => (it) => ({
  ...base(no, it), prompt, answer: D7_LABELS[it.inv], choices: D7_LABELS.slice(), cols: 1,
  display: `${D7_LABELS[it.inv]} von ${symbol(it.root)} (unten ${gName(it.notes[0])})`,
  reveal: d7StellungAuflösung(it),
});
const d7StellungZweiSchritte = (no) => (it) => {
  const { answer, choices } = reihenfolgeKnoepfe(it.notes), sym = symbol(it.root), low = gName(it.notes[0]);
  const s1 = { prompt: "Wie stehen die Töne in Terzen übereinander? Lies von unten.", choices, answer, cols: 1,
    ok: `Richtig: ${answer}, nur Terzen.`, bad: `Nicht ganz: In Terzen stehen ${answer}.` };
  const ziel = it.inv === 0 ? `${sym} in Grundstellung` : `${D7_STELLUNGEN[it.inv]} von ${sym}`;
  return {
    ...base(no, it), prompt: s1.prompt, answer: D7_LABELS[it.inv], choices: D7_LABELS.slice(), cols: 1,
    steps: [s1, { prompt: `Rechts daneben in Terzen: ${answer}. Welche Stellung hat der Akkord?`, choices: D7_LABELS.slice(), answer: D7_LABELS[it.inv], cols: 1, svg: schichtungSvg(it.notes, it.clef) }],
    display: `Terzen ${answer} · unten ${low}, ${ROLLE_4[it.inv]} → ${ziel}`,
    reveal: d7StellungAuflösung(it),
    partial: `Die Stellung stimmt, die Schichtung nicht: In Terzen ${answer}, unten ${low} → ${D7_STELLUNGEN[it.inv]}.`,
  };
};

/* ---------- Hilfen und Vorführungen ---------- */

const helps = (kinds, helpsTitle, helpText, helpTable, demo) => ({ helps: kinds, helpsTitle, helpText, helpTable, demo });
// Stufen 1 und 3 zählen nur Halbtöne: nur der Halbton-Teil von COUNT_RULE (demo.js), ohne „Stufen: Beide Noten zählen
// mit“ (Prüfung Welle 13, Jugendliche B2 / Wissenschaft C10); der Satz zur Starttaste wie in COUNT_RULE
export const TERZ_HALBTOENE = "Zähle die Halbtöne von Ton zu Ton: 4 = große Terz, 3 = kleine Terz. Die Starttaste („Start“, kurz „S“) zählt nicht.";
const H = {
  1: helps(["klaviatur", "tabelle"], "Hilfen: Klaviatur und Terzen", TERZ_HALBTOENE,
    () => terzTabelle() + typenTabelle(TYPEN_DUR_MOLL), (q) => terzenDemo(q.item)),
  3: helps(["klaviatur", "tabelle"], "Hilfen: Klaviatur und Terzen", TERZ_HALBTOENE,
    () => terzTabelle() + typenTabelle(TYPEN_ALLE), (q) => terzenDemo(q.item)),
  5: helps(["tabelle"], "Hilfen: Stellungen", "Zähle die Stufen vom tiefsten Ton zu jedem der beiden anderen. Beide Noten zählen mit.",
    () => stellungTabelle(), (q) => stellungDemo(q.item)),
  7: helps(["tabelle"], "Hilfen: Terzenreihe", "Ordne die Töne so, dass sie in der Terzenreihe nebeneinanderstehen. Vorzeichen ändern die Reihenfolge nicht.",
    () => terzenreihe(), (q) => grundtonDemo(q.item)),
  9: helps(["tabelle"], "Hilfen: Stufen in Dur", "Zähle vom Grundton der Tonart. Der Grundton selbst ist die I. Stufe.",
    () => stufenTabelle(), (q) => stufenDemo(q.item)),
  11: helps(["klaviatur", "tabelle"], "Hilfen: Klaviatur und Terzen", "V. Stufe: fünf Töne der Tonleiter, der Grundton zählt mit. Darüber große Terz, kleine Terz, kleine Terz.",
    () => terzTabelle() + d7TerzenZeile(), (q) => d7Demo(q.item.k, q.item.clef)),
  // 13: unter der Symbol-Zeile die Leitton-Hilfe zum Aufklappen (Welle Kadenz, AP 3); helpText unverändert
  13: helps(["klaviatur", "tabelle"], "Hilfen: Klaviatur und Akkordsymbol", "Der unterste Ton ist der Grundton, er gibt dem Symbol den Namen. Eine reine Quinte (7 Halbtöne) tiefer liegt der Grundton der Tonart: fünf Stufen abwärts, der Grundton des Akkords zählt mit.",
    () => symbolZeile() + leittonHilfe(), (q) => symbolDemo(q.item)),
  15: helps(["tabelle"], "Hilfen: Terzenreihe und Stellungen", "Schichte erst in Terzen. Dann: Welcher Ton der Schichtung liegt im Akkord unten?",
    () => terzenreihe() + d7StellungTabelle(), (q) => d7StellungDemo(q.item)),
};

/* ---------- Die 16 Stufen ---------- */

// „Dominantseptakkord“ mit weichem Trennzeichen in den Titeln der Stufenkarten: Das Wort allein ist in der Schrift
// der Titel 168 px breit und schob die Startseite bei 320 px auf 335 px (Browserprüfung Schritt 2)
const D7 = "Dominant\u00adseptakkord";
const D7_SATZ = "Der Dominantseptakkord steht auf der V. Stufe: ein Dur-Dreiklang und darüber noch eine kleine Terz. Vier Töne, drei Terzen: groß – klein – klein.";
const STUFEN_SATZ = "Zähle vom Grundton der Tonart bis zum Grundton des Dreiklangs. In Dur sind I, IV und V Dur-Dreiklänge, II, III und VI Moll, VII ist vermindert.";
// make(rand, vz) → Aufgabe aus einem Eintrag; rand für Knöpfe mit Zufall (Tonarten, Tonfolgen), vz: Tonarten-Auswahl
// (nur die Tonarten-Knöpfe der Stufen 13, 14 brauchen sie; die Startkarte ruft ohne vz)
const RAW = [
  { title: "Dur oder Moll", input: "choices", wort: "Dreiklänge", make: () => typZweiSchritte(1, TYPEN_DUR_MOLL),
    hint: "Ein Dreiklang besteht aus zwei Terzen übereinander. Dur: unten die große Terz (4 Halbtöne), oben die kleine (3). Moll: umgekehrt." },
  { title: "Dur oder Moll ohne Hilfen", input: "choices", wort: "Dreiklänge", make: () => typAufgabe(2, TYPEN_DUR_MOLL, "Dur oder Moll?"),
    hint: "Dur: große Terz unten (4 Halbtöne), kleine oben (3). Moll: kleine Terz unten, große oben. Hör nach der Antwort genau hin." },
  { title: "Vier Dreiklangstypen", input: "choices", wort: "Dreiklänge", make: () => typZweiSchritte(3, TYPEN_ALLE),
    hint: "Lies die beiden Terzen von unten: Dur groß – klein, Moll klein – groß, vermindert klein – klein, übermäßig groß – groß." },
  { title: "Vier Dreiklangstypen ohne Hilfen", input: "choices", wort: "Dreiklänge", make: () => typAufgabe(4, TYPEN_ALLE, "Welcher Dreiklangstyp?"),
    hint: "Zähle die Halbtöne: Dur 4 + 3, Moll 3 + 4, vermindert 3 + 3, übermäßig 4 + 4." },
  { title: "Umkehrungen", input: "choices", wort: "Akkorde", make: () => stellungZweiSchritte(5),
    hint: "Lies die Intervalle über dem tiefsten Ton. Grundstellung: Terz und Quinte. Sextakkord: Terz und Sexte. Quartsextakkord: Quarte und Sexte." },
  { title: "Umkehrungen ohne Hilfen", input: "choices", wort: "Akkorde", make: () => stellungAufgabe(6),
    // Startkarte wie der Weg der Stufe 5 (Intervalle über dem tiefsten Ton), ohne „Bass“ und „Grundton“ (der kommt
    // erst in Stufe 7; Prüfung Welle 13, Jugendliche B1)
    hint: "Welche Intervalle liegen über dem tiefsten Ton? Terz und Quinte: Grundstellung. Terz und Sexte: Sextakkord. Quarte und Sexte: Quartsextakkord." },
  { title: "Grundton bestimmen", input: "choices", wort: "Akkorde", make: () => grundtonZweiSchritte(7),
    hint: "Ordne die Töne so, dass nur Terzen übereinanderstehen. Der unterste Ton dieser Schichtung ist der Grundton." },
  { title: "Grundton bestimmen ohne Hilfen", input: "letters", acc: true, wort: "Akkorde", make: () => grundtonName(8),
    // Hinweis kurz (Prüfung Schritt 2): Mit der Empfehlung „Grundlagen wiederholen“ lag der erste Knopf bei 320 × 640
    // sonst unter dem Menü (571–633, Grenze 580; jetzt 502–564). Wie getippt wird, steht in der Zeile „Tastatur: …“.
    hint: "Ordne die Töne in Terzen: Der unterste Ton ist der Grundton. Tippe den ganzen Namen an, z. B. Fis oder B, oder schreib ihn." },
  { title: "Stufendreiklänge in Dur", input: "choices", wort: "Akkorde", make: () => stufenDreiklang(9), hint: STUFEN_SATZ },
  { title: "Stufendreiklänge in Dur ohne Hilfen", input: "choices", wort: "Akkorde", make: () => welcheStufe(10), hint: STUFEN_SATZ, example: 12 },
  { title: `${D7} aufbauen`, input: "letters", acc: true, namesOnly: true, wort: "Akkorde", make: () => bauen(11), exampleStep: 1, hint: D7_SATZ },
  { title: `${D7}: Welcher Ton fehlt?`, input: "letters", acc: true, namesOnly: true, wort: "Aufgaben", make: () => fehlt(12),
    hint: "Drei Töne des Dominantseptakkords stehen da. Welcher fehlt? Tippe den ganzen Namen an oder schreib ihn." },
  { title: "Akkordsymbol und Tonart", input: "choices", wort: "Akkorde",
    make: (rand, vz) => symbolZweiSchritte(13, rand, vz),
    hint: "Das Akkordsymbol nennt den Grundton und die Septime: G7 ist der Dominantseptakkord auf G. Sein Grundton ist die V. Stufe der Tonart." },
  { title: "Akkordsymbol und Tonart ohne Hilfen", input: "choices", wort: "Aufgaben",
    make: (rand, vz) => { const n = tonart(14, rand, () => "Zu welcher Dur-Tonart gehört dieser Dominantseptakkord?", vz), s = toene(14, rand); return (it) => (it.art === "symbol" ? s(it) : n(it)); },
    hint: "Mal steht der Akkord in Noten da, mal nur sein Symbol." },
  { title: `Umkehrungen des ${D7}s`, input: "choices", wort: "Akkorde", make: () => d7StellungZweiSchritte(15),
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
  9: { needs: ["tonleitern-6", "dreiklang-4"], stepNeeds: [["tonleitern-6"], ["dreiklang-4"]] },
  10: { needs: ["tonleitern-6", "dreiklang-4"], skill: "Stufendreiklänge in Dur" },
  11: { needs: ["dreiklang-10", "intervall-4", "tonleitern-6"], stepNeeds: [["tonleitern-6"], ["intervall-4"]] },
  12: { needs: ["dreiklang-10", "intervall-4", "tonleitern-6"], skill: "Dominantseptakkord aufbauen" },
  13: { needs: ["dreiklang-12", "tonleitern-6"], stepNeeds: [["noten-15"], ["tonleitern-6"]] },
  14: { needs: ["dreiklang-12", "tonleitern-6"] },
  // Schritt 2 (Name der Stellung des Vierklangs) ist neu in der Stufe: kein Muster (Stufe 6 übt andere Namen;
  // Prüfung Welle 13, Wissenschaft B2)
  15: { needs: ["dreiklang-12", "dreiklang-8"], stepNeeds: [["dreiklang-8"], []] },
  16: { needs: ["dreiklang-12", "dreiklang-8"] },
};

// Untertitel: Stufen 1 bis 8 fest („Beide Schlüssel · 46 Dreiklänge“), 9 bis 16 mit der Tonarten-Auswahl aus dem
// Spielstand („Dur bis 4 Vorzeichen · beide Schlüssel · 126 Akkorde“). Bei Stufen mit Hilfen (alle zweischrittig)
// „· zwei Schritte · mit Hilfen“.
export function subtitleOf(no, ctx) {
  const r = RAW[no - 1], mit = H[no] ? " · zwei Schritte · mit Hilfen" : "";
  if (!STUFEN_MIT_VZ.includes(no)) return `Beide Schlüssel · ${vorrat(no).length} ${r.wort}${mit}`;
  const vz = vzOf(ctx && ctx.state);
  return `Dur bis ${vz} Vorzeichen · beide Schlüssel · ${vorrat(no, vz).length} ${r.wort}${mit}`;
}

const levels = RAW.map((r, i) => {
  const no = i + 1, items = vorrat(no), mitVz = STUFEN_MIT_VZ.includes(no);
  const exampleMake = r.make(() => 0), ex = exampleMake(items[r.example || 0]);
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
    // Stufen mit Hilfen fragen in zwei Denkschritten (Startkarte: „Beide Schritte müssen stimmen.“)
    ...(H[no] ? { twoSteps: true } : {}),
    // Stufen ohne Hilfen mit Tonart warten auch nach „richtig“ fest (die Engine befragt die Stufe ohne Spielstand;
    // die Länge der Texte hinge sonst von der Auswahl ab, PLAN Abschnitt 6)
    ...([10, 12, 14, 16].includes(no) ? { autoNext: false } : {}),
    // Startkarte: die Zeile der Aufgabe; Stufe 11 zeigt die Zeile ihres zweiten Schritts (der erste ist leer)
    example: r.exampleStep ? ex.steps[r.exampleStep].svg : ex.svg,
    question(prev, ctx) {
      const vz = vzOf(ctx && ctx.state), pool = mitVz ? vorrat(no, vz) : items;
      return r.make((ctx && ctx.rand) || Math.random, vz)(pick(pool, no, prev, ctx));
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
