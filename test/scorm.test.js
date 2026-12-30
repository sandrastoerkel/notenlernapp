// mebis-Verbindung (Welle 15 F, AP 1, src/scorm.js): Schnittstelle finden, Start mit allen Status, Kodieren mit der
// 64.000-Grenze und „z1:“, Speicher-Adapter mit Entprellung, Schreiben beim Verlassen der Seite. Die Ersatz-Moodle-API
// hält die Grenze von cmi.suspend_data (CMIString64000) und meldet Fehlercodes; sie zeichnet jedes Element auf, das die
// App liest oder schreibt – nur cmi.suspend_data, cmi.exit und cmi.completion_status (also auch keine Bewertung, F12).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  findApi, start, kodiere, liesWert, packe, entpacke, schreibbar, STATUS, SUSPEND_MAX, Z1, ZEITLIMIT_MS, ENTPRELLUNG_MS,
  SUCHTIEFE, fuerMebis, LIEDER_IN_MEBIS,
} from "../src/scorm.js";
import { backupText, backupOf, readBackup, MAX_BYTES, SICHERUNG_FORMAT } from "../src/sicherung.js";
import { fresh, load, save, KEY_V1, KEY_V2, MIGRATION_SCHRITTE } from "../src/store.js";
import { boxIds } from "../src/repeat.js";
import { PACKS } from "../src/packs/index.js";
import { gespielt } from "./sicherung-faelle.js";

const BOX = boxIds(PACKS);
const JETZT = new Date("2026-12-10T09:00:00Z");
const jetzt = () => JETZT;
const ELEMENTE = new Set(["cmi.suspend_data", "cmi.exit", "cmi.completion_status"]);

// Ersatz für die SCORM-2004-API von Moodle (scorm_13.js, vereinfacht): Fehlercodes wie im Standard (0 = kein Fehler,
// 103 schon gestartet, 132/142/143 vor dem Start bzw. nach dem Ende, 403 nicht gesetzt, 406 Typ passt nicht – hier:
// cmi.suspend_data über der Grenze).
function moodle({ suspend = "", completion = "not attempted", init = "true", leseCode = "0", grenze = SUSPEND_MAX,
  setzen = "true", commit = "true", wirft = null, locker = false, wertTrotzCode = false } = {}) {
  const daten = { "cmi.suspend_data": suspend, "cmi.completion_status": completion, "cmi.exit": "" };
  const log = [];
  const gesehen = new Set();
  let code = "0", gestartet = false, beendet = false;
  const persistiert = { ...daten };
  const api = {
    Initialize(p) {
      log.push(["Initialize", p]);
      if (wirft === "Initialize") throw new Error("kaputt");
      if (init !== "true") { code = "102"; return "false"; }
      if (gestartet) { code = "103"; return "false"; }
      gestartet = true; code = "0"; return "true";
    },
    GetValue(el) {
      log.push(["GetValue", el]);
      gesehen.add(el);
      if (wirft === "GetValue") throw new Error("kaputt");
      if ((!gestartet && !locker) || beendet) { code = "122"; return ""; }
      code = el === "cmi.suspend_data" ? leseCode : "0";
      return code === "0" || wertTrotzCode ? daten[el] ?? "" : "";
    },
    SetValue(el, v) {
      log.push(["SetValue", el, v]);
      gesehen.add(el);
      if (!gestartet || beendet) { code = "132"; return "false"; }
      if (el === "cmi.suspend_data" && (typeof v !== "string" || v.length > grenze)) { code = "406"; return "false"; }
      if (el === "cmi.suspend_data" && setzen !== "true") { code = "351"; return "false"; }
      daten[el] = v; code = "0"; return "true";
    },
    Commit(p) {
      log.push(["Commit", p]);
      if (!gestartet || beendet) { code = "142"; return "false"; }
      if (commit !== "true") { code = "391"; return "false"; }
      Object.assign(persistiert, daten); code = "0"; return "true";
    },
    Terminate(p) {
      log.push(["Terminate", p]);
      if (!gestartet || beendet) { code = "112"; return "false"; }
      Object.assign(persistiert, daten); beendet = true; code = "0"; return "true";
    },
    GetLastError() { return code; },
    GetErrorString() { return ""; },
    GetDiagnostic() { return ""; },
  };
  const schreibe = () => log.filter((e) => e[0] === "SetValue" && e[1] === "cmi.suspend_data");
  return { api, log, gesehen, daten, persistiert, schreibe };
}

// Fenster mit API im obersten Rahmen
const fenster = (api) => { const w = { API_1484_11: api }; w.parent = w; return w; };

// Uhr von Hand: Zeitgeber laufen erst mit laufe()
function handUhr() {
  let nr = 0;
  const offen = new Map();
  return {
    offen,
    setTimeout(f, ms) { offen.set(++nr, { f, ms }); return nr; },
    clearTimeout(id) { offen.delete(id); },
    laufe() { for (const [id, { f }] of [...offen]) { offen.delete(id); f(); } },
  };
}

const starte = (m, mehr = {}) => start({ win: fenster(m.api), boxIds: BOX, jetzt, uhr: handUhr(), ...mehr });
const nurDreiElemente = (m) => { for (const el of m.gesehen) assert.ok(ELEMENTE.has(el), `fremdes Element ${el}`); };

// Stand mit vielen Einträgen in notes; zufall: Schlüssel und Zeiten zufällig (lassen sich schlecht packen)
// geändert (Welle Liedanfänge, AP 4, vorsichtige Variante): ohne lieder (gespielt() trägt seit AP 2 ein Beispiel) – nach mebis geht lieder
// nicht, solange LIEDER_IN_MEBIS false ist; die Grenzen (64.000, gepackt) gelten für den Stand, der wirklich geschrieben wird
function grosserStand(n, zufall = false) {
  const st = gespielt();
  delete st.lieder;
  let x = 12345;
  const r = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
  for (let i = 0; i < n; i++) {
    const key = zufall ? `k${Math.floor(r() * 1e15).toString(36)}${Math.floor(r() * 1e15).toString(36)}${i}` : `Aufgabe ${i} (Violin)`;
    st.notes[key] = { ok: 3, bad: 1, timed: 3, sec: 7.5, last: "2026-12-09", hist: "011010110101",
      hsec: Array.from({ length: 12 }, () => (zufall ? Math.round(r() * 1000) / 100 : 2.5)) };
  }
  return st;
}

// Stand, dessen backupText (zur Zeit JETZT) genau laenge Zeichen hat (über die Länge eines Merkspruchs-freien Schlüssels in notes)
function standMitLaenge(laenge) {
  const st = grosserStand(300);
  const probe = (k) => { const t = JSON.parse(JSON.stringify(st)); t.notes[k] = { ok: 1, bad: 0 }; return t; };
  const basis = backupText(probe(""), JETZT).length;
  assert.ok(laenge > basis, `Grundstand zu groß (${basis})`);
  const t = probe("x".repeat(laenge - basis));
  assert.equal(backupText(t, JETZT).length, laenge);
  return t;
}

test("Konstanten: Status, Grenze, Zeitlimit, Entprellung", () => {
  assert.deepEqual([...STATUS], ["ok", "leer", "ohne-api", "unlesbar", "neuer", "fehler"]);
  assert.deepEqual(STATUS.filter(schreibbar), ["ok", "leer"]);
  assert.equal(SUSPEND_MAX, 64000);
  assert.equal(ZEITLIMIT_MS, 3000);
  assert.equal(ENTPRELLUNG_MS, 10000);
  assert.equal(Z1, "z1:");
  assert.equal(SUCHTIEFE, 10);
  // geändert (Welle 16, C5): vorher „ein Format: SICHERUNG_FORMAT bleibt 1“. cmi.suspend_data nutzt das Format der
  // Sicherung (seit Welle 16: 2); alte mebis-Stände (Format 1) und neuere (Format 3) prüfen die Tests „Welle 16“ unten
  // geändert (Welle 15 E): 2 → 3 (Unterfeld klasse.stoff; PLAN Welle 15 E, Abschnitt 3.2)
  // geändert (Welle Liedanfänge, AP 2): 3 → 4 (neues Feld lieder oben im Spielstand), Text der Meldung nachgezogen
  assert.equal(SICHERUNG_FORMAT, 4, "suspend_data nutzt SICHERUNG_FORMAT (seit Welle Liedanfänge: 4)");
  assert.equal(JSON.parse(backupText(fresh(), JETZT)).format, SICHERUNG_FORMAT);
});

test("findApi: eigenes Fenster, Elternkette bis 10 Stufen, danach opener; fremde Rahmen zählen als keine", () => {
  const api = { name: "api" };
  const kette = (tiefe) => {
    const oben = { API_1484_11: api }; oben.parent = oben;
    let w = oben;
    for (let i = 0; i < tiefe; i++) w = { parent: w };
    return w;
  };
  assert.equal(findApi(kette(0)), api);
  for (let t = 1; t <= 10; t++) assert.equal(findApi(kette(t)), api, `Tiefe ${t}`);
  assert.equal(findApi(kette(11)), null, "Tiefe 11 nicht mehr");
  // opener (mit dessen Elternkette), erst wenn die eigene Kette nichts hat
  const ohne = { parent: null };
  assert.equal(findApi({ ...ohne, opener: kette(0) }), api);
  assert.equal(findApi({ ...ohne, opener: kette(3) }), api);
  const eigene = { name: "eigene" };
  assert.equal(findApi({ parent: null, API_1484_11: eigene, opener: kette(0) }), eigene);
  // Zugriff verweigert (fremder Ursprung)
  const fremd = {}; Object.defineProperty(fremd, "API_1484_11", { get() { throw new Error("SecurityError"); } }); fremd.parent = fremd;
  assert.equal(findApi({ parent: fremd }), null);
  const fremdOben = {}; Object.defineProperty(fremdOben, "parent", { get() { throw new Error("SecurityError"); } });
  assert.equal(findApi(fremdOben), null);
  const fremdOpener = { parent: null }; Object.defineProperty(fremdOpener, "opener", { get() { throw new Error("SecurityError"); } });
  assert.equal(findApi(fremdOpener), null);
  assert.equal(findApi(null), null);
  assert.equal(findApi(undefined), null);
  // die alte API (SCORM 1.2, „API“) zählt nicht
  const alt = { API: {} }; alt.parent = alt;
  assert.equal(findApi(alt), null);
});

test("start ohne Schnittstelle: ohne-api, Adapter liefert nichts und schreibt nichts", async () => {
  const uhr = handUhr();
  const sitzung = await start({ win: { parent: null }, boxIds: BOX, jetzt, uhr });
  assert.equal(sitzung.status, "ohne-api");
  assert.equal(sitzung.stand, null);
  assert.equal(sitzung.storage.getItem(KEY_V2), null);
  sitzung.storage.setItem(KEY_V2, JSON.stringify(fresh()));
  assert.equal(uhr.offen.size, 0, "kein Zeitgeber");
  assert.equal(sitzung.speichereJetzt(), false);
  sitzung.beenden();
  assert.equal((await start({ boxIds: BOX })).status, "ohne-api", "ohne window (Node)");
});

test("start leer: \"\" mit GetLastError 0 → leer, beschreibbar; cmi.exit und completion_status gesetzt", async () => {
  for (const completion of ["not attempted", "unknown"]) {
    const m = moodle({ completion });
    const sitzung = await starte(m);
    assert.equal(sitzung.status, "leer");
    assert.equal(sitzung.stand, null);
    assert.equal(m.daten["cmi.exit"], "suspend");
    assert.equal(m.daten["cmi.completion_status"], "incomplete");
    assert.equal(m.persistiert["cmi.exit"], "suspend", "mit Commit");
    assert.equal(m.schreibe().length, 0, "Start schreibt keinen Stand");
    assert.equal(m.log[0][0], "Initialize");
    nurDreiElemente(m);
  }
  for (const completion of ["incomplete", "completed"]) {
    const m = moodle({ completion });
    await starte(m);
    assert.equal(m.daten["cmi.completion_status"], completion, "nicht überschrieben");
    assert.ok(!m.log.some((e) => e[0] === "SetValue" && e[1] === "cmi.completion_status"));
  }
});

test("start leer auch mit 403 (Wert nicht gesetzt, SCORM 2004): beschreibbar; 403 mit Inhalt bleibt fehler", async () => {
  const m = moodle({ leseCode: "403" });
  const uhr = handUhr();
  const sitzung = await start({ win: fenster(m.api), boxIds: BOX, jetzt, uhr });
  assert.equal(sitzung.status, "leer");
  assert.equal(sitzung.stand, null);
  assert.equal(m.daten["cmi.exit"], "suspend");
  const st = gespielt();
  sitzung.storage.setItem(KEY_V2, JSON.stringify(st));
  assert.equal(uhr.offen.size, 1);
  uhr.laufe();
  // geändert (Welle Liedanfänge, AP 4, vorsichtige Variante): geschrieben wird der Stand ohne lieder (fuerMebis)
  assert.equal(m.persistiert["cmi.suspend_data"], backupText(fuerMebis(st), JETZT));
  // 403 zusammen mit einem Wert ist widersprüchlich: fehler, nie geschrieben
  const m2 = moodle({ leseCode: "403", wertTrotzCode: true, suspend: backupText(fresh(), JETZT) });
  const s2 = await starte(m2);
  assert.equal(s2.status, "fehler");
  s2.storage.setItem(KEY_V2, JSON.stringify(st));
  s2.beenden();
  assert.equal(m2.schreibe().length, 0);
  // nur 0 und 403 gelten als leer
  for (const code of ["0", "403"]) assert.equal((await starte(moodle({ leseCode: code }))).status, "leer", code);
  for (const code of ["101", "122", "301", "401", "404", "405", "406"]) assert.equal((await starte(moodle({ leseCode: code }))).status, "fehler", code);
});

test("start: Initialize \"false\" mit 103 (schon gestartet, nach dem Neuladen) zählt als gestartet; andere Fehlschläge fehler", async () => {
  // dieselbe API zweimal: erste Sitzung ohne Terminate (pagehide persisted), dann Neuladen → zweiter Start
  const m = moodle();
  const erste = await starte(m);
  assert.equal(erste.status, "leer");
  const st = gespielt();
  erste.storage.setItem(KEY_V2, JSON.stringify(st));
  erste.speichereJetzt();
  const zweite = await starte(m);
  assert.equal(m.log.filter((e) => e[0] === "Initialize").length, 2);
  assert.equal(zweite.status, "ok", "103 → weiter wie gestartet");
  // geändert (Welle Liedanfänge, AP 4, vorsichtige Variante): gelesen wird, was geschrieben wurde – ohne lieder
  assert.deepEqual(zweite.stand, readBackup(backupText(fuerMebis(st), JETZT), BOX, JETZT).stand);
  const uhr = handUhr();
  const dritte = await start({ win: fenster(m.api), boxIds: BOX, jetzt, uhr });
  st.xp = 123;
  dritte.storage.setItem(KEY_V2, JSON.stringify(st));
  uhr.laufe();
  assert.equal(JSON.parse(m.persistiert["cmi.suspend_data"]).stand.xp, 123, "schreibt");
  dritte.beenden();
  assert.equal(m.log.at(-1)[0], "Terminate");
  // andere Fehlschläge von Initialize: fehler, kein Schreiben, kein Terminate
  for (const code of ["102", "104", "101", "0"]) {
    const n = moodle({ init: "false", locker: true });
    n.api.GetLastError = ((alt) => () => (n.log.at(-1)[0] === "Initialize" ? code : alt()))(n.api.GetLastError);
    const sitzung = await starte(n);
    assert.equal(sitzung.status, "fehler", code);
    sitzung.storage.setItem(KEY_V2, JSON.stringify(st));
    sitzung.beenden();
    assert.equal(n.schreibe().length, 0, code);
    assert.ok(!n.log.some((e) => e[0] === "Terminate"), code);
  }
  // nur genau "true" (oder "false" mit 103) zählt: andere Antworten mit Code 0 → fehler
  for (const antwort of ["", "ja", "TRUE", undefined]) {
    const n = moodle({ locker: true });
    n.api.Initialize = () => { n.log.push(["Initialize", ""]); return antwort; };
    assert.equal((await starte(n)).status, "fehler", String(antwort));
  }
  // dieselben Antworten mit Code 103: auch fehler – 103 zählt nur zusammen mit genau "false" (Prüfung 15 F, C1).
  // Geschärft im Urlaubs-Lauf 10.12.2026: vorher stand hier der nicht importierte Name SCHON_GESTARTET; der Ersatz-
  // GetLastError warf deshalb, start() fing die Ausnahme und meldete „fehler“ – auch mit der alten Bedingung (Gegenprobe
  // blieb grün). Jetzt "103" wörtlich, und der Test verlangt, dass start() bis zum Lesen kommt (keine Ausnahme), dass
  // die Sitzung nie schreibt und kein Terminate schickt. Die Ersatz-API ist „locker“: sie liefert "" mit Code 0 auch
  // ohne Start – mit der alten Bedingung würde daraus „leer“ (beschreibbar).
  for (const antwort of ["", "ja", "TRUE", "1", undefined, null]) {
    const n = moodle({ locker: true });
    n.api.Initialize = () => { n.log.push(["Initialize", ""]); return antwort; };
    let fragen = 0;
    n.api.GetLastError = ((alt) => () => { fragen++; return n.log.at(-1)[0] === "Initialize" ? "103" : alt(); })(n.api.GetLastError);
    const sitzung = await starte(n);
    const wo = `${String(antwort)} + 103`;
    assert.equal(sitzung.status, "fehler", wo);
    assert.ok(n.log.some((e) => e[0] === "GetValue" && e[1] === "cmi.suspend_data"), `${wo}: bis zum Lesen gekommen`);
    assert.ok(fragen >= 1, wo);
    sitzung.storage.setItem(KEY_V2, JSON.stringify(st));
    sitzung.speichereJetzt();
    sitzung.beenden();
    assert.equal(n.schreibe().length, 0, `${wo}: nie geschrieben`);
    assert.ok(!n.log.some((e) => e[0] === "Terminate"), `${wo}: kein Terminate`);
  }
  // Gegenstück mit derselben Ersatz-API: genau "false" + 103 zählt als gestartet (leer, beschreibbar, Terminate)
  {
    const n = moodle({ locker: true });
    n.api.Initialize = () => { n.log.push(["Initialize", ""]); return "false"; };
    n.api.GetLastError = ((alt) => () => (n.log.at(-1)[0] === "Initialize" ? "103" : alt()))(n.api.GetLastError);
    const sitzung = await starte(n);
    assert.equal(sitzung.status, "leer", "false + 103");
    sitzung.beenden();
    assert.ok(n.log.some((e) => e[0] === "Terminate"), "false + 103: Terminate");
  }
  // Antworten der API werden als Text gelesen: true (Wahrheitswert) zählt wie "true", 103 (Zahl) wie "103"
  {
    const n = moodle({ locker: true });
    n.api.Initialize = () => { n.log.push(["Initialize", ""]); return true; };
    assert.equal((await starte(n)).status, "leer", "true als Wahrheitswert");
  }
  {
    const n = moodle({ locker: true });
    n.api.Initialize = () => { n.log.push(["Initialize", ""]); return "false"; };
    n.api.GetLastError = ((alt) => () => (n.log.at(-1)[0] === "Initialize" ? 103 : alt()))(n.api.GetLastError);
    assert.equal((await starte(n)).status, "leer", "false + 103 als Zahl");
  }
});

test("start ok: gespeicherte Sicherung wird über readBackup gelesen, Adapter liefert sie an store.load", async () => {
  const stand = gespielt();
  const m = moodle({ suspend: backupText(stand, JETZT), completion: "incomplete" });
  const sitzung = await starte(m);
  assert.equal(sitzung.status, "ok");
  const erwartet = readBackup(backupText(stand, JETZT), BOX, JETZT).stand;
  assert.deepEqual(sitzung.stand, erwartet);
  assert.equal(sitzung.storage.getItem(KEY_V2), JSON.stringify(erwartet));
  assert.equal(sitzung.storage.getItem(KEY_V1), null);
  assert.equal(sitzung.storage.getItem("anderes"), null);
  assert.deepEqual(load(sitzung.storage, JETZT, BOX), erwartet);
  assert.equal(sitzung.offen, false, "load schreibt nichts zurück");
  assert.equal(m.daten["cmi.exit"], "suspend");
  nurDreiElemente(m);
});

test("load schreibt nichts zurück: 17 echte alte Stände (alle Fassungen) über cmi.suspend_data", async () => {
  const { faelle } = JSON.parse(readFileSync(new URL("./sicherung-alt.json", import.meta.url), "utf8"));
  let geprueft = 0;
  for (const f of faelle) {
    const roh = f.speicher[KEY_V2];
    if (!roh) continue;
    const now = new Date(f.jetzt);
    // Sicherung mit dem alten, noch nicht umgestellten Stand (wie eine alte Datei). geändert (Welle 16): mit Format 1 –
    // so schrieb ihn das Paket vor Welle 16; mit Format 2 (backupOf) wäre ein Stand ohne "schritte-neu" keine Sicherung
    const wert = JSON.stringify({ ...backupOf({}, now), format: 1, stand: JSON.parse(roh) });
    const m = moodle({ suspend: wert });
    const sitzung = await start({ win: fenster(m.api), boxIds: BOX, jetzt: () => now, uhr: handUhr() });
    assert.equal(sitzung.status, "ok", f.name);
    // gelesen mit der Uhr der Sitzung (jetzt), nicht mit der echten (Umstellungen hängen am Tag)
    assert.deepEqual(sitzung.stand, readBackup(wert, BOX, now).stand, f.name);
    const geladen = load(sitzung.storage, now, BOX);
    assert.deepEqual(geladen, sitzung.stand, f.name);
    assert.equal(sitzung.offen, false, `${f.name}: load hat gespeichert`);
    geprueft++;
  }
  assert.ok(geprueft >= 10, String(geprueft));
});

test("start unlesbar: kaputter Wert, fremde Datei, ungültiger Stand, kaputtes z1 → unlesbar, nie geschrieben, cmi.exit gesetzt", async () => {
  const gross = await packe("x".repeat(10));
  const werte = [
    "kaputt", "{", JSON.stringify({ app: "andere" }), JSON.stringify({ ...backupOf(fresh(), JETZT), stand: { levels: "x" } }),
    "z1:", "z1:!!!!", "z1:abc", `${Z1}${btoa("kein deflate")}`, gross /* entpackt kein JSON */,
    JSON.stringify({ ...backupOf(fresh(), JETZT), format: 0 }),
  ];
  for (const wert of werte) {
    const m = moodle({ suspend: wert });
    const uhr = handUhr();
    const sitzung = await start({ win: fenster(m.api), boxIds: BOX, jetzt, uhr });
    assert.equal(sitzung.status, "unlesbar", wert.slice(0, 40));
    assert.equal(sitzung.stand, null);
    assert.equal(sitzung.storage.getItem(KEY_V2), null, "die App beginnt leer");
    sitzung.storage.setItem(KEY_V2, JSON.stringify(gespielt()));
    assert.equal(uhr.offen.size, 0, "kein Schreiben geplant");
    sitzung.speichereJetzt();
    sitzung.beenden();
    assert.equal(m.schreibe().length, 0, "nie überschrieben");
    assert.equal(m.persistiert["cmi.suspend_data"], wert, "Wert bleibt");
    assert.equal(m.persistiert["cmi.exit"], "suspend", "cmi.exit gesetzt (sonst neuer Versuch)");
    assert.ok(m.log.some((e) => e[0] === "Terminate"), "Terminate beim Verlassen");
    nurDreiElemente(m);
  }
});

test("z1 streng: Base64 nur ohne Leerraum und mit Auffüllen, gepackter Text über MAX_BYTES → unlesbar", async () => {
  const text = backupText(gespielt(), JETZT);
  const wert = await packe(text);
  assert.equal(await entpacke(wert), text);
  const b64 = wert.slice(Z1.length);
  const mitZeile = Z1 + b64.slice(0, 8) + "\n" + b64.slice(8);
  assert.equal(await entpacke(mitZeile), null, "Zeilenumbruch");
  assert.equal(await entpacke(Z1 + b64.slice(0, 8) + " " + b64.slice(8)), null, "Leerzeichen");
  const ohneAuffuellen = Z1 + b64.replace(/=+$/, "");
  if (ohneAuffuellen !== wert) assert.equal(await entpacke(ohneAuffuellen), null, "ohne =");
  assert.equal((await starte(moodle({ suspend: mitZeile }))).status, "unlesbar");
  // gepackter Wert länger als MAX_BYTES (ungepackt gespeichert, „level 0“), der ausgepackt unter MAX_BYTES bliebe
  const { deflateRawSync } = await import("node:zlib");
  const roh = Buffer.alloc(Math.floor(MAX_BYTES * 0.8), 0x61);
  const lang = Z1 + deflateRawSync(roh, { level: 0 }).toString("base64");
  assert.ok(lang.length > MAX_BYTES, String(lang.length));
  assert.equal(await entpacke(lang), null);
});

test("Kodieren einmal je Schreiben: mehrere setItem in der Entprellung packen einen großen Stand nur einmal", async () => {
  let angelegt = 0;
  class Zaehlt extends CompressionStream { constructor(f) { super(f); angelegt++; } }
  const m = moodle();
  const uhr = handUhr();
  const sitzung = await start({ win: fenster(m.api), boxIds: BOX, jetzt, uhr, Komp: Zaehlt });
  const st = grosserStand(1200);
  for (let i = 0; i < 5; i++) { st.xp = i; sitzung.storage.setItem(KEY_V2, JSON.stringify(st)); }
  assert.equal(angelegt, 0, "setItem packt nicht");
  uhr.laufe();
  for (let i = 0; i < 50 && m.schreibe().length === 0; i++) await new Promise((r) => setTimeout(r, 5));
  assert.equal(angelegt, 1);
  assert.equal(m.schreibe().length, 1);
  assert.equal(JSON.parse(await entpacke(m.persistiert["cmi.suspend_data"])).stand.xp, 4);
});

test("start neuer: Sicherung aus einer neueren Version → neuer, nie geschrieben", async () => {
  const wert = JSON.stringify({ ...backupOf(fresh(), JETZT), format: SICHERUNG_FORMAT + 1, stand: { anders: true } });
  const m = moodle({ suspend: wert });
  const sitzung = await starte(m);
  assert.equal(sitzung.status, "neuer");
  sitzung.storage.setItem(KEY_V2, JSON.stringify(fresh()));
  sitzung.speichereJetzt();
  sitzung.beenden();
  assert.equal(m.schreibe().length, 0);
  assert.equal(m.persistiert["cmi.suspend_data"], wert);
  assert.equal(m.persistiert["cmi.exit"], "suspend");
});

test("start fehler: Initialize false, Lesefehler (\"\" mit 301, 401, 122), Ausnahme → fehler, nie geschrieben", async () => {
  const faelle = [
    moodle({ init: "false" }), moodle({ leseCode: "301" }), moodle({ leseCode: "401" }), moodle({ leseCode: "122" }),
    moodle({ leseCode: "301", suspend: backupText(fresh(), JETZT) }),
    moodle({ wirft: "GetValue" }), moodle({ wirft: "Initialize" }),
    // Initialize meldet "false", GetValue antwortet trotzdem ("" mit 0): bleibt fehler, nicht leer
    moodle({ init: "false", locker: true }),
  ];
  for (const m of faelle) {
    const sitzung = await starte(m);
    assert.equal(sitzung.status, "fehler", JSON.stringify(m.log.slice(0, 2)));
    sitzung.storage.setItem(KEY_V2, JSON.stringify(gespielt()));
    sitzung.speichereJetzt();
    sitzung.beenden();
    assert.equal(m.schreibe().length, 0);
    nurDreiElemente(m);
  }
  // auch bei einem Lesefehler mit gestarteter Schnittstelle: cmi.exit gesetzt und Terminate
  const m = moodle({ leseCode: "301" });
  const sitzung = await starte(m);
  sitzung.beenden();
  assert.equal(m.persistiert["cmi.exit"], "suspend");
  assert.ok(m.log.some((e) => e[0] === "Terminate"));
  // Ausnahme in GetValue nach erfolgreichem Initialize: cmi.exit trotzdem gesetzt
  const wirft = moodle({ wirft: "GetValue" });
  assert.equal((await starte(wirft)).status, "fehler");
  assert.equal(wirft.daten["cmi.exit"], "suspend");
  // ohne erfolgreiches Initialize kein Terminate
  const ohne = moodle({ init: "false" });
  (await starte(ohne)).beenden();
  assert.ok(!ohne.log.some((e) => e[0] === "Terminate"));
});

test("start fehler: Zeitlimit (Entpacken hängt) → fehler; ein spätes Ergebnis ändert nichts mehr", async () => {
  // DecompressionStream, der nie fertig wird
  class Haengt { constructor() { const t = new TransformStream({ transform() {}, flush: () => new Promise(() => {}) }); this.readable = t.readable; this.writable = t.writable; } }
  const m = moodle({ suspend: await packe(backupText(fresh(), JETZT)) });
  const t0 = Date.now();
  const sitzung = await start({ win: fenster(m.api), boxIds: BOX, jetzt, zeitlimitMs: 30, Dekomp: Haengt });
  assert.equal(sitzung.status, "fehler");
  assert.ok(Date.now() - t0 < 2000);
  sitzung.storage.setItem(KEY_V2, JSON.stringify(fresh()));
  sitzung.speichereJetzt();
  assert.equal(m.schreibe().length, 0);
  assert.equal(m.daten["cmi.exit"], "suspend");
  // Zeitlimit über die Uhr: ZEITLIMIT_MS ist die Voreinstellung
  const uhr = handUhr();
  const m2 = moodle({ suspend: await packe(backupText(fresh(), JETZT)) });
  const p = start({ win: fenster(m2.api), boxIds: BOX, jetzt, uhr, Dekomp: Haengt });
  await new Promise((r) => setTimeout(r, 5));
  assert.deepEqual([...uhr.offen.values()].map((z) => z.ms), [ZEITLIMIT_MS]);
  uhr.laufe();
  assert.equal((await p).status, "fehler");
});

test("Schreiben: Entprellung 10 s, nur der neueste Wert, einmal kodiert, SetValue + Commit", async () => {
  const m = moodle();
  const uhr = handUhr();
  const sitzung = await start({ win: fenster(m.api), boxIds: BOX, jetzt, uhr });
  assert.equal(sitzung.status, "leer");
  const a = fresh(), b = gespielt();
  sitzung.storage.setItem(KEY_V1, "x");
  assert.equal(uhr.offen.size, 0, "nur KEY_V2");
  sitzung.storage.setItem(KEY_V2, JSON.stringify(a));
  sitzung.storage.setItem(KEY_V2, JSON.stringify(b));
  assert.equal(uhr.offen.size, 1, "ein Zeitgeber");
  assert.deepEqual([...uhr.offen.values()].map((z) => z.ms), [ENTPRELLUNG_MS]);
  assert.equal(m.schreibe().length, 0, "noch nichts geschrieben");
  assert.equal(sitzung.storage.getItem(KEY_V2), JSON.stringify(b), "getItem liefert den neuesten Wert");
  const commitsVorher = m.log.filter((e) => e[0] === "Commit").length;
  uhr.laufe();
  assert.equal(m.schreibe().length, 1);
  // geändert (Welle Liedanfänge, AP 4, vorsichtige Variante): ohne lieder (fuerMebis)
  assert.equal(m.persistiert["cmi.suspend_data"], backupText(fuerMebis(b), JETZT));
  assert.equal(m.log.filter((e) => e[0] === "Commit").length, commitsVorher + 1);
  const i = m.log.findIndex((e) => e[0] === "SetValue" && e[1] === "cmi.suspend_data");
  assert.equal(m.log[i + 1][0], "Commit", "Commit direkt nach SetValue");
  // nichts offen → nichts geschrieben
  assert.equal(sitzung.speichereJetzt(), true);
  assert.equal(m.schreibe().length, 1);
  // Rundweg: was geschrieben wurde, liest ein neuer Start wieder
  const m2 = moodle({ suspend: m.persistiert["cmi.suspend_data"] });
  assert.deepEqual((await starte(m2)).stand, readBackup(backupText(fuerMebis(b), JETZT), BOX, JETZT).stand); // geändert (Welle Liedanfänge, AP 4, vorsichtige Variante)
  nurDreiElemente(m);
});

test("store.save über den Adapter (wie ctx.save im mebis-Modus) plant das Schreiben", async () => {
  const m = moodle();
  const uhr = handUhr();
  const sitzung = await start({ win: fenster(m.api), boxIds: BOX, jetzt, uhr });
  const st = load(sitzung.storage, JETZT, BOX);
  assert.deepEqual(st, fresh());
  assert.equal(uhr.offen.size, 0);
  st.xp = 40;
  save(st, sitzung.storage);
  assert.equal(uhr.offen.size, 1);
  uhr.laufe();
  assert.equal(JSON.parse(m.persistiert["cmi.suspend_data"]).stand.xp, 40);
});

test("Grenze 64.000: genau 64.000 Zeichen roh, 64.001 gepackt (z1:), und die Ersatz-API nimmt beides", async () => {
  for (const [laenge, gepackt] of [[SUSPEND_MAX - 1, false], [SUSPEND_MAX, false], [SUSPEND_MAX + 1, true]]) {
    const st = standMitLaenge(laenge);
    const wert = await kodiere(st, JETZT);
    assert.equal(wert.startsWith(Z1), gepackt, String(laenge));
    assert.ok(wert.length <= SUSPEND_MAX);
    if (!gepackt) assert.equal(wert, backupText(st, JETZT));
    const m = moodle();
    const uhr = handUhr();
    const sitzung = await start({ win: fenster(m.api), boxIds: BOX, jetzt, uhr });
    sitzung.storage.setItem(KEY_V2, JSON.stringify(st));
    await sitzung.speichereJetzt();
    assert.equal(m.schreibe().length, 1, String(laenge));
    assert.equal(m.persistiert["cmi.suspend_data"], wert);
    assert.equal(m.log.at(-1)[0], "Commit");
    // und wieder lesen
    const zurueck = await starte(moodle({ suspend: wert }));
    assert.equal(zurueck.status, "ok", String(laenge));
    assert.deepEqual(zurueck.stand, readBackup(backupText(st, JETZT), BOX, JETZT).stand);
  }
});

test("großer Stand: z1 (deflate-raw, Base64) unter 64.000, Rundweg über start", async () => {
  const st = grosserStand(1200);
  const text = backupText(st, JETZT);
  assert.ok(text.length > SUSPEND_MAX, String(text.length));
  const wert = await kodiere(st, JETZT);
  assert.ok(wert.startsWith(Z1));
  assert.ok(wert.length < SUSPEND_MAX);
  assert.equal(await entpacke(wert), text);
  // genau das Format: Base64 von deflate-raw
  const roh = Uint8Array.from(atob(wert.slice(3)), (z) => z.charCodeAt(0));
  const { inflateRawSync } = await import("node:zlib");
  assert.equal(inflateRawSync(roh).toString("utf8"), text);
  const m = moodle({ suspend: wert });
  const sitzung = await starte(m);
  assert.equal(sitzung.status, "ok");
  assert.deepEqual(sitzung.stand, readBackup(text, BOX, JETZT).stand);
});

// null steht für „gibt es nicht“ (undefined nähme die Voreinstellung aus globalThis)
test("ohne Ströme: z1 → unlesbar; großer Stand nicht schreibbar → fehler + Meldung, nichts geschrieben", async () => {
  const st = grosserStand(1200);
  const wert = await kodiere(st, JETZT);
  const m = moodle({ suspend: wert });
  const sitzung = await start({ win: fenster(m.api), boxIds: BOX, jetzt, uhr: handUhr(), Dekomp: null });
  assert.equal(sitzung.status, "unlesbar");
  assert.equal(await entpacke(wert, null), null);
  assert.equal(await liesWert(wert, BOX, JETZT, null).then((r) => r.status), "unlesbar");
  // Schreiben ohne CompressionStream: kleiner Stand geht roh, großer nicht
  assert.equal(await kodiere(st, JETZT, null), null);
  assert.equal(await kodiere(fresh(), JETZT, null), backupText(fresh(), JETZT));
  const meldungen = [];
  const m2 = moodle();
  const s2 = await start({ win: fenster(m2.api), boxIds: BOX, jetzt, uhr: handUhr(), Komp: null, melde: (a) => meldungen.push(a) });
  assert.equal(s2.status, "leer");
  s2.storage.setItem(KEY_V2, JSON.stringify(st));
  assert.equal(await s2.speichereJetzt(), false);
  assert.equal(s2.status, "fehler");
  assert.deepEqual(meldungen, ["fehler"]);
  assert.equal(m2.schreibe().length, 0, "kein abgeschnittener Stand");
  // danach schreibt die Sitzung nichts mehr, auch kleine Stände nicht
  s2.storage.setItem(KEY_V2, JSON.stringify(fresh()));
  s2.beenden();
  assert.equal(m2.schreibe().length, 0);
  // CompressionStream ohne deflate-raw (wirft beim Anlegen): wie ohne
  class OhneRaw { constructor(f) { if (f === "deflate-raw") throw new TypeError("nicht unterstützt"); } }
  assert.equal(await kodiere(st, JETZT, OhneRaw), null);
});

test("auch gepackt zu groß → fehler + Meldung, nichts geschrieben", async () => {
  const st = grosserStand(2500, true);
  const z = await packe(backupText(st, JETZT));
  assert.ok(z.length > SUSPEND_MAX, String(z.length));
  assert.equal(await kodiere(st, JETZT), null);
  const meldungen = [];
  const m = moodle();
  const sitzung = await start({ win: fenster(m.api), boxIds: BOX, jetzt, uhr: handUhr(), melde: (a) => meldungen.push(a) });
  sitzung.storage.setItem(KEY_V2, JSON.stringify(st));
  await sitzung.speichereJetzt();
  assert.equal(sitzung.status, "fehler");
  assert.deepEqual(meldungen, ["fehler"]);
  assert.equal(m.schreibe().length, 0);
});

test("Entpacken beim Strömen gedeckelt: ein kleiner z1-Wert, der riesig aufgeht, wird nicht ganz entpackt → unlesbar", async () => {
  const riesig = 20 * MAX_BYTES;
  const { deflateRawSync } = await import("node:zlib");
  const wert = Z1 + deflateRawSync(Buffer.alloc(riesig, 0x20)).toString("base64");
  assert.ok(wert.length < SUSPEND_MAX, String(wert.length));
  let gesehen = 0;
  class Zaehlt {
    constructor(f) {
      const echt = new DecompressionStream(f);
      const z = new TransformStream({ transform(chunk, ctl) { gesehen += chunk.length; ctl.enqueue(chunk); } });
      this.writable = echt.writable;
      this.readable = echt.readable.pipeThrough(z);
    }
  }
  assert.equal(await entpacke(wert, Zaehlt), null);
  assert.ok(gesehen > MAX_BYTES, "bis über die Grenze gelesen");
  assert.ok(gesehen < 2 * MAX_BYTES, `nach der Grenze abgebrochen (${gesehen} Bytes)`);
  const sitzung = await starte(moodle({ suspend: wert }));
  assert.equal(sitzung.status, "unlesbar");
  // knapp unter der Grenze geht es (wenn es eine Sicherung ist, sonst unlesbar über readBackup)
  assert.equal((await entpacke(Z1 + deflateRawSync(Buffer.alloc(1000, 0x41)).toString("base64"))).length, 1000);
  // ungültiges UTF-8
  assert.equal(await entpacke(Z1 + deflateRawSync(Buffer.from([0xff, 0xfe, 0xfd])).toString("base64")), null);
});

test("Speichern scheitert (SetValue oder Commit false) → Meldung commit, beim nächsten Mal noch einmal", async () => {
  for (const art of ["setzen", "commit"]) {
    const meldungen = [];
    const m = moodle({ [art]: "false" });
    const sitzung = await start({ win: fenster(m.api), boxIds: BOX, jetzt, uhr: handUhr(), melde: (a) => meldungen.push(a) });
    sitzung.storage.setItem(KEY_V2, JSON.stringify(fresh()));
    assert.equal(sitzung.speichereJetzt(), false, art);
    assert.deepEqual(meldungen, ["commit"]);
    assert.equal(sitzung.status, "leer", "bleibt beschreibbar");
    assert.equal(sitzung.offen, true, "bleibt offen");
    sitzung.speichereJetzt();
    assert.equal(m.schreibe().length, 2, "zweiter Versuch");
  }
});

test("Reihenfolge: ein gepackter älterer Stand, der nach einem neueren fertig wird, überschreibt ihn nicht", async () => {
  const m = moodle();
  const sitzung = await start({ win: fenster(m.api), boxIds: BOX, jetzt, uhr: handUhr() });
  sitzung.storage.setItem(KEY_V2, JSON.stringify(grosserStand(1200)));
  const alt = sitzung.speichereJetzt();
  assert.equal(typeof alt.then, "function", "gepackt: Promise");
  const klein = gespielt();
  sitzung.storage.setItem(KEY_V2, JSON.stringify(klein));
  assert.equal(sitzung.speichereJetzt(), true, "roh: sofort");
  await alt;
  assert.equal(m.persistiert["cmi.suspend_data"], backupText(fuerMebis(klein), JETZT)); // geändert (Welle Liedanfänge, AP 4, vorsichtige Variante)
});

test("Seite verlassen: visibilitychange hidden schreibt, pagehide schreibt und beendet, pageshow persisted lädt neu", async () => {
  const ereignis = () => {
    const h = {};
    return { h, addEventListener: (t, f) => { (h[t] = h[t] || []).push(f); }, feuere: (t, e = {}) => (h[t] || []).forEach((f) => f(e)) };
  };
  const m = moodle();
  const uhr = handUhr();
  const sitzung = await start({ win: fenster(m.api), boxIds: BOX, jetzt, uhr });
  const win = ereignis(), doc = ereignis();
  let neu = 0;
  sitzung.verdrahte(win, doc, () => { neu++; });
  const a = gespielt();
  sitzung.storage.setItem(KEY_V2, JSON.stringify(a));
  doc.visibilityState = "visible";
  doc.feuere("visibilitychange");
  assert.equal(m.schreibe().length, 0, "sichtbar: nichts");
  doc.visibilityState = "hidden";
  doc.feuere("visibilitychange");
  assert.equal(m.schreibe().length, 1, "versteckt: sofort");
  assert.equal(uhr.offen.size, 0, "Zeitgeber gestoppt");
  assert.ok(!m.log.some((e) => e[0] === "Terminate"), "noch kein Terminate");
  a.xp = 77;
  sitzung.storage.setItem(KEY_V2, JSON.stringify(a));
  win.feuere("pagehide", { persisted: false });
  assert.equal(m.schreibe().length, 2);
  assert.equal(JSON.parse(m.persistiert["cmi.suspend_data"]).stand.xp, 77);
  assert.deepEqual(m.log.at(-1), ["Terminate", ""]);
  assert.equal(m.log.filter((e) => e[0] === "Terminate").length, 1);
  // danach nichts mehr
  sitzung.storage.setItem(KEY_V2, JSON.stringify(fresh()));
  assert.equal(uhr.offen.size, 0);
  win.feuere("pagehide");
  doc.feuere("visibilitychange");
  assert.equal(m.schreibe().length, 2);
  assert.equal(m.log.filter((e) => e[0] === "Terminate").length, 1, "nur einmal Terminate");
  win.feuere("pageshow", { persisted: false });
  assert.equal(neu, 0);
  win.feuere("pageshow", { persisted: true });
  assert.equal(neu, 1);
  nurDreiElemente(m);
});

test("pagehide mit persisted: nur schreiben, kein Terminate; danach schreibt die Sitzung weiter, pagehide ohne persisted beendet", async () => {
  const ereignis = () => {
    const h = {};
    return { h, addEventListener: (t, f) => { (h[t] = h[t] || []).push(f); }, feuere: (t, e = {}) => (h[t] || []).forEach((f) => f(e)) };
  };
  const m = moodle();
  const uhr = handUhr();
  const sitzung = await start({ win: fenster(m.api), boxIds: BOX, jetzt, uhr });
  const win = ereignis(), doc = ereignis();
  let neu = 0;
  sitzung.verdrahte(win, doc, () => { neu++; });
  const a = gespielt();
  sitzung.storage.setItem(KEY_V2, JSON.stringify(a));
  win.feuere("pagehide", { persisted: true });
  assert.equal(m.schreibe().length, 1, "geschrieben");
  assert.equal(m.log.at(-1)[0], "Commit");
  assert.ok(!m.log.some((e) => e[0] === "Terminate"), "kein Terminate");
  assert.equal(uhr.offen.size, 0);
  // Seite kommt zurück: neu laden (wie geplant); die Sitzung ist noch offen und schreibt
  win.feuere("pageshow", { persisted: true });
  assert.equal(neu, 1);
  a.xp = 99;
  sitzung.storage.setItem(KEY_V2, JSON.stringify(a));
  assert.equal(uhr.offen.size, 1, "Schreiben wieder geplant");
  win.feuere("pagehide", { persisted: true });
  assert.equal(JSON.parse(m.persistiert["cmi.suspend_data"]).stand.xp, 99);
  assert.ok(!m.log.some((e) => e[0] === "Terminate"));
  // nur persisted === true zählt; false oder fehlend beendet
  win.feuere("pagehide", { persisted: false });
  assert.equal(m.log.filter((e) => e[0] === "Terminate").length, 1);
  const m2 = moodle();
  const s2 = await start({ win: fenster(m2.api), boxIds: BOX, jetzt, uhr: handUhr() });
  const w2 = ereignis();
  s2.verdrahte(w2, ereignis(), () => {});
  w2.feuere("pagehide", {});
  assert.equal(m2.log.filter((e) => e[0] === "Terminate").length, 1, "ohne persisted: Terminate");
  const m3 = moodle();
  const s3 = await start({ win: fenster(m3.api), boxIds: BOX, jetzt, uhr: handUhr() });
  const w3 = ereignis();
  s3.verdrahte(w3, ereignis(), () => {});
  w3.feuere("pagehide", { persisted: "ja" });
  assert.equal(m3.log.filter((e) => e[0] === "Terminate").length, 1, "nur true zählt");
});

test("beenden mit großem Stand: erst gepackt schreiben, dann Terminate", async () => {
  const m = moodle();
  const sitzung = await start({ win: fenster(m.api), boxIds: BOX, jetzt, uhr: handUhr() });
  sitzung.storage.setItem(KEY_V2, JSON.stringify(grosserStand(1200)));
  sitzung.beenden();
  for (let i = 0; i < 50 && !m.log.some((e) => e[0] === "Terminate"); i++) await new Promise((r) => setTimeout(r, 5));
  const arten = m.log.map((e) => e[0] + (e[1] === "cmi.suspend_data" ? ":suspend" : ""));
  assert.deepEqual(arten.slice(-3), ["SetValue:suspend", "Commit", "Terminate"]);
  assert.ok(m.persistiert["cmi.suspend_data"].startsWith(Z1));
});

test("keine Bewertung: über alle Abläufe sieht die Ersatz-API nur cmi.suspend_data, cmi.exit, cmi.completion_status", async () => {
  const alle = new Set();
  for (const m of [moodle(), moodle({ suspend: backupText(gespielt(), JETZT) }), moodle({ suspend: "kaputt" }), moodle({ leseCode: "403" })]) {
    const sitzung = await starte(m);
    sitzung.storage.setItem(KEY_V2, JSON.stringify(gespielt()));
    await sitzung.speichereJetzt();
    sitzung.beenden();
    for (const el of m.gesehen) alle.add(el);
  }
  assert.deepEqual([...alle].sort(), [...ELEMENTE].sort());
  // und im Quelltext steht kein anderes cmi-Element (score, success_status, session_time …)
  const src = readFileSync(new URL("../src/scorm.js", import.meta.url), "utf8");
  const genannt = new Set(src.match(/cmi\.[a-z_.]+/g));
  for (const el of genannt) assert.ok(ELEMENTE.has(el), el);
});

/* ---------- Welle 16 (C5): Format 1 aus dem alten Paket lädt; Format 2 im alten Paket = „neuer“ ---------- */

test("Welle 16, C5: mebis-Stand mit Format 1 (altes Paket, alte Tonleitern-IDs) lädt, wird umgestellt und als Format 2 geschrieben", async () => {
  const alt = { ...fresh(), migrated: fresh().migrated.filter((m) => m !== MIGRATION_SCHRITTE),
    levels: { "tonleitern-3": { stars: 2, best: 8, played: 1 }, "tonleitern-13": { stars: 1, best: 6, played: 2 } }, current: "tonleitern-13" };
  const wert = JSON.stringify({ ...backupOf({}, JETZT), format: 1, stand: alt });
  const m = moodle({ suspend: wert, completion: "incomplete" });
  const sitzung = await starte(m);
  assert.equal(sitzung.status, "ok");
  assert.deepEqual(Object.keys(sitzung.stand.levels), ["schritte-3", "tonleitern-10"]);
  assert.equal(sitzung.stand.current, "tonleitern-10");
  assert.ok(sitzung.stand.migrated.includes(MIGRATION_SCHRITTE));
  // geladen wie load; geschrieben wird erst nach einem setItem, dann im eigenen Format 2
  assert.deepEqual(load(sitzung.storage, JETZT, BOX), sitzung.stand);
  assert.equal(m.schreibe().length, 0);
  sitzung.storage.setItem(KEY_V2, JSON.stringify(sitzung.stand));
  await sitzung.speichereJetzt();
  assert.equal(m.schreibe().length, 1);
  const roh = m.persistiert["cmi.suspend_data"];
  const neu = JSON.parse(roh.startsWith(Z1) ? await entpacke(roh) : roh);
  // geändert (Welle 15 E): neu.format = SICHERUNG_FORMAT (vorher 2)
  assert.equal(neu.format, SICHERUNG_FORMAT);
  assert.deepEqual(neu.stand, sitzung.stand);
  sitzung.beenden();
});

test("Welle 16, C5: ein Stand im Format nach dem eigenen (so sieht das Paket vor Welle 16 Format 2) → neuer, nichts geschrieben", async () => {
  // Das Paket vor Welle 16 hat SICHERUNG_FORMAT 1 und liest Format 2 als „neuer“ (readBackup: format > SICHERUNG_FORMAT).
  // Hier dieselbe Lage eine Stufe weiter: ein echter Stand dieser Version mit SICHERUNG_FORMAT + 1.
  const echt = JSON.parse(backupText(gespielt(), JETZT));
  // geändert (Welle 15 E): echt.format = SICHERUNG_FORMAT (vorher 2), Text nachgezogen
  assert.equal(echt.format, SICHERUNG_FORMAT);
  assert.ok(echt.format > 1, "das eigene Format ist für ein Paket mit Format 1 neuer");
  const wert = JSON.stringify({ ...echt, format: SICHERUNG_FORMAT + 1 });
  const m = moodle({ suspend: wert });
  const sitzung = await starte(m);
  assert.equal(sitzung.status, "neuer");
  sitzung.storage.setItem(KEY_V2, JSON.stringify(fresh()));
  await sitzung.speichereJetzt();
  sitzung.beenden();
  assert.equal(m.schreibe().length, 0);
  assert.equal(m.persistiert["cmi.suspend_data"], wert);
});

/* ---------- Welle Liedanfänge, AP 2: eigene Liedbeispiele im mebis-Stand (PLAN Welle Liedanfänge, Abschnitt 6, Z5) ---------- */
import { fuegeHinzu as liedDazu, PLAETZE as LIED_PLAETZE, LIED_MAX as LIED_MAX_S, LIED_JE_PLATZ as LIED_JE_S } from "../src/lieder.js";
import { gespieltHoeren2, alleSchreibwege } from "./sicherung-faelle.js";

// vollster erlaubter Stand für lieder: 24 Plätze × 3 Texte × 60 Zeichen, jedes Zeichen in JSON doppelt (" oder \)
function vollLieder(st) {
  delete st.lieder; // gespielt() trägt schon ein Beispiel; hier zählt nur der volle Stand
  for (const p of LIED_PLAETZE) {
    for (let k = 0; k < LIED_JE_S; k++) {
      const t = '"'.repeat(LIED_MAX_S - k) + "\\".repeat(k);
      assert.equal(liedDazu(st, p.id, t).ok, true, `${p.id} ${k}`);
    }
  }
  return st;
}

test("Welle Liedanfänge: der vollste erlaubte Stand für lieder macht die Sicherung höchstens 10 000 Zeichen länger", () => {
  for (const basis of [fresh, gespielt]) {
    const ohne = basis(); delete ohne.lieder;
    const mit = vollLieder(basis());
    assert.equal(Object.values(mit.lieder).flat().length, 72);
    const mehr = backupText(mit, JETZT).length - backupText(ohne, JETZT).length;
    // Rechnung im Plan: 24 · 3 · (120 + 3) + 24 · 12 = 9144 (obere Schätzung)
    assert.ok(mehr <= 10000, String(mehr));
    assert.ok(mehr > 24 * 3 * 120, String(mehr));
  }
});

test("Welle Liedanfänge: auch mit vollem lieder passt der vollste Probestand in cmi.suspend_data (direkt bzw. gepackt)", async () => {
  // die größten Stände aus den Schreibwegen der Tests: direkt (ohne Packen)
  // geändert (Welle Liedanfänge, AP 4, vorsichtige Variante): die Rechnung gilt für den Fall LIEDER_IN_MEBIS true (zurück zum Plan) –
  // kodiere bekommt true ausdrücklich; mit der Voreinstellung (false) geht der Stand ohne lieder
  for (const basis of [gespielt, gespieltHoeren2, alleSchreibwege]) {
    const st = vollLieder(basis());
    const wert = await kodiere(st, JETZT, undefined, true);
    assert.equal(wert, backupText(st, JETZT));
    assert.ok(wert.length <= SUSPEND_MAX, String(wert.length));
    assert.equal(await kodiere(st, JETZT), backupText(fuerMebis(st), JETZT));
  }
  // der große Stand der Tests oben (1200 Einträge in notes) mit vollem lieder: gepackt unter der Grenze, Rundweg
  const st = vollLieder(grosserStand(1200));
  const wert = await kodiere(st, JETZT, undefined, true);
  assert.ok(wert.startsWith(Z1) && wert.length <= SUSPEND_MAX, String(wert.length));
  const sitzung = await starte(moodle({ suspend: wert }));
  assert.equal(sitzung.status, "ok");
  assert.deepEqual(sitzung.stand.lieder, st.lieder);
});

// Prüfung Fable AP 2, C3: der vollste Stand oben ist der am besten packbare Fall (lauter gleiche Zeichen). Hier das
// Gegenstück: 72 Texte mit je 60 schlecht packbaren CJK-Zeichen (U+4E00–U+9FFF), deterministisch aus einem linearen
// Kongruenzgenerator (kein Math.random), jeder Text anders.
function vollLiederZufall(st) {
  delete st.lieder;
  let x = 20261226;
  const naechstes = () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x; };
  for (const p of LIED_PLAETZE) {
    for (let k = 0; k < LIED_JE_S; k++) {
      let t = "";
      for (let i = 0; i < LIED_MAX_S; i++) t += String.fromCharCode(0x4e00 + (naechstes() % 0x5200));
      assert.equal(liedDazu(st, p.id, t).ok, true, `${p.id} ${k}`);
    }
  }
  return st;
}

test("Prüfung Fable AP 2, C3: auch mit schlecht packbaren Texten (CJK, pseudozufällig) passt der Stand in cmi.suspend_data", async () => {
  const probe = vollLiederZufall(fresh());
  const texte = Object.values(probe.lieder).flat();
  assert.equal(texte.length, 72);
  assert.equal(new Set(texte).size, 72);
  assert.ok(texte.every((t) => t.length === LIED_MAX_S && /^[\u4e00-\u9fff]+$/.test(t)));
  // geändert (Welle Liedanfänge, AP 4, vorsichtige Variante): kodiere mit true (Fall LIEDER_IN_MEBIS true, zurück zum Plan)
  for (const basis of [gespielt, gespieltHoeren2, alleSchreibwege]) {
    const st = vollLiederZufall(basis());
    const wert = await kodiere(st, JETZT, undefined, true);
    assert.equal(wert, backupText(st, JETZT));
    assert.ok(wert.length <= SUSPEND_MAX, String(wert.length));
  }
  // der große Stand (1200 Einträge in notes) mit diesen Texten: gepackt unter der Grenze, Rundweg
  const st = vollLiederZufall(grosserStand(1200));
  const text = backupText(st, JETZT);
  assert.ok(text.length > SUSPEND_MAX, String(text.length));
  const wert = await kodiere(st, JETZT, undefined, true);
  assert.ok(wert !== null && wert.startsWith(Z1) && wert.length <= SUSPEND_MAX, String(wert && wert.length));
  // die Texte packen wirklich schlecht: gepackt mehr als die Hälfte ihrer Bytes in UTF-8 (72 · 60 · 3) über dem
  // gepackten großen Stand ohne lieder
  const ohne = grosserStand(1200); delete ohne.lieder;
  const wertOhne = await kodiere(ohne, JETZT, undefined, true);
  assert.ok(wert.length - wertOhne.length > (72 * 60 * 3) / 2, `${wert.length} − ${wertOhne.length}`);
  const sitzung = await starte(moodle({ suspend: wert }));
  assert.equal(sitzung.status, "ok");
  assert.deepEqual(sitzung.stand.lieder, st.lieder);
});

// geändert (Welle Liedanfänge, AP 4, vorsichtige Variante): vorher „im mebis-Modus steht ein eigenes Beispiel nach dem Speichern in
// cmi.suspend_data (T15-mebis am Code)“. Solange LIEDER_IN_MEBIS false ist, steht es dort nicht; mit liederInMebis true
// (zurück zum Plan) gilt die alte Erwartung unverändert.
test("Welle Liedanfänge, Z5: ein eigenes Beispiel steht nach dem Speichern nur mit liederInMebis true in cmi.suspend_data", async () => {
  for (const liederInMebis of [undefined, false, true]) {
    const m = moodle();
    const uhr = handUhr();
    const sitzung = await start({ win: fenster(m.api), boxIds: BOX, jetzt, uhr, ...(liederInMebis === undefined ? {} : { liederInMebis }) });
    const st = load(sitzung.storage, JETZT, BOX);
    assert.equal("lieder" in st, false);
    assert.equal(liedDazu(st, "5-auf", "Mein Lied").ok, true);
    save(st, sitzung.storage);
    uhr.laufe();
    const geschrieben = JSON.parse(m.persistiert["cmi.suspend_data"]).stand;
    if (liederInMebis === true) assert.deepEqual(geschrieben.lieder, { "5-auf": ["Mein Lied"] });
    else assert.equal("lieder" in geschrieben, false, String(liederInMebis));
    // der Stand im Speicher der Seite bleibt (nur die Kopie für mebis ist ohne lieder)
    assert.deepEqual(st.lieder, { "5-auf": ["Mein Lied"] });
    const zurueck = await starte(moodle({ suspend: m.persistiert["cmi.suspend_data"] }));
    assert.equal(zurueck.status, "ok");
    if (liederInMebis === true) assert.deepEqual(zurueck.stand.lieder, { "5-auf": ["Mein Lied"] });
    else assert.equal("lieder" in zurueck.stand, false);
  }
});

/* ---------- Welle Liedanfänge, AP 4: vorsichtige Variante – eigene Beispiele nicht in mebis (LIEDER_IN_MEBIS) ---------- */
import { mergeImport } from "../src/sicherung.js";

// Wer LIEDER_IN_MEBIS umstellt (Sandra entscheidet: freier Text eines Kindes in mebis ja), ändert diese Erwartung mit Grund;
// dann gelten die Fälle „liederInMebis true“ der Tests unten und T15-mebis.
test("AP 4, vorsichtige Variante: LIEDER_IN_MEBIS ist false; fuerMebis nimmt lieder aus einer Kopie, sonst nichts", () => {
  assert.equal(LIEDER_IN_MEBIS, false);
  const st = gespielt();
  assert.ok("lieder" in st);
  const vorher = JSON.stringify(st);
  const ohne = fuerMebis(st);
  assert.equal("lieder" in ohne, false);
  assert.notEqual(ohne, st);
  assert.equal(JSON.stringify(st), vorher, "fuerMebis verändert den Stand nicht");
  const { lieder, ...rest } = st;
  assert.ok(lieder);
  assert.deepEqual(ohne, rest, "alle anderen Felder gleich");
  // mit true und ohne Feld: der Stand selbst
  assert.equal(fuerMebis(st, true), st);
  const f = fresh();
  assert.equal(fuerMebis(f), f);
  for (const x of [null, undefined, 5, "x"]) assert.equal(fuerMebis(x), x);
});

// Jeder Wert, den die Sitzung je nach cmi.suspend_data geschrieben hat (roh oder z1), gelesen als Stand
async function geschriebeneStaende(m) {
  const out = [];
  for (const [, , wert] of m.schreibe()) {
    const text = wert.startsWith(Z1) ? await entpacke(wert) : wert;
    assert.ok(text, "lesbar");
    out.push(JSON.parse(text).stand);
  }
  return out;
}

// Alle Wege, auf denen die Sitzung schreibt: Entprellung (setItem + Zeitgeber), speichereJetzt, visibilitychange hidden,
// pagehide persisted, pagehide nicht persisted (beenden), gepackter großer Stand, kodiere; dazu die Stände, aus denen
// lieder kommen kann: ein eigenes Beispiel (store.save wie ctx.save), eine geladene Sicherung mit vollem lieder
// (mergeImport wie „Sicherung laden“), ein mebis-Stand mit lieder aus einem Paket mit liederInMebis true.
async function alleMebisWege(liederInMebis) {
  const opt = liederInMebis === undefined ? {} : { liederInMebis };
  const ereignis = () => {
    const h = {};
    return { h, addEventListener: (t, f) => { (h[t] = h[t] || []).push(f); }, feuere: (t, e = {}) => (h[t] || []).forEach((f) => f(e)) };
  };
  const sicherung = vollLieder(gespielt());
  // ein mebis-Stand mit lieder (geschrieben von einem Paket mit true)
  const alt = await kodiere(sicherung, JETZT, undefined, true);
  const zaehler = { wege: 0 };
  const alle = [];
  for (const [name, suspend] of [["leer", ""], ["mit lieder in mebis", alt]]) {
    const m = moodle({ suspend });
    const uhr = handUhr();
    const sitzung = await start({ win: fenster(m.api), boxIds: BOX, jetzt, uhr, ...opt });
    assert.ok(schreibbar(sitzung.status), name);
    const win = ereignis(), doc = ereignis();
    sitzung.verdrahte(win, doc, () => {});
    // 1. eigenes Beispiel, store.save, Entprellung
    const st = load(sitzung.storage, JETZT, BOX);
    liedDazu(st, "3-ab", "Ein Lied von mir");
    save(st, sitzung.storage);
    uhr.laufe(); zaehler.wege++;
    // 2. geladene Sicherung (mergeImport), speichereJetzt
    const geladen = mergeImport(st, sicherung);
    assert.ok(Object.keys(geladen.lieder).length === 24);
    save(geladen, sitzung.storage);
    sitzung.speichereJetzt(); zaehler.wege++;
    // 3. visibilitychange hidden
    geladen.xp += 1; save(geladen, sitzung.storage);
    doc.visibilityState = "hidden"; doc.feuere("visibilitychange"); zaehler.wege++;
    // 4. pagehide persisted
    geladen.xp += 1; save(geladen, sitzung.storage);
    win.feuere("pagehide", { persisted: true }); zaehler.wege++;
    // 5. großer Stand, gepackt (z1)
    const gross = { ...grosserStand(1200), lieder: geladen.lieder };
    sitzung.storage.setItem(KEY_V2, JSON.stringify(gross));
    await sitzung.speichereJetzt(); zaehler.wege++;
    // 6. pagehide nicht persisted (beenden)
    geladen.xp += 1; save(geladen, sitzung.storage);
    win.feuere("pagehide", { persisted: false }); zaehler.wege++;
    assert.deepEqual(m.log.at(-1), ["Terminate", ""]);
    const staende = await geschriebeneStaende(m);
    assert.equal(staende.length, 6, name);
    assert.ok(m.schreibe().some(([, , w]) => w.startsWith(Z1)), "ein gepackter Wert dabei");
    alle.push(...staende);
  }
  // 7. kodiere (der Wert für cmi.suspend_data ohne Sitzung)
  for (const st of [sicherung, grosserStand(1200)]) {
    const s2 = { ...st, lieder: sicherung.lieder };
    const wert = await kodiere(s2, JETZT, undefined, liederInMebis);
    alle.push(JSON.parse(wert.startsWith(Z1) ? await entpacke(wert) : wert).stand);
  }
  return alle;
}

test("AP 4, vorsichtige Variante: auf keinem Weg nach mebis steht lieder im geschriebenen Stand (Voreinstellung und false)", async () => {
  for (const liederInMebis of [undefined, false]) {
    const alle = await alleMebisWege(liederInMebis);
    assert.equal(alle.length, 14);
    for (const st of alle) assert.equal("lieder" in st, false, String(liederInMebis));
    // der Rest des Stands kommt an (z. B. xp und notes)
    assert.ok(alle.every((st) => typeof st.xp === "number" && st.notes && typeof st.notes === "object"));
  }
});

test("AP 4, vorsichtige Variante: mit liederInMebis true steht lieder auf jedem dieser Wege im Stand (Gegenstück)", async () => {
  const alle = await alleMebisWege(true);
  assert.equal(alle.length, 14);
  for (const st of alle) assert.ok(st.lieder && Object.keys(st.lieder).length >= 1);
});

test("Prüfung Fable AP 4, C5: nur liederInMebis === true öffnet den Weg – 1, \"true\" und {} schreiben kein lieder; eigeneAn ebenso", async () => {
  const { eigeneAn } = await import("../src/packs/hoeren-lieder.js");
  const st = gespielt();
  for (const x of [1, "true", {}, "ja"]) {
    assert.equal("lieder" in fuerMebis(st, x), false, String(x));
    assert.equal(JSON.parse(await kodiere(st, JETZT, undefined, x)).stand.lieder, undefined, String(x));
    assert.equal(eigeneAn(true, x), false, String(x));
    const m = moodle();
    const uhr = handUhr();
    const sitzung = await start({ win: fenster(m.api), boxIds: BOX, jetzt, uhr, liederInMebis: x });
    sitzung.storage.setItem(KEY_V2, JSON.stringify(st));
    uhr.laufe();
    assert.equal("lieder" in JSON.parse(m.persistiert["cmi.suspend_data"]).stand, false, String(x));
  }
  assert.ok("lieder" in fuerMebis(st, true));
});
