// Tonfall (docs/KONZEPT.md): bestimmte Wörter kommen in UI-Texten nicht vor.
// Geprüft werden index.html (ohne Kommentare) und der Code in src/ (ohne Kommentare);
// der App-Name „Notenheld“ ist erlaubt.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const files = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? files(p) : p.endsWith(".js") ? [p] : [];
});
// Kommentare entfernen: Block, Zeile (nicht in "://"), HTML
const strip = (s) => s.replace(/<!--[\s\S]*?-->/g, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");

const FORBIDDEN = /nachhilfe|therapie|champion|mühelos|revolutionier|begabung|fehler!|falsch|(?<!noten)held/i;

test("keine verbotenen Wörter in index.html und src/", () => {
  const hits = [join(ROOT, "index.html"), ...files(join(ROOT, "src"))].flatMap((p) =>
    strip(readFileSync(p, "utf8")).split("\n").filter((l) => FORBIDDEN.test(l)).map((l) => `${p.slice(ROOT.length + 1)}: ${l.trim()}`));
  assert.deepEqual(hits, []);
});

// Welle 10, B5 (Sandra, 24.11.2026): „Grob- und Feinbestimmung“ statt „Rahmenintervall“, das Wort kommt in
// keinem UI-Text mehr vor (auch nicht als „Rahmen“ in den Intervall-Texten), A6: kein „G G H“ als Bauplan
test("kein „Rahmenintervall“ und kein „G G H“ in UI-Texten", () => {
  const ui = [join(ROOT, "index.html"), ...files(join(ROOT, "src"))];
  const hits = ui.flatMap((p) => strip(readFileSync(p, "utf8")).split("\n").filter((l) => /rahmenintervall|G G H/i.test(l)).map((l) => `${p.slice(ROOT.length + 1)}: ${l.trim()}`));
  assert.deepEqual(hits, []);
  // auch in den Kommentaren von src/ kein „G G H“ (Akzeptanz: grep leer)
  const raw = files(join(ROOT, "src")).filter((p) => readFileSync(p, "utf8").includes("G G H"));
  assert.deepEqual(raw, []);
  const iv = strip(readFileSync(join(ROOT, "src/packs/intervalle.js"), "utf8"));
  assert.ok(!/Rahmen|rahmen/.test(iv), "Intervalle: kein „Rahmen“");
  for (const doc of ["README.md", "docs/ARCHITEKTUR.md"]) assert.ok(!/rahmenintervall/i.test(readFileSync(join(ROOT, doc), "utf8")), doc);
});

// Korrektur M4 (Vor-Push C2): Die Doku bleibt nach dem Push wahr – kein „noch nicht auf `main`“ in README und CLAUDE.md.
// Gesamtprüfung Welle Kadenz, B1: auch „noch nicht live“ und „live auf `main` ist noch …“, und auch KONZEPT und
// ARCHITEKTUR. docs/PLAN.md und HANDOFF.md bleiben außen vor: ihre älteren Abschnitte beschreiben den Stand von damals.
const NICHT_LIVE = /noch nicht (auf `?main`?|live)|live auf `?main`? ist noch/i;
const DOKU_NACH_PUSH = ["README.md", "CLAUDE.md", "docs/KONZEPT.md", "docs/ARCHITEKTUR.md"];
test("README, CLAUDE.md, KONZEPT, ARCHITEKTUR: keine Aussage „noch nicht auf main“ oder „noch nicht live“, die nach dem Push falsch wird", () => {
  for (const doc of DOKU_NACH_PUSH) {
    // Zeilenumbrüche (ARCHITEKTUR bricht bei 120 Zeichen um) zählen wie ein Leerzeichen
    const m = readFileSync(join(ROOT, doc), "utf8").replace(/\s+/g, " ").match(NICHT_LIVE);
    assert.equal(m, null, `${doc}: ${m ? m.input.slice(Math.max(0, m.index - 80), m.index + 40) : ""}`);
  }
  // Gegenproben des Musters
  for (const t of ["noch nicht auf `main`", "noch nicht auf main", "**noch nicht live**", "Noch nicht live", "live auf `main` ist noch `notenheld-v0.2.0-27`", "noch nicht live".replace(" live", " \n  live").replace(/\s+/g, " ")]) assert.ok(NICHT_LIVE.test(t), t);
  for (const t of ["live seit 19.12.2026", "noch nicht gespielt", "noch nicht geübt"]) assert.ok(!NICHT_LIVE.test(t), t);
});

// Korrektur iPhone (Sandra, 10.12.2026): der Knopf zu den Lerntafeln heißt „Theorie lernen“, „Erst anschauen“ steht in
// keinem UI-Text mehr (auch nicht in Hinweisen, die den Knopf nennen)
test("„Theorie lernen“ statt „Erst anschauen“ in UI-Texten", () => {
  const ui = [join(ROOT, "index.html"), ...files(join(ROOT, "src"))];
  const hits = ui.flatMap((p) => strip(readFileSync(p, "utf8")).split("\n").filter((l) => /erst\s+anschauen/i.test(l)).map((l) => `${p.slice(ROOT.length + 1)}: ${l.trim()}`));
  assert.deepEqual(hits, []);
  assert.match(readFileSync(join(ROOT, "index.html"), "utf8"), /id="homeLearn">Theorie lernen</);
});
