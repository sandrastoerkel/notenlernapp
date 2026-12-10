// Reiter „Sichern“ (Welle 15 G, Entscheidung Sandra 10.12.2026, PLAN „Entscheidungen Sandra 10.12.2026“ Punkt 18):
// sechster Reiter unten nach „Statistik“; die Karte „Fortschritt sichern“ steht nur noch dort. Abläufe der Karte
// (Speichern, Laden, Home-Tipp, mebis) prüfen test/views/stats.test.js (Abschnitte Welle 15 D/15 F) und
// test/mebis-modus.test.js; hier Aufbau, Verdrahtung und dass die Statistik die Karte nicht mehr zeigt.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as sichern from "../../src/views/sichern.js";
import * as stats from "../../src/views/stats.js";
import { SICHERN_TITEL, SICHERN_TEXT, BTN_SPEICHERN, BTN_LADEN } from "../../src/sicherung.js";

const read = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");
const HTML = read("index.html"), APP = read("src/app.js"), CSS = read("css/style.css");
// Inhalt einer Ansicht (von <section id="view-x" bis zum nächsten </section>)
const section = (v) => { const i = HTML.indexOf(`<section id="view-${v}"`); assert.ok(i > 0, v); return HTML.slice(i, HTML.indexOf("</section>", i)); };
const NAV = HTML.slice(HTML.indexOf('<div class="tabs-inner">'), HTML.indexOf("</nav>"));
const TABS = [...NAV.matchAll(/<button class="tab[^"]*" data-view="(\w+)">(<svg[\s\S]*?<\/svg>)([^<]*)<\/button>/g)].map((m) => ({ view: m[1], svg: m[2], label: m[3] }));
// IDs der Karte „Fortschritt sichern“ (Welle 15 D; seit 15 G in #view-sichern)
const KARTE = ["sSichernTitel", "sSichernText", "sBackup", "sRestore", "sFile", "sBackupMsg", "sHomeTip"];

test("sechs Reiter in dieser Reihenfolge, „Sichern“ als letzter nach „Statistik“", () => {
  assert.deepEqual(TABS.map((t) => t.view), ["home", "practice", "learn", "blitz", "stats", "sichern"]);
  assert.deepEqual(TABS.map((t) => t.label), ["Start", "Üben", "Lernen", "Blitz", "Statistik", "Sichern"]);
  assert.equal((NAV.match(/class="tab[ "]/g) || []).length, 6);
});

test("Symbol des Reiters wie die anderen: Inline-SVG 24 × 24, Strich in currentColor, keine eigene Farbe", () => {
  const svgs = TABS.map((t) => t.svg);
  const s = TABS.find((t) => t.view === "sichern").svg;
  assert.match(s, /^<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">/);
  // Farben nur über Tokens (CLAUDE.md): im Symbol keine Farbangabe außer currentColor
  for (const x of svgs) assert.ok(!/#[0-9a-f]{3,8}\b|rgb|hsl/i.test(x), x);
  assert.ok(!/(fill|stroke)="(?!none|currentColor)/.test(s), s);
  // Pfeil nach unten in eine Ablage: ein Pfad
  assert.equal((s.match(/<path /g) || []).length, 1);
});

test("CSS: Leiste mit sechs gleich verteilten Spalten, Beschriftung nicht versteckt", () => {
  assert.match(CSS, /\.tabs-inner \{[^}]*grid-template-columns: repeat\(6, 1fr\);/);
  assert.ok(!/repeat\(5, 1fr\)/.test(CSS));
  // keine Regel, die Reiter oder ihre Beschriftung ausblendet
  for (const m of CSS.matchAll(/(^|\n)([^{}\n]*\.tab\b[^{}]*)\{([^}]*)\}/g)) assert.ok(!/display:\s*none|visibility:\s*hidden|font-size:\s*0/.test(m[3]), m[2]);
});

test("Ansicht „Sichern“: Kopf „Sichern“ / „Fortschritt sichern“, dann die ganze Karte; die Statistik zeigt sie nicht mehr", () => {
  const si = section("sichern"), st = section("stats");
  assert.match(si, /<p class="eyebrow">Sichern<\/p>\s*<h2 id="sSichernTitel">Fortschritt sichern<\/h2>/);
  assert.equal(SICHERN_TITEL, "Fortschritt sichern");
  for (const id of KARTE) {
    assert.ok(si.includes(`id="${id}"`), `${id} in „Sichern“`);
    assert.ok(!st.includes(`id="${id}"`), `${id} nicht in der Statistik`);
    assert.equal(HTML.split(`id="${id}"`).length, 2, `${id} genau einmal`);
  }
  // Texte unverändert (aus src/sicherung.js)
  for (const t of [SICHERN_TEXT, BTN_SPEICHERN, BTN_LADEN]) { assert.ok(si.includes(t), t); assert.ok(!st.includes(t), t); }
  // in der Statistik bleiben Zurücksetzen, Jahrgang und „Für Lehrkräfte“ (Startwert des Umsetzers, PLAN Welle 15 G)
  for (const x of ['id="sResetRow"', 'id="sKlasse"', 'href="#lehrkraft"']) { assert.ok(st.includes(x), x); assert.ok(!si.includes(x), x); }
  assert.ok(!/Fortschritt sichern|Sicherung/.test(st.replace(/<!--[\s\S]*?-->/g, "")), "kein Text der Sicherung in der Statistik");
});

test("app.js: Ansicht „sichern“ in VIEWS (nach stats), roundDone über sichern; kein Eintrag in der Adresszeile wie bei den anderen Reitern", () => {
  assert.match(APP, /import \* as sichern from "\.\/views\/sichern\.js";/);
  assert.match(APP, /const VIEWS = \{ home, practice, learn, blitz, stats, sichern, lehrkraft \};/);
  assert.match(APP, /roundDone: \(\) => \{ sichern\.persistAfterRound\(ctx\.state, navigator\); \},/);
  assert.ok(!/stats\.persist/.test(APP));
  assert.ok(!/#sichern/.test(APP), "keine Angabe #sichern (die anderen Reiter haben auch keine)");
  // jeder Reiter hat eine Ansicht (Abschnitt in index.html und Eintrag in VIEWS)
  const views = APP.match(/const VIEWS = \{ ([^}]*) \};/)[1].split(", ");
  for (const t of TABS) { assert.ok(views.includes(t.view), t.view); section(t.view); }
});

test("Module: Sicherung nur in sichern.js, nicht mehr in stats.js (init/render beider Ansichten vorhanden)", () => {
  for (const f of ["init", "render", "backupSave", "backupPick", "backupAnswer", "persistAfterRound", "persistOnBackup", "SICHERN_TEXT_MEBIS"]) {
    assert.ok(f in sichern, `sichern.${f}`);
    if (!["init", "render"].includes(f)) assert.ok(!(f in stats), `stats.${f} entfällt`);
  }
  const src = read("src/views/stats.js").replace(/\/\/.*$/gm, "");
  for (const id of KARTE.filter((x) => x !== "sSichernTitel")) assert.ok(!src.includes(`#${id}`), id);
  assert.ok(!/sicherung\.js|sicherungDialog/.test(src));
  // Statistik behält Jahrgang (auch im mebis-Modus) und Zurücksetzen
  for (const f of ["klasseNote", "klasseNoteMebis", "klasseZeile"]) assert.ok(f in stats, f);
});

test("sw.js und Lernpaket: sichern.js direkt nach stats.js", () => {
  const sw = read("sw.js"), paket = read("src/mebis-paket.js");
  for (const t of [sw, paket]) assert.match(t, /"\.\/src\/views\/stats\.js",\n\s*"\.\/src\/views\/sichern\.js",/);
});

// Gegenproben 15 G (Repo-Kopie, 22 Veränderungen, 2 grün: render ohne ctx.renderTop, „Laden“ ohne render) → dieser Test
import { fresh } from "../../src/store.js";
import { backupText, SICHERN_TEXT as TEXT_WEB } from "../../src/sicherung.js";
import { PACKS } from "../../src/packs/index.js";

async function mitDom(fn) {
  const els = {};
  const el = (sel) => (els[sel] ||= { sel, on: {}, textContent: "", hidden: false, value: "", files: null, open: false, returnValue: "",
    addEventListener(t, f) { (this.on[t] ||= []).push(f); }, click() {}, focus() {}, showModal() { this.open = true; },
    async fire(t) { for (const f of this.on[t] || []) await f({}); } });
  const had = "document" in globalThis, alt = globalThis.document;
  globalThis.document = { querySelector: el };
  try { return await fn(el); } finally { if (had) globalThis.document = alt; else delete globalThis.document; }
}

test("Nach „Laden“: Ansicht neu gezeichnet (Satz im mebis-Modus nach dem Status, Kopfzeile über ctx.renderTop)", async () => {
  const quelle = fresh(); quelle.xp = 77; quelle.answered = 4; quelle.correct = 3;
  const text = backupText(quelle, new Date("2026-12-10T10:00:00"));
  for (const mebisModus of [false, true]) {
    await mitDom(async (el) => {
      const sitzung = { status: "ok" };
      let tops = 0;
      const ctx = { state: fresh(), packs: PACKS, save() {}, renderTop() { tops++; }, askPersist: () => Promise.resolve(false),
        ...(mebisModus ? { mebis: { sitzung, klasse: null } } : {}) };
      sichern.init(ctx); sichern.render();
      assert.equal(el("#sSichernText").hidden, false);
      const vorher = tops;
      el("#sFile").files = [{ size: text.length, text: async () => text }];
      await el("#sFile").fire("change");
      assert.equal(el("#sicherungDialog").open, true);
      // während der Dialog offen ist, kann mebis auf „fehler“ wechseln; das nächste render nimmt den Satz weg
      sitzung.status = "fehler";
      el("#sicherungDialog").returnValue = "ja"; el("#sicherungDialog").open = false;
      await el("#sicherungDialog").fire("close");
      assert.equal(ctx.state.xp, 77);
      assert.ok(tops > vorher, "Kopfzeile neu (XP)");
      assert.equal(el("#sSichernText").hidden, mebisModus, `mebis ${mebisModus}`);
      assert.equal(el("#sSichernText").textContent, mebisModus ? "" : TEXT_WEB);
    });
  }
});
