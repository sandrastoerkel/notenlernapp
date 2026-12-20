import { test } from "node:test";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { learnCardsHtml, mountCards, LEARN_TABS, tabHasClef, nextTab, tabScroll, learnTabOf } from "../../src/views/learn.js";
import { PACKS } from "../../src/packs/index.js";
import noten from "../../src/packs/noten.js";

test("Lerntafeln: Titel als Überschrift, Auswahl nach Schlüssel", () => {
  const packs = [
    { learn: [{ title: "A & B", clef: "treble", render: () => "<div>v</div>" }, { title: "Bass", clef: "bass", render: () => "<div>b</div>" }] },
    { learn: [{ title: "Ohne Schlüssel", render: () => "<p>x</p>" }, { render: () => "<p>ohne Titel</p>" }] },
    {},
  ];
  assert.equal(learnCardsHtml(packs, "treble"),
    '<h3 class="legend-title">A &amp; B</h3><div>v</div><h3 class="legend-title">Ohne Schlüssel</h3><p>x</p><p>ohne Titel</p>');
  assert.equal(learnCardsHtml(packs, "bass"),
    '<h3 class="legend-title">Bass</h3><div>b</div><h3 class="legend-title">Ohne Schlüssel</h3><p>x</p><p>ohne Titel</p>');
});

test("Lerntafeln von „Noten lesen“: zuerst „So liest du eine Note“, dann „Merkhilfen“ (Inhalt unverändert)", () => {
  for (const clef of ["treble", "bass"]) {
    const [lage, merk] = noten.learn.filter((c) => c.clef === clef);
    assert.ok(learnCardsHtml(PACKS, clef).startsWith(`<h3 class="legend-title">So liest du eine Note</h3>${lage.render()}<h3 class="legend-title">Merkhilfen</h3>${merk.render()}`));
  }
});

test("mountCards gibt { state } weiter; only wählt Tafeln aus (Welle 12: neu aufsetzen nach der Spruch-Wahl)", () => {
  const seen = [], c = { state: { sprueche: {} } };
  const packs = [{ id: "a", learn: [{ render: () => "", spruch: true, mount: (r, x) => seen.push(["s", r, x]) }, { render: () => "", mount: (r, x) => seen.push(["o", r, x]) }] }];
  mountCards(packs, "treble", "ROOT", "a", c);
  assert.deepEqual(seen, [["s", "ROOT", c], ["o", "ROOT", c]]);
  seen.length = 0;
  mountCards(packs, "treble", "ROOT", "a", c, (card) => card.spruch);
  assert.deepEqual(seen, [["s", "ROOT", c]]);
  // in „Noten lesen“ hängt genau „So liest du eine Note“ (je Schlüssel) vom Spruch ab
  assert.deepEqual(noten.learn.filter((x) => x.spruch).map((x) => [x.title, x.clef]), [["So liest du eine Note", "treble"], ["So liest du eine Note", "bass"]]);
});

test("Lerntafeln mit mount werden nach dem Einsetzen verdrahtet (nur die sichtbaren)", () => {
  const seen = [];
  const packs = [{ learn: [{ clef: "treble", render: () => "", mount: (r) => seen.push(["t", r]) }, { clef: "bass", render: () => "", mount: () => seen.push(["b"]) }, { render: () => "" }, { render: () => "", mount: (r) => seen.push(["all", r]) }] }];
  mountCards(packs, "treble", "ROOT");
  assert.deepEqual(seen, [["t", "ROOT"], ["all", "ROOT"]]);
  // Tafeln mit mount: die drei Vorführungen bei „Notenwerte“ (Welle 9), „So bestimmst du ein Intervall“ und die drei
  // bei „Tonleitern“ (Welle 8), in der Reihenfolge der Pakete (seit Welle 11 Intervalle vor Tonleitern)
  // Welle 12: davor die drei Vorführungen von „Noten lesen“ je Schlüssel
  const nl = ["So liest du eine Note", "So zählst du vom Bezugston", "So liest du eine Note mit Vorzeichen"];
  // Welle 13, Schritt 5: die sieben Tafeln mit Vorführung von „Dreiklänge“ je Schlüssel
  const dk = ["So erkennst du den Dreiklang", "So erkennst du die Stellung", "So findest du den Grundton", "Stufendreiklänge in Dur", "So baust du einen Dominantseptakkord", "Akkordsymbole", "Umkehrungen des Dominantseptakkords"];
  // geändert (Welle Kadenz, AP 6): nach „Dreiklänge“ die zwei Tafeln mit Vorführung von „Kadenz“ je Schlüssel
  // (PLAN Welle Kadenz, Abschnitt 4: „So liest du ein Akkordsymbol“, „Die einfache Kadenz“)
  const kd = ["So liest du ein Akkordsymbol", "Die einfache Kadenz"];
  assert.deepEqual(PACKS.flatMap((p) => p.learn || []).filter((c) => c.mount).map((c) => c.title),
    [...nl, ...nl, "So erkennst du einen Notenwert", "So bestimmst du die Dauer", "So zählst du einen Takt", "So bestimmst du ein Intervall", "So baust du eine Dur-Tonleiter", "So findest du die Tonart", "So findest du die parallele Molltonart", ...dk, ...dk, ...kd, ...kd,
      // Welle 14, AP 5: die drei Tafeln mit Vorführung von „Hören“
      "So hörst du ein Intervall", "So hörst du Dur und Moll", "So hörst du einen Rhythmus",
      // geändert (Welle Hören 2, AP 5a): nach „Hören“ die drei Tafeln mit Vorführung von „Hören 2“ (ohne Schlüssel;
      // PLAN Welle „Hören 2“, Abschnitt 4)
      "So hörst du ein Intervall im Zusammenklang", "So löst sich der Dominantseptakkord auf", "So hörst du die Kadenz"]);
  // die Tonleiter-Tafeln tragen ein eigenes Attribut: die Intervall-Tafel (data-demo-board) findet nur sich selbst
  const html = PACKS.flatMap((p) => p.learn || []).map((c) => c.render()).join("");
  assert.equal((html.match(/data-demo-board/g) || []).length, 1);
  assert.equal((html.match(/data-tl-board="/g) || []).length, 3);
  assert.equal((html.match(/data-nw-board="/g) || []).length, 3);
  assert.equal((html.match(/data-nl-board="/g) || []).length, 6);
  assert.equal((html.match(/data-dk-board="/g) || []).length, 14);
  assert.equal((html.match(/data-hr-demo-board="/g) || []).length, 3);
  // Welle Kadenz, AP 6 (neu): die sechs Tafeln von „Kadenz“ (drei je Schlüssel) tragen data-kd-board (gezählt 16.12.2026)
  assert.equal((html.match(/data-kd-board="/g) || []).length, 6);
  // Welle Hören 2, AP 5a (neu): die drei Tafeln mit Vorführung von „Hören 2“ tragen data-kl-board (nicht
  // data-demo-board, das oben genau einmal vorkommt; Planprüfung C4)
  assert.equal((html.match(/data-kl-board="/g) || []).length, 3);
});

/* ---------- Reiter (Welle 11, Schritt 2, W3) ---------- */

const titles = (html) => [...html.matchAll(/<h3 class="legend-title">([^<]*)<\/h3>/g)].map((m) => m[1].replace(/&amp;/g, "&"));
const TABS = LEARN_TABS.map((t) => t.id);

test("Reiter: Namen und Reihenfolge wie die Pakete (Intervalle vor Tonleitern), „Takt“ hinter „Notenwerte“", () => {
  // geändert (Welle 16): „Tonschritte“ (Paket schritte) vor „Intervalle“, acht Reiter
  // geändert (Welle Kadenz, AP 6): „Kadenz“ nach „Dreiklänge“, neun Reiter (PLAN Welle Kadenz, F16)
  // geändert (Welle Hören 2, AP 5a): „Hören 2“ nach „Hören“, zehn Reiter (PLAN Welle „Hören 2“, Abschnitt 4 und 11)
  assert.deepEqual(LEARN_TABS.map((t) => t.label), ["Tonhöhen", "Notenwerte", "Takt", "Tonschritte", "Intervalle", "Tonleitern", "Dreiklänge", "Kadenz", "Hören", "Hören 2"]);
  assert.deepEqual(LEARN_TABS.find((t) => t.id === "klang"), { id: "klang", label: "Hören 2" });
  assert.deepEqual(LEARN_TABS.find((t) => t.id === "kadenz"), { id: "kadenz", label: "Kadenz" });
  assert.deepEqual(LEARN_TABS.find((t) => t.id === "schritte"), { id: "schritte", label: "Tonschritte" });
  // jedes Paket hat seinen Reiter, in der Reihenfolge von PACKS (seit Schritt 3); „Takt“ direkt hinter „Notenwerte“
  assert.deepEqual(TABS.filter((id) => id !== "takt"), PACKS.map((p) => p.id));
  assert.equal(TABS.indexOf("takt"), TABS.indexOf("notenwerte") + 1);
});

test("Reiter: jede Lerntafel gehört zu genau einem Reiter, kein Reiter ist leer", () => {
  for (const p of PACKS) for (const card of p.learn || []) assert.ok(TABS.includes(card.tab || p.id), card.title);
  const all = PACKS.flatMap((p) => p.learn || []).length;
  const perTab = TABS.map((t) => PACKS.flatMap((p) => (p.learn || []).filter((c) => (c.tab || p.id) === t)).length);
  assert.equal(perTab.reduce((a, b) => a + b, 0), all);
  for (const n of perTab) assert.ok(n > 0);
  for (const t of TABS) for (const clef of ["treble", "bass"]) assert.ok(learnCardsHtml(PACKS, clef, undefined, t).length > 0, t + " " + clef);
});

test("Reiter: Tafeln je Reiter und Schlüssel", () => {
  const want = {
    noten: { both: ["So liest du eine Note", "Merkhilfen", "So zählst du vom Bezugston", "Vorzeichen ♯ und ♭", "So liest du eine Note mit Vorzeichen"] },
    notenwerte: { both: ["So erkennst du einen Notenwert", "Notenwerte und Pausen", "So bestimmst du die Dauer"] },
    takt: { both: ["So zählst du einen Takt", "Balken"] },
    intervalle: { treble: ["So bestimmst du ein Intervall", "Intervalle über c'"], bass: ["So bestimmst du ein Intervall", "Intervalle über c"] },
    // geändert (Welle 16, Entscheidung 5): „Bauplan Dur“ je Schlüssel im Reiter „Tonschritte“
    schritte: { both: ["Bauplan Dur"] },
    tonleitern: { both: ["So baust du eine Dur-Tonleiter", "Dur-Tonleitern bis 4 Vorzeichen", "So findest du die Tonart", "Quintenzirkel", "So findest du die parallele Molltonart"] },
    dreiklang: { both: ["So erkennst du den Dreiklang", "Dreiklangstypen", "So erkennst du die Stellung", "So findest du den Grundton", "Stufendreiklänge in Dur", "So baust du einen Dominantseptakkord", "Akkordsymbole", "Umkehrungen des Dominantseptakkords", "Quintenzirkel"] },
    // Welle 14 (PLAN Abschnitt 5; Inhalt der Tafeln AP 5)
    // geändert (Welle Kadenz, AP 6): Reiter „Kadenz“ mit drei Tafeln je Schlüssel (PLAN Welle Kadenz, Abschnitt 4)
    kadenz: { both: ["So liest du ein Akkordsymbol", "Haupt- und Nebenstufen als Akkordsymbol", "Die einfache Kadenz"] },
    hoeren: { both: ["Ganz- und Halbtonschritt hören", "Intervalle bis zur Quinte", "So hörst du ein Intervall", "Dur und Moll", "So hörst du Dur und Moll", "Grundschlag und Rhythmus", "So hörst du einen Rhythmus"] },
    // geändert (Welle Hören 2, AP 5a): Reiter „Hören 2“ mit sechs Tafeln, ohne Schlüssel (PLAN Welle „Hören 2“, Abschnitt 4)
    klang: { both: ["Intervalle im Zusammenklang", "So hörst du ein Intervall im Zusammenklang", "Dominantseptakkord und Tonika", "So löst sich der Dominantseptakkord auf", "Die Kadenz hören", "So hörst du die Kadenz"] },
  };
  for (const t of TABS) for (const clef of ["treble", "bass"]) {
    assert.deepEqual(titles(learnCardsHtml(PACKS, clef, undefined, t)), want[t][clef] || want[t].both, `${t} ${clef}`);
  }
  // ohne Reiter wie bisher alle Tafeln
  assert.equal(titles(learnCardsHtml(PACKS, "treble")).length, TABS.reduce((n, t) => n + titles(learnCardsHtml(PACKS, "treble", undefined, t)).length, 0));
});

test("Reiter: Schlüsselwahl nur, wo es Tafeln je Schlüssel gibt", () => {
  // geändert (Welle 16, B4): „Tonschritte“ mit Schlüsselwahl, „Tonleitern“ ohne
  // geändert (Welle Kadenz, AP 6): „Kadenz“ hat Tafeln je Schlüssel, also Schlüsselwahl; Liste aller Reiter mit kadenz
  for (const t of ["noten", "schritte", "intervalle", "dreiklang", "kadenz"]) assert.equal(tabHasClef(PACKS, t), true, t);
  // geändert (Welle Hören 2, AP 5a): „Hören 2“ ohne Schlüsselwahl (nur Violinschlüssel, Tafeln ohne clef)
  for (const t of ["notenwerte", "takt", "tonleitern", "hoeren", "klang"]) assert.equal(tabHasClef(PACKS, t), false, t);
  // jeder Reiter genannt (kein neuer Reiter ohne Erwartung)
  assert.deepEqual([...TABS].sort(), ["dreiklang", "hoeren", "intervalle", "kadenz", "klang", "noten", "notenwerte", "schritte", "takt", "tonleitern"]);
});

test("Reiter: mount nur für die Tafeln des Reiters", () => {
  const seen = [];
  const packs = [{ id: "a", learn: [{ render: () => "", mount: () => seen.push("a") }, { tab: "b", render: () => "", mount: () => seen.push("b") }] }];
  mountCards(packs, "treble", "ROOT", "b");
  mountCards(packs, "treble", "ROOT", "a");
  assert.deepEqual(seen, ["b", "a"]);
});

test("nextTab: Pfeile umlaufend, Pos1 und Ende, andere Tasten null", () => {
  const ids = ["a", "b", "c"];
  assert.equal(nextTab(ids, "a", "ArrowRight"), "b");
  assert.equal(nextTab(ids, "c", "ArrowRight"), "a");
  assert.equal(nextTab(ids, "a", "ArrowLeft"), "c");
  assert.equal(nextTab(ids, "b", "ArrowLeft"), "a");
  assert.equal(nextTab(ids, "b", "Home"), "a");
  assert.equal(nextTab(ids, "a", "End"), "c");
  for (const k of ["Enter", " ", "Tab", "ArrowDown", "a"]) assert.equal(nextTab(ids, "b", k), null);
});

test("tabScroll: gewählter Reiter ganz sichtbar, Leiste rastet am Anfang eines Reiters ein", () => {
  // Reiter je 100 px breit mit 6 px Abstand, Innenabstand 6 px, sichtbar 288 px, Inhalt 654 px
  const starts = [6, 112, 218, 324, 430, 536], w = 100, pad = 6, width = 288, max = 654 - 288;
  // schon sichtbar: bleibt
  assert.equal(tabScroll(starts, 112, 112 + w, 0, width, pad, max), 0);
  // rechts hinaus: kleinster Einrastpunkt, bei dem er ganz sichtbar ist
  assert.equal(tabScroll(starts, 218, 218 + w, 0, width, pad, max), 106);
  assert.equal(tabScroll(starts, 324, 324 + w, 106, width, pad, max), 212);
  // der letzte: höchstens bis zum Ende
  assert.equal(tabScroll(starts, 536, 536 + w, 0, width, pad, max), max);
  // links hinaus: an seinen Anfang (Pos1 → 0)
  assert.equal(tabScroll(starts, 6, 6 + w, 300, width, pad, max), 0);
  assert.equal(tabScroll(starts, 218, 218 + w, 300, width, pad, max), 212);
});

test("„Theorie lernen“: Reiter zur Stufe – der des Pakets, bei „Takt füllen“ der Reiter „Takt“", () => {
  for (const p of PACKS) for (const l of p.levels) {
    const t = learnTabOf(PACKS, l.id);
    assert.ok(TABS.includes(t), l.id);
    assert.equal(t, /^Takt füllen/.test(l.title) ? "takt" : p.id, l.id);
  }
  assert.equal(learnTabOf(PACKS, "notenwerte-8"), "takt");
  assert.equal(learnTabOf(PACKS, "notenwerte-9"), "takt");
  // „Alles gemischt“ (Stufen 3, 5, 7 und 9) bleibt beim Paket
  assert.equal(learnTabOf(PACKS, "notenwerte-10"), "notenwerte");
  // unbekannte Stufe: erste Stufe des ersten Pakets
  assert.equal(learnTabOf(PACKS, "gibt-es-nicht"), "noten");
});

// J-C7 (PLAN Welle 12, Abschnitt 5): die Schlüsselwahl steht in allen Reitern an derselben Stelle – als erste Zeile
// im Inhalt des Reiters, unter der Leiste (die deshalb beim Wechsel nicht springt); die Aufforderung darunter
test("index.html: Schlüsselwahl und Aufforderung stehen im Inhalt des Reiters, nicht im Kopf über der Leiste", () => {
  const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
  const at = (s) => { const i = html.indexOf(s); assert.ok(i >= 0, s); return i; };
  const order = ['id="lHead"', 'id="lTabs"', 'id="lPanel"', 'id="lClefs"', 'id="lTip"', 'id="lStaff"'].map(at);
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  assert.match(html, /<h2 id="lHead">Tonhöhen<\/h2>/);
});

/* ---------- Welle 14, AP 1: Abspielknöpfe (data-play) in den Lerntafeln ---------- */
import { init as initLearn } from "../../src/views/learn.js";
import { setMuted, unlock, stopAll } from "../../src/audio.js";
import { MUTED_TEXT } from "../../src/engine.js";

test("Lerntafeln: Abspielknöpfe mit data-play spielen über die Planung (Delegation an #lLegend), ein neuer Knopf beendet den vorigen Klang; bei Ton aus der Satz", () => {
  const oscs = [];
  class Ctx { constructor() { this.state = "running"; this.currentTime = 0; this.destination = {}; }
    createGain() { return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect: (x) => x }; }
    createOscillator() { const o = { type: "", frequency: {}, stops: [], connect: () => ({ connect: () => ({}) }), start() {}, stop(t) { o.stops.push(t); } }; oscs.push(o); return o; } }
  const els = new Map();
  const el = () => { const h = {}; return { _h: h, innerHTML: "", textContent: "", hidden: false, children: [], classList: { toggle() {}, add() {} }, addEventListener: (t, fn) => { (h[t] = h[t] || []).push(fn); }, setAttribute() {}, focus() {} }; };
  const had = { document: "document" in globalThis, window: "window" in globalThis }, old = { document: globalThis.document, window: globalThis.window };
  globalThis.document = { querySelector: (s) => { if (!els.has(s)) els.set(s, el()); return els.get(s); } };
  globalThis.window = { AudioContext: Ctx };
  try {
    initLearn({ state: {}, save() {}, packs: PACKS, renderTop() {} });
    const legend = els.get("#lLegend");
    const fire = (b) => legend._h.click.forEach((fn) => fn({ target: { closest: (s) => (s === "[data-play]" ? b : null) } }));
    setMuted(false); unlock();
    const btn = (play, extra = {}) => ({ dataset: { play, ...extra }, nextElementSibling: null, after: (x) => { btn.notes.push(x); }, ownerDocument: { createElement: () => ({ setAttribute() {} }) } });
    btn.notes = [];
    fire(btn("60,64"));
    assert.deepEqual(oscs.map((o) => Math.round(o.frequency.value)), [262, 330]);
    fire(btn("67", { together: "" }));
    assert.equal(oscs[0].stops.at(-1), 0, "voriger Klang beendet"); assert.equal(oscs[1].stops.at(-1), 0);
    assert.equal(oscs.length, 3);
    // ungültig: nichts
    fire(btn("x"));
    assert.equal(oscs.length, 3);
    // Rhythmus mit Vorzähler und Grundschlag
    fire(btn("69,69", { beats: "2,2", countIn: "4", pulse: "" }));
    assert.equal(oscs.slice(3).filter((o) => o.type === "sine").length, 8);
    // Ton aus: kein Klang, der Satz hinter dem Knopf
    setMuted(true);
    fire(btn("60"));
    assert.equal(oscs.length, 13);
    assert.equal(btn.notes.length, 1); assert.equal(btn.notes[0].textContent, MUTED_TEXT);
  } finally {
    stopAll(); setMuted(true);
    for (const k of ["document", "window"]) if (had[k]) globalThis[k] = old[k]; else delete globalThis[k];
  }
});
