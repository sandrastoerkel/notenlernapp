// Welle 14, AP 2: Zusagen zu „Hören“ in Jahrgang, Spielstand und Wiederholen (docs/PLAN.md, Welle 14, Abschnitt 10,
// Zusagen 1 bis 4) – über alle Zustände, nicht über Beispiele. Läuft gegen den Stummel des Pakets
// (test/hoeren-stummel.js), bis AP 3 das echte Paket in PACKS einträgt; danach von selbst gegen das echte Paket.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  JAHRGAENGE, dranFor, dranBis, dranOf, NEU_SEIT_W14, parseLink, buildLink, sameKlasse, klasseText, sections,
} from "../src/klasse.js";
import {
  fresh, load, save, KEY_V1, KEY_V2, isUnlocked, setKlasse, clearKlasse, klasseDran, klasseOffenBis, migrateKlasseOffen,
  MIGRATION_INTERVALLE, MIGRATION_TONLEITERN, MIGRATION_NOTENWERTE, MIGRATION_NOTEN, MIGRATION_DREIKLANG,
  MIGRATION_WIEDERHOLEN, MIGRATION_SCHRITTE, recordRound,
} from "../src/store.js";
import {
  reviewPlan, due, applyReview, withGuess, boxIds, inBox, needsOf, basicsPlan, basicsOffer, stepNeedsOf, hearOnlyWaiting,
  isHearLevel,
} from "../src/repeat.js";
import { PACKS as ECHTE_PACKS } from "../src/packs/index.js";
import { mitHoeren, HOEREN_ID } from "./hoeren-stummel.js";

const PACKS = mitHoeren(ECHTE_PACKS);
const HOEREN = PACKS.find((p) => p.id === HOEREN_ID);
const ANDERE = PACKS.filter((p) => p.id !== HOEREN_ID);
// geändert (Welle Hören 2, AP 5a; PLAN Welle „Hören 2“, Abschnitt 8, Z11 und Z13, Planprüfung B3): mit „Hören 2“ gibt
// es zwei Hörpakete. HOER_IDS sind jetzt alle Hörstufen aus PACKS (aus level.hear abgeleitet, nicht aus der Paket-ID;
// bis AP 5a: die Stufen von „Hören“); HOEREN_IDS bleiben die Stufen von „Hören“ (Tests zu dran.hoeren), ANDERE bleibt
// für die Tests zu dran.hoeren. OHNE_HOEREN: die Pakete nur mit ihren Stufen ohne hear (Vergleich „mit und ohne
// Hörstufen“ für needsOf und basicsPlan); HOERSTUFEN: alle Stufen mit hear.
const HOEREN_IDS = HOEREN.levels.map((l) => l.id);
const ALLE_STUFEN = PACKS.flatMap((p) => p.levels);
const HOERSTUFEN = ALLE_STUFEN.filter((l) => l.hear);
const HOER_IDS = HOERSTUFEN.map((l) => l.id);
const OHNE_HOEREN = PACKS.map((p) => ({ ...p, levels: p.levels.filter((l) => !l.hear) })).filter((p) => p.levels.length);
const HEUTE = "2026-12-04";
const NOW = new Date("2026-12-04T12:00:00");
const ZWEIGE = [null, "mug"];
const clone = (x) => JSON.parse(JSON.stringify(x));
const ohne = (o, key) => { const c = { ...o }; delete c[key]; return c; };
function memStorage(init = {}) {
  const data = { ...init };
  let writes = 0;
  return { data, get writes() { return writes; }, getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { writes++; data[k] = String(v); } };
}

// Alle Einstellungen: Jahrgang × Zweig × { hoeren fehlt, 0 … 10 } (die anderen Pakete mit der Voreinstellung)
const WERTE = [undefined, ...Array.from({ length: HOEREN.levels.length + 1 }, (_, i) => i)];
const EINSTELLUNGEN = JAHRGAENGE.flatMap((j) => ZWEIGE.flatMap((zweig) => WERTE.map((h) => {
  const dran = ohne(dranFor(j, zweig), "hoeren");
  return { jahrgang: j, zweig, dran: h === undefined ? dran : { ...dran, hoeren: h } };
})));
// erwartetes „dran bis“ von „Hören“
const bisVon = (k) => ("hoeren" in k.dran ? k.dran.hoeren : dranFor(k.jahrgang, k.zweig).hoeren);

test("Tabelle: Hören in Jahrgang 5 bis Stufe 4, ab 6 alle zehn; MuG gleich; NEU_SEIT_W14", () => {
  // geändert (Welle Kadenz, AP 6): „kadenz“ kam nach dem Start der Jahrgänge dazu und steht deshalb auch in der Liste
  // (PLAN Welle Kadenz, Abschnitt 6 und F14; ohne Eintrag stünde das Paket in Jahrgang 7 unter „Darüber hinaus“)
  // geändert (Welle Hören 2, AP 5a): ebenso „klang“ (PLAN Welle „Hören 2“, Abschnitt 7; Nachprüfung B1)
  assert.deepEqual([...NEU_SEIT_W14], ["hoeren", "kadenz", "klang"]);
  for (const z of ZWEIGE) for (const j of JAHRGAENGE) assert.equal(dranFor(j, z).hoeren, j === 5 ? 4 : 10, `${j} ${z}`);
  assert.ok(Object.isFrozen(NEU_SEIT_W14));
});

test("dranBis: Wert aus dran; fehlt hoeren → Voreinstellung; fehlt ein altes Paket → 0; Unbrauchbares → 0", () => {
  for (const k of EINSTELLUNGEN) {
    assert.equal(dranBis(k, "hoeren"), bisVon(k), JSON.stringify(k));
    assert.equal(dranOf(k, "hoeren"), bisVon(k));
    assert.equal(klasseDran({ klasse: k }, "hoeren"), bisVon(k));
    for (const p of ANDERE) {
      assert.equal(dranBis(k, p.id), k.dran[p.id]);
      // geändert (Welle Kadenz, AP 6): „kadenz“ steht in NEU_SEIT_W14 – fehlt es, gilt wie bei „hoeren“ die
      // Voreinstellung des Jahrgangs und Zweigs (bis AP 5 war kadenz nicht in PACKS, also nicht in ANDERE)
      const fehlt = NEU_SEIT_W14.includes(p.id) ? dranFor(k.jahrgang, k.zweig)[p.id] : 0;
      assert.equal(dranBis({ ...k, dran: ohne(k.dran, p.id) }, p.id), fehlt, `${p.id} fehlt = ${fehlt}`);
      assert.equal(klasseDran({ klasse: { ...k, dran: ohne(k.dran, p.id) } }, p.id), fehlt);
    }
  }
  for (const bad of [null, undefined, -1, 1.5, "3", [], {}]) {
    assert.equal(dranBis({ jahrgang: 6, zweig: null, dran: { hoeren: bad } }, "hoeren"), 0, String(bad));
  }
  // ohne Einstellung, ohne gültigen Jahrgang, ohne dran
  assert.equal(dranBis(null, "hoeren"), 0);
  assert.equal(klasseDran(fresh(), "hoeren"), 0);
  assert.equal(dranBis({ jahrgang: 4, zweig: null, dran: {} }, "hoeren"), 0);
  assert.equal(dranBis({ jahrgang: 6, zweig: null }, "hoeren"), 10);
  assert.equal(dranBis({ jahrgang: 5, zweig: null, dran: [] }, "hoeren"), 4);
  assert.equal(dranBis({ jahrgang: 6, zweig: null, dran: {} }, "unbekannt"), 0);
});

test("Zusage 2: fehlendes dran.hoeren = Voreinstellung – sections und isUnlocked für jede Einstellung", () => {
  let n = 0;
  for (const k of EINSTELLUNGEN) {
    const bis = bisVon(k);
    const prev = dranFor(k.jahrgang - 1, k.zweig);
    const vor = Math.min(prev ? prev.hoeren : 0, bis);
    // gespeicherte Einstellung (wie von einem alten Link: ohne Marke für hoeren) und über setKlasse gesetzt
    const alt = Object.assign(fresh(), { klasse: clone(k), klasseOffen: ohne(k.dran, "hoeren") });
    const neu = setKlasse(fresh(), clone(k));
    for (const s of [alt, neu]) {
      const sec = sections(s, PACKS);
      for (const l of HOEREN.levels) {
        const want = l.no > bis ? "hinaus" : l.no <= vor ? "gewesen" : "jetzt";
        assert.ok(sec[want].includes(l.id), `${JSON.stringify(k)} ${l.id} ${want}`);
        assert.equal(isUnlocked(s, HOEREN, l.id), l.no === 1 || l.no <= bis, `${JSON.stringify(k)} ${l.id}`);
        n++;
      }
      assert.equal(klasseOffenBis(s, "hoeren"), bis);
    }
  }
  assert.equal(n, EINSTELLUNGEN.length * 2 * HOEREN.levels.length);
});

test("Zusage 2: alter Link fragt nicht noch einmal (sameKlasse), Text ohne „eigene Auswahl“, Rundlauf", () => {
  for (const j of JAHRGAENGE) for (const zweig of ZWEIGE) {
    const def = dranFor(j, zweig);
    const altK = { jahrgang: j, zweig, dran: ohne(def, "hoeren") };
    // der alte Link (ohne hoeren) und der neue (aus der Voreinstellung) ergeben dieselbe Einstellung
    const link = `#klasse=${j}${zweig ? "&zweig=mug" : ""}`;
    assert.ok(sameKlasse(altK, parseLink(link, PACKS)), link);
    assert.ok(sameKlasse(parseLink(link, PACKS), altK), link);
    assert.ok(sameKlasse(altK, { jahrgang: j, zweig, dran: def }));
    assert.equal(buildLink("", altK, PACKS), link);
    assert.ok(sameKlasse(parseLink(buildLink("", altK, PACKS), PACKS), altK));
    assert.equal(klasseText(altK), klasseText({ jahrgang: j, zweig, dran: def }));
    assert.ok(!klasseText(altK).includes("eigene Auswahl"), klasseText(altK));
    // ein anderer Wert für hoeren ist eine andere Einstellung („eigene Auswahl“)
    for (let h = 0; h <= HOEREN.levels.length; h++) {
      const k = { jahrgang: j, zweig, dran: { ...def, hoeren: h } };
      assert.equal(sameKlasse(altK, k), h === def.hoeren, `${j} ${zweig} ${h}`);
      assert.equal(klasseText(k).includes("eigene Auswahl"), h !== def.hoeren);
      assert.ok(sameKlasse(parseLink(buildLink("", k, PACKS), PACKS), k));
    }
  }
  // parseLink nennt hoeren immer (auch ohne das Paket: dieselbe Voreinstellung)
  for (const packs of [PACKS, ANDERE]) {
    assert.equal(parseLink("#klasse=5", packs).dran.hoeren, 4);
    assert.equal(parseLink("#klasse=6&zweig=mug", packs).dran.hoeren, 10);
  }
  // hoeren:n im Link nur, wenn es das Paket gibt
  assert.equal(parseLink("#klasse=6&dran=hoeren:3", PACKS).dran.hoeren, 3);
  assert.equal(parseLink("#klasse=6&dran=hoeren:3", ANDERE), null);
  assert.equal(parseLink("#klasse=6&dran=hoeren:11", PACKS), null);
});

test("Zusage 2: ein Wechsel des Jahrgangs (auch Entfernen) schließt keine Stufe von „Hören“ – alle Paare", () => {
  const ziele = [...EINSTELLUNGEN, null];
  let n = 0;
  for (const a of EINSTELLUNGEN) {
    // Ausgangslage wie nach dem Laden eines alten Stands: Einstellung ohne Marke für hoeren
    const s0 = Object.assign(fresh(), { klasse: clone(a), klasseOffen: ohne(a.dran, "hoeren") });
    migrateKlasseOffen(s0);
    // geändert (Welle Hören 2, AP 5a): HOEREN_IDS (die Stufen von „Hören“), weil HOER_IDS jetzt beide Hörpakete nennt
    const vorher = HOEREN_IDS.filter((id) => isUnlocked(s0, HOEREN, id));
    for (const b of ziele) {
      const s = clone(s0);
      if (b) setKlasse(s, clone(b)); else clearKlasse(s);
      for (const id of vorher) assert.ok(isUnlocked(s, HOEREN, id), `${JSON.stringify(a)} → ${JSON.stringify(b)}: ${id}`);
      n++;
    }
  }
  assert.equal(n, EINSTELLUNGEN.length * (EINSTELLUNGEN.length + 1));
});

test("Zusage 2: setKlasse hebt die Marke für „Hören“ auch bei einer Einstellung ohne hoeren (Marke trägt die Einstellung)", () => {
  for (const k of EINSTELLUNGEN) {
    const s = setKlasse(fresh(), clone(k));
    assert.equal(s.klasseOffen.hoeren ?? 0, bisVon(k), JSON.stringify(k));
    // gespeichert wird die Einstellung, wie sie kam (kein hoeren dazu)
    assert.deepEqual(s.klasse.dran, k.dran);
  }
});

test("Zusage 2: gespeicherter alter Stand mit Jahrgang – nach dem Laden offen, nach „Jahrgang entfernen“ weiter offen", () => {
  for (const j of JAHRGAENGE) for (const zweig of ZWEIGE) {
    const dran = ohne(dranFor(j, zweig), "hoeren");
    const raw = { ...fresh(), klasse: { jahrgang: j, zweig, dran }, klasseOffen: { ...dran } };
    const s = load(memStorage({ [KEY_V2]: JSON.stringify(raw) }), NOW, boxIds(PACKS));
    const bis = j === 5 ? 4 : 10;
    for (const l of HOEREN.levels) assert.equal(isUnlocked(s, HOEREN, l.id), l.no <= bis || l.no === 1, `${j} ${l.id}`);
    clearKlasse(s);
    for (const l of HOEREN.levels) assert.equal(isUnlocked(s, HOEREN, l.id), l.no <= bis || l.no === 1, `entfernt ${j} ${l.id}`);
    assert.equal(s.klasseOffen.hoeren, bis);
  }
});

/* ---------- Zusage 1: alter Stand bleibt gleich ---------- */

// geändert (Welle 16): sieben Marker (dazu "schritte-neu"); „vor W13“ ohne beide neueren Marker, dazu „vor W16“
const MARKER = [MIGRATION_INTERVALLE, MIGRATION_TONLEITERN, MIGRATION_NOTENWERTE, MIGRATION_NOTEN, MIGRATION_DREIKLANG, MIGRATION_SCHRITTE, MIGRATION_WIEDERHOLEN];
// Stände aller Zeiten: v1, vor Welle 7 (keine Marker), vor 11 (ohne „wiederholen“), vor 12, vor 13, vor 16, aktuell
// (frisch, mit Jahrgang jedes Jahrgangs und Zweigs, mit Kasten)
function alteStaende() {
  const out = [];
  out.push({ name: "v1", storage: { [KEY_V1]: JSON.stringify({ xp: 50, levels: { 1: { stars: 2, best: 8, played: 1 } }, current: 2 }) } });
  const stufen = [
    { name: "vor W7", migrated: [] },
    { name: "vor W11", migrated: [MIGRATION_INTERVALLE, MIGRATION_TONLEITERN, MIGRATION_NOTENWERTE] },
    { name: "vor W12", migrated: [MIGRATION_INTERVALLE, MIGRATION_TONLEITERN, MIGRATION_NOTENWERTE, MIGRATION_WIEDERHOLEN] },
    { name: "vor W13", migrated: MARKER.filter((m) => m !== MIGRATION_DREIKLANG && m !== MIGRATION_SCHRITTE) },
    { name: "vor W16", migrated: MARKER.filter((m) => m !== MIGRATION_SCHRITTE) },
  ];
  for (const st of stufen) {
    out.push({ name: st.name, storage: { [KEY_V2]: JSON.stringify({ ...fresh(), migrated: st.migrated, levels: { "noten-1": { stars: 2, best: 9, played: 1 } } }) } });
    out.push({ name: `${st.name} mit Jahrgang`, storage: { [KEY_V2]: JSON.stringify({ ...fresh(), migrated: st.migrated,
      klasse: { jahrgang: 6, zweig: null, dran: { noten: 8, notenwerte: 6, intervalle: 4, tonleitern: 8, ...(st.migrated.includes(MIGRATION_DREIKLANG) ? { dreiklang: 8 } : { akkorde: 4 }) } } }) } });
  }
  out.push({ name: "frisch", storage: { [KEY_V2]: JSON.stringify(fresh()) }, aktuell: true });
  for (const j of JAHRGAENGE) for (const zweig of ZWEIGE) {
    const dran = ohne(dranFor(j, zweig), "hoeren");
    const s = { ...fresh(), klasse: { jahrgang: j, zweig, dran }, klasseOffen: { ...dran } };
    recordRound(s, "noten-2", 9, NOW);
    s.rep = { "noten-2": { fach: 2, faellig: HEUTE, zuletzt: "2026-12-01" } };
    out.push({ name: `W13 Jahrgang ${j} ${zweig}`, storage: { [KEY_V2]: JSON.stringify(s) }, aktuell: true });
  }
  return out;
}

test("Zusage 1: Laden legt nichts zu „Hören“ an; ein aktueller Stand wird beim Laden nicht geschrieben und bleibt gleich", () => {
  for (const st of alteStaende()) {
    const mem = memStorage(st.storage);
    const s = load(mem, NOW, boxIds(PACKS));
    const json = JSON.stringify(s);
    assert.ok(!json.includes("hoeren"), `${st.name}: ${json}`);
    assert.ok(MARKER.every((m) => s.migrated.includes(m)), `${st.name}: kein Marker fehlt, keiner kommt dazu`);
    assert.equal(s.migrated.length, MARKER.length, st.name);
    if (st.aktuell) {
      assert.equal(mem.writes, 0, `${st.name}: nicht geschrieben`);
      assert.deepEqual(s, JSON.parse(st.storage[KEY_V2]), st.name);
      // speichern und wieder laden: gleich
      save(s, mem);
      assert.deepEqual(load(mem, NOW, boxIds(PACKS)), s, st.name);
    }
  }
});

/* ---------- Zusage 3: nichts anderes hängt an „Hören“ ---------- */

// geändert (Welle Hören 2, AP 5a; Z11): „anderes Paket“ → „Stufe ohne hear“ (aus level.hear über alle PACKS), „auf
// Hören“ → „auf eine Hörstufe“ (beide Hörpakete); die Erwartung bleibt so streng wie vorher (kein Ziel mit hear, kein
// Ziel aus „Hören“, Voraussetzungen mit und ohne Hörstufen dieselben). Dazu: jede Stufe von „Hören 2“ ist eine
// Hörstufe (sonst fiele sie hier aus der Prüfung heraus).
test("Zusage 3: keine Kante aus einer Stufe ohne hear auf eine Hörstufe (needs, stepNeeds, requires)", () => {
  const klang = ECHTE_PACKS.find((p) => p.id === "klang");
  assert.ok(klang && klang.levels.length === 8 && klang.levels.every((l) => l.hear === true), "jede Stufe von „Hören 2“ hört");
  assert.equal(HOER_IDS.length, 18, "Hören 10 + Hören 2 8 (aus dem Code nachgezählt)");
  let n = 0;
  for (const p of ECHTE_PACKS) for (const l of p.levels.filter((x) => !x.hear)) {
    const ziele = [...needsOf(PACKS, l.id), ...(Array.isArray(l.stepNeeds) ? l.stepNeeds.flat() : []), ...(l.requires ? [l.requires] : [])];
    for (let i = 0; i < 3; i++) ziele.push(...(stepNeedsOf(l, null, i) || []));
    for (const id of ziele) assert.ok(!HOER_IDS.includes(id) && !String(id).startsWith("hoeren"), `${l.id} → ${id}`);
    // die Voraussetzungen sind mit und ohne Hörstufen dieselben
    assert.deepEqual(needsOf(PACKS, l.id), needsOf(OHNE_HOEREN, l.id), l.id);
    n++;
  }
  assert.equal(n, 82 - 10, "jede Stufe ohne hear (82 Stufen der Pakete ohne „Hören 2“ minus 10 aus „Hören“)");
});

// Ergebnisse in „Hören“: nichts, alles geschafft, alles gespielt und schwach, gemischt, mit Kasten und Marke
// geändert (Welle Hören 2, AP 5a; Z11): über die Hörstufen beider Pakete (HOER_IDS, Kasten aus HOERSTUFEN), Marke
// für beide Pakete
function hoerErgebnisse() {
  const out = [{}];
  const all = (best) => Object.fromEntries(HOER_IDS.map((id) => [id, { stars: best >= 8 ? 3 : 0, best, played: 2, last: best, day: HEUTE }]));
  out.push({ levels: all(10) }, { levels: all(2) });
  out.push({ levels: Object.fromEntries(HOER_IDS.filter((_, i) => i % 3 === 0).map((id) => [id, { stars: 2, best: 9, played: 1, last: 9, day: HEUTE }])) });
  out.push({ levels: all(9), rep: Object.fromEntries(boxIds([{ levels: HOERSTUFEN }]).map((id, i) => [id, { fach: 1 + (i % 5), faellig: HEUTE, zuletzt: "2026-12-01" }])), klasseOffen: { hoeren: 10, klang: 8 } });
  out.push({ basics: Object.fromEntries(HOER_IDS.map((id) => [id, HEUTE])), basicsOk: Object.fromEntries(HOER_IDS.map((id) => [id, HEUTE])) });
  return out;
}
const mitErgebnis = (s, e) => {
  const t = clone(s);
  t.levels = { ...t.levels, ...(e.levels || {}) };
  t.rep = { ...t.rep, ...(e.rep || {}) };
  if (e.klasseOffen) t.klasseOffen = { ...t.klasseOffen, ...e.klasseOffen };
  if (e.basics) t.basics = { ...(t.basics || {}), ...e.basics };
  if (e.basicsOk) t.basicsOk = { ...(t.basicsOk || {}), ...e.basicsOk };
  return t;
};

// geändert (Welle Hören 2, AP 5a; Z11): „Hören“ → beide Hörpakete, „andere Stufe“ → jede Stufe ohne hear (aus
// level.hear über alle PACKS); fremd über HOER_IDS (beide Pakete); needsOf/basicsPlan gegen OHNE_HOEREN; nicht gelockert
test("Zusage 3: kein Ergebnis in einer Hörstufe ändert isUnlocked, sections, needsOf, basicsPlan oder basicsOffer einer Stufe ohne hear", () => {
  const basis = [fresh()];
  const b = fresh(); for (const p of ANDERE) p.levels.slice(0, 3).forEach((l) => recordRound(b, l.id, 8, NOW)); basis.push(b);
  for (const j of [5, 6, 9]) basis.push(setKlasse(fresh(), { jahrgang: j, zweig: null, dran: dranFor(j) }));
  basis.push(Object.assign(fresh(), { klasse: { jahrgang: 7, zweig: "mug", dran: ohne(dranFor(7, "mug"), "hoeren") } }));
  let n = 0;
  for (const s0 of basis) {
    const sec0 = sections(s0, PACKS);
    for (const e of hoerErgebnisse()) {
      const s = mitErgebnis(s0, e);
      const sec = sections(s, PACKS);
      const fremd = (list) => (list || []).filter((id) => !HOER_IDS.includes(id));
      if (sec0) for (const key of ["jetzt", "gewesen", "hinaus"]) assert.deepEqual(fremd(sec[key]), fremd(sec0[key]), key);
      for (const p of PACKS) for (const l of p.levels.filter((x) => !x.hear)) {
        assert.equal(isUnlocked(s, p, l.id), isUnlocked(s0, p, l.id), `${l.id}`);
        assert.deepEqual(needsOf(PACKS, l.id), needsOf(OHNE_HOEREN, l.id));
        assert.deepEqual(basicsPlan(PACKS, l.id), basicsPlan(OHNE_HOEREN, l.id));
        assert.deepEqual(basicsOffer(s, PACKS, l.id, HEUTE), basicsOffer(s0, PACKS, l.id, HEUTE), l.id);
        n++;
      }
    }
  }
  assert.ok(n > 1000);
});

/* ---------- Zusage 4: ohne Ton kein Nachteil ---------- */

// geändert (Welle Hören 2, AP 5a; Z13, Planprüfung B3 und Nachprüfung C1): die Hörstufen im Kasten beider Pakete
// (aus level.hear; bis AP 5a: boxIds([HOEREN])), die anderen aus den Stufen ohne hear
const KASTEN_HOEREN = boxIds([{ levels: HOERSTUFEN }]);
const KASTEN_ANDERE = boxIds(OHNE_HOEREN);
// Kasten-Stände: jede Teilmenge der Hör-Stufen im Kasten (fällig oder nicht, verschiedene Fächer), dazu keine, eine
// oder vier fällige Stufen anderer Pakete
function kastenStaende() {
  const out = [];
  const andere = [[], [KASTEN_ANDERE[0]], KASTEN_ANDERE.slice(3, 7)];
  for (let maske = 0; maske < 1 << KASTEN_HOEREN.length; maske++) for (const a of andere) for (const faellig of [HEUTE, "2026-11-20", "2026-12-06"]) {
    const rep = {};
    KASTEN_HOEREN.forEach((id, i) => { if (maske & (1 << i)) rep[id] = { fach: 1 + ((i + maske) % 5), faellig: i % 2 ? HEUTE : faellig, zuletzt: "2026-11-01" }; });
    a.forEach((id, i) => { rep[id] = { fach: 1 + (i % 5), faellig: i % 2 ? "2026-11-28" : HEUTE, zuletzt: "2026-11-01" }; });
    out.push(Object.assign(fresh(), { rep }));
  }
  return out;
}
// Pakete ohne das Feld hear (für den Vergleich „ohne Ton aus wie bisher“)
const OHNE_HEAR = PACKS.map((p) => ({ ...p, levels: p.levels.map((l) => ohne(l, "hear")) }));

test("Zusage 4: Wiederholen ohne Ton nimmt keine Hörstufe, wie ohne sie; mit Ton wie bisher", () => {
  let n = 0;
  for (const s of kastenStaende()) {
    const stumm = { ...s, muted: true };
    const plan = reviewPlan(stumm, PACKS, HEUTE);
    // geändert (Welle Hören 2, AP 5a): die Stufe aus allen Paketen (bis AP 5a nur aus „Hören“)
    for (const e of plan) assert.ok(!isHearLevel(ALLE_STUFEN.find((l) => l.id === e.id)) && !HOER_IDS.includes(e.id), e.id);
    // genau der Plan, als wären die Hörstufen nicht im Kasten
    const ohneHoeren = { ...stumm, rep: Object.fromEntries(Object.entries(s.rep).filter(([id]) => !HOER_IDS.includes(id))) };
    assert.deepEqual(plan, reviewPlan(ohneHoeren, PACKS, HEUTE));
    // mit Ton: hear spielt keine Rolle (wie vor Welle 14)
    assert.deepEqual(reviewPlan(s, PACKS, HEUTE), reviewPlan(s, OHNE_HEAR, HEUTE));
    // ohne Ton, aber Pakete ohne hear: nichts wird ausgelassen (erkannt nur über level.hear)
    assert.deepEqual(reviewPlan(stumm, OHNE_HEAR, HEUTE), reviewPlan(s, PACKS, HEUTE));
    // reviewPlan liest nur
    assert.deepEqual(stumm.rep, s.rep);
    n++;
  }
  // geändert (Welle Hören 2, AP 5a): 2⁵ → 2⁹ Teilmengen – neun Hörstufen im Kasten (Hören 2, 4, 6, 8, 10 und Hören 2
  // 2, 4, 6, 8), je drei Stände der anderen Pakete und drei Fälligkeiten: 2⁹ · 3 · 3 = 4608
  assert.equal(KASTEN_HOEREN.length, 9);
  assert.equal(n, 2 ** 9 * 3 * 3);
  assert.equal(n, 4608);
});

test("Zusage 4: nach einer Runde „Wiederholen“ ohne Ton sind die Hörstufen unverändert im Kasten und weiter fällig", () => {
  for (const s0 of kastenStaende()) for (const richtig of [0, 0.5, 1]) {
    const s = { ...clone(s0), muted: true };
    const vorher = clone(s.rep);
    const faelligVorher = due(s, PACKS, HEUTE).filter((id) => HOER_IDS.includes(id));
    const plan = reviewPlan(s, PACKS, HEUTE);
    const per = plan.map((e) => ({ id: e.id, n: e.n, ok: Math.round(e.n * richtig) }));
    applyReview(s, withGuess(per, plan), HEUTE);
    for (const id of HOER_IDS) assert.deepEqual(s.rep[id], vorher[id], id);
    assert.deepEqual(due(s, PACKS, HEUTE).filter((id) => HOER_IDS.includes(id)), faelligVorher);
    // mit Ton danach: dieselben Hörstufen kommen in den Plan wie vorher mit Ton
    const laut = { ...s, muted: false };
    const vorherLaut = reviewPlan({ ...s0, muted: false }, PACKS, HEUTE).filter((e) => HOER_IDS.includes(e.id)).map((e) => e.id);
    const jetztLaut = reviewPlan(laut, PACKS, HEUTE).map((e) => e.id).filter((id) => HOER_IDS.includes(id));
    for (const id of jetztLaut) assert.ok(faelligVorher.includes(id));
    if (!plan.length) assert.deepEqual(jetztLaut, vorherLaut);
  }
});

test("hearOnlyWaiting: nur bei Ton aus und nur Hörstufen fällig", () => {
  for (const s of kastenStaende()) for (const muted of [true, false]) {
    const t = { ...s, muted };
    const d = due(t, PACKS, HEUTE);
    const want = muted && d.length > 0 && d.every((id) => HOER_IDS.includes(id));
    assert.equal(hearOnlyWaiting(t, PACKS, HEUTE), want, JSON.stringify(t.rep));
    if (want) assert.deepEqual(reviewPlan(t, PACKS, HEUTE), []);
  }
  // die Hörstufen im Kasten sind genau die ohne Hilfen (2, 4, 6, 8, 10)
  // geändert (Welle Hören 2, AP 5a; Nachprüfung C1): die Hörstufen ohne Hilfen beider Pakete, je Paket mit Nummern:
  // hoeren 2, 4, 6, 8, 10 und klang 2, 4, 6, 8
  assert.deepEqual(KASTEN_HOEREN, HOERSTUFEN.filter(inBox).map((l) => l.id));
  const paketVon = (id) => PACKS.find((p) => p.levels.some((l) => l.id === id));
  const nummern = {};
  for (const id of KASTEN_HOEREN) {
    const p = paketVon(id);
    (nummern[p.id] ||= []).push(p.levels.find((l) => l.id === id).no);
  }
  assert.deepEqual(nummern, { hoeren: [2, 4, 6, 8, 10], klang: [2, 4, 6, 8] });
});

/* ---------- Prüfung M1: ohne Web Audio kein Nachteil (Zusage 4, „nichts anderes hängt davon ab“) ---------- */

test("Zusage 4 ohne Web Audio: „Wiederholen“ lässt die Hörstufen aus wie bei Ton aus, die anderen Stufen kommen dran", () => {
  let n = 0;
  for (const s of kastenStaende()) for (const muted of [false, true]) {
    const t = { ...s, muted };
    const plan = reviewPlan(t, PACKS, HEUTE, { sound: false });
    // genau der Plan bei Ton aus
    assert.deepEqual(plan, reviewPlan({ ...s, muted: true }, PACKS, HEUTE));
    for (const e of plan) assert.ok(!HOER_IDS.includes(e.id), e.id);
    // sind andere Stufen fällig, kommen sie in die Runde (keine Sperre über „Hören“)
    const andere = due(t, PACKS, HEUTE).filter((id) => !HOER_IDS.includes(id));
    assert.equal(plan.length > 0, andere.length > 0);
    // mit Web Audio (sound: true oder ohne Angabe) wie bisher
    assert.deepEqual(reviewPlan(t, PACKS, HEUTE, { sound: true }), reviewPlan(t, PACKS, HEUTE));
    assert.deepEqual(t.rep, s.rep);
    n++;
  }
  // geändert (Welle Hören 2, AP 5a): 2⁹ Teilmengen der neun Hörstufen im Kasten (wie oben) · 3 · 3 · 2 = 9216
  assert.equal(n, 2 ** 9 * 3 * 3 * 2);
  assert.equal(n, 9216);
});

/* ---------- Welle Kadenz, AP 6: Zusage Z9 – „Kadenz“ im Jahrgang wie „Hören“ (PLAN Welle Kadenz, Abschnitte 6–8) ---------- */

const KADENZ = PACKS.find((p) => p.id === "kadenz");
const KADENZ_IDS = KADENZ.levels.map((l) => l.id);
// Voreinstellung „dran bis“ von „Kadenz“: Jahrgang 5 und 6 nichts, ab 7 alle acht Stufen; MuG gleich
const kadenzBis = (j) => (j >= 7 ? 8 : 0);
// Jahrgang × Zweig × { kadenz fehlt (Einstellung von vor der Welle), 0 … 8 }, die anderen Pakete mit der Voreinstellung
const K_WERTE = [undefined, ...Array.from({ length: KADENZ.levels.length + 1 }, (_, i) => i)];
const K_EINSTELLUNGEN = JAHRGAENGE.flatMap((j) => ZWEIGE.flatMap((zweig) => K_WERTE.map((h) => {
  const dran = ohne(dranFor(j, zweig), "kadenz");
  return { jahrgang: j, zweig, dran: h === undefined ? dran : { ...dran, kadenz: h } };
})));

test("Welle Kadenz, Z9: dranBis(k, \"kadenz\") = Wert bzw. Voreinstellung (5, 6: 0; ab 7: 8) für jeden Jahrgang × Zweig × Wert", () => {
  assert.equal(KADENZ.levels.length, 8);
  for (const z of ZWEIGE) for (const j of JAHRGAENGE) assert.equal(dranFor(j, z).kadenz, kadenzBis(j), `${j} ${z}`);
  for (const k of K_EINSTELLUNGEN) {
    const want = "kadenz" in k.dran ? k.dran.kadenz : kadenzBis(k.jahrgang);
    assert.equal(dranBis(k, "kadenz"), want, JSON.stringify(k));
    assert.equal(dranOf(k, "kadenz"), want);
    assert.equal(klasseDran({ klasse: k }, "kadenz"), want);
  }
});

test("Welle Kadenz, Z9: Stand ohne dran.kadenz – Abschnitte (7 jetzt, ab 8 gewesen, 5/6 hinaus), kein neuer Dialog, nichts schließt sich", () => {
  let n = 0;
  for (const j of JAHRGAENGE) for (const zweig of ZWEIGE) {
    const def = dranFor(j, zweig), altK = { jahrgang: j, zweig, dran: ohne(def, "kadenz") };
    const want = j === 7 ? "jetzt" : j >= 8 ? "gewesen" : "hinaus";
    // gespeicherter Stand von vor der Welle (Einstellung und Marke ohne kadenz), geladen wie auf dem Gerät
    const raw = { ...fresh(), klasse: clone(altK), klasseOffen: ohne(altK.dran, "hoeren") };
    recordRound(raw, "noten-2", 9, NOW);
    const vorher = Object.fromEntries(ANDERE.map((p) => [p.id, p.levels.filter((l) => isUnlocked(raw, p, l.id)).map((l) => l.id)]));
    const mem = memStorage({ [KEY_V2]: JSON.stringify(raw) });
    const s = load(mem, NOW, boxIds(PACKS));
    assert.ok(!JSON.stringify(s).includes("kadenz"), `${j} ${zweig}: Laden legt nichts zu „Kadenz“ an`);
    const sec = sections(s, PACKS);
    for (const id of KADENZ_IDS) { assert.ok(sec[want].includes(id), `${j} ${zweig} ${id} ${want}`); n++; }
    for (const l of KADENZ.levels) assert.equal(isUnlocked(s, KADENZ, l.id), l.no === 1 || l.no <= kadenzBis(j), `${j} ${zweig} ${l.id}`);
    // keine Stufe der anderen Pakete wechselt durch das Update von offen zu gesperrt
    for (const p of ANDERE) for (const id of vorher[p.id]) assert.ok(isUnlocked(s, p, id), `${j} ${zweig} ${id}`);
    // der Link desselben Jahrgangs ist dieselbe Einstellung (kein neuer Dialog), ohne „eigene Auswahl“
    const link = `#klasse=${j}${zweig ? "&zweig=mug" : ""}`;
    assert.ok(sameKlasse(s.klasse, parseLink(link, PACKS)), link);
    assert.ok(sameKlasse(parseLink(link, PACKS), s.klasse), link);
    assert.equal(buildLink("", s.klasse, PACKS), link);
    assert.ok(!klasseText(s.klasse).includes("eigene Auswahl"), klasseText(s.klasse));
    // ein anderer Wert für kadenz ist eine andere Einstellung
    for (let h = 0; h <= KADENZ.levels.length; h++) assert.equal(sameKlasse(altK, { ...altK, dran: { ...altK.dran, kadenz: h } }), h === def.kadenz);
    // „Jahrgang entfernen“ schließt nichts
    const offen = KADENZ_IDS.filter((id) => isUnlocked(s, KADENZ, id));
    clearKlasse(s);
    for (const id of offen) assert.ok(isUnlocked(s, KADENZ, id), `entfernt ${j} ${zweig} ${id}`);
  }
  assert.equal(n, JAHRGAENGE.length * ZWEIGE.length * KADENZ_IDS.length);
});

/* ---------- Welle Hören 2, AP 5b: Zusage Z9 – „Hören 2“ im Jahrgang (PLAN Welle „Hören 2“, Abschnitte 7 und 8) ---------- */

// Paket aus PACKS über den Titel (nicht über die ID): eine andere Paket-ID fiele hier auf
const KLANG = PACKS.find((p) => p.title === "Hören 2");
const KLANG_ID = KLANG.id;
const KLANG_IDS = KLANG.levels.map((l) => l.id);
// Voreinstellung „dran bis“ von „Hören 2“ (Abschnitt 7): Jahrgang 5 nichts, 6 bis Stufe 4, ab 7 alle acht; MuG gleich
const klangBis = (j) => (j === 5 ? 0 : j === 6 ? 4 : 8);
// Jahrgang × Zweig × { klang fehlt (Einstellung von vor der Welle), 0 … 8 }, die anderen Pakete mit der Voreinstellung
const KL_WERTE = [undefined, ...Array.from({ length: KLANG.levels.length + 1 }, (_, i) => i)];
const KL_EINSTELLUNGEN = JAHRGAENGE.flatMap((j) => ZWEIGE.flatMap((zweig) => KL_WERTE.map((h) => {
  const dran = ohne(dranFor(j, zweig), KLANG_ID);
  return { jahrgang: j, zweig, dran: h === undefined ? dran : { ...dran, [KLANG_ID]: h } };
})));

test("Welle Hören 2, Z9: dranBis(k, \"klang\") = Wert bzw. Voreinstellung (5: 0, 6: 4, ab 7: 8) für jeden Jahrgang × Zweig × {mit, ohne dran.klang}", () => {
  assert.equal(KLANG_ID, "klang");
  assert.equal(KLANG.levels.length, 8);
  assert.ok(NEU_SEIT_W14.includes(KLANG_ID));
  for (const z of ZWEIGE) for (const j of JAHRGAENGE) assert.equal(dranFor(j, z)[KLANG_ID], klangBis(j), `${j} ${z}`);
  let ohneKlang = 0;
  for (const k of KL_EINSTELLUNGEN) {
    const mit = KLANG_ID in k.dran;
    if (!mit) ohneKlang++;
    const want = mit ? k.dran[KLANG_ID] : klangBis(k.jahrgang);
    assert.equal(dranBis(k, KLANG_ID), want, JSON.stringify(k));
    assert.equal(dranOf(k, KLANG_ID), want);
    assert.equal(klasseDran({ klasse: k }, KLANG_ID), want);
    // „Hören 2“ ändert kein „dran bis“ der anderen Pakete
    for (const p of PACKS) if (p.id !== KLANG_ID) assert.equal(dranBis(k, p.id), dranBis({ ...k, dran: { ...k.dran, [KLANG_ID]: 0 } }, p.id), `${p.id} ${JSON.stringify(k)}`);
  }
  assert.equal(ohneKlang, JAHRGAENGE.length * ZWEIGE.length);
  assert.equal(KL_EINSTELLUNGEN.length, JAHRGAENGE.length * ZWEIGE.length * 10);
});

// Stand Plan Z9 (Prüfung AP 5a, C1, [OFFEN Sandra]): ein fehlender Schlüssel klang folgt der Voreinstellung des
// Jahrgangs – auch, wenn ein alter Link „Hören“ abgewählt hat (dran=hoeren:0). Entscheidet Sandra anders, wird dieser
// Test umgedreht (Änderung in dranBis).
test("Welle Hören 2, Z9 (Stand Plan, Prüfung AP 5a C1 offen): alter Link mit dran=hoeren:0 – „Hören 2“ folgt trotzdem der Voreinstellung", () => {
  for (const zweig of ZWEIGE) {
    const z = zweig ? "&zweig=mug" : "";
    // a) der alte Link, in dieser App gelesen: parseLink setzt die Voreinstellung für jedes nicht genannte Paket
    const k6 = parseLink(`#klasse=6${z}&dran=hoeren:0`, PACKS);
    assert.equal(dranBis(k6, "hoeren"), 0);
    assert.equal(k6.dran[KLANG_ID], 4);
    assert.equal(dranBis(k6, KLANG_ID), 4);
    const k7 = parseLink(`#klasse=7${z}&dran=hoeren:0,kadenz:0`, PACKS);
    assert.equal(dranBis(k7, KLANG_ID), 8);
    const s = setKlasse(fresh(), k7);
    assert.deepEqual(sections(s, PACKS).jetzt.filter((id) => KLANG_IDS.includes(id)), KLANG_IDS.slice(4));
  }
  // b) vor dem Update gespeichert (dran ohne klang, hoeren: 0) – für jeden Jahrgang × Zweig (Prüfung AP 5b, C1): der
  // fehlende Schlüssel folgt der Voreinstellung des Jahrgangs, die Abschnitte wie Abschnitt 7
  let n = 0;
  for (const j of JAHRGAENGE) for (const zweig of ZWEIGE) {
    const alt = { jahrgang: j, zweig, dran: ohne({ ...dranFor(j, zweig), hoeren: 0 }, KLANG_ID) };
    assert.equal(dranBis(alt, "hoeren"), 0);
    assert.equal(dranBis(alt, KLANG_ID), klangBis(j), `${j} ${zweig}`);
    const raw = { ...fresh(), klasse: clone(alt), klasseOffen: clone(alt.dran) };
    const st = load(memStorage({ [KEY_V2]: JSON.stringify(raw) }), NOW, boxIds(PACKS));
    const want = j === 6 ? KLANG_IDS.slice(0, 4) : j === 7 ? KLANG_IDS.slice(4) : [];
    assert.deepEqual(sections(st, PACKS).jetzt.filter((id) => KLANG_IDS.includes(id)), want, `${j} ${zweig}`);
    for (const l of KLANG.levels) if (l.no <= klangBis(j)) assert.ok(isUnlocked(st, KLANG, l.id), `${j} ${zweig} ${l.id}`);
    n++;
  }
  assert.equal(n, JAHRGAENGE.length * ZWEIGE.length);
});

test("Welle Hören 2, Z9: Stand ohne dran.klang – Abschnitte wie Abschnitt 7, kein neuer Dialog, nichts schließt sich", () => {
  let n = 0;
  const erwartet = (j, no) => {
    // Abschnitt 7: Jahrgang 5 alles „Darüber hinaus“; 6: 1–4 „Jetzt dran“, 5–8 „Darüber hinaus“; 7: 1–4 „Schon dran
    // gewesen“, 5–8 „Jetzt dran“; ab 8 alles „Schon dran gewesen“
    if (j === 5) return "hinaus";
    if (j === 6) return no <= 4 ? "jetzt" : "hinaus";
    if (j === 7) return no <= 4 ? "gewesen" : "jetzt";
    return "gewesen";
  };
  const ANDERE_KL = PACKS.filter((p) => p.id !== KLANG_ID);
  for (const j of JAHRGAENGE) for (const zweig of ZWEIGE) {
    const def = dranFor(j, zweig), altK = { jahrgang: j, zweig, dran: ohne(def, KLANG_ID) };
    // gespeicherter Stand von vor der Welle (Einstellung und Marke ohne klang), geladen wie auf dem Gerät
    const raw = { ...fresh(), klasse: clone(altK), klasseOffen: clone(altK.dran) };
    recordRound(raw, "noten-2", 9, NOW);
    recordRound(raw, "hoeren-6", 9, NOW);
    const vorher = Object.fromEntries(ANDERE_KL.map((p) => [p.id, p.levels.filter((l) => isUnlocked(raw, p, l.id)).map((l) => l.id)]));
    const mem = memStorage({ [KEY_V2]: JSON.stringify(raw) });
    const s = load(mem, NOW, boxIds(PACKS));
    assert.ok(!JSON.stringify(s).includes(`"${KLANG_ID}`), `${j} ${zweig}: Laden legt nichts zu „Hören 2“ an`);
    const sec = sections(s, PACKS);
    for (const l of KLANG.levels) { assert.ok(sec[erwartet(j, l.no)].includes(l.id), `${j} ${zweig} ${l.id} ${erwartet(j, l.no)}`); n++; }
    // derselbe Stand mit der Voreinstellung ausdrücklich (Link nach dem Update) zeigt dieselben Abschnitte
    const neu = setKlasse(clone(s), parseLink(`#klasse=${j}${zweig ? "&zweig=mug" : ""}`, PACKS));
    assert.deepEqual(sections(neu, PACKS), sec);
    // bis „dran“ offen; jede Stufe genau so offen wie mit der Voreinstellung ausdrücklich
    for (const l of KLANG.levels) {
      if (l.no <= klangBis(j)) assert.ok(isUnlocked(s, KLANG, l.id), `${j} ${zweig} ${l.id} offen`);
      assert.equal(isUnlocked(s, KLANG, l.id), isUnlocked(neu, KLANG, l.id), `${j} ${zweig} ${l.id}`);
    }
    // keine Stufe der anderen Pakete wechselt durch das Update von offen zu gesperrt
    for (const p of ANDERE_KL) for (const id of vorher[p.id]) assert.ok(isUnlocked(s, p, id), `${j} ${zweig} ${id}`);
    // der Link desselben Jahrgangs ist dieselbe Einstellung (kein neuer Dialog), ohne „eigene Auswahl“
    const link = `#klasse=${j}${zweig ? "&zweig=mug" : ""}`;
    assert.ok(sameKlasse(s.klasse, parseLink(link, PACKS)), link);
    assert.ok(sameKlasse(parseLink(link, PACKS), s.klasse), link);
    assert.equal(buildLink("", s.klasse, PACKS), link);
    assert.ok(!klasseText(s.klasse).includes("eigene Auswahl"), klasseText(s.klasse));
    // ein anderer Wert für klang ist eine andere Einstellung
    for (let h = 0; h <= KLANG.levels.length; h++) assert.equal(sameKlasse(altK, { ...altK, dran: { ...altK.dran, [KLANG_ID]: h } }), h === def[KLANG_ID]);
    // „Jahrgang entfernen“ schließt nichts
    const offen = KLANG_IDS.filter((id) => isUnlocked(s, KLANG, id));
    clearKlasse(s);
    for (const id of offen) assert.ok(isUnlocked(s, KLANG, id), `entfernt ${j} ${zweig} ${id}`);
  }
  assert.equal(n, JAHRGAENGE.length * ZWEIGE.length * KLANG_IDS.length);
});
