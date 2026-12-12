// Welle 16, AP 2: Umstellung „Tonleitern 1–3 → Ganz- und Halbtonschritte“ (migrateSchritte, Marker "schritte-neu";
// PLAN Welle 16, Abschnitte 3 und 4, Zusagen 1–5, 8 (umgestellte Stände) und 9). Jede Zusage über den Zustandsraum,
// den der Plan nennt, nicht über Beispiele. Zusage 6 (Sicherung) steht in test/sicherung.test.js und
// test/scorm.test.js, Zusage 7 (statKeys) in test/packs/schritte.test.js, Zusage 8 für parseLink in test/klasse.test.js.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  fresh, load, KEY_V1, KEY_V2, isUnlocked, migrateAll, migrateSchritte, migrateKlasseOffen, migrateV1, setKlasse,
  clearKlasse, klasseOffenBis, MIGRATION_SCHRITTE, RENAMED_SCHRITTE, DRAN_SCHRITTE, RENAMED_TONLEITERN,
  MIGRATION_INTERVALLE, MIGRATION_TONLEITERN, MIGRATION_NOTENWERTE, MIGRATION_NOTEN, MIGRATION_DREIKLANG,
  MIGRATION_WIEDERHOLEN,
} from "../src/store.js";
import { JAHRGAENGE, ZWEIGE, dranFor, parseLink, sameKlasse, dranBis } from "../src/klasse.js";
import { PACKS } from "../src/packs/index.js";
import { boxIds, inBox } from "../src/repeat.js";
import { findLevel } from "../src/engine.js";

const P = Object.fromEntries(PACKS.map((p) => [p.id, p]));
const SCHRITTE = P.schritte, TONLEITERN = P.tonleitern;
const BOX = boxIds(PACKS);
const HEUTE = "2026-12-12";
const NOW = new Date("2026-12-12T10:00:00");
const clone = (o) => JSON.parse(JSON.stringify(o));
const ALT_IDS = Array.from({ length: 13 }, (_, i) => `tonleitern-${i + 1}`);
// „Tonleitern“ vor Welle 16: 13 Stufen der Reihe nach, kein requires (wie ce18ffd)
const OLD = { id: "tonleitern", levels: ALT_IDS.map((id, i) => ({ id, no: i + 1 })) };
const packOf = (id) => (id.startsWith("schritte-") ? SCHRITTE : TONLEITERN);
const NEU_IDS = [...SCHRITTE.levels, ...TONLEITERN.levels].map((l) => l.id);
// Stand vor Welle 16: alle Marker außer "schritte-neu"
function oldState(extra = {}) {
  const s = Object.assign(fresh(), clone(extra));
  s.migrated = fresh().migrated.filter((m) => m !== MIGRATION_SCHRITTE);
  return s;
}
// Einträge anderer Pakete (bleiben unverändert)
const ANDERE = {
  "noten-15": { stars: 3, best: 10, played: 4 }, "notenwerte-5": { stars: 1, best: 6, played: 2, last: 6, day: HEUTE },
  "intervall-3": { stars: 2, best: 8, played: 1 }, "dreiklang-6": { stars: 0, best: 0, played: 0, offen: true },
  "hoeren-2": { stars: 1, best: 7, played: 3 },
};
const VOLL = (k) => ({ stars: (k % 3) + 1, best: 4 + (k % 7), played: k, last: 3 + (k % 6), day: `2026-11-${String(k + 10).padStart(2, "0")}` });
// offen nach der alten bzw. neuen Regel
const offenAlt = (s) => ALT_IDS.filter((id) => isUnlocked(s, OLD, id));
const offenNeu = (s) => NEU_IDS.filter((id) => isUnlocked(s, packOf(id), id));
const umbenannt = (ids) => ids.map((id) => RENAMED_SCHRITTE[id]);

/* ---------- Tabelle und Form ---------- */

test("RENAMED_SCHRITTE: 13 Einträge, 1–3 → schritte-1 … -3, 4–13 → tonleitern-1 … -10; jede neue ID gibt es", () => {
  assert.deepEqual(RENAMED_SCHRITTE, {
    "tonleitern-1": "schritte-1", "tonleitern-2": "schritte-2", "tonleitern-3": "schritte-3",
    "tonleitern-4": "tonleitern-1", "tonleitern-5": "tonleitern-2", "tonleitern-6": "tonleitern-3", "tonleitern-7": "tonleitern-4",
    "tonleitern-8": "tonleitern-5", "tonleitern-9": "tonleitern-6", "tonleitern-10": "tonleitern-7", "tonleitern-11": "tonleitern-8",
    "tonleitern-12": "tonleitern-9", "tonleitern-13": "tonleitern-10",
  });
  assert.deepEqual(Object.values(RENAMED_SCHRITTE), NEU_IDS);
  assert.equal(MIGRATION_SCHRITTE, "schritte-neu");
  // Hilfen gleich: jede Stufe ohne Hilfen bleibt eine ohne Hilfen (Kasten), mit Hilfen bleibt mit Hilfen. Liste alt (Stand
  // ce18ffd, gemessen mit repeat.inBox am 12.12.2026): ohne Hilfen die ungeraden ab 3 (3, 5, 7, 9, 11, 13)
  const altOhneHilfen = [3, 5, 7, 9, 11, 13].map((n) => `tonleitern-${n}`);
  for (const [alt, neu] of Object.entries(RENAMED_SCHRITTE)) {
    assert.equal(inBox(findLevel(PACKS, neu).level), altOhneHilfen.includes(alt), `${alt} → ${neu}`);
  }
  // DRAN_SCHRITTE: n > 13 wie 13
  for (let n = 0; n <= 20; n++) {
    const m = Math.min(n, 13);
    assert.deepEqual(DRAN_SCHRITTE(n), { schritte: Math.min(m, 3), tonleitern: Math.max(m - 3, 0) }, `${n}`);
  }
  assert.deepEqual(DRAN_SCHRITTE(0), { schritte: 0, tonleitern: 0 });
  assert.deepEqual(DRAN_SCHRITTE(2), { schritte: 2, tonleitern: 0 });
  assert.deepEqual(DRAN_SCHRITTE(13), { schritte: 3, tonleitern: 10 });
});

/* ---------- Zusage 1: Einträge wandern ---------- */

test("Zusage 1: jede alte ID einzeln (voller Eintrag, nur offen, ohne Eintrag) wandert ganz; andere Pakete bleiben", () => {
  for (const [k, alt] of ALT_IDS.entries()) {
    for (const [art, eintrag] of [["voll", VOLL(k + 1)], ["offen", { stars: 0, best: 0, played: 0, offen: true }], ["fehlt", null]]) {
      const levels = { ...ANDERE, ...(eintrag ? { [alt]: eintrag } : {}) };
      const s = oldState({ levels, xp: 777, notes: { "Halbton e–f": { ok: 2, bad: 1 } } });
      assert.equal(migrateSchritte(s), true);
      const want = { ...ANDERE, ...(eintrag ? { [RENAMED_SCHRITTE[alt]]: eintrag } : {}) };
      assert.deepEqual(s.levels, want, `${alt} ${art}`);
      assert.equal(s.xp, 777);
      assert.deepEqual(s.notes, { "Halbton e–f": { ok: 2, bad: 1 } });
    }
  }
  // alle 13 zugleich: kein Eintrag verkettet (4 → 1 und danach 1 → schritte-1)
  const alle = Object.fromEntries(ALT_IDS.map((id, i) => [id, VOLL(i + 1)]));
  const s = oldState({ levels: { ...alle, ...ANDERE } });
  migrateSchritte(s);
  for (const [i, id] of ALT_IDS.entries()) assert.deepEqual(s.levels[RENAMED_SCHRITTE[id]], VOLL(i + 1), id);
  assert.equal(Object.keys(s.levels).length, 13 + Object.keys(ANDERE).length);
});

test("Zusage 1: Kollision – alte tonleitern-4 und vorhandene tonleitern-1 (kein Zusammenführen), schon belegtes schritte-1 (zusammen)", () => {
  // tonleitern-1 eines alten Stands ist alt 1 und wird schritte-1; tonleitern-4 wird tonleitern-1 – beide bleiben getrennt
  const a = oldState({ levels: { "tonleitern-1": { stars: 3, best: 10, played: 5 }, "tonleitern-4": { stars: 1, best: 6, played: 2 } } });
  migrateSchritte(a);
  assert.deepEqual(a.levels, { "schritte-1": { stars: 3, best: 10, played: 5 }, "tonleitern-1": { stars: 1, best: 6, played: 2 } });
  // beschädigter Stand mit schritte-1 schon belegt: bester Wert, Runden zusammen, offen/last/day bleiben
  const b = oldState({ levels: { "schritte-1": { stars: 1, best: 9, played: 2, offen: true, last: 4, day: "2026-12-01" },
    "tonleitern-1": { stars: 3, best: 7, played: 5, last: 7, day: "2026-12-05" } } });
  migrateSchritte(b);
  assert.deepEqual(b.levels, { "schritte-1": { stars: 3, best: 9, played: 7, offen: true, last: 7, day: "2026-12-05" } });
  // schritte-3 belegt, alt 3 kommt dazu; und tonleitern-10 (neu, beschädigt schon da) mit alt 13
  const c = oldState({ levels: { "schritte-3": { stars: 2, best: 8, played: 1 }, "tonleitern-3": { stars: 1, best: 6, played: 4 },
    "tonleitern-13": { stars: 3, best: 10, played: 1 } } });
  migrateSchritte(c);
  assert.deepEqual(c.levels, { "schritte-3": { stars: 2, best: 8, played: 5 }, "tonleitern-10": { stars: 3, best: 10, played: 1 } });
});

/* ---------- Zusage 2: was offen war, bleibt offen ---------- */

test("Zusage 2 (a): alle 2^13 Ketten (Eintrag fehlt bzw. gespielt mit 5) – offen danach = umbenannt(offen davor) ∪ {tonleitern-1}", () => {
  let geprueft = 0;
  for (const schwach of [null, { stars: 1, best: 5, played: 1 }]) for (let mask = 0; mask < 2 ** 13; mask++) {
    const levels = {};
    ALT_IDS.forEach((id, i) => {
      if (mask & (1 << i)) levels[id] = { stars: 3, best: 9, played: 1 };
      else if (schwach) levels[id] = schwach;
    });
    const s = oldState({ levels });
    const vorher = offenAlt(s);
    migrateSchritte(s);
    const nachher = offenNeu(s);
    assert.deepEqual(nachher, [...new Set([...umbenannt(vorher), "tonleitern-1"])].sort((x, y) => NEU_IDS.indexOf(x) - NEU_IDS.indexOf(y)),
      `${mask} ${schwach ? "5" : "fehlt"}`);
    geprueft++;
  }
  assert.equal(geprueft, 2 * 8192);
});

test("Zusage 2 (b): je alte Stufe einzeln – Eintrag fehlt, nur offen: true, gespielt mit best < 8", () => {
  for (const id of ALT_IDS) for (const e of [null, { stars: 0, best: 0, played: 0, offen: true }, { stars: 1, best: 7, played: 2 }]) {
    const s = oldState({ levels: e ? { [id]: e } : {} });
    const vorher = offenAlt(s);
    migrateSchritte(s);
    const nachher = offenNeu(s);
    for (const o of umbenannt(vorher)) assert.ok(nachher.includes(o), `${id} ${JSON.stringify(e)}: ${o}`);
    assert.ok(nachher.includes("tonleitern-1") && nachher.includes("schritte-1"));
    // nichts weiter geht auf als die Stufe selbst (offen bzw. gespielt) und tonleitern-1
    const extra = nachher.filter((o) => !umbenannt(vorher).includes(o));
    assert.ok(extra.every((o) => o === "tonleitern-1"), `${id}: ${extra}`);
  }
});

test("Zusage 2 (c): Jahrgang × Marke × unlockAll × Zweig auf drei Ketten (9408 Stände)", () => {
  const ketten = { leer: {}, alle: Object.fromEntries(ALT_IDS.map((id) => [id, { stars: 3, best: 9, played: 1 }])),
    nur13: Object.fromEntries(ALT_IDS.slice(0, 3).map((id) => [id, { stars: 3, best: 9, played: 1 }])) };
  let n = 0;
  for (let d = 0; d <= 13; d++) for (let m = 0; m <= 13; m++) for (const unlockAll of [false, true])
    for (const j of [null, 5, 6, 13]) for (const zweig of [null, "mug"]) for (const [name, levels] of Object.entries(ketten)) {
      const klasse = j ? { jahrgang: j, zweig, dran: { noten: 15, intervalle: 4, tonleitern: d } } : null;
      const s = oldState({ levels, unlockAll, klasse, klasseOffen: { noten: 3, tonleitern: m } });
      const vorher = offenAlt(s);
      migrateSchritte(s);
      const tag = `${d} ${m} ${unlockAll} ${j} ${zweig} ${name}`;
      const nachher = offenNeu(s);
      const soll = new Set([...umbenannt(vorher), "tonleitern-1"]);
      assert.deepEqual(nachher, NEU_IDS.filter((id) => soll.has(id)), tag);
      // auch nach migrateKlasseOffen (läuft beim Laden danach) und „Jahrgang entfernen“
      migrateKlasseOffen(s);
      for (const id of soll) assert.ok(isUnlocked(s, packOf(id), id), `${tag} KlasseOffen ${id}`);
      clearKlasse(s);
      for (const id of soll) assert.ok(isUnlocked(s, packOf(id), id), `${tag} entfernt ${id}`);
      n++;
    }
  assert.equal(n, 14 * 14 * 2 * 4 * 2 * 3);
});

/* ---------- Zusage 3: Kasten und Merker ---------- */

const KARTE = (k) => ({ fach: (k % 5) + 1, faellig: `2026-12-${String(k + 1).padStart(2, "0")}`, zuletzt: k % 2 ? null : `2026-11-${String(k + 1).padStart(2, "0")}` });
const TAG = (k) => `2026-11-${String(k + 1).padStart(2, "0")}`;

test("Zusage 3: rep, basics, basicsOk, geuebt je alte ID unverändert unter der neuen ID; andere Schlüssel bleiben", () => {
  for (const [k, id] of ALT_IDS.entries()) {
    const s = oldState({
      rep: { [id]: KARTE(k), "noten-5": KARTE(20) }, basics: { [id]: TAG(k), "intervall-3": TAG(20) },
      basicsOk: { [id]: TAG(k + 1), "noten-12": TAG(21) }, geuebt: { [id]: TAG(k + 2), "dreiklang-2": TAG(22) },
    });
    migrateSchritte(s);
    const neu = RENAMED_SCHRITTE[id];
    assert.deepEqual(s.rep, { [neu]: KARTE(k), "noten-5": KARTE(20) }, id);
    assert.deepEqual(s.basics, { [neu]: TAG(k), "intervall-3": TAG(20) }, id);
    assert.deepEqual(s.basicsOk, { [neu]: TAG(k + 1), "noten-12": TAG(21) }, id);
    assert.deepEqual(s.geuebt, { [neu]: TAG(k + 2), "dreiklang-2": TAG(22) }, id);
  }
  // alle zugleich: keine Verkettung, keine Fälligkeit verschoben
  const s = oldState({ rep: Object.fromEntries(ALT_IDS.map((id, k) => [id, KARTE(k)])) });
  migrateSchritte(s);
  assert.deepEqual(s.rep, Object.fromEntries(ALT_IDS.map((id, k) => [RENAMED_SCHRITTE[id], KARTE(k)])));
});

test("Zusage 3: Kollision je Feld – rep über mergeRep, basicsOk früherer Tag, basics und geuebt späterer Tag", () => {
  const s = oldState({
    rep: { "schritte-2": { fach: 4, faellig: "2026-12-20", zuletzt: "2026-12-01" }, "tonleitern-2": { fach: 2, faellig: "2026-12-15", zuletzt: "2026-12-03" } },
    basics: { "schritte-2": "2026-12-01", "tonleitern-2": "2026-12-05" },
    basicsOk: { "schritte-2": "2026-12-01", "tonleitern-2": "2026-12-05" },
    geuebt: { "schritte-2": "2026-12-07", "tonleitern-2": "2026-12-02" },
  });
  migrateSchritte(s);
  assert.deepEqual(s.rep, { "schritte-2": { fach: 2, faellig: "2026-12-15", zuletzt: "2026-12-03" } });
  assert.deepEqual(s.basics, { "schritte-2": "2026-12-05" });
  assert.deepEqual(s.basicsOk, { "schritte-2": "2026-12-01" });
  assert.deepEqual(s.geuebt, { "schritte-2": "2026-12-07" });
  // Gegenprobe-Lücke (AP 2, `rep` ohne `mergeRep` blieb grün): jeder Teil kommt aus einem anderen Eintrag – kleineres
  // Fach aus dem vorhandenen, frühere Fälligkeit aus dem umbenannten, späteres „zuletzt“ aus dem vorhandenen
  const r = oldState({ rep: { "schritte-1": { fach: 1, faellig: "2026-12-20", zuletzt: "2026-12-05" },
    "tonleitern-1": { fach: 3, faellig: "2026-12-10", zuletzt: "2026-12-01" } } });
  migrateSchritte(r);
  assert.deepEqual(r.rep, { "schritte-1": { fach: 1, faellig: "2026-12-10", zuletzt: "2026-12-05" } });
  // umgekehrte Tage
  const t = oldState({ basics: { "schritte-2": "2026-12-09", "tonleitern-2": "2026-12-05" },
    basicsOk: { "schritte-2": "2026-12-09", "tonleitern-2": "2026-12-05" }, geuebt: { "schritte-2": "2026-12-01", "tonleitern-2": "2026-12-04" } });
  migrateSchritte(t);
  assert.deepEqual([t.basics["schritte-2"], t.basicsOk["schritte-2"], t.geuebt["schritte-2"]], ["2026-12-09", "2026-12-05", "2026-12-04"]);
  // ein ungültiger Wert verliert gegen den gültigen, egal auf welcher Seite
  const u = oldState({ basics: { "schritte-1": "x", "tonleitern-1": "2026-12-05" }, geuebt: { "schritte-1": "2026-12-05", "tonleitern-1": 7 } });
  migrateSchritte(u);
  assert.deepEqual(u.basics, { "schritte-1": "2026-12-05" });
  assert.deepEqual(u.geuebt, { "schritte-1": "2026-12-05" });
});

// Korrektur nach der Prüfung AP 2 (Fable 12.12.2026, B1, C1, C2, C3)
test("Prüfung AP 2, B1: Kollision mit ungültigem Eintrag – der gültige gewinnt; sind beide ungültig, der umbenannte (je Feld)", () => {
  const KARTE_OK = { fach: 2, faellig: "2026-12-15", zuletzt: null };
  // Feld → [gültiger Wert, zwei ungültige Werte]
  const FELDER = { rep: [KARTE_OK, "x", 5], basics: ["2026-12-05", "x", 5], basicsOk: ["2026-12-05", "x", 5], geuebt: ["2026-12-05", "x", 5] };
  for (const [feld, [gut, boese1, boese2]] of Object.entries(FELDER)) {
    // vorhanden ungültig, umbenannt gültig → umbenannt
    let s = oldState({});
    s[feld] = { "schritte-1": boese1, "tonleitern-1": gut };
    migrateSchritte(s);
    assert.deepEqual(s[feld], { "schritte-1": gut }, `${feld}: umbenannt gültig`);
    // vorhanden gültig, umbenannt ungültig → vorhanden
    s = oldState({});
    s[feld] = { "schritte-1": gut, "tonleitern-1": boese1 };
    migrateSchritte(s);
    assert.deepEqual(s[feld], { "schritte-1": gut }, `${feld}: vorhanden gültig`);
    // beide ungültig → der umbenannte
    s = oldState({});
    s[feld] = { "schritte-1": boese1, "tonleitern-1": boese2 };
    migrateSchritte(s);
    assert.deepEqual(s[feld], { "schritte-1": boese2 }, `${feld}: beide ungültig`);
  }
});

test("Prüfung AP 2, C1: merge(vorhanden, umbenannt) – beide Reihenfolgen der Kollision ergeben dasselbe (rep, basics, basicsOk, geuebt)", () => {
  const A = { rep: { fach: 1, faellig: "2026-12-20", zuletzt: "2026-12-05" }, basics: "2026-12-01", basicsOk: "2026-12-01", geuebt: "2026-12-01" };
  const B = { rep: { fach: 3, faellig: "2026-12-10", zuletzt: "2026-12-01" }, basics: "2026-12-09", basicsOk: "2026-12-09", geuebt: "2026-12-09" };
  const SOLL = { rep: { fach: 1, faellig: "2026-12-10", zuletzt: "2026-12-05" }, basics: "2026-12-09", basicsOk: "2026-12-01", geuebt: "2026-12-09" };
  for (const feld of Object.keys(A)) for (const [vorhanden, umbenannt] of [[A, B], [B, A]]) {
    const s = oldState({});
    s[feld] = { "schritte-3": clone(vorhanden[feld]), "tonleitern-3": clone(umbenannt[feld]) };
    migrateSchritte(s);
    assert.deepEqual(s[feld], { "schritte-3": SOLL[feld] }, `${feld} ${vorhanden === A ? "A, B" : "B, A"}`);
  }
});

test("Prüfung AP 2, C2: Schlüssel wie \"constructor\" oder \"toString\" sind keine alten IDs – nichts wird angelegt oder verändert", () => {
  const FREMD = ["constructor", "toString", "__proto__", "hasOwnProperty", "valueOf"];
  for (const k of FREMD) {
    // JSON.parse legt auch "__proto__" als eigenen Schlüssel an (wie ein Stand aus localStorage)
    const roh = JSON.parse(JSON.stringify({ [k]: 1 }).replace("1", '{ "stars": 1, "best": 6, "played": 1 }'));
    const s = oldState({});
    s.levels = roh;
    s.rep = JSON.parse(`{"${k}": { "fach": 1, "faellig": "2026-12-12", "zuletzt": null }}`);
    s.basics = JSON.parse(`{"${k}": "2026-12-01"}`);
    s.basicsOk = JSON.parse(`{"${k}": "2026-12-01"}`);
    s.geuebt = JSON.parse(`{"${k}": "2026-12-01"}`);
    s.stoff = [k, "tonleitern-4"];
    s.current = k;
    const vorher = clone({ levels: s.levels, rep: s.rep, basics: s.basics, basicsOk: s.basicsOk, geuebt: s.geuebt });
    migrateSchritte(s);
    assert.equal(s.current, k, k);
    assert.deepEqual(s.stoff, [k, "tonleitern-1"], k);
    for (const feld of ["levels", "rep", "basics", "basicsOk", "geuebt"]) {
      assert.deepEqual(Object.keys(s[feld]), [k], `${k} ${feld}`);
      assert.deepEqual(clone(s[feld]), vorher[feld], `${k} ${feld}`);
      assert.equal(typeof s[feld][k] === "function", false, `${k} ${feld}`);
    }
  }
});

test("Prüfung AP 2, C3: levels-Kollision mit einem Eintrag, der kein Objekt ist – das Objekt gewinnt, sonst der umbenannte", () => {
  const OK = { stars: 2, best: 8, played: 3, offen: true };
  for (const boese of ["x", 5, null, [1, 2], true]) {
    let s = oldState({ levels: { "schritte-1": boese, "tonleitern-1": OK } });
    migrateSchritte(s);
    assert.deepEqual(s.levels, { "schritte-1": OK }, `vorhanden ${JSON.stringify(boese)}`);
    s = oldState({ levels: { "schritte-1": OK, "tonleitern-1": boese } });
    migrateSchritte(s);
    assert.deepEqual(s.levels, { "schritte-1": OK }, `umbenannt ${JSON.stringify(boese)}`);
    s = oldState({ levels: { "schritte-1": "y", "tonleitern-1": boese } });
    migrateSchritte(s);
    assert.deepEqual(s.levels, { "schritte-1": boese }, `beide ${JSON.stringify(boese)}`);
  }
});

test("Zusage 3: stoff – umbenannt, Reihenfolge bleibt, Doppelte raus, Nicht-Zeichenketten bleiben; fehlende/falsche Felder bleiben", () => {
  const s = oldState({ stoff: ["noten-5", "tonleitern-13", "tonleitern-3", "intervall-2", "tonleitern-2"] });
  migrateSchritte(s);
  assert.deepEqual(s.stoff, ["noten-5", "tonleitern-10", "schritte-3", "intervall-2", "schritte-2"]);
  // Doppelte (beschädigt: alt und neu nebeneinander)
  const d = oldState({ stoff: ["schritte-3", "tonleitern-3", "tonleitern-5", "tonleitern-5", "noten-5"] });
  migrateSchritte(d);
  assert.deepEqual(d.stoff, ["schritte-3", "tonleitern-2", "noten-5"]);
  // Nicht-Zeichenketten bleiben stehen (die Prüfung der Sicherung bzw. stoffOf entscheidet über sie)
  const n = oldState({ stoff: [5, "tonleitern-4", null, 5] });
  migrateSchritte(n);
  assert.deepEqual(n.stoff, [5, "tonleitern-1", null, 5]);
  // Felder fehlen: nichts angelegt
  const f = oldState({});
  delete f.stoff; delete f.geuebt;
  migrateSchritte(f);
  assert.ok(!("stoff" in f) && !("geuebt" in f));
  // falsche Form: bleibt, wie es ist
  for (const [feld, wert] of [["stoff", "tonleitern-3"], ["stoff", { 0: "tonleitern-3" }], ["geuebt", ["tonleitern-3"]], ["geuebt", "x"],
    ["rep", []], ["rep", null], ["basics", "tonleitern-3"], ["basicsOk", 5], ["levels", null], ["levels", []]]) {
    const s2 = oldState({});
    s2[feld] = clone(wert);
    assert.doesNotThrow(() => migrateSchritte(s2), feld);
    if (feld !== "levels") assert.deepEqual(s2[feld], wert, `${feld} ${JSON.stringify(wert)}`);
    assert.ok(s2.migrated.includes(MIGRATION_SCHRITTE));
  }
});

/* ---------- Zusage 4: Jahrgang ---------- */

const UNBRAUCHBAR = ["7", -1, 1.5, null];
function erwarteDran(m) {
  if (!Object.prototype.hasOwnProperty.call(m, "tonleitern") || !(Number.isInteger(m.tonleitern) && m.tonleitern >= 0)) return m;
  const t = Math.min(m.tonleitern, 13);
  const s = Math.min(t, 3);
  const vorhanden = Number.isInteger(m.schritte) && m.schritte >= 0 ? m.schritte : null;
  return { ...m, schritte: vorhanden === null ? s : Math.max(vorhanden, s), tonleitern: Math.max(t - 3, 0) };
}

test("Zusage 4: dran.tonleitern und Marke (0 … 13, 20, fehlt, unbrauchbar) × vorhandenes schritte × Jahrgang × Zweig; vz bleibt", () => {
  const TL = [...Array.from({ length: 14 }, (_, i) => i), 20, "fehlt", ...UNBRAUCHBAR];
  const SCH = ["fehlt", 0, 2, 3, "x"];
  let n = 0;
  for (const tl of TL) for (const sch of SCH) for (const j of JAHRGAENGE) for (const zweig of [null, ...ZWEIGE]) {
    const dran = { noten: 15, intervalle: 4 };
    if (tl !== "fehlt") dran.tonleitern = tl;
    if (sch !== "fehlt") dran.schritte = sch;
    const marke = { ...dran, hoeren: 4 };
    const s = oldState({ klasse: { jahrgang: j, zweig, dran: clone(dran), vz: 6 }, klasseOffen: clone(marke) });
    migrateSchritte(s);
    const tag = `${tl} ${sch} ${j} ${zweig}`;
    assert.deepEqual(s.klasse, { jahrgang: j, zweig, dran: erwarteDran(dran), vz: 6 }, tag);
    assert.deepEqual(s.klasseOffen, erwarteDran(marke), tag);
    // fehlt tonleitern oder ist es unbrauchbar: schritte wird nicht angelegt
    if (tl === "fehlt" || UNBRAUCHBAR.includes(tl)) assert.equal("schritte" in s.klasse.dran, sch !== "fehlt", tag);
    n++;
  }
  assert.equal(n, 20 * 5 * 9 * 2);
});

test("Zusage 4: die alte Voreinstellung landet genau auf dranFor (J5: 9 → 3 und 6; ab J6: 13 → 3 und 10)", () => {
  for (const j of JAHRGAENGE) for (const zweig of [null, ...ZWEIGE]) {
    const neu = dranFor(j, zweig);
    const { schritte, ...rest } = neu;
    const alt = { ...rest, tonleitern: j === 5 ? 9 : 13 };
    const s = oldState({ klasse: { jahrgang: j, zweig, dran: clone(alt) }, klasseOffen: clone(alt) });
    migrateSchritte(s);
    assert.deepEqual(s.klasse.dran, neu, `${j} ${zweig}`);
    assert.deepEqual(s.klasseOffen, neu, `${j} ${zweig}`);
    assert.equal(schritte, 3);
  }
});

/* ---------- Zusage 5: einmal und in der Kette ---------- */

test("Zusage 5: läuft nur einmal (Marker); zweites Laden ändert nichts und speichert nicht", () => {
  const s = oldState({ levels: { "tonleitern-4": { stars: 2, best: 8, played: 1 }, "tonleitern-1": { stars: 3, best: 9, played: 1 } }, current: "tonleitern-4" });
  assert.equal(migrateSchritte(s), true);
  const nach = JSON.stringify(s);
  assert.equal(migrateSchritte(s), false);
  assert.equal(JSON.stringify(s), nach);
  assert.equal(s.migrated.filter((m) => m === MIGRATION_SCHRITTE).length, 1);
  // ein frischer Stand trägt den Marker: tonleitern-1 bleibt tonleitern-1
  const f = fresh();
  f.levels["tonleitern-1"] = { stars: 1, best: 5, played: 1 };
  f.current = "tonleitern-1";
  assert.equal(migrateSchritte(f), false);
  assert.deepEqual(Object.keys(f.levels), ["tonleitern-1"]);
  assert.equal(f.current, "tonleitern-1");
  // migrateV1 lässt den Marker stehen (v1 kannte keine Tonleitern)
  assert.ok(migrateV1({ levels: { 1: { stars: 1, best: 6, played: 1 } }, current: 1 }).migrated.includes(MIGRATION_SCHRITTE));
});

test("Zusage 5: current für alle 13 alten Werte; andere und Unbekanntes bleiben", () => {
  for (const id of ALT_IDS) {
    const s = oldState({ current: id });
    migrateSchritte(s);
    assert.equal(s.current, RENAMED_SCHRITTE[id], id);
  }
  for (const c of ["noten-3", "intervall-3", "dreiklang-5", "hoeren-2", "tonleitern-14", "schritte-2", undefined, null]) {
    const s = oldState({});
    s.current = c;
    migrateSchritte(s);
    assert.equal(s.current, c);
  }
});

// Marker-Listen jeder Fassung (v1 eigens unten)
const FASSUNGEN = {
  "vor W7": [], "vor W8": [MIGRATION_INTERVALLE], "vor W11": [MIGRATION_INTERVALLE, MIGRATION_TONLEITERN, MIGRATION_NOTENWERTE],
  "vor W12": [MIGRATION_INTERVALLE, MIGRATION_TONLEITERN, MIGRATION_NOTENWERTE, MIGRATION_WIEDERHOLEN],
  "vor W13": [MIGRATION_INTERVALLE, MIGRATION_TONLEITERN, MIGRATION_NOTENWERTE, MIGRATION_NOTEN, MIGRATION_WIEDERHOLEN],
  "vor W16": [MIGRATION_INTERVALLE, MIGRATION_TONLEITERN, MIGRATION_NOTENWERTE, MIGRATION_NOTEN, MIGRATION_DREIKLANG, MIGRATION_WIEDERHOLEN],
};
function memStorage(init = {}) {
  const data = { ...init };
  let writes = 0;
  return { data, get writes() { return writes; }, getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { writes++; data[k] = String(v); } };
}

test("Zusage 5: Kette aller Fassungen über load mit PACKS – current alle 13 Tonleitern-IDs und je eine ID jedes Pakets", () => {
  const andere = ["noten-2", "notenwerte-1", "intervall-4", "dreiklang-3", "hoeren-1"];
  for (const [name, migrated] of Object.entries(FASSUNGEN)) for (const cur of [...ALT_IDS, ...andere]) {
    const levels = { "tonleitern-2": { stars: 2, best: 8, played: 1 } };
    const st = memStorage({ [KEY_V2]: JSON.stringify({ ...fresh(), migrated, current: cur, levels }) });
    const s = load(st, NOW, BOX);
    const tag = `${name} ${cur}`;
    // vor Welle 8 erst die Welle-8-Nummern, dann Welle 16
    const w8 = migrated.includes(MIGRATION_TONLEITERN) ? cur : (RENAMED_TONLEITERN[cur] || cur);
    const want = RENAMED_SCHRITTE[w8] || w8;
    if (cur.startsWith("tonleitern-")) assert.equal(s.current, want, tag);
    assert.ok(findLevel(PACKS, s.current), `${tag}: current ${s.current} gibt es`);
    // alt 2 ist in jeder Fassung Stufe 2 (Welle 8: 2 → 2) und wird schritte-2
    assert.deepEqual(s.levels["schritte-2"], { stars: 2, best: 8, played: 1 }, tag);
    assert.ok(!("tonleitern-2" in s.levels), tag);
    assert.deepEqual(s.migrated.slice().sort(), fresh().migrated.slice().sort(), tag);
    // gespeichert; zweites Laden ändert nichts und speichert nicht
    assert.deepEqual(JSON.parse(st.data[KEY_V2]), s, tag);
    const w = st.writes;
    assert.deepEqual(load(st, NOW, BOX), s, tag);
    assert.equal(st.writes, w, tag);
  }
  // v1-Stand: keine Tonleitern, Marker steht danach
  const v1 = load(memStorage({ [KEY_V1]: JSON.stringify({ xp: 5, levels: { 3: { stars: 2, best: 8, played: 1 } }, current: 3 }) }), NOW, BOX);
  assert.ok(v1.migrated.includes(MIGRATION_SCHRITTE));
  assert.ok(!Object.keys(v1.levels).some((id) => /^(tonleitern|schritte)-/.test(id)));
  // migrateAll: migrateSchritte nach migrateTonleitern – eine Welle-7-Stufe 3 wird über Welle 8 (4) zu tonleitern-1
  const w7 = { ...fresh(), migrated: [], levels: { "tonleitern-3": { stars: 1, best: 6, played: 1 } }, current: "tonleitern-3" };
  migrateAll(w7, BOX, HEUTE, 0);
  assert.deepEqual(w7.levels["tonleitern-1"], { stars: 1, best: 6, played: 1 });
  assert.equal(w7.current, "tonleitern-1");
  assert.ok(w7.migrated.indexOf(MIGRATION_TONLEITERN) < w7.migrated.indexOf(MIGRATION_SCHRITTE));
  assert.ok(w7.migrated.indexOf(MIGRATION_DREIKLANG) < w7.migrated.indexOf(MIGRATION_SCHRITTE));
  assert.ok(w7.migrated.indexOf(MIGRATION_SCHRITTE) < w7.migrated.indexOf(MIGRATION_WIEDERHOLEN));
  // migrateWiederholen läuft danach: Kasten-Einträge unter den neuen IDs (alt 5 geschafft → tonleitern-2)
  const w11 = { ...fresh(), migrated: FASSUNGEN["vor W11"], rep: undefined, levels: { "tonleitern-5": { stars: 2, best: 8, played: 1 }, "tonleitern-3": { stars: 2, best: 9, played: 1 } } };
  migrateAll(w11, BOX, HEUTE, 0);
  assert.deepEqual(Object.keys(w11.rep).sort(), ["schritte-3", "tonleitern-2"]);
  for (const id of Object.keys(w11.rep)) assert.ok(BOX.includes(id), id);
});

/* ---------- Zusage 8 (AP 2): umgestellte Stände – ein alter Link öffnet mehr, schließt nie ---------- */

test("Zusage 8: umgestellte Stände (dran.tonleitern alt 0 … 13, Marke, drei Ketten) × alter Link tonleitern:n – offen danach ⊇ vorher", () => {
  const ketten = [{}, Object.fromEntries(ALT_IDS.map((id) => [id, { stars: 3, best: 9, played: 1 }])),
    Object.fromEntries(ALT_IDS.slice(0, 3).map((id) => [id, { stars: 3, best: 9, played: 1 }]))];
  let n = 0;
  for (let d = 0; d <= 13; d += 1) for (const kette of ketten) for (const j of [5, 6, 13]) for (const zweig of [null, "mug"]) {
    const s0 = oldState({ levels: kette, klasse: { jahrgang: j, zweig, dran: { noten: 15, tonleitern: d } }, klasseOffen: { tonleitern: d } });
    migrateAll(s0, BOX, HEUTE, 0);
    const vorher = offenNeu(s0);
    for (let k = 0; k <= 13; k++) {
      const link = parseLink(`#klasse=${j}${zweig ? "&zweig=mug" : ""}&dran=tonleitern:${k}`, PACKS);
      if (k > 10) { assert.equal(link, null, `${k}`); continue; }
      const s = setKlasse(clone(s0), link);
      const nachher = offenNeu(s);
      for (const id of vorher) assert.ok(nachher.includes(id), `${d} ${j} ${zweig} ${k}: ${id}`);
      n++;
    }
  }
  assert.equal(n, 14 * 3 * 3 * 2 * 11);
});

/* ---------- Zusage 9: Dialog nach der Umstellung ---------- */

test("Zusage 9: Voreinstellung → kein zweiter Dialog; abweichendes tonleitern:n → Dialog öffnet erneut; anderes Paket allein nicht", () => {
  let n = 0;
  for (const j of JAHRGAENGE) for (const zweig of [null, ...ZWEIGE]) for (let alt = 0; alt <= 13; alt++) for (const anders of [false, true]) {
    const { schritte, ...rest } = dranFor(j, zweig);
    const altDefault = j === 5 ? 9 : 13;
    const dran = { ...rest, tonleitern: alt, ...(anders ? { noten: 3 } : {}) };
    const s = oldState({ klasse: { jahrgang: j, zweig, dran } });
    migrateSchritte(s);
    // der Link, mit dem die Lehrkraft das damals bestätigt hat (alte Form: dran nennt nur Abweichungen)
    const teile = [...(anders ? ["noten:3"] : []), ...(alt !== altDefault ? [`tonleitern:${alt}`] : [])];
    const hash = `#klasse=${j}${zweig ? "&zweig=mug" : ""}${teile.length ? `&dran=${teile.join(",")}` : ""}`;
    const link = parseLink(hash, PACKS);
    const tag = `${hash} (alt ${alt})`;
    if (alt === altDefault) {
      assert.ok(link, tag);
      assert.equal(sameKlasse(s.klasse, link), true, tag);
    } else if (link) {
      // die Nummer bedeutet jetzt etwas anderes: der Dialog fragt erneut (gewollt, B6)
      assert.equal(sameKlasse(s.klasse, link), false, tag);
    } else assert.ok(alt > 10, tag);
    // dranBis liest schritte als Zahl (der Schlüssel steht nach der Umstellung da)
    assert.equal(dranBis(s.klasse, "schritte"), Math.min(alt, 3), tag);
    n++;
  }
  assert.equal(n, 9 * 2 * 14 * 2);
  // Gegenprobe im Test: liest der Link tonleitern unverändert (ohne Umrechnung), wäre auch die Voreinstellung „anders“
  const s = oldState({ klasse: { jahrgang: 6, zweig: null, dran: { ...dranFor(6), tonleitern: 13 } } });
  delete s.klasse.dran.schritte;
  assert.equal(sameKlasse(s.klasse, parseLink("#klasse=6", PACKS)), false);
  migrateSchritte(s);
  assert.equal(sameKlasse(s.klasse, parseLink("#klasse=6", PACKS)), true);
});

/* ---------- Zusammen mit klasseOffenBis ---------- */

test("Hochwassermarke nach der Umstellung: klasseOffenBis(schritte/tonleitern) = DRAN_SCHRITTE der alten Marke", () => {
  for (let m = 0; m <= 13; m++) {
    const s = oldState({ klasseOffen: { tonleitern: m } });
    migrateSchritte(s);
    assert.equal(klasseOffenBis(s, "schritte"), DRAN_SCHRITTE(m).schritte, `${m}`);
    assert.equal(klasseOffenBis(s, "tonleitern"), DRAN_SCHRITTE(m).tonleitern, `${m}`);
  }
});
