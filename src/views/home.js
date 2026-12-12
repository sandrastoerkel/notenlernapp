// Startseite: Karte „Heute“ (Wiederholung über Tage, Weiter üben), Pakete mit ihren Stufen (seit Welle 15 B aufklappbar)
import { isUnlocked, unlockedBy, today, dayDiff, addDays } from "../store.js";
import { findLevel, starsHtml, keepStufe, keepTogether, textOf } from "../engine.js";
import { due, nextDue, reviewPlan, dueText, isHearLevel, inBox } from "../repeat.js";
import { available } from "../audio.js";
import { learnTabOf } from "./learn.js";
import { countUnsure } from "../adapt.js";
import { NOTE_KEYS } from "../packs/noten.js";
import { sections, nextUp, klasseText, geschafft } from "../klasse.js";

const $ = (s) => document.querySelector(s);
let ctx = null;

export function init(c) {
  ctx = c;
  // „Weiter üben“: mit Jahrgang die nächste Stufe aus „Jetzt dran“ (klasse.nextUp), sonst die aktuelle Stufe
  $("#homeContinue").addEventListener("click", () => {
    const id = continueId(ctx.state, ctx.packs);
    if (id !== ctx.state.current) { ctx.state.current = id; ctx.save(); }
    ctx.show("practice");
  });
  // Runde „Wiederholen“ (Welle 11, Schritt 8): der Plan entsteht beim Start aus dem Karteikasten (repeat.reviewPlan)
  $("#homeReview").addEventListener("click", () => ctx.show("practice", { mode: "wiederholen" }));
  // „Theorie lernen“ öffnet in „Lernen“ den Reiter zur aktuellen Stufe (Welle 11, Schritt 2): den des Pakets,
  // bei „Takt füllen“ den Reiter „Takt“ (learnTabOf)
  $("#homeLearn").addEventListener("click", () => ctx.show("learn", { tab: learnTabOf(ctx.packs, continueId(ctx.state, ctx.packs)) }));
  $("#unlockAll").addEventListener("click", () => { ctx.state.unlockAll = !ctx.state.unlockAll; ctx.save(); render(); });
  // „Nach Stoff wiederholen“ (Welle 15 C): öffnet in „Üben“ die Auswahlkarte; die gemerkte Auswahl liest erst practice
  $("#homeStoff").addEventListener("click", () => ctx.show("practice", { mode: "stoff-wahl" }));
  // Klick auf eine Stufe (Delegation, weil die Liste bei jedem render neu entsteht)
  $("#levelList").addEventListener("click", (e) => {
    // „Dieses Paket wiederholen“ (Welle 15 C): Runde aus den Stufen auf dem Knopf (data-stoff-ids); ändert weder die
    // gemerkte Auswahl (state.stoff) noch die aktuelle Stufe
    const p = e.target.closest("[data-stoff-pack]");
    if (p) { ctx.show("practice", { mode: "stoff", ids: stoffPackIds(p) }); return; }
    const b = e.target.closest(".level[data-id]");
    if (!b || b.disabled) return;
    ctx.state.current = b.dataset.id; ctx.save(); ctx.show("practice");
  });
}

// Zusatz für gesperrte Stufen (rein, getestet, Welle 10, A7): immer die Regel „frei ab 8/10 in Stufe n“
// mit n = unlockedBy (requires oder die Stufe davor). Leer nur, wenn keine Stufe freischaltet (erste
// Stufe oder ein requires, das es im Paket nicht gibt)
export function lockText(pack, l) {
  const by = unlockedBy(pack, l.id);
  return by ? `frei ab 8/10 in Stufe ${by.no}` : "";
}

// Kurzname eines Pakets für Aufzählungen: „Dreiklänge“ statt „Dreiklänge und Quintenzirkel“ (pack.short)
export const packShort = (pack) => (pack ? pack.short || pack.title : "");

// Marke an fälligen Stufen (Welle 11, Schritt 8): sichtbarer Text, das Zeichen wird nicht vorgelesen
export const AGAIN_TEXT = "wieder dran";
export const againHtml = () => `<span class="again"><span aria-hidden="true">↻</span>\u00a0${AGAIN_TEXT}</span>`;

// Eine Stufenkarte; dueSet: IDs der fälligen Stufen (repeat.due); cur: hervorgehobene Stufe – die, zu der „Weiter
// üben“ führt (mit Jahrgang continueId, sonst die aktuelle Stufe). Den Paketnamen trägt die Überschrift darüber
// (auch in „Jetzt dran“, J-B5/L-B2), nicht die Unterzeile. level.subtitle darf wie hint eine Funktion (ctx) => Text
// sein (Welle 13, Schritt 0: Stufen mit der Tonarten-Auswahl der Lehrkraft); ctx: { state, notes }.
export function levelHtml(s, pack, l, dueSet = new Set(), cur = s.current) {
  const st = s.levels[l.id] || {}, open = isUnlocked(s, pack, l.id);
  const lock = open ? "" : lockText(pack, l);
  const again = dueSet.has(l.id) ? ` · ${againHtml()}` : "";
  return `<button class="level ${open ? "" : "locked"} ${l.id === cur ? "current" : ""}" data-id="${l.id}" ${open ? "" : "disabled"}>
        <span class="level-no ${st.stars >= 2 ? "done" : ""}">${open ? l.no : "🔒"}</span>
        <span><span class="level-title">${keepTogether(l.title)}</span><br><span class="small muted">${keepTogether(textOf(l.subtitle, { state: s, notes: s.notes }) || "")}${lock ? ` · ${keepStufe(lock)}` : ""}${st.played ? ` · beste Runde ${st.best}/10` : ""}${again}</span></span>
        ${starsHtml(st.stars || 0)}
      </button>`;
}

// Hinweis auf der Karte „Noten lesen“, wenn Noten noch unsicher sind (Anzahl aus countUnsure in adapt.js)
export const unsureText = (k) => (k === 1
  ? "1 Note sitzt noch nicht. Sie kommt in den Runden öfter dran."
  : `${k} Noten sitzen noch nicht. Sie kommen in den Runden öfter dran.`);

/* ---------- Karte „Heute“ (Welle 11, Schritt 8; rein, getestet) ---------- */

const andList = (xs) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} und ${xs[xs.length - 1]}`);

// Stufe für „Weiter üben“: mit Jahrgang die nächste nicht geschaffte Stufe aus „Jetzt dran“ (klasse.nextUp),
// sonst (ohne Jahrgang oder wenn „Jetzt dran“ leer ist) die aktuelle Stufe wie bisher
// Eine unbekannte Stufe in state.current (beschädigter Stand) gilt wie bei findLevel als die erste Stufe (Prüfung 15 B, C5)
export const continueId = (state, packs) => nextUp(state, packs) || findLevel(packs, state.current).level.id;

// „Weiter üben: Tonleitern, Stufe 6“ bzw. „Starten: Noten lesen, Stufe 1“ (nie gespielte Stufe). Gespielt heißt
// played > 0: Ein Eintrag nur mit dem Merker offen (Welle 12, migrateNoten) zählt nicht als gespielt.
export function continueText(state, packs) {
  const { pack, level } = findLevel(packs, continueId(state, packs));
  return keepStufe(`${(((state.levels || {})[level.id] || {}).played || 0) > 0 ? "Weiter üben" : "Starten"}: ${packShort(pack)}, Stufe ${level.no}`);
}

// „10 Aufgaben aus Intervalle 4, Tonschritte 3 und Noten lesen 7“ (plan aus repeat.reviewPlan)
export function reviewListText(packs, plan) {
  const total = plan.reduce((a, e) => a + e.n, 0);
  return `${total} Aufgaben aus ${andList(plan.map((e) => { const { pack, level } = findLevel(packs, e.id); return `${packShort(pack)}\u00a0${level.no}`; }))}`;
}

// Satz zur Tagesserie. Der Zusatz „Eine Runde heute hält die Serie am Leben.“ steht nur, wenn die Serie bis gestern
// reicht und heute noch nicht geübt wurde; nach der Runde von heute bleibt die Zahl ohne Zusatz. Ist die Serie
// gerissen (letzter Übetag vor gestern), steht der allgemeine Satz – kein Hinweis auf Versäumtes.
const STREAK_NONE = "Eine Runde dauert etwa zwei Minuten. Zehn Aufgaben, dann gibt es Sterne.";
export function streakText(s, heute) {
  if (!(s.dayStreak >= 2)) return STREAK_NONE;
  const n = `${s.dayStreak} Tage in Folge geübt.`;
  if (s.lastDay === heute) return n;
  if (s.lastDay === addDays(heute, -1)) return `${n} Eine Runde heute hält die Serie am Leben.`;
  return STREAK_NONE;
}
// Kasten leer (W-B8, Korrektur nach der Prüfung Welle 11): nur Stufen ohne Hilfen kommen in den Kasten, ab 8 von 10
export const BOX_EMPTY_TEXT = "Was du ohne Hilfen mit mindestens 8 von 10 schaffst, kommt am nächsten Tag zum Wiederholen wieder.";
export const REVIEW_START = "Wiederholung starten";
// Ton aus und nur Hörstufen fällig (Welle 14, PLAN Abschnitt 8; Wortlaut von Sandra freigegeben)
export const HEAR_WAIT_TEXT = "Hörstufen warten, bis du den Ton einschaltest.";
// Ohne Web Audio (Entscheidung Sandra 07.12.2026, M1 C 1; Wortlaut freigegeben): statt HEAR_WAIT_TEXT – den Ton
// einzuschalten hilft dort nicht
export const HEAR_NONE_TEXT = "Auf diesem Gerät kann die App keinen Ton spielen. Hörstufen werden ausgelassen.";

// Inhalt der Karte „Heute“ ganz oben auf der Startseite: { title, line, review, cont, small }.
// review: Beschriftung des Hauptknopfs „Wiederholung starten“ oder null (nichts fällig); cont: „Weiter üben: …“
// (Hauptknopf, wenn nichts fällig ist, sonst der zweite Knopf); small: kleine Zeile darunter oder "".
// Nichts fällig, Kasten nicht leer: „Nächste Wiederholung: morgen“; Kasten leer: wie der Kasten sich füllt.
// Kein Zähler für Versäumtes: Auch nach langer Pause nennt die Karte nur die nächste Runde.
// opts.sound (Prüfung M1): false ohne Web Audio – „Wiederholen“ lässt die Hörstufen dann aus wie bei Ton aus.
// Sind Hörstufen fällig und lässt die Runde sie aus (Ton aus oder kein Web Audio), sagt small das – ob nur Hörstufen
// fällig sind oder auch andere (Entscheidungen Sandra 07.12.2026, M1 C 1 und C 2): ohne Web Audio HEAR_NONE_TEXT,
// sonst HEAR_WAIT_TEXT.
export function todayCard(state, packs, heute, opts = {}) {
  const cont = continueText(state, packs);
  const plan = reviewPlan(state, packs, heute, opts);
  const noSound = !!opts && opts.sound === false;
  const skips = noSound || (!!state && state.muted === true);
  const hearDue = skips && due(state, packs, heute).some((id) => packs.some((p) => p.levels.some((l) => l.id === id && isHearLevel(l))));
  const wait = hearDue ? (noSound ? HEAR_NONE_TEXT : HEAR_WAIT_TEXT) : "";
  if (plan.length) return { title: "Wiederholen", line: reviewListText(packs, plan), review: REVIEW_START, cont, small: wait };
  if (wait) return { title: "Bereit für eine Runde?", line: streakText(state, heute), review: null, cont, small: wait };
  const next = nextDue(state, heute);
  return {
    title: "Bereit für eine Runde?", line: streakText(state, heute), review: null, cont,
    small: next ? `Nächste Wiederholung: ${dueText(dayDiff(heute, next))}` : BOX_EMPTY_TEXT,
  };
}

function renderToday(s, heute) {
  const c = todayCard(s, ctx.packs, heute, { sound: available() });
  $("#homeTitle").textContent = c.title;
  $("#homeSub").textContent = c.line;
  $("#homeReview").hidden = !c.review;
  if (c.review) $("#homeReview").textContent = c.review;
  $("#homeContinue").textContent = c.cont;
  // Hauptknopf: „Wiederholung starten“, wenn etwas fällig ist, sonst „Weiter üben“
  $("#homeContinue").className = "btn" + (c.review ? "" : " primary");
  // „in 3 Tagen“ zusammen (J-C3)
  $("#homeSmall").textContent = keepTogether(c.small);
  $("#homeSmall").hidden = !c.small;
}

/* ---------- Abschnitte mit Jahrgang (Welle 11, Schritt 12; rein, getestet) ---------- */

export const SECTION_TITLES = { jetzt: "Jetzt dran", gewesen: "Schon dran gewesen", hinaus: "Darüber hinaus" };
// „Jahrgang 6 · über den Link deiner Lehrkraft“ (klasseText, also auch „…, Musisches Gymnasium“)
export const klasseHint = (k) => `${klasseText(k)} · über den Link deiner Lehrkraft`;
// Satz bei leerem „Jetzt dran“: Kommt im Jahrgang nichts Neues dazu (8 bis 13), oder ist das Neue geschafft?
export const nothingNewText = (k) => `In Jahrgang ${k.jahrgang} kommt nichts Neues dazu. Alles hier ist zum Wiederholen da.`;
export const allDoneText = (k) => `Was in Jahrgang ${k.jahrgang} neu ist, hast du mit mindestens 8 von 10 geschafft. Alles hier ist zum Wiederholen da.`;

// Startseite mit Jahrgang: { hint, jetzt: { title, ids, groups, empty }, gewesen: { title, groups }, hinaus: { title, groups } }
// mit groups = [{ pack, ids }] je Paket (nur Pakete mit Stufen im Abschnitt; auch „Jetzt dran“ je Paket mit kleiner
// Überschrift, J-B5/L-B2). null ohne Jahrgang (dann bleibt die Startseite wie nach Schritt 8). empty: Satz, wenn
// „Jetzt dran“ leer ist, sonst "".
export function homeSections(state, packs) {
  const sec = sections(state, packs);
  if (!sec) return null;
  const k = state.klasse;
  const group = (ids) => packs.map((pack) => ({ pack, ids: pack.levels.map((l) => l.id).filter((id) => ids.includes(id)) }))
    .filter((g) => g.ids.length);
  // ohne Fortschritt leer → der Jahrgang bringt nichts Neues; sonst ist alles Neue geschafft
  const neu = sections({ klasse: k, levels: {} }, packs).jetzt.length > 0;
  return {
    hint: klasseHint(k),
    jetzt: { title: SECTION_TITLES.jetzt, ids: sec.jetzt, groups: group(sec.jetzt), empty: sec.jetzt.length ? "" : neu ? allDoneText(k) : nothingNewText(k) },
    gewesen: { title: SECTION_TITLES.gewesen, groups: group(sec.gewesen) },
    hinaus: { title: SECTION_TITLES.hinaus, groups: group(sec.hinaus) },
  };
}

// Hinweis „… Noten sitzen noch nicht“ unter der Überschrift „Noten lesen“
const unsureHtml = (pack, unsure) => (pack.id === "noten" && unsure ? `<p class="small muted unsure-hint">${unsureText(unsure)}</p>` : "");

/* ---------- Aufklappbare Pakete (Welle 15 B, Entscheidung Sandra 08.12.2026; rein, getestet) ---------- */

// Zeile unter dem Paketnamen: „5 von 16 geschafft“ (geschafft wie klasse.geschafft: beste Runde ab 8 von 10), dazu
// „↻ wieder dran“, wenn eine der Stufen fällig ist. Gezählt werden nur die Stufen ids (mit Jahrgang je Abschnitt).
export function packSummary(s, ids, dueSet = new Set()) {
  const done = ids.filter((id) => geschafft(s, id)).length;
  return `${done} von ${ids.length} geschafft${ids.some((id) => dueSet.has(id)) ? ` · ${packAgainHtml()}` : ""}`;
}
// Marke im Paketkopf: wie againHtml, aber Klasse pack-again (.again zählt die fälligen Stufen, Browser-Skripte)
export const packAgainHtml = () => `<span class="pack-again"><span aria-hidden="true">↻</span>\u00a0${AGAIN_TEXT}</span>`;
// „Darüber hinaus“ (mit Jahrgang) ist offen, wenn die Stufe von „Weiter üben“ dort steht (rein, getestet)
export const hinausOpen = (h, cur) => !!h && h.hinaus.groups.some((g) => packOpen(g.ids, cur));
// Offen ist nur das Paket mit der Stufe von „Weiter üben“ (cur, continueId); bei jedem Aufbau neu, nichts gespeichert
export const packOpen = (ids, cur) => ids.includes(cur);

/* ---------- „Dieses Paket wiederholen“ (Welle 15 C, AP 4; rein, getestet) ---------- */

export const STOFF_PACK_TEXT = "Dieses Paket wiederholen";
// Stufen der Gruppe (ids: mit Jahrgang nur die des Abschnitts), die in eine Stoff-Runde dürfen: ohne Hilfen (inBox)
// und offen (isUnlocked), in der Reihenfolge des Pakets
export const packStoffIds = (s, pack, ids) => pack.levels.filter((l) => ids.includes(l.id) && inBox(l) && isUnlocked(s, pack, l.id)).map((l) => l.id);
// Knopf als erste Zeile im aufgeklappten Paket (über den Stufen), nur wenn packStoffIds nicht leer ist. Die IDs stehen auf dem Knopf
// (data-stoff-ids, durch Leerzeichen getrennt): Mit Jahrgang steht dasselbe Paket in mehreren Abschnitten, jeder Knopf
// nimmt nur die Stufen seines Abschnitts. Kein class="level"/"again" (Browser-Skripte zählen .level[data-id] und .again)
export function stoffPackBtnHtml(s, pack, ids) {
  const st = packStoffIds(s, pack, ids);
  return st.length ? `<button class="btn ghost small st-pack-btn" data-stoff-pack="${pack.id}" data-stoff-ids="${st.join(" ")}">${STOFF_PACK_TEXT}</button>` : "";
}
// IDs vom Knopf lesen (Klick in #levelList)
export const stoffPackIds = (el) => ((el && el.dataset && el.dataset.stoffIds) || "").split(" ").filter(Boolean);

// Je Paket ein aufklappbarer Abschnitt: Überschrift mit Fortschritt, darunter – wenn es offene Stufen ohne Hilfen gibt –
// als erste Zeile „Dieses Paket wiederholen“ (Sandra 08.12.2026 nach der Prüfung: oben über den Stufen, nicht im Kopf;
// in „Noten lesen“ stand der Knopf unten 4,6 Bildschirmhöhen unter dem Kopf), dann der Hinweis „… Noten sitzen noch
// nicht“ (er spricht von den Runden der Stufen und bleibt direkt über ihnen) und die Stufen (ohne Jahrgang; mit
// Jahrgang innerhalb der Abschnitte)
export function packsHtml(s, groups, dueSet, unsure, tag, cur = s.current) {
  // Stufen in einem inneren div.levels (Raster), nicht direkt im details: display:grid auf details kann älteres Safari nicht
  return groups.map(({ pack, ids }) => `<details class="pack" data-pack="${pack.id}"${packOpen(ids, cur) ? " open" : ""}>
      <summary><${tag}>${pack.title}</${tag}><span class="small muted pack-sum">${packSummary(s, ids, dueSet)}</span></summary>
      <div class="levels">
      ${stoffPackBtnHtml(s, pack, ids)}
      ${unsureHtml(pack, unsure)}
      ${pack.levels.filter((l) => ids.includes(l.id)).map((l) => levelHtml(s, pack, l, dueSet, cur)).join("")}
      </div>
    </details>`).join("");
}

function sectionsHtml(s, h, dueSet, unsure) {
  // hervorgehoben ist die Stufe, die „Weiter üben“ öffnet (sonst zeigte der Knopf auf eine, der Rahmen auf eine andere)
  const cur = continueId(s, ctx.packs);
  // „Noten sitzen noch nicht“ unter „Noten lesen“ in „Jetzt dran“, wenn dort Stufen aus „Noten lesen“ stehen (sonst
  // beim Paket in einem der anderen Abschnitte)
  const notenNow = h.jetzt.groups.some((g) => g.pack.id === "noten");
  // „Jetzt dran“ je Paket mit kleiner Überschrift wie „Schon dran gewesen“ (J-B5/L-B2: in Jahrgang 5 sonst 29 Karten,
  // deren Nummern viermal neu beginnen)
  const jetzt = `<section class="levels klasse-sec" data-sec="jetzt"><h2>${h.jetzt.title}</h2>
      ${h.jetzt.empty ? `<p class="muted">${h.jetzt.empty}</p>` : packsHtml(s, h.jetzt.groups, dueSet, unsure, "h3", cur)}
    </section>`;
  const rest = notenNow ? 0 : unsure;
  const gewesen = h.gewesen.groups.length ? `<section class="levels klasse-sec" data-sec="gewesen"><h2>${h.gewesen.title}</h2>
      ${packsHtml(s, h.gewesen.groups, dueSet, rest, "h3", cur)}</section>` : "";
  const shownNoten = notenNow || h.gewesen.groups.some((g) => g.pack.id === "noten");
  // „Darüber hinaus“ bleibt zu, außer die Stufe von „Weiter üben“ steht dort (Welle 15 B)
  const hinaus_open = hinausOpen(h, cur);
  const hinaus = h.hinaus.groups.length ? `<details class="levels klasse-sec more" data-sec="hinaus"${hinaus_open ? " open" : ""}><summary><h2>${h.hinaus.title}</h2></summary>
      <div class="levels">${packsHtml(s, h.hinaus.groups, dueSet, shownNoten ? 0 : unsure, "h3", cur)}</div></details>` : "";
  return `<p class="small muted klasse-hint">${h.hint}</p>${jetzt}${gewesen}${hinaus}`;
}

export function render() {
  const s = ctx.state;
  ctx.renderTop();
  const heute = today();
  renderToday(s, heute);
  $("#unlockAll").textContent = s.unlockAll ? "Demo-Freischaltung aufheben" : "Alle Stufen öffnen (Demo)";
  // Ohne Jahrgang: je Paket ein Abschnitt (wie nach Schritt 8). Mit Jahrgang: „Jetzt dran“, „Schon dran gewesen“,
  // „Darüber hinaus“ (zugeklappt) aus klasse.sections (Welle 11, Schritt 12)
  const unsure = countUnsure(s.notes, NOTE_KEYS);
  const dueSet = new Set(due(s, ctx.packs, heute));
  const h = homeSections(s, ctx.packs);
  $("#levelList").innerHTML = h ? sectionsHtml(s, h, dueSet, unsure)
    : packsHtml(s, ctx.packs.map((pack) => ({ pack, ids: pack.levels.map((l) => l.id) })), dueSet, unsure, "h2", continueId(s, ctx.packs));
}
