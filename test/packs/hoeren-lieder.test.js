// Liedanfänge als Merkhilfe, HTML (Welle „Liedanfänge“, AP 3; PLAN Abschnitte 3 bis 6, 8, 10): Lerntafel und Block in
// den Hilfen von „Hören“ 5 und 7 aus src/packs/hoeren-lieder.js (noch nicht eingehängt). Zusagen Z3 (nur Lieder der
// Liste), Z4 (die Hilfe verrät nichts), Z5 (Satz zum Speicherort, Teil HTML), Z6 (Text vom Kind bleibt Text, Teil HTML),
// Z9 (leere Plätze bleiben leer), Z10 („alle gleich lang“); jeder Knopf über parsePlayAttr; Vergleichsknöpfe der 24
// Plätze (Halbtöne und Richtung aus music.js nachgerechnet); aktion je Grund (Prüfung Fable AP 2, C6: keine leere
// Meldung); Wortliste, kombinierende Zeichen, CSS, sw.js und mebis-paket.js.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  liedTafel, tafelHtml, eigeneHtml, liedBlock, LIED_STUFEN, aktion, meldeZeile, speicherVon, speicherSatz, LIED_SCHLAG,
  TEXTE, VERMERK, blockZeile, blockKeys,
} from "../../src/packs/hoeren-lieder.js";
import { PLAETZE, LIEDER, LIED_MAX, LIED_JE_PLATZ, fuegeHinzu, MELDUNG_EIGEN, GRUENDE, erstesLied, toeneAb } from "../../src/lieder.js";
import { beispielStart } from "../../src/packs/hoeren-hilfen.js";
import { IV_KEYS } from "../../src/packs/hoeren-kern.js";
import { N, midi, helm, same, intervalNumber, intervalSemitones } from "../../src/music.js";
import { vorrat } from "../../src/packs/hoeren-kern.js";
import { parsePlayAttr, playAttrQuestion, hearEvents } from "../../src/engine.js";
import { BEAT_MS } from "../../src/audio.js";
import { STATUS, schreibbar } from "../../src/scorm.js";
import { fresh } from "../../src/store.js";

const ROOT = new URL("../../", import.meta.url);
const QUELLE = readFileSync(new URL("src/packs/hoeren-lieder.js", ROOT), "utf8");
const CSS = readFileSync(new URL("css/style.css", ROOT), "utf8");

/* ---------- Helfer zum Lesen des HTML ---------- */

const ATTR = { "data-play": "play", "data-beats": "beats", "data-count-in": "countIn", "data-together": "together", "data-pulse": "pulse", "data-chords": "chords" };
// Abspielknöpfe: { dataset, text, aria }
function knoepfe(html) {
  return [...html.matchAll(/<button([^>]*)>([^<]*)<\/button>/g)].filter((m) => /data-play=/.test(m[1])).map((m) => {
    const dataset = {};
    for (const a of m[1].matchAll(/(data-[\w-]+)(?:="([^"]*)")?/g)) if (ATTR[a[1]]) dataset[ATTR[a[1]]] = a[2] === undefined ? "" : a[2];
    return { dataset, text: m[2], aria: (/aria-label="([^"]*)"/.exec(m[1]) || [])[1] };
  });
}
// Abschnitte der Plätze: [id, html]
const plaetzeIn = (html) => [...html.matchAll(/<section class="lied-platz" data-lied-platz="([^"]+)"[^>]*>([\s\S]*?)<\/section>/g)].map((m) => [m[1], m[2]]);
const zeilenIn = (html) => [...html.matchAll(/<li class="lied-zeile">([\s\S]*?)<\/li>/g)].map((m) => m[1]);
const eigeneZeilen = (html) => [...html.matchAll(/<li class="lied-eigen-zeile">([\s\S]*?)<\/li>/g)].map((m) => m[1]);
const unesc = (t) => t.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
// Helmholtz-Name → Note (nur für die Prüfung; unabhängig vom Modul): "fis'" → Fis4, "b'" → B4, "c''" → C5, "h" → H3
const STAMM = { c: ["C", 0], d: ["D", 0], e: ["E", 0], f: ["F", 0], g: ["G", 0], a: ["A", 0], h: ["H", 0], b: ["H", -1], es: ["E", -1], as: ["A", -1], des: ["D", -1], ges: ["G", -1], cis: ["C", 1], dis: ["D", 1], fis: ["F", 1], gis: ["G", 1] };
function vonHelm(t) {
  const m = /^([a-z]+)('*)$/.exec(t);
  assert.ok(m && STAMM[m[1]], `Tonname ${t}`);
  return N(STAMM[m[1]][0], 3 + m[2].length, STAMM[m[1]][1]);
}

const WORTLISTE = ["nachhilfe", "therapie", "held", "champion", "mühelos", "revolutionieren", "begabung", "fehler",
  "falsch", "tutoring", "wrong", "mistake", "fail", "hero", "effortless", "streak"];
// geändert (Welle Liedanfänge, AP 4, vorsichtige Variante): 12-auf ist leer (dort stand nur das zurückgestellte „Happy Birthday“);
// vorher die sieben Plätze der Liste ohne 12-auf
const LEERE = ["6-auf", "8-ab", "9-ab", "10-auf", "11-auf", "11-ab", "12-auf", "12-ab"];
// Stufen je Platz (PLAN Abschnitt 3, C9), hier unabhängig vom Modul hingeschrieben: [Halbtöne] → [auf, ab]
const STUFEN = { 1: [2, 2], 2: [2, 2], 3: [3, 3], 4: [3, 3], 5: [4, 4], 6: [4, 5], 7: [5, 5], 8: [6, 6], 9: [6, 6], 10: [7, 7], 11: [7, 7], 12: [8, 8] };

// Stand mit eigenen Beispielen über den echten Schreibweg
function mitBeispielen(je, texte = (p, i) => `Beispiel ${i + 1} ${p}`) {
  const s = fresh();
  for (const p of PLAETZE) for (let i = 0; i < je; i++) assert.equal(fuegeHinzu(s, p.id, texte(p.id, i)).ok, true);
  return s;
}
const VOLL = mitBeispielen(LIED_JE_PLATZ);

/* ---------- Modul ---------- */

test("Modul: rein (kein DOM, kein Speicher, kein Netzweg), liest genau die Module aus PLAN Abschnitt 6 (dazu scorm.js für schreibbar)", () => {
  const imports = [...QUELLE.matchAll(/^import [\s\S]*? from "([^"]+)";$/gm)].map((m) => m[1]);
  assert.deepEqual(imports, ["../music.js", "../lieder.js", "./hoeren-hilfen.js", "./hoeren-kern.js", "../sprueche.js", "../scorm.js"]);
  const code = QUELLE.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  for (const w of ["document", "window", "localStorage", "sessionStorage", "fetch", "XMLHttpRequest", "sendBeacon", "WebSocket", "navigator", "innerHTML"]) {
    assert.ok(!new RegExp(`\\b${w}\\b`).test(code), w);
  }
  assert.ok(!/<img|\bsrc=|href="http/i.test(code));
  assert.equal(LIED_SCHLAG, 1);
  assert.deepEqual([...LIED_STUFEN], [5, 7]);
  assert.ok(Object.isFrozen(LIED_STUFEN));
});

test("liedTafel: Titel T1, render() ohne c, mit {} und mit { state } wie tafelHtml; kein mount, kein clef", () => {
  const t = liedTafel();
  assert.equal(t.title, "Liedanfänge als Merkhilfe");
  assert.equal(t.mount, undefined);
  assert.equal(t.clef, undefined);
  const leer = tafelHtml(undefined);
  assert.equal(t.render(), leer);
  assert.equal(t.render({}), leer);
  assert.equal(t.render(undefined), leer);
  assert.equal(t.render({ state: fresh() }), leer);
  assert.equal(t.render({ state: VOLL }), tafelHtml(VOLL));
  for (const sp of ["geraet", "mebis", "keiner"]) assert.equal(t.render({ state: VOLL, speicher: sp }), tafelHtml(VOLL, { speicher: sp }));
  assert.equal(eigeneZeilen(leer).length, 0);
});

/* ---------- Z9: 24 Plätze, leere bleiben leer ---------- */

test("Z9: 24 Plätze je Gruppe in der Reihenfolge von PLAETZE; 12 „Bis zur Quinte“ offen, 12 im zugeklappten <details>; die 7 leeren zeigen T9 und kein Lied, die 17 anderen ihre Lieder in Listenreihenfolge; jeder Platz hat „Deine Beispiele“", () => {
  for (const state of [undefined, VOLL]) {
    const html = tafelHtml(state);
    const pl = plaetzeIn(html);
    // je Gruppe in der Reihenfolge von PLAETZE (7 Halbtöne gehören zu „Bis zur Quinte“, 6 zu „Weitere Intervalle“)
    const ORDNUNG = ["1-auf", "1-ab", "2-auf", "2-ab", "3-auf", "3-ab", "4-auf", "4-ab", "5-auf", "5-ab", "7-auf", "7-ab",
      "6-auf", "6-ab", "8-auf", "8-ab", "9-auf", "9-ab", "10-auf", "10-ab", "11-auf", "11-ab", "12-auf", "12-ab"];
    assert.deepEqual(pl.map(([id]) => id), ORDNUNG);
    const det = html.indexOf("<details");
    assert.ok(det > 0 && !/<details[^>]*\bopen\b/.test(html), "zugeklappt");
    assert.equal((html.match(/<details/g) || []).length, 1);
    assert.match(html.slice(det), /^<details class="lied-weiter"><summary class="lied-weiter-kopf">Weitere Intervalle: Tritonus, Sexten, Septimen, Oktave<\/summary>/);
    for (const p of PLAETZE) {
      const at = html.indexOf(`data-lied-platz="${p.id}"`);
      assert.equal(at > det, ![1, 2, 3, 4, 5, 7].includes(p.halbtoene), `${p.id}: Gruppe`);
    }
    assert.ok(html.indexOf("Bis zur Quinte") < html.indexOf('data-lied-platz="1-auf"'));
    let mitLied = 0, zeilen = 0;
    for (const [id, inner] of pl) {
      const z = zeilenIn(inner), erwartet = LIEDER.filter((l) => l.platz === id);
      const leer = LEERE.includes(id);
      assert.equal(z.length, erwartet.length, id);
      assert.equal(leer, erwartet.length === 0, id);
      // geändert (Korrektur-AP, K4, 31.12.2026): auf einem vollen Platz (VOLL) ohne Lied steht nur der erste Satz von T9
      // (T21, keine Einladung zum Eintragen); vorher T9 in beiden Ständen
      assert.equal(inner.split(TEXTE.leer).length - 1, leer && state !== VOLL ? 1 : 0, `${id}: T9`);
      assert.equal(inner.split(`<p class="lied-leer" data-lied-leer>${TEXTE.leerOhneEigene}</p>`).length - 1, leer && state === VOLL ? 1 : 0, `${id}: T21`);
      assert.equal(TEXTE.leer, "Hier steht kein Lied. Kennst du eins, das so beginnt? Trag es ein.");
      assert.deepEqual(z.map((x) => unesc(/<span class="lied-titel">([^<]*)<\/span>/.exec(x)[1])), erwartet.map((l) => l.titel), id);
      assert.ok(z.length <= 3, id);
      if (z.length) mitLied++;
      zeilen += z.length;
      assert.equal(inner.split('<p class="lied-eigen-titel">Deine Beispiele</p>').length - 1, 1, `${id}: Deine Beispiele`);
      assert.equal(inner.split(`data-lied-eigen="${id}"`).length - 1, 1, id);
      for (const a of ["data-lied-auf", "data-lied-feld", "data-lied-dazu", "data-lied-msg"]) assert.equal(inner.split(a).length - 1, 1, `${id}: ${a}`);
    }
    // geändert (Welle Liedanfänge, AP 4, vorsichtige Variante): 16 Plätze mit Lied, 34 Zeilen (vorher 17 und 36; LIEDER ohne
    // ZURUECKGESTELLT, aus dem Code nachgezählt 30.12.2026)
    assert.equal(mitLied, 16);
    assert.equal(zeilen, 34);
    assert.equal(zeilen, LIEDER.length);
  }
});

test("Gesamtprüfung B1: Überschriften der Gruppen passen zu den Halbtönen – „Bis zur Quinte“ endet bei der reinen Quinte, die zweite Überschrift nennt die Intervalle ihrer Plätze in der Reihenfolge der Halbtöne und stellt keins über die Quinte, das darunter liegt", () => {
  const quinte = PLAETZE.filter((p) => p.gruppe === "quinte"), weiter = PLAETZE.filter((p) => p.gruppe === "weiter");
  assert.equal(quinte.length + weiter.length, PLAETZE.length);
  // „Bis zur Quinte“: kein Platz über 7 Halbtönen, der größte ist die reine Quinte
  assert.equal(TEXTE.gruppeQuinte, "Bis zur Quinte");
  const grQ = Math.max(...quinte.map((p) => p.halbtoene));
  assert.equal(grQ, 7);
  for (const p of quinte.filter((q) => q.halbtoene === grQ)) assert.match(p.name, /^reine Quinte /, p.id);
  // die zweite Überschrift: jedes Intervall ihrer Plätze kommt vor (Mehrzahl wie im Text), in der Reihenfolge der Halbtöne
  const [, liste] = TEXTE.gruppeWeiter.match(/^[^:]+:\s*(.+)$/) || [];
  assert.ok(liste, TEXTE.gruppeWeiter);
  const woerter = liste.split(/,\s*/);
  const MEHRZAHL = { Tritonus: "Tritonus", Sekunde: "Sekunden", Terz: "Terzen", Quarte: "Quarten", Quinte: "Quinten", Sexte: "Sexten", Septime: "Septimen", Oktave: "Oktave" };
  const art = (p) => MEHRZAHL[p.name.replace(/ (aufwärts|abwärts)$/, "").split(" ").pop()];
  const erwartet = [...new Set([...weiter].sort((a, b) => a.halbtoene - b.halbtoene).map(art))];
  assert.deepEqual(woerter, erwartet);
  // keine Ordnung „über die Quinte“, solange ein Platz der Gruppe nicht mehr als 7 Halbtöne hat (Tritonus: 6)
  const kleinster = Math.min(...weiter.map((p) => p.halbtoene));
  if (kleinster <= 7) assert.doesNotMatch(TEXTE.gruppeWeiter, /über die Quinte|hinaus|größer als die Quinte|nach der Quinte/i);
  assert.equal(kleinster, 6);
});

test("Platz: Kopf mit Name (aus PLAETZE: Tritonus bei 6 Halbtönen) und „⟨n⟩ Halbtöne“ bzw. „1 Halbton“", () => {
  const pl = plaetzeIn(tafelHtml());
  for (const [id, inner] of pl) {
    const p = PLAETZE.find((x) => x.id === id), [n, r] = id.split("-");
    const name = /<h4 class="lied-name" id="lied-name-[^"]+">([^<]*)<\/h4>/.exec(inner)[1];
    assert.equal(name, p.name);
    assert.ok(name.endsWith(r === "auf" ? " aufwärts" : " abwärts"), name);
    if (+n === 6) assert.ok(name.startsWith("Tritonus "), name);
    assert.equal(/<span class="lied-halbtoene">([^<]*)<\/span>/.exec(inner)[1], +n === 1 ? "1 Halbton" : `${n} Halbtöne`);
  }
});

/* ---------- Vergleichsknöpfe ---------- */

test("Vergleichsknöpfe der 24 Plätze: sichtbar „▶ a–b“, aufwärts über c', abwärts von c'' nach unten; Halbtöne, Richtung und Stufen aus music.js nachgerechnet; aria-label „Hörbeispiel ⟨Name⟩ ⟨a⟩ bis ⟨b⟩ abspielen“", () => {
  const pl = plaetzeIn(tafelHtml());
  assert.equal(pl.length, 24);
  for (const [id, inner] of pl) {
    const [nText, r] = id.split("-"), n = +nText, p = PLAETZE.find((x) => x.id === id);
    const kopf = /<div class="lied-kopf">([\s\S]*?)<\/div>/.exec(inner)[1];
    const [b] = knoepfe(kopf);
    assert.ok(b, id);
    const m = /^▶ (\S+)–(\S+)$/.exec(b.text);
    assert.ok(m, `${id}: ${b.text}`);
    const lo = vonHelm(m[1]), hi = vonHelm(m[2]);
    const pa = parsePlayAttr(b.dataset);
    assert.deepEqual(pa.notes, [midi(lo), midi(hi)], id);
    assert.equal(pa.together, false);
    assert.equal(pa.beats, null);
    assert.ok(same(lo, r === "auf" ? N("C", 4) : N("C", 5)), id);
    assert.equal(intervalSemitones(lo, hi), r === "auf" ? n : -n, id);
    assert.equal(r === "auf" ? intervalNumber(lo, hi) : intervalNumber(hi, lo), STUFEN[n][r === "auf" ? 0 : 1], id);
    assert.equal(b.aria, `Hörbeispiel ${p.name} ${m[1]} bis ${m[2]} abspielen`);
  }
  // Tritonus nach Abschnitt 3: aufwärts c'–fis', abwärts c''–fis'
  const tri = Object.fromEntries(pl.filter(([id]) => id.startsWith("6-")).map(([id, inner]) => [id, knoepfe(inner)[0].text]));
  assert.deepEqual(tri, { "6-auf": "▶ c'–fis'", "6-ab": "▶ c''–fis'" });
});

/* ---------- Liedzeilen: Z3, Z10 ---------- */

test("Z10 und Liedzeilen: „⟨Titel⟩ · ⟨Textstelle⟩ · ⟨a–b⟩“, Vermerk T8, Knopf „▶“ mit den Tönen der Liste, alle gleich lang (data-beats), kein Vorzähler, kein Grundschlag", () => {
  const html = tafelHtml();
  const z = zeilenIn(html);
  assert.equal(z.length, LIEDER.length);
  const ids = plaetzeIn(html).flatMap(([id, inner]) => zeilenIn(inner).map(() => id));
  z.forEach((zeile, i) => {
    const l = LIEDER.filter((x) => x.platz === ids[i])[ids.slice(0, i).filter((x) => x === ids[i]).length];
    assert.ok(l, `Zeile ${i}`);
    const text = /<span class="lied-text">([\s\S]*?)<\/span><button/.exec(zeile)[1];
    const a = l.toene[l.paar], b = l.toene[l.paar + 1];
    const stelle = l.text ? `„${l.text[0]}<b>${l.text[1]}</b>${l.text[2]}“` : l.stelle;
    const vermerk = l.vermerk ? ` <span class="lied-vermerk">(${VERMERK[l.vermerk]})</span>` : "";
    assert.equal(unesc(text), `<span class="lied-titel">${l.titel}</span> · ${stelle} · <span class="lied-paar">${helm(a)}–${helm(b)}</span>${vermerk}`, l.id);
    const k = knoepfe(zeile);
    assert.equal(k.length, 1, l.id);
    assert.equal(k[0].text, "▶");
    assert.equal(unesc(k[0].aria), `Hörbeispiel Liedanfang ${l.titel} abspielen`);
    const p = parsePlayAttr(k[0].dataset);
    assert.ok(p, l.id);
    assert.deepEqual(p.notes, l.toene.map(midi), l.id);
    assert.equal(p.beats.length, l.toene.length);
    assert.ok(p.beats.every((x) => x === p.beats[0] && x === LIED_SCHLAG), l.id);
    assert.equal(p.countIn, 0);
    assert.equal(p.pulse, false);
    assert.equal(p.together, false);
    assert.equal("chords" in p, false);
    const ev = hearEvents(playAttrQuestion(p));
    assert.equal(ev.length, l.toene.length, l.id);
    ev.forEach((e, j) => {
      assert.equal(e.note, midi(l.toene[j]));
      assert.ok(Math.abs(e.at - j * LIED_SCHLAG * BEAT_MS / 1000) < 1e-9, `${l.id} ${j}`);
      assert.ok(!e.click);
    });
  });
  // T8 wörtlich (PLAN Abschnitt 10)
  assert.deepEqual({ ...VERMERK }, { gleich: "nach gleichen Tönen", zweites: "das zweite Intervall im Lied",
    zeile1: "nicht der Anfang: mitten in der ersten Zeile", zeile3: "nicht der Anfang: dritte Zeile" });
  assert.deepEqual([...new Set(LIEDER.map((l) => l.vermerk).filter(Boolean))].sort(), Object.keys(VERMERK).sort());
});

test("Z3: die Tafel nennt nur Lieder aus LIEDER (Titel, aria-label), je Platz höchstens 3; kein Platzhalter und kein Satz nennt ein Lied; T2 ohne „zwei“ und „beide“; je Eintrag mit Text genau eine nicht leere markierte Stelle", () => {
  const titel = new Set(LIEDER.map((l) => l.titel));
  for (const state of [undefined, VOLL]) {
    const html = tafelHtml(state);
    const gezeigt = [...html.matchAll(/<span class="lied-titel">([^<]*)<\/span>/g)].map((m) => unesc(m[1]));
    assert.equal(gezeigt.length, 34); // geändert (Welle Liedanfänge, AP 4, vorsichtige Variante): vorher 36
    assert.equal(gezeigt.length, LIEDER.length);
    for (const t of gezeigt) assert.ok(titel.has(t), t);
    // jedes aria-label folgt einem der vier Muster
    for (const m of html.matchAll(/aria-label="([^"]*)"/g)) {
      const a = unesc(m[1]);
      const lied = /^Hörbeispiel Liedanfang (.+) abspielen$/.exec(a);
      if (lied) { assert.ok(titel.has(lied[1]), a); continue; }
      assert.ok(/^Hörbeispiel .+ (auf|ab)wärts \S+ bis \S+ abspielen$/.test(a) || /^Eigenes Beispiel: .+ (auf|ab)wärts$/.test(a)
        || (state && /^Beispiel .+ entfernen$/.test(a)), a);
    }
    assert.equal(/placeholder="([^"]*)"/.exec(html)[1], "Titel oder Liedzeile");
  }
  // kein Satz der Tafel und des Blocks nennt einen Titel
  for (const v of Object.values(TEXTE)) for (const t of titel) assert.ok(!v.includes(t), `${t} in ${v}`);
  assert.ok(!/\bzwei\b|\bbeide/i.test(TEXTE.intro), "T2");
  // geändert (Korrektur-AP, 31.12.2026, Entwurf): die Stücke ohne Text zeigen statt einer fett gedruckten Stelle ihre
  // Bezeichnung (stelleHtml) – vorher „Die fett gedruckte Stelle und das Tonpaar zeigen, …“
  assert.equal(TEXTE.intro, "Ein Lied, das du kennst, hilft dir, ein Intervall wiederzuerkennen. Sing den Anfang in Gedanken. Die fett gedruckte Stelle – bei Stücken ohne Text die Bezeichnung – und das Tonpaar zeigen, wo das Intervall liegt.");
  // markierte Stellen: genau eine je Eintrag mit Text, keine bei den Stücken ohne Text, nie eine vom Kind
  for (const state of [undefined, mitBeispielen(3, (p, i) => ["<b>fett</b>", "x </b> y", "& <b"][i])]) {
    const html = tafelHtml(state);
    const z = zeilenIn(html);
    z.forEach((zeile) => {
      const tit = unesc(/<span class="lied-titel">([^<]*)<\/span>/.exec(zeile)[1]);
      const marks = [...zeile.matchAll(/<b>([^<]*)<\/b>/g)].map((m) => m[1]);
      const hatText = LIEDER.some((l) => l.titel === tit && l.text);
      if (!hatText) assert.equal(marks.length, 0, tit);
      else assert.ok(marks.length === 1 && marks[0].trim() !== "", tit);
    });
    assert.equal((html.match(/<b>/g) || []).length, LIEDER.filter((l) => l.text).length);
  }
});

/* ---------- Eigene Beispiele: Feld, Liste, Z6 ---------- */

test("Feld je Platz: maxlength = LIED_MAX, autocomplete aus, Platzhalter, aria-label „Eigenes Beispiel: ⟨Platz⟩“, aria-describedby auf T11a und die Meldezeile (aria-live polite); Knopf „Eigenes Beispiel“ öffnet das versteckte Formular; ids eindeutig", () => {
  for (const state of [undefined, VOLL]) {
    const html = tafelHtml(state);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, "ids eindeutig");
    for (const [id, inner] of plaetzeIn(html)) {
      const p = PLAETZE.find((x) => x.id === id);
      const feld = /<input([^>]*)>/.exec(inner)[1];
      assert.match(feld, /type="text"/);
      assert.equal(+/maxlength="(\d+)"/.exec(feld)[1], LIED_MAX);
      assert.match(feld, /autocomplete="off"/);
      assert.match(feld, /data-lied-feld/);
      assert.equal(/aria-label="([^"]*)"/.exec(feld)[1], `Eigenes Beispiel: ${p.name}`);
      const desc = /aria-describedby="([^"]*)"/.exec(feld)[1].split(" ");
      assert.equal(desc.length, 2);
      // geändert (Korrektur-AP, K1, 31.12.2026): T11a steht hinter der Meldezeile, außerhalb des Formulars, und trägt
      // data-lied-regel und hidden (views/learn.js schaltet es mit dem Formular); vorher im Formular ohne diese Angaben
      const regel = new RegExp(`<p class="lied-regel" id="${desc[0]}" data-lied-regel hidden>([^<]*)</p>`).exec(inner);
      assert.equal(regel[1], "Schreib nur ein Lied hinein – nichts über dich oder andere.");
      const msg = new RegExp(`<p class="lied-msg" id="${desc[1]}"([^>]*)></p>`).exec(inner);
      assert.ok(msg, `${id}: Meldezeile leer`);
      assert.match(msg[1], /data-lied-msg/);
      assert.match(msg[1], /aria-live="polite"/);
      const auf = /<button([^>]*data-lied-auf[^>]*)>([^<]*)<\/button>/.exec(inner);
      assert.equal(auf[2], "Eigenes Beispiel");
      assert.match(auf[1], /aria-expanded="false"/);
      const form = /aria-controls="([^"]+)"/.exec(auf[1])[1];
      assert.match(inner, new RegExp(`<div class="lied-form" id="${form}" hidden>`));
      assert.ok(inner.indexOf(`id="${form}"`) < inner.indexOf("<input"), "Feld im Formular");
      // geändert (Prüfung Fable AP 4, C6): „Hinzufügen“ und „Eigenes Beispiel“ tragen aria-describedby auf den Namen des
      // Platzes (24 gleich benannte Knöpfe sind so unterscheidbar); vorher ohne aria-describedby
      assert.match(inner, new RegExp(`<button type="button" class="btn lied-dazu" data-lied-dazu aria-describedby="lied-name-${id}">Hinzufügen<\\/button>`));
      assert.match(auf[1], new RegExp(`aria-describedby="lied-name-${id}"`));
      assert.match(inner, new RegExp(`<h4 class="lied-name" id="lied-name-${id}">`));
      // die Meldezeile steht außerhalb des versteckten Teils: eine Meldung nach „Entfernen“ ist auch bei zugeklapptem Feld da
      assert.ok(inner.indexOf("data-lied-msg") > inner.indexOf("</div>", inner.indexOf(`id="${form}"`)));
      // Korrektur-AP, K1 (Prüfung Fable AP 6, B1): die Meldezeile folgt direkt auf Feld und „Hinzufügen“ (das Formular
      // endet unmittelbar davor), T11a erst danach
      const formEnde = inner.indexOf("</div>", inner.indexOf(`id="${form}"`)) + "</div>".length;
      assert.equal(inner.indexOf('<p class="lied-msg"'), formEnde, `${id}: Meldezeile direkt nach dem Formular`);
      assert.ok(inner.indexOf("data-lied-dazu") < formEnde && inner.indexOf("<input") < formEnde);
      assert.ok(inner.indexOf('<p class="lied-regel"') > inner.indexOf('<p class="lied-msg"'), `${id}: T11a nach der Meldezeile`);
      assert.equal(inner.indexOf('<p class="lied-regel"'), inner.indexOf("</p>", inner.indexOf('<p class="lied-msg"')) + 4, `${id}: T11a direkt nach der Meldezeile`);
    }
  }
});

test("Tafel mit leerem, teilweise gefülltem und vollem lieder: jeder Platz zeigt genau seine Beispiele (eigeneHtml im Container), Knöpfe „Entfernen“ mit Index und aria-label", () => {
  const teil = fresh();
  fuegeHinzu(teil, "4-auf", "Mein Lied");
  fuegeHinzu(teil, "4-auf", "Noch eins");
  fuegeHinzu(teil, "11-ab", "Weit unten ♪");
  const faelle = [[fresh(), 0], [teil, 3], [VOLL, 72], [{ lieder: { "4-auf": ["nur eins"] } }, 1], [{ lieder: "kaputt" }, 0]];
  for (const [state, zahl] of faelle) {
    const html = tafelHtml(state);
    assert.equal(eigeneZeilen(html).length, zahl);
    for (const [id, inner] of plaetzeIn(html)) {
      const erwartet = (state.lieder && typeof state.lieder === "object" && state.lieder[id]) || [];
      const container = new RegExp(`<div class="lied-eigen" data-lied-eigen="${id}">([\\s\\S]*?)</div>`).exec(inner);
      assert.equal(container[1], eigeneHtml(state, id), id);
      const z = eigeneZeilen(inner);
      assert.deepEqual(z.map((x) => unesc(/<span class="lied-eigen-text">([^<]*)<\/span>/.exec(x)[1])), erwartet, id);
      z.forEach((x, i) => {
        assert.match(x, new RegExp(`<button type="button" class="btn lied-weg" data-lied-weg="${i}" aria-label="([^"]*)">Entfernen</button>`));
        assert.equal(unesc(/aria-label="([^"]*)"/.exec(x)[1]), `Beispiel ${erwartet[i]} entfernen`);
      });
    }
  }
  assert.equal(eigeneHtml(undefined, "4-auf"), "");
  assert.equal(eigeneHtml(fresh(), "4-auf"), "");
  assert.equal(eigeneHtml(teil, "13-auf"), "");
});

const FEINDLICH = ['<img src=x onerror=alert(1)>', '" onmouseover="x', "a & b </b> c"];
test("Z6: feindliche Texte über fuegeHinzu auf jedem Platz – in Tafel, eigeneHtml und Block nur maskiert (kein <img, kein offenes Attribut)", () => {
  const s = mitBeispielen(3, (p, i) => FEINDLICH[i]);
  const teile = [tafelHtml(s), ...PLAETZE.map((p) => eigeneHtml(s, p.id))];
  for (const no of LIED_STUFEN) for (const it of vorrat(no)) teile.push(liedBlock(no, it, s));
  for (const html of teile) {
    assert.ok(!/<img/i.test(html));
    assert.ok(!/onmouseover="/.test(html));
    assert.ok(!html.includes("</b> c"));
    assert.ok(!/&(?!amp;|lt;|gt;|quot;)/.test(html), "jedes & maskiert");
  }
  const t = tafelHtml(s);
  assert.equal(t.split("&lt;img src=x onerror=alert(1)&gt;").length - 1, 24 * 2, "Text und aria-label je Platz");
  assert.equal(t.split("&quot; onmouseover=&quot;x").length - 1, 24 * 2);
  assert.equal(t.split("a &amp; b &lt;/b&gt; c").length - 1, 24 * 2);
  // jedes Attribut ist ein geschlossenes Paar aus Name und Wert (kein Wert bricht aus)
  for (const m of t.matchAll(/<button([^>]*)>/g)) assert.ok(/^(\s+[\w-]+(="[^"]*")?)*$/.test(m[1]), m[1]);
});

/* ---------- Z5: Satz zum Speicherort ---------- */

test("Z5: speicherVon über „kein mebis-Modus“ und jeden Wert von scorm.STATUS; tafelHtml zeigt höchstens eine Fassung, T15-mebis genau bei schreibbar, T15 genau ohne mebis-Modus", () => {
  const T15 = "Deine Beispiele werden mit deinem Fortschritt auf diesem Gerät gespeichert. Sie kommen mit in die Sicherung.";
  const T15M = "Deine Beispiele werden mit deinem Fortschritt in mebis gespeichert, in diesem Kurs. Sie kommen mit in die Sicherung.";
  assert.equal(TEXTE.speicherGeraet, T15);
  assert.equal(TEXTE.speicherMebis, T15M);
  const faelle = [[false, undefined], ...STATUS.map((st) => [false, st]), ...STATUS.map((st) => [true, st]), [true, undefined]];
  let mebis = 0, keiner = 0, geraet = 0;
  for (const [modus, st] of faelle) {
    const sp = speicherVon(modus, st);
    assert.equal(sp, !modus ? "geraet" : schreibbar(st) ? "mebis" : "keiner", `${modus} ${st}`);
    for (const state of [undefined, VOLL]) {
      const html = tafelHtml(state, { speicher: sp });
      const n15 = html.split(T15).length - 1, n15m = html.split(T15M).length - 1;
      assert.ok(n15 + n15m <= 1);
      assert.equal(n15, modus ? 0 : 1, `${modus} ${st}: T15`);
      assert.equal(n15m, modus && schreibbar(st) ? 1 : 0, `${modus} ${st}: T15-mebis`);
      assert.equal(html.includes('class="lied-speicher"'), n15 + n15m === 1);
    }
    if (sp === "mebis") mebis++; else if (sp === "keiner") keiner++; else geraet++;
  }
  // die Fälle kommen vor: mebis bei „ok“ und „leer“, keiner bei den vier übrigen und ohne Status
  assert.equal(mebis, STATUS.filter(schreibbar).length);
  assert.equal(mebis, 2);
  assert.equal(keiner, STATUS.length - 2 + 1);
  assert.equal(geraet, STATUS.length + 1);
  // fehlend → T15; ein unbekannter Wert → kein Satz (nie T15 ohne Grund)
  assert.equal(speicherSatz(undefined), T15);
  assert.equal(speicherSatz("geraet"), T15);
  assert.equal(speicherSatz("mebis"), T15M);
  for (const x of ["keiner", "xyz", null, ""]) assert.equal(speicherSatz(x), "", String(x));
  assert.ok(tafelHtml(undefined).includes(T15));
  assert.ok(tafelHtml(undefined, {}).includes(T15));
  assert.ok(!tafelHtml(undefined, { speicher: "keiner" }).includes("Deine Beispiele werden"));
  // T14 unter den Gruppen, nach dem <details>
  const html = tafelHtml();
  assert.ok(html.indexOf(TEXTE.prueftNicht) > html.indexOf("</details>"));
  assert.equal(TEXTE.prueftNicht, "Die App prüft dein Beispiel nicht. Sing die ersten zwei Töne und vergleiche mit ▶ neben dem Intervall.");
  assert.equal(TEXTE.klang, "▶ spielt die Töne nacheinander, alle gleich lang. Den Rhythmus kennst du vom Singen.");
});

/* ---------- Z4: Block in den Hilfen ---------- */

// Erwartung von Hand (PLAN Abschnitt 4, „Nachgerechnet am 26.12.2026 von Hand“): Name, Titel, Töne ab c'
const BLOCK = {
  5: [["große Sekunde", "Alle meine Entchen", [60, 62, 64, 65, 67]], ["große Terz", "Alle Vögel sind schon da", [60, 64, 67, 72]],
    ["reine Quarte", "O Tannenbaum", [60, 65, 65, 65]], ["reine Quinte", "Morgen kommt der Weihnachtsmann", [60, 60, 67, 67]]],
  7: [["kleine Sekunde", "Kommt ein Vogel geflogen", [60, 61, 63]], ["große Sekunde", "Alle meine Entchen", [60, 62, 64, 65, 67]],
    ["kleine Terz", "Die Vogelhochzeit", [60, 63, 60, 63]], ["große Terz", "Alle Vögel sind schon da", [60, 64, 67, 72]],
    ["reine Quarte", "O Tannenbaum", [60, 65, 65, 65]], ["reine Quinte", "Morgen kommt der Weihnachtsmann", [60, 60, 67, 67]]],
};
const blockZeilen = (html) => [...html.matchAll(/<li class="lied-block-zeile">([\s\S]*?)<\/li>/g)].map((m) => m[1]);

test("Z4: Block der Stufen 5 und 7 für jede Aufgabe des Vorrats gleich bis auf den Anfangston (c' bzw. g' bei Aufgaben auf c'); Intervalle der Tabelle in fester Reihenfolge, je das erste Lied; Töne versetzt; kein Knopf beginnt auf dem tiefsten Ton der Aufgabe oder klingt wie sie – ohne und mit vollem lieder", () => {
  for (const no of LIED_STUFEN) {
    for (const state of [undefined, fresh(), VOLL]) {
      const fassungen = new Map();
      for (const it of vorrat(no)) {
        const html = liedBlock(no, it, state), aufC = same(it.low, N("C", 4)), plus = aufC ? 7 : 0;
        fassungen.set(html.replace(/data-start="[CG]"/, "").replace(/data-play="[^"]*"/g, "P"), true);
        assert.match(html, new RegExp(`^<div class="lied-block" data-lied-block="${no}" data-start="${aufC ? "G" : "C"}"><p class="lied-block-titel">Merkhilfe: Liedanfänge</p>`));
        assert.ok(html.endsWith('<p class="lied-block-fuss">Mehr Lieder und eigene Beispiele: Lernen → Hören.</p></div>'));
        const z = blockZeilen(html);
        assert.equal(z.length, BLOCK[no].length);
        z.forEach((zeile, i) => {
          const [name, titel, toene] = BLOCK[no][i];
          assert.ok(unesc(/<span class="lied-block-text">([\s\S]*?)<\/span><button/.exec(zeile)[1]).startsWith(`${name}: ${titel}`), `${no} ${i}`);
          const [k] = knoepfe(zeile);
          assert.equal(k.text, "▶");
          assert.equal(unesc(k.aria), `Hörbeispiel Liedanfang ${titel} abspielen`);
          const p = parsePlayAttr(k.dataset);
          assert.deepEqual(p.notes, toene.map((m) => m + plus), `${no} ${it.key} ${titel}`);
          assert.ok(p.beats.length === p.notes.length && p.beats.every((x) => x === LIED_SCHLAG));
          assert.equal(p.countIn, 0);
          assert.equal(p.pulse, false);
          assert.notEqual(p.notes[0], midi(it.low), `${it.key}: beginnt nicht auf dem tiefsten Ton`);
          assert.notDeepEqual(p.notes, [midi(it.low), midi(it.high)]);
        });
      }
      // zwei Fassungen: auf c' und auf g'
      assert.equal(fassungen.size, 1, `${no}: bis auf den Anfangston gleich`);
      const starts = new Set(vorrat(no).map((it) => /data-start="([CG])"/.exec(liedBlock(no, it, state))[1]));
      assert.deepEqual([...starts].sort(), ["C", "G"]);
    }
  }
  // ohne Aufgabe: auf c'
  assert.match(liedBlock(5), /data-start="C"/);
});

test("Z1-Vorbereitung: liedBlock liefert für jede andere Stufe (1–10 außer 5, 7) und Unsinn \"\"", () => {
  for (let no = 0; no <= 11; no++) if (no !== 5 && no !== 7) assert.equal(liedBlock(no, vorrat(no >= 1 && no <= 10 ? no : 5)[0], VOLL), "", String(no));
  for (const x of ["5", undefined, null, 5.5]) assert.equal(liedBlock(x), "", String(x));
});

test("Block: eigene Beispiele des Platzes ⟨n⟩-auf als Text hinter der Zeile („Dein Beispiel: …“ / „Deine Beispiele: … · …“), andere Plätze nie", () => {
  const s = fresh();
  fuegeHinzu(s, "2-auf", "Eins");
  fuegeHinzu(s, "4-auf", "Zwei a");
  fuegeHinzu(s, "4-auf", "Zwei b");
  for (const p of ["4-ab", "2-ab", "6-auf", "12-auf", "3-ab"]) fuegeHinzu(s, p, `Fremd ${p}`);
  for (const no of LIED_STUFEN) {
    const html = liedBlock(no, vorrat(no)[0], s);
    assert.ok(!html.includes("Fremd"), String(no));
    const z = blockZeilen(html);
    const eigen = z.map((x) => { const m = /<span class="lied-block-eigen">([^<]*)<\/span>/.exec(x); return m ? m[1] : null; });
    const erwartet = BLOCK[no].map(([name]) => (name === "große Sekunde" ? "Dein Beispiel: Eins" : name === "große Terz" ? "Deine Beispiele: Zwei a · Zwei b" : null));
    assert.deepEqual(eigen, erwartet, String(no));
    // ohne Beispiele: kein Bereich
    assert.ok(!liedBlock(no, vorrat(no)[0], fresh()).includes("lied-block-eigen"));
  }
});

/* ---------- aktion: jeder Grund, Meldung nie leer angesagt ---------- */

test("aktion: „dazu“ und „weg“ für jeden Grund – Meldung aus T12, Stand nur bei ok geändert; Grund „platz“, entferne false und unbekannte art: keine Meldung (melden false), eine stehende Meldung bleibt (Prüfung Fable AP 2, C6)", () => {
  const s = fresh();
  const vorher = () => JSON.stringify(s);
  const gesehen = new Set();
  const pruefe = (a, ok, meldung) => {
    const alt = vorher();
    const r = aktion(s, a);
    assert.deepEqual(r, { ok, meldung, melden: meldung !== "" }, JSON.stringify(a));
    if (!ok) assert.equal(vorher(), alt, `${JSON.stringify(a)}: Stand unverändert`);
    // Meldezeile: eine stehende Meldung bleibt, wenn es nichts zu melden gibt; nie leer gesetzt
    for (const steht of ["", "Gespeichert.", "Das steht hier schon."]) {
      assert.equal(meldeZeile(steht, r), meldung === "" ? steht : meldung);
    }
    gesehen.add(meldung);
    return r;
  };
  pruefe({ art: "dazu", platz: "4-auf", text: "Erstes" }, true, MELDUNG_EIGEN.gespeichert);
  assert.deepEqual(s.lieder, { "4-auf": ["Erstes"] });
  pruefe({ art: "dazu", platz: "4-auf", text: "   " }, false, MELDUNG_EIGEN.leer);
  pruefe({ art: "dazu", platz: "4-auf" }, false, MELDUNG_EIGEN.leer);
  pruefe({ art: "dazu", platz: "4-auf", text: "x".repeat(LIED_MAX + 1) }, false, MELDUNG_EIGEN.lang);
  pruefe({ art: "dazu", platz: "4-auf", text: "a\u0007b" }, false, MELDUNG_EIGEN.zeichen);
  pruefe({ art: "dazu", platz: "4-auf", text: "ERSTES" }, false, MELDUNG_EIGEN.doppelt);
  pruefe({ art: "dazu", platz: "4-auf", text: "Zweites" }, true, MELDUNG_EIGEN.gespeichert);
  pruefe({ art: "dazu", platz: "4-auf", text: "Drittes" }, true, MELDUNG_EIGEN.gespeichert);
  pruefe({ art: "dazu", platz: "4-auf", text: "Viertes" }, false, MELDUNG_EIGEN.voll);
  for (const platz of ["13-auf", "4-hoch", "", undefined, "__proto__"]) pruefe({ art: "dazu", platz, text: "Lied" }, false, "");
  // entfernen: Index als Zahl und als Ziffernfolge aus data-lied-weg
  pruefe({ art: "weg", platz: "4-auf", index: "1" }, true, MELDUNG_EIGEN.entfernt);
  assert.deepEqual(s.lieder, { "4-auf": ["Erstes", "Drittes"] });
  pruefe({ art: "weg", platz: "4-auf", index: 1 }, true, MELDUNG_EIGEN.entfernt);
  for (const index of [5, -1, "x", "1.5", 0.5, undefined, "", " 0"]) pruefe({ art: "weg", platz: "4-auf", index }, false, "");
  pruefe({ art: "weg", platz: "5-auf", index: 0 }, false, "");
  pruefe({ art: "weg", platz: "13-auf", index: 0 }, false, "");
  pruefe({ art: "weg", platz: "4-auf", index: 0 }, true, MELDUNG_EIGEN.entfernt);
  assert.equal("lieder" in s, false, "ohne Beispiel verschwindet das Feld");
  for (const a of [{ art: "neu", platz: "4-auf", text: "x" }, {}, undefined]) pruefe(a, false, "");
  // jeder Grund mit Meldung kam vor
  for (const g of GRUENDE) assert.ok(gesehen.has(MELDUNG_EIGEN[g]), g);
  for (const m of [MELDUNG_EIGEN.gespeichert, MELDUNG_EIGEN.entfernt, ""]) assert.ok(gesehen.has(m), m);
  // nichts außer lieder ändert sich (Z7 im Kleinen)
  const a = fresh(), b = fresh();
  aktion(b, { art: "dazu", platz: "1-auf", text: "x" });
  delete b.lieder;
  assert.deepEqual(b, a);
});

test("Prüfung Fable AP 3, C7: aktion mit null, undefined oder einem Wert ohne art – keine Meldung, Stand unverändert, nichts wirft", () => {
  const s = fresh();
  fuegeHinzu(s, "4-auf", "Erstes");
  const vorher = JSON.stringify(s);
  for (const a of [null, undefined, 0, "", "dazu", 5, false]) {
    assert.deepEqual(aktion(s, a), { ok: false, meldung: "", melden: false }, String(a));
    assert.equal(meldeZeile("Gespeichert.", aktion(s, a)), "Gespeichert.");
  }
  assert.deepEqual(aktion(s), { ok: false, meldung: "", melden: false });
  assert.equal(JSON.stringify(s), vorher);
});

test("Prüfung Fable AP 3, C7: blockZeile lässt einen Platz ohne Lied und ein Lied mit toeneAb null aus; liedBlock ist genau die Folge der Zeilen", () => {
  const c1 = N("C", 4), ces1 = N("C", 4, -1);
  for (const k of IV_KEYS) {
    assert.equal(blockZeile(k, c1, VOLL, null), "", `${k}: kein Lied`);
    assert.equal(blockZeile(k, c1, undefined, null), "", `${k}: kein Lied, ohne Stand`);
  }
  // Kommt ein Vogel (erstes Lied von 1-auf) auf ces' bräuchte ein Doppel-♭ (test/lieder.test.js) → Zeile fällt aus
  const vogel = erstesLied("1-auf");
  assert.equal(toeneAb(vogel, ces1), null);
  for (const k of IV_KEYS) assert.equal(blockZeile(k, ces1, VOLL, vogel), "", `${k}: toeneAb null`);
  // mit Lied und brauchbarem Anfangston: eine Zeile
  for (const k of IV_KEYS) assert.match(blockZeile(k, c1, VOLL), /^<li class="lied-block-zeile">[\s\S]*<\/li>$/, k);
  // liedBlock setzt sich genau aus blockZeile je Intervall der Stufe zusammen (ohne und mit Stand, jede Aufgabe)
  for (const no of LIED_STUFEN) {
    for (const it of [undefined, ...vorrat(no)]) {
      for (const st of [undefined, VOLL]) {
        const s0 = beispielStart(it);
        const zeilen = blockKeys(no).map((k) => blockZeile(k, s0, st)).join("");
        const b = liedBlock(no, it, st);
        assert.ok(zeilen.length > 0);
        const ul = '<ul class="lied-block-liste">';
        assert.equal(b.slice(b.indexOf(ul) + ul.length, b.indexOf("</ul>")), zeilen);
      }
    }
  }
});

test("meldeZeile: ohne Ergebnis oder ohne melden bleibt der alte Text", () => {
  assert.equal(meldeZeile("Gespeichert.", undefined), "Gespeichert.");
  assert.equal(meldeZeile("Gespeichert.", { melden: false, meldung: "" }), "Gespeichert.");
  assert.equal(meldeZeile("", { melden: true, meldung: "Entfernt." }), "Entfernt.");
});

test("Prüfung Fable AP 3, C4: jedes aria-labelledby, aria-describedby und aria-controls zeigt auf eine id im selben HTML (Tafel, eigeneHtml, Block; leeres, teilweise gefülltes, volles lieder)", () => {
  const TEIL = fresh();
  PLAETZE.forEach((p, i) => { for (let j = 0; j < i % (LIED_JE_PLATZ + 1); j++) assert.equal(fuegeHinzu(TEIL, p.id, `T${j} ${p.id}`).ok, true); });
  assert.ok(TEIL.lieder && Object.keys(TEIL.lieder).length < PLAETZE.length);
  const staende = [undefined, fresh(), TEIL, VOLL];
  const htmls = [];
  for (const st of staende) {
    htmls.push(tafelHtml(st), tafelHtml(st, { speicher: "mebis" }));
    for (const p of PLAETZE) htmls.push(eigeneHtml(st, p.id));
    for (const no of LIED_STUFEN) htmls.push(liedBlock(no, undefined, st), ...vorrat(no).map((it) => liedBlock(no, it, st)));
  }
  let refs = 0;
  for (const html of htmls) {
    const ids = new Set([...html.matchAll(/\sid="([^"]*)"/g)].map((m) => m[1]));
    for (const m of html.matchAll(/\saria-(labelledby|describedby|controls)="([^"]*)"/g)) {
      const ziele = m[2].trim().split(/\s+/);
      assert.ok(ziele.length >= 1 && ziele[0] !== "", `aria-${m[1]} leer`);
      for (const z of ziele) { refs++; assert.ok(ids.has(z), `aria-${m[1]} → #${z} fehlt`); }
    }
  }
  // je Tafel 24 Plätze × (labelledby 1 + describedby 2 + controls 1 + describedby der Knöpfe „Eigenes Beispiel“ und
  // „Hinzufügen“ 2) – geändert (Prüfung Fable AP 4, C6): 6 statt 4 Verweise je Platz
  assert.equal(refs, staende.length * 2 * PLAETZE.length * 6);
});

/* ---------- Texte: Wortliste, kombinierende Zeichen ---------- */

const ALLES = () => [tafelHtml(), tafelHtml(VOLL, { speicher: "mebis" }), ...LIED_STUFEN.flatMap((no) => vorrat(no).map((it) => liedBlock(no, it, VOLL))),
  ...Object.values(TEXTE), ...Object.values(VERMERK), ...Object.values(MELDUNG_EIGEN)];

test("Wortliste (PLAN Abschnitt 10) über alle Texte und das ganze HTML des Moduls; kein kombinierendes Zeichen (test/glyphen.test.js)", () => {
  for (const t of ALLES()) {
    const klein = t.toLowerCase();
    for (const w of WORTLISTE) assert.ok(!klein.includes(w), `${w} in ${t.slice(0, 80)}`);
    assert.ok(!/\p{M}/u.test(t), `kombinierendes Zeichen in ${t.slice(0, 80)}`);
  }
  // auch der Quelltext ohne Kommentare (wie test/texte.test.js)
  const code = QUELLE.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
  assert.ok(!/nachhilfe|therapie|champion|mühelos|revolutionier|begabung|fehler|falsch|(?<!noten)held/i.test(code));
  // Texte wörtlich wie PLAN Abschnitt 10 (Auswahl, die anderen in den Tests oben)
  assert.equal(TEXTE.gruppeQuinte, "Bis zur Quinte");
  assert.equal(TEXTE.eigeneTitel, "Deine Beispiele");
  assert.equal(TEXTE.eigenesBeispiel, "Eigenes Beispiel");
  assert.equal(TEXTE.blockTitel, "Merkhilfe: Liedanfänge");
  assert.ok(Object.isFrozen(TEXTE) && Object.isFrozen(VERMERK));
});

/* ---------- CSS ---------- */

test("CSS „Liedanfänge“: genau ein Abschnitt nach „Kadenz“, vor „Hören 2: Vorführung“; nur lied-Klassen, Farben nur über Tokens; jede lied-Klasse des Moduls hat eine Regel und umgekehrt; Knöpfe 44 px, Feld 16 px", () => {
  const kopf = "/* ===== Liedanfänge (", a = CSS.indexOf(kopf);
  assert.equal(CSS.split(kopf).length, 2, "genau ein Abschnitt");
  assert.ok(a > CSS.indexOf("/* ===== Kadenz ("), "nach „Kadenz“");
  assert.ok(a < CSS.indexOf("/* ===== Hören 2: Vorführung ("), "vor „Hören 2: Vorführung“");
  assert.equal(CSS.indexOf("/* =====", a + 10), CSS.indexOf("/* ===== Hören 2: Vorführung ("), "direkt davor");
  const body = CSS.slice(CSS.indexOf("*/", a) + 2, CSS.indexOf("/* =====", a + 10)).replace(/\/\*[\s\S]*?\*\//g, "");
  const klassen = [...new Set([...body.matchAll(/\.([a-zA-Z_][\w-]*)/g)].map((m) => m[1]))];
  for (const c of klassen) assert.ok(c.startsWith("lied-"), c);
  assert.doesNotMatch(body, /#[0-9a-f]{3,8}\b|\b(rgba?|hsla?)\(/i);
  // Prüfung Fable AP 3, C3: jeder Wert einer Farb-Eigenschaft (color, background…, border…, outline…) nur über
  // var(--…); erlaubt sind daneben nur Breiten (0, ⟨n⟩px) und Linienarten (solid, dashed, dotted) sowie „none“/„0“ für
  // die ganze Linie bzw. den Hintergrund. transparent, inherit, currentColor und benannte Farben (gray, …) sind nicht
  // erlaubt: der Abschnitt braucht sie nicht, jede Farbe kommt aus den Tokens (hell und dunkel).
  const FARBE = /^(color|background(-color)?|border(-(top|right|bottom|left|block|inline)(-(start|end))?)?(-color)?|outline(-color)?|text-decoration(-color)?|caret-color|accent-color|fill|stroke|box-shadow|column-rule(-color)?)$/;
  let farbWerte = 0;
  for (const r of body.matchAll(/\{([^}]*)\}/g)) {
    for (const d of r[1].split(";")) {
      const i = d.indexOf(":");
      if (i < 0) continue;
      const prop = d.slice(0, i).trim().toLowerCase(), wert = d.slice(i + 1).trim().replace(/\s*!important$/, "");
      if (!FARBE.test(prop)) continue;
      farbWerte++;
      if (/^(none|0)$/.test(wert) && /^(background|border|outline|box-shadow)/.test(prop)) continue;
      assert.match(wert, /var\(--[\w-]+\)/, `${prop}: ${wert} ohne Token`);
      const rest = wert.replace(/var\(--[\w-]+\)/g, " ").split(/\s+/).filter(Boolean);
      for (const w of rest) assert.match(w, /^(0|\d+(\.\d+)?px|solid|dashed|dotted)$/, `${prop}: ${wert} – „${w}“`);
    }
  }
  assert.ok(farbWerte >= 8, `Farbwerte im Abschnitt: ${farbWerte}`);
  // Prüfung Fable AP 3, C5: .lied-form hat keine eigene [hidden]-Regel; das verborgene Formular schließt die globale
  // Regel [hidden] { display: none !important; } (überstimmt display: flex von .lied-form)
  assert.doesNotMatch(body, /\[hidden\]/);
  assert.match(CSS, /(^|\n)\[hidden\] \{ display: none !important; \}/);
  for (const v of body.matchAll(/var\(--([\w-]+)\)/g)) assert.ok(new RegExp(`--${v[1]}\\s*:`).test(CSS), `Token --${v[1]}`);
  // Klassen im HTML des Moduls (aus class="…" von Tafel, Block und eigeneHtml mit Beispielen)
  const html = [tafelHtml(VOLL), liedBlock(5, undefined, VOLL), liedBlock(7, undefined, VOLL)].join("");
  const benutzt = [...new Set([...html.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/)).filter((c) => c.startsWith("lied-")))];
  assert.ok(benutzt.length >= 20, String(benutzt.length));
  for (const c of benutzt) assert.ok(new RegExp(`\\.${c}(?![\\w-])`).test(body), `Regel für .${c}`);
  for (const c of klassen) assert.ok(benutzt.includes(c), `.${c} wird benutzt`);
  // Abspielknöpfe in Tafel und Block mindestens 44 × 44 px; Feld mindestens 16 px
  const regel = /([^{}]*\.lied-tafel \[data-play\][^{}]*)\{([^}]*)\}/.exec(body);
  assert.ok(regel && /\.lied-block \[data-play\]/.test(regel[1]));
  for (const p of ["min-height", "min-width"]) assert.ok(+new RegExp(`${p}:\\s*(\\d+)px`).exec(regel[2])[1] >= 44, p);
  const feld = /\.lied-feld \{([^}]*)\}/.exec(body)[1];
  assert.ok(+/font-size:\s*(\d+)px/.exec(feld)[1] >= 16);
});

/* ---------- sw.js und mebis-paket.js ---------- */

test("sw.js PRECACHE und mebis-paket.js PAKET_DATEIEN: ./src/packs/hoeren-lieder.js genau einmal, direkt nach ./src/packs/hoeren.js", async () => {
  const { PAKET_DATEIEN } = await import("../../src/mebis-paket.js");
  const sw = readFileSync(new URL("sw.js", ROOT), "utf8");
  const block = sw.slice(sw.indexOf("const PRECACHE = ["), sw.indexOf("];", sw.indexOf("const PRECACHE = [")));
  const precache = [...block.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  for (const list of [precache, [...PAKET_DATEIEN]]) {
    assert.equal(list.filter((f) => f === "./src/packs/hoeren-lieder.js").length, 1);
    assert.equal(list.indexOf("./src/packs/hoeren-lieder.js"), list.indexOf("./src/packs/hoeren.js") + 1);
  }
});

/* ---------- AP 4: Kontext der Lerntafel und vorsichtige Variante (eigene Beispiele nicht im mebis-Lernpaket) ---------- */
import { tafelKontext, eigeneAn } from "../../src/packs/hoeren-lieder.js";
import { LIEDER_IN_MEBIS } from "../../src/scorm.js";

test("AP 4: eigeneAn – ohne mebis-Modus immer, im mebis-Modus nur mit liederInMebis true; Voreinstellung LIEDER_IN_MEBIS (false)", () => {
  assert.equal(LIEDER_IN_MEBIS, false);
  assert.equal(eigeneAn(false), true);
  assert.equal(eigeneAn(true), LIEDER_IN_MEBIS);
  assert.equal(eigeneAn(true), false);
  for (const x of [false, undefined, null, 1, "true"]) assert.equal(eigeneAn(true, x), false, String(x));
  assert.equal(eigeneAn(true, true), true);
  for (const x of [false, true]) assert.equal(eigeneAn(false, x), true);
});

test("AP 4: tafelKontext aus ctx.mebis – ohne mebis „geraet“ und eigene; im mebis-Modus Satz nach schreibbar(status) bei jedem STATUS, eigene nur mit true", () => {
  const st = fresh();
  assert.deepEqual(tafelKontext(st, null), { state: st, speicher: "geraet", eigene: true });
  assert.deepEqual(tafelKontext(st, undefined), { state: st, speicher: "geraet", eigene: true });
  for (const status of [...STATUS, undefined]) {
    for (const lim of [undefined, false, true]) {
      const k = tafelKontext(st, { sitzung: { status }, klasse: null }, ...(lim === undefined ? [] : [lim]));
      assert.equal(k.state, st);
      assert.equal(k.speicher, schreibbar(status) ? "mebis" : "keiner", String(status));
      assert.equal(k.eigene, lim === true, `${status} ${lim}`);
    }
  }
  // mebis-Modus ohne Sitzung (wie views/sichern.js mebisSpeichert): kein Satz
  assert.equal(tafelKontext(st, { sitzung: undefined, klasse: null }).speicher, "keiner");
  assert.equal(tafelKontext(st, {}).speicher, "keiner");
});

test("AP 4, vorsichtige Variante: tafelHtml mit eigene false – kein Feld, kein Knopf, keine Beispiele (auch mit vollem lieder), kein T9-Aufruf, kein T14/T15; T21 auf jedem leeren Platz, T22 einmal", () => {
  assert.equal(TEXTE.leerOhneEigene, "Hier steht kein Lied.");
  assert.equal(TEXTE.ohneEigene, "Im mebis-Lernpaket gibt es hier kein Feld für eigene Beispiele.");
  assert.ok(TEXTE.leer.startsWith(TEXTE.leerOhneEigene + " "), "T21 = erster Satz von T9");
  for (const state of [undefined, fresh(), VOLL]) {
    for (const speicher of [undefined, "geraet", "mebis", "keiner"]) {
      const html = tafelHtml(state, { speicher, eigene: false });
      for (const a of ["data-lied-feld", "data-lied-auf", "data-lied-dazu", "data-lied-weg", "data-lied-eigen", "data-lied-msg", "<input"]) assert.ok(!html.includes(a), a);
      assert.ok(!html.includes("Beispiel 1"), "kein eigener Text");
      assert.ok(!html.includes(TEXTE.eigeneTitel));
      assert.ok(!html.includes(TEXTE.leer));
      assert.ok(!html.includes(TEXTE.prueftNicht));
      assert.ok(!html.includes(TEXTE.speicherGeraet) && !html.includes(TEXTE.speicherMebis));
      assert.equal(html.split(TEXTE.ohneEigene).length - 1, 1);
      const pl = plaetzeIn(html);
      assert.equal(pl.length, 24);
      for (const [id, inner] of pl) {
        const leer = !LIEDER.some((l) => l.platz === id);
        assert.equal(inner.includes(`<p class="lied-leer">${TEXTE.leerOhneEigene}</p>`), leer, id);
      }
      // die Lieder bleiben: gleiche Liedzeilen und Knöpfe wie mit eigenen Beispielen
      assert.deepEqual(zeilenIn(html), zeilenIn(tafelHtml(undefined)));
    }
  }
  // eigene true oder fehlend: wie bisher (Feld je Platz)
  for (const eigene of [undefined, true, 1, "nein"]) assert.equal(tafelHtml(VOLL, { eigene }), tafelHtml(VOLL), String(eigene));
  // render des Kontexts reicht eigene durch
  assert.equal(liedTafel().render({ state: VOLL, speicher: "mebis", eigene: false }), tafelHtml(VOLL, { speicher: "mebis", eigene: false }));
  assert.equal(liedTafel().render(tafelKontext(VOLL, { sitzung: { status: "ok" } })), tafelHtml(VOLL, { speicher: "mebis", eigene: false }));
});

import { ariaLied as ariaLiedT } from "../../src/packs/hoeren-lieder.js";
import { esc } from "../../src/sprueche.js";

test("AP 4, vorsichtige Variante: kein zurückgestelltes Lied in Tafel (jede Fassung) und Block (jede Aufgabe von 5 und 7) – weder Titel noch Töne der Zeile", async () => {
  const { ALLE_LIEDER, ZURUECKGESTELLT } = await import("../../src/lieder.js");
  const weg = ALLE_LIEDER.filter((l) => ZURUECKGESTELLT.includes(l.id));
  assert.equal(weg.length, 2);
  const htmls = [];
  for (const state of [undefined, VOLL]) for (const opts of [{}, { speicher: "mebis" }, { eigene: false }]) htmls.push(tafelHtml(state, opts));
  for (const no of [5, 7]) for (const it of vorrat(no)) htmls.push(liedBlock(no, it), liedBlock(no, it, VOLL));
  for (const html of htmls) {
    for (const l of weg) {
      assert.ok(!html.includes(esc(l.titel)) && !html.includes(l.titel), l.id);
      assert.ok(!html.includes(esc(ariaLiedT(l))), l.id);
    }
  }
  // 12-auf: leer mit T9 (bzw. T21 ohne eigene Beispiele)
  const [, inner] = plaetzeIn(tafelHtml()).find(([id]) => id === "12-auf");
  assert.ok(inner.includes(TEXTE.leer) && zeilenIn(inner).length === 0);
});

/* ---------- Prüfung Fable AP 4, B1: Block der Hilfen im mebis-Lernpaket (ohne eigene Beispiele, Fuß T24) ---------- */
import { setzeMebisModus, mebisModusGesetzt, eigeneAn as eigeneAnB, tafelKontext as tafelKontextB } from "../../src/packs/hoeren-lieder.js";
import hoerenB from "../../src/packs/hoeren.js";

// Texte, die eigene Beispiele anbieten oder zeigen (T10, T11, T14, T15, T15-mebis, T17, T18)
const BIETET_EIGENE = [TEXTE.eigeneTitel, TEXTE.eigenesBeispiel, TEXTE.hinzufuegen, TEXTE.prueftNicht, TEXTE.speicherGeraet,
  TEXTE.speicherMebis, `${TEXTE.einBeispiel}:`, `${TEXTE.mehrBeispiele}:`, TEXTE.blockFuss];

test("B1: T24 „Mehr Lieder: Lernen → Hören.“; setzeMebisModus nur mit true, Voreinstellung kein mebis-Modus; app.js setzt ihn aus MEBIS", () => {
  assert.equal(TEXTE.blockFussOhneEigene, "Mehr Lieder: Lernen → Hören.");
  assert.equal(mebisModusGesetzt(), false);
  try {
    for (const [x, soll] of [[true, true], [1, false], ["true", false], [false, false], [undefined, false]]) {
      setzeMebisModus(x); assert.equal(mebisModusGesetzt(), soll, String(x));
    }
  } finally { setzeMebisModus(false); }
  const app = readFileSync(new URL("src/app.js", ROOT), "utf8");
  const def = app.indexOf('const MEBIS = document.documentElement.dataset.modus === "mebis";');
  const ruf = app.indexOf("setzeMebisModus(MEBIS);");
  assert.ok(def > 0 && ruf > def, "app.js: setzeMebisModus(MEBIS) gleich nach MEBIS");
  assert.equal(app.split("setzeMebisModus(").length - 1, 1);
});

test("B1: im mebis-Modus mit LIEDER_IN_MEBIS false nennen weder Block (jede Aufgabe von 5 und 7, über helpTable) noch Tafel ein eigenes Beispiel oder bieten es an; mit true wie vorher", () => {
  const blocks = (state, eigene) => [5, 7].flatMap((no) => vorrat(no).map((it) => (eigene === undefined
    ? hoerenB.levels[no - 1].helpTable({ q: { item: it }, state })
    : liedBlock(no, it, state, eigene))));
  const ohneMebis = blocks(VOLL);
  try {
    setzeMebisModus(true);
    assert.equal(eigeneAnB(true), false);
    const html = [...blocks(VOLL), tafelHtml(VOLL, tafelKontextB(VOLL, { sitzung: { status: "ok" } }))];
    for (const h of html) {
      assert.ok(!h.includes("Beispiel 1"), "kein eigener Text");
      for (const t of BIETET_EIGENE) assert.ok(!h.includes(t), t);
    }
    for (const h of blocks(VOLL)) assert.ok(h.includes(TEXTE.blockFussOhneEigene));
    // ohne Stand dasselbe HTML wie mit vollem Stand (der Stand wird nicht gelesen)
    assert.deepEqual(blocks(VOLL), blocks(undefined));
    // Fall „zurück zum Plan“ (liederInMebis true): Block mit eigenen Beispielen und T18 wie ohne mebis-Modus
    const mitTrue = blocks(VOLL, eigeneAnB(true, true));
    assert.equal(mitTrue.length, ohneMebis.length);
    for (let i = 0; i < mitTrue.length; i++) assert.ok(ohneMebis[i].endsWith(mitTrue[i]));
    assert.ok(mitTrue.every((h) => h.includes(TEXTE.blockFuss) && h.includes("Beispiel 1")));
  } finally { setzeMebisModus(false); }
  // ohne mebis-Modus unverändert: eigene Beispiele und T18
  assert.ok(ohneMebis.every((h) => h.includes(TEXTE.blockFuss) && h.includes("Beispiel 1") && !h.includes(TEXTE.blockFussOhneEigene)));
  assert.deepEqual(blocks(VOLL), ohneMebis);
});

/* ---------- Korrektur-AP (31.12.2026): K4 – voller Platz lädt nicht mehr zum Eintragen ein ---------- */
import { platzVoll, leerSatz } from "../../src/packs/hoeren-lieder.js";

test("Korrektur-AP, K4: platzVoll und leerSatz je Zahl eigener Beispiele (0 bis LIED_JE_PLATZ) und Platz; nur vorhandene Texte (T9, T21)", () => {
  for (const p of PLAETZE) {
    for (let n = 0; n <= LIED_JE_PLATZ; n++) {
      const s = fresh();
      for (let i = 0; i < n; i++) assert.equal(fuegeHinzu(s, p.id, `Lied ${i}`).ok, true);
      assert.equal(platzVoll(s, p.id), n === LIED_JE_PLATZ, `${p.id} ${n}`);
      assert.equal(leerSatz(s, p.id), n === LIED_JE_PLATZ ? TEXTE.leerOhneEigene : TEXTE.leer, `${p.id} ${n}`);
      // die anderen Plätze bleiben leer und laden weiter ein
      for (const q of PLAETZE) if (q.id !== p.id) assert.equal(leerSatz(s, q.id), TEXTE.leer);
    }
  }
  for (const st of [undefined, null, {}, fresh(), { ...fresh(), lieder: "x" }]) assert.equal(platzVoll(st, "6-auf"), false);
  // nur die zwei vorhandenen Sätze, kein neuer Wortlaut
  assert.deepEqual(new Set(PLAETZE.flatMap((p) => [leerSatz(VOLL, p.id), leerSatz(fresh(), p.id)])), new Set([TEXTE.leer, TEXTE.leerOhneEigene]));
});

test("Korrektur-AP, K4: aktion „auf“ – voller Platz: ok false und die Meldung „voll“ aus T12 (melden), sonst ok ohne Meldung; der Stand bleibt unverändert", () => {
  const s = fresh();
  const p = "6-auf";
  for (let n = 0; n <= LIED_JE_PLATZ; n++) {
    const alt = JSON.stringify(s);
    const r = aktion(s, { art: "auf", platz: p });
    assert.equal(JSON.stringify(s), alt, `${n}: Stand unverändert`);
    if (n === LIED_JE_PLATZ) assert.deepEqual(r, { ok: false, meldung: MELDUNG_EIGEN.voll, melden: true });
    else assert.deepEqual(r, { ok: true, meldung: "", melden: false });
    assert.equal(meldeZeile("stehend", r), n === LIED_JE_PLATZ ? MELDUNG_EIGEN.voll : "stehend");
    if (n < LIED_JE_PLATZ) assert.equal(fuegeHinzu(s, p, `Lied ${n}`).ok, true);
  }
  // dieselbe Meldung wie nach einem vierten getippten Text
  assert.equal(aktion(s, { art: "auf", platz: p }).meldung, aktion(structuredClone(s), { art: "dazu", platz: p, text: "Viertes" }).meldung);
  // unbekannter Platz: wie ein leerer (nichts zu melden)
  for (const platz of ["13-auf", "", undefined]) assert.deepEqual(aktion(s, { art: "auf", platz }), { ok: true, meldung: "", melden: false });
  // jeder volle Platz der Probe
  for (const q of PLAETZE) assert.equal(aktion(VOLL, { art: "auf", platz: q.id }).ok, false, q.id);
});
