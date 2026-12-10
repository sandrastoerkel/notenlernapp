// Statistik: Kacheln, Notenkarte, schwache Noten, Ergebnisse je Stufe (nach Paketen), Fortschritt sichern (Welle 15 D),
// Zurücksetzen; im mebis-Modus (Welle 15 F, AP 3) eigene Texte, kein Home-Tipp, kein dauerhafter Speicher
import { reset, accuracy, today } from "../store.js";
import { starsHtml, keepTogether } from "../engine.js";
import { gName, helm } from "../music.js";
import { staffSvg, noteSvg } from "../staff.js";
import { status, recent, MIN_ANTWORTEN, QUOTE_SICHER, LANGSAM_SEK, FENSTER } from "../adapt.js";
import { HEAT_NOTES, statKey } from "../packs/noten.js";
import { inBox, dayText, FAECHER, ABSTAENDE, practiced } from "../repeat.js";
import { klasseText, sameKlasse } from "../klasse.js";
import { boxIds } from "../repeat.js";
import {
  backupText, backupName, readBackup, mergeImport, summary, homeTip, saveFile, askPersist, msgFor, dlgDatei, dlgGeraet,
  MAX_BYTES, MSG_ERSTELLT, MSG_GELADEN, MSG_KEINE, SICHERN_TITEL, SICHERN_TEXT, BTN_SPEICHERN, BTN_LADEN,
  DLG_TITEL, DLG_ERSETZT, DLG_LADEN, DLG_NICHT, DLG_ERSETZT_MEBIS, dlgMebis,
} from "../sicherung.js";
import { schreibbar } from "../scorm.js";

const $ = (s) => document.querySelector(s);
let ctx = null;

/* ---------- Reine Hilfsfunktionen (ohne DOM, getestet in test/views/stats.test.js) ---------- */

// Schwache Einträge aus state.notes ({ key: { ok, bad } }): nur mit bad > 0,
// absteigend nach bad (bei Gleichstand nach Name), höchstens limit Stück.
// pct ist der Balken im Verhältnis zum größten Wert (0 bis 100).
export function weakList(notes, limit = 6) {
  const list = Object.entries(notes || {})
    .filter(([, n]) => n && n.bad > 0)
    .sort((a, b) => b[1].bad - a[1].bad || a[0].localeCompare(b[0], "de"))
    .slice(0, limit);
  const max = list.length ? list[0][1].bad : 1;
  return list.map(([key, n]) => ({ key, bad: n.bad, ok: n.ok || 0, pct: Math.round((100 * n.bad) / max) }));
}

// Späterer von zwei Tagen ("JJJJ-MM-TT"), fehlende Angaben (null) zählen nicht; null, wenn keiner da ist. Mit heute
// zählen Tage nach heute nicht (Uhr vorgestellt und wieder zurück, Nachprüfung Welle 11: sonst stünde „zuletzt geübt
// am 30.12.“ da, ein Datum, das noch kommt und ohne Jahr wie das letzte Jahr aussieht)
const laterDay = (a, b, heute = null) => [a, b].filter((d) => typeof d === "string" && d && (!heute || d <= heute)).sort().pop() || null;

// Eine Zeile je Stufe aus state.levels ({ "noten-1": { stars, best, played, day } }).
// best ist die beste Runde (richtige von 10), pct der Balken (best * 10).
// Karteikasten (Welle 11, Schritt 8; repEntry aus state.rep): fach 1 … 5 nur bei Stufen ohne Hilfen mit Eintrag,
// sonst null; zuletzt = der spätere Tag aus der letzten Wiederholung (rep.zuletzt) und der letzten normalen Runde
// (day). Einträge aus der Umstellung tragen zuletzt: null (noch nie wiederholt) – dann zählt nur day, und ohne
// beides gibt es kein Datum. heute (optional, "JJJJ-MM-TT"): Tage nach heute zählen nicht (laterDay).
// isPracticed (optional, Nachprüfung Welle 15 C, C-N2): repeat.practiced der Stufe. Nur wenn true, trägt die Zeile
// practiced: true (sonst fehlt das Feld, die Zeile bleibt wie vorher).
export function levelRow(level, entry, repEntry, heute = null, isPracticed = false) {
  const e = entry || {};
  const played = e.played || 0, best = e.best || 0;
  const r = repEntry && inBox(level) ? repEntry : null;
  const fach = r ? Math.min(FAECHER, Math.max(1, Number.isInteger(r.fach) ? r.fach : 1)) : null;
  return {
    id: level.id, no: level.no, title: level.title,
    played, best, stars: e.stars || 0,
    pct: Math.max(0, Math.min(100, best * 10)),
    fach, zuletzt: r ? laterDay(r.zuletzt, e.day, heute) : null,
    ...(isPracticed === true ? { practiced: true } : {}),
  };
}

// Fach als fünf Kästchen, gefüllt bis zum Fach (rein, getestet)
export const boxHtml = (fach) => `<span class="box" role="img" aria-label="Fach ${fach} von ${FAECHER}">${
  Array.from({ length: FAECHER }, (_, i) => `<i${i < fach ? ` class="on"` : ""}></i>`).join("")}</span>`;
// „zuletzt geübt am 24.11.“ bzw. "" ohne Datum
export const lastText = (day) => (day ? `zuletzt geübt am ${dayText(day)}` : "");
// Erklärung über der Liste, wenn etwas im Kasten ist
export const BOX_NOTE = `Kästchen: Fach im Wiederholungskasten. Fach 1 kommt nach einem Tag wieder, Fach ${FAECHER} nach ${ABSTAENDE[FAECHER - 1]} Tagen.`;

// Stufen nach Paketen gruppiert, in der Reihenfolge der Registry.
// Je Paket: Zeilen aller Stufen, Anzahl gespielter Stufen, Sterne gesamt und möglich.
// Einträge in state.levels ohne passende Stufe (alte oder unbekannte IDs) werden übergangen.
// state (optional): der Spielstand für repeat.practiced (Zeile „noch keine eigene Runde“ statt „noch nicht gespielt“
// bei einer nur in gemischten Runden geübten Stufe, C-N2).
export function levelGroups(packs, levels, rep, heute = null, state = null) {
  const st = levels || {}, box = rep || {};
  return packs.map((p) => {
    const rows = p.levels.map((l) => levelRow(l, st[l.id], box[l.id], heute, !!state && practiced(state, l.id)));
    return {
      id: p.id, title: p.title, rows,
      played: rows.filter((r) => r.played > 0).length,
      stars: rows.reduce((a, r) => a + r.stars, 0),
      maxStars: rows.length * 3,
    };
  });
}

// Sterne gesamt und möglich aus den Gruppen (Welle 13, PLAN Abschnitt 11: „Sterne-Summe folgt aus dem Paket“): nur
// Stufen, die es in den Paketen gibt – ein Eintrag in state.levels ohne passende Stufe (alte oder unbekannte ID)
// zählt nicht mit, wie in der Liste je Stufe. Nach den Umstellungen gibt es solche Einträge nicht; die Kachel und die
// Summen der Gruppen können damit aber nie auseinanderlaufen (z. B. 3 Sterne der entfallenen Stufe „Quintenzirkel“).
export function starsTotal(groups) {
  return { stars: groups.reduce((a, g) => a + g.stars, 0), max: groups.reduce((a, g) => a + g.maxStars, 0) };
}

// Kurztext für eine Stufe: „8/10 · 3× gespielt“ bzw. „noch nicht gespielt“. Eine Stufe im Karteikasten ohne eigene
// Runde (Welle 12: der Eintrag für Stufe 3 bzw. 8 entsteht bei der Umstellung aus dem Paar Linien + Zwischenräume,
// Entscheidung 6 a; danach kann sie in „Wiederholen“ vorkommen, ohne je als Runde gespielt zu sein) heißt „noch
// keine eigene Runde“ – neben den Kästchen und „zuletzt geübt am …“ wäre „noch nicht gespielt“ ein Widerspruch.
// played zählt nur normale Runden (recordRound), Wiederholungsrunden tragen nichts in state.levels ein.
// Nachprüfung Welle 15 C (C-N2, Sandra 08.12.2026): Eine Stufe, die nur in gemischten Runden geübt wurde (r.practiced
// aus repeat.practiced, auch ohne Kasteneintrag), heißt ebenfalls „noch keine eigene Runde“ – „noch nicht gespielt“ klänge
// nach „nie dran gewesen“. Kein neuer Satz; „noch nicht gespielt“ steht nur noch, wenn die Stufe nie geübt wurde.
export const NOT_PLAYED = "noch nicht gespielt", NO_OWN_ROUND = "noch keine eigene Runde";
export const levelRowText = (r) => (r.played > 0 ? `${r.best}/10 · ${r.played}× gespielt` : r.fach || r.practiced ? NO_OWN_ROUND : NOT_PLAYED);

// Notenkarte: Klasse des Notenkopfs je Zustand (Farbe nur über Tokens in css/style.css);
// „neu“ ist grau (Klasse new, Token --muted), damit es nicht mit dem Blau aus „Lernen“ (ghost) verwechselt wird
export const HEAT_CLS = { sicher: "ok", langsam: "warn", unsicher: "bad", neu: "new" };
// Legende in der Reihenfolge der Anzeige
export const HEAT_LEGEND = [
  ["sicher", "sicher"],
  ["langsam", `langsam (über ${LANGSAM_SEK} s)`],
  ["unsicher", `unsicher (unter ${Math.round(QUOTE_SICHER * 100)} % richtig)`],
  ["neu", `neu (unter ${MIN_ANTWORTEN} Antworten)`],
];

const sec1 = (v) => v.toFixed(1).replace(".", ",");

// Eine Zelle der Notenkarte zu einer Note im Schlüssel clef ("treble" oder "bass").
// pct und avg passen zur Farbe: sie kommen wie der Zustand aus recent (die letzten FENSTER
// Antworten, bei alten Spielständen die Gesamtwerte). pct in Prozent oder null, avg in s oder null.
// Die Detailzeile nennt zusätzlich die Gesamtzahl, wenn sie davon abweicht.
export function heatCell(n, clef, entry) {
  const e = entry || {};
  const ok = e.ok || 0, total = ok + (e.bad || 0);
  const r = recent(e), st = status(e), key = statKey(n, clef);
  const pct = r.n ? Math.round((100 * r.ok) / r.n) : null;
  const avg = r.avg;
  const part = r.n < total ? `zuletzt ${r.ok} von ${r.n} richtig (insgesamt ${ok} von ${total})` : `${ok} von ${total} richtig`;
  const detail = total
    ? `${key}: ${part}${avg === null ? "" : `, im Schnitt ${sec1(avg)} s`}`
    : `${key}: noch nicht geübt`;
  return { key, n, clef, name: gName(n), helm: helm(n), status: st, cls: HEAT_CLS[st], ok, total, pct, avg, detail };
}

// Zeilen der Notenkarte je Schlüssel: alle Stammtöne aus „Noten lesen“ von tief nach hoch,
// höchstens perRow Noten je Zeile (bei 13 Noten 7 + 6, damit es bei 420 px lesbar bleibt).
export function heatRows(notes, clef, perRow = 7) {
  const cells = HEAT_NOTES[clef].map((it) => heatCell(it.n, it.clef, (notes || {})[statKey(it.n, it.clef)]));
  const rows = [];
  for (let i = 0; i < cells.length; i += perRow) rows.push(cells.slice(i, i + perRow));
  return rows;
}

// Vorzeichen-Noten als Liste in der Reihenfolge der Stufen (seit Welle 12 Violin- und Bassschlüssel)
export const heatAccList = (notes) => HEAT_NOTES.acc.map((it) => heatCell(it.n, it.clef, (notes || {})[statKey(it.n, it.clef)]));
// Name des Schlüssels in Überschriften
export const CLEF_NAME = { treble: "Violinschlüssel", bass: "Bassschlüssel" };
// Vorzeichen-Noten je Schlüssel (Welle 12, PLAN Abschnitt 11): eine Liste je Schlüssel in der Reihenfolge, in der
// HEAT_NOTES.acc sie nennt, Überschrift „Vorzeichen im Violinschlüssel“ bzw. „… im Bassschlüssel“ – ohne
// Stufennummer (die Noten kommen in zwei Stufen je Schlüssel vor, mit und ohne Hilfen)
export function heatAccGroups(notes) {
  const cells = heatAccList(notes), clefs = [...new Set(cells.map((c) => c.clef))];
  return clefs.map((clef) => ({ clef, title: `Vorzeichen im ${CLEF_NAME[clef]}`, cells: cells.filter((c) => c.clef === clef) }));
}

// x-Position der Note i in einer Zeile der Notenkarte (Einheiten des viewBox, Breite 320);
// gleicher Abstand in allen Zeilen, damit die Noten untereinander stehen
export const heatX = (i) => 88 + i * (200 / 6);

// Hinweis am Ende: „Jahrgang 6 (über den Link deiner Lehrkraft)“ bzw. "" ohne Jahrgang (Welle 11, Schritt 12)
export const klasseNote = (k) => (klasseText(k) ? `${klasseText(k)} (über den Link deiner Lehrkraft)` : "");

/* ---------- mebis-Modus (Welle 15 F, AP 3; Texte freigegeben 09.12.2026, PLAN Welle 15 F „Texte“) ---------- */

// mebis-Modus: { sitzung, klasse } aus app.js (ctx.mebis; sitzung aus scorm.start, klasse = parseLink(data-klasse) oder
// null), sonst null (Web-Version: alles wie vorher)
let mebis = null;
// Karte „Fortschritt sichern“, nur wenn die App in mebis speichern kann (Status ok/leer)
export const SICHERN_TEXT_MEBIS = "Dein Fortschritt wird in mebis gespeichert, in diesem Kurs. Speichere am Schuljahresende eine Sicherung als Datei – damit kannst du ihn später weiter nutzen.";
// „Jahrgang 6 (aus dem Lernpaket deiner Lehrkraft)“ bzw. "" ohne Jahrgang
export const klasseNoteMebis = (k) => (klasseText(k) ? `${klasseText(k)} (aus dem Lernpaket deiner Lehrkraft)` : "");
// Kann die App in mebis speichern? (im mebis-Modus mit Status ok/leer; die Sitzung kann während der Seite auf „fehler“
// wechseln, wenn ein Stand zu groß wird – deshalb bei jedem render neu gefragt)
const mebisSpeichert = () => !!mebis && !!mebis.sitzung && schreibbar(mebis.sitzung.status);
// Zeile „Jahrgang …“: im mebis-Modus „aus dem Lernpaket“, wenn der Jahrgang der des Lernpakets ist; sonst (auch ein
// Jahrgang aus einer geladenen Sicherung) wie in der Web-Version
export const klasseZeile = (k, paketKlasse = null) => (paketKlasse && k && sameKlasse(k, paketKlasse) ? klasseNoteMebis(k) : klasseNote(k));

/* ---------- Fortschritt sichern (Welle 15 D, AP 2): Abläufe ohne DOM, getestet in test/views/stats.test.js ---------- */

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

// Knöpfe und Dialog einmal in init verdrahten (sie liegen außerhalb von #sResetRow, render baut sie nicht neu)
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
  // Antippen einer Note in der Notenkarte zeigt die Einzelwerte (Delegation, Liste entsteht bei render neu)
  $("#sHeat").addEventListener("click", (e) => {
    const b = e.target.closest("[data-detail]");
    if (!b) return;
    $("#sHeat").querySelectorAll("[data-detail].on").forEach((x) => x.classList.remove("on"));
    b.classList.add("on");
    $("#sHeatDetail").textContent = b.dataset.detail;
  });
}

// Text für HTML (Einträge der „Schwachen Stellen“ sind statKeys der Pakete, z. B. „Dur-Dreiklang (Violin)“, „G7“)
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const trennbar = (t) => t.replace(/Dominantseptakkord/g, "Dominant\u00adseptakkord");
const attr = (t) => String(t).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const pctText = (c) => (c.pct === null ? "–" : c.pct + " %");

// Eine Zeile der Notenkarte: Notenzeile mit farbigen Köpfen, darunter Name (Helmholtz, damit c' und c''
// unterscheidbar sind) und Trefferquote zum Antippen
function heatRowHtml(row) {
  const notes = row.map((c, i) => noteSvg(c.n, c.clef, heatX(i), c.cls, { stemless: true })).join("");
  const labels = row.map((c, i) => `<button type="button" class="heat-cell" data-detail="${attr(c.detail)}" aria-label="${attr(c.detail)}" style="left:${((100 * heatX(i)) / 320).toFixed(2)}%"><b>${c.helm}</b><span class="num">${pctText(c)}</span></button>`).join("");
  return `<div class="heat-row">${staffSvg(row[0].clef, notes)}<div class="heat-labels">${labels}</div></div>`;
}

function heatHtml(notes) {
  const legend = HEAT_LEGEND.map(([st, label]) => `<span class="heat-key"><i class="heat-dot ${HEAT_CLS[st]}"></i>${label}</span>`).join("");
  const accRow = (c) => `<button type="button" class="list-row heat-acc" data-detail="${attr(c.detail)}"><b><i class="heat-dot ${c.cls}"></i>${c.name} (${c.helm})</b><span class="small muted">${c.status}</span><span class="small num">${pctText(c)}</span></button>`;
  const acc = heatAccGroups(notes).map((g) => `<p class="eyebrow">${g.title}</p><div class="list">${g.cells.map(accRow).join("")}</div>`).join("");
  return `<div class="row between"><h3>Notenkarte</h3><span class="small muted">je Note aus den letzten ${FENSTER} Antworten</span></div>
    <p class="eyebrow">${CLEF_NAME.treble}</p>${heatRows(notes, "treble").map(heatRowHtml).join("")}
    <p class="eyebrow">${CLEF_NAME.bass}</p>${heatRows(notes, "bass").map(heatRowHtml).join("")}
    <p class="small heat-detail" id="sHeatDetail" aria-live="polite">Tippe auf eine Note für die Einzelwerte.</p>
    <div class="heat-legend">${legend}</div>
    ${acc}`;
}

export function render() {
  const s = ctx.state;
  const acc = accuracy(s);
  // Je Stufe: nach Paketen gruppiert (auch Grundlage der Sterne-Kachel)
  const groups = levelGroups(ctx.packs, s.levels, s.rep, today(), s);
  const sum = starsTotal(groups);
  // Werte maskiert (Korrektur nach der Prüfung, A1: zusätzlich zur Prüfung der Sicherung in sicherung.standOk)
  $("#sTiles").innerHTML = [
    ["Aufgaben beantwortet", s.answered], ["Trefferquote", acc === null ? "–" : acc + " %"], ["Sterne", `${sum.stars} / ${sum.max}`],
    ["Tage in Folge", s.dayStreak], ["Blitz-Rekord", s.blitzRecord], ["Längste Serie", s.bestCombo],
  ].map(([k, v]) => `<div class="tile"><p class="eyebrow">${k}</p><p class="big num">${esc(v)}</p></div>`).join("");
  $("#sHeat").innerHTML = heatHtml(s.notes);
  const weak = weakList(s.notes, 6);
  // Lange Wörter mit weichem Trennzeichen (wie die Titel, CLAUDE.md): „Dominantseptakkord in Grundstellung“ lief bei
  // 320 px in der Liste über (Spalte „auto“ wird nie schmaler als das längste Wort; ueberlauf.mjs, 04.12.2026)
  $("#sWeak").innerHTML = weak.length ? trennbar(weak.map((w) => `<div class="list-row"><b>${esc(w.key)}</b><div class="bar"><i style="width:${w.pct}%"></i></div><span class="small muted num">${w.bad}× daneben</span></div>`).join("")) : `<p class="muted">Noch nichts daneben. Das ist entweder sehr gut, oder du hast noch nicht geübt.</p>`;
  // nie gespielte Stufen erscheinen gedämpft
  const anyBox = groups.some((g) => g.rows.some((r) => r.fach));
  $("#sLevels").innerHTML = (anyBox ? `<p class="small muted">${BOX_NOTE}</p>` : "") + groups.map((g) => `<div class="stack level-group"><div class="row between"><p class="eyebrow">${g.title}</p><span class="small muted num">${g.played} / ${g.rows.length} gespielt · ${g.stars} / ${g.maxStars} Sterne</span></div>`
    + g.rows.map((r) => `<div class="list-row level-stat${r.played ? "" : " muted"}"><span class="level-stat-name"><span class="small">Stufe ${r.no} · ${keepTogether(r.title)}</span>${r.fach ? `<span class="small muted box-line">${boxHtml(r.fach)}${r.zuletzt ? `<span>${lastText(r.zuletzt)}</span>` : ""}</span>` : ""}</span><div class="bar ok"><i style="width:${r.pct}%"></i></div><span class="row level-stat-end"><span class="small muted num">${levelRowText(r)}</span>${starsHtml(r.stars)}</span></div>`).join("")
    + `</div>`).join("");
  // Fortschritt sichern: alte Meldung weg; Tipp „Zum Home-Bildschirm“ nur auf iPhone/iPad im Browser
  setMsg("");
  const tip = mebis ? "" : homeTip(globalThis.navigator, globalThis.window);
  $("#sHomeTip").textContent = tip;
  $("#sHomeTip").hidden = !tip;
  // mebis-Modus: Text der Karte nur, wenn die App in mebis speichert (sonst stimmte weder dieser noch der Satz der
  // Web-Version „nur auf diesem Gerät im Browser“; die Leiste sagt, was los ist); Jahrgang „aus dem Lernpaket“
  if (mebis) {
    const speichert = mebisSpeichert();
    $("#sSichernText").textContent = speichert ? SICHERN_TEXT_MEBIS : "";
    $("#sSichernText").hidden = !speichert;
  }
  $("#sKlasse").textContent = mebis ? klasseZeile(s.klasse, mebis.klasse) : klasseNote(s.klasse);
  $("#sKlasse").hidden = !s.klasse;
  // Zurücksetzen mit Rückfrage direkt in der Karte (wie in der ersten Fassung)
  $("#sResetRow").innerHTML = `<button class="btn ghost" id="sReset">Fortschritt zurücksetzen</button>`;
  $("#sReset").addEventListener("click", () => {
    $("#sResetRow").innerHTML = `<span class="small">Wirklich alles löschen?</span><button class="btn bad" id="sYes" style="border-color:var(--bad);color:var(--bad)">Ja, löschen</button><button class="btn ghost" id="sNo">Abbrechen</button>`;
    $("#sYes").addEventListener("click", () => { ctx.state = reset(ctx.state); ctx.save(); render(); });
    $("#sNo").addEventListener("click", render);
  });
  ctx.renderTop();
}
