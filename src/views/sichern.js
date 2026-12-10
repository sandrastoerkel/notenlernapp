// Reiter „Sichern“ (Welle 15 G, Entscheidung Sandra 10.12.2026): Karte „Fortschritt sichern“ (Welle 15 D) – Sicherung
// als Datei speichern und laden (mit Dialog „Sicherung laden?“), Tipp „Zum Home-Bildschirm“, Bitte um dauerhaften
// Speicher; im mebis-Modus (Welle 15 F, AP 3) eigener Satz, kein Home-Tipp, kein dauerhafter Speicher. Bis Welle 15 G
// stand das in der Statistik (src/views/stats.js); Texte, IDs und Abläufe sind dieselben geblieben.
import { boxIds } from "../repeat.js";
import {
  backupText, backupName, readBackup, mergeImport, summary, homeTip, saveFile, askPersist, msgFor, dlgDatei, dlgGeraet,
  MAX_BYTES, MSG_ERSTELLT, MSG_GELADEN, MSG_KEINE, SICHERN_TITEL, SICHERN_TEXT, BTN_SPEICHERN, BTN_LADEN,
  DLG_TITEL, DLG_ERSETZT, DLG_LADEN, DLG_NICHT, DLG_ERSETZT_MEBIS, dlgMebis,
} from "../sicherung.js";
import { schreibbar } from "../scorm.js";

const $ = (s) => document.querySelector(s);
let ctx = null;

/* ---------- mebis-Modus (Welle 15 F, AP 3; Texte freigegeben 09.12.2026, PLAN Welle 15 F „Texte“) ---------- */

// mebis-Modus: { sitzung, klasse } aus app.js (ctx.mebis), sonst null (Web-Version: alles wie vorher)
let mebis = null;
// Karte „Fortschritt sichern“, nur wenn die App in mebis speichern kann (Status ok/leer)
export const SICHERN_TEXT_MEBIS = "Dein Fortschritt wird in mebis gespeichert, in diesem Kurs. Speichere am Schuljahresende eine Sicherung als Datei – damit kannst du ihn später weiter nutzen.";
// Kann die App in mebis speichern? (im mebis-Modus mit Status ok/leer; die Sitzung kann während der Seite auf „fehler“
// wechseln, wenn ein Stand zu groß wird – deshalb bei jedem render neu gefragt)
const mebisSpeichert = () => !!mebis && !!mebis.sitzung && schreibbar(mebis.sitzung.status);

/* ---------- Abläufe ohne DOM (Welle 15 D, AP 2; getestet in test/views/stats.test.js, Abschnitt Welle 15 D) ---------- */

// „Sicherung speichern“: Datei über saveFile (Teilen-Blatt oder Download); Meldung „Sicherung erstellt: …“ nur, wenn die
// Datei geteilt oder heruntergeladen wurde – nach einem Abbruch im Teilen-Blatt (und ohne Weg) bleibt es still ("").
// Der Stand wird nur gelesen.
export async function backupSave(state, { now = new Date(), save = saveFile, nav = globalThis.navigator, doc = globalThis.document } = {}) {
  const name = backupName(now);
  const weg = await save(backupText(state, now), name, { nav, doc });
  return weg === "teilen" || weg === "download" ? MSG_ERSTELLT(name) : "";
}

// Gewählte Datei prüfen und lesen (noch nichts laden): zu groß, nicht lesbar oder keine Sicherung → { msg } (Meldung,
// der Stand bleibt); sonst { stand, datei, geraet } mit den beiden Zeilen des Dialogs (Sicherung gegen dieses Gerät).
// file.size wird vor dem Lesen gegen MAX_BYTES geprüft. Rein bis auf file.text(); state wird nur gelesen.
// inMebis (Welle 15 F): Zeile „In mebis: …“ statt „Auf diesem Gerät: …“ (nur wenn die App in mebis speichert).
export async function backupPick(file, state, packs, now = new Date(), inMebis = false) {
  if (!file) return null;
  if (!(file.size <= MAX_BYTES)) return { msg: MSG_KEINE };
  let text;
  try { text = await file.text(); } catch (e) { return { msg: MSG_KEINE }; }
  const r = readBackup(text, boxIds(packs), now);
  if (!r.ok) return { msg: msgFor(r.grund) };
  return { stand: r.stand, datei: dlgDatei(r.tag, summary(r.stand, packs)), geraet: (inMebis ? dlgMebis : dlgGeraet)(summary(state, packs)) };
}

// Antwort im Dialog: nur „Laden“ (returnValue "ja") ergibt den neuen Stand (mergeImport: alles aus der Sicherung, Jahrgang
// des Geräts bleibt, klasseOffen als Maximum); „Nicht laden“, Escape → null (nichts ändert sich).
export const backupAnswer = (returnValue, device, stand) => (returnValue === "ja" && stand ? mergeImport(device, stand) : null);

// Dauerhaften Speicher anfragen (Korrektur nach der Prüfung, C4, 09.12.2026): nicht mitten in einer Runde (Firefox fragt
// dort selbst nach), sondern erst (a) nach einer beendeten Runde, wenn schon eine Aufgabe beantwortet ist
// (persistAfterRound, app.js ctx.roundDone: Ergebniskarte von Üben, gemischten Runden und Blitz), oder (b) beim Tippen auf
// „Sicherung speichern“ (persistOnBackup) – was zuerst kommt; askPersist fragt höchstens einmal je Sitzung. Nie beim
// ersten Öffnen. Nicht abgewartet (die Antwort des Browsers ändert nichts an der App). true, wenn askPersist aufgerufen
// wurde. Im mebis-Modus nie (Welle 15 F: kein persist(), der Stand liegt in mebis, nicht im Browser): dann false.
const frage = (nav, ask) => {
  try { Promise.resolve(ask(nav)).catch(() => {}); } catch (e) { /* der Browser entscheidet; nichts zu tun */ }
  return true;
};
export function persistAfterRound(state, nav = globalThis.navigator, ask = askPersist) {
  if (mebis || !(state && state.answered > 0)) return false;
  return frage(nav, ask);
}
export const persistOnBackup = (nav = globalThis.navigator, ask = askPersist) => (mebis ? false : frage(nav, ask));

/* ---------- Ansicht ---------- */

// Gelesener Stand, der auf die Antwort im Dialog wartet (null ohne offene Frage)
let pending = null;
const setMsg = (t) => { $("#sBackupMsg").textContent = t; };

// Texte der Karte und des Dialogs aus src/sicherung.js (index.html trägt dieselben, ein Test prüft die Gleichheit)
function backupTexts() {
  $("#sSichernTitel").textContent = SICHERN_TITEL;
  $("#sSichernText").textContent = SICHERN_TEXT;
  $("#sBackup").textContent = BTN_SPEICHERN;
  $("#sRestore").textContent = BTN_LADEN;
  $("#sicherungTitle").textContent = DLG_TITEL;
  $("#sicherungNote").textContent = DLG_ERSETZT;
  $("#sicherungYes").textContent = DLG_LADEN;
  $("#sicherungNo").textContent = DLG_NICHT;
}

// Knöpfe und Dialog einmal in init verdrahten (render baut sie nicht neu)
function initBackup() {
  backupTexts();
  $("#sBackup").addEventListener("click", async () => {
    setMsg("");
    // erst die Datei (das Teilen-Blatt braucht den Klick), dann die Bitte um dauerhaften Speicher (C4; ctx.askPersist
    // nur in Tests, sonst askPersist). Die Reihenfolge ist Vorsicht (Folgekorrektur C-N3): askPersist wartet zuerst auf
    // persisted(), verbraucht den Klick also heute nicht, beide Reihenfolgen gingen. Bleibt so, damit eine spätere
    // Änderung an askPersist (z. B. persist() ohne vorheriges await) dem Teilen-Blatt den Klick nicht nimmt; ein Test
    // verlangt, dass nav.share vor dem ersten persisted() startet.
    const p = backupSave(ctx.state);
    persistOnBackup(globalThis.navigator, ctx.askPersist);
    const msg = await p;
    if (msg) setMsg(msg);
  });
  $("#sRestore").addEventListener("click", () => { setMsg(""); $("#sFile").click(); });
  $("#sFile").addEventListener("change", async () => {
    const input = $("#sFile");
    const file = input.files && input.files[0];
    // dieselbe Datei soll ein zweites Mal wählbar sein (sonst kein change)
    input.value = "";
    const inMebis = mebisSpeichert();
    const r = await backupPick(file, ctx.state, ctx.packs, new Date(), inMebis);
    if (!r) return;
    if (r.msg) { setMsg(r.msg); return; }
    pending = r.stand;
    $("#sicherungDatei").textContent = r.datei;
    $("#sicherungGeraet").textContent = r.geraet;
    // mebis-Modus: „Dein Fortschritt in mebis wird …“ nur, wenn die App in mebis speichert; sonst der Satz der Web-Version
    if (mebis) $("#sicherungNote").textContent = inMebis ? DLG_ERSETZT_MEBIS : DLG_ERSETZT;
    const dlg = $("#sicherungDialog");
    dlg.returnValue = "";
    if (!dlg.open) dlg.showModal();
    // Fokus auf „Nicht laden“: Enter ersetzt nichts aus Versehen
    $("#sicherungNo").focus();
  });
  $("#sicherungDialog").addEventListener("close", () => {
    const stand = pending;
    pending = null;
    const neu = backupAnswer($("#sicherungDialog").returnValue, ctx.state, stand);
    if (!neu) return;
    ctx.state = neu;
    ctx.save();
    render();
    setMsg(MSG_GELADEN);
  });
}

export function init(c) {
  ctx = c;
  mebis = c.mebis || null;
  initBackup();
}

export function render() {
  // alte Meldung weg; Tipp „Zum Home-Bildschirm“ nur auf iPhone/iPad im Browser (im mebis-Modus nie)
  setMsg("");
  const tip = mebis ? "" : homeTip(globalThis.navigator, globalThis.window);
  $("#sHomeTip").textContent = tip;
  $("#sHomeTip").hidden = !tip;
  // mebis-Modus: Text der Karte nur, wenn die App in mebis speichert (sonst stimmte weder dieser noch der Satz der
  // Web-Version „nur auf diesem Gerät im Browser“; die Leiste sagt, was los ist)
  if (mebis) {
    const speichert = mebisSpeichert();
    $("#sSichernText").textContent = speichert ? SICHERN_TEXT_MEBIS : "";
    $("#sSichernText").hidden = !speichert;
  }
  // nach „Laden“ stehen neue Werte in der Kopfzeile (XP, Tage in Folge)
  ctx.renderTop();
}
