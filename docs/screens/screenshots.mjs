// Screenshots der sechs Bereiche (seit Welle 15 G mit „Sichern“), hell und dunkel, für README und Release.
//
// Playwright ist KEINE Abhängigkeit der App (package.json bleibt ohne dependencies).
// Es muss nur für dieses Skript verfügbar sein, z. B. global installiert:
//   npm install -g playwright && npx playwright install chromium
//
// Aufruf aus dem Projektordner, während ein Server läuft:
//   python3 -m http.server 8080 &
//   node docs/screens/screenshots.mjs            (oder: BASE=http://localhost:8080/ node …)
//
// Ergebnis: docs/screens/<bereich>-hell.png und <bereich>-dunkel.png (OUT=/anderer/ordner für eine Probe, ohne die
// Bilder im Repo zu ersetzen)
// Seit Welle 11 (Schritt 13): feste Uhr (page.clock.setFixedTime, 26.11.2026 in Europe/Berlin) und fester Zufall,
// Stand mit Jahrgang 6 (über den Link der Lehrkraft) und zwei fälligen Stufen (Karte „Heute“: „Wiederholen“).
// Seit Welle 12 (Schritt 6): „Noten lesen“ mit 15 Stufen – Stufe 1 und 2 haben Hilfen und kommen nicht in den
// Kasten; fällig sind deshalb Noten lesen 3 und Notenwerte 3 (Stufen ohne Hilfen, geprüft gegen PACKS).
// Seit Welle 13, Schritt 7 (Regel in CLAUDE.md): die Stufen kommen aus PACKS (die ersten vier von „Noten lesen“, die
// ersten drei von „Notenwerte“), fällig ist je Paket die erste davon ohne Hilfen – keine IDs von Hand.
// Seit Welle 14, AP 6: Hörprobe (Ersatz-AudioContext aus spiel.mjs, es klingt nichts); der Stand hat den Ton aus, die
// Stufe im Bild „Üben“ darf deshalb keine Hörstufe sein (geprüft über level.hear, sonst Abbruch), und der Stand
// enthält keine Hörstufe im Kasten (die Runde „Wiederholen“ ließe sie bei Ton aus weg).
// Seit Welle „Hören 2“, AP 6a: Die Bilder „Lernen“ und „Start“ zeigen die Reiterleiste bzw. die Paketliste. Vor dem Bild
// wird geprüft, dass die Seite genau die Reiter aus LEARN_TABS in dieser Reihenfolge bzw. jedes Paket aus PACKS trägt
// (mit Jahrgang steht ein Paket in mehreren Abschnitten; sonst Abbruch); wie viele davon im Bild ganz zu sehen sind,
// steht in der Ausgabe (Reiterleiste und Startseite rollen).
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadPlaywright, launch, BASE, KEY, SEED_STATE, SEED_RANDOM, packById, hoerprobe } from "./spiel.mjs";
import { fresh, addDays, starsFor } from "../../src/store.js";
import { dranFor } from "../../src/klasse.js";
import { PACKS } from "../../src/packs/index.js";
import { inBox } from "../../src/repeat.js";
import { LEARN_TABS } from "../../src/views/learn.js";

const playwright = loadPlaywright();
const OUT = process.env.OUT || dirname(fileURLToPath(import.meta.url));
const HEUTE = "2026-11-26";
const UHR = new Date("2026-11-26T16:00:00+01:00");
const d = (n) => addDays(HEUTE, n);

// Plausibler Fortschritt nach ein paar Tagen Üben (Form wie fresh() in src/store.js, mit allen Markern der
// Umstellungen). Sterne folgen starsFor: 9 richtig = 3 Sterne, 8 = 2, 6 = 1.
// Erfundene Runden je Stufe: [beste Runde, Runden, vor wie vielen Tagen]; Sterne nach starsFor
const lv = ([best, played, ago]) => ({ stars: starsFor(best), best, played, last: best, day: d(-ago) });
const NOTEN = packById("noten").levels.slice(0, 4), NW = packById("notenwerte").levels.slice(0, 3);
const RUNDEN_NOTEN = [[9, 3, 5], [8, 2, 4], [9, 1, 1], [6, 1, 1]], RUNDEN_NW = [[8, 1, 4], [8, 1, 4], [9, 1, 1]];
// je Paket die erste gespielte Stufe ohne Hilfen (Fach 1, gestern geschafft, heute fällig)
const FAELLIG = [NOTEN, NW].map((ls) => {
  const l = ls.find(inBox);
  if (!l) throw new Error("screenshots.mjs: keine gespielte Stufe ohne Hilfen in " + ls.map((x) => x.id).join(", "));
  return l.id;
});
const STATE = {
  ...fresh(),
  xp: 640, dayStreak: 3, lastDay: d(-1),
  levels: Object.fromEntries([...NOTEN.map((l, i) => [l.id, lv(RUNDEN_NOTEN[i])]), ...NW.map((l, i) => [l.id, lv(RUNDEN_NW[i])])]),
  notes: {
    "F (f'', Violin)": { ok: 5, bad: 3 },
    "C (c'', Violin)": { ok: 6, bad: 2 },
    "H (h', Violin)": { ok: 7, bad: 1 },
  },
  answered: 70, correct: 56, bestCombo: 9, blitzRecord: 18,
  unlockAll: false, muted: true, input: "letters", current: NOTEN[0].id,
  // Karteikasten: Noten lesen 3 und Notenwerte 3 (FAELLIG), gestern geschafft (Fach 1), sind heute wieder dran
  rep: Object.fromEntries(FAELLIG.map((id) => [id, { fach: 1, faellig: HEUTE, zuletzt: d(-1) }])),
  klasse: { jahrgang: 6, zweig: null, dran: dranFor(6) },
};

// Nur Stufen, die es gibt; im Kasten nur Stufen ohne Hilfen (sonst zeigte das Bild einen Stand, den die App nie anlegt)
const LEVEL = Object.fromEntries(PACKS.flatMap((p) => p.levels.map((l) => [l.id, l])));
for (const id of [...Object.keys(STATE.levels), STATE.current]) if (!LEVEL[id]) throw new Error(`screenshots.mjs: Stufe ${id} gibt es nicht`);
for (const id of Object.keys(STATE.rep)) if (!inBox(LEVEL[id])) throw new Error(`screenshots.mjs: ${id} hat Hilfen und gehört nicht in den Kasten`);
// Bild „Üben“ startet die Runde von STATE.current bei Ton aus: eine Hörstufe zeigte dort nur „Ton einschalten und starten“
for (const id of [STATE.current, ...Object.keys(STATE.rep)]) if (LEVEL[id].hear) throw new Error(`screenshots.mjs: ${id} ist eine Hörstufe (Stand mit Ton aus)`);

// läuft in der Seite: Kennungen der Elemente sel (Attribut attr) in ihrer Reihenfolge und wie viele davon ganz im
// Fenster liegen
const LISTE = ([sel, attr]) => {
  const els = [...document.querySelectorAll(sel)];
  const ganz = els.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight; });
  return { ids: els.map((e) => e.getAttribute(attr)), ganz: ganz.length };
};
// Welle „Hören 2“, AP 6a: Reiter bzw. Pakete wie im Code, sonst Abbruch; die Zahl im Bild in die Ausgabe. jedes: jede
// Kennung aus soll mindestens einmal und keine andere (Pakete), sonst genau soll in dieser Reihenfolge (Reiter)
const liste = (was, sel, attr, soll, jedes = false) => async (page) => {
  const r = await page.evaluate(LISTE, [sel, attr]);
  const ist = jedes ? soll.filter((id) => r.ids.includes(id)).concat(r.ids.filter((id) => !soll.includes(id))) : r.ids;
  if (ist.join() !== soll.join()) throw new Error(`screenshots.mjs: ${was} ${r.ids.join(", ")} statt ${soll.join(", ")}`);
  console.log(`${was}: ${r.ids.length} auf der Seite, ${r.ganz} ganz im Bild`);
};
// Je Bereich: Tab anklicken, dann optional weitere Schritte
const SHOTS = [
  { name: "start", view: "home", after: liste("Pakete der Startseite", "#levelList details.pack[data-pack]", "data-pack", PACKS.map((p) => p.id), true) },
  { name: "ueben", view: "practice", after: async (page) => { await page.click("#pStart"); await page.waitForSelector("#pPlay:not([hidden])"); } },
  { name: "lernen", view: "learn", after: liste("Reiter in „Lernen“", "#lTabs [role=tab]", "data-tab", LEARN_TABS.map((t) => t.id)) },
  { name: "blitz", view: "blitz" },
  { name: "statistik", view: "stats" },
  // Welle 15 G: sechster Reiter „Sichern“ (Karte „Fortschritt sichern“)
  { name: "sichern", view: "sichern" },
];

const browser = await launch(playwright);
for (const [scheme, suffix] of [["light", "hell"], ["dark", "dunkel"]]) {
  const context = await browser.newContext({
    viewport: { width: 420, height: 860 }, deviceScaleFactor: 2, colorScheme: scheme,
    serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin",
  });
  await context.addInitScript(SEED_RANDOM, 3);
  await hoerprobe(context);
  await context.addInitScript(SEED_STATE, { key: KEY, state: JSON.stringify(STATE) });
  const page = await context.newPage();
  await page.clock.setFixedTime(UHR);
  await page.goto(BASE);
  await page.evaluate(() => document.fonts.ready);
  for (const shot of SHOTS) {
    await page.click(`.tab[data-view="${shot.view}"]`);
    if (shot.after) await shot.after(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    const file = join(OUT, `${shot.name}-${suffix}.png`);
    await page.screenshot({ path: file });
    console.log("gespeichert:", file);
  }
  await context.close();
}
await browser.close();
