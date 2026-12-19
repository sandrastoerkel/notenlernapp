// Paket „Kadenz und Akkordsymbole“ (Welle Kadenz, AP 5; PLAN Welle Kadenz, Abschnitte 2, 3, 4, 6 und 7): 8 Stufen in
// vier Paaren (mit Hilfen → ohne Hilfen): Akkordsymbol zu Dur- und Moll-Dreiklängen in Noten (1/2), vom Symbol zur
// Terz (3/4), Haupt- und Nebenstufen einer Dur-Tonart als Akkordsymbol (5/6), einfache Kadenz I – IV – V – I mit einem
// fehlenden Akkord (7/8). Alle Akkorde in Grundstellung, nur Dur-Tonarten; alle acht Stufen nehmen ihre Aufgaben aus
// den Tonarten der Auswahl der Lehrkraft (vzOf, nie klasse.vz direkt; KADENZ_MIT_VZ); level.items ist der Vorrat für
// die Voreinstellung (bis 4 Vorzeichen). Rechenkern in kadenz-kern.js, Hilfen in kadenz-hilfen.js, Vorführungen und
// Lerntafeln in kadenz-demo.js, Notensatz in src/chord.js. Die Stufen mit Hilfen (ungerade) fragen in zwei
// Denkschritten (q.steps), die ohne Hilfen einschrittig; ihre Auflösung nennt den Weg.
// Registriert in PACKS (src/packs/index.js) seit AP 6, zwischen „Dreiklänge“ und „Hören“. Texte: Entwurf (PLAN Abschnitt 10), nach Sandras Rückkehr
// prüfen.
import { midi, pc, gName, ROMAN, TRIAD_TYPES } from "../music.js";
import { staffSvg } from "../staff.js";
import { chordSvg, symbolSvg, chordRowSvg, KADENZ_W } from "../chord.js";
import { pickAmong } from "../adapt.js";
import { vzOf } from "../klasse.js";
import { triadLabel, terzen, keyBySig } from "./dreiklang-kern.js";
import {
  akkordSymbol, vorrat, kadenzVon, symbolKnoepfe, stufenKnoepfe, statOf, KADENZ_MIT_VZ, KADENZ_STUFEN, KADENZ_FORMEL,
} from "./kadenz-kern.js";
import { HILFEN, FUNKTIONEN, hilfeMarken } from "./kadenz-hilfen.js";
import { VORFUEHRUNGEN, boards } from "./kadenz-demo.js";

// Aus dem Kern weitergereicht (Aufrufer und Tests)
export { vorrat, statOf, KADENZ_MIT_VZ };

const CHORD_X = 170;
const namen = (notes) => notes.map(gName).join(" – ");
const TYP = { dur: "Dur", moll: "Moll" };

/* ---------- Auswahl einer Aufgabe ---------- */

// Wie in „Dreiklänge“ (dreiklang.pick): nie dieselbe Aufgabe wie prev, auch nicht im anderen Schlüssel (Vergleich
// über item.task = key ohne Schlüssel, Zusage Z7). Mit ctx.notes gewichtet nach dem Fortschritt (adapt.js): erst die
// Gruppe (statKey) gewichtet, dann gleichverteilt in der Gruppe (ctx.heute, ctx.rand).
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

/* ---------- Notenzeilen ---------- */

// Ein Akkord (Säule an CHORD_X wie in „Dreiklänge“); sig: Vorzeichnung (Stufen 5, 6), sonst Vorzeichen an den Noten
const vzOpt = (sig) => (sig ? { keySig: sig } : undefined);
const chordStaff = (notes, clef, sig = 0) => staffSvg(clef, chordSvg(notes, clef, CHORD_X, { keySig: sig }), vzOpt(sig));
// Säule mit dem Symbol darüber (symbolSvg aus chord.js, mit der Säule, damit es Abstand zu ihren Vorzeichen hält)
const mitSymbol = (notes, sym, clef, sig = 0) => staffSvg(clef, chordSvg(notes, clef, CHORD_X, { keySig: sig })
  + symbolSvg(sym, CHORD_X, { notes, clef, keySig: sig }), vzOpt(sig));
// Nur das Symbol über der leeren Zeile (Stufen 3, 4)
const nurSymbol = (sym, clef) => staffSvg(clef, symbolSvg(sym, CHORD_X));
// Leere Zeile mit der Vorzeichnung der Tonart (Stufen 5, 6)
const leer = (clef, sig) => staffSvg(clef, "", vzOpt(sig));
// Kadenz-Zeile (Stufen 7, 8; Abschnitt 5): Breite KADENZ_W, Vorzeichnung der Tonart, vor der Antwort ohne Symbole und
// mit „?“ in der Lücke (F11), nach der Antwort alle vier Akkorde mit Symbol
const kadenzZeile = (it, offen) => staffSvg(it.clef, chordRowSvg(it.chords.map((notes, j) => (offen && j === it.fehlt
  ? null : offen ? { notes } : { notes, symbol: it.syms[j] })), it.clef, { keySig: it.k.sig, gap: "?" }),
{ keySig: it.k.sig, width: KADENZ_W });

/* ---------- Antworten ---------- */

const nameAnswer = (n) => ({ letter: n.letter, acc: n.acc });
// Namensraster (Stufen 3 und 4 mit namesOnly: die Schreibweise zählt, Fism → A, Desm → Fes, Gis → His); Auswahl:
// genau der Text der Antwort. Eine Zahl (Klaviatur) zählt nur ohne namesOnly (kommt in diesem Paket nicht vor).
function check(q, value) {
  if (q.answer && typeof q.answer === "object") {
    if (typeof value === "number") return !q.namesOnly && !!q.note && pc(midi(q.note)) === pc(value);
    return !!value && typeof value === "object" && value.letter === q.answer.letter && (value.acc || 0) === q.answer.acc;
  }
  return value === q.answer;
}
// Die beiden Texte nach Schritt 1 (ohne die Antwort von Schritt 2, wie in „Dreiklänge“)
const nachSchritt1 = (fact) => ({ ok: `Richtig: ${fact}`, bad: `Nicht ganz: ${fact}` });

/* ---------- Bausteine der Texte ---------- */

// Halbtöne der großen und kleinen Terz aus TRIAD_TYPES (Dur = große + kleine Terz)
const [GROSS, KLEIN] = TRIAD_TYPES.dur.steps;
const TERZ_ADJ = { gross: "große", klein: "kleine" }, TERZ_HT = { gross: GROSS, klein: KLEIN };
// „unten eine große Terz (4 Halbtöne), oben eine kleine (3)“ (wie Dreiklänge 1, aus den Halbtönen gerechnet)
function terzSatz(notes) {
  const [u, o] = terzen(notes);
  return `unten eine ${TERZ_ADJ[u]} Terz (${TERZ_HT[u]} Halbtöne), oben eine ${TERZ_ADJ[o]} (${TERZ_HT[o]})`;
}
// Die untere Terz in Worten: „große Terz (4 Halbtöne)“ (Dur) bzw. „kleine Terz (3 Halbtöne)“ (Moll)
const untereTerz = (type) => (type === "dur" ? `große Terz (${GROSS} Halbtöne)` : `kleine Terz (${KLEIN} Halbtöne)`);
// Regel des Symbols (Stufen 3, 4): „„m“ steht für Moll“ bzw. „Ohne „m“ ist es Dur“
const mRegel = (type) => (type === "moll" ? "„m“ steht für Moll" : "Ohne „m“ ist es Dur");
// Hauptstufen I, IV, V sind Dur, Nebenstufen II, III, VI Moll (die VII. Stufe kommt nicht vor, F5)
const istHaupt = (deg) => KADENZ_STUFEN.includes(deg);
const funktion = (deg) => (FUNKTIONEN[deg] ? ` (${FUNKTIONEN[deg]})` : "");

/* ---------- Grundlage jeder Aufgabe ---------- */

// Felder für Engine, Hilfen und Vorführungen: q.item (Eintrag des Vorrats, unverändert), q.clef, q.key, q.statKey,
// Marken der Hilfe-Klaviatur aus kadenz-hilfen.hilfeMarken (Zusage Z6). Ein Dreiklang klingt nach der Antwort
// zusammen (q.play, q.playTogether); die Kadenz nacheinander (q.playChords, Stufen 7 und 8, ohne q.play).
const base = (no, it) => ({
  prompt: "",
  clef: it.clef,
  key: it.key,
  item: it,
  statKey: statOf(no, it),
  ...hilfeMarken(no, it),
  ...(it.notes ? { play: it.notes, playTogether: true } : {}),
});

/* ---------- Stufen 1, 2: Dur oder Moll → Symbol ---------- */

const symbolAuflösung = (it) => `Richtig wäre: ${it.sym}. Der Grundton ist ${gName(it.root)} (in Grundstellung unten), `
  + `${it.type === "dur" ? "Dur schreibt man nur mit dem Tonnamen" : "Moll schreibt man mit „m“ dahinter"}: ${it.sym} = ${namen(it.notes)}.`;
const symbolDisplay = (it) => `${TYP[it.type]} → ${it.sym} (${triadLabel(it.root, it.type)})`;
const symbolBasis = (no, it) => ({
  ...base(no, it), svg: chordStaff(it.notes, it.clef), revealSvg: mitSymbol(it.notes, it.sym, it.clef),
  answer: it.sym, choices: symbolKnoepfe(it.notes), cols: 2,
  display: symbolDisplay(it), reveal: symbolAuflösung(it),
});
const symbolZweiSchritte = (no) => (it) => {
  const typ = TYP[it.type], b = symbolBasis(no, it);
  const s1 = { prompt: "Dur oder Moll? Lies die Terzen von unten.", choices: ["Dur", "Moll"], answer: typ, ...nachSchritt1(`${terzSatz(it.notes)}.`) };
  const s2 = { prompt: `${typ}: Welches Akkordsymbol?`, choices: b.choices, cols: 2, answer: it.sym };
  return { ...b, prompt: s1.prompt, steps: [s1, s2], partial: `Das Symbol stimmt, Dur oder Moll nicht: ${terzSatz(it.notes)} → ${typ} → ${it.sym}.` };
};
const symbolAufgabe = (no) => (it) => ({ ...symbolBasis(no, it), prompt: "Welches Akkordsymbol?" });

/* ---------- Stufen 3, 4: Dur oder Moll → Terz ---------- */

const terzAuflösung = (it) => {
  const t = it.notes[1];
  return `Richtig wäre: ${gName(t)}. ${it.sym} ist der ${triadLabel(it.root, it.type)}: über ${gName(it.root)} eine ${untereTerz(it.type)} → ${gName(t)}. ${it.sym} = ${namen(it.notes)}.`;
};
const terzBasis = (no, it) => ({
  ...base(no, it), svg: nurSymbol(it.sym, it.clef), revealSvg: mitSymbol(it.notes, it.sym, it.clef),
  answer: nameAnswer(it.notes[1]), note: it.notes[1], namesOnly: true,
  display: `${it.sym}: Terz ${gName(it.notes[1])} (${namen(it.notes)})`, reveal: terzAuflösung(it),
});
const terzZweiSchritte = (no) => (it) => {
  const typ = TYP[it.type], b = terzBasis(no, it), regel = mRegel(it.type);
  const s1 = { prompt: `${it.sym}: Dur oder Moll?`, choices: ["Dur", "Moll"], answer: typ, ...nachSchritt1(`${regel}.`) };
  const s2 = { prompt: `${triadLabel(it.root, it.type)}: Welcher Ton ist die Terz?`, note: "names", answer: b.answer };
  return { ...b, prompt: s1.prompt, steps: [s1, s2], partial: `Die Terz stimmt, Dur oder Moll nicht: ${regel} → ${gName(it.notes[1])}.` };
};
const terzAufgabe = (no) => (it) => ({ ...terzBasis(no, it), prompt: `Welcher Ton ist die Terz von ${it.sym}?` });

/* ---------- Stufen 5, 6: Grundton der Stufe → Symbol ---------- */

const stufenBasis = (no, it) => {
  const R = ROMAN[it.deg - 1], g = gName(it.root), haupt = istHaupt(it.deg), sig = it.k.sig;
  return {
    ...base(no, it), svg: leer(it.clef, sig), revealSvg: mitSymbol(it.notes, it.sym, it.clef, sig),
    answer: it.sym,
    display: `${R}.\u00a0Stufe ${g} · ${haupt ? "Hauptstufe" : "Nebenstufe"} → ${it.sym}${funktion(it.deg)}`,
    reveal: `Richtig wäre: ${it.sym}. Die ${R}.\u00a0Stufe von ${it.k.name} ist ${g}, eine ${haupt ? "Hauptstufe, also ein Dur-Dreiklang" : "Nebenstufe, also ein Moll-Dreiklang"}: ${it.sym} = ${namen(it.notes)}.`,
  };
};
const stufeZweiSchritte = (no) => (it) => {
  const R = ROMAN[it.deg - 1], g = gName(it.root), b = stufenBasis(no, it), k = it.k.name;
  const choices = [akkordSymbol(it.root, "dur"), akkordSymbol(it.root, "moll")];
  const s1 = { prompt: `${k}, ${R}.\u00a0Stufe: Auf welchem Ton steht der Dreiklang?`, note: "names", answer: nameAnswer(it.root),
    ...nachSchritt1(`${g} ist die ${R}.\u00a0Stufe von ${k}.`) };
  const s2 = { prompt: `${R}.\u00a0Stufe auf ${g}: Welches Akkordsymbol?`, choices, answer: it.sym };
  // answer, note, namesOnly: der Grundton aus Schritt 1 (Namensraster), wie in Stufe 3 die Antwort des Schritts mit
  // Namensraster – jede Stufe mit Namensraster hat eine Antwort aus den 21 Namen (test/engine.test.js „Stufen mit
  // Namensraster“; AP 6). Die Engine prüft zweischrittige Aufgaben nur über die Schritte (checkStep).
  return { ...b, answer: s1.answer, note: it.root, namesOnly: true, prompt: s1.prompt, steps: [s1, s2],
    partial: `Das Symbol stimmt, der Grundton nicht: Die ${R}.\u00a0Stufe von ${k} ist ${g} → ${it.sym}.` };
};
const stufeAufgabe = (no, rand) => (it) => ({
  ...stufenBasis(no, it), prompt: `Welches Akkordsymbol hat die ${ROMAN[it.deg - 1]}.\u00a0Stufe von ${it.k.name}?`,
  choices: stufenKnoepfe(it.k, it.deg, rand), cols: 2,
});

/* ---------- Stufen 7, 8: fehlende Stufe → Symbol ---------- */

// „I – IV – V – I“ ganz unteilbar aus dem Kern (Korrektur-AP nach Prüfung AP 7b, B2)
const KADENZ_ROEM = KADENZ_FORMEL;
const kadenzBasis = (no, it, rand) => {
  const deg = KADENZ_STUFEN[it.fehlt], R = ROMAN[deg - 1], sym = it.syms[it.fehlt], kette = it.syms.join(" – ");
  return {
    ...base(no, it), svg: kadenzZeile(it, true), revealSvg: kadenzZeile(it, false),
    // Akkorde nacheinander nach der Antwort (engine.playChordsOf); Kopien, der Vorrat bleibt eingefroren
    playChords: it.chords.map((c) => c.slice()),
    answer: sym, choices: stufenKnoepfe(it.k, deg, rand), cols: 2,
    display: `${kette} (${KADENZ_ROEM})`,
    reveal: `Richtig wäre: ${sym}. Die Kadenz in ${it.k.name}: ${kette} (${KADENZ_ROEM}). Die ${R}.\u00a0Stufe ist ${gName(it.chords[it.fehlt][0])}, ein Dur-Dreiklang (${FUNKTIONEN[deg]}).`,
  };
};
const kadenzZweiSchritte = (no, rand) => (it) => {
  const deg = KADENZ_STUFEN[it.fehlt], R = ROMAN[deg - 1], b = kadenzBasis(no, it, rand);
  const s1 = { prompt: `Kadenz in ${it.k.name}: Welche Stufe fehlt?`, choices: ROMAN.slice(), answer: R,
    ...nachSchritt1(`Die Kadenz ist ${KADENZ_ROEM}, hier fehlt die ${R}.`) };
  const s2 = { prompt: `${R}.\u00a0Stufe von ${it.k.name}: Welches Akkordsymbol?`, choices: b.choices, cols: 2, answer: b.answer };
  return { ...b, prompt: s1.prompt, steps: [s1, s2], partial: `Das Symbol stimmt, die Stufe nicht: Hier fehlt die ${R}.\u00a0Stufe → ${b.answer}.` };
};
const kadenzAufgabe = (no, rand) => (it) => ({ ...kadenzBasis(no, it, rand), prompt: `Kadenz in ${it.k.name}: Welcher Akkord fehlt?` });

/* ---------- Hilfen und Vorführungen ---------- */

// Art, Überschrift, Text und Tabelle aus kadenz-hilfen.js, die Vorführung aus kadenz-demo.js (Abschnitt 4)
const H = Object.fromEntries([1, 3, 5, 7].map((no) => [no, { ...HILFEN[no], demo: VORFUEHRUNGEN[no] }]));

/* ---------- Die 8 Stufen ---------- */

// Beispiele der Startkarten aus music.js gerechnet (C-Dur: Hauptstufen C, F, G; Nebenstufen Dm, Em, Am; Kadenz)
const C_DUR = keyBySig(0);
const C_KADENZ = kadenzVon(C_DUR, "treble").syms;
const cSym = (deg) => { const it = vorrat(5).find((x) => x.clef === "treble" && x.k === C_DUR && x.deg === deg); return it.sym; };
const C_HAUPT = [1, 4, 5].map(cSym), C_NEBEN = [2, 3, 6].map(cSym);
const am = vorrat(3).find((x) => x.clef === "treble" && x.sym === "Am");
const STUFEN_SATZ = `Hauptstufen I, IV und V sind Dur, in C-Dur ${C_HAUPT.join(", ")}. Nebenstufen II, III und VI sind Moll: ${C_NEBEN.join(", ")}.`;
const TIPPEN = "Tippe den ganzen Namen an oder schreib ihn.";
// make(rand) → Aufgabe aus einem Eintrag; rand für die Knöpfe der Stufen 6, 7, 8 (stufenKnoepfe). wort: Untertitel.
const RAW = [
  { title: "Akkordsymbole Dur und Moll", input: "choices", wort: "Akkorde", make: () => symbolZweiSchritte(1),
    hint: "Das Akkordsymbol nennt den Grundton. Dur: nur der Tonname, z.\u00a0B. C. Moll: dazu ein „m“, z.\u00a0B. Cm." },
  { title: "Akkordsymbole Dur und Moll ohne Hilfen", input: "choices", wort: "Akkorde", make: () => symbolAufgabe(2),
    hint: "Grundton unten, dann Dur oder Moll: C oder Cm." },
  { title: "Akkordsymbol: die Terz", input: "letters", acc: true, namesOnly: true, wort: "Aufgaben", make: () => terzZweiSchritte(3),
    hint: `Ohne „m“ liegt über dem Grundton eine große Terz, mit „m“ eine kleine. ${TIPPEN}` },
  { title: "Akkordsymbol: die Terz ohne Hilfen", input: "letters", acc: true, namesOnly: true, wort: "Aufgaben", make: () => terzAufgabe(4),
    hint: `${am.sym}: Grundton ${gName(am.root)}, darüber eine ${am.type === "moll" ? "kleine" : "große"} Terz. ${TIPPEN}` },
  { title: "Haupt- und Nebenstufen", input: "letters", acc: true, namesOnly: true, wort: "Aufgaben", make: () => stufeZweiSchritte(5), hint: STUFEN_SATZ },
  { title: "Haupt- und Nebenstufen ohne Hilfen", input: "choices", wort: "Aufgaben", make: (rand) => stufeAufgabe(6, rand), hint: STUFEN_SATZ },
  { title: `Kadenz ${KADENZ_FORMEL}`, input: "choices", wort: "Kadenzen", make: (rand) => kadenzZweiSchritte(7, rand),
    hint: `Die einfache Kadenz: ${KADENZ_ROEM}, in C-Dur ${C_KADENZ.join(" – ")}. Ein Akkord fehlt.` },
  { title: `Kadenz ${KADENZ_FORMEL} ohne Hilfen`, input: "choices", wort: "Kadenzen", make: (rand) => kadenzAufgabe(8, rand),
    hint: "Mal fehlt die IV., mal die V.\u00a0Stufe. Welches Symbol gehört in die Lücke?" },
];

// Voraussetzungen (PLAN Abschnitt 7) je Stufennummer: needs = direkte Voraussetzungen (nur, wo die Voreinstellung –
// die letzte Stufe ohne Hilfen davor im Paket – etwas anderes ergäbe), stepNeeds = je Denkschritt, skill = was man in
// der Stufe kann (genau an den Stufen, auf die verwiesen wird). Ziele sind Stufen ohne Hilfen (repeat.js). Keine Stufe
// mit nur zwei Knöpfen ist Ziel (kein guess).
const VORAUSSETZUNGEN = {
  1: { needs: ["dreiklang-2"], stepNeeds: [["dreiklang-2"], []] },
  2: { needs: ["dreiklang-2"], skill: "Akkordsymbole Dur und Moll" },
  3: { needs: ["kadenz-2", "intervall-4"], stepNeeds: [["kadenz-2"], ["intervall-4"]] },
  4: { needs: ["kadenz-2", "intervall-4"] },
  5: { needs: ["dreiklang-10", "kadenz-2"], stepNeeds: [["dreiklang-10"], ["kadenz-2"]] },
  6: { needs: ["dreiklang-10", "kadenz-2"], skill: "Haupt- und Nebenstufen als Akkordsymbol" },
  // 7 und 8: Voreinstellung kadenz-6
  7: { stepNeeds: [[], ["kadenz-6"]] },
  8: {},
};

// Untertitel mit der Tonarten-Auswahl aus dem Spielstand („Dur bis 4 Vorzeichen · beide Schlüssel · 44 Akkorde“);
// bei Stufen mit Hilfen (alle zweischrittig) „· zwei Schritte · mit Hilfen“. Alle acht Stufen hängen von vz ab.
export function subtitleOf(no, ctx) {
  const r = RAW[no - 1], mit = H[no] ? " · zwei Schritte · mit Hilfen" : "";
  const vz = vzOf(ctx && ctx.state);
  return `Dur bis ${vz} Vorzeichen · beide Schlüssel · ${vorrat(no, vz).length} ${r.wort}${mit}`;
}

const levels = RAW.map((r, i) => {
  const no = i + 1, items = vorrat(no);
  const ex = r.make(() => 0)(items[0]);
  return {
    id: "kadenz-" + no,
    no,
    title: r.title,
    subtitle: (ctx) => subtitleOf(no, ctx),
    hint: r.hint,
    input: r.input,
    ...(r.acc ? { acc: true } : {}),
    ...(r.namesOnly ? { namesOnly: true } : {}),
    items,
    ...(H[no] || {}),
    // Stufen mit Hilfen fragen in zwei Denkschritten (Startkarte: „Beide Schritte müssen stimmen.“)
    ...(H[no] ? { twoSteps: true } : {}),
    // Stufen ohne Hilfen warten auch nach „richtig“ fest (die Länge der Texte hängt von der Auswahl ab, die Engine
    // befragt die Stufe ohne Spielstand; F15, wie Dreiklänge 10, 12, 14, 16)
    ...(H[no] ? {} : { autoNext: false }),
    // Startkarte: die Zeile der Aufgabe aus dem ersten Eintrag (3/4 das Symbol über der leeren Zeile, 7/8 die
    // Kadenz-Zeile mit Lücke)
    example: ex.svg,
    question(prev, ctx) {
      const vz = vzOf(ctx && ctx.state);
      return r.make((ctx && ctx.rand) || Math.random)(pick(vorrat(no, vz), no, prev, ctx));
    },
    check,
    ...VORAUSSETZUNGEN[no],
  };
});

export default {
  id: "kadenz",
  title: "Kadenz und Akkordsymbole",
  // Kurzname für Aufzählungen (Karte „Heute“, Ergebniskarte „Wiederholen“) und Reiter „Kadenz“ (AP 6)
  short: "Kadenz",
  subtitle: "Akkordsymbole in Dur und Moll, Haupt- und Nebenstufen, Kadenz I–IV–V–I",
  levels,
  learn: boards(),
  blitz: null,
};
