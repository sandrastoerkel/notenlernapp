// Jahrgang über den Lehrkraft-Link (Welle 11, Schritt 11): Tabelle, Link, Abschnitte, Öffnen
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  JAHRGAENGE, DRAN, DRAN_MUG, dranFor, parseLink, buildLink, sameKlasse, klasseText, sections, nextUp, isKlasseLink,
} from "../src/klasse.js";
import { fresh, isUnlocked, setKlasse, clearKlasse, reset, recordRound, save, load, KEY_V2, klasseOffenBis,
  migrateKlasseOffen } from "../src/store.js";
import { PACKS as ECHTE_PACKS } from "../src/packs/index.js";
import * as STORE from "../src/store.js";
import { mitHoeren } from "./hoeren-stummel.js";

// Welle 14, AP 2: Die Tabelle nennt „hoeren“; bis AP 3 das Paket einträgt, laufen die Tests mit dem Stummel des Pakets
// (test/hoeren-stummel.js), danach von selbst mit dem echten Paket
const PACKS = mitHoeren(ECHTE_PACKS);

const BASE = "https://sandrastoerkel.github.io/notenlernapp/";
const IDS = PACKS.map((p) => p.id);
const COUNT = Object.fromEntries(PACKS.map((p) => [p.id, p.levels.length]));

// Offene Stufen eines Stands (alle Pakete)
const offen = (s) => new Set(PACKS.flatMap((p) => p.levels.filter((l) => isUnlocked(s, p, l.id)).map((l) => l.id)));
const superset = (a, b) => [...b].every((id) => a.has(id));

// Spielstände für die Mengen-Tests: frisch, etwas Fortschritt, viel Fortschritt (auch über „dran“ hinaus),
// unlockAll, gespielt ohne geschafft
const STAENDE = (() => {
  const a = fresh();
  const b = fresh(); recordRound(b, "noten-1", 9); recordRound(b, "noten-2", 8); recordRound(b, "intervall-1", 10);
  const c = fresh();
  for (const p of PACKS) p.levels.slice(0, Math.ceil(p.levels.length / 2)).forEach((l) => recordRound(c, l.id, 8));
  recordRound(c, "intervall-7", 3); recordRound(c, "dreiklang-10", 2);
  const d = fresh(); d.unlockAll = true;
  // geändert (Welle 16): alt tonleitern-12 = neu tonleitern-9
  const e = fresh(); recordRound(e, "tonleitern-9", 4); recordRound(e, "dreiklang-2", 6);
  return [a, b, c, d, e];
})();
const clone = (s) => JSON.parse(JSON.stringify(s));

// Alle Einstellungen: jeder Jahrgang, beide Zweige, dazu eigene Zuschnitte (alles 0, alles voll, gemischt)
const EINSTELLUNGEN = [
  ...JAHRGAENGE.flatMap((j) => [{ jahrgang: j, zweig: null, dran: dranFor(j) }, { jahrgang: j, zweig: "mug", dran: dranFor(j, "mug") }]),
  { jahrgang: 6, zweig: null, dran: Object.fromEntries(IDS.map((id) => [id, 0])) },
  { jahrgang: 13, zweig: null, dran: { ...COUNT } },
  { jahrgang: 7, zweig: null, dran: { ...dranFor(7), intervalle: 6, dreiklang: 2 } },
];

/* ---------- Tabelle ---------- */

test("Tabelle: Jahrgänge 5 bis 13, je Paket eine Zahl 0 … Stufenzahl", () => {
  assert.deepEqual(JAHRGAENGE, [5, 6, 7, 8, 9, 10, 11, 12, 13]);
  for (const t of [DRAN, DRAN_MUG]) for (const j of JAHRGAENGE) {
    assert.deepEqual(Object.keys(t[j]).sort(), [...IDS].sort(), `Jahrgang ${j}`);
    for (const id of IDS) assert.ok(Number.isInteger(t[j][id]) && t[j][id] >= 0 && t[j][id] <= COUNT[id], `${j} ${id}`);
  }
});

test("Tabelle wie im PLAN (Welle 11, Abschnitt 4; Noten lesen 1–15 seit Welle 12)", () => {
  // Hören (Welle 14, PLAN Abschnitt 9): Jahrgang 5 bis Stufe 4, ab Jahrgang 6 alle zehn Stufen
  // geändert (Welle 16, Abschnitt 3): schritte 3 in jedem Jahrgang; Tonleitern 9 → 6 (J5), 13 → 10 (ab J6) – dieselben
  // Stufen wie vorher, nur in zwei Paketen gezählt
  assert.deepEqual(dranFor(5), { noten: 15, notenwerte: 10, schritte: 3, intervalle: 2, tonleitern: 6, dreiklang: 0, hoeren: 4 });
  assert.deepEqual(dranFor(6), { noten: 15, notenwerte: 10, schritte: 3, intervalle: 4, tonleitern: 10, dreiklang: 8, hoeren: 10 });
  for (const j of [7, 8, 9, 10, 11, 12, 13]) assert.deepEqual(dranFor(j), { noten: 15, notenwerte: 10, schritte: 3, intervalle: 4, tonleitern: 10, dreiklang: 14, hoeren: 10 }, `${j}`);
  // Reihenfolge der Schlüssel wie PACKS (Abschnitt 3)
  for (const j of JAHRGAENGE) assert.deepEqual(Object.keys(dranFor(j)), PACKS.map((p) => p.id), `${j}`);
  // Musisches Gymnasium: ab Jahrgang 6 verminderte und übermäßige Intervalle (Intervalle bis 10), ab Jahrgang 7 auch die
  // Umkehrungen des Dominantseptakkords (Dreiklänge bis 16, Welle 13, Entscheidung 3), sonst gleich
  assert.deepEqual(dranFor(5, "mug"), dranFor(5));
  for (const j of JAHRGAENGE.slice(1)) assert.deepEqual(dranFor(j, "mug"), { ...dranFor(j), intervalle: 10, ...(j >= 7 ? { dreiklang: 16 } : {}) }, `${j}`);
  assert.equal(dranFor(4), null);
  assert.equal(dranFor(14), null);
  // neues Objekt: Ändern verändert die Tabelle nicht
  const d = dranFor(6); d.noten = 0;
  assert.equal(dranFor(6).noten, 15);
});

test("Tabelle aufsteigend: kein Jahrgang hat weniger als der davor (beide Zweige), MuG nie weniger", () => {
  for (const t of [DRAN, DRAN_MUG]) for (let i = 1; i < JAHRGAENGE.length; i++) {
    for (const id of IDS) assert.ok(t[JAHRGAENGE[i]][id] >= t[JAHRGAENGE[i - 1]][id], `${JAHRGAENGE[i]} ${id}`);
  }
  for (const j of JAHRGAENGE) for (const id of IDS) assert.ok(DRAN_MUG[j][id] >= DRAN[j][id]);
});

/* ---------- Link ---------- */

test("parseLink: jede gültige Form", () => {
  assert.deepEqual(parseLink("#klasse=6", PACKS), { jahrgang: 6, zweig: null, dran: dranFor(6) });
  assert.deepEqual(parseLink("#klasse=13", PACKS), { jahrgang: 13, zweig: null, dran: dranFor(13) });
  assert.deepEqual(parseLink("#klasse=6&zweig=mug", PACKS), { jahrgang: 6, zweig: "mug", dran: dranFor(6, "mug") });
  assert.deepEqual(parseLink("#klasse=6&dran=intervalle:6,dreiklang:2", PACKS),
    { jahrgang: 6, zweig: null, dran: { ...dranFor(6), intervalle: 6, dreiklang: 2 } });
  assert.deepEqual(parseLink("#klasse=7&zweig=mug&dran=noten:0", PACKS),
    { jahrgang: 7, zweig: "mug", dran: { ...dranFor(7, "mug"), noten: 0 } });
  // geändert (Welle 16): Tonleitern hat 10 Stufen (vorher tonleitern:13)
  assert.deepEqual(parseLink("#klasse=5&dran=tonleitern:10", PACKS), { jahrgang: 5, zweig: null, dran: { ...dranFor(5), tonleitern: 10 } });
  assert.deepEqual(parseLink("#klasse=6&dran=schritte:1", PACKS), { jahrgang: 6, zweig: null, dran: { ...dranFor(6), schritte: 1 } });
  assert.deepEqual(parseLink("#klasse=keine", PACKS), { keine: true });
  // ganzer Link, ohne #, Reihenfolge der Angaben, prozentkodiert (manche Programme kodieren : und ,)
  assert.deepEqual(parseLink(BASE + "#klasse=6", PACKS), parseLink("#klasse=6", PACKS));
  assert.deepEqual(parseLink("klasse=6", PACKS), parseLink("#klasse=6", PACKS));
  assert.deepEqual(parseLink("#zweig=mug&klasse=6", PACKS), parseLink("#klasse=6&zweig=mug", PACKS));
  assert.deepEqual(parseLink("#klasse=6&dran=intervalle%3A6%2Cdreiklang%3A2", PACKS), parseLink("#klasse=6&dran=intervalle:6,dreiklang:2", PACKS));
});

test("parseLink: ungültige Links werden als Ganzes verworfen", () => {
  const BAD = [
    "", "#", "#klasse", "#klasse=", "#klasse=4", "#klasse=14", "#klasse=0", "#klasse=-6", "#klasse=6.0", "#klasse=06",
    "#klasse=sechs", "#klasse= 6", "#klasse=6 ",
    "#klasse=6&dran=noten:16", "#klasse=6&dran=foo:1", "#klasse=6&dran=noten:x", "#klasse=6&dran=noten:-1",
    "#klasse=6&dran=noten:01", "#klasse=6&dran=noten", "#klasse=6&dran=", "#klasse=6&dran=noten:3,", "#klasse=6&dran=,noten:3",
    "#klasse=6&dran=noten:3,noten:4", "#klasse=6&dran=akkorde:7", "#klasse=6&dran=dreiklang:17", "#klasse=6&dran=akkorde:1,dreiklang:2", "#klasse=6&dran=dreiklang:2,akkorde:1", "#klasse=6&dran=tonleitern:11", "#klasse=6&dran=schritte:4", /* geändert (Welle 16): vorher tonleitern:14 */
    "#klasse=6&foo=1", "#klasse=6&", "#klasse=6&&zweig=mug", "#klasse=6&klasse=7", "#klasse=6&zweig=mug&zweig=mug",
    "#klasse=6&zweig=", "#klasse=6&zweig=ja", "#klasse=6&zweig=MUG", "#Klasse=6", "#KLASSE=6", "#klasse=Keine",
    "#klasse=6&Dran=noten:3", "#klasse=6&dran=Noten:3", "#klasse=keine&zweig=mug", "#klasse=keine&dran=noten:1",
    "#zweig=mug", "#dran=noten:3", "#klasse=%E0%A4%A", "#klasse=6&dran=noten:3&dran=noten:4",
  ];
  for (const h of BAD) assert.equal(parseLink(h, PACKS), null, h);
});

test("isKlasseLink: Angaben mit klasse, zweig oder dran (auch falsch geschrieben), sonst nicht", () => {
  for (const h of ["#klasse=6", "#klasse=keine", "#Klasse=6", "#dran=noten:3", "#zweig=mug", "#klasse", BASE + "#klasse=99"]) assert.ok(isKlasseLink(h), h);
  for (const h of ["", "#", "#lehrkraft", "#lernen", BASE, "#klassen=6"]) assert.ok(!isKlasseLink(h), h);
});

test("buildLink: nur Abweichungen von der Voreinstellung; Rundlauf mit parseLink für alle Einstellungen", () => {
  assert.equal(buildLink(BASE, { jahrgang: 6, zweig: null, dran: dranFor(6) }, PACKS), BASE + "#klasse=6");
  assert.equal(buildLink(BASE, { jahrgang: 6, zweig: "mug", dran: dranFor(6, "mug") }, PACKS), BASE + "#klasse=6&zweig=mug");
  assert.equal(buildLink(BASE, { jahrgang: 6, zweig: null, dran: { ...dranFor(6), dreiklang: 2, intervalle: 6 } }, PACKS),
    BASE + "#klasse=6&dran=intervalle:6,dreiklang:2");
  assert.equal(buildLink(BASE, null, PACKS), BASE + "#klasse=keine");
  assert.equal(buildLink(BASE, { keine: true }, PACKS), BASE + "#klasse=keine");
  assert.equal(buildLink(BASE + "#alt", { jahrgang: 9, zweig: null, dran: dranFor(9) }, PACKS), BASE + "#klasse=9");
  for (const k of EINSTELLUNGEN) assert.deepEqual(parseLink(buildLink(BASE, k, PACKS), PACKS), k, JSON.stringify(k));
  assert.deepEqual(parseLink(buildLink(BASE, null, PACKS), PACKS), { keine: true });
  assert.throws(() => buildLink(BASE, { jahrgang: 4, zweig: null, dran: {} }, PACKS));
  assert.throws(() => buildLink(BASE, { jahrgang: 6, zweig: null, dran: { ...dranFor(6), noten: 16 } }, PACKS));
});

test("sameKlasse und klasseText", () => {
  const a = parseLink("#klasse=6", PACKS);
  assert.ok(sameKlasse(a, { jahrgang: 6, zweig: null, dran: dranFor(6) }));
  assert.ok(sameKlasse(null, null) && sameKlasse(null, undefined));
  assert.ok(!sameKlasse(a, null) && !sameKlasse(null, a));
  assert.ok(!sameKlasse(a, parseLink("#klasse=7", PACKS)));
  assert.ok(!sameKlasse(a, parseLink("#klasse=6&zweig=mug", PACKS)));
  assert.ok(!sameKlasse(a, parseLink("#klasse=6&dran=noten:7", PACKS)));
  // 5 und 5 MuG haben dieselbe Tabelle, sind aber verschiedene Einstellungen
  assert.ok(!sameKlasse(parseLink("#klasse=5", PACKS), parseLink("#klasse=5&zweig=mug", PACKS)));
  assert.equal(klasseText(a), "Jahrgang 6");
  assert.equal(klasseText(parseLink("#klasse=6&zweig=mug", PACKS)), "Jahrgang 6, Musisches Gymnasium");
  assert.equal(klasseText(parseLink("#klasse=6&dran=dreiklang:2", PACKS)), "Jahrgang 6, eigene Auswahl");
  assert.equal(klasseText(parseLink("#klasse=6&zweig=mug&dran=dreiklang:2", PACKS)), "Jahrgang 6, Musisches Gymnasium, eigene Auswahl");
  assert.equal(klasseText(null), "");
});

/* ---------- Öffnen: der Jahrgang öffnet, er schließt nie ---------- */

test("offenMitKlasse ⊇ offenOhneKlasse für jede Einstellung und jeden Spielstand; alles bis „dran“ ist offen", () => {
  for (const s0 of STAENDE) {
    const ohne = offen(s0);
    for (const k of EINSTELLUNGEN) {
      const s = setKlasse(clone(s0), k);
      const mit = offen(s);
      assert.ok(superset(mit, ohne), `${JSON.stringify(k)}`);
      for (const p of PACKS) for (const l of p.levels) if (l.no <= k.dran[p.id]) assert.ok(mit.has(l.id), `${l.id} bei ${klasseText(k)}`);
      // Fortschritt bleibt
      assert.deepEqual(s.levels, s0.levels);
      assert.equal(s.xp, s0.xp);
    }
  }
});

test("Jahrgang 6: Intervalle 3 und 4 sofort offen, 5 nicht (ohne Fortschritt); Jetzt-dran-Stufen ebenso", () => {
  const s = setKlasse(fresh(), parseLink("#klasse=6", PACKS));
  const P = Object.fromEntries(PACKS.map((p) => [p.id, p]));
  assert.ok(isUnlocked(s, P.intervalle, "intervall-3") && isUnlocked(s, P.intervalle, "intervall-4"));
  assert.ok(!isUnlocked(s, P.intervalle, "intervall-5"));
  assert.ok(isUnlocked(s, P.dreiklang, "dreiklang-8") && !isUnlocked(s, P.dreiklang, "dreiklang-9"));
  assert.ok(isUnlocked(s, P.tonleitern, "tonleitern-10")); // geändert (Welle 16): alt tonleitern-13
  assert.ok(isUnlocked(s, P.schritte, "schritte-3"));
});

test("Wechsel 7 → 5 → keine schließt keine gespielte oder nach der üblichen Regel offene Stufe", () => {
  for (const s0 of STAENDE) {
    const s = clone(s0);
    const regel = offen(s0);
    const gespielt = new Set(Object.entries(s0.levels).filter(([, v]) => v.played > 0).map(([id]) => id));
    setKlasse(s, parseLink("#klasse=7", PACKS));
    const bei7 = offen(s);
    // Zwischendurch geübt: was in Jahrgang 7 offen war und gespielt wird, bleibt danach offen
    recordRound(s, "dreiklang-14", 3);
    gespielt.add("dreiklang-14");
    setKlasse(s, parseLink("#klasse=5", PACKS));
    const bei5 = offen(s);
    clearKlasse(s);
    const keine = offen(s);
    for (const set of [bei7, bei5, keine]) {
      assert.ok(superset(set, regel));
      assert.ok([...gespielt].every((id) => set.has(id)));
    }
    assert.ok(superset(bei5, keine));
    assert.ok(bei7.has("dreiklang-14"));
  }
});

test("setKlasse / clearKlasse: nur klasse und die Marke ändern sich; unbrauchbare Einstellung wird abgewiesen", () => {
  const s = STAENDE[2], before = clone(s);
  const t = setKlasse(clone(s), parseLink("#klasse=6", PACKS));
  assert.deepEqual({ ...t, klasse: null, klasseOffen: {} }, { ...before, klasse: null, klasseOffen: {} });
  assert.deepEqual(t.klasse, { jahrgang: 6, zweig: null, dran: dranFor(6) });
  // Marke auch für „Hören“ (Welle 14, PLAN Abschnitt 9, Hochwassermarke klasseOffen.hoeren)
  assert.deepEqual(t.klasseOffen, { noten: 15, notenwerte: 10, schritte: 3, intervalle: 4, tonleitern: 10, dreiklang: 8, hoeren: 10 }); // geändert (Welle 16)
  assert.deepEqual(clearKlasse(t).klasse, null);
  assert.deepEqual(t.klasseOffen, { noten: 15, notenwerte: 10, schritte: 3, intervalle: 4, tonleitern: 10, dreiklang: 8, hoeren: 10 }); // geändert (Welle 16)
  for (const bad of [null, { keine: true }, { jahrgang: 4, zweig: null, dran: {} }, { jahrgang: 6, zweig: "x", dran: {} },
    { jahrgang: 6, zweig: null }, { jahrgang: 6, zweig: null, dran: { noten: -1 } }, { jahrgang: 6, zweig: null, dran: { noten: 1.5 } }]) {
    const u = clone(s);
    assert.throws(() => setKlasse(u, bad));
    assert.deepEqual(u, before);
  }
});

test("Ungültiger Link fasst den Spielstand nicht an (auch nicht im Speicher)", () => {
  const data = new Map();
  const storage = { getItem: (k) => (data.has(k) ? data.get(k) : null), setItem: (k, v) => data.set(k, String(v)) };
  const s = STAENDE[1];
  setKlasse(s, parseLink("#klasse=5", PACKS));
  save(s, storage);
  const raw = data.get(KEY_V2);
  for (const h of ["#klasse=99", "#klasse=6&dran=noten:16", "#klasse=6&foo=1", "#Klasse=6"]) {
    assert.equal(parseLink(h, PACKS), null);
    assert.equal(data.get(KEY_V2), raw);
  }
  assert.deepEqual(load(storage).klasse, { jahrgang: 5, zweig: null, dran: dranFor(5) });
  clearKlasse(s);
});

test("Kaputte gespeicherte Einstellung öffnet nichts zusätzlich und sperrt nichts", () => {
  for (const klasse of [{}, { dran: null }, { dran: { noten: "8" } }, { dran: { noten: -3 } }, { dran: [8] }, "6"]) {
    const s = { ...fresh(), klasse };
    assert.deepEqual(offen(s), offen(fresh()), JSON.stringify(klasse));
    migrateKlasseOffen(s);
    assert.deepEqual(offen(s), offen(fresh()), `nach dem Laden: ${JSON.stringify(klasse)}`);
  }
  // kaputte Marke ebenso
  for (const klasseOffen of [null, "8", [8], { noten: "8" }, { noten: -3 }, { noten: 2.5 }]) {
    assert.deepEqual(offen({ ...fresh(), klasseOffen }), offen(fresh()), JSON.stringify(klasseOffen));
  }
});

/* ---------- Hochwassermarke (Korrektur nach der Prüfung, W-A1) ---------- */

// Alle Übergänge zwischen zwei Einstellungen (jeder Jahrgang, beide Zweige, eigene Zuschnitte) und das Entfernen:
// offen danach ⊇ offen davor – für jeden Spielstand. Dann stimmt „Dein Fortschritt bleibt, es schließt sich nichts.“
test("Marke: Entfernen, Senken und Wechsel schließen nichts (alle Jahrgänge 5–13, MuG, eigene Auswahl)", () => {
  for (const s0 of STAENDE) {
    for (const a of EINSTELLUNGEN) {
      const s = setKlasse(clone(s0), a);
      const davor = offen(s);
      const entfernt = offen(clearKlasse(clone(s)));
      assert.ok(superset(entfernt, davor), `entfernt nach ${klasseText(a)}`);
      for (const b of EINSTELLUNGEN) {
        const t = setKlasse(clone(s), b);
        assert.ok(superset(offen(t), davor), `${klasseText(a)} → ${klasseText(b)}`);
      }
    }
  }
});

test("Marke: 7 → 5 → keine – alles aus Jahrgang 7 bleibt offen; Abschnitte folgen der aktuellen Einstellung", () => {
  const s = setKlasse(fresh(), parseLink("#klasse=7", PACKS));
  const bei7 = offen(s);
  assert.ok(bei7.has("dreiklang-14") && bei7.has("tonleitern-10") && bei7.has("schritte-3") && bei7.has("intervall-4"));
  setKlasse(s, parseLink("#klasse=5", PACKS));
  assert.ok(superset(offen(s), bei7));
  // „Jetzt dran“ und „Darüber hinaus“ richten sich nach Jahrgang 5: Dreiklänge sind „Darüber hinaus“, aber offen
  const sec = sections(s, PACKS);
  assert.ok(sec.hinaus.includes("dreiklang-14") && !sec.jetzt.includes("dreiklang-14"));
  assert.equal(nextUp(s, PACKS), "noten-1");
  clearKlasse(s);
  assert.ok(superset(offen(s), bei7));
  assert.equal(sections(s, PACKS), null);
  // die Marke ist das Maximum aller übernommenen Einstellungen (MuG: Intervalle bis 10)
  setKlasse(s, parseLink("#klasse=6&zweig=mug", PACKS));
  setKlasse(s, parseLink("#klasse=6", PACKS));
  assert.equal(klasseOffenBis(s, "intervalle"), 10);
  assert.ok(isUnlocked(s, PACKS.find((p) => p.id === "intervalle"), "intervall-10"));
  // eine abgewiesene Einstellung lässt auch die Marke, wie sie war
  const vorher = clone(s);
  assert.throws(() => setKlasse(s, { jahrgang: 6, zweig: null, dran: { noten: 99.5 } }));
  assert.deepEqual(s, vorher);
});

test("Marke: alter Stand mit Jahrgang ohne Marke bekommt beim Laden die Marke = aktuelles „dran“", () => {
  const data = new Map();
  const storage = { getItem: (k) => (data.has(k) ? data.get(k) : null), setItem: (k, v) => data.set(k, String(v)) };
  const old = { ...fresh(), klasse: { jahrgang: 6, zweig: "mug", dran: dranFor(6, "mug") } };
  delete old.klasseOffen;
  data.set(KEY_V2, JSON.stringify(old));
  const s = load(storage);
  assert.deepEqual(s.klasseOffen, dranFor(6, "mug"));
  // gespeichert, und beim nächsten Laden ändert sich nichts mehr
  assert.deepEqual(JSON.parse(data.get(KEY_V2)).klasseOffen, dranFor(6, "mug"));
  assert.equal(migrateKlasseOffen(s), false);
  // danach entfernt: alles bleibt offen
  const davor = offen(s);
  clearKlasse(s);
  assert.ok(superset(offen(s), davor));
  // eine höhere Marke wird nie gesenkt
  const t = { ...fresh(), klasse: { jahrgang: 5, zweig: null, dran: dranFor(5) }, klasseOffen: { dreiklang: 16, intervalle: 10 } };
  migrateKlasseOffen(t);
  assert.deepEqual(t.klasseOffen, { ...dranFor(5), dreiklang: 16, intervalle: 10 });
});

test("reset behält klasse und die Marke", () => {
  const s = setKlasse(clone(STAENDE[2]), parseLink("#klasse=7&zweig=mug", PACKS));
  const r = reset(s);
  assert.deepEqual(r.klasse, { jahrgang: 7, zweig: "mug", dran: dranFor(7, "mug") });
  assert.deepEqual(r.levels, {});
  // nach dem Zurücksetzen ist alles bis „dran“ weiter offen
  assert.ok(superset(offen(r), new Set(["intervall-10", "dreiklang-16", "noten-15"])));
  // Marke wie die Einstellung: bleibt, auch nach Entfernen und Zurücksetzen (was der Jahrgang geöffnet hat)
  clearKlasse(s);
  const r2 = reset(s);
  assert.deepEqual(r2.klasseOffen, dranFor(7, "mug"));
  assert.ok(superset(offen(r2), new Set(["intervall-10", "dreiklang-16", "noten-15"])));
});

/* ---------- Abschnitte der Startseite ---------- */

const withK = (h, s = fresh()) => setKlasse(clone(s), parseLink(h, PACKS));
const allIds = PACKS.flatMap((p) => p.levels.map((l) => l.id));
const upTo = (d) => PACKS.flatMap((p) => p.levels.filter((l) => l.no <= d[p.id]).map((l) => l.id));

test("sections: Jahrgang 5 ohne Fortschritt – alles aus „dran“ in „Jetzt dran“", () => {
  const sec = sections(withK("#klasse=5"), PACKS);
  assert.deepEqual(sec.jetzt, upTo(dranFor(5)));
  assert.deepEqual(sec.gewesen, []);
  assert.deepEqual(sec.hinaus, allIds.filter((id) => !sec.jetzt.includes(id)));
});

test("sections: Jahrgang 7 ohne Fortschritt – „Jetzt dran“ = Dreiklänge 5 und 6, alles andere bis „dran“ war schon dran", () => {
  const sec = sections(withK("#klasse=7"), PACKS);
  // Welle 13: neu in Jahrgang 7 sind die Stufen 9 bis 14 von „Dreiklänge“ (Stufendreiklänge, Dominantseptakkord)
  const neu7 = [9, 10, 11, 12, 13, 14].map((n) => `dreiklang-${n}`);
  assert.deepEqual(sec.jetzt, neu7);
  assert.deepEqual(sec.gewesen, upTo(dranFor(7)).filter((id) => !neu7.includes(id)));
  assert.deepEqual(sec.hinaus, ["intervall-5", "intervall-6", "intervall-7", "intervall-8", "intervall-9", "intervall-10", "dreiklang-15", "dreiklang-16"]);
  assert.equal(nextUp(withK("#klasse=7"), PACKS), "dreiklang-9");
});

test("sections: Jahrgang 9 – „Jetzt dran“ leer, nextUp null", () => {
  const sec = sections(withK("#klasse=9"), PACKS);
  assert.deepEqual(sec.jetzt, []);
  assert.equal(nextUp(withK("#klasse=9"), PACKS), null);
  assert.equal(sections(fresh(), PACKS), null);
  assert.equal(nextUp(fresh(), PACKS), null);
});

test("sections: Geschafftes wandert nach „Schon dran gewesen“; jede Stufe steht in genau einem Abschnitt", () => {
  const s = fresh(); recordRound(s, "dreiklang-9", 8); recordRound(s, "dreiklang-10", 7);
  const sec = sections(withK("#klasse=7", s), PACKS);
  assert.deepEqual(sec.jetzt, [10, 11, 12, 13, 14].map((n) => `dreiklang-${n}`));
  assert.ok(sec.gewesen.includes("dreiklang-9"));
  assert.equal(nextUp(withK("#klasse=7", s), PACKS), "dreiklang-10");
  // Jahrgang 6 MuG: vom Jahrgang 5 (gleiche Tabelle) kommen Intervalle 3–10 dazu
  assert.deepEqual(sections(withK("#klasse=6&zweig=mug"), PACKS).jetzt.filter((id) => id.startsWith("intervall-")),
    ["intervall-3", "intervall-4", "intervall-5", "intervall-6", "intervall-7", "intervall-8", "intervall-9", "intervall-10"]);
  for (const k of EINSTELLUNGEN) for (const s0 of STAENDE) {
    const sc = sections(setKlasse(clone(s0), k), PACKS);
    const all = [...sc.jetzt, ...sc.gewesen, ...sc.hinaus];
    assert.equal(all.length, allIds.length);
    assert.deepEqual(new Set(all), new Set(allIds));
  }
});

/* ---------- Tonarten-Auswahl vz (Welle 13, Schritt 1; PLAN Welle 13, Abschnitt 9) ---------- */
// Kanonische Form: vz steht nur in Link und Einstellung, wenn es von 4 abweicht; fehlt es, gilt 4.
import { VZ_MIN, VZ_MAX, VZ_STANDARD, VZ_WERTE, vzOf } from "../src/klasse.js";

test("vz: Konstanten 2 … 7, Voreinstellung 4", () => {
  assert.equal(VZ_MIN, 2);
  assert.equal(VZ_MAX, 7);
  assert.equal(VZ_STANDARD, 4);
  assert.deepEqual([...VZ_WERTE], [2, 3, 4, 5, 6, 7]);
  assert.ok(Object.isFrozen(VZ_WERTE));
});

test("vz: Rundlauf parseLink(buildLink(…)) für alle Jahrgänge × Zweig × vz 2 … 7 × Zuschnitt; vz nur ≠ 4 im Link", () => {
  let n = 0;
  for (const j of JAHRGAENGE) for (const zweig of [null, "mug"]) for (const vz of VZ_WERTE) {
    const zuschnitte = [dranFor(j, zweig), Object.fromEntries(IDS.map((id) => [id, 0])), { ...COUNT }];
    for (const dran of zuschnitte) {
      const k = { jahrgang: j, zweig, dran: { ...dran }, vz };
      const link = buildLink(BASE, k, PACKS);
      const want = vz === 4 ? { jahrgang: j, zweig, dran: { ...dran } } : { ...k };
      assert.deepEqual(parseLink(link, PACKS), want, link);
      assert.equal(link.includes("vz="), vz !== 4, link);
      if (vz !== 4) assert.ok(link.endsWith(`&vz=${vz}`), link);
      // nur die vier Angaben klasse, zweig, dran, vz
      const keys = link.slice(link.indexOf("#") + 1).split("&").map((p) => p.split("=")[0]);
      assert.ok(keys.every((key) => ["klasse", "zweig", "dran", "vz"].includes(key)), link);
      n++;
    }
  }
  assert.equal(n, 9 * 2 * 6 * 3);
  // ohne vz und mit vz: 4 dasselbe
  assert.equal(buildLink(BASE, { jahrgang: 7, zweig: null, dran: dranFor(7), vz: 4 }, PACKS), BASE + "#klasse=7");
  assert.equal(buildLink(BASE, { jahrgang: 7, zweig: null, dran: dranFor(7), vz: 3 }, PACKS), BASE + "#klasse=7&vz=3");
  assert.equal(buildLink(BASE, { jahrgang: 7, zweig: "mug", dran: { ...dranFor(7, "mug"), noten: 3 }, vz: 2 }, PACKS),
    BASE + "#klasse=7&zweig=mug&dran=noten:3&vz=2");
  // ausdrücklich vz=4 im Link: angenommen, ergibt die kanonische Form ohne vz
  assert.deepEqual(parseLink("#klasse=7&vz=4", PACKS), parseLink("#klasse=7", PACKS));
  // Reihenfolge beliebig
  assert.deepEqual(parseLink("#vz=3&klasse=7", PACKS), { jahrgang: 7, zweig: null, dran: dranFor(7), vz: 3 });
  assert.deepEqual(parseLink("#klasse=7&vz%3D3", PACKS), { jahrgang: 7, zweig: null, dran: dranFor(7), vz: 3 });
  // ungültiges vz in buildLink: Fehler statt eines Links, den parseLink verwürfe
  for (const vz of [1, 8, 0, -4, 3.5, "3", NaN]) assert.throws(() => buildLink(BASE, { jahrgang: 7, zweig: null, dran: dranFor(7), vz }, PACKS), String(vz));
});

test("vz: jede ungültige Form verwirft den ganzen Link", () => {
  const BAD = [
    "#klasse=7&vz=", "#klasse=7&vz", "#klasse=7&vz=1", "#klasse=7&vz=8", "#klasse=7&vz=0", "#klasse=7&vz=03", "#klasse=7&vz=04",
    "#klasse=7&vz=-3", "#klasse=7&vz=3.0", "#klasse=7&vz=+3", "#klasse=7&vz= 3", "#klasse=7&vz=drei", "#klasse=7&vz=3&vz=3",
    "#klasse=7&vz=3&vz=4", "#klasse=7&Vz=3", "#klasse=7&VZ=3", "#klasse=keine&vz=3", "#vz=3", "#klasse=7&vz=7x", "#klasse=7&vz=12",
  ];
  for (const h of BAD) assert.equal(parseLink(h, PACKS), null, h);
  // Gegenprobe: jede gültige Zahl wird angenommen
  for (const vz of VZ_WERTE) assert.ok(parseLink(`#klasse=7&vz=${vz}`, PACKS), String(vz));
  // auch #vz=… allein ist eine (verunglückte) Jahrgangs-Angabe: app.js zeigt dann den Hinweis
  for (const h of ["#vz=3", "#klasse=6&vz=9", "#VZ=3"]) assert.ok(isKlasseLink(h), h);
  assert.ok(!isKlasseLink("#vzx=3"));
});

test("vz: sameKlasse (fehlendes vz = 4) – ein Link, der nur vz ändert, ist eine andere Einstellung", () => {
  const a = parseLink("#klasse=7", PACKS);
  assert.ok(sameKlasse(a, { ...a, vz: 4 }));
  assert.ok(sameKlasse({ ...a, vz: 4 }, a));
  for (const vz of VZ_WERTE.filter((v) => v !== 4)) {
    const b = parseLink(`#klasse=7&vz=${vz}`, PACKS);
    assert.ok(!sameKlasse(a, b) && !sameKlasse(b, a), String(vz));
    assert.ok(sameKlasse(b, { ...a, vz }));
    for (const w of VZ_WERTE) assert.equal(sameKlasse(b, { ...a, vz: w }), w === vz);
  }
});

test("vz: klasseText hängt die Tonarten zuletzt an (Jahrgang, MuG, eigene Auswahl, Tonarten)", () => {
  assert.equal(klasseText(parseLink("#klasse=7&vz=3", PACKS)), "Jahrgang 7, Tonarten bis 3 Vorzeichen");
  assert.equal(klasseText(parseLink("#klasse=7&vz=4", PACKS)), "Jahrgang 7");
  assert.equal(klasseText(parseLink("#klasse=7&zweig=mug&vz=7", PACKS)), "Jahrgang 7, Musisches Gymnasium, Tonarten bis 7 Vorzeichen");
  assert.equal(klasseText(parseLink("#klasse=7&zweig=mug&dran=noten:3&vz=2", PACKS)),
    "Jahrgang 7, Musisches Gymnasium, eigene Auswahl, Tonarten bis 2 Vorzeichen");
  assert.equal(klasseText(parseLink("#klasse=9&dran=noten:3&vz=5", PACKS)), "Jahrgang 9, eigene Auswahl, Tonarten bis 5 Vorzeichen");
  // vz allein ist keine „eigene Auswahl“ der Stufen
  for (const vz of VZ_WERTE) assert.ok(!klasseText({ jahrgang: 6, zweig: null, dran: dranFor(6), vz }).includes("eigene Auswahl"));
  // unbrauchbares vz (nur in beschädigten Ständen): wie 4
  assert.equal(klasseText({ jahrgang: 6, zweig: null, dran: dranFor(6), vz: 9 }), "Jahrgang 6");
});

test("vz: vzOf liest klasse.vz; ohne Spielstand, ohne Jahrgang oder unbrauchbar 4", () => {
  for (const vz of VZ_WERTE) assert.equal(vzOf({ ...fresh(), klasse: { jahrgang: 7, zweig: null, dran: dranFor(7), vz } }), vz);
  for (const s of [undefined, null, {}, fresh(), { klasse: null }, { klasse: "7" }, { klasse: { jahrgang: 7, dran: {} } }]) assert.equal(vzOf(s), 4);
  for (const vz of [1, 8, 0, "3", 3.5, null, -2]) assert.equal(vzOf({ klasse: { jahrgang: 7, dran: {}, vz } }), 4, String(vz));
});

test("vz: setKlasse speichert vz (nur ≠ 4), hebt die Marke wie bisher; clearKlasse entfernt es; Ungültiges wird abgewiesen", () => {
  for (const s0 of STAENDE) for (const vz of VZ_WERTE) {
    const k = parseLink(`#klasse=7&vz=${vz}`, PACKS);
    const ohne = setKlasse(clone(s0), parseLink("#klasse=7", PACKS));
    const s = setKlasse(clone(s0), k);
    assert.deepEqual(s.klasse, vz === 4 ? { jahrgang: 7, zweig: null, dran: dranFor(7) } : { jahrgang: 7, zweig: null, dran: dranFor(7), vz });
    assert.equal(vzOf(s), vz);
    // Marke, Fortschritt und alles andere wie ohne vz
    assert.deepEqual({ ...s, klasse: null }, { ...ohne, klasse: null });
    assert.deepEqual(offen(s), offen(ohne));
    clearKlasse(s);
    assert.equal(s.klasse, null);
    assert.equal(vzOf(s), 4);
    assert.deepEqual(s.klasseOffen, ohne.klasseOffen);
  }
  // vz: 4 und vz: null gespeichert wie ohne
  assert.deepEqual(setKlasse(fresh(), { ...parseLink("#klasse=6", PACKS), vz: 4 }).klasse, { jahrgang: 6, zweig: null, dran: dranFor(6) });
  assert.deepEqual(setKlasse(fresh(), { ...parseLink("#klasse=6", PACKS), vz: null }).klasse, { jahrgang: 6, zweig: null, dran: dranFor(6) });
  for (const vz of [1, 8, 0, "3", 3.5, NaN]) {
    const u = clone(STAENDE[2]);
    const before = clone(u);
    assert.throws(() => setKlasse(u, { ...parseLink("#klasse=6", PACKS), vz }), String(vz));
    assert.deepEqual(u, before);
  }
});

test("vz: Zusage 7 (Teil) – ein Wechsel der Tonarten-Auswahl schließt nichts und fasst keinen Fortschritt an", () => {
  // jeder Wechsel vz → vz' (auch über „Jahrgang entfernen“), für jeden Stand und jeden Jahrgang × Zweig
  for (const s0 of STAENDE) for (const j of JAHRGAENGE) for (const zweig of [null, "mug"]) {
    const s = setKlasse(clone(s0), { jahrgang: j, zweig, dran: dranFor(j, zweig) });
    const vorher = offen(s);
    const fest = { levels: clone(s.levels), rep: clone(s.rep), notes: clone(s.notes), xp: s.xp, klasseOffen: clone(s.klasseOffen) };
    for (const vz of [...VZ_WERTE, ...[...VZ_WERTE].reverse(), "keine", 3, "keine", 7]) {
      if (vz === "keine") clearKlasse(s); else setKlasse(s, { jahrgang: j, zweig, dran: dranFor(j, zweig), vz });
      assert.deepEqual(offen(s), vorher, `${j} ${zweig} ${vz}`);
      assert.deepEqual({ levels: s.levels, rep: s.rep, notes: s.notes, xp: s.xp, klasseOffen: s.klasseOffen }, fest);
    }
  }
});

/* ---------- Welle 13: alte Links mit dem Paket „Dreiklänge und Quintenzirkel“ (akkorde) ---------- */

test("Welle 13: jeder Link, den das alte buildLink erzeugen konnte, wird angenommen und öffnet mindestens die alten Bilder", () => {
  const { RENAMED_AKKORDE, ALTE_VOREINSTELLUNG_AKKORDE } = STORE;
  const P = Object.fromEntries(PACKS.map((p) => [p.id, p]));
  for (const j of JAHRGAENGE) for (const zweig of [null, "mug"]) for (let m = 0; m <= 6; m++) {
    // altes buildLink: dran nur, wenn es von der alten Voreinstellung abweicht
    const h = `#klasse=${j}${zweig ? "&zweig=mug" : ""}${m !== ALTE_VOREINSTELLUNG_AKKORDE(j) ? `&dran=akkorde:${m}` : ""}`;
    const k = parseLink(h, PACKS);
    assert.ok(k, h);
    assert.ok(!("akkorde" in k.dran), h);
    const s = setKlasse(fresh(), k);
    for (let i = 1; i <= m; i++) {
      const bild = RENAMED_AKKORDE[`akkorde-${i}`];
      if (!bild) continue; // alt 5 „Quintenzirkel“ entfällt
      assert.ok(isUnlocked(s, P.dreiklang, bild), `${h}: ${bild}`);
      assert.ok(Number(bild.split("-")[1]) <= k.dran.dreiklang, `${h}: ${bild} bis ${k.dran.dreiklang}`);
    }
    // ohne dran: die neue Voreinstellung
    if (m === ALTE_VOREINSTELLUNG_AKKORDE(j)) assert.equal(k.dran.dreiklang, dranFor(j, zweig).dreiklang, h);
    else assert.equal(k.dran.dreiklang, STORE.DRAN_AKKORDE[m], h);
    // buildLink schreibt nur noch dreiklang
    assert.ok(!buildLink("https://x/", k, PACKS).includes("akkorde"), h);
  }
  // alte und neue Paket-ID im selben Link, doppelt oder außerhalb 0 … 6: verworfen
  for (const h of ["#klasse=7&dran=akkorde:2,dreiklang:4", "#klasse=7&dran=akkorde:2,akkorde:3", "#klasse=7&dran=akkorde:7", "#klasse=7&dran=akkorde:01"]) {
    assert.equal(parseLink(h, PACKS), null, h);
  }
  // ohne das Paket „Dreiklänge“ (Stummel-Liste) ist akkorde unbekannt
  assert.equal(parseLink("#klasse=7&dran=akkorde:2", PACKS.filter((p) => p.id !== "dreiklang")), null);
});

/* ---------- Welle 16: Paket schritte, Tonleitern mit 10 Stufen (Entscheidung 6, Zusage 8) ---------- */

test("Welle 16, Zusage 8: alte Links dran=tonleitern:n – n = 0 … 10 mit neuer Bedeutung, 11 … 13 ungültig; öffnen nur mehr", () => {
  // Stände: die fünf aus STAENDE, dazu je einer mit gesetztem Jahrgang 13 (MuG) mit und ohne Marke (ohne Marke wie
  // ein Stand von vor der Marke, Gegenprobe: setKlasse ohne raiseKlasseOffen des bisherigen klasse)
  const mitJ13 = STAENDE.flatMap((s0) => {
    const a = setKlasse(clone(s0), parseLink("#klasse=13&zweig=mug", PACKS));
    const b = clone(a); b.klasseOffen = {};
    return [a, b];
  });
  for (const j of [5, 6, 13]) for (const zweig of [null, "mug"]) {
    const kopf = `#klasse=${j}${zweig ? "&zweig=mug" : ""}`;
    for (let n = 0; n <= 13; n++) {
      const k = parseLink(`${kopf}&dran=tonleitern:${n}`, PACKS);
      if (n > 10) { assert.equal(k, null, `${kopf} tonleitern:${n}`); continue; }
      // schritte aus der Voreinstellung des Jahrgangs, tonleitern = n (kein Umrechnen)
      assert.deepEqual(k, { jahrgang: j, zweig, dran: { ...dranFor(j, zweig), tonleitern: n } }, `${kopf} tonleitern:${n}`);
      assert.equal(k.dran.schritte, 3);
      for (const s0 of [...STAENDE, ...mitJ13]) {
        const vorher = offen(s0);
        const t = setKlasse(clone(s0), k);
        assert.ok(superset(offen(t), vorher), `${kopf} tonleitern:${n}`);
        // die Stufen bis n und alle drei Tonschritte sind danach offen
        for (let m = 1; m <= n; m++) assert.ok(offen(t).has(`tonleitern-${m}`), `${kopf} tonleitern:${n} → ${m}`);
        for (let m = 1; m <= 3; m++) assert.ok(offen(t).has(`schritte-${m}`));
      }
    }
  }
});

test("Welle 16: buildLink nennt schritte und tonleitern nur bei Abweichung; Link liest sich zurück", () => {
  for (const j of JAHRGAENGE) {
    assert.equal(buildLink(BASE, { jahrgang: j, zweig: null, dran: dranFor(j) }, PACKS), `${BASE}#klasse=${j}`);
  }
  const k = { jahrgang: 6, zweig: null, dran: { ...dranFor(6), schritte: 2, tonleitern: 4 } };
  const link = buildLink(BASE, k, PACKS);
  assert.equal(link, `${BASE}#klasse=6&dran=schritte:2,tonleitern:4`);
  assert.deepEqual(parseLink(link, PACKS), k);
  for (let n = 0; n <= 3; n++) assert.deepEqual(parseLink(`#klasse=5&dran=schritte:${n}`, PACKS).dran.schritte, n);
  assert.equal(parseLink("#klasse=5&dran=schritte:4", PACKS), null);
  assert.throws(() => buildLink(BASE, { jahrgang: 6, zweig: null, dran: { ...dranFor(6), tonleitern: 11 } }, PACKS));
});
