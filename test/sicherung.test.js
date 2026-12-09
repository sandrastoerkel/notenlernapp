// Sicherungsdatei (Welle 15 D, AP 1): Dateiform, Name, Rundweg, Umstellung wie bei load, Prüfungen, mergeImport,
// summary, Home-Tipp, saveFile, askPersist.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  SICHERUNG_FORMAT, MAX_BYTES, backupOf, backupText, backupName, readBackup, mergeImport, summary,
  isAppleMobile, isStandalone, homeTip, saveFile, askPersist, isMobile, isIosSafari, standOk, STAND_FELDER, RUNDE_MAX, FAECHER_MAX, msgFor, datumText, dlgDatei, dlgGeraet,
  SICHERN_TITEL, SICHERN_TEXT, BTN_SPEICHERN, BTN_LADEN, MSG_ERSTELLT, MSG_GELADEN, MSG_KEINE, MSG_NEUER,
  DLG_TITEL, DLG_ERSETZT, DLG_LADEN, DLG_NICHT, HOME_TIPP,
} from "../src/sicherung.js";
import {
  fresh, load, KEY_V2, MIGRATION_INTERVALLE, MIGRATION_TONLEITERN, MIGRATION_NOTENWERTE, MIGRATION_WIEDERHOLEN,
  recordRound, reset,
} from "../src/store.js";
import { PACKS } from "../src/packs/index.js";
import { boxIds } from "../src/repeat.js";
import { levelGroups, starsTotal } from "../src/views/stats.js";
import { ROUND_LENGTH } from "../src/engine.js";
import { FAECHER } from "../src/repeat.js";
import { sicherungProbe } from "../docs/screens/spiel.mjs";
import { boeseStaende, gespielt } from "./sicherung-faelle.js";

const BOX = boxIds(PACKS);
const PLAN = readFileSync(new URL("../docs/PLAN.md", import.meta.url), "utf8");

// Uhr mit fester Zeitzone (Kuala Lumpur, UTC+8), unabhängig vom Testrechner
class KLDate extends Date { getTimezoneOffset() { return -480; } }
// Uhr in New York (UTC−5)
class NYDate extends Date { getTimezoneOffset() { return 300; } }

function memStorage(init = {}) {
  const data = { ...init };
  return { data, getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); } };
}

// Ein Stand mit Fortschritt in allen Bereichen (aus fresh(), trägt alle Marker)
function probe() {
  const s = fresh();
  recordRound(s, "noten-1", 9, new Date("2026-12-01T10:00:00Z"));
  s.levels["noten-2"] = { stars: 2, best: 7, played: 2 };
  s.levels["intervall-1"] = { stars: 3, best: 10, played: 1, day: "2026-12-01" };
  s.notes = { "G (g', Violin)": { ok: 3, bad: 1 } };
  s.answered = 37; s.correct = 30; s.muted = true; s.input = "keys";
  s.sprueche = { "violin-linien": { wahl: 2 } };
  s.rep = { "noten-1": { fach: 2, faellig: "2026-12-04", zuletzt: "2026-12-01" } };
  s.klasse = { jahrgang: 6, zweig: null, dran: { noten: 6 } };
  s.klasseOffen = { noten: 6 };
  s.basics = { "noten-3": "2026-12-01" };
  s.stoff = ["noten-1", "noten-2"];
  s.geuebt = { "noten-2": "2026-12-02" };
  return s;
}

const snap = (o) => JSON.parse(JSON.stringify(o));

/* ---------- Dateiform und Name ---------- */

test("backupOf: Form der Datei, Tag örtlich, stand ist eine Kopie", () => {
  const s = probe();
  // 8.12. 20:00 UTC = 9.12. 04:00 in Kuala Lumpur
  const now = new KLDate("2026-12-08T20:00:00Z");
  const b = backupOf(s, now);
  assert.deepEqual(Object.keys(b), ["app", "art", "format", "gespeichert", "tag", "stand"]);
  assert.equal(b.app, "notenheld");
  assert.equal(b.art, "sicherung");
  assert.equal(b.format, 1);
  assert.equal(SICHERUNG_FORMAT, 1);
  assert.equal(MAX_BYTES, 2_000_000);
  assert.equal(b.gespeichert, "2026-12-08T20:00:00.000Z");
  assert.equal(b.tag, "2026-12-09");
  assert.deepEqual(b.stand, s);
  assert.notEqual(b.stand, s);
  // Kopie: spätere Änderungen am Stand erreichen die Datei nicht (und umgekehrt)
  s.levels["noten-1"].stars = 0;
  s.klasseOffen.noten = 99;
  assert.equal(b.stand.levels["noten-1"].stars, probe().levels["noten-1"].stars);
  assert.equal(b.stand.klasseOffen.noten, 6);
  b.stand.rep["noten-1"].fach = 5;
  assert.equal(s.rep["noten-1"].fach, 2);
  // backupText: kompakt, derselbe Inhalt
  const t = backupText(probe(), now);
  assert.ok(!t.includes("\n"));
  assert.deepEqual(JSON.parse(t), backupOf(probe(), now));
});

test("backupName: örtlicher Tag", () => {
  assert.equal(backupName(new KLDate("2026-12-08T20:00:00Z")), "notenheld-sicherung-2026-12-09.json");
  assert.equal(backupName(new NYDate("2026-12-09T03:00:00Z")), "notenheld-sicherung-2026-12-08.json");
  assert.equal(backupName(new KLDate("2026-01-04T12:00:00Z")), "notenheld-sicherung-2026-01-04.json");
  // Dateiname und tag der Datei stimmen überein
  const now = new NYDate("2026-12-09T03:00:00Z");
  assert.equal(backupName(now), `notenheld-sicherung-${backupOf(fresh(), now).tag}.json`);
});

/* ---------- Rundweg und Umstellung ---------- */

test("Rundweg: Export → readBackup ergibt denselben Stand (frisch, mit Fortschritt, nach load)", () => {
  const now = new KLDate("2026-12-09T08:00:00Z");
  for (const s of [fresh(), probe()]) {
    const r = readBackup(backupText(s, now), BOX, now);
    assert.equal(r.ok, true);
    assert.equal(r.tag, "2026-12-09");
    assert.deepEqual(r.stand, s);
    assert.deepEqual(Object.keys(r).sort(), ["ok", "stand", "tag"]);
  }
  // ein über load geladener Stand kommt genauso zurück, auch an einem späteren Tag
  const geladen = load(memStorage({ [KEY_V2]: JSON.stringify(probe()) }), now, BOX);
  const später = new KLDate("2027-01-20T08:00:00Z");
  assert.deepEqual(readBackup(backupText(geladen, now), BOX, später).stand, geladen);
});

test("alter Stand ohne Marker wird beim Lesen genauso umgestellt wie bei load", () => {
  // Stand von vor Welle 12 (alte Nummern, ohne Marker noten-neu, dreiklang-neu, wiederholen) und einer ganz ohne Marker
  const alte = [
    { xp: 70, levels: { "noten-3": { stars: 3, best: 10, played: 1 }, "intervall-2": { stars: 2, best: 8, played: 1 } },
      migrated: [MIGRATION_INTERVALLE, MIGRATION_TONLEITERN, MIGRATION_NOTENWERTE], lastDay: "2026-12-07" },
    { xp: 10, answered: 12, levels: { "noten-2": { stars: 1, best: 6, played: 2 }, "tonleitern-3": { stars: 2, best: 8, played: 1 } } },
    { levels: {}, migrated: [], klasse: { jahrgang: 7, zweig: null, dran: { noten: 8, akkorde: 6 } } },
  ];
  for (const Uhr of [KLDate, NYDate]) {
    const now = new Uhr("2026-12-09T02:30:00Z");
    for (const alt of alte) {
      const vonLoad = load(memStorage({ [KEY_V2]: JSON.stringify(alt) }), now, BOX);
      const datei = JSON.stringify({ app: "notenheld", art: "sicherung", format: 1, gespeichert: "2026-12-01T10:00:00.000Z", tag: "2026-12-01", stand: alt });
      const r = readBackup(datei, BOX, now);
      assert.equal(r.ok, true);
      assert.deepEqual(r.stand, vonLoad);
      assert.ok(r.stand.migrated.includes(MIGRATION_WIEDERHOLEN), "Umstellung ist gelaufen");
      assert.notDeepEqual(r.stand, Object.assign(fresh(), alt), "es hat sich etwas geändert");
    }
  }
  // Ohne Liste der Kasten-Stufen läuft die Umstellung „wiederholen“ nicht – wie bei load ohne Liste
  const now = new KLDate("2026-12-09T02:30:00Z");
  const alt = alte[1];
  const datei = JSON.stringify({ app: "notenheld", art: "sicherung", format: 1, gespeichert: "x", tag: "2026-12-01", stand: alt });
  assert.deepEqual(readBackup(datei, null, now).stand, load(memStorage({ [KEY_V2]: JSON.stringify(alt) }), now, null));
});

/* ---------- Prüfungen ---------- */

const rahmen = (extra = {}) => ({ app: "notenheld", art: "sicherung", format: 1, gespeichert: "2026-12-09T08:00:00.000Z", tag: "2026-12-09", stand: fresh(), ...extra });
const als = (o) => JSON.stringify(o);

test("readBackup: Müll, fremde Dateien, falsches Format, zu groß, Stand ohne levels → richtiger Grund", () => {
  const now = new KLDate("2026-12-09T08:00:00Z");
  const keine = [
    "", "kein json", "{", "null", "[]", "5", '"text"', "true", als([rahmen()]),
    als({}), als(rahmen({ app: "andere" })), als(rahmen({ app: undefined })), als(rahmen({ app: "Notenheld" })),
    als(rahmen({ art: "spielstand" })), als(rahmen({ art: undefined })),
    als(rahmen({ format: 0 })), als(rahmen({ format: -1 })), als(rahmen({ format: "1" })), als(rahmen({ format: 1.5 })),
    als(rahmen({ format: undefined })), als(rahmen({ format: null })), als(rahmen({ format: true })),
    als(rahmen({ stand: undefined })), als(rahmen({ stand: null })), als(rahmen({ stand: [] })), als(rahmen({ stand: "x" })),
    als(rahmen({ stand: { ...fresh(), levels: undefined } })), als(rahmen({ stand: { ...fresh(), levels: null } })),
    als(rahmen({ stand: { ...fresh(), levels: [] } })), als(rahmen({ stand: { ...fresh(), levels: "x" } })),
    als(rahmen({ stand: { ...fresh(), levels: 5 } })),
    als(rahmen({ tag: undefined })), als(rahmen({ tag: "9.12.2026" })), als(rahmen({ tag: 20261209 })),
    // fremde App mit neuerem Format ist trotzdem keine Sicherung
    als(rahmen({ app: "andere", format: 2 })), als(rahmen({ art: "x", format: 2 })),
    // zu groß: gültige Datei, mit Leerzeichen über die Grenze aufgefüllt
    als(rahmen()) + " ".repeat(MAX_BYTES),
  ];
  for (const t of keine) assert.deepEqual(readBackup(t, BOX, now), { ok: false, grund: "keine" }, t.slice(0, 80));
  for (const t of [null, undefined, 5, {}, rahmen()]) assert.deepEqual(readBackup(t, BOX, now), { ok: false, grund: "keine" });
  // neueres Format: „neuer“, auch wenn der Stand anders aussieht (ein neueres Format darf ihn anders bauen)
  for (const f of [2, 3, 100]) {
    assert.deepEqual(readBackup(als(rahmen({ format: f })), BOX, now), { ok: false, grund: "neuer" });
    assert.deepEqual(readBackup(als(rahmen({ format: f, stand: [] })), BOX, now), { ok: false, grund: "neuer" });
    assert.deepEqual(readBackup(als(rahmen({ format: f, tag: undefined })), BOX, now), { ok: false, grund: "neuer" });
  }
  // genau an der Grenze: noch gültig
  const t = als(rahmen());
  const grenze = t + " ".repeat(MAX_BYTES - t.length);
  assert.equal(grenze.length, MAX_BYTES);
  assert.equal(readBackup(grenze, BOX, now).ok, true);
  assert.equal(readBackup(grenze + " ", BOX, now).ok, false);
  // die Meldung je Grund
  assert.equal(msgFor("keine"), MSG_KEINE);
  assert.equal(msgFor("neuer"), MSG_NEUER);
  assert.equal(msgFor(undefined), MSG_KEINE);
});

test("readBackup: stand nur mit levels bekommt fresh(); kaputte Einträge → keine (Korrektur A1/B1); Umstellung wirft → keine", () => {
  const now = new KLDate("2026-12-09T08:00:00Z");
  const r = readBackup(als(rahmen({ stand: { levels: {} } })), BOX, now);
  assert.equal(r.ok, true);
  // ohne migrated laufen alle Umstellungen (wie bei load); sonst alles aus fresh() (dazu der Merker der Umstellung
  // „dreiklang-neu“, die ein Stand von vor Welle 13 immer bekommt)
  assert.deepEqual(r.stand, load(memStorage({ [KEY_V2]: als({ levels: {} }) }), now, BOX));
  const ohne = { ...r.stand, migrated: [], levels: {} };
  assert.deepEqual(ohne, { ...fresh(), migrated: [] });
  assert.deepEqual(r.stand.levels, { "dreiklang-2": { stars: 0, best: 0, played: 0, offen: true } });
  // kaputte Einträge, die load still hinnimmt: in einer Sicherung abgelehnt (die Datei kommt von außen)
  for (const stand of [{ levels: { "noten-3": null }, rep: 5 }, { levels: { "intervalle-5": null }, klasseOffen: null, migrated: [] },
    { levels: { "noten-1": { best: "x" } }, klasse: { jahrgang: 7, dran: { noten: 3 } }, klasseOffen: 5 },
    { levels: {}, migrated: "kaputt" }, { levels: {}, klasse: { jahrgang: 7, zweig: "allgemein", dran: { noten: 8 } } }]) {
    assert.deepEqual(readBackup(als(rahmen({ stand })), BOX, now), { ok: false, grund: "keine" }, JSON.stringify(stand));
  }
  // wirft eine Umstellung (hier über eine Liste der Kasten-Stufen, die beim Durchlaufen wirft), ist es keine Sicherung
  const boese = new Proxy([], { get: (t, k) => { if (k === Symbol.iterator) throw new Error("kaputt"); return t[k]; } });
  assert.deepEqual(readBackup(als(rahmen({ stand: { levels: {} } })), boese, now), { ok: false, grund: "keine" });
});

/* ---------- Korrektur nach der Prüfung (A1, B1, C1): strenge Prüfung des Stands ---------- */

test("A1/B1: HTML, falsche Typen und Werte außerhalb der Grenzen in jedem Feld → keine Sicherung, Gerät unverändert", () => {
  const now = new KLDate("2026-12-09T08:00:00Z");
  const faelle = [...boeseStaende(fresh()), ...boeseStaende(gespielt())];
  // jedes Feld des Stands kommt vor (aus fresh() abgeleitet, dazu stoff und geuebt)
  for (const k of [...Object.keys(fresh()), "stoff", "geuebt"]) assert.ok(faelle.some(([was]) => was.startsWith(`${k} = `)), k);
  assert.ok(faelle.length > 400, String(faelle.length));
  const geraet = probe(), vorher = snap(geraet);
  for (const [was, stand] of faelle) {
    const text = als(rahmen({ stand }));
    assert.deepEqual(readBackup(text, BOX, now), { ok: false, grund: "keine" }, was);
    assert.equal(standOk(JSON.parse(text).stand), false, was);
  }
  assert.deepEqual(geraet, vorher);
  // die Gegenstücke ohne Fehler laden (die Fälle treffen also wirklich nur das eine Feld)
  for (const basis of [fresh(), gespielt()]) assert.equal(readBackup(als(rahmen({ stand: basis })), BOX, now).ok, true);
  // B1 im Einzelnen: Sterne 4, −1, 1.5, "3", null
  for (const stars of [4, -1, 1.5, "3", null]) {
    const stand = fresh(); stand.levels["noten-1"] = { stars, best: 10, played: 1 };
    assert.equal(readBackup(als(rahmen({ stand })), BOX, now).ok, false, String(stars));
  }
  // kein Prototyp verändert
  assert.equal({}.answered, undefined);
  assert.equal(Object.prototype.stars, undefined);
});

test("Echte Stände laden weiter: fresh(), gespielt über die Schreibwege der App, probe, sicherungProbe (Browser-Skript), nach load, v1", () => {
  const now = new KLDate("2026-12-09T08:00:00Z");
  const sp = sicherungProbe(now);
  const staende = [fresh(), gespielt(), probe(), sp.geraet, sp.sicherung, reset(gespielt())];
  for (const s of staende) {
    assert.equal(standOk(s), true);
    const r = readBackup(backupText(s, now), BOX, now);
    assert.equal(r.ok, true);
    assert.deepEqual(r.stand, s);
  }
  // die Datei des Browser-Skripts selbst
  assert.equal(readBackup(sp.files.datei, BOX, now).ok, true);
  // über load geladen (auch ein alter v1-Stand), dann gesichert
  const v1 = { xp: 120, dayStreak: 2, lastDay: "2026-11-30", levels: { 1: { stars: 3, best: 9, played: 2 }, 2: { stars: 1, best: 5, played: 1 } },
    notes: { e: { ok: 4, bad: 1 } }, answered: 5, correct: 4, bestCombo: 3, blitzRecord: 7, unlockAll: false, muted: false, input: "letters", current: 2 };
  for (const init of [{ [KEY_V2]: als(gespielt()) }, { "notenheld.v1": als(v1) }]) {
    const geladen = load(memStorage(init), now, BOX);
    assert.equal(standOk(geladen), true);
    assert.deepEqual(readBackup(backupText(geladen, now), BOX, now).stand, geladen);
  }
  // der gespielte Stand trägt jedes Feld (die Prüfung sieht also jedes einmal mit Inhalt)
  const g = gespielt();
  for (const k of STAND_FELDER) assert.ok(k in g, k);
  for (const k of ["levels", "notes", "sprueche", "rep", "klasseOffen", "basics", "basicsOk", "geuebt"]) assert.ok(Object.keys(g[k]).length > 0, k);
  assert.ok(g.klasse && g.klasse.zweig === null && g.stoff.length === 2 && g.lastDay && g.notes["G (g', Violin)"].hsec.length > 0);
});

test("Gegenprobe Korrektur: auch der Stand nach den Umstellungen wird geprüft (Uhr im Jahr 9999 → Fälligkeit „+010000-…“)", () => {
  // Ohne den Marker „wiederholen“ legt die Umstellung für jede geschaffte Stufe einen Kasteneintrag an, je Tag 3; am
  // 31.12.9999 fällt der vierte auf einen Tag, den kein „JJJJ-MM-TT“ mehr beschreibt. Der Stand der Datei selbst ist gültig.
  const ende = new Date("9999-12-31T12:00:00Z");
  ende.getTimezoneOffset = () => 0;
  const stand = { levels: {}, migrated: fresh().migrated.filter((m) => m !== MIGRATION_WIEDERHOLEN) };
  for (const id of BOX.slice(0, 4)) stand.levels[id] = { stars: 3, best: 10, played: 1 };
  assert.equal(standOk(stand), true);
  assert.deepEqual(readBackup(als(rahmen({ stand })), BOX, ende), { ok: false, grund: "keine" });
  // mit drei Stufen (alle heute fällig) lädt dieselbe Datei
  delete stand.levels[BOX[3]];
  const r = readBackup(als(rahmen({ stand })), BOX, ende);
  assert.equal(r.ok, true);
  assert.deepEqual(Object.values(r.stand.rep).map((e) => e.faellig), ["9999-12-31", "9999-12-31", "9999-12-31"]);
});

test("Prüfung des Stands: Felder und Grenzen wie im Code (fresh, ROUND_LENGTH, FAECHER, Marker), fremde Felder abgelehnt", () => {
  assert.deepEqual(STAND_FELDER, [...Object.keys(fresh()), "stoff", "geuebt"]);
  assert.equal(RUNDE_MAX, ROUND_LENGTH);
  assert.equal(FAECHER_MAX, FAECHER);
  // alle Marker aus fresh() sind erlaubt, ein fremder nicht
  assert.equal(standOk({ levels: {}, migrated: fresh().migrated }), true);
  assert.equal(standOk({ levels: {}, migrated: [...fresh().migrated, "neu"] }), false);
  // fehlende Felder sind erlaubt (fromSaved nimmt sie aus fresh()), levels nicht
  assert.equal(standOk({ levels: {} }), true);
  assert.equal(standOk({}), false);
  for (const x of [null, [], "x", 5, undefined]) assert.equal(standOk(x), false);
  // Grenzwerte gerade noch gültig
  const s = fresh();
  s.levels["noten-1"] = { stars: 3, best: RUNDE_MAX, played: 0, last: 0, day: "2026-12-09", offen: true };
  s.rep["noten-1"] = { fach: FAECHER_MAX, faellig: "2026-12-10", zuletzt: "2026-12-09" };
  s.sprueche = { kreuze: { eigen: "x".repeat(80) }, "violin-linien": { wahl: 0 } };
  s.klasse = { jahrgang: 13, zweig: "mug", dran: { noten: 0 }, vz: 7 };
  s.notes = { x: { hist: "1".repeat(12), hsec: Array(12).fill(10), sec: 0.5 } };
  assert.equal(standOk(s), true);
  s.klasse = { jahrgang: 5, zweig: null, dran: {}, vz: 2 };
  assert.equal(standOk(s), true);
});

// Zusage (PLAN Welle 15 D, Leitsätze): eine fehlerhafte oder fremde Datei ändert nichts. readBackup ist rein: der Stand
// des Geräts kommt gar nicht hinein, der Text bleibt, und das Ergebnis eines Fehlschlags trägt keinen Stand.
test("Zusage: eine fehlerhafte oder fremde Datei ändert nichts – readBackup ist rein, auch bei Erfolg", () => {
  const now = new KLDate("2026-12-09T08:00:00Z");
  const geraet = probe();
  const vorher = snap(geraet);
  const texte = ["", "kein json", als(rahmen({ app: "x" })), als(rahmen({ format: 2 })), als(rahmen({ stand: [] })),
    als(rahmen()) + " ".repeat(MAX_BYTES), backupText(geraet, now), backupText(fresh(), now)];
  for (const t of texte) {
    const kopie = String(t);
    const r = readBackup(t, BOX, now);
    assert.equal(t, kopie);
    if (!r.ok) assert.deepEqual(Object.keys(r).sort(), ["grund", "ok"]);
  }
  assert.deepEqual(geraet, vorher);
  // der gelesene Stand teilt nichts mit dem Gerät (auch nicht nach dem Zusammenführen)
  const r = readBackup(backupText(geraet, now), BOX, now);
  const neu = mergeImport(geraet, r.stand);
  neu.levels["noten-1"].stars = 0; neu.klasseOffen.noten = 1; neu.klasse.jahrgang = 13; neu.rep["noten-1"].fach = 5;
  r.stand.levels["noten-2"].best = 0;
  assert.deepEqual(geraet, vorher);
});

/* ---------- mergeImport ---------- */

test("mergeImport: alles aus der Sicherung; Jahrgang des Geräts bleibt, sonst der aus der Datei; Marke je Paket Maximum", () => {
  const datei = probe();
  datei.klasse = { jahrgang: 5, zweig: "allgemein", dran: { noten: 3 } };
  datei.klasseOffen = { noten: 3, intervalle: 4, tonleitern: 2 };
  const geraet = fresh();
  geraet.xp = 999; geraet.muted = false; geraet.input = "letters"; geraet.answered = 500;
  geraet.klasse = { jahrgang: 7, zweig: "musisch", dran: { noten: 8 } };
  geraet.klasseOffen = { noten: 8, intervalle: 2, dreiklang: 5, hoeren: "7", notenwerte: -1, x: 0 };
  const dVorher = snap(datei), gVorher = snap(geraet);
  const neu = mergeImport(geraet, datei);
  // Jahrgang des Geräts bleibt
  assert.deepEqual(neu.klasse, geraet.klasse);
  assert.notEqual(neu.klasse, geraet.klasse);
  // Marke: je Paket das Größere, Pakete nur auf einer Seite bleiben, unbrauchbare Werte des Geräts zählen nicht
  assert.deepEqual(neu.klasseOffen, { noten: 8, intervalle: 4, tonleitern: 2, dreiklang: 5 });
  // nie kleiner als auf dem Gerät
  for (const [id, n] of Object.entries(geraet.klasseOffen)) if (Number.isInteger(n) && n > 0) assert.ok(neu.klasseOffen[id] >= n, id);
  // alles andere aus der Datei
  const { klasse, klasseOffen, ...rest } = neu;
  const { klasse: k2, klasseOffen: o2, ...restDatei } = datei;
  assert.deepEqual(rest, restDatei);
  assert.equal(neu.xp, datei.xp);
  assert.equal(neu.muted, true);
  assert.deepEqual(neu.stoff, datei.stoff);
  // Eingaben unverändert
  assert.deepEqual(datei, dVorher);
  assert.deepEqual(geraet, gVorher);
  // Gerät ohne Jahrgang: der aus der Datei
  const ohne = fresh();
  ohne.klasseOffen = { noten: 1 };
  const n2 = mergeImport(ohne, datei);
  assert.deepEqual(n2.klasse, datei.klasse);
  assert.deepEqual(n2.klasseOffen, datei.klasseOffen);
  assert.deepEqual(datei, dVorher);
  // beide ohne Jahrgang: keiner; Datei ohne Marke: die des Geräts
  const leer = fresh();
  delete leer.klasseOffen;
  const n3 = mergeImport({ ...fresh(), klasseOffen: { noten: 2 } }, leer);
  assert.equal(n3.klasse, null);
  assert.deepEqual(n3.klasseOffen, { noten: 2 });
  // Marke der Datei kaputt (Liste): die des Geräts
  assert.deepEqual(mergeImport({ ...fresh(), klasseOffen: { noten: 2 } }, { ...fresh(), klasseOffen: [5] }).klasseOffen, { noten: 2 });
  // Gerät mit unbrauchbarem Jahrgang (kein Objekt): der aus der Datei
  assert.deepEqual(mergeImport({ ...fresh(), klasse: "7" }, datei).klasse, datei.klasse);
  assert.deepEqual(mergeImport({ ...fresh(), klasse: [7] }, datei).klasse, datei.klasse);
  // Gleichstand: der Wert bleibt
  assert.deepEqual(mergeImport({ ...fresh(), klasseOffen: { noten: 3 } }, datei).klasseOffen.noten, 3);
});

/* ---------- summary ---------- */

test("summary: Sterne wie die Kachel der Statistik (starsTotal/levelGroups), Aufgaben = answered", () => {
  const s = probe();
  s.levels["gibt-es-nicht"] = { stars: 3, best: 10, played: 1 };
  s.levels["noten-4"] = { best: 5, played: 1 };
  s.levels["hoeren-1"] = null;
  for (const st of [fresh(), probe(), s]) {
    const sum = summary(st, PACKS);
    assert.equal(sum.sterne, starsTotal(levelGroups(PACKS, st.levels, st.rep)).stars);
    assert.equal(sum.aufgaben, st.answered);
  }
  assert.deepEqual(summary(s, PACKS), { sterne: probe().levels["noten-1"].stars + 2 + 3, aufgaben: 37 });
  assert.deepEqual(summary(fresh(), PACKS), { sterne: 0, aufgaben: 0 });
  // auch ungewöhnliche Werte zählen wie in der Kachel (kein eigener Deckel bei 3, Gegenprobe AP 1)
  const viel = fresh();
  viel.levels["noten-1"] = { stars: 5, best: 10, played: 1 };
  assert.equal(summary(viel, PACKS).sterne, starsTotal(levelGroups(PACKS, viel.levels, viel.rep)).stars);
  assert.equal(summary(viel, PACKS).sterne, 5);
  // nur die übergebenen Pakete zählen
  assert.equal(summary(s, PACKS.filter((p) => p.id === "noten")).sterne, probe().levels["noten-1"].stars + 2);
});

/* ---------- Texte ---------- */

test("Texte: wie im Plan freigegeben (09.12.2026); Dialogzeilen mit Datum TT.MM.JJJJ", () => {
  for (const t of [SICHERN_TITEL, SICHERN_TEXT, BTN_SPEICHERN, BTN_LADEN, MSG_GELADEN, MSG_KEINE, MSG_NEUER,
    DLG_TITEL, DLG_ERSETZT, DLG_LADEN, DLG_NICHT, HOME_TIPP]) assert.ok(PLAN.includes(`„${t}“`), t);
  assert.ok(PLAN.includes("„Sicherung erstellt: {Dateiname}“"));
  assert.equal(MSG_ERSTELLT("notenheld-sicherung-2026-12-09.json"), "Sicherung erstellt: notenheld-sicherung-2026-12-09.json");
  assert.equal(datumText("2026-12-09"), "09.12.2026");
  assert.equal(datumText("2027-01-31"), "31.01.2027");
  assert.ok(PLAN.includes("„Sicherung vom TT.MM.JJJJ: n Sterne, m Aufgaben.“"));
  assert.ok(PLAN.includes("„Auf diesem Gerät: n Sterne, m Aufgaben.“"));
  // Zahl und Wort hängen mit einem geschützten Leerzeichen zusammen (AP 3: kein Umbruch „5 / Sterne“ bei 320 px); der
  // Vergleich mit dem Wortlaut im Plan liest es als gewöhnliches Leerzeichen
  const plain = (t) => t.replace(/\u00a0/g, " ");
  assert.equal(plain(dlgDatei("2026-12-09", { sterne: 12, aufgaben: 340 })), "Sicherung vom 09.12.2026: 12 Sterne, 340 Aufgaben.");
  assert.equal(plain(dlgGeraet({ sterne: 0, aufgaben: 0 })), "Auf diesem Gerät: 0 Sterne, 0 Aufgaben.");
  assert.equal(plain(dlgGeraet({ sterne: 1, aufgaben: 1 })), "Auf diesem Gerät: 1 Stern, 1 Aufgabe.");
  assert.equal(plain(dlgDatei("2026-12-09", { sterne: 2, aufgaben: 1 })), "Sicherung vom 09.12.2026: 2 Sterne, 1 Aufgabe.");
  assert.equal(dlgDatei("2026-12-09", { sterne: 12, aufgaben: 340 }), "Sicherung vom 09.12.2026: 12\u00a0Sterne, 340\u00a0Aufgaben.");
  assert.equal(dlgGeraet({ sterne: 1, aufgaben: 1 }), "Auf diesem Gerät: 1\u00a0Stern, 1\u00a0Aufgabe.");
  // sonst kein geschütztes Leerzeichen (Datum und „Auf diesem Gerät“ dürfen umbrechen)
  assert.equal((dlgDatei("2026-12-09", { sterne: 5, aufgaben: 40 }).match(/\u00a0/g) || []).length, 2);
});

/* ---------- Home-Tipp ---------- */

const UA = {
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
  ipadAlt: "Mozilla/5.0 (iPad; CPU OS 12_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/12.1 Mobile/15E148 Safari/604.1",
  mac: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15",
  android: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36",
  windows: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
};
const win = (standalone = false, navStandalone = undefined) => ({
  matchMedia: (q) => ({ matches: standalone && q === "(display-mode: standalone)" }),
  navigator: navStandalone === undefined ? {} : { standalone: navStandalone },
});

test("homeTip: nur auf iPhone/iPad im Browser, nicht in der Home-Bildschirm-App", () => {
  const iphone = { userAgent: UA.iphone, platform: "iPhone", maxTouchPoints: 5 };
  const ipadAlt = { userAgent: UA.ipadAlt, platform: "iPad", maxTouchPoints: 5 };
  // iPadOS meldet sich wie ein Mac
  const ipad = { userAgent: UA.mac, platform: "MacIntel", maxTouchPoints: 5 };
  const mac = { userAgent: UA.mac, platform: "MacIntel", maxTouchPoints: 0 };
  const android = { userAgent: UA.android, platform: "Linux armv8l", maxTouchPoints: 5 };
  const windows = { userAgent: UA.windows, platform: "Win32", maxTouchPoints: 0 };
  for (const n of [iphone, ipadAlt, ipad]) {
    assert.equal(isAppleMobile(n), true);
    assert.equal(homeTip(n, win()), HOME_TIPP);
    assert.equal(homeTip(n, win(false, false)), HOME_TIPP);
    // in der Home-Bildschirm-App: kein Tipp (display-mode oder navigator.standalone)
    assert.equal(homeTip(n, win(true)), "");
    assert.equal(homeTip(n, win(false, true)), "");
    // ohne Fenster-Angaben gilt: nicht standalone
    assert.equal(homeTip(n, {}), HOME_TIPP);
    assert.equal(homeTip(n, undefined), HOME_TIPP);
    // matchMedia wirft: weiter über navigator.standalone
    assert.equal(homeTip(n, { matchMedia: () => { throw new Error("x"); }, navigator: { standalone: true } }), "");
    assert.equal(homeTip(n, { matchMedia: () => { throw new Error("x"); } }), HOME_TIPP);
  }
  for (const n of [mac, android, windows, { platform: "MacIntel", maxTouchPoints: 1 }, {}, undefined, null]) {
    assert.equal(isAppleMobile(n), false);
    assert.equal(homeTip(n, win()), "");
  }
  // iPod
  assert.equal(isAppleMobile({ userAgent: "Mozilla/5.0 (iPod touch; CPU iPhone OS 15_0 like Mac OS X)" }), true);
  // Gegenprobe AP 1: „iPod“ zählt auch ohne „iPhone“ im Text
  assert.equal(isAppleMobile({ userAgent: "Mozilla/5.0 (iPod; CPU OS 9_3 like Mac OS X)" }), true);
  assert.equal(isStandalone(win(true)), true);
  assert.equal(isStandalone(win(false, true)), true);
  assert.equal(isStandalone(win()), false);
  assert.equal(isStandalone({ navigator: { standalone: "ja" } }), false);
  assert.equal(isStandalone(null), false);
});

test("C5: Home-Tipp nur in Safari auf iPhone/iPad; Chrome, Firefox, Edge, Opera, Google-App, DuckDuckGo auf iOS ohne Tipp", () => {
  const ios = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)";
  const andere = {
    chrome: `${ios} CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1`,
    firefox: `${ios} FxiOS/133.0 Mobile/15E148 Safari/605.1.15`,
    edge: `${ios} EdgiOS/131.0.2903.68 Version/18.0 Mobile/15E148 Safari/604.1`,
    opera: `${ios} OPiOS/16.0.14.122053 Mobile/15E148 Safari/9537.53`,
    operaTouch: `${ios} Version/18.0 OPT/5.0.3 Mobile/15E148 Safari/604.1`,
    googleApp: `${ios} GSA/343.0.695551749 Mobile/15E148 Safari/604.1`,
    duckduckgo: `${ios} Version/18.1 Mobile/15E148 DuckDuckGo/7 Safari/605.1.15`,
    ipadChrome: "Mozilla/5.0 (iPad; CPU OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0 Mobile/15E148 Safari/604.1",
  };
  for (const [was, ua] of Object.entries(andere)) {
    const n = { userAgent: ua, platform: "iPhone", maxTouchPoints: 5 };
    assert.equal(isAppleMobile(n), true, was);
    assert.equal(isIosSafari(n), false, was);
    assert.equal(homeTip(n, win()), "", was);
  }
  // Safari auf iPhone, altem iPad und iPadOS (meldet sich wie ein Mac): Tipp; Text unverändert
  for (const n of [{ userAgent: UA.iphone }, { userAgent: UA.ipadAlt }, { userAgent: UA.mac, platform: "MacIntel", maxTouchPoints: 5 }]) {
    assert.equal(isIosSafari(n), true, n.userAgent);
    assert.equal(homeTip(n, win()), HOME_TIPP);
  }
  for (const n of [{ userAgent: UA.mac, platform: "MacIntel", maxTouchPoints: 0 }, { userAgent: UA.android }, null, undefined]) assert.equal(isIosSafari(n), false);
});

/* ---------- saveFile ---------- */

// Ersatz für document, Blob, File, URL und navigator
// nav ist ein iPhone (Teilen nur auf Handy/Tablet, C2), außer nav wird mit ua/uaData/platform anders gesetzt
function umgebung({ canShare, share, ua = UA.iphone, uaData, platform, maxTouchPoints } = {}) {
  const log = [];
  const doc = {
    body: { appendChild: (a) => { log.push(["append", a.download]); a.parent = true; } },
    createElement: (tag) => {
      const a = { tag, click: () => log.push(["click", a.href, a.download, a.hidden]), remove: () => log.push(["remove"]) };
      return a;
    },
  };
  class BlobCtor { constructor(parts, opt) { this.parts = parts; this.type = opt.type; log.push(["blob", parts.join(""), opt.type]); } }
  class FileCtor { constructor(parts, name, opt) { this.parts = parts; this.name = name; this.type = opt.type; } }
  const url = {
    createObjectURL: (b) => { log.push(["url", b instanceof BlobCtor]); return "blob:x1"; },
    revokeObjectURL: (h) => log.push(["revoke", h]),
  };
  const later = [];
  const nav = { userAgent: ua };
  if (uaData !== undefined) nav.userAgentData = uaData;
  if (platform !== undefined) nav.platform = platform;
  if (maxTouchPoints !== undefined) nav.maxTouchPoints = maxTouchPoints;
  if (canShare) nav.canShare = canShare;
  if (share) nav.share = async (data) => { log.push(["share", data.files.map((f) => [f.name, f.type, f.parts.join("")])]); return share(data); };
  return { log, later, opt: { nav, doc, BlobCtor, FileCtor, url, later: (f) => later.push(f) } };
}

test("saveFile: Teilen-Blatt, wenn es Dateien nimmt; Abbruch still; sonst Download mit Freigabe der Adresse", async () => {
  const name = "notenheld-sicherung-2026-12-09.json", text = '{"app":"notenheld"}';
  // Teilen
  let u = umgebung({ canShare: (d) => d.files.length === 1 && d.files[0] instanceof Object, share: () => undefined });
  assert.equal(await saveFile(text, name, u.opt), "teilen");
  assert.deepEqual(u.log, [["share", [[name, "application/json", text]]]]);
  // Abbruch im Teilen-Blatt: still, kein Download
  u = umgebung({ canShare: () => true, share: () => { const e = new Error("abgebrochen"); e.name = "AbortError"; throw e; } });
  assert.equal(await saveFile(text, name, u.opt), "abgebrochen");
  assert.equal(u.log.filter((l) => l[0] !== "share").length, 0);
  // anderer Fehler beim Teilen: Download
  u = umgebung({ canShare: () => true, share: () => { const e = new Error("nein"); e.name = "NotAllowedError"; throw e; } });
  assert.equal(await saveFile(text, name, u.opt), "download");
  assert.ok(u.log.some((l) => l[0] === "click"));
  // Teilen-Blatt nimmt keine Dateien (Desktop): Download
  for (const canShare of [() => false, () => { throw new Error("x"); }, undefined]) {
    u = umgebung({ canShare, share: () => { throw new Error("darf nicht teilen"); } });
    assert.equal(await saveFile(text, name, u.opt), "download");
    assert.deepEqual(u.log, [
      ["blob", text, "application/json"], ["url", true], ["append", name], ["click", "blob:x1", name, true], ["remove"],
    ]);
    // die Adresse wird erst später freigegeben
    assert.equal(u.later.length, 1);
    u.later[0]();
    assert.deepEqual(u.log.at(-1), ["revoke", "blob:x1"]);
  }
  // kein Teilen überhaupt
  u = umgebung();
  assert.equal(await saveFile(text, name, u.opt), "download");
  // ohne document: nichts
  u = umgebung();
  assert.equal(await saveFile(text, name, { ...u.opt, doc: null }), "keiner");
  assert.deepEqual(u.log, []);
});

test("C2: Teilen-Blatt nur auf Handy und Tablet; Safari am Mac und andere Computer laden herunter", async () => {
  const name = "notenheld-sicherung-2026-12-09.json", text = '{"app":"notenheld"}';
  const teilt = { canShare: () => true, share: () => undefined };
  const faelle = [
    // [Beschreibung, Umgebung, Weg]
    ["iPhone", { ua: UA.iphone }, "teilen"],
    ["iPad alt", { ua: UA.ipadAlt }, "teilen"],
    ["iPadOS (meldet sich als Mac, mit Touchscreen)", { ua: UA.mac, platform: "MacIntel", maxTouchPoints: 5 }, "teilen"],
    ["Android-Handy", { ua: UA.android }, "teilen"],
    ["Android-Tablet (ohne „Mobile“)", { ua: "Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36" }, "teilen"],
    ["userAgentData.mobile", { ua: "X", uaData: { mobile: true } }, "teilen"],
    ["Safari am Mac (ohne Touchscreen)", { ua: UA.mac, platform: "MacIntel", maxTouchPoints: 0 }, "download"],
    ["Safari am Mac ohne platform", { ua: UA.mac }, "download"],
    ["Windows", { ua: UA.windows, platform: "Win32", maxTouchPoints: 0 }, "download"],
    ["Chrome am Computer mit userAgentData", { ua: UA.windows, uaData: { mobile: false } }, "download"],
    ["leerer userAgent", { ua: "" }, "download"],
  ];
  for (const [was, opt, weg] of faelle) {
    const u = umgebung({ ...teilt, ...opt });
    assert.equal(await saveFile(text, name, u.opt), weg, was);
    assert.equal(u.log.some((l) => l[0] === "share"), weg === "teilen", was);
  }
  for (const [n, mobil] of [[{ userAgent: UA.iphone }, true], [{ userAgent: UA.android }, true], [{ userAgent: UA.mac, platform: "MacIntel", maxTouchPoints: 0 }, false],
    [{ userAgent: UA.windows }, false], [{ userAgentData: { mobile: true } }, true], [{ userAgentData: { mobile: "ja" } }, false], [{}, false], [null, false], [undefined, false]]) {
    assert.equal(isMobile(n), mobil, JSON.stringify(n));
  }
  // Android-Chrome teilt application/json nicht (canShare false): Download (C3)
  const u = umgebung({ ua: UA.android, canShare: () => false, share: () => { throw new Error("darf nicht teilen"); } });
  assert.equal(await saveFile(text, name, u.opt), "download");
});

/* ---------- askPersist ---------- */

function speicher({ persisted, persist }) {
  const calls = { persisted: 0, persist: 0 };
  const storage = {};
  if (persisted !== undefined) storage.persisted = async () => { calls.persisted++; return persisted(); };
  if (persist !== undefined) storage.persist = async () => { calls.persist++; return persist(); };
  return { calls, nav: { storage } };
}

test("askPersist: nur wenn die Schnittstelle da ist und noch nicht dauerhaft; Fehler still; nur einmal", async () => {
  // fehlt ganz
  for (const nav of [undefined, null, {}, { storage: null }, { storage: {} }]) assert.equal(await askPersist(nav, { gefragt: false }), false);
  // nur persisted, kein persist
  let x = speicher({ persisted: () => false });
  assert.equal(await askPersist(x.nav, { gefragt: false }), false);
  // nur persist, kein persisted: nicht fragen (der Plan verlangt persisted() === false)
  x = speicher({ persist: () => true });
  assert.equal(await askPersist(x.nav, { gefragt: false }), false);
  assert.equal(x.calls.persist, 0);
  // schon dauerhaft
  x = speicher({ persisted: () => true, persist: () => true });
  assert.equal(await askPersist(x.nav, { gefragt: false }), false);
  assert.deepEqual(x.calls, { persisted: 1, persist: 0 });
  // persisted() liefert kein false (unbekannt): nicht fragen (Gegenprobe AP 1)
  for (const wert of [undefined, null, "nein", 0]) {
    x = speicher({ persisted: () => wert, persist: () => true });
    assert.equal(await askPersist(x.nav, { gefragt: false }), false);
    assert.equal(x.calls.persist, 0);
  }
  // noch nicht dauerhaft: fragen, einmal
  x = speicher({ persisted: () => false, persist: () => false });
  const m = { gefragt: false };
  assert.equal(await askPersist(x.nav, m), true);
  assert.equal(await askPersist(x.nav, m), false);
  assert.deepEqual(x.calls, { persisted: 1, persist: 1 });
  assert.equal(m.gefragt, true);
  // zwei Aufrufe gleichzeitig: nur einmal
  x = speicher({ persisted: () => false, persist: () => true });
  const m2 = { gefragt: false };
  assert.deepEqual(await Promise.all([askPersist(x.nav, m2), askPersist(x.nav, m2)]), [true, false]);
  assert.equal(x.calls.persist, 1);
  // Fehler werden geschluckt
  x = speicher({ persisted: () => false, persist: () => { throw new Error("nein"); } });
  assert.equal(await askPersist(x.nav, { gefragt: false }), false);
  assert.equal(x.calls.persist, 1);
  x = speicher({ persisted: () => { throw new Error("nein"); }, persist: () => true });
  assert.equal(await askPersist(x.nav, { gefragt: false }), false);
  assert.equal(x.calls.persist, 0);
  // ohne eigenen Merker: einmal je Modul (Sitzung)
  x = speicher({ persisted: () => false, persist: () => true });
  assert.equal(await askPersist(x.nav), true);
  assert.equal(await askPersist(x.nav), false);
  assert.equal(await askPersist(speicher({ persisted: () => false, persist: () => true }).nav), false);
  assert.equal(x.calls.persist, 1);
});
