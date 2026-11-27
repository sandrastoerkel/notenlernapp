// Vorführungen und Lerntafeln im Paket „Dreiklänge“ (Welle 13, PLAN Abschnitte 4 und 5). Die Bilder sind rein (in
// node testbar), src/demo.js zeigt sie; Format siehe src/demo.js. Gerüst aus Schritt 2: endgültige Namen, je
// Vorführung schlichte, gültige Bilder (Frage und Ergebnis); die ganzen Bilderfolgen, die Tafeln mit Vorführung
// (data-dk-board) und den Reiter in seiner endgültigen Reihenfolge baut Schritt 5 (Klassen nur mit dk-demo-).
// Jede Vorführung liest nur den Eintrag des Vorrats (q.item) bzw. Tonart und Schlüssel, nie den Spielstand.
// Die Lerntafeln „Dreiklangstypen“ und „Quintenzirkel“ unverändert aus dem früheren src/packs/akkorde.js.
import { N, gName, helm, TRIAD_TYPES, triad, relativeMinorOf, ROMAN, INVERSIONS } from "../music.js";
import { staffSvg, BOTTOM } from "../staff.js";
import { chordSvg, placeLow } from "../chord.js";
import { showHtml } from "../sprueche.js";
import {
  SCHRITTE, TYPE_NAMES, INVERSION_LABELS, D7_LABELS, triadLabel, keyBySig, sigLabel, terzenText, ueberBass, schichtung,
  stellung, d7, symbol, tonartVon,
} from "./dreiklang-kern.js";

const r2 = (v) => Math.round(v * 100) / 100;
export const DEMO_X = 170;

/* ---------- Vorführungen (Gerüst) ---------- */

const staffBox = (svg) => `<div class="demo-staff">${svg}</div>`;
const akkordBild = (notes, clef, sig = 0) => staffBox(staffSvg(clef, chordSvg(notes, clef, DEMO_X, { keySig: sig }), sig ? { keySig: sig } : undefined));
const INTERVALL = ["", "Prime", "Sekunde", "Terz", "Quarte", "Quinte", "Sexte", "Septime", "Oktave"];
// Frage, ein Bild je Denkschritt und das Ergebnis; tones: der Akkord
function gerust(steps, notes, clef, texts, result, sig = 0) {
  const body = akkordBild(notes, clef, sig);
  return {
    steps,
    frames: [
      { step: 0, body, text: texts[0], tones: notes },
      { step: 1, body, text: texts[1] },
      { step: 2, body, text: texts[2] },
      { step: 3, body, result, tones: notes },
    ],
  };
}
const chips = (steps, a, b) => [{ step: 1, text: a }, { step: 2, text: b }];

// 1. „So erkennst du den Dreiklang“ (Stufen 1, 3)
export function terzenDemo(item) {
  const t = terzenText(item.notes), name = TYPE_NAMES[item.type];
  return gerust(SCHRITTE.terzen, item.notes, item.clef, ["Welche Terzen liegen übereinander?", `Von unten: ${t}.`, `${t}: ${name}.`],
    { title: `${name} (${triadLabel(item.root, item.type)})`, chips: chips(SCHRITTE.terzen, t, name) });
}
// 2. „So erkennst du die Stellung“ (Stufe 5)
export function stellungDemo(item) {
  const iv = ueberBass(item.notes).map((n) => INTERVALL[n]).join(" und ");
  return gerust(SCHRITTE.stellung, item.notes, item.clef, ["Welche Intervalle liegen über dem tiefsten Ton?", `Über dem tiefsten Ton: ${iv}.`, `${iv}: ${INVERSIONS[item.inv]}.`],
    { title: INVERSION_LABELS[item.inv], chips: chips(SCHRITTE.stellung, iv, INVERSIONS[item.inv]) });
}
// 3. „So findest du den Grundton“ (Stufe 7)
export function grundtonDemo(item) {
  const s = schichtung(item.notes).map(gName).join(" – "), g = gName(item.root);
  return gerust(SCHRITTE.grundton, item.notes, item.clef, ["Wie stehen die Töne in Terzen übereinander?", `In Terzen: ${s}.`, `Der unterste Ton der Schichtung ist der Grundton: ${g}.`],
    { title: `Grundton ${g} (${triadLabel(item.root, item.type)})`, chips: chips(SCHRITTE.grundton, s, g) });
}
// 4. „So bestimmst du die Stufe“ (Stufe 9)
export function stufenDemo(item) {
  const st = `${ROMAN[item.deg - 1]}. Stufe`, name = TYPE_NAMES[item.type];
  return gerust(SCHRITTE.stufe, item.notes, item.clef, [`Auf welcher Stufe von ${item.k.name} steht der Dreiklang?`, `${gName(item.root)} ist die ${st} von ${item.k.name}.`, `${st}: ${name}.`],
    { title: `${st}: ${triadLabel(item.root, item.type)}`, chips: chips(SCHRITTE.stufe, st, name) }, item.k.sig);
}
// 5. „So baust du einen Dominantseptakkord“ (Stufe 11): Tonart k, Schlüssel clef
export function d7Demo(k, clef) {
  const notes = d7(k), names = notes.map(gName).join(" – ");
  const low = placeLow(notes[0].letter, notes[0].acc, clef), shift = low.octave - notes[0].octave;
  const placed = notes.map((n) => N(n.letter, n.octave + shift, n.acc));
  return gerust(SCHRITTE.bauen, placed, clef, [`Dominantseptakkord von ${k.name}`, `Die V. Stufe von ${k.name} ist ${gName(notes[0])}.`, "Darüber groß – klein – klein."],
    { title: `${symbol(notes[0])} (${names})`, chips: chips(SCHRITTE.bauen, `V. Stufe ${gName(notes[0])}`, "groß – klein – klein") });
}
// 6. „So liest du ein Akkordsymbol“ (Stufe 13)
export function symbolDemo(item) {
  const sym = symbol(item.root), t = tonartVon(item.root);
  return gerust(SCHRITTE.symbol, item.notes, item.clef, ["Welches Akkordsymbol hat dieser Dominantseptakkord?", `Grundton ${gName(item.root)}, vier Töne: ${sym}.`, `${gName(item.root)} ist die V. Stufe von ${t.name}.`],
    { title: `${sym} → ${t.name}`, chips: chips(SCHRITTE.symbol, sym, t.name) });
}
// 7. „So erkennst du die Umkehrung“ (Stufe 15)
export function d7StellungDemo(item) {
  const s = schichtung(item.notes).map(gName).join(" – "), st = stellung(item.notes);
  return gerust(SCHRITTE.d7stellung, item.notes, item.clef, ["Wie stehen die Töne in Terzen übereinander?", `In Terzen: ${s}.`, `Im Akkord liegt ${gName(item.notes[0])} unten.`],
    { title: `${D7_LABELS[st]} von ${symbol(item.root)}`, chips: chips(SCHRITTE.d7stellung, s, D7_LABELS[st]) });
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

// Lerntafeln des Reiters „Dreiklänge“ in ihrer Reihenfolge (Schritt 2: wie bisher Dreiklangstypen je Schlüssel und
// der Quintenzirkel; die endgültige Liste mit den Vorführungen baut Schritt 5). ctx: { state } (learn.js).
export function boards() {
  return [
    { title: "Dreiklangstypen", clef: "treble", render() { return typesHtml("treble"); } },
    { title: "Dreiklangstypen", clef: "bass", render() { return typesHtml("bass"); } },
    { title: "Quintenzirkel", render(ctx) { return circleHtml(ctx && ctx.state); } },
  ];
}
