// Welle 13, Schritt 1 und 2: Umstellung „Dreiklänge und Quintenzirkel“ (akkorde-1 … -6) auf „Dreiklänge“ (dreiklang-1 …
// -16) – migrateDreiklang, PLAN Welle 13, Abschnitt 10. Seit Schritt 2 eingeschaltet (migrateAll, fresh()) und gegen das
// echte Paket getestet (alter Aufbau weiter als Stummel mit 6 Stufen der Reihe nach); unten dazu load mit PACKS und
// Zusage 6. Jede Zusage über alle Zustände, nicht über Beispiele, und
// jede mit einer Gegenprobe: Eine absichtlich geschwächte Umstellung (bzw. setKlasse) muss die Prüfung scheitern lassen.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  fresh, migrateV1, isUnlocked, migrateIntervalle, migrateTonleitern, migrateNotenwerte, migrateNoten, migrateWiederholen,
  migrateKlasseOffen, migrateDreiklang, migrateSchritte, MIGRATION_DREIKLANG, MIGRATION_SCHRITTE, RENAMED_AKKORDE, ENTFALLEN_AKKORDE, DRAN_AKKORDE,
  ALTE_VOREINSTELLUNG_AKKORDE, NEUE_VOREINSTELLUNG_DREIKLANG, MIGRATION_INTERVALLE, MIGRATION_TONLEITERN,
  MIGRATION_NOTENWERTE, MIGRATION_NOTEN, MIGRATION_WIEDERHOLEN, RENAMED_NOTEN, addDays, setKlasse, clearKlasse,
  klasseOffenBis,
} from "../src/store.js";
import { JAHRGAENGE, dranFor, VZ_WERTE, vzOf } from "../src/klasse.js";
import { boxIds, inBox, due, reviewPlan, afterRound } from "../src/repeat.js";
import dreiklang from "../src/packs/dreiklang.js";
import { PACKS } from "../src/packs/index.js";
import { makeRound } from "../src/engine.js";
import { sections } from "../src/klasse.js";
import { load, KEY_V2, recordRound, migrateAll } from "../src/store.js";

const OLD = { id: "akkorde", levels: Array.from({ length: 6 }, (_, i) => ({ id: `akkorde-${i + 1}`, no: i + 1 })) };
// Seit Schritt 2 das echte Paket (in Schritt 1 ein Stummel mit 16 Stufen der Reihe nach, Hilfen in den ungeraden; der
// Test „Stummel = Paket“ unten hält fest, dass das echte Paket genau so aufgebaut ist)
const STUMMEL = {
  id: "dreiklang",
  levels: Array.from({ length: 16 }, (_, i) => ({ id: `dreiklang-${i + 1}`, no: i + 1, ...((i + 1) % 2 ? { helps: ["tabelle"] } : {}) })),
};
const NEW = dreiklang;
const NEW_IDS = new Set(NEW.levels.map((l) => l.id));
const NEW_BOX = boxIds([NEW]);
const OLD_IDS = OLD.levels.map((l) => l.id);
const BLEIBT = OLD_IDS.filter((id) => !ENTFALLEN_AKKORDE.includes(id)); // alt 1, 2, 3, 4, 6
const HEUTE = "2026-11-27";
const ZWEIGE = [null, "mug"];
const nr = (id) => Number(String(id).split("-").pop());
const isAlt = (id) => /^akkorde-\d+$/.test(id);
const isNeu = (id) => /^dreiklang-\d+$/.test(id);
const clone = (x) => structuredClone(x);

// Stand vor Welle 13: alle Marker außer "dreiklang-neu" (ab Schritt 2 trägt fresh() ihn; hier vorsorglich entfernt)
function oldState(extra = {}) {
  const s = Object.assign(fresh(), extra);
  s.migrated = (extra.migrated || fresh().migrated).filter((m) => m !== MIGRATION_DREIKLANG);
  return s;
}
// Frischer Stand, wie ihn fresh() ab Schritt 2 liefert (mit dem Marker)
const frischNeu = () => { const s = fresh(); if (!s.migrated.includes(MIGRATION_DREIKLANG)) s.migrated = [...s.migrated, MIGRATION_DREIKLANG]; return s; };

// Fortschritt aus einer Zahl zur Basis 3: je alte Stufe 0 = nie gespielt, 1 = gespielt mit 5, 2 = gespielt mit 8. Jeder
// Eintrag trägt alle Felder (stars, best, played, last, day), damit man sieht, dass er als Ganzes wandert.
function levelsOf(code) {
  const levels = {};
  for (let i = 0; i < 6; i++) {
    const d = Math.floor(code / 3 ** i) % 3;
    if (d === 0) continue;
    const best = d === 1 ? 5 : 8;
    levels[`akkorde-${i + 1}`] = { stars: d, best, played: i + 2, last: best - 1, day: addDays(HEUTE, -i) };
  }
  // andere Pakete bleiben, wie sie sind
  levels["noten-15"] = { stars: 3, best: 10, played: 4 };
  levels["tonleitern-9"] = { stars: 1, best: 6, played: 1 };
  return levels;
}
const ALLE = Array.from({ length: 3 ** 6 }, (_, c) => c);

// Jahrgänge: keiner oder 5 … 13 × Zweig, mit der alten Voreinstellung für „Dreiklänge und Quintenzirkel“
const JAHRGANG_FAELLE = [null, ...JAHRGAENGE.flatMap((j) => ZWEIGE.map((zweig) => ({ jahrgang: j, zweig })))];
const alteKlasse = (f) => (f ? { jahrgang: f.jahrgang, zweig: f.zweig, dran: { noten: 15, intervalle: 4, akkorde: ALTE_VOREINSTELLUNG_AKKORDE(f.jahrgang) } } : null);

// Geschwächte Umstellungen für die Gegenproben (jede verletzt genau eine Zusage)
const geschwaecht = {
  // Zusage 1: alt 3 landet auf der Stufe mit Hilfen davor (dreiklang-7 statt -8)
  falscheStufe: (s) => { const r = migrateDreiklang(s); if (s.levels["dreiklang-8"]) { s.levels["dreiklang-7"] = s.levels["dreiklang-8"]; delete s.levels["dreiklang-8"]; } return r; },
  // Zusage 1: Sterne halbiert
  sterneWeg: (s) => { const r = migrateDreiklang(s); for (const e of Object.values(s.levels)) if (e.stars === 2) e.stars = 1; return r; },
  // Zusage 2: ohne Merker offen
  ohneMerker: (s) => { const r = migrateDreiklang(s); for (const [id, e] of Object.entries(s.levels)) if (e.offen) delete s.levels[id]; return r; },
  // Zusage 2/4: Marke ohne DRAN_AKKORDE umgerechnet (gleiche Zahl unter neuem Schlüssel)
  markeWoertlich: (s) => { const m = clone(s.klasseOffen); const r = migrateDreiklang(s); if (m && Number.isInteger(m.akkorde)) s.klasseOffen.dreiklang = m.akkorde; return r; },
  // Zusage 3: Karteikasten-Eintrag von alt 3 auf die Stufe mit Hilfen davor
  kastenFalsch: (s) => { const r = migrateDreiklang(s); if (s.rep && s.rep["dreiklang-8"]) { s.rep["dreiklang-7"] = s.rep["dreiklang-8"]; delete s.rep["dreiklang-8"]; } return r; },
  // Zusage 3: basicsOk bleibt unter den alten IDs
  basicsOkAlt: (s) => { const b = clone(s.basicsOk); const r = migrateDreiklang(s); s.basicsOk = b; return r; },
  // Zusage 4: ohne die Ausnahme „alte Voreinstellung → neue Voreinstellung“
  ohneAusnahme: (s) => { const k = clone(s.klasse); const r = migrateDreiklang(s); if (k && k.dran && k.dran.akkorde === 6) s.klasse.dran.dreiklang = DRAN_AKKORDE[6]; return r; },
  // Zusage 4: Schlüssel akkorde bleibt zusätzlich stehen
  schluesselBleibt: (s) => { const k = clone(s.klasse); const r = migrateDreiklang(s); if (k && k.dran && "akkorde" in k.dran) s.klasse.dran.akkorde = k.dran.akkorde; return r; },
  // Zusage 5: ohne Marker (läuft beim nächsten Laden noch einmal)
  ohneMarker: (s) => { const r = migrateDreiklang(s); s.migrated = s.migrated.filter((m) => m !== MIGRATION_DREIKLANG); return r; },
  // Zusage 5: current auf der entfallenen Stufe bleibt stehen (eine ID, die es nicht mehr gibt)
  currentBleibt: (s) => { const c = s.current; const r = migrateDreiklang(s); if (c === "akkorde-5") s.current = c; return r; },
};

/* ---------- Tabellen ---------- */

test("Umstellung Dreiklänge: Tabellen wie im Plan (Abschnitt 10)", () => {
  assert.equal(MIGRATION_DREIKLANG, "dreiklang-neu");
  assert.deepEqual(Object.entries(RENAMED_AKKORDE).map(([a, b]) => [nr(a), nr(b)]), [[1, 2], [2, 4], [3, 8], [4, 6], [6, 10]]);
  assert.deepEqual(ENTFALLEN_AKKORDE, ["akkorde-5"]);
  assert.deepEqual(DRAN_AKKORDE, { 0: 0, 1: 2, 2: 4, 3: 8, 4: 8, 5: 8, 6: 10 });
  // jedes Bild ist eine Stufe ohne Hilfen im neuen Paket (Karteikasten), keine zwei auf derselben
  assert.deepEqual(NEW_BOX.map(nr), [2, 4, 6, 8, 10, 12, 14, 16]);
  for (const to of Object.values(RENAMED_AKKORDE)) assert.ok(NEW_BOX.includes(to), to);
  assert.equal(new Set(Object.values(RENAMED_AKKORDE)).size, 5);
  // DRAN_AKKORDE öffnet jedes Bild bis n (alt 5 hat keins)
  for (let n = 0; n <= 6; n++) for (const [a, b] of Object.entries(RENAMED_AKKORDE)) if (nr(a) <= n) assert.ok(DRAN_AKKORDE[n] >= nr(b), `${n} ${a}`);
  // DRAN_AKKORDE wächst
  for (let n = 1; n <= 6; n++) assert.ok(DRAN_AKKORDE[n] >= DRAN_AKKORDE[n - 1]);
});

test("Voreinstellungen alt und neu wie im Plan (Abschnitt 9) und wie die Tabelle in klasse.js", () => {
  for (const j of JAHRGAENGE) for (const z of ZWEIGE) {
    assert.equal(ALTE_VOREINSTELLUNG_AKKORDE(j), j === 5 ? 0 : j === 6 ? 4 : 6, `alt ${j}`);
    assert.equal(NEUE_VOREINSTELLUNG_DREIKLANG(j, z), j === 5 ? 0 : j === 6 ? 8 : z === "mug" ? 16 : 14, `neu ${j} ${z}`);
    // klasse.js: bis Schritt 2 die alte Tabelle (akkorde), danach die neue (dreiklang)
    const d = dranFor(j, z);
    if ("akkorde" in d) assert.equal(d.akkorde, ALTE_VOREINSTELLUNG_AKKORDE(j), `dranFor ${j} ${z}`);
    if ("dreiklang" in d) assert.equal(d.dreiklang, NEUE_VOREINSTELLUNG_DREIKLANG(j, z), `dranFor ${j} ${z}`);
    // Für 5 und 6 ergibt die Ausnahme dasselbe wie DRAN_AKKORDE; ab 7 mehr
    if (j <= 6) assert.equal(NEUE_VOREINSTELLUNG_DREIKLANG(j, z), DRAN_AKKORDE[ALTE_VOREINSTELLUNG_AKKORDE(j)]);
    else assert.ok(NEUE_VOREINSTELLUNG_DREIKLANG(j, z) > DRAN_AKKORDE[6]);
  }
});

/* ---------- Zusage 1: Sterne, beste Runde und Runden bleiben – außer denen von „Quintenzirkel“ ---------- */

function zusage1(migrate) {
  const sum = (lv, f, pred) => Object.entries(lv).filter(([id]) => pred(id)).reduce((a, [, e]) => a + (e[f] || 0), 0);
  for (const code of ALLE) {
    const levels = levelsOf(code);
    const s = oldState({ levels: clone(levels), xp: 345, dayStreak: 4, lastDay: HEUTE, answered: 77, correct: 60 });
    assert.equal(migrate(s), true);
    for (const id of BLEIBT) if (levels[id]) assert.deepEqual(s.levels[RENAMED_AKKORDE[id]], levels[id], `${code} ${id}`);
    for (const id of ["noten-15", "tonleitern-9"]) assert.deepEqual(s.levels[id], levels[id]);
    // Summe der Sterne bzw. Runden = alte Summe minus alt 5
    const alt5 = levels["akkorde-5"] || {};
    for (const f of ["stars", "played"]) assert.equal(sum(s.levels, f, isNeu), sum(levels, f, isAlt) - (alt5[f] || 0), `${code} ${f}`);
    assert.deepEqual([s.xp, s.dayStreak, s.lastDay, s.answered, s.correct], [345, 4, HEUTE, 77, 60]);
    // kein alter Schlüssel bleibt; jeder neue Eintrag ist ein Bild oder ein Merker offen
    assert.ok(!Object.keys(s.levels).some(isAlt), `${code}: alte IDs übrig`);
    const bilder = new Set(BLEIBT.filter((id) => levels[id]).map((id) => RENAMED_AKKORDE[id]));
    for (const [id, e] of Object.entries(s.levels)) {
      if (!isNeu(id)) continue;
      assert.ok(NEW_IDS.has(id), id);
      if (!bilder.has(id)) assert.deepEqual(e, { stars: 0, best: 0, played: 0, offen: true }, `${code} ${id}`);
    }
  }
}

test("Zusage 1: Sterne, beste Runde und Runden bleiben (außer alt 5) – alle 3⁶ Stände", () => {
  zusage1(migrateDreiklang);
});

test("Zusage 1, Gegenprobe: falsche Zielstufe oder verlorene Sterne fallen auf", () => {
  assert.throws(() => zusage1(geschwaecht.falscheStufe), assert.AssertionError);
  assert.throws(() => zusage1(geschwaecht.sterneWeg), assert.AssertionError);
});

/* ---------- Zusage 2: Was offen war, bleibt offen ---------- */

function zusage2(migrate) {
  let n = 0;
  for (const code of ALLE) for (let marke = 0; marke <= 6; marke++) for (const unlockAll of [false, true]) for (const f of JAHRGANG_FAELLE) {
    const s = oldState({ levels: levelsOf(code), unlockAll, klasse: alteKlasse(f), klasseOffen: { akkorde: marke, noten: 15 } });
    const offen = BLEIBT.filter((id) => isUnlocked(s, OLD, id));
    const gespielt = new Set(OLD_IDS.filter((id) => (s.levels[id] || {}).played > 0));
    migrate(s);
    const tag = `${code} m${marke} u${unlockAll} ${JSON.stringify(f)}`;
    for (const id of offen) assert.ok(isUnlocked(s, NEW, RENAMED_AKKORDE[id]), `${tag} ${id}`);
    // danach (ab Schritt 2 in migrateAll) hebt migrateKlasseOffen die Marke: es bleibt offen
    migrateKlasseOffen(s);
    for (const id of offen) assert.ok(isUnlocked(s, NEW, RENAMED_AKKORDE[id]), `${tag} ${id} (Marke)`);
    // auch „Jahrgang entfernen“ danach schließt nichts (Hochwassermarke)
    clearKlasse(s);
    for (const id of offen) assert.ok(isUnlocked(s, NEW, RENAMED_AKKORDE[id]), `${tag} ${id} (entfernt)`);
    // Merker offen nur auf Bildern alter Stufen, die nach der Reihe offen und nie gespielt waren
    const ohneSchalter = oldState({ levels: levelsOf(code) });
    for (const [id, e] of Object.entries(s.levels)) {
      if (!e.offen) continue;
      const alt = BLEIBT.find((o) => RENAMED_AKKORDE[o] === id);
      assert.ok(alt && !gespielt.has(alt), `${tag} ${id}`);
      assert.ok(isUnlocked(ohneSchalter, OLD, alt), `${tag} ${id} war nach der Reihe offen`);
    }
    // alt 1 war immer offen: dreiklang-2 ist danach immer offen
    assert.ok(isUnlocked(s, NEW, "dreiklang-2"), tag);
    n++;
  }
  assert.equal(n, 3 ** 6 * 7 * 2 * JAHRGANG_FAELLE.length);
}

test("Zusage 2: Was offen war, bleibt offen – 3⁶ Stände × Marke 0 … 6 × unlockAll × Jahrgang (keiner, 5 … 13) × Zweig", () => {
  zusage2(migrateDreiklang);
});

test("Zusage 2, Gegenprobe: ohne Merker oder mit wörtlich übernommener Marke fällt es auf", () => {
  assert.throws(() => zusage2(geschwaecht.ohneMerker), assert.AssertionError);
  assert.throws(() => zusage2(geschwaecht.markeWoertlich), assert.AssertionError);
});

test("Merker offen: neue Stufen mit Hilfen davor bleiben zu (bewusst hingenommen); Beispiele", () => {
  // alt 1 bis 4 geschafft, alt 5 nie gespielt, alt 6 zu: Bilder 2, 4, 6, 8 offen und geschafft, damit auch 3, 5, 7, 9
  // (Stufe davor geschafft); 10 zu (9 noch nicht gespielt)
  const s = oldState({ levels: Object.fromEntries(OLD_IDS.slice(0, 4).map((id) => [id, { stars: 2, best: 8, played: 1 }])) });
  migrateDreiklang(s);
  assert.ok(!Object.values(s.levels).some((e) => e.offen));
  assert.deepEqual(NEW.levels.filter((l) => isUnlocked(s, NEW, l.id)).map((l) => l.no), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  // alt 1 und 2 geschafft, alt 3 offen und nie gespielt: Merker auf 8; die neue Stufe 7 davor bleibt zu (6, das Bild von
  // alt 4, ist nicht geschafft) – hingenommen, „Stufe 8 mit Hilfen üben“ öffnet sie
  const r = oldState({ levels: Object.fromEntries(OLD_IDS.slice(0, 2).map((id) => [id, { stars: 2, best: 8, played: 1 }])) });
  migrateDreiklang(r);
  assert.deepEqual(r.levels["dreiklang-8"], { stars: 0, best: 0, played: 0, offen: true });
  assert.deepEqual(NEW.levels.filter((l) => isUnlocked(r, NEW, l.id)).map((l) => l.no), [1, 2, 3, 4, 5, 8]);
  // alt 5 geschafft, alt 6 offen und nie gespielt → Merker auf 10
  const t = oldState({ levels: { "akkorde-4": { stars: 3, best: 9, played: 1 }, "akkorde-5": { stars: 3, best: 10, played: 2 } } });
  migrateDreiklang(t);
  assert.deepEqual(t.levels["dreiklang-10"], { stars: 0, best: 0, played: 0, offen: true });
  assert.ok(!("akkorde-5" in t.levels) && !Object.keys(t.levels).some(isAlt));
  // nichts gespielt: nur der Merker auf dreiklang-2 (alt 1 war immer offen)
  const u = oldState();
  migrateDreiklang(u);
  assert.deepEqual(u.levels, { "dreiklang-2": { stars: 0, best: 0, played: 0, offen: true } });
  assert.deepEqual(NEW.levels.filter((l) => isUnlocked(u, NEW, l.id)).map((l) => l.no), [1, 2]);
  // ein vorhandener, nie gespielter Eintrag behält seine Felder und bekommt den Merker dazu
  const v = oldState({ levels: { "akkorde-1": { stars: 3, best: 8, played: 1 }, "akkorde-2": { stars: 0, best: 0, played: 0, x: 1 } } });
  migrateDreiklang(v);
  assert.deepEqual(v.levels["dreiklang-4"], { stars: 0, best: 0, played: 0, x: 1, offen: true });
});

/* ---------- Zusage 3: Karteikasten, basics, basicsOk ---------- */

// Einträge mit verschiedenen Fächern und Tagen, auch ungültige (die Umstellung zieht sie unverändert um)
const PROFILE = [
  (i) => ({ fach: (i % 5) + 1, faellig: addDays(HEUTE, 3 * i - 7), zuletzt: i % 3 === 0 ? null : addDays(HEUTE, -i) }),
  (i) => ({ fach: 5 - (i % 5), faellig: addDays(HEUTE, 10 - 2 * i), zuletzt: i % 2 ? null : addDays(HEUTE, i - 9) }),
  (i) => (i % 2 ? { fach: "x", faellig: "kaputt", zuletzt: 3 } : { fach: 9, faellig: null }),
];
const ANDERE_REP = { "intervall-2": { fach: 3, faellig: HEUTE, zuletzt: null }, "noten-15": { fach: 1, faellig: "2026-11-30", zuletzt: HEUTE } };

function zusage3(migrate) {
  for (const prof of PROFILE) for (let mask = 0; mask < 64; mask++) {
    const rep = clone(ANDERE_REP), basics = { "noten-15": HEUTE }, basicsOk = { "intervall-4": "2026-11-20" };
    for (let i = 0; i < 6; i++) if (mask & (1 << i)) {
      rep[`akkorde-${i + 1}`] = prof(i);
      basics[`akkorde-${i + 1}`] = addDays(HEUTE, -i);
      basicsOk[`akkorde-${i + 1}`] = i === 2 ? "kein Tag" : addDays(HEUTE, i - 9);
    }
    const s = oldState({ rep: clone(rep), basics: { ...basics }, basicsOk: { ...basicsOk } });
    migrate(s);
    const nachTabelle = (m, andere) => {
      const w = { ...andere };
      for (const [a, b] of Object.entries(RENAMED_AKKORDE)) if (a in m) w[b] = m[a];
      return w;
    };
    assert.deepEqual(s.rep, nachTabelle(rep, ANDERE_REP), `rep ${mask}`);
    assert.deepEqual(s.basics, nachTabelle(basics, { "noten-15": HEUTE }), `basics ${mask}`);
    assert.deepEqual(s.basicsOk, nachTabelle(basicsOk, { "intervall-4": "2026-11-20" }), `basicsOk ${mask}`);
    // kein Eintrag zeigt auf eine Stufe mit Hilfen, eine ID, die es nicht gibt, oder eine alte ID
    for (const m of [s.rep, s.basics, s.basicsOk]) for (const id of Object.keys(m)) {
      assert.ok(!isAlt(id), `${mask} ${id}`);
      if (isNeu(id)) assert.ok(NEW_BOX.includes(id) && inBox(NEW.levels.find((l) => l.id === id)), `${mask} ${id}`);
    }
  }
}

test("Zusage 3: Karteikasten, basics und basicsOk – alle 2⁶ Teilmengen × drei Belegungen (auch ungültige Einträge)", () => {
  zusage3(migrateDreiklang);
});

test("Zusage 3, Gegenprobe: Eintrag auf einer Stufe mit Hilfen oder unter alter ID fällt auf", () => {
  assert.throws(() => zusage3(geschwaecht.kastenFalsch), assert.AssertionError);
  assert.throws(() => zusage3(geschwaecht.basicsOkAlt), assert.AssertionError);
});

/* ---------- Zusage 4: Jahrgang ---------- */

function zusage4(migrate) {
  let n = 0;
  for (let d = 0; d <= 8; d++) for (let m = 0; m <= 8; m++) for (const j of JAHRGAENGE) for (const zweig of ZWEIGE) {
    const andere = { noten: 15, notenwerte: 7, intervalle: 2, tonleitern: 9 };
    const s = oldState({ klasse: { jahrgang: j, zweig, dran: { ...andere, akkorde: d } }, klasseOffen: { akkorde: m, tonleitern: 13 } });
    const offen = BLEIBT.filter((id) => isUnlocked(s, OLD, id));
    migrate(s);
    const tag = `d${d} m${m} ${j} ${zweig}`;
    const wantDran = d === ALTE_VOREINSTELLUNG_AKKORDE(j) ? NEUE_VOREINSTELLUNG_DREIKLANG(j, zweig) : DRAN_AKKORDE[Math.min(d, 6)];
    assert.deepEqual(s.klasse, { jahrgang: j, zweig, dran: { ...andere, dreiklang: wantDran } }, tag);
    assert.deepEqual(s.klasseOffen, { dreiklang: DRAN_AKKORDE[Math.min(m, 6)], tonleitern: 13 }, tag);
    assert.ok(!("akkorde" in s.klasse.dran) && !("akkorde" in s.klasseOffen), tag);
    // offen danach ⊇ offen davor (Bilder), auch nach migrateKlasseOffen und „Jahrgang entfernen“
    for (const id of offen) assert.ok(isUnlocked(s, NEW, RENAMED_AKKORDE[id]), `${tag} ${id}`);
    migrateKlasseOffen(s);
    assert.equal(klasseOffenBis(s, "dreiklang"), Math.max(wantDran, DRAN_AKKORDE[Math.min(m, 6)]), tag);
    clearKlasse(s);
    for (const id of offen) assert.ok(isUnlocked(s, NEW, RENAMED_AKKORDE[id]), `${tag} ${id} (entfernt)`);
    n++;
  }
  assert.equal(n, 9 * 9 * 9 * 2);
}

test("Zusage 4: Jahrgang – dran.akkorde und Marke 0 … 8 × Jahrgang 5 … 13 × Zweig nach DRAN_AKKORDE bzw. der Ausnahme", () => {
  zusage4(migrateDreiklang);
  // Beispiel: eine 7. Klasse mit #klasse=7 bekommt den Dominantseptakkord als „Jetzt dran“ ohne neuen Link
  const s = oldState({ klasse: { jahrgang: 7, zweig: null, dran: { ...dranFor(7) } } });
  migrateDreiklang(s);
  assert.equal(s.klasse.dran.dreiklang, 14);
});

test("Zusage 4, Gegenprobe: ohne Ausnahme oder mit stehengebliebenem Schlüssel akkorde fällt es auf", () => {
  assert.throws(() => zusage4(geschwaecht.ohneAusnahme), assert.AssertionError);
  assert.throws(() => zusage4(geschwaecht.schluesselBleibt), assert.AssertionError);
  assert.throws(() => zusage4(geschwaecht.markeWoertlich), assert.AssertionError);
});

test("Zusage 4: ohne Jahrgang und Marke nichts angelegt; unbrauchbare Werte bleiben; beide Schlüssel: das Größere; vz bleibt", () => {
  for (const [klasse, klasseOffen] of [[null, {}], [{ jahrgang: 7, zweig: null, dran: { noten: 3 } }, { noten: 3 }]]) {
    const s = oldState({ klasse: clone(klasse), klasseOffen: { ...klasseOffen } });
    migrateDreiklang(s);
    assert.deepEqual(s.klasse, klasse);
    assert.deepEqual(s.klasseOffen, klasseOffen);
  }
  // über 6 wie 6; unbrauchbare Werte wandern unverändert unter den neuen Schlüssel (klasseDran liest sie als 0)
  const s = oldState({ klasse: { jahrgang: 9, zweig: null, dran: { akkorde: 12 } }, klasseOffen: { akkorde: "x" } });
  migrateDreiklang(s);
  assert.deepEqual(s.klasse.dran, { dreiklang: 10 });
  assert.deepEqual(s.klasseOffen, { dreiklang: "x" });
  const t = oldState({ klasse: { jahrgang: 9, zweig: null, dran: { akkorde: -1 } }, klasseOffen: { akkorde: 2.5 } });
  migrateDreiklang(t);
  assert.deepEqual(t.klasse.dran, { dreiklang: -1 });
  assert.deepEqual(t.klasseOffen, { dreiklang: 2.5 });
  // beschädigt: beide Schlüssel – das Größere
  const u = oldState({ klasse: { jahrgang: 9, zweig: null, dran: { akkorde: 2, dreiklang: 12 } }, klasseOffen: { akkorde: 6, dreiklang: 3 } });
  migrateDreiklang(u);
  assert.deepEqual(u.klasse.dran, { dreiklang: 12 });
  assert.deepEqual(u.klasseOffen, { dreiklang: 10 });
  // Jahrgang mit Tonarten-Auswahl: vz bleibt, wie es ist
  for (const vz of VZ_WERTE.filter((v) => v !== 4)) {
    const w = oldState({ klasse: { jahrgang: 7, zweig: "mug", dran: { akkorde: 6 }, vz } });
    migrateDreiklang(w);
    assert.deepEqual(w.klasse, { jahrgang: 7, zweig: "mug", dran: { dreiklang: 16 }, vz });
    assert.equal(vzOf(w), vz);
  }
});

/* ---------- Zusage 5: einmal, Reihenfolge, current ---------- */

function zusage5(migrate) {
  for (const code of ALLE) {
    const s = oldState({
      levels: levelsOf(code), current: `akkorde-${(code % 6) + 1}`,
      rep: { "akkorde-1": PROFILE[0](0), "akkorde-3": PROFILE[1](2), "akkorde-5": PROFILE[0](4) },
      basicsOk: { "akkorde-2": HEUTE }, basics: { "akkorde-6": HEUTE },
      klasse: { jahrgang: 5 + (code % 9), zweig: null, dran: { akkorde: code % 9 } }, klasseOffen: { akkorde: (code >> 3) % 9 },
    });
    assert.equal(migrate(s), true);
    const nach = JSON.stringify(s);
    assert.equal(migrate(s), false, "Marker: läuft nur einmal");
    assert.equal(JSON.stringify(s), nach);
    assert.equal(s.migrated.filter((m) => m === MIGRATION_DREIKLANG).length, 1);
    // current zeigt danach auf eine Stufe, die es gibt
    assert.ok(NEW_IDS.has(s.current), `${code} ${s.current}`);
  }
}

test("Zusage 5: zweites Laufen ändert nichts – alle 3⁶ Stände, mit Kasten, Merkern und Jahrgang", () => {
  zusage5(migrateDreiklang);
});

test("Zusage 5, Gegenprobe: ohne Marker oder mit stehengebliebenem current fällt es auf", () => {
  assert.throws(() => zusage5(geschwaecht.ohneMarker), assert.AssertionError);
  assert.throws(() => zusage5(geschwaecht.currentBleibt), assert.AssertionError);
});

function zusage5current(migrate) {
  const WANT = { "akkorde-1": "dreiklang-2", "akkorde-2": "dreiklang-4", "akkorde-3": "dreiklang-8", "akkorde-4": "dreiklang-6", "akkorde-5": "dreiklang-6", "akkorde-6": "dreiklang-10" };
  for (const code of ALLE) for (const cur of OLD_IDS) for (const unlockAll of [false, true]) for (let marke = 0; marke <= 6; marke++) {
    const s = oldState({ levels: levelsOf(code), current: cur, unlockAll, klasseOffen: { akkorde: marke } });
    const warOffen = isUnlocked(s, OLD, cur);
    migrate(s);
    assert.equal(s.current, WANT[cur], `${code} ${cur}`);
    if (warOffen) assert.ok(isUnlocked(s, NEW, s.current), `${code} ${cur} u${unlockAll} m${marke}: current offen`);
  }
}

test("Zusage 5: current für alle sechs alten Werte; danach offen, wenn es vorher offen war; anderes bleibt", () => {
  zusage5current(migrateDreiklang);
  for (const c of ["noten-3", "intervall-3", "tonleitern-11", "akkorde-7", "akkorde-99", "dreiklang-5", undefined, null]) {
    const s = oldState({ current: c });
    migrateDreiklang(s);
    assert.equal(s.current, c);
  }
  // current auf der entfallenen Stufe ohne Eintrag für alt 4 (z. B. über unlockAll offen): Merker auf dreiklang-6
  const s = oldState({ current: "akkorde-5", unlockAll: true });
  migrateDreiklang(s);
  assert.equal(s.current, "dreiklang-6");
  assert.deepEqual(s.levels["dreiklang-6"], { stars: 0, best: 0, played: 0, offen: true });
  // mit Eintrag: der Eintrag bleibt, kein Merker
  const t = oldState({ current: "akkorde-5", levels: { "akkorde-4": { stars: 2, best: 8, played: 1 } } });
  migrateDreiklang(t);
  assert.deepEqual(t.levels["dreiklang-6"], { stars: 2, best: 8, played: 1 });
});

test("Zusage 5, Gegenprobe: current auf der entfallenen Stufe stehengelassen fällt auf", () => {
  assert.throws(() => zusage5current(geschwaecht.currentBleibt), assert.AssertionError);
});

// Reihenfolge von migrateAll ab Schritt 2 (Abschnitt 10): drei Umbenennungen, migrateNoten, migrateDreiklang,
// migrateWiederholen, migrateKlasseOffen. Hier von Hand nachgebaut (aus Schritt 1); der Test „migrateAll = Kette“ unten
// hält fest, dass migrateAll seit Schritt 2 genau so läuft. geändert (Welle 16): migrateSchritte nach migrateDreiklang
// (PLAN Welle 16, Abschnitt 3) – ohne sie wiche die Kette bei Ständen ohne den Marker "schritte-neu" von migrateAll ab.
function kette(s, ids = NEW_BOX) {
  const r = [migrateIntervalle(s), migrateTonleitern(s), migrateNotenwerte(s), migrateNoten(s), migrateDreiklang(s),
    migrateSchritte(s), migrateWiederholen(s, ids, HEUTE, 0), migrateKlasseOffen(s)];
  return r.some(Boolean);
}

test("Zusage 5: v1-Stand – migrateV1 lässt den Marker stehen (v1 kannte nur „Noten lesen“)", () => {
  // ab Schritt 2 trägt fresh() den Marker; nachgestellt über das Feld migrated im v1-Stand (Object.assign legt es über
  // das aus fresh()): migrateV1 nimmt "noten-neu" und "wiederholen" heraus, "dreiklang-neu" bleibt
  // geändert (Welle 16): dazu "schritte-neu", das migrateV1 ebenso stehen lässt
  const alle = [MIGRATION_INTERVALLE, MIGRATION_TONLEITERN, MIGRATION_NOTENWERTE, MIGRATION_NOTEN, MIGRATION_WIEDERHOLEN, MIGRATION_DREIKLANG, MIGRATION_SCHRITTE];
  const s = migrateV1({ levels: { 3: { stars: 2, best: 8, played: 1 } }, current: 3, xp: 50, migrated: alle });
  assert.deepEqual(s.migrated, [MIGRATION_INTERVALLE, MIGRATION_TONLEITERN, MIGRATION_NOTENWERTE, MIGRATION_DREIKLANG, MIGRATION_SCHRITTE]);
  kette(s);
  assert.ok(!Object.keys(s.levels).some((id) => isAlt(id) || isNeu(id)), "keine Dreiklang-Einträge aus einem v1-Stand");
  assert.deepEqual(s.levels, { [RENAMED_NOTEN["noten-3"]]: { stars: 2, best: 8, played: 1 } });
  assert.equal(s.xp, 50);
});

test("Zusage 5: Stände vor Welle 7, 11, 12, 13 und frischer Stand – Kette in der Reihenfolge des Plans", () => {
  // vor Welle 7 (keine Marker): alte Intervalle, Noten und Akkorde
  const alt = {
    ...fresh(), migrated: [],
    levels: {
      "intervalle-6": { stars: 2, best: 8, played: 2 }, "noten-3": { stars: 2, best: 8, played: 4 },
      "akkorde-1": { stars: 3, best: 9, played: 1 }, "akkorde-2": { stars: 2, best: 8, played: 1 }, "akkorde-5": { stars: 1, best: 5, played: 2 },
    },
    current: "akkorde-5",
  };
  delete alt.rep;
  const s = clone(alt);
  // geändert (Welle 16): intervalle-6 → tonleitern-8 (W7) → tonleitern-13 (W8) → tonleitern-10 (W16, migrateSchritte)
  assert.equal(kette(s, [...NEW_BOX, "tonleitern-10", "noten-5"]), true);
  assert.deepEqual(s.levels, {
    "tonleitern-10": { stars: 2, best: 8, played: 2 }, "noten-5": { stars: 2, best: 8, played: 4 },
    // alt 1, 2 wandern; alt 3 war offen (2 geschafft), nie gespielt → Merker auf 8; alt 5 entfällt
    "dreiklang-2": { stars: 3, best: 9, played: 1 }, "dreiklang-4": { stars: 2, best: 8, played: 1 },
    "dreiklang-8": { stars: 0, best: 0, played: 0, offen: true },
    // current akkorde-5 → dreiklang-6, ohne Eintrag für alt 4 → Merker
    "dreiklang-6": { stars: 0, best: 0, played: 0, offen: true },
  });
  assert.equal(s.current, "dreiklang-6");
  // Kasten: nur geschaffte Stufen ohne Hilfen unter den neuen IDs (die Umstellung "wiederholen" läuft danach)
  assert.deepEqual(Object.keys(s.rep).sort(), ["dreiklang-2", "dreiklang-4", "noten-5", "tonleitern-10"]);
  assert.ok(s.migrated.indexOf(MIGRATION_NOTEN) < s.migrated.indexOf(MIGRATION_DREIKLANG));
  assert.ok(s.migrated.indexOf(MIGRATION_DREIKLANG) < s.migrated.indexOf(MIGRATION_SCHRITTE));
  assert.ok(s.migrated.indexOf(MIGRATION_SCHRITTE) < s.migrated.indexOf(MIGRATION_WIEDERHOLEN));
  const nach = JSON.stringify(s);
  assert.equal(kette(s), false);
  assert.equal(JSON.stringify(s), nach);

  // vor Welle 11 (drei Marker, kein Kasten): Kasten-Einträge für geschaffte alte Stufen unter den neuen IDs
  const w = oldState({ levels: Object.fromEntries(OLD_IDS.map((id) => [id, { stars: 3, best: 9, played: 1 }])) });
  w.migrated = [MIGRATION_INTERVALLE, MIGRATION_TONLEITERN, MIGRATION_NOTENWERTE]; delete w.rep;
  kette(w);
  assert.deepEqual(Object.keys(w.rep).sort(), ["dreiklang-10", "dreiklang-2", "dreiklang-4", "dreiklang-6", "dreiklang-8"]);
  assert.ok(!("akkorde-5" in w.rep));

  // vor Welle 12 (ohne "noten-neu"), mit Jahrgang 7: Noten und Dreiklänge beide umgestellt
  const v = oldState({
    levels: { "noten-8": { stars: 1, best: 6, played: 1 }, "akkorde-6": { stars: 2, best: 8, played: 3 } },
    klasse: { jahrgang: 7, zweig: null, dran: { noten: 8, akkorde: 6 } }, klasseOffen: { noten: 8, akkorde: 6 },
  });
  v.migrated = v.migrated.filter((m) => m !== MIGRATION_NOTEN);
  kette(v);
  assert.deepEqual(v.klasse.dran, { noten: 15, dreiklang: 14 });
  assert.deepEqual(v.klasseOffen, { noten: 15, dreiklang: 14 });
  assert.deepEqual(v.levels["dreiklang-10"], { stars: 2, best: 8, played: 3 });
  assert.deepEqual(v.levels["noten-15"], { stars: 1, best: 6, played: 1 });

  // frischer Stand (wie fresh() ab Schritt 2, mit Marker): die Kette ändert nichts
  const f = frischNeu();
  const vor = JSON.stringify(f);
  assert.equal(kette(f), false);
  assert.equal(JSON.stringify(f), vor);
});

test("Umstellung Dreiklänge: beschädigte Stände werfen nicht und verlieren keine Sterne", () => {
  for (const extra of [{ levels: undefined }, { rep: null }, { rep: [] }, { basics: "x" }, { basicsOk: null }, { klasse: { jahrgang: 7 } },
    { klasse: { dran: { akkorde: 6 } } }, { klasse: { jahrgang: 7, dran: [6] } }, { klasseOffen: [] }, { migrated: undefined }]) {
    const s = oldState({ levels: { "akkorde-3": { stars: 2, best: 8, played: 1 } } });
    Object.assign(s, extra);
    if ("levels" in extra && extra.levels === undefined) delete s.levels;
    assert.doesNotThrow(() => migrateDreiklang(s), JSON.stringify(extra));
    assert.ok(s.migrated.includes(MIGRATION_DREIKLANG));
    if (!("levels" in extra)) assert.deepEqual(s.levels["dreiklang-8"], { stars: 2, best: 8, played: 1 });
  }
  // Jahrgang ohne gültige Zahl: keine Ausnahme, DRAN_AKKORDE
  const k = oldState({ klasse: { jahrgang: "7", zweig: null, dran: { akkorde: 6 } } });
  migrateDreiklang(k);
  assert.equal(k.klasse.dran.dreiklang, 10);
  // eine schon belegte neue ID (beschädigt): bester Wert bleibt, Runden zusammen
  const s = oldState({ levels: { "akkorde-6": { stars: 2, best: 8, played: 1, last: 8 }, "dreiklang-10": { stars: 3, best: 10, played: 2 } } });
  migrateDreiklang(s);
  assert.deepEqual(s.levels["dreiklang-10"], { stars: 3, best: 10, played: 3, last: 8 });
});

/* ---------- Zusage 7 (Teil, Schritt 1): Die Tonarten-Auswahl schließt nichts ---------- */

// Stände gegen den Stummel des neuen Pakets: frisch, Fortschritt, Merker, Kasten, Statistik, Hochwassermarke über dran
function staende7() {
  const a = frischNeu();
  const b = frischNeu(); b.levels = { "dreiklang-1": { stars: 3, best: 9, played: 1 }, "dreiklang-2": { stars: 2, best: 8, played: 2 } };
  b.rep = { "dreiklang-2": { fach: 2, faellig: HEUTE, zuletzt: addDays(HEUTE, -3) } }; b.notes = { "G7": { ok: 3, bad: 1 } };
  const c = oldState({ levels: levelsOf(3 ** 6 - 1) }); migrateDreiklang(c);
  const d = frischNeu(); d.klasseOffen = { dreiklang: 16 }; // früher Jahrgang 7 MuG, jetzt weniger
  const e = frischNeu(); e.unlockAll = true;
  return [a, b, c, d, e];
}

function zusage7(setK = setKlasse) {
  const offen = (s) => NEW.levels.filter((l) => isUnlocked(s, NEW, l.id)).map((l) => l.id);
  for (const s0 of staende7()) for (const j of JAHRGAENGE) for (const zweig of ZWEIGE) for (const dran of [0, 8, 14]) {
    const s = setK(clone(s0), { jahrgang: j, zweig, dran: { dreiklang: dran } });
    const vorher = offen(s);
    const fest = clone({ levels: s.levels, rep: s.rep, notes: s.notes, xp: s.xp, basics: s.basics, basicsOk: s.basicsOk });
    for (const vz of [...VZ_WERTE, ...[...VZ_WERTE].reverse(), "keine", 2, 7, 4]) {
      if (vz === "keine") clearKlasse(s); else setK(s, { jahrgang: j, zweig, dran: { dreiklang: dran }, vz });
      assert.deepEqual(offen(s), vorher, `${j} ${zweig} ${dran} ${vz}`);
      assert.deepEqual({ levels: s.levels, rep: s.rep, notes: s.notes, xp: s.xp, basics: s.basics, basicsOk: s.basicsOk }, fest);
      if (vz !== "keine") assert.equal(vzOf(s), vz);
    }
  }
}

test("Zusage 7 (Teil): jeder Wechsel von vz (2 … 7, auch Entfernen) lässt die offenen Stufen, Sterne, Kasten und Statistik gleich", () => {
  zusage7();
});

test("Zusage 7, Gegenprobe: ein setKlasse ohne Hochwassermarke oder eines, das Sterne zurücksetzt, fällt auf", () => {
  // erst beim Wechsel der Tonarten (Aufruf mit vz) wird die Marke auf das aktuelle dran zurückgesetzt
  const ohneMarke = (s, k) => { setKlasse(s, k); if (k.vz !== undefined) s.klasseOffen = { ...k.dran }; return s; };
  assert.throws(() => zusage7(ohneMarke), assert.AssertionError);
  const sterneWeg = (s, k) => { setKlasse(s, k); if (k.vz && k.vz !== 4) for (const e of Object.values(s.levels)) e.stars = 0; return s; };
  assert.throws(() => zusage7(sterneWeg), assert.AssertionError);
});

/* ---------- Schritt 2: eingeschaltet, echtes Paket, load mit PACKS ---------- */

test("Stummel aus Schritt 1 = echtes Paket: 16 Stufen der Reihe nach, Hilfen in den ungeraden, kein requires", () => {
  assert.deepEqual(dreiklang.levels.map((l) => l.id), STUMMEL.levels.map((l) => l.id));
  assert.deepEqual(dreiklang.levels.map((l) => inBox(l)), STUMMEL.levels.map((l) => inBox(l)));
  assert.ok(dreiklang.levels.every((l) => !("requires" in l)));
  assert.deepEqual(boxIds([dreiklang]), boxIds([STUMMEL]));
  assert.ok(PACKS.includes(dreiklang) && !PACKS.some((p) => p.id === "akkorde"));
  // Voreinstellungen von klasse.js = NEUE_VOREINSTELLUNG_DREIKLANG (Ausnahme der Umstellung)
  for (const j of JAHRGAENGE) for (const z of ZWEIGE) assert.equal(dranFor(j, z).dreiklang, NEUE_VOREINSTELLUNG_DREIKLANG(j, z));
  // fresh() trägt den Marker, migrateAll ruft migrateDreiklang in der Kette des Plans
  assert.ok(fresh().migrated.includes(MIGRATION_DREIKLANG));
  for (const code of [0, 100, 3 ** 6 - 1]) {
    const a = oldState({ levels: levelsOf(code), current: "akkorde-5", klasse: alteKlasse({ jahrgang: 7, zweig: null }), klasseOffen: { akkorde: 6 } });
    a.migrated = []; const b = clone(a);
    migrateAll(a, NEW_BOX, HEUTE, 0); kette(b);
    assert.deepEqual(a, b, `${code}`);
  }
});

function memStorage(init = {}) {
  const data = { ...init };
  let writes = 0;
  return { data, get writes() { return writes; }, getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { writes++; data[k] = String(v); } };
}
const PACK_BOX = boxIds(PACKS);
const NOW = new Date("2026-11-27T12:00:00");

test("load mit PACKS: alte Stände (alle 3⁶ × Jahrgang) – Zusagen 1, 2, 3, 5 über den echten Weg", () => {
  const P = Object.fromEntries(PACKS.map((p) => [p.id, p]));
  for (const code of ALLE) for (const f of [null, { jahrgang: 6, zweig: null }, { jahrgang: 7, zweig: "mug" }]) {
    const levels = levelsOf(code);
    const alt = oldState({ levels: clone(levels), klasse: alteKlasse(f), klasseOffen: f ? { akkorde: ALTE_VOREINSTELLUNG_AKKORDE(f.jahrgang) } : {},
      rep: { "akkorde-3": PROFILE[1](1), "akkorde-5": PROFILE[0](0) }, current: `akkorde-${(code % 6) + 1}` });
    const warOffen = OLD_IDS.filter((id) => isUnlocked(alt, OLD, id));
    const st = memStorage({ [KEY_V2]: JSON.stringify(alt) });
    const s = load(st, NOW, PACK_BOX);
    const tag = `${code} ${JSON.stringify(f)}`;
    // Zusage 1: jeder Eintrag (außer alt 5) unter der neuen ID gleich
    for (const id of BLEIBT) if (levels[id]) assert.deepEqual(s.levels[RENAMED_AKKORDE[id]], levels[id], tag);
    assert.ok(!Object.keys(s.levels).some(isAlt), tag);
    // Zusage 2: was offen war, bleibt offen (Bilder, echtes Paket)
    for (const id of warOffen) if (RENAMED_AKKORDE[id]) assert.ok(isUnlocked(s, P.dreiklang, RENAMED_AKKORDE[id]), `${tag} ${id}`);
    // Zusage 3: kein Kasten-Eintrag auf einer Stufe mit Hilfen oder einer ID, die es nicht gibt
    for (const id of Object.keys(s.rep)) {
      const l = PACKS.flatMap((p) => p.levels).find((x) => x.id === id);
      assert.ok(l && inBox(l), `${tag} ${id}`);
    }
    assert.ok(!("akkorde-5" in s.rep) && "dreiklang-8" in s.rep, tag);
    // current zeigt auf eine Stufe, die es gibt; Jahrgang ohne den alten Schlüssel
    assert.ok(NEW_IDS.has(s.current), tag);
    if (f) assert.equal(s.klasse.dran.dreiklang, dranFor(f.jahrgang, f.zweig).dreiklang, tag);
    // Zusage 5: gespeichert, zweites Laden ändert nichts und speichert nicht
    assert.deepEqual(JSON.parse(st.data[KEY_V2]), s, tag);
    const w = st.writes;
    assert.deepEqual(load(st, NOW, PACK_BOX), s, tag);
    assert.equal(st.writes, w, tag);
  }
  // frischer Stand: nichts zu tun, nichts gespeichert
  const leer = memStorage({ [KEY_V2]: JSON.stringify(fresh()) });
  load(leer, NOW, PACK_BOX);
  assert.equal(leer.writes, 0);
});

/* ---------- Zusage 6: Der Dominantseptakkord bleibt offen und wiederholbar (Entscheidung 6) ---------- */

const D7_IDS = [11, 12, 13, 14].map((n) => `dreiklang-${n}`);
const MUG_IDS = ["dreiklang-15", "dreiklang-16"];
const startStaende = () => {
  const alt = oldState({ levels: levelsOf(3 ** 6 - 1), klasse: alteKlasse({ jahrgang: 7, zweig: null }), klasseOffen: { akkorde: 6 } });
  migrateAll(alt, PACK_BOX, HEUTE, 0);
  return { frisch: fresh(), umgestellt: alt };
};

function zusage6(setK = setKlasse) {
  for (const j of [7, 8, 9, 10, 11, 12, 13]) for (const zweig of ZWEIGE) for (const [art, s0] of Object.entries(startStaende())) for (const vz of VZ_WERTE) {
    const tag = `${j} ${zweig} ${art} vz${vz}`;
    const s = setK(clone(s0), { jahrgang: j, zweig, dran: dranFor(j, zweig), ...(vz === 4 ? {} : { vz }) });
    const sec = sections(s, PACKS);
    const ids = zweig === "mug" ? [...D7_IDS, ...MUG_IDS] : D7_IDS;
    for (const id of ids) {
      assert.ok(isUnlocked(s, NEW, id), `${tag}: ${id} offen`);
      assert.ok(!sec.hinaus.includes(id), `${tag}: ${id} nicht „Darüber hinaus“`);
      if (j === 7) assert.ok(sec.jetzt.includes(id) || sec.gewesen.includes(id), `${tag}: ${id}`);
      else assert.ok(sec.gewesen.includes(id), `${tag}: ${id} „Schon dran gewesen“`);
      if (j === 7 && art === "frisch") assert.ok(sec.jetzt.includes(id), `${tag}: ${id} „Jetzt dran“`);
      // lässt sich starten: zehn gültige Aufgaben aus der Auswahl vz
      const l = NEW.levels.find((x) => x.id === id);
      const round = makeRound(l, 10, { notes: s.notes, state: s });
      assert.equal(round.length, 10, tag);
      for (const q of round) { assert.ok(l.check(q, q.answer), tag); assert.ok(Math.abs(q.item.k.sig) <= vz, tag); }
    }
    if (zweig !== "mug") for (const id of MUG_IDS) assert.ok(sec.hinaus.includes(id), `${tag}: ${id} „Darüber hinaus“`);
    // wiederholbar: nach 8 von 10 in Stufe 12 bzw. 14 im Kasten, am nächsten Tag fällig und in der Runde „Wiederholen“
    for (const id of ["dreiklang-12", "dreiklang-14"]) {
      const t = clone(s);
      delete (t.rep || {})[id];
      recordRound(t, id, 8);
      const r = afterRound(t, NEW.levels.find((x) => x.id === id), 8, HEUTE);
      assert.ok(r && t.rep[id], `${tag}: ${id} im Kasten`);
      const morgen = addDays(HEUTE, 1);
      assert.ok(due(t, PACKS, morgen).includes(id), `${tag}: ${id} fällig`);
      const plan = reviewPlan({ ...t, rep: { [id]: t.rep[id] } }, PACKS, morgen);
      assert.deepEqual(plan.map((e) => e.id), [id], tag);
    }
  }
}

test("Zusage 6: Jahrgang 7 … 13 × Zweig × frisch/umgestellt × vz – Stufen 11 bis 14 offen, „jetzt“ bzw. „gewesen“, startbar, wiederholbar; MuG auch 15, 16", () => {
  zusage6();
});

test("Zusage 6: Wechsel 7 → 8 → … → 13 → keine → 5 – die Stufen bleiben offen (Hochwassermarke); ohne MuG öffnen 15, 16 nach der üblichen Regel", () => {
  for (const zweig of ZWEIGE) for (const [art, s0] of Object.entries(startStaende())) {
    const s = clone(s0);
    const ids = zweig === "mug" ? [...D7_IDS, ...MUG_IDS] : D7_IDS;
    for (const j of [7, 8, 9, 10, 11, 12, 13, "keine", 5]) {
      if (j === "keine") clearKlasse(s); else setKlasse(s, { jahrgang: j, zweig, dran: dranFor(j, zweig) });
      for (const id of ids) assert.ok(isUnlocked(s, NEW, id), `${zweig} ${art} ${j}: ${id}`);
    }
  }
  // ohne MuG: 15 erst nach 8 von 10 in 14, 16 nach 8 von 10 in 15
  const s = setKlasse(fresh(), { jahrgang: 9, zweig: null, dran: dranFor(9) });
  assert.ok(!isUnlocked(s, NEW, "dreiklang-15") && !isUnlocked(s, NEW, "dreiklang-16"));
  recordRound(s, "dreiklang-14", 8);
  assert.ok(isUnlocked(s, NEW, "dreiklang-15") && !isUnlocked(s, NEW, "dreiklang-16"));
  recordRound(s, "dreiklang-15", 8);
  assert.ok(isUnlocked(s, NEW, "dreiklang-16"));
});

test("Zusage 6, Gegenprobe: ein setKlasse ohne Hochwassermarke für den Dominantseptakkord fällt auf", () => {
  // Jahrgang ab 8 schneidet „Dreiklänge“ auf 10 ab und senkt die Marke: dann sind 11 bis 14 zu
  const kaputt = (s, k) => { setKlasse(s, k); if (k.jahrgang >= 8) { s.klasse = { ...s.klasse, dran: { ...s.klasse.dran, dreiklang: 10 } }; s.klasseOffen = { ...s.klasseOffen, dreiklang: 10 }; } return s; };
  assert.throws(() => zusage6(kaputt), assert.AssertionError);
});
