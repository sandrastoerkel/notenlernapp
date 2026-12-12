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
  assert.ok(intro.includes("Der Link enthält nur den Jahrgang, die Auswahl der Stufen und die Auswahl der Tonarten – keine Namen, keine Ergebnisse."));
  assert.ok(!intro.includes("Der Link enthält nur den Jahrgang und die Auswahl der Stufen"));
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
