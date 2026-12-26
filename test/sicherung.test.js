// Sicherungsdatei (Welle 15 D, AP 1): Dateiform, Name, Rundweg, Umstellung wie bei load, Prüfungen, mergeImport,
// summary, Home-Tipp, saveFile, askPersist.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import {
  SICHERUNG_FORMAT, MAX_BYTES, backupOf, backupText, backupName, readBackup, mergeImport, summary,
  isAppleMobile, isStandalone, homeTip, saveFile, askPersist, isMobile, isIosSafari, standOk, STAND_FELDER, RUNDE_MAX, FAECHER_MAX, msgFor, datumText, dlgDatei, dlgGeraet,
  FELD_OK, MARKER_AB_FORMAT,
  SICHERN_TITEL, SICHERN_TEXT, BTN_SPEICHERN, BTN_LADEN, MSG_ERSTELLT, MSG_GELADEN, MSG_KEINE, MSG_NEUER,
  DLG_TITEL, DLG_ERSETZT, DLG_LADEN, DLG_NICHT, HOME_TIPP,
} from "../src/sicherung.js";
import {
  fresh, load, KEY_V2, MIGRATION_INTERVALLE, MIGRATION_TONLEITERN, MIGRATION_NOTENWERTE, MIGRATION_WIEDERHOLEN,
  MIGRATION_NOTEN, MIGRATION_DREIKLANG, MIGRATION_SCHRITTE, KEY_V1, fromSaved, recordRound, reset,
  recordAnswer, recordBlitz, recordMixedRound, touchStreak, zaehleAntwort, ZAEHLER_MAX, SEK_MAX,
} from "../src/store.js";
import { countAnswer } from "../src/engine.js";
import { ZEIT_DECKEL } from "../src/adapt.js";
import { PACKS } from "../src/packs/index.js";
import { boxIds } from "../src/repeat.js";
import { levelGroups, starsTotal } from "../src/views/stats.js";
import { ROUND_LENGTH } from "../src/engine.js";
import { FAECHER } from "../src/repeat.js";
import { sicherungProbe } from "../docs/screens/spiel.mjs";
import { boeseStaende, gespielt, alleSchreibwege } from "./sicherung-faelle.js";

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
  // geändert (Welle 16): Format 2 (neuer Marker "schritte-neu", neue Bedeutung der Tonleitern-IDs; PLAN Welle 16, Abschnitt 3)
  // geändert (Welle 15 E): Format 3 (Unterfeld klasse.stoff; PLAN Welle 15 E, Abschnitt 3.2); die Datei trägt SICHERUNG_FORMAT
  assert.equal(b.format, SICHERUNG_FORMAT);
  // geändert (Welle Liedanfänge, AP 2): Format 4 (neues Feld lieder oben im Stand; PLAN Welle Liedanfänge, Abschnitt 6)
  assert.equal(SICHERUNG_FORMAT, 4);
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
    // fremde App mit neuerem Format ist trotzdem keine Sicherung (geändert (Welle 16): „neuer“ = SICHERUNG_FORMAT + 1,
    // vorher 2 – Format 2 ist jetzt das eigene)
    als(rahmen({ app: "andere", format: SICHERUNG_FORMAT + 1 })), als(rahmen({ art: "x", format: SICHERUNG_FORMAT + 1 })),
    // zu groß: gültige Datei, mit Leerzeichen über die Grenze aufgefüllt
    als(rahmen()) + " ".repeat(MAX_BYTES),
  ];
  for (const t of keine) assert.deepEqual(readBackup(t, BOX, now), { ok: false, grund: "keine" }, t.slice(0, 80));
  for (const t of [null, undefined, 5, {}, rahmen()]) assert.deepEqual(readBackup(t, BOX, now), { ok: false, grund: "keine" });
  // neueres Format: „neuer“, auch wenn der Stand anders aussieht (ein neueres Format darf ihn anders bauen)
  // geändert (Welle 16): vorher [2, 3, 100]; 2 ist jetzt das eigene Format (gültig, Tests „Welle 16, Zusage 6“ unten)
  for (const f of [SICHERUNG_FORMAT + 1, SICHERUNG_FORMAT + 2, 100]) {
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
  // geändert (Welle Liedanfänge, AP 2): über STAND_FELDER (vorher [...Object.keys(fresh()), "stoff", "geuebt"]) – sonst fehlte lieder still (Planprüfung B2)
  for (const k of STAND_FELDER) assert.ok(faelle.some(([was]) => was.startsWith(`${k} = `)), k);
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
  // geändert (Welle Liedanfänge, AP 2): "lieder" angehängt (gespielt() trägt seit AP 2 ein Beispiel über fuegeHinzu)
  for (const k of ["levels", "notes", "sprueche", "rep", "klasseOffen", "basics", "basicsOk", "geuebt", "lieder"]) assert.ok(Object.keys(g[k]).length > 0, k);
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
  // geändert (C-N2): hier stand assert.deepEqual(STAND_FELDER, [...Object.keys(fresh()), "stoff", "geuebt"]) – wörtlich die
  // Definition. Abgeleitet aus Quelltext und Schreibwegen wird STAND_FELDER jetzt in den Tests „C-N2: …“ unten geprüft.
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
  // geändert (Welle 16): die „neuere“ Datei hat SICHERUNG_FORMAT + 1 (vorher 2)
  const texte = ["", "kein json", als(rahmen({ app: "x" })), als(rahmen({ format: SICHERUNG_FORMAT + 1 })), als(rahmen({ stand: [] })),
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

/* ---------- Folgekorrektur C-N1 bis C-N3 (09.12.2026) ---------- */

// Stand, in dem jeder Zähler an seiner Grenze steht (C-N1): oben, je Stufe, je Aufgabe; dazu eine Stufe, die bei der
// Umstellung „intervalle-neu“ mit einer zweiten zusammengeführt wird (mergeLevel zählt played zusammen)
function anDerGrenze() {
  const s = fresh();
  for (const k of ["xp", "dayStreak", "answered", "correct", "bestCombo", "blitzRecord"]) s[k] = ZAEHLER_MAX;
  s.correct = ZAEHLER_MAX - 1;
  s.lastDay = "2026-12-08";
  s.levels["noten-1"] = { stars: 3, best: 10, played: ZAEHLER_MAX };
  s.notes["G (g', Violin)"] = { ok: ZAEHLER_MAX, bad: ZAEHLER_MAX, timed: ZAEHLER_MAX, sec: SEK_MAX, hist: "1".repeat(12),
    hsec: Array(12).fill(ZEIT_DECKEL), last: "2026-12-08" };
  return s;
}

test("C-N1: die Fälle der Nachprüfung (answered = 2^53 − 1, sec = 1e308, correct > answered) → keine Sicherung", () => {
  const now = new KLDate("2026-12-09T08:00:00Z");
  const keine = { ok: false, grund: "keine" };
  assert.deepEqual(readBackup(als(rahmen({ stand: { ...fresh(), answered: Number.MAX_SAFE_INTEGER, correct: 0 } })), BOX, now), keine);
  assert.deepEqual(readBackup(als(rahmen({ stand: { ...fresh(), notes: { C: { ok: 1, bad: 0, sec: 1e308, timed: 1 } } } })), BOX, now), keine);
  assert.deepEqual(readBackup(als(rahmen({ stand: { ...fresh(), answered: 5, correct: 6 } })), BOX, now), keine);
  // correct ohne answered: fromSaved setzt answered = 0, also ebenfalls keine
  assert.deepEqual(readBackup(als(rahmen({ stand: { levels: {}, correct: 1 } })), BOX, now), keine);
  // genau an den Grenzen: angenommen
  assert.equal(readBackup(als(rahmen({ stand: anDerGrenze() })), BOX, now).ok, true);
  assert.equal(standOk({ levels: {}, answered: 3, correct: 3, notes: { x: { ok: 2, timed: 2, sec: 2 * ZEIT_DECKEL } } }), true);
  // je eine Grenze um eins darüber: abgelehnt
  for (const [was, f] of [
    ["xp", (s) => { s.xp = ZAEHLER_MAX + 1; }], ["dayStreak", (s) => { s.dayStreak = ZAEHLER_MAX + 1; }],
    ["answered", (s) => { s.answered = ZAEHLER_MAX + 1; }], ["correct", (s) => { s.correct = ZAEHLER_MAX + 1; }],
    ["correct > answered", (s) => { s.correct = ZAEHLER_MAX; s.answered = ZAEHLER_MAX - 1; }],
    ["bestCombo", (s) => { s.bestCombo = ZAEHLER_MAX + 1; }], ["blitzRecord", (s) => { s.blitzRecord = ZAEHLER_MAX + 1; }],
    ["played", (s) => { s.levels["noten-1"].played = ZAEHLER_MAX + 1; }],
    ["ok", (s) => { s.notes["G (g', Violin)"].ok = ZAEHLER_MAX + 1; }], ["bad", (s) => { s.notes["G (g', Violin)"].bad = ZAEHLER_MAX + 1; }],
    ["timed", (s) => { s.notes["G (g', Violin)"].timed = ZAEHLER_MAX + 1; }],
    ["timed > ok", (s) => { s.notes["G (g', Violin)"].ok = ZAEHLER_MAX - 1; }],
    ["sec", (s) => { s.notes["G (g', Violin)"].sec = SEK_MAX + 0.01; }],
    ["hsec", (s) => { s.notes["G (g', Violin)"].hsec[11] = ZEIT_DECKEL + 0.01; }],
  ]) {
    const s = anDerGrenze(); f(s);
    assert.deepEqual(readBackup(als(rahmen({ stand: s })), BOX, now), keine, was);
    assert.equal(standOk(s), false, was);
  }
  assert.equal(ZAEHLER_MAX, 1e9);
  assert.equal(SEK_MAX, ZEIT_DECKEL * ZAEHLER_MAX);
  // jedes Feld für sich (FELD_OK): auch correct hat seine eigene Grenze, nicht nur über correct ≤ answered
  for (const k of ["xp", "dayStreak", "answered", "correct", "bestCombo", "blitzRecord"]) {
    assert.equal(FELD_OK[k](ZAEHLER_MAX), true, k);
    assert.equal(FELD_OK[k](ZAEHLER_MAX + 1), false, k);
  }
});

test("C-N1: ein Stand an den Grenzen, weitergespielt über die echten Schreibwege, ergibt eine eigene Sicherung, die lädt", () => {
  const now = new KLDate("2026-12-09T08:00:00Z");
  const r0 = readBackup(als(rahmen({ stand: anDerGrenze() })), BOX, now);
  assert.equal(r0.ok, true);
  const s = r0.stand;
  // jede Schreibstelle eines Zählers einmal (und öfter): Antworten mit und ohne statKey, richtig, falsch, mit langer
  // Zeit; nach jedem Schritt muss die eigene Sicherung laden (sonst überdeckte ein späterer Schritt einen früheren)
  const schritte = [];
  for (let i = 0; i < 3; i++) {
    schritte.push(
      ["recordAnswer richtig", () => recordAnswer(s, "G (g', Violin)", true, 25, now)],
      ["recordAnswer falsch", () => recordAnswer(s, "G (g', Violin)", false, null, now)],
      ["recordAnswer neu", () => recordAnswer(s, "neu", true, 1e308, now)],
      ["countAnswer richtig", () => countAnswer(s, { display: "x" }, true)],
      ["countAnswer falsch", () => countAnswer(s, { display: "x" }, false)],
      ["zaehleAntwort", () => zaehleAntwort(s, true)],
    );
  }
  schritte.push(
    ["recordRound", () => recordRound(s, "noten-1", 10, now)],
    ["recordMixedRound", () => recordMixedRound(s, "wiederholen", 10, 10, now)],
    ["recordBlitz", () => recordBlitz(s, ZAEHLER_MAX + 5, ZAEHLER_MAX + 5, now)],
    ["touchStreak", () => touchStreak(s, now)],
    ["touchStreak nächster Tag", () => touchStreak(s, new KLDate("2026-12-10T08:00:00Z"))],
  );
  for (const [was, f] of schritte) {
    f();
    assert.equal(readBackup(backupText(s, now), BOX, now).ok, true, was);
    assert.ok(s.answered === ZAEHLER_MAX && s.correct <= s.answered && s.xp === ZAEHLER_MAX, was);
  }
  // gesättigt, Beziehungen gelten
  for (const k of ["xp", "dayStreak", "answered", "correct", "bestCombo", "blitzRecord"]) assert.equal(s[k], ZAEHLER_MAX, k);
  assert.equal(s.levels["noten-1"].played, ZAEHLER_MAX);
  const e = s.notes["G (g', Violin)"];
  assert.deepEqual([e.ok, e.bad, e.timed, e.sec], [ZAEHLER_MAX, ZAEHLER_MAX, ZAEHLER_MAX, SEK_MAX]);
  assert.ok(e.hsec.every((t) => t <= ZEIT_DECKEL));
  assert.deepEqual([s.notes.neu.sec, s.notes.neu.timed, s.notes.neu.ok], [3 * ZEIT_DECKEL, 3, 3]);
  // die eigene Sicherung lädt und ist derselbe Stand
  const r = readBackup(backupText(s, now), BOX, now);
  assert.equal(r.ok, true);
  assert.deepEqual(r.stand, snap(s));
  // Umstellung (mergeLevel): zwei Einträge an der Grenze werden zu einem an der Grenze, die Datei lädt
  const alt = { ...anDerGrenze(), migrated: fresh().migrated.filter((m) => m !== MIGRATION_INTERVALLE) };
  alt.levels = { "intervalle-5": { stars: 3, best: 10, played: ZAEHLER_MAX }, "tonleitern-7": { stars: 3, best: 10, played: ZAEHLER_MAX } };
  const ra = readBackup(als(rahmen({ stand: alt })), BOX, now);
  assert.equal(ra.ok, true);
  assert.equal(ra.stand.levels["tonleitern-7"].played, ZAEHLER_MAX);
  // für echte Werte unverändert
  const n = fresh();
  recordAnswer(n, "a", true, 3.456, now); recordAnswer(n, "a", true, 12, now); recordAnswer(n, "a", false, 2, now);
  countAnswer(n, { display: "x" }, true);
  assert.deepEqual([n.answered, n.correct], [4, 3]);
  assert.deepEqual({ ...n.notes.a, last: 0 }, { ok: 2, bad: 1, sec: 13.46, timed: 2, hist: "110", hsec: [3.46, 10], last: 0 });
  recordRound(n, "noten-1", 9, now); recordBlitz(n, 17, 9, now);
  assert.deepEqual([n.xp, n.levels["noten-1"].played, n.blitzRecord, n.bestCombo, n.dayStreak], [90 + 60 + 85 + 50, 1, 17, 9, 1]);
});

test("C-N1: 17 echte Stände aller Fassungen (v1 bis Welle 15 C, test/sicherung-alt.json) → load → Sicherung → readBackup gleich", () => {
  const { faelle } = JSON.parse(readFileSync(new URL("./sicherung-alt.json", import.meta.url), "utf8"));
  assert.equal(faelle.length, 17);
  for (const { name, jetzt, speicher } of faelle) {
    const now = new KLDate(jetzt);
    const s = load(memStorage(speicher), now, BOX);
    assert.equal(standOk(s), true, name);
    const r = readBackup(backupText(s, now), BOX, now);
    assert.equal(r.ok, true, name);
    assert.deepEqual(r.stand, snap(s), name);
  }
});

// Schreibstellen am Stand im Quelltext (C-N2): <Name>.<feld> bzw. <Name>["feld"] (auch mit weiteren .x / [i] dahinter),
// dann =, +=, -=, *=, /=, %=, ??=, ||=, &&=, ++ oder -- (auch ++ davor); Object.assign(<Name> oder fresh(), { feld: … }).
// Namen des Stands im Code: s, state, ctx.state, hooks.state (engine), c.state (Pakete); in sicherung.js dazu out
// (mergeImport baut den neuen Stand).
const ALIAS = ["ctx\\.state", "hooks\\.state", "c\\.state", "state", "s"];
const ALIAS_JE_DATEI = { "src/sicherung.js": ["out"] };
// Gefundene Namen, die kein Feld des Stands sind (Name s für etwas anderes): Datei:Feld → Grund
const KEIN_STANDFELD = {
  "src/engine.js:onstop": "s ist dort eine Tonquelle (AudioBufferSourceNode)",
  "src/views/lehrkraft.js:value": "s ist dort ein <select> der Seite „Für Lehrkräfte“",
  "src/views/practice.js:textContent": "s ist dort ein Element der Ergebniskarte",
};
const ID = "[A-Za-z_$][\\w$]*";
const KETTE = `(?:\\s*(?:\\.\\s*${ID}|\\[[^\\]\\n]*\\]))*`;
const OP = "\\s*(?:(?:[-+*/%]|\\?\\?|\\|\\||&&)?=(?![=>])|\\+\\+|--)";
export function schreibstellen(text, datei) {
  const alias = `(?<![\\w.$])(?:${[...ALIAS, ...(ALIAS_JE_DATEI[datei] || [])].join("|")})`;
  const feld = `(?:\\.\\s*(${ID})|\\[\\s*(["'\`])(${ID})\\2\\s*\\])`;
  const out = [];
  for (const re of [new RegExp(`${alias}${feld}${KETTE}${OP}`, "g"), new RegExp(`(?:\\+\\+|--)\\s*${alias}${feld}`, "g")]) {
    for (const m of text.matchAll(re)) out.push(m[1] || m[3]);
  }
  // Object.assign(<Name> oder fresh(), { … }): Schlüssel der Objekt-Literale (oberste Ebene)
  for (const m of text.matchAll(new RegExp(`Object\\.assign\\(\\s*(?:${alias}|fresh\\(\\))\\s*,`, "g"))) {
    let tiefe = 0, i = m.index + m[0].length, schluessel = "";
    for (; i < text.length; i++) {
      const ch = text[i];
      if (ch === "(" || ch === "[" || ch === "{") { tiefe++; if (tiefe === 1 && ch === "{") schluessel = ""; continue; }
      if (ch === ")" || ch === "]" || ch === "}") { if (tiefe === 0) break; tiefe--; continue; }
      if (tiefe !== 1) continue;
      if (ch === ":") { const k = schluessel.trim().match(new RegExp(`^(?:${ID}|"${ID}"|'${ID}')$`)); if (k) out.push(k[0].replace(/["']/g, "")); schluessel = ""; continue; }
      if (ch === ",") { schluessel = ""; continue; }
      schluessel += ch;
    }
  }
  return out;
}
function quelltextFelder() {
  const wurzel = new URL("../", import.meta.url);
  const dateien = (dir) => readdirSync(new URL(dir, wurzel), { withFileTypes: true })
    .flatMap((d) => (d.isDirectory() ? dateien(`${dir}${d.name}/`) : d.name.endsWith(".js") ? [`${dir}${d.name}`] : []));
  const felder = new Map();
  for (const datei of dateien("src/")) {
    for (const k of schreibstellen(readFileSync(new URL(datei, wurzel), "utf8"), datei)) {
      if (KEIN_STANDFELD[`${datei}:${k}`]) continue;
      felder.set(k, [...(felder.get(k) || []), datei]);
    }
  }
  return felder;
}

test("C-N2: jedes Feld, das irgendwo in src/ am Stand geschrieben wird, steht in STAND_FELDER und hat eine Form in FELD_OK", () => {
  const felder = quelltextFelder();
  for (const [k, wo] of felder) {
    assert.ok(STAND_FELDER.includes(k), `${k} (geschrieben in ${[...new Set(wo)].join(", ")}) fehlt in STAND_FELDER`);
    assert.ok(Object.prototype.hasOwnProperty.call(FELD_OK, k), `${k} hat keine Form in FELD_OK`);
  }
  // die Suche findet die bekannten Schreibstellen (sonst prüfte sie nichts): Zähler, Kasten, Merker, Sprüche, Ansichten
  for (const k of ["xp", "answered", "correct", "dayStreak", "blitzRecord", "bestCombo", "levels", "notes", "rep", "basics",
    // geändert (Welle Liedanfänge, AP 2): "lieder" angehängt (lieder.fuegeHinzu/entferne schreiben state.lieder)
    "basicsOk", "stoff", "geuebt", "sprueche", "klasse", "klasseOffen", "migrated", "current", "lastDay", "muted", "input", "lieder",
    "unlockAll"]) assert.ok(felder.has(k), k);
  // jede Ausnahme trifft wirklich eine Schreibstelle (veraltete Ausnahmen fallen auf)
  for (const a of Object.keys(KEIN_STANDFELD)) {
    const [datei, k] = a.split(":");
    assert.ok(schreibstellen(readFileSync(new URL(`../${datei}`, import.meta.url), "utf8"), datei).includes(k), a);
  }
  // die Muster selbst: jede Schreibweise wird gefunden, Vergleiche und Lesen nicht
  const probe = [
    "s.a = 1;", "state.b += 2;", "ctx.state.c = [];", "hooks.state.d++;", "c.state.e ??= {};", "--s.f;", "s['g'] = 1;",
    "state[\"h\"].x = 2;", "s.i[id] = 3;", "s.j.k.l -= 1;", "s.m ||= 0;", "Object.assign(s, { n: 1, o: { p: 2 } });",
    "Object.assign(fresh(), { q: s.q, r: f(1, 2) });", "s.t\n  = 5;",
    "if (s.u === 1 || s.v == 2 || s.w >= 3 || s.x !== 4 || s.y <= 5) {}", "const z = (s) => s.aa;", "xs.bb = 1;", "this.s.cc = 1;",
    "s.dd => 1;",
  ].join("\n");
  assert.deepEqual(schreibstellen(probe, "x.js").sort(), ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "m", "n", "o", "q", "r", "t"].sort());
  assert.deepEqual(schreibstellen("out.neu = 1;", "src/sicherung.js"), ["neu"]);
  assert.deepEqual(schreibstellen("out.neu = 1;", "src/store.js"), []);
});

test("C-N2: STAND_FELDER sind genau die Felder von fresh() und der Schreibwege (alle Schreibwege einmal durchlaufen)", () => {
  const now = new KLDate("2026-12-09T08:00:00Z");
  const v1 = { xp: 1, dayStreak: 1, lastDay: "2026-11-05", levels: { 1: { stars: 3, best: 10, played: 1 } }, notes: { e: { ok: 1, bad: 0 } },
    answered: 1, correct: 1, bestCombo: 0, blitzRecord: 0, unlockAll: false, muted: false, input: "letters", current: 1 };
  const staende = [alleSchreibwege(), reset(alleSchreibwege()), load(memStorage({ "notenheld.v1": als(v1) }), now, BOX),
    load(memStorage({ [KEY_V2]: als({ levels: { "akkorde-5": { stars: 1, best: 6, played: 1 } }, current: "akkorde-5" }) }), now, BOX)];
  const geschrieben = new Set(staende.flatMap((s) => Object.keys(s)));
  // jedes Feld, das der Quelltext schreibt, entsteht auch über die Schreibwege (sonst fehlt hier ein Schreibweg)
  for (const k of quelltextFelder().keys()) assert.ok(geschrieben.has(k), `${k}: kein Schreibweg in alleSchreibwege()`);
  assert.deepEqual([...new Set(STAND_FELDER)].sort(), [...new Set([...Object.keys(fresh()), ...geschrieben])].sort());
  // und jeder dieser Stände ergibt eine Sicherung, die lädt
  for (const s of staende) assert.equal(readBackup(backupText(s, now), BOX, now).ok, true);
});

/* ---------- Welle 15 F, AP 3: Dialogzeilen im mebis-Modus ---------- */
import { DLG_ERSETZT_MEBIS, dlgMebis } from "../src/sicherung.js";

test("mebis (Welle 15 F): Dialogzeilen wie im Plan freigegeben, Zahl und Wort mit geschütztem Leerzeichen", () => {
  const zeile = PLAN.split("\n").find((z) => z.startsWith("- Sicherung laden in mebis:"));
  const [ersetzt, mebis] = [...zeile.matchAll(/„([^“]*)“/g)].map((m) => m[1]);
  assert.equal(DLG_ERSETZT_MEBIS, ersetzt);
  assert.equal(DLG_ERSETZT_MEBIS, "Dein Fortschritt in mebis wird durch die Sicherung ersetzt.");
  assert.equal(mebis, "In mebis: n Sterne, m Aufgaben.");
  assert.equal(dlgMebis({ sterne: 5, aufgaben: 40 }), "In mebis: 5\u00a0Sterne, 40\u00a0Aufgaben.");
  assert.equal(dlgMebis({ sterne: 1, aufgaben: 1 }), "In mebis: 1\u00a0Stern, 1\u00a0Aufgabe.");
  assert.equal(dlgMebis({ sterne: 0, aufgaben: 0 }), "In mebis: 0\u00a0Sterne, 0\u00a0Aufgaben.");
  // dieselben Zahlen wie die Zeile des Geräts, nur der Anfang anders
  for (const sum of [{ sterne: 0, aufgaben: 2 }, { sterne: 7, aufgaben: 1 }]) {
    assert.equal(dlgMebis(sum).replace(/^In mebis: /, ""), dlgGeraet(sum).replace(/^Auf diesem Gerät: /, ""));
  }
  // die Texte der Web-Version bleiben
  assert.equal(DLG_ERSETZT, "Dein Fortschritt auf diesem Gerät wird durch die Sicherung ersetzt.");
});

/* ---------- Welle 16, Zusage 6: Format 2 und Marker "schritte-neu" (PLAN Welle 16, Abschnitte 3 und 4) ---------- */

const SIEBEN = [MIGRATION_INTERVALLE, MIGRATION_TONLEITERN, MIGRATION_NOTENWERTE, MIGRATION_NOTEN, MIGRATION_DREIKLANG,
  MIGRATION_SCHRITTE, MIGRATION_WIEDERHOLEN];

test("Welle 16, Zusage 6: sieben Marker, Format 2, ab Format 2 muss \"schritte-neu\" im Stand stehen", () => {
  assert.equal(MIGRATION_SCHRITTE, "schritte-neu");
  assert.deepEqual(fresh().migrated, SIEBEN);
  // geändert (Welle 15 E): Format 3 (Unterfeld klasse.stoff, kein neuer Marker); MARKER_AB_FORMAT bleibt
  // geändert (Welle Liedanfänge, AP 2): Format 4 (neues Feld lieder, kein neuer Marker; vorher 3); MARKER_AB_FORMAT bleibt
  assert.equal(SICHERUNG_FORMAT, 4);
  assert.deepEqual({ ...MARKER_AB_FORMAT }, { 2: MIGRATION_SCHRITTE });
  // jeder der sieben Marker ist erlaubt, ein unbekannter nicht (FELD_OK.migrated)
  for (const m of SIEBEN) assert.equal(FELD_OK.migrated([m]), true, m);
  assert.equal(FELD_OK.migrated(["schritte-alt"]), false);
  const now = new KLDate("2026-12-12T08:00:00Z");
  // Rahmen mit Format 1, 2, 3 × Marker-Listen: mit allen sieben, ohne "schritte-neu", ohne Feld migrated, mit fremdem
  const listen = { alle: SIEBEN, ohneSchritte: SIEBEN.filter((m) => m !== MIGRATION_SCHRITTE), fehlt: undefined,
    fremd: [...SIEBEN, "fremd"], nurSchritte: [MIGRATION_SCHRITTE] };
  // geändert (Welle 15 E): Schleife über [1, 2, 3, SICHERUNG_FORMAT + 1] (vorher [1, 2, 3]); „neuer“ gilt für
  // format > SICHERUNG_FORMAT (vorher format === 3); Format 3 verhält sich wie Format 2 (Bedingung format >= 2)
  // geändert (Welle Liedanfänge, AP 2): Schleife über [1, 2, 3, 4, SICHERUNG_FORMAT + 1] (vorher [1, 2, 3, SICHERUNG_FORMAT + 1]); Format 4 verhält sich wie 2 und 3
  for (const format of [1, 2, 3, 4, SICHERUNG_FORMAT + 1]) for (const [name, migrated] of Object.entries(listen)) {
    const stand = { levels: { "tonleitern-4": { stars: 2, best: 8, played: 1 } } };
    if (migrated) stand.migrated = migrated;
    const r = readBackup(als(rahmen({ format, stand })), BOX, now);
    const tag = `Format ${format}, ${name}`;
    if (format > SICHERUNG_FORMAT) { assert.deepEqual(r, { ok: false, grund: "neuer" }, tag); continue; }
    if (name === "fremd" || (format >= 2 && (name === "ohneSchritte" || name === "fehlt"))) {
      assert.deepEqual(r, { ok: false, grund: "keine" }, tag);
      continue;
    }
    assert.equal(r.ok, true, tag);
    // gelesen wie load (fromSaved); mit allen Markern bleibt tonleitern-4 (neue Zählung) stehen, ohne "schritte-neu"
    // (nur Format 1) wird alt 4 zu tonleitern-1
    assert.deepEqual(r.stand, fromSaved(snap(stand), BOX, now).s, tag);
    if (name === "alle") assert.deepEqual(Object.keys(r.stand.levels), ["tonleitern-4"], tag);
    if (name === "ohneSchritte") assert.deepEqual(Object.keys(r.stand.levels), ["tonleitern-1"], tag);
    assert.ok(r.stand.migrated.includes(MIGRATION_SCHRITTE), tag);
  }
});

test("Welle 16, Zusage 6: 17 alte Stände (test/sicherung-alt.json) × Format 1, 2, 3 – alte Datei lädt wie load, eigene Sicherung gleich", () => {
  const { faelle } = JSON.parse(readFileSync(new URL("./sicherung-alt.json", import.meta.url), "utf8"));
  assert.equal(faelle.length, 17);
  let alteDateien = 0;
  for (const { name, jetzt, speicher } of faelle) {
    const now = new KLDate(jetzt);
    const geladen = load(memStorage(speicher), now, BOX);
    assert.ok(geladen.migrated.includes(MIGRATION_SCHRITTE), name);
    // eigene Sicherung (Format 2) → derselbe Stand; dieselbe Datei mit Format 1 (Marker steht schon) ebenso; Format 3 → neuer
    const eigen = JSON.parse(backupText(geladen, now));
    // geändert (Welle 15 E): eigen.format = SICHERUNG_FORMAT (vorher 2)
    assert.equal(eigen.format, SICHERUNG_FORMAT, name);
    assert.deepEqual(readBackup(JSON.stringify(eigen), BOX, now).stand, snap(geladen), name);
    assert.deepEqual(readBackup(JSON.stringify({ ...eigen, format: 1 }), BOX, now).stand, snap(geladen), name);
    // neu (Welle 15 E): dieselbe Datei mit Format 2 lädt denselben Stand
    assert.deepEqual(readBackup(JSON.stringify({ ...eigen, format: 2 }), BOX, now).stand, snap(geladen), name);
    // geändert (Welle 15 E): format SICHERUNG_FORMAT + 1 → neuer (vorher format: 3)
    assert.deepEqual(readBackup(JSON.stringify({ ...eigen, format: SICHERUNG_FORMAT + 1 }), BOX, now), { ok: false, grund: "neuer" }, name);
    // der alte, noch nicht umgestellte Stand als Datei einer älteren App (Format 1): lädt genau wie load; mit Format 2
    // (ohne Marker) keine Sicherung
    const roh = speicher[KEY_V2];
    if (!roh) { assert.ok(speicher[KEY_V1], name); continue; }
    const alt = { ...eigen, format: 1, stand: JSON.parse(roh) };
    assert.ok(!(JSON.parse(roh).migrated || []).includes(MIGRATION_SCHRITTE), `${name}: Stand von vor Welle 16`);
    const r = readBackup(JSON.stringify(alt), BOX, now);
    assert.equal(r.ok, true, name);
    assert.deepEqual(r.stand, snap(geladen), name);
    assert.deepEqual(r.stand, fromSaved(JSON.parse(roh), BOX, now).s, name);
    assert.deepEqual(readBackup(JSON.stringify({ ...alt, format: 2 }), BOX, now), { ok: false, grund: "keine" }, name);
    alteDateien++;
  }
  assert.equal(alteDateien, 15, "15 v2-Stände, 2 v1-Stände");
});

/* ---------- Welle 15 E, Z9: Vorschlag der Lehrkraft in der Sicherung (PLAN Welle 15 E, Abschnitt 3.2) ---------- */

import { setKlasse } from "../src/store.js";
import { parseLink } from "../src/klasse.js";
import { uebernimmKlasse, stoffLkOf, stoffOf } from "../src/repeat.js";

const W15E_LINK = "#klasse=7&zweig=mug&vz=6&stoff=noten:4004,intervalle:a,dreiklang:8000,hoeren:200";
// Stand mit Vorschlag über den echten Weg (Link → parseLink → uebernimmKlasse), dazu Fortschritt aus gespielt()
const mitVorschlag = () => {
  const s = gespielt();
  uebernimmKlasse(s, PACKS, parseLink(W15E_LINK, PACKS));
  return s;
};

test("Welle 15 E, Z9: Stand mit Vorschlag – Rundlauf über backupText/readBackup, eigenes Format 3, Format 1 und 2 laden gleich", () => {
  const now = new KLDate("2026-12-13T08:00:00Z");
  const s = mitVorschlag();
  assert.deepEqual(s.klasse.stoff, ["noten-3", "noten-15", "intervall-2", "intervall-4", "dreiklang-16", "hoeren-10"]);
  assert.deepEqual(stoffOf(s, PACKS), stoffLkOf(s, PACKS));
  const datei = JSON.parse(backupText(s, now));
  assert.equal(datei.format, SICHERUNG_FORMAT);
  // geändert (Welle Liedanfänge, AP 2): Format 4 (neues Feld lieder; vorher 3)
  assert.equal(SICHERUNG_FORMAT, 4);
  const r = readBackup(JSON.stringify(datei), BOX, now);
  assert.equal(r.ok, true);
  assert.deepEqual(r.stand, snap(s));
  assert.deepEqual(r.stand.klasse.stoff, s.klasse.stoff);
  assert.equal(standOk(s), true);
  // neuer Fall (keine geänderte Erwartung): Format 2 und Format 1 mit klasse.stoff laden in dieser App denselben Stand
  for (const format of [1, 2]) assert.deepEqual(readBackup(JSON.stringify({ ...datei, format }), BOX, now).stand, snap(s), `Format ${format}`);
  // eine neuere Datei: neuer
  assert.deepEqual(readBackup(JSON.stringify({ ...datei, format: SICHERUNG_FORMAT + 1 }), BOX, now), { ok: false, grund: "neuer" });
  // der Stand nach dem Laden kennt den Vorschlag wie vorher (bereinigt)
  assert.deepEqual(stoffLkOf(r.stand, PACKS), stoffLkOf(s, PACKS));
  // ohne Vorschlag: das Feld fehlt in der Datei
  const ohne = gespielt();
  setKlasse(ohne, parseLink("#klasse=7", PACKS));
  assert.equal("stoff" in JSON.parse(backupText(ohne, now)).stand.klasse, false);
});

test("Welle 15 E, Z9: FELD_OK.klasse – nur eine nicht leere Liste von Stufen-IDs; böse Werte über den echten Weg → keine Sicherung", () => {
  const now = new KLDate("2026-12-13T08:00:00Z");
  const k = { jahrgang: 6, zweig: null, dran: { noten: 3 } };
  for (const stoff of [["noten-3"], ["tonleitern-12"], ["noten-1"], ["noten-3", "noten-3"]]) {
    assert.equal(FELD_OK.klasse({ ...k, stoff }), true, JSON.stringify(stoff));
  }
  const boese = boeseStaende(fresh()).filter(([was]) => was.startsWith("klasse = ") && was.includes('"stoff"'));
  assert.ok(boese.length >= 19, String(boese.length));
  for (const [was, stand] of boese) {
    assert.equal(FELD_OK.klasse(stand.klasse), false, was);
    assert.deepEqual(readBackup(als(rahmen({ stand })), BOX, now), { ok: false, grund: "keine" }, was);
    // auch in einer Datei mit Format 1 oder 2
    for (const format of [1, 2]) assert.deepEqual(readBackup(als(rahmen({ format, stand: { ...stand, migrated: fresh().migrated } })), BOX, now), { ok: false, grund: "keine" }, `${was}, Format ${format}`);
  }
  // ein Gegenstück mit gültigem Vorschlag lädt (die Fälle treffen nur das eine Unterfeld)
  assert.equal(readBackup(als(rahmen({ stand: { ...fresh(), klasse: { ...k, stoff: ["noten-3"] } } })), BOX, now).ok, true);
});

test("Welle 15 E, Z9: mergeImport – der Vorschlag des Geräts bleibt, die Auswahl kommt aus der Datei; ohne Jahrgang der der Datei", () => {
  const geraet = mitVorschlag();
  const datei = gespielt();
  setKlasse(datei, parseLink("#klasse=6&stoff=notenwerte:4", PACKS));
  datei.stoff = ["noten-5"];
  const neu = mergeImport(geraet, datei);
  assert.deepEqual(neu.klasse, geraet.klasse);
  assert.deepEqual(neu.stoff, ["noten-5"]);
  assert.deepEqual(stoffLkOf(neu, PACKS), stoffLkOf(geraet, PACKS));
  const ohne = fresh();
  const n2 = mergeImport(ohne, datei);
  assert.deepEqual(n2.klasse.stoff, ["notenwerte-3"]);
  // Gerät mit Jahrgang ohne Vorschlag: es bleibt ohne Vorschlag (die Einstellung des Geräts als Ganzes)
  const g3 = fresh();
  setKlasse(g3, parseLink("#klasse=7", PACKS));
  assert.equal("stoff" in mergeImport(g3, datei).klasse, false);
  // reset nach mergeImport behält ihn
  assert.deepEqual(reset(neu).klasse.stoff, geraet.klasse.stoff);
});

// Welle Kadenz, AP 6 – Z8 (neuer Fall, vorhandene Erwartungen bleiben): kein neues Spielstand-Feld. Ein Stand mit
// gespielten Stufen des Pakets „Kadenz“ (Sterne, Karteikasten, Vorschlag, Jahrgang mit dran.kadenz) liest sich über die
// Sicherungsdatei zurück; STAND_FELDER, FELD_OK und SICHERUNG_FORMAT bleiben wie seit Welle 15 E.
import { statOf as kadenzStat, vorrat as kadenzVorrat } from "../src/packs/kadenz.js";
import { enter as repEnter, applyReview as repReview, markPracticed as repPracticed, setStoff as repStoff } from "../src/repeat.js";

test("Welle Kadenz, Z8: Stand mit kadenz-n (levels, notes, rep, stoff, geuebt, klasse.dran.kadenz) – Rundlauf über backupText/readBackup, Format 1–3 laden gleich, keine neuen Felder", () => {
  const now = new KLDate("2026-12-16T08:00:00Z");
  // keine neuen Felder: dieselben Listen und dasselbe Format wie seit Welle 15 E
  // geändert (Welle Liedanfänge, AP 2): Format 4 (neues Feld lieder; vorher 3) – „Kadenz“ selbst bringt weiter kein Feld
  assert.equal(SICHERUNG_FORMAT, 4);
  // geändert (Welle Liedanfänge, AP 2): "lieder" am Ende (neues Feld; vorher ohne)
  assert.deepEqual(STAND_FELDER, [...Object.keys(fresh()), "stoff", "geuebt", "lieder"]);
  assert.deepEqual(Object.keys(FELD_OK).sort(), [...STAND_FELDER].sort());
  const s = gespielt();
  const t = (d) => new Date(`2026-12-${String(d).padStart(2, "0")}T10:00:00Z`);
  // nur über die echten Schreibwege der App
  recordRound(s, "kadenz-1", 9, t(10));
  recordRound(s, "kadenz-2", 10, t(10));
  recordRound(s, "kadenz-5", 6, t(11));
  recordRound(s, "kadenz-8", 3, t(12));
  for (const no of [1, 2, 5, 7]) recordAnswer(s, kadenzStat(no, kadenzVorrat(no)[0]), no !== 5, 3.5, t(12));
  repEnter(s, "kadenz-2", "2026-12-10");
  repReview(s, [{ id: "kadenz-2", n: 10, ok: 10 }], "2026-12-11");
  repEnter(s, "kadenz-6", "2026-12-12");
  repStoff(s, PACKS, ["kadenz-2", "kadenz-6", "kadenz-8"]);
  repPracticed(s, [{ id: "kadenz-6", n: 4, ok: 3 }], "2026-12-13");
  setKlasse(s, { jahrgang: 7, zweig: null, dran: { noten: 15, dreiklang: 16, kadenz: 8, hoeren: 10 } });
  assert.equal(s.klasse.dran.kadenz, 8);
  assert.ok(s.levels["kadenz-2"] && s.rep["kadenz-2"] && s.rep["kadenz-6"] && s.geuebt["kadenz-6"], "Probe-Stand trägt Kadenz-Einträge");
  assert.deepEqual(s.stoff, ["kadenz-2", "kadenz-6", "kadenz-8"]);
  assert.equal(standOk(s), true);
  const datei = JSON.parse(backupText(s, now));
  // geändert (Welle Liedanfänge, AP 2): datei.format = SICHERUNG_FORMAT (vorher 3; Format 4 seit dem Feld lieder)
  assert.equal(datei.format, SICHERUNG_FORMAT);
  assert.deepEqual(Object.keys(datei.stand).filter((k) => !STAND_FELDER.includes(k)), []);
  const r = readBackup(JSON.stringify(datei), BOX, now);
  assert.equal(r.ok, true);
  assert.deepEqual(r.stand, snap(s));
  assert.equal(r.stand.klasse.dran.kadenz, 8);
  assert.deepEqual(r.stand.rep["kadenz-2"], snap(s.rep["kadenz-2"]));
  // Dateien Format 1 und 2 (ältere Apps) laden in dieser App denselben Stand
  for (const format of [1, 2]) assert.deepEqual(readBackup(JSON.stringify({ ...datei, format }), BOX, now).stand, snap(s), `Format ${format}`);
  // die Kadenz-Stufen im Kasten gehören zu BOX (Stufen ohne Hilfen)
  for (const id of ["kadenz-2", "kadenz-4", "kadenz-6", "kadenz-8"]) assert.ok(BOX.includes(id), id);
  for (const id of ["kadenz-1", "kadenz-3", "kadenz-5", "kadenz-7"]) assert.equal(BOX.includes(id), false, id);
});

// Welle Hören 2, AP 5b – Z8 (neuer Fall, vorhandene Erwartungen bleiben): kein neues Spielstand-Feld. Ein Stand mit
// gespielten Stufen von „Hören 2“ (levels, notes, rep, stoff, geuebt, klasse.dran und klasse.stoff) liest sich über die
// Sicherungsdatei zurück; STAND_FELDER, FELD_OK und SICHERUNG_FORMAT bleiben wie seit Welle 15 E; Dateien mit Format
// 1 und 2 laden denselben Stand. Paket-ID und Stufen-IDs aus PACKS (test/sicherung-faelle.js, gespieltHoeren2).
import { gespieltHoeren2, HOEREN2 } from "./sicherung-faelle.js";
import { statOf as klangStatZ8, vorrat as klangVorratZ8 } from "../src/packs/klang.js";

test("Welle Hören 2, Z8: Stand mit Stufen von „Hören 2“ (levels, notes, rep, stoff, geuebt, klasse.dran, klasse.stoff) – Rundlauf über backupText/readBackup, Format 1–3 laden gleich, keine neuen Felder", () => {
  const now = new KLDate("2026-12-21T08:00:00Z");
  assert.ok(HOEREN2, "Paket „Hören 2“ in PACKS");
  const K = HOEREN2, ids = K.levels.map((l) => l.id);
  // keine neuen Felder: dieselben Listen und dasselbe Format wie seit Welle 15 E
  // geändert (Welle Liedanfänge, AP 2): Format 4 (neues Feld lieder; vorher 3) – „Hören 2“ selbst bringt weiter kein Feld
  assert.equal(SICHERUNG_FORMAT, 4);
  // geändert (Welle Liedanfänge, AP 2): "lieder" am Ende (neues Feld; vorher ohne)
  assert.deepEqual(STAND_FELDER, [...Object.keys(fresh()), "stoff", "geuebt", "lieder"]);
  assert.deepEqual(Object.keys(FELD_OK).sort(), [...STAND_FELDER].sort());
  // die Schreibwege legen für „Hören 2“ kein Feld an, das ein Stand ohne „Hören 2“ nicht auch hat
  assert.deepEqual(Object.keys(gespieltHoeren2()).sort(), Object.keys(gespielt()).sort());
  const s = gespieltHoeren2();
  // der Probe-Stand trägt Einträge von „Hören 2“ in jedem genannten Feld
  for (const no of [1, 2, 5, 8]) assert.ok(s.levels[ids[no - 1]], ids[no - 1]);
  // die statKeys der Antworten (Stufen 1–4 teilen sich den ersten Eintrag des Vorrats, 5/6 und 7/8 ebenso: drei Schlüssel)
  const klangNotes = [...new Set([1, 2, 3, 4, 5, 6, 7, 8].map((no) => klangStatZ8(no, klangVorratZ8(no)[0])))];
  assert.equal(klangNotes.length, 3, klangNotes.join(" | "));
  for (const k of klangNotes) assert.ok(s.notes[k] && s.notes[k].ok + s.notes[k].bad > 0, k);
  assert.ok(s.rep[ids[1]] && s.rep[ids[5]] && s.geuebt[ids[5]], "Kasten und geübt");
  assert.deepEqual(s.stoff, [ids[1], ids[5], ids[7]]);
  assert.equal(s.klasse.dran[K.id], 6);
  assert.equal(s.klasse.vz, 7);
  assert.deepEqual(s.klasse.stoff, [ids[1], ids[3]]);
  assert.equal(standOk(s), true);
  const datei = JSON.parse(backupText(s, now));
  // geändert (Welle Liedanfänge, AP 2): datei.format = SICHERUNG_FORMAT (vorher 3; Format 4 seit dem Feld lieder)
  assert.equal(datei.format, SICHERUNG_FORMAT);
  assert.deepEqual(Object.keys(datei.stand).filter((k) => !STAND_FELDER.includes(k)), []);
  const r = readBackup(JSON.stringify(datei), BOX, now);
  assert.equal(r.ok, true);
  assert.deepEqual(r.stand, snap(s));
  assert.equal(r.stand.klasse.dran[K.id], 6);
  assert.deepEqual(r.stand.klasse.stoff, [ids[1], ids[3]]);
  assert.deepEqual(r.stand.rep[ids[1]], snap(s.rep[ids[1]]));
  for (const k of klangNotes) assert.deepEqual(r.stand.notes[k], snap(s.notes[k]), k);
  // Dateien Format 1 und 2 (ältere Apps) laden in dieser App denselben Stand
  for (const format of [1, 2]) assert.deepEqual(readBackup(JSON.stringify({ ...datei, format }), BOX, now).stand, snap(s), `Format ${format}`);
  // eine neuere Datei: neuer (unverändert)
  assert.deepEqual(readBackup(JSON.stringify({ ...datei, format: SICHERUNG_FORMAT + 1 }), BOX, now), { ok: false, grund: "neuer" });
  // im Kasten: genau die Stufen ohne Hilfen (2, 4, 6, 8)
  assert.deepEqual(ids.filter((id) => BOX.includes(id)), [2, 4, 6, 8].map((no) => ids[no - 1]));
  // ein Gegenstück: ein Stand ohne „Hören 2“ mit denselben übrigen Einträgen lädt ebenso (die Fälle treffen nur das Paket)
  assert.equal(readBackup(backupText(gespielt(), now), BOX, now).ok, true);
});

/* ---------- Welle Liedanfänge, AP 2: Feld lieder (Z8, Z12; PLAN Welle Liedanfänge, Abschnitte 6 und 8) ---------- */
import { liederLauf } from "./sicherung-faelle.js";
import { fuegeHinzu as liedDazu, entferne as liedWeg, PLAETZE as LIED_PLAETZE, LIED_MAX as LIED_MAX_Z8, LIED_JE_PLATZ as LIED_JE_Z8 } from "../src/lieder.js";

// Stand mit eigenen Beispielen nur über die Schreibwege (fuegeHinzu)
const mitLiedern = (basis = gespielt()) => {
  for (const [p, t] of [["1-auf", "Alle meine Entchen"], ["1-auf", "Kumbaya ♪"], ["12-ab", '<b>"&</b>'], ["7-ab", "😀 Lied"]]) {
    assert.equal(liedDazu(basis, p, t).ok, true, `${p} ${t}`);
  }
  return basis;
};

test("Welle Liedanfänge, Z8: STAND_FELDER mit lieder, FELD_OK.lieder die Form, Format 4; die Fälle GENAU.lieder laufen (über STAND_FELDER)", () => {
  assert.equal(SICHERUNG_FORMAT, 4);
  assert.ok(STAND_FELDER.includes("lieder"));
  assert.equal(STAND_FELDER.at(-1), "lieder");
  assert.equal(typeof FELD_OK.lieder, "function");
  assert.equal("lieder" in fresh(), false, "lieder fehlt bei der Voreinstellung");
  // die bösen Fälle für lieder sind da (sonst liefe GENAU.lieder ins Leere) und werden alle abgelehnt
  const faelle = boeseStaende(fresh()).filter(([was]) => was.startsWith("lieder = "));
  assert.ok(faelle.length >= 45, String(faelle.length));
  for (const [was, stand] of faelle) assert.equal(standOk(stand), false, was);
  // je ein Fall aus der Liste des Plans: leeres Array, 4 Texte, 61 Zeichen, leerer Text, Zahl, U+0007, U+0085, U+202E,
  // einzelnes Surrogat, Leerraum am Rand, nicht NFC, doppelt, 13-auf, 0-ab, 4-hoch, __proto__, HTML als Schlüssel
  const boese = [{ "4-auf": [] }, { "4-auf": ["a", "b", "c", "d"] }, { "4-auf": ["x".repeat(61)] }, { "4-auf": [""] }, { "4-auf": [5] },
    { "4-auf": ["a\u0007"] }, { "4-auf": ["a\u0085"] }, { "4-auf": ["a\u202E"] }, { "4-auf": ["a\uD800"] }, { "4-auf": [" a"] },
    { "4-auf": ["a "] }, { "4-auf": ["Cafe\u0301"] }, { "4-auf": ["Ab", "aB"] }, { "13-auf": ["a"] }, { "0-ab": ["a"] }, { "4-hoch": ["a"] },
    JSON.parse('{"__proto__": ["a"]}'), { [HTML_Z8]: ["a"] }];
  for (const l of boese) {
    assert.equal(FELD_OK.lieder(l), false, JSON.stringify(l));
    assert.equal(standOk({ levels: {}, lieder: l }), false, JSON.stringify(l));
    assert.deepEqual(readBackup(als(rahmen({ format: 4, stand: { ...fresh(), lieder: l } })), BOX, new KLDate("2026-12-26T08:00:00Z")), { ok: false, grund: "keine" }, JSON.stringify(l));
  }
  // gültig: {} (die App schreibt es nicht, lehnt es aber nicht ab), 24 volle Plätze, 60 Zeichen, Emoji, HTML als Text
  assert.equal(FELD_OK.lieder({}), true);
  assert.equal(FELD_OK.lieder({ "4-auf": ["x".repeat(LIED_MAX_Z8), "😀", "<b>"] }), true);
  assert.equal(FELD_OK.lieder(Object.fromEntries(LIED_PLAETZE.map((p) => [p.id, ["a", "b", "c"].slice(0, LIED_JE_Z8)]))), true);
});
const HTML_Z8 = '<img src=x onerror="globalThis.__sicherungXss = 1">';

test("Welle Liedanfänge, Z8: nach jedem von 2000 Schritten Hinzufügen/Entfernen ist der Stand standOk und liest sich über die Datei gleich zurück", () => {
  const now = new KLDate("2026-12-26T08:00:00Z");
  let schritte = 0, ohneFeld = 0, mitFeld = 0;
  const s = gespielt();
  liederLauf(s, () => {
    schritte++;
    assert.equal(standOk(s), true, `Schritt ${schritte}`);
    const r = readBackup(backupText(s, now), BOX, now);
    assert.equal(r.ok, true, `Schritt ${schritte}`);
    assert.deepEqual(r.stand, snap(s), `Schritt ${schritte}`);
    if ("lieder" in s) mitFeld++; else { ohneFeld++; assert.equal("lieder" in r.stand, false, `Schritt ${schritte}: Feld fehlt auch nach dem Laden`); }
  });
  assert.equal(schritte, 2000);
  // beide Lagen kommen vor (auch: das Feld fehlt wieder)
  assert.ok(ohneFeld >= 20 && mitFeld >= 1000, `${ohneFeld} / ${mitFeld}`);
});

test("Welle Liedanfänge, Z8: Stand mit lieder – eigenes Format 4, Format 1 bis 3 laden gleich, Format 5 → neuer; alleSchreibwege kennt den Schreibweg", () => {
  const now = new KLDate("2026-12-26T08:00:00Z");
  const s = mitLiedern();
  const datei = JSON.parse(backupText(s, now));
  assert.equal(datei.format, 4);
  assert.deepEqual(datei.stand.lieder, s.lieder);
  for (const format of [1, 2, 3, 4]) assert.deepEqual(readBackup(JSON.stringify({ ...datei, format }), BOX, now).stand, snap(s), `Format ${format}`);
  assert.deepEqual(readBackup(JSON.stringify({ ...datei, format: 5 }), BOX, now), { ok: false, grund: "neuer" });
  // Dateien ohne das Feld (Format 1 bis 3, wie ältere Apps sie schreiben) laden weiter, ohne Feld
  const ohne = JSON.parse(backupText(gespielt(), now));
  delete ohne.stand.lieder;
  for (const format of [1, 2, 3]) {
    const r = readBackup(JSON.stringify({ ...ohne, format }), BOX, now);
    assert.equal(r.ok, true, `Format ${format}`);
    assert.equal("lieder" in r.stand, false, `Format ${format}`);
  }
  // der neue Schreibweg steht in alleSchreibwege() (lieder steht am Ende da) und im gespielten Stand
  assert.ok(alleSchreibwege().lieder && Object.keys(alleSchreibwege().lieder).length > 0);
  assert.ok(gespielt().lieder["4-auf"].length === 1);
});

test("Welle Liedanfänge, Z12: Laden – load lässt lieder unverändert und schreibt nichts; ohne Feld bleibt ohne Feld; „Sicherung laden“ nimmt lieder aus der Datei", () => {
  const now = new KLDate("2026-12-26T08:00:00Z");
  const s = mitLiedern();
  for (const stand of [s, gespielt(), (() => { const t = gespielt(); delete t.lieder; return t; })()]) {
    const roh = als(stand);
    const mem = memStorage({ [KEY_V2]: roh });
    const geladen = load(mem, now, BOX);
    assert.deepEqual(geladen.lieder, stand.lieder);
    assert.equal("lieder" in geladen, "lieder" in stand);
    assert.equal(mem.data[KEY_V2], roh, "load schreibt nichts");
  }
  // mergeImport: die Beispiele der Datei ersetzen die des Geräts (wie der ganze Fortschritt, F13)
  const geraet = mitLiedern(fresh());
  const datei = gespielt();
  assert.deepEqual(mergeImport(geraet, datei).lieder, datei.lieder);
  const ohne = gespielt(); delete ohne.lieder;
  assert.equal("lieder" in mergeImport(geraet, ohne), false);
  assert.deepEqual(mergeImport(fresh(), s).lieder, s.lieder);
  // über den Weg der Ansicht: readBackup → mergeImport
  const r = readBackup(backupText(s, now), BOX, now);
  assert.deepEqual(mergeImport(geraet, r.stand).lieder, s.lieder);
  // die Gegenstücke über entferne: ohne Beispiel verschwindet das Feld, die Datei trägt es nicht
  const t = fresh(); liedDazu(t, "2-auf", "x"); liedWeg(t, "2-auf", 0);
  assert.equal("lieder" in JSON.parse(backupText(t, now)).stand, false);
});
