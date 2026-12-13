// mebis-Modus (Welle 15 F, AP 3): Verdrahtung in src/app.js. Die App läuft hier als Ganzes in einem Ersatz-DOM (jedes
// Element ein Stub, der sich Werte und Zuhörer merkt), einmal ohne Marke (Web-Version) und mehrmals mit
// <html data-modus="mebis"> und einer Ersatz-Moodle-API (API_1484_11, im Speicher, Grenze 64.000 Zeichen). Geprüft:
// Web-Version unverändert (localStorage, Service Worker, keine Schnittstelle angefasst, auch wenn eine da ist); im
// mebis-Modus kein localStorage, kein Service Worker, kein persist(), kein Home-Tipp, „Für Lehrkräfte“ versteckt;
// Leiste je Status mit den freigegebenen Texten; Jahrgang aus dem Lernpaket; Speichern beim Verlassen der Seite.
// app.js wird je Fall frisch geladen (Suchteil an der Adresse); die anderen Module sind gemeinsam.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fresh, setKlasse, useStorage, KEY_V2 } from "../src/store.js";
import { backupText, readBackup, SICHERN_TEXT, HOME_TIPP, askPersist } from "../src/sicherung.js";
import { SUSPEND_MAX, kodiere, Z1 } from "../src/scorm.js";
import { boxIds } from "../src/repeat.js";
import { PACKS } from "../src/packs/index.js";
import { dranFor, klasseText } from "../src/klasse.js";
// geändert (15 G): persistAfterRound/persistOnBackup aus dem Reiter „Sichern“ (vorher views/stats.js)
import * as sichern from "../src/views/sichern.js";

const BOX = boxIds(PACKS);
const PLAN = readFileSync(new URL("../docs/PLAN.md", import.meta.url), "utf8");
// freigegebene Texte, aus dem Plan gelesen (Zeile „Leiste (mebis): …“)
const planZeile = (anfang) => PLAN.split("\n").find((z) => z.startsWith(anfang));
const zitate = (z) => [...z.matchAll(/„([^“]*)“/g)].map((m) => m[1]);
const LEISTE = zitate(planZeile("- Leiste (mebis):"));
const [L_FEHLER, L_UNLESBAR, L_NEUER, L_COMMIT] = LEISTE;
const KARTE = zitate(planZeile("- Karte „Fortschritt sichern“ in mebis"))[1];
const JG_ZEILE = zitate(planZeile("- Jahrgang in der Statistik (mebis):"))[0];

const IPHONE = { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1", platform: "iPhone", maxTouchPoints: 5 };

// Ersatz für die SCORM-2004-API von Moodle (im Speicher): Grenze von cmi.suspend_data, Fehlercodes, Aufzeichnung
function moodle({ suspend = null, init = "true", commit = "true" } = {}) {
  const daten = { "cmi.exit": "", "cmi.completion_status": "not attempted" };
  if (suspend !== null) daten["cmi.suspend_data"] = suspend;
  const log = [];
  let code = "0", gestartet = false, beendet = false;
  return {
    daten, log,
    Initialize(p) { log.push(["Initialize", p]); if (init !== "true") { code = "102"; return "false"; } if (gestartet) { code = "103"; return "false"; } gestartet = true; code = "0"; return "true"; },
    GetValue(el) {
      log.push(["GetValue", el]);
      if (!gestartet || beendet) { code = "122"; return ""; }
      if (!(el in daten)) { code = "403"; return ""; }
      code = "0"; return daten[el];
    },
    SetValue(el, v) {
      log.push(["SetValue", el, v]);
      if (!gestartet || beendet) { code = "132"; return "false"; }
      if (el === "cmi.suspend_data" && String(v).length > SUSPEND_MAX) { code = "406"; return "false"; }
      daten[el] = String(v); code = "0"; return "true";
    },
    Commit(p) { log.push(["Commit", p]); if (!gestartet || beendet) { code = "142"; return "false"; } if (commit !== "true") { code = "391"; return "false"; } return "true"; },
    Terminate(p) { log.push(["Terminate", p]); beendet = true; return "true"; },
    GetLastError() { return code; },
    GetErrorString() { return ""; },
    GetDiagnostic() { return ""; },
  };
}
const geschrieben = (api) => api.log.filter((e) => e[0] === "SetValue" && e[1] === "cmi.suspend_data");

// Ersatz-DOM und globale Objekte für einen Lauf von app.js
let lauf = 0;
async function starte({ modus = null, klasse = null, api = null, local = {}, nav = IPHONE, hash = "" } = {}) {
  const els = new Map();
  const zugriffe = { local: [], sw: 0, persist: 0, persisted: 0, replace: 0, reload: 0 };
  const doc = { on: {}, visibilityState: "visible", readyState: "complete", activeElement: null };
  const stub = (sel) => {
    if (els.has(sel)) return els.get(sel);
    const e = {
      sel, on: {}, hidden: /^#\w+Bar$/.test(sel), textContent: "", innerHTML: "", value: "", checked: false, open: false, returnValue: "",
      dataset: {}, style: {}, files: null, disabled: false, offsetHeight: 0, onclick: null, onclose: null,
      classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
      addEventListener(t, f) { (this.on[t] ||= []).push(f); }, removeEventListener() {},
      querySelector: (s) => stub(`${sel} ${s}`), querySelectorAll: () => [], closest: (s) => stub(`${sel} ^${s}`),
      focus() { doc.activeElement = e; }, blur() {}, click() { if (e.onclick) e.onclick({}); for (const f of e.on.click || []) f({ target: e }); },
      showModal() { e.open = true; }, close() { e.open = false; if (e.onclose) e.onclose(); for (const f of e.on.close || []) f({}); },
      setAttribute() {}, getAttribute: () => null, removeAttribute() {}, toggleAttribute() {}, appendChild() {}, remove() {},
      getBoundingClientRect: () => ({ top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 }), scrollIntoView() {},
    };
    els.set(sel, e);
    return e;
  };
  // geändert (15 G): sechster Reiter „sichern“
  const tabs = ["home", "practice", "learn", "blitz", "stats", "sichern"].map((v) => { const t = stub(`.tab[${v}]`); t.dataset.view = v; return t; });
  const lehrLink = stub('a[href="#lehrkraft"]');
  Object.assign(doc, {
    documentElement: { dataset: { ...(modus === null ? {} : { modus }), ...(klasse === null ? {} : { klasse }) } },
    body: stub("body"),
    querySelector: stub,
    querySelectorAll: (s) => (s === ".tab" ? tabs : s === 'a[href="#lehrkraft"]' ? [lehrLink] : []),
    addEventListener(t, f) { (doc.on[t] ||= []).push(f); },
    createElement: (t) => stub(`neu:${t}:${Math.random()}`),
  });
  const win = { on: {}, innerHeight: 800, addEventListener(t, f) { (win.on[t] ||= []).push(f); }, scrollTo() {}, scrollBy() {}, matchMedia: () => ({ matches: false }) };
  win.parent = win;
  win.location = null;
  if (api) win.API_1484_11 = api;
  const speicher = { ...local };
  const localStorage = {
    getItem(k) { zugriffe.local.push(["get", k]); return k in speicher ? speicher[k] : null; },
    setItem(k, v) { zugriffe.local.push(["set", k]); speicher[k] = String(v); },
    removeItem(k) { zugriffe.local.push(["remove", k]); delete speicher[k]; },
  };
  const navigator = {
    ...nav,
    serviceWorker: { controller: null, addEventListener() {}, register() { zugriffe.sw++; return Promise.resolve({ addEventListener() {}, update: () => Promise.resolve() }); } },
    storage: { persisted: async () => { zugriffe.persisted++; return false; }, persist: async () => { zugriffe.persist++; return true; } },
  };
  const location = { hash, pathname: "/", search: "", protocol: "https:", hostname: "example.org", reload() { zugriffe.reload++; } };
  const history = { replaceState() { zugriffe.replace++; } };
  win.location = location;
  const globale = { document: doc, window: win, navigator, location, history, requestAnimationFrame: (f) => f() };
  const alt = {};
  for (const [k, v] of Object.entries({ ...globale, localStorage })) {
    alt[k] = Object.getOwnPropertyDescriptor(globalThis, k);
    const zaehlend = k === "localStorage";
    Object.defineProperty(globalThis, k, zaehlend
      ? { get() { zugriffe.local.push(["globalThis.localStorage"]); return v; }, configurable: true }
      : { value: v, configurable: true, writable: true });
  }
  useStorage(null);
  const app = await import(`../src/app.js?lauf=${++lauf}`);
  const fertig = () => {
    for (const [k, d] of Object.entries(alt)) { if (d) Object.defineProperty(globalThis, k, d); else delete globalThis[k]; }
  };
  const feuer = (wo, t, e = {}) => { for (const f of wo.on[t] || []) f(e); };
  return { app, els, $: stub, doc, win, zugriffe, speicher, lehrLink, tabs, feuer, fertig, nav: navigator };
}
// Seite verlassen (visibilitychange hidden, pagehide): die Sitzung schreibt und beendet; danach kein Zeitgeber mehr
function verlasse(r) {
  r.doc.visibilityState = "hidden";
  r.feuer(r.doc, "visibilitychange");
  r.feuer(r.win, "pagehide", { persisted: false });
}
const zeigeStatistik = (r) => r.tabs.find((t) => t.dataset.view === "stats").click();
// Welle 15 G: Karte „Fortschritt sichern“ im Reiter „Sichern“
const zeigeSichern = (r) => r.tabs.find((t) => t.dataset.view === "sichern").click();

test("Texte der Leiste: genau die freigegebenen aus dem Plan (vier Texte)", async () => {
  assert.equal(LEISTE.length, 4);
  const r = await starte();
  try {
    assert.deepEqual({ ...r.app.MEBIS_LEISTE }, { fehler: L_FEHLER, unlesbar: L_UNLESBAR, neuer: L_NEUER, commit: L_COMMIT });
    assert.equal(L_FEHLER, "mebis antwortet nicht. Dein Fortschritt wird diesmal nicht gespeichert. Speichere am Ende eine Sicherung als Datei.");
    assert.equal(L_COMMIT, "Speichern in mebis hat nicht geklappt. Speichere zur Sicherheit eine Sicherung als Datei.");
  } finally { r.fertig(); }
});

test("Web-Modus unverändert: localStorage, Service Worker, Home-Tipp, persist(), „Für Lehrkräfte“ – eine API wird nicht angefasst", async () => {
  const api = moodle({ suspend: backupText(fresh()) });
  const s = fresh(); s.answered = 3; s.correct = 2; s.xp = 7;
  const r = await starte({ api, local: { [KEY_V2]: JSON.stringify(s) } });
  try {
    // Stand aus localStorage, Service Worker registriert
    assert.equal(r.$("#xpVal").textContent, 7);
    assert.ok(r.zugriffe.local.some((z) => z[0] === "get" && z[1] === KEY_V2));
    assert.equal(r.zugriffe.sw, 1);
    // keine mebis-Leiste, „Für Lehrkräfte“ sichtbar, die gefundene API bleibt unberührt (nie aus der API erraten)
    assert.equal(r.$("#mebisBar").hidden, true);
    assert.equal(r.$("#mebisBarText").textContent, "");
    assert.equal(r.lehrLink.hidden, false);
    assert.equal(r.lehrLink.closest("p").hidden, false);
    // „Sichern“: Text der Web-Version, Home-Tipp auf dem iPhone
    zeigeSichern(r); // geändert (15 G): Karte im Reiter „Sichern“
    assert.equal(r.$("#sSichernText").textContent, SICHERN_TEXT);
    assert.equal(r.$("#sSichernText").hidden, false);
    assert.equal(r.$("#sHomeTip").textContent, HOME_TIPP);
    // Speichern geht nach localStorage
    r.$("#muteBtn").click();
    assert.equal(JSON.parse(r.speicher[KEY_V2]).muted, true);
    verlasse(r);
    assert.deepEqual(api.log, []);
    // persist() nach einer Runde (über sichern, wie ctx.roundDone) wird gefragt
    assert.equal(sichern.persistAfterRound({ answered: 1 }, r.nav, () => Promise.resolve(true)), true);
    assert.equal(sichern.persistOnBackup(r.nav, () => Promise.resolve(true)), true);
  } finally { r.fertig(); }
});

test("Web-Modus: auch data-klasse ohne data-modus und ein anderer Wert von data-modus bleiben Web-Version", async () => {
  for (const [modus, klasse] of [[null, "klasse=7"], ["web", null], ["MEBIS", null], ["mebis ", null]]) {
    const api = moodle();
    const r = await starte({ modus, klasse, api });
    try {
      assert.equal(r.zugriffe.sw, 1, String(modus));
      assert.ok(r.zugriffe.local.length > 0, String(modus));
      assert.deepEqual(api.log, [], String(modus));
      assert.equal(r.$("#klasseDialog").open, false, String(modus));
    } finally { r.fertig(); }
  }
});

test("mebis-Modus, erster Start (leer): kein localStorage, kein Service Worker, keine Leiste, Text der Karte, kein Home-Tipp, kein persist()", async () => {
  const api = moodle();
  const r = await starte({ modus: "mebis", api, local: { [KEY_V2]: JSON.stringify({ ...fresh(), xp: 99 }) } });
  try {
    assert.deepEqual(r.zugriffe.local, [], "localStorage nie angefasst");
    assert.equal(r.zugriffe.sw, 0);
    assert.equal(r.$("#xpVal").textContent, 0, "Stand nicht aus localStorage");
    assert.equal(r.$("#mebisBar").hidden, true);
    assert.equal(r.$("#mebisBarText").textContent, "");
    assert.equal(r.lehrLink.closest("p").hidden, true, "„Für Lehrkräfte“ versteckt");
    zeigeSichern(r); // geändert (15 G): Karte im Reiter „Sichern“
    assert.equal(r.$("#sSichernText").textContent, KARTE);
    assert.equal(r.$("#sSichernText").hidden, false);
    assert.equal(r.$("#sHomeTip").textContent, "");
    assert.equal(r.$("#sHomeTip").hidden, true);
    // kein persist(): weder nach einer Runde noch beim Speichern einer Sicherung (auch nicht mit askPersist selbst)
    const gefragt = [];
    assert.equal(sichern.persistAfterRound({ answered: 5 }, r.nav, (n) => { gefragt.push(n); }), false);
    assert.equal(sichern.persistOnBackup(r.nav, (n) => { gefragt.push(n); }), false);
    assert.equal(sichern.persistAfterRound({ answered: 5 }, r.nav), false);
    assert.equal(sichern.persistOnBackup(r.nav), false);
    await new Promise((f) => setTimeout(f, 0));
    assert.deepEqual(gefragt, []);
    assert.equal(r.zugriffe.persist + r.zugriffe.persisted, 0);
    // Speichern geht nach mebis (beim Verlassen der Seite), nicht nach localStorage
    r.$("#muteBtn").click();
    verlasse(r);
    const w = geschrieben(api);
    assert.equal(w.length, 1);
    const gelesen = readBackup(w[0][2], BOX, new Date());
    assert.equal(gelesen.ok, true);
    assert.equal(gelesen.stand.muted, true);
    assert.equal(api.daten["cmi.exit"], "suspend");
    assert.equal(api.log.at(-1)[0], "Terminate");
    assert.deepEqual(r.zugriffe.local, []);
  } finally { r.fertig(); }
});

test("mebis-Modus: Stand aus cmi.suspend_data, Rundweg über ein zweites Öffnen", async () => {
  const s = fresh(); s.xp = 42; s.answered = 4; s.correct = 3;
  const api = moodle({ suspend: backupText(s) });
  const r = await starte({ modus: "mebis", api });
  try {
    assert.equal(r.$("#xpVal").textContent, 42);
    assert.equal(r.$("#mebisBarText").textContent, "");
    r.$("#muteBtn").click();
    verlasse(r);
  } finally { r.fertig(); }
  // zweites Öffnen mit dem geschriebenen Wert
  const api2 = moodle({ suspend: api.daten["cmi.suspend_data"] });
  const r2 = await starte({ modus: "mebis", api: api2 });
  try {
    assert.equal(r2.$("#xpVal").textContent, 42);
    assert.equal(r2.$("#muteBtn").textContent, "🔇");
    assert.deepEqual(r2.zugriffe.local, []);
    verlasse(r2);
  } finally { r2.fertig(); }
});

test("mebis-Modus: Leiste je Status (ohne API, Fehler, unlesbar, neuer) – Karte ohne Text, nichts geschrieben", async () => {
  const neuer = JSON.parse(backupText(fresh())); neuer.format = 99;
  const faelle = [
    ["ohne-api", null, L_FEHLER],
    ["fehler", moodle({ init: "false" }), L_FEHLER],
    ["unlesbar", moodle({ suspend: "kaputt{" }), L_UNLESBAR],
    ["neuer", moodle({ suspend: JSON.stringify(neuer) }), L_NEUER],
  ];
  for (const [name, api, text] of faelle) {
    const r = await starte({ modus: "mebis", api });
    try {
      assert.equal(r.$("#mebisBar").hidden, false, name);
      assert.equal(r.$("#mebisBarText").textContent, text, name);
      assert.deepEqual(r.zugriffe.local, [], name);
      assert.equal(r.zugriffe.sw, 0, name);
      zeigeSichern(r); // geändert (15 G): Karte im Reiter „Sichern“
      assert.equal(r.$("#sSichernText").textContent, "", name);
      assert.equal(r.$("#sSichernText").hidden, true, name);
      // Schließen versteckt die Leiste
      r.$("#mebisBarClose").click();
      assert.equal(r.$("#mebisBar").hidden, true, name);
      r.$("#muteBtn").click();
      verlasse(r);
      if (api) assert.deepEqual(geschrieben(api), [], `${name}: nie überschreiben, was sich nicht lesen lässt`);
      if (name === "unlesbar") assert.equal(api.daten["cmi.suspend_data"], "kaputt{");
    } finally { r.fertig(); }
  }
});

test("mebis-Modus: Speichern scheitert (Commit) → Leiste „Speichern in mebis hat nicht geklappt …“", async () => {
  const api = moodle({ commit: "false" });
  const r = await starte({ modus: "mebis", api });
  try {
    assert.equal(r.$("#mebisBarText").textContent, "");
    r.$("#muteBtn").click();
    r.doc.visibilityState = "hidden";
    r.feuer(r.doc, "visibilitychange");
    assert.equal(r.$("#mebisBar").hidden, false);
    assert.equal(r.$("#mebisBarText").textContent, L_COMMIT);
    r.feuer(r.win, "pagehide", { persisted: false });
  } finally { r.fertig(); }
});

test("mebis-Modus: Sicherung laden – Dialog nennt mebis; zu großer Stand (auch gepackt) → fehler, Leiste, Karte ohne Text", async () => {
  // Sicherung mit einem Stand, der auch gepackt über 64.000 Zeichen bleibt (zufällige Namen lassen sich kaum packen)
  const gross = fresh(); gross.answered = 9; gross.correct = 9;
  let z = 12345;
  const zufall = () => { z = (z * 1103515245 + 12345) % 2147483648; return z.toString(36); };
  for (let i = 0; i < 9000; i++) gross.notes[`${zufall()}${zufall()}${zufall()}`] = { ok: 1, bad: 0 };
  const text = backupText(gross);
  assert.ok((await kodiere(gross)) === null, "auch gepackt zu groß");
  const api = moodle();
  const r = await starte({ modus: "mebis", api });
  try {
    zeigeSichern(r); // geändert (15 G): Karte im Reiter „Sichern“
    assert.equal(r.$("#sSichernText").textContent, KARTE);
    r.$("#sFile").files = [{ size: text.length, text: async () => text }];
    for (const f of r.$("#sFile").on.change) await f({});
    const d = r.$("#sicherungDialog");
    assert.equal(d.open, true);
    assert.equal(r.$("#sicherungGeraet").textContent, "In mebis: 0\u00a0Sterne, 0\u00a0Aufgaben.");
    assert.equal(r.$("#sicherungNote").textContent, "Dein Fortschritt in mebis wird durch die Sicherung ersetzt.");
    d.returnValue = "ja"; d.close();
    assert.equal(r.$("#mebisBar").hidden, true);
    r.doc.visibilityState = "hidden";
    r.feuer(r.doc, "visibilitychange");
    await new Promise((f) => setTimeout(f, 50));
    assert.equal(r.$("#mebisBar").hidden, false);
    assert.equal(r.$("#mebisBarText").textContent, L_FEHLER);
    zeigeSichern(r); // geändert (15 G): Karte im Reiter „Sichern“
    assert.equal(r.$("#sSichernText").textContent, "");
    assert.equal(r.$("#sSichernText").hidden, true);
    // danach (Status fehler) nennt der Dialog wieder das Gerät
    r.$("#sFile").files = [{ size: text.length, text: async () => text }];
    for (const f of r.$("#sFile").on.change) await f({});
    assert.match(r.$("#sicherungGeraet").textContent, /^Auf diesem Gerät: /);
    assert.equal(r.$("#sicherungNote").textContent, "Dein Fortschritt auf diesem Gerät wird durch die Sicherung ersetzt.");
    d.returnValue = "nein"; d.close();
    assert.deepEqual(geschrieben(api), []);
    r.feuer(r.win, "pagehide", { persisted: false });
    assert.deepEqual(r.zugriffe.local, []);
  } finally { r.fertig(); }
});

test("mebis-Modus: Jahrgang aus dem Lernpaket – Dialog (Texte unverändert) ohne Adresszeile; „Nicht übernehmen“ nur für diesen Aufruf", async () => {
  const k7 = { jahrgang: 7, zweig: null, dran: dranFor(7) };
  // Übernehmen
  const api = moodle();
  const r = await starte({ modus: "mebis", klasse: "klasse=7", api });
  try {
    const d = r.$("#klasseDialog");
    assert.equal(d.open, true);
    assert.equal(r.$("#klasseTitle").textContent, "Einstellung deiner Lehrkraft übernehmen?");
    assert.equal(r.$("#klasseWhat").textContent, "Jahrgang 7");
    assert.equal(r.$("#klasseNote").textContent, "Die Startseite zeigt dir dann, was in Jahrgang 7 dran ist. Alle Stufen bis dahin sind sofort offen. Dein Fortschritt bleibt, es schließt sich nichts.");
    assert.equal(r.$("#klasseYes").textContent, "Übernehmen");
    assert.equal(r.$("#klasseNo").textContent, "Nicht übernehmen");
    d.returnValue = "ja"; d.close();
    assert.equal(r.zugriffe.replace, 0, "Adresszeile unberührt (kein clearHash)");
    zeigeStatistik(r);
    assert.equal(r.$("#sKlasse").textContent, JG_ZEILE.replace("Jahrgang 6", klasseText(k7)));
    assert.equal(r.$("#sKlasse").hidden, false);
    verlasse(r);
    assert.deepEqual(readBackup(geschrieben(api).at(-1)[2], BOX, new Date()).stand.klasse.jahrgang, 7);
  } finally { r.fertig(); }
  // derselbe Jahrgang schon gesetzt: keine Frage
  const r2 = await starte({ modus: "mebis", klasse: "klasse=7", api: moodle({ suspend: api.daten["cmi.suspend_data"] }) });
  try { assert.equal(r2.$("#klasseDialog").open, false); verlasse(r2); } finally { r2.fertig(); }
  // Nicht übernehmen: nichts gespeichert, beim nächsten Öffnen fragt er wieder
  const s5 = fresh(); setKlasse(s5, { jahrgang: 5, zweig: null, dran: dranFor(5) });
  const api3 = moodle({ suspend: backupText(s5) });
  const r3 = await starte({ modus: "mebis", klasse: "klasse=7", api: api3 });
  try {
    const d = r3.$("#klasseDialog");
    assert.equal(d.open, true);
    assert.equal(r3.$("#klasseBisher").textContent, "Bisher: Jahrgang 5.");
    d.returnValue = "nein"; d.close();
    zeigeStatistik(r3);
    // Jahrgang 5 kam nicht aus diesem Lernpaket: Zeile der Web-Version
    assert.equal(r3.$("#sKlasse").textContent, "Jahrgang 5 (über den Link deiner Lehrkraft)");
    verlasse(r3);
    assert.deepEqual(geschrieben(api3), []);
  } finally { r3.fertig(); }
  const r4 = await starte({ modus: "mebis", klasse: "klasse=7", api: moodle({ suspend: backupText(s5) }) });
  try { assert.equal(r4.$("#klasseDialog").open, true); verlasse(r4); } finally { r4.fertig(); }
});

test("mebis-Modus: ungültiger oder leerer Jahrgang im Paket → nichts (kein Dialog, keine #klasseBar)", async () => {
  for (const klasse of ["", "klasse=4", "klasse=7&zweig=xyz", "klasse=keine", "unsinn", "%"]) {
    const r = await starte({ modus: "mebis", klasse, api: moodle() });
    try {
      assert.equal(r.$("#klasseDialog").open, false, klasse);
      assert.equal(r.$("#klasseBar").hidden, true, klasse);
      assert.equal(r.$("#klasseBarClose").onclick, null, klasse);
      verlasse(r);
    } finally { r.fertig(); }
  }
});

test("mebis-Modus: pageshow aus dem Zwischenspeicher lädt neu; pagehide mit persisted beendet nicht", async () => {
  const api = moodle();
  const r = await starte({ modus: "mebis", api });
  try {
    r.$("#muteBtn").click();
    r.feuer(r.win, "pagehide", { persisted: true });
    assert.equal(geschrieben(api).length, 1);
    assert.ok(!api.log.some((e) => e[0] === "Terminate"));
    r.feuer(r.win, "pageshow", { persisted: true });
    assert.equal(r.zugriffe.reload, 1);
    r.feuer(r.win, "pagehide", { persisted: false });
    assert.equal(api.log.at(-1)[0], "Terminate");
  } finally { r.fertig(); }
});

/* ---------- Welle 15 E, AP 3: Vorschlag der Lehrkraft im Dialog (PLAN Welle 15 E, 3.3, 4, 5 K6) ---------- */
import { stoffOf, stoffLkOf, setStoff, STOFF_NOTE_NEU, STOFF_NOTE_ERSETZT, STOFF_NOTE_ENTFAELLT } from "../src/repeat.js";
import { parseLink, buildLink, vorschlagText } from "../src/klasse.js";
import { linkFor, presetForm, STOFF_TEXT } from "../src/views/lehrkraft.js";
import { STOFF_LK_GLEICH, stoffLkAnders, STOFF_LK_HOLEN } from "../src/views/practice.js";

const SATZ_7 = "Die Startseite zeigt dir dann, was in Jahrgang 7 dran ist. Alle Stufen bis dahin sind sofort offen. Dein Fortschritt bleibt, es schließt sich nichts.";
const VORSCHLAG_7 = ["intervall-2", "intervall-4", "dreiklang-2", "dreiklang-4", "dreiklang-6", "dreiklang-8"];
const standAus = (r) => JSON.parse(r.speicher[KEY_V2]);
// Klick bzw. Häkchen in der Auswahlkarte #pStoff (ein Zuhörer je Ereignis für die ganze Karte, practice.js)
const klickeKarte = (r, sel) => r.feuer(r.$("#pStoff"), "click", { target: { closest: (s) => (s === sel ? r.$(sel) : null) } });
const hakeKarte = (r, id, on) => r.feuer(r.$("#pStoff"), "change", { target: { type: "checkbox", dataset: { stId: id }, checked: on } });

test("Welle 15 E (Quelltext): app.js setzt und entfernt den Jahrgang nur über uebernimmKlasse; Zusatz klasseStoffNote hinter dem Satz", () => {
  const app = readFileSync(new URL("../src/app.js", import.meta.url), "utf8");
  assert.ok(!/\bsetKlasse\s*\(/.test(app), "kein setKlasse");
  assert.ok(!/\bclearKlasse\s*\(/.test(app), "kein clearKlasse");
  assert.equal((app.match(/uebernimmKlasse\(/g) || []).length, 1);
  assert.match(app, /if \(dlg\.returnValue !== "ja"\) return;\s*uebernimmKlasse\(ctx\.state, PACKS, k\);\s*ctx\.save\(\);/);
  assert.match(app, /const zusatz = klasseStoffNote\(ctx\.state, PACKS, k\);\s*\$\("#klasseNote"\)\.textContent = \[remove \? "Dein Fortschritt bleibt, es schließt sich nichts\."/);
  assert.match(app, /es schließt sich nichts\.`,\s*zusatz\]\.filter\(Boolean\)\.join\(" "\);/);
});

test("mebis-Modus, Welle 15 E: Lernpaket mit Vorschlag – Dialog nennt ihn, „Übernehmen“ hakt an, Rundlauf über cmi.suspend_data (C5), „Nicht übernehmen“ ändert nichts", async () => {
  const klasse = "klasse=7&stoff=intervalle:a,dreiklang:aa";
  const k = parseLink(`#${klasse}`, PACKS);
  assert.deepEqual(k.stoff, VORSCHLAG_7);
  // Übernehmen (ohne eigene Auswahl): Zusatz K6 ohne „wird ersetzt“
  const api = moodle();
  const r = await starte({ modus: "mebis", klasse, api });
  try {
    const d = r.$("#klasseDialog");
    assert.equal(d.open, true);
    assert.equal(r.$("#klasseTitle").textContent, "Einstellung deiner Lehrkraft übernehmen?");
    assert.equal(r.$("#klasseWhat").textContent, `Jahrgang 7, ${vorschlagText(6)}`);
    assert.equal(r.$("#klasseNote").textContent, `${SATZ_7} ${STOFF_NOTE_NEU}`);
    d.returnValue = "ja"; d.close();
    zeigeStatistik(r);
    assert.equal(r.$("#sKlasse").textContent, JG_ZEILE.replace("Jahrgang 6", klasseText(k)));
    // Karte: angehakt ist der Vorschlag (K1), Knopf zum Zurückholen
    r.$("#homeStoff").on.click.forEach((f) => f({}));
    assert.ok(r.$("#pStoff").innerHTML.includes(`>${STOFF_LK_GLEICH}</p>`));
    assert.ok(r.$("#pStoff").innerHTML.includes(`id="stLk">${STOFF_LK_HOLEN}</button>`));
    verlasse(r);
    // C5: klasse.stoff und die Auswahl kommen über cmi.suspend_data zurück
    const st = readBackup(geschrieben(api).at(-1)[2], BOX, new Date()).stand;
    assert.deepEqual(st.klasse.stoff, VORSCHLAG_7);
    assert.deepEqual(stoffOf(st, PACKS), VORSCHLAG_7);
    assert.equal(r.zugriffe.local.length, 0);
  } finally { r.fertig(); }
  // nächstes Öffnen mit demselben Paket: keine Frage, Vorschlag und Auswahl aus dem Stand in mebis
  const api2 = moodle({ suspend: api.daten["cmi.suspend_data"] });
  const r2 = await starte({ modus: "mebis", klasse, api: api2 });
  try {
    assert.equal(r2.$("#klasseDialog").open, false);
    r2.$("#homeStoff").on.click.forEach((f) => f({}));
    assert.ok(r2.$("#pStoff").innerHTML.includes(`>${STOFF_LK_GLEICH}</p>`));
    // ein Häkchen weg (K2), Seite verlassen, wieder öffnen: K2 bleibt, der Knopf holt zurück
    hakeKarte(r2, "intervall-2", false);
    assert.equal(r2.$("#stLkInfo").textContent, stoffLkAnders(6));
    verlasse(r2);
    const st2 = readBackup(geschrieben(api2).at(-1)[2], BOX, new Date()).stand;
    assert.deepEqual(st2.klasse.stoff, VORSCHLAG_7);
    assert.deepEqual(stoffOf(st2, PACKS), VORSCHLAG_7.filter((id) => id !== "intervall-2"));
  } finally { r2.fertig(); }
  // Nicht übernehmen, mit eigener anderer Auswahl und Jahrgang 5: Zusatz „wird ersetzt“; danach ist nichts geändert
  const s5 = fresh(); setKlasse(s5, { jahrgang: 5, zweig: null, dran: dranFor(5) }); setStoff(s5, PACKS, ["noten-3"]);
  const api3 = moodle({ suspend: backupText(s5) });
  const r3 = await starte({ modus: "mebis", klasse, api: api3 });
  try {
    const d = r3.$("#klasseDialog");
    assert.equal(r3.$("#klasseNote").textContent, `${SATZ_7} ${STOFF_NOTE_NEU} ${STOFF_NOTE_ERSETZT}`);
    assert.equal(r3.$("#klasseBisher").textContent, "Bisher: Jahrgang 5.");
    d.returnValue = "nein"; d.close();
    r3.$("#homeStoff").on.click.forEach((f) => f({}));
    assert.ok(!r3.$("#pStoff").innerHTML.includes("stLk"), "kein Vorschlag");
    verlasse(r3);
    assert.deepEqual(geschrieben(api3), [], "nichts geschrieben");
  } finally { r3.fertig(); }
  // dasselbe mit „Übernehmen“: die eigene Auswahl wird ersetzt
  const api4 = moodle({ suspend: backupText(s5) });
  const r4 = await starte({ modus: "mebis", klasse, api: api4 });
  try {
    const d = r4.$("#klasseDialog");
    d.returnValue = "ja"; d.close();
    verlasse(r4);
    const st4 = readBackup(geschrieben(api4).at(-1)[2], BOX, new Date()).stand;
    assert.deepEqual(stoffOf(st4, PACKS), VORSCHLAG_7);
    assert.equal(st4.klasse.jahrgang, 7);
  } finally { r4.fertig(); }
  // bisher Vorschlag, Paket ohne: Zusatz „entfällt“, Auswahl bleibt
  const sv = fresh(); setKlasse(sv, { ...k }); setStoff(sv, PACKS, ["noten-3"]);
  const api5 = moodle({ suspend: backupText(sv) });
  const r5 = await starte({ modus: "mebis", klasse: "klasse=7", api: api5 });
  try {
    const d = r5.$("#klasseDialog");
    assert.equal(d.open, true);
    assert.equal(r5.$("#klasseNote").textContent, `${SATZ_7} ${STOFF_NOTE_ENTFAELLT}`);
    d.returnValue = "ja"; d.close();
    verlasse(r5);
    const st5 = readBackup(geschrieben(api5).at(-1)[2], BOX, new Date()).stand;
    assert.equal("stoff" in st5.klasse, false);
    assert.deepEqual(stoffOf(st5, PACKS), ["noten-3"]);
  } finally { r5.fertig(); }
});

test("Web-Modus, Welle 15 E: „Jahrgang entfernen?“ mit Vorschlag nennt „entfällt“; Entfernen behält die Auswahl", async () => {
  const sv = fresh(); setKlasse(sv, parseLink("#klasse=7&stoff=noten:4", PACKS)); setStoff(sv, PACKS, ["noten-3", "intervall-2"]);
  const r = await starte({ local: { [KEY_V2]: JSON.stringify(sv) }, hash: "#klasse=keine" });
  try {
    const d = r.$("#klasseDialog");
    assert.equal(d.open, true);
    assert.equal(r.$("#klasseTitle").textContent, "Jahrgang entfernen?");
    assert.equal(r.$("#klasseNote").textContent, `Dein Fortschritt bleibt, es schließt sich nichts. ${STOFF_NOTE_ENTFAELLT}`);
    d.returnValue = "ja"; d.close();
    const st = standAus(r);
    assert.equal(st.klasse, null);
    assert.deepEqual(stoffOf(st, PACKS), ["noten-3", "intervall-2"]);
  } finally { r.fertig(); }
  // ohne Vorschlag: der Satz wie bisher, ohne Zusatz
  const s7 = fresh(); setKlasse(s7, { jahrgang: 7, zweig: null, dran: dranFor(7) });
  const r2 = await starte({ local: { [KEY_V2]: JSON.stringify(s7) }, hash: "#klasse=keine" });
  try { assert.equal(r2.$("#klasseNote").textContent, "Dein Fortschritt bleibt, es schließt sich nichts."); } finally { r2.fertig(); }
});

/* Prüfung AP 2, B1 (14.12.2026): beide Sätze von T3 an den Code gebunden – Link aus linkFor der Seite „Für Lehrkräfte“
   (mit Vorschlag) → Dialog „Übernehmen“ (app.js, uebernimmKlasse) → stoffOf = Vorschlag („Bei „Wiederholen nach Stoff“
   sind diese Stufen dann angehakt.“); Häkchen ändern → #stLk da, Klick → stoffOf = Vorschlag („… Ihren Vorschlag mit
   einem Knopf zurückholen.“). Über die ganze App im Ersatz-DOM, Stand aus localStorage gelesen. */
test("Welle 15 E, T3: Link der Lehrkraft-Seite mit Vorschlag → „Übernehmen“ hakt an; nach einer Änderung holt ein Knopf den Vorschlag zurück", async () => {
  assert.ok(STOFF_TEXT.includes("Bei „Wiederholen nach Stoff“ sind diese Stufen dann angehakt."));
  assert.ok(STOFF_TEXT.includes("Ihren Vorschlag mit einem Knopf zurückholen."));
  const faelle = [
    { form: { ...presetForm(7), stoff: VORSCHLAG_7 }, vorher: null },
    // eigene Auswahl und ein anderer Jahrgang vorher; dazu gesperrte Stufen im Vorschlag (bleiben gemerkt)
    { form: { ...presetForm(6, true), stoff: ["noten-3", "hoeren-10", "dreiklang-16"] }, vorher: (() => { const s = fresh(); setKlasse(s, { jahrgang: 5, zweig: null, dran: dranFor(5) }); setStoff(s, PACKS, ["notenwerte-3"]); return s; })() },
  ];
  for (const { form, vorher } of faelle) {
    const link = linkFor("https://sandrastoerkel.github.io/notenlernapp/", form, PACKS);
    const vorschlag = BOX.filter((id) => form.stoff.includes(id));
    const r = await starte({ hash: link.slice(link.indexOf("#")), local: vorher ? { [KEY_V2]: JSON.stringify(vorher) } : {} });
    try {
      const d = r.$("#klasseDialog");
      assert.equal(d.open, true, link);
      d.returnValue = "ja"; d.close();
      // Satz 1: angehakt
      assert.deepEqual(stoffOf(standAus(r), PACKS), vorschlag, `${link}: angehakt`);
      assert.deepEqual(stoffLkOf(standAus(r), PACKS), vorschlag);
      // Häkchen ändern (eine weg, eine andere dazu, falls offen)
      r.$("#homeStoff").on.click.forEach((f) => f({}));
      hakeKarte(r, vorschlag[0], false);
      assert.notDeepEqual(stoffOf(standAus(r), PACKS), vorschlag);
      // Satz 2: der Knopf ist da und holt den Vorschlag zurück
      assert.ok(r.$("#pStoff").innerHTML.includes(`<button class="btn ghost st-suggest" id="stLk">${STOFF_LK_HOLEN}</button>`), link);
      assert.equal(r.$("#stLkInfo").textContent.startsWith(stoffLkAnders(vorschlag.length)), true);
      klickeKarte(r, "#stLk");
      assert.deepEqual(stoffOf(standAus(r), PACKS), vorschlag, `${link}: zurückgeholt`);
      assert.ok(r.$("#pStoff").innerHTML.includes(`>${STOFF_LK_GLEICH}`));
      assert.equal(r.doc.activeElement, r.$("#stLk"));
    } finally { r.fertig(); }
  }
  // ohne Vorschlag im Link: nichts angehakt, kein Knopf (Gegenstück)
  const link = linkFor("https://sandrastoerkel.github.io/notenlernapp/", presetForm(7), PACKS);
  assert.ok(!link.includes("stoff"));
  const r = await starte({ hash: link.slice(link.indexOf("#")) });
  try {
    const d = r.$("#klasseDialog"); d.returnValue = "ja"; d.close();
    assert.deepEqual(stoffOf(standAus(r), PACKS), []);
    r.$("#homeStoff").on.click.forEach((f) => f({}));
    assert.ok(!r.$("#pStoff").innerHTML.includes("stLk"));
  } finally { r.fertig(); }
});
