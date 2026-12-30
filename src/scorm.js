// mebis-Lernpaket (Welle 15 F, AP 1): Verbindung zu mebis über die SCORM-2004-Schnittstelle (API_1484_11) und ein
// Speicher-Adapter für store.useStorage. Im mebis-Modus liegt der Spielstand nicht in localStorage, sondern in
// cmi.suspend_data, im Sicherungsformat aus Welle 15 D (ein Format, eine Prüfung: gelesen über
// sicherung.readBackup, geschrieben über sicherung.backupText; das Format ist sicherung.SICHERUNG_FORMAT – seit Welle 16
// Format 2, seit Welle 15 E Format 3 (Unterfeld klasse.stoff, Vorschlag der Lehrkraft zum Wiederholen), seit Welle
// Liedanfänge Format 4 (neues Feld lieder oben im Spielstand, eigene Liedbeispiele – im mebis-Modus nur in
// cmi.suspend_data, wenn LIEDER_IN_MEBIS true ist; seit AP 4 vorsichtig false, siehe dort): ein mebis-Stand mit
// Format 1 bis 3 lädt weiter, ein Stand mit einem neueren Format in einem älteren Paket ergibt „neuer“ und wird nicht
// überschrieben).
// Genutzt werden nur cmi.suspend_data, cmi.exit und cmi.completion_status – keine Bewertung, keine Punkte, keine Zeit
// an mebis (PLAN Welle 15 F, F12). Nie überschreiben, was sich nicht lesen lässt: geschrieben wird nur bei Status
// „ok“ oder „leer“. Verdrahtet wird das Modul erst in AP 3 (app.js); ohne mebis-Modus lädt es niemand.
import { readBackup, backupText, MAX_BYTES } from "./sicherung.js";
import { KEY_V2 } from "./store.js";

// Moodle speichert cmi.suspend_data als CMIString64000: höchstens 64.000 Zeichen
export const SUSPEND_MAX = 64000;
// Vorsatz für den gepackten Stand: "z1:" + Base64 von deflate-raw (UTF-8 des Sicherungstexts)
export const Z1 = "z1:";
// Zeitlimit für den Start (Initialize, Lesen, Entpacken); danach gilt „fehler“
export const ZEITLIMIT_MS = 3000;
// Entprellung: geschrieben wird 10 s nach dem letzten Speichern (dazu sofort beim Verlassen der Seite)
export const ENTPRELLUNG_MS = 10000;
// Status nach dem Start (PLAN Welle 15 F, „Genaue Formen“)
export const STATUS = Object.freeze(["ok", "leer", "ohne-api", "unlesbar", "neuer", "fehler"]);
// Geschrieben wird nur bei ok und leer
export const schreibbar = (status) => status === "ok" || status === "leer";

// Eigene Liedbeispiele (Spielstand-Feld lieder, Welle Liedanfänge) im mebis-Lernpaket – vorsichtige Variante (AP 4,
// 30.12.2026): false, solange Sandra nicht entschieden hat, ob freier Text eines Kindes in mebis stehen darf (Frage auf
// URLAUB/FRAGEN.md, Zweig urlaub). Mit false bietet die Lerntafel im mebis-Modus kein Feld für eigene Beispiele an
// (hoeren-lieder.eigeneAn), und fuerMebis nimmt lieder aus jedem Stand, bevor er nach cmi.suspend_data geht (kodiere und
// jedes Schreiben der Sitzung) – auch aus einer geladenen Sicherung. Zurück zum Plan: true setzen (dann gilt T15-mebis).
export const LIEDER_IN_MEBIS = false;
// Stand, wie er nach mebis geht: ohne liederInMebis === true eine flache Kopie ohne lieder, sonst der Stand selbst
// (=== true wie hoeren-lieder.eigeneAn: nur ausdrücklich true öffnet den Weg; Prüfung Fable AP 4, C5)
export const fuerMebis = (stand, liederInMebis = LIEDER_IN_MEBIS) => {
  if (liederInMebis === true || !stand || typeof stand !== "object" || !("lieder" in stand)) return stand;
  const { lieder, ...rest } = stand;
  return rest;
};

const API_NAME = "API_1484_11";
// Fehlercodes, mit denen ein leeres cmi.suspend_data als „leer“ gilt: 0 (kein Fehler), 403 (Wert nicht gesetzt)
export const LEER_CODES = Object.freeze(["0", "403"]);
// Fehlercode von Initialize, mit dem die Schnittstelle trotzdem als gestartet gilt (schon gestartet)
export const SCHON_GESTARTET = "103";
// Elternkette: das Fenster selbst und höchstens 10 Stufen darüber (wie im Testpaket mebis-test/)
export const SUCHTIEFE = 10;

/* ---------- Schnittstelle finden ---------- */

const holeApi = (win) => { try { return win[API_NAME] || null; } catch (e) { return null; } };
const elternVon = (win) => { try { return win.parent || null; } catch (e) { return null; } };

function sucheKette(win) {
  let w = win;
  for (let tiefe = 0; w && tiefe <= SUCHTIEFE; tiefe++) {
    const api = holeApi(w);
    if (api) return api;
    const p = elternVon(w);
    if (!p || p === w) break;
    w = p;
  }
  return null;
}

// API_1484_11 im Fenster oder in der Elternkette (≤ 10 Stufen), sonst im Fenster, das dieses geöffnet hat (opener,
// mit dessen Elternkette); null, wenn keine da ist. Fremde Rahmen (Zugriff verweigert) zählen als „keine“.
export function findApi(win) {
  if (!win) return null;
  const api = sucheKette(win);
  if (api) return api;
  let op = null;
  try { op = win.opener || null; } catch (e) { op = null; }
  return op ? sucheKette(op) : null;
}

/* ---------- Packen und Entpacken (z1:) ---------- */

// Alle Bytes eines Stroms lesen; mehr als max Bytes → null (der Strom wird abgebrochen, nichts weiter gelesen)
async function sammle(lesbar, max) {
  const leser = lesbar.getReader();
  const teile = [];
  let laenge = 0;
  for (;;) {
    const { done, value } = await leser.read();
    if (done) break;
    laenge += value.length;
    if (laenge > max) {
      leser.cancel().catch(() => {});
      return null;
    }
    teile.push(value);
  }
  const bytes = new Uint8Array(laenge);
  let pos = 0;
  for (const t of teile) { bytes.set(t, pos); pos += t.length; }
  return bytes;
}

// Bytes durch einen Kompressions- oder Dekompressionsstrom schicken (deflate-raw); null ohne Strom, bei kaputten
// Daten oder über max Bytes
async function durchStrom(Strom, bytes, max) {
  if (typeof Strom !== "function") return null;
  let strom;
  try { strom = new Strom("deflate-raw"); } catch (e) { return null; }
  const schreiber = strom.writable.getWriter();
  schreiber.write(bytes).catch(() => {});
  schreiber.close().catch(() => {});
  try { return await sammle(strom.readable, max); } catch (e) { return null; }
}

const zuBase64 = (bytes) => {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin);
};
const ausBase64 = (text) => {
  if (text.length % 4 !== 0 || !/^[A-Za-z0-9+/]*={0,2}$/.test(text)) return null;
  try {
    const bin = atob(text);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  } catch (e) { return null; }
};

// Text → "z1:" + Base64(deflate-raw(UTF-8)); null ohne CompressionStream
export async function packe(text, Komp = globalThis.CompressionStream) {
  const z = await durchStrom(Komp, new TextEncoder().encode(text), Infinity);
  return z === null ? null : Z1 + zuBase64(z);
}

// "z1:…" → Text; null ohne DecompressionStream, bei kaputten Daten, ungültigem UTF-8 oder über MAX_BYTES (beim
// Strömen gedeckelt: ein kleiner gepackter Text, der zu riesig aufgeht, wird nicht ganz entpackt)
export async function entpacke(wert, Dekomp = globalThis.DecompressionStream) {
  if (typeof wert !== "string" || !wert.startsWith(Z1) || wert.length > MAX_BYTES) return null;
  const roh = ausBase64(wert.slice(Z1.length));
  if (!roh) return null;
  const bytes = await durchStrom(Dekomp, roh, MAX_BYTES);
  if (!bytes) return null;
  try { return new TextDecoder("utf-8", { fatal: true }).decode(bytes); } catch (e) { return null; }
}

/* ---------- Stand kodieren und lesen ---------- */

// Wert für cmi.suspend_data: backupText(stand), wenn er höchstens SUSPEND_MAX Zeichen hat, sonst gepackt ("z1:…");
// null, wenn auch gepackt zu groß oder ohne CompressionStream (dann ist der Stand nicht schreibbar → „fehler“)
// liederInMebis: siehe LIEDER_IN_MEBIS (ohne lieder, solange false)
export async function kodiere(stand, now = new Date(), Komp = globalThis.CompressionStream, liederInMebis = LIEDER_IN_MEBIS) {
  const text = backupText(fuerMebis(stand, liederInMebis), now);
  if (text.length <= SUSPEND_MAX) return text;
  const wert = await packe(text, Komp);
  return wert !== null && wert.length <= SUSPEND_MAX ? wert : null;
}

// Nicht leeren Wert aus cmi.suspend_data lesen: { status: "ok", stand } | { status: "neuer" } | { status: "unlesbar" }.
// Derselbe Weg wie eine Sicherungsdatei (readBackup mit boxIds und dem örtlichen Tag von now).
export async function liesWert(wert, boxIds, now = new Date(), Dekomp = globalThis.DecompressionStream) {
  if (typeof wert !== "string" || wert === "") return { status: "unlesbar" };
  let text = wert;
  if (wert.startsWith(Z1)) {
    text = await entpacke(wert, Dekomp);
    if (text === null) return { status: "unlesbar" };
  }
  const r = readBackup(text, boxIds, now);
  if (r.ok) return { status: "ok", stand: r.stand };
  return { status: r.grund === "neuer" ? "neuer" : "unlesbar" };
}

/* ---------- Start ---------- */

// cmi.exit = "suspend" (sonst beginnt mebis beim nächsten Öffnen einen neuen Versuch, der alte Stand wäre weg) und
// cmi.completion_status „incomplete“ statt „unknown“/„not attempted“; danach Commit. Fehler werden geschluckt.
function markiere(api) {
  try { api.SetValue("cmi.exit", "suspend"); } catch (e) { /* weiter */ }
  try {
    const cs = api.GetValue("cmi.completion_status");
    if (cs === "unknown" || cs === "not attempted") api.SetValue("cmi.completion_status", "incomplete");
  } catch (e) { /* weiter */ }
  try { api.Commit(""); } catch (e) { /* weiter */ }
}

// Verbindung aufbauen und den Stand lesen. Gibt immer eine Sitzung zurück (siehe sitzung unten); deren status ist
// einer aus STATUS:
//   ohne-api  keine Schnittstelle gefunden
//   fehler    Initialize nicht "true" (außer "false" mit 103), GetValue mit Fehlercode, Ausnahme oder Zeitlimit (ZEITLIMIT_MS)
//   leer      cmi.suspend_data ist "" und GetLastError() "0" oder "403" (erster Start: beschreibbar)
//   ok        gelesen (readBackup), stand ist der Spielstand
//   neuer     Sicherungsformat aus einer neueren Version
//   unlesbar  alles andere (kaputt, „z1:“ ohne DecompressionStream, über MAX_BYTES)
// Mit Schnittstelle wird in jedem Status cmi.exit gesetzt (markiere). Optionen: win (Fenster), boxIds (Stufen des
// Karteikastens, boxIds(PACKS) aus repeat.js), jetzt (Uhr), zeitlimitMs, Komp/Dekomp (Ströme), uhr (setTimeout,
// clearTimeout), melde(art) – "fehler", wenn ein Stand zu groß zum Schreiben wird, "commit", wenn Speichern scheitert.
export async function start({
  win = globalThis.window, boxIds = null, jetzt = () => new Date(), zeitlimitMs = ZEITLIMIT_MS,
  Komp = globalThis.CompressionStream, Dekomp = globalThis.DecompressionStream,
  uhr = { setTimeout: (f, ms) => setTimeout(f, ms), clearTimeout: (t) => clearTimeout(t) }, melde = () => {},
  liederInMebis = LIEDER_IN_MEBIS,
} = {}) {
  const api = findApi(win);
  const optionen = { jetzt, Komp, uhr, melde, liederInMebis };
  if (!api) return sitzungFuer(null, "ohne-api", null, false, optionen);
  let initialisiert = false;
  const lesen = (async () => {
    // "false" mit 103 („schon gestartet“, z. B. nach dem Neuladen bei pageshow persisted, die API des Moodle-Rahmens
    // läuft noch) zählt als gestartet (Entscheidung des Koordinators 10.12.2026, Startwert); jeder andere Fehlschlag:
    // fehler
    const antwort = String(api.Initialize(""));
    initialisiert = antwort === "true" || (antwort === "false" && String(api.GetLastError()) === SCHON_GESTARTET);
    const wert = api.GetValue("cmi.suspend_data");
    const code = String(api.GetLastError());
    markiere(api);
    if (!initialisiert || typeof wert !== "string") return { status: "fehler" };
    // leer: "" mit 0 oder mit 403 („nicht gesetzt“, SCORM 2004 für ein nie geschriebenes cmi.suspend_data;
    // Entscheidung des Koordinators 10.12.2026, Startwert); jeder andere Fehlercode → fehler
    if (wert === "" && LEER_CODES.includes(code)) return { status: "leer" };
    if (code !== "0") return { status: "fehler" };
    return liesWert(wert, boxIds, jetzt(), Dekomp);
  })().catch(() => {
    markiere(api);
    return { status: "fehler" };
  });
  let zeitgeber = null;
  const zeitlimit = new Promise((fertig) => { zeitgeber = uhr.setTimeout(() => fertig({ status: "fehler" }), zeitlimitMs); });
  const ergebnis = await Promise.race([lesen, zeitlimit]);
  uhr.clearTimeout(zeitgeber);
  return sitzungFuer(api, ergebnis.status, ergebnis.status === "ok" ? ergebnis.stand : null, initialisiert, optionen);
}

/* ---------- Sitzung und Speicher-Adapter ---------- */

// Sitzung: { status (Getter), stand (gelesener Stand bei ok, sonst null), api, storage, speichereJetzt(), beenden(),
// verdrahte(win, doc, neuLaden) }.
// storage ist der Adapter für store.useStorage: getItem(KEY_V2) → zuletzt gesetzter Wert, sonst
// JSON.stringify(stand) (null ohne Stand); jeder andere Schlüssel (auch KEY_V1) → null; setItem(KEY_V2, wert) merkt den
// neuesten Wert und plant das Schreiben (Entprellung ENTPRELLUNG_MS, nur bei ok/leer). Kodiert wird einmal beim
// Schreiben, nicht bei jedem setItem.
function sitzungFuer(api, startStatus, stand, initialisiert, { jetzt, Komp, uhr, melde, liederInMebis }) {
  let status = startStatus;
  let neuester = null;
  let offen = false;
  let zeitgeber = null;
  let beendet = false;
  let laufNr = 0;
  let geschriebenNr = 0;

  const stoppeZeitgeber = () => { if (zeitgeber !== null) { uhr.clearTimeout(zeitgeber); zeitgeber = null; } };
  const darfSchreiben = () => !!api && initialisiert && !beendet && schreibbar(status);

  // Wert schreiben (SetValue + Commit). nr: Reihenfolge der Läufe; ein älterer Lauf, der nach einem neueren fertig
  // wird (gepackt), schreibt nicht mehr.
  const schreibe = (wert, nr) => {
    if (nr < geschriebenNr) return true;
    if (!darfSchreiben()) return false;
    geschriebenNr = nr;
    let geklappt = false;
    try {
      geklappt = String(api.SetValue("cmi.suspend_data", wert)) === "true" && String(api.Commit("")) === "true";
    } catch (e) { geklappt = false; }
    if (!geklappt) {
      offen = true;
      melde("commit");
    }
    return geklappt;
  };
  const zuGross = () => {
    status = "fehler";
    melde("fehler");
    return false;
  };

  // Jetzt schreiben, was offen ist. Gibt true/false zurück, wenn es ohne Packen ging (sofort, auch beim Verlassen der
  // Seite), sonst ein Promise darauf.
  function speichereJetzt() {
    stoppeZeitgeber();
    if (!offen || !darfSchreiben()) return !offen;
    offen = false;
    const nr = ++laufNr;
    let text;
    // der einzige Weg nach cmi.suspend_data (Entprellung, Verlassen der Seite, beenden): ohne lieder, solange
    // LIEDER_IN_MEBIS false ist
    try { text = backupText(fuerMebis(JSON.parse(neuester), liederInMebis), jetzt()); } catch (e) { return zuGross(); }
    if (text.length <= SUSPEND_MAX) return schreibe(text, nr);
    return packe(text, Komp).then((wert) => (wert !== null && wert.length <= SUSPEND_MAX ? schreibe(wert, nr) : zuGross()));
  }

  // Offenes schreiben, dann Terminate (nur nach erfolgreichem Initialize; auch bei unlesbar/neuer, damit cmi.exit
  // gespeichert wird). Danach schreibt die Sitzung nichts mehr.
  function beenden() {
    if (beendet) return;
    const schluss = () => {
      if (beendet) return;
      beendet = true;
      stoppeZeitgeber();
      if (api && initialisiert) { try { api.Terminate(""); } catch (e) { /* weiter */ } }
    };
    const r = speichereJetzt();
    if (r && typeof r.then === "function") r.then(schluss, schluss);
    else schluss();
  }

  const storage = {
    getItem(key) {
      if (key !== KEY_V2) return null;
      if (neuester !== null) return neuester;
      return stand ? JSON.stringify(stand) : null;
    },
    setItem(key, wert) {
      if (key !== KEY_V2) return;
      neuester = String(wert);
      offen = true;
      if (!darfSchreiben()) return;
      stoppeZeitgeber();
      zeitgeber = uhr.setTimeout(() => { zeitgeber = null; speichereJetzt(); }, ENTPRELLUNG_MS);
    },
    removeItem() { /* nichts: im mebis-Modus wird nichts gelöscht */ },
  };

  // Seite verlassen: bei visibilitychange (hidden) schreiben; bei pagehide schreiben und – nur wenn die Seite nicht in
  // den Zwischenspeicher des Browsers kommt (persisted false) – beenden (Terminate); mit persisted nur schreiben
  // (Entscheidung des Koordinators 10.12.2026, Startwert: sonst wäre die API eines mit zwischengespeicherten
  // Moodle-Rahmens schon beendet). pageshow aus dem Zwischenspeicher (persisted) → neu laden. neuLaden: Voreinstellung
  // win.location.reload().
  function verdrahte(win, doc, neuLaden = () => win.location.reload()) {
    doc.addEventListener("visibilitychange", () => { if (doc.visibilityState === "hidden") speichereJetzt(); });
    win.addEventListener("pagehide", (e) => { if (e && e.persisted === true) speichereJetzt(); else beenden(); });
    win.addEventListener("pageshow", (e) => { if (e && e.persisted) neuLaden(); });
  }

  return {
    get status() { return status; },
    stand, api, storage, speichereJetzt, beenden, verdrahte,
    get offen() { return offen; },
  };
}
