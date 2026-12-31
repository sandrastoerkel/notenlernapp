// Bildschirmfotos für die Prüfung aus drei Perspektiven (Welle 11, Schritt 13): jede Ansicht der App, auch die
// neuen aus Welle 11, bei 420 px hell und 320 px dunkel, jeweils die ganze Seite. Feste Uhr (page.clock.setFixedTime,
// Donnerstag 26.11.2026, 10:00 Uhr in Europe/Berlin), fester Zufall (beide Farbschemata zeigen dieselben Aufgaben),
// vorbereitete Spielstände über addInitScript. Nichts davon landet im Repo.
//
// Ergebnis: OUT/420-hell/NNN-name.png und OUT/320-dunkel/NNN-name.png (gleiche Nummern in beiden Ordnern) und
// OUT/index.md mit Name und Inhalt jedes Bildes. OUT ist /tmp/notenheld-pruefung-wlied/, wenn nicht anders gesetzt
// (seit Welle „Liedanfänge“; in Welle „Hören 2“ -whoeren2, in Welle Kadenz -wkadenz, in Welle 15 E und 15 H -w15e, in Welle 16 -w16, von Prüfung M3 der
// Welle 14 bis Welle 15 G -w14).
// Welle 12: Die Stufen von „Noten lesen“ (15) kommen aus dem Paket (LESSONS: Abdeckung aus den Listen im Code) –
// Spielstände, Runden „Wiederholen“, Grundlagen und die Szene „noten-lesen“ (jede Stufe mit Hilfen: Startkarte,
// Frage mit Hilfen, jeder Schritt richtig und daneben, Vorführung Bild für Bild; jede Stufe ohne Hilfen: Startkarte
// und Auflösung nach „daneben“).
// Welle 13, Schritt 7: Paket „Dreiklänge“ (16 Stufen) aus dem Paket wie „Noten lesen“ (Szene „dreiklaenge“); die
// Stufen mit Tonarten-Auswahl (STUFEN_MIT_VZ) je eine ganze Runde mit vz 2, 4 und 7 (Szene „dreiklaenge-vz“, jede
// Aufgabe in einer Tonart mit höchstens vz Vorzeichen); Stufen früherer Bedeutung über RENAMED_AKKORDE; ein alter Stand
// ohne den Marker „dreiklang-neu“ (Szene „umstellung-dreiklang“: Startseite mit Jahrgang 7, Statistik, Umstellung
// im Speicher geprüft); Seite „Für Lehrkräfte“ mit jeder Tonarten-Auswahl (VZ_WERTE), Dialoge mit „&vz=“ und mit einem
// alten Link „dran=akkorde:1“; Jahrgang 7 mit „Darüber hinaus“ (Dreiklänge 15 und 16 außerhalb des MuG). Neue Szenen
// stehen am Ende, damit die Nummern davor gleich bleiben.
// Welle 14, AP 6: In jedem Kontext die Hörprobe (spiel.mjs: Ersatz-AudioContext; answerQuestion wartet in Hörstufen
// das Ende der Hörsperre ab und prüft vor jeder Antwort, dass genau hearEvents(q) geplant wurde, nach der Antwort
// hearEvents(q, s, { play: true })). Die Stände haben den Ton aus (muted); in „stufen“ startet eine Hörstufe deshalb
// über „Ton einschalten und starten“. Neue Szenen am Ende: „hoeren“ (jede Stufe des Pakets aus PACKS wie
// „noten-lesen“, mit Ton), „hoeren-ohne-ton“ (Startkarte bei Ton aus und ohne Web Audio, je Hörstufe aus PACKS) und
// „notenwerte-grundschlag“ (jede Stufe, deren Aufgaben q.pulse tragen: eine Aufgabe richtig, Grundschlag geprüft).
//
// Welle 15 D, AP 3: neue Szene am Ende „sicherung“ – Karte „Fortschritt sichern“ (seit Welle 15 G im Reiter „Sichern“) ohne und mit Tipp
// „Zum Home-Bildschirm“ (iPhone-userAgent), die Meldungen nach „Sicherung speichern“ (Download), bei einer fremden Datei,
// bei einer Datei aus einer neueren Version und nach „Laden“, dazu der Dialog „Sicherung laden?“ mit großen Zahlen
// (sicherungProbe in spiel.mjs; Texte aus src/sicherung.js, im Lauf mit sicherungDiff gegen die Seite geprüft).
//
// Welle 15 F, AP 4: neue Szene am Ende „mebis“ – Karte „In mebis als Lernpaket“ nach dem Download und nach einem
// Fehler; der mebis-Modus (index.html wie im Paket über paketIndexHtml, Ersatz-API_1484_11 im Fenster, kein
// localStorage): Frage nach dem Jahrgang des Pakets, Statistik mit der Jahrgangszeile, „Sichern“ mit dem mebis-Text, Dialog „Sicherung laden?“ mit „In
// mebis: …“, die Leisten (unlesbar, neuer, ohne API, Speichern fehlgeschlagen) und die Karte ohne Text. Der ganze Weg
// mit ZIP und Moodle-Rahmen steht in mebis.mjs.
//
// Welle 16, AP 3: Stufen früherer Bedeutung aus „Tonleitern“ (alt 1–3 → Paket „Ganz- und Halbtonschritte“, alt 4–13 →
// Tonleitern 1–10) über RENAMED_SCHRITTE; der neue Reiter „Tonschritte“ und die neuen Stufen kommen über PACKS und
// LEARN_TABS in die vorhandenen Szenen („stufen“, „lernen“); keine neue Szene.
//
// Welle Kadenz, AP 7a: das Paket „Kadenz und Akkordsymbole“ und der Reiter „Kadenz“ kommen über PACKS und LEARN_TABS in
// „stufen“ und „lernen“; neue Szene am Ende „kadenz“: mit vz 2, 4 und 7 (VZ_PROBE; Jahrgang 13 MuG, alles offen) der
// Reiter „Kadenz“ in „Lernen“ je Schlüssel (Tabellen der Auswahl, mit learnCardsHtml in Node nachgerechnet) und jede
// Stufe des Pakets aus PACKS wie „noten-lesen“ (levelScenes: Startkarte, Frage, richtig, daneben bzw. Teilerfolg,
// Vorführung); jede gezeigte Aufgabe steht im Vorrat der Stufe bei vz (kadenz-kern.vorrat, alle acht Stufen hängen von vz
// ab: KADENZ_MIT_VZ).
//
// Welle „Hören 2“, AP 6a: das Paket „Hören 2“ und der Reiter „Hören 2“ kommen über PACKS und LEARN_TABS in „stufen“,
// „lernen“ und (Hörstufen über level.hear) „hoeren“; neue Szene am Ende „hoeren2“: jede Stufe des Pakets aus PACKS mit
// Ton (klangScenes: Startkarte, dann zwei Aufgaben – ganz richtig, danach daneben bzw. Teilerfolg – mit je einem Bild
// vor und nach der Antwort in jedem Schritt, Vorführung Bild für Bild); die Stufen ohne Tonarten-Auswahl einmal mit der
// Voreinstellung, die Stufen aus KLANG_MIT_VZ (5–8) mit vz 2, 4 und 7 (VZ_PROBE; Jahrgang 13 MuG, alles offen), jede
// gezeigte Aufgabe aus dem Vorrat der Stufe (klang-kern.vorrat bei vz), der Untertitel auf der Startseite.
//
// Welle „Liedanfänge“, AP 5: Ziel /tmp/notenheld-pruefung-wlied/; neue Szene am Ende „lieder“ – Probe-Stände aus
// liederProbe() (spiel.mjs: leer = fresh(), voll = fresh() + fuegeHinzu, alle Plätze mit 3 Texten aus 60 Zeichen):
// die Lerntafel „Liedanfänge als Merkhilfe“ im Reiter „Hören“ mit beiden Gruppen (<details> offen) leer und voll, ein
// leerer Platz mit aufgeklapptem Feld nach „Hinzufügen“ (Meldung „Gespeichert.“), ein voller Platz mit der Meldung
// „voll“, die Hilfen der Stufen aus LIED_STUFEN (aus PACKS) je ohne und mit eigenen Beispielen. Was jedes Bild zeigen
// soll, wird vorher mit liederDiff gegen die Seite geprüft (Zahlen und längste Titel aus LIEDER).
//
// Playwright ist KEINE Abhängigkeit der App (siehe spiel.mjs). Aufruf bei laufendem Server:
//   python3 -m http.server 8080 &
//   node docs/screens/pruefung.mjs           (oder: BASE=… OUT=… SKALA=2 SEED=7 NUR=lehrkraft node …)
// SKALA: Pixel je CSS-Pixel (Vorgabe 1); NUR: nur Szenen, deren Name passt (zum Nachholen; Nummern weichen dann ab).
// Ende mit Code 1, wenn eine erwartete Ansicht fehlt oder die Seite einen Fehler meldet.
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";
import { loadPlaywright, launch, BASE, KEY, SEED_STATE, SEED_RANDOM, HOLD_TIMERS, vis, CUR, answerQuestion, goOn, renamed, packById, openLevel as openLevelOn, VZ_PROBE, hoerprobe, hoerprobeText, HOERPROBE_STAND,
  STOFF_IDS, STOFF_EXPECT, STOFF_CARD, stoffCardDiff, openStoffCard,
  vorschlagProbe, eigenDran, KLASSE_DIALOG, klasseDialogDiff,
  IPHONE_UA, sicherungProbe, SICHERUNG_VIEW, sicherungDiff, sicherungWaehlen, sicherungSpeichern,
  liederProbe, LIEDER_VIEW, liederDiff } from "./spiel.mjs";
import { PLAETZE, liederVon, fuegeHinzu, meldungEigen } from "../../src/lieder.js";
import { HEAR_NEED, HEAR_ON_START, HEAR_NONE, STOFF_RESULT } from "../../src/views/practice.js";
import { fresh, addDays, starsFor, isUnlocked, RENAMED_NOTEN, PAARE_NOTEN, RENAMED_AKKORDE, RENAMED_SCHRITTE, ENTFALLEN_AKKORDE, MIGRATION_DREIKLANG, ALTE_VOREINSTELLUNG_AKKORDE } from "../../src/store.js";
import { inBox, needsOf, due, reviewPlan, ABSTAENDE, setStoff, stoffOf, stoffPlan, stoffSuggest, isDueEntry } from "../../src/repeat.js";
import { usesNames, hasHelps } from "../../src/engine.js";
import { dranFor, sections, buildLink, VZ_WERTE, VZ_STANDARD, NEUE_PAKET_ID, ALTE_PAKET_ID } from "../../src/klasse.js";
import { STUFEN_MIT_VZ } from "../../src/packs/dreiklang-kern.js";
import { KADENZ_MIT_VZ, vorrat as kadenzVorrat } from "../../src/packs/kadenz-kern.js";
import { KLANG_MIT_VZ, vorrat as klangVorrat } from "../../src/packs/klang-kern.js";
import { learnCardsHtml } from "../../src/views/learn.js";
import { PACKS } from "../../src/packs/index.js";
import { HEAT_NOTES, statKey } from "../../src/packs/noten.js";
import { parseLink, klasseText } from "../../src/klasse.js";
import { paketIndexHtml, klasseWert, paketName, PAKET_DATEIEN, imPaket } from "../../src/mebis-paket.js";
import { MEBIS_ERSTELLT, MEBIS_NICHT } from "../../src/views/lehrkraft.js";
import { SICHERN_TEXT_MEBIS } from "../../src/views/sichern.js";
import { backupText, summary, dlgMebis, DLG_ERSETZT_MEBIS, SICHERUNG_FORMAT } from "../../src/sicherung.js";

const playwright = loadPlaywright();
const OUT = process.env.OUT || "/tmp/notenheld-pruefung-wlied/";
const TZ = "Europe/Berlin";
const HEUTE = "2026-11-26";
const UHR = new Date("2026-11-26T10:00:00+01:00");
const SEED = +(process.env.SEED || 7);
const SKALA = +(process.env.SKALA || 1);
const NUR = process.env.NUR ? new RegExp(process.env.NUR) : null;
const LOOKS = [
  { width: 420, scheme: "light", dir: "420-hell" },
  { width: 320, scheme: "dark", dir: "320-dunkel" },
];

/* ---------- Spielstände (Form wie fresh() in src/store.js; Zahlen erfunden für die Bilder) ---------- */

const d = (n) => addDays(HEUTE, n);
const lv = (best, played = 1, day = d(-1)) => ({ stars: starsFor(best), best, played, last: best, day });
const base = () => ({ ...fresh(), muted: true });
const LEER = base();
// Jahrgang (Voreinstellung aus klasse.js); vz nur, wenn es von 4 abweicht (kanonische Form wie store.setKlasse)
const withKlasse = (s, jahrgang, zweig = null, vz = VZ_STANDARD) => ({ ...s, klasse: { jahrgang, zweig, dran: dranFor(jahrgang, zweig), ...(vz !== VZ_STANDARD ? { vz } : {}) } });

// Stufen von „Noten lesen“ aus dem Paket (Welle 12). Die Stufen, an denen frühere Bilder hingen, heißen nach
// RENAMED_NOTEN (alt 7 „Noten mit Vorzeichen“ → 12, alt 3 → 5); geprüft wird, dass sie ohne Hilfen sind.
const NOTEN = PACKS.find((p) => p.id === "noten").levels;
const LEVEL = Object.fromEntries(PACKS.flatMap((p) => p.levels.map((l) => [l.id, l])));
const boxId = (id, names) => {
  const l = LEVEL[id];
  if (!l || !inBox(l) || usesNames(l) !== names) throw new Error(`pruefung.mjs: ${id} passt nicht (gibt es nicht, hat Hilfen oder falsche Eingabe)`);
  return id;
};
const NOTEN_NAMES = boxId(RENAMED_NOTEN["noten-7"], true);    // Namensraster
const NOTEN_LETTERS = boxId(RENAMED_NOTEN["noten-3"], false); // Buchstaben bzw. Klaviatur
// erste Stufe ohne Hilfen (für „Geschafft – kommt morgen …“) und die Stufen davor (als geschafft eingetragen)
const NOTEN_FIRST_BOX = NOTEN.find((l) => inBox(l) && !usesNames(l));
const NOTEN_BEFORE = NOTEN.slice(0, NOTEN.indexOf(NOTEN_FIRST_BOX)).map((l) => l.id);
// Grundlage von Intervalle 3 aus „Noten lesen“ (fällig bzw. schwach in grundlagenOk)
const GRUND_I3 = needsOf(PACKS, "intervall-3").find((id) => id.startsWith("noten-"));
// Paket „Dreiklänge“ (Welle 13) und die Stufen gleichen Inhalts wie früher akkorde-6 (im Kasten, lange Auswahltexte)
// und akkorde-1 (Startkarte mit Empfehlung: ohne Hilfen, mit Voraussetzungen)
const DK = packById(NEUE_PAKET_ID);
const DK_BOX = renamed("pruefung.mjs", RENAMED_AKKORDE, "akkorde-6", { box: true, names: false, input: "choices" }, "im Kasten");
const DK_CARD = renamed("pruefung.mjs", RENAMED_AKKORDE, "akkorde-1", { box: true, needs: true }, "Startkarte mit Empfehlung");
const DK_VZ = DK.levels.filter((l) => STUFEN_MIT_VZ.includes(l.no));
for (const l of DK_VZ) if (typeof l.subtitle !== "function") throw new Error(`pruefung.mjs: ${l.id} hängt von vz ab, Untertitel ist aber keine Funktion`);
// Welle Kadenz, AP 7a: Paket „Kadenz und Akkordsymbole“; die Stufen mit Tonarten-Auswahl (KADENZ_MIT_VZ, alle acht)
const KD = packById("kadenz");
const KD_VZ = KD.levels.filter((l) => KADENZ_MIT_VZ.includes(l.no));
if (KD_VZ.length !== KADENZ_MIT_VZ.length || KD_VZ.length !== KD.levels.length) throw new Error(`pruefung.mjs: KADENZ_MIT_VZ (${KADENZ_MIT_VZ.join(", ")}) passt nicht zum Paket (${KD.levels.length} Stufen)`);
for (const l of KD_VZ) if (typeof l.subtitle !== "function") throw new Error(`pruefung.mjs: ${l.id} hängt von vz ab, Untertitel ist aber keine Funktion`);
// Welle „Hören 2“, AP 6a: Paket „Hören 2“; die Stufen mit Tonarten-Auswahl (KLANG_MIT_VZ, 5–8), alle Stufen Hörstufen
const KL = packById("klang");
const KL_VZ = KL.levels.filter((l) => KLANG_MIT_VZ.includes(l.no));
// Welle „Liedanfänge“, AP 5: Probe vor dem Lauf (bricht ab, wenn LIED_STUFEN keine Stufen mit Hilfen sind)
const LIED_PROBE = liederProbe();
if (KL_VZ.length !== KLANG_MIT_VZ.length || !KL_VZ.length || KL_VZ.length >= KL.levels.length) throw new Error(`pruefung.mjs: KLANG_MIT_VZ (${KLANG_MIT_VZ.join(", ")}) passt nicht zum Paket (${KL.levels.length} Stufen)`);
for (const l of KL_VZ) if (typeof l.subtitle !== "function") throw new Error(`pruefung.mjs: ${l.id} hängt von vz ab, Untertitel ist aber keine Funktion`);
for (const l of KL.levels) if (!l.hear) throw new Error(`pruefung.mjs: ${l.id} ist keine Hörstufe`);
// Welle 14, AP 6: Hörstufen und Stufen mit Grundschlag aus PACKS (level.hear bzw. jede Aufgabe mit q.pulse)
const HOER = PACKS.flatMap((p) => p.levels).filter((l) => l.hear);
const PULS = PACKS.flatMap((p) => p.levels).filter((l) => !l.hear && l.items && l.items.length && Array.from({ length: 20 }, () => l.question(null)).some((q) => q.pulse === true));
if (!HOER.length) throw new Error("pruefung.mjs: keine Hörstufe in PACKS");
if (!PULS.length) throw new Error("pruefung.mjs: keine Stufe mit Grundschlag (q.pulse) in PACKS");
// Welle 16 (PLAN AP 3): Stufen früherer Bedeutung aus „Tonleitern“ über RENAMED_SCHRITTE (alt 1–3 → Tonschritte 1–3,
// alt 12 → Tonleitern 9), Eigenschaft geprüft: TS_1 erste Stufe (mit Hilfen), TS_2 mit Hilfen, TS_3 im Kasten mit zwei
// Knöpfen (zweite Runde „Wiederholen“), TL_NEEDY Startkarte mit Empfehlung (mit Hilfen, zwei Schritte, Voraussetzungen)
const TS_1 = renamed("pruefung.mjs", RENAMED_SCHRITTE, "tonleitern-1", { helps: true, guess: true }, "Fortschritt „Tonleitern 1“");
const TS_2 = renamed("pruefung.mjs", RENAMED_SCHRITTE, "tonleitern-2", { helps: true }, "Stand „faellig“");
const TS_3 = renamed("pruefung.mjs", RENAMED_SCHRITTE, "tonleitern-3", { box: true, guess: true, input: "choices" }, "zweite Runde „Wiederholen“, zwei Knöpfe");
const TL_NEEDY = renamed("pruefung.mjs", RENAMED_SCHRITTE, "tonleitern-12", { helps: true, twoSteps: true, needs: true }, "Startkarte mit Empfehlung");
const nameOf = (id) => { for (const p of PACKS) { const l = p.levels.find((x) => x.id === id); if (l) return `${p.short || p.title} ${l.no}`; } return id; };

// Notenkarte: einige Antworten je Note, zuletzt meist richtig, ein paar Noten unsicher oder langsam
function someNotes() {
  const notes = {};
  const all = [...HEAT_NOTES.treble, ...HEAT_NOTES.bass, ...HEAT_NOTES.acc];
  all.forEach((it, i) => {
    if (i % 5 === 4) return; // ein Teil noch neu
    const bad = i % 7 === 2 ? 4 : i % 3 === 0 ? 1 : 0, ok = 6 + (i % 4);
    const hist = ("1".repeat(ok) + "0".repeat(bad)).slice(-10);
    const slow = i % 6 === 1;
    notes[statKey(it.n, it.clef)] = { ok, bad, sec: (slow ? 4.6 : 1.8) * ok, timed: ok, last: d(-1), hist, hsec: Array(Math.min(ok, 10)).fill(slow ? 4.6 : 1.8) };
  });
  return notes;
}

// Fälligkeit in n Tagen, höchstens im Abstand des Fachs (1 · 3 · 7 · 14 · 30 Tage, repeat.js) – ein Eintrag, der später
// fällig wäre, als sein Fach erlaubt, gilt in der App als „Uhr war vorgestellt“ und ist sofort fällig
const kommt = (fach, n) => d(Math.min(n, ABSTAENDE[fach - 1]));
// Fortschritt nach etwa zwei Wochen: Noten lesen ganz, Notenwerte bis 5, Intervalle bis 3, Tonschritte 1 (früher Tonleitern 1);
// im Karteikasten die geschafften Stufen ohne Hilfen, nichts fällig (nächste morgen)
function fort() {
  const s = base();
  Object.assign(s, { xp: 2140, dayStreak: 4, lastDay: d(-1), answered: 380, correct: 312, bestCombo: 14, blitzRecord: 21, current: "intervall-3" });
  // Noten lesen: alle Stufen des Pakets gespielt (erfundene Zahlen 8 bis 10, je Stufe ein Tag später)
  s.levels = {
    ...Object.fromEntries(NOTEN.map((l, i) => [l.id, lv(8 + ((i * 7) % 3), 1 + (i % 3), d(-14 + Math.floor(i * 9 / NOTEN.length)))])),
    "notenwerte-1": lv(10, 1, d(-10)), "notenwerte-2": lv(9, 1, d(-10)), "notenwerte-3": lv(9, 1, d(-9)),
    "notenwerte-4": lv(8, 2, d(-7)), "notenwerte-5": lv(9, 1, d(-6)),
    "intervall-1": lv(9, 2, d(-4)), "intervall-2": lv(8, 1, d(-3)), "intervall-3": lv(8, 1, d(-2)),
    [TS_1]: lv(8, 1, d(-2)),
  };
  // Kasten: die Stufen von „Noten lesen“ ohne Hilfen, Fach 5 … 2 (erfunden), die vorletzte mit zuletzt: null wie nach
  // der Umstellung; nichts fällig. Die Fälligkeit liegt nie weiter weg als der Abstand des Fachs (kommt): sonst hält
  // die App die Uhr für vorgestellt und zeigt die Stufe heute als fällig (repeat.js, dueDay) – so standen seit Welle 12
  // „Noten lesen“ 12 und 15 (Fach 2, fällig in 7 bzw. 6 Tagen) in jeder Runde „Wiederholen“ statt der gewollten Stufen
  // (Prüfung Welle 13, Schritt 7). Unten wird geprüft, was in jedem Stand wirklich fällig ist (PLAN_ERWARTET).
  const nb = NOTEN.filter(inBox);
  s.rep = {
    ...Object.fromEntries(nb.map((l, i) => { const fach = Math.max(2, 5 - i); return [l.id, { fach, faellig: kommt(fach, 2 + ((i * 3) % 7)), zuletzt: i === nb.length - 2 ? null : d(-1 - (i % 4)) }]; })),
    "notenwerte-3": { fach: 3, faellig: d(3), zuletzt: d(-4) },
    "notenwerte-5": { fach: 2, faellig: d(2), zuletzt: d(-1) }, "intervall-2": { fach: 1, faellig: d(1), zuletzt: d(-3) },
  };
  s.notes = someNotes();
  return s;
}
const NICHTS = fort();
// vier Stufen fällig: die Runde nimmt drei (Namensraster, Auswahlknöpfe, zwei Schritte), danach „Noch eine Wiederholung“
// mit der vierten (zwei Knöpfe). Welle 16: „Ganz- und Halbtonschritte“ steht in PACKS vor „Intervalle“ – bei gleichem
// Fälligkeitstag nähme die erste Runde TS_3 statt Intervalle 4 (die Prüfung unten brach so ab); Intervalle 4 ist
// deshalb seit gestern fällig (einen Tag früher gespielt), TS_3 seit heute.
function faellig() {
  const s = fort();
  Object.assign(s.levels, { "intervall-4": lv(8, 1, d(-4)), [TS_2]: lv(9, 1, d(-3)), [TS_3]: lv(8, 1, d(-2)) });
  Object.assign(s.rep, {
    [NOTEN_NAMES]: { fach: 2, faellig: d(-2), zuletzt: d(-5) }, "notenwerte-5": { fach: 1, faellig: d(-1), zuletzt: d(-2) },
    "intervall-4": { fach: 2, faellig: d(-1), zuletzt: d(-4) }, [TS_3]: { fach: 1, faellig: d(0), zuletzt: d(-2) },
  });
  return s;
}
// weiter fortgeschritten: alle Pakete gespielt; fällig Buchstaben (NOTEN_LETTERS), nur Namensraster (Intervalle 9) und
// lange Auswahltexte (DK_BOX, Dreiklänge 10)
function weit() {
  const s = fort();
  for (const p of PACKS) for (const l of p.levels) if (!s.levels[l.id]) s.levels[l.id] = lv(8, 1, d(-2));
  Object.assign(s.rep, {
    [NOTEN_LETTERS]: { fach: 3, faellig: d(-1), zuletzt: d(-8) }, "intervall-9": { fach: 2, faellig: d(0), zuletzt: d(-3) },
    [DK_BOX]: { fach: 1, faellig: d(0), zuletzt: d(-1) },
  });
  return s;
}
// Startkarten mit „Dafür brauchst du“: alle Stufen offen (Demo), Grundlagen nie gespielt → Empfehlung „noch nicht geübt“
const OFFEN = { ...base(), unlockAll: true };
const NEEDY = ["intervall-3", TL_NEEDY, DK_CARD, "notenwerte-6"];
// Was in den Ständen wirklich fällig ist, mit den Funktionen der App gerechnet (Regel in CLAUDE.md: das Skript prüft die
// Eigenschaft, wegen der es einen Stand braucht, und bricht ab, wenn sie nicht stimmt): „nichts fällig“ ist leer; die
// Runden „Wiederholen“ nehmen genau die Stufen, die die Beschreibungen der Bilder nennen.
const PLAN_ERWARTET = {
  faellig: [NOTEN_NAMES, "notenwerte-5", "intervall-4"],   // Runde 1; danach bleibt TS_3 für „Noch eine Wiederholung“
  weit: [NOTEN_LETTERS, "intervall-9", DK_BOX],            // Runden 3 und 4
};
{
  const ids = (s) => reviewPlan(s, PACKS, HEUTE).map((e) => e.id);
  const off = due(NICHTS, PACKS, HEUTE);
  if (off.length) throw new Error(`pruefung.mjs: im Stand „nichts fällig“ ist fällig: ${off.join(", ")}`);
  for (const [name, mk] of [["faellig", faellig], ["weit", weit]]) {
    if (ids(mk()).join() !== PLAN_ERWARTET[name].join()) throw new Error(`pruefung.mjs: Stand „${name}“ – die Runde „Wiederholen“ nimmt ${ids(mk()).join(", ")} statt ${PLAN_ERWARTET[name].join(", ")} (fällig: ${due(mk(), PACKS, HEUTE).join(", ")})`);
  }
  const rest = due(faellig(), PACKS, HEUTE).filter((id) => !PLAN_ERWARTET.faellig.includes(id));
  if (rest.join() !== TS_3) throw new Error(`pruefung.mjs: Stand „faellig“ – für die zweite Runde bleibt ${rest.join(", ") || "nichts"} statt ${TS_3}`);
}
// „Wiederholen nach Stoff“ (Welle 15 C, AP 6): Stand „faellig“ mit Jahrgang 7; gewählt sind eine fällige Stufe, eine
// offene nie gespielte und eine gespielte, nicht fällige (aus STOFF_IDS mit den Funktionen der App gesucht). Die Runde
// nimmt sie in dieser Reihenfolge (fällig → nie im Kasten → übrige; geprüft mit stoffPlan), der Vorschlag für
// Jahrgang 7 ist nicht leer (stoffSuggest).
function stoffStand() {
  const s = withKlasse(faellig(), 7);
  const pack = (id) => PACKS.find((p) => p.levels.some((l) => l.id === id));
  const open = STOFF_IDS.filter((id) => isUnlocked(s, pack(id), id) && !LEVEL[id].hear);
  const dueId = due(s, PACKS, HEUTE).find((id) => open.includes(id));
  const never = open.find((id) => !(s.levels[id] || {}).played && !s.rep[id]);
  const other = open.find((id) => (s.levels[id] || {}).played && s.rep[id] && !isDueEntry(s.rep[id], HEUTE));
  if (!dueId || !never || !other) throw new Error(`pruefung.mjs: Stand „stoff“ – fällig ${dueId}, nie gespielt ${never}, gespielt ${other}`);
  setStoff(s, PACKS, [dueId, never, other]);
  return { s, dueId, never, other };
}
{
  const { s, dueId, never, other } = stoffStand();
  const plan = stoffPlan(s, PACKS, HEUTE, { sound: true }).map((e) => e.id);
  if (plan.join() !== [dueId, never, other].join()) throw new Error(`pruefung.mjs: Stand „stoff“ – Plan ${plan.join(", ")} statt ${[dueId, never, other].join(", ")}`);
  if (stoffOf(s, PACKS).length !== 3 || !stoffSuggest(s, PACKS).length) throw new Error("pruefung.mjs: Stand „stoff“ – Auswahl oder Vorschlag stimmt nicht");
}

// … Grundlagen geschafft (9 von 10, gestern, nicht fällig) → keine Empfehlung; mit GRUND_I3 fällig bzw. zuletzt 6 von 10.
// Die Grundlagen kommen aus needsOf (seit Welle 12; vorher von Hand aufgezählt)
function grundlagenOk(extra = {}) {
  const s = { ...base(), unlockAll: true };
  for (const id of new Set(NEEDY.flatMap((x) => needsOf(PACKS, x)))) {
    s.levels[id] = lv(9, 1, d(-1));
    s.rep[id] = { fach: 2, faellig: d(2), zuletzt: d(-1) };
  }
  if (extra.faellig) s.rep[GRUND_I3] = { fach: 2, faellig: d(0), zuletzt: d(-3) };
  if (extra.schwach) s.levels[GRUND_I3] = { ...lv(6, 2, d(-1)), best: 9, stars: 3 };
  return s;
}

/* ---------- Ablauf ---------- */

const names = new Map(); // Name → { no, desc }
const errors = [];
let shots = 0, tiles = 0;
const TAKEN = {}; // Ordner → Namen der Bilder, die es schon gibt
const TEIL = 1200;

async function scene(browser, look, name, fn) {
  if (NUR && !NUR.test(name)) return;
  const contexts = [];
  const taken = (TAKEN[look.dir] ||= new Set());
  // Neue Seite mit Spielstand (null = leerer Speicher) und Adresse (z. B. "#klasse=6")
  // ua: eigener userAgent (Welle 15 D: iPhone für den Tipp „Zum Home-Bildschirm“)
  // mebis (Welle 15 F): { klasse, daten, commit, api } – index.html wie im Lernpaket (data-modus="mebis", data-klasse), eine
  // Ersatz-API_1484_11 im Fenster mit den Elementen daten (commit: false = Commit scheitert); kein Spielstand in
  // localStorage; api: false = ohne Ersatz-API. ignore: Konsolenfehler, die zur Szene gehören (z. B. eine absichtlich fehlende Datei)
  const page = async (state, hash = "", { audio = true, ua = null, mebis = null, ignore = null } = {}) => {
    const ctx = await browser.newContext({
      viewport: { width: look.width, height: 900 }, deviceScaleFactor: SKALA, colorScheme: look.scheme,
      serviceWorkers: "block", locale: "de-DE", timezoneId: TZ, acceptDownloads: true, ...(ua ? { userAgent: ua } : {}),
    });
    contexts.push(ctx);
    await ctx.addInitScript(SEED_RANDOM, SEED);
    await ctx.addInitScript(HOLD_TIMERS);
    // Hörprobe (Ersatz-AudioContext); audio: false = Gerät ohne Web Audio
    if (audio) await hoerprobe(ctx);
    else await ctx.addInitScript(() => { delete window.AudioContext; delete window.webkitAudioContext; });
    if (mebis) {
      if (mebis.api !== false) await ctx.addInitScript(MOODLE_API, { daten: mebis.daten || {}, commit: mebis.commit !== false });
      await ctx.route((u) => u.href.split("#")[0] === BASE, async (route) => {
        const html = await (await route.fetch()).text();
        await route.fulfill({ status: 200, contentType: "text/html; charset=utf-8", body: paketIndexHtml(html, mebis.klasse || "") });
      });
    } else await ctx.addInitScript(SEED_STATE, { key: KEY, state: state === null ? null : JSON.stringify(state) });
    const pg = await ctx.newPage();
    await pg.clock.setFixedTime(UHR);
    pg.on("pageerror", (e) => errors.push(`${look.dir} ${name}: ${e}`));
    pg.on("console", (m) => { if (m.type() === "error" && !(ignore && ignore.test(m.text()))) errors.push(`${look.dir} ${name}: ${m.text()}`); });
    await pg.goto(BASE + hash);
    await pg.evaluate(() => document.fonts.ready);
    await pg.waitForTimeout(400);
    return pg;
  };
  // Ganze Seite: das Fenster wächst auf die Höhe der Seite (so steht die feste untere Leiste wirklich unten und
  // nicht mitten über dem Inhalt, wie bei fullPage), danach wieder 900 px. Lange Seiten zusätzlich in Teilen von
  // TEIL px Höhe (mit Überlappung) in <ordner>/teile/, damit sie verkleinert lesbar bleiben. Mit offenem Dialog
  // (Bestätigung des Links, großer QR-Code) nur der Bildschirm, wie die Schülerin oder die Lehrkraft ihn sieht.
  const shot = async (pg, file, desc) => {
    const modal = await pg.evaluate(() => !!document.querySelector("dialog[open]"));
    // jeder Name nur einmal je Ordner – ein zweites Bild gleichen Namens überschriebe das erste still
    if (taken.has(file)) errors.push(`${look.dir} ${name}: Bild „${file}“ zweimal (das zweite überschreibt das erste)`);
    taken.add(file);
    if (!names.has(file)) names.set(file, { no: names.size + 1, desc: modal ? `${desc} (nur der Bildschirm, 900 px hoch, Dialog offen)` : desc });
    const { no } = names.get(file);
    const stem = `${String(no).padStart(3, "0")}-${file}`;
    await pg.evaluate(() => window.scrollTo(0, 0));
    if (modal) {
      await pg.waitForTimeout(150);
      await pg.screenshot({ path: join(OUT, look.dir, `${stem}.png`), animations: "disabled" });
      shots++;
      return;
    }
    const height = () => pg.evaluate(() => Math.ceil(document.documentElement.scrollHeight));
    let h = await height();
    for (let i = 0; i < 3; i++) {
      await pg.setViewportSize({ width: look.width, height: Math.max(900, h) });
      await pg.waitForTimeout(150);
      const h2 = await height();
      if (h2 <= Math.max(900, h)) break;
      h = h2;
    }
    h = Math.max(900, h);
    await pg.screenshot({ path: join(OUT, look.dir, `${stem}.png`), animations: "disabled" });
    if (h > TEIL * 1.25) {
      mkdirSync(join(OUT, look.dir, "teile"), { recursive: true });
      for (let y = 0, k = 1; y < h - 100; y += TEIL - 100, k++) {
        await pg.screenshot({ path: join(OUT, look.dir, "teile", `${stem}-${k}.png`), animations: "disabled",
          clip: { x: 0, y, width: look.width, height: Math.min(TEIL, h - y) } });
        tiles++;
      }
    }
    await pg.setViewportSize({ width: look.width, height: 900 });
    await pg.waitForTimeout(100);
    shots++;
  };
  const need = async (pg, sel, what) => { if (!(await vis(pg, sel))) { errors.push(`${look.dir} ${name}: ${what} fehlt (${sel})`); return false; } return true; };
  try {
    await fn({ page, shot, need, look });
  } catch (e) {
    errors.push(`${look.dir} ${name}: ${e.message.split("\n")[0]}`);
  }
  for (const c of contexts) await c.close();
}

// Für addInitScript (Welle 15 F): Ersatz-API_1484_11 von Moodle im obersten Fenster (im Speicher; 403 für ein nie
// gesetztes Element; commit false → Commit scheitert mit 391). window.__daten und __log zum Nachsehen.
const MOODLE_API = ({ daten, commit }) => {
  if (window.top !== window) return;
  window.__daten = Object.assign({ "cmi.exit": "", "cmi.completion_status": "not attempted" }, daten);
  window.__log = [];
  let code = "0", gestartet = false;
  window.API_1484_11 = {
    Initialize() { __log.push(["Initialize"]); if (gestartet) { code = "103"; return "false"; } gestartet = true; code = "0"; return "true"; },
    GetValue(el) { __log.push(["GetValue", el]); if (!(el in __daten)) { code = "403"; return ""; } code = "0"; return __daten[el]; },
    SetValue(el, v) { __log.push(["SetValue", el]); if (el === "cmi.suspend_data" && String(v).length > 64000) { code = "406"; return "false"; } __daten[el] = String(v); code = "0"; return "true"; },
    Commit() { __log.push(["Commit"]); if (!commit) { code = "391"; return "false"; } code = "0"; return "true"; },
    Terminate() { __log.push(["Terminate"]); gestartet = false; return "true"; },
    GetLastError() { return code; }, GetErrorString() { return ""; }, GetDiagnostic() { return ""; },
  };
};

// kleine Bausteine
const home = async (pg) => { await pg.click('.tab[data-view="home"]'); await pg.waitForTimeout(200); };
// Stufe öffnen (spiel.openLevel: klappt „Darüber hinaus“ auf, wenn die Stufe dort steht; bricht ab, wenn danach eine
// andere Stufe offen ist)
const openLevel = (pg, id) => openLevelOn(pg, id, "pruefung.mjs");
const startRound = async (pg) => { await pg.click("#pStart"); await pg.waitForSelector("#pPlay:not([hidden])"); await pg.waitForTimeout(250); };
const openHelps = async (pg) => {
  if ((await vis(pg, "#pHelps")) && !(await pg.evaluate("document.querySelector('#pHelps').open"))) { await pg.click("#pHelps summary"); await pg.waitForTimeout(250); }
};
const hold = (pg) => pg.evaluate("window.__hold = true");
const release = (pg) => pg.evaluate("window.__release()");
// sichtbare Knöpfe „Nächste Aufgabe“ (wie NEXT_COUNT in ueberlauf.mjs)
const nextCount = (pg) => pg.evaluate(() => [...document.querySelectorAll("button")].filter((b) => {
  if (b.textContent.trim() !== "Nächste Aufgabe") return false;
  for (let a = b; a && a.nodeType === 1; a = a.parentElement) { const s = getComputedStyle(a); if (s.display === "none" || s.visibility === "hidden") return false;
    if (a.tagName === "DETAILS" && !a.open && a !== b) return false; }
  const r = b.getBoundingClientRect(); return r.width > 0.5 && r.height > 0.5;
}).length);
// Aufgabe beantworten und nach den Schritten fotografieren. shots: { [s]: [datei, beschreibung] } je Schritt (Index)
// oder "last" für den letzten Schritt. Richtige Antworten halten das Weitergehen an, bis das Foto da ist.
async function answerShot(pg, shot, right, files = {}) {
  return answerQuestion(pg, right, async (label, s) => {
    const info = await pg.evaluate("({ steps: window.__q.steps ? window.__q.steps.length : 1 })");
    const f = s === info.steps - 1 ? files.last || files[s] : files[s];
    if (f) await shot(pg, f[0], f[1]);
    await release(pg);
  }, errors, async (s, want) => { if (want) await hold(pg); });
}
// Vorführung öffnen und jedes Bild fotografieren (prefix-bild-01 …); gibt die Zahl der Bilder zurück
async function demoFrames(pg, shot, prefix, desc) {
  await pg.click("#pHelpsBody [data-demo-btn]"); await pg.waitForTimeout(350);
  let k = 1;
  await shot(pg, `${prefix}-bild-${String(k).padStart(2, "0")}`, `${desc}, Bild ${k}`);
  const next = pg.locator('#pHelpsBody .demo [data-act="next"]');
  while (k < 60 && (await next.isVisible()) && !(await next.isDisabled())) {
    await next.click(); await pg.waitForTimeout(120); k++;
    await shot(pg, `${prefix}-bild-${String(k).padStart(2, "0")}`, `${desc}, Bild ${k}`);
  }
  return k;
}
// Eine Stufe Szene für Szene (Welle 12 für „Noten lesen“, seit Welle 13 auch für „Dreiklänge“). Mit Hilfen: Startkarte,
// Frage mit offenen Hilfen, ganz richtig (nach jedem Schritt), Schritt 1 daneben (Teilerfolg bzw. daneben),
// Vorführung Bild für Bild. Ohne Hilfen: Startkarte, Auflösung nach „daneben“.
// Seit Welle Kadenz (AP 7a) mit Wahlen: pre vor jedem Bildnamen (z. B. "vz-7-"), zusatz hinter dem Titel in jeder
// Beschreibung, pruefe(n) nach dem Erscheinen der n-ten Aufgabe (1, 2); ohne Wahlen wie bisher.
async function levelScenes(pg, shot, l, { pre = "", zusatz = "", pruefe = null } = {}) {
  const id = pre + l.id, t = title(l.id) + zusatz;
  await openLevel(pg, l.id);
  await shot(pg, `${id}-startkarte`, `Startkarte ${t}`);
  await startRound(pg); await openHelps(pg);
  if (pruefe) await pruefe(1);
  const info = await pg.evaluate(CUR);
  const two = info.steps > 1, kinds = info.kinds.join(" → ");
  await shot(pg, `${id}-frage`, `${t}: Frage${hasHelps(l) ? " mit offenen Hilfen" : ""} (Antwort: ${kinds})`);
  if (!hasHelps(l)) {
    await answerShot(pg, shot, false, { last: [`${id}-daneben`, `${t}: Auflösung nach „daneben“`] });
    return;
  }
  await answerShot(pg, shot, true, { ...(two ? { 0: [`${id}-richtig-schritt-1`, `${t}: erster Schritt richtig`] } : {}), last: [`${id}-richtig`, `${t}: Rückmeldung „Richtig!“, wartet auf „Nächste Aufgabe“`] });
  await goOn(pg); await openHelps(pg);
  if (pruefe) await pruefe(2);
  await answerShot(pg, shot, two ? [false, true] : false, { ...(two ? { 0: [`${id}-daneben-schritt-1`, `${t}: erster Schritt daneben, „Weiter zu Schritt 2“`] } : {}), last: [`${id}-${two ? "teilerfolg" : "daneben"}`, `${t}: ${two ? "nur der zweite Schritt richtig (Teilerfolg)" : "Rückmeldung nach „daneben“ mit Auflösung"}`] });
  if (await vis(pg, "#pHelpsBody [data-demo-btn]")) await demoFrames(pg, shot, `${id}-vorfuehrung`, `${t}: Vorführung zur Aufgabe`);
  await goOn(pg);
}
// Welle „Hören 2“, AP 6a: eine Aufgabe Schritt für Schritt mit je einem Bild vor der Antwort (nach dem Ende der
// Hörsperre und der Hörprobe) und nach der Antwort (Rückmeldung; eine richtige Antwort hält das Weitergehen an, bis das
// Bild da ist). art steht im Bildnamen (richtig, daneben, teilerfolg)
async function stepShots(pg, shot, right, id, t, art) {
  return answerQuestion(pg, right, async (label, s) => {
    await shot(pg, `${id}-${art}-schritt-${s + 1}-nach`, `${t}: ${label}`);
    await release(pg);
  }, errors, async (s, want) => {
    await shot(pg, `${id}-${art}-schritt-${s + 1}-vor`, `${t}: Schritt ${s + 1} vor der Antwort (wird ${want ? "richtig" : "daneben"} beantwortet)`);
    if (want) await hold(pg);
  });
}
// Welle „Hören 2“, AP 6a: eine Stufe von „Hören 2“: Startkarte, erste Aufgabe ganz richtig, zweite daneben (zwei
// Schritte: erst daneben, dann richtig – Teilerfolg), je Schritt ein Bild vor und nach der Antwort, bei Stufen mit
// Hilfen die Vorführung Bild für Bild. pre vor jedem Bildnamen, zusatz hinter dem Titel, pruefe(n) nach dem Erscheinen
// der n-ten Aufgabe
async function klangScenes(pg, shot, l, { pre, zusatz = "", pruefe }) {
  const id = pre + l.id, t = title(l.id) + zusatz;
  await openLevel(pg, l.id);
  await shot(pg, `${id}-startkarte`, `Startkarte ${t}`);
  await startRound(pg); await openHelps(pg);
  await pruefe(1);
  await stepShots(pg, shot, true, id, t, "richtig");
  await goOn(pg); await openHelps(pg);
  await pruefe(2);
  const two = (await pg.evaluate(CUR)).steps > 1;
  await stepShots(pg, shot, two ? [false, true] : false, id, t, two ? "teilerfolg" : "daneben");
  if (hasHelps(l) && (await vis(pg, "#pHelpsBody [data-demo-btn]"))) await demoFrames(pg, shot, `${id}-vorfuehrung`, `${t}: Vorführung zur Aufgabe`);
  await goOn(pg);
}
const norm = (t) => String(t || "").replace(/\u00ad/g, "").replace(/\s+/g, " ").trim();
// Titel ohne weiches Trennzeichen (Dominant\u00adseptakkord, Welle 13) für Beschreibungen
const title = (id) => { for (const p of PACKS) { const l = p.levels.find((x) => x.id === id); if (l) return `${p.title}, Stufe ${l.no} „${norm(l.title)}“`; } return id; };

const SCENES = [
  ["startseite", async ({ page, shot, need }) => {
    let pg = await page(LEER);
    await shot(pg, "start-leer", "Startseite, leerer Spielstand: Karte „Heute“ mit „Starten: Noten lesen, Stufe 1“ und dem Satz zum Kasten, alle Pakete");
    pg = await page(faellig());
    await need(pg, "#homeReview", "Knopf „Wiederholung starten“");
    await shot(pg, "start-heute-faellig", "Startseite, vier Stufen fällig: Karte „Wiederholen“ (10 Aufgaben aus drei Stufen), „Weiter üben“, „↻ wieder dran“ an den fälligen Stufen");
    pg = await page(NICHTS);
    await shot(pg, "start-nichts-faellig", "Startseite, nichts fällig: „Bereit für eine Runde?“, Serie (4 Tage, bis gestern), „Nächste Wiederholung: morgen“");
    pg = await page(withKlasse(LEER, 5));
    await shot(pg, "start-jahrgang-5", "Startseite mit Jahrgang 5 (neu, ohne Fortschritt): „Jetzt dran“ mit Paketnamen, „Darüber hinaus“ zugeklappt");
    const s7 = withKlasse(fort(), 7);
    pg = await page(s7);
    await shot(pg, "start-jahrgang-7", `Startseite mit Jahrgang 7 (Fortschritt nach zwei Wochen): „Jetzt dran“ (${sections(s7, PACKS).jetzt.map(nameOf).join(", ")}), „Schon dran gewesen“ je Paket`);
    pg = await page(withKlasse(fort(), 9));
    await shot(pg, "start-jahrgang-9", "Startseite mit Jahrgang 9: „Jetzt dran“ leer – „In Jahrgang 9 kommt nichts Neues dazu …“");
    if (await need(pg, '#levelList [data-sec="hinaus"]:not([open]) > summary', "„Darüber hinaus“ (zu)")) {
      await pg.click('#levelList [data-sec="hinaus"] > summary'); await pg.waitForTimeout(200);
      await shot(pg, "start-jahrgang-9-darueber-hinaus", "Startseite mit Jahrgang 9, „Darüber hinaus“ aufgeklappt");
    }
  }],
  ["startkarten", async ({ page, shot, need }) => {
    let pg = await page(OFFEN);
    for (const id of NEEDY) {
      await openLevel(pg, id); await need(pg, "#pBasicsWhy", "Grund der Empfehlung");
      await shot(pg, `startkarte-${id}-mit-empfehlung`, `Startkarte ${title(id)}: „Dafür brauchst du: …“, Empfehlung (Grundlage noch nicht geübt), „Grundlagen wiederholen“ vor „Runde starten“`);
    }
    pg = await page(grundlagenOk());
    for (const id of NEEDY) {
      await openLevel(pg, id); await need(pg, "#pNeeds", "„Dafür brauchst du“");
      await shot(pg, `startkarte-${id}-ohne-empfehlung`, `Startkarte ${title(id)}: „Dafür brauchst du: …“ ohne Empfehlung (Grundlagen geschafft), „Grundlagen wiederholen“ als ruhiger Knopf unter „Runde starten“`);
    }
    pg = await page(grundlagenOk({ faellig: true }));
    await openLevel(pg, "intervall-3");
    await shot(pg, "startkarte-intervall-3-grund-faellig", `Startkarte Intervalle 3: Empfehlung, weil „${LEVEL[GRUND_I3].skill || LEVEL[GRUND_I3].title}“ (${nameOf(GRUND_I3)}) wieder dran ist`);
    pg = await page(grundlagenOk({ schwach: true }));
    await openLevel(pg, "intervall-3");
    await shot(pg, "startkarte-intervall-3-grund-schwach", `Startkarte Intervalle 3: Empfehlung, weil „${LEVEL[GRUND_I3].skill || LEVEL[GRUND_I3].title}“ (${nameOf(GRUND_I3)}) zuletzt unter 8 von 10 lag`);
  }],
  ["wiederholen", async ({ page, shot, need }) => {
    // Runde 1: NOTEN_NAMES (Namensraster) alles richtig (sitzt), Notenwerte 5 zweimal daneben („noch wacklig“ mit Knopf zum Üben),
    // Intervalle 4 einmal Teilerfolg („fast“: ein Fehler bei 3 oder 4 Aufgaben, Korrektur W-B2; ohne Knopf, Nachprüfung)
    let pg = await page(faellig());
    await pg.click("#homeReview"); await pg.waitForTimeout(300);
    const seen = new Set(), wrong = new Set();
    let nw5 = 0;
    for (let k = 0; k < 12 && !(await vis(pg, "#pResult")); k++) {
      const info = await pg.evaluate(CUR);
      const first = !seen.has(info.id); seen.add(info.id);
      if (first) await shot(pg, `wiederholen-aufgabe-${info.id}`, `Runde „Wiederholen“, erste Aufgabe aus ${title(info.id)} (Herkunftszeile über der Notenzeile)`);
      let right = true, files = {};
      if (info.id === "notenwerte-5" && nw5++ < 2) { right = false; if (!wrong.has(info.id)) files = { last: ["wiederholen-daneben-notenwerte-5", "Runde „Wiederholen“, nach „daneben“ (Notenwerte 5): Auflösung, ✓ am richtigen Knopf, „Nächste Aufgabe“"] }; }
      if (info.id === "intervall-4" && !wrong.has(info.id)) { right = [false, true]; files = { 0: ["wiederholen-daneben-schritt-1-intervall-4", "Runde „Wiederholen“, Intervalle 4: erster Schritt daneben, „Weiter zu Schritt 2“"], last: ["wiederholen-teilerfolg-intervall-4", "Runde „Wiederholen“, Intervalle 4: nur der zweite Schritt richtig (Teilerfolg, gold)"] }; }
      if (info.id === NOTEN_NAMES && first) files = { last: [`wiederholen-richtig-${NOTEN_NAMES}`, `Runde „Wiederholen“, ${nameOf(NOTEN_NAMES)} richtig (Namensraster)`] };
      if (right !== true) wrong.add(info.id);
      await answerShot(pg, shot, right, files);
      await goOn(pg);
    }
    if ([...seen].sort().join() !== [...PLAN_ERWARTET.faellig].sort().join()) errors.push(`wiederholen, Runde 1: Aufgaben aus ${[...seen].join(", ")} statt ${PLAN_ERWARTET.faellig.join(", ")}`);
    if (await need(pg, "#pResult .review-line", "Urteilszeilen")) {
      await shot(pg, "wiederholen-ergebnis-sitzt-wacklig", `Ergebniskarte „Wiederholung beendet“ (je Stufe „… von …“): ${nameOf(NOTEN_NAMES)} „sitzt“, Notenwerte 5 „noch wacklig“ mit „Stufe 4 mit Hilfen üben“, Intervalle 4 „fast“ ohne Knopf, „Noch eine Wiederholung“`);
    }
    // Runde 2 über „Noch eine Wiederholung“: nur TS_3 (Tonschritte 3, früher Tonleitern 3; zwei Knöpfe), alles richtig
    if (await need(pg, "#rMore", "„Noch eine Wiederholung“")) {
      await pg.click("#rMore"); await pg.waitForTimeout(300);
      await shot(pg, `wiederholen-2-aufgabe-${TS_3}`, `Zweite Runde „Wiederholen“ (eine Stufe, 10 Aufgaben): ${nameOf(TS_3)}, zwei Antwortknöpfe`);
      for (let k = 0; k < 12 && !(await vis(pg, "#pResult")); k++) { await answerQuestion(pg, true, null, errors); await goOn(pg); }
      await shot(pg, "wiederholen-2-ergebnis-sitzt", `Ergebniskarte der zweiten Runde: ${nameOf(TS_3)} „sitzt · wieder in 3 Tagen“, nur „Übersicht“`);
      await home(pg);
      await shot(pg, "start-nach-wiederholung", "Startseite nach beiden Runden: nichts mehr fällig, „Nächste Wiederholung: morgen“");
    }
    // Runde 3: Buchstaben (NOTEN_LETTERS), nur Namensraster (Intervalle 9), lange Auswahltexte (DK_BOX)
    pg = await page(weit());
    await pg.click("#homeReview"); await pg.waitForTimeout(300);
    seen.clear();
    for (let k = 0; k < 12 && !(await vis(pg, "#pResult")); k++) {
      const info = await pg.evaluate(CUR);
      const first = !seen.has(info.id); seen.add(info.id);
      if (first) await shot(pg, `wiederholen-aufgabe-${info.id}`, `Runde „Wiederholen“, erste Aufgabe aus ${title(info.id)}`);
      const right = !(first && info.id === "intervall-9");
      await answerShot(pg, shot, right, right ? {} : { last: ["wiederholen-daneben-intervall-9", "Runde „Wiederholen“, Intervalle 9 daneben (nur Namensraster)"] });
      await goOn(pg);
    }
    if ([...seen].sort().join() !== [...PLAN_ERWARTET.weit].sort().join()) errors.push(`wiederholen, Runde 3: Aufgaben aus ${[...seen].join(", ")} statt ${PLAN_ERWARTET.weit.join(", ")}`);
    await shot(pg, "wiederholen-3-ergebnis", `Ergebniskarte der dritten Runde: ${nameOf(NOTEN_LETTERS)} und ${nameOf(DK_BOX)} „sitzt“, Intervalle 9 „fast“`);
    // Runde 4 mit der Eingabe „Klaviatur“ (Prüfung Schritt 13b): NOTEN_LETTERS auf der Klaviatur, Intervalle 9 bleibt
    // beim Namensraster, DK_BOX mit Auswahlknöpfen – je erste Aufgabe, dazu NOTEN_LETTERS nach „daneben“
    pg = await page({ ...weit(), input: "keys" });
    await pg.click("#homeReview"); await pg.waitForTimeout(300);
    seen.clear();
    for (let k = 0; k < 12 && !(await vis(pg, "#pResult")); k++) {
      const info = await pg.evaluate(CUR);
      const first = !seen.has(info.id); seen.add(info.id);
      if (first) await shot(pg, `wiederholen-klaviatur-aufgabe-${info.id}`, `Runde „Wiederholen“ mit der Eingabe „Klaviatur“, erste Aufgabe aus ${title(info.id)}${info.id === NOTEN_LETTERS ? " (Klaviatur statt Buchstaben)" : info.id === "intervall-9" ? " (Namensraster bleibt)" : " (Auswahlknöpfe, keine Klaviatur)"}`);
      const right = !(first && info.id === NOTEN_LETTERS);
      await answerShot(pg, shot, right, right ? {} : { last: [`wiederholen-klaviatur-daneben-${NOTEN_LETTERS}`, `Runde „Wiederholen“ mit Klaviatur, ${nameOf(NOTEN_LETTERS)} daneben`] });
      await goOn(pg);
    }
    if ([...seen].sort().join() !== [...PLAN_ERWARTET.weit].sort().join()) errors.push(`wiederholen, Runde 4 (Klaviatur): Aufgaben aus ${[...seen].join(", ")} statt ${PLAN_ERWARTET.weit.join(", ")}`);
    await need(pg, "#pResult .review-line", "Urteilszeilen der Runde mit Klaviatur");
  }],
  ["grundlagen", async ({ page, shot, need }) => {
    const pg = await page(fort());
    await openLevel(pg, "intervall-3");
    await shot(pg, "grundlagen-startkarte-intervall-3", "Startkarte Intervalle 3 im Fortschritt nach zwei Wochen: „Dafür brauchst du“, „Grundlagen wiederholen · 6 Aufgaben“ ruhig");
    await pg.click("#pBasics"); await pg.waitForTimeout(300);
    const seen = new Set();
    let wrongShot = false;
    for (let k = 0; k < 8 && !(await vis(pg, "#pResult")); k++) {
      const info = await pg.evaluate(CUR);
      if (!seen.has(info.id)) { seen.add(info.id); await shot(pg, `grundlagen-aufgabe-${info.id}`, `Runde „Grundlagen wiederholen“ für Intervalle 3, Aufgabe aus ${title(info.id)}`); }
      const right = k % 2 === 0;
      await answerShot(pg, shot, right, !right && !wrongShot ? { last: ["grundlagen-daneben", "Runde „Grundlagen wiederholen“ nach „daneben“"] } : {});
      if (!right) wrongShot = true;
      await goOn(pg);
    }
    if (await need(pg, "#rBack", "„Zurück zu Stufe 3“")) await shot(pg, "grundlagen-ergebnis", "Ergebniskarte „Grundlagen wiederholt“: Richtige je Stufe, „Zurück zu Stufe 3“");
  }],
  ["ergebnisse", async ({ page, shot, need }) => {
    let pg = await page(fort());
    await openLevel(pg, "intervall-4"); await startRound(pg);
    for (let k = 0; k < 12 && !(await vis(pg, "#pResult")); k++) { await answerQuestion(pg, false, null, errors); await goOn(pg); }
    if (await need(pg, "#pResult .gap-line", "Fehlermuster")) await shot(pg, "ergebnis-fehlermuster", "Ergebniskarte einer normalen Runde (Intervalle 4, alles daneben) mit Fehlermuster und „Grundlagen wiederholen“");
    // „Geschafft“ in der ersten Stufe ohne Hilfen (seit Welle 12 nicht mehr Stufe 1, die hat Hilfen); die Stufen davor
    // gelten als geschafft (nicht im Kasten, sie haben Hilfen)
    const g = base();
    for (const id of NOTEN_BEFORE) g.levels[id] = lv(9, 1, d(-1));
    pg = await page(g);
    await openLevel(pg, NOTEN_FIRST_BOX.id); await startRound(pg);
    for (let k = 0; k < 12 && !(await vis(pg, "#pResult")); k++) { await answerQuestion(pg, true, null, errors); await goOn(pg); }
    if (await need(pg, "#rRepeat", "„Geschafft – kommt morgen …“")) await shot(pg, "ergebnis-geschafft", `Ergebniskarte ${nameOf(NOTEN_FIRST_BOX.id)}, 10 von 10: „Geschafft – kommt morgen zum Wiederholen wieder.“, „Stufe ${NOTEN_FIRST_BOX.no + 1} ist offen.“`);
  }],
  ["lernen", async ({ page, shot }) => {
    const pg = await page(fort());
    await pg.click('.tab[data-view="learn"]'); await pg.waitForTimeout(400);
    const tabs = await pg.evaluate("[...document.querySelectorAll('#lTabs [role=tab]')].map((e) => [e.dataset.tab, e.textContent.trim()])");
    for (const [t, label] of tabs) {
      await pg.click(`#ltab-${t}`); await pg.waitForTimeout(350);
      if (await vis(pg, "#lClefs")) {
        await pg.click("#lTreble"); await pg.waitForTimeout(300);
        await shot(pg, `lernen-${t}-violin`, `Lernen, Reiter „${label}“, Violinschlüssel`);
        await pg.click("#lBass"); await pg.waitForTimeout(300);
        await shot(pg, `lernen-${t}-bass`, `Lernen, Reiter „${label}“, Bassschlüssel`);
      } else {
        await shot(pg, `lernen-${t}`, `Lernen, Reiter „${label}“ (ohne Schlüsselwahl)${t === "notenwerte" ? "; Lerntafeln „So erkennst du einen Notenwert“, „Notenwerte und Pausen“, „So bestimmst du die Dauer“" : ""}`);
      }
    }
  }],
  ["notenwerte", async ({ page, shot }) => {
    const s = fort();
    Object.assign(s.levels, { "notenwerte-6": lv(8, 1, d(-1)) });
    const pg = await page(s);
    for (const no of [4, 5, 6, 7]) {
      const id = `notenwerte-${no}`, t = title(id);
      await openLevel(pg, id);
      await shot(pg, `${id}-startkarte`, `Startkarte ${t}`);
      await startRound(pg); await openHelps(pg);
      await shot(pg, `${id}-frage`, `${t}: Frage${(await vis(pg, "#pHelps")) ? " mit offenen Hilfen" : ""}`);
      const two = (await pg.evaluate(CUR)).steps > 1;
      await answerShot(pg, shot, true, { ...(two ? { 0: [`${id}-richtig-schritt-1`, `${t}: erster Schritt richtig`] } : {}), last: [`${id}-richtig`, `${t}: Rückmeldung „Richtig!“`] });
      await goOn(pg); await openHelps(pg);
      await answerShot(pg, shot, false, { ...(two ? { 0: [`${id}-daneben-schritt-1`, `${t}: erster Schritt daneben, „Weiter zu Schritt 2“`] } : {}), last: [`${id}-daneben`, `${t}: Rückmeldung nach „daneben“ mit Auflösung`] });
      if (await vis(pg, "#pHelpsBody [data-demo-btn]")) {
        await demoFrames(pg, shot, `${id}-vorfuehrung`, `${t}: Vorführung „So bestimmst du die Dauer“ zur Aufgabe`);
      }
      await goOn(pg);
    }
  }],
  ["intervalle-3", async ({ page, shot }) => {
    const pg = await page(fort());
    await openLevel(pg, "intervall-3"); await startRound(pg); await openHelps(pg);
    await shot(pg, "intervalle-3-frage-hilfen", "Intervalle 3: Frage mit offenen Hilfen (Klaviatur, Tabelle, „Vorführen“ erst nach der Antwort)");
    await answerShot(pg, shot, true, { last: ["intervalle-3-richtig", "Intervalle 3: nach der Antwort, „Vorführen“ frei, ein Knopf „Nächste Aufgabe“"] });
    await pg.click("#pHelpsBody [data-demo-btn]"); await pg.waitForTimeout(350);
    const n = await nextCount(pg);
    if (n !== 1) errors.push(`Intervalle 3 mit offener Vorführung: ${n}× „Nächste Aufgabe“ statt 1×`);
    await shot(pg, "intervalle-3-vorfuehrung-offen", `Intervalle 3 mit offener Vorführung: genau ein Knopf „Nächste Aufgabe“ (am Ende der Vorführung, gezählt: ${n})`);
    const next = pg.locator('#pHelpsBody .demo [data-act="next"]');
    for (let k = 0; k < 60 && (await next.isVisible()) && !(await next.isDisabled()); k++) { await next.click(); await pg.waitForTimeout(80); }
    await shot(pg, "intervalle-3-vorfuehrung-ende", "Intervalle 3: letztes Bild der Vorführung mit „Nächste Aufgabe“");
  }],
  ["lehrkraft", async ({ page, shot, need }) => {
    const pg = await page(fort(), "#lehrkraft");
    await need(pg, "#view-lehrkraft", "Seite „Für Lehrkräfte“");
    await shot(pg, "lehrkraft-voreinstellung", "Seite „Für Lehrkräfte“ (Anrede „Sie“): Voreinstellung Jahrgang 5, Link und QR-Code, Link zum Entfernen");
    await pg.selectOption("#tJahrgang", "6"); await pg.check("#tMug"); await pg.waitForTimeout(150);
    await shot(pg, "lehrkraft-jahrgang-6-mug", "Seite „Für Lehrkräfte“: Jahrgang 6, Musisches Gymnasium");
    await pg.uncheck("#tMug"); await pg.selectOption("#tJahrgang", "7"); await pg.waitForTimeout(100);
    await pg.selectOption('#tDran select[data-pack="intervalle"]', "6"); await pg.selectOption(`#tDran select[data-pack="${DK.id}"]`, "3");
    await pg.waitForTimeout(150);
    await need(pg, "#tCustom", "Hinweis „Eigene Auswahl“");
    await shot(pg, "lehrkraft-eigene-auswahl", `Seite „Für Lehrkräfte“: Jahrgang 7 mit eigener Auswahl (Intervalle bis 6, ${DK.title} bis 3), Link nennt nur die Abweichungen`);
    await pg.click("#tBig"); await pg.waitForTimeout(300);
    await need(pg, "#qrBig", "großer QR-Code");
    await shot(pg, "lehrkraft-qr-gross", "„QR-Code groß zeigen“: Dialog füllt die Breite (für Beamer und Tafel), „Schließen“");
  }],
  ["dialog", async ({ page, shot, need }) => {
    let pg = await page(LEER, "#klasse=6");
    if (await need(pg, "#klasseDialog", "Dialog")) await shot(pg, "dialog-jahrgang-setzen", "Link der Lehrkraft #klasse=6 auf einem neuen Gerät: „Einstellung deiner Lehrkraft übernehmen?“, „Jahrgang 6“");
    pg = await page(withKlasse(fort(), 5), "#klasse=7&zweig=mug");
    if (await need(pg, "#klasseDialog", "Dialog")) await shot(pg, "dialog-jahrgang-aendern", "Link #klasse=7&zweig=mug bei gesetztem Jahrgang 5: mit „Bisher: Jahrgang 5.“");
    pg = await page(withKlasse(fort(), 7), "#klasse=keine");
    if (await need(pg, "#klasseDialog", "Dialog")) await shot(pg, "dialog-jahrgang-entfernen", "Link #klasse=keine: „Jahrgang entfernen?“, „Entfernen“ / „Nicht entfernen“");
    pg = await page(fort(), "#klasse=99");
    if (await need(pg, "#klasseBar", "Hinweisleiste")) await shot(pg, "hinweis-link-passt-nicht", "Link #klasse=99: Leiste „Dieser Link funktioniert hier nicht. …“ (Grund, nächster Schritt, „Dein Fortschritt bleibt.“) über der unteren Leiste, Spielstand unverändert");
  }],
  ["statistik", async ({ page, shot, need }) => {
    const pg = await page(withKlasse(fort(), 6));
    await pg.click('.tab[data-view="stats"]'); await pg.waitForTimeout(400);
    await need(pg, "#sLevels .box", "Kästchen");
    await shot(pg, "statistik-faecher-jahrgang", "Statistik: Kacheln, Notenkarte, schwache Stellen, je Stufe mit Kästchen (Fach 1 bis 5) und „zuletzt geübt am“, am Ende „Jahrgang 6 (über den Link deiner Lehrkraft)“ und „Für Lehrkräfte“");
  }],
  ["blitz", async ({ page, shot }) => {
    const pg = await page(fort());
    await pg.click('.tab[data-view="blitz"]'); await pg.waitForTimeout(300);
    await shot(pg, "blitz-start", "Blitz: Startkarte");
    await pg.click("#bStart"); await pg.waitForTimeout(400);
    await shot(pg, "blitz-frage", "Blitz: erste Note");
  }],
  ["stufen", async ({ page, shot }) => {
    const pg = await page(OFFEN);
    for (const p of PACKS) for (const l of p.levels) {
      await openLevel(pg, l.id);
      // jede Startkarte mit „Dafür brauchst du“ (Prüfung Schritt 13b; die vier aus NEEDY stehen schon oben)
      if (!NEEDY.includes(l.id) && (await vis(pg, "#pNeeds"))) await shot(pg, `startkarte-${l.id}`, `Startkarte ${p.title}, Stufe ${l.no} „${l.title}“: „Dafür brauchst du: …“ mit Empfehlung (nichts gespielt, alle Stufen offen)`);
      await startRound(pg);
      await shot(pg, `stufe-${l.id}`, `${p.title}, Stufe ${l.no} „${l.title}“: erste Aufgabe${l.helps && l.helps.length ? " (Hilfen zugeklappt)" : ""}`);
    }
  }],
  // Nachprüfung (am Ende, damit die Nummern 001–181 der Berichte gleich bleiben): „Grundlagen wiederholen“ mit einer
  // fälligen Grundlage (GRUND_I3), alles richtig → sie zählt als Wiederholung, das Urteil steht in ihrer Zeile
  ["grundlagen-wiederholung", async ({ page, shot, need }) => {
    const pg = await page(grundlagenOk({ faellig: true }));
    await openLevel(pg, "intervall-3");
    await pg.click("#pBasics"); await pg.waitForTimeout(300);
    for (let k = 0; k < 8 && !(await vis(pg, "#pResult")); k++) { await answerQuestion(pg, true, null, errors); await goOn(pg); }
    if (await need(pg, "#pResult .review-line", "Zeilen der Grundlagen")) await shot(pg, "grundlagen-ergebnis-zaehlt-als-wiederholung", `Ergebniskarte „Grundlagen wiederholt“, alles richtig: ${nameOf(GRUND_I3)} war fällig und zählt als Wiederholung („· ✓ sitzt · wieder in 7 Tagen“ in ihrer Zeile), Intervalle 2 nur „3 von 3“, „Zurück zu Stufe 3“ als Hauptknopf`);
  }],
  // Welle 12 (am Ende, damit die Nummern davor gleich bleiben): jede Stufe von „Noten lesen“ aus dem Paket. Mit Hilfen:
  // Startkarte, Frage mit offenen Hilfen, ganz richtig (nach jedem Schritt), Schritt 1 daneben (Teilerfolg bzw.
  // daneben), Vorführung Bild für Bild. Ohne Hilfen: Startkarte, Auflösung nach „daneben“.
  ["noten-lesen", async ({ page, shot }) => {
    const pg = await page(OFFEN);
    for (const l of NOTEN) await levelScenes(pg, shot, l);
  }],
  // Statistik nach der Umstellung (Welle 12, Entscheidung 6 a): Stufe 3 und 8 im Kasten (Eintrag aus dem Paar
  // Linien + Zwischenräume), aber ohne eigene Runde → „noch keine eigene Runde“ neben Kästchen und Datum
  ["statistik-umstellung", async ({ page, shot, need }) => {
    const s = fort();
    for (const [, , to] of PAARE_NOTEN) delete s.levels[to];
    const pg = await page(s);
    await pg.click('.tab[data-view="stats"]'); await pg.waitForTimeout(400);
    await need(pg, "#sLevels .box", "Kästchen");
    await shot(pg, "statistik-nach-umstellung", "Statistik: Noten lesen 3 und 8 im Kasten ohne eigene Runde („noch keine eigene Runde“), Notenkarte mit „Vorzeichen im Violinschlüssel“ und „Vorzeichen im Bassschlüssel“");
  }],
  // Welle 13: jede Stufe von „Dreiklänge“ aus dem Paket wie „noten-lesen“ (bei der Voreinstellung vz 4)
  ["dreiklaenge", async ({ page, shot }) => {
    const pg = await page(OFFEN);
    for (const l of DK.levels) await levelScenes(pg, shot, l);
  }],
  // Welle 13: Stufen mit Tonarten-Auswahl je eine ganze Runde bei vz 2, 4 und 7 (Jahrgang 13 MuG, alles dran):
  // Startkarte (Untertitel mit der Auswahl), erste Aufgabe, Ergebniskarte; jede Aufgabe abwechselnd richtig und daneben
  ["dreiklaenge-vz", async ({ page, shot, need }) => {
    for (const vz of VZ_PROBE) {
      const pg = await page({ ...withKlasse(OFFEN, 13, "mug", vz), unlockAll: true });
      for (const l of DK_VZ) {
        const id = l.id, t = title(id);
        await openLevel(pg, id);
        await shot(pg, `vz-${vz}-${id}-startkarte`, `Startkarte ${t} mit Tonarten bis ${vz} Vorzeichen („${l.subtitle({ state: { klasse: { vz } } })}“)`);
        await startRound(pg);
        for (let k = 0; k < 12 && !(await vis(pg, "#pResult")); k++) {
          const sig = await pg.evaluate(async () => { const e = await import("./src/engine.js"); const q = e.currentQuestion(); return q && q.item && q.item.k ? q.item.k.sig : null; });
          if (sig === null || Math.abs(sig) > vz) errors.push(`vz ${vz} ${id} Aufgabe ${k + 1}: Tonart mit ${sig} Vorzeichen`);
          if (k === 0) await shot(pg, `vz-${vz}-${id}-frage`, `${t}, vz ${vz}: erste Aufgabe (Tonart mit ${Math.abs(sig)} Vorzeichen)`);
          await answerQuestion(pg, k % 2 === 0, null, errors); await goOn(pg);
        }
        if (await need(pg, "#pResult", "Ergebniskarte")) await shot(pg, `vz-${vz}-${id}-ergebnis`, `${t}, vz ${vz}: Ergebniskarte nach einer Runde (abwechselnd richtig und daneben)`);
      }
    }
  }],
  // Welle 13: alter Stand mit dem Paket „akkorde“ (ohne den Marker „dreiklang-neu“): alle sechs alten Stufen gespielt
  // (erfundene Zahlen), Karteikasten mit allen alten Stufen, Jahrgang 7 mit der alten Voreinstellung. Nach dem Laden
  // im Speicher geprüft (Tabellen aus store.js), dann Startseite und Statistik
  ["umstellung-dreiklang", async ({ page, shot, need }) => {
    const alt = [...Object.keys(RENAMED_AKKORDE), ...ENTFALLEN_AKKORDE].sort();
    const s = fort();
    s.migrated = s.migrated.filter((m) => m !== MIGRATION_DREIKLANG);
    alt.forEach((id, i) => { s.levels[id] = lv(8 + (i % 3), 1 + (i % 2), d(-8 + i)); const fach = 1 + (i % 4); s.rep[id] = { fach, faellig: kommt(fach, 1 + i), zuletzt: d(-2) }; });
    const { [DK.id]: _, ...rest } = dranFor(7);
    s.klasse = { jahrgang: 7, zweig: null, dran: { ...rest, [ALTE_PAKET_ID]: ALTE_VOREINSTELLUNG_AKKORDE(7) } };
    s.current = alt[0];
    const pg = await page(s);
    const st = await pg.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
    const bad = [];
    if (!st.migrated.includes(MIGRATION_DREIKLANG)) bad.push("Marker fehlt");
    for (const id of alt) if (st.levels[id] || st.rep[id]) bad.push(`${id} steht noch im Stand`);
    for (const [a, n] of Object.entries(RENAMED_AKKORDE)) {
      if (JSON.stringify(st.levels[n]) !== JSON.stringify(s.levels[a])) bad.push(`levels ${a} → ${n}`);
      if (JSON.stringify(st.rep[n]) !== JSON.stringify(s.rep[a])) bad.push(`rep ${a} → ${n}`);
    }
    if (st.current !== RENAMED_AKKORDE[alt[0]]) bad.push(`current ${st.current}`);
    if (st.klasse.dran[ALTE_PAKET_ID] !== undefined || st.klasse.dran[DK.id] !== dranFor(7)[DK.id]) bad.push(`dran ${JSON.stringify(st.klasse.dran)}`);
    bad.forEach((b) => errors.push(`umstellung-dreiklang: ${b}`));
    const ns = sections(st, PACKS);
    await shot(pg, "umstellung-start-jahrgang-7", `Alter Stand (Paket „akkorde“, alle sechs Stufen gespielt, Jahrgang 7 mit alter Voreinstellung) nach der Umstellung: „Jetzt dran“ ${ns.jetzt.filter((id) => id.startsWith(DK.id + "-")).map(nameOf).join(", ") || "–"}; „Quintenzirkel“ entfällt`);
    if (await need(pg, '#levelList [data-sec="hinaus"]:not([open]) > summary', "„Darüber hinaus“ (zu)")) {
      await pg.click('#levelList [data-sec="hinaus"] > summary'); await pg.waitForTimeout(200);
      await shot(pg, "umstellung-start-darueber-hinaus", `Alter Stand nach der Umstellung, „Darüber hinaus“ aufgeklappt (${ns.hinaus.map(nameOf).join(", ")})`);
    }
    await pg.click('.tab[data-view="stats"]'); await pg.waitForTimeout(400);
    await need(pg, "#sLevels .box", "Kästchen");
    await shot(pg, "umstellung-statistik", `Statistik nach der Umstellung: ${DK.title} ${Object.values(RENAMED_AKKORDE).map((id) => LEVEL[id].no).join(", ")} mit den alten Runden und Kästchen, ohne „Quintenzirkel“; Hinweis „Jahrgang 7“`);
  }],
  // Welle 13: Startseite mit Jahrgang 7 ohne MuG – Dreiklänge über „dran“ (15, 16) im zugeklappten „Darüber hinaus“
  ["jahrgang-7-hinaus", async ({ page, shot, need }) => {
    const s = withKlasse(fort(), 7);
    const pg = await page(s);
    const hinaus = sections(s, PACKS).hinaus.filter((id) => id.startsWith(DK.id + "-"));
    if (!hinaus.length) errors.push("jahrgang-7-hinaus: keine Stufe von „Dreiklänge“ unter „Darüber hinaus“");
    if (await need(pg, '#levelList [data-sec="hinaus"]:not([open]) > summary', "„Darüber hinaus“ (zu)")) {
      await pg.click('#levelList [data-sec="hinaus"] > summary'); await pg.waitForTimeout(200);
      await shot(pg, "start-jahrgang-7-darueber-hinaus", `Startseite mit Jahrgang 7, „Darüber hinaus“ aufgeklappt (${hinaus.map(nameOf).join(", ")})`);
    }
    // Startkarte aus dem zugeklappten Abschnitt: dieselbe Einstellung mit „Alle Stufen offen“ (im Fortschritt oben sind
    // 15 und 16 noch zu – frei ab 8 von 10 in der Stufe davor)
    if (hinaus.length) {
      const id = hinaus[hinaus.length - 1];
      const po = await page({ ...s, unlockAll: true });
      await openLevel(po, id);
      await shot(po, `start-jahrgang-7-${id}`, `Startkarte ${title(id)}, aus dem zugeklappten „Darüber hinaus“ geöffnet (Jahrgang 7 ohne MuG, „Alle Stufen offen“)`);
    }
  }],
  // Welle 13: Seite „Für Lehrkräfte“ mit jeder Tonarten-Auswahl, Dialoge mit „&vz=“ und mit einem alten Link
  ["lehrkraft-vz", async ({ page, shot, need }) => {
    let pg = await page(fort(), "#lehrkraft");
    await pg.selectOption("#tJahrgang", "7"); await pg.waitForTimeout(100);
    for (const vz of VZ_WERTE) {
      await pg.selectOption("#tVz", String(vz)); await pg.waitForTimeout(120);
      const link = norm(await pg.locator("#tLink").textContent());
      if ((vz === VZ_STANDARD) === link.includes("vz=")) errors.push(`lehrkraft-vz: Link bei bis ${vz} Vorzeichen: ${link}`);
      await shot(pg, `lehrkraft-tonarten-bis-${vz}`, `Seite „Für Lehrkräfte“, Jahrgang 7, Tonarten bis ${vz} Vorzeichen${vz === VZ_STANDARD ? " (Voreinstellung)" : ""}: Link ${link}`);
    }
    for (const vz of VZ_PROBE.filter((v) => v !== VZ_STANDARD)) {
      const hash = buildLink(BASE, { jahrgang: 7, zweig: null, dran: dranFor(7), vz }, PACKS).slice(BASE.length);
      pg = await page(withKlasse(fort(), 7), hash);
      if (await need(pg, "#klasseDialog", "Dialog")) await shot(pg, `dialog-tonarten-${vz}`, `Link ${hash} bei gesetztem Jahrgang 7: Bestätigung mit „Tonarten bis ${vz} Vorzeichen“`);
    }
    const alt = `#klasse=7&dran=${ALTE_PAKET_ID}:1`;
    pg = await page(LEER, alt);
    if (await need(pg, "#klasseDialog", "Dialog")) await shot(pg, "dialog-alter-link-akkorde", `Alter Link ${alt} (Paket-ID von vor Welle 13) auf einem neuen Gerät: wird angenommen und umgerechnet`);
  }],
  // Welle 14, AP 6: jede Hörstufe aus PACKS wie „noten-lesen“ (Startkarte, Frage, richtig, daneben bzw. Teilerfolg,
  // Vorführung), mit Ton; vor jeder Antwort die Hörprobe
  ["hoeren", async ({ page, shot }) => {
    const pg = await page({ ...OFFEN, muted: false });
    for (const l of HOER) await levelScenes(pg, shot, l);
  }],
  // Welle 14, AP 6: Startkarte einer Hörstufe bei Ton aus (Satz und „Ton einschalten und starten“; der Knopf schaltet
  // den Ton ein und startet) und auf einem Gerät ohne Web Audio (Satz, kein Startknopf) – je Hörstufe aus PACKS die
  // Prüfung, Bilder von der ersten
  ["hoeren-ohne-ton", async ({ page, shot }) => {
    let pg = await page({ ...OFFEN, muted: true });
    for (const l of HOER) {
      await openLevel(pg, l.id);
      const c = await pg.evaluate(() => ({ need: (document.querySelector("#pHearNeed") || {}).textContent, needShown: !!document.querySelector("#pHearNeed:not([hidden])"),
        start: document.querySelector("#pStart").textContent, startShown: !document.querySelector("#pStart").hidden }));
      if (!c.needShown || c.need !== HEAR_NEED || !c.startShown || c.start !== HEAR_ON_START) errors.push(`hoeren-ohne-ton ${l.id} Ton aus: ${JSON.stringify(c)}`);
      if (l === HOER[0]) await shot(pg, `hoeren-ton-aus-${l.id}-startkarte`, `Startkarte ${title(l.id)} bei Ton aus: „${HEAR_NEED}“, Knopf „${HEAR_ON_START}“`);
    }
    // der Knopf schaltet den Ton ein (gespeichert) und startet die Runde
    await openLevel(pg, HOER[0].id);
    await pg.click("#pStart"); await pg.waitForSelector("#pPlay:not([hidden])"); await pg.waitForTimeout(300);
    if (await pg.evaluate((k) => JSON.parse(localStorage.getItem(k)).muted !== false, KEY)) errors.push("hoeren-ohne-ton: Ton nach „Ton einschalten und starten“ nicht an");
    await shot(pg, `hoeren-ton-aus-${HOER[0].id}-gestartet`, `${title(HOER[0].id)} nach „${HEAR_ON_START}“: Runde läuft, Ton an, „▶ Nochmal anhören“`);
    await answerQuestion(pg, true, null, errors);
    pg = await page({ ...OFFEN, muted: false }, "", { audio: false });
    for (const l of HOER) {
      await openLevel(pg, l.id);
      const c = await pg.evaluate(() => ({ need: (document.querySelector("#pHearNeed") || {}).textContent, startShown: !document.querySelector("#pStart").hidden }));
      if (c.need !== HEAR_NONE || c.startShown) errors.push(`hoeren-ohne-ton ${l.id} ohne Web Audio: ${JSON.stringify(c)}`);
      if (l === HOER[0]) await shot(pg, `hoeren-ohne-web-audio-${l.id}-startkarte`, `Startkarte ${title(l.id)} auf einem Gerät ohne Web Audio: „${HEAR_NONE}“, kein Startknopf`);
    }
  }],
  // Welle 14, AP 6: Stufen mit Grundschlag (q.pulse, Notenwerte „Takt füllen“ und „Alles gemischt“): je Stufe Aufgaben,
  // bis eine mit Grundschlag richtig beantwortet ist (Hörprobe nach der Antwort: Töne des Takts und vier Klicks)
  ["notenwerte-grundschlag", async ({ page, shot }) => {
    const pg = await page({ ...OFFEN, muted: false });
    for (const l of PULS) {
      await openLevel(pg, l.id); await startRound(pg);
      const vorher = HOERPROBE_STAND.puls;
      for (let k = 0; k < 10 && HOERPROBE_STAND.puls === vorher && !(await vis(pg, "#pResult")); k++) {
        const pulse = await pg.evaluate(async () => { const e = await import("./src/engine.js"); const q = e.currentQuestion(); return !!(q && q.pulse); });
        if (pulse && HOERPROBE_STAND.puls === vorher) await answerShot(pg, shot, true, { last: [`grundschlag-${l.id}`, `${title(l.id)}: richtig, der Takt klingt mit Grundschlag (Hörprobe: Töne und Klicks wie hearEvents)`] });
        else await answerQuestion(pg, true, null, errors);
        await goOn(pg);
      }
      if (HOERPROBE_STAND.puls === vorher) errors.push(`notenwerte-grundschlag ${l.id}: keine Aufgabe mit Grundschlag geprüft`);
    }
  }],
  // Welle 15 C, AP 6: „Wiederholen nach Stoff“ – Auswahlkarte (wie sie aufgeht und mit allen Paketen offen), Runde,
  // Ergebnis „Stoff wiederholt“ und der Knopf „Dieses Paket wiederholen“ im offenen Paket der Startseite. Stand
  // stoffStand() (vor dem Lauf geprüft); im Lauf die Karte gegen STOFF_EXPECT (stoffCardDiff), die gespielten Stufen
  // gegen den Plan, die Zeilen der Ergebniskarte gegen die Zahl der Stufen
  ["stoff", async ({ page, shot, need }) => {
    const { s, dueId, never, other } = stoffStand();
    const pg = await page(s);
    const ex = await pg.evaluate(STOFF_EXPECT, {});
    if (ex.plan.map((e) => e.id).join() !== [dueId, never, other].join()) errors.push(`stoff: Plan in der Seite ${ex.plan.map((e) => e.id).join(", ")}`);
    const names = `${nameOf(dueId)} (wieder dran), ${nameOf(never)} (noch nie geübt), ${nameOf(other)} (beste Runde …)`;
    await home(pg);
    await pg.click("#homeStoff"); await pg.waitForTimeout(300);
    if (!(await need(pg, "#pStoff", "Auswahlkarte"))) return;
    const card = await pg.evaluate(STOFF_CARD);
    stoffCardDiff(ex, card).forEach((x) => errors.push(`stoff Auswahlkarte: ${x}`));
    if (!card.suggest) errors.push("stoff: kein Knopf „Vorschlag für Jahrgang 7“");
    const shut = ex.levels.filter((l) => !l.open).length;
    await shot(pg, "stoff-auswahl", `Auswahlkarte „Wiederholen nach Stoff“ (Jahrgang 7, über „Nach Stoff wiederholen“): gewählt ${names}; Pakete mit Gewähltem aufgeklappt, „Vorschlag für Jahrgang 7“`);
    await openStoffCard(pg);
    await shot(pg, "stoff-auswahl-alle-pakete", `Auswahlkarte mit allen Paketen aufgeklappt: ${STOFF_IDS.length} Stufen ohne Hilfen, davon ${shut} gesperrt (grau, „frei ab …“)`);
    await pg.click("#stStart"); await pg.waitForSelector("#pPlay:not([hidden])"); await pg.waitForTimeout(250);
    const plan = ex.plan.map((e) => `${nameOf(e.id)} (${e.n})`).join(", ");
    await shot(pg, "stoff-runde-frage", `Runde „Wiederholen nach Stoff“: Kopf und „${ex.plan.reduce((a, e) => a + e.n, 0)} Aufgaben aus ${ex.plan.length} Stufen“, erste Aufgabe mit Herkunft (Plan: ${plan})`);
    const seen = {};
    for (let k = 0; k < 14 && !(await vis(pg, "#pResult")); k++) {
      const info = await pg.evaluate(CUR);
      if (!info) break;
      seen[info.id] = (seen[info.id] || 0) + 1;
      await answerQuestion(pg, k % 3 !== 1, null, errors); await goOn(pg);
    }
    const got = Object.entries(seen).map(([id, n]) => `${id}:${n}`).sort().join(), want = ex.plan.map((e) => `${e.id}:${e.n}`).sort().join();
    if (got !== want) errors.push(`stoff: gespielt ${got} statt ${want}`);
    if (!(await need(pg, "#pResult", "Ergebniskarte"))) return;
    const eyebrow = norm(await pg.locator("#pResult .eyebrow").first().textContent());
    if (eyebrow !== STOFF_RESULT) errors.push(`stoff: Ergebniskarte „${eyebrow}“`);
    const lines = await pg.locator("#pResult .review-item").count();
    if (lines !== ex.plan.length) errors.push(`stoff: ${lines} Zeilen statt ${ex.plan.length}`);
    await shot(pg, "stoff-ergebnis", `Ergebnis „${STOFF_RESULT}“ (jede dritte Aufgabe daneben): je Stufe eine Zeile, „Noch eine Runde“, „Auswahl ändern“, „Übersicht“`);
    await home(pg);
    if (await need(pg, "#levelList details[open] .st-pack-btn", "„Dieses Paket wiederholen“ im offenen Paket")) {
      const pack = await pg.locator("#levelList details[open] .st-pack-btn").first().getAttribute("data-stoff-pack");
      await pg.locator("#levelList details[open] .st-pack-btn").first().scrollIntoViewIfNeeded();
      await shot(pg, "stoff-paket-knopf", `Startseite (Jahrgang 7): im offenen Paket „${packById(pack).title}“ über den Stufen (erste Zeile) „Dieses Paket wiederholen“`);
    }
  }],
  // Welle 15 D, AP 3: Karte „Fortschritt sichern“ (Welle 15 G: im Reiter „Sichern“). Gerätestand und Dateien aus sicherungProbe (beide
  // Stände aus fresh(), alle Stufen mit Sternen, große Zahlen); jede Beschreibung nennt, was sicherungDiff vorher auf der
  // Seite geprüft hat (Meldung, Tipp, Dialogzeilen aus src/sicherung.js)
  ["sicherung", async ({ page, shot }) => {
    const P = sicherungProbe(UHR);
    const check = async (pg, what, want) => {
      sicherungDiff(want, await pg.evaluate(SICHERUNG_VIEW)).forEach((x) => errors.push(`sicherung ${what}: ${x}`));
    };
    const sichern = async (pg) => { await pg.click('.tab[data-view="sichern"]'); await pg.waitForTimeout(400); };
    let pg = await page(P.geraet);
    await sichern(pg);
    await check(pg, "ohne Tipp", { msg: "", tip: "", dialog: false });
    await shot(pg, "sicherung-karte", "Reiter „Sichern“ (sechster Reiter unten): „Fortschritt sichern“ mit Satz, „Sicherung speichern“, „Sicherung laden“, ohne Tipp (kein iPhone/iPad)");
    pg = await page(P.geraet, "", { ua: IPHONE_UA });
    await sichern(pg);
    const tip = P.expect.tipp;
    await check(pg, "iPhone", { msg: "", tip, dialog: false });
    await shot(pg, "sicherung-karte-iphone", "Reiter „Sichern“ auf dem iPhone (userAgent): Karte „Fortschritt sichern“ mit dem Tipp „Zum Home-Bildschirm“");
    const name = await sicherungSpeichern(pg).catch((e) => { errors.push(`sicherung: kein Download (${e.message.split("\n")[0]})`); return null; });
    await pg.waitForTimeout(200);
    if (name && name !== P.expect.name) errors.push(`sicherung: Download „${name}“ statt „${P.expect.name}“`);
    await check(pg, "erstellt", { msg: P.expect.erstellt, tip, dialog: false });
    await shot(pg, "sicherung-meldung-erstellt", `iPhone, nach „Sicherung speichern“ (Download): Meldung „${P.expect.erstellt}“, darunter der Tipp`);
    await sicherungWaehlen(pg, P.files.fremd); await pg.waitForTimeout(300);
    await check(pg, "keine", { msg: P.expect.keine, tip, dialog: false });
    await shot(pg, "sicherung-meldung-keine", `iPhone, fremde Datei geladen: Meldung „${P.expect.keine}“, Stand unverändert`);
    await sicherungWaehlen(pg, P.files.neuer); await pg.waitForTimeout(300);
    await check(pg, "neuer", { msg: P.expect.neuer, tip, dialog: false });
    await shot(pg, "sicherung-meldung-neuer", `iPhone, Datei aus einer neueren Version: Meldung „${P.expect.neuer}“ (die längste Meldung)`);
    await sicherungWaehlen(pg, P.files.datei); await pg.waitForTimeout(300);
    await check(pg, "Dialog", { msg: "", tip, dialog: true, datei: P.expect.datei, geraet: P.expect.geraet });
    await shot(pg, "sicherung-dialog", `Dialog „Sicherung laden?“ mit großen Zahlen: „${P.expect.datei}“, „${P.expect.geraet}“, „Laden“ / „Nicht laden“ (Fokus)`);
    await pg.click("#sicherungYes"); await pg.waitForTimeout(400);
    await check(pg, "geladen", { msg: P.expect.geladen, tip, dialog: false });
    const got = await pg.evaluate((k) => JSON.parse(localStorage.getItem(k)).answered, KEY);
    if (got !== P.expect.aufgaben) errors.push(`sicherung: nach „Laden“ ${got} Aufgaben statt ${P.expect.aufgaben}`);
    await shot(pg, "sicherung-meldung-geladen", `iPhone, nach „Laden“: Meldung „${P.expect.geladen}“ (im Speicher ${P.expect.aufgaben} Aufgaben, XP oben aus der Sicherung)`);
  }],
  // Welle 15 F, AP 4: mebis-Lernpaket. Lehrkraft-Seite mit Jahrgang 6 + MuG (Dateiname und Meldung aus
  // mebis-paket.js/lehrkraft.js); danach der mebis-Modus wie im Paket (page mit mebis). Jede Beschreibung nennt, was
  // vorher auf der Seite geprüft wurde; die Texte der Leiste kommen aus app.js in der Seite (MEBIS_LEISTE).
  ["mebis", async ({ page, shot, need }) => {
    const fail = (t) => errors.push(`mebis: ${t}`);
    const tx = (pg, sel) => pg.evaluate((s) => document.querySelector(s).textContent, sel);
    const lehrkraft = async (opt = {}) => {
      const pg = await page(fort(), "#lehrkraft", opt);
      await pg.selectOption("#tJahrgang", "6"); await pg.check("#tMug"); await pg.waitForTimeout(150);
      const link = await tx(pg, "#tLink");
      return { pg, k: parseLink(link.slice(link.indexOf("#")), PACKS) };
    };
    let { pg, k } = await lehrkraft();
    const [dl] = await Promise.all([pg.waitForEvent("download", { timeout: 20000 }), pg.click("#tMebis")]);
    if (dl.suggestedFilename() !== paketName(k, PACKS)) fail(`Download „${dl.suggestedFilename()}“ statt „${paketName(k, PACKS)}“`);
    await pg.waitForTimeout(200);
    if (await tx(pg, "#tMebisMsg") !== MEBIS_ERSTELLT(paketName(k, PACKS))) fail(`Meldung „${await tx(pg, "#tMebisMsg")}“`);
    await shot(pg, "mebis-lehrkraft-erstellt", `Seite „Für Lehrkräfte“, Jahrgang 6 MuG: Karte „In mebis als Lernpaket“ nach dem Download, Meldung „${MEBIS_ERSTELLT(paketName(k, PACKS))}“`);
    // eine Datei des Pakets fehlt (404) → Meldung „konnte nicht erstellt werden“
    const fehlt = imPaket(PAKET_DATEIEN[PAKET_DATEIEN.length - 1]);
    ({ pg } = await lehrkraft({ ignore: /404|Not Found/ }));
    await pg.route((u) => u.pathname.endsWith("/" + fehlt), (r) => r.fulfill({ status: 404, body: "" }));
    await pg.click("#tMebis"); await pg.waitForTimeout(600);
    if (await tx(pg, "#tMebisMsg") !== MEBIS_NICHT) fail(`Meldung bei fehlender Datei „${await tx(pg, "#tMebisMsg")}“`);
    await shot(pg, "mebis-lehrkraft-nicht-erstellt", `Seite „Für Lehrkräfte“: ${fehlt} fehlt (404), Meldung „${MEBIS_NICHT}“`);

    // mebis-Modus: erster Start (cmi.suspend_data nie gesetzt → leer), Frage nach dem Jahrgang des Pakets
    const wert = klasseWert(k, PACKS);
    const leiste = (p) => p.evaluate(() => ({ an: !document.querySelector("#mebisBar").hidden, text: document.querySelector("#mebisBarText").textContent }));
    const texte = (p) => p.evaluate(async () => ({ ...(await import("./src/app.js")).MEBIS_LEISTE }));
    const stats = async (p) => { await p.click('.tab[data-view="stats"]'); await p.waitForTimeout(400); };
    const sichern = async (p) => { await p.click('.tab[data-view="sichern"]'); await p.waitForTimeout(400); };
    // im mebis-Modus bleibt localStorage leer
    const ohneLs = async (p, was) => { const n = await p.evaluate(() => localStorage.length); if (n) fail(`${was}: localStorage hat ${n} Einträge`); };
    pg = await page(null, "", { mebis: { klasse: wert } });
    if (await pg.evaluate(() => document.documentElement.dataset.modus) !== "mebis") fail("kein mebis-Modus");
    await need(pg, "#klasseDialog", "Frage nach dem Jahrgang");
    if (await tx(pg, "#klasseWhat") !== klasseText(k)) fail(`Frage nennt „${await tx(pg, "#klasseWhat")}“`);
    await shot(pg, "mebis-frage-jahrgang", `mebis, erster Start: Frage „Einstellung deiner Lehrkraft übernehmen?“ mit „${klasseText(k)}“ (aus dem Paket)`);
    await pg.click("#klasseYes"); await pg.waitForTimeout(300);
    if ((await leiste(pg)).an) fail("Leiste beim ersten Start");
    await stats(pg);
    const jz = await tx(pg, "#sKlasse");
    if (!jz.endsWith("(aus dem Lernpaket deiner Lehrkraft)")) fail(`Jahrgangszeile „${jz}“`);
    if (await pg.evaluate(() => !!document.querySelector("#view-stats #sBackup"))) fail("Statistik mit der Karte „Fortschritt sichern“");
    await shot(pg, "mebis-statistik", `mebis: Statistik mit „${jz}“ am Ende, „Für Lehrkräfte“ versteckt`);
    await sichern(pg);
    if (await tx(pg, "#sSichernText") !== SICHERN_TEXT_MEBIS) fail("Karte ohne den mebis-Text");
    await ohneLs(pg, "erster Start");
    await shot(pg, "mebis-sichern", `mebis: Reiter „Sichern“ mit „${SICHERN_TEXT_MEBIS.split(".")[0]}.“, ohne Home-Tipp`);

    // Sicherung laden im mebis-Modus (Stand in mebis = Gerätestand der Probe); Commit scheitert → Leiste nach dem Speichern
    const P = sicherungProbe(UHR);
    pg = await page(null, "", { mebis: { daten: { "cmi.suspend_data": backupText(P.geraet, UHR) }, commit: false } });
    await sichern(pg);
    await sicherungWaehlen(pg, P.files.datei); await pg.waitForTimeout(300);
    const zeile = dlgMebis(summary(P.geraet, PACKS));
    if (await tx(pg, "#sicherungGeraet") !== zeile) fail(`Dialogzeile „${await tx(pg, "#sicherungGeraet")}“ statt „${zeile}“`);
    if (await tx(pg, "#sicherungNote") !== DLG_ERSETZT_MEBIS) fail(`Dialog „${await tx(pg, "#sicherungNote")}“`);
    await shot(pg, "mebis-sicherung-dialog", `mebis: Dialog „Sicherung laden?“ mit „${zeile}“ und „${DLG_ERSETZT_MEBIS}“`);
    await pg.click("#sicherungYes");
    // geschrieben wird nach der Entprellung (10 s); Commit scheitert → Leiste „Speichern in mebis hat nicht geklappt …“
    await pg.waitForFunction(() => !document.querySelector("#mebisBar").hidden, null, { timeout: 20000 }).catch(() => {});
    const tc = await texte(pg);
    if ((await leiste(pg)).text !== tc.commit) fail(`Leiste nach gescheitertem Commit „${(await leiste(pg)).text}“`);
    await ohneLs(pg, "nach Laden");
    await shot(pg, "mebis-leiste-commit", `mebis: Sicherung geladen, Speichern in mebis scheitert (Commit) – Leiste „${tc.commit}“`);

    // Leisten beim Start: unlesbar, neuere Version, keine API; „Sichern“ ohne Text auf der Karte
    const neuer = JSON.stringify({ ...JSON.parse(backupText(fresh(), UHR)), format: SICHERUNG_FORMAT + 1 });
    const FAELLE = [
      ["unlesbar", { daten: { "cmi.suspend_data": "kaputt{" } }, "cmi.suspend_data unlesbar"],
      ["neuer", { daten: { "cmi.suspend_data": neuer } }, "cmi.suspend_data aus einer neueren Version"],
      ["ohne-api", { api: false }, "ohne API_1484_11 (Paket außerhalb von mebis geöffnet)"],
    ];
    for (const [art, opt, wie] of FAELLE) {
      pg = await page(null, "", { mebis: { klasse: "", ...opt } });
      const t = await texte(pg);
      const want = t[art === "ohne-api" ? "fehler" : art];
      const l = await leiste(pg);
      if (!l.an || l.text !== want) fail(`${art}: Leiste „${l.text}“ statt „${want}“`);
      await ohneLs(pg, art);
      await shot(pg, `mebis-leiste-${art}`, `mebis, ${wie}: Startseite mit der Leiste „${want}“`);
      if (art === "unlesbar") {
        await pg.click("#mebisBarClose"); await sichern(pg);
        if (await tx(pg, "#sSichernText") !== "") fail("unlesbar: Karte mit Text");
        await shot(pg, "mebis-sichern-ohne-text", "mebis, unlesbar: Reiter „Sichern“, „Fortschritt sichern“ ohne Satz (nur Titel und Knöpfe)");
      }
    }
  }],
  // Welle 15 E, AP 4: Vorschlag der Lehrkraft zum Wiederholen. Probe-Stände aus vorschlagProbe (fresh(), Einstellung über
  // uebernimmKlasse, Bedeutung vorher nachgerechnet); jede Beschreibung nennt, was vorher auf der Seite geprüft wurde
  // (Dialog über klasseDialogDiff, Karte über stoffCardDiff gegen STOFF_EXPECT, Texte aus den Funktionen der App)
  ["vorschlag", async ({ page, shot, need }) => {
    const P = vorschlagProbe(BASE, HEUTE);
    const fail = (t) => errors.push(`vorschlag: ${t}`);
        // Seite „Für Lehrkräfte“: alle Pakete der Karte auf, alle Häkchen; dann der Fall „kein Code“
    let pg = await page(fort(), "#lehrkraft");
    await need(pg, "#tStoff", "Karte „Vorschlag zum Wiederholen“");
    for (let i = 0; i < await pg.locator("#tStoff .st-details").count(); i++) {
      if (!(await pg.locator("#tStoff .st-details").nth(i).evaluate((x) => x.open))) await pg.locator("#tStoff .st-details > summary").nth(i).click();
    }
    for (let i = 0; i < await pg.locator("#tStoff [data-lk-all]").count(); i++) {
      const b = pg.locator("#tStoff [data-lk-all]").nth(i);
      if (!(await b.isChecked())) await b.click();
    }
    await pg.waitForTimeout(150);
    if (norm(await pg.textContent("#tStoffZahl")) !== P.lehrkraft.alle) fail(`#tStoffZahl „${await pg.textContent("#tStoffZahl")}“`);
    const w1 = norm(await pg.textContent("#tWhat"));
    await shot(pg, "vorschlag-lehrkraft-alle", `Seite „Für Lehrkräfte“, Karte „Vorschlag zum Wiederholen“ mit allen Paketen aufgeklappt und allen ${STOFF_IDS.length} Häkchen: „${P.lehrkraft.alle}“, darunter „${w1}“, Link und QR-Code`);
    await pg.selectOption("#tJahrgang", "13"); await pg.check("#tMug");
    const ed = eigenDran(13, "mug");
    for (const p of PACKS) await pg.selectOption(`#tDran select[data-pack="${p.id}"]`, String(ed[p.id]));
    await pg.selectOption("#tVz", String(VZ_WERTE.at(-1))); await pg.waitForTimeout(150);
    if (norm(await pg.textContent("#tWhat")) !== norm(P.lehrkraft.langText)) fail(`#tWhat „${await pg.textContent("#tWhat")}“`);
    if (!norm(await pg.textContent("#tQr")).includes(norm(P.lehrkraft.qrTooLong))) fail("kein Hinweis QR_TOO_LONG");
    await shot(pg, "vorschlag-lehrkraft-kein-code", `Seite „Für Lehrkräfte“: Jahrgang 13, MuG, eigene Auswahl in allen Paketen, Tonarten bis ${VZ_WERTE.at(-1)}, alle ${STOFF_IDS.length} Stufen – „${P.lehrkraft.langText}“, statt QR-Code „${P.lehrkraft.qrTooLong}“`);
    // Dialog mit jedem Zusatz K6
    for (const [i, d] of P.dialoge.entries()) {
      pg = await page(d.s, d.hash);
      if (!(await need(pg, "#klasseDialog", `Dialog ${d.name}`))) continue;
      klasseDialogDiff(d, await pg.evaluate(KLASSE_DIALOG)).forEach((x) => fail(`Dialog ${d.name}: ${x}`));
      await shot(pg, `vorschlag-dialog-${i + 1}`, `Dialog „${d.name}“: ${d.what ? `„${d.what}“, ` : ""}Zusatz „${d.zusatz}“${d.bisher ? `, „Bisher: ${d.bisher}.“` : ""}`);
    }
    // Auswahlkarte mit Vorschlag
    const karte = async (was) => { const e = await pg.evaluate(STOFF_EXPECT, {}); stoffCardDiff(e, await pg.evaluate(STOFF_CARD)).forEach((x) => fail(`${was}: ${x}`)); return e; };
    pg = await page(P.karten.gleich);
    await openStoffCard(pg);
    let e = await karte("Karte gleich");
    await shot(pg, "vorschlag-karte-gleich", `Auswahlkarte mit Vorschlag (Jahrgang 5, alle Stufen offen): „${e.lk && e.lk.text}“, Knopf „Vorschlag deiner Lehrkraft zurückholen“, an allen ${STOFF_IDS.length} Stufen „beste Runde …“, „↻ wieder dran“ und zuletzt „Vorschlag“`);
    await pg.click(`#pStoff [data-st-id="${STOFF_IDS[1]}"]`); await pg.waitForTimeout(200);
    e = await karte("Karte geändert");
    await shot(pg, "vorschlag-karte-geaendert", `Auswahlkarte nach einem Häkchen weg (${nameOf(STOFF_IDS[1])}): „${e.lk && e.lk.text}“, die Marke „Vorschlag“ bleibt an der Stufe`);
    pg = await page(P.karten.gesperrt);
    await openStoffCard(pg);
    e = await karte("Karte mit gesperrten");
    await shot(pg, "vorschlag-karte-gesperrt", `Auswahlkarte mit Vorschlag aller ${STOFF_IDS.length} Stufen in Jahrgang 5 (${P.karten.zu} gesperrt, grau): „${e.lk && e.lk.text}“, Marke „Vorschlag“ nur an offenen Stufen`);
    await pg.click(`#pStoff [data-st-id="${P.karten.offen[0]}"]`); await pg.waitForTimeout(200);
    e = await karte("Karte geändert mit gesperrten");
    await shot(pg, "vorschlag-karte-gesperrt-geaendert", `dieselbe Karte nach einem Häkchen weg (${nameOf(P.karten.offen[0])}): „${e.lk && e.lk.text}“ (längste Zeile, K2 + K3)`);
    // Startseite und Statistik mit dem längsten klasseText
    pg = await page(P.startseite.s);
    await home(pg);
    if (norm(await pg.textContent("#levelList .klasse-hint")) !== norm(P.startseite.hint)) fail(`Startseite „${await pg.textContent("#levelList .klasse-hint")}“`);
    await shot(pg, "vorschlag-startseite", `Startseite mit dem längsten Text zum Jahrgang: „${P.startseite.hint}“`);
    await pg.click('.tab[data-view="stats"]'); await pg.waitForTimeout(400);
    if (norm(await pg.textContent("#sKlasse")) !== norm(P.startseite.note)) fail(`Statistik „${await pg.textContent("#sKlasse")}“`);
    await pg.locator("#sKlasse").scrollIntoViewIfNeeded();
    await shot(pg, "vorschlag-statistik", `Statistik mit „${P.startseite.note}“ am Ende`);
  }],
  // Welle Kadenz, AP 7a (am Ende, damit die Nummern davor gleich bleiben): mit vz 2, 4 und 7 (Jahrgang 13 MuG, alles
  // offen) der Reiter „Kadenz“ je Schlüssel und jede Stufe des Pakets aus PACKS wie „noten-lesen“; jede Aufgabe aus dem
  // Vorrat der Stufe bei vz
  ["kadenz", async ({ page, shot }) => {
    for (const vz of VZ_PROBE) {
      const st = { ...withKlasse(OFFEN, 13, "mug", vz), unlockAll: true };
      const pg = await page(st);
      await pg.click('.tab[data-view="learn"]'); await pg.waitForTimeout(400);
      await pg.click(`#ltab-${KD.id}`); await pg.waitForTimeout(350);
      for (const [btn, clef, wort] of [["#lTreble", "treble", "violin"], ["#lBass", "bass", "bass"]]) {
        await pg.click(btn); await pg.waitForTimeout(300);
        const soll = [...learnCardsHtml(PACKS, clef, { state: st }, KD.id).matchAll(/data-vz="(\d+)"/g)].map((m) => m[1]);
        const ist = await pg.evaluate(() => [...document.querySelectorAll("#view-learn [data-vz]")].map((e) => e.dataset.vz));
        if (!soll.length || soll.some((x) => x !== String(vz)) || ist.join() !== soll.join()) errors.push(`kadenz vz ${vz} Lernen ${clef}: Tabellen mit vz ${ist.join(", ") || "keine"} statt ${soll.join(", ")}`);
        await shot(pg, `vz-${vz}-lernen-${KD.id}-${wort}`, `Lernen, Reiter „${KD.short}“, ${clef === "treble" ? "Violinschlüssel" : "Bassschlüssel"}, Tonarten bis ${vz} Vorzeichen: Lerntafeln mit den Tabellen der Auswahl`);
      }
      for (const l of KD_VZ) {
        const keys = new Set(kadenzVorrat(l.no, vz).map((it) => it.key));
        const pruefe = async (n) => {
          const key = await pg.evaluate(async () => { const e = await import("./src/engine.js"); const q = e.currentQuestion(); return q && q.item ? q.item.key : null; });
          if (!keys.has(key)) errors.push(`kadenz vz ${vz} ${l.id} Aufgabe ${n}: ${key} nicht im Vorrat bei vz ${vz}`);
        };
        // der Untertitel, den jede Beschreibung nennt, steht so auf der Startseite (wie ueberlauf.mjs; Nacharbeit C4 AP 7a)
        const sub = norm(l.subtitle({ state: st }));
        await pg.click('.tab[data-view="home"]'); await pg.waitForTimeout(200);
        const zeile = norm(await pg.evaluate((id) => (document.querySelector(`#levelList .level[data-id="${id}"]`) || {}).textContent, l.id));
        if (!sub || !zeile.includes(sub)) errors.push(`kadenz vz ${vz} ${l.id}: Untertitel „${sub}“ nicht auf der Startseite („${zeile}“)`);
        await levelScenes(pg, shot, l, { pre: `vz-${vz}-`, zusatz: `, Tonarten bis ${vz} Vorzeichen („${sub}“)`, pruefe });
      }
    }
  }],
  // Welle „Hören 2“, AP 6a (am Ende, damit die Nummern davor gleich bleiben): jede Stufe des Pakets aus PACKS mit Ton,
  // je Schritt ein Bild vor und nach der Antwort; die Stufen ohne Tonarten-Auswahl einmal (Voreinstellung), die aus
  // KLANG_MIT_VZ mit vz 2, 4 und 7; jede Aufgabe aus dem Vorrat der Stufe bei vz
  ["hoeren2", async ({ page, shot }) => {
    const folgen0 = HOERPROBE_STAND.folgen;
    const pruefer = (pg, l, vz) => {
      const keys = new Set(klangVorrat(l.no, vz).map((it) => it.key));
      return async (n) => {
        const key = await pg.evaluate(async () => { const e = await import("./src/engine.js"); const q = e.currentQuestion(); return q && q.item ? q.item.key : null; });
        if (!keys.has(key)) errors.push(`hoeren2 vz ${vz} ${l.id} Aufgabe ${n}: ${key} nicht im Vorrat bei vz ${vz}`);
      };
    };
    {
      const pg = await page({ ...withKlasse(OFFEN, 13, "mug"), muted: false });
      for (const l of KL.levels.filter((x) => !KL_VZ.includes(x))) await klangScenes(pg, shot, l, { pre: "hoeren2-", pruefe: pruefer(pg, l, VZ_STANDARD) });
    }
    for (const vz of VZ_PROBE) {
      const st = { ...withKlasse(OFFEN, 13, "mug", vz), muted: false };
      const pg = await page(st);
      for (const l of KL_VZ) {
        // der Untertitel, den jede Beschreibung nennt, steht so auf der Startseite (wie in der Szene „kadenz“)
        const sub = norm(l.subtitle({ state: st }));
        await pg.click('.tab[data-view="home"]'); await pg.waitForTimeout(200);
        const zeile = norm(await pg.evaluate((id) => (document.querySelector(`#levelList .level[data-id="${id}"]`) || {}).textContent, l.id));
        if (!sub || !zeile.includes(sub)) errors.push(`hoeren2 vz ${vz} ${l.id}: Untertitel „${sub}“ nicht auf der Startseite („${zeile}“)`);
        await klangScenes(pg, shot, l, { pre: `hoeren2-vz-${vz}-`, zusatz: `, Tonarten bis ${vz} Vorzeichen („${sub}“)`, pruefe: pruefer(pg, l, vz) });
      }
    }
    // die Hörprobe hat Klangfolgen vor der Antwort (Stufen 5–8) geprüft und gezählt
    if (HOERPROBE_STAND.folgen === folgen0) errors.push("hoeren2: keine Klangfolge vor der Antwort von der Hörprobe geprüft");
  }],
  // Welle „Liedanfänge“, AP 5 (am Ende, damit die Nummern davor gleich bleiben): Lerntafel leer und voll, ein Platz mit
  // Feld und Meldung, die Hilfen der Stufen aus LIED_STUFEN je ohne und mit eigenen Beispielen
  ["lieder", async ({ page, shot }) => {
    const P = LIED_PROBE, H = packById("hoeren");
    const N = P.expect.plaetze, E = P.expect.eigene;
    for (const [name, stand] of [["leer", P.leer], ["voll", P.voll]]) {
      const voll = name === "voll";
      const pg = await page(stand);
      const pruefe = async (want, titel, wo) => liederDiff({ ...want, voll }, await pg.evaluate(LIEDER_VIEW), P.expect, titel)
        .forEach((x) => errors.push(`lieder ${name} ${wo}: ${x}`));
      await pg.click('.tab[data-view="learn"]'); await pg.waitForTimeout(400);
      await pg.click(`#ltab-${H.id}`); await pg.waitForTimeout(400);
      if (!(await pg.evaluate("document.querySelector('#view-learn details.lied-weiter')?.open"))) {
        await pg.click("#view-learn details.lied-weiter > summary"); await pg.waitForTimeout(200);
      }
      await pruefe({ ort: "tafel" }, P.tafelTitel, "Tafel");
      await shot(pg, `lieder-tafel-${name}`, `Lernen, Reiter „${H.short}“: Lerntafel „${P.expect.titel}“, beide Gruppen offen, ${N} Plätze, `
        + (voll ? `je Platz 3 eigene Beispiele aus 60 Zeichen (${E}, je einer ohne Leerzeichen)` : "ohne eigene Beispiele"));
      if (!voll) {
        // erster Platz ohne Lied (aus PLAETZE und LIEDER): Feld aufklappen, ein Beispiel hinzufügen
        const platz = PLAETZE.find((p) => !liederVon(p.id).length);
        const text = "Mein Beispiel";
        const soll = meldungEigen(fuegeHinzu(structuredClone(stand), platz.id, text));
        const loc = pg.locator(`#view-learn [data-lied-platz="${platz.id}"]`);
        await loc.locator("[data-lied-auf]").click(); await pg.waitForTimeout(150);
        await loc.locator("[data-lied-feld]").fill(text);
        await loc.locator("[data-lied-dazu]").click(); await pg.waitForTimeout(200);
        const msg = await loc.locator("[data-lied-msg]").textContent();
        if (msg !== soll) errors.push(`lieder leer ${platz.id}: Meldung „${msg}“ statt „${soll}“`);
        const eigen = await loc.locator(".lied-eigen-text").allTextContents();
        if (eigen.join("|") !== text) errors.push(`lieder leer ${platz.id}: Beispiele „${eigen.join("|")}“ statt „${text}“`);
        await loc.scrollIntoViewIfNeeded();
        await shot(pg, `lieder-platz-${platz.id}-gespeichert`, `Lerntafel „${P.expect.titel}“: Platz „${platz.name}“ ohne Lied, Feld aufgeklappt, „${text}“ hinzugefügt, Meldung „${soll}“`);
      } else {
        // letzter Platz, voll: „Eigenes Beispiel“ klappt kein Feld auf, gleich die Meldung „voll“ (Korrektur-AP, K4)
        const platz = PLAETZE[PLAETZE.length - 1];
        const loc = pg.locator(`#view-learn [data-lied-platz="${platz.id}"]`);
        await loc.locator("[data-lied-auf]").click(); await pg.waitForTimeout(150);
        if (await loc.locator("[data-lied-feld]").isVisible()) errors.push(`lieder voll ${platz.id}: „Eigenes Beispiel“ klappt das Feld auf`);
        let msg = await loc.locator("[data-lied-msg]").textContent();
        if (msg !== P.expect.voll) errors.push(`lieder voll ${platz.id}: Meldung „${msg}“ statt „${P.expect.voll}“`);
        await pruefe({ ort: "tafel" }, P.tafelTitel, `voll ${platz.id}`);
        await loc.scrollIntoViewIfNeeded();
        await shot(pg, `lieder-platz-${platz.id}-voll-ohne-feld`, `Lerntafel „${P.expect.titel}“: Platz „${platz.name}“ mit 3 eigenen Beispielen, „Eigenes Beispiel“ angetippt: kein Feld, Meldung „${P.expect.voll}“`);
        // eins entfernen, Feld aufklappen, ein neuer Text passt; ein vierter (Enter) wird abgelehnt
        await loc.locator('[data-lied-weg="0"]').click(); await pg.waitForTimeout(150);
        await loc.locator("[data-lied-auf]").click(); await pg.waitForTimeout(150);
        await loc.locator("[data-lied-feld]").fill(P.expect.neuText);
        await loc.locator("[data-lied-dazu]").click(); await pg.waitForTimeout(200);
        await loc.locator("[data-lied-feld]").fill("Ein viertes Beispiel");
        await loc.locator("[data-lied-feld]").press("Enter"); await pg.waitForTimeout(200);
        msg = await loc.locator("[data-lied-msg]").textContent();
        if (msg !== P.expect.voll) errors.push(`lieder voll ${platz.id}: Meldung „${msg}“ statt „${P.expect.voll}“`);
        await pruefe({ ort: "tafel" }, P.tafelTitel, `Feld ${platz.id}`);
        await shot(pg, `lieder-platz-${platz.id}-voll`, `Lerntafel „${P.expect.titel}“: Platz „${platz.name}“ mit 3 eigenen Beispielen (eins entfernt, „${P.expect.neuText}“ dazu), Feld aufgeklappt, vierter Text abgelehnt: „${P.expect.voll}“`);
      }
      // Hilfen der Stufen aus LIED_STUFEN (aus PACKS über liederProbe)
      for (const lid of P.stufen) {
        await openLevel(pg, lid); await startRound(pg); await openHelps(pg);
        await pruefe({ ort: "block", stufe: lid }, P.blockTitel, lid);
        await pg.locator("[data-lied-block]").scrollIntoViewIfNeeded();
        await shot(pg, `lieder-hilfen-${lid}-${name}`, `${lid}, Aufgabe 1 mit offenen Hilfen: Block „Merkhilfe: Liedanfänge“ mit ${P.expect.block[lid].zeilen} Zeilen, `
          + (voll ? "je Zeile 3 eigene Beispiele aus 60 Zeichen" : "ohne eigene Beispiele"));
      }
    }
  }],
];

// nur die eigenen Ordner leeren (OUT selbst kann ein anderer Ordner sein)
for (const l of LOOKS) {
  if (!NUR) rmSync(join(OUT, l.dir), { recursive: true, force: true });
  mkdirSync(join(OUT, l.dir), { recursive: true });
}
const browser = await launch(playwright);
const t0 = Date.now();
for (const look of LOOKS) for (const [name, fn] of SCENES) await scene(browser, look, name, fn);
await browser.close();

const repo = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
let commit = "?";
try {
  commit = execSync("git rev-parse --short HEAD", { cwd: repo }).toString().trim();
  // nur, was die Bilder ändert (App und Skripte); Notizen wie LESSONS.md oder docs/PLAN.md zählen nicht
  if (execSync("git status --porcelain --untracked-files=no -- index.html css src fonts icons docs/screens", { cwd: repo }).toString().trim()) commit += " (mit nicht eingetragenen Änderungen an App oder Skripten)";
} catch { /* ohne git */ }
const rows = [...names.entries()].map(([file, { no, desc }]) => `| ${String(no).padStart(3, "0")} | ${file} | ${desc} |`);
writeFileSync(join(OUT, "index.md"), [
  "# Notenheld – Bildschirmfotos für die Prüfung (Welle Liedanfänge)",
  "",
  `Stand: Commit ${commit}, erzeugt mit docs/screens/pruefung.mjs am ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC.`,
  `Uhr der App: ${HEUTE}, 10:00 Uhr (${TZ}), fest. Zufall fest (SEED ${SEED}): beide Ordner zeigen dieselben Aufgaben.`,
  `Ordner: ${LOOKS.map((l) => `\`${l.dir}/\` (${l.width} px, ${l.scheme === "dark" ? "dunkel" : "hell"})`).join(", ")}; jede Datei heißt NNN-name.png, ganze Seite, ${SKALA} Pixel je CSS-Pixel.`,
  `Seiten über ${TEIL * 1.25} px Höhe zusätzlich in Teilen zu ${TEIL} px (100 px Überlappung): \`<ordner>/teile/NNN-name-1.png\`, \`-2\` … (verkleinert lesbar).`,
  `Spielstände: leer, „nach zwei Wochen“ (Noten lesen ganz, alle ${NOTEN.length} Stufen, Notenwerte bis 5, Intervalle bis 3), mit fälligen Stufen, mit Jahrgang 5/7/9 (Voreinstellung nach klasse.js), einmal mit der Eingabe „Klaviatur“.`,
  `Alle Zahlen in diesen Spielständen (XP, Serie, Sterne, Trefferquoten, Notenkarte, Fächer, Tage) sind erfunden: Prüfdaten für die Darstellung, keine Ergebnisse von Schülerinnen oder Schülern.`,
  "",
  "| Nr | Name | zeigt |",
  "|---|---|---|",
  ...rows,
  "",
  hoerprobeText() + ".",
  "",
  errors.length ? `## Fehler beim Erzeugen\n\n${errors.map((e) => `- ${e}`).join("\n")}` : "Keine Fehler beim Erzeugen.",
  "",
].join("\n"));
if (HOERPROBE_STAND.ohne) errors.push(`Hörprobe: ${HOERPROBE_STAND.ohne} Hör-Aufgaben ohne Ersatz-AudioContext`);
console.log(`${shots} Bilder (${names.size} Ansichten × ${LOOKS.length}) und ${tiles} Teilbilder in ${OUT}, Index: ${join(OUT, "index.md")} (${Math.round((Date.now() - t0) / 1000)} s)`);
console.log(hoerprobeText());
errors.forEach((e) => console.log(`  Fehler: ${e}`));
process.exit(errors.length ? 1 : 0);
