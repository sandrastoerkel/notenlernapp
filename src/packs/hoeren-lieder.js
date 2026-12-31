// Liedanfänge als Merkhilfe (Welle „Liedanfänge“, AP 3; PLAN Abschnitte 3 bis 6): HTML der Lerntafel „Liedanfänge als
// Merkhilfe“ (Reiter „Hören“) und des Blocks „Merkhilfe: Liedanfänge“ in den Hilfen von „Hören“ 5 und 7. Rein, ohne DOM;
// Klassen lied-… (Abschnitt „Liedanfänge“ in css/style.css). Eingehängt wird erst in AP 4 (hoeren.js, views/learn.js).
// Lieder nur aus src/lieder.js (Liste der Recherche, nichts aus dem Gedächtnis); die Tafel spielt sie in der Tonart der
// Quelle, der Block versetzt auf den Anfangston der Hörbeispiele (beispielStart: c', liegt die Aufgabe auf c', g'), so
// verrät die Hilfe nichts (Z4). Jeder Ton gleich lang (LIED_SCHLAG Schläge, kein Vorzähler, kein Grundschlag; T3, Z10).
// Text vom Kind steht nur maskiert im HTML (esc; Z6). Eigene Beispiele lesen nur über eigeneOf, schreiben nur über
// aktion → fuegeHinzu/entferne (src/lieder.js).
import { N, spell } from "../music.js";
import {
  PLAETZE, liederVon, erstesLied, platzVon, paarVon, toeneAb, eigeneOf, fuegeHinzu, entferne, meldungEigen, LIED_MAX,
  LIED_JE_PLATZ, MELDUNG_EIGEN,
} from "../lieder.js";
import { playBtn, ariaOf, bisText, beispielStart, PLAY, GROSS_REIN } from "./hoeren-hilfen.js";
import { IV, IV_KEYS, paarText, halbtoeneText } from "./hoeren-kern.js";
import { esc } from "../sprueche.js";
import { schreibbar, LIEDER_IN_MEBIS } from "../scorm.js";

// Länge jedes Tons eines Liedknopfs in Schlägen (ein Schlag = BEAT_MS 600 ms; [OFFEN Hörprobe] Tempo)
export const LIED_SCHLAG = 1;

/* ---------- Texte (PLAN Abschnitt 10, Entwurf – nach Rückkehr von Sandra prüfen) ---------- */

export const TEXTE = Object.freeze({
  titel: "Liedanfänge als Merkhilfe", // T1
  intro: "Ein Lied, das du kennst, hilft dir, ein Intervall wiederzuerkennen. Sing den Anfang in Gedanken. Die fett gedruckte Stelle – bei Stücken ohne Text die Bezeichnung – und das Tonpaar zeigen, wo das Intervall liegt.", // T2 (Korrektur-AP 31.12.2026: Stücke ohne Text, Entwurf)
  klang: "▶ spielt die Töne nacheinander, alle gleich lang. Den Rhythmus kennst du vom Singen.", // T3
  gruppeQuinte: "Bis zur Quinte", // T4
  gruppeWeiter: "Weitere Intervalle: Tritonus, Sexten, Septimen, Oktave", // T4 (Gesamtprüfung Fable B1, 31.12.2026: der Tritonus liegt unter der Quinte; Entwurf)
  leer: "Hier steht kein Lied. Kennst du eins, das so beginnt? Trag es ein.", // T9
  eigeneTitel: "Deine Beispiele", // T10
  eigenesBeispiel: "Eigenes Beispiel", // T10
  platzhalter: "Titel oder Liedzeile", // T11
  hinzufuegen: "Hinzufügen", // T11
  entfernen: "Entfernen", // T11
  regel: "Schreib nur ein Lied hinein – nichts über dich oder andere.", // T11a
  prueftNicht: "Die App prüft dein Beispiel nicht. Sing die ersten zwei Töne und vergleiche mit ▶ neben dem Intervall.", // T14
  speicherGeraet: "Deine Beispiele werden mit deinem Fortschritt auf diesem Gerät gespeichert. Sie kommen mit in die Sicherung.", // T15
  speicherMebis: "Deine Beispiele werden mit deinem Fortschritt in mebis gespeichert, in diesem Kurs. Sie kommen mit in die Sicherung.", // T15-mebis
  blockTitel: "Merkhilfe: Liedanfänge", // T16
  einBeispiel: "Dein Beispiel", // T17
  mehrBeispiele: "Deine Beispiele", // T17
  blockFuss: "Mehr Lieder und eigene Beispiele: Lernen → Hören.", // T18
  blockFussOhneEigene: "Mehr Lieder: Lernen → Hören.", // T24 (Block ohne eigene Beispiele, Prüfung Fable AP 4, B1)
  // vorsichtige Variante (AP 4): im mebis-Lernpaket ohne eigene Beispiele (scorm.LIEDER_IN_MEBIS false)
  leerOhneEigene: "Hier steht kein Lied.", // T21 (erster Satz von T9)
  ohneEigene: "Im mebis-Lernpaket gibt es hier kein Feld für eigene Beispiele.", // T22
});
// T8: Vermerke zu Stellen, die nicht das erste Intervall des Lieds sind
export const VERMERK = Object.freeze({
  gleich: "nach gleichen Tönen",
  zweites: "das zweite Intervall im Lied",
  zeile1: "nicht der Anfang: mitten in der ersten Zeile",
  zeile3: "nicht der Anfang: dritte Zeile",
});
// T6, T7, T11: Muster der aria-label
export const ariaVergleich = (platz, a, b) => ariaOf(`${platz.name} ${bisText(a, b)}`);
export const ariaLied = (lied) => ariaOf(`Liedanfang ${lied.titel}`);
export const ariaFeld = (platz) => `Eigenes Beispiel: ${platz.name}`;
export const ariaEntfernen = (text) => `Beispiel ${text} entfernen`;

/* ---------- Bausteine ---------- */

// Vergleichsknopf eines Platzes: das bloße Intervall, aufwärts über c', abwärts von c'' nach unten (Stufen und Halbtöne
// aus PLAETZE; Tritonus aufwärts c'–fis', abwärts c''–fis'). Liefert [a, b].
export const VERGLEICH_AUF = N("C", 4), VERGLEICH_AB = N("C", 5);
export function vergleichOf(platz) {
  return platz.richtung === "auf"
    ? [VERGLEICH_AUF, spell(VERGLEICH_AUF, platz.stufen - 1, platz.halbtoene)]
    : [VERGLEICH_AB, spell(VERGLEICH_AB, -(platz.stufen - 1), -platz.halbtoene)];
}
const schlaege = (n) => Array.from({ length: n }, () => LIED_SCHLAG);
// Liedknopf „▶“: alle Töne nacheinander, je LIED_SCHLAG Schläge
const liedBtn = (lied, toene) => playBtn(PLAY, esc(ariaLied(lied)), toene, { beats: schlaege(toene.length) });

// Textstelle: „davor <b>markiert</b> danach“ bzw. die Bezeichnung der Liste (Stücke ohne Text)
const stelleHtml = (lied) => (lied.text
  ? `„${esc(lied.text[0])}<b>${esc(lied.text[1])}</b>${esc(lied.text[2])}“`
  : esc(lied.stelle));

// Eine Liedzeile der Tafel: Titel · Textstelle · Tonpaar, Vermerk, ▶ (Töne der Liste in der Tonart der Quelle)
function liedZeile(lied) {
  const [a, b] = paarVon(lied);
  const vermerk = lied.vermerk ? ` <span class="lied-vermerk">(${VERMERK[lied.vermerk]})</span>` : "";
  return `<li class="lied-zeile"><span class="lied-text"><span class="lied-titel">${esc(lied.titel)}</span> · ${stelleHtml(lied)} · `
    + `<span class="lied-paar">${paarText(a, b)}</span>${vermerk}</span>${liedBtn(lied, lied.toene)}</li>`;
}

// Liste „Deine Beispiele“ eines Platzes (Inhalt des Containers [data-lied-eigen="<Platz>"]; die Ansicht setzt ihn nach
// jeder Änderung neu ein). Ohne Beispiele "". Text vom Kind nur maskiert.
export function eigeneHtml(state, platz) {
  const eigene = eigeneOf(state, platz);
  if (!eigene.length) return "";
  return `<ul class="lied-eigen-liste">${eigene.map((t, i) => `<li class="lied-eigen-zeile"><span class="lied-eigen-text">${esc(t)}</span>`
    + `<button type="button" class="btn lied-weg" data-lied-weg="${i}" aria-label="${esc(ariaEntfernen(t))}">${TEXTE.entfernen}</button></li>`).join("")}</ul>`;
}

// Ist der Platz voll (LIED_JE_PLATZ eigene Beispiele)? Gelesen nur über eigeneOf.
export const platzVoll = (state, platz) => eigeneOf(state, platz).length >= LIED_JE_PLATZ;
// Satz eines Platzes ohne Lied (Korrektur-AP, K4): T9 lädt zum Eintragen ein – auf einem vollen Platz nur dessen erster
// Satz (T21, schon vorhandener Text), denn dort passt kein neues Beispiel. Die Ansicht setzt ihn nach jeder Änderung neu.
export const leerSatz = (state, platz) => (platzVoll(state, platz) ? TEXTE.leerOhneEigene : TEXTE.leer);

// Ein Platz der Tafel: Kopf (Name, Halbtöne, Vergleichsknopf), Lieder oder T9, „Deine Beispiele“ mit Knopf und Feld.
// eigene false (mebis-Lernpaket ohne eigene Beispiele, AP 4): kein Bereich „Deine Beispiele“, ein leerer Platz nur mit T21.
// Reihenfolge unter „Eigenes Beispiel“ (Korrektur-AP, K1): Feld und „Hinzufügen“ (verborgen bis zum Antippen), direkt
// darunter die Meldezeile (außerhalb des verborgenen Teils: „Entfernt.“ und „voll“ stehen auch bei zugeklapptem Feld),
// danach T11a – verborgen wie das Feld (views/learn.js schaltet beide zusammen).
function platzHtml(state, platz, eigene = true) {
  const id = platz.id, [a, b] = vergleichOf(platz), lieder = liederVon(id);
  const kopf = `<div class="lied-kopf"><h4 class="lied-name" id="lied-name-${id}">${platz.name}</h4>`
    + `<span class="lied-halbtoene">${halbtoeneText(platz.halbtoene)}</span>`
    + `${playBtn(`${PLAY} ${paarText(a, b)}`, ariaVergleich(platz, a, b), [a, b])}</div>`;
  const inhalt = lieder.length
    ? `<ul class="lied-liste">${lieder.map(liedZeile).join("")}</ul>`
    : eigene ? `<p class="lied-leer" data-lied-leer>${leerSatz(state, id)}</p>` : `<p class="lied-leer">${TEXTE.leerOhneEigene}</p>`;
  if (!eigene) return `<section class="lied-platz" data-lied-platz="${id}" aria-labelledby="lied-name-${id}">${kopf}${inhalt}</section>`;
  const eigen = `<div class="lied-eigen-bereich"><p class="lied-eigen-titel">${TEXTE.eigeneTitel}</p>`
    + `<div class="lied-eigen" data-lied-eigen="${id}">${eigeneHtml(state, id)}</div>`
    + `<button type="button" class="btn lied-auf" data-lied-auf aria-expanded="false" aria-controls="lied-form-${id}" aria-describedby="lied-name-${id}">${TEXTE.eigenesBeispiel}</button>`
    + `<div class="lied-form" id="lied-form-${id}" hidden>`
    + `<input type="text" class="lied-feld" id="lied-feld-${id}" data-lied-feld maxlength="${LIED_MAX}" autocomplete="off" `
    + `placeholder="${TEXTE.platzhalter}" aria-label="${ariaFeld(platz)}" aria-describedby="lied-regel-${id} lied-msg-${id}">`
    + `<button type="button" class="btn lied-dazu" data-lied-dazu aria-describedby="lied-name-${id}">${TEXTE.hinzufuegen}</button></div>`
    + `<p class="lied-msg" id="lied-msg-${id}" data-lied-msg aria-live="polite"></p>`
    + `<p class="lied-regel" id="lied-regel-${id}" data-lied-regel hidden>${TEXTE.regel}</p></div>`;
  return `<section class="lied-platz" data-lied-platz="${id}" aria-labelledby="lied-name-${id}">${kopf}${inhalt}${eigen}</section>`;
}

/* ---------- Lerntafel ---------- */

// Satz zum Speicherort (Nachprüfung B-N1): "geraet" (oder fehlend) → T15, "mebis" → T15-mebis, sonst kein Satz
// (das Element fehlt). Gewählt wird über speicherVon (gleiche Quelle wie die Karte „Fortschritt sichern“).
export function speicherSatz(speicher) {
  if (speicher === undefined || speicher === "geraet") return TEXTE.speicherGeraet;
  if (speicher === "mebis") return TEXTE.speicherMebis;
  return "";
}
// mebisModus: läuft die App als mebis-Lernpaket; status: Status der Sitzung (scorm.STATUS). Ohne mebis-Modus "geraet";
// im mebis-Modus "mebis", wenn die App dort schreibt (schreibbar: „ok“, „leer“), sonst "keiner" (dann wird weder
// localStorage noch mebis beschrieben, T15 wäre unwahr).
export const speicherVon = (mebisModus, status) => (!mebisModus ? "geraet" : schreibbar(status) ? "mebis" : "keiner");
// Bietet die Tafel eigene Beispiele an? Ohne mebis-Modus immer; im mebis-Modus nur mit liederInMebis
// (scorm.LIEDER_IN_MEBIS, vorsichtige Variante AP 4: false – dann geht lieder auch nie nach mebis, scorm.fuerMebis).
export const eigeneAn = (mebisModus, liederInMebis = LIEDER_IN_MEBIS) => !mebisModus || liederInMebis === true;
// Modus der Seite für den Block der Hilfen (Prüfung Fable AP 4, B1): Die Engine gibt helpTable nur { state, q }; damit der
// Block im mebis-Lernpaket keine eigenen Beispiele zeigt, wenn die Tafel keine anbietet, setzt app.js den Modus einmal beim
// Start (setzeMebisModus(MEBIS), dieselbe Marke wie ctx.mebis). Voreinstellung: kein mebis-Modus (Web-Version, Tests).
let mebisModus = false;
export const setzeMebisModus = (an) => { mebisModus = an === true; };
export const mebisModusGesetzt = () => mebisModus;
// Kontext der Lerntafeln in views/learn.js (alle drei Aufrufstellen, Prüfung Fable AP 3, C1): state, speicher und eigene
// aus derselben Quelle wie die Karte „Fortschritt sichern“ (views/sichern.js mebisSpeichert): mebis = ctx.mebis
// ({ sitzung, klasse } oder null); der Status wird bei jedem Aufruf neu gelesen (er kann während der Seite wechseln).
export function tafelKontext(state, mebis, liederInMebis = LIEDER_IN_MEBIS) {
  const modus = !!mebis;
  return { state, speicher: speicherVon(modus, modus && mebis.sitzung ? mebis.sitzung.status : undefined), eigene: eigeneAn(modus, liederInMebis) };
}

// HTML der Lerntafel. state: Spielstand (optional; ohne state keine eigenen Beispiele), opts.speicher: siehe
// speicherSatz. Gruppe „Bis zur Quinte“ offen, „Weitere Intervalle“ in einem zugeklappten <details>.
// opts.eigene === false (mebis-Lernpaket ohne eigene Beispiele): kein Feld, keine Beispiele, statt T14 und T15 der Satz T22.
export function tafelHtml(state, opts = {}) {
  const eigene = !(opts && opts.eigene === false);
  const gruppe = (g) => PLAETZE.filter((p) => p.gruppe === g).map((p) => platzHtml(state, p, eigene)).join("");
  const satz = speicherSatz(opts && opts.speicher);
  return `<section class="lied-tafel" data-lied-tafel><p class="lied-intro">${TEXTE.intro}</p><p class="lied-klang">${TEXTE.klang}</p>`
    + `<p class="lied-gruppe">${TEXTE.gruppeQuinte}</p>${gruppe("quinte")}`
    + `<details class="lied-weiter"><summary class="lied-weiter-kopf">${TEXTE.gruppeWeiter}</summary>${gruppe("weiter")}</details>`
    + (eigene
      ? `<p class="lied-hinweis">${TEXTE.prueftNicht}</p>` + (satz ? `<p class="lied-speicher">${satz}</p>` : "")
      : `<p class="lied-hinweis">${TEXTE.ohneEigene}</p>`)
    + "</section>";
}

// Lerntafel für pack.learn (ohne mount, ohne clef). render() ohne c und render({}) liefern die Tafel ohne eigene
// Beispiele (c: { state, speicher, eigene } aus views/learn.js über tafelKontext, AP 4).
export function liedTafel() {
  return { title: TEXTE.titel, render(c) { return tafelHtml(c && c.state, { speicher: c && c.speicher, eigene: c && c.eigene }); } };
}

/* ---------- Block in den Hilfen von „Hören“ 5 und 7 ---------- */

export const LIED_STUFEN = Object.freeze([5, 7]);
// Intervalle des Blocks je Stufe, in der Reihenfolge der Tabelle der Hilfen (Stufe 5: große bzw. reine Form, 7: alle sechs)
export const blockKeys = (no) => (no === 5 ? GROSS_REIN : no === 7 ? IV_KEYS : []);
// Platz „<n>-auf“ eines Intervalls aus IV
export const platzOfKey = (key) => platzVon(IV[key].halbtoene, "auf");

// Zeile des Blocks für das Intervall key, Anfangston start: das Lied lied (Voreinstellung: das erste Lied des Platzes
// „<n>-auf“) versetzt auf start, dahinter die eigenen Beispiele des Platzes (nur Text). "" – die Zeile fällt aus –, wenn
// der Platz kein Lied hat oder toeneAb null liefert (Doppelvorzeichen); mit den Daten der Liste kommt beides nicht vor
// (Prüfung Fable AP 3, C7: nichts wirft).
export function blockZeile(key, start, state, lied = erstesLied(platzOfKey(key).id)) {
  const toene = lied ? toeneAb(lied, start) : null;
  if (!toene) return "";
  const eigene = eigeneOf(state, platzOfKey(key).id);
  const dein = eigene.length
    ? ` <span class="lied-block-eigen">${eigene.length === 1 ? TEXTE.einBeispiel : TEXTE.mehrBeispiele}: ${eigene.map(esc).join(" · ")}</span>`
    : "";
  return `<li class="lied-block-zeile"><span class="lied-block-text">${IV[key].name}: ${esc(lied.titel)}${dein}</span>${liedBtn(lied, toene)}</li>`;
}

// HTML des Blocks für no 5 oder 7 zur Aufgabe item (optional), sonst "". Je Intervall eine Zeile (blockZeile), versetzt
// auf beispielStart(item); fällt jede Zeile aus, "" (kein leerer Block). eigene (Voreinstellung: eigeneAn für den Modus
// der Seite): false → keine eigenen Beispiele und der Fuß T24 statt T18 (wie die Tafel im mebis-Lernpaket).
export function liedBlock(no, item, state, eigene = eigeneAn(mebisModus)) {
  if (!LIED_STUFEN.includes(no)) return "";
  const s = beispielStart(item);
  const zeilen = blockKeys(no).map((k) => blockZeile(k, s, eigene ? state : undefined)).join("");
  if (!zeilen) return "";
  return `<div class="lied-block" data-lied-block="${no}" data-start="${s.letter}"><p class="lied-block-titel">${TEXTE.blockTitel}</p>`
    + `<ul class="lied-block-liste">${zeilen}</ul><p class="lied-block-fuss">${eigene ? TEXTE.blockFuss : TEXTE.blockFussOhneEigene}</p></div>`;
}

/* ---------- Ablauf ohne Browser: Hinzufügen und Entfernen ---------- */

// aktion(state, { art: "dazu" | "weg" | "auf", platz, text, index }) → { ok, meldung, melden }. Ruft fuegeHinzu bzw. entferne
// (index als Zahl oder Ziffernfolge aus data-lied-weg). meldung: Satz aus T12 (meldungEigen) oder "". melden: ob die
// Ansicht die Meldezeile setzt – false genau bei meldung "" (Grund "platz", entferne false, unbekannte art: nur bei einer
// veralteten Ansicht); dann bleibt eine stehende Meldung stehen und nichts Leeres wird angesagt (Prüfung Fable AP 2, C6).
// a darf fehlen oder null sein (wie {}: unbekannte art; Prüfung Fable AP 3, C7).
export function aktion(state, a) {
  a = a || {};
  let r;
  if (a.art === "dazu") r = fuegeHinzu(state, a.platz, a.text);
  else if (a.art === "weg") r = entferne(state, a.platz, typeof a.index === "string" && /^\d+$/.test(a.index) ? Number(a.index) : a.index);
  else if (a.art === "auf") {
    // „Eigenes Beispiel“ (Korrektur-AP, K4): auf einem vollen Platz klappt kein Feld auf, die Meldezeile sagt gleich die
    // Meldung „voll“ aus T12 (vorher erst nach dem Tippen); sonst ok ohne Meldung. Der Stand bleibt unverändert.
    return platzVoll(state, a.platz) ? { ok: false, meldung: MELDUNG_EIGEN.voll, melden: true } : { ok: true, meldung: "", melden: false };
  } else return { ok: false, meldung: "", melden: false };
  const meldung = meldungEigen(r);
  return { ok: r === true || (r && r.ok === true), meldung, melden: meldung !== "" };
}
// Text der Meldezeile nach einer Aktion: die neue Meldung, wenn es eine gibt, sonst der bisherige Text (alt)
export const meldeZeile = (alt, ergebnis) => (ergebnis && ergebnis.melden ? ergebnis.meldung : alt);
