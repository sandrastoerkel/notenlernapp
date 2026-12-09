// Sicherungsdatei (Welle 15 D, F10 a): Fortschritt als Datei speichern und wieder laden, Hinweis „Zum Home-Bildschirm“
// auf iPhone/iPad, einmal je Sitzung dauerhaften Speicher anfragen. Rein bis auf saveFile und askPersist, die navigator
// und document übergeben bekommen; nur store.load/store.save greifen auf localStorage zu (bleibt so). Die Datei verlässt
// das Gerät nur, wenn die Schülerin sie selbst speichert oder teilt. Kein neues Spielstand-Feld, kein neuer Marker.
import { today, fromSaved } from "./store.js";

// Dateiform { app, art, format, gespeichert, tag, stand } (PLAN, Welle 15 D, „Genaue Formen“)
export const SICHERUNG_APP = "notenheld";
export const SICHERUNG_ART = "sicherung";
export const SICHERUNG_FORMAT = 1;
// Obergrenze für den Text der Datei (Zeichen; ein Zeichen ist in UTF-8 mindestens ein Byte, die Grenze hält also auch
// für Bytes). Ein echter Stand hat wenige Kilobyte; die Ansicht kann file.size schon vor dem Lesen gegen sie prüfen.
export const MAX_BYTES = 2_000_000;

/* ---------- Texte (freigegeben 09.12.2026, PLAN Welle 15 D „Texte“) ---------- */
export const SICHERN_TITEL = "Fortschritt sichern";
export const SICHERN_TEXT = "Dein Fortschritt wird nur auf diesem Gerät im Browser gespeichert. Speichere ab und zu eine Sicherung als Datei. Damit holst du ihn auf ein anderes Gerät oder nach dem Löschen zurück.";
export const BTN_SPEICHERN = "Sicherung speichern";
export const BTN_LADEN = "Sicherung laden";
export const MSG_ERSTELLT = (name) => `Sicherung erstellt: ${name}`;
export const MSG_GELADEN = "Sicherung geladen.";
export const MSG_KEINE = "Diese Datei ist keine Sicherung von Notenheld.";
export const MSG_NEUER = "Diese Sicherung stammt aus einer neueren Version von Notenheld. Lade die App neu und versuche es noch einmal.";
export const DLG_TITEL = "Sicherung laden?";
export const DLG_ERSETZT = "Dein Fortschritt auf diesem Gerät wird durch die Sicherung ersetzt.";
export const DLG_LADEN = "Laden";
export const DLG_NICHT = "Nicht laden";
export const HOME_TIPP = "Tipp für iPhone und iPad: Tippe in Safari auf „Teilen“ → „Zum Home-Bildschirm“. Safari kann den Fortschritt löschen, wenn du die Seite 7 Tage nicht öffnest – in der App auf dem Home-Bildschirm nicht. Die App fängt aber leer an: Speichere hier eine Sicherung und lade sie dort.";

// Meldung zu einem Fehlschlag von readBackup ("neuer" → neuere Version, sonst „keine Sicherung“)
export const msgFor = (grund) => (grund === "neuer" ? MSG_NEUER : MSG_KEINE);

// "2026-12-09" → „09.12.2026“ (TT.MM.JJJJ wie im Plan)
export function datumText(tag) {
  const [y, m, d] = String(tag).split("-");
  return `${d}.${m}.${y}`;
}

// „n Sterne, m Aufgaben“ (bei 1: „1 Stern“, „1 Aufgabe“); zwischen Zahl und Wort ein geschütztes Leerzeichen, damit
// die Dialogzeile bei 320 px nicht zwischen „5“ und „Sterne“ umbricht (AP 3)
const anzahl = (n, eins, viele) => `${n}\u00a0${n === 1 ? eins : viele}`;
const zahlen = (sum) => `${anzahl(sum.sterne, "Stern", "Sterne")}, ${anzahl(sum.aufgaben, "Aufgabe", "Aufgaben")}`;
// Dialogzeilen: „Sicherung vom TT.MM.JJJJ: n Sterne, m Aufgaben.“ und „Auf diesem Gerät: n Sterne, m Aufgaben.“
export const dlgDatei = (tag, sum) => `Sicherung vom ${datumText(tag)}: ${zahlen(sum)}.`;
export const dlgGeraet = (sum) => `Auf diesem Gerät: ${zahlen(sum)}.`;

/* ---------- Datei schreiben und lesen (rein) ---------- */

const isPlain = (o) => o !== null && typeof o === "object" && !Array.isArray(o);
const TAG = /^\d{4}-\d{2}-\d{2}$/;

// Inhalt der Datei: Kopie des Stands (stand teilt nichts mit state), gespeichert als ISO-Zeit, tag als örtlicher Tag
export function backupOf(state, now = new Date()) {
  return {
    app: SICHERUNG_APP, art: SICHERUNG_ART, format: SICHERUNG_FORMAT,
    gespeichert: now.toISOString(), tag: today(now),
    stand: JSON.parse(JSON.stringify(state)),
  };
}

// Text der Datei (kompakt, ohne Einrückung)
export const backupText = (state, now = new Date()) => JSON.stringify(backupOf(state, now));

// „notenheld-sicherung-JJJJ-MM-TT.json“ (örtlicher Tag über store.today)
export const backupName = (now = new Date()) => `notenheld-sicherung-${today(now)}.json`;

// Datei lesen: { ok: true, stand, tag } oder { ok: false, grund: "keine" | "neuer" }. Rein: liest nur text, der Stand
// entsteht neu aus JSON.parse und läuft durch denselben Weg wie store.load (fromSaved: fehlende Felder aus fresh(),
// Marker nur aus der Datei, alle Umstellungen mit boxIds und dem örtlichen Tag von now). Geprüft wird zuerst die Form
// des Rahmens, dann das Format (größer als SICHERUNG_FORMAT → „neuer“, vor dem Stand: ein neueres Format darf einen
// anders gebauten Stand tragen), dann der Stand (einfaches Objekt mit levels als einfaches Objekt). tag muss ein Tag
// "JJJJ-MM-TT" sein (der Dialog nennt ihn); jede Datei von backupText hat einen.
export function readBackup(text, boxIds, now = new Date()) {
  const keine = { ok: false, grund: "keine" };
  if (typeof text !== "string" || text.length > MAX_BYTES) return keine;
  let d;
  try { d = JSON.parse(text); } catch (e) { return keine; }
  if (!isPlain(d) || d.app !== SICHERUNG_APP || d.art !== SICHERUNG_ART) return keine;
  if (!Number.isInteger(d.format) || d.format < 1) return keine;
  if (d.format > SICHERUNG_FORMAT) return { ok: false, grund: "neuer" };
  if (typeof d.tag !== "string" || !TAG.test(d.tag)) return keine;
  if (!isPlain(d.stand) || !isPlain(d.stand.levels)) return keine;
  try {
    return { ok: true, stand: fromSaved(d.stand, boxIds, now).s, tag: d.tag };
  } catch (e) { return keine; }
}

// Neuer Stand nach „Laden“ (Sandra, 09.12.2026): alles aus der Sicherung; der Jahrgang des Geräts bleibt, wenn einer
// gesetzt ist, sonst der aus der Datei; die Hochwassermarke klasseOffen je Paket als Maximum aus beiden (nie kleiner als
// auf dem Gerät, damit keine über den Jahrgang geöffnete Stufe zugeht). Verändert weder device noch stand.
export function mergeImport(device, stand) {
  const out = JSON.parse(JSON.stringify(stand));
  const dev = device || {};
  if (isPlain(dev.klasse)) out.klasse = JSON.parse(JSON.stringify(dev.klasse));
  const m = isPlain(out.klasseOffen) ? out.klasseOffen : {};
  for (const [id, n] of Object.entries(isPlain(dev.klasseOffen) ? dev.klasseOffen : {})) {
    if (!Number.isInteger(n) || n <= 0) continue;
    if (!(Number.isInteger(m[id]) && m[id] >= n)) m[id] = n;
  }
  out.klasseOffen = m;
  return out;
}

// Sterne und Aufgaben für den Dialog: Sterne wie die Kachel „Sterne“ der Statistik (views/stats.js
// starsTotal(levelGroups(…)): Summe von stars über die Stufen der Pakete, Einträge ohne passende Stufe zählen nicht;
// hier nachgerechnet, damit der Kern nicht von einer Ansicht abhängt – ein Test prüft die Gleichheit), Aufgaben =
// answered.
export function summary(state, packs) {
  const st = (state && state.levels) || {};
  let sterne = 0;
  for (const p of packs) for (const l of p.levels) sterne += (st[l.id] || {}).stars || 0;
  return { sterne, aufgaben: (state && state.answered) || 0 };
}

/* ---------- Gerät: Home-Tipp, Speichern, dauerhafter Speicher ---------- */

// iPhone, iPad, iPod; iPadOS meldet sich wie ein Mac („MacIntel“), hat aber einen Touchscreen
export function isAppleMobile(nav) {
  if (!nav) return false;
  return /iPhone|iPad|iPod/.test(nav.userAgent || "") || (nav.platform === "MacIntel" && nav.maxTouchPoints > 1);
}

// Läuft die Seite als App vom Home-Bildschirm? (display-mode standalone; ältere iOS: navigator.standalone)
export function isStandalone(win) {
  if (!win) return false;
  try {
    if (typeof win.matchMedia === "function" && win.matchMedia("(display-mode: standalone)").matches) return true;
  } catch (e) { /* ohne matchMedia weiter */ }
  return !!(win.navigator && win.navigator.standalone === true);
}

// Tipp „Zum Home-Bildschirm“ nur auf iPhone/iPad im Browser (nicht in der Home-Bildschirm-App selbst), sonst ""
export const homeTip = (nav, win) => (isAppleMobile(nav) && !isStandalone(win) ? HOME_TIPP : "");

// Datei speichern: wo das Teilen-Blatt Dateien nimmt (iPhone, iPad, Android), über nav.share; Abbruch dort bleibt still.
// Sonst (oder wenn share mit einem anderen Fehler scheitert) als Download über Blob und <a download>; die Adresse wird
// danach wieder freigegeben (later: verzögert, damit der Browser den Download noch beginnen kann). Gibt den Weg zurück:
// "teilen", "abgebrochen", "download" oder "keiner" (ohne Blob/document).
export async function saveFile(text, name, {
  nav = globalThis.navigator, doc = globalThis.document, BlobCtor = globalThis.Blob, FileCtor = globalThis.File,
  url = globalThis.URL, later = (f) => setTimeout(f, 1000),
} = {}) {
  const type = "application/json";
  if (nav && typeof nav.share === "function" && typeof nav.canShare === "function" && typeof FileCtor === "function") {
    let files = null;
    try {
      const f = [new FileCtor([text], name, { type })];
      if (nav.canShare({ files: f })) files = f;
    } catch (e) { files = null; }
    if (files) {
      try {
        await nav.share({ files });
        return "teilen";
      } catch (e) {
        if (e && e.name === "AbortError") return "abgebrochen";
      }
    }
  }
  if (!doc || typeof BlobCtor !== "function" || !url) return "keiner";
  const href = url.createObjectURL(new BlobCtor([text], { type }));
  const a = doc.createElement("a");
  a.href = href;
  a.download = name;
  a.hidden = true;
  doc.body.appendChild(a);
  a.click();
  a.remove();
  later(() => url.revokeObjectURL(href));
  return "download";
}

// Einmal je Sitzung dauerhaften Speicher anfragen (der Browser entscheidet; keine Anzeige, keine Zusage). Nur wenn
// nav.storage.persist da ist und persisted() false liefert; Fehler werden geschluckt. merker hält „schon gefragt“ (je
// Modul-Instanz, für Tests übergebbar) und wird vor dem ersten await gesetzt, damit zwei schnelle Aufrufe nur einmal
// fragen. true, wenn persist() aufgerufen wurde.
const SITZUNG = { gefragt: false };
export async function askPersist(nav, merker = SITZUNG) {
  if (merker.gefragt) return false;
  merker.gefragt = true;
  try {
    const st = nav && nav.storage;
    if (!st || typeof st.persist !== "function" || typeof st.persisted !== "function") return false;
    if ((await st.persisted()) !== false) return false;
    await st.persist();
    return true;
  } catch (e) { return false; }
}
