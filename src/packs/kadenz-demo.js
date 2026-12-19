// Vorführungen und Lerntafeln im Paket „Kadenz und Akkordsymbole“ (Welle Kadenz, AP 4; PLAN Welle Kadenz, Abschnitt 4).
// Die Bilder sind rein (in node testbar), src/demo.js zeigt sie unverändert (Format dort; ein Akkord klingt über ein Bild
// mit together: true). Jede Vorführung liest nur den Eintrag des Vorrats (q.item aus kadenz-kern.vorrat), nie den
// Spielstand; die Tabellen der Lerntafeln lesen die Tonarten-Auswahl über vzOf (klasse.js). Alles, was ein Bild zeigt
// oder sagt, wird aus music.js bzw. dem Rechenkern gerechnet. Markierungen tragen die Klasse ihres Schritts (kd-demo-t1
// violett, kd-demo-t2 grün; gefärbte Akkorde und Symbole über kd-demo-s1/-s2); CSS-Abschnitt „Kadenz“ in
// css/style.css, nur Klassen mit dem Vorsatz kd-. Alle Bilder einer Vorführung haben dieselbe Notenzeile (Breite,
// Höhe DEMO_H), damit beim Blättern nichts springt.
// Notensatz nur über src/chord.js: Akkorde chordSvg, Symbole symbolSvg (mit der Säule darunter), die Kadenz-Zeile
// chordRowSvg mit den Säulen KADENZ_X. Ringe sitzen auf den Köpfen (x der Säule über kopfX, y über staffPos), Stufen
// unter den Säulen stehen an KADENZ_X bzw. an den Köpfen der Reihe, ihre Höhe kommt aus den Köpfen (nrY) – keine
// festen Zahlen für Lagen.
// Vorführungen (Titel nur hier und im PLAN; die App zeigt Vorführungen ohne Titel, wie in „Dreiklänge“):
//   1 „So findest du das Akkordsymbol“ (symbolDemo), 3 „So findest du die Terz“ (terzDemo), 5 „So findest du das Symbol
//   einer Stufe“ (stufeDemo), 7 „So findest du den fehlenden Akkord“ (kadenzDemo).
import { N, midi, gName, staffPos, ROMAN, majorScale, degreeTriad, triadTypeOf } from "../music.js";
import { staffSvg, noteSvg, pianoSvg, BOTTOM, S } from "../staff.js";
import { chordSvg, symbolSvg, chordRowSvg, placeLow, KADENZ_X, KADENZ_W, SYMBOL_INK } from "../chord.js";
import { demoHtml, mountDemo } from "../demo.js";
import { vzOf } from "../klasse.js";
import { B_FUER_H } from "./noten-demo.js";
import { DEMO_X, DEMO_H, KLAMMER_X, kopfX, reiheXs, STUFEN_TONIKA, STUFEN_W } from "./dreiklang-demo.js";
import { triadLabel, tonarten, keyBySig } from "./dreiklang-kern.js";
import { HAUPTSTUFEN, NEBENSTUFEN } from "./dreiklang-hilfen.js";
import { KADENZ_NAMEN } from "./kadenz-hilfen.js";
import { akkordSymbol, kadenzVon, vorrat, SCHRITTE, KADENZ_STUFEN, KADENZ_FORMEL, CLEFS } from "./kadenz-kern.js";
import { FUNKTIONEN } from "./kadenz-hilfen.js";

export { DEMO_H };
const r2 = (v) => Math.round(v * 100) / 100;
const yOf = (n, clef) => BOTTOM - staffPos(n, clef) * (S / 2);
const namen = (notes) => notes.map(gName).join(" – ");
const halbtoene = (a, b) => (((midi(b) - midi(a)) % 12) + 12) % 12;
const TYP = { dur: "Dur", moll: "Moll" };
const terzWort = (h) => (h === 4 ? "groß" : "klein");
const chips = (a, b) => [{ step: 1, text: a }, { step: 2, text: b }];

/* ---------- Bausteine der Bilder ---------- */

// Notenzeile der Bühne: Höhe DEMO_H, Breite w (Voreinstellung wie staffSvg), Vorzeichnung sig
const zeile = (clef, inner, sig = 0, w = 0) => `<div class="demo-staff">${staffSvg(clef, inner, { height: DEMO_H, ...(w ? { width: w } : {}), ...(sig ? { keySig: sig } : {}) })}</div>`;
// Akkord bzw. Symbol in der Farbe eines Schritts (über --ink: chordSvg und symbolSvg zeichnen in --ink)
const farbe = (svg, step) => (step ? `<g class="kd-demo-s${step}">${svg}</g>` : svg);
const akkord = (notes, clef, x, sig = 0, step = 0) => farbe(chordSvg(notes, clef, x, { keySig: sig }), step);
const schild = (sym, notes, clef, x, sig = 0, step = 0) => farbe(symbolSvg(sym, x, notes && notes.length ? { notes, clef, keySig: sig } : undefined), step);
// Ring um den Kopf von n in der Säule notes an x (x des Kopfs über kopfX, falls er neben der Säule steht)
const ring = (n, clef, x, step, notes = [n]) => `<ellipse class="kd-demo-ring kd-demo-t${step}" cx="${kopfX(notes, clef, n, x)}" cy="${yOf(n, clef)}" rx="14" ry="10"/>`;
// Senkrechte Klammer rechts neben dem Akkord von a bis b (offen zum Akkord), wie in „Dreiklänge“
function klammer(a, b, clef, step, x = KLAMMER_X) {
  const ya = yOf(a, clef), yb = yOf(b, clef), y0 = Math.max(ya, yb) - 2, y1 = Math.min(ya, yb) + 2;
  return `<path class="kd-demo-klammer kd-demo-t${step}" d="M${x - 5} ${y0}H${x}V${y1}H${x - 5}"/>`;
}
const beschrift = (text, x, y, step) => `<text class="kd-demo-label kd-demo-t${step}" x="${x}" y="${r2(y)}">${text}</text>`;
// Stufe (römisch) unter einer Säule bzw. einem Kopf; an: hervorgehoben
const nr = (text, x, y, step, an = false) => `<text class="kd-demo-nr${step ? " kd-demo-t" + step : ""}${an ? " kd-demo-an" : ""}" x="${x}" y="${y}" text-anchor="middle">${text}</text>`;
// Grundlinie der Stufen unter einer Reihe: unter der untersten Linie bzw. dem tiefsten Kopf
export const nrY = (notes, clef) => Math.round(Math.max(BOTTOM, ...notes.map((n) => yOf(n, clef))) + 22);

// Klaviatur zum Anschauen: marks markiert, beim Zählen die Halbtöne von count[0] bis count[1] (Starttaste zählt
// nicht, COUNT_RULE in demo.js; Farbe der gezählten Tasten wie Schritt 2). Ausschnitt fest über alle Töne des
// Akkords (fit), damit beim Blättern nichts springt; dim: blass (Frage).
function tasten(alle, marks, count = null, dim = false) {
  const ms = alle.map(midi), lo = Math.min(...ms), hi = Math.max(...ms), from = 12 * Math.floor(lo / 12);
  const octaves = hi <= from + 12 ? 1 : 2;
  const counts = count ? Array.from({ length: halbtoene(count[0], count[1]) }, (_, t) => [midi(count[0]) + t + 1, t + 1]) : [];
  return `<div class="demo-keys${dim ? " dim" : ""}">${pianoSvg({ from, octaves, marks: marks.map(midi), counts, interactive: false, start: count ? midi(count[0]) : null, fit: [lo, hi] })}</div>`;
}

/* ---------- 1. „So findest du das Akkordsymbol“: Dur oder Moll → Symbol (Stufe 1) ---------- */

// Bilder: Frage → violett die beiden Terzen (Klammern mit Halbtönen) → grün der Grundton (Ring) → grün das Symbol →
// Ergebnis. Töne: Frage und Ergebnis der Akkord zusammen, der Grundton allein, mit dem Symbol der Akkord zusammen.
export function symbolDemo(item) {
  const clef = item.clef, [a, b, c] = item.notes, g = gName(item.root), sym = item.sym, typ = TYP[item.type];
  const h1 = halbtoene(a, b), h2 = halbtoene(b, c), lx = KLAMMER_X + 6;
  const terzen = klammer(a, b, clef, 1) + beschrift(`${terzWort(h1)} (${h1})`, lx, (yOf(a, clef) + yOf(b, clef)) / 2 + 10, 1)
    + klammer(b, c, clef, 1) + beschrift(`${terzWort(h2)} (${h2})`, lx, (yOf(b, clef) + yOf(c, clef)) / 2 - 2, 1);
  const chord = akkord(item.notes, clef, DEMO_X), grund = ring(item.root, clef, DEMO_X, 2, item.notes);
  const regel = item.type === "dur" ? "Dur: nur der Tonname" : "Moll: Tonname und „m“";
  const frames = [
    { step: 0, text: "Welches Akkordsymbol hat dieser Dreiklang?", tones: item.notes, together: true, body: zeile(clef, chord) },
    { step: 1, text: `Unten ${terzWort(h1)} (${h1}), oben ${terzWort(h2)} (${h2}): ${typ}.`, body: zeile(clef, chord + terzen) },
    { step: 2, text: `Der unterste Ton ist der Grundton: ${g}.`, tones: [item.root], body: zeile(clef, chord + terzen + grund) },
    { step: 2, text: `${regel} → ${sym}.`, tones: item.notes, together: true,
      body: zeile(clef, chord + terzen + grund + schild(sym, item.notes, clef, DEMO_X, 0, 2)) },
    { step: 3, tones: item.notes, together: true,
      result: { title: `${sym} (${triadLabel(item.root, item.type)})`, chips: chips(typ, sym) },
      body: zeile(clef, chord + schild(sym, item.notes, clef, DEMO_X)) },
  ];
  return { steps: SCHRITTE.symbol.slice(), frames };
}

/* ---------- 3. „So findest du die Terz“: Dur oder Moll → Terz (Stufe 3) ---------- */

// Bilder: Frage (nur das Symbol) → violett das Symbol und der Grundton in Noten → grün die Terz dazu (Halbtöne auf der
// Klaviatur, Starttaste der Grundton) → grün die Quinte dazu, der ganze Dreiklang → Ergebnis.
export function terzDemo(item) {
  const clef = item.clef, [root, terz] = item.notes, g = gName(root), sym = item.sym, typ = TYP[item.type];
  const h = halbtoene(root, terz);
  const grund = [root], zwei = [root, terz];
  const frames = [
    { step: 0, text: `Welcher Ton ist die Terz von ${sym}?`, body: zeile(clef, schild(sym, null, clef, DEMO_X)) + tasten(item.notes, [], null, true) },
    { step: 1, text: `${sym}: Grundton ${g}, ${item.type === "dur" ? "Dur" : "„m“: Moll"}.`, tones: grund,
      body: zeile(clef, schild(sym, grund, clef, DEMO_X, 0, 1) + akkord(grund, clef, DEMO_X) + ring(root, clef, DEMO_X, 1)) + tasten(item.notes, grund) },
    { step: 2, text: `${g} + ${h} Halbtöne → ${gName(terz)}`, tones: zwei,
      body: zeile(clef, schild(sym, zwei, clef, DEMO_X) + akkord(zwei, clef, DEMO_X) + ring(terz, clef, DEMO_X, 2, zwei)) + tasten(item.notes, zwei, zwei) },
    { step: 2, text: `${sym} = ${namen(item.notes)}`, tones: item.notes, together: true,
      body: zeile(clef, schild(sym, item.notes, clef, DEMO_X) + akkord(item.notes, clef, DEMO_X, 0, 2)) + tasten(item.notes, item.notes) },
    { step: 3, tones: item.notes, together: true,
      result: { title: `${sym}: Terz ${gName(terz)}`, chips: chips(typ, `Terz ${gName(terz)}`), note: `${sym} = ${namen(item.notes)}` },
      body: zeile(clef, schild(sym, item.notes, clef, DEMO_X) + akkord(item.notes, clef, DEMO_X)) + tasten(item.notes, item.notes) },
  ];
  return { steps: SCHRITTE.terz.slice(), frames };
}

/* ---------- Tonleiter mit Stufen (Vorführungen 5 und 7, Lerntafel „Die einfache Kadenz“) ---------- */

// Breite der Zeilen mit Tonleiter oder Kadenz: wie die Kadenz-Zeile (KADENZ_W), damit Tonleiter und Kadenz in einer
// Vorführung gleich groß sind. Abstand der Köpfe höchstens 38 wie stufenReihe („Dreiklänge“), mit 7 Vorzeichen
// enger (vorläufig ohne Messung, PLAN „Umgesetzt AP 4“ [OFFEN] Browser).
export const LEITER_W = KADENZ_W;
export const LEITER_DX = 38;
// Anfang der Reihe hinter der Vorzeichnung (wie dreiklang-demo: Vorzeichnung ab 64 bzw. 67,5, Abstand 12)
export const leiterX0 = (sig) => (sig ? 84 + 12 * Math.abs(sig) : 76);
// Die sieben Töne der Tonleiter von k ab dem Grundton, der in der Lage −2 bis 4 steht (placeLow, wie die Aufgaben)
export function tonleiter(k, clef) {
  const p = placeLow(k.tonic.letter, k.tonic.acc, clef), shift = p.octave - k.tonic.octave;
  return majorScale(k.tonic).map((n) => N(n.letter, n.octave + shift, n.acc));
}
export const leiterXs = (sig) => reiheXs(7, leiterX0(sig), LEITER_DX, LEITER_W - 30);
// Reihe der ganzen Noten (ohne Vorzeichen, die Vorzeichnung gilt), darunter I bis VII; marked: Stufen (1 bis 7), die
// in der Farbe von Schritt 1 stehen (Kopf, Ring, Zahl hervorgehoben)
function leiterBild(k, clef, marked = [], zahlen = true) {
  const sc = tonleiter(k, clef), xs = leiterXs(k.sig), y = nrY(sc, clef);
  let s = sc.map((n, i) => noteSvg(N(n.letter, n.octave, 0), clef, xs[i], marked.includes(i + 1) ? "step1" : "", { value: 1 })).join("");
  if (zahlen) s += sc.map((_, i) => nr(ROMAN[i], xs[i], y, 1, marked.includes(i + 1))).join("");
  s += marked.map((d) => ring(sc[d - 1], clef, xs[d - 1], 1)).join("");
  return s;
}

/* ---------- 5. „So findest du das Symbol einer Stufe“: Grundton der Stufe → Symbol (Stufe 5) ---------- */

// Bilder: Frage (leere Zeile mit Vorzeichnung) → violett die Tonleiter mit I bis VII → violett die Stufe (Kopf, Ring,
// Zahl) → grün der Dreiklang auf der Stufe mit Symbol → Ergebnis. Der Dreiklang steht an der Stelle seiner Stufe.
// Der Dreiklang der Stufe in der Lage des Tonleitertons (Prüfung AP 4, C1, gebaut in AP 5): Grundton = der Ton, den
// Bild 3 in der Tonleiter einkreist, damit der Akkord nicht eine Oktave tiefer erscheint. Das geht nur, solange der
// höchste Kopf unter dem Band der Symbole bleibt (Oberkante des Kopfs, eine halbe Linienbreite über seiner Mitte, nicht
// über der Unterkante der Schrift SYMBOL_INK; das ist bis Lage 10, wie alle Akkorde der App). Sonst bleibt der
// Akkord, wie die Aufgabe ihn setzt (placeLow), eine Oktave tiefer (PLAN „Umgesetzt AP 5“, [OFFEN]).
export const unterSymbol = (notes, clef) => Math.min(...notes.map((n) => yOf(n, clef))) - S / 2 >= SYMBOL_INK.bottom;
export function stufenLage(item, sc = tonleiter(item.k, item.clef)) {
  const ton = sc[item.deg - 1], shift = ton.octave - item.notes[0].octave;
  const oben = item.notes.map((n) => N(n.letter, n.octave + shift, n.acc));
  return unterSymbol(oben, item.clef) ? oben : item.notes;
}
export function stufeDemo(item) {
  const clef = item.clef, k = item.k, sig = k.sig, deg = item.deg, R = ROMAN[deg - 1], g = gName(item.root), sym = item.sym;
  const sc = tonleiter(k, clef), x = leiterXs(sig)[deg - 1], notes = stufenLage(item, sc);
  // Stufe unter dem Akkord in der Höhe der Zahlen unter der Tonleiter (springt nicht). Der Akkord reicht in keiner
  // Aufgabe tiefer als Tonleiter und unterste Linie, auch nicht eine Oktave tiefer gesetzt (alle 720 Aufgaben bei vz 2–7
  // nachgezählt, Prüfung AP 5, C1); er steht in nrY nur zur Absicherung.
  const y = nrY([...sc, ...notes], clef);
  const haupt = HAUPTSTUFEN.includes(deg - 1);
  const dreiklang = (step) => akkord(notes, clef, x, sig, step) + schild(sym, notes, clef, x, sig, step) + nr(R, x, y, step, true);
  const z = (inner) => zeile(clef, inner, sig, LEITER_W);
  const frames = [
    { step: 0, text: `${k.name}, ${R}.\u00a0Stufe: Welches Akkordsymbol?`, body: z("") },
    { step: 1, text: `Die Tonleiter von ${k.name}, vom Grundton ${gName(k.tonic)} an gezählt.`, tones: sc, body: z(leiterBild(k, clef)) },
    { step: 1, text: `${R}.\u00a0Stufe: ${g}.`, tones: [sc[deg - 1]], body: z(leiterBild(k, clef, [deg])) },
    { step: 2, text: `${haupt ? "Hauptstufe → Dur" : "Nebenstufe → Moll"}: ${sym}.`, tones: notes, together: true, body: z(dreiklang(2)) },
    { step: 3, tones: notes, together: true,
      result: { title: `${R}.\u00a0Stufe von ${k.name}: ${sym}`, chips: chips(`${R}.\u00a0Stufe: ${g}`, sym),
        note: `${haupt ? "Hauptstufe: Dur-Dreiklang" : "Nebenstufe: Moll-Dreiklang"}, ${sym} = ${namen(item.notes)}.` },
      body: z(dreiklang(0)) },
  ];
  return { steps: SCHRITTE.stufe.slice(), frames };
}

/* ---------- 7. „So findest du den fehlenden Akkord“ und Lerntafel „Die einfache Kadenz“ ---------- */

// Bilder der Kadenz von k im Schlüssel clef; fehlt (1 = IV, 2 = V; Index in chords) oder null (Lerntafel: keine
// Lücke). Frage → violett die Tonleiter mit I, IV, V → (mit Lücke: violett die fehlende Stufe unter der Lücke) → grün
// die vier Akkorde nacheinander, jeder mit Symbol und eigenem Klang → Ergebnis. Stufen unter den Säulen an KADENZ_X,
// ihre Höhe aus den Köpfen aller vier Akkorde.
function kadenzBilder(k, clef, fehlt) {
  const sig = k.sig, { chords, syms } = kadenzVon(k, clef), sc = tonleiter(k, clef);
  const y = nrY(chords.flat(), clef), roem = KADENZ_STUFEN.map((d) => ROMAN[d - 1]);
  const z = (inner) => zeile(clef, inner, sig, KADENZ_W);
  // Zeile mit den Akkorden 0 bis bis (Symbol dabei), der Akkord bis in Grün; danach leere Takte
  const reihe = (bis, gruen) => chordRowSvg(chords.map((notes, j) => (j <= bis ? { notes, symbol: syms[j] } : null)), clef, { keySig: sig, gap: "" })
    + (gruen >= 0 ? farbe(chordSvg(chords[gruen], clef, KADENZ_X[gruen], { keySig: sig }) + symbolSvg(syms[gruen], KADENZ_X[gruen], { notes: chords[gruen], clef, keySig: sig }), 2) : "");
  const zahlen = (bis, step) => roem.map((r, j) => (j <= bis ? nr(r, KADENZ_X[j], y, step, j === fehlt) : "")).join("");
  const haupt = KADENZ_STUFEN.slice(0, 3);
  const frames = [];
  if (fehlt === null) {
    frames.push({ step: 0, text: `Die einfache Kadenz in ${k.name}: ${KADENZ_FORMEL}.`, body: z(chordRowSvg([null, null, null, null], clef, { keySig: sig, gap: "" })) });
  } else {
    frames.push({ step: 0, text: `Kadenz in ${k.name}: Welcher Akkord fehlt?`,
      body: z(chordRowSvg(chords.map((notes, j) => (j === fehlt ? null : { notes })), clef, { keySig: sig })) });
  }
  frames.push({ step: 1, text: `Die Kadenz ist ${KADENZ_FORMEL}. Hauptstufen von ${k.name}: ${haupt.map((d) => `${ROMAN[d - 1]} ${gName(sc[d - 1])}`).join(", ")}.`,
    tones: haupt.map((d) => sc[d - 1]), body: z(leiterBild(k, clef, haupt)) });
  if (fehlt !== null) {
    const R = roem[fehlt];
    frames.push({ step: 1, text: `Hier fehlt die ${R}.\u00a0Stufe: ${gName(sc[KADENZ_STUFEN[fehlt] - 1])}.`,
      body: z(chordRowSvg(chords.map((notes, j) => (j === fehlt ? null : { notes })), clef, { keySig: sig }) + zahlen(3, 1)) });
  }
  chords.forEach((notes, j) => {
    const d = KADENZ_STUFEN[j], f = FUNKTIONEN[d];
    const text = j === fehlt ? `${roem[j]} (${f}): ${syms[j]} – dieser Akkord fehlte.` : `${roem[j]} (${f}): ${syms[j]}.`;
    frames.push({ step: 2, text, tones: notes, together: true, body: z(reihe(j - 1, j) + zahlen(j, fehlt === null ? 0 : 1)) });
  });
  const kette = syms.join(" – ");
  frames.push({ step: 3, tones: fehlt === null ? chords[0] : chords[fehlt], together: true,
    result: fehlt === null
      ? { title: kette, chips: chips(KADENZ_FORMEL, kette), note: `Die einfache Kadenz in ${k.name}.` }
      : { title: kette, chips: chips(`${roem[fehlt]}.\u00a0Stufe`, syms[fehlt]), note: `${KADENZ_FORMEL} in ${k.name}` },
    body: z(reihe(3, -1) + zahlen(3, 0)) });
  return { steps: SCHRITTE.kadenz.slice(), frames };
}
export const kadenzDemo = (item) => kadenzBilder(item.k, item.clef, item.fehlt);
export const kadenzFolge = (k, clef) => kadenzBilder(k, clef, null);

// Vorführungen der Stufen mit Hilfen (AP 5 setzt sie als level.demo): nur q.item
export const VORFUEHRUNGEN = Object.freeze({
  1: (q) => symbolDemo(q.item),
  3: (q) => terzDemo(q.item),
  5: (q) => stufeDemo(q.item),
  7: (q) => kadenzDemo(q.item),
});

/* ---------- Lerntafeln (Reiter „Kadenz“, Abschnitt 4) ---------- */

// Sechs Dreiklänge I bis VI von C-Dur (Violin ab c', Bass ab C wie stufenReihe in „Dreiklänge“), darüber das Symbol,
// darunter die Stufe; Hauptstufen hervorgehoben. Die VII. Stufe hat in diesem Paket kein Symbol (F5).
export const REIHE_X = (i) => 84 + i * 38;
export function symbolReihe(clef) {
  const tonic = STUFEN_TONIKA[clef];
  const chords = [1, 2, 3, 4, 5, 6].map((d) => degreeTriad(tonic, d));
  const y = nrY(chords.flat(), clef) + 2;
  let inner = "";
  chords.forEach((c, i) => {
    const x = REIHE_X(i), sym = akkordSymbol(c[0], triadTypeOf(c)), haupt = HAUPTSTUFEN.includes(i);
    inner += chordSvg(c, clef, x) + symbolSvg(sym, x, { notes: c, clef });
    inner += `<text class="kd-demo-stufe${haupt ? " kd-demo-an" : ""}" x="${x}" y="${y}" text-anchor="middle">${ROMAN[i]}</text>`;
  });
  return `<div class="kd-tafel-reihe">${staffSvg(clef, inner, { width: STUFEN_W, height: y + 8 })}</div>`;
}

// Symbol der Stufe d (1 bis 6) der Dur-Tonart k
const stufenSymbol = (k, d) => { const t = degreeTriad(k.tonic, d); return akkordSymbol(t[0], triadTypeOf(t)); };
// Tabelle „Tonart · I · II · III · IV · V · VI“ für die Tonarten der Auswahl. Bei 7 Vorzeichen ist die längste Zeile
// „Ces-Dur · Ces · Desm · Esm · Fes · Ges · Asm“. Ob sie bei 320 px in eine Tabelle passt, ist nicht gemessen (kein
// Browser im Urlaubs-Lauf am 16.12.2026): vorläufig die sichere Form mit zwei Tabellen „Hauptstufen I · IV · V“ und
// „Nebenstufen II · III · VI“ (PLAN „Umgesetzt AP 4“, [OFFEN] Browser). Passt eine Tabelle, hier auf false stellen.
export const TAFEL2_GETRENNT = true;
const tab = (vz, stufen, cap) => {
  const head = ["Tonart", ...stufen.map((d) => ROMAN[d - 1])].map((h) => `<th>${h}</th>`).join("");
  const rows = tonarten(vz).map((k) => `<tr><td>${k.name}</td>${stufen.map((d) => `<td class="kd-tafel-sym">${stufenSymbol(k, d)}</td>`).join("")}</tr>`);
  return (cap ? `<p class="kd-tafel-cap">${cap}</p>` : "")
    + `<table class="kd-tafel-tab" data-vz="${vz}"><thead><tr>${head}</tr></thead><tbody>${rows.join("")}</tbody></table>`;
};
const stufenListe = (is) => is.map((i) => i + 1);
export function stufenTafel(vz) {
  if (!TAFEL2_GETRENNT) return `<div class="kd-tafel-wrap">${tab(vz, [1, 2, 3, 4, 5, 6])}</div>`;
  const H = stufenListe(HAUPTSTUFEN), Nb = stufenListe(NEBENSTUFEN);
  return `<div class="kd-tafel-wrap">${tab(vz, H, `Hauptstufen ${H.map((d) => ROMAN[d - 1]).join(" · ")}`)}</div>`
    + `<div class="kd-tafel-wrap">${tab(vz, Nb, `Nebenstufen ${Nb.map((d) => ROMAN[d - 1]).join(" · ")}`)}</div>`;
}
// Tabelle „Tonart · Kadenz“ („D-Dur · D – G – A – D“) für die Tonarten der Auswahl
export function kadenzTafel(vz) {
  const rows = tonarten(vz).map((k) => `<tr><td>${k.name}</td><td class="kd-tafel-sym">${kadenzVon(k, "treble").syms.join(" – ")}</td></tr>`);
  return `<div class="kd-tafel-wrap"><table class="kd-tafel-tab" data-vz="${vz}"><thead><tr><th>Tonart</th><th>Kadenz</th></tr></thead><tbody>${rows.join("")}</tbody></table></div>`;
}
const auswahl = (vz) => `<p class="small muted">Dur-Tonarten bis ${vz} Vorzeichen:</p>`;

// Feste Beispiele je Schlüssel (aus den Vorräten, gesetzt wie die Aufgaben); label nennt nie die Antwort
const finde = (no, clef, pred) => vorrat(no).find((it) => it.clef === clef && pred(it));
export const BEISPIELE = Object.fromEntries(CLEFS.map((clef) => [clef, {
  symbol: [{ item: finde(3, clef, (it) => it.sym === "C"), label: "Beispiel 1" }, { item: finde(3, clef, (it) => it.sym === "Am"), label: "Beispiel 2" }],
  kadenz: [{ k: keyBySig(0), label: "C-Dur" }, { k: keyBySig(-3), label: "Es-Dur" }],
}]));
const MAKE = {
  symbol: (b) => terzDemo(b.item),
  kadenz: (b, clef) => kadenzFolge(b.k, clef),
};

// Texte der Tafeln (Entwurf, PLAN Abschnitt 10): intro über der Tafel, vor über der Vorführung, nach darunter
export const TAFEL_TEXTE = {
  symbol: {
    intro: "Das Akkordsymbol nennt den Grundton und das Tongeschlecht: Der Tonname (C, Fis, Es …) ist der Grundton, ein „m“ heißt Moll. C ist der C-Dur-Dreiklang, Cm der c-Moll-Dreiklang.",
    nach: () => `<p class="small">${B_FUER_H}</p>`,
  },
  stufen: {
    intro: "Auf jeder Stufe der Dur-Tonleiter steht ein Dreiklang. Die Hauptstufen I, IV und V sind Dur: nur der Tonname. Die Nebenstufen II, III und VI sind Moll: Tonname und „m“.",
    vor: (clef, ctx) => { const vz = vzOf(ctx && ctx.state); return symbolReihe(clef) + auswahl(vz) + stufenTafel(vz); },
  },
  kadenz: {
    intro: `Die einfache Kadenz verbindet die drei Hauptstufen: ${KADENZ_FORMEL} (${KADENZ_NAMEN}). Alle drei sind Dur-Dreiklänge.`,
    nach: (clef, ctx) => { const vz = vzOf(ctx && ctx.state); return auswahl(vz) + kadenzTafel(vz); },
  },
};

export function boardHtml(id, clef, ctx) {
  const ex = BEISPIELE[clef][id], t = TAFEL_TEXTE[id];
  const picks = ex && ex.length > 1
    ? `<div class="row demo-pick" role="group" aria-label="Beispiel">${ex.map((b, i) => `<button class="btn${i ? "" : " on"}" data-ex="${i}" aria-pressed="${!i}">${b.label}</button>`).join("")}</div>`
    : "";
  return `<div class="demo-board kd-tafel" data-kd-board="${id}" data-clef="${clef}">`
    + `<p class="small">${t.intro}</p>`
    + (t.vor ? t.vor(clef, ctx) : "")
    + picks
    + (ex ? `<div class="demo" data-demo-root>${demoHtml(MAKE[id](ex[0], clef), 0)}</div>` : "")
    + (t.nach ? t.nach(clef, ctx) : "")
    + `</div>`;
}

// Knöpfe der Tafel verdrahten (wie in „Dreiklänge“); ein zweiter Aufruf setzt die Vorführung neu auf
export const mountBoard = (id, clef) => (container) => {
  const board = container && container.querySelector(`[data-kd-board="${id}"][data-clef="${clef}"]`);
  if (!board) return;
  const root = board.querySelector("[data-demo-root]"), ex = BEISPIELE[clef][id];
  const cur = () => { const b = board.querySelector("[data-ex].on"); return b ? +b.dataset.ex : 0; };
  if (board._kdDemo) board._kdDemo.stop();
  board._kdDemo = mountDemo(root, MAKE[id](ex[cur()], clef));
  const pick = board.querySelector(".demo-pick");
  if (!pick) return;
  pick.onclick = (e) => {
    const btn = e.target.closest("[data-ex]");
    if (!btn) return;
    board._kdDemo.stop();
    board.querySelectorAll("[data-ex]").forEach((x) => { x.classList.toggle("on", x === btn); x.setAttribute("aria-pressed", String(x === btn)); });
    board._kdDemo = mountDemo(root, MAKE[id](ex[+btn.dataset.ex], clef));
  };
};

// Lerntafeln des Reiters „Kadenz“ in fester Reihenfolge, je Schlüssel (AP 5 setzt boards() als pack.learn).
// ctx: { state } (learn.js). Tafel 2 ohne Vorführung (kein mount).
export const TAFELN = [
  ["So liest du ein Akkordsymbol", "symbol"],
  ["Haupt- und Nebenstufen als Akkordsymbol", "stufen"],
  ["Die einfache Kadenz", "kadenz"],
];
export function boards() {
  return CLEFS.flatMap((clef) => TAFELN.map(([title, id]) => (BEISPIELE[clef][id]
    ? { title, clef, render(ctx) { return boardHtml(id, clef, ctx); }, mount: mountBoard(id, clef) }
    : { title, clef, render(ctx) { return boardHtml(id, clef, ctx); } })));
}
