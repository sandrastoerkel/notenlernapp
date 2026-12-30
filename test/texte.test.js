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

/* ---------- Welle „Liedanfänge“, AP 5: Doku zu den eigenen Liedbeispielen und CLAUDE.md „Stand“ ---------- */

const doku = (f) => readFileSync(join(ROOT, f), "utf8").replace(/\s+/g, " ");
// Absatz bzw. Satzfolge ab einem Anfang bis zum nächsten Absatz (Zeilenumbruch im Original)
const absatz = (f, anfang) => {
  const roh = readFileSync(join(ROOT, f), "utf8");
  const i = roh.indexOf(anfang);
  assert.ok(i >= 0, `${f}: „${anfang}“ fehlt`);
  const j = roh.indexOf("\n", i);
  return roh.slice(i, j < 0 ? undefined : j);
};

// PLAN Welle „Liedanfänge“, Abschnitt 11, AP 5 (Planprüfung B5) und Prüfung Fable AP 4, C8: Die Aufzählung, was die
// Sicherungsdatei enthält (README „Sicherungsdatei“, KONZEPT „Fortschritt sichern“), nennt die Liedbeispiele; und weil
// ein Liedbeispiel freier Text des Kindes ist, sagt sie nicht mehr „keinen Namen“ über den Inhalt der Datei.
test("README und KONZEPT: die Sicherungsdatei enthält die eigenen Merksprüche und Liedbeispiele, ohne „keinen Namen“", () => {
  const readme = absatz("README.md", "Sicherungsdatei (Reiter „Sichern“");
  assert.match(readme, /enthält den Fortschritt .*die eigenen Merksprüche und Liedbeispiele/);
  assert.ok(!/keinen Namen/.test(readme), "README: „keinen Namen“");
  assert.match(readme, /freier Text, den das Kind selbst schreibt/);
  const konzept = absatz("docs/KONZEPT.md", "Der Fortschritt liegt nur auf dem Gerät");
  assert.match(konzept, /Die Datei enthält den Fortschritt .*die eigenen Merksprüche und Liedbeispiele/);
  assert.ok(!/keinen Namen/.test(konzept), "KONZEPT: „keinen Namen“");
  assert.match(konzept, /gibt also auch eigene Sprüche, Liedbeispiele und Übungstage weiter/);
});

// Zusage am Code (CLAUDE.md, Regel „Zusagen … nie stärker als der Code“): Was README und KONZEPT über eigene
// Liedbeispiele in mebis sagen, folgt scorm.LIEDER_IN_MEBIS. Solange false (vorsichtige Variante, Frage an Sandra in
// URLAUB/FRAGEN.md): „kein Feld für eigene Beispiele“ im Lernpaket, und keine Doku verspricht, dass Liedbeispiele von
// selbst in mebis stehen. Wird die Konstante true, wird dieser Test rot, bis die Doku umgeschrieben ist.
const MEBIS_LIED_ZUSAGE = /Liedbeispiel[^.]*(von selbst|automatisch)[^.]*in mebis|(von selbst|automatisch) in mebis[^.]*Liedbeispiel/i;
const KEIN_FELD_MEBIS = /im mebis-Lernpaket gibt es zurzeit kein Feld für eigene Beispiele/i;
test("Doku zu eigenen Liedbeispielen in mebis folgt LIEDER_IN_MEBIS (README, KONZEPT, ARCHITEKTUR)", async () => {
  const { LIEDER_IN_MEBIS, fuerMebis } = await import("../src/scorm.js");
  const { eigeneAn } = await import("../src/packs/hoeren-lieder.js");
  // was die Sätze beschreiben, am Code: kein Feld im mebis-Modus genau dann, wenn false; lieder nur dann in mebis
  const st = { lieder: { "4-auf": ["Mein Lied"] } };
  assert.equal(eigeneAn(true), LIEDER_IN_MEBIS === true);
  assert.equal("lieder" in fuerMebis(st), LIEDER_IN_MEBIS === true);
  for (const f of ["README.md", "docs/KONZEPT.md"]) {
    const t = doku(f);
    if (LIEDER_IN_MEBIS === true) assert.ok(!KEIN_FELD_MEBIS.test(t), `${f}: „kein Feld“ – LIEDER_IN_MEBIS ist true, Doku anpassen`);
    else assert.match(t, KEIN_FELD_MEBIS, f);
  }
  if (LIEDER_IN_MEBIS !== true) {
    for (const f of ["README.md", "docs/KONZEPT.md", "docs/ARCHITEKTUR.md"]) {
      const m = doku(f).match(MEBIS_LIED_ZUSAGE);
      assert.equal(m, null, `${f}: ${m ? m.input.slice(Math.max(0, m.index - 80), m.index + 80) : ""}`);
    }
    // README und KONZEPT sagen ausdrücklich, dass das Lernpaket keine eigenen Liedbeispiele nach mebis schreibt
    for (const f of ["README.md", "docs/KONZEPT.md"]) assert.match(doku(f), /Lernpaket schreibt keine eigenen Liedbeispiele nach mebis/, f);
  }
  // Gegenproben des Musters
  assert.ok(MEBIS_LIED_ZUSAGE.test("Eigene Liedbeispiele stehen als mebis-Lernpaket von selbst in mebis."));
  assert.ok(MEBIS_LIED_ZUSAGE.test("die Liedbeispiele, die im mebis-Lernpaket automatisch in mebis stehen"));
  assert.ok(!MEBIS_LIED_ZUSAGE.test("mebis speichert dann den Fortschritt im Kurs. Liedbeispiele gibt es dort nicht."));
});

// README und Lehrkraft-Satz T20 (PLAN Welle „Liedanfänge“, Abschnitt 10, an die vorsichtige Variante angepasst)
test("README: Satz für Lehrkräfte zu den Liedanfängen (T20) und THIRD_PARTY.md mit dem Satz zu den Quellen", () => {
  const readme = doku("README.md");
  assert.match(readme, /Eigene Liedbeispiele der Schülerinnen und Schüler stehen im Fortschritt – auf dem Gerät und in der Sicherungsdatei\./);
  // geändert (Welle Liedanfänge, AP 5, Nacharbeit nach der Prüfung Fable, C5): „gemeinfreie Melodien“ abgeschwächt –
  // die Gemeinfreiheit stammt aus der Recherche-Liste und ist nicht rechtlich geprüft (zwei Fälle offen für Sandra)
  const Q = "nach den in `docs/LIEDANFAENGE.md` genannten Quellen gemeinfrei (nicht rechtlich geprüft)";
  assert.ok(doku("THIRD_PARTY.md").includes(`Liedanfänge: Melodien, die ${Q} sind; Töne aus den in \`docs/LIEDANFAENGE.md\` genannten Quellen abgelesen, kein Notensatz übernommen.`));
  for (const f of ["README.md", "docs/KONZEPT.md", "THIRD_PARTY.md"]) {
    assert.ok(doku(f).includes(Q), f);
    // „gemeinfrei“ nur mit dieser Einschränkung
    assert.equal(doku(f).split(/gemeinfrei/).length - 1, doku(f).split(Q).length - 1, `${f}: „gemeinfrei“ ohne „nach den … Quellen … (nicht rechtlich geprüft)“`);
  }
});

// Lehre vom 25.12.2026 als Test (LESSONS, Zähler 2; PLAN Welle „Liedanfänge“, Abschnitt 11, AP 5; Planprüfung C6):
// CLAUDE.md, Abschnitt „Stand“, nennt die Cache-Nummer aus sw.js und jeden Kurznamen aus PACKS (p.short ?? p.title).
test("CLAUDE.md „Stand“ nennt CACHE aus sw.js und jeden Kurznamen aus PACKS", async () => {
  const { PACKS } = await import("../src/packs/index.js");
  const roh = readFileSync(join(ROOT, "CLAUDE.md"), "utf8");
  const i = roh.indexOf("\n## Stand\n");
  assert.ok(i >= 0, "Abschnitt „Stand“ fehlt");
  const j = roh.indexOf("\n## ", i + 1);
  const stand = roh.slice(i, j < 0 ? undefined : j);
  const cache = readFileSync(join(ROOT, "sw.js"), "utf8").match(/^const CACHE = "(notenheld-v[\d.]+-\d+)";$/m)[1];
  assert.ok(stand.includes(cache), `„Stand“ ohne ${cache}`);
  const kurz = PACKS.map((p) => p.short ?? p.title);
  assert.equal(kurz.length, PACKS.length);
  assert.ok(kurz.length >= 9, String(kurz.length));
  for (const k of kurz) assert.ok(stand.includes(k), `„Stand“ ohne Kurzname „${k}“`);
  // nur der Abschnitt zählt, nicht die ganze Datei
  assert.ok(!stand.includes("## Regeln"));
});

/* ---------- Nacharbeit nach der Prüfung Fable AP 5 (C1, C2, C4) ---------- */

// Sätze einer Doku: Absätze zusammengefügt (ARCHITEKTUR bricht bei 120 Zeichen um), Listenzeichen weg, an Satzenden geteilt
const saetze = (f) => readFileSync(join(ROOT, f), "utf8").replace(/\n(?![-*#|`\n]|\d+\. )/g, " ").split("\n")
  .map((l) => l.replace(/[ \t]+/g, " ").trim().replace(/^[-*]\s+|^\d+\.\s+/, "")).filter(Boolean).flatMap((l) => l.split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ„`*(])/));
const NACH_LOAD = "Liedbeispiele aus einer Sicherung, die im Lernpaket geladen wird, zeigt das Lernpaket nicht und speichert sie nicht in mebis; sie bleiben in der Datei.";
// C2: jeder Satz, der Liedbeispiele und mebis zusammen nennt, steht in dieser Liste (alle verneinen oder beschreiben die
// Technik) – solange LIEDER_IN_MEBIS false ist. Ein neuer Satz muss hier eingetragen und dabei geprüft werden.
const MEBIS_LIED_SAETZE = {
  "README.md": [
    "Im mebis-Lernpaket gibt es zurzeit kein Feld für eigene Beispiele, und das Lernpaket schreibt keine eigenen Liedbeispiele nach mebis.",
    NACH_LOAD,
    (t) => t.startsWith("Der Code ist in ES-Module aufgeteilt: `src/music.js`") && t.includes("`src/lieder.js` (Liedanfänge und eigene Liedbeispiele, seit Welle „Liedanfänge“)"),
  ],
  "docs/KONZEPT.md": [
    "Eigene Liedbeispiele gibt es im Lernpaket zurzeit nicht: Die Tafel bietet dort kein Feld an, und das Lernpaket schreibt keine eigenen Liedbeispiele nach mebis.",
    NACH_LOAD,
  ],
  "docs/ARCHITEKTUR.md": [
    (t) => t.startsWith("**Format**: `cmi.suspend_data` ist das Sicherungsformat aus Welle 15 D") && t.includes("eigene Liedbeispiele stünden damit im mebis-Modus") && t.includes("`LIEDER_IN_MEBIS` = false**: `fuerMebis(stand, liederInMebis)` nimmt `lieder` aus"),
  ],
  "THIRD_PARTY.md": [],
  "docs/LIEDANFAENGE.md": [],
};
test("C2: jeder Satz der Doku mit „Liedbeispiel“ und „mebis“ steht in der Liste der verneinenden Sätze (LIEDER_IN_MEBIS false)", async () => {
  const { LIEDER_IN_MEBIS } = await import("../src/scorm.js");
  if (LIEDER_IN_MEBIS === true) return; // dann gilt der Test „Doku … folgt LIEDER_IN_MEBIS“ (rot, bis die Doku umgeschrieben ist)
  for (const [f, erlaubt] of Object.entries(MEBIS_LIED_SAETZE)) {
    const gefunden = saetze(f).filter((t) => /liedbeispiel/i.test(t) && /mebis/i.test(t));
    for (const t of gefunden) assert.ok(erlaubt.some((e) => (typeof e === "string" ? e === t : e(t))), `${f}: Satz nicht in der Liste: ${t.slice(0, 200)}`);
    // jeder Eintrag der Liste kommt auch vor (sonst ist die Liste veraltet)
    for (const e of erlaubt) assert.ok(gefunden.some((t) => (typeof e === "string" ? e === t : e(t))), `${f}: Eintrag fehlt in der Doku: ${typeof e === "string" ? e : e.toString().slice(0, 80)}`);
  }
  // Gegenprobe des Teilers: zwei Sätze, ein Listenpunkt
  assert.deepEqual(saetze("README.md").filter((t) => t === NACH_LOAD).length, 1);
});

// C4: der Satz NACH_LOAD am Code – eine im Lernpaket geladene Sicherung mit lieder: das Lernpaket zeigt die Beispiele
// nicht (Tafel und Block ohne eigene Beispiele), schreibt sie nicht nach mebis (kodiere), nach einem Neustart (liesWert)
// fehlen sie; die Datei selbst trägt sie weiter (backupText)
test("C4: Liedbeispiele aus einer im Lernpaket geladenen Sicherung – nicht gezeigt, nicht in mebis, nach Neustart weg, in der Datei", async () => {
  const { LIEDER_IN_MEBIS, kodiere, liesWert } = await import("../src/scorm.js");
  const { backupText, readBackup, mergeImport } = await import("../src/sicherung.js");
  const { fresh } = await import("../src/store.js");
  const { fuegeHinzu } = await import("../src/lieder.js");
  const { tafelHtml, liedBlock, eigeneAn } = await import("../src/packs/hoeren-lieder.js");
  const { boxIds } = await import("../src/repeat.js");
  const { PACKS } = await import("../src/packs/index.js");
  if (LIEDER_IN_MEBIS === true) return;
  const TEXT = "Mein Merklied aus der Datei";
  const quelle = fresh();
  for (const p of ["2-auf", "4-auf", "5-auf", "7-auf"]) assert.ok(fuegeHinzu(quelle, p, TEXT).ok);
  const datei = backupText(quelle);
  const r = readBackup(datei, boxIds(PACKS));
  assert.ok(r.ok);
  // im Lernpaket geladen (Sicherung laden = mergeImport), Stand im Speicher der Seite trägt lieder
  const geladen = mergeImport(fresh(), r.stand);
  assert.ok(geladen.lieder && geladen.lieder["4-auf"].includes(TEXT));
  // nicht gezeigt: Tafel und Block im mebis-Modus (eigeneAn(true) false)
  assert.equal(eigeneAn(true), false);
  assert.ok(!tafelHtml(geladen, { eigene: eigeneAn(true) }).includes(TEXT));
  for (const no of [5, 7]) assert.ok(!liedBlock(no, undefined, geladen, eigeneAn(true)).includes(TEXT), String(no));
  // nicht in mebis geschrieben (ungepackt und gepackt), nach dem Neustart nicht da
  for (const Komp of [undefined, globalThis.CompressionStream]) {
    const wert = await kodiere(geladen, new Date(), Komp);
    assert.ok(typeof wert === "string" && !wert.includes(TEXT));
    const neu = await liesWert(wert, boxIds(PACKS));
    assert.equal(neu.status, "ok");
    assert.ok(!("lieder" in neu.stand));
  }
  // die Datei bleibt, wie sie ist
  assert.ok(datei.includes(TEXT));
});

// C1: Ein Satz in CLAUDE.md „Stand“, der den Cache aus sw.js nennt, sagt „Live:“ bzw. „live seit“ nur, wenn HEAD in
// origin/main enthalten ist (git merge-base --is-ancestor). Ohne git oder ohne origin/main wird dieser Teil übergangen.
test("C1: CLAUDE.md „Stand“ – die Zeile mit CACHE aus sw.js sagt „Live:“/„live seit“ nur, wenn HEAD in origin/main liegt", async () => {
  const { execFileSync } = await import("node:child_process");
  const roh = readFileSync(join(ROOT, "CLAUDE.md"), "utf8");
  const i = roh.indexOf("\n## Stand\n"), j = roh.indexOf("\n## ", i + 1);
  const cache = readFileSync(join(ROOT, "sw.js"), "utf8").match(/^const CACHE = "(notenheld-v[\d.]+-\d+)";$/m)[1];
  const zeilen = roh.slice(i, j).split("\n").filter((l) => l.includes(cache));
  assert.ok(zeilen.length >= 1);
  const live = zeilen.filter((l) => /^- Live:/.test(l) || /live seit/i.test(l));
  if (!live.length) return;
  let drin;
  try {
    execFileSync("git", ["rev-parse", "--verify", "origin/main"], { cwd: ROOT, stdio: "ignore" });
  } catch { return; } // ohne git oder ohne origin/main: nicht prüfbar
  try { execFileSync("git", ["merge-base", "--is-ancestor", "HEAD", "origin/main"], { cwd: ROOT, stdio: "ignore" }); drin = true; } catch { drin = false; }
  assert.ok(drin, `„Stand“ nennt ${cache} als live, HEAD liegt aber nicht in origin/main: ${live[0].slice(0, 120)}`);
});
