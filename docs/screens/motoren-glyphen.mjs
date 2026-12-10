// Fähnchen in drei Browser-Motoren (Korrektur iPhone, 10.12.2026, K1): Auf Sandras iPhone fehlte das Fähnchen der
// Achtelnote. Die alten Fähnchen waren die Zeichen U+1D16E/U+1D16F aus Noto Music (kombinierende Zeichen), die
// WebKit/CoreText ohne Grundzeichen nicht zeichnet. Dieses Skript zeichnet in Chromium, WebKit (Safari) und Firefox
// (Gecko) – je nachdem, was über Playwright installiert ist – Achtel und Sechzehntel mit Hals nach oben und unten,
// einmal mit dem alten Zeichen („alt“, aus der Lage des Halses nachgebaut wie in staff.js bis d740da8) und einmal mit
// dem heutigen noteSvg („neu“, Bravura-Umriss), und zählt die dunklen Pixel des Fähnchens allein (ohne Hals und Kopf).
// Dazu die Ausdehnung der Tinte in Einheiten der Notenzeile: „neu“ muss FLAG_BOX treffen, in Chromium auch „alt“
// (die alte Glyphe hatte dieselbe Box).
//   python3 -m http.server 8080 &  node docs/screens/motoren-glyphen.mjs     (BASE=… für einen anderen Server)
// Bilder nach /tmp/notenheld-motoren/<motor>.png (oben alt, unten neu). Ende mit Code 1, wenn in einem installierten
// Motor ein neues Fähnchen fehlt oder seine Box mehr als 1 Einheit abweicht.
import { mkdirSync, writeFileSync } from "node:fs";
import { loadPlaywright, BASE } from "./spiel.mjs";

const OUT = "/tmp/notenheld-motoren";
const MOTOREN = ["chromium", "webkit", "firefox"];
const PX = 4; // Pixel je Einheit der Notenzeile

// läuft im Browser: baut die Fälle, misst die Tinte je Fähnchen über ein Bildschirmfoto (Daten-URL → Canvas)
async function aufbauen(px) {
  const st = await import("./src/staff.js"), { N } = await import("./src/music.js");
  await document.fonts.ready;
  await document.fonts.load("48px 'Noto Music'", "\u{1D16E}\u{1D16F}");
  document.body.innerHTML = "";
  document.body.style.background = "#fff";
  const faelle = [[8, true, N("G", 4)], [8, false, N("D", 5)], [16, true, N("G", 4)], [16, false, N("D", 5)]];
  const box = (inner, id) => `<svg id="${id}" viewBox="140 10 60 100" width="${60 * px}" height="${100 * px}" style="display:block;background:#fff">${inner}</svg>`;
  // altes Fähnchen wie in staff.js bis d740da8: <text> mit U+1D16E/U+1D16F, 48px, Oberkante 1009/1000 em
  const alt = (value, up, fx, y2) => {
    const g = value === 8 ? "\u{1D16E}" : "\u{1D16F}", top = Math.round(1009 / 1000 * 48 * 100) / 100;
    return up ? `<text class="flag" x="${fx}" y="${Math.round((y2 + top) * 100) / 100}" font-size="48">${g}</text>`
      : `<text class="flag" transform="translate(${fx} ${y2}) scale(1 -1)" x="0" y="${top}" font-size="48">${g}</text>`;
  };
  const rows = { alt: [], neu: [], altFlag: [], neuFlag: [] }, info = [];
  for (const [value, up, n] of faelle) {
    const neu = st.noteSvg(n, "treble", 170, "", { value });
    const stem = neu.match(/<line class="stem" x1="([\d.]+)" x2="[\d.]+" y1="([\d.]+)" y2="([\d.]+)"\/>/);
    const sx = +stem[1], y2 = +stem[3], fx = Math.round((sx - 0.9) * 100) / 100;
    const flagNeu = neu.match(/<path class="flag"[^>]*\/>/)[0], flagAlt = alt(value, up, fx, y2);
    const k = `${value}${up ? "up" : "down"}`;
    rows.neu.push(box(`<g class="note">${neu.replace(/<path class="flag"[^>]*\/>/, "")}${flagNeu}</g>`, `neu-${k}`));
    rows.alt.push(box(`<g class="note">${neu.replace(/<path class="flag"[^>]*\/>/, flagAlt)}</g>`, `alt-${k}`));
    rows.neuFlag.push(box(`<g class="note">${flagNeu}</g>`, `neuF-${k}`));
    rows.altFlag.push(box(`<g class="note">${flagAlt}</g>`, `altF-${k}`));
    info.push({ k, fx, y2, up, w: st.FLAG_BOX[value].w, h: st.FLAG_BOX[value].h });
  }
  const line = (a) => `<div style="display:flex;gap:8px">${a.join("")}</div>`;
  document.body.innerHTML = `<div id="bild">${line(rows.alt)}${line(rows.neu)}</div><div id="nur">${line(rows.altFlag)}${line(rows.neuFlag)}</div>`;
  return info;
}
async function tinte({ dataUrl, px }) {
  const img = new Image(); img.src = dataUrl; await img.decode();
  const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
  const g = c.getContext("2d"); g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height).data;
  let n = 0, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
    const i = (y * c.width + x) * 4, l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    if (l < 160) { n++; x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
  }
  // in Einheiten der Notenzeile (viewBox beginnt bei 140 10)
  return n ? { n, x0: 140 + x0 / px, x1: 140 + x1 / px, y0: 10 + y0 / px, y1: 10 + y1 / px } : { n: 0 };
}

const pw = loadPlaywright();
mkdirSync(OUT, { recursive: true });
let fehler = 0;
const r2 = (v) => Math.round(v * 100) / 100;
for (const motor of MOTOREN) {
  let browser;
  try { browser = await pw[motor].launch(); } catch (e) { console.log(`${motor}: nicht installiert (${String(e.message).split("\n")[0]})`); continue; }
  const pg = await browser.newPage({ viewport: { width: 1100, height: 900 } });
  const errs = [];
  pg.on("pageerror", (e) => errs.push(String(e)));
  await pg.goto(BASE); await pg.waitForTimeout(600);
  const info = await pg.evaluate(aufbauen, PX);
  await pg.waitForTimeout(200);
  writeFileSync(`${OUT}/${motor}.png`, await pg.locator("#bild").screenshot());
  console.log(`${motor} (${browser.version()}):`);
  for (const f of info) {
    const m = {};
    for (const art of ["alt", "neu"]) {
      const shot = await pg.locator(`#${art}F-${f.k}`).screenshot();
      m[art] = await pg.evaluate(tinte, { dataUrl: "data:image/png;base64," + shot.toString("base64"), px: PX });
    }
    // erwartete Box: links an der Halskante, oben bzw. unten am Halsende (Kantenpixel: 1 Einheit Spiel)
    const soll = { x0: f.fx, x1: f.fx + f.w, y0: f.up ? f.y2 : f.y2 - f.h, y1: f.up ? f.y2 + f.h : f.y2 };
    const abw = (t) => (t.n ? Math.max(...["x0", "x1", "y0", "y1"].map((k) => Math.abs(t[k] - soll[k]))) : Infinity);
    const txt = (t) => (t.n ? `${t.n} px, ${r2(t.x1 - t.x0)} × ${r2(t.y1 - t.y0)}, Abweichung ${r2(abw(t))}` : "0 px (nicht gezeichnet)");
    const ok = m.neu.n > 0 && abw(m.neu) <= 1;
    if (!ok) fehler++;
    console.log(`  ${f.k.padEnd(7)} alt: ${txt(m.alt)} | neu: ${txt(m.neu)}${ok ? "" : "  ← FEHLER"}`);
  }
  if (errs.length) { fehler += errs.length; console.log("  Fehler auf der Seite:", errs.join("; ")); }
  await browser.close();
}
console.log(`Bilder: ${OUT}/<motor>.png (oben alt, unten neu). ${fehler ? fehler + " Fehler" : "kein Fehler"}`);
process.exit(fehler ? 1 : 0);
