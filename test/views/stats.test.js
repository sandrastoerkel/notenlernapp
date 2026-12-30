import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { init, render, weakList, levelRow, levelGroups, levelRowText, starsTotal, klasseNote, heatRows, heatCell, heatAccList, heatAccGroups, CLEF_NAME, heatX, HEAT_CLS, HEAT_LEGEND, boxHtml, lastText, BOX_NOTE, NOT_PLAYED, NO_OWN_ROUND } from "../../src/views/stats.js";
import { HEAT_NOTES, statKey } from "../../src/packs/noten.js";
import { fresh, migrateNoten, RENAMED_NOTEN, PAARE_NOTEN, MIGRATION_NOTEN } from "../../src/store.js";
import { inBox } from "../../src/repeat.js";
import { N } from "../../src/music.js";
import { PACKS } from "../../src/packs/index.js";
import { fresh as freshState, migrateAll, MIGRATION_DREIKLANG, RENAMED_AKKORDE, ENTFALLEN_AKKORDE, recordRound } from "../../src/store.js";
import { makeRound, countAnswer } from "../../src/engine.js";
import { boxIds } from "../../src/repeat.js";
import { statOf, vorrat } from "../../src/packs/dreiklang-kern.js";
import { klasseText, dranFor, VZ_WERTE, VZ_STANDARD } from "../../src/klasse.js";

test("weakList: nur Einträge mit bad > 0, absteigend, begrenzt, Balken relativ", () => {
  const notes = {
    "G (g', Violin)": { ok: 3, bad: 2 },
    "große Terz": { ok: 1, bad: 4 },
    "A (a', Violin)": { ok: 5, bad: 0 },
    "C (c', Violin)": { ok: 0, bad: 2 },
    "D-Dur": { ok: 2, bad: 1 },
  };
  assert.deepEqual(weakList(notes), [
    { key: "große Terz", bad: 4, ok: 1, pct: 100 },
    { key: "C (c', Violin)", bad: 2, ok: 0, pct: 50 },
    { key: "G (g', Violin)", bad: 2, ok: 3, pct: 50 },
    { key: "D-Dur", bad: 1, ok: 2, pct: 25 },
  ]);
  assert.equal(weakList(notes, 2).length, 2);
  assert.deepEqual(weakList({}), []);
  assert.deepEqual(weakList(undefined), []);
});

test("levelRow: Werte aus dem Zustand, fehlender Eintrag gilt als nicht gespielt", () => {
  const l = { id: "noten-3", no: 3, title: "Violinschlüssel mit Hilfslinien" };
  assert.deepEqual(levelRow(l, { stars: 2, best: 8, played: 5 }),
    { id: "noten-3", no: 3, title: "Violinschlüssel mit Hilfslinien", played: 5, best: 8, stars: 2, pct: 80, fach: null, zuletzt: null });
  assert.deepEqual(levelRow(l, undefined),
    { id: "noten-3", no: 3, title: "Violinschlüssel mit Hilfslinien", played: 0, best: 0, stars: 0, pct: 0, fach: null, zuletzt: null });
  assert.equal(levelRow(l, { best: 10, played: 1 }).pct, 100);
});

test("levelGroups: je Paket in Registry-Reihenfolge, unbekannte IDs übergangen", () => {
  const levels = {
    "noten-1": { stars: 3, best: 10, played: 2 },
    "noten-2": { stars: 1, best: 6, played: 1 },
    "notenwerte-2": { stars: 2, best: 8, played: 4 },
    "gibtsnicht-9": { stars: 3, best: 10, played: 1 },
  };
  const g = levelGroups(PACKS, levels);
  assert.deepEqual(g.map((x) => x.id), PACKS.map((p) => p.id));
  for (const [i, p] of PACKS.entries()) {
    assert.equal(g[i].title, p.title);
    assert.deepEqual(g[i].rows.map((r) => r.id), p.levels.map((l) => l.id));
    assert.deepEqual(g[i].rows.map((r) => r.title), p.levels.map((l) => l.title));
    assert.equal(g[i].maxStars, p.levels.length * 3);
  }
  const noten = g.find((x) => x.id === "noten");
  assert.equal(noten.played, 2);
  assert.equal(noten.stars, 4);
  const nw = g.find((x) => x.id === "notenwerte");
  assert.equal(nw.played, 1);
  assert.equal(nw.rows[1].best, 8);
  assert.equal(nw.rows[1].played, 4);
  assert.equal(nw.rows[0].played, 0);
  // Gesamtzahl Sterne ohne die unbekannte Stufe
  assert.equal(g.reduce((a, x) => a + x.stars, 0), 6);
  // Leerer Zustand
  assert.ok(levelGroups(PACKS, {}).every((x) => x.played === 0 && x.stars === 0));
});

test("levelRowText: Ergebnis und Anzahl oder Hinweis", () => {
  assert.equal(levelRowText({ played: 3, best: 8 }), "8/10 · 3× gespielt");
  assert.equal(levelRowText({ played: 0, best: 0 }), "noch nicht gespielt");
  assert.equal(levelRowText({ played: 0, best: 0, fach: 2 }), "noch keine eigene Runde");
});

test("heatRows: alle Stammtöne je Schlüssel in Zeilen zu höchstens 7", () => {
  const t = heatRows({}, "treble");
  assert.deepEqual(t.map((r) => r.length), [7, 6]);
  assert.deepEqual(t.flat().map((c) => c.helm), ["c'", "d'", "e'", "f'", "g'", "a'", "h'", "c''", "d''", "e''", "f''", "g''", "a''"]);
  const b = heatRows({}, "bass");
  assert.deepEqual(b.flat().map((c) => c.helm), ["E", "F", "G", "A", "H", "c", "d", "e", "f", "g", "a", "h", "c'"]);
  assert.ok(t.flat().every((c) => c.status === "neu" && c.cls === "new" && c.pct === null));
});

test("heatRows: Zustand, Klasse, Trefferquote und Detailtext", () => {
  const notes = {
    "G (g', Violin)": { ok: 12, bad: 3, sec: 25.2, timed: 12 },
    "A (a', Violin)": { ok: 2, bad: 6 },
    "H (h', Violin)": { ok: 8, bad: 0, sec: 48, timed: 8 },
    "F (f, Bass)": { ok: 1, bad: 0 },
  };
  const cells = heatRows(notes, "treble").flat();
  const g = cells.find((c) => c.helm === "g'");
  assert.equal(g.status, "sicher"); assert.equal(g.cls, "ok"); assert.equal(g.pct, 80);
  assert.equal(g.detail, "G (g', Violin): 12 von 15 richtig, im Schnitt 2,1 s");
  const a = cells.find((c) => c.helm === "a'");
  assert.equal(a.cls, "bad"); assert.equal(a.pct, 25);
  assert.equal(a.detail, "A (a', Violin): 2 von 8 richtig");
  assert.equal(cells.find((c) => c.helm === "h'").cls, "warn");
  assert.equal(cells.find((c) => c.helm === "c'").detail, "C (c', Violin): noch nicht geübt");
  const f = heatRows(notes, "bass").flat().find((c) => c.helm === "f");
  assert.equal(f.status, "neu"); assert.equal(f.pct, 100);
});

test("heatCell: Farbe, Quote und Zeit aus dem Fenster, Detail mit Gesamtzahl", () => {
  // 20 alte Fehler, dann 12 richtige à 2 s
  const e = { ok: 12, bad: 20, sec: 24, timed: 12, hist: "1".repeat(12), hsec: Array(12).fill(2) };
  const c = heatCell(N("G", 4), "treble", e);
  assert.equal(c.status, "sicher"); assert.equal(c.cls, "ok"); assert.equal(c.pct, 100);
  assert.equal(c.detail, "G (g', Violin): zuletzt 12 von 12 richtig (insgesamt 12 von 32), im Schnitt 2,0 s");
  // Fenster noch nicht voll und gleich der Gesamtzahl: kein „zuletzt“
  const d = heatCell(N("G", 4), "treble", { ok: 5, bad: 1, sec: 10, timed: 5, hist: "111110", hsec: [2, 2, 2, 2, 2] });
  assert.equal(d.detail, "G (g', Violin): 5 von 6 richtig, im Schnitt 2,0 s");
});

test("heatAccList, heatCell, heatX, Legende", () => {
  const list = heatAccList({ "Fis (fis', Violin)": { ok: 0, bad: 7 } });
  // seit Welle 12: Vorzeichen aus Stufe 12 (Violinschlüssel) und 14 (Bassschlüssel), dieselben Namen
  const VZ = ["Fis", "Cis", "Gis", "Dis", "B", "Es", "As", "Des"];
  assert.deepEqual(list.map((c) => c.name), [...VZ, ...VZ]);
  assert.equal(new Set(list.map((c) => c.key)).size, 16);
  assert.equal(list[0].status, "unsicher");
  assert.equal(heatCell(N("F", 4, 1), "treble").key, "Fis (fis', Violin)");
  assert.equal(heatX(0), 88); assert.equal(heatX(6), 288);
  assert.deepEqual(Object.keys(HEAT_CLS).sort(), HEAT_LEGEND.map(([s]) => s).sort());
  // „neu“ grau (eigene Klasse), nicht das Blau aus „Lernen“
  assert.equal(HEAT_CLS.neu, "new");
  assert.ok(Object.values(HEAT_CLS).every((c) => c !== "ghost"));
});

// Welle 11, Schritt 8: Karteikasten in der Statistik
test("boxHtml: fünf Kästchen, gefüllt bis zum Fach, mit Beschriftung für Bildschirmleser", () => {
  for (let f = 1; f <= 5; f++) {
    const h = boxHtml(f);
    assert.equal((h.match(/<i/g) || []).length, 5);
    assert.equal((h.match(/class="on"/g) || []).length, f);
    assert.ok(h.includes(`role="img" aria-label="Fach ${f} von 5"`), h);
  }
  assert.equal(BOX_NOTE, "Kästchen: Fach im Wiederholungskasten. Fach 1 kommt nach einem Tag wieder, Fach 5 nach 30 Tagen.");
});

test("levelRow mit Karteikasten: Fach nur ohne Hilfen, „zuletzt geübt am“ aus Wiederholung oder Runde, null aus der Umstellung", () => {
  const l = { id: "noten-3", no: 3, title: "T" }, h = { id: "intervall-3", no: 3, title: "H", helps: ["piano"] };
  // Eintrag aus der Umstellung: zuletzt null, keine normale Runde mit Tag → kein Datum
  let r = levelRow(l, { best: 9, played: 2 }, { fach: 1, faellig: "2026-11-26", zuletzt: null });
  assert.equal(r.fach, 1); assert.equal(r.zuletzt, null); assert.equal(lastText(r.zuletzt), "");
  // Umstellung, aber später eine normale Runde: deren Tag
  r = levelRow(l, { best: 9, played: 3, day: "2026-11-24" }, { fach: 1, faellig: "2026-11-26", zuletzt: null });
  assert.equal(r.zuletzt, "2026-11-24"); assert.equal(lastText(r.zuletzt), "zuletzt geübt am 24.11.");
  // der spätere von beiden
  r = levelRow(l, { best: 9, played: 3, day: "2026-11-20" }, { fach: 3, faellig: "2026-12-01", zuletzt: "2026-12-05" });
  assert.equal(r.fach, 3); assert.equal(lastText(r.zuletzt), "zuletzt geübt am 5.12.");
  // Uhr vorgestellt und wieder zurück (Nachprüfung Welle 11): Tage nach heute zählen nicht – der andere Tag oder keiner
  r = levelRow(l, { best: 9, played: 3, day: "2026-11-20" }, { fach: 3, faellig: "2030-01-02", zuletzt: "2029-12-30" }, "2026-11-26");
  assert.equal(lastText(r.zuletzt), "zuletzt geübt am 20.11.");
  r = levelRow(l, { best: 9, played: 3, day: "2029-12-30" }, { fach: 3, faellig: "2030-01-02", zuletzt: "2029-12-30" }, "2026-11-26");
  assert.equal(r.zuletzt, null); assert.equal(lastText(r.zuletzt), "");
  // heute selbst zählt
  assert.equal(levelRow(l, { played: 1, day: "2026-11-26" }, { fach: 1, faellig: "2026-11-27", zuletzt: "2026-11-26" }, "2026-11-26").zuletzt, "2026-11-26");
  // levelGroups reicht heute durch; die Statistik übergibt today()
  assert.equal(levelGroups(PACKS, { "noten-3": { played: 1, day: "2029-12-30" } }, { "noten-3": { fach: 2, faellig: "2030-01-02", zuletzt: "2029-12-30" } }, "2026-11-26")[0].rows[2].zuletzt, null);
  // geändert in der Nachprüfung Welle 15 C (C-N2): dazu der Spielstand für repeat.practiced
  assert.match(readFileSync(new URL("../../src/views/stats.js", import.meta.url), "utf8"), /levelGroups\(ctx\.packs, s\.levels, s\.rep, today\(\), s\)/);
  // Stufe mit Hilfen: nie im Kasten; ohne Eintrag kein Fach; ungültiges Fach gilt als 1 bzw. höchstens 5
  assert.equal(levelRow(h, { played: 1 }, { fach: 2, faellig: "2026-11-26", zuletzt: null }).fach, null);
  assert.equal(levelRow(l, { played: 1 }).fach, null);
  assert.equal(levelRow(l, {}, { fach: "x" }).fach, 1);
  assert.equal(levelRow(l, {}, { fach: 9 }).fach, 5);
  // levelGroups reicht state.rep durch
  const g = levelGroups(PACKS, { "noten-3": { best: 8, played: 1 } }, { "noten-3": { fach: 2, faellig: "2026-11-28", zuletzt: "2026-11-25" } });
  assert.equal(g[0].rows[2].fach, 2);
  assert.equal(g[0].rows[0].fach, null);
});

// Welle 12, Schritt 6 (PLAN Abschnitt 11): zwei Listen der Vorzeichen-Noten, ohne Stufennummer
test("heatAccGroups: je Schlüssel eine Liste mit allen Vorzeichen-Noten aus HEAT_NOTES.acc, Überschrift ohne Stufennummer", () => {
  const notes = { "Fis (fis', Violin)": { ok: 0, bad: 7 }, "Fis (fis, Bass)": { ok: 9, bad: 0, sec: 18, timed: 9 } };
  const g = heatAccGroups(notes);
  assert.deepEqual(g.map((x) => x.clef), ["treble", "bass"]);
  assert.deepEqual(g.map((x) => x.title), ["Vorzeichen im Violinschlüssel", "Vorzeichen im Bassschlüssel"]);
  assert.ok(g.every((x) => !/Stufe|\d/.test(x.title)), "keine Stufennummer");
  // zusammen genau HEAT_NOTES.acc in derselben Reihenfolge, jede Liste nur Noten ihres Schlüssels
  assert.deepEqual(g.flatMap((x) => x.cells.map((c) => c.key)), HEAT_NOTES.acc.map((it) => statKey(it.n, it.clef)));
  for (const x of g) assert.ok(x.cells.length > 0 && x.cells.every((c) => c.clef === x.clef && c.key.endsWith(x.clef === "treble" ? "Violin)" : "Bass)")));
  assert.equal(g[0].cells[0].status, "unsicher");
  assert.equal(g[1].cells[0].key, "Fis (fis, Bass)"); assert.equal(g[1].cells[0].pct, 100);
  // die Listen stammen aus den Stufen mit Vorzeichen ohne Hilfen (Inhalt wie im Paket)
  const vz = PACKS.find((p) => p.id === "noten").levels.filter((l) => l.acc && inBox(l) && l.clef !== "both");
  assert.deepEqual(vz.map((l) => l.clef), ["treble", "bass"]);
  assert.equal(CLEF_NAME.treble, "Violinschlüssel"); assert.equal(CLEF_NAME.bass, "Bassschlüssel");
});

test("Statistik-Quelltext: keine feste Überschrift „Vorzeichen (Stufe …)“ mehr", () => {
  const src = readFileSync(new URL("../../src/views/stats.js", import.meta.url), "utf8");
  assert.doesNotMatch(src, /Vorzeichen \(Stufe/);
  assert.match(src, /heatAccGroups\(notes\)/);
});

// Zusage „Wortlaut stimmt“ über alle Zustände einer Zeile (PLAN Welle 12, Schritt 2, Vorgabe für Schritt 6): nie
// „noch nicht gespielt“ neben Kästchen oder „zuletzt geübt am …“
test("levelRowText: „noch nicht gespielt“ nie zusammen mit Kästchen oder Datum (alle Zustände)", () => {
  const l = PACKS[0].levels.find((x) => inBox(x));
  const entries = [undefined, { stars: 0, best: 0, played: 0, offen: true }, { stars: 2, best: 7, played: 1, day: "2026-11-20" }, { played: 0, day: "2026-11-21" }];
  const reps = [undefined, { fach: 1, faellig: "2026-11-27", zuletzt: null }, { fach: 3, faellig: "2026-11-30", zuletzt: "2026-11-24" }];
  for (const e of entries) for (const rp of reps) for (const heute of [null, "2026-11-26", "2026-11-01"]) {
    const r = levelRow(l, e, rp, heute), t = levelRowText(r);
    if (t === NOT_PLAYED) { assert.equal(r.fach, null); assert.equal(r.zuletzt, null); }
    if (r.played > 0) assert.match(t, /× gespielt$/);
    else assert.equal(t, r.fach ? NO_OWN_ROUND : NOT_PLAYED);
  }
});

test("Umstellung: Stufe 3 bzw. 8 aus dem Paar zeigt Kästchen, Datum und „noch keine eigene Runde“", () => {
  const s = fresh();
  s.migrated = s.migrated.filter((m) => m !== MIGRATION_NOTEN);
  s.levels = { "noten-1": { stars: 3, best: 9, played: 2, day: "2026-11-20" }, "noten-2": { stars: 3, best: 9, played: 1, day: "2026-11-21" },
    "noten-4": { stars: 3, best: 9, played: 1, day: "2026-11-19" }, "noten-5": { stars: 3, best: 8, played: 1, day: "2026-11-19" } };
  s.rep = { "noten-1": { fach: 2, faellig: "2026-11-28", zuletzt: "2026-11-24" }, "noten-2": { fach: 3, faellig: "2026-11-29", zuletzt: "2026-11-25" },
    "noten-4": { fach: 1, faellig: "2026-11-27", zuletzt: null }, "noten-5": { fach: 1, faellig: "2026-11-27", zuletzt: null } };
  assert.ok(migrateNoten(s));
  const rows = levelGroups(PACKS, s.levels, s.rep, "2026-11-26").find((g) => g.id === "noten").rows;
  for (const [, , to] of PAARE_NOTEN) {
    const r = rows.find((x) => x.id === to);
    assert.equal(r.played, 0); assert.ok(r.fach);
    assert.equal(levelRowText(r), NO_OWN_ROUND);
  }
  assert.equal(lastText(rows.find((x) => x.id === "noten-3").zuletzt), "zuletzt geübt am 25.11.");
  assert.equal(rows.find((x) => x.id === "noten-8").zuletzt, null);
  // die alten Stufen wandern mit ihren Runden (1→1, 2→2, 4→6, 5→7), dort „× gespielt“
  for (const id of ["noten-1", "noten-2", "noten-4", "noten-5"]) assert.match(levelRowText(rows.find((x) => x.id === RENAMED_NOTEN[id])), /× gespielt$/);
});

/* ---------- Welle 13, Schritt 7: Statistik mit dem Paket „Dreiklänge“ (PLAN Abschnitt 11) ---------- */

const DK = PACKS.find((p) => p.id === "dreiklang");

// geändert (Welle Kadenz, AP 6): 82 Stufen, 246 Sterne (Paket „Kadenz“ + 8 bzw. + 24; aus dem Code nachgezählt); die
// Gruppe „Kadenz“ steht zwischen „Dreiklänge“ und „Hören“
// geändert (Welle Hören 2, AP 5a): 90 Stufen, 270 Sterne (Paket „Hören 2“ + 8 bzw. + 24; aus dem Code nachgezählt); die
// Gruppe „Hören 2“ steht zuletzt, nach „Hören“
test("Statistik je Stufe: Gruppe „Dreiklänge“ mit allen Stufen des Pakets, Sterne-Summe aus den Paketen (90 Stufen, 270 Sterne; Welle Kadenz: 82, 246; Welle 14: 74, 222; Welle 13: 64, 192)", () => {
  const g = levelGroups(PACKS, {});
  const dk = g.find((x) => x.id === "dreiklang");
  assert.equal(dk.title, "Dreiklänge");
  assert.deepEqual(dk.rows.map((r) => r.id), DK.levels.map((l) => l.id));
  assert.equal(dk.rows.length, 16);
  assert.equal(dk.maxStars, 48);
  // Reihenfolge der Gruppen = Reihenfolge der Pakete, „Dreiklänge“ vor „Kadenz“ und „Hören“ (seit Welle 14 zuletzt)
  // geändert (Welle Hören 2, AP 5a): die letzten drei Gruppen sind jetzt „Kadenz“, „Hören“, „Hören 2“; „Dreiklänge“
  // davor (viertletzte)
  assert.deepEqual(g.slice(-4).map((x) => x.id), ["dreiklang", "kadenz", "hoeren", "klang"]);
  const kd = g.find((x) => x.id === "kadenz");
  assert.equal(kd.title, "Kadenz und Akkordsymbole"); // Gruppen tragen den Titel des Pakets (p.title)
  assert.equal(kd.rows.length, 8);
  assert.equal(kd.maxStars, 24);
  // geändert (Welle Hören 2, AP 5a): „Hören“ ist die vorletzte Gruppe (bis AP 5a g.at(-1)), zuletzt „Hören 2“
  const hr = g.at(-2);
  assert.equal(hr.title, "Hören");
  assert.equal(hr.rows.length, 10);
  assert.equal(hr.maxStars, 30);
  const kl = g.at(-1);
  assert.equal(kl.id, "klang");
  assert.equal(kl.title, "Hören 2");
  assert.equal(kl.rows.length, 8);
  assert.equal(kl.maxStars, 24);
  const sum = starsTotal(g);
  assert.equal(sum.max, PACKS.reduce((a, p) => a + p.levels.length, 0) * 3);
  assert.equal(sum.max, 270);
  assert.equal(sum.stars, 0);
});

test("Sterne-Kachel: Einträge ohne passende Stufe zählen nicht (wie die Liste je Stufe), Summe = Summe der Gruppen", () => {
  const levels = { "dreiklang-2": { stars: 3, best: 9, played: 1 }, "dreiklang-14": { stars: 2, best: 8, played: 1 },
    "akkorde-5": { stars: 3, best: 10, played: 2 }, "gibtsnicht-1": { stars: 1, best: 5, played: 1 } };
  const g = levelGroups(PACKS, levels);
  // geändert (Welle Kadenz, AP 6): max 222 → 246
  // geändert (Welle Hören 2, AP 5a): max 246 → 270
  assert.deepEqual(starsTotal(g), { stars: 5, max: 270 });
  assert.equal(g.find((x) => x.id === "dreiklang").stars, 5);
  // Die Ansicht rechnet die Kachel aus den Gruppen (nicht aus allen Einträgen von state.levels)
  const src = readFileSync(new URL("../../src/views/stats.js", import.meta.url), "utf8");
  assert.match(src, /starsTotal\(groups\)/);
  assert.doesNotMatch(src, /Object\.values\(s\.levels\)/);
});

test("Alter Spielstand (Paket „akkorde“): nach der Umstellung zeigt die Statistik die Sterne unter den neuen Stufen, ohne „Quintenzirkel“", () => {
  const s = freshState();
  s.migrated = s.migrated.filter((m) => m !== MIGRATION_DREIKLANG);
  const alt = [...Object.keys(RENAMED_AKKORDE), ...ENTFALLEN_AKKORDE];
  s.levels = Object.fromEntries(alt.map((id, i) => [id, { stars: 1 + (i % 3), best: 6 + (i % 4), played: 1 + i, day: "2026-11-20" }]));
  const vorher = Object.values(s.levels).reduce((a, e) => a + e.stars, 0);
  const entfallen = ENTFALLEN_AKKORDE.reduce((a, id) => a + s.levels[id].stars, 0);
  migrateAll(s, boxIds(PACKS), "2026-11-26", 0);
  const g = levelGroups(PACKS, s.levels, s.rep, "2026-11-26");
  const dk = g.find((x) => x.id === "dreiklang");
  assert.equal(starsTotal(g).stars, vorher - entfallen);
  assert.equal(dk.stars, vorher - entfallen);
  for (const [a, n] of Object.entries(RENAMED_AKKORDE)) {
    const r = dk.rows.find((x) => x.id === n);
    assert.equal(r.played, alt.indexOf(a) + 1, `${a} → ${n}`);
    assert.match(levelRowText(r), /× gespielt$/);
  }
  assert.equal(dk.played, Object.keys(RENAMED_AKKORDE).length);
});

test("Schwache Stellen: jede Aufgabe von „Dreiklänge“ trägt einen statKey, er steht unverändert in der Liste (alle Stufen, vz 2, 4, 7)", () => {
  for (const vz of [VZ_WERTE[0], VZ_STANDARD, VZ_WERTE.at(-1)]) {
    const state = freshState();
    if (vz !== VZ_STANDARD) state.klasse = { jahrgang: 13, zweig: "mug", dran: dranFor(13, "mug"), vz };
    const keys = new Set();
    for (const l of DK.levels) {
      const want = new Set(vorrat(l.no, vz).map((it) => statOf(l.no, it)));
      for (const q of makeRound(l, 30, { state, notes: state.notes, rand: Math.random })) {
        assert.ok(q.statKey && want.has(q.statKey), `${l.id} vz ${vz}: statKey „${q.statKey}“`);
        countAnswer(state, q, false);
        keys.add(q.statKey);
      }
    }
    const weak = weakList(state.notes, Infinity);
    assert.deepEqual(new Set(weak.map((w) => w.key)), keys);
    for (const w of weak) assert.ok(w.bad > 0 && w.ok === 0 && w.pct > 0 && w.pct <= 100, w.key);
  }
});

test("Schwache Stellen: Einträge von „Dreiklänge“ neben denen anderer Pakete, nach bad sortiert, Text wird im HTML maskiert", () => {
  const notes = { "Fis (fis', Violin)": { ok: 3, bad: 2 }, "G7": { ok: 1, bad: 5 }, "Quintsextakkord": { ok: 0, bad: 3 },
    "Dur-Dreiklang (Violin)": { ok: 4, bad: 2 }, "V. Stufe in Dur": { ok: 2, bad: 0 } };
  assert.deepEqual(weakList(notes).map((w) => w.key), ["G7", "Quintsextakkord", "Dur-Dreiklang (Violin)", "Fis (fis', Violin)"]);
  const src = readFileSync(new URL("../../src/views/stats.js", import.meta.url), "utf8");
  assert.match(src, /<b>\$\{esc\(w\.key\)\}<\/b>/);
});

test("Statistik nach einer Runde in „Dreiklänge“: Zeile der Stufe zeigt Runde und Sterne, Karteikasten nur ohne Hilfen", () => {
  for (const l of DK.levels) {
    const s = freshState();
    recordRound(s, l.id, 9, new Date("2026-11-26T10:00:00Z"));
    const r = levelGroups(PACKS, s.levels, { [l.id]: { fach: 2, faellig: "2026-11-29", zuletzt: "2026-11-26" } }, "2026-11-26")
      .find((x) => x.id === "dreiklang").rows.find((x) => x.id === l.id);
    assert.equal(r.played, 1); assert.equal(r.best, 9); assert.equal(r.stars, 3);
    assert.equal(levelRowText(r), "9/10 · 1× gespielt");
    assert.equal(r.fach, l.helps && l.helps.length ? null : 2, l.id);
  }
});

test("Hinweis zum Jahrgang in der Statistik nennt die Tonarten-Auswahl (klasseText), bei 4 nicht", () => {
  for (const vz of VZ_WERTE) {
    const k = { jahrgang: 7, zweig: null, dran: dranFor(7), ...(vz !== VZ_STANDARD ? { vz } : {}) };
    const t = klasseNote(k);
    assert.equal(t, `${klasseText(k)} (über den Link deiner Lehrkraft)`);
    if (vz === VZ_STANDARD) assert.equal(t, "Jahrgang 7 (über den Link deiner Lehrkraft)");
    else assert.equal(t, `Jahrgang 7, Tonarten bis ${vz} Vorzeichen (über den Link deiner Lehrkraft)`);
  }
  assert.equal(klasseNote(null), "");
});

// Prüfung Schritt 7 (Gegenproben am Quelltext: Kachel „192 / 192“, „192 / 5“, esc ohne Wirkung und Limit 3 blieben grün,
// weil render nur am Quelltext geprüft war): die Ansicht mit einem kleinen Ersatz-DOM zeichnen und lesen, was dasteht.
test("Ansicht: Kachel „Sterne“ zeigt Summe / möglich aus den Gruppen; Schwache Stellen höchstens sechs, Text maskiert", () => {
  const els = {};
  const el = (sel) => (els[sel] ||= { innerHTML: "", textContent: "", hidden: false, addEventListener() {}, querySelectorAll: () => [] });
  const had = "document" in globalThis, vorher = globalThis.document;
  globalThis.document = { querySelector: el };
  try {
    const state = freshState();
    // zwei Stufen, die es gibt (3 + 2 Sterne), dazu eine entfallene und eine unbekannte: zählen nicht
    state.levels = { "dreiklang-2": { stars: 3, best: 9, played: 1 }, [DK.levels.at(-1).id]: { stars: 2, best: 8, played: 1 },
      "akkorde-5": { stars: 3, best: 10, played: 2 }, "gibtsnicht-1": { stars: 1, best: 5, played: 1 } };
    // sieben schwache Einträge (statKeys von „Dreiklänge“ und ein erfundener mit Zeichen, die HTML bedeuten)
    state.notes = { "G7": { ok: 1, bad: 9 }, "Quintsextakkord": { ok: 0, bad: 8 }, "Dur-Dreiklang (Violin)": { ok: 4, bad: 7 },
      "V. Stufe in Dur": { ok: 2, bad: 6 }, "Sextakkord (Bass)": { ok: 2, bad: 5 }, "A <b>&</b> O": { ok: 0, bad: 4 }, "D7": { ok: 0, bad: 1 } };
    init({ state, packs: PACKS, save() {}, renderTop() {} });
    render();
    const tiles = [...els["#sTiles"].innerHTML.matchAll(/<p class="eyebrow">([^<]*)<\/p><p class="big num">([^<]*)<\/p>/g)].map((m) => [m[1], m[2]]);
    assert.deepEqual(tiles.find(([k]) => k === "Sterne"), ["Sterne", `5 / ${PACKS.reduce((a, p) => a + p.levels.length, 0) * 3}`]);
    // geändert (Welle Kadenz, AP 6): 222 → 246, 74 → 82 Zeilen (Paket „Kadenz“)
    // geändert (Welle Hören 2, AP 5a): 246 → 270, 82 → 90 Zeilen (Paket „Hören 2“)
    assert.equal(tiles.find(([k]) => k === "Sterne")[1], "5 / 270");
    const weak = [...els["#sWeak"].innerHTML.matchAll(/<div class="list-row"><b>(.*?)<\/b><div class="bar">.*?num">(\d+)× daneben<\/span>/g)].map((m) => [m[1], +m[2]]);
    assert.deepEqual(weak, [["G7", 9], ["Quintsextakkord", 8], ["Dur-Dreiklang (Violin)", 7], ["V. Stufe in Dur", 6], ["Sextakkord (Bass)", 5], ["A &lt;b>&amp;&lt;/b> O", 4]]);
    // „Dominantseptakkord in Grundstellung“ mit weichem Trennzeichen (lief bei 320 px über, ueberlauf.mjs 04.12.2026)
    state.notes = { "Dominantseptakkord in Grundstellung": { ok: 0, bad: 6 } };
    render();
    assert.match(els["#sWeak"].innerHTML, /<b>Dominant\u00adseptakkord in Grundstellung<\/b>/);
    // Gruppe „Dreiklänge“ in der Liste je Stufe: Überschrift, Zahl der gespielten Stufen und Sterne
    assert.match(els["#sLevels"].innerHTML, /<p class="eyebrow">Dreiklänge<\/p><span class="small muted num">2 \/ 16 gespielt · 5 \/ 48 Sterne<\/span>/);
    assert.equal((els["#sLevels"].innerHTML.match(/class="list-row level-stat/g) || []).length, 90);
    // Welle 14: Gruppe „Hören“ mit 10 Stufen
    assert.match(els["#sLevels"].innerHTML, /<p class="eyebrow">Hören<\/p><span class="small muted num">0 \/ 10 gespielt · 0 \/ 30 Sterne<\/span>/);
  } finally { if (had) globalThis.document = vorher; else delete globalThis.document; }
});

/* ---------- Welle 15 C, Nachprüfung (C-N2, Sandra 08.12.2026): nur gemischt geübt → „noch keine eigene Runde“ ---------- */
import { markPracticed as markP, afterMixedAnswer as afterAns, afterStoffLevels as afterStoff } from "../../src/repeat.js";
import { reset as resetState } from "../../src/store.js";

test("C-N2: „noch nicht gespielt“ nur bei nie geübten Stufen; nur gemischt geübt (mit und ohne Kasten) → „noch keine eigene Runde“", () => {
  const T = "2026-12-08";
  const id = PACKS[0].levels.find((x) => inBox(x)).id;
  const row = (s) => levelGroups(PACKS, s.levels, s.rep, T, s)[0].rows.find((r) => r.id === id);
  // nie geübt (auch ohne state wie bisher)
  assert.equal(levelRowText(row(fresh())), NOT_PLAYED);
  assert.equal(levelGroups(PACKS, {}, {}, T)[0].rows.find((r) => r.id === id).practiced, undefined, "ohne state: Feld fehlt");
  assert.equal("practiced" in row(fresh()), false, "nicht geübt: Feld fehlt");
  // abgebrochene Stoff-Runde mit einer richtigen Antwort: geübt, kein Kasten
  const a = fresh(); afterAns(a, PACKS, "stoff", { id, ok: true }, T);
  assert.deepEqual([row(a).fach, row(a).practiced, levelRowText(row(a))], [null, true, NO_OWN_ROUND]);
  // Stoff-Runde mit Fehler (Kasten, B2) und mit allem richtig (Kasten)
  for (const ok of [1, 4]) {
    const s = fresh(); markP(s, [{ id, n: 4, ok }], T); afterStoff(s, PACKS, [{ id, n: 4, ok }], T);
    assert.equal(levelRowText(row(s)), NO_OWN_ROUND);
  }
  // normale Runde: wie bisher
  const p = fresh(); p.levels[id] = { stars: 1, best: 6, played: 1 }; markP(p, [{ id, n: 3, ok: 3 }], T);
  assert.match(levelRowText(row(p)), /× gespielt$/);
  // reset: wieder „noch nicht gespielt“
  assert.equal(levelRowText(row(resetState(a))), NOT_PLAYED);
  // alle Zeilen aller Pakete: „noch nicht gespielt“ genau dann, wenn nicht gespielt, nicht geübt und nicht im Kasten
  const m = fresh();
  for (const [i, l] of PACKS.flatMap((x) => x.levels).entries()) if (i % 3 === 0) afterAns(m, PACKS, "grundlagen", { id: l.id, ok: i % 2 === 0 }, T);
  for (const g of levelGroups(PACKS, m.levels, m.rep, T, m)) for (const r of g.rows) {
    const nie = !(r.played > 0) && !r.fach && !(m.geuebt && m.geuebt[r.id]);
    assert.equal(levelRowText(r) === NOT_PLAYED, nie, r.id);
  }
});

/* ---------- Welle 15 D, AP 2: Karte „Fortschritt sichern“ (Speichern, Laden mit Dialog, Home-Tipp) ---------- */
// geändert (15 G): die Karte steht seit Welle 15 G im Reiter „Sichern“ (src/views/sichern.js, #view-sichern). Die Tests
// dieses Abschnitts und des Abschnitts Welle 15 F bleiben hier; sie importieren aus sichern.js, bStart/mStart starten
// beide Ansichten (Statistik und „Sichern“), und render der Karte heißt sRender. Je Test steht „geändert (15 G)“.
import { backupSave, backupPick, backupAnswer, persistAfterRound, persistOnBackup, init as sInit, render as sRender } from "../../src/views/sichern.js";
import {
  backupText as bText, backupName as bName, readBackup as bRead, mergeImport as bMerge, summary as bSum, dlgDatei as bDatei,
  dlgGeraet as bGeraet, MAX_BYTES as B_MAX, MSG_ERSTELLT as B_ERSTELLT, MSG_GELADEN as B_GELADEN, MSG_KEINE as B_KEINE,
  MSG_NEUER as B_NEUER, SICHERN_TITEL as B_TITEL, SICHERN_TEXT as B_TEXT, BTN_SPEICHERN as B_BTN_S, BTN_LADEN as B_BTN_L,
  DLG_TITEL as B_DTITEL, DLG_ERSETZT as B_ERSETZT, DLG_LADEN as B_DLADEN, DLG_NICHT as B_DNICHT, HOME_TIPP as B_TIPP,
  askPersist as B_ASK, SICHERUNG_FORMAT as B_FORMAT,
} from "../../src/sicherung.js";
import { setKlasse as bSetKlasse } from "../../src/store.js";

const B_HTML = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
// geändert (15 G): Quelltext der Karte ist src/views/sichern.js
const B_SRC = readFileSync(new URL("../../src/views/sichern.js", import.meta.url), "utf8");
const B_APP = readFileSync(new URL("../../src/app.js", import.meta.url), "utf8");
const B_PRACTICE = readFileSync(new URL("../../src/views/practice.js", import.meta.url), "utf8");
const B_BLITZ = readFileSync(new URL("../../src/views/blitz.js", import.meta.url), "utf8");
const B_NOW = new Date("2026-12-09T10:00:00");
const B_BOX = boxIds(PACKS);

// Spielstand mit Fortschritt (aus fresh(), Marker vollständig); jg: Jahrgang des Geräts (oder ohne)
function bProbe({ stars = 2, answered = 12, jg = null } = {}) {
  const s = freshState();
  s.levels["noten-1"] = { stars, best: 9, played: 3, day: "2026-12-01" };
  s.answered = answered; s.correct = answered - 2; s.xp = 40;
  if (jg) bSetKlasse(s, { jahrgang: jg, zweig: null, dran: dranFor(jg) });
  return s;
}
const bFile = (text, size = text.length) => ({ size, text: async () => text });
const bClone = (x) => JSON.parse(JSON.stringify(x));

// Ersatz-DOM für die Statistik: jedes Element ein Stub mit gemerkten Zuhörern; Dialog mit showModal/open/returnValue;
// die Datei-Eingabe mit files/value/click. nav/win setzen navigator und window für den Home-Tipp.
async function withStatsDom(fn, { nav, win } = {}) {
  const els = {};
  const doc = { activeElement: null };
  const el = (sel) => (els[sel] ||= { sel, on: {}, innerHTML: "", textContent: "", hidden: false, value: "", files: null, clicks: 0,
    open: false, returnValue: "", shows: 0,
    addEventListener(t, f) { (this.on[t] ||= []).push(f); }, querySelectorAll: () => [],
    click() { this.clicks++; }, focus() { doc.activeElement = this; },
    showModal() { this.open = true; this.shows++; },
    async fire(t) { for (const f of this.on[t] || []) await f({}); } });
  doc.querySelector = el;
  const had = { document: "document" in globalThis, window: "window" in globalThis };
  const old = { document: globalThis.document, window: globalThis.window };
  const navDesc = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  globalThis.document = doc;
  if (win) globalThis.window = win;
  if (nav) Object.defineProperty(globalThis, "navigator", { value: nav, configurable: true, writable: true });
  try { return await fn(el, doc); } finally {
    for (const k of ["document", "window"]) if (had[k]) globalThis[k] = old[k]; else delete globalThis[k];
    if (nav) { if (navDesc) Object.defineProperty(globalThis, "navigator", navDesc); else delete globalThis.navigator; }
  }
}
// Ansicht starten: ctx mit gezähltem save; geändert (15 G): Statistik und „Sichern“ (gemeinsamer ctx wie in app.js)
function bStart(state) {
  const ctx = { state, packs: PACKS, saves: 0, save() { this.saves++; }, renderTop() {}, asks: [], askPersist(nav) { ctx.asks.push(nav); return Promise.resolve(false); } };
  init(ctx); sInit(ctx); render(); sRender();
  return ctx;
}
// Datei wählen (change), Dialog beantworten (close mit returnValue)
async function bPickFile(el, file) { el("#sFile").files = file ? [file] : []; el("#sFile").value = "C:\\fakepath\\x.json"; await el("#sFile").fire("change"); }
async function bAnswer(el, rv) { const d = el("#sicherungDialog"); d.returnValue = rv; d.open = false; await d.fire("close"); }

// geändert (15 G): Reihenfolge – die Karte in #view-sichern, Zurücksetzen/Jahrgang/„Für Lehrkräfte“ in #view-stats
test("index.html: Karte „Fortschritt sichern“ und Dialog tragen die Texte aus src/sicherung.js, Reihenfolge der Karte", () => {
  const txt = (id) => B_HTML.match(new RegExp(`id="${id}"[^>]*>([^<]*)<`))[1];
  assert.equal(txt("sSichernTitel"), B_TITEL);
  assert.equal(txt("sSichernText"), B_TEXT);
  assert.equal(txt("sBackup"), B_BTN_S);
  assert.equal(txt("sRestore"), B_BTN_L);
  assert.equal(txt("sicherungTitle"), B_DTITEL);
  assert.equal(txt("sicherungNote"), B_ERSETZT);
  assert.equal(txt("sicherungYes"), B_DLADEN);
  assert.equal(txt("sicherungNo"), B_DNICHT);
  assert.ok(!B_HTML.includes("Der Fortschritt wird nur auf diesem Gerät im Browser gespeichert."), "alter Satz ersetzt");
  // Datei-Eingabe, Meldung (aria-live) und Tipp (versteckt); Knöpfe „Laden“ (value ja) / „Nicht laden“
  assert.match(B_HTML, /<input type="file" id="sFile" accept="\.json,application\/json" hidden>/);
  assert.match(B_HTML, /<p class="small[^"]*" id="sBackupMsg" aria-live="polite"><\/p>/);
  assert.match(B_HTML, /<p class="small[^"]*" id="sHomeTip" hidden><\/p>/);
  assert.match(B_HTML, /<button class="btn primary" id="sicherungYes" value="ja">/);
  assert.match(B_HTML, /<button class="btn ghost" id="sicherungNo" value="nein">/);
  assert.match(B_HTML, /<dialog class="klasse-dialog" id="sicherungDialog"[^>]*>\s*<form method="dialog"/);
  // Reihenfolge: in der Statistik Zurücksetzen, Jahrgang, Lehrkräfte; danach die Ansicht „Sichern“ mit Titel, Satz, Knöpfen,
  // Datei, Meldung, Tipp
  const order = ['id="view-stats"', "sResetRow", "sKlasse", 'href="#lehrkraft"', 'id="view-sichern"', "sSichernTitel", "sSichernText", "sBackup", "sRestore", "sFile", "sBackupMsg", "sHomeTip", 'id="view-lehrkraft"'];
  const pos = order.map((x) => B_HTML.indexOf(/^(href|id)=/.test(x) ? x : `id="${x}"`));
  assert.ok(pos.every((p, i) => p > 0 && (i === 0 || p > pos[i - 1])), JSON.stringify(pos));
  // ein Dialog dieser ID, Knöpfe nur einmal
  for (const id of ["sicherungDialog", "sBackup", "sRestore", "sFile", "sBackupMsg", "sHomeTip"]) assert.equal(B_HTML.split(`id="${id}"`).length, 2, id);
});

// geändert (15 G): render beider Ansichten mehrmals (sRender dazu)
test("Ansicht: init setzt die Texte aus src/sicherung.js per textContent; render baut #sResetRow neu, Knöpfe nur einmal verdrahtet", async () => {
  await withStatsDom(async (el) => {
    bStart(bProbe());
    assert.equal(el("#sSichernTitel").textContent, B_TITEL);
    assert.equal(el("#sSichernText").textContent, B_TEXT);
    assert.equal(el("#sBackup").textContent, B_BTN_S);
    assert.equal(el("#sRestore").textContent, B_BTN_L);
    assert.equal(el("#sicherungTitle").textContent, B_DTITEL);
    assert.equal(el("#sicherungNote").textContent, B_ERSETZT);
    assert.equal(el("#sicherungYes").textContent, B_DLADEN);
    assert.equal(el("#sicherungNo").textContent, B_DNICHT);
    for (let i = 0; i < 3; i++) { render(); sRender(); }
    for (const s of ["#sBackup", "#sRestore"]) assert.equal(el(s).on.click.length, 1, s);
    assert.equal(el("#sFile").on.change.length, 1);
    assert.equal(el("#sicherungDialog").on.close.length, 1);
    // „Sicherung laden“ öffnet die Dateiwahl
    await el("#sRestore").fire("click");
    assert.equal(el("#sFile").clicks, 1);
  });
  // Quelltext: kein innerHTML für die Texte der Sicherung
  assert.ok(!/(sBackupMsg|sHomeTip|sicherungDatei|sicherungGeraet)"\)\.innerHTML/.test(B_SRC));
});

test("Speichern: Meldung „Sicherung erstellt: …“ nach Teilen oder Download, nichts nach Abbruch; Stand unverändert", async () => {
  for (const [weg, msg] of [["teilen", B_ERSTELLT(bName(B_NOW))], ["download", B_ERSTELLT(bName(B_NOW))], ["abgebrochen", ""], ["keiner", ""]]) {
    const s = bProbe(), vorher = bClone(s);
    const calls = [];
    const save = async (text, name, opt) => { calls.push([text, name, opt]); return weg; };
    assert.equal(await backupSave(s, { now: B_NOW, save, nav: "N", doc: "D" }), msg, weg);
    assert.deepEqual(calls, [[bText(s, B_NOW), bName(B_NOW), { nav: "N", doc: "D" }]]);
    assert.deepEqual(s, vorher);
  }
  // in der Ansicht: Meldung per textContent, nach Abbruch leer (eine alte Meldung verschwindet)
  for (const share of [true, false]) {
    // Teilen nur auf Handy/Tablet (C2): hier ein iPhone
    const nav = share ? { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) Mobile/15E148", canShare: () => true, share: async () => { const e = new Error("x"); e.name = "AbortError"; throw e; } } : {};
    await withStatsDom(async (el) => {
      const ctx = bStart(bProbe());
      el("#sBackupMsg").textContent = "alt";
      const vorher = bClone(ctx.state);
      // ohne Teilen: Download über document (Stub mit createElement/body)
      globalThis.document.createElement = () => ({ click() {}, remove() {} });
      globalThis.document.body = { appendChild() {} };
      const urlAlt = globalThis.URL.createObjectURL;
      globalThis.URL.createObjectURL = () => "blob:x";
      try { await el("#sBackup").fire("click"); } finally { globalThis.URL.createObjectURL = urlAlt; }
      assert.equal(el("#sBackupMsg").textContent, share ? "" : B_ERSTELLT(bName(new Date())), `share ${share}`);
      assert.deepEqual(ctx.state, vorher);
      assert.equal(ctx.saves, 0);
      // „Sicherung speichern“ bittet um dauerhaften Speicher (C4), auch nach einem Abbruch im Teilen-Blatt
      assert.deepEqual(ctx.asks, [nav]);
    }, { nav });
  }
});

test("backupPick: zu groß (vor dem Lesen), nicht lesbar, keine Sicherung, neuere Version → Meldung; sonst Dialogzeilen", async () => {
  const dev = bProbe({ stars: 1, answered: 1 });
  const vorher = bClone(dev);
  assert.equal(await backupPick(null, dev, PACKS, B_NOW), null);
  let read = 0;
  const big = { size: B_MAX + 1, text: async () => { read++; return bText(dev, B_NOW); } };
  assert.deepEqual(await backupPick(big, dev, PACKS, B_NOW), { msg: B_KEINE });
  assert.equal(read, 0, "zu große Datei wird nicht gelesen");
  assert.deepEqual(await backupPick({ size: 10, text: async () => { throw new Error("x"); } }, dev, PACKS, B_NOW), { msg: B_KEINE });
  assert.deepEqual(await backupPick({ text: async () => "{}" }, dev, PACKS, B_NOW), { msg: B_KEINE }, "ohne size");
  assert.deepEqual(await backupPick(bFile("kein json"), dev, PACKS, B_NOW), { msg: B_KEINE });
  // geändert (Welle 16): „neuer“ ist das Format nach dem eigenen (SICHERUNG_FORMAT ist jetzt 2, eine Datei mit 2 gültig)
  const neuer = JSON.parse(bText(dev, B_NOW)); neuer.format = B_FORMAT + 1;
  assert.deepEqual(await backupPick(bFile(JSON.stringify(neuer)), dev, PACKS, B_NOW), { msg: B_NEUER });
  // genau MAX_BYTES ist erlaubt (size), dann entscheidet readBackup
  const quelle = bProbe({ stars: 3, answered: 40 });
  const ok = await backupPick(bFile(bText(quelle, B_NOW), B_MAX), dev, PACKS, B_NOW);
  const r = bRead(bText(quelle, B_NOW), B_BOX, B_NOW);
  assert.deepEqual(ok, { stand: r.stand, datei: bDatei("2026-12-09", bSum(r.stand, PACKS)), geraet: bGeraet(bSum(dev, PACKS)) });
  // Zahl und Wort mit geschütztem Leerzeichen (AP 3)
  assert.equal(ok.datei, "Sicherung vom 09.12.2026: 3\u00a0Sterne, 40\u00a0Aufgaben.");
  assert.equal(ok.geraet, "Auf diesem Gerät: 1\u00a0Stern, 1\u00a0Aufgabe.");
  assert.deepEqual(dev, vorher);
});

test("Laden in der Ansicht: falsche Datei → Meldung; „Nicht laden“/Escape → unverändert; „Laden“ → ersetzt (Jahrgang des Geräts bleibt)", async () => {
  await withStatsDom(async (el, doc) => {
    const dev = bProbe({ stars: 1, answered: 5, jg: 7 });
    const ctx = bStart(dev);
    const vorher = bClone(ctx.state);
    // falsche Datei: Meldung, kein Dialog, Stand und Speicher unberührt, Eingabe geleert
    await bPickFile(el, bFile('{"app":"andere"}'));
    assert.equal(el("#sBackupMsg").textContent, B_KEINE);
    assert.equal(el("#sicherungDialog").shows, 0);
    assert.equal(el("#sFile").value, "");
    assert.equal(ctx.state, dev); assert.deepEqual(ctx.state, vorher); assert.equal(ctx.saves, 0);
    // gute Datei (anderer Stand, Jahrgang 5): Dialog mit beiden Zeilen, Fokus „Nicht laden“, noch nichts geändert
    const quelle = bProbe({ stars: 3, answered: 40, jg: 5 });
    quelle.levels["noten-2"] = { stars: 2, best: 8, played: 1 };
    const text = bText(quelle, B_NOW);
    await bPickFile(el, bFile(text));
    assert.equal(el("#sicherungDialog").shows, 1);
    assert.equal(el("#sicherungDialog").open, true);
    assert.equal(el("#sicherungDialog").returnValue, "");
    assert.match(el("#sicherungDatei").textContent, /^Sicherung vom \d\d\.\d\d\.\d{4}: 5\u00a0Sterne, 40\u00a0Aufgaben\.$/);
    assert.equal(el("#sicherungGeraet").textContent, "Auf diesem Gerät: 1\u00a0Stern, 5\u00a0Aufgaben.");
    assert.equal(doc.activeElement, el("#sicherungNo"));
    assert.equal(el("#sFile").value, "", "dieselbe Datei ist wieder wählbar");
    assert.deepEqual(ctx.state, vorher); assert.equal(ctx.saves, 0);
    // „Nicht laden“ und Escape (returnValue leer): nichts ändert sich
    await bAnswer(el, "nein");
    assert.equal(ctx.state, dev); assert.deepEqual(ctx.state, vorher); assert.equal(ctx.saves, 0);
    await bPickFile(el, bFile(text));
    await bAnswer(el, "");
    assert.equal(ctx.state, dev); assert.deepEqual(ctx.state, vorher); assert.equal(ctx.saves, 0);
    // ein zweites close ohne neue Wahl lädt nichts (der gelesene Stand ist verbraucht)
    await bAnswer(el, "ja");
    assert.equal(ctx.state, dev); assert.equal(ctx.saves, 0);
    // dieselbe Datei noch einmal, „Laden“: Stand ersetzt nach mergeImport, gespeichert, neu gezeichnet, Meldung
    await bPickFile(el, bFile(text));
    assert.equal(el("#sicherungDialog").shows, 3);
    await bAnswer(el, "ja");
    const erwartet = bMerge(vorher, bRead(text, B_BOX, new Date()).stand);
    assert.deepEqual(ctx.state, erwartet);
    assert.equal(ctx.state.klasse.jahrgang, 7, "Jahrgang des Geräts bleibt");
    assert.deepEqual(ctx.state.levels, bRead(text, B_BOX, new Date()).stand.levels, "Fortschritt aus der Sicherung");
    assert.equal(ctx.state.answered, 40);
    assert.equal(ctx.saves, 1);
    assert.equal(el("#sBackupMsg").textContent, B_GELADEN);
    // geändert (15 G): die Statistik zeigt den geladenen Stand, wenn sie gezeichnet wird (eigener Reiter)
    render();
    assert.match(el("#sTiles").innerHTML, /<p class="eyebrow">Aufgaben beantwortet<\/p><p class="big num">40<\/p>/);
    // ohne Jahrgang auf dem Gerät: der aus der Datei
    const ctx2 = bStart(bProbe());
    await bPickFile(el, bFile(text)); await bAnswer(el, "ja");
    assert.equal(ctx2.state.klasse.jahrgang, 5);
    // nächstes render („Sichern“ neu geöffnet) nimmt die Meldung weg; geändert (15 G): sRender statt render
    sRender();
    assert.equal(el("#sBackupMsg").textContent, "");
  });
});

test("Zusage „ersetzt erst nach Laden“: über alle Wege (Datei × Antwort) ändert nur „Laden“ mit gültiger Datei den Stand", async () => {
  const quelle = bProbe({ stars: 3, answered: 40, jg: 5 });
  const gut = bText(quelle, B_NOW);
  const neuer = JSON.parse(gut); neuer.format = B_FORMAT + 1; // geändert (Welle 16): vorher 2, jetzt das eigene Format
  const ohneTag = JSON.parse(gut); delete ohneTag.tag;
  const dateien = {
    keine: null, gross: bFile(gut, B_MAX + 1), kaputt: { size: 5, text: async () => { throw new Error("x"); } }, muell: bFile("]["),
    fremd: bFile('{"app":"x","art":"sicherung","format":1,"tag":"2026-12-09","stand":{"levels":{}}}'), neuer: bFile(JSON.stringify(neuer)),
    ohneTag: bFile(JSON.stringify(ohneTag)), ohneLevels: bFile(gut.replace('"levels":', '"lvl":')), gut: bFile(gut),
  };
  for (const [name, file] of Object.entries(dateien)) for (const rv of ["ja", "nein", ""]) for (const jg of [null, 7]) {
    await withStatsDom(async (el) => {
      const dev = bProbe({ stars: 1, answered: 5, jg });
      const ctx = bStart(dev);
      const vorher = bClone(dev);
      await bPickFile(el, file);
      const offen = el("#sicherungDialog").shows === 1;
      assert.equal(offen, name === "gut", `${name}: Dialog nur bei gültiger Datei`);
      // vor der Antwort ist nichts geändert
      assert.deepEqual(ctx.state, vorher, name); assert.equal(ctx.saves, 0, name);
      if (offen) await bAnswer(el, rv);
      const geladen = name === "gut" && rv === "ja";
      if (geladen) {
        assert.deepEqual(ctx.state, bMerge(vorher, bRead(gut, B_BOX, new Date()).stand));
        assert.equal(ctx.saves, 1);
        assert.equal(el("#sBackupMsg").textContent, B_GELADEN);
      } else {
        assert.equal(ctx.state, dev, `${name}/${rv}`); assert.deepEqual(ctx.state, vorher, `${name}/${rv}`); assert.equal(ctx.saves, 0);
        assert.notEqual(el("#sBackupMsg").textContent, B_GELADEN);
        if (file) assert.equal(el("#sBackupMsg").textContent, name === "gut" ? "" : name === "neuer" ? B_NEUER : B_KEINE, name);
      }
    });
  }
  // backupAnswer: nur "ja" mit Stand
  const dev = bProbe();
  assert.equal(backupAnswer("nein", dev, quelle), null);
  assert.equal(backupAnswer("", dev, quelle), null);
  assert.equal(backupAnswer("ja", dev, null), null);
  assert.deepEqual(backupAnswer("ja", dev, quelle), bMerge(dev, quelle));
});

test("Home-Tipp: auf iPhone/iPad im Browser sichtbar (Text aus HOME_TIPP), sonst und in der Home-Bildschirm-App versteckt", async () => {
  const iphone = { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1", platform: "iPhone", maxTouchPoints: 5 };
  const ipad = { userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15", platform: "MacIntel", maxTouchPoints: 5 };
  const mac = { userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15", platform: "MacIntel", maxTouchPoints: 0 };
  const android = { userAgent: "Mozilla/5.0 (Linux; Android 14) Chrome/120 Mobile", platform: "Linux armv8l", maxTouchPoints: 5 };
  const browser = { matchMedia: () => ({ matches: false }) }, app = { matchMedia: () => ({ matches: true }) };
  for (const [nav, win, zeigt] of [[iphone, browser, true], [ipad, browser, true], [iphone, app, false], [ipad, app, false],
    [mac, browser, false], [android, browser, false]]) {
    await withStatsDom(async (el) => {
      bStart(bProbe());
      assert.equal(el("#sHomeTip").hidden, !zeigt, nav.platform);
      assert.equal(el("#sHomeTip").textContent, zeigt ? B_TIPP : "");
    }, { nav, win });
  }
});

test("C4: dauerhaften Speicher nach einer beendeten Runde (ab answered > 0) oder bei „Sicherung speichern“ anfragen, nicht in ctx.save", () => {
  const calls = [];
  const ask = (nav) => { calls.push(nav); return Promise.resolve(true); };
  assert.equal(persistAfterRound(freshState(), "N", ask), false);
  assert.equal(persistAfterRound({ answered: 0 }, "N", ask), false);
  assert.equal(persistAfterRound(null, "N", ask), false);
  assert.deepEqual(calls, []);
  assert.equal(persistAfterRound({ answered: 1 }, "N", ask), true);
  assert.deepEqual(calls, ["N"]);
  // „Sicherung speichern“: ohne Bedingung (das Kind denkt gerade ans Sichern)
  assert.equal(persistOnBackup("M", ask), true);
  assert.deepEqual(calls, ["N", "M"]);
  // Fehler (auch synchron) bleiben still
  for (const f of [() => { throw new Error("x"); }, () => Promise.reject(new Error("x"))]) {
    assert.equal(persistAfterRound({ answered: 3 }, "N", f), true);
    assert.equal(persistOnBackup("N", f), true);
  }
  // app.js: ctx.save speichert nur; ctx.roundDone fragt mit dem aktuellen Stand und navigator (nicht abgewartet)
  assert.match(B_APP, /\n  save: \(\) => store\.save\(ctx\.state\),\n/);
  // geändert (15 G): sichern.persistAfterRound statt stats.persistAfterRound
  assert.match(B_APP, /roundDone: \(\) => \{ sichern\.persistAfterRound\(ctx\.state, navigator\); \},/);
  assert.equal((B_APP.match(/persistAfterRound|askPersist|persistOnBackup/g) || []).length, 1);
  assert.ok(!/await[^\n]*persistAfter|await[^\n]*askPersist/.test(B_APP));
  // Üben (normale und gemischte Runde) und Blitz: roundDone nach der Ergebniskarte
  assert.match(B_PRACTICE, /onFinish: \(res\) => \{ showResult\(res\); roundDone\(\); \}/);
  assert.match(B_PRACTICE, /onFinish: \(res\) => \{ onFinish\(res\); roundDone\(\); \}/);
  assert.match(B_PRACTICE, /const roundDone = \(\) => \{ if \(ctx\.roundDone\) ctx\.roundDone\(\); \};/);
  assert.equal((B_PRACTICE.match(/roundDone\(\)/g) || []).length, 3);
  assert.match(B_BLITZ, /ctx\.renderTop\(\);\n[^\n]*\n  if \(ctx\.roundDone\) ctx\.roundDone\(\);\n\}/);
  // Tasten gehören auch dem Dialog „Sicherung laden?“
  assert.match(B_APP, /if \(\$\("#klasseDialog"\)\.open \|\| \$\("#qrBig"\)\.open \|\| \$\("#sicherungDialog"\)\.open\) return;/);
});

test("C4 mit dem echten askPersist: einmal je Sitzung, nach der Runde erst ab answered > 0", async () => {
  let persists = 0;
  const nav = { storage: { persisted: async () => false, persist: async () => { persists++; return true; } } };
  persistAfterRound({ answered: 0 }, nav);
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(persists, 0, "vor der ersten Antwort nicht");
  persistAfterRound({ answered: 1 }, nav);
  persistOnBackup(nav);
  persistAfterRound({ answered: 2 }, nav);
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(persists, 1, "einmal je Sitzung");
});

// Korrektur nach der Prüfung (A1/B1): manipulierte Sicherungen über den echten Weg der Ansicht
import { boeseStaende as bBoese, gespielt as bGespielt, HTML as B_HTML_BOESE } from "../sicherung-faelle.js";

test("A1/B1 in der Ansicht: jede manipulierte Sicherung → „keine Sicherung“, kein Dialog, Stand und Speicher unberührt, auch nach „Laden“", async () => {
  await withStatsDom(async (el) => {
    const ctx = bStart(bGespielt());
    const dev = ctx.state, vorher = bClone(dev);
    const faelle = bBoese(bGespielt());
    for (const [was, stand] of faelle) {
      const text = JSON.stringify({ app: "notenheld", art: "sicherung", format: 1, gespeichert: "2026-12-09T08:00:00.000Z", tag: "2026-12-09", stand });
      await bPickFile(el, bFile(text));
      assert.equal(el("#sBackupMsg").textContent, B_KEINE, was);
      // auch ein „Laden“ danach (ohne offene Frage) lädt nichts
      await bAnswer(el, "ja");
    }
    assert.equal(el("#sicherungDialog").shows, 0);
    assert.equal(ctx.state, dev); assert.deepEqual(ctx.state, vorher); assert.equal(ctx.saves, 0);
    render();
    for (const sel of ["#sTiles", "#sWeak", "#sLevels", "#sHeat"]) assert.ok(!el(sel).innerHTML.includes("<img"), sel);
  });
});

test("A1 zusätzlich: Werte der Kacheln werden maskiert (falls je ein Stand ungeprüft hineinkommt)", async () => {
  await withStatsDom(async (el) => {
    const s = freshState();
    Object.assign(s, { answered: B_HTML_BOESE, dayStreak: B_HTML_BOESE, blitzRecord: B_HTML_BOESE, bestCombo: B_HTML_BOESE });
    bStart(s);
    const html = el("#sTiles").innerHTML;
    assert.ok(!html.includes("<img"), html);
    assert.equal(html.split("&lt;img").length - 1, 4);
    // normale Werte unverändert
    const t = freshState(); t.answered = 37; t.dayStreak = 3; t.blitzRecord = 12; t.bestCombo = 7;
    bStart(t);
    for (const v of ["37", "3", "12", "7"]) assert.ok(el("#sTiles").innerHTML.includes(`<p class="big num">${v}</p>`), v);
  });
});

// Gegenproben AP 2 (Repo-Kopie, 38 Veränderungen, 3 grün geblieben) → drei Tests
import { MIGRATION_WIEDERHOLEN as B_MIG_W } from "../../src/store.js";

test("Gegenprobe: Datei ohne bekannte Größe wird nicht gelesen (nur size ≤ MAX_BYTES zählt)", async () => {
  for (const size of [undefined, NaN, "x", B_MAX + 1]) {
    let read = 0;
    const f = { size, text: async () => { read++; return bText(bProbe(), B_NOW); } };
    assert.deepEqual(await backupPick(f, bProbe(), PACKS, B_NOW), { msg: B_KEINE }, String(size));
    assert.equal(read, 0, String(size));
  }
});

test("Gegenprobe: Escape nach einem früheren „Laden“ lädt nicht noch einmal (returnValue wird vor dem Öffnen geleert)", async () => {
  await withStatsDom(async (el) => {
    const ctx = bStart(bProbe({ stars: 1, answered: 5 }));
    const text = bText(bProbe({ stars: 3, answered: 40 }), B_NOW);
    await bPickFile(el, bFile(text));
    await bAnswer(el, "ja");
    assert.equal(ctx.saves, 1);
    const nachLaden = bClone(ctx.state);
    ctx.state.xp = 999; // Änderung nach dem Laden (z. B. eine Runde): darf nicht überschrieben werden
    // dieselbe Datei, dann Escape: der Browser schließt ohne neuen returnValue
    await bPickFile(el, bFile(text));
    assert.equal(el("#sicherungDialog").returnValue, "");
    el("#sicherungDialog").open = false;
    await el("#sicherungDialog").fire("close");
    assert.equal(ctx.saves, 1);
    assert.deepEqual(ctx.state, { ...nachLaden, xp: 999 });
  });
});

test("Gegenprobe: Laden stellt einen alten Stand mit den Stufen des Kastens um (boxIds der Pakete, wie store.load)", async () => {
  const alt = bProbe({ stars: 2, answered: 9 });
  alt.levels["noten-3"] = { stars: 2, best: 8, played: 1, day: "2026-11-20" };
  alt.migrated = alt.migrated.filter((m) => m !== B_MIG_W);
  const text = bText(alt, B_NOW);
  const r = await backupPick(bFile(text), freshState(), PACKS, B_NOW);
  assert.deepEqual(r.stand, bRead(text, B_BOX, B_NOW).stand);
  assert.notDeepEqual(r.stand, bRead(text, [], B_NOW).stand, "ohne boxIds anders (sonst prüft der Test nichts)");
  assert.ok(r.stand.migrated.includes(B_MIG_W));
});

// Folgekorrektur C-N3 (Gegenprobe der Nachprüfung 15 D war grün): „Sicherung speichern“ startet erst die Datei
// (nav.share braucht die Nutzeraktivierung des Klicks), dann die Bitte um dauerhaften Speicher. Mit dem echten askPersist
// (eigener Merker): nav.share muss vor dem ersten persisted()/persist() laufen.
test("C-N3: „Sicherung speichern“ ruft nav.share vor dem ersten persisted() (der Klick gehört dem Teilen-Blatt)", async () => {
  const log = [];
  const nav = {
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) Mobile/15E148",
    canShare: () => true, share: async () => { log.push("share"); },
    storage: { persisted: async () => { log.push("persisted"); return false; }, persist: async () => { log.push("persist"); return true; } },
  };
  await withStatsDom(async (el) => {
    const ctx = bStart(bProbe());
    ctx.askPersist = (n) => B_ASK(n, { gefragt: false });
    await el("#sBackup").fire("click");
    await new Promise((r) => setTimeout(r, 0));
  }, { nav });
  assert.equal(log[0], "share", JSON.stringify(log));
  assert.deepEqual(log, ["share", "persisted", "persist"]);
});

/* ---------- Welle 15 F, AP 3: Statistik im mebis-Modus (ctx.mebis = { sitzung, klasse } aus app.js) ---------- */
// geändert (15 G): SICHERN_TEXT_MEBIS aus src/views/sichern.js; mStart startet beide Ansichten
import { klasseNoteMebis, klasseZeile } from "../../src/views/stats.js";
import { SICHERN_TEXT_MEBIS } from "../../src/views/sichern.js";
import { DLG_ERSETZT_MEBIS as M_ERSETZT, dlgMebis as mDlg } from "../../src/sicherung.js";
import { STATUS as M_STATUS } from "../../src/scorm.js";

const M_PLAN = readFileSync(new URL("../../docs/PLAN.md", import.meta.url), "utf8");
const mZitate = (anfang) => [...M_PLAN.split("\n").find((z) => z.startsWith(anfang)).matchAll(/„([^“]*)“/g)].map((m) => m[1]);
// Ansicht im mebis-Modus starten; status als Getter (die Sitzung kann während der Seite wechseln)
function mStart(state, { status = "ok", klasse = null } = {}) {
  const sitzung = { status };
  const ctx = { state, packs: PACKS, saves: 0, save() { this.saves++; }, renderTop() {}, asks: [], askPersist(nav) { ctx.asks.push(nav); return Promise.resolve(false); },
    mebis: { sitzung, klasse } };
  init(ctx); sInit(ctx); render(); sRender();
  return { ctx, sitzung };
}
const M_IPHONE = { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1", platform: "iPhone", maxTouchPoints: 5 };
const M_BROWSER = { matchMedia: () => ({ matches: false }) };

test("mebis: Texte der Karte und der Jahrgangszeile wie im Plan freigegeben", () => {
  assert.equal(SICHERN_TEXT_MEBIS, mZitate("- Karte „Fortschritt sichern“ in mebis")[1]);
  assert.equal(SICHERN_TEXT_MEBIS, "Dein Fortschritt wird in mebis gespeichert, in diesem Kurs. Speichere am Schuljahresende eine Sicherung als Datei – damit kannst du ihn später weiter nutzen.");
  const k6 = { jahrgang: 6, zweig: null, dran: dranFor(6) };
  assert.equal(klasseNoteMebis(k6), mZitate("- Jahrgang in der Statistik (mebis):")[0]);
  assert.equal(klasseNoteMebis(null), "");
  const k7 = { jahrgang: 7, zweig: "mug", dran: dranFor(7, "mug") };
  assert.equal(klasseNoteMebis(k7), `${klasseText(k7)} (aus dem Lernpaket deiner Lehrkraft)`);
  // klasseZeile: „aus dem Lernpaket“ nur, wenn der Jahrgang der des Pakets ist
  assert.equal(klasseZeile(k6, k6), klasseNoteMebis(k6));
  assert.equal(klasseZeile(k6, k7), klasseNote(k6));
  assert.equal(klasseZeile(k6, null), klasseNote(k6));
  assert.equal(klasseZeile(null, k6), "");
  assert.equal(klasseZeile(null, null), "");
});

test("mebis: Karte „Fortschritt sichern“ mit dem mebis-Text nur bei ok/leer, sonst ohne Text; Wechsel nach fehler beim nächsten render", async () => {
  for (const status of M_STATUS) {
    await withStatsDom(async (el) => {
      mStart(bProbe(), { status });
      const speichert = status === "ok" || status === "leer";
      assert.equal(el("#sSichernText").textContent, speichert ? SICHERN_TEXT_MEBIS : "", status);
      assert.equal(el("#sSichernText").hidden, !speichert, status);
      assert.equal(el("#sSichernTitel").textContent, B_TITEL);
      assert.equal(el("#sBackup").textContent, B_BTN_S);
      assert.equal(el("#sRestore").textContent, B_BTN_L);
    });
  }
  await withStatsDom(async (el) => {
    const { sitzung } = mStart(bProbe(), { status: "ok" });
    sitzung.status = "fehler";
    sRender(); // geändert (15 G): render der Karte
    assert.equal(el("#sSichernText").textContent, "");
    assert.equal(el("#sSichernText").hidden, true);
  });
  // Web-Version (ohne ctx.mebis): Text aus init, render fasst ihn nicht an
  await withStatsDom(async (el) => {
    bStart(bProbe());
    assert.equal(el("#sSichernText").textContent, B_TEXT);
    assert.equal(el("#sSichernText").hidden, false);
  });
});

test("mebis: kein Home-Tipp (auch nicht auf dem iPhone in Safari); Web-Version zeigt ihn weiter", async () => {
  for (const status of M_STATUS) {
    await withStatsDom(async (el) => {
      mStart(bProbe(), { status });
      assert.equal(el("#sHomeTip").textContent, "", status);
      assert.equal(el("#sHomeTip").hidden, true, status);
    }, { nav: M_IPHONE, win: M_BROWSER });
  }
  await withStatsDom(async (el) => {
    bStart(bProbe());
    assert.equal(el("#sHomeTip").textContent, B_TIPP);
  }, { nav: M_IPHONE, win: M_BROWSER });
});

test("mebis: kein persist() – weder nach einer Runde noch bei „Sicherung speichern“; die Datei wird trotzdem gespeichert", async () => {
  const nav = { userAgent: "Mozilla/5.0 (Macintosh)", storage: { persisted: async () => { throw new Error("persisted gerufen"); }, persist: async () => { throw new Error("persist gerufen"); } } };
  await withStatsDom(async (el) => {
    const { ctx } = mStart(bProbe(), { status: "ok" });
    const calls = [];
    const ask = (n) => { calls.push(n); return Promise.resolve(true); };
    assert.equal(persistAfterRound({ answered: 5 }, "N", ask), false);
    assert.equal(persistOnBackup("N", ask), false);
    // auch mit den Voreinstellungen (echtes askPersist mit navigator)
    assert.equal(persistAfterRound({ answered: 5 }), false);
    assert.equal(persistOnBackup(), false);
    globalThis.document.createElement = () => ({ click() {}, remove() {} });
    globalThis.document.body = { appendChild() {} };
    const urlAlt = globalThis.URL.createObjectURL;
    globalThis.URL.createObjectURL = () => "blob:x";
    try { await el("#sBackup").fire("click"); } finally { globalThis.URL.createObjectURL = urlAlt; }
    await new Promise((r) => setTimeout(r, 0));
    assert.equal(el("#sBackupMsg").textContent, B_ERSTELLT(bName(new Date())));
    assert.deepEqual(ctx.asks, []);
    assert.deepEqual(calls, []);
  }, { nav });
  // zurück in der Web-Version (init ohne mebis): wieder gefragt
  await withStatsDom(async () => {
    bStart(bProbe());
    const calls = [];
    assert.equal(persistAfterRound({ answered: 5 }, "N", (n) => { calls.push(n); }), true);
    assert.equal(persistOnBackup("M", (n) => { calls.push(n); }), true);
    assert.deepEqual(calls, ["N", "M"]);
  });
});

test("mebis: Sicherung laden – bei ok/leer „In mebis: …“ und „Dein Fortschritt in mebis wird …“, sonst die Zeilen der Web-Version", async () => {
  const quelle = bProbe({ stars: 3, answered: 40 });
  const text = bText(quelle, B_NOW);
  for (const status of M_STATUS) {
    await withStatsDom(async (el) => {
      const dev = bProbe({ stars: 1, answered: 5 });
      const { ctx } = mStart(dev, { status });
      const vorher = bClone(dev);
      await bPickFile(el, bFile(text));
      const speichert = status === "ok" || status === "leer";
      assert.equal(el("#sicherungGeraet").textContent, speichert ? "In mebis: 1\u00a0Stern, 5\u00a0Aufgaben." : "Auf diesem Gerät: 1\u00a0Stern, 5\u00a0Aufgaben.", status);
      assert.equal(el("#sicherungNote").textContent, speichert ? M_ERSETZT : B_ERSETZT, status);
      assert.equal(el("#sicherungDatei").textContent, "Sicherung vom 09.12.2026: 3\u00a0Sterne, 40\u00a0Aufgaben.");
      assert.deepEqual(ctx.state, vorher);
      // Laden ersetzt wie in der Web-Version (ein ctx.save, das im mebis-Modus in den Adapter geht)
      await bAnswer(el, "ja");
      assert.deepEqual(ctx.state, bMerge(vorher, bRead(text, B_BOX, new Date()).stand));
      assert.equal(ctx.saves, 1);
      assert.equal(el("#sBackupMsg").textContent, B_GELADEN);
    });
  }
  // backupPick: inMebis wählt nur die Zeile des Geräts
  const dev = bProbe({ stars: 2, answered: 3 });
  const web = await backupPick(bFile(text), dev, PACKS, B_NOW);
  const me = await backupPick(bFile(text), dev, PACKS, B_NOW, true);
  assert.deepEqual({ ...me, geraet: web.geraet }, web);
  assert.equal(me.geraet, mDlg(bSum(dev, PACKS)));
  // Web-Version: Zeile des Dialogs bleibt der Text aus init (render und Wahl fassen sie nicht an)
  await withStatsDom(async (el) => {
    bStart(bProbe());
    await bPickFile(el, bFile(text));
    assert.equal(el("#sicherungNote").textContent, B_ERSETZT);
    assert.match(el("#sicherungGeraet").textContent, /^Auf diesem Gerät: /);
  });
});

test("mebis: Jahrgangszeile „aus dem Lernpaket deiner Lehrkraft“ nur für den Jahrgang des Pakets", async () => {
  const k7 = { jahrgang: 7, zweig: null, dran: dranFor(7) };
  for (const [jg, paket, text] of [[7, k7, "Jahrgang 7 (aus dem Lernpaket deiner Lehrkraft)"], [5, k7, "Jahrgang 5 (über den Link deiner Lehrkraft)"],
    [7, null, "Jahrgang 7 (über den Link deiner Lehrkraft)"], [null, k7, ""]]) {
    await withStatsDom(async (el) => {
      mStart(bProbe({ jg }), { klasse: paket });
      assert.equal(el("#sKlasse").textContent, text, `${jg}`);
      assert.equal(el("#sKlasse").hidden, !jg);
    });
  }
  await withStatsDom(async (el) => {
    bStart(bProbe({ jg: 7 }));
    assert.equal(el("#sKlasse").textContent, "Jahrgang 7 (über den Link deiner Lehrkraft)");
  });
});

/* ---------- Welle Liedanfänge, AP 4: Rückfrage beim Zurücksetzen nennt, was bleibt (T23) ---------- */
import { RESET_FRAGE, RESET_FRAGE_OHNE_LIEDER, resetFrage } from "../../src/views/stats.js";
import { alleSchreibwege, gespielt as gespieltS, liederLauf } from "../sicherung-faelle.js";
import { eigeneOf as eigeneOfS, PLAETZE as PLAETZE_S } from "../../src/lieder.js";
import { MERKHILFEN as MH, spruch as spruchS, aktiv as aktivS, waehle as waehleS, setzeEigen as setzeEigenS } from "../../src/sprueche.js";
import { LIEDER_IN_MEBIS as LIM } from "../../src/scorm.js";

test("T23: Rückfrage „Wirklich alles löschen? …“ – mit Liedbeispielen ohne mebis-Modus, ohne sie im mebis-Lernpaket (LIEDER_IN_MEBIS false); Wortliste", () => {
  assert.equal(RESET_FRAGE, "Wirklich alles löschen? Deine Merksprüche und deine eigenen Liedbeispiele bleiben.");
  assert.equal(RESET_FRAGE_OHNE_LIEDER, "Wirklich alles löschen? Deine Merksprüche bleiben.");
  assert.equal(LIM, false);
  assert.equal(resetFrage(false), RESET_FRAGE);
  assert.equal(resetFrage(true), RESET_FRAGE_OHNE_LIEDER);
  for (const t of [RESET_FRAGE, RESET_FRAGE_OHNE_LIEDER]) {
    for (const w of ["nachhilfe", "therapie", "held", "champion", "mühelos", "revolutionieren", "begabung", "fehler", "falsch"]) assert.ok(!t.toLowerCase().includes(w), w);
  }
});

// Die Zusage der Rückfrage am Code (CLAUDE.md: Zusagen nie stärker als der Code, Test über alle Zustandswechsel): nach
// reset sieht das Kind dieselben Merksprüche (spruch, aktiv je MERKHILFEN) und dieselben eigenen Beispiele (eigeneOf je
// Platz) – für die Stände aller Schreibwege und nach jedem Schritt von 2000 zufälligen Hinzufügen/Entfernen, gemischt
// mit Wahl und eigenem Spruch.
test("T23 am Code: reset behält, was die Rückfrage nennt – Merksprüche und eigene Liedbeispiele, über alle Schreibwege und 2000 Schritte", () => {
  const gleich = (s, wo) => {
    const r = resetState(s);
    for (const id of Object.keys(MH)) {
      assert.equal(spruchS(r, id), spruchS(s, id), `${wo}: Spruch ${id}`);
      assert.deepEqual(aktivS(r, id), aktivS(s, id), `${wo}: Wahl ${id}`);
    }
    for (const p of PLAETZE_S) assert.deepEqual(eigeneOfS(r, p.id), eigeneOfS(s, p.id), `${wo}: ${p.id}`);
    // ein zweites reset ändert daran nichts
    assert.deepEqual(resetState(r).sprueche, r.sprueche);
    return r;
  };
  for (const [name, s] of [["fresh", freshState()], ["gespielt", gespieltS()], ["alleSchreibwege", alleSchreibwege()]]) gleich(s, name);
  // Grenze der Zusage (im PLAN „Umgesetzt AP 4“ genannt): Ein Platz in einer Form, die die App nie schreibt und die keine
  // Sicherung durchlässt (nur von Hand im Speicher des Browsers), fällt bei reset weg (brauchbareLieder, AP 2, C4),
  // obwohl eigeneOf seine brauchbaren Texte zeigt. reset erfindet nie etwas: was bleibt, hat eigeneOf vorher gezeigt.
  for (const lieder of [{ "4-auf": ["A", 5, "B"], "13-auf": ["x"], "5-ab": [], "6-ab": ["C"] }, "kaputt"]) {
    const s = { ...gespieltS(), lieder };
    const r = resetState(s);
    for (const p of PLAETZE_S) {
      const nachher = eigeneOfS(r, p.id), vorher = eigeneOfS(s, p.id);
      assert.ok(nachher.length === 0 || JSON.stringify(nachher) === JSON.stringify(vorher), p.id);
    }
    if (typeof lieder === "object") assert.deepEqual(r.lieder, { "6-ab": ["C"] });
  }
  const s = freshState();
  const ids = Object.keys(MH).filter((id) => !MH[id].von);
  let n = 0;
  liederLauf(s, ({ i }) => {
    if (i % 7 === 0) waehleS(s, ids[i % ids.length], 0);
    if (i % 11 === 0) setzeEigenS(s, "violin-linien", "Eine Gute Hilfe Dem Fleißigen");
    gleich(s, `Schritt ${i}`);
    n++;
  });
  assert.equal(n, 2000);
  assert.ok(Object.keys(s.sprueche).length > 0, "Sprüche gesetzt");
});

test("T23 in der Ansicht: „Fortschritt zurücksetzen“ zeigt die Rückfrage (ohne mebis mit, im mebis-Modus ohne Liedbeispiele); „Ja, löschen“ behält Sprüche und Beispiele", async () => {
  for (const mebis of [null, { sitzung: { status: "ok" }, klasse: null }]) {
    await withStatsDom(async (el) => {
      const st = gespieltS();
      assert.ok(Object.keys(st.lieder).length > 0 && Object.keys(st.sprueche).length > 0);
      const ctx = { state: st, packs: PACKS, saves: 0, save() { this.saves++; }, renderTop() {}, mebis };
      init(ctx); render();
      await el("#sReset").fire("click");
      const html = el("#sResetRow").innerHTML;
      assert.ok(html.includes(`<span class="small">${resetFrage(!!mebis)}</span>`), String(!!mebis));
      assert.equal(html.includes("Liedbeispiele"), !mebis);
      assert.ok(!html.includes(">Wirklich alles löschen?<"), "alter Text ohne Zusatz");
      const vorher = { sprueche: JSON.parse(JSON.stringify(st.sprueche)), lieder: JSON.parse(JSON.stringify(st.lieder)) };
      await el("#sYes").fire("click");
      assert.notEqual(ctx.state, st);
      assert.deepEqual(ctx.state.sprueche, vorher.sprueche);
      assert.deepEqual(ctx.state.lieder, vorher.lieder);
      assert.equal(ctx.state.xp, 0);
      assert.equal(ctx.saves, 1);
    });
  }
});
