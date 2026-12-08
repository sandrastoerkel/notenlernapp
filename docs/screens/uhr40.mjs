// Lauf über 40 Tage im Browser (Welle 11, Schritt 13): dieselbe Geschichte wie im reinen Lauf
// test/repeat.sim.test.js („Lauf über 40 Tage mit Ferien (Tag 12 bis 26)“), diesmal in der App mit gestellter Uhr
// (page.clock.setFixedTime, Tag für Tag vorgestellt) – einmal in Asia/Kuala_Lumpur, einmal in Europe/Berlin.
//
// - Vorbereitung: Die Stufen vor den drei Stufen des Laufs gelten als früher geschafft (ohne Eintrag im Kasten), damit
//   Noten lesen 5 (A; bis Welle 11 Noten lesen 3), Notenwerte 5 (C) und Intervalle 2 (B) offen sind und der Kasten genau sie enthält.
// - Tag 0: A, C und B je mit 9 von 10 spielen → „Geschafft – kommt morgen zum Wiederholen wieder.“, Karte „Heute“:
//   „Nächste Wiederholung: morgen“.
// - Jeden Tag die Uhr einen Tag vorstellen, die App neu laden und die Karte „Heute“ prüfen (Titel, „10 Aufgaben aus …“
//   bzw. „Nächste Wiederholung: …“, „↻ wieder dran“ genau an den fälligen Stufen). Fällige Runden über „Wiederholung
//   starten“ spielen, alles richtig; an Tag 4 liegen die ersten zwei Aufgaben aus C bewusst daneben (1 von 3: „noch
//   wacklig“, ein Fach zurück; seit der Korrektur W-B2 wäre ein einzelner Fehler „fast“). Ferien von Tag 12 bis 26:
//   die Karte wird angesehen, aber nicht gespielt (kein Zähler für Versäumtes).
// - Jede Ergebniskarte: Aufgaben je Stufe und Urteil mit der Zahl der Richtigen („Noten lesen 5 · 4 von 4 · ✓ sitzt ·
//   wieder in 7 Tagen“, „Notenwerte 5 · 1 von 3 · ↻ noch wacklig · morgen noch einmal“).
// - Leitsatz 3: Keine Stufe, die einmal offen war, ist später zu.
// - Ende (Tag 40): Kästchen der Statistik und Fälligkeiten im Speicher gleich der Erwartung aus test/repeat.sim.test.js
//   (A und B in Fach 5, fällig an Tag 57; C in Fach 4, fällig an Tag 41; Runden an den Tagen 1, 4, 5, 8, 11, 27).
// Tag 0 beginnt jeweils um 23:30 Uhr UTC am 24.11.2026 – örtlich ist es schon der 25.11. (Kuala Lumpur 7:30 Uhr,
// Berlin 0:30 Uhr): Die App muss mit dem örtlichen Datum rechnen.
//
// Welle 14, AP 7: Hörprobe (spiel.mjs, Ersatz-AudioContext) in jedem Kontext. A, B und C sind keine Hörstufen und haben
// keinen Grundschlag: Der Lauf erwartet keine Planung vor oder nach einer Antwort und keine Hör-Aufgabe ohne Probe.
//
// Welle 15 C, AP 6: zweiter Lauf je Zone „Wiederholen nach Stoff“ (runStoff, eigener Kontext, eigener Stand aus fresh()):
// Tag 0 wie oben A, C und B mit 9 von 10, dazu wählt die Schülerin auf der Auswahlkarte A, C, B und je Paket ohne sie
// die erste Stufe ohne Hilfen (keine Hörstufe) – „noch nie geübt“. Jeden dritten Tag eine Stoff-Runde über „Nach Stoff
// wiederholen“ (je Stufe der Runde 0, 2 oder 1 Antworten daneben, wechselnd), jeden sechsten Tag (1, 7, 13, …) die
// fälligen Runden „Wiederholen“ ganz richtig (dazwischen bleibt Fälliges liegen, damit Stoff-Runden fällige Stufen
// treffen). Vor jeder Stoff-Runde rechnet das Skript mit den Funktionen der App (STOFF_EXPECT) den Plan und vergleicht
// die Auswahlkarte (stoffCardDiff), danach den Kasten (stoffBoxDiff): nur fällig + bestanden rückt ein Fach vor, nie
// gespielt mit allem richtig und (B2, Sandra 08.12.2026) nie gespielt mit Fehler kommen in Fach 1, sonst bleibt der
// Eintrag; nie zurück; state.levels und die gemerkte
// Auswahl unverändert. Am Ende muss jede Art (vor, neu, fällig nicht bestanden, nie gespielt mit Fehler) vorgekommen sein.
//
// Playwright ist KEINE Abhängigkeit der App (siehe spiel.mjs). Aufruf bei laufendem Server:
//   python3 -m http.server 8080 &
//   node docs/screens/uhr40.mjs              (oder: BASE=… ZONEN=Asia/Kuala_Lumpur node …)
// Ende mit Code 1 bei jeder Abweichung oder einem Fehler der Seite. Der reine Lauf bleibt Teil von `npm test`.
import { loadPlaywright, launch, BASE, KEY, SEED_STATE, SEED_RANDOM, vis, CUR, answerQuestion, goOn, renamed, want, packById, openLevel, hoerprobe, hoerprobeText, HOERPROBE_STAND,
  STOFF_EXPECT, STOFF_CARD, stoffCardDiff, openStoffCard, stoffBoxDiff } from "./spiel.mjs";
import { STOFF_RESULT } from "../../src/views/practice.js";
import { fresh, addDays, RENAMED_NOTEN, RENAMED_NOTENWERTE } from "../../src/store.js";
import { inBox } from "../../src/repeat.js";
import { PACKS } from "../../src/packs/index.js";
import { ABSTAENDE, FAECHER, dueText, dayText } from "../../src/repeat.js";

const playwright = loadPlaywright();
const ZONEN = (process.env.ZONEN || "Asia/Kuala_Lumpur,Europe/Berlin").split(",");
const START = new Date("2026-11-24T23:30:00Z");
const DAY0 = "2026-11-25";
const TAGE = 40, PAUSE = [12, 26], FEHLER_TAG = 4, FEHLER_ZAHL = 2;
// Welle 12: A ist die Stufe gleichen Inhalts wie früher noten-3 (RENAMED_NOTEN: noten-5, wie test/repeat.sim.test.js).
// Welle 13, Schritt 7 (Regel in CLAUDE.md: keine IDs von Hand): C über RENAMED_NOTENWERTE (früher notenwerte-3, seit
// Welle 9 notenwerte-5), B die erste Stufe von „Intervalle“ im Kasten (intervall-2) – dieselben drei Stufen wie in
// test/repeat.sim.test.js; jede muss ohne Hilfen sein (im Kasten), sonst Abbruch.
const A = renamed("uhr40.mjs", RENAMED_NOTEN, "noten-3", { box: true }, "A");
const C = renamed("uhr40.mjs", RENAMED_NOTENWERTE, "notenwerte-3", { box: true }, "C");
const B = want("uhr40.mjs", (packById("intervalle").levels.find(inBox) || {}).id, { box: true }, "B, erste Stufe von „Intervalle“ im Kasten");
// Name wie in der App („Noten lesen 5“, „Notenwerte 5“): Kurzname des Pakets und Nummer der Stufe, aus PACKS
const LV = Object.fromEntries(PACKS.flatMap((p) => p.levels.map((l, j) => [l.id, { p, l, prev: p.levels[j - 1] || null }])));
for (const id of [A, B, C]) if (!LV[id] || (LV[id].l.helps || []).length) throw new Error(`uhr40.mjs: ${id} gibt es nicht oder hat Hilfen`);
const NAME = Object.fromEntries([A, C, B].map((id) => [id, `${LV[id].p.short || LV[id].p.title} ${LV[id].l.no}`]));
// Erwartung aus test/repeat.sim.test.js (Lauf mit Ferien): Tage mit Runde, Plan an Tag 27, Ende
const SIM = {
  tage: [1, 4, 5, 8, 11, 27],
  plan27: [[C, 4], [A, 3], [B, 3]],
  fach: { [A]: 5, [B]: 5, [C]: 4 },
  faellig: { [A]: 57, [B]: 57, [C]: 41 },
};
const PACK_INDEX = Object.fromEntries(PACKS.flatMap((p, i) => p.levels.map((l) => [l.id, i])));

const norm = (t) => String(t || "").replace(/ /g, " ").replace(/\s+/g, " ").trim();
const andList = (xs) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} und ${xs[xs.length - 1]}`);
const at = (d) => new Date(START.getTime() + d * 864e5);

// Vorbereiteter Stand vor Tag 0
function startState() {
  const s = { ...fresh(), muted: true };
  // die Stufe davor im selben Paket (Noten lesen 4, Notenwerte 4, Intervalle 1), damit A, C und B offen sind
  for (const id of [A, C, B].map((x) => LV[x].prev.id)) s.levels[id] = { stars: 3, best: 9, played: 1, last: 9, day: addDays(DAY0, -3) };
  return s;
}

async function run(browser, zone) {
  const bad = [];
  const fail = (d, t) => bad.push(`Tag ${d}: ${t}`);
  const ctx = await browser.newContext({ viewport: { width: 420, height: 900 }, serviceWorkers: "block", locale: "de-DE", timezoneId: zone });
  await hoerprobe(ctx);
  await ctx.addInitScript(SEED_RANDOM, 11);
  await ctx.addInitScript(SEED_STATE, { key: KEY, state: JSON.stringify(startState()) });
  const pg = await ctx.newPage();
  pg.on("pageerror", (e) => bad.push(`Seite: ${e}`));
  pg.on("console", (m) => { if (m.type() === "error") bad.push(`Konsole: ${m.text()}`); });

  // Erwartung, Tag für Tag fortgeschrieben (Abstände 1 · 3 · 7 · 14 · 30; „fast“: Fach bleibt, morgen; „noch wacklig“:
  // ein Fach zurück, morgen)
  const model = { fach: {}, faellig: {} };
  const dueIds = (d) => [A, C, B].filter((id) => model.faellig[id] <= d)
    .sort((x, y) => model.faellig[x] - model.faellig[y] || PACK_INDEX[x] - PACK_INDEX[y]);
  const everOpen = new Set();
  const played = [];
  let checks = 0;

  const openNow = () => pg.evaluate("[...document.querySelectorAll('#levelList .level[data-id]')].filter((b) => !b.disabled).map((b) => b.dataset.id)");
  const checkOpen = async (d) => {
    const now = new Set(await openNow());
    for (const id of everOpen) if (!now.has(id)) fail(d, `Stufe ${id} war offen und ist jetzt zu (Leitsatz 3)`);
    for (const id of now) everOpen.add(id);
    checks++;
  };
  const card = () => pg.evaluate(() => ({
    title: document.querySelector("#homeTitle").textContent, line: document.querySelector("#homeSub").textContent,
    review: !document.querySelector("#homeReview").hidden, small: document.querySelector("#homeSmall").hidden ? "" : document.querySelector("#homeSmall").textContent,
    again: [...document.querySelectorAll("#levelList .level[data-id]")].filter((b) => b.querySelector(".again")).map((b) => b.dataset.id),
  }));
  // Karte „Heute“ gegen die Erwartung
  const checkCard = async (d, label = "") => {
    const c = await card(), due = dueIds(d), w = `${label}Karte „Heute“`;
    if (due.length) {
      const expect = `10 Aufgaben aus ${andList(due.map((id) => NAME[id]))}`;
      if (c.title !== "Wiederholen") fail(d, `${w}: Titel „${c.title}“ statt „Wiederholen“`);
      if (norm(c.line) !== expect) fail(d, `${w}: „${norm(c.line)}“ statt „${expect}“`);
      if (!c.review) fail(d, `${w}: kein Knopf „Wiederholung starten“`);
    } else {
      const future = [A, C, B].map((id) => model.faellig[id]).filter((f) => f > d);
      const expect = future.length ? `Nächste Wiederholung: ${dueText(Math.min(...future) - d)}` : "";
      if (c.title !== "Bereit für eine Runde?") fail(d, `${w}: Titel „${c.title}“`);
      if (c.review) fail(d, `${w}: „Wiederholung starten“, obwohl nichts fällig ist`);
      if (expect && norm(c.small) !== expect) fail(d, `${w}: „${norm(c.small)}“ statt „${expect}“`);
    }
    if ([...c.again].sort().join() !== [...due].sort().join()) fail(d, `${w}: „wieder dran“ an ${c.again.join(", ") || "keiner Stufe"} statt ${due.join(", ") || "keiner"}`);
    checks++;
  };
  // eine normale Runde mit 9 von 10 (die letzte Aufgabe daneben)
  const normalRound = async (d, id) => {
    await pg.click('.tab[data-view="home"]'); await pg.waitForTimeout(150);
    await openLevel(pg, id, "uhr40.mjs");
    await pg.click("#pStart"); await pg.waitForTimeout(250);
    for (let k = 0; k < 12 && !(await vis(pg, "#pResult")); k++) { await answerQuestion(pg, k !== 9, null, bad); await goOn(pg); }
    const big = norm(await pg.locator("#pResult .big").first().textContent());
    if (big !== "9 / 10") fail(d, `${id}: Ergebnis „${big}“ statt „9 / 10“`);
    const rep = (await vis(pg, "#rRepeat")) ? norm(await pg.locator("#rRepeat").textContent()) : "";
    if (rep !== "Geschafft – kommt morgen zum Wiederholen wieder.") fail(d, `${id}: „${rep}“ statt „Geschafft – kommt morgen …“`);
    model.fach[id] = 1; model.faellig[id] = d + ABSTAENDE[0];
    checks += 2;
  };
  // Runde „Wiederholen“ über die Karte; an FEHLER_TAG die ersten FEHLER_ZAHL Aufgaben aus C daneben
  const reviewRound = async (d) => {
    const due = dueIds(d).slice(0, 3);
    await pg.click("#homeReview"); await pg.waitForTimeout(300);
    const head = norm(await pg.locator("#pLevelTitle").textContent());
    const expHead = `10 Aufgaben aus ${due.length === 1 ? "einer Stufe" : `${due.length} Stufen`}`;
    if (head !== expHead) fail(d, `Kopf „${head}“ statt „${expHead}“`);
    const n = {}, ok = {};
    let missed = 0;
    for (let k = 0; k < 14 && !(await vis(pg, "#pResult")); k++) {
      const info = await pg.evaluate(CUR);
      if (!info) break;
      if (!due.includes(info.id)) fail(d, `Aufgabe aus ${info.id}, nicht fällig`);
      const right = !(d === FEHLER_TAG && info.id === C && missed < FEHLER_ZAHL);
      if (!right) missed++;
      n[info.id] = (n[info.id] || 0) + 1; ok[info.id] = (ok[info.id] || 0) + (right ? 1 : 0);
      await answerQuestion(pg, right, null, bad); await goOn(pg);
    }
    if (!(await vis(pg, "#pResult"))) { fail(d, "keine Ergebniskarte"); return; }
    const total = Object.values(n).reduce((a, b) => a + b, 0);
    if (total !== 10) fail(d, `${total} Aufgaben statt 10`);
    if (d === 27) {
      const got = due.map((id) => [id, n[id]]);
      if (JSON.stringify(got) !== JSON.stringify(SIM.plan27)) fail(d, `Plan ${JSON.stringify(got)} statt ${JSON.stringify(SIM.plan27)} (repeat.sim.test.js)`);
    }
    // Erwartete Urteile (keine Ratestufe im Lauf): sitzt bei höchstens ⌊n / 5⌋ Fehlern; sonst ein Fehler „fast“
    // (Fach bleibt), zwei und mehr „noch wacklig“ (ein Fach zurück); beides morgen wieder
    const lines = (await pg.locator("#pResult .review-line").allTextContents()).map(norm);
    const expect = due.map((id) => {
      const f = n[id] - ok[id];
      const urteil = f <= Math.floor(n[id] / 5) ? "sitzt" : f === 1 ? "fast" : "wacklig";
      model.fach[id] = urteil === "sitzt" ? Math.min(FAECHER, model.fach[id] + 1) : urteil === "fast" ? model.fach[id] : Math.max(1, model.fach[id] - 1);
      const days = urteil === "sitzt" ? ABSTAENDE[model.fach[id] - 1] : 1;
      model.faellig[id] = d + days;
      const text = urteil === "sitzt" ? `✓ sitzt · wieder ${dueText(days)}` : `↻ ${urteil === "fast" ? "fast" : "noch wacklig"} · morgen noch einmal`;
      return `${NAME[id]} · ${ok[id]} von ${n[id]} · ${text}`;
    });
    if (lines.join(" | ") !== expect.join(" | ")) fail(d, `Urteile „${lines.join(" | ")}“ statt „${expect.join(" | ")}“`);
    played.push(d);
    checks += 3;
  };

  // Tag 0
  await pg.clock.setFixedTime(at(0));
  await pg.goto(BASE); await pg.waitForTimeout(400);
  const today0 = await pg.evaluate(async () => (await import("./src/store.js")).today());
  if (today0 !== DAY0) fail(0, `örtlicher Tag „${today0}“ statt ${DAY0}`);
  await checkOpen(0);
  for (const id of [A, C, B]) {
    if (!everOpen.has(id)) fail(0, `${id} ist nicht offen`);
    await normalRound(0, id);
  }
  await pg.click('.tab[data-view="home"]'); await pg.waitForTimeout(200);
  await checkCard(0); await checkOpen(0);

  for (let d = 1; d <= TAGE; d++) {
    await pg.clock.setFixedTime(at(d));
    await pg.goto(BASE); await pg.waitForTimeout(250);
    const t = await pg.evaluate(async () => (await import("./src/store.js")).today());
    if (t !== addDays(DAY0, d)) fail(d, `örtlicher Tag „${t}“ statt ${addDays(DAY0, d)}`);
    await checkOpen(d);
    await checkCard(d);
    if (d >= PAUSE[0] && d <= PAUSE[1]) continue; // Ferien: nur nachsehen, nicht spielen
    while (dueIds(d).length) {
      await reviewRound(d);
      await pg.click('.tab[data-view="home"]'); await pg.waitForTimeout(200);
      await checkCard(d, "nach der Runde: "); await checkOpen(d);
    }
  }
  if (played.join() !== SIM.tage.join()) bad.push(`Runden an den Tagen ${played.join(", ")} statt ${SIM.tage.join(", ")} (repeat.sim.test.js)`);

  // Ende: Statistik und Speicher gegen die Erwartung aus repeat.sim.test.js
  await pg.click('.tab[data-view="stats"]'); await pg.waitForTimeout(400);
  const groups = await pg.evaluate(() => [...document.querySelectorAll("#sLevels .level-group")].map((g) => [...g.querySelectorAll(".level-stat")].map((r) => ({
    box: r.querySelector(".box") ? r.querySelector(".box").getAttribute("aria-label") : null,
    last: r.querySelector(".box-line > span:not(.box)") ? r.querySelector(".box-line > span:not(.box)").textContent : null,
  }))));
  const lastRound = dayText(addDays(DAY0, SIM.tage[SIM.tage.length - 1]));
  const boxes = {};
  PACKS.forEach((p, i) => p.levels.forEach((l, j) => {
    const r = (groups[i] || [])[j] || {};
    const exp = SIM.fach[l.id];
    if (exp) {
      boxes[l.id] = r.box;
      if (r.box !== `Fach ${exp} von ${FAECHER}`) bad.push(`Statistik ${l.id}: „${r.box}“ statt „Fach ${exp} von ${FAECHER}“`);
      if (norm(r.last) !== `zuletzt geübt am ${lastRound}`) bad.push(`Statistik ${l.id}: „${r.last}“ statt „zuletzt geübt am ${lastRound}“`);
    } else if (r.box) bad.push(`Statistik ${l.id}: Kästchen „${r.box}“, obwohl die Stufe nicht im Kasten ist`);
  }));
  const rep = await pg.evaluate((k) => JSON.parse(localStorage.getItem(k)).rep, KEY);
  for (const [id, day] of Object.entries(SIM.faellig)) {
    const got = rep[id] && rep[id].faellig, want = addDays(DAY0, day);
    if (got !== want) bad.push(`Speicher ${id}: fällig ${got} statt ${want} (Tag ${day})`);
    if (model.faellig[id] !== day) bad.push(`Erwartung ${id}: Tag ${model.faellig[id]} statt ${day} (Rechnung des Skripts)`);
  }
  if (Object.keys(rep).sort().join() !== [A, B, C].sort().join()) bad.push(`Kasten enthält ${Object.keys(rep).join(", ")}`);
  await ctx.close();
  return { bad, played, boxes, checks, open: everOpen.size };
}

// Stoff-Lauf (Welle 15 C, AP 6): Auswahl aus PACKS – A, C, B und je übriges Paket die erste Stufe ohne Hilfen, die
// keine Hörstufe ist (nie gespielt)
const STOFF_NEU = PACKS.filter((p) => ![A, B, C].some((id) => LV[id].p === p)).map((p) => p.levels.find((l) => inBox(l) && !l.hear)).filter(Boolean).map((l) => l.id);
if (STOFF_NEU.length < 2) throw new Error(`uhr40.mjs: Stoff-Lauf braucht mindestens zwei nie gespielte Stufen (${STOFF_NEU.join(", ")})`);
const STOFF_WAHL = [A, C, B, ...STOFF_NEU];
const STOFF_TAG = 3, REVIEW_TAG = 6, STOFF_FEHLER = [0, 2, 1];

async function runStoff(browser, zone) {
  const bad = [];
  const fail = (d, t) => bad.push(`Stoff Tag ${d}: ${t}`);
  const ctx = await browser.newContext({ viewport: { width: 420, height: 900 }, serviceWorkers: "block", locale: "de-DE", timezoneId: zone });
  await hoerprobe(ctx);
  await ctx.addInitScript(SEED_RANDOM, 13);
  await ctx.addInitScript(SEED_STATE, { key: KEY, state: JSON.stringify({ ...startState(), unlockAll: true }) });
  const pg = await ctx.newPage();
  pg.on("pageerror", (e) => bad.push(`Seite: ${e}`));
  pg.on("console", (m) => { if (m.type() === "error") bad.push(`Konsole: ${m.text()}`); });
  const stand = () => pg.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
  const kinds = { vor: 0, neu: 0, gleich: 0, faelligNicht: 0, nieMitFehler: 0 };
  let rounds = 0, reviews = 0, checks = 0;

  // Tag 0: A, C, B wie im ersten Lauf mit 9 von 10 (in den Kasten), dann die Auswahl auf der Karte anhaken
  await pg.clock.setFixedTime(at(0));
  await pg.goto(BASE); await pg.waitForTimeout(400);
  for (const id of [A, C, B]) {
    await openLevel(pg, id, "uhr40.mjs");
    await pg.click("#pStart"); await pg.waitForTimeout(250);
    for (let k = 0; k < 12 && !(await vis(pg, "#pResult")); k++) { await answerQuestion(pg, k !== 9, null, bad); await goOn(pg); }
  }
  let e = await pg.evaluate(STOFF_EXPECT, {});
  for (const id of STOFF_WAHL) if (!e.levels.find((l) => l.id === id && l.open)) throw new Error(`uhr40.mjs: Stoff-Lauf – ${id} ist nicht offen`);
  const s0 = await stand();
  for (const id of STOFF_NEU) if ((s0.rep || {})[id] || ((s0.levels || {})[id] || {}).played) throw new Error(`uhr40.mjs: Stoff-Lauf – ${id} ist nicht „nie gespielt“`);
  await openStoffCard(pg);
  for (const id of STOFF_WAHL) {
    const c = pg.locator(`#pStoff [data-st-id="${id}"]`);
    if (!(await c.isChecked())) { await c.click(); await pg.waitForTimeout(60); }
  }
  e = await pg.evaluate(STOFF_EXPECT, {});
  const order = STOFF_WAHL.slice().sort((x, y) => PACK_INDEX[x] - PACK_INDEX[y] || LV[x].l.no - LV[y].l.no);
  if (e.chosen.join() !== order.join()) fail(0, `gemerkt ${e.chosen.join(", ")} statt ${order.join(", ")}`);
  stoffCardDiff(e, await pg.evaluate(STOFF_CARD)).forEach((x) => fail(0, `Auswahlkarte: ${x}`));
  checks += 2;

  const stoffRound = async (d, k) => {
    const heute = addDays(DAY0, d);
    const before = await stand();
    const ex = await pg.evaluate(STOFF_EXPECT, {});
    if (ex.heute !== heute) fail(d, `örtlicher Tag „${ex.heute}“ statt ${heute}`);
    const plan = ex.plan;
    if (!plan.length) { fail(d, "Plan der Stoff-Runde leer"); return; }
    for (const p of plan) if (!STOFF_WAHL.includes(p.id)) fail(d, `Plan nimmt ${p.id}, nicht gewählt`);
    // fällige gewählte Stufen kommen zuerst (Reihenfolge des Plans: fällig → nie im Kasten → übrige)
    const dueChosen = ex.due.filter((id) => ex.chosen.includes(id));
    const head = plan.slice(0, Math.min(plan.length, dueChosen.length)).map((p) => p.id);
    if (head.some((id) => !dueChosen.includes(id))) fail(d, `Plan ${plan.map((p) => p.id).join(", ")} beginnt nicht mit den fälligen ${dueChosen.join(", ")}`);
    await openStoffCard(pg);
    stoffCardDiff(ex, await pg.evaluate(STOFF_CARD)).forEach((x) => fail(d, `Auswahlkarte: ${x}`));
    await pg.click("#stStart"); await pg.waitForTimeout(300);
    const wrong = Object.fromEntries(plan.map((p, i) => [p.id, STOFF_FEHLER[(k + i) % STOFF_FEHLER.length]]));
    const n = {}, ok = {};
    for (let q = 0; q < 14 && !(await vis(pg, "#pResult")); q++) {
      const info = await pg.evaluate(CUR);
      if (!info) break;
      n[info.id] = (n[info.id] || 0) + 1;
      const right = n[info.id] > (wrong[info.id] ?? 0);
      ok[info.id] = (ok[info.id] || 0) + (right ? 1 : 0);
      await answerQuestion(pg, right, null, bad); await goOn(pg);
    }
    if (!(await vis(pg, "#pResult"))) { fail(d, "keine Ergebniskarte"); return; }
    const eyebrow = norm(await pg.locator("#pResult .eyebrow").first().textContent());
    if (eyebrow !== STOFF_RESULT) fail(d, `Ergebniskarte „${eyebrow}“ statt „${STOFF_RESULT}“`);
    const want = plan.map((p) => `${p.id}:${p.n}`).sort().join(), got = Object.entries(n).map(([id, c]) => `${id}:${c}`).sort().join();
    if (want !== got) fail(d, `gespielt ${got} statt Plan ${want}`);
    const lines = await pg.locator("#pResult .review-item").count();
    if (lines !== plan.length) fail(d, `${lines} Zeilen statt ${plan.length}`);
    const after = await stand();
    const r = stoffBoxDiff(before, after, Object.keys(n).map((id) => ({ id, n: n[id], ok: ok[id] })), heute);
    r.errs.forEach((x) => fail(d, x));
    for (const key of Object.keys(kinds)) kinds[key] += r.kinds[key];
    rounds++; checks += 5;
    await pg.click('.tab[data-view="home"]'); await pg.waitForTimeout(200);
  };

  for (let d = 1, k = 0; d <= TAGE; d++) {
    await pg.clock.setFixedTime(at(d));
    await pg.goto(BASE); await pg.waitForTimeout(250);
    if (d % STOFF_TAG === 0) await stoffRound(d, k++);
    if (d % REVIEW_TAG === 1) {
      for (let i = 0; i < 6 && (await vis(pg, "#homeReview")); i++) {
        await pg.click("#homeReview"); await pg.waitForTimeout(300);
        for (let q = 0; q < 14 && !(await vis(pg, "#pResult")); q++) { await answerQuestion(pg, true, null, bad); await goOn(pg); }
        reviews++;
        await pg.click('.tab[data-view="home"]'); await pg.waitForTimeout(200);
      }
      if (await vis(pg, "#homeReview")) fail(d, "nach den Runden „Wiederholen“ noch etwas fällig");
    }
  }
  const missing = Object.entries(kinds).filter(([key, v]) => key !== "gleich" && !v).map(([key]) => key);
  if (missing.length) bad.push(`Stoff-Lauf deckt nicht ab: ${missing.join(", ")} (${JSON.stringify(kinds)})`);
  const end = await stand();
  await ctx.close();
  return { bad, rounds, reviews, kinds, checks, box: Object.entries(end.rep || {}).map(([id, x]) => `${LV[id] ? `${LV[id].p.short || LV[id].p.title} ${LV[id].l.no}` : id}: Fach ${x.fach}`) };
}

const browser = await launch(playwright);
let errors = 0;
for (const zone of ZONEN) {
  const t0 = Date.now();
  const r = await run(browser, zone);
  errors += r.bad.length;
  console.log(`${zone}: ${r.bad.length ? `${r.bad.length} Abweichungen` : "wie erwartet"} – Runden an den Tagen ${r.played.join(", ")}; `
    + `Statistik ${Object.entries(r.boxes).map(([id, b]) => `${NAME[id]}: ${b}`).join(", ")}; ${r.checks} Prüfungen, `
    + `zuletzt ${r.open} Stufen offen (${Math.round((Date.now() - t0) / 1000)} s)`);
  r.bad.slice(0, 30).forEach((b) => console.log(`  - ${b}`));
  const t1 = Date.now();
  const st = await runStoff(browser, zone);
  errors += st.bad.length;
  console.log(`${zone} Stoff: ${st.bad.length ? `${st.bad.length} Abweichungen` : "wie erwartet"} – ${st.rounds} Stoff-Runden (jeden ${STOFF_TAG}. Tag), `
    + `${st.reviews} Runden „Wiederholen“; Kasten je gespielter Stufe: ${st.kinds.vor}× vorgerückt (fällig, bestanden), ${st.kinds.neu}× neu in Fach 1, `
    + `${st.kinds.faelligNicht}× fällig nicht bestanden (bleibt), ${st.kinds.nieMitFehler}× nie gespielt mit Fehler (Fach 1), ${st.kinds.gleich}× unverändert; `
    + `${st.checks} Prüfungen; Kasten am Ende ${st.box.join(", ")} (${Math.round((Date.now() - t1) / 1000)} s)`);
  st.bad.slice(0, 30).forEach((b) => console.log(`  - ${b}`));
}
await browser.close();
// Hörprobe: keine Hörstufe, kein Grundschlag im Lauf – also keine geprüfte Planung und keine Hör-Aufgabe ohne Probe
console.log(hoerprobeText());
const H = HOERPROBE_STAND;
if (H.vor || H.nach || H.ohne) { errors++; console.log(`  - Hörprobe: erwartet keine Planung (A, B, C ohne Hören und Grundschlag), gefunden ${H.vor} vor / ${H.nach} nach der Antwort, ${H.ohne} ohne Probe`); }
process.exit(errors ? 1 : 0);
