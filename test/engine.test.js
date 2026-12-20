import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  starsHtml, effectiveInput, makeRound, findLevel, nextLevel, countAnswer, feedbackText,
  resultMessage, dotsHtml, markAnswer, clearMark, MARK_LABEL, lettersHtml, namesHtml, usesNames, nameKey, typedText, NAME_MAX,
  choicesHtml, choicesClass, choiceCols, keyAction, blitzPoints, notesToPlay,
  playMode, revealedSvg, svgResultClass, playSchedule, rhythmEnd, answerDelay, PLAY_GAP, BEAT_MS, RHYTHM_TAIL, DELAY_OK, AUTO_OK_MAX, waitsAfter, NEXT_STEP, DEMO_WAIT_SHORT, stepsResult,
  choiceSet, setClass, stepsFeedback, digitAction, helpsHtml, helpKeysHtml, hasHelps, HELP_FROM, helpFrom, helpsTitle, DELAY_STEP_OK,
  startRound, stop, handleKey, ROUND_LENGTH, isWaiting, DEMO_LABEL, DEMO_WAIT, DEMO_READY, DEMO_NEXT, waitsForNext, silenceTones,
  makeMixed, startMixed, originText, perLevelOf, currentQuestion, RESULT_HEAD, ALL_RIGHT, keepTogether, SWITCH_GUARD, revealNext,
} from "../src/engine.js";
import { mock } from "node:test";
import { setMuted } from "../src/audio.js";
import intervalle, * as intervalleMod from "../src/packs/intervalle.js";
import { toneEnd } from "../src/audio.js";
import { PACKS } from "../src/packs/index.js";
import noten from "../src/packs/noten.js";
import { fresh } from "../src/store.js";
import { N, same, gName, LETTERS, midi } from "../src/music.js";
import { status as adaptStatus } from "../src/adapt.js";
import dreiklang from "../src/packs/dreiklang.js";
import notenwerte, { ITEMS_8 } from "../src/packs/notenwerte.js";

const key = (k, mods = {}) => ({ key: k, metaKey: false, ctrlKey: false, altKey: false, ...mods });

test("starsHtml", () => {
  assert.equal(starsHtml(2), `<span class="stars">★★<span class="off">★</span></span>`);
  assert.equal(starsHtml(0), `<span class="stars"><span class="off">★★★</span></span>`);
});

test("effectiveInput: Klaviatur ersetzt nur Buchstaben", () => {
  assert.equal(effectiveInput("letters", "letters"), "letters");
  assert.equal(effectiveInput("letters", "keys"), "keys");
  assert.equal(effectiveInput("choices", "keys"), "choices");
  assert.equal(effectiveInput("keys", "letters"), "keys");
  assert.equal(effectiveInput(undefined, "keys"), "keys");
  // namesOnly: die Schreibweise zählt, die Klaviatur ersetzt das Namensraster nicht
  assert.equal(effectiveInput("letters", "keys", true), "letters");
  assert.equal(effectiveInput("letters", "letters", true), "letters");
  assert.equal(effectiveInput("letters", "keys", false), "keys");
  assert.equal(effectiveInput("choices", "keys", true), "choices");
});

test("effectiveInput: beide Aufrufe im Ablauf geben namesOnly der Stufe weiter", () => {
  const src = readFileSync(new URL("../src/engine.js", import.meta.url), "utf8");
  const calls = src.match(/effectiveInput\([^)]*\)/g).filter((c) => !c.startsWith("effectiveInput(levelInput"));
  assert.equal(calls.length, 2, calls.join());
  calls.forEach((c) => assert.match(c, /namesOnly/, c));
});

test("makeRound: zehn Aufgaben, nie zweimal dieselbe hintereinander", () => {
  for (let k = 0; k < 20; k++) {
    const r = makeRound(noten.levels[1]);
    assert.equal(r.length, 10);
    for (let i = 1; i < r.length; i++) assert.ok(!(same(r[i].note, r[i - 1].note) && r[i].clef === r[i - 1].clef));
  }
});

test("findLevel und nextLevel", () => {
  const f = findLevel(PACKS, "noten-3");
  assert.equal(f.pack.id, "noten"); assert.equal(f.level.no, 3); assert.equal(f.index, 2);
  assert.equal(findLevel(PACKS, "gibtsnicht").level.id, "noten-1");
  assert.equal(findLevel(PACKS, 3).level.id, "noten-1");
  assert.equal(nextLevel(noten, noten.levels[0]).id, "noten-2");
  assert.equal(nextLevel(noten, noten.levels[14]), null);
  assert.equal(noten.levels.length, 15);
});

test("countAnswer zählt und vermerkt schwache Noten", () => {
  const s = fresh();
  countAnswer(s, { statKey: "Fis (fis', Violin)" }, false);
  countAnswer(s, { statKey: "Fis (fis', Violin)" }, true);
  countAnswer(s, {}, true);
  assert.equal(s.answered, 3); assert.equal(s.correct, 2);
  const e = s.notes["Fis (fis', Violin)"];
  assert.equal(e.ok, 1); assert.equal(e.bad, 1);
  assert.equal(Object.keys(s.notes).length, 1);
});

test("countAnswer reicht die Zeit durch; ohne Zeit (Blitz) bleibt sie leer", () => {
  const s = fresh();
  countAnswer(s, { statKey: "G (g', Violin)" }, true, 2.5);
  countAnswer(s, { statKey: "G (g', Violin)" }, true);
  assert.equal(s.notes["G (g', Violin)"].sec, 2.5);
  assert.equal(s.notes["G (g', Violin)"].timed, 1);
});

test("makeRound gibt ctx an question weiter; Pakete ohne zweiten Parameter laufen weiter", () => {
  const seen = [];
  let k = 0;
  const lens = [];
  const level = { question(prev, ctx) { seen.push(ctx); lens.push(ctx.round.length); return { id: k++ }; } };
  const ctx = { notes: {} };
  assert.equal(makeRound(level, 3, ctx).length, 3);
  assert.ok(seen.every((c) => c.notes === ctx.notes && Array.isArray(c.round)));
  assert.deepEqual(lens, [0, 1, 2]);
  assert.equal(makeRound({ question: () => ({}) }, 2).length, 2);
  for (const p of PACKS) for (const l of p.levels) assert.equal(makeRound(l, 3, { notes: {} }).length, 3, l.id);
});

test("Feedback- und Ergebnistexte", () => {
  const q = { display: "Fis (fis')" };
  assert.equal(feedbackText(q, true), "Richtig! Fis (fis')");
  assert.equal(feedbackText(q, false), "Das war ein Fis (fis').");
  // reveal ersetzt nur den Satz bei falscher Antwort
  const k = { display: "A-Dur", reveal: "Richtig wäre: A-Dur." };
  assert.equal(feedbackText(k, false), "Richtig wäre: A-Dur.");
  assert.equal(feedbackText(k, true), "Richtig! A-Dur");
  assert.equal(feedbackText({ display: "A-Dur", reveal: "" }, false), "Das war ein A-Dur.");
  assert.equal(resultMessage(3), "Stark, fast alles richtig.");
  // Tippfehler aus dem Prototyp („die dritte Sterne“) hier korrigiert
  assert.equal(resultMessage(2), "Gut. Noch eine Runde und der dritte Stern ist drin.");
  assert.ok(resultMessage(1).startsWith("Solide Basis"));
  assert.ok(resultMessage(0).startsWith("Noch wacklig"));
});

// Korrektur nach der Prüfung Welle 11 (J-B2, L-B1, J-B7/W-B6): bei 10 von 10 „alles richtig“, kurzer Satz ohne
// Sterne-Versprechen bzw. ohne Verweis auf „Lernen“
test("Ergebnissatz: 10 von 10 „Stark, alles richtig.“, kurze Fassung nur der erste Teil", () => {
  assert.equal(ALL_RIGHT, "Stark, alles richtig.");
  assert.equal(resultMessage(3, { correct: 10 }), "Stark, alles richtig.");
  assert.equal(resultMessage(3, { correct: 10, short: true }), "Stark, alles richtig.");
  assert.equal(resultMessage(3, { correct: 9 }), "Stark, fast alles richtig.");
  assert.equal(resultMessage(3, { correct: 6, total: 6 }), "Stark, alles richtig.");
  assert.deepEqual(RESULT_HEAD, ["Noch wacklig.", "Solide Basis.", "Gut.", "Stark."]);
  assert.deepEqual([0, 1, 2, 3].map((k) => resultMessage(k, { correct: [3, 5, 8, 9][k], short: true })), RESULT_HEAD);
  // die kurze Fassung verspricht keinen Stern und schickt nicht nach „Lernen“
  for (let c = 0; c <= 10; c++) {
    const k = c >= 9 ? 3 : c >= 7 ? 2 : c >= 5 ? 1 : 0;
    assert.ok(!/Stern|Lernen/.test(resultMessage(k, { correct: c, short: true })), String(c));
  }
  // beide Ergebniskarten übergeben die Zahl der Richtigen
  const src = readFileSync(new URL("../src/views/practice.js", import.meta.url), "utf8");
  assert.ok(!/resultMessage\(stars\)/.test(src), "resultMessage ohne Zahl");
  assert.match(src, /resultMessage\(stars, \{ correct: res\.correct, total: res\.total, short: true \}\)/);
});

test("dotsHtml", () => {
  const h = dotsHtml([true, false], 2, 4);
  const dot = (c, i, label) => `<span class="dot ${c}" role="img" aria-label="Aufgabe ${i}: ${label}"></span>`;
  assert.equal(h, dot("ok", 1, "richtig") + dot("bad", 2, "daneben") + dot("cur", 3, "jetzt") + dot("", 4, "noch offen"));
  // Teilerfolg: eigene Klasse und eigener Text (nicht nur Farbe, Welle 10, B14)
  assert.equal(dotsHtml([true, "part", false], 3, 3), dot("ok", 1, "richtig") + dot("part", 2, "teilweise richtig") + dot("bad", 3, "daneben"));
});

test("markAnswer/clearMark: Klasse und Stand im aria-label, danach wieder wie vorher", () => {
  const btn = () => {
    const attrs = {}, cls = new Set();
    return { tagName: "BUTTON", textContent: " Fis ", dataset: {}, attrs,
      classList: { add: (c) => cls.add(c), remove: (...c) => c.forEach((x) => cls.delete(x)), contains: (c) => cls.has(c) },
      getAttribute: (k) => (k in attrs ? attrs[k] : null), setAttribute: (k, v) => { attrs[k] = v; }, removeAttribute: (k) => { delete attrs[k]; } };
  };
  const b = btn();
  markAnswer(b, "ok");
  assert.ok(b.classList.contains("ok"));
  assert.equal(b.attrs["aria-label"], "Fis, richtig");
  clearMark(b);
  assert.ok(!b.classList.contains("ok") && !("aria-label" in b.attrs));
  // vorhandenes aria-label bleibt Grundlage und kommt zurück
  const c = btn(); c.attrs["aria-label"] = "Ton Fis";
  markAnswer(c, "bad"); assert.equal(c.attrs["aria-label"], "Ton Fis, daneben");
  clearMark(c); assert.equal(c.attrs["aria-label"], "Ton Fis");
  // Tasten der Klaviatur (kein <button>): nur die Klasse
  const k = { ...btn(), tagName: "rect" }; markAnswer(k, "bad"); assert.ok(!("aria-label" in k.attrs));
  assert.deepEqual(MARK_LABEL, { ok: "richtig", bad: "daneben" });
});

test("Antwortknöpfe", () => {
  assert.equal((lettersHtml().match(/data-letter/g) || []).length, 7);
  assert.ok(lettersHtml().includes(`data-letter="H"`));
  assert.equal(choicesHtml(["a<b", "2"]), `<button class="btn" data-choice="0">a&lt;b</button><button class="btn" data-choice="1">2</button>`);
});

test("Raster für Auswahlknöpfe", () => {
  assert.equal(choicesClass(["Sechzehntelpause", "Achtelpause"]), "choices");
  assert.equal(choicesClass(["übermäßige Quarte", "reine Quarte", "verminderte Quinte"]), "choices");
  assert.equal(choicesClass(["4", "2", "1", "½", "¼"]), "choices short");
  assert.equal(choicesClass(["I", "II", "III", "IV", "V", "VI", "VII"]), "choices short");
  assert.equal(choicesClass(["Dur", "Moll"]), "choices short");
  assert.equal(choicesClass(["G-Dur", "D-Dur"]), "choices");
  assert.equal(choicesClass([]), "choices");
  assert.equal(choicesClass(undefined), "choices");
  assert.equal(choiceCols(["4", "2", "1", "½", "¼"]), 5);
  assert.equal(choiceCols(["I", "II", "III", "IV", "V", "VI", "VII"]), 4);
  assert.equal(choiceCols(["Dur", "Moll"]), 2);
});

test("keyAction", () => {
  assert.deepEqual(keyAction(key("c")), { letter: "C" });
  assert.deepEqual(keyAction(key("H")), { letter: "H" });
  // Vorzeichen-Tasten gibt es nicht mehr (Namen werden bei Stufen mit Vorzeichen getippt)
  for (const k of ["+", "#", "-", "b", "B", "0"]) assert.equal(keyAction(key(k)), null, k);
  assert.equal(keyAction(key("x")), null);
  assert.equal(keyAction(key("c", { ctrlKey: true })), null);
  assert.equal(keyAction(key("c", { metaKey: true })), null);
  assert.equal(keyAction(key("c", { altKey: true })), null);
});

test("blitzPoints: Bonus ab fünf in Folge", () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(blitzPoints), [1, 1, 1, 1, 2, 2]);
});

test("notesToPlay", () => {
  const n = N("C", 4);
  assert.deepEqual(notesToPlay({ play: [n, n] }), [n, n]);
  assert.deepEqual(notesToPlay({ note: n }), [n]);
  assert.deepEqual(notesToPlay({}), []);
  // Einträge mit Dauer: nur die Töne, ohne Pausen
  assert.deepEqual(notesToPlay({ play: [{ note: n, beats: 1 }, { rest: true, beats: 1 }, { note: n, beats: 2 }] }), [n, n]);
  assert.deepEqual(notesToPlay({ play: [{ rest: true, beats: 4 }] }), []);
});

test("playSchedule: einfache Noten mit PLAY_GAP wie bisher", () => {
  const c = N("C", 4), e = N("E", 4);
  assert.deepEqual(playSchedule({ play: [c, e] }), [{ note: c, at: 0, dur: null }, { note: e, at: PLAY_GAP, dur: null }]);
  assert.deepEqual(playSchedule({ note: c }), [{ note: c, at: 0, dur: null }]);
  assert.deepEqual(playSchedule({}), []);
  assert.deepEqual(playSchedule({ play: [] }), []);
  assert.equal(rhythmEnd({ play: [c, e] }), 0);
});

test("playSchedule: Rhythmus mit Dauern und Pausen", () => {
  const h = N("H", 4);
  assert.equal(BEAT_MS, 600);
  // punktierte Viertel, Achtel, Viertelpause, Viertel
  const q = { play: [{ note: h, beats: 1.5 }, { note: h, beats: 0.5 }, { rest: true, beats: 1 }, { note: h, beats: 1 }] };
  assert.deepEqual(playSchedule(q), [
    { note: h, at: 0, dur: 900 }, { note: h, at: 900, dur: 300 }, { note: null, at: 1200, dur: 600 }, { note: h, at: 1800, dur: 600 },
  ]);
  assert.equal(rhythmEnd(q), 4 * BEAT_MS);
  // Pause am Ende zählt mit
  assert.equal(rhythmEnd({ play: [{ note: h, beats: 2 }, { rest: true, beats: 2 }] }), 2400);
  assert.equal(playMode(q), "sequence");
});

test("answerDelay: wartet das Ende des Rhythmus ab", () => {
  const h = N("H", 4), bar = { play: [{ note: h, beats: 2 }, { note: h, beats: 2 }] };
  // nur noch für richtige Antworten (nach „daneben“ wartet die Runde, siehe waitsAfter)
  assert.equal(answerDelay({}), DELAY_OK);
  assert.equal(answerDelay({ play: [h, h, h] }), DELAY_OK);
  assert.equal(answerDelay(bar), 2400 + RHYTHM_TAIL);
  assert.equal(answerDelay({ play: [{ note: h, beats: 0.5 }] }), DELAY_OK);
  // ohne Ton keine Wartezeit für den Rhythmus
  assert.equal(answerDelay(bar, true), DELAY_OK);
  // DELAY_BAD und DELAY_STEP_BAD gibt es nicht mehr
  const src = readFileSync(new URL("../src/engine.js", import.meta.url), "utf8");
  assert.ok(!/DELAY_BAD|DELAY_STEP_BAD/.test(src));
});

test("toneEnd: Ton etwas kürzer als notiert", () => {
  assert.ok(Math.abs(toneEnd(0.6) - 0.55) < 1e-9);
  assert.equal(toneEnd(0.1), 0.08);
});

test("playMode: gleichzeitig nur mit playTogether und mehreren Tönen", () => {
  const n = N("C", 4);
  assert.equal(playMode({ play: [n, n, n], playTogether: true }), "together");
  assert.equal(playMode({ play: [n, n, n] }), "sequence");
  assert.equal(playMode({ play: [n], playTogether: true }), "sequence");
  assert.equal(playMode({ note: n, playTogether: true }), "sequence");
  assert.equal(playMode({}), "sequence");
});

test("svgResultClass: ganze Zeile ok/bad, mit keepRow keine Klasse", () => {
  assert.equal(svgResultClass({}, true), "ok");
  assert.equal(svgResultClass({}, false), "bad");
  assert.equal(svgResultClass({ keepRow: false }, false), "bad");
  assert.equal(svgResultClass({ keepRow: true }, true), "");
  assert.equal(svgResultClass({ keepRow: true }, false), "");
  // Teilerfolg: Zeile nicht rot
  assert.equal(svgResultClass({}, false, true), "");
});

test("keepRow: nur Tonleitern Stufe 4 bis 7 und Intervalle 8 und 9 (Bauen), alle anderen Stufen färben die ganze Zeile", () => {
  // geändert (Welle 16): alt tonleitern-4 … -7 = neu tonleitern-1 … -4
  const keep = ["tonleitern-1", "tonleitern-2", "tonleitern-3", "tonleitern-4", "intervall-8", "intervall-9"];
  for (const pack of PACKS) for (const level of pack.levels) {
    let prev = null;
    for (let i = 0; i < 30; i++) {
      prev = level.question(prev, { notes: {} });
      assert.equal(!!prev.keepRow, keep.includes(level.id), level.id);
    }
  }
});

test("keepRow: im Ablauf bekommt das <svg> keine Klasse ok/bad", () => {
  const src = readFileSync(new URL("../src/engine.js", import.meta.url), "utf8");
  // Der DOM-Teil setzt die Klasse nur über svgResultClass
  assert.match(src, /rc = svgResultClass\(q, ok, part\)/);
  assert.ok(!/svg\.classList\.add\(ok \?/.test(src));
});

test("revealedSvg: nach der Antwort revealSvg, sonst svg", () => {
  assert.equal(revealedSvg({ svg: "<svg>a</svg>" }), "<svg>a</svg>");
  assert.equal(revealedSvg({ svg: "<svg>a</svg>", revealSvg: "<svg>b</svg>" }), "<svg>b</svg>");
  assert.equal(revealedSvg({ svg: "<svg>a</svg>", revealSvg: "" }), "<svg>a</svg>");
});

test("namesHtml: 21 Namen in drei Reihen, Spalten nach Stammton", () => {
  const h = namesHtml();
  const btns = [...h.matchAll(/<button class="btn" data-letter="([A-H])" data-acc="(-?\d)">([^<]+)<\/button>/g)];
  assert.equal(btns.length, 21);
  assert.equal((h.match(/<button/g) || []).length, 21);
  assert.deepEqual(btns.map((m) => m[3]), [
    "C", "D", "E", "F", "G", "A", "H",
    "Cis", "Dis", "Eis", "Fis", "Gis", "Ais", "His",
    "Ces", "Des", "Es", "Fes", "Ges", "As", "B",
  ]);
  btns.forEach((m, i) => {
    assert.equal(m[1], LETTERS[i % 7], "Spalte " + i);
    assert.equal(+m[2], [0, 1, -1][Math.floor(i / 7)], "Reihe " + i);
    assert.equal(m[3], gName(N(m[1], 4, +m[2])));
  });
});

test("usesNames: Namensraster nur bei Buchstaben-Stufen mit Vorzeichen", () => {
  assert.equal(usesNames({ input: "letters", acc: true }), true);
  assert.equal(usesNames({ acc: true }), true);
  assert.equal(usesNames({ input: "letters", acc: false }), false);
  assert.equal(usesNames({ input: "choices", acc: true }), false);
  assert.equal(usesNames(null), false);
  assert.deepEqual(noten.levels.filter(usesNames).map((l) => l.id), ["noten-11", "noten-12", "noten-13", "noten-14", "noten-15"]);
  assert.deepEqual(dreiklang.levels.filter(usesNames).map((l) => l.id), ["dreiklang-8", "dreiklang-11", "dreiklang-12"]);
});

test("Stufen mit Namensraster: jede Antwort hat einen Knopf, Feedback mit deutschem Namen", () => {
  const h = namesHtml();
  for (const pack of PACKS) for (const level of pack.levels.filter(usesNames)) {
    for (let k = 0; k < 60; k++) {
      const q = level.question(null), a = q.answer;
      assert.ok(h.includes(`data-letter="${a.letter}" data-acc="${a.acc}"`), `${level.id}: ${a.letter} ${a.acc}`);
      assert.ok(q.display.includes(gName(N(a.letter, 4, a.acc))), q.display);
      assert.ok(level.check(q, { letter: a.letter, acc: a.acc }));
    }
  }
});

test("nameKey: Name tippen, Enter bestätigt", () => {
  let st = { buf: "" };
  for (const c of ["F", "i", "s"]) st = nameKey(st.buf, key(c));
  assert.deepEqual(st, { buf: "fis" });
  assert.deepEqual(nameKey("fis", key("Enter")), { buf: "", answer: { letter: "F", acc: 1 } });
  assert.deepEqual(nameKey("b", key("Enter")), { buf: "", answer: { letter: "H", acc: -1 } });
  assert.deepEqual(nameKey("es", key("Enter")), { buf: "", answer: { letter: "E", acc: -1 } });
  assert.deepEqual(nameKey("h", key("Enter")), { buf: "", answer: { letter: "H", acc: 0 } });
  // ungültig: Hinweis, Puffer bleibt, keine Antwort
  assert.deepEqual(nameKey("hes", key("Enter")), { buf: "hes", invalid: true });
  assert.deepEqual(nameKey("eses", key("Enter")), { buf: "eses", invalid: true });
  // Backspace, Escape
  assert.deepEqual(nameKey("fis", key("Backspace")), { buf: "fi" });
  assert.deepEqual(nameKey("fis", key("Escape")), { buf: "" });
  // leerer Puffer: Enter, Backspace, Escape bleiben unbenutzt
  for (const k of ["Enter", "Backspace", "Escape"]) assert.equal(nameKey("", key(k)), null, k);
  // höchstens NAME_MAX Zeichen
  assert.deepEqual(nameKey("eses", key("s")), { buf: "eses" });
  assert.equal(NAME_MAX, 4);
  // andere Tasten und Kombinationen
  for (const k of ["1", "+", "#", " ", "ArrowLeft", "Shift", "ä"]) assert.equal(nameKey("f", key(k)), null, k);
  assert.equal(nameKey("f", key("i", { ctrlKey: true })), null);
  assert.equal(nameKey("f", key("i", { metaKey: true })), null);
  assert.equal(nameKey(undefined, key("c")).buf, "c");
});

test("typedText: Anzeige und neutraler Hinweis", () => {
  assert.equal(typedText(""), "");
  assert.equal(typedText("fis"), "Eingabe: fis");
  const t = typedText("hes", true);
  assert.equal(t, "„hes“ ist kein Notenname. Beispiele: fis, es, b");
  assert.ok(!/falsch|fehler/i.test(t));
});

/* ---------- Zweischrittige Aufgaben und Hilfen (seit „Intervalle neu“) ---------- */

test("choiceSet, setClass: Knopfsatz je Schritt, feste Spalten mit cols", () => {
  const q = { choices: ["a", "b"], answer: "a" };
  assert.equal(choiceSet(q), q);
  const st = { steps: [{ choices: ["x"], cols: 4, answer: "x" }, { choices: ["y", "z"], cols: 2, answer: "y" }] };
  assert.equal(choiceSet(st, 0), st.steps[0]);
  assert.equal(choiceSet(st, 1), st.steps[1]);
  assert.equal(setClass({ choices: ["Prime", "Sekunde"], cols: 4 }), "choices cols");
  assert.equal(setClass({ choices: ["Prime", "Sekunde"] }), "choices");
  assert.equal(setClass({ choices: ["½", "¼"] }), "choices short");
});

test("stepsFeedback: richtig, nur Zahl daneben (partial), sonst reveal", () => {
  const q = { display: "D", reveal: "R.", partial: "P." };
  assert.equal(stepsFeedback(q, [true, true]), "Richtig! D");
  assert.equal(stepsFeedback(q, [false, true]), "P.");
  assert.equal(stepsFeedback(q, [true, false]), "R.");
  assert.equal(stepsFeedback(q, [false, false]), "R.");
  assert.equal(stepsFeedback({ display: "D", reveal: "R." }, [false, true]), "R.");
  // ein einziger Schritt (steps.length === 1): richtig oder reveal, nie partial
  assert.equal(stepsFeedback(q, [true]), "Richtig! D");
  assert.equal(stepsFeedback(q, [false]), "R.");
});

test("stepsResult: Klasse je Fall (ok, part, bad)", () => {
  const q = { display: "D", reveal: "R.", partial: "P." };
  assert.equal(stepsResult(q, [true, true]), "ok");
  assert.equal(stepsResult(q, [false, true]), "part");
  assert.equal(stepsResult(q, [true, false]), "bad");
  assert.equal(stepsResult(q, [false, false]), "bad");
  assert.equal(stepsResult({ display: "D", reveal: "R." }, [false, true]), "bad", "ohne q.partial kein Teilerfolg");
  assert.equal(stepsResult(q, [true]), "ok");
  assert.equal(stepsResult(q, [false]), "bad");
});

test("waitsAfter: Hilfen, daneben, richtig mit kurzem oder langem Text", () => {
  const helps = { helps: ["klaviatur"] }, plain = {};
  const short = "x".repeat(AUTO_OK_MAX), long = "x".repeat(AUTO_OK_MAX + 1);
  assert.equal(AUTO_OK_MAX, 45);
  // Stufe mit Hilfen: immer warten
  assert.equal(waitsAfter(helps, true, "kurz"), true);
  assert.equal(waitsAfter(helps, false, "kurz"), true);
  // daneben: immer warten
  assert.equal(waitsAfter(plain, false, ""), true);
  assert.equal(waitsAfter(plain, false, short), true);
  // richtig ohne Hilfen: Grenze AUTO_OK_MAX
  assert.equal(waitsAfter(plain, true, short), false);
  assert.equal(waitsAfter(plain, true, long), true);
  assert.equal(waitsAfter(plain, true, undefined), false);
  // waitsForNext bleibt der Sonderfall „Stufe mit Hilfen“
  assert.equal(waitsForNext(helps), true); assert.equal(waitsForNext(plain), false);
  // Noten lesen: alle richtigen Rückmeldungen sind kurz, die Stufen ohne Hilfen laufen weiter wie bisher; die
  // Stufen mit Hilfen (seit Welle 12: 1, 2, 4, 6, 7, 9, 11, 13) warten auf „Nächste Aufgabe“
  for (const level of noten.levels) {
    let prev = null;
    for (let i = 0; i < 60; i++) {
      prev = level.question(prev, { notes: {}, round: [] });
      assert.equal(waitsAfter(level, true, feedbackText(prev, true)), hasHelps(level), `${level.id}: ${feedbackText(prev, true)}`);
    }
  }
});

test("Abschlussprüfung Welle 10: Weiterlaufen nach „richtig“ je Stufe, nicht je Text", async () => {
  const { PACKS } = await import("../src/packs/index.js");
  const { okWaits, okTextsMax, OK_SAMPLE } = await import("../src/engine.js");
  // Korrektur iPhone (Entscheidung Sandra 10.12.2026, „Nur bei Achtel warten“): Notenwerte 5, 7, 10 laufen weiter wie
  // vorher; nur Aufgaben mit q.waitOk warten (eigener Test unten), sie zählen in okTextsMax nicht
  const want = { "notenwerte-3": false, "notenwerte-10": false, "notenwerte-5": false, "notenwerte-7": false, "schritte-3": false, "tonleitern-8": true, /* geändert (Welle 16): alt tonleitern-3, -11 */ "dreiklang-8": true, "dreiklang-6": false, "dreiklang-10": true, "intervall-2": false,
    // Welle 13, Schritt 3: alle Stufen ohne Hilfen von „Dreiklänge“ (12, 14, 16 fest über autoNext: false)
    "dreiklang-2": false, "dreiklang-4": false, "dreiklang-12": true, "dreiklang-14": true, "dreiklang-16": true };
  // Welle 16: jede ID aus want muss es geben (sonst prüfte die Liste nach einer Umbenennung still nichts mehr)
  const geprueft = new Set();
  for (const p of PACKS) for (const level of p.levels) {
    if (hasHelps(level)) continue;
    const w = okWaits(level);
    // gleiche Entscheidung mit größerer Stichprobe
    // (Stufen mit level.autoNext sind festgelegt: Notenwerte 3 und 10 laufen weiter, längster Text 48 Zeichen; seit
    // Welle 13 warten Dreiklänge 10, 12, 14, 16 fest mit autoNext: false – für sie gilt die Grenze der Länge nicht)
    if (typeof level.autoNext === "boolean") { assert.equal(w, !level.autoNext, level.id); if (level.autoNext) assert.ok(okTextsMax(level) <= 48, level.id); }
    else assert.equal(okTextsMax(level, OK_SAMPLE * 4) > AUTO_OK_MAX, w, level.id);
    // innerhalb der Stufe einheitlich: jede richtige Antwort wartet oder keine, egal wie lang der Text ist
    let prev = null;
    for (let i = 0; i < 40; i++) {
      prev = level.question(prev, { notes: {}, round: [] });
      assert.equal(waitsAfter(level, true, feedbackText(prev, true)), w, level.id);
    }
    if (level.id in want) assert.equal(w, want[level.id], level.id);
    if (level.id in want) geprueft.add(level.id);
    if (level.id.startsWith("noten-")) assert.equal(w, false, `${level.id}: Noten lesen läuft weiter`);
  }
  assert.deepEqual([...geprueft].sort(), Object.keys(want).sort());
  // level.autoNext setzt es fest
  assert.equal(waitsAfter({ autoNext: true, question: () => ({ display: "x".repeat(99) }) }, true, "x".repeat(99)), false);
  assert.equal(waitsAfter({ autoNext: false, question: () => ({ display: "x" }) }, true, "x"), true);
});

test("digitAction: Ziffern nur bei digits, innerhalb der Knöpfe, ohne Strg/Alt/Cmd", () => {
  const set = { choices: ["Prime", "Sekunde", "Terz", "Quarte", "Quinte", "Sexte", "Septime", "Oktave"], digits: true };
  const k = (key, extra = {}) => ({ key, ...extra });
  assert.equal(digitAction(k("1"), set), 0);
  assert.equal(digitAction(k("8"), set), 7);
  assert.equal(digitAction(k("9"), set), null);
  assert.equal(digitAction(k("0"), set), null);
  assert.equal(digitAction(k("a"), set), null);
  assert.equal(digitAction(k("3", { ctrlKey: true }), set), null);
  assert.equal(digitAction(k("3"), { choices: set.choices }), null);
  assert.equal(digitAction(k("3"), null), null);
});

test("helpsHtml: nur mit level.helps, Klaviatur ab c' bzw. C", () => {
  assert.equal(hasHelps({}), false);
  assert.equal(helpsHtml({}, { clef: "treble" }), "");
  assert.deepEqual(HELP_FROM, { treble: 60, bass: 36 });
  const level = { helps: ["klaviatur"], helpText: "T" };
  const h = helpsHtml(level, { clef: "bass", helpMarks: [N("E", 2), N("C", 3)] });
  assert.ok(h.startsWith('<p class="small help-text">T</p><div class="help-grid"><div class="help-keys">'));
  // zwei markierte Töne: nur der nötige Ausschnitt (fit) – D bis C, je eine weiße Taste Rand, 8 weiße Tasten
  assert.ok(h.includes('data-midi="38" data-id="w1"') && h.includes('data-midi="48" data-id="w7"') && h.includes('data-id="w8"'));
  assert.ok(!h.includes('data-id="w0"') && !h.includes('data-id="w9"'));
  assert.deepEqual([...h.matchAll(/class="[wb]key mark" data-midi="(\d+)"/g)].map((m) => +m[1]), [40, 48]);
  assert.ok(!h.includes("<table"));
  assert.ok(helpsHtml({ helps: ["tabelle"], helpTable: "<table></table>" }, {}).includes("<table></table>"));
  // ohne level.demo kein Knopf „Vorführen“; mit demo gesperrt (verriete die Antwort)
  assert.ok(!h.includes("data-demo"));
  const d = helpsHtml({ ...level, demo: () => null }, { clef: "treble" });
  assert.ok(d.startsWith(`<div class="help-head"><p class="small help-text">T</p><span class="demo-go"><button class="btn" data-demo-btn disabled title="${DEMO_WAIT}">${DEMO_LABEL}</button><span class="small muted demo-wait" data-demo-wait>${DEMO_WAIT_SHORT}</span></span></div>`));
  // der sichtbare Zusatz nur bei level.demo
  assert.equal(DEMO_WAIT_SHORT, "nach deiner Antwort");
  assert.ok(!h.includes(DEMO_WAIT_SHORT));
  assert.ok(d.indexOf("data-demo-btn") < d.indexOf("help-grid"), "Knopf über Klaviatur und Tabelle");
});

test("helpsHtml: q.helpFrom (optional) verschiebt die Klaviatur, ohne das Feld wie bisher", () => {
  const level = { helps: ["klaviatur"] };
  assert.equal(helpFrom({ clef: "bass" }), 36);
  assert.equal(helpFrom({ clef: "treble" }), 60);
  assert.equal(helpFrom({}), 60);
  assert.equal(helpFrom({ clef: "treble", helpFrom: 48 }), 48);
  const h = helpsHtml(level, { clef: "treble", helpFrom: 48, helpMarks: [N("H", 3, -1)] });
  // ein markierter Ton: beide Oktaven ohne Ausschnitt
  assert.ok(h.includes('data-midi="48" data-id="w0"') && h.includes('data-midi="72" data-id="w14"'));
  assert.deepEqual([...h.matchAll(/class="[wb]key mark" data-midi="(\d+)"/g)].map((m) => +m[1]), [58]);
  assert.equal(helpsHtml(level, { clef: "treble", helpMarks: [] }), helpsHtml(level, { clef: "treble", helpFrom: 60, helpMarks: [] }));
});

test("helpsTitle: nennt nur, was die Stufe zeigt; alle Stufen mit Klaviatur und Tabelle wie bisher", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const fixed = html.match(/<summary>([^<]+)<\/summary>/)[1];
  assert.equal(fixed, "Hilfen: Klaviatur und Tabelle");
  const other = [];
  for (const pack of PACKS) for (const level of pack.levels) {
    if (!hasHelps(level)) continue;
    if (helpsTitle(level) !== fixed) other.push([level.id, helpsTitle(level)]);
  }
  assert.deepEqual(other, [
    ["noten-1", "Hilfen: Merkspruch für die Linien"], ["noten-2", "Hilfen: Merkspruch für die Zwischenräume"],
    ["noten-4", "Hilfen: Notennamen der Reihe nach"], ["noten-6", "Hilfen: Merkspruch für die Linien"],
    ["noten-7", "Hilfen: Merkspruch für die Zwischenräume"], ["noten-9", "Hilfen: Notennamen der Reihe nach"],
    ["noten-11", "Hilfen: Vorzeichen"], ["noten-13", "Hilfen: Vorzeichen"],
    ["notenwerte-1", "Hilfen: Merkmale"], ["notenwerte-2", "Hilfen: Pausen"], ["notenwerte-4", "Hilfen: Notenwert-Pyramide"],
    ["notenwerte-6", "Hilfen: Notenwert-Pyramide"], ["notenwerte-8", "Hilfen: Zählleiste und Pyramide"], ["tonleitern-9", "Hilfen: Klaviatur"], // geändert (Welle 16): alt tonleitern-12
    // Welle 13 (PLAN Abschnitt 3)
    ["dreiklang-1", "Hilfen: Klaviatur und Terzen"], ["dreiklang-3", "Hilfen: Klaviatur und Terzen"], ["dreiklang-5", "Hilfen: Stellungen"],
    ["dreiklang-7", "Hilfen: Terzenreihe"], ["dreiklang-9", "Hilfen: Stufen in Dur"], ["dreiklang-11", "Hilfen: Klaviatur und Terzen"],
    ["dreiklang-13", "Hilfen: Klaviatur und Akkordsymbol"], ["dreiklang-15", "Hilfen: Terzenreihe und Stellungen"],
    // geändert (Welle Kadenz, AP 6): das neue Paket steht jetzt in PACKS, vor „Hören“; Überschriften wie PLAN Welle
    // Kadenz, Abschnitt 4 (die Liste zählt jede Stufe mit Hilfen aller PACKS auf)
    ["kadenz-1", "Hilfen: Klaviatur und Akkordsymbol"], ["kadenz-3", "Hilfen: Klaviatur und Terz"],
    ["kadenz-5", "Hilfen: Haupt- und Nebenstufen"], ["kadenz-7", "Hilfen: Kadenz"],
    // Welle 14 (PLAN Abschnitt 3)
    ["hoeren-1", "Hilfen: Hörbeispiele"], ["hoeren-3", "Hilfen: Grundschlag und Zählen"], ["hoeren-5", "Hilfen: Hörbeispiele"],
    ["hoeren-7", "Hilfen: Hörbeispiele"], ["hoeren-9", "Hilfen: Hörbeispiele"],
    // geändert (Welle Hören 2, AP 5a): das Paket „Hören 2“ steht jetzt in PACKS, nach „Hören“; Überschriften wie PLAN
    // Welle „Hören 2“, Abschnitt 4 (HILFE_TITEL in klang-hilfen.js; die Liste zählt jede Stufe mit Hilfen aller PACKS auf)
    ["klang-1", "Hilfen: Hörbeispiele"], ["klang-3", "Hilfen: Hörbeispiele"],
    ["klang-5", "Hilfen: Leitton und Septime"], ["klang-7", "Hilfen: Hörbeispiele"],
  ]);
  assert.equal(helpsTitle({ helps: ["tabelle"], helpTable: "<table></table>" }), "Hilfen: Tabelle");
  assert.equal(helpsTitle({ helps: ["klaviatur", "tabelle"] }), "Hilfen: Klaviatur", "Tabelle ohne helpTable wird nicht gezeigt");
  assert.equal(helpsTitle({ helps: ["klaviatur"], helpsTitle: "Hilfen: Tasten" }), "Hilfen: Tasten");
  assert.equal(helpsTitle({}), "Hilfen");
});

test("startRound setzt die Überschrift der Hilfen (ui.helpsTitle, optional); ohne Hilfen bleibt sie stehen", () => {
  setMuted(true);
  const tl = PACKS.find((p) => p.id === "tonleitern");
  const ui = () => ({ staff: fakeEl(), feedback: fakeEl(), count: fakeEl(), dots: fakeEl(), answers: fakeEl(), typed: fakeEl(), piano: fakeEl(), helps: fakeEl(), helpsTitle: fakeEl(), helpsBody: fakeEl(), next: fakeEl() });
  const hooks = { state: fresh(), save() {}, onFinish() {} };
  const a = ui(); a.helpsTitle.textContent = "Hilfen: Klaviatur und Tabelle";
  // geändert (Welle 16): Plätze um drei nach vorn (alt levels[11], [9], [12])
  startRound(tl.levels[8], a, hooks);
  assert.equal(a.helpsTitle.textContent, "Hilfen: Klaviatur");
  startRound(tl.levels[6], a, hooks);
  assert.equal(a.helpsTitle.textContent, "Hilfen: Klaviatur und Tabelle");
  startRound(tl.levels[9], a, hooks);
  assert.equal(a.helps.hidden, true);
  assert.equal(a.helpsTitle.textContent, "Hilfen: Klaviatur und Tabelle", "Stufe ohne Hilfen: Bereich verborgen, Text unberührt");
  // ohne ui.helpsTitle läuft die Runde wie bisher
  const b = ui(); delete b.helpsTitle;
  startRound(tl.levels[8], b, hooks);
  assert.equal(b.helps.hidden, false);
  stop();
});

// Kleines Ersatz-DOM für den Ablauf: Knöpfe entstehen aus innerHTML (data-choice), Klassen werden gemerkt
function fakeEl() {
  const el = {
    innerHTML: "", textContent: "", className: "", hidden: false, open: true, style: { setProperty() {}, removeProperty() {} },
    classList: { set: new Set(), add(...c) { c.forEach((x) => this.set.add(x)); }, remove(...c) { c.forEach((x) => this.set.delete(x)); }, toggle(c, on) { if (on) this.set.add(c); else this.set.delete(c); }, contains(c) { return this.set.has(c); } },
    _btns: null, _html: null,
    querySelector() { return null; },
    querySelectorAll(sel) {
      if (!/data-choice|\.btn|rect/.test(sel)) return [];
      if (el._html !== el.innerHTML) {
        el._html = el.innerHTML;
        el._btns = [...el.innerHTML.matchAll(/data-choice="(\d+)"/g)].map((m) => {
          const cls = new Set();
          return { dataset: { choice: m[1] }, classList: { add: (c) => cls.add(c), remove: (c) => cls.delete(c), has: (c) => cls.has(c) }, closest() { return this; } };
        });
      }
      return sel.includes("rect") ? [] : el._btns;
    },
  };
  return el;
}

function runLevel(level, items) {
  const ui = { staff: fakeEl(), feedback: fakeEl(), count: fakeEl(), dots: fakeEl(), answers: fakeEl(), typed: fakeEl(), piano: fakeEl(), helps: fakeEl(), helpsBody: fakeEl(), next: fakeEl() };
  const state = fresh(); let finished = null;
  const lv = { ...level, question: (() => { let i = 0; return () => items[i++ % items.length]; })() };
  startRound(lv, ui, { state, save() {}, onFinish(res) { finished = res; } });
  const click = (text) => {
    const btn = ui.answers.querySelectorAll(".btn[data-choice]").find((b) => choiceSetFor(ui, b) === text);
    assert.ok(btn, `Knopf ${text}`);
    ui.answers.onclick({ target: btn });
    return btn;
  };
  const choiceSetFor = (u, b) => u.answers.innerHTML.match(new RegExp(`data-choice="${b.dataset.choice}">([^<]+)<`))[1];
  // „Nächste Aufgabe“ tippen (Stufen mit Hilfen warten darauf)
  // danach die Sperre nach dem Weitergehen abwarten (SWITCH_GUARD, J-B2)
  const next = () => { ui.next.onclick(); mock.timers.tick(SWITCH_GUARD); };
  return { ui, state, click, next, done: () => finished, buttons: () => ui.answers.querySelectorAll(".btn[data-choice]").map((b) => choiceSetFor(ui, b)) };
}

test("Ablauf zweischrittig: richtig/richtig, Zahl daneben/dann Qualität, einmal gezählt", () => {
  setMuted(true);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const level = intervalle.levels[4]; // intervall-5, Hilfen
    const q = level.items.find((it) => it.num === 3 && it.quality === "klein" && it.low.letter === "E" && it.low.acc === 0 && it.low.octave === 4);
    const { twoStepQuestion } = intervalleMod;
    const item = twoStepQuestion(q, intervalleMod.TYPES_ALL);
    const r = runLevel(level, [item]);
    // Hilfen: sichtbar, zugeklappt, Inhalt mit Klaviatur
    assert.equal(r.ui.helps.hidden, false); assert.equal(r.ui.helps.open, false);
    assert.ok(r.ui.helpsBody.innerHTML.includes("keys-static"));
    assert.equal(r.ui.feedback.textContent, "Grobbestimmung: Welches Intervall?");
    assert.deepEqual(r.buttons(), ["Prime", "Sekunde", "Terz", "Quarte", "Quinte", "Sexte", "Septime", "Oktave"]);
    assert.ok(r.ui.answers.classList.contains("cols"));
    // 1. Aufgabe: richtig, richtig
    r.click("Terz");
    assert.equal(r.ui.feedback.textContent, keepTogether("Richtig: e'–g': 3 Stufen → Terz."));
    assert.equal(r.state.answered, 0, "nach Schritt 1 noch nicht gezählt");
    r.click("Quarte"); // gesperrt während der Pause: zählt nicht
    mock.timers.tick(DELAY_STEP_OK);
    assert.deepEqual(r.buttons(), ["kleine Terz", "große Terz"]);
    assert.equal(r.ui.feedback.textContent, "e'–g': 3 Stufen → Terz. Welche Terz? Zähle die Halbtöne.");
    r.click("kleine Terz");
    assert.equal(r.state.answered, 1); assert.equal(r.state.correct, 1);
    assert.equal(r.ui.feedback.textContent, keepTogether("Richtig! e'–g': 3 Stufen → Terz · 3 Halbtöne → kleine Terz"));
    mock.timers.tick(DELAY_OK);
    // Stufe mit Hilfen: kein Weitergehen nach der Pause, die Runde wartet auf „Nächste Aufgabe“
    assert.equal(r.ui.count.textContent, "1 / 10"); assert.equal(isWaiting(), true); assert.equal(r.ui.next.hidden, false);
    r.next();
    assert.equal(r.ui.next.hidden, true);
    // Hilfen bleiben, wie sie waren (hier: zu), Inhalt neu
    assert.equal(r.ui.helps.open, false);
    // 2. Aufgabe: Zahl daneben, dann trotzdem die Qualitäten der richtigen Zahl; zählt als daneben
    r.ui.helps.open = true;
    r.click("Quarte");
    assert.equal(r.ui.feedback.textContent, keepTogether("Nicht ganz: e'–g': 3 Stufen → Terz."));
    // Schritt 1 daneben: kein Zeitgeber, „Weiter zu Schritt 2“
    mock.timers.tick(100000);
    assert.equal(r.buttons().length, 8, "noch die Knöpfe von Schritt 1");
    assert.equal(isWaiting(), true); assert.equal(r.ui.next.hidden, false); assert.equal(r.ui.next.textContent, NEXT_STEP);
    r.next();
    assert.equal(r.ui.next.hidden, true); assert.equal(isWaiting(), false);
    assert.deepEqual(r.buttons(), ["kleine Terz", "große Terz"]);
    r.click("kleine Terz");
    assert.equal(r.state.answered, 2); assert.equal(r.state.correct, 1);
    assert.equal(r.ui.feedback.textContent, keepTogether(item.partial));
    // Teilerfolg: eigene Klasse, Zeile nicht rot, eigener Fortschrittspunkt; zählt als daneben
    assert.equal(r.ui.feedback.className, "feedback part");
    assert.deepEqual(r.state.notes["kleine Terz"].hist, "10");
    assert.equal(r.ui.next.textContent, DEMO_NEXT, "danach wieder „Nächste Aufgabe“");
    r.next();
    assert.ok(r.ui.dots.innerHTML.startsWith('<span class="dot ok" role="img" aria-label="Aufgabe 1: richtig"></span><span class="dot part" role="img" aria-label="Aufgabe 2: teilweise richtig"></span><span class="dot cur"'));
    assert.equal(r.ui.helps.open, true, "Hilfen bleiben offen, wenn du sie geöffnet hast");
    // 3. Aufgabe: Zahl richtig per Ziffer, Qualität daneben
    const e = { key: "3", preventDefault() {} };
    assert.equal(handleKey(e), true);
    mock.timers.tick(DELAY_STEP_OK);
    assert.equal(handleKey({ key: "1", preventDefault() {} }), false, "Ziffern nur im ersten Schritt");
    r.click("große Terz");
    assert.equal(r.state.answered, 3); assert.equal(r.state.correct, 1);
    assert.equal(r.ui.feedback.textContent, keepTogether(item.reveal));
    assert.equal(r.ui.feedback.className, "feedback bad");
    r.next();
    // Rest der Runde richtig
    for (let i = 3; i < ROUND_LENGTH; i++) {
      r.click("Terz"); mock.timers.tick(DELAY_STEP_OK); r.click("kleine Terz"); mock.timers.tick(DELAY_OK); r.next();
    }
    const res = r.done();
    assert.ok(res);
    assert.equal(res.correct, 8); assert.equal(res.total, 10);
    assert.deepEqual(res.results.slice(0, 3), [true, false, false], "Teilerfolg zählt als daneben");
    assert.equal(r.state.answered, 10);
    const { day, ...lv5 } = r.state.levels["intervall-5"];
    assert.deepEqual(lv5, { stars: 2, best: 8, played: 1, last: 8 }); assert.match(day, /^\d{4}-\d\d-\d\d$/);
    // Rundenprotokoll (Welle 11, Schritt 6): je Aufgabe Stufe, Ergebnis und Ergebnis je Schritt
    assert.equal(res.log.length, 10);
    assert.deepEqual(res.log.slice(0, 3), [
      { id: "intervall-5", ok: true, oks: [true, true] },
      { id: "intervall-5", ok: false, oks: [false, true] },
      { id: "intervall-5", ok: false, oks: [true, false] },
    ]);
    assert.equal(res.perLevel, undefined, "perLevel nur in der gemischten Runde");
  } finally { stop(); mock.timers.reset(); }
});

test("Ablauf: Stufe ohne Hilfen versteckt den Bereich, Stufe 1 einschrittig mit Ziffern", () => {
  setMuted(true);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const l2 = intervalle.levels[1];
    const r = runLevel(l2, [l2.question(null)]);
    assert.equal(r.ui.helps.hidden, true);
    stop();
    const l1 = intervalle.levels[0];
    const q = l1.question(null);
    const r1 = runLevel(l1, [q]);
    assert.equal(r1.ui.helps.hidden, false);
    const idx = ["Prime", "Sekunde", "Terz", "Quarte", "Quinte", "Sexte", "Septime", "Oktave"].indexOf(q.answer);
    assert.equal(handleKey({ key: String(idx + 1), preventDefault() {} }), true);
    assert.equal(r1.state.answered, 1); assert.equal(r1.state.correct, 1);
  } finally { stop(); mock.timers.reset(); }
});

// Ersatz-Element mit beliebigen Unterelementen (querySelector legt sie bei Bedarf an), für die Vorführung
function anyEl() {
  const kids = new Map();
  return {
    innerHTML: "", textContent: "", hidden: false, disabled: false, isConnected: true, dataset: {},
    classList: { add() {}, remove() {}, toggle() {} },
    querySelector(sel) { if (!kids.has(sel)) kids.set(sel, anyEl()); return kids.get(sel); },
    querySelectorAll() { return []; }, contains() { return true; },
  };
}
const target = (sel) => ({ closest: (s) => (s === sel ? {} : null) });

test("Ablauf: „Vorführen“ erst nach der Antwort, die Runde wartet, „Nächste Aufgabe“ geht weiter", () => {
  setMuted(true);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const level = intervalle.levels[2]; // intervall-3, Hilfen
    const it = level.items.find((x) => x.num === 3 && x.quality === "klein" && x.low.letter === "E" && x.low.acc === 0);
    const item = intervalleMod.twoStepQuestion(it, intervalleMod.TYPES_RKG);
    const ui = { staff: fakeEl(), feedback: fakeEl(), count: fakeEl(), dots: fakeEl(), answers: fakeEl(), typed: fakeEl(), piano: fakeEl(), helps: fakeEl(), helpsBody: anyEl(), next: fakeEl() };
    const state = fresh();
    startRound({ ...level, question: () => item }, ui, { state, save() {}, onFinish() {} });
    assert.ok(ui.helpsBody.innerHTML.includes("data-demo-btn disabled"), "vor der Antwort gesperrt");
    const btn = ui.helpsBody.querySelector("[data-demo-btn]"); btn.disabled = true;
    // vor der Antwort: Klick bewirkt nichts
    ui.helpsBody.onclick({ target: target("[data-demo-btn]") });
    assert.equal(isWaiting(), false);
    const click = (text) => {
      const b = ui.answers.querySelectorAll(".btn[data-choice]").find((x) => ui.answers.innerHTML.match(new RegExp(`data-choice="${x.dataset.choice}">([^<]+)<`))[1] === text);
      ui.answers.onclick({ target: b });
    };
    assert.equal(ui.helpsBody.querySelector("[data-demo-wait]").hidden, false, "vor der Antwort sichtbar: „nach deiner Antwort“");
    click("Terz");
    assert.equal(btn.disabled, true, "nach dem ersten Schritt noch gesperrt");
    mock.timers.tick(DELAY_STEP_OK);
    click("kleine Terz");
    assert.equal(btn.disabled, false, "nach der Antwort frei");
    assert.equal(btn.title, DEMO_READY);
    assert.equal(ui.helpsBody.querySelector("[data-demo-wait]").hidden, true, "„nach deiner Antwort“ ist weg");
    assert.equal(isWaiting(), true, "Stufe mit Hilfen wartet schon ohne Vorführen");
    // Zuklappen der Hilfen ohne Vorführung geht nicht weiter
    ui.helps.open = false; ui.helps.ontoggle();
    assert.equal(ui.count.textContent, "1 / 10");
    // Vorführen: die Runde wartet weiter
    ui.helpsBody.onclick({ target: target("[data-demo-btn]") });
    assert.equal(isWaiting(), true);
    const box = ui.helpsBody.querySelector(".help-demo");
    assert.equal(box.hidden, false);
    assert.ok(box.innerHTML.includes(DEMO_NEXT));
    assert.equal(ui.next.hidden, true, "„Nächste Aufgabe“ nur einmal: der Knopf unter den Antworten ist weg");
    const root = box.querySelector("[data-demo-root]");
    assert.ok(root.innerHTML.includes('<span class="small muted num demo-count">1 / 8</span>'));
    mock.timers.tick(DELAY_OK * 5);
    assert.equal(ui.count.textContent, "1 / 10");
    assert.equal(state.answered, 1);
    // Nächste Aufgabe, Knopf wieder gesperrt
    ui.helpsBody.onclick({ target: target("[data-demo-next]") });
    assert.equal(isWaiting(), false);
    assert.equal(ui.count.textContent, "2 / 10");
    assert.equal(ui.next.hidden, true);
    assert.ok(ui.helpsBody.innerHTML.includes("data-demo-btn disabled"));
    mock.timers.tick(SWITCH_GUARD);
    // Zuklappen der Hilfen während der Vorführung geht ebenfalls weiter
    click("Terz"); mock.timers.tick(DELAY_STEP_OK); click("kleine Terz");
    ui.helpsBody.onclick({ target: target("[data-demo-btn]") });
    assert.equal(isWaiting(), true);
    ui.helps.open = false; ui.helps.ontoggle();
    assert.equal(ui.count.textContent, "3 / 10");
  } finally { stop(); mock.timers.reset(); }
});

// W2 (Welle 11): „Nächste Aufgabe“ steht zu jedem Zeitpunkt höchstens einmal da, in allen Stufen aller Pakete.
// Beantwortet wird die erste Aufgabe daneben (wo möglich), Schritt für Schritt.
function nextOnceRun(level) {
  const qs = [];
  const lv = { ...level, question: (p, c) => { const q = level.question(p, c); qs.push(q); return q; } };
  const ui = { staff: fakeEl(), feedback: fakeEl(), count: fakeEl(), dots: fakeEl(), answers: fakeEl(), typed: fakeEl(), piano: fakeEl(), helps: fakeEl(), helpsBody: anyEl(), next: fakeEl() };
  ui.next.hidden = true;
  ui.feedback.append = () => {}; // Auflösung mit markierten Teilen (revealParts)
  startRound(lv, ui, { state: fresh(), save() {}, onFinish() {} });
  const q = qs[0];
  const steps = q.steps ? q.steps.length : 1;
  for (let s = 0; s < steps; s++) {
    const set = choiceSet(q, s);
    const right = (v) => (q.steps ? (v && typeof v === "object" ? same(N(v.letter, 4, v.acc), N(set.answer.letter, 4, set.answer.acc || 0)) : v === set.answer) : !!level.check(q, v));
    let target;
    if (level.input === "choices") {
      const i = Math.max(0, set.choices.findIndex((c) => !right(c)));
      target = ui.answers.querySelectorAll(".btn[data-choice]").find((b) => +b.dataset.choice === i);
    } else {
      const l = LETTERS.find((x) => !right({ letter: x, acc: 0 })) || "C";
      target = { dataset: { letter: l, acc: "0" }, classList: { add() {}, remove() {} }, closest() { return this; } };
    }
    assert.ok(target, `${level.id}: Antwortknopf`);
    ui.answers.onclick({ target });
    if (s < steps - 1) {
      mock.timers.tick(DELAY_STEP_OK);
      if (!ui.next.hidden) { assert.equal(ui.next.textContent, NEXT_STEP); ui.next.onclick(); mock.timers.tick(SWITCH_GUARD); }
    }
  }
  return { ui, q };
}
// Ersatz für document.createElement/createTextNode (Auflösung mit markierten Teilen), nur während der Tests unten
const withDoc = (fn) => {
  const had = "document" in globalThis;
  if (!had) globalThis.document = { createElement: () => ({}), createTextNode: (t) => ({ t }) };
  try { return fn(); } finally { if (!had) delete globalThis.document; }
};
const demoNexts = (html) => (String(html).match(/data-demo-next/g) || []).length;

test("Nächste Aufgabe steht nur einmal da (alle Pakete)", () => withDoc(() => {
  setMuted(true);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    let withDemo = 0, without = 0;
    for (const pack of PACKS) for (const level of pack.levels) {
      const { ui } = nextOnceRun(level);
      const box = ui.helpsBody.querySelector(".help-demo");
      assert.equal(demoNexts(ui.helpsBody.innerHTML), 0, `${level.id}: kein Knopf in den Hilfen`);
      if (level.demo) {
        withDemo++;
        assert.equal(ui.count.textContent, "1 / 10", `${level.id}: wartet`);
        assert.equal(ui.next.hidden, false, `${level.id}: vor „Vorführen“ der Knopf unter den Antworten`);
        assert.equal(ui.next.textContent, DEMO_NEXT);
        assert.equal(demoNexts(box.innerHTML), 0, `${level.id}: Vorführung noch zu`);
        ui.helpsBody.onclick({ target: target("[data-demo-btn]") });
        assert.equal(ui.next.hidden, true, `${level.id}: bei offener Vorführung kein Knopf unter den Antworten`);
        assert.equal(demoNexts(box.innerHTML), 1, `${level.id}: genau ein Knopf am Ende der Vorführung`);
        ui.helpsBody.onclick({ target: target("[data-demo-next]") });
        assert.equal(ui.count.textContent, "2 / 10", `${level.id}: nächste Aufgabe`);
        assert.equal(ui.next.hidden, true, `${level.id}: danach kein Knopf`);
        assert.equal(demoNexts(ui.helpsBody.innerHTML), 0);
      } else {
        without++;
        // daneben (bzw. Stufe mit Hilfen): ein Knopf unter den Antworten, keiner in den Hilfen
        if (ui.count.textContent === "1 / 10") {
          assert.equal(ui.next.hidden, false, `${level.id}: nach „daneben“ ist „Nächste Aufgabe“ da`);
          assert.equal(ui.next.textContent, DEMO_NEXT);
        }
        assert.equal(demoNexts(box.innerHTML), 0, `${level.id}: keine Vorführung, kein zweiter Knopf`);
        ui.helpsBody.onclick({ target: target("[data-demo-btn]") });
        assert.equal(demoNexts(box.innerHTML), 0, `${level.id}: „Vorführen“ gibt es nicht`);
      }
      stop();
    }
    // geändert (Welle Kadenz, AP 6): 34 → 38, das registrierte Paket „Kadenz“ hat Vorführungen in 1, 3, 5, 7
    // geändert (Welle Hören 2, AP 5a): 38 → 41, das registrierte Paket „Hören 2“ hat Vorführungen in 3, 5, 7
    // (VORFUEHRUNGEN in klang-demo.js; aus dem Code nachgezählt)
    assert.equal(withDemo, 41, "Noten lesen 1, 2, 4, 6, 7, 9, 11, 13; Notenwerte 1, 4, 6, 8; Intervalle 1, 3, 5, 8; Tonleitern 1, 2, 4, 6, 8, 10, 12; Dreiklänge 1, 3, 5, 7, 9, 11, 13, 15; Kadenz 1, 3, 5, 7 (Welle Kadenz); Hören 3, 7, 9 (Welle 14); Hören 2: 3, 5, 7 (Welle Hören 2)");
    assert.ok(without > 0);
  } finally { stop(); mock.timers.reset(); }
}));

test("Nächste Aufgabe: Fokus geht auf „Abspielen“ und danach auf den Antwortbereich, nie auf <body>", () => withDoc(() => {
  setMuted(true);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const level = intervalle.levels[2]; // intervall-3, Vorführung
    const { ui } = nextOnceRun(level);
    let focused = null;
    const doc = { body: {}, activeElement: {} }; // Fokus auf „Vorführen“ (in den Hilfen)
    ui.helpsBody.ownerDocument = doc;
    const box = ui.helpsBody.querySelector(".help-demo");
    box.querySelector('[data-act="play"]').focus = () => { focused = "play"; };
    ui.answers.focus = (o) => { focused = "answers"; assert.deepEqual(o, { preventScroll: true }); };
    ui.answers.hidden = false;
    ui.helpsBody.onclick({ target: target("[data-demo-btn]") });
    assert.equal(focused, "play", "„Vorführen“ verschwindet, der Fokus geht auf „Abspielen“");
    ui.helpsBody.onclick({ target: target("[data-demo-next]") });
    assert.equal(ui.count.textContent, "2 / 10");
    assert.equal(focused, "answers", "„Nächste Aufgabe“ verschwindet, der Fokus geht auf den Antwortbereich");
    // ohne Fokus in den Hilfen (Maus, Tippen): kein Verschieben des Fokus
    stop();
    const b = nextOnceRun(level); focused = null;
    b.ui.helpsBody.ownerDocument = { body: {}, activeElement: null };
    b.ui.answers.focus = () => { focused = "answers"; };
    b.ui.helpsBody.onclick({ target: target("[data-demo-btn]") });
    b.ui.helpsBody.onclick({ target: target("[data-demo-next]") });
    assert.equal(focused, null);
  } finally { stop(); mock.timers.reset(); }
}));

test("index.html und style.css: Antwortbereich als Fokusziel, Notenzeile mit Abstand zur Kopfleiste", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const css = readFileSync(new URL("../css/style.css", import.meta.url), "utf8");
  // mit Namen: Der Antwortbereich bekommt nach „Nächste Aufgabe“ den Fokus, ein Vorleseprogramm sagt „Antworten“
  assert.match(html, /<div class="answers" id="pAnswers" role="group" aria-label="Antworten" tabindex="-1">/);
  assert.match(css, /#pStaff \{ scroll-margin-top: \d+px; \}/);
});

test("Ablauf: Stufe mit Hilfen wartet beliebig lange auf „Nächste Aufgabe“ (Knopf, Enter, Leertaste), die letzte Aufgabe beendet danach die Runde", () => {
  setMuted(true);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const l1 = intervalle.levels[0]; // intervall-1, Hilfen, einschrittig mit Ziffern
    assert.equal(waitsForNext(l1), true);
    const q = l1.question(null);
    const r = runLevel(l1, [q]);
    const key = (k, target) => handleKey({ key: k, target, preventDefault() {} });
    const digit = String(["Prime", "Sekunde", "Terz", "Quarte", "Quinte", "Sexte", "Septime", "Oktave"].indexOf(q.answer) + 1);
    assert.equal(r.ui.next.hidden, true, "vor der Antwort kein Knopf");
    assert.equal(key("Enter"), false, "Enter vor der Antwort bewirkt nichts");
    assert.equal(key(digit), true);
    mock.timers.tick(DELAY_OK * 100);
    assert.equal(r.ui.count.textContent, "1 / 10"); assert.equal(isWaiting(), true); assert.equal(r.ui.next.hidden, false);
    assert.equal(key(digit), false, "während des Wartens keine Antwort");
    assert.equal(key("x"), false);
    // Enter auf einem Knopf der Vorführung bleibt bei diesem Knopf
    assert.equal(key("Enter", { closest: (s) => (s.includes("[data-act]") ? {} : null) }), false);
    assert.equal(key("Enter"), true);
    assert.equal(r.ui.count.textContent, "2 / 10"); assert.equal(isWaiting(), false); assert.equal(r.ui.next.hidden, true);
    mock.timers.tick(SWITCH_GUARD);
    key(digit); mock.timers.tick(DELAY_OK * 100);
    assert.equal(key(" "), true, "Leertaste geht ebenfalls weiter");
    mock.timers.tick(SWITCH_GUARD);
    for (let i = 2; i < ROUND_LENGTH - 1; i++) { key(digit); r.next(); }
    assert.equal(r.done(), null, "nach der letzten Antwort noch nicht beendet");
    assert.equal(r.ui.next.hidden, true);
    key(digit); mock.timers.tick(DELAY_OK * 100);
    assert.equal(r.done(), null); assert.equal(isWaiting(), true);
    r.next();
    assert.ok(r.done()); assert.equal(r.done().correct, ROUND_LENGTH);
  } finally { stop(); mock.timers.reset(); }
});

test("Ablauf: Stufe ohne Hilfen geht wie bisher nach der Pause von selbst weiter, ohne Knopf „Nächste Aufgabe“", () => {
  setMuted(true);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const l2 = intervalle.levels[1]; // intervall-2, ohne Hilfen
    assert.equal(waitsForNext(l2), false);
    const q = l2.question(null);
    const r = runLevel(l2, [q]);
    const digit = String(["Prime", "Sekunde", "Terz", "Quarte", "Quinte", "Sexte", "Septime", "Oktave"].indexOf(q.answer) + 1);
    for (let i = 0; i < ROUND_LENGTH; i++) {
      assert.equal(r.ui.count.textContent, `${i + 1} / 10`);
      assert.equal(handleKey({ key: digit, preventDefault() {} }), true);
      assert.equal(isWaiting(), false); assert.equal(r.ui.next.hidden, true);
      assert.equal(handleKey({ key: "Enter", preventDefault() {} }), false, "Enter springt nicht vor");
      mock.timers.tick(answerDelay(q, true, true) - 1);
      assert.equal(r.ui.count.textContent, `${i + 1} / 10`, "vor Ablauf der Pause noch dieselbe Aufgabe");
      mock.timers.tick(1);
    }
    assert.ok(r.done()); assert.equal(r.done().correct, ROUND_LENGTH);
  } finally { stop(); mock.timers.reset(); }
});

/* ---------- Rhythmus verstummt beim Weitergehen (Welle 9, Notenwerte Stufe 8) ---------- */

test("silenceTones: löscht die noch offenen Töne, auch aus r.timers", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const fired = [];
    const r = { timers: new Set(), tones: new Set() };
    for (const ms of [100, 200]) { const id = setTimeout(() => fired.push(ms), ms); r.timers.add(id); r.tones.add(id); }
    const other = setTimeout(() => fired.push("weiter"), 300); r.timers.add(other);
    silenceTones(r);
    assert.equal(r.tones.size, 0); assert.deepEqual([...r.timers], [other]);
    mock.timers.tick(500);
    assert.deepEqual(fired, ["weiter"]);
    assert.doesNotThrow(() => silenceTones(null));
    assert.doesNotThrow(() => silenceTones({ timers: new Set() }));
  } finally { mock.timers.reset(); }
  // im Ablauf: beim Weitergehen (r.advance) und beim Öffnen der Vorführung
  const src = readFileSync(new URL("../src/engine.js", import.meta.url), "utf8");
  assert.match(src, /r\.advance = \(\) => \{[^}]*silenceTones\(r\)/);
  assert.match(src, /function openDemo\(r\) \{[\s\S]*?silenceTones\(r\)[\s\S]*?\n\}/);
});

// Welle 14, AP 6: Seit Notenwerte 8–10 nach der Antwort den Grundschlag spielen (q.pulse), plant die Engine dort den
// ganzen Takt auf einmal über audio.schedule; „Nächste Aufgabe“ beendet ihn über stop(). Der Test prüft beide Wege:
// (a) Aufgabe ohne pulse – der alte Weg über setTimeout wie bisher; (b) mit pulse – jeder noch nicht verklungene
// Oszillator bekommt beim Weitergehen stop(0), danach beginnt nichts mehr.
test("Ablauf Notenwerte Stufe 8: sofort „Nächste Aufgabe“ – der Rest des Rhythmus klingt nicht weiter", () => {
  let started = 0;
  const oscs = [];
  const node = () => ({ connect: () => node(), gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, frequency: {}, start() {}, stop() {} });
  const osc = () => {
    const o = { ...node(), startAt: null, endAt: null, stopNow: 0, start(t) { this.startAt = t; }, stop(t) { if (t === 0) this.stopNow++; else this.endAt = t; } };
    oscs.push(o); return o;
  };
  class FakeAudio { constructor() { this.state = "running"; this.currentTime = 0; this.destination = {}; } createOscillator() { started++; return osc(); } createGain() { return node(); } resume() {} }
  const hadWindow = "window" in globalThis, oldWindow = globalThis.window;
  globalThis.window = { AudioContext: FakeAudio };
  setMuted(false);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const level = notenwerte.levels[7];
    assert.equal(waitsForNext(level), true);
    const mk = (bar, gap, pulse) => {
      const q = Object.assign(ITEMS_8.find((it) => it.bar === bar && it.gap === gap).make(), { key: `${bar}:${gap}` });
      assert.equal(q.pulse, true, "Stufe 8 spielt mit Grundschlag");
      if (!pulse) delete q.pulse;
      return q;
    };
    // (a) ohne pulse (alter Weg): vier Viertel, Töne bei 0, 600, 1200, 1800 ms
    let r = runLevel(level, [mk("4 4 4 4", 3, false), mk("2 2", 0, false)]);
    r.click("1"); mock.timers.tick(DELAY_STEP_OK); r.click("Viertelnote");
    assert.equal(started, 1, "der erste Ton klingt sofort");
    r.next();
    mock.timers.tick(5000);
    assert.equal(started, 1, "die übrigen drei Töne sind gelöscht");
    // ohne Weitergehen klingt der ganze Takt (zweite Aufgabe: zwei halbe Noten)
    r.click("2"); mock.timers.tick(DELAY_STEP_OK); r.click("halbe Note");
    mock.timers.tick(5000);
    assert.equal(started, 3);
    stop();
    // (b) mit pulse: der ganze Takt ist geplant (4 Töne + 4 Klicks); „Nächste Aufgabe“ beendet jeden Oszillator, der
    // noch nicht verklungen ist (die Uhr des Ersatz-Kontexts steht bei 0: alle), danach beginnt keiner mehr
    started = 0; oscs.length = 0;
    r = runLevel(level, [mk("4 4 4 4", 3, true), mk("2 2", 0, true)]);
    r.click("1"); mock.timers.tick(DELAY_STEP_OK); r.click("Viertelnote");
    assert.equal(started, 8, "Takt mit Grundschlag geplant");
    const offen = oscs.filter((o) => o.endAt > 0);
    assert.equal(offen.length, 8);
    assert.ok(oscs.every((o) => o.stopNow === 0), "vor dem Weitergehen nichts beendet");
    r.next();
    assert.equal(offen.filter((o) => o.stopNow === 1).length, 8, "jeder offene Oszillator bekommt stop(0)");
    mock.timers.tick(5000);
    assert.equal(started, 8, "nach dem Weitergehen beginnt kein Ton und kein Klick mehr");
  } finally {
    stop(); mock.timers.reset(); setMuted(true);
    if (hadWindow) globalThis.window = oldWindow; else delete globalThis.window;
  }
});

/* ---------- Welle 10: Warten nach „daneben“, Weiter zu Schritt 2, Ein-Schritt-Aufgaben ---------- */

test("Ablauf: Stufe ohne Hilfen wartet nach „daneben“ (kein Zeitgeber, ui.next sichtbar), kurze richtige Antwort läuft weiter", () => {
  setMuted(true);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const l2 = intervalle.levels[1]; // intervall-2, ohne Hilfen, einschrittig mit Ziffern
    const q = l2.question(null);
    const r = runLevel(l2, [q]);
    const names = ["Prime", "Sekunde", "Terz", "Quarte", "Quinte", "Sexte", "Septime", "Oktave"];
    const right = names.indexOf(q.answer), wrong = (right + 1) % 8;
    assert.equal(handleKey({ key: String(wrong + 1), preventDefault() {} }), true);
    assert.equal(r.ui.feedback.className, "feedback bad");
    mock.timers.tick(100000);
    assert.equal(r.ui.count.textContent, "1 / 10", "die Auflösung bleibt stehen");
    assert.equal(isWaiting(), true); assert.equal(r.ui.next.hidden, false); assert.equal(r.ui.next.textContent, DEMO_NEXT);
    assert.equal(handleKey({ key: " ", preventDefault() {} }), true);
    assert.equal(r.ui.count.textContent, "2 / 10"); assert.equal(r.ui.next.hidden, true);
    mock.timers.tick(SWITCH_GUARD);
    // richtig mit kurzem Text: von selbst weiter
    assert.ok(feedbackText(q, true).length <= AUTO_OK_MAX);
    handleKey({ key: String(right + 1), preventDefault() {} });
    assert.equal(isWaiting(), false); assert.equal(r.ui.next.hidden, true);
    mock.timers.tick(DELAY_OK);
    assert.equal(r.ui.count.textContent, "3 / 10");
  } finally { stop(); mock.timers.reset(); }
});

test("Ablauf: Stufe ohne Hilfen, richtig mit langem Text wartet ebenfalls", () => {
  setMuted(true);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const l4 = intervalle.levels[3]; // intervall-4, ohne Hilfen, zwei Schritte
    const it = l4.items.find((x) => x.num === 3 && x.quality === "klein");
    const item = intervalleMod.twoStepQuestion(it, intervalleMod.TYPES_RKG);
    const r = runLevel(l4, [item]);
    r.click("Terz"); mock.timers.tick(DELAY_STEP_OK); r.click("kleine Terz");
    assert.ok(r.ui.feedback.textContent.length > AUTO_OK_MAX);
    assert.equal(r.ui.feedback.className, "feedback ok");
    mock.timers.tick(100000);
    assert.equal(r.ui.count.textContent, "1 / 10"); assert.equal(isWaiting(), true); assert.equal(r.ui.next.hidden, false);
    r.next();
    assert.equal(r.ui.count.textContent, "2 / 10");
  } finally { stop(); mock.timers.reset(); }
});

test("Ablauf: Schritt 1 daneben → „Weiter zu Schritt 2“ per Enter und Leertaste, auch ohne Hilfen", () => {
  setMuted(true);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const l4 = intervalle.levels[3];
    const it = l4.items.find((x) => x.num === 3 && x.quality === "groß");
    const item = intervalleMod.twoStepQuestion(it, intervalleMod.TYPES_RKG);
    const r = runLevel(l4, [item]);
    const key = (k) => handleKey({ key: k, preventDefault() {} });
    for (const k of ["Enter", " "]) {
      assert.equal(key("4"), true, "Quarte statt Terz");
      assert.equal(r.ui.feedback.className, "feedback bad");
      mock.timers.tick(100000);
      assert.equal(r.ui.next.hidden, false); assert.equal(r.ui.next.textContent, NEXT_STEP);
      assert.equal(key("3"), false, "während des Wartens keine Antwort");
      assert.equal(key(k), true);
      mock.timers.tick(SWITCH_GUARD);
      assert.equal(r.ui.next.hidden, true);
      assert.deepEqual(r.buttons(), ["kleine Terz", "große Terz"]);
      assert.equal(r.state.answered, k === "Enter" ? 0 : 1, "Schritt 1 zählt noch nicht");
      r.click("große Terz");
      assert.equal(r.ui.feedback.className, "feedback part");
      assert.equal(r.ui.next.textContent, DEMO_NEXT);
      r.next();
    }
    assert.equal(r.state.answered, 2); assert.equal(r.state.correct, 0);
  } finally { stop(); mock.timers.reset(); }
});

test("Ablauf: Ein-Schritt-Aufgabe (Intervalle 3, Quinte) endet nach Schritt 1", () => {
  setMuted(true);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const l3 = intervalle.levels[2];
    const it = l3.items.find((x) => x.num === 5 && x.low.letter === "C" && x.low.acc === 0);
    const item = intervalleMod.twoStepQuestion(it, intervalleMod.TYPES_RKG);
    assert.equal(item.steps.length, 1);
    const r = runLevel(l3, [item]);
    r.click("Quinte");
    assert.equal(r.state.answered, 1); assert.equal(r.state.correct, 1);
    assert.equal(r.ui.feedback.textContent, keepTogether(`Richtig! ${item.display}`));
    assert.match(r.ui.feedback.textContent, /5\u00a0Stufen → Quinte · hier rein: 7\u00a0Halbtöne$/);
    assert.equal(isWaiting(), true, "Stufe mit Hilfen wartet");
    r.next();
    r.click("Quarte");
    assert.equal(r.state.answered, 2); assert.equal(r.state.correct, 1);
    assert.equal(r.ui.feedback.textContent, keepTogether(item.reveal));
    assert.equal(r.ui.feedback.className, "feedback bad");
  } finally { stop(); mock.timers.reset(); }
});

test("Kein Antwortsatz mit nur einem Knopf: alle Pakete, alle Stufen, jeder Schritt (Welle 10, B10)", () => {
  for (const pack of PACKS) for (const level of pack.levels) {
    if (level.input !== "choices") continue;
    for (let k = 0; k < 30; k++) for (const q of makeRound(level, ROUND_LENGTH, { notes: {} })) {
      for (const set of q.steps || [q]) assert.ok(set.choices.length >= 2, `${level.id}: ${set.choices.join(" | ")}`);
    }
  }
});

test("level.twoSteps passt zu den Aufgaben (q.steps mit zwei Schritten)", () => {
  for (const pack of PACKS) for (const level of pack.levels) {
    let seen = false;
    for (let k = 0; k < 8 && !seen; k++) seen = makeRound(level, ROUND_LENGTH, { notes: {} }).some((q) => q.steps && q.steps.length > 1);
    assert.equal(!!level.twoSteps, seen, level.id);
  }
});

/* ---------- Gemischte Runde (Welle 11, Schritt 6) ---------- */

const lvl = (id) => findLevel(PACKS, id);
// Eine Aufgabe der Stufe id wie aus makeMixed (q.from, q.fromPack); pred (optional) wählt eine passende Aufgabe
function mixedItem(id, pred = () => true) {
  const { pack, level } = lvl(id);
  assert.equal(level.id, id);
  for (let i = 0; i < 500; i++) {
    const q = level.question(null, { notes: {}, round: [] });
    if (pred(q)) return { ...q, from: level, fromPack: pack };
  }
  throw new Error(`keine passende Aufgabe in ${id}`);
}
function mixedUi() {
  const ui = { staff: fakeEl(), feedback: fakeEl(), count: fakeEl(), dots: fakeEl(), answers: fakeEl(), typed: fakeEl(), piano: fakeEl(), helps: fakeEl(), helpsBody: anyEl(), next: fakeEl(), origin: fakeEl() };
  ui.feedback.append = () => {};
  ui.helps.hidden = false; ui.origin.hidden = true;
  return ui;
}
const btnText = (ui, b) => ui.answers.innerHTML.match(new RegExp(`data-choice="${b.dataset.choice}">([^<]+)<`))[1];
const letterBtns = (ui) => [...ui.answers.innerHTML.matchAll(/data-letter="([A-H])"/g)].length;
const accBtns = (ui) => [...ui.answers.innerHTML.matchAll(/data-acc=/g)].length;
const letterTarget = (a) => ({ dataset: { letter: a.letter, acc: String(a.acc || 0) }, classList: { add() {}, remove() {} }, closest() { return this; } });
const clickChoice = (ui, text) => {
  const b = ui.answers.querySelectorAll(".btn[data-choice]").find((x) => btnText(ui, x) === text);
  assert.ok(b, `Knopf ${text}`);
  ui.answers.onclick({ target: b });
};
// weiter zur nächsten Aufgabe: „Nächste Aufgabe“, wenn die Runde wartet, sonst die Pause abwarten
const advance = (ui) => { if (isWaiting()) { ui.next.onclick(); mock.timers.tick(SWITCH_GUARD); } else mock.timers.tick(5000); };

test("makeMixed: Anzahl je Stufe, q.from, prev und ctx.round innerhalb der Stufe, nie zweimal dieselbe Stufe hintereinander", () => {
  const seen = [];
  const mk = (id) => ({ id, no: 1, question(prev, c) { const q = { id, prev, roundLen: c.round.length, notes: c.notes }; seen.push(q); return q; } });
  const packs = [{ id: "p", title: "P", levels: [mk("a"), mk("b")] }, { id: "q", title: "Q", levels: [mk("c")] }];
  const ctx = { notes: { x: 1 } };
  const out = makeMixed(packs, [{ id: "a", n: 4 }, { id: "b", n: 3 }, { id: "c", n: 3 }], ctx, () => 0);
  assert.equal(out.length, 10);
  const count = (id) => out.filter((q) => q.from.id === id).length;
  assert.deepEqual([count("a"), count("b"), count("c")], [4, 3, 3]);
  for (let i = 1; i < out.length; i++) assert.notEqual(out[i].from.id, out[i - 1].from.id, `Stelle ${i}`);
  assert.ok(out.every((q) => q.from.id === q.id && q.fromPack === (q.id === "c" ? packs[1] : packs[0])));
  assert.ok(out.every((q) => q.notes === ctx.notes), "ctx geht an question");
  assert.equal(ctx.round, undefined, "ctx selbst bleibt unverändert");
  // prev und ctx.round je Stufe: die erste Aufgabe einer Stufe ohne prev, jede weitere mit der vorigen derselben Stufe
  for (const id of ["a", "b", "c"]) {
    const qs = seen.filter((q) => q.id === id);
    assert.equal(qs[0].prev, null);
    qs.slice(1).forEach((q, i) => { assert.equal(q.prev, qs[i]); assert.equal(q.roundLen, i + 1); });
  }
  // Kopien: die Aufgaben der Pakete bekommen kein from
  assert.ok(seen.every((q) => !("from" in q)));
  // Ungleich verteilt: so wenige Nachbarn derselben Stufe wie möglich (5 + 1: a b a a a a)
  const un = makeMixed(packs, [{ id: "a", n: 5 }, { id: "b", n: 1 }], {}, () => 0.99);
  assert.deepEqual(un.map((q) => q.from.id), ["a", "b", "a", "a", "a", "a"]);
  // n = 0 entfällt, doppelte Einträge zählen zusammen, unbekannte ID ist ein Fehler
  assert.equal(makeMixed(packs, [{ id: "a", n: 0 }, { id: "b", n: 2 }], {}).length, 2);
  assert.equal(makeMixed(packs, [{ id: "a", n: 2 }, { id: "a", n: 1 }], {}).length, 3);
  assert.throws(() => makeMixed(packs, [{ id: "zz", n: 2 }], {}), /Unbekannte Stufe: zz/);
  // Gleichstand per rand: mit 0 die erste, mit 0,99 die letzte Stufe zuerst
  assert.equal(makeMixed(packs, [{ id: "a", n: 1 }, { id: "c", n: 1 }], {}, () => 0)[0].from.id, "a");
  assert.equal(makeMixed(packs, [{ id: "a", n: 1 }, { id: "c", n: 1 }], {}, () => 0.99)[0].from.id, "c");
});

test("makeMixed mit echten Stufen: 4 + 3 + 3 aus drei Paketen, jede Aufgabe stellbar", () => {
  for (let k = 0; k < 20; k++) {
    const out = makeMixed(PACKS, [{ id: "noten-12", n: 4 }, { id: "notenwerte-5", n: 3 }, { id: "intervall-4", n: 3 }], { notes: {}, state: fresh() });
    assert.equal(out.length, 10);
    for (let i = 1; i < out.length; i++) assert.notEqual(out[i].from.id, out[i - 1].from.id);
    assert.ok(out.every((q) => q.svg && q.from && q.fromPack.levels.includes(q.from)));
  }
});

test("originText: Paket (Kurzname, J-C4) · Stufe, „Stufe 4“ bricht nicht um", () => {
  assert.equal(originText(lvl("intervall-4").pack, lvl("intervall-4").level), "Intervalle · Stufe 4");
  assert.equal(originText(lvl("dreiklang-6").pack, lvl("dreiklang-6").level), "Dreiklänge · Stufe 6");
});

test("perLevelOf: Ergebnis je Stufe, Reihenfolge des Plans, weitere Stufen nach erstem Auftreten", () => {
  const log = [{ id: "b", ok: true }, { id: "a", ok: false }, { id: "b", ok: false }, { id: "c", ok: true }, { id: "a", ok: true }];
  assert.deepEqual(perLevelOf(log, ["a", "b"]), [{ id: "a", n: 2, ok: 1 }, { id: "b", n: 2, ok: 1 }, { id: "c", n: 1, ok: 1 }]);
  assert.deepEqual(perLevelOf(log), [{ id: "b", n: 2, ok: 1 }, { id: "a", n: 2, ok: 1 }, { id: "c", n: 1, ok: 1 }]);
  assert.deepEqual(perLevelOf([], ["a"]), [], "Stufen ohne Aufgabe entfallen");
});

test("startMixed: unbekannte Art und Aufgaben ohne q.from sind Fehler", () => {
  const ui = mixedUi(), hooks = { state: fresh(), save() {}, onFinish() {} };
  assert.throws(() => startMixed({ kind: "blitz", items: [mixedItem("noten-3")] }, ui, hooks), /Unbekannte Art/);
  assert.throws(() => startMixed({ kind: "grundlagen", items: [] }, ui, hooks), /ohne Aufgaben/);
  assert.throws(() => startMixed({ kind: "grundlagen", items: [noten.levels[2].question(null)] }, ui, hooks), /q\.from/);
  stop();
});

test("Gemischte Runde: jede Eingabeart im Wechsel (Buchstaben, Namensraster, Auswahlknöpfe, Ziffern, zwei Schritte, namesOnly), ohne Reste der vorigen Aufgabe", () => withDoc(() => {
  setMuted(true);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const items = [
      mixedItem("noten-3"),
      mixedItem("noten-12"),
      mixedItem("notenwerte-5"),
      mixedItem("intervall-2"),
      mixedItem("intervall-4", (q) => q.steps && q.steps.length === 2),
      mixedItem("intervall-9"),
      mixedItem("noten-3"),
      mixedItem("notenwerte-5"),
    ];
    const ui = mixedUi(), state = fresh();
    let res = null, saves = 0;
    startMixed({ kind: "grundlagen", items, plan: [{ id: "intervall-2", n: 1 }, { id: "noten-3", n: 2 }] }, ui, { state, save() { saves++; }, onFinish(x) { res = x; } });
    // ohne Hilfen, mit Herkunftszeile
    assert.equal(ui.helps.hidden, true); assert.equal(ui.helps.open, false);
    assert.equal(ui.helpsBody.innerHTML, "");
    assert.equal(ui.origin.hidden, false);
    const expectLetters = (names) => {
      assert.equal(ui.answers.classList.contains("choices"), false);
      assert.equal(ui.answers.classList.contains("names"), names);
      assert.equal(letterBtns(ui), names ? 21 : 7);
      assert.equal(accBtns(ui), names ? 21 : 0);
      assert.equal(ui.answers.hidden, false); assert.equal(ui.piano.hidden, true);
      assert.equal(ui.typed.hidden, !names);
    };
    const expectChoices = (q) => {
      assert.equal(ui.answers.classList.contains("choices"), true);
      assert.equal(ui.answers.classList.contains("names"), false);
      assert.equal(letterBtns(ui), 0);
      assert.deepEqual(ui.answers.querySelectorAll(".btn[data-choice]").map((b) => btnText(ui, b)), choiceSet(q, 0).choices);
      assert.equal(ui.typed.hidden, true); assert.equal(ui.piano.hidden, true);
    };
    // 1. noten-3: Buchstaben, Taste
    assert.equal(ui.origin.textContent, "Noten lesen · Stufe 3");
    assert.equal(currentQuestion(), items[0]);
    expectLetters(false);
    assert.equal(handleKey(key(items[0].answer.letter.toLowerCase(), { preventDefault() {} })), true);
    assert.equal(state.answered, 1); assert.equal(state.correct, 1);
    advance(ui);
    // 2. noten-12: Namensraster, Name tippen und Enter
    assert.equal(ui.count.textContent, "2 / 8");
    assert.equal(ui.origin.textContent, "Noten lesen · Stufe 12");
    expectLetters(true);
    for (const ch of gName(N(items[1].answer.letter, 4, items[1].answer.acc)).toLowerCase()) assert.equal(handleKey(key(ch, { preventDefault() {} })), true);
    assert.equal(handleKey(key("Enter", { preventDefault() {} })), true);
    assert.equal(state.answered, 2); assert.equal(state.correct, 2);
    advance(ui);
    // 3. notenwerte-5: Auswahlknöpfe ohne Ziffern; daneben → wartet auf „Nächste Aufgabe“
    assert.equal(ui.origin.textContent, "Notenwerte · Stufe 5");
    expectChoices(items[2]);
    assert.equal(handleKey(key("1", { preventDefault() {} })), false, "keine Ziffern in Notenwerte 5");
    assert.equal(handleKey(key("c", { preventDefault() {} })), false, "keine Buchstaben bei Auswahlknöpfen");
    const wrong = items[2].choices.find((c) => c !== items[2].answer);
    clickChoice(ui, wrong);
    assert.equal(state.answered, 3); assert.equal(state.correct, 2);
    assert.equal(ui.feedback.className, "feedback bad");
    mock.timers.tick(100000);
    assert.equal(ui.count.textContent, "3 / 8", "nach „daneben“ kein Zeitgeber");
    assert.equal(isWaiting(), true); assert.equal(ui.next.hidden, false); assert.equal(ui.next.textContent, DEMO_NEXT);
    ui.next.onclick(); mock.timers.tick(SWITCH_GUARD);
    // 4. intervall-2: Auswahlknöpfe mit Ziffern
    assert.equal(ui.origin.textContent, "Intervalle · Stufe 2");
    expectChoices(items[3]);
    assert.ok(ui.answers.classList.contains("cols"));
    assert.equal(handleKey(key(String(items[3].choices.indexOf(items[3].answer) + 1), { preventDefault() {} })), true);
    assert.equal(state.correct, 3);
    advance(ui);
    // 5. intervall-4: zwei Schritte
    assert.equal(ui.origin.textContent, "Intervalle · Stufe 4");
    const q5 = items[4];
    expectChoices(q5);
    clickChoice(ui, q5.steps[0].answer);
    assert.equal(state.answered, 4, "nach Schritt 1 noch nicht gezählt");
    mock.timers.tick(DELAY_STEP_OK);
    assert.deepEqual(ui.answers.querySelectorAll(".btn[data-choice]").map((b) => btnText(ui, b)), q5.steps[1].choices);
    clickChoice(ui, q5.steps[1].answer);
    assert.equal(state.answered, 5); assert.equal(state.correct, 4);
    advance(ui);
    // 6. intervall-9: namesOnly, Namensraster (Klick)
    assert.equal(ui.origin.textContent, "Intervalle · Stufe 9");
    expectLetters(true);
    assert.equal(ui.answers.classList.contains("cols"), false, "keine Spalten der vorigen Auswahlknöpfe");
    ui.answers.onclick({ target: letterTarget(items[5].answer) });
    assert.equal(state.answered, 6); assert.equal(state.correct, 5);
    advance(ui);
    // 7. noten-3 nach dem Namensraster: wieder nur sieben Buchstaben
    expectLetters(false);
    ui.answers.onclick({ target: letterTarget(items[6].answer) });
    assert.equal(state.correct, 6);
    advance(ui);
    // 8. notenwerte-5 nach Buchstaben: Auswahlknöpfe ohne Reste
    expectChoices(items[7]);
    clickChoice(ui, items[7].answer);
    assert.equal(state.correct, 7);
    advance(ui);
    // Ende: Ergebnis mit perLevel (Reihenfolge des Plans, dann erstes Auftreten) und log
    assert.ok(res, "Runde beendet");
    assert.equal(res.kind, "grundlagen");
    assert.equal(res.correct, 7); assert.equal(res.total, 8);
    assert.equal(res.gained, 70, "„grundlagen“: 10 je richtige Antwort, kein Bonus");
    assert.equal(res.stars, undefined);
    assert.deepEqual(res.perLevel, [
      { id: "intervall-2", n: 1, ok: 1 }, { id: "noten-3", n: 2, ok: 2 }, { id: "noten-12", n: 1, ok: 1 },
      { id: "notenwerte-5", n: 2, ok: 1 }, { id: "intervall-4", n: 1, ok: 1 }, { id: "intervall-9", n: 1, ok: 1 },
    ]);
    assert.deepEqual(res.log.map((e) => e.id), items.map((q) => q.from.id));
    assert.deepEqual(res.log[4], { id: "intervall-4", ok: true, oks: [true, true] });
    assert.deepEqual(res.log[2], { id: "notenwerte-5", ok: false, oks: [false] });
    assert.deepEqual(res.results, [true, true, false, true, true, true, true, true]);
    // Spielstand: XP und Serie, keine Stufe eingetragen; jede Antwort in der Statistik ihrer eigenen Aufgabe
    assert.equal(state.xp, 70); assert.equal(state.dayStreak, 1);
    assert.deepEqual(state.levels, {});
    assert.equal(state.answered, 8);
    for (const q of items.filter((x) => x.statKey)) assert.ok(state.notes[q.statKey], q.statKey);
    assert.ok(saves >= 9);
    assert.equal(currentQuestion(), null);
  } finally { stop(); mock.timers.reset(); }
}));

test("Gemischte Runde mit Vorliebe „Klaviatur“: Klaviatur bei Buchstaben-Stufen, Namensraster bei namesOnly, Knöpfe bei Auswahl", () => withDoc(() => {
  setMuted(true);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const items = [mixedItem("noten-3"), mixedItem("notenwerte-5"), mixedItem("noten-12"), mixedItem("intervall-9")];
    const ui = mixedUi(), state = fresh();
    state.input = "keys";
    let res = null;
    startMixed({ kind: "wiederholen", items }, ui, { state, save() {}, onFinish(x) { res = x; } });
    const keyRect = (q) => ({ closest: () => ({ dataset: { semi: String(midi(q.note)) }, classList: { add() {}, remove() {} } }) });
    // noten-3: Klaviatur statt Buchstaben
    assert.equal(ui.answers.hidden, true); assert.equal(ui.piano.hidden, false);
    assert.ok(ui.piano.innerHTML.includes("<svg"));
    ui.piano.onclick({ target: keyRect(items[0]) });
    assert.equal(state.correct, 1);
    advance(ui);
    // notenwerte-5: Knöpfe, Klaviatur verborgen
    assert.equal(ui.answers.hidden, false); assert.equal(ui.piano.hidden, true);
    assert.ok(ui.answers.classList.contains("choices"));
    clickChoice(ui, items[1].answer);
    advance(ui);
    // noten-12: Klaviatur (Name tippen geht weiterhin), Zeile für den getippten Namen sichtbar
    assert.equal(ui.answers.hidden, true); assert.equal(ui.piano.hidden, false); assert.equal(ui.typed.hidden, false);
    ui.piano.onclick({ target: keyRect(items[2]) });
    assert.equal(state.correct, 3);
    advance(ui);
    // intervall-9: namesOnly – Namensraster trotz Vorliebe „Klaviatur“
    assert.equal(ui.answers.hidden, false); assert.equal(ui.piano.hidden, true);
    assert.ok(ui.answers.classList.contains("names"));
    ui.answers.onclick({ target: letterTarget(items[3].answer) });
    advance(ui);
    assert.ok(res);
    assert.equal(res.correct, 4); assert.equal(res.total, 4);
    // „wiederholen“: 10 je richtige Antwort und 20 · Sterne nach starsFor (4 Richtige: kein Stern)
    assert.equal(res.gained, 40);
    assert.deepEqual(state.levels, {});
    assert.equal(state.input, "keys", "Vorliebe bleibt");
  } finally { stop(); mock.timers.reset(); }
}));

test("Gemischte Runde: Fokus auf einem Antwortknopf fällt beim Neuaufbau nicht auf <body>, sondern geht auf den Antwortbereich", () => withDoc(() => {
  setMuted(true);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const items = [mixedItem("noten-3"), mixedItem("notenwerte-5"), mixedItem("noten-3")];
    const ui = mixedUi();
    let focused = 0;
    const doc = { body: {}, activeElement: null };
    ui.answers.ownerDocument = doc; ui.answers.contains = (a) => a === "knopf";
    ui.answers.focus = (o) => { focused++; assert.deepEqual(o, { preventScroll: true }); };
    startMixed({ kind: "grundlagen", items }, ui, { state: fresh(), save() {}, onFinish() {} });
    assert.equal(focused, 0, "zu Beginn kein Verschieben des Fokus");
    // Antwort per Knopf mit Fokus (Tab + Enter), die Runde geht von selbst weiter
    doc.activeElement = "knopf";
    ui.answers.onclick({ target: letterTarget(items[0].answer) });
    advance(ui);
    assert.equal(ui.count.textContent, "2 / 3");
    assert.equal(focused, 1);
    // Fokus woanders (Maus, Tippen, Tastatur ohne Fokus): nichts verschieben
    doc.activeElement = null;
    clickChoice(ui, items[1].answer);
    advance(ui);
    assert.equal(ui.count.textContent, "3 / 3");
    assert.equal(focused, 1);
  } finally { stop(); mock.timers.reset(); }
}));

test("Normale Runde nach einer gemischten: Herkunftszeile verborgen, Hilfen wie bisher", () => {
  setMuted(true);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const ui = mixedUi();
    startMixed({ kind: "grundlagen", items: [mixedItem("noten-3")] }, ui, { state: fresh(), save() {}, onFinish() {} });
    assert.equal(ui.origin.hidden, false);
    startRound(intervalle.levels[0], ui, { state: fresh(), save() {}, onFinish() {} });
    assert.equal(ui.origin.hidden, true);
    assert.equal(ui.helps.hidden, false, "Stufe mit Hilfen");
    assert.ok(ui.helpsBody.innerHTML.includes("keys-static"));
  } finally { stop(); mock.timers.reset(); }
});

// Korrektur nach der Prüfung Welle 11 (J-C3, L-C7): Zahl und Einheit, Vorzeichen und Notenpaare bleiben zusammen
test("keepTogether: geschützte Leerzeichen und Wortverbinder nur für die Anzeige", () => {
  const NB = "\u00a0", WJ = "\u2060";
  assert.equal(keepTogether("e'–g': 3 Stufen → Terz · 3 Halbtöne → kleine Terz"), `e'–${WJ}g': 3${NB}Stufen → Terz · 3${NB}Halbtöne → kleine Terz`);
  assert.equal(keepTogether("as–c' große Terz"), `as–${WJ}c' große Terz`);
  assert.equal(keepTogether("e''–fis'': 2 Halbtöne → Fis"), `e''–${WJ}fis'': 2${NB}Halbtöne → Fis`);
  assert.equal(keepTogether("Vorzeichen ♯ und ♭"), `Vorzeichen${NB}♯ und${NB}♭`);
  assert.equal(keepTogether("wieder in 7 Tagen"), `wieder in 7${NB}Tagen`);
  assert.equal(keepTogether("Punktierte Halbe = 3 Schläge, 2 + 1 = 3"), `Punktierte Halbe = 3${NB}Schläge, 2 + 1 = 3`);
  // nicht angefasst: Strich mit Leerzeichen, Zahlen ohne Einheit, Bauplan
  for (const t of ["Ganz – Ganz – Halb", "2 + 1 = 3", "1 1 ½ 1 1 1 ½", "Stufe 1–8"]) assert.equal(keepTogether(t), t);
});

/* ---------- Welle 12, Schritt 0: Denkschritt mit Noteneingabe ---------- */

import { stepInput, checkStep, levelNoteSteps, NOTE_STEPS, setInput } from "../src/engine.js";

test("stepInput: Art des Antwortbereichs je Schritt; ohne q.steps die Eingabe der Stufe", () => {
  const q = { steps: [{ choices: ["1.", "2."], answer: "2." }, { note: "letters", answer: { letter: "G", acc: 0 } }, { note: "names", answer: { letter: "F", acc: 1 } }] };
  assert.deepEqual(NOTE_STEPS, ["letters", "names"]);
  assert.equal(stepInput(q, 0), "choices");
  assert.equal(stepInput(q, 1), "letters");
  assert.equal(stepInput(q, 2), "names");
  assert.equal(stepInput({ steps: [{ note: "keys", choices: ["a"] }] }, 0), "choices", "unbekannte Art: Auswahl");
  assert.equal(stepInput({}, 0, { input: "choices" }), "choices");
  assert.equal(stepInput({}, 0, { input: "letters" }), "letters");
  assert.equal(stepInput({}, 0, { input: "letters", acc: true }), "names");
  assert.equal(stepInput({}, 0), "letters");
});

test("checkStep: Auswahl genau, Noteneingabe { letter, acc } genau, Klaviatur nach Tonklasse", () => {
  const ch = { choices: ["1.", "2."], answer: "2." };
  assert.equal(checkStep(ch, "2."), true);
  assert.equal(checkStep(ch, "1."), false);
  assert.equal(checkStep(ch, { letter: "G", acc: 0 }), false);
  const g = { note: "letters", answer: { letter: "G", acc: 0 } };
  assert.equal(checkStep(g, { letter: "G", acc: 0 }), true);
  assert.equal(checkStep(g, { letter: "G" }), true, "acc fehlt = 0");
  assert.equal(checkStep(g, { letter: "G", acc: 1 }), false, "Gis ist nicht G");
  assert.equal(checkStep(g, { letter: "A", acc: 0 }), false);
  assert.equal(checkStep(g, 7), true, "Taste G (7 Halbtöne über C)");
  assert.equal(checkStep(g, 8), false);
  const fis = { note: "names", answer: { letter: "F", acc: 1 } };
  assert.equal(checkStep(fis, { letter: "F", acc: 1 }), true);
  assert.equal(checkStep(fis, { letter: "G", acc: -1 }), false, "Schreibweise zählt: Ges ist nicht Fis");
  assert.equal(checkStep(fis, { letter: "F", acc: 0 }), false);
  assert.equal(checkStep(fis, 6), true, "Klaviatur: Tonklasse wie checkNote");
  const b = { note: "names", answer: { letter: "H", acc: -1 } };
  assert.equal(checkStep(b, 10), true);
  assert.equal(checkStep(b, 11), false);
  const c = { note: "letters", answer: { letter: "C", acc: 0 } };
  assert.equal(checkStep(c, 0), true, "oberes und unteres C (data-semi 0)");
  assert.equal(checkStep(g, null), false);
  assert.equal(checkStep(null, "2."), false);
  assert.equal(checkStep({ note: "letters" }, { letter: "G", acc: 0 }), false, "ohne Antwort nie richtig");
});

// Probe-Stufen (nur für die Tests): [Auswahl mit Ziffern, Buchstaben] mit Hilfen und [Buchstaben, Namen] ohne Hilfen
const probeA = (n = N("G", 4)) => ({
  svg: "<svg></svg>", note: n, statKey: "probe:" + gName(n), display: "2. Linie → G", prompt: "Auf welcher Linie liegt die Note?",
  reveal: "Das war ein G.", partial: "Der Name stimmt, die Linie nicht.",
  steps: [
    { prompt: "Auf welcher Linie liegt die Note?", choices: ["1.", "2.", "3.", "4.", "5."], digits: true, answer: "2.", ok: "Richtig: 2. Linie.", bad: "Nicht ganz: 2. Linie." },
    { prompt: "Wie heißt die Note?", note: "letters", answer: { letter: n.letter, acc: n.acc } },
  ],
});
const probeB = () => ({
  svg: "<svg></svg>", note: N("F", 4, 1), statKey: "probe:fis", display: "F → Fis", prompt: "Stammton?",
  reveal: "Das war ein Fis.", partial: "Der Name stimmt, der Stammton nicht.",
  steps: [
    { prompt: "Stammton?", note: "letters", answer: { letter: "F", acc: 0 }, ok: "Richtig: F.", bad: "Nicht ganz: F." },
    { prompt: "Und mit dem Vorzeichen?", note: "names", answer: { letter: "F", acc: 1 } },
  ],
});
const LEVEL_A = { id: "probe-a", no: 1, title: "Probe A", input: "letters", twoSteps: true, helps: ["tabelle"],
  helpText: "Zähle von unten.", helpTable: (c) => `<table data-probe>${c && c.state ? "mit Spielstand" : ""}</table>`,
  keysHint: "Tastatur: 1 bis 5, dann C D E … H", question: () => probeA(), check: () => false };
const LEVEL_B = { id: "probe-b", no: 2, title: "Probe B", input: "letters", twoSteps: true, question: () => probeB(), check: () => false };

test("levelNoteSteps: Noteneingaben der Schritte einer Stufe; bestehende Stufen ohne", () => {
  assert.deepEqual(levelNoteSteps(LEVEL_A), ["letters"]);
  assert.deepEqual(levelNoteSteps(LEVEL_B), ["letters", "names"]);
  assert.deepEqual(levelNoteSteps({ input: "letters" }), []);
  assert.deepEqual(levelNoteSteps(null), []);
  // Welle 12, Schritt 3: zweischrittige Stufen in „Noten lesen“; alle anderen Stufen ohne Noten-Schritte
  const NOTEN_SCHRITTE = { "noten-1": ["letters"], "noten-2": ["letters"], "noten-4": ["letters"], "noten-6": ["letters"],
    "noten-7": ["letters"], "noten-9": ["letters"], "noten-11": ["letters", "names"], "noten-13": ["letters", "names"],
    // Welle 13, Schritt 3: „Dominantseptakkord aufbauen“ mit dem Namensraster in beiden Schritten
    "dreiklang-11": ["names"],
    // geändert (Welle Kadenz, AP 6): das registrierte Paket „Kadenz“ – Stufe 3 (Terz) und 5 (Grundton der Stufe) mit
    // dem Namensraster in einem Schritt (PLAN Welle Kadenz, Abschnitt 2)
    "kadenz-3": ["names"], "kadenz-5": ["names"] };
  for (const p of PACKS) for (const l of p.levels) assert.deepEqual(levelNoteSteps(l), NOTEN_SCHRITTE[l.id] || [], l.id);
});

test("helpsHtml: level.helpTable als Funktion (ctx) => HTML; Text wie bisher; Überschrift mit „Tabelle“", () => {
  const q = probeA();
  const html = helpsHtml(LEVEL_A, q, { state: fresh() });
  assert.ok(html.includes('<div class="help-table-wrap"><table data-probe>mit Spielstand</table></div>'));
  assert.ok(helpsHtml(LEVEL_A, q).includes("<table data-probe></table>"), "ohne ctx: leeres ctx");
  assert.ok(helpsHtml({ ...LEVEL_A, helpTable: "<table>fest</table>" }, q).includes("<table>fest</table>"));
  assert.ok(!helpsHtml({ ...LEVEL_A, helpTable: () => "" }, q).includes("help-table-wrap"), "leere Tabelle: kein Rahmen");
  assert.ok(!helpsHtml({ ...LEVEL_A, helps: ["klaviatur"] }, { ...q, clef: "treble" }).includes("data-probe"), "nur mit „tabelle“");
  assert.equal(helpsTitle(LEVEL_A), "Hilfen: Tabelle");
  assert.equal(helpsTitle({ ...LEVEL_A, helpsTitle: "Hilfen: Merkspruch für die Linien" }), "Hilfen: Merkspruch für die Linien");
});

// Ersatz-DOM mit Buchstaben, Namensraster, Auswahlknöpfen und Klaviatur (Tasten aus data-semi), Fokus über ein
// Ersatz-Dokument
function noteDom() {
  const doc = { body: { isBody: true }, activeElement: null };
  doc.activeElement = doc.body;
  const marks = () => { const s = new Set(); return { set: s, add: (...c) => c.forEach((x) => s.add(x)), remove: (...c) => c.forEach((x) => s.delete(x)), toggle: (c, on) => (on ? s.add(c) : s.delete(c)), contains: (c) => s.has(c) }; };
  const attrs = () => { const a = {}; return { getAttribute: (k) => (k in a ? a[k] : null), setAttribute: (k, v) => { a[k] = v; }, removeAttribute: (k) => { delete a[k]; } }; };
  function el() {
    const e = {
      innerHTML: "", textContent: "", className: "", hidden: false, open: false, ownerDocument: doc,
      style: { props: {}, setProperty(k, v) { this.props[k] = v; }, removeProperty(k) { delete this.props[k]; } },
      classList: marks(), _html: null, _kids: [],
      focus() { doc.activeElement = e; },
      kids() {
        if (e._html !== e.innerHTML) {
          e._html = e.innerHTML;
          const btns = [...e.innerHTML.matchAll(/<button class="btn"([^>]*)>([^<]*)<\/button>/g)].map((m) => {
            const ds = {};
            for (const [, k, v] of m[1].matchAll(/data-([a-z]+)="([^"]*)"/g)) ds[k] = v;
            const b = { tagName: "BUTTON", kind: "btn", dataset: ds, textContent: m[2], classList: marks(), ...attrs(), closest() { return b; }, focus() { doc.activeElement = b; } };
            return b;
          });
          const rects = [...e.innerHTML.matchAll(/<rect[^>]*data-semi="(\d+)"/g)].map((m) => {
            const k = { tagName: "rect", kind: "rect", dataset: { semi: m[1] }, classList: marks(), ...attrs(), closest() { return k; } };
            return k;
          });
          e._kids = btns.concat(rects);
        }
        return e._kids;
      },
      contains(x) { return x === e || e.kids().includes(x); },
      querySelectorAll(sel) {
        if (sel.startsWith("rect")) return e.kids().filter((k) => k.kind === "rect");
        if (sel === ".btn[data-choice]") return e.kids().filter((k) => k.kind === "btn" && k.dataset.choice !== undefined);
        if (sel === ".btn") return e.kids().filter((k) => k.kind === "btn");
        return [];
      },
      querySelector(sel) {
        const m = sel.match(/^\.btn\[data-letter="([A-H])"\](?:\[data-acc="(-?\d)"\])?(:not\(\[data-acc\]\))?$/);
        if (!m) return null;
        return e.kids().find((k) => k.kind === "btn" && k.dataset.letter === m[1] && (m[2] !== undefined ? k.dataset.acc === m[2] : m[3] ? k.dataset.acc === undefined : true)) || null;
      },
    };
    // Wie im Browser: Jede Zuweisung an innerHTML ersetzt die Kinder, auch bei gleichem Text (Prüfung Welle 13,
    // Schritt 2 – sonst blieben gleich beschriftete Auswahlknöpfe im Ersatz-DOM dieselben und behielten den Fokus)
    let html = "";
    Object.defineProperty(e, "innerHTML", { enumerable: true, get: () => html, set(v) { html = String(v); e._html = null; } });
    return e;
  }
  const ui = { staff: el(), feedback: el(), count: el(), dots: el(), answers: el(), typed: el(), piano: el(), helps: el(), helpsBody: el(), next: el() };
  ui.next.hidden = true;
  return { ui, doc };
}

function runProbe(level, input = "letters") {
  const { ui, doc } = noteDom();
  const state = fresh(); state.input = input;
  let finished = null;
  startRound(level, ui, { state, save() {}, onFinish(res) { finished = res; } });
  const btns = () => ui.answers.querySelectorAll(".btn");
  const labels = () => btns().map((b) => b.textContent);
  const btn = (text) => { const b = btns().find((x) => x.textContent === text); assert.ok(b, `Knopf ${text}`); return b; };
  const click = (text) => { const b = btn(text); ui.answers.onclick({ target: b }); return b; };
  const key = (k) => handleKey({ key: k, preventDefault() {} });
  const rect = (semi) => ui.piano.querySelectorAll("rect").find((k) => k.dataset.semi === String(semi));
  const tap = (semi) => { const k = rect(semi); ui.piano.onclick({ target: k }); return k; };
  return { ui, doc, state, btns, labels, btn, click, key, rect, tap, next: () => { ui.next.onclick(); mock.timers.tick(SWITCH_GUARD); }, done: () => finished };
}

test("Noten-Schritt [Auswahl, Buchstaben]: Reihenfolge der Antwortbereiche, Tastatur je Schritt, Teilerfolg", () => {
  setMuted(true);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const r = runProbe(LEVEL_A);
    // Schritt 1: Auswahlknöpfe in einer Reihe, keine Zeile #pTyped, keine Klaviatur
    assert.deepEqual(r.labels(), ["1.", "2.", "3.", "4.", "5."]);
    assert.ok(r.ui.answers.classList.contains("choices") && r.ui.answers.classList.contains("short"));
    assert.equal(r.ui.answers.style.props["--cols"], 5);
    assert.equal(r.ui.answers.hidden, false); assert.equal(r.ui.piano.hidden, true); assert.equal(r.ui.typed.hidden, true);
    assert.equal(r.ui.helps.hidden, false);
    assert.ok(r.ui.helpsBody.innerHTML.includes("<table data-probe>mit Spielstand</table>"));
    // Buchstabe in einem Auswahl-Schritt wird nicht gewertet
    assert.equal(r.key("G"), false);
    assert.equal(r.state.answered, 0); assert.equal(r.btns().filter((b) => b.classList.contains("ok") || b.classList.contains("bad")).length, 0);
    // 1. Aufgabe: Ziffer 2 (richtig), dann Buchstabe G (richtig)
    assert.equal(r.key("2"), true);
    assert.equal(r.ui.feedback.textContent, "Richtig: 2. Linie.");
    assert.equal(r.key("G"), false, "gesperrt in der Pause");
    mock.timers.tick(DELAY_STEP_OK);
    assert.deepEqual(r.labels(), [...LETTERS]);
    assert.ok(!r.ui.answers.classList.contains("choices") && !r.ui.answers.classList.contains("names"));
    assert.equal(r.ui.answers.style.props["--cols"], undefined);
    assert.equal(r.ui.feedback.textContent, "Wie heißt die Note?");
    assert.equal(r.key("5"), false, "Ziffern nur im Auswahl-Schritt");
    assert.equal(r.key("G"), true);
    assert.equal(r.state.answered, 1); assert.equal(r.state.correct, 1);
    assert.equal(r.ui.feedback.textContent, keepTogether("Richtig! 2. Linie → G"));
    assert.ok(r.btn("G").classList.contains("ok"));
    assert.equal(isWaiting(), true, "Stufe mit Hilfen wartet");
    r.next();
    // 2. Aufgabe: wieder die Auswahl; Schritt 1 daneben → „Weiter zu Schritt 2“, richtiger Knopf markiert
    assert.deepEqual(r.labels(), ["1.", "2.", "3.", "4.", "5."]);
    const bad = r.click("3.");
    assert.ok(bad.classList.contains("bad")); assert.ok(r.btn("2.").classList.contains("ok"));
    assert.equal(r.ui.feedback.textContent, "Nicht ganz: 2. Linie.");
    mock.timers.tick(100000);
    assert.equal(r.ui.next.hidden, false); assert.equal(r.ui.next.textContent, NEXT_STEP);
    assert.equal(r.key("G"), false, "während des Wartens zählt kein Buchstabe");
    r.next();
    assert.deepEqual(r.labels(), [...LETTERS]);
    assert.equal(r.btns().filter((b) => b.classList.contains("ok") || b.classList.contains("bad")).length, 0, "neue Knöpfe ohne Markierung");
    r.click("G");
    assert.equal(r.state.answered, 2); assert.equal(r.state.correct, 1);
    assert.equal(r.ui.feedback.textContent, "Der Name stimmt, die Linie nicht.");
    assert.equal(r.ui.feedback.className, "feedback part");
    r.next();
    // 3. Aufgabe: Schritt 1 richtig, Schritt 2 daneben → richtige Note markiert, Auflösung
    r.click("2."); mock.timers.tick(DELAY_STEP_OK);
    const wrong = r.click("A");
    assert.ok(wrong.classList.contains("bad")); assert.ok(r.btn("G").classList.contains("ok"));
    assert.equal(r.btn("G").getAttribute("aria-label"), "G, richtig");
    assert.equal(r.ui.feedback.textContent, "Das war ein G.");
    assert.equal(r.ui.feedback.className, "feedback bad");
    r.next();
    for (let i = 3; i < ROUND_LENGTH; i++) { r.key("2"); mock.timers.tick(DELAY_STEP_OK); r.key("G"); r.next(); }
    const res = r.done();
    assert.ok(res);
    assert.equal(res.correct, 8);
    assert.deepEqual(res.log.slice(0, 3).map((e) => e.oks), [[true, true], [false, true], [true, false]]);
    assert.deepEqual(res.results.slice(0, 3), [true, false, false]);
  } finally { stop(); mock.timers.reset(); }
});

test("Noten-Schritt mit Klaviatur: nur im Noten-Schritt, richtige Taste markiert, Wechsel der Eingabe mitten in Schritt 2", () => {
  setMuted(true);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const r = runProbe(LEVEL_A, "keys");
    // Schritt 1 (Auswahl): Knöpfe sichtbar, Klaviatur verborgen, eine Taste zählt nicht
    assert.equal(r.ui.answers.hidden, false); assert.equal(r.ui.piano.hidden, true);
    r.tap(7);
    assert.equal(r.state.answered, 0); assert.equal(r.ui.feedback.textContent, "Auf welcher Linie liegt die Note?");
    r.click("2."); mock.timers.tick(DELAY_STEP_OK);
    // Schritt 2: Klaviatur statt Buchstaben
    assert.equal(r.ui.answers.hidden, true); assert.equal(r.ui.piano.hidden, false); assert.equal(r.ui.typed.hidden, true);
    const k = r.tap(7);
    assert.ok(k.classList.contains("ok"));
    assert.equal(r.state.correct, 1);
    r.next();
    // neue Aufgabe: wieder Knöpfe für Schritt 1, Klaviatur ohne Markierung und verborgen
    assert.equal(r.ui.answers.hidden, false); assert.equal(r.ui.piano.hidden, true);
    assert.deepEqual(r.labels(), ["1.", "2.", "3.", "4.", "5."]);
    assert.ok(!r.rect(7).classList.contains("ok"));
    r.click("2."); mock.timers.tick(DELAY_STEP_OK);
    // daneben auf der Klaviatur: die richtige Taste (G) grün
    const w = r.tap(9);
    assert.ok(w.classList.contains("bad")); assert.ok(r.rect(7).classList.contains("ok"));
    assert.equal(r.ui.feedback.textContent, "Das war ein G.");
    r.next();
    // Wechsel der Eingabe mitten in Schritt 2: Klaviatur → Buchstaben → Antwort per Knopf
    r.click("2."); mock.timers.tick(DELAY_STEP_OK);
    assert.equal(r.ui.piano.hidden, false);
    setInput("letters");
    assert.equal(r.ui.piano.hidden, true); assert.equal(r.ui.answers.hidden, false);
    assert.deepEqual(r.labels(), [...LETTERS]);
    r.click("G");
    assert.equal(r.state.answered, 3); assert.equal(r.state.correct, 2);
    r.next();
    // und zurück: in Schritt 1 bleibt die Auswahl sichtbar, auch mit „Klaviatur“
    setInput("keys");
    assert.equal(r.ui.answers.hidden, false); assert.equal(r.ui.piano.hidden, true);
    r.click("2."); mock.timers.tick(DELAY_STEP_OK);
    assert.equal(r.ui.piano.hidden, false); assert.equal(r.ui.answers.hidden, true);
  } finally { stop(); mock.timers.reset(); }
});

test("Noten-Schritt [Buchstaben, Namen]: Namensraster, getippter Name mit Enter, ungültiger Name zählt nicht", () => {
  setMuted(true);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const r = runProbe(LEVEL_B);
    assert.equal(r.ui.helps.hidden, true);
    // Schritt 1: Buchstaben C … H, keine Zeile #pTyped
    assert.deepEqual(r.labels(), [...LETTERS]);
    assert.ok(!r.ui.answers.classList.contains("names"));
    assert.equal(r.ui.typed.hidden, true);
    assert.equal(r.key("f"), true, "ein Buchstabe antwortet sofort");
    assert.equal(r.ui.feedback.textContent, "Richtig: F.");
    mock.timers.tick(DELAY_STEP_OK);
    // Schritt 2: Namensraster mit 21 Namen, Zeile #pTyped sichtbar
    assert.equal(r.btns().length, 21);
    assert.ok(r.ui.answers.classList.contains("names"));
    assert.equal(r.ui.typed.hidden, false);
    assert.equal(r.ui.feedback.textContent, "Und mit dem Vorzeichen?");
    // ungültiger Name: Hinweis, zählt nicht
    r.key("x"); r.key("y");
    assert.equal(r.ui.typed.textContent, typedText("xy"));
    assert.equal(r.key("Enter"), true);
    assert.equal(r.ui.typed.textContent, typedText("xy", true));
    assert.equal(r.state.answered, 0);
    r.key("Escape");
    // richtiger Name: fis + Enter
    r.key("f"); r.key("i"); r.key("s");
    assert.equal(r.ui.typed.textContent, typedText("fis"));
    r.key("Enter");
    assert.equal(r.state.answered, 1); assert.equal(r.state.correct, 1);
    const fis = r.btns().find((b) => b.dataset.letter === "F" && b.dataset.acc === "1");
    assert.ok(fis.classList.contains("ok"));
    assert.equal(r.ui.feedback.textContent, keepTogether("Richtig! F → Fis"));
    // ohne Hilfen, kurze Rückmeldung: weiter von selbst; Schritt 1 wieder mit Buchstaben, ohne #pTyped
    assert.equal(isWaiting(), false);
    mock.timers.tick(DELAY_OK);
    assert.equal(r.ui.count.textContent, "2 / 10");
    assert.deepEqual(r.labels(), [...LETTERS]);
    assert.ok(!r.ui.answers.classList.contains("names"));
    assert.equal(r.ui.typed.hidden, true); assert.equal(r.ui.typed.textContent, "");
    // Schritt 1 daneben (G) → F markiert, „Weiter zu Schritt 2“; Ges ist nicht Fis
    r.click("G");
    assert.ok(r.btn("F").classList.contains("ok"));
    assert.equal(r.ui.next.textContent, NEXT_STEP);
    r.next();
    assert.equal(r.btns().length, 21);
    r.click("Ges");
    assert.equal(r.ui.feedback.textContent, "Das war ein Fis.");
    assert.ok(r.btns().find((b) => b.dataset.letter === "F" && b.dataset.acc === "1").classList.contains("ok"));
    r.next();
    // Teilerfolg über das Raster
    r.click("E"); r.next(); r.click("Fis");
    assert.equal(r.ui.feedback.textContent, "Der Name stimmt, der Stammton nicht.");
    assert.equal(r.ui.feedback.className, "feedback part");
    assert.equal(r.state.answered, 3); assert.equal(r.state.correct, 1);
  } finally { stop(); mock.timers.reset(); }
});

test("Noten-Schritt [Buchstaben, Namen] mit Klaviatur: #pTyped nur im Schritt „names“, Tippen geht auch dort", () => {
  setMuted(true);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const r = runProbe(LEVEL_B, "keys");
    assert.equal(r.ui.piano.hidden, false); assert.equal(r.ui.answers.hidden, true); assert.equal(r.ui.typed.hidden, true);
    r.tap(5); mock.timers.tick(DELAY_STEP_OK);
    assert.equal(r.ui.piano.hidden, false); assert.equal(r.ui.typed.hidden, false);
    r.key("f"); r.key("i"); r.key("s"); r.key("Enter");
    assert.equal(r.state.correct, 1);
    mock.timers.tick(DELAY_OK);
    assert.equal(r.ui.typed.hidden, true);
    // Wechsel mitten in Schritt 2 zum Namensraster
    r.tap(5); mock.timers.tick(DELAY_STEP_OK);
    setInput("letters");
    assert.equal(r.ui.answers.hidden, false); assert.equal(r.ui.piano.hidden, true); assert.equal(r.ui.typed.hidden, false);
    assert.equal(r.btns().length, 21);
    r.click("Fis");
    assert.equal(r.state.correct, 2);
  } finally { stop(); mock.timers.reset(); }
});

test("Noten-Schritt: Fokus bleibt im Antwortbereich, wenn die Knöpfe neu entstehen", () => {
  setMuted(true);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const r = runProbe(LEVEL_A);
    // Schritt 1 richtig per Knopf (Fokus auf dem Knopf), nach der Pause entstehen neue Knöpfe
    const b = r.btn("2."); b.focus();
    r.ui.answers.onclick({ target: b });
    mock.timers.tick(DELAY_STEP_OK);
    assert.equal(r.doc.activeElement, r.ui.answers, "Fokus auf dem Antwortbereich, nicht auf <body>");
    r.key("G"); r.next();
    // mit „Weiter zu Schritt 2“ (Fokus auf dem Knopf, der verschwindet)
    r.click("3."); r.ui.next.focus(); r.next();
    assert.equal(r.doc.activeElement, r.ui.answers);
    stop();
    // Klaviatur: nach Schritt 1 geht der Fokus auf die sichtbare Klaviatur
    const k = runProbe(LEVEL_A, "keys");
    const c = k.btn("2."); c.focus();
    k.ui.answers.onclick({ target: c });
    mock.timers.tick(DELAY_STEP_OK);
    assert.equal(k.doc.activeElement, k.ui.piano);
    // ohne Fokus im Antwortbereich wird nichts fokussiert
    k.tap(7); k.next();
    k.doc.activeElement = k.doc.body;
    k.click("2."); mock.timers.tick(DELAY_STEP_OK);
    assert.equal(k.doc.activeElement, k.doc.body);
  } finally { stop(); mock.timers.reset(); }
});

test("Noten-Schritt: Fokus bleibt auch zur nächsten Aufgabe im Antwortbereich (Knöpfe entstehen neu)", () => {
  setMuted(true);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    // ohne Hilfen: nach „richtig“ geht es von selbst weiter, das Namensraster wird wieder zu C … H
    const r = runProbe(LEVEL_B);
    r.click("F"); mock.timers.tick(DELAY_STEP_OK);
    const fis = r.btn("Fis"); fis.focus();
    r.ui.answers.onclick({ target: fis });
    mock.timers.tick(DELAY_OK);
    assert.deepEqual(r.labels(), [...LETTERS]);
    assert.equal(r.doc.activeElement, r.ui.answers, "Fokus auf dem Antwortbereich, nicht auf <body>");
    // mit Hilfen: Fokus auf dem Buchstaben, weiter mit Enter (der Fokus liegt nicht auf „Nächste Aufgabe“)
    stop();
    const a = runProbe(LEVEL_A);
    a.key("2"); mock.timers.tick(DELAY_STEP_OK);
    const g = a.btn("G"); g.focus();
    a.ui.answers.onclick({ target: g });
    assert.equal(a.key("Enter"), true);
    assert.deepEqual(a.labels(), ["1.", "2.", "3.", "4.", "5."]);
    assert.equal(a.doc.activeElement, a.ui.answers);
    // ohne Fokus im Antwortbereich wird nichts fokussiert
    a.doc.activeElement = a.doc.body;
    a.key("2"); mock.timers.tick(DELAY_STEP_OK); a.key("G"); a.key("Enter");
    assert.equal(a.doc.activeElement, a.doc.body);
  } finally { stop(); mock.timers.reset(); }
});

test("Bestehende Stufen mit Buchstaben: der Fokus bleibt zur nächsten Aufgabe auf dem Knopf (nichts entsteht neu)", () => {
  setMuted(true);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const level = { id: "probe-c", no: 3, title: "Probe C", input: "letters",
      question: () => ({ svg: "<svg></svg>", note: N("G", 4), statKey: "probe:g", display: "G", reveal: "Das war ein G." }),
      check: (q, v) => (typeof v === "number" ? v === 7 : v.letter === "G") };
    const r = runProbe(level);
    const g = r.btn("G"); g.focus();
    r.ui.answers.onclick({ target: g });
    mock.timers.tick(DELAY_OK);
    assert.equal(r.ui.count.textContent, "2 / 10");
    assert.equal(r.doc.activeElement, g);
  } finally { stop(); mock.timers.reset(); }
});

test("Gemischte Runden: Stufen ohne Hilfen haben keine Schritte mit Noteneingabe", () => {
  for (const p of PACKS) for (const l of p.levels) {
    if (hasHelps(l)) continue;
    let prev = null; const round = [];
    for (let i = 0; i < 200; i++) {
      prev = l.question(prev, { notes: {}, round });
      round.push(prev);
      assert.ok(!(prev.steps || []).some((s) => NOTE_STEPS.includes(s.note)), l.id);
    }
  }
});

// Korrektur nach der Prüfung Welle 12 (J-B2): Wer „Weiter zu Schritt 2“ oder „Nächste Aufgabe“ doppelt tippt, trifft
// mit dem zweiten Tipp den Antwortbereich, der darunter neu erscheint. SWITCH_GUARD lang zählt dort keine Antwort –
// weder Knopf noch Taste der Klaviatur noch Tastatur; danach wie gewohnt. Gemessen wurde mit 80 und 250 ms Abstand.
test("Doppeltipp: nach „Weiter zu Schritt 2“ und „Nächste Aufgabe“ zählt SWITCH_GUARD lang keine Antwort (Knopf, Klaviatur, Tastatur)", () => {
  setMuted(true);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    assert.ok(SWITCH_GUARD >= 350 && SWITCH_GUARD <= 400, "etwa 350–400 ms");
    const lv = (id) => noten.levels.find((l) => l.id === id);
    const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, H: 11 };
    const wrongLetter = (a) => LETTERS.find((x) => x !== a.letter);
    const marked = (r) => r.btns().concat(r.ui.piano.querySelectorAll("rect")).some((b) => b.classList.contains("ok") || b.classList.contains("bad"));
    const press = (r, a) => {
      const b = r.btns().find((x) => x.dataset.letter === a.letter && (x.dataset.acc === undefined || x.dataset.acc === String(a.acc || 0)));
      assert.ok(b, `Knopf ${a.letter} ${a.acc}`);
      r.ui.answers.onclick({ target: b });
    };
    // (a) Namensraster: Vorzeichen-Stufen 11 und 13, Eingabe „Namen“
    for (const id of ["noten-11", "noten-13"]) for (const gap of [80, 250]) {
      const r = runProbe(lv(id));
      const q = currentQuestion();
      press(r, { letter: wrongLetter(q.steps[0].answer), acc: 0 });
      assert.equal(r.ui.next.hidden, false); assert.equal(r.ui.next.textContent, NEXT_STEP);
      r.ui.next.onclick(); mock.timers.tick(gap);
      assert.equal(r.btns().length, 21, `${id}: Schritt 2 mit Namensraster`);
      press(r, q.steps[1].answer);
      assert.equal(r.state.answered, 0, `${id}, ${gap} ms: Schritt 2 nicht beantwortet`);
      assert.equal(r.ui.feedback.textContent, q.steps[1].prompt, `${id}, ${gap} ms: Frage von Schritt 2 steht noch da`);
      assert.equal(marked(r), false);
      // auch getippt nicht
      assert.equal(r.key("Enter"), false);
      mock.timers.tick(SWITCH_GUARD - gap);
      press(r, q.steps[1].answer);
      assert.equal(r.state.answered, 1, `${id}: nach der Sperre zählt die Antwort`);
      // „Nächste Aufgabe“ doppelt: Schritt 1 der nächsten Aufgabe bleibt offen
      assert.equal(isWaiting(), true);
      r.ui.next.onclick(); mock.timers.tick(gap);
      assert.equal(r.ui.count.textContent, "2 / 10");
      const q2 = currentQuestion();
      press(r, { letter: wrongLetter(q2.steps[0].answer), acc: 0 });
      assert.equal(r.ui.feedback.textContent, q2.steps[0].prompt, `${id}, ${gap} ms: Schritt 1 der nächsten Aufgabe offen`);
      assert.equal(r.ui.next.hidden, true); assert.equal(marked(r), false);
      mock.timers.tick(SWITCH_GUARD - gap);
      press(r, q2.steps[0].answer);
      assert.equal(r.ui.feedback.className, "feedback ok");
      stop();
    }
    // (b) Klaviatur: Stufe 4 (beide Schritte mit Noten), Stufe 1 (Schritt 2 mit Noten)
    for (const gap of [80, 250]) {
      const r = runProbe(lv("noten-4"), "keys");
      const q = currentQuestion();
      assert.equal(r.ui.piano.hidden, false);
      r.tap(SEMI[wrongLetter(q.steps[0].answer)]);
      r.ui.next.onclick(); mock.timers.tick(gap);
      r.tap(SEMI[q.steps[1].answer.letter]);
      assert.equal(r.state.answered, 0, `noten-4, ${gap} ms: Taste in Schritt 2 zählt nicht`);
      assert.equal(marked(r), false);
      mock.timers.tick(SWITCH_GUARD - gap);
      r.tap(SEMI[q.steps[1].answer.letter]);
      assert.equal(r.state.answered, 1);
      r.ui.next.onclick(); mock.timers.tick(gap);
      const q2 = currentQuestion();
      r.tap(SEMI[wrongLetter(q2.steps[0].answer)]);
      assert.equal(r.ui.feedback.textContent, q2.steps[0].prompt, `noten-4, ${gap} ms: Schritt 1 der nächsten Aufgabe offen`);
      mock.timers.tick(SWITCH_GUARD - gap);
      // (c) Tastatur: Enter geht weiter, ein Buchstabe gleich danach zählt nicht
      r.tap(SEMI[wrongLetter(q2.steps[0].answer)]);
      assert.equal(r.key("Enter"), true);
      mock.timers.tick(gap);
      assert.equal(r.key(q2.steps[1].answer.letter.toLowerCase()), false, `noten-4, ${gap} ms: Taste nach Enter zählt nicht`);
      assert.equal(r.state.answered, 1);
      mock.timers.tick(SWITCH_GUARD - gap);
      assert.equal(r.key(q2.steps[1].answer.letter.toLowerCase()), true);
      assert.equal(r.state.answered, 2);
      stop();
      const s = runProbe(lv("noten-1"), "keys");
      const p = currentQuestion();
      s.click(p.steps[0].choices.find((c) => c !== p.steps[0].answer));
      s.ui.next.onclick(); mock.timers.tick(gap);
      assert.equal(s.ui.piano.hidden, false, "Schritt 2: Klaviatur");
      s.tap(SEMI[p.steps[1].answer.letter]);
      assert.equal(s.state.answered, 0, `noten-1, ${gap} ms: Taste in Schritt 2 zählt nicht`);
      stop();
    }
  } finally { stop(); mock.timers.reset(); }
});

// Korrektur nach der Prüfung Welle 12 (J-B1): „Nächste Aufgabe“ bzw. „Weiter zu Schritt 2“ rückt ins Bild, wenn der
// Knopf unter dem Fensterrand oder hinter dem unteren Menü läge; steht er ganz im Bild, rollt nichts
test("revealNext: rollt nur, wenn der Knopf nicht ganz zu sehen ist; „Bewegung reduzieren“ ohne Bewegung", () => {
  const make = ({ top, bottom, cover = null, reduce = false, h = 640 }) => {
    const calls = [];
    const el = { getBoundingClientRect: () => ({ top, bottom, left: 10, width: 300 }), scrollIntoView: (o) => calls.push(o), contains: (x) => x === el };
    el.ownerDocument = {
      defaultView: { innerHeight: h, getComputedStyle: () => ({}), matchMedia: (q) => ({ matches: reduce && q.includes("reduce") }) },
      elementFromPoint: (x, y) => (cover && y >= cover ? { menu: true } : el),
    };
    return { el, calls };
  };
  let p = make({ top: 460, bottom: 505, cover: 580 });
  assert.equal(revealNext(p.el), false); assert.equal(p.calls.length, 0, "ganz im Bild: nichts");
  p = make({ top: 628, bottom: 673, cover: 580 });
  assert.equal(revealNext(p.el), true); assert.deepEqual(p.calls, [{ block: "nearest", behavior: "smooth" }], "unter dem Rand");
  p = make({ top: 560, bottom: 605, cover: 580 });
  assert.equal(revealNext(p.el), true, "Unterkante hinter dem Menü");
  p = make({ top: 663.3, bottom: 708.45, cover: 708.3, h: 768 });
  assert.equal(revealNext(p.el), false, "Bruchteil eines Pixels am Menü zählt nicht");
  p = make({ top: 628, bottom: 673, cover: 580, reduce: true });
  revealNext(p.el); assert.deepEqual(p.calls, [{ block: "nearest", behavior: "auto" }], "Bewegung reduzieren");
  p = make({ top: -20, bottom: 25 });
  assert.equal(revealNext(p.el), true, "über dem oberen Rand");
  assert.equal(revealNext(null), false); assert.equal(revealNext({}), false, "ohne DOM (Tests): nichts");
});

test("revealNext wird aufgerufen, wenn „Weiter zu Schritt 2“ bzw. „Nächste Aufgabe“ erscheint; style.css mit Abstand zum Menü", () => {
  setMuted(true);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const r = runProbe(noten.levels.find((l) => l.id === "noten-11"));
    const calls = [];
    // Knopf liegt unter dem Fensterrand (wie bei 320 × 640): jedes Erscheinen rollt ihn ins Bild
    r.doc.defaultView = { innerHeight: 640, getComputedStyle: () => ({}), matchMedia: () => ({ matches: false }) };
    Object.assign(r.ui.next, { getBoundingClientRect: () => ({ top: 628, bottom: 673, left: 10, width: 300 }), scrollIntoView: (o) => calls.push([r.ui.next.textContent, o.block]) });
    const q = currentQuestion();
    const press = (a) => r.ui.answers.onclick({ target: r.btns().find((x) => x.dataset.letter === a.letter && (x.dataset.acc === undefined || x.dataset.acc === String(a.acc || 0))) });
    press({ letter: LETTERS.find((x) => x !== q.steps[0].answer.letter), acc: 0 });
    assert.deepEqual(calls, [[NEXT_STEP, "nearest"]]);
    r.next();
    press(q.steps[1].answer);
    assert.deepEqual(calls[1], [DEMO_NEXT, "nearest"]);
    assert.equal(r.doc.activeElement, r.doc.body, "der Fokus bleibt, wo er war");
  } finally { stop(); mock.timers.reset(); }
  const css = readFileSync(new URL("../css/style.css", import.meta.url), "utf8");
  assert.match(css, /#pNext \{ scroll-margin-bottom: calc\(\d+px \+ env\(safe-area-inset-bottom, 0px\)\); \}/);
});

// Korrektur nach der Prüfung Welle 12 (W-B2): Zweischrittige Aufgaben tragen keine Antwortzeit in die Notenkarte ein –
// sonst hieße eine fehlerfrei, aber in 4,4 s (zwei Antworten mit Pause) gelöste Note „langsam“
test("Zeit je Note: zweischrittige Aufgaben ohne Zeit (nie „langsam“), einschrittige mit Zeit", () => {
  setMuted(true);
  mock.timers.enable({ apis: ["setTimeout"] });
  let now = 0;
  const clock = mock.method(performance, "now", () => now);
  try {
    const lv = (id) => noten.levels.find((l) => l.id === id);
    const r = runProbe(lv("noten-1"));
    for (let i = 0; i < 6; i++) {
      const q = currentQuestion();
      now += 1500; r.click(q.steps[0].answer);
      mock.timers.tick(DELAY_STEP_OK); now += DELAY_STEP_OK;
      now += 2200;
      r.ui.answers.onclick({ target: r.btns().find((b) => b.dataset.letter === q.steps[1].answer.letter) });
      assert.equal(r.ui.feedback.className, "feedback ok");
      const e = r.state.notes[q.statKey];
      assert.ok(e && e.ok >= 1, "richtig gezählt");
      assert.equal(e.timed, 0, `${q.statKey}: keine Zeit`); assert.deepEqual(e.hsec, []);
      assert.notEqual(adaptStatus(e), "langsam");
      r.next();
    }
    stop();
    // einschrittig (Noten lesen 3, ohne Hilfen): die Zeit zählt wie bisher
    const s = runProbe(lv("noten-3"));
    const q = currentQuestion();
    assert.ok(!q.steps);
    now += 4400; s.key(q.answer.letter.toLowerCase());
    assert.equal(s.state.notes[q.statKey].timed, 1);
    assert.deepEqual(s.state.notes[q.statKey].hsec, [4.4]);
  } finally { clock.mock.restore(); stop(); mock.timers.reset(); }
});

// Welle 13, Schritt 0: Notenzeile je Denkschritt (q.steps[i].svg). Probe-Stufe mit Auswahlknöpfen in beiden Schritten
const { stepSvg } = await import("../src/engine.js");
const SVG_A = "<svg>Akkord</svg>", SVG_B = "<svg>Akkord und Schichtung</svg>", SVG_R = "<svg>Auflösung</svg>";
const probeSvg = ({ step2Svg = SVG_B, revealSvg } = {}) => ({
  svg: SVG_A, ...(revealSvg ? { revealSvg } : {}),
  steps: [
    { prompt: "Probe: Schritt 1?", choices: ["eins", "zwei"], answer: "eins", ok: "Richtig: eins.", bad: "Nicht ganz: eins." },
    { prompt: "Eins: Schritt 2?", choices: ["drei", "vier"], answer: "drei", ...(step2Svg ? { svg: step2Svg } : {}) },
  ],
  display: "eins → drei", reveal: "Richtig wäre: drei.", partial: "Schritt 2 stimmt, Schritt 1 nicht.",
});
const svgLevel = (opts) => ({ id: "probe-svg", no: 1, title: "Probe Notenzeile", input: "choices", twoSteps: true, helps: ["tabelle"], helpTable: "<table></table>",
  question: () => probeSvg(opts), check: () => false });

test("stepSvg: Zeile des letzten Schritts bis i mit eigenem svg, sonst q.svg; revealedSvg mit Schritt", () => {
  assert.equal(stepSvg({ svg: SVG_A }), SVG_A);
  assert.equal(stepSvg({ svg: SVG_A }, 1), SVG_A);
  const ohne = probeSvg({ step2Svg: null });
  assert.equal(stepSvg(ohne, 0), SVG_A); assert.equal(stepSvg(ohne, 1), SVG_A);
  const mit = probeSvg();
  assert.equal(stepSvg(mit, 0), SVG_A); assert.equal(stepSvg(mit, 1), SVG_B);
  // über die Zahl der Schritte hinaus: der letzte Schritt
  assert.equal(stepSvg(mit, 5), SVG_B);
  // ein Schritt 1 mit eigener Zeile gilt schon ab der Frage
  assert.equal(stepSvg({ svg: SVG_A, steps: [{ svg: SVG_B }, {}] }, 0), SVG_B);
  assert.equal(stepSvg({ svg: SVG_A, steps: [{ svg: SVG_B }, {}] }, 1), SVG_B);
  // revealedSvg: revealSvg gewinnt, sonst die Zeile des Schritts; ohne Schritt wie bisher q.svg
  assert.equal(revealedSvg(mit), SVG_A);
  assert.equal(revealedSvg(mit, 1), SVG_B);
  assert.equal(revealedSvg(probeSvg({ revealSvg: SVG_R }), 1), SVG_R);
  assert.equal(revealedSvg({ ...mit, revealSvg: "" }, 1), SVG_B);
});

test("Ablauf Notenzeile je Schritt: nach Schritt 1 richtig ersetzt svg von Schritt 2 die Zeile, sie bleibt nach der Antwort", () => {
  setMuted(true);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const r = runProbe(svgLevel());
    assert.equal(r.ui.staff.innerHTML, SVG_A);
    r.click("eins");
    assert.equal(r.ui.feedback.textContent, "Richtig: eins.");
    assert.equal(r.ui.staff.innerHTML, SVG_A, "in der Pause noch die alte Zeile");
    mock.timers.tick(DELAY_STEP_OK);
    assert.equal(r.ui.staff.innerHTML, SVG_B);
    assert.equal(r.ui.feedback.textContent, "Eins: Schritt 2?");
    assert.deepEqual(r.labels(), ["drei", "vier"]);
    r.click("drei");
    assert.equal(r.state.correct, 1);
    assert.equal(r.ui.staff.innerHTML, SVG_B, "ohne revealSvg bleibt die Zeile des Schritts");
    assert.equal(isWaiting(), true);
    // nächste Aufgabe: wieder die Zeile von Schritt 1
    r.next();
    assert.equal(r.ui.staff.innerHTML, SVG_A);
    assert.deepEqual(r.labels(), ["eins", "zwei"]);
  } finally { stop(); mock.timers.reset(); }
});

test("Ablauf Notenzeile je Schritt: nach Schritt 1 daneben erst mit „Weiter zu Schritt 2“, Teilerfolg ohne Färbung", () => {
  setMuted(true);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const r = runProbe(svgLevel());
    r.click("zwei");
    assert.equal(r.ui.feedback.textContent, "Nicht ganz: eins.");
    assert.equal(r.ui.next.hidden, false); assert.equal(r.ui.next.textContent, NEXT_STEP);
    mock.timers.tick(5000);
    assert.equal(r.ui.staff.innerHTML, SVG_A, "ohne Weiter kein Wechsel");
    r.next();
    assert.equal(r.ui.staff.innerHTML, SVG_B);
    r.click("drei");
    assert.equal(r.ui.feedback.textContent, "Schritt 2 stimmt, Schritt 1 nicht.");
    assert.equal(r.ui.staff.innerHTML, SVG_B);
    assert.equal(r.state.correct, 0); assert.equal(r.state.answered, 1);
  } finally { stop(); mock.timers.reset(); }
});

test("Ablauf Notenzeile je Schritt: ohne svg im Schritt bleibt die Zeile, revealSvg gewinnt nach der letzten Antwort", () => {
  setMuted(true);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    // ohne svg in den Schritten: wie bisher
    const a = runProbe(svgLevel({ step2Svg: null }));
    a.click("eins"); mock.timers.tick(DELAY_STEP_OK);
    assert.equal(a.ui.staff.innerHTML, SVG_A);
    a.click("vier");
    assert.equal(a.ui.staff.innerHTML, SVG_A);
    assert.equal(a.ui.feedback.textContent, "Richtig wäre: drei.");
    stop();
    // revealSvg gewinnt über die Zeile von Schritt 2, bei richtig und bei daneben
    for (const [eins, zwei] of [["eins", "drei"], ["eins", "vier"], ["zwei", "drei"]]) {
      const b = runProbe(svgLevel({ revealSvg: SVG_R }));
      b.click(eins);
      if (eins === "eins") mock.timers.tick(DELAY_STEP_OK); else b.next();
      assert.equal(b.ui.staff.innerHTML, SVG_B);
      b.click(zwei);
      assert.equal(b.ui.staff.innerHTML, SVG_R, `${eins}/${zwei}`);
      b.next();
      assert.equal(b.ui.staff.innerHTML, SVG_A);
      stop();
    }
  } finally { stop(); mock.timers.reset(); }
});

// Prüfung Schritt 0: Die Zeile eines ersten Schritts gilt schon beim Erscheinen der Aufgabe (showQuestion über stepSvg)
test("Ablauf Notenzeile je Schritt: svg im ersten Schritt steht ab der Frage und bleibt bis zur nächsten Aufgabe", () => {
  setMuted(true);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const frage = () => { const q = probeSvg({ step2Svg: null }); q.steps[0].svg = SVG_B; return q; };
    const r = runProbe({ ...svgLevel(), question: frage });
    assert.equal(r.ui.staff.innerHTML, SVG_B, "nicht q.svg");
    r.click("eins"); mock.timers.tick(DELAY_STEP_OK);
    assert.equal(r.ui.staff.innerHTML, SVG_B, "Schritt 2 ohne eigene Zeile: die von Schritt 1 bleibt");
    r.click("vier");
    assert.equal(r.ui.staff.innerHTML, SVG_B, "nach der Antwort nicht zurück auf q.svg");
    r.next();
    assert.equal(r.ui.staff.innerHTML, SVG_B);
    assert.deepEqual(r.labels(), ["eins", "zwei"]);
  } finally { stop(); mock.timers.reset(); }
});

// Prüfung Welle 13, Schritt 2 (B-Befund der Browserprüfung, alle Stufen mit Auswahlknöpfen): Die Knöpfe entstehen bei
// jedem Schrittwechsel und zu jeder neuen Aufgabe neu. Lag der Fokus auf einem Antwortknopf (Tab + Enter), fiel er auf
// <body> – Tab begann wieder am Seitenanfang. Er geht jetzt wie bei den Noten-Schritten auf den Antwortbereich.
const wahlFrage = () => ({
  svg: "<svg></svg>", statKey: "probe:wahl", display: "eins → drei", prompt: "Schritt 1?", reveal: "Richtig wäre: eins, drei.", partial: "Fast.",
  steps: [
    { prompt: "Schritt 1?", choices: ["eins", "zwei"], answer: "eins", ok: "Richtig: eins.", bad: "Nicht ganz: eins." },
    { prompt: "Schritt 2?", choices: ["drei", "vier"], answer: "drei" },
  ],
});
const WAHL_2 = { id: "probe-wahl-2", no: 1, title: "Probe Wahl 2", input: "choices", twoSteps: true, helps: ["tabelle"], helpTable: "<table></table>",
  question: wahlFrage, check: () => false };
const WAHL_1 = { id: "probe-wahl-1", no: 2, title: "Probe Wahl 1", input: "choices", autoNext: false,
  question: () => ({ svg: "<svg></svg>", statKey: "probe:wahl1", prompt: "Welche?", choices: ["ja", "nein"], answer: "ja", display: "ja", reveal: "Richtig wäre: ja." }),
  check: (q, v) => v === q.answer };

test("Auswahlknöpfe: Fokus bleibt beim Schrittwechsel und zur nächsten Aufgabe im Antwortbereich, nicht auf <body>", () => {
  setMuted(true);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const mitFokus = (r, text) => { const b = r.btn(text); b.focus(); r.ui.answers.onclick({ target: b }); return b; };
    const enter = (r) => { assert.equal(r.key("Enter"), true); mock.timers.tick(SWITCH_GUARD); };
    // zwei Schritte: Schritt 1 richtig, nach der Pause stehen die Knöpfe von Schritt 2 da
    const r = runProbe(WAHL_2);
    mitFokus(r, "eins"); mock.timers.tick(DELAY_STEP_OK);
    assert.deepEqual(r.labels(), ["drei", "vier"]);
    assert.equal(r.doc.activeElement, r.ui.answers, "Schrittwechsel nach „richtig“");
    // Schritt 2 beantwortet, weiter mit Enter (der Fokus liegt auf dem Antwortknopf, nicht auf „Nächste Aufgabe“)
    mitFokus(r, "drei"); enter(r);
    assert.equal(r.ui.count.textContent, "2 / 10"); assert.deepEqual(r.labels(), ["eins", "zwei"]);
    assert.equal(r.doc.activeElement, r.ui.answers, "nächste Aufgabe");
    // Schritt 1 daneben, „Weiter zu Schritt 2“ mit Enter
    mitFokus(r, "zwei"); enter(r);
    assert.deepEqual(r.labels(), ["drei", "vier"]);
    assert.equal(r.doc.activeElement, r.ui.answers, "Schrittwechsel nach „daneben“");
    // ohne Fokus im Antwortbereich (Maus ohne Fokus, Tippen, Ziffern): nichts wird fokussiert
    r.doc.activeElement = r.doc.body;
    r.click("vier"); enter(r); r.click("eins"); mock.timers.tick(DELAY_STEP_OK); r.click("drei"); enter(r);
    assert.equal(r.ui.count.textContent, "4 / 10");
    assert.equal(r.doc.activeElement, r.doc.body);
    stop();
    // ein Schritt: zur nächsten Aufgabe (richtig und daneben)
    const e = runProbe(WAHL_1);
    mitFokus(e, "ja"); enter(e);
    assert.equal(e.ui.count.textContent, "2 / 10");
    assert.equal(e.doc.activeElement, e.ui.answers, "einschrittig, nach „richtig“");
    mitFokus(e, "nein"); enter(e);
    assert.equal(e.doc.activeElement, e.ui.answers, "einschrittig, nach „daneben“");
    e.doc.activeElement = e.doc.body;
    e.click("ja"); enter(e);
    assert.equal(e.doc.activeElement, e.doc.body);
    stop();
    // echte Stufen: jede Stufe aller Pakete, deren erste Aufgabe mit Auswahlknöpfen beginnt – drei Aufgaben lang
    // liegt der Fokus nach jedem Neuaufbau der Knöpfe im Antwortbereich
    let stufen = 0;
    for (const p of PACKS) for (const level of p.levels) {
      if (level.input !== "choices") continue;
      stufen++;
      const x = runProbe(level);
      for (let n = 0; n < 6 && x.ui.count.textContent !== "4 / 10"; n++) {
        const vorher = x.btns();
        assert.ok(vorher.length >= 2, level.id);
        vorher[0].focus(); x.ui.answers.onclick({ target: vorher[0] });
        // weiter: von selbst (Pause) oder mit Enter, bis neue Knöpfe dastehen
        if (x.ui.next.hidden) mock.timers.tick(Math.max(DELAY_STEP_OK, DELAY_OK));
        if (!x.ui.next.hidden) enter(x);
        assert.ok(!x.btns().includes(vorher[0]), `${level.id}: die Knöpfe sind neu entstanden`);
        assert.equal(x.doc.activeElement, x.ui.answers, `${level.id}: Fokus im Antwortbereich`);
      }
      stop();
    }
    assert.ok(stufen >= 20, "Stufen mit Auswahlknöpfen in allen Paketen");
  } finally { stop(); mock.timers.reset(); }
});

/* ---------- Welle 13, Schritt 4: Oktaven und Ausschnitt der Hilfe-Klaviatur (q.helpOctaves, q.helpFit) ---------- */

import { helpOctaves, helpFit, HELP_OCTAVES } from "../src/engine.js";
import { pianoSvg } from "../src/staff.js";
import { vorrat as dkVorrat, d7 as dkD7 } from "../src/packs/dreiklang-kern.js";
import { VZ_WERTE } from "../src/klasse.js";

// Tasten der Hilfe-Klaviatur: MIDI-Nummern aller sichtbaren Tasten, markierte Tasten, Zahl der weißen Tasten
const tastenVon = (html) => {
  const keys = html.slice(html.indexOf('<div class="help-keys">'), html.indexOf("</svg>"));
  return {
    alle: new Set([...keys.matchAll(/class="[wb]key[^"]*" data-midi="(\d+)"/g)].map((m) => +m[1])),
    mark: [...keys.matchAll(/class="[wb]key mark" data-midi="(\d+)"/g)].map((m) => +m[1]),
    weiss: (keys.match(/class="wkey/g) || []).length,
  };
};

test("helpOctaves, helpFit: ohne die Felder wie bisher (zwei Oktaven, Ausschnitt ab zwei markierten Tönen)", () => {
  assert.equal(HELP_OCTAVES, 2);
  for (const v of [undefined, null, 0, 5, 2.5, "3", -1]) assert.equal(helpOctaves({ helpOctaves: v }), 2, String(v));
  for (const v of [1, 2, 3, 4]) assert.equal(helpOctaves({ helpOctaves: v }), v);
  assert.equal(helpFit({}, [60]), null);
  assert.deepEqual(helpFit({}, [60, 64]), [60, 64]);
  assert.deepEqual(helpFit({ helpFit: [] }, [60, 64]), [60, 64], "leere Liste zählt nicht");
  assert.deepEqual(helpFit({ helpFit: [N("A", 3, -1), 75] }, [56]), [56, 75], "Töne oder MIDI-Nummern");
  // ohne die Felder genau das HTML von vorher (Aufruf wie vor Schritt 4)
  const level = { helps: ["klaviatur"] };
  for (const q of [{ clef: "treble", helpMarks: [N("C", 4)] }, { clef: "bass", helpMarks: [N("E", 2), N("C", 3)] }, { clef: "treble", helpFrom: 48, helpMarks: [] }]) {
    const marks = q.helpMarks.map(midi);
    const alt = `<div class="help-grid"><div class="help-keys">${pianoSvg({ from: helpFrom(q), octaves: 2, marks, interactive: false, fit: marks.length > 1 ? marks : null })}</div></div>`;
    assert.equal(helpsHtml(level, q), alt);
  }
});

test("q.helpOctaves und q.helpFit: drei Oktaven ab C, sichtbar nur der Ausschnitt (je eine weiße Taste Rand)", () => {
  const level = { helps: ["klaviatur"] };
  // As-Dur im Violinschlüssel: Klaviatur ab c (48), Grundton as (56), Septime des'' (56 + 17 = 73) – über zwei Oktaven
  const q = { clef: "treble", helpFrom: 48, helpMarks: [N("A", 3, -1)], helpOctaves: 3, helpFit: [56, 73] };
  const t = tastenVon(helpsHtml(level, q));
  assert.deepEqual(t.mark, [56]);
  for (const m of [56, 63, 67, 70, 73]) assert.ok(t.alle.has(m), `${m} sichtbar`);
  assert.ok(!t.alle.has(52) && !t.alle.has(77), "nur der Ausschnitt: f (53) bis e'' (76)");
  assert.equal(t.weiss, 14);
  // ohne helpOctaves reicht dieselbe Klaviatur nur bis c'' (72): die Septime fehlte
  assert.ok(!tastenVon(helpsHtml(level, { ...q, helpOctaves: undefined })).alle.has(73));
});

// Die Zeile, die der Koordinator beim Zusammenführen in `bauen` von src/packs/dreiklang.js einsetzt (Bericht Schritt 4):
// helpOctaves: 3, helpFit: [midi(ton), midi(ton) + 17] – V. Stufe 7 Halbtöne über dem Grundton der Tonart, darüber
// 4 + 3 + 3, die Septime also 17 Halbtöne über ihm (PLAN Welle 13, Abschnitt 3). Solange die Zeile fehlt, setzt der Test
// die Felder selbst; ist sie eingesetzt, muss sie genau diese Felder liefern.
const ZEILE_11 = (ton) => ({ helpOctaves: 3, helpFit: [midi(ton), midi(ton) + 17] });
const mitZeile11 = (q) => {
  const z = ZEILE_11(q.helpMarks[0]);
  if (q.helpFit !== undefined || q.helpOctaves !== undefined) {
    assert.deepEqual({ helpOctaves: q.helpOctaves, helpFit: helpFit(q, []) }, z, "eingesetzte Zeile wie im Bericht");
    return q;
  }
  return { ...q, ...z };
};

test("Hilfe-Klaviatur der Dreiklänge: jede Aufgabe der Stufen 1, 3, 11, 13 bei jedem vz zeigt alle Töne des Akkords, auch den gesuchten", () => {
  const L = Object.fromEntries(dreiklang.levels.map((l) => [l.no, l]));
  const zug = (vz, i, n) => { let c = 0; return { state: { ...fresh(), klasse: { jahrgang: 7, zweig: null, dran: { dreiklang: 14 }, ...(vz === 4 ? {} : { vz }) } }, rand: () => (c++ === 0 ? (i + 0.5) / n : 0.37) }; };
  let n11 = 0, aussen = 0;
  for (const no of [1, 3, 11, 13]) for (const vz of VZ_WERTE) {
    const items = dkVorrat(no, vz);
    items.forEach((it, i) => {
      let q = L[no].question(null, zug(vz, i, items.length));
      assert.equal(q.item.key, it.key, "der erste Zug wählt den Eintrag");
      const name = `${L[no].id} vz ${vz} ${it.key} ${q.clef}`;
      if (no !== 11) {
        // 1, 3, 13: alle Töne stehen in der Zeile und sind markiert; die Klaviatur zeigt ihren Ausschnitt
        const t = tastenVon(helpsHtml(L[no], q));
        const ton = it.notes.map(midi);
        for (const m of ton) assert.ok(t.alle.has(m), `${name}: ${m} sichtbar`);
        assert.deepEqual([...new Set(t.mark)].sort((a, b) => a - b), [...new Set(ton)].sort((a, b) => a - b), `${name}: genau die Töne der Zeile markiert`);
        return;
      }
      n11++;
      const roh = tastenVon(helpsHtml(L[no], { ...q, helpOctaves: undefined, helpFit: undefined })), T = midi(q.helpMarks[0]);
      if (![7, 11, 14, 17].every((d) => roh.alle.has(T + d))) aussen++;
      q = mitZeile11(q);
      const t = tastenVon(helpsHtml(L[no], q));
      // markiert ist nur der Grundton der Tonart (vor der Antwort keine Markierung der Lösung)
      assert.deepEqual(t.mark, [T], `${name}: nur der Grundton markiert`);
      assert.equal(gName(q.helpMarks[0]), gName(it.k.tonic), name);
      // der Dominantseptakkord, vom Grundton der Tonart aus gezählt: V. Stufe (+7), große Terz, kleine Terz, kleine Terz
      const akk = [7, 11, 14, 17].map((d) => T + d);
      for (const m of [T, ...akk]) assert.ok(t.alle.has(m), `${name}: ${m} sichtbar`);
      // … und das sind die Töne von d7 (Tonklassen), die Septime ist die gesuchte Antwort
      assert.deepEqual(akk.map((m) => m % 12), dkD7(it.k).map((n) => ((midi(n) % 12) + 12) % 12), name);
      assert.equal(akk[3] % 12, ((midi(q.note) % 12) + 12) % 12, `${name}: die gesuchte Septime liegt auf der Klaviatur`);
      // größere Tasten als vorher (15 weiße Tasten): Ausschnitt mit 12 bis 14 weißen Tasten (Grundton bis Septime sind
      // immer elf Stammtöne, dazu je eine weiße Taste Rand, bei schwarzen Endtasten eine mehr)
      assert.ok(t.weiss >= 12 && t.weiss <= 14, `${name}: ${t.weiss} weiße Tasten`);
    });
  }
  assert.equal(n11, VZ_WERTE.reduce((s, vz) => s + dkVorrat(11, vz).length, 0));
  // Gegenprobe: ohne die Zeile lag der Akkord in vielen Aufgaben teils außerhalb (As-, A-, B-, H-, Ces-Dur)
  assert.ok(aussen > 0, "ohne die Zeile fehlten Töne");
});

/* ---------- Welle 14, AP 1: Hör-Baukasten (PLAN Welle 14, Abschnitt 6) ---------- */
import { hearOf, hearEvents, hearChanged, hearMs, parsePlayAttr, playAttrQuestion, isHearKey, isHear, isHearLocked,
  HEAR_GAP, HEAR_DUR, HEAR_CHORD_MS, HEAR_LEAD, HEAR_AGAIN, HEAR_AGAIN_ARIA, HEAR_FIRST, HEAR_FIRST_ARIA, MUTED_TEXT, WAIT_TEXT } from "../src/engine.js";
import { unlock, activeCount, stopAll, CHORD_RING, TONE_VOL, PULSE_BAR, scheduleLength } from "../src/audio.js";

const near = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-9, `${msg || ""} ${a} ≠ ${b}`);
const c4 = N("C", 4), d4 = N("D", 4), e4 = N("E", 4), g4 = N("G", 4), a4 = N("A", 4);

test("Hören: Konstanten wie im Plan (Startwerte)", () => {
  assert.equal(HEAR_GAP, 900); assert.equal(HEAR_DUR, 0.8); assert.equal(HEAR_CHORD_MS, 1600); assert.equal(HEAR_LEAD, 0.05);
  assert.equal(PULSE_BAR, 4);
});

test("hearOf: Voreinstellungen, unbekannte Werte, eigener Klang je Schritt (fehlt er, gilt q.hear)", () => {
  assert.deepEqual(hearOf({}), { hear: [], hearMode: "sequence", countIn: 0, pulse: false });
  assert.deepEqual(hearOf(null), { hear: [], hearMode: "sequence", countIn: 0, pulse: false });
  const q = { hear: [c4, e4], hearMode: "both", countIn: 4, pulse: true };
  assert.deepEqual(hearOf(q), { hear: q.hear, hearMode: "both", countIn: 4, pulse: true });
  assert.equal(hearOf({ hear: [c4], hearMode: "laut" }).hearMode, "sequence");
  assert.equal(hearOf({ hear: [c4], countIn: 2.5 }).countIn, 0);
  assert.equal(hearOf({ hear: [c4], countIn: -1 }).countIn, 0);
  // Stufe 9: Schritt 1 nur Grundton und Terz (nacheinander), Schritt 2 wieder q.hear (Dreiklang, both)
  const tri = [c4, e4, g4], s = { hear: tri, hearMode: "both", steps: [{ hear: [c4, e4], hearMode: "sequence" }, {}] };
  assert.equal(hearOf(s, 0).hear, s.steps[0].hear); assert.equal(hearOf(s, 0).hearMode, "sequence");
  assert.equal(hearOf(s, 1).hear, tri); assert.equal(hearOf(s, 1).hearMode, "both");
  // ein Schritt mit eigenem hear ohne hearMode: Voreinstellung, nicht q.hearMode
  assert.equal(hearOf({ hear: tri, hearMode: "together", steps: [{ hear: [c4, e4] }] }, 0).hearMode, "sequence");
  // leeres hear im Schritt zählt nicht als eigenes
  assert.equal(hearOf({ hear: tri, steps: [{ hear: [] }] }, 0).hear, tri);
  // hearChanged: nur beim Wechsel zu einem anderen Klang
  assert.equal(hearChanged(s, 0, 1), true);
  const same2 = { hear: tri, steps: [{}, {}] };
  assert.equal(hearChanged(same2, 0, 1), false);
  assert.equal(hearChanged({ hear: tri, hearMode: "both", steps: [{}, { hear: tri, hearMode: "together" }] }, 0, 1), true);
});

test("hearEvents: sequence – Töne im Abstand HEAR_GAP, je HEAR_DUR", () => {
  assert.deepEqual(hearEvents({ hear: [c4, e4] }), [{ at: 0, note: c4, dur: HEAR_DUR }, { at: HEAR_GAP / 1000, note: e4, dur: HEAR_DUR }]);
  assert.deepEqual(hearEvents({ hear: [] }), []);
  assert.deepEqual(hearEvents({}), []);
  // MIDI-Nummern (Abspielknöpfe) gehen ebenso
  assert.deepEqual(hearEvents({ hear: [60, 64] }).map((e) => e.note), [60, 64]);
});

test("hearEvents: together – alle zugleich, Lautstärke je Ton wie playChord; both – erst zusammen, HEAR_CHORD_MS danach nacheinander", () => {
  const v = TONE_VOL / Math.sqrt(3);
  assert.deepEqual(hearEvents({ hear: [c4, e4, g4], hearMode: "together" }), [c4, e4, g4].map((n) => ({ at: 0, note: n, dur: CHORD_RING, vol: v })));
  const b = hearEvents({ hear: [c4, e4, g4], hearMode: "both" });
  assert.deepEqual(b.slice(0, 3), [c4, e4, g4].map((n) => ({ at: 0, note: n, dur: CHORD_RING, vol: v })));
  const t = HEAR_CHORD_MS / 1000;
  assert.deepEqual(b.slice(3).map((e) => [Math.round(e.at * 1000), e.note, e.dur]), [[1600, c4, HEAR_DUR], [2500, e4, HEAR_DUR], [3400, g4, HEAR_DUR]]);
  assert.equal(t, 1.6);
});

test("hearEvents: Rhythmus mit Dauern und Pausen, Vorzähler (Klick 1 betont), Grundschlag (Schlag 1 betont, nicht über den Takt hinaus)", () => {
  const beat = BEAT_MS / 1000;
  // Viertel, zwei Achtel, Viertelpause, Viertel
  const bar = [{ note: a4, beats: 1 }, { note: a4, beats: 0.5 }, { note: a4, beats: 0.5 }, { rest: true, beats: 1 }, { note: a4, beats: 1 }];
  assert.deepEqual(hearEvents({ hear: bar }), [
    { at: 0, note: a4, dur: beat }, { at: beat, note: a4, dur: beat / 2 }, { at: 1.5 * beat, note: a4, dur: beat / 2 }, { at: 3 * beat, note: a4, dur: beat },
  ]);
  const ev = hearEvents({ hear: bar, countIn: 4, pulse: true });
  const clicks = ev.filter((e) => e.click), tones = ev.filter((e) => !e.click);
  // Vorzähler 0 … 3 Schläge, dann der Takt ab Schlag 4 mit dem Grundschlag auf jedem Schlag (4 Klicks)
  near(clicks[0].at, 0); assert.equal(clicks[0].accent, true);
  assert.deepEqual(clicks.slice(1, 4).map((c) => c.accent), [false, false, false]);
  assert.equal(clicks.length, 8);
  clicks.forEach((c, k) => near(c.at, k * beat, `Klick ${k}`));
  assert.deepEqual(clicks.slice(4).map((c) => c.accent), [true, false, false, false]);
  assert.deepEqual(tones.map((t) => Math.round(t.at * 1000)), [2400, 3000, 3300, 4200]);
  // zeitlich geordnet (bei gleicher Zeit Klick vor Ton, wie erzeugt)
  ev.forEach((e, i) => { if (i) assert.ok(ev[i - 1].at <= e.at); });
  // Grundschlag ohne Werte mit Dauer: keine Klicks; zwei Takte: Schlag 1 und 5 betont
  assert.equal(hearEvents({ hear: [c4, e4], pulse: true }).filter((e) => e.click).length, 0);
  const two = hearEvents({ hear: [{ note: a4, beats: 4 }, { note: a4, beats: 4 }], pulse: true }).filter((e) => e.click);
  assert.deepEqual(two.map((c) => c.accent), [true, false, false, false, true, false, false, false]);
  // ein halber Schlag am Ende: der Grundschlag endet mit dem letzten angefangenen Schlag
  assert.equal(hearEvents({ hear: [{ note: a4, beats: 0.5 }], pulse: true }).filter((e) => e.click).length, 1);
});

test("hearEvents: Schritt mit eigenem Klang; opts.play – Töne der Auflösung (wie playSchedule bzw. Akkord), Grundschlag ohne Vorzähler", () => {
  const q = { hear: [c4, e4, g4], hearMode: "both", steps: [{ hear: [c4, e4] }, {}] };
  assert.deepEqual(hearEvents(q, 0), [{ at: 0, note: c4, dur: HEAR_DUR }, { at: 0.9, note: e4, dur: HEAR_DUR }]);
  assert.equal(hearEvents(q, 1).length, 6);
  // nach der Antwort: q.play nacheinander im Abstand PLAY_GAP ohne Dauer (klingt wie play), playTogether als Akkord
  assert.deepEqual(hearEvents({ hear: [c4], play: [c4, e4] }, 0, { play: true }), [{ at: 0, note: c4 }, { at: PLAY_GAP / 1000, note: e4 }]);
  assert.deepEqual(hearEvents({ play: [c4, e4], playTogether: true }, 0, { play: true }).map((e) => e.at), [0, 0]);
  assert.deepEqual(hearEvents({ note: d4 }, 0, { play: true }), [{ at: 0, note: d4 }]);
  // Rhythmus nach der Antwort: wie playSchedule, mit Grundschlag (q.pulse), ohne Vorzähler
  const rq = { hear: [], countIn: 4, pulse: true, play: [{ note: a4, beats: 2 }, { note: a4, beats: 2 }] };
  const ev = hearEvents(rq, 0, { play: true });
  assert.deepEqual(ev.filter((e) => !e.click).map((e) => [e.at, e.dur]), playSchedule(rq).map((s) => [s.at / 1000, s.dur / 1000]));
  assert.deepEqual(ev.filter((e) => e.click).map((e) => Math.round(e.at * 1000)), [0, 600, 1200, 1800]);
  // hearMs: Dauer der Planung mit Vorlauf (so lange gilt die Hörsperre)
  assert.equal(hearMs(hearEvents({ hear: [c4, e4] })), 1700, "50 ms Vorlauf + 900 ms Abstand + 750 ms Ton");
  assert.equal(hearMs([]), 0);
});

test("parsePlayAttr: data-play, data-together, data-beats, data-count-in, data-pulse; ungültig → null", () => {
  assert.deepEqual(parsePlayAttr({ play: "60,64" }), { notes: [60, 64], together: false, beats: null, countIn: 0, pulse: false });
  assert.deepEqual(parsePlayAttr({ play: "60, 64, 67", together: "" }), { notes: [60, 64, 67], together: true, beats: null, countIn: 0, pulse: false });
  assert.deepEqual(parsePlayAttr({ play: "69,69,69,r", beats: "1,0.5,0.5,2", countIn: "4", pulse: "" }),
    { notes: [69, 69, 69, null], together: false, beats: [1, 0.5, 0.5, 2], countIn: 4, pulse: true });
  // nur Vorzähler und Grundschlag: ein Takt Pause
  assert.deepEqual(parsePlayAttr({ play: "r", beats: "4", countIn: "4", pulse: "" }).notes, [null]);
  for (const bad of [undefined, null, {}, { play: "" }, { play: "x" }, { play: "60,,64" }, { play: "128" }, { play: "-1" }, { play: "60.5" },
    { play: "r" }, { play: "60,64", beats: "1" }, { play: "60", beats: "0" }, { play: "60", beats: "a" }, { play: "60", countIn: "2.5" }, { play: "60", countIn: "9" }]) {
    assert.equal(parsePlayAttr(bad), null, JSON.stringify(bad));
  }
  assert.deepEqual(parsePlayAttr({ play: "", countIn: "4" }).notes, []);
  // als Aufgabe für hearEvents
  assert.deepEqual(playAttrQuestion(parsePlayAttr({ play: "60,64" })), { hear: [60, 64], hearMode: "sequence", countIn: 0, pulse: false });
  assert.deepEqual(playAttrQuestion(parsePlayAttr({ play: "69,r", beats: "2,2", pulse: "" })).hear, [{ note: 69, beats: 2 }, { rest: true, beats: 2 }]);
  assert.equal(playAttrQuestion(parsePlayAttr({ play: "60,64,67", together: "" })).hearMode, "together");
  const ev = hearEvents(playAttrQuestion(parsePlayAttr({ play: "r", beats: "4", countIn: "4", pulse: "" })));
  assert.equal(ev.length, 8); assert.ok(ev.every((e) => e.click));
});

test("isHearKey: W und w ohne Strg/Alt/Cmd; isHear nur mit level.hear", () => {
  assert.equal(isHearKey(key("w")), true); assert.equal(isHearKey(key("W")), true);
  assert.equal(isHearKey(key("w", { ctrlKey: true })), false); assert.equal(isHearKey(key("w", { metaKey: true })), false);
  assert.equal(isHearKey(key("w", { altKey: true })), false); assert.equal(isHearKey(key("e")), false); assert.equal(isHearKey(null), false);
  assert.equal(isHear({ hear: true }), true); assert.equal(isHear({}), false); assert.equal(isHear(null), false);
  // keine Stufe außerhalb des Pakets „Hören“ ist eine Hörstufe (Prüfung M1: über die Paket-ID, damit der Test mit dem
  // Paket aus AP 3 weiter gilt)
  // geändert (Welle Hören 2, AP 5a): zwei Hörpakete – keine Stufe außerhalb von „Hören“ und „Hören 2“ ist eine
  // Hörstufe (weiter über die Paket-ID); dazu: jede Stufe beider Pakete ist eine Hörstufe
  const HOERPAKETE = ["hoeren", "klang"];
  for (const p of PACKS.filter((x) => !HOERPAKETE.includes(x.id))) for (const l of p.levels) assert.equal(isHear(l), false, l.id);
  for (const id of HOERPAKETE) {
    const p = PACKS.find((x) => x.id === id);
    assert.ok(p && p.levels.length > 0, id);
    for (const l of p.levels) assert.equal(isHear(l), true, l.id);
  }
});

// Ersatz-AudioContext für den Ablauf: protokolliert jeden Oszillator (Frequenz, Start, Ende)
function hearAudio(state = "running") {
  const log = { oscs: [] };
  class Ctx {
    constructor() { this.state = state; this.currentTime = 0; this.destination = {}; log.ctx = this; }
    resume() { this.state = "running"; }
    createGain() { const g = { sets: [], gain: { setValueAtTime: (v) => g.sets.push(v), exponentialRampToValueAtTime() {} }, connect: (x) => x }; return g; }
    createOscillator() {
      const o = { type: "", frequency: {}, starts: [], stops: [] };
      o.connect = (g) => { o.vol = () => g.sets[0]; return { connect: () => ({}) }; }; o.start = (t) => o.starts.push(t); o.stop = (t) => o.stops.push(t);
      log.oscs.push(o); return o;
    }
  }
  return { Ctx, log };
}
const NOTE_HZ = (n) => 440 * Math.pow(2, (midi(n) - 69) / 12);
// Probe-Stufe (Stummel, nicht in PACKS): Intervall hören, Auswahlknöpfe, Hilfen in der Probe mit Hilfen
const HEAR_Q = (low, high, answer) => ({
  key: `${gName(low)}-${gName(high)}`, prompt: "Welches Intervall hörst du?", choices: ["Sekunde", "Terz", "Quarte", "Quinte"], answer,
  display: `${answer}`, reveal: `Richtig wäre: ${answer}.`, hear: [low, high], play: [low, high], svg: "<svg class=\"leer\"></svg>", revealSvg: "<svg class=\"noten\"></svg>",
  statKey: `${answer} (Probe)`,
});
const HEAR_ITEMS = [HEAR_Q(c4, e4, "Terz"), HEAR_Q(d4, g4, "Quarte"), HEAR_Q(c4, g4, "Quinte"), HEAR_Q(e4, g4, "Terz")];
const hearStub = (extra = {}) => ({ id: "hoer-probe", no: 1, title: "Probe", input: "choices", hear: true, autoNext: false, check: (q, v) => v === q.answer, ...extra });

function runHear(level, items, { audio = "running", muted = false, input = "letters", unlockFirst = true } = {}) {
  const A = hearAudio(audio);
  const hadWindow = "window" in globalThis, oldWindow = globalThis.window;
  globalThis.window = { AudioContext: A.Ctx };
  setMuted(muted);
  if (unlockFirst) unlock(); else A.log.ctx = null;
  const { ui, doc } = noteDom();
  const attrs = {};
  ui.hear = { hidden: true, textContent: "", ownerDocument: doc, getAttribute: (k) => (k in attrs ? attrs[k] : null), setAttribute: (k, v) => { attrs[k] = v; }, removeAttribute: (k) => { delete attrs[k]; }, focus() { doc.activeElement = ui.hear; }, contains(x) { return x === ui.hear; } };
  const state = fresh(); state.input = input;
  let finished = null, i = 0;
  const lv = { ...level, question: level.question || (() => items[i++ % items.length]) };
  startRound(lv, ui, { state, save() {}, onFinish(res) { finished = res; } });
  const btns = () => ui.answers.querySelectorAll(".btn");
  const btn = (t) => { const b = btns().find((x) => x.textContent === t); assert.ok(b, `Knopf ${t}`); return b; };
  const click = (t) => ui.answers.onclick({ target: btn(t) });
  const k = (kk) => handleKey({ key: kk, preventDefault() {} });
  // Frequenzen der seit from geplanten Töne (Klicks: 1000 bzw. 1600 Hz, Sinus)
  const tones = (from = 0) => A.log.oscs.slice(from).filter((o) => o.type === "triangle").map((o) => Math.round(o.frequency.value * 100) / 100);
  const restore = () => { stop(); stopAll(); setMuted(true); if (hadWindow) globalThis.window = oldWindow; else delete globalThis.window; };
  return { ui, doc, state, btns, btn, click, key: k, log: A.log, tones, restore, done: () => finished, next: () => { ui.next.onclick(); mock.timers.tick(SWITCH_GUARD); } };
}
const hz = (...ns) => ns.map((n) => Math.round(NOTE_HZ(n) * 100) / 100);

test("Hörstufe: Klang startet von selbst, „▶ Nochmal anhören“ sichtbar, Hörsperre bis zum Ende (Knopf, Ziffer) mit aria-disabled", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const r = runHear(hearStub(), HEAR_ITEMS);
  try {
    assert.equal(r.ui.hear.hidden, false);
    assert.equal(r.ui.hear.textContent, HEAR_AGAIN); assert.equal(r.ui.hear.getAttribute("aria-label"), HEAR_AGAIN_ARIA);
    assert.equal(HEAR_AGAIN, "▶ Nochmal anhören"); assert.equal(HEAR_AGAIN_ARIA, "Nochmal anhören (Taste W)");
    // genau hearEvents der Aufgabe geplant: c', dann e'
    assert.deepEqual(r.tones(), hz(c4, e4));
    assert.equal(isHearLocked(), true);
    r.btns().forEach((b) => assert.equal(b.getAttribute("aria-disabled"), "true"));
    const lockMs = hearMs(hearEvents(HEAR_ITEMS[0]));
    // Knopf und Ziffer zählen nicht
    r.click("Terz");
    assert.equal(r.key("2"), false);
    assert.equal(r.state.answered, 0); assert.equal(r.btns().some((b) => b.classList.contains("ok") || b.classList.contains("bad")), false);
    mock.timers.tick(lockMs - 1);
    r.click("Terz"); assert.equal(r.state.answered, 0, "eine Millisekunde vorher noch gesperrt");
    mock.timers.tick(1);
    assert.equal(isHearLocked(), false);
    r.btns().forEach((b) => assert.equal(b.getAttribute("aria-disabled"), null));
    // jetzt per Ziffer (Hör-Aufgaben: Ziffern wählen die Knöpfe)
    assert.equal(r.key("2"), true);
    assert.equal(r.state.answered, 1); assert.equal(r.state.correct, 1);
    // keine Zeit bei Hör-Aufgaben
    assert.equal(r.state.notes["Terz (Probe)"].timed, 0);
    // nach der Antwort klingt q.play (c', e' noch einmal), die Runde wartet (autoNext: false)
    assert.deepEqual(r.tones(2), hz(c4, e4));
    assert.equal(isWaiting(), true);
  } finally { r.restore(); mock.timers.reset(); }
});

test("Hörsperre an jedem Eingang: Klaviatur (Stufe mit Buchstaben, Eingabe „Klaviatur“) und Buchstaben-Taste", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const q = { key: "c", prompt: "Welcher Ton?", answer: { letter: "C", acc: 0 }, note: c4, hear: [c4], svg: "<svg></svg>", display: "C" };
  const lv = hearStub({ input: "letters", check: (qq, v) => (typeof v === "number" ? v % 12 === 0 : v.letter === "C") });
  for (const input of ["keys", "letters"]) {
    const r = runHear(lv, [q], { input });
    try {
      assert.equal(isHearLocked(), true);
      if (input === "keys") {
        assert.equal(r.ui.piano.hidden, false);
        const rect = r.ui.piano.querySelectorAll("rect").find((x) => x.dataset.semi === "0");
        r.ui.piano.onclick({ target: rect });
        assert.equal(r.state.answered, 0, "Taste der Klaviatur gesperrt");
        mock.timers.tick(hearMs(hearEvents(q)));
        r.ui.piano.onclick({ target: rect });
        assert.equal(r.state.answered, 1);
      } else {
        assert.equal(r.key("c"), false, "Buchstabe gesperrt");
        assert.equal(r.state.answered, 0);
        mock.timers.tick(hearMs(hearEvents(q)));
        assert.equal(r.key("c"), true);
        assert.equal(r.state.answered, 1);
      }
    } finally { r.restore(); }
  }
  mock.timers.reset();
});

test("„Nochmal anhören“ (Knopf und Taste W): beliebig oft, ohne Abzug, auch während der Sperre (verlängert sie) und nach der Antwort", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const r = runHear(hearStub(), HEAR_ITEMS);
  try {
    const lockMs = hearMs(hearEvents(HEAR_ITEMS[0]));
    mock.timers.tick(500);
    let n = r.log.oscs.length;
    assert.equal(r.key("w"), true);
    assert.deepEqual(r.tones(n), hz(c4, e4));
    // der erste Klang wurde abgebrochen, die Sperre läuft bis zum Ende des neuen
    mock.timers.tick(lockMs - 1);
    assert.equal(isHearLocked(), true);
    mock.timers.tick(1);
    assert.equal(isHearLocked(), false);
    for (let i = 0; i < 5; i++) { n = r.log.oscs.length; r.ui.hear.onclick(); assert.deepEqual(r.tones(n), hz(c4, e4)); }
    assert.equal(isHearLocked(), false, "wiederholtes Anhören sperrt nicht");
    assert.equal(r.key("W"), true);
    assert.equal(r.state.answered, 0, "Anhören zählt nicht als Antwort");
    mock.timers.tick(lockMs);
    r.click("Quarte");
    assert.equal(r.state.answered, 1); assert.equal(r.state.correct, 0, "Anhören ändert nichts an der Wertung");
    // nach der Antwort: W spielt q.play, Enter geht weiter
    n = r.log.oscs.length;
    assert.equal(r.key("w"), true);
    assert.deepEqual(r.tones(n), hz(c4, e4));
    assert.equal(isWaiting(), true);
  } finally { r.restore(); mock.timers.reset(); }
});

test("„Nächste Aufgabe“, Ansichtswechsel (stop) und Ton aus beenden den Klang; Ton aus löst die Sperre, „Nochmal anhören“ nennt den Grund", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  let r = runHear(hearStub(), HEAR_ITEMS);
  try {
    const first = r.log.oscs.slice();
    mock.timers.tick(hearMs(hearEvents(HEAR_ITEMS[0])));
    r.click("Terz");
    const after = r.log.oscs.slice(first.length);
    r.next();
    // q.play der ersten Aufgabe sofort beendet (stop(0)), die zweite Aufgabe klingt
    after.forEach((o) => assert.equal(o.stops[o.stops.length - 1], 0));
    assert.equal(r.ui.count.textContent, "2 / 10");
    assert.deepEqual(r.tones(first.length + after.length), hz(d4, g4));
    // Ansichtswechsel: engine.stop beendet den Klang
    const now = r.log.oscs.slice(-2);
    stop();
    now.forEach((o) => assert.equal(o.stops[o.stops.length - 1], 0));
    assert.equal(activeCount(), 0);
  } finally { r.restore(); }
  r = runHear(hearStub(), HEAR_ITEMS);
  try {
    assert.equal(isHearLocked(), true);
    const prompt = r.ui.feedback.textContent;
    setMuted(true); // wie app.js nach dem Tippen auf 🔇
    assert.equal(isHearLocked(), false, "Antworten bleiben möglich");
    r.btns().forEach((b) => assert.equal(b.getAttribute("aria-disabled"), null));
    r.log.oscs.forEach((o) => assert.equal(o.stops[o.stops.length - 1], 0));
    assert.equal(prompt, "Welches Intervall hörst du?");
    const n = r.log.oscs.length;
    r.ui.hear.onclick();
    assert.equal(r.log.oscs.length, n, "bei Ton aus kein Klang");
    // Prüfung M1: der Satz kommt zur Frage dazu, statt sie zu ersetzen (Ersatz-DOM ohne append: als Text angehängt)
    assert.equal(r.ui.feedback.textContent, `Welches Intervall hörst du? ${MUTED_TEXT}`);
    assert.equal(MUTED_TEXT, "Der Ton ist aus. Schalte ihn oben mit 🔊 ein.");
    r.click("Terz");
    assert.equal(r.state.answered, 1);
    // nächste Aufgabe bei Ton aus: kein Klang, keine Sperre, Knopf „▶ Anhören“
    r.next();
    assert.equal(r.log.oscs.length, n); assert.equal(isHearLocked(), false);
    assert.equal(r.ui.hear.textContent, HEAR_FIRST); assert.equal(r.ui.hear.getAttribute("aria-label"), HEAR_FIRST_ARIA);
  } finally { r.restore(); mock.timers.reset(); }
});

test("AudioContext läuft nicht (z. B. iOS nach dem Hintergrund): nichts startet von selbst, „▶ Anhören“, erst dieser Klang sperrt", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const r = runHear(hearStub(), HEAR_ITEMS, { audio: "suspended", unlockFirst: false });
  try {
    // ein Kontext einer früheren Klasse kann noch laufen: dieser Test legt einen eigenen an, der ruht
    assert.equal(r.log.oscs.length, 0);
    assert.equal(r.ui.hear.textContent, HEAR_FIRST, r.ui.hear.textContent);
    assert.equal(isHearLocked(), false);
    r.ui.hear.onclick(); // unlock aus dem Klick heraus, dann der erste Klang
    assert.deepEqual(r.tones(), hz(c4, e4));
    assert.equal(r.ui.hear.textContent, HEAR_AGAIN);
    assert.equal(isHearLocked(), true);
  } finally { r.restore(); mock.timers.reset(); }
});

test("Zwei Schritte: eigener Klang des Schritts spielt beim Wechsel von selbst (mit Sperre), gleicher Klang nicht; #pHear bleibt mit Fokus", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const tri = [c4, e4, g4];
  const q = {
    key: "C", hear: tri, hearMode: "both", play: tri, playTogether: true, svg: "<svg></svg>", display: "Dur", reveal: "Richtig wäre: Dur.",
    steps: [
      { prompt: "Hör auf die untere Terz: klein oder groß?", choices: ["kleine Terz", "große Terz"], answer: "große Terz", hear: [c4, e4], ok: "Richtig: unten eine große Terz.", bad: "Nicht ganz." },
      { prompt: "Große Terz unten – Dur oder Moll?", choices: ["Dur", "Moll"], answer: "Dur" },
    ],
  };
  const r = runHear(hearStub({ twoSteps: true }), [q]);
  try {
    assert.deepEqual(r.tones(), hz(c4, e4), "Schritt 1: nur Grundton und Terz");
    r.ui.hear.focus();
    mock.timers.tick(hearMs(hearEvents(q, 0)));
    r.click("große Terz");
    let n = r.log.oscs.length;
    mock.timers.tick(DELAY_STEP_OK);
    assert.equal(r.ui.feedback.textContent, q.steps[1].prompt);
    // Schritt 2: der Dreiklang, erst zusammen, dann nacheinander
    assert.deepEqual(r.tones(n), hz(c4, e4, g4, c4, e4, g4));
    assert.equal(isHearLocked(), true);
    r.click("Dur"); assert.equal(r.state.answered, 0, "Sperre auch im zweiten Schritt");
    assert.equal(r.doc.activeElement, r.ui.hear, "Fokus bleibt auf „Nochmal anhören“");
    mock.timers.tick(hearMs(hearEvents(q, 1)));
    // W im Schritt 2: der Klang des Schritts
    n = r.log.oscs.length;
    r.key("w"); assert.equal(r.tones(n).length, 6);
    r.click("Dur");
    assert.equal(r.state.answered, 1); assert.equal(r.state.correct, 1);
    // nach der Antwort: q.play als Akkord
    assert.deepEqual(r.tones(n + 6), hz(c4, e4, g4));
  } finally { r.restore(); }
  // gleicher Klang in beiden Schritten (Stufe 3, 7): kein Klang beim Wechsel
  const q2 = { ...q, steps: [{ ...q.steps[0], hear: undefined }, q.steps[1]] };
  const s = runHear(hearStub({ twoSteps: true }), [q2]);
  try {
    mock.timers.tick(hearMs(hearEvents(q2, 0)));
    s.click("große Terz");
    const n = s.log.oscs.length;
    mock.timers.tick(DELAY_STEP_OK);
    assert.equal(s.log.oscs.length, n);
    assert.equal(isHearLocked(), false);
    assert.equal(s.ui.hear.textContent, HEAR_AGAIN);
  } finally { s.restore(); mock.timers.reset(); }
});

test("Gemischte Runde: Hören je Aufgabe (cur(r).hear) – Knopf nur bei Hör-Aufgaben, Fokus fällt nicht auf <body>", () => withDoc(() => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const A = hearAudio();
  const hadWindow = "window" in globalThis, oldWindow = globalThis.window;
  globalThis.window = { AudioContext: A.Ctx };
  setMuted(false); unlock();
  try {
    let i = 0;
    const hl = hearStub({ id: "hoer-probe-2", question: () => HEAR_ITEMS[i++ % HEAR_ITEMS.length] });
    const packs = [{ id: "probe", title: "Probe", short: "Probe", levels: [hl] }, PACKS.find((p) => p.id === "intervalle")];
    const items = makeMixed(packs, [{ id: "hoer-probe-2", n: 2 }, { id: "intervall-2", n: 2 }], { notes: {} }, () => 0);
    const { ui, doc } = noteDom();
    ui.origin = { hidden: true, textContent: "" };
    const attrs = {};
    ui.hear = { hidden: true, textContent: "", ownerDocument: doc, getAttribute: (k) => attrs[k] ?? null, setAttribute: (k, v) => { attrs[k] = v; }, removeAttribute: (k) => { delete attrs[k]; }, focus() { doc.activeElement = ui.hear; }, contains(x) { return x === ui.hear; } };
    const state = fresh();
    startMixed({ kind: "wiederholen", items }, ui, { state, save() {} });
    const seen = [];
    for (let k = 0; k < items.length; k++) {
      const q = currentQuestion(), hearing = !!q.from.hear;
      seen.push(hearing);
      assert.equal(ui.hear.hidden, !hearing, `Aufgabe ${k + 1}`);
      if (hearing) { assert.equal(isHearLocked(), true); ui.hear.focus(); mock.timers.tick(hearMs(hearEvents(q))); }
      const b = ui.answers.querySelectorAll(".btn").find((x) => x.textContent === (q.answer || q.steps[0].answer));
      ui.answers.onclick({ target: b });
      if (q.steps) { mock.timers.tick(DELAY_STEP_OK); ui.answers.onclick({ target: ui.answers.querySelectorAll(".btn").find((x) => x.textContent === q.steps[1].answer) }); }
      if (isWaiting()) { ui.next.onclick(); mock.timers.tick(SWITCH_GUARD); } else mock.timers.tick(5000);
      // Knopf „Nochmal anhören“ verschwindet mit dem Fokus darauf: der Fokus geht auf den Antwortbereich (im Browser
      // fiele er sonst auf <body>)
      if (k + 1 < items.length && !currentQuestion().from.hear && hearing) assert.equal(doc.activeElement, ui.answers, "Fokus auf dem Antwortbereich");
    }
    assert.deepEqual(seen, [true, false, true, false]);
    assert.equal(state.answered, 4);
  } finally { stop(); stopAll(); setMuted(true); mock.timers.reset(); if (hadWindow) globalThis.window = oldWindow; else delete globalThis.window; }
}));

// Korrektur M4 (Jugendliche B1, Lehrkraft C4): Hör-Aufgaben haben keine Zeitmessung – auch kein „Ø … s“ auf der
// Ergebniskarte. Nur Hör-Aufgaben: avg null; gemischt: Durchschnitt nur über die Aufgaben ohne Hören.
test("Ergebnis: Runde einer Hörstufe ohne Durchschnittszeit (avg null)", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const oldNow = performance.now;
  let clock = 0;
  performance.now = () => clock;
  const r = runHear(hearStub(), HEAR_ITEMS);
  try {
    for (let k = 0; k < 10; k++) {
      const q = currentQuestion();
      mock.timers.tick(hearMs(hearEvents(q)));
      clock += 7000;
      r.click(q.answer);
      if (k < 9) r.next(); else r.ui.next.onclick();
    }
    assert.ok(r.done(), "Runde beendet");
    assert.equal(r.done().avg, null);
  } finally { r.restore(); performance.now = oldNow; mock.timers.reset(); }
});

test("Ergebnis: gemischte Runde – Durchschnittszeit nur über die Aufgaben ohne Hören", () => withDoc(() => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const oldNow = performance.now;
  let clock = 0;
  performance.now = () => clock;
  const A = hearAudio();
  const hadWindow = "window" in globalThis, oldWindow = globalThis.window;
  globalThis.window = { AudioContext: A.Ctx };
  setMuted(false); unlock();
  try {
    let i = 0;
    const hl = hearStub({ id: "hoer-probe-3", question: () => HEAR_ITEMS[i++ % HEAR_ITEMS.length] });
    const packs = [{ id: "probe", title: "Probe", short: "Probe", levels: [hl] }, PACKS.find((p) => p.id === "intervalle")];
    const items = makeMixed(packs, [{ id: "hoer-probe-3", n: 2 }, { id: "intervall-2", n: 2 }], { notes: {} }, () => 0);
    const { ui } = noteDom();
    ui.origin = { hidden: true, textContent: "" };
    ui.hear = { hidden: true, textContent: "", setAttribute() {}, removeAttribute() {}, getAttribute: () => null, focus() {}, contains: () => false };
    let res = null;
    startMixed({ kind: "wiederholen", items }, ui, { state: fresh(), save() {}, onFinish(x) { res = x; } });
    const seen = [];
    for (let k = 0; k < items.length; k++) {
      const q = currentQuestion(), hearing = !!q.from.hear;
      seen.push(hearing);
      if (hearing) mock.timers.tick(hearMs(hearEvents(q)));
      clock += hearing ? 9000 : 2000;
      const b = ui.answers.querySelectorAll(".btn").find((x) => x.textContent === (q.answer || q.steps[0].answer));
      ui.answers.onclick({ target: b });
      if (q.steps) { mock.timers.tick(DELAY_STEP_OK); ui.answers.onclick({ target: ui.answers.querySelectorAll(".btn").find((x) => x.textContent === q.steps[1].answer) }); }
      if (isWaiting()) { ui.next.onclick(); mock.timers.tick(SWITCH_GUARD); } else mock.timers.tick(5000);
    }
    assert.deepEqual(seen, [true, false, true, false]);
    assert.ok(res, "Runde beendet");
    assert.equal(res.avg, 2, "nur die zwei Aufgaben ohne Hören (je 2 s)");
  } finally { performance.now = oldNow; stop(); stopAll(); setMuted(true); mock.timers.reset(); if (hadWindow) globalThis.window = oldWindow; else delete globalThis.window; }
}));

test("Vorhandene Stufen: kein Knopf „Nochmal anhören“, Taste W ohne Wirkung, keine Planung, Zeit wie bisher", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const l1 = intervalle.levels[0];
  const r = runHear(l1, [], {});
  try {
    assert.equal(r.ui.hear.hidden, true);
    assert.equal(r.key("w"), false);
    assert.equal(r.log.oscs.length, 0, "vor der Antwort kein Klang");
    assert.equal(isHearLocked(), false);
    const q = currentQuestion();
    r.click(q.answer);
    assert.equal(r.state.answered, 1);
    assert.equal(activeCount(), 0, "q.play wie bisher über play, nicht über schedule");
    assert.equal(r.state.notes[q.statKey] ? r.state.notes[q.statKey].timed : 1, 1, "Zeit eingetragen");
  } finally { r.restore(); mock.timers.reset(); }
});

test("q.pulse ohne level.hear (Notenwerte 8–10, AP 6): q.play mit Grundschlag über die Planung, „Nächste Aufgabe“ beendet ihn", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const bar = [{ note: a4, beats: 2 }, { note: a4, beats: 2 }];
  const q = { key: "p", prompt: "?", choices: ["a", "b"], answer: "a", display: "a", play: bar, pulse: true, svg: "<svg></svg>" };
  const r = runHear({ id: "puls-probe", no: 1, input: "choices", autoNext: false, check: (qq, v) => v === qq.answer }, [q, { ...q, key: "q" }]);
  try {
    assert.equal(r.log.oscs.length, 0);
    r.click("a");
    const o = r.log.oscs.slice();
    assert.equal(o.filter((x) => x.type === "triangle").length, 2);
    assert.deepEqual(o.filter((x) => x.type === "sine").map((x) => x.frequency.value), [1600, 1000, 1000, 1000]);
    // Korrektur iPhone (10.12.2026, K5): unbetonte Schläge PULSE_PLAY_VOL (vorher CLICK_VOL 0,12), Schlag 1 bleibt 0,2
    assert.deepEqual(o.filter((x) => x.type === "sine").map((x) => x.vol()), [0.2, 0.168, 0.168, 0.168]);
    r.next();
    o.forEach((x) => assert.equal(x.stops[x.stops.length - 1], 0));
  } finally { r.restore(); mock.timers.reset(); }
});

test("Hilfen: Abspielknopf (data-play) spielt über die Planung; bei Ton aus der Satz hinter dem Knopf", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const r = runHear(hearStub({ helps: ["tabelle"], helpTable: '<button class="btn" data-play="60,62">▶</button>' }), HEAR_ITEMS);
  try {
    mock.timers.tick(hearMs(hearEvents(HEAR_ITEMS[0])));
    const n = r.log.oscs.length;
    const after = [];
    const b = { dataset: { play: "60,62" }, nextElementSibling: null, ownerDocument: { createElement: () => ({ setAttribute() {} }) }, after: (x) => after.push(x) };
    r.ui.helpsBody.onclick({ target: { closest: (s) => (s === "[data-play]" ? b : null) } });
    assert.equal(r.log.oscs.length - n, 2);
    near(r.log.oscs[n + 1].frequency.value, 440 * Math.pow(2, (62 - 69) / 12));
    setMuted(true);
    r.ui.helpsBody.onclick({ target: { closest: (s) => (s === "[data-play]" ? b : null) } });
    assert.equal(r.log.oscs.length - n, 2);
    assert.equal(after.length, 1); assert.equal(after[0].textContent, MUTED_TEXT); assert.equal(after[0].className, "hr-bk-muted small");
  } finally { r.restore(); mock.timers.reset(); }
});

test("Quelltext: Hörsperre an denselben Stellen wie r.guarded (answer, handleKey), W vor allen anderen Tasten", () => {
  const src = readFileSync(new URL("../src/engine.js", import.meta.url), "utf8");
  assert.match(src, /if \(run !== r \|\| r\.locked \|\| r\.guarded \|\| r\.hearLock\) return;/);
  assert.match(src, /if \(run\.locked \|\| run\.guarded \|\| run\.hearLock\) return false;/);
  assert.ok(src.indexOf("isHearKey(e)) {") < src.indexOf("if (r.waiting) {"));
  assert.equal(scheduleLength([]), 0);
});

/* ---------- Prüfung M1 (Welle 14): Ton aus und „Nochmal anhören“, Abspielknöpfe der Hilfen, Aufschrift nach der Antwort ---------- */

// Rückmeldezeile wie im Browser: append hängt ein Kind an, jede Zuweisung an textContent ersetzt die Kinder
function domFeedback(r) {
  const fb = r.ui.feedback, kids = [];
  let text = fb.textContent;
  Object.defineProperty(fb, "textContent", { configurable: true, get: () => text + kids.map((k) => k.textContent).join(""), set(v) { text = String(v); kids.length = 0; } });
  fb.append = (n) => kids.push(n);
  fb.contains = (x) => x === fb || kids.includes(x);
  fb.kidsOf = () => kids.slice();
  r.doc.createElement = (tag) => { const a = {}; const n = { tagName: tag.toUpperCase(), className: "", textContent: "", setAttribute: (k, v) => { a[k] = v; }, removeAttribute: (k) => { delete a[k]; }, getAttribute: (k) => (k in a ? a[k] : null), remove: () => { const i = kids.indexOf(n); if (i >= 0) kids.splice(i, 1); } }; return n; };
  return fb;
}

// Korrektur M4 (Entscheidung Sandra 07.12.2026, Prüfung M4 Jugendliche B2): Antwortversuch in der Hörsperre zeigt
// „Erst zu Ende hören, dann antworten.“ in der Rückmeldezeile – neutral, zählt nicht, einmal je Sperre, weg mit dem
// Ende der Sperre (Nachprüfung: der Satz liegt über der Frage und wird entfernt, keine leere Zeile; dass die Knöpfe
// nicht rücken, prüft test/views/practice.test.js am CSS) bzw. mit der nächsten Rückmeldung; an jedem Eingang (Knopf,
// Ziffer, Klaviatur, Buchstabe, Name)
test("Hörsperre: Antwortversuch zeigt „Erst zu Ende hören, dann antworten.“ – einmal, zählt nicht, weg mit dem Ende der Sperre", () => {
  assert.equal(WAIT_TEXT, "Erst zu Ende hören, dann antworten.");
  mock.timers.enable({ apis: ["setTimeout"] });
  let r = runHear(hearStub(), HEAR_ITEMS);
  try {
    const fb = domFeedback(r), frage = "Welches Intervall hörst du?";
    assert.equal(fb.textContent, frage);
    assert.equal(isHearLocked(), true);
    // W (Nochmal anhören) ist keine Antwort: kein Satz
    r.key("w");
    assert.equal(fb.kidsOf().length, 0);
    // Knopf: Satz als eigene Zeile, keine Wertung, keine Markierung
    r.click("Terz");
    assert.equal(fb.textContent, frage + WAIT_TEXT);
    assert.equal(fb.kidsOf().length, 1); assert.equal(fb.kidsOf()[0].className, "hr-bk-wait");
    assert.equal(r.state.answered, 0); assert.equal(r.btns().some((b) => b.classList.contains("ok") || b.classList.contains("bad")), false);
    // Ziffer und noch ein Knopf: höchstens einmal
    assert.equal(r.key("2"), false);
    r.click("Quarte");
    assert.equal(fb.kidsOf().length, 1, "einmal je Sperre");
    // Taste, die keine Antwort ist (9 bei vier Knöpfen, x): kein zweiter Satz, nichts gezählt
    r.key("9"); r.key("x");
    assert.equal(fb.kidsOf().length, 1); assert.equal(r.state.answered, 0);
    // Ende der Sperre: Satz weg (entfernt, keine leere Zeile), die Frage bleibt
    mock.timers.tick(hearMs(hearEvents(HEAR_ITEMS[0])));
    assert.equal(isHearLocked(), false);
    assert.equal(fb.textContent, frage); assert.equal(fb.kidsOf().length, 0);
    // nach der Sperre: Antwort zählt, normale Rückmeldung ohne den Satz
    r.click("Terz");
    assert.equal(r.state.answered, 1);
    assert.ok(!fb.textContent.includes(WAIT_TEXT), fb.textContent);
    // nächste Aufgabe, neue Sperre: nur Ziffer – der Satz kommt wieder (einmal je Sperre)
    r.next();
    assert.equal(isHearLocked(), true);
    assert.equal(fb.kidsOf().length, 0);
    // Tasten, die keine Antwort wären (9 bei vier Knöpfen, x, Enter): kein Satz
    r.key("9"); r.key("x"); r.key("Enter");
    assert.equal(fb.kidsOf().length, 0, "keine Antwort-Taste, kein Satz");
    assert.equal(r.key("1"), false);
    assert.equal(fb.kidsOf().length, 1); assert.equal(fb.kidsOf()[0].textContent, WAIT_TEXT);
    // Ton aus beendet die Sperre: Satz weg
    setMuted(true);
    assert.equal(isHearLocked(), false); assert.ok(!fb.textContent.includes(WAIT_TEXT));
    assert.equal(r.state.answered, 1);
  } finally { r.restore(); mock.timers.reset(); }
  // Klaviatur und Buchstabe (Stufe mit Buchstaben, Eingabe „Klaviatur“ bzw. „Buchstaben“), Name (Namensraster)
  const q = { key: "c", prompt: "Welcher Ton?", answer: { letter: "C", acc: 0 }, note: c4, hear: [c4], svg: "<svg></svg>", display: "C" };
  const lv = hearStub({ input: "letters", check: (qq, v) => (typeof v === "number" ? v % 12 === 0 : v.letter === "C") });
  const wege = [["keys", (x) => x.ui.piano.onclick({ target: x.ui.piano.querySelectorAll("rect").find((k) => k.dataset.semi === "0") })], ["letters", (x) => x.key("c")]];
  for (const [input, tippen] of wege) {
    mock.timers.enable({ apis: ["setTimeout"] });
    r = runHear(lv, [q], { input });
    try {
      const fb = domFeedback(r);
      assert.equal(isHearLocked(), true);
      tippen(r); tippen(r);
      assert.equal(fb.kidsOf().length, 1, input); assert.equal(fb.kidsOf()[0].textContent, WAIT_TEXT);
      assert.equal(r.state.answered, 0, input);
      mock.timers.tick(hearMs(hearEvents(q)));
      assert.ok(!fb.textContent.includes(WAIT_TEXT), input);
      tippen(r);
      assert.equal(r.state.answered, 1, input);
    } finally { r.restore(); mock.timers.reset(); }
  }
  mock.timers.enable({ apis: ["setTimeout"] });
  // Namensraster (input „letters“ mit acc): Name tippen
  r = runHear(hearStub({ input: "letters", acc: true, check: (qq, v) => v.letter === "C" }), [q], { input: "letters" });
  try {
    const fb = domFeedback(r);
    assert.equal(isHearLocked(), true);
    assert.equal(r.ui.answers.classList.contains("names"), true, "Namensraster");
    r.key("1");
    assert.equal(fb.kidsOf().length, 0, "1 ist kein Name");
    assert.equal(r.key("f"), false);
    assert.equal(fb.kidsOf().length, 1, "names"); assert.equal(r.state.answered, 0);
    mock.timers.tick(hearMs(hearEvents(q)));
    assert.ok(!fb.textContent.includes(WAIT_TEXT));
  } finally { r.restore(); mock.timers.reset(); }
});

test("Ton aus: „Nochmal anhören“ (Knopf, W) lässt Frage, Schritt-Frage und Auflösung samt Farbe stehen, der Satz kommt einmal dazu", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  let r = runHear(hearStub(), HEAR_ITEMS);
  try {
    const fb = domFeedback(r);
    setMuted(true);
    r.ui.hear.onclick();
    assert.equal(fb.textContent, "Welches Intervall hörst du?" + MUTED_TEXT);
    assert.equal(fb.kidsOf().length, 1); assert.equal(fb.kidsOf()[0].className, "hr-bk-muted");
    r.key("w"); r.ui.hear.onclick();
    assert.equal(fb.kidsOf().length, 1, "höchstens einmal");
    // Antwort: die Zeile wird neu gesetzt (Satz weg), danach W bei Ton aus – Auflösung und Farbe bleiben
    r.click("Terz");
    const fbText = fb.textContent, cls = fb.className;
    assert.ok(fbText.startsWith("Richtig") && /\bok\b/.test(cls), `${fbText} | ${cls}`);
    r.key("w");
    assert.equal(fb.textContent, fbText + MUTED_TEXT);
    assert.equal(fb.className, cls, "Farbe der Rückmeldung bleibt");
    // nächste Aufgabe: Frage ohne den Satz
    r.next();
    assert.equal(fb.textContent, "Welches Intervall hörst du?");
  } finally { r.restore(); mock.timers.reset(); }
  // zwei Schritte: die Frage von Schritt 2 bleibt stehen
  mock.timers.enable({ apis: ["setTimeout"] });
  const tri = [c4, e4, g4];
  const q = {
    key: "C", hear: tri, hearMode: "both", play: tri, playTogether: true, svg: "<svg></svg>", display: "Dur", reveal: "Richtig wäre: Dur.",
    steps: [
      { prompt: "Hör auf die untere Terz: klein oder groß?", choices: ["kleine Terz", "große Terz"], answer: "große Terz", hear: [c4, e4], ok: "Richtig: unten eine große Terz.", bad: "Nicht ganz." },
      { prompt: "Große Terz unten – Dur oder Moll?", choices: ["Dur", "Moll"], answer: "Dur" },
    ],
  };
  r = runHear(hearStub({ twoSteps: true }), [q]);
  try {
    const fb = domFeedback(r);
    mock.timers.tick(hearMs(hearEvents(q, 0)));
    r.click("große Terz");
    mock.timers.tick(DELAY_STEP_OK);
    assert.equal(fb.textContent, "Große Terz unten – Dur oder Moll?");
    setMuted(true);
    r.ui.hear.onclick();
    assert.equal(fb.textContent, "Große Terz unten – Dur oder Moll?" + MUTED_TEXT);
  } finally { r.restore(); mock.timers.reset(); }
});

test("Hilfen: Abspielknopf beendet den Klang der Aufgabe (die Sperre läuft weiter), „Nächste Aufgabe“ beendet das Hörbeispiel", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const r = runHear(hearStub({ helps: ["tabelle"], helpTable: '<button class="btn" data-play="60,62">▶</button>' }), HEAR_ITEMS);
  try {
    const task = r.log.oscs.slice();
    assert.equal(task.length, 2);
    const b = { dataset: { play: "60,62" }, nextElementSibling: null, ownerDocument: { createElement: () => ({ setAttribute() {} }) }, after() {} };
    r.ui.helpsBody.onclick({ target: { closest: (s) => (s === "[data-play]" ? b : null) } });
    task.forEach((o) => assert.equal(o.stops[o.stops.length - 1], 0, "Klang der Aufgabe beendet"));
    assert.equal(isHearLocked(), true, "die Sperre läuft weiter");
    const example = r.log.oscs.slice(2);
    assert.equal(example.length, 2);
    mock.timers.tick(hearMs(hearEvents(HEAR_ITEMS[0])));
    assert.equal(isHearLocked(), false);
    r.click("Terz");
    r.ui.helpsBody.onclick({ target: { closest: (s) => (s === "[data-play]" ? b : null) } });
    const example2 = r.log.oscs.slice(-2);
    r.next();
    example2.forEach((o) => assert.equal(o.stops[o.stops.length - 1], 0, "„Nächste Aufgabe“ beendet das Hörbeispiel"));
  } finally { r.restore(); mock.timers.reset(); }
});

test("Kontext ruht: nach der Antwort heißt der Knopf „▶ Nochmal anhören“ (die Auflösung klang)", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const r = runHear(hearStub(), HEAR_ITEMS, { audio: "suspended", unlockFirst: false });
  try {
    assert.equal(r.ui.hear.textContent, HEAR_FIRST);
    r.click("Terz");
    assert.equal(r.state.answered, 1);
    assert.equal(r.ui.hear.textContent, HEAR_AGAIN); assert.equal(r.ui.hear.getAttribute("aria-label"), HEAR_AGAIN_ARIA);
  } finally { r.restore(); mock.timers.reset(); }
});

/* ---------- Welle 14, AP 3: q.playMode („nacheinander, dann zusammen“ nach der Antwort; Festlegungen vor AP 3) ---------- */
import { PLAY_MODES } from "../src/engine.js";
import { PACKS as PACKS_AP3 } from "../src/packs/index.js";

test("playMode: q.playMode aus PLAY_MODES geht vor, sonst das Verhalten von vorher", () => {
  assert.deepEqual(PLAY_MODES, ["sequence", "together", "sequence-together"]);
  const n = N("C", 4);
  assert.equal(playMode({ play: [n, n], playMode: "sequence-together" }), "sequence-together");
  assert.equal(playMode({ play: [n, n], playTogether: true, playMode: "sequence" }), "sequence");
  assert.equal(playMode({ play: [n, n], playMode: "together" }), "together");
  // unbekannt oder fehlend: wie vorher
  assert.equal(playMode({ play: [n, n], playTogether: true, playMode: "laut" }), "together");
  assert.equal(playMode({ play: [n, n], playMode: "both" }), "sequence");
  assert.equal(playMode({ play: [n, n] }), "sequence");
});

test("hearEvents mit opts.play und playMode sequence-together: nacheinander wie gehört, ein HEAR_GAP nach dem letzten Einsatz zusammen", () => {
  const g = HEAR_GAP / 1000, v = TONE_VOL / Math.sqrt(2);
  assert.deepEqual(hearEvents({ hear: [c4, e4], play: [c4, e4], playMode: "sequence-together" }, 0, { play: true }), [
    { at: 0, note: c4, dur: HEAR_DUR }, { at: g, note: e4, dur: HEAR_DUR },
    { at: 2 * g, note: c4, dur: CHORD_RING, vol: v }, { at: 2 * g, note: e4, dur: CHORD_RING, vol: v },
  ]);
  // drei Töne: Zusammenklang bei 3 · HEAR_GAP, Lautstärke TONE_VOL / √3
  const ev = hearEvents({ play: [c4, e4, g4], playMode: "sequence-together" }, 0, { play: true });
  assert.deepEqual(ev.map((e) => e.at), [0, g, 2 * g, 3 * g, 3 * g, 3 * g]);
  near(ev[3].vol, TONE_VOL / Math.sqrt(3));
  // ohne Töne nichts; vor der Antwort (ohne opts.play) zählt q.playMode nicht
  assert.deepEqual(hearEvents({ play: [], playMode: "sequence-together" }, 0, { play: true }), []);
  assert.deepEqual(hearEvents({ hear: [c4, e4], play: [c4, e4], playMode: "sequence-together" }),
    [{ at: 0, note: c4, dur: HEAR_DUR }, { at: g, note: e4, dur: HEAR_DUR }]);
  // die anderen Formen bleiben (together über playMode wie playTogether)
  assert.deepEqual(hearEvents({ play: [c4, e4], playMode: "together" }, 0, { play: true }).map((e) => e.at), [0, 0]);
});

test("hearMode sequence-together vor der Antwort (Prüfung M3): nacheinander im Abstand HEAR_GAP, ein Abstand danach zusammen; auch in steps[i]", () => {
  const g = HEAR_GAP / 1000, v = TONE_VOL / Math.sqrt(2);
  const want = [
    { at: 0, note: c4, dur: HEAR_DUR }, { at: g, note: e4, dur: HEAR_DUR },
    { at: 2 * g, note: c4, dur: CHORD_RING, vol: v }, { at: 2 * g, note: e4, dur: CHORD_RING, vol: v },
  ];
  assert.deepEqual(hearOf({ hear: [c4, e4], hearMode: "sequence-together" }).hearMode, "sequence-together");
  assert.deepEqual(hearEvents({ hear: [c4, e4], hearMode: "sequence-together" }), want);
  // eigener Klang eines Schritts (Stufe 9, Schritt 1), Schritt 2 wieder "both"
  const q = { hear: [c4, e4, g4], hearMode: "both", steps: [{ hear: [c4, e4], hearMode: "sequence-together" }, {}] };
  assert.deepEqual(hearEvents(q, 0), want);
  assert.deepEqual(hearEvents(q, 1).filter((e) => e.at === 0).map((e) => e.note), [c4, e4, g4]);
  assert.equal(hearChanged(q, 0, 1), true);
  // die Hörsperre reicht bis zum Ende des Zusammenklangs
  assert.ok(hearMs(want) >= Math.round((2 * g + CHORD_RING) * 1000));
});

test("q.playMode setzen nur Aufgaben mit Planung (Hörstufe oder q.pulse); jede gesetzte Form steht in PLAY_MODES", () => {
  for (const pack of PACKS_AP3) for (const level of pack.levels) {
    let prev = null;
    for (let i = 0; i < 60; i++) {
      const q = level.question(prev, { notes: {}, round: [] });
      prev = q;
      if (q.playMode === undefined) continue;
      assert.ok(PLAY_MODES.includes(q.playMode), `${level.id}: ${q.playMode}`);
      assert.ok(level.hear === true || q.pulse === true, `${level.id} setzt playMode ohne Planung`);
    }
  }
});

// Prüfung M2 (Welle 14): Hörstufen markieren die Töne der Aufgabe auf der Hilfe-Klaviatur erst nach der Antwort
// (PLAN Welle 14, Abschnitt 3); helpText und helpTable als Funktion bekommen die Aufgabe als ctx.q.
const markedMidi = (h) => [...h.matchAll(/class="[wb]key mark" data-midi="(\d+)"/g)].map((m) => +m[1]);
test("Hilfen in Hörstufen: Klaviatur vor der Antwort ohne Marken und ohne Ausschnitt, ctx.q für helpTable/helpText", () => {
  const q = { clef: "treble", helpMarks: [c4, e4], helpFit: [c4, e4] };
  const plain = { helps: ["klaviatur", "tabelle"], helpTable: (ctx) => `<i>${ctx.q === q}</i>`, helpText: (ctx) => `T${ctx.q === q}` };
  const hear = { ...plain, hear: true };
  // ohne level.hear wie bisher: Marken und Ausschnitt sofort
  assert.deepEqual(markedMidi(helpsHtml(plain, q)), [60, 64]);
  // Hörstufe: keine Marke, ganze zwei Oktaven (kein Ausschnitt aus helpFit/helpMarks)
  const h = helpsHtml(hear, q);
  assert.deepEqual(markedMidi(h), []);
  assert.ok(h.includes('data-id="w0"') && h.includes('data-id="w14"'), "zwei Oktaven, kein Ausschnitt");
  assert.equal(h.includes(helpKeysHtml(q, false)), true);
  // die Aufgabe als ctx.q (auch mit ctx.state)
  assert.ok(h.includes("<i>true</i>") && h.includes("Ttrue"));
  assert.ok(helpsHtml(hear, q, { state: { x: 1 } }).includes("<i>true</i>"));
  // nach der Antwort: Marken wie ohne hear
  assert.deepEqual(markedMidi(helpKeysHtml(q, true)), [60, 64]);
  assert.equal(helpKeysHtml(q, true), helpsHtml(plain, q).match(/<div class="help-keys">(.*?)<\/div>/s)[1]);
});

test("Hörstufe mit Klaviatur-Hilfe: die Engine markiert erst nach der Antwort", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const items = HEAR_ITEMS.map((x) => ({ ...x, clef: "treble", helpMarks: x.hear }));
  const r = runHear(hearStub({ helps: ["klaviatur"] }), items);
  try {
    const keys = { innerHTML: null };
    r.ui.helpsBody.querySelector = (sel) => (sel === ".help-keys" ? keys : null);
    r.ui.helpsBody.querySelectorAll = () => [];
    assert.deepEqual(markedMidi(r.ui.helpsBody.innerHTML), [], "vor der Antwort keine Marke");
    assert.ok(r.ui.helpsBody.innerHTML.includes('class="help-keys"'));
    mock.timers.tick(hearMs(hearEvents(items[0])));
    assert.equal(keys.innerHTML, null, "vor der Antwort nicht ersetzt");
    r.click("Terz");
    assert.equal(r.state.answered, 1);
    assert.deepEqual(markedMidi(keys.innerHTML), [60, 64], "nach der Antwort c' und e' markiert");
  } finally { r.restore(); mock.timers.reset(); }
});

// Prüfung M3 (Welle 14, AP 5 [OFFEN] C 3): „Nochmal anhören“ (Taste W, Knopf) bei offener Vorführung beendet deren
// Klang und hält „Abspielen“ an, die Vorführung bleibt offen; umgekehrt beenden die Knöpfe der Vorführung den Klang der
// Aufgabe. Es klingt immer nur, was zuletzt gedrückt wurde.
test("Prüfung M3: W bei offener Vorführung beendet deren Klang (sie bleibt offen), ihre Knöpfe beenden den Klang der Aufgabe", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const A = hearAudio();
  const hadWindow = "window" in globalThis, oldWindow = globalThis.window;
  globalThis.window = { AudioContext: A.Ctx };
  setMuted(false); unlock();
  try {
    const { ui, doc } = noteDom();
    ui.helpsBody = anyEl(); ui.helps = fakeEl();
    const attrs = {};
    ui.hear = { hidden: true, textContent: "", ownerDocument: doc, getAttribute: (k) => (k in attrs ? attrs[k] : null), setAttribute: (k, v) => { attrs[k] = v; }, removeAttribute: (k) => { delete attrs[k]; }, focus() {}, contains() { return false; } };
    const frames = [{ step: 0, body: "", text: "a", tones: [g4, g4], beats: [2, 2] }, { step: 1, body: "", text: "b", tones: [g4], beats: [4] }, { step: 2, body: "", result: { title: "c" } }];
    let i = 0;
    const lv = { ...hearStub({ helps: ["tabelle"], helpTable: "<p>T</p>", demo: () => ({ steps: ["1 · A"], frames }) }), question: () => HEAR_ITEMS[i++ % HEAR_ITEMS.length] };
    startRound(lv, ui, { state: fresh(), save() {}, onFinish() {} });
    mock.timers.tick(hearMs(hearEvents(HEAR_ITEMS[0])));
    const b = ui.answers.querySelectorAll(".btn").find((x) => x.textContent === "Terz");
    ui.answers.onclick({ target: b });
    assert.equal(isWaiting(), true);
    ui.helpsBody.onclick({ target: target("[data-demo-btn]") });
    const root = ui.helpsBody.querySelector(".help-demo").querySelector("[data-demo-root]");
    // „Abspielen“ der Vorführung: Bild 1 klingt (zwei Töne g')
    let n = A.log.oscs.length;
    root.onclick({ target: { closest: () => ({ dataset: { act: "play" } }) } });
    const demoOscs = A.log.oscs.slice(n);
    assert.deepEqual(demoOscs.map((o) => Math.round(o.frequency.value)), [392, 392]);
    // Taste W: Klang der Vorführung beendet, Abspielen angehalten, die Aufgabe klingt (q.play: c', e' …)
    n = A.log.oscs.length;
    assert.equal(handleKey({ key: "w", preventDefault() {} }), true);
    demoOscs.forEach((o) => assert.equal(o.stops[o.stops.length - 1], 0, "Klang der Vorführung beendet"));
    const taskOscs = A.log.oscs.slice(n);
    assert.ok(taskOscs.length > 0 && taskOscs.every((o) => Math.round(o.frequency.value) !== 392), "die Aufgabe klingt");
    const count = root.querySelector(".demo-count");
    const before = count.textContent;
    mock.timers.tick(20000);
    assert.equal(count.textContent, before, "„Abspielen“ angehalten, kein Weiterblättern");
    assert.equal(ui.helpsBody.querySelector(".help-demo").hidden, false, "die Vorführung bleibt offen");
    assert.equal(isWaiting(), true);
    // noch einmal W, dann ein Knopf der Vorführung: der Klang der Aufgabe endet
    n = A.log.oscs.length;
    handleKey({ key: "w", preventDefault() {} });
    const again = A.log.oscs.slice(n);
    assert.ok(again.length > 0);
    ui.helpsBody.onclick({ target: target(".help-demo [data-act]") });
    again.forEach((o) => assert.equal(o.stops[o.stops.length - 1], 0, "Klang der Aufgabe beendet"));
    assert.equal(isWaiting(), true, "die Runde wartet weiter");
  } finally { stop(); stopAll(); setMuted(true); if (hadWindow) globalThis.window = oldWindow; else delete globalThis.window; mock.timers.reset(); }
});

// Korrektur iPhone (Sandra, 10.12.2026, K5): Grundschlag nach der Antwort in Notenwerte 8–10 „ein bisschen lauter“ –
// nur die unbetonten Schläge, nur nach der Antwort, nur ohne Hörklang; Hören (Vorzähler, Grundschlag) unverändert
test("Grundschlag nach der Antwort: Notenwerte 8–10 unbetont PULSE_PLAY_VOL, Schlag 1 und das Paket Hören ohne vol", async () => {
  const { PACKS } = await import("../src/packs/index.js");
  const { PULSE_PLAY_VOL, CLICK_VOL, CLICK_ACCENT_VOL } = await import("../src/audio.js");
  assert.equal(PULSE_PLAY_VOL, 0.168);
  assert.ok(Math.abs(PULSE_PLAY_VOL / CLICK_VOL - 1.4) < 1e-9, "× 1,4 (≈ +3 dB)");
  assert.ok(PULSE_PLAY_VOL < CLICK_ACCENT_VOL, "leiser als der betonte Klick des Vorzählers");
  const all = PACKS.flatMap((p) => p.levels).filter((l) => l.items);
  let laut = 0, hoer = 0;
  for (const l of all) for (let i = 0; i < 30; i++) {
    const q = l.question(null);
    if (!q.pulse) continue;
    const last = q.steps ? q.steps.length - 1 : 0;
    const vor = hearEvents(q, last).filter((e) => e.click), nach = hearEvents(q, last, { play: true }).filter((e) => e.click);
    assert.ok(nach.length > 0, l.id);
    if (l.hear) {
      hoer++;
      assert.ok([...vor, ...nach].every((e) => !("vol" in e)), `${l.id}: Hören unverändert`);
    } else {
      laut++;
      assert.ok(vor.every((e) => !("vol" in e)), l.id);
      for (const e of nach) assert.equal(e.vol, e.accent ? undefined : PULSE_PLAY_VOL, l.id);
      assert.ok(nach.some((e) => e.accent) && nach.some((e) => !e.accent), l.id);
    }
  }
  assert.ok(laut > 0 && hoer > 0, `${laut} Notenwerte-, ${hoer} Hör-Aufgaben`);
});

// Entscheidung Sandra 10.12.2026 („Nur bei Achtel warten“): nach „richtig“ wartet eine Stufe ohne Hilfen nur bei den
// Aufgaben mit dem Satz „… füllen einen Schlag.“ (q.waitOk); alle anderen wie vor der Korrektur
test("q.waitOk: nur Aufgaben mit „… füllen einen Schlag.“ warten nach „richtig“, die übrigen jeder Stufe wie vorher", async () => {
  const { PACKS } = await import("../src/packs/index.js");
  const { okWaits } = await import("../src/engine.js");
  // die Ausnahme selbst
  const lv = { autoNext: true, question: () => ({ display: "x" }) };
  assert.equal(waitsAfter(lv, true, "x", { waitOk: true }), true);
  assert.equal(waitsAfter(lv, true, "x", { waitOk: 1 }), false, "nur true");
  assert.equal(waitsAfter(lv, true, "x", {}), false);
  assert.equal(waitsAfter(lv, true, "x"), false);
  let warten = 0, weiter = 0;
  for (const p of PACKS) for (const level of p.levels) {
    if (typeof level.question !== "function") continue;
    const w = okWaits(level);
    let prev = null;
    for (let i = 0; i < 300; i++) {
      prev = level.question(prev, { notes: {}, round: [] });
      const t = feedbackText(prev, true), bridge = /(Zwei Achtel|Vier Sechzehntel) füllen einen Schlag\.$/.test(t);
      // waitOk genau dann, wenn der Satz dasteht
      assert.equal(prev.waitOk === true, bridge, `${level.id}: ${t}`);
      if (hasHelps(level)) continue;
      const got = waitsAfter(level, true, t, prev);
      if (bridge) { assert.equal(got, true, `${level.id}: ${t}`); warten++; }
      else { assert.equal(got, w, `${level.id}: ${t}`); if (!w && p.id === "notenwerte") weiter++; }
    }
  }
  assert.ok(warten > 50 && weiter > 100, `${warten} warten, ${weiter} laufen weiter`);
  const nw = PACKS.find((p) => p.id === "notenwerte").levels;
  for (const no of [3, 5, 7, 9, 10]) assert.equal(okWaits(nw[no - 1]), false, `notenwerte-${no}`);
  assert.equal(nw[9].autoNext, true);
});

test("Quelltext: die Runde gibt die Aufgabe an waitsAfter weiter (sonst wirkte q.waitOk nicht)", async () => {
  const src = readFileSync(new URL("../src/engine.js", import.meta.url), "utf8");
  assert.match(src, /if \(waitsAfter\(cur\(r\), ok, text, q\)\) \{/);
});

// Welle 15 G, C1 (Prüfung der Korrektur iPhone): die punktierte Achtel wartet nach „richtig“ nicht mehr (kein Satz, kein
// q.waitOk) – in Notenwerte 7 und 10 läuft sie weiter wie die übrigen Aufgaben der Stufe, ihr Text zählt wieder in
// okTextsMax und bleibt unter AUTO_OK_MAX; Stufe 6 hat Hilfen und wartet wie vorher. Achtel ohne Punkt warten weiter.
test("C1 (15 G): punktierte Achtel nach „richtig“ wie die Stufe (7, 10 weiter, 6 mit Hilfen wartet); Achtel ohne Punkt warten", async () => {
  const { PACKS } = await import("../src/packs/index.js");
  const { okWaits, okTextsMax } = await import("../src/engine.js");
  const nw = PACKS.find((p) => p.id === "notenwerte").levels;
  let punktiert = 0, achtel = 0;
  for (const level of nw) for (const it of level.items || []) {
    const q = it.make(), e = q.el;
    if (!e || e.v !== 8) continue;
    const got = waitsAfter(level, true, feedbackText(q, true), q);
    if (e.dot) {
      punktiert++;
      assert.equal(got, hasHelps(level) || okWaits(level), `${level.id} ${it.key}`);
      if (!hasHelps(level)) {
        assert.equal(got, false, `${level.id} ${it.key}: läuft weiter`);
        assert.ok(feedbackText(q, true).length <= AUTO_OK_MAX, feedbackText(q, true));
      }
    } else if (q.waitOk === true) { achtel++; assert.equal(got, true, `${level.id} ${it.key}`); }
  }
  assert.ok(punktiert >= 5 && achtel >= 4, `${punktiert} punktiert, ${achtel} Achtel`);
  for (const no of [7, 10]) assert.ok(okTextsMax(nw[no - 1]) <= AUTO_OK_MAX, `notenwerte-${no}`);
});

/* ---------- Welle Kadenz, AP 1: Akkorde nacheinander (q.playChords; PLAN Welle Kadenz, Abschnitte 5, 6, 8 Z10) ---------- */
import { playChordsOf, CHORDS_GAP, CHORDS_DUR } from "../src/engine.js";

const KD_C = [N("C", 4), N("E", 4), N("G", 4)], KD_F = [N("F", 4), N("A", 4), N("C", 5)], KD_G = [N("G", 4), N("H", 4), N("D", 5)];
const KD_CHORDS = [KD_C, KD_F, KD_G, KD_C];

test("Kadenz AP 1: CHORDS_GAP und CHORDS_DUR wie im Plan (Startwerte)", () => {
  assert.equal(CHORDS_GAP, 1000);
  assert.equal(CHORDS_DUR, 0.9);
});

test("playChordsOf: Akkorde bei brauchbarem Feld, sonst [] (fehlt, kein Array, weniger als zwei, leerer Akkord, keine Note)", () => {
  assert.equal(playChordsOf({ playChords: KD_CHORDS }), KD_CHORDS);
  assert.deepEqual(playChordsOf({ playChords: [KD_C, [N("F", 4, 1)]] }), [KD_C, [N("F", 4, 1)]]);
  const leer = [
    undefined, null, {}, { playChords: null }, { playChords: "C F G C" }, { playChords: {} }, { playChords: [] },
    { playChords: [KD_C] },                       // nur ein Akkord
    { playChords: [KD_C, []] },                   // leerer Akkord
    { playChords: [KD_C, KD_F[0]] },              // Note statt Akkord
    { playChords: [KD_C, [60, 64, 67]] },         // MIDI-Nummern sind keine Noten { letter, octave, acc }
    { playChords: [KD_C, [{ letter: "X", octave: 4, acc: 0 }]] },
    { playChords: [KD_C, [{ letter: "C", octave: 4.5, acc: 0 }]] },
    { playChords: [KD_C, [{ letter: "C", octave: 4 }]] },
    { playChords: [KD_C, [null]] },
  ];
  leer.forEach((q, i) => assert.deepEqual(playChordsOf(q), [], `Fall ${i}`));
});

test("hearEvents mit playChords: nach der Antwort Akkord k bei k · CHORDS_GAP, je Ton TONE_VOL/√n und CHORDS_DUR; vor q.play/playTogether/pulse", () => {
  const q = { playChords: KD_CHORDS, play: [a4], playTogether: true, pulse: true, note: d4 };
  const ev = hearEvents(q, 0, { play: true });
  assert.equal(ev.length, 12);
  assert.ok(ev.every((e) => !e.click), "kein Grundschlag");
  KD_CHORDS.forEach((ch, k) => {
    const part = ev.slice(3 * k, 3 * k + 3);
    assert.deepEqual(part.map((e) => e.note), ch);
    part.forEach((e) => {
      near(e.at, (k * CHORDS_GAP) / 1000, `Akkord ${k}`);
      assert.equal(e.dur, CHORDS_DUR);
      near(e.vol, TONE_VOL / Math.sqrt(3));
    });
  });
  // zwei Töne: TONE_VOL/√2
  const zwei = hearEvents({ playChords: [[c4, g4], [d4, a4]] }, 0, { play: true });
  zwei.forEach((e) => near(e.vol, TONE_VOL / Math.SQRT2));
  near(zwei[2].at, CHORDS_GAP / 1000);
  // Länge der Planung: letzter Einsatz + Ausklang + Vorlauf
  near(scheduleLength(ev), HEAR_LEAD + 3 * CHORDS_GAP / 1000 + toneEnd(CHORDS_DUR));
});

test("hearEvents: playChords wirkt nur nach der Antwort und nur, wenn brauchbar (sonst wie ohne das Feld)", () => {
  const base = { hear: [c4, e4], hearMode: "sequence", play: [c4, e4, g4], playTogether: true };
  // vor der Antwort: Hörklang wie ohne playChords
  assert.deepEqual(hearEvents({ ...base, playChords: KD_CHORDS }), hearEvents(base));
  assert.deepEqual(hearEvents({ ...base, playChords: KD_CHORDS }, 0, {}), hearEvents(base, 0, {}));
  // unbrauchbares Feld: nach der Antwort wie ohne (Zusammenklang aus q.play)
  for (const pc of [[KD_C], [KD_C, []], "x"]) {
    assert.deepEqual(hearEvents({ ...base, playChords: pc }, 0, { play: true }), hearEvents(base, 0, { play: true }));
  }
  // Gegenprobe: das brauchbare Feld ändert die Planung wirklich
  assert.notDeepEqual(hearEvents({ ...base, playChords: KD_CHORDS }, 0, { play: true }), hearEvents(base, 0, { play: true }));
});

test("q.playChords fehlt in jeder Aufgabe der Pakete vor der Welle Kadenz (Klang dort unverändert)", () => {
  // Pakete der Welle Kadenz setzen das Feld in Stufen 7 und 8; alle anderen nie (PLAN Welle Kadenz, Abschnitt 6)
  // geändert (Welle Hören 2, AP 5a): „Hören 2“ (später als die Welle Kadenz) setzt q.playChords in den Stufen 5–8
  // (PLAN Welle „Hören 2“, Abschnitt 6; geprüft in test/packs/klang.test.js) – der Test gilt weiter für jedes Paket vor
  // der Welle Kadenz; die Untergrenze 74 · 20 bleibt
  let n = 0;
  for (const pack of PACKS.filter((p) => p.id !== "kadenz" && p.id !== "klang")) for (const level of pack.levels) {
    let prev = null;
    for (let i = 0; i < 20; i++) {
      const q = level.question(prev, { state: fresh(), round: [] });
      assert.equal(q.playChords, undefined, level.id);
      assert.deepEqual(playChordsOf(q), [], level.id);
      prev = q; n++;
    }
  }
  assert.ok(n >= 74 * 20, `${n} Aufgaben`);
});

// Z10: Der Klang aus q.playChords läuft über die Planung (sound) – „Nächste Aufgabe“, Ansichtswechsel (stop) und Ton aus
// beenden ihn. Probe-Stufe ohne level.hear und ohne q.pulse (wie Kadenz 7/8).
const KD_Q = (key) => ({ key, prompt: "Welcher Akkord fehlt?", choices: ["F", "Fm", "G"], answer: "F", display: "F", playChords: KD_CHORDS, svg: "<svg></svg>" });
const kdStub = () => ({ id: "kadenz-probe", no: 1, input: "choices", autoNext: false, check: (qq, v) => v === qq.answer });

test("Z10: playChords nach der Antwort über die Planung – vier Akkorde zu je drei Tönen, Einsatz im Abstand CHORDS_GAP", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const r = runHear(kdStub(), [KD_Q("a"), KD_Q("b")]);
  try {
    assert.equal(r.log.oscs.length, 0, "vor der Antwort klingt nichts");
    r.click("F");
    const o = r.log.oscs.filter((x) => x.type === "triangle");
    assert.equal(o.length, 12);
    assert.deepEqual(o.map((x) => Math.round(x.frequency.value * 100) / 100), hz(...KD_CHORDS.flat()));
    o.forEach((x, i) => near(x.starts[0], HEAR_LEAD + Math.floor(i / 3) * CHORDS_GAP / 1000, `Ton ${i}`));
    assert.equal(activeCount(), 1, "eine laufende Planung");
    // nichts über Zeitgeber: auch nach dem ganzen Klang kommt kein Oszillator dazu
    mock.timers.tick(5000);
    assert.equal(r.log.oscs.length, 12);
  } finally { r.restore(); mock.timers.reset(); }
});

test("Z10: „Nächste Aufgabe“, Ansichtswechsel und Ton aus beenden den Klang aus playChords", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  let r = runHear(kdStub(), [KD_Q("a"), KD_Q("b")]);
  try {
    r.click("F");
    const o = r.log.oscs.slice();
    assert.equal(o.length, 12);
    r.next();
    o.forEach((x) => assert.equal(x.stops[x.stops.length - 1], 0, "stop(0) beim Weitergehen"));
    assert.equal(activeCount(), 0);
    assert.equal(r.ui.count.textContent, "2 / 10");
    // Ansichtswechsel (engine.stop)
    r.click("F");
    const o2 = r.log.oscs.slice(12);
    assert.equal(o2.length, 12);
    stop();
    o2.forEach((x) => assert.equal(x.stops[x.stops.length - 1], 0, "stop(0) beim Ansichtswechsel"));
    assert.equal(activeCount(), 0);
  } finally { r.restore(); mock.timers.reset(); }
  r = runHear(kdStub(), [KD_Q("a"), KD_Q("b")]);
  try {
    r.click("F");
    const o = r.log.oscs.slice();
    setMuted(true); // wie app.js nach dem Tippen auf 🔇
    o.forEach((x) => assert.equal(x.stops[x.stops.length - 1], 0, "stop(0) bei Ton aus"));
    assert.equal(activeCount(), 0);
  } finally { r.restore(); mock.timers.reset(); }
});

test("Z10 Gegenprobe: unbrauchbares playChords nimmt den alten Weg (playChord sofort, nicht über die Planung)", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const q = (key) => ({ ...KD_Q(key), playChords: [KD_C], play: KD_F, playTogether: true });
  const r = runHear(kdStub(), [q("a"), q("b")]);
  try {
    r.click("F");
    const o = r.log.oscs.filter((x) => x.type === "triangle");
    assert.deepEqual(o.map((x) => Math.round(x.frequency.value * 100) / 100), hz(...KD_F));
    o.forEach((x) => near(x.starts[0], 0, "playChord startet ohne Vorlauf"));
    assert.equal(activeCount(), 0, "keine Planung");
  } finally { r.restore(); mock.timers.reset(); }
});

test("Quelltext: playChords nur über playChordsOf gelesen; Bedingung der Planung nennt es", () => {
  const src = readFileSync(new URL("../src/engine.js", import.meta.url), "utf8");
  const reads = [...src.matchAll(/\.playChords\b/g)].map((m) => src.slice(src.lastIndexOf("\n", m.index) + 1, src.indexOf("\n", m.index)));
  assert.equal(reads.filter((l) => !/^\s*\/\//.test(l)).length, 1, reads.join("\n"));
  assert.match(src, /if \(hearing \|\| q\.pulse \|\| playChordsOf\(q\)\.length\) \{/);
});

/* ---------- Welle „Hören 2“, AP 1: Klänge nacheinander vor der Antwort (q.hearChords, data-chords; PLAN Welle „Hören 2“, Abschnitte 5, 6, 8 Z10) ---------- */
import { hearChordsOf, KEINE_KLAENGE, playButton } from "../src/engine.js";

const H2_D7 = [N("G", 4), N("H", 4), N("D", 5), N("F", 5)], H2_T = [N("C", 5), N("E", 5), N("G", 5)];
const H2_AUFL = [H2_D7, H2_T, [N("F", 5)], [N("E", 5)]];
const H2_FOLGE = [KD_C, KD_F, KD_G, KD_C];

test("Hören 2 AP 1: KEINE_KLAENGE ist ein eingefrorenes leeres Array, bei jedem Aufruf dasselbe Objekt", () => {
  assert.ok(Array.isArray(KEINE_KLAENGE)); assert.equal(KEINE_KLAENGE.length, 0); assert.ok(Object.isFrozen(KEINE_KLAENGE));
  assert.equal(hearChordsOf(undefined), KEINE_KLAENGE); assert.equal(hearChordsOf(null), KEINE_KLAENGE);
  assert.equal(hearChordsOf({}), KEINE_KLAENGE); assert.equal(hearChordsOf({}, 1), KEINE_KLAENGE);
  assert.equal(hearChordsOf({ hear: [c4, e4], steps: [{}, {}] }, 0), hearChordsOf({ hear: [g4] }, 1));
});

test("hearChordsOf: brauchbares Feld (Noten, MIDI-Nummern, gemischt), sonst KEINE_KLAENGE bei jedem unbrauchbaren Wert", () => {
  assert.equal(hearChordsOf({ hearChords: H2_AUFL }), H2_AUFL);
  const midiKlaenge = [[67, 71, 74, 77], [72, 76, 79]];
  assert.equal(hearChordsOf({ hearChords: midiKlaenge }), midiKlaenge);
  const grenzen = [[0], [127]];
  assert.equal(hearChordsOf({ hearChords: grenzen }), grenzen);
  const gemischt = [[c4, 64], [N("F", 4, 1)]];
  assert.equal(hearChordsOf({ hearChords: gemischt }), gemischt);
  const unbrauchbar = [
    null, undefined, "C F G C", 4, {}, [],
    [KD_C],                                         // nur ein Klang
    [KD_C, []],                                     // leerer Klang
    [KD_C, KD_F[0]],                                // Note statt Klang
    [KD_C, 60],                                     // MIDI-Nummer statt Klang
    [KD_C, [128]], [KD_C, [-1]], [KD_C, [60.5]], [KD_C, ["60"]], [KD_C, [NaN]],
    [KD_C, [{ letter: "X", octave: 4, acc: 0 }]],
    [KD_C, [{ letter: "C", octave: 4.5, acc: 0 }]],
    [KD_C, [{ letter: "C", octave: 4 }]],
    [KD_C, [null]], [KD_C, [undefined]],
    { 0: KD_C, 1: KD_F, length: 2 },                // kein Array
  ];
  unbrauchbar.forEach((v, i) => {
    assert.equal(hearChordsOf({ hearChords: v }), KEINE_KLAENGE, `Fall ${i}`);
    assert.equal(hearChordsOf({ hearChords: v, steps: [{ hearChords: v }] }, 0), KEINE_KLAENGE, `Schritt, Fall ${i}`);
    // ein unbrauchbares Feld des Schritts fällt auf das brauchbare q.hearChords zurück
    assert.equal(hearChordsOf({ hearChords: H2_FOLGE, steps: [{ hearChords: v }] }, 0), H2_FOLGE, `Rückfall, Fall ${i}`);
  });
  // playChords zählt hier nicht (und umgekehrt)
  assert.equal(hearChordsOf({ playChords: H2_FOLGE }), KEINE_KLAENGE);
  assert.deepEqual(playChordsOf({ hearChords: H2_FOLGE }), []);
});

test("hearChordsOf: Schritt mit eigenem Feld, sonst q.hearChords; Schritte ohne Objekt, außerhalb und ohne steps", () => {
  const zwei = [KD_C, KD_F];
  const q = { hearChords: H2_FOLGE, steps: [{ hearChords: zwei }, {}] };
  assert.equal(hearChordsOf(q, 0), zwei);
  assert.equal(hearChordsOf(q), zwei, "Voreinstellung Schritt 0");
  assert.equal(hearChordsOf(q, 1), H2_FOLGE);
  assert.equal(hearChordsOf(q, 5), H2_FOLGE, "Schritt außerhalb");
  assert.equal(hearChordsOf({ hearChords: H2_FOLGE, steps: [null, "x", 3] }, 0), H2_FOLGE);
  assert.equal(hearChordsOf({ hearChords: H2_FOLGE, steps: [null, "x", 3] }, 1), H2_FOLGE);
  assert.equal(hearChordsOf({ hearChords: H2_FOLGE, steps: "ab" }, 0), H2_FOLGE);
  // nur der Schritt hat das Feld
  const nurSchritt = { steps: [{ hearChords: zwei }, {}] };
  assert.equal(hearChordsOf(nurSchritt, 0), zwei);
  assert.equal(hearChordsOf(nurSchritt, 1), KEINE_KLAENGE);
});

test("hearEvents mit hearChords: vor der Antwort Klang k bei k · CHORDS_GAP, je Ton TONE_VOL/√n und CHORDS_DUR; hear, hearMode, countIn, pulse zählen nicht", () => {
  const q = { hearChords: H2_AUFL, hear: [a4, d4], hearMode: "both", countIn: 4, pulse: true };
  const ev = hearEvents(q);
  assert.equal(ev.length, 4 + 3 + 1 + 1);
  assert.ok(ev.every((e) => !e.click), "kein Vorzähler, kein Grundschlag");
  let i = 0;
  H2_AUFL.forEach((ch, k) => {
    const part = ev.slice(i, i + ch.length); i += ch.length;
    assert.deepEqual(part.map((e) => e.note), ch);
    part.forEach((e) => {
      near(e.at, (k * CHORDS_GAP) / 1000, `Klang ${k}`);
      assert.equal(e.dur, CHORDS_DUR);
      near(e.vol, TONE_VOL / Math.sqrt(ch.length), `Klang ${k}`);
    });
  });
  // Risiko 3: vier Töne zugleich zusammen 2 · TONE_VOL (0,44), drei TONE_VOL · √3 (etwa 0,38)
  near(ev.slice(0, 4).reduce((s, e) => s + e.vol, 0), 2 * TONE_VOL);
  near(ev.slice(4, 7).reduce((s, e) => s + e.vol, 0), TONE_VOL * Math.sqrt(3));
  // Dauer der Planung (Hörsperre): letzter Einsatz + Ausklang + Vorlauf
  near(scheduleLength(ev), HEAR_LEAD + 3 * CHORDS_GAP / 1000 + toneEnd(CHORDS_DUR));
  assert.equal(hearMs(ev), Math.ceil((HEAR_LEAD + 3 + toneEnd(CHORDS_DUR)) * 1000 - 1e-6));
  // MIDI-Nummern gehen unverändert in die Planung (audio spielt beides)
  const m = hearEvents({ hearChords: [[60, 64], [62]] });
  assert.deepEqual(m.map((e) => [e.note, e.at]), [[60, 0], [64, 0], [62, CHORDS_GAP / 1000]]);
  near(m[0].vol, TONE_VOL / Math.SQRT2); near(m[2].vol, TONE_VOL);
});

test("hearEvents: hearChords nur vor der Antwort und nur, wenn brauchbar; Schritt mit eigenem Feld", () => {
  const base = { hear: [c4, e4], hearMode: "together", play: [c4, e4, g4], playTogether: true };
  // nach der Antwort zählt hearChords nicht (dort q.play bzw. playChords)
  assert.deepEqual(hearEvents({ ...base, hearChords: H2_FOLGE }, 0, { play: true }), hearEvents(base, 0, { play: true }));
  assert.deepEqual(hearEvents({ ...base, hearChords: H2_FOLGE, playChords: KD_CHORDS }, 0, { play: true }), hearEvents({ ...base, playChords: KD_CHORDS }, 0, { play: true }));
  // unbrauchbar: wie ohne das Feld
  for (const hc of [[KD_C], [KD_C, []], "x", [KD_C, [128]]]) assert.deepEqual(hearEvents({ ...base, hearChords: hc }), hearEvents(base));
  // Gegenprobe: das brauchbare Feld ändert die Planung wirklich
  assert.notDeepEqual(hearEvents({ ...base, hearChords: H2_FOLGE }), hearEvents(base));
  // Schritt mit eigenem Feld (Stufe 7: erst zwei Akkorde, dann alle vier)
  const q = { hearChords: H2_FOLGE, steps: [{ hearChords: [KD_C, KD_F] }, {}] };
  assert.equal(hearEvents(q, 0).length, 6);
  assert.equal(hearEvents(q, 1).length, 12);
  assert.deepEqual(hearEvents(q, 1), hearEvents({ hearChords: H2_FOLGE }));
  near(hearEvents(q, 0)[5].at, CHORDS_GAP / 1000);
});

test("hearChanged mit hearChords: anderer Klang des Schritts → true, gleicher (oder keiner) → false", () => {
  const zwei = [KD_C, KD_F];
  assert.equal(hearChanged({ hearChords: H2_FOLGE, steps: [{ hearChords: zwei }, {}] }, 0, 1), true);
  assert.equal(hearChanged({ hearChords: H2_FOLGE, steps: [{}, {}] }, 0, 1), false);
  assert.equal(hearChanged({ hearChords: H2_AUFL, steps: [{}, {}] }, 0, 1), false, "Stufe 5/6: derselbe Klang in beiden Schritten");
  assert.equal(hearChanged({ steps: [{ hearChords: zwei }, {}] }, 0, 1), true);
  // Prüfung C1: Schritt 0 mit Klängen, Schritt 1 ohne (dort q.hear) → anders (hält „||“ gegen „&&“)
  assert.equal(hearChanged({ hear: [c4, e4], steps: [{ hearChords: zwei }, {}] }, 0, 1), true);
  assert.equal(hearChanged({ hear: [c4, e4], steps: [{}, { hearChords: zwei }] }, 0, 1), true);
  // Prüfung C1: zwei verschiedene Klangfolgen gleicher Länge → anders (hält „ca !== cb“ gegen den Vergleich der Längen)
  assert.equal(hearChanged({ steps: [{ hearChords: zwei }, { hearChords: [KD_G, KD_C] }] }, 0, 1), true);
  assert.equal(hearChanged({ hearChords: [KD_G, KD_C], steps: [{ hearChords: zwei }, {}] }, 0, 1), true);
  // ohne Feld wie vorher: nur hear und hearMode
  assert.equal(hearChanged({ hear: [c4, e4], steps: [{}, {}] }, 0, 1), false);
  assert.equal(hearChanged({ hear: [c4, e4, g4], steps: [{ hear: [c4, e4] }, {}] }, 0, 1), true);
});

// Altes hearChanged (Stand 94c6d11, Zeichen für Zeichen) als Vergleich
const hearChangedAlt = (q, a, b) => { const x = hearOf(q, a), y = hearOf(q, b); return x.hear !== y.hear || x.hearMode !== y.hearMode; };

// geändert (Welle Hören 2, AP 5a): „Hören 2“ steht jetzt in PACKS und setzt hearChords in den Stufen 5–8 (PLAN Welle
// „Hören 2“, Abschnitt 6; Form geprüft in test/packs/klang.test.js) – der Test gilt für jede Stufe der acht Pakete
// von vor der Welle (ALTE_PACKS); die Zahlen bleiben (82 · 60, 10 · 60)
const ALTE_PACKS = PACKS.filter((p) => p.id !== "klang");
test("Jede Aufgabe jeder Stufe aus PACKS (60 je Stufe): ohne hearChords; hearChordsOf ist in jedem Schritt KEINE_KLAENGE, hearChanged und hearEvents wie vorher", () => {
  let n = 0, schritte = 0, hoer = 0;
  for (const pack of ALTE_PACKS) for (const level of pack.levels) {
    let prev = null;
    for (let i = 0; i < 60; i++) {
      const q = level.question(prev, { state: fresh(), round: [] });
      assert.equal(q.hearChords, undefined, level.id);
      const steps = Array.isArray(q.steps) ? q.steps.length : 1;
      for (let s = 0; s < Math.max(steps, 2); s++) {
        if (q.steps && q.steps[s]) assert.equal(q.steps[s].hearChords, undefined, `${level.id} Schritt ${s}`);
        assert.equal(hearChordsOf(q, s), KEINE_KLAENGE, `${level.id} Schritt ${s}`);
      }
      for (let a = 0; a < steps; a++) for (let b = 0; b < steps; b++) {
        assert.equal(hearChanged(q, a, b), hearChangedAlt(q, a, b), `${level.id} ${a}→${b}`);
        if (a !== b) schritte++;
      }
      if (level.hear) {
        hoer++;
        // Planung vor der Antwort: kein Klang aus hearChords (Länge und Töne wie aus hearOf)
        const ev = hearEvents(q, 0);
        assert.ok(ev.length > 0, level.id);
        assert.ok(ev.every((e) => e.dur !== CHORDS_DUR || e.click), `${level.id}: keine Klänge mit CHORDS_DUR`);
      }
      prev = q; n++;
    }
  }
  assert.equal(n, ALTE_PACKS.reduce((s, p) => s + p.levels.length, 0) * 60);
  assert.equal(ALTE_PACKS.length, 8, "die acht Pakete von vor der Welle Hören 2");
  assert.ok(n >= 82 * 60, `${n} Aufgaben`);
  assert.ok(schritte > 0, "zweischrittige Aufgaben kommen vor");
  assert.ok(hoer >= 10 * 60, `${hoer} Hör-Aufgaben`);
});

test("parsePlayAttr mit data-chords: gültig → chords (Arrays der MIDI-Nummern), playAttrQuestion → { hearChords }", () => {
  const p = parsePlayAttr({ play: "67,71,74,77,72,76,79", chords: "4,3" });
  assert.deepEqual(p, { notes: [67, 71, 74, 77, 72, 76, 79], together: false, beats: null, countIn: 0, pulse: false, chords: [[67, 71, 74, 77], [72, 76, 79]] });
  assert.deepEqual(parsePlayAttr({ play: "60, 64 ,67,65", chords: " 2 , 1,1 " }).chords, [[60, 64], [67], [65]]);
  assert.deepEqual(parsePlayAttr({ play: "60,62", chords: "1,1" }).chords, [[60], [62]]);
  assert.deepEqual(playAttrQuestion(p), { hearChords: [[67, 71, 74, 77], [72, 76, 79]] });
  // über hearEvents wie q.hearChords
  const ev = hearEvents(playAttrQuestion(p));
  assert.deepEqual(ev, hearEvents({ hearChords: [[67, 71, 74, 77], [72, 76, 79]] }));
  assert.equal(ev.length, 7); near(ev[4].at, CHORDS_GAP / 1000);
  // ohne das Attribut: kein Schlüssel chords (vorhandene Tests vergleichen mit deepEqual)
  const ohne = parsePlayAttr({ play: "60,64" });
  assert.equal("chords" in ohne, false);
  assert.equal("hearChords" in playAttrQuestion(ohne), false);
});

test("parsePlayAttr mit data-chords: jede ungültige Form → null", () => {
  const P = "67,71,74,77,72,76,79";
  const bad = [
    { play: P, chords: "4,2" },                       // Summe kleiner
    { play: P, chords: "4,4" },                       // Summe größer
    { play: P, chords: "7" },                         // nur ein Klang
    { play: P, chords: "" },                          // leer
    { play: P, chords: " " },
    { play: P, chords: "4,,3" }, { play: P, chords: "4,3," },
    { play: P, chords: "0,4,3" },                     // Größe 0
    { play: P, chords: "-1,4,4" },                    // negativ
    { play: P, chords: "3.5,3.5" },                   // keine ganze Zahl
    { play: P, chords: "4,3a" }, { play: P, chords: "4;3" }, { play: P, chords: "04,3" }, { play: P, chords: "4,+3" }, { play: P, chords: "4,3e0" },
    { play: P, chords: 7 },                           // kein Text
    { play: P, chords: "4,3", beats: "1,1,1,1,1,1,1" },
    { play: P, chords: "4,3", beats: "" },
    { play: P, chords: "4,3", together: "" },
    { play: P, chords: "4,3", countIn: "4" },
    { play: P, chords: "4,3", countIn: "" },
    { play: P, chords: "4,3", pulse: "" },
    { play: "60,r", chords: "1,1" },                  // Pause
    { play: "60,r", chords: "1,1", beats: "1,1" },
    { play: "", chords: "1,1" },
    { play: "60,128", chords: "1,1" },
  ];
  bad.forEach((ds, i) => assert.equal(parsePlayAttr(ds), null, `Fall ${i}: ${JSON.stringify(ds)}`));
});

// Knöpfe mit data-* aus dem HTML: dataset wie im Browser (data-count-in → countIn)
const datasetsIn = (html) => [...String(html || "").matchAll(/<button([^>]*)>/g)].filter((m) => /\sdata-play=/.test(m[1])).map((m) => {
  const ds = {};
  for (const a of m[1].matchAll(/\sdata-([\w-]+)(?:="([^"]*)")?/g)) ds[a[1].replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = a[2] === undefined ? "" : a[2];
  return ds;
});

test("Jeder vorhandene Abspielknopf der Hilfen (60 Aufgaben je Stufe) und Lerntafeln aus PACKS: kein data-chords, parsePlayAttr ohne Schlüssel chords", () => {
  const pruefe = (ds, wo) => {
    assert.equal(ds.chords, undefined, wo);
    const p = parsePlayAttr(ds);
    assert.ok(p, `${wo}: ${JSON.stringify(ds)}`);
    assert.equal("chords" in p, false, wo);
    assert.equal(hearChordsOf(playAttrQuestion(p)), KEINE_KLAENGE, wo);
  };
  // geändert (Welle Hören 2, AP 5a): die Knöpfe von „Hören 2“ tragen data-chords (akkordBtn, PLAN Abschnitt 4) – der
  // Test gilt für die Pakete von vor der Welle (ALTE_PACKS); für „Hören 2“ unten: jeder Knopf mit data-chords ergibt
  // über parsePlayAttr einen gültigen Klang (Untergrenzen aus den Hilfen 5, 7 und den Tafeln 3, 5)
  let hilfen = 0, tafeln = 0;
  for (const pack of ALTE_PACKS) for (const level of pack.levels) {
    if (!hasHelps(level)) continue;
    let prev = null;
    for (let i = 0; i < 60; i++) {
      const q = level.question(prev, { state: fresh(), round: [] });
      for (const ds of datasetsIn(helpsHtml(level, q, { state: fresh() }))) { pruefe(ds, level.id); hilfen++; }
      prev = q;
    }
  }
  for (const pack of ALTE_PACKS) for (const card of pack.learn || []) {
    for (const ds of datasetsIn(card.render({ state: fresh() }))) { pruefe(ds, `${pack.id}: ${card.title || ""}`); tafeln++; }
  }
  // „Hören 2“ (Prüfung AP 5a, C3): jeder Knopf ist gültig, mit data-chords ein Klang aus mindestens zwei Akkorden; die
  // Zahl der Knöpfe [mit data-chords, ohne] je Quelle fest – je Aufgabe einer Stufe dieselbe (60 Aufgaben je Stufe),
  // je Lerntafel 1 … 6 (gezählt am 21.12.2026 aus einem Lauf: Hilfen 1 [0, 8], 3 [0, 12], 5 [1, 2], 7 [2, 0];
  // Tafeln 1 [0, 12], 3 [1, 2], 5 [4, 0], die übrigen ohne Knopf)
  const klang = PACKS.find((p) => p.id === "klang");
  const pruefeKlang = (ds, wo) => {
    const p = parsePlayAttr(ds);
    assert.ok(p, `${wo}: ${JSON.stringify(ds)}`);
    if (ds.chords === undefined) { assert.equal("chords" in p, false, wo); return 0; }
    assert.ok(Array.isArray(p.chords) && p.chords.length >= 2, wo);
    assert.deepEqual(hearChordsOf(playAttrQuestion(p)), p.chords, wo);
    return 1;
  };
  const zaehle = (html, wo) => {
    const ds = datasetsIn(html);
    const mit = ds.reduce((n, d) => n + pruefeKlang(d, wo), 0);
    return [mit, ds.length - mit];
  };
  const HILFEN_KLANG = { "klang-1": [0, 8], "klang-3": [0, 12], "klang-5": [1, 2], "klang-7": [2, 0] };
  const TAFELN_KLANG = [[0, 12], [0, 0], [1, 2], [0, 0], [4, 0], [0, 0]];
  assert.deepEqual(klang.levels.filter(hasHelps).map((l) => l.id), Object.keys(HILFEN_KLANG));
  let aufgabenKlang = 0;
  for (const level of klang.levels.filter(hasHelps)) {
    let prev = null;
    for (let i = 0; i < 60; i++) {
      const q = level.question(prev, { state: fresh(), round: [] });
      assert.deepEqual(zaehle(helpsHtml(level, q, { state: fresh() }), level.id), HILFEN_KLANG[level.id], `${level.id} Aufgabe ${i}`);
      prev = q; aufgabenKlang++;
    }
  }
  assert.equal(aufgabenKlang, 4 * 60);
  assert.deepEqual((klang.learn || []).map((card) => zaehle(card.render({ state: fresh() }), `klang: ${card.title || ""}`)), TAFELN_KLANG);
  // Untergrenzen: es gibt solche Knöpfe wirklich (Paket „Hören“: Hilfen 1, 3, 5, 7, 9 und 12 Knöpfe der Lerntafeln)
  assert.ok(hilfen >= 5 * 60 * 2, `${hilfen} Knöpfe in Hilfen`);
  assert.ok(tafeln >= 12, `${tafeln} Knöpfe in Lerntafeln`);
});

// Z10: Der Klang aus q.hearChords läuft über die Planung – Hörsperre = hearMs der Ereignisse; Ansichtswechsel, Ton aus
// und „Nächste Aufgabe“ beenden ihn; Schritt 2 mit eigenem Klang klingt beim Schrittwechsel genau einmal von selbst.
const H2_Q = (key, extra = {}) => ({
  key, prompt: "Wohin geht die Stimme?", choices: ["aufwärts", "abwärts"], answer: "abwärts", display: "abwärts", reveal: "Richtig wäre: abwärts.",
  hearChords: H2_AUFL, playChords: H2_AUFL, svg: "<svg></svg>", statKey: "Probe (Hören 2)", ...extra,
});

test("Z10: hearChords vor der Antwort über die Planung – Töne, Einsatz im Abstand CHORDS_GAP, Hörsperre bis hearMs, keine Zeitgeber je Klang", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const r = runHear(hearStub(), [H2_Q("a"), H2_Q("b")]);
  try {
    const o = r.log.oscs.filter((x) => x.type === "triangle");
    assert.deepEqual(o.map((x) => Math.round(x.frequency.value * 100) / 100), hz(...H2_AUFL.flat()));
    const k = [0, 0, 0, 0, 1, 1, 1, 2, 3];
    o.forEach((x, i) => near(x.starts[0], HEAR_LEAD + k[i] * CHORDS_GAP / 1000, `Ton ${i}`));
    assert.equal(activeCount(), 1, "eine laufende Planung");
    assert.equal(isHearLocked(), true);
    const lockMs = hearMs(hearEvents(H2_Q("a")));
    mock.timers.tick(lockMs - 1);
    r.click("abwärts"); assert.equal(r.state.answered, 0, "eine Millisekunde vorher noch gesperrt");
    // nichts über Zeitgeber: während der ganzen Sperre kommt kein Oszillator dazu
    assert.equal(r.log.oscs.length, 9);
    mock.timers.tick(1);
    assert.equal(isHearLocked(), false);
    // „Nochmal anhören“ (W): dieselben Klänge noch einmal, ohne Sperre
    let n = r.log.oscs.length;
    r.key("w");
    assert.deepEqual(r.tones(n), hz(...H2_AUFL.flat()));
    assert.equal(isHearLocked(), false);
    r.click("abwärts");
    assert.equal(r.state.answered, 1); assert.equal(r.state.correct, 1);
  } finally { r.restore(); mock.timers.reset(); }
});

test("Z10: Ansichtswechsel, Ton aus und „Nächste Aufgabe“ beenden den Klang aus hearChords", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  let r = runHear(hearStub(), [H2_Q("a"), H2_Q("b")]);
  try {
    const o = r.log.oscs.slice();
    assert.equal(o.length, 9);
    stop(); // Ansichtswechsel
    o.forEach((x) => assert.equal(x.stops[x.stops.length - 1], 0, "stop(0) beim Ansichtswechsel"));
    assert.equal(activeCount(), 0);
    assert.equal(isHearLocked(), false);
  } finally { r.restore(); mock.timers.reset(); }
  mock.timers.enable({ apis: ["setTimeout"] });
  r = runHear(hearStub(), [H2_Q("a"), H2_Q("b")]);
  try {
    const o = r.log.oscs.slice();
    setMuted(true); // wie app.js nach dem Tippen auf 🔇
    o.forEach((x) => assert.equal(x.stops[x.stops.length - 1], 0, "stop(0) bei Ton aus"));
    assert.equal(activeCount(), 0);
  } finally { r.restore(); mock.timers.reset(); }
  mock.timers.enable({ apis: ["setTimeout"] });
  r = runHear(hearStub(), [H2_Q("a"), H2_Q("b")]);
  try {
    mock.timers.tick(hearMs(hearEvents(H2_Q("a"))));
    // W: Klang der Aufgabe noch einmal; die Antwort beendet ihn (danach klingt playChords)
    let n = r.log.oscs.length;
    r.key("w");
    const w = r.log.oscs.slice(n);
    assert.equal(w.length, 9);
    r.click("abwärts");
    w.forEach((x) => assert.equal(x.stops[x.stops.length - 1], 0, "stop(0) bei der Antwort"));
    const nach = r.log.oscs.slice(n + 9);
    assert.equal(nach.length, 9, "nach der Antwort playChords");
    assert.equal(isWaiting(), true);
    // „Nächste Aufgabe“: Klang beendet, die neue Aufgabe klingt von selbst (hearChords)
    n = r.log.oscs.length;
    r.next();
    nach.forEach((x) => assert.equal(x.stops[x.stops.length - 1], 0, "stop(0) bei „Nächste Aufgabe“"));
    assert.equal(r.ui.count.textContent, "2 / 10");
    assert.deepEqual(r.tones(n), hz(...H2_AUFL.flat()));
    assert.equal(activeCount(), 1);
    assert.equal(isHearLocked(), true);
  } finally { r.restore(); mock.timers.reset(); }
});

test("Z10: Schritt 2 mit eigenem Klang (Stufe 7: zwei Akkorde, dann alle vier) klingt beim Schrittwechsel genau einmal von selbst; ohne eigenes Feld nicht", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const q = H2_Q("s", {
    hearChords: H2_FOLGE, playChords: H2_FOLGE, answer: "IV", display: "IV",
    steps: [
      { prompt: "Welcher Akkord kommt als zweiter?", choices: ["IV", "V"], answer: "IV", hearChords: [KD_C, KD_F] },
      { prompt: "Und der dritte?", choices: ["IV", "V"], answer: "V" },
    ],
  });
  const r = runHear(hearStub({ twoSteps: true }), [q]);
  try {
    assert.deepEqual(r.tones(), hz(...KD_C, ...KD_F), "Schritt 1: Tonika und zweiter Akkord");
    mock.timers.tick(hearMs(hearEvents(q, 0)));
    r.click("IV");
    let n = r.log.oscs.length;
    mock.timers.tick(DELAY_STEP_OK);
    assert.equal(r.ui.feedback.textContent, q.steps[1].prompt);
    assert.deepEqual(r.tones(n), hz(...H2_FOLGE.flat()), "Schritt 2: alle vier");
    assert.equal(isHearLocked(), true);
    // genau einmal: auch nach dem ganzen Klang kein zweites Mal
    mock.timers.tick(hearMs(hearEvents(q, 1)) + 5000);
    assert.equal(r.log.oscs.length - n, 12);
    assert.equal(isHearLocked(), false);
  } finally { r.restore(); mock.timers.reset(); }
  // Gegenprobe: ohne eigenes Feld im Schritt 1 klingen beide Schritte gleich – kein Klang beim Wechsel
  mock.timers.enable({ apis: ["setTimeout"] });
  const q2 = { ...q, steps: [{ ...q.steps[0], hearChords: undefined }, q.steps[1]] };
  const s = runHear(hearStub({ twoSteps: true }), [q2]);
  try {
    assert.equal(s.tones().length, 12);
    mock.timers.tick(hearMs(hearEvents(q2, 0)));
    s.click("IV");
    const n = s.log.oscs.length;
    mock.timers.tick(DELAY_STEP_OK);
    assert.equal(s.log.oscs.length, n);
    assert.equal(isHearLocked(), false);
    assert.equal(s.ui.hear.textContent, HEAR_AGAIN);
  } finally { s.restore(); mock.timers.reset(); }
});

// Ersatz-AudioContext mit dem Pegel jedes Tons (Ziel der ersten Rampe) für die Summe (Risiko 3)
function pegelAudio() {
  const oscs = [];
  class Ctx {
    constructor() { this.state = "running"; this.currentTime = 0; this.destination = {}; }
    resume() {}
    createGain() { const g = { ramps: [], gain: { setValueAtTime() {}, exponentialRampToValueAtTime: (v) => g.ramps.push(v) }, connect: (x) => x }; return g; }
    createOscillator() {
      const o = { type: "", frequency: {}, starts: [], stops: [] };
      o.connect = (g) => { o.peak = () => g.ramps[0]; return { connect: () => ({}) }; }; o.start = (t) => o.starts.push(t); o.stop = (t) => o.stops.push(t);
      oscs.push(o); return o;
    }
  }
  return { Ctx, oscs };
}

test("Abspielknopf mit data-chords spielt über die Planung (playButton): Klänge nacheinander, Pegelsumme von vier Tönen 2 · TONE_VOL", () => {
  const A = pegelAudio();
  const hadWindow = "window" in globalThis, oldWindow = globalThis.window;
  globalThis.window = { AudioContext: A.Ctx };
  setMuted(false);
  try {
    unlock();
    const h = playButton({ dataset: { play: "67,71,74,77,72,76,79", chords: "4,3" }, nextElementSibling: null });
    assert.ok(h && h.length > 0);
    const o = A.oscs.filter((x) => x.type === "triangle");
    assert.equal(o.length, 7);
    o.forEach((x, i) => near(x.starts[0], HEAR_LEAD + (i < 4 ? 0 : CHORDS_GAP / 1000), `Ton ${i}`));
    near(o.slice(0, 4).reduce((s, x) => s + x.peak(), 0), 2 * TONE_VOL);
    near(o.slice(4).reduce((s, x) => s + x.peak(), 0), TONE_VOL * Math.sqrt(3));
    assert.ok(Math.abs(2 * TONE_VOL - 0.44) < 1e-9, "rechnerisch 0,44 (PLAN Risiko 3)");
    // ungültiges data-chords: der Knopf spielt nichts
    const n = A.oscs.length;
    assert.equal(playButton({ dataset: { play: "67,71,74,77,72,76,79", chords: "4,2" }, nextElementSibling: null }), null);
    assert.equal(A.oscs.length, n);
  } finally { stopAll(); setMuted(true); if (hadWindow) globalThis.window = oldWindow; else delete globalThis.window; }
});

test("Quelltext: hearChords nur über hearChordsOf gelesen; hearOf unverändert", () => {
  const src = readFileSync(new URL("../src/engine.js", import.meta.url), "utf8");
  const reads = [...src.matchAll(/\.hearChords\b/g)].map((m) => src.slice(src.lastIndexOf("\n", m.index) + 1, src.indexOf("\n", m.index)));
  const code = [...new Set(reads.filter((l) => !/^\s*\/\//.test(l)))];
  assert.equal(code.length, 2, code.join("\n"));
  code.forEach((l) => assert.ok(src.indexOf(l) > src.indexOf("export function hearChordsOf") && src.indexOf(l) < src.indexOf("export function hearEvents"), l));
  assert.match(src, /const chords = play \? playChordsOf\(q\) : hearChordsOf\(q, step\);/);
  // hearChanged: erst die Klänge aus hearChordsOf, sonst der alte Vergleich Zeichen für Zeichen
  assert.match(src, /const ca = hearChordsOf\(q, a\), cb = hearChordsOf\(q, b\);\n\s*if \(ca\.length \|\| cb\.length\) return ca !== cb;\n\s*const x = hearOf\(q, a\), y = hearOf\(q, b\); return x\.hear !== y\.hear \|\| x\.hearMode !== y\.hearMode;/);
  // hearOf Zeichen für Zeichen wie in 94c6d11 (ganze Funktion, Prüfung C2)
  const HEAR_OF_94C6D11 = [
    "export function hearOf(q, step = 0) {",
    "  const set = q && Array.isArray(q.steps) ? q.steps[step] : null;",
    "  const own = !!(set && Array.isArray(set.hear) && set.hear.length);",
    "  const mode = own ? set.hearMode : q && q.hearMode;",
    "  return {",
    "    hear: own ? set.hear : q && Array.isArray(q.hear) ? q.hear : [],",
    "    hearMode: HEAR_MODES.includes(mode) ? mode : \"sequence\",",
    "    countIn: q && Number.isInteger(q.countIn) && q.countIn > 0 ? q.countIn : 0,",
    "    pulse: !!(q && q.pulse),",
    "  };",
    "}",
  ].join("\n");
  const von = src.indexOf("export function hearOf(");
  assert.ok(von >= 0);
  assert.equal(src.slice(von, src.indexOf("\n}\n", von) + 2), HEAR_OF_94C6D11);
});
