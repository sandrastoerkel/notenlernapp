// Vorführungen und Lerntafeln im Paket „Dreiklänge“ (src/packs/dreiklang-demo.js; Welle 13, Schritt 5, PLAN Abschnitte 4
// und 5). Eigene Datei seit der Prüfung von Schritt 2 (Schritt 3 schreibt in test/packs/dreiklang.test.js).
// Jede Vorführung wird für jede Aufgabe ihrer Stufe und jede Tonarten-Auswahl vz (2 bis 7) gebaut, nur mit q.item und
// q.clef. Die Erwartungen rechnet der Test mit music.js neu (Halbtöne über midi, Stufen über dia, Tonleitern über
// majorScale), nicht mit den Funktionen des Rechenkerns, die die Vorführung selbst benutzt.
import { test } from "node:test";
import assert from "node:assert/strict";
import dreiklang from "../../src/packs/dreiklang.js";
import * as demos from "../../src/packs/dreiklang-demo.js";
import { SCHRITTE, ART, vorrat, D7_LABELS, D7_STELLUNGEN, INVERSION_LABELS, triadLabel, TYPE_NAMES } from "../../src/packs/dreiklang-kern.js";
import { fresh } from "../../src/store.js";
import { N, MAJOR_KEYS, ROMAN, INVERSIONS, INTERVAL_NAMES, dia, midi, gName, staffPos, majorScale, degreeTriad, triad, triadRoot } from "../../src/music.js";
import { staffSvg } from "../../src/staff.js";
import { marksHtml, sayHtml, toneSteps } from "../../src/demo.js";

const L = Object.fromEntries(dreiklang.levels.map((l) => [l.no, l]));
const stateVz = (vz) => ({ ...fresh(), klasse: { jahrgang: 7, zweig: null, dran: { dreiklang: 14 }, ...(vz === 4 ? {} : { vz }) } });
const VZS = [2, 3, 4, 5, 6, 7];
const STUFEN = [1, 3, 5, 7, 9, 11, 13, 15];
const key = (n) => `${n.letter}${n.octave}${n.acc}`;
const keys = (ns) => (ns || []).map(key);
const nm = (ns) => ns.map(gName).join(" – ");
const semi = (a, b) => (((midi(b) - midi(a)) % 12) + 12) % 12;
const up = (ns) => ns.slice().sort((a, b) => dia(a) - dia(b));
// alle Aufgaben einer Stufe über alle vz (Stufen 1 bis 8 hängen nicht von vz ab: einmal)
const alle = (no) => (no <= 8 ? vorrat(no) : VZS.flatMap((vz) => vorrat(no, vz)));
// Vorführung wie die Engine sie baut, aber nur mit q.item und q.clef
const demoOf = (no, it) => L[no].demo({ item: it, clef: it.clef });
// Markierungen eines Schritts: Ringe, Klammern, Zahlen, Beschriftungen (dk-demo-tN), gefärbte Akkorde (dk-demo-sN),
// gefärbte Köpfe einer Reihe (note stepN) und die gezählten Tasten (dk-demo-k1, nur Schritt 1)
const mk = (body, step) => (body.match(new RegExp(`dk-demo-[ts]${step}\\b|class="note step${step}"${step === 1 ? "|dk-demo-k1(?! dim)\"" : ""}`, "g")) || []).length;
const counts = (body) => (body.match(/class="kcount( on-black)?"/g) || []).length;

// Gemeinsame Prüfung: Marken, Bildzahl, Schritte 0 → 1 → 2 → Ergebnis, Satz in der Farbe des Schritts, Markierungen
// nur in der Farbe des eigenen oder eines früheren Schritts (und im Bild eines Schritts mindestens eine eigene),
// gleiche Notenzeile in allen Bildern, Ergebnis mit dem Akkord zusammen
function gemeinsam(d, art, max, msg) {
  assert.deepEqual(d.steps, SCHRITTE[art], msg);
  assert.ok(d.frames.length >= 4 && d.frames.length <= max, `${msg}: ${d.frames.length} Bilder`);
  assert.deepEqual(d.frames.map((f) => f.step).filter((s, i, a) => i === 0 || s !== a[i - 1]), [0, 1, 2, 3], msg);
  for (let i = 1; i < d.frames.length; i++) assert.ok(d.frames[i].step >= d.frames[i - 1].step, msg);
  const res = d.frames.at(-1);
  assert.ok(res.result && res.result.title, msg);
  assert.deepEqual(res.result.chips.map((c) => c.step), [1, 2], msg);
  assert.equal(res.together, true, msg);
  assert.equal(d.frames.filter((f) => f.result).length, 1, msg);
  const boxes = new Set();
  for (const f of d.frames) {
    assert.ok(typeof f.body === "string" && f.body.includes("<svg"), msg);
    if (!f.result) assert.ok(sayHtml(f).includes(`demo-text s${f.step}`) && f.text, msg);
    assert.equal(mk(f.body, 0) + mk(f.body, 3), 0, msg);
    if (f.step === 0) assert.equal(mk(f.body, 1) + mk(f.body, 2), 0, `${msg}: Frage ohne Markierung`);
    if (f.step === 1) assert.ok(mk(f.body, 1) > 0 && mk(f.body, 2) === 0, `${msg}: Bild in Schritt 1`);
    if (f.step === 2) assert.ok(mk(f.body, 2) > 0, `${msg}: Bild in Schritt 2`);
    // die Notenzeile hat in jedem Bild dieselbe Größe (beim Blättern springt nichts)
    boxes.add((f.body.match(/<div class="demo-staff"><svg viewBox="([^"]+)"/) || [])[1]);
    // together nur mit mehreren Tönen
    if (f.together) assert.ok(f.tones && f.tones.length > 1, msg);
    // kein Element in der Bühne außer Notenzeile und Klaviatur (beide mit order, LESSONS)
    assert.deepEqual([...f.body.matchAll(/<div class="([^"]+)"/g)].map((m) => m[1].split(" ")[0]).filter((c) => c !== "demo-staff" && c !== "demo-keys"), [], msg);
  }
  assert.deepEqual([...boxes], [`0 0 320 ${demos.DEMO_H}`], msg);
  // Schritt-Marken: im ersten Bild von Schritt 2 „on“, Schritt 1 „done“
  const i2 = d.frames.findIndex((f) => f.step === 2);
  assert.ok(marksHtml(d, i2).includes('class="demo-mark s1 done"') && marksHtml(d, i2).includes('class="demo-mark s2 on"'), msg);
  return res;
}

test("Gerüst: endgültige Namen der Exporte", () => {
  for (const f of ["terzenDemo", "stellungDemo", "grundtonDemo", "stufenDemo", "d7Demo", "symbolDemo", "d7StellungDemo", "boards", "circleRing", "circleHtml"]) {
    assert.equal(typeof demos[f], "function", f);
  }
});

test("Jede Stufe mit Hilfen: level.demo(q) mit nur q.item und q.clef für jede Aufgabe und jedes vz (Bilderfolge, Farben, Ergebnis)", () => {
  let n = 0;
  for (const no of STUFEN) for (const it of alle(no)) {
    const d = demoOf(no, it), res = gemeinsam(d, ART[no], no === 11 ? 6 : 5, `${L[no].id} ${it.key}`);
    // das Ergebnis klingt mit den Tönen des Akkords (Stufe 11: der Akkord der Tonart, tief gesetzt)
    assert.deepEqual(keys(res.tones), keys(it.notes), `${L[no].id} ${it.key}`);
    assert.deepEqual(toneSteps(res), [{ at: 0, notes: res.tones, chord: true }]);
    n++;
  }
  // über die Engine (Frage über question mit Spielstand) dieselbe Vorführung
  for (const no of STUFEN) for (const vz of [2, 7]) {
    const q = L[no].question(null, { state: stateVz(vz) });
    assert.deepEqual(L[no].demo(q), demoOf(no, q.item), L[no].id);
  }
  assert.ok(n > 1000);
});

test("1. So erkennst du den Dreiklang: untere, dann obere Terz mit Halbtönen (Klammer, Klaviatur), dann der Name", () => {
  for (const no of [1, 3]) for (const it of vorrat(no)) {
    const d = demos.terzenDemo(it), [a, b, c] = it.notes, msg = it.key;
    assert.equal(d.frames.length, 5);
    const h1 = semi(a, b), h2 = semi(b, c), w = (h) => (h === 4 ? "große Terz" : "kleine Terz");
    assert.ok([3, 4].includes(h1) && [3, 4].includes(h2) && dia(b) - dia(a) === 2 && dia(c) - dia(b) === 2, msg);
    // Typ aus den Halbtönen (unabhängig vom Feld type gerechnet)
    const typ = { "4,3": "dur", "3,4": "moll", "3,3": "vermindert", "4,4": "uebermaessig" }[`${h1},${h2}`];
    assert.equal(typ, it.type, msg);
    const [f0, f1, f2, f3, f4] = d.frames;
    assert.deepEqual(keys(f0.tones), keys(it.notes));
    assert.equal(f0.together, true);
    assert.deepEqual(keys(f1.tones), keys([a, b]), msg);
    assert.deepEqual(keys(f2.tones), keys([b, c]), msg);
    assert.equal(f3.tones, undefined);
    assert.equal(f1.text, `Unten ${gName(a)} – ${gName(b)}: ${h1} Halbtöne, eine ${w(h1)}.`, msg);
    assert.equal(f2.text, `Oben ${gName(b)} – ${gName(c)}: ${h2} Halbtöne, eine ${w(h2)}.`, msg);
    assert.ok(f1.body.includes(`>${w(h1)} (${h1})</text>`) && !f1.body.includes(`>${w(h2)} (${h2})</text>`.replace(w(h1), "x")), msg);
    assert.ok(f2.body.includes(`>${w(h2)} (${h2})</text>`), msg);
    // Klaviatur: so viele gezählte Tasten wie Halbtöne, Starttaste der tiefere Ton
    assert.equal(counts(f1.body), h1, msg);
    assert.equal(counts(f2.body), h2, msg);
    assert.ok(f1.body.includes(`data-start="${midi(a)}"`) && f2.body.includes(`data-start="${midi(b)}"`), msg);
    assert.ok(f0.body.includes("demo-keys dk-demo-k1 dim") && counts(f0.body) === 0);
    for (const m of it.notes) assert.ok(f0.body.includes(`class="wkey mark" data-midi="${midi(m)}"`) || f0.body.includes(`class="bkey mark" data-midi="${midi(m)}"`), msg);
    const t = { 4: "groß", 3: "klein" };
    assert.equal(f3.text, `${t[h1].charAt(0).toUpperCase() + t[h1].slice(1)} – ${t[h2]}: ${TYPE_NAMES[typ]}.`, msg);
    assert.equal(f4.result.title, `${TYPE_NAMES[typ]} (${triadLabel(it.root, typ)})`, msg);
    assert.deepEqual(f4.result.chips.map((x) => x.text), [`${t[h1]} – ${t[h2]}`, TYPE_NAMES[typ]], msg);
  }
});

test("2. So erkennst du die Stellung: Intervalle über dem tiefsten Ton (Stufen gezählt), dann die Stellung", () => {
  const NAMEN = { "3,5": 0, "3,6": 1, "4,6": 2 };
  for (const it of vorrat(5)) {
    const d = demos.stellungDemo(it), [lo, mid, hi] = up(it.notes), msg = it.key;
    const n1 = dia(mid) - dia(lo) + 1, n2 = dia(hi) - dia(lo) + 1, inv = NAMEN[`${n1},${n2}`];
    assert.equal(inv, it.inv, msg);
    const [, f1, f2, f3, f4] = d.frames;
    assert.deepEqual(keys(f1.tones), keys([lo, mid]));
    assert.deepEqual(keys(f2.tones), keys([lo, hi]));
    assert.ok(f1.text.includes(`${n1} Stufen, eine ${INTERVAL_NAMES[n1 - 1]}`) && f2.text.includes(`${n2} Stufen, eine ${INTERVAL_NAMES[n2 - 1]}`), msg);
    assert.ok(f1.body.includes(`>${INTERVAL_NAMES[n1 - 1]}</text>`) && !f1.body.includes(`>${INTERVAL_NAMES[n2 - 1]}</text>`), msg);
    assert.ok(f2.body.includes(`>${INTERVAL_NAMES[n2 - 1]}</text>`), msg);
    assert.equal(f3.text, `${INTERVAL_NAMES[n1 - 1]} und ${INTERVAL_NAMES[n2 - 1]}: ${INVERSION_LABELS[inv]}.`);
    assert.equal(f4.result.title, INVERSION_LABELS[inv]);
    assert.deepEqual(f4.result.chips.map((x) => x.text), [`${INTERVAL_NAMES[n1 - 1]} und ${INTERVAL_NAMES[n2 - 1]}`, INVERSIONS[inv]]);
    // Ton unten: Grundton, Terz oder Quinte des Dreiklangs (Abstand in Stammtönen zum Grundton)
    const platz = ((dia(lo) - dia(it.root)) % 7 + 7) % 7;
    assert.equal({ 0: 0, 2: 1, 4: 2 }[platz], inv, msg);
    // der Satz im Ergebnis nennt den Platz des tiefsten Tons im Dreiklang (Gegenprobe am Quelltext: vertauschte Namen)
    assert.equal(f4.result.note, `Unten liegt ${gName(lo)}, ${["der Grundton", "die Terz", "die Quinte"][{ 0: 0, 2: 1, 4: 2 }[platz]]} des ${triadLabel(it.root, it.type)}s.`, msg);
  }
});

// Schichtung unabhängig gerechnet: Grundton über triadRoot (Dreiklänge) bzw. den Ton, über dem die anderen in Terzen
// liegen; jeder weitere Ton zwei Stammtöne darüber; tiefster Ton in der Lage −2 bis 4
function pruefSchichtung(stack, it, msg) {
  assert.equal(stack.length, it.notes.length, msg);
  for (let i = 1; i < stack.length; i++) assert.equal(dia(stack[i]) - dia(stack[i - 1]), 2, msg);
  const p = staffPos(stack[0], it.clef);
  assert.ok(p >= -2 && p <= 4, `${msg}: Lage ${p}`);
  assert.deepEqual(stack.map((n) => n.letter + n.acc).sort(), it.notes.map((n) => n.letter + n.acc).sort(), msg);
}
function pruefWandern(text, it, stack, msg) {
  const runter = [], rauf = [];
  for (const s of stack) {
    const n = it.notes.find((x) => x.letter === s.letter && x.acc === s.acc);
    if (n.octave > s.octave) runter.push(gName(s)); else if (n.octave < s.octave) rauf.push(gName(s));
  }
  if (!runter.length && !rauf.length) { assert.ok(text.startsWith("Die Töne stehen schon in Terzen"), msg); return; }
  for (const x of runter) assert.ok(new RegExp(`${x}\\b[^–]*nach unten`).test(text), `${msg}: ${text}`);
  for (const x of rauf) assert.ok(new RegExp(`${x}\\b[^–]*nach oben`).test(text), `${msg}: ${text}`);
  assert.ok(text.includes("jetzt stehen nur Terzen übereinander") && text.endsWith(`In Terzen: ${nm(stack)}.`), msg);
}

test("3. So findest du den Grundton: Schichtung neben dem Akkord, der unterste Ton ist der Grundton", () => {
  let gewandert = 0;
  for (const it of vorrat(7)) {
    const d = demos.grundtonDemo(it), [, f1, f2, f3] = d.frames, msg = it.key, stack = f1.tones;
    pruefSchichtung(stack, it, msg);
    const root = triadRoot(it.notes);
    assert.equal(gName(stack[0]), gName(root), msg);
    pruefWandern(f1.text, it, stack, msg);
    if (it.inv) gewandert++;
    assert.deepEqual(keys(f2.tones), keys([stack[0]]));
    assert.equal(f2.text, `Der unterste Ton der Schichtung ist der Grundton: ${gName(root)}.`);
    assert.equal(f3.result.title, `Grundton ${gName(root)} (${triadLabel(it.root, it.type)})`);
    assert.deepEqual(f3.result.chips.map((x) => x.text), [nm(stack), gName(root)]);
    assert.ok(f1.body.includes('<g class="dk-demo-s1">') && f1.body.includes(">in Terzen</text>"));
  }
  assert.ok(gewandert > 0);
});

test("4. So bestimmst du die Stufe: Tonleiter bis zum Grundton (I bis …), dann der Dreiklang mit seinen Terzen", () => {
  const TYP = { "4,3": "dur", "3,4": "moll", "3,3": "vermindert" };
  for (const vz of VZS) for (const it of vorrat(9, vz)) {
    const d = demos.stufenDemo(it), [f0, f1, f2, f3] = d.frames, msg = `${vz} ${it.key}`;
    const sc = majorScale(it.k.tonic);
    assert.equal(d.frames.length, 4);
    assert.deepEqual(f1.tones.map((n) => n.letter + n.acc), sc.slice(0, it.deg).map((n) => n.letter + n.acc), msg);
    assert.equal(gName(f1.tones.at(-1)), gName(it.root), msg);
    for (let i = 1; i < f1.tones.length; i++) assert.equal(dia(f1.tones[i]) - dia(f1.tones[i - 1]), 1, msg);
    const p = staffPos(f1.tones[0], it.clef);
    assert.ok(p >= -2 && p <= 4, msg);
    for (let i = 0; i < it.deg; i++) assert.ok(f1.body.includes(`>${ROMAN[i]}</text>`), msg);
    // nur der Grundton des Dreiklangs in der Reihe violett, mit Ring
    assert.equal((f1.body.match(/class="note step1"/g) || []).length, 1, msg);
    assert.equal((f1.body.match(/dk-demo-ring dk-demo-t1/g) || []).length, 1, msg);
    // Vorzeichnung der Tonart in jedem Bild
    for (const f of d.frames) assert.equal((f.body.match(/class="keysig"/g) || []).length, Math.abs(it.k.sig), msg);
    const [a, b, c] = it.notes, h = `${semi(a, b)},${semi(b, c)}`;
    const st = `${ROMAN[it.deg - 1]}. Stufe`;
    assert.ok(f1.text.endsWith(`${gName(it.root)} ist die ${st} von ${it.k.name}.`), msg);
    assert.ok(f2.text.includes(`(${semi(a, b)} und ${semi(b, c)} Halbtöne), ein ${triadLabel(it.root, TYP[h])}.`), msg);
    assert.equal(f3.result.title, `${st}: ${triadLabel(it.root, TYP[h])}`, msg);
    assert.deepEqual(f3.result.chips.map((x) => x.text), [st, TYPE_NAMES[TYP[h]]]);
    assert.deepEqual(keys(f0.tones), keys(it.notes));
  }
});

test("5. So baust du einen Dominantseptakkord: 6 Bilder, V. Stufe, dann Terz für Terz (4, 3, 3 Halbtöne), Ergebnis zusammen", () => {
  for (const k of MAJOR_KEYS) for (const clef of ["treble", "bass"]) {
    const d = demos.d7Demo(k, clef), msg = `${k.name} ${clef}`;
    gemeinsam(d, "bauen", 6, msg);
    assert.equal(d.frames.length, 6);
    assert.deepEqual(d.frames.map((f) => f.step), [0, 1, 2, 2, 2, 3]);
    const sc = majorScale(k.tonic), [f0, f1, f2, f3, f4, f5] = d.frames, t = f5.tones;
    // Grundton = V. Stufe; darüber Terzen nach Stammtönen mit 4, 3, 3 Halbtönen; Septime = IV. Stufe der Tonleiter
    assert.equal(gName(t[0]), gName(sc[4]), msg);
    assert.deepEqual(t.slice(1).map((n, i) => [dia(n) - dia(t[i]), semi(t[i], n)]), [[2, 4], [2, 3], [2, 3]], msg);
    assert.equal(midi(t[3]) - midi(t[0]), 10, msg);
    assert.equal(gName(t[3]), gName(sc[3]), msg);
    const p = staffPos(t[0], clef);
    assert.ok(p >= -2 && p <= 4 && staffPos(t[3], clef) <= 10, msg);
    assert.equal(f0.tones, undefined);
    assert.equal(f0.text, `Dominantseptakkord von ${k.name}`);
    assert.deepEqual(f1.tones.map(gName), [gName(sc[4])]);
    assert.equal(f1.text, `Die V. Stufe von ${k.name} ist ${gName(sc[4])}.`);
    assert.equal((f1.body.match(/class="note step1"/g) || []).length, 1, msg);
    assert.equal((f1.body.match(/class="notehead/g) || []).length, 5, msg);
    assert.deepEqual([f2, f3, f4].map((f) => keys(f.tones)), [keys([t[1]]), keys([t[2]]), keys([t[3]])], msg);
    assert.ok(f2.text.startsWith(`${gName(t[0])} – ${gName(t[1])}: 4 Halbtöne, eine große Terz`), msg);
    assert.ok(f3.text.includes(`: 3 Halbtöne, eine kleine Terz – der Dur-Dreiklang ${nm(t.slice(0, 3))}`), msg);
    assert.ok(f4.text.endsWith("3 Halbtöne, eine kleine Terz – die Septime."), msg);
    // Akkord wächst: 2, 3, 4 Köpfe; Ergebnis mit dem ganzen Akkord, Symbol deutsch
    assert.deepEqual([f2, f3, f4, f5].map((f) => (f.body.match(/class="notehead/g) || []).length), [2, 3, 4, 4], msg);
    assert.equal(f5.result.title, `${gName(t[0])}7 (${nm(t)})`);
    assert.deepEqual(f5.result.chips.map((x) => x.text), [`V. Stufe ${gName(t[0])}`, "groß – klein – klein"]);
    assert.equal(f5.together, true);
  }
  assert.equal(demos.d7Demo(MAJOR_KEYS.find((k) => k.sig === -3), "treble").frames.at(-1).result.title, "B7 (B – D – F – As)");
  assert.equal(demos.d7Demo(MAJOR_KEYS.find((k) => k.sig === 4), "bass").frames.at(-1).result.title, "H7 (H – Dis – Fis – A)");
});

test("6. So liest du ein Akkordsymbol: unterster Ton mit Symbol, dann eine reine Quinte abwärts (Stufen, dann Halbtöne)", () => {
  // Prüfung Welle 13, Lehrkraft B1/B2: keine Tonleiter der gesuchten Tonart, die 7 steht für die Septime
  const LET = ["C", "D", "E", "F", "G", "A", "H"];
  for (const vz of VZS) for (const it of vorrat(13, vz)) {
    const d = demos.symbolDemo(it), [, f1, f2, f3, f4] = d.frames, msg = `${vz} ${it.key}`;
    assert.equal(d.frames.length, 5, msg);
    const sym = gName(it.root) + "7", g = gName(it.root);
    // Tonart, deren V. Stufe der Grundton ist (über majorScale gesucht)
    const k = MAJOR_KEYS.find((x) => gName(majorScale(x.tonic)[4]) === gName(it.root));
    assert.equal(k.name, it.k.name, msg);
    assert.deepEqual(keys(f1.tones), keys([up(it.notes)[0]]));
    assert.ok(f1.body.includes(`>${sym}</text>`), msg);
    assert.equal(f1.text, `Der unterste Ton ist der Grundton ${g}, dazu die Septime (7): ${sym}.`, msg);
    // Bild 2: fünf Stufen abwärts, der Grundton zählt mit; die Zwischenstufen ohne Vorzeichen (Stammtöne)
    const st = f2.tones;
    assert.equal(st.length, 5, msg);
    assert.equal(gName(st[0]), g, msg);
    for (let i = 1; i < 5; i++) { assert.equal(dia(st[i - 1]) - dia(st[i]), 1, msg); assert.equal(st[i].acc, 0, msg); }
    assert.equal(st[4].letter, LET[(LET.indexOf(it.root.letter) + 3) % 7], msg);
    for (let i = 1; i <= 5; i++) assert.ok(f2.body.includes(`>${i}</text>`), msg);
    assert.ok(f2.text.endsWith(`von ${g} fünf Stufen abwärts, ${g} zählt mit: ${nm(st)}.`.replace("von", "Von")), msg);
    // nie die Tonleiter der gesuchten Tonart (außer ihre Töne sind zufällig Stammtöne, wie in C-, G-, D-, F-Dur … nur
    // dann, wenn die Tonart an diesen Stellen kein Vorzeichen hat)
    const sc = majorScale(k.tonic);
    if ([0, 1, 2, 3].some((i) => sc[i].acc !== 0)) assert.notDeepEqual(st.slice(1).map(gName), [3, 2, 1, 0].map((i) => gName(sc[i])), msg);
    // Bild 3: 7 Halbtöne abwärts, Ziel = Grundton der Tonart, auf derselben Stufe wie der Stammton aus Bild 2
    const [oben, ziel] = f3.tones;
    assert.equal(midi(oben) - midi(ziel), 7, msg);
    assert.equal(dia(oben) - dia(ziel), 4, msg);
    assert.equal(gName(ziel), gName(k.tonic), msg);
    assert.ok(staffPos(ziel, it.clef) >= -2 && staffPos(oben, it.clef) <= 10, msg);
    const nicht = ziel.acc ? ` (nicht ${gName(st[4])})` : "";
    assert.equal(f3.text, `Dann die Halbtöne: Eine reine Quinte hat 7. Von ${g} 7 Halbtöne abwärts: ${gName(k.tonic)}${nicht}. ${g} ist die V. Stufe von ${k.name}.`, msg);
    assert.equal([...f3.body.matchAll(/class="kcount(?: on-black)?"[^>]*>(\d)</g)].map((m) => m[1]).sort().join(""), "1234567", msg);
    assert.ok(f3.body.includes("kstart"), msg);
    assert.equal(f4.result.title, `${sym} → ${k.name}`);
    assert.deepEqual(f4.result.chips.map((x) => x.text), [sym, k.name]);
  }
});

test("7. So erkennst du die Umkehrung: Schichtung in vier Terzen, der tiefste Ton im Akkord gibt die Stellung", () => {
  const PLATZ = ["der Grundton", "die Terz", "die Quinte", "die Septime"];
  const seen = new Set();
  for (const vz of VZS) for (const it of vorrat(15, vz)) {
    const d = demos.d7StellungDemo(it), [, f1, f2, f3] = d.frames, msg = `${vz} ${it.key}`, stack = f1.tones;
    pruefSchichtung(stack, it, msg);
    pruefWandern(f1.text, it, stack, msg);
    // Schichtung: 4, 3, 3 Halbtöne (Dominantseptakkord), Grundton = Grundton des Eintrags
    assert.deepEqual(stack.slice(1).map((n, i) => semi(stack[i], n)), [4, 3, 3], msg);
    assert.equal(gName(stack[0]), gName(it.root), msg);
    const low = up(it.notes)[0], st = stack.findIndex((s) => s.letter === low.letter && s.acc === low.acc);
    assert.equal(st, it.inv, msg);
    seen.add(st);
    assert.deepEqual(keys(f2.tones), keys([low]));
    assert.equal(f2.text, `Im Akkord liegt ${gName(low)} unten, ${PLATZ[st]}: ${D7_STELLUNGEN[st]}.`);
    assert.equal((f2.body.match(/dk-demo-ring dk-demo-t2/g) || []).length, 2, msg);
    assert.equal(f3.result.title, `${D7_LABELS[st]} von ${gName(it.root)}7`);
  }
  assert.deepEqual([...seen].sort(), [0, 1, 2, 3]);
});

test("wanderSatz: ein Ton, zwei Töne, beide Richtungen, keiner", () => {
  const n = (l, o, a = 0) => N(l, o, a);
  assert.equal(demos.wanderSatz([n("E", 4), n("G", 4), n("C", 5)], [n("C", 4), n("E", 4), n("G", 4)]), "Das C rückt eine Oktave nach unten – jetzt stehen nur Terzen übereinander.");
  assert.equal(demos.wanderSatz([n("G", 4), n("C", 5), n("E", 5)], [n("C", 4), n("E", 4), n("G", 4)]), "C und E rücken eine Oktave nach unten – jetzt stehen nur Terzen übereinander.");
  assert.equal(demos.wanderSatz([n("D", 4), n("G", 4), n("H", 4)], [n("G", 4), n("H", 4), n("D", 5)]), "Das D rückt eine Oktave nach oben – jetzt stehen nur Terzen übereinander.");
  assert.equal(demos.wanderSatz([n("C", 5), n("H", 3), n("E", 4)], [n("C", 4), n("E", 4), n("G", 4), n("H", 4)].filter((x) => x.letter !== "G")), "Das C rückt eine Oktave nach unten, das H nach oben – jetzt stehen nur Terzen übereinander.");
  assert.equal(demos.wanderSatz([n("C", 4), n("E", 4), n("G", 4)], [n("C", 4), n("E", 4), n("G", 4)]), null);
});

/* ---------- Lerntafeln (PLAN Abschnitt 5) ---------- */

test("Lerntafeln: Reihenfolge je Schlüssel, Vorführungen mit data-dk-board, Quintenzirkel ohne Schlüssel am Ende", () => {
  const titel = ["So erkennst du den Dreiklang", "Dreiklangstypen", "So erkennst du die Stellung", "So findest du den Grundton", "Stufendreiklänge in Dur", "So baust du einen Dominantseptakkord", "Akkordsymbole", "Umkehrungen des Dominantseptakkords"];
  const ids = { "So erkennst du den Dreiklang": "terzen", "So erkennst du die Stellung": "stellung", "So findest du den Grundton": "grundton", "Stufendreiklänge in Dur": "stufen", "So baust du einen Dominantseptakkord": "d7", Akkordsymbole: "symbol", "Umkehrungen des Dominantseptakkords": "d7stellung" };
  assert.equal(dreiklang.learn.length, 17);
  for (const clef of ["treble", "bass"]) {
    const cards = dreiklang.learn.filter((c) => c.clef === clef);
    assert.deepEqual(cards.map((c) => c.title), titel, clef);
    for (const c of cards) {
      const h = c.render(), id = ids[c.title];
      if (!id) { assert.ok(!c.mount && !h.includes("data-dk-board")); continue; }
      assert.equal(typeof c.mount, "function");
      assert.ok(h.startsWith(`<div class="demo-board" data-dk-board="${id}" data-clef="${clef}">`), c.title);
      assert.equal((h.match(/data-dk-board="/g) || []).length, 1);
      assert.ok(h.includes('<div class="demo" data-demo-root>'), c.title);
      // die Vorführung der Tafel ist die des ersten Beispiels in diesem Schlüssel
      const b = demos.BEISPIELE[clef][id][0];
      const d = id === "d7" ? demos.d7Demo(b.k, clef) : { terzen: demos.terzenDemo, stellung: demos.stellungDemo, grundton: demos.grundtonDemo, stufen: demos.stufenDemo, symbol: demos.symbolDemo, d7stellung: demos.d7StellungDemo }[id](b.item);
      assert.ok(h.includes(d.frames[0].body), c.title);
      if (id !== "d7") assert.equal(b.item.clef, clef, c.title);
      // Auswahl der Beispiele nur bei mehr als einem; die Knöpfe nennen nicht die Antwort
      const n = demos.BEISPIELE[clef][id].length;
      assert.equal((h.match(/data-ex="/g) || []).length, n > 1 ? n : 0, c.title);
    }
  }
  const last = dreiklang.learn.at(-1);
  assert.equal(last.title, "Quintenzirkel");
  assert.equal(last.clef, undefined);
  assert.equal(dreiklang.learn.filter((c) => c.title === "Quintenzirkel").length, 1);
});

test("Lerntafeln: feste Beispiele je Schlüssel, mit music.js nachgerechnet", () => {
  const C = MAJOR_KEYS.find((k) => k.sig === 0), Es = MAJOR_KEYS.find((k) => k.sig === -3);
  const names = (ns) => ns.map(gName);
  for (const clef of ["treble", "bass"]) {
    const B = demos.BEISPIELE[clef];
    // 1: C-Dur und a-Moll in Grundstellung
    assert.deepEqual(names(B.terzen[0].item.notes), names(triad(N("C", 4), "dur")));
    assert.deepEqual(names(B.terzen[1].item.notes), names(triad(N("A", 4), "moll")));
    // 2, 3: C-Dur als Sextakkord (E unten) und als Quartsextakkord (G unten)
    for (const id of ["stellung", "grundton"]) {
      assert.deepEqual(names(up(B[id][0].item.notes)), ["E", "G", "C"], id);
      assert.deepEqual(names(up(B[id][1].item.notes)), ["G", "C", "E"], id);
    }
    // 4: C-Dur, V. Stufe: G-Dur-Dreiklang
    assert.equal(B.stufen[0].item.k.name, "C-Dur");
    assert.deepEqual(names(B.stufen[0].item.notes), names(degreeTriad(C.tonic, 5)));
    assert.deepEqual(names(B.stufen[0].item.notes), ["G", "H", "D"]);
    // 5, 6: C-Dur → G7 und Es-Dur → B7
    assert.deepEqual(B.d7.map((b) => b.k), [C, Es]);
    assert.equal(demos.d7Demo(Es, clef).frames.at(-1).result.title, "B7 (B – D – F – As)");
    assert.deepEqual(B.symbol.map((b) => names(b.item.notes)), [["G", "H", "D", "F"], ["B", "D", "F", "As"]]);
    assert.deepEqual(B.symbol.map((b) => b.item.inv), [0, 0]);
    // 7: G7 als Quintsextakkord (H unten)
    assert.deepEqual(names(up(B.d7stellung[0].item.notes)), ["H", "D", "F", "G"]);
    for (const list of Object.values(B)) for (const b of list) assert.ok(b.label && !/Dur\b|Moll|7$/.test(b.label) || b.k, b.label);
  }
});

test("Lerntafel „Stufendreiklänge in Dur“: die sieben Dreiklänge der C-Dur-Tonleiter, Hauptstufen I, IV, V hervorgehoben", () => {
  for (const clef of ["treble", "bass"]) {
    const h = demos.stufenReihe(clef);
    assert.equal((h.match(/class="notehead/g) || []).length, 21);
    assert.deepEqual([...h.matchAll(/<text class="dk-demo-stufe( dk-demo-an)?"[^>]*>([IV]+)<\/text>/g)].map((m) => [m[2], !!m[1]]),
      ROMAN.map((r, i) => [r, [0, 3, 4].includes(i)]));
    // aufsteigend ohne Sprung, höchstens zwei Hilfslinien
    const t = demos.STUFEN_TONIKA[clef];
    const ps = ROMAN.flatMap((_, i) => degreeTriad(t, i + 1)).map((n) => staffPos(n, clef));
    assert.ok(Math.min(...ps) >= -4 && Math.max(...ps) <= 12, clef);
  }
  const card = dreiklang.learn.find((c) => c.title === "Stufendreiklänge in Dur");
  const h = card.render();
  assert.ok(h.includes("Hauptstufen: I (Tonika), IV (Subdominante) und V (Dominante) – Dur-Dreiklänge. Nebenstufen: II, III und VI – Moll-Dreiklänge. Auf der VII. Stufe steht ein verminderter Dreiklang."));
});

test("Lerntafel „Akkordsymbole“: Tabelle Tonart · Symbol · Töne folgt der Tonarten-Auswahl vz", () => {
  const card = dreiklang.learn.find((c) => c.title === "Akkordsymbole");
  for (const vz of [undefined, 2, 3, 4, 5, 6, 7]) {
    const h = card.render(vz === undefined ? undefined : { state: stateVz(vz) }), v = vz || 4;
    const rows = [...h.matchAll(/<tr><td>([^<]+)<\/td><td class="dk-demo-sym">([^<]+)<\/td><td>([^<]+)<\/td><\/tr>/g)].map((m) => m.slice(1));
    assert.equal(rows.length, 2 * v + 1, `vz ${v}`);
    assert.ok(h.includes(`Dur-Tonarten bis ${v} Vorzeichen:`));
    // jede Zeile: Tonart mit höchstens v Vorzeichen, Symbol = V. Stufe + „7“, Töne = V, VII, II, IV der Tonleiter
    const seen = new Set();
    for (const [name, sym, toene] of rows) {
      const k = MAJOR_KEYS.find((x) => x.name === name);
      assert.ok(k && Math.abs(k.sig) <= v, name);
      seen.add(k.sig);
      const sc = majorScale(k.tonic);
      assert.equal(sym, gName(sc[4]) + "7", name);
      assert.equal(toene, [4, 6, 1, 3].map((i) => gName(sc[i])).join(" – "), name);
    }
    assert.equal(seen.size, 2 * v + 1);
    // Reihenfolge: C, die ♯-Tonarten, dann die ♭-Tonarten
    assert.deepEqual(rows.map((r) => MAJOR_KEYS.find((x) => x.name === r[0]).sig), [0, ...Array.from({ length: v }, (_, i) => i + 1), ...Array.from({ length: v }, (_, i) => -(i + 1))]);
  }
  // die Symbole deutsch: H7, B7, Fis7, Es7
  const h7 = card.render({ state: stateVz(7) });
  for (const s of ["H7", "B7", "Fis7", "Es7", "Gis7", "Ges7"]) assert.ok(h7.includes(`>${s}<`), s);
});

test("Lerntafel „Umkehrungen des Dominantseptakkords“ mit Stellungs-Tabelle; Dreiklangstypen und Quintenzirkel wie bisher", () => {
  const um = dreiklang.learn.find((c) => c.title === "Umkehrungen des Dominantseptakkords").render();
  // Seit Schritt 4 steht der Zusatz „(n. Umkehrung)“ in einer eigenen Zeile: Name und Zusatz einzeln suchen.
  for (const l of D7_LABELS) {
    const [name, zusatz] = l.split(/ (?=\()/);
    assert.ok(um.includes(name), name);
    if (zusatz) assert.ok(um.includes(zusatz), zusatz);
  }
  const t = dreiklang.learn.find((c) => c.title === "Dreiklangstypen" && c.clef === "treble").render();
  assert.ok(t.includes("4 + 3") && t.includes("3 + 4") && t.includes("3 + 3") && t.includes("4 + 4"));
  assert.ok(t.includes("c'-e'-gis'") && t.includes("c'-es'-ges'"));
  assert.ok(dreiklang.learn.find((c) => c.title === "Dreiklangstypen" && c.clef === "bass").render().includes("c-es-g"));
  const ring = demos.circleRing();
  assert.deepEqual(ring.map((e) => e.major), ["C", "G", "D", "A", "E", "H/Ces", "Fis/Ges", "Cis/Des", "As", "Es", "B", "F"]);
  assert.deepEqual(ring.map((e) => e.minor), ["a", "e", "h", "fis", "cis", "gis/as", "dis/es", "ais/b", "f", "c", "g", "d"]);
  const c = dreiklang.learn.at(-1).render({ state: fresh() });
  assert.ok(c.includes("<svg") && c.includes("Fis/Ges"));
  // keine festen Farben in den Tafeln
  const all = dreiklang.learn.map((x) => x.render({ state: fresh() })).join("");
  assert.ok(!/#[0-9a-f]{3,6}\b/i.test(all));
  assert.ok(staffSvg("treble", "").startsWith("<svg"));
});

test("mountBoard: Vorführung der Tafel und Wahl des Beispiels (Ersatz-DOM)", () => {
  // kleines Ersatz-DOM: nur das, was mountBoard und mountDemo anfassen
  const el = (attrs = {}) => ({
    attrs, dataset: {}, innerHTML: "", textContent: "", disabled: false, isConnected: true, children: [],
    classList: { set: new Set(), add(c) { this.set.add(c); }, toggle(c, on) { if (on) this.set.add(c); else this.set.delete(c); }, contains(c) { return this.set.has(c); } },
    setAttribute(k, v) { this.attrs[k] = v; },
  });
  const btnAct = { prev: el(), play: el(), next: el() }, parts = { ".demo-steps": el(), ".demo-say": el(), ".demo-stage": el(), ".demo-count": el() };
  const root = el();
  root.querySelector = (s) => { const m = s.match(/data-act="(\w+)"/); return m ? btnAct[m[1]] : parts[s]; };
  root.contains = () => true;
  const ex0 = el(), ex1 = el();
  ex0.dataset.ex = "0"; ex1.dataset.ex = "1"; ex0.classList.add("on");
  const pick = el();
  const board = el();
  board.querySelector = (s) => (s === "[data-demo-root]" ? root : s === ".demo-pick" ? pick : s === "[data-ex].on" ? [ex0, ex1].find((x) => x.classList.contains("on")) : null);
  board.querySelectorAll = () => [ex0, ex1];
  const container = { querySelector: (s) => (s === '[data-dk-board="terzen"][data-clef="treble"]' ? board : null) };
  demos.mountBoard("terzen", "treble")(container);
  const first = demos.terzenDemo(demos.BEISPIELE.treble.terzen[0].item), second = demos.terzenDemo(demos.BEISPIELE.treble.terzen[1].item);
  assert.ok(root.innerHTML.includes(first.frames[0].body));
  pick.onclick({ target: { closest: () => ex1 } });
  assert.ok(root.innerHTML.includes(second.frames[0].body));
  assert.ok(ex1.classList.contains("on") && !ex0.classList.contains("on") && ex1.attrs["aria-pressed"] === "true");
  board._dkDemo.stop();
  // ohne passende Tafel: nichts
  assert.doesNotThrow(() => demos.mountBoard("stufen", "bass")(container));
});

/* ---------- Prüfung Schritte 3 bis 6: Markierungen folgen dem neuen Notensatz (Köpfe im Sekundabstand) ---------- */

// Mitten der Köpfe aus dem SVG eines Akkords: „M<rechts> <y>A10.28 …“ → [x, y]
const kopfMitten = (svg) => [...svg.matchAll(/class="notehead open" d="M([\d.]+) ([\d.]+)A10\.28/g)].map((m) => [Math.round((+m[1] - 10.28) * 100) / 100, +m[2]]);
const ringe = (body, step) => [...body.matchAll(new RegExp(`class="dk-demo-ring dk-demo-t${step}" cx="([\\d.]+)" cy="([\\d.]+)"`, "g"))].map((m) => [+m[1], +m[2]]);

test("Vorführung 7: der Ring um den tiefsten Ton sitzt auf seinem Kopf, auch wenn der im Sekundakkord neben der Säule steht", async () => {
  const { chordSvg } = await import("../../src/chord.js");
  let versetzt = 0;
  for (const it of alle(15)) {
    const d = demos.d7StellungDemo(it), low = up(it.notes)[0], yLow = 82 - staffPos(low, it.clef) * 6;
    const koepfe = kopfMitten(chordSvg(it.notes, it.clef, demos.AKKORD_X));
    assert.equal(koepfe.length, 4, it.key);
    // der Kopf des tiefsten Tons: der unterste (größtes y)
    const kopf = koepfe.slice().sort((a, b) => b[1] - a[1])[0];
    if (kopf[0] !== demos.AKKORD_X) versetzt++;
    for (const f of [d.frames[2], d.frames[3]]) {
      const rs = ringe(f.body, 2);
      assert.equal(rs.length, 2, `${it.key}: zwei Ringe (Akkord, Schichtung)`);
      assert.deepEqual(rs[0], [kopf[0], kopf[1]], `${it.key}: Ring im Akkord auf dem Kopf von ${gName(low)}`);
      assert.equal(rs[0][1], koepfe.reduce((a, b) => Math.max(a, b[1]), 0), it.key);
      // in der Schichtung stehen nur Terzen: alle Köpfe an SCHICHT_X, der Ring auch
      assert.equal(rs[1][0], demos.SCHICHT_X, it.key);
    }
    assert.equal(kopf[1], yLow, `${it.key}: Höhe des tiefsten Kopfs`);
  }
  assert.ok(versetzt > 0, "es gibt Sekundakkorde mit versetztem tiefstem Kopf (sonst prüft der Test nichts)");
});

test("Ringe der übrigen Vorführungen sitzen auf einem Kopf ihrer Säule bzw. Reihe (keine Sekunde im Akkord)", () => {
  for (const no of [7, 13]) for (const it of alle(no)) {
    const d = demoOf(no, it);
    for (const f of d.frames) for (const step of [1, 2]) for (const [cx, cy] of ringe(f.body, step)) {
      assert.ok(kopfMitten(f.body).some(([x, y]) => Math.abs(x - cx) < 0.02 && Math.abs(y - cy) < 0.02), `${L[no].id} ${it.key}: Ring ${cx}/${cy} ohne Kopf`);
    }
  }
});

test("Vorführung 7: der zweite Ring umrahmt in der Schichtung denselben Ton wie im Akkord (nicht immer den untersten)", () => {
  const plaetze = new Set();
  for (const it of alle(15)) {
    const d = demos.d7StellungDemo(it), low = up(it.notes)[0], stack = d.frames[1].tones;
    const platz = stack.findIndex((n) => n.letter === low.letter && n.acc === low.acc);
    plaetze.add(platz);
    const [, r2] = ringe(d.frames[2].body, 2);
    assert.deepEqual(r2, [demos.SCHICHT_X, 82 - staffPos(stack[platz], it.clef) * 6], `${it.key}: Ring auf ${gName(stack[platz])} der Schichtung`);
  }
  assert.deepEqual([...plaetze].sort(), [0, 1, 2, 3]);
});

test("Vorführung 2: die innere Klammer reicht vom tiefsten zum mittleren, die äußere vom tiefsten zum höchsten Ton", () => {
  for (const it of alle(5)) {
    const d = demos.stellungDemo(it), [lo, mid, hi] = up(it.notes), y = (n) => 82 - staffPos(n, it.clef) * 6;
    const ks = [...d.frames[2].body.matchAll(/class="dk-demo-klammer dk-demo-t1" d="M[\d.]+ ([\d.]+)H[\d.]+V([\d.]+)H/g)].map((m) => [+m[1], +m[2]]);
    assert.deepEqual(ks, [[y(lo) - 2, y(mid) + 2], [y(lo) - 2, y(hi) + 2]], it.key);
  }
});
