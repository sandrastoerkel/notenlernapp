// ZIP-Datei schreiben (Welle 15 F, AP 1): nur „stored“ (Methode 0, ohne Kompression), CRC-32, je Datei ein lokaler
// Kopf und ein Eintrag im zentralen Verzeichnis, Dateinamen in UTF-8 (Bit 11 gesetzt). Kein ZIP64: höchstens 65.535
// Dateien und 4 GiB (das Lernpaket hat gut 60 Dateien und unter 2 MB). Rein: rechnet nur mit den übergebenen Bytes.
// Gebraucht vom Paketbauer src/mebis-paket.js; geprüft in test/zip.test.js (auch mit python3 -m zipfile -t).

// CRC-32 (Polynom 0xEDB88320, wie ZIP und PNG), Tabelle einmal beim Laden
const CRC_TABELLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let r = n;
    for (let k = 0; k < 8; k++) r = r & 1 ? 0xEDB88320 ^ (r >>> 1) : r >>> 1;
    t[n] = r >>> 0;
  }
  return t;
})();

export function crc32(bytes) {
  let r = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) r = CRC_TABELLE[(r ^ bytes[i]) & 0xFF] ^ (r >>> 8);
  return (r ^ 0xFFFFFFFF) >>> 0;
}

// Zeit und Datum im MS-DOS-Format (örtliche Zeit, auf 2 Sekunden gerundet; vor 1980 gilt 1980-01-01 00:00)
export function dosZeit(datum) {
  const d = datum instanceof Date && !Number.isNaN(datum.getTime()) ? datum : new Date(1980, 0, 1);
  if (d.getFullYear() < 1980) return { zeit: 0, tag: (1 << 5) | 1 };
  const jahr = Math.min(d.getFullYear(), 2107);
  return {
    zeit: (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1),
    tag: ((jahr - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(),
  };
}

const KOPF_LOKAL = 0x04034b50;
const KOPF_ZENTRAL = 0x02014b50;
const KOPF_ENDE = 0x06054b50;
const VERSION = 20; // 2.0: Ordner in Namen, ohne Kompression genügt das
const UTF8_BIT = 0x0800;
const MAX_EINTRAEGE = 0xFFFF;
const MAX_GROESSE = 0xFFFFFFFF;

const utf8 = (text) => new TextEncoder().encode(text);
const alsBytes = (daten) => (typeof daten === "string" ? utf8(daten)
  : daten instanceof Uint8Array ? daten
    : daten instanceof ArrayBuffer ? new Uint8Array(daten)
      : ArrayBuffer.isView(daten) ? new Uint8Array(daten.buffer, daten.byteOffset, daten.byteLength)
        : null);

// Dateien [{ name: "src/app.js", daten: Uint8Array | ArrayBuffer | Text }] → Bytes der ZIP-Datei (Uint8Array).
// Namen relativ mit „/“, ohne „/“ am Anfang, ohne „..“, ohne Doppelte; sonst Error. datum: Zeitstempel aller Einträge.
export function zipStored(dateien, datum = new Date()) {
  if (!Array.isArray(dateien)) throw new Error("ZIP: keine Dateiliste");
  if (dateien.length > MAX_EINTRAEGE) throw new Error("ZIP: zu viele Dateien");
  const { zeit, tag } = dosZeit(datum);
  const namen = new Set();
  const eintraege = dateien.map((f) => {
    const name = f && f.name;
    if (typeof name !== "string" || !name || name.startsWith("/") || name.includes("\\")
      || name.split("/").some((t) => t === "" || t === "." || t === "..")) throw new Error(`ZIP: ungültiger Name ${name}`);
    if (namen.has(name)) throw new Error(`ZIP: doppelter Name ${name}`);
    namen.add(name);
    const daten = alsBytes(f.daten);
    if (!daten) throw new Error(`ZIP: keine Daten für ${name}`);
    if (daten.length > MAX_GROESSE) throw new Error(`ZIP: ${name} zu groß`);
    return { name: utf8(name), daten, crc: crc32(daten) };
  });

  const lokalGroesse = eintraege.reduce((n, e) => n + 30 + e.name.length + e.daten.length, 0);
  const zentralGroesse = eintraege.reduce((n, e) => n + 46 + e.name.length, 0);
  if (lokalGroesse + zentralGroesse + 22 > MAX_GROESSE) throw new Error("ZIP: zu groß");
  const bytes = new Uint8Array(lokalGroesse + zentralGroesse + 22);
  const sicht = new DataView(bytes.buffer);
  let pos = 0;
  const u16 = (v) => { sicht.setUint16(pos, v, true); pos += 2; };
  const u32 = (v) => { sicht.setUint32(pos, v >>> 0, true); pos += 4; };
  const roh = (b) => { bytes.set(b, pos); pos += b.length; };

  const versatz = [];
  for (const e of eintraege) {
    versatz.push(pos);
    u32(KOPF_LOKAL); u16(VERSION); u16(UTF8_BIT); u16(0); u16(zeit); u16(tag);
    u32(e.crc); u32(e.daten.length); u32(e.daten.length); u16(e.name.length); u16(0);
    roh(e.name); roh(e.daten);
  }
  const zentralBeginn = pos;
  eintraege.forEach((e, i) => {
    u32(KOPF_ZENTRAL); u16(VERSION); u16(VERSION); u16(UTF8_BIT); u16(0); u16(zeit); u16(tag);
    u32(e.crc); u32(e.daten.length); u32(e.daten.length); u16(e.name.length); u16(0); u16(0);
    u16(0); u16(0); u32(0); u32(versatz[i]);
    roh(e.name);
  });
  const zentralLaenge = pos - zentralBeginn;
  u32(KOPF_ENDE); u16(0); u16(0); u16(eintraege.length); u16(eintraege.length);
  u32(zentralLaenge); u32(zentralBeginn); u16(0);
  return bytes;
}
