// Paketbauer für mebis (Welle 15 F, AP 1, src/mebis-paket.js): Dateiliste = PRECACHE aus sw.js ohne "./", feste
// Kennungen im Manifest, index.html mit Marke und Jahrgang (Rundweg über parseLink, auch mit „&“), ohne Manifest-Link,
// Dateinamen, ganzes Paket aus einem Ersatz-fetch über die echten Dateien (python3 -m zipfile -t).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  PAKET_DATEIEN, KENNUNGEN, PAKET_TITEL, manifestXml, klasseWert, paketName, paketIndexHtml, baueMebisPaket, attr, imPaket,
} from "../src/mebis-paket.js";
import { parseLink, dranFor, JAHRGAENGE } from "../src/klasse.js";
import { PACKS } from "../src/packs/index.js";

const ROOT = new URL("../", import.meta.url);
const sw = readFileSync(new URL("sw.js", ROOT), "utf8");
const block = sw.slice(sw.indexOf("const PRECACHE = ["), sw.indexOf("];", sw.indexOf("const PRECACHE = [")));
const PRECACHE = [...block.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
const INDEX = readFileSync(new URL("index.html", ROOT), "utf8");

// data-klasse aus dem <html>-Tag lesen und wie ein Browser entschlüsseln (getAttribute)
const unattr = (t) => t.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const htmlTag = (html) => html.match(/<html\b[^>]*>/g);
const datenKlasse = (html) => unattr(htmlTag(html)[0].match(/ data-klasse="([^"]*)"/)[1]);

// Ersatz-fetch über die Dateien des Arbeitsbaums
const holeAusRepo = (log = []) => async (url) => {
  log.push(url);
  assert.ok(url.startsWith("./"), url);
  const buf = readFileSync(new URL(url.slice(2), ROOT));
  return { ok: true, text: async () => buf.toString("utf8"), arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) };
};

test("Dateiliste = PRECACHE aus sw.js ohne \"./\" (gleiche Reihenfolge), ohne sw.js, mit den neuen Modulen", () => {
  assert.deepEqual([...PAKET_DATEIEN], PRECACHE.filter((p) => p !== "./"));
  assert.ok(!PAKET_DATEIEN.includes("./"));
  assert.ok(!PAKET_DATEIEN.includes("./sw.js"));
  for (const f of ["./src/zip.js", "./src/scorm.js", "./src/mebis-paket.js", "./index.html"]) assert.ok(PAKET_DATEIEN.includes(f), f);
  assert.equal(imPaket("./src/app.js"), "src/app.js");
});

test("Manifest: SCORM 2004 4th Edition, feste Kennungen, ein SCO mit index.html, jede Datei des Pakets", () => {
  const x = manifestXml();
  assert.deepEqual({ ...KENNUNGEN }, { manifest: "notenheld", organisation: "notenheld-org", item: "notenheld-item", ressource: "notenheld-res" });
  assert.match(x, /^<\?xml version="1\.0" encoding="UTF-8"\?>\n<manifest identifier="notenheld" version="1"/);
  assert.match(x, /<schema>ADL SCORM<\/schema>/);
  assert.match(x, /<schemaversion>2004 4th Edition<\/schemaversion>/);
  assert.match(x, /xmlns="http:\/\/www\.imsglobal\.org\/xsd\/imscp_v1p1"/);
  assert.match(x, /xmlns:adlcp="http:\/\/www\.adlnet\.org\/xsd\/adlcp_v1p3"/);
  assert.match(x, /<organizations default="notenheld-org">/);
  assert.match(x, /<organization identifier="notenheld-org">/);
  assert.match(x, /<item identifier="notenheld-item" identifierref="notenheld-res">/);
  assert.match(x, /<resource identifier="notenheld-res" type="webcontent" adlcp:scormType="sco" href="index\.html">/);
  assert.equal((x.match(/identifier="/g) || []).length, 4, "genau vier Kennungen");
  assert.equal((x.match(/<item /g) || []).length, 1);
  assert.equal((x.match(/<resource /g) || []).length, 1);
  assert.equal(PAKET_TITEL, "Notenheld");
  assert.equal((x.match(/<title>Notenheld<\/title>/g) || []).length, 2);
  const files = [...x.matchAll(/<file href="([^"]+)"\/>/g)].map((m) => m[1]);
  assert.deepEqual(files, PAKET_DATEIEN.map(imPaket));
  // wohlgeformt (Python liest es)
  const r = spawnSync("python3", ["-c", "import sys, xml.dom.minidom as m; d = m.parseString(sys.stdin.read()); print(d.documentElement.getAttribute('identifier'))"], { input: x, encoding: "utf8" });
  if (!r.error) assert.equal(r.stdout.trim(), "notenheld", r.stderr);
});

test("index.html des Pakets: genau ein <html lang=\"de\"> mit Marke und Jahrgang, ohne Manifest-Link, sonst unverändert", () => {
  assert.equal(INDEX.split('<html lang="de">').length, 2, "Vorlage: genau ein <html lang=\"de\">");
  const wert = "klasse=7&zweig=mug";
  const html = paketIndexHtml(INDEX, wert);
  assert.equal(htmlTag(html).length, 1);
  assert.equal(htmlTag(html)[0], '<html lang="de" data-modus="mebis" data-klasse="klasse=7&amp;zweig=mug">');
  assert.equal((html.match(/<html lang="de"/g) || []).length, 1);
  assert.ok(!html.includes('rel="manifest"'), "ohne Manifest-Link");
  assert.ok(!html.includes("manifest.webmanifest"));
  // alles andere bleibt: nur die Zeile mit dem Manifest-Link fällt weg, das <html>-Tag bekommt die Marke
  const zurueck = html.replace(htmlTag(html)[0], '<html lang="de">');
  const ohneManifest = INDEX.split("\n").filter((z) => !z.includes('rel="manifest"')).join("\n");
  assert.equal(zurueck, ohneManifest);
  assert.ok(html.includes('<script type="module" src="./src/app.js"></script>'));
  // ohne Einstellung: data-klasse=""
  assert.match(paketIndexHtml(INDEX), /<html lang="de" data-modus="mebis" data-klasse="">/);
  // geänderte Vorlage → Error statt eines falschen Pakets
  assert.throws(() => paketIndexHtml(INDEX.replace('<html lang="de">', "<html>")), /html/);
  assert.throws(() => paketIndexHtml(INDEX + '<html lang="de">'), /html/);
  assert.throws(() => paketIndexHtml(INDEX.replace(/<link rel="manifest"[^>]*>/, "")), /Manifest/);
});

test("data-klasse: Attribut-escaped, Rundweg über parseLink für jeden Jahrgang, Zweig, eigene Auswahl und vz (mit &)", () => {
  assert.equal(attr('a&b"c<d>e'), "a&amp;b&quot;c&lt;d&gt;e");
  const einstellungen = [];
  for (const j of JAHRGAENGE) {
    einstellungen.push({ jahrgang: j, zweig: null, dran: dranFor(j) });
    einstellungen.push({ jahrgang: j, zweig: "mug", dran: dranFor(j, "mug") });
  }
  einstellungen.push({ jahrgang: 6, zweig: null, dran: { ...dranFor(6), noten: 15, intervalle: 0 } });
  einstellungen.push({ jahrgang: 7, zweig: "mug", dran: { ...dranFor(7, "mug"), dreiklang: 3 }, vz: 6 });
  einstellungen.push({ jahrgang: 9, zweig: null, dran: dranFor(9), vz: 2 });
  let mitUnd = 0;
  for (const k of einstellungen) {
    const wert = klasseWert(k, PACKS);
    assert.ok(wert.startsWith("klasse="), wert);
    if (wert.includes("&")) mitUnd++;
    const html = paketIndexHtml(INDEX, wert);
    assert.ok(!/data-klasse="[^"]*&(?!amp;)/.test(html), "& escaped");
    const gelesen = datenKlasse(html);
    assert.equal(gelesen, wert);
    assert.deepEqual(parseLink(gelesen, PACKS), parseLink(`#${wert}`, PACKS));
    const erwartet = { jahrgang: k.jahrgang, zweig: k.zweig, dran: { ...dranFor(k.jahrgang, k.zweig), ...k.dran } };
    if (k.vz && k.vz !== 4) erwartet.vz = k.vz;
    assert.deepEqual(parseLink(gelesen, PACKS), erwartet, wert);
  }
  assert.ok(mitUnd >= 5, String(mitUnd));
  assert.equal(klasseWert(null, PACKS), "");
});

test("Dateiname: jahrgang-7, jahrgang-7-mug, eigene-auswahl (abweichende Stufen oder Tonarten)", () => {
  assert.equal(paketName({ jahrgang: 7, zweig: null, dran: dranFor(7) }, PACKS), "notenheld-mebis-jahrgang-7.zip");
  assert.equal(paketName({ jahrgang: 7, zweig: "mug", dran: dranFor(7, "mug") }, PACKS), "notenheld-mebis-jahrgang-7-mug.zip");
  assert.equal(paketName({ jahrgang: 12, zweig: null, dran: dranFor(12) }, PACKS), "notenheld-mebis-jahrgang-12.zip");
  assert.equal(paketName({ jahrgang: 7, zweig: null, dran: { ...dranFor(7), noten: 2 } }, PACKS), "notenheld-mebis-eigene-auswahl.zip");
  assert.equal(paketName({ jahrgang: 7, zweig: "mug", dran: { ...dranFor(7, "mug"), hoeren: 0 } }, PACKS), "notenheld-mebis-eigene-auswahl.zip");
  assert.equal(paketName({ jahrgang: 7, zweig: null, dran: dranFor(7), vz: 5 }, PACKS), "notenheld-mebis-eigene-auswahl.zip");
  // vz 4 ist die Voreinstellung
  assert.equal(paketName({ jahrgang: 7, zweig: null, dran: dranFor(7), vz: 4 }, PACKS), "notenheld-mebis-jahrgang-7.zip");
  // Voreinstellung des anderen Zweigs zählt als eigene Auswahl, wenn sie abweicht
  const anders = JAHRGAENGE.find((j) => JSON.stringify(dranFor(j)) !== JSON.stringify(dranFor(j, "mug")));
  assert.equal(paketName({ jahrgang: anders, zweig: null, dran: dranFor(anders, "mug") }, PACKS), "notenheld-mebis-eigene-auswahl.zip");
  assert.equal(paketName(null, PACKS), "notenheld-mebis.zip");
});

test("baueMebisPaket: ganzes Paket aus den Dateien des Repos – python3 -m zipfile -t, Inhalt, index.html, Manifest", async (t) => {
  const log = [];
  const k = { jahrgang: 7, zweig: "mug", dran: dranFor(7, "mug") };
  const { name, bytes } = await baueMebisPaket({ k, packs: PACKS, holen: holeAusRepo(log), datum: new Date(2026, 11, 10, 12) });
  assert.equal(name, "notenheld-mebis-jahrgang-7-mug.zip");
  assert.deepEqual(log.sort(), PAKET_DATEIEN.map((p) => `./${imPaket(p)}`).sort(), "jede Datei einmal geholt, relativ");
  const dir = mkdtempSync(join(tmpdir(), "notenheld-mebis-"));
  try {
    const datei = join(dir, name);
    writeFileSync(datei, bytes);
    const r = spawnSync("python3", ["-m", "zipfile", "-t", datei], { encoding: "utf8" });
    if (r.error) { t.skip("python3 fehlt"); return; }
    assert.equal(r.status, 0, r.stdout + r.stderr);
    const l = spawnSync("python3", ["-c", `import zipfile, json, sys, hashlib
z = zipfile.ZipFile(sys.argv[1])
print(json.dumps({i.filename: hashlib.sha256(z.read(i)).hexdigest() for i in z.infolist()}))`, datei], { encoding: "utf8" });
    const inhalt = JSON.parse(l.stdout);
    assert.deepEqual(Object.keys(inhalt), ["imsmanifest.xml", ...PAKET_DATEIEN.map(imPaket)]);
    const { createHash } = await import("node:crypto");
    const sha = (b) => createHash("sha256").update(b).digest("hex");
    for (const p of PAKET_DATEIEN) {
      if (p === "./index.html") continue;
      assert.equal(inhalt[imPaket(p)], sha(readFileSync(new URL(imPaket(p), ROOT))), p);
    }
    assert.equal(inhalt["imsmanifest.xml"], sha(manifestXml()));
    assert.equal(inhalt["index.html"], sha(paketIndexHtml(INDEX, klasseWert(k, PACKS))));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("baueMebisPaket: eine Datei fehlt oder fetch scheitert → Error (kein halbes Paket)", async () => {
  const fehlt = async (url) => (url.endsWith("qr.js") ? { ok: false, status: 404 } : holeAusRepo()(url));
  await assert.rejects(baueMebisPaket({ packs: PACKS, holen: fehlt }), /qr\.js/);
  await assert.rejects(baueMebisPaket({ packs: PACKS, holen: async () => { throw new TypeError("Failed to fetch"); } }), /fetch/);
  await assert.rejects(baueMebisPaket({ packs: PACKS, holen: null }), /fetch/);
  // ohne Einstellung: data-klasse leer, Name notenheld-mebis.zip
  const { name } = await baueMebisPaket({ packs: PACKS, holen: holeAusRepo() });
  assert.equal(name, "notenheld-mebis.zip");
});

/* ---------- Welle 15 E, Z8: das Lernpaket trägt den Vorschlag (PLAN Welle 15 E, Abschnitt 3.4) ---------- */

import { buildLink } from "../src/klasse.js";

test("Welle 15 E, Z8: klasseWert mit Vorschlag – Rundlauf über data-klasse und parseLink; Paketname eigene-auswahl", () => {
  const faelle = [
    { jahrgang: 7, zweig: null, dran: dranFor(7), stoff: ["intervall-2", "intervall-4", "dreiklang-2", "dreiklang-4", "dreiklang-6", "dreiklang-8"] },
    { jahrgang: 6, zweig: "mug", dran: { ...dranFor(6, "mug"), noten: 3 }, vz: 6, stoff: ["noten-3", "hoeren-10"] },
    { jahrgang: 13, zweig: null, dran: dranFor(13), stoff: PACKS.flatMap((p) => p.levels.filter((l) => !(Array.isArray(l.helps) && l.helps.length)).map((l) => l.id)) },
  ];
  // geändert (Welle Kadenz, AP 6): 37 → 41 Stufen ohne Hilfen (dazu Kadenz 2, 4, 6, 8)
  // geändert (Welle Hören 2, AP 5a): 41 → 45 (dazu Hören 2, Stufen 2, 4, 6, 8)
  assert.equal(faelle[2].stoff.length, 45);
  for (const k of faelle) {
    const wert = klasseWert(k, PACKS);
    assert.ok(/&stoff=[a-z]+:[0-9a-f]+(,[a-z]+:[0-9a-f]+)*$/.test(wert), wert);
    assert.equal(`#${wert}`, buildLink("", k, PACKS));
    const html = paketIndexHtml(INDEX, wert);
    assert.ok(!/data-klasse="[^"]*&(?!amp;)/.test(html), "& escaped");
    const gelesen = datenKlasse(html);
    assert.equal(gelesen, wert);
    assert.deepEqual(parseLink(gelesen, PACKS), k, wert);
    // so gewollt (PLAN 3.4): ein Paket mit Vorschlag heißt „eigene-auswahl“
    assert.equal(paketName(k, PACKS), "notenheld-mebis-eigene-auswahl.zip");
    // ohne Vorschlag wie bisher
    const { stoff, ...ohne } = k;
    assert.equal(klasseWert({ ...k, stoff: [] }, PACKS), klasseWert(ohne, PACKS));
    assert.ok(wert.startsWith(klasseWert(ohne, PACKS) + "&stoff="), wert);
  }
  assert.equal(paketName({ jahrgang: 7, zweig: null, dran: dranFor(7), stoff: [] }, PACKS), "notenheld-mebis-jahrgang-7.zip");
  // ungültiger Vorschlag: der Paketbauer wirft (kein Paket mit kaputter Einstellung)
  assert.throws(() => klasseWert({ jahrgang: 7, zweig: null, dran: dranFor(7), stoff: ["noten-1"] }, PACKS), /Ungültiger Vorschlag/);
});
