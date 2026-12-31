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
    // geändert (Welle Liedanfänge, AP 4): „Liedanfänge als Merkhilfe“ an vierter Stelle, acht Tafeln
    hoeren: { both: ["Ganz- und Halbtonschritt hören", "Intervalle bis zur Quinte", "So hörst du ein Intervall", "Liedanfänge als Merkhilfe", "Dur und Moll", "So hörst du Dur und Moll", "Grundschlag und Rhythmus", "So hörst du einen Rhythmus"] },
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

/* ---------- Welle Liedanfänge, AP 4: Tafel im Reiter „Hören“, Kontext der Lerntafeln, Eingabe (wireLieder) ---------- */
import { wireLieder, render as renderLearn } from "../../src/views/learn.js";
import { TEXTE as LIED_TEXTE, tafelHtml, eigeneHtml, tafelKontext } from "../../src/packs/hoeren-lieder.js";
import { MELDUNG_EIGEN } from "../../src/lieder.js";
import { fresh } from "../../src/store.js";

test("Welle Liedanfänge, AP 4: „Liedanfänge als Merkhilfe“ steht im Reiter „Hören“ an vierter Stelle und in keinem anderen; „Hören“ ohne Schlüsselwahl", () => {
  for (const t of TABS) for (const clef of ["treble", "bass"]) {
    const ti = titles(learnCardsHtml(PACKS, clef, undefined, t));
    if (t === "hoeren") assert.equal(ti.indexOf(LIED_TEXTE.titel), 3, clef);
    else assert.ok(!ti.includes(LIED_TEXTE.titel), `${t} ${clef}`);
  }
  assert.equal(tabHasClef(PACKS, "hoeren"), false);
  // ohne Kontext (undefined) die Tafel ohne eigene Beispiele mit T15 (render() ohne c, Planprüfung C3)
  assert.ok(learnCardsHtml(PACKS, "treble", undefined, "hoeren").includes(tafelHtml(undefined)));
});

// Ersatz-DOM für init/render (wie der Test der Abspielknöpfe oben), dazu Maße für showTab
function ersatzDom() {
  const els = new Map();
  const el = () => {
    const h = {};
    return { _h: h, innerHTML: "", textContent: "", hidden: false, children: [], scrollLeft: 0, clientLeft: 0, clientWidth: 300, scrollWidth: 300,
      classList: { toggle() {}, add() {} }, addEventListener: (t, fn) => { (h[t] = h[t] || []).push(fn); }, setAttribute() {}, focus() {},
      getBoundingClientRect: () => ({ left: 0, width: 10 }), scrollTo() {}, querySelectorAll: () => [], querySelector: () => null };
  };
  const had = { document: "document" in globalThis, getComputedStyle: "getComputedStyle" in globalThis };
  const old = { document: globalThis.document, getComputedStyle: globalThis.getComputedStyle };
  globalThis.document = { querySelector: (s) => { if (!els.has(s)) els.set(s, el()); return els.get(s); } };
  globalThis.getComputedStyle = () => ({ paddingLeft: "0" });
  const weg = () => { for (const k of ["document", "getComputedStyle"]) if (had[k]) globalThis[k] = old[k]; else delete globalThis[k]; };
  return { els, weg };
}

test("Welle Liedanfänge, AP 4 (Prüfung Fable AP 3, C1): alle drei Aufrufstellen in views/learn.js (legendHtml, draw → mountCards, remountSpruch) bekommen denselben Kontext aus ctx.mebis – ohne mebis T15, im mebis-Modus bei „ok“ und „fehler“ nie T15", () => {
  const T15 = LIED_TEXTE.speicherGeraet, T15M = LIED_TEXTE.speicherMebis;
  const status = { wert: "ok" };
  const sitzung = { get status() { return status.wert; } };
  for (const mebis of [null, { sitzung, klasse: null }]) {
    for (const st of mebis ? ["ok", "fehler", "leer", "unlesbar"] : [undefined]) {
      status.wert = st;
      const { els, weg } = ersatzDom();
      const seen = [];
      const probe = { id: "probe", learn: [{ tab: "hoeren", title: "Probe", spruch: true, render: (c) => { seen.push(["render", c]); return ""; }, mount: (r, c) => seen.push(["mount", c]) }] };
      const state = fresh();
      const ctx = { state, save() {}, packs: [...PACKS, probe], renderTop() {}, mebis };
      try {
        initLearn(ctx);
        renderLearn({ tab: "hoeren" });
        const legend = els.get("#lLegend");
        // remountSpruch: über die Wahl eines Merkspruchs (wireSprueche → save → remountSpruch)
        const fs = { dataset: { spruchWahl: "violin-linien" }, querySelector: () => null };
        const r = { value: "0", closest: (s) => (s === "[data-spruch-wahl]" ? fs : null) };
        legend._h.change.forEach((fn) => fn({ target: { closest: (s) => (s === "input[type=radio]" ? r : null) } }));
        assert.deepEqual(seen.map((x) => x[0]), ["render", "mount", "mount"], "drei Aufrufstellen");
        const soll = tafelKontext(state, mebis);
        for (const [, c] of seen) assert.deepEqual(c, soll);
        assert.equal(soll.speicher, !mebis ? "geraet" : ["ok", "leer"].includes(st) ? "mebis" : "keiner");
        assert.equal(soll.eigene, !mebis, "vorsichtige Variante: im mebis-Modus keine eigenen Beispiele");
        const html = legend.innerHTML;
        assert.ok(html.includes(tafelHtml(state, { speicher: soll.speicher, eigene: soll.eigene })));
        assert.equal(html.includes(T15), !mebis, `T15 ${st}`);
        assert.equal(html.includes(T15M), false, `T15-mebis ${st} (LIEDER_IN_MEBIS false)`);
        assert.equal(html.includes(LIED_TEXTE.ohneEigene), !!mebis);
        assert.equal(html.includes("data-lied-feld"), !mebis);
        // init verdrahtet die eigenen Beispiele am Bereich der Lerntafeln (wireLieder): Klick auf „Hinzufügen“ schreibt
        // über ctx.state und ruft ctx.save
        let saves = 0;
        ctx.save = () => { saves++; };
        const p = ersatzPlatz("4-auf");
        p.feld.value = "Über init";
        legend._h.click.forEach((fn) => fn({ target: p.dazu }));
        assert.deepEqual(state.lieder, { "4-auf": ["Über init"] });
        assert.equal(saves, 1);
        assert.ok(legend._h.keydown && legend._h.keydown.length >= 1, "Enter im Feld");
      } finally { weg(); }
    }
  }
});

// Ersatz für einen Platz der Tafel mit Feld, Knöpfen, Liste und Meldezeile; fokus.el: das Element mit dem Fokus
function ersatzPlatz(id) {
  const fokus = { el: null };
  const platz = { dataset: { liedPlatz: id } };
  const mk = (sel, props = {}) => {
    const e = { sel, attrs: {}, ...props, focus() { fokus.el = e; }, setAttribute(k, v) { e.attrs[k] = v; } };
    e.closest = (s) => (s === sel ? e : s === "[data-lied-platz]" ? platz : null);
    return e;
  };
  const feld = mk("[data-lied-feld]", { value: "" }), form = mk(".lied-form", { hidden: true }), auf = mk("[data-lied-auf]");
  const dazu = mk("[data-lied-dazu]"), msg = mk("[data-lied-msg]", { textContent: "" }), box = mk("[data-lied-eigen]", { innerHTML: "" });
  // Korrektur-AP (K1, K4): T11a (verborgen wie das Formular) und der Satz eines Platzes ohne Lied
  const regel = mk("[data-lied-regel]", { hidden: true }), leer = mk("[data-lied-leer]", { textContent: "" });
  let wegKnoepfe = [], stand = null;
  const weg = () => {
    if (stand !== box.innerHTML) {
      stand = box.innerHTML;
      wegKnoepfe = [...stand.matchAll(/data-lied-weg="(\d+)"/g)].map((m) => mk("[data-lied-weg]", { dataset: { liedWeg: m[1] } }));
    }
    return wegKnoepfe;
  };
  const eins = { "[data-lied-feld]": feld, ".lied-form": form, "[data-lied-auf]": auf, "[data-lied-dazu]": dazu, "[data-lied-msg]": msg, "[data-lied-eigen]": box,
    "[data-lied-regel]": regel, "[data-lied-leer]": leer };
  platz.querySelector = (s) => eins[s] || null;
  platz.querySelectorAll = (s) => (s === "[data-lied-weg]" ? weg() : []);
  return { platz, feld, form, auf, dazu, msg, box, weg, fokus, regel, leer };
}

test("Welle Liedanfänge, AP 4: wireLieder – aufklappen, hinzufügen (Knopf und Enter), ablehnen, entfernen; Fokus bleibt im Feld bzw. geht auf den nächsten Knopf, nie ins Leere; Meldung nur, wenn es etwas zu melden gibt", () => {
  const h = {};
  const root = { addEventListener: (t, fn) => { (h[t] = h[t] || []).push(fn); } };
  let saves = 0;
  const c = { state: fresh(), save() { saves++; } };
  wireLieder(root, c);
  const p = ersatzPlatz("3-auf");
  const klick = (el) => h.click.forEach((fn) => fn({ target: el }));
  const taste = (el, key, mehr = {}) => { let pd = 0; h.keydown.forEach((fn) => fn({ target: el, key, preventDefault() { pd++; }, ...mehr })); return pd; };
  // Klick außerhalb eines Platzes: nichts
  klick({ closest: () => null });
  // aufklappen: Formular sichtbar, aria-expanded, Fokus ins Feld; zuklappen
  klick(p.auf);
  assert.equal(p.form.hidden, false); assert.equal(p.auf.attrs["aria-expanded"], "true"); assert.equal(p.fokus.el, p.feld);
  klick(p.auf);
  assert.equal(p.form.hidden, true); assert.equal(p.auf.attrs["aria-expanded"], "false");
  klick(p.auf);
  // hinzufügen über den Knopf (ein Klick setzt den Fokus auf den Knopf; danach soll er wieder im Feld stehen)
  p.feld.value = "  Mein   Lied ";
  p.dazu.focus();
  klick(p.dazu);
  assert.deepEqual(c.state.lieder, { "3-auf": ["Mein Lied"] });
  assert.equal(saves, 1);
  assert.equal(p.feld.value, "");
  assert.equal(p.box.innerHTML, eigeneHtml(c.state, "3-auf"));
  assert.equal(p.msg.textContent, MELDUNG_EIGEN.gespeichert);
  assert.equal(p.fokus.el, p.feld, "Fokus bleibt im Feld");
  // Enter: doppelt → abgelehnt, nichts gespeichert, Meldung, Fokus im Feld
  p.feld.value = "mein lied";
  assert.equal(taste(p.feld, "Enter"), 1);
  assert.equal(saves, 1);
  assert.deepEqual(c.state.lieder, { "3-auf": ["Mein Lied"] });
  assert.equal(p.msg.textContent, MELDUNG_EIGEN.doppelt);
  assert.equal(p.feld.value, "mein lied", "der abgelehnte Text bleibt im Feld");
  assert.equal(p.fokus.el, p.feld);
  // andere Taste, Enter beim Zusammensetzen (IME), Enter außerhalb des Felds: nichts
  assert.equal(taste(p.feld, "a"), 0);
  assert.equal(taste(p.feld, "Enter", { isComposing: true }), 0);
  assert.equal(taste({ closest: () => null }, "Enter"), 0);
  assert.equal(saves, 1);
  // leer
  p.feld.value = "   ";
  p.dazu.focus();
  klick(p.dazu);
  assert.equal(p.msg.textContent, MELDUNG_EIGEN.leer);
  assert.equal(p.fokus.el, p.feld, "auch nach einer Ablehnung zurück ins Feld");
  // Enter mit neuem Text
  p.feld.value = "Zweites";
  taste(p.feld, "Enter");
  assert.deepEqual(c.state.lieder["3-auf"], ["Mein Lied", "Zweites"]);
  assert.equal(saves, 2);
  assert.equal(p.weg().length, 2);
  // entfernen: Index 0 → Fokus auf den Knopf, der jetzt an Stelle 0 steht
  klick(p.weg()[0]);
  assert.deepEqual(c.state.lieder, { "3-auf": ["Zweites"] });
  assert.equal(saves, 3);
  assert.equal(p.box.innerHTML, eigeneHtml(c.state, "3-auf"));
  assert.equal(p.msg.textContent, MELDUNG_EIGEN.entfernt);
  assert.equal(p.weg().length, 1);
  assert.equal(p.fokus.el, p.weg()[0]);
  // veralteter Knopf (Index 5): nichts zu melden – die stehende Meldung bleibt, nichts gespeichert
  p.msg.textContent = "stehend";
  const alt = { dataset: { liedWeg: "5" }, focus() {} };
  alt.closest = (s) => (s === "[data-lied-weg]" ? alt : s === "[data-lied-platz]" ? p.platz : null);
  klick(alt);
  assert.deepEqual(c.state.lieder, { "3-auf": ["Zweites"] });
  assert.equal(p.msg.textContent, "stehend");
  assert.equal(saves, 3);
  // letztes entfernen: Fokus auf „Eigenes Beispiel“ (nicht ins Leere), Feld lieder weg
  klick(p.weg()[0]);
  assert.equal("lieder" in c.state, false);
  assert.equal(p.box.innerHTML, "");
  assert.equal(p.fokus.el, p.auf);
  assert.equal(saves, 4);
  // der Stand wird über den Getter gelesen (nach „Zurücksetzen“ ersetzt ctx.state den Stand)
  const neu = fresh();
  const c2 = { get state() { return neu; }, save() { saves++; } };
  const h2 = {};
  wireLieder({ addEventListener: (t, fn) => { (h2[t] = h2[t] || []).push(fn); } }, c2);
  p.feld.value = "Drittes";
  h2.click.forEach((fn) => fn({ target: p.dazu }));
  assert.deepEqual(neu.lieder, { "3-auf": ["Drittes"] });
});

test("Welle Liedanfänge, AP 4: der Teil für die eigenen Beispiele in views/learn.js öffnet keinen Netzweg (Z5) und schreibt den Stand nur über aktion", () => {
  const src = readFileSync(new URL("../../src/views/learn.js", import.meta.url), "utf8");
  const von = src.indexOf("export function wireLieder"), bis = src.indexOf("\n}\n", von);
  assert.ok(von > 0 && bis > von);
  const teil = src.slice(von, bis);
  for (const w of ["fetch", "XMLHttpRequest", "sendBeacon", "WebSocket", "navigator", "<img", "src=", "href=", "localStorage", "lieder"]) assert.ok(!teil.includes(w), w);
  assert.ok(/aktion\(c\.state, \{ art: "dazu"/.test(teil) && /aktion\(c\.state, \{ art: "weg"/.test(teil));
  // Kontext: an allen drei Stellen kontext(), nirgends mehr { state: ctx.state } für die Lerntafeln
  assert.equal((src.match(/kontext\(\)/g) || []).length, 3);
  assert.ok(!/\{ state: ctx\.state \}/.test(src));
});

/* ---------- Prüfung Fable AP 4, C1–C4: Verdrahtung über init, Enter nur im Feld, Fokus nach dem mittleren Eintrag ---------- */

test("Prüfung Fable AP 4, C1: init gibt den Stand als Getter weiter – nach dem Ersetzen von ctx.state (Zurücksetzen, Sicherung laden) schreibt „Hinzufügen“ in den neuen Stand", () => {
  const { els, weg } = ersatzDom();
  const alt = fresh(), neu = fresh();
  let saves = 0;
  const ctx = { state: alt, save() { saves++; }, packs: PACKS, renderTop() {}, mebis: null };
  try {
    initLearn(ctx);
    renderLearn({ tab: "hoeren" });
    ctx.state = neu;
    const p = ersatzPlatz("5-auf");
    p.feld.value = "Nach dem Ersetzen";
    els.get("#lLegend")._h.click.forEach((fn) => fn({ target: p.dazu }));
    assert.deepEqual(neu.lieder, { "5-auf": ["Nach dem Ersetzen"] });
    assert.equal("lieder" in alt, false);
    assert.equal(saves, 1);
  } finally { weg(); }
});

test("Prüfung Fable AP 4, C2 und C4: Enter auf „Entfernen“ oder „Eigenes Beispiel“ fügt nichts hinzu und bleibt unberührt (kein preventDefault); im Feld nicht bei repeat und nicht bei keyCode 229", () => {
  const h = {};
  let saves = 0;
  const c = { state: fresh(), save() { saves++; } };
  wireLieder({ addEventListener: (t, fn) => { (h[t] = h[t] || []).push(fn); } }, c);
  const p = ersatzPlatz("2-ab");
  const taste = (el, mehr = {}) => { let pd = 0; h.keydown.forEach((fn) => fn({ target: el, key: "Enter", preventDefault() { pd++; }, ...mehr })); return pd; };
  p.feld.value = "Erstes";
  assert.equal(taste(p.feld), 1);
  assert.deepEqual(c.state.lieder, { "2-ab": ["Erstes"] });
  p.feld.value = "Noch eins";
  for (const el of [p.weg()[0], p.auf, p.dazu, p.box, p.msg]) {
    assert.equal(taste(el), 0, el.sel);
  }
  assert.deepEqual(c.state.lieder, { "2-ab": ["Erstes"] });
  // C4: gehaltene Taste und Zusammensetzen in WebKit (keyCode 229)
  assert.equal(taste(p.feld, { repeat: true }), 0);
  assert.equal(taste(p.feld, { keyCode: 229 }), 0);
  assert.equal(taste(p.feld, { isComposing: true }), 0);
  assert.deepEqual(c.state.lieder, { "2-ab": ["Erstes"] });
  assert.equal(saves, 1);
  assert.equal(taste(p.feld, { keyCode: 13, repeat: false }), 1);
  assert.deepEqual(c.state.lieder, { "2-ab": ["Erstes", "Noch eins"] });
});

test("Prüfung Fable AP 4, C3: drei Beispiele, das mittlere entfernen – der Fokus steht danach auf dem Knopf an Stelle 1", () => {
  const h = {};
  const c = { state: fresh(), save() {} };
  wireLieder({ addEventListener: (t, fn) => { (h[t] = h[t] || []).push(fn); } }, c);
  const p = ersatzPlatz("9-auf");
  for (const t of ["A", "B", "C"]) { p.feld.value = t; h.click.forEach((fn) => fn({ target: p.dazu })); }
  assert.deepEqual(c.state.lieder, { "9-auf": ["A", "B", "C"] });
  h.click.forEach((fn) => fn({ target: p.weg()[1] }));
  assert.deepEqual(c.state.lieder, { "9-auf": ["A", "C"] });
  assert.equal(p.weg().length, 2);
  assert.equal(p.fokus.el, p.weg()[1]);
  assert.equal(p.fokus.el.dataset.liedWeg, "1");
  // das letzte (Stelle 1 von 2) entfernen → Fokus auf den Knopf davor
  h.click.forEach((fn) => fn({ target: p.weg()[1] }));
  assert.equal(p.fokus.el, p.weg()[0]);
});

/* ---------- Korrektur-AP (31.12.2026): K1 T11a mit dem Formular, K4 voller Platz ---------- */
import { leerSatz as leerSatzK, TEXTE as LIED_TEXTE_K } from "../../src/packs/hoeren-lieder.js";
import { MELDUNG_EIGEN as MELDUNG_K, LIED_JE_PLATZ as LIED_JE_K } from "../../src/lieder.js";

test("Korrektur-AP, K1: „Eigenes Beispiel“ klappt T11a zusammen mit dem Formular auf und zu", () => {
  const h = {};
  const c = { state: fresh(), save() {} };
  wireLieder({ addEventListener: (t, fn) => { (h[t] = h[t] || []).push(fn); } }, c);
  const p = ersatzPlatz("8-auf");
  for (let i = 0; i < 4; i++) {
    h.click.forEach((fn) => fn({ target: p.auf }));
    assert.equal(p.form.hidden, i % 2 === 1, `${i}: Formular`);
    assert.equal(p.regel.hidden, p.form.hidden, `${i}: T11a wie das Formular`);
  }
});

test("Korrektur-AP, K4: voller Platz – „Eigenes Beispiel“ klappt kein Feld auf und meldet gleich „voll“; nach „Entfernen“ wieder auf; der Satz ohne Lied folgt dem Stand (T9 ↔ T21)", () => {
  const h = {};
  let saves = 0;
  const c = { state: fresh(), save() { saves++; } };
  wireLieder({ addEventListener: (t, fn) => { (h[t] = h[t] || []).push(fn); } }, c);
  const klick = (el) => h.click.forEach((fn) => fn({ target: el }));
  const p = ersatzPlatz("6-auf");
  klick(p.auf);
  assert.equal(p.form.hidden, false);
  for (let i = 0; i < LIED_JE_K; i++) {
    p.feld.value = `Lied ${i}`; klick(p.dazu);
    assert.equal(p.leer.textContent, i === LIED_JE_K - 1 ? LIED_TEXTE_K.leerOhneEigene : LIED_TEXTE_K.leer, `${i}: Satz ohne Lied`);
  }
  assert.equal(c.state.lieder["6-auf"].length, LIED_JE_K);
  assert.equal(p.leer.textContent, leerSatzK(c.state, "6-auf"));
  // das Feld war offen: zuklappen geht wie immer
  klick(p.auf);
  assert.equal(p.form.hidden, true); assert.equal(p.regel.hidden, true); assert.equal(p.auf.attrs["aria-expanded"], "false");
  // voll: kein Feld, gleich die Meldung, Fokus bleibt (kein Sprung ins verborgene Feld), nichts gespeichert
  p.msg.textContent = "";
  p.fokus.el = p.auf;
  const vorher = saves;
  klick(p.auf);
  assert.equal(p.form.hidden, true); assert.equal(p.regel.hidden, true);
  assert.equal(p.auf.attrs["aria-expanded"], "false");
  assert.equal(p.msg.textContent, MELDUNG_K.voll);
  assert.equal(p.fokus.el, p.auf);
  assert.equal(saves, vorher);
  // eins entfernen: Satz wieder T9, „Eigenes Beispiel“ klappt auf, Fokus ins Feld
  klick(p.weg()[0]);
  assert.equal(p.msg.textContent, MELDUNG_K.entfernt);
  assert.equal(p.leer.textContent, LIED_TEXTE_K.leer);
  klick(p.auf);
  assert.equal(p.form.hidden, false); assert.equal(p.regel.hidden, false); assert.equal(p.fokus.el, p.feld);
});

test("Korrektur-AP, K1: gibt es etwas zu melden, rückt die Meldezeile ins Bild (scrollIntoView nearest); ohne Meldung nicht", () => {
  const h = {};
  const c = { state: fresh(), save() {} };
  wireLieder({ addEventListener: (t, fn) => { (h[t] = h[t] || []).push(fn); } }, c);
  const p = ersatzPlatz("10-auf");
  const rufe = [];
  p.msg.scrollIntoView = (o) => rufe.push(o);
  const klick = (el) => h.click.forEach((fn) => fn({ target: el }));
  klick(p.auf);
  assert.equal(rufe.length, 0, "aufklappen ohne Meldung");
  p.feld.value = "Eins"; klick(p.dazu);
  assert.deepEqual(rufe, [{ block: "nearest" }]);
  p.feld.value = "eins"; klick(p.dazu);
  assert.equal(rufe.length, 2, "Ablehnung");
  const alt = { dataset: { liedWeg: "7" }, focus() {} };
  alt.closest = (s) => (s === "[data-lied-weg]" ? alt : s === "[data-lied-platz]" ? p.platz : null);
  klick(alt);
  assert.equal(rufe.length, 2, "veralteter Knopf: nichts zu melden, kein Rollen");
  // die Regel in style.css: Abstand zur unteren Leiste wie #pNext
  const css = readFileSync(new URL("../../css/style.css", import.meta.url), "utf8");
  assert.match(css, /\.lied-msg \{[^}]*scroll-margin-bottom: calc\(72px \+ env\(safe-area-inset-bottom, 0px\)\);/);
  assert.match(css, /#pNext \{ scroll-margin-bottom: calc\(72px \+ env\(safe-area-inset-bottom, 0px\)\); \}/);
});
