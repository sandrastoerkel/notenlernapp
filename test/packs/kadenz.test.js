// Paket „Kadenz und Akkordsymbole“ (src/packs/kadenz.js; Welle Kadenz, AP 5, PLAN Welle Kadenz, Abschnitte 3, 6, 7
// und 8). Seit AP 6 ist das Paket in PACKS (zwischen „Dreiklänge“ und „Hören“); der Test importiert es weiter direkt. Die Erwartungen rechnet er mit
// music.js neu (Halbtöne über midi, Stufen über majorScale und degreeTriad, Symbole über gName und eine eigene Regel),
// nicht mit akkordSymbol, kadenzVon oder stufenKnoepfe aus dem Rechenkern. Zusagen Z2 (Teil Stufen), Z5, Z6 und Z7
// werden über jede Aufgabe jeder Stufe bei den genannten Tonarten-Auswahlen geprüft, nicht über Beispiele.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import kadenz, { pick, subtitleOf } from "../../src/packs/kadenz.js";
import { vorrat, statOf, KADENZ_MIT_VZ, KADENZ_FORMEL, FORMEL_STRICH } from "../../src/packs/kadenz-kern.js";
import { HILFEN } from "../../src/packs/kadenz-hilfen.js";
import { VORFUEHRUNGEN, kadenzFolge, boards } from "../../src/packs/kadenz-demo.js";
import { PACKS } from "../../src/packs/index.js";
import { VZ_WERTE } from "../../src/klasse.js";
import { fresh } from "../../src/store.js";
import {
  hasHelps, helpsHtml, helpFrom, HELP_OCTAVES, stepInput, checkStep, levelNoteSteps, stepsFeedback, stepsResult, waitsAfter,
  feedbackText, playChordsOf, makeRound, keepTogether, keepStufe,
} from "../../src/engine.js";
import { needsOf, skillOf, inBox, gapsOf } from "../../src/repeat.js";
import { startHint, TWO_STEPS_NOTE } from "../../src/views/practice.js";
import { LETTERS, ROMAN, MAJOR_KEYS, gName, midi, majorScale, degreeTriad } from "../../src/music.js";
import { KADENZ_W } from "../../src/chord.js";

const L = Object.fromEntries(kadenz.levels.map((l) => [l.no, l]));
const NOS = [1, 2, 3, 4, 5, 6, 7, 8];
const MIT = [1, 3, 5, 7];
const VZS = [2, 3, 4, 5, 6, 7];
const stateVz = (vz) => ({ ...fresh(), klasse: { jahrgang: 7, zweig: null, dran: {}, ...(vz === 4 ? {} : { vz }) } });
const key = (n) => `${n.letter}${n.octave}${n.acc}`;
// Die Formel „I – IV – V – I“ ganz unteilbar: vor jedem Strich ein geschütztes Leerzeichen (U+00A0), danach der
// Wortverbinder U+2060 und ein geschütztes Leerzeichen; hier von Hand geschrieben, nicht aus KADENZ_FORMEL
// (Korrektur-AP nach Prüfung AP 7b, B2)
const FORMEL = "I\u00a0–\u2060\u00a0IV\u00a0–\u2060\u00a0V\u00a0–\u2060\u00a0I";
const nm = (ns) => ns.map(gName).join(" – ");
const semi = (a, b) => (((midi(b) - midi(a)) % 12) + 12) % 12;
const li = (n) => LETTERS.indexOf(n.letter);
// Typ und Symbol nach eigener Regel (Halbtöne der unteren Terz; deutscher Name, Moll mit „m“)
const typVon = (ns) => ({ "4,3": "dur", "3,4": "moll" })[`${semi(ns[0], ns[1])},${semi(ns[1], ns[2])}`];
const symbolVon = (root, typ) => gName(root) + (typ === "moll" ? "m" : "");
const TYP = { dur: "Dur", moll: "Moll" };
const label = (root, typ) => (typ === "dur" ? `${gName(root)}-Dur-Dreiklang` : `${gName(root).toLowerCase()}-Moll-Dreiklang`);
const FN = { 1: "Tonika", 4: "Subdominante", 5: "Dominante" };
const gleich = (a, b) => a.letter === b.letter && a.acc === b.acc;
// Zufall mit Startwert (Park–Miller)
const lcg = (s) => { let seed = s; return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; };
// Wort im Text (nicht als Teil eines längeren Worts)
// Text der Zeile (ohne Tags und Attribute)
const textIn = (svg) => svg.replace(/<[^>]*>/g, " ");
const wort = (t, w) => new RegExp(`(?<![\\p{L}])${w}(?![\\p{L}])`, "u").test(t);

// Aufgabe zu genau einem Eintrag des Vorrats: Der erste Zug des Zufalls wählt den Eintrag (pick ohne ctx.notes),
// die weiteren mischen nur die Knöpfe (stufenKnoepfe in 6, 7, 8)
function frageZu(level, vz, i, n, r2 = 0.37) {
  let c = 0;
  return level.question(null, { state: stateVz(vz), rand: () => (c++ === 0 ? (i + 0.5) / n : r2) });
}
// Jede Aufgabe einer Stufe bei den Auswahlen vzs (und je Wert r2 des zweiten Zugs)
function alle(no, fn, vzs = [2, 4, 7], r2s = [0.37]) {
  for (const vz of vzs) {
    const items = vorrat(no, vz);
    for (const r2 of r2s) items.forEach((it, i) => {
      const q = frageZu(L[no], vz, i, items.length, r2);
      assert.equal(q.item, it, `${L[no].id} vz ${vz}: Eintrag ${i}`);
      fn(q, it, vz);
    });
  }
}
// Tonart, Stufe und Grundton der Antwort (Stufen 5 bis 8)
const stufeVon = (no, it) => (no >= 7 ? [4, 5][it.fehlt - 1] : it.deg);
const grundVon = (no, it) => (no >= 7 ? it.chords[it.fehlt][0] : it.root);

/* ---------- Paket und Stufen ---------- */

// geändert (Welle Kadenz, AP 6): Das Paket ist jetzt registriert – genau einmal in PACKS, zwischen „Dreiklänge“ und
// „Hören“ (PLAN Welle Kadenz, F2); bis AP 5 verlangte der Test, dass es noch fehlt.
test("Paket: id, Titel, 8 Stufen kadenz-1 … -8, Eingaben, Hilfen und Vorführungen in den ungeraden; in PACKS zwischen Dreiklängen und Hören", () => {
  assert.equal(PACKS.filter((p) => p.id === "kadenz").length, 1);
  assert.ok(PACKS.includes(kadenz), "Registrierung in AP 6");
  const ids = PACKS.map((p) => p.id);
  assert.deepEqual(ids.slice(ids.indexOf("dreiklang"), ids.indexOf("dreiklang") + 3), ["dreiklang", "kadenz", "hoeren"]);
  assert.equal(kadenz.id, "kadenz");
  assert.equal(kadenz.title, "Kadenz und Akkordsymbole");
  assert.equal(kadenz.short, "Kadenz");
  assert.ok(kadenz.subtitle && !/\d+ Stufen/.test(kadenz.subtitle));
  assert.equal(kadenz.blitz, null);
  assert.ok(Array.isArray(kadenz.learn) && kadenz.learn.length > 0);
  assert.deepEqual(kadenz.levels.map((l) => l.id), NOS.map((n) => `kadenz-${n}`));
  assert.deepEqual(kadenz.levels.map((l) => l.input), ["choices", "choices", "letters", "letters", "letters", "choices", "choices", "choices"]);
  for (const l of kadenz.levels) {
    assert.ok(l.title && l.hint && typeof l.subtitle === "function", l.id);
    assert.ok(l.example.startsWith("<svg") && l.example === l.example.trim(), l.id);
    assert.equal(hasHelps(l), MIT.includes(l.no), `${l.id}: Hilfen`);
    // Namensraster mit Vorzeichen in 3, 4, 5 (die Schreibweise zählt, keine Klaviatur-Zahl)
    assert.equal(!!l.acc, [3, 4, 5].includes(l.no), l.id);
    assert.equal(!!l.namesOnly, [3, 4, 5].includes(l.no), l.id);
    assert.equal(l.items, vorrat(l.no), `${l.id}: items = Vorrat der Voreinstellung`);
    if (MIT.includes(l.no)) {
      for (const f of ["helps", "helpsTitle", "helpText", "helpTable"]) assert.equal(l[f], HILFEN[l.no][f], `${l.id}.${f}`);
      assert.equal(l.demo, VORFUEHRUNGEN[l.no], `${l.id}: Vorführung`);
    } else {
      assert.ok(!l.demo && !l.helps, l.id);
      assert.equal(helpsHtml(l, l.question(null)), "", l.id);
    }
  }
  // Titel nach Abschnitt 2; ohne Hilfen „… ohne Hilfen“
  assert.deepEqual(kadenz.levels.map((l) => l.title), [
    "Akkordsymbole Dur und Moll", "Akkordsymbole Dur und Moll ohne Hilfen", "Akkordsymbol: die Terz", "Akkordsymbol: die Terz ohne Hilfen",
    // geändert (Welle Kadenz, Korrektur-AP): Formel in den Titeln 7 und 8 mit geschützten Leerzeichen (Prüfung AP 7b,
    // B2/K1: bei 320 px brach „Kadenz I – IV – / V – I ohne Hilfen“ mitten in der Formel); Wortlaut sonst gleich
    "Haupt- und Nebenstufen", "Haupt- und Nebenstufen ohne Hilfen", `Kadenz ${FORMEL}`, `Kadenz ${FORMEL} ohne Hilfen`,
  ]);
});

// Prüfung AP 5, B1 (Gegenproben M03, M04): Die Startkarte zeigt die Zeile der Aufgabe zum ersten Eintrag des Vorrats
// ohne Lösung (F11, Abschnitt 3) – dieselbe Zeile wie q.svg, nicht q.revealSvg
test("Startkarte: l.example = Zeile der Aufgabe zum ersten Eintrag, ohne Lösung (1/2 kein Symbol, 3/4 nur das Symbol, 5/6 kein Kopf, 7/8 „?“ ohne Symbol)", () => {
  for (const l of kadenz.levels) {
    const it = l.items[0], q = frageZu(l, 4, 0, l.items.length, 0);
    assert.equal(q.item, it, l.id);
    assert.equal(l.example, q.svg, `${l.id}: Startkarte = Zeile der Aufgabe`);
    assert.notEqual(l.example, q.revealSvg, `${l.id}: Startkarte ist nicht die aufgelöste Zeile`);
    const t = textIn(l.example);
    if (l.no <= 2) {
      assert.ok(l.example.includes("notehead"), `${l.id}: Säule fehlt`);
      assert.ok(!wort(t, it.sym), `${l.id}: Symbol ${it.sym} auf der Startkarte`);
      assert.ok(!/\p{L}/u.test(t), `${l.id}: Text auf der Startkarte: ${t.trim()}`);
    } else if (l.no <= 4) {
      assert.ok(!l.example.includes("notehead"), `${l.id}: Kopf auf der Startkarte`);
      assert.ok(wort(t, it.sym), `${l.id}: Symbol ${it.sym} fehlt`);
      assert.equal(t.replace(/[^\p{L}]/gu, ""), it.sym, `${l.id}: nur das Symbol (Buchstaben der Zeile)`);
    } else if (l.no <= 6) {
      assert.ok(!l.example.includes("notehead"), `${l.id}: Kopf auf der Startkarte`);
      assert.ok(!wort(t, it.sym), `${l.id}: Symbol ${it.sym} auf der Startkarte`);
      assert.ok(!/\p{L}/u.test(t), `${l.id}: Text auf der Startkarte: ${t.trim()}`);
    } else {
      assert.ok(l.example.includes(">?<"), `${l.id}: „?“ in der Lücke`);
      for (const s of it.syms) assert.ok(!wort(t, s), `${l.id}: ${s} auf der Startkarte`);
      assert.ok(!/\p{L}/u.test(t), `${l.id}: Text auf der Startkarte: ${t.trim()}`);
    }
  }
});

test("question kommt ohne ctx und ohne Spielstand aus (Voreinstellung bis 4 Vorzeichen); q.item ist ein Eintrag des Vorrats, statKey aus statOf", () => {
  for (const l of kadenz.levels) {
    for (const ctx of [undefined, {}, { notes: {}, round: [] }, { state: null }]) {
      const q = l.question(null, ctx);
      assert.ok(l.items.includes(q.item), l.id);
      assert.equal(q.statKey, statOf(l.no, q.item), l.id);
      assert.equal(q.clef, q.item.clef);
      assert.equal(q.key, q.item.key);
    }
  }
});

test("question liefert gültige Aufgaben, check nimmt nur die Antwort – jede Aufgabe jeder Stufe bei vz 2, 4, 7", () => {
  for (const no of NOS) alle(no, (q, it) => {
    const l = L[no];
    assert.ok(q.svg.startsWith("<svg") && q.revealSvg.startsWith("<svg"), l.id);
    assert.ok(q.prompt && q.display && q.reveal.endsWith("."), `${l.id}: ${q.reveal}`);
    assert.ok(l.check(q, q.answer), `${l.id} ${it.key}`);
    if (l.input === "choices" && !q.steps) {
      assert.equal(q.choices.filter((c) => c === q.answer).length, 1, `${l.id}: ${q.answer} in ${q.choices}`);
      assert.equal(new Set(q.choices).size, q.choices.length);
      for (const c of q.choices) assert.equal(l.check(q, c), c === q.answer, `${l.id}: ${c}`);
    }
    if (l.input === "letters") {
      const a = q.answer;
      if (typeof a === "object") {
        // genau einer der 21 Namen; keine Klaviatur-Zahl (namesOnly), nichts Leeres
        const ok = LETTERS.flatMap((x) => [0, 1, -1].map((acc) => ({ letter: x, acc }))).filter((v) => l.check(q, v));
        assert.deepEqual(ok, [{ letter: a.letter, acc: a.acc }], `${l.id} ${it.key}`);
        assert.ok(!l.check(q, midi(q.note)) && !l.check(q, null), l.id);
      }
    }
  });
});

/* ---------- Z2: alle acht Stufen hängen von vz ab ---------- */

test("Z2: genau die Stufen aus KADENZ_MIT_VZ hängen von vz ab – im Vorrat und in question mit Spielstand", () => {
  assert.deepEqual([...KADENZ_MIT_VZ], NOS);
  const haengt = NOS.filter((no) => VZ_WERTE.some((a) => VZ_WERTE.some((b) => vorrat(no, a).map((it) => it.key).join() !== vorrat(no, b).map((it) => it.key).join())));
  assert.deepEqual(haengt, [...KADENZ_MIT_VZ]);
  // 300 Aufgaben mit vz 7: in 5–8 eine Tonart über 4 Vorzeichen, in 1–4 ein Symbol, das bei der Voreinstellung fehlt
  for (const no of NOS) {
    const bei4 = new Set(vorrat(no, 4).map((it) => it.sym || it.task));
    let ueber = false, mit4 = { ueber: false };
    for (let i = 0; i < 300; i++) {
      const q = L[no].question(null, { state: stateVz(7) });
      if (no >= 5) ueber ||= Math.abs(q.item.k.sig) > 4;
      else ueber ||= !bei4.has(q.item.sym);
      // Gegenstück: mit der Voreinstellung (vz fehlt im Stand) nie darüber
      const q4 = L[no].question(null, { state: stateVz(4) });
      if (no >= 5) mit4.ueber ||= Math.abs(q4.item.k.sig) > 4;
      else mit4.ueber ||= !bei4.has(q4.item.sym);
    }
    assert.ok(ueber, `Stufe ${no}: vz 7 erreicht die Aufgabe nicht`);
    assert.ok(!mit4.ueber, `Stufe ${no}: Voreinstellung geht über 4 Vorzeichen`);
  }
  // die Symbole bei vz 7, die bei der Voreinstellung fehlen (Stufen 1–4: 12 der 34; Abschnitt 8, Z2)
  const s7 = new Set(vorrat(1, 7).map((it) => it.sym)), s4 = new Set(vorrat(1, 4).map((it) => it.sym));
  assert.equal(s7.size, 34);
  assert.equal([...s7].filter((s) => !s4.has(s)).length, 12);
  // Untertitel nennt die Auswahl und die Zahl der Aufgaben (über jede Auswahl)
  for (const no of NOS) for (const vz of VZS) {
    const sub = L[no].subtitle({ state: stateVz(vz) });
    assert.equal(sub, subtitleOf(no, { state: stateVz(vz) }));
    assert.ok(sub.startsWith(`Dur bis ${vz} Vorzeichen · beide Schlüssel · ${vorrat(no, vz).length} `), sub);
  }
  // vz nur über vzOf (nie klasse.vz direkt)
  const src = readFileSync(new URL("../../src/packs/kadenz.js", import.meta.url), "utf8");
  assert.ok(!/klasse\.vz|\bk\.vz/.test(src.replace(/^\s*\/\/.*$/gm, "")), "vz nur über vzOf lesen");
  // makeRound mit Spielstand: Aufgaben nur aus der Auswahl
  for (const vz of [2, 7]) for (const no of [5, 8]) for (const q of makeRound(L[no], 10, { notes: {}, state: stateVz(vz) })) {
    assert.ok(Math.abs(q.item.k.sig) <= vz, `${no} ${vz}`);
  }
});

/* ---------- Z5: Knöpfe verraten nichts ---------- */

// Knöpfe der Stufen 1/2 (Schritt 2 von 1, die Aufgabe von 2): je Ton des Dreiklangs Dur und Moll, Stammton-Reihenfolge
test("Z5: Symbol-Knöpfe (Stufen 1, 2) – jeder Ton zweimal, jedes Tongeschlecht dreimal, Reihenfolge der Stammtöne, Antwort auf jedem Platz", () => {
  for (const no of [1, 2]) {
    const plaetze = new Set();
    alle(no, (q, it) => {
      const set = no === 1 ? q.steps[1] : q;
      const sortiert = it.notes.slice().sort((a, b) => li(a) - li(b));
      const want = sortiert.flatMap((n) => [symbolVon(n, "dur"), symbolVon(n, "moll")]);
      assert.deepEqual(set.choices, want, `${L[no].id} ${it.key}`);
      assert.equal(set.cols, 2);
      assert.equal(set.choices.filter((c) => c.endsWith("m")).length, 3);
      for (const n of it.notes) assert.equal(set.choices.filter((c) => c.replace(/m$/, "") === gName(n)).length, 2);
      assert.equal(set.answer, symbolVon(it.notes[0], typVon(it.notes)));
      plaetze.add(set.choices.indexOf(set.answer));
    }, VZS);
    assert.equal(plaetze.size, 6, `${L[no].id}: Plätze ${[...plaetze]}`);
  }
});

// Stufen 6, 7 (Schritt 2), 8: der Grundton der Stufe und zwei andere Stufen derselben Tonart, je Dur und Moll
function stufenKnoepfeOk(no, q, it) {
  const set = no === 7 ? q.steps[1] : q;
  const k = it.k, sc = majorScale(k.tonic), deg = stufeVon(no, it), g = grundVon(no, it);
  assert.ok(gleich(g, sc[deg - 1]), `${L[no].id} ${it.key}: Grundton der Stufe`);
  assert.equal(set.choices.length, 6);
  assert.equal(set.cols, 2);
  const roots = set.choices.filter((_, i) => i % 2 === 0);
  set.choices.forEach((c, i) => assert.equal(c, i % 2 ? `${set.choices[i - 1]}m` : c));
  // drei verschiedene Stufen der Tonleiter von k, in der Reihenfolge der Stammtöne
  const stufen = roots.map((r) => sc.findIndex((n) => gName(n) === r));
  assert.ok(stufen.every((s) => s >= 0), `${L[no].id} ${it.key}: ${roots} nicht alle in ${k.name}`);
  assert.equal(new Set(stufen).size, 3);
  assert.deepEqual(stufen.map((s) => li(sc[s])), stufen.map((s) => li(sc[s])).slice().sort((a, b) => a - b));
  assert.ok(roots.includes(gName(g)));
  assert.equal(set.answer, symbolVon(g, typVon(no >= 7 ? it.chords[it.fehlt] : it.notes)));
  return { set, letters: roots.map((r) => LETTERS.indexOf(r[0])), a: li(g), stufen: stufen.map((x) => x + 1), deg };
}

test("Z5: Stufen-Knöpfe (6, 7 Schritt 2, 8) – alle drei Grundtöne aus der Tonleiter von k, Stammton-Reihenfolge, Antwort auf jedem Platz", () => {
  for (const no of [6, 7, 8]) {
    const plaetze = new Set();
    alle(no, (q, it) => plaetze.add(stufenKnoepfeOk(no, q, it).set.choices.indexOf(no === 7 ? q.steps[1].answer : q.answer)), [2, 4, 7], [0.02, 0.37, 0.71, 0.98]);
    // Stufe 6 auf jedem der sechs Plätze; in 7/8 ist die fehlende Stufe (IV oder V) immer Dur: auf jedem der drei
    // Dur-Plätze (wer das Tongeschlecht der Hauptstufen kennt, muss trotzdem den Grundton in der Tonleiter finden)
    assert.deepEqual([...plaetze].sort(), no === 6 ? [0, 1, 2, 3, 4, 5] : [0, 2, 4], `${L[no].id}: Plätze ${[...plaetze]}`);
  }
});

// Paare der beiden anderen Stufen (Prüfung AP 5, B2; Gegenproben M24, M25 mit festem rand): je Stufe der Antwort kommen
// alle 15 Paare der übrigen sechs Stufen vor, keines öfter als doppelt so oft wie gleich verteilt (1/15)
test("Z5: die Antwort folgt nicht aus der Lage der Grundtöne – Nachbar-Anteil ≤ 1/5 (6, 7, 8), unterer/oberer Nachbar ≤ 1/2 (7, 8), alle 15 Paare der anderen Stufen je Stufe ≤ 2/15; 2000 Züge je vz", () => {
  for (const no of [6, 7, 8]) for (const vz of [2, 4, 7]) {
    const rand = lcg(101 + 7 * no + vz);
    let prev = null, n = 0, mitte = 0;
    const unten = { 1: [0, 0], 2: [0, 0] };
    const paare = {};
    for (let i = 0; i < 2000; i++) {
      const q = L[no].question(prev, { state: stateVz(vz), rand });
      const it = q.item, { letters, a, stufen, deg } = stufenKnoepfeOk(no, q, it);
      const has = (d) => letters.includes((a + d + 7) % 7);
      const paar = stufen.filter((d) => d !== deg).sort((x, y) => x - y).join("+");
      assert.equal(paar.split("+").length, 2, `${L[no].id} ${it.key}: ${stufen}`);
      (paare[deg] ||= {})[paar] = (paare[deg][paar] || 0) + 1;
      n++;
      if (has(-1) && has(1)) mitte++;
      if (no >= 7) {
        // IV: Antwort der untere von zwei benachbarten Buchstaben (a + 1 steht da); V: der obere (a − 1 steht da)
        const u = unten[it.fehlt];
        u[1]++;
        if (it.fehlt === 1 ? has(1) : has(-1)) u[0]++;
      }
      prev = q;
    }
    assert.ok(mitte / n <= 1 / 5, `${L[no].id} vz ${vz}: Nachbarn ${mitte}/${n}`);
    // Stufe 6: Stufen I bis VI der Antwort; 7/8: IV und V
    assert.deepEqual(Object.keys(paare).map(Number), no === 6 ? [1, 2, 3, 4, 5, 6] : [4, 5], `${L[no].id} vz ${vz}`);
    for (const [deg, z] of Object.entries(paare)) {
      const m = Object.values(z).reduce((x, y) => x + y, 0), werte = Object.values(z);
      const erwartet = [1, 2, 3, 4, 5, 6, 7].filter((d) => d !== +deg)
        .flatMap((d, i, r) => r.slice(i + 1).map((e) => `${d}+${e}`)).sort();
      assert.deepEqual(Object.keys(z).sort(), erwartet, `${L[no].id} vz ${vz}, Stufe ${deg}: Paare`);
      assert.ok(Math.max(...werte) <= (2 * m) / 15, `${L[no].id} vz ${vz}, Stufe ${deg}: ${Math.max(...werte)} von ${m}`);
    }
    if (no >= 7) for (const [f, [x, m]] of Object.entries(unten)) {
      assert.ok(m > 0 && x / m <= 1 / 2, `${L[no].id} vz ${vz}, fehlt ${f}: ${x}/${m}`);
    }
  }
});

/* ---------- Z6: Hilfen verraten vor der Antwort nichts ---------- */

const markierte = (html) => [...html.matchAll(/class="[wb]key mark[^"]*" data-midi="(\d+)"/g)].map((m) => +m[1]);

test("Z6: Klaviatur Stufe 1 markiert genau die Töne der Zeile, Stufe 3 nur den Grundton – jede Aufgabe bei jedem vz", () => {
  for (const no of [1, 3]) alle(no, (q, it) => {
    const want = no === 1 ? it.notes : [it.notes[0]];
    assert.deepEqual(q.helpMarks.map(key), want.map(key), `${L[no].id} ${it.key}`);
    const from = helpFrom(q), marks = q.helpMarks.map(midi);
    assert.ok(marks.every((m) => m >= from && m <= from + 12 * HELP_OCTAVES), `${L[no].id} ${it.key}: Marken auf der Klaviatur`);
    const html = helpsHtml(L[no], q);
    assert.deepEqual([...new Set(markierte(html))].sort((a, b) => a - b), [...new Set(marks)].sort((a, b) => a - b), `${L[no].id} ${it.key}`);
    // Stufe 3: weder Terz noch Quinte
    if (no === 3) for (const n of it.notes.slice(1)) assert.ok(!markierte(html).includes(midi(n)), `${it.key}: ${gName(n)} markiert`);
  }, VZS);
  // Stufen 5 bis 8: keine Marken
  for (const no of [5, 6, 7, 8]) alle(no, (q) => assert.deepEqual(q.helpMarks, []));
});

test("Z6: Tabellen gleich für alle Aufgaben einer Stufe; ohne Klaviatur das ganze HTML gleich", () => {
  for (const no of MIT) {
    const l = L[no], tab = l.helpTable(), html = new Set(), tabs = new Set();
    alle(no, (q) => {
      const h = helpsHtml(l, q);
      assert.ok(h.includes(tab), l.id);
      tabs.add(l.helpTable({ q }));
      if (!l.helps.includes("klaviatur")) html.add(h);
    });
    assert.equal(tabs.size, 1, l.id);
    assert.equal(l.helps.includes("klaviatur"), no <= 3, l.id);
    if (no >= 5) assert.equal(html.size, 1, `${l.id}: HTML je Aufgabe verschieden`);
  }
});

/* ---------- Z7: nie dieselbe Aufgabe direkt hintereinander ---------- */

test("Z7: nie dieselbe Aufgabe direkt hintereinander, auch nicht im anderen Schlüssel (task) – 2000 Züge je Stufe und vz", () => {
  for (const no of NOS) for (const vz of VZS) {
    const items = vorrat(no, vz);
    for (const it of items) {
      assert.equal(it.task, it.key.split("|").filter((x) => x !== it.clef).join("|"), `${no} ${it.key}`);
      assert.equal(items.filter((x) => x.task === it.task && x.clef === it.clef).length, 1);
    }
    const rand = lcg(17 + 3 * no + vz);
    for (const notes of [undefined, {}]) {
      let prev = null;
      for (let i = 0; i < (notes ? 500 : 2000); i++) {
        const q = L[no].question(prev, { state: stateVz(vz), rand, ...(notes ? { notes, heute: "2026-12-16" } : {}) });
        if (prev) assert.notEqual(q.item.task, prev.item.task, `${L[no].id} vz ${vz}: ${prev.item.key} → ${q.item.key}`);
        prev = q;
      }
    }
  }
  // pick allein: auch mit prev als Eintrag (statt Aufgabe)
  const items = vorrat(1, 2);
  for (const it of items) for (let i = 0; i < 20; i++) assert.notEqual(pick(items, 1, it).task, it.task);
});

// Prüfung AP 5, B3 (Gegenproben M01 „immer der erste Eintrag der Gruppe“, M27 „Gruppe gleich verteilt statt
// pickAmong“): wie dreiklang.test.js „gewichtete Auswahl“ – je Stufe eine Gruppe (statKey) unsicher, die anderen sicher
test("gewichtete Auswahl (ctx.notes): eine unsichere Gruppe kommt deutlich öfter als gleich verteilt, jeder Eintrag jeder Gruppe kommt vor; ohne notes nach Größe der Gruppe (Stufen 1, 5, 7 bei vz 2)", () => {
  const heute = "2026-12-16";
  for (const no of [1, 5, 7]) {
    const items = vorrat(no, 2), groups = [...new Set(items.map((it) => statOf(no, it)))];
    const schwach = groups[groups.length - 1], G = groups.length;
    assert.ok(G >= 4, `Stufe ${no}: ${G} Gruppen`);
    const notes = Object.fromEntries(groups.map((g) => [g, g === schwach
      ? { ok: 1, bad: 9, hist: "0000000001", last: heute }
      : { ok: 10, bad: 0, hist: "1111111111", last: heute }]));
    const rand = lcg(29 + no), n = 4000, gesehen = new Set();
    let hit = 0, prev = null;
    for (let i = 0; i < n; i++) {
      const q = L[no].question(prev, { state: stateVz(2), notes, rand, heute });
      if (prev) assert.notEqual(q.item.task, prev.item.task, `Stufe ${no}`);
      gesehen.add(q.item.key);
      if (q.statKey === schwach) hit++;
      prev = q;
    }
    // gleich verteilt wären etwa 1/G; gewichtet (unsicher 4 gegen sicher 1, 30 % Zufall) deutlich mehr
    assert.ok(hit / n > 1.5 / G, `Stufe ${no}: „${schwach}“ ${hit}/${n} bei ${G} Gruppen`);
    // in jeder Gruppe gleich verteilt: jeder Eintrag des Vorrats kommt vor (auch in den sicheren Gruppen)
    const fehlt = items.filter((it) => !gesehen.has(it.key)).map((it) => it.key);
    assert.deepEqual(fehlt, [], `Stufe ${no}: nie gezogen`);
    // ohne notes: Anteil der Gruppe = ihr Anteil am Vorrat (±0,05)
    const anteil = items.filter((it) => statOf(no, it) === schwach).length / items.length;
    let plain = 0;
    for (let i = 0; i < n; i++) if (statOf(no, pick(items, no, null, { rand })) === schwach) plain++;
    assert.ok(Math.abs(plain / n - anteil) < 0.05, `Stufe ${no}: ohne notes ${plain / n}, Vorrat ${anteil}`);
  }
});

/* ---------- Texte je Stufe (Abschnitt 3), aus music.js nachgerechnet ---------- */

const terzSatz = (ns) => {
  const w = (h) => ({ 4: ["große", 4], 3: ["kleine", 3] })[h];
  const [u, uh] = w(semi(ns[0], ns[1])), [o, oh] = w(semi(ns[1], ns[2]));
  return `unten eine ${u} Terz (${uh} Halbtöne), oben eine ${o} (${oh})`;
};

test("Texte Stufen 1 und 2: Frage, Schritte, richtig, daneben, Teilerfolg – jeder Eintrag bei vz 2–7", () => {
  for (const no of [1, 2]) alle(no, (q, it) => {
    const ns = it.notes, typ = typVon(ns), S = symbolVon(ns[0], typ), G = gName(ns[0]);
    assert.equal(it.sym, S);
    assert.equal(q.answer, S);
    assert.equal(q.display, `${TYP[typ]} → ${S} (${label(ns[0], typ)})`);
    assert.equal(q.reveal, `Richtig wäre: ${S}. Der Grundton ist ${G} (in Grundstellung unten), ${typ === "dur" ? "Dur schreibt man nur mit dem Tonnamen" : "Moll schreibt man mit „m“ dahinter"}: ${S} = ${nm(ns)}.`);
    if (no === 2) { assert.equal(q.prompt, "Welches Akkordsymbol?"); return; }
    const [s1, s2] = q.steps;
    assert.equal(s1.prompt, "Dur oder Moll? Lies die Terzen von unten.");
    assert.deepEqual(s1.choices, ["Dur", "Moll"]);
    assert.equal(s1.answer, TYP[typ]);
    assert.equal(s1.ok, `Richtig: ${terzSatz(ns)}.`);
    assert.equal(s1.bad, `Nicht ganz: ${terzSatz(ns)}.`);
    assert.equal(s2.prompt, `${TYP[typ]}: Welches Akkordsymbol?`);
    assert.equal(q.partial, `Das Symbol stimmt, Dur oder Moll nicht: ${terzSatz(ns)} → ${TYP[typ]} → ${S}.`);
  }, VZS);
});

test("Texte Stufen 3 und 4: die Terz (Buchstabe zwei weiter, 4 bzw. 3 Halbtöne), Schreibweise aus dem Dreiklang", () => {
  for (const no of [3, 4]) alle(no, (q, it) => {
    const ns = it.notes, typ = typVon(ns), S = symbolVon(ns[0], typ), G = gName(ns[0]), t = ns[1], T = gName(t);
    assert.equal(it.sym, S);
    assert.equal(li(t), (li(ns[0]) + 2) % 7, `${it.key}: Terz zwei Buchstaben weiter`);
    assert.equal(semi(ns[0], t), typ === "dur" ? 4 : 3);
    assert.deepEqual(q.answer, { letter: t.letter, acc: t.acc });
    assert.equal(q.display, `${S}: Terz ${T} (${nm(ns)})`);
    assert.equal(q.reveal, `Richtig wäre: ${T}. ${S} ist der ${label(ns[0], typ)}: über ${G} eine ${typ === "dur" ? "große Terz (4 Halbtöne)" : "kleine Terz (3 Halbtöne)"} → ${T}. ${S} = ${nm(ns)}.`);
    // die Zeile zeigt vor der Antwort nur das Symbol (keinen Notenkopf), danach die Säule
    assert.ok(!q.svg.includes("notehead") && wort(textIn(q.svg), S), `${it.key}: Zeile vor der Antwort`);
    if (no === 4) { assert.equal(q.prompt, `Welcher Ton ist die Terz von ${S}?`); return; }
    const [s1, s2] = q.steps, regel = typ === "moll" ? "„m“ steht für Moll" : "Ohne „m“ ist es Dur";
    assert.equal(s1.prompt, `${S}: Dur oder Moll?`);
    assert.deepEqual(s1.choices, ["Dur", "Moll"]);
    assert.equal(s1.answer, TYP[typ]);
    assert.deepEqual([s1.ok, s1.bad], [`Richtig: ${regel}.`, `Nicht ganz: ${regel}.`]);
    assert.equal(s2.prompt, `${label(ns[0], typ)}: Welcher Ton ist die Terz?`);
    assert.equal(s2.note, "names");
    assert.equal(q.partial, `Die Terz stimmt, Dur oder Moll nicht: ${regel} → ${T}.`);
  }, VZS);
});

test("Texte Stufen 5 und 6: Stufe, Grundton, Haupt-/Nebenstufe und Funktion aus majorScale und degreeTriad", () => {
  for (const no of [5, 6]) alle(no, (q, it) => {
    const k = it.k, deg = it.deg, R = ROMAN[deg - 1], sc = majorScale(k.tonic), g = sc[deg - 1], G = gName(g);
    const tri = degreeTriad(k.tonic, deg), typ = typVon(tri), S = symbolVon(g, typ), haupt = [1, 4, 5].includes(deg);
    assert.ok(deg >= 1 && deg <= 6, "die VII. Stufe kommt nicht vor");
    assert.deepEqual(it.notes.map(gName), tri.map(gName), it.key);
    assert.equal(typ, haupt ? "dur" : "moll", `${it.key}: Hauptstufen Dur, Nebenstufen Moll`);
    // geändert (Welle Kadenz, AP 6): In Stufe 5 ist q.answer der Grundton aus Schritt 1 (Namensraster, mit q.note und
    // q.namesOnly), weil jede Stufe mit Namensraster eine Antwort aus den 21 Namen hat (test/engine.test.js „Stufen mit
    // Namensraster“, über alle PACKS, fiel nach der Registrierung rot); das Symbol ist die Antwort von Schritt 2.
    if (no === 5) {
      assert.deepEqual(q.answer, { letter: g.letter, acc: g.acc });
      assert.equal(q.note, it.root);
      assert.equal(q.namesOnly, true);
      assert.equal(q.steps[1].answer, S);
    } else assert.equal(q.answer, S);
    assert.equal(q.display, `${R}.\u00a0Stufe ${G} · ${haupt ? "Hauptstufe" : "Nebenstufe"} → ${S}${FN[deg] ? ` (${FN[deg]})` : ""}`);
    // geändert (Welle Kadenz, AP 5 Nacharbeit): „eine Hauptstufe, also ein Dur-Dreiklang:“ statt „eine Hauptstufe:
    // Dur-Dreiklang:“ (zwei Doppelpunkte hintereinander lasen sich holprig; Prüfung AP 5, C4; Entwurf, Sandra prüft)
    assert.equal(q.reveal, `Richtig wäre: ${S}. Die ${R}.\u00a0Stufe von ${k.name} ist ${G}, eine ${haupt ? "Hauptstufe, also ein Dur-Dreiklang" : "Nebenstufe, also ein Moll-Dreiklang"}: ${S} = ${nm(tri)}.`);
    // Zeile vor der Antwort: leere Zeile mit der Vorzeichnung (kein Akkord, kein Symbol)
    assert.ok(!q.svg.includes("notehead") && !wort(textIn(q.svg), S), `${it.key}: Zeile vor der Antwort`);
    assert.ok(wort(textIn(q.revealSvg), S), `${it.key}: Symbol nach der Antwort`);
    if (no === 6) { assert.equal(q.prompt, `Welches Akkordsymbol hat die ${R}.\u00a0Stufe von ${k.name}?`); return; }
    const [s1, s2] = q.steps;
    assert.equal(s1.prompt, `${k.name}, ${R}.\u00a0Stufe: Auf welchem Ton steht der Dreiklang?`);
    assert.equal(s1.note, "names");
    assert.deepEqual(s1.answer, { letter: g.letter, acc: g.acc });
    assert.deepEqual([s1.ok, s1.bad], [`Richtig: ${G} ist die ${R}.\u00a0Stufe von ${k.name}.`, `Nicht ganz: ${G} ist die ${R}.\u00a0Stufe von ${k.name}.`]);
    assert.equal(s2.prompt, `${R}.\u00a0Stufe auf ${G}: Welches Akkordsymbol?`);
    assert.deepEqual(s2.choices, [G, `${G}m`], "Dur zuerst");
    assert.equal(q.partial, `Das Symbol stimmt, der Grundton nicht: Die ${R}.\u00a0Stufe von ${k.name} ist ${G} → ${S}.`);
  }, VZS);
});

test("Texte Stufen 7 und 8: die Kadenz I – IV – V – I aus degreeTriad, fehlende Stufe IV oder V, alle Dur", () => {
  for (const no of [7, 8]) alle(no, (q, it) => {
    const k = it.k, degs = [1, 4, 5, 1], tris = degs.map((d) => degreeTriad(k.tonic, d));
    const syms = tris.map((t) => symbolVon(t[0], typVon(t)));
    assert.ok(tris.every((t) => typVon(t) === "dur"));
    assert.deepEqual(it.chords.map((c) => c.map(gName)), tris.map((t) => t.map(gName)), it.key);
    assert.ok(it.fehlt === 1 || it.fehlt === 2);
    const deg = degs[it.fehlt], R = ROMAN[deg - 1], S = syms[it.fehlt], kette = syms.join(" – ");
    assert.equal(q.answer, S);
    // geändert (Welle Kadenz, Korrektur-AP): Formel in Anzeige und Rückmeldung unteilbar (Prüfung AP 7b, B2/K1:
    // „… (I – / IV – V – I)“ bei 320 px); Wortlaut sonst gleich
    assert.equal(q.display, `${kette} (${FORMEL})`);
    assert.equal(q.reveal, `Richtig wäre: ${S}. Die Kadenz in ${k.name}: ${kette} (${FORMEL}). Die ${R}.\u00a0Stufe ist ${gName(tris[it.fehlt][0])}, ein Dur-Dreiklang (${FN[deg]}).`);
    // vor der Antwort kein Symbol, im leeren Takt das „?“; danach alle vier Symbole
    for (const s of syms) assert.ok(!wort(textIn(q.svg), s), `${it.key}: ${s} vor der Antwort`);
    assert.ok(q.svg.includes(">?<"), `${it.key}: „?“ in der Lücke`);
    for (const s of syms) assert.ok(wort(textIn(q.revealSvg), s), `${it.key}: ${s} nach der Antwort`);
    if (no === 8) { assert.equal(q.prompt, `Kadenz in ${k.name}: Welcher Akkord fehlt?`); return; }
    const [s1, s2] = q.steps;
    assert.equal(s1.prompt, `Kadenz in ${k.name}: Welche Stufe fehlt?`);
    assert.deepEqual(s1.choices, ROMAN);
    assert.equal(s1.answer, R);
    // geändert (Welle Kadenz, Korrektur-AP): Formel unteilbar (Prüfung AP 7b, B2); Wortlaut sonst gleich
    assert.deepEqual([s1.ok, s1.bad], [`Richtig: Die Kadenz ist ${FORMEL}, hier fehlt die ${R}.`, `Nicht ganz: Die Kadenz ist ${FORMEL}, hier fehlt die ${R}.`]);
    assert.equal(s2.prompt, `${R}.\u00a0Stufe von ${k.name}: Welches Akkordsymbol?`);
    assert.equal(q.partial, `Das Symbol stimmt, die Stufe nicht: Hier fehlt die ${R}.\u00a0Stufe → ${S}.`);
  }, VZS);
});

test("Hinweise der Startkarten (Abschnitt 3; Stufe 1 „Tonname“ statt „Buchstabe“) – Beispiele aus music.js nachgerechnet", () => {
  const c = MAJOR_KEYS.find((k) => k.sig === 0).tonic;
  const sym = (d) => { const t = degreeTriad(c, d); return symbolVon(t[0], typVon(t)); };
  assert.deepEqual([1, 4, 5].map(sym), ["C", "F", "G"]);
  assert.deepEqual([2, 3, 6].map(sym), ["Dm", "Em", "Am"]);
  const am = degreeTriad(c, 6);
  assert.deepEqual([gName(am[0]), typVon(am)], ["A", "moll"]);
  const STUFEN = "Hauptstufen I, IV und V sind Dur, in C-Dur C, F, G. Nebenstufen II, III und VI sind Moll: Dm, Em, Am.";
  // geändert (Welle Kadenz, Korrektur-AP): Stufe 1 „z.\u00a0B.“ (Prüfung AP 7b, B2/K3: bei 320 px brach „z. / B. C.“),
  // Stufe 7 Formel unteilbar (B2/K1); Wortlaut sonst gleich
  assert.deepEqual(kadenz.levels.map((l) => l.hint), [
    "Das Akkordsymbol nennt den Grundton. Dur: nur der Tonname, z.\u00a0B. C. Moll: dazu ein „m“, z.\u00a0B. Cm.",
    "Grundton unten, dann Dur oder Moll: C oder Cm.",
    "Ohne „m“ liegt über dem Grundton eine große Terz, mit „m“ eine kleine. Tippe den ganzen Namen an oder schreib ihn.",
    "Am: Grundton A, darüber eine kleine Terz. Tippe den ganzen Namen an oder schreib ihn.",
    STUFEN, STUFEN,
    `Die einfache Kadenz: ${FORMEL}, in C-Dur ${[1, 4, 5, 1].map(sym).join(" – ")}. Ein Akkord fehlt.`,
    "Mal fehlt die IV., mal die V.\u00a0Stufe. Welches Symbol gehört in die Lücke?",
  ]);
});

/* ---------- Zwei Schritte, Teilerfolg ---------- */

test("Zwei Schritte: genau die Stufen mit Hilfen, mit „Beide Schritte müssen stimmen.“ und „· zwei Schritte“; Art je Schritt", () => {
  assert.deepEqual(kadenz.levels.filter((l) => l.twoSteps).map((l) => l.no), MIT);
  const ARTEN = { 1: ["choices", "choices"], 3: ["choices", "names"], 5: ["names", "choices"], 7: ["choices", "choices"] };
  for (const l of kadenz.levels) {
    assert.equal(startHint(l).endsWith(TWO_STEPS_NOTE), MIT.includes(l.no), l.id);
    assert.equal(l.subtitle({}).includes(" · zwei Schritte · mit Hilfen"), MIT.includes(l.no), l.id);
    assert.deepEqual(levelNoteSteps(l), [3, 5].includes(l.no) ? ["names"] : [], l.id);
  }
  for (const no of MIT) {
    const arten = new Set();
    alle(no, (q, it) => {
      assert.equal(q.steps.length, 2, `${L[no].id} ${it.key}`);
      arten.add(q.steps.map((_, i) => stepInput(q, i, L[no])).join());
      assert.equal(q.prompt, q.steps[0].prompt);
      // geändert (Welle Kadenz, AP 6): Antwort der Aufgabe = Antwort des Schritts mit Namensraster (Stufen 3 und 5),
      // sonst die von Schritt 2 – bis AP 5 immer Schritt 2; Grund: test/engine.test.js „Stufen mit Namensraster“
      const mitNamen = q.steps.findIndex((st) => st.note === "names");
      assert.deepEqual(q.answer, q.steps[mitNamen >= 0 ? mitNamen : 1].answer, "Antwort der Aufgabe = Antwort des Namensraster-Schritts, sonst von Schritt 2");
      for (const st of q.steps) {
        assert.ok(st.prompt && checkStep(st, st.answer), `${L[no].id} ${it.key}`);
        if (st.note) {
          const ok = LETTERS.flatMap((x) => [0, 1, -1].map((acc) => ({ letter: x, acc }))).filter((v) => checkStep(st, v));
          assert.deepEqual(ok, [{ letter: st.answer.letter, acc: st.answer.acc }]);
          continue;
        }
        assert.ok(st.choices.length >= 2 && new Set(st.choices).size === st.choices.length, `${L[no].id}: ${st.choices}`);
        assert.equal(st.choices.filter((c) => checkStep(st, c)).length, 1);
      }
      // Rückmeldung: beide richtig → display, nur Schritt 1 daneben → partial, sonst reveal
      assert.ok(q.partial.endsWith("."), L[no].id);
      assert.equal(stepsFeedback(q, [true, true]), `Richtig! ${q.display}`);
      assert.equal(stepsFeedback(q, [false, true]), q.partial);
      assert.equal(stepsResult(q, [false, true]), "part");
      assert.equal(stepsFeedback(q, [true, false]), q.reveal);
      assert.equal(stepsFeedback(q, [false, false]), q.reveal);
      assert.equal(stepsResult(q, [true, false]), "bad");
    });
    assert.deepEqual([...arten], [ARTEN[no].join()], L[no].id);
  }
});

test("Zwei Schritte: Schritt 1 nennt die Antwort von Schritt 2 nicht, Schritt 2 nennt das Ergebnis von Schritt 1", () => {
  const text = (a) => (typeof a === "object" ? gName(a) : a);
  for (const no of MIT) alle(no, (q, it) => {
    const [s1, s2] = q.steps, a1 = text(s1.answer), a2 = text(s2.answer);
    assert.ok(s1.ok.startsWith("Richtig: ") && s1.bad.startsWith("Nicht ganz: "));
    assert.equal(s1.ok.slice("Richtig: ".length), s1.bad.slice("Nicht ganz: ".length), "derselbe Satz");
    for (const t of [s1.prompt, s1.ok, s1.bad, s2.prompt]) {
      // Stufe 5: der Grundton G steht in Satz und Frage (er ist das Ergebnis von Schritt 1), das Symbol mit „m“ nicht,
      // und auch nicht Haupt- oder Nebenstufe, Dur- oder Moll-Dreiklang
      if (no === 5) {
        assert.ok(!wort(t, `${gName(it.root)}m`) && !/Hauptstufe|Nebenstufe|Dur-Dreiklang|Moll-Dreiklang/.test(t), t);
        if (a2.endsWith("m")) assert.ok(!wort(t, a2), t);
      } else assert.ok(!wort(t, a2), `${L[no].id} ${it.key}: „${t}“ nennt „${a2}“`);
    }
    // Stufen 1, 7: Schritt 1 und seine Sätze nennen den Typ bzw. die Funktion nicht vorab
    if (no === 7) assert.ok(!/Subdominante|Dominante/.test(s1.prompt + s1.ok + s2.prompt), L[no].id);
    assert.ok(s2.prompt.toLowerCase().includes(a1.toLowerCase()), `${L[no].id}: „${s2.prompt}“ ohne „${a1}“`);
  });
});

test("Stufen ohne Hilfen bleiben einschrittig, ihre Auflösung nennt den Weg", () => {
  const WEG = { 2: "(in Grundstellung unten)", 4: " eine ", 6: ".\u00a0Stufe von ", 8: "Die Kadenz in " };
  for (const no of [2, 4, 6, 8]) alle(no, (q) => {
    assert.ok(!q.steps && !q.partial, L[no].id);
    assert.ok(q.reveal.includes(WEG[no]), `${L[no].id}: ${q.reveal}`);
    assert.equal(feedbackText(q, true), `Richtig! ${q.display}`);
  });
});

/* ---------- Zeile, Warten, Klang ---------- */

test("Notenzeile jeder Aufgabe mit derselben Höhe (viewBox) wie die Startkarte, auch revealSvg; 7/8 in der Breite KADENZ_W", () => {
  const vb = (svg) => /viewBox="([^"]+)"/.exec(svg)[1].split(" ").map(Number);
  for (const no of NOS) {
    const [, , w, h] = vb(L[no].example);
    if (no >= 7) assert.equal(w, KADENZ_W);
    alle(no, (q, it) => {
      for (const s of [q.svg, q.revealSvg]) assert.deepEqual(vb(s).slice(2), [w, h], `${L[no].id} ${it.key}`);
    }, VZS);
  }
});

test("Warten: Stufen mit Hilfen über die Hilfen, Stufen ohne Hilfen mit autoNext: false auch nach „richtig“", () => {
  for (const l of kadenz.levels) {
    assert.equal(l.autoNext, MIT.includes(l.no) ? undefined : false, l.id);
    const q = l.question(null);
    assert.equal(waitsAfter(l, true, feedbackText(q, true), q), true, l.id);
  }
});

test("Klang: Stufen 1–6 der Dreiklang zusammen, Stufen 7/8 die vier Akkorde nacheinander (playChords, Kopien)", () => {
  for (const no of NOS) alle(no, (q, it) => {
    if (no <= 6) {
      assert.equal(q.play, it.notes, L[no].id);
      assert.equal(q.playTogether, true);
      assert.ok(!("playChords" in q));
      assert.deepEqual(playChordsOf(q), []);
    } else {
      assert.ok(!("play" in q), L[no].id);
      const c = playChordsOf(q);
      assert.equal(c.length, 4);
      assert.deepEqual(c.map((ch) => ch.map(key)), it.chords.map((ch) => ch.map(key)));
      c.forEach((ch, j) => assert.notEqual(ch, it.chords[j], "Kopie, der Vorrat bleibt unverändert"));
    }
  }, [7]);
});

/* ---------- Kanten (Abschnitt 7) ---------- */

// Paketliste mit „Kadenz“ an ihrem späteren Platz (vor „Hören“, AP 6)
const PACKS_K = (() => { const i = PACKS.findIndex((p) => p.id === "hoeren"); return [...PACKS.slice(0, i), kadenz, ...PACKS.slice(i)]; })();

test("Kanten: needs, stepNeeds und skill wie in Abschnitt 7; Ziele ohne Hilfen, früher, mit skill", () => {
  const NEEDS = {
    "kadenz-1": ["dreiklang-2"], "kadenz-2": ["dreiklang-2"], "kadenz-3": ["kadenz-2", "intervall-4"], "kadenz-4": ["kadenz-2", "intervall-4"],
    "kadenz-5": ["dreiklang-10", "kadenz-2"], "kadenz-6": ["dreiklang-10", "kadenz-2"], "kadenz-7": ["kadenz-6"], "kadenz-8": ["kadenz-6"],
  };
  const STEP = { 1: [["dreiklang-2"], []], 3: [["kadenz-2"], ["intervall-4"]], 5: [["dreiklang-10"], ["kadenz-2"]], 7: [[], ["kadenz-6"]] };
  const SKILL = { 2: "Akkordsymbole Dur und Moll", 6: "Haupt- und Nebenstufen als Akkordsymbol" };
  const ALL = PACKS_K.flatMap((p, pi) => p.levels.map((l, li2) => ({ l, pi, li: li2 })));
  const posOf = (id) => ALL.find((e) => e.l.id === id);
  for (const l of kadenz.levels) {
    assert.deepEqual(needsOf(PACKS_K, l.id), NEEDS[l.id], l.id);
    assert.deepEqual(l.stepNeeds, STEP[l.no], `${l.id}: stepNeeds`);
    assert.equal(l.skill, SKILL[l.no], `${l.id}: skill`);
    // needs nur, wo die Voreinstellung etwas anderes ergäbe
    const me = posOf(l.id);
    if (Array.isArray(l.needs)) {
      const prev = kadenz.levels.slice(0, me.li).filter(inBox).pop();
      assert.notDeepEqual(l.needs, prev ? [prev.id] : [], l.id);
    }
    for (const id of [...needsOf(PACKS_K, l.id), ...(l.stepNeeds || []).flat()]) {
      const t = posOf(id);
      assert.ok(t && inBox(t.l), `${l.id} → ${id}: Ziel fehlt oder hat Hilfen`);
      assert.ok(t.pi < me.pi || (t.pi === me.pi && t.li < me.li), `${l.id} → ${id}: nicht früher`);
      assert.ok(skillOf(t.l) && t.l.skill, `${l.id} → ${id}: skill fehlt`);
    }
  }
  // Stufen ohne Hilfen kommen in den Kasten; keine Stufe mit nur zwei Knöpfen ist Ziel (Abschnitt 7)
  assert.deepEqual(kadenz.levels.filter(inBox).map((l) => l.no), [2, 4, 6, 8]);
  for (const id of ["kadenz-2", "kadenz-6"]) assert.ok(L[+id.split("-")[1]].question(null).choices.length > 2);
  // die Kanten bilden keinen Kreis (alle Ziele liegen früher, oben geprüft) und die alten Pakete bleiben gleich
  for (const p of PACKS) for (const l of p.levels) assert.deepEqual(needsOf(PACKS_K, l.id), needsOf(PACKS, l.id), l.id);
});

test("Fehlermuster ab drei Fehlern desselben Schritts zeigen auf die Voraussetzung des Schritts", () => {
  const WANT = { 1: ["dreiklang-2", null], 3: ["kadenz-2", "intervall-4"], 5: ["dreiklang-10", "kadenz-2"], 7: [null, "kadenz-6"] };
  for (const [no, [a, b]] of Object.entries(WANT)) {
    const id = `kadenz-${no}`, log = (oks, n = 3) => Array.from({ length: n }, () => ({ id, ok: false, oks }));
    assert.deepEqual(gapsOf(PACKS_K, L[no], log([false, true])).map((g) => [g.need, g.step]), a ? [[a, 0]] : [], `${id}, Schritt 1`);
    assert.deepEqual(gapsOf(PACKS_K, L[no], log([true, false])).map((g) => [g.need, g.step]), b ? [[b, 1]] : [], `${id}, Schritt 2`);
    assert.deepEqual(gapsOf(PACKS_K, L[no], log([false, true], 2)), []);
  }
});

/* ---------- Wortliste und Glyphen ---------- */

const FORBIDDEN = /nachhilfe|therapie|champion|mühelos|revolutionier|begabung|fehler|falsch|(?<!noten)held/i;
const MARK = /\p{M}/u;

test("Wortliste und kombinierende Zeichen: direkt an allen Texten und Zeilen des Pakets (jede Aufgabe bei vz 2–7)", () => {
  const out = [kadenz.title, kadenz.short, kadenz.subtitle];
  for (const l of kadenz.levels) {
    out.push(l.title, l.hint, l.example, startHint(l), ...VZS.map((vz) => l.subtitle({ state: stateVz(vz) })));
    if (l.helps) out.push(l.helpsTitle, l.helpText, l.helpTable());
  }
  for (const no of NOS) alle(no, (q) => {
    out.push(q.prompt, q.display, q.reveal, q.partial || "", q.svg, q.revealSvg, ...(q.choices || []));
    for (const st of q.steps || []) out.push(st.prompt, st.ok || "", st.bad || "", ...(st.choices || []));
  }, VZS);
  assert.ok(out.length > 5000);
  for (const s of out) {
    assert.ok(!FORBIDDEN.test(s), s.slice(0, 200));
    const m = s.match(MARK);
    assert.equal(m, null, m ? `U+${m[0].codePointAt(0).toString(16)} in ${s.slice(0, 120)}` : "");
  }
  // Gegenprobe der Muster
  assert.ok(FORBIDDEN.test("Fehler") && !FORBIDDEN.test("Notenheld") && MARK.test("é"));
});

/* ---------- Formel „I – IV – V – I“ und „z. B.“ unteilbar (Korrektur-AP nach Prüfung AP 7b, B2) ---------- */

// Jede Schreibung der Formel (Strich oder Bindestrich, beliebige Leerzeichen und Wortverbinder; \s umfasst U+00A0,
// nicht U+2060) und jedes „z. B.“
const FORMEL_IRGENDWIE = /I[\s\u2060]*[–-][\s\u2060]*IV[\s\u2060]*[–-][\s\u2060]*V[\s\u2060]*[–-][\s\u2060]*I(?![A-Za-z])/g;
const ZB_IRGENDWIE = /z\.\s*B\./g;
// Jede römische Stufe vor „Stufe“ („I. Stufe“, „IV. Stufe“; Gesamtprüfung C4: bei 320 px brach die Hilfe Stufe 5
// zwischen „I.“ und „Stufe“ um)
const STUFE_IRGENDWIE = /(?<![A-Za-z])([IV]+)\.\s+Stufe/g;

test("Korrektur-AP: KADENZ_FORMEL ist „I – IV – V – I“, um jeden Strich unteilbar (U+00A0 davor, U+2060 und U+00A0 danach)", () => {
  assert.equal(FORMEL_STRICH, "\u00a0–\u2060\u00a0");
  assert.equal(KADENZ_FORMEL, FORMEL);
  assert.equal(KADENZ_FORMEL.replace(/\u2060/g, "").replace(/\u00a0/g, " "), "I – IV – V – I");
  assert.ok(!/ /.test(KADENZ_FORMEL), "kein gewöhnliches Leerzeichen in der Formel");
});

test("Korrektur-AP: in allen Texten des Pakets (Titel, Hinweise, Hilfen, jede Aufgabe bei vz 2–7, Vorführungen, Lerntafeln) steht die Formel nur unteilbar, „z. B.“ nur als „z.\u00a0B.“", () => {
  // kadenz.subtitle („… Kadenz I–IV–V–I“, ohne Leerzeichen, PLAN Abschnitt 2) zeigt keine Ansicht der App (nur
  // level.subtitle erscheint, src/views/home.js); er bleibt hier außen vor und wird unten einzeln festgehalten
  assert.equal(kadenz.subtitle, "Akkordsymbole in Dur und Moll, Haupt- und Nebenstufen, Kadenz I–IV–V–I");
  const out = [kadenz.title, kadenz.short];
  for (const l of kadenz.levels) {
    out.push(l.title, l.hint, l.example, startHint(l), ...VZS.map((vz) => l.subtitle({ state: stateVz(vz) })));
    if (l.helps) out.push(l.helpsTitle, l.helpText, l.helpTable());
  }
  const bilder = (d) => { for (const f of d.frames) out.push(f.text || "", JSON.stringify(f.result || null)); };
  for (const no of NOS) alle(no, (q) => {
    out.push(q.prompt, q.display, q.reveal, q.partial || "", q.svg, q.revealSvg, ...(q.choices || []));
    for (const st of q.steps || []) out.push(st.prompt, st.ok || "", st.bad || "", ...(st.choices || []));
    if (L[no].helps) out.push(helpsHtml(L[no], q));
    if (L[no].demo) bilder(L[no].demo(q));
  }, VZS);
  for (const clef of ["treble", "bass"]) for (const k of MAJOR_KEYS) bilder(kadenzFolge(k, clef));
  for (const c of boards()) for (const vz of VZS) out.push(c.title, c.render({ state: stateVz(vz) }));
  let formeln = 0, zb = 0, stufen = 0;
  for (const s of out) {
    for (const m of s.matchAll(FORMEL_IRGENDWIE)) { formeln++; assert.equal(m[0], FORMEL, s.slice(0, 200)); }
    for (const m of s.matchAll(ZB_IRGENDWIE)) { zb++; assert.equal(m[0], "z.\u00a0B.", s.slice(0, 200)); }
    for (const m of s.matchAll(STUFE_IRGENDWIE)) { stufen++; assert.equal(m[0], `${m[1]}.\u00a0Stufe`, s.slice(0, 200)); }
  }
  // Gesamtprüfung C4: „I. Stufe“ und jede andere römische Stufe kommt wirklich vor (Hilfe 5, Hinweis 8, Aufgaben 5–8,
  // Vorführungen 5 und 7) und steht nur mit geschütztem Leerzeichen da
  assert.ok(stufen >= 1000, `${stufen} römische Stufen`);
  assert.ok(out.some((s) => s.includes("die I.\u00a0Stufe. Hauptstufen")), "Hilfe Stufe 5");
  assert.deepEqual([..."die I. Stufe, IV.\u00a0Stufe".matchAll(STUFE_IRGENDWIE)].map((m) => m[0]), ["I. Stufe", "IV.\u00a0Stufe"], "Gegenprobe des Musters");
  // Die Formel kommt wirklich vor: Titel 7 und 8, Hinweis 7, Hilfetext und Schema 7, Anzeige, Rückmeldung, Schritt 1,
  // Vorführung 7 und Lerntafel 3 (Text, Chip, Anmerkung, Einleitung); „z. B.“ zweimal im Hinweis 1 (dazu startHint)
  assert.ok(formeln >= 2000, `${formeln} Formeln`); // beim Bau 2520
  assert.ok(zb >= 4, `${zb} „z. B.“`);
  // C2 (Prüfung Korrektur-AP): die Anzeige schickt Texte durch engine.keepTogether (Titel in Übung, Startseite,
  // Statistik; Rückmeldung) und keepStufe (Zeilen mit „Stufe n“). Jeder Text des Pakets – einzeln durch beide und durch
  // beide nacheinander – behält jede Formel genau als KADENZ_FORMEL (aus kadenz-kern.js), keine geht verloren
  const ANZEIGE = [["keepTogether", keepTogether], ["keepStufe", keepStufe], ["keepTogether(keepStufe)", (t) => keepTogether(keepStufe(t))], ["keepStufe(keepTogether)", (t) => keepStufe(keepTogether(t))]];
  let angezeigt = 0;
  for (const s of out) {
    const vorher = [...s.matchAll(FORMEL_IRGENDWIE)].length;
    for (const [name, f] of ANZEIGE) {
      const m = [...f(s).matchAll(FORMEL_IRGENDWIE)].map((x) => x[0]);
      assert.equal(m.length, vorher, `${name}: ${s.slice(0, 200)}`);
      for (const x of m) { angezeigt++; assert.equal(x, KADENZ_FORMEL, `${name}: ${s.slice(0, 200)}`); }
    }
  }
  assert.equal(angezeigt, 4 * formeln);
  // dazu jeder Titel ausdrücklich: genau die Titel 7 und 8 nennen die Formel, und sie steht nach beiden Wegen ganz da
  const mitFormel = kadenz.levels.filter((l) => l.title.includes(KADENZ_FORMEL)).map((l) => l.no);
  assert.deepEqual(mitFormel, [7, 8]);
  for (const l of kadenz.levels) for (const [name, f] of ANZEIGE) {
    assert.equal(f(l.title).includes(KADENZ_FORMEL), mitFormel.includes(l.no), `${name}: Titel ${l.no}`);
  }
  // C1 (Prüfung Korrektur-AP): die Namen „Tonika – Subdominante – Dominante – Tonika“ (Schema der Hilfen 7, Einleitung
  // der Lerntafel 3) haben vor jedem Strich ein geschütztes Leerzeichen – keine Zeile beginnt mit „–“; auch nach der
  // Anzeige (keepTogether, keepStufe)
  const NAMEN_IRGENDWIE = /(Tonika|Subdominante|Dominante)[\s\u2060]*[–-]/g;
  let namen = 0;
  for (const s of out) for (const [, f] of [["roh", (t) => t], ...ANZEIGE]) {
    for (const m of f(s).matchAll(NAMEN_IRGENDWIE)) { namen++; assert.equal(m[0], `${m[1]}\u00a0–`, s.slice(0, 200)); }
  }
  assert.ok(namen >= 3000, `${namen} Namen mit Strich`); // beim Bau 3795 (roh und vier Anzeigewege, je 759)
  assert.ok([..."Tonika – Subdominante".matchAll(NAMEN_IRGENDWIE)].every((m) => m[0] !== `${m[1]}\u00a0–`), "Gegenprobe des Musters");
  // Gegenproben der Muster: teilbare Schreibungen fallen auf
  // (auch „\u00a0–\u00a0“ ohne Wortverbinder: nach dem Strich bricht der Browser trotzdem um, Bild in PLAN)
  for (const t of ["I – IV – V – I", "I\u00a0– IV\u00a0– V\u00a0– I", "I –\u00a0IV –\u00a0V –\u00a0I", "I-IV-V-I", "I\u00a0–\u00a0IV\u00a0–\u00a0V\u00a0–\u00a0I"]) {
    assert.notEqual([...t.matchAll(FORMEL_IRGENDWIE)].map((m) => m[0])[0] ?? null, FORMEL, t);
    assert.equal([...t.matchAll(FORMEL_IRGENDWIE)].length, 1, t);
  }
  assert.deepEqual([..."z. B. C".matchAll(ZB_IRGENDWIE)].map((m) => m[0]), ["z. B."]);
});

test("Korrektur-AP: im Quelltext des Pakets steht die Formel nirgends teilbar hingeschrieben (außer in Kommentaren)", () => {
  const dateien = ["kadenz.js", "kadenz-kern.js", "kadenz-hilfen.js", "kadenz-demo.js"];
  for (const f of dateien) {
    const code = readFileSync(new URL(`../../src/packs/${f}`, import.meta.url), "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/[^\n]*/g, "$1");
    for (const muster of ["I – IV", "IV – V", "V – I", "z. B."]) assert.ok(!code.includes(muster), `${f}: „${muster}“`);
    // die Formel aus den Stufen nur über KADENZ_FORMEL (kein ROMAN[…].join(" – ") an KADENZ_STUFEN)
    assert.ok(!/KADENZ_STUFEN\.map\([^)]*ROMAN[^;]*join\(" – "\)/.test(code), `${f}: Formel aus KADENZ_STUFEN mit teilbarem Strich`);
    assert.ok(!/roem\.join\(" – "\)/.test(code), `${f}: roem.join mit teilbarem Strich`);
  }
});
