// Farben nur über Tokens: außerhalb der :root-Blöcke darf css/style.css keine Farbwerte enthalten
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../css/style.css", import.meta.url), "utf8");

test("style.css: Farbwerte (hex, rgb, hsl) nur in :root-Blöcken", () => {
  const outside = css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/:root[^{]*\{[^}]*\}/g, "");
  const hits = outside.match(/#[0-9a-fA-F]{3,8}\b|\b(rgba?|hsla?)\(/g) || [];
  assert.deepEqual(hits, []);
});

test("style.css: jedes var(--…) ist auf :root definiert", () => {
  const defined = new Set([...css.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
  const used = new Set([...css.matchAll(/var\((--[a-z0-9-]+)/g)].map((m) => m[1]));
  const missing = [...used].filter((v) => !defined.has(v) && v !== "--cols"); // --cols setzt die Engine am Element
  assert.deepEqual(missing, []);
});

/* ---------- Kontrast aus den Tokens (WCAG 2.x, relative Leuchtdichte) ---------- */

// Die drei Stellen, an denen Tokens stehen: hell (:root), dunkel per Systemeinstellung, dunkel per data-theme
const plain = css.replace(/\/\*[\s\S]*?\*\//g, "");
const blocks = {
  hell: plain.match(/(?:^|\n):root\s*\{([^}]*)\}/)[1],
  "dunkel (System)": plain.match(/:root:not\(\[data-theme="light"\]\)\s*\{([^}]*)\}/)[1],
  "dunkel (Schalter)": plain.match(/:root\[data-theme="dark"\]\s*\{([^}]*)\}/)[1],
};
const tokens = (block) => Object.fromEntries([...block.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
const theme = (name) => (name === "hell" ? tokens(blocks.hell) : { ...tokens(blocks.hell), ...tokens(blocks[name]) });
const lum = (hex) => {
  const h = hex.replace("#", ""), v = h.length === 3 ? h.split("").map((c) => c + c) : h.match(/../g);
  const [r, g, b] = v.map((x) => parseInt(x, 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

test("Kontrast: Rechnung stimmt (Schwarz auf Weiß 21 : 1)", () => {
  assert.equal(Math.round(contrast("#000000", "#ffffff")), 21);
  assert.equal(contrast("#777", "#777"), 1);
});

test("Teilerfolg: --part, --part-soft, --part-ink an allen drei Stellen, Schrift ≥ 4,5 : 1", () => {
  for (const [name, block] of Object.entries(blocks)) {
    const t = tokens(block);
    for (const k of ["--part", "--part-soft", "--part-ink"]) assert.match(t[k] || "", /^#[0-9a-f]{6}$/i, `${k} in ${name}`);
    const all = theme(name);
    const onSoft = contrast(all["--part-ink"], all["--part-soft"]);
    assert.ok(onSoft >= 4.5, `${name}: --part-ink auf --part-soft ${onSoft.toFixed(2)}`);
    // der Punkt und der Rand (--part) heben sich von der Karte ab (Grafik, ≥ 3 : 1)
    // (die Fortschrittspunkte stehen auf --bg, der Rand der Rückmeldung auf --part-soft)
    for (const bg of ["--surface", "--bg", "--part-soft"]) {
      const c = contrast(all["--part"], all[bg]);
      assert.ok(c >= 3, `${name}: --part auf ${bg} ${c.toFixed(2)}`);
    }
  }
});

/* ---------- Welle 10, Schritt 7: Lesbarkeit und Barrierefreiheit (B13, B14) ---------- */

test("Fokus: Rahmen in var(--accent), mindestens 3 : 1 gegen --bg und --surface, hell und dunkel", () => {
  const rules = [...plain.matchAll(/([^{}]*:focus(?:-visible)?[^{}]*)\{([^}]*)\}/g)];
  assert.ok(rules.length >= 1, "es gibt eine Fokus-Regel");
  for (const [, sel, body] of rules) {
    const m = body.match(/outline\s*:\s*([^;]+);/);
    assert.ok(m && /var\(--accent\)/.test(m[1]) && !/accent-soft/.test(m[1]), `${sel.trim()}: outline in var(--accent)`);
  }
  for (const name of Object.keys(blocks)) {
    const t = theme(name);
    for (const bg of ["--bg", "--surface"]) {
      const c = contrast(t["--accent"], t[bg]);
      assert.ok(c >= 3, `${name}: Fokus --accent auf ${bg} ${c.toFixed(2)}`);
    }
  }
});

test("Rückmeldung: --ok und --bad als Schrift ≥ 4,5 : 1 auf --bg, --surface und der eigenen soft-Fläche", () => {
  for (const name of Object.keys(blocks)) {
    const t = theme(name);
    for (const k of ["--ok", "--bad"]) for (const bg of ["--bg", "--surface", `${k}-soft`]) {
      const c = contrast(t[k], t[bg]);
      assert.ok(c >= 4.5, `${name}: ${k} auf ${bg} ${c.toFixed(2)}`);
    }
    // Zeichen ✓/✗ auf den Punkten und Plaketten
    for (const k of ["--ok", "--bad"]) {
      const c = contrast(t["--on-mark"], t[k]);
      assert.ok(c >= 4.5, `${name}: --on-mark auf ${k} ${c.toFixed(2)}`);
    }
    // Punkte und Ränder heben sich von der Karte ab (Grafik ≥ 3 : 1)
    for (const k of ["--ok", "--bad", "--part"]) assert.ok(contrast(t[k], t["--surface"]) >= 3, `${name}: ${k} auf --surface`);
  }
});

test("Neue Tokens (Schritt 7) an allen drei Stellen", () => {
  for (const [name, block] of Object.entries(blocks)) {
    const t = tokens(block);
    for (const k of ["--on-mark", "--ok", "--bad", "--accent"]) assert.match(t[k] || "", /^#[0-9a-f]{6}$/i, `${k} in ${name}`);
  }
});

test("Nicht nur Rot/Grün: Zeichen ✓/✗ in Knöpfen, Punkten und Rückmeldung, Teilerfolg halb gefüllt", () => {
  assert.match(plain, /\.answers \.btn\.ok::after\s*\{[^}]*content:\s*"✓"/);
  assert.match(plain, /\.answers \.btn\.bad::after\s*\{[^}]*content:\s*"✗"/);
  assert.match(plain, /\.dot\.ok::after\s*\{\s*content:\s*"✓"/);
  assert.match(plain, /\.dot\.bad::after\s*\{\s*content:\s*"✗"/);
  assert.match(plain, /\.dot\.part\s*\{[^}]*linear-gradient\(90deg, var\(--part\) 50%, transparent 50%\)/);
  assert.match(plain, /\.feedback\.ok::before\s*\{\s*content:\s*"✓ "/);
  assert.match(plain, /\.feedback\.bad::before\s*\{\s*content:\s*"✗ "/);
  // Teilerfolg in der Rückmeldung: derselbe halbe Punkt, in der Schriftfarbe der Fläche (Prüfung Schritt 7)
  assert.match(plain, /\.feedback\.part::before\s*\{[^}]*linear-gradient\(90deg, var\(--part-ink\) 50%, transparent 50%\)/);
});

test("Quintenzirkel-Kästchen: Kopfzeile auch über der zweiten Hälfte (keine versteckte thead)", () => {
  assert.ok(!/tt-second thead\s*\{[^}]*display:\s*none/.test(plain));
});

test("Zählleiste der Hilfen (Notenwerte 8) passt bei 320 px in ihren Rahmen", () => {
  // Prüfung Schritt 8: Das letzte „+“-Feld ragte bei 320 px 26 px über den Rahmen. Im Browser prüft das
  // docs/screens/ueberlauf.mjs für alle Ansichten; hier die Rechnung für diese eine Stelle.
  const narrow = css.match(/@media \(max-width: 380px\) \{\s*\.nw-count-fig \{[^}]*\}[^@]*?\n\}/);
  assert.ok(narrow, "Regeln für schmale Fenster fehlen");
  const num = (re) => { const m = narrow[0].match(re); assert.ok(m, String(re)); return +m[1]; };
  const tile = num(/\.nw-count \{ --tile: (\d+)px; \}/), pad = num(/\.nw-count td \{ padding: (\d+)px; \}/);
  const labelPad = num(/\.tt-label \{ padding-right: (\d+)px; \}/), figPad = num(/\.nw-count-fig \{ padding: \d+px (\d+)px; \}/);
  // 320 px Fenster − 2 × 16 (Seite) − 2 × 16 (.helps-body) − 2 (Rand der Abbildung) − Innenrand
  const room = 320 - 32 - 32 - 2 - 2 * figPad;
  // acht Felder mit Rand (1 px je Seite steckt in der Feldbreite) und Zellenabstand, dazu „Zählen“ (gemessen 40 px bei .8rem)
  const need = 8 * (tile + 2 * pad) + 40 + pad + labelPad;
  assert.ok(need <= room, `${need} > ${room}`);
  // die Spalte der Abbildung darf schrumpfen, sonst drückt die Tabelle den Satz darunter aus dem Rahmen
  assert.match(css, /\.nw-count-fig \{[^}]*grid-template-columns: minmax\(0, 1fr\)/);
});

test("Notenkarte der Statistik: „100 %“ neben „100 %“ überlappt von 320 bis 400 px nicht (Welle 11, Schritt 13)", () => {
  // Gefunden von docs/screens/ueberlauf.mjs (Überlappung innerhalb einer Zeile): Bei 320 px lagen die Mitten zweier
  // Beschriftungen 26,5 px auseinander, „100 %“ war 28,6 px breit (gemessen bei .62rem = 9,92 px: 2,88 em).
  const margin = plain.match(/@media \(max-width: 360px\) \{ \.heat-row \{ margin-inline: -(\d+)px; \} \}/);
  const small = plain.match(/@media \(max-width: (\d+)px\) \{ \.heat-cell \.num \{ font-size: ([\d.]+)em; \} \}/);
  assert.ok(margin && small, "Regeln für schmale Fenster fehlen");
  const font = +plain.match(/@media \(max-width: 400px\) \{ \.heat-cell \{ font-size: ([\d.]+)rem;/)[1] * 16;
  // Zeile: Breite − 2 × 16 (Seite) − 2 × 16 (Karte) − 2 (Rand der Karte) + 2 × Rand der Zeile; Abstand der Noten 200/6 von 320
  const gap = (vw, m, f) => ((vw - 66 + 2 * m) * 200) / 6 / 320 - 2.88 * font * f;
  const m = +margin[1], bp = +small[1];
  assert.ok(bp < 360, "die Quote wird bei 360 px (häufige Handybreite) nicht verkleinert");
  for (const [vw, mm, f] of [[320, m, +small[2]], [bp + 1, m, 1], [360, m, 1], [361, 0, 1]]) {
    assert.ok(gap(vw, mm, f) >= 1.5, `${vw} px: Abstand ${gap(vw, mm, f).toFixed(1)} px`);
  }
  // ohne die Regeln wäre es bei 320 px eine Überlappung (Gegenprobe der Rechnung)
  assert.ok(gap(320, 0, 1) < -1);
});

test("Notenkarte der Statistik: jede Note mindestens 24 px breit zum Antippen (Prüfung Schritt 13b)", () => {
  // Mit „–“ (noch keine Antworten) war die Tippfläche nur so breit wie der Name, bei „f“ 10 px (WCAG 2.5.8: 24 px).
  const min = +plain.match(/\.heat-cell \{[^}]*min-width: (\d+)px;/)[1];
  assert.ok(min >= 24);
  // schmale Flächen berühren sich nicht: Abstand der Mitten bei 320 px (mit Rand der Zeile) größer als die Mindestbreite
  assert.ok(((320 - 66 + 16) * 200) / 6 / 320 > min);
});

/* ---------- Antwortknöpfe und Hilfen (Abschlussprüfung Welle 10) ---------- */

test("Antwortknöpfe: Rahmen immer 2 px, damit sich die Breite nach der Antwort nicht ändert", () => {
  assert.match(plain, /\.answers \.btn \{ border-width: 2px; \}/);
});

test("Auswahlknöpfe: Umbruch nur zwischen Wörtern, nie mitten im Wort", () => {
  const rule = plain.match(/\.answers\.choices \.btn \{([^}]*)\}/)[1];
  assert.match(rule, /overflow-wrap: normal/);
  assert.match(rule, /hyphens: manual/);
  assert.doesNotMatch(plain, /overflow-wrap: anywhere;[^}]*\}\s*\.answers/);
});

test("Hilfen: auf Handys steht „Vorführen“ unter dem Hilfetext", () => {
  assert.match(plain, /@media \(max-width: 599px\) \{\s*\.help-head \{ flex-direction: column;/);
});

test("Lernen: Reiterleiste rollt in sich (Welle 11, W3)", () => {
  const rule = plain.match(/\.ltabs\s*\{([^}]*)\}/)[1];
  assert.match(rule, /overflow-x:\s*auto/);
  assert.match(rule, /scroll-snap-type:\s*x/);
  assert.match(rule, /min-width:\s*0/);
  assert.match(plain.match(/\.ltab\s*\{([^}]*)\}/)[1], /scroll-snap-align:\s*start/);
});

test("QR-Code: --qr-dark und --qr-light auf :root, in hell und dunkel gleich (schwarz auf weiß)", () => {
  for (const name of Object.keys(blocks)) {
    const t = theme(name);
    assert.equal(t["--qr-dark"], "#000000", name);
    assert.equal(t["--qr-light"], "#ffffff", name);
  }
  // keine dunkle Variante: die Tokens stehen nur im hellen Block
  assert.ok(!/--qr-/.test(blocks["dunkel (System)"]) && !/--qr-/.test(blocks["dunkel (Schalter)"]));
});

// Korrektur nach der Prüfung Welle 11, J-B4: Klaviatur nach der Antwort – im Dunklen war „C“ auf der roten Taste
// mit 1,4 : 1 kaum zu lesen (--key-label auf --bad-soft). Die Beschriftung einer markierten weißen Taste nimmt --fg.
test("Klaviatur: Beschriftung auf markierten weißen Tasten mindestens 4,5 : 1, hell und dunkel; richtige Taste grün", () => {
  const rule = plain.match(/\.wkey\.ok \+ \.klabel, \.wkey\.bad \+ \.klabel \{([^}]*)\}/);
  assert.ok(rule, "Regel für die Beschriftung markierter Tasten fehlt");
  const fill = rule[1].match(/fill:\s*var\((--[a-z0-9-]+)\)/)[1];
  for (const name of Object.keys(blocks)) {
    const t = theme(name);
    for (const bg of ["--ok-soft", "--bad-soft"]) {
      const c = contrast(t[fill], t[bg]);
      assert.ok(c >= 4.5, `${name}: ${fill} auf ${bg} ${c.toFixed(2)}`);
    }
    // ohne die Regel (Gegenprobe): --key-label auf --bad-soft ist im Dunklen zu schwach
    if (name !== "hell") assert.ok(contrast(t["--key-label"], t["--bad-soft"]) < 4.5);
  }
  // Fläche und Rand in der Farbe von richtig bzw. daneben (Rand wie bei den Antwortknöpfen)
  assert.match(plain, /\.wkey\.ok \{ fill: var\(--ok-soft\); stroke: var\(--ok\);/);
  assert.match(plain, /\.wkey\.bad \{ fill: var\(--bad-soft\); stroke: var\(--bad\);/);
  // die Beschriftung folgt im SVG direkt ihrer Taste (sonst griffe der Nachbar-Selektor nicht)
  const staff = readFileSync(new URL("../src/staff.js", import.meta.url), "utf8");
  assert.match(staff, /s \+= `<rect class="wkey\$\{keyCls\(semi, oo\)\}"[^\n]*\n\s*s \+= `<text class="klabel/);
  // nach „daneben“ wird die richtige Taste grün markiert (engine.markRight), wie der richtige Knopf
  const engine = readFileSync(new URL("../src/engine.js", import.meta.url), "utf8");
  assert.match(engine, /all\(r\.ui\.piano, "rect\[data-semi\]"\)\.filter\(\(k\) => cur\(r\)\.check\(q, \+k\.dataset\.semi\)\)\.forEach\(\(k\) => markAnswer\(k, "ok"\)\)/);
});

/* ---------- Welle 13: feste CSS-Abschnitte je Schritt (PLAN Welle 13, Abschnitt 12) ---------- */

// Abschnitte „/* ===== Titel (…) ===== */“ bis zum nächsten solchen Kopf oder zum Dateiende
const CSS_ABSCHNITTE = [
  ["Dreiklänge: Schritte", "dk-schritt-", []],
  ["Dreiklänge: Hilfen", "dk-hilfe-", []],
  ["Dreiklänge: Vorführung", "dk-demo-", []],
  ["Dreiklänge: Notensatz", "dk-satz-", ["chord", "ledger", "acc", "note"]],
  ["Lehrkräfte: Tonarten", "lk-vz-", []],
];
function abschnitte(text) {
  const heads = [...text.matchAll(/\/\* ===== ([^(=]+?)\s*(\([^)]*\))?\s*===== \*\//g)];
  return Object.fromEntries(heads.map((h, i) => [h[1].trim(), text.slice(h.index + h[0].length, i + 1 < heads.length ? heads[i + 1].index : text.length)]));
}
// Klassen in den Selektoren eines Abschnitts (ohne Kommentare; auch in @media)
const klassenIn = (body) => {
  const t = body.replace(/\/\*[\s\S]*?\*\//g, "");
  const sels = [...t.matchAll(/([^{}]+)\{/g)].map((m) => m[1]).filter((s) => !s.trim().startsWith("@"));
  return [...new Set(sels.flatMap((s) => [...s.matchAll(/\.([a-zA-Z_][\w-]*)/g)].map((m) => m[1])))];
};
function fremdeKlassen(text) {
  const a = abschnitte(text), out = [];
  for (const [titel, vorsatz, erlaubt] of CSS_ABSCHNITTE) {
    if (!(titel in a)) { out.push(`${titel}: fehlt`); continue; }
    for (const k of klassenIn(a[titel])) if (!k.startsWith(vorsatz) && !erlaubt.includes(k)) out.push(`${titel}: .${k}`);
  }
  return out;
}

test("CSS-Abschnitte der Welle 13: alle fünf da, je nur Klassen mit dem eigenen Vorsatz", () => {
  assert.deepEqual(fremdeKlassen(css), []);
  // die vier Abschnitte „Dreiklänge: …“ stehen am Ende der Datei, nach „Lehrkräfte: Tonarten“
  const order = Object.keys(abschnitte(css));
  assert.deepEqual(order.slice(-5), ["Lehrkräfte: Tonarten", "Dreiklänge: Schritte", "Dreiklänge: Hilfen", "Dreiklänge: Vorführung", "Dreiklänge: Notensatz"]);
  // Gegenprobe: eine fremde Klasse (auch in @media und hinter Kombinatoren) oder ein fehlender Abschnitt fällt auf
  const fremd = css.replace("/* ===== Dreiklänge: Hilfen", ".dk-schritt-x .dk-demo-y { color: var(--fg); }\n@media (max-width: 400px) { .tt > .zz { gap: 0; } }\n/* ===== Dreiklänge: Hilfen");
  assert.deepEqual(fremdeKlassen(fremd), ["Dreiklänge: Schritte: .dk-demo-y", "Dreiklänge: Schritte: .tt", "Dreiklänge: Schritte: .zz"]);
  assert.deepEqual(fremdeKlassen(css.replace("===== Dreiklänge: Vorführung", "===== Dreiklaenge: Vorfuehrung")), ["Dreiklänge: Vorführung: fehlt"]);
  const satz = css + "\n.chord .note.dk-satz-symbol, .ledger { fill: var(--fg); }\n";
  assert.deepEqual(fremdeKlassen(satz), []);
});

/* ---------- Welle 15 C, Nachprüfung (C-N4 und Gegenprobe zum Paket-Knopf, 08.12.2026) ---------- */
// Regel zu einem Selektor (ganze Zeile am Zeilenanfang, ohne Kommentare)
const stoffRule = (sel) => {
  const m = plain.match(new RegExp(`(?:^|\\n)${sel.replace(/[.()[\]:]/g, "\\$&")} \\{([^}]*)\\}`));
  return m ? m[1] : null;
};

test("C-N4: „not-allowed“ und kein Hover nur an gesperrten Zeilen mit gesperrtem Häkchen; die abwählbare gemerkte Zeile nicht", () => {
  // keine Regel mehr auf .st-locked allein mit cursor oder Hover
  assert.ok(!/(?:^|\n)\.st-locked(?::hover)? \{[^}]*(cursor|background)/.test(plain), "Regel auf .st-locked allein");
  assert.match(stoffRule(".st-locked:has(input:disabled)") || "", /cursor: not-allowed/);
  assert.match(stoffRule(".st-locked:has(input:disabled):hover") || "", /background: transparent/);
  // nirgends sonst not-allowed an .st-
  const all = [...plain.matchAll(/([^{}\n]+)\{[^}]*not-allowed[^}]*\}/g)].map((m) => m[1].trim()).filter((s) => s.includes(".st-"));
  assert.deepEqual(all, [".st-locked:has(input:disabled)"]);
  // die Zeile selbst zeigt den Zeiger zum Antippen
  assert.match(stoffRule(".st-level") || "", /cursor: pointer/);
});

test("Paket-Knopf „Dieses Paket wiederholen“ (erste Zeile, Sandra 08.12.2026): Abstand nach unten zum Hinweis bzw. den Stufen, nicht nach oben", () => {
  const r = stoffRule(".st-pack-btn") || "";
  assert.match(r, /margin-bottom: \d+px/);
  assert.ok(!/margin-top|margin:/.test(r), r);
});

/* ---------- Welle 15 D, AP 2: Karte „Fortschritt sichern“ ---------- */
test("CSS „Fortschritt sichern“: nur Tokens, Knöpfe brechen um und teilen die Zeile, Meldung und Tipp brechen an jeder Stelle", () => {
  const head = css.indexOf("/* Fortschritt sichern (Statistik");
  assert.ok(head >= 0);
  const body = css.slice(css.indexOf("*/", head) + 2, css.indexOf("/*", css.indexOf("*/", head) + 2));
  const regeln = Object.fromEntries([...body.matchAll(/([^{}]+)\{([^}]*)\}/g)].map((m) => [m[1].trim(), m[2]]));
  assert.ok(!/#[0-9a-f]{3,8}\b|\b(rgba?|hsla?)\(/i.test(body), "keine festen Farben");
  for (const v of body.matchAll(/var\((--[a-z0-9-]+)\)/g)) assert.match(css, new RegExp(`:root[^{]*\\{[^}]*${v[1]}\\s*:`), v[1]);
  assert.match(regeln[".sicherung-actions .btn"] || "", /flex:\s*1 1 auto/);
  assert.match(regeln[".sicherung-msg, .sicherung-tip"] || "", /overflow-wrap:\s*anywhere/);
  // die Knopfreihe ist eine .row (flex-wrap: wrap); der Dialog nutzt .klasse-dialog (Breite min(420px, 100vw − 32px))
  assert.match(css, /\.row \{[^}]*flex-wrap: wrap/);
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /<div class="row sicherung-actions">/);
  assert.match(html, /<dialog class="klasse-dialog" id="sicherungDialog"/);
  assert.match(css, /\.klasse-dialog \{[^}]*width: min\(420px, calc\(100vw - 32px\)\)/);
});

/* ---------- Welle 15 E, AP 3: Zeile zum Vorschlag der Lehrkraft (#stLkInfo) ---------- */
test("Welle 15 E: .st-lk-info im Abschnitt „Wiederholen nach Stoff“ ohne Außenabstand, bricht lange Wörter um", () => {
  const head = plain.indexOf(".st-title {");
  const r = stoffRule(".st-lk-info") || "";
  assert.match(r, /margin: 0;/);
  assert.match(r, /overflow-wrap: anywhere;/);
  // im Abschnitt „Wiederholen nach Stoff“ (zwischen .st-title und dem nächsten Abschnitt)
  const i = plain.indexOf(".st-lk-info {");
  assert.ok(head >= 0 && i > head && i < plain.indexOf(".st-locked .st-name"), "im Abschnitt");
  assert.equal((plain.match(/\.st-lk-info \{/g) || []).length, 1);
});

/* ---------- Welle 15 H: Seite „Für Lehrkräfte“ in WebKit (AP 4 C8) und Knopfzeile im Dialog (Fable C2) ---------- */
// Die Wirkung beweist docs/screens/vorschlag.mjs im Browser (Chromium, WebKit, Firefox); hier nur, dass die Regeln da sind.
const regel = (sel) => { const m = plain.match(new RegExp(`(?:^|\\})\\s*${sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\{([^}]*)\\}`)); return m ? m[1] : null; };

test("Welle 15 H: Auswahlfelder in .dran-row mit contain: paint (WebKit gibt ihren Überlauf sonst an die Zeile weiter)", () => {
  const r = regel(".dran-row select");
  assert.ok(r, "Regel .dran-row select");
  assert.match(r, /width: 100%;/);
  assert.match(r, /contain: paint;/);
  // die Zeilen bleiben ein Gitter (Lage der Felder unverändert)
  assert.match(regel(".dran-row") || "", /display: grid;/);
});

test("Welle 15 H: Knopfzeile im Dialog bleibt unten stehen – sticky, Polster des Dialogs aufgehoben, Fläche in var(--surface)", () => {
  const r = regel(".klasse-dialog .klasse-actions");
  assert.ok(r, "Regel .klasse-dialog .klasse-actions");
  const pad = +(regel(".klasse-dialog") || "").match(/padding: (\d+)px;/)[1];
  assert.match(r, /position: sticky;/);
  assert.match(r, new RegExp(`bottom: -${pad}px;`), "bottom = −Polster des Dialogs");
  // Rand und Polster heben sich auf: ohne Rollen gleiche Lage wie vorher
  const [, mt, mb] = r.match(/margin: -(\d+)px 0 -(\d+)px;/) || [];
  const [, pt, pb] = r.match(/padding: (\d+)px 0 (\d+)px;/) || [];
  assert.ok(mt && mt === pt && mb === pb && +pb === pad, `margin −${mt}/−${mb}, padding ${pt}/${pb}, Polster ${pad}`);
  assert.match(r, /background: var\(--surface\);/);
  // beide Dialoge mit Knopfzeile nutzen .klasse-dialog
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  for (const id of ["klasseDialog", "sicherungDialog"]) assert.match(html, new RegExp(`<dialog class="klasse-dialog" id="${id}"[\\s\\S]*?<div class="row klasse-actions">`), id);
});

test("Welle Kadenz, Korrektur-AP: Namen unter der Kadenz-Formel (Hilfe Stufe 7) brechen ausgewogen um – text-wrap: balance", () => {
  // Prüfung AP 7b, B2/K2: bei 320 px stand „Tonika“ allein in der zweiten Zeile
  const r = regel(".kd-hilfe-namen");
  assert.ok(r, "Regel .kd-hilfe-namen");
  assert.match(r, /text-wrap: balance;/);
  // C3 (Prüfung Korrektur-AP): keine weitere Regel (auch in @media, auch in einer Gruppe oder mit Nachfahren), deren
  // Selektor .kd-hilfe-namen oder .kd-hilfe-schema nennt, setzt text-wrap, text-wrap-mode, text-wrap-style oder
  // white-space – sonst höbe sie balance auf. Jede innerste Regel einzeln (Selektor ohne Klammern davor)
  const UMBRUCH = /(?:^|;)\s*(text-wrap(?:-mode|-style)?|white-space)\s*:\s*([^;]+)/g;
  const treffer = [];
  for (const [, sel, body] of plain.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
    if (!/\.kd-hilfe-(namen|schema)(?![\w-])/.test(sel)) continue;
    for (const [, prop, wert] of body.matchAll(UMBRUCH)) treffer.push(`${sel.trim()} { ${prop}: ${wert.trim()} }`);
  }
  assert.deepEqual(treffer, [".kd-hilfe-namen { text-wrap: balance }"]);
  // Gegenprobe des Musters: eine spätere Regel fiele auf
  const probe = `${plain}\n@media (max-width: 400px) { .kd-hilfe-schema .kd-hilfe-namen { text-wrap: wrap; } }`;
  const probeTreffer = [...probe.matchAll(/([^{}]*)\{([^{}]*)\}/g)].filter(([, sel]) => /\.kd-hilfe-(namen|schema)(?![\w-])/.test(sel))
    .flatMap(([, , body]) => [...body.matchAll(UMBRUCH)]).length;
  assert.equal(probeTreffer, 2);
});

test("Welle Liedanfänge, Gesamtprüfung C1: Lerntafel und Block brechen lange Titel und Beispiele ohne Leerzeichen um – overflow-wrap: anywhere", () => {
  // bisher nur im Browser über ueberlauf.mjs abgesichert (Gegenprobe N21 blieb in npm test grün)
  for (const sel of [".lied-tafel", ".lied-block"]) {
    const r = regel(sel);
    assert.ok(r, `Regel ${sel}`);
    assert.match(r, /(?:^|;)\s*overflow-wrap:\s*anywhere\s*(?:;|$)/, sel);
  }
  // keine andere Regel (auch in @media, in einer Gruppe oder mit Nachfahren), die eine Klasse .lied-… nennt, setzt
  // overflow-wrap, word-wrap oder word-break auf etwas anderes – sonst höbe sie den Umbruch für Teile der Tafel auf
  const UMBRUCH = /(?:^|;)\s*(overflow-wrap|word-wrap|word-break)\s*:\s*([^;]+)/g;
  const anders = [];
  for (const [, sel, body] of plain.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
    if (!/\.lied-[\w-]/.test(sel)) continue;
    for (const [, prop, wert] of body.matchAll(UMBRUCH)) if (!(prop === "overflow-wrap" && wert.trim() === "anywhere")) anders.push(`${sel.trim()} { ${prop}: ${wert.trim()} }`);
  }
  assert.deepEqual(anders, []);
});
