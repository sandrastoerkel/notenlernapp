// Welle 16: Alle Stufen-IDs von „Tonleitern“ in dieser Datei sind auf die neuen IDs umgeschrieben (geändert
// (Welle 16): alt tonleitern-1 … -3 → schritte-1 … -3, alt tonleitern-n → tonleitern-(n − 3)); inhaltliche
// Änderungen sind einzeln mit „geändert (Welle 16)“ markiert.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { startLabel, keysHint, lettersLabel, resultInfo, missingText, answersScroll, startHint, startMore, TWO_STEPS_NOTE, resultLine, avgText, perLevelLine, MIXED_HEAD,
  BASICS_LABEL, needsHtml, needLabel, reasonText, basicsTitle, countWord, gapGroups, placesText, gapText, openLabel, resultBasics,
  reviewTitle, verdictText, reviewLine, practiceOffer, repeatNote, needOffer, basicsResultPlan, reviewOffers,
  helpOffer, resultActions, HELP_BELOW } from "../../src/views/practice.js";
import { keepStufe, textOf } from "../../src/engine.js";
import { PACKS } from "../../src/packs/index.js";
import { lockText } from "../../src/views/home.js";
import { fresh, recordRound, isUnlocked, unlocks } from "../../src/store.js";
import intervalle from "../../src/packs/intervalle.js";
import noten from "../../src/packs/noten.js";

test("Startknopf: in allen Eingabearten „10 Aufgaben“", () => {
  assert.equal(startLabel({ input: "letters" }), "Runde starten · 10 Aufgaben");
  assert.equal(startLabel({}), "Runde starten · 10 Aufgaben");
  assert.equal(startLabel({ input: "choices" }), "Runde starten · 10 Aufgaben");
});

test("Tastatur-Hinweis und Beschriftung: Buchstaben bzw. Namen mit Enter", () => {
  assert.equal(keysHint({ input: "letters" }), `Tastatur: <span class="kbd">C</span> <span class="kbd">D</span> <span class="kbd">E</span> … <span class="kbd">H</span>`);
  const h = keysHint({ input: "letters", acc: true });
  assert.ok(h.includes(`<span class="kbd">fis</span>`) && h.includes(`<span class="kbd">Enter</span>`), h);
  assert.ok(!/[+]|Vorzeichen mit/.test(h));
  assert.equal(lettersLabel({ input: "letters" }), "Buchstaben");
  assert.equal(lettersLabel({ input: "letters", acc: true }), "Namen");
});

const lv = (pack, no) => pack.levels[no - 1];
// Paket mit requires wie im früheren Paket „Intervalle 7–12“ (Stufe 7 nach 1, dann jede nach der vorigen);
// seit „Intervalle neu“ nutzt kein Paket requires mehr, die Logik bleibt erhalten und getestet
const REQ = { levels: Array.from({ length: 12 }, (_, i) => ({ id: `r-${i + 1}`, no: i + 1, ...(i >= 6 ? { requires: `r-${i === 6 ? 1 : i}` } : {}) })) };

test("Ergebniskarte folgt requires (Welle 10, A7: eigene Freischalt-Zeile)", () => {
  const s = fresh();
  // Stufe 1 schaltet zwei Stufen frei (2 und 7): mit 6 Richtigen fehlen noch 2
  let r = resultInfo(s, REQ, lv(REQ, 1), 6);
  assert.equal(r.next.id, "r-2"); assert.equal(r.nextOpen, false);
  assert.equal(r.note, "Noch 2 richtige Antworten, dann öffnen sich die Stufen 2 und 7.");
  assert.equal(resultInfo(s, REQ, lv(REQ, 1), 7).note, "Noch eine richtige Antwort, dann öffnen sich die Stufen 2 und 7.");
  assert.equal(resultInfo(s, REQ, lv(REQ, 1), 4).note, "Ab 8 von 10 öffnen sich die Stufen 2 und 7.");
  // Stufe 1 mit 8 Richtigen (der Store hat best schon eingetragen): beide offen
  s.levels["r-1"] = { stars: 2, best: 8, played: 1 };
  r = resultInfo(s, REQ, lv(REQ, 1), 8);
  assert.equal(r.next.id, "r-2"); assert.equal(r.nextOpen, true);
  assert.equal(r.note, "Die Stufen 2 und 7 sind offen.");
  // Stufe 7: als Nächstes Stufe 8
  r = resultInfo(s, REQ, lv(REQ, 7), 5);
  assert.equal(r.next.id, "r-8"); assert.equal(r.nextOpen, false);
  assert.equal(r.note, "Noch 3 richtige Antworten, dann öffnet sich Stufe 8.");
  s.levels["r-7"] = { stars: 3, best: 9, played: 1 };
  r = resultInfo(s, REQ, lv(REQ, 7), 9);
  assert.equal(r.next.id, "r-8"); assert.equal(r.nextOpen, true); assert.equal(r.note, "Stufe 8 ist offen.");
  // Stufe 6 schaltet nichts frei; Stufe 7 hängt an Stufe 1
  const t = fresh();
  t.levels["r-6"] = { stars: 3, best: 10, played: 1 };
  r = resultInfo(t, REQ, lv(REQ, 6), 4);
  assert.equal(r.next.id, "r-7"); assert.equal(r.nextOpen, false);
  assert.equal(r.note, "Stufe 7 öffnet sich ab 8 von 10 in Stufe 1.");
  // letzte Stufe eines Pakets: nichts danach, keine Zeile (auch nicht unter 8)
  r = resultInfo(s, REQ, lv(REQ, 12), 10);
  assert.equal(r.next, null); assert.equal(r.note, "");
  assert.equal(resultInfo(fresh(), REQ, lv(REQ, 12), 3).note, "");
  // Noten lesen: 4, 7, 8 Richtige
  assert.equal(resultInfo(fresh(), noten, lv(noten, 1), 4).note, "Ab 8 von 10 öffnet sich Stufe 2.");
  r = resultInfo(fresh(), noten, lv(noten, 1), 7);
  assert.equal(r.next.id, "noten-2"); assert.equal(r.nextOpen, false);
  assert.equal(r.note, "Noch eine richtige Antwort, dann öffnet sich Stufe 2.");
  const u = fresh(); u.levels["noten-1"] = { stars: 2, best: 8, played: 1 };
  r = resultInfo(u, noten, lv(noten, 1), 8);
  assert.equal(r.nextOpen, true); assert.equal(r.note, "Stufe 2 ist offen.");
  // unter 8, aber die Folgestufe ist schon offen (frühere beste Runde): „ist offen“
  assert.equal(resultInfo(u, noten, lv(noten, 1), 5).note, "Stufe 2 ist offen.");
  const last = noten.levels.length;
  r = resultInfo(fresh(), noten, lv(noten, last), 3);
  assert.equal(r.next, null); assert.equal(r.note, "");
  // Intervalle: der Reihe nach
  r = resultInfo(fresh(), intervalle, lv(intervalle, 1), 6);
  assert.equal(r.next.id, "intervall-2"); assert.equal(r.nextOpen, false);
  assert.equal(r.note, "Noch 2 richtige Antworten, dann öffnet sich Stufe 2.");
  // jede letzte Stufe jedes Pakets: keine Freischalt-Zeile
  for (const pack of PACKS) {
    const l = pack.levels[pack.levels.length - 1];
    assert.equal(resultInfo(fresh(), pack, l, 5).note, "", l.id);
  }
});

test("Ergebniskarte: „eine richtige Antwort“ bzw. „k richtige Antworten“", () => {
  assert.equal(missingText(1), "Noch eine richtige Antwort");
  assert.equal(missingText(2), "Noch 2 richtige Antworten");
  assert.equal(missingText(3), "Noch 3 richtige Antworten");
  // die Zeile steht für sich, nicht im kleinen grauen Text
  const src = readFileSync(new URL("../../src/views/practice.js", import.meta.url), "utf8");
  assert.ok(src.includes('<p class="unlock-line" id="rUnlock">${engine.keepStufe(note)}</p>'));
  assert.equal(keepStufe("Ab 8 von 10 öffnen sich die Stufen 2 und 7."), "Ab 8 von 10 öffnen sich die Stufen\u00a02 und\u00a07.");
  assert.equal(keepStufe("Die Stufen 2, 3 und 7 sind offen."), "Die Stufen\u00a02, 3 und\u00a07 sind offen.");
  assert.equal(keepStufe("Stufe 7 öffnet sich ab 8 von 10 in Stufe 1."), "Stufe\u00a07 öffnet sich ab 8 von 10 in Stufe\u00a01.");
  // Ansichten hängen nicht voneinander ab: die Startseite holt keepStufe aus engine.js
  assert.ok(!readFileSync(new URL("../../src/views/home.js", import.meta.url), "utf8").includes('from "./practice.js"'));
  assert.equal(keepStufe("frei ab 8/10 in Stufe 1"), "frei ab 8/10 in Stufe\u00a01");
  assert.ok(!src.includes("${note ? ` · ${note}`"));
  const css = readFileSync(new URL("../../css/style.css", import.meta.url), "utf8");
  assert.match(css, /\.result \.unlock-line \{[^}]*color: var\(--fg\)[^}]*font-weight: 700/);
});

test("Startseite: gesperrte Karte immer „frei ab 8/10 in Stufe n“, mit und ohne requires", () => {
  assert.equal(lockText(REQ, lv(REQ, 7)), "frei ab 8/10 in Stufe 1");
  assert.equal(lockText(REQ, lv(REQ, 8)), "frei ab 8/10 in Stufe 7");
  assert.equal(lockText(REQ, lv(REQ, 12)), "frei ab 8/10 in Stufe 11");
  assert.equal(lockText(REQ, lv(REQ, 2)), "frei ab 8/10 in Stufe 1");
  assert.equal(lockText(noten, lv(noten, 3)), "frei ab 8/10 in Stufe 2");
  intervalle.levels.forEach((l, i) => assert.equal(lockText(intervalle, l), i === 0 ? "" : `frei ab 8/10 in Stufe ${intervalle.levels[i - 1].no}`, l.id));
  // erste Stufe und unbekanntes requires: kein Zusatz
  assert.equal(lockText(noten, lv(noten, 1)), "");
  assert.equal(lockText({ levels: [{ id: "x-1" }, { id: "x-2", no: 2, requires: "x-9" }] }, { id: "x-2", no: 2, requires: "x-9" }), "");
});

test("Tastatur-Hinweis: Ziffern bei Stufen mit digits", () => {
  const h = keysHint(lv(intervalle, 1));
  assert.ok(h.includes(`<span class="kbd">1</span> Prime`) && h.includes(`<span class="kbd">8</span> Oktave`), h);
  assert.equal(keysHint(lv(intervalle, 3)), h);
  assert.ok(keysHint(lv(intervalle, 8)).includes("fis"));
  const src = readFileSync(new URL("../../src/views/practice.js", import.meta.url), "utf8");
  assert.match(src, /\$\("#pKeys"\)\.hidden = !letters && !level\.digits/);
});

test("Hilfen: nur während der Runde, eigener Bereich unter der Notenzeile", () => {
  const src = readFileSync(new URL("../../src/views/practice.js", import.meta.url), "utf8");
  assert.match(src, /helps: \$\("#pHelps"\), helpsTitle: \$\("#pHelps summary"\), helpsBody: \$\("#pHelpsBody"\)/);
  // geändert in Welle 15 C (AP 3): 4 → 6, dazu Auswahlkarte und Ergebniskarte „Wiederholen nach Stoff“
  assert.equal((src.match(/\$\("#pHelps"\)\.hidden = true/g) || []).length, 6, "render, Ergebniskarte, Ergebniskarten „Grundlagen wiederholen“ und „Wiederholen“ (Welle 11), Auswahl- und Ergebniskarte „Wiederholen nach Stoff“ (Welle 15 C)");
  const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
  const i = html.indexOf('id="pStaff"'), j = html.indexOf('id="pHelps"'), k = html.indexOf('id="pIntro"'), p = html.indexOf('id="pPiano"');
  assert.ok(i < j && j < k && k < p, "Hilfen zwischen Notenzeile und Startkarte, getrennt von #pPiano");
  assert.match(html, /<details class="card helps" id="pHelps" hidden>\s*<summary>Hilfen/);
});

test("namesOnly: keine Wahl Namen/Klaviatur auf der Startkarte", () => {
  const src = readFileSync(new URL("../../src/views/practice.js", import.meta.url), "utf8");
  assert.match(src, /\.seg"\)\.hidden = !letters \|\| !!level\.namesOnly/);
});

test("Hilfen aufgeklappt: so weit scrollen, dass die erste Reihe der Antwortknöpfe sichtbar ist", () => {
  assert.equal(answersScroll(500, 560), 0);
  assert.equal(answersScroll(560, 560), 0);
  assert.equal(answersScroll(700.2, 560), 141);
});

test("index.html: Hilfen zwischen Notenzeile und Runde; bis 599 px rücken sie per CSS unter die Antwortknöpfe", () => {
  const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
  assert.ok(html.indexOf('id="pStaff"') < html.indexOf('id="pHelps"') && html.indexOf('id="pHelps"') < html.indexOf('id="pPlay"'));
  const css = readFileSync(new URL("../../css/style.css", import.meta.url), "utf8");
  assert.match(css, /@media \(max-width: 599px\) \{ #pHelps \{ order: 1; \} \}/);
});

test("Startkarte: zweischrittige Stufen sagen „Beide Schritte müssen stimmen.“", () => {
  assert.equal(TWO_STEPS_NOTE, "Beide Schritte müssen stimmen.");
  assert.equal(startHint({ hint: "H.", twoSteps: true }), "H. Beide Schritte müssen stimmen.");
  assert.equal(startHint({ hint: "H." }), "H.");
  const two = [];
  for (const pack of PACKS) for (const level of pack.levels) {
    if (level.twoSteps) { two.push(level.id); assert.ok(startHint(level).endsWith(TWO_STEPS_NOTE), level.id); }
    // Hörstufen (Welle 14): erste Zeile HEAR_NOTE
    else assert.equal(startHint(level), level.hear ? `${HEAR_NOTE}\n${textOf(level.hint)}` : textOf(level.hint), level.id);
  }
  assert.deepEqual(two, ["noten-1", "noten-2", "noten-4", "noten-6", "noten-7", "noten-9", "noten-11", "noten-13", "notenwerte-1", "notenwerte-4", "notenwerte-6", "notenwerte-8",
    "intervall-3", "intervall-4", "intervall-5", "intervall-6", "intervall-7", "tonleitern-1", "tonleitern-7", "tonleitern-9",
    "dreiklang-1", "dreiklang-3", "dreiklang-5", "dreiklang-7", "dreiklang-9", "dreiklang-11", "dreiklang-13", "dreiklang-15",
    // geändert (Welle Kadenz, AP 6): das registrierte Paket „Kadenz“ – Stufen mit Hilfen 1, 3, 5, 7 fragen in zwei Schritten
    "kadenz-1", "kadenz-3", "kadenz-5", "kadenz-7",
    "hoeren-3", "hoeren-7", "hoeren-9",
    // geändert (Welle Hören 2, AP 5a): das registrierte Paket „Hören 2“ – Stufen 3, 5, 7 fragen in zwei Schritten
    // (ZWEI_SCHRITTE in klang.js; PLAN Welle „Hören 2“, Abschnitt 3)
    "klang-3", "klang-5", "klang-7"]);
  // die Startkarte nutzt startHint
  const src = readFileSync(new URL("../../src/views/practice.js", import.meta.url), "utf8");
  assert.match(src, /\$\("#pHint"\)\.textContent = startHint\(level, \{ state: ctx\.state \}\)/);
});

test("Welle 10, B5/B15: Tastaturhinweis ohne Klammerzusatz, Ergebniskarte mit Komma und „pro Aufgabe“", () => {
  const h = keysHint(lv(intervalle, 3));
  assert.ok(!/\(|Rahmen/i.test(h), h);
  assert.equal(avgText(0.1), "0,1");
  assert.equal(avgText(2.345), "2,3");
  assert.equal(resultLine({ id: "noten" }, 12, 2.34), "+12 XP · Ø 2,3 s pro Note");
  for (const id of ["notenwerte", "schritte", "tonleitern", "intervalle", "dreiklang"]) assert.equal(resultLine({ id }, 5, 0.1), "+5 XP · Ø 0,1 s pro Aufgabe");
  // Korrektur M4 (Welle 14): ohne Durchschnitt (nur Hör-Aufgaben, keine Zeitmessung) nur die Erfahrungspunkte
  for (const id of ["noten", "notenwerte", "schritte", "intervalle", "tonleitern", "dreiklang", "hoeren"]) { // Welle 16: mit schritte
    assert.equal(resultLine({ id }, 80, null), "+80 XP");
    assert.equal(resultLine({ id }, 80, undefined), "+80 XP");
    assert.equal(resultLine({ id }, 80, NaN), "+80 XP");
  }
  const src = readFileSync(new URL("../../src/views/practice.js", import.meta.url), "utf8");
  assert.ok(src.includes("${resultLine(pack, gained, avg)}") && !src.includes("s pro Note${"));
});

test("Ergebniskarte: die Freischalt-Zeile stimmt in jeder Stufe jedes Pakets mit der Regel in store.js überein", () => {
  for (const pack of PACKS) for (const level of pack.levels) for (let c = 0; c <= 10; c++) {
    const s = fresh();
    recordRound(s, level.id, c);
    const { note } = resultInfo(s, pack, level, c);
    const mine = unlocks(pack, level.id), where = `${level.id} mit ${c}`;
    if (!mine.length) { assert.equal(note, "", where); continue; }
    const ziel = mine.length > 1 ? `die Stufen ${mine.map((l) => l.no).join(" und ")}` : `Stufe ${mine[0].no}`;
    const verb = mine.length > 1 ? "öffnen" : "öffnet";
    if (c >= 8) {
      assert.ok(mine.every((l) => isUnlocked(s, pack, l.id)), where);
      assert.equal(note, mine.length > 1 ? `Die Stufen ${mine.map((l) => l.no).join(" und ")} sind offen.` : `Stufe ${mine[0].no} ist offen.`, where);
      continue;
    }
    assert.ok(mine.every((l) => !isUnlocked(s, pack, l.id)), where);
    const k = 8 - c;
    assert.equal(note, k >= 4 ? `Ab 8 von 10 ${verb} sich ${ziel}.` : `${missingText(k)}, dann ${verb} sich ${ziel}.`, where);
    // genau k weitere Richtige öffnen die Stufe, k − 1 noch nicht
    const knapp = structuredClone(s), genug = structuredClone(s);
    recordRound(knapp, level.id, c + k - 1); recordRound(genug, level.id, c + k);
    assert.ok(mine.every((l) => !isUnlocked(knapp, pack, l.id)), where);
    assert.ok(mine.every((l) => isUnlocked(genug, pack, l.id)), where);
  }
});

test("Gemischte Runde (vorläufig, Welle 11, Schritt 6): Kopf und Zeile je Stufe", () => {
  // geändert in Welle 15 C (AP 3): Kopf der Runde „Wiederholen nach Stoff“ dazu
  assert.deepEqual(MIXED_HEAD, { wiederholen: "Wiederholen", grundlagen: "Grundlagen wiederholen", stoff: "Wiederholen nach Stoff" });
  assert.equal(perLevelLine(PACKS, { id: "intervall-2", n: 3, ok: 3 }), "Intervalle 2 · 3 von 3");
  assert.equal(perLevelLine(PACKS, { id: "noten-12", n: 4, ok: 2 }), "Noten lesen 12 · 2 von 4");
  // Kurzname des Pakets (J-C4)
  assert.equal(perLevelLine(PACKS, { id: "dreiklang-2", n: 3, ok: 2 }), "Dreiklänge 2 · 2 von 3");
  assert.equal(perLevelLine(PACKS, { id: "notenwerte-5", n: 3, ok: 3 }), "Notenwerte 5 · 3 von 3");
});

test("index.html: Herkunftszeile #pOrigin über der Notenzeile, zu Beginn verborgen", () => {
  const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
  const i = html.indexOf('id="pOrigin"'), j = html.indexOf('id="pStaff"');
  assert.ok(i > 0 && i < j, "vor #pStaff");
  assert.match(html.slice(html.lastIndexOf("<", i), html.indexOf(">", i) + 1), /hidden/);
});

/* ---------- „Grundlagen wiederholen“ (Welle 11, Schritt 7) ---------- */
const NB = " ";

test("Startkarte: „Dafür brauchst du: …“ mit Knöpfen, Knopf und Grund der Empfehlung", () => {
  assert.equal(BASICS_LABEL, `Grundlagen wiederholen${NB}·${NB}6${NB}Aufgaben`);
  assert.equal(needsHtml(PACKS, "noten-1"), "");
  const h = needsHtml(PACKS, "intervall-3");
  assert.ok(h.startsWith("Dafür brauchst du: "), h);
  // geändert (Welle 16, Entscheidung 9, B1): dazu schritte-3 „Ganz- und Halbtonschritte (Tonschritte 3)“
  assert.deepEqual([...h.matchAll(/data-need="([^"]+)"/g)].map((m) => m[1]), ["intervall-2", "noten-12", "schritte-3"]);
  // J-B1/J-C1 (Korrektur nach der Prüfung Welle 11): fortlaufend mit Kommas, die Stufe sichtbar (Kurzname des Pakets),
  // das Komma ohne Leerzeichen am Knopf (kein Komma am Zeilenanfang), kein „·“ mehr
  assert.equal(h.replace(/<[^>]+>/g, ""), `Dafür brauchst du: Notenstufen zählen (Intervalle${NB}2), Vorzeichen im Violinschlüssel (Noten lesen${NB}12), Ganz- und Halbtonschritte (Tonschritte${NB}3)`);
  assert.ok(/<button type="button" class="link"/.test(h));
  assert.ok(h.includes("</button>, <button") && !h.includes("·"), h);
  assert.equal(needLabel(PACKS, "notenwerte-3"), `Notenwerte und Pausen erkennen (Notenwerte${NB}3)`);
  assert.equal(needLabel(PACKS, "intervall-4"), `Intervalle rein, klein, groß (Intervalle${NB}4)`);
  assert.equal(needLabel(PACKS, "dreiklang-2"), `Dur- und Moll-Dreiklang (Dreiklänge${NB}2)`);
  // der volle Name der Fähigkeit bleibt im title
  assert.ok(h.includes('title="Notenstufen zählen (Prime bis Oktave)"'), h);
  assert.equal(reasonText(PACKS, { kind: "nie", id: "noten-12" }), "Tipp: „Vorzeichen im Violinschlüssel“ hast du in der App noch nicht geübt.");
  assert.equal(reasonText(PACKS, { kind: "faellig", id: "noten-12" }), "Tipp: „Vorzeichen im Violinschlüssel“ ist wieder dran.");
  // Fähigkeit ohne Klammerzusatz wie in „Dafür brauchst du“ (J-B1: kürzer, die Knöpfe rücken nach oben)
  assert.equal(reasonText(PACKS, { kind: "schwach", id: "intervall-2" }), "Tipp: „Notenstufen zählen“ lag zuletzt unter 8 von 10.");
  assert.equal(reasonText(PACKS, null), "");
  // Welle 16 (B7): Tipp für alle, die Tonschritte nicht gespielt haben
  assert.equal(reasonText(PACKS, { kind: "nie", id: "schritte-3" }), "Tipp: „Ganz- und Halbtonschritte“ hast du in der App noch nicht geübt.");
  assert.equal(basicsTitle(PACKS, "intervall-3"), `für Intervalle, Stufe${NB}3`);
  assert.equal(MIXED_HEAD.grundlagen, "Grundlagen wiederholen");
  // Wortwahl: kein Druck („wieder dran“, nicht „überfällig“)
  for (const k of ["nie", "faellig", "schwach"]) assert.ok(!/überfällig|musst|Pflicht/.test(reasonText(PACKS, { kind: k, id: "noten-12" })));
  // Sandra (26.11.2026): bei allen drei Gründen „Tipp:“ statt „Empfohlen:“, „in der App“ statt „hier“
  for (const k of ["nie", "faellig", "schwach"]) {
    const t = reasonText(PACKS, { kind: k, id: "noten-12" });
    assert.ok(t.startsWith("Tipp: „") && !/Empfohlen|\bhier\b/.test(t), t);
  }
});

test("Ergebniskarte: Zahlwörter, Orte, Satz zum Fehlermuster, Knöpfe", () => {
  assert.deepEqual([3, 4, 5, 6, 7, 8, 9, 10].map(countWord),
    ["Drei", "Vier", "Fünf", "Sechs", "Sieben", "Acht", "Neun", "Zehn"]);
  assert.equal(placesText(PACKS, ["intervall-2"]), "Intervalle, Stufe 2");
  assert.equal(placesText(PACKS, ["notenwerte-3", "notenwerte-5", "notenwerte-7"]), "Notenwerte, Stufen 3, 5 und 7");
  assert.equal(placesText(PACKS, ["intervall-2", "schritte-3"]), "Intervalle, Stufe 2 und in Tonschritte, Stufe 3"); // geändert (Welle 16): Kurzname „Tonschritte“
  assert.equal(placesText(PACKS, ["dreiklang-2", "intervall-4"]), "Dreiklänge, Stufe 2 und in Intervalle, Stufe 4");
  // Korrektur nach der Prüfung Welle 11 (J-B7, W-B5): ohne Nachzählen; einschrittig keine Behauptung über die Ursache
  assert.equal(gapText(PACKS, { needs: ["intervall-2"], count: 3, step: 0 }),
    `Der erste Schritt (Notenstufen zählen) hat oft nicht geklappt. Das übst du in Intervalle, Stufe${NB}2.`);
  assert.equal(gapText(PACKS, { needs: ["noten-12"], count: 4, step: 1 }),
    `Der zweite Schritt (Vorzeichen im Violinschlüssel) hat oft nicht geklappt. Das übst du in Noten lesen, Stufe${NB}12.`);
  assert.equal(gapText(PACKS, { needs: ["noten-5"], count: 5, step: null }),
    `Fünf Antworten lagen daneben. Die Grundlagen dazu findest du in Noten lesen, Stufe${NB}5.`);
  assert.equal(gapText(PACKS, { needs: ["intervall-3"], count: 3, step: 1, helps: true }),
    `Der zweite Schritt hat oft nicht geklappt. Mit Hilfen übst du das in Stufe${NB}3.`);
  assert.equal(gapText(PACKS, { needs: ["notenwerte-5", "notenwerte-7"], count: 3, step: 0 }),
    `Der erste Schritt hat oft nicht geklappt. Das übst du in Notenwerte, Stufen${NB}5 und${NB}7.`);
  for (const g of [{ needs: ["intervall-2"], count: 10, step: 0 }, { needs: ["noten-5"], count: 8, step: null }]) {
    assert.ok(!/mal lag|Zehnmal|Achtmal/.test(gapText(PACKS, g)));
  }
  assert.equal(openLabel(PACKS, intervalle, "intervall-2"), `Stufe${NB}2 öffnen`);
  assert.equal(openLabel(PACKS, intervalle, "noten-12"), `Noten lesen 12 öffnen`);
  assert.equal(openLabel(PACKS, intervalle, "intervall-3", true), `Stufe${NB}3 mit Hilfen üben`);
  // Kurzname des Pakets (packShort) auch im Knopf
  assert.equal(openLabel(PACKS, intervalle, "notenwerte-5"), `Notenwerte 5 öffnen`);
  // gleiche Zahl und gleicher Schritt: ein Satz
  assert.deepEqual(gapGroups([{ need: "a", count: 3, step: null }, { need: "b", count: 3, step: null }, { need: "c", count: 4, step: 0 }]),
    [{ needs: ["a", "b"], count: 3, step: null, helps: false }, { needs: ["c"], count: 4, step: 0, helps: false }]);
});

test("Ergebniskarte: „Grundlagen wiederholen“ zuerst unter 5 Richtigen, sonst höchstens ein Fehlermuster", () => {
  const log = (id, list) => list.map((oks) => ({ id, ok: oks.every(Boolean), oks }));
  const iv4 = lv(intervalle, 4);
  // unter 5, ohne Muster: Grundlagen-Knopf als erster
  let r = resultBasics(PACKS, intervalle, iv4, 4, log("intervall-4", [[false, true], [true, false], [true, true]]));
  assert.deepEqual(r, { first: true, gaps: [], only: [] });
  assert.equal(resultBasics(PACKS, intervalle, iv4, 5, []).first, false);
  // Stufe ohne Voraussetzungen: kein Knopf
  assert.equal(resultBasics(PACKS, noten, lv(noten, 1), 0, log("noten-1", Array(10).fill([false]))).first, false);
  // zwei Muster (erster und zweiter Schritt): nur das zum ersten Schritt (J-B7/W-B6), „Grundlagen wiederholen“ übt
  // genau diese Grundlage – kein Knopf „… öffnen“ mit demselben Inhalt
  r = resultBasics(PACKS, intervalle, iv4, 3, log("intervall-4", [[false, true], [false, true], [false, false], [true, false], [true, false]]));
  assert.equal(r.first, false);
  assert.deepEqual(r.gaps.map((g) => [g.needs, g.helps, g.open]), [[["intervall-2"], false, null]]);
  assert.equal(r.gaps[0].text, `Der erste Schritt (Notenstufen zählen) hat oft nicht geklappt. Das übst du in Intervalle, Stufe${NB}2.`);
  assert.deepEqual(r.only, ["intervall-2"]);
  // der erste Schritt geht vor, auch wenn der zweite öfter danebenlag
  r = resultBasics(PACKS, intervalle, iv4, 2, log("intervall-4", [[false, true], [false, true], [false, true], [true, false], [true, false], [true, false], [true, false], [true, false]]));
  assert.deepEqual(r.gaps.map((g) => [g.needs, g.helps]), [[["intervall-2"], false]]);
  // nur der zweite Schritt: geändert (Welle 16, Nachtrag B1) – vorher „Stufe 3 mit Hilfen üben“ (open intervall-3,
  // helps: true); jetzt die Grundlage schritte-3, „Grundlagen wiederholen“ übt genau sie (kein Knopf „… öffnen“)
  r = resultBasics(PACKS, intervalle, iv4, 5, log("intervall-4", [[true, false], [true, false], [true, false]]));
  assert.deepEqual(r.gaps.map((g) => [g.needs, g.helps, g.open]), [[["schritte-3"], false, null]]);
  assert.equal(r.gaps[0].text, `Der zweite Schritt (Ganz- und Halbtonschritte) hat oft nicht geklappt. Das übst du in Tonschritte, Stufe${NB}3.`);
  assert.deepEqual(r.only, ["schritte-3"]);
  // dasselbe in Intervalle 3 (Stufe mit Hilfen; vorher kein Angebot)
  r = resultBasics(PACKS, intervalle, lv(intervalle, 3), 5, log("intervall-3", [[true, false], [true, false], [true, false]]));
  assert.deepEqual(r.gaps.map((g) => [g.needs, g.helps, g.open]), [[["schritte-3"], false, null]]);
  assert.deepEqual(r.only, ["schritte-3"]);
  r = resultBasics(PACKS, intervalle, lv(intervalle, 6), 7, log("intervall-6", [[false, false], [false, false], [false, false]]));
  assert.deepEqual(r.gaps.map((g) => g.needs), [["intervall-2"]]);
  assert.deepEqual(r.only, ["intervall-2"]);
  // mehrere Grundlagen in einem Satz: kein Knopf „… öffnen“, einschrittig neutral
  const nw10 = PACKS.find((p) => p.id === "notenwerte").levels[9];
  r = resultBasics(PACKS, PACKS[1], nw10, 6, log("notenwerte-10", [[false], [false], [false], [false]]));
  assert.equal(r.gaps.length, 1);
  assert.deepEqual(r.gaps[0].needs, ["notenwerte-3", "notenwerte-5", "notenwerte-7", "notenwerte-9"]);
  assert.equal(r.gaps[0].open, null);
  assert.equal(r.gaps[0].text, `Vier Antworten lagen daneben. Die Grundlagen dazu findest du in Notenwerte, Stufen${NB}3, 5, 7 und${NB}9.`);
  // Ansicht: mit Muster der kurze Ergebnissatz, kein „Stufe n“-Knopf (höchstens drei Knöpfe); Satz ohne Rahmen
  const src = readFileSync(new URL("../../src/views/practice.js", import.meta.url), "utf8");
  assert.ok(src.includes("short: !!pattern || basics.first"));
  // (seit der Korrektur W-B3 über resultActions statt im Quelltext der Ansicht)
  assert.ok(!resultActions({ pattern: { helps: false }, nextOpen: true }).some((a) => a.k === "next"));
  const css = readFileSync(new URL("../../css/style.css", import.meta.url), "utf8");
  assert.doesNotMatch(css.match(/\.result \.gap-line \{([^}]*)\}/)[1], /border/);
});

// Welle 11, Schritt 8: Runde „Wiederholen“
test("Runde „Wiederholen“: Kopf, Urteil je Stufe, Knopf bei „noch wacklig“, Satz nach einer normalen Runde", () => {
  assert.equal(reviewTitle([{ id: "a", n: 4 }, { id: "b", n: 3 }, { id: "c", n: 3 }]), "10 Aufgaben aus 3 Stufen");
  assert.equal(reviewTitle([{ id: "a", n: 5 }, { id: "b", n: 5 }]), "10 Aufgaben aus 2 Stufen");
  assert.equal(reviewTitle([{ id: "a", n: 10 }]), "10 Aufgaben aus einer Stufe");
  // Zahl und Einheit mit geschütztem Leerzeichen (Korrektur W-B2/J-B3)
  assert.equal(verdictText({ sitzt: true, fach: 3, inTagen: 7 }), `sitzt · wieder in${NB}7${NB}Tagen`);
  assert.equal(verdictText({ sitzt: false, fach: 1, inTagen: 1 }), `noch${NB}wacklig · morgen noch einmal`);
  assert.equal(verdictText({ urteil: "fast", sitzt: false, fach: 2, inTagen: 1 }), "fast · morgen noch einmal");
  assert.equal(verdictText({ urteil: "wacklig", sitzt: false, fach: 1, inTagen: 1 }), `noch${NB}wacklig · morgen noch einmal`);
  assert.equal(verdictText({ sitzt: true, fach: 1, inTagen: 1, neu: true }), "geschafft · morgen zum Wiederholen");
  // Zeile mit der Zahl der Richtigen und einem Zeichen (✓ bzw. ↻, nur zur Unterscheidung, aria-hidden, nicht rot)
  const OK = `<span aria-hidden="true">✓</span>${NB}`, AGAIN = `<span aria-hidden="true">↻</span>${NB}`;
  assert.equal(reviewLine(PACKS, { id: "noten-12", n: 4, richtig: 4, urteil: "sitzt", sitzt: true, fach: 3, inTagen: 7 }),
    `Noten lesen${NB}12 · 4${NB}von${NB}4 · ${OK}sitzt · wieder in${NB}7${NB}Tagen`);
  assert.equal(reviewLine(PACKS, { id: "notenwerte-5", n: 3, richtig: 2, urteil: "fast", sitzt: false, fach: 2, inTagen: 1 }),
    `Notenwerte${NB}5 · 2${NB}von${NB}3 · ${AGAIN}fast · morgen noch einmal`);
  assert.equal(reviewLine(PACKS, { id: "tonleitern-2", n: 3, richtig: 1, urteil: "wacklig", sitzt: false, fach: 1, inTagen: 1 }),
    `Tonleitern${NB}2 · 1${NB}von${NB}3 · ${AGAIN}noch${NB}wacklig · morgen noch einmal`); // geändert (Welle 16): alt Tonleitern 5
  assert.equal(reviewLine(PACKS, { id: "dreiklang-2", n: 10, richtig: 10, urteil: "sitzt", sitzt: true, fach: 5, inTagen: 30 }),
    `Dreiklänge${NB}2 · 10${NB}von${NB}10 · ${OK}sitzt · wieder in${NB}30${NB}Tagen`);
  // ältere Ergebnisse ohne Zahlen: ohne „… von …“
  assert.equal(reviewLine(PACKS, { id: "intervall-4", sitzt: true, fach: 3, inTagen: 7 }), `Intervalle${NB}4 · ${OK}sitzt · wieder in${NB}7${NB}Tagen`);
  // nichts Rotes: keine Klasse für „bad“ in der Zeile
  assert.ok(!/class=/.test(reviewLine(PACKS, { id: "tonleitern-2", n: 3, richtig: 0, urteil: "wacklig", sitzt: false, fach: 1, inTagen: 1 })));
  // Stufe mit Hilfen direkt davor: „Stufe 4 mit Hilfen üben“; sonst die Stufe selbst
  assert.deepEqual(practiceOffer(PACKS, "tonleitern-2"), { id: "tonleitern-1", label: `Stufe${NB}1 mit Hilfen üben` }); // geändert (Welle 16): alt Stufe 4
  assert.deepEqual(practiceOffer(PACKS, "intervall-4"), { id: "intervall-3", label: `Stufe${NB}3 mit Hilfen üben` });
  assert.deepEqual(practiceOffer(PACKS, "noten-15"), { id: "noten-15", label: `Stufe${NB}15 üben` });
  // seit Welle 12: vor Noten lesen 12 steht Stufe 11 mit Hilfen
  assert.deepEqual(practiceOffer(PACKS, "noten-12"), { id: "noten-11", label: `Stufe${NB}11 mit Hilfen üben` });
  assert.deepEqual(practiceOffer(PACKS, "notenwerte-3"), { id: "notenwerte-2", label: `Stufe${NB}2 mit Hilfen üben` });
  // seit Welle 13: vor Dreiklänge 2 steht Stufe 1 mit Hilfen
  assert.deepEqual(practiceOffer(PACKS, "dreiklang-2"), { id: "dreiklang-1", label: `Stufe${NB}1 mit Hilfen üben` });
  // Knopf nur unter „noch wacklig“, nicht unter „fast“ und „sitzt“ (Nachprüfung Welle 11); ältere Ergebnisse ohne urteil
  // über sitzt (nicht sitzt = noch wacklig)
  assert.deepEqual(reviewOffers(PACKS, [
    { id: "noten-12", urteil: "sitzt", sitzt: true }, { id: "notenwerte-5", urteil: "fast", sitzt: false },
    { id: "tonleitern-2", urteil: "wacklig", sitzt: false }, { id: "intervall-4", sitzt: false },
  ]).map((o) => o && o.id), [null, null, "tonleitern-1", "intervall-3"]);
  // Satz auf der Ergebniskarte einer normalen Runde
  assert.equal(repeatNote(null), "");
  assert.equal(repeatNote({ id: "noten-5", sitzt: true, fach: 1, inTagen: 1, neu: true }), "Geschafft – kommt morgen zum Wiederholen wieder.");
  assert.equal(repeatNote({ id: "noten-5", sitzt: true, fach: 2, inTagen: 3 }), `Wiederholung: sitzt · wieder in${NB}3${NB}Tagen.`);
  assert.equal(repeatNote({ id: "noten-5", sitzt: false, fach: 1, inTagen: 1 }), `Wiederholung: noch${NB}wacklig · morgen noch einmal.`);
  // nicht fällig, unter 8 Richtigen (W-B7): Fach bleibt, morgen wieder
  assert.equal(repeatNote({ id: "noten-5", n: 10, richtig: 4, sitzt: false, fach: 4, inTagen: 1, vorgezogen: true }), "Wiederholung: morgen noch einmal.");
});

// Korrektur nach der Prüfung Welle 11, J-B1: Startkarte – die Knöpfe direkt unter dem Hinweis (mit Empfehlung erst
// deren Satz), „Dafür brauchst du“ und der Tastatur-Hinweis danach
test("Startkarte: Knöpfe direkt unter dem Hinweis, „Dafür brauchst du“ und Tastatur-Hinweis darunter", () => {
  const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
  const at = (id) => html.indexOf(`id="${id}"`);
  const order = ["pHint", "pBasicsWhy", "pStart", "pBasics", "pNeeds", "pKeys"];
  order.forEach((id) => assert.ok(at(id) > 0, id));
  for (let i = 1; i < order.length; i++) assert.ok(at(order[i - 1]) < at(order[i]), `${order[i - 1]} vor ${order[i]}`);
  // mit Empfehlung: Grund, „Grundlagen wiederholen“, „Runde starten“ (renderBasicsOffer schiebt beide vor den Start)
  const src = readFileSync(new URL("../../src/views/practice.js", import.meta.url), "utf8");
  assert.match(src, /if \(offer\.recommend\) \{ start\.before\(why\); start\.before\(btn\); \} else start\.after\(btn\);/);
});

// Sandra (26.11.2026, „Offen für Sandra“ 20): Startkarte Tonleitern 10 (seit Welle 16 Tonleitern 7) mit der Reihenfolge der Vorzeichen zum
// Aufklappen; Intervalle 3 und Tonleitern 12 (seit Welle 16: 9) leicht gekürzt, die Strategie bleibt (ueberlauf.mjs misst die Lage)
test("Startkarte: Zusatz zum Aufklappen nur in Tonleitern 7, Hinweise Intervalle 3 und Tonleitern 9 gekürzt", () => {
  const withMore = PACKS.flatMap((p) => p.levels).filter((l) => startMore(l, {})).map((l) => l.id);
  assert.deepEqual(withMore, ["tonleitern-7"]);
  assert.equal(startMore({ hint: "H." }), null);
  // natives <details> im Hinweis (ein <details> darf nicht in einem <p> stehen), Text per textContent
  const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
  assert.ok(html.includes('<div id="pHint" class="muted"></div>') && !html.includes('<p id="pHint"'));
  const src = readFileSync(new URL("../../src/views/practice.js", import.meta.url), "utf8");
  assert.ok(src.includes('document.createElement("details")') && src.includes("s.textContent = more.summary;")
    && src.includes("p.textContent = more.text;") && !/innerHTML = [^;\n]*more\b/.test(src));
  const css = readFileSync(new URL("../../css/style.css", import.meta.url), "utf8");
  assert.match(css, /\.hint-more > summary \{[^}]*min-height: 44px/);
  const tl = PACKS.find((p) => p.id === "tonleitern"), I3 = startHint(lv(intervalle, 3)), T12 = startHint(tl.levels[8]); // geändert (Welle 16): alt levels[11]
  assert.equal(I3, "Zwei Schritte:\n1. Grobbestimmung = nur die Zahl: Prime, Sekunde, Terz … – aus den Notenstufen.\n"
    + "2. Feinbestimmung = rein, klein oder groß – aus den Halbtönen.\n"
    + "Rein sind hier Prime, Quarte, Quinte, Oktave. Klein oder groß: Sekunde, Terz, Sexte, Septime.\nBeide Schritte müssen stimmen.");
  assert.equal(T12, "Zwei Schritte:\n1. Terz abwärts: drei Notenstufen, der Dur-Grundton zählt als 1 (Es, D, C). Das ergibt den Stammton.\n"
    + "2. Drei Halbtöne abwärts: So bekommt er sein Vorzeichen.\n"
    + "Zusammen: kleine Terz abwärts. Stammton = Note ohne Vorzeichen. Moll wird klein geschrieben.\nBeide Schritte müssen stimmen.");
});

// Korrektur nach der Prüfung Welle 11 (J-B6, L-B4, W-B3): „Grundlagen wiederholt“ führt zur schwachen Grundlage
test("„Grundlagen wiederholt“: Knopf zum Üben je Zeile mit Fehlern, Hauptknopf nach der Zahl der Fehler", () => {
  assert.deepEqual(needOffer(PACKS, "intervall-2"), { id: "intervall-1", label: `Intervalle${NB}1 mit Hilfen üben` });
  // seit Welle 12 steht vor Noten lesen 12 die Stufe 11 mit Hilfen; Noten lesen 15 hat keine Stufe mit Hilfen davor
  assert.deepEqual(needOffer(PACKS, "noten-12"), { id: "noten-11", label: `Noten lesen${NB}11 mit Hilfen üben` });
  assert.deepEqual(needOffer(PACKS, "noten-15"), { id: "noten-15", label: `Noten lesen${NB}15 üben` });
  assert.deepEqual(needOffer(PACKS, "notenwerte-5"), { id: "notenwerte-4", label: `Notenwerte${NB}4 mit Hilfen üben` });
  assert.deepEqual(needOffer(PACKS, "schritte-3"), { id: "schritte-2", label: `Tonschritte${NB}2 mit Hilfen üben` }); // geändert (Welle 16)
  assert.deepEqual(needOffer(PACKS, "dreiklang-2"), { id: "dreiklang-1", label: `Dreiklänge${NB}1 mit Hilfen üben` });
  assert.deepEqual(needOffer(PACKS, "tonleitern-6"), { id: "tonleitern-5", label: `Tonleitern${NB}5 mit Hilfen üben` }); // geändert (Welle 16): alt 9 → 8
  const res = (perLevel) => ({ perLevel, total: perLevel.reduce((a, e) => a + e.n, 0), correct: perLevel.reduce((a, e) => a + e.ok, 0) });
  // Bild 042: Intervalle 2 · 0 von 3 → Hauptknopf „Intervalle 1 mit Hilfen üben“, „Zurück“ nicht hervorgehoben
  let p = basicsResultPlan(PACKS, res([{ id: "noten-12", n: 3, ok: 3 }, { id: "intervall-2", n: 3, ok: 0 }]));
  assert.deepEqual(p.lines.map((l) => [l.offer && l.offer.id, l.main]), [[null, false], ["intervall-1", true]]);
  assert.equal(p.backMain, false);
  // alles richtig bzw. ein Fehler: „Zurück zu Stufe n“ ist Hauptknopf; beim einen Fehler trotzdem ein Knopf zum Üben
  p = basicsResultPlan(PACKS, res([{ id: "noten-12", n: 3, ok: 3 }, { id: "intervall-2", n: 3, ok: 3 }]));
  assert.ok(p.backMain && p.lines.every((l) => !l.offer));
  p = basicsResultPlan(PACKS, res([{ id: "noten-12", n: 3, ok: 2 }, { id: "intervall-2", n: 3, ok: 3 }]));
  assert.ok(p.backMain);
  assert.deepEqual(p.lines.map((l) => [l.offer && l.offer.id, l.main]), [["noten-11", false], [null, false]]);
  // zwei Fehler verteilt, keine Grundlage zur Hälfte daneben: kein Hauptknopf
  p = basicsResultPlan(PACKS, res([{ id: "noten-12", n: 3, ok: 2 }, { id: "intervall-2", n: 3, ok: 2 }]));
  assert.ok(!p.backMain && p.lines.every((l) => !l.main));
  // genau die Hälfte daneben zählt (2 Aufgaben, 1 Fehler) und geht vor „höchstens ein Fehler“
  p = basicsResultPlan(PACKS, res([{ id: "noten-5", n: 2, ok: 1 }, { id: "noten-10", n: 2, ok: 2 }, { id: "noten-12", n: 2, ok: 2 }]));
  assert.ok(!p.backMain && p.lines[0].main);
  // mehrere zur Hälfte daneben: die mit dem größten Anteil
  p = basicsResultPlan(PACKS, res([{ id: "noten-12", n: 3, ok: 1 }, { id: "intervall-2", n: 3, ok: 0 }]));
  assert.deepEqual(p.lines.map((l) => l.main), [false, true]);
  // fällige Grundlage, die als Wiederholung zählte (afterBasicsLevels, W-B4 b): Urteil in ihrer Zeile wie auf der Karte
  // „Wiederholen“, kein Knopf zum Üben (auch nicht mit einem Fehler bei 6 Aufgaben); die übrigen Zeilen wie bisher
  const OK = `<span aria-hidden="true">✓</span>${NB}`;
  p = basicsResultPlan(PACKS, res([{ id: "noten-12", n: 3, ok: 3 }, { id: "intervall-2", n: 3, ok: 0 }]),
    [{ id: "noten-12", n: 3, richtig: 3, urteil: "sitzt", sitzt: true, fach: 3, inTagen: 7 }]);
  assert.deepEqual(p.lines.map((l) => l.text), [`Noten lesen${NB}12 · 3${NB}von${NB}3 · ${OK}sitzt · wieder in${NB}7${NB}Tagen`, "Intervalle 2 · 0 von 3"]);
  assert.deepEqual(p.lines.map((l) => [l.offer && l.offer.id, l.main]), [[null, false], ["intervall-1", true]]);
  p = basicsResultPlan(PACKS, res([{ id: "noten-12", n: 6, ok: 5 }]), [{ id: "noten-12", n: 6, richtig: 5, urteil: "sitzt", sitzt: true, fach: 2, inTagen: 3 }]);
  assert.ok(p.backMain && !p.lines[0].offer);
  // die Ansicht nutzt den Plan, „Zurück“ nur mit backMain hervorgehoben, und gibt die Urteile aus afterBasicsLevels weiter
  const src = readFileSync(new URL("../../src/views/practice.js", import.meta.url), "utf8");
  assert.ok(src.includes('<button class="btn${plan.backMain ? " primary" : ""}" id="rBack">'));
  assert.match(src, /const counted = afterBasicsLevels\(ctx\.state, ctx\.packs, res\.perLevel, today\(\)\);/);
  assert.match(src, /showBasicsResult\(res, levelId, only, counted\)/);
});

// Welle 12, Schritt 0: level.keysHint und die Beschriftung der Wahl nach den Schritten der Stufe
test("level.keysHint ersetzt den Tastatur-Hinweis; „Namen“, wenn ein Schritt das Namensraster benutzt", () => {
  const hint = `Tastatur: <span class="kbd">1</span> bis <span class="kbd">5</span> für die Linie, dann C D E … H`;
  assert.equal(keysHint({ input: "letters", keysHint: hint }), hint);
  assert.equal(keysHint({ input: "letters", acc: true, digits: true, keysHint: hint }), hint, "vor digits und Namensraster");
  const stepQ = (notes) => () => ({ steps: notes.map((note) => (note ? { note, answer: { letter: "F", acc: 0 } } : { choices: ["1.", "2."], answer: "1." })) });
  assert.equal(lettersLabel({ input: "letters", twoSteps: true, question: stepQ([null, "letters"]) }), "Buchstaben");
  assert.equal(lettersLabel({ input: "letters", twoSteps: true, question: stepQ(["letters", "names"]) }), "Namen");
  assert.equal(lettersLabel({ input: "letters", question: stepQ(["letters", "names"]) }), "Buchstaben", "nur Stufen mit twoSteps");
  // Welle 12, Schritt 3: keysHint genau in den Stufen 1, 2, 6, 7, 11, 13 von „Noten lesen“; 11 und 13 mit Namensraster
  const MIT_HINWEIS = ["noten-1", "noten-2", "noten-6", "noten-7", "noten-11", "noten-13"];
  for (const p of PACKS) for (const l of p.levels) {
    const namen = (l.input === "letters" && l.acc) || l.id === "noten-11" || l.id === "noten-13";
    assert.equal(lettersLabel(l), namen ? "Namen" : "Buchstaben", l.id);
    assert.equal(!!l.keysHint, MIT_HINWEIS.includes(l.id), l.id);
  }
});

// Welle 12, Schritt 0 (Prüfung): Die Engine setzt den Fokus auf den sichtbaren Antwortbereich (Knöpfe oder
// Klaviatur), wenn Knöpfe verschwinden – dafür müssen beide Bereiche einen Fokus annehmen können
test("Antwortbereich und Klaviatur nehmen den Fokus an (tabindex=\"-1\")", () => {
  const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
  assert.match(html, /<div class="answers" id="pAnswers" role="group" aria-label="Antworten" tabindex="-1">/);
  assert.match(html, /<div class="piano card" id="pPiano" tabindex="-1" hidden>/);
});

// Korrektur nach der Prüfung Welle 12 (W-B3): Rückweg zum Gerüst auf der Ergebniskarte einer Stufe ohne Hilfen
test("helpOffer: Stufe ohne Hilfen unter 8 Richtigen → die Stufe mit Hilfen direkt davor, in allen Paketen gleich", () => {
  const hasHelps = (l) => Array.isArray(l.helps) && l.helps.length > 0;
  const seen = {};
  for (const pack of PACKS) pack.levels.forEach((l, i) => {
    const before = pack.levels[i - 1];
    const want = !hasHelps(l) && before && hasHelps(before) ? before : null;
    for (let c = 0; c <= 10; c++) {
      const o = helpOffer(PACKS, l, c);
      if (!want || c >= HELP_BELOW) { assert.equal(o, null, `${l.id}, ${c} richtig`); continue; }
      // derselbe Knopf wie unter „noch wacklig“ (practiceOffer); er führt zu einer Stufe mit Hilfen
      assert.deepEqual(o, practiceOffer(PACKS, l.id), l.id);
      assert.equal(o.id, want.id);
      assert.equal(o.label, keepStufe(`Stufe ${want.no} mit Hilfen üben`));
      assert.ok(hasHelps(PACKS.flatMap((p) => p.levels).find((x) => x.id === o.id)), `${o.id} hat Hilfen`);
    }
    if (want) (seen[pack.id] = seen[pack.id] || []).push(`${l.no}→${want.no}`);
  });
  assert.equal(HELP_BELOW, 8);
  assert.deepEqual(seen, {
    noten: ["3→2", "5→4", "8→7", "10→9", "12→11", "14→13"],
    notenwerte: ["3→2", "5→4", "7→6", "9→8"],
    intervalle: ["2→1", "4→3", "6→5", "9→8"],
    // geändert (Welle 16): alt Tonleitern 3→2 ist Tonschritte 3→2, die übrigen um drei nach vorn
    schritte: ["3→2"],
    tonleitern: ["2→1", "4→3", "6→5", "8→7", "10→9"],
    dreiklang: ["2→1", "4→3", "6→5", "8→7", "10→9", "12→11", "14→13", "16→15"],
    // geändert (Welle Kadenz, AP 6): das registrierte Paket „Kadenz“, vier Paare
    kadenz: ["2→1", "4→3", "6→5", "8→7"],
    hoeren: ["2→1", "4→3", "6→5", "8→7", "10→9"],
    // geändert (Welle Hören 2, AP 5a): das registrierte Paket „Hören 2“, vier Paare
    klang: ["2→1", "4→3", "6→5", "8→7"],
  });
});

test("resultActions: ohne Rückweg wie bisher; mit Rückweg dieser als Hauptknopf und höchstens drei Knöpfe", () => {
  const keys = (acts) => acts.map((a) => (a.main ? `*${a.k}` : a.k));
  const help = { id: "noten-11", label: "x" };
  // ohne Rückweg: unverändert (Welle 11)
  assert.deepEqual(keys(resultActions({})), ["*again", "home"]);
  assert.deepEqual(keys(resultActions({ nextOpen: true })), ["*again", "next", "home"]);
  assert.deepEqual(keys(resultActions({ first: true, nextOpen: true })), ["*basics", "again", "next", "home"]);
  assert.deepEqual(keys(resultActions({ pattern: { helps: false }, nextOpen: true })), ["*basics", "again", "home"]);
  assert.deepEqual(keys(resultActions({ pattern: { helps: true, open: "noten-11" } })), ["*gap-open", "again", "home"]);
  assert.deepEqual(keys(resultActions({ pattern: { helps: true, open: null } })), ["again", "home"]);
  // mit Rückweg
  assert.deepEqual(keys(resultActions({ help })), ["*help", "again", "home"]);
  assert.deepEqual(keys(resultActions({ help, nextOpen: true })), ["*help", "again", "home"], "„Stufe n“ entfällt zuerst");
  assert.deepEqual(keys(resultActions({ help, first: true, nextOpen: true })), ["*help", "basics", "again"], "dann „Übersicht“");
  assert.deepEqual(keys(resultActions({ help, pattern: { helps: false } })), ["*help", "basics", "again"]);
  // Muster führt schon zu einer Stufe mit Hilfen: kein zweiter Knopf „… mit Hilfen üben“
  assert.deepEqual(keys(resultActions({ help, pattern: { helps: true, open: "noten-11" } })), ["*gap-open", "again", "home"]);
  // Muster „mit Hilfen“ ohne eigenen Knopf (Nachprüfung): der Rückweg fällt nicht weg
  assert.deepEqual(keys(resultActions({ help, pattern: { helps: true, open: null } })), ["*help", "again", "home"]);
  // nie mehr als ein Hauptknopf; mit Rückweg nie mehr als drei Knöpfe
  for (const pattern of [null, { helps: false }, { helps: true, open: "a" }, { helps: true, open: null }])
    for (const first of [false, true]) for (const nextOpen of [false, true]) for (const h of [null, help]) {
      const a = resultActions({ pattern, first, nextOpen, help: h });
      assert.ok(a.filter((x) => x.main).length <= 1);
      if (h) assert.ok(a.length <= 3);
      assert.ok(a.some((x) => x.k === "again"), "„Nochmal“ bleibt immer");
    }
});

/* ---------- Welle 14, AP 1: Startkarte der Hörstufen ---------- */
import { hearGate, hearKeysHint, hearChoices, HEAR_NOTE, HEAR_NEED, HEAR_ON_START, HEAR_NONE } from "../../src/views/practice.js";

// Probe-Stufe (Stummel, nicht in PACKS)
const HEAR_LEVEL = { id: "hoer-probe", no: 1, title: "Probe", input: "choices", hear: true, hint: "Zwei Töne nacheinander.",
  question: () => ({ choices: ["Sekunde", "Terz", "Quarte", "Quinte"], answer: "Terz" }) };

test("Hörstufen: Texte wie im Plan freigegeben", () => {
  assert.equal(HEAR_NOTE, "Du hörst zuerst, dann antwortest du. Am besten mit Kopfhörern.");
  assert.equal(HEAR_NEED, "Für diese Stufe brauchst du Ton.");
  assert.equal(HEAR_ON_START, "Ton einschalten und starten");
  assert.equal(HEAR_NONE, "Auf diesem Gerät kann die App keinen Ton spielen.");
});

test("hearGate: nur mit Hörstufe; ohne Web Audio kein Start, bei Ton aus erst einschalten, sonst frei", () => {
  const other = { id: "x", input: "choices" };
  for (const muted of [false, true]) for (const available of [false, true]) {
    assert.equal(hearGate([other], { muted, available }), null, "ohne Hörstufe nie");
    assert.equal(hearGate([], { muted, available }), null);
  }
  assert.deepEqual(hearGate([HEAR_LEVEL], { muted: true, available: true }), { kind: "muted", text: HEAR_NEED, button: HEAR_ON_START });
  assert.deepEqual(hearGate([HEAR_LEVEL], { muted: false, available: false }), { kind: "none", text: HEAR_NONE, button: null });
  assert.deepEqual(hearGate([HEAR_LEVEL], { muted: true, available: false }), { kind: "none", text: HEAR_NONE, button: null });
  assert.equal(hearGate([HEAR_LEVEL], { muted: false, available: true }), null);
  // gemischte Runde: eine Hör-Aufgabe genügt
  assert.equal(hearGate([other, HEAR_LEVEL], { muted: true, available: true }).kind, "muted");
  // keine Stufe außerhalb des Pakets „Hören“ ist eine Hörstufe: ihre Startkarten unverändert (Prüfung M1: gilt auch mit
  // dem Paket aus AP 3)
  // geändert (Welle Hören 2, AP 5a): „außerhalb des Pakets „Hören““ → „jede Stufe ohne hear“ (zwei Hörpakete);
  // dazu: jede Hörstufe sperrt ohne Web Audio
  let ohne = 0;
  for (const p of PACKS) for (const l of p.levels) {
    if (l.hear) assert.equal(hearGate([l], { muted: true, available: false }).kind, "none", l.id);
    else { assert.equal(hearGate([l], { muted: true, available: false }), null, l.id); ohne++; }
  }
  assert.equal(ohne, 72, "90 Stufen, davon 18 Hörstufen");
});

test("Startkarte der Hörstufe: erste Zeile Kopfhörer-Hinweis, Tastatur-Hinweis mit Ziffern und W", () => {
  assert.equal(startHint(HEAR_LEVEL, {}), `${HEAR_NOTE}\nZwei Töne nacheinander.`);
  assert.equal(startHint({ ...HEAR_LEVEL, twoSteps: true }, {}), `${HEAR_NOTE}\nZwei Töne nacheinander. ${TWO_STEPS_NOTE}`);
  assert.equal(hearChoices(HEAR_LEVEL), 4);
  const k = (t) => `<span class="kbd">${t}</span>`;
  assert.equal(keysHint(HEAR_LEVEL), `Tastatur: ${k("1")} … ${k("4")} wählen · ${k("W")} nochmal anhören`);
  assert.equal(hearKeysHint(2), `Tastatur: ${k("1")} ${k("2")} wählen · ${k("W")} nochmal anhören`);
  assert.equal(hearKeysHint(6), `Tastatur: ${k("1")} … ${k("6")} wählen · ${k("W")} nochmal anhören`);
  assert.equal(hearKeysHint(0), `Tastatur: ${k("W")} nochmal anhören`);
  // zwei Schritte: die größte Zahl der Knöpfe
  assert.equal(hearChoices({ question: () => ({ steps: [{ choices: ["a", "b"] }, { choices: ["1", "2", "3"] }] }) }), 3);
  assert.equal(hearChoices({ question: () => { throw new Error("x"); } }), 0);
  assert.equal(hearChoices({}), 0);
  // level.keysHint (Paket) hat Vorrang
  assert.equal(keysHint({ ...HEAR_LEVEL, keysHint: "eigen" }), "eigen");
  // vorhandene Stufen ohne hear (alle außerhalb des Pakets „Hören“): Hinweise wie bisher
  // geändert (Welle Hören 2, AP 5a): „außerhalb des Pakets „Hören““ → „jede Stufe ohne hear“ (zwei Hörpakete); dazu:
  // jede Hörstufe beginnt mit HEAR_NOTE
  for (const p of PACKS) for (const l of p.levels) {
    if (l.hear) assert.ok(startHint(l, { state: fresh() }).startsWith(`${HEAR_NOTE}\n`), l.id);
    else assert.ok(!startHint(l, { state: fresh() }).includes(HEAR_NOTE), l.id);
  }
});

test("Quelltext: Startkarte, Start und gemischte Runden prüfen den Ton; #pHear über den Antworten in #pPlay", () => {
  const src = readFileSync(new URL("../../src/views/practice.js", import.meta.url), "utf8");
  // Start einer Hörstufe: entsperren aus dem Klick, Ton einschalten, ohne Web Audio kein Start
  assert.match(src, /function startRound\(\) \{[\s\S]*?if \(level\.hear\) \{[\s\S]*?audio\.available\(\)[\s\S]*?ctx\.state\.muted = false[\s\S]*?audio\.unlock\(\);[\s\S]*?engine\.startRound/);
  // gemischte Runden („Grundlagen wiederholen“, „Wiederholen“) über hearGate
  assert.match(src, /function playMixed\([^)]*\) \{[\s\S]*?hearGate\(levels[\s\S]*?showHearGate[\s\S]*?audio\.unlock\(\)[\s\S]*?engine\.makeMixed/);
  assert.match(src, /hear: \$\("#pHear"\)/);
  const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
  const play = html.slice(html.indexOf('id="pPlay"'), html.indexOf('id="pResult"'));
  assert.match(play, /<button class="btn wide hr-bk-hear" id="pHear" aria-label="Nochmal anhören \(Taste W\)" hidden>▶ Nochmal anhören<\/button>/);
  assert.ok(play.indexOf('id="pHear"') < play.indexOf('id="pAnswers"'), "über den Antworten");
  assert.ok(play.indexOf('id="pFeedback"') < play.indexOf('id="pHear"'), "unter der Frage");
});

test("CSS: Abschnitt „Hören: Baukasten“ nur mit Klassen hr-bk-, Farben nur über Tokens", () => {
  const css = readFileSync(new URL("../../css/style.css", import.meta.url), "utf8");
  const head = css.indexOf("/* ===== Hören: Baukasten");
  assert.ok(head >= 0);
  const body = css.slice(css.indexOf("*/", head) + 2, css.indexOf("/* =====", head + 10)).replace(/\/\*[\s\S]*?\*\//g, "");
  const klassen = [...body.matchAll(/\.([a-zA-Z_][\w-]*)/g)].map((m) => m[1]);
  assert.ok(klassen.length >= 3);
  klassen.forEach((k) => assert.ok(k.startsWith("hr-bk-"), k));
  assert.ok(!/#[0-9a-f]{3,6}\b|rgb\(/i.test(body), "keine festen Farben");
});

// Nachprüfung M4: „Erst zu Ende hören, dann antworten.“ liegt über der Frage (nimmt keinen Platz ein) – die
// Antwortknöpfe rücken nicht (als eigene Zeile +21 bis +24 px, Stufe 4/8 teils unter der Tab-Leiste; gemessen im Browser)
test("CSS: Satz der Hörsperre über der Frage, ohne eigene Zeile (Knöpfe rücken nicht)", () => {
  const css = readFileSync(new URL("../../css/style.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const regeln = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)].filter((m) => /\.hr-bk-wait\b/.test(m[1]));
  const eigen = regeln.filter((m) => m[1].trim() === ".hr-bk-wait");
  assert.equal(eigen.length, 1, "genau eine Regel .hr-bk-wait");
  const d = eigen[0][2];
  assert.match(d, /position:\s*absolute/); assert.match(d, /inset:\s*0/); assert.match(d, /background:\s*var\(--bg\)/);
  assert.ok(!/margin|display:\s*block/.test(d), d);
  // keine andere Regel gibt dem Satz Platz (eigene Zeile, Rand)
  for (const m of regeln.filter((x) => x !== eigen[0])) assert.ok(!/display:\s*block|margin|position:\s*(static|relative)/.test(m[2]) || /:has\(/.test(m[1]), m[1]);
  // die Rückmeldezeile ist der Bezug, nur solange der Satz da ist (alte Pakete unverändert)
  assert.ok(regeln.some((m) => m[1].trim() === "#pFeedback:has(> .hr-bk-wait)" && /position:\s*relative/.test(m[2])));
  assert.ok(!/(^|[},])\s*(\.feedback|#pFeedback)\s*\{[^}]*position/.test(css), "Rückmeldezeile sonst ohne position");
});

/* ---------- Prüfung M1 (Welle 14): Startkarte und Startknopf der Hörstufen ---------- */
import { hearStartCard, hearStartAction, HEAR_NEED as M1_NEED, HEAR_NONE as M1_NONE, HEAR_ON_START as M1_ON } from "../../src/views/practice.js";

test("hearStartCard: Ton aus → Satz und „Ton einschalten und starten“; ohne Web Audio → Satz, kein Startknopf; sonst wie bisher", () => {
  const hoer = { hear: true }, plain = {};
  for (const muted of [false, true]) {
    assert.deepEqual(hearStartCard(plain, { muted, available: false }), { need: "", hideStart: false, label: null });
    assert.deepEqual(hearStartCard(plain, { muted, available: true }), { need: "", hideStart: false, label: null });
    assert.deepEqual(hearStartCard(hoer, { muted, available: false }), { need: M1_NONE, hideStart: true, label: null });
  }
  assert.deepEqual(hearStartCard(hoer, { muted: true, available: true }), { need: M1_NEED, hideStart: false, label: M1_ON });
  assert.deepEqual(hearStartCard(hoer, { muted: false, available: true }), { need: "", hideStart: false, label: null });
});

test("hearStartAction: Hörstufe startet nur mit Ton; „Runde starten“ bei frisch ausgeschaltetem Ton zeigt erst die Karte neu", () => {
  const hoer = { hear: true };
  assert.equal(hearStartAction({}, { muted: true, available: false, label: "Runde starten" }), "start");
  assert.equal(hearStartAction(null, {}), "start");
  assert.equal(hearStartAction(hoer, { muted: false, available: true, label: "Runde starten" }), "start");
  assert.equal(hearStartAction(hoer, { muted: false, available: false, label: "Runde starten" }), "none");
  assert.equal(hearStartAction(hoer, { muted: true, available: false, label: M1_ON }), "none");
  assert.equal(hearStartAction(hoer, { muted: true, available: true, label: "Runde starten" }), "render");
  assert.equal(hearStartAction(hoer, { muted: true, available: true, label: M1_ON }), "unmute");
});

test("Quelltext: Startkarte und Startknopf benutzen hearStartCard bzw. hearStartAction", () => {
  const src = readFileSync(new URL("../../src/views/practice.js", import.meta.url), "utf8");
  assert.match(src, /function renderHearGate\(level\) \{[\s\S]*?hearStartCard\(level, \{ muted: ctx\.state\.muted, available: audio\.available\(\) \}\)[\s\S]*?start\.hidden = card\.hideStart;/);
  assert.match(src, /function startRound\(\) \{[\s\S]*?hearStartAction\(level, [\s\S]*?if \(act === "none"\) return;\s*if \(act === "render"\) return render\(\);\s*if \(act === "unmute"\)/);
});

// Korrektur M4 (Entscheidung Sandra 07.12.2026): Satz zum Stummmodus auf der Startkarte jeder Hörstufe, unter den
// Startknöpfen (vor „Dafür brauchst du“); nicht bei anderen Stufen, nicht ohne Web Audio
import { hearSilent, HEAR_SILENT } from "../../src/views/practice.js";
import { PACKS as ALLE_PACKS } from "../../src/packs/index.js";
test("Startkarte: Satz zum Stummmodus in jeder Hörstufe, sonst nicht; ohne Web Audio nicht", () => {
  assert.equal(HEAR_SILENT, "Hörst du nichts? Prüfe am iPhone, ob der Stummmodus aus ist.");
  let hoer = 0;
  for (const p of ALLE_PACKS) for (const l of p.levels) {
    assert.equal(hearSilent(l), l.hear ? HEAR_SILENT : "", l.id);
    assert.equal(hearSilent(l, { available: false }), "", l.id);
    if (l.hear) hoer++;
  }
  // geändert (Welle Hören 2, AP 5a): 10 → 18 Hörstufen (dazu die acht von „Hören 2“; aus dem Code nachgezählt)
  assert.equal(hoer, 18);
  const src = readFileSync(new URL("../../src/views/practice.js", import.meta.url), "utf8");
  // unter den Startknöpfen (vor #pNeeds; kein Text zwischen den Knöpfen), nicht im Hinweis
  assert.match(src, /\$\("#pNeeds"\)\.before\(silent\);\s*silent\.textContent = hearSilent\(level, \{ available: audio\.available\(\) \}\);\s*silent\.hidden = !silent\.textContent;/);
  assert.ok(!startHint(ALLE_PACKS.find((p) => p.id === "hoeren").levels[0], { state: {} }).includes("Stummmodus"));
});

/* ---------- „Wiederholen nach Stoff“ (Welle 15 C, AP 3): Auswahlkarte, Runde, Ergebniskarte ---------- */
import { STOFF_INTRO, STOFF_NONE, STOFF_NEVER, STOFF_RESULT, STOFF_MORE, STOFF_CHANGE, stoffChosen, stoffBest, suggestLabel,
  stoffLabel, stoffMarks, stoffModel, stoffToggle, stoffDone, stoffCardHtml, stoffResultPlan } from "../../src/views/practice.js";
import { HEAR_WAIT_TEXT, HEAR_NONE_TEXT } from "../../src/views/home.js";
import { setKlasse } from "../../src/store.js";
import { dranFor } from "../../src/klasse.js";
import { inBox, boxIds, stoffOf, setStoff, stoffSuggest, skillOf } from "../../src/repeat.js";

const ST_DAY = "2026-12-08";
const stoffSrc = () => readFileSync(new URL("../../src/views/practice.js", import.meta.url), "utf8");
const allLevels = (m) => m.groups.flatMap((g) => g.levels);

test("Stoff: Texte der Auswahl- und Ergebniskarte wörtlich wie im Feinplan", () => {
  assert.equal(MIXED_HEAD.stoff, "Wiederholen nach Stoff");
  assert.equal(STOFF_INTRO, "Hake an, was du wiederholen willst. Eine Runde hat 10 Aufgaben aus höchstens 3 Stufen.");
  assert.equal(STOFF_NONE, "Wähle mindestens eine Stufe.");
  assert.equal(STOFF_NEVER, "noch nie geübt");
  assert.equal(stoffBest(9), "beste Runde 9/10");
  assert.equal(stoffChosen(2), "2 gewählt");
  assert.equal(suggestLabel(6), "Vorschlag für Jahrgang 6");
  assert.equal(startLabel(), "Runde starten · 10 Aufgaben");
  assert.equal(STOFF_RESULT, "Stoff wiederholt");
  assert.equal(STOFF_MORE, "Noch eine Runde");
  assert.equal(STOFF_CHANGE, "Auswahl ändern");
  // „Stufe n · {skill, sonst Titel}“, Zahl und „Stufe“ zusammen
  assert.equal(stoffLabel({ no: 3, skill: "Notenstufen zählen", title: "T" }), `Stufe${NB}3 · Notenstufen zählen`);
  assert.equal(stoffLabel({ no: 5, title: "Nur Titel" }), `Stufe${NB}5 · Nur Titel`);
  for (const p of PACKS) for (const l of p.levels.filter(inBox)) assert.equal(stoffLabel(l), `Stufe${NB}${l.no} · ${skillOf(l)}`, l.id);
  // die Karte nennt alles wörtlich
  const h = stoffCardHtml(stoffModel(fresh(), PACKS, ST_DAY));
  for (const t of ["<h2 class=\"st-title\">Wiederholen nach Stoff</h2>", STOFF_INTRO, STOFF_NONE, "Runde starten · 10 Aufgaben", ">alle</label>", "0 gewählt"]) assert.ok(h.includes(t), t);
});

// geändert (Welle Kadenz, AP 6): 37 → 41 Stufen ohne Hilfen (dazu Kadenz 2, 4, 6, 8; aus dem Code nachgezählt)
// geändert (Welle Hören 2, AP 5a): 41 → 45 (dazu Hören 2, Stufen 2, 4, 6, 8; aus dem Code nachgezählt)
test("Stoff: Auswahlkarte zeigt genau die 45 Stufen ohne Hilfen, je Paket in der Reihenfolge der Pakete", () => {
  const m = stoffModel(fresh(), PACKS, ST_DAY);
  assert.deepEqual(allLevels(m).map((l) => l.id), boxIds(PACKS));
  assert.equal(allLevels(m).length, 45);
  assert.deepEqual(m.groups.map((g) => g.id), PACKS.filter((p) => p.levels.some(inBox)).map((p) => p.id));
  const h = stoffCardHtml(m);
  assert.equal((h.match(/<input type="checkbox" data-st-id=/g) || []).length, 45);
  assert.equal((h.match(/<label class="st-level/g) || []).length, 45, "jedes Häkchen in einem <label>");
  assert.equal((h.match(/<details class="st-details"/g) || []).length, m.groups.length);
  // „alle“ nicht im <summary> (kein Bedienelement im Knopf zum Aufklappen)
  for (const sum of h.match(/<summary[\s\S]*?<\/summary>/g)) assert.ok(!sum.includes("<input"), sum);
});

test("Stoff: gesperrte Stufen grau, nicht wählbar, mit „frei ab 8/10 in Stufe n“; offene ohne Sperre", () => {
  const s = fresh();
  const m = stoffModel(s, PACKS, ST_DAY);
  for (const p of PACKS) for (const l of p.levels.filter(inBox)) {
    const x = allLevels(m).find((y) => y.id === l.id);
    assert.equal(x.locked, !isUnlocked(s, p, l.id), l.id);
    assert.equal(x.lock, x.locked ? lockText(p, l) : "", l.id);
  }
  assert.ok(allLevels(m).every((l) => l.locked), "frischer Stand: alle Stufen ohne Hilfen gesperrt");
  const h = stoffCardHtml(m);
  // geändert (Welle Kadenz, AP 6): 37 → 41
  // geändert (Welle Hören 2, AP 5a): 41 → 45 (dazu Hören 2, Stufen 2, 4, 6, 8)
  assert.equal((h.match(/class="st-level st-locked"/g) || []).length, 45);
  assert.equal((h.match(/data-st-id="[^"]+" disabled/g) || []).length, 45);
  assert.ok(h.includes(keepStufe(lockText(noten, noten.levels[2]))));
  // Demo-Freischaltung: alles offen, keine Sperre, kein disabled
  const o = { ...fresh(), unlockAll: true };
  const ho = stoffCardHtml(stoffModel(o, PACKS, ST_DAY));
  assert.ok(!ho.includes("st-locked") && !/data-st-id="[^"]+"[^>]*disabled/.test(ho));
  assert.ok(!/data-st-all="[^"]+"[^>]*disabled/.test(ho));
  // Paket ohne offene Stufe: „alle“ gesperrt
  assert.equal((h.match(/data-st-all="[^"]+"[^>]*disabled/g) || []).length, m.groups.length);
});

test("Stoff: Marken „beste Runde 9/10“, „noch nie geübt“, „↻ wieder dran“", () => {
  const s = { ...fresh(), unlockAll: true };
  s.levels["noten-3"] = { stars: 3, best: 9, played: 2 };
  s.levels["noten-5"] = { stars: 1, best: 6, played: 1 };
  s.rep = { "noten-3": { fach: 2, faellig: ST_DAY, zuletzt: "2026-12-05" }, "noten-8": { fach: 1, faellig: "2026-12-20", zuletzt: ST_DAY } };
  const dueSet = new Set(["noten-3"]);
  assert.deepEqual(stoffMarks(s, "noten-3", dueSet), [{ k: "best", text: "beste Runde 9/10" }, { k: "due", text: "wieder dran" }]);
  assert.deepEqual(stoffMarks(s, "noten-5", dueSet), [{ k: "best", text: "beste Runde 6/10" }]);
  assert.deepEqual(stoffMarks(s, "noten-10", dueSet), [{ k: "never", text: "noch nie geübt" }]);
  // nie in einer normalen Runde gespielt, aber über eine Stoff-Runde im Kasten: nicht „noch nie geübt“
  assert.deepEqual(stoffMarks(s, "noten-8", dueSet), []);
  const m = stoffModel(s, PACKS, ST_DAY);
  assert.deepEqual(allLevels(m).find((l) => l.id === "noten-3").marks.map((x) => x.k), ["best", "due"]);
  const h = stoffCardHtml(m);
  assert.ok(h.includes(`<span class="st-mark">beste Runde 9/10</span> · <span class="st-again"><span aria-hidden="true">↻</span>${NB}wieder dran</span>`));
  assert.ok(h.includes('<span class="st-mark">noch nie geübt</span>'));
  // die Zählung „.again“ der Browser-Skripte (je Stufe auf der Startseite) bleibt unberührt
  assert.ok(!h.includes('class="again"'));
  // gesperrte Stufen: nur die Sperre, keine Marken
  const z = fresh(); z.rep = { "noten-3": { fach: 1, faellig: ST_DAY, zuletzt: "2026-12-07" } };
  assert.deepEqual(allLevels(stoffModel(z, PACKS, ST_DAY)).find((l) => l.id === "noten-3").marks, []);
});

test("Stoff: Startknopf gesperrt mit „Wähle mindestens eine Stufe.“, solange keine offene Stufe gewählt ist", () => {
  const s = fresh();
  let m = stoffModel(s, PACKS, ST_DAY);
  assert.equal(m.canStart, false);
  let h = stoffCardHtml(m);
  assert.match(h, /<p class="small muted st-none" id="stNone">Wähle mindestens eine Stufe\.<\/p>/);
  assert.match(h, /<button class="btn primary wide st-start" id="stStart" disabled>Runde starten · 10 Aufgaben<\/button>/);
  // gewählt, aber gesperrt: weiter gesperrt (gesperrte Stufen bleiben gemerkt)
  setStoff(s, PACKS, ["noten-3"]);
  m = stoffModel(s, PACKS, ST_DAY);
  assert.equal(m.canStart, false);
  assert.equal(allLevels(m).find((l) => l.id === "noten-3").checked, true);
  // offen und gewählt: frei
  s.levels["noten-2"] = { stars: 2, best: 8, played: 1 };
  m = stoffModel(s, PACKS, ST_DAY);
  assert.equal(m.canStart, true);
  h = stoffCardHtml(m);
  assert.match(h, /id="stNone" hidden>/);
  assert.match(h, /id="stStart">Runde starten/);
});

test("Stoff: Paket-Kopf „n gewählt“, „alle“ und aufgeklappt nur mit Auswahl", () => {
  const s = { ...fresh(), unlockAll: true };
  setStoff(s, PACKS, ["intervall-2", "intervall-4"]);
  let m = stoffModel(s, PACKS, ST_DAY);
  const iv = m.groups.find((g) => g.id === "intervalle");
  assert.deepEqual([iv.count, iv.all, iv.some, iv.open], [2, false, true, true]);
  for (const g of m.groups.filter((x) => x.id !== "intervalle")) assert.deepEqual([g.count, g.all, g.some, g.open], [0, false, false, false], g.id);
  let h = stoffCardHtml(m);
  assert.ok(h.includes('<span class="small muted st-count" data-st-count="intervalle">2 gewählt</span>'));
  assert.equal((h.match(/<details class="st-details" open>/g) || []).length, 1);
  // „alle“ an: alle offenen Stufen des Pakets; aus: keine Stufe des Pakets
  const allIds = intervalle.levels.filter(inBox).map((l) => l.id);
  setStoff(s, PACKS, stoffToggle(s, PACKS, stoffOf(s, PACKS), { pack: "intervalle", on: true }));
  assert.deepEqual(stoffOf(s, PACKS), allIds);
  m = stoffModel(s, PACKS, ST_DAY);
  assert.deepEqual([m.groups.find((g) => g.id === "intervalle").all, m.groups.find((g) => g.id === "intervalle").some], [true, false]);
  h = stoffCardHtml(m);
  assert.match(h, /data-st-all="intervalle" aria-label="Intervalle: alle" checked>/);
  setStoff(s, PACKS, stoffToggle(s, PACKS, [...stoffOf(s, PACKS), "noten-3"], { pack: "intervalle", on: false }));
  assert.deepEqual(stoffOf(s, PACKS), ["noten-3"]);
});

test("stoffToggle: einzelne Stufe an/aus; „alle“ an nimmt nur offene Stufen, aus auch gemerkte gesperrte", () => {
  const s = fresh();
  s.levels["noten-2"] = { stars: 2, best: 8, played: 1 }; // noten-3 offen
  assert.deepEqual(stoffToggle(s, PACKS, [], { id: "noten-3", on: true }), ["noten-3"]);
  assert.deepEqual(stoffToggle(s, PACKS, ["noten-3", "intervall-2"], { id: "noten-3", on: false }), ["intervall-2"]);
  assert.deepEqual(stoffToggle(s, PACKS, [], { pack: "noten", on: true }), ["noten-3"], "nur die offene");
  assert.deepEqual(stoffToggle(s, PACKS, ["noten-3", "noten-15", "intervall-2"], { pack: "noten", on: false }), ["intervall-2"]);
  assert.deepEqual(stoffToggle(s, PACKS, ["x"], { pack: "gibt-es-nicht", on: true }), ["x"]);
  assert.deepEqual(stoffToggle(s, PACKS, ["x"], {}), ["x"]);
});

test("Stoff: Knopf „Vorschlag für Jahrgang n“ nur mit Jahrgang und nicht leerem Vorschlag", () => {
  assert.equal(stoffModel(fresh(), PACKS, ST_DAY).suggest, null);
  assert.ok(!stoffCardHtml(stoffModel(fresh(), PACKS, ST_DAY)).includes("stSuggest"));
  const s7 = fresh();
  setKlasse(s7, { jahrgang: 7, zweig: null, dran: dranFor(7) });
  const m = stoffModel(s7, PACKS, ST_DAY);
  assert.deepEqual(m.suggest, { label: "Vorschlag für Jahrgang 7", ids: stoffSuggest(s7, PACKS) });
  assert.ok(m.suggest.ids.length > 0);
  assert.ok(stoffCardHtml(m).includes('<button class="btn ghost st-suggest" id="stSuggest">Vorschlag für Jahrgang 7</button>'));
  // Jahrgang 8: Vorschlag leer → kein Knopf
  const s8 = fresh();
  setKlasse(s8, { jahrgang: 8, zweig: null, dran: dranFor(8) });
  assert.deepEqual(stoffSuggest(s8, PACKS), []);
  assert.equal(stoffModel(s8, PACKS, ST_DAY).suggest, null);
  // der Knopf ersetzt die Auswahl (Quelltext: setStoff mit den IDs des Vorschlags)
  assert.match(stoffSrc(), /if \(m\.suggest\) \{ setStoff\(ctx\.state, ctx\.packs, m\.suggest\.ids\); ctx\.save\(\); \}/);
});

test("Stoff: Zeile zu Hörstufen nur, wenn offene Hörstufen gewählt sind und kein Ton da ist", () => {
  const s = { ...fresh(), unlockAll: true };
  setStoff(s, PACKS, ["noten-3"]);
  for (const muted of [false, true]) for (const available of [false, true]) assert.equal(stoffModel({ ...s, muted }, PACKS, ST_DAY, { available }).hear, "");
  setStoff(s, PACKS, ["noten-3", "hoeren-2"]);
  assert.equal(stoffModel({ ...s, muted: false }, PACKS, ST_DAY, { available: true }).hear, "");
  assert.equal(stoffModel({ ...s, muted: true }, PACKS, ST_DAY, { available: true }).hear, HEAR_WAIT_TEXT);
  assert.equal(stoffModel({ ...s, muted: false }, PACKS, ST_DAY, { available: false }).hear, HEAR_NONE_TEXT);
  assert.equal(stoffModel({ ...s, muted: true }, PACKS, ST_DAY, { available: false }).hear, HEAR_NONE_TEXT);
  // gesperrte Hörstufe gewählt: keine Zeile
  const z = fresh(); setStoff(z, PACKS, ["hoeren-2"]);
  assert.equal(stoffModel({ ...z, muted: true }, PACKS, ST_DAY).hear, "");
  const h = stoffCardHtml(stoffModel({ ...s, muted: true }, PACKS, ST_DAY));
  assert.ok(h.includes(`<p class="hr-bk-need st-hear" id="stHear">${HEAR_WAIT_TEXT}</p>`));
  assert.match(stoffCardHtml(stoffModel(s, PACKS, ST_DAY)), /id="stHear" hidden><\/p>/);
});

test("stoffDone: „Noch eine Runde“ geht reihum durch die Auswahl", () => {
  assert.deepEqual(stoffDone([], [{ id: "a" }, { id: "b" }]), ["a", "b"]);
  assert.deepEqual(stoffDone(["a", "b"], [{ id: "c" }]), ["a", "b", "c"]);
  assert.deepEqual(stoffDone(undefined, [{ id: "a" }]), ["a"]);
  // stoffPlan hat von vorn begonnen (eine Stufe war schon dran): nur diese Runde zählt
  assert.deepEqual(stoffDone(["a", "b", "c"], [{ id: "a" }, { id: "b" }]), ["a", "b"]);
  // mit stoffPlan: 5 gewählte Stufen, Runden mit 3, 2, 3, 2 Stufen – jede kommt dran, keine Runde wiederholt die vorige
  const s = { ...fresh(), unlockAll: true };
  setStoff(s, PACKS, ["noten-3", "noten-5", "noten-8", "noten-10", "noten-12"]);
  let done = [];
  const runden = [];
  for (let i = 0; i < 4; i++) {
    const plan = stoffPlanFor(s, done);
    runden.push(plan.map((p) => p.id));
    done = stoffDone(done, plan);
  }
  assert.deepEqual(runden.map((r) => r.length), [3, 2, 3, 2]);
  assert.deepEqual(new Set(runden[0].concat(runden[1])).size, 5);
  assert.deepEqual(runden[2], runden[0]);
  assert.deepEqual(runden[3], runden[1]);
});
import { stoffPlan } from "../../src/repeat.js";
const stoffPlanFor = (s, done) => stoffPlan(s, PACKS, ST_DAY, { sound: true }, { done });

test("stoffResultPlan: Zeilen wie „Grundlagen wiederholt“, neu aufgenommene mit „geschafft · morgen zum Wiederholen“, kein Knopf hervorgehoben", () => {
  const res = { correct: 6, total: 10, gained: 60, perLevel: [{ id: "noten-3", n: 4, ok: 4 }, { id: "intervall-2", n: 3, ok: 0 }, { id: "noten-12", n: 3, ok: 2 }] };
  const counted = [{ id: "noten-3", n: 4, richtig: 4, urteil: "sitzt", sitzt: true, neu: true, fach: 1, inTagen: 1 }];
  const p = stoffResultPlan(PACKS, res, counted);
  const OK = `<span aria-hidden="true">✓</span>${NB}`;
  assert.deepEqual(p.lines.map((l) => l.text), [`Noten lesen${NB}3 · 4${NB}von${NB}4 · ${OK}geschafft · morgen zum Wiederholen`,
    "Intervalle 2 · 0 von 3", "Noten lesen 12 · 2 von 3"]);
  assert.deepEqual(p.lines.map((l) => l.offer && l.offer.id), [null, "intervall-1", "noten-11"]);
  assert.ok(p.lines.every((l) => l.main === false));
  // gleiche Zeilen und Knöpfe wie basicsResultPlan
  assert.deepEqual(p.lines.map((l) => [l.text, l.offer]), basicsResultPlan(PACKS, res, counted).lines.map((l) => [l.text, l.offer]));
});

test("Quelltext: Runde „Wiederholen nach Stoff“ über playMixed, Ergebnis über afterStoffLevels, Knöpfe der Ergebniskarte", () => {
  const src = stoffSrc();
  assert.match(src, /if \(arg && arg\.mode === "stoff-wahl"\) return showStoffCard\(\);/);
  assert.match(src, /if \(arg && arg\.mode === "stoff"\) return startStoff\(arg\.ids \?\? null, arg\.done \|\| \[\]\);/);
  assert.match(src, /function startStoff\(ids, done\) \{\s*hearRetry = \{ mode: "stoff", ids, done \};\s*const plan = stoffPlan\(ctx\.state, ctx\.packs, today\(\), \{ sound: audio\.available\(\) \}, \{ ids, done \}\);\s*if \(!plan\.length\) return showStoffCard\(\);\s*return playMixed\("stoff", plan, MIXED_HEAD\.stoff, reviewTitle\(plan\), /);
  assert.match(src, /const counted = afterStoffLevels\(ctx\.state, ctx\.packs, res\.perLevel, today\(\)\);\s*ctx\.save\(\);\s*showStoffResult\(res, counted, \{ mode: "stoff", ids, done: stoffDone\(done, plan\) \}\);/);
  assert.match(src, /<button class="btn primary" id="rStoffMore">\$\{STOFF_MORE\}<\/button>/);
  assert.match(src, /\$\("#rStoffMore"\)\.addEventListener\("click", \(\) => ctx\.show\("practice", again\)\);/);
  assert.match(src, /\$\("#rStoffChange"\)\.addEventListener\("click", \(\) => ctx\.show\("practice", \{ mode: "stoff-wahl" \}\)\);/);
  assert.match(src, /<p class="eyebrow">\$\{STOFF_RESULT\}<\/p>/);
  // jede Änderung wird gespeichert; Start nur aus einem freien Knopf
  assert.match(src, /setStoff\(ctx\.state, ctx\.packs, stoffToggle\(ctx\.state, ctx\.packs, stoffOf\(ctx\.state, ctx\.packs\), what\)\);\s*ctx\.save\(\);/);
  assert.match(src, /if \(start && !start\.disabled\) ctx\.show\("practice", \{ mode: "stoff" \}\);/);
  // jede Ansicht blendet die Auswahlkarte aus und Kopf und Notenzeile ein
  assert.match(src, /engine\.stop\(\);\s*\/\/[^\n]*\n\s*\$\("#pStoff"\)\.hidden = true; \$\("#pHead"\)\.hidden = false; \$\("#pStaff"\)\.hidden = false;\s*if \(arg && arg\.mode === "stoff-wahl"\)/);
});

test("index.html: Knopf „Nach Stoff wiederholen“ in der Karte „Heute“ nach „Theorie lernen“; Auswahlkarte #pStoff in Üben", () => {
  const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
  assert.match(html, /<button class="btn ghost" id="homeLearn">Theorie lernen<\/button>\s*<button class="btn ghost" id="homeStoff">Nach Stoff wiederholen<\/button>/);
  assert.equal((html.match(/id="homeStoff"/g) || []).length, 1);
  const practice = html.slice(html.indexOf('<section id="view-practice"'), html.indexOf("</section>", html.indexOf('<section id="view-practice"')));
  assert.match(practice, /<div id="pStoff" class="card stack st-card" hidden><\/div>/);
  assert.match(practice, /<div class="row between" id="pHead">/);
});

test("CSS: Abschnitt „Wiederholen nach Stoff“ nur mit Klassen st-, Farben über Tokens, Häkchen-Zeilen mindestens 44 px, .st-pack-btn", () => {
  const css = readFileSync(new URL("../../css/style.css", import.meta.url), "utf8");
  const head = css.indexOf("/* ===== Wiederholen nach Stoff");
  assert.ok(head >= 0 && head < css.indexOf("/* ===== Hören: Baukasten") && head < css.indexOf("/* ===== Lehrkräfte: Tonarten"));
  const body = css.slice(css.indexOf("*/", head) + 2, css.indexOf("/* =====", head + 10)).replace(/\/\*[\s\S]*?\*\//g, "");
  const klassen = [...body.matchAll(/\.([a-zA-Z_][\w-]*)/g)].map((m) => m[1]);
  assert.ok(klassen.length >= 10);
  klassen.forEach((k) => assert.ok(k.startsWith("st-"), k));
  assert.ok(!/#[0-9a-f]{3,8}\b|rgb\(|hsl\(/i.test(body), "keine festen Farben");
  for (const sel of [".st-level", ".st-all", ".st-details > summary"]) {
    const m = body.match(new RegExp(`(?:^|\\n)${sel.replace(/[.>]/g, (c) => `\\${c}`)} \\{([^}]*)\\}`));
    assert.ok(m, sel);
    assert.match(m[1], /min-height: 44px/, sel);
  }
  assert.match(body, /\.st-pack-btn \{/);
});

/* ---------- Welle 15 C, Korrektur nach der Prüfung (B1, Sandra 08.12.2026): „noch nie geübt“ über practiced ---------- */
import { practiced, markPracticed, afterStoffLevels, afterBasicsLevels, applyReview, withGuess } from "../../src/repeat.js";

test("B1: Marke „noch nie geübt“ über alle Zustände – nie, gemischt mit Fehler, gemischt alles richtig, normale Runde", () => {
  const marks = (s, id) => stoffMarks(s, id, new Set()).map((m) => m.k);
  const id = "noten-5";
  // nie geübt
  assert.deepEqual(marks(fresh(), id), ["never"]);
  // Stoff-Runde mit Fehler (Merker, dann afterStoffLevels) → keine Marke; seit B2 (Sandra 08.12.2026, c) in Fach 1
  // (geändert: vorher kein Kasten)
  {
    const s = fresh();
    const per = [{ id, n: 10, ok: 9 }];
    markPracticed(s, per, ST_DAY); afterStoffLevels(s, PACKS, per, ST_DAY);
    assert.equal(s.rep[id].fach, 1);
    assert.deepEqual(marks(s, id), []);
  }
  // Grundlagen-Runde mit Fehler, Wiederholen-Runde (gemischt) – derselbe Merker
  {
    const s = fresh();
    const per = [{ id, n: 3, ok: 1 }];
    markPracticed(s, per, ST_DAY); afterBasicsLevels(s, PACKS, per, ST_DAY);
    assert.deepEqual(marks(s, id), []);
    const w = fresh();
    w.rep = { [id]: { fach: 1, faellig: ST_DAY, zuletzt: null } };
    markPracticed(w, [{ id, n: 4, ok: 1 }], ST_DAY); applyReview(w, withGuess([{ id, n: 4, ok: 1 }], [{ id, n: 4 }]), ST_DAY);
    assert.ok(practiced(w, id));
    assert.deepEqual(marks(w, id), []);
  }
  // Stoff-Runde alles richtig → Fach 1, keine Marke
  {
    const s = fresh();
    const per = [{ id, n: 10, ok: 10 }];
    markPracticed(s, per, ST_DAY); afterStoffLevels(s, PACKS, per, ST_DAY);
    assert.equal(s.rep[id].fach, 1);
    assert.deepEqual(marks(s, id), []);
  }
  // normale Runde → beste Runde
  {
    const s = fresh();
    s.levels[id] = { stars: 0, best: 4, played: 1 };
    assert.deepEqual(marks(s, id), ["best"]);
  }
  // alter Stand ohne geuebt und ohne Kasten: wie vorher „noch nie geübt“; Eintrag aus der Umstellung: keine Marke
  {
    const s = fresh();
    assert.equal("geuebt" in s, false);
    assert.deepEqual(marks(s, id), ["never"]);
    s.rep = { [id]: { fach: 1, faellig: "2026-12-20", zuletzt: null } };
    assert.deepEqual(marks(s, id), []);
  }
  // die Karte zeigt die Marke nach der Runde mit Fehler nicht mehr
  {
    const s = { ...fresh(), unlockAll: true };
    assert.ok(stoffCardHtml(stoffModel(s, PACKS, ST_DAY)).includes(`data-st-id="${id}"`));
    const vorher = allLevels(stoffModel(s, PACKS, ST_DAY)).find((l) => l.id === id).marks.map((m) => m.k);
    markPracticed(s, [{ id, n: 10, ok: 3 }], ST_DAY);
    const nachher = allLevels(stoffModel(s, PACKS, ST_DAY)).find((l) => l.id === id).marks.map((m) => m.k);
    assert.deepEqual([vorher, nachher], [["never"], []]);
  }
});

test("B1/C-N1, Quelltext: alle gemischten Runden laufen über playMixed, das je Antwort afterMixedAnswer ruft; geuebt nie direkt", () => {
  // geändert nach Sandras Entscheidung C-N1 (08.12.2026): der Merker kommt je beantworteter Aufgabe (hooks.onAnswer),
  // nicht mehr in den drei onFinish; das Verhalten prüft der Ablauf-Test „Merker in den Runden“ unten
  const src = stoffSrc();
  const calls = [...src.matchAll(/return playMixed\("(\w+)", /g)].map((m) => m[1]);
  assert.deepEqual(calls, ["grundlagen", "wiederholen", "stoff"]);
  assert.equal((src.match(/engine\.startMixed\(/g) || []).length, 1, "nur playMixed startet eine gemischte Runde");
  assert.match(src, /const onAnswer = \(a\) => afterMixedAnswer\(ctx\.state, ctx\.packs, kind, a, today\(\)\);\n\s*engine\.startMixed\(\{ kind, items, plan \}, playUi\(\), \{ state: ctx\.state, save: ctx\.save, onAnswer, onFinish: \(res\) => \{ onFinish\(res\); roundDone\(\); \} \}\);/);
  // geuebt wird in den Ansichten nie direkt gelesen oder geschrieben
  for (const f of ["practice.js", "home.js", "stats.js", "learn.js"]) {
    let t = "";
    try { t = readFileSync(new URL(`../../src/views/${f}`, import.meta.url), "utf8"); } catch { continue; }
    assert.ok(!/\.geuebt\b|\["geuebt"\]/.test(t.replace(/\/\/[^\n]*/g, "")), f);
  }
});

/* ---------- Welle 15 C, Korrektur nach der Prüfung: C1, C2, C5, C8 und ein Ablauf-Test der Auswahlkarte ---------- */
import { stoffStartLabel, stoffFocusAfterSuggest, init as practiceInit, render as practiceRender } from "../../src/views/practice.js";
import { RUNDE_WIEDERHOLEN as RW } from "../../src/repeat.js";

test("C5: Startknopf der Auswahlkarte mit der Zahl der Runde (RUNDE_WIEDERHOLEN), nicht ROUND_LENGTH", () => {
  assert.equal(stoffStartLabel(), `Runde starten · ${RW} Aufgaben`);
  assert.equal(stoffStartLabel(), "Runde starten · 10 Aufgaben");
  assert.ok(STOFF_INTRO.includes(`${RW} Aufgaben`));
  const src = stoffSrc();
  const card = src.slice(src.indexOf("export function stoffCardHtml"), src.indexOf("const stoffNow"));
  assert.ok(card.includes("${stoffStartLabel()}"));
  assert.ok(!/\$\{startLabel\(\)\}/.test(card), "nicht der Startknopf der normalen Runde");
  assert.match(src, /export const stoffStartLabel = \(\) => `Runde starten · \$\{RUNDE_WIEDERHOLEN\} Aufgaben`;/);
});

test("C1: Fokus nach „Vorschlag“ auf dem Vorschlag-Knopf, ohne ihn auf dem Startknopf", () => {
  assert.equal(stoffFocusAfterSuggest({ suggest: { label: "x", ids: ["a"] } }), "#stSuggest");
  assert.equal(stoffFocusAfterSuggest({ suggest: null }), "#stStart");
  assert.equal(stoffFocusAfterSuggest(null), "#stStart");
});

test("C2: gemerkte gesperrte Stufe zählt nicht in „n gewählt“, ist abwählbar, kommt nicht wieder dazu", () => {
  const s = fresh();
  s.levels["noten-2"] = { stars: 2, best: 8, played: 1 }; // noten-3 offen, noten-5 gesperrt
  setStoff(s, PACKS, ["noten-3", "noten-5"]);
  let m = stoffModel(s, PACKS, ST_DAY);
  let g = m.groups.find((x) => x.id === "noten");
  assert.equal(g.count, 1, "nur die offene");
  assert.equal(g.open, true);
  let h = stoffCardHtml(m);
  assert.ok(h.includes('data-st-count="noten">1 gewählt<'));
  // gesperrt und gemerkt: Häkchen gesetzt und bedienbar; gesperrt und nicht gemerkt: disabled
  assert.match(h, /data-st-id="noten-5" checked>/);
  assert.match(h, /data-st-id="noten-8" disabled>/);
  // nur gesperrte gemerkt: „0 gewählt“, aufgeklappt, Start gesperrt
  setStoff(s, PACKS, ["noten-5"]);
  m = stoffModel(s, PACKS, ST_DAY);
  g = m.groups.find((x) => x.id === "noten");
  assert.deepEqual([g.count, g.open, m.canStart], [0, true, false]);
  // abwählen geht, wieder anhaken nicht (gesperrt)
  assert.deepEqual(stoffToggle(s, PACKS, ["noten-5", "noten-3"], { id: "noten-5", on: false }), ["noten-3"]);
  assert.deepEqual(stoffToggle(s, PACKS, ["noten-3"], { id: "noten-5", on: true }), ["noten-3"]);
  assert.deepEqual(stoffToggle(s, PACKS, [], { id: "noten-3", on: true }), ["noten-3"], "offene wie bisher");
  assert.deepEqual(stoffToggle(s, PACKS, [], { id: "gibt-es-nicht", on: true }), []);
});

// Ersatz-DOM für die Ansicht Üben: jedes Element ein Stub; Zuhörer gemerkt; focus merkt das aktive Element
function withPracticeDom(fn) {
  const had = "document" in globalThis, old = globalThis.document;
  const els = new Map();
  const doc = { activeElement: null };
  const el = (q) => ({ q, on: {}, hidden: false, disabled: false, checked: false, indeterminate: false, textContent: "", innerHTML: "",
    dataset: {}, addEventListener(t, f) { this.on[t] = f; }, querySelector: (sub) => get(`${q} ${sub}`), querySelectorAll: () => [],
    focus() { doc.activeElement = this; }, append() {}, classList: { add() {}, remove() {}, toggle() {} } });
  const get = (q) => { if (!els.has(q)) els.set(q, el(q)); return els.get(q); };
  doc.querySelector = (q) => get(q);
  doc.createElement = () => el("new");
  doc.createTextNode = (t) => ({ t });
  globalThis.document = doc;
  try { return fn(els, doc, get); } finally { if (had) globalThis.document = old; else delete globalThis.document; }
}

test("Ablauf der Auswahlkarte (Ersatz-DOM): öffnen, Häkchen speichert, Vorschlag mit Fokus, Start, leerer Plan → Karte", () => {
  withPracticeDom((els, doc, get) => {
    const shown = [];
    let saves = 0;
    const state = fresh();
    setKlasse(state, { jahrgang: 7, zweig: null, dran: dranFor(7) });
    practiceInit({ state, packs: PACKS, save: () => { saves++; }, show: (v, arg) => shown.push([v, arg]), renderTop() {} });
    practiceRender({ mode: "stoff-wahl" });
    assert.equal(get("#pStoff").hidden, false);
    assert.equal(get("#pHead").hidden, true);
    assert.ok(get("#pStoff").innerHTML.includes("Vorschlag für Jahrgang 7"));
    assert.equal(get("#stStart").disabled, true, "nichts gewählt");
    // ein Häkchen an einer offenen Stufe: gespeichert, Start frei
    const open = stoffSuggest(state, PACKS)[0];
    get("#pStoff").on.change({ target: { type: "checkbox", dataset: { stId: open }, checked: true } });
    assert.deepEqual(stoffOf(state, PACKS), [open]);
    assert.equal(saves, 1);
    assert.equal(get("#stStart").disabled, false);
    // Vorschlag: ersetzt die Auswahl, baut neu auf, Fokus auf dem Vorschlag-Knopf (C1)
    doc.activeElement = null;
    get("#pStoff").on.click({ target: { closest: (sel) => (sel === "#stSuggest" ? get("#stSuggest") : null) } });
    assert.deepEqual(stoffOf(state, PACKS), stoffSuggest(state, PACKS));
    assert.equal(saves, 2);
    assert.equal(doc.activeElement, get("#stSuggest"));
    // Start: Runde aus der gemerkten Auswahl
    get("#pStoff").on.click({ target: { closest: (sel) => (sel === "#stStart" ? get("#stStart") : null) } });
    assert.deepEqual(shown.at(-1), ["practice", { mode: "stoff" }]);
    // gesperrter Start tut nichts
    get("#stStart").disabled = true; shown.length = 0;
    get("#pStoff").on.click({ target: { closest: (sel) => (sel === "#stStart" ? get("#stStart") : null) } });
    assert.deepEqual(shown, []);
    // Runde aus einem Paket ohne offene Stufe (leerer Plan): die Auswahlkarte, gemerkte Auswahl unverändert
    const before = stoffOf(state, PACKS);
    get("#pStoff").hidden = true;
    practiceRender({ mode: "stoff", ids: [] });
    assert.equal(get("#pStoff").hidden, false);
    assert.deepEqual(stoffOf(state, PACKS), before);
    // Häkchen „alle“ aus: Paket leer, gespeichert
    const pk = PACKS.find((p) => p.levels.some((l) => l.id === before[0])).id;
    get("#pStoff").on.change({ target: { type: "checkbox", dataset: { stAll: pk }, checked: false } });
    assert.ok(!stoffOf(state, PACKS).some((id) => PACKS.find((p) => p.id === pk).levels.some((l) => l.id === id)));
    assert.equal(saves, 3);
  });
});

test("C9: gesperrte Zeilen der Auswahlkarte ohne opacity, Name in --muted; --muted auf --surface mindestens 4,5 : 1 (hell und dunkel)", () => {
  const css = readFileSync(new URL("../../css/style.css", import.meta.url), "utf8");
  const head = css.indexOf("/* ===== Wiederholen nach Stoff");
  const body = css.slice(head, css.indexOf("/* =====", head + 10)).replace(/\/\*[\s\S]*?\*\//g, "");
  const rule = (sel) => (body.match(new RegExp(`(?:^|\\n)${sel.replace(/[.]/g, "\\.")} \\{([^}]*)\\}`)) || [])[1] || "";
  assert.ok(!/opacity/.test(rule(".st-locked")), rule(".st-locked"));
  assert.ok(!/\.st-locked[^{]*\{[^}]*opacity/.test(body));
  assert.match(rule(".st-locked .st-name"), /color: var\(--muted\)/);
  const tok = (block, name) => block.match(new RegExp(`--${name}: (#[0-9a-f]{6})`))[1];
  const lum = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const light = css.slice(css.indexOf(":root {"), css.indexOf("@media (prefers-color-scheme: dark)"));
  const dark = css.slice(css.indexOf(':root[data-theme="dark"]'));
  for (const [name, block] of [["hell", light], ["dunkel", dark]]) {
    const r = ratio(tok(block, "muted"), tok(block, "surface"));
    assert.ok(r >= 4.5, `${name}: ${r.toFixed(2)}`);
  }
});

/* ---------- Welle 15 C, Nachprüfung (C-N3, C-N1, B2; Sandra 08.12.2026): Merker in den Runden im Ablauf ---------- */
import { currentQuestion as curQ, handleKey as engineKey, stop as engineStop } from "../../src/engine.js";
import { basicsPlan as bPlan, reviewPlan as rPlan, basicsOffer } from "../../src/repeat.js";
import { addDays as addD, today as todayOf } from "../../src/store.js";

// Eine Aufgabe der laufenden Runde per Taste beantworten (nur Stufen mit Buchstaben ohne Vorzeichen, Ein-Schritt):
// richtig mit dem Buchstaben der Antwort, falsch mit einem anderen
function answerByKey(right) {
  const q = curQ();
  assert.ok(q && q.answer && q.answer.letter && !q.steps, "Aufgabe mit Buchstaben");
  const letter = right ? q.answer.letter : "CDEFGAH".split("").find((l) => l !== q.answer.letter);
  assert.equal(engineKey({ key: letter.toLowerCase(), preventDefault() {} }), true);
  return q.from.id;
}

test("C-N3: Merker in den Runden (Ersatz-DOM) – ab der ersten Antwort, auch bei Abbruch; Fehler in Grundlagen/Stoff → Kasten (B2)", () => {
  // noten-3 und noten-5: Stufen ohne Hilfen mit Buchstaben (ohne Vorzeichen)
  const ids = ["noten-3", "noten-5"];
  for (const id of ids) assert.ok(inBox(PACKS[0].levels.find((l) => l.id === id)), id);
  const heute = todayOf();
  const start = (state, arg) => {
    practiceInit({ state, packs: PACKS, save() {}, show() {}, renderTop() {} });
    practiceRender(arg);
    assert.ok(curQ(), `Runde läuft: ${JSON.stringify(arg)}`);
  };
  withPracticeDom(() => {
    try {
      // Stoff: erste Antwort richtig → Merker, kein Kasten; Abbruch („← Start“ ruft stop); die Marke ist weg
      for (const ok of [true, false]) {
        const s = { ...fresh(), unlockAll: true, input: "letters" };
        start(s, { mode: "stoff", ids });
        assert.equal("geuebt" in s, false, "vor der ersten Antwort nichts gemerkt");
        const id = answerByKey(ok);
        engineStop();
        assert.ok(practiced(s, id), `Stoff, ${ok ? "richtig" : "falsch"}: gemerkt`);
        assert.deepEqual(Object.keys(s.geuebt), [id]);
        assert.deepEqual(stoffMarks(s, id, new Set()).map((m) => m.k), []);
        // falsch: nie gespielt → Fach 1, morgen fällig (B2); richtig: kein Eintrag (erst das Rundenende entscheidet)
        assert.deepEqual(s.rep, ok ? {} : { [id]: { fach: 1, faellig: addD(heute, 1), zuletzt: heute } });
        assert.deepEqual(s.levels, {}, "s.levels unberührt");
      }
      // Grundlagen zu noten-5 (eine Voraussetzung, aus needsOf): eine falsche Antwort, dann Abbruch
      {
        const s = { ...fresh(), unlockAll: true, input: "letters" };
        const need = bPlan(PACKS, "noten-5").map((e) => e.id);
        assert.equal(need.length, 1);
        start(s, { mode: "grundlagen", levelId: "noten-5" });
        const id = answerByKey(false);
        engineStop();
        assert.equal(id, need[0]);
        assert.ok(practiced(s, id));
        assert.deepEqual(s.rep, { [id]: { fach: 1, faellig: addD(heute, 1), zuletzt: heute } });
        // morgen empfiehlt die Startkarte von noten-5 die Grundlagen wieder („wieder dran“)
        assert.deepEqual(basicsOffer(s, PACKS, "noten-5", addD(heute, 1)).reason, { kind: "faellig", id });
      }
      // Wiederholen: fällige Stufe, falsche Antwort → Merker; der Eintrag bleibt (kein neuer, kein Rückschritt vor dem Ende)
      {
        const rep = { "noten-3": { fach: 3, faellig: heute, zuletzt: addD(heute, -7) } };
        const s = { ...fresh(), unlockAll: true, input: "letters", rep: structuredClone(rep) };
        s.levels["noten-3"] = { stars: 2, best: 9, played: 1 };
        assert.deepEqual(rPlan(s, PACKS, heute).map((e) => e.id), ["noten-3"]);
        start(s, { mode: "wiederholen" });
        answerByKey(false);
        engineStop();
        assert.deepEqual(s.geuebt, { "noten-3": heute });
        assert.deepEqual(s.rep, rep);
      }
    } finally { engineStop(); }
  });
});

test("C2 im Ablauf (Ersatz-DOM, Gegenprobe der Nachprüfung): Abwählen einer gemerkten gesperrten Stufe sperrt ihr Häkchen nicht sofort (Fokus bleibt)", () => {
  withPracticeDom((els, doc, get) => {
    const s = fresh();
    s.levels["noten-2"] = { stars: 2, best: 8, played: 1 }; // noten-3 offen, noten-5 gesperrt
    setStoff(s, PACKS, ["noten-3", "noten-5"]);
    practiceInit({ state: s, packs: PACKS, save() {}, show() {}, renderTop() {} });
    practiceRender({ mode: "stoff-wahl" });
    assert.match(get("#pStoff").innerHTML, /data-st-id="noten-5" checked>/, "gemerkt gesperrt: bedienbar");
    const c = get('#pStoff [data-st-id="noten-5"]');
    assert.deepEqual([c.checked, c.disabled], [true, false]);
    c.focus();
    get("#pStoff").on.change({ target: { type: "checkbox", dataset: { stId: "noten-5" }, checked: false } });
    assert.deepEqual(stoffOf(s, PACKS), ["noten-3"]);
    assert.deepEqual([c.checked, c.disabled], [false, false], "applyStoff lässt disabled stehen");
    assert.equal(doc.activeElement, c);
    assert.equal(get('#pStoff [data-st-count="noten"]').textContent, stoffChosen(1));
    // erst der nächste Aufbau sperrt das Häkchen
    practiceRender({ mode: "stoff-wahl" });
    assert.match(get("#pStoff").innerHTML, /data-st-id="noten-5" disabled>/);
  });
});

/* ---------- Welle 15 D, AP 2 (C3, Sandra 09.12.2026): Ton-Tor gemischter Runden „Für diese Runde brauchst du Ton.“ ---------- */
import { HEAR_NEED_MIXED } from "../../src/views/practice.js";

test("C3: hearGate mit mixed sagt „Runde“, ohne mixed (Startkarte einer Stufe) weiter „Stufe“; „none“ unverändert", () => {
  assert.equal(HEAR_NEED_MIXED, "Für diese Runde brauchst du Ton.");
  assert.notEqual(HEAR_NEED_MIXED, HEAR_NEED);
  const other = { id: "x", input: "choices" };
  assert.deepEqual(hearGate([HEAR_LEVEL], { muted: true, available: true, mixed: true }), { kind: "muted", text: HEAR_NEED_MIXED, button: HEAR_ON_START });
  assert.deepEqual(hearGate([other, HEAR_LEVEL], { muted: true, available: true, mixed: true }), { kind: "muted", text: HEAR_NEED_MIXED, button: HEAR_ON_START });
  assert.deepEqual(hearGate([HEAR_LEVEL], { muted: true, available: true, mixed: false }), { kind: "muted", text: HEAR_NEED, button: HEAR_ON_START });
  for (const muted of [false, true]) assert.deepEqual(hearGate([HEAR_LEVEL], { muted, available: false, mixed: true }), { kind: "none", text: HEAR_NONE, button: null });
  assert.equal(hearGate([HEAR_LEVEL], { muted: false, available: true, mixed: true }), null);
  assert.equal(hearGate([other], { muted: true, available: true, mixed: true }), null);
  // Startkarte einer Hörstufe: weiter „Für diese Stufe …“
  assert.equal(hearStartCard({ hear: true }, { muted: true, available: true }).need, HEAR_NEED);
  // Quelltext: nur playMixed übergibt mixed: true; die Startkarte (hearStartCard) nicht
  const src = readFileSync(new URL("../../src/views/practice.js", import.meta.url), "utf8");
  assert.match(src, /function playMixed\([^)]*\) \{[\s\S]*?hearGate\(levels, \{ muted: ctx\.state\.muted, available: audio\.available\(\), mixed: true \}\);\s*if \(gate\) return showHearGate/);
  assert.equal((src.match(/mixed: true/g) || []).length, 1);
});

test("C3 im Ersatz-DOM: gemischte Runden mit Hör-Aufgabe bei Ton aus zeigen „Für diese Runde …“, die Startkarte der Hörstufe „Für diese Stufe …“", () => {
  const had = "window" in globalThis, old = globalThis.window;
  globalThis.window = { AudioContext: class { constructor() { this.state = "running"; } } };
  try {
    withPracticeDom((els, doc, get) => {
      const hoer = PACKS.find((p) => p.id === "hoeren").levels;
      const s = { ...fresh(), unlockAll: true, muted: true };
      practiceInit({ state: s, packs: PACKS, save() {}, show() {}, renderTop() {} });
      // Stoff-Runde nur aus Hörstufen, Grundlagen einer Hörstufe mit Grundlage
      const runden = [{ mode: "stoff", ids: [hoer[0].id, hoer[1].id] }];
      const mitGrundlage = hoer.find((l) => bPlan(PACKS, l.id).some((e) => hoer.some((h) => h.id === e.id)));
      if (mitGrundlage) runden.push({ mode: "grundlagen", levelId: mitGrundlage.id });
      for (const arg of runden) {
        get("#pResult").innerHTML = "";
        practiceRender(arg);
        assert.match(get("#pResult").innerHTML, new RegExp(`<p class="hr-bk-need" id="rHearNeed">${HEAR_NEED_MIXED}</p>`), JSON.stringify(arg));
        assert.ok(get("#pResult").innerHTML.includes(`>${HEAR_ON_START}</button>`));
        assert.ok(!get("#pResult").innerHTML.includes(HEAR_NEED), "nicht „Stufe“");
      }
      assert.ok(runden.length === 2, "Grundlagen einer Hörstufe gefunden");
      // Startkarte einer einzelnen Hörstufe: „Für diese Stufe …“
      s.current = hoer[0].id;
      // die Startkarte setzt Sätze vor/nach Knöpfe: before/after an allen Stubs
      const mk = doc.createElement;
      doc.createElement = () => Object.assign(mk(), { before() {}, after() {} });
      for (const q of ["#pStart", "#pNeeds", "#pBasicsWhy", "#pBasics"]) Object.assign(get(q), { before() {}, after() {} });
      practiceRender();
      assert.equal(get("#pHearNeed").textContent, HEAR_NEED);
      assert.equal(get("#pHearNeed").hidden, false);
    });
  } finally { if (had) globalThis.window = old; else delete globalThis.window; }
});

/* ---------- Welle 15 E, AP 3: Vorschlag der Lehrkraft auf der Auswahlkarte (PLAN Welle 15 E, 3.4, 4, 5; Z10) ---------- */
import { STOFF_LK_GLEICH, stoffLkAnders, stoffLkZu, STOFF_LK_HOLEN, STOFF_LK_MARK, stoffLkInfo } from "../../src/views/practice.js";
import * as karteAlt from "./stoff-karte-cd64699.js";
import { stoffLkOf as lkOf, stoffLkHolen as lkHolen, uebernimmKlasse as lkUebernimm } from "../../src/repeat.js";
import { reset as storeReset } from "../../src/store.js";
import { backupText as lkBackupText, readBackup as lkReadBackup, mergeImport as lkMerge } from "../../src/sicherung.js";
import { parseLink as lkParse, buildLink as lkBuild, klasseText as lkKlasseText, vorschlagText as lkVorschlagText } from "../../src/klasse.js";

const LK_DAY = "2026-12-14";
const LK_JETZT = new Date("2026-12-14T10:00:00Z");
const LK_BOX = boxIds(PACKS);
const lkRnd = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
// Einstellung so, wie sie aus einem echten Link kommt (buildLink → parseLink)
const lkLinkK = (jahrgang, zweig, stoff) => lkParse(lkBuild("https://example.org/notenlernapp/",
  { jahrgang, zweig, dran: dranFor(jahrgang, zweig), ...(stoff && stoff.length ? { stoff } : {}) }, PACKS), PACKS);
const gleicheMengeT = (a, b) => [...a].sort().join() === [...b].sort().join();
const ohneLkMarke = (m) => ({ ...m, groups: m.groups.map((g) => ({ ...g, levels: g.levels.map((l) => ({ ...l, marks: l.marks.filter((x) => x.k !== "lk") })) })) });
const offenT = (s, id) => isUnlocked(s, PACKS.find((p) => p.levels.some((l) => l.id === id)), id);

test("Welle 15 E: Texte K1–K5 der Karte wörtlich wie im Plan (Abschnitt 5)", () => {
  const plan = readFileSync(new URL("../../docs/PLAN.md", import.meta.url), "utf8");
  const abschnitt = plan.slice(plan.indexOf("Karte „Wiederholen nach Stoff“ und Dialog (Kinder):"), plan.indexOf("### 6. Arbeitspakete (je ein Lauf"));
  assert.equal(STOFF_LK_GLEICH, "Angehakt ist der Vorschlag deiner Lehrkraft.");
  assert.equal(stoffLkAnders(6), "Deine Lehrkraft schlägt 6 Stufen vor. Angehakt ist gerade eine andere Auswahl.");
  assert.equal(stoffLkAnders(1), "Deine Lehrkraft schlägt 1 Stufe vor. Angehakt ist gerade eine andere Auswahl.");
  assert.equal(stoffLkZu(3), "3 davon sind bei dir noch nicht offen. Sie kommen in die Runde, sobald sie offen sind.");
  assert.equal(stoffLkZu(1), "Eine davon ist bei dir noch nicht offen. Sie kommt in die Runde, sobald sie offen ist.");
  assert.equal(STOFF_LK_HOLEN, "Vorschlag deiner Lehrkraft zurückholen");
  assert.equal(STOFF_LK_MARK, "Vorschlag");
  for (const t of [`K1 „${STOFF_LK_GLEICH}“`, `K2 „${stoffLkAnders("n")}“`, `„${stoffLkZu("n")}“`, `„${stoffLkZu(1)}“`,
    `K4 Knopf „${STOFF_LK_HOLEN}“`, `K5 Marke an der Stufe: „${STOFF_LK_MARK}“`]) assert.ok(abschnitt.replace(/\n\s*/g, " ").includes(t), t);
  // Zeile #stLkInfo: K1 bzw. K2, dazu K3 nur bei zu > 0
  assert.equal(stoffLkInfo({ n: 6, gleich: true, zu: 0 }), STOFF_LK_GLEICH);
  assert.equal(stoffLkInfo({ n: 6, gleich: false, zu: 0 }), stoffLkAnders(6));
  assert.equal(stoffLkInfo({ n: 6, gleich: true, zu: 2 }), `${STOFF_LK_GLEICH} ${stoffLkZu(2)}`);
  assert.equal(stoffLkInfo({ n: 1, gleich: false, zu: 1 }), `${stoffLkAnders(1)} ${stoffLkZu(1)}`);
  // kein Wort der Wortliste, nicht „Aufgabe/Pflicht/Hausaufgabe“ (PLAN Abschnitt 2)
  for (const t of [STOFF_LK_GLEICH, stoffLkAnders(2), stoffLkZu(2), stoffLkZu(1), STOFF_LK_HOLEN, STOFF_LK_MARK]) {
    assert.ok(!/Nachhilfe|Therapie|Held|Champion|mühelos|revolutionieren|Begabung|Fehler|falsch|Pflicht|Hausaufgabe|Aufgabe/i.test(t), t);
  }
});

test("Welle 15 E: Vergleichsstand cd64699 ist die Karte von damals (Texte gleich, frischer Stand gleich)", () => {
  // Gegenprobe zum Vergleich selbst: der eingefrorene Stand ist nicht die heutige Datei
  const src = readFileSync(new URL("./stoff-karte-cd64699.js", import.meta.url), "utf8");
  assert.ok(!/stoffLk|st-lk/.test(src), "Vergleichsstand ohne Vorschlag der Lehrkraft");
  // C2 (Prüfung AP 3): die Datei ist eingefroren – ein stilles Ändern macht diesen Test rot
  assert.equal(createHash("sha256").update(readFileSync(new URL("./stoff-karte-cd64699.js", import.meta.url))).digest("hex"),
    "80dd06f1bab9cbd0fe5f9b96a835834d69875f9f86098b1d3ed76b8e6c05e6c1");
  assert.equal(karteAlt.STOFF_INTRO, STOFF_INTRO);
  assert.equal(karteAlt.stoffCardHtml(karteAlt.stoffModel(fresh(), PACKS, LK_DAY)), stoffCardHtml(stoffModel(fresh(), PACKS, LK_DAY)));
});

// Folgen-Test der Karte (Z10 und „ohne Vorschlag Zeichen für Zeichen wie vorher“): Startstände aus fresh() × {ohne,
// 5, 7, 7 MuG} × {nichts, Teil, unlockAll}, Aktionen wie im Folgen-Test von test/repeat.test.js (Häkchen, alle,
// Vorschlag für Jahrgang n, zurückholen, Link mit/ohne Vorschlag, entfernen, reset, Sicherung, mergeImport, Runde,
// unlockAll, Ton aus). Nach jedem Schritt für available true/false:
// - ohne Vorschlag (stoffLkOf leer): kein Feld lk, Modell und HTML genau wie cd64699;
// - mit Vorschlag: lk { ids, n, gleich, zu } unabhängig nachgerechnet, kein suggest, kein #stSuggest; #stLkInfo nennt K1
//   genau dann, wenn die Auswahl die Menge des Vorschlags ist, sonst K2 mit n; K3 genau mit zu = vorgeschlagen ∩
//   angehakt ∩ gesperrt; Marke „Vorschlag“ genau an offenen vorgeschlagenen Stufen, als letzte; sonst Modell wie cd64699;
//   die Zahl in klasseText (Dialog, Startseite, Statistik) = n der Karte (Prüfung AP 1, C3).
function karteFolgen(start, seed, schritte, zaehler) {
  const rnd = lkRnd(seed);
  const pick = (list) => list[Math.floor(rnd() * list.length)];
  const teilmenge = () => { const n = 1 + Math.floor(rnd() * 8); return [...new Set(Array.from({ length: n }, () => pick(LK_BOX)))]; };
  const zweit = (() => { const a = fresh(); recordRound(a, "noten-1", 9, LK_JETZT); a.klasse = null; a.stoff = ["noten-3", "hoeren-2"]; return a; })();
  let s = JSON.parse(JSON.stringify(start));
  for (let i = 0; i < schritte; i++) {
    const r = rnd();
    const art = r < 0.25 ? "haken" : r < 0.32 ? "alle" : r < 0.36 ? "jahrgangVorschlag" : r < 0.44 ? "holen" : r < 0.56 ? "linkMit"
      : r < 0.62 ? "linkOhne" : r < 0.66 ? "keine" : r < 0.7 ? "reset" : r < 0.74 ? "sicherung" : r < 0.78 ? "merge"
        : r < 0.84 ? "runde" : r < 0.9 ? "unlockAll" : r < 0.93 ? "ton" : r < 0.96 ? "demoHaken" : "linkGleich";
    const tag = `Seed ${seed}, Schritt ${i}, ${art}`;
    switch (art) {
      case "haken": setStoff(s, PACKS, stoffToggle(s, PACKS, stoffOf(s, PACKS), { id: pick(LK_BOX), on: rnd() < 0.6 })); break;
      case "alle": setStoff(s, PACKS, stoffToggle(s, PACKS, stoffOf(s, PACKS), { pack: pick(PACKS).id, on: rnd() < 0.6 })); break;
      case "jahrgangVorschlag": setStoff(s, PACKS, stoffSuggest(s, PACKS)); break;
      case "holen": lkHolen(s, PACKS); break;
      case "linkMit": lkUebernimm(s, PACKS, lkLinkK(pick([5, 5, 5, 6, 7, 8, 10]), rnd() < 0.3 ? "mug" : null, teilmenge())); break;
      case "linkGleich": lkUebernimm(s, PACKS, lkLinkK(pick([5, 6, 7]), null, s.klasse && s.klasse.stoff ? s.klasse.stoff : teilmenge())); break;
      case "linkOhne": lkUebernimm(s, PACKS, lkLinkK(pick([5, 6, 7]), null, null)); break;
      case "keine": lkUebernimm(s, PACKS, lkParse("#klasse=keine", PACKS)); break;
      case "reset": s = storeReset(s); break;
      case "sicherung": s = lkReadBackup(lkBackupText(s, LK_JETZT), LK_BOX, LK_JETZT).stand; break;
      case "merge": s = lkMerge(s, JSON.parse(JSON.stringify(zweit))); break;
      case "runde": {
        const offen = PACKS.flatMap((p) => p.levels.filter((l) => isUnlocked(s, p, l.id)));
        recordRound(s, pick(offen).id, 8 + Math.floor(rnd() * 3), LK_JETZT);
        break;
      }
      // Demo-Freischaltung an und wieder aus (home.js: „Alle Stufen öffnen (Demo)“ / „Demo-Freischaltung aufheben“;
      // Prüfung AP 3, B1: nur „an“ ließ die Lage „angehakt ∩ gesperrt ∩ nicht vorgeschlagen“ aus)
      case "unlockAll": s.unlockAll = !s.unlockAll; break;
      // der Weg aus B1 in einem Schritt: Demo-Freischaltung an, ein bis zwei Stufen anhaken, Freischaltung wieder aus
      case "demoHaken": {
        // angehakt werden vor allem Stufen, die ohne die Freischaltung gesperrt sind (sonst bleibt die Lage selten)
        const vorher = !!s.unlockAll;
        s.unlockAll = false;
        const zu = LK_BOX.filter((id) => !offenT(s, id));
        s.unlockAll = true;
        for (let j = 0; j < 1 + Math.floor(rnd() * 2); j++) setStoff(s, PACKS, stoffToggle(s, PACKS, stoffOf(s, PACKS), { id: pick(zu.length && rnd() < 0.8 ? zu : LK_BOX), on: true }));
        s.unlockAll = vorher && rnd() < 0.5;
        break;
      }
      case "ton": s.muted = !s.muted; break;
    }
    const lk = lkOf(s, PACKS);
    for (const available of [true, false]) {
      const m = stoffModel(s, PACKS, LK_DAY, { available });
      const alt = karteAlt.stoffModel(s, PACKS, LK_DAY, { available });
      const h = stoffCardHtml(m);
      if (!lk.length) {
        assert.ok(!("lk" in m), `${tag}: kein Feld lk`);
        assert.deepEqual(m, alt, `${tag}: Modell wie cd64699`);
        assert.equal(h, karteAlt.stoffCardHtml(alt), `${tag}: Karte Zeichen für Zeichen wie cd64699`);
        zaehler.ohne++;
        continue;
      }
      const mine = stoffOf(s, PACKS);
      const gleich = gleicheMengeT(mine, lk);
      const zu = lk.filter((id) => mine.includes(id) && !offenT(s, id)).length;
      assert.deepEqual(m.lk, { ids: lk, n: lk.length, gleich, zu }, `${tag}: lk`);
      assert.equal(m.suggest, null, `${tag}: kein „Vorschlag für Jahrgang n“ (F6)`);
      assert.ok(!h.includes("stSuggest"), tag);
      assert.equal((h.match(/id="stLk"/g) || []).length, 1, `${tag}: #stLk`);
      const info = h.match(/<p class="st-lk-info" id="stLkInfo" aria-live="polite">([^<]*)<\/p>/);
      assert.ok(info, `${tag}: #stLkInfo`);
      assert.equal(info[1].startsWith(STOFF_LK_GLEICH), gleich, `${tag}: K1 genau dann, wenn gleich`);
      assert.equal(info[1].startsWith(stoffLkAnders(lk.length)), !gleich, `${tag}: K2 genau dann, wenn anders`);
      assert.equal(info[1].includes("noch nicht offen"), zu > 0, `${tag}: K3 genau mit zu > 0`);
      if (zu > 0) assert.ok(info[1].endsWith(stoffLkZu(zu)), tag);
      // Marken: genau an offenen vorgeschlagenen Stufen, als letzte
      for (const l of m.groups.flatMap((g) => g.levels)) {
        const soll = lk.includes(l.id) && !l.locked;
        assert.equal(l.marks.some((x) => x.k === "lk"), soll, `${tag}: Marke an ${l.id}`);
        if (soll) assert.deepEqual(l.marks.at(-1), { k: "lk", text: STOFF_LK_MARK }, tag);
      }
      assert.equal((h.match(/<span class="st-mark st-lk-mark">Vorschlag<\/span>/g) || []).length, lk.filter((id) => offenT(s, id)).length, tag);
      // sonst wie cd64699 (ohne suggest)
      const { lk: _lk, ...rest } = ohneLkMarke(m);
      assert.deepEqual(rest, { ...alt, suggest: null }, `${tag}: übrige Karte wie cd64699`);
      // C3: dieselbe Zahl in klasseText (aus einem Link ist der Vorschlag nie veraltet)
      assert.ok(lkKlasseText(s.klasse).endsWith(lkVorschlagText(lk.length)), `${tag}: klasseText ${lkKlasseText(s.klasse)} / ${lk.length}`);
      zaehler[gleich ? "k1" : "k2"]++;
      // B1: angehakte gesperrte Stufen, die nicht vorgeschlagen sind, zählen nicht in K3
      if (mine.some((id) => !lk.includes(id) && !offenT(s, id))) zaehler.fremdGesperrt++;
      if (zu > 0) zaehler.k3++;
      if (!gleich && ["reset", "merge", "sicherung"].includes(art)) zaehler[`k2_${art}`] = (zaehler[`k2_${art}`] || 0) + 1;
    }
  }
}

test("Welle 15 E, Z10: Folgen-Test der Karte – ohne Vorschlag wie cd64699, mit Vorschlag K1/K2/K3, Marken, kein #stSuggest", () => {
  const zaehler = { ohne: 0, k1: 0, k2: 0, k3: 0, fremdGesperrt: 0 };
  let seed = 315;
  for (const k of [null, [5, null], [7, null], [7, "mug"]]) for (const fortschritt of ["nichts", "teil", "alle"]) {
    const s = fresh();
    if (k) setKlasse(s, lkLinkK(k[0], k[1], null));
    if (fortschritt === "teil") for (const p of PACKS) p.levels.slice(0, Math.ceil(p.levels.length / 3)).forEach((l) => recordRound(s, l.id, 8, LK_JETZT));
    if (fortschritt === "alle") s.unlockAll = true;
    karteFolgen(s, seed++, 400, zaehler);
  }
  // jede Lage kam vor, auch K2 nach reset und mergeImport, ohne dass ein Häkchen gesetzt wurde (Planprüfung B2)
  if (process.env.LK_ZAEHLER) console.log(zaehler);
  for (const k of ["ohne", "k1", "k2", "k3", "k2_reset", "k2_merge", "fremdGesperrt"]) assert.ok((zaehler[k] || 0) >= 10, `${k}: ${zaehler[k]}`);
});

test("Welle 15 E: Karte mit Vorschlag – feste Fälle (gleich, anders, gesperrt, Marke bleibt ohne Häkchen)", () => {
  const s = fresh();
  s.levels["intervall-1"] = { stars: 2, best: 8, played: 1 }; // intervall-2 offen, intervall-4 gesperrt
  lkUebernimm(s, PACKS, lkLinkK(5, null, ["intervall-2", "intervall-4"]));
  assert.deepEqual(stoffOf(s, PACKS), ["intervall-2", "intervall-4"]);
  let m = stoffModel(s, PACKS, LK_DAY);
  assert.deepEqual(m.lk, { ids: ["intervall-2", "intervall-4"], n: 2, gleich: true, zu: 1 });
  let h = stoffCardHtml(m);
  assert.ok(h.includes(`<p class="st-lk-info" id="stLkInfo" aria-live="polite">${STOFF_LK_GLEICH} ${stoffLkZu(1)}</p>
    <button class="btn ghost st-suggest" id="stLk">${STOFF_LK_HOLEN}</button>
    <div class="st-packs">`), h.slice(0, 600));
  // Einleitung vor der Zeile; Marke nur an der offenen Stufe
  assert.ok(h.indexOf("st-intro") < h.indexOf("stLkInfo"));
  assert.ok(/data-st-id="intervall-2" checked>[\s\S]*?st-lk-mark">Vorschlag<\/span>/.test(h));
  assert.deepEqual(m.groups.find((g) => g.id === "intervalle").levels.find((l) => l.id === "intervall-4").marks, []);
  // Häkchen weg: K2, Marke bleibt
  setStoff(s, PACKS, stoffToggle(s, PACKS, stoffOf(s, PACKS), { id: "intervall-2", on: false }));
  m = stoffModel(s, PACKS, LK_DAY);
  assert.deepEqual(m.lk, { ids: ["intervall-2", "intervall-4"], n: 2, gleich: false, zu: 1 });
  assert.equal(stoffLkInfo(m.lk), `${stoffLkAnders(2)} ${stoffLkZu(1)}`);
  assert.deepEqual(m.groups.find((g) => g.id === "intervalle").levels.find((l) => l.id === "intervall-2").marks.at(-1), { k: "lk", text: "Vorschlag" });
  // Obermenge ist nicht gleich; gesperrte abgewählt: zu 0
  setStoff(s, PACKS, ["intervall-2", "noten-3"]);
  m = stoffModel(s, PACKS, LK_DAY);
  assert.deepEqual([m.lk.gleich, m.lk.zu], [false, 0]);
  // Jahrgang 7 mit Vorschlag: kein „Vorschlag für Jahrgang 7“, obwohl stoffSuggest nicht leer ist (F6)
  const s7 = fresh();
  lkUebernimm(s7, PACKS, lkLinkK(7, null, ["noten-3"]));
  // B1 (Prüfung AP 3): Vorschlag noten-3, Demo-Freischaltung an, eigene Stufen dazu, Freischaltung wieder aus – die
  // angehakten gesperrten Stufen sind nicht vorgeschlagen und zählen nicht in K3
  {
    const b = fresh();
    lkUebernimm(b, PACKS, lkLinkK(5, null, ["noten-3"]));
    b.unlockAll = true;
    for (const id of ["dreiklang-4", "intervall-4"]) setStoff(b, PACKS, stoffToggle(b, PACKS, stoffOf(b, PACKS), { id, on: true }));
    b.unlockAll = false;
    assert.deepEqual(stoffOf(b, PACKS), ["noten-3", "intervall-4", "dreiklang-4"]);
    assert.ok(!offenT(b, "dreiklang-4") && !offenT(b, "intervall-4"));
    const mb = stoffModel(b, PACKS, LK_DAY);
    assert.equal(mb.lk.zu, offenT(b, "noten-3") ? 0 : 1);
    assert.equal(mb.lk.zu, 0, "noten-3 ist mit Jahrgang 5 offen");
    assert.equal(stoffLkInfo(mb.lk), stoffLkAnders(1));
    assert.ok(!stoffCardHtml(mb).includes("noch nicht offen"));
  }
  assert.ok(stoffSuggest(s7, PACKS).length > 0);
  assert.equal(stoffModel(s7, PACKS, LK_DAY).suggest, null);
  assert.ok(!stoffCardHtml(stoffModel(s7, PACKS, LK_DAY)).includes("stSuggest"));
  // ein bereinigt leerer Vorschlag (nur eine veraltete ID) ist kein Vorschlag: Karte wie cd64699
  const v = fresh(); setKlasse(v, { ...lkLinkK(7, null, null), stoff: ["noten-99"] });
  assert.deepEqual(lkOf(v, PACKS), []);
  assert.ok(!("lk" in stoffModel(v, PACKS, LK_DAY)));
  assert.equal(stoffCardHtml(stoffModel(v, PACKS, LK_DAY)), karteAlt.stoffCardHtml(karteAlt.stoffModel(v, PACKS, LK_DAY)));
});

test("Welle 15 E, C3: zwei Zählweisen – klasseText zählt roh, die Karte bereinigt; gleich für jeden Vorschlag aus einem Link", () => {
  // jede Teilmenge eines Pakets und Zufallsmengen über alle Pakete: roh = bereinigt (parseLink nimmt nur Stufen ohne Hilfen)
  const rnd = lkRnd(77);
  for (let i = 0; i < 300; i++) {
    const ids = LK_BOX.filter(() => rnd() < 0.2);
    if (!ids.length) continue;
    const s = fresh();
    lkUebernimm(s, PACKS, lkLinkK(6, null, ids));
    const m = stoffModel(s, PACKS, LK_DAY);
    assert.equal(m.lk.n, ids.length);
    assert.ok(lkKlasseText(s.klasse).endsWith(lkVorschlagText(m.lk.n)));
    assert.equal(stoffLkInfo({ ...m.lk, gleich: false }).startsWith(stoffLkAnders(ids.length)), true);
  }
  // nur ein Stand mit einer ID, die es nicht mehr gibt (von Hand gebaute Sicherung, künftige Umbenennung ohne
  // Umstellung), zählt verschieden: klasseText nennt die rohe Zahl (wie im Link), die Karte die Stufen, die der Knopf
  // zurückholt. Festgehalten, damit eine Änderung auffällt (PLAN „Umgesetzt AP 3“, C3).
  const v = fresh(); setKlasse(v, { ...lkLinkK(7, null, null), stoff: ["noten-3", "noten-99"] });
  assert.ok(lkKlasseText(v.klasse).endsWith(lkVorschlagText(2)));
  assert.equal(stoffModel(v, PACKS, LK_DAY).lk.n, 1);
});

test("Welle 15 E: Ablauf der Auswahlkarte mit Vorschlag (Ersatz-DOM) – K1, Häkchen → K2, #stLk holt zurück, Fokus bleibt", () => {
  withPracticeDom((els, doc, get) => {
    let saves = 0;
    const state = { ...fresh(), unlockAll: true };
    lkUebernimm(state, PACKS, lkLinkK(7, null, ["noten-3", "intervall-2", "dreiklang-4"]));
    practiceInit({ state, packs: PACKS, save: () => { saves++; }, show() {}, renderTop() {} });
    practiceRender({ mode: "stoff-wahl" });
    assert.ok(get("#pStoff").innerHTML.includes(`id="stLkInfo" aria-live="polite">${STOFF_LK_GLEICH}</p>`));
    assert.equal(get("#stLkInfo").textContent, STOFF_LK_GLEICH, "applyStoff führt die Zeile nach");
    assert.ok(!get("#pStoff").innerHTML.includes("stSuggest"));
    // Häkchen weg: gespeichert, Zeile K2, kein Neuaufbau
    const html = get("#pStoff").innerHTML;
    get("#pStoff").on.change({ target: { type: "checkbox", dataset: { stId: "intervall-2" }, checked: false } });
    assert.equal(saves, 1);
    assert.deepEqual(stoffOf(state, PACKS), ["noten-3", "dreiklang-4"]);
    assert.equal(get("#stLkInfo").textContent, stoffLkAnders(3));
    assert.equal(get("#pStoff").innerHTML, html, "nach einem Häkchen nicht neu aufgebaut");
    // „alle“ in Noten an: Obermenge, weiter K2
    get("#pStoff").on.change({ target: { type: "checkbox", dataset: { stAll: "noten" }, checked: true } });
    assert.equal(get("#stLkInfo").textContent, stoffLkAnders(3));
    // zurückholen: Auswahl = Vorschlag, gespeichert, neu aufgebaut mit K1, Fokus auf #stLk
    doc.activeElement = null;
    get("#pStoff").on.click({ target: { closest: (sel) => (sel === "#stLk" ? get("#stLk") : null) } });
    assert.deepEqual(stoffOf(state, PACKS), ["noten-3", "intervall-2", "dreiklang-4"]);
    assert.equal(saves, 3);
    assert.ok(get("#pStoff").innerHTML.includes(`id="stLkInfo" aria-live="polite">${STOFF_LK_GLEICH}</p>`));
    assert.equal(get("#stLkInfo").textContent, STOFF_LK_GLEICH);
    assert.equal(doc.activeElement, get("#stLk"));
    // ein Klick daneben tut nichts
    get("#pStoff").on.click({ target: { closest: () => null } });
    assert.equal(saves, 3);
  });
});

test("Welle 15 E, C3 (Prüfung AP 3): #stLk baut die Karte neu auf – eine abgewählte gesperrte vorgeschlagene Stufe ist danach angehakt und bedienbar", () => {
  withPracticeDom((els, doc, get) => {
    const state = fresh();
    lkUebernimm(state, PACKS, lkLinkK(5, null, ["noten-3", "dreiklang-16"]));
    assert.ok(!offenT(state, "dreiklang-16"));
    // abgewählt und die Karte neu geöffnet: das Häkchen der gesperrten Stufe ist gesperrt (disabled)
    setStoff(state, PACKS, ["noten-3"]);
    practiceInit({ state, packs: PACKS, save() {}, show() {}, renderTop() {} });
    practiceRender({ mode: "stoff-wahl" });
    assert.ok(get("#pStoff").innerHTML.includes('data-st-id="dreiklang-16" disabled>'));
    get("#pStoff").on.click({ target: { closest: (sel) => (sel === "#stLk" ? get("#stLk") : null) } });
    assert.deepEqual(stoffOf(state, PACKS), ["noten-3", "dreiklang-16"]);
    // neu aufgebaut: angehakt, nicht gesperrt (abwählbar wie jede gemerkte gesperrte Stufe, Korrektur C2 aus 15 C)
    const h = get("#pStoff").innerHTML;
    assert.ok(h.includes('data-st-id="dreiklang-16" checked>'), "angehakt und bedienbar");
    assert.ok(!h.includes('data-st-id="dreiklang-16" disabled'));
    assert.ok(h.includes(`${STOFF_LK_GLEICH} ${stoffLkZu(1)}`));
  });
});

test("Welle 15 E (Quelltext): #stLk über stoffLkHolen, speichern, neu aufbauen, Fokus; Zeile nach jedem Häkchen", () => {
  const src = stoffSrc();
  assert.match(src, /if \(e\.target\.closest\("#stLk"\)\) \{\s*stoffLkHolen\(ctx\.state, ctx\.packs\);\s*ctx\.save\(\);\s*showStoffCard\(\);\s*const f = \$\("#stLk"\);\s*if \(f\) f\.focus\(\);\s*return;\s*\}/);
  assert.match(src, /const info = model\.lk \? \$\("#stLkInfo"\) : null;\s*if \(info\) info\.textContent = stoffLkInfo\(model\.lk\);/);
  // gelesen nur über repeat (kein direkter Zugriff auf klasse.stoff in der Ansicht)
  assert.ok(!/klasse\s*\??\.\s*stoff/.test(src));
});
