// Fälle für die strenge Prüfung des Stands einer Sicherung (Welle 15 D, Korrektur nach der Prüfung A1/B1/C1). Keine
// Testdatei (npm test liest nur *.test.js); benutzt von test/sicherung.test.js und test/views/stats.test.js.
// - gespielt(): ein Stand, der nur über die echten Schreibwege der App entsteht (store, repeat, sprueche) – muss laden.
// - boeseStaende(): je Feld des Stands (Object.keys(fresh()) plus stoff und geuebt) HTML, falsche Typen und Werte
//   außerhalb der Grenzen, dazu verbotene und fremde Schlüssel – jeder Fall muss als „keine Sicherung“ abgelehnt werden.
//   Seit Welle 15 E auch böse Werte für klasse.stoff (Vorschlag der Lehrkraft).
//   Seit der Folgekorrektur C-N1 auch Werte über ZAEHLER_MAX, SEK_MAX und ZEIT_DECKEL, correct > answered, timed > ok.
// - alleSchreibwege() (Folgekorrektur C-N2): gespielt() und dazu jeder weitere Schreibweg aus store, repeat, sprueche und
//   engine.countAnswer – Grundlage für den Test, der STAND_FELDER aus den Schreibwegen ableitet.
import {
  fresh, recordRound, recordAnswer, recordBlitz, recordMixedRound, setKlasse, touchStreak, clearKlasse, zaehleAntwort,
  ZAEHLER_MAX, SEK_MAX,
} from "../src/store.js";
import {
  enter, applyReview, afterBasics, afterBasicsLevels, setStoff, markPracticed, afterRound, enterAfterMistake,
  afterMixedAnswer, afterStoffLevels,
} from "../src/repeat.js";
import { waehle, setzeEigen } from "../src/sprueche.js";
import { countAnswer } from "../src/engine.js";
import { ZEIT_DECKEL } from "../src/adapt.js";
import { PACKS } from "../src/packs/index.js";

export const HTML = '<img src=x onerror="globalThis.__sicherungXss = (globalThis.__sicherungXss || 0) + 1">';

// Ein gespielter Stand aus den echten Schreibwegen (feste Uhr)
export function gespielt() {
  const s = fresh();
  const t = (d) => new Date(`2026-12-${String(d).padStart(2, "0")}T10:00:00Z`);
  recordRound(s, "noten-1", 9, t(1));
  recordRound(s, "noten-1", 10, t(2));
  recordRound(s, "noten-2", 4, t(2));
  recordRound(s, "intervall-1", 0, t(3));
  for (let i = 0; i < 14; i++) recordAnswer(s, "G (g', Violin)", i % 3 !== 0, i * 0.9, t(3));
  recordAnswer(s, "Dur-Dreiklang (Violin)", false, null, t(3));
  recordAnswer(s, "G7", true, 25, t(4));
  recordBlitz(s, 17, 9, t(4));
  recordMixedRound(s, "wiederholen", 8, 10, t(5));
  recordMixedRound(s, "stoff", 3, 10, t(5));
  touchStreak(s, t(6));
  setKlasse(s, { jahrgang: 7, zweig: "mug", dran: { noten: 8, intervalle: 3, dreiklang: 16, hoeren: 2 }, vz: 6 });
  setKlasse(s, { jahrgang: 6, zweig: null, dran: { noten: 5 } });
  waehle(s, "kreuze", 2);
  setzeEigen(s, "violin-linien", "Eine Gute Hilfe Dem Fleißigen");
  enter(s, "noten-5", "2026-12-02");
  applyReview(s, [{ id: "noten-5", n: 10, ok: 9 }], "2026-12-03");
  afterBasics(s, "noten-5", 9, 10, "2026-12-04");
  afterBasicsLevels(s, PACKS, [{ id: "noten-3", n: 4, ok: 4 }, { id: "noten-4", n: 3, ok: 1 }], "2026-12-04");
  setStoff(s, PACKS, ["noten-5", "intervall-2", "gibt-es-nicht"]);
  markPracticed(s, [{ id: "noten-4", n: 2, ok: 1 }], "2026-12-05");
  s.unlockAll = true; s.muted = true; s.input = "keys"; s.current = "noten-2";
  return s;
}

// Alle Schreibwege (C-N2): gespielt() und dazu die übrigen Funktionen, die den Stand schreiben (Jahrgang entfernen, Antwort
// ohne statKey, Kasten nach Runde/Fehler/gemischter Antwort/Stoff-Runde). Kommt ein Schreibweg mit einem neuen Feld dazu,
// gehört er hierher.
export function alleSchreibwege() {
  const s = gespielt();
  const lv = (id) => PACKS.flatMap((p) => p.levels).find((l) => l.id === id);
  countAnswer(s, { display: "x" }, true);
  zaehleAntwort(s, false);
  afterRound(s, lv("noten-10"), 9, "2026-12-06");
  enterAfterMistake(s, PACKS, "noten-12", "2026-12-06");
  afterMixedAnswer(s, PACKS, "grundlagen", { id: "noten-7", ok: true }, "2026-12-06");
  afterStoffLevels(s, PACKS, [{ id: "noten-5", n: 3, ok: 3 }], "2026-12-07");
  clearKlasse(s);
  return s;
}

// Eigener Schlüssel "__proto__" (wie JSON.parse ihn anlegt; ein Objekt-Literal setzte den Prototyp)
const mitProto = (obj, wert) => Object.assign(JSON.parse(`{"__proto__": ${JSON.stringify(wert)}}`), obj);

// Allgemeine Werte, die in jedes Feld gesetzt werden; GUELTIG nennt je Feld die, die dort erlaubt sind
const ALLE = [HTML, "3", "", -1, 1.5, 4, 11, 1e300, true, false, null, [], [HTML], {}, { x: HTML }];
const GUELTIG = {
  xp: [4, 11], dayStreak: [4, 11], answered: [4, 11], correct: [4, 11], bestCombo: [4, 11], blitzRecord: [4, 11],
  lastDay: [null], levels: [{}], notes: [{}], unlockAll: [true, false], muted: [true, false], input: [], current: [],
  migrated: [[]], sprueche: [{}], rep: [{}], klasse: [null], klasseOffen: [{}], basics: [{}], basicsOk: [{}],
  stoff: [[]], geuebt: [{}],
};

// Feldgenaue Fälle (Einträge in Listen und Objekten)
const stufe = (x) => ({ "noten-1": { stars: 1, best: 6, played: 1, ...x } });
const note = (x) => ({ "G (g', Violin)": { ok: 1, bad: 0, ...x } });
const karte = (x) => ({ "noten-1": { fach: 1, faellig: "2026-12-10", zuletzt: null, ...x } });
const GENAU = {
  levels: [
    ...[4, -1, 1.5, "3", null, 1e9, HTML].map((v) => stufe({ stars: v })),
    ...[11, -1, 2.5, "8", null, HTML].map((v) => stufe({ best: v })),
    ...[-1, 0.5, "1", null, HTML].map((v) => stufe({ played: v })),
    // C-N1: über ZAEHLER_MAX (2^53 − 1 war vorher erlaubt)
    ...[ZAEHLER_MAX + 1, 2 ** 53 - 1].map((v) => stufe({ played: v })),
    ...[11, -1, "8", HTML].map((v) => stufe({ last: v })),
    ...["9.12.2026", 20261209, HTML].map((v) => stufe({ day: v })),
    ...[false, "true", 1, HTML].map((v) => stufe({ offen: v })),
    stufe({ fremd: 1 }), { "noten-1": { best: 6, played: 1 } }, { "noten-1": { stars: 1, played: 1 } }, { "noten-1": { stars: 1, best: 6 } },
    { "noten-1": null }, { "noten-1": HTML }, { "noten-1": [1, 6, 1] }, { [HTML]: { stars: 1, best: 6, played: 1 } },
    { "Noten-1": { stars: 0, best: 0, played: 0 } }, { constructor: { stars: 0, best: 0, played: 0 } },
    mitProto({}, { stars: 3, best: 10, played: 1 }), stufe(mitProto({}, 1)),
  ],
  notes: [
    ...["ok", "bad", "timed"].flatMap((k) => [-1, 1.5, "1", null, HTML].map((v) => note({ [k]: v }))),
    ...[-1, "2", null, HTML].map((v) => note({ sec: v })),
    // C-N1: Zähler über ZAEHLER_MAX, sec über SEK_MAX (1e308 wurde nach einer Antwort Infinity), Zeit in hsec über
    // ZEIT_DECKEL, timed > ok
    ...["ok", "bad", "timed"].flatMap((k) => [ZAEHLER_MAX + 1, 2 ** 53 - 1].map((v) => note({ ok: ZAEHLER_MAX, [k]: v }))),
    ...[SEK_MAX + 0.01, 1e308].map((v) => note({ timed: 1, sec: v })),
    ...[[ZEIT_DECKEL + 0.01], [1, 2, 1e308]].map((v) => note({ hsec: v })),
    note({ ok: 1, timed: 2 }), { x: { timed: 1 } }, { x: { ok: 0, bad: 3, timed: 1, sec: 2 } },
    ...["2", "1102", "1".repeat(13), 1, HTML].map((v) => note({ hist: v })),
    ...[[-1], ["1"], [null], Array(13).fill(1), "1", HTML, [HTML]].map((v) => note({ hsec: v })),
    ...["gestern", HTML].map((v) => note({ last: v })),
    note({ fremd: 0 }), { x: null }, { x: HTML }, { x: [] }, { constructor: { ok: 1 } }, { prototype: { ok: 1 } },
    mitProto({}, { ok: 1, bad: 0 }), note(mitProto({}, 1)),
  ],
  rep: [
    ...[0, 6, 1.5, "1", null, HTML].map((v) => karte({ fach: v })),
    ...[null, "morgen", 5, HTML].map((v) => karte({ faellig: v })),
    ...["gestern", 5, HTML].map((v) => karte({ zuletzt: v })),
    { "noten-1": { fach: 1, faellig: "2026-12-10" } }, karte({ fremd: 1 }), { "noten-1": null }, { [HTML]: karte({})["noten-1"] },
  ],
  sprueche: [
    { kreuze: { wahl: -1 } }, { kreuze: { wahl: 1.5 } }, { kreuze: { wahl: "1" } }, { kreuze: { wahl: HTML } },
    { kreuze: { eigen: 5 } }, { kreuze: { eigen: "x".repeat(81) } }, { kreuze: { wahl: 1, eigen: "Fritz" } }, { kreuze: {} },
    { kreuze: { anders: 1 } }, { kreuze: null }, { kreuze: HTML }, { [HTML]: { wahl: 0 } }, mitProto({}, { wahl: 0 }),
  ],
  klasse: [
    ...[4, 14, 6.5, "6", null, HTML].map((v) => ({ jahrgang: v, zweig: null, dran: { noten: 3 } })),
    ...["musisch", "allgemein", 1, HTML].map((v) => ({ jahrgang: 6, zweig: v, dran: { noten: 3 } })),
    ...[{ noten: -1 }, { noten: 1.5 }, { noten: "3" }, { noten: HTML }, { [HTML]: 1 }, { Noten: 1 }, [], null, HTML, mitProto({}, 1)]
      .map((v) => ({ jahrgang: 6, zweig: null, dran: v })),
    ...[1, 8, 4.5, "4", HTML].map((v) => ({ jahrgang: 6, zweig: null, dran: { noten: 3 }, vz: v })),
    { jahrgang: 6, zweig: null }, { zweig: null, dran: {} }, { jahrgang: 6, zweig: null, dran: {}, fremd: 1 }, mitProto({ jahrgang: 6, dran: {} }, {}),
    // Welle 15 E: Vorschlag klasse.stoff – nur eine nicht leere Liste von Stufen-IDs (wie store.setKlasse schreibt)
    ...[[], null, "noten-3", 3, true, {}, { 0: "noten-3" }, [HTML], ["noten-3", HTML], ["noten-3", 5], [null], [["noten-3"]],
      ["Noten-3"], ["noten"], ["noten-3 "], [`noten-3${HTML}`], ["__proto__"], [{}], HTML]
      .map((v) => ({ jahrgang: 6, zweig: null, dran: { noten: 3 }, stoff: v })),
  ],
  klasseOffen: [{ noten: -1 }, { noten: 1.5 }, { noten: "3" }, { noten: HTML }, { [HTML]: 1 }, { "noten-1": 1 }, mitProto({}, 1)],
  basics: [{ "noten-1": HTML }, { "noten-1": null }, { "noten-1": "9.12.2026" }, { [HTML]: "2026-12-01" }, mitProto({}, "2026-12-01")],
  basicsOk: [{ "noten-1": HTML }, { "noten-1": 1 }, { [HTML]: "2026-12-01" }],
  geuebt: [{ "noten-1": HTML }, { "noten-1": true }, { [HTML]: "2026-12-01" }, mitProto({}, "2026-12-01")],
  stoff: [[HTML], ["noten-1", 5], ["noten-1", null], [["noten-1"]], "noten-1"],
  // Welle 16: ein bekannter Marker zusammen mit einem fremden macht den Stand ebenso ungültig
  migrated: [["fremd"], [HTML], [1], "wiederholen", ["schritte-neu", "fremd"]],
  current: [HTML, "Noten-1", "noten", 1, "noten-1 "],
  input: [HTML, "piano", "Keys"],
  lastDay: [HTML, "9.12.2026", 20261209],
};

// Alle Fälle: [Beschreibung, stand (Objekt, zum Einsetzen in den Rahmen; levels ist immer da)]
export function boeseStaende(basis = fresh()) {
  const out = [];
  const mit = (k, v) => ({ ...JSON.parse(JSON.stringify(basis)), [k]: v });
  for (const k of [...Object.keys(fresh()), "stoff", "geuebt"]) {
    for (const v of ALLE) {
      if ((GUELTIG[k] || []).some((g) => JSON.stringify(g) === JSON.stringify(v))) continue;
      out.push([`${k} = ${JSON.stringify(v).slice(0, 40)}`, mit(k, v)]);
    }
    for (const v of GENAU[k] || []) out.push([`${k} = ${JSON.stringify(v).slice(0, 60)}`, mit(k, v)]);
  }
  // C-N1: Zähler oben über ZAEHLER_MAX (2^53 − 1 war vorher erlaubt), correct > answered (auch ohne answered)
  for (const k of ["xp", "dayStreak", "answered", "correct", "bestCombo", "blitzRecord"]) {
    for (const v of [ZAEHLER_MAX + 1, 2 ** 53 - 1]) out.push([`${k} = ${v}`, { ...mit(k, v), ...(k === "correct" ? { answered: ZAEHLER_MAX } : {}) }]);
  }
  out.push(["correct > answered", mit("correct", (basis.answered || 0) + 1)]);
  out.push(["correct ohne answered", (({ answered, ...rest }) => ({ ...rest, correct: 1 }))(JSON.parse(JSON.stringify(basis)))]);
  // fremde und verbotene Schlüssel oben im Stand
  out.push(["fremdes Feld", { ...basis, fremd: 1 }]);
  out.push(["fremdes Feld mit HTML", { ...basis, name: HTML }]);
  out.push(["__proto__ oben", mitProto(JSON.parse(JSON.stringify(basis)), { answered: HTML })]);
  out.push(["constructor oben", { ...basis, constructor: { answered: 1 } }]);
  out.push(["prototype oben", { ...basis, prototype: {} }]);
  return out;
}

// Welle Hören 2, AP 5b (Z8): gespielt() und dazu gespielte Stufen von „Hören 2“ – nur über die echten Schreibwege
// (Sterne, Antworten mit den statKeys des Pakets, Karteikasten, Auswahl „Wiederholen nach Stoff“, geübt, Jahrgang mit
// dran für das Paket und Vorschlag der Lehrkraft aus einem Link). Paket und Stufen-IDs kommen aus PACKS (Titel
// „Hören 2“), nicht als hingeschriebene ID: eine andere Paket-ID muss dann an der Form der Sicherung scheitern.
import { statOf as klangStat, vorrat as klangVorrat } from "../src/packs/klang.js";
import { parseLink } from "../src/klasse.js";
import { uebernimmKlasse } from "../src/repeat.js";

export const HOEREN2 = PACKS.find((p) => p.title === "Hören 2");
export function gespieltHoeren2() {
  const s = gespielt();
  const K = HOEREN2, id = (no) => K.levels.find((l) => l.no === no).id;
  const t = (d) => new Date(`2026-12-${String(d).padStart(2, "0")}T10:00:00Z`);
  recordRound(s, id(1), 9, t(14));
  recordRound(s, id(2), 10, t(14));
  recordRound(s, id(5), 6, t(15));
  recordRound(s, id(8), 3, t(16));
  for (const no of [1, 2, 3, 4, 5, 6, 7, 8]) recordAnswer(s, klangStat(no, klangVorrat(no)[0]), no % 3 !== 0, 2.5, t(16));
  enter(s, id(2), "2026-12-14");
  applyReview(s, [{ id: id(2), n: 10, ok: 10 }], "2026-12-15");
  enter(s, id(6), "2026-12-16");
  // Jahrgang 7 mit eigener Auswahl für „Hören 2“ und Vorschlag (Stufen 2 und 4 ohne Hilfen: Maske a); vor
  // der eigenen Auswahl, weil die Übernahme des Vorschlags die Auswahl „Wiederholen nach Stoff“ setzt
  uebernimmKlasse(s, PACKS, parseLink(`#klasse=7&dran=${K.id}:6&vz=7&stoff=${K.id}:a`, PACKS));
  setStoff(s, PACKS, [id(2), id(6), id(8)]);
  markPracticed(s, [{ id: id(6), n: 4, ok: 3 }], "2026-12-17");
  return s;
}
