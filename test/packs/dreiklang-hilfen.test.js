// Hilfen zum Aufklappen im Paket „Dreiklänge“ (src/packs/dreiklang-hilfen.js), endgültige Form aus Welle 13,
// Schritt 4: jede Tabelle gegen music.js bzw. den Rechenkern (TRIAD_TYPES, DEGREE_TYPES, INVERSION_LABELS,
// Terzenreihe = jeder zweite Stammton, Stellungen des Dominantseptakkords gegen ueberBass an allen 15 Akkorden),
// keine Hilfe hängt von der Aufgabe ab oder hebt etwas hervor, Klassen nur mit dk-hilfe- (dazu die Klassen der
// Kästchenzeile aus grid.js in der Terzenreihe).
import { test } from "node:test";
import assert from "node:assert/strict";
import * as hilfen from "../../src/packs/dreiklang-hilfen.js";
import dreiklang from "../../src/packs/dreiklang.js";
import { INVERSION_LABELS, D7_LABELS, DEGREE_TYPES, TYPE_NAMES, TYPEN_ALLE, d7, ueberBass, stellung, vorrat } from "../../src/packs/dreiklang-kern.js";
import { TRIAD_TYPES, ROMAN, MAJOR_KEYS, LETTERS, N, gName, midi } from "../../src/music.js";
import { helpsHtml } from "../../src/engine.js";
import { VZ_WERTE } from "../../src/klasse.js";

// geändert (Welle Kadenz, AP 3): dazu leittonHilfe, damit die Prüfungen über alle Hilfen auch sie erfassen
const ALLE = ["terzTabelle", "typenTabelle", "stellungTabelle", "terzenreihe", "stufenTabelle", "symbolZeile", "leittonHilfe", "d7StellungTabelle", "d7TerzenZeile"];
// sichtbarer Text einer Zelle bzw. eines Stücks HTML (Tags weg, Leerraum zusammengefasst)
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
// Zeilen einer Tabelle: je <tr> die Texte von <th>/<td>
const zeilen = (h) => [...h.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((m) => [...m[1].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map((c) => text(c[1])));
const tbody = (h) => h.slice(h.indexOf("<tbody>"));
const thead = (h) => (h.includes("<thead>") ? zeilen(h.slice(h.indexOf("<thead>"), h.indexOf("</thead>")))[0] : null);

test("Exporte: endgültige Namen, gültiges HTML ohne feste Farben, gleiche Ausgabe bei jedem Aufruf", () => {
  for (const f of ALLE) {
    assert.equal(typeof hilfen[f], "function", f);
    const h = hilfen[f]();
    assert.ok(typeof h === "string" && h.startsWith("<"), f);
    assert.ok(!/#[0-9a-f]{3,6}\b|rgb\(|style=/i.test(h), `${f}: Farben nur über Tokens, kein style`);
    assert.equal(hilfen[f](), h, f);
    // öffnende und schließende Tags gehen auf
    for (const tag of ["table", "tr", "td", "th", "p", "div", "span", "thead", "tbody", "details", "summary"]) {
      const auf = (h.match(new RegExp(`<${tag}[\\s>]`, "g")) || []).length, zu = (h.match(new RegExp(`</${tag}>`, "g")) || []).length;
      assert.equal(auf, zu, `${f}: <${tag}>`);
    }
  }
});

test("Klassen: nur dk-hilfe-, in der Terzenreihe dazu die Kästchenzeile aus grid.js (tt …)", () => {
  for (const f of ALLE) {
    const cls = [...hilfen[f]().matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/)).filter(Boolean);
    assert.ok(cls.length > 0, f);
    const erlaubt = f === "terzenreihe" ? ["tt", "tt-label", "tt-cell", "tt-box"] : [];
    for (const c of cls) assert.ok(c.startsWith("dk-hilfe-") || erlaubt.includes(c), `${f}: .${c}`);
  }
});

test("Keine Hilfe hebt etwas hervor: keine Klassen der Denkschritte oder Treffer (hi, hit, ref, s1, mark)", () => {
  for (const f of ALLE) {
    const cls = [...hilfen[f]().matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/));
    for (const c of ["hi", "hit", "ref", "s1", "s2", "mark", "fam"]) assert.ok(!cls.includes(c), `${f}: ${c}`);
    assert.ok(!/step1|step2/.test(hilfen[f]()), f);
  }
});

test("Terz-Tabelle: große Terz 4, kleine Terz 3 Halbtöne (aus TRIAD_TYPES)", () => {
  const h = hilfen.terzTabelle();
  assert.deepEqual(zeilen(h), [["große Terz", "4 Halbtöne"], ["kleine Terz", "3 Halbtöne"]]);
  // gegen music.js: Dur = große + kleine Terz, Quinte 7
  assert.deepEqual(TRIAD_TYPES.dur.steps, [4, 3]);
});

test("Typen-Tabelle: je Typ Terzen von unten und Halbtöne aus TRIAD_TYPES, nur die verlangten Typen in ihrer Reihenfolge", () => {
  const wort = { 4: "groß", 3: "klein" };
  for (const types of [["dur", "moll"], TYPEN_ALLE, Object.keys(TRIAD_TYPES)]) {
    const h = hilfen.typenTabelle(types);
    assert.deepEqual(thead(h), ["Dreiklang", "Terzen von unten", "Halbtöne"]);
    const want = types.map((t) => {
      const [a, b] = TRIAD_TYPES[t].steps;
      return [TYPE_NAMES[t], `${wort[a]} – ${wort[b]}`, `${a} + ${b}`];
    });
    assert.deepEqual(zeilen(tbody(h)), want);
  }
  // die vier Typen wie im Plan (Abschnitt 3)
  assert.deepEqual(zeilen(tbody(hilfen.typenTabelle(TYPEN_ALLE))), [
    ["Dur", "groß – klein", "4 + 3"], ["Moll", "klein – groß", "3 + 4"], ["vermindert", "klein – klein", "3 + 3"], ["übermäßig", "groß – groß", "4 + 4"]]);
  // Halbtöne von Ton zu Ton an echten Dreiklängen aus music.js nachgezählt (Grundton C)
  for (const t of TYPEN_ALLE) {
    const ns = TRIAD_TYPES[t].steps.reduce((acc, s) => [...acc, acc[acc.length - 1] + s], [midi(N("C", 4))]);
    assert.deepEqual([ns[1] - ns[0], ns[2] - ns[1]], TRIAD_TYPES[t].steps, t);
  }
});

test("Stellungs-Tabelle der Dreiklänge: Intervalle über dem tiefsten Ton → INVERSION_LABELS, an jeder Aufgabe der Stufe 5 nachgerechnet", () => {
  const h = hilfen.stellungTabelle();
  assert.deepEqual(thead(h), ["über dem tiefsten Ton", "Stellung"]);
  assert.deepEqual(zeilen(tbody(h)), INVERSION_LABELS.map((l, i) => [hilfen.UEBER_DREIKLANG[i], l]));
  const ZAHL = { "Terz und Quinte": [3, 5], "Terz und Sexte": [3, 6], "Quarte und Sexte": [4, 6] };
  for (const it of vorrat(5)) assert.deepEqual(ueberBass(it.notes), ZAHL[hilfen.UEBER_DREIKLANG[it.inv]], `${it.notes.map(gName)}`);
});

test("Terzenreihe: jeder zweite Stammton ab C, acht Kästchen, keine Beschriftung", () => {
  assert.deepEqual(hilfen.TERZENREIHE, [...LETTERS, ...LETTERS, ...LETTERS].filter((_, i) => i % 2 === 0).slice(0, 8));
  assert.deepEqual(hilfen.TERZENREIHE, ["C", "E", "G", "H", "D", "F", "A", "C"]);
  const h = hilfen.terzenreihe();
  assert.deepEqual([...h.matchAll(/class="tt-box">([^<]*)</g)].map((m) => m[1]), hilfen.TERZENREIHE);
  assert.ok(text(h).startsWith("Terzenreihe: die Stammtöne im Terzabstand"));
  // je zwei Nachbarn eine Terz (zwei Stammtöne weiter)
  hilfen.TERZENREIHE.slice(1).forEach((l, i) => assert.equal((LETTERS.indexOf(l) - LETTERS.indexOf(hilfen.TERZENREIHE[i]) + 7) % 7, 2));
});

test("Stufen-Tabelle (gedreht): I bis VII mit DEGREE_TYPES, Hauptstufen I, IV, V hinterlegt; an jeder Dur-Tonart nachgerechnet", () => {
  const h = hilfen.stufenTabelle();
  assert.deepEqual(thead(h.slice(h.indexOf("<table"))), ["Stufe", "Dreiklang"]);
  assert.deepEqual(zeilen(tbody(h)), ROMAN.map((r, i) => [r, TYPE_NAMES[DEGREE_TYPES[i]]]));
  assert.deepEqual(zeilen(tbody(h)).map((z) => z[1]), ["Dur", "Moll", "Moll", "Dur", "Dur", "Moll", "vermindert"]);
  const rows = [...tbody(h).matchAll(/<tr([^>]*)>/g)].map((m) => m[1].includes("dk-hilfe-haupt"));
  assert.deepEqual(rows, [true, false, false, true, true, false, false]);
  // Kopf nach Abschnitt 13, Punkt 5 a: die VII. Stufe ohne Zuordnung
  const cap = text(h.slice(0, h.indexOf("<table")));
  assert.equal(cap, "Hauptstufen: I, IV, V (hinterlegt) Nebenstufen: II, III, VI");
  assert.ok(!cap.includes("VII"));
  // Hauptstufen = genau die Dur-Dreiklänge, gegen die Stufendreiklänge aller Dur-Tonarten (Vorrat der Stufe 9 bei vz 7)
  for (const it of vorrat(9, 7)) assert.equal(it.type, DEGREE_TYPES[it.deg - 1], `${it.k.name} ${it.deg}`);
  assert.deepEqual(DEGREE_TYPES.map((t, i) => (t === "dur" ? i : -1)).filter((i) => i >= 0), [...hilfen.HAUPTSTUFEN]);
});

test("Dominantseptakkord: Terzen-Zeile und Symbol-Zeile aus d7 gerechnet", () => {
  assert.equal(text(hilfen.d7TerzenZeile()), "Dominantseptakkord: groß – klein – klein");
  assert.equal(text(hilfen.symbolZeile()), "G7 = Dominantseptakkord auf G (G – H – D – F) Der Grundton ist die V. Stufe der Tonart.");
  // groß – klein – klein in allen 15 Dur-Tonarten
  for (const k of MAJOR_KEYS) {
    const m = d7(k).map(midi);
    assert.deepEqual([m[1] - m[0], m[2] - m[1], m[3] - m[2]], [4, 3, 3], k.name);
  }
});

test("Stellungs-Tabelle des Dominantseptakkords: Namen aus D7_LABELS, Intervalle über dem tiefsten Ton gegen ueberBass an allen 15 Akkorden", () => {
  const h = hilfen.d7StellungTabelle();
  assert.deepEqual(thead(h), ["im Akkord", "Stellung", "über dem tiefsten Ton"]);
  const z = zeilen(tbody(h));
  assert.deepEqual(z.map((r) => r[0]), ["Grundton unten", "Terz unten", "Quinte unten", "Septime unten"]);
  assert.deepEqual(z.map((r) => r[1]), D7_LABELS);
  // auf dem Handy steht „über dem tiefsten Ton“ hinter den Intervallen (die Kopfzeile ist dort ausgeblendet)
  assert.deepEqual(z.map((r) => r[2]), hilfen.D7_UEBER.map((u) => `${u} über dem tiefsten Ton`));
  // Nachgerechnet: jede Stellung jedes der 15 Akkorde (aus d7, nicht aus dem Vorrat): die genannten Intervalle
  // stehen über dem tiefsten Ton, und die Grundstellung hat genau Terz, Quinte, Septime
  const ZAHL = { Terz: 3, Quarte: 4, Quinte: 5, Sexte: 6, Septime: 7, Sekunde: 2 };
  for (const k of MAJOR_KEYS) {
    const t = d7(k);
    for (let inv = 0; inv < 4; inv++) {
      const ns = [...t.slice(inv), ...t.slice(0, inv).map((n) => N(n.letter, n.octave + 1, n.acc))];
      assert.equal(stellung(ns), inv, `${k.name} ${inv}`);
      const ueber = ueberBass(ns), genannt = hilfen.D7_UEBER[inv].split(/, | und /).map((w) => ZAHL[w]);
      for (const g of genannt) assert.ok(ueber.includes(g), `${k.name} ${D7_LABELS[inv]}: ${g} in ${ueber}`);
      if (inv === 0) assert.deepEqual(ueber, [3, 5, 7]);
      // „… unten“: der tiefste Ton ist Grundton, Terz, Quinte bzw. Septime
      assert.equal(gName(ns[0]), gName(t[inv]));
    }
  }
});

test("Keine Hilfe hängt von der Aufgabe ab: Tabelle der Engine-Hilfen gleich über viele Aufgaben jeder Stufe und jedes vz", () => {
  for (const l of dreiklang.levels.filter((x) => x.helps)) {
    const tab = l.helpTable();
    let prev = null;
    for (const vz of VZ_WERTE) for (let i = 0; i < 40; i++) {
      prev = l.question(prev, { state: vz === 4 ? undefined : { klasse: { jahrgang: 7, vz } } });
      const h = helpsHtml(l, prev);
      assert.ok(h.includes(tab), l.id);
      // ohne Klaviatur ist das ganze HTML gleich
      if (!l.helps.includes("klaviatur")) assert.equal(h, helpsHtml(l, l.question(null)), l.id);
    }
  }
});

/* ---------- Welle Kadenz, AP 3: Leitton-Hilfe der Stufe 13 (PLAN Welle Kadenz, Abschnitt 9; Zusage Z11) ---------- */

// Tonnamen als ganze Wörter (alle 35 Namen aus gName, auch mit Doppelvorzeichen) und Namen der 15 Dur-Tonarten.
// geändert (Welle Kadenz, AP 4, Prüfung AP 3 C1): dazu die Namen in Kleinschreibung (h, c, fis, es …), wie Tonnamen in
// Sätzen oft stehen („Terz h → c“); ausgenommen „des“, das im Text als Artikel steht („Die Terz des
// Dominantseptakkords“). Nur verschärft: alles, was vorher auffiel, fällt weiter auf.
const TONNAMEN = LETTERS.flatMap((l) => [-2, -1, 0, 1, 2].map((a) => gName(N(l, 4, a))));
const KLEIN = TONNAMEN.map((x) => x.toLowerCase()).filter((x) => x !== "des");
const nenntTon = (t) => [...new Set([...TONNAMEN, ...KLEIN])].filter((x) => new RegExp(`(^|[^\\p{L}])${x}([^\\p{L}]|$)`, "u").test(t));

test("Leitton-Hilfe: eigenes <details> zu Beginn zugeklappt, Titel und Sandras Satz mit Zusatz", () => {
  const h = hilfen.leittonHilfe();
  assert.match(h, /^<details class="dk-hilfe-leitton"><summary[^>]*>[^<]*<\/summary>[\s\S]*<\/details>$/);
  assert.ok(!/<details[^>]*\bopen\b/.test(h), "zu Beginn zugeklappt");
  assert.equal((h.match(/<details/g) || []).length, 1);
  assert.equal(text(h.match(/<summary[^>]*>([\s\S]*?)<\/summary>/)[1]), "Noch ein Weg: der Leitton");
  assert.equal(text(h), "Noch ein Weg: der Leitton Die Terz des Dominantseptakkords ist der Leitton – einen Halbton darüber liegt der Grundton der Tonart. Schreib ihn mit dem nächsten Notennamen.");
  // in der Hilfe der Stufe 13 nach der Symbol-Zeile, in keiner anderen Stufe
  const L13 = dreiklang.levels.find((l) => l.no === 13);
  assert.equal(L13.helpTable(), hilfen.symbolZeile() + h);
  for (const l of dreiklang.levels.filter((x) => x.helps && x.no !== 13)) assert.ok(!l.helpTable().includes("dk-hilfe-leitton"), l.id);
});

test("Z11: Leitton-Hilfe stimmt in allen 15 Dur-Tonarten und nennt keine Tonart, kein Symbol und keinen Ton", () => {
  // Ein Halbton über der Terz des Dominantseptakkords, auf dem nächsten Notennamen geschrieben, ist der Grundton der
  // Tonart (Buchstabe und Vorzeichen; Rechnung über midi, nicht über symbol)
  assert.equal(MAJOR_KEYS.length, 15);
  for (const k of MAJOR_KEYS) {
    const terz = d7(k)[1];
    const letter = LETTERS[(LETTERS.indexOf(terz.letter) + 1) % 7];
    const octave = terz.octave + (letter === "C" ? 1 : 0);
    const acc = midi(terz) + 1 - midi(N(letter, octave, 0));
    const leitZiel = N(letter, octave, acc);
    assert.equal(midi(leitZiel) - midi(terz), 1, k.name);
    assert.equal(leitZiel.letter, k.tonic.letter, k.name);
    assert.equal(leitZiel.acc, k.tonic.acc, k.name);
    assert.equal(gName(leitZiel), gName(k.tonic), k.name);
  }
  // Die Hilfe verrät nichts: kein Name einer der 15 Tonarten, kein Symbol „…7“, kein Ton
  const t = text(hilfen.leittonHilfe());
  for (const k of MAJOR_KEYS) assert.ok(!t.includes(k.name), k.name);
  assert.ok(!/Dur|Moll/.test(t), "kein Tongeschlecht");
  assert.ok(!/\d/.test(t), "keine Ziffer (kein Symbol wie G7)");
  assert.deepEqual(nenntTon(t), []);
  // Gegenprobe der Prüfung selbst: ein Beispiel mit Tonart fällt auf
  const bsp = `${t} Beispiel: G7, Terz H, darüber C → C-Dur.`;
  assert.ok(/\d/.test(bsp) && nenntTon(bsp).length > 0 && bsp.includes("C-Dur"));
  // geändert (Welle Kadenz, AP 4, C1): auch klein geschriebene Tonnamen fallen auf, der Artikel „des“ nicht
  assert.deepEqual(nenntTon(`${t} Terz h → c`).sort(), ["c", "h"]);
  assert.deepEqual(nenntTon("Die Terz des Akkords"), []);
  assert.deepEqual(nenntTon("darüber fis, dann es").sort(), ["es", "fis"]);
});
