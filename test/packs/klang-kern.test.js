// Rechenkern „Hören 2“ (Welle „Hören 2“, AP 2; PLAN Welle „Hören 2“, Abschnitte 2, 3, 5, 6 und 8): Vorräte = Formeln aus
// Abschnitt 2 für vz 2 bis 7, Z3 (Auflösung und Folgen stimmen in jeder Tonart), Z4 (Lagen, kein Vorzeichen an einer
// Note, Ringe auf ihren Köpfen), Z5 (Antworten gleich verteilt), klangKey (gleich klingend = gleich), Zeilen vor und
// nach der Antwort, statKeys. Nachgerechnet mit music.js (majorScale, midi, dia), nie mit den Funktionen des Kerns.
// Jede Zusage über alle Einträge aller Stufen bei jedem vz, nicht über Beispiele.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  vorrat, aufloesungVon, folgeVon, hearOf, playOf, klangKey, revealOf, leerBreit, FOLGEN, STIMMEN, RICHTUNG, D7_LAGE,
  TONIKA_LAGE, KLANG_MIT_VZ, SCHRITTE, statOf, alleStatKeys,
} from "../../src/packs/klang-kern.js";
import * as hoerenKern from "../../src/packs/hoeren-kern.js";
import * as kadenzKern from "../../src/packs/kadenz-kern.js";
import { tonarten, VZ_VOR } from "../../src/packs/dreiklang-kern.js";
import { LETTERS, gName, midi, dia, staffPos, majorScale, MAJOR_KEYS, intervalName } from "../../src/music.js";
import { chordSvg, KADENZ_X, KADENZ_W } from "../../src/chord.js";
import { hearChordsOf, playChordsOf, KEINE_KLAENGE } from "../../src/engine.js";

const VZS = [2, 3, 4, 5, 6, 7];
const NOS = [1, 2, 3, 4, 5, 6, 7, 8];
const CLEF = "treble";
const T = (vz) => 2 * vz + 1;
const gleich = (a, b) => a.letter === b.letter && a.acc === b.acc;
const pos = (n) => staffPos(n, CLEF);
const yOf = (n) => 82 - pos(n) * 6;
// Stufe deg (1 bis 7) der Dur-Tonleiter von k (Name, ohne Oktave)
const ton = (k, deg) => majorScale(k.tonic)[deg - 1];
// Dur-Dreiklang in Grundstellung: Stammtöne in Terzen, 4 + 3 Halbtöne, aufsteigend
const durGrund = (c) => c.length === 3 && dia(c[1]) - dia(c[0]) === 2 && dia(c[2]) - dia(c[1]) === 2
  && midi(c[1]) - midi(c[0]) === 4 && midi(c[2]) - midi(c[1]) === 3;
// alle Einträge einer Stufe bei jedem vz (Stufen 1–4: ein Vorrat)
const jeVz = (no, f) => { for (const vz of VZS) for (const it of vorrat(no, vz)) f(it, vz); };
// Mitten der Köpfe (ganze Noten) aus einem SVG: „M<rechts> <y>A10.28 …“ → [x, y]
const kopfMitten = (svg) => [...svg.matchAll(/class="notehead open" d="M([\d.]+) ([\d.]+)A10\.28/g)].map((m) => [Math.round((+m[1] - 10.28) * 100) / 100, +m[2]]);
const ringe = (svg) => [...svg.matchAll(/<ellipse class="kl-schritt-ring" cx="([\d.]+)" cy="([\d.]+)" rx="14" ry="10"\/>/g)].map((m) => [+m[1], +m[2]]);
const zahl = (svg, re) => (svg.match(re) || []).length;
const symbole = (svg) => [...svg.matchAll(/<text class="dk-satz-symbol" x="[\d.]+" y="[\d.]+">([^<]*)<\/text>/g)].map((m) => m[1]);
const viewBox = (svg) => svg.match(/^<svg viewBox="([^"]+)"/)[1];

/* ---------- Vorräte ---------- */

test("Hören 2 AP 2: Vorräte = Formeln aus Abschnitt 2 für vz 2 bis 7 (1–4: die 71 Intervalle von Hören 5–8, 5–6: 2 · T, 7–8: 4 · T)", () => {
  for (const vz of VZS) {
    for (const no of [1, 2, 3, 4]) assert.equal(vorrat(no, vz).length, 71, `${no} ${vz}`);
    for (const no of [5, 6]) assert.equal(vorrat(no, vz).length, 2 * T(vz), `${no} ${vz}`);
    for (const no of [7, 8]) assert.equal(vorrat(no, vz).length, 4 * T(vz), `${no} ${vz}`);
  }
  // Tabelle in Abschnitt 2 (vz 2 / 4 / 7)
  assert.deepEqual([2, 4, 7].map((vz) => vorrat(1, vz).length), [71, 71, 71]);
  assert.deepEqual([2, 4, 7].map((vz) => vorrat(6, vz).length), [10, 18, 30]);
  assert.deepEqual([2, 4, 7].map((vz) => vorrat(8, vz).length), [20, 36, 60]);
});

test("Stufen 1–4: die Einträge von hoeren-kern.vorrat(5) selbst (dieselbe Liste, nicht kopiert), für jedes vz; Hören 5–8 haben denselben Vorrat", () => {
  const h = hoerenKern.vorrat(5);
  for (const no of [1, 2, 3, 4]) for (const vz of [...VZS, undefined, 0, 99]) assert.equal(vorrat(no, vz), h, `${no} ${vz}`);
  for (const no of [6, 7, 8]) assert.deepEqual(hoerenKern.vorrat(no), h);
  for (const it of h) assert.equal(it.art, "intervall");
});

test("Vorrat: gemerkt, eingefroren, ungültiges vz gilt als 4, unbekannte Stufe wirft; KLANG_MIT_VZ = Stufen 5 bis 8", () => {
  assert.deepEqual([...KLANG_MIT_VZ], [5, 6, 7, 8]);
  assert.ok(Object.isFrozen(KLANG_MIT_VZ));
  for (const no of NOS) {
    assert.equal(vorrat(no, 7), vorrat(no, 7), "gemerkt");
    assert.equal(vorrat(no), vorrat(no, VZ_VOR));
    for (const bad of [undefined, null, 1, 8, 0, -3, 4.5, "7", NaN]) assert.equal(vorrat(no, bad), vorrat(no, 4), `${no} ${bad}`);
  }
  for (const bad of [0, 9, -1, 1.5, "5", undefined, null]) assert.throws(() => vorrat(bad, 4), /Keine Stufe/, String(bad));
  for (const no of [5, 7]) for (const vz of VZS) {
    const v = vorrat(no, vz);
    assert.ok(Object.isFrozen(v));
    for (const it of v) {
      assert.ok(Object.isFrozen(it), it.key);
      const noten = it.art === "aufloesung" ? [it.d7, it.tonika] : [...it.chords];
      for (const ns of noten) { assert.ok(Object.isFrozen(ns)); for (const n of ns) assert.ok(Object.isFrozen(n)); }
      if (it.chords) { assert.ok(Object.isFrozen(it.chords)); assert.ok(Object.isFrozen(it.syms)); }
    }
  }
});

test("Z12 (Teil Kern): genau die Stufen 5–8 hängen von vz ab – Tonarten = tonarten(vz), bei vz 7 eine Tonart über 4 Vorzeichen, bei vz 2 keine über 2", () => {
  for (const no of [5, 6, 7, 8]) for (const vz of VZS) {
    const sigs = [...new Set(vorrat(no, vz).map((it) => it.k.sig))];
    assert.deepEqual(sigs, tonarten(vz).map((k) => k.sig), `${no} ${vz}`);
    assert.equal(Math.max(...sigs.map(Math.abs)), vz, `${no} ${vz}`);
  }
  for (const no of [5, 6, 7, 8]) {
    assert.ok(vorrat(no, 7).some((it) => Math.abs(it.k.sig) > 4), `${no}: vz 7 über 4 Vorzeichen`);
    assert.ok(vorrat(no, 2).every((it) => Math.abs(it.k.sig) <= 2), `${no}: vz 2`);
    assert.notDeepEqual(vorrat(no, 2).map((it) => it.key), vorrat(no, 7).map((it) => it.key));
  }
});

test("Vorräte: Form der Einträge wie Abschnitt 6, key eindeutig je Stufe und vz, Reihenfolge Tonarten wie tonarten(vz)", () => {
  for (const vz of VZS) {
    const v5 = vorrat(5, vz), v7 = vorrat(7, vz);
    assert.deepEqual(vorrat(6, vz), v5);
    assert.deepEqual(vorrat(8, vz), v7);
    assert.equal(new Set(v5.map((it) => it.key)).size, v5.length);
    assert.equal(new Set(v7.map((it) => it.key)).size, v7.length);
    v5.forEach((it, i) => {
      assert.deepEqual(Object.keys(it).sort(), ["art", "d7", "k", "key", "nach", "stimme", "tonika", "von"]);
      assert.equal(it.art, "aufloesung");
      assert.equal(it.k, tonarten(vz)[Math.floor(i / 2)]);
      assert.equal(it.stimme, ["leitton", "septime"][i % 2]);
      assert.equal(it.key, `${it.k.sig}|${it.stimme}`);
      assert.equal(it.d7.length, 4);
      assert.equal(it.tonika.length, 3);
    });
    v7.forEach((it, i) => {
      assert.deepEqual(Object.keys(it).sort(), ["art", "chords", "folge", "k", "key", "syms"]);
      assert.equal(it.art, "folge");
      assert.equal(it.k, tonarten(vz)[Math.floor(i / 4)]);
      assert.equal(it.folge, FOLGEN[i % 4]);
      assert.equal(it.key, `${it.k.sig}|${it.folge[0]}${it.folge[1]}`);
      assert.equal(it.chords.length, 4);
      assert.equal(it.syms.length, 4);
      for (const c of it.chords) assert.equal(c.length, 3);
    });
  }
});

/* ---------- Z3: Auflösung und Folgen stimmen in jeder Tonart ---------- */

test("Z3 Stufen 5/6: Dominantseptakkord, Leitton, Septime und Tonika in jeder Tonart bei jedem vz aus music.js nachgerechnet", () => {
  for (const no of [5, 6]) jeVz(no, (it, vz) => {
    const k = it.k, m = `${no} ${vz} ${it.key}`;
    // Dominantseptakkord in Grundstellung: V., VII., II., IV. Stufe in Terzen; Dur-Dreiklang und kleine Septime
    [5, 7, 2, 4].forEach((deg, i) => assert.ok(gleich(it.d7[i], ton(k, deg)), `${m}: Ton ${i}`));
    for (let i = 1; i < 4; i++) assert.equal(dia(it.d7[i]) - dia(it.d7[i - 1]), 2, `${m}: Terzen`);
    assert.deepEqual(it.d7.map((n) => midi(n) - midi(it.d7[0])), [0, 4, 7, 10], m);
    // Tonika: I. Stufe, Dur, Grundstellung
    assert.ok(gleich(it.tonika[0], ton(k, 1)), m);
    assert.ok(durGrund(it.tonika), m);
    // Leitton = Terz des Dominantseptakkords = VII. Stufe; einen Halbton und einen Stammton darüber der Grundton der Tonika
    const L = it.d7[1], Se = it.d7[3];
    assert.ok(gleich(L, ton(k, 7)), m);
    assert.equal(midi(it.tonika[0]) - midi(L), 1, `${m}: Leitton → Grundton ein Halbton aufwärts`);
    assert.equal(dia(it.tonika[0]) - dia(L), 1, m);
    // Septime = IV. Stufe; einen Halbton und einen Stammton darunter die Terz der Tonika
    assert.ok(gleich(Se, ton(k, 4)), m);
    assert.ok(gleich(it.tonika[1], ton(k, 3)), m);
    assert.equal(midi(it.tonika[1]) - midi(Se), -1, `${m}: Septime → Terz ein Halbton abwärts`);
    assert.equal(dia(it.tonika[1]) - dia(Se), -1, m);
    // Terz–Septime: 6 Halbtöne über 5 Stufen (verminderte Quinte); Ziel: 4 Halbtöne über 3 Stufen (große Terz)
    assert.equal(midi(Se) - midi(L), 6, m);
    assert.equal(dia(Se) - dia(L), 4, m);
    assert.equal(intervalName(L, Se), "verminderte Quinte", m);
    assert.equal(midi(it.tonika[1]) - midi(it.tonika[0]), 4, m);
    assert.equal(dia(it.tonika[1]) - dia(it.tonika[0]), 2, m);
    // die Stimme des Eintrags: dieselben Objekte wie in d7 und tonika (Ringe über kopfX)
    if (it.stimme === "leitton") { assert.equal(it.von, it.d7[1]); assert.equal(it.nach, it.tonika[0]); }
    else { assert.equal(it.stimme, "septime"); assert.equal(it.von, it.d7[3]); assert.equal(it.nach, it.tonika[1]); }
    assert.equal(Math.abs(midi(it.nach) - midi(it.von)), 1, m);
  });
});

test("aufloesungVon für alle 15 Dur-Tonarten: dieselben Töne wie der Vorrat bei vz 7, Symbole ⟨D7⟩ und ⟨T⟩ aus den Grundtönen", () => {
  assert.equal(MAJOR_KEYS.length, 15);
  const v = vorrat(5, 7);
  for (const k of MAJOR_KEYS) {
    const a = aufloesungVon(k), it = v.find((x) => x.k === k && x.stimme === "leitton");
    assert.deepEqual(a.d7, [...it.d7], k.name);
    assert.deepEqual(a.tonika, [...it.tonika], k.name);
    assert.equal(a.d7Symbol, gName(ton(k, 5)) + "7", k.name);
    assert.equal(a.tonikaSymbol, gName(ton(k, 1)), k.name);
    assert.equal(a.leitton.von, a.d7[1]);
    assert.equal(a.leitton.nach, a.tonika[0]);
    assert.equal(a.septime.von, a.d7[3]);
    assert.equal(a.septime.nach, a.tonika[1]);
  }
  // Beispiele aus Abschnitt 5 (Helmholtz über MIDI): C-Dur g' – h' – d'' – f'' → c'' – e'' – g''; E-Dur h – dis' – fis' – a' → e' – gis' – h'
  const C = aufloesungVon(MAJOR_KEYS.find((k) => k.sig === 0)), E = aufloesungVon(MAJOR_KEYS.find((k) => k.sig === 4));
  assert.deepEqual([...C.d7, ...C.tonika].map(midi), [67, 71, 74, 77, 72, 76, 79]);
  assert.deepEqual([...E.d7, ...E.tonika].map(midi), [59, 63, 66, 69, 64, 68, 71]);
});

test("Z3 Stufen 7/8: in jeder Tonart bei jedem vz I, IV, V aus der Tonleiter, alle Dur in Grundstellung, IV 5 und V 7 Halbtöne über der Tonika, IV → V ein Ganzton", () => {
  let ivV = 0;
  for (const no of [7, 8]) jeVz(no, (it, vz) => {
    const k = it.k, m = `${no} ${vz} ${it.key}`, stufen = [1, it.folge[0], it.folge[1], 1];
    assert.equal(it.chords[0], it.chords[3], `${m}: der letzte Akkord ist die Tonika des ersten`);
    const t0 = it.chords[0][0];
    stufen.forEach((deg, i) => {
      const c = it.chords[i];
      assert.ok(durGrund(c), `${m}: Akkord ${i} Dur in Grundstellung`);
      assert.ok(gleich(c[0], ton(k, deg)), `${m}: Grundton ${i}`);
      assert.ok(gleich(c[1], ton(k, deg + 2 > 7 ? deg - 5 : deg + 2)), `${m}: Terz ${i}`);
      assert.equal(midi(c[0]) - midi(t0), { 1: 0, 4: 5, 5: 7 }[deg], `${m}: Halbtöne über der Tonika`);
      assert.equal(dia(c[0]) - dia(t0), deg - 1, `${m}: Stufen über der Tonika`);
      // Symbol: deutscher Name des Grundtons, Dur (kein „m“)
      assert.equal(it.syms[i], gName(ton(k, deg)), m);
    });
    if (it.folge[0] === 4 && it.folge[1] === 5) { ivV++; assert.equal(midi(it.chords[2][0]) - midi(it.chords[1][0]), 2, m); }
  });
  assert.equal(ivV, 2 * VZS.reduce((a, vz) => a + T(vz), 0));
});

test("folgeVon: dieselben Akkorde wie der Vorrat, Folge nur aus FOLGEN; FOLGEN wie Abschnitt 2", () => {
  assert.deepEqual(FOLGEN.map((f) => [...f]), [[4, 5], [5, 4], [4, 4], [5, 5]]);
  assert.ok(Object.isFrozen(FOLGEN) && FOLGEN.every(Object.isFrozen));
  for (const it of vorrat(7, 7)) {
    const f = folgeVon(it.k, [...it.folge]);
    assert.deepEqual(f.chords, it.chords.map((c) => [...c]));
    assert.deepEqual(f.syms, [...it.syms]);
  }
  const C = MAJOR_KEYS.find((k) => k.sig === 0), A = MAJOR_KEYS.find((k) => k.sig === 3);
  for (const bad of [[1, 4], [4, 6], [5], [], [4, "5"]]) assert.throws(() => folgeVon(C, bad), /Keine Folge/, String(bad));
  // Beispiele aus Abschnitt 5: C-Dur c' – e' – g' / f' – a' – c'' / g' – h' – d''; A-Dur a – cis' – e' / d' – fis' – a' / e' – gis' – h'
  assert.deepEqual(folgeVon(C, [4, 5]).chords.flat().map(midi), [60, 64, 67, 65, 69, 72, 67, 71, 74, 60, 64, 67]);
  assert.deepEqual(folgeVon(A, [4, 5]).chords.slice(0, 3).flat().map(midi), [57, 61, 64, 62, 66, 69, 64, 68, 71]);
});

/* ---------- Z4: Lagen und Satz ---------- */

// Lagen nach der Messung in AP 2 (PLAN „Umgesetzt AP 2“): Plan-Werte D7_LAGE [-3, 3], TONIKA_LAGE [-4, 2] ergaben in
// D-, Des-, G- und Ges-Dur einen Kopf in Lage 10 unter dem Symbol (1,5 frei, verlangt 3) – je eine Lage tiefer.
test("Z4 Lagen: Stufen 5/6 jeder Kopf in Lage −4 bis 9, der tiefste in D7_LAGE; 7/8 in −5 bis 9, die Tonika in TONIKA_LAGE; kein Kopf in Lage 10 unter einem Symbol; 1–4 wie Hören 5–8", () => {
  assert.deepEqual([...D7_LAGE], [-4, 2]);
  assert.deepEqual([...TONIKA_LAGE], [-5, 1]);
  assert.ok(Object.isFrozen(D7_LAGE) && Object.isFrozen(TONIKA_LAGE));
  const lagen = { 5: new Set(), 7: new Set() };
  for (const no of [5, 6]) jeVz(no, (it) => {
    const ps = [...it.d7, ...it.tonika].map(pos);
    assert.ok(ps.every((p) => p >= -4 && p <= 9), `${it.key}: ${ps}`);
    assert.ok(pos(it.d7[0]) >= D7_LAGE[0] && pos(it.d7[0]) <= D7_LAGE[1], it.key);
    ps.forEach((p) => lagen[5].add(p));
  });
  for (const no of [7, 8]) jeVz(no, (it) => {
    const ps = it.chords.flat().map(pos);
    assert.ok(ps.every((p) => p >= -5 && p <= 9), `${it.key}: ${ps}`);
    assert.ok(pos(it.chords[0][0]) >= TONIKA_LAGE[0] && pos(it.chords[0][0]) <= TONIKA_LAGE[1], it.key);
    ps.forEach((p) => lagen[7].add(p));
  });
  // die Grenzen werden erreicht: unten Lage −4 bei A7 und As7 (D- und Des-Dur), −5 bei G- und Ges-Dur; oben Lage 9
  assert.equal(Math.min(...lagen[5]), -4);
  assert.equal(Math.max(...lagen[5]), 9);
  assert.equal(Math.min(...lagen[7]), -5);
  assert.equal(Math.max(...lagen[7]), 9);
  const namen = (list) => list.map((it) => it.k.name).filter((n, i, a) => a.indexOf(n) === i);
  assert.deepEqual(namen(vorrat(5, 7).filter((it) => pos(it.d7[0]) === -4)), ["D-Dur", "Des-Dur"]);
  assert.deepEqual(namen(vorrat(7, 7).filter((it) => pos(it.chords[0][0]) === -5)), ["G-Dur", "Ges-Dur"]);
  assert.deepEqual(namen(vorrat(7, 7).filter((it) => pos(it.chords[0][0]) === -4)), ["A-Dur", "As-Dur"]);
  // 1–4: tiefster Ton c' bis h' (Lage −2 bis 4), höchstens eine Quinte darüber
  for (const it of vorrat(1)) {
    assert.ok(pos(it.low) >= -2 && pos(it.low) <= 4, it.key);
    assert.ok(dia(it.high) - dia(it.low) >= 1 && dia(it.high) - dia(it.low) <= 4, it.key);
  }
});

test("Z4 Zeile: unterste Note höchstens Lage −5 (Kopf unter der zweiten Hilfslinie, Unterkante bei y 118,06 < 122), keine dritte Hilfslinie", () => {
  for (const no of [5, 7]) jeVz(no, (it) => {
    const svg = revealOf(it), ys = [...svg.matchAll(/<line class="ledger" x1="[\d.]+" x2="[\d.]+" y1="([\d.]+)"/g)].map((m) => +m[1]);
    assert.ok(ys.every((y) => y === 94 || y === 106 || y === 22), `${it.key}: Hilfslinien ${ys}`);
    assert.ok(!ys.includes(22), `${it.key}: keine Hilfslinie oben`);
    for (const [, y] of kopfMitten(svg)) assert.ok(y + 6.06 < 122, `${it.key}: Kopf bei ${y}`);
  });
});

test("Z4 Satz: mit Vorzeichnung steht kein Vorzeichen an einer Note (alle Töne leitereigen); 1–4 Vorzeichen an den Noten", () => {
  for (const no of [5, 7]) jeVz(no, (it) => {
    const sc = majorScale(it.k.tonic), noten = it.art === "aufloesung" ? [...it.d7, ...it.tonika] : it.chords.flat();
    for (const n of noten) assert.ok(sc.some((s) => gleich(s, n)), `${it.key}: ${gName(n)} leitereigen`);
    const svg = revealOf(it);
    assert.equal(zahl(svg, /<text class="acc"/g), 0, it.key);
    assert.equal(zahl(svg, /<text class="keysig"/g), Math.abs(it.k.sig), it.key);
  });
  for (const it of vorrat(1)) {
    const svg = revealOf(it);
    assert.equal(zahl(svg, /<text class="acc"/g), [it.low, it.high].filter((n) => n.acc).length, it.key);
    assert.equal(zahl(svg, /<text class="keysig"/g), 0, it.key);
  }
});

test("Z4 Ringe: in jeder Zeile der Stufen 5/6 (jeder Eintrag bei vz 7 und jedem anderen vz) zwei Ringe, je auf dem Kopf der gehörten Stimme", () => {
  let n = 0;
  jeVz(5, (it) => {
    const svg = revealOf(it), rs = ringe(svg), alle = kopfMitten(svg);
    assert.equal(rs.length, 2, it.key);
    const d7Koepfe = kopfMitten(chordSvg(it.d7, CLEF, KADENZ_X[0])), tKoepfe = kopfMitten(chordSvg(it.tonika, CLEF, KADENZ_X[1]));
    assert.equal(d7Koepfe.length, 4);
    assert.equal(tKoepfe.length, 3);
    // Ring 1 auf dem Kopf von ⟨von⟩ im Dominantseptakkord, Ring 2 auf dem Kopf von ⟨nach⟩ in der Tonika
    assert.deepEqual(rs[0], d7Koepfe[it.d7.indexOf(it.von)], `${it.key}: Ring im Dominantseptakkord`);
    assert.deepEqual(rs[1], tKoepfe[it.tonika.indexOf(it.nach)], `${it.key}: Ring in der Tonika`);
    assert.equal(rs[0][1], yOf(it.von), it.key);
    assert.equal(rs[1][1], yOf(it.nach), it.key);
    // und diese Köpfe stehen wirklich in der Zeile
    for (const r of rs) assert.ok(alle.some(([x, y]) => Math.abs(x - r[0]) < 0.02 && Math.abs(y - r[1]) < 0.02), `${it.key}: Ring ${r} ohne Kopf`);
    n++;
  });
  assert.equal(n, VZS.reduce((a, vz) => a + 2 * T(vz), 0));
  // Leitton und Septime einer Tonart: verschiedene Ringe (die Ringe hängen an der Stimme)
  for (const k of tonarten(7)) {
    const [l, s] = vorrat(5, 7).filter((it) => it.k === k).map((it) => ringe(revealOf(it)));
    assert.notDeepEqual(l, s, k.name);
  }
  // 1–4 und 7/8 ohne Ringe
  for (const it of [...vorrat(1), ...vorrat(7, 7)]) assert.equal(ringe(revealOf(it)).length, 0, it.key);
});

test("Ringe: x kommt aus dem Notensatz (kopfX), y aus staffPos – nie aus festen Zahlen (Regel CLAUDE.md, Quelltext)", () => {
  const src = readFileSync(new URL("../../src/packs/klang-kern.js", import.meta.url), "utf8");
  const ring = src.match(/const ring = \(notes, n, x\) => `<ellipse class="kl-schritt-ring" cx="\$\{([^}]*)\}" cy="\$\{([^}]*)\}"/);
  assert.ok(ring, "Ring-Baustein");
  assert.equal(ring[1], "kopfX(notes, CLEF, n, x)");
  assert.match(ring[2], /staffPos\(n, CLEF\)/);
  // die Ringe werden mit den Säulen KADENZ_X[0] und KADENZ_X[1] und den Akkorden der Zeile aufgerufen
  assert.match(src, /ring\(item\.d7, item\.von, KADENZ_X\[0\]\) \+ ring\(item\.tonika, item\.nach, KADENZ_X\[1\]\)/);
});

/* ---------- Zeilen vor und nach der Antwort ---------- */

test("Zeile vor der Antwort (5–8): keine Note, kein Symbol, keine Vorzeichnung, kein Taktstrich; so breit und hoch wie die Zeile danach", () => {
  const leer = leerBreit();
  assert.equal(leer, leerBreit());
  assert.equal(viewBox(leer), `0 0 ${KADENZ_W} 122`);
  for (const re of [/notehead/, /class="note/, /keysig/, /dk-satz-symbol/, /class="acc"/, /barline/, /ledger/, /kl-schritt-ring/]) assert.doesNotMatch(leer, re);
  assert.match(leer, new RegExp(`aria-label="${hoerenKern.LEER_LABEL}"`));
  for (const no of [5, 7]) jeVz(no, (it) => assert.equal(viewBox(revealOf(it)), viewBox(leer), it.key));
  // 1–4: die leere Zeile von „Hören“ (320 breit) und die Zeile danach gleich groß, vor der Antwort keine Note
  const leer1 = hoerenKern.leereZeile();
  assert.doesNotMatch(leer1, /notehead|class="acc"|keysig/);
  for (const it of vorrat(1)) assert.equal(viewBox(revealOf(it)), viewBox(leer1), it.key);
});

test("Zeile nach der Antwort: 1–4 zwei Köpfe übereinander an CHORD_X (Sekunden nebeneinander); 5/6 7 Köpfe, 2 Symbole, 2 Taktstriche; 7/8 12 Köpfe, 4 Symbole, 4 Taktstriche", () => {
  for (const it of vorrat(1)) {
    const svg = revealOf(it), k = kopfMitten(svg);
    assert.equal(k.length, 2, it.key);
    assert.deepEqual(k.map(([, y]) => y), [yOf(it.low), yOf(it.high)], it.key);
    const sekunde = dia(it.high) - dia(it.low) === 1;
    assert.equal(k[0][0] !== k[1][0], sekunde, `${it.key}: nebeneinander genau bei Sekunden`);
    assert.ok(k.some(([x]) => x === hoerenKern.CHORD_X), it.key);
    assert.equal(zahl(svg, /dk-satz-symbol|barline/g), 0, it.key);
  }
  for (const no of [5, 6]) jeVz(no, (it) => {
    const svg = revealOf(it);
    assert.equal(kopfMitten(svg).length, 7, it.key);
    assert.deepEqual(symbole(svg), [gName(ton(it.k, 5)) + "7", gName(ton(it.k, 1))], it.key);
    assert.equal(zahl(svg, /class="staff-line barline"/g), 2, it.key);
  });
  for (const no of [7, 8]) jeVz(no, (it) => {
    const svg = revealOf(it);
    assert.equal(kopfMitten(svg).length, 12, it.key);
    assert.deepEqual(symbole(svg), [1, it.folge[0], it.folge[1], 1].map((d) => gName(ton(it.k, d))), it.key);
    assert.equal(zahl(svg, /class="staff-line barline"/g), 4, it.key);
    // die Köpfe stehen an den Säulen KADENZ_X (Grundstellung, keine Sekunde)
    assert.deepEqual([...new Set(kopfMitten(svg).map(([x]) => x))], [...KADENZ_X], it.key);
  });
});

/* ---------- Klang ---------- */

const midis = (chords) => chords.map((c) => c.map((n) => (typeof n === "number" ? n : midi(n))));

test("hearOf und playOf: 1–4 zwei Töne zugleich, danach nacheinander und zusammen; 5/6 D7, Tonika, Stimme allein; 7 Schritt 0 Tonika und zweiter Akkord, sonst alle vier", () => {
  for (const it of vorrat(1)) {
    for (const s of [undefined, 0, 1]) {
      const h = hearOf(it, s);
      assert.deepEqual(Object.keys(h).sort(), ["countIn", "hear", "hearMode", "pulse"]);
      assert.equal(h.hearMode, "together");
      assert.deepEqual(h.hear.map(midi), [midi(it.low), midi(it.high)]);
      assert.equal(h.countIn, 0);
      assert.equal(h.pulse, false);
    }
    assert.deepEqual(playOf(it), hoerenKern.playOf(it));
    assert.equal(playOf(it).playMode, "sequence-together");
  }
  for (const no of [5, 6]) jeVz(no, (it) => {
    const soll = [it.d7.map(midi), it.tonika.map(midi), [midi(it.von)], [midi(it.nach)]];
    for (const s of [undefined, 0, 1]) {
      const h = hearOf(it, s);
      assert.deepEqual(Object.keys(h), ["hearChords"]);
      assert.deepEqual(midis(h.hearChords), soll, it.key);
      // gültig für die Engine (dieselbe Form wie q.playChords)
      assert.equal(hearChordsOf({ hearChords: h.hearChords }), h.hearChords, it.key);
    }
    const p = playOf(it);
    assert.deepEqual(Object.keys(p), ["playChords"]);
    assert.deepEqual(midis(p.playChords), soll);
    assert.deepEqual(playChordsOf({ playChords: p.playChords }), p.playChords);
  });
  for (const no of [7, 8]) jeVz(no, (it) => {
    const alle4 = it.chords.map((c) => c.map(midi));
    assert.deepEqual(midis(hearOf(it).hearChords), alle4, it.key);
    assert.deepEqual(midis(hearOf(it, 1).hearChords), alle4, it.key);
    assert.deepEqual(midis(hearOf(it, 0).hearChords), alle4.slice(0, 2), it.key);
    for (const s of [undefined, 0, 1]) assert.notEqual(hearChordsOf({ hearChords: hearOf(it, s).hearChords }), KEINE_KLAENGE, it.key);
    assert.deepEqual(midis(playOf(it).playChords), alle4, it.key);
  });
});

test("hearOf/playOf geben neue Arrays (die Aufgabe kann sie halten, der Vorrat bleibt unberührt)", () => {
  const it = vorrat(5, 4)[0], f = vorrat(7, 4)[0];
  assert.notEqual(hearOf(it).hearChords[0], it.d7);
  assert.notEqual(hearOf(f).hearChords[0], f.chords[0]);
  assert.notEqual(playOf(f).playChords[0], f.chords[0]);
  assert.notEqual(hearOf(it).hearChords, hearOf(it).hearChords);
});

// Seit der Änderung der Lagen nach der Messung (PLAN „Umgesetzt AP 2“) klingen nicht mehr alle gleich geschriebenen
// Tonarten-Paare gleich: In 5/6 liegt der Dominantseptakkord von Cis-Dur (gis') eine Oktave über dem von Des-Dur (as),
// in 7/8 die Tonika von Fis-Dur (fis') eine Oktave über der von Ges-Dur (ges). klangKey vergleicht, was man hört –
// diese Paare gelten also als verschieden.
test("klangKey (Z7, Teil Kern): gleich klingende Einträge geben denselben Text, alle anderen verschiedene – je Stufe und vz; gleich klingende Tonarten gleich", () => {
  // was man hört, unabhängig gerechnet: MIDI-Nummern der Klänge in Reihenfolge
  const klang = (it) => (it.art === "intervall" ? `z ${midi(it.low)} ${midi(it.high)}`
    : (it.art === "aufloesung" ? [it.d7, it.tonika, [it.von], [it.nach]] : it.chords).map((c) => c.map(midi).join(" ")).join(" / "));
  for (const no of [1, 5, 7]) for (const vz of VZS) {
    const v = vorrat(no, vz);
    for (const a of v) for (const b of v) assert.equal(klangKey(a) === klangKey(b), klang(a) === klang(b), `${no} ${vz} ${a.key} ${b.key}`);
  }
  // gleich klingend in 5–8 nur bei Tonarten im Abstand von 12 Vorzeichen, derselben Stimme bzw. Folge – und dann gleich
  // bis auf genau eine Oktave; welche Paare gleich klingen (aus dem Lauf, nach den Lagen in Abschnitt 5):
  // 5/6: Fis/Ges und H/Ces, 7/8: H/Ces und Cis/Des
  const GLEICH = { 5: [[6, -6], [5, -7]], 7: [[5, -7], [7, -5]] };
  const mids = (it) => (it.art === "aufloesung" ? [...it.d7, ...it.tonika, it.von, it.nach] : it.chords.flat()).map(midi);
  for (const no of [5, 7]) {
    const v = vorrat(no, 7);
    for (const a of v) for (const b of v) {
      if (a === b) continue;
      const enh = Math.abs(a.k.sig - b.k.sig) === 12 && (a.stimme ? a.stimme === b.stimme : a.folge === b.folge);
      const paar = GLEICH[no].some(([x, y]) => (a.k.sig === x && b.k.sig === y) || (a.k.sig === y && b.k.sig === x));
      assert.equal(klangKey(a) === klangKey(b), enh && paar, `${no} ${a.key} ${b.key}`);
      if (enh) {
        const d = mids(a).map((m, i) => m - mids(b)[i]);
        assert.ok(d.every((x) => x === d[0]) && [0, 12, -12].includes(d[0]), `${a.key} ${b.key}: gleich bis auf eine Oktave`);
        assert.equal(d[0] === 0, paar, `${a.key} ${b.key}`);
      }
    }
    assert.equal(new Set(v.map(klangKey)).size, (no === 5 ? 2 : 4) * 13, `${no}: 13 der 15 Tonarten klingen verschieden`);
  }
  for (const vz of [2, 3, 4]) for (const no of [5, 7]) assert.equal(new Set(vorrat(no, vz).map(klangKey)).size, vorrat(no, vz).length);
  // 1–4: mit dem Zusatz „zusammen“, verschieden vom klangKey derselben Aufgabe in „Hören“ (dort nacheinander)
  for (const it of vorrat(1)) {
    assert.match(klangKey(it), /zusammen/);
    assert.notEqual(klangKey(it), hoerenKern.klangKey(it));
  }
  // Stufen 5/6 und 7/8 klingen nie gleich
  const k5 = new Set(vorrat(5, 7).map(klangKey));
  for (const it of vorrat(7, 7)) assert.ok(!k5.has(klangKey(it)));
});

/* ---------- Z5: Antworten gleich verteilt ---------- */

test("Z5: je Tonart Leitton und Septime je einmal (Schritt 1 der Stufe 5: je Tonart einmal aufwärts, einmal abwärts); je Tonart jede Folge einmal", () => {
  for (const vz of VZS) for (const k of tonarten(vz)) {
    const a = vorrat(5, vz).filter((it) => it.k === k);
    assert.deepEqual(a.map((it) => it.stimme).sort(), ["leitton", "septime"], `${vz} ${k.name}`);
    // Richtung aus den Tönen: aufwärts genau beim Leitton
    const richt = a.map((it) => (midi(it.nach) > midi(it.von) ? RICHTUNG[0] : RICHTUNG[1]));
    assert.deepEqual(richt.sort(), ["abwärts", "aufwärts"], `${vz} ${k.name}`);
    for (const it of a) assert.equal(midi(it.nach) > midi(it.von), it.stimme === "leitton", it.key);
    const f = vorrat(7, vz).filter((it) => it.k === k).map((it) => it.folge.join(""));
    assert.deepEqual(f.sort(), ["44", "45", "54", "55"], `${vz} ${k.name}`);
  }
});

test("Z5 Stufe 7: nach Schritt 1 (zweiter Akkord IV bzw. V) ist in Schritt 2 jeder der zwei Knöpfe (IV, V) gleich oft richtig – Schritt 2 folgt nicht aus Schritt 1", () => {
  for (const vz of VZS) {
    const v = vorrat(7, vz);
    for (const zweiter of [4, 5]) {
      const dritte = v.filter((it) => it.folge[0] === zweiter).map((it) => it.folge[1]);
      assert.equal(dritte.filter((d) => d === 4).length, dritte.filter((d) => d === 5).length, `${vz} ${zweiter}`);
      assert.equal(dritte.length, 2 * T(vz));
    }
    // und umgekehrt: der dritte Akkord verrät den zweiten nicht
    for (const dritter of [4, 5]) {
      const zweite = v.filter((it) => it.folge[1] === dritter).map((it) => it.folge[0]);
      assert.equal(zweite.filter((d) => d === 4).length, zweite.filter((d) => d === 5).length, `${vz} ${dritter}`);
    }
  }
});

/* ---------- Konstanten, statKeys ---------- */

test("STIMMEN, RICHTUNG, SCHRITTE: Knöpfe und Marken wie im Plan (Abschnitt 3, T20, T23, T46); gleicher Index gehört zusammen", () => {
  assert.deepEqual([...STIMMEN], ["Leitton", "Septime"]);
  assert.deepEqual([...RICHTUNG], ["aufwärts", "abwärts"]);
  assert.ok(Object.isFrozen(STIMMEN) && Object.isFrozen(RICHTUNG));
  // die Stimme der Einträge ist der Knopf in Kleinbuchstaben
  assert.deepEqual([...new Set(vorrat(5, 7).map((it) => it.stimme))], STIMMEN.map((s) => s.toLowerCase()));
  assert.deepEqual(Object.keys(SCHRITTE), ["intervall", "aufloesung", "folge"]);
  assert.equal(SCHRITTE.intervall, hoerenKern.SCHRITTE.intervall, "Vorführung 3: die Marken von „Hören“");
  assert.deepEqual([...SCHRITTE.aufloesung], ["1 · Richtung", "2 · Stimme"]);
  assert.deepEqual([...SCHRITTE.folge], ["1 · Zweiter Akkord", "2 · Dritter Akkord"]);
  assert.ok(Object.isFrozen(SCHRITTE) && Object.isFrozen(SCHRITTE.aufloesung) && Object.isFrozen(SCHRITTE.folge));
});

test("statOf: 1–4 je Intervall „… (im Zusammenklang)“ (6), 5–6 „Leitton/Septime (gehört)“, 7–8 „Folge ⟨F⟩ (gehört)“ (4); alleStatKeys = alle zwölf", () => {
  for (const no of [1, 2, 3, 4]) for (const it of vorrat(no)) assert.equal(statOf(no, it), `${intervalName(it.low, it.high)} (im Zusammenklang)`, it.key);
  for (const no of [5, 6]) jeVz(no, (it) => assert.equal(statOf(no, it), `${it.stimme === "leitton" ? "Leitton" : "Septime"} (gehört)`));
  const F = "\u00a0–\u2060\u00a0", rom = { 1: "I", 4: "IV", 5: "V" };
  for (const no of [7, 8]) jeVz(no, (it) => assert.equal(statOf(no, it), `Folge ${[1, ...it.folge, 1].map((d) => rom[d]).join(F)} (gehört)`));
  assert.equal(F, kadenzKern.FORMEL_STRICH);
  for (const bad of [0, 9, 1.5, "3"]) assert.throws(() => statOf(bad, vorrat(1)[0]), /Keine Stufe/);
  const alle = alleStatKeys();
  assert.deepEqual(alle, [
    "kleine Sekunde (im Zusammenklang)", "große Sekunde (im Zusammenklang)", "kleine Terz (im Zusammenklang)",
    "große Terz (im Zusammenklang)", "reine Quarte (im Zusammenklang)", "reine Quinte (im Zusammenklang)",
    "Leitton (gehört)", "Septime (gehört)",
    ...["IV", "V", "IV", "V"].map((_, i) => `Folge ${["I", ...FOLGEN[i].map((d) => rom[d]), "I"].join(F)} (gehört)`),
  ]);
  // jeder statKey jeder Stufe bei jedem vz steht in alleStatKeys
  for (const no of NOS) for (const vz of VZS) for (const it of vorrat(no, vz)) assert.ok(alle.includes(statOf(no, it)), `${no} ${it.key}`);
});

test("statKeys: keiner gleicht einem von „Hören“ oder „Kadenz und Akkordsymbole“", () => {
  const fremd = new Set([...hoerenKern.alleStatKeys(), ...kadenzKern.alleStatKeys()]);
  assert.ok(fremd.size > 0);
  for (const s of alleStatKeys()) assert.ok(!fremd.has(s), s);
});

/* ---------- Modul ---------- */

test("klang-kern.js liest nur die Module des Plans (AP 2) und enthält kein Wort der Wortliste", () => {
  const src = readFileSync(new URL("../../src/packs/klang-kern.js", import.meta.url), "utf8");
  const imports = [...src.matchAll(/^import [\s\S]*? from "([^"]+)";/gm)].map((m) => m[1]);
  assert.deepEqual(imports, ["../music.js", "../staff.js", "../chord.js", "./hoeren-kern.js", "./dreiklang-kern.js", "./kadenz-kern.js", "./dreiklang-demo.js"]);
  // aus den Kernen nur die genannten Namen (dreiklang-kern: tonarten, d7, symbol, VZ_BEREICH, VZ_VOR; kadenz-kern:
  // akkordSymbol, FORMEL_STRICH; dreiklang-demo: kopfX)
  const named = (file) => src.match(new RegExp(`import \\{([^}]*)\\} from "${file.replace(/\./g, "\\.")}"`))[1].split(",").map((s) => s.trim()).filter(Boolean);
  assert.deepEqual(named("./dreiklang-kern.js"), ["tonarten", "d7", "symbol", "VZ_BEREICH", "VZ_VOR"]);
  assert.deepEqual(named("./kadenz-kern.js"), ["akkordSymbol", "FORMEL_STRICH"]);
  assert.deepEqual(named("./dreiklang-demo.js"), ["kopfX"]);
  const code = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
  assert.doesNotMatch(code, /nachhilfe|therapie|champion|mühelos|revolutionier|begabung|fehler|falsch|(?<!noten)held|fröhlich|traurig|spannung|reibung/i);
  for (const s of [...alleStatKeys(), ...STIMMEN, ...RICHTUNG, ...SCHRITTE.aufloesung, ...SCHRITTE.folge]) {
    assert.doesNotMatch(s, /nachhilfe|therapie|champion|mühelos|revolutionier|begabung|fehler|falsch|held/i, s);
  }
  // keine DOM-Zugriffe (rein)
  assert.doesNotMatch(code, /document|window|localStorage/);
});

test("Stimmen-Kürzel im Vorrat stimmen mit LETTERS/Stammtönen der Tonleiter: jede Tonart hat genau einen Leitton (VII.) einen Halbton unter dem Grundton", () => {
  for (const k of MAJOR_KEYS) {
    const sc = majorScale(k.tonic);
    assert.equal(LETTERS.indexOf(sc[0].letter), (LETTERS.indexOf(sc[6].letter) + 1) % 7, k.name);
    const a = aufloesungVon(k);
    assert.ok(gleich(a.leitton.von, sc[6]) && gleich(a.leitton.nach, sc[0]), k.name);
  }
});

// Ort: vor „Lehrkräfte: Tonarten“ (test/css.test.js verlangt die fünf Abschnitte der Welle 13 als letzte), aber nicht
// zwischen „Hören: Vorführung“ und „Lehrkräfte: Tonarten“ – test/packs/hoeren.test.js verlangt die vier Abschnitte
// „Hören: …“ als Block direkt davor. Deshalb direkt nach „Kadenz“, vor „Hören: Baukasten“ (Abweichung von Abschnitt 1
// des Plans, „Umgesetzt AP 2“).
test("CSS „Hören 2: Schritte“: nach „Kadenz“, vor dem Block „Hören: …“ (und damit vor „Lehrkräfte: Tonarten“), nur kl-schritt-ring, Farbe nur über Tokens", () => {
  const css = readFileSync(new URL("../../css/style.css", import.meta.url), "utf8");
  const kopf = css.indexOf("/* ===== Hören 2: Schritte ("), next = css.indexOf("/* ===== Hören: Baukasten (");
  assert.ok(kopf > css.indexOf("/* ===== Kadenz ("), "nach „Kadenz“");
  assert.ok(next > kopf && css.indexOf("/* ===== Lehrkräfte: Tonarten (") > kopf, "vor „Hören: Baukasten“ und „Lehrkräfte: Tonarten“");
  assert.equal(css.slice(css.indexOf("*/", kopf) + 2, next).indexOf("/* ====="), -1, "direkt vor „Hören: Baukasten“");
  const body = css.slice(css.indexOf("*/", kopf) + 2, next).replace(/\/\*[\s\S]*?\*\//g, "");
  const klassen = [...new Set([...body.matchAll(/\.([a-zA-Z_][\w-]*)/g)].map((m) => m[1]))];
  assert.deepEqual(klassen, ["kl-schritt-ring"]);
  assert.doesNotMatch(body, /#[0-9a-f]{3,8}\b|\b(rgba?|hsla?)\(/i);
  for (const v of body.matchAll(/var\((--[a-z0-9-]+)\)/g)) assert.match(css, new RegExp(`:root[^{]*\\{[^}]*${v[1]}\\s*:`), v[1]);
  assert.match(body, /\.kl-schritt-ring \{ fill: none; stroke: var\(--step2\); stroke-width: 2\.2; \}/);
  // jede Klasse kl-schritt- aus dem Kern hat eine Regel
  const src = readFileSync(new URL("../../src/packs/klang-kern.js", import.meta.url), "utf8");
  assert.deepEqual([...new Set([...src.matchAll(/class="(kl-[\w-]+)"/g)].map((m) => m[1]))], ["kl-schritt-ring"]);
});
