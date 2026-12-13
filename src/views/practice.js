// Üben: Startkarte der Stufe, Runde über engine.js, Ergebniskarte
import { isUnlocked, unlockedBy, unlocks, today, starsFor } from "../store.js";
import * as engine from "../engine.js";
import * as audio from "../audio.js";
import { needsOf, skillOf, basicsPlan, basicsOffer, afterBasics, afterBasicsLevels, gapsOf, RUNDE_GRUNDLAGEN,
  reviewPlan, applyReview, afterRound, dueText, inBox, withGuess, due, isHearLevel, RUNDE_WIEDERHOLEN, MAX_STUFEN,
  stoffOf, setStoff, stoffPlan, afterStoffLevels, stoffSuggest, practiced, afterMixedAnswer,
  stoffLkOf, stoffLkGleich, stoffLkHolen } from "../repeat.js";
import { packShort, lockText, AGAIN_TEXT, HEAR_WAIT_TEXT, HEAR_NONE_TEXT } from "./home.js";

const $ = (s) => document.querySelector(s);
let ctx = null;

const current = () => engine.findLevel(ctx.packs, ctx.state.current);

// Beschriftung des Startknopfs (rein, getestet): in allen Paketen „10 Aufgaben“
export const startLabel = () => `Runde starten · ${engine.ROUND_LENGTH} Aufgaben`;

// Hinweis auf der Startkarte (rein, getestet): bei zweischrittigen Stufen (level.twoSteps) mit dem Zusatz,
// dass ein Teilerfolg (nur der erste Schritt daneben) nicht als richtig zählt
export const TWO_STEPS_NOTE = "Beide Schritte müssen stimmen.";
// Zeile der Ergebniskarte: „+12 XP · Ø 2,3 s pro Note“ (Dezimalkomma; „pro Note“ nur in „Noten lesen“,
// sonst „pro Aufgabe“ – Welle 10, B15)
export const avgText = (avg) => avg.toFixed(1).replace(".", ",");
// Ohne Durchschnitt (avg null: nur Hör-Aufgaben, dort keine Zeitmessung – Welle 14, Korrektur M4) nur „+80 XP“; in
// gemischten Runden zählen nur die Aufgaben ohne Hören (engine.finish)
export const resultLine = (pack, gained, avg) => (typeof avg === "number" && Number.isFinite(avg)
  ? `+${gained} XP · Ø ${avgText(avg)} s pro ${pack && pack.id === "noten" ? "Note" : "Aufgabe"}`
  : `+${gained} XP`);
// level.hint darf eine Funktion (ctx) => Text sein (Merksprüche, Welle 10, Schritt 4); ctx: { state }.
// Eingesetzt wird der Hinweis per textContent (eigene Sprüche bleiben Text).
export const startHint = (level, ctx) => {
  const hint = engine.textOf(level.hint, ctx);
  // mehrzeilige Hinweise (Tonleitern 7, bis Welle 16 Tonleitern 10: Reihenfolge und Sprüche) bekommen den Zusatz in eine eigene Zeile
  const text = level.twoSteps ? `${hint}${hint.includes("\n") ? "\n" : " "}${TWO_STEPS_NOTE}` : hint;
  // Hörstufen (Welle 14): erste Zeile HEAR_NOTE
  return level.hear ? `${HEAR_NOTE}\n${text}` : text;
};

/* ---------- Hörstufen auf der Startkarte (Welle 14, AP 1; PLAN Welle 14, Abschnitt 6, Ablauf 1) ---------- */
export const HEAR_NOTE = "Du hörst zuerst, dann antwortest du. Am besten mit Kopfhörern.";
export const HEAR_NEED = "Für diese Stufe brauchst du Ton.";
// Ton-Tor gemischter Runden (C3, Sandra 09.12.2026): „Runde“ statt „Stufe“ (Startkarte einer Hörstufe bleibt HEAR_NEED)
export const HEAR_NEED_MIXED = "Für diese Runde brauchst du Ton.";
export const HEAR_ON_START = "Ton einschalten und starten";
export const HEAR_NONE = "Auf diesem Gerät kann die App keinen Ton spielen.";
// Satz zum Stummmodus (Entscheidung Sandra 07.12.2026, Korrektur M4): klein unter den Startknöpfen jeder Hörstufe, damit
// die Knöpfe auf dem ersten Bildschirm bleiben (320 × 640, mit und ohne Empfehlung gemessen); nicht ohne Web Audio
// (dort hilft der Schalter nicht). Rein, getestet.
export const HEAR_SILENT = "Hörst du nichts? Prüfe am iPhone, ob der Stummmodus aus ist.";
export const hearSilent = (level, { available = true } = {}) => (level && level.hear && available ? HEAR_SILENT : "");
// Darf eine Runde mit diesen Stufen starten? (rein, getestet) null = ja (keine Hörstufe dabei oder Ton an);
// { kind: "muted", text, button } = erst den Ton einschalten (Knopf schaltet ein und startet);
// { kind: "none", text, button: null } = kein Web Audio, kein Startknopf (nichts anderes hängt an „Hören“).
// mixed: gemischte Runde (playMixed) → Satz HEAR_NEED_MIXED statt HEAR_NEED (C3)
export function hearGate(levels, { muted = false, available = true, mixed = false } = {}) {
  if (!(levels || []).some(engine.isHear)) return null;
  if (!available) return { kind: "none", text: HEAR_NONE, button: null };
  if (muted) return { kind: "muted", text: mixed ? HEAR_NEED_MIXED : HEAR_NEED, button: HEAR_ON_START };
  return null;
}
// Startkarte einer Hörstufe (rein, getestet; Prüfung M1): need = Satz über dem Startknopf ("" ohne), hideStart = kein
// Startknopf (kein Web Audio), label = Aufschrift des Startknopfs statt „Runde starten“ (null: wie bisher)
export function hearStartCard(level, { muted = false, available = true } = {}) {
  const gate = hearGate([level], { muted, available });
  return { need: gate ? gate.text : "", hideStart: !!gate && gate.kind === "none", label: gate && gate.kind === "muted" ? gate.button : null };
}
// Was ein Tipp auf den Startknopf einer Stufe tut (rein, getestet; Prüfung M1): "start"; bei Hörstufen ohne Web Audio
// "none" (nichts); bei Ton aus "unmute" (Knopf „Ton einschalten und starten“: Ton an, dann starten) bzw. "render"
// (Ton erst auf der Startkarte ausgeschaltet, der Knopf zeigt noch „Runde starten“: Karte neu mit Satz und Knopf)
export function hearStartAction(level, { muted = false, available = true, label = "" } = {}) {
  if (!level || !level.hear) return "start";
  if (!available) return "none";
  if (muted) return label === HEAR_ON_START ? "unmute" : "render";
  return "start";
}
// Größte Zahl der Antwortknöpfe einer Hörstufe (eine Aufgabe als Probe, alle Schritte; gemerkt) für den
// Tastatur-Hinweis; 0, wenn keine Probe möglich ist
const hearChoiceCache = new WeakMap();
export function hearChoices(level) {
  if (!level || typeof level.question !== "function") return 0;
  if (!hearChoiceCache.has(level)) {
    let n = 0;
    try {
      const q = level.question(null, { notes: {}, round: [] });
      n = Math.max(0, ...(q && q.steps ? q.steps : [q]).map((x) => (x && Array.isArray(x.choices) ? x.choices.length : 0)));
    } catch (e) { n = 0; }
    hearChoiceCache.set(level, n);
  }
  return hearChoiceCache.get(level);
}
// Zusatz zum Aufklappen unter dem Hinweis (rein, getestet; Sandra, 26.11.2026): level.hintMore = { summary, text },
// text darf eine Funktion (ctx) => Text sein (Tonleitern 7, bis Welle 16 Tonleitern 10: Reihenfolge der ♯ und ♭ mit dem gewählten Spruch).
// Auf der Startkarte ein natives <details>, zu Beginn zugeklappt; eingesetzt per textContent (eigene Sprüche).
export const startMore = (level, ctx) => (level && level.hintMore
  ? { summary: level.hintMore.summary, text: engine.textOf(level.hintMore.text, ctx) } : null);

// Tastatur-Hinweis auf der Startkarte (rein, getestet): ohne Vorzeichen Buchstaben, mit Namensraster
// der ganze Name und Enter
const kbd = (t) => `<span class="kbd">${t}</span>`;
// Stufen mit level.digits (Grobbestimmung Prime … Oktave): Ziffern 1 bis 8.
// level.keysHint (optional, HTML, Welle 12) ersetzt den Hinweis, z. B. bei Schritten mit Ziffern und Buchstaben.
export const keysHint = (level) => (level && level.keysHint
  ? level.keysHint
  : level && level.hear
  ? hearKeysHint(hearChoices(level))
  : level && level.digits
  ? `Tastatur: ${kbd("1")} Prime, ${kbd("2")} Sekunde … ${kbd("8")} Oktave`
  : engine.usesNames(level)
  ? `Tastatur: Namen tippen, z. B. ${kbd("fis")} ${kbd("es")} ${kbd("b")}, dann ${kbd("Enter")}. ${kbd("⌫")} löscht, ${kbd("Esc")} leert.`
  : `Tastatur: ${kbd("C")} ${kbd("D")} ${kbd("E")} … ${kbd("H")}`);

// Hörstufen (Welle 14): „Tastatur: 1 … 4 wählen · W nochmal anhören“; zwei Knöpfe „1 2 wählen“, ohne Knöpfe nur W
export const hearKeysHint = (n) => `Tastatur: ${n > 2 ? `${kbd("1")} … ${kbd(n)} wählen · ` : n === 2 ? `${kbd("1")} ${kbd("2")} wählen · ` : ""}${kbd("W")} nochmal anhören`;

// Beschriftung der Wahl Buchstaben/Klaviatur (rein, getestet): mit Namensraster „Namen“; seit Welle 12 auch, wenn
// ein Schritt der Stufe das Namensraster benutzt (engine.levelNoteSteps)
export const lettersLabel = (level) => (engine.usesNames(level) || engine.levelNoteSteps(level).includes("names") ? "Namen" : "Buchstaben");

// Ergebniskarte (rein, getestet, Welle 10, A7): nächste Stufe der Reihe nach (Knopf nur, wenn sie offen
// ist) und eine eigene, gut lesbare Zeile zur Freischaltung (note). Die Regel bleibt: beste Runde ≥ 8 in
// der Stufe, die freischaltet (store.js, isUnlocked).
// - Stufen, die diese Stufe freischaltet und die noch zu sind, bei weniger als 8 Richtigen:
//   k = 8 − Richtige; k = 1: „Noch eine richtige Antwort, dann öffnet sich Stufe 3.“,
//   k = 2 oder 3: „Noch 2 richtige Antworten, dann öffnet sich Stufe 3.“,
//   ab k = 4: „Ab 8 von 10 öffnet sich Stufe 3.“ (zwei Stufen: „… öffnen sich die Stufen 2 und 7.“)
// - sonst, wenn sie offen sind: „Stufe 3 ist offen.“ („Die Stufen 2 und 7 sind offen.“)
// - ist die nächste Stufe zu und hängt an einer anderen Stufe: „Stufe 7 öffnet sich ab 8 von 10 in Stufe 1.“
// - letzte Stufe eines Pakets ohne weitere Freischaltung: keine Zeile
const andList = (nos) => (nos.length < 2 ? `${nos[0]}` : `${nos.slice(0, -1).join(", ")} und ${nos[nos.length - 1]}`);
const stufen = (ls) => (ls.length > 1 ? `die Stufen ${andList(ls.map((l) => l.no))}` : `Stufe ${ls[0].no}`);
const cap = (t) => t[0].toUpperCase() + t.slice(1);
export const missingText = (k) => (k === 1 ? "Noch eine richtige Antwort" : `Noch ${k} richtige Antworten`);
export function resultInfo(state, pack, level, correct) {
  const next = engine.nextLevel(pack, level);
  const nextOpen = !!next && isUnlocked(state, pack, next.id);
  const mine = unlocks(pack, level.id);
  const closed = mine.filter((l) => !isUnlocked(state, pack, l.id));
  const open = mine.filter((l) => isUnlocked(state, pack, l.id));
  const notes = [];
  if (correct < 8 && closed.length) {
    const k = 8 - correct, verb = closed.length > 1 ? "öffnen" : "öffnet";
    notes.push(k >= 4 ? `Ab 8 von 10 ${verb} sich ${stufen(closed)}.` : `${missingText(k)}, dann ${verb} sich ${stufen(closed)}.`);
  } else if (closed.length === 0 && open.length) {
    notes.push(`${cap(stufen(open))} ${open.length > 1 ? "sind" : "ist"} offen.`);
  }
  if (next && !nextOpen && !mine.includes(next)) {
    const by = unlockedBy(pack, next.id);
    if (by) notes.push(`Stufe ${next.no} öffnet sich ab 8 von 10 in Stufe ${by.no}.`);
  }
  return { next, nextOpen, note: notes.join(" ") };
}

// Hilfen aufgeklappt: so weit scrollen, dass die erste Reihe der Antwortknöpfe über der Tab-Leiste steht
// (rein, getestet). bottom: Unterkante des ersten Knopfs, limit: Oberkante der Tab-Leiste (beides im Fenster).
export const answersScroll = (bottom, limit) => (bottom > limit ? Math.ceil(bottom - limit) : 0);

function keepAnswersVisible() {
  const first = $("#pAnswers .btn");
  if (!first || $("#pPlay").hidden || !$("#pHelps").open) return;
  const tabs = document.querySelector(".tabs");
  const dy = answersScroll(first.getBoundingClientRect().bottom, window.innerHeight - (tabs ? tabs.offsetHeight : 0) - 8);
  if (dy) window.scrollBy({ top: dy, behavior: "smooth" });
}

function markInput() {
  $("#inLetters").classList.toggle("on", ctx.state.input === "letters");
  $("#inKeys").classList.toggle("on", ctx.state.input === "keys");
}

function setInput(v) {
  ctx.state.input = v; ctx.save();
  markInput();
  engine.setInput(v);
}

export function init(c) {
  ctx = c;
  $("#inLetters").addEventListener("click", () => setInput("letters"));
  $("#inKeys").addEventListener("click", () => setInput("keys"));
  $("#pStart").addEventListener("click", startRound);
  $("#pBasics").addEventListener("click", () => ctx.show("practice", { mode: "grundlagen", levelId: ctx.state.current }));
  // Auswahlkarte „Wiederholen nach Stoff“ (Welle 15 C): ein Zuhörer je Ereignis für die ganze Karte
  $("#pStoff").addEventListener("change", onStoffChange);
  $("#pStoff").addEventListener("click", onStoffClick);
  // „Dafür brauchst du: …“: jeder Eintrag öffnet die Startkarte jener Stufe
  $("#pNeeds").addEventListener("click", (e) => {
    const b = e.target.closest("[data-need]");
    if (!b) return;
    ctx.state.current = b.dataset.need; ctx.save(); ctx.show("practice");
  });
  // Hilfen aufgeklappt: Antwortknöpfe sichtbar halten (kein Scrollen innerhalb der Hilfen)
  $("#pHelps").addEventListener("toggle", () => { if ($("#pHelps").open) requestAnimationFrame(keepAnswersVisible); });
}

// Startkarte der aktuellen Stufe (bricht eine laufende Runde ab). arg (optional, über ctx.show("practice", arg)):
// { mode: "grundlagen", levelId, only } startet „Grundlagen wiederholen“ zur Stufe levelId (only: nur diese
// Grundlage(n), nach einem Fehlermuster); { mode: "wiederholen" } startet die Runde „Wiederholen“ aus dem
// Karteikasten (repeat.reviewPlan; ist nichts fällig, geht es zur Startseite); { mode: "stoff-wahl" } öffnet die
// Auswahlkarte „Wiederholen nach Stoff“, { mode: "stoff", ids?, done? } startet deren Runde (Welle 15 C).
export function render(arg) {
  engine.stop();
  // Auswahlkarte zu, Kopf und Notenzeile da (nur die Auswahlkarte blendet beide aus)
  $("#pStoff").hidden = true; $("#pHead").hidden = false; $("#pStaff").hidden = false;
  if (arg && arg.mode === "stoff-wahl") return showStoffCard();
  if (arg && arg.mode === "stoff") return startStoff(arg.ids ?? null, arg.done || []);
  if (arg && arg.mode === "grundlagen") return startBasics(arg.levelId || ctx.state.current, arg.only || null);
  if (arg && arg.mode === "wiederholen") return startReview();
  const { pack, level } = current();
  $("#pLevelNo").textContent = "Stufe " + level.no;
  // „Vorzeichen ♯ und ♭“: das Zeichen nicht allein in der Zeile (J-C3)
  $("#pLevelTitle").textContent = engine.keepTogether(level.title);
  $("#pHint").textContent = startHint(level, { state: ctx.state });
  const more = startMore(level, { state: ctx.state });
  if (more) {
    const d = document.createElement("details"), s = document.createElement("summary"), p = document.createElement("p");
    d.className = "hint-more";
    s.textContent = more.summary;
    p.textContent = more.text;
    d.append(s, p);
    $("#pHint").append(d);
  }
  $("#pIntro").hidden = false; $("#pPlay").hidden = true; $("#pResult").hidden = true;
  $("#pStaff").innerHTML = level.example || "";
  // Die Wahl Buchstaben/Klaviatur und der Tastatur-Hinweis gelten nur für Stufen mit Buchstaben-Eingabe;
  // bei Auswahlknöpfen sind die Aufgaben keine einzelnen Noten
  const letters = (level.input || "letters") === "letters";
  // namesOnly: nur das Namensraster (die Schreibweise zählt), keine Wahl der Klaviatur
  $("#view-practice .seg").hidden = !letters || !!level.namesOnly;
  $("#pKeys").hidden = !letters && !level.digits;
  // Hörstufen: Ziffern und Taste W (Welle 14)
  if (level.hear) $("#pKeys").hidden = false;
  // Hilfen nur während der Runde (engine.startRound); Herkunftszeile nur in der gemischten Runde
  $("#pHelps").hidden = true;
  $("#pOrigin").hidden = true;
  $("#pNext").hidden = true;
  $("#pKeys").innerHTML = keysHint(level);
  $("#inLetters").textContent = lettersLabel(level);
  $("#pStart").textContent = startLabel(level);
  renderBasicsOffer(pack, level);
  renderHearGate(level);
  markInput();
  ctx.renderTop();
}

// Startkarte einer Hörstufe: ohne Ton der Satz HEAR_NEED und der Startknopf „Ton einschalten und starten“, ohne Web
// Audio der Satz HEAR_NONE und kein Startknopf; sonst wie bisher. Der Satz steht direkt über dem Startknopf.
function renderHearGate(level) {
  const start = $("#pStart");
  let need = $("#pHearNeed");
  if (!need) {
    need = document.createElement("p");
    need.id = "pHearNeed"; need.className = "hr-bk-need";
    need.hidden = true;
  }
  start.before(need);
  const card = hearStartCard(level, { muted: ctx.state.muted, available: audio.available() });
  need.textContent = card.need;
  need.hidden = !card.need;
  start.hidden = card.hideStart;
  if (card.label) start.textContent = card.label;
  // Satz zum Stummmodus unter den Startknöpfen, vor „Dafür brauchst du“ (Korrektur M4; die Knöpfe bleiben beisammen –
  // Regel der Startkarte seit Welle 11: kein Text zwischen den Knöpfen, geprüft in ueberlauf.mjs)
  let silent = $("#pHearSilent");
  if (!silent) {
    silent = document.createElement("p");
    silent.id = "pHearSilent"; silent.className = "small muted hr-bk-silent";
    silent.hidden = true;
  }
  $("#pNeeds").before(silent);
  silent.textContent = hearSilent(level, { available: audio.available() });
  silent.hidden = !silent.textContent;
}

/* ---------- „Grundlagen wiederholen“ (Welle 11, Schritt 7) ---------- */

// „· 6 Aufgaben“ bricht nicht um (bei 320 px steht „wiederholen · 6 Aufgaben“ zusammen in der zweiten Zeile)
export const BASICS_LABEL = `Grundlagen wiederholen\u00a0·\u00a0${RUNDE_GRUNDLAGEN}\u00a0Aufgaben`;
export const BASICS_SHORT = "Grundlagen wiederholen";

// „Notenstufen zählen (Prime bis Oktave)“ → „Notenstufen zählen“ (Satz zum Fehlermuster, „Dafür brauchst du“,
// Grund der Empfehlung)
const shortSkill = (t) => t.replace(/\s*\([^)]*\)\s*$/, "");

// Startkarte: „Dafür brauchst du: …“ als fortlaufende Zeile mit Kommas (J-B1/J-C1, Korrektur nach der Prüfung
// Welle 11): je Voraussetzung ein Knopf im Textfluss mit sichtbarer Stufe, z. B. „Notenstufen zählen (Intervalle 2)“
// (Kurzname des Pakets, Fähigkeit ohne Klammerzusatz); er öffnet die Startkarte jener Stufe. Das Komma hängt ohne
// Leerzeichen am Knopf (kein Komma am Zeilenanfang). Rein, getestet. Leer, wenn die Stufe keine Voraussetzungen hat.
export function needLabel(packs, id) {
  const { pack, level } = engine.findLevel(packs, id);
  return `${shortSkill(skillOf(level))} (${packShort(pack)} ${level.no})`;
}
export function needsHtml(packs, levelId) {
  const ids = needsOf(packs, levelId);
  if (!ids.length) return "";
  return "Dafür brauchst du: " + ids.map((id) => {
    const { level } = engine.findLevel(packs, id);
    return `<button type="button" class="link" data-need="${id}" title="${skillOf(level)}">${needLabel(packs, id)}</button>`;
  }).join(", ");
}

// Grund der Empfehlung auf der Startkarte (rein, getestet): reason aus repeat.basicsOffer; die Fähigkeit ohne
// Klammerzusatz wie in „Dafür brauchst du“ (kürzer, die Startknöpfe rücken nach oben). Wortlaut nach Sandra
// (26.11.2026): „Tipp:“ statt „Empfohlen:“, „in der App“ statt „hier“.
export function reasonText(packs, reason) {
  if (!reason) return "";
  const skill = shortSkill(skillOf(engine.findLevel(packs, reason.id).level));
  const rest = { nie: "hast du in der App noch nicht geübt.", faellig: "ist wieder dran.", schwach: "lag zuletzt unter 8 von 10." }[reason.kind];
  return rest ? `Tipp: „${skill}“ ${rest}` : "";
}

// Kopf der Runde: „für Intervalle, Stufe 3“ (rein, getestet)
export const basicsTitle = (packs, levelId) => {
  const { pack, level } = engine.findLevel(packs, levelId);
  return engine.keepStufe(`für ${pack.title}, Stufe ${level.no}`);
};

// Startkarte: Zeile mit den Voraussetzungen und der Knopf „Grundlagen wiederholen“. Mit Empfehlung steht er vor
// „Runde starten“, hervorgehoben, mit dem Grund darüber; sonst als ruhiger Knopf darunter. Nie Pflicht.
function renderBasicsOffer(pack, level) {
  const offer = basicsOffer(ctx.state, ctx.packs, level.id, today());
  const needs = $("#pNeeds"), btn = $("#pBasics"), why = $("#pBasicsWhy"), start = $("#pStart");
  needs.innerHTML = offer.show ? needsHtml(ctx.packs, level.id) : "";
  needs.hidden = !offer.show;
  btn.hidden = !offer.show;
  btn.textContent = BASICS_LABEL;
  why.textContent = offer.recommend ? reasonText(ctx.packs, offer.reason) : "";
  why.hidden = !offer.recommend;
  btn.className = "btn wide " + (offer.recommend ? "primary" : "ghost");
  start.className = "btn wide" + (offer.recommend ? "" : " primary");
  // Reihenfolge: Grund, Knopf, „Runde starten“ (Empfehlung) bzw. „Runde starten“, Knopf
  if (offer.recommend) { start.before(why); start.before(btn); } else start.after(btn);
}

// Nach der Ergebniskarte (app.js ctx.roundDone: Bitte um dauerhaften Speicher, Welle 15 D Korrektur C4)
const roundDone = () => { if (ctx.roundDone) ctx.roundDone(); };

// Gemischte Runde im Üben-Bereich starten (Kopf, Eingabewahl verborgen, Runde über engine.startMixed)
function playMixed(kind, plan, head, title, onFinish) {
  // Hör-Aufgaben in der Runde (Welle 14): nur mit Ton; sonst Satz und Knopf „Ton einschalten und starten“ bzw. der
  // Satz „Auf diesem Gerät …“. Der Kontext wird hier entsperrt (wir sind noch im Klick, der die Runde startet).
  const levels = plan.map((p) => engine.findLevel(ctx.packs, p.id).level);
  const gate = hearGate(levels, { muted: ctx.state.muted, available: audio.available(), mixed: true });
  if (gate) return showHearGate(kind, head, title, gate);
  if (levels.some(engine.isHear)) audio.unlock();
  const items = engine.makeMixed(ctx.packs, plan, { notes: ctx.state.notes, state: ctx.state });
  $("#pLevelNo").textContent = head;
  $("#pLevelTitle").textContent = title;
  // Die Wahl Buchstaben/Klaviatur gilt nicht für die ganze gemischte Runde
  $("#view-practice .seg").hidden = true;
  $("#pIntro").hidden = true; $("#pResult").hidden = true; $("#pPlay").hidden = false;
  // Merker „geübt“ (und bei Fehlern in Grundlagen/Stoff der Kasten, B2) schon je beantworteter Aufgabe, nicht erst am
  // Ende: auch eine mit „← Start“ abgebrochene Runde zählt (repeat.afterMixedAnswer; Nachprüfung Welle 15 C, C-N1)
  const onAnswer = (a) => afterMixedAnswer(ctx.state, ctx.packs, kind, a, today());
  engine.startMixed({ kind, items, plan }, playUi(), { state: ctx.state, save: ctx.save, onAnswer, onFinish: (res) => { onFinish(res); roundDone(); } });
  ctx.renderTop();
  return items;
}

// Karte statt der gemischten Runde, wenn sie Hör-Aufgaben enthält und kein Ton da ist (rein im Aufbau wie die
// Ergebniskarten): Satz, „Ton einschalten und starten“ (startet dieselbe Runde neu) bzw. nur „Übersicht“
function showHearGate(kind, head, title, gate) {
  $("#pLevelNo").textContent = head;
  $("#pLevelTitle").textContent = title;
  $("#view-practice .seg").hidden = true;
  $("#pIntro").hidden = true; $("#pPlay").hidden = true; $("#pOrigin").hidden = true;
  $("#pStaff").innerHTML = "";
  $("#pResult").hidden = false;
  $("#pResult").innerHTML = `
      <p class="hr-bk-need" id="rHearNeed">${gate.text}</p>
      ${gate.button ? `<button class="btn primary wide" id="rHearOn">${gate.button}</button>` : ""}
      <div class="row" style="justify-content:center"><button class="btn ghost" id="rHome">Übersicht</button></div>`;
  if ($("#rHearOn")) $("#rHearOn").addEventListener("click", () => {
    ctx.state.muted = false; ctx.save(); ctx.renderTop();
    ctx.show("practice", hearRetry);
  });
  $("#rHome").addEventListener("click", () => ctx.show("home"));
  ctx.renderTop();
  return [];
}
// Runde, die nach „Ton einschalten und starten“ neu startet (gesetzt von startBasics, startReview bzw. startStoff – nur
// diese drei zeigen das Ton-Tor, deshalb muss die Auswahlkarte den Wert nicht zurücksetzen; Korrektur C8)
let hearRetry = null;

function startBasics(levelId, only) {
  hearRetry = { mode: "grundlagen", levelId, only };
  const plan = basicsPlan(ctx.packs, levelId, RUNDE_GRUNDLAGEN, only);
  if (!plan.length) { ctx.state.current = levelId; return render(); }
  return playMixed("grundlagen", plan, MIXED_HEAD.grundlagen, basicsTitle(ctx.packs, levelId), (res) => {
    // Der Merker gilt für alle Voraussetzungen: nach einer Runde mit nur einem Teil (Fehlermuster) bleibt die
    // Empfehlung zu den übrigen stehen
    const all = needsOf(ctx.packs, levelId);
    if (!only || all.every((id) => [].concat(only).includes(id))) afterBasics(ctx.state, levelId, res.correct, res.total, today());
    // je Voraussetzung: fehlerfrei gemerkt, eine fällige bestandene zählt als Wiederholung (Korrektur W-B4); deren
    // Urteil zeigt die Ergebniskarte in der Zeile der Grundlage (Nachprüfung)
    const counted = afterBasicsLevels(ctx.state, ctx.packs, res.perLevel, today());
    ctx.save();
    showBasicsResult(res, levelId, only, counted);
  });
}

/* ---------- Runde „Wiederholen“ (Welle 11, Schritt 8) ---------- */

// Kopf der Runde: „10 Aufgaben aus 3 Stufen“ (rein, getestet)
export function reviewTitle(plan) {
  const total = plan.reduce((a, e) => a + e.n, 0);
  return `${total} Aufgaben aus ${plan.length === 1 ? "einer Stufe" : `${plan.length} Stufen`}`;
}

// Zahl und Einheit bleiben zusammen („in 7 Tagen“, „2 von 3“)
const nb = (t) => String(t).replace(/(\d) /g, "$1\u00a0").replace(/ (\d)/g, "\u00a0$1");
// Urteil eines Eintrags (urteil aus repeat.applyReview; ältere Ergebnisse ohne urteil über sitzt)
const urteilOf = (v) => v.urteil || (v.sitzt ? "sitzt" : "wacklig");
// „noch wacklig“ bricht nicht um (bei 320 px stand sonst „↻ noch“ am Zeilenende)
export const URTEIL_TEXT = { sitzt: "sitzt", fast: "fast", wacklig: "noch\u00a0wacklig" };

// Urteil je Stufe (v aus repeat.applyReview bzw. afterRound, rein, getestet):
// „sitzt · wieder in 7 Tagen“, „fast · morgen noch einmal“, „noch wacklig · morgen noch einmal“,
// neu aufgenommen „geschafft · morgen zum Wiederholen“
export function verdictText(v) {
  if (v.neu) return nb(`geschafft · ${dueText(v.inTagen)} zum Wiederholen`);
  if (v.vorgezogen) return nb(`${dueText(v.inTagen)} noch einmal`);
  const u = urteilOf(v);
  return nb(u === "sitzt" ? `sitzt · wieder ${dueText(v.inTagen)}` : `${URTEIL_TEXT[u]} · ${dueText(v.inTagen)} noch einmal`);
}

// Zeile der Ergebniskarte „Wiederholen“ (rein, getestet; Korrektur W-B2/J-B3): mit der Zahl der Richtigen, damit
// man sieht, warum etwas „fast“ oder „noch wacklig“ ist, z. B. „Noten lesen 7 · 4 von 4 · ✓ sitzt · wieder in 7
// Tagen“, „Notenwerte 5 · 2 von 3 · ↻ fast · morgen noch einmal“. Zeichen nur zur Unterscheidung (aria-hidden, nicht
// rot), Zahl und Einheit mit geschütztem Leerzeichen. HTML (wird mit innerHTML eingesetzt; nur eigene Texte).
export function reviewLine(packs, v) {
  const { pack, level } = engine.findLevel(packs, v.id);
  const count = Number.isInteger(v.n) && Number.isInteger(v.richtig) ? ` · ${v.richtig}\u00a0von\u00a0${v.n}` : "";
  const mark = `<span aria-hidden="true">${urteilOf(v) === "sitzt" ? "✓" : "↻"}</span>\u00a0`;
  return `${packShort(pack)}\u00a0${level.no}${count} · ${mark}${verdictText(v)}`;
}

// Knopf unter „noch wacklig“ (rein, getestet): die Stufe mit Hilfen direkt davor, falls es sie gibt („Stufe 4 mit
// Hilfen üben“), sonst die Stufe selbst („Stufe 5 üben“). { id, label }
export function practiceOffer(packs, id) {
  const { pack, level } = engine.findLevel(packs, id);
  const i = pack.levels.indexOf(level);
  const before = i > 0 ? pack.levels[i - 1] : null;
  if (before && !inBox(before)) return { id: before.id, label: engine.keepStufe(`Stufe ${before.no} mit Hilfen üben`) };
  return { id: level.id, label: engine.keepStufe(`Stufe ${level.no} üben`) };
}

// Knöpfe der Ergebniskarte „Wiederholen“ je Urteil (rein, getestet; Nachprüfung Welle 11): nur unter „noch wacklig“
// (zwei und mehr Fehler, ein Fach zurück) practiceOffer, sonst null. „fast“ (ein Fehler, Fach bleibt, morgen wieder)
// bekommt keinen Knopf: Die Wiederholung morgen entscheidet, und die Karte bleibt bei drei Stufen übersichtlich (W-B6).
export const reviewOffers = (packs, verdicts) =>
  verdicts.map((v) => (urteilOf(v) === "wacklig" ? practiceOffer(packs, v.id) : null));

// Satz auf der Ergebniskarte einer normalen Runde (v aus repeat.afterRound oder null, rein, getestet).
// Neu geschafft: „Geschafft – kommt morgen zum Wiederholen wieder.“ (Korrektur J-B8, statt „Neu im Kasten“).
// Nicht fällig, unter 8 Richtigen (W-B7): „Wiederholung: morgen noch einmal.“
export function repeatNote(v) {
  if (!v) return "";
  if (v.neu) return nb(`Geschafft – kommt ${dueText(v.inTagen)} zum Wiederholen wieder.`);
  return `Wiederholung: ${verdictText(v)}.`;
}

function startReview() {
  hearRetry = { mode: "wiederholen" };
  const plan = reviewPlan(ctx.state, ctx.packs, today(), { sound: audio.available() });
  if (!plan.length) return ctx.show("home");
  return playMixed("wiederholen", plan, MIXED_HEAD.wiederholen, reviewTitle(plan), (res) => {
    // Urteil je Stufe in den Karteikasten (Fach weiter bzw. zurück); Sterne trägt die Runde bei keiner Stufe ein
    const verdicts = applyReview(ctx.state, withGuess(res.perLevel, plan), today());
    ctx.save();
    showReviewResult(res, verdicts);
  });
}

/* ---------- „Wiederholen nach Stoff“ (Welle 15 C, AP 3; PLAN „Feinplan Welle 15 C“, Texte von Sandra freigegeben) ---------- */

// Texte der Auswahlkarte und der Ergebniskarte (rein, getestet)
export const STOFF_INTRO = `Hake an, was du wiederholen willst. Eine Runde hat ${RUNDE_WIEDERHOLEN} Aufgaben aus höchstens ${MAX_STUFEN} Stufen.`;
export const STOFF_NONE = "Wähle mindestens eine Stufe.";
export const STOFF_NEVER = "noch nie geübt";
export const STOFF_RESULT = "Stoff wiederholt";
export const STOFF_MORE = "Noch eine Runde";
export const STOFF_CHANGE = "Auswahl ändern";
export const stoffChosen = (n) => `${n} gewählt`;
// Startknopf der Auswahlkarte (Korrektur C5): dieselbe Zahl wie die Runde (repeat.RUNDE_WIEDERHOLEN, shareOut) und
// STOFF_INTRO, nicht engine.ROUND_LENGTH der normalen Runde
export const stoffStartLabel = () => `Runde starten · ${RUNDE_WIEDERHOLEN} Aufgaben`;
// Fokus nach „Vorschlag für Jahrgang n“ (Korrektur C1; die Karte wird neu aufgebaut): auf dem Vorschlag-Knopf, sonst
// auf dem Startknopf
export const stoffFocusAfterSuggest = (model) => (model && model.suggest ? "#stSuggest" : "#stStart");
export const stoffBest = (best) => `beste Runde ${best}/10`;
export const suggestLabel = (jahrgang) => `Vorschlag für Jahrgang ${jahrgang}`;
// „Stufe 3 · Notenstufen zählen (Prime bis Oktave)“ (Fähigkeit, sonst Titel; Zahl und „Stufe“ bleiben zusammen)
export const stoffLabel = (level) => `Stufe\u00a0${level.no} · ${skillOf(level)}`;

// Marken einer offenen Stufe (rein, getestet): „beste Runde 9/10“ (normale Runde gespielt) bzw. „noch nie geübt“ (nie
// geübt – repeat.practiced: keine normale Runde und keine beantwortete Aufgabe in einer gemischten Runde, Korrektur B1 –
// und nicht im Karteikasten, z. B. Einträge aus der Umstellung in Welle 12), dazu „↻ wieder dran“, wenn sie fällig ist
// (dueSet aus repeat.due). [{ k: "best" | "never" | "due", text }]
export function stoffMarks(state, id, dueSet = new Set()) {
  const st = ((state && state.levels) || {})[id] || {};
  const out = [];
  if ((st.played || 0) > 0) out.push({ k: "best", text: stoffBest(st.best || 0) });
  else if (!practiced(state, id) && !((state && state.rep) || {})[id]) out.push({ k: "never", text: STOFF_NEVER });
  if (dueSet.has(id)) out.push({ k: "due", text: AGAIN_TEXT });
  return out;
}

/* Vorschlag der Lehrkraft (Welle 15 E, AP 3; PLAN Welle 15 E, Abschnitte 3.4, 4 und 5 – Texte K1–K5, Entwurf, nach
   Rückkehr von Sandra prüfen). Gelesen nur über repeat.stoffLkOf (bereinigt) und repeat.stoffLkGleich. */
export const STOFF_LK_GLEICH = "Angehakt ist der Vorschlag deiner Lehrkraft.";
export const stoffLkAnders = (n) => `Deine Lehrkraft schlägt ${n} ${n === 1 ? "Stufe" : "Stufen"} vor. Angehakt ist gerade eine andere Auswahl.`;
export const stoffLkZu = (n) => (n === 1 ? "Eine davon ist bei dir noch nicht offen. Sie kommt in die Runde, sobald sie offen ist."
  : `${n} davon sind bei dir noch nicht offen. Sie kommen in die Runde, sobald sie offen sind.`);
export const STOFF_LK_HOLEN = "Vorschlag deiner Lehrkraft zurückholen";
export const STOFF_LK_MARK = "Vorschlag";
// Zeile #stLkInfo (rein, getestet): K1, wenn die Auswahl der Vorschlag ist, sonst K2; dazu K3, wenn vorgeschlagene und
// angehakte Stufen hier noch gesperrt sind (zu > 0). lk aus stoffModel.
export const stoffLkInfo = (lk) => [lk.gleich ? STOFF_LK_GLEICH : stoffLkAnders(lk.n), lk.zu > 0 ? stoffLkZu(lk.zu) : ""]
  .filter(Boolean).join(" ");

// Inhalt der Auswahlkarte (rein, getestet): je Paket mit Stufen ohne Hilfen (repeat.inBox) eine Gruppe
// { id, title, open, count, all, some, allOff, levels: [{ id, label, checked, locked, lock, marks }] }.
// - checked: gemerkte Auswahl (repeat.stoffOf; gesperrte bleiben gemerkt und stehen als gesperrt da)
// - locked: store.isUnlocked nein → grau, nicht wählbar, „frei ab 8/10 in Stufe n“ (lockText)
// - Paket-Kopf: count = Zahl der gewählten offenen Stufen (Korrektur C2: eine gemerkte gesperrte Stufe kommt nicht in
//   die Runde und zählt deshalb nicht mit); „alle“ an, wenn alle offenen Stufen gewählt sind (some: nur ein Teil);
//   allOff: keine offene Stufe im Paket; open: aufgeklappt, wenn im Paket etwas gewählt ist (auch eine gemerkte
//   gesperrte Stufe – so sieht man sie und kann sie abwählen, siehe stoffCardHtml)
// Mit Vorschlag der Lehrkraft (repeat.stoffLkOf nicht leer, Welle 15 E): lk = { ids, n, gleich, zu } (n = Zahl der
// vorgeschlagenen Stufen, bereinigt; gleich = repeat.stoffLkGleich; zu = vorgeschlagen ∩ angehakt ∩ gesperrt), suggest
// ist dann null (F6), und jede offene vorgeschlagene Stufe trägt als letzte Marke { k: "lk", text: "Vorschlag" }. Ohne
// Vorschlag fehlt lk (das Modell ist dann genau wie vor Welle 15 E).
// Dazu: suggest ({ label, ids } mit Jahrgang und nicht leerem repeat.stoffSuggest, sonst null), canStart (mindestens
// eine offene Stufe gewählt), hear (Zeile bei gewählten offenen Hörstufen ohne Ton: HEAR_NONE_TEXT ohne Web Audio,
// HEAR_WAIT_TEXT bei Ton aus, sonst "").
export function stoffModel(state, packs, heute, { available = true } = {}) {
  const chosen = new Set(stoffOf(state, packs));
  const dueSet = new Set(due(state, packs, heute));
  const lkIds = stoffLkOf(state, packs), lkSet = new Set(lkIds);
  const lkMark = (id) => (lkSet.has(id) ? [{ k: "lk", text: STOFF_LK_MARK }] : []);
  const groups = packs.map((pack) => {
    const levels = pack.levels.filter(inBox).map((l) => {
      const open = isUnlocked(state, pack, l.id);
      return { id: l.id, label: stoffLabel(l), checked: chosen.has(l.id), locked: !open, lock: open ? "" : lockText(pack, l),
        marks: open ? [...stoffMarks(state, l.id, dueSet), ...lkMark(l.id)] : [], hear: isHearLevel(l) };
    });
    const offen = levels.filter((l) => !l.locked);
    const count = offen.filter((l) => l.checked).length;
    const all = offen.length > 0 && offen.every((l) => l.checked);
    return { id: pack.id, title: pack.title, open: levels.some((l) => l.checked), count, all, some: !all && offen.some((l) => l.checked), allOff: !offen.length, levels };
  }).filter((g) => g.levels.length);
  const picked = groups.flatMap((g) => g.levels.filter((l) => l.checked && !l.locked));
  const ids = stoffSuggest(state, packs);
  const k = state && state.klasse;
  const suggest = ids.length && k && !lkIds.length ? { label: suggestLabel(k.jahrgang), ids } : null;
  const hearPicked = picked.some((l) => l.hear);
  const hear = !hearPicked ? "" : !available ? HEAR_NONE_TEXT : state && state.muted ? HEAR_WAIT_TEXT : "";
  if (!lkIds.length) return { groups, suggest, canStart: picked.length > 0, hear };
  const zu = groups.flatMap((g) => g.levels).filter((l) => l.locked && l.checked && lkSet.has(l.id)).length;
  const lk = { ids: lkIds, n: lkIds.length, gleich: stoffLkGleich(state, packs), zu };
  return { groups, suggest, canStart: picked.length > 0, hear, lk };
}

// Neue Auswahl nach einem Häkchen (rein, getestet): { id, on } eine Stufe (an nur, wenn sie offen ist; aus immer, auch
// eine gemerkte gesperrte – Korrektur C2); { pack, on } „alle“ im Paket-Kopf – an nimmt alle offenen Stufen ohne Hilfen
// des Pakets dazu, aus nimmt alle Stufen des Pakets heraus (auch gemerkte gesperrte).
// Gespeichert wird über repeat.setStoff (bereinigt, Reihenfolge der Pakete).
export function stoffToggle(state, packs, chosen, { id = null, pack = null, on = false } = {}) {
  const set = new Set(chosen || []);
  if (pack) {
    const p = packs.find((x) => x.id === pack);
    for (const l of p ? p.levels.filter(inBox) : []) {
      if (!on) set.delete(l.id);
      else if (isUnlocked(state, p, l.id)) set.add(l.id);
    }
  } else if (id) {
    const pos = packs.find((x) => x.levels.some((l) => l.id === id));
    if (!on) set.delete(id);
    else if (pos && isUnlocked(state, pos, id)) set.add(id);
  }
  return [...set];
}

// Was in dieser Sitzung schon dran war, für „Noch eine Runde“ (rein, getestet): done ∪ Stufen der Runde. Begann
// stoffPlan von vorn (eine Stufe der Runde war schon in done – das tut es nur, wenn alle schon dran waren), zählt nur
// die Runde selbst; sonst bliebe done voll und jede weitere Runde begänne wieder mit denselben Stufen.
export function stoffDone(done, plan) {
  const ids = plan.map((p) => p.id), before = Array.isArray(done) ? done : [];
  if (ids.some((id) => before.includes(id))) return ids;
  return [...new Set([...before, ...ids])];
}

const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const markHtml = (m) => (m.k === "due"
  ? `<span class="st-again"><span aria-hidden="true">↻</span>\u00a0${m.text}</span>`
  : m.k === "lk" ? `<span class="st-mark st-lk-mark">${m.text}</span>`
  : `<span class="st-mark">${m.text}</span>`);

// Auswahlkarte als HTML (rein, getestet; nur eigene Texte). Echte Häkchen mit <label>; „alle“ steht im Kopf des Pakets
// (per CSS rechts neben der Überschrift), liegt aber außerhalb von <summary>, damit es kein Bedienelement im Knopf
// zum Aufklappen gibt. Gesperrte Stufen sind nicht wählbar (disabled); eine gemerkte gesperrte Stufe bleibt bedienbar,
// damit man sie abwählen kann (Korrektur C2; stoffToggle nimmt sie nicht wieder dazu, applyStoff lässt disabled
// stehen, damit der Fokus nicht verloren geht – erst der nächste Aufbau sperrt das Häkchen).
// Zeile und Knopf zum Vorschlag der Lehrkraft (nur mit model.lk; steht dann an der Stelle von #stSuggest)
const stoffLkHtml = (lk) => `<p class="st-lk-info" id="stLkInfo" aria-live="polite">${stoffLkInfo(lk)}</p>
    <button class="btn ghost st-suggest" id="stLk">${STOFF_LK_HOLEN}</button>`;
export function stoffCardHtml(model) {
  const level = (l) => `<label class="st-level${l.locked ? " st-locked" : ""}">
          <input type="checkbox" data-st-id="${l.id}"${l.checked ? " checked" : ""}${l.locked && !l.checked ? " disabled" : ""}>
          <span class="st-text"><span class="st-name">${l.label}</span>${l.locked
            ? (l.lock ? `<span class="small muted st-marks">${engine.keepStufe(l.lock)}</span>` : "")
            : l.marks.length ? `<span class="small muted st-marks">${l.marks.map(markHtml).join(" · ")}</span>` : ""}</span>
        </label>`;
  const group = (g) => `<div class="st-pack" data-st-pack="${g.id}">
      <label class="st-all"><input type="checkbox" data-st-all="${g.id}" aria-label="${esc(`${g.title}: alle`)}"${g.all ? " checked" : ""}${g.allOff ? " disabled" : ""}>alle</label>
      <details class="st-details"${g.open ? " open" : ""}>
        <summary class="st-sum"><span class="st-pack-title">${g.title}</span><span class="small muted st-count" data-st-count="${g.id}">${stoffChosen(g.count)}</span></summary>
        <div class="st-levels">
        ${g.levels.map(level).join("")}
        </div>
      </details>
    </div>`;
  return `<h2 class="st-title">${MIXED_HEAD.stoff}</h2>
    <p class="muted st-intro">${STOFF_INTRO}</p>
    ${model.lk ? stoffLkHtml(model.lk) : model.suggest ? `<button class="btn ghost st-suggest" id="stSuggest">${model.suggest.label}</button>` : ""}
    <div class="st-packs">
    ${model.groups.map(group).join("")}
    </div>
    <p class="hr-bk-need st-hear" id="stHear"${model.hear ? "" : " hidden"}>${model.hear}</p>
    <p class="small muted st-none" id="stNone"${model.canStart ? " hidden" : ""}>${STOFF_NONE}</p>
    <button class="btn primary wide st-start" id="stStart"${model.canStart ? "" : " disabled"}>${stoffStartLabel()}</button>`;
}

const stoffNow = () => stoffModel(ctx.state, ctx.packs, today(), { available: audio.available() });

// Auswahlkarte zeigen (Kopf der Ansicht und Notenzeile aus; render blendet sie beim nächsten Aufruf wieder ein)
function showStoffCard() {
  $("#pHead").hidden = true; $("#pStaff").hidden = true;
  $("#pIntro").hidden = true; $("#pPlay").hidden = true; $("#pResult").hidden = true;
  $("#pHelps").hidden = true; $("#pOrigin").hidden = true; $("#pNext").hidden = true;
  const box = $("#pStoff");
  box.innerHTML = stoffCardHtml(stoffNow());
  box.hidden = false;
  applyStoff(stoffNow());
  ctx.renderTop();
}

// Auswahlkarte nach einem Häkchen nachführen, ohne sie neu aufzubauen (Fokus und aufgeklappte Pakete bleiben)
function applyStoff(model) {
  const box = $("#pStoff");
  for (const g of model.groups) {
    const all = box.querySelector(`[data-st-all="${g.id}"]`);
    if (all) { all.checked = g.all; all.indeterminate = g.some; }
    const count = box.querySelector(`[data-st-count="${g.id}"]`);
    if (count) count.textContent = stoffChosen(g.count);
    for (const l of g.levels) {
      const c = box.querySelector(`[data-st-id="${l.id}"]`);
      if (c) c.checked = l.checked;
    }
  }
  const info = model.lk ? $("#stLkInfo") : null;
  if (info) info.textContent = stoffLkInfo(model.lk);
  $("#stHear").textContent = model.hear; $("#stHear").hidden = !model.hear;
  $("#stNone").hidden = model.canStart;
  $("#stStart").disabled = !model.canStart;
}

function onStoffChange(e) {
  const c = e.target;
  if (!c || c.type !== "checkbox") return;
  const what = c.dataset.stAll ? { pack: c.dataset.stAll, on: c.checked } : { id: c.dataset.stId, on: c.checked };
  setStoff(ctx.state, ctx.packs, stoffToggle(ctx.state, ctx.packs, stoffOf(ctx.state, ctx.packs), what));
  ctx.save();
  applyStoff(stoffNow());
}

function onStoffClick(e) {
  // „Vorschlag deiner Lehrkraft zurückholen“ (Welle 15 E): Auswahl = Vorschlag, speichern, neu aufbauen, Fokus zurück
  if (e.target.closest("#stLk")) {
    stoffLkHolen(ctx.state, ctx.packs);
    ctx.save();
    showStoffCard();
    const f = $("#stLk");
    if (f) f.focus();
    return;
  }
  if (e.target.closest("#stSuggest")) {
    const m = stoffNow();
    if (m.suggest) { setStoff(ctx.state, ctx.packs, m.suggest.ids); ctx.save(); }
    showStoffCard();
    const f = $(stoffFocusAfterSuggest(stoffNow()));
    if (f) f.focus();
    return;
  }
  const start = e.target.closest("#stStart");
  if (start && !start.disabled) ctx.show("practice", { mode: "stoff" });
}

// Runde „Wiederholen nach Stoff“: ids aus dem Knopf im Paket (ändern die gemerkte Auswahl nicht), done aus „Noch eine
// Runde“. Ohne Plan (nichts Offenes gewählt) die Auswahlkarte.
function startStoff(ids, done) {
  hearRetry = { mode: "stoff", ids, done };
  const plan = stoffPlan(ctx.state, ctx.packs, today(), { sound: audio.available() }, { ids, done });
  if (!plan.length) return showStoffCard();
  return playMixed("stoff", plan, MIXED_HEAD.stoff, reviewTitle(plan), (res) => {
    // Kasten wie bei den Grundlagen, dazu nie gespielt mit allem richtig → Fach 1 (repeat.afterStoffLevels)
    const counted = afterStoffLevels(ctx.state, ctx.packs, res.perLevel, today());
    ctx.save();
    showStoffResult(res, counted, { mode: "stoff", ids, done: stoffDone(done, plan) });
  });
}

// Inhalt der Karte „Stoff wiederholt“ (rein, getestet): Zeilen wie basicsResultPlan (gezählte und neu aufgenommene
// Stufen über reviewLine, bei Fehlern ein Knopf zum Üben), aber kein Knopf darin hervorgehoben – Hauptknopf ist
// „Noch eine Runde“ (Feinplan).
export const stoffResultPlan = (packs, res, counted = []) =>
  ({ lines: basicsResultPlan(packs, res, counted).lines.map((l) => ({ ...l, main: false })) });

function showStoffResult(res, counted, again) {
  const plan = stoffResultPlan(ctx.packs, res, counted);
  $("#pPlay").hidden = true; $("#pHelps").hidden = true; $("#pOrigin").hidden = true;
  $("#pResult").hidden = false;
  $("#pResult").innerHTML = `
      <p class="eyebrow">${STOFF_RESULT}</p>
      <p class="big num">${res.correct} / ${res.total}</p>
      <p class="small muted num">+${res.gained} XP</p>
      ${plan.lines.map((l, i) => `<div class="review-item stack">
        <p class="review-line">${l.text}</p>
        ${l.offer ? `<button class="btn" data-stoff-open="${i}">${l.offer.label}</button>` : ""}
      </div>`).join("")}
      <div class="row" style="justify-content:center">
        <button class="btn primary" id="rStoffMore">${STOFF_MORE}</button>
        <button class="btn" id="rStoffChange">${STOFF_CHANGE}</button>
        <button class="btn ghost" id="rHome">Übersicht</button>
      </div>`;
  $("#pResult").querySelectorAll("[data-stoff-open]").forEach((b) => b.addEventListener("click", () => {
    ctx.state.current = plan.lines[+b.dataset.stoffOpen].offer.id; ctx.save(); ctx.show("practice");
  }));
  $("#rStoffMore").addEventListener("click", () => ctx.show("practice", again));
  $("#rStoffChange").addEventListener("click", () => ctx.show("practice", { mode: "stoff-wahl" }));
  $("#rHome").addEventListener("click", () => ctx.show("home"));
  ctx.renderTop();
}

// Für die Konsole und die Browserprüfung (docs/screens/ueberlauf.mjs): ctx.show("practice", arg)
export const open = (arg) => ctx.show("practice", arg);

export const MIXED_HEAD = { wiederholen: "Wiederholen", grundlagen: "Grundlagen wiederholen", stoff: "Wiederholen nach Stoff" };

// Ergebniszeile je Stufe der gemischten Runde (rein, getestet): „Intervalle 2 · 3 von 3“; Kurzname des Pakets wie
// auf der Karte „Heute“ (J-C4): „Dreiklänge 1 · 2 von 3“
export function perLevelLine(packs, e) {
  const { pack, level } = engine.findLevel(packs, e.id);
  return `${packShort(pack)} ${level.no} · ${e.ok} von ${e.n}`;
}

// Knopf unter einer Zeile mit Fehlern auf der Karte „Grundlagen wiederholt“ (rein, getestet; J-B6, L-B4, W-B3):
// wie practiceOffer (Stufe mit Hilfen direkt davor, sonst die Stufe selbst), mit dem Kurznamen des Pakets, weil die
// Grundlagen aus anderen Paketen kommen können: „Intervalle 1 mit Hilfen üben“, „Noten lesen 7 üben“. { id, label }
export function needOffer(packs, id) {
  const o = practiceOffer(packs, id);
  const { pack, level } = engine.findLevel(packs, o.id);
  return { id: o.id, label: `${packShort(pack)}\u00a0${level.no} ${o.id === id ? "üben" : "mit Hilfen üben"}` };
}

// Inhalt der Karte „Grundlagen wiederholt“ (rein, getestet): { lines: [{ text, offer, main }], backMain }.
// - je Grundlage eine Zeile „Intervalle 2 · 0 von 3“, bei Fehlern darunter ein Knopf zum Üben (needOffer);
// - eine fällige Grundlage, deren Runde als Wiederholung zählte (counted aus repeat.afterBasicsLevels, W-B4 b), zeigt
//   wie die Karte „Wiederholen“ ihr Urteil in derselben Zeile (reviewLine: „Noten lesen 7 · 3 von 3 · ✓ sitzt ·
//   wieder in 7 Tagen“) und hat keinen Knopf zum Üben – sonst verschwände sie ohne Erklärung aus „Heute“
//   (Nachprüfung, keine eigene Zeile, die Karte bleibt knapp);
// - Hauptknopf ist dieser Knopf, wenn eine Grundlage zur Hälfte oder mehr danebenlag (bei mehreren die mit dem
//   größten Anteil, bei Gleichstand die erste);
// - „Zurück zu Stufe n“ ist Hauptknopf nur bei höchstens einem Fehler (und keiner Grundlage zur Hälfte daneben);
// - dazwischen (zwei oder mehr Fehler verteilt) gibt es keinen Hauptknopf: Üben, Zurück und Nochmal stehen gleich da.
export function basicsResultPlan(packs, res, counted = []) {
  const lines = res.perLevel.map((e) => {
    const v = (counted || []).find((x) => x.id === e.id);
    return { text: v ? reviewLine(packs, v) : perLevelLine(packs, e), offer: e.ok < e.n && !v ? needOffer(packs, e.id) : null, main: false, part: (e.n - e.ok) / e.n };
  });
  const weak = lines.filter((l) => l.part >= 0.5).sort((a, b) => b.part - a.part)[0];
  if (weak) weak.main = true;
  return { lines: lines.map(({ part, ...l }) => l), backMain: !weak && res.total - res.correct <= 1 };
}

function showBasicsResult(res, levelId, only, counted = []) {
  const { level } = engine.findLevel(ctx.packs, levelId);
  const plan = basicsResultPlan(ctx.packs, res, counted);
  $("#pPlay").hidden = true; $("#pHelps").hidden = true; $("#pOrigin").hidden = true;
  $("#pResult").hidden = false;
  $("#pResult").innerHTML = `
      <p class="eyebrow">Grundlagen wiederholt</p>
      <p class="big num">${res.correct} / ${res.total}</p>
      <p class="small muted num">+${res.gained} XP</p>
      ${plan.lines.map((l, i) => `<div class="review-item stack">
        <p class="review-line">${l.text}</p>
        ${l.offer ? `<button class="btn${l.main ? " primary" : ""}" data-need-open="${i}">${l.offer.label}</button>` : ""}
      </div>`).join("")}
      <div class="row" style="justify-content:center">
        <button class="btn${plan.backMain ? " primary" : ""}" id="rBack">${engine.keepStufe(`Zurück zu Stufe ${level.no}`)}</button>
        <button class="btn" id="rAgain">Nochmal</button>
        <button class="btn ghost" id="rHome">Übersicht</button>
      </div>`;
  $("#pResult").querySelectorAll("[data-need-open]").forEach((b) => b.addEventListener("click", () => {
    ctx.state.current = plan.lines[+b.dataset.needOpen].offer.id; ctx.save(); ctx.show("practice");
  }));
  $("#rBack").addEventListener("click", () => { ctx.state.current = levelId; ctx.save(); ctx.show("practice"); });
  $("#rAgain").addEventListener("click", () => ctx.show("practice", { mode: "grundlagen", levelId, only }));
  $("#rHome").addEventListener("click", () => ctx.show("home"));
  ctx.renderTop();
}

// Ergebniskarte „Wiederholen“: Sterne nur als Anzeige der Runde (starsFor wie beim Bonus, die Runde hat immer
// RUNDE_WIEDERHOLEN Aufgaben), darunter nur der erste Teil des Satzes („Gut.“) – kein Versprechen eines Sterns, den
// die Runde nicht einträgt (J-B2, L-B1) –, je Stufe das Urteil, bei „noch wacklig“ ein Knopf zum Üben (reviewOffers);
// „Noch eine Wiederholung“ nur, wenn weiter etwas fällig ist
function showReviewResult(res, verdicts) {
  const stars = starsFor(res.correct);
  const more = reviewPlan(ctx.state, ctx.packs, today(), { sound: audio.available() }).length > 0;
  const offers = reviewOffers(ctx.packs, verdicts);
  $("#pPlay").hidden = true; $("#pHelps").hidden = true; $("#pOrigin").hidden = true;
  $("#pResult").hidden = false;
  $("#pResult").innerHTML = `
      <p class="eyebrow">Wiederholung beendet</p>
      ${engine.starsHtml(stars)}
      <p class="big num">${res.correct} / ${res.total}</p>
      <p class="muted">${engine.resultMessage(stars, { correct: res.correct, total: res.total, short: true })}</p>
      <p class="small muted num">+${res.gained} XP</p>
      ${verdicts.map((v, i) => `<div class="review-item stack">
        <p class="review-line">${reviewLine(ctx.packs, v)}</p>
        ${offers[i] ? `<button class="btn" data-review-open="${i}">${offers[i].label}</button>` : ""}
      </div>`).join("")}
      <div class="row" style="justify-content:center">
        ${more ? `<button class="btn primary" id="rMore">Noch eine Wiederholung</button>` : ""}
        <button class="btn${more ? " ghost" : " primary"}" id="rHome">Übersicht</button>
      </div>`;
  $("#pResult").querySelectorAll("[data-review-open]").forEach((b) => b.addEventListener("click", () => {
    ctx.state.current = offers[+b.dataset.reviewOpen].id; ctx.save(); ctx.show("practice");
  }));
  if (more) $("#rMore").addEventListener("click", () => ctx.show("practice", { mode: "wiederholen" }));
  $("#rHome").addEventListener("click", () => ctx.show("home"));
  ctx.renderTop();
}

/* ---------- Fehlermuster auf der Ergebniskarte (rein, getestet) ---------- */

// Zahl der falschen Antworten bei einschrittigen Stufen (gapsOf meldet ab LUECKE_AB = 3): „Drei Antworten …“
const ANZAHL = { 3: "Drei", 4: "Vier", 5: "Fünf", 6: "Sechs", 7: "Sieben", 8: "Acht", 9: "Neun", 10: "Zehn" };
export const countWord = (n) => ANZAHL[n] || `${n}`;
const ORDINAL = ["erste", "zweite", "dritte"];

// Muster aus repeat.gapsOf zusammenfassen: gleiche Zahl, gleicher Schritt, gleiche Art → ein Satz
// (einschrittige Stufen mit mehreren Voraussetzungen zählen jede falsche Antwort für alle)
export function gapGroups(gaps) {
  const out = [];
  for (const g of gaps || []) {
    const key = `${g.count}|${g.step}|${g.helps ? 1 : 0}`;
    const x = out.find((o) => o.key === key);
    if (x) x.needs.push(g.need);
    else out.push({ key, needs: [g.need], count: g.count, step: g.step, helps: !!g.helps });
  }
  return out.map(({ key, ...g }) => g);
}

// „Intervalle, Stufe 2“, „Notenwerte, Stufen 3, 5 und 7“, „Intervalle, Stufe 4 und in Noten lesen, Stufe 8“
export function placesText(packs, ids) {
  const byPack = [];
  for (const id of ids) {
    const { pack, level } = engine.findLevel(packs, id);
    const x = byPack.find((b) => b.pack === pack);
    if (x) x.nos.push(level.no); else byPack.push({ pack, nos: [level.no] });
  }
  // Kurzname des Pakets wie auf der Karte „Heute“ (packShort, Welle 11, Schritt 12); mehrere Pakete: „… und in …“
  const parts = byPack.map(({ pack, nos }) => `${packShort(pack)}, ${nos.length > 1 ? "Stufen" : "Stufe"} ${andList(nos)}`);
  return parts.length < 2 ? parts.join("") : parts.slice(0, -1).join(", in ") + " und in " + parts[parts.length - 1];
}

// Satz zum Fehlermuster, ohne die Fehler nachzuzählen (Korrektur nach der Prüfung Welle 11, J-B7/W-B5/W-B6):
// - Schritt bekannt: „Der erste Schritt (Notenstufen zählen) hat oft nicht geklappt. Das übst du in Intervalle,
//   Stufe 2.“; Stufe mit Hilfen davor (Intervalle 4, zweiter Schritt): „Der zweite Schritt hat oft nicht geklappt.
//   Mit Hilfen übst du das in Stufe 3.“
// - einschrittig (oder Schritt nicht eindeutig): keine Behauptung, dass der Fehler in den Grundlagen liegt –
//   „Drei Antworten lagen daneben. Die Grundlagen dazu findest du in Noten lesen, Stufe 3.“
export function gapText(packs, group) {
  const one = group.needs.length === 1 ? engine.findLevel(packs, group.needs[0]).level : null;
  if (group.step === null || group.step === undefined) {
    return engine.keepStufe(`${countWord(group.count)} Antworten lagen daneben. Die Grundlagen dazu findest du in ${placesText(packs, group.needs)}.`);
  }
  const what = `Der ${ORDINAL[group.step] || `${group.step + 1}.`} Schritt${one && !group.helps ? ` (${shortSkill(skillOf(one))})` : ""} hat oft nicht geklappt.`;
  const where = group.helps ? `Mit Hilfen übst du das in Stufe ${one.no}.` : `Das übst du in ${placesText(packs, group.needs)}.`;
  return engine.keepStufe(`${what} ${where}`);
}

// Knopf „Stufe 2 öffnen“ (im selben Paket) bzw. „Intervalle 2 öffnen“ (anderes Paket, Kurzname); mit Hilfen „Stufe 3 mit Hilfen üben“
export function openLabel(packs, pack, id, helps = false) {
  const t = engine.findLevel(packs, id);
  if (helps) return engine.keepStufe(`Stufe ${t.level.no} mit Hilfen üben`);
  return engine.keepStufe(t.pack === pack ? `Stufe ${t.level.no} öffnen` : `${packShort(t.pack)} ${t.level.no} öffnen`);
}

// Ergebniskarte einer normalen Runde, Teil „Grundlagen“ (rein, getestet): { first, gaps, only }
// first: „Grundlagen wiederholen“ als erster Knopf (weniger als 5 Richtige, die Stufe hat Voraussetzungen und es
// gibt kein Fehlermuster). gaps: höchstens EIN Muster (J-B7/W-B6: ein nächster Schritt statt vier) –
// [{ text, needs, helps, open }]; gewählt wird der erste Denkschritt vor dem zweiten (Schritt 2 baut auf Schritt 1),
// bei gleichem Schritt das häufigere (Reihenfolge von gapsOf). open nur bei „mit Hilfen“ (Knopf „Stufe 3 mit Hilfen
// üben“); sonst übt „Grundlagen wiederholen“ genau die Grundlage(n) des Musters (only), ein Knopf „… öffnen“ mit
// demselben Inhalt entfällt.
export const BASICS_BELOW = 5;
export function resultBasics(packs, pack, level, correct, log) {
  const groups = gapGroups(gapsOf(packs, level, log));
  const rank = (g) => (g.step === null || g.step === undefined ? 99 : g.step);
  const g = groups.map((x, i) => ({ x, i })).sort((a, b) => rank(a.x) - rank(b.x) || a.i - b.i).map((e) => e.x)[0];
  const gaps = g ? [{ text: gapText(packs, g), needs: g.needs, helps: g.helps, open: g.helps && g.needs.length === 1 ? g.needs[0] : null }] : [];
  const first = !gaps.length && correct < BASICS_BELOW && needsOf(packs, level.id).length > 0;
  const only = g && !g.helps ? g.needs.slice() : [];
  return { first, gaps, only };
}

// Rückweg zum Gerüst (Korrektur nach der Prüfung Welle 12, W-B3): Nach einer Runde unter HELP_BELOW Richtigen in einer
// Stufe ohne Hilfen, deren Stufe direkt davor Hilfen hat, bietet die Ergebniskarte diese Stufe an – derselbe Knopf wie
// unter „noch wacklig“ auf der Karte „Wiederholen“ (practiceOffer, „Stufe 11 mit Hilfen üben“). In allen Paketen
// gleich. Sonst null (Stufe mit Hilfen; Stufe davor ohne Hilfen oder keine; 8 und mehr Richtige). Rein, getestet.
export const HELP_BELOW = 8;
export function helpOffer(packs, level, correct) {
  if (!inBox(level) || correct >= HELP_BELOW) return null;
  const o = practiceOffer(packs, level.id);
  return o.id === level.id ? null : o;
}

// Knöpfe der Ergebniskarte einer normalen Runde in ihrer Reihenfolge (rein, getestet): [{ k, main }] mit k aus
// "gap-open" (Muster mit Hilfen: „Stufe 3 mit Hilfen üben“, im Kasten des Musters), "basics" („Grundlagen
// wiederholen“; mit Muster im Kasten des Musters), "help" (helpOffer), "again", "next" („Stufe n“), "home".
// - Mit Muster (J-B7/W-B6): ein Knopf zum Muster als Hauptknopf, dazu „Nochmal“ und „Übersicht“.
// - Ohne Muster: unter 5 Richtigen „Grundlagen wiederholen“ als Hauptknopf, sonst „Nochmal“; „Stufe n“, wenn offen;
//   „Übersicht“.
// - Mit help (W-B3): „… mit Hilfen üben“ als Hauptknopf und zuerst in der Knopfzeile (der Knopf eines Musters steht
//   weiter in dessen Kasten darüber, ohne Hervorhebung), die übrigen ohne Hervorhebung; höchstens drei
//   Knöpfe (W-B6): es entfallen zuerst „Stufe n“ (nach einer schwachen Runde nicht der nächste Schritt), dann
//   „Übersicht“ (über das Menü unten erreichbar). Führt das Muster schon zu einer Stufe mit Hilfen, bleibt es bei
//   seinem Knopf (kein zweiter „… mit Hilfen üben“).
export function resultActions({ pattern = null, first = false, nextOpen = false, help = null } = {}) {
  const patternKey = !pattern ? null : pattern.helps ? (pattern.open ? "gap-open" : null) : "basics";
  if (!help || patternKey === "gap-open") {
    if (pattern) return [patternKey, "again", "home"].filter(Boolean).map((k) => ({ k, main: k === patternKey }));
    return [first && "basics", "again", nextOpen && "next", "home"].filter(Boolean).map((k) => ({ k, main: k === (first ? "basics" : "again") }));
  }
  const rest = [patternKey || (first ? "basics" : null), "again", "home", !pattern && nextOpen ? "next" : null].filter(Boolean);
  return [{ k: "help", main: true }, ...rest.slice(0, 2).map((k) => ({ k, main: false }))];
}

const playUi = () => ({
  staff: $("#pStaff"), feedback: $("#pFeedback"), count: $("#pCount"), dots: $("#pDots"), hear: $("#pHear"),
  answers: $("#pAnswers"), typed: $("#pTyped"), piano: $("#pPiano"),
  helps: $("#pHelps"), helpsTitle: $("#pHelps summary"), helpsBody: $("#pHelpsBody"), next: $("#pNext"),
  origin: $("#pOrigin"),
});

function startRound() {
  const { level } = current();
  // Hörstufe (Welle 14): ohne Web Audio kein Start; „Ton einschalten und starten“ schaltet den Ton ein (gespeichert);
  // der AudioContext wird aus diesem Klick heraus entsperrt, damit die erste Aufgabe von selbst klingt
  if (level.hear) {
    const act = hearStartAction(level, { muted: ctx.state.muted, available: audio.available(), label: $("#pStart").textContent });
    if (act === "none") return;
    if (act === "render") return render();
    if (act === "unmute") { ctx.state.muted = false; ctx.save(); ctx.renderTop(); }
    audio.unlock();
  }
  $("#pIntro").hidden = true; $("#pResult").hidden = true; $("#pPlay").hidden = false;
  engine.startRound(level, playUi(), { state: ctx.state, save: ctx.save, onFinish: (res) => { showResult(res); roundDone(); } });
}

// Ergebniskarte einer normalen Runde. Mit Fehlermuster (J-B7/W-B6): ein Satz zum Muster, darunter genau ein
// nächster Schritt als Hauptknopf („Grundlagen wiederholen“ bzw. „Stufe 3 mit Hilfen üben“), dazu nur „Nochmal“ und
// „Übersicht“ (höchstens drei Knöpfe); der Ergebnissatz ohne den Verweis auf „Lernen“ (das Muster ist die
// Empfehlung). Ohne Muster wie bisher: unter 5 Richtigen „Grundlagen wiederholen“ zuerst (dann ebenfalls der kurze
// Ergebnissatz), sonst „Nochmal“, „Stufe n“ (wenn offen), „Übersicht“. Mit dem Rückweg zur Stufe mit Hilfen
// (helpOffer, W-B3) ist dieser die Empfehlung: Hauptknopf, kurzer Ergebnissatz, höchstens drei Knöpfe (resultActions).
function showResult(res) {
  const { pack, level } = current();
  const { correct: c, stars, gained, avg } = res;
  const { next, nextOpen, note } = resultInfo(ctx.state, pack, level, c);
  const basics = resultBasics(ctx.packs, pack, level, c, res.log || []);
  const pattern = basics.gaps[0] || null;
  // Karteikasten (Welle 11, Schritt 8): neu geschaffte Stufe ohne Hilfen in Fach 1; eine fällige Stufe zählt wie
  // eine Wiederholung; nicht fällig: nichts
  const repeated = afterRound(ctx.state, level, c, today());
  if (repeated) ctx.save();
  const rnote = repeatNote(repeated);
  // Knöpfe und ihre Reihenfolge: resultActions (höchstens drei, sobald der Rückweg zur Stufe mit Hilfen dazukommt)
  const help = helpOffer(ctx.packs, level, c);
  const acts = resultActions({ pattern, first: basics.first, nextOpen, help });
  const cls = (a) => `btn${a.main ? " primary" : a.k === "home" ? " ghost" : ""}`;
  const btn = (a) => ({
    "gap-open": () => `<button class="${cls(a)}" data-gap-open="0">${openLabel(ctx.packs, pack, pattern.open, true)}</button>`,
    basics: () => `<button class="${cls(a)}" id="rBasics">${BASICS_SHORT}</button>`,
    help: () => `<button class="${cls(a)}" id="rHelp">${help.label}</button>`,
    again: () => `<button class="${cls(a)}" id="rAgain">Nochmal</button>`,
    next: () => `<button class="${cls(a)}" id="rNext">Stufe ${next.no}</button>`,
    home: () => `<button class="${cls(a)}" id="rHome">Übersicht</button>`,
  })[a.k]();
  // mit Muster steht dessen Knopf im Kasten unter dem Satz, die übrigen in der Zeile darunter
  const inGap = (a) => !!pattern && (a.k === "gap-open" || a.k === "basics");
  const action = acts.filter(inGap).map(btn).join("");
  const row = acts.filter((a) => !inGap(a)).map(btn).join("\n        ");
  $("#pPlay").hidden = true;
  $("#pHelps").hidden = true;
  $("#pResult").hidden = false;
  $("#pResult").innerHTML = `
      <p class="eyebrow">Runde beendet</p>
      ${engine.starsHtml(stars)}
      <p class="big num">${c} / ${res.total}</p>
      <p class="muted">${engine.resultMessage(stars, { correct: c, total: res.total, short: !!pattern || basics.first || !!help })}</p>
      <p class="small muted num">${resultLine(pack, gained, avg)}</p>
      ${note ? `<p class="unlock-line" id="rUnlock">${engine.keepStufe(note)}</p>` : ""}
      ${rnote ? `<p class="small" id="rRepeat">${rnote}</p>` : ""}
      ${pattern ? `<div class="gap stack">
        <p class="gap-line">${pattern.text}</p>
        ${action}
      </div>` : ""}
      <div class="row" style="justify-content:center">
        ${row}
      </div>`;
  if ($("#rAgain")) $("#rAgain").addEventListener("click", () => render());
  if ($("#rHelp")) $("#rHelp").addEventListener("click", () => { ctx.state.current = help.id; ctx.save(); render(); });
  // ein Knopf: nach einem Muster nur dessen Grundlage(n), sonst (unter 5 Richtigen) alle Voraussetzungen
  if ($("#rBasics")) $("#rBasics").addEventListener("click", () =>
    ctx.show("practice", { mode: "grundlagen", levelId: level.id, only: basics.only.length ? basics.only : null }));
  $("#pResult").querySelectorAll("[data-gap-open]").forEach((b) => b.addEventListener("click", () => {
    ctx.state.current = basics.gaps[+b.dataset.gapOpen].open; ctx.save(); ctx.show("practice");
  }));
  if ($("#rNext")) $("#rNext").addEventListener("click", () => { ctx.state.current = next.id; ctx.save(); render(); });
  if ($("#rHome")) $("#rHome").addEventListener("click", () => ctx.show("home"));
  ctx.renderTop();
}

// Laufende Runde beenden (Tab-Wechsel)
export const stop = () => engine.stop();

// Tastatur: true, wenn die Taste verwendet wurde
export const handleKey = (e) => engine.handleKey(e);
