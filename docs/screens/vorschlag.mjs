// Vorschlag der Lehrkraft zum Wiederholen in drei Browser-Motoren (Welle 15 E, AP 4; PLAN Welle 15 E, Abschnitt 6):
// Chromium, WebKit (Safari) und Firefox (Gecko), je 320 × 640 und 420 × 800 (Muster: motoren-glyphen.mjs). Ablauf je
// Motor und Breite, wie Lehrkraft und Schülerin es tun:
//   1. Seite „Für Lehrkräfte“: „alle“ im ersten Paket mit Stufen ohne Hilfen und ein Häkchen an der letzten Stufe ohne
//      Hilfen des letzten Pakets (aus PACKS, nie von Hand) → Link lesen; der Link trägt genau diese Stufen.
//   2. Frischer Kontext öffnet den Link → Dialog (klasseText, Zusatz K6 „… angehakt …“) → „Übernehmen“ → Auswahlkarte
//      zeigt K1 (dazu K3, wenn vorgeschlagene Stufen noch gesperrt sind) und genau die Häkchen des Vorschlags → ein
//      Häkchen weg → K2 → „Vorschlag deiner Lehrkraft zurückholen“ (#stLk) → K1, Fokus auf dem Knopf.
//   3. Frischer Kontext öffnet den Link → „Nicht übernehmen“ → nichts angehakt, kein Jahrgang, keine Zeile zum Vorschlag.
//   4. Im Kontext aus 2: #klasse=keine → „Jahrgang entfernen?“ mit dem Zusatz „… entfällt. Deine Auswahl bleibt.“ →
//      „Entfernen“ → kein #stLk, die Auswahl bleibt (= Vorschlag).
// Was zu sehen sein soll, rechnet das Skript vorher in Node mit den Funktionen der App (parseLink, klasseText,
// uebernimmKlasse, stoffModel, stoffLkInfo, klasseStoffNote; Stand aus fresh()) und vergleicht in der Seite zusätzlich
// mit STOFF_EXPECT/stoffCardDiff. Je Schritt die Überlauf-Messung der neuen Elemente (MISS: nichts ragt über Fenster,
// Karte oder Dialog, Seite nicht breiter als das Fenster). In der Ausgabe je Lauf die Höhe des Dialogs und ob
// „Übernehmen“ ohne Rollen zu sehen ist (Risiko 2).
//   python3 -m http.server 8080 &  node docs/screens/vorschlag.mjs     (ENGINE=webkit, BREITEN=320, BASE=…)
// Seit Welle 15 H je Motor zusätzlich (PLAN „Welle 15 H“): 5. die Seite „Für Lehrkräfte“ bei den Handy-Breiten
// LK_BREITEN, mit der Voreinstellung und mit der längsten Auswahl je Paket (eigenDran) – nie breiter als das Fenster
// (AP 4 C8: WebKit gab den Überlauf der Auswahlfelder weiter); 6. jeder Probe-Dialog aus vorschlagProbe().dialoge bei
// 320 × 568 und 320 × 640 – ohne Rollen beide Knöpfe ganz zu sehen, ganz gerollt kein Text unter der Knopfzeile
// (DIALOG_KNOEPFE, dialogKnoepfeDiff; Fable C2). Mindestens ein Probe-Dialog muss bei 320 × 568 rollen, sonst Abbruch.
// Seit Welle Kadenz (AP 7a) gehören zur längsten Auswahl in 5. auch alle Häkchen der Karte „Vorschlag zum Wiederholen“
// (alle Pakete aufgeklappt, „alle“ je Paket; STOFF_IDS = Stufen ohne Hilfen aus PACKS, seit Welle Kadenz 41, seit Welle
// „Hören 2“ 45 mit den Stufen 2, 4, 6, 8 von „Hören 2“); geprüft werden die Häkchen und der Link (trägt genau STOFF_IDS).
// Seit Welle „Hören 2“ (AP 6a) bricht das Skript vor dem Lauf ab, wenn STOFF_IDS nicht genau die Stufen ohne Hilfen aus
// PACKS sind (KASTEN_IDS, in der Reihenfolge der Pakete); die Zahl steht in der Ausgabe.
// Ende mit Code 1 bei einer Abweichung oder einem Konsolenfehler; ein nicht installierter Motor zählt als Abweichung.
import { loadPlaywright, BASE, KEY, SEED_STATE, STOFF_EXPECT, STOFF_CARD, stoffCardDiff, openStoffCard, MISS, KLASSE_DIALOG, klasseDialogDiff,
  DIALOG_KNOEPFE, dialogKnoepfeDiff, vorschlagProbe, eigenDran, STOFF_IDS } from "./spiel.mjs";
import { PACKS } from "../../src/packs/index.js";
import { fresh, today } from "../../src/store.js";
import { parseLink, klasseText, stoffWaehlbar, VZ_WERTE } from "../../src/klasse.js";
import { inBox, uebernimmKlasse, klasseStoffNote, setStoff, stoffOf, STOFF_NOTE_NEU, STOFF_NOTE_ENTFAELLT } from "../../src/repeat.js";
import { stoffModel, stoffLkInfo, stoffToggle } from "../../src/views/practice.js";

const pw = loadPlaywright();
const MOTOREN = (process.env.ENGINE || "chromium,webkit,firefox").split(",").map((m) => m.trim()).filter(Boolean);
const FENSTER = { 320: 640, 420: 800 };
const BREITEN = (process.env.BREITEN || "320,420").split(",").map(Number);
// Welle 15 H: Handy-Breiten für die Seite „Für Lehrkräfte“ (C8 zeigte sich in WebKit bei 320, 375 und 390 px) und
// Fenster für die Dialoge (C2: bei 320 × 568 und 320 × 640 rollte der Dialog)
const LK_BREITEN = [320, 360, 375, 390, 414];
const DIALOG_FENSTER = [[320, 568], [320, 640]];

// Häkchen der Lehrkraft aus PACKS: alle Stufen ohne Hilfen des ersten Pakets, das welche hat, und die letzte Stufe ohne
// Hilfen des letzten Pakets, das welche hat
const MIT = PACKS.filter((p) => stoffWaehlbar(p).length);
const ERSTES = MIT[0], LETZTES = MIT.at(-1);
const LETZTE_STUFE = stoffWaehlbar(LETZTES).at(-1).id;
const WAHL = [...stoffWaehlbar(ERSTES).map((x) => x.id), LETZTE_STUFE];
if (ERSTES === LETZTES || WAHL.length < 3) throw new Error(`vorschlag.mjs: Wahl passt nicht (${WAHL.join(", ")})`);

// Welle „Hören 2“, AP 6a: die längste Auswahl in 5. sind alle Stufen ohne Hilfen aus PACKS (seit Welle „Hören 2“ 45)
const KASTEN_IDS = PACKS.flatMap((p) => p.levels.filter(inBox).map((l) => l.id));
if (STOFF_IDS.join() !== KASTEN_IDS.join()) throw new Error(`vorschlag.mjs: STOFF_IDS (${STOFF_IDS.length}) sind nicht die Stufen ohne Hilfen aus PACKS (${KASTEN_IDS.length})`);
const norm = (t) => String(t || "").replace(/\u00ad/g, "").replace(/\s+/g, " ").trim();
// Zeile #stLkInfo, wie die App sie für den Stand s rechnet (Node)
const lkText = (s) => { const m = stoffModel(s, PACKS, today(), { available: true }); return m.lk ? stoffLkInfo(m.lk) : null; };

async function lauf(name, width) {
  const errs = [], info = [];
  const err = (x) => errs.push(`${name} ${width} px: ${x}`);
  let browser;
  try { browser = await pw[name].launch(); } catch (e) { return { errs: [`${name}: Motor nicht startbar (${e.message.split("\n")[0]})`], info }; }
  const neu = async () => {
    const ctx = await browser.newContext({ viewport: { width, height: FENSTER[width] || 800 }, serviceWorkers: "block" });
    const pg = await ctx.newPage();
    pg.on("pageerror", (e) => err(`Seitenfehler: ${e}`));
    pg.on("console", (m) => { if (m.type() === "error") err(`Konsole: ${m.text()}`); });
    return { ctx, pg };
  };
  const appear = (pg, sel) => pg.waitForSelector(sel, { state: "visible", timeout: 15000 }).then(() => true, () => false);
  // vorher: Breite der Seite vor dem ersten Eingriff; zählt nur, wenn sie schon breiter war und die neuen Elemente sie
  // nicht noch breiter machen. Seit Welle 15 H (AP 4 C8 behoben) ist eine schon zu breite Seite „Für Lehrkräfte“ selbst
  // eine Abweichung (Teil 1), vorher war sie nur ein Hinweis.
  const miss = async (pg, sel, was, vorher = 0) => {
    const m = await pg.evaluate(MISS, sel);
    const sw = await pg.evaluate("document.documentElement.scrollWidth");
    if (!m.n) err(`${was}: ${sel} nicht da`);
    if (m.raus.length) err(`${was}: ragt hinaus – ${m.raus.join("; ")}`);
    if (m.breit && !(vorher && sw <= vorher)) err(`${was}: Seite breiter als das Fenster (${sw} px)`);
    return m;
  };
  const text = (pg, sel) => pg.evaluate((x) => { const e = document.querySelector(x); return e && !e.hidden ? e.textContent : null; }, sel);
  const karte = async (pg, was) => {
    const e = await pg.evaluate(STOFF_EXPECT, {}), c = await pg.evaluate(STOFF_CARD);
    stoffCardDiff(e, c).forEach((d) => err(`${was}: ${d}`));
    return { e, c };
  };
  try {
    /* 1. Seite „Für Lehrkräfte“ */
    const t = await neu();
    await t.pg.goto(BASE); await t.pg.waitForTimeout(300);
    await t.pg.goto(BASE + "#lehrkraft");
    if (!(await appear(t.pg, "#tStoff"))) throw new Error("Seite „Für Lehrkräfte“ ohne #tStoff");
    const breit0 = await t.pg.evaluate("document.documentElement.scrollWidth");
    if (breit0 > width) err(`Seite „Für Lehrkräfte“ schon vor den Häkchen ${breit0} px breit (Fenster ${width} px)`);
    await t.pg.click(`#tStoff [data-lk-all="${ERSTES.id}"]`); await t.pg.waitForTimeout(100);
    const sum = `#tStoff [data-lk-pack="${LETZTES.id}"] .st-details`;
    if (!(await t.pg.locator(sum).evaluate((d) => d.open))) { await t.pg.click(`${sum} > summary`); await t.pg.waitForTimeout(100); }
    await t.pg.click(`#tStoff [data-lk-id="${LETZTE_STUFE}"]`); await t.pg.waitForTimeout(150);
    const link = norm(await text(t.pg, "#tLink"));
    const k = parseLink(link.slice(link.indexOf("#")), PACKS);
    if (!k || (k.stoff || []).join() !== WAHL.join()) throw new Error(`Link trägt nicht die Häkchen (${link})`);
    if (norm(await text(t.pg, "#tWhat")) !== norm(klasseText(k))) err(`#tWhat „${norm(await text(t.pg, "#tWhat"))}“ statt „${klasseText(k)}“`);
    await miss(t.pg, "#tStoff, #tStoffZahl, #tWhat, #tLink, #tQr", "Lehrkraft-Seite", breit0 > width ? breit0 : 0);
    await t.ctx.close();
    info.push(`Link ${link.length} Zeichen, ${WAHL.length} Stufen`);

    // Erwartung in Node: Stand aus fresh(), „Übernehmen“ über uebernimmKlasse
    const s = fresh();
    const zusatzNeu = klasseStoffNote(s, PACKS, k);
    if (zusatzNeu !== STOFF_NOTE_NEU) throw new Error(`Zusatz in Node „${zusatzNeu}“`);
    uebernimmKlasse(s, PACKS, k);
    const k1 = lkText(s);
    const weg = stoffModel(s, PACKS, today(), { available: true }).groups.flatMap((g) => g.levels).find((l) => !l.locked && k.stoff.includes(l.id));
    if (!weg) throw new Error("keine offene vorgeschlagene Stufe zum Abwählen");
    const s2 = structuredClone(s);
    setStoff(s2, PACKS, stoffToggle(s2, PACKS, stoffOf(s2, PACKS), { id: weg.id, on: false }));
    const k2 = lkText(s2);
    if (!k1 || !k2 || k1 === k2) throw new Error(`K1/K2 in Node: „${k1}“ / „${k2}“`);

    /* 2. Link öffnen → Dialog → „Übernehmen“ → K1 → Häkchen weg → K2 → #stLk → K1 */
    const a = await neu();
    await a.pg.goto(link);
    if (!(await appear(a.pg, "#klasseDialog"))) throw new Error("kein Dialog nach dem Link");
    klasseDialogDiff({ what: klasseText(k), zusatz: STOFF_NOTE_NEU, bisher: "" }, await a.pg.evaluate(KLASSE_DIALOG)).forEach((x) => err(`Dialog: ${x}`));
    await miss(a.pg, "#klasseDialog", "Dialog");
    const d = await a.pg.evaluate(() => ({ h: Math.round(document.querySelector("#klasseDialog").getBoundingClientRect().height),
      ja: Math.round(document.querySelector("#klasseYes").getBoundingClientRect().bottom), vh: innerHeight }));
    info.push(`Dialog ${d.h} px hoch, „Übernehmen“ unten bei ${d.ja} von ${d.vh} px (${d.ja <= d.vh ? "ohne Rollen" : "mit Rollen"})`);
    await a.pg.click("#klasseYes"); await a.pg.waitForTimeout(400);
    await openStoffCard(a.pg);
    let c = await karte(a.pg, "Karte nach „Übernehmen“");
    if (c.e.chosen.join() !== k.stoff.join()) err(`angehakt ${c.e.chosen.join(", ")} statt des Vorschlags`);
    if (norm(await text(a.pg, "#stLkInfo")) !== norm(k1)) err(`K1: „${norm(await text(a.pg, "#stLkInfo"))}“ statt „${k1}“`);
    await miss(a.pg, "#stLkInfo, #stLk, #pStoff .st-lk-mark", "Karte K1");
    await a.pg.click(`#pStoff [data-st-id="${weg.id}"]`); await a.pg.waitForTimeout(250);
    c = await karte(a.pg, "Karte nach einem Häkchen");
    if (norm(await text(a.pg, "#stLkInfo")) !== norm(k2)) err(`K2: „${norm(await text(a.pg, "#stLkInfo"))}“ statt „${k2}“`);
    await miss(a.pg, "#stLkInfo, #stLk, #pStoff .st-lk-mark", "Karte K2");
    const hoch = await a.pg.evaluate(() => ["#stLkInfo", "#stLk"].map((x) => Math.round(document.querySelector(x).getBoundingClientRect().height)));
    await a.pg.click("#stLk"); await a.pg.waitForTimeout(300);
    c = await karte(a.pg, "Karte nach #stLk");
    if (norm(await text(a.pg, "#stLkInfo")) !== norm(k1)) err(`nach #stLk: „${norm(await text(a.pg, "#stLkInfo"))}“ statt K1`);
    if (c.e.chosen.join() !== k.stoff.join()) err("nach #stLk ist nicht der Vorschlag angehakt");
    if ((await a.pg.evaluate("document.activeElement && document.activeElement.id")) !== "stLk") err("Fokus nach #stLk nicht auf dem Knopf");
    await miss(a.pg, "#stLkInfo, #stLk, #pStoff .st-lk-mark", "Karte nach #stLk");
    info.push(`Karte K2: #stLkInfo ${hoch[0]} px, #stLk ${hoch[1]} px hoch`);

    /* 3. „Nicht übernehmen“ */
    const n = await neu();
    await n.pg.goto(link);
    if (!(await appear(n.pg, "#klasseDialog"))) throw new Error("kein Dialog (Nicht übernehmen)");
    await n.pg.click("#klasseNo"); await n.pg.waitForTimeout(300);
    await openStoffCard(n.pg);
    const cn = await karte(n.pg, "„Nicht übernehmen“");
    if (cn.e.chosen.length || cn.c.levels.some((l) => l.checked)) err(`„Nicht übernehmen“: angehakt ${cn.e.chosen.join(", ")}`);
    if (cn.e.lk || cn.c.lkBtn || cn.c.lkInfo !== null) err("„Nicht übernehmen“: Zeile oder Knopf zum Vorschlag");
    const kl = await n.pg.evaluate(() => { try { const v = localStorage.getItem("notenheld.v2"); return v === null ? null : JSON.parse(v).klasse; } catch { return "unlesbar"; } });
    if (kl !== null && kl !== undefined) err(`„Nicht übernehmen“: Jahrgang gespeichert (${JSON.stringify(kl)})`);
    await n.ctx.close();

    /* 4. #klasse=keine im Kontext aus 2 */
    await a.pg.evaluate(() => { location.hash = "#klasse=keine"; });
    if (!(await appear(a.pg, "#klasseDialog"))) throw new Error("kein Dialog bei #klasse=keine");
    klasseDialogDiff({ what: "", zusatz: STOFF_NOTE_ENTFAELLT, bisher: klasseText(k) }, await a.pg.evaluate(KLASSE_DIALOG)).forEach((x) => err(`Dialog „Jahrgang entfernen?“: ${x}`));
    await miss(a.pg, "#klasseDialog", "Dialog „Jahrgang entfernen?“");
    await a.pg.click("#klasseYes"); await a.pg.waitForTimeout(400);
    await openStoffCard(a.pg);
    const ck = await karte(a.pg, "nach „Entfernen“");
    if (ck.c.lkBtn || ck.c.lkInfo !== null) err("nach „Entfernen“: Zeile oder Knopf zum Vorschlag");
    if (ck.e.chosen.join() !== k.stoff.join()) err(`nach „Entfernen“: Auswahl ${ck.e.chosen.join(", ")} statt der bisherigen`);
    await a.ctx.close();
  } catch (e) {
    err(`Abbruch: ${e.message.split("\n")[0]}`);
  }
  await browser.close();
  return { errs, info };
}

// Welle 15 H, Teil 5 und 6 (je Motor einmal): Breite der Seite „Für Lehrkräfte“ und Knöpfe der Probe-Dialoge
async function lehrkraftUndDialoge(name) {
  const errs = [], info = [];
  const err = (x) => errs.push(`${name}: ${x}`);
  let browser;
  try { browser = await pw[name].launch(); } catch (e) { return { errs: [`${name}: Motor nicht startbar (${e.message.split("\n")[0]})`], info }; }
  const neu = async (width, height, state) => {
    const ctx = await browser.newContext({ viewport: { width, height }, serviceWorkers: "block" });
    if (state) await ctx.addInitScript(SEED_STATE, { key: KEY, state: JSON.stringify(state) });
    const pg = await ctx.newPage();
    pg.on("pageerror", (e) => err(`${width} × ${height}: Seitenfehler: ${e}`));
    pg.on("console", (m) => { if (m.type() === "error") err(`${width} × ${height}: Konsole: ${m.text()}`); });
    return { ctx, pg };
  };
  const appear = (pg, sel) => pg.waitForSelector(sel, { state: "visible", timeout: 15000 }).then(() => true, () => false);
  const breite = (pg) => pg.evaluate(() => ({ sw: document.documentElement.scrollWidth, w: innerWidth }));
  try {
    /* 5. Seite „Für Lehrkräfte“: Voreinstellung und längste Auswahl je Paket (Jahrgang 13, MuG, eigenDran, Tonarten bis
       zum größten Wert, seit Welle Kadenz dazu alle Stufen der Karte „Vorschlag zum Wiederholen“ angehakt) */
    const lang = eigenDran(13, "mug");
    const gemessen = [];
    for (const width of LK_BREITEN) {
      const t = await neu(width, 800);
      await t.pg.goto(BASE); await t.pg.waitForTimeout(300);
      await t.pg.goto(BASE + "#lehrkraft");
      if (!(await appear(t.pg, "#tDran select[data-pack]"))) throw new Error(`${width} px: Seite „Für Lehrkräfte“ ohne Auswahlfelder`);
      const b0 = await breite(t.pg);
      if (b0.sw > b0.w) err(`Seite „Für Lehrkräfte“ ${width} px, Voreinstellung: ${b0.sw} px breit`);
      await t.pg.selectOption("#tJahrgang", "13"); await t.pg.check("#tMug");
      for (const p of PACKS) await t.pg.selectOption(`#tDran select[data-pack="${p.id}"]`, String(lang[p.id]));
      await t.pg.selectOption("#tVz", String(VZ_WERTE.at(-1))); await t.pg.waitForTimeout(150);
      // alle Pakete der Karte „Vorschlag zum Wiederholen“ aufklappen und je Paket „alle“ anhaken (wie ueberlauf.mjs)
      const auf = t.pg.locator("#tStoff .st-details");
      for (let i = 0; i < await auf.count(); i++) {
        if (!(await auf.nth(i).evaluate((x) => x.open))) { await t.pg.locator("#tStoff .st-details > summary").nth(i).click(); await t.pg.waitForTimeout(40); }
      }
      const alle = t.pg.locator("#tStoff [data-lk-all]");
      for (let i = 0; i < await alle.count(); i++) if (!(await alle.nth(i).isChecked())) { await alle.nth(i).click(); await t.pg.waitForTimeout(40); }
      await t.pg.waitForTimeout(150);
      // die Breite b1 gilt nur mit allen Paketen offen (Gegenprobe B2 nach AP 7a: ohne Aufklappen blieb es grün)
      const zu = await t.pg.locator("#tStoff .st-details:not([open])").count();
      if (zu) err(`Seite „Für Lehrkräfte“ ${width} px, längste Auswahl: ${zu} Pakete der Karte „Vorschlag zum Wiederholen“ zugeklappt`);
      const haken = await t.pg.evaluate(() => [...document.querySelectorAll("#tStoff [data-lk-id]")].filter((c) => c.checked).map((c) => c.dataset.lkId));
      if (haken.join() !== STOFF_IDS.join()) err(`Seite „Für Lehrkräfte“ ${width} px, längste Auswahl: ${haken.length} Häkchen statt ${STOFF_IDS.length}`);
      const lnk = norm(await t.pg.evaluate(() => document.querySelector("#tLink").textContent));
      const kl = parseLink(lnk.slice(lnk.indexOf("#")), PACKS);
      if (!kl || (kl.stoff || []).join() !== STOFF_IDS.join()) err(`Seite „Für Lehrkräfte“ ${width} px, längste Auswahl: Link ohne alle ${STOFF_IDS.length} Stufen (${lnk})`);
      const b1 = await breite(t.pg);
      if (b1.sw > b1.w) err(`Seite „Für Lehrkräfte“ ${width} px, längste Auswahl: ${b1.sw} px breit`);
      const m = await t.pg.evaluate(MISS, "#view-lehrkraft .card");
      if (m.raus.length) err(`Seite „Für Lehrkräfte“ ${width} px: ragt hinaus – ${m.raus.slice(0, 5).join("; ")}`);
      gemessen.push(`${width}→${b0.sw}/${b1.sw}`);
      if (width === LK_BREITEN[0]) info.push(`längste Auswahl mit ${haken.length} Häkchen, Link ${lnk.length} Zeichen`);
      await t.ctx.close();
    }
    info.push(`Lehrkraft-Seite scrollWidth (Voreinstellung/längste Auswahl) ${gemessen.join(", ")}`);

    /* 6. Probe-Dialoge bei kleinem Fenster */
    const P = vorschlagProbe(BASE);
    const rollen = [];
    for (const [width, height] of DIALOG_FENSTER) for (const d of P.dialoge) {
      const t = await neu(width, height, d.s);
      await t.pg.goto(BASE + d.hash);
      if (!(await appear(t.pg, "#klasseDialog"))) { err(`${width} × ${height}, Dialog „${d.name}“: nicht offen`); await t.ctx.close(); continue; }
      klasseDialogDiff(d, await t.pg.evaluate(KLASSE_DIALOG)).forEach((x) => err(`${width} × ${height}, Dialog „${d.name}“: ${x}`));
      const m = await t.pg.evaluate(DIALOG_KNOEPFE, "#klasseDialog");
      dialogKnoepfeDiff(m).forEach((x) => err(`${width} × ${height}, Dialog „${d.name}“: ${x}`));
      if (m && m.rollt) rollen.push(`${width} × ${height} „${d.name}“`);
      await t.ctx.close();
    }
    // Selbstprüfung: die Prüfung zeigt nur etwas, wenn mindestens ein Probe-Dialog im kleinsten Fenster rollt
    const [kw, kh] = DIALOG_FENSTER[0];
    if (!rollen.some((x) => x.startsWith(`${kw} × ${kh} `))) throw new Error(`kein Probe-Dialog rollt bei ${kw} × ${kh} – die Prüfung der Knöpfe zeigt nichts`);
    info.push(`${P.dialoge.length} Probe-Dialoge × ${DIALOG_FENSTER.length} Fenster, davon rollen ${rollen.length}: ${rollen.join("; ")}`);
  } catch (e) {
    err(`Abbruch: ${e.message.split("\n")[0]}`);
  }
  await browser.close();
  return { errs, info };
}

let bad = 0;
for (const name of MOTOREN) for (const w of BREITEN) {
  const r = await lauf(name, w);
  console.log(`${name} ${w} × ${FENSTER[w] || 800}: ${r.errs.length ? `${r.errs.length} Abweichungen` : "in Ordnung"}${r.info.length ? ` – ${r.info.join("; ")}` : ""}`);
  r.errs.slice(0, 15).forEach((x) => console.log(`  Fehler: ${x}`));
  bad += r.errs.length;
}
for (const name of MOTOREN) {
  const r = await lehrkraftUndDialoge(name);
  console.log(`${name} Lehrkraft-Seite ${LK_BREITEN.join("/")} px und Dialoge ${DIALOG_FENSTER.map((f) => f.join(" × ")).join(", ")}: ${r.errs.length ? `${r.errs.length} Abweichungen` : "in Ordnung"}${r.info.length ? ` – ${r.info.join("; ")}` : ""}`);
  r.errs.slice(0, 20).forEach((x) => console.log(`  Fehler: ${x}`));
  bad += r.errs.length;
}
console.log(`vorschlag.mjs: ${MOTOREN.length} Motoren × ${BREITEN.length} Breiten, dazu je Motor Lehrkraft-Seite und Dialoge (Welle 15 H), ${bad} Abweichungen`);
process.exit(bad ? 1 : 0);
