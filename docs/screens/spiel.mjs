// Gemeinsame Bausteine der Browser-Skripte (ueberlauf.mjs, pruefung.mjs, uhr40.mjs; Welle 11, Schritt 13):
// Playwright laden, Spielstand und Zufall vorbereiten, Aufgaben gezielt richtig oder daneben beantworten,
// zur nächsten Aufgabe weitergehen. Seit Welle 13, Schritt 7 auch: Stufen aus den Listen im Code holen und ihre
// Eigenschaften prüfen (want, renamed; Regel in CLAUDE.md), eine Stufe auf der Startseite öffnen, auch wenn sie im
// zugeklappten Abschnitt „Darüber hinaus“ steht (openLevel), Tonarten-Auswahl vz (VZ_PROBE, SET_KLASSE).
// Seit Welle 14, AP 6 die „Hörprobe“: ein Ersatz-AudioContext (HOERPROBE, per addInitScript über hoerprobe(ctx)), der
// jeden geplanten Ton und Klick protokolliert; answerQuestion wartet in Hörstufen vor jeder Antwort das Ende der
// Hörsperre ab (engine.isHearLocked) und prüft, dass vor der Antwort genau hearEvents(q, Schritt) geplant wurde und nach
// der letzten Antwort (Hörstufen und Aufgaben mit q.pulse) genau hearEvents(q, Schritt, { play: true }). Die Zähler
// stehen in HOERPROBE_STAND (für die Ausgabe der Skripte). Ohne Ersatz-AudioContext entfällt nur die Prüfung.
// Seit Welle „Hören 2“ (AP 6a): Klangfolgen vor der Antwort (q.hearChords, engine.hearChordsOf) prüft HOERCHECK über
// hearEvents wie jeden Klang; gezählt werden sie zusätzlich in HOERPROBE_STAND.folgen („davon … Klangfolgen“).
//
// Playwright ist KEINE Abhängigkeit der App (package.json bleibt ohne dependencies); es muss nur für diese Skripte
// da sein, z. B. global installiert (siehe screenshots.mjs). Ein eigener Browser geht über CHROME=/pfad/zum/browser.
import { createRequire } from "node:module";
import { join } from "node:path";
import { execSync } from "node:child_process";
import { PACKS } from "../../src/packs/index.js";
import { inBox, needsOf, boxIds, isDueEntry, passed, ABSTAENDE, FAECHER, MIN_AUFGABEN_GRUNDLAGE } from "../../src/repeat.js";
import { addDays, fresh, today } from "../../src/store.js";
import { backupText, backupName, readBackup, summary, dlgDatei, dlgGeraet, SICHERUNG_FORMAT, MSG_ERSTELLT, MSG_GELADEN,
  MSG_KEINE, MSG_NEUER, HOME_TIPP } from "../../src/sicherung.js";
import { usesNames, hasHelps } from "../../src/engine.js";
import { VZ_WERTE, VZ_STANDARD, JAHRGAENGE, dranFor, buildLink, parseLink, klasseText, sameKlasse } from "../../src/klasse.js";
import { setStoff, stoffOf, stoffLkOf, stoffLkGleich, uebernimmKlasse, klasseStoffNote, STOFF_NOTE_NEU, STOFF_NOTE_ERSETZT,
  STOFF_NOTE_ENTFAELLT } from "../../src/repeat.js";
import { isUnlocked } from "../../src/store.js";
import { optionsFor, stoffZahlText, QR_TOO_LONG } from "../../src/views/lehrkraft.js";
import { klasseHint } from "../../src/views/home.js";
import { klasseNote } from "../../src/views/stats.js";
import { qrSvg } from "../../src/qr.js";
import { stoffModel } from "../../src/views/practice.js";
import { PLAETZE, LIEDER, LIED_MAX, LIED_JE_PLATZ, liederVon, erstesLied, eigeneOf, fuegeHinzu, meldungEigen } from "../../src/lieder.js";
import { LIED_STUFEN, blockKeys, platzOfKey, TEXTE as LIED_TEXTE } from "../../src/packs/hoeren-lieder.js";

export function loadPlaywright() {
  const require = createRequire(import.meta.url);
  try { return require("playwright"); } catch {
    return require(join(execSync("npm root -g").toString().trim(), "playwright"));
  }
}

export const BASE = process.env.BASE || "http://localhost:8080/";
export const KEY = "notenheld.v2";

export const launch = (pw) => pw.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});

// Für addInitScript: Spielstand einmal je Kontext setzen (Neuladen behält, was die App seitdem gespeichert hat)
export const SEED_STATE = ({ key, state }) => {
  try {
    if (!sessionStorage.getItem("notenheld-seeded")) {
      if (state === null) localStorage.removeItem(key); else localStorage.setItem(key, state);
      sessionStorage.setItem("notenheld-seeded", "1");
    }
  } catch (e) { /* ohne Speicher */ }
};

// Für addInitScript: fester Zufall (mulberry32), damit beide Farbschemata dieselben Aufgaben zeigen und ein Lauf
// wiederholbar ist. Jedes Laden beginnt wieder beim selben Wert.
export const SEED_RANDOM = (seed) => {
  let a = seed >>> 0;
  Math.random = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

// Für addInitScript: window.__hold = true hält Zeitgeber ab 500 ms zurück (das Weitergehen nach einer richtigen
// Antwort), bis window.__release() sie freigibt – so lässt sich die Rückmeldung „Richtig!“ in Ruhe fotografieren.
// Die App selbst bleibt unverändert; ohne __hold verhält sich setTimeout wie immer.
export const HOLD_TIMERS = () => {
  const st = window.setTimeout.bind(window);
  let held = [];
  window.__hold = false;
  window.setTimeout = (fn, ms, ...args) => {
    if (window.__hold && ms >= 500 && typeof fn === "function") { held.push(() => fn(...args)); return st(() => {}, 0); }
    return st(fn, ms, ...args);
  };
  window.__release = () => { window.__hold = false; const h = held; held = []; h.forEach((f) => st(f, 50)); };
};

export const vis = (pg, sel) => pg.locator(sel).first().isVisible();

// läuft in der Seite: aktuelle Aufgabe (engine.currentQuestion) und ihre Stufe für PICK bereitstellen – in der
// gemischten Runde q.from, sonst die gespeicherte aktuelle Stufe. false, wenn keine Runde läuft.
export const CUR = async () => {
  const e = await import("./src/engine.js");
  const q = e.currentQuestion();
  if (!q) return false;
  let l = q.from;
  if (!l) {
    const { PACKS } = await import("./src/packs/index.js");
    const st = JSON.parse(localStorage.getItem("notenheld.v2") || "{}");
    l = e.findLevel(PACKS, st.current).level;
  }
  window.__q = q; window.__lv = l; window.__e = e;
  // Art des Antwortbereichs je Schritt ("choices" | "letters" | "names", engine.stepInput) – für die Ausgabe
  const n = q.steps ? q.steps.length : 1;
  return { id: l.id, steps: n, kinds: Array.from({ length: n }, (_, i) => e.stepInput(q, i, l)), hear: e.isHear(l), pulse: !!q.pulse };
};

// läuft in der Seite: Ziel einer richtigen (right = true) bzw. falschen Antwort im aktuellen Knopfsatz (Schritt s) –
// { sel, i }: Auswahl über die Antwortknöpfe, bei sichtbarer Klaviatur (Eingabe „Klaviatur“) in einem Noten-Schritt
// über ihre Tasten (rect[data-semi]); i = -1, wenn es keine passende gibt. Geprüft wird wie in der Engine (Welle 12,
// Schritt 6): Aufgaben mit Schritten über engine.checkStep (Auswahl: Text gleich set.answer; Noteneingabe
// „letters“/„names“: { letter, acc } gleich, Taste nach Tonklasse), Aufgaben ohne Schritte über level.check. Die Art
// des Schritts kommt aus engine.stepInput – so geht jede Folge von Schrittarten, auch [Auswahl, Noteneingabe].
export const PICK = ([right, s]) => {
  const q = window.__q, l = window.__lv, e = window.__e;
  const i = q.steps ? Math.min(s, q.steps.length - 1) : 0;
  const set = q.steps ? q.steps[i] : q;
  const kind = e.stepInput(q, i, l);
  const ok = (v) => (q.steps ? e.checkStep(set, v) : !!l.check(q, v));
  const btns = [...document.querySelectorAll("#pAnswers .btn")];
  const shown = (el) => { for (let a = el; a && a.nodeType === 1; a = a.parentElement) if (a.hidden || getComputedStyle(a).display === "none") return false; return true; };
  const live = btns.filter((b) => !b.disabled && shown(b));
  const piano = document.querySelector("#pPiano");
  if (piano && !piano.hidden && (kind !== "choices" || !live.length)) {
    const keys = [...piano.querySelectorAll("rect[data-semi]")];
    return { sel: "#pPiano rect[data-semi]", i: keys.findIndex((k) => ok(+k.dataset.semi) === right) };
  }
  const val = (b) => (b.dataset.letter ? { letter: b.dataset.letter, acc: b.dataset.acc !== undefined ? +b.dataset.acc : 0 } : set.choices[+b.dataset.choice]);
  return { sel: "#pAnswers .btn", i: btns.findIndex((b) => live.includes(b) && ok(val(b)) === right) };
};

// läuft in der Seite: Ist der Schritt fertig gewechselt? Nach einem Schritt steht die Rückmeldung mit ok/bad in
// #pFeedback und die Markierungen an Knöpfen bzw. Tasten; im neuen Schritt sind beide weg (engine: toNextStep)
const STEP_READY = () => !document.querySelector("#pAnswers .btn.ok, #pAnswers .btn.bad, #pPiano .ok, #pPiano .bad")
  && !/\b(ok|bad)\b/.test(document.querySelector("#pFeedback").className);

/* ---------- Hörprobe (Welle 14, AP 6; PLAN Welle 14, Abschnitt 12, AP 6) ---------- */

// Für addInitScript: Ersatz-AudioContext. Läuft immer („running“, wie nach einem Klick), die Uhr ist performance.now.
// Jeder createOscillator-Aufruf landet in window.__hp: Oszillatoren, die im selben Durchlauf entstehen (eine Planung
// von audio.schedule, ein Akkord von playChord), bilden einen Eintrag { q, oscs }; q ist die Aufgabe, die die Engine in
// dem Moment zeigt (engine.currentQuestion). Jeder Oszillator merkt sich Art (sine = Klick, triangle = Ton), Frequenz,
// Beginn (start) und ob er vorzeitig beendet wurde (stop(0)). Es klingt nichts.
export const HOERPROBE = () => {
  const log = [];
  let open = null;
  const clock = performance.now.bind(performance);
  const param = () => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {} });
  class HoerprobeContext {
    constructor() { this.state = "running"; this.t0 = clock(); this.destination = {}; }
    get currentTime() { return (clock() - this.t0) / 1000; }
    resume() { this.state = "running"; return Promise.resolve(); }
    suspend() { return Promise.resolve(); }
    close() { return Promise.resolve(); }
    createGain() { return { gain: param(), connect: (x) => x, disconnect() {} }; }
    createOscillator() {
      if (!open) {
        open = { q: window.__hpE ? window.__hpE.currentQuestion() : undefined, oscs: [], checked: false };
        log.push(open);
        queueMicrotask(() => { open = null; });
      }
      const o = { type: "sine", frequency: param(), at: null, cut: false, connect: (x) => x, disconnect() {},
        start(t) { this.at = t; }, stop(t) { if (t === 0) this.cut = true; } };
      open.oscs.push(o);
      return o;
    }
  }
  window.AudioContext = HoerprobeContext;
  window.webkitAudioContext = HoerprobeContext;
  window.__hp = log;
  // die Engine früh holen (gleiches Modul wie in der App), damit schon die erste Planung ihre Aufgabe kennt
  addEventListener("DOMContentLoaded", () => { import("./src/engine.js").then((e) => { window.__hpE = e; }).catch(() => {}); });
};
// Hörprobe in einem Browser-Kontext einschalten (vor dem ersten Laden einer Seite)
export const hoerprobe = (ctx) => ctx.addInitScript(HOERPROBE);

// Zähler der Hörprobe über den ganzen Lauf (für die Ausgabe der Skripte)
export const HOERPROBE_STAND = { vor: 0, nach: 0, puls: 0, akkorde: 0, folgen: 0, klicks: 0, toene: 0, ohne: 0 };
export const hoerprobeText = () => {
  const h = HOERPROBE_STAND;
  return `Hörprobe: ${h.vor} Klänge vor der Antwort (davon ${h.folgen} Klangfolgen) und ${h.nach} nach der Antwort (davon ${h.puls} mit Grundschlag, ${h.akkorde} mit Akkorden nacheinander) gegen hearEvents geprüft, zusammen ${h.toene} Töne und ${h.klicks} Klicks${h.ohne ? `; ${h.ohne} Hör-Aufgaben ohne Ersatz-AudioContext nicht geprüft` : ""}`;
};

// läuft in der Seite: vergleicht die neuen Planungen der aktuellen Aufgabe mit hearEvents. phase "vor" (vor der Antwort
// in Schritt s) bzw. "nach" (nach der letzten Antwort). Ergebnis { skip } oder { errs, n, clicks, tones, pulse }.
// Vor der Antwort (nur Hörstufen; in der gemischten Runde die Herkunft q.from): In Schritt 0 und in jedem Schritt mit
// anderem Klang (engine.hearChanged) genau eine neue Planung gleich hearEvents(q, s), sonst keine; bei Ton aus keine.
// Nach der letzten Antwort (Hörstufen und Aufgaben mit q.pulse): genau eine neue Planung gleich
// hearEvents(q, s, { play: true }). Verglichen werden Art, Frequenz (Klick 1000/1600 Hz, Ton aus der Note bzw.
// MIDI-Nummer) und Beginn relativ zum ersten Ereignis (auf 1 µs).
// (Ohne Browser getestet in test/screens.test.js: dort stehen die Module in window.__e, __hpA, __hpM.)
export const HOERCHECK = async ([phase, s]) => {
  if (!window.__hp) return { skip: "ohne" };
  const e = window.__e || await import("./src/engine.js");
  const a = window.__hpA || await import("./src/audio.js"), m = window.__hpM || await import("./src/music.js");
  const q = e.currentQuestion(), l = window.__lv;
  if (!q) return { skip: "keine Aufgabe" };
  const hearing = e.isHear(l);
  if (phase === "vor" && !hearing) return { skip: "keine Hörstufe" };
  // Akkorde nacheinander (q.playChords, Welle Kadenz; Gesamtprüfung C3) klingen nach der Antwort ebenfalls über die Planung
  const chords = e.playChordsOf(q).length;
  if (phase === "nach" && !hearing && !q.pulse && !chords) return { skip: "kein Klang über die Planung" };
  const fresh = window.__hp.filter((b) => b.q === q && !b.checked);
  fresh.forEach((b) => { b.checked = true; });
  let want;
  if (phase === "vor") {
    const plays = !a.isMuted() && (s === 0 || e.hearChanged(q, s - 1, s));
    want = plays ? [e.hearEvents(q, s)] : [];
  } else want = a.isMuted() ? [] : [e.hearEvents(q, s, { play: true })];
  want = want.filter((w) => w.length);
  const errs = [];
  const where = `${l && l.id} ${phase === "vor" ? `vor der Antwort in Schritt ${s + 1}` : "nach der Antwort"}`;
  if (fresh.length !== want.length) errs.push(`${where}: ${fresh.length} Planungen statt ${want.length}`);
  const freqOf = (n) => (typeof n === "number" ? 440 * Math.pow(2, (n - 69) / 12) : m.freq(n));
  const sig = (list) => { const t0 = Math.min(...list.map((x) => x.at)); return list.map((x) => ({ ...x, at: +(x.at - t0).toFixed(6) }))
    .sort((x, y) => x.at - y.at || x.f - y.f || x.k.localeCompare(y.k)); };
  let clicks = 0, tones = 0;
  for (let i = 0; i < Math.min(fresh.length, want.length); i++) {
    const got = sig(fresh[i].oscs.map((o) => ({ at: o.at, k: o.type === "sine" ? "Klick" : "Ton", f: +o.frequency.value.toFixed(4) })));
    const exp = sig(want[i].map((x) => ({ at: x.at, k: x.click ? "Klick" : "Ton", f: +(x.click ? (x.accent ? a.CLICK_ACCENT_FREQ : a.CLICK_FREQ) : freqOf(x.note)).toFixed(4) })));
    const fmt = (v) => v.map((x) => `${x.k} ${x.f} Hz @${x.at}`).join(", ");
    if (JSON.stringify(got) !== JSON.stringify(exp)) errs.push(`${where}: geplant ${fmt(got)} – erwartet ${fmt(exp)}`);
    clicks += exp.filter((x) => x.k === "Klick").length; tones += exp.filter((x) => x.k === "Ton").length;
  }
  // Klangfolge vor der Antwort (Welle „Hören 2“): der Schritt hat eigene Klänge (hearChordsOf) und eine Planung war erwartet
  const folge = phase === "vor" && e.hearChordsOf(q, s).length > 0 && want.length > 0;
  return { errs, n: want.length, clicks, tones, pulse: phase === "nach" && !!q.pulse && clicks > 0, chords: phase === "nach" && chords > 0 && want.length > 0, folge };
};
// Hörprobe auswerten (Ergebnis von HOERCHECK in die Zähler und die Fehlerliste)
async function hoerCheck(pg, phase, s, errs) {
  const r = await pg.evaluate(HOERCHECK, [phase, s]);
  if (r.skip) { if (r.skip === "ohne" && phase === "vor" && await pg.evaluate("!!(window.__lv && window.__lv.hear)")) HOERPROBE_STAND.ohne++; return; }
  errs.push(...r.errs.map((x) => `Hörprobe ${x}`));
  if (phase === "vor") HOERPROBE_STAND.vor += r.n; else HOERPROBE_STAND.nach += r.n;
  if (r.pulse) HOERPROBE_STAND.puls++;
  if (r.chords) HOERPROBE_STAND.akkorde++;
  if (r.folge) HOERPROBE_STAND.folgen++;
  HOERPROBE_STAND.klicks += r.clicks; HOERPROBE_STAND.toene += r.tones;
}
// läuft in der Seite: Hörsperre der aktuellen Aufgabe abwarten (nur in Hörstufen; LESSONS Welle 14, AP 1)
const HEAR_FREE = () => !window.__e || !window.__e.isHearLocked();

// Eine Aufgabe beantworten, Schritt für Schritt. right: true/false für alle Schritte oder eine Liste je Schritt
// (z. B. [false, true] für einen Teilerfolg). after(label, s) wird nach jedem Schritt aufgerufen (Prüfung, Foto),
// before(s, want, info) davor (z. B. window.__hold setzen). Gibt die Stufe der Aufgabe zurück ({ id, steps }) oder
// null, wenn keine Runde läuft. errs: Liste für Fehler.
export async function answerQuestion(pg, right, after = null, errs = [], before = null) {
  const info = await pg.evaluate(CUR);
  if (!info) { errs.push("answerQuestion: keine laufende Runde"); return null; }
  for (let s = 0; s < info.steps; s++) {
    const want = Array.isArray(right) ? !!right[Math.min(s, right.length - 1)] : !!right;
    let p = await pg.evaluate(PICK, [want, s]);
    if (p.i < 0) p = await pg.evaluate(PICK, [!want, s]);
    if (p.i < 0) { errs.push(`${info.id}: kein Knopf gefunden`); break; }
    // Hörstufen: erst das Ende der Hörsperre abwarten (sonst zählt die Antwort nicht), dann die Hörprobe
    if (info.hear) await pg.waitForFunction(HEAR_FREE, null, { timeout: 20000 }).catch(() => errs.push(`${info.id}: Hörsperre in Schritt ${s + 1} endet nicht`));
    await hoerCheck(pg, "vor", s, errs);
    if (before) await before(s, want, info);
    await pg.locator(p.sel).nth(p.i).click(); await pg.waitForTimeout(200);
    if (s === info.steps - 1) await hoerCheck(pg, "nach", s, errs);
    if (after) await after(`nach Schritt ${s + 1} (${want ? "richtig" : "daneben"})`, s);
    if (s < info.steps - 1) {
      // Schritt 1 daneben: „Weiter zu Schritt 2“; richtig: die Runde geht nach kurzer Zeit selbst weiter
      if (await vis(pg, "#pNext")) await pg.click("#pNext");
      else await pg.waitForFunction(STEP_READY, null, { timeout: 4000 }).catch(() => errs.push(`${info.id}: Schritt ${s + 2} kam nicht`));
      await pg.waitForTimeout(150);
      await unguarded(pg);
    }
  }
  return info;
}

// läuft in der Seite: Stand nach einer Antwort (Ergebniskarte da, andere Aufgabe da, Knöpfe zum Weitergehen)
const GO_STATE = async () => {
  const e = await import("./src/engine.js");
  const shown = (sel) => { const b = document.querySelector(sel); if (!b) return false;
    for (let a = b; a && a.nodeType === 1; a = a.parentElement) if (a.hidden || getComputedStyle(a).display === "none") return false; return true; };
  return { result: !document.querySelector("#pResult").hidden, moved: e.currentQuestion() !== window.__q,
    demoNext: shown("#pHelpsBody [data-demo-next]"), next: shown("#pNext") };
};

// Weiter zur nächsten Aufgabe: bei offener Vorführung über den Knopf am Ende der Vorführung (W2), sonst „Nächste
// Aufgabe“ unter den Antworten; nach „richtig“ ohne Wartezeit geht die Runde selbst weiter. Wartet, bis die nächste
// Aufgabe oder die Ergebniskarte da ist.
export async function goOn(pg) {
  for (let t = 0; t < 60; t++) {
    const st = await pg.evaluate(GO_STATE);
    if (st.result || st.moved) break;
    if (st.demoNext) await pg.click("#pHelpsBody [data-demo-next]");
    else if (st.next) await pg.click("#pNext");
    await pg.waitForTimeout(100);
  }
  await pg.waitForTimeout(150);
  await unguarded(pg);
}

// Nach „Weiter zu Schritt 2“ bzw. „Nächste Aufgabe“ nimmt die Runde SWITCH_GUARD lang keine Antwort an (Korrektur
// nach der Prüfung Welle 12, J-B2): warten, bis die Sperre vorbei ist (engine.isGuarded)
export async function unguarded(pg) {
  // waitForFunction wartet nicht auf ein Promise (ein Promise gilt als erfüllt): das Modul vorher holen, dann
  // synchron prüfen
  await pg.evaluate(async () => { window.__e = await import("./src/engine.js"); });
  await pg.waitForFunction(() => !window.__e.isGuarded(), null, { timeout: 3000 }).catch(() => {});
}

// Ganze Runde spielen, bis die Ergebniskarte da ist. decide(info, k) → right (wie bei answerQuestion) für die k-te
// Aufgabe (ab 0); info = { id, steps } der Aufgabe. onQuestion(info, k) vor, after(label, info, k) nach jedem Schritt.
export async function playRound(pg, decide, { onQuestion = null, after = null, errs = [], max = 14 } = {}) {
  for (let k = 0; k < max && !(await vis(pg, "#pResult")); k++) {
    const info = await pg.evaluate(CUR);
    if (!info) break;
    if (onQuestion) await onQuestion(info, k);
    await answerQuestion(pg, decide(info, k), after ? (label, s) => after(label, info, k, s) : null, errs);
    await goOn(pg);
  }
  const done = await vis(pg, "#pResult");
  if (!done) errs.push("playRound: keine Ergebniskarte");
  return done;
}


/* ---------- Stufen aus den Listen im Code (Welle 13, Schritt 7; Regel in CLAUDE.md) ---------- */

// Alle Stufen nach ID und das Paket jeder Stufe (aus PACKS)
export const LEVELS = Object.fromEntries(PACKS.flatMap((p) => p.levels.map((l) => [l.id, l])));
export const PACK_OF = Object.fromEntries(PACKS.flatMap((p) => p.levels.map((l) => [l.id, p])));
export const packById = (id) => {
  const p = PACKS.find((x) => x.id === id);
  if (!p) throw new Error(`Paket ${id} gibt es nicht (Pakete: ${PACKS.map((x) => x.id).join(", ")})`);
  return p;
};

// Prüft die Eigenschaften, wegen der ein Skript eine Stufe braucht, und gibt die ID zurück; sonst Abbruch mit dem,
// was die Stufe wirklich ist. props (alle optional): box (im Karteikasten = ohne Hilfen), helps (hat Hilfen), names
// (Namensraster), guess (nur zwei Knöpfe), needs (hat Voraussetzungen), input ("choices" | "letters"), twoSteps.
export function want(script, id, props = {}, why = "") {
  const l = LEVELS[id];
  const bad = [];
  const is = l ? {
    box: inBox(l), helps: hasHelps(l), names: usesNames(l), guess: !!l.guess, needs: needsOf(PACKS, id).length > 0,
    input: l.input || "letters", twoSteps: !!l.twoSteps,
  } : null;
  if (!l) bad.push("gibt es nicht");
  else for (const [k, v] of Object.entries(props)) if (is[k] !== v) bad.push(`${k} ist ${JSON.stringify(is[k])} statt ${JSON.stringify(v)}`);
  if (bad.length) {
    const what = l ? ` (${PACK_OF[id].title}, Stufe ${l.no} „${l.title.replace(/­/g, "")}“: ${JSON.stringify(is)})` : "";
    throw new Error(`${script}: Stufe ${id}${why ? ` (${why})` : ""} passt nicht – ${bad.join(", ")}${what}`);
  }
  return id;
}
// Stufe „früherer Bedeutung“ über eine Umbenennungstabelle (RENAMED_*), mit Prüfung wie want
export function renamed(script, table, oldId, props = {}, why = "") {
  const id = table[oldId];
  if (!id) throw new Error(`${script}: ${oldId} steht nicht in der Umbenennungstabelle (${Object.keys(table).join(", ")})`);
  return want(script, id, props, `früher ${oldId}${why ? `, ${why}` : ""}`);
}

// Tonarten-Auswahl für die Läufe (PLAN Welle 13, Schritt 7: vz 2, 4 und 7): kleinster Wert, Voreinstellung, größter
export const VZ_PROBE = [...new Set([VZ_WERTE[0], VZ_STANDARD, VZ_WERTE[VZ_WERTE.length - 1]])];

// läuft in der Seite: Jahrgang mit Tonarten-Auswahl in den gespeicherten Stand setzen (über store.setKlasse, also nur
// gültige Einstellungen; danach neu laden). k = { jahrgang, zweig, dran, vz } oder null (entfernen).
export const SET_KLASSE = async (k) => {
  const st = await import("./src/store.js");
  const s = JSON.parse(localStorage.getItem(st.KEY_V2));
  if (k) st.setKlasse(s, k); else st.clearKlasse(s);
  localStorage.setItem(st.KEY_V2, JSON.stringify(s));
  return s.klasse;
};

// läuft in der Seite: Wo steht die Stufe auf der Startseite? { found, disabled, closed (in einem zugeklappten Abschnitt
// oder Paket), sec (Abschnitt mit Jahrgang), pack, shut (Zahl der zugeklappten details darum, von außen nach innen mit
// data-probe="0", "1", … markiert, damit openLevel genau diese Köpfe anklickt) }
const WHERE = (id) => {
  const b = document.querySelector(`#levelList .level[data-id="${id}"]`);
  if (!b) return { found: false };
  document.querySelectorAll("#levelList [data-probe]").forEach((d) => d.removeAttribute("data-probe"));
  const shut = [];
  for (let d = b.parentElement.closest("details"); d; d = d.parentElement && d.parentElement.closest("details")) if (!d.open) shut.unshift(d);
  shut.forEach((d, k) => d.setAttribute("data-probe", String(k)));
  const sec = b.closest("details[data-sec]"), pack = b.closest("details[data-pack]");
  return { found: true, disabled: b.disabled, closed: shut.length > 0, shut: shut.length, sec: sec ? sec.dataset.sec : "", pack: pack ? pack.dataset.pack : "" };
};
// Alle zugeklappten Pakete und Abschnitte der Startseite aufklappen (für Läufe über alle Stufenkarten, Welle 15 B):
// nur die, die zu sind (erst lesen, dann klicken); Ergebnis: Zahl der aufgeklappten
export async function openAllPacks(pg) {
  let n = 0;
  for (let k = 0; k < 40; k++) {
    const i = await pg.evaluate(() => [...document.querySelectorAll("#levelList details")].findIndex((d) => !d.open && (!d.parentElement.closest("details") || d.parentElement.closest("details").open)));
    if (i < 0) return n;
    await pg.locator("#levelList details > summary").nth(await pg.evaluate((j) => { const all = [...document.querySelectorAll("#levelList details > summary")]; return all.indexOf(document.querySelectorAll("#levelList details")[j].querySelector(":scope > summary")); }, i)).click();
    await pg.waitForTimeout(80); n++;
  }
  throw new Error("openAllPacks: Pakete gehen nicht auf");
}
// Stufe auf der Startseite öffnen (Startkarte): Steht sie in einem zugeklappten Paket (Welle 15 B) oder im zugeklappten
// Abschnitt „Darüber hinaus“ (mit Jahrgang, z. B. Dreiklänge 15 und 16 in Jahrgang 7 ohne MuG), werden die Köpfe von
// außen nach innen aufgeklappt – nicht blind: erst lesen, nur bei „zu“ klicken, danach prüfen (LESSONS, Umschalter).
// Abbruch, wenn die Stufe fehlt, zu ist oder danach eine andere Stufe offen ist (Ausgabe: welche).
export async function openLevel(pg, id, script = "spiel.mjs") {
  await pg.click('.tab[data-view="home"]'); await pg.waitForTimeout(150);
  let w = await pg.evaluate(WHERE, id);
  if (!w.found) throw new Error(`${script}: Stufe ${id} steht nicht auf der Startseite`);
  for (let k = 0; k < w.shut; k++) { await pg.click(`#levelList [data-probe="${k}"] > summary`); await pg.waitForTimeout(120); }
  if (w.closed) {
    w = await pg.evaluate(WHERE, id);
    if (w.closed) throw new Error(`${script}: Abschnitt „${w.sec}“ bzw. Paket „${w.pack}“ mit Stufe ${id} geht nicht auf`);
  }
  if (w.disabled) throw new Error(`${script}: Stufe ${id} ist zu`);
  await pg.click(`#levelList .level[data-id="${id}"]`); await pg.waitForTimeout(250);
  const cur = await pg.evaluate(() => { try { return JSON.parse(localStorage.getItem("notenheld.v2")).current; } catch { return null; } });
  if (cur !== id) throw new Error(`${script}: Stufe ${id} angeklickt, offen ist ${cur}`);
  return w;
}

/* ---------- „Wiederholen nach Stoff“ (Welle 15 C, AP 6; PLAN „Feinplan Welle 15 C“) ---------- */

// Alle Stufen, die die Auswahlkarte zeigt: Stufen ohne Hilfen (repeat.boxIds) in der Reihenfolge der Pakete
export const STOFF_IDS = boxIds(PACKS);

// läuft in der Seite: Was die App aus dem gespeicherten Stand macht (nur Funktionen der App): je Stufe der Auswahlkarte
// offen (store.isUnlocked), gewählt (repeat.stoffOf), Beschriftung (practice.stoffLabel); dazu der Plan der Runde
// (repeat.stoffPlan mit dem Ton wie in der App), was fällig ist (repeat.due) und der Tag (store.today).
// arg: { ids, done } wie im Ansicht-Argument (ids: null = gemerkte Auswahl).
export const STOFF_EXPECT = async (arg = {}) => {
  const st = await import("./src/store.js"), r = await import("./src/repeat.js");
  const pr = await import("./src/views/practice.js"), au = await import("./src/audio.js");
  const { PACKS } = await import("./src/packs/index.js");
  const s = Object.assign(st.fresh(), JSON.parse(localStorage.getItem(st.KEY_V2) || "{}"));   // lesen ohne zu speichern
  const heute = st.today();
  const levels = PACKS.flatMap((p) => p.levels.filter(r.inBox).map((l) => ({ id: l.id, open: st.isUnlocked(s, p, l.id), label: pr.stoffLabel(l) })));
  const chosen = r.stoffOf(s, PACKS);
  // Vorschlag der Lehrkraft (Welle 15 E, AP 4): ids bereinigt (stoffLkOf), gleich (stoffLkGleich), zu = vorgeschlagen ∩
  // angehakt ∩ gesperrt (hier aus levels und chosen gezählt), Text der Zeile #stLkInfo aus practice.stoffLkInfo; ohne
  // Vorschlag null
  const lkIds = r.stoffLkOf(s, PACKS);
  let lk = null;
  if (lkIds.length) {
    const zu = levels.filter((l) => !l.open && chosen.includes(l.id) && lkIds.includes(l.id)).length;
    const gleich = r.stoffLkGleich(s, PACKS);
    lk = { ids: lkIds, n: lkIds.length, gleich, zu, text: pr.stoffLkInfo({ n: lkIds.length, gleich, zu }) };
  }
  return { heute, levels, chosen, due: r.due(s, PACKS, heute), suggest: r.stoffSuggest(s, PACKS), lk,
    plan: r.stoffPlan(s, PACKS, heute, { sound: au.available() }, { ids: arg.ids ?? null, done: arg.done || [] }) };
};

// läuft in der Seite: Was die Auswahlkarte zeigt (je Häkchen ID, Beschriftung, gewählt, gesperrt – Zeile mit
// st-locked –, bedienbar – Häkchen nicht disabled; Startknopf, Satz
// „Wähle mindestens eine Stufe.“, Vorschlag, aufgeklappte Pakete)
export const STOFF_CARD = () => {
  const box = document.querySelector("#pStoff");
  if (!box || box.hidden) return null;
  // Welle 15 E, AP 4: je Stufe die Marke „Vorschlag“ (lk) und ob sie die letzte Marke ist (lkLast); Zeile #stLkInfo und
  // Knopf #stLk
  const levels = [...box.querySelectorAll("[data-st-id]")].map((c) => ({ id: c.dataset.stId, checked: c.checked,
    locked: c.closest("label").classList.contains("st-locked"), disabled: c.disabled,
    label: (c.closest("label").querySelector(".st-name") || {}).textContent || "",
    lk: !!c.closest("label").querySelector(".st-lk-mark"), lkLast: !!c.closest("label").querySelector(".st-marks > .st-lk-mark:last-child") }));
  const shown = (sel) => { const e = box.querySelector(sel); return !!e && !e.hidden; };
  return { levels, start: shown("#stStart") && !box.querySelector("#stStart").disabled, none: shown("#stNone"), suggest: shown("#stSuggest"),
    lkInfo: shown("#stLkInfo") ? box.querySelector("#stLkInfo").textContent : null, lkBtn: shown("#stLk"),
    open: [...box.querySelectorAll(".st-details")].filter((d) => d.open).length, packs: box.querySelectorAll(".st-details").length };
};

// Text angleichen (geschützte Leerzeichen, weiches Trennzeichen, Leerraum; LESSONS: Texte nie roh vergleichen)
const normText = (t) => String(t || "").replace(/­/g, "").replace(/\s+/g, " ").trim();

// Auswahlkarte gegen die Rechnung der App (rein, getestet in test/screens.test.js): jede Stufe ohne Hilfen genau
// einmal, in der Reihenfolge der Pakete, mit der Beschriftung aus stoffLabel; gesperrt genau, wenn nicht offen;
// Häkchen nicht bedienbar genau, wenn gesperrt und nicht gewählt (Korrektur C2: eine gemerkte gesperrte Stufe lässt
// sich abwählen; fehlt disabled in der Karte, wird es nicht geprüft); gewählt genau, was stoffOf liefert; Startknopf frei genau, wenn eine offene Stufe gewählt ist. Gibt Fehlertexte zurück.
export function stoffCardDiff(exp, card) {
  if (!card) return ["Auswahlkarte nicht sichtbar"];
  const errs = [];
  const want = exp.levels.map((l) => l.id), got = card.levels.map((l) => l.id);
  if (got.join() !== want.join()) errs.push(`Stufen ${got.length} statt ${want.length} (fehlen: ${want.filter((id) => !got.includes(id)).join(", ") || "keine"}; zu viel: ${got.filter((id) => !want.includes(id)).join(", ") || "keine"})`);
  const chosen = new Set(exp.chosen);
  for (const l of exp.levels) {
    const c = card.levels.find((x) => x.id === l.id);
    if (!c) continue;
    if (normText(c.label) !== normText(l.label)) errs.push(`${l.id}: Beschriftung „${normText(c.label)}“ statt „${normText(l.label)}“`);
    if (c.locked === l.open) errs.push(`${l.id}: ${c.locked ? "gesperrt, obwohl offen" : "wählbar, obwohl gesperrt"}`);
    const dis = !l.open && !chosen.has(l.id);
    if (typeof c.disabled === "boolean" && c.disabled !== dis) errs.push(`${l.id}: Häkchen ${c.disabled ? "nicht bedienbar" : "bedienbar"}, erwartet ${dis ? "nicht bedienbar" : "bedienbar"}`);
    if (c.checked !== chosen.has(l.id)) errs.push(`${l.id}: ${c.checked ? "gewählt, obwohl nicht in stoffOf" : "nicht gewählt, obwohl in stoffOf"}`);
  }
  const canStart = exp.levels.some((l) => l.open && chosen.has(l.id));
  if (card.start !== canStart) errs.push(`Startknopf ${card.start ? "frei" : "gesperrt"}, erwartet ${canStart ? "frei" : "gesperrt"}`);
  if (card.none === canStart) errs.push(`Satz „Wähle mindestens eine Stufe.“ ${card.none ? "sichtbar" : "fehlt"}`);
  if ("lk" in exp) errs.push(...stoffLkDiff(exp, card));
  return errs;
}

// Vorschlag der Lehrkraft auf der Auswahlkarte (Welle 15 E, AP 4; nur wenn exp.lk gerechnet ist – STOFF_EXPECT liefert
// es immer, null ohne Vorschlag): mit Vorschlag steht #stLkInfo genau mit exp.lk.text da (K1 bzw. K2, dazu K3), der Knopf
// #stLk ist sichtbar und „Vorschlag für Jahrgang n“ nicht (F6); ohne Vorschlag fehlen Zeile und Knopf. Die Marke
// „Vorschlag“ steht genau an den offenen vorgeschlagenen Stufen, als letzte Marke (Felder lk/lkLast nur, wenn die Karte
// sie liefert). Gibt Fehlertexte zurück.
function stoffLkDiff(exp, card) {
  const errs = [], lk = exp.lk;
  if (lk) {
    if (normText(card.lkInfo) !== normText(lk.text)) errs.push(`Zeile zum Vorschlag „${normText(card.lkInfo)}“ statt „${normText(lk.text)}“`);
    if (card.lkBtn !== true) errs.push("Knopf „Vorschlag deiner Lehrkraft zurückholen“ fehlt");
    if (card.suggest) errs.push("Knopf „Vorschlag für Jahrgang n“ steht neben dem Vorschlag der Lehrkraft (F6)");
  } else {
    if (card.lkInfo !== null && card.lkInfo !== undefined) errs.push(`Zeile zum Vorschlag ohne Vorschlag („${normText(card.lkInfo)}“)`);
    if (card.lkBtn) errs.push("Knopf „Vorschlag deiner Lehrkraft zurückholen“ ohne Vorschlag");
  }
  const ids = new Set(lk ? lk.ids : []);
  for (const l of exp.levels) {
    const c = card.levels.find((x) => x.id === l.id);
    if (!c || typeof c.lk !== "boolean") continue;
    const want = l.open && ids.has(l.id);
    if (c.lk !== want) errs.push(`${l.id}: Marke „Vorschlag“ ${c.lk ? "steht da" : "fehlt"}, erwartet ${want ? "da" : "keine"}`);
    else if (want && c.lkLast === false) errs.push(`${l.id}: Marke „Vorschlag“ ist nicht die letzte Marke`);
  }
  return errs;
}

// Auswahlkarte über die Karte „Heute“ öffnen und alle Pakete darin aufklappen (nur die zugeklappten: erst lesen, dann
// klicken – LESSONS, Umschalter). Gibt STOFF_CARD zurück.
export async function openStoffCard(pg) {
  await pg.click('.tab[data-view="home"]'); await pg.waitForTimeout(150);
  await pg.click("#homeStoff"); await pg.waitForTimeout(250);
  await pg.waitForSelector("#pStoff:not([hidden])", { timeout: 3000 });
  const n = await pg.locator("#pStoff .st-details").count();
  for (let i = 0; i < n; i++) {
    if (!(await pg.locator("#pStoff .st-details").nth(i).evaluate((d) => d.open))) {
      await pg.locator("#pStoff .st-details > summary").nth(i).click(); await pg.waitForTimeout(40);
    }
  }
  const card = await pg.evaluate(STOFF_CARD);
  if (card && card.open !== card.packs) throw new Error(`openStoffCard: ${card.open} von ${card.packs} Paketen aufgeklappt`);
  return card;
}

// Kasten nach einer Stoff-Runde prüfen (rein, getestet in test/screens.test.js; Leitsätze des Feinplans) – before und
// after sind Spielstände vor und nach der Runde, perLevel = [{ id, n, ok }] die gespielten Aufgaben, heute der Tag.
// Erwartung je Stufe mit den Funktionen der App (isDueEntry, passed, ABSTAENDE, enter-Regel):
// - fällig, mindestens MIN_AUFGABEN_GRUNDLAGE Aufgaben, bestanden → ein Fach weiter (höchstens FAECHER), fällig nach
//   dessen Abstand, zuletzt heute („vor“);
// - ohne Eintrag, nie gespielt, mindestens MIN_AUFGABEN_GRUNDLAGE Aufgaben, alle richtig → Fach 1, morgen („neu“);
// - ohne Eintrag, nie gespielt, mindestens ein Fehler → ebenfalls Fach 1, morgen („nieMitFehler“; B2 nach der
//   Nachprüfung, Sandra 08.12.2026: c);
// - sonst bleibt der Eintrag genau, wie er war (auch: fehlt weiter) („gleich“).
// Dazu über alle Einträge: nie ein Fach zurück, keine Änderung an Stufen außerhalb der Runde, state.levels gleich,
// state.stoff gleich. Ergebnis { errs, kinds: { vor, neu, gleich, faelligNicht, nieMitFehler } } (Zähler für die Ausgabe).
export function stoffBoxDiff(before, after, perLevel, heute) {
  const errs = [], kinds = { vor: 0, neu: 0, gleich: 0, faelligNicht: 0, nieMitFehler: 0 };
  const rb = before.rep || {}, ra = after.rep || {};
  const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
  const inRound = new Map((perLevel || []).map((e) => [e.id, e]));
  for (const id of new Set([...Object.keys(rb), ...Object.keys(ra)])) {
    if (rb[id] && ra[id] && ra[id].fach < rb[id].fach) errs.push(`${id}: Fach ${rb[id].fach} → ${ra[id].fach} (zurückgestuft)`);
    if (rb[id] && !ra[id]) errs.push(`${id}: Eintrag im Kasten verschwunden`);
    if (!inRound.has(id) && !same(rb[id], ra[id])) errs.push(`${id}: nicht in der Runde, Eintrag geändert ${JSON.stringify(rb[id])} → ${JSON.stringify(ra[id])}`);
  }
  for (const e of inRound.values()) {
    const l = LEVELS[e.id], b = rb[e.id], a = ra[e.id];
    const guess = !!l && l.guess === true;
    let exp;
    if (b && isDueEntry(b, heute) && e.n >= MIN_AUFGABEN_GRUNDLAGE && passed(e.n, e.n - e.ok, guess)) {
      const fach = Math.min(FAECHER, b.fach + 1);
      exp = { fach, faellig: addDays(heute, ABSTAENDE[fach - 1]), zuletzt: heute }; kinds.vor++;
    } else if (!b && !(((before.levels || {})[e.id] || {}).played > 0) && inBox(l) && e.n >= MIN_AUFGABEN_GRUNDLAGE && e.ok === e.n) {
      exp = { fach: 1, faellig: addDays(heute, ABSTAENDE[0]), zuletzt: heute }; kinds.neu++;
    } else if (!b && !(((before.levels || {})[e.id] || {}).played > 0) && inBox(l) && e.ok < e.n) {
      // B2 (Sandra 08.12.2026, c): nie gespielt mit Fehler → ebenfalls Fach 1, morgen fällig
      exp = { fach: 1, faellig: addDays(heute, ABSTAENDE[0]), zuletzt: heute }; kinds.nieMitFehler++;
    } else {
      exp = b; kinds.gleich++;
      if (b && isDueEntry(b, heute)) kinds.faelligNicht++;
    }
    const pick = (x) => (x ? { fach: x.fach, faellig: x.faellig, zuletzt: x.zuletzt } : null);
    if (!same(pick(a), pick(exp))) errs.push(`${e.id} (${e.ok} von ${e.n}): Kasten ${JSON.stringify(pick(b))} → ${JSON.stringify(pick(a))}, erwartet ${JSON.stringify(pick(exp))}`);
  }
  if (!same(before.levels, after.levels)) errs.push("state.levels hat sich geändert (Sterne/Freischaltung)");
  if (!same(before.stoff, after.stoff)) errs.push(`gemerkte Auswahl geändert: ${JSON.stringify(before.stoff)} → ${JSON.stringify(after.stoff)}`);
  return { errs, kinds };
}

/* ---------- Welle 15 D, AP 3: Karte „Fortschritt sichern“ (ueberlauf.mjs, pruefung.mjs) ---------- */

// iPhone-Safari (wie in test/sicherung.test.js): mit diesem userAgent zeigt die Statistik den Tipp „Zum Home-Bildschirm“
export const IPHONE_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";

// Probe-Stände und Dateien für die Karte (rein, getestet in test/screens.test.js). Beide Stände aus fresh(), Zahlen
// erfunden und groß (längste Dialogzeilen): das Gerät mit 2 Sternen je Stufe und fünfstelliger Zahl der Aufgaben, die
// Sicherung mit 3 Sternen je Stufe und sechsstelliger Zahl. Dateien: die Sicherung (backupText), dieselbe mit format + 1
// („neuer“) und eine fremde Datei („keine“). Die erwarteten Texte kommen aus src/sicherung.js: Meldungen, Tipp und die
// Dialogzeilen über readBackup und summary – so wie die App sie rechnet. Bricht ab, wenn die Probe nicht ist, wofür
// sie gebraucht wird (Datei lesbar, „neuer“ und „keine“ wirklich so gelesen, Zahlen groß).
export function sicherungProbe(now = new Date()) {
  const stand = (stars, answered) => {
    const s = fresh();
    for (const p of PACKS) for (const l of p.levels) s.levels[l.id] = { stars, best: 10, played: 1, last: 10, day: today(now) };
    return Object.assign(s, { answered, correct: Math.floor(answered * 0.8), xp: answered * 10 });
  };
  const geraet = stand(2, 98765), sicherung = stand(3, 123456);
  const datei = backupText(sicherung, now);
  const neuer = JSON.stringify({ ...JSON.parse(datei), format: SICHERUNG_FORMAT + 1 });
  const fremd = JSON.stringify({ app: "andere", stand: { levels: {} } });
  const ids = boxIds(PACKS);
  const r = readBackup(datei, ids, now);
  if (!r.ok) throw new Error("sicherungProbe: die Sicherung lässt sich nicht lesen");
  if (readBackup(neuer, ids, now).grund !== "neuer") throw new Error("sicherungProbe: die Datei mit format + 1 gilt nicht als „neuer“");
  if (readBackup(fremd, ids, now).grund !== "keine") throw new Error("sicherungProbe: die fremde Datei gilt nicht als „keine“");
  const sumD = summary(r.stand, PACKS), sumG = summary(geraet, PACKS);
  if (sumD.sterne < 100 || sumD.aufgaben < 100000 || sumG.sterne < 100 || sumG.aufgaben < 10000) throw new Error(`sicherungProbe: Zahlen nicht groß (${JSON.stringify({ sumD, sumG })})`);
  return {
    geraet, sicherung, files: { datei, neuer, fremd },
    expect: {
      name: backupName(now), erstellt: MSG_ERSTELLT(backupName(now)), geladen: MSG_GELADEN, keine: MSG_KEINE, neuer: MSG_NEUER, tipp: HOME_TIPP,
      datei: dlgDatei(r.tag, sumD), geraet: dlgGeraet(sumG), aufgaben: sicherung.answered,
    },
  };
}

// läuft in der Seite: was die Karte „Fortschritt sichern“ und der Dialog zeigen (Text, sichtbar, offen)
export const SICHERUNG_VIEW = () => {
  const t = (sel) => { const e = document.querySelector(sel); return e ? e.textContent : null; };
  const shown = (sel) => { const e = document.querySelector(sel); if (!e || e.hidden) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const dlg = document.querySelector("#sicherungDialog");
  return { msg: t("#sBackupMsg"), tip: shown("#sHomeTip") ? t("#sHomeTip") : "", dialog: !!(dlg && dlg.open),
    datei: t("#sicherungDatei"), geraet: t("#sicherungGeraet"), backup: shown("#sBackup"), restore: shown("#sRestore") };
};

// Ansicht gegen die Erwartung (rein, getestet in test/screens.test.js): Meldung genau (auch "" ohne Meldung), Tipp genau
// HOME_TIPP mit iPhone-UA bzw. unsichtbar, Dialog offen genau wie erwartet und dann beide Zeilen genau wie
// dlgDatei/dlgGeraet (mit den geschützten Leerzeichen zwischen Zahl und Wort), beide Knöpfe sichtbar.
// want = { msg, tip, dialog, datei?, geraet? }. Gibt Fehlertexte zurück.
export function sicherungDiff(want, view) {
  if (!view) return ["Karte „Fortschritt sichern“ nicht gefunden"];
  const errs = [];
  if (view.msg !== want.msg) errs.push(`Meldung „${view.msg}“ statt „${want.msg}“`);
  if (view.tip !== want.tip) errs.push(want.tip ? `Tipp fehlt oder anders („${view.tip}“)` : `Tipp sichtbar, obwohl kein iPhone/iPad („${view.tip}“)`);
  if (view.dialog !== want.dialog) errs.push(`Dialog ${view.dialog ? "offen" : "zu"}, erwartet ${want.dialog ? "offen" : "zu"}`);
  if (want.dialog) {
    if (view.datei !== want.datei) errs.push(`Dialogzeile „${view.datei}“ statt „${want.datei}“`);
    if (view.geraet !== want.geraet) errs.push(`Dialogzeile „${view.geraet}“ statt „${want.geraet}“`);
  }
  if (!view.backup || !view.restore) errs.push("Knopf „Sicherung speichern“ oder „Sicherung laden“ nicht sichtbar");
  return errs;
}

// „Sicherung laden“ klicken und im Dateidialog die Datei wählen (wie die Schülerin: der Knopf leert erst die Meldung,
// dann öffnet er das versteckte <input type="file">)
export async function sicherungWaehlen(pg, text, name = "probe.json") {
  const [fc] = await Promise.all([pg.waitForEvent("filechooser", { timeout: 5000 }), pg.click("#sRestore")]);
  await fc.setFiles({ name, mimeType: "application/json", buffer: Buffer.from(text, "utf8") });
}

// „Sicherung speichern“ klicken und den Download abwarten (Chromium ohne Teilen-Blatt); gibt den Dateinamen zurück
export async function sicherungSpeichern(pg) {
  const [dl] = await Promise.all([pg.waitForEvent("download", { timeout: 5000 }), pg.click("#sBackup")]);
  return dl.suggestedFilename();
}

/* ---------- Welle 15 E, AP 4: Vorschlag der Lehrkraft (ueberlauf.mjs, vorschlag.mjs, pruefung.mjs) ---------- */

// Je Paket die Auswahl „bis Stufe n“ mit der längsten Beschriftung, die nicht die Voreinstellung des Jahrgangs ist
// (wie in ueberlauf.mjs seit Welle 13; aus optionsFor) – „eigene Auswahl“ in allen Paketen
export const eigenDran = (jahrgang, zweig = null) => Object.fromEntries(PACKS.map((p) => {
  const pre = dranFor(jahrgang, zweig)[p.id] || 0;
  return [p.id, optionsFor(p).filter((x) => x.value !== pre).sort((a, b) => b.label.length - a.label.length)[0].value];
}));

// Probe-Stände und Links für den Vorschlag (rein, getestet in test/screens.test.js). Jeder Stand kommt aus fresh() und
// bekommt die Einstellung über repeat.uebernimmKlasse (den Weg von „Übernehmen“); jede Einstellung ist das Ergebnis von
// parseLink(buildLink(…)) (kanonisch, so wie sie aus einem Link kommt). Was ein Stand bedeutet (Text im Dialog, Zusatz
// K6, Zeile auf der Karte, gesperrte Stufen), rechnet die Probe mit den Funktionen der App nach und bricht ab, wenn der
// Stand nicht ist, wofür er gebraucht wird:
// - lang: der längste klasseText (geprüft gegen alle Jahrgänge × Zweig × Voreinstellung/eigene Auswahl × Tonarten mit
//   allen Stufen im Vorschlag (37, seit Welle Kadenz 41)); kein QR-Code (qrSvg null)
// - dialoge: neuer Vorschlag mit eigener anderer Auswahl (STOFF_NOTE_NEU + STOFF_NOTE_ERSETZT, dazu die längste Zeile
//   „Bisher“), neuer Vorschlag ohne eigene Auswahl (STOFF_NOTE_NEU), Link ohne Vorschlag (STOFF_NOTE_ENTFAELLT),
//   „Jahrgang entfernen“ mit Vorschlag (STOFF_NOTE_ENTFAELLT); jeder Link fragt (nicht sameKlasse)
// - karten: „gleich“ (alle Stufen offen, alle vorgeschlagen und angehakt, je Stufe die meisten Marken: beste Runde,
//   ↻ wieder dran, Vorschlag), „teil“ (alle offen, jede zweite Stufe vorgeschlagen) und „mit gesperrten“ (Jahrgang 5, alle vorgeschlagen, ein Teil gesperrt, mindestens
//   zwei – Mehrzahl in K3 –, mindestens eine offen)
// - startseite: Stand mit dem längsten klasseText (Startseite klasseHint, Statistik klasseNote)
export function vorschlagProbe(base = BASE, heute = today()) {
  const hashOf = (k) => buildLink(base, k, PACKS).slice(base.length);
  const kanon = (raw, was) => {
    const k = parseLink(hashOf(raw), PACKS);
    if (!k || klasseText(k) !== klasseText(raw)) throw new Error(`vorschlagProbe: ${was} – Link liest sich nicht zurück (${hashOf(raw)})`);
    return k;
  };
  const alle = STOFF_IDS;
  // längster klasseText
  const lang = kanon({ jahrgang: 13, zweig: "mug", dran: eigenDran(13, "mug"), vz: VZ_WERTE.at(-1), stoff: alle }, "lang");
  let max = 0;
  for (const j of JAHRGAENGE) for (const z of [null, "mug"]) for (const eigen of [false, true]) for (const vz of VZ_WERTE) {
    max = Math.max(max, klasseText({ jahrgang: j, zweig: z, dran: eigen ? eigenDran(j, z) : dranFor(j, z), vz, stoff: alle }).length);
  }
  if (klasseText(lang).length !== max) throw new Error(`vorschlagProbe: „${klasseText(lang)}“ ist nicht der längste klasseText (${max})`);
  if (qrSvg(buildLink(base, lang, PACKS), { scale: 8, label: "" }) !== null) throw new Error("vorschlagProbe: der längste Link passt noch in einen QR-Code");
  const alt = kanon({ jahrgang: 12, zweig: "mug", dran: eigenDran(12, "mug"), vz: VZ_WERTE[0], stoff: alle.slice(1) }, "alt");
  const ohne = kanon({ jahrgang: 7, zweig: null, dran: dranFor(7) }, "ohne Vorschlag");
  const fuenf = kanon({ jahrgang: 5, zweig: null, dran: dranFor(5), stoff: alle }, "Jahrgang 5 mit allen");
  const haelfte = kanon({ jahrgang: 5, zweig: null, dran: dranFor(5), stoff: alle.filter((_, i) => i % 2 === 0) }, "Jahrgang 5 mit jeder zweiten");
  const mit = (k, more = (s) => s) => { const s = more(fresh()); uebernimmKlasse(s, PACKS, k); return s; };

  const dialog = (name, s, hash, zusatz) => {
    const k = parseLink(hash, PACKS);
    if (!k) throw new Error(`vorschlagProbe: ${name} – Link ungültig`);
    if (k.keine ? !s.klasse : sameKlasse(k, s.klasse)) throw new Error(`vorschlagProbe: ${name} – der Link fragt nicht`);
    const note = klasseStoffNote(s, PACKS, k);
    if (note !== zusatz) throw new Error(`vorschlagProbe: ${name} – Zusatz „${note}“ statt „${zusatz}“`);
    return { name, s, hash, k, what: k.keine ? "" : klasseText(k), zusatz: note, bisher: s.klasse ? klasseText(s.klasse) : "" };
  };
  const eigen = mit(alt, (s) => s);
  setStoff(eigen, PACKS, [alle[0]]);
  const dialoge = [
    dialog("neuer Vorschlag, eigene Auswahl wird ersetzt (längste Texte)", eigen, hashOf(lang), `${STOFF_NOTE_NEU} ${STOFF_NOTE_ERSETZT}`),
    dialog("neuer Vorschlag ohne eigene Auswahl", fresh(), hashOf(lang), STOFF_NOTE_NEU),
    dialog("Link ohne Vorschlag, Vorschlag entfällt", mit(lang), hashOf(ohne), STOFF_NOTE_ENTFAELLT),
    dialog("Jahrgang entfernen mit Vorschlag", mit(lang), "#klasse=keine", STOFF_NOTE_ENTFAELLT),
  ];

  const gleich = mit(fuenf, (s) => {
    s.unlockAll = true;
    for (const id of alle) {
      s.levels[id] = { stars: 1, best: 7, played: 1, last: 7, day: addDays(heute, -4) };
      s.rep[id] = { fach: 2, faellig: addDays(heute, -1), zuletzt: addDays(heute, -4) };
    }
    return s;
  });
  if (!stoffLkGleich(gleich, PACKS) || stoffOf(gleich, PACKS).join() !== alle.join()) throw new Error("vorschlagProbe: Karte „gleich“ – Auswahl ist nicht der Vorschlag");
  const gesperrt = mit(fuenf);
  const offenIds = (s) => alle.filter((id) => isUnlocked(s, PACK_OF[id], id));
  const zu = alle.length - offenIds(gesperrt).length;
  if (!stoffLkGleich(gesperrt, PACKS) || zu < 2 || !offenIds(gesperrt).length) throw new Error(`vorschlagProbe: Karte „mit gesperrten“ – ${zu} gesperrt, ${offenIds(gesperrt).length} offen`);
  if (offenIds(gleich).length !== alle.length) throw new Error("vorschlagProbe: Karte „gleich“ – nicht alle Stufen offen");
  // „gleich“: je Stufe drei Marken – beste Runde, ↻ wieder dran, zuletzt Vorschlag (Prüfung AP 4, B1/M4), aus stoffModel
  const drei = vorschlagDreiMarken(gleich, heute);
  if (drei !== alle.length) throw new Error(`vorschlagProbe: Karte „gleich“ – nur ${drei} von ${alle.length} Stufen mit drei Marken (beste Runde, wieder dran, Vorschlag)`);
  // „teil“: alle offen, jede zweite Stufe vorgeschlagen – offene Stufen ohne Vorschlag tragen keine Marke (Gegenprobe B1)
  const teil = mit(haelfte, (s) => ({ ...s, unlockAll: true }));
  if (!stoffLkGleich(teil, PACKS) || offenIds(teil).length !== alle.length || stoffLkOf(teil, PACKS).length * 2 > alle.length + 1) throw new Error("vorschlagProbe: Karte „teil“ passt nicht");

  return {
    hashOf, lang, alt, ohne, fuenf, dialoge,
    karten: { gleich, gesperrt, teil, zu, offen: offenIds(gesperrt) },
    startseite: { s: mit(lang), hint: klasseHint(lang), note: klasseNote(lang) },
    lehrkraft: { alle: stoffZahlText(alle.length), langText: klasseText(lang), qrTooLong: QR_TOO_LONG },
  };
}

// Zahl der Stufen der Auswahlkarte, die genau die Marken „beste Runde“, „↻ wieder dran“ und zuletzt „Vorschlag“ tragen
// (Arten aus practice.stoffMarks und stoffModel: best, due, lk) – für die Karte „gleich“ (rein, getestet)
export const MARKEN_GLEICH = ["best", "due", "lk"];
export function vorschlagDreiMarken(s, heute = today()) {
  return stoffModel(s, PACKS, heute, { available: true }).groups.flatMap((g) => g.levels)
    .filter((l) => l.marks.map((m) => m.k).join() === MARKEN_GLEICH.join()).length;
}

// läuft in der Seite: Texte des Dialogs zum Link der Lehrkraft
export const KLASSE_DIALOG = () => {
  const t = (sel) => { const e = document.querySelector(sel); return e && !e.hidden ? e.textContent : ""; };
  const d = document.querySelector("#klasseDialog");
  return { open: !!(d && d.open), title: t("#klasseTitle"), what: t("#klasseWhat"), note: t("#klasseNote"), bisher: t("#klasseBisher") };
};

// Dialog gegen die Erwartung aus vorschlagProbe (rein, getestet): offen; „Was“ genau klasseText (beim Entfernen leer);
// der Zusatz K6 steht genau einmal am Ende von #klasseNote (hinter dem vorhandenen Satz); „Bisher“ nennt klasseText der
// bisherigen Einstellung. Gibt Fehlertexte zurück.
export function klasseDialogDiff(want, view) {
  if (!view || !view.open) return ["Dialog nicht offen"];
  const errs = [], note = normText(view.note), z = normText(want.zusatz);
  if (normText(view.what) !== normText(want.what)) errs.push(`„${normText(view.what)}“ statt „${normText(want.what)}“`);
  if (z && (!note.endsWith(` ${z}`) || note.split(z).length !== 2)) errs.push(`Zusatz „${z}“ nicht genau einmal am Ende („${note}“)`);
  if (!z && [STOFF_NOTE_NEU, STOFF_NOTE_ERSETZT, STOFF_NOTE_ENTFAELLT].some((x) => note.includes(normText(x)))) errs.push(`Zusatz ohne Änderung am Vorschlag („${note}“)`);
  if (want.bisher ? !normText(view.bisher).includes(normText(want.bisher)) : view.bisher) errs.push(`Bisher „${normText(view.bisher)}“, erwartet ${want.bisher ? `„${normText(want.bisher)}“` : "nichts"}`);
  return errs;
}

/* ---------- Welle 15 H: Knöpfe im Dialog bei kleinem Fenster (Fable C2), Breite der Seite „Für Lehrkräfte“ (AP 4 C8) ---------- */

// läuft in der Seite: der offene Dialog sel (Vorgabe #klasseDialog) einmal ganz oben (scrollTop 0) und einmal ganz
// gerollt gemessen; danach wie vorher. oben: sichtbarer Teil des Dialogs (Polsterkante, ohne Rand), Lage der Knöpfe der
// Knopfzeile .klasse-actions und Oberkante der Überschrift; ganz: Oberkante der Knopfzeile und Unterkante des tiefsten
// sichtbaren Texts (h2, p). rollt: Inhalt höher als der Dialog.
export const DIALOG_KNOEPFE = (sel = "#klasseDialog") => {
  const d = document.querySelector(sel);
  if (!d || !d.open) return null;
  const r = (e) => e.getBoundingClientRect();
  const sicht = () => { const b = r(d); return { oben: b.top + d.clientTop, unten: b.top + d.clientTop + d.clientHeight }; };
  const zeile = d.querySelector(".klasse-actions");
  const knoepfe = zeile ? [...zeile.querySelectorAll("button")] : [];
  const texte = [...d.querySelectorAll("h2, p")].filter((e) => !e.hidden && r(e).height > 0);
  const vorher = d.scrollTop;
  d.scrollTop = 0;
  const oben = { ...sicht(), knoepfe: knoepfe.map((k) => ({ id: k.id, top: r(k).top, bottom: r(k).bottom })), titel: texte.length ? r(texte[0]).top : null };
  d.scrollTop = d.scrollHeight;
  const ganz = { zeile: zeile ? r(zeile).top : null, text: Math.max(...texte.map((e) => r(e).bottom)) };
  d.scrollTop = vorher;
  return { rollt: d.scrollHeight > d.clientHeight + 1, fenster: innerHeight, oben, ganz };
};

// Messung aus DIALOG_KNOEPFE gegen die Erwartung (rein, getestet): ganz oben sind beide Knöpfe ganz im sichtbaren Teil
// des Dialogs und im Fenster, die Überschrift ist zu sehen; ganz gerollt verdeckt die Knopfzeile keinen Text. Gibt
// Fehlertexte zurück.
export function dialogKnoepfeDiff(m) {
  if (!m) return ["Dialog nicht offen"];
  const errs = [], px = (x) => Math.round(x), o = m.oben;
  if (o.knoepfe.length !== 2) errs.push(`${o.knoepfe.length} Knöpfe in .klasse-actions statt 2`);
  for (const k of o.knoepfe) {
    if (k.top < o.oben - 0.5 || k.bottom > Math.min(o.unten, m.fenster) + 0.5) errs.push(`#${k.id} ohne Rollen nicht ganz zu sehen (${px(k.top)}–${px(k.bottom)} px, sichtbar ${px(o.oben)}–${px(Math.min(o.unten, m.fenster))} px)`);
  }
  if (o.titel === null || o.titel < o.oben - 0.5) errs.push("Überschrift ohne Rollen nicht zu sehen");
  if (m.ganz.zeile === null) errs.push("keine Knopfzeile .klasse-actions");
  else if (m.ganz.text > m.ganz.zeile + 0.5) errs.push(`ganz gerollt verdeckt die Knopfzeile Text (Text bis ${px(m.ganz.text)} px, Zeile ab ${px(m.ganz.zeile)} px)`);
  return errs;
}

// läuft in der Seite: misst die Elemente zu sel (und alles darin, sichtbar): ragt etwas über das Fenster oder über den
// nächsten Rahmen (Karte, Dialog, Leiste) hinaus, ist die Seite breiter als das Fenster? Ergebnis { n, raus, breit,
// hoehe } (hoehe: Höhe des ersten Elements in px). Für vorschlag.mjs in allen drei Motoren (ohne OVERLAP aus ueberlauf.mjs).
export const MISS = (sel) => {
  const de = document.documentElement, raus = [];
  const shown = (e) => { for (let a = e; a && a.nodeType === 1; a = a.parentElement) { const s = getComputedStyle(a);
    if (s.display === "none" || s.visibility === "hidden" || a.hidden) return false; if (a.tagName === "DETAILS" && !a.open && a !== e && !e.closest("summary")) return false; }
    const r = e.getBoundingClientRect(); return r.width > 0.5 && r.height > 0.5; };
  const els = [...document.querySelectorAll(sel)];
  for (const root of els) for (const e of [root, ...root.querySelectorAll("*")]) {
    if (!shown(e) || e.closest(".sr-only")) continue;
    const r = e.getBoundingClientRect(), f = (e.parentElement && e.parentElement.closest(".card, dialog, .update-bar")) || de;
    const fr = f === de ? { left: 0, right: de.clientWidth } : f.getBoundingClientRect();
    if (r.left < Math.max(0, fr.left) - 1 || r.right > Math.min(de.clientWidth, fr.right) + 1) raus.push(`${e.tagName.toLowerCase()}${e.id ? "#" + e.id : ""}.${[...e.classList].join(".")} „${(e.textContent || "").trim().slice(0, 30)}“`);
  }
  const h = els[0] ? Math.round(els[0].getBoundingClientRect().height) : 0;
  return { n: els.length, raus: [...new Set(raus)], breit: de.scrollWidth > innerWidth + 0.5, hoehe: h };
};

/* ---------- Welle „Liedanfänge“, AP 5: Lerntafel „Liedanfänge als Merkhilfe“ und Block in den Hilfen ---------- */

// 60 Zeichen aus einem Baustein (ohne Leerraum am Ende, damit fuegeHinzu nichts kürzt)
const LIED_LANG = (baustein) => { let t = ""; while (t.length < LIED_MAX) t += baustein; return t.slice(0, LIED_MAX).replace(/\s$/, "x"); };
// je Platz drei Texte aus LIED_MAX Zeichen, der erste ohne jede Stelle zum Umbrechen (kein Leerraum, kein Binde- oder
// Gedankenstrich, kein Schrägstrich; Prüfung Fable AP 5, B1 – „Liedbeispiel-ohne-…“ brach an den Bindestrichen um)
// (PLAN Welle „Liedanfänge“, Abschnitt 5 und AP 5)
export const OHNE_UMBRUCH = (t) => !/[\s\-\u2010-\u2015\/]/.test(t);
export const LIED_PROBE_TEXTE = Object.freeze([
  LIED_LANG("LiedbeispielOhneLeerzeichenWM"),
  LIED_LANG("Mein eigenes Beispiel mit einer langen Liedzeile "),
  LIED_LANG("Noch ein Lied, das genau so anfängt wie hier "),
]);

// Probe-Stände und Erwartungen für Tafel und Block (rein, getestet in test/screens.test.js; ueberlauf.mjs und
// pruefung.mjs). Beide Stände aus fresh(); der volle bekommt seine Beispiele nur über fuegeHinzu (der Schreibweg der
// App), je Platz aus PLAETZE LIED_JE_PLATZ Texte aus LIED_MAX Zeichen. Die Stufen des Blocks kommen aus PACKS über
// LIED_STUFEN (Paket „Hören“), die längsten Titel aus LIEDER (Tafel) bzw. aus den ersten Liedern der Plätze, die der
// Block zeigt (blockKeys, platzOfKey, erstesLied). Bricht ab, wenn die Probe nicht ist, wofür sie gebraucht wird: eine
// Stufe aus LIED_STUFEN fehlt oder hat keine Hilfen, ein Text wird abgelehnt oder gekürzt, ein Platz ist nicht voll,
// der leere Stand trägt ein Feld lieder, ein vierter Text gilt nicht als „voll“.
export function liederProbe() {
  const hoeren = packById("hoeren");
  const stufen = LIED_STUFEN.map((no) => {
    const l = hoeren.levels.find((x) => x.no === no);
    if (!l) throw new Error(`liederProbe: LIED_STUFEN nennt ${no}, im Paket „${hoeren.title}“ gibt es diese Stufe nicht`);
    if (!hasHelps(l)) throw new Error(`liederProbe: ${l.id} (aus LIED_STUFEN) hat keine Hilfen – der Block stünde nirgends`);
    return l;
  });
  // alle Stufen offen (unlockAll, die Demo-Freischaltung der App), damit die Hilfen der LIED_STUFEN erreichbar sind
  const leer = { ...fresh(), unlockAll: true };
  if ("lieder" in leer) throw new Error("liederProbe: fresh() trägt ein Feld lieder");
  const voll = { ...fresh(), unlockAll: true };
  for (const p of PLAETZE) for (const t of LIED_PROBE_TEXTE) {
    const r = fuegeHinzu(voll, p.id, t);
    if (!r.ok || r.text !== t) throw new Error(`liederProbe: ${p.id} „${t}“ nicht so gespeichert (${r.grund})`);
  }
  for (const p of PLAETZE) {
    const e = eigeneOf(voll, p.id);
    if (e.length !== LIED_JE_PLATZ || e.some((t) => t.length !== LIED_MAX) || !e.some(OHNE_UMBRUCH)) {
      throw new Error(`liederProbe: Platz ${p.id} trägt nicht ${LIED_JE_PLATZ} Texte aus ${LIED_MAX} Zeichen, einen ohne Stelle zum Umbrechen`);
    }
  }
  for (const l of stufen) if (!isUnlocked(voll, hoeren, l.id) || !isUnlocked(leer, hoeren, l.id)) throw new Error(`liederProbe: ${l.id} ist im Probe-Stand zu`);
  const vierter = fuegeHinzu(structuredClone(voll), PLAETZE[0].id, "Ein viertes Beispiel");
  if (vierter.ok || vierter.grund !== "voll") throw new Error("liederProbe: ein vierter Text gilt nicht als „voll“");
  const laengster = (liste) => liste.reduce((m, l) => (l.titel.length > m.titel.length ? l : m));
  const block = Object.fromEntries(stufen.map((l) => [l.id, blockKeys(l.no).map((k) => erstesLied(platzOfKey(k).id)).filter(Boolean)]));
  for (const [id, b] of Object.entries(block)) if (!b.length) throw new Error(`liederProbe: Block von ${id} ohne Lied`);
  const tafelTitel = laengster(LIEDER).titel, blockTitel = laengster(Object.values(block).flat()).titel;
  return {
    leer, voll, stufen: stufen.map((l) => l.id), tafelTitel, blockTitel,
    tafelLaengste: LIEDER.filter((l) => l.titel.length === tafelTitel.length).map((l) => l.titel),
    expect: {
      titel: LIED_TEXTE.titel, plaetze: PLAETZE.length, felder: PLAETZE.length, eigene: PLAETZE.length * LIED_JE_PLATZ,
      leerePlaetze: PLAETZE.filter((p) => !liederVon(p.id).length).length, lieder: LIEDER.length,
      voll: meldungEigen(vierter), speicher: LIED_TEXTE.speicherGeraet,
      // Korrektur-AP (K4): nach „Entfernen“ passt wieder ein Text („Gespeichert.“); der Text dafür
      nachEntfernen: meldungEigen(fuegeHinzu(structuredClone(leer), PLAETZE[0].id, "Ein neues Beispiel")), neuText: "Ein neues Beispiel",
      block: Object.fromEntries(Object.entries(block).map(([id, b]) => [id, { zeilen: b.length, titel: b.map((l) => l.titel) }])),
    },
  };
}

// läuft in der Seite: was Tafel bzw. Block zeigen (Zahlen und Texte)
export const LIEDER_VIEW = () => {
  const t = document.querySelector("#view-learn [data-lied-tafel]");
  const b = document.querySelector("[data-lied-block]");
  const zahl = (root, sel) => (root ? root.querySelectorAll(sel).length : 0);
  return {
    tafel: !!t, plaetze: zahl(t, "[data-lied-platz]"), felder: zahl(t, "[data-lied-feld]"), eigene: zahl(t, ".lied-eigen-text"),
    lieder: zahl(t, ".lied-zeile"), leer: zahl(t, ".lied-leer"), weiterOffen: !!(t && t.querySelector("details.lied-weiter").open),
    tafelText: t ? t.textContent : "",
    block: b ? b.dataset.liedBlock : null, zeilen: zahl(b, ".lied-block-zeile"), blockEigen: zahl(b, ".lied-block-eigen"),
    blockText: b ? b.textContent : "",
  };
};

// Ansicht gegen die Erwartung (rein, getestet in test/screens.test.js). want = { ort: "tafel", voll } oder
// { ort: "block", stufe, voll }; exp = liederProbe().expect, titel = der längste Titel, der zu sehen sein muss.
export function liederDiff(want, view, exp, titel) {
  const errs = [];
  if (want.ort === "tafel") {
    if (!view.tafel) return ["Lerntafel „Liedanfänge als Merkhilfe“ nicht gefunden"];
    if (view.plaetze !== exp.plaetze) errs.push(`${view.plaetze} Plätze statt ${exp.plaetze}`);
    if (view.felder !== exp.felder) errs.push(`${view.felder} Felder statt ${exp.felder}`);
    if (view.lieder !== exp.lieder) errs.push(`${view.lieder} Liedzeilen statt ${exp.lieder}`);
    if (view.leer !== exp.leerePlaetze) errs.push(`${view.leer} leere Plätze statt ${exp.leerePlaetze}`);
    const eigene = want.voll ? exp.eigene : 0;
    if (view.eigene !== eigene) errs.push(`${view.eigene} eigene Beispiele statt ${eigene}`);
    if (!view.tafelText.includes(titel)) errs.push(`längster Titel „${titel}“ nicht auf der Tafel`);
    if (!view.tafelText.includes(exp.speicher)) errs.push("Satz zum Speicherort (T15) fehlt");
  } else {
    const b = exp.block[want.stufe];
    if (view.block === null) return [`${want.stufe}: kein Block „Merkhilfe: Liedanfänge“ in den Hilfen`];
    if (view.zeilen !== b.zeilen) errs.push(`${want.stufe}: ${view.zeilen} Zeilen statt ${b.zeilen}`);
    const eigen = want.voll ? b.zeilen : 0;
    if (view.blockEigen !== eigen) errs.push(`${want.stufe}: ${view.blockEigen} Zeilen mit eigenen Beispielen statt ${eigen}`);
    for (const t of b.titel) if (!view.blockText.includes(t)) errs.push(`${want.stufe}: Titel „${t}“ fehlt im Block`);
  }
  return errs;
}
