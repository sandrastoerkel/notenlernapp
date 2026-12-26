// Sicherungsdatei (Welle 15 D, F10 a): Fortschritt als Datei speichern und wieder laden, Hinweis „Zum Home-Bildschirm“
// auf iPhone/iPad, einmal je Sitzung dauerhaften Speicher anfragen. Rein bis auf saveFile und askPersist, die navigator
// und document übergeben bekommen; nur store.load/store.save greifen auf localStorage zu (bleibt so). Die Datei verlässt
// das Gerät nur, wenn die Schülerin sie selbst speichert oder teilt. Neue Felder seit der ersten Fassung: Welle 16 neuer
// Marker „schritte-neu“ (Format 2); Welle 15 E Unterfeld klasse.stoff (Format 3); Welle Liedanfänge neues Feld lieder
// oben im Stand (eigene Liedbeispiele, Format 4).
import {
  today, fromSaved, fresh, MIGRATION_INTERVALLE, MIGRATION_TONLEITERN, MIGRATION_NOTENWERTE, MIGRATION_NOTEN,
  MIGRATION_DREIKLANG, MIGRATION_SCHRITTE, MIGRATION_WIEDERHOLEN, ZAEHLER_MAX, SEK_MAX,
} from "./store.js";
import { FENSTER, ZEIT_DECKEL } from "./adapt.js";
import { VZ_MIN, VZ_MAX } from "./klasse.js";
import { SPRUCH_MAX } from "./sprueche.js";
import { PLATZ_ID, LIED_MAX, LIED_JE_PLATZ, zeichenOk } from "./lieder.js";

// Dateiform { app, art, format, gespeichert, tag, stand } (PLAN, Welle 15 D, „Genaue Formen“)
// Format 2 seit Welle 16 (neuer Marker "schritte-neu", neue Bedeutung der Tonleitern-IDs): Eine App vor Welle 16 meldet
// bei einer Datei mit Format 2 „neuere Version“ (statt „keine Sicherung“ wegen des unbekannten Markers oder, ohne
// Marker, einer falschen Umstellung der Tonleitern-IDs). Dateien mit Format 1 lädt diese App weiter.
// Format 3 seit Welle 15 E (Unterfeld klasse.stoff, Vorschlag der Lehrkraft zum Wiederholen; PLAN Welle 15 E, 3.2): Eine
// App mit Format 2 lehnt klasse.stoff als „keine Sicherung“ ab; mit Format 3 meldet sie „neuere Version“. Kein neuer
// Marker (MARKER_AB_FORMAT bleibt). Dateien mit Format 1 und 2 lädt diese App weiter; die Form von klasse.stoff gilt für
// alle Formate (eine Datei mit Format 2 und klasse.stoff lädt).
// Format 4 seit Welle Liedanfänge (neues Feld lieder oben im Stand, eigene Liedbeispiele; PLAN Welle Liedanfänge,
// Abschnitt 6): Eine App mit Format 3 lehnt das Feld als „keine Sicherung“ ab; mit Format 4 meldet sie „neuere
// Version“. Kein neuer Marker (MARKER_AB_FORMAT bleibt). Dateien mit Format 1 bis 3 lädt diese App weiter; die Form von
// lieder gilt für alle Formate (wie bei klasse.stoff).
export const SICHERUNG_APP = "notenheld";
export const SICHERUNG_ART = "sicherung";
export const SICHERUNG_FORMAT = 4;
// Ab welchem Format ein Marker im Stand stehen muss (Welle 16, C4): Eine App mit Format 2 schreibt nur umgestellte
// Stände (fresh() trägt den Marker). Fehlt er in einer Datei mit Format ≥ 2, ist sie keine Sicherung dieser App
// (sonst würde fromSaved schon neu nummerierte IDs ein zweites Mal verschieben).
export const MARKER_AB_FORMAT = Object.freeze({ 2: MIGRATION_SCHRITTE });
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

// Sicherung laden im mebis-Modus (Welle 15 F, AP 3; freigegeben 09.12.2026, PLAN Welle 15 F „Texte“): der Dialog nennt
// statt des Geräts den Stand in mebis – nur, wenn die App in mebis speichern kann (Status ok/leer, views/stats.js)
export const DLG_ERSETZT_MEBIS = "Dein Fortschritt in mebis wird durch die Sicherung ersetzt.";
export const dlgMebis = (sum) => `In mebis: ${zahlen(sum)}.`;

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

/* ---------- Prüfung des Stands (Korrektur nach der Prüfung, A1/B1/C1, 09.12.2026) ---------- */

// Eine Sicherung kommt aus einer fremden Datei (AirDrop, Messenger). Deshalb wird der ganze Stand streng gegen die
// Felder und Formen geprüft, die die App selbst schreibt (fresh() in store.js, dazu stoff und geuebt aus repeat.js und
// seit Welle Liedanfänge lieder aus lieder.js);
// was nicht passt, macht die ganze Datei zu „keine Sicherung“ (nichts wird bereinigt, nichts geladen). Damit kommen
// weder HTML noch Zahlen außerhalb der Grenzen (starsHtml: 0–3) noch fremde Schlüssel in den Stand.
// Unbekannte Felder oben im Stand: abgelehnt. Seit Welle 1 ist nie ein Feld aus dem Stand verschwunden (git-Verlauf,
// 09.12.2026), echte Stände tragen also keine fremden Felder. Kommt künftig ein Feld dazu, muss es in STAND_FELDER und
// SICHERUNG_FORMAT steigt um 1: dann meldet eine ältere App „neuere Version“ statt „keine Sicherung“. Ein Test
// (Folgekorrektur C-N2) sucht Schreibstellen am Stand im Quelltext (src/**/*.js) und verlangt für jedes gefundene
// Feld einen Eintrag hier und in FELD_OK; er erkennt den Stand nur unter den Namen s, state, ctx.state, hooks.state,
// c.state (und out in mergeImport) – eine Alias-Konstante, ein anderer Parametername oder Object.assign mit einer
// Variablen entgehen ihm. Ein zweiter Test läuft alle Schreibwege durch, die alleSchreibwege() kennt, und verlangt,
// dass STAND_FELDER genau die Felder von fresh() und dieser Schreibwege sind.
export const STAND_FELDER = Object.freeze([...Object.keys(fresh()), "stoff", "geuebt", "lieder"]);
// Höchstwert für best und last je Stufe: Richtige einer normalen Runde (engine.ROUND_LENGTH; hier als Zahl, damit
// dieser Kern nicht vom Rundenablauf abhängt – ein Test prüft die Gleichheit)
export const RUNDE_MAX = 10;
// Fächer des Karteikastens (repeat.FAECHER; ein Test prüft die Gleichheit)
export const FAECHER_MAX = 5;
// Bekannte Marker der Umstellungen (fresh().migrated; ein Test prüft die Gleichheit; seit Welle 16 sieben)
const MARKER = new Set([MIGRATION_INTERVALLE, MIGRATION_TONLEITERN, MIGRATION_NOTENWERTE, MIGRATION_NOTEN,
  MIGRATION_DREIKLANG, MIGRATION_SCHRITTE, MIGRATION_WIEDERHOLEN]);
// Schlüssel, die nie vorkommen dürfen (Prototyp)
const VERBOTEN = new Set(["__proto__", "constructor", "prototype"]);
// Stufen-IDs („noten-3“, „dreiklang-16“, alt „intervalle-5“) und Paket-IDs („noten“, alt „akkorde“)
const STUFE = /^[a-z]+-\d+$/;
const PAKET = /^[a-z]+$/;

const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const zahl = (n) => Number.isSafeInteger(n) && n >= 0;
const zahlBis = (n, max) => zahl(n) && n <= max;
const kommazahl = (n) => typeof n === "number" && Number.isFinite(n) && n >= 0;
// Zähler (Folgekorrektur C-N1): höchstens ZAEHLER_MAX, wie die Schreibwege in store.js sättigen
const zaehler = (n) => zahlBis(n, ZAEHLER_MAX);
const tag = (d) => typeof d === "string" && TAG.test(d);
// Einfaches Objekt, dessen eigene Schlüssel alle erlaubt sind (keyOk) und deren Werte valOk erfüllen
const map = (o, keyOk, valOk) => isPlain(o)
  && Object.keys(o).every((k) => !VERBOTEN.has(k) && keyOk(k) && valOk(o[k]));
// Einfaches Objekt nur mit den Feldern aus felder (je Prüfung), Pflichtfelder müssen da sein
const form = (o, felder, pflicht = []) => isPlain(o)
  && Object.keys(o).every((k) => own(felder, k) && !VERBOTEN.has(k) && felder[k](o[k]))
  && pflicht.every((k) => own(o, k));
const jeder = () => true;

// Eintrag je Stufe (store.recordRound, migrateNoten/migrateDreiklang: Merker offen)
const stufeOk = (e) => form(e, {
  stars: (n) => zahlBis(n, 3), best: (n) => zahlBis(n, RUNDE_MAX), played: zaehler,
  last: (n) => zahlBis(n, RUNDE_MAX), day: tag, offen: (b) => b === true,
}, ["stars", "best", "played"]);
// Eintrag je Aufgabe (store.recordAnswer; ältere Einträge haben nur ok und bad). Grenzen (C-N1): ok, bad ≤ ZAEHLER_MAX,
// timed ≤ ok (timed zählt seit 2a1edc9 nur richtige Antworten, im selben Aufruf wie ok; damit auch timed ≤ ZAEHLER_MAX),
// sec ≤ SEK_MAX, jede Zeit in hsec ≤ ZEIT_DECKEL (hsec kam in caf8d1b zugleich mit dem Deckel, ZEIT_DECKEL war immer
// 10). Nicht geprüft: sec ≤ ZEIT_DECKEL · timed – 2a1edc9 lag ungedeckelt auf main, ein Stand von damals kann mehr tragen.
const noteOk = (e) => form(e, {
  ok: zaehler, bad: zaehler, timed: zahl, sec: (n) => kommazahl(n) && n <= SEK_MAX, last: tag,
  hist: (h) => typeof h === "string" && h.length <= FENSTER && /^[01]*$/.test(h),
  hsec: (a) => Array.isArray(a) && a.length <= FENSTER && a.every((t) => kommazahl(t) && t <= ZEIT_DECKEL),
}) && (e.timed || 0) <= (e.ok || 0);
// Karteikasten (repeat.js: enter, applyReview; store.migrateWiederholen mit zuletzt: null)
const repOk = (e) => form(e, {
  fach: (n) => Number.isSafeInteger(n) && n >= 1 && n <= FAECHER_MAX, faellig: tag, zuletzt: (d) => d === null || tag(d),
}, ["fach", "faellig", "zuletzt"]);
// Merkspruch (sprueche.js waehle, setzeEigen): genau { wahl: n } oder { eigen: "…" } mit höchstens SPRUCH_MAX Zeichen
const spruchOk = (e) => isPlain(e) && Object.keys(e).length === 1
  && form(e, { wahl: zahl, eigen: (t) => typeof t === "string" && t.length <= SPRUCH_MAX });
// Jahrgang (wie store.setKlasse ihn prüft und schreibt): null oder { jahrgang, zweig, dran, vz?, stoff? }; stoff
// (Welle 15 E): nicht leere Liste von Stufen-IDs (setKlasse schreibt das Feld nur mit Vorschlag)
const klasseOk = (k) => k === null || form(k, {
  jahrgang: (j) => Number.isSafeInteger(j) && j >= 5 && j <= 13,
  zweig: (z) => z === null || z === "mug",
  dran: (d) => map(d, (id) => PAKET.test(id), zahl),
  vz: (v) => v === null || (Number.isSafeInteger(v) && v >= VZ_MIN && v <= VZ_MAX),
  stoff: (a) => Array.isArray(a) && a.length > 0 && a.every((id) => typeof id === "string" && STUFE.test(id)),
}, ["jahrgang", "dran"]);

// Eigene Liedbeispiele (Welle Liedanfänge; lieder.fuegeHinzu und entferne): { "<Platz>": ["<Text>", …] } – Schlüssel nur
// Plätze (PLATZ_ID), je Platz 1 bis LIED_JE_PLATZ Texte, jeder 1 bis LIED_MAX Zeichen, ohne nicht erlaubte Zeichen
// (zeichenOk), so, wie fuegeHinzu ihn speichert (NFC, ohne Leerraum am Rand, innen nur einzelne Leerzeichen), in einem
// Platz kein Text zweimal (ohne Groß-/Kleinschreibung). Ein leeres Objekt ist erlaubt (die App schreibt es nicht).
const liedTextOk = (t) => typeof t === "string" && t.length >= 1 && t.length <= LIED_MAX && zeichenOk(t)
  && t === t.normalize("NFC") && t === t.trim() && !/\s\s|[^\S ]/.test(t);
const liederOk = (m) => map(m, (platz) => PLATZ_ID.test(platz), (a) => Array.isArray(a) && a.length >= 1
  && a.length <= LIED_JE_PLATZ && a.every(liedTextOk) && new Set(a.map((t) => t.toLowerCase())).size === a.length);

// Form je Feld des Stands (exportiert nur für den Test C-N2: jedes Feld mit Schreibstelle hat hier einen Eintrag)
export const FELD_OK = Object.freeze({
  xp: zaehler, dayStreak: zaehler, answered: zaehler, correct: zaehler, bestCombo: zaehler, blitzRecord: zaehler,
  lastDay: (d) => d === null || tag(d),
  levels: (m) => map(m, (id) => STUFE.test(id), stufeOk),
  notes: (m) => map(m, jeder, noteOk),
  unlockAll: (b) => typeof b === "boolean", muted: (b) => typeof b === "boolean",
  input: (t) => t === "letters" || t === "keys",
  current: (t) => typeof t === "string" && STUFE.test(t),
  migrated: (a) => Array.isArray(a) && a.every((m) => MARKER.has(m)),
  sprueche: (m) => map(m, (id) => /^[a-z0-9-]+$/.test(id), spruchOk),
  rep: (m) => map(m, (id) => STUFE.test(id), repOk),
  klasse: klasseOk,
  klasseOffen: (m) => map(m, (id) => PAKET.test(id), zahl),
  basics: (m) => map(m, (id) => STUFE.test(id), tag),
  basicsOk: (m) => map(m, (id) => STUFE.test(id), tag),
  stoff: (a) => Array.isArray(a) && a.every((id) => typeof id === "string" && STUFE.test(id)),
  geuebt: (m) => map(m, (id) => STUFE.test(id), tag),
  lieder: liederOk,
});

// Passt der Stand? Nur eigene Schlüssel aus STAND_FELDER, jeder mit seiner Form; levels muss da sein. Fehlende Felder
// sind erlaubt (fromSaved nimmt sie aus fresh(), wie bei load). Dazu correct ≤ answered (C-N1; fehlend gilt als 0 wie
// in fresh()): beide zählen seit der ersten Fassung (2c124df) nur zusammen hoch. Rein.
export const standOk = (stand) => isPlain(stand) && own(stand, "levels")
  && Object.keys(stand).every((k) => STAND_FELDER.includes(k) && own(FELD_OK, k) && FELD_OK[k](stand[k]))
  && (own(stand, "correct") ? stand.correct : 0) <= (own(stand, "answered") ? stand.answered : 0);

// Datei lesen: { ok: true, stand, tag } oder { ok: false, grund: "keine" | "neuer" }. Rein: liest nur text, der Stand
// entsteht neu aus JSON.parse und läuft durch denselben Weg wie store.load (fromSaved: fehlende Felder aus fresh(),
// Marker nur aus der Datei, alle Umstellungen mit boxIds und dem örtlichen Tag von now). Geprüft wird zuerst die Form
// des Rahmens, dann das Format (größer als SICHERUNG_FORMAT → „neuer“, vor dem Stand: ein neueres Format darf einen
// anders gebauten Stand tragen), dann der Stand (standOk, streng), dann die Marker, die ab dem Format der Datei
// dastehen müssen (MARKER_AB_FORMAT, Welle 16), und nach den Umstellungen noch einmal der fertige Stand. tag muss ein Tag "JJJJ-MM-TT" sein (der Dialog nennt ihn); jede Datei von backupText hat einen.
export function readBackup(text, boxIds, now = new Date()) {
  const keine = { ok: false, grund: "keine" };
  if (typeof text !== "string" || text.length > MAX_BYTES) return keine;
  let d;
  try { d = JSON.parse(text); } catch (e) { return keine; }
  if (!isPlain(d) || d.app !== SICHERUNG_APP || d.art !== SICHERUNG_ART) return keine;
  if (!Number.isInteger(d.format) || d.format < 1) return keine;
  if (d.format > SICHERUNG_FORMAT) return { ok: false, grund: "neuer" };
  if (typeof d.tag !== "string" || !TAG.test(d.tag)) return keine;
  if (!standOk(d.stand)) return keine;
  const marker = Array.isArray(d.stand.migrated) ? d.stand.migrated : [];
  for (const [ab, m] of Object.entries(MARKER_AB_FORMAT)) if (d.format >= Number(ab) && !marker.includes(m)) return keine;
  try {
    const s = fromSaved(d.stand, boxIds, now).s;
    return standOk(s) ? { ok: true, stand: s, tag: d.tag } : keine;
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

// Andere Browser auf iPhone/iPad (Chrome, Firefox, Edge, Opera, Google-App, DuckDuckGo) nennen sich im userAgent
// zusätzlich so; der Tipp spricht von Safari (Korrektur nach der Prüfung, C5)
const NICHT_SAFARI = /CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|GSA\/|DuckDuckGo\//;
export const isIosSafari = (nav) => isAppleMobile(nav) && !NICHT_SAFARI.test(nav.userAgent || "");

// Tipp „Zum Home-Bildschirm“ nur in Safari auf iPhone/iPad (nicht in der Home-Bildschirm-App selbst), sonst ""
export const homeTip = (nav, win) => (isIosSafari(nav) && !isStandalone(win) ? HOME_TIPP : "");

// Handy oder Tablet (Korrektur nach der Prüfung, C2): iPhone/iPad (isAppleMobile), sonst navigator.userAgentData.mobile
// oder „Android“/„Mobile“ im userAgent. Ein Mac mit Safari (ohne Touchscreen) ist es nicht.
export function isMobile(nav) {
  if (!nav) return false;
  if (isAppleMobile(nav)) return true;
  if (nav.userAgentData && nav.userAgentData.mobile === true) return true;
  return /Android|Mobile/.test(nav.userAgent || "");
}

// Datei speichern: auf Handy und Tablet (isMobile), wo das Teilen-Blatt Dateien nimmt, über nav.share; Abbruch dort
// bleibt still. Sonst (am Computer immer, auch in Safari auf dem Mac; oder wenn share mit einem anderen Fehler
// scheitert) als Download über Blob und <a download>; die Adresse wird danach wieder freigegeben (later: verzögert, damit
// der Browser den Download noch beginnen kann). Chrome auf Android teilt application/json nicht (canShare false) und lädt
// deshalb herunter. Gibt den Weg zurück: "teilen", "abgebrochen", "download" oder "keiner" (ohne Blob/document).
export async function saveFile(text, name, {
  nav = globalThis.navigator, doc = globalThis.document, BlobCtor = globalThis.Blob, FileCtor = globalThis.File,
  url = globalThis.URL, later = (f) => setTimeout(f, 1000),
} = {}) {
  const type = "application/json";
  if (isMobile(nav) && typeof nav.share === "function" && typeof nav.canShare === "function" && typeof FileCtor === "function") {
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
