// ZIP-Schreiber (Welle 15 F, AP 1, src/zip.js): CRC-32, lokale Köpfe, zentrales Verzeichnis, Ende-Satz, UTF-8-Namen;
// dazu die Prüfung mit python3 -m zipfile -t (prüft auch die CRC jeder Datei) und Auspacken mit Python.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { crc32, dosZeit, zipStored } from "../src/zip.js";

const enc = (t) => new TextEncoder().encode(t);
const DATUM = new Date(2026, 11, 10, 14, 37, 58); // örtlich 10.12.2026 14:37:58

// ZIP selbst lesen (nur, was zipStored schreibt): Einträge aus dem zentralen Verzeichnis, je mit lokalem Kopf
function lies(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const ende = bytes.length - 22;
  assert.equal(v.getUint32(ende, true), 0x06054b50, "Ende-Satz");
  const anzahl = v.getUint16(ende + 10, true);
  assert.equal(v.getUint16(ende + 8, true), anzahl);
  assert.equal(v.getUint16(ende + 4, true), 0);
  assert.equal(v.getUint16(ende + 6, true), 0);
  assert.equal(v.getUint16(ende + 20, true), 0, "kein Kommentar");
  const groesse = v.getUint32(ende + 12, true), beginn = v.getUint32(ende + 16, true);
  assert.equal(beginn + groesse, ende, "zentrales Verzeichnis endet am Ende-Satz");
  const dec = new TextDecoder("utf-8", { fatal: true });
  const out = [];
  let p = beginn;
  for (let i = 0; i < anzahl; i++) {
    assert.equal(v.getUint32(p, true), 0x02014b50, "zentraler Kopf");
    const z = {
      gemacht: v.getUint16(p + 4, true), braucht: v.getUint16(p + 6, true), flags: v.getUint16(p + 8, true),
      methode: v.getUint16(p + 10, true), zeit: v.getUint16(p + 12, true), tag: v.getUint16(p + 14, true),
      crc: v.getUint32(p + 16, true), gepackt: v.getUint32(p + 20, true), groesse: v.getUint32(p + 24, true),
      nlen: v.getUint16(p + 28, true), xlen: v.getUint16(p + 30, true), klen: v.getUint16(p + 32, true),
      versatz: v.getUint32(p + 42, true),
    };
    z.name = dec.decode(bytes.subarray(p + 46, p + 46 + z.nlen));
    p += 46 + z.nlen + z.xlen + z.klen;
    const l = z.versatz;
    assert.equal(v.getUint32(l, true), 0x04034b50, `lokaler Kopf ${z.name}`);
    const lokal = {
      braucht: v.getUint16(l + 4, true), flags: v.getUint16(l + 6, true), methode: v.getUint16(l + 8, true),
      zeit: v.getUint16(l + 10, true), tag: v.getUint16(l + 12, true), crc: v.getUint32(l + 14, true),
      gepackt: v.getUint32(l + 18, true), groesse: v.getUint32(l + 22, true), nlen: v.getUint16(l + 26, true),
      xlen: v.getUint16(l + 28, true),
    };
    lokal.name = dec.decode(bytes.subarray(l + 30, l + 30 + lokal.nlen));
    z.daten = bytes.subarray(l + 30 + lokal.nlen + lokal.xlen, l + 30 + lokal.nlen + lokal.xlen + lokal.gepackt);
    z.lokal = lokal;
    out.push(z);
  }
  assert.equal(p, ende);
  return out;
}

// python3 -m zipfile -t und danach jede Datei mit Python lesen (Name → Hex der Bytes)
function python(bytes) {
  const dir = mkdtempSync(join(tmpdir(), "notenheld-zip-"));
  try {
    const datei = join(dir, "probe.zip");
    writeFileSync(datei, bytes);
    const t = spawnSync("python3", ["-m", "zipfile", "-t", datei], { encoding: "utf8" });
    if (t.error) return { fehlt: true };
    const l = spawnSync("python3", ["-c", `import zipfile, json, sys
z = zipfile.ZipFile(sys.argv[1])
bad = z.testzip()
print(json.dumps({"bad": bad, "files": {i.filename: z.read(i).hex() for i in z.infolist()},
  "methods": sorted({i.compress_type for i in z.infolist()}), "flags": sorted({i.flag_bits for i in z.infolist()})}))`, datei],
    { encoding: "utf8" });
    return { status: t.status, ausgabe: t.stdout + t.stderr, lesen: l.status === 0 ? JSON.parse(l.stdout) : null, fehler: l.stderr };
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
const hex = (b) => Buffer.from(b).toString("hex");

test("crc32: bekannte Werte", () => {
  assert.equal(crc32(new Uint8Array(0)), 0);
  assert.equal(crc32(enc("123456789")), 0xCBF43926);
  assert.equal(crc32(enc("The quick brown fox jumps over the lazy dog")), 0x414FA339);
  assert.equal(crc32(new Uint8Array([0])), 0xD202EF8D);
  assert.equal(crc32(new Uint8Array(256).map((_, i) => i)), 0x29058C73);
});

test("dosZeit: Zeit und Tag im MS-DOS-Format (örtlich, Sekunden halbiert)", () => {
  const { zeit, tag } = dosZeit(DATUM);
  assert.equal(zeit, (14 << 11) | (37 << 5) | 29);
  assert.equal(tag, ((2026 - 1980) << 9) | (12 << 5) | 10);
  assert.deepEqual(dosZeit(new Date(1975, 0, 1)), { zeit: 0, tag: (1 << 5) | 1 });
  assert.deepEqual(dosZeit(new Date(NaN)), { zeit: 0, tag: (1 << 5) | 1 });
});

test("zipStored: Köpfe, Verzeichnis und Daten stimmen (stored, UTF-8, CRC, Versatz)", () => {
  const dateien = [
    { name: "imsmanifest.xml", daten: "<manifest/>" },
    { name: "src/app.js", daten: enc("export const a = 1;\n") },
    { name: "fonts/Ünïcödé ß.txt", daten: new Uint8Array([0, 255, 1, 254]) },
    { name: "leer.txt", daten: "" },
    { name: "icons/b.png", daten: new Uint8Array([137, 80, 78, 71]).buffer },
  ];
  const bytes = zipStored(dateien, DATUM);
  const eintraege = lies(bytes);
  assert.deepEqual(eintraege.map((e) => e.name), dateien.map((d) => d.name));
  const { zeit, tag } = dosZeit(DATUM);
  eintraege.forEach((e, i) => {
    const roh = typeof dateien[i].daten === "string" ? enc(dateien[i].daten) : new Uint8Array(dateien[i].daten);
    assert.equal(hex(e.daten), hex(roh), e.name);
    assert.equal(e.methode, 0, "stored");
    assert.equal(e.flags, 0x0800, "UTF-8-Bit");
    assert.equal(e.braucht, 20);
    assert.equal(e.gemacht & 0xFF, 20);
    assert.equal(e.crc, crc32(roh), e.name);
    assert.equal(e.gepackt, roh.length);
    assert.equal(e.groesse, roh.length);
    assert.equal(e.zeit, zeit);
    assert.equal(e.tag, tag);
    // lokaler Kopf = zentraler Eintrag
    for (const k of ["braucht", "flags", "methode", "zeit", "tag", "crc", "gepackt", "groesse", "name"]) assert.deepEqual(e.lokal[k], e[k], `${e.name}: ${k}`);
    assert.equal(e.lokal.xlen, 0);
  });
  // die Daten liegen lückenlos hintereinander: erster Kopf bei 0, jeder weitere direkt nach den Daten des vorigen
  assert.equal(eintraege[0].versatz, 0);
  for (let i = 1; i < eintraege.length; i++) {
    const vor = eintraege[i - 1];
    assert.equal(eintraege[i].versatz, vor.versatz + 30 + enc(vor.name).length + vor.gepackt);
  }
});

test("zipStored: python3 -m zipfile -t prüft das Archiv ohne Fehler, Python liest jede Datei gleich", (t) => {
  const dateien = [
    { name: "index.html", daten: '<!doctype html>\n<html lang="de" data-modus="mebis">' },
    { name: "src/views/stats.js", daten: "// ä ö ü ß – „Zitat“\n".repeat(200) },
    { name: "fonts/Groß Ä.woff2", daten: new Uint8Array(70000).map((_, i) => (i * 7919) & 255) },
    { name: "leer.txt", daten: "" },
  ];
  const r = python(zipStored(dateien, DATUM));
  if (r.fehlt) { t.skip("python3 fehlt"); return; }
  assert.equal(r.status, 0, r.ausgabe);
  assert.match(r.ausgabe, /Done testing/);
  assert.ok(r.lesen, r.fehler);
  assert.equal(r.lesen.bad, null);
  assert.deepEqual(r.lesen.methods, [0]);
  assert.deepEqual(r.lesen.flags, [0x0800]);
  assert.deepEqual(Object.keys(r.lesen.files), dateien.map((d) => d.name));
  for (const d of dateien) assert.equal(r.lesen.files[d.name], hex(typeof d.daten === "string" ? enc(d.daten) : d.daten), d.name);
});

test("zipStored: Gegenprobe – eine verfälschte CRC lässt python3 -m zipfile -t scheitern", (t) => {
  const bytes = zipStored([{ name: "a.txt", daten: "hallo" }], DATUM);
  const ok = python(bytes);
  if (ok.fehlt) { t.skip("python3 fehlt"); return; }
  assert.equal(ok.status, 0, ok.ausgabe);
  const kaputt = bytes.slice();
  kaputt[14] ^= 1; // CRC im lokalen Kopf
  kaputt[30 + 5 + 5 + 16] ^= 1; // CRC im zentralen Eintrag (nach Kopf, Name a.txt und Daten "hallo", je 5 Bytes)
  const r = python(kaputt);
  assert.ok(r.status !== 0 || (r.lesen && r.lesen.bad !== null) || !r.lesen, "verfälschte CRC wurde nicht bemerkt");
});

test("zipStored: ungültige und doppelte Namen, fehlende Daten → Error", () => {
  for (const name of ["", "/abs.txt", "a/../b.txt", "./a.txt", "a//b.txt", "ordner/", "a\\b.txt", null, 7]) {
    assert.throws(() => zipStored([{ name, daten: "x" }]), /ZIP/, String(name));
  }
  assert.throws(() => zipStored([{ name: "a.txt", daten: "x" }, { name: "a.txt", daten: "y" }]), /doppelt/);
  assert.throws(() => zipStored([{ name: "a.txt", daten: 5 }]), /keine Daten/);
  assert.throws(() => zipStored("a.txt"), /keine Dateiliste/);
});

test("zipStored: leeres Archiv ist nur der Ende-Satz", () => {
  const bytes = zipStored([], DATUM);
  assert.equal(bytes.length, 22);
  assert.deepEqual(lies(bytes), []);
});
