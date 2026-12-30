// Navigation und Verdrahtung: Zustand laden, Ansichten starten, Tabs, Kopfzeile, Tastatur
import * as store from "./store.js";
import * as audio from "./audio.js";
import { PACKS } from "./packs/index.js";
import { boxIds, uebernimmKlasse, klasseStoffNote } from "./repeat.js";
import * as home from "./views/home.js";
import * as practice from "./views/practice.js";
import * as learn from "./views/learn.js";
import * as blitz from "./views/blitz.js";
import * as stats from "./views/stats.js";
import * as sichern from "./views/sichern.js";
import * as lehrkraft from "./views/lehrkraft.js";
import { stopDemos } from "./demo.js";
import { isKlasseLink, parseLink, sameKlasse, klasseText } from "./klasse.js";
import * as scorm from "./scorm.js";
import { setzeMebisModus } from "./packs/hoeren-lieder.js";

const $ = (s) => document.querySelector(s);

/* ---------- mebis-Lernpaket (Welle 15 F, AP 3) ---------- */

// mebis-Modus nur über die Marke im Paket (<html data-modus="mebis">, gesetzt vom Paketbauer src/mebis-paket.js), nie
// aus einer gefundenen Schnittstelle erraten. Ohne Marke bleibt alles wie in der Web-Version.
const MEBIS = document.documentElement.dataset.modus === "mebis";
// Block „Merkhilfe: Liedanfänge“ in den Hilfen: im mebis-Lernpaket ohne eigene Beispiele, solange die Tafel keine anbietet
// (Welle Liedanfänge, Prüfung Fable AP 4, B1; scorm.LIEDER_IN_MEBIS)
setzeMebisModus(MEBIS);
// Texte der Leiste (freigegeben 09.12.2026, PLAN Welle 15 F „Texte“); "fehler" gilt auch ohne Schnittstelle
export const MEBIS_LEISTE = Object.freeze({
  fehler: "mebis antwortet nicht. Dein Fortschritt wird diesmal nicht gespeichert. Speichere am Ende eine Sicherung als Datei.",
  unlesbar: "Dein Fortschritt in mebis ließ sich nicht lesen. Er bleibt, wie er ist; diesmal wird nichts gespeichert.",
  neuer: "Dein Fortschritt in mebis stammt aus einer neueren Version von Notenheld. Bitte deine Lehrkraft, das Lernpaket zu erneuern.",
  commit: "Speichern in mebis hat nicht geklappt. Speichere zur Sicherheit eine Sicherung als Datei.",
});
const LEISTE_ART = { "ohne-api": "fehler", fehler: "fehler", unlesbar: "unlesbar", neuer: "neuer", commit: "commit" };
// Leiste zeigen (wie #klasseBar): art ist ein Status aus scorm.start (ok/leer: keine Leiste) oder eine Meldung der
// Sitzung (melde: "fehler", wenn ein Stand zu groß zum Schreiben wird; "commit", wenn Speichern in mebis scheitert)
function mebisLeiste(art) {
  const text = MEBIS_LEISTE[LEISTE_ART[art]];
  if (!text) return;
  const bar = $("#mebisBar");
  $("#mebisBarText").textContent = text;
  bar.hidden = false;
  $("#mebisBarClose").onclick = () => { bar.hidden = true; };
}
// Verbindung zu mebis und Stand aus cmi.suspend_data, bevor der Stand geladen wird; im mebis-Modus liest und schreibt
// store.load/store.save nur über den Adapter der Sitzung (kein localStorage)
const sitzung = MEBIS ? await scorm.start({ win: window, boxIds: boxIds(PACKS), melde: mebisLeiste }) : undefined;
if (sitzung) store.useStorage(sitzung.storage);
// Jahrgang aus dem Lernpaket (data-klasse, Teil des Lehrkraft-Links nach #): nur eine gültige Einstellung, sonst null
const paketKlasse = (() => {
  if (!MEBIS) return null;
  const k = parseLink(document.documentElement.dataset.klasse || "", PACKS);
  return k && !k.keine ? k : null;
})();
// lehrkraft: Seite „Für Lehrkräfte“ (Welle 11, Schritt 12), nur über #lehrkraft, ohne Reiter in der unteren Leiste;
// sichern: Reiter „Sichern“ (Welle 15 G) mit der Karte „Fortschritt sichern“, ohne Angabe in der Adresszeile wie die anderen Reiter
const VIEWS = { home, practice, learn, blitz, stats, sichern, lehrkraft };
const TEACHER_HASH = "#lehrkraft";
let view = "home";

// Gemeinsamer Kontext für alle Ansichten. ctx.state wird beim Zurücksetzen ersetzt,
// deshalb lesen die Ansichten den Zustand immer über ctx.state.
const ctx = {
  // Stufen ohne Hilfen für die einmalige Umstellung „wiederholen“ (Karteikasten, repeat.js)
  state: store.load(undefined, new Date(), boxIds(PACKS)),
  save: () => store.save(ctx.state),
  // nach einer beendeten Runde (Ergebniskarte) einmal je Sitzung dauerhaften Speicher anfragen, sobald eine Aufgabe
  // beantwortet ist (Welle 15 D, Korrektur C4: nicht mitten in der Runde; nicht abgewartet, keine Anzeige)
  roundDone: () => { sichern.persistAfterRound(ctx.state, navigator); },
  show,
  renderTop,
  packs: PACKS,
  // mebis-Modus (Welle 15 F): Sitzung und Jahrgang des Lernpakets für „Sichern“ und die Statistik, sonst null
  mebis: MEBIS ? { sitzung, klasse: paketKlasse } : null,
};

function renderTop() {
  $("#xpVal").textContent = ctx.state.xp;
  $("#streakVal").textContent = ctx.state.dayStreak;
  $("#muteBtn").textContent = ctx.state.muted ? "🔇" : "🔊";
  audio.setMuted(ctx.state.muted);
}

// Ansichten mit „← Start“ in der Kopfleiste (Welle 15 B, Entscheidung Sandra 08.12.2026)
const BACK_VIEWS = ["practice", "learn"];

// arg (optional) geht an render der Ansicht, z. B. { tab } für „Lernen“ (Welle 11, Schritt 2)
function show(v, arg) {
  if (!VIEWS[v]) v = "home";
  // Laufende Runden beenden, bevor die Ansicht wechselt
  practice.stop();
  blitz.stop();
  stopDemos();
  // geplante Klänge (Welle 14: Abspielknöpfe der Lerntafeln) enden mit der Ansicht
  audio.stopAll();
  view = v;
  // Wer die Seite „Für Lehrkräfte“ verlässt, verliert die Angabe in der Adresszeile (sonst löste der Textlink
  // „Für Lehrkräfte“ beim nächsten Mal kein hashchange aus)
  if (v !== "lehrkraft" && location.hash === TEACHER_HASH) history.replaceState(null, "", location.pathname + location.search);
  Object.keys(VIEWS).forEach((x) => { $("#view-" + x).hidden = x !== v; });
  document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("on", t.dataset.view === v));
  // „← Start“ in der Kopfleiste nur in Üben und Lernen, dort statt des Logos (Welle 15 B)
  const back = BACK_VIEWS.includes(v);
  $("#backBtn").hidden = !back; $(".logo").hidden = back;
  VIEWS[v].render(arg);
  window.scrollTo({ top: 0 });
}

document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => show(t.dataset.view)));
// „← Start“ oben in Üben und Lernen (Welle 15 B, Entscheidung Sandra 08.12.2026): wie „Start“ unten – eine laufende
// Runde endet ohne Nachfrage (show beendet Runde, Vorführungen und Klänge)
// Danach Fokus auf „Weiter üben“ (der Knopf selbst wird versteckt, sonst landete der Fokus auf body; Prüfung 15 B, C3)
document.querySelectorAll("[data-back]").forEach((b) => b.addEventListener("click", () => { show("home"); $("#homeContinue").focus(); }));

$("#muteBtn").addEventListener("click", () => {
  ctx.state.muted = !ctx.state.muted;
  // Ton aus beendet auch laufende Planungen (audio.setMuted, Welle 14: Hörstufen, Vorführungen, Abspielknöpfe)
  audio.setMuted(ctx.state.muted);
  ctx.save(); renderTop();
});

// Tastatur: an die aktive Ansicht weitergeben (ohne Strg, Alt, Cmd)
document.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  // offene Bestätigung (Jahrgang, Sicherung laden) oder großer QR-Code: Tasten gehören dem Dialog
  if ($("#klasseDialog").open || $("#qrBig").open || $("#sicherungDialog").open) return;
  const v = VIEWS[view];
  if (v && v.handleKey) v.handleKey(e);
});

/* ---------- Offline-Cache und Updates ---------- */

// true, sobald du „Neu laden“ getippt hast; nur dann lädt controllerchange die Seite neu
// (bei der ersten Installation übernimmt der Worker per clients.claim ebenfalls, ohne Neuladen)
let updateRequested = false;

// Hinweis „Neue Version verfügbar“: Ein neuer Service Worker wartet, bis du „Neu laden“ tippst.
// Erst dann übernimmt er (SKIP_WAITING), und die Seite lädt einmal neu.
function showUpdate(reg) {
  const bar = $("#updateBar");
  bar.hidden = false;
  $("#updateLater").onclick = () => { bar.hidden = true; };
  $("#updateReload").onclick = () => {
    updateRequested = true;
    if (reg.waiting) reg.waiting.postMessage({ type: "SKIP_WAITING" });
    else location.reload(); // der neue Worker ist schon aktiv
  };
}

function watchUpdates(reg) {
  // Beim Öffnen wartet schon ein neuer Worker (zum Beispiel aus einem früheren Besuch)
  if (reg.waiting && navigator.serviceWorker.controller) showUpdate(reg);
  reg.addEventListener("updatefound", () => {
    const sw = reg.installing;
    if (!sw) return;
    sw.addEventListener("statechange", () => {
      // ohne controller ist es die erste Installation: dann gibt es nichts neu zu laden
      if (sw.state === "installed" && navigator.serviceWorker.controller) showUpdate(reg);
    });
  });
  // Wer die App aus dem Hintergrund zurückholt, bekommt so ebenfalls das Update
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") reg.update().catch(() => {});
  });
}

// Service Worker nur über https oder auf dem eigenen Rechner (localhost); im mebis-Modus nie (Welle 15 F)
if (!MEBIS && "serviceWorker" in navigator && (location.protocol === "https:" || ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname))) {
  let reloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!updateRequested || reloaded) return;
    reloaded = true;
    location.reload();
  });
  const register = () => navigator.serviceWorker.register("./sw.js", { scope: "./" })
    .then(watchUpdates)
    .catch((err) => console.warn("Service Worker nicht registriert:", err));
  if (document.readyState === "complete") register();
  else window.addEventListener("load", register);
}

/* ---------- Jahrgang über den Lehrkraft-Link (Welle 11, Schritt 11) ---------- */

// Die Angabe aus der Adresszeile nehmen (ohne neuen Eintrag im Verlauf und ohne hashchange), damit ein Neuladen
// nicht noch einmal fragt
const clearHash = () => history.replaceState(null, "", location.pathname + location.search);

// Hinweis bei einem Link, der nicht passt (Leiste wie der Update-Hinweis); der Spielstand bleibt unberührt
function showLinkHint() {
  const bar = $("#klasseBar");
  bar.hidden = false;
  $("#klasseBarClose").onclick = () => { bar.hidden = true; };
}

// Bestätigung im Dialog: k ist das Ergebnis von parseLink (Setzen) oder { keine: true } (Entfernen).
// Erst „Übernehmen“ bzw. „Entfernen“ schreibt den Stand – seit Welle 15 E nur über repeat.uebernimmKlasse (setzt bzw.
// entfernt den Jahrgang samt Vorschlag zum Wiederholen und hakt einen neuen oder anderen Vorschlag an); Escape und
// „Nicht …“ lassen alles, wie es war. Hinter den vorhandenen Satz kommt der Zusatz repeat.klasseStoffNote (K6, nur wenn
// sich am Vorschlag etwas ändert). ausAdresse false (Jahrgang aus dem Lernpaket, Welle 15 F): die Adresszeile bleibt.
function askKlasse(k, ausAdresse = true) {
  const dlg = $("#klasseDialog"), old = ctx.state.klasse;
  const remove = !!k.keine;
  $("#klasseTitle").textContent = remove ? "Jahrgang entfernen?" : "Einstellung deiner Lehrkraft übernehmen?";
  $("#klasseWhat").textContent = remove ? "" : klasseText(k);
  $("#klasseWhat").hidden = remove;
  // J-B9 (Korrektur nach der Prüfung Welle 11): sagen, was die Startseite dann zeigt und bis wohin alles offen ist
  const zusatz = klasseStoffNote(ctx.state, PACKS, k);
  $("#klasseNote").textContent = [remove ? "Dein Fortschritt bleibt, es schließt sich nichts."
    : `Die Startseite zeigt dir dann, was in Jahrgang ${k.jahrgang} dran ist. Alle Stufen bis dahin sind sofort offen. Dein Fortschritt bleibt, es schließt sich nichts.`,
  zusatz].filter(Boolean).join(" ");
  $("#klasseBisher").textContent = old ? `Bisher: ${klasseText(old)}.` : "";
  $("#klasseBisher").hidden = !old;
  $("#klasseYes").textContent = remove ? "Entfernen" : "Übernehmen";
  $("#klasseNo").textContent = remove ? "Nicht entfernen" : "Nicht übernehmen";
  dlg.returnValue = "";
  dlg.onclose = () => {
    if (ausAdresse) clearHash();
    if (dlg.returnValue !== "ja") return;
    uebernimmKlasse(ctx.state, PACKS, k);
    ctx.save();
    show("home");
  };
  // schon offen (zweiter Link bei offener Frage): nur der Inhalt wechselt. Kein close() – dessen Ereignis käme
  // verspätet und nähme die neue Angabe aus der Adresszeile, bevor geantwortet ist
  if (!dlg.open) dlg.showModal();
  $("#klasseYes").focus();
}

// Beim Start und bei hashchange: #klasse=… (bzw. eine Angabe mit zweig oder dran) prüfen
function readKlasseLink() {
  if (!isKlasseLink(location.hash)) return;
  const k = parseLink(location.hash, PACKS);
  if (!k) { clearHash(); showLinkHint(); return; }
  // dieselbe Einstellung ist schon gesetzt bzw. es gibt nichts zu entfernen: nicht fragen
  if (k.keine ? !ctx.state.klasse : sameKlasse(k, ctx.state.klasse)) { clearHash(); return; }
  askKlasse(k);
}

// #lehrkraft öffnet die Seite „Für Lehrkräfte“; verschwindet die Angabe (Zurück im Browser), geht es zur Startseite
function readViewHash() {
  if (location.hash === TEACHER_HASH) { if (view !== "lehrkraft") show("lehrkraft"); }
  else if (view === "lehrkraft" && !isKlasseLink(location.hash)) show("home");
}

window.addEventListener("hashchange", () => { readViewHash(); readKlasseLink(); });

/* ---------- Start ---------- */
audio.setMuted(ctx.state.muted);
// Ton nach dem Hintergrund wieder anwerfen (Korrektur iPhone, 10.12.2026: iOS „interrupted“)
audio.wachHalten(document, window);
Object.values(VIEWS).forEach((v) => v.init(ctx));
show(location.hash === TEACHER_HASH ? "lehrkraft" : "home");
if (sitzung) {
  // Schreiben beim Verlassen der Seite, Terminate, Neuladen aus dem Zwischenspeicher (scorm.js)
  sitzung.verdrahte(window, document);
  mebisLeiste(sitzung.status);
  // „Für Lehrkräfte“ gibt es im Lernpaket nicht (der Link in der Statistik ist versteckt)
  document.querySelectorAll('a[href="#lehrkraft"]').forEach((a) => { (a.closest("p") || a).hidden = true; });
  // Jahrgang aus dem Lernpaket: anders als der gesetzte → derselbe Dialog wie beim Link (Texte unverändert), ohne die
  // Adresszeile; „Nicht übernehmen“ gilt nur für diesen Seitenaufruf (kein neues Feld, beim nächsten Öffnen fragt er wieder)
  if (paketKlasse && !sameKlasse(paketKlasse, ctx.state.klasse)) askKlasse(paketKlasse, false);
}
readKlasseLink();
