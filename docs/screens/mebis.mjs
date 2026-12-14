// mebis-Lernpaket im Browser (Welle 15 F, AP 4): der ganze Weg der Lehrkraft und der Schülerin, in jedem Motor, den
// Playwright hier hat (Chromium, WebKit, Gecko; Entscheidung Sandra 10.12.2026, Punkt 16). Je Motor:
//   1. Seite „Für Lehrkräfte“ (Jahrgang 6, Musisches Gymnasium: data-klasse mit „&“) → „Als mebis-Lernpaket
//      herunterladen“ → Download-Ereignis von Playwright; Dateiname und Meldung wie src/mebis-paket.js/lehrkraft.js.
//   2. python3 -m zipfile -t, entpacken; Dateien = imsmanifest.xml + PAKET_DATEIEN, index.html mit der Marke des
//      mebis-Modus und dem Jahrgang (klasseWert).
//   3. Ersatz-Moodle-Rahmen (rahmen.html, wird hier geschrieben): API_1484_11 im Speicher, Grenze 64.000 Zeichen für
//      cmi.suspend_data (406 darüber), 403 für ein nie gesetztes Element, 103 bei zweitem Initialize; der Rahmen
//      zeichnet jeden Aufruf auf. Paket im iframe, Rahmen und Paket vom selben Ursprung (eigener kleiner Server hier).
//   4. Erster Start (leer): Frage „Jahrgang übernehmen?“ → Übernehmen, eine Runde, Statistik (Jahrgangszeile) und
//      „Sichern“ (mebis-Text der Karte; seit Welle 15 G eigener Reiter), iframe neu laden → Stand zurück, cmi.exit = suspend, Terminate, nur die drei Elemente,
//      cmi.suspend_data im Sicherungsformat (in Node mit scorm.liesWert gelesen).
//   5. „Zweites Gerät“: neuer Kontext, neuer Rahmen mit den Daten aus 4 → Stand zurück; dabei 320 und 420 px ohne
//      Überlauf im Rahmen (Startseite, Startkarte, Aufgabe, Lernen, Statistik, Sichern).
//   6. Großer Stand (Sicherungstext > 64.000 Zeichen) als „z1:“ → gelesen, eine Runde, nach der Entprellung wieder als
//      „z1:“ geschrieben, Rundweg in Node.
//   7. Manipulierte cmi.suspend_data (unlesbar, „z1:“ kaputt, neuere Version) und ohne Rahmen (keine API): Leiste mit
//      dem Text aus MEBIS_LEISTE (aus dem Paket selbst gelesen), eine Runde, Neuladen → nichts geschrieben, Wert
//      unverändert, cmi.exit gesetzt, Karte „Fortschritt sichern“ ohne Text; Leiste bei 320 px ohne Überbreite.
//   In jedem Kontext: localStorage bleibt leer (Rahmen und Paket), kein Service Worker, keine Fehler auf der Konsole.
// Ohne die localStorage-Helfer aus spiel.mjs (SEED_STATE, CUR, answerQuestion, playRound lesen localStorage): die Stufe
// der laufenden Aufgabe kommt hier aus der Kopfzeile der Übung und PACKS (CUR_MEBIS), beantwortet wird mit PICK.
//
// Aufruf bei laufendem Server der App (BASE wie in spiel.mjs):
//   python3 -m http.server 8080 &
//   node docs/screens/mebis.mjs                 (ENGINE=webkit oder ENGINE=chromium,firefox; KEEP=1 behält den Ordner)
// Ende mit Code 1, wenn in einem vorhandenen Motor etwas nicht stimmt. Ein Motor, den Playwright nicht hat, wird
// genannt („nicht installiert“), zählt aber nicht als Fehler.
import { createServer } from "node:http";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync, readdirSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, normalize, extname, relative } from "node:path";
import { loadPlaywright, BASE, PICK, goOn, unguarded, vis } from "./spiel.mjs";
import { PACKS } from "../../src/packs/index.js";
import { fresh } from "../../src/store.js";
import { boxIds, stoffOf } from "../../src/repeat.js";
import { backupText, SICHERUNG_FORMAT } from "../../src/sicherung.js";
import { kodiere, liesWert, Z1, SUSPEND_MAX } from "../../src/scorm.js";
import { parseLink, klasseText, sameKlasse, stoffWaehlbar } from "../../src/klasse.js";
import { PAKET_DATEIEN, imPaket, klasseWert, paketName, attr } from "../../src/mebis-paket.js";
import { MEBIS_ERSTELLT } from "../../src/views/lehrkraft.js";
import { SICHERN_TEXT_MEBIS } from "../../src/views/sichern.js";

const pw = loadPlaywright();
const MOTOREN = (process.env.ENGINE || "chromium,webkit,firefox").split(",").map((m) => m.trim()).filter(Boolean);
const BOX = boxIds(PACKS);
const ELEMENTE = ["cmi.suspend_data", "cmi.exit", "cmi.completion_status"];
const JAHRGANG = "6"; // mit Musischem Gymnasium: data-klasse enthält „&“ (Attribut-escaped im Paket)
// Welle 15 E, AP 4 (PLAN Abschnitt 6: „mebis.mjs … Paket mit Vorschlag“): auf der Seite „Für Lehrkräfte“ dazu „alle“ im
// ersten Paket mit Stufen ohne Hilfen (aus PACKS) – das Paket trägt den Vorschlag, nach „Übernehmen“ ist er angehakt
const VORSCHLAG_PAKET = PACKS.find((p) => stoffWaehlbar(p).length);
const VORSCHLAG = stoffWaehlbar(VORSCHLAG_PAKET).map((l) => l.id);

/* ---------- Ersatz-Moodle-Rahmen ---------- */

// Läuft im Rahmen: API_1484_11 im Speicher. __start(daten) setzt die Elemente (cmi.suspend_data fehlt → 403 beim Lesen,
// wie bei einem nie geschriebenen Element) und lädt das Paket in den iframe. __log zeichnet jeden Aufruf auf (bei
// SetValue nur die Länge), __daten ist der Speicher von „mebis“.
const RAHMEN = `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><title>Ersatz-Moodle</title><link rel="icon" href="data:,"></head>
<body style="margin:0">
<script>
window.__log = [];
window.__daten = {};
let code = "0", gestartet = false;
window.API_1484_11 = {
  Initialize(p) { __log.push(["Initialize"]); if (gestartet) { code = "103"; return "false"; } gestartet = true; code = "0"; return "true"; },
  GetValue(el) { __log.push(["GetValue", el]); if (!gestartet) { code = "122"; return ""; } if (!(el in __daten)) { code = "403"; return ""; } code = "0"; return __daten[el]; },
  SetValue(el, v) {
    __log.push(["SetValue", el, String(v).length]);
    if (!gestartet) { code = "132"; return "false"; }
    if (el === "cmi.suspend_data" && String(v).length > ${SUSPEND_MAX}) { code = "406"; return "false"; }
    __daten[el] = String(v); code = "0"; return "true";
  },
  Commit() { __log.push(["Commit"]); if (!gestartet) { code = "142"; return "false"; } code = "0"; return "true"; },
  Terminate() { __log.push(["Terminate"]); gestartet = false; code = "0"; return "true"; },
  GetLastError() { return code; }, GetErrorString() { return ""; }, GetDiagnostic() { return ""; },
};
window.__start = (daten) => {
  window.__daten = Object.assign({ "cmi.exit": "", "cmi.completion_status": "not attempted" }, daten || {});
  document.querySelector("#sco").src = "paket/index.html";
};
</script>
<iframe id="sco" title="Notenheld" style="display:block;width:100%;height:100vh;border:0"></iframe>
</body></html>
`;

const TYPEN = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".woff2": "font/woff2", ".png": "image/png", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml",
  ".webmanifest": "application/manifest+json", ".json": "application/json" };

// Kleiner Server für Rahmen und entpacktes Paket (ein Ursprung, wie in mebis: Rahmen und Paket kommen vom selben Server)
async function server(wurzel) {
  const s = createServer((req, res) => {
    const pfad = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^[/\\]+/, "");
    const datei = join(wurzel, pfad);
    if (relative(wurzel, datei).startsWith("..")) { res.writeHead(403); res.end(); return; }
    try {
      const daten = readFileSync(datei);
      res.writeHead(200, { "Content-Type": TYPEN[extname(datei)] || "application/octet-stream", "Cache-Control": "no-store" });
      res.end(daten);
    } catch { res.writeHead(404); res.end(); }
  });
  await new Promise((fertig) => s.listen(0, "127.0.0.1", fertig));
  return { url: `http://127.0.0.1:${s.address().port}/`, schliessen: () => new Promise((f) => s.close(f)) };
}

/* ---------- in der Seite ---------- */

// läuft im Paket: aktuelle Aufgabe und ihre Stufe für PICK (window.__q, __lv, __e). Ohne localStorage: in der
// gemischten Runde q.from, sonst die Stufe aus der Kopfzeile der Übung (#pLevelNo, #pLevelTitle) – genau eine Stufe aus
// PACKS muss passen (Titel ohne weiche Trennzeichen und Leerraum verglichen).
const CUR_MEBIS = async () => {
  const e = await import("./src/engine.js");
  const q = e.currentQuestion();
  if (!q) return false;
  let l = q.from;
  if (!l) {
    const { PACKS } = await import("./src/packs/index.js");
    const norm = (t) => String(t || "").replace(/­/g, "").replace(/\s+/g, " ").trim();
    const titel = norm(document.querySelector("#pLevelTitle").textContent);
    const nr = (document.querySelector("#pLevelNo").textContent.match(/\d+/) || [""])[0];
    const treffer = PACKS.flatMap((p) => p.levels).filter((x) => norm(x.title) === titel && String(x.no) === nr);
    if (treffer.length !== 1) return { fehler: `Stufe „${titel}“ (Nr. ${nr}) passt zu ${treffer.length} Stufen` };
    l = treffer[0];
  }
  window.__q = q; window.__lv = l; window.__e = e;
  return { id: l.id, steps: q.steps ? q.steps.length : 1, hear: e.isHear(l) };
};

// läuft im Paket: Schritt fertig gewechselt (wie STEP_READY in spiel.mjs)
const STEP_READY = () => !document.querySelector("#pAnswers .btn.ok, #pAnswers .btn.bad, #pPiano .ok, #pPiano .bad")
  && !/\b(ok|bad)\b/.test(document.querySelector("#pFeedback").className);

// läuft im Paket: was über den Rand des Fensters ragt (nicht in waagrecht scrollenden oder abschneidenden Behältern,
// nicht innerhalb von SVG), dazu die Breite der Seite
const UEBERLAUF = () => {
  const w = document.documentElement.clientWidth;
  const gehalten = (el) => {
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      const o = getComputedStyle(a).overflowX;
      if (o === "auto" || o === "scroll" || o === "hidden" || o === "clip") return true;
    }
    return false;
  };
  const raus = [];
  for (const el of document.querySelectorAll("body *")) {
    if (el.closest("svg") && el.tagName.toLowerCase() !== "svg") continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    if ((r.right > w + 0.5 || r.left < -0.5) && !gehalten(el)) raus.push(`${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}.${[...el.classList].join(".")} ${Math.round(r.left)}…${Math.round(r.right)}`);
  }
  return { breite: w, seite: document.documentElement.scrollWidth, raus: raus.slice(0, 5), anzahl: raus.length };
};

/* ---------- Ablauf je Motor ---------- */

async function motor(name) {
  const fehler = [];
  const zeilen = [];
  const ok = (b, t) => { zeilen.push(`${b ? "ok    " : "FEHLER"} ${t}`); if (!b) fehler.push(t); return b; };
  let browser;
  try {
    browser = await pw[name].launch(name === "chromium" && process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  } catch (e) {
    return { name, fehlt: e.message.split("\n")[0] };
  }
  const version = browser.version();
  const ordner = mkdtempSync(join(tmpdir(), `notenheld-mebis-${name}-`));
  let srv = null;
  const kontexte = [];
  // Kontext mit Fehlerprotokoll; am Ende jedes Kontexts: localStorage leer, kein Service Worker, keine Fehler
  const neu = async (breite, mehr = {}) => {
    const ctx = await browser.newContext({ viewport: { width: breite, height: 800 }, locale: "de-DE", ...mehr });
    const pg = await ctx.newPage();
    const kons = [];
    pg.on("pageerror", (e) => kons.push(String(e)));
    pg.on("console", (m) => { if (m.type() === "error") kons.push(m.text()); });
    kontexte.push(ctx);
    return { ctx, pg, kons };
  };
  const schluss = async ({ ctx, pg, kons }, was, f = null) => {
    const rahmenLs = await pg.evaluate(() => localStorage.length).catch(() => -1);
    const paketLs = f ? await f.evaluate(() => localStorage.length).catch(() => -1) : rahmenLs;
    ok(rahmenLs === 0 && paketLs === 0, `${was}: localStorage leer (Rahmen ${rahmenLs}, Paket ${paketLs})`);
    if (f) {
      const sw = await f.evaluate(async () => (navigator.serviceWorker ? (await navigator.serviceWorker.getRegistrations()).length : 0)).catch(() => -1);
      ok(sw === 0, `${was}: kein Service Worker (${sw})`);
    }
    ok(kons.length === 0, `${was}: Konsole ohne Fehler${kons.length ? ` – ${kons.slice(0, 3).join(" | ")}` : ""}`);
    await ctx.close();
  };
  // Paket im Rahmen: warten, bis die App steht (Startseite gezeichnet); alt = Kennzeichen der vorigen Seite
  const paketFrame = async (pg, url = /paket\/index\.html/) => {
    let f = null;
    for (let i = 0; i < 100 && !f; i++) { f = pg.frame({ url }); if (!f) await pg.waitForTimeout(100); }
    if (!f) throw new Error("Paket im Rahmen nicht gefunden");
    await f.waitForFunction(() => !window.__alt && document.querySelector("#xpVal") && document.querySelector("#homeContinue"), null, { timeout: 15000 });
    await f.waitForTimeout(900);
    return f;
  };
  const neuLaden = async (pg, f) => {
    await f.evaluate(() => { window.__alt = 1; setTimeout(() => location.reload(), 0); });
    await pg.waitForTimeout(400);
    return paketFrame(pg);
  };
  const rahmen = (pg, daten) => pg.evaluate((d) => window.__start(d), daten);
  const daten = (pg) => pg.evaluate(() => ({ daten: { ...window.__daten }, log: window.__log.slice() }));
  const leiste = (f) => f.evaluate(() => ({ sichtbar: !document.querySelector("#mebisBar").hidden, text: document.querySelector("#mebisBarText").textContent }));
  const leisteTexte = (f) => f.evaluate(async () => ({ ...(await import("./src/app.js")).MEBIS_LEISTE }));
  const dialogZu = async (f, ja) => {
    if (await f.evaluate(() => document.querySelector("#klasseDialog").open)) { await f.click(ja ? "#klasseYes" : "#klasseNo"); await f.waitForTimeout(300); return true; }
    return false;
  };
  const xp = (f) => f.textContent("#xpVal").then((t) => +t);

  // Runde spielen: Weiter üben → Runde starten → alle Aufgaben richtig (PICK aus spiel.mjs); gibt die Zahl der Aufgaben
  const runde = async (f, was) => {
    if (await vis(f, "#mebisBarClose")) await f.click("#mebisBarClose");
    await f.click('.tab[data-view="home"]'); await f.waitForTimeout(200);
    await f.click("#homeContinue"); await f.waitForTimeout(300);
    await f.click("#pStart"); await f.waitForSelector("#pPlay:not([hidden])"); await f.waitForTimeout(250);
    let n = 0;
    for (let k = 0; k < 14 && !(await vis(f, "#pResult")); k++) {
      const info = await f.evaluate(CUR_MEBIS);
      if (!info) break;
      if (info.fehler) { ok(false, `${was}: ${info.fehler}`); return n; }
      if (info.hear) { ok(false, `${was}: Hörstufe ${info.id} – dieses Skript spielt keine Hörstufen`); return n; }
      for (let s = 0; s < info.steps; s++) {
        const p = await f.evaluate(PICK, [true, s]);
        if (p.i < 0) { ok(false, `${was}: ${info.id} kein richtiger Knopf in Schritt ${s + 1}`); return n; }
        await f.locator(p.sel).nth(p.i).click(); await f.waitForTimeout(200);
        if (s < info.steps - 1) {
          if (await vis(f, "#pNext")) await f.click("#pNext");
          else await f.waitForFunction(STEP_READY, null, { timeout: 4000 }).catch(() => ok(false, `${was}: ${info.id} Schritt ${s + 2} kam nicht`));
          await f.waitForTimeout(150);
          await unguarded(f);
        }
      }
      n++;
      await goOn(f);
    }
    ok(await vis(f, "#pResult"), `${was}: Runde zu Ende (${n} Aufgaben)`);
    return n;
  };
  // Statistik (Jahrgang, „Für Lehrkräfte“) und Reiter „Sichern“ (Karte, Home-Tipp; Welle 15 G); was: Überlauf beider prüfen
  const statistik = async (f, was = null) => {
    if (await vis(f, "#mebisBarClose")) await f.click("#mebisBarClose");
    await f.click('.tab[data-view="stats"]'); await f.waitForTimeout(300);
    const st = await f.evaluate(() => ({ jahrgang: document.querySelector("#sKlasse").textContent, lehrkraft: !!document.querySelector('a[href="#lehrkraft"]')?.offsetParent,
      karteInStatistik: !!document.querySelector("#view-stats #sBackup") }));
    if (was) await ueberlauf(f, `${was}, Statistik`);
    await f.click('.tab[data-view="sichern"]'); await f.waitForTimeout(300);
    const si = await f.evaluate(() => ({ karte: document.querySelector("#sSichernText").textContent, karteSichtbar: !document.querySelector("#sSichernText").hidden,
      tipp: !!document.querySelector("#sHomeTip")?.offsetParent, knopf: !!document.querySelector("#view-sichern #sBackup")?.offsetParent }));
    if (was) await ueberlauf(f, `${was}, Sichern`);
    return { ...st, ...si };
  };
  // Stand aus cmi.suspend_data in Node lesen (derselbe Weg wie die App: scorm.liesWert → readBackup)
  const lies = (wert) => liesWert(wert, BOX, new Date());
  const nurDrei = (log) => log.filter((e) => e[1]).every((e) => ELEMENTE.includes(e[1]));
  const suspendSchreiben = (log) => log.filter((e) => e[0] === "SetValue" && e[1] === "cmi.suspend_data").length;
  const ueberlauf = async (f, was) => {
    const u = await f.evaluate(UEBERLAUF);
    ok(u.seite <= u.breite && u.anzahl === 0, `${was}: kein Überlauf (Seite ${u.seite}/${u.breite} px${u.anzahl ? `, ${u.anzahl} raus: ${u.raus.join("; ")}` : ""})`);
  };

  try {
    /* 1. Paket über die Seite „Für Lehrkräfte“ */
    const t = await neu(420, { acceptDownloads: true });
    await t.pg.goto(BASE + "#lehrkraft");
    await t.pg.waitForSelector("#tMebis");
    await t.pg.selectOption("#tJahrgang", JAHRGANG); await t.pg.check("#tMug"); await t.pg.waitForTimeout(200);
    await t.pg.click(`#tStoff [data-lk-all="${VORSCHLAG_PAKET.id}"]`); await t.pg.waitForTimeout(200);
    const link = await t.pg.textContent("#tLink");
    const k = parseLink(link.slice(link.indexOf("#")), PACKS);
    ok(!!k && k.zweig === "mug" && String(k.jahrgang) === JAHRGANG, `Einstellung aus dem Link: ${klasseText(k)}`);
    ok(!!k && (k.stoff || []).join() === VORSCHLAG.join(), `Vorschlag im Link: ${(k && k.stoff || []).length} Stufen aus „${VORSCHLAG_PAKET.title}“`);
    const [dl] = await Promise.all([t.pg.waitForEvent("download", { timeout: 20000 }), t.pg.click("#tMebis")]);
    const zipName = dl.suggestedFilename();
    ok(zipName === paketName(k, PACKS), `Download „${zipName}“ (erwartet „${paketName(k, PACKS)}“)`);
    const zip = join(ordner, zipName);
    await dl.saveAs(zip);
    await t.pg.waitForFunction(() => document.querySelector("#tMebisMsg").textContent !== "", null, { timeout: 5000 }).catch(() => {});
    ok(await t.pg.textContent("#tMebisMsg") === MEBIS_ERSTELLT(zipName), `Meldung „${await t.pg.textContent("#tMebisMsg")}“`);
    await schluss(t, "Lehrkraft-Seite (Web-Version, localStorage unberührt)");

    /* 2. ZIP prüfen und entpacken */
    let zipOk = true;
    try { execFileSync("python3", ["-m", "zipfile", "-t", zip], { stdio: "pipe" }); } catch (e) { zipOk = false; }
    ok(zipOk, "python3 -m zipfile -t");
    const paket = join(ordner, "paket");
    mkdirSync(paket);
    execFileSync("python3", ["-m", "zipfile", "-e", zip, paket]);
    const liste = (d, vor = "") => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? liste(join(d, n), `${vor}${n}/`) : [`${vor}${n}`]));
    const dateien = liste(paket).sort();
    const erwartet = ["imsmanifest.xml", ...PAKET_DATEIEN.map(imPaket)].sort();
    ok(JSON.stringify(dateien) === JSON.stringify(erwartet), `Dateien im Paket: ${dateien.length} (erwartet ${erwartet.length})`);
    const html = readFileSync(join(paket, "index.html"), "utf8");
    ok(html.includes(`<html lang="de" data-modus="mebis" data-klasse="${attr(klasseWert(k, PACKS))}">`), `index.html: data-modus="mebis", data-klasse="${attr(klasseWert(k, PACKS))}"`);
    ok(!html.includes('rel="manifest"'), "index.html ohne Manifest-Link");
    writeFileSync(join(ordner, "rahmen.html"), RAHMEN);
    srv = await server(ordner);
    const RAHMEN_URL = srv.url + "rahmen.html";

    /* 3. Erster Start (cmi.suspend_data nie gesetzt → leer), Runde, Neuladen */
    const a = await neu(320);
    await a.pg.goto(RAHMEN_URL); await rahmen(a.pg, {});
    let f = await paketFrame(a.pg);
    ok(await f.evaluate(() => document.documentElement.dataset.modus) === "mebis", "Paket im Rahmen: mebis-Modus");
    const frage = await f.evaluate(() => (document.querySelector("#klasseDialog").open ? document.querySelector("#klasseWhat").textContent : null));
    ok(frage === klasseText(k), `Frage „Einstellung übernehmen?“ mit „${frage}“`);
    await ueberlauf(f, "320 px, Frage nach dem Jahrgang");
    await dialogZu(f, true);
    ok(!(await leiste(f)).sichtbar, "leer: keine Leiste");
    const n1 = await runde(f, "erste Runde");
    const xp1 = await xp(f);
    const st1 = await statistik(f, "320 px");
    ok(st1.karte === SICHERN_TEXT_MEBIS && st1.karteSichtbar && st1.knopf, "Sichern: Karte mit dem mebis-Text");
    ok(!st1.karteInStatistik, "Statistik ohne die Karte „Fortschritt sichern“");
    ok(st1.jahrgang.includes(`Jahrgang ${JAHRGANG}`) && st1.jahrgang.endsWith("(aus dem Lernpaket deiner Lehrkraft)"), `Statistik: „${st1.jahrgang}“`);
    ok(!st1.lehrkraft && !st1.tipp, "„Für Lehrkräfte“ und Home-Tipp versteckt");
    f = await neuLaden(a.pg, f);
    ok(await xp(f) === xp1 && xp1 > 0, `Neuladen: Stand zurück (XP ${xp1} → ${await xp(f)})`);
    ok(!(await f.evaluate(() => document.querySelector("#klasseDialog").open)), "Neuladen: keine zweite Frage (Jahrgang übernommen)");
    const d1 = await daten(a.pg);
    ok(d1.daten["cmi.exit"] === "suspend" && d1.daten["cmi.completion_status"] === "incomplete", `cmi.exit „${d1.daten["cmi.exit"]}“, completion_status „${d1.daten["cmi.completion_status"]}“`);
    ok(d1.log.some((e) => e[0] === "Terminate"), "Terminate beim Neuladen");
    ok(nurDrei(d1.log), "nur cmi.suspend_data, cmi.exit, cmi.completion_status");
    const w1 = d1.daten["cmi.suspend_data"] || "";
    const r1 = await lies(w1);
    ok(r1.status === "ok" && !w1.startsWith(Z1) && r1.stand.xp === xp1 && r1.stand.answered === n1 && sameKlasse(r1.stand.klasse, k),
      `cmi.suspend_data im Sicherungsformat (${w1.length} Zeichen, ${r1.status}, ${r1.stand?.answered} Aufgaben, Jahrgang ${r1.stand?.klasse?.jahrgang})`);
    ok(r1.status === "ok" && stoffOf(r1.stand, PACKS).join() === VORSCHLAG.join(), `nach „Übernehmen“ angehakt: ${r1.stand ? stoffOf(r1.stand, PACKS).length : 0} Stufen = Vorschlag des Pakets`);
    await schluss(a, "erster Start", f);

    /* 4. Zweites Gerät: Daten aus 3, 320 und 420 px ohne Überlauf */
    for (const breite of [320, 420]) {
      const b = await neu(breite);
      await b.pg.goto(RAHMEN_URL); await rahmen(b.pg, d1.daten);
      let g = await paketFrame(b.pg);
      ok(await xp(g) === xp1, `${breite} px, zweites Gerät: Stand aus mebis (XP ${await xp(g)})`);
      ok(!(await leiste(g)).sichtbar, `${breite} px: keine Leiste (ok)`);
      // Selbsttest der Überlauf-Prüfung: ein zu breites Element muss auffallen
      const probe = await g.evaluate((u) => {
        const d = document.createElement("div"); d.style.width = "2000px"; d.style.height = "4px"; document.querySelector("main, body").append(d);
        const r = (0, eval)(`(${u})`)(); d.remove(); return r;
      }, UEBERLAUF.toString());
      ok(probe.anzahl > 0, `${breite} px: Selbsttest der Überlauf-Prüfung (Element mit 2000 px erkannt)`);
      await ueberlauf(g, `${breite} px, Startseite`);
      await g.click("#homeContinue"); await g.waitForTimeout(300);
      await ueberlauf(g, `${breite} px, Startkarte`);
      await g.click("#pStart"); await g.waitForSelector("#pPlay:not([hidden])"); await g.waitForTimeout(300);
      await ueberlauf(g, `${breite} px, Aufgabe`);
      await g.click('.tab[data-view="learn"]'); await g.waitForTimeout(300);
      await ueberlauf(g, `${breite} px, Lernen`);
      await statistik(g, `${breite} px`);
      await schluss(b, `zweites Gerät ${breite} px`, g);
    }

    /* 5. Großer Stand über z1: */
    const gross = fresh();
    for (let i = 0; i < 1200; i++) gross.notes[`Aufgabe ${i} (Violin)`] = { ok: 3, bad: 1, timed: 3, sec: 7.5, last: "2026-12-09", hist: "011010110101", hsec: Array(12).fill(2.5) };
    Object.assign(gross, { xp: 4321, answered: 400, correct: 350, klasse: k });
    const grossText = backupText(gross);
    const grossWert = await kodiere(gross);
    ok(grossText.length > SUSPEND_MAX && typeof grossWert === "string" && grossWert.startsWith(Z1) && grossWert.length <= SUSPEND_MAX,
      `großer Stand: Sicherungstext ${grossText.length} Zeichen → ${Z1} ${grossWert?.length} Zeichen`);
    const c = await neu(420);
    await c.pg.goto(RAHMEN_URL); await rahmen(c.pg, { "cmi.suspend_data": grossWert, "cmi.exit": "suspend", "cmi.completion_status": "incomplete" });
    f = await paketFrame(c.pg);
    ok(await xp(f) === gross.xp && !(await leiste(f)).sichtbar, `z1: gelesen (XP ${await xp(f)}), keine Leiste`);
    await dialogZu(f, true);
    const n2 = await runde(f, "großer Stand");
    const xp2 = await xp(f);
    // Entprellung (10 s): der gepackte Stand wird im Lauf geschrieben, nicht erst beim Entladen
    await c.pg.waitForFunction(() => window.__log.some((e) => e[0] === "SetValue" && e[1] === "cmi.suspend_data"), null, { timeout: 20000 }).catch(() => {});
    f = await neuLaden(c.pg, f);
    const d2 = await daten(c.pg);
    const w2 = d2.daten["cmi.suspend_data"] || "";
    const r2 = await lies(w2);
    ok(w2.startsWith(Z1) && w2.length <= SUSPEND_MAX && r2.status === "ok" && r2.stand.answered === gross.answered + n2 && r2.stand.xp === xp2
      && Object.keys(r2.stand.notes).length >= Object.keys(gross.notes).length,
      `z1: wieder gepackt geschrieben (${w2.length} Zeichen, ${r2.status}, ${r2.stand?.answered} Aufgaben, XP ${r2.stand?.xp})`);
    ok(await xp(f) === xp2, `z1: nach dem Neuladen XP ${await xp(f)}`);
    ok(nurDrei(d2.log) && d2.log.some((e) => e[0] === "Terminate"), "z1: nur die drei Elemente, Terminate");
    await schluss(c, "großer Stand", f);

    /* 6. Manipulierte cmi.suspend_data und ohne API */
    const neuerWert = JSON.stringify({ ...JSON.parse(backupText(fresh())), format: SICHERUNG_FORMAT + 1 });
    const FAELLE = [
      { art: "unlesbar", wert: "kaputt{" },
      { art: "unlesbar", wert: `${Z1}!!!!`, wie: "z1: kaputt" },
      { art: "neuer", wert: neuerWert },
      { art: "fehler", wert: null, wie: "ohne Rahmen (keine API)" },
    ];
    for (const fall of FAELLE) {
      const was = fall.wie || fall.art;
      const m = await neu(320);
      let g;
      if (fall.wert === null) {
        await m.pg.goto(srv.url + "paket/index.html");
        g = await paketFrame(m.pg, /paket\/index\.html/);
      } else {
        await m.pg.goto(RAHMEN_URL); await rahmen(m.pg, { "cmi.suspend_data": fall.wert, "cmi.exit": "suspend", "cmi.completion_status": "incomplete" });
        g = await paketFrame(m.pg);
      }
      const texte = await leisteTexte(g);
      const l = await leiste(g);
      ok(l.sichtbar && l.text === texte[fall.art], `${was}: Leiste „${l.text}“`);
      await ueberlauf(g, `${was}, 320 px mit Leiste`);
      await dialogZu(g, true);
      await runde(g, was);
      const st = await statistik(g);
      ok(st.karte === "" || !st.karteSichtbar, `${was}: Karte „Fortschritt sichern“ ohne Text`);
      g = fall.wert === null ? (await m.pg.reload(), await paketFrame(m.pg, /paket\/index\.html/)) : await neuLaden(m.pg, g);
      if (fall.wert !== null) {
        const d = await daten(m.pg);
        ok(suspendSchreiben(d.log) === 0 && d.daten["cmi.suspend_data"] === fall.wert, `${was}: nichts geschrieben, Wert unverändert`);
        ok(d.daten["cmi.exit"] === "suspend" && d.log.some((e) => e[0] === "SetValue" && e[1] === "cmi.exit"), `${was}: cmi.exit gesetzt`);
        ok(nurDrei(d.log) && d.log.some((e) => e[0] === "Terminate"), `${was}: nur die drei Elemente, Terminate`);
      }
      ok((await leiste(g)).sichtbar, `${was}: nach dem Neuladen wieder die Leiste`);
      await schluss(m, was, g);
    }
  } catch (e) {
    ok(false, `Abbruch: ${e.message.split("\n")[0]}`);
  } finally {
    for (const ctx of kontexte) await ctx.close().catch(() => {});
    await browser.close().catch(() => {});
    if (srv) await srv.schliessen();
    if (!process.env.KEEP) rmSync(ordner, { recursive: true, force: true });
    else zeilen.push(`Ordner: ${ordner}`);
  }
  return { name, version, fehler, zeilen };
}

const t0 = Date.now();
const ergebnisse = [];
for (const m of MOTOREN) {
  if (!pw[m]) { ergebnisse.push({ name: m, fehlt: "kein Motor dieses Namens in Playwright" }); continue; }
  const r = await motor(m);
  ergebnisse.push(r);
  console.log(`\n== ${m}${r.version ? ` ${r.version}` : ""} ==`);
  if (r.fehlt) console.log(`nicht installiert: ${r.fehlt}`);
  else r.zeilen.forEach((z) => console.log(z));
}
console.log(`\nZusammenfassung (${Math.round((Date.now() - t0) / 1000)} s):`);
for (const r of ergebnisse) console.log(`  ${r.name}: ${r.fehlt ? "nicht installiert" : `${r.zeilen.filter((z) => z.startsWith("ok")).length} ok, ${r.fehler.length} Fehler`}`);
process.exit(ergebnisse.some((r) => r.fehler && r.fehler.length) ? 1 : 0);
