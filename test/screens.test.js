// Bausteine der Browser-Skripte (docs/screens/spiel.mjs) ohne Browser, und die Regel aus CLAUDE.md für die Skripte:
// Stufen des Pakets „Dreiklänge“ kommen aus den Listen im Code (PACKS, RENAMED_AKKORDE), nie als hingeschriebene ID
// (Welle 13, Schritt 7); seit Welle 16 ebenso „Tonleitern“ und „Ganz- und Halbtonschritte“ (RENAMED_SCHRITTE).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { want, renamed, LEVELS, PACK_OF, packById, VZ_PROBE } from "../docs/screens/spiel.mjs";
import { PACKS } from "../src/packs/index.js";
import { RENAMED_AKKORDE, RENAMED_NOTEN, RENAMED_SCHRITTE } from "../src/store.js";
import { VZ_WERTE, VZ_STANDARD } from "../src/klasse.js";
import { inBox, needsOf } from "../src/repeat.js";
import { usesNames, hasHelps } from "../src/engine.js";

const SCRIPTS = ["ueberlauf.mjs", "pruefung.mjs", "uhr40.mjs", "screenshots.mjs", "spiel.mjs", "mebis.mjs", "vorschlag.mjs"];
const src = (f) => readFileSync(new URL(`../docs/screens/${f}`, import.meta.url), "utf8");
// Quelltext ohne Kommentare (Zeilen ab „//“ außerhalb von Zeichenketten grob: nur ganze Kommentarzeilen und Reste nach
// „ // “), damit Beispiele in Kommentaren erlaubt bleiben
const code = (t) => t.split("\n").filter((l) => !/^\s*\/\//.test(l)).map((l) => l.replace(/\s\/\/\s.*$/, "")).join("\n");

test("LEVELS und PACK_OF: jede Stufe aus PACKS genau einmal, mit ihrem Paket", () => {
  const ids = PACKS.flatMap((p) => p.levels.map((l) => l.id));
  assert.deepEqual(Object.keys(LEVELS), ids);
  for (const p of PACKS) for (const l of p.levels) { assert.equal(LEVELS[l.id], l); assert.equal(PACK_OF[l.id], p); }
  assert.equal(packById("dreiklang").levels.length, 16);
  assert.throws(() => packById("akkorde"), /Paket akkorde gibt es nicht/);
});

test("want: gibt die ID zurück, wenn die Eigenschaften stimmen, sonst Abbruch mit dem, was die Stufe wirklich ist", () => {
  const box = PACKS[0].levels.find(inBox), helps = PACKS[0].levels.find((l) => !inBox(l));
  assert.equal(want("probe", box.id, { box: true, helps: false }), box.id);
  assert.equal(want("probe", helps.id, { box: false, helps: true }), helps.id);
  assert.throws(() => want("probe", helps.id, { box: true }), (e) => /probe: Stufe .* passt nicht – box ist false statt true/.test(e.message) && e.message.includes(`Stufe ${helps.no}`));
  assert.throws(() => want("probe", "gibtsnicht-1"), /gibt es nicht/);
  assert.throws(() => want("probe", undefined, { box: true }), /gibt es nicht/);
  // Namensraster, zwei Knöpfe, Voraussetzungen, Eingabe
  assert.equal(want("probe", RENAMED_NOTEN["noten-7"], { box: true, names: true }), RENAMED_NOTEN["noten-7"]);
  assert.throws(() => want("probe", RENAMED_NOTEN["noten-7"], { names: false }), /names ist true statt false/);
  assert.throws(() => want("probe", "dreiklang-4", { guess: true }), /guess ist false statt true/);
  assert.throws(() => want("probe", "dreiklang-2", { input: "letters" }), /input ist "choices" statt "letters"/);
});

// Prüfung Schritt 7 (Gegenproben am Quelltext: „names immer true“, „needs immer true“, „input immer choices“, „twoSteps
// immer false/true“ blieben grün): jede Eigenschaft über jede Stufe aus PACKS, mit dem Wert aus der Quelle (engine.js,
// repeat.js, Stufe) – stimmt alles, kommt die ID zurück; ist genau eine Angabe falsch, nennt der Abbruch genau sie.
test("want: jede Eigenschaft an jeder Stufe – der richtige Wert geht durch, jeder falsche bricht ab und nennt die Eigenschaft", () => {
  const seen = {};
  for (const p of PACKS) for (const l of p.levels) {
    const ist = { box: inBox(l), helps: hasHelps(l), names: usesNames(l), guess: !!l.guess, needs: needsOf(PACKS, l.id).length > 0,
      input: l.input === "choices" ? "choices" : "letters", twoSteps: !!l.twoSteps };
    assert.equal(want("probe", l.id, ist), l.id);
    for (const [k, v] of Object.entries(ist)) {
      (seen[k] ||= new Set()).add(v);
      assert.equal(want("probe", l.id, { [k]: v }), l.id, `${l.id} ${k}`);
      const falsch = k === "input" ? (v === "choices" ? "letters" : "choices") : !v;
      assert.throws(() => want("probe", l.id, { [k]: falsch }), (e) => {
        assert.ok(e.message.includes(`${k} ist ${JSON.stringify(v)} statt ${JSON.stringify(falsch)}`), `${l.id}: ${e.message}`);
        // nur diese eine Eigenschaft wird beanstandet; dazu steht da, was die Stufe wirklich ist
        assert.equal(e.message.split(" – ")[1].split(" (")[0], `${k} ist ${JSON.stringify(v)} statt ${JSON.stringify(falsch)}`);
        assert.ok(e.message.includes(JSON.stringify(ist)), `${l.id}: ohne die Eigenschaften der Stufe – ${e.message}`);
        assert.ok(e.message.includes(`${p.title}, Stufe ${l.no} `), e.message);
        return true;
      });
    }
  }
  // jede Eigenschaft kommt in PACKS in beiden Werten vor (sonst prüfte die Schleife nur eine Richtung)
  for (const [k, vs] of Object.entries(seen)) assert.equal(vs.size, 2, `${k}: nur ${[...vs].join()}`);
  // der Grund (why) steht in der Meldung
  assert.throws(() => want("probe", PACKS[0].levels[0].id, { box: !inBox(PACKS[0].levels[0]) }, "für die Karte"), /\(für die Karte\) passt nicht/);
});

test("renamed: Stufen früherer Bedeutung über die Tabelle; unbekannte alte ID oder falsche Eigenschaft bricht ab", () => {
  // die Stellen der Skripte (PLAN Welle 13, Schritt 7): akkorde-1 → Startkarte mit Empfehlung, akkorde-6 → im Kasten
  assert.equal(renamed("probe", RENAMED_AKKORDE, "akkorde-1", { box: true, guess: true, needs: true }), RENAMED_AKKORDE["akkorde-1"]);
  assert.equal(renamed("probe", RENAMED_AKKORDE, "akkorde-6", { box: true, input: "choices" }), RENAMED_AKKORDE["akkorde-6"]);
  assert.throws(() => renamed("probe", RENAMED_AKKORDE, "akkorde-5"), /akkorde-5 steht nicht in der Umbenennungstabelle/);
  assert.throws(() => renamed("probe", { "alt-1": "dreiklang-1" }, "alt-1", { box: true }), /früher alt-1.*box ist false statt true/);
});

test("VZ_PROBE: kleinster Wert, Voreinstellung, größter (vz 2, 4, 7) aus VZ_WERTE", () => {
  assert.deepEqual(VZ_PROBE, [VZ_WERTE[0], VZ_STANDARD, VZ_WERTE.at(-1)]);
  assert.deepEqual(VZ_PROBE, [2, 4, 7]);
});

test("Skripte: keine hingeschriebene ID von „Dreiklänge“; alte IDs von „akkorde“ nur über renamed(…, RENAMED_AKKORDE, …)", () => {
  for (const f of SCRIPTS) {
    const c = code(src(f));
    assert.doesNotMatch(c, /["'`]dreiklang-\d+/, `${f}: ID von „Dreiklänge“ von Hand`);
    for (const m of c.matchAll(/["'`]akkorde-\d+["'`]/g)) {
      const before = c.slice(Math.max(0, m.index - 80), m.index);
      assert.match(before, /renamed\([^)]*RENAMED_AKKORDE,\s*$/, `${f}: ${m[0]} nicht über renamed(…, RENAMED_AKKORDE, …)`);
    }
    // auch nicht zusammengesetzt ("dreiklang-" + n, `dreiklang-${n}`) …
    assert.doesNotMatch(c, /["'`]dreiklang-/, `${f}: ID von „Dreiklänge“ zusammengesetzt`);
    // … und keine Stufe über ihren Platz in der Liste oder ihre Nummer von Hand (levels[14], l.no === 15): eine Stufe
    // kommt über ihre Eigenschaft (hasHelps, inBox, STUFEN_MIT_VZ, dranFor) oder über RENAMED_* (Prüfung Schritt 7)
    assert.doesNotMatch(c, /\.levels\[\d/, `${f}: Stufe über ihren Platz in der Liste`);
    assert.doesNotMatch(c, /\.no\s*[!=]==?\s*\d/, `${f}: Stufe über ihre Nummer von Hand`);
    // alte Paket-ID im Formular der Lehrkräfte gibt es nicht mehr
    assert.doesNotMatch(c, /data-pack="akkorde"/, f);
  }
  // ueberlauf.mjs: Startkarten von „Dreiklänge“ aus dem Paket (PLAN Schritt 7) – gemessen werden alle Stufen mit Hilfen
  // und die Stufe früher akkorde-1, im ersten Bildschirm müssen alle Startkarten des Pakets stehen
  const u = code(src("ueberlauf.mjs"));
  assert.match(u, /const DK = packById\(NEUE_PAKET_ID\);/);
  // geändert (Welle Kadenz, AP 7a): hinter den Stufen von „Dreiklänge“ alle Stufen von „Kadenz und Akkordsymbole“ (PLAN
  // Welle Kadenz, Abschnitt 3: Startkarten 1–8 mit dem ersten Knopf im ersten Bildschirm); vorher endeten beide Listen
  // mit DK – verschärft, die Stellen für „Dreiklänge“ bleiben verlangt
  // geändert (Welle Hören 2, AP 6a): hinter den Stufen der Kadenz alle Stufen von „Hören 2“ (PLAN Welle „Hören 2“, AP 6b
  // und Akzeptanzkriterium 4: jede der acht Startkarten im ersten Bildschirm); vorher endeten beide Listen mit KD –
  // verschärft, die Stellen für „Dreiklänge“ und „Kadenz“ bleiben verlangt
  assert.match(u, /const START_CARDS = \[[^\]]*DK_CARD,\s*\.\.\.DK\.levels\.filter\(hasHelps\)\.map\(\(l\) => l\.id\), \.\.\.KD\.levels\.map\(\(l\) => l\.id\), \.\.\.KL\.levels\.map\(\(l\) => l\.id\)\];/);
  assert.match(u, /const FIRST_SCREEN = \[[^\]]*\.\.\.DK\.levels\.map\(\(l\) => l\.id\), \.\.\.KD\.levels\.map\(\(l\) => l\.id\), \.\.\.KL\.levels\.map\(\(l\) => l\.id\)\];/);
  // pruefung.mjs schreibt nach /tmp/notenheld-pruefung-wlied/ (geändert (Welle Liedanfänge, AP 5): Ziel -wlied und
  // Kopf „(Welle Liedanfänge)“ statt -whoeren2 und „(Welle Hören 2)“ – PLAN Welle „Liedanfänge“, Abschnitt 11, AP 5;
  // in Welle „Hören 2“ -whoeren2, in Welle Kadenz -wkadenz, in Welle 15 E und 15 H -w15e, in Welle 16 -w16, seit
  // Prüfung M3 der Welle 14 bis Welle 15 G -w14, davor -w13)
  assert.match(src("pruefung.mjs"), /process\.env\.OUT \|\| "\/tmp\/notenheld-pruefung-wlied\/"/);
  assert.match(src("pruefung.mjs"), /Bildschirmfotos für die Prüfung \(Welle Liedanfänge\)/);
});

// Welle 16, AP 3 (PLAN „Dateizuordnung“, AP 3; Regel in CLAUDE.md): Stufen von „Tonleitern“ und „Ganz- und
// Halbtonschritte“ kommen in den Skripten aus PACKS oder – Stufen früherer Bedeutung – über
// renamed(…, RENAMED_SCHRITTE, …), nie als hingeschriebene ID. Geprüft in jedem Skript in docs/screens (auch künftigen).
const ALL_SCRIPTS = readdirSync(new URL("../docs/screens/", import.meta.url)).filter((f) => f.endsWith(".mjs")).sort();
test("Skripte: keine hingeschriebene ID von „Tonleitern“ oder „Ganz- und Halbtonschritte“; alte Tonleitern-IDs nur über renamed(…, RENAMED_SCHRITTE, …)", () => {
  assert.ok(ALL_SCRIPTS.includes("ueberlauf.mjs") && ALL_SCRIPTS.includes("pruefung.mjs") && ALL_SCRIPTS.includes("vergleich.mjs"), ALL_SCRIPTS.join());
  for (const f of ALL_SCRIPTS) {
    const c = code(src(f));
    // neue IDs (schritte-n) nie von Hand, auch nicht zusammengesetzt
    assert.doesNotMatch(c, /["'`]schritte-/, `${f}: ID von „Ganz- und Halbtonschritte“ von Hand`);
    // tonleitern-n nur als alte ID unmittelbar in renamed(…, RENAMED_SCHRITTE, …)
    for (const m of c.matchAll(/["'`]tonleitern-\d+["'`]/g)) {
      const before = c.slice(Math.max(0, m.index - 80), m.index);
      assert.match(before, /renamed\([^()]*RENAMED_SCHRITTE,\s*$/, `${f}: ${m[0]} nicht über renamed(…, RENAMED_SCHRITTE, …)`);
    }
    // nicht zusammengesetzt ("tonleitern-" + n, `tonleitern-${n}`) und nicht über eine Tabelle gelesen (RENAMED_SCHRITTE[…])
    assert.doesNotMatch(c, /["'`]tonleitern-(["'`]|\$\{)/, `${f}: ID von „Tonleitern“ zusammengesetzt`);
    assert.doesNotMatch(c, /RENAMED_SCHRITTE\s*\[/, `${f}: RENAMED_SCHRITTE[…] ohne Prüfung der Eigenschaft (renamed)`);
    // Prüfung AP 3, C3: auch nicht aus Teilen ("tonleitern" + "-9", ["schritte", 1].join("-")): der Name eines Pakets
    // als Text nur in packById(…), ein Text „-<Zahl>“ (Endung einer ID) gar nicht
    for (const m of c.matchAll(/["'`](tonleitern|schritte)-?(["'`]|\$\{)/g)) {
      assert.match(c.slice(Math.max(0, m.index - 20), m.index), /packById\(\s*$/, `${f}: ${m[0]} – ID aus Teilen zusammengesetzt (Paket nur über packById)`);
      assert.doesNotMatch(m[0], /-/, `${f}: ${m[0]} – ID aus Teilen zusammengesetzt`);
    }
    assert.doesNotMatch(c, /["'`]-\d+["'`]/, `${f}: Endung einer ID („-<Zahl>“) als Text – ID aus Teilen zusammengesetzt`);
    // RENAMED_SCHRITTE nur im import aus src/store.js und als Tabelle in renamed(…, RENAMED_SCHRITTE, …) – nicht über
    // Object.values/keys/entries, nicht umbenannt (const T = RENAMED_SCHRITTE), nicht über store.RENAMED_SCHRITTE.
    // Ausnahme vergleich.mjs (bildet die Tabelle ab, PLAN Welle 16 B3): nur !store.RENAMED_SCHRITTE und
    // Object.entries(store.RENAMED_SCHRITTE); in Texten (Meldungen) steht danach ein Wort.
    for (const m of c.matchAll(/RENAMED_SCHRITTE/g)) {
      const before = c.slice(Math.max(0, m.index - 400), m.index), after = c.slice(m.index + m[0].length, m.index + m[0].length + 400);
      if (/^ [a-zäöü]/.test(after)) continue;
      const ok = f === "vergleich.mjs"
        ? /(!store\.|Object\.entries\(store\.)$/.test(before)
        : (/renamed\([^()]*$/.test(before) && /^,/.test(after)) || (/import\s*\{[^}]*$/.test(before) && /^[^{}]*\}\s*from\s*["'][./]*src\/store\.js["']/.test(after));
      assert.ok(ok, `${f}: RENAMED_SCHRITTE außerhalb von import und renamed(…, RENAMED_SCHRITTE, …): …${before.slice(-40)}${m[0]}${after.slice(0, 20)}…`);
    }
  }
  // die Stellen der Skripte (PLAN Welle 16, AP 3): ueberlauf.mjs Startkarten (früher tonleitern-10 mit Zusatz zum
  // Aufklappen, früher tonleitern-12 mit Empfehlung), pruefung.mjs Probe-Stände und Startkarten
  const u = code(src("ueberlauf.mjs")), p = code(src("pruefung.mjs"));
  assert.match(u, /const START_CARDS = \["intervall-3", TL_MORE, TL_NEEDY,/);
  assert.match(u, /const FIRST_SCREEN_320 = \["intervall-3", TL_NEEDY, "noten-12"\];/);
  assert.match(u, /const NEEDY = \["intervall-3", TL_NEEDY, DK_CARD, "notenwerte-6"\];/);
  assert.match(u, /if \(!LEVEL\[TL_MORE\]\.hintMore\) throw/);
  assert.match(p, /const NEEDY = \["intervall-3", TL_NEEDY, DK_CARD, "notenwerte-6"\];/);
  assert.match(p, /if \(rest\.join\(\) !== TS_3\) throw/);
  // Prüfung AP 3, C2: die Skripte verlangen die Eigenschaften (renamed bricht sonst ab) – Deklarationen mit genau diesen
  const R = (name, f, alt, props) => new RegExp(`const ${name} = renamed\\("${f}", RENAMED_SCHRITTE, "${alt}", \\{ ${props} \\},`);
  assert.match(u, R("TL_MORE", "ueberlauf.mjs", "tonleitern-10", "helps: true, twoSteps: true"));
  assert.match(u, R("TL_NEEDY", "ueberlauf.mjs", "tonleitern-12", "helps: true, twoSteps: true, needs: true"));
  assert.match(p, R("TS_1", "pruefung.mjs", "tonleitern-1", "helps: true, guess: true"));
  assert.match(p, R("TS_2", "pruefung.mjs", "tonleitern-2", "helps: true"));
  assert.match(p, R("TS_3", "pruefung.mjs", "tonleitern-3", "box: true, guess: true, input: \"choices\""));
  assert.match(p, R("TL_NEEDY", "pruefung.mjs", "tonleitern-12", "helps: true, twoSteps: true, needs: true"));
  // die Eigenschaften, die die Skripte verlangen, haben die Stufen wirklich (sonst bräche das Skript ab)
  assert.equal(renamed("probe", RENAMED_SCHRITTE, "tonleitern-10", { helps: true, twoSteps: true }), "tonleitern-7");
  assert.ok(LEVELS["tonleitern-7"].hintMore);
  assert.equal(renamed("probe", RENAMED_SCHRITTE, "tonleitern-12", { helps: true, twoSteps: true, needs: true }), "tonleitern-9");
  assert.equal(renamed("probe", RENAMED_SCHRITTE, "tonleitern-1", { helps: true, guess: true }), "schritte-1");
  assert.equal(renamed("probe", RENAMED_SCHRITTE, "tonleitern-3", { box: true, guess: true, input: "choices" }), "schritte-3");
  assert.throws(() => renamed("probe", RENAMED_SCHRITTE, "tonleitern-3", { helps: true }), /früher tonleitern-3.*helps ist false statt true/);
  assert.throws(() => renamed("probe", RENAMED_SCHRITTE, "tonleitern-14"), /tonleitern-14 steht nicht in der Umbenennungstabelle/);
});

// Prüfung AP 3, C1: mit --umbenannt ist jede Stufe auf beiden Seiten abgebildet – eine Stufe nur auf einer Seite (in
// beide Richtungen) zählt als Unterschied und beendet mit Code 1; ohne --umbenannt bleibt sie nur genannt (neue Pakete).
test("vergleich.mjs: mit --umbenannt endet eine Stufe nur auf einer Seite mit Code 1", () => {
  const v = code(src("vergleich.mjs"));
  assert.match(v, /const nurAlt = nur\(a, b\), nurNeu = nur\(b, a\);/);
  assert.match(v, /const einseitig = umbenannt \? nurAlt\.length \+ nurNeu\.length : 0;/);
  assert.match(v, /code = anders\.length \|\| einseitig \? 1 : 0;/);
});

/* ---------- Welle 14, AP 6: Hörprobe (spiel.mjs) ohne Browser ---------- */

import { HOERPROBE, HOERCHECK, HOERPROBE_STAND, hoerprobeText } from "../docs/screens/spiel.mjs";
import * as engineMod from "../src/engine.js";
import * as audioMod from "../src/audio.js";
import * as musicMod from "../src/music.js";
import { alleStatKeys } from "../src/packs/hoeren-kern.js";

// Ersatz-Fenster mit HOERPROBE; Planungen über das echte audio.schedule. q, l: Aufgabe und Stufe für HOERCHECK.
async function probe(fn) {
  const hadW = "window" in globalThis, oldW = globalThis.window, hadAdd = "addEventListener" in globalThis, oldAdd = globalThis.addEventListener;
  globalThis.window = {};
  if (!hadAdd) globalThis.addEventListener = () => {};
  HOERPROBE();
  audioMod.setMuted(false);
  const tick = () => new Promise((r) => setTimeout(r, 0));
  const set = (q, l) => { window.__e = { ...engineMod, currentQuestion: () => q }; window.__lv = l; window.__hpE = window.__e; window.__hpA = audioMod; window.__hpM = musicMod; };
  try { await fn({ set, tick, log: () => window.__hp }); } finally {
    audioMod.stopAll(); audioMod.setMuted(true);
    if (hadW) globalThis.window = oldW; else delete globalThis.window;
    if (!hadAdd) delete globalThis.addEventListener; else globalThis.addEventListener = oldAdd;
  }
}
const HEAR_LEVELS = PACKS.flatMap((p) => p.levels).filter((l) => l.hear);
const PULSE_LEVELS = PACKS.flatMap((p) => p.levels).filter((l) => !l.hear && l.items && Array.from({ length: 20 }, () => l.question(null)).some((q) => q.pulse));

test("Hörprobe: HOERPROBE protokolliert je Planung Art, Frequenz und Beginn jedes Oszillators", async () => {
  await probe(async ({ set, tick, log }) => {
    const l = HEAR_LEVELS[0], q = l.question(null);
    set(q, l);
    const h = audioMod.schedule(engineMod.hearEvents(q));
    await tick();
    assert.ok(h.length > 0);
    assert.equal(log().length, 1);
    assert.equal(log()[0].q, q, "Planung kennt ihre Aufgabe");
    assert.equal(log()[0].oscs.length, engineMod.hearEvents(q).length);
    assert.ok(log()[0].oscs.every((o) => typeof o.at === "number" && o.frequency.value > 0));
    // zwei Planungen in zwei Durchläufen = zwei Einträge; stop() markiert die Oszillatoren
    audioMod.schedule(engineMod.hearEvents(q)).stop();
    await tick();
    assert.equal(log().length, 2);
    assert.ok(log()[1].oscs.every((o) => o.cut));
  });
});

test("Hörprobe: HOERCHECK – jede Hörstufe aus PACKS: genau hearEvents(q) vor der Antwort, play nach der Antwort; Abweichungen werden gemeldet", async () => {
  assert.ok(HEAR_LEVELS.length >= 10, "Paket Hören aus PACKS");
  await probe(async ({ set, tick, log }) => {
    for (const l of HEAR_LEVELS) {
      const q = l.question(null);
      set(q, l);
      // vor der Antwort: eine Planung wie hearEvents(q, 0)
      audioMod.schedule(engineMod.hearEvents(q, 0)); await tick();
      let r = await HOERCHECK(["vor", 0]);
      assert.deepEqual(r.errs, [], l.id); assert.equal(r.n, 1);
      // nichts Neues: keine Planung erwartet in einem Schritt ohne anderen Klang, schon geprüfte zählen nicht noch einmal
      if (q.steps && q.steps.length > 1 && !engineMod.hearChanged(q, 0, 1)) { r = await HOERCHECK(["vor", 1]); assert.deepEqual(r.errs, [], l.id); }
      // nach der Antwort: q.play über die Planung
      const last = q.steps ? q.steps.length - 1 : 0;
      audioMod.schedule(engineMod.hearEvents(q, last, { play: true })); await tick();
      r = await HOERCHECK(["nach", last]);
      assert.deepEqual(r.errs, [], l.id);
      // Gegenproben: fehlender Klang, ein Ton zu wenig, falsche Tonhöhe, zwei Planungen
      r = await HOERCHECK(["vor", 0]);
      assert.match(r.errs.join(), /0 Planungen statt 1/, l.id);
      const ev = engineMod.hearEvents(q, 0);
      audioMod.schedule(ev.slice(1)); await tick();
      assert.match((await HOERCHECK(["vor", 0])).errs.join(), /geplant .* – erwartet/, l.id);
      audioMod.schedule(ev.map((x) => (x.note ? { ...x, note: typeof x.note === "number" ? x.note + 1 : { ...x.note, acc: (x.note.acc || 0) + 1 } } : x))); await tick();
      assert.match((await HOERCHECK(["vor", 0])).errs.join(), /geplant .* – erwartet/, l.id);
      audioMod.schedule(ev); await tick(); audioMod.schedule(ev); await tick();
      assert.match((await HOERCHECK(["vor", 0])).errs.join(), /2 Planungen statt 1/, l.id);
    }
    assert.equal(log().filter((b) => !b.checked).length, 0);
  });
});

// Gesamtprüfung Welle Kadenz, C3: Akkorde nacheinander (q.playChords, über engine.playChordsOf) klingen nach der
// Antwort über die Planung; HOERCHECK prüft sie (vorher übersprungen) und zählt sie in HOERPROBE_STAND.akkorde
const CHORD_LEVELS = PACKS.flatMap((p) => p.levels).filter((l) => !l.hear && l.items && Array.from({ length: 20 }, () => l.question(null)).some((q) => engineMod.playChordsOf(q).length));
test("Hörprobe: HOERCHECK – Akkorde nacheinander nach der Antwort (Stufen mit q.playChords aus PACKS) geprüft, Abweichungen gemeldet", async () => {
  assert.deepEqual(CHORD_LEVELS.map((l) => l.id), ["kadenz-7", "kadenz-8"]);
  await probe(async ({ set, tick }) => {
    for (const l of CHORD_LEVELS) {
      let q; do q = l.question(null); while (!engineMod.playChordsOf(q).length);
      set(q, l);
      assert.deepEqual((await HOERCHECK(["vor", 0])).skip, "keine Hörstufe");
      const last = q.steps ? q.steps.length - 1 : 0, ev = engineMod.hearEvents(q, last, { play: true });
      assert.equal(ev.length, engineMod.playChordsOf(q).flat().length, l.id);
      // fehlt der Klang, wird es gemeldet (vorher: übersprungen)
      assert.match((await HOERCHECK(["nach", last])).errs.join(), /0 Planungen statt 1/, l.id);
      audioMod.schedule(ev); await tick();
      const r = await HOERCHECK(["nach", last]);
      assert.deepEqual(r.errs, [], l.id); assert.equal(r.n, 1); assert.equal(r.chords, true); assert.equal(r.clicks, 0);
      assert.equal(r.tones, ev.length, l.id);
      // ein Akkord zu wenig: gemeldet
      audioMod.schedule(ev.slice(0, -engineMod.playChordsOf(q).at(-1).length)); await tick();
      assert.match((await HOERCHECK(["nach", last])).errs.join(), /geplant .* – erwartet/, l.id);
    }
  });
});

// Prüfung M3 (Gegenprobe am Quelltext: HOERCHECK ohne hearChanged blieb grün): Schritte mit eigenem Klang (Stufe 9,
// Schritt 2: der Dreiklang nach Grundton und Terz) erwarten beim Schrittwechsel genau eine neue Planung hearEvents(q, s)
test("Hörprobe: HOERCHECK – Schritt mit eigenem Klang (hearChanged, aus PACKS): genau eine neue Planung, fehlt sie, wird es gemeldet", async () => {
  const mit = HEAR_LEVELS.filter((l) => { const q = l.question(null); return q.steps && q.steps.length > 1 && engineMod.hearChanged(q, 0, 1); });
  // geändert (Welle Hören 2, AP 5a): dazu Hören 2, Stufe 7 (Schritt 1 nur Tonika und zweiter Akkord, Schritt 2 alle
  // vier über q.hearChords; PLAN Welle „Hören 2“, Abschnitt 3 und 11)
  assert.deepEqual(mit.map((l) => l.id), ["hoeren-9", "klang-7"]);
  await probe(async ({ set, tick }) => {
    for (const l of mit) {
      const q = l.question(null);
      set(q, l);
      audioMod.schedule(engineMod.hearEvents(q, 0)); await tick();
      assert.deepEqual((await HOERCHECK(["vor", 0])).errs, [], l.id);
      // Wechsel zu Schritt 2 ohne neuen Klang: gemeldet
      assert.match((await HOERCHECK(["vor", 1])).errs.join(), /0 Planungen statt 1/, l.id);
      // mit dem Klang des Schritts (der Dreiklang): in Ordnung; der Klang von Schritt 1 an seiner Stelle: gemeldet
      audioMod.schedule(engineMod.hearEvents(q, 1)); await tick();
      const r = await HOERCHECK(["vor", 1]);
      assert.deepEqual(r.errs, [], l.id); assert.equal(r.n, 1);
      audioMod.schedule(engineMod.hearEvents(q, 0)); await tick();
      assert.match((await HOERCHECK(["vor", 1])).errs.join(), /geplant .* – erwartet/, l.id);
    }
  });
});

test("Hörprobe: HOERCHECK – Grundschlag nach der Antwort (Stufen mit q.pulse aus PACKS), ohne Klicks gemeldet; Stufen ohne Klang übersprungen", async () => {
  assert.deepEqual(PULSE_LEVELS.map((l) => l.id), ["notenwerte-8", "notenwerte-9", "notenwerte-10"]);
  await probe(async ({ set, tick }) => {
    for (const l of PULSE_LEVELS) {
      let q; do q = l.question(null); while (!q.pulse);
      set(q, l);
      assert.deepEqual((await HOERCHECK(["vor", 0])).skip, "keine Hörstufe");
      const last = q.steps ? q.steps.length - 1 : 0, ev = engineMod.hearEvents(q, last, { play: true });
      audioMod.schedule(ev); await tick();
      const r = await HOERCHECK(["nach", last]);
      assert.deepEqual(r.errs, [], l.id); assert.equal(r.clicks, 4); assert.equal(r.pulse, true);
      // der Takt ohne Grundschlag gilt als Fehler
      audioMod.schedule(ev.filter((x) => !x.click)); await tick();
      assert.match((await HOERCHECK(["nach", last])).errs.join(), /geplant .* – erwartet .*Klick/, l.id);
    }
    // Aufgabe ohne Klang über die Planung (z. B. Noten lesen): übersprungen
    const l = PACKS[0].levels[0]; set(l.question(null), l);
    assert.ok((await HOERCHECK(["nach", 0])).skip);
    // Ton aus: vor der Antwort wird nichts erwartet
    const h = HEAR_LEVELS[0], q = h.question(null); set(q, h);
    audioMod.setMuted(true);
    assert.deepEqual((await HOERCHECK(["vor", 0])).errs, []);
    audioMod.setMuted(false);
  });
  // ohne Ersatz-AudioContext: nur übersprungen
  const old = globalThis.window; globalThis.window = {};
  try { assert.deepEqual(await HOERCHECK(["vor", 0]), { skip: "ohne" }); } finally { if (old === undefined) delete globalThis.window; else globalThis.window = old; }
  assert.match(hoerprobeText(), /^Hörprobe: \d+ Klänge vor der Antwort/);
  assert.equal(typeof HOERPROBE_STAND.ohne, "number");
});

test("Skripte: Hörprobe in jedem Browser-Kontext von ueberlauf, pruefung und screenshots; answerQuestion wartet die Hörsperre ab und prüft vor und nach der Antwort", () => {
  for (const f of ["ueberlauf.mjs", "pruefung.mjs", "screenshots.mjs"]) {
    const c = code(src(f));
    // jeder newContext, dessen Seite die App lädt, bekommt die Hörprobe (pruefung: bewusst ohne Web Audio über audio: false)
    const ctxs = [...c.matchAll(/const (\w+) = await browser\.newContext\(/g)].map((m) => m[1]);
    assert.ok(ctxs.length, f);
    const mitProbe = ctxs.filter((v) => new RegExp(`hoerprobe\\(${v}\\)`).test(c));
    if (f === "ueberlauf.mjs") {
      // run() spielt; startCards, selftest und weakKeys spielen keine Runde
      assert.match(c, /async function run\(browser, width, scheme\) \{\n\s*const ctx = await browser\.newContext\([^\n]*\);\n\s*await hoerprobe\(ctx\);/);
    } else assert.equal(mitProbe.length, ctxs.length, `${f}: ${ctxs.join()}`);
  }
  const sp = code(src("spiel.mjs"));
  const aq = sp.slice(sp.indexOf("export async function answerQuestion"), sp.indexOf("const GO_STATE"));
  assert.match(aq, /if \(info\.hear\) await pg\.waitForFunction\(HEAR_FREE/);
  assert.ok(aq.indexOf("HEAR_FREE") < aq.indexOf('hoerCheck(pg, "vor"') && aq.indexOf('hoerCheck(pg, "vor"') < aq.indexOf("before(s, want, info)"), "erst Sperre, dann Hörprobe, dann before/Klick");
  assert.ok(aq.indexOf(".click()") < aq.indexOf('hoerCheck(pg, "nach"'));
  // Hörstufen und Grundschlag aus PACKS, nie von Hand
  for (const f of SCRIPTS) assert.doesNotMatch(code(src(f)), /["'`]hoeren-\d+/, `${f}: ID von „Hören“ von Hand`);
});

test("ueberlauf.mjs: Runde „Wiederholen“ mit zwei Hörstufen und der Stufe mit Grundschlag; jeder Eintrag „(gehört)“ einzeln gemessen", () => {
  const u = code(src("ueberlauf.mjs"));
  assert.match(u, /filter\(\(l\) => l\.hear && inBox\(l\)\)\.slice\(0, 2\)/);
  assert.match(u, /every\(\(q\) => q\.pulse === true\)/);
  assert.match(u, /const keys = alleStatKeys\(\);/);
  assert.match(u, /const wk = await weakKeys\(browser, width, scheme\);/);
  // die Einträge, die gemessen werden: alle mit „(gehört)“ (Zahl und Rhythmus-Einträge hängen vom Vorrat ab, AP 4)
  const keys = alleStatKeys();
  assert.ok(keys.length > 0 && keys.every((k) => k.endsWith(" (gehört)")));
});

// Welle 14, AP 7 (Prüfung M3 C 6): auch uhr40.mjs mit Hörprobe in jedem Kontext; die drei Stufen des Laufs sind keine
// Hörstufen und haben keinen Grundschlag (der Lauf erwartet deshalb keine Planung)
test("Skripte: uhr40.mjs mit Hörprobe in jedem Browser-Kontext und ohne erwartete Planung", async () => {
  const c = code(src("uhr40.mjs"));
  const ctxs = [...c.matchAll(/const (\w+) = await browser\.newContext\(/g)].map((m) => m[1]);
  assert.ok(ctxs.length);
  for (const v of ctxs) assert.match(c, new RegExp(`const ${v} = await browser\\.newContext\\([^\\n]*\\);\\n\\s*await hoerprobe\\(${v}\\);`));
  assert.match(c, /if \(H\.vor \|\| H\.nach \|\| H\.ohne\)/);
  assert.doesNotMatch(c, /["'`]hoeren-\d+/);
});

/* ---------- Welle 15 C, AP 6: Bausteine „Wiederholen nach Stoff“ (spiel.mjs) ohne Browser ---------- */

import { STOFF_IDS, stoffCardDiff, stoffBoxDiff } from "../docs/screens/spiel.mjs";
import { fresh, addDays, isUnlocked } from "../src/store.js";
import { boxIds, stoffOf, setStoff, afterStoffLevels, isDueEntry } from "../src/repeat.js";
import { stoffLabel } from "../src/views/practice.js";

// geändert (Welle Kadenz, AP 6): 37 → 41 (dazu Kadenz 2, 4, 6, 8; aus dem Code nachgezählt)
// geändert (Welle Hören 2, AP 5a): 41 → 45 (dazu Hören 2, Stufen 2, 4, 6, 8; aus dem Code nachgezählt)
test("Stoff: STOFF_IDS sind alle Stufen ohne Hilfen aus PACKS (45), in der Reihenfolge der Pakete", () => {
  assert.deepEqual(STOFF_IDS, PACKS.flatMap((p) => p.levels.filter(inBox).map((l) => l.id)));
  assert.deepEqual(STOFF_IDS, boxIds(PACKS));
  assert.equal(STOFF_IDS.length, 45);
});

// Erwartung wie STOFF_EXPECT in der Seite, hier mit denselben Funktionen der App gerechnet
const stoffExp = (s) => ({ levels: PACKS.flatMap((p) => p.levels.filter(inBox).map((l) => ({ id: l.id, open: isUnlocked(s, p, l.id), label: stoffLabel(l) }))),
  chosen: stoffOf(s, PACKS) });
// Karte, wie sie die App zeigen soll (Beschriftung mit geschützten Leerzeichen wie im DOM)
// geändert in der Korrektur nach der Prüfung (C2): disabled nur bei gesperrt und nicht gewählt
const stoffCardOf = (exp) => ({ levels: exp.levels.map((l) => ({ id: l.id, label: l.label, checked: exp.chosen.includes(l.id), locked: !l.open,
  disabled: !l.open && !exp.chosen.includes(l.id) })),
  start: exp.levels.some((l) => l.open && exp.chosen.includes(l.id)), none: !exp.levels.some((l) => l.open && exp.chosen.includes(l.id)) });

test("Stoff: stoffCardDiff – richtige Karte ohne Fehler; jede einzelne Abweichung wird mit der Stufe gemeldet", () => {
  // aus fresh(): die erste Stufe ohne Hilfen gespielt (offen), die übrigen nach den Regeln der App
  const s = fresh();
  s.levels[STOFF_IDS[0]] = { stars: 2, best: 7, played: 1, last: 7, day: "2026-12-07" };
  setStoff(s, PACKS, [STOFF_IDS[0], STOFF_IDS.at(-1)]);
  const exp = stoffExp(s);
  assert.ok(exp.levels.some((l) => l.open) && exp.levels.some((l) => !l.open), "Stand mit offenen und gesperrten Stufen");
  assert.deepEqual(stoffCardDiff(exp, stoffCardOf(exp)), []);
  assert.deepEqual(stoffCardDiff(exp, null), ["Auswahlkarte nicht sichtbar"]);
  for (const [i, l] of exp.levels.entries()) {
    for (const [k, v] of [["checked", null], ["locked", null], ["disabled", null], ["label", "Stufe 99 · falsch"]]) {
      const card = stoffCardOf(exp);
      card.levels[i] = { ...card.levels[i], [k]: v === null ? !card.levels[i][k] : v };
      const errs = stoffCardDiff(exp, card);
      assert.ok(errs.some((e) => e.startsWith(`${l.id}: `)), `${l.id} ${k}: ${errs.join(" | ")}`);
    }
  }
  // fehlende und überzählige Stufe, Reihenfolge
  const card = stoffCardOf(exp);
  assert.match(stoffCardDiff(exp, { ...card, levels: card.levels.slice(1) }).join(), /fehlen: /);
  // geändert (Welle Kadenz, AP 6): 41 Stufen ohne Hilfen (vorher 37)
  // geändert (Welle Hören 2, AP 5a): 45 Stufen ohne Hilfen (vorher 41)
  assert.match(stoffCardDiff(exp, { ...card, levels: [...card.levels].reverse() }).join(), /^Stufen 45 statt 45/);
  // Startknopf und Satz
  assert.match(stoffCardDiff(exp, { ...card, start: !card.start }).join(), /Startknopf/);
  assert.match(stoffCardDiff(exp, { ...card, none: !card.none }).join(), /Wähle mindestens eine Stufe/);
  // gewählt, aber gesperrt: Start bleibt gesperrt
  const t = fresh(), locked = exp.levels.find((l) => !l.open).id;
  setStoff(t, PACKS, [locked]);
  const e2 = stoffExp(t), c2 = stoffCardOf(e2);
  assert.equal(c2.start, false);
  assert.deepEqual(stoffCardDiff(e2, c2), []);
  assert.match(stoffCardDiff(e2, { ...c2, start: true }).join(), /Startknopf frei, erwartet gesperrt/);
  // C2: die gemerkte gesperrte Stufe ist bedienbar (abwählbar); als disabled gemeldet ist das ein Fehler
  assert.equal(c2.levels.find((l) => l.id === locked).disabled, false);
  assert.match(stoffCardDiff(e2, { ...c2, levels: c2.levels.map((l) => (l.id === locked ? { ...l, disabled: true } : l)) }).join(), new RegExp(`${locked}: Häkchen nicht bedienbar`));
  // Karten ohne disabled (ältere Aufrufe): wird nicht geprüft
  assert.deepEqual(stoffCardDiff(e2, { ...c2, levels: c2.levels.map(({ disabled, ...l }) => l) }), []);
});

// Stand mit vier Arten von Stufen im Kasten bzw. davor (aus STOFF_IDS, ohne Hilfen, keine Ratestufe)
function stoffBoxState(heute) {
  const [due, later, never, played] = STOFF_IDS.filter((id) => !LEVELS[id].guess);
  const s = { ...fresh(), unlockAll: true };
  s.rep = { [due]: { fach: 2, faellig: addDays(heute, -1), zuletzt: addDays(heute, -4) }, [later]: { fach: 3, faellig: addDays(heute, 3), zuletzt: addDays(heute, -4) } };
  s.levels = { [played]: { stars: 1, best: 6, played: 1, last: 6, day: addDays(heute, -2) } };
  setStoff(s, PACKS, [due, later, never, played]);
  return { s, ids: { due, later, never, played } };
}

test("Stoff: stoffBoxDiff – über alle Zustände (fällig, nicht fällig, nie gespielt, gespielt ohne Eintrag) und Ergebnisse mit afterStoffLevels ohne Fehler", () => {
  // seit B2 (Sandra 08.12.2026, c) zählt „nieMitFehler“ eine nie gespielte Stufe, die mit Fehler in Fach 1 kam
  const heute = "2026-12-08";
  const seen = { vor: 0, neu: 0, gleich: 0, faelligNicht: 0, nieMitFehler: 0 };
  for (const n of [2, 3, 4]) for (let ok = 0; ok <= n; ok++) {
    const { s, ids } = stoffBoxState(heute);
    assert.ok(isDueEntry(s.rep[ids.due], heute) && !isDueEntry(s.rep[ids.later], heute));
    const before = structuredClone(s);
    const perLevel = Object.values(ids).map((id) => ({ id, n, ok }));
    afterStoffLevels(s, PACKS, perLevel, heute);
    const r = stoffBoxDiff(before, s, perLevel, heute);
    assert.deepEqual(r.errs, [], `n ${n}, ok ${ok}`);
    for (const k of Object.keys(seen)) seen[k] += r.kinds[k];
  }
  // jede Art kam vor (sonst prüfte die Schleife nur einen Teil)
  for (const [k, v] of Object.entries(seen)) assert.ok(v > 0, k);
});

test("Stoff: stoffBoxDiff meldet Zurückstufen, fehlendes Vorrücken, falsches Aufnehmen, fremde Änderungen, levels und stoff", () => {
  const heute = "2026-12-08";
  const run = (mutate, ok = 3) => {
    const { s, ids } = stoffBoxState(heute);
    const before = structuredClone(s), perLevel = Object.values(ids).map((id) => ({ id, n: 3, ok }));
    afterStoffLevels(s, PACKS, perLevel, heute);
    mutate(s, ids);
    return stoffBoxDiff(before, s, perLevel, heute).errs.join(" | ");
  };
  assert.equal(run(() => {}), "");
  assert.match(run((s, i) => { s.rep[i.later].fach = 2; }), /zurückgestuft/);
  assert.match(run((s, i) => { s.rep[i.due] = { fach: 2, faellig: addDays(heute, -1), zuletzt: addDays(heute, -4) }; }), /erwartet \{"fach":3/);
  assert.match(run((s, i) => { s.rep[i.played] = { fach: 1, faellig: addDays(heute, 1), zuletzt: heute }; }), /erwartet null/);
  assert.match(run((s, i) => { delete s.rep[i.never]; }), /erwartet \{"fach":1/);
  // geändert nach Sandras Entscheidung B2 (c, 08.12.2026): nie gespielt mit Fehler gehört jetzt in Fach 1 – fehlt der
  // Eintrag oder steht er in einem anderen Fach, ist das ein Fehler; eine gespielte Stufe mit Fehler bleibt draußen
  assert.match(run((s, i) => { delete s.rep[i.never]; }, 2), /erwartet \{"fach":1/);
  assert.match(run((s, i) => { s.rep[i.never].fach = 2; }, 2), /erwartet \{"fach":1/);
  assert.match(run((s, i) => { s.rep[i.played] = { fach: 1, faellig: addDays(heute, 1), zuletzt: heute }; }, 2), /erwartet null/);
  assert.match(run((s) => { s.rep[STOFF_IDS.at(-1)] = { fach: 1, faellig: heute, zuletzt: heute }; }), /nicht in der Runde/);
  assert.match(run((s, i) => { delete s.rep[i.later]; }), /verschwunden/);
  assert.match(run((s, i) => { s.levels[i.never] = { stars: 3, best: 10, played: 1 }; }), /state\.levels/);
  assert.match(run((s) => { s.stoff = []; }), /gemerkte Auswahl/);
});

// Welle 15 C, AP 6: die Skripte benutzen die Stoff-Bausteine; Auswahl und Stufen aus PACKS, nie von Hand
test("Skripte: „Wiederholen nach Stoff“ in ueberlauf (stoffStates, stoffMeasure), uhr40 (runStoff mit stoffBoxDiff) und pruefung (Szene „stoff“)", () => {
  const u = code(src("ueberlauf.mjs")), h = code(src("uhr40.mjs")), p = code(src("pruefung.mjs"));
  assert.match(u, /await stoffStates\(pg, chk, errs\);/);
  assert.match(u, /const sm = await stoffMeasure\(browser, width, scheme\);/);
  assert.match(u, /stoffCardDiff\(await expect\(\), await pg\.evaluate\(STOFF_CARD\)\)/);
  assert.match(h, /const st = await runStoff\(browser, zone\);/);
  assert.match(h, /stoffBoxDiff\(before, after,/);
  assert.match(h, /const STOFF_NEU = PACKS\.filter/);
  assert.match(h, /Stoff-Lauf deckt nicht ab/);
  assert.match(p, /\["stoff", async/);
  assert.match(p, /stoffCardDiff\(ex, card\)/);
  // Probe-Stände aus fresh() bzw. den Ständen des Skripts, nie als hingeschriebene Liste von Stufen-IDs für stoff
  for (const c of [u, h, p]) assert.doesNotMatch(c, /stoff:\s*\[\s*["'`]/);
});

/* ---------- Welle 15 C, Nachprüfung (Gegenprobe 1, 08.12.2026): STOFF_CARD liest die echte Karte richtig ---------- */
import { STOFF_CARD } from "../docs/screens/spiel.mjs";
import { stoffCardHtml, stoffModel } from "../src/views/practice.js";

// Ersatz-DOM aus dem HTML der Auswahlkarte (stoffCardHtml): je <label> mit Häkchen ein Element mit dataset, checked,
// disabled, closest("label") (Klassen, .st-name) – so viel, wie STOFF_CARD im Browser liest
function stoffCardDom(html) {
  const labels = [...html.matchAll(/<label class="([^"]*)">\s*<input type="checkbox" data-st-id="([^"]+)"([^>]*)>([\s\S]*?)<\/label>/g)].map((m) => {
    const cls = m[1].split(/\s+/), name = (m[4].match(/<span class="st-name">([^<]*)<\/span>/) || [])[1] || "";
    const label = { classList: { contains: (c) => cls.includes(c) }, querySelector: (s) => (s === ".st-name" ? { textContent: name } : null) };
    return { dataset: { stId: m[2] }, checked: /\schecked\b/.test(m[3]), disabled: /\sdisabled\b/.test(m[3]), closest: (s) => (s === "label" ? label : null) };
  });
  const tag = (sel) => (html.match(new RegExp(`<[a-z]+ [^>]*id="${sel.slice(1)}"[^>]*>`)) || [null])[0];
  const el = (sel) => (tag(sel) ? { hidden: /\shidden\b/.test(tag(sel)), disabled: /\sdisabled\b/.test(tag(sel)) } : null);
  const box = { hidden: false, querySelectorAll: (s) => (s === "[data-st-id]" ? labels : s === ".st-details" ? [...html.matchAll(/<details class="st-details"( open)?/g)].map((m) => ({ open: !!m[1] })) : []),
    querySelector: (s) => (s.startsWith("#") ? el(s) : null) };
  return { querySelector: (s) => (s === "#pStoff" ? box : null) };
}

test("STOFF_CARD (Ersatz-DOM): liest gesperrt aus st-locked, nicht aus disabled – die gemerkte gesperrte Stufe ist gesperrt und bedienbar", () => {
  const s = fresh();
  s.levels[STOFF_IDS[0]] = { stars: 2, best: 8, played: 1, last: 8, day: "2026-12-07" };
  const exp0 = stoffExp(s);
  const locked = exp0.levels.filter((l) => !l.open).map((l) => l.id);
  const open = exp0.levels.filter((l) => l.open).map((l) => l.id);
  assert.ok(locked.length && open.length);
  setStoff(s, PACKS, [open[0], locked[0]]);
  const exp = stoffExp(s);
  const had = "document" in globalThis, old = globalThis.document;
  globalThis.document = stoffCardDom(stoffCardHtml(stoffModel(s, PACKS, "2026-12-08", { available: true })));
  try {
    const card = STOFF_CARD();
    const l = card.levels.find((x) => x.id === locked[0]);
    assert.deepEqual([l.checked, l.locked, l.disabled], [true, true, false], "gemerkt gesperrt: angehakt, gesperrt, bedienbar");
    const n = card.levels.find((x) => x.id === locked[1]);
    assert.deepEqual([n.checked, n.locked, n.disabled], [false, true, true]);
    assert.equal(card.levels.length, STOFF_IDS.length);
    assert.deepEqual(stoffCardDiff(exp, card), []);
  } finally { if (had) globalThis.document = old; else delete globalThis.document; }
});

/* ---------- Welle 15 D, AP 3: Karte „Fortschritt sichern“ in ueberlauf.mjs und pruefung.mjs ---------- */
import { sicherungProbe, sicherungDiff, IPHONE_UA } from "../docs/screens/spiel.mjs";
import { readBackup, summary, dlgDatei, dlgGeraet, homeTip, MSG_ERSTELLT, MSG_GELADEN, MSG_KEINE, MSG_NEUER, HOME_TIPP, backupName } from "../src/sicherung.js";

test("Sicherung: sicherungProbe – Stände aus fresh(), große Zahlen, Dateien und erwartete Texte aus src/sicherung.js", () => {
  const now = new Date("2026-11-26T10:00:00+01:00");
  const P = sicherungProbe(now);
  // alle Felder von fresh() da, jede Stufe aus PACKS mit Sternen
  for (const s of [P.geraet, P.sicherung]) {
    for (const k of Object.keys(fresh())) assert.ok(k in s, k);
    assert.deepEqual(Object.keys(s.levels).sort(), Object.keys(LEVELS).sort());
  }
  const ids = boxIds(PACKS);
  const r = readBackup(P.files.datei, ids, now);
  assert.equal(r.ok, true);
  assert.equal(readBackup(P.files.neuer, ids, now).grund, "neuer");
  assert.equal(readBackup(P.files.fremd, ids, now).grund, "keine");
  assert.deepEqual(P.expect, {
    name: backupName(now), erstellt: MSG_ERSTELLT(backupName(now)), geladen: MSG_GELADEN, keine: MSG_KEINE, neuer: MSG_NEUER, tipp: HOME_TIPP,
    datei: dlgDatei(r.tag, summary(r.stand, PACKS)), geraet: dlgGeraet(summary(P.geraet, PACKS)), aufgaben: P.sicherung.answered,
  });
  // große Zahlen: drei- und sechsstellig in der Sicherung, Zahl und Wort mit geschütztem Leerzeichen
  assert.match(P.expect.datei, /: \d{3} Sterne, \d{6} Aufgaben\.$/);
  assert.match(P.expect.geraet, /: \d{3} Sterne, \d{5} Aufgaben\.$/);
  // MSG_NEUER ist die längste Meldung (darum geprüft)
  assert.ok([MSG_GELADEN, MSG_KEINE, P.expect.erstellt].every((m) => m.length < MSG_NEUER.length));
  // der iPhone-userAgent der Skripte zeigt den Tipp, ohne ihn kein Tipp
  assert.equal(homeTip({ userAgent: IPHONE_UA, platform: "iPhone", maxTouchPoints: 5 }, {}), HOME_TIPP);
});

test("Sicherung: sicherungDiff – richtige Ansicht ohne Fehler; jede einzelne Abweichung wird gemeldet", () => {
  const P = sicherungProbe();
  const want = { msg: "", tip: HOME_TIPP, dialog: true, datei: P.expect.datei, geraet: P.expect.geraet };
  const view = { msg: "", tip: HOME_TIPP, dialog: true, datei: P.expect.datei, geraet: P.expect.geraet, backup: true, restore: true };
  assert.deepEqual(sicherungDiff(want, view), []);
  assert.deepEqual(sicherungDiff({ msg: MSG_NEUER, tip: "", dialog: false }, { ...view, msg: MSG_NEUER, tip: "", dialog: false, datei: "alt", geraet: "alt" }), []);
  assert.equal(sicherungDiff(want, null).length, 1);
  const falsch = [
    { msg: MSG_KEINE }, { tip: "" }, { dialog: false }, { datei: P.expect.datei.replace(/ /g, " ") },
    { geraet: "Auf diesem Gerät: 0 Sterne, 0 Aufgaben." }, { backup: false }, { restore: false },
  ];
  for (const f of falsch) assert.equal(sicherungDiff(want, { ...view, ...f }).length, 1, JSON.stringify(f));
  assert.equal(sicherungDiff({ ...want, tip: "" }, view).length, 1, "Tipp ohne iPhone");
});

test("Skripte: Karte „Fortschritt sichern“ in ueberlauf (sicherungStates je Breite, ohne und mit iPhone) und pruefung (Szene „sicherung“)", () => {
  const u = code(src("ueberlauf.mjs")), p = code(src("pruefung.mjs"));
  assert.match(u, /const sg = await sicherungStates\(browser, width, scheme\);/);
  assert.match(u, /for \(const iphone of \[false, true\]\)/);
  assert.match(u, /userAgent: IPHONE_UA/);
  assert.match(u, /sicherungDiff\(\{ tip, \.\.\.want \}/);
  assert.match(u, /bricht zwischen Zahl und Wort um/);
  assert.match(p, /\["sicherung", async/);
  assert.match(p, /ua: IPHONE_UA/);
  for (const c of [u, p]) {
    // Meldungen und Dialogzeilen nur aus sicherungProbe (Konstanten von src/sicherung.js), nie hingeschrieben
    for (const m of ["P.expect.erstellt", "P.expect.keine", "P.expect.neuer", "P.expect.geladen", "P.expect.datei", "P.expect.geraet"]) assert.ok(c.includes(m), m);
    assert.doesNotMatch(c, /["'`]Diese (Datei|Sicherung)|["'`]Sicherung (geladen|erstellt|vom)/);
  }
});

// Welle 15 F, AP 4: mebis.mjs prüft das Lernpaket ohne die localStorage-Helfer aus spiel.mjs (SEED_STATE, CUR,
// answerQuestion, playRound lesen oder schreiben localStorage) und schreibt selbst nie in localStorage; die Motoren
// kommen aus ENGINE (Voreinstellung alle drei), Texte und Dateinamen aus dem Code
test("mebis.mjs: ohne localStorage-Helfer, alle drei Motoren, Erwartungen aus dem Code", () => {
  const m = code(src("mebis.mjs"));
  const imp = m.match(/import \{([^}]*)\} from "\.\/spiel\.mjs"/)[1];
  for (const n of ["SEED_STATE", "CUR", "answerQuestion", "playRound", "KEY", "launch"]) assert.doesNotMatch(imp, new RegExp(`\\b${n}\\b`), n);
  assert.doesNotMatch(m, /localStorage\.(setItem|getItem|removeItem|clear)/);
  assert.match(m, /process\.env\.ENGINE \|\| "chromium,webkit,firefox"/);
  for (const n of ["MEBIS_ERSTELLT", "SICHERN_TEXT_MEBIS", "paketName", "PAKET_DATEIEN", "klasseWert", "kodiere", "liesWert", "MEBIS_LEISTE"]) assert.match(m, new RegExp(`\\b${n}\\b`), n);
});

/* ---------- Welle 15 E, AP 4: Vorschlag der Lehrkraft in ueberlauf.mjs, vorschlag.mjs und pruefung.mjs ---------- */
import { vorschlagProbe, eigenDran, klasseDialogDiff, vorschlagDreiMarken, MARKEN_GLEICH } from "../docs/screens/spiel.mjs";
import { stoffLkOf, stoffLkGleich, uebernimmKlasse, klasseStoffNote, STOFF_NOTE_NEU, STOFF_NOTE_ERSETZT, STOFF_NOTE_ENTFAELLT } from "../src/repeat.js";
import { parseLink, buildLink, klasseText, dranFor, JAHRGAENGE, sameKlasse } from "../src/klasse.js";
import { stoffLkInfo } from "../src/views/practice.js";
import { optionsFor, stoffZahlText, QR_TOO_LONG } from "../src/views/lehrkraft.js";
import { klasseHint } from "../src/views/home.js";
import { klasseNote } from "../src/views/stats.js";
import { qrSvg } from "../src/qr.js";

// Erwartung wie STOFF_EXPECT in der Seite, mit Vorschlag (lk), hier mit denselben Funktionen der App gerechnet
const stoffExpLk = (s) => {
  const e = stoffExp(s), ids = stoffLkOf(s, PACKS);
  if (!ids.length) return { ...e, lk: null };
  const zu = e.levels.filter((l) => !l.open && e.chosen.includes(l.id) && ids.includes(l.id)).length, gleich = stoffLkGleich(s, PACKS);
  return { ...e, lk: { ids, n: ids.length, gleich, zu, text: stoffLkInfo({ n: ids.length, gleich, zu }) } };
};
// Karte, wie sie die App mit Vorschlag zeigen soll (Marke an offenen vorgeschlagenen Stufen, als letzte)
const stoffCardLk = (exp) => {
  const c = stoffCardOf(exp), ids = new Set(exp.lk ? exp.lk.ids : []);
  c.levels = c.levels.map((l, i) => ({ ...l, lk: exp.levels[i].open && ids.has(l.id), lkLast: exp.levels[i].open && ids.has(l.id) }));
  return { ...c, suggest: false, lkInfo: exp.lk ? exp.lk.text : null, lkBtn: !!exp.lk };
};
const BASIS = "http://localhost:8080/";

test("Vorschlag: vorschlagProbe – Stände aus fresh() über uebernimmKlasse, Einstellungen aus Links, Bedeutung mit den Funktionen der App", () => {
  const heute = "2026-12-14";
  const P = vorschlagProbe(BASIS, heute);
  const vollstaendig = (s) => { for (const k of Object.keys(fresh())) assert.ok(k in s, k); };
  // Einstellungen kanonisch (wie aus einem Link) und mit allen 45 Stufen bzw. ohne Vorschlag (Welle Kadenz: vorher 37,
  // Welle Hören 2: vorher 41)
  for (const k of [P.lang, P.alt, P.ohne, P.fuenf]) assert.deepEqual(parseLink(P.hashOf(k), PACKS), k);
  assert.deepEqual(P.lang.stoff, STOFF_IDS);
  assert.deepEqual(P.fuenf.stoff, STOFF_IDS);
  assert.ok(!("stoff" in P.ohne));
  assert.deepEqual(P.lang.dran, eigenDran(13, "mug"));
  // längster klasseText: kein Jahrgang × Zweig × Auswahl × Tonarten (mit allen 45) ergibt einen längeren
  for (const j of JAHRGAENGE) for (const z of [null, "mug"]) for (const vz of [2, 4, 7]) {
    for (const dran of [dranFor(j, z), eigenDran(j, z)]) assert.ok(klasseText({ jahrgang: j, zweig: z, dran, vz, stoff: STOFF_IDS }).length <= klasseText(P.lang).length);
  }
  assert.equal(qrSvg(buildLink(BASIS, P.lang, PACKS), { scale: 8, label: "" }), null, "längster Link: kein Code");
  // eigenDran weicht in jedem Paket von der Voreinstellung ab und nimmt die längste Beschriftung
  for (const p of PACKS) {
    assert.notEqual(eigenDran(13, "mug")[p.id], dranFor(13, "mug")[p.id] || 0, p.id);
    const opt = optionsFor(p).find((o) => o.value === eigenDran(13, "mug")[p.id]);
    assert.ok(optionsFor(p).filter((o) => o.value !== (dranFor(13, "mug")[p.id] || 0)).every((o) => o.label.length <= opt.label.length), p.id);
  }
  // Dialoge: jeder Zusatz K6 genau wie klasseStoffNote; jeder Link fragt
  assert.deepEqual(P.dialoge.map((d) => d.zusatz), [`${STOFF_NOTE_NEU} ${STOFF_NOTE_ERSETZT}`, STOFF_NOTE_NEU, STOFF_NOTE_ENTFAELLT, STOFF_NOTE_ENTFAELLT]);
  for (const d of P.dialoge) {
    vollstaendig(d.s);
    assert.equal(klasseStoffNote(d.s, PACKS, d.k), d.zusatz, d.name);
    assert.ok(d.k.keine ? !!d.s.klasse : !sameKlasse(d.k, d.s.klasse), d.name);
    assert.equal(d.what, d.k.keine ? "" : klasseText(d.k));
    assert.equal(d.bisher, d.s.klasse ? klasseText(d.s.klasse) : "");
  }
  assert.equal(P.dialoge[0].what, klasseText(P.lang));
  assert.equal(P.dialoge[2].bisher, klasseText(P.lang), "längste Zeile „Bisher“");
  assert.equal(P.dialoge[3].hash, "#klasse=keine");
  // der Stand mit eigener Auswahl: Einstellung über uebernimmKlasse (dieselbe wie bei einem frischen Stand)
  const ref = fresh(); uebernimmKlasse(ref, PACKS, P.alt);
  assert.deepEqual(P.dialoge[0].s.klasse, ref.klasse);
  // „eigene Auswahl“ heißt: angehakt ist etwas anderes als der bisherige Vorschlag des Geräts (Gegenprobe M11)
  assert.notDeepEqual(stoffOf(P.dialoge[0].s, PACKS), stoffLkOf(P.dialoge[0].s, PACKS));
  assert.ok(stoffOf(P.dialoge[0].s, PACKS).length > 0);
  // Karten: „gleich“ (alle offen, alle 45 vorgeschlagen und angehakt, je Stufe drei Marken), „mit gesperrten“
  const g = P.karten.gleich, eg = stoffExpLk(g);
  vollstaendig(g);
  assert.ok(eg.levels.every((l) => l.open) && eg.lk.gleich && eg.lk.zu === 0 && eg.chosen.join() === STOFF_IDS.join());
  // je Stufe drei Marken (Prüfung AP 4, B1/M4): beste Runde, ↻ wieder dran, zuletzt Vorschlag – aus stoffModel gezählt
  assert.equal(vorschlagDreiMarken(g, heute), STOFF_IDS.length);
  const mk = stoffModel(g, PACKS, heute, { available: true }).groups.flatMap((x) => x.levels).map((l) => l.marks.map((m) => m.k).join());
  assert.deepEqual([...new Set(mk)], [MARKEN_GLEICH.join()]);
  const ohneRep = structuredClone(g); ohneRep.rep = {};
  assert.equal(vorschlagDreiMarken(ohneRep, heute), 0, "ohne Kasten kein „wieder dran“");
  // „teil“: alle offen, jede zweite Stufe vorgeschlagen und angehakt, offene Stufen ohne Vorschlag gibt es (Gegenprobe B1)
  const eT = stoffExpLk(P.karten.teil);
  assert.ok(eT.levels.every((l) => l.open) && eT.lk.gleich && eT.lk.ids.length < STOFF_IDS.length && eT.lk.ids.length > 1);
  assert.deepEqual(eT.lk.ids, STOFF_IDS.filter((_, i) => i % 2 === 0));
  const eG = stoffExpLk(P.karten.gesperrt);
  assert.equal(eG.lk.zu, P.karten.zu);
  assert.ok(P.karten.zu >= 2 && P.karten.offen.length >= 1);
  assert.deepEqual(P.karten.offen, eG.levels.filter((l) => l.open).map((l) => l.id));
  // Startseite und Statistik
  assert.deepEqual(P.startseite.s.klasse.stoff, STOFF_IDS);
  assert.equal(P.startseite.hint, klasseHint(P.lang));
  assert.equal(P.startseite.note, klasseNote(P.lang));
  // geändert (Welle Kadenz, AP 6): 37 → 41 Stufen im Vorschlag (alle Stufen ohne Hilfen)
  // geändert (Welle Hören 2, AP 5a): 41 → 45 (dazu Hören 2, Stufen 2, 4, 6, 8)
  assert.equal(P.lehrkraft.alle, stoffZahlText(45));
  assert.equal(P.lehrkraft.qrTooLong, QR_TOO_LONG);
});

test("Vorschlag: stoffCardDiff mit Vorschlag – richtige Karte ohne Fehler; Zeile, Knopf, F6 und jede Marke einzeln gemeldet", () => {
  const P = vorschlagProbe(BASIS, "2026-12-14");
  for (const s of [P.karten.gleich, P.karten.gesperrt, P.karten.teil]) {
    const exp = stoffExpLk(s);
    assert.deepEqual(stoffCardDiff(exp, stoffCardLk(exp)), []);
    const card = stoffCardLk(exp);
    assert.match(stoffCardDiff(exp, { ...card, lkInfo: "Angehakt ist gerade eine andere Auswahl." }).join(), /Zeile zum Vorschlag/);
    assert.match(stoffCardDiff(exp, { ...card, lkInfo: null }).join(), /Zeile zum Vorschlag/);
    assert.match(stoffCardDiff(exp, { ...card, lkBtn: false }).join(), /zurückholen“ fehlt/);
    assert.match(stoffCardDiff(exp, { ...card, suggest: true }).join(), /F6/);
    for (const [i, l] of exp.levels.entries()) {
      const c1 = stoffCardLk(exp); c1.levels[i] = { ...c1.levels[i], lk: !c1.levels[i].lk };
      assert.ok(stoffCardDiff(exp, c1).some((e) => e.startsWith(`${l.id}: Marke`)), l.id);
      if (stoffCardLk(exp).levels[i].lk) {
        const c2 = stoffCardLk(exp); c2.levels[i] = { ...c2.levels[i], lkLast: false };
        assert.match(stoffCardDiff(exp, c2).join(), new RegExp(`${l.id}: Marke „Vorschlag“ ist nicht die letzte`));
      }
    }
  }
  // ohne Vorschlag: Zeile, Knopf oder Marke sind ein Fehler; alte Karten ohne die Felder werden nicht geprüft
  const t = fresh();
  const exp0 = stoffExpLk(t);
  assert.equal(exp0.lk, null);
  const c0 = stoffCardLk(exp0);
  assert.deepEqual(stoffCardDiff(exp0, c0), []);
  assert.match(stoffCardDiff(exp0, { ...c0, lkInfo: "x" }).join(), /ohne Vorschlag/);
  assert.match(stoffCardDiff(exp0, { ...c0, lkBtn: true }).join(), /ohne Vorschlag/);
  const i0 = 0;   // ohne Vorschlag ist jede Marke „Vorschlag“ ein Fehler, offen oder nicht
  const c3 = stoffCardLk(exp0); c3.levels[i0] = { ...c3.levels[i0], lk: true };
  assert.match(stoffCardDiff(exp0, c3).join(), /Marke „Vorschlag“ steht da/);
  assert.deepEqual(stoffCardDiff(stoffExp(t), stoffCardOf(stoffExp(t))), [], "ohne lk in der Erwartung wie bisher");
});

// Ersatz-DOM wie stoffCardDom, dazu die Marke „Vorschlag“ je Stufe (.st-lk-mark, als letzte Marke) und #stLkInfo/#stLk
function stoffCardDomLk(html) {
  const doc = stoffCardDom(html), box = doc.querySelector("#pStoff");
  const marks = new Map([...html.matchAll(/data-st-id="([^"]+)"[\s\S]*?<\/label>/g)].map((m) => [m[1], m[0]]));
  for (const c of box.querySelectorAll("[data-st-id]")) {
    const l = c.closest("label"), part = marks.get(c.dataset.stId) || "", q = l.querySelector;
    l.querySelector = (s) => (s === ".st-lk-mark" ? (/class="st-mark st-lk-mark"/.test(part) ? {} : null)
      : s === ".st-marks > .st-lk-mark:last-child" ? (/class="st-mark st-lk-mark">[^<]*<\/span><\/span>/.test(part) ? {} : null) : q(s));
    const lab = l; c.closest = (s) => (s === "label" ? lab : null);
  }
  const all = box.querySelectorAll.bind(box), labels = all("[data-st-id]");
  box.querySelectorAll = (s) => (s === "[data-st-id]" ? labels : all(s));
  const qs = box.querySelector;
  box.querySelector = (s) => {
    if (s === "#stLkInfo") { const m = html.match(/<p class="st-lk-info" id="stLkInfo"[^>]*>([^<]*)<\/p>/); return m ? { hidden: false, textContent: m[1] } : null; }
    return qs(s);
  };
  return doc;
}

test("Vorschlag: STOFF_CARD liest Zeile, Knopf und Marken der echten Karte (stoffCardHtml) – mit und ohne Vorschlag", () => {
  const P = vorschlagProbe(BASIS, "2026-12-14");
  const had = "document" in globalThis, old = globalThis.document;
  try {
    for (const s of [P.karten.gleich, P.karten.gesperrt, P.karten.teil, fresh()]) {
      const exp = stoffExpLk(s);
      globalThis.document = stoffCardDomLk(stoffCardHtml(stoffModel(s, PACKS, "2026-12-14", { available: true })));
      const card = STOFF_CARD();
      assert.deepEqual(stoffCardDiff(exp, card), []);
      assert.equal(card.lkInfo, exp.lk ? exp.lk.text : null);
      assert.equal(card.lkBtn, !!exp.lk);
      assert.equal(card.levels.filter((l) => l.lk).length, exp.lk ? exp.levels.filter((l) => l.open && exp.lk.ids.includes(l.id)).length : 0);
      if (exp.lk) assert.ok(card.levels.filter((l) => l.lk).every((l) => l.lkLast));
    }
    // geändert (Welle Kadenz, AP 6): 37 → 41
    // geändert (Welle Hören 2, AP 5a): 41 → 45
    assert.equal(stoffExpLk(P.karten.gleich).levels.length, 45);
  } finally { if (had) globalThis.document = old; else delete globalThis.document; }
});

test("Vorschlag: klasseDialogDiff – richtiger Dialog ohne Fehler; Was, Zusatz (genau einmal am Ende), Bisher und offen einzeln gemeldet", () => {
  const P = vorschlagProbe(BASIS, "2026-12-14");
  for (const d of P.dialoge) {
    const satz = d.k.keine ? "Dein Fortschritt bleibt, es schließt sich nichts." : `Die Startseite zeigt dir dann, was in Jahrgang ${d.k.jahrgang} dran ist.`;
    const view = { open: true, title: "", what: d.what, note: `${satz} ${d.zusatz}`, bisher: d.bisher ? `Bisher: ${d.bisher}.` : "" };
    assert.deepEqual(klasseDialogDiff(d, view), [], d.name);
    assert.deepEqual(klasseDialogDiff(d, { ...view, open: false }), ["Dialog nicht offen"]);
    assert.equal(klasseDialogDiff(d, { ...view, note: satz }).length, 1, `${d.name}: Zusatz fehlt`);
    assert.equal(klasseDialogDiff(d, { ...view, note: `${d.zusatz} ${satz}` }).length, 1, `${d.name}: Zusatz vorn`);
    assert.equal(klasseDialogDiff(d, { ...view, note: `${satz} ${d.zusatz} ${d.zusatz}` }).length, 1, `${d.name}: Zusatz doppelt`);
    assert.equal(klasseDialogDiff(d, { ...view, what: `${d.what}x` }).length, 1, `${d.name}: Was`);
    assert.equal(klasseDialogDiff(d, { ...view, bisher: d.bisher ? "Bisher: Jahrgang 5." : "Bisher: x." }).length, 1, `${d.name}: Bisher`);
  }
  // ohne Änderung am Vorschlag kein Zusatz
  const ohne = { what: "Jahrgang 7", zusatz: "", bisher: "" };
  assert.deepEqual(klasseDialogDiff(ohne, { open: true, what: "Jahrgang 7", note: "Die Startseite …", bisher: "" }), []);
  assert.equal(klasseDialogDiff(ohne, { open: true, what: "Jahrgang 7", note: `Die Startseite … ${STOFF_NOTE_ENTFAELLT}`, bisher: "" }).length, 1);
});

test("Skripte: Vorschlag in ueberlauf (vorschlagStates je Breite), vorschlag.mjs (drei Motoren, Code 1) und pruefung (Szene „vorschlag“); Wartezeit nach #klasse=99", () => {
  const u = code(src("ueberlauf.mjs")), v = code(src("vorschlag.mjs")), p = code(src("pruefung.mjs"));
  assert.match(u, /const vs = await vorschlagStates\(browser, width, scheme\);/);
  assert.match(u, /const P = vorschlagProbe\(BASE\);/);
  assert.match(u, /stoffCardDiff\(e, card\)/);
  assert.match(u, /await setState\(P\.karten\.teil\);/);
  assert.match(u, /stoffModel\(Object\.assign\(fresh\(\), JSON\.parse\(roh/);
  assert.match(u, /klasseDialogDiff\(d, await pg\.evaluate\(KLASSE_DIALOG\)\)/);
  // Prüfung AP 2, HANDOFF [OFFEN]: nach #klasse=99 auf die Leiste warten, nicht fest 400 ms
  assert.match(u, /pg\.goto\(BASE \+ "#klasse=99"\);\s*if \(!\(await appear\("#klasseBarClose"\)\)\) errs\.push\("Hinweis bei falschem Link fehlt/);
  assert.doesNotMatch(u, /#klasse=99"\); await pg\.waitForTimeout/);
  assert.match(v, /process\.env\.ENGINE \|\| "chromium,webkit,firefox"/);
  assert.match(v, /process\.exit\(bad \? 1 : 0\)/);
  for (const n of ["uebernimmKlasse", "klasseStoffNote", "stoffLkInfo", "stoffCardDiff", "klasseDialogDiff", "MISS", "stoffWaehlbar"]) assert.match(v, new RegExp(`\\b${n}\\b`), n);
  assert.match(p, /\["vorschlag", async/);
  assert.match(p, /vorschlagProbe\(/);
  // Probe-Stände aus fresh() über uebernimmKlasse, nie mit hingeschriebenen Stufen-IDs
  for (const c of [u, v, p, code(src("spiel.mjs"))]) assert.doesNotMatch(c, /stoff:\s*\[\s*["'`]/);
  assert.match(code(src("spiel.mjs")), /uebernimmKlasse\(s, PACKS, k\)/);
  // mebis.mjs: Paket mit Vorschlag („alle“ im ersten Paket mit Stufen ohne Hilfen, aus PACKS), nach „Übernehmen“ angehakt
  const m = code(src("mebis.mjs"));
  assert.match(m, /const VORSCHLAG_PAKET = PACKS\.find\(\(p\) => stoffWaehlbar\(p\)\.length\);/);
  assert.match(m, /data-lk-all="\$\{VORSCHLAG_PAKET\.id\}"/);
  assert.match(m, /stoffOf\(r1\.stand, PACKS\)\.join\(\) === VORSCHLAG\.join\(\)/);
});

/* ---------- Welle 15 H: Lehrkraft-Seite und Knöpfe im Dialog in vorschlag.mjs (AP 4 C8, Fable C2) ---------- */
import { dialogKnoepfeDiff, DIALOG_KNOEPFE } from "../docs/screens/spiel.mjs";

test("Welle 15 H: dialogKnoepfeDiff – Knöpfe ohne Rollen ganz im Dialog und im Fenster, Überschrift zu sehen, ganz gerollt kein Text unter der Zeile", () => {
  const k = (id, top) => ({ id, top, bottom: top + 45 });
  const gut = { rollt: true, fenster: 568, oben: { oben: 20, unten: 548, titel: 40, knoepfe: [k("klasseYes", 428), k("klasseNo", 483)] }, ganz: { zeile: 420, text: 418 } };
  assert.deepEqual(dialogKnoepfeDiff(gut), []);
  assert.deepEqual(dialogKnoepfeDiff(null), ["Dialog nicht offen"]);
  // ein Knopf unter dem Rand des Dialogs (so war es vor 15 H bei 320 × 568), über dem Rand, unter dem Fenster
  const mit = (f) => { const m = structuredClone(gut); f(m); return dialogKnoepfeDiff(m); };
  assert.match(mit((m) => { m.oben.knoepfe[1] = k("klasseNo", 641); }).join(), /#klasseNo ohne Rollen nicht ganz zu sehen \(641–686 px, sichtbar 20–548 px\)/);
  assert.equal(mit((m) => { m.oben.knoepfe[0] = k("klasseYes", 10); }).length, 1);
  assert.equal(mit((m) => { m.oben.unten = 900; m.oben.knoepfe[1] = k("klasseNo", 540); }).length, 1, "unter dem Fenster");
  assert.equal(mit((m) => { m.oben.knoepfe[1] = k("klasseNo", 503); }).length, 0, "Unterkante genau am Rand");
  assert.equal(mit((m) => { m.oben.knoepfe[1] = k("klasseNo", 504); }).length, 1, "1 px darunter");
  assert.match(mit((m) => { m.oben.knoepfe.pop(); }).join(), /1 Knöpfe in \.klasse-actions statt 2/);
  assert.match(mit((m) => { m.oben.titel = 5; }).join(), /Überschrift/);
  assert.match(mit((m) => { m.oben.titel = null; }).join(), /Überschrift/);
  assert.match(mit((m) => { m.ganz.text = 430; }).join(), /verdeckt die Knopfzeile Text \(Text bis 430 px, Zeile ab 420 px\)/);
  assert.match(mit((m) => { m.ganz.zeile = null; }).join(), /keine Knopfzeile/);
  assert.equal(typeof DIALOG_KNOEPFE, "function");
});

test("Welle 15 H: vorschlag.mjs prüft je Motor die Lehrkraft-Seite (Handy-Breiten, längste Auswahl) und die Probe-Dialoge bei 320 × 568/640", () => {
  const v = code(src("vorschlag.mjs"));
  // die schon zu breite Seite ist eine Abweichung, kein Hinweis mehr
  assert.match(v, /if \(breit0 > width\) err\(/);
  assert.doesNotMatch(v, /if \(breit0 > width\) info\.push/);
  assert.match(v, /const LK_BREITEN = \[320, 360, 375, 390, 414\];/);
  assert.match(v, /const DIALOG_FENSTER = \[\[320, 568\], \[320, 640\]\];/);
  assert.match(v, /const lang = eigenDran\(13, "mug"\);/);
  assert.match(v, /for \(const p of PACKS\) await t\.pg\.selectOption\(`#tDran select\[data-pack="\$\{p\.id\}"\]`, String\(lang\[p\.id\]\)\);/);
  assert.match(v, /if \(b0\.sw > b0\.w\) err\(/);
  assert.match(v, /if \(b1\.sw > b1\.w\) err\(/);
  // Dialoge aus vorschlagProbe, Stand über SEED_STATE, Messung über DIALOG_KNOEPFE/dialogKnoepfeDiff, Selbstprüfung
  assert.match(v, /const P = vorschlagProbe\(BASE\);/);
  assert.match(v, /for \(const \[width, height\] of DIALOG_FENSTER\) for \(const d of P\.dialoge\)/);
  assert.match(v, /addInitScript\(SEED_STATE, \{ key: KEY, state: JSON\.stringify\(state\) \}\)/);
  assert.match(v, /dialogKnoepfeDiff\(m\)\.forEach\(\(x\) => err\(/);
  assert.match(v, /kein Probe-Dialog rollt bei/);
  assert.match(v, /const r = await lehrkraftUndDialoge\(name\);/);
});

/* ---------- Welle Kadenz, AP 7a: Paket „Kadenz und Akkordsymbole“ in den Skripten (PLAN Welle Kadenz, Abschnitt 11) ---------- */
import { KADENZ_MIT_VZ, alleStatKeys as kadenzStatKeys, vorrat as kadenzVorrat, statOf as kadenzStatOf } from "../src/packs/kadenz-kern.js";
import { STUFEN_MIT_VZ } from "../src/packs/dreiklang-kern.js";
import { learnCardsHtml } from "../src/views/learn.js";

// Regel aus CLAUDE.md (keine Stufen-ID von Hand) auch für kadenz-n, in jedem Skript in docs/screens (auch künftigen)
test("Skripte: keine hingeschriebene ID von „Kadenz und Akkordsymbole“ (kadenz-n), auch nicht zusammengesetzt; das Paket nur über packById", () => {
  for (const f of ALL_SCRIPTS) {
    const c = code(src(f));
    assert.doesNotMatch(c, /["'`]kadenz-/, `${f}: ID von „Kadenz“ von Hand oder zusammengesetzt`);
    // der Name des Pakets als Text nur in packById(…) (und als Name der Szene in pruefung.mjs: ["kadenz", async …])
    for (const m of c.matchAll(/["'`]kadenz["'`]/g)) {
      const szene = f === "pruefung.mjs" && /\[$/.test(c.slice(m.index - 1, m.index)) && c.startsWith(", async", m.index + m[0].length);
      if (!szene) assert.match(c.slice(Math.max(0, m.index - 20), m.index), /packById\(\s*$/, `${f}: ${m[0]} – Paket nur über packById`);
    }
  }
  // ueberlauf.mjs und pruefung.mjs holen das Paket über packById und die Stufen mit Tonarten-Auswahl aus KADENZ_MIT_VZ
  for (const f of ["ueberlauf.mjs", "pruefung.mjs"]) {
    const c = code(src(f));
    assert.match(c, /const KD = packById\("kadenz"\);/, f);
    assert.match(c, /const KD_VZ = KD\.levels\.filter\(\(l\) => KADENZ_MIT_VZ\.includes\(l\.no\)\);/, f);
    assert.match(c, /import \{ KADENZ_MIT_VZ, [^}]*\} from "\.\.\/\.\.\/src\/packs\/kadenz-kern\.js";/, f);
  }
});

test("KADENZ_MIT_VZ nennt alle Stufen des Pakets; statKeys bei vz 7 umfassen die jeder Auswahl; Lerntafeln zeigen die Auswahl", () => {
  const KD = packById("kadenz");
  assert.deepEqual(KD.levels.filter((l) => KADENZ_MIT_VZ.includes(l.no)).map((l) => l.id), KD.levels.map((l) => l.id));
  assert.equal(KADENZ_MIT_VZ.length, KD.levels.length);
  // alleStatKeys (für „Schwache Stellen“ in ueberlauf.mjs): jeder einmal, keiner wie bei „Hören“, und jede Auswahl vz
  // ergibt nur Einträge, die darin stehen (vz 7 ist die größte Auswahl)
  const keys = kadenzStatKeys();
  assert.ok(keys.length > 0);
  assert.equal(new Set(keys).size, keys.length);
  assert.ok(keys.every((k) => !alleStatKeys().includes(k)));
  for (const vz of VZ_WERTE) for (const l of KD.levels) for (const it of kadenzVorrat(l.no, vz)) {
    assert.ok(keys.includes(kadenzStatOf(l.no, it)), `${l.id} vz ${vz}: ${kadenzStatOf(l.no, it)} fehlt`);
  }
  // die Beispiele aus dem Plan (Abschnitt 4 „Statistik“: „Symbol zu Moll (Bass)“, „Kadenz in Ces-Dur“)
  assert.ok(keys.includes("Symbol zu Moll (Bass)") && keys.includes("Kadenz in Ces-Dur"));
  // Reiter „Kadenz“ (die Skripte vergleichen data-vz der Seite mit learnCardsHtml): je Schlüssel und Auswahl mindestens
  // eine Tabelle, jede mit diesem vz
  for (const vz of VZ_WERTE) for (const clef of ["treble", "bass"]) {
    const html = learnCardsHtml(PACKS, clef, { state: { klasse: { jahrgang: 13, zweig: "mug", dran: dranFor(13, "mug"), vz } } }, KD.id);
    const v = [...html.matchAll(/data-vz="(\d+)"/g)].map((m) => +m[1]);
    assert.ok(v.length > 0 && v.every((x) => x === vz), `${clef} vz ${vz}: ${v.join(", ")}`);
  }
});

test("ueberlauf.mjs: Kadenz-Stufen mit vz 2 und 7 (Aufgabe aus dem Vorrat), Lerntafel „Kadenz“ bei vz 7, Jahrgang über „dran“, jeder statKey einzeln", () => {
  const u = code(src("ueberlauf.mjs"));
  // geändert (Welle Hören 2, AP 6a): dazu KL_VZ, die Stufen von „Hören 2“ aus KLANG_MIT_VZ (PLAN Welle „Hören 2“, AP 6a);
  // vorher endete die Liste mit KD_VZ – verschärft, Dreiklänge und Kadenz bleiben verlangt
  assert.match(u, /const VZ_LEVELS = \[\.\.\.DK\.levels\.filter\(\(l\) => STUFEN_MIT_VZ\.includes\(l\.no\)\), \.\.\.KD_VZ, \.\.\.KL_VZ\];/);
  // geändert (Nacharbeit nach der Prüfung AP 7a, C2): auch KD_VZ.length !== KD.levels.length bricht ab, wie in
  // pruefung.mjs (vorher nur die Länge von KADENZ_MIT_VZ – eine Liste ohne eine Stufe des Pakets blieb unbemerkt)
  assert.match(u, /if \(KD_VZ\.length !== KADENZ_MIT_VZ\.length \|\| KD_VZ\.length !== KD\.levels\.length\) throw new Error\(/);
  assert.match(u, /const KD_KEYS = \(l, vz\) => new Set\(kadenzVorrat\(l\.no, vz\)\.map\(\(it\) => it\.key\)\);/);
  assert.match(u, /if \(KD_VZ\.includes\(l\)\) \{ if \(!it \|\| !KD_KEYS\(l, vz\)\.has\(it\.key\)\) errs\.push\(/);
  // Lerntafel bei der größten Auswahl, je Schlüssel, Tabellen gegen learnCardsHtml, alle Vorführungen
  assert.match(u, /if \(vz === VZ_WERTE\[VZ_WERTE\.length - 1\]\) \{/);
  assert.match(u, /await pg\.click\(`#ltab-\$\{KD\.id\}`\);/);
  assert.match(u, /learnCardsHtml\(PACKS, clef, \{ state: \{ klasse: k \} \}, KD\.id\)/);
  assert.match(u, /if \(ist\.join\(\) !== soll\.join\(\)\) errs\.push\(/);
  // Node rechnet mindestens eine Tabelle mit genau diesem vz nach (Gegenprobe R1 nach AP 7a: ohne die Zeile blieb es grün)
  assert.match(u, /if \(!soll\.length \|\| soll\.some\(\(x\) => x !== String\(vz\)\)\) errs\.push\(`\$\{w\}: in Node keine Tabelle mit vz/);
  // beide Schlüssel (Gegenprobe M10 AP 7a: nur Violinschlüssel blieb grün)
  const tafel = u.slice(u.indexOf("if (vz === VZ_WERTE[VZ_WERTE.length - 1]) {"), u.indexOf('await pg.click(\'.tab[data-view="home"]\')', u.indexOf("if (vz === VZ_WERTE[VZ_WERTE.length - 1]) {")));
  assert.match(tafel, /const clefs = \(await visible\("#lClefs"\)\) \? \[\["lTreble", "treble"\], \["lBass", "bass"\]\] : \[\[null, null\]\];/);
  assert.match(tafel, /for \(const \[btn, clef\] of clefs\) \{/);
  assert.match(u, /await chk\(w\); await demos\("#view-learn", w\);\n\s*\}\n\s*await pg\.click\('\.tab\[data-view="home"\]'\)/);
  // Startseite mit Jahrgang: auch die Stufen der Kadenz über „dran“ unter „Darüber hinaus“
  // geändert (Welle Hören 2, AP 6a): dazu KL – auch die Stufen von „Hören 2“ über „dran“ unter „Darüber hinaus“
  assert.match(u, /for \(const p of \[DK, KD, KL\]\) for \(const l of p\.levels\.filter\(\(x\) => x\.no > \(dranFor\(j\)\[p\.id\] \|\| 0\)\)\)/);
  // „Schwache Stellen“: jeder Eintrag „(gehört)“ und jeder statKey der Kadenz
  assert.match(u, /const kdKeys = kadenzStatKeys\(\);/);
  // Einträge der Kadenz: nicht leer und keiner wie bei „Hören“ (Gegenprobe R2 nach AP 7a: ohne die Zeile blieb es grün)
  assert.match(u, /const kdKeys = kadenzStatKeys\(\);\n\s*if \(!kdKeys\.length \|\| kdKeys\.some\(\(k\) => keys\.includes\(k\)\)\) errs\.push\(/);
  // geändert (Welle Hören 2, AP 6a): dazu klKeys (jeder statKey von „Hören 2“ einzeln)
  assert.match(u, /for \(const key of \[\.\.\.keys, \.\.\.kdKeys, \.\.\.klKeys\]\) \{/);
  // VZ_PROBE ohne die Voreinstellung: vz 2 und 7 (die Voreinstellung läuft in allen Stufen)
  assert.deepEqual(VZ_PROBE.filter((v) => v !== VZ_STANDARD), [VZ_WERTE[0], VZ_WERTE.at(-1)]);
  assert.ok(STUFEN_MIT_VZ.length > 0);
});

test("pruefung.mjs: Szene „kadenz“ am Ende – vz 2, 4, 7, Reiter „Kadenz“ je Schlüssel, jede Stufe aus PACKS mit levelScenes, Aufgaben aus dem Vorrat", () => {
  const p = code(src("pruefung.mjs"));
  // geändert (Welle Hören 2, AP 6a): „kadenz“ ist nicht mehr die letzte Szene, direkt nach ihr kommt „hoeren2“ (neue
  // Szenen am Ende, PLAN Welle „Hören 2“, AP 6a); die Szene endet deshalb vor „hoeren2“ statt vor „];“ – verlangt wird
  // weiter, dass keine andere Szene dazwischen steht
  const start = p.indexOf('["kadenz", async'), ende = p.indexOf('\n  ["hoeren2", async', start);
  assert.ok(start > p.indexOf('["vorschlag", async') && start > 0, "Szene „kadenz“ nach „vorschlag“");
  assert.ok(ende > start, "Szene „kadenz“ ohne Ende (vor „hoeren2“)");
  // keine weitere Szene zwischen „kadenz“ und „hoeren2“
  assert.doesNotMatch(p.slice(start + 1, ende), /\n  \["[a-z0-9-]+", async/);
  const sc = p.slice(start, ende);
  assert.match(sc, /for \(const vz of VZ_PROBE\) \{/);
  assert.match(sc, /withKlasse\(OFFEN, 13, "mug", vz\)/);
  assert.match(sc, /await pg\.click\(`#ltab-\$\{KD\.id\}`\);/);
  assert.match(sc, /learnCardsHtml\(PACKS, clef, \{ state: st \}, KD\.id\)/);
  assert.match(sc, /for \(const l of KD_VZ\) \{/);
  // Gegenproben AP 7a (M18, M28, M29 blieben grün): beide Schlüssel, Lerntafeln gegen learnCardsHtml, Aufgabe im Vorrat
  assert.match(sc, /for \(const \[btn, clef, wort\] of \[\["#lTreble", "treble", "violin"\], \["#lBass", "bass", "bass"\]\]\) \{/);
  assert.match(sc, /if \(!soll\.length \|\| soll\.some\(\(x\) => x !== String\(vz\)\) \|\| ist\.join\(\) !== soll\.join\(\)\) errors\.push\(/);
  assert.match(sc, /if \(!keys\.has\(key\)\) errors\.push\(/);
  assert.match(sc, /const key = await pg\.evaluate\(async \(\) => \{ const e = await import\("\.\/src\/engine\.js"\); const q = e\.currentQuestion\(\); return q && q\.item \? q\.item\.key : null; \}\);/);
  // Abbruch vor dem Lauf, wenn KADENZ_MIT_VZ nicht alle Stufen des Pakets nennt (Gegenprobe M27)
  assert.match(p, /if \(KD_VZ\.length !== KADENZ_MIT_VZ\.length \|\| KD_VZ\.length !== KD\.levels\.length\) throw new Error\(/);
  assert.match(sc, /new Set\(kadenzVorrat\(l\.no, vz\)\.map\(\(it\) => it\.key\)\)/);
  assert.match(sc, /await levelScenes\(pg, shot, l, \{ pre: `vz-\$\{vz\}-`, zusatz: [^\n]*, pruefe \}\);/);
  // levelScenes ohne Wahlen wie bisher (Bildnamen der Szenen „noten-lesen“, „dreiklaenge“, „hoeren“ unverändert)
  assert.match(p, /async function levelScenes\(pg, shot, l, \{ pre = "", zusatz = "", pruefe = null \} = \{\}\) \{\n\s*const id = pre \+ l\.id, t = title\(l\.id\) \+ zusatz;/);
  assert.equal((p.match(/if \(pruefe\) await pruefe\(\d\);/g) || []).length, 2);
  // Nacharbeit nach der Prüfung AP 7a (Opus ersatzweise): Gegenproben, die grün blieben
  const ls = p.slice(p.indexOf("async function levelScenes("), p.indexOf("\n}\n", p.indexOf("async function levelScenes(")));
  // B1: pruefe(n) erst, wenn die n-te Aufgabe mit offenen Hilfen dasteht (pruefe(2) vor goOn prüfte die erste noch einmal)
  assert.match(ls, /await startRound\(pg\); await openHelps\(pg\);\n\s*if \(pruefe\) await pruefe\(1\);/);
  assert.match(ls, /await goOn\(pg\); await openHelps\(pg\);\n\s*if \(pruefe\) await pruefe\(2\);/);
  // R3: openLevel bekommt die ID der Stufe, nicht den Bildnamen mit pre
  assert.match(ls, /\n\s*await openLevel\(pg, l\.id\);\n/);
  assert.doesNotMatch(ls, /openLevel\(pg, id\)/);
  // B3: Bildname der Lerntafeln mit Auswahl, Paket und Schlüssel (ohne -${wort} überschriebe „bass“ das Bild „violin“) …
  assert.match(sc, /await shot\(pg, `vz-\$\{vz\}-lernen-\$\{KD\.id\}-\$\{wort\}`, /);
  // … und shot meldet jeden Namen, der je Ordner (Variante) zum zweiten Mal kommt – über alle Szenen
  assert.match(p, /const TAKEN = \{\};/);
  assert.match(p, /const taken = \(TAKEN\[look\.dir\] \|\|= new Set\(\)\);/);
  const sh = p.slice(p.indexOf("const shot = async (pg, file, desc) => {"), p.indexOf("const { no } = names.get(file);"));
  assert.match(sh, /if \(taken\.has\(file\)\) errors\.push\([^\n]*zweimal[^\n]*\);\n\s*taken\.add\(file\);/);
  assert.match(p, /process\.exit\(errors\.length \? 1 : 0\);/);
  // C4: der Untertitel, den die Beschreibungen nennen, wird auf der Startseite gesucht (vor levelScenes)
  assert.match(sc, /const sub = norm\(l\.subtitle\(\{ state: st \}\)\);/);
  assert.match(sc, /if \(!sub \|\| !zeile\.includes\(sub\)\) errors\.push\(/);
  assert.match(sc, /zusatz: `, Tonarten bis \$\{vz\} Vorzeichen \(„\$\{sub\}“\)`/);
  assert.ok(sc.indexOf("zeile.includes(sub)") < sc.indexOf("await levelScenes("), "erst den Untertitel prüfen, dann die Szenen");
});

// geändert (Welle Hören 2, AP 5a): 41 → 45, darunter die vier Stufen ohne Hilfen von „Hören 2“ (Titel und Zahl)
test("vorschlag.mjs: längste Auswahl auf „Für Lehrkräfte“ mit allen Stufen ohne Hilfen angehakt (STOFF_IDS, seit Welle Hören 2 45, darunter Kadenz und Hören 2 ohne Hilfen)", () => {
  const v = code(src("vorschlag.mjs"));
  assert.match(v, /import \{[^}]*\bSTOFF_IDS\b[^}]*\} from "\.\/spiel\.mjs";/);
  const teil5 = v.slice(v.indexOf("async function lehrkraftUndDialoge"), v.indexOf("/* 6. Probe-Dialoge"));
  assert.match(teil5, /const alle = t\.pg\.locator\("#tStoff \[data-lk-all\]"\);/);
  // jedes noch nicht angehakte „alle“ wird angeklickt (Gegenprobe M19 AP 7a: ohne die Schleife blieb es grün)
  assert.match(teil5, /for \(let i = 0; i < await alle\.count\(\); i\+\+\) if \(!\(await alle\.nth\(i\)\.isChecked\(\)\)\) \{ await alle\.nth\(i\)\.click\(\);/);
  assert.ok(teil5.indexOf("await alle.nth(i).click()") < teil5.indexOf("const haken"), "erst anhaken, dann zählen");
  // jedes Paket der Karte aufklappen und prüfen, dass keins zu ist, bevor gezählt und die Breite gemessen wird
  // (Gegenprobe B2 nach AP 7a: ohne die Schleife blieb es grün, b1 galt dann mit zugeklappten Paketen)
  assert.match(teil5, /const auf = t\.pg\.locator\("#tStoff \.st-details"\);\n\s*for \(let i = 0; i < await auf\.count\(\); i\+\+\) \{\n\s*if \(!\(await auf\.nth\(i\)\.evaluate\(\(x\) => x\.open\)\)\) \{ await t\.pg\.locator\("#tStoff \.st-details > summary"\)\.nth\(i\)\.click\(\);/);
  assert.match(teil5, /const zu = await t\.pg\.locator\("#tStoff \.st-details:not\(\[open\]\)"\)\.count\(\);\n\s*if \(zu\) err\(/);
  assert.ok(teil5.indexOf("const auf =") < teil5.indexOf("const zu =") && teil5.indexOf("const zu =") < teil5.indexOf("const haken"), "erst aufklappen, dann prüfen, dann zählen");
  assert.match(teil5, /if \(haken\.join\(\) !== STOFF_IDS\.join\(\)\) err\(/);
  assert.match(teil5, /if \(!kl \|\| \(kl\.stoff \|\| \[\]\)\.join\(\) !== STOFF_IDS\.join\(\)\) err\(/);
  // die Häkchen kommen vor der Messung der Breite (b1)
  assert.ok(teil5.indexOf("const haken") < teil5.indexOf("const b1 = await breite"));
  // 41 = alle Stufen ohne Hilfen aus PACKS, darunter die vier der Kadenz
  const kd = packById("kadenz").levels.filter(inBox).map((l) => l.id);
  assert.equal(kd.length, 4);
  assert.ok(kd.every((id) => STOFF_IDS.includes(id)));
  const kl = packById("klang").levels.filter(inBox).map((l) => l.id);
  assert.deepEqual(kl, ["klang-2", "klang-4", "klang-6", "klang-8"]);
  assert.ok(kl.every((id) => STOFF_IDS.includes(id)));
  assert.equal(STOFF_IDS.length, PACKS.flatMap((x) => x.levels).filter(inBox).length);
  assert.equal(STOFF_IDS.length, 45);
});

/* ---------- Welle Hören 2, AP 6a: Paket „Hören 2“ in den Skripten (PLAN Welle „Hören 2“, Abschnitt 11, AP 6a) ---------- */
import { KLANG_MIT_VZ, alleStatKeys as klangStatKeys, vorrat as klangVorrat, statOf as klangStatOf } from "../src/packs/klang-kern.js";
import { boards as klangBoards } from "../src/packs/klang-demo.js";

// Regel aus CLAUDE.md (keine Stufen-ID von Hand) auch für klang-n, in jedem Skript in docs/screens (auch künftigen)
test("Skripte: keine hingeschriebene ID von „Hören 2“ (klang-n), auch nicht zusammengesetzt; das Paket nur über packById", () => {
  for (const f of ALL_SCRIPTS) {
    const c = code(src(f));
    assert.doesNotMatch(c, /["'`]klang-/, `${f}: ID von „Hören 2“ von Hand oder zusammengesetzt`);
    for (const m of c.matchAll(/["'`]klang["'`]/g)) {
      assert.match(c.slice(Math.max(0, m.index - 20), m.index), /packById\(\s*$/, `${f}: ${m[0]} – Paket nur über packById`);
    }
  }
  // ueberlauf.mjs und pruefung.mjs holen das Paket über packById und die Stufen mit Tonarten-Auswahl aus KLANG_MIT_VZ;
  // passt die Liste nicht zum Paket (leer, mehr Stufen als im Paket, alle Stufen), brechen sie vor dem Lauf ab
  for (const f of ["ueberlauf.mjs", "pruefung.mjs"]) {
    const c = code(src(f));
    assert.match(c, /const KL = packById\("klang"\);/, f);
    assert.match(c, /const KL_VZ = KL\.levels\.filter\(\(l\) => KLANG_MIT_VZ\.includes\(l\.no\)\);/, f);
    assert.match(c, /if \(KL_VZ\.length !== KLANG_MIT_VZ\.length \|\| !KL_VZ\.length \|\| KL_VZ\.length >= KL\.levels\.length\) throw new Error\(/, f);
    assert.match(c, /import \{ KLANG_MIT_VZ, [^}]*\} from "\.\.\/\.\.\/src\/packs\/klang-kern\.js";/, f);
    // Prüfung AP 6a (Fable, C3): Abbruch, wenn eine Stufe aus KL_VZ keinen Untertitel als Funktion hat (in ueberlauf.mjs
    // über VZ_LEVELS, das KL_VZ enthält)
    if (f === "pruefung.mjs") assert.match(c, /for \(const l of KL_VZ\) if \(typeof l\.subtitle !== "function"\) throw new Error\(/, f);
    else assert.match(c, /for \(const l of VZ_LEVELS\) if \(typeof l\.subtitle !== "function"\) throw new Error\(/, f);
  }
});

test("KLANG_MIT_VZ nennt genau die Stufen von „Hören 2“, deren Vorrat von vz abhängt; statKeys bei vz 7 umfassen die jeder Auswahl; Lerntafeln mit data-kl-board", () => {
  const KL = packById("klang");
  // abhängig = bei vz 2 und 7 andere Einträge (gemessen aus vorrat); genau diese Stufen nennt KLANG_MIT_VZ, und genau
  // sie haben einen Untertitel als Funktion
  const ab = KL.levels.filter((l) => klangVorrat(l.no, 2).map((it) => it.key).join() !== klangVorrat(l.no, 7).map((it) => it.key).join());
  assert.deepEqual(ab.map((l) => l.no), [...KLANG_MIT_VZ]);
  assert.deepEqual(KL.levels.filter((l) => typeof l.subtitle === "function").map((l) => l.no), [...KLANG_MIT_VZ]);
  assert.ok(KLANG_MIT_VZ.length > 0 && KLANG_MIT_VZ.length < KL.levels.length);
  // alle Stufen sind Hörstufen (die Runde „Wiederholen“ in ueberlauf.mjs nimmt Hörstufen über level.hear)
  assert.ok(KL.levels.every((l) => l.hear));
  // klangStatKeys (für „Schwache Stellen“ in ueberlauf.mjs): jeder einmal, keiner wie bei „Hören“ oder der Kadenz, und
  // jede Auswahl vz ergibt nur Einträge, die darin stehen
  const keys = klangStatKeys();
  assert.ok(keys.length > 0);
  assert.equal(new Set(keys).size, keys.length);
  assert.ok(keys.every((k) => !alleStatKeys().includes(k) && !kadenzStatKeys().includes(k)));
  for (const vz of VZ_WERTE) for (const l of KL.levels) for (const it of klangVorrat(l.no, vz)) {
    assert.ok(keys.includes(klangStatOf(l.no, it)), `${l.id} vz ${vz}: ${klangStatOf(l.no, it)} fehlt`);
  }
  // Reiter „Hören 2“: so viele data-kl-board wie Tafeln mit Vorführung (ueberlauf.mjs zählt sie in der Seite), keine
  // Tafel der Intervalle
  const n = klangBoards().filter((b) => b.mount).length;
  assert.ok(n > 0);
  for (const clef of ["treble", "bass", null]) {
    const html = learnCardsHtml(PACKS, clef, { state: { klasse: { jahrgang: 13, zweig: "mug", dran: dranFor(13, "mug"), vz: 7 } } }, KL.id);
    assert.equal((html.match(/data-kl-board="/g) || []).length, n, String(clef));
    assert.doesNotMatch(html, /data-demo-board/);
  }
});

test("ueberlauf.mjs: Stufen 5–8 von „Hören 2“ mit vz 2 und 7 (Aufgabe aus dem Vorrat), Startkarten im ersten Bildschirm, Lerntafeln, Jahrgang über „dran“, jeder statKey einzeln", () => {
  const u = code(src("ueberlauf.mjs"));
  assert.match(u, /import \{ KLANG_MIT_VZ, vorrat as klangVorrat, alleStatKeys as klangStatKeys \} from "\.\.\/\.\.\/src\/packs\/klang-kern\.js";/);
  assert.match(u, /const KL_KEYS = \(l, vz\) => new Set\(klangVorrat\(l\.no, vz\)\.map\(\(it\) => it\.key\)\);/);
  assert.match(u, /else if \(KL_VZ\.includes\(l\)\) \{ if \(!it \|\| !KL_KEYS\(l, vz\)\.has\(it\.key\)\) errs\.push\(/);
  // Lerntafeln: Zahl aus boards() (mit Vorführung), in der Seite gezählt, keine data-demo-board; der Reiter muss da sein
  assert.match(u, /const KL_TAFELN = klangBoards\(\)\.filter\(\(b\) => b\.mount\)\.length;/);
  // Prüfung AP 6a (Fable, C2): Abbruch vor dem Lauf, wenn es keine Lerntafel mit Vorführung gibt
  assert.match(u, /const KL_TAFELN = [^\n]*\nif \(!KL_TAFELN\) throw new Error\(/);
  assert.match(u, /if \(t === KL\.id\) \{/);
  assert.match(u, /if \(n\.kl !== KL_TAFELN \|\| n\.iv\) errs\.push\(/);
  assert.match(u, /if \(!ltabs\.includes\(KL\.id\)\) errs\.push\(/);
  // „Schwache Stellen“: Einträge von „Hören 2“ nicht leer und keiner wie bei „Hören“ oder der Kadenz
  assert.match(u, /const klKeys = klangStatKeys\(\);\n\s*if \(!klKeys\.length \|\| klKeys\.some\(\(k\) => keys\.includes\(k\) \|\| kdKeys\.includes\(k\)\)\) errs\.push\(/);
  // die Runde „Wiederholen“ mit Hörstufen nimmt ihre Stufen über level.hear (aus PACKS), wie seit Welle 14
  assert.match(u, /filter\(\(l\) => l\.hear && inBox\(l\)\)\.slice\(0, 2\)/);
});

test("pruefung.mjs: Szene „hoeren2“ am Ende – jede Stufe aus PACKS, 5–8 mit vz 2, 4, 7, je Schritt ein Bild vor und nach der Antwort, Aufgaben aus dem Vorrat", () => {
  const p = code(src("pruefung.mjs"));
  // geändert (Welle Liedanfänge, AP 5): „hoeren2“ ist nicht mehr die letzte Szene, direkt nach ihr kommt „lieder“ (neue
  // Szenen am Ende, PLAN Welle „Liedanfänge“, Abschnitt 11, AP 5); die Szene endet deshalb vor „lieder“ statt vor „];“ –
  // verlangt wird weiter, dass keine andere Szene dazwischen steht (wie beim Test der Szene „kadenz“ seit Welle „Hören 2“)
  const start = p.indexOf('["hoeren2", async'), ende = p.indexOf('\n  ["lieder", async', start);
  assert.ok(start > p.indexOf('["kadenz", async') && start > 0, "Szene „hoeren2“ nach „kadenz“");
  assert.ok(ende > start, "Szene „hoeren2“ ohne Ende (vor „lieder“)");
  assert.doesNotMatch(p.slice(start + 1, ende), /\n  \["[a-z0-9-]+", async/, "keine Szene zwischen „hoeren2“ und „lieder“");
  const sc = p.slice(start, ende);
  // Stufen ohne Tonarten-Auswahl einmal, die aus KLANG_MIT_VZ mit jedem Wert aus VZ_PROBE, mit Ton
  assert.match(sc, /for \(const l of KL\.levels\.filter\(\(x\) => !KL_VZ\.includes\(x\)\)\) await klangScenes\(pg, shot, l, \{ pre: "hoeren2-", pruefe: pruefer\(pg, l, VZ_STANDARD\) \}\);/);
  assert.match(sc, /for \(const vz of VZ_PROBE\) \{\n\s*const st = \{ \.\.\.withKlasse\(OFFEN, 13, "mug", vz\), muted: false \};/);
  assert.match(sc, /for \(const l of KL_VZ\) \{/);
  assert.match(sc, /await klangScenes\(pg, shot, l, \{ pre: `hoeren2-vz-\$\{vz\}-`, zusatz: `, Tonarten bis \$\{vz\} Vorzeichen \(„\$\{sub\}“\)`, pruefe: pruefer\(pg, l, vz\) \}\);/);
  assert.equal((sc.match(/muted: false/g) || []).length, 2, "beide Stände mit Ton");
  // Aufgabe aus dem Vorrat bei vz
  assert.match(sc, /const keys = new Set\(klangVorrat\(l\.no, vz\)\.map\(\(it\) => it\.key\)\);/);
  assert.match(sc, /if \(!keys\.has\(key\)\) errors\.push\(/);
  // Untertitel vor den Bildern auf der Startseite gesucht
  assert.match(sc, /if \(!sub \|\| !zeile\.includes\(sub\)\) errors\.push\(/);
  assert.ok(sc.indexOf("zeile.includes(sub)") < sc.indexOf("await klangScenes(pg, shot, l, { pre: `hoeren2-vz-"));
  // die Hörprobe hat Klangfolgen gezählt
  assert.match(sc, /if \(HOERPROBE_STAND\.folgen === folgen0\) errors\.push\(/);
  // je Schritt ein Bild vor (before, nach Hörsperre und Hörprobe) und nach der Antwort (after)
  const ss = p.slice(p.indexOf("async function stepShots("), p.indexOf("\n}\n", p.indexOf("async function stepShots(")));
  assert.match(ss, /return answerQuestion\(pg, right, async \(label, s\) => \{\n\s*await shot\(pg, `\$\{id\}-\$\{art\}-schritt-\$\{s \+ 1\}-nach`/);
  assert.match(ss, /\}, errors, async \(s, want\) => \{\n\s*await shot\(pg, `\$\{id\}-\$\{art\}-schritt-\$\{s \+ 1\}-vor`/);
  assert.match(ss, /if \(want\) await hold\(pg\);/);
  assert.match(ss, /await release\(pg\);/);
  // klangScenes: zwei Aufgaben (ganz richtig, dann daneben bzw. Teilerfolg), pruefe je Aufgabe, Vorführung bei Hilfen
  const ks = p.slice(p.indexOf("async function klangScenes("), p.indexOf("\n}\n", p.indexOf("async function klangScenes(")));
  assert.match(ks, /await startRound\(pg\); await openHelps\(pg\);\n\s*await pruefe\(1\);\n\s*await stepShots\(pg, shot, true, id, t, "richtig"\);/);
  assert.match(ks, /await goOn\(pg\); await openHelps\(pg\);\n\s*await pruefe\(2\);/);
  assert.match(ks, /await stepShots\(pg, shot, two \? \[false, true\] : false, id, t, two \? "teilerfolg" : "daneben"\);/);
  assert.match(ks, /if \(hasHelps\(l\) && \(await vis\(pg, "#pHelpsBody \[data-demo-btn\]"\)\)\) await demoFrames\(/);
  // Abbruch, wenn eine Stufe des Pakets keine Hörstufe ist (die Szene braucht Ton und Hörprobe)
  assert.match(p, /for \(const l of KL\.levels\) if \(!l\.hear\) throw new Error\(/);
});

test("vorschlag.mjs: Abbruch vor dem Lauf, wenn STOFF_IDS nicht die Stufen ohne Hilfen aus PACKS sind (45)", () => {
  const v = code(src("vorschlag.mjs"));
  assert.match(v, /const KASTEN_IDS = PACKS\.flatMap\(\(p\) => p\.levels\.filter\(inBox\)\.map\(\(l\) => l\.id\)\);/);
  assert.match(v, /if \(STOFF_IDS\.join\(\) !== KASTEN_IDS\.join\(\)\) throw new Error\(/);
  // aus dem Code nachgezählt (PLAN AP 6a: „45 Stufen“)
  assert.equal(PACKS.flatMap((p) => p.levels.filter(inBox)).length, 45);
});

test("screenshots.mjs: Bilder „Start“ und „Lernen“ prüfen Pakete bzw. Reiter aus dem Code vor dem Bild", () => {
  const c = code(src("screenshots.mjs"));
  assert.match(c, /import \{ LEARN_TABS \} from "\.\.\/\.\.\/src\/views\/learn\.js";/);
  assert.match(c, /\{ name: "start", view: "home", after: liste\("Pakete der Startseite", "#levelList details\.pack\[data-pack\]", "data-pack", PACKS\.map\(\(p\) => p\.id\), true\) \},/);
  assert.match(c, /\{ name: "lernen", view: "learn", after: liste\("Reiter in „Lernen“", "#lTabs \[role=tab\]", "data-tab", LEARN_TABS\.map\(\(t\) => t\.id\)\) \},/);
  assert.match(c, /if \(ist\.join\(\) !== soll\.join\(\)\) throw new Error\(/);
  // Pakete: jedes mindestens einmal (mit Jahrgang in mehreren Abschnitten), kein fremdes; Reiter: genau in Reihenfolge
  assert.match(c, /const ist = jedes \? soll\.filter\(\(id\) => r\.ids\.includes\(id\)\)\.concat\(r\.ids\.filter\(\(id\) => !soll\.includes\(id\)\)\) : r\.ids;/);
  // die Liste wird geprüft, bevor das Bild entsteht (after vor screenshot)
  assert.ok(c.indexOf("if (shot.after) await shot.after(page);") < c.indexOf("await page.screenshot("));
});

// Welle Hören 2, AP 6a: Klangfolgen vor der Antwort (q.hearChords) prüft HOERCHECK über hearEvents und zählt sie
const FOLGE_LEVELS = HEAR_LEVELS.filter((l) => Array.from({ length: 10 }, () => l.question(null)).some((q) => engineMod.hearChordsOf(q, 0).length));
test("Hörprobe: HOERCHECK – Klangfolgen vor der Antwort (Stufen mit q.hearChords aus PACKS) geprüft und als folge gemeldet, andere nicht", async () => {
  assert.deepEqual(FOLGE_LEVELS.map((l) => l.id), packById("klang").levels.filter((l) => KLANG_MIT_VZ.includes(l.no)).map((l) => l.id));
  await probe(async ({ set, tick }) => {
    for (const l of FOLGE_LEVELS) {
      const q = l.question(null);
      set(q, l);
      audioMod.schedule(engineMod.hearEvents(q, 0)); await tick();
      const r = await HOERCHECK(["vor", 0]);
      assert.deepEqual(r.errs, [], l.id); assert.equal(r.n, 1); assert.equal(r.folge, true, l.id);
      assert.equal(r.tones, engineMod.hearChordsOf(q, 0).flat().length, l.id);
      // fehlt die Folge: gemeldet (die erwartete Folge zählt als geprüft)
      const r2 = await HOERCHECK(["vor", 0]);
      assert.match(r2.errs.join(), /0 Planungen statt 1/, l.id); assert.equal(r2.folge, true, l.id);
      // nach der Antwort zählt keine Folge
      const last = q.steps ? q.steps.length - 1 : 0;
      audioMod.schedule(engineMod.hearEvents(q, last, { play: true })); await tick();
      assert.equal((await HOERCHECK(["nach", last])).folge, false, l.id);
      // Ton aus: nichts erwartet, keine Folge
      audioMod.setMuted(true);
      assert.equal((await HOERCHECK(["vor", 0])).folge, false, l.id);
      audioMod.setMuted(false);
    }
    // Hörstufe ohne Klangfolge (Hören): keine Folge
    const h = HEAR_LEVELS.find((l) => !FOLGE_LEVELS.includes(l)), q = h.question(null); set(q, h);
    audioMod.schedule(engineMod.hearEvents(q, 0)); await tick();
    const r = await HOERCHECK(["vor", 0]);
    assert.deepEqual(r.errs, []); assert.equal(r.folge, false);
  });
  assert.equal(typeof HOERPROBE_STAND.folgen, "number");
  assert.match(hoerprobeText(), /^Hörprobe: \d+ Klänge vor der Antwort \(davon \d+ Klangfolgen\)/);
  // hoerCheck zählt folge in HOERPROBE_STAND.folgen
  assert.match(code(src("spiel.mjs")), /if \(r\.folge\) HOERPROBE_STAND\.folgen\+\+;/);
});

/* ---------- Welle „Liedanfänge“, AP 5: liederProbe, liederDiff, Szenen in ueberlauf.mjs und pruefung.mjs ---------- */

import { liederProbe, liederDiff, LIED_PROBE_TEXTE, OHNE_UMBRUCH } from "../docs/screens/spiel.mjs";
import { PLAETZE, LIEDER, LIED_MAX, LIED_JE_PLATZ, liederVon, eigeneOf, meldungEigen, MELDUNG_EIGEN } from "../src/lieder.js";
import { LIED_STUFEN, liedBlock, tafelHtml, TEXTE as LIED_TEXTE } from "../src/packs/hoeren-lieder.js";
import { standOk } from "../src/sicherung.js";

// Text eines HTML-Stücks wie textContent (Tags weg, die fünf Maskierungen von esc zurück)
const textOf = (html) => html.replace(/<[^>]*>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const zahlIn = (html, re) => (html.match(re) || []).length;
// Ansicht wie LIEDER_VIEW, aus dem HTML der App gezählt (Tafel bzw. Block)
const tafelSicht = (html) => ({
  tafel: html.includes("data-lied-tafel"), plaetze: zahlIn(html, /data-lied-platz="/g), felder: zahlIn(html, /data-lied-feld /g),
  eigene: zahlIn(html, /class="lied-eigen-text"/g), lieder: zahlIn(html, /class="lied-zeile"/g), leer: zahlIn(html, /class="lied-leer"/g),
  weiterOffen: true, tafelText: textOf(html), block: null, zeilen: 0, blockEigen: 0, blockText: "",
});
const blockSicht = (html, no) => ({
  tafel: false, plaetze: 0, felder: 0, eigene: 0, lieder: 0, leer: 0, weiterOffen: false, tafelText: "",
  block: html ? String(no) : null, zeilen: zahlIn(html, /class="lied-block-zeile"/g), blockEigen: zahlIn(html, /class="lied-block-eigen"/g), blockText: textOf(html),
});

test("Liedanfänge: liederProbe – Stände aus fresh() über fuegeHinzu, Stufen aus PACKS über LIED_STUFEN mit Hilfen, längste Titel aus LIEDER", () => {
  const P = liederProbe();
  // Stufen: im Paket „Hören“ die Stufen mit den Nummern aus LIED_STUFEN, alle mit Hilfen
  const hoeren = PACKS.find((p) => p.levels.some((l) => l.id === P.stufen[0]));
  assert.deepEqual(P.stufen, LIED_STUFEN.map((no) => hoeren.levels.find((l) => l.no === no).id));
  for (const id of P.stufen) assert.ok(hasHelps(LEVELS[id]), id);
  assert.ok(P.stufen.length >= 2);
  // leer: fresh() ohne Feld lieder; voll: jeder Platz LIED_JE_PLATZ Texte aus LIED_MAX Zeichen, einer ohne Leerzeichen,
  // und der volle Stand ist ein Stand, wie ihn eine Sicherung annimmt
  assert.ok(!("lieder" in P.leer));
  assert.deepEqual(Object.keys(P.voll.lieder).sort(), PLAETZE.map((p) => p.id).sort());
  for (const p of PLAETZE) {
    const e = eigeneOf(P.voll, p.id);
    assert.deepEqual([...e], [...LIED_PROBE_TEXTE], p.id);
  }
  assert.ok(LIED_PROBE_TEXTE.length === LIED_JE_PLATZ && LIED_PROBE_TEXTE.every((t) => t.length === LIED_MAX && t === t.trim()));
  // Prüfung Fable AP 5, B1: ein Text ohne jede Stelle zum Umbrechen (kein Leerraum, kein Binde-/Gedankenstrich, kein
  // Schrägstrich) – geändert (Welle Liedanfänge, AP 5, Nacharbeit): vorher nur „ohne Leerzeichen“ (\s)
  assert.ok(LIED_PROBE_TEXTE.some((t) => !/[\s\-\u2010-\u2015\/]/.test(t)));
  assert.equal(OHNE_UMBRUCH(LIED_PROBE_TEXTE[0]), true);
  for (const t of ["a-b", "a b", "a/b", "a\u2011b", "a\u2013b"]) assert.equal(OHNE_UMBRUCH(t), false, t);
  assert.ok(standOk(P.voll) && standOk(P.leer));
  for (const s of [P.leer, P.voll]) for (const id of P.stufen) assert.ok(isUnlocked(s, hoeren, id), id);
  // längste Titel: Tafel aus LIEDER, Block aus den Titeln, die liedBlock wirklich zeigt
  const max = Math.max(...LIEDER.map((l) => l.titel.length));
  assert.equal(P.tafelTitel.length, max);
  assert.deepEqual(P.tafelLaengste, LIEDER.filter((l) => l.titel.length === max).map((l) => l.titel));
  const imBlock = LIEDER.filter((l) => P.stufen.some((id) => textOf(liedBlock(LEVELS[id].no, undefined, P.leer)).includes(l.titel)));
  assert.equal(P.blockTitel.length, Math.max(...imBlock.map((l) => l.titel.length)));
  assert.ok(imBlock.some((l) => l.titel === P.blockTitel));
  for (const id of P.stufen) assert.deepEqual(P.expect.block[id].titel.filter((t) => !textOf(liedBlock(LEVELS[id].no, undefined, P.leer)).includes(t)), [], id);
  // Erwartungen aus dem Code
  assert.equal(P.expect.plaetze, PLAETZE.length);
  assert.equal(P.expect.lieder, LIEDER.length);
  assert.equal(P.expect.leerePlaetze, PLAETZE.filter((p) => !liederVon(p.id).length).length);
  assert.equal(P.expect.eigene, PLAETZE.length * LIED_JE_PLATZ);
  assert.equal(P.expect.voll, meldungEigen({ ok: false, grund: "voll" }));
  assert.equal(P.expect.voll, MELDUNG_EIGEN.voll);
  assert.equal(P.expect.speicher, LIED_TEXTE.speicherGeraet);
});

test("Liedanfänge: liederDiff – Tafel und Block aus dem HTML der App ohne Fehler; jede einzelne Abweichung wird gemeldet", () => {
  const P = liederProbe(), X = P.expect;
  for (const [voll, st] of [[false, P.leer], [true, P.voll]]) {
    const sicht = tafelSicht(tafelHtml(st));
    assert.deepEqual(liederDiff({ ort: "tafel", voll }, sicht, X, P.tafelTitel), [], `Tafel ${voll}`);
    for (const id of P.stufen) {
      const b = blockSicht(liedBlock(LEVELS[id].no, undefined, st), LEVELS[id].no);
      assert.deepEqual(liederDiff({ ort: "block", stufe: id, voll }, b, X, P.blockTitel), [], `${id} ${voll}`);
      // falscher Stand: der Block mit bzw. ohne eigene Beispiele
      assert.ok(liederDiff({ ort: "block", stufe: id, voll: !voll }, b, X, P.blockTitel).length, `${id} ${voll} falscher Stand`);
      for (const [k, v] of [["block", null], ["zeilen", b.zeilen - 1], ["blockText", b.blockText.replace(X.block[id].titel[0], "")]]) {
        assert.ok(liederDiff({ ort: "block", stufe: id, voll }, { ...b, [k]: v }, X, P.blockTitel).length, `${id} ${k}`);
      }
    }
    assert.ok(liederDiff({ ort: "tafel", voll: !voll }, sicht, X, P.tafelTitel).length, `Tafel ${voll} falscher Stand`);
    for (const [k, v] of [["tafel", false], ["plaetze", sicht.plaetze - 1], ["felder", 0], ["lieder", sicht.lieder + 1], ["leer", sicht.leer - 1],
      ["eigene", sicht.eigene + 1], ["tafelText", sicht.tafelText.replace(P.tafelTitel, "")], ["tafelText", sicht.tafelText.replace(X.speicher, "")]]) {
      assert.ok(liederDiff({ ort: "tafel", voll }, { ...sicht, [k]: v }, X, P.tafelTitel).length, `Tafel ${voll} ${k}`);
    }
  }
});

test("Skripte: Liedanfänge in ueberlauf (liederStates, NUR_LIEDER) und pruefung (Szene „lieder“ am Ende); Stufen nur über LIED_STUFEN", () => {
  const u = code(src("ueberlauf.mjs")), p = code(src("pruefung.mjs")), s = code(src("spiel.mjs"));
  // Probe vor dem Lauf (bricht ab, wenn die Stufen keine Hilfen haben)
  assert.match(u, /^const LIED_PROBE = liederProbe\(\);$/m);
  assert.match(p, /^const LIED_PROBE = liederProbe\(\);$/m);
  assert.match(s, /if \(!hasHelps\(l\)\) throw new Error/);
  // Gegenprobe N2 der Nacharbeit (blieb grün): der Abbruch verlangt je Platz einen Text ohne Stelle zum Umbrechen
  assert.match(s, /if \(e\.length !== LIED_JE_PLATZ \|\| e\.some\(\(t\) => t\.length !== LIED_MAX\) \|\| !e\.some\(OHNE_UMBRUCH\)\) \{\n\s*throw new Error\(/);
  assert.match(s, /const stufen = LIED_STUFEN\.map\(/);
  // ueberlauf: eigene Zustände je Breite, mit Vergleich, <details> offen, Feld mit Meldung, Hilfen je Stufe der Probe
  assert.match(u, /async function liederStates\(browser, width, scheme\)/);
  assert.match(u, /const ls = await liederStates\(browser, width, scheme\);/);
  assert.match(u, /liederDiff\(\{ \.\.\.want, voll \}, await pg\.evaluate\(LIEDER_VIEW\), P\.expect, titel\)/);
  assert.match(u, /for \(const lid of P\.stufen\)/);
  assert.match(u, /details\.lied-weiter/);
  assert.match(u, /\[\["leer", P\.leer\], \["voll", P\.voll\]\]/);
  // Prüfung Fable AP 5, C3: Feld mit „Hinzufügen“ und Meldung geprüft, Platz aus PLAETZE (nicht über seine Lage im DOM)
  const ls = u.slice(u.indexOf("async function liederStates"), u.indexOf("\nconst browser"));
  assert.match(ls, /const platz = pg\.locator\(`#view-learn \[data-lied-platz="\$\{PLAETZE\[PLAETZE\.length - 1\]\.id\}"\]`\);/);
  assert.match(ls, /await platz\.locator\("\[data-lied-dazu\]"\)\.click\(\);/);
  assert.match(ls, /if \(msg !== P\.expect\.voll\) errs\.push\(/);
  assert.doesNotMatch(ls, /\.last\(\)|\.first\(\)|\.nth\(/);
  // pruefung: Szene „lieder“ als letzte, mit Vergleich vor jedem Bild
  const szenen = [...p.matchAll(/^ {2}\["([a-z0-9-]+)", async/gm)].map((m) => m[1]);
  assert.equal(szenen[szenen.length - 1], "lieder", szenen.join());
  const lied = p.slice(p.indexOf('["lieder", async'));
  assert.match(lied, /liederDiff\(\{ \.\.\.want, voll \}, await pg\.evaluate\(LIEDER_VIEW\), P\.expect, titel\)/);
  assert.match(lied, /for \(const lid of P\.stufen\)/);
  assert.match(lied, /\[\["leer", P\.leer\], \["voll", P\.voll\]\]/);
  assert.equal((lied.match(/await loc\.locator\("\[data-lied-dazu\]"\)\.click\(\);/g) || []).length, 2, "„Hinzufügen“ am leeren und am vollen Platz");
  assert.match(lied, /if \(msg !== soll\) errors\.push\(/);
  assert.match(lied, /if \(msg !== P\.expect\.voll\) errors\.push\(/);
  assert.match(lied, /const platz = PLAETZE\.find\(\(p\) => !liederVon\(p\.id\)\.length\);/);
  assert.match(lied, /const platz = PLAETZE\[PLAETZE\.length - 1\];/);
  // keine Stufe von „Hören“ und kein Platz von Hand (Plätze aus PLAETZE, Stufen aus der Probe)
  for (const [f, c] of [["ueberlauf.mjs", u.slice(u.indexOf("async function liederStates"))], ["pruefung.mjs", lied], ["spiel.mjs", s.slice(s.indexOf("export function liederProbe"))]]) {
    assert.doesNotMatch(c, /["'`]hoeren-\d/, `${f}: Stufe von „Hören“ von Hand`);
    assert.doesNotMatch(c, /["'`](?:[1-9]|1[0-2])-(?:auf|ab)["'`]/, `${f}: Platz von Hand`);
  }
});

test("Korrektur-AP (K4): ueberlauf und pruefung prüfen am vollen Platz „Eigenes Beispiel“ ohne Feld mit Meldung „voll“, dann Entfernen, ein neuer Text, ein vierter mit Enter", () => {
  const P = liederProbe();
  assert.equal(P.expect.nachEntfernen, MELDUNG_EIGEN.gespeichert);
  assert.equal(P.expect.voll, MELDUNG_EIGEN.voll);
  const u = code(src("ueberlauf.mjs")), p = code(src("pruefung.mjs"));
  const ls = u.slice(u.indexOf("async function liederStates"), u.indexOf("\nconst browser"));
  const lied = p.slice(p.indexOf('["lieder", async'));
  for (const [teil, loc] of [[ls, "platz"], [lied, "loc"]]) {
    const auf = teil.indexOf(`await ${loc}.locator("[data-lied-auf]").click();`, teil.indexOf("if (voll)") >= 0 ? teil.indexOf("if (voll)") : teil.indexOf("} else {"));
    const sichtbar = teil.indexOf(`await ${loc}.locator("[data-lied-feld]").isVisible()`, auf);
    const weg = teil.indexOf(`await ${loc}.locator('[data-lied-weg="0"]').click();`, sichtbar);
    const enter = teil.indexOf(`await ${loc}.locator("[data-lied-feld]").press("Enter");`, weg);
    assert.ok(auf > 0 && sichtbar > auf && weg > sichtbar && enter > weg, loc);
  }
});
