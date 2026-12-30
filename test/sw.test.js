// Prüft die Precache-Liste in sw.js: jede App-Datei muss darin stehen, sonst fehlt sie offline.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const sw = readFileSync(join(ROOT, "sw.js"), "utf8");

// Einträge zwischen "const PRECACHE = [" und "];" lesen
const block = sw.slice(sw.indexOf("const PRECACHE = ["), sw.indexOf("];", sw.indexOf("const PRECACHE = [")));
const list = [...block.matchAll(/"([^"]+)"/g)].map((m) => m[1]);

function walk(dir) {
  return readdirSync(join(ROOT, dir)).flatMap((name) => {
    const rel = `${dir}/${name}`;
    if (name.startsWith(".")) return [];
    return statSync(join(ROOT, rel)).isDirectory() ? walk(rel) : [rel];
  });
}

test("sw.js hat eine versionierte Cache-Konstante", () => {
  assert.match(sw, /^const CACHE = "notenheld-v\d+\.\d+\.\d+-\d+";$/m);
});

test("Cache-Version passt zur Version in package.json", () => {
  // Erinnerung beim Release: wer package.json hochzählt, muss auch CACHE erhöhen
  const { version } = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
  assert.match(sw, new RegExp(`^const CACHE = "notenheld-v${version.replace(/\./g, "\\.")}-\\d+";$`, "m"));
});

test("jede lokale Datei aus index.html und dem Manifest steht in der Liste", () => {
  const html = readFileSync(join(ROOT, "index.html"), "utf8");
  const m = JSON.parse(readFileSync(join(ROOT, "manifest.webmanifest"), "utf8"));
  const refs = [...html.matchAll(/\s(?:href|src)="([^"#:]+)"/g)].map((x) => x[1]).filter((u) => u !== "./sw.js");
  refs.push(...m.icons.map((i) => i.src));
  assert.ok(refs.length > 5);
  for (const r of refs) assert.ok(list.includes(r.startsWith("./") ? r : `./${r}`), `fehlt in sw.js: ${r}`);
});

test("Precache-Liste ist nicht leer und ohne Doppelte", () => {
  assert.ok(list.length > 10);
  assert.equal(new Set(list).size, list.length);
});

test("alle Pfade sind relativ (./), nie mit / am Anfang", () => {
  for (const p of list) assert.ok(p.startsWith("./"), p);
});

test("Shell, Manifest und Startseite stehen in der Liste", () => {
  for (const p of ["./", "./index.html", "./manifest.webmanifest"]) assert.ok(list.includes(p), p);
});

test("jede Datei unter src/, css/, fonts/ und icons/ steht in der Liste", () => {
  for (const dir of ["src", "css", "fonts", "icons"]) {
    for (const f of walk(dir)) assert.ok(list.includes(`./${f}`), `fehlt in sw.js: ./${f}`);
  }
});

test("jeder Eintrag der Liste gibt es als Datei", () => {
  for (const p of list) {
    if (p === "./") continue;
    assert.ok(existsSync(join(ROOT, p.slice(2))), `Datei fehlt: ${p}`);
  }
});

test("Manifest: Pflichtfelder, relative Pfade, Icons vorhanden", () => {
  const m = JSON.parse(readFileSync(join(ROOT, "manifest.webmanifest"), "utf8"));
  assert.equal(m.name, "Notenheld");
  assert.equal(m.short_name, "Notenheld");
  assert.equal(m.lang, "de");
  assert.equal(m.display, "standalone");
  assert.equal(m.start_url, "./");
  assert.equal(m.scope, "./");
  for (const i of m.icons) assert.ok(existsSync(join(ROOT, i.src.slice(2))), i.src);
  assert.ok(m.icons.some((i) => i.sizes === "192x192"));
  assert.ok(m.icons.some((i) => i.sizes === "512x512" && i.purpose === "maskable"));
  assert.ok(m.icons.some((i) => i.sizes === "512x512" && i.purpose === "any"));
});

// Breite und Höhe aus dem IHDR-Block einer PNG-Datei
function pngSize(rel) {
  const b = readFileSync(join(ROOT, rel));
  assert.equal(b.toString("latin1", 1, 4), "PNG", `${rel} ist keine PNG-Datei`);
  return `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`;
}

test("Icons: PNG-Größen stimmen mit Manifest und Dateinamen überein", () => {
  const m = JSON.parse(readFileSync(join(ROOT, "manifest.webmanifest"), "utf8"));
  for (const i of m.icons) {
    assert.equal(i.type, "image/png", i.src);
    assert.equal(pngSize(i.src.slice(2)), i.sizes, i.src);
  }
  assert.equal(pngSize("icons/apple-touch-icon.png"), "180x180");
  assert.equal(pngSize("icons/favicon-32.png"), "32x32");
  assert.equal(pngSize("icons/favicon-48.png"), "48x48");
});

test("Manifest-Farben entsprechen den Tokens --accent und --bg (hell)", () => {
  const m = JSON.parse(readFileSync(join(ROOT, "manifest.webmanifest"), "utf8"));
  const css = readFileSync(join(ROOT, "css/style.css"), "utf8");
  const root = css.slice(css.indexOf(":root {"));
  const tok = (n) => root.match(new RegExp(`--${n}:\\s*(#[0-9a-fA-F]{3,8})`))[1].toLowerCase();
  assert.equal(m.theme_color.toLowerCase(), tok("accent"));
  assert.equal(m.background_color.toLowerCase(), tok("bg"));
});

test("Cache-Version seit Welle 9 (Notenwerte gehirngerecht) mindestens -12", () => {
  // neue Lerntafeln und Hilfen im Paket „Notenwerte“: installierte Geräte müssen die neuen Dateien laden
  const n = +sw.match(/^const CACHE = "notenheld-v[\d.]+-(\d+)";$/m)[1];
  assert.ok(n >= 12, String(n));
});

test("Cache-Version seit Welle 10 (Korrekturen, Merksprüche) mindestens -13", () => {
  // neues Modul src/sprueche.js und geänderte Dateien in fast allen Paketen: Geräte müssen neu laden
  const n = +sw.match(/^const CACHE = "notenheld-v[\d.]+-(\d+)";$/m)[1];
  assert.ok(n >= 13, String(n));
});

test("Cache-Version seit Welle 11 (Wiederholen, Jahrgang) mindestens -14", () => {
  // neue Module src/repeat.js, src/klasse.js, src/qr.js und die Ansicht src/views/lehrkraft.js, geänderte Dateien in
  // fast allen Paketen und Ansichten: installierte Geräte müssen neu laden
  const n = +sw.match(/^const CACHE = "notenheld-v[\d.]+-(\d+)";$/m)[1];
  assert.ok(n >= 14, String(n));
});

test("Liste deckt genau den Dateibaum der App ab (nichts fehlt, nichts zu viel)", () => {
  // aus dem Dateibaum: alles unter src/, css/, fonts/, icons/ und die Dateien der Shell
  const tree = ["src", "css", "fonts", "icons"].flatMap(walk).map((f) => `./${f}`);
  const expected = new Set(["./", "./index.html", "./manifest.webmanifest", ...tree]);
  assert.deepEqual([...new Set(list)].sort(), [...expected].sort());
  assert.ok(list.includes("./src/sprueche.js"));
  // Welle 11: Module der Wiederholung und des Jahrgangs, Seite „Für Lehrkräfte“ (QR-Code auch offline)
  for (const f of ["./src/repeat.js", "./src/klasse.js", "./src/qr.js", "./src/views/lehrkraft.js"]) assert.ok(list.includes(f), f);
});

test("Cache-Version seit Welle 13 (Dreiklänge Schritt für Schritt) mindestens -16", () => {
  // neues Paket „Dreiklänge“ in vier Dateien und neues Modul src/chord.js, src/packs/akkorde.js entfällt: installierte
  // Geräte müssen neu laden
  const n = +sw.match(/^const CACHE = "notenheld-v[\d.]+-(\d+)";$/m)[1];
  assert.ok(n >= 16, String(n));
  for (const f of ["./src/chord.js", "./src/packs/dreiklang.js", "./src/packs/dreiklang-kern.js", "./src/packs/dreiklang-hilfen.js",
    "./src/packs/dreiklang-demo.js"]) assert.ok(list.includes(f), f);
  assert.ok(!list.includes("./src/packs/akkorde.js"), "akkorde.js entfällt");
});

test("Cache-Version seit Welle 14 (Hören) mindestens -17", () => {
  // neues Paket „Hören“ in vier Dateien, Hör-Baukasten in audio.js, engine.js und demo.js: installierte Geräte müssen
  // neu laden
  const n = +sw.match(/^const CACHE = "notenheld-v[\d.]+-(\d+)";$/m)[1];
  assert.ok(n >= 17, String(n));
  for (const f of ["./src/packs/hoeren.js", "./src/packs/hoeren-kern.js", "./src/packs/hoeren-hilfen.js", "./src/packs/hoeren-demo.js",
    "./src/audio.js", "./src/demo.js"]) assert.ok(list.includes(f), f);
});

test("Cache-Version seit Welle 15 C (Wiederholen nach Stoff) mindestens -19", () => {
  // Auswahlkarte und Runde „Wiederholen nach Stoff“ in practice.js, Knopf im Paket in home.js, neue Funktionen in
  // repeat.js, neuer CSS-Abschnitt: installierte Geräte müssen neu laden
  const n = +sw.match(/^const CACHE = "notenheld-v[\d.]+-(\d+)";$/m)[1];
  assert.ok(n >= 19, String(n));
});

test("Cache-Version seit Welle 15 D (Sicherungsdatei) mindestens -20", () => {
  // neues Modul src/sicherung.js, Karte „Fortschritt sichern“ in index.html und stats.js, Dialog, CSS-Abschnitt:
  // installierte Geräte müssen neu laden
  const n = +sw.match(/^const CACHE = "notenheld-v[\d.]+-(\d+)";$/m)[1];
  assert.ok(n >= 20, String(n));
  assert.ok(list.includes("./src/sicherung.js"));
});

test("Cache-Version seit Welle 15 D, Folgekorrektur C-N1 bis C-N3, mindestens -21", () => {
  // Obergrenzen und Sättigung der Zähler in store.js, engine.js und sicherung.js, Kommentar in stats.js: installierte
  // Geräte müssen die neuen Dateien laden
  const n = +sw.match(/^const CACHE = "notenheld-v[\d.]+-(\d+)";$/m)[1];
  assert.ok(n >= 21, String(n));
});

test("Cache-Version seit der Korrektur iPhone (Fähnchen, Ton nach dem Hintergrund, Texte) mindestens -22", () => {
  // staff.js, audio.js, engine.js, app.js, noten.js und index.html geändert: installierte Geräte müssen sie neu laden
  const n = +sw.match(/^const CACHE = "notenheld-v[\d.]+-(\d+)";$/m)[1];
  assert.ok(n >= 22, String(n));
});

test("Cache-Version seit Welle 15 F, AP 1 (mebis-Lernpaket: zip.js, scorm.js, mebis-paket.js) mindestens -23", () => {
  // drei neue Module (ZIP-Schreiber, SCORM-Verbindung, Paketbauer) und useStorage in store.js: installierte Geräte
  // müssen die neuen Dateien laden; der Paketbauer holt sie aus dem Cache des Service Workers
  const n = +sw.match(/^const CACHE = "notenheld-v[\d.]+-(\d+)";$/m)[1];
  assert.ok(n >= 23, String(n));
  for (const f of ["./src/zip.js", "./src/scorm.js", "./src/mebis-paket.js"]) assert.ok(list.includes(f), f);
});

test("Cache-Version seit Welle 15 G (Reiter „Sichern“, punktierte Achtel ohne Satz) mindestens -24", () => {
  // neues Modul src/views/sichern.js, index.html (sechster Reiter, Ansicht „Sichern“), stats.js, app.js, style.css und
  // notenwerte.js geändert: installierte Geräte müssen die neuen Dateien laden
  const n = +sw.match(/^const CACHE = "notenheld-v[\d.]+-(\d+)";$/m)[1];
  assert.ok(n >= 24, String(n));
  assert.ok(list.includes("./src/views/sichern.js"));
  assert.ok(list.indexOf("./src/views/sichern.js") === list.indexOf("./src/views/stats.js") + 1, "nach stats.js");
});

test("Cache-Version seit Welle 16 (Paket „Ganz- und Halbtonschritte“) mindestens -25, schritte.js im Cache", () => {
  // neues Modul src/packs/schritte.js; tonleitern.js, intervalle.js, hoeren.js, dreiklang.js, klasse.js, learn.js
  // geändert: installierte Geräte müssen die neuen Dateien laden
  const n = +sw.match(/^const CACHE = "notenheld-v[\d.]+-(\d+)";$/m)[1];
  assert.ok(n >= 25, String(n));
  assert.ok(list.includes("./src/packs/schritte.js"));
  assert.ok(list.indexOf("./src/packs/schritte.js") === list.indexOf("./src/packs/notenwerte.js") + 1, "nach notenwerte.js");
});

test("Cache-Version seit Welle 15 E (Vorschlag der Lehrkraft zum Wiederholen) mindestens -26", () => {
  // klasse.js, store.js, repeat.js, sicherung.js, practice.js, lehrkraft.js, app.js, index.html und style.css geändert
  // (Link-Angabe stoff, Karte „Vorschlag zum Wiederholen“, Knopf #stLk): installierte Geräte müssen neu laden
  const n = +sw.match(/^const CACHE = "notenheld-v[\d.]+-(\d+)";$/m)[1];
  assert.ok(n >= 26, String(n));
});

test("Cache-Version seit Welle 15 H (CSS „Für Lehrkräfte“ in WebKit, Knopfzeile im Dialog) mindestens -27", () => {
  // nur css/style.css geändert (Cache zuerst: ohne neue Version behielten installierte Geräte das alte CSS)
  const n = +sw.match(/^const CACHE = "notenheld-v[\d.]+-(\d+)";$/m)[1];
  assert.ok(n >= 27, String(n));
  assert.ok(list.includes("./css/style.css"));
});

test("Cache-Version seit Welle Kadenz (Paket „Kadenz und Akkordsymbole“) mindestens -28, die vier Module im Cache", () => {
  // neue Module src/packs/kadenz.js, kadenz-kern.js, kadenz-hilfen.js, kadenz-demo.js; engine.js, chord.js, klasse.js,
  // store.js, learn.js, mebis-paket.js, packs/index.js, dreiklang.js, dreiklang-hilfen.js, noten-demo.js, index.html und
  // style.css geändert (git diff e933afe): installierte Geräte müssen die neuen Dateien laden
  const n = +sw.match(/^const CACHE = "notenheld-v[\d.]+-(\d+)";$/m)[1];
  assert.ok(n >= 28, String(n));
  const kd = ["./src/packs/kadenz.js", "./src/packs/kadenz-kern.js", "./src/packs/kadenz-hilfen.js", "./src/packs/kadenz-demo.js"];
  for (const f of kd) assert.ok(list.includes(f), f);
  // zwischen „Dreiklänge“ und „Hören“ (Reihenfolge der Pakete), am Stück
  assert.equal(list.indexOf(kd[0]), list.indexOf("./src/packs/dreiklang-demo.js") + 1);
  assert.deepEqual(kd.map((f) => list.indexOf(f) - list.indexOf(kd[0])), [0, 1, 2, 3]);
  assert.equal(list.indexOf("./src/packs/hoeren.js"), list.indexOf(kd[3]) + 1);
});

test("Cache-Version seit Welle „Hören 2“ (Paket „Hören 2“) mindestens -29, die vier Module im Cache", () => {
  // neue Module src/packs/klang-kern.js, klang-hilfen.js, klang-demo.js, klang.js; engine.js, klasse.js, store.js
  // (Kommentar), learn.js, lehrkraft.js (Kommentar), mebis-paket.js, packs/index.js, index.html und style.css geändert
  // (git diff 94c6d11): installierte Geräte müssen die neuen Dateien laden
  const n = +sw.match(/^const CACHE = "notenheld-v[\d.]+-(\d+)";$/m)[1];
  assert.ok(n >= 29, String(n));
  const kl = ["./src/packs/klang-kern.js", "./src/packs/klang-hilfen.js", "./src/packs/klang-demo.js", "./src/packs/klang.js"];
  for (const f of kl) assert.ok(list.includes(f), f);
  // nach „Hören“ (Reihenfolge der Pakete), am Stück
  assert.equal(list.indexOf(kl[0]), list.indexOf("./src/packs/hoeren-demo.js") + 1);
  assert.deepEqual(kl.map((f) => list.indexOf(f) - list.indexOf(kl[0])), [0, 1, 2, 3]);
});

// Prüfung AP 6a (Fable, B1): die Cache-Nummer im README ist positiv gegen sw.js geprüft (LESSONS 19.12.2026)
test("README nennt dieselbe Cache-Version wie sw.js (CACHE)", () => {
  const cache = sw.match(/^const CACHE = "(notenheld-v[\d.]+-\d+)";$/m)[1];
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  const m = readme.match(/`const CACHE = "(notenheld-v[\d.]+-\d+)"`/);
  assert.ok(m, "README ohne Zeile `const CACHE = …`");
  assert.equal(m[1], cache);
});

test("Cache-Version seit Welle „Liedanfänge“ mindestens -30, die zwei Module im Cache", () => {
  // neue Module src/lieder.js und src/packs/hoeren-lieder.js; app.js, store.js, sicherung.js, scorm.js, packs/hoeren.js,
  // views/learn.js, views/stats.js, mebis-paket.js und style.css geändert (git diff 684f0bf): installierte Geräte
  // müssen die neuen Dateien laden (PLAN Welle „Liedanfänge“, Abschnitt 11, AP 5)
  const n = +sw.match(/^const CACHE = "notenheld-v[\d.]+-(\d+)";$/m)[1];
  assert.ok(n >= 30, String(n));
  assert.equal(list.indexOf("./src/lieder.js"), list.indexOf("./src/klasse.js") + 1);
  assert.equal(list.indexOf("./src/packs/hoeren-lieder.js"), list.indexOf("./src/packs/hoeren.js") + 1);
  for (const f of ["./src/lieder.js", "./src/packs/hoeren-lieder.js"]) assert.equal(list.filter((x) => x === f).length, 1, f);
});
