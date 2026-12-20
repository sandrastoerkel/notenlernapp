// Startseite (Welle 11, Schritt 8): Karte „Heute“ und „↻ wieder dran“ an fälligen Stufen (reine Teile)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { todayCard, continueText, reviewListText, levelHtml, againHtml, packShort, streakText, BOX_EMPTY_TEXT, REVIEW_START } from "../../src/views/home.js";
import { PACKS } from "../../src/packs/index.js";
import { fresh, recordRound } from "../../src/store.js";
import { afterRound, applyReview, reviewPlan, due } from "../../src/repeat.js";
import { findLevel } from "../../src/engine.js";
import { homeSections, continueId, klasseHint, nothingNewText, allDoneText, SECTION_TITLES } from "../../src/views/home.js";
import { klasseNote } from "../../src/views/stats.js";
import { dranFor } from "../../src/klasse.js";

const NB = " ";
const T = "2026-11-25";
const pack = (id) => PACKS.find((p) => p.id === id);
const lv = (id) => findLevel(PACKS, id).level;
const st = (rep, extra = {}) => Object.assign(fresh(), { rep }, extra);

test("Kurzname der Pakete: „Notenwerte“, „Dreiklänge“, sonst der Titel", () => {
  // geändert (Welle 16): „Tonschritte“ (Paket schritte, Kurzname) an dritter Stelle
  // geändert (Welle Kadenz, AP 6): „Kadenz“ (Kurzname des Pakets „Kadenz und Akkordsymbole“) vor „Hören“
  // geändert (Welle Hören 2, AP 5a): „Hören 2“ (Kurzname des Pakets klang) nach „Hören“
  assert.deepEqual(PACKS.map(packShort), ["Noten lesen", "Notenwerte", "Tonschritte", "Intervalle", "Tonleitern", "Dreiklänge", "Kadenz", "Hören", "Hören 2"]);
});

test("„Weiter üben“ nennt Paket und Stufe, nie gespielt: „Starten“", () => {
  assert.equal(continueText(fresh(), PACKS), `Starten: Noten lesen, Stufe${NB}1`);
  const s = Object.assign(fresh(), { current: "tonleitern-6", levels: { "tonleitern-6": { played: 1, best: 6, stars: 1 } } });
  assert.equal(continueText(s, PACKS), `Weiter üben: Tonleitern, Stufe${NB}6`);
  assert.equal(continueText(Object.assign(fresh(), { current: "dreiklang-2" }), PACKS), `Starten: Dreiklänge, Stufe${NB}2`);
});

test("Merker offen (Welle 12) zählt auf der Startseite nicht als gespielt: „Starten“, offen, ohne „beste Runde“", () => {
  const s = Object.assign(fresh(), { current: "noten-5", levels: { "noten-5": { stars: 0, best: 0, played: 0, offen: true } } });
  assert.equal(continueText(s, PACKS), `Starten: Noten lesen, Stufe${NB}5`);
  const html = levelHtml(s, pack("noten"), lv("noten-5"));
  assert.ok(!html.includes("locked") && !html.includes("disabled") && !html.includes("beste Runde"), html);
  assert.ok(!html.includes("level-no done"));
});

test("todayCard: etwas fällig – „Wiederholen“, Aufzählung mit „und“, Hauptknopf „Wiederholung starten“", () => {
  const s = st({
    "intervall-4": { fach: 2, faellig: "2026-11-20", zuletzt: "2026-11-17" },
    // geändert (Welle 16): alt tonleitern-5 = neu tonleitern-2 (Text „Tonleitern 2“ statt „Tonleitern 5“)
    "tonleitern-2": { fach: 1, faellig: "2026-11-21", zuletzt: "2026-11-20" },
    "noten-12": { fach: 3, faellig: "2026-11-22", zuletzt: "2026-11-15" },
    "noten-15": { fach: 1, faellig: "2026-11-30", zuletzt: "2026-11-24" },
  }, { current: "tonleitern-6", levels: { "tonleitern-6": { played: 1, best: 5, stars: 1 } } });
  const c = todayCard(s, PACKS, T);
  assert.equal(c.title, "Wiederholen");
  assert.equal(c.line, `10 Aufgaben aus Intervalle${NB}4, Tonleitern${NB}2 und Noten lesen${NB}12`);
  // Welle 16 (B7): Tonschritte mit Kurzname und Nummer
  assert.equal(reviewListText(PACKS, [{ id: "schritte-3", n: 5 }, { id: "intervall-4", n: 5 }]), `10 Aufgaben aus Tonschritte${NB}3 und Intervalle${NB}4`);
  assert.equal(c.review, REVIEW_START);
  assert.equal(c.review, "Wiederholung starten");
  assert.equal(c.cont, `Weiter üben: Tonleitern, Stufe${NB}6`);
  assert.equal(c.small, "");
  // zwei fällige Stufen, eine fällige Stufe
  assert.equal(reviewListText(PACKS, [{ id: "dreiklang-2", n: 5 }, { id: "notenwerte-5", n: 5 }]), `10 Aufgaben aus Dreiklänge${NB}2 und Notenwerte${NB}5`);
  assert.equal(reviewListText(PACKS, [{ id: "noten-5", n: 10 }]), `10 Aufgaben aus Noten lesen${NB}5`);
  // lange Pause: viele fällig, die Karte nennt nur die nächste Runde (höchstens drei Stufen), keine Zahl des Versäumten
  const many = {};
  for (const id of ["noten-3", "noten-5", "noten-8", "noten-10", "noten-12", "noten-14", "noten-15"]) many[id] = { fach: 2, faellig: "2026-10-01", zuletzt: "2026-09-28" };
  const m = todayCard(st(many), PACKS, T);
  assert.equal(m.line, `10 Aufgaben aus Noten lesen${NB}3, Noten lesen${NB}5 und Noten lesen${NB}8`);
  assert.ok(!/7|sieben|überfällig|versäumt/i.test(Object.values(m).join(" ")));
});

test("todayCard: nichts fällig, Kasten nicht leer – „Nächste Wiederholung: morgen / in 3 Tagen“", () => {
  let c = todayCard(st({ "noten-5": { fach: 1, faellig: "2026-11-26", zuletzt: T } }), PACKS, T);
  assert.equal(c.title, "Bereit für eine Runde?");
  assert.equal(c.review, null);
  assert.equal(c.small, "Nächste Wiederholung: morgen");
  assert.equal(c.line, streakText(fresh()));
  c = todayCard(st({ "noten-5": { fach: 2, faellig: "2026-11-28", zuletzt: T }, "noten-10": { fach: 5, faellig: "2026-12-20", zuletzt: T } }), PACKS, T);
  assert.equal(c.small, "Nächste Wiederholung: in 3 Tagen");
  // Serie
  // Serie: bis gestern geübt → mit dem Zusatz; heute schon geübt → nur die Zahl; Serie gerissen → allgemeiner Satz
  const box = { "noten-5": { fach: 1, faellig: "2026-11-26", zuletzt: T } };
  c = todayCard(st(box, { dayStreak: 4, lastDay: "2026-11-24" }), PACKS, T);
  assert.equal(c.line, "4 Tage in Folge geübt. Eine Runde heute hält die Serie am Leben.");
  c = todayCard(st(box, { dayStreak: 4, lastDay: T }), PACKS, T);
  assert.equal(c.line, "4 Tage in Folge geübt.");
  c = todayCard(st(box, { dayStreak: 4, lastDay: "2026-11-20" }), PACKS, T);
  assert.equal(c.line, streakText(fresh()));
});

test("todayCard: Kasten leer – wie bisher, dazu der Satz zum Kasten", () => {
  const c = todayCard(fresh(), PACKS, T);
  assert.equal(c.title, "Bereit für eine Runde?");
  assert.equal(c.review, null);
  assert.equal(c.cont, `Starten: Noten lesen, Stufe${NB}1`);
  assert.equal(c.small, BOX_EMPTY_TEXT);
  assert.equal(BOX_EMPTY_TEXT, "Was du ohne Hilfen mit mindestens 8 von 10 schaffst, kommt am nächsten Tag zum Wiederholen wieder.");
  // Einträge zu Stufen mit Hilfen zählen nicht als fällig
  assert.equal(todayCard(st({ "intervall-3": { fach: 1, faellig: "2026-11-20", zuletzt: null } }), PACKS, T).review, null);
});

test("Stufenkarte: „↻ wieder dran“ nur an fälligen Stufen, das Zeichen wird nicht vorgelesen", () => {
  const s = st({ "noten-5": { fach: 1, faellig: T, zuletzt: null } }, { levels: { "noten-5": { played: 1, best: 9, stars: 3 } } });
  const set = new Set(due(s, PACKS, T));
  assert.ok(levelHtml(s, pack("noten"), lv("noten-5"), set).includes(againHtml()));
  assert.ok(!levelHtml(s, pack("noten"), lv("noten-2"), set).includes("wieder dran"));
  assert.ok(!levelHtml(s, pack("noten"), lv("noten-5")).includes("wieder dran"));
  assert.equal(againHtml(), `<span class="again"><span aria-hidden="true">↻</span>${NB}wieder dran</span>`);
});

test("Ablauf: normale Runde nimmt auf, morgen „Wiederholen“, nach der Wiederholung „in 3 Tagen“", () => {
  const s = fresh();
  s.current = "noten-5";
  // Runde mit 8 von 10 in einer Stufe ohne Hilfen
  recordRound(s, "noten-5", 8, new Date("2026-11-25T10:00:00"));
  const v = afterRound(s, lv("noten-5"), 8, T);
  assert.equal(v.neu, true);
  assert.equal(todayCard(s, PACKS, T).small, "Nächste Wiederholung: morgen");
  const morgen = "2026-11-26";
  const c = todayCard(s, PACKS, morgen);
  assert.equal(c.title, "Wiederholen");
  assert.equal(c.line, `10 Aufgaben aus Noten lesen${NB}5`);
  const plan = reviewPlan(s, PACKS, morgen);
  applyReview(s, plan.map((e) => ({ ...e, ok: e.n })), morgen);
  assert.equal(todayCard(s, PACKS, morgen).small, "Nächste Wiederholung: in 3 Tagen");
});

/* ---------- Abschnitte mit Jahrgang (Welle 11, Schritt 12) ---------- */

const mitKlasse = (jahrgang, zweig = null, extra = {}) => Object.assign(fresh(), { klasse: { jahrgang, zweig, dran: dranFor(jahrgang, zweig) } }, extra);
const allIds = PACKS.flatMap((p) => p.levels.map((l) => l.id));

test("homeSections: ohne Jahrgang null (Startseite wie nach Schritt 8)", () => {
  assert.equal(homeSections(fresh(), PACKS), null);
  assert.equal(continueId(Object.assign(fresh(), { current: "tonleitern-6" }), PACKS), "tonleitern-6");
});

test("homeSections: Jahrgang 5 ohne Fortschritt – alles aus „dran“ in „Jetzt dran“, der Rest „Darüber hinaus“", () => {
  const h = homeSections(mitKlasse(5), PACKS);
  assert.equal(h.hint, "Jahrgang 5 · über den Link deiner Lehrkraft");
  assert.equal(h.jetzt.title, "Jetzt dran");
  assert.equal(h.jetzt.empty, "");
  // Welle 14: Hören 1 bis 4 in Jahrgang 5 (PLAN Welle 14, Abschnitt 9), 5 bis 10 darüber hinaus
  assert.equal(h.jetzt.ids.length, 15 + 10 + 2 + 9 + 4);
  assert.deepEqual(h.gewesen.groups, []);
  assert.equal(h.hinaus.title, "Darüber hinaus");
  // geändert (Welle Kadenz, AP 6): Kadenz 1–8 in Jahrgang 5 „Darüber hinaus“ (dran 0, PLAN Welle Kadenz, Abschnitt 7)
  // geändert (Welle Hören 2, AP 5a): Hören 2, Stufen 1–8 in Jahrgang 5 „Darüber hinaus“ (dran 0, PLAN Welle „Hören 2“,
  // Abschnitt 7)
  assert.deepEqual(h.hinaus.groups.map((g) => [g.pack.id, g.ids.length]), [["intervalle", 8], ["tonleitern", 4], ["dreiklang", 16], ["kadenz", 8], ["hoeren", 6], ["klang", 8]]);
  // jede Stufe genau einmal
  const shown = [...h.jetzt.ids, ...h.gewesen.groups.flatMap((g) => g.ids), ...h.hinaus.groups.flatMap((g) => g.ids)];
  assert.deepEqual([...shown].sort(), [...allIds].sort());
  // „Weiter üben“ nimmt die erste Stufe aus „Jetzt dran“
  assert.equal(continueId(mitKlasse(5, null, { current: "dreiklang-8" }), PACKS), "noten-1");
  assert.equal(continueText(mitKlasse(5, null, { current: "dreiklang-8" }), PACKS), `Starten: Noten lesen, Stufe${NB}1`);
});

// geändert (Welle Kadenz, AP 6): Titel und „Jetzt dran“ mit Kadenz 1 bis 8 (Jahrgang 7, PLAN Welle Kadenz, Abschnitt 7)
const KADENZ_1_8 = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `kadenz-${n}`);
// geändert (Welle Hören 2, AP 5a): Titel und „Jetzt dran“ mit Hören 2, Stufen 5 bis 8; „Schon dran gewesen“ mit dem
// Paket klang (Stufen 1–4, in Jahrgang 6 dran); PLAN Welle „Hören 2“, Abschnitt 7
const KLANG_5_8 = [5, 6, 7, 8].map((n) => `klang-${n}`);
test("homeSections: Jahrgang 7 – „Jetzt dran“ = Dreiklänge 9 bis 14 (Welle 13), Kadenz 1 bis 8 (Welle Kadenz) und Hören 2, Stufen 5 bis 8 (Welle Hören 2), Früheres in „Schon dran gewesen“ je Paket", () => {
  const h = homeSections(mitKlasse(7), PACKS);
  assert.deepEqual(h.jetzt.ids, [...[9, 10, 11, 12, 13, 14].map((n) => `dreiklang-${n}`), ...KADENZ_1_8, ...KLANG_5_8]);
  // Hören ist ab Jahrgang 6 ganz dran, in Jahrgang 7 also „Schon dran gewesen“ (Welle 14)
  assert.deepEqual(h.gewesen.groups.map((g) => g.pack.id), ["noten", "notenwerte", "schritte", "intervalle", "tonleitern", "dreiklang", "hoeren", "klang"]); // geändert (Welle 16): mit schritte
  assert.deepEqual(h.gewesen.groups.find((g) => g.pack.id === "klang").ids, ["klang-1", "klang-2", "klang-3", "klang-4"]);
  assert.deepEqual(h.hinaus.groups.map((g) => [g.pack.id, g.ids]), [["intervalle", ["intervall-5", "intervall-6", "intervall-7", "intervall-8", "intervall-9", "intervall-10"]], ["dreiklang", ["dreiklang-15", "dreiklang-16"]]]);
  assert.equal(continueText(mitKlasse(7), PACKS), `Starten: Dreiklänge, Stufe${NB}9`);
  // geschafft (beste Runde ≥ 8) rückt nach „Schon dran gewesen“; „Weiter üben“ nimmt die nächste
  const s = mitKlasse(7, null, { levels: { "dreiklang-9": { played: 2, best: 9, stars: 3 } } });
  // geändert (Welle Kadenz, AP 6): dazu Kadenz 1 bis 8
  // geändert (Welle Hören 2, AP 5a): dazu Hören 2, Stufen 5 bis 8
  assert.deepEqual(homeSections(s, PACKS).jetzt.ids, [...[10, 11, 12, 13, 14].map((n) => `dreiklang-${n}`), ...KADENZ_1_8, ...KLANG_5_8]);
  assert.equal(continueId(s, PACKS), "dreiklang-10");
  // MuG: nichts darüber hinaus
  assert.deepEqual(homeSections(mitKlasse(7, "mug"), PACKS).hinaus.groups, []);
  assert.equal(homeSections(mitKlasse(7, "mug"), PACKS).hint, "Jahrgang 7, Musisches Gymnasium · über den Link deiner Lehrkraft");
});

test("homeSections: Jahrgang 9 – „Jetzt dran“ leer mit Satz; alles Neue geschafft – anderer Satz", () => {
  const h = homeSections(mitKlasse(9, null, { current: "tonleitern-6" }), PACKS);
  assert.deepEqual(h.jetzt.ids, []);
  assert.equal(h.jetzt.empty, "In Jahrgang 9 kommt nichts Neues dazu. Alles hier ist zum Wiederholen da.");
  assert.equal(h.jetzt.empty, nothingNewText({ jahrgang: 9 }));
  // ohne „Jetzt dran“ bleibt „Weiter üben“ bei der aktuellen Stufe
  assert.equal(continueId(mitKlasse(9, null, { current: "tonleitern-6" }), PACKS), "tonleitern-6");
  // geändert (Welle Kadenz, AP 6): „alles Neue geschafft“ in Jahrgang 7 heißt jetzt auch Kadenz 1 bis 8 (neu dort)
  // geändert (Welle Hören 2, AP 5a): und Hören 2, Stufen 5 bis 8 (neu in Jahrgang 7); ohne sie bleibt „Jetzt dran“ voll
  const geschafftBis = (extra) => mitKlasse(7, null, { levels: Object.fromEntries([...[9, 10, 11, 12, 13, 14].map((n) => [`dreiklang-${n}`, { best: n % 2 ? 8 : 10 }]),
    ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => [`kadenz-${n}`, { best: n % 2 ? 8 : 10 }]), ...extra]) });
  assert.deepEqual(homeSections(geschafftBis([]), PACKS).jetzt.ids, KLANG_5_8);
  const done = geschafftBis([5, 6, 7, 8].map((n) => [`klang-${n}`, { best: n % 2 ? 8 : 10 }]));
  assert.equal(homeSections(done, PACKS).jetzt.empty, allDoneText({ jahrgang: 7 }));
  assert.equal(allDoneText({ jahrgang: 7 }), "Was in Jahrgang 7 neu ist, hast du mit mindestens 8 von 10 geschafft. Alles hier ist zum Wiederholen da.");
  assert.deepEqual(Object.values(SECTION_TITLES), ["Jetzt dran", "Schon dran gewesen", "Darüber hinaus"]);
  assert.equal(klasseHint({ jahrgang: 6, zweig: null, dran: dranFor(6) }), "Jahrgang 6 · über den Link deiner Lehrkraft");
});

// Korrektur nach der Prüfung Welle 11 (J-B5/L-B2): „Jetzt dran“ je Paket mit kleiner Überschrift wie „Schon dran
// gewesen“; der Paketname steht nicht mehr in der Unterzeile
test("„Jetzt dran“ je Paket gruppiert, ohne Paketnamen in der Unterzeile", () => {
  const h = homeSections(mitKlasse(5), PACKS);
  // geändert (Welle 16): Tonleitern 1–9 sind jetzt Tonschritte 1–3 und Tonleitern 1–6
  assert.deepEqual(h.jetzt.groups.map((g) => [g.pack.id, g.ids.length]), [["noten", 15], ["notenwerte", 10], ["schritte", 3], ["intervalle", 2], ["tonleitern", 6], ["hoeren", 4]]);
  assert.deepEqual(h.jetzt.groups.flatMap((g) => g.ids), h.jetzt.ids);
  // geändert (Welle Kadenz, AP 6): in Jahrgang 7 eine zweite Gruppe „Kadenz“ mit allen acht Stufen
  // geändert (Welle Hören 2, AP 5a): dazu eine dritte Gruppe „Hören 2“ mit den Stufen 5 bis 8
  assert.deepEqual(homeSections(mitKlasse(7), PACKS).jetzt.groups.map((g) => [g.pack.id, g.ids]), [["dreiklang", [9, 10, 11, 12, 13, 14].map((n) => `dreiklang-${n}`)], ["kadenz", KADENZ_1_8], ["klang", KLANG_5_8]]);
  assert.deepEqual(homeSections(mitKlasse(9), PACKS).jetzt.groups, []);
  assert.ok(!/<span class="small muted">Dreiklänge · /.test(levelHtml(fresh(), pack("dreiklang"), lv("dreiklang-9"))));
  // die Ansicht rendert „Jetzt dran“ mit packsHtml und h3 (wie „Schon dran gewesen“)
  const src = readFileSync(new URL("../../src/views/home.js", import.meta.url), "utf8");
  assert.ok(src.includes('packsHtml(s, h.jetzt.groups, dueSet, unsure, "h3", cur)'));
  assert.ok(!/withPack/.test(src));
});

test("Stufenkarte: hervorgehoben ist die Stufe von „Weiter üben“ (mit Jahrgang continueId), sonst die aktuelle", () => {
  const s = mitKlasse(7, null, { current: "noten-1" });
  const cur = continueId(s, PACKS);
  assert.equal(cur, "dreiklang-9");
  assert.match(levelHtml(s, pack("dreiklang"), lv("dreiklang-9"), new Set(), cur), /class="level\s+current"/);
  assert.ok(!/current/.test(levelHtml(s, pack("noten"), lv("noten-1"), new Set(), cur)));
  // ohne Angabe wie bisher: die aktuelle Stufe
  assert.match(levelHtml(s, pack("noten"), lv("noten-1")), /class="level\s+current"/);
});

test("Statistik: Hinweis auf den Jahrgang bzw. nichts", () => {
  assert.equal(klasseNote(null), "");
  assert.equal(klasseNote({ jahrgang: 6, zweig: null, dran: dranFor(6) }), "Jahrgang 6 (über den Link deiner Lehrkraft)");
});

// Korrektur nach der Prüfung Welle 11 (J-C3): „Vorzeichen ♯ und ♭“ – das ♭ steht nicht allein in der Zeile. Seit
// Welle 12 trägt kein Titel mehr ♯ oder ♭ („Vorzeichen im Violinschlüssel“); die Regel bleibt, geprüft an einer
// Stufe mit dem alten Titel
test("Stufenkarte: Titel mit geschütztem Leerzeichen vor ♯ und ♭", () => {
  const html = levelHtml(fresh(), pack("noten"), { ...lv("noten-12"), title: "Vorzeichen ♯ und ♭" });
  assert.ok(html.includes(`<span class="level-title">Vorzeichen${NB}♯ und${NB}♭</span>`), html);
  const src = readFileSync(new URL("../../src/views/home.js", import.meta.url), "utf8");
  assert.ok(src.includes('$("#homeSmall").textContent = keepTogether(c.small);'));
});

// Welle 13, Schritt 0: Untertitel der Stufe als Text oder als Funktion (ctx) => Text, ctx mit dem Spielstand
test("Stufenkarte: Untertitel als Text und als Funktion mit dem Spielstand", () => {
  const base = lv("noten-1");
  const s = fresh();
  assert.ok(levelHtml(s, pack("noten"), { ...base, subtitle: "Violinschlüssel · 9 Noten" }).includes('<span class="small muted">Violinschlüssel · 9' + NB + "Noten"));
  let seen = null;
  const html = levelHtml(s, pack("noten"), { ...base, subtitle: (ctx) => { seen = ctx; return `bis 4 Vorzeichen · ${ctx.state === s ? 28 : 0} Aufgaben`; } });
  assert.equal(seen.state, s); assert.equal(seen.notes, s.notes);
  assert.ok(html.includes('<span class="small muted">bis 4' + NB + "Vorzeichen · 28" + NB + "Aufgaben"), html);
  // ohne Untertitel bzw. Funktion ohne Text: leer, wie bisher
  assert.ok(levelHtml(s, pack("noten"), { ...base, subtitle: undefined }).includes('<span class="small muted"></span>'));
  assert.ok(levelHtml(s, pack("noten"), { ...base, subtitle: () => "" }).includes('<span class="small muted"></span>'));
});

/* ---------- Welle 14, AP 2: Zeile „Hörstufen warten …“ auf der Karte „Heute“ (PLAN Welle 14, Abschnitt 8) ---------- */
import { HEAR_WAIT_TEXT } from "../../src/views/home.js";
import { mitHoeren } from "../hoeren-stummel.js";

test("todayCard: Ton aus und nur Hörstufen fällig – Zeile „Hörstufen warten, bis du den Ton einschaltest.“, kein Knopf", () => {
  assert.equal(HEAR_WAIT_TEXT, "Hörstufen warten, bis du den Ton einschaltest.");
  const P = mitHoeren(PACKS);
  const f = (ids, day = T) => Object.fromEntries(ids.map((id) => [id, { fach: 1, faellig: day, zuletzt: null }]));
  // nur Hörstufen fällig, Ton aus
  const c = todayCard(st(f(["hoeren-2", "hoeren-6"]), { muted: true }), P, T);
  assert.equal(c.small, HEAR_WAIT_TEXT);
  assert.equal(c.review, null);
  assert.equal(c.title, "Bereit für eine Runde?");
  // mit Ton: die Runde nimmt sie
  const laut = todayCard(st(f(["hoeren-2", "hoeren-6"])), P, T);
  assert.equal(laut.review, REVIEW_START);
  assert.equal(laut.small, "");
  // Ton aus, auch andere Stufen fällig: Runde mit den anderen, keine Zeile
  const gemischt = todayCard(st(f(["hoeren-2", "noten-5"]), { muted: true }), P, T);
  assert.equal(gemischt.review, REVIEW_START);
  assert.equal(gemischt.line, `10 Aufgaben aus Noten lesen 5`);
  // Entscheidung Sandra 07.12.2026 (M1 C 2): die Zeile steht auch, wenn andere Stufen mit fällig sind
  assert.equal(gemischt.small, HEAR_WAIT_TEXT);
  // Ton aus, nichts fällig (Hörstufe erst morgen): wie bisher „Nächste Wiederholung: morgen“
  const morgen = todayCard(st(f(["hoeren-2"], "2026-11-26"), { muted: true }), P, T);
  assert.equal(morgen.small, "Nächste Wiederholung: morgen");
  // Ton aus, Kasten leer: wie bisher
  assert.equal(todayCard(st({}, { muted: true }), P, T).small, BOX_EMPTY_TEXT);
  // die Zeile steht in keinem anderen Fall: über alle Teilmengen der Hörstufen im Kasten × anderes fällig × Ton
  const hoer = ["hoeren-2", "hoeren-4", "hoeren-6", "hoeren-8", "hoeren-10"];
  for (let m = 0; m < 32; m++) for (const andere of [[], ["noten-5"]]) for (const muted of [true, false]) {
    const ids = [...hoer.filter((_, i) => m & (1 << i)), ...andere];
    const card = todayCard(st(f(ids), { muted }), P, T);
    const nurHoer = muted && andere.length === 0 && ids.length > 0;
    // seit der Entscheidung Sandra 07.12.2026 (M1 C 2): die Zeile, sobald bei Ton aus eine Hörstufe fällig ist
    const soll = muted && ids.some((id) => id.startsWith("hoeren-"));
    assert.equal(card.small === HEAR_WAIT_TEXT, soll, `${ids} ${muted}`);
    assert.equal(card.review === null, nurHoer || ids.length === 0, `${ids} ${muted}`);
  }
});

/* ---------- Prüfung M1: ohne Web Audio ---------- */

test("todayCard ohne Web Audio (sound: false): Runde ohne die Hörstufen; nur Hörstufen fällig → kein Knopf in eine Sackgasse", () => {
  const P = mitHoeren(PACKS);
  const f = (ids, day = T) => Object.fromEntries(ids.map((id) => [id, { fach: 1, faellig: day, zuletzt: null }]));
  const gemischt = todayCard(st(f(["hoeren-2", "noten-5"])), P, T, { sound: false });
  assert.equal(gemischt.review, REVIEW_START);
  assert.equal(gemischt.line, todayCard(st(f(["hoeren-2", "noten-5"]), { muted: true }), P, T).line);
  assert.ok(!gemischt.line.includes("Hören"));
  const nur = todayCard(st(f(["hoeren-2", "hoeren-6"])), P, T, { sound: false });
  assert.equal(nur.review, null);
  // mit Web Audio wie bisher
  assert.equal(todayCard(st(f(["hoeren-2", "hoeren-6"])), P, T, { sound: true }).review, REVIEW_START);
  // Quelltext: Startseite und Runde „Wiederholen“ geben an, ob es Web Audio gibt
  const home = readFileSync(new URL("../../src/views/home.js", import.meta.url), "utf8");
  assert.match(home, /todayCard\(s, ctx\.packs, heute, \{ sound: available\(\) \}\)/);
  const practice = readFileSync(new URL("../../src/views/practice.js", import.meta.url), "utf8");
  assert.equal((practice.match(/reviewPlan\(ctx\.state, ctx\.packs, today\(\), \{ sound: audio\.available\(\) \}\)/g) || []).length, 2);
  assert.ok(!/reviewPlan\(ctx\.state, ctx\.packs, today\(\)\)/.test(practice));
});

/* ---------- Entscheidungen Sandra 07.12.2026 (M1 C 1 und C 2), Welle 14, AP 3 ---------- */
import { HEAR_NONE_TEXT } from "../../src/views/home.js";

test("todayCard ohne Web Audio bzw. Ton aus: Zeile zu den Hörstufen auch neben anderen fälligen Stufen (Entscheidungen Sandra 07.12.2026)", () => {
  assert.equal(HEAR_NONE_TEXT, "Auf diesem Gerät kann die App keinen Ton spielen. Hörstufen werden ausgelassen.");
  const P = mitHoeren(PACKS);
  const f = (ids, day = T) => Object.fromEntries(ids.map((id) => [id, { fach: 1, faellig: day, zuletzt: null }]));
  // C 1: nur Hörstufen fällig, kein Web Audio – statt „Nächste Wiederholung: heute“
  const nur = todayCard(st(f(["hoeren-2", "hoeren-6"])), P, T, { sound: false });
  assert.equal(nur.small, HEAR_NONE_TEXT);
  assert.equal(nur.review, null);
  // auch bei zusätzlich Ton aus: der Satz ohne Web Audio (Einschalten hülfe nicht)
  assert.equal(todayCard(st(f(["hoeren-2"]), { muted: true }), P, T, { sound: false }).small, HEAR_NONE_TEXT);
  // C 2: gemischt – Runde wie bisher plus die Zeile
  const gem = todayCard(st(f(["hoeren-2", "noten-5"])), P, T, { sound: false });
  assert.equal(gem.review, REVIEW_START);
  assert.equal(gem.line, "10 Aufgaben aus Noten lesen 5");
  assert.equal(gem.small, HEAR_NONE_TEXT);
  // Hörstufe erst morgen fällig: keine Zeile, wie bisher
  assert.equal(todayCard(st(f(["hoeren-2"], "2026-11-26")), P, T, { sound: false }).small, "Nächste Wiederholung: morgen");
  assert.equal(todayCard(st(f(["noten-5"])), P, T, { sound: false }).small, "");
  // über alle Teilmengen der Hörstufen × anderes fällig × Ton × Web Audio
  const hoer = ["hoeren-2", "hoeren-4", "hoeren-6", "hoeren-8", "hoeren-10"];
  for (let m = 0; m < 32; m++) for (const andere of [[], ["noten-5"]]) for (const muted of [true, false]) for (const sound of [true, false]) {
    const ids = [...hoer.filter((_, i) => m & (1 << i)), ...andere];
    const card = todayCard(st(f(ids), { muted }), P, T, { sound });
    const h = ids.length > andere.length, skip = muted || !sound;
    const want = h && !sound ? HEAR_NONE_TEXT : h && muted ? HEAR_WAIT_TEXT : null;
    if (want) assert.equal(card.small, want, `${ids} ${muted} ${sound}`);
    else assert.ok(card.small !== HEAR_NONE_TEXT && card.small !== HEAR_WAIT_TEXT, `${ids} ${muted} ${sound}`);
    // Knopf „Wiederholung starten“ genau dann, wenn die Runde etwas nehmen kann
    assert.equal(card.review === null, ids.length === 0 || (andere.length === 0 && skip), `${ids} ${muted} ${sound}`);
  }
});

/* ---------- Welle 15 B: aufklappbare Pakete und „← Start“ (Entscheidung Sandra 08.12.2026) ---------- */
import { packSummary, packOpen, packAgainHtml, packsHtml, hinausOpen } from "../../src/views/home.js";
import { OWN_KEY_SEL } from "../../src/engine.js";

test("Paket zugeklappt: „n von m geschafft“ zählt nur die Stufen des Abschnitts, ab 8 von 10", () => {
  const ids = ["dreiklang-1", "dreiklang-2", "dreiklang-3"];
  assert.equal(packSummary(fresh(), ids), "0 von 3 geschafft");
  const s = Object.assign(fresh(), { levels: { "dreiklang-1": { best: 8, played: 1 }, "dreiklang-2": { best: 7, played: 1 }, "dreiklang-9": { best: 10, played: 1 } } });
  assert.equal(packSummary(s, ids), "1 von 3 geschafft");
  const all = Object.assign(fresh(), { levels: Object.fromEntries(ids.map((id) => [id, { best: 10, played: 1 }])) });
  assert.equal(packSummary(all, ids), "3 von 3 geschafft");
});

test("Paket zugeklappt: „↻ wieder dran“ nur, wenn eine Stufe des Abschnitts fällig ist", () => {
  const ids = ["intervall-2", "intervall-4"];
  assert.ok(packSummary(fresh(), ids, new Set(["intervall-4"])).endsWith(` · ${packAgainHtml()}`));
  assert.ok(!packSummary(fresh(), ids, new Set(["tonleitern-5"])).includes("wieder dran"));
  assert.ok(!packSummary(fresh(), ids).includes("wieder dran"));
});

test("Offen ist nur das Paket mit der Stufe von „Weiter üben“", () => {
  const s = Object.assign(fresh(), { current: "tonleitern-6" });
  const cur = continueId(s, PACKS);
  const open = PACKS.filter((p) => packOpen(p.levels.map((l) => l.id), cur)).map((p) => p.id);
  assert.deepEqual(open, ["tonleitern"]);
  // mit Jahrgang je Abschnitt: dasselbe Paket ist nur dort offen, wo die Stufe steht
  assert.equal(packOpen(["noten-1", "noten-2"], "noten-3"), false);
  assert.equal(packOpen(["noten-3", "noten-4"], "noten-3"), true);
});

test("Startseite: jedes Paket ein <details>, genau das Paket der aktuellen Stufe offen, Kopf mit Fortschritt", () => {
  const st = Object.assign(fresh(), { current: "tonleitern-3", levels: { "tonleitern-1": { best: 9, played: 1 }, "tonleitern-2": { best: 8, played: 1 }, "tonleitern-3": { best: 5, played: 1 } } });
  const groups = PACKS.map((pack) => ({ pack, ids: pack.levels.map((l) => l.id) }));
  const html = packsHtml(st, groups, new Set(["tonleitern-2"]), 0, "h2", continueId(st, PACKS));
  assert.equal((html.match(/<details class="pack"/g) || []).length, PACKS.length);
  const open = [...html.matchAll(/<details class="pack" data-pack="([^"]+)" open>/g)].map((m) => m[1]);
  assert.deepEqual(open, ["tonleitern"]);
  const ton = html.slice(html.indexOf('data-pack="tonleitern"'));
  const sum = ton.slice(ton.indexOf("<summary>"), ton.indexOf("</summary>"));
  assert.ok(sum.includes(`<h2>${pack("tonleitern").title}</h2>`));
  assert.ok(sum.includes(`2 von ${pack("tonleitern").levels.length} geschafft · ${packAgainHtml()}`));
  // die Stufen stehen im aufgeklappten Teil (div.levels), nicht im Kopf
  assert.ok(!sum.includes('class="level'));
  const inner = ton.indexOf('<div class="levels">');
  assert.ok(inner > ton.indexOf("</summary>") && inner < ton.indexOf('data-id="tonleitern-1"'));
});

test("Ohne Fortschritt ist „Noten lesen“ offen; eine unbekannte aktuelle Stufe öffnet wie findLevel das erste Paket", () => {
  const groups = PACKS.map((pack) => ({ pack, ids: pack.levels.map((l) => l.id) }));
  for (const st of [fresh(), Object.assign(fresh(), { current: "akkorde-9" })]) {
    const html = packsHtml(st, groups, new Set(), 0, "h2", continueId(st, PACKS));
    assert.deepEqual([...html.matchAll(/data-pack="([^"]+)" open>/g)].map((m) => m[1]), ["noten"]);
  }
});

test("„Darüber hinaus“ geht nur auf, wenn die Stufe von „Weiter üben“ dort steht", () => {
  const s9 = Object.assign(fresh(), { klasse: { jahrgang: 9, zweig: null, dran: dranFor(9) } });
  const h = homeSections(s9, PACKS);
  const inHinaus = h.hinaus.groups.flatMap((g) => g.ids);
  assert.ok(inHinaus.length > 0);
  assert.equal(hinausOpen(h, inHinaus[0]), true);
  assert.equal(hinausOpen(h, "noten-1"), false);
  assert.equal(hinausOpen(null, inHinaus[0]), false);
});

test("Wartet die Runde auf „Nächste Aufgabe“, behalten „← Start“, Reiter und Ton-Knopf Enter/Leertaste (Prüfung 15 B, B1)", () => {
  for (const sel of ["[data-back]", ".tab", "#muteBtn", "summary", "[data-act]", "[data-demo-btn]"]) assert.ok(OWN_KEY_SEL.split(", ").includes(sel), sel);
  const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
  assert.match(html, /id="backBtn" data-back/);
  assert.match(html, /class="tab[ "]/);
  assert.match(html, /id="muteBtn"/);
});

test("„← Start“ steht in der Kopfleiste, sichtbar nur in Üben und Lernen (statt des Logos), führt zur Startseite", () => {
  const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
  const top = html.slice(html.indexOf('<header class="top">'), html.indexOf("</header>"));
  assert.ok(top.includes('<button class="btn ghost small back-btn" id="backBtn" data-back hidden>← Start</button>'));
  assert.equal((html.match(/data-back/g) || []).length, 1);
  const app = readFileSync(new URL("../../src/app.js", import.meta.url), "utf8");
  assert.match(app, /const BACK_VIEWS = \["practice", "learn"\];/);
  assert.match(app, /\$\("#backBtn"\)\.hidden = !back; \$\("\.logo"\)\.hidden = back;/);
  assert.match(app, /querySelectorAll\("\[data-back\]"\)\.forEach\(\(b\) => b\.addEventListener\("click", \(\) => \{ show\("home"\); \$\("#homeContinue"\)\.focus\(\); \}\)\)/);
});

test("Marke im Paketkopf hat eine eigene Klasse (die Zählung „.again“ bleibt je Stufe)", () => {
  assert.ok(packAgainHtml().startsWith('<span class="pack-again">'));
  assert.ok(!packAgainHtml().includes('class="again"'));
  assert.ok(packAgainHtml().includes("wieder dran"));
});

/* ---------- Welle 15 C, AP 4: „Nach Stoff wiederholen“ und „Dieses Paket wiederholen“ ---------- */
import { packStoffIds, stoffPackBtnHtml, stoffPackIds, STOFF_PACK_TEXT, init as homeInit } from "../../src/views/home.js";
import { inBox } from "../../src/repeat.js";
import { isUnlocked } from "../../src/store.js";

const allGroups = () => PACKS.map((pack) => ({ pack, ids: pack.levels.map((l) => l.id) }));
// Knöpfe „Dieses Paket wiederholen“ in einem HTML-Stück: [{ pack, ids }] in der Reihenfolge der Seite
const stoffBtns = (html) => [...html.matchAll(/<button class="btn ghost small st-pack-btn" data-stoff-pack="([^"]+)" data-stoff-ids="([^"]*)">([^<]*)<\/button>/g)]
  .map((m) => ({ pack: m[1], ids: m[2].split(" "), text: m[3] }));
// Abschnitt eines Pakets (vom <details> bis </details>)
const packPart = (html, id, from = 0) => { const a = html.indexOf(`data-pack="${id}"`, from); return html.slice(a, html.indexOf("</details>", a)); };

test("Stoff im Paket: packStoffIds nimmt nur offene Stufen ohne Hilfen aus ids, in der Reihenfolge des Pakets", () => {
  // ohne Fortschritt ist in jedem Paket nur Stufe 1 offen, und die hat Hilfen → nirgends Stoff
  for (const p of PACKS) assert.deepEqual(packStoffIds(fresh(), p, p.levels.map((l) => l.id)), [], p.id);
  const s = Object.assign(fresh(), { levels: { "noten-3": { played: 1, best: 5, stars: 0 }, "noten-4": { played: 1, best: 9, stars: 2 } } });
  const ids = pack("noten").levels.map((l) => l.id);
  // noten-3 gespielt (offen, ohne Hilfen), noten-4 hat Hilfen, noten-5 offen über 9/10 in Stufe 4, noten-8 zu
  assert.ok(inBox(lv("noten-3")) && !inBox(lv("noten-4")) && inBox(lv("noten-5")) && !isUnlocked(s, pack("noten"), "noten-8"));
  assert.deepEqual(packStoffIds(s, pack("noten"), ids), ["noten-3", "noten-5"]);
  // ids in fremder Reihenfolge: Ergebnis in der Reihenfolge des Pakets; nur Stufen aus ids
  assert.deepEqual(packStoffIds(s, pack("noten"), ["noten-5", "noten-3"]), ["noten-3", "noten-5"]);
  assert.deepEqual(packStoffIds(s, pack("noten"), ["noten-5"]), ["noten-5"]);
  assert.deepEqual(packStoffIds(s, pack("noten"), []), []);
  // „Alle Stufen öffnen (Demo)“: alle Stufen ohne Hilfen
  const demo = Object.assign(fresh(), { unlockAll: true });
  for (const p of PACKS) assert.deepEqual(packStoffIds(demo, p, p.levels.map((l) => l.id)), p.levels.filter(inBox).map((l) => l.id), p.id);
});

test("„Dieses Paket wiederholen“ fehlt in Paketen nur mit gesperrten Stufen oder Stufen mit Hilfen", () => {
  assert.equal(STOFF_PACK_TEXT, "Dieses Paket wiederholen");
  const html = packsHtml(fresh(), allGroups(), new Set(), 0, "h2");
  assert.equal(stoffBtns(html).length, 0);
  assert.ok(!html.includes("data-stoff-pack") && !html.includes(STOFF_PACK_TEXT));
  // offen, aber mit Hilfen (noten-1, noten-2 über offen-Merker): kein Knopf; eine gesperrte Stufe ohne Hilfen: kein Knopf
  const s = Object.assign(fresh(), { levels: { "noten-2": { played: 0, offen: true } } });
  assert.equal(stoffPackBtnHtml(s, pack("noten"), ["noten-1", "noten-2", "noten-3"]), "");
  assert.equal(stoffPackBtnHtml(fresh(), pack("noten"), ["noten-3"]), "");
});

// geändert nach Sandras Entscheidung (08.12.2026, nach der Prüfung): Knopf als erste Zeile über den Stufen statt darunter
test("„Dieses Paket wiederholen“: genau ein Knopf je Paket mit Stoff, erste Zeile im aufgeklappten Teil über den Stufen, mit den IDs", () => {
  const s = Object.assign(fresh(), { current: "intervall-1", levels: { "noten-3": { played: 1, best: 5, stars: 0 }, "noten-4": { played: 1, best: 9, stars: 2 }, "intervall-2": { played: 1, best: 3, stars: 0 } } });
  const html = packsHtml(s, allGroups(), new Set(), 0, "h2", continueId(s, PACKS));
  assert.deepEqual(stoffBtns(html), [
    { pack: "noten", ids: ["noten-3", "noten-5"], text: STOFF_PACK_TEXT },
    { pack: "intervalle", ids: ["intervall-2"], text: STOFF_PACK_TEXT },
  ]);
  for (const id of ["noten", "intervalle"]) {
    const part = packPart(html, id);
    const btn = part.indexOf("data-stoff-pack");
    const levels = part.indexOf('<div class="levels">');
    // nach dem Kopf, im div.levels, als erstes Element darin – vor der ersten Stufe
    assert.ok(btn > part.indexOf("</summary>") && btn > levels, id);
    assert.match(part.slice(levels + '<div class="levels">'.length), /^\s*<button class="btn ghost small st-pack-btn"/, id);
    const firstLevel = part.indexOf('class="level ');
    assert.ok(firstLevel > btn, id);
    assert.ok(!part.slice(0, part.indexOf("</summary>")).includes("data-stoff-pack"), id);
  }
  // Pakete ohne Stoff bekommen keinen
  for (const id of ["notenwerte", "tonleitern", "dreiklang", "hoeren"]) assert.ok(!packPart(html, id).includes("data-stoff-pack"), id);
});

test("„Dieses Paket wiederholen“ ist keine Stufenkarte: keine Klasse level/again, Zahl der .level[data-id] unverändert", () => {
  const demo = Object.assign(fresh(), { unlockAll: true });
  const html = packsHtml(demo, allGroups(), new Set(PACKS.flatMap((p) => p.levels.map((l) => l.id))), 0, "h2");
  const btns = stoffBtns(html);
  assert.equal(btns.length, PACKS.length);
  assert.equal(btns.flatMap((b) => b.ids).length, PACKS.flatMap((p) => p.levels.filter(inBox)).length);
  const total = PACKS.reduce((a, p) => a + p.levels.length, 0);
  assert.equal((html.match(/class="level /g) || []).length, total);
  assert.equal((html.match(/data-id="/g) || []).length, total);
  // fällige Stufen tragen .again (je Stufe einmal), der Knopf nicht
  assert.equal((html.match(/class="again"/g) || []).length, total);
  for (const b of html.match(/<button class="btn ghost small st-pack-btn"[^>]*>/g)) assert.ok(!/\blevel\b|\bagain\b|data-id=/.test(b), b);
});

test("Mit Jahrgang: Knopf je Abschnitt nur mit den Stufen dieser Gruppe (dasselbe Paket in zwei Abschnitten)", () => {
  // Jahrgang 6: „Tonleitern“ steht in „Jetzt dran“ (7–10) und in „Schon dran gewesen“ (1–6); geändert (Welle 16):
  // vorher 10–13 bzw. 1–9, die IDs unten entsprechend (alt 11, 13 → 8, 10; alt 3 → schritte-3, alt 5, 7, 9 → 2, 4, 6)
  const s = mitKlasse(6);
  const h = homeSections(s, PACKS);
  const jetzt = h.jetzt.groups.find((g) => g.pack.id === "tonleitern");
  const gewesen = h.gewesen.groups.find((g) => g.pack.id === "tonleitern");
  const a = stoffBtns(packsHtml(s, [jetzt], new Set(), 0, "h3"));
  const b = stoffBtns(packsHtml(s, [gewesen], new Set(), 0, "h3"));
  assert.deepEqual(a.map((x) => x.ids), [["tonleitern-8", "tonleitern-10"]]);
  assert.deepEqual(b.map((x) => x.ids), [["tonleitern-2", "tonleitern-4", "tonleitern-6"]]);
  const ts = h.gewesen.groups.find((g) => g.pack.id === "schritte");
  assert.deepEqual(stoffBtns(packsHtml(s, [ts], new Set(), 0, "h3")).map((x) => x.ids), [["schritte-3"]]);
  // jede Gruppe aller Abschnitte: Knopf genau dann, wenn packStoffIds nicht leer, IDs nur aus der Gruppe
  for (const k of ["jetzt", "gewesen", "hinaus"]) for (const g of h[k].groups) {
    const want = packStoffIds(s, g.pack, g.ids);
    const got = stoffBtns(packsHtml(s, [g], new Set(), 0, "h3"));
    assert.deepEqual(got.map((x) => x.ids), want.length ? [want] : [], `${k} ${g.pack.id}`);
    for (const id of want) assert.ok(g.ids.includes(id));
  }
  // „Darüber hinaus“ (Jahrgang 6, alles zu): keine Knöpfe; eine dort gespielte Stufe ohne Hilfen bringt einen
  assert.equal(stoffBtns(h.hinaus.groups.map((g) => packsHtml(s, [g], new Set(), 0, "h3")).join("")).length, 0);
  const s2 = mitKlasse(6, null, { levels: { "dreiklang-10": { played: 1, best: 4, stars: 0 } } });
  const h2 = homeSections(s2, PACKS);
  const dk = h2.hinaus.groups.find((g) => g.pack.id === "dreiklang");
  assert.ok(dk.ids.includes("dreiklang-10"));
  assert.deepEqual(stoffBtns(packsHtml(s2, [dk], new Set(), 0, "h3")).map((x) => x.ids), [["dreiklang-10"]]);
});

test("stoffPackIds liest die IDs vom Knopf; leer ohne Angabe", () => {
  assert.deepEqual(stoffPackIds({ dataset: { stoffPack: "noten", stoffIds: "noten-3 noten-5" } }), ["noten-3", "noten-5"]);
  assert.deepEqual(stoffPackIds({ dataset: { stoffPack: "noten" } }), []);
  assert.deepEqual(stoffPackIds({ dataset: { stoffIds: "" } }), []);
  assert.deepEqual(stoffPackIds(null), []);
});

// Ersatz-DOM für init: Elemente mit addEventListener; Klick über die gemerkten Handler
function withHomeDom(fn) {
  const had = "document" in globalThis, old = globalThis.document;
  const els = new Map();
  const el = () => ({ on: {}, addEventListener(t, f) { this.on[t] = f; } });
  globalThis.document = { querySelector: (q) => { if (!els.has(q)) els.set(q, el()); return els.get(q); } };
  try { return fn(els); } finally { if (had) globalThis.document = old; else delete globalThis.document; }
}
// Ziel eines Klicks in #levelList: closest wie im Browser über eine Liste von Treffern je Selektor
const target = (hits) => ({ closest: (sel) => hits[sel] || null });

test("Startseite: „Nach Stoff wiederholen“ öffnet die Auswahlkarte, „Dieses Paket wiederholen“ die Runde mit den IDs – ohne state.stoff/current zu ändern", () => {
  withHomeDom((els) => {
    const shown = [], saved = [];
    const state = Object.assign(fresh(), { current: "noten-1", stoff: ["dreiklang-2"] });
    homeInit({ state, packs: PACKS, show: (v, arg) => shown.push([v, arg]), save: () => saved.push(1) });
    els.get("#homeStoff").on.click();
    assert.deepEqual(shown, [["practice", { mode: "stoff-wahl" }]]);
    shown.length = 0;
    const btn = { dataset: { stoffPack: "noten", stoffIds: "noten-3 noten-5" } };
    // der Knopf liegt nicht in einer Stufenkarte; auch wenn beide träfen, geht der Knopf vor
    els.get("#levelList").on.click({ target: target({ "[data-stoff-pack]": btn, ".level[data-id]": { dataset: { id: "noten-8" }, disabled: false } }) });
    assert.deepEqual(shown, [["practice", { mode: "stoff", ids: ["noten-3", "noten-5"] }]]);
    assert.equal(state.current, "noten-1");
    assert.deepEqual(state.stoff, ["dreiklang-2"]);
    assert.equal(saved.length, 0);
    // Klick auf eine Stufe wie bisher
    shown.length = 0;
    els.get("#levelList").on.click({ target: target({ ".level[data-id]": { dataset: { id: "noten-3" }, disabled: false } }) });
    assert.deepEqual(shown, [["practice", undefined]]);
    assert.equal(state.current, "noten-3");
    assert.equal(saved.length, 1);
    assert.deepEqual(state.stoff, ["dreiklang-2"]);
  });
});

// geändert nach Sandras Entscheidung (08.12.2026, nach der Prüfung): Knopf als erste Zeile im div.levels
test("Startseite (Quelltext): Knopf als erste Zeile im div.levels vor dem Hinweis und den Stufen; Klick auf [data-stoff-pack] vor .level[data-id]; kein Import aus practice.js", () => {
  const src = readFileSync(new URL("../../src/views/home.js", import.meta.url), "utf8");
  assert.ok(src.includes('<div class="levels">\n      ${stoffPackBtnHtml(s, pack, ids)}\n      ${unsureHtml(pack, unsure)}\n      ${pack.levels.filter((l) => ids.includes(l.id)).map((l) => levelHtml(s, pack, l, dueSet, cur)).join("")}\n      </div>'));
  assert.ok(src.indexOf('closest("[data-stoff-pack]")') > 0 && src.indexOf('closest("[data-stoff-pack]")') < src.indexOf('closest(".level[data-id]")'));
  assert.match(src, /\$\("#homeStoff"\)\.addEventListener\("click", \(\) => ctx\.show\("practice", \{ mode: "stoff-wahl" \}\)\);/);
  assert.ok(!src.includes('from "./practice.js"'));
  assert.ok(!/stoff\s*=|setStoff/.test(src));
});

// Sandra 08.12.2026 (nach der Prüfung): Knopf oben über den Stufen; Lage gegen den Hinweis „… Noten sitzen noch nicht“
test("„Dieses Paket wiederholen“ (Korrektur): in „Noten lesen“ vor dem Hinweis „Noten sitzen noch nicht“, der direkt über den Stufen bleibt; Kopf frei", () => {
  const s = Object.assign(fresh(), { current: "noten-3", levels: { "noten-3": { played: 1, best: 5, stars: 0 } } });
  const html = packsHtml(s, allGroups(), new Set(), 4, "h2", continueId(s, PACKS));
  const part = packPart(html, "noten");
  const levels = part.indexOf('<div class="levels">');
  const btn = part.indexOf("st-pack-btn"), hint = part.indexOf("unsure-hint"), first = part.indexOf('class="level ');
  assert.ok(levels > part.indexOf("</summary>"));
  assert.ok(levels < btn && btn < hint && hint < first, `${levels} ${btn} ${hint} ${first}`);
  assert.ok(!part.slice(0, part.indexOf("</summary>")).includes("st-pack-btn"));
  // ohne Hinweis: der Knopf steht direkt vor der ersten Stufe
  const ohne = packPart(packsHtml(s, allGroups(), new Set(), 0, "h2", continueId(s, PACKS)), "noten");
  assert.match(ohne.slice(ohne.indexOf('<div class="levels">') + 20), /^\s*<button class="btn ghost small st-pack-btn"[^>]*>[^<]*<\/button>\s*<button class="level /);
});
