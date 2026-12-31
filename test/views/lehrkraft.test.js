// Seite „Für Lehrkräfte“ (Welle 11, Schritt 12): reine Teile – Auswahl je Paket, Link je Auswahl (nur
// Abweichungen, MuG), Rundlauf mit dem strengen Leser aus Schritt 11, QR-Code zurückgelesen, nichts auf dem Gerät
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  optionsFor, linkFor, removeLinkFor, presetForm, isPreset, presetLabel, qrLabel, REMOVE_LABEL, qrHtml, baseOf,
  QR_SCALE, QR_SCALE_SMALL, QR_TOO_LONG,
} from "../../src/views/lehrkraft.js";
import { parseLink, dranFor, JAHRGAENGE, klasseText } from "../../src/klasse.js";
import { PACKS } from "../../src/packs/index.js";
import { svgModule, lies } from "../qrleser.js";

const BASE = "https://sandrastoerkel.github.io/notenlernapp/";
const form = (jahrgang, mug = false, dran = {}) => ({ jahrgang, mug, dran: { ...dranFor(jahrgang, mug ? "mug" : null), ...dran } });

test("optionsFor: „noch nichts“ und je Stufe „bis Stufe n · Titel“", () => {
  for (const p of PACKS) {
    const o = optionsFor(p);
    assert.equal(o.length, p.levels.length + 1, p.id);
    assert.deepEqual(o[0], { value: 0, label: "noch nichts" });
    assert.deepEqual(o.slice(1).map((x) => x.value), p.levels.map((l) => l.no));
  }
  const iv = optionsFor(PACKS.find((p) => p.id === "intervalle"));
  assert.equal(iv[4].label, "bis Stufe 4 · Rein, klein, groß ohne Hilfen");
});

test("linkFor: Voreinstellung ohne dran, MuG mit zweig=mug, eigene Auswahl nur mit den Abweichungen", () => {
  assert.equal(linkFor(BASE, form(6), PACKS), `${BASE}#klasse=6`);
  assert.equal(linkFor(BASE, form(6, true), PACKS), `${BASE}#klasse=6&zweig=mug`);
  assert.equal(linkFor(BASE, form(6, false, { intervalle: 6, dreiklang: 2 }), PACKS), `${BASE}#klasse=6&dran=intervalle:6,dreiklang:2`);
  // MuG mit Intervalle bis 10 = Voreinstellung des MuG → kein dran
  assert.equal(linkFor(BASE, form(7, true, { intervalle: 10 }), PACKS), `${BASE}#klasse=7&zweig=mug`);
  // dieselbe Zahl wie die Voreinstellung steht nie im Link, Reihenfolge der Pakete
  // geändert (Welle 16): Voreinstellung Tonleitern ab Jahrgang 6 ist 10 (vorher 13)
  assert.equal(linkFor(BASE, form(9, false, { dreiklang: 2, noten: 3, tonleitern: 10 }), PACKS), `${BASE}#klasse=9&dran=noten:3,dreiklang:2`);
  // 0 = „noch nichts“
  assert.equal(linkFor(BASE, form(5, false, { tonleitern: 0 }), PACKS), `${BASE}#klasse=5&dran=tonleitern:0`);
  // Basis mit Angabe nach „#“: die Angabe fällt weg
  assert.equal(linkFor(`${BASE}#lehrkraft`, form(8), PACKS), `${BASE}#klasse=8`);
  assert.equal(removeLinkFor(BASE), `${BASE}#klasse=keine`);
  assert.deepEqual(parseLink(removeLinkFor(BASE), PACKS), { keine: true });
});

// fester Zufall (Mulberry32)
function zufall(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

test("Rundlauf: jeder Link der Seite wird vom strengen Leser angenommen und ergibt genau die Auswahl", () => {
  const rnd = zufall(12);
  let n = 0;
  for (const j of JAHRGAENGE) {
    for (const mug of [false, true]) {
      const forms = [form(j, mug)];
      // je Paket einzeln jede Stufe 0 … Stufenzahl
      for (const p of PACKS) for (let k = 0; k <= p.levels.length; k++) forms.push(form(j, mug, { [p.id]: k }));
      // zufällige ganze Auswahlen
      for (let r = 0; r < 20; r++) forms.push(form(j, mug, Object.fromEntries(PACKS.map((p) => [p.id, Math.floor(rnd() * (p.levels.length + 1))]))));
      for (const f of forms) {
        const link = linkFor(BASE, f, PACKS);
        const k = parseLink(link, PACKS);
        assert.ok(k, link);
        assert.deepEqual(k, { jahrgang: j, zweig: mug ? "mug" : null, dran: f.dran }, link);
        // nur Abweichungen im Link
        const def = dranFor(j, mug ? "mug" : null);
        const m = /&dran=([^&]*)/.exec(link);
        const named = m ? m[1].split(",").map((x) => x.split(":")[0]) : [];
        assert.deepEqual(named, PACKS.filter((p) => f.dran[p.id] !== def[p.id]).map((p) => p.id), link);
        assert.equal(link.includes("zweig=mug"), mug);
        n++;
      }
    }
  }
  assert.ok(n > 900);
});

test("Voreinstellung: presetForm, isPreset, Beschriftung des Knopfs", () => {
  assert.deepEqual(presetForm(6), { jahrgang: 6, mug: false, dran: dranFor(6) });
  assert.deepEqual(presetForm(6, true).dran, dranFor(6, "mug"));
  assert.ok(isPreset(presetForm(7, true), PACKS));
  assert.ok(!isPreset(form(7, false, { dreiklang: 2 }), PACKS));
  assert.equal(presetLabel(6), "Voreinstellung für Jahrgang 6");
});

test("QR-Code: sprechende Beschriftung, Modulgröße ≥ 6, Ruhezone, Rücklesen ergibt den Link (kurz und lang)", () => {
  assert.equal(qrLabel(form(6)), "QR-Code für Jahrgang 6");
  assert.equal(qrLabel(form(6, true)), "QR-Code für Jahrgang 6, Musisches Gymnasium");
  assert.equal(qrLabel(form(6, false, { dreiklang: 2 })), "QR-Code für Jahrgang 6, eigene Auswahl");
  assert.equal(qrLabel(form(6)), `QR-Code für ${klasseText({ jahrgang: 6, zweig: null, dran: dranFor(6) })}`);
  assert.ok(QR_SCALE >= 6 && QR_SCALE_SMALL >= 6 && QR_SCALE > QR_SCALE_SMALL);
  const kurz = linkFor(BASE, form(6), PACKS);
  const lang = linkFor(BASE, form(13, true, { noten: 3, notenwerte: 4, intervalle: 6, tonleitern: 7, dreiklang: 10 }), PACKS);
  for (const [link, label, scale] of [[kurz, qrLabel(form(6)), QR_SCALE], [lang, "QR-Code für …", QR_SCALE], [removeLinkFor(BASE), REMOVE_LABEL, QR_SCALE_SMALL]]) {
    const svg = qrHtml(link, label, scale);
    assert.match(svg, /^<svg /);
    assert.ok(svg.includes(`aria-label="${label.replace(/&/g, "&amp;")}"`), label);
    const q = svgModule(svg);
    assert.ok(q.ruhe, "Ruhezone frei");
    // Breite in Pixeln = (Module + 2 · 4) · Modulgröße
    assert.ok(svg.includes(`width="${(q.size + 8) * scale}"`));
    assert.equal(lies(q).text, link);
  }
  assert.ok(svgModule(qrHtml(lang, "x")).version >= 7, "langer Link: Version ab 7");
  // zu lang für Version 10: nur der Hinweis
  assert.equal(qrHtml("x".repeat(300), "x"), `<p class="small muted">${QR_TOO_LONG}</p>`);
});

test("Basis des Links: Adresse ohne Suchteil und ohne „#…“", () => {
  assert.equal(baseOf({ origin: "https://sandrastoerkel.github.io", pathname: "/notenlernapp/", search: "?x", hash: "#lehrkraft" }), BASE);
});

test("Die Seite setzt nichts auf diesem Gerät: kein Spielstand, kein Speichern, kein localStorage", () => {
  const src = readFileSync(new URL("../../src/views/lehrkraft.js", import.meta.url), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
  for (const bad of ["ctx.state", "ctx.save", "localStorage", "setKlasse", "clearKlasse", "store.js"]) assert.ok(!src.includes(bad), bad);
});

test("Anrede: „Sie“ auf der Seite, kein „du“ in index.html (Abschnitt „Für Lehrkräfte“) und in lehrkraft.js", () => {
  const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
  const sec = html.slice(html.indexOf('<section id="view-lehrkraft"'), html.indexOf("</section>", html.indexOf('<section id="view-lehrkraft"')));
  const src = readFileSync(new URL("../../src/views/lehrkraft.js", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  const texts = (sec + src.match(/"[^"]*"|`[^`]*`/g).join(" ")).replace(/<!--[\s\S]*?-->/g, "");
  assert.ok(/\bSie\b/.test(sec) && /\bIhre\b/.test(sec));
  assert.ok(!/\b(du|dich|dir|dein|deine|deiner)\b/i.test(texts));
});

/* ---------- Korrektur nach der Prüfung Welle 11 (J-B9, J-B10/W-C8, L-B3) ---------- */
const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
const app = readFileSync(new URL("../../src/app.js", import.meta.url), "utf8");
const plainText = (s) => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

test("Dialog Jahrgang: sagt, was die Startseite zeigt und dass alles bis dahin offen ist (J-B9)", () => {
  assert.ok(app.includes("`Die Startseite zeigt dir dann, was in Jahrgang ${k.jahrgang} dran ist. Alle Stufen bis dahin sind sofort offen. Dein Fortschritt bleibt, es schließt sich nichts.`"));
  assert.ok(!app.includes("Alles bis dahin ist dann sofort offen."));
});

test("Hinweis bei einem Link, der nicht passt: ohne „App-Version“, mit nächstem Schritt (J-B10, W-C8)", () => {
  const bar = html.match(/<div class="update-bar" id="klasseBar"[^>]*>([\s\S]*?)<\/div>/)[1];
  const text = plainText(bar.match(/<span class="bar-text"[^>]*>([\s\S]*?)<\/span>/)[1]);
  assert.equal(text, "Dieser Link funktioniert hier nicht. Er ist unvollständig oder passt nicht zu dieser Version der App. Frag deine Lehrkraft nach einem neuen Link. Dein Fortschritt bleibt.");
  assert.ok(!/App-Version/.test(bar));
});

test("Seite „Für Lehrkräfte“: Voreinstellung „angelehnt an“, was auf den Geräten sofort offen ist (L-B3)", () => {
  const src = plainText(html.match(/<p class="small muted" id="tSource">([\s\S]*?)<\/p>/)[1]);
  assert.equal(src, "Voreinstellung angelehnt an den LehrplanPLUS (Gymnasium Bayern, Musik). Einiges steht dort nicht wörtlich – passen Sie die Auswahl bei Bedarf an.");
  const open = plainText(html.match(/<p class="small" id="tOpen">([\s\S]*?)<\/p>/)[1]);
  assert.equal(open, "Auf den Geräten der Klasse ist danach alles bis zur gewählten Stufe sofort offen; darüber hinaus gilt weiter ‚frei ab 8 von 10‘. Was einmal offen war, bleibt offen.");
  assert.ok(!html.includes("Voreinstellung nach dem LehrplanPLUS"));
  // beide Sätze in der Karte „Was ist dran?“, Anrede „Sie“
  const card = html.slice(html.indexOf("<h3>Was ist dran?</h3>"), html.indexOf("<h3>Link für die Klasse</h3>"));
  assert.ok(card.includes('id="tOpen"') && card.includes('id="tSource"'));
  assert.ok(!/\b(du|dein|deine)\b/i.test(plainText(card)));
});

/* ---------- Tonarten-Auswahl #tVz (Welle 13, Schritt 1; PLAN Welle 13, Abschnitt 9) ---------- */
import { vzOptions } from "../../src/views/lehrkraft.js";
import { VZ_WERTE, sameKlasse } from "../../src/klasse.js";

test("vz: Auswahl „bis 2 Vorzeichen“ … „bis 7 Vorzeichen“", () => {
  assert.deepEqual(vzOptions(), VZ_WERTE.map((n) => ({ value: n, label: `bis ${n} Vorzeichen` })));
  assert.equal(vzOptions().length, 6);
});

test("vz: Link nur mit vz ≠ 4; Rundlauf für alle Jahrgänge × Zweig × vz; nur die Angaben klasse, zweig, dran, vz", () => {
  let n = 0;
  for (const j of JAHRGAENGE) for (const mug of [false, true]) for (const vz of VZ_WERTE) {
    for (const f of [{ ...form(j, mug), vz }, { ...form(j, mug, { noten: 3 }), vz }]) {
      const link = linkFor(BASE, f, PACKS);
      const k = parseLink(link, PACKS);
      assert.deepEqual(k, { jahrgang: j, zweig: mug ? "mug" : null, dran: f.dran, ...(vz !== 4 ? { vz } : {}) }, link);
      assert.equal(/&vz=\d$/.test(link), vz !== 4, link);
      const keys = link.slice(link.indexOf("#") + 1).split("&").map((p) => p.split("=")[0]);
      assert.ok(keys.every((key) => ["klasse", "zweig", "dran", "vz"].includes(key)), link);
      n++;
    }
  }
  assert.equal(n, 9 * 2 * 6 * 2);
  assert.equal(linkFor(BASE, { ...form(7), vz: 3 }, PACKS), `${BASE}#klasse=7&vz=3`);
  assert.equal(linkFor(BASE, { ...form(7), vz: 4 }, PACKS), `${BASE}#klasse=7`);
});

test("vz: Voreinstellung nur mit 4; presetForm setzt die Tonarten zurück; Beschriftung des QR-Codes nennt sie", () => {
  for (const j of JAHRGAENGE) for (const mug of [false, true]) {
    assert.ok(isPreset(presetForm(j, mug), PACKS));
    assert.ok(isPreset({ ...presetForm(j, mug), vz: 4 }, PACKS));
    for (const vz of VZ_WERTE.filter((v) => v !== 4)) assert.ok(!isPreset({ ...presetForm(j, mug), vz }, PACKS), `${j} ${vz}`);
    // ohne Feld vz: Tonarten bis 4
    assert.ok(!("vz" in presetForm(j, mug)));
    assert.ok(sameKlasse(parseLink(linkFor(BASE, presetForm(j, mug), PACKS), PACKS), parseLink(`#klasse=${j}${mug ? "&zweig=mug" : ""}&vz=4`, PACKS)));
  }
  assert.equal(qrLabel({ ...form(7), vz: 3 }), "QR-Code für Jahrgang 7, Tonarten bis 3 Vorzeichen");
  assert.equal(qrLabel({ ...form(7, true, { noten: 3 }), vz: 7 }), "QR-Code für Jahrgang 7, Musisches Gymnasium, eigene Auswahl, Tonarten bis 7 Vorzeichen");
  assert.equal(qrLabel({ ...form(7), vz: 4 }), "QR-Code für Jahrgang 7");
});

test("vz: der längste Link (alle Pakete abweichend, MuG, vz) passt in den QR-Code und liest sich zurück", () => {
  // je Paket der Wert mit den meisten Ziffern, der von der Voreinstellung abweicht
  for (const j of JAHRGAENGE) for (const vz of [2, 7]) {
    const def = dranFor(j, "mug");
    const dran = Object.fromEntries(PACKS.map((p) => [p.id, def[p.id] === p.levels.length ? p.levels.length - 1 : p.levels.length]));
    const f = { jahrgang: j, mug: true, dran, vz };
    const link = linkFor(BASE, f, PACKS);
    assert.ok(link.includes("&dran=") && link.endsWith(`&vz=${vz}`), link);
    const svg = qrHtml(link, qrLabel(f));
    assert.match(svg, /^<svg /, link);
    assert.equal(lies(svgModule(svg)).text, link);
  }
});

test("Seite „Für Lehrkräfte“: Auswahl #tVz in der Karte „Was ist dran?“ mit Hinweis; Satz „Der Link enthält nur …“ nennt die Tonarten", () => {
  const card = html.slice(html.indexOf("<h3>Was ist dran?</h3>"), html.indexOf("<h3>Link für die Klasse</h3>"));
  assert.ok(card.includes('<select id="tVz"'));
  assert.ok(card.indexOf('id="tDran"') < card.indexOf('id="tVz"'), "unter den Paketen");
  assert.ok(plainText(card).includes("Tonarten bei Stufendreiklängen und Dominantseptakkord"));
  assert.ok(plainText(card).includes("Gilt für die Stufen 9 bis 16 von „Dreiklänge“."));
  const intro = plainText(html.match(/<section id="view-lehrkraft"[\s\S]*?<p class="muted">([\s\S]*?)<\/p>/)[1]);
  // geändert (Welle 15 E, Text T1): der Satz nennt zusätzlich den Vorschlag zum Wiederholen (neue Angabe stoff im Link);
  // der Wortlaut bis Welle 16 steht jetzt in der Zeile „nicht mehr“
  assert.ok(intro.includes("Der Link enthält nur den Jahrgang, die Auswahl der Stufen, die Auswahl der Tonarten und Ihren Vorschlag zum Wiederholen – keine Namen, keine Ergebnisse."));
  assert.ok(!intro.includes("Der Link enthält nur den Jahrgang und die Auswahl der Stufen"));
  assert.ok(!intro.includes("Der Link enthält nur den Jahrgang, die Auswahl der Stufen und die Auswahl der Tonarten – keine Namen, keine Ergebnisse."));
  // neue Klassen nur mit dem Vorsatz lk-vz- (vorhandene Klassen dran-row, dran-pack, small, muted werden mitbenutzt)
  const classes = [...card.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/));
  for (const c of classes) assert.ok(c.startsWith("lk-vz-") || ["dran-row", "dran-pack", "small", "muted", "card", "stack", "row", "btn", "ghost"].includes(c), c);
});

/* ---------- Welle 14, AP 2: Satz zum Hören unter den Paketen (PLAN Welle 14, Abschnitt 9) ---------- */
import { HOEREN_HINWEIS, dranNoteHtml, init as initLehrkraft } from "../../src/views/lehrkraft.js";
import { mitHoeren, HOEREN_STUMMEL } from "../hoeren-stummel.js";

test("Satz „Hören braucht Ton …“: Wortlaut, nur mit dem Paket „Hören“", () => {
  assert.equal(HOEREN_HINWEIS, "Hören braucht Ton – am besten mit Kopfhörern. Wer nicht hören kann, überspringt diese Stufen; nichts anderes hängt davon ab.");
  const ohne = PACKS.filter((p) => p.id !== "hoeren");
  assert.equal(dranNoteHtml(ohne), "");
  assert.equal(dranNoteHtml([]), "");
  assert.equal(dranNoteHtml(undefined), "");
  assert.equal(dranNoteHtml([...ohne, HOEREN_STUMMEL]), `<p class="small muted">${HOEREN_HINWEIS}</p>`);
});

// kleines Ersatz-DOM: je Selektor ein Element mit innerHTML und addEventListener
function fakeDom() {
  const els = new Map();
  const el = () => ({ innerHTML: "", textContent: "", value: "", hidden: false, disabled: false, checked: false,
    addEventListener() {}, querySelectorAll: () => [], focus() {}, showModal() {}, close() {} });
  globalThis.document = { querySelector: (s) => { if (!els.has(s)) els.set(s, el()); return els.get(s); } };
  return els;
}

test("Seite „Für Lehrkräfte“: der Satz steht unter den Zeilen der Pakete in #tDran, nur mit „Hören“", () => {
  const alt = globalThis.document;
  try {
    for (const packs of [mitHoeren(PACKS), PACKS.filter((p) => p.id !== "hoeren")]) {
      const els = fakeDom();
      initLehrkraft({ packs, show() {}, renderTop() {} });
      const h = els.get("#tDran").innerHTML;
      const mit = packs.some((p) => p.id === "hoeren");
      assert.equal(h.includes(HOEREN_HINWEIS), mit);
      assert.equal(h.split(HOEREN_HINWEIS).length - 1, mit ? 1 : 0);
      if (mit) {
        assert.ok(h.lastIndexOf('class="dran-row"') < h.indexOf(HOEREN_HINWEIS), "unter den Paketen");
        assert.ok(h.indexOf('data-pack="hoeren"') < h.indexOf(HOEREN_HINWEIS));
        assert.ok(h.trimEnd().endsWith(`${HOEREN_HINWEIS}</p>`));
      }
    }
  } finally { globalThis.document = alt; }
});

/* ---------- Welle Kadenz, AP 6: Satz unter den Tonarten und Zeile „Kadenz und Akkordsymbole“ (neue Fälle) ---------- */
// Titel geändert (Welle Hören 2, AP 5b; Prüfung AP 5b, C4): der Test prüft drei Sätze
test("Welle Kadenz, Hören 2 und Liedanfänge (Korrektur-AP): #tVzNote – erster Satz unverändert, ein Satz „Ebenso …“ für „Kadenz und Akkordsymbole“ und die Stufen 5 bis 8 von „Hören 2“", () => {
  const note = html.match(/<p class="small muted lk-vz-note" id="tVzNote">([\s\S]*?)<\/p>/);
  assert.ok(note, "#tVzNote mit den Klassen wie bisher");
  // geändert (Welle Hören 2, AP 5b; PLAN Welle „Hören 2“, Abschnitt 7, F16, T55, Z12): dritter Satz „Ebenso für die
  // Stufen 5 bis 8 von „Hören 2“.“ – die Stufen 5 bis 8 von „Hören 2“ hängen ebenso von der Tonarten-Auswahl ab; die
  // ersten zwei Sätze bleiben Zeichen für Zeichen
  // geändert (Welle Liedanfänge, Korrektur-AP, 31.12.2026, Entwurf): die zwei „Ebenso …“-Sätze zu einem zusammengezogen
  // („… „Kadenz und Akkordsymbole“ und für die Stufen 5 bis 8 von „Hören 2“.“); der erste Satz bleibt Zeichen für Zeichen
  assert.equal(plainText(note[1]), "Gilt für die Stufen 9 bis 16 von „Dreiklänge“. Ebenso für alle Stufen von „Kadenz und Akkordsymbole“ und für die Stufen 5 bis 8 von „Hören 2“.");
  // der Paketname im Satz ist der Titel des Pakets (kein eigener Text)
  assert.ok(note[1].includes(`„${PACKS.find((p) => p.id === "kadenz").title}“`));
  // genau einmal auf der Seite, in der Karte „Was ist dran?“ unter der Auswahl #tVz
  const card = html.slice(html.indexOf("<h3>Was ist dran?</h3>"), html.indexOf("<h3>Link für die Klasse</h3>"));
  assert.equal(html.split('id="tVzNote"').length - 1, 1);
  assert.ok(card.indexOf('id="tVz"') < card.indexOf('id="tVzNote"'));
});

test("Welle Kadenz: Karte „Was ist dran?“ hat die Zeile „Kadenz und Akkordsymbole“ zwischen „Dreiklänge“ und „Hören“, Auswahl „noch nichts“ bis Stufe 8", () => {
  const alt = globalThis.document;
  try {
    const els = fakeDom();
    initLehrkraft({ packs: PACKS, show() {}, renderTop() {} });
    const h = els.get("#tDran").innerHTML;
    const zeilen = [...h.matchAll(/<span class="dran-pack">([^<]*)<\/span>\s*<select data-pack="([^"]+)">([\s\S]*?)<\/select>/g)];
    assert.deepEqual(zeilen.map((m) => m[2]), PACKS.map((p) => p.id));
    const kd = zeilen.find((m) => m[2] === "kadenz");
    assert.equal(kd[1], "Kadenz und Akkordsymbole");
    const ids = zeilen.map((m) => m[2]);
    assert.equal(ids.indexOf("kadenz"), ids.indexOf("dreiklang") + 1);
    assert.equal(ids.indexOf("hoeren"), ids.indexOf("kadenz") + 1);
    const werte = [...kd[3].matchAll(/<option value="(\d+)">/g)].map((m) => +m[1]);
    assert.deepEqual(werte, [0, 1, 2, 3, 4, 5, 6, 7, 8]);
    // Voreinstellung: Jahrgang 5 und 6 „noch nichts“, ab 7 alle acht (mit und ohne Musisches Gymnasium)
    for (const j of [5, 6, 7, 8, 13]) for (const mug of [false, true]) assert.equal(presetForm(j, mug).dran.kadenz, j >= 7 ? 8 : 0, `${j} ${mug}`);
  } finally { globalThis.document = alt; }
});

/* ---------- Welle 15 F, AP 2: Karte „In mebis als Lernpaket“ (PLAN Welle 15 F, „Texte“, freigegeben 09.12.2026) ---------- */
import {
  MEBIS_TITEL, MEBIS_TEXT, MEBIS_KNOPF, MEBIS_SO, MEBIS_ERSTELLT, MEBIS_NICHT, mebisKlasse, saveZip, mebisLaden,
  mebisKnopf, mebisMsgKlasse, MEBIS_MSG_KLASSE, render as renderLehrkraft,
} from "../../src/views/lehrkraft.js";
import { paketName, PAKET_DATEIEN } from "../../src/mebis-paket.js";
import { resolveObjectURL } from "node:buffer";

const lkSection = html.slice(html.indexOf('<section id="view-lehrkraft"'), html.indexOf("</section>", html.indexOf('<section id="view-lehrkraft"')));
const mebisCard = (() => {
  const i = lkSection.lastIndexOf('<div class="card stack">', lkSection.indexOf('id="tMebis"'));
  return lkSection.slice(i, lkSection.indexOf('<div class="row"><button class="btn ghost" id="tBack">'));
})();
const textOf = (src, id) => plainText(src.match(new RegExp(`<[a-z0-9]+ [^>]*id="${id}"[^>]*>([\\s\\S]*?)</`))[1]);

test("mebis: Texte wörtlich wie freigegeben (Konstanten)", () => {
  assert.equal(MEBIS_TITEL, "In mebis als Lernpaket");
  assert.equal(MEBIS_TEXT, "Sie können Notenheld als Lernpaket (SCORM) in Ihren mebis-Kurs legen. Dann speichert mebis den Fortschritt im Kurs – mit dem Konto der Schülerin oder des Schülers, auch auf einem anderen Gerät. Das Paket enthält die Einstellung oben.");
  assert.equal(MEBIS_KNOPF, "Als mebis-Lernpaket herunterladen");
  assert.equal(MEBIS_SO, "So geht es: Kurs → Bearbeiten einschalten → Material oder Aktivität anlegen → Lernpaket → Datei hineinziehen. Darstellung „Aktuelles Fenster“, „Neuen Versuch erzwingen“: Nein. Notenheld gibt keine Bewertung an mebis. mebis zeigt trotzdem eine Bewertungsspalte mit 0 – bitte verbergen Sie sie in den Bewertungen. Der Stand bleibt, solange der Kurs ihn aufbewahrt (meist bis zum Schuljahresende) – zusätzlich kann jede Schülerin und jeder Schüler eine Sicherung als Datei speichern.");
  assert.equal(MEBIS_ERSTELLT("notenheld-mebis-jahrgang-7.zip"), "Lernpaket erstellt: notenheld-mebis-jahrgang-7.zip");
  assert.equal(MEBIS_NICHT, "Das Lernpaket konnte nicht erstellt werden. Prüfen Sie die Internetverbindung und versuchen Sie es noch einmal.");
});

test("mebis: Karte auf „Für Lehrkräfte“ – Texte wörtlich in index.html, Knopf sichtbar, unter der Einstellung, vor „Zurück zur App“", () => {
  assert.ok(mebisCard.length > 0 && lkSection.includes(mebisCard));
  assert.equal(textOf(mebisCard, "tMebisTitel"), MEBIS_TITEL);
  assert.match(mebisCard, /<h3 id="tMebisTitel">/);
  assert.equal(textOf(mebisCard, "tMebisText"), MEBIS_TEXT);
  assert.equal(textOf(mebisCard, "tMebisSo"), MEBIS_SO);
  // Knopf mit genau diesem Text, sichtbar (Sandra 10.12.2026, Punkt 5: bis zum Kollegentest sichtbar)
  assert.ok(mebisCard.includes(`<button class="btn primary" id="tMebis">${MEBIS_KNOPF}</button>`));
  assert.ok(!/\bhidden\b/.test(mebisCard), "nichts in der Karte versteckt");
  assert.equal((html.match(/id="tMebis"/g) || []).length, 1);
  // Meldung: leer, aria-live, Klasse der Meldung
  assert.ok(mebisCard.includes(`<p class="${MEBIS_MSG_KLASSE}" id="tMebisMsg" aria-live="polite"></p>`));
  // Reihenfolge: Text, Knopf, Meldung, „So geht es“
  const at = (s) => mebisCard.indexOf(s);
  assert.ok(at('id="tMebisTitel"') < at('id="tMebisText"') && at('id="tMebisText"') < at('id="tMebis"')
    && at('id="tMebis"') < at('id="tMebisMsg"') && at('id="tMebisMsg"') < at('id="tMebisSo"'));
  // „die Einstellung oben“: Jahrgang, Auswahl und Tonarten stehen auf der Seite über der Karte
  const card = lkSection.indexOf(mebisCard);
  for (const id of ["tJahrgang", "tMug", "tDran", "tVz", "tPreset", "tLink"]) assert.ok(lkSection.indexOf(`id="${id}"`) < card, id);
  assert.ok(card + mebisCard.length <= lkSection.indexOf('id="tBack"'));
  // Anrede „Sie“, kein „du“; neue Klassen nur mit dem Vorsatz lk-mebis-
  assert.ok(!/\b(du|dich|dir|dein|deine|deiner)\b/i.test(plainText(mebisCard)));
  const classes = [...mebisCard.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/));
  for (const c of classes) assert.ok(c.startsWith("lk-mebis-") || ["card", "stack", "row", "btn", "primary", "small", "muted"].includes(c), c);
});

test("mebis: CSS-Abschnitt „Lehrkräfte: mebis“ nur mit lk-mebis-, Farben nur über Tokens", () => {
  const css = readFileSync(new URL("../../css/style.css", import.meta.url), "utf8");
  const head = "/* ===== Lehrkräfte: mebis (";
  const i = css.indexOf(head);
  assert.ok(i > 0);
  const body = css.slice(css.indexOf("*/", i) + 2, css.indexOf("/* =====", i + head.length)).replace(/\/\*[\s\S]*?\*\//g, "");
  const sels = [...body.matchAll(/([^{}]+)\{/g)].map((m) => m[1]);
  for (const s of sels) for (const m of s.matchAll(/\.([a-zA-Z_][\w-]*)/g)) assert.ok(m[1].startsWith("lk-mebis-"), m[1]);
  assert.ok(!/#[0-9a-f]{3,8}\b|rgb|hsl/i.test(body), "keine Farbwerte, nur var(--…)");
  assert.match(body, /\.lk-mebis-ok \{[^}]*color: var\(--ok\)/);
  assert.match(body, /\.lk-mebis-nicht \{[^}]*color: var\(--bad\)/);
  assert.equal(mebisMsgKlasse(true), "small lk-mebis-msg lk-mebis-ok");
  assert.equal(mebisMsgKlasse(false), "small lk-mebis-msg lk-mebis-nicht");
});

test("#mebisBar: leerer, versteckter Behälter in der unteren Leiste (Text und Verdrahtung in AP 3), nicht auf „Für Lehrkräfte“", () => {
  const m = html.match(/<div class="update-bar" id="mebisBar" role="status" hidden>([\s\S]*?)<\/div>/);
  assert.ok(m, "#mebisBar");
  assert.ok(m[1].includes('<span class="bar-text" id="mebisBarText"></span>'));
  assert.ok(m[1].includes('<button class="btn ghost small" id="mebisBarClose">Schließen</button>'));
  assert.equal(plainText(m[1]), "Schließen");
  assert.ok(!lkSection.includes("mebisBar"));
  const nav = html.slice(html.indexOf('<nav class="tabs"'), html.indexOf("</nav>"));
  assert.ok(nav.indexOf('id="klasseBar"') < nav.indexOf('id="mebisBar"') && nav.indexOf('id="mebisBar"') < nav.indexOf('class="tabs-inner"'));
});

/* ---------- mebis: Abläufe ohne DOM ---------- */

test("mebisKlasse: die Einstellung des Formulars, wie im Link (Rundlauf über parseLink), als Kopie", () => {
  for (const j of JAHRGAENGE) for (const mug of [false, true]) for (const f of [form(j, mug), { ...form(j, mug, { noten: 3 }), vz: 6 }]) {
    const k = mebisKlasse(f);
    assert.deepEqual(parseLink(linkFor(BASE, f, PACKS), PACKS), parseLink(buildLinkOf(k), PACKS));
    assert.notEqual(k.dran, f.dran, "Kopie");
  }
});
import { buildLink } from "../../src/klasse.js";
const buildLinkOf = (k) => buildLink(BASE, k, PACKS);

// Ersatz für Navigator, Dokument, Blob, File, URL
function geraet({ mobil = false, ipad = false, share, canShare = () => true } = {}) {
  const log = { shared: null, anchors: [], blobs: [], revoked: [], later: [] };
  const nav = ipad ? { userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15", platform: "MacIntel", maxTouchPoints: 5 }
    : { userAgent: mobil ? "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)" : "Mozilla/5.0 (Macintosh)", platform: "MacIntel", maxTouchPoints: 0 };
  if (share) { nav.share = async (d) => { log.shared = d; return share(d); }; nav.canShare = canShare; }
  const doc = { createElement: (t) => { const a = { tag: t, click() { this.clicked = true; }, remove() { this.removed = true; } }; log.anchors.push(a); return a; },
    body: { appendChild(a) { a.appended = true; } } };
  class B { constructor(parts, o) { this.parts = parts; this.type = o.type; log.blobs.push(this); } }
  class F { constructor(parts, name, o) { this.parts = parts; this.name = name; this.type = o.type; } }
  const url = { createObjectURL: () => "blob:x", revokeObjectURL: (h) => log.revoked.push(h) };
  return { log, opt: { nav, doc, BlobCtor: B, FileCtor: F, url, later: (f) => log.later.push(f) } };
}

test("saveZip: Teilen-Blatt auf iPhone/iPad (application/zip), Abbruch still, sonst Download mit Freigabe der Adresse", async () => {
  const bytes = new Uint8Array([80, 75, 5, 6]);
  // iPhone und iPad (meldet sich als Mac mit Touchscreen): Teilen mit einer ZIP-Datei
  for (const g of [geraet({ mobil: true, share: () => {} }), geraet({ ipad: true, share: () => {} })]) {
    assert.equal(await saveZip(bytes, "p.zip", g.opt), "teilen");
    const f = g.log.shared.files[0];
    assert.equal(f.name, "p.zip");
    assert.equal(f.type, "application/zip");
    assert.equal(f.parts[0], bytes);
    assert.equal(g.log.anchors.length, 0);
  }
  // Abbruch im Teilen-Blatt: still, kein Download
  const ab = geraet({ mobil: true, share: () => { throw Object.assign(new Error("x"), { name: "AbortError" }); } });
  assert.equal(await saveZip(bytes, "p.zip", ab.opt), "abgebrochen");
  assert.equal(ab.log.anchors.length, 0);
  // anderer Fehler beim Teilen, Teilen nimmt keine Datei, Computer: Download
  for (const g of [geraet({ mobil: true, share: () => { throw new Error("NotAllowedError"); } }), geraet({ mobil: true, share: () => {}, canShare: () => false }),
    geraet({ share: () => {} }), geraet()]) {
    assert.equal(await saveZip(bytes, "p.zip", g.opt), "download");
    const a = g.log.anchors[0];
    assert.equal(a.download, "p.zip");
    assert.equal(a.href, "blob:x");
    assert.ok(a.appended && a.clicked && a.removed && a.hidden);
    assert.equal(g.log.blobs[0].type, "application/zip");
    assert.equal(g.log.blobs[0].parts[0], bytes);
    assert.deepEqual(g.log.revoked, []);
    g.log.later[0]();
    assert.deepEqual(g.log.revoked, ["blob:x"]);
  }
  // Computer: das Teilen-Blatt wird nie gefragt
  const pc = geraet({ share: () => {} });
  await saveZip(bytes, "p.zip", pc.opt);
  assert.equal(pc.log.shared, null);
  // ohne Blob oder document: kein Weg
  const g = geraet();
  assert.equal(await saveZip(bytes, "p.zip", { ...g.opt, BlobCtor: null }), "keiner");
  assert.equal(await saveZip(bytes, "p.zip", { ...g.opt, doc: null }), "keiner");
});

test("mebisLaden: baut mit der Einstellung des Formulars; Meldung erstellt / nicht erstellt / still nach Abbruch", async () => {
  const f = { ...form(7, true, { noten: 3 }), vz: 5 };
  const calls = [];
  const bauen = async (o) => { calls.push(o); return { name: "n.zip", bytes: new Uint8Array(1) }; };
  for (const [weg, ok, msg] of [["download", true, MEBIS_ERSTELLT("n.zip")], ["teilen", true, MEBIS_ERSTELLT("n.zip")],
    ["abgebrochen", true, ""], ["keiner", false, MEBIS_NICHT]]) {
    const r = await mebisLaden(f, PACKS, { bauen, speichern: async (b, n) => { assert.equal(n, "n.zip"); return weg; } });
    assert.deepEqual(r, { ok, msg }, weg);
  }
  assert.deepEqual(calls[0].k, mebisKlasse(f));
  assert.equal(calls[0].packs, PACKS);
  // Bauen scheitert (eine Datei fehlt) oder Speichern wirft: „konnte nicht erstellt werden“, nie gespeichert
  let gespeichert = 0;
  assert.deepEqual(await mebisLaden(f, PACKS, { bauen: async () => { throw new Error("nicht geladen: ./src/app.js"); }, speichern: async () => { gespeichert++; return "download"; } }),
    { ok: false, msg: MEBIS_NICHT });
  assert.equal(gespeichert, 0);
  assert.deepEqual(await mebisLaden(f, PACKS, { bauen, speichern: async () => { throw new Error("x"); } }), { ok: false, msg: MEBIS_NICHT });
});

// Ersatz-Knopf und -Meldung
const knopfEl = () => ({ disabled: false, attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, removeAttribute(k) { delete this.attrs[k]; } });
const msgEl = () => ({ textContent: "alt", className: "" });

test("mebisKnopf: gesperrt während des Bauens, kein zweites Bauen bei doppeltem Tippen, Meldung danach, wieder frei", async () => {
  const btn = knopfEl(), msg = msgEl();
  let n = 0, fertig;
  const laden = (f, packs) => { n++; assert.equal(packs, PACKS); assert.equal(f.jahrgang, 6); return new Promise((r) => { fertig = r; }); };
  const klick = mebisKnopf({ btn, msg, holeForm: () => form(6), packs: PACKS, laden });
  const p1 = klick();
  assert.equal(btn.disabled, true);
  assert.equal(btn.attrs["aria-busy"], "true");
  assert.equal(msg.textContent, "", "alte Meldung weg");
  const p2 = klick(), p3 = klick();
  assert.equal(n, 1, "nur ein Bau");
  assert.equal(await p2, null);
  assert.equal(await p3, null);
  fertig({ ok: true, msg: MEBIS_ERSTELLT("a.zip") });
  await p1;
  assert.equal(btn.disabled, false);
  assert.ok(!("aria-busy" in btn.attrs));
  assert.equal(msg.textContent, "Lernpaket erstellt: a.zip");
  assert.equal(msg.className, mebisMsgKlasse(true));
  // danach geht es wieder: zweiter Bau, diesmal gescheitert
  const p4 = klick();
  assert.equal(n, 2);
  fertig({ ok: false, msg: MEBIS_NICHT });
  await p4;
  assert.equal(msg.textContent, MEBIS_NICHT);
  assert.equal(msg.className, mebisMsgKlasse(false));
  assert.equal(btn.disabled, false);
  // wirft laden selbst, ist der Knopf danach trotzdem wieder frei
  const k2 = mebisKnopf({ btn, msg, holeForm: () => form(6), packs: PACKS, laden: async () => { throw new Error("x"); } });
  await assert.rejects(k2());
  assert.equal(btn.disabled, false);
  assert.ok(!("aria-busy" in btn.attrs));
});

/* ---------- mebis: die ganze Seite mit Ersatz-DOM, echtem Paketbauer und den Dateien des Repos ---------- */

const ROOT = new URL("../../", import.meta.url);
const dateiCache = new Map();
const holeDatei = (p) => { if (!dateiCache.has(p)) dateiCache.set(p, readFileSync(new URL(p, ROOT))); return dateiCache.get(p); };

// Einträge einer ZIP-Datei („stored“): Name → Bytes (lokale Köpfe nacheinander)
function zipEintraege(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), out = new Map();
  let o = 0;
  while (v.getUint32(o, true) === 0x04034b50) {
    assert.equal(v.getUint16(o + 8, true), 0, "stored");
    const size = v.getUint32(o + 18, true), nl = v.getUint16(o + 26, true), xl = v.getUint16(o + 28, true);
    const name = new TextDecoder().decode(bytes.subarray(o + 30, o + 30 + nl));
    out.set(name, bytes.subarray(o + 30 + nl + xl, o + 30 + nl + xl + size));
    o += 30 + nl + xl + size;
  }
  return out;
}
const unattr = (t) => t.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

// Ersatz-DOM der Seite: Elemente je Selektor, Ereignisse, Auswahl je Paket in #tDran
function seitenDom(packs) {
  const els = new Map(), anchors = [];
  const el = (sel) => ({
    sel, innerHTML: "", textContent: "", value: "", hidden: false, disabled: false, checked: false, className: "", attrs: {}, on: {},
    addEventListener(t, f) { (this.on[t] ||= []).push(f); },
    setAttribute(k, v) { this.attrs[k] = v; }, removeAttribute(k) { delete this.attrs[k]; },
    querySelectorAll: () => [], focus() {}, showModal() {}, close() {},
  });
  const $ = (s) => { if (!els.has(s)) els.set(s, el(s)); return els.get(s); };
  const selects = packs.map((p) => ({ dataset: { pack: p.id }, value: "0", closest() { return this; } }));
  // #tStoff (Welle 15 E): Häkchen und Zähler aus dem gesetzten HTML; jede Zuweisung an innerHTML ersetzt die Kinder (wie im
  // Browser). querySelector kennt die Formen [data-lk-id="…"], [data-lk-all="…"], [data-lk-count="…"] und [data-lk-all].
  const stoffBox = $("#tStoff");
  let stoffHtml = "", kinder = [];
  Object.defineProperty(stoffBox, "innerHTML", {
    get: () => stoffHtml,
    set(h) {
      stoffHtml = h;
      kinder = [...h.matchAll(/<(input|span)\b([^>]*)>([^<]*)/g)].flatMap((m) => {
        const a = /data-lk-(id|all|count)="([^"]*)"/.exec(m[2]);
        if (!a) return [];
        const key = { id: "lkId", all: "lkAll", count: "lkCount" }[a[1]];
        return [{ attr: a[1], dataset: { [key]: a[2] }, checked: / checked\b/.test(m[2]), indeterminate: false,
          textContent: m[1] === "span" ? m[3] : "", type: m[1] === "input" ? "checkbox" : undefined, focused: 0, focus() { this.focused++; } }];
      });
    },
  });
  stoffBox.querySelector = (sel) => {
    const m = /^\[data-lk-(id|all|count)(?:="([^"]*)")?\]$/.exec(sel);
    if (!m) throw new Error(`Ersatz-DOM kennt ${sel} nicht`);
    return kinder.find((k) => k.attr === m[1] && (m[2] === undefined || Object.values(k.dataset)[0] === m[2])) || null;
  };
  stoffBox.querySelectorAll = (sel) => kinder.filter((k) => sel === `input[data-lk-${k.attr}]`);
  $("#tDran").querySelectorAll = () => selects;
  const doc = {
    querySelector: $,
    createElement: (t) => { const a = { tag: t, click() { anchors.push(this); }, remove() {} }; return a; },
    body: { appendChild() {} },
  };
  const fire = (s, t = "click", e = {}) => Promise.all(($(s).on[t] || []).map((f) => f({ target: e.target })));
  return { $, doc, selects, anchors, fire };
}

async function mitSeite(packs, fn, { fetchFehlt = null } = {}) {
  const alt = { document: globalThis.document, location: globalThis.location, fetch: globalThis.fetch };
  const geholt = [];
  const s = seitenDom(packs);
  globalThis.document = s.doc;
  globalThis.location = { origin: "https://sandrastoerkel.github.io", pathname: "/notenlernapp/" };
  globalThis.fetch = async (url) => {
    geholt.push(url);
    assert.ok(url.startsWith("./"), url);
    if (fetchFehlt && url === fetchFehlt) return { ok: false, status: 404 };
    const buf = holeDatei(url.slice(2));
    return { ok: true, text: async () => buf.toString("utf8"), arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) };
  };
  try {
    initLehrkraft({ packs, show() {}, renderTop() {} });
    renderLehrkraft();
    return await fn({ ...s, geholt });
  } finally {
    globalThis.document = alt.document; globalThis.location = alt.location; globalThis.fetch = alt.fetch;
  }
}

// Knopf tippen, heruntergeladene ZIP lesen: { name, klasse (data-klasse), msg }
async function lade(s) {
  const vorher = s.anchors.length;
  await s.fire("#tMebis");
  assert.equal(s.anchors.length, vorher + 1, "ein Download");
  const a = s.anchors.at(-1);
  const blob = resolveObjectURL(a.href);
  const zip = zipEintraege(new Uint8Array(await blob.arrayBuffer()));
  assert.equal(blob.type, "application/zip");
  const index = new TextDecoder().decode(zip.get("index.html"));
  const tag = index.match(/<html\b[^>]*>/g);
  assert.equal(tag.length, 1);
  assert.match(tag[0], / data-modus="mebis"/);
  return { name: a.download, klasse: unattr(tag[0].match(/ data-klasse="([^"]*)"/)[1]), msg: s.$("#tMebisMsg").textContent, cls: s.$("#tMebisMsg").className, zip };
}

// Prüft die Zusage „Das Paket enthält die Einstellung oben“: data-klasse = die Einstellung, die die Seite gerade zeigt
// (Link #tLink, Beschreibung #tWhat), Dateiname nach AP 1 aus derselben Einstellung, Meldung mit diesem Namen
function pruefePaket(s, r, wie) {
  const oben = parseLink(s.$("#tLink").textContent, PACKS);
  assert.ok(oben, wie);
  const imPaket = parseLink(r.klasse, PACKS);
  assert.deepEqual(imPaket, oben, wie);
  assert.equal(klasseText(imPaket), s.$("#tWhat").textContent, wie);
  assert.equal(r.name, paketName(oben, PACKS), wie);
  assert.equal(r.msg, MEBIS_ERSTELLT(r.name), wie);
  assert.equal(r.cls, mebisMsgKlasse(true), wie);
  assert.equal(s.$("#tMebis").disabled, false, wie);
}

test("„Das Paket enthält die Einstellung oben“: data-klasse und Dateiname folgen jeder Änderung auf der Seite", async () => {
  await mitSeite(PACKS, async (s) => {
    const jahrgang = (j) => { s.$("#tJahrgang").value = String(j); return s.fire("#tJahrgang", "change"); };
    const mug = (on) => { s.$("#tMug").checked = on; return s.fire("#tMug", "change"); };
    const dran = (id, n) => { const sel = s.selects.find((x) => x.dataset.pack === id); sel.value = String(n); return s.fire("#tDran", "change", { target: sel }); };
    const vz = (n) => { s.$("#tVz").value = String(n); return s.fire("#tVz", "change"); };
    const preset = () => s.fire("#tPreset");
    const namen = new Set();
    const schritt = async (wie) => { const r = await lade(s); pruefePaket(s, r, wie); namen.add(r.name); return r; };

    // Start: Jahrgang 5, Voreinstellung
    let r = await schritt("Start");
    assert.equal(r.name, "notenheld-mebis-jahrgang-5.zip");
    assert.equal(r.klasse, "klasse=5");
    await jahrgang(7); r = await schritt("Jahrgang 7");
    assert.equal(r.name, "notenheld-mebis-jahrgang-7.zip");
    await mug(true); r = await schritt("MuG");
    assert.equal(r.name, "notenheld-mebis-jahrgang-7-mug.zip");
    assert.equal(r.klasse, "klasse=7&zweig=mug");
    await dran("noten", 3); r = await schritt("eigene Auswahl");
    assert.equal(r.name, "notenheld-mebis-eigene-auswahl.zip");
    assert.equal(parseLink(r.klasse, PACKS).dran.noten, 3);
    await vz(6); r = await schritt("Tonarten 6");
    assert.equal(parseLink(r.klasse, PACKS).vz, 6);
    await preset(); r = await schritt("Voreinstellung");
    assert.equal(r.klasse, "klasse=7&zweig=mug");
    await vz(3); r = await schritt("nur Tonarten");
    assert.equal(r.name, "notenheld-mebis-eigene-auswahl.zip");
    await mug(false); r = await schritt("MuG aus");
    assert.equal(r.klasse, "klasse=7");
    // die Meldung der vorigen Einstellung verschwindet mit der Änderung
    await jahrgang(9);
    assert.equal(s.$("#tMebisMsg").textContent, "");
    await schritt("Jahrgang 9");

    // zufällige Folgen von Änderungen (fester Zufall): nach jeder ein Paket
    const rnd = zufall(15);
    const pick = (a) => a[Math.floor(rnd() * a.length)];
    for (let i = 0; i < 30; i++) {
      const p = pick(PACKS);
      const aktion = pick([
        () => jahrgang(pick(JAHRGAENGE)), () => mug(rnd() < 0.5), () => dran(p.id, Math.floor(rnd() * (p.levels.length + 1))),
        () => vz(pick(VZ_WERTE)), preset,
      ]);
      await aktion();
      await schritt(`Zufall ${i}`);
    }
    assert.ok(namen.size >= 5, [...namen].join(" "));

    // Seite neu öffnen: wieder Jahrgang 5 – das Paket auch
    renderLehrkraft();
    r = await schritt("neu geöffnet");
    assert.equal(r.klasse, "klasse=5");
  });
});

test("Ganzes Paket über die Seite: Manifest und alle Dateien, index.html wie in der App bis auf <html …> und Manifest-Link", async () => {
  await mitSeite(PACKS, async (s) => {
    const r = await lade(s);
    assert.deepEqual([...r.zip.keys()], ["imsmanifest.xml", ...PAKET_DATEIEN.map((p) => p.slice(2))]);
    const index = new TextDecoder().decode(r.zip.get("index.html"));
    assert.ok(index.includes(MEBIS_KNOPF));
    assert.ok(!index.includes('<link rel="manifest"'));
    assert.deepEqual(r.zip.get("src/views/lehrkraft.js"), new Uint8Array(holeDatei("src/views/lehrkraft.js")));
  });
});

test("Seite: doppeltes Tippen baut nur ein Paket; Knopf während des Bauens gesperrt", async () => {
  await mitSeite(PACKS, async (s) => {
    const p1 = s.fire("#tMebis");
    assert.equal(s.$("#tMebis").disabled, true);
    assert.equal(s.$("#tMebis").attrs["aria-busy"], "true");
    const p2 = s.fire("#tMebis");
    await Promise.all([p1, p2]);
    assert.equal(s.anchors.length, 1, "ein Download");
    assert.equal(s.geholt.length, PAKET_DATEIEN.length, "jede Datei einmal geholt");
    assert.equal(s.$("#tMebis").disabled, false);
    assert.ok(!("aria-busy" in s.$("#tMebis").attrs));
  });
});

test("Seite: fehlt eine Datei (kein Netz, nicht im Cache), steht „… konnte nicht erstellt werden …“, kein Download, Knopf wieder frei", async () => {
  for (const fehlt of ["./src/app.js", "./index.html", PAKET_DATEIEN.at(-1)]) {
    await mitSeite(PACKS, async (s) => {
      await s.fire("#tMebis");
      assert.equal(s.anchors.length, 0, fehlt);
      assert.equal(s.$("#tMebisMsg").textContent, MEBIS_NICHT, fehlt);
      assert.equal(s.$("#tMebisMsg").className, mebisMsgKlasse(false), fehlt);
      assert.equal(s.$("#tMebis").disabled, false, fehlt);
    }, { fetchFehlt: fehlt });
  }
});

// Welle 16 (B7): neue Zeile „Ganz- und Halbtonschritte“, Tonleitern-Auswahl mit neuen Nummern und Titeln
test("Welle 16: Auswahl für Tonschritte (3 Stufen) und Tonleitern (10 Stufen, neue Nummern)", () => {
  const labels = (id) => optionsFor(PACKS.find((p) => p.id === id)).map((o) => o.label);
  assert.equal(PACKS.find((p) => p.id === "schritte").title, "Ganz- und Halbtonschritte");
  assert.deepEqual(labels("schritte"), ["noch nichts", "bis Stufe 1 · Ganz- und Halbtonschritte in C-Dur",
    "bis Stufe 2 · Bauplan der Dur-Tonleiter", "bis Stufe 3 · Ganz- und Halbtonschritte ohne Hilfen"]);
  const t = labels("tonleitern");
  assert.equal(t.length, 11);
  assert.equal(t[1], "bis Stufe 1 · Welcher Ton fehlt?");
  assert.equal(t[10], "bis Stufe 10 · Parallele Molltonart ohne Hilfen");
  // Reihenfolge der Zeilen wie PACKS: Tonschritte vor Intervallen
  assert.deepEqual(PACKS.map((p) => p.id).slice(1, 4), ["notenwerte", "schritte", "intervalle"]);
});

/* ---------- Welle 15 E, AP 2: Karte „Vorschlag zum Wiederholen“ (PLAN Welle 15 E, Abschnitte 3.4, 3.5, 4, 5; Texte Entwurf) ---------- */
import {
  STOFF_TITEL, STOFF_TEXT, STOFF_HINWEIS, STOFF_LEEREN, stoffZahlText, stoffGewaehlt, stoffStufeLabel, stoffGruppen,
  stoffFormToggle, stoffFormHtml, stoffFormApply,
} from "../../src/views/lehrkraft.js";
import { inBox } from "../../src/repeat.js";
import { qrMatrix } from "../../src/qr.js";
import { vorschlagText } from "../../src/klasse.js";

// Stufen ohne Hilfen je Paket, unabhängig von klasse.stoffWaehlbar abgeleitet (repeat.inBox, Nummer level.no ?? i + 1)
const ohneHilfen = (p) => p.levels.map((l, i) => ({ l, no: l.no ?? i + 1 })).filter((x) => inBox(x.l));
const ALLE_IDS = PACKS.flatMap((p) => ohneHilfen(p).map((x) => x.l.id));
const MIT_HILFEN = PACKS.flatMap((p) => p.levels.filter((l) => !inBox(l)).map((l) => l.id));
// erwartete Reihenfolge einer Auswahl: Reihenfolge der Pakete und Stufen
const geordnet = (ids) => ALLE_IDS.filter((id) => ids.includes(id));
const stoffCard = (() => {
  const i = lkSection.lastIndexOf('<div class="card stack">', lkSection.indexOf('id="tStoff"'));
  return lkSection.slice(i, lkSection.indexOf("</div>\n", lkSection.indexOf('id="tStoffLeer"')) + 7);
})();

test("Vorschlag: Texte T2–T7 wörtlich (Entwurf, Abschnitt 5)", () => {
  assert.equal(STOFF_TITEL, "Vorschlag zum Wiederholen");
  assert.equal(STOFF_TEXT, "Haken Sie an, was Ihre Klasse wiederholen soll. Bei „Wiederholen nach Stoff“ sind diese Stufen dann angehakt. Es bleibt ein Vorschlag: Jede Schülerin und jeder Schüler kann die Auswahl ändern und Ihren Vorschlag mit einem Knopf zurückholen.");
  assert.equal(STOFF_HINWEIS, "Zur Wahl stehen die Stufen ohne Hilfen. Der Vorschlag öffnet und sperrt nichts: Eine Stufe, die auf einem Gerät noch nicht offen ist, kommt dort erst in die Runde, wenn sie offen ist. Einen Vorschlag nehmen Sie zurück, indem Sie einen neuen Link ohne Vorschlag weitergeben.");
  assert.equal(STOFF_LEEREN, "Vorschlag leeren");
  assert.equal(stoffZahlText(0), "Kein Vorschlag");
  assert.equal(stoffZahlText(1), "1 Stufe im Vorschlag");
  assert.equal(stoffZahlText(2), "2 Stufen im Vorschlag");
  assert.equal(stoffZahlText(37), "37 Stufen im Vorschlag");
  assert.equal(stoffGewaehlt(0), "0 gewählt");
  assert.equal(stoffGewaehlt(1), "1 gewählt");
  const iv = PACKS.find((p) => p.id === "intervalle");
  assert.equal(stoffStufeLabel({ no: 4 }, iv.levels[3]), "Stufe 4 · Rein, klein, groß ohne Hilfen");
  // kein Wort der Wortliste, kein „Aufgabe/Pflicht/Hausaufgabe“ (Abschnitt 2: kein Schutz, keine Pflicht)
  const alle = [STOFF_TITEL, STOFF_TEXT, STOFF_HINWEIS, STOFF_LEEREN, stoffZahlText(0), stoffZahlText(1), stoffZahlText(5), stoffGewaehlt(3)].join(" ");
  assert.ok(!/Nachhilfe|Therapie|Held|Champion|mühelos|revolutionieren|Begabung|Fehler|falsch|Pflicht|Hausaufgabe|Aufgabe/i.test(alle));
});

test("Vorschlag: Karte in index.html zwischen „Was ist dran?“ und „Link für die Klasse“, Texte wie die Konstanten, Knopf gesperrt", () => {
  assert.ok(stoffCard.length > 0 && lkSection.includes(stoffCard));
  const at = (s) => lkSection.indexOf(s);
  assert.ok(at('id="tVz"') < at('id="tStoff"') && at('id="tSource"') < at('id="tStoffTitel"'));
  assert.ok(at('id="tStoffLeer"') < at("<h3>Link für die Klasse</h3>"));
  assert.match(stoffCard, /<h3 id="tStoffTitel">Vorschlag zum Wiederholen<\/h3>/);
  assert.equal(textOf(stoffCard, "tStoffTitel"), STOFF_TITEL);
  assert.equal(textOf(stoffCard, "tStoffText"), STOFF_TEXT);
  assert.equal(textOf(stoffCard, "tStoffHinweis"), STOFF_HINWEIS);
  assert.ok(stoffCard.includes('<p class="small muted" id="tStoffHinweis">'), "T4 klein und grau");
  assert.ok(stoffCard.includes('<div id="tStoff"></div>'), "Häkchen kommen erst über stoffFormHtml");
  assert.ok(stoffCard.includes(`<p class="small" id="tStoffZahl" aria-live="polite">${stoffZahlText(0)}</p>`));
  assert.ok(stoffCard.includes(`<button class="btn ghost" id="tStoffLeer" disabled>${STOFF_LEEREN}</button>`));
  // Reihenfolge: Überschrift, T3, T4, Häkchen, Zeile, Knopf
  const ids = ["tStoffTitel", "tStoffText", "tStoffHinweis", "tStoff\"", "tStoffZahl", "tStoffLeer"].map((id) => stoffCard.indexOf(`id="${id.replace('"', "")}"`));
  assert.deepEqual([...ids].sort((a, b) => a - b), ids);
  for (const id of ["tStoff", "tStoffZahl", "tStoffLeer", "tStoffTitel"]) assert.equal((html.match(new RegExp(`id="${id}"`, "g")) || []).length, 1, id);
  // Planprüfung C1: im statischen HTML nur Klassen aus der Liste von „Was ist dran?“, kein „du/dein“
  const classes = [...stoffCard.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/));
  for (const c of classes) assert.ok(["card", "stack", "row", "btn", "ghost", "small", "muted"].includes(c), c);
  assert.ok(!/\b(du|dich|dir|dein|deine|deiner)\b/i.test(plainText(stoffCard)));
});

test("Vorschlag: Satz T9 in „Jahrgang wieder entfernen“, der vorhandene Satz bleibt davor", () => {
  const card = lkSection.slice(lkSection.indexOf("<h3>Jahrgang wieder entfernen</h3>"), lkSection.indexOf('id="tRemoveLink"'));
  assert.equal(plainText(card.match(/<p class="small muted">([\s\S]*?)<\/p>/)[1]),
    "Mit diesem Link entfernen die Schülerinnen und Schüler den Jahrgang wieder, ebenfalls nach einer Bestätigung. Der Fortschritt bleibt, es schließt sich nichts. Auch Ihr Vorschlag zum Wiederholen entfällt; die Auswahl der Schülerinnen und Schüler bleibt.");
});

test("stoffGruppen: genau die Stufen ohne Hilfen jedes Pakets (aus PACKS abgeleitet), Zähler, „alle“, teilweise, aufgeklappt", () => {
  assert.ok(ALLE_IDS.length > 0 && MIT_HILFEN.length > 0);
  const leer = stoffGruppen(PACKS, []);
  assert.deepEqual(leer.map((g) => g.id), PACKS.filter((p) => ohneHilfen(p).length).map((p) => p.id));
  for (const g of leer) {
    const p = PACKS.find((x) => x.id === g.id);
    assert.equal(g.title, p.title);
    assert.deepEqual(g.levels.map((l) => [l.id, l.no]), ohneHilfen(p).map((x) => [x.l.id, x.no]), g.id);
    for (const l of g.levels) assert.equal(l.label, `Stufe ${l.no} · ${p.levels.find((x) => x.id === l.id).title}`);
    assert.deepEqual([g.count, g.all, g.some, g.open], [0, false, false, false]);
    assert.ok(g.levels.every((l) => !l.checked));
  }
  // je Stufe einzeln angehakt: nur sie, Paket teilweise (oder ganz bei einer einzigen Stufe), aufgeklappt
  for (const id of ALLE_IDS) {
    const gs = stoffGruppen(PACKS, [id]);
    for (const g of gs) {
      const drin = g.levels.some((l) => l.id === id);
      assert.equal(g.count, drin ? 1 : 0, id);
      assert.equal(g.open, drin, id);
      assert.equal(g.all, drin && g.levels.length === 1, id);
      assert.equal(g.some, drin && g.levels.length > 1, id);
      for (const l of g.levels) assert.equal(l.checked, l.id === id);
    }
  }
  const voll = stoffGruppen(PACKS, ALLE_IDS);
  assert.ok(voll.every((g) => g.all && !g.some && g.open && g.count === g.levels.length));
  // Stufen mit Hilfen und Unbekanntes in chosen ändern nichts
  assert.deepEqual(stoffGruppen(PACKS, [...MIT_HILFEN, "x-1", "__proto__"]), leer);
  assert.deepEqual(stoffGruppen(PACKS, undefined), leer);
});

test("stoffFormToggle: Stufe an/aus, „alle“ an/aus, nie eine Stufe mit Hilfen, Ergebnis in der Reihenfolge der Pakete (Folgen gegen ein Modell)", () => {
  for (const id of ALLE_IDS) {
    assert.deepEqual(stoffFormToggle(PACKS, [], { id, on: true }), [id]);
    assert.deepEqual(stoffFormToggle(PACKS, [id], { id, on: false }), []);
  }
  for (const id of [...MIT_HILFEN, "x-1", "akkorde-2"]) assert.deepEqual(stoffFormToggle(PACKS, [], { id, on: true }), [], id);
  for (const p of PACKS) {
    const ids = ohneHilfen(p).map((x) => x.l.id);
    assert.deepEqual(stoffFormToggle(PACKS, [], { pack: p.id, on: true }), ids, p.id);
    const andere = ALLE_IDS.filter((id) => !ids.includes(id));
    assert.deepEqual(stoffFormToggle(PACKS, ALLE_IDS, { pack: p.id, on: false }), andere, p.id);
    // „alle“ an nimmt nie eine Stufe mit Hilfen (Gegenprobe 21)
    assert.ok(stoffFormToggle(PACKS, [], { pack: p.id, on: true }).every((id) => !MIT_HILFEN.includes(id)));
  }
  assert.deepEqual(stoffFormToggle(PACKS, ["noten-3"], {}), ["noten-3"], "ohne Angabe nichts geändert");
  // Folgen mit festem Zufall gegen eine Menge als Modell
  const rnd = zufall(151);
  let chosen = [], modell = new Set();
  for (let i = 0; i < 3000; i++) {
    const on = rnd() < 0.6;
    if (rnd() < 0.2) {
      const p = PACKS[Math.floor(rnd() * PACKS.length)];
      chosen = stoffFormToggle(PACKS, chosen, { pack: p.id, on });
      for (const x of ohneHilfen(p)) { if (on) modell.add(x.l.id); else modell.delete(x.l.id); }
    } else {
      const pool = rnd() < 0.1 ? MIT_HILFEN : ALLE_IDS;
      const id = pool[Math.floor(rnd() * pool.length)];
      chosen = stoffFormToggle(PACKS, chosen, { id, on });
      if (ALLE_IDS.includes(id)) { if (on) modell.add(id); else modell.delete(id); }
    }
    assert.deepEqual(chosen, geordnet([...modell]), `Schritt ${i}`);
  }
});

test("stoffFormHtml: je Stufe ohne Hilfen genau ein Häkchen, keine Stufe mit Hilfen, Klassen der Schülerkarte, nichts gesperrt", () => {
  const rnd = zufall(152);
  const auswahlen = [[], ALLE_IDS, ...Array.from({ length: 40 }, () => ALLE_IDS.filter(() => rnd() < 0.3))];
  for (const chosen of auswahlen) {
    const h = stoffFormHtml(PACKS, chosen);
    const ids = [...h.matchAll(/data-lk-id="([^"]*)"/g)].map((m) => m[1]);
    assert.deepEqual(ids, ALLE_IDS);
    const an = [...h.matchAll(/<input type="checkbox" data-lk-id="([^"]*)"( checked)?>/g)].filter((m) => m[2]).map((m) => m[1]);
    assert.deepEqual(an, chosen);
    for (const g of stoffGruppen(PACKS, chosen)) {
      const block = h.slice(h.indexOf(`data-lk-pack="${g.id}"`), h.indexOf("</details>", h.indexOf(`data-lk-pack="${g.id}"`)));
      assert.ok(block.includes(`<input type="checkbox" data-lk-all="${g.id}" aria-label="${g.title}: alle"${g.all ? " checked" : ""}>alle</label>`), g.id);
      assert.ok(block.includes(`<details class="st-details"${g.open ? " open" : ""}>`), g.id);
      assert.ok(block.includes(`<span class="small muted st-count" data-lk-count="${g.id}">${stoffGewaehlt(g.count)}</span>`), g.id);
      for (const l of g.levels) assert.ok(block.includes(`<span class="st-name">${l.label}</span>`), l.id);
      // „alle“ liegt außerhalb von <summary>
      assert.ok(block.indexOf("data-lk-all") < block.indexOf("<summary"));
    }
    assert.ok(!/disabled|st-locked|st-mark|st-again|data-st-/.test(h));
    const classes = [...h.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/));
    for (const c of classes) assert.ok(c.startsWith("st-") || ["small", "muted"].includes(c), c);
    for (const c of ["st-packs", "st-pack", "st-all", "st-details", "st-sum", "st-levels", "st-level"]) assert.ok(classes.includes(c), c);
  }
  for (const id of MIT_HILFEN) assert.ok(!stoffFormHtml(PACKS, ALLE_IDS).includes(`"${id}"`), id);
});

test("stoffFormApply: Häkchen, „alle“ (auch teilweise) und Zähler folgen der Auswahl, ohne neuen Aufbau", () => {
  const els = new Map();
  const box = { querySelector: (s) => { if (!els.has(s)) els.set(s, { checked: null, indeterminate: null, textContent: null }); return els.get(s); } };
  const rnd = zufall(153);
  for (let r = 0; r < 30; r++) {
    const chosen = ALLE_IDS.filter(() => rnd() < 0.4);
    stoffFormApply(box, PACKS, chosen);
    for (const g of stoffGruppen(PACKS, chosen)) {
      assert.equal(els.get(`[data-lk-all="${g.id}"]`).checked, g.all);
      assert.equal(els.get(`[data-lk-all="${g.id}"]`).indeterminate, g.some);
      assert.equal(els.get(`[data-lk-count="${g.id}"]`).textContent, stoffGewaehlt(g.count));
      for (const l of g.levels) assert.equal(els.get(`[data-lk-id="${l.id}"]`).checked, chosen.includes(l.id), l.id);
    }
  }
});

test("Z5: Der Link hängt nur vom Formular ab – Jahrgang, Zweig, Auswahl der Stufen, Tonarten und Vorschlag, sonst nichts", () => {
  const rnd = zufall(154);
  let n = 0;
  for (let r = 0; r < 600; r++) {
    const j = JAHRGAENGE[Math.floor(rnd() * JAHRGAENGE.length)], mug = rnd() < 0.5;
    const dran = rnd() < 0.5 ? {} : Object.fromEntries(PACKS.filter(() => rnd() < 0.3).map((p) => [p.id, Math.floor(rnd() * (p.levels.length + 1))]));
    const vz = VZ_WERTE[Math.floor(rnd() * VZ_WERTE.length)];
    const stoff = rnd() < 0.2 ? [] : ALLE_IDS.filter(() => rnd() < 0.2);
    // Klickreihenfolge beliebig: der Link nennt die Stufen in der Reihenfolge der Pakete
    const f = { ...form(j, mug, dran), vz, stoff: [...stoff].reverse() };
    const link = linkFor(BASE, f, PACKS);
    const k = parseLink(link, PACKS);
    assert.deepEqual(k, { jahrgang: j, zweig: mug ? "mug" : null, dran: f.dran, ...(vz !== 4 ? { vz } : {}), ...(stoff.length ? { stoff: geordnet(stoff) } : {}) }, link);
    const keys = link.slice(link.indexOf("#") + 1).split("&").map((p) => p.split("=")[0]);
    assert.ok(keys.every((key) => ["klasse", "zweig", "dran", "vz", "stoff"].includes(key)), link);
    assert.equal(keys.includes("stoff"), stoff.length > 0, link);
    if (stoff.length) assert.equal(keys.at(-1), "stoff", "stoff zuletzt");
    // ohne Vorschlag Zeichen für Zeichen wie vorher; mit Vorschlag = derselbe Link + &stoff=…
    const ohne = linkFor(BASE, { ...form(j, mug, dran), vz }, PACKS);
    assert.equal(linkFor(BASE, { ...f, stoff: [] }, PACKS), ohne);
    assert.ok(link.startsWith(ohne) && (stoff.length ? link.slice(ohne.length).startsWith("&stoff=") : link === ohne), link);
    // derselbe Aufruf noch einmal: derselbe Link; das Formular bleibt unverändert
    assert.equal(linkFor(BASE, f, PACKS), link);
    assert.deepEqual(f.stoff, [...stoff].reverse());
    n++;
  }
  assert.equal(n, 600);
});

test("Vorschlag: presetForm liefert kein stoff, isPreset beachtet es nicht; Beschriftung des QR-Codes und mebisKlasse nennen ihn", () => {
  for (const j of JAHRGAENGE) for (const mug of [false, true]) {
    assert.ok(!("stoff" in presetForm(j, mug)));
    assert.ok(isPreset({ ...presetForm(j, mug), stoff: ALLE_IDS }, PACKS));
  }
  const two = ALLE_IDS.slice(0, 2);
  assert.equal(qrLabel({ ...form(7), stoff: two }), "QR-Code für Jahrgang 7, Vorschlag zum Wiederholen: 2 Stufen");
  assert.equal(qrLabel({ ...form(7), stoff: ALLE_IDS.slice(0, 1) }), "QR-Code für Jahrgang 7, Vorschlag zum Wiederholen: 1 Stufe");
  assert.equal(qrLabel({ ...form(7), stoff: [] }), "QR-Code für Jahrgang 7");
  const f = { ...form(7, true, { noten: 3 }), vz: 6, stoff: two };
  const k = mebisKlasse(f);
  assert.deepEqual(k.stoff, two);
  assert.notEqual(k.stoff, f.stoff, "Kopie");
  assert.deepEqual(parseLink(buildLinkOf(k), PACKS), parseLink(linkFor(BASE, f, PACKS), PACKS));
  assert.ok(!("stoff" in mebisKlasse({ ...f, stoff: [] })));
});

// PLAN Welle 15 E, Abschnitt 3.5: Länge und QR-Version, gemessen am 13.12.2026 von Hand (Planprüfung C2), hier mit dem
// echten buildLink über linkFor bestätigt (AP 2, 14.12.2026) – Zahlen gleich wie im Plan
// geändert (Welle Kadenz, AP 6): alle Zahlen mit dem achten Paket „Kadenz“ neu gemessen (16.12.2026, Node, linkFor,
// qrHtml und Rücklesen wie unten; PLAN Welle Kadenz, AP 6 [OFFEN] bis zur Messung). „,kadenz:aa“ im Vorschlag und
// „,kadenz:8“ im dran-Link machen die Links länger; die Grenze beim längsten dran-Link liegt jetzt bei drei Paketen
// (vorher vier), mit den schmalsten Masken passen drei ganze Pakete (vorher vier).
// geändert (Welle Hören 2, AP 5a): alle Zahlen mit dem neunten Paket „Hören 2“ neu gemessen (21.12.2026, Node, linkFor,
// qrHtml und Rücklesen wie unten; PLAN Welle „Hören 2“, Abschnitt 15). „,klang:aa“ im Vorschlag (+ 9) und „,klang:8“
// im dran-Link (+ 8) machen die Links länger; der längste Link mit Voreinstellung braucht jetzt Version 10 (vorher 9);
// die Grenzen bleiben: beim längsten dran-Link drei Pakete, mit den schmalsten Masken drei ganze Pakete.
test("Vorschlag: Länge und QR-Code der Links nach Abschnitt 3.5 (Länge, Version, Rücklesen; Grenze bei drei Paketen)", () => {
  const miss = (f) => {
    const link = linkFor(BASE, f, PACKS);
    const svg = qrHtml(link, qrLabel(f));
    if (!svg.startsWith("<svg ")) { assert.equal(svg, `<p class="small muted">${QR_TOO_LONG}</p>`); assert.equal(qrMatrix(link), null); return { len: link.length, version: null, link }; }
    const m = svgModule(svg);
    assert.equal(lies(m).text, link);
    return { len: link.length, version: m.version, link };
  };
  // Beispiel aus 3.1
  const bsp = miss({ ...form(7), stoff: parseLink("#klasse=7&stoff=intervalle:a,dreiklang:aa", PACKS).stoff });
  assert.equal(bsp.link, `${BASE}#klasse=7&stoff=intervalle:a,dreiklang:aa`);
  assert.deepEqual([bsp.len, bsp.version], [87, 6]);
  // Jahrgang 6 + alle Stufen ohne Hilfen
  const j6 = miss({ ...form(6), stoff: ALLE_IDS });
  // geändert (Welle Kadenz, AP 6): 99 → 109 (+ „,kadenz:aa“), 154 → 164, Version 9 bleibt
  // geändert (Welle Hören 2, AP 5a): 109 → 118 (+ „,klang:aa“), 164 → 173, Version 9 bleibt
  assert.equal(j6.link.length - `${BASE}#klasse=6`.length, 118, "&stoff=… mit allen Paketen");
  assert.deepEqual([j6.len, j6.version], [173, 9]);
  // längster Link mit Voreinstellung bei „Was ist dran?“ (alle Jahrgänge, Zweige, Tonarten) + alle Stufen
  let preset = { len: 0 };
  for (const j of JAHRGAENGE) for (const mug of [false, true]) for (const vz of VZ_WERTE) {
    const r = miss({ ...form(j, mug), vz, stoff: ALLE_IDS });
    if (r.len > preset.len) preset = r;
  }
  // geändert (Welle Kadenz, AP 6): 170 → 180, Version 9 bleibt
  // geändert (Welle Hören 2, AP 5a): 180 → 189 (+ „,klang:aa“), Version 9 → 10 (gemessen)
  assert.deepEqual([preset.len, preset.version], [189, 10], preset.link);
  // längster dran-Link (wie im Test „vz: der längste Link …“): ohne Vorschlag 168 / Version 9 (geändert (Welle Kadenz,
  // AP 6): vorher 159, + „,kadenz:8“), mit allen Stufen kein Code (277, vorher 258)
  let lang = { len: 0 };
  for (const j of JAHRGAENGE) for (const vz of [2, 7]) {
    const def = dranFor(j, "mug");
    const dran = Object.fromEntries(PACKS.map((p) => [p.id, def[p.id] === p.levels.length ? p.levels.length - 1 : p.levels.length]));
    const f = { jahrgang: j, mug: true, dran, vz };
    const r = miss(f);
    if (r.len > lang.len) lang = { ...r, f };
  }
  // geändert (Welle Hören 2, AP 5a): 168 → 176 (+ „,klang:8“), Version 9 bleibt; mit allen Stufen 277 → 294, kein Code
  assert.deepEqual([lang.len, lang.version], [176, 9], lang.link);
  assert.deepEqual([miss({ ...lang.f, stoff: ALLE_IDS }).len, miss({ ...lang.f, stoff: ALLE_IDS }).version], [294, null]);
  // Grenze beim längsten dran-Link: Pakete mit den breitesten Masken (alle Stufen eines Pakets, breitester Teil zuerst,
  // bei gleicher Breite Reihenfolge der Pakete): geändert (Welle Kadenz, AP 6, gemessen 16.12.2026): 1 → 189 (10),
  // 2 → 204 (10), ab 3 (219) kein Code (vorher 1 → 180 (9), 2 → 195 (10), 3 → 210 (10), ab 4 (225) kein Code);
  // acht Pakete statt sieben
  const breite = (p) => linkFor(BASE, { ...form(5), stoff: ohneHilfen(p).map((x) => x.l.id) }, PACKS).length;
  const nachBreite = [...PACKS].sort((a, b) => breite(b) - breite(a));
  // geändert (Welle Hören 2, AP 5a, gemessen 21.12.2026): neun Pakete statt acht; 1 → 197 (10), 2 → 212 (10), ab 3
  // (227) kein Code – Grenze weiter bei drei Paketen
  const grenze = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => miss({ ...lang.f, stoff: nachBreite.slice(0, n).flatMap((p) => ohneHilfen(p).map((x) => x.l.id)) }));
  assert.deepEqual(grenze.map((r) => [r.len, r.version]), [[197, 10], [212, 10], [227, null], [242, null], [253, null], [264, null], [275, null], [285, null], [294, null]]);
  // Gegenstück (gemessen 14.12.2026, nicht im Plan): mit den schmalsten Masken passen beim längsten dran-Link noch vier
  // ganze Pakete in den Code (213 Zeichen = Kapazität von Version 10), erst fünf nicht mehr
  // geändert (Welle Kadenz, AP 6, gemessen 16.12.2026): drei ganze Pakete (206 Zeichen, Version 10), ab vier (217)
  // kein Code; das schmalste Paket ist jetzt „Kadenz“ (Maske „aa“)
  const schmal = [1, 2, 3, 4, 5].map((n) => miss({ ...lang.f, stoff: [...nachBreite].reverse().slice(0, n).flatMap((p) => ohneHilfen(p).map((x) => x.l.id)) }));
  // geändert (Welle Hören 2, AP 5a, gemessen 21.12.2026): drei ganze Pakete (212 Zeichen, Version 10), ab vier (223)
  // kein Code; das schmalste Paket ist jetzt „Hören 2“ („,klang:aa“, eins kürzer als „,kadenz:aa“)
  assert.deepEqual(schmal.map((r) => [r.len, r.version]), [[191, 10], [201, 10], [212, 10], [223, null], [234, null]]);
  assert.deepEqual([...nachBreite].reverse().slice(0, 2).map((p) => p.id), ["klang", "kadenz"]);
});

// Seite mit Ersatz-DOM: Häkchen setzen über das Ereignis „change“ an #tStoff
const haken = (s, sel, on) => { const c = s.$("#tStoff").querySelector(sel); assert.ok(c, sel); c.checked = on; return s.fire("#tStoff", "change", { target: c }); };

test("Z8 und F7: Häkchen auf der Seite → Link, #tWhat, QR-Beschriftung, Zähler und Lernpaket; Jahrgang und Voreinstellung lassen den Vorschlag stehen", async () => {
  await mitSeite(PACKS, async (s) => {
    const jahrgang = (j) => { s.$("#tJahrgang").value = String(j); return s.fire("#tJahrgang", "change"); };
    const mug = (on) => { s.$("#tMug").checked = on; return s.fire("#tMug", "change"); };
    const dran = (id, n) => { const sel = s.selects.find((x) => x.dataset.pack === id); sel.value = String(n); return s.fire("#tDran", "change", { target: sel }); };
    const vz = (n) => { s.$("#tVz").value = String(n); return s.fire("#tVz", "change"); };
    const preset = () => s.fire("#tPreset");
    const stufe = (id, on) => haken(s, `[data-lk-id="${id}"]`, on);
    const alle = (id, on) => haken(s, `[data-lk-all="${id}"]`, on);
    const leeren = () => s.fire("#tStoffLeer");
    const aufbau = s.$("#tStoff").innerHTML;
    // erwartete Auswahl (Modell) und Prüfung nach jedem Schritt
    let modell = new Set();
    const pruefe = async (wie) => {
      const erwartet = geordnet([...modell]);
      const oben = parseLink(s.$("#tLink").textContent, PACKS);
      assert.ok(oben, wie);
      assert.deepEqual(oben.stoff, erwartet.length ? erwartet : undefined, wie);
      assert.equal(s.$("#tWhat").textContent, klasseText(oben), wie);
      assert.equal(s.$("#tStoffZahl").textContent, stoffZahlText(erwartet.length), wie);
      assert.equal(s.$("#tStoffLeer").disabled, erwartet.length === 0, wie);
      if (s.$("#tQr").innerHTML.startsWith("<svg ")) assert.ok(s.$("#tQr").innerHTML.includes(`aria-label="QR-Code für ${klasseText(oben)}"`), wie);
      // „QR-Code groß zeigen“ (Prüfung AP 2, B2): der große Code trägt denselben Link samt Vorschlag, der Titel nennt ihn
      await s.fire("#tBig");
      const gross = s.$("#qrBigBox").innerHTML;
      assert.equal(gross, qrHtml(s.$("#tLink").textContent, `QR-Code für ${klasseText(oben)}`), wie);
      if (gross.startsWith("<svg ")) assert.equal(lies(svgModule(gross)).text, s.$("#tLink").textContent, wie);
      else assert.equal(gross, `<p class="small muted">${QR_TOO_LONG}</p>`, wie);
      assert.equal(s.$("#qrBigTitle").textContent, klasseText(oben), wie);
      if (erwartet.length) assert.ok(s.$("#qrBigTitle").textContent.includes(vorschlagText(erwartet.length)), wie);
      for (const g of stoffGruppen(PACKS, erwartet)) {
        assert.equal(s.$("#tStoff").querySelector(`[data-lk-count="${g.id}"]`).textContent, stoffGewaehlt(g.count), wie);
        assert.equal(s.$("#tStoff").querySelector(`[data-lk-all="${g.id}"]`).checked, g.all, wie);
        assert.equal(s.$("#tStoff").querySelector(`[data-lk-all="${g.id}"]`).indeterminate, g.some, wie);
        for (const l of g.levels) assert.equal(s.$("#tStoff").querySelector(`[data-lk-id="${l.id}"]`).checked, l.checked, `${wie} ${l.id}`);
      }
      // nach einem Häkchen wird die Karte nicht neu aufgebaut (Fokus und aufgeklappte Pakete bleiben)
      assert.equal(s.$("#tStoff").innerHTML, aufbau, wie);
      const r = await lade(s);
      pruefePaket(s, r, wie);
      assert.deepEqual(parseLink(r.klasse, PACKS).stoff, erwartet.length ? erwartet : undefined, wie);
    };

    // Start: nichts angehakt, Knopf gesperrt
    await pruefe("Start");
    assert.equal(s.$("#tLink").textContent, `${BASE}#klasse=5`);
    const [a, b] = ["intervalle", "dreiklang"].map((id) => ohneHilfen(PACKS.find((p) => p.id === id))[0].l.id);
    await stufe(b, true); modell.add(b); await pruefe("eine Stufe");
    await stufe(a, true); modell.add(a); await pruefe("zwei Stufen, Reihenfolge der Pakete");
    // Jahrgang, Zweig, „Was ist dran?“, Tonarten und „Voreinstellung“ lassen den Vorschlag stehen (F7, Gegenprobe 22)
    await jahrgang(7); await pruefe("Jahrgang 7");
    await mug(true); await pruefe("MuG");
    await dran("noten", 3); await pruefe("eigene Auswahl");
    await vz(6); await pruefe("Tonarten");
    await preset(); await pruefe("Voreinstellung");
    assert.equal(s.$("#tLink").textContent, linkFor(BASE, { ...presetForm(7, true), stoff: geordnet([...modell]) }, PACKS));
    // „alle“ je Paket an und aus
    for (const p of PACKS) {
      await alle(p.id, true); for (const x of ohneHilfen(p)) modell.add(x.l.id); await pruefe(`${p.id}: alle an`);
    }
    assert.equal(s.$("#tStoffZahl").textContent, stoffZahlText(ALLE_IDS.length));
    await alle("intervalle", false); for (const x of ohneHilfen(PACKS.find((p) => p.id === "intervalle"))) modell.delete(x.l.id); await pruefe("intervalle: alle aus");
    await stufe(b, false); modell.delete(b); await pruefe("Stufe aus");
    // ein Ereignis ohne Häkchen ändert nichts
    await s.fire("#tStoff", "change", { target: { dataset: {} } }); await pruefe("fremdes Ereignis");
    // Vorschlag leeren: alles aus, Knopf gesperrt, Fokus auf das erste „alle“
    const erstesAlle = s.$("#tStoff").querySelector("[data-lk-all]");
    const fokusVorher = erstesAlle.focused;
    await leeren(); modell = new Set(); await pruefe("geleert");
    assert.equal(erstesAlle.focused, fokusVorher + 1, "Fokus auf das erste „alle“");
    assert.equal(erstesAlle.dataset.lkAll, stoffGruppen(PACKS, [])[0].id);

    // zufällige Folgen (fester Zufall): nach jeder Änderung Link, Zeile und Paket wie das Modell
    const rnd = zufall(155);
    const pick = (x) => x[Math.floor(rnd() * x.length)];
    for (let i = 0; i < 40; i++) {
      const p = pick(PACKS), id = pick(ALLE_IDS), on = rnd() < 0.6;
      await pick([
        () => jahrgang(pick(JAHRGAENGE)), () => mug(rnd() < 0.5), () => dran(p.id, Math.floor(rnd() * (p.levels.length + 1))), () => vz(pick(VZ_WERTE)), preset,
        async () => { await stufe(id, on); if (on) modell.add(id); else modell.delete(id); },
        async () => { await alle(p.id, on); for (const x of ohneHilfen(p)) { if (on) modell.add(x.l.id); else modell.delete(x.l.id); } },
        async () => { await leeren(); modell = new Set(); },
      ])();
      await pruefe(`Zufall ${i}`);
    }

    // Seite neu öffnen: ohne Vorschlag, Karte neu aufgebaut (nichts angehakt, alles zu)
    await stufe(a, true);
    renderLehrkraft();
    assert.equal(s.$("#tStoff").innerHTML, stoffFormHtml(PACKS, []));
    assert.equal(s.$("#tLink").textContent, `${BASE}#klasse=5`);
    assert.equal(s.$("#tStoffZahl").textContent, "Kein Vorschlag");
    assert.equal(s.$("#tStoffLeer").disabled, true);
    assert.equal(s.$("#tStoff").querySelector(`[data-lk-id="${a}"]`).checked, false);
  });
});

// Gegenproben AP 2 (grün gebliebene Veränderungen → Tests): ein Paket ohne Stufe ohne Hilfen fehlt in der Karte; ein
// Probe-Paket mit level.no ≠ Index (Prüfung AP 1, C1) zeigt die Nummer aus level.no; eine Auswahl mit fremden IDs
// (Stufe mit Hilfen) wird durch ein Häkchen nicht weitergetragen, wenn sie nicht vom Formular stammt
test("Vorschlag: Probe-Pakete – ohne Stufe ohne Hilfen fehlt das Paket, Nummer aus level.no, Häkchen nur an Stufen ohne Hilfen", () => {
  const nurHilfen = { id: "probea", title: "Probe A", levels: [{ id: "probea-1", no: 1, title: "Eins", helps: [{}] }] };
  const versetzt = { id: "probeb", title: "Probe B", levels: [{ id: "probeb-x", no: 2, title: "Zwei", helps: [{}] }, { id: "probeb-y", no: 5, title: "Fünf" }] };
  const packs = [...PACKS, nurHilfen, versetzt];
  const gs = stoffGruppen(packs, ["probeb-y"]);
  assert.ok(!gs.some((g) => g.id === "probea"));
  assert.ok(!stoffFormHtml(packs, []).includes('data-lk-pack="probea"'));
  const b = gs.find((g) => g.id === "probeb");
  assert.deepEqual(b.levels.map((l) => [l.id, l.no, l.label, l.checked]), [["probeb-y", 5, "Stufe 5 · Fünf", true]]);
  assert.deepEqual(stoffFormToggle(packs, [], { pack: "probeb", on: true }), ["probeb-y"]);
  assert.deepEqual(stoffFormToggle(packs, [], { pack: "probea", on: true }), []);
  assert.deepEqual(stoffFormToggle(packs, [], { id: "probeb-x", on: true }), []);
  assert.deepEqual(stoffFormToggle(packs, ["probeb-y"], { pack: "probeb", on: false }), []);
});

/* ---------- Welle Hören 2, AP 5b: Zusage Z12 und Zeile „Hören 2“ (PLAN Welle „Hören 2“, Abschnitte 7 und 8) ---------- */
import { fresh as freshStand } from "../../src/store.js";
import { KLANG_MIT_VZ as KLANG_MIT_VZ_LK } from "../../src/packs/klang.js";

const KLANG = PACKS.find((p) => p.title === "Hören 2");
// Zufall mit fester Saat (wie test/packs/klang.test.js)
const saat = (s) => { let x = s; return () => { x = (x * 16807) % 2147483647; return x / 2147483647; }; };
const standVz = (vz) => ({ ...freshStand(), klasse: { jahrgang: 7, zweig: null, dran: {}, vz } });
// Folge der Aufgaben einer Stufe mit der Tonarten-Auswahl vz (300 Züge, feste Saat je Stufe)
const zuege = (level, vz) => {
  const rand = saat(level.no * 7919 + 1), out = [];
  let prev = null;
  for (let i = 0; i < 300; i++) { prev = level.question(prev, { state: standVz(vz), rand }); out.push(prev.item); }
  return out;
};
// Hängt die Stufe von der Tonarten-Auswahl ab? Aus dem Code gemessen (question mit Spielstand), nicht aus einer Liste:
// mit vz 7 kommt eine Tonart über 4 Vorzeichen. Dann gilt für jedes vz 2 … 7 (Prüfung AP 5b, C2): die meisten
// Vorzeichen in 300 Aufgaben sind genau vz. Sonst sind die Aufgaben bei jedem vz dieselben wie bei vz 2 (dieselbe Saat,
// dieselben Einträge).
const sig = (it) => (it && it.k && Number.isInteger(it.k.sig) ? Math.abs(it.k.sig) : null);
const VZ_ALLE = [2, 3, 4, 5, 6, 7];
function haengtVonVzAb(level) {
  const je = Object.fromEntries(VZ_ALLE.map((vz) => [vz, zuege(level, vz)]));
  const haengt = je[7].some((it) => sig(it) !== null && sig(it) > 4);
  for (const vz of VZ_ALLE) {
    if (haengt) {
      assert.ok(je[vz].every((it) => sig(it) !== null), `${level.id} vz ${vz}: jede Aufgabe mit Tonart`);
      assert.equal(Math.max(...je[vz].map(sig)), vz, `${level.id}: bei vz ${vz} höchstens und mindestens einmal ${vz} Vorzeichen`);
    } else assert.ok(je[vz].every((it, i) => it === je[2][i]), `${level.id}: ohne Abhängigkeit bei vz ${vz} dieselben Aufgaben wie bei vz 2`);
  }
  return haengt;
}

test("Welle Hören 2, Z12: der Satz von #tVzNote zu „Hören 2“ nennt genau die Stufen von „Hören 2“, die von der Tonarten-Auswahl abhängen (aus question gemessen)", () => {
  const note = plainText(html.match(/<p class="small muted lk-vz-note" id="tVzNote">([\s\S]*?)<\/p>/)[1]);
  const saetze = note.split(/(?<=\.) /);
  // geändert (Welle Liedanfänge, Korrektur-AP, 31.12.2026): zwei Sätze, die Stufen von „Hören 2“ stehen im zweiten hinter
  // „… „Kadenz und Akkordsymbole“ und“ (vorher drei Sätze, eigener dritter Satz „Ebenso für die Stufen …“)
  assert.equal(saetze.length, 2, note);
  const m = saetze[1].match(/^Ebenso für alle Stufen von „([^“]+)“ und für die Stufen (\d+) bis (\d+) von „([^“]+)“\.$/);
  assert.ok(m, saetze[1]);
  assert.equal(m[1], PACKS.find((p) => p.id === "kadenz").title);
  m.splice(1, 1);
  // der Paketname im Satz ist der Titel des Pakets (kein eigener Text), das Paket steht in PACKS
  const pack = PACKS.find((p) => p.title === m[3]);
  assert.ok(pack, m[3]);
  assert.equal(pack, KLANG);
  const genannt = [];
  for (let no = +m[1]; no <= +m[2]; no++) genannt.push(no);
  // Satz = Messung = Konstante des Kerns (KLANG_MIT_VZ liest auch die Skripte)
  const gemessen = pack.levels.filter(haengtVonVzAb).map((l) => l.no);
  assert.deepEqual(gemessen, genannt);
  assert.deepEqual([...KLANG_MIT_VZ_LK], genannt);
  assert.deepEqual(genannt, [5, 6, 7, 8]);
  // die Stufen davor hängen nicht davon ab (sonst stimmte „die Stufen 5 bis 8“ nicht)
  assert.ok(pack.levels.length > genannt.length);
});

test("Welle Hören 2: Karte „Was ist dran?“ hat die Zeile „Hören 2“ direkt nach „Hören“ als letzte Zeile, Auswahl „noch nichts“ bis Stufe 8, Satz „Hören braucht Ton …“ darunter", () => {
  const alt = globalThis.document;
  try {
    const els = fakeDom();
    initLehrkraft({ packs: PACKS, show() {}, renderTop() {} });
    const h = els.get("#tDran").innerHTML;
    const zeilen = [...h.matchAll(/<span class="dran-pack">([^<]*)<\/span>\s*<select data-pack="([^"]+)">([\s\S]*?)<\/select>/g)];
    assert.deepEqual(zeilen.map((m) => m[2]), PACKS.map((p) => p.id));
    const ids = zeilen.map((m) => m[2]);
    const kl = zeilen.find((m) => m[2] === KLANG.id);
    assert.ok(kl, "Zeile „Hören 2“");
    assert.equal(kl[1], "Hören 2");
    assert.equal(ids.indexOf(KLANG.id), ids.indexOf("hoeren") + 1);
    assert.equal(ids.at(-1), KLANG.id);
    const werte = [...kl[3].matchAll(/<option value="(\d+)">/g)].map((m) => +m[1]);
    assert.deepEqual(werte, [0, ...KLANG.levels.map((l) => l.no)]);
    assert.deepEqual(werte, [0, 1, 2, 3, 4, 5, 6, 7, 8]);
    // der Satz „Hören braucht Ton …“ steht genau einmal, unter beiden Hörzeilen (direkt unter „Hören 2“)
    assert.equal(h.split(HOEREN_HINWEIS).length - 1, 1);
    assert.ok(h.indexOf(`data-pack="${KLANG.id}"`) < h.indexOf(HOEREN_HINWEIS));
    assert.ok(h.indexOf('data-pack="hoeren"') < h.indexOf(HOEREN_HINWEIS));
    // Voreinstellung (PLAN Abschnitt 7): Jahrgang 5 „noch nichts“, 6 bis Stufe 4, ab 7 alle acht; MuG gleich
    for (const j of JAHRGAENGE) for (const mug of [false, true]) {
      assert.equal(presetForm(j, mug).dran[KLANG.id], j === 5 ? 0 : j === 6 ? 4 : 8, `${j} ${mug}`);
    }
    // die Voreinstellung steht nie im Link (Link-Längen misst AP 5a; hier nur: kein „klang“ ohne Abweichung)
    for (const j of JAHRGAENGE) for (const mug of [false, true]) assert.ok(!linkFor(BASE, presetForm(j, mug), PACKS).includes(KLANG.id), `${j} ${mug}`);
    assert.equal(linkFor(BASE, form(6, false, { [KLANG.id]: 8 }), PACKS), `${BASE}#klasse=6&dran=${KLANG.id}:8`);
  } finally { globalThis.document = alt; }
});
