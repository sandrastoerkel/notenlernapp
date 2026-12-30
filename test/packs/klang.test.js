// Paket „Hören 2“ (src/packs/klang.js; Welle „Hören 2“, AP 4, PLAN Welle „Hören 2“, Abschnitte 2, 3, 6, 7, 8 und 10).
// Das Paket ist noch nicht in PACKS (Registrierung in AP 5a); der Test importiert es direkt. Zusagen: Z2 („erst
// hören“: vor der Antwort keine Note, kein Symbol, keine Vorzeichnung; Knöpfe je Stufe und Schritt dieselben), Z5
// (Ausnahme Stufe 5, F17), Z7 (nie dieselbe Aufgabe direkt hintereinander, verglichen wird, was man hört – dazu die
// Oktav-Paare aus Prüfung AP 2, C2), Z12 (Teil Stufen: genau 5–8 hängen von vz ab), Z13 (alle acht Stufen sind
// Hörstufen). Die Texte rechnet der Test mit music.js neu (Tonleiter, MIDI, helm, gName), nicht mit dem Kern; jede
// Zusage über jede Aufgabe jeder Stufe bei den genannten Tonarten-Auswahlen, nicht über Beispiele.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import klang, { pick, subtitleOf, klingtGleich, ZWEI_SCHRITTE, FOLGEN_KNOEPFE, vorrat, statOf, KLANG_MIT_VZ } from "../../src/packs/klang.js";
import * as kern from "../../src/packs/klang-kern.js";
import hoeren from "../../src/packs/hoeren.js";
import { leereZeile, LEER_LABEL, IV, IV_KEYS, GROB } from "../../src/packs/hoeren-kern.js";
import { HILFE_TITEL, HILFE_TEXT, hilfeHtml } from "../../src/packs/klang-hilfen.js";
import { VORFUEHRUNGEN, TAFELN } from "../../src/packs/klang-demo.js";
import { PACKS } from "../../src/packs/index.js";
import { fresh } from "../../src/store.js";
import {
  hearOf as engineHearOf, hearChordsOf, playChordsOf, hearChanged, hearEvents, helpsHtml, stepsFeedback, stepsResult,
  feedbackText, hasHelps, playMode, KEINE_KLAENGE,
} from "../../src/engine.js";
import { needsOf, skillOf, inBox } from "../../src/repeat.js";
import { startHint, TWO_STEPS_NOTE, HEAR_NOTE } from "../../src/views/practice.js";
import { ROMAN, MAJOR_KEYS, gName, midi, helm, majorScale, pc } from "../../src/music.js";
import { KADENZ_W } from "../../src/chord.js";

const L = Object.fromEntries(klang.levels.map((l) => [l.no, l]));
const NOS = [1, 2, 3, 4, 5, 6, 7, 8];
const MIT = [1, 3, 5, 7];
const VZS = [2, 3, 4, 5, 6, 7];
const T = (vz) => 2 * vz + 1;
const stateVz = (vz) => ({ ...fresh(), klasse: { jahrgang: 7, zweig: null, dran: {}, ...(vz === 4 ? {} : { vz }) } });
// Strich der Formel (geschütztes Leerzeichen, Strich, Wortverbinder, geschütztes Leerzeichen), von Hand geschrieben
const STRICH = "\u00a0–\u2060\u00a0";
const NB = "\u00a0", SHY = "\u00ad";
const D7_WORT = `Dominant${SHY}septakkord`;
// Stufe deg (1 bis 7) der Dur-Tonleiter von k (Name, ohne Oktave)
const ton = (k, deg) => majorScale(k.tonic)[deg - 1];
const gleich = (a, b) => a.letter === b.letter && (a.acc || 0) === (b.acc || 0);
const viewBox = (svg) => svg.match(/^<svg viewBox="([^"]+)"/)[1];
const lcg = (s) => { let seed = s; return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; };
const FORBIDDEN = /nachhilfe|therapie|champion|mühelos|revolutionier|begabung|fehler|falsch|(?<!noten)held|tutoring|wrong|mistake|\bfail|hero|effortless|streak/i;
const WIRKUNG = /fröhlich|traurig|\bhell|dunkel|düster|spannung|reibung|reibt/i;
const MARK = /\p{M}/u;
const ohneTags = (s) => String(s).replace(/<[^>]*>/g, " ");

// Aufgabe zu genau einem Eintrag: jeder Zug des Zufalls wählt den Eintrag i von n (pick ohne ctx.notes, prev null)
function frageZu(level, vz, i, n) {
  return level.question(null, { state: stateVz(vz), rand: () => (i + 0.5) / n });
}
// Jede Aufgabe einer Stufe bei den Auswahlen vzs
function alle(no, fn, vzs = [2, 4, 7]) {
  for (const vz of vzs) {
    const items = vorrat(no, vz);
    items.forEach((it, i) => {
      const q = frageZu(L[no], vz, i, items.length);
      assert.equal(q.item, it, `${L[no].id} vz ${vz}: Eintrag ${i}`);
      fn(q, it, vz);
    });
  }
}
// Richtung und Stimme aus den MIDI-Nummern (nicht aus dem Eintrag)
const richtungVon = (it) => (midi(it.nach) - midi(it.von) === 1 ? "aufwärts" : midi(it.nach) - midi(it.von) === -1 ? "abwärts" : null);
const formel = (folge) => ["I", ROMAN[folge[0] - 1], ROMAN[folge[1] - 1], "I"].join(STRICH);
// Klingen zwei Einträge gleich oder nur eine Oktave verschieden (gleicher Grundton im Klang, gleiche Stimme bzw. Folge)?
// Eigene Rechnung aus MIDI-Nummern (nicht klingtGleich)
const tonart = (it) => pc(midi(it.k.tonic));
function klingtWie(a, b) {
  if (a.art === "intervall") return midi(a.low) === midi(b.low) && midi(a.high) === midi(b.high);
  if (a.art !== b.art || tonart(a) !== tonart(b)) return false;
  return a.art === "aufloesung" ? a.stimme === b.stimme : a.folge.join() === b.folge.join();
}

/* ---------- Paket und Stufen ---------- */

// geändert (Welle Hören 2, AP 5a): „noch nicht in PACKS“ → in PACKS als letztes Paket, genau einmal eingetragen
// (Registrierung in AP 5a, PLAN Welle „Hören 2“, Abschnitt 11)
test("Paket: id klang, Titel und Kurzname „Hören 2“, Untertitel (T2), 8 Stufen klang-1 … -8, Lerntafeln, kein Blitz; in PACKS als letztes Paket", () => {
  assert.equal(klang.id, "klang");
  assert.equal(klang.title, "Hören 2");
  assert.equal(klang.short, "Hören 2");
  assert.equal(klang.subtitle, `Zusammenklänge: Intervalle, ${D7_WORT}, Kadenz – erst hören, dann antworten`);
  assert.equal(klang.blitz, null);
  assert.deepEqual(klang.levels.map((l) => l.id), NOS.map((n) => `klang-${n}`));
  assert.deepEqual(klang.levels.map((l) => l.no), NOS);
  assert.deepEqual(klang.learn.map((b) => b.title), [...TAFELN]);
  assert.equal(klang.learn.filter((b) => b.mount).length, 3);
  assert.equal(PACKS.at(-1), klang, "Registrierung in AP 5a: ganz hinten, nach „Hören“");
  assert.equal(PACKS.at(-2).id, "hoeren");
  assert.equal(PACKS.filter((p) => p.id === "klang").length, 1);
  const index = readFileSync(new URL("../../src/packs/index.js", import.meta.url), "utf8");
  assert.deepEqual([...index.matchAll(/from "(\.\/klang[^"]*)"/g)].map((m) => m[1]), ["./klang.js"], "index.js liest nur klang.js");
});

test("Z13: alle acht Stufen sind Hörstufen (hear: true), Auswahlknöpfe, warten nach der Antwort (autoNext: false); items = Vorrat der Voreinstellung", () => {
  for (const no of NOS) {
    const l = L[no];
    assert.equal(l.hear, true, l.id);
    assert.equal(l.input, "choices", l.id);
    assert.equal(l.autoNext, false, l.id);
    assert.equal(l.items, vorrat(no), l.id);
    assert.equal(l.check({ answer: "x" }, "x"), true);
    assert.equal(l.check({ answer: "x" }, "y"), false);
  }
});

test("Titel (T3–T10), Untertitel (Abschnitt 2, T11) für jedes vz und Hinweise der Startkarten (T12–T18) wörtlich", () => {
  assert.deepEqual(klang.levels.map((l) => l.title), [
    "Intervalle im Zusammenklang", "Intervalle im Zusammenklang ohne Hilfen",
    "Groß, klein, rein im Zusammenklang", "Groß, klein, rein zusammen ohne Hilfen",
    `${D7_WORT}: Leitton und Septime`, `${D7_WORT}: Leitton und Septime ohne Hilfen`,
    "Kadenz hören", "Kadenz hören ohne Hilfen",
  ]);
  const sub = (no, vz) => (typeof L[no].subtitle === "function" ? L[no].subtitle({ state: stateVz(vz) }) : L[no].subtitle);
  for (const vz of VZS) {
    assert.equal(sub(1, vz), "Sekunde bis Quinte · mit Hilfen");
    assert.equal(sub(2, vz), "Sekunde bis Quinte");
    assert.equal(sub(3, vz), "Sekunde bis Quinte · zwei Schritte · mit Hilfen");
    assert.equal(sub(4, vz), "Sekunde bis Quinte · sechs Intervalle");
    assert.equal(sub(5, vz), `Dur bis ${vz} Vorzeichen · zwei Schritte · mit Hilfen`);
    assert.equal(sub(6, vz), `Dur bis ${vz} Vorzeichen · ${2 * T(vz)} Aufgaben`);
    assert.equal(sub(7, vz), `Dur bis ${vz} Vorzeichen · zwei Schritte · mit Hilfen`);
    assert.equal(sub(8, vz), `Dur bis ${vz} Vorzeichen · ${4 * T(vz)} Folgen`);
    for (const no of NOS) assert.equal(subtitleOf(no, { state: stateVz(vz) }), sub(no, vz));
  }
  // ohne Spielstand: die Voreinstellung (4 Vorzeichen; Plan: „18 Aufgaben“, „36 Folgen“)
  assert.equal(L[6].subtitle({}), "Dur bis 4 Vorzeichen · 18 Aufgaben");
  assert.equal(L[8].subtitle(undefined), "Dur bis 4 Vorzeichen · 36 Folgen");
  // nur 5–8 hängen von vz ab (Funktion), 1–4 fester Text
  for (const no of NOS) assert.equal(typeof L[no].subtitle === "function", KLANG_MIT_VZ.includes(no), L[no].id);
  assert.deepEqual(klang.levels.map((l) => l.hint), [
    "Zwei Töne klingen zusammen. Wie weit liegen sie auseinander: Sekunde, Terz, Quarte oder Quinte?",
    "Zwei Töne zusammen. Summ erst den tieferen, dann den höheren – wie weit liegen sie auseinander?",
    "Erst der Abstand, dann genauer: klein, groß oder rein?",
    "Sechs Intervalle bis zur Quinte, beide Töne zusammen. Erst hören, dann wählen.",
    `Erst klingt der ${D7_WORT}, dann die Tonika. Dann eine Stimme allein: Geht sie aufwärts oder abwärts?`,
    "Der Leitton geht einen Halbton aufwärts, die Septime einen Halbton abwärts. Was hörst du?",
    `Vier Akkorde, der erste und der letzte sind die Tonika. Hör auf die zwei in der Mitte: IV. oder V.${NB}Stufe?`,
    `Welche Folge hörst du? Die einfache Kadenz ist I${STRICH}IV${STRICH}V${STRICH}I.`,
  ]);
  // Korrektur-AP 6c: Hinweis 3 ist ein eigener, kürzerer Text (Startkarte bei 320 × 640, Prüfung AP 6b B1); der
  // Hinweis von Hören 7 (live) bleibt wörtlich, wie er war, und ist nicht mehr derselbe wie der von Hören 2 Stufe 3
  assert.equal(hoeren.levels[6].hint, "Erst der Abstand, dann genauer: Sekunden und Terzen gibt es klein und groß, Quarte und Quinte sind rein.");
  assert.notEqual(L[3].hint, hoeren.levels[6].hint);
  // Startkarte: Hörsatz zuerst, bei zwei Schritten „Beide Schritte müssen stimmen.“
  for (const no of NOS) {
    const h = startHint(L[no], {});
    assert.ok(h.startsWith(`${HEAR_NOTE}\n`), L[no].id);
    assert.equal(h.endsWith(` ${TWO_STEPS_NOTE}`), ZWEI_SCHRITTE.includes(no), L[no].id);
  }
});

test("Hilfen genau an 1, 3, 5, 7 (Bereich „tabelle“, Überschrift und Text aus klang-hilfen, Hörbeispiele zur Aufgabe über ctx.q.item); Vorführungen an 3, 5, 7", () => {
  for (const no of NOS) {
    const l = L[no], mit = MIT.includes(no);
    assert.equal(hasHelps(l), mit, l.id);
    assert.equal(inBox(l), !mit, l.id);
    if (!mit) { assert.equal(l.helpTable, undefined); assert.equal(l.demo, undefined); continue; }
    assert.deepEqual(l.helps, ["tabelle"], l.id);
    assert.equal(l.helpsTitle, HILFE_TITEL[no]);
    assert.equal(l.helpText, HILFE_TEXT[no]);
    assert.equal(l.demo, VORFUEHRUNGEN[no], l.id);
    // ohne Aufgabe: Beispiele auf c' bzw. in C-Dur
    assert.equal(l.helpTable(undefined), hilfeHtml(no));
    assert.equal(l.helpTable({}), hilfeHtml(no));
  }
  assert.deepEqual(NOS.filter((no) => L[no].demo), [3, 5, 7]);
  for (const no of MIT) alle(no, (q, it) => {
    assert.equal(L[no].helpTable({ q }), hilfeHtml(no, it), `${L[no].id} ${it.key}`);
    const html = helpsHtml(L[no], q, {});
    assert.ok(html.includes(hilfeHtml(no, it)) && html.includes(HILFE_TEXT[no]), `${L[no].id} ${it.key}`);
  }, [2, 7]);
});

/* ---------- Aufgaben ---------- */

test("question kommt ohne ctx und ohne Spielstand aus (Voreinstellung bis 4 Vorzeichen); q.item ist ein Eintrag des Vorrats, statKey aus statOf, key = item.key, Violinschlüssel", () => {
  for (const no of NOS) for (let i = 0; i < 30; i++) {
    const q = L[no].question(null);
    assert.ok(vorrat(no).includes(q.item), L[no].id);
    assert.equal(q.statKey, statOf(no, q.item));
    assert.equal(q.key, q.item.key);
    assert.equal(q.clef, "treble");
    assert.ok(q.choices.includes(q.answer), L[no].id);
    assert.ok(L[no].check(q, q.answer));
  }
});

test("Z2: vor der Antwort zeigt keine Aufgabe eine Note, ein Symbol oder eine Vorzeichnung – jede Aufgabe jeder Stufe bei vz 2, 4, 7; die Startkarte ebenso", () => {
  const bad = [/notehead/, /class="note/, /keysig/, /dk-satz-symbol/, /class="acc"/, /barline/, /ledger/, /kl-schritt-ring/];
  for (const no of NOS) {
    const leer = KLANG_MIT_VZ.includes(no) ? kern.leerBreit() : leereZeile();
    assert.equal(L[no].example, leer, L[no].id);
    alle(no, (q, it) => {
      assert.equal(q.svg, leer, `${L[no].id} ${it.key}`);
      for (const re of bad) assert.doesNotMatch(q.svg, re, `${L[no].id} ${it.key}`);
      assert.match(q.svg, new RegExp(`aria-label="${LEER_LABEL}"`));
      // kein Schritt bringt eine eigene Zeile mit
      for (const s of q.steps || []) assert.equal(s.svg, undefined);
      // nach der Antwort: die Zeile aus dem Kern (Noten, bei 5–8 mit Vorzeichnung und Symbolen)
      assert.equal(q.revealSvg, kern.revealOf(it));
    });
  }
  // Gegenprobe der Prüfung: eine Zeile mit Vorzeichnung fiele auf
  assert.ok(bad.some((re) => re.test(kern.revealOf(vorrat(5, 7)[0]))));
});

test("Z2: die Knöpfe sind bei jeder Aufgabe einer Stufe (je Schritt) dieselben, in fester Reihenfolge; Stufe 3, Schritt 2 die zwei Formen des richtigen Abstands (wie Hören 7)", () => {
  const SECHS = IV_KEYS.map((k) => IV[k].name);
  const erwartet = {
    1: [GROB], 2: [GROB], 4: [SECHS],
    5: [["aufwärts", "abwärts"], ["Leitton", "Septime"]], 6: [["Leitton", "Septime"]],
    7: [["IV", "V"], ["IV", "V"]],
    8: [[`I${STRICH}IV${STRICH}V${STRICH}I`, `I${STRICH}V${STRICH}IV${STRICH}I`, `I${STRICH}IV${STRICH}IV${STRICH}I`, `I${STRICH}V${STRICH}V${STRICH}I`]],
  };
  assert.deepEqual(GROB, ["Sekunde", "Terz", "Quarte", "Quinte"]);
  for (const no of NOS) alle(no, (q, it) => {
    const sets = q.steps ? q.steps.map((s) => s.choices) : [q.choices];
    if (no === 3) {
      assert.deepEqual(sets[0], GROB);
      const t = IV[it.iv];
      if (t.grob === "Quarte" || t.grob === "Quinte") assert.equal(sets.length, 1, it.key);
      else assert.deepEqual(sets[1], IV_KEYS.filter((k) => IV[k].grob === t.grob).map((k) => IV[k].name), it.key);
      return;
    }
    assert.deepEqual(sets, erwartet[no], `${L[no].id} ${it.key}`);
    // die Antwort steht unter den Knöpfen des letzten Schritts, q.choices = Knöpfe des letzten Schritts
    assert.deepEqual(q.choices, sets[sets.length - 1]);
    assert.ok(q.choices.includes(q.answer));
  });
  // Spalten: zwei bei 4 und 8 (sechs bzw. vier lange Knöpfe), sonst keine; kein Schritt mit Spalten
  for (const no of NOS) alle(no, (q) => {
    assert.equal(q.cols, no === 4 || no === 8 ? 2 : undefined, L[no].id);
    for (const s of q.steps || []) assert.equal(s.cols, undefined);
  }, [4]);
  assert.deepEqual([...FOLGEN_KNOEPFE], erwartet[8][0]);
});

test("Stufen 1–4 gleichen Hören 5–8 bis auf Klang, Zeile und statKey – jeder der 71 Einträge", () => {
  const items = vorrat(1);
  assert.equal(items.length, 71);
  const GLEICH = ["prompt", "answer", "choices", "cols", "steps", "display", "reveal", "partial", "key", "item", "clef", "helpMarks"];
  for (const no of [1, 2, 3, 4]) {
    const h = hoeren.levels[no + 3];
    assert.equal(h.id, `hoeren-${no + 4}`);
    // derselbe Vorrat (Hören 5 dieselbe Liste, 6–8 gleiche Einträge in derselben Reihenfolge)
    assert.deepEqual(h.items.map((it) => it.key), items.map((it) => it.key));
    items.forEach((it, i) => {
      const r = () => (i + 0.5) / items.length;
      const a = L[no].question(null, { rand: r }), b = h.question(null, { rand: r });
      assert.equal(a.item, it);
      assert.equal(b.item.key, it.key);
      for (const f of GLEICH) assert.deepEqual(a[f], b[f], `${L[no].id} ${it.key}: ${f}`);
      // anders: der Klang vor der Antwort (zugleich statt nacheinander), die Zeile danach und der statKey
      assert.equal(a.hearMode, "together");
      assert.notEqual(a.hearMode, b.hearMode || "sequence");
      assert.notEqual(a.revealSvg, b.revealSvg);
      assert.notEqual(a.statKey, b.statKey);
      assert.equal(a.statKey, `${IV[it.iv].name} (im Zusammenklang)`);
    });
  }
});

test("Texte Stufen 1–4: Frage, Schritte, richtig, daneben, Teilerfolg aus music.js (Helmholtz, Halbtöne)", () => {
  const paar = (it) => `${helm(it.low)}–${helm(it.high)}`;
  const ht = (it) => { const n = midi(it.high) - midi(it.low); return `${n} ${n === 1 ? "Halbton" : "Halbtöne"}`; };
  for (const no of [1, 2, 3, 4]) alle(no, (q, it) => {
    const t = IV[it.iv];
    assert.equal(q.prompt, "Welches Intervall hörst du?");
    if (no <= 2) {
      assert.equal(q.answer, t.grob);
      assert.equal(q.display, `${t.grob} (${paar(it)}, ${t.name})`);
      assert.equal(q.reveal, `Richtig wäre: ${t.grob} (${paar(it)}, ${t.name}, ${ht(it)}).`);
    } else if (no === 4 || q.steps.length === 2) {
      assert.equal(q.answer, t.name);
      assert.equal(q.reveal, `Richtig wäre: ${t.name} (${paar(it)}, ${ht(it)}).`);
      assert.equal(q.display, no === 4 ? `${t.name} (${paar(it)}, ${ht(it)})` : `${t.grob} → ${t.name} (${paar(it)}, ${ht(it)})`);
    }
    if (no === 3 && q.steps.length === 2) {
      assert.equal(q.steps[0].ok, `Richtig: eine ${t.grob}.`);
      assert.equal(q.steps[0].bad, `Nicht ganz: Es war eine ${t.grob}.`);
      assert.equal(q.steps[1].prompt, `${t.grob} – klein oder groß?`);
      assert.equal(q.partial, `Klein oder groß stimmt, der Abstand nicht: ${t.grob} → ${t.name}.`);
    }
  }, [4]);
});

test("Texte Stufen 5 und 6: Richtung und Stimme aus MIDI, Leitton = VII. Stufe → Grundton, Septime = IV. Stufe → Terz der Tonika, Symbole aus der Tonleiter – jede Aufgabe bei vz 2–7", () => {
  for (const no of [5, 6]) alle(no, (q, it) => {
    const k = it.k, r = richtungVon(it), leit = r === "aufwärts";
    assert.ok(r, it.key);
    // Leitton: VII. Stufe → I. Stufe; Septime: IV. Stufe → III. Stufe (aus der Tonleiter, nicht aus dem Eintrag)
    assert.ok(gleich(it.von, ton(k, leit ? 7 : 4)) && gleich(it.nach, ton(k, leit ? 1 : 3)), it.key);
    const name = leit ? "Leitton" : "Septime", ziel = leit ? "zum Grundton der Tonika" : "zur Terz der Tonika";
    const d7 = `${gName(ton(k, 5))}7`, tSym = gName(ton(k, 1)), kName = `${gName(ton(k, 1))}-Dur`;
    const paar = `${helm(it.von)}–${helm(it.nach)}`;
    assert.equal(k.name, kName);
    assert.equal(q.answer, name);
    assert.equal(q.display, `${r} → ${name} (${paar}, ${ziel}; ${d7} → ${tSym})`);
    assert.equal(q.reveal, `Richtig wäre: ${name}. ${leit ? "Er" : "Sie"} geht einen Halbton ${r} ${ziel} (${paar}, ${d7} → ${tSym} in ${kName}).`);
    assert.equal(feedbackText(q, true), `Richtig! ${q.display}`);
    if (no === 6) {
      assert.equal(q.prompt, "Leitton oder Septime?");
      assert.equal(q.steps, undefined);
      assert.equal(q.partial, undefined);
      return;
    }
    const [s1, s2] = q.steps;
    assert.equal(q.steps.length, 2);
    assert.equal(q.prompt, s1.prompt);
    assert.equal(s1.prompt, "Eine Stimme allein: Geht sie aufwärts oder abwärts?");
    assert.equal(s1.answer, r);
    assert.equal(s1.ok, `Richtig: Die Stimme geht einen Halbton ${r}.`);
    assert.equal(s1.bad, `Nicht ganz: Die Stimme geht einen Halbton ${r}.`);
    assert.equal(s2.prompt, `Halbton ${r} – Leitton oder Septime?`);
    assert.equal(s2.answer, name);
    assert.equal(q.partial, `Die Stimme stimmt, die Richtung nicht: Halbton ${r} → ${name}.`);
    // Schritt 1 nennt die Stimme nicht (sie ist die Antwort von Schritt 2)
    for (const t of [s1.prompt, s1.ok, s1.bad]) assert.ok(!/Leitton|Septime/.test(t), t);
  }, VZS);
});

test("Texte Stufen 7 und 8: Folge in Stufen und Symbolen aus der Tonleiter, IV. Stufe eine Quarte, V. eine Quinte; nur I – IV – V – I heißt „die einfache Kadenz“", () => {
  let einfach = 0;
  for (const no of [7, 8]) alle(no, (q, it) => {
    const k = it.k, F = formel(it.folge), S = [1, it.folge[0], it.folge[1], 1].map((d) => gName(ton(k, d))).join(STRICH);
    const ist = it.folge[0] === 4 && it.folge[1] === 5;
    if (ist) einfach++;
    // die gehörten Akkorde: Grundtöne aus der Tonleiter
    hearChordsOf(q, 1).forEach((c, j) => assert.ok(gleich(c[0], ton(k, [1, it.folge[0], it.folge[1], 1][j])), it.key));
    assert.equal(q.display, `${F} (${S} in ${k.name})${ist ? " – die einfache Kadenz" : ""}`);
    assert.equal(q.reveal, `Richtig wäre: ${F} (${S} in ${k.name}).${ist ? " Das ist die einfache Kadenz." : ""}`);
    if (no === 8) {
      assert.equal(q.prompt, "Welche Folge hörst du?");
      assert.equal(q.answer, F);
      assert.equal(q.steps, undefined);
      return;
    }
    const [s1, s2] = q.steps, R2 = ROMAN[it.folge[0] - 1], R3 = ROMAN[it.folge[1] - 1];
    const abstand = it.folge[0] === 4 ? "Quarte" : "Quinte";
    assert.equal(s1.prompt, `Tonika, dann ein zweiter Akkord: IV. oder V.${NB}Stufe?`);
    assert.equal(s1.answer, R2);
    assert.equal(s1.ok, `Richtig: die ${R2}.${NB}Stufe, eine ${abstand} über der Tonika.`);
    assert.equal(s1.bad, `Nicht ganz: Es war die ${R2}.${NB}Stufe, eine ${abstand} über der Tonika.`);
    assert.equal(s2.prompt, "Jetzt alle vier Akkorde: Welche Stufe ist der dritte?");
    assert.equal(s2.answer, R3);
    assert.equal(q.answer, R3);
    assert.equal(q.partial, `Der dritte Akkord stimmt, der zweite nicht: ${F}.`);
    // Schritt 1 nennt den dritten Akkord nicht
    assert.ok(![s1.prompt, s1.ok, s1.bad].some((t) => t.includes(F)));
  }, VZS);
  // je vz und Stufe genau eine einfache Kadenz je Tonart
  assert.equal(einfach, 2 * VZS.reduce((s, vz) => s + T(vz), 0));
});

test("Zwei Schritte genau in 3, 5, 7 (twoSteps); Teilerfolg nur bei Schritt 1 daneben und Schritt 2 richtig; die übrigen Stufen einschrittig", () => {
  assert.deepEqual([...ZWEI_SCHRITTE], [3, 5, 7]);
  for (const no of NOS) assert.equal(!!L[no].twoSteps, ZWEI_SCHRITTE.includes(no), L[no].id);
  for (const no of NOS) alle(no, (q) => {
    if (!ZWEI_SCHRITTE.includes(no)) { assert.equal(q.steps, undefined, L[no].id); assert.equal(q.partial, undefined); return; }
    if (q.steps.length === 1) { assert.equal(no, 3); return; }
    assert.equal(stepsFeedback(q, [true, true]), `Richtig! ${q.display}`);
    assert.equal(stepsFeedback(q, [false, true]), q.partial);
    assert.equal(stepsResult(q, [false, true]), "part");
    assert.equal(stepsFeedback(q, [true, false]), q.reveal);
    assert.equal(stepsFeedback(q, [false, false]), q.reveal);
    assert.equal(stepsResult(q, [true, false]), "bad");
    // jeder Schritt hat eine Antwort unter seinen Knöpfen, Schritt 1 Texte für richtig und daneben
    for (const s of q.steps) assert.ok(s.choices.includes(s.answer));
    assert.ok(q.steps[0].ok && q.steps[0].bad);
  }, [2, 7]);
});

test("Z5 Ausnahme Stufe 5 (F17): Schritt 2 folgt aus Schritt 1 über die Regel (aufwärts → Leitton, abwärts → Septime); dafür ist Schritt 1 je Tonart gleich verteilt (einmal aufwärts, einmal abwärts)", () => {
  for (const vz of VZS) {
    const n = {};
    const items = vorrat(5, vz);
    items.forEach((it, i) => {
      const q = frageZu(L[5], vz, i, items.length);
      const [s1, s2] = q.steps;
      // die Ausnahme ausdrücklich: Schritt 2 ist eine Funktion von Schritt 1
      assert.equal(s2.answer, { aufwärts: "Leitton", abwärts: "Septime" }[s1.answer], it.key);
      n[it.k.sig] = n[it.k.sig] || { aufwärts: 0, abwärts: 0 };
      n[it.k.sig][s1.answer]++;
    });
    assert.equal(Object.keys(n).length, T(vz));
    for (const sig of Object.keys(n)) assert.deepEqual(n[sig], { aufwärts: 1, abwärts: 1 }, `vz ${vz} sig ${sig}`);
  }
});

test("Z5 Stufe 7: nach Schritt 1 ist in Schritt 2 jeder der zwei Knöpfe gleich oft richtig (je Tonart und Antwort von Schritt 1); Stufe 8: jede Folge je Tonart einmal", () => {
  for (const vz of VZS) {
    const z = {};
    alle(7, (q, it) => {
      const id = `${it.k.sig}|${q.steps[0].answer}`;
      z[id] = z[id] || { IV: 0, V: 0 };
      z[id][q.steps[1].answer]++;
    }, [vz]);
    assert.equal(Object.keys(z).length, 2 * T(vz));
    for (const id of Object.keys(z)) assert.deepEqual(z[id], { IV: 1, V: 1 }, `vz ${vz} ${id}`);
    const f = {};
    alle(8, (q, it) => { f[`${it.k.sig}|${q.answer}`] = (f[`${it.k.sig}|${q.answer}`] || 0) + 1; }, [vz]);
    assert.equal(Object.keys(f).length, 4 * T(vz));
    assert.ok(Object.values(f).every((c) => c === 1));
  }
});

/* ---------- Klang ---------- */

const midis = (chords) => chords.map((c) => c.map((n) => (typeof n === "number" ? n : midi(n))));

test("Klang: 1–4 beide Töne zugleich vor der Antwort, danach nacheinander, dann zusammen; 5–8 Klänge nacheinander (q.hearChords), danach dieselben (q.playChords)", () => {
  for (const no of [1, 2, 3, 4]) alle(no, (q, it) => {
    assert.equal(hearChordsOf(q), KEINE_KLAENGE);
    assert.equal(q.hearChords, undefined);
    const h = engineHearOf(q);
    assert.deepEqual(h.hear.map(midi), [midi(it.low), midi(it.high)]);
    assert.equal(h.hearMode, "together");
    const ev = hearEvents(q);
    assert.deepEqual(ev.map((e) => e.at), [0, 0]);
    assert.equal(playMode(q), "sequence-together");
    assert.deepEqual(q.play.map(midi), [midi(it.low), midi(it.high)]);
    assert.equal(q.playChords, undefined);
  }, [4]);
  for (const no of [5, 6, 7, 8]) alle(no, (q, it) => {
    assert.equal(q.hear, undefined, "kein q.hear in 5–8 (der Klang kommt aus hearChords)");
    // keine Klaviatur in den Hilfen: helpMarks nur in 1–4 (gleich Hören 5–8; Prüfung AP 4, C3)
    assert.equal(q.helpMarks, undefined, it.key);
    const alle4 = it.art === "aufloesung" ? [it.d7, it.tonika, [it.von], [it.nach]] : it.chords;
    // Schritt 2 (bzw. die Aufgabe): alle Klänge; Stufe 7, Schritt 1: Tonika und zweiter Akkord
    assert.deepEqual(midis(hearChordsOf(q, ZWEI_SCHRITTE.includes(no) ? 1 : 0)), midis(alle4), it.key);
    assert.deepEqual(midis(hearChordsOf(q, 0)), midis(no === 7 ? alle4.slice(0, 2) : alle4), it.key);
    assert.deepEqual(midis(playChordsOf(q)), midis(alle4), it.key);
    assert.equal(hearEvents(q, 0).length, hearChordsOf(q, 0).flat().length);
    // der Vorrat bleibt unberührt: die Aufgabe hält eigene Arrays
    assert.notEqual(q.playChords, it.chords);
  }, [2, 7]);
});

test("Schrittwechsel (Prüfung AP 1, C3; AP 2, C6): jede Aufgabe mit steps[i].hearChords trägt auch q.hearChords; Stufe 5 nur q.hearChords und klingt beim Schrittwechsel nicht neu, Stufe 7 genau einmal mit allen vier Akkorden, Stufe 3 nicht", () => {
  for (const no of NOS) alle(no, (q, it) => {
    const mitSchritt = (q.steps || []).some((s) => "hearChords" in s);
    if (mitSchritt) assert.ok(Array.isArray(q.hearChords) && hearChordsOf(q) !== KEINE_KLAENGE, `${L[no].id} ${it.key}`);
    assert.equal(mitSchritt, no === 7, `${L[no].id}: steps[i].hearChords nur in Stufe 7`);
    for (const s of q.steps || []) for (const f of ["hear", "hearMode"]) assert.ok(!(f in s), `${L[no].id}: kein ${f} im Schritt`);
    if (no === 7) {
      assert.ok("hearChords" in q.steps[0] && !("hearChords" in q.steps[1]));
      assert.equal(hearChanged(q, 0, 1), true);
      assert.equal(hearChordsOf(q, 1), q.hearChords);
    } else if (q.steps && q.steps.length === 2) {
      assert.equal(hearChanged(q, 0, 1), false, `${L[no].id} ${it.key}`);
    }
  }, [2, 7]);
});

/* ---------- Auswahl ---------- */

test("Z7: nie dieselbe Aufgabe direkt hintereinander – verglichen wird, was man hört; 2000 Züge je Stufe bei vz 2, 4, 7 (mit und ohne gewichtete Auswahl)", () => {
  for (const no of NOS) for (const vz of [2, 4, 7]) for (const notes of [undefined, {}]) {
    const rand = lcg(no * 100 + vz + (notes ? 7 : 0));
    let prev = null;
    for (let i = 0; i < 2000; i++) {
      const q = L[no].question(prev, { state: stateVz(vz), rand, ...(notes ? { notes } : {}) });
      if (prev) assert.ok(!klingtWie(q.item, prev.item), `${L[no].id} vz ${vz}: ${q.item.key} nach ${prev.item.key}`);
      prev = q;
    }
  }
});

test("Z7 Oktav-Paare (Prüfung AP 2, C2): gleich geschriebene Tonarten 12 Vorzeichen auseinander mit derselben Stimme bzw. Folge kommen nie direkt nacheinander, auch wenn klangKey verschieden ist – jeder Eintrag als prev, jeder Zug", () => {
  let paare = 0;
  for (const no of [5, 6, 7, 8]) for (const vz of VZS) {
    const items = vorrat(no, vz);
    for (const prev of items) {
      // es gibt solche Paare (bei vz ≥ 5), mit gleichem oder verschiedenem klangKey
      for (const it of items) if (it !== prev && klingtWie(it, prev)) {
        assert.equal(Math.abs(it.k.sig - prev.k.sig), 12, `${it.key} / ${prev.key}`);
        assert.ok(klingtGleich(it, prev));
        if (kern.klangKey(it) !== kern.klangKey(prev)) paare++;
      }
      for (let j = 0; j < items.length; j++) {
        const r = () => (j + 0.5) / items.length;
        const a = pick(items, no, { item: prev }, { rand: r });
        assert.ok(!klingtWie(a, prev), `${no} vz ${vz}: ${a.key} nach ${prev.key}`);
        const b = pick(items, no, prev, { rand: r, notes: {} });
        assert.ok(!klingtWie(b, prev), `${no} vz ${vz}: ${b.key} nach ${prev.key} (notes)`);
      }
    }
  }
  // Cis-/Des-Dur (5/6) und Fis-/Ges-Dur (7/8) liegen eine Oktave auseinander (klangKey verschieden): die Lage kommt vor
  assert.ok(paare > 0, `Oktav-Paare ${paare}`);
  // Stufen 1–4: nur der Klang zählt (Cis–Dis wie Des–Es)
  const a = vorrat(1).find((it) => it.key === "g2|Cis-Dis"), b = vorrat(1).find((it) => it.key === "g2|Des-Es");
  assert.ok(klingtGleich(a, b));
  const drei = vorrat(1).filter((it) => it === a || it === b || it.key === "g3|C-E");
  for (let s = 1; s < 100; s++) assert.equal(pick(drei, 1, { item: a }, { rand: lcg(s) }).key, "g3|C-E");
  // nur ein Eintrag: dann eben dieser
  assert.equal(pick([a], 1, { item: a }, { rand: lcg(3) }), a);
});

test("gewichtete Auswahl (ctx.notes): eine unsichere Gruppe kommt deutlich öfter; Gruppen = statKeys", () => {
  const n1 = { "Septime (gehört)": { ok: 0, bad: 10, hist: "0000000000" }, "Leitton (gehört)": { ok: 10, bad: 0, hist: "1111111111" } };
  let s = 0, prev = null;
  const r1 = lcg(5);
  for (let i = 0; i < 2000; i++) { prev = L[6].question(prev, { notes: n1, rand: r1 }); if (prev.item.stimme === "septime") s++; }
  assert.ok(s > 1200, `Septime ${s} von 2000`);
  const F = `Folge I${STRICH}V${STRICH}V${STRICH}I (gehört)`;
  const n2 = { [F]: { ok: 0, bad: 10, hist: "0000000000" } };
  let v = 0; prev = null;
  const r2 = lcg(11);
  for (let i = 0; i < 2000; i++) { prev = L[8].question(prev, { notes: n2, rand: r2 }); if (prev.statKey === F) v++; }
  assert.ok(v > 600, `${F} ${v} von 2000`);
});

// Prüfung AP 4, B1 (Gegenproben „immer der erste Eintrag der Gruppe“, „ctx.heute nicht an pickAmong“, „zweiter Zug mit
// Math.random“ blieben grün): Stufen 6 und 8 bei vz 7 mit ctx.notes – jeder Eintrag kommt vor und in seiner Gruppe etwa
// gleich oft; derselbe Zufall gibt dieselbe Folge; ein anderer Tag (heute) ändert die Verteilung, wenn eine sichere
// Gruppe lange nicht dran war (adapt.weight: nach TAGE_WIE_NEU Tagen wieder wie neu)
test("gewichtete Auswahl (Prüfung AP 4, B1): jeder Eintrag kommt vor, in der Gruppe etwa gleich verteilt; gleicher Zufall → gleiche Folge; ctx.heute wirkt – Stufen 6 und 8 bei vz 7", () => {
  const heute = "2026-12-20";
  for (const no of [6, 8]) {
    const items = vorrat(no, 7), groups = [...new Set(items.map((it) => statOf(no, it)))];
    const notes = Object.fromEntries(groups.map((g, i) => [g, i === 0
      ? { ok: 1, bad: 9, hist: "0000000001", last: heute }
      : { ok: 10, bad: 0, hist: "1111111111", last: heute }]));
    const lauf = (seed, ns, tag, n = 4000) => {
      const rand = lcg(seed), out = [];
      let prev = null;
      for (let i = 0; i < n; i++) { prev = L[no].question(prev, { state: stateVz(7), notes: ns, rand, heute: tag }); out.push(prev.item); }
      return out;
    };
    const a = lauf(41 + no, notes, heute);
    // jeder Eintrag kommt vor, in seiner Gruppe etwa gleich oft (zwischen der Hälfte und dem Anderthalbfachen)
    const proGruppe = {}, proEintrag = new Map();
    for (const it of a) { const g = statOf(no, it); proGruppe[g] = (proGruppe[g] || 0) + 1; proEintrag.set(it, (proEintrag.get(it) || 0) + 1); }
    for (const it of items) {
      const g = statOf(no, it), inG = items.filter((x) => statOf(no, x) === g).length, soll = proGruppe[g] / inG, ist = proEintrag.get(it) || 0;
      assert.ok(ist > 0.5 * soll && ist < 1.5 * soll, `${L[no].id} ${it.key}: ${ist} statt etwa ${soll.toFixed(1)}`);
    }
    // gleicher Zufall → dieselbe Folge (kein Zug aus Math.random)
    assert.deepEqual(lauf(41 + no, notes, heute, 500).map((it) => it.key), a.slice(0, 500).map((it) => it.key));
    // ctx.heute: Gruppe 0 sicher, zuletzt vor langer Zeit; die übrigen sicher, zuletzt gestern
    const alt = Object.fromEntries(groups.map((g, i) => [g, { ok: 10, bad: 0, hist: "1111111111", last: i === 0 ? "2026-10-01" : "2026-12-19" }]));
    const anteil = (tag) => lauf(53 + no, alt, tag).filter((it) => statOf(no, it) === groups[0]).length;
    const spaet = anteil(heute), frueh = anteil("2026-10-02");
    // heute: Gruppe 0 wieder wie neu (Gewicht 2 gegen 1), am 02.10. alle gleich sicher
    assert.ok(spaet - frueh > 0.05 * 4000, `${L[no].id}: Gruppe 0 ${spaet} (heute) gegen ${frueh} (02.10.)`);
  }
});

test("question ohne Nebenwirkung: gleicher Zufall → gleiche Aufgabe, Vorrat unverändert", () => {
  for (const no of NOS) {
    const a = L[no].question(null, { rand: lcg(8) });
    L[no].question(null);
    const b = L[no].question(null, { rand: lcg(8) });
    assert.equal(a.item, b.item, L[no].id);
    assert.ok(Object.isFrozen(vorrat(no)));
  }
});

test("Z12 (Teil Stufen): genau die Stufen 5–8 hängen von vz ab – im Vorrat und in question mit Spielstand; ohne Spielstand die Voreinstellung", () => {
  assert.deepEqual([...KLANG_MIT_VZ], [5, 6, 7, 8]);
  for (const no of NOS) {
    const mit = KLANG_MIT_VZ.includes(no);
    for (const vz of VZS) assert.equal(vorrat(no, vz) === vorrat(no, 4), !mit || vz === 4, `${L[no].id} vz ${vz}`);
    for (const vz of [2, 7]) {
      let ueber = 0, prev = null;
      const rand = lcg(no + vz);
      for (let i = 0; i < 300; i++) {
        prev = L[no].question(prev, { state: stateVz(vz), rand });
        assert.ok(vorrat(no, vz).includes(prev.item), `${L[no].id} vz ${vz}`);
        if (mit) {
          assert.ok(Math.abs(prev.item.k.sig) <= vz, prev.item.key);
          if (Math.abs(prev.item.k.sig) > 4) ueber++;
        }
      }
      if (mit && vz === 7) assert.ok(ueber > 0, `${L[no].id}: bei vz 7 eine Tonart über 4 Vorzeichen`);
    }
  }
  // ohne Spielstand nur bis 4 Vorzeichen
  for (const no of KLANG_MIT_VZ) for (let i = 0; i < 100; i++) assert.ok(Math.abs(L[no].question(null).item.k.sig) <= 4);
});

/* ---------- Zeile ---------- */

test("Notenzeile vor und nach der Antwort gleich hoch, 5–8 auch gleich breit (KADENZ_W); Startkarte ebenso – jede Aufgabe bei vz 2, 4, 7", () => {
  for (const no of NOS) {
    const vb = viewBox(L[no].example);
    if (KLANG_MIT_VZ.includes(no)) assert.equal(vb, `0 0 ${KADENZ_W} 122`);
    else assert.equal(vb.split(" ")[3], "122");
    alle(no, (q, it) => {
      const a = viewBox(q.svg).split(" "), b = viewBox(q.revealSvg).split(" ");
      assert.equal(a[3], b[3], `${L[no].id} ${it.key}: Höhe`);
      if (KLANG_MIT_VZ.includes(no)) assert.equal(a[2], b[2], `${L[no].id} ${it.key}: Breite`);
      assert.equal(viewBox(q.svg), vb);
    });
  }
});

/* ---------- Kanten (Abschnitt 7) ---------- */

test("Kanten-Form: needs, stepNeeds, skill und guess wie Abschnitt 7; Ziele vorhanden, ohne Hilfen, früher, mit skill; needs nur, wo die Voreinstellung etwas anderes ergäbe", () => {
  // geändert (Welle Hören 2, AP 5a): klang steht jetzt in PACKS (bis AP 5a: [...PACKS, klang])
  const ALLE = PACKS;
  assert.equal(ALLE.at(-1), klang);
  const TAB = {
    1: { needs: ["hoeren-6"] },
    2: { needs: ["hoeren-6"], skill: "Intervalle im Zusammenklang hören" },
    3: { needs: ["klang-2", "hoeren-8"], stepNeeds: [["klang-2"], ["hoeren-8"]] },
    4: { needs: ["klang-2", "hoeren-8"] },
    5: { needs: ["hoeren-2", "dreiklang-12"], stepNeeds: [["hoeren-2"], ["dreiklang-12"]] },
    6: { needs: ["hoeren-2", "dreiklang-12"], guess: true },
    7: { needs: ["hoeren-6", "kadenz-6"] },
    8: { needs: ["hoeren-6", "kadenz-6"] },
  };
  const pos = (id) => {
    for (let pi = 0; pi < ALLE.length; pi++) { const li = ALLE[pi].levels.findIndex((l) => l.id === id); if (li >= 0) return { pi, li, l: ALLE[pi].levels[li] }; }
    return null;
  };
  const self = ALLE.length - 1;
  for (const no of NOS) {
    const l = L[no], t = TAB[no];
    assert.deepEqual(l.needs, t.needs, l.id);
    assert.deepEqual(needsOf(ALLE, l.id), t.needs, l.id);
    assert.deepEqual(l.stepNeeds, t.stepNeeds, `${l.id}: stepNeeds`);
    assert.equal(l.skill, t.skill, `${l.id}: skill`);
    assert.equal(l.guess, t.guess, `${l.id}: guess`);
    if (l.stepNeeds) {
      assert.equal(l.stepNeeds.length, 2);
      for (const id of l.stepNeeds.flat()) assert.ok(l.needs.includes(id), `${l.id}: ${id} in needs`);
    }
    for (const id of [...l.needs, ...(l.stepNeeds || []).flat()]) {
      const p = pos(id);
      assert.ok(p, `${l.id} → ${id}: gibt es nicht`);
      assert.ok(inBox(p.l), `${l.id} → ${id}: Ziel hat Hilfen`);
      assert.ok(p.pi < self || p.li < no - 1, `${l.id} → ${id}: nicht früher`);
      assert.ok(p.l.skill && skillOf(p.l) === p.l.skill, `${l.id} → ${id}: skill fehlt`);
    }
    // Voreinstellung: die letzte Stufe ohne Hilfen davor im Paket
    const prev = klang.levels.slice(0, no - 1).filter(inBox).pop();
    assert.notDeepEqual(l.needs, prev ? [prev.id] : [], `${l.id}: needs gleich der Voreinstellung`);
  }
  // skill im Paket genau an den Stufen, auf die verwiesen wird (klang-2)
  const ref = new Set(klang.levels.flatMap((l) => [...l.needs, ...(l.stepNeeds || []).flat()]).filter((id) => id.startsWith("klang-")));
  assert.deepEqual([...ref], ["klang-2"]);
  assert.deepEqual(klang.levels.filter((l) => l.skill).map((l) => l.id), ["klang-2"]);
  // keine Stufe ohne hear hat eine Kante auf das Paket (Z11, Teil Paket: es gibt sie gar nicht)
  // geändert (Welle Hören 2, AP 5a): seit der Registrierung zählen die Stufen des Pakets mit (klang-3/-4 → klang-2) –
  // die Zusage gilt den Stufen ohne hear (Z11); jede Stufe mit einer Kante auf das Paket ist eine Stufe des Pakets
  for (const p of PACKS) for (const l of p.levels) {
    if (!needsOf(PACKS, l.id).some((id) => id.startsWith("klang-"))) continue;
    assert.ok(l.hear === true && p === klang, l.id);
  }
});

test("guess genau an der Stufe mit nur zwei Knöpfen in einem Schritt (6); Stufen 5 und 7 haben zwei Schritte", () => {
  for (const no of NOS) {
    let zwei = true, prev = null;
    for (let i = 0; i < 100; i++) {
      prev = L[no].question(prev, { state: stateVz(7) });
      const steps = Array.isArray(prev.steps) ? prev.steps : [prev];
      zwei = zwei && steps.length === 1 && steps[0].choices.length === 2;
    }
    assert.equal(zwei, L[no].guess === true, L[no].id);
  }
});

/* ---------- Texte, Wortliste, Glyphen ---------- */

// alle Zeichenketten eines Werts (Aufgabe, Bild einer Vorführung); Funktionen werden mit ctx aufgerufen
function strings(v, ctx, out = [], depth = 0) {
  if (depth > 6 || v === null || v === undefined) return out;
  if (typeof v === "string") out.push(v);
  else if (typeof v === "function") { try { strings(v(ctx), ctx, out, depth + 1); } catch (e) { /* braucht anderes */ } }
  else if (Array.isArray(v)) v.forEach((x) => strings(x, ctx, out, depth + 1));
  else if (typeof v === "object") Object.values(v).forEach((x) => strings(x, ctx, out, depth + 1));
  return out;
}

test("Wortliste, keine Wirkung, kombinierende Zeichen, deutsche Namen: direkt an allen Texten und Zeilen des Pakets (Titel, Hinweise, jede Aufgabe bei vz 2–7, Hilfen, Vorführungen, Lerntafeln) und am Quelltext", () => {
  const texte = [klang.title, klang.short, klang.subtitle];
  for (const no of NOS) {
    const l = L[no];
    texte.push(l.title, l.hint, typeof l.subtitle === "function" ? l.subtitle({}) : l.subtitle, l.example);
    if (l.skill) texte.push(l.skill);
    alle(no, (q) => {
      for (const f of ["prompt", "display", "reveal", "partial", "svg", "revealSvg", "statKey", "answer"]) if (q[f]) texte.push(q[f]);
      texte.push(...q.choices);
      for (const s of q.steps || []) texte.push(...strings(s, {}));
      if (hasHelps(l)) texte.push(helpsHtml(l, q, {}));
      if (l.demo) texte.push(...strings(l.demo(q), {}));
    }, VZS.filter((vz) => KLANG_MIT_VZ.includes(no) || vz === 7));
  }
  for (const b of klang.learn) texte.push(b.title, b.render());
  assert.ok(texte.length > 5000, `${texte.length} Texte`);
  for (const s of texte) {
    assert.ok(!FORBIDDEN.test(s), s.slice(0, 200));
    assert.ok(!WIRKUNG.test(ohneTags(s)), s.slice(0, 200));
    assert.ok(!MARK.test(s), s.slice(0, 200));
    assert.ok(!/\b[A-H]b\d?\b|\bflat\b|\bsharp\b/.test(ohneTags(s)), s.slice(0, 200));
  }
  const src = readFileSync(new URL("../../src/packs/klang.js", import.meta.url), "utf8");
  assert.ok(!FORBIDDEN.test(src));
  assert.ok(!MARK.test(src));
  // Gegenprobe der Prüfungen
  assert.ok(FORBIDDEN.test("Das war falsch") && FORBIDDEN.test("Held") && !FORBIDDEN.test("Notenheld"));
  assert.ok(WIRKUNG.test("klingt hell") && !WIRKUNG.test("Halbton"));
  assert.ok(MARK.test("a\u0301") && !MARK.test(`${SHY}\u2060${NB}`));
});

test("Typografie: „Dominantseptakkord“ in Titeln, Hinweisen und Untertitel nur mit weichem Trennzeichen; Formel und Symbolfolge nur unteilbar; „IV. Stufe“/„V. Stufe“ mit geschütztem Leerzeichen – jede Aufgabe bei vz 2–7", () => {
  const texte = [klang.subtitle];
  for (const no of NOS) {
    texte.push(L[no].title, L[no].hint);
    alle(no, (q) => {
      for (const f of ["prompt", "display", "reveal", "partial"]) if (q[f]) texte.push(q[f]);
      texte.push(...q.choices);
      for (const s of q.steps || []) texte.push(s.prompt, s.ok || "", s.bad || "", ...s.choices);
    }, VZS);
  }
  for (const t of texte) {
    assert.ok(!/Dominantseptakkord/.test(t), t);
    // kein Strich mit gewöhnlichem Leerzeichen zwischen Stufen oder Symbolen („I – IV“, „D – G“)
    assert.ok(!/(^|[\s(])(I|IV|V|[A-H](is|es|s)?) – /.test(t), t);
    assert.ok(!/\b(IV|V)\. Stufe/.test(t), t);
  }
  assert.ok(texte.some((t) => t.includes(D7_WORT)));
  assert.ok(texte.some((t) => t.includes(`I${STRICH}IV${STRICH}V${STRICH}I`)));
  // Gegenprobe der Muster
  assert.ok(/(^|[\s(])(I|IV|V|[A-H](is|es|s)?) – /.test("(D – G"));
  assert.ok(/\b(IV|V)\. Stufe/.test("die V. Stufe"));
});

test("statKeys (T53, T54): 1–4 „… (im Zusammenklang)“, 5/6 „Leitton/Septime (gehört)“, 7/8 „Folge ⟨F⟩ (gehört)“; Stufe mit und ohne Hilfen teilen sich die Einträge", () => {
  const byNo = (no) => [...new Set(vorrat(no, 7).map((it) => statOf(no, it)))].sort();
  assert.deepEqual(byNo(1), IV_KEYS.map((k) => `${IV[k].name} (im Zusammenklang)`).sort());
  for (const no of [2, 3, 4]) assert.deepEqual(byNo(no), byNo(1));
  assert.deepEqual(byNo(5), ["Leitton (gehört)", "Septime (gehört)"]);
  assert.deepEqual(byNo(6), byNo(5));
  assert.deepEqual(byNo(7), [[4, 5], [5, 4], [4, 4], [5, 5]].map((f) => `Folge ${formel(f)} (gehört)`).sort());
  assert.deepEqual(byNo(8), byNo(7));
});

test("Quelltext: klang.js liest nur die Module des Plans (adapt, music, klasse, hoeren-kern, kadenz-kern, klang-kern, klang-hilfen, klang-demo); vz nur über vzOf", () => {
  const src = readFileSync(new URL("../../src/packs/klang.js", import.meta.url), "utf8");
  const imports = src.split("\n").filter((l) => /^\s*import\b/.test(l)).map((l) => (/["']([^"']+)["'];?\s*$/.exec(l) || [, l])[1]).sort();
  // mehrzeilige Importe: die Zeile mit „from“ zählt
  const from = [...src.matchAll(/^\} from "([^"]+)";$/gm)].map((m) => m[1]);
  assert.ok(!/\bimport\s*\(/.test(src), "kein dynamisches import");
  assert.deepEqual([...imports.filter((x) => x.startsWith(".")), ...from].sort(), [
    "../adapt.js", "../klasse.js", "../music.js", "./hoeren-kern.js", "./kadenz-kern.js", "./klang-demo.js", "./klang-hilfen.js", "./klang-kern.js",
  ]);
  assert.ok(!/klasse\.vz|\.klasse\b/.test(src.replace(/\/\/.*$/gm, "")), "vz nur über vzOf");
  assert.ok(!/["'`]klang-\d/.test(src.replace(/\/\/.*$/gm, "").replace(/needs: \[[^\]]*\]|stepNeeds: \[[^\n]*\]/g, "")), "keine Stufen-ID von Hand außer in den Kanten");
});

// geändert (Welle Hören 2, AP 6a): CACHE ist jetzt -29 statt unverändert -28 – die Zeile CACHE ändert nach dem Plan
// nur AP 6a (PLAN Welle „Hören 2“, Abschnitt 11), bis dahin blieb sie -28.
// geändert (Welle Liedanfänge, AP 5): statt der festen Nummer -29 „mindestens 29“ wie test/sw.test.js – sonst wird der
// Test bei jedem Cache-Schritt rot (Regelvorschlag LESSONS 21.12.2026; PLAN Welle „Liedanfänge“, Abschnitt 11, AP 5)
test("Cache: klang.js direkt nach klang-demo.js in sw.js (PRECACHE) und src/mebis-paket.js (PAKET_DATEIEN); CACHE seit AP 6a mindestens -29", () => {
  for (const f of ["../../sw.js", "../../src/mebis-paket.js"]) {
    const s = readFileSync(new URL(f, import.meta.url), "utf8");
    assert.ok(s.includes('  "./src/packs/klang-kern.js",\n  "./src/packs/klang-hilfen.js",\n  "./src/packs/klang-demo.js",\n  "./src/packs/klang.js",\n'), f);
  }
  const n = +readFileSync(new URL("../../sw.js", import.meta.url), "utf8").match(/^const CACHE = "notenheld-v[\d.]+-(\d+)";$/m)[1];
  assert.ok(n >= 29, String(n));
});

test("Gegenprobe der eigenen Rechnung: klingtWie erkennt Oktav-Paare und gleich klingende Tonarten, nicht aber verschiedene Stimmen", () => {
  const it = vorrat(5, 7);
  const cis = it.find((x) => x.k.sig === 7 && x.stimme === "leitton"), des = it.find((x) => x.k.sig === -5 && x.stimme === "leitton");
  const desS = it.find((x) => x.k.sig === -5 && x.stimme === "septime");
  assert.ok(cis && des && desS);
  assert.ok(klingtWie(cis, des) && klingtGleich(cis, des));
  assert.notEqual(kern.klangKey(cis), kern.klangKey(des));
  assert.ok(!klingtWie(cis, desS) && !klingtGleich(cis, desS));
  assert.ok(MAJOR_KEYS.length === 15);
});
