// Fortschritt: Zustand, Freischaltung, Serie, Persistenz.
// Alle Funktionen außer load und save sind rein bis auf das Verändern des übergebenen
// Zustands; nur load und save greifen auf localStorage zu (oder auf den Speicher aus useStorage, Welle 15 F).
import { FENSTER, ZEIT_DECKEL } from "./adapt.js";
import { VZ_MIN, VZ_MAX, VZ_STANDARD, DRAN_AKKORDE, dranBis, NEU_SEIT_W14 } from "./klasse.js";
import { brauchbareLieder } from "./lieder.js";

export const KEY_V1 = "notenheld.v1";
export const KEY_V2 = "notenheld.v2";

// Einmalige Umstellungen alter Spielstände (migrated, siehe migrateIntervalle). Ein frischer Stand
// braucht keine: er trägt alle Marker schon.
export const MIGRATION_INTERVALLE = "intervalle-neu";
export const MIGRATION_TONLEITERN = "tonleitern-neu";
export const MIGRATION_NOTENWERTE = "notenwerte-neu";
export const MIGRATION_WIEDERHOLEN = "wiederholen";
// Welle 12 (migrateNoten, „Noten lesen“ mit 15 Stufen): seit Schritt 2 in fresh() und migrateAll
export const MIGRATION_NOTEN = "noten-neu";

// Stufen je Tag bei der Umstellung "wiederholen": so viele, wie eine Wiederholungsrunde fasst
// (repeat.js MAX_STUFEN; hier als eigene Zahl, weil repeat.js dieses Modul einbindet – ein Test prüft die Gleichheit).
export const UMSTELLUNG_JE_TAG = 3;

// Obergrenzen der Zähler und Zeiten (Folgekorrektur C-N1, 09.12.2026): Werte, die die App im echten Gebrauch nie
// erreicht (10^9 Aufgaben wären über 30 Jahre lang eine Aufgabe je Sekunde). sicherung.standOk lehnt einen Stand über
// diesen Grenzen ab; die Schreibwege hier (und engine.countAnswer über zaehleAntwort) sättigen an derselben Grenze.
// So macht kein Stand, den eine Sicherung laden darf, die nächste eigene Sicherung zu „keine Sicherung“ (2^53 ist keine
// sichere ganze Zahl mehr, 1e308 + 10 wird Infinity). Die Beziehungen correct ≤ answered und timed ≤ ok bleiben dabei
// wahr. SEK_MAX: Summe der Zeiten je Aufgabe (je Antwort höchstens ZEIT_DECKEL Sekunden, höchstens ZAEHLER_MAX Antworten).
export const ZAEHLER_MAX = 1e9;
export const SEK_MAX = ZEIT_DECKEL * ZAEHLER_MAX;
const bis = (n) => Math.min(n, ZAEHLER_MAX);

export const fresh = () => ({
  xp: 0, dayStreak: 0, lastDay: null, levels: {}, notes: {}, answered: 0, correct: 0,
  bestCombo: 0, blitzRecord: 0, unlockAll: false, muted: false, input: "letters", current: "noten-1",
  migrated: [MIGRATION_INTERVALLE, MIGRATION_TONLEITERN, MIGRATION_NOTENWERTE, MIGRATION_NOTEN, MIGRATION_DREIKLANG, MIGRATION_SCHRITTE, MIGRATION_WIEDERHOLEN],
  // Gewählte Merksprüche (Welle 10, Schritt 4): je Kennung { wahl: n } oder { eigen: "…" }, siehe sprueche.js.
  // Ältere Stände ohne das Feld bekommen beim Laden {} aus fresh() und werden deshalb nicht neu gespeichert.
  sprueche: {},
  // Wiederholung über Tage (Welle 11, repeat.js): je Stufe ohne Hilfen { fach: 1…5, faellig, zuletzt } ("JJJJ-MM-TT",
  // örtliches Datum). Fortschritt: wird beim Zurücksetzen gelöscht.
  rep: {},
  // Jahrgang über den Lehrkraft-Link (Welle 11, Schritt 11): null oder { jahrgang, zweig, dran }, dazu vz (Welle 13)
  // und stoff (Welle 15 E, Vorschlag zum Wiederholen), beide nur, wenn gesetzt (setKlasse). Einstellung der
  // Lehrkraft, kein Fortschritt: bleibt beim Zurücksetzen erhalten.
  klasse: null,
  // Hochwassermarke zum Jahrgang (Korrektur nach der Prüfung, W-A1): je Paket das höchste „dran bis Stufe n“, das je
  // übernommen wurde. Wächst nur (setKlasse nimmt das Maximum; clearKlasse und ein niedrigerer Jahrgang lassen sie
  // stehen), damit eine über den Jahrgang geöffnete Stufe nie wieder zugeht. Gehört zur Einstellung der Lehrkraft wie
  // klasse: bleibt beim Zurücksetzen erhalten.
  klasseOffen: {},
  // „Grundlagen wiederholen“ (Welle 11, Schritt 7, repeat.js afterBasics): je Stufe der Tag der letzten
  // Grundlagen-Runde mit höchstens einem Fehler. Fortschritt: wird beim Zurücksetzen gelöscht.
  basics: {},
  // Je Voraussetzung der Tag, an dem in einer Grundlagen-Runde (seit Welle 15 C auch in einer Stoff-Runde, je gewählte
  // Stufe) alle ihre Aufgaben stimmten (Korrektur W-B4, repeat.afterBasicsLevels). Fortschritt: wird beim Zurücksetzen
  // gelöscht.
  basicsOk: {},
  // Bewusst nicht hier: stoff (Welle 15 C, Auswahl „Wiederholen nach Stoff“, Liste von Stufen-IDs). Das Feld fehlt,
  // solange nichts gewählt ist; gelesen nur über repeat.stoffOf, geschrieben nur über repeat.setStoff.
  // Ebenso nicht hier: geuebt (Welle 15 C, Korrektur B1: { Stufen-ID: "JJJJ-MM-TT" }, Tag der letzten beantworteten
  // Aufgabe in einer gemischten Runde). Fehlt, bis eine gemischte Runde endet; gelesen nur über repeat.practiced,
  // geschrieben nur über repeat.markPracticed. Fortschritt: reset löscht es.
  // Ebenso nicht hier: lieder (Welle Liedanfänge, AP 2: eigene Liedbeispiele { "<Platz>": ["<Text>", …] }). Fehlt, bis
  // das erste Beispiel eingetragen wird; gelesen nur über lieder.eigeneOf, geschrieben nur über lieder.fuegeHinzu und
  // lieder.entferne. Notizen, kein Fortschritt: reset behält es.
});

// Alte Daten (Stufen 1 bis 8 als Zahl) in das Format mit Stufen-IDs übernehmen
export function migrateV1(v1) {
  const s = Object.assign(fresh(), v1 || {});
  const levels = {};
  Object.entries((v1 && v1.levels) || {}).forEach(([k, v]) => { levels["noten-" + k] = v; });
  s.levels = levels;
  s.current = typeof (v1 && v1.current) === "number" ? "noten-" + v1.current : "noten-1";
  // v1 kannte nur „Noten lesen“: die Umstellungen der anderen Pakete braucht es nicht, wohl aber "wiederholen"
  // (geschaffte Stufen kommen in den Karteikasten)
  // "noten-neu" ebenso: v1 hat die alten Nummern noten-1 … -8 (fresh() trägt den Marker seit Welle 12, Schritt 2)
  // "dreiklang-neu" und "schritte-neu" (Welle 16) bleiben stehen: v1 hatte weder Akkorde noch Tonleitern
  s.migrated = s.migrated.filter((m) => m !== MIGRATION_WIEDERHOLEN && m !== MIGRATION_NOTEN);
  return s;
}

// Einmalige Umstellungen alter Spielstände. Jede trägt sich in s.migrated ein und läuft danach nie wieder.
// "intervalle-neu" (20.11.2026, Paket „Intervalle“ neu): die Tonarten-Stufen intervalle-5 und -6 heißen jetzt
// tonleitern-7 und -8 (Fortschritt bleibt), die übrigen alten Intervall-Stufen intervalle-1 … -12 entfallen
// (die neuen heißen intervall-1 … -10). Zeigte s.current auf eine entfallene Stufe, geht es mit
// intervall-1 weiter. Die Statistik je Aufgabe (s.notes) bleibt unverändert.
export const RENAMED_INTERVALLE = { "intervalle-5": "tonleitern-7", "intervalle-6": "tonleitern-8" };
const OLD_INTERVALLE = /^intervalle-\d+$/;

// Zwei Einträge einer Stufe zusammenführen (falls es die neue ID schon gibt): bester Wert, Runden zusammen
const mergeLevel = (a, b) => (!a ? b : !b ? a : {
  stars: Math.max(a.stars || 0, b.stars || 0), best: Math.max(a.best || 0, b.best || 0), played: bis((a.played || 0) + (b.played || 0)),
});

// Gibt true zurück, wenn etwas geändert wurde (dann speichert load den Zustand)
export function migrateIntervalle(s) {
  const done = Array.isArray(s.migrated) ? s.migrated : [];
  if (done.includes(MIGRATION_INTERVALLE)) return false;
  const levels = {};
  for (const [id, st] of Object.entries(s.levels || {})) {
    if (RENAMED_INTERVALLE[id]) levels[RENAMED_INTERVALLE[id]] = mergeLevel(levels[RENAMED_INTERVALLE[id]], st);
    else if (!OLD_INTERVALLE.test(id)) levels[id] = mergeLevel(levels[id], st);
  }
  s.levels = levels;
  if (RENAMED_INTERVALLE[s.current]) s.current = RENAMED_INTERVALLE[s.current];
  else if (OLD_INTERVALLE.test(s.current || "")) s.current = "intervall-1";
  s.migrated = [...done, MIGRATION_INTERVALLE];
  return true;
}

// "tonleitern-neu" (20.11.2026, Welle 8 „Tonleitern gehirngerecht“): aus 8 werden 13 Stufen, neu sind 3, 6, 8,
// 10 und 12 (mit Hilfen bzw. „Ganz- und Halbtonschritte ohne Hilfen“). Die alten Stufen rücken nach:
// 1→1, 2→2, 3→4, 4→5, 5→7, 6→9, 7→11, 8→13; s.current entsprechend, s.notes und die statKeys bleiben.
// Läuft nach migrateIntervalle (die macht aus intervalle-5/-6 erst tonleitern-7/-8, die hier zu 11/13 werden).
export const RENAMED_TONLEITERN = Object.fromEntries([[1, 1], [2, 2], [3, 4], [4, 5], [5, 7], [6, 9], [7, 11], [8, 13]]
  .map(([a, b]) => [`tonleitern-${a}`, `tonleitern-${b}`]));

// In einem Durchgang in ein neues levels-Objekt (nacheinander im selben Objekt würde 3→4 und danach 4→5
// verketten). Gibt true zurück, wenn etwas geändert wurde.
export function migrateTonleitern(s) {
  const done = Array.isArray(s.migrated) ? s.migrated : [];
  if (done.includes(MIGRATION_TONLEITERN)) return false;
  const levels = {};
  for (const [id, st] of Object.entries(s.levels || {})) {
    const to = RENAMED_TONLEITERN[id] || id;
    levels[to] = mergeLevel(levels[to], st);
  }
  s.levels = levels;
  if (RENAMED_TONLEITERN[s.current]) s.current = RENAMED_TONLEITERN[s.current];
  s.migrated = [...done, MIGRATION_TONLEITERN];
  return true;
}

// "notenwerte-neu" (20.11.2026, Welle 9 „Notenwerte gehirngerecht“): aus 6 werden 10 Stufen, neu sind 3, 4, 6
// und 8 (Festigung bzw. mit Hilfen). Jede alte Stufe landet auf der neuen Stufe gleichen Inhalts: 1 und 2 bleiben
// (jetzt mit Hilfen), 3–6 kommen auf die Stufen ohne Hilfen: 1→1, 2→2, 3→5, 4→7, 5→9, 6→10; s.current
// entsprechend, s.notes bleibt (das Paket hat keine statKeys).
// Wie migrateTonleitern in einem Durchgang in ein neues Objekt (sonst verkettet 3→5 mit 5→9).
export const RENAMED_NOTENWERTE = Object.fromEntries([[1, 1], [2, 2], [3, 5], [4, 7], [5, 9], [6, 10]]
  .map(([a, b]) => [`notenwerte-${a}`, `notenwerte-${b}`]));

export function migrateNotenwerte(s) {
  const done = Array.isArray(s.migrated) ? s.migrated : [];
  if (done.includes(MIGRATION_NOTENWERTE)) return false;
  const levels = {};
  for (const [id, st] of Object.entries(s.levels || {})) {
    const to = RENAMED_NOTENWERTE[id] || id;
    levels[to] = mergeLevel(levels[to], st);
  }
  s.levels = levels;
  if (RENAMED_NOTENWERTE[s.current]) s.current = RENAMED_NOTENWERTE[s.current];
  s.migrated = [...done, MIGRATION_NOTENWERTE];
  return true;
}

// "noten-neu" (Welle 12 „Noten lesen gehirngerecht“, PLAN Welle 12, Abschnitt 10): aus 8 werden 15 Stufen. Jede alte
// Stufe landet auf der Stufe gleichen Inhalts: 1→1, 2→2, 3→5, 4→6, 5→7, 6→10, 7→12, 8→15 (1, 2, 4, 5 jetzt mit Hilfen).
// Läuft nach den drei Umbenennungen der anderen Pakete und vor migrateWiederholen (die legt Einträge mit den neuen
// IDs an). migrateV1 nimmt den Marker heraus (v1 hat die alten Nummern).
export const RENAMED_NOTEN = Object.fromEntries([[1, 1], [2, 2], [3, 5], [4, 6], [5, 7], [6, 10], [7, 12], [8, 15]]
  .map(([a, b]) => [`noten-${a}`, `noten-${b}`]));
// Karteikasten und basicsOk (Stufen ohne Hilfen bzw. Voraussetzungen): 3→5, 6→10, 7→12, 8→15 einzeln; die Paare
// 1 + 2 → 3 und 4 + 5 → 8 nur, wenn beide Einträge da sind (Sandra 26.11.2026, Frage 6 a); ein einzelner entfällt.
export const BOX_NOTEN = { "noten-3": "noten-5", "noten-6": "noten-10", "noten-7": "noten-12", "noten-8": "noten-15" };
export const PAARE_NOTEN = [["noten-1", "noten-2", "noten-3"], ["noten-4", "noten-5", "noten-8"]];
// „dran bis Stufe n“ (klasse.dran.noten, klasseOffen.noten): 0→0, 1→1, 2→3, 3→5, 4→6, 5→8, 6→10, 7→12, 8→15 – die
// Festigungsstufen 3 und 8 gehören dazu, sobald ihre beiden Teile dran waren.
export const DRAN_NOTEN = { 0: 0, 1: 1, 2: 3, 3: 5, 4: 6, 5: 8, 6: 10, 7: 12, 8: 15 };
const NOTEN_ALT = 8;
const nr = (id) => Number(String(id).slice("noten-".length));
const isMap = (m) => !!m && typeof m === "object" && !Array.isArray(m);
const isDay = (d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d);
const minDay = (a, b) => (a <= b ? a : b);
const maxDay = (a, b) => (a >= b ? a : b);

// Zwei Karteikasten-Einträge eines Paars zu einem (vorsichtig): kleineres Fach, frühere Fälligkeit, späteres „zuletzt“
// (null zählt nur, wenn beide null sind). Ungültige Fälligkeit: der gültige Tag des anderen; beide ungültig: der erste.
function mergeRep(a, b) {
  const fa = Number.isInteger(a.fach) ? a.fach : null, fb = Number.isInteger(b.fach) ? b.fach : null;
  const fach = fa === null ? fb : fb === null ? fa : Math.min(fa, fb);
  const faellig = isDay(a.faellig) && isDay(b.faellig) ? minDay(a.faellig, b.faellig) : isDay(a.faellig) ? a.faellig : isDay(b.faellig) ? b.faellig : a.faellig;
  const zuletzt = isDay(a.zuletzt) && isDay(b.zuletzt) ? maxDay(a.zuletzt, b.zuletzt) : isDay(a.zuletzt) ? a.zuletzt : isDay(b.zuletzt) ? b.zuletzt : null;
  return { ...a, ...b, fach, faellig, zuletzt };
}

// Einträge je Stufen-ID nach BOX_NOTEN und PAARE_NOTEN umziehen (rep, basicsOk); alle anderen Schlüssel bleiben.
// pair(a, b) führt die beiden Einträge eines Paars zusammen, ok(e) sagt, ob ein Eintrag für ein Paar zählt.
function moveBox(map, pair, ok) {
  if (!isMap(map)) return map;
  const out = {};
  for (const [id, e] of Object.entries(map)) {
    if (BOX_NOTEN[id]) out[BOX_NOTEN[id]] = e;
    else if (!PAARE_NOTEN.some(([a, b]) => id === a || id === b)) out[id] = e;
  }
  for (const [a, b, to] of PAARE_NOTEN) if (ok(map[a]) && ok(map[b])) out[to] = pair(map[a], map[b]);
  return out;
}

// Gibt true zurück, wenn sie gelaufen ist. Alles in einem Durchgang in neue Objekte (sonst verkettet 3→5 mit 5→7).
// „Was offen war, bleibt offen“: Vor dem Umbenennen wird nach der alten Regel (der Reihe nach ab 8 von 10, ohne
// unlockAll – das ist die Demo-Freischaltung und bleibt ein Schalter; ohne Jahrgang – dessen Marke rechnet DRAN_NOTEN
// um) bestimmt, welche alten Stufen offen waren. Jede davon ohne gespielte Runde, deren neue Stufe davor nicht mit
// 8 von 10 geschafft ist (alt 3, 6, 7, 8: neu davor 4, 9, 11, 14), bekommt unter der neuen ID den Merker offen: true
// ({ stars: 0, best: 0, played: 0, offen: true }); isUnlocked liest ihn. Der Merker zählt nicht als gespielt.
export function migrateNoten(s) {
  const done = Array.isArray(s.migrated) ? s.migrated : [];
  if (done.includes(MIGRATION_NOTEN)) return false;
  const old = isMap(s.levels) ? s.levels : {};
  const best = (id) => ((old[id] || {}).best || 0);
  const played = (id) => ((old[id] || {}).played || 0) > 0;
  // levels: der ganze Eintrag wandert; falls die neue ID schon belegt ist (nur bei beschädigten Ständen), geht nichts
  // verloren (bester Wert, Runden zusammen)
  const levels = {};
  const put = (to, st) => { levels[to] = levels[to] ? { ...levels[to], ...st, ...mergeLevel(levels[to], st) } : st; };
  for (const [id, st] of Object.entries(old)) if (!RENAMED_NOTEN[id]) put(id, st);
  for (const [id, st] of Object.entries(old)) if (RENAMED_NOTEN[id]) put(RENAMED_NOTEN[id], st);
  for (let i = 1; i <= NOTEN_ALT; i++) {
    const id = `noten-${i}`, to = RENAMED_NOTEN[id];
    const warOffen = i === 1 || best(`noten-${i - 1}`) >= 8;
    if (!warOffen || played(id) || nr(to) === 1) continue;
    if (((levels[`noten-${nr(to) - 1}`] || {}).best || 0) >= 8) continue;
    levels[to] = { stars: 0, best: 0, played: 0, ...(levels[to] || {}), offen: true };
  }
  s.levels = levels;
  if (RENAMED_NOTEN[s.current]) s.current = RENAMED_NOTEN[s.current];
  // Karteikasten (W-C6): Fach, Fälligkeit und „zuletzt“ unverändert; Paar → mergeRep
  if (isMap(s.rep)) s.rep = moveBox(s.rep, mergeRep, isMap);
  // basics (Merker je Zielstufe): wie levels
  if (isMap(s.basics)) {
    const b = {};
    for (const [id, d] of Object.entries(s.basics)) if (!RENAMED_NOTEN[id]) b[id] = d;
    for (const [id, d] of Object.entries(s.basics)) if (RENAMED_NOTEN[id]) b[RENAMED_NOTEN[id]] = d;
    s.basics = b;
  }
  // basicsOk (Merker je Voraussetzung): wie rep, beim Paar der frühere Tag
  if (isMap(s.basicsOk)) s.basicsOk = moveBox(s.basicsOk, minDay, isDay);
  // Jahrgang: dran und Hochwassermarke nach DRAN_NOTEN; ein Wert über 8 (gab es nicht) heißt „alles“ → 15
  const dran = (n) => (Number.isInteger(n) && n >= 0 ? (n > NOTEN_ALT ? DRAN_NOTEN[NOTEN_ALT] : DRAN_NOTEN[n]) : n);
  if (isMap(s.klasse) && isMap(s.klasse.dran) && "noten" in s.klasse.dran) {
    s.klasse = { ...s.klasse, dran: { ...s.klasse.dran, noten: dran(s.klasse.dran.noten) } };
  }
  if (isMap(s.klasseOffen) && "noten" in s.klasseOffen) s.klasseOffen = { ...s.klasseOffen, noten: dran(s.klasseOffen.noten) };
  s.migrated = [...done, MIGRATION_NOTEN];
  return true;
}

// "dreiklang-neu" (Welle 13 „Dreiklänge Schritt für Schritt“, PLAN Welle 13, Abschnitt 10): Das Paket „Dreiklänge“
// (16 Stufen dreiklang-1 … -16) ersetzt „Dreiklänge und Quintenzirkel“ (akkorde-1 … -6). Jede alte Stufe landet auf der
// neuen Stufe gleichen Inhalts ohne Hilfen: 1→2, 2→4, 3→8, 4→6, 6→10; alt 5 „Quintenzirkel“ entfällt (Entscheidung 7,
// der Quintenzirkel wird in „Tonleitern“ geübt) samt Sternen, Karteikasten-Eintrag und Merkern.
// Seit Schritt 2 eingeschaltet: migrateAll ruft sie nach migrateNoten und vor migrateWiederholen, fresh() trägt den
// Marker. migrateV1 lässt den Marker stehen (v1 kannte nur „Noten lesen“).
export const MIGRATION_DREIKLANG = "dreiklang-neu";
export const RENAMED_AKKORDE = Object.fromEntries([[1, 2], [2, 4], [3, 8], [4, 6], [6, 10]]
  .map(([a, b]) => [`akkorde-${a}`, `dreiklang-${b}`]));
export const ENTFALLEN_AKKORDE = ["akkorde-5"];
// current auf der entfallenen Stufe: weiter mit dem Bild der Stufe davor (alt 4 → dreiklang-6)
const CURRENT_ENTFALLEN = { "akkorde-5": "dreiklang-6" };
// „dran bis Stufe n“ (klasse.dran.akkorde, klasseOffen.akkorde → …dreiklang): 0→0, 1→2, 2→4, 3→8, 4→8, 5→8, 6→10; ein
// Wert über 6 (gab es nicht) wie 6. 3→8, weil das Bild von alt 3 die Stufe 8 ist und die Umkehrungen (6) davor liegen.
// Die Tabelle steht seit Schritt 2 in klasse.js (parseLink rechnet alte Links damit um) und wird hier weitergereicht.
export { DRAN_AKKORDE };
const AKKORDE_ALT = 6;
// Ausnahme für klasse.dran: Stand dort genau die alte Voreinstellung des Jahrgangs (Tabelle in klasse.js bis Welle 12:
// Jahrgang 5 → 0, 6 → 4, ab 7 → 6, im MuG gleich), wird daraus die neue Voreinstellung (5 → 0, 6 → 8, ab 7 → 14, im MuG
// 16; PLAN Welle 13, Abschnitt 9). So bekommt eine 7. Klasse mit dem Link #klasse=7 den Dominantseptakkord als „Jetzt
// dran“, ohne neuen Link. Für 5 und 6 ergibt die Ausnahme dasselbe wie DRAN_AKKORDE. Hier als feste Zahlen, weil es
// die Tabellen von damals sind (ein Test gleicht die neue Voreinstellung ab Schritt 2 mit klasse.dranFor ab).
export const ALTE_VOREINSTELLUNG_AKKORDE = (jahrgang) => (jahrgang === 5 ? 0 : jahrgang === 6 ? 4 : 6);
export const NEUE_VOREINSTELLUNG_DREIKLANG = (jahrgang, zweig) =>
  (jahrgang === 5 ? 0 : jahrgang === 6 ? 8 : zweig === "mug" ? 16 : 14);
const dk = (id) => Number(String(id).slice("dreiklang-".length));

// Einträge je Stufen-ID umbenennen (rep, basics, basicsOk): RENAMED_AKKORDE, ENTFALLEN_AKKORDE fällt weg, alles andere
// bleibt. Unverändert übernommen (Fach, Fälligkeit, „zuletzt“ bzw. Tag); alle Bilder sind Stufen ohne Hilfen.
function renameAkkorde(map) {
  if (!isMap(map)) return map;
  const out = {};
  for (const [id, e] of Object.entries(map)) if (!RENAMED_AKKORDE[id] && !ENTFALLEN_AKKORDE.includes(id)) out[id] = e;
  for (const [id, e] of Object.entries(map)) if (RENAMED_AKKORDE[id]) out[RENAMED_AKKORDE[id]] = e;
  return out;
}

// Gibt true zurück, wenn sie gelaufen ist. Alles in einem Durchgang in neue Objekte.
// „Was offen war, bleibt offen“ wie migrateNoten: Vor dem Umbenennen wird nach der alten Regel (der Reihe nach ab
// 8 von 10; ohne unlockAll – bleibt ein Schalter; ohne Jahrgang – dessen Marke rechnet DRAN_AKKORDE um) bestimmt,
// welche alten Stufen offen waren. Jede davon (außer alt 5) ohne gespielte Runde bekommt unter der neuen ID den Merker
// offen: true ({ stars: 0, best: 0, played: 0, offen: true }); isUnlocked liest ihn. Weil alt 1 immer offen war, ist
// dreiklang-2 nach der Umstellung eines alten Stands immer offen. Die neuen Stufen mit Hilfen davor (1, 3, 5, 7, 9)
// können zu sein, obwohl ihre Nachfolgerin offen ist – wie in Welle 8, 9 und 12 hingenommen.
export function migrateDreiklang(s) {
  const done = Array.isArray(s.migrated) ? s.migrated : [];
  if (done.includes(MIGRATION_DREIKLANG)) return false;
  const old = isMap(s.levels) ? s.levels : {};
  const best = (id) => ((old[id] || {}).best || 0);
  const played = (id) => ((old[id] || {}).played || 0) > 0;
  // levels: der ganze Eintrag wandert; eine schon belegte neue ID (nur bei beschädigten Ständen) verliert nichts
  const levels = {};
  const put = (to, st) => { levels[to] = levels[to] ? { ...levels[to], ...st, ...mergeLevel(levels[to], st) } : st; };
  for (const [id, st] of Object.entries(old)) if (!RENAMED_AKKORDE[id] && !ENTFALLEN_AKKORDE.includes(id)) put(id, st);
  for (const [id, st] of Object.entries(old)) if (RENAMED_AKKORDE[id]) put(RENAMED_AKKORDE[id], st);
  const merker = (to) => { levels[to] = { stars: 0, best: 0, played: 0, ...(levels[to] || {}), offen: true }; };
  for (let i = 1; i <= AKKORDE_ALT; i++) {
    const id = `akkorde-${i}`, to = RENAMED_AKKORDE[id];
    if (!to) continue;
    const warOffen = i === 1 || best(`akkorde-${i - 1}`) >= 8;
    if (!warOffen || played(id)) continue;
    if (((levels[`dreiklang-${dk(to) - 1}`] || {}).best || 0) >= 8) continue;
    merker(to);
  }
  s.levels = levels;
  if (RENAMED_AKKORDE[s.current]) s.current = RENAMED_AKKORDE[s.current];
  else if (CURRENT_ENTFALLEN[s.current]) {
    s.current = CURRENT_ENTFALLEN[s.current];
    if (!levels[s.current]) merker(s.current);
  }
  if (isMap(s.rep)) s.rep = renameAkkorde(s.rep);
  if (isMap(s.basics)) s.basics = renameAkkorde(s.basics);
  if (isMap(s.basicsOk)) s.basicsOk = renameAkkorde(s.basicsOk);
  // Jahrgang: Schlüssel akkorde → dreiklang nach DRAN_AKKORDE; unbrauchbare Werte bleiben, wie sie sind (klasseDran
  // liest sie als 0). Stehen beide Schlüssel da (beschädigt), gilt das Größere.
  const dran = (n) => (Number.isInteger(n) && n >= 0 ? DRAN_AKKORDE[Math.min(n, AKKORDE_ALT)] : n);
  const umziehen = (m, wert) => {
    const { akkorde, ...rest } = m;
    const neu = wert(akkorde);
    const alt = rest.dreiklang;
    rest.dreiklang = Number.isInteger(alt) && Number.isInteger(neu) ? Math.max(alt, neu) : (Number.isInteger(alt) ? alt : neu);
    return rest;
  };
  if (isMap(s.klasse) && isMap(s.klasse.dran) && "akkorde" in s.klasse.dran) {
    const j = s.klasse.jahrgang, n = s.klasse.dran.akkorde;
    const voreinstellung = Number.isInteger(j) && j >= 5 && j <= 13 && n === ALTE_VOREINSTELLUNG_AKKORDE(j);
    s.klasse = {
      ...s.klasse,
      dran: umziehen(s.klasse.dran, (a) => (voreinstellung ? NEUE_VOREINSTELLUNG_DREIKLANG(j, s.klasse.zweig ?? null) : dran(a))),
    };
  }
  if (isMap(s.klasseOffen) && "akkorde" in s.klasseOffen) s.klasseOffen = umziehen(s.klasseOffen, dran);
  s.migrated = [...done, MIGRATION_DREIKLANG];
  return true;
}

// "schritte-neu" (Welle 16 „Ganz- und Halbtonschritte vor Intervalle 3“, PLAN Welle 16, Abschnitt 3): Die Stufen 1–3
// von „Tonleitern“ (Ganz- und Halbtonschritte) sind jetzt das eigene Paket „Ganz- und Halbtonschritte“ (schritte-1 … -3),
// die übrigen Tonleitern-Stufen rücken um drei nach vorn: tonleitern-1 … -3 → schritte-1 … -3, tonleitern-4 … -13 →
// tonleitern-1 … -10. Inhalt jeder Stufe gleich, statKeys (s.notes) unverändert. Läuft nach migrateTonleitern (die
// erzeugt erst die Welle-8-Nummern 1–13) und nach migrateDreiklang, vor migrateWiederholen (die legt Einträge mit den
// neuen IDs an). fresh() trägt den Marker; migrateV1 lässt ihn stehen.
export const MIGRATION_SCHRITTE = "schritte-neu";
export const RENAMED_SCHRITTE = Object.freeze(Object.fromEntries(Array.from({ length: 13 }, (_, i) => i + 1)
  .map((n) => [`tonleitern-${n}`, n <= 3 ? `schritte-${n}` : `tonleitern-${n - 3}`])));
const SCHRITTE_ALT = 13;
// „dran bis Stufe n“ (klasse.dran.tonleitern, klasseOffen.tonleitern) alt → neu; ein Wert über 13 (gab es nicht) wie 13.
// Die alte Voreinstellung landet genau auf der neuen (Jahrgang 5: 9 → schritte 3, tonleitern 6; ab 6: 13 → 3 und 10).
export const DRAN_SCHRITTE = (n) => {
  const m = Math.min(n, SCHRITTE_ALT);
  return { schritte: Math.min(m, 3), tonleitern: Math.max(m - 3, 0) };
};
const ganzeZahl = (n) => Number.isInteger(n) && n >= 0;
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
// Neue ID zu einer alten (nur eigene Schlüssel der Tabelle: "constructor", "toString" … sind keine alten IDs), sonst null
const neueId = (id) => (typeof id === "string" && own(RENAMED_SCHRITTE, id) ? RENAMED_SCHRITTE[id] : null);
// Eigenen Schlüssel setzen, auch "__proto__" (wie JSON.parse ihn anlegt; eine Zuweisung setzte den Prototyp)
const setze = (o, k, v) => { Object.defineProperty(o, k, { value: v, enumerable: true, writable: true, configurable: true }); };

// Einträge je Stufen-ID nach RENAMED_SCHRITTE umbenennen (rep, basics, basicsOk, geuebt) – in ein neues Objekt, erst
// die übrigen, dann die umbenannten. Ist die neue ID schon belegt (nur bei beschädigten Ständen), führt merge beide
// zusammen, wenn ok beide annimmt; sonst gewinnt der Eintrag, den ok annimmt, und nimmt ok keinen an, der umbenannte.
// merge(vorhanden, umbenannt): Für gültige Einträge ist die Reihenfolge gleichgültig – minDay/maxDay sind symmetrisch,
// mergeRep nimmt Fach, Fälligkeit und „zuletzt“ symmetrisch und hat sonst keine Felder (repOk in sicherung.js erlaubt
// nur diese drei); ein Test prüft beide Reihenfolgen.
function renameSchritte(map, merge, ok) {
  if (!isMap(map)) return map;
  const out = {};
  for (const [id, e] of Object.entries(map)) if (!neueId(id)) setze(out, id, e);
  for (const [id, e] of Object.entries(map)) {
    const to = neueId(id);
    if (!to) continue;
    if (!own(out, to)) out[to] = e;
    else if (ok(out[to]) && ok(e)) out[to] = merge(out[to], e);
    else if (!ok(out[to])) out[to] = e;
  }
  return out;
}

// Gibt true zurück, wenn sie gelaufen ist. Alles in einem Durchgang in neue Objekte (sonst verkettet 4→1 mit 1→schritte-1).
// „Was offen war, bleibt offen“ ohne eigenen Merker: Die Stufen hängen in derselben Reihe aneinander wie vorher (alt
// k ≥ 5 wird von alt k − 1 geöffnet, neu k − 3 von neu k − 4), tonleitern-1 (alt 4) und schritte-1 (alt 1) sind die
// ersten ihres Pakets und immer offen; Merker offen, played und best wandern mit dem Eintrag; die Jahrgangs-Marke
// rechnet DRAN_SCHRITTE um. levels: der ganze Eintrag wandert; eine schon belegte neue ID verliert nichts (put wie in
// migrateNoten). rep: mergeRep; basicsOk: früherer Tag; basics und geuebt: späterer Tag. stoff: Liste umbenennen,
// Reihenfolge bleibt, Doppelte raus, Nicht-Zeichenketten bleiben stehen. Felder, die fehlen oder keine passende Form
// haben, bleiben, wie sie sind (es wird nichts angelegt).
export function migrateSchritte(s) {
  const done = Array.isArray(s.migrated) ? s.migrated : [];
  if (done.includes(MIGRATION_SCHRITTE)) return false;
  const old = isMap(s.levels) ? s.levels : {};
  const levels = {};
  // Kollision (nur beschädigte Stände): zwei Einträge (Objekte) zusammenführen wie migrateNoten; ist einer kein Objekt,
  // gewinnt das Objekt, sind beide keins, der umbenannte (Korrektur nach der Prüfung, C3)
  const put = (to, st) => {
    if (!own(levels, to)) setze(levels, to, st);
    else if (isMap(levels[to]) && isMap(st)) levels[to] = { ...levels[to], ...st, ...mergeLevel(levels[to], st) };
    else if (!isMap(levels[to])) levels[to] = st;
  };
  for (const [id, st] of Object.entries(old)) if (!neueId(id)) put(id, st);
  for (const [id, st] of Object.entries(old)) if (neueId(id)) put(neueId(id), st);
  s.levels = levels;
  if (neueId(s.current)) s.current = neueId(s.current);
  if (isMap(s.rep)) s.rep = renameSchritte(s.rep, mergeRep, isMap);
  if (isMap(s.basics)) s.basics = renameSchritte(s.basics, maxDay, isDay);
  if (isMap(s.basicsOk)) s.basicsOk = renameSchritte(s.basicsOk, minDay, isDay);
  if (isMap(s.geuebt)) s.geuebt = renameSchritte(s.geuebt, maxDay, isDay);
  if (Array.isArray(s.stoff)) {
    const out = [];
    for (const x of s.stoff) {
      const to = neueId(x) || x;
      if (typeof to !== "string" || !out.includes(to)) out.push(to);
    }
    s.stoff = out;
  }
  // Jahrgang: tonleitern (ganze Zahl ≥ 0) → schritte und tonleitern nach DRAN_SCHRITTE; ein vorhandenes schritte (ganze
  // Zahl ≥ 0, nur bei beschädigten Ständen) zählt als Maximum. Fehlt tonleitern oder ist es unbrauchbar, bleibt alles,
  // wie es ist (schritte wird nicht angelegt; klasse.dranBis liest es dann als 0, wie vorher tonleitern).
  const umziehen = (m) => {
    if (!own(m, "tonleitern") || !ganzeZahl(m.tonleitern)) return m;
    const neu = DRAN_SCHRITTE(m.tonleitern);
    const schritte = ganzeZahl(m.schritte) ? Math.max(m.schritte, neu.schritte) : neu.schritte;
    return { ...m, schritte, tonleitern: neu.tonleitern };
  };
  if (isMap(s.klasse) && isMap(s.klasse.dran)) s.klasse = { ...s.klasse, dran: umziehen(s.klasse.dran) };
  if (isMap(s.klasseOffen)) s.klasseOffen = umziehen(s.klasseOffen);
  s.migrated = [...done, MIGRATION_SCHRITTE];
  return true;
}

// "wiederholen" (25.11.2026, Welle 11): Jede schon geschaffte Stufe ohne Hilfen (beste Runde >= 8) kommt in Fach 1
// des Karteikastens (repeat.js). Die Fälligkeiten werden verteilt, damit nach dem Update nicht alles auf einmal
// fällig ist: in der Reihenfolge von boxIds (Pakete in der Reihenfolge PACKS, Grundlagen zuerst) je Tag
// UMSTELLUNG_JE_TAG Stufen, beginnend heute. Vorhandene Einträge bleiben. boxIds: IDs der Stufen ohne Hilfen in
// der Reihenfolge der Pakete (store.js kennt die Pakete nicht; app.js übergibt sie). Ohne Liste läuft die
// Umstellung nicht und der Marker wird nicht gesetzt. Gibt true zurück, wenn sie gelaufen ist.
// Dazu einmalig die Tagesserie (Wechsel von UTC auf Ortszeit): Östlich von Greenwich (offsetMin < 0) trägt eine
// Runde vor dem alten Tageswechsel (Kuala Lumpur vor 8 Uhr, Bayern vor 1 bzw. 2 Uhr) in lastDay den Vortag. Wer
// gestern früh geübt hat, hat deshalb „vorgestern“ im Stand – das gilt bei der Umstellung als gestern, damit die
// Serie nicht abreißt (touchStreak zählt dann wie gewohnt weiter).
export function migrateWiederholen(s, boxIds, heute = today(), offsetMin = new Date().getTimezoneOffset()) {
  const done = Array.isArray(s.migrated) ? s.migrated : [];
  if (done.includes(MIGRATION_WIEDERHOLEN) || !Array.isArray(boxIds)) return false;
  if (offsetMin < 0 && s.lastDay === addDays(heute, -2)) s.lastDay = addDays(heute, -1);
  const rep = s.rep && typeof s.rep === "object" && !Array.isArray(s.rep) ? s.rep : {};
  let k = 0;
  for (const id of boxIds) {
    if (((s.levels || {})[id] || {}).best >= 8 && !rep[id]) {
      rep[id] = { fach: 1, faellig: addDays(heute, Math.floor(k / UMSTELLUNG_JE_TAG)), zuletzt: null };
      k++;
    }
  }
  s.rep = rep;
  s.migrated = [...done, MIGRATION_WIEDERHOLEN];
  return true;
}

// Hochwassermarke (W-A1) für Stände, die einen Jahrgang tragen, aber keine (oder eine niedrigere) Marke: die Marke
// wird auf das aktuelle „dran“ gehoben. Ohne Marker, weil es nichts kaputt machen kann (die Marke wächst nur) und auch
// einen von Hand gesetzten Stand heilt. Gibt true zurück, wenn sich etwas geändert hat.
export function migrateKlasseOffen(s) {
  const k = s && s.klasse && s.klasse.dran && typeof s.klasse.dran === "object" && !Array.isArray(s.klasse.dran) ? s.klasse.dran : null;
  if (!k) return false;
  const before = JSON.stringify(s.klasseOffen);
  raiseKlasseOffen(s, k);
  return JSON.stringify(s.klasseOffen) !== before;
}

// Alle Umstellungen in der festen Reihenfolge; jede läuft (nicht mit || verketten, sonst liefe die zweite
// beim ersten Laden nicht). true, wenn eine etwas geändert hat. migrateNotenwerte fasst nur notenwerte-* an
// und steht nur der Ordnung halber als dritte; migrateNoten (Welle 12), migrateDreiklang (Welle 13) und migrateSchritte
// (Welle 16, nach migrateTonleitern: sie braucht deren Nummern 1–13) folgen nach den drei Umbenennungen und vor
// migrateWiederholen (die legt Einträge mit den neuen IDs an); migrateWiederholen kommt nach den Umbenennungen (braucht die neuen
// Stufen-IDs); migrateKlasseOffen hebt zuletzt die Marke zum Jahrgang (läuft bei jedem Laden, ändert selten etwas).
export function migrateAll(s, boxIds, heute = today(), offsetMin = new Date().getTimezoneOffset()) {
  const a = migrateIntervalle(s), b = migrateTonleitern(s), c = migrateNotenwerte(s);
  const n = migrateNoten(s);
  const k = migrateDreiklang(s);
  const t = migrateSchritte(s);
  const d = migrateWiederholen(s, boxIds, heute, offsetMin);
  const e = migrateKlasseOffen(s);
  return a || b || c || n || k || t || d || e;
}

// Eigener Speicher statt localStorage (Welle 15 F, mebis-Modus: Adapter aus scorm.js, der in cmi.suspend_data
// schreibt). useStorage(adapter) setzt ihn, useStorage(null) gibt localStorage zurück. Ohne Aufruf bleibt alles wie
// vorher; load und save ohne storage-Argument (ctx.save in app.js) greifen über defaultStorage auf ihn zu.
let eigenerSpeicher = null;
export function useStorage(adapter) { eigenerSpeicher = adapter || null; }
const defaultStorage = () => {
  if (eigenerSpeicher) return eigenerSpeicher;
  try { return globalThis.localStorage || null; } catch (e) { return null; }
};

// Gespeicherten v2-Stand (schon aus JSON gelesen) in einen vollständigen Stand verwandeln: fehlende Felder aus fresh(),
// Marker nur aus dem gespeicherten Stand (nicht aus fresh(): ältere Stände haben keine), dann alle Umstellungen
// (migrateAll mit boxIds und dem örtlichen Tag von now). s teilt verschachtelte Felder mit parsed (die Umstellungen
// dürfen sie verändern) – parsed also immer frisch aus JSON.parse übergeben. Gemeinsamer Weg für load und das Laden
// einer Sicherung (Welle 15 D, sicherung.readBackup). changed: true, wenn eine Umstellung etwas geändert hat (load
// speichert dann).
export function fromSaved(parsed, boxIds, now = new Date()) {
  const s = Object.assign(fresh(), parsed, { migrated: Array.isArray(parsed.migrated) ? parsed.migrated : [] });
  const changed = migrateAll(s, boxIds, today(now), now.getTimezoneOffset());
  return { s, changed };
}

// Zustand laden: zuerst v2, sonst v1 übernehmen und als v2 speichern (v1 bleibt unverändert).
// Danach die einmaligen Umstellungen (fromSaved → migrateAll: migrateIntervalle, migrateTonleitern, migrateNotenwerte,
// migrateNoten, migrateDreiklang, migrateSchritte, migrateWiederholen mit boxIds und dem örtlichen Tag von now); geändert wird nur einmal gespeichert.
export function load(storage = defaultStorage(), now = new Date(), boxIds = null) {
  try {
    if (!storage) return fresh();
    const raw = storage.getItem(KEY_V2);
    if (raw) {
      const { s, changed } = fromSaved(JSON.parse(raw), boxIds, now);
      if (changed) save(s, storage);
      return s;
    }
    const old = storage.getItem(KEY_V1);
    if (old) {
      const s = migrateV1(JSON.parse(old));
      migrateAll(s, boxIds, today(now), now.getTimezoneOffset());
      save(s, storage);
      return s;
    }
  } catch (e) { /* ohne Speicher weiter */ }
  return fresh();
}

export function save(s, storage = defaultStorage()) {
  try { if (storage) storage.setItem(KEY_V2, JSON.stringify(s)); } catch (e) { /* ignorieren */ }
}

// Örtlicher Tag als "JJJJ-MM-TT" (seit Welle 11; bis Welle 10 galt der Tag in UTC, der in Malaysia um 8 Uhr
// morgens und in Bayern um 1 bzw. 2 Uhr nachts wechselte). offsetMin wie Date#getTimezoneOffset (Minuten
// UTC − Ortszeit: Kuala Lumpur −480, Bayern −60 im Winter und −120 im Sommer, New York +300); für Tests einstellbar.
export const localDay = (now = new Date(), offsetMin = now.getTimezoneOffset()) =>
  new Date(now.getTime() - offsetMin * 60000).toISOString().slice(0, 10);

// Heute (örtlich); offsetMin wie bei localDay
export const today = (now = new Date(), offsetMin) => localDay(now, offsetMin === undefined ? now.getTimezoneOffset() : offsetMin);

// Tag + n Tage, nur auf dem Text des Tages gerechnet (über Date.UTC, unabhängig von Sommerzeit und Zeitzone)
export function addDays(day, n) {
  const [y, m, d] = String(day).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

// Ganze Tage von a bis b (b − a; positiv, wenn b später ist)
export function dayDiff(a, b) {
  const t = (day) => { const [y, m, d] = String(day).split("-").map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((t(b) - t(a)) / 864e5);
}

// Tage in Folge: gleicher Tag ändert nichts, gestern +1, sonst wieder 1 (örtliches Datum).
// Umstellung von UTC auf Ortszeit (Welle 11), die Serie reißt dabei nicht ab:
// - westlich von Greenwich kann der alte UTC-Tag in lastDay einen Tag *nach* dem örtlichen Tag liegen; ein Tag in
//   der Zukunft gilt als heute (nichts ändern), am Tag darauf zählt die Serie wie gewohnt weiter;
// - östlich (Kuala Lumpur, Bayern) liegt der alte UTC-Tag bei einer Runde von heute höchstens einen Tag zurück
//   und zählt als gestern (die Serie zählt dann einmalig einen Tag weiter); eine Runde von gestern früh steht als
//   „vorgestern“ im Stand – das gleicht migrateWiederholen beim ersten Laden einmalig aus.
export function touchStreak(s, now = new Date(), offsetMin) {
  const t = today(now, offsetMin);
  if (s.lastDay === t) return s;
  if (typeof s.lastDay === "string" && s.lastDay > t) return s;
  s.dayStreak = s.lastDay === addDays(t, -1) ? bis(s.dayStreak + 1) : 1;
  s.lastDay = t;
  return s;
}

// Stufe, deren Ergebnis eine Stufe freischaltet: das Feld requires (Stufen-ID im selben Paket, seit
// Paket „Intervalle 7–12“), sonst die Stufe davor. null für die erste Stufe (ohne requires), für
// unbekannte Stufen und für ein requires, das es im Paket nicht gibt (die Stufe bleibt dann gesperrt).
export function unlockedBy(pack, levelId) {
  const i = pack.levels.findIndex((l) => l.id === levelId);
  if (i < 0) return null;
  const req = pack.levels[i].requires;
  if (req !== undefined) return pack.levels.find((l) => l.id === req) || null;
  return i === 0 ? null : pack.levels[i - 1];
}

// Stufen, die das Ergebnis von levelId freischaltet (in der Reihenfolge des Pakets)
export const unlocks = (pack, levelId) => pack.levels.filter((l) => {
  const by = unlockedBy(pack, l.id);
  return !!by && by.id === levelId;
});

// Erste Stufe eines Pakets ist offen; jede weitere ab best >= 8 in der Stufe, die sie freischaltet
// (unlockedBy), oder mit unlockAll. Eine Stufe mit unbekanntem requires bleibt gesperrt.
// Eine schon gespielte Stufe bleibt offen (seit „Intervalle neu“: übernommener Fortschritt in
// tonleitern-7 und -8, auch wenn tonleitern-6 noch nicht geschafft ist).
// Mit Jahrgang (Welle 11, Schritt 11) ist zusätzlich alles bis „dran“ des Pakets sofort offen, auch die Stufen in
// „Jetzt dran“ (Entscheidung Sandra 8). Die Regel kommt nur dazu (oder-verknüpft): Der Jahrgang öffnet, er schließt nie.
// Gelesen wird die Hochwassermarke (klasseOffenBis, W-A1): Was ein Jahrgang einmal geöffnet hat, bleibt offen, auch
// nach „Jahrgang entfernen“ oder einem niedrigeren Jahrgang. Abschnitte, „Jetzt dran“ und „Weiter üben“ folgen
// weiter der aktuellen Einstellung (klasse.js sections, nextUp).
// Merker offen: true im Eintrag (Welle 12, migrateNoten): eine Stufe, die vor der Umnummerierung offen war, aber noch
// nie gespielt wurde, bleibt offen. Der Merker zählt nicht als gespielt (played bleibt 0).
export function isUnlocked(s, pack, levelId) {
  const i = pack.levels.findIndex((l) => l.id === levelId);
  if (i < 0) return false;
  if (s.unlockAll) return true;
  if (((s.levels[levelId] || {}).played || 0) > 0) return true;
  if ((s.levels[levelId] || {}).offen === true) return true;
  if ((pack.levels[i].no ?? i + 1) <= klasseOffenBis(s, pack.id)) return true;
  const by = unlockedBy(pack, levelId);
  if (!by) return i === 0 && pack.levels[i].requires === undefined;
  return ((s.levels[by.id] || {}).best || 0) >= 8;
}

// „dran bis Stufe n“ eines Pakets aus der Einstellung der Lehrkraft (0 ohne Einstellung oder bei unbrauchbarem Wert;
// fehlt der Wert eines Pakets aus NEU_SEIT_W14 (hoeren, kadenz, klang) in einer älteren Einstellung, die Voreinstellung des Jahrgangs) – gelesen nur über
// klasse.dranBis
export function klasseDran(s, packId) {
  return dranBis(s && s.klasse, packId);
}

// Hochwassermarke eines Pakets (W-A1): das höchste je übernommene „dran“ (0 ohne Marke oder bei unbrauchbarem Wert)
export function klasseMarke(s, packId) {
  const m = s && s.klasseOffen && typeof s.klasseOffen === "object" && !Array.isArray(s.klasseOffen) ? s.klasseOffen[packId] : 0;
  return Number.isInteger(m) && m > 0 ? m : 0;
}

// Bis zu welcher Stufe der Jahrgang ein Paket öffnet: das Größere aus Marke und aktueller Einstellung (die Marke
// trägt die aktuelle Einstellung schon, das Maximum hält auch einen Stand ohne Marke richtig)
export const klasseOffenBis = (s, packId) => Math.max(klasseMarke(s, packId), klasseDran(s, packId));

// dran einer Einstellung mit den Werten, die dranBis für die Pakete aus NEU_SEIT_W14 liest (fehlt dran.hoeren,
// dran.kadenz oder dran.klang in einer älteren Einstellung: die Voreinstellung des Jahrgangs). Nur für die Marke in setKlasse/clearKlasse,
// damit ein Wechsel oder das Entfernen des Jahrgangs keine Stufe von „Hören“, „Kadenz“ oder „Hören 2“ schließt; gespeichert wird k.dran unverändert,
// und beim Laden (migrateKlasseOffen) kommt nichts dazu.
const dranMitNeuen = (k) => {
  const d = k && k.dran && typeof k.dran === "object" && !Array.isArray(k.dran) ? { ...k.dran } : {};
  for (const id of NEU_SEIT_W14) d[id] = dranBis(k, id);
  return d;
};

// Marke je Paket auf das Maximum aus Marke und dran heben (nur gültige ganze Zahlen ≥ 0; die Marke sinkt nie)
function raiseKlasseOffen(s, dran) {
  const m = s.klasseOffen && typeof s.klasseOffen === "object" && !Array.isArray(s.klasseOffen) ? { ...s.klasseOffen } : {};
  for (const [id, n] of Object.entries(dran || {})) {
    if (!Number.isInteger(n) || n <= 0) continue;
    const alt = Number.isInteger(m[id]) && m[id] > 0 ? m[id] : 0;
    if (n > alt) m[id] = n;
  }
  s.klasseOffen = m;
}

// Jahrgang setzen bzw. entfernen (Welle 11, Schritt 11): die einzigen Stellen, die s.klasse schreiben. app.js ruft
// sie erst nach der Bestätigung im Dialog auf, mit dem Ergebnis von klasse.parseLink. Fortschritt, Sterne,
// Erfahrungspunkte und Karteikasten bleiben unberührt. Eine unbrauchbare Einstellung wird abgewiesen (Fehler), der
// Stand bleibt dann wie er war. Beide heben die Hochwassermarke s.klasseOffen (W-A1) auf das Maximum aus Marke,
// bisheriger und neuer Einstellung: Ein niedrigerer Jahrgang und das Entfernen schließen nichts („Dein Fortschritt
// bleibt, es schließt sich nichts.“).
// Tonarten-Auswahl (Welle 13, k.vz von 2 bis 7, fehlend = 4): wird mit gespeichert, als klasse.vz nur, wenn sie von 4
// abweicht (kanonische Form wie klasse.parseLink; klasse.vzOf liest ein fehlendes Feld als 4). Sie braucht keine
// Hochwassermarke: Sie ändert nur, aus welchen Tonarten Aufgaben kommen, und öffnet oder schließt keine Stufe.
// clearKlasse entfernt sie mit dem Jahrgang.
// Vorschlag zum Wiederholen (Welle 15 E, PLAN Welle 15 E, Abschnitt 3.2; k.stoff, Liste von Stufen-IDs): wird als
// klasse.stoff mit gespeichert, nur wenn er nicht leer ist (sonst fehlt das Feld). Geprüft wird hier ohne Pakete: fehlt
// bzw. null oder eine nicht leere Liste von Zeichenketten der Form „paket-n“, sonst wirft es wie bisher. Der Vorschlag
// hebt keine Marke und öffnet nichts (er ist keine Zeile von dran); gelesen wird er nur über repeat.stoffLkOf
// (bereinigt) und klasse.stoffVon (roh), angehakt über repeat.uebernimmKlasse. clearKlasse entfernt ihn mit dem
// Jahrgang, store.reset behält ihn (Teil von klasse). Wer Stufen-IDs umbenennt (migrate*), benennt auch klasse.stoff
// um – wie state.stoff in migrateSchritte.
export function setKlasse(s, k) {
  const ok = k && Number.isInteger(k.jahrgang) && k.jahrgang >= 5 && k.jahrgang <= 13
    && (k.zweig === null || k.zweig === undefined || k.zweig === "mug")
    && k.dran && typeof k.dran === "object" && !Array.isArray(k.dran)
    && Object.values(k.dran).every((n) => Number.isInteger(n) && n >= 0)
    && (k.vz === undefined || k.vz === null || (Number.isInteger(k.vz) && k.vz >= VZ_MIN && k.vz <= VZ_MAX))
    && (k.stoff === undefined || k.stoff === null
      || (Array.isArray(k.stoff) && k.stoff.length > 0 && k.stoff.every((id) => typeof id === "string" && /^[a-z]+-\d+$/.test(id))));
  if (!ok) throw new Error("Ungültige Einstellung für den Jahrgang");
  if (s.klasse && s.klasse.dran && typeof s.klasse.dran === "object") raiseKlasseOffen(s, dranMitNeuen(s.klasse));
  raiseKlasseOffen(s, dranMitNeuen(k));
  const vz = k.vz ?? VZ_STANDARD;
  const stoff = Array.isArray(k.stoff) ? k.stoff : [];
  s.klasse = { jahrgang: k.jahrgang, zweig: k.zweig ?? null, dran: { ...k.dran }, ...(vz !== VZ_STANDARD ? { vz } : {}),
    ...(stoff.length ? { stoff: [...stoff] } : {}) };
  return s;
}

export function clearKlasse(s) {
  if (s.klasse && s.klasse.dran && typeof s.klasse.dran === "object") raiseKlasseOffen(s, dranMitNeuen(s.klasse));
  s.klasse = null;
  return s;
}

export const starsFor = (c) => (c >= 9 ? 3 : c >= 7 ? 2 : c >= 5 ? 1 : 0);

// Ergebnis einer Runde (10 Aufgaben) eintragen; zählt auch die Tage in Folge. Seit Welle 11 (Schritt 7) auch
// last (Richtige der letzten Runde) und day (ihr örtlicher Tag) für „zuletzt unter 8 von 10“ (repeat.basicsOffer).
export function recordRound(s, levelId, correct, now = new Date()) {
  const stars = starsFor(correct);
  const st = s.levels[levelId] || { stars: 0, best: 0, played: 0 };
  st.played = bis(st.played + 1); st.best = Math.max(st.best, correct); st.stars = Math.max(st.stars, stars);
  st.last = correct; st.day = today(now);
  s.levels[levelId] = st;
  const gained = correct * 10 + stars * 20;
  s.xp = bis(s.xp + gained);
  touchStreak(s, now);
  return { stars, gained };
}

// Gemischte Runde beenden (Welle 11, Schritt 6): kind "wiederholen" (Wiederholung über Tage), "grundlagen"
// („Grundlagen wiederholen“) oder "stoff" („Wiederholen nach Stoff“, Welle 15 C). Erfahrungspunkte: 10 je richtige
// Antwort, bei „wiederholen“ dazu der Bonus wie in einer normalen Runde (20 · Sterne nach starsFor); „grundlagen“ und
// „stoff“ ohne Bonus (Sandra, 08.12.2026: XP wie Grundlagen). Alle zählen für die Tagesserie. Kein Eintrag in s.levels:
// keine Sterne, keine beste Runde, keine Freischaltung. Die Antworten selbst zählen schon über recordAnswer in
// der Statistik ihrer eigenen Stufe. total ist für die Ergebniskarte da und ändert die Punkte nicht.
export const MIXED_KINDS = ["wiederholen", "grundlagen", "stoff"];
export function recordMixedRound(s, kind, correct, total, now = new Date()) {
  if (!MIXED_KINDS.includes(kind)) throw new Error(`Unbekannte Art der Runde: ${kind}`);
  const gained = correct * 10 + (kind === "wiederholen" ? starsFor(correct) * 20 : 0);
  s.xp = bis(s.xp + gained);
  touchStreak(s, now);
  return { gained, total };
}

// Eine Antwort zählen und je Aufgabe vermerken: { ok, bad, sec, timed, last, hist, hsec }.
// sec ist die Summe der Antwortzeiten richtiger Antworten in Sekunden, timed deren Anzahl,
// last der Tag der letzten Antwort. sec (optional) zählt nur bei richtigen Antworten und
// höchstens mit ZEIT_DECKEL Sekunden. hist sind die letzten FENSTER Ergebnisse ("1"/"0"),
// hsec die letzten FENSTER gemessenen Zeiten richtiger Antworten (für den Zustand in adapt.js).
// Alte Einträge ohne diese Felder gelten als 0, null bzw. leer; keine Migration nötig.
// Alle Zähler sättigen an ZAEHLER_MAX, sec an SEK_MAX (C-N1); timed ≤ ok bleibt wahr.
export function recordAnswer(s, key, ok, sec, now = new Date()) {
  zaehleAntwort(s, ok);
  const e = s.notes[key] || {};
  e.ok = bis((e.ok || 0) + (ok ? 1 : 0));
  e.bad = bis((e.bad || 0) + (ok ? 0 : 1));
  e.sec = e.sec || 0;
  e.timed = e.timed || 0;
  e.hist = ((typeof e.hist === "string" ? e.hist : "") + (ok ? "1" : "0")).slice(-FENSTER);
  e.hsec = Array.isArray(e.hsec) ? e.hsec : [];
  if (ok && typeof sec === "number" && Number.isFinite(sec) && sec >= 0) {
    const t = Math.round(Math.min(sec, ZEIT_DECKEL) * 100) / 100;
    e.sec = Math.min(Math.round((e.sec + t) * 100) / 100, SEK_MAX);
    e.timed = bis(e.timed + 1);
    e.hsec = [...e.hsec, t].slice(-FENSTER);
  }
  e.last = today(now);
  s.notes[key] = e;
  return s;
}

// Gesamtzähler einer Antwort (answered, bei richtiger Antwort auch correct), gesättigt an ZAEHLER_MAX: correct ≤ answered
// bleibt wahr. Für recordAnswer und engine.countAnswer (Antworten ohne statKey).
export function zaehleAntwort(s, ok) {
  s.answered = bis(s.answered + 1);
  if (ok) s.correct = bis(s.correct + 1);
  return s;
}

// Ergebnis einer Blitz-Runde eintragen; zählt auch die Tage in Folge
export function recordBlitz(s, score, bestCombo, now = new Date()) {
  const record = score > s.blitzRecord;
  s.blitzRecord = bis(Math.max(s.blitzRecord, score));
  s.bestCombo = bis(Math.max(s.bestCombo, bestCombo));
  const gained = score * 5 + (record ? 50 : 0);
  s.xp = bis(s.xp + gained);
  touchStreak(s, now);
  return { record, gained };
}

// Zurücksetzen: Ton, Eingabeart, Merksprüche, der Jahrgang der Lehrkraft (klasse) und seine Hochwassermarke
// (klasseOffen) bleiben erhalten (Einstellungen, kein Fortschritt); der Karteikasten (rep) wird gelöscht, ebenso die
// Auswahl „Wiederholen nach Stoff“ (stoff, Welle 15 C: nicht in fresh() und nicht in dieser Liste, also weg) und der
// Merker „geübt“ je Stufe (geuebt, Welle 15 C Korrektur B1: ebenso). Die eigenen Liedbeispiele (lieder, Welle
// Liedanfänge, F12) bleiben wie die Merksprüche – nur die brauchbaren Plätze (lieder.brauchbareLieder: Schlüssel nach
// PLATZ_ID, Liste nach listeOk; Prüfung Fable AP 2, C4); ohne einen solchen Platz entsteht kein Schlüssel lieder.
export const reset = (s) => {
  const lieder = brauchbareLieder(s.lieder);
  return Object.assign(fresh(), {
    muted: s.muted, input: s.input, sprueche: s.sprueche && typeof s.sprueche === "object" ? s.sprueche : {},
    klasse: s.klasse && typeof s.klasse === "object" ? s.klasse : null,
    klasseOffen: s.klasseOffen && typeof s.klasseOffen === "object" && !Array.isArray(s.klasseOffen) ? { ...s.klasseOffen } : {},
    ...(lieder ? { lieder } : {}),
  });
};

// Trefferquote in Prozent oder null, wenn noch nichts beantwortet wurde
export const accuracy = (s) => (s.answered ? Math.round((100 * s.correct) / s.answered) : null);
