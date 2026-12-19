// Vorführungen und Lerntafeln im Paket „Kadenz und Akkordsymbole“ (src/packs/kadenz-demo.js; Welle Kadenz, AP 4, PLAN
// Welle Kadenz, Abschnitt 4). Jede Vorführung wird für jede Aufgabe ihrer Stufe und jede Tonarten-Auswahl vz (2 bis 7)
// gebaut, nur mit q.item. Die Erwartungen rechnet der Test mit music.js neu (Halbtöne über midi, Stufen über dia,
// Tonleitern über majorScale, Stufendreiklänge über degreeTriad, Symbole über gName und eine eigene Regel), nicht mit
// kadenzVon/akkordSymbol/tonleiter aus dem Rechenkern bzw. der Vorführung selbst. Markierungen werden gegen die Köpfe
// im SVG geprüft (Mitte des Kopfs aus dem Pfad), nicht gegen feste x. Wortliste, kombinierende Zeichen und deutsche
// Namen (C5) werden direkt an den Modulen geprüft (das Paket ist noch nicht in PACKS).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import * as D from "../../src/packs/kadenz-demo.js";
import * as H from "../../src/packs/kadenz-hilfen.js";
import { vorrat } from "../../src/packs/kadenz-kern.js";
import { B_FUER_H } from "../../src/packs/noten-demo.js";
import { PACKS } from "../../src/packs/index.js";
import { fresh } from "../../src/store.js";
import { N, MAJOR_KEYS, ROMAN, LETTERS, SEMI, dia, midi, gName, staffPos, majorScale, degreeTriad } from "../../src/music.js";
import { chordSvg, KADENZ_X, KADENZ_W, SYMBOL_INK } from "../../src/chord.js";
import { marksHtml, sayHtml, toneSteps } from "../../src/demo.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const VZS = [2, 3, 4, 5, 6, 7];
// Die Formel „I – IV – V – I“ ganz unteilbar: vor jedem Strich ein geschütztes Leerzeichen (U+00A0), danach der
// Wortverbinder U+2060 und ein geschütztes Leerzeichen; hier von Hand geschrieben, nicht aus KADENZ_FORMEL
// (Korrektur-AP nach Prüfung AP 7b, B2)
const FORMEL = "I\u00a0–\u2060\u00a0IV\u00a0–\u2060\u00a0V\u00a0–\u2060\u00a0I";
const stateVz = (vz) => ({ ...fresh(), klasse: { jahrgang: 7, zweig: null, dran: {}, ...(vz === 4 ? {} : { vz }) } });
const key = (n) => `${n.letter}${n.octave}${n.acc}`;
const keys = (ns) => (ns || []).map(key);
const names = (ns) => ns.map(gName);
const nm = (ns) => names(ns).join(" – ");
const semi = (a, b) => (((midi(b) - midi(a)) % 12) + 12) % 12;
const yOf = (n, clef) => 82 - staffPos(n, clef) * 6;
// Typ eines Dreiklangs in Grundstellung aus den Halbtönen, Symbol nach eigener Regel (deutscher Name, Moll mit „m“)
const typVon = (ns) => ({ "4,3": "dur", "3,4": "moll" })[`${semi(ns[0], ns[1])},${semi(ns[1], ns[2])}`];
const symbolVon = (root, typ) => gName(root) + (typ === "moll" ? "m" : "");
const TYP = { dur: "Dur", moll: "Moll" };
const label = (root, typ) => (typ === "dur" ? `${gName(root)}-Dur-Dreiklang` : `${gName(root).toLowerCase()}-Moll-Dreiklang`);
const alle = (no) => VZS.flatMap((vz) => vorrat(no, vz));
const tonartVon = (sig) => MAJOR_KEYS.find((k) => k.sig === sig);
// Töne um ganze Oktaven so verschieben, dass der erste in der Lage −2 bis 4 steht (wie die Aufgaben: höchstens eine
// Hilfslinie unten); unabhängig von placeLow gerechnet
const tief = (notes, clef) => {
  const p = staffPos(notes[0], clef), o = Math.floor((p + 2) / 7);
  return notes.map((n) => N(n.letter, n.octave - o, n.acc));
};
// Dreiklang der Stufe in der Lage des Tonleitertons sc[deg − 1] (Grundton = dieser Ton), wenn die Oberkante des
// höchsten Kopfs (Mitte − 6) nicht über der Unterkante der Symbol-Schrift liegt; sonst wie in der Aufgabe (tief).
// Unabhängig von stufenLage gerechnet (degreeTriad, staffPos)
const stufenAkkord = (it, sc) => {
  const ton = sc[it.deg - 1], tri = degreeTriad(it.k.tonic, it.deg), o = ton.octave - tri[0].octave;
  const oben = tri.map((n) => N(n.letter, n.octave + o, n.acc));
  return Math.min(...oben.map((n) => yOf(n, it.clef))) - 6 >= SYMBOL_INK.bottom ? oben : tief(tri, it.clef);
};
const reihenfolge = (v) => [0, ...Array.from({ length: v }, (_, i) => i + 1), ...Array.from({ length: v }, (_, i) => -(i + 1))];

// Mitten der Köpfe aus einem SVG: „M<rechts> <y>A10.28 …“ → [x, y]
const kopfMitten = (svg) => [...svg.matchAll(/class="notehead open" d="M([\d.]+) ([\d.]+)A10\.28/g)].map((m) => [Math.round((+m[1] - 10.28) * 100) / 100, +m[2]]);
const ringe = (body, step) => [...body.matchAll(new RegExp(`class="kd-demo-ring kd-demo-t${step}" cx="([\\d.]+)" cy="([\\d.]+)"`, "g"))].map((m) => [+m[1], +m[2]]);
// Stufen-Zahlen: [Text, x, y, Schritt (0, 1, 2), hervorgehoben]
const zahlen = (body) => [...body.matchAll(/<text class="kd-demo-nr( kd-demo-t(\d))?( kd-demo-an)?" x="([\d.]+)" y="([\d.]+)"[^>]*>([IV]+)<\/text>/g)]
  .map((m) => [m[6], +m[4], +m[5], m[2] ? +m[2] : 0, !!m[3]]);
const symbole = (svg) => [...svg.matchAll(/<text class="dk-satz-symbol"[^>]*>([^<]+)<\/text>/g)].map((m) => m[1]);
// Inhalt aller Gruppen einer Klasse (nicht verschachtelt)
const gruppen = (body, cls) => [...body.matchAll(new RegExp(`<g class="${cls}">([\\s\\S]*?)</g>(?=<|$)`, "g"))].map((m) => m[1]);
const gruen = (body) => { const i = body.indexOf('<g class="kd-demo-s2">'); return i < 0 ? "" : body.slice(i); };
// markierte Tasten (MIDI) und gezählte Tasten
const marken = (svg) => [...svg.matchAll(/class="[wb]key mark[^"]*" data-midi="(\d+)"/g)].map((m) => +m[1]).sort((a, b) => a - b);
const counts = (body) => (body.match(/class="kcount( on-black)?"/g) || []).length;
// Markierungen eines Schritts: Ringe, Klammern, Zahlen, Beschriftungen (kd-demo-tN), gefärbte Akkorde und Symbole
// (kd-demo-sN), gefärbte Köpfe einer Reihe (note stepN)
const mk = (body, step) => (body.match(new RegExp(`kd-demo-[ts]${step}\\b|class="note step${step}"`, "g")) || []).length;
const near = (a, b) => Math.abs(a - b) < 0.02;
const aufKopf = (body, [cx, cy]) => kopfMitten(body).some(([x, y]) => near(x, cx) && near(y, cy));

// Gemeinsame Prüfung: Marken, Bildzahl, Schritte 0 → 1 → 2 → Ergebnis, Satz in der Farbe des Schritts, Markierungen
// nur in der Farbe des eigenen oder eines früheren Schritts (und im Bild eines Schritts mindestens eine eigene),
// gleiche Notenzeile in allen Bildern, Ergebnis mit dem Akkord zusammen; jeder Ring sitzt auf einem Kopf
function gemeinsam(d, steps, n, w, msg) {
  assert.deepEqual(d.steps, steps, msg);
  assert.equal(d.frames.length, n, `${msg}: ${d.frames.length} Bilder`);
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
    if (f.result) assert.equal(mk(f.body, 1) + mk(f.body, 2), 0, `${msg}: Ergebnis ohne Färbung`);
    boxes.add((f.body.match(/<div class="demo-staff"><svg viewBox="([^"]+)"/) || [])[1]);
    if (f.together) assert.ok(f.tones && f.tones.length > 1, msg);
    // kein Element in der Bühne außer Notenzeile und Klaviatur
    assert.deepEqual([...f.body.matchAll(/<div class="([^"]+)"/g)].map((m) => m[1].split(" ")[0]).filter((c) => c !== "demo-staff" && c !== "demo-keys"), [], msg);
    // jeder Ring sitzt auf einem Kopf in derselben Zeile
    for (const s of [1, 2]) for (const r of ringe(f.body, s)) assert.ok(aufKopf(f.body, r), `${msg}: Ring ${r} ohne Kopf`);
    // keine festen Farben
    assert.ok(!/#[0-9a-f]{3,6}\b|rgb\(/i.test(f.body), msg);
  }
  assert.deepEqual([...boxes], [`0 0 ${w} ${D.DEMO_H}`], msg);
  const i2 = d.frames.findIndex((f) => f.step === 2);
  assert.ok(marksHtml(d, i2).includes('class="demo-mark s1 done"') && marksHtml(d, i2).includes('class="demo-mark s2 on"'), msg);
  assert.deepEqual(toneSteps(res), [{ at: 0, notes: res.tones, chord: true }], msg);
  return res;
}

test("Gerüst: endgültige Namen der Exporte", () => {
  for (const f of ["symbolDemo", "terzDemo", "stufeDemo", "kadenzDemo", "kadenzFolge", "symbolReihe", "stufenTafel", "kadenzTafel", "boardHtml", "mountBoard", "boards", "tonleiter", "leiterXs", "leiterX0", "nrY"]) {
    assert.equal(typeof D[f], "function", f);
  }
  assert.deepEqual(Object.keys(D.VORFUEHRUNGEN), ["1", "3", "5", "7"]);
  assert.ok(Object.isFrozen(D.VORFUEHRUNGEN));
  assert.equal(D.DEMO_H, 128);
  assert.equal(D.LEITER_W, KADENZ_W);
});

test("VORFUEHRUNGEN: Stufe 1, 3, 5, 7 bauen ihre Vorführung nur aus q.item", () => {
  const map = { 1: D.symbolDemo, 3: D.terzDemo, 5: D.stufeDemo, 7: D.kadenzDemo };
  for (const no of [1, 3, 5, 7]) for (const vz of [2, 7]) for (const it of vorrat(no, vz).slice(0, 6)) {
    assert.deepEqual(D.VORFUEHRUNGEN[no]({ item: it }), map[no](it), `${no} ${it.key}`);
    assert.deepEqual(D.VORFUEHRUNGEN[no]({ item: it, clef: "egal", state: stateVz(vz) }), map[no](it), `${no} ${it.key}`);
  }
});

test("1. So findest du das Akkordsymbol: beide Terzen (Klammern, Halbtöne), der Grundton, dann das Symbol", () => {
  let n = 0;
  for (const it of alle(1)) {
    const d = D.symbolDemo(it), msg = it.key, clef = it.clef;
    gemeinsam(d, ["1 · Dur oder Moll", "2 · Symbol"], 5, 320, msg);
    const [a, b, c] = it.notes, h1 = semi(a, b), h2 = semi(b, c), typ = typVon(it.notes);
    assert.ok(typ && dia(b) - dia(a) === 2 && dia(c) - dia(b) === 2, msg);
    // Grundton: der unterste Ton (nach dia), Symbol nach eigener Regel
    const root = it.notes.slice().sort((x, y) => dia(x) - dia(y))[0], sym = symbolVon(root, typ);
    assert.equal(it.sym, sym, msg);
    const w = (h) => (h === 4 ? "groß" : "klein");
    const [f0, f1, f2, f3, f4] = d.frames;
    assert.equal(f0.text, "Welches Akkordsymbol hat dieser Dreiklang?");
    assert.equal(f1.text, `Unten ${w(h1)} (${h1}), oben ${w(h2)} (${h2}): ${TYP[typ]}.`, msg);
    assert.equal(f2.text, `Der unterste Ton ist der Grundton: ${gName(root)}.`, msg);
    assert.equal(f3.text, `${typ === "dur" ? "Dur: nur der Tonname" : "Moll: Tonname und „m“"} → ${sym}.`, msg);
    assert.equal(f4.result.title, `${sym} (${label(root, typ)})`, msg);
    assert.deepEqual(f4.result.chips.map((x) => x.text), [TYP[typ], sym], msg);
    // Töne
    assert.deepEqual(keys(f0.tones), keys(it.notes));
    assert.equal(f0.together, true);
    assert.equal(f1.tones, undefined);
    assert.deepEqual(keys(f2.tones), keys([root]), msg);
    assert.deepEqual(keys(f3.tones), keys(it.notes));
    assert.deepEqual(keys(f4.tones), keys(it.notes));
    // Frage und Schritt 1 ohne Symbol (das wäre die Antwort); ab dem Symbol-Bild genau eins, in Grün
    assert.deepEqual(symbole(f0.body).concat(symbole(f1.body), symbole(f2.body)), [], msg);
    assert.deepEqual(symbole(f3.body), [sym], msg);
    assert.deepEqual(symbole(gruen(f3.body)), [sym], msg);
    assert.deepEqual(symbole(f4.body), [sym], msg);
    // Beschriftungen der Klammern in Schritt 1; zwei Klammern, je über die Köpfe ihrer Terz
    const lab = [...f1.body.matchAll(/<text class="kd-demo-label kd-demo-t1"[^>]*>([^<]+)<\/text>/g)].map((m) => m[1]);
    assert.deepEqual(lab, [`${w(h1)} (${h1})`, `${w(h2)} (${h2})`], msg);
    const kl = [...f1.body.matchAll(/class="kd-demo-klammer kd-demo-t1" d="M[\d.]+ ([\d.]+)H[\d.]+V([\d.]+)H/g)].map((m) => [+m[1], +m[2]]);
    assert.equal(kl.length, 2, msg);
    for (const [[lo, hi], [p, q]] of [[[a, b], kl[0]], [[b, c], kl[1]]]) {
      assert.equal(p, Math.max(yOf(lo, clef), yOf(hi, clef)) - 2, msg);
      assert.equal(q, Math.min(yOf(lo, clef), yOf(hi, clef)) + 2, msg);
    }
    // Ring des Grundtons auf dem untersten Kopf des Akkords (Köpfe aus chordSvg)
    const koepfe = kopfMitten(chordSvg(it.notes, clef, 170));
    assert.equal(koepfe.length, 3, msg);
    const unten = koepfe.slice().sort((x, y) => y[1] - x[1])[0];
    assert.deepEqual(ringe(f2.body, 2), [unten], msg);
    assert.equal(unten[1], yOf(root, clef), msg);
    assert.equal(ringe(f1.body, 1).length + ringe(f1.body, 2).length, 0, msg);
    n++;
  }
  assert.ok(n > 100);
});

test("3. So findest du die Terz: Symbol → Grundton, Terz mit Halbtönen auf der Klaviatur, dann der ganze Dreiklang", () => {
  let n = 0;
  for (const it of alle(3)) {
    const d = D.terzDemo(it), msg = it.key, clef = it.clef;
    gemeinsam(d, ["1 · Dur oder Moll", "2 · Terz"], 5, 320, msg);
    const [root, terz, quinte] = it.notes, typ = typVon(it.notes), h = semi(root, terz), sym = symbolVon(root, typ);
    assert.equal(h, typ === "dur" ? 4 : 3, msg);
    assert.equal(dia(terz) - dia(root), 2, msg);
    const [f0, f1, f2, f3, f4] = d.frames;
    assert.equal(f0.text, `Welcher Ton ist die Terz von ${sym}?`, msg);
    assert.equal(f1.text, `${sym}: Grundton ${gName(root)}, ${typ === "dur" ? "Dur" : "„m“: Moll"}.`, msg);
    assert.equal(f2.text, `${gName(root)} + ${h} Halbtöne → ${gName(terz)}`, msg);
    assert.equal(f3.text, `${sym} = ${nm(it.notes)}`, msg);
    assert.equal(f4.result.title, `${sym}: Terz ${gName(terz)}`, msg);
    assert.deepEqual(f4.result.chips.map((x) => x.text), [TYP[typ], `Terz ${gName(terz)}`], msg);
    assert.equal(f4.result.note, `${sym} = ${nm(it.notes)}`, msg);
    // Z6 in der Vorführung: Frage nur mit dem Symbol (kein Kopf, keine Marke), Schritt 1 nur der Grundton
    assert.deepEqual(kopfMitten(f0.body), [], msg);
    assert.deepEqual(symbole(f0.body), [sym], msg);
    assert.ok(f0.body.includes('<div class="demo-keys dim">') && marken(f0.body).length === 0 && counts(f0.body) === 0, msg);
    assert.deepEqual(kopfMitten(f1.body).map((k) => k[1]), [yOf(root, clef)], msg);
    assert.deepEqual(marken(f1.body), [midi(root)], msg);
    assert.deepEqual(keys(f1.tones), keys([root]), msg);
    assert.deepEqual(ringe(f1.body, 1), kopfMitten(f1.body), msg);
    // Schritt 2: Terz dazu, Halbtöne vom Grundton (Starttaste) gezählt, Ring auf dem Kopf der Terz
    assert.equal(counts(f2.body), h, msg);
    assert.ok(f2.body.includes(`data-start="${midi(root)}"`), msg);
    assert.deepEqual(marken(f2.body), [midi(root), midi(terz)], msg);
    assert.deepEqual(keys(f2.tones), keys([root, terz]), msg);
    const r2 = ringe(f2.body, 2);
    assert.equal(r2.length, 1, msg);
    assert.equal(r2[0][1], yOf(terz, clef), msg);
    assert.equal(kopfMitten(f2.body).length, 2, msg);
    // dann der ganze Dreiklang in Grün, zusammen
    assert.equal(kopfMitten(gruen(f3.body)).length, 3, msg);
    assert.deepEqual(marken(f3.body), it.notes.map(midi).sort((x, y) => x - y), msg);
    assert.deepEqual(keys(f3.tones), keys(it.notes));
    assert.equal(f3.together, true);
    assert.equal(dia(quinte) - dia(terz), 2, msg);
    // die Klaviatur zeigt in allen Bildern denselben Ausschnitt (fit über alle drei Töne)
    const vb = new Set(d.frames.map((f) => (f.body.match(/<div class="demo-keys[^"]*"><svg viewBox="([^"]+)"/) || [])[1]));
    assert.equal(vb.size, 1, msg);
    n++;
  }
  assert.ok(n > 100);
});

test("5. So findest du das Symbol einer Stufe: Tonleiter (I bis VII), die Stufe, dann ihr Dreiklang mit Symbol", () => {
  let n = 0, mitSieben = 0;
  for (const it of alle(5)) {
    const d = D.stufeDemo(it), msg = it.key, clef = it.clef, k = it.k, deg = it.deg, R = ROMAN[deg - 1];
    gemeinsam(d, ["1 · Grundton", "2 · Symbol"], 5, KADENZ_W, msg);
    const sc = tief(majorScale(k.tonic), clef), tri = degreeTriad(k.tonic, deg), typ = typVon(tri), sym = symbolVon(tri[0], typ);
    assert.deepEqual(keys(it.notes), keys(tief(tri, clef)), msg);
    const haupt = [1, 4, 5].includes(deg);
    assert.equal(typ, haupt ? "dur" : "moll", msg);
    assert.deepEqual(names(it.notes), names(tri), msg);
    assert.equal(it.sym, sym, msg);
    const [f0, f1, f2, f3, f4] = d.frames;
    assert.equal(f0.text, `${k.name}, ${R}.\u00a0Stufe: Welches Akkordsymbol?`, msg);
    assert.equal(f1.text, `Die Tonleiter von ${k.name}, vom Grundton ${gName(k.tonic)} an gezählt.`, msg);
    assert.equal(f2.text, `${R}.\u00a0Stufe: ${gName(sc[deg - 1])}.`, msg);
    assert.equal(f3.text, `${haupt ? "Hauptstufe → Dur" : "Nebenstufe → Moll"}: ${sym}.`, msg);
    assert.equal(f4.result.title, `${R}.\u00a0Stufe von ${k.name}: ${sym}`, msg);
    assert.deepEqual(f4.result.chips.map((x) => x.text), [`${R}.\u00a0Stufe: ${gName(sc[deg - 1])}`, sym], msg);
    assert.equal(f4.result.note, `${haupt ? "Hauptstufe: Dur-Dreiklang" : "Nebenstufe: Moll-Dreiklang"}, ${sym} = ${nm(tri)}.`, msg);
    // Vorzeichnung der Tonart in jedem Bild, Frage ohne Kopf und ohne Symbol
    for (const f of d.frames) assert.equal((f.body.match(/class="keysig"/g) || []).length, Math.abs(k.sig), msg);
    assert.deepEqual(kopfMitten(f0.body), [], msg);
    assert.deepEqual(symbole(f0.body), [], msg);
    // Tonleiter: sieben Köpfe aufsteigend (nach dia, ab dem Grundton), Töne = majorScale; keine Vorzeichen an den
    // Köpfen (die Vorzeichnung gilt)
    const heads = kopfMitten(f1.body);
    assert.equal(heads.length, 7, msg);
    assert.deepEqual(keys(f1.tones), keys(sc), msg);
    for (let i = 1; i < 7; i++) {
      assert.equal(dia(f1.tones[i]) - dia(f1.tones[i - 1]), 1, msg);
      assert.equal(heads[i - 1][1] - heads[i][1], 6, msg);
      const dx = heads[i][0] - heads[i - 1][0];
      assert.ok(dx >= 30 && dx <= 38, `${msg}: Abstand ${dx}`);
    }
    assert.equal(heads[0][1], yOf(f1.tones[0], clef), msg);
    assert.ok(heads[6][0] + 10.28 <= KADENZ_W - 18, `${msg}: letzter Kopf in der Zeile`);
    // erster Kopf rechts hinter dem letzten Vorzeichen der Vorzeichnung (x ab 64, Abstand 12, Zeichen gut 10 breit)
    const vzEnde = (f1.body.match(/<text class="keysig" x="([\d.]+)"/g) || []).map((m) => +m.match(/x="([\d.]+)"/)[1]);
    if (vzEnde.length) assert.ok(heads[0][0] - 10.28 > Math.max(...vzEnde) + 10, `${msg}: erster Kopf hinter der Vorzeichnung`);
    else assert.ok(heads[0][0] - 10.28 > 60, `${msg}: erster Kopf hinter dem Schlüssel`);
    assert.ok(!/<text class="acc"/.test(f1.body), msg);
    if (Math.abs(k.sig) === 7) mitSieben++;
    // Zahlen I bis VII unter den Köpfen, Höhe unter dem tiefsten Kopf bzw. der untersten Linie
    const y = Math.round(Math.max(82, ...heads.map((h) => h[1])) + 22);
    assert.deepEqual(zahlen(f1.body).map((z) => [z[0], z[1], z[2], z[3], z[4]]), ROMAN.map((r, i) => [r, heads[i][0], y, 1, false]), msg);
    // die Stufe: Kopf in Farbe von Schritt 1, Ring auf dem Kopf, Zahl hervorgehoben
    assert.deepEqual(kopfMitten(f2.body), heads, msg);
    assert.deepEqual(ringe(f2.body, 1), [heads[deg - 1]], msg);
    assert.equal((f2.body.match(/class="note step1"/g) || []).length, 1, msg);
    assert.deepEqual(zahlen(f2.body).filter((z) => z[4]).map((z) => z[0]), [R], msg);
    assert.deepEqual(keys(f2.tones), keys([sc[deg - 1]]), msg);
    // Schritt 2: der Dreiklang an der Stelle seiner Stufe (x aus dem Kopf der Tonleiter), Symbol, Zahl darunter
    // geändert (Welle Kadenz, AP 5): Der Dreiklang steht in der Lage des eingekreisten Tonleitertons, wenn sein
    // höchster Kopf dort unter dem Band der Symbole bleibt, sonst wie in der Aufgabe (tief); die Zahl unter dem Akkord
    // steht so tief wie die Zahlen unter der Tonleiter oder tiefer (Prüfung AP 4, C1: vorher bei vz 7 in 64 von 180
    // Aufgaben eine Oktave unter dem eingekreisten Ton)
    const akk = stufenAkkord(it, sc), kd = kopfMitten(gruen(f3.body));
    assert.equal(kd.length, 3, msg);
    for (const [x] of kd) assert.ok(near(x, heads[deg - 1][0]), msg);
    assert.deepEqual(kd.map((h) => h[1]).sort((a, b) => a - b), akk.map((t) => yOf(t, clef)).sort((a, b) => a - b), msg);
    assert.deepEqual(symbole(gruen(f3.body)), [sym], msg);
    const yd = Math.round(Math.max(82, ...heads.map((h) => h[1]), ...akk.map((t) => yOf(t, clef))) + 22);
    assert.deepEqual(zahlen(f3.body), [[R, heads[deg - 1][0], yd, 2, true]], msg);
    assert.deepEqual(keys(f3.tones), keys(akk));
    assert.deepEqual(keys(f4.tones), keys(akk));
    assert.deepEqual(zahlen(f4.body), [[R, heads[deg - 1][0], yd, 0, true]], msg);
    assert.deepEqual(symbole(f4.body), [sym], msg);
    n++;
  }
  assert.ok(n > 500 && mitSieben > 0);
});

// Prüfung AP 4, C1 (gebaut in AP 5): Der Dreiklang in Bild 4 steht auf dem Ton, den Bild 3 einkreist – außer, er stieße
// dort an das Band der Symbole; jede Aufgabe jeder Auswahl vz 2 bis 7, Lage aus den Köpfen im SVG
test("5. C1: Dreiklang auf dem eingekreisten Tonleiterton, wo er unter das Symbol passt; jeder Akkord unter dem Symbol", () => {
  const ANDERS = { 2: 10, 3: 12, 4: 14, 5: 21, 6: 22, 7: 26 };
  for (const vz of VZS) {
    let anders = 0;
    for (const it of vorrat(5, vz)) {
      const d = D.stufeDemo(it), msg = `vz ${vz} ${it.key}`, clef = it.clef;
      const ring = ringe(d.frames[2].body, 1), kd = kopfMitten(gruen(d.frames[3].body));
      assert.equal(ring.length, 1, msg);
      // Grundton = unterster Kopf (Grundstellung)
      const grund = Math.max(...kd.map((h) => h[1])), oben = Math.min(...kd.map((h) => h[1]));
      for (const [x] of kd) assert.ok(near(x, ring[0][0]), msg);
      // jeder Akkord unter dem Symbol: Oberkante des höchsten Kopfs nicht über der Unterkante der Schrift
      assert.ok(oben - 6 >= SYMBOL_INK.bottom, `${msg}: Kopf bei ${oben} im Band der Symbole`);
      if (grund === ring[0][1]) continue;
      anders++;
      // nur, wo der Akkord auf dem eingekreisten Ton an das Symbol stieße: dann genau eine Oktave (7 Lagen) tiefer
      assert.equal(grund - ring[0][1], 42, msg);
      assert.ok(oben - 42 - 6 < SYMBOL_INK.bottom, `${msg}: hätte auf den eingekreisten Ton gepasst`);
    }
    // Zahlen aus dem Lauf vom 16.12.2026 (vorher bei vz 7: 64 von 180)
    assert.equal(anders, ANDERS[vz], `vz ${vz}`);
  }
});

// Kadenz der Tonart k aus music.js: Stufen I, IV, V, I
const kadenzAus = (k, clef = "treble") => [1, 4, 5, 1].map((d) => { const t = tief(degreeTriad(k.tonic, d), clef); return { notes: t, sym: symbolVon(t[0], typVon(t)) }; });
const FUNKTION = ["Tonika", "Subdominante", "Dominante", "Tonika"];
const RK = ["I", "IV", "V", "I"];

test("7. So findest du den fehlenden Akkord: Tonleiter mit I, IV, V, die Lücke, dann die vier Akkorde nacheinander", () => {
  let n = 0;
  for (const it of alle(7)) {
    const d = D.kadenzDemo(it), msg = it.key, clef = it.clef, k = it.k, f = it.fehlt;
    gemeinsam(d, ["1 · Stufe", "2 · Symbol"], 8, KADENZ_W, msg);
    const kad = kadenzAus(k, clef), sc = tief(majorScale(k.tonic), clef), kette = kad.map((c) => c.sym).join(" – ");
    assert.ok(f === 1 || f === 2, msg);
    assert.deepEqual(it.chords.map(keys), kad.map((c) => keys(c.notes)), msg);
    for (const c of kad) assert.equal(typVon(c.notes), "dur", msg);
    const fr = d.frames;
    assert.equal(fr[0].text, `Kadenz in ${k.name}: Welcher Akkord fehlt?`, msg);
    // geändert (Welle Kadenz, Korrektur-AP): Formel unteilbar (Prüfung AP 7b, B2/C4); Wortlaut sonst gleich
    assert.equal(fr[1].text, `Die Kadenz ist ${FORMEL}. Hauptstufen von ${k.name}: I ${gName(sc[0])}, IV ${gName(sc[3])}, V ${gName(sc[4])}.`, msg);
    assert.equal(fr[2].text, `Hier fehlt die ${RK[f]}.\u00a0Stufe: ${gName(sc[f === 1 ? 3 : 4])}.`, msg);
    for (let j = 0; j < 4; j++) {
      assert.equal(fr[3 + j].text, `${RK[j]} (${FUNKTION[j]}): ${kad[j].sym}${j === f ? " – dieser Akkord fehlte." : "."}`, msg);
    }
    const res = fr[7].result;
    assert.equal(res.title, kette, msg);
    assert.deepEqual(res.chips.map((x) => x.text), [`${RK[f]}.\u00a0Stufe`, kad[f].sym], msg);
    // geändert (Welle Kadenz, Korrektur-AP): Formel unteilbar (Prüfung AP 7b, B2)
    assert.equal(res.note, `${FORMEL} in ${k.name}`, msg);
    assert.deepEqual(keys(fr[7].tones), keys(kad[f].notes), msg);
    // Frage: drei Akkorde an KADENZ_X, an der Stelle des fehlenden keine Köpfe, dort das Fragezeichen; kein Symbol
    const h0 = kopfMitten(fr[0].body);
    assert.equal(h0.length, 9, msg);
    assert.deepEqual([...new Set(h0.map((h) => h[0]))].sort((a, b) => a - b), KADENZ_X.filter((_, j) => j !== f), msg);
    assert.equal((fr[0].body.match(/class="kd-luecke"/g) || []).length, 1, msg);
    assert.deepEqual(symbole(fr[0].body), [], msg);
    for (const [x, y] of h0) {
      const j = KADENZ_X.indexOf(x);
      assert.ok(kad[j].notes.some((t) => yOf(t, clef) === y), `${msg}: Kopf ${x}/${y} gehört zum Akkord ${j}`);
    }
    // Schritt 1: Tonleiter, Ringe auf den Köpfen von I, IV, V
    const heads = kopfMitten(fr[1].body);
    assert.equal(heads.length, 7, msg);
    assert.deepEqual(ringe(fr[1].body, 1), [heads[0], heads[3], heads[4]], msg);
    assert.deepEqual(keys(fr[1].tones), keys([sc[0], sc[3], sc[4]]), msg);
    assert.deepEqual(zahlen(fr[1].body).filter((z) => z[4]).map((z) => z[0]), ["I", "IV", "V"], msg);
    // Zahlen unter den Säulen: x = KADENZ_X, y unter dem tiefsten Kopf aller vier Akkorde bzw. der untersten Linie
    const y = Math.round(Math.max(82, ...kad.flatMap((c) => c.notes).map((t) => yOf(t, clef))) + 22);
    assert.deepEqual(zahlen(fr[2].body), RK.map((r, j) => [r, KADENZ_X[j], y, 1, j === f]), msg);
    assert.deepEqual(kopfMitten(fr[2].body), h0, msg);
    // Schritt 2: Akkord j in Grün an KADENZ_X[j], die früheren ohne Farbe, Symbole 0 bis j; danach nichts
    for (let j = 0; j < 4; j++) {
      const b = fr[3 + j].body, g = kopfMitten(gruen(b));
      assert.equal(g.length, 3, msg);
      for (const [x, yy] of g) assert.ok(x === KADENZ_X[j] && kad[j].notes.some((t) => yOf(t, clef) === yy), `${msg} ${j}`);
      assert.equal(kopfMitten(b).length, 3 * (j + 1), `${msg} ${j}`);
      assert.deepEqual(symbole(gruen(b)), [kad[j].sym], `${msg} ${j}`);
      // davor die Akkorde 0 bis j − 1 mit Symbol, dann der grüne Akkord j mit seinem
      assert.deepEqual(symbole(b), kad.slice(0, j + 1).map((c) => c.sym), `${msg} ${j}`);
      assert.deepEqual(keys(fr[3 + j].tones), keys(it.chords[j]), msg);
      assert.equal(fr[3 + j].together, true, msg);
      assert.deepEqual(zahlen(b).map((z) => z.slice(0, 3)), RK.slice(0, j + 1).map((r, i) => [r, KADENZ_X[i], y]), `${msg} ${j}`);
    }
    // Ergebnis: alle vier Akkorde mit Symbol
    assert.equal(kopfMitten(fr[7].body).length, 12, msg);
    assert.deepEqual(symbole(fr[7].body), kad.map((c) => c.sym), msg);
    n++;
  }
  assert.ok(n > 50);
});

test("Tonleiter der Vorführungen: Grundton tief gesetzt (Lage −2 bis 4), Köpfe der Reihe gleichmäßig, mit 7 Vorzeichen enger", () => {
  for (const clef of ["treble", "bass"]) for (const k of MAJOR_KEYS) {
    const sc = D.tonleiter(k, clef), p = staffPos(sc[0], clef);
    assert.ok(p >= -2 && p <= 4, `${clef} ${k.name}: ${p}`);
    assert.deepEqual(names(sc), names(majorScale(k.tonic)));
    for (let i = 1; i < 7; i++) assert.equal(midi(sc[i]) - midi(sc[i - 1]), [2, 2, 1, 2, 2, 2][i - 1], k.name);
    const xs = D.leiterXs(k.sig);
    assert.equal(xs.length, 7);
    assert.ok(xs[6] <= D.LEITER_W - 30, k.name);
  }
  assert.ok(D.leiterXs(7)[1] - D.leiterXs(7)[0] < 38 && D.leiterXs(0)[1] - D.leiterXs(0)[0] === 38);
});

test("Lerntafeln: Reihenfolge und Titel je Schlüssel, Tafel 2 ohne Vorführung", () => {
  const b = D.boards();
  const titel = ["So liest du ein Akkordsymbol", "Haupt- und Nebenstufen als Akkordsymbol", "Die einfache Kadenz"], ids = ["symbol", "stufen", "kadenz"];
  assert.equal(b.length, 6);
  assert.deepEqual(b.map((c) => c.clef), ["treble", "treble", "treble", "bass", "bass", "bass"]);
  for (const clef of ["treble", "bass"]) {
    const cards = b.filter((c) => c.clef === clef);
    assert.deepEqual(cards.map((c) => c.title), titel, clef);
    cards.forEach((c, i) => {
      const h = c.render({ state: fresh() });
      assert.ok(h.startsWith(`<div class="demo-board kd-tafel" data-kd-board="${ids[i]}" data-clef="${clef}">`), c.title);
      assert.equal((h.match(/data-kd-board="/g) || []).length, 1);
      assert.equal(h.includes("data-demo-root"), i !== 1, c.title);
      assert.equal(typeof c.mount, i === 1 ? "undefined" : "function", c.title);
      assert.equal(h, c.render({ state: fresh() }), "gleiche Ausgabe bei jedem Aufruf");
      // keine festen Farben (style nur an den Taktstrichen aus chord.js: Strichstärke)
      assert.ok(!/#[0-9a-f]{3,6}\b|rgb\(/i.test(h), c.title);
      for (const st of h.matchAll(/style="([^"]*)"/g)) assert.ok(!/color|fill|stroke:/.test(st[1]), `${c.title}: ${st[1]}`);
    });
  }
});

test("Lerntafel 1 „So liest du ein Akkordsymbol“: Beispiele C und Am (Vorführung 3), B für H einmal nach der Vorführung, in beiden Schlüsseln", () => {
  for (const clef of ["treble", "bass"]) {
    const B = D.BEISPIELE[clef].symbol;
    assert.deepEqual(B.map((x) => x.label), ["Beispiel 1", "Beispiel 2"]);
    assert.deepEqual(B.map((x) => x.item.clef), [clef, clef]);
    assert.deepEqual(B.map((x) => names(x.item.notes)), [["C", "E", "G"], ["A", "C", "E"]]);
    assert.deepEqual(B.map((x) => symbolVon(x.item.notes[0], typVon(x.item.notes))), ["C", "Am"]);
    const h = D.boards().find((c) => c.clef === clef && c.title === "So liest du ein Akkordsymbol").render({ state: fresh() });
    assert.ok(h.includes(D.terzDemo(B[0].item).frames[0].body), clef);
    assert.equal((h.match(/data-ex="/g) || []).length, 2);
    assert.equal(h.split(B_FUER_H).length - 1, 1, `${clef}: B für H genau einmal`);
    assert.ok(h.includes(`<p class="small">${B_FUER_H}</p>`), clef);
    assert.ok(h.indexOf(B_FUER_H) > h.indexOf("data-demo-root") && h.indexOf(B_FUER_H) > h.lastIndexOf("demo-controls") , `${clef}: nach der Vorführung`);
    assert.ok(h.includes("Das Akkordsymbol nennt den Grundton und das Tongeschlecht"), clef);
  }
  // in keiner anderen Tafel des Pakets
  for (const c of D.boards().filter((x) => x.title !== "So liest du ein Akkordsymbol")) assert.ok(!c.render({ state: stateVz(7) }).includes(B_FUER_H), c.title);
});

test("Lerntafel 2: Reihe I bis VI von C-Dur mit Symbolen (C Dm Em F G Am), Hauptstufen hervorgehoben", () => {
  for (const clef of ["treble", "bass"]) {
    const h = D.symbolReihe(clef), t = clef === "treble" ? N("C", 4) : N("C", 2);
    const tri = [1, 2, 3, 4, 5, 6].map((d) => degreeTriad(t, d));
    assert.equal(kopfMitten(h).length, 18, clef);
    assert.deepEqual(symbole(h), tri.map((c) => symbolVon(c[0], typVon(c))), clef);
    assert.deepEqual(symbole(h), ["C", "Dm", "Em", "F", "G", "Am"]);
    const st = [...h.matchAll(/<text class="kd-demo-stufe( kd-demo-an)?" x="([\d.]+)" y="([\d.]+)"[^>]*>([IV]+)<\/text>/g)].map((m) => [m[4], !!m[1], +m[2], +m[3]]);
    assert.deepEqual(st.map((s) => [s[0], s[1]]), ROMAN.slice(0, 6).map((r, i) => [r, [0, 3, 4].includes(i)]), clef);
    // jede Zahl unter den Köpfen ihres Dreiklangs, unter dem tiefsten Kopf der Reihe
    const heads = kopfMitten(h), yMax = Math.max(82, ...heads.map((k) => k[1]));
    for (const [, , x, y] of st) {
      assert.equal(heads.filter(([hx]) => near(hx, x)).length, 3, `${clef}: drei Köpfe über ${x}`);
      assert.ok(y > yMax + 10, clef);
    }
    // aufsteigend ohne Sprung, höchstens zwei Hilfslinien
    const ps = tri.flat().map((n) => staffPos(n, clef));
    assert.ok(Math.min(...ps) >= -4 && Math.max(...ps) <= 12, clef);
    assert.ok(h.startsWith('<div class="kd-tafel-reihe">'));
  }
});

// Zeilen einer Tabelle: je <tr> die Texte von <th>/<td>
const zeilen = (h) => [...h.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((m) => [...m[1].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map((c) => c[1].replace(/<[^>]+>/g, "")));
const tabellen = (h) => [...h.matchAll(/<table[\s\S]*?<\/table>/g)].map((m) => m[0]);

test("Lerntafel 2: Tabellen „Hauptstufen I · IV · V“ und „Nebenstufen II · III · VI“ für vz 2 bis 7, Symbole nachgerechnet", () => {
  assert.equal(D.TAFEL2_GETRENNT, true, "vorläufig zwei Tabellen (ohne Browser-Messung, PLAN [OFFEN])");
  for (const v of VZS) {
    const h = D.stufenTafel(v), tabs = tabellen(h);
    assert.equal(tabs.length, 2, `vz ${v}`);
    assert.deepEqual([...h.matchAll(/<p class="kd-tafel-cap">([^<]+)<\/p>/g)].map((m) => m[1]), ["Hauptstufen I · IV · V", "Nebenstufen II · III · VI"]);
    for (const [tab, stufen] of [[tabs[0], [1, 4, 5]], [tabs[1], [2, 3, 6]]]) {
      const z = zeilen(tab);
      assert.deepEqual(z[0], ["Tonart", ...stufen.map((d) => ROMAN[d - 1])], `vz ${v}`);
      assert.equal(z.length - 1, 2 * v + 1, `vz ${v}`);
      assert.deepEqual(z.slice(1).map((r) => r[0]), reihenfolge(v).map((s) => tonartVon(s).name), `vz ${v}`);
      for (const r of z.slice(1)) {
        const k = MAJOR_KEYS.find((x) => x.name === r[0]);
        assert.deepEqual(r.slice(1), stufen.map((d) => { const t = degreeTriad(k.tonic, d); return symbolVon(t[0], typVon(t)); }), r[0]);
        // Haupt: ohne „m“, Neben: mit „m“
        for (const s of r.slice(1)) assert.equal(s.endsWith("m"), stufen[0] === 2, `${r[0]} ${s}`);
      }
      assert.ok(tab.includes(`data-vz="${v}"`));
    }
  }
  // Beispiele mit deutschen Namen
  const h7 = D.stufenTafel(7);
  for (const s of ["Ces", "Fes", "Ges", "Desm", "Esm", "Asm", "Cis", "Fis", "Gis", "Dism", "Eism", "Aism", "H", "B", "Es", "Gm", "Hm", "Bm"]) assert.ok(h7.includes(`>${s}<`), s);
});

test("Lerntafel 2 folgt der Tonarten-Auswahl im Spielstand (vzOf), ohne Spielstand vz 4", () => {
  const card = (clef) => D.boards().find((c) => c.clef === clef && c.title === "Haupt- und Nebenstufen als Akkordsymbol");
  for (const clef of ["treble", "bass"]) {
    for (const vz of [undefined, ...VZS]) {
      const h = card(clef).render(vz === undefined ? undefined : { state: stateVz(vz) }), v = vz || 4;
      assert.ok(h.includes(`Dur-Tonarten bis ${v} Vorzeichen:`), `vz ${v}`);
      assert.ok(h.includes(D.stufenTafel(v)), `vz ${v}`);
      assert.ok(h.includes(D.symbolReihe(clef)), clef);
      assert.ok(h.indexOf(D.symbolReihe(clef)) < h.indexOf("<table"), "Reihe vor den Tabellen");
    }
  }
});

test("Lerntafel 3 „Die einfache Kadenz“: Tabelle Tonart · Kadenz für vz 2 bis 7, Beispiele C-Dur und Es-Dur", () => {
  for (const v of VZS) {
    const z = zeilen(D.kadenzTafel(v));
    assert.deepEqual(z[0], ["Tonart", "Kadenz"]);
    assert.deepEqual(z.slice(1).map((r) => r[0]), reihenfolge(v).map((s) => tonartVon(s).name), `vz ${v}`);
    for (const r of z.slice(1)) assert.equal(r[1], kadenzAus(MAJOR_KEYS.find((x) => x.name === r[0])).map((c) => c.sym).join(" – "), r[0]);
  }
  const z7 = Object.fromEntries(zeilen(D.kadenzTafel(7)).slice(1));
  assert.equal(z7["D-Dur"], "D – G – A – D");
  assert.equal(z7["B-Dur"], "B – Es – F – B");
  assert.equal(z7["H-Dur"], "H – E – Fis – H");
  assert.equal(z7["Ces-Dur"], "Ces – Fes – Ges – Ces");
  assert.equal(z7["Cis-Dur"], "Cis – Fis – Gis – Cis");
  for (const clef of ["treble", "bass"]) {
    const B = D.BEISPIELE[clef].kadenz;
    assert.deepEqual(B.map((b) => [b.k.name, b.label]), [["C-Dur", "C-Dur"], ["Es-Dur", "Es-Dur"]]);
    const card = D.boards().find((c) => c.clef === clef && c.title === "Die einfache Kadenz");
    for (const vz of [undefined, 2, 7]) {
      const h = card.render(vz === undefined ? undefined : { state: stateVz(vz) }), v = vz || 4;
      assert.ok(h.includes(D.kadenzTafel(v)) && h.includes(`Dur-Tonarten bis ${v} Vorzeichen:`), `${clef} vz ${v}`);
      assert.ok(h.indexOf(D.kadenzTafel(v)) > h.indexOf("data-demo-root"), "Tabelle nach der Vorführung");
      assert.ok(h.includes(D.kadenzFolge(B[0].k, clef).frames[0].body), clef);
    }
  }
});

test("Vorführung der Lerntafel 3: die einfache Kadenz ohne Lücke (7 Bilder), Akkorde nacheinander, Ergebnis mit der Kette", () => {
  for (const clef of ["treble", "bass"]) for (const k of MAJOR_KEYS) {
    const d = D.kadenzFolge(k, clef), msg = `${clef} ${k.name}`, kad = kadenzAus(k, clef), kette = kad.map((c) => c.sym).join(" – ");
    gemeinsam(d, ["1 · Stufe", "2 · Symbol"], 7, KADENZ_W, msg);
    // geändert (Welle Kadenz, Korrektur-AP): Formel unteilbar (Prüfung AP 7b, B2/C4); Wortlaut sonst gleich
    assert.equal(d.frames[0].text, `Die einfache Kadenz in ${k.name}: ${FORMEL}.`);
    assert.deepEqual(kopfMitten(d.frames[0].body), [], msg);
    assert.equal((d.frames[0].body.match(/class="kd-luecke"/g) || []).length, 0, "leere Takte ohne Fragezeichen");
    for (let j = 0; j < 4; j++) {
      const f = d.frames[2 + j];
      assert.equal(f.text, `${RK[j]} (${FUNKTION[j]}): ${kad[j].sym}.`, msg);
      for (const [x] of kopfMitten(gruen(f.body))) assert.equal(x, KADENZ_X[j], msg);
      assert.deepEqual(keys(f.tones), keys(kad[j].notes), msg);
    }
    const res = d.frames.at(-1).result;
    assert.equal(res.title, kette, msg);
    // geändert (Welle Kadenz, Korrektur-AP): Formel unteilbar (Prüfung AP 7b, B2)
    assert.deepEqual(res.chips.map((x) => x.text), [FORMEL, kette], msg);
    assert.equal(res.note, `Die einfache Kadenz in ${k.name}.`, msg);
    assert.deepEqual(keys(d.frames.at(-1).tones), keys(kad[0].notes), msg);
  }
});

test("mountBoard: Vorführung der Tafel und Wahl des Beispiels (Ersatz-DOM), für Tafel 1 und 3", () => {
  const el = (attrs = {}) => ({
    attrs, dataset: {}, innerHTML: "", textContent: "", disabled: false, isConnected: true, children: [],
    classList: { set: new Set(), add(c) { this.set.add(c); }, toggle(c, on) { if (on) this.set.add(c); else this.set.delete(c); }, contains(c) { return this.set.has(c); } },
    setAttribute(k, v) { this.attrs[k] = v; },
  });
  for (const [id, make] of [["symbol", (b) => D.terzDemo(b.item)], ["kadenz", (b, clef) => D.kadenzFolge(b.k, clef)]]) for (const clef of ["treble", "bass"]) {
    const btnAct = { prev: el(), play: el(), next: el() }, parts = { ".demo-steps": el(), ".demo-say": el(), ".demo-stage": el(), ".demo-count": el() };
    const root = el();
    root.querySelector = (s) => { const m = s.match(/data-act="(\w+)"/); return m ? btnAct[m[1]] : parts[s]; };
    root.contains = () => true;
    const ex0 = el(), ex1 = el();
    ex0.dataset.ex = "0"; ex1.dataset.ex = "1"; ex0.classList.add("on");
    const pick = el(), board = el();
    board.querySelector = (s) => (s === "[data-demo-root]" ? root : s === ".demo-pick" ? pick : s === "[data-ex].on" ? [ex0, ex1].find((x) => x.classList.contains("on")) : null);
    board.querySelectorAll = () => [ex0, ex1];
    const container = { querySelector: (s) => (s === `[data-kd-board="${id}"][data-clef="${clef}"]` ? board : null) };
    D.mountBoard(id, clef)(container);
    const B = D.BEISPIELE[clef][id], first = make(B[0], clef), second = make(B[1], clef);
    assert.ok(root.innerHTML.includes(first.frames[0].body), `${id} ${clef}`);
    pick.onclick({ target: { closest: () => ex1 } });
    assert.ok(root.innerHTML.includes(second.frames[0].body), `${id} ${clef}`);
    assert.ok(ex1.classList.contains("on") && !ex0.classList.contains("on") && ex1.attrs["aria-pressed"] === "true");
    // ein zweiter Aufruf setzt die Vorführung neu auf (die alte wird gestoppt)
    const alt = board._kdDemo;
    let gestoppt = false;
    alt.stop = () => { gestoppt = true; };
    D.mountBoard(id, clef)(container);
    assert.ok(gestoppt && board._kdDemo !== alt, `${id} ${clef}`);
    board._kdDemo.stop();
  }
  assert.doesNotThrow(() => D.mountBoard("stufen", "bass")({ querySelector: () => null }));
});

/* ---------- CSS, Wortliste, kombinierende Zeichen, deutsche Namen ---------- */

const CSS = readFileSync(join(ROOT, "css/style.css"), "utf8");
const QUELLEN = ["src/packs/kadenz-demo.js", "src/packs/kadenz-hilfen.js", "src/chord.js"].map((p) => readFileSync(join(ROOT, p), "utf8"));

test("CSS: Abschnitt „Kadenz“ vor „Hören: Baukasten“, nur kd-Klassen, nur Tokens; jede kd-Klasse der Module hat eine Regel", () => {
  const a = CSS.indexOf("/* ===== Kadenz ("), b = CSS.indexOf("/* ===== Hören: Baukasten");
  assert.ok(a > 0 && b > a, "Abschnitt vor „Hören: Baukasten“");
  const ab = CSS.slice(a, CSS.indexOf("/* =====", a + 10));
  assert.equal(CSS.split("/* ===== Kadenz (").length, 2, "genau ein Abschnitt");
  const regeln = ab.replace(/\/\*[\s\S]*?\*\//g, "");
  // Selektoren: nur Klassen mit kd- (dazu Elemente th, td, tr, svg)
  const selektoren = [...regeln.matchAll(/([^{}]+)\{[^{}]*\}/g)].map((m) => m[1].trim()).filter((s) => !s.startsWith("@media"));
  for (const s of selektoren) for (const c of s.matchAll(/\.([\w-]+)/g)) assert.ok(c[1].startsWith("kd-"), `Klasse ${c[1]} in „${s}“`);
  assert.ok(!/#[0-9a-f]{3,6}\b|rgb\(|hsl\(/i.test(regeln), "Farben nur über Tokens");
  for (const v of regeln.matchAll(/var\(--([\w-]+)\)/g)) assert.ok(new RegExp(`--${v[1]}\\s*:`).test(CSS), `Token --${v[1]} definiert`);
  // jede Klasse kd-… aus den Modulen (ohne die zusammengesetzten kd-demo-t/-s) hat eine Regel im Abschnitt
  // (ohne Vorsätze wie „kd-hilfe-“ in Kommentaren: auf den Namen folgt kein Bindestrich)
  const benutzt = new Set(QUELLEN.flatMap((q) => [...q.matchAll(/\bkd-[a-z][\w-]*[a-z0-9](?![\w-])/g)].map((m) => m[0])));
  for (const c of ["kd-demo-t1", "kd-demo-t2", "kd-demo-s1", "kd-demo-s2"]) benutzt.add(c);
  for (const c of benutzt) {
    if (/^kd-demo-[ts]$|^kd-board$/.test(c)) continue;
    assert.ok(new RegExp(`\\.${c}(?![\\w-])`).test(regeln), `Regel für .${c}`);
  }
  assert.ok(benutzt.has("kd-luecke") && benutzt.has("kd-demo-ring") && benutzt.has("kd-tafel-tab"));
});

const FORBIDDEN = /nachhilfe|therapie|champion|mühelos|revolutionier|begabung|fehler|falsch|(?<!noten)held/i;
const MARK = /\p{M}/u;
// alle Texte der neuen Module: Bilder aller Vorführungen (Satz, Ergebnis, Bühne), Tafeln, Tabellen, Hilfen
function alleTexte() {
  const out = [];
  const demo = (d) => { for (const f of d.frames) { out.push(f.text || "", f.body); if (f.result) out.push(f.result.title, f.result.note || "", ...f.result.chips.map((c) => c.text)); } out.push(...d.steps); };
  for (const it of alle(1)) demo(D.symbolDemo(it));
  for (const it of alle(3)) demo(D.terzDemo(it));
  for (const it of alle(5)) demo(D.stufeDemo(it));
  for (const it of alle(7)) demo(D.kadenzDemo(it));
  for (const clef of ["treble", "bass"]) for (const k of MAJOR_KEYS) demo(D.kadenzFolge(k, clef));
  for (const c of D.boards()) for (const vz of [undefined, ...VZS]) out.push(c.title, c.render(vz === undefined ? undefined : { state: stateVz(vz) }));
  for (const no of [1, 3, 5, 7]) out.push(H.HILFEN[no].helpsTitle, H.HILFEN[no].helpText, H.HILFEN[no].helpTable());
  return out;
}

test("Wortliste und kombinierende Zeichen: direkt an allen Bildern, Tafeln und Hilfen der neuen Module", () => {
  const texte = alleTexte();
  assert.ok(texte.length > 5000);
  for (const s of texte) {
    assert.ok(!FORBIDDEN.test(s), s.slice(0, 200));
    const m = s.match(MARK);
    assert.equal(m, null, m ? `U+${m[0].codePointAt(0).toString(16)} in ${s.slice(0, 120)}` : "");
  }
});

// Symbol → Tonklasse (deutsche Namen, Moll-„m“ abgetrennt); null, wenn es kein deutsches Symbol ist
function symbolKlasse(s) {
  const m = s.match(/^([A-H])(is|es|s)?(m?)$/);
  if (!m) return null;
  const [, l, a] = m;
  if (l === "B") return a ? null : 10;
  if (l === "H" && a && a !== "is") return null;
  if (a === "s" && l !== "A" && l !== "E") return null;
  if (a === "es" && (l === "A" || l === "E")) return null;
  const acc = a === "is" ? 1 : a ? -1 : 0;
  return (((SEMI[l] + acc) % 12) + 12) % 12;
}

test("C5: „Notenheld benutzt die deutschen Namen.“ – in den neuen Modulen kein Bb, „B flat“ nur in B_FUER_H, jedes Symbol deutsch und zur Tonklasse passend", () => {
  // Gegenprobe der Prüfung
  assert.equal(symbolKlasse("Bb"), null);
  assert.equal(symbolKlasse("Hes"), null);
  assert.equal(symbolKlasse("Ees"), null);
  assert.deepEqual(["H", "B", "Fis", "Es", "As", "Desm", "Cism"].map(symbolKlasse), [11, 10, 6, 3, 8, 1, 1]);
  const ohneBfuerH = alleTexte().map((s) => s.split(B_FUER_H).join(" "));
  for (const s of ohneBfuerH) {
    const t = s.replace(/<[^>]+>/g, " ");
    // „Ab“ ist im Deutschen ein Wort („Ab G …“): englische Namen hier ohne Ab; ein Symbol „Ab“ fiele unten auf
    assert.ok(!/\b[B-H]b\b|\bflat\b|\bsharp\b|\bmaj\b/.test(t), t.slice(0, 160));
  }
  assert.ok(alleTexte().some((s) => s.includes(B_FUER_H)), "der Satz steht in Tafel 1");
  // jedes Symbol über einer Säule und in jeder Tabelle: deutscher Name, Tonklasse = Grundton der Säule bzw. der Stufe
  let n = 0;
  for (const it of alle(5)) {
    const s = symbole(D.stufeDemo(it).frames[3].body)[0];
    assert.equal(symbolKlasse(s), ((midi(it.notes[0]) % 12) + 12) % 12, `${it.key}: ${s}`);
    n++;
  }
  for (const v of VZS) for (const tab of [D.stufenTafel(v), D.kadenzTafel(v)]) for (const m of tab.matchAll(/<td class="kd-tafel-sym">([^<]+)<\/td>/g)) {
    for (const s of m[1].split(" – ")) { assert.notEqual(symbolKlasse(s), null, s); n++; }
  }
  for (const clef of ["treble", "bass"]) for (const s of symbole(D.symbolReihe(clef))) assert.notEqual(symbolKlasse(s), null, s);
  assert.ok(n > 500);
});

test("C5 über alle Pakete (Quelltext und Lerntafeln): kein englischer Name wie „Bb“, „B flat“ nur im Satz B_FUER_H", () => {
  // Quelltext aller Module in src/ ohne Kommentare: kein „Bb“/„Eb“ …, „B flat“ nur in noten-demo.js (B_FUER_H)
  const files = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? files(p) : p.endsWith(".js") ? [p] : []; });
  const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
  const treffer = files(join(ROOT, "src")).flatMap((p) => strip(readFileSync(p, "utf8")).split("\n")
    .filter((l) => /\b[B-H]b\b|B flat/.test(l)).map((l) => `${p.slice(ROOT.length + 1)}: ${l.trim().slice(0, 80)}`));
  assert.deepEqual(treffer.map((t) => t.split(":")[0]), ["src/packs/noten-demo.js"]);
  // Lerntafeln aller registrierten Pakete: „B flat“ nur innerhalb von B_FUER_H
  let tafeln = 0;
  for (const p of PACKS) for (const c of p.learn || []) {
    let h = "";
    try { h = c.render({ state: fresh() }); } catch (e) { continue; }
    tafeln++;
    const t = h.split(B_FUER_H).join(" ").replace(/<[^>]+>/g, " ");
    assert.ok(!/\b[B-H]b\b|\bflat\b/.test(t), `${p.id}: ${c.title}`);
  }
  assert.ok(tafeln > 20);
});

// Gesamtprüfung Welle Kadenz, C2: die drei Einleitungen der Lerntafeln wörtlich (Entwurf, PLAN Abschnitt 10); Formel
// und Namen der Kadenz hier von Hand geschrieben (geschützte Leerzeichen, Wortverbinder U+2060), nicht aus KADENZ_FORMEL
test("TAFEL_TEXTE: die drei intro-Texte wörtlich (symbol, stufen, kadenz)", () => {
  assert.deepEqual(Object.keys(D.TAFEL_TEXTE), ["symbol", "stufen", "kadenz"]);
  assert.deepEqual(Object.fromEntries(Object.entries(D.TAFEL_TEXTE).map(([k, t]) => [k, t.intro])), {
    symbol: "Das Akkordsymbol nennt den Grundton und das Tongeschlecht: Der Tonname (C, Fis, Es …) ist der Grundton, ein „m“ heißt Moll. C ist der C-Dur-Dreiklang, Cm der c-Moll-Dreiklang.",
    stufen: "Auf jeder Stufe der Dur-Tonleiter steht ein Dreiklang. Die Hauptstufen I, IV und V sind Dur: nur der Tonname. Die Nebenstufen II, III und VI sind Moll: Tonname und „m“.",
    kadenz: `Die einfache Kadenz verbindet die drei Hauptstufen: ${FORMEL} (Tonika\u00a0– Subdominante\u00a0– Dominante\u00a0– Tonika). Alle drei sind Dur-Dreiklänge.`,
  });
});
