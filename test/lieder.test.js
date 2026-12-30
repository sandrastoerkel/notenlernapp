// Liedanfänge als Merkhilfe (Welle „Liedanfänge“, AP 1; PLAN Abschnitte 2, 6 und 8): Daten in src/lieder.js und die
// Quellen-Doku docs/LIEDANFAENGE.md. Z2 „nichts aus dem Gedächtnis“: jede Zeile der Doku gleich dem Code, Halbtöne und
// Richtung jedes Paars aus music.js neu gerechnet; Tabelle Halbtöne → Stufen und Qualität gegen semitonesFor (C9);
// Zählung (Z9, Teil Daten); Versetzung toeneAb auf c' und g'; Erlaubt-Liste der Titel in der Doku (C10); Wortliste.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
// geändert (Welle Liedanfänge, AP 4, vorsichtige Variante): die Datentests (Z2, Doku, Abschrift der Liste, Vermerke, toeneAb, C10)
// laufen über alle 36 Datenzeilen – ALLE_LIEDER, hier unter dem bisherigen Namen LIEDER; was die App zeigt (ohne
// ZURUECKGESTELLT), heißt hier GEZEIGT (Tests „Zählung“ und „Platzreihenfolge“ und der Block am Ende).
import {
  PLAETZE, ALLE_LIEDER as LIEDER, LIEDER as GEZEIGT, ZURUECKGESTELLT, liederVon, erstesLied, platzVon, toeneAb, paarVon,
  LIED_MAX, LIED_JE_PLATZ, PLATZ_ID, brauchbareLieder, listeOk, liedTextOk,
} from "../src/lieder.js";
import { N, dia, midi, helm, same, semitonesFor, intervalLabel, intervalNumber, intervalQuality } from "../src/music.js";
import { RARE } from "../src/packs/hoeren-kern.js";

const doku = readFileSync(new URL("../docs/LIEDANFAENGE.md", import.meta.url), "utf8");
const quelltext = readFileSync(new URL("../src/lieder.js", import.meta.url), "utf8");
const zellen = (zeile) => zeile.split("|").slice(1, -1).map((c) => c.trim());

// Tabellen der Doku: Kopfzeile, Trennzeile, Zeilen
function tabellen(text) {
  const zeilen = text.split("\n"), out = [];
  for (let i = 0; i < zeilen.length; i++) {
    if (!zeilen[i].startsWith("|") || !(zeilen[i + 1] || "").startsWith("|---")) continue;
    const kopf = zellen(zeilen[i]), rows = [];
    let j = i + 2;
    for (; j < zeilen.length && zeilen[j].startsWith("|"); j++) rows.push(zellen(zeilen[j]));
    rows.forEach((r) => assert.equal(r.length, kopf.length, `Spaltenzahl: ${r.join(" | ")}`));
    out.push({ kopf, rows });
    i = j;
  }
  return out;
}
const TABELLEN = tabellen(doku);
const HAUPT = TABELLEN.find((t) => t.kopf[0] === "Nr." && t.kopf[1] === "id");
const spalte = (t, name) => { const i = t.kopf.indexOf(name); assert.ok(i >= 0, name); return i; };

/* ---------- PLAETZE ---------- */

// Tabelle aus dem Plan (Abschnitt 3, Planprüfung C9), hier unabhängig vom Modul hingeschrieben
const TABELLE_PLAN = {
  1: [2, "klein"], 2: [2, "groß"], 3: [3, "klein"], 4: [3, "groß"], 5: [4, "rein"], 7: [5, "rein"],
  8: [6, "klein"], 9: [6, "groß"], 10: [7, "klein"], 11: [7, "groß"], 12: [8, "rein"],
};

test("PLAETZE: 24 Plätze in fester Reihenfolge (Halbtöne 1–12, je auf, dann ab), Kennung nach PLATZ_ID", () => {
  assert.equal(PLAETZE.length, 24);
  const soll = [];
  for (let h = 1; h <= 12; h++) soll.push(`${h}-auf`, `${h}-ab`);
  assert.deepEqual(PLAETZE.map((p) => p.id), soll);
  for (const p of PLAETZE) {
    assert.ok(PLATZ_ID.test(p.id), p.id);
    assert.equal(p.id, `${p.halbtoene}-${p.richtung}`);
    assert.ok(["auf", "ab"].includes(p.richtung));
    assert.deepEqual(Object.keys(p).sort(), ["gruppe", "halbtoene", "id", "name", "qualitaet", "richtung", "stufen"]);
  }
  for (const bad of ["0-auf", "13-auf", "4-hoch", "04-auf", " 4-auf", "4-auf ", "4-AUF", "4-abwärts", "", "__proto__", "1-auf\n"]) {
    assert.ok(!PLATZ_ID.test(bad), JSON.stringify(bad));
  }
});

test("PLAETZE: Stufen und Qualität je Platz = Tabelle des Plans; semitonesFor ergibt die Halbtöne (C9)", () => {
  for (const p of PLAETZE) {
    assert.equal(semitonesFor(p.stufen, p.qualitaet), p.halbtoene, p.id);
    if (p.halbtoene === 6) {
      // Tritonus: aufwärts übermäßige Quarte (c'–fis'), abwärts verminderte Quinte (c''–fis')
      assert.deepEqual([p.stufen, p.qualitaet], p.richtung === "auf" ? [4, "übermäßig"] : [5, "vermindert"]);
    } else {
      assert.deepEqual([p.stufen, p.qualitaet], TABELLE_PLAN[p.halbtoene], p.id);
    }
  }
});

test("PLAETZE: Name aus intervalLabel (6 Halbtöne: Tritonus) und Richtung; Gruppen „Bis zur Quinte“ und „weiter“", () => {
  for (const p of PLAETZE) {
    const iv = p.halbtoene === 6 ? "Tritonus" : intervalLabel(p.stufen, p.qualitaet);
    assert.equal(p.name, `${iv} ${p.richtung === "auf" ? "aufwärts" : "abwärts"}`);
    assert.equal(p.gruppe, [1, 2, 3, 4, 5, 7].includes(p.halbtoene) ? "quinte" : "weiter", p.id);
  }
  assert.equal(PLAETZE.filter((p) => p.gruppe === "quinte").length, 12);
  assert.equal(PLAETZE.find((p) => p.id === "4-auf").name, "große Terz aufwärts");
  assert.equal(PLAETZE.find((p) => p.id === "6-ab").name, "Tritonus abwärts");
  assert.equal(PLAETZE.find((p) => p.id === "12-auf").name, "reine Oktave aufwärts");
});

test("platzVon: jeder Platz über Halbtöne und Richtung, sonst null", () => {
  for (const p of PLAETZE) assert.equal(platzVon(p.halbtoene, p.richtung), p);
  for (const [h, r] of [[0, "auf"], [13, "ab"], [4, "hoch"], ["4", "auf"], [-4, "ab"]]) assert.equal(platzVon(h, r), null);
});

/* ---------- LIEDER: Form ---------- */

test("LIEDER: Form je Eintrag, id eindeutig aus [a-z0-9-], Quelle als dw/ew/db mit oldid, Platz bekannt", () => {
  const ids = new Set();
  for (const l of LIEDER) {
    assert.deepEqual(Object.keys(l).sort(), ["id", "paar", "platz", "quelle", "stelle", "text", "titel", "toene", "vermerk"], l.id);
    assert.match(l.id, /^[a-z0-9-]+$/);
    assert.ok(!ids.has(l.id), l.id);
    ids.add(l.id);
    assert.ok(PLAETZE.some((p) => p.id === l.platz), l.platz);
    assert.match(l.quelle, /^(dw|ew|db):\d+$/, l.id);
    assert.equal(typeof l.titel, "string");
    assert.ok(l.titel.length > 0 && l.titel === l.titel.trim(), l.id);
    assert.ok(Number.isInteger(l.paar) && l.paar >= 0 && l.paar + 1 < l.toene.length, l.id);
    assert.ok([null, "gleich", "zweites", "zeile1", "zeile3"].includes(l.vermerk), l.id);
    for (const t of l.toene) {
      assert.deepEqual(Object.keys(t).sort(), ["acc", "letter", "octave"]);
      assert.ok([-1, 0, 1].includes(t.acc));
    }
  }
  assert.ok(ids.has("summ-1-ab") && ids.has("summ-2-ab"));
});

test("LIEDER: genau eines von text und stelle; text = [davor, markiert, danach] mit nicht leerer Markierung", () => {
  for (const l of LIEDER) {
    assert.ok((l.text === null) !== (l.stelle === null), l.id);
    if (l.text) {
      assert.equal(l.text.length, 3, l.id);
      assert.ok(l.text.every((s) => typeof s === "string"), l.id);
      assert.ok(l.text[1].trim().length > 0 && l.text[1] === l.text[1].trim(), l.id);
    } else {
      assert.ok(["Wechselnote am Anfang", "Hauptthema", "Trompeten-Motiv"].includes(l.stelle), l.id);
    }
  }
  assert.deepEqual(LIEDER.filter((l) => l.stelle).map((l) => l.id), ["fuer-elise", "kleine-nachtmusik", "zarathustra"]);
});

test("LIEDER, PLAETZE und Töne sind eingefroren", () => {
  assert.ok(Object.isFrozen(LIEDER) && Object.isFrozen(PLAETZE));
  for (const p of PLAETZE) assert.ok(Object.isFrozen(p));
  for (const l of LIEDER) {
    assert.ok(Object.isFrozen(l) && Object.isFrozen(l.toene), l.id);
    assert.ok(l.toene.every(Object.isFrozen), l.id);
    if (l.text) assert.ok(Object.isFrozen(l.text), l.id);
  }
});

/* ---------- Zählung (Z9, Teil Daten) ---------- */

const LEER = ["6-auf", "8-ab", "9-ab", "10-auf", "11-auf", "11-ab", "12-ab"];

// geändert (Welle Liedanfänge, AP 4, vorsichtige Variante): die Zahlen der Liste (36 Einträge, 35 Titel, 17 Plätze mit Lied, 7 leer)
// gelten weiter für ALLE_LIEDER; die App zeigt (liederVon, GEZEIGT) 34 Einträge, 33 Titel, 16 Plätze mit Lied, 8 leer –
// 12-auf kommt dazu (dort stand nur „Happy Birthday“), 7-auf hat 2 statt 3 Lieder. Nachgezählt aus dem Code 30.12.2026.
const LEER_GEZEIGT = ["6-auf", "8-ab", "9-ab", "10-auf", "11-auf", "11-ab", "12-auf", "12-ab"];
test("Zählung: 24 Plätze; Liste 36 Einträge, 35 Titel, 17 Plätze mit Lied, 7 leer; gezeigt 34, 33, 16, 8 (vorsichtige Variante); höchstens 3 je Platz", () => {
  assert.equal(LIEDER.length, 36);
  assert.equal(new Set(LIEDER.map((l) => l.titel)).size, 35);
  assert.deepEqual(PLAETZE.filter((p) => !LIEDER.some((l) => l.platz === p.id)).map((p) => p.id), LEER);
  assert.equal(GEZEIGT.length, 34);
  assert.equal(new Set(GEZEIGT.map((l) => l.titel)).size, 33);
  const mit = PLAETZE.filter((p) => liederVon(p.id).length > 0).map((p) => p.id);
  assert.equal(mit.length, 16);
  assert.deepEqual(PLAETZE.filter((p) => liederVon(p.id).length === 0).map((p) => p.id), LEER_GEZEIGT);
  for (const p of PLAETZE) assert.ok(liederVon(p.id).length <= LIED_JE_PLATZ, p.id);
  assert.equal(LIED_JE_PLATZ, 3);
  assert.equal(LIED_MAX, 60);
  // Je Platz (PLAN Abschnitt 2)
  const je = Object.fromEntries(mit.map((id) => [id, liederVon(id).length]));
  assert.deepEqual(je, {
    "1-auf": 1, "1-ab": 3, "2-auf": 3, "2-ab": 3, "3-auf": 3, "3-ab": 3, "4-auf": 3, "4-ab": 1, "5-auf": 3, "5-ab": 2,
    "6-ab": 1, "7-auf": 2, "7-ab": 2, "8-auf": 1, "9-auf": 2, "10-ab": 1,
  });
  // nur „Summ, summ, summ“ steht zweimal
  const doppelt = [...new Set(GEZEIGT.map((l) => l.titel))].filter((t) => GEZEIGT.filter((l) => l.titel === t).length > 1);
  assert.deepEqual(doppelt, ["Summ, summ, summ"]);
});

test("LIEDER in Platzreihenfolge; liederVon, erstesLied in Listenreihenfolge", () => {
  const ordnung = PLAETZE.map((p) => p.id);
  for (let i = 1; i < LIEDER.length; i++) {
    assert.ok(ordnung.indexOf(LIEDER[i - 1].platz) <= ordnung.indexOf(LIEDER[i].platz), LIEDER[i].id);
  }
  for (const p of PLAETZE) {
    // geändert (Welle Liedanfänge, AP 4, vorsichtige Variante): liederVon und erstesLied lesen, was die App zeigt (GEZEIGT)
    const l = GEZEIGT.filter((x) => x.platz === p.id);
    assert.deepEqual(liederVon(p.id), l);
    assert.equal(erstesLied(p.id), l[0] ?? null);
  }
  assert.deepEqual(liederVon("13-auf"), []);
  assert.equal(erstesLied("13-auf"), null);
  // die ersten Lieder der Plätze, die die Hilfen von „Hören“ 5 und 7 nennen (PLAN Abschnitt 4)
  assert.deepEqual(["1-auf", "2-auf", "3-auf", "4-auf", "5-auf", "7-auf"].map((p) => erstesLied(p).id),
    ["kommt-ein-vogel", "alle-meine-entchen", "vogelhochzeit", "alle-voegel", "o-tannenbaum", "weihnachtsmann"]);
});

/* ---------- Z2: Halbtöne und Richtung jedes Paars ergeben den Platz ---------- */

test("Z2: Halbtöne, Richtung und Stufen des Paars (aus music.js neu gerechnet) ergeben den Platz jedes Eintrags", () => {
  for (const l of LIEDER) {
    const [a, b] = paarVon(l);
    assert.equal(a, l.toene[l.paar]);
    assert.equal(b, l.toene[l.paar + 1]);
    const semi = midi(b) - midi(a);
    assert.notEqual(semi, 0, l.id);
    const p = platzVon(Math.abs(semi), semi > 0 ? "auf" : "ab");
    assert.ok(p, l.id);
    assert.equal(p.id, l.platz, l.id);
    // Stufen und Qualität des Paars (von unten nach oben gelesen) = Tabelle des Platzes
    const [lo, hi] = semi > 0 ? [a, b] : [b, a];
    assert.equal(intervalNumber(lo, hi), p.stufen, l.id);
    assert.equal(intervalQuality(lo, hi), p.qualitaet, l.id);
  }
});

test("Vermerk passt zu den Tönen: null = Paar am Anfang, gleich = nur gleiche Töne davor, zweites = zweites Intervall", () => {
  for (const l of LIEDER) {
    const davor = l.toene.slice(0, l.paar);
    if (l.vermerk === null) assert.equal(l.paar, 0, l.id);
    if (l.vermerk === "gleich") assert.ok(l.paar > 0 && davor.every((t) => same(t, l.toene[l.paar])), l.id);
    if (l.vermerk === "zweites") assert.ok(l.paar === 1 && !same(l.toene[0], l.toene[1]), l.id);
    if (l.vermerk === "zeile1" || l.vermerk === "zeile3") assert.ok(l.paar > 0, l.id);
  }
  assert.deepEqual(LIEDER.filter((l) => l.vermerk === "zeile1" || l.vermerk === "zeile3").map((l) => l.id),
    ["maerzen-bauer", "bunt-waelder", "happy-birthday"]);
});

/* ---------- toeneAb ---------- */

test("toeneAb: jedes Lied auf c' und g' versetzt – erster Ton des Paars = Anfangston, Stufen und Halbtöne gleich", () => {
  for (const start of [N("C", 4), N("G", 4)]) {
    for (const l of LIEDER) {
      const t = toeneAb(l, start);
      assert.ok(t, `${l.id} auf ${helm(start)}`);
      assert.equal(t.length, l.toene.length);
      assert.ok(same(t[l.paar], start), l.id);
      const ref = l.toene[l.paar];
      l.toene.forEach((orig, i) => {
        assert.equal(dia(t[i]) - dia(start), dia(orig) - dia(ref), `${l.id} Ton ${i + 1} Stufen`);
        assert.equal(midi(t[i]) - midi(start), midi(orig) - midi(ref), `${l.id} Ton ${i + 1} Halbtöne`);
      });
      // die Quelle bleibt unverändert
      assert.ok(Object.isFrozen(l.toene));
    }
  }
});

test("toeneAb: die sechs ersten Lieder der Plätze der Hilfen ohne null und ohne seltene Schreibweise (von Hand: PLAN Abschnitt 4)", () => {
  const SOLL = {
    "1-auf": ["c' des' es'", "g' as' b'"],
    "2-auf": ["c' d' e' f' g'", "g' a' h' c'' d''"],
    "3-auf": ["c' es' c' es'", "g' b' g' b'"],
    "4-auf": ["c' e' g' c''", "g' h' d'' g''"],
    "5-auf": ["c' f' f' f'", "g' c'' c'' c''"],
    "7-auf": ["c' c' g' g'", "g' g' d'' d''"],
  };
  for (const [platz, [aufC, aufG]] of Object.entries(SOLL)) {
    const l = erstesLied(platz);
    for (const [start, soll] of [[N("C", 4), aufC], [N("G", 4), aufG]]) {
      const t = toeneAb(l, start);
      assert.ok(t, l.id);
      assert.ok(!t.some(RARE), l.id);
      assert.ok(t.every((n) => [-1, 0, 1].includes(n.acc)), l.id);
      assert.equal(t.map(helm).join(" "), soll, `${l.id} auf ${helm(start)}`);
    }
  }
});

test("toeneAb: null, wenn ein Ton ein Doppelvorzeichen bräuchte", () => {
  // Kommt ein Vogel (a' b' c'') auf ces' versetzt: b' läge eine kleine Sekunde über ces' → deses' (Doppel-♭)
  assert.equal(toeneAb(erstesLied("1-auf"), N("C", 4, -1)), null);
});

/* ---------- Z2: jede Zeile der Doku gleich dem Code ---------- */

const HOST = { dw: "https://de.wikipedia.org", ew: "https://en.wikipedia.org", db: "https://de.wikibooks.org" };
const VERMERK = {
  gleich: "nach gleichen Tönen",
  zweites: "das zweite Intervall im Lied",
  zeile1: "nicht der Anfang: mitten in der ersten Zeile",
  zeile3: "nicht der Anfang: dritte Zeile",
};
// Zusätze der Liste, die die App weglässt (PLAN Abschnitt 2, Planprüfung C5) – sonst gilt der Titel der Liste wörtlich
const ZUSATZ = {
  "joy-to-the-world": " („Freue dich, Welt“)",
  weihnachtsmann: " (= Twinkle, Twinkle / *Ah! vous dirai-je, maman*)",
  "happy-birthday": " / Zum Geburtstag viel Glück",
};

test("Z2: docs/LIEDANFAENGE.md hat genau eine Zeile je Eintrag von LIEDER, in derselben Reihenfolge", () => {
  assert.ok(HAUPT, "Haupttabelle fehlt");
  assert.deepEqual(HAUPT.kopf, ["Nr.", "id", "Platz", "Titel (App)", "Titel (Liste)", "Text bzw. Stelle (Liste)", "Töne (Liste)", "Paar", "Vermerk", "Permalink", "Gemeinfrei laut Liste (Melodie / Text)"]);
  assert.equal(HAUPT.rows.length, LIEDER.length);
  assert.deepEqual(HAUPT.rows.map((r) => r[1]), LIEDER.map((l) => l.id));
  // Nummern des Plans: 1 bis 36, jede einmal
  assert.deepEqual(HAUPT.rows.map((r) => +r[0]).sort((a, b) => a - b), Array.from({ length: 36 }, (_, i) => i + 1));
});

test("Z2: je Zeile Platz, Titel, Text bzw. Stelle, Töne, Paar, Vermerk und Permalink (oldid) gleich dem Code", () => {
  for (const l of LIEDER) {
    const r = HAUPT.rows.find((x) => x[1] === l.id);
    const [, , platz, tApp, tListe, text, toene, paar, vermerk, link, frei] = r;
    assert.equal(platz, l.platz, l.id);
    assert.equal(tApp, l.titel, l.id);
    assert.equal(tListe, l.titel + (ZUSATZ[l.id] ?? ""), `${l.id}: Titel der Liste`);
    assert.equal(text, l.text ? `„${l.text[0]}**${l.text[1]}**${l.text[2]}“` : l.stelle, l.id);
    assert.equal(toene, l.toene.map(helm).join(" – "), l.id);
    assert.equal(paar, `${l.paar + 1}–${l.paar + 2}`, l.id);
    assert.equal(vermerk, l.vermerk ? VERMERK[l.vermerk] : "–", l.id);
    const [k, oldid] = l.quelle.split(":");
    assert.equal(link, `${HOST[k]}/w/index.php?oldid=${oldid}`, l.id);
    assert.match(frei, /→ ja|^ja/, l.id); // wörtlich gegen die Liste: Test „Abschrift der Liste“
  }
});

/* ---------- Dritte Abschrift: Zellen der Recherche-Liste, wörtlich ---------- */

// Zellen der Recherche-Liste vom 10.12.2026, wörtlich abgeschrieben. Die Liste liegt nicht auf diesem Zweig; diese
// Abschrift bindet Code und Doku an sie: Wer Code und Doku gemeinsam ändert, wird hier rot (Gegenproben AP 1 und
// Prüfung Fable AP 1, B1/C1). Je Eintrag: [Töne ohne die Tonart-Angabe in Klammern, Spalte „Anfang/Text“, Permalink,
// Spalte „Richtung / Stelle“, Spalte „Gemeinfrei“]. Fett (**) in den Tönen markiert in der Liste Töne des Intervalls.
// alle-jahre-wieder: die Liste schreibt als Quelle „wie oben“ (= WIE_OBEN, Zeile unter große Sekunde aufwärts);
// drunken-sailor: „a' (6×) – a' – d'“ = sieben a', dann d'.
const LISTE = {
  "kommt-ein-vogel": ["a' – b' – c''", "„**Kommt ein** Vo-gel“", "https://de.wikipedia.org/w/index.php?oldid=270785137", "↑ Auftakt (Kommt → ein)", "Volkslied, Melodie vor 1824 bekannt / Volkslied → ja"],
  "fuer-elise": ["e'' – dis'' – e'' – dis''", "Wechselnote am Anfang", "https://en.wikipedia.org/w/index.php?oldid=1381296828", "↓ Anfang (Auftakt)", "Beethoven († 1827) → ja / kein Text"],
  "joy-to-the-world": ["d'' – cis'' – h' – a'", "„**Joy to** the world“", "https://en.wikipedia.org/w/index.php?oldid=1390482003", "↓ Anfang", "Melodie nach Händel, bearb. Lowell Mason (1792–1872) / Text Isaac Watts (1674–1748) → ja"],
  "summ-1-ab": ["d'' – c'' – h'", "„Summ **summ summ**!“", "https://de.wikipedia.org/w/index.php?oldid=270163297", "↓ 2. Intervall (c'' → h')", "Volksweise aus Böhmen (um 1825) / Hoffmann v. Fallersleben (1798–1874) → ja"],
  "alle-meine-entchen": ["c' – d' – e' – f' – g'", "„**Al-le** mei-ne“", "https://de.wikipedia.org/w/index.php?oldid=271445921", "↑ Anfang", "Volkslied, Urheber unbekannt → ja"],
  "bruder-jakob": ["d' – e' – fis' – d'", "„**Bru-der** Ja-kob“", "https://de.wikipedia.org/w/index.php?oldid=267454112", "↑ Anfang", "trad. → ja"],
  "fuchs-du-hast": ["d' – e' – fis' – g'", "„**Fuchs, du** hast“", "https://de.wikipedia.org/w/index.php?oldid=246341239", "↑ Anfang", "Volksweise / Ernst Anschütz (1780–1861) → ja"],
  "summ-2-ab": ["d'' – c'' – h'", "„**Summ summ** summ“", "https://de.wikipedia.org/w/index.php?oldid=270163297", "↓ Anfang", "ja (siehe oben)"],
  "schlaf-kindlein": ["a' – g' – g' – f'", "„**Schlaf, Kind**-lein“", "https://de.wikipedia.org/w/index.php?oldid=253778190", "↓ Anfang", "Melodie J. F. Reichardt (1752–1814) / Volkslied → ja"],
  "alle-jahre-wieder": ["a' – h' – **a'** – g'", "„Al-**le Jah**-re“", "wie oben", "↓ 2. Intervall", "ja"],
  "vogelhochzeit": ["h' – d'' – h' – d''", "„**Ein Vo**-gel woll-te“", "https://de.wikipedia.org/w/index.php?oldid=260731563", "↑ Auftakt", "Volkslied (Melodie Schlesien, 1. Hälfte 19. Jh.) → ja"],
  "guten-abend": ["g' – g' – b'", "„Gu-ten **A**-bend“", "https://de.wikipedia.org/w/index.php?oldid=271362636", "↑ nach Tonwiederholung (Auftakt)", "Brahms (1833–1897) / Str. 1 aus *Des Knaben Wunderhorn* (1808), Str. 2 Georg Scherer (1824–1909) → ja"],
  "heidenroeslein": ["fis' – fis' – a'", "„Sah ein **Knab**“", "https://de.wikipedia.org/w/index.php?oldid=268254302", "↑ nach Tonwiederholung", "Heinrich Werner (1800–1833) / Goethe († 1832) → ja"],
  "kuckuck-kuckuck": ["d'' – h' – d'' – h'", "„**Ku-ckuck**“", "https://de.wikipedia.org/w/index.php?oldid=270233513", "↓ Anfang", "Melodie Volkslied (seit 1817) / Hoffmann v. F. († 1874) → ja"],
  "haenschen-klein": ["c'' – a' – a' – b' – g'", "„**Häns-chen** klein“", "https://de.wikipedia.org/w/index.php?oldid=271769524", "↓ Anfang", "Melodie: Volksweise (Beleg 1784) / Franz Wiedemann (1821–1882) → ja"],
  "kuckuck-und-esel": ["c'' – a' – c'' – a'", "„**Der Ku**-ckuck“", "https://de.wikipedia.org/w/index.php?oldid=262888666", "↓ Anfang", "C. F. Zelter (1758–1832) / Hoffmann v. F. → ja"],
  "alle-voegel": ["d' – fis' – a' – d''", "„**Al-le** Vö-gel“", "https://de.wikipedia.org/w/index.php?oldid=268278777", "↑ Anfang", "Melodie: Volksweise 18. Jh. / Hoffmann v. F. → ja"],
  "when-the-saints": ["c' – e' – f' – g'", "„Oh **when** the saints“", "https://de.wikipedia.org/w/index.php?oldid=268342019", "↑ Anfang", "trad. Spiritual → ja"],
  "kumbaya": ["d' – fis' – a'", "„**Kum-ba**-ya“", "https://de.wikibooks.org/w/index.php?oldid=1080747", "↑ Auftakt", "trad. → ja"],
  "beethoven-5": ["g' – g' – g' – es'", "„ta-ta-ta-**taa**“", "https://en.wikipedia.org/w/index.php?oldid=1383986536", "↓ nach Tonwiederholung", "Beethoven († 1827) → ja"],
  "o-tannenbaum": ["d' – g' – g' – g'", "„**O Tan**-nen-baum“", "https://de.wikipedia.org/w/index.php?oldid=272527769", "↑ Auftakt", "Volksweise / Zarnack, Anschütz († 1861) → ja"],
  "laterne": ["d' – g' – g'", "„**Ich geh'** mit“", "https://de.wikipedia.org/w/index.php?oldid=272324152", "↑ Auftakt", "trad., belegt 1818, Druck 1913 (Jöde) → ja"],
  "gedanken-frei": ["g' – g' – c''", "„Die Ge-**dan**-ken“", "https://de.wikipedia.org/w/index.php?oldid=272175430", "↑ nach Tonwiederholung (Auftakt)", "Melodie 1810–1820 / Volkslied, Fassung Hoffmann v. F. → ja"],
  "kleine-nachtmusik": ["g'' – d'' – g'' – d''", "Hauptthema", "https://en.wikipedia.org/w/index.php?oldid=1389220771", "↓ Anfang", "Mozart († 1791) → ja"],
  "morgen-kinder": ["g' – d' – e' – d'", "„**Mor-gen**, Kin-der“", "https://de.wikipedia.org/w/index.php?oldid=272246378", "↓ Anfang", "Melodie C. G. Hering (1766–1853, Vertonung 1809) bzw. 2. Melodie / Text in Splittegarbs Fassung, Druck ab 1809 → ja (Lebensdaten Splittegarb nicht gesondert geprüft)"],
  "maerzen-bauer": ["f' – b' – b' – d'' – c'' – c'' – **es'' – a'**", "„der Bau-er **die Röß**-lein“", "https://de.wikipedia.org/w/index.php?oldid=263686163", "↓ verminderte Quinte, **mitten in Zeile 1** (nicht der Anfang)", "Volkslied aus Mähren (Druck 1905, Pommer † 1918; Melodie belegt 1908) → ja"],
  "weihnachtsmann": ["d' – d' – a' – a'", "„Mor-gen **kommt**“", "https://de.wikipedia.org/w/index.php?oldid=269623464", "↑ nach Tonwiederholung", "frz. Volkslied 18. Jh. / Hoffmann v. F. → ja"],
  "schaefchen": ["f' – c'' – c'' – b'", "„**Wer hat** die“", "https://de.wikipedia.org/w/index.php?oldid=269264378", "↑ Auftakt", "J. F. Reichardt († 1814) / Hoffmann v. F. → ja"],
  "zarathustra": ["c' – g' – c''", "Trompeten-Motiv („2001“)", "https://en.wikipedia.org/w/index.php?oldid=1387506698", "↑ Anfang", "Richard Strauss (1864–1949) → ja, seit 1.1.2020"],
  "veermaster": ["g' – c' – e' – e'", "„**Ick heff** mol“", "https://de.wikipedia.org/w/index.php?oldid=260006032", "↓ Auftakt", "trad. Shanty (Druck 1932, anonym) → ja"],
  "drunken-sailor": ["a' (6×) – a' – d'", "„… with the **drun-ken**“", "https://de.wikipedia.org/w/index.php?oldid=260438552", "↓ nach Tonwiederholung", "trad. Shanty → ja"],
  "go-down-moses": ["h – g' – g' – fis'", "„**When Is**-rael“", "https://de.wikipedia.org/w/index.php?oldid=264429107", "↑ Auftakt", "trad. Spiritual → ja"],
  "koenigskinder": ["c' – a' – a' – a'", "„**Es wa**-ren“", "https://de.wikipedia.org/w/index.php?oldid=269783694", "↑ Auftakt", "Volksballade → ja"],
  "my-bonnie": ["d' – h' – a' – g'", "„**My Bon**-nie“", "https://en.wikipedia.org/w/index.php?oldid=1390394540", "↑ Auftakt", "schottisches Volkslied → ja"],
  "bunt-waelder": ["a' – a' – g' – **h' – cis'** – d'", "„und der **Herbst be**-ginnt“", "https://de.wikipedia.org/w/index.php?oldid=265580824", "↓ **Zeile 3** (nicht der Anfang)", "J. F. Reichardt (1752–1814) / Salis-Seewis (1762–1834) → ja"],
  "happy-birthday": ["d' – d' – **d''** – h' – g'", "3. Zeile: „Hap-**py birth**-day dear …“", "https://en.wikipedia.org/w/index.php?oldid=1390385198", "↑ **3. Zeile** (nicht der Anfang)", "Mildred Hill (1859–1916), Patty Hill (1868–1946). Laut Artikel „public domain in the US and the EU“ → ja"],
};
const WIE_OBEN = "https://de.wikipedia.org/w/index.php?oldid=269928115";

// Reserve (Abschnitte 2 bis 5 der Liste, Lieder nach den ersten drei ihres Platzes): [Platz aus Abschnitt und Richtung
// der Liste, Titel, Töne, Permalink]
const LISTE_RESERVE = [
  ["2-auf", "Stille Nacht", "a' – h' – a' – fis'", "https://de.wikipedia.org/w/index.php?oldid=272864761"],
  ["2-auf", "Lied der Deutschen (Nationalhymne)", "es' – f' – g' – f'", "https://de.wikipedia.org/w/index.php?oldid=270086679"],
  ["3-auf", "Macht hoch die Tür", "h' – d'' – c'' – h'", "https://de.wikipedia.org/w/index.php?oldid=270515756"],
  ["3-auf", "Greensleeves", "a' – c'' – d'' – e''", "https://de.wikibooks.org/w/index.php?oldid=1060629"],
  ["3-ab", "Auf einem Baum ein Kuckuck", "d'' – h' – g'", "https://de.wikipedia.org/w/index.php?oldid=268921352"],
  ["3-ab", "Tochter Zion", "d'' – h' – c'' – d''", "https://de.wikipedia.org/w/index.php?oldid=272441195"],
  ["3-ab", "Ihr Kinderlein, kommet", "a' – a' – fis'", "https://de.wikipedia.org/w/index.php?oldid=272334847"],
  ["4-auf", "Wenn ich ein Vöglein wär", "g' – g' – g' – h'", "https://de.wikipedia.org/w/index.php?oldid=247987153"],
  ["4-auf", "For He's a Jolly Good Fellow", "f' – a' – a'", "https://en.wikipedia.org/w/index.php?oldid=1388673432"],
  ["5-auf", "Ein Männlein steht im Walde", "a – d' – e' – fis'", "https://de.wikibooks.org/w/index.php?oldid=1014806"],
  ["5-auf", "Brüderchen, komm tanz mit mir", "d' – g' – g' – g'", "https://de.wikipedia.org/w/index.php?oldid=257223217"],
];
// Nicht aufgenommen: [Platz, Titel wie in der Doku, Permalink (bei Swing Low der erste der Liste)]. Bei „Ode an die
// Freude“ steht hier wie in der Doku nur der erste Teil des Titels der Liste (der Zusatz steht in der Liste auch unter
// den geschützten Titeln und kommt nicht ins Repo).
const LISTE_NICHT = [
  ["1-auf", "Schneeflöckchen, Weißröckchen", "https://de.wikipedia.org/w/index.php?oldid=272771410"],
  ["2-auf", "Ode an die Freude", "https://de.wikipedia.org/w/index.php?oldid=272841956"],
  ["2-ab", "Leise rieselt der Schnee", "https://de.wikipedia.org/w/index.php?oldid=271323815"],
  ["3-ab", "Kling, Glöckchen", "https://de.wikipedia.org/w/index.php?oldid=245904513"],
  ["4-ab", "Swing Low, Sweet Chariot", "https://de.wikibooks.org/w/index.php?oldid=1082556"],
  ["5-ab", "Herbei, o ihr Gläub'gen (Adeste fideles)", "https://en.wikipedia.org/w/index.php?oldid=1382094139"],
  ["5-auf", "Das Wandern ist des Müllers Lust", "https://de.wikipedia.org/w/index.php?oldid=260890779"],
  ["5-auf", "Ein Jäger aus Kurpfalz", "https://de.wikipedia.org/w/index.php?oldid=272734397"],
  ["5-auf", "Es tönen die Lieder", "https://de.wikipedia.org/w/index.php?oldid=264877700"],
  ["5-auf", "Auld Lang Syne", "https://en.wikipedia.org/w/index.php?oldid=1390581101"],
];
const OFFEN_ANZAHL = 6; // die ersten sechs von LISTE_NICHT; die übrigen vier aus der Zeile „Weitere geprüfte Beispiele“

const HOST_URL = { dw: "https://de.wikipedia.org", ew: "https://en.wikipedia.org", db: "https://de.wikibooks.org" };
const permalinkVon = (l) => { const [k, oldid] = l.quelle.split(":"); return `${HOST_URL[k]}/w/index.php?oldid=${oldid}`; };

// Vermerk aus der Spalte „Richtung / Stelle“ der Liste
function vermerkAusListe(stelle) {
  if (/Zeile 3|3\. Zeile/.test(stelle)) return "zeile3";
  if (/Zeile 1/.test(stelle)) return "zeile1";
  if (/2\. Intervall/.test(stelle)) return "zweites";
  if (/nach Tonwiederholung/.test(stelle)) return "gleich";
  assert.match(stelle, /Anfang|Auftakt/);
  return null;
}

test("Abschrift der Liste: Töne, Text bzw. Stelle, Permalink, Richtung, Vermerk und Gemeinfreiheit jedes Eintrags", () => {
  assert.deepEqual(Object.keys(LISTE), LIEDER.map((l) => l.id));
  for (const l of LIEDER) {
    const [toene, text, link, stelle, frei] = LISTE[l.id];
    const ausgeschrieben = toene.replace(/\*\*/g, "").split(" – ")
      .flatMap((t) => { const m = /^(\S+) \((\d+)×\)$/.exec(t); return m ? Array(+m[2]).fill(m[1]) : [t]; });
    assert.equal(l.toene.map(helm).join(" – "), ausgeschrieben.join(" – "), `${l.id}: Töne`);
    if (l.text) assert.equal(`„${l.text[0]}**${l.text[1]}**${l.text[2]}“`, text.replace(/^3\. Zeile: /, ""), `${l.id}: Text`);
    else assert.ok(text.startsWith(l.stelle), `${l.id}: Stelle`);
    // Permalink samt Wiki (Host) und oldid
    assert.equal(permalinkVon(l), link === "wie oben" ? WIE_OBEN : link, `${l.id}: Permalink`);
    // Richtung (Pfeil der Liste) und Vermerk (Stelle der Liste)
    assert.equal(l.platz.endsWith("-auf") ? "↑" : "↓", stelle[0], `${l.id}: Richtung`);
    assert.equal(l.vermerk, vermerkAusListe(stelle), `${l.id}: Vermerk`);
    // Spalte „Gemeinfrei“ der Doku wörtlich wie in der Liste
    const r = HAUPT.rows.find((x) => x[1] === l.id);
    assert.equal(r[spalte(HAUPT, "Gemeinfrei laut Liste (Melodie / Text)")], frei, `${l.id}: Gemeinfrei`);
    assert.equal(r[spalte(HAUPT, "Permalink")], permalinkVon(l), `${l.id}: Permalink der Doku`);
  }
});

const RESERVE_KOPF = "Platz|Titel (Liste)|Töne (Liste)|Permalink";
const NICHT_KOPF = "Platz|Titel (Liste; Ode an die Freude gekürzt, siehe Grund)|Permalink|Grund";

test("Abschrift der Liste: Reserve und nicht aufgenommene Lieder der Doku (Platz, Titel, Töne, Permalink)", () => {
  const reserve = TABELLEN.find((t) => t.kopf.join("|") === RESERVE_KOPF);
  const nicht = TABELLEN.find((t) => t.kopf.join("|") === NICHT_KOPF);
  assert.ok(reserve && nicht);
  assert.deepEqual(reserve.rows, LISTE_RESERVE);
  assert.deepEqual(nicht.rows.map((r) => r.slice(0, 3)), LISTE_NICHT);
  // Grund: die sechs offenen mit [OFFEN] bzw. Gemeinfreiheit, die vier aus „Weitere geprüfte Beispiele“
  nicht.rows.forEach((r, i) => {
    if (i < OFFEN_ANZAHL) assert.ok(!r[3].startsWith("Zeile Weitere"), r[1]);
    else assert.ok(r[3].startsWith("Zeile Weitere geprüfte Beispiele"), r[1]);
  });
  assert.ok(nicht.rows[1][3].includes("Zusatz, der hier wegbleibt"));
});

test("Zahlen in den Sätzen der Doku = Zeilen der Tabellen (C3)", () => {
  const titel = new Set(LIEDER.map((l) => l.titel)).size;
  // geändert (Welle Liedanfänge, AP 4, vorsichtige Variante): Plätze mit Lied in der Liste (ALLE_LIEDER), nicht über liederVon (zeigt 16)
  const mit = PLAETZE.filter((p) => LIEDER.some((l) => l.platz === p.id)).length;
  assert.ok(doku.includes(`## Die ${LIEDER.length} Einträge (${mit} Plätze, ${titel} Lieder)`));
  assert.ok(doku.includes(`Das sind ${LISTE_RESERVE.length} Lieder.`));
  const m = /^Rechnung: (\d+) aufgenommen \+ (\d+) Reserve \+ (\d+) offen \+ (\d+) aus der Zeile Weitere geprüfte Beispiele = (\d+) Lieder der Liste\.$/m.exec(doku);
  assert.ok(m, "Satz Rechnung fehlt");
  const [a, r, o, w, summe] = m.slice(1).map(Number);
  assert.deepEqual([a, r, o, w], [titel, LISTE_RESERVE.length, OFFEN_ANZAHL, LISTE_NICHT.length - OFFEN_ANZAHL]);
  assert.equal(summe, a + r + o + w);
  // die leeren Plätze im Satz der Doku
  const leer = doku.slice(doku.indexOf("## Plätze ohne Lied"), doku.indexOf("## [OFFEN]"));
  assert.deepEqual([...leer.matchAll(/\b\d+-(?:auf|ab)\b/g)].map((x) => x[0]), LEER);
});

/* ---------- C10: nur Titel aus den Liedzeilen der Liste ---------- */

// Feste Erlaubt-Liste (Planprüfung C10): Titel der App (35), die drei Titel der Liste mit Zusatz, Reserve (11),
// nicht aufgenommen (6 offen + 4 aus der Zeile „Weitere geprüfte Beispiele“). Keine Verbotsliste – die geschützten
// Titel stehen nicht im Repo.
const ERLAUBT_APP = [
  "Kommt ein Vogel geflogen", "Für Elise (Beethoven)", "Joy to the World", "Summ, summ, summ", "Alle meine Entchen",
  "Bruder Jakob (Frère Jacques)", "Fuchs, du hast die Gans gestohlen", "Schlaf, Kindlein, schlaf", "Alle Jahre wieder",
  "Die Vogelhochzeit", "Guten Abend, gut' Nacht (Brahms)", "Heidenröslein", "Kuckuck, Kuckuck, ruft's aus dem Wald",
  "Hänschen klein", "Der Kuckuck und der Esel", "Alle Vögel sind schon da", "When the Saints Go Marching In", "Kumbaya",
  "Beethoven, 5. Sinfonie (Schicksalsmotiv)", "O Tannenbaum", "Ich geh' mit meiner Laterne", "Die Gedanken sind frei",
  "Eine kleine Nachtmusik (Mozart, 1. Satz)", "Morgen, Kinder, wird's was geben", "Im Märzen der Bauer",
  "Morgen kommt der Weihnachtsmann", "Wer hat die schönsten Schäfchen", "Also sprach Zarathustra (R. Strauss)",
  "Hamborger Veermaster", "Drunken Sailor", "Go Down Moses", "Es waren zwei Königskinder", "My Bonnie Is Over the Ocean",
  "Bunt sind schon die Wälder", "Happy Birthday",
];
const ERLAUBT_LISTE_ZUSATZ = [
  "Joy to the World („Freue dich, Welt“)",
  "Morgen kommt der Weihnachtsmann (= Twinkle, Twinkle / *Ah! vous dirai-je, maman*)",
  "Happy Birthday / Zum Geburtstag viel Glück",
];
const ERLAUBT_RESERVE = [
  "Stille Nacht", "Lied der Deutschen (Nationalhymne)", "Macht hoch die Tür", "Greensleeves", "Auf einem Baum ein Kuckuck",
  "Tochter Zion", "Ihr Kinderlein, kommet", "Wenn ich ein Vöglein wär", "For He's a Jolly Good Fellow",
  "Ein Männlein steht im Walde", "Brüderchen, komm tanz mit mir",
];
const ERLAUBT_NICHT = [
  "Schneeflöckchen, Weißröckchen", "Ode an die Freude", "Leise rieselt der Schnee", "Kling, Glöckchen",
  "Swing Low, Sweet Chariot", "Herbei, o ihr Gläub'gen (Adeste fideles)", "Das Wandern ist des Müllers Lust",
  "Ein Jäger aus Kurpfalz", "Es tönen die Lieder", "Auld Lang Syne",
];

test("C10: jeder Titel der App steht in der Erlaubt-Liste (35), und die Erlaubt-Liste der App ist genau LIEDER", () => {
  assert.equal(ERLAUBT_APP.length, 35);
  assert.deepEqual([...new Set(LIEDER.map((l) => l.titel))].sort(), [...ERLAUBT_APP].sort());
});

test("C10: jeder Titel in den Tabellen der Doku steht in der Erlaubt-Liste; Reserve 11, nicht aufgenommen 10", () => {
  const alle = new Set([...ERLAUBT_APP, ...ERLAUBT_LISTE_ZUSATZ, ...ERLAUBT_RESERVE, ...ERLAUBT_NICHT]);
  let titelSpalten = 0;
  for (const t of TABELLEN) {
    t.kopf.forEach((k, i) => {
      if (!/titel/i.test(k)) return;
      titelSpalten++;
      for (const r of t.rows) assert.ok(alle.has(r[i]), `nicht erlaubter Titel in der Doku: ${r[i]}`);
    });
  }
  assert.equal(titelSpalten, 4); // Haupttabelle (App, Liste), Reserve, nicht aufgenommen
  const reserve = TABELLEN.find((t) => t.kopf.join("|") === RESERVE_KOPF);
  const nicht = TABELLEN.find((t) => t.kopf.join("|") === NICHT_KOPF);
  assert.deepEqual(reserve.rows.map((r) => r[1]), ERLAUBT_RESERVE);
  assert.deepEqual(nicht.rows.map((r) => r[1]), ERLAUBT_NICHT);
  // Reserve und nicht aufgenommene Lieder stehen nicht in LIEDER
  for (const t of [...ERLAUBT_RESERVE, ...ERLAUBT_NICHT]) assert.ok(!LIEDER.some((l) => l.titel === t), t);
  // jede Zeile mit Permalink (oldid)
  for (const tab of [reserve, nicht]) {
    for (const r of tab.rows) assert.match(r[tab.kopf.indexOf("Permalink")], /^https:\/\/(de|en)\.wiki(pedia|books)\.org\/w\/index\.php\?oldid=\d+$/);
  }
  // Rechnung des Plans: 35 + 11 + 6 + 4 = 56 Lieder der Liste
  assert.equal(new Set([...ERLAUBT_APP, ...ERLAUBT_RESERVE, ...ERLAUBT_NICHT]).size, 56);
});

test("C10: außerhalb der Tabellen steht in der Doku nichts in Anführungszeichen (kein Liedtitel im Fließtext)", () => {
  for (const zeile of doku.split("\n")) {
    if (zeile.startsWith("|")) continue;
    assert.ok(!/[„“"«»]/.test(zeile), `Anführungszeichen außerhalb der Tabellen: ${zeile}`);
  }
});

/* ---------- Wortliste ---------- */

const WORTLISTE = ["nachhilfe", "therapie", "held", "champion", "mühelos", "revolutionieren", "begabung", "fehler",
  "falsch", "tutoring", "wrong", "mistake", "fail", "hero", "effortless", "streak"];

test("Wortliste: kein Titel, keine Textstelle, keine Bezeichnung und kein Platzname enthält ein Wort der Liste", () => {
  const texte = [
    ...LIEDER.flatMap((l) => [l.titel, ...(l.text || []), l.stelle || ""]),
    ...PLAETZE.map((p) => p.name),
  ];
  for (const t of texte) for (const w of WORTLISTE) assert.ok(!t.toLowerCase().includes(w), `${w} in ${t}`);
  // die Doku ebenso (öffentliches Repo)
  for (const w of WORTLISTE) assert.ok(!doku.toLowerCase().includes(w), `${w} in docs/LIEDANFAENGE.md`);
});

/* ---------- Modul: rein, liest nur music.js, schreibt keinen Spielstand ---------- */

test("src/lieder.js liest nur music.js, ohne DOM, ohne Speicher, ohne Netzweg", () => {
  const imports = [...quelltext.matchAll(/^import .* from "([^"]+)";$/gm)].map((m) => m[1]);
  assert.deepEqual(imports, ["./music.js"]);
  assert.ok(!/\bimport\s*\(/.test(quelltext));
  for (const verboten of ["document", "window", "localStorage", "fetch", "XMLHttpRequest", "sendBeacon", "WebSocket"]) {
    assert.ok(!new RegExp(`\\b${verboten}\\b`).test(quelltext), verboten);
  }
});

/* ---------- Offline und mebis-Lernpaket ---------- */

test("sw.js (PRECACHE) und mebis-paket.js (PAKET_DATEIEN): ./src/lieder.js direkt nach ./src/klasse.js", async () => {
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  const block = sw.slice(sw.indexOf("const PRECACHE = ["), sw.indexOf("];", sw.indexOf("const PRECACHE = [")));
  const list = [...block.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  assert.equal(list.indexOf("./src/lieder.js"), list.indexOf("./src/klasse.js") + 1);
  assert.equal(list.filter((f) => f === "./src/lieder.js").length, 1);
  const { PAKET_DATEIEN } = await import("../src/mebis-paket.js");
  assert.equal(PAKET_DATEIEN.indexOf("./src/lieder.js"), PAKET_DATEIEN.indexOf("./src/klasse.js") + 1);
});

/* ---------- AP 2: Spielstand-Feld lieder (PLAN Abschnitt 6 „Spielstand: state.lieder“, Zusagen Z7, Z11, Z13, C6) ---------- */

import {
  KEINE_EIGENEN, eigeneOf, zeichenOk, fuegeHinzu, entferne, meldungEigen, MELDUNG_EIGEN, GRUENDE,
} from "../src/lieder.js";
import { FELD_OK, standOk } from "../src/sicherung.js";
import { fresh, reset } from "../src/store.js";
import { liederLauf, gespielt } from "./sicherung-faelle.js";
import { readdirSync } from "node:fs";

const PLAN_TEXT = readFileSync(new URL("../docs/PLAN.md", import.meta.url), "utf8");
const kopie = (o) => JSON.parse(JSON.stringify(o));
const ohneLieder = (s) => { const { lieder, ...rest } = kopie(s); return rest; };
// Rumpf einer Funktion des Quelltexts (von der ersten { nach dem Namen bis zur passenden })
function rumpf(text, name) {
  const start = text.indexOf(`export function ${name}(`);
  assert.ok(start >= 0, name);
  const auf = text.indexOf("{", text.indexOf(")", start));
  let tiefe = 0;
  for (let i = auf; i < text.length; i++) {
    if (text[i] === "{") tiefe++;
    if (text[i] === "}" && --tiefe === 0) return { von: auf, bis: i + 1, text: text.slice(auf, i + 1) };
  }
  throw new Error(name);
}

test("AP 2: eigeneOf – ohne Feld, ohne Platz, unbrauchbare Form → KEINE_EIGENEN; unbrauchbare Einträge übersprungen; eingefroren", () => {
  assert.ok(Object.isFrozen(KEINE_EIGENEN));
  assert.deepEqual([...KEINE_EIGENEN], []);
  // ohne Feld (Voreinstellung: lieder steht nicht in fresh())
  assert.equal("lieder" in fresh(), false);
  for (const p of PLAETZE) assert.equal(eigeneOf(fresh(), p.id), KEINE_EIGENEN, p.id);
  for (const st of [null, undefined, {}, { lieder: null }, { lieder: [] }, { lieder: "x" }, { lieder: 5 }]) {
    assert.equal(eigeneOf(st, "4-auf"), KEINE_EIGENEN, JSON.stringify(st));
  }
  const s = { lieder: { "4-auf": ["Kumbaya", 5, "", "x".repeat(LIED_MAX + 1), null, "x".repeat(LIED_MAX)], "5-auf": "Text",
    "7-auf": [], "1-ab": [3], "13-auf": ["fremd"] } };
  assert.deepEqual([...eigeneOf(s, "4-auf")], ["Kumbaya", "x".repeat(LIED_MAX)]);
  assert.ok(Object.isFrozen(eigeneOf(s, "4-auf")));
  for (const p of ["5-auf", "7-auf", "1-ab", "13-auf", "__proto__", "constructor", "", null, 4, "2-auf"]) {
    assert.equal(eigeneOf(s, p), KEINE_EIGENEN, String(p));
  }
  // Prototyp-Schlüssel zählen nicht als Platz
  assert.equal(eigeneOf({ lieder: Object.create({ "4-auf": ["geerbt"] }) }, "4-auf"), KEINE_EIGENEN);
  // über das Ergebnis lässt sich der Stand nicht ändern
  assert.throws(() => { "use strict"; eigeneOf(s, "4-auf").push("x"); });
  assert.equal(s.lieder["4-auf"].length, 6);
});

test("AP 2: zeichenOk – Steuerzeichen, Richtungs-Steuerzeichen, einzelne Surrogate abgelehnt; Emoji und ♪ erlaubt", () => {
  const verboten = [];
  for (let c = 0; c <= 0x1f; c++) verboten.push(c);
  for (let c = 0x7f; c <= 0x9f; c++) verboten.push(c);
  for (let c = 0x202a; c <= 0x202e; c++) verboten.push(c);
  for (let c = 0x2066; c <= 0x2069; c++) verboten.push(c);
  for (const c of verboten) assert.equal(zeichenOk(`a${String.fromCharCode(c)}b`), false, c.toString(16));
  // die Nachbarn der Bereiche sind erlaubt
  for (const c of [0x20, 0x7e, 0xa0, 0x2029, 0x202f, 0x2065, 0x206a]) assert.equal(zeichenOk(`a${String.fromCharCode(c)}b`), true, c.toString(16));
  for (const t of ["\uD800", "a\uDBFF", "\uDC00b", "a\uDFFFb", "\uDC00\uD800"]) assert.equal(zeichenOk(t), false, JSON.stringify(t));
  for (const t of ["😀", "♪ Summ", "Hänschen", "Ça", "ß", "<b>x</b>", "\"&", "a b", ""]) assert.equal(zeichenOk(t), true, t);
  for (const x of [null, undefined, 5, ["a"], {}]) assert.equal(zeichenOk(x), false, String(x));
});

test("AP 2: fuegeHinzu – jeder Grund, bereinigter Text, abgelehnt ändert nichts (Z11)", () => {
  const s = fresh();
  // Bereinigung: Leerraum innen zu einem Leerzeichen, am Rand weg, NFC
  assert.deepEqual(fuegeHinzu(s, "4-auf", "  Alle   Vögel\tsind\u00a0schon da \n"), { ok: true, grund: null, text: "Alle Vögel sind schon da" });
  assert.deepEqual(s.lieder, { "4-auf": ["Alle Vögel sind schon da"] });
  assert.deepEqual(fuegeHinzu(s, "4-auf", "Ha\u0308nschen"), { ok: true, grund: null, text: "Hänschen" });
  assert.equal(s.lieder["4-auf"][1], "H\u00e4nschen");
  const fall = (platz, text, grund, txt) => {
    const vorher = kopie(s);
    assert.deepEqual(fuegeHinzu(s, platz, text), { ok: false, grund, text: txt }, `${platz} ${JSON.stringify(text)}`);
    assert.deepEqual(s, vorher, `${platz} ${JSON.stringify(text)}: Stand unverändert`);
  };
  for (const p of ["13-auf", "0-ab", "4-hoch", "__proto__", "constructor", "", null, 4, undefined]) fall(p, "Kumbaya", "platz", null);
  for (const t of ["", " ", "\t\n", "\u00a0"]) fall("4-auf", t, "leer", "");
  for (const t of [null, undefined, 5, ["Kumbaya"]]) fall("4-auf", t, "leer", null);
  fall("4-auf", "y".repeat(LIED_MAX + 1), "lang", "y".repeat(LIED_MAX + 1));
  fall("4-auf", ` ${"y".repeat(LIED_MAX + 1)} `, "lang", "y".repeat(LIED_MAX + 1));
  for (const t of ["a\u0007b", "a\u0085b", "a\u202Eb", "a\u2066b", "a\uD800b", "\uDC00"]) fall("4-auf", t, "zeichen", t);
  // doppelt: ohne Groß-/Kleinschreibung, nach der Bereinigung
  for (const t of ["hänschen", "HÄNSCHEN", " Hänschen ", "Ha\u0308nschen"]) fall("4-auf", t, "doppelt", t.trim().normalize("NFC"));
  // 60 Zeichen gehen; der dritte Text füllt den Platz, der vierte ist zu viel – auch wenn er sonst passte
  assert.equal(fuegeHinzu(s, "4-auf", "x".repeat(LIED_MAX)).ok, true);
  assert.equal(s.lieder["4-auf"].length, LIED_JE_PLATZ);
  fall("4-auf", "Neu", "voll", "Neu");
  // doppelt geht vor voll; leer, lang, zeichen gehen vor doppelt
  fall("4-auf", "hänschen", "doppelt", "hänschen");
  // ein anderer Platz ist frei; derselbe Text ist dort erlaubt
  assert.equal(fuegeHinzu(s, "4-ab", "Hänschen").ok, true);
  assert.deepEqual(Object.keys(s.lieder), ["4-auf", "4-ab"]);
  // nur state.lieder ändert sich
  assert.deepEqual(ohneLieder(s), ohneLieder(fresh()));
  // ein unbrauchbares Feld wird durch eine gültige Form ersetzt (der Stand trägt danach nur gültige Einträge)
  for (const kaputt of [null, [], "x", { "4-auf": "x", "13-ab": ["y"] }]) {
    const t = { ...fresh(), lieder: kaputt };
    assert.equal(fuegeHinzu(t, "1-auf", "Kumbaya").ok, true);
    assert.deepEqual(t.lieder["1-auf"], ["Kumbaya"]);
  }
});

test("Prüfung Fable AP 2, C1: die Länge zählt nach NFC – länger durch NFC → lang, kürzer durch NFC → gespeichert", () => {
  // U+0958 (Devanagari QA) ist von der Zusammensetzung ausgenommen: NFC zerlegt es in U+0915 U+093C (1 → 2 Zeichen)
  const lang = "\u0958".repeat(31);
  assert.equal(lang.length, 31);
  assert.equal(lang.normalize("NFC").length, 62);
  const s = fresh();
  fuegeHinzu(s, "4-auf", "Kumbaya");
  const vorher = kopie(s);
  assert.deepEqual(fuegeHinzu(s, "4-auf", lang), { ok: false, grund: "lang", text: lang.normalize("NFC") });
  assert.deepEqual(s, vorher, "Stand unverändert");
  // e + U+0301 wird in NFC zu é (2 → 1 Zeichen): 120 Zeichen vorher, 60 nachher – passt genau
  const kurz = "e\u0301".repeat(60);
  assert.equal(kurz.length, 120);
  const r = fuegeHinzu(s, "4-auf", kurz);
  assert.deepEqual(r, { ok: true, grund: null, text: "\u00e9".repeat(60) });
  assert.equal(s.lieder["4-auf"][1].length, LIED_MAX);
  assert.equal(FELD_OK.lieder(s.lieder), true);
});

test("Prüfung Fable AP 2, C2: fuegeHinzu ersetzt ein unbrauchbares Feld – danach genau { Platz: [Text] }, FELD_OK.lieder", () => {
  for (const kaputt of ["xy", [], ["a"], 5]) {
    const t = { ...fresh(), lieder: kaputt };
    assert.deepEqual(fuegeHinzu(t, "2-ab", "Kumbaya"), { ok: true, grund: null, text: "Kumbaya" }, JSON.stringify(kaputt));
    assert.deepEqual(t.lieder, { "2-ab": ["Kumbaya"] }, JSON.stringify(kaputt));
    assert.equal(FELD_OK.lieder(t.lieder), true, JSON.stringify(kaputt));
    assert.equal(standOk(t), true, JSON.stringify(kaputt));
  }
});

test("Prüfung Fable AP 2, C4: fremde oder unbrauchbare Plätze fallen in fuegeHinzu, entferne und reset weg; danach standOk", () => {
  // die Teile: liedTextOk und listeOk sind die Form von FELD_OK.lieder je Platz
  for (const a of [["A"], ["A", "B", "C"], ["Hänschen", "♪"]]) assert.equal(listeOk(a), true, JSON.stringify(a));
  for (const a of [[], ["A", "B", "C", "D"], ["A", "a"], [""], [" A"], ["A  B"], ["A\tB"], ["Ha\u0308nschen"], ["a\u0000"],
    ["x".repeat(LIED_MAX + 1)], [5], "A", null]) {
    assert.equal(listeOk(a), false, JSON.stringify(a));
    assert.equal(FELD_OK.lieder({ "4-auf": a }), false, JSON.stringify(a));
  }
  assert.equal(liedTextOk("x".repeat(LIED_MAX)), true);
  // brauchbareLieder: nur eigene Schlüssel nach PLATZ_ID mit einer Liste nach listeOk, Listen kopiert; sonst null
  const m = { "9-zz": ["q"], "4-auf": ["A"], a: 1, "13-auf": ["B"], "5-ab": ["C", "c"], "7-auf": "D", "1-ab": ["E", "F"] };
  const b = brauchbareLieder(m);
  assert.deepEqual(b, { "4-auf": ["A"], "1-ab": ["E", "F"] });
  assert.notEqual(b["4-auf"], m["4-auf"]);
  for (const x of [null, undefined, "x", 5, [], ["a"], {}, { a: 1 }, { "9-zz": ["q"] }, Object.create({ "4-auf": ["A"] })]) {
    assert.equal(brauchbareLieder(x), null, JSON.stringify(x));
  }
  // fuegeHinzu: aus { "9-zz": ["q"] } wird ein Stand nach standOk
  const s = { ...fresh(), lieder: { "9-zz": ["q"] } };
  assert.equal(standOk(s), false);
  assert.equal(fuegeHinzu(s, "3-auf", "Kuckuck").ok, true);
  assert.deepEqual(s.lieder, { "3-auf": ["Kuckuck"] });
  assert.equal(standOk(s), true);
  // fuegeHinzu: brauchbare Plätze bleiben in ihrer Reihenfolge, fremde fallen weg
  const t = { ...fresh(), lieder: { ...m } };
  assert.equal(fuegeHinzu(t, "4-auf", "B").ok, true);
  assert.deepEqual(t.lieder, { "4-auf": ["A", "B"], "1-ab": ["E", "F"] });
  assert.equal(standOk(t), true);
  // die Liste des Platzes selbst unbrauchbar (zweimal derselbe Text, Steuerzeichen): nur brauchbare Texte, jeder einmal
  const u = { ...fresh(), lieder: { "5-ab": ["C", "c", "a\u0007"], x: 1 } };
  assert.deepEqual([...eigeneOf(u, "5-ab")], ["C", "c", "a\u0007"]);
  assert.deepEqual(fuegeHinzu(u, "5-ab", "c"), { ok: false, grund: "doppelt", text: "c" });
  assert.equal(fuegeHinzu(u, "5-ab", "D").ok, true);
  assert.deepEqual(u.lieder, { "5-ab": ["C", "D"] });
  assert.equal(standOk(u), true);
  // entferne: fremde Plätze fallen weg; der Platz selbst behält nur brauchbare Texte
  const v = { ...fresh(), lieder: { "9-zz": ["q"], "4-auf": ["A", "B"], a: 1 } };
  assert.equal(entferne(v, "4-auf", 0), true);
  assert.deepEqual(v.lieder, { "4-auf": ["B"] });
  assert.equal(standOk(v), true);
  const w = { ...fresh(), lieder: { "9-zz": ["q"], "4-auf": ["A"] } };
  assert.equal(entferne(w, "4-auf", 0), true);
  assert.equal("lieder" in w, false);
  assert.equal(standOk(w), true);
  const x = { ...fresh(), lieder: { "6-auf": ["A", "a", "B", "C", "D"] } };
  assert.equal(entferne(x, "6-auf", 4), true);
  assert.deepEqual(x.lieder, { "6-auf": ["A", "B", "C"] });
  assert.equal(standOk(x), true);
  // reset: { a: 1 } fällt weg, fremde Plätze ebenso; brauchbare bleiben
  assert.equal("lieder" in reset({ ...fresh(), lieder: { a: 1 } }), false);
  assert.equal("lieder" in reset({ ...fresh(), lieder: {} }), false);
  const r = reset({ ...fresh(), lieder: { ...m } });
  assert.deepEqual(r.lieder, { "4-auf": ["A"], "1-ab": ["E", "F"] });
  assert.equal(standOk(r), true);
});

test("Nachprüfung edbc125, N1: entferne kappt einen überfüllten Platz (fremder Stand) auf LIED_JE_PLATZ – die ersten bleiben, danach standOk", () => {
  // ein Stand der App hat höchstens LIED_JE_PLATZ Texte je Platz (FELD_OK lädt keinen anderen); ohne die Kappung
  // bliebe nach entferne eine Liste gegen listeOk stehen
  assert.equal(LIED_JE_PLATZ, 3);
  const s = { ...fresh(), lieder: { "6-auf": ["A", "B", "C", "D", "E"], "2-ab": ["F"] } };
  assert.equal(standOk(s), false);
  assert.equal(entferne(s, "6-auf", 0), true);
  assert.deepEqual(s.lieder, { "6-auf": ["B", "C", "D"], "2-ab": ["F"] });
  assert.equal(listeOk(s.lieder["6-auf"]), true);
  assert.equal(standOk(s), true);
  // auch mitten aus der Liste: die ersten drei der übrigen
  const t = { ...fresh(), lieder: { "6-auf": ["A", "B", "C", "D", "E"] } };
  assert.equal(entferne(t, "6-auf", 2), true);
  assert.deepEqual(t.lieder, { "6-auf": ["A", "B", "D"] });
  assert.equal(standOk(t), true);
});

test("Nachprüfung edbc125, N3: ein abgelehntes fuegeHinzu oder entferne ändert nichts, auch keinen fremden Platz", () => {
  const s = { ...fresh(), lieder: { "6-auf": ["A", "B", "C", "D"], "9-zz": ["q"] } };
  const vorher = kopie(s);
  assert.deepEqual(fuegeHinzu(s, "6-auf", "X"), { ok: false, grund: "voll", text: "X" });
  assert.deepEqual(fuegeHinzu(s, "6-auf", "a"), { ok: false, grund: "doppelt", text: "a" });
  assert.equal(entferne(s, "6-auf", 9), false);
  assert.deepEqual(s, vorher);
  assert.equal(standOk(s), false, "der fremde Stand bleibt, wie er war");
});

test("AP 2: entferne – Index in der Liste von eigeneOf, leerer Platz verliert den Schlüssel, ohne Beispiel kein Feld", () => {
  const s = fresh();
  for (const t of ["A", "B", "C"]) fuegeHinzu(s, "7-auf", t);
  fuegeHinzu(s, "1-ab", "D");
  for (const [p, i] of [["7-auf", 3], ["7-auf", -1], ["7-auf", 1.5], ["7-auf", "0"], ["7-auf", null], ["2-auf", 0], ["13-auf", 0], ["__proto__", 0]]) {
    const vorher = kopie(s);
    assert.equal(entferne(s, p, i), false, `${p} ${i}`);
    assert.deepEqual(s, vorher);
  }
  assert.equal(entferne(s, "7-auf", 1), true);
  assert.deepEqual(s.lieder, { "7-auf": ["A", "C"], "1-ab": ["D"] });
  assert.equal(entferne(s, "1-ab", 0), true);
  assert.deepEqual(s.lieder, { "7-auf": ["A", "C"] });
  assert.equal(entferne(s, "7-auf", 0), true);
  assert.equal(entferne(s, "7-auf", 0), true);
  assert.equal("lieder" in s, false);
  assert.deepEqual(s, fresh());
  assert.equal(entferne(s, "7-auf", 0), false);
  assert.equal("lieder" in s, false);
});

test("AP 2, T12: meldungEigen je Grund – Wortlaut wie PLAN T12 (Entwurf), kein Satz für platz und false, Wortliste", () => {
  const welle = PLAN_TEXT.slice(PLAN_TEXT.indexOf("## Welle „Liedanfänge“ (Plan AP 0)"));
  const zeile = welle.split("\n").find((z) => z.startsWith("| T12 | Meldungen |"));
  const plan = [...zeile.matchAll(/„([^“]*)“/g)].map((m) => m[1]);
  assert.equal(plan.length, 7);
  assert.deepEqual(Object.values(MELDUNG_EIGEN), plan);
  assert.deepEqual(Object.keys(MELDUNG_EIGEN), ["gespeichert", "entfernt", "leer", "lang", "doppelt", "voll", "zeichen"]);
  assert.equal(MELDUNG_EIGEN.lang, `Höchstens ${LIED_MAX} Zeichen.`);
  assert.ok(MELDUNG_EIGEN.voll.startsWith(`Hier ist Platz für ${LIED_JE_PLATZ} Beispiele.`));
  assert.ok(Object.isFrozen(MELDUNG_EIGEN));
  // je Grund über den echten Weg (fuegeHinzu/entferne)
  const s = fresh();
  assert.equal(meldungEigen(fuegeHinzu(s, "3-ab", "A")), "Gespeichert.");
  assert.equal(meldungEigen(fuegeHinzu(s, "3-ab", " ")), MELDUNG_EIGEN.leer);
  assert.equal(meldungEigen(fuegeHinzu(s, "3-ab", "z".repeat(LIED_MAX + 1))), MELDUNG_EIGEN.lang);
  assert.equal(meldungEigen(fuegeHinzu(s, "3-ab", "a\u0000")), MELDUNG_EIGEN.zeichen);
  assert.equal(meldungEigen(fuegeHinzu(s, "3-ab", "a")), MELDUNG_EIGEN.doppelt);
  fuegeHinzu(s, "3-ab", "B"); fuegeHinzu(s, "3-ab", "C");
  assert.equal(meldungEigen(fuegeHinzu(s, "3-ab", "D")), MELDUNG_EIGEN.voll);
  assert.equal(meldungEigen(fuegeHinzu(s, "99-ab", "D")), "");
  assert.equal(meldungEigen(entferne(s, "3-ab", 0)), "Entfernt.");
  assert.equal(meldungEigen(entferne(s, "3-ab", 9)), "");
  for (const x of [null, undefined, {}, { ok: false }, { ok: false, grund: "gespeichert" }, { ok: false, grund: "entfernt" }, "Gespeichert."]) {
    assert.equal(meldungEigen(x), "", JSON.stringify(x));
  }
  assert.deepEqual([...GRUENDE], ["leer", "lang", "zeichen", "doppelt", "voll"]);
  for (const t of Object.values(MELDUNG_EIGEN)) for (const w of WORTLISTE) assert.ok(!t.toLowerCase().includes(w), `${w} in ${t}`);
});

test("AP 2, Z7: 2000 Schritte Hinzufügen/Entfernen über alle Plätze – Stand bis auf lieder gleich, abgelehnt ändert nichts, jede Meldung aus T12", () => {
  const start = gespielt();
  const rest = ohneLieder(start);
  const erlaubt = new Set(Object.values(MELDUNG_EIGEN));
  const zaehler = { ok: 0, weg: 0, wegNein: 0, feldWeg: 0, voll: 0, platzVoll: 0 };
  const gruende = {};
  let schritte = 0;
  const s = start;
  liederLauf(s, ({ schritt, ergebnis, vorher }) => {
    schritte++;
    // kein xp, answered, levels, rep, dayStreak, notes … – alles außer lieder bleibt
    assert.deepEqual(ohneLieder(s), rest, `Schritt ${schritte}`);
    const ok = schritt.art === "dazu" ? ergebnis.ok : ergebnis;
    if (!ok) assert.deepEqual(kopie(s), vorher, `Schritt ${schritte}: abgelehnt ändert nichts`);
    const m = meldungEigen(ergebnis);
    if (ok || (schritt.art === "dazu" && ergebnis.grund !== "platz")) assert.ok(erlaubt.has(m), `${schritte}: ${m}`);
    else assert.equal(m, "");
    if (schritt.art === "dazu") {
      gruende[ergebnis.grund ?? "ok"] = (gruende[ergebnis.grund ?? "ok"] || 0) + 1;
      if (ergebnis.ok) zaehler.ok++;
    } else if (ergebnis) zaehler.weg++; else zaehler.wegNein++;
    if (vorher.lieder && !("lieder" in s)) zaehler.feldWeg++;
    // Form nach jedem Schritt: nur Plätze, 1 bis 3 Texte, jeder gültig (dieselbe Form, die FELD_OK verlangt)
    if ("lieder" in s) {
      assert.equal(FELD_OK.lieder(s.lieder), true, `Schritt ${schritte}`);
      assert.ok(Object.keys(s.lieder).length > 0);
      for (const a of Object.values(s.lieder)) if (a.length === LIED_JE_PLATZ) zaehler.platzVoll++;
    }
    assert.equal(standOk(s), true, `Schritt ${schritte}`);
  });
  assert.equal(schritte, 2000);
  // die Lagen kommen wirklich vor (Untergrenzen aus dem Lauf, gerundet)
  for (const g of ["ok", "platz", ...GRUENDE]) assert.ok((gruende[g] || 0) >= 10, `${g}: ${gruende[g]}`);
  assert.ok(zaehler.weg >= 100 && zaehler.wegNein >= 100, JSON.stringify(zaehler));
  assert.ok(zaehler.feldWeg >= 3, `Feld verschwindet: ${zaehler.feldWeg}`);
  assert.ok(zaehler.platzVoll >= 100, `volle Plätze: ${zaehler.platzVoll}`);
});

test("AP 2, Z11: Grenzen überall gleich – LIED_MAX und LIED_JE_PLATZ in fuegeHinzu und FELD_OK.lieder", () => {
  assert.equal(LIED_MAX, 60);
  assert.equal(LIED_JE_PLATZ, 3);
  const s = fresh();
  assert.equal(fuegeHinzu(s, "5-auf", "x".repeat(LIED_MAX)).ok, true);
  assert.equal(fuegeHinzu(s, "5-auf", "y".repeat(LIED_MAX + 1)).grund, "lang");
  assert.equal(FELD_OK.lieder({ "5-auf": ["x".repeat(LIED_MAX)] }), true);
  assert.equal(FELD_OK.lieder({ "5-auf": ["x".repeat(LIED_MAX + 1)] }), false);
  const texte = Array.from({ length: LIED_JE_PLATZ + 1 }, (_, i) => `Lied ${i}`);
  for (const t of texte.slice(0, LIED_JE_PLATZ)) assert.equal(fuegeHinzu(s, "5-ab", t).ok, true);
  assert.equal(fuegeHinzu(s, "5-ab", texte[LIED_JE_PLATZ]).grund, "voll");
  assert.equal(FELD_OK.lieder({ "5-ab": texte.slice(0, LIED_JE_PLATZ) }), true);
  assert.equal(FELD_OK.lieder({ "5-ab": texte }), false);
  // alle 24 Plätze voll ist eine gültige Form; jeder Platz aus PLAETZE, kein anderer
  const voll = fresh();
  for (const p of PLAETZE) for (const t of texte.slice(0, LIED_JE_PLATZ)) assert.equal(fuegeHinzu(voll, p.id, t).ok, true);
  assert.equal(Object.keys(voll.lieder).length, 24);
  assert.equal(FELD_OK.lieder(voll.lieder), true);
  assert.equal(FELD_OK.lieder({}), true);
});

test("AP 2, Z13: „Die App prüft dein Beispiel nicht.“ – fuegeHinzu liest weder LIEDER noch Töne; derselbe Text auf jedem Platz", () => {
  const teile = [rumpf(quelltext, "fuegeHinzu").text, rumpf(quelltext, "eigeneOf").text,
    quelltext.split("\n").filter((z) => /^(?:const|export const) (?:bereinigt|gleich|zeichenOk|einfach|eigen|NICHT_ERLAUBT) =/.test(z)).join("\n")];
  for (const t of teile) {
    for (const w of ["LIEDER", "liederVon", "erstesLied", "toene", "toeneAb", "paarVon", "PLAETZE", "platzVon", "midi", "dia", "spell"]) {
      assert.ok(!new RegExp(`\\b${w}\\b`).test(t), w);
    }
  }
  const s = fresh();
  for (const p of PLAETZE) assert.equal(fuegeHinzu(s, p.id, "Alle meine Entchen").ok, true, p.id);
  // auch der Titel eines Lieds aus der Liste auf einem anderen Platz
  assert.equal(fuegeHinzu(s, "6-auf", LIEDER[0].titel).ok, true);
});

test("AP 2, C6: lieder im Stand wird in src/ nur über fuegeHinzu und entferne geschrieben (Quelltext)", () => {
  const wurzel = new URL("../", import.meta.url);
  const dateien = (dir) => readdirSync(new URL(dir, wurzel), { withFileTypes: true })
    .flatMap((d) => (d.isDirectory() ? dateien(`${dir}${d.name}/`) : d.name.endsWith(".js") ? [`${dir}${d.name}`] : []));
  const ohneKommentare = (t) => t.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " ")).replace(/(^|\s)(\/\/.*)$/gm, (m, a, b) => a + " ".repeat(b.length));
  const FELD = String.raw`(?:\.\s*lieder|\[\s*["'\x60]lieder["'\x60]\s*\])(?![\w$])`;
  const KETTE = String.raw`(?:\s*(?:\.\s*[\w$]+|\[[^\]\n]*\]))*`;
  const MUSTER = {
    zuweisung: new RegExp(FELD + KETTE + String.raw`\s*(?:(?:\*\*|<<|>>>?|[-+*/%&|^]|\?\?|\|\||&&)?=(?![=>])|\+\+|--)`, "g"),
    loeschen: new RegExp(String.raw`\bdelete\s+[\w$.]*` + String.raw`(?:\[[^\]\n]*\]|\.\s*[\w$]+)*?` + FELD, "g"),
    methode: new RegExp(FELD + KETTE + String.raw`\s*\.\s*(?:push|pop|shift|unshift|splice|sort|reverse|fill|copyWithin)\s*\(`, "g"),
    schluessel: /(?<![\w$.])(?:lieder|["'\x60]lieder["'\x60])\s*:(?!:)|[{,]\s*lieder\s*(?=[,}])/g,
    text: /["'\x60]lieder["'\x60]/g,
  };
  const treffer = (text) => {
    const roh = ohneKommentare(text), out = [];
    for (const [art, re] of Object.entries(MUSTER)) for (const m of roh.matchAll(re)) out.push({ art, at: m.index, zeile: roh.slice(0, m.index).split("\n").length });
    return out;
  };
  // die Muster selbst: jede Schreibweise wird gefunden, Lesen nicht
  const probe = ["s.lieder = 1;", "state.lieder[p] = [];", "x.y.lieder ??= {};", "s[\"lieder\"] = 1;", "delete state.lieder;",
    "delete s.lieder[p];", "s.lieder[p].push(1);", "s.lieder.x.splice(0, 1);", "Object.assign(s, { lieder: {} });", "f({ a, lieder });",
    "const k = \"lieder\";"];
  for (const z of probe) assert.ok(treffer(z).length > 0, z);
  for (const z of ["const a = s.lieder;", "if (s.lieder === x) {}", "f(state.lieder[p]);", "s.lieder && s.lieder.x;", "// s.lieder = 1",
    "import { x } from \"./lieder.js\";", "liederVon(p);", "s.liederAlt = 1;"]) assert.deepEqual(treffer(z), [], z);
  // lieder.js: Schreibstellen nur in den Rümpfen von fuegeHinzu und entferne – und dort mindestens die erwarteten
  const lj = rumpf(quelltext, "fuegeHinzu"), le = rumpf(quelltext, "entferne");
  const inLj = treffer(quelltext);
  for (const t of inLj) assert.ok((t.at > lj.von && t.at < lj.bis) || (t.at > le.von && t.at < le.bis), `src/lieder.js:${t.zeile} (${t.art})`);
  assert.ok(inLj.filter((t) => t.at > lj.von && t.at < lj.bis && t.art === "zuweisung").length >= 1);
  assert.ok(inLj.filter((t) => t.at > le.von && t.at < le.bis && t.art === "zuweisung").length >= 1);
  assert.ok(inLj.filter((t) => t.at > le.von && t.at < le.bis && t.art === "loeschen").length >= 1);
  // übrige Dateien: nur die bekannten Stellen, keine schreibt den Stand über einen anderen Weg
  const sonst = [];
  for (const datei of dateien("src/")) {
    if (datei === "src/lieder.js") continue;
    const text = readFileSync(new URL(datei, wurzel), "utf8");
    for (const t of treffer(text)) sonst.push(`${datei} ${t.art}: ${text.split("\n")[t.zeile - 1].trim()}`);
  }
  assert.deepEqual(sonst.sort(), [
    // reset behält die Beispiele (F12, Z12) – kein neuer Inhalt, nur übernommen
    // geändert (Prüfung Fable AP 2, C4): reset übernimmt nur die brauchbaren Plätze (lieder.brauchbareLieder); vorher
    // '...(s.lieder && typeof s.lieder === "object" && !Array.isArray(s.lieder) ? { lieder: { ...s.lieder } } : {}),'
    "src/store.js schluessel: ...(lieder ? { lieder } : {}),",
    // keine Schreibstellen: die Form beim Laden einer Sicherung und die Liste der erlaubten Felder
    "src/sicherung.js schluessel: lieder: liederOk,",
    'src/sicherung.js text: export const STAND_FELDER = Object.freeze([...Object.keys(fresh()), "stoff", "geuebt", "lieder"]);',
    // geändert (Welle Liedanfänge, AP 4, vorsichtige Variante): scorm.fuerMebis nimmt lieder aus einer flachen Kopie
    // des Stands, bevor er nach mebis geht (LIEDER_IN_MEBIS false) – keine Schreibstelle: der Stand selbst bleibt
    // (Test „fuerMebis verändert den Stand nicht“ in test/scorm.test.js)
    "src/scorm.js schluessel: const { lieder, ...rest } = stand;",
    'src/scorm.js text: if (liederInMebis === true || !stand || typeof stand !== "object" || !("lieder" in stand)) return stand;', // geändert (Prüfung Fable AP 4, C5): === true
  ].sort());
});

/* ---------- Welle Liedanfänge, AP 4, vorsichtige Variante: zurückgestellte Lieder ---------- */

test("AP 4, vorsichtige Variante: ZURUECKGESTELLT = happy-birthday und zarathustra; LIEDER = ALLE_LIEDER ohne sie, Reihenfolge gleich; Daten bleiben", () => {
  assert.deepEqual([...ZURUECKGESTELLT], ["happy-birthday", "zarathustra"]);
  assert.ok(Object.isFrozen(ZURUECKGESTELLT) && Object.isFrozen(GEZEIGT));
  for (const id of ZURUECKGESTELLT) assert.ok(LIEDER.some((l) => l.id === id), `${id}: Datenzeile bleibt`);
  assert.deepEqual(GEZEIGT, LIEDER.filter((l) => !ZURUECKGESTELLT.includes(l.id)));
  assert.equal(GEZEIGT.length, LIEDER.length - ZURUECKGESTELLT.length);
  for (const l of GEZEIGT) assert.equal(LIEDER.find((x) => x.id === l.id), l, "dieselben Objekte");
  // liederVon und erstesLied nennen sie auf keinem Platz
  for (const p of PLAETZE) {
    assert.ok(!liederVon(p.id).some((l) => ZURUECKGESTELLT.includes(l.id)), p.id);
    const e = erstesLied(p.id);
    assert.ok(e === null || !ZURUECKGESTELLT.includes(e.id), p.id);
  }
  assert.equal(erstesLied("12-auf"), null);
  assert.deepEqual(liederVon("7-auf").map((l) => l.id), ["weihnachtsmann", "schaefchen"]);
});

test("AP 4, vorsichtige Variante: docs/LIEDANFAENGE.md nennt im Abschnitt Zurückgestellt genau die Einträge aus ZURUECKGESTELLT mit Nr. und Platz der Tabelle", () => {
  const von = doku.indexOf("## Zurückgestellt, bis Sandra entscheidet"), bis = doku.indexOf("## Plätze ohne Lied");
  assert.ok(von > 0 && bis > von);
  const teil = doku.slice(von, bis);
  const genannt = [...teil.matchAll(/^- Nr\. (\d+), `([a-z0-9-]+)`, Platz (\d+-(?:auf|ab))/gm)].map((m) => [m[1], m[2], m[3]]);
  assert.deepEqual(genannt.map((g) => g[1]).sort(), [...ZURUECKGESTELLT].sort());
  for (const [nr, id, platz] of genannt) {
    const r = HAUPT.rows.find((x) => x[1] === id);
    assert.ok(r, id);
    assert.equal(r[0], nr, id);
    assert.equal(r[2], platz, id);
  }
  // die Zahlen im Satz = was die App zeigt
  const titel = new Set(GEZEIGT.map((l) => l.titel)).size;
  const mit = PLAETZE.filter((p) => liederVon(p.id).length > 0).length;
  assert.ok(teil.includes(`Die App zeigt damit ${GEZEIGT.length} Einträge (${titel} Lieder) auf ${mit} Plätzen; ${24 - mit} Plätze sind leer`));
});
