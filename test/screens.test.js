// Bausteine der Browser-Skripte (docs/screens/spiel.mjs) ohne Browser, und die Regel aus CLAUDE.md für die Skripte:
// Stufen des Pakets „Dreiklänge“ kommen aus den Listen im Code (PACKS, RENAMED_AKKORDE), nie als hingeschriebene ID
// (Welle 13, Schritt 7).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { want, renamed, LEVELS, PACK_OF, packById, VZ_PROBE } from "../docs/screens/spiel.mjs";
import { PACKS } from "../src/packs/index.js";
import { RENAMED_AKKORDE, RENAMED_NOTEN } from "../src/store.js";
import { VZ_WERTE, VZ_STANDARD } from "../src/klasse.js";
import { inBox, needsOf } from "../src/repeat.js";
import { usesNames, hasHelps } from "../src/engine.js";

const SCRIPTS = ["ueberlauf.mjs", "pruefung.mjs", "uhr40.mjs", "screenshots.mjs", "spiel.mjs"];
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
  assert.match(u, /const START_CARDS = \[[^\]]*DK_CARD,\s*\.\.\.DK\.levels\.filter\(hasHelps\)\.map\(\(l\) => l\.id\)\];/);
  assert.match(u, /const FIRST_SCREEN = \[[^\]]*\.\.\.DK\.levels\.map\(\(l\) => l\.id\)\];/);
  // pruefung.mjs schreibt nach /tmp/notenheld-pruefung-w13/
  assert.match(src("pruefung.mjs"), /process\.env\.OUT \|\| "\/tmp\/notenheld-pruefung-w13\/"/);
});
