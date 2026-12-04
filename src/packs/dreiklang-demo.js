// Vorführungen und Lerntafeln im Paket „Dreiklänge“ (Welle 13, PLAN Abschnitte 4 und 5). Die Bilder sind rein (in
// node testbar), src/demo.js zeigt sie; Format siehe src/demo.js. Jede Vorführung liest nur den Eintrag des Vorrats
// (q.item) bzw. Tonart und Schlüssel (d7Demo), nie den Spielstand; die Lerntafel „Akkordsymbole“ liest die
// Tonarten-Auswahl über vzOf (klasse.js). Alles, was ein Bild zeigt oder sagt, wird aus music.js bzw. dem Rechenkern
// gerechnet. Markierungen (Klammern, Ringe, Zahlen) tragen die Klasse ihres Schritts (s1 violett, s2 grün; Abschnitt
// „Dreiklänge: Vorführung“ in css/style.css, nur Klassen mit dk-demo-). Alle Bilder einer Vorführung haben dieselbe
// Notenzeile (Breite W, Höhe DEMO_H), damit beim Blättern nichts springt.
// Die Lerntafeln „Dreiklangstypen“ und „Quintenzirkel“ unverändert aus dem früheren src/packs/akkorde.js.
// Notensatz: Akkorde setzt chordSvg aus src/chord.js (seit Schritt 6 mit Köpfen im Sekundabstand nebeneinander);
// Markierungen an einem Kopf des Dominantseptakkords in einer Umkehrung nehmen sein x über kopfX.
import { N, dia, midi, pc, gName, helm, staffPos, TRIAD_TYPES, triad, triadName, relativeMinorOf, ROMAN, INVERSIONS, INTERVAL_NAMES, majorScale, degreeTriad, fromDia, fifthDown } from "../music.js";
import { staffSvg, noteSvg, pianoSvg, BOTTOM, S } from "../staff.js";
import { chordSvg, placeLow, headSides, SECOND_SHIFT } from "../chord.js";
import { showHtml } from "../sprueche.js";
import { demoHtml, mountDemo } from "../demo.js";
import { vzOf } from "../klasse.js";
import {
  SCHRITTE, TYPE_NAMES, INVERSION_LABELS, D7_LABELS, D7_STELLUNGEN, triadLabel, keyBySig, sigLabel, terzenText,
  ueberBass, schichtung, stellung, d7, symbol, tonartVon, tonarten, vorrat, CLEFS,
} from "./dreiklang-kern.js";
import { stufenTabelle, d7StellungTabelle } from "./dreiklang-hilfen.js";

const r2 = (v) => Math.round(v * 100) / 100;
export const DEMO_X = 170;
// Höhe der Notenzeile in allen Bildern (Platz für Stufenzahlen und Beschriftungen unter der Zeile)
export const DEMO_H = 128;
const yOf = (n, clef) => BOTTOM - staffPos(n, clef) * (S / 2);
const namen = (notes) => notes.map(gName).join(" – ");
const staffBox = (svg) => `<div class="demo-staff">${svg}</div>`;
const zeile = (clef, inner, sig = 0) => staffBox(staffSvg(clef, inner, { height: DEMO_H, ...(sig ? { keySig: sig } : {}) }));
// Akkord als Säule (chordSvg); step: Färbung des ganzen Akkords in der Farbe des Schritts (über --ink)
const akkord = (notes, clef, x = DEMO_X, sig = 0, step = 0) => {
  const c = chordSvg(notes, clef, x, { keySig: sig });
  return step ? `<g class="dk-demo-s${step}">${c}</g>` : c;
};
// Töne so verschieben, dass der tiefste in der Lage −2 bis 4 liegt (wie die Aufgaben, placeLow)
function tief(notes) {
  const low = notes.reduce((a, b) => (dia(b) < dia(a) ? b : a));
  return (clef) => {
    const p = placeLow(low.letter, low.acc, clef), shift = p.octave - low.octave;
    return notes.map((n) => N(n.letter, n.octave + shift, n.acc));
  };
}
const halbtoene = (a, b) => pc(midi(b) - midi(a));
const terzWort = (h) => (h === 4 ? "große Terz" : "kleine Terz");

/* ---------- Bausteine der Bilder ---------- */

// Ring um einen Notenkopf (ganze Note) in der Farbe des Schritts
const ring = (n, clef, x, step) => `<ellipse class="dk-demo-ring dk-demo-t${step}" cx="${x}" cy="${yOf(n, clef)}" rx="14" ry="10"/>`;
// Senkrechte Klammer rechts neben dem Akkord von a bis b (offen zum Akkord); die Enden 2 eingerückt, damit zwei
// Klammern, die sich einen Ton teilen, getrennt bleiben
export const KLAMMER_X = 186;
function klammer(a, b, clef, step, x = KLAMMER_X) {
  const ya = yOf(a, clef), yb = yOf(b, clef), y0 = Math.max(ya, yb) - 2, y1 = Math.min(ya, yb) + 2;
  return `<path class="dk-demo-klammer dk-demo-t${step}" d="M${x - 5} ${y0}H${x}V${y1}H${x - 5}"/>`;
}
// Beschriftung rechts neben einer Klammer; y: Grundlinie
const beschrift = (text, x, y, step) => `<text class="dk-demo-label dk-demo-t${step}" x="${x}" y="${r2(y)}">${text}</text>`;
// Zahl bzw. Stufe unter einem Kopf der Reihe (Grundlinie unter dem tiefsten Punkt der Reihe)
const nrUnter = (text, x, y, step, on = false) => `<text class="dk-demo-nr dk-demo-t${step}${on ? " dk-demo-an" : ""}" x="${x}" y="${y}" text-anchor="middle">${text}</text>`;
// Grundlinie der Zahlen unter einer Reihe: unter der untersten Linie bzw. dem tiefsten Kopf
const nrY = (notes, clef) => Math.round(Math.max(BOTTOM, ...notes.map((n) => yOf(n, clef))) + 22);
// Kurze Beschriftung unter einer Säule („Akkord“, „in Terzen“)
const unterschrift = (text, x, step) => `<text class="dk-demo-cap${step ? " dk-demo-t" + step : ""}" x="${x}" y="${DEMO_H - 6}" text-anchor="middle">${text}</text>`;
// Reihe ganzer Noten nebeneinander (Tonleiter, Zählen), ohne Vorzeichen, wenn eine Vorzeichnung gilt
function reihe(notes, clef, xs, sig, cls = () => "") {
  return notes.map((n, i) => noteSvg(sig ? N(n.letter, n.octave, 0) : n, clef, xs[i], cls(i), { value: 1 })).join("");
}
// x der Köpfe einer Reihe: Abstand höchstens dx, die Reihe beginnt hinter der Vorzeichnung (x0)
export function reiheXs(count, x0, dx = 38, x1 = 286) {
  const d = count > 1 ? Math.min(dx, (x1 - x0) / (count - 1)) : 0;
  return Array.from({ length: count }, (_, i) => r2(x0 + i * d));
}
// Anfang einer Reihe hinter der Vorzeichnung (staff.js: Vorzeichnung ab 64 bzw. 67,5, Abstand 12)
const reiheX0 = (sig) => (sig ? 84 + 12 * Math.abs(sig) : 76);

// Klaviatur zum Anschauen: die Töne des Akkords markiert, beim Zählen die Halbtöne von a bis b (Starttaste a, sie
// zählt nicht mit; COUNT_RULE in demo.js) in der Farbe von Schritt 1 (dk-demo-k1); dim: blass (Frage)
function tasten(notes, count, dim = false) {
  const ms = notes.map(midi), lo = Math.min(...ms), hi = Math.max(...ms), from = 12 * Math.floor(lo / 12);
  const octaves = hi <= from + 12 ? 1 : 2;
  const counts = count ? Array.from({ length: halbtoene(count[0], count[1]) }, (_, t) => [midi(count[0]) + t + 1, t + 1]) : [];
  return `<div class="demo-keys dk-demo-k1${dim ? " dim" : ""}">${pianoSvg({ from, octaves, marks: ms, counts, interactive: false, start: count ? midi(count[0]) : null, fit: [lo, hi] })}</div>`;
}
const chips = (a, b) => [{ step: 1, text: a }, { step: 2, text: b }];

/* ---------- 1. „So erkennst du den Dreiklang“: Terzen → Name (Stufen 1, 3) ---------- */

// Bilder: Frage → violett die untere Terz (Klammer, Halbtöne auf der Klaviatur) → violett die obere Terz → grün der
// Name → Ergebnis. 5 Bilder (PLAN: 4; das Bild „Name“ in Grün zeigt den zweiten Schritt, sonst stünde die Marke
// „2 · Name“ nie auf „an“ – wie in den anderen Paketen). Töne: je Terz ihre zwei Töne nacheinander, im Ergebnis der
// Dreiklang zusammen.
export function terzenDemo(item) {
  const [a, b, c] = item.notes, clef = item.clef, t = terzenText(item.notes), name = TYPE_NAMES[item.type];
  const h1 = halbtoene(a, b), h2 = halbtoene(b, c);
  const lx = KLAMMER_X + 6;
  // untere Beschriftung etwas unter, obere etwas über der Mitte ihrer Klammer (sie liegen eine Terz auseinander)
  const unten = (step) => klammer(a, b, clef, step) + beschrift(`${terzWort(h1)} (${h1})`, lx, (yOf(a, clef) + yOf(b, clef)) / 2 + 10, step);
  const oben = (step) => klammer(b, c, clef, step) + beschrift(`${terzWort(h2)} (${h2})`, lx, (yOf(b, clef) + yOf(c, clef)) / 2 - 2, step);
  const chord = akkord(item.notes, clef);
  const frames = [
    { step: 0, text: "Welche Terzen liegen übereinander? Lies von unten.", tones: item.notes, together: true,
      body: zeile(clef, chord) + tasten(item.notes, null, true) },
    { step: 1, text: `Unten ${gName(a)} – ${gName(b)}: ${h1} Halbtöne, eine ${terzWort(h1)}.`, tones: [a, b],
      body: zeile(clef, chord + unten(1)) + tasten(item.notes, [a, b]) },
    { step: 1, text: `Oben ${gName(b)} – ${gName(c)}: ${h2} Halbtöne, eine ${terzWort(h2)}.`, tones: [b, c],
      body: zeile(clef, chord + unten(1) + oben(1)) + tasten(item.notes, [b, c]) },
    { step: 2, text: `${t.charAt(0).toUpperCase() + t.slice(1)}: ${name}.`,
      body: zeile(clef, akkord(item.notes, clef, DEMO_X, 0, 2) + unten(1) + oben(1)) + tasten(item.notes, null) },
    { step: 3, tones: item.notes, together: true,
      result: { title: `${name} (${triadLabel(item.root, item.type)})`, chips: chips(t, name) },
      body: zeile(clef, chord + unten(1) + oben(1)) + tasten(item.notes, null) },
  ];
  return { steps: SCHRITTE.terzen.slice(), frames };
}

/* ---------- 2. „So erkennst du die Stellung“: Intervalle → Stellung (Stufe 5) ---------- */

// Bilder: Frage → violett tiefster–mittlerer Ton (Klammer mit Intervall) → violett tiefster–höchster Ton → grün die
// Stellung (der Akkord grün) → Ergebnis. 5 Bilder (PLAN: 4; Grund wie bei terzenDemo).
export function stellungDemo(item) {
  const clef = item.clef, [lo, mid, hi] = item.notes.slice().sort((x, y) => dia(x) - dia(y));
  const [n1, n2] = ueberBass(item.notes), i1 = INTERVAL_NAMES[n1 - 1], i2 = INTERVAL_NAMES[n2 - 1];
  const iv = `${i1} und ${i2}`, st = INVERSIONS[item.inv];
  const lx = KLAMMER_X + 18;
  const innen = klammer(lo, mid, clef, 1) + beschrift(i1, lx, (yOf(lo, clef) + yOf(mid, clef)) / 2 + 4, 1);
  const aussen = klammer(lo, hi, clef, 1, KLAMMER_X + 12) + beschrift(i2, lx, yOf(hi, clef) + 4, 1);
  const chord = akkord(item.notes, clef);
  const frames = [
    { step: 0, text: "Welche Intervalle liegen über dem tiefsten Ton?", tones: item.notes, together: true, body: zeile(clef, chord) },
    { step: 1, text: `Vom tiefsten Ton ${gName(lo)} zu ${gName(mid)}: ${n1} Stufen, eine ${i1}.`, tones: [lo, mid], body: zeile(clef, chord + innen) },
    { step: 1, text: `Von ${gName(lo)} zu ${gName(hi)}: ${n2} Stufen, eine ${i2}.`, tones: [lo, hi], body: zeile(clef, chord + innen + aussen) },
    { step: 2, text: `${iv}: ${INVERSION_LABELS[item.inv]}.`, body: zeile(clef, akkord(item.notes, clef, DEMO_X, 0, 2) + innen + aussen) },
    { step: 3, tones: item.notes, together: true,
      result: { title: INVERSION_LABELS[item.inv], chips: chips(iv, st), note: `Unten liegt ${gName(lo)}, ${["der Grundton", "die Terz", "die Quinte"][item.inv]} des ${triadLabel(item.root, item.type)}s.` },
      body: zeile(clef, chord + innen + aussen) },
  ];
  return { steps: SCHRITTE.stellung.slice(), frames };
}

/* ---------- 3. und 7. Terzen schichten → Grundton bzw. Stellung (Stufen 7, 15) ---------- */

// Akkord links (AKKORD_X), daneben die Schichtung (SCHICHT_X), so gesetzt, dass ihr tiefster Ton in der Lage −2 bis 4
// liegt. Der Satz nennt die Töne, die dafür eine Oktave wandern.
export const AKKORD_X = 140, SCHICHT_X = 250;
export function geschichtet(item) {
  return tief(schichtung(item.notes))(item.clef);
}
// „Das C rückt eine Oktave nach unten – …“ / „C und E rücken eine Oktave nach unten, das H nach oben – …“; null, wenn kein
// Ton wandert (Grundstellung). Vergleich Ton für Ton mit derselben Schreibweise.
const liste = (xs) => (xs.length === 1 ? xs[0] : `${xs.slice(0, -1).join(", ")} und ${xs[xs.length - 1]}`);
export function wanderSatz(notes, stack) {
  const runter = [], rauf = [];
  for (const s of stack) {
    const n = notes.find((x) => x.letter === s.letter && x.acc === s.acc);
    if (n.octave > s.octave) runter.push(gName(s)); else if (n.octave < s.octave) rauf.push(gName(s));
  }
  if (!runter.length && !rauf.length) return null;
  const teil = (xs, wohin, erst) => (xs.length === 1 ? `${erst ? "Das" : "das"} ${xs[0]} ${erst ? "rückt eine Oktave " : ""}nach ${wohin}` : `${liste(xs)} ${erst ? "rücken eine Oktave " : ""}nach ${wohin}`);
  const parts = [];
  if (runter.length) parts.push(teil(runter, "unten", true));
  if (rauf.length) parts.push(teil(rauf, "oben", !runter.length));
  return `${parts.join(", ")} – jetzt stehen nur Terzen übereinander.`;
}

const schichtSatz = (notes, stack) => { const w = wanderSatz(notes, stack); return w ? `${w} In Terzen: ${namen(stack)}.` : `Die Töne stehen schon in Terzen: ${namen(stack)}.`; };

// 3. „So findest du den Grundton“ (Stufe 7). Bilder: Frage → violett die Schichtung neben dem Akkord → grün der unterste
// Ton der Schichtung → Ergebnis. Töne: Akkord, Schichtung (nacheinander), Grundton, im Ergebnis der Akkord zusammen.
export function grundtonDemo(item) {
  const clef = item.clef, stack = geschichtet(item), s = namen(stack), g = gName(stack[0]);
  const chord = akkord(item.notes, clef, AKKORD_X);
  const zwei = chord + akkord(stack, clef, SCHICHT_X, 0, 1) + unterschrift("Akkord", AKKORD_X) + unterschrift("in Terzen", SCHICHT_X, 1);
  const frames = [
    { step: 0, text: "Wie stehen die Töne in Terzen übereinander?", tones: item.notes, together: true, body: zeile(clef, chord) },
    { step: 1, text: schichtSatz(item.notes, stack), tones: stack, body: zeile(clef, zwei) },
    { step: 2, text: `Der unterste Ton der Schichtung ist der Grundton: ${g}.`, tones: [stack[0]], body: zeile(clef, zwei + ring(stack[0], clef, SCHICHT_X, 2)) },
    { step: 3, tones: item.notes, together: true,
      result: { title: `Grundton ${g} (${triadLabel(item.root, item.type)})`, chips: chips(s, g), note: item.inv ? `Das war ein ${INVERSIONS[item.inv]} von ${triadName(item.root, item.type)}.` : `Das war ein ${triadLabel(item.root, item.type)} in Grundstellung.` },
      body: zeile(clef, zwei + ring(stack[0], clef, SCHICHT_X, 2)) },
  ];
  return { steps: SCHRITTE.grundton.slice(), frames };
}

// 7. „So erkennst du die Umkehrung“ (Stufe 15): wie 3 mit vier Tönen; grün der tiefste Ton im Akkord und derselbe Ton in
// der Schichtung, dazu sein Platz in der Schichtung (Grundton, Terz, Quinte, Septime)
const PLATZ = ["der Grundton", "die Terz", "die Quinte", "die Septime"];
// x des Kopfs von Ton n in der Säule an x: Köpfe im Sekundabstand stehen neben der Säule (chord.js, headSides) – der
// Ring um den tiefsten Ton muss mitrücken, sonst umrahmt er im Sekundakkord den Ton darüber (Prüfung Schritte 3 bis 6)
export function kopfX(notes, clef, n, x) {
  const sides = headSides(notes.map((t) => staffPos(t, clef)));
  return r2(x + sides[notes.indexOf(n)] * SECOND_SHIFT);
}
export function d7StellungDemo(item) {
  const clef = item.clef, stack = geschichtet(item), s = namen(stack), st = stellung(item.notes);
  const low = item.notes.slice().sort((x, y) => dia(x) - dia(y))[0], sym = symbol(item.root);
  const chord = akkord(item.notes, clef, AKKORD_X);
  const zwei = chord + akkord(stack, clef, SCHICHT_X, 0, 1) + unterschrift("Akkord", AKKORD_X) + unterschrift("in Terzen", SCHICHT_X, 1);
  const marks = ring(low, clef, kopfX(item.notes, clef, low, AKKORD_X), 2) + ring(stack[st], clef, SCHICHT_X, 2);
  const frames = [
    { step: 0, text: "Wie stehen die Töne in Terzen übereinander?", tones: item.notes, together: true, body: zeile(clef, chord) },
    { step: 1, text: schichtSatz(item.notes, stack), tones: stack, body: zeile(clef, zwei) },
    { step: 2, text: `Im Akkord liegt ${gName(low)} unten, ${PLATZ[st]}: ${D7_STELLUNGEN[st]}.`, tones: [low], body: zeile(clef, zwei + marks) },
    { step: 3, tones: item.notes, together: true,
      result: { title: `${D7_LABELS[st]} von ${sym}`, chips: chips(s, D7_STELLUNGEN[st]) },
      body: zeile(clef, zwei + marks) },
  ];
  return { steps: SCHRITTE.d7stellung.slice(), frames };
}

/* ---------- 4. „So bestimmst du die Stufe“: Stufe → Dreiklang (Stufe 9) ---------- */

// Tonleiter der Tonart k ab dem Grundton (tief gesetzt) bis zur Stufe deg
export function tonleiterBis(k, deg, clef) {
  const sc = majorScale(k.tonic), p = placeLow(k.tonic.letter, k.tonic.acc, clef), shift = p.octave - k.tonic.octave;
  return sc.slice(0, deg).map((n) => N(n.letter, n.octave + shift, n.acc));
}
// Bilder: Frage → violett die Tonleiter bis zum Grundton des Dreiklangs mit den Stufenzahlen → grün der Dreiklang mit
// seinen Terzen → Ergebnis. Mit der Vorzeichnung der Tonart wie in der Aufgabe.
export function stufenDemo(item) {
  const clef = item.clef, k = item.k, sig = k.sig, st = `${ROMAN[item.deg - 1]}. Stufe`, name = TYPE_NAMES[item.type];
  const sc = tonleiterBis(k, item.deg, clef), xs = reiheXs(sc.length, reiheX0(sig), 30);
  const y = nrY(sc, clef), last = sc.length - 1;
  const leiter = reihe(sc, clef, xs, sig, (i) => (i === last ? "step1" : ""))
    + sc.map((_, i) => nrUnter(ROMAN[i], xs[i], y, 1, i === last)).join("") + ring(sc[last], clef, xs[last], 1);
  const [a, b, c] = item.notes, h1 = halbtoene(a, b), h2 = halbtoene(b, c), lx = KLAMMER_X + 6;
  const terzenBild = akkord(item.notes, clef, DEMO_X, sig, 2) + klammer(a, b, clef, 2) + klammer(b, c, clef, 2)
    + beschrift(String(h1), lx, (yOf(a, clef) + yOf(b, clef)) / 2 + 4, 2) + beschrift(String(h2), lx, (yOf(b, clef) + yOf(c, clef)) / 2 + 4, 2);
  const frames = [
    { step: 0, text: `Auf welcher Stufe von ${k.name} steht der Dreiklang?`, tones: item.notes, together: true, body: zeile(clef, akkord(item.notes, clef, DEMO_X, sig), sig) },
    { step: 1, text: `Vom Grundton ${gName(k.tonic)} gezählt: ${gName(item.root)} ist die ${st} von ${k.name}.`, tones: sc, body: zeile(clef, leiter, sig) },
    { step: 2, text: `${st}: ${terzenText(item.notes)} (${h1} und ${h2} Halbtöne), ein ${triadLabel(item.root, item.type)}.`, tones: item.notes, body: zeile(clef, terzenBild, sig) },
    { step: 3, tones: item.notes, together: true,
      result: { title: `${st}: ${triadLabel(item.root, item.type)}`, chips: chips(st, name) }, body: zeile(clef, terzenBild, sig) },
  ];
  return { steps: SCHRITTE.stufe.slice(), frames };
}

/* ---------- 5. „So baust du einen Dominantseptakkord“: Grundton → Terzen (Stufe 11) ---------- */

// Die vier Töne des Dominantseptakkords von k, tief gesetzt wie in den Aufgaben
export const d7Gesetzt = (k, clef) => tief(d7(k))(clef);
// Bilder (6, Vorgabe Sandra: Terz für Terz): Frage → violett die Tonleiter I bis V, die V. Stufe umrahmt → grün große
// Terz → grün kleine Terz (der Dur-Dreiklang) → grün kleine Terz (die Septime) → Ergebnis. Töne: je Bild der neue Ton,
// im Ergebnis der ganze Akkord zusammen.
export function d7Demo(k, clef) {
  const t = d7Gesetzt(k, clef), names = namen(t), root = gName(t[0]), sym = symbol(t[0]);
  const sc = tonleiterBis(k, 5, clef), xs = reiheXs(5, reiheX0(0)), y = nrY(sc, clef);
  const leiter = reihe(sc, clef, xs, 0, (i) => (i === 4 ? "step1" : ""))
    + sc.map((_, i) => nrUnter(ROMAN[i], xs[i], y, 1, i === 4)).join("") + ring(sc[4], clef, xs[4], 1);
  const lx = KLAMMER_X + 6;
  // Akkord bis zum Ton i (1 bis 3) mit den Klammern der Terzen und ihren Halbtönen
  const bis = (i) => {
    let s = akkord(t.slice(0, i + 1), clef, DEMO_X, 0, 2);
    for (let j = 1; j <= i; j++) {
      s += klammer(t[j - 1], t[j], clef, 2) + beschrift(String(halbtoene(t[j - 1], t[j])), lx, (yOf(t[j - 1], clef) + yOf(t[j], clef)) / 2 + 4, 2);
    }
    return zeile(clef, s);
  };
  const satz = (i, zusatz) => { const h = halbtoene(t[i - 1], t[i]); return `${gName(t[i - 1])} – ${gName(t[i])}: ${h} Halbtöne, eine ${terzWort(h)}${zusatz}.`; };
  const frames = [
    { step: 0, text: `Dominantseptakkord von ${k.name}`, body: zeile(clef, "") },
    { step: 1, text: `Die V. Stufe von ${k.name} ist ${root}.`, tones: [sc[4]], body: zeile(clef, leiter) },
    { step: 2, text: satz(1, ""), tones: [t[1]], body: bis(1) },
    { step: 2, text: satz(2, ` – der Dur-Dreiklang ${namen(t.slice(0, 3))}`), tones: [t[2]], body: bis(2) },
    { step: 2, text: satz(3, " – die Septime"), tones: [t[3]], body: bis(3) },
    { step: 3, tones: t, together: true,
      result: { title: `${sym} (${names})`, chips: chips(`V. Stufe ${root}`, terzenText(t)) },
      body: zeile(clef, akkord(t, clef)) },
  ];
  return { steps: SCHRITTE.bauen.slice(), frames };
}

/* ---------- 6. „So liest du ein Akkordsymbol“: Akkordsymbol → Tonart (Stufe 13) ---------- */

// Bilder: Frage → violett der unterste Ton umrahmt, daneben das Symbol → grün eine reine Quinte abwärts: erst fünf
// Stufen (der Grundton zählt mit; Zwischenstufen als Stammtöne wie in „So bestimmst du ein Intervall“), dann
// 7 Halbtöne auf der Klaviatur (sie geben das Vorzeichen) → Ergebnis. Nie die Tonleiter der gesuchten Tonart (die soll
// man erst finden; Prüfung Welle 13, Lehrkraft B1).
export function quinteAbwaerts(item) {
  const root = item.root, clef = item.clef, ziel0 = fifthDown(root);
  // Ziel fünf Stufen unter dem Grundton; liegt es unter der Lage −2, alles eine Oktave höher
  const shift = staffPos(N(ziel0.letter, ziel0.octave), clef) < -2 ? 1 : 0;
  const oben = N(root.letter, root.octave + shift, root.acc), ziel = N(ziel0.letter, ziel0.octave + shift, ziel0.acc);
  const stufen = [oben, ...[1, 2, 3, 4].map((k) => fromDia(dia(oben) - k))];
  return { oben, ziel, stufen };
}
// Klaviatur beim Abwärtszählen: Start auf dem oberen Ton (zählt nicht), 1 … h Halbtöne darunter (Farbe Schritt 2)
function tastenAbwaerts(hi, lo) {
  const from = 12 * Math.floor(midi(lo) / 12), octaves = midi(hi) <= from + 12 ? 1 : 2;
  const counts = Array.from({ length: midi(hi) - midi(lo) }, (_, t) => [midi(hi) - t - 1, t + 1]);
  return `<div class="demo-keys">${pianoSvg({ from, octaves, marks: [midi(lo), midi(hi)], counts, interactive: false, start: midi(hi), fit: [midi(lo), midi(hi)] })}</div>`;
}
export function symbolDemo(item) {
  const clef = item.clef, sym = symbol(item.root), t = tonartVon(item.root), g = gName(item.root);
  const chord = akkord(item.notes, clef), low = item.notes[0];
  const top = Math.min(...item.notes.map((n) => yOf(n, clef)));
  const schild = `<text class="dk-demo-symbol dk-demo-t1" x="${KLAMMER_X + 4}" y="${r2(top + 6)}">${sym}</text>`;
  const { oben, ziel, stufen } = quinteAbwaerts(item), stamm = stufen[4];
  const xs = reiheXs(5, 84, 44), y = nrY([...stufen, ziel], clef);
  const zahlen = (alle) => stufen.map((_, i) => (alle || i === 0 || i === 4 ? nrUnter(String(i + 1), xs[i], y, 2, i === 4) : "")).join("");
  const zaehl = reihe(stufen, clef, xs, 0, (i) => (i ? "step2" : "")) + zahlen(true);
  const quinte = reihe([oben, ziel], clef, [xs[0], xs[4]], 0, (i) => (i ? "step2" : "")) + zahlen(false) + ring(ziel, clef, xs[4], 2);
  const anders = ziel.acc !== stamm.acc ? ` (nicht ${gName(stamm)})` : "";
  const frames = [
    { step: 0, text: "Welches Akkordsymbol hat dieser Dominantseptakkord?", tones: item.notes, together: true, body: zeile(clef, chord) },
    { step: 1, text: `Der unterste Ton ist der Grundton ${g}, dazu die Septime (7): ${sym}.`, tones: [low], body: zeile(clef, chord + ring(low, clef, DEMO_X, 1) + schild) },
    { step: 2, text: `Eine reine Quinte abwärts. Erst die Stufen: Von ${g} fünf Stufen abwärts, ${g} zählt mit: ${namen(stufen)}.`, tones: stufen, body: zeile(clef, zaehl) },
    { step: 2, text: `Dann die Halbtöne: Eine reine Quinte hat 7. Von ${g} 7 Halbtöne abwärts: ${gName(ziel)}${anders}. ${g} ist die V. Stufe von ${t.name}.`,
      tones: [oben, ziel], body: zeile(clef, quinte) + tastenAbwaerts(oben, ziel) },
    { step: 3, tones: item.notes, together: true,
      result: { title: `${sym} → ${t.name}`, chips: chips(sym, t.name) }, body: zeile(clef, chord + schild) },
  ];
  return { steps: SCHRITTE.symbol.slice(), frames };
}

/* ---------- Lerntafeln ---------- */

// Die vier Typen auf c' (Violin) bzw. c (Bass) nebeneinander, darunter Name und Halbtöne
const TYPES_W = 352;
function typesSvg(clef) {
  const root = clef === "treble" ? N("C", 4) : N("C", 3);
  const types = ["dur", "moll", "vermindert", "uebermaessig"];
  let inner = "";
  // Abstand 72 und Breite TYPES_W (statt 58 und 320): Platz für die größere Beschriftung (board-label), bei
  // 320 px Bildschirmbreite mindestens etwa 9 px hoch (Welle 10, B13)
  types.forEach((t, i) => {
    const x = 96 + i * 72, notes = triad(root, t), [a, b] = TRIAD_TYPES[t].steps;
    inner += chordSvg(notes, clef, x);
    inner += `<text class="note-label board-label" x="${x}" y="${BOTTOM + 32}" text-anchor="middle">${TRIAD_TYPES[t].name}</text>`;
    inner += `<text class="note-label board-label" x="${x}" y="${BOTTOM + 47}" text-anchor="middle" style="fill:var(--muted)">${a} + ${b}</text>`;
    inner += `<text class="note-label board-label" x="${x}" y="${BOTTOM + 62}" text-anchor="middle" style="fill:var(--muted)">${notes.map(helm).join("-")}</text>`;
  });
  return staffSvg(clef, inner, { height: BOTTOM + 72, width: TYPES_W });
}

const WRAP = "grid-column:1/-1;display:block;border:0;padding:0";
const typesHtml = (clef) => `<div style="${WRAP}"><p class="eyebrow" style="margin:6px 0 2px">Halbtöne Grundton–Terz + Terz–Quinte</p>`
  + `<span style="display:block;width:100%">${typesSvg(clef)}</span></div>`;

// Quintenzirkel als Ring aus Text: außen Dur, innen die parallelen Molltonarten, ganz innen die Vorzeichen.
// Unten stehen die enharmonisch gleichen Tonarten nebeneinander (H/Ces, Fis/Ges, Cis/Des).
export function circleRing() {
  // Position i (0 = oben, im Uhrzeigersinn): Kreuz-Tonart mit i ♯ (bis 7), ♭-Tonart mit 12 − i ♭ (bis 7)
  return Array.from({ length: 12 }, (_, i) => {
    const list = [i <= 7 ? keyBySig(i) : null, i >= 5 ? keyBySig(i - 12) : null].filter(Boolean);
    return {
      major: list.map((k) => gName(k.tonic)).join("/"),
      minor: list.map((k) => gName(relativeMinorOf(k.tonic).tonic).toLowerCase()).join("/"),
      sig: list.map((k) => (k.sig ? sigLabel(k.sig).replace(" ", "") : "0")).join("/"),
    };
  });
}

function circleSvg() {
  const c = 160, ring = circleRing();
  let s = `<svg viewBox="0 0 320 320" role="img" aria-label="Quintenzirkel" style="width:100%;max-width:360px;display:block;margin:0 auto">`;
  s += `<circle cx="${c}" cy="${c}" r="148" style="fill:none;stroke:var(--line)"/><circle cx="${c}" cy="${c}" r="108" style="fill:none;stroke:var(--line)"/><circle cx="${c}" cy="${c}" r="76" style="fill:none;stroke:var(--line)"/>`;
  ring.forEach((e, i) => {
    const a = (i * 30 - 90) * Math.PI / 180, at = (r) => `x="${r2(c + r * Math.cos(a))}" y="${r2(c + r * Math.sin(a))}"`;
    s += `<text ${at(128)} text-anchor="middle" dominant-baseline="central" style="fill:var(--fg);font-family:var(--display);font-weight:700;font-size:${e.major.length > 4 ? 14 : 18}px">${e.major}</text>`;
    s += `<text ${at(92)} text-anchor="middle" dominant-baseline="central" style="fill:var(--accent);font-family:var(--display);font-weight:600;font-size:${e.minor.length > 4 ? 12 : 14}px">${e.minor}</text>`;
    // Vorzeichen: zwei Angaben („5♯/7♭“) untereinander statt kleiner nebeneinander (lesbar bei 320 px, B13)
    const sig = e.sig.split("/"), sy = r2(c + 60 * Math.sin(a)), sx = r2(c + 60 * Math.cos(a));
    s += `<text x="${sx}" y="${sy}" text-anchor="middle" dominant-baseline="central" style="fill:var(--muted);font-family:var(--body);font-weight:700;font-size:12px">`
      + (sig.length > 1 ? sig.map((t, k) => `<tspan x="${sx}" dy="${k ? 13 : -6.5}">${t}${k ? "" : "/"}</tspan>`).join("") : e.sig) + "</text>";
  });
  return s + "</svg>";
}

// state (optional): Spielstand für die gewählten Tonarten-Merksprüche (sprueche.js; gewählt wird in der
// Tafel „Quintenzirkel“ der Tonleitern). Im Ring gelesen: ab G im Uhrzeigersinn die ♯-Tonarten, ab F gegen
// den Uhrzeigersinn die ♭-Tonarten.
export const circleHtml = (state) => `<div style="${WRAP}"><p class="eyebrow" style="margin:6px 0 2px">Im Uhrzeigersinn eine Quinte höher: ein ♯ mehr bzw. ein ♭ weniger</p>${circleSvg()}`
  + `<p class="small muted" style="margin:4px 0 0;text-align:center">Außen Dur, <span style="color:var(--accent)">innen die parallele Molltonart</span> (kleine Terz tiefer), in der Mitte die Vorzeichen.</p>`
  + `<p class="small" style="margin:6px 0 0">Ab G im Uhrzeigersinn: <b>G D A E H Fis</b> – „${showHtml(state, "kreuz-tonarten")}“. Ab F gegen den Uhrzeigersinn: <b>F B Es As Des Ges</b> – „${showHtml(state, "be-tonarten")}“.</p></div>`;

/* ---------- Lerntafeln mit Vorführung (data-dk-board, PLAN Abschnitt 5) ---------- */

// Feste Beispiele je Schlüssel (PLAN Abschnitt 4; der Test rechnet jede Zeile mit music.js nach), aus den Vorräten
// genommen, damit sie gesetzt sind wie die Aufgaben. label: Knopf der Tafel – er nennt nie die Antwort.
const finde = (no, clef, pred) => vorrat(no).find((it) => it.clef === clef && pred(it));
const dreiklangVon = (no, clef, root, type, inv) => finde(no, clef, (it) => gName(it.root) === root && it.type === type && it.inv === inv);
const d7Von = (no, clef, sig, inv) => finde(no, clef, (it) => it.k.sig === sig && it.inv === inv);
export const BEISPIELE = Object.fromEntries(CLEFS.map((clef) => [clef, {
  terzen: [{ item: dreiklangVon(1, clef, "C", "dur", 0), label: "Beispiel 1" }, { item: dreiklangVon(1, clef, "A", "moll", 0), label: "Beispiel 2" }],
  stellung: [{ item: dreiklangVon(5, clef, "C", "dur", 1), label: "Beispiel 1" }, { item: dreiklangVon(5, clef, "C", "dur", 2), label: "Beispiel 2" }],
  grundton: [{ item: dreiklangVon(7, clef, "C", "dur", 1), label: "Beispiel 1" }, { item: dreiklangVon(7, clef, "C", "dur", 2), label: "Beispiel 2" }],
  stufen: [{ item: finde(9, clef, (it) => it.k.sig === 0 && it.deg === 5), label: "V. Stufe" }],
  d7: [{ k: keyBySig(0), label: "C-Dur" }, { k: keyBySig(-3), label: "Es-Dur" }],
  symbol: [{ item: d7Von(13, clef, 0, 0), label: "Beispiel 1" }, { item: d7Von(13, clef, -3, 0), label: "Beispiel 2" }],
  d7stellung: [{ item: d7Von(15, clef, 0, 1), label: "Beispiel 1" }],
}]));

const MAKE = {
  terzen: (b) => terzenDemo(b.item),
  stellung: (b) => stellungDemo(b.item),
  grundton: (b) => grundtonDemo(b.item),
  stufen: (b) => stufenDemo(b.item),
  d7: (b, clef) => d7Demo(b.k, clef),
  symbol: (b) => symbolDemo(b.item),
  d7stellung: (b) => d7StellungDemo(b.item),
};

// Sieben Dreiklänge der C-Dur-Tonleiter nebeneinander (Violin ab c', Bass ab C: aufsteigend ohne Sprung, höchstens
// zwei Hilfslinien), darunter die Stufe; Hauptstufen I, IV, V hervorgehoben
export const STUFEN_W = 352;
export const STUFEN_TONIKA = { treble: N("C", 4), bass: N("C", 2) };
export const HAUPT = [1, 4, 5];
export function stufenReihe(clef) {
  const tonic = STUFEN_TONIKA[clef];
  let inner = "", lowest = BOTTOM;
  const chords = ROMAN.map((_, i) => degreeTriad(tonic, i + 1));
  chords.forEach((c) => c.forEach((n) => { lowest = Math.max(lowest, yOf(n, clef)); }));
  const y = Math.round(lowest + 24);
  chords.forEach((c, i) => {
    const x = 84 + i * 38, haupt = HAUPT.includes(i + 1);
    inner += chordSvg(c, clef, x);
    inner += `<text class="dk-demo-stufe${haupt ? " dk-demo-an" : ""}" x="${x}" y="${y}" text-anchor="middle">${ROMAN[i]}</text>`;
  });
  return `<div class="dk-demo-reihe">${staffSvg(clef, inner, { width: STUFEN_W, height: y + 8 })}</div>`;
}

// Tabelle „Tonart · Symbol · Töne“ für die Tonarten der Auswahl (vz, ohne Wahl 4), in der Reihenfolge C, G, D … F, B …
export function symbolTabelle(vz) {
  const rows = tonarten(vz).map((k) => { const t = d7(k); return `<tr><td>${k.name}</td><td class="dk-demo-sym">${symbol(t[0])}</td><td>${namen(t)}</td></tr>`; });
  return `<table class="dk-demo-tafel" data-vz="${vz}"><thead><tr><th>Tonart</th><th>Symbol</th><th>Töne</th></tr></thead><tbody>${rows.join("")}</tbody></table>`;
}

const D7_SATZ = "Der Dominantseptakkord steht auf der V. Stufe: ein Dur-Dreiklang und darüber noch eine kleine Terz. Vier Töne, drei Terzen: groß – klein – klein.";
const TEXTE = {
  terzen: { intro: "Ein Dreiklang besteht aus zwei Terzen übereinander. Lies sie von unten: Dur groß – klein, Moll klein – groß." },
  stellung: { intro: "Lies die Intervalle über dem tiefsten Ton. Grundstellung: Terz und Quinte. Sextakkord: Terz und Sexte. Quartsextakkord: Quarte und Sexte." },
  grundton: { intro: "Ordne die Töne so, dass nur Terzen übereinanderstehen. Der unterste Ton dieser Schichtung ist der Grundton." },
  stufen: {
    intro: "Zähle vom Grundton der Tonart bis zum Grundton des Dreiklangs. Die Töne der Tonleiter bilden auf jeder Stufe einen Dreiklang.",
    vor: (clef) => stufenReihe(clef)
      + `<p class="small">Hauptstufen: I (Tonika), IV (Subdominante) und V (Dominante) – Dur-Dreiklänge. Nebenstufen: II, III und VI – Moll-Dreiklänge. Auf der VII. Stufe steht ein verminderter Dreiklang.</p>`
      + `<div class="dk-demo-tab">${stufenTabelle()}</div>`,
  },
  d7: { intro: D7_SATZ },
  symbol: {
    intro: "Das Akkordsymbol nennt den Grundton und die Septime: G7 ist der Dominantseptakkord auf G. Sein Grundton ist die V. Stufe der Tonart.",
    vor: (clef, ctx) => { const vz = vzOf(ctx && ctx.state); return `<p class="small muted">Dur-Tonarten bis ${vz} Vorzeichen:</p><div class="dk-demo-tab">${symbolTabelle(vz)}</div>`; },
  },
  d7stellung: {
    intro: "Auch der Dominantseptakkord lässt sich umkehren. Schichte die vier Töne in Terzen und sieh nach, welcher davon unten liegt.",
    vor: () => `<div class="dk-demo-tab">${d7StellungTabelle()}</div>`,
  },
};

export function boardHtml(id, clef, ctx) {
  const ex = BEISPIELE[clef][id], t = TEXTE[id];
  const picks = ex.length > 1
    ? `<div class="row demo-pick" role="group" aria-label="Beispiel">${ex.map((b, i) => `<button class="btn${i ? "" : " on"}" data-ex="${i}" aria-pressed="${!i}">${b.label}</button>`).join("")}</div>`
    : "";
  return `<div class="demo-board" data-dk-board="${id}" data-clef="${clef}">`
    + `<p class="small">${t.intro}</p>`
    + (t.vor ? t.vor(clef, ctx) : "")
    + picks
    + `<div class="demo" data-demo-root>${demoHtml(MAKE[id](ex[0], clef), 0)}</div></div>`;
}

// Knöpfe der Tafel verdrahten (wie in „Noten lesen“); ein zweiter Aufruf setzt die Vorführung neu auf
export const mountBoard = (id, clef) => (container) => {
  const board = container && container.querySelector(`[data-dk-board="${id}"][data-clef="${clef}"]`);
  if (!board) return;
  const root = board.querySelector("[data-demo-root]"), ex = BEISPIELE[clef][id];
  const cur = () => { const b = board.querySelector("[data-ex].on"); return b ? +b.dataset.ex : 0; };
  if (board._dkDemo) board._dkDemo.stop();
  board._dkDemo = mountDemo(root, MAKE[id](ex[cur()], clef));
  const pick = board.querySelector(".demo-pick");
  if (!pick) return;
  pick.onclick = (e) => {
    const btn = e.target.closest("[data-ex]");
    if (!btn) return;
    board._dkDemo.stop();
    board.querySelectorAll("[data-ex]").forEach((x) => { x.classList.toggle("on", x === btn); x.setAttribute("aria-pressed", String(x === btn)); });
    board._dkDemo = mountDemo(root, MAKE[id](ex[+btn.dataset.ex], clef));
  };
};

// Lerntafeln des Reiters „Dreiklänge“ in ihrer Reihenfolge (PLAN Abschnitt 5), je Schlüssel; der Quintenzirkel ohne
// Schlüssel am Ende (sein Titel bleibt: test/sprueche.test.js sucht die Tafel darüber). ctx: { state } (learn.js).
export const TAFELN = [
  ["So erkennst du den Dreiklang", "terzen"], ["Dreiklangstypen", null], ["So erkennst du die Stellung", "stellung"],
  ["So findest du den Grundton", "grundton"], ["Stufendreiklänge in Dur", "stufen"], ["So baust du einen Dominantseptakkord", "d7"],
  ["Akkordsymbole", "symbol"], ["Umkehrungen des Dominantseptakkords", "d7stellung"],
];
export function boards() {
  return [
    ...CLEFS.flatMap((clef) => TAFELN.map(([title, id]) => (id
      ? { title, clef, render(ctx) { return boardHtml(id, clef, ctx); }, mount: mountBoard(id, clef) }
      : { title, clef, render() { return typesHtml(clef); } }))),
    { title: "Quintenzirkel", render(ctx) { return circleHtml(ctx && ctx.state); } },
  ];
}
