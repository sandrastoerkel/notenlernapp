// Wiederholung über Tage (Welle 11): Karteikasten nach Leitner mit fünf Fächern, je Stufe ohne Hilfen.
// Reines Modul ohne DOM und ohne Speicher: Die Funktionen lesen den übergebenen Zustand (state.rep) und die
// übergebenen Pakete; nur enter, applyReview und afterRound verändern state.rep. Tage sind Texte "JJJJ-MM-TT"
// (örtliches Datum, store.today). Nichts hier sperrt eine Stufe (Leitsatz: nichts Gelerntes wird je gesperrt).
import { addDays, dayDiff, isUnlocked, setKlasse, clearKlasse } from "./store.js";
// klasse.js bindet nichts ein (kein Kreis über store.js)
import { sections, stoffVon } from "./klasse.js";

// Abstände je Fach in Tagen (Sandra, 24.11.2026): Fach 1 nach 1 Tag, … Fach 5 nach 30 Tagen
export const ABSTAENDE = [1, 3, 7, 14, 30];
export const FAECHER = ABSTAENDE.length;
// Aufgaben je Runde „Wiederholen“ bzw. „Grundlagen wiederholen“ (Sandra, 24.11.2026)
export const RUNDE_WIEDERHOLEN = 10;
export const RUNDE_GRUNDLAGEN = 6;
// Höchstens so viele Stufen je Wiederholungsrunde, damit je Stufe mindestens drei Aufgaben das Urteil tragen
export const MAX_STUFEN = 3;
// Stufen mit nur zwei Antwortknöpfen (level.guess, Raten) bekommen mindestens so viele Aufgaben
export const MIN_AUFGABEN_RATEN = 4;

// Gehört eine Stufe in den Kasten? Nur Stufen ohne Hilfen (dort wird abgerufen, nicht abgelesen).
export const inBox = (level) => !!level && !(Array.isArray(level.helps) && level.helps.length > 0);

// IDs aller Stufen ohne Hilfen in der Reihenfolge der Pakete (für store.load / migrateWiederholen)
export const boxIds = (packs) => packs.flatMap((p) => p.levels.filter(inBox).map((l) => l.id));

const repOf = (state) => {
  if (!state.rep || typeof state.rep !== "object" || Array.isArray(state.rep)) state.rep = {};
  return state.rep;
};

// Fach auf 1 … FAECHER begrenzen (unbekannte Werte gelten als Fach 1)
const clampFach = (f) => (Number.isInteger(f) ? Math.min(FAECHER, Math.max(1, f)) : 1);

// Stufe in Fach 1 aufnehmen, fällig morgen – nur wenn es noch keinen Eintrag gibt.
// Gibt den neuen Eintrag zurück oder null (schon im Kasten).
export function enter(state, levelId, heute) {
  const rep = repOf(state);
  if (rep[levelId]) return null;
  rep[levelId] = { fach: 1, faellig: addDays(heute, ABSTAENDE[0]), zuletzt: heute };
  return rep[levelId];
}

// Ort einer Stufe in den Paketen: [Paket-Index, Stufen-Index] oder null
function position(packs, levelId) {
  for (let p = 0; p < packs.length; p++) {
    const i = packs[p].levels.findIndex((l) => l.id === levelId);
    if (i >= 0) return [p, i];
  }
  return null;
}

// Uhr vorgestellt und wieder zurück (Korrektur W-C1): Ein Eintrag, der in der „Zukunft“ geübt wurde (zuletzt nach
// heute) oder weiter in der Zukunft fällig ist, als sein Fach erlaubt (faellig − heute > Abstand des Fachs), gilt
// heute als fällig – sonst verschwände die Wiederholung bis zum vorgestellten Datum („in 1139 Tagen“). Einträge aus
// der Umstellung (zuletzt: null) sind über mehrere Tage verteilt (31 Stufen, je Tag 3: höchstens 10 Tage); für sie
// gilt als Grenze der größte Abstand (30 Tage). Ein Tag Spielraum (TOLERANZ_TAGE): Auf einer Reise nach Westen
// (Kuala Lumpur → Bayern) kann der örtliche Tag um einen Tag zurückspringen; das soll nichts vorziehen.
export const TOLERANZ_TAGE = 1;

// Tag, ab dem ein Eintrag als fällig zählt (faellig, bei vor- und zurückgestellter Uhr heute) oder null
function dueDay(e, heute) {
  if (!e || typeof e.faellig !== "string") return null;
  if (e.faellig <= heute) return e.faellig;
  const zuletzt = typeof e.zuletzt === "string" ? e.zuletzt : null;
  const abstand = zuletzt ? ABSTAENDE[clampFach(e.fach) - 1] : ABSTAENDE[FAECHER - 1];
  if ((zuletzt && dayDiff(heute, zuletzt) > TOLERANZ_TAGE) || dayDiff(heute, e.faellig) > abstand + TOLERANZ_TAGE) return heute;
  return e.faellig;
}

// Ist ein Eintrag des Kastens heute fällig? (mit der Regel zur zurückgestellten Uhr, dueDay)
export const isDueEntry = (e, heute) => { const f = dueDay(e, heute); return f !== null && f <= heute; };

// Fällige Stufen (isDueEntry), sortiert: am längsten fällig zuerst, bei Gleichstand Grundlagen vor dem, was
// auf ihnen aufbaut (Reihenfolge der Pakete, dann der Stufen). Einträge zu Stufen, die es nicht (mehr) gibt oder
// die Hilfen haben, bleiben außen vor.
export function due(state, packs, heute) {
  const rep = state.rep || {};
  return Object.keys(rep)
    .map((id) => ({ id, f: dueDay(rep[id], heute), pos: position(packs, id) }))
    .filter((e) => typeof e.f === "string" && e.f <= heute && e.pos && inBox(packs[e.pos[0]].levels[e.pos[1]]))
    .sort((a, b) => (a.f < b.f ? -1 : a.f > b.f ? 1 : a.pos[0] - b.pos[0] || a.pos[1] - b.pos[1]))
    .map((e) => e.id);
}

// Frühester künftiger Fälligkeitstag (nach heute) oder null; was nach dueDay heute fällig ist, zählt nicht
export function nextDue(state, heute) {
  const days = Object.values(state.rep || {}).map((e) => dueDay(e, heute))
    .filter((f) => typeof f === "string" && f > heute).sort();
  return days.length ? days[0] : null;
}

const levelOf = (packs, id) => { const pos = position(packs, id); return pos ? packs[pos[0]].levels[pos[1]] : null; };

// Aufteilung von total Aufgaben auf k Stufen: gleich, der Rest an die ersten (10 → 10 / 5+5 / 4+3+3)
const split = (total, k) => Array.from({ length: k }, (_, i) => Math.floor(total / k) + (i < total % k ? 1 : 0));

// Plan für die nächste Runde „Wiederholen“: [{ id, n, guess? }] aus den am längsten fälligen Stufen (Reihenfolge wie due),
// höchstens MAX_STUFEN, zusammen RUNDE_WIEDERHOLEN Aufgaben. Eine Stufe mit nur zwei Knöpfen (level.guess) bekommt
// den größten Anteil und mindestens MIN_AUFGABEN_RATEN Aufgaben. Reicht das bei drei Stufen nicht für alle
// (zwei oder drei Ratestufen: 4 + 4 + 2 ließe einer Stufe nur zwei Aufgaben), kommen nur die ersten zwei Stufen
// in die Runde (5 + 5); die dritte bleibt fällig und kommt in der nächsten Runde. Leer, wenn nichts fällig ist.
// guess: true steht nur an Ratestufen (für das strengere Urteil in passed, Korrektur W-B1).
// Ohne Ton (state.muted, Welle 14, PLAN Abschnitt 8): Hörstufen (level.hear) kommen nicht in den Plan. Sie bleiben
// fällig und behalten ihr Fach (nichts hier schreibt state.rep); mit Ton nimmt die Runde sie wie jede andere Stufe.
// Ebenso ohne Web Audio (opts.sound === false, Prüfung M1): sonst sperrte die Startkarte „Auf diesem Gerät kann die
// App keinen Ton spielen.“ die ganze Runde mit den fälligen Stufen der anderen Pakete („nichts anderes hängt davon ab“).
export const isHearLevel = (level) => !!level && level.hear === true;
const skipsHear = (state, opts) => (!!state && state.muted === true) || (!!opts && opts.sound === false);
export function reviewPlan(state, packs, heute, opts = {}) {
  const ids = due(state, packs, heute).filter((id) => !(skipsHear(state, opts) && isHearLevel(levelOf(packs, id)))).slice(0, MAX_STUFEN);
  return shareOut(ids, packs);
}

// Aufteilung der RUNDE_WIEDERHOLEN Aufgaben auf die Stufen list (höchstens MAX_STUFEN, in der gewünschten Reihenfolge)
// mit der Ratestufen-Regel aus reviewPlan (Welle 15 C herausgezogen, gemeinsam mit stoffPlan; Verhalten unverändert):
// Ratestufen bekommen die größten Anteile und mindestens MIN_AUFGABEN_RATEN, sonst fallen hintere Stufen weg.
function shareOut(list, packs) {
  let ids = list;
  const isGuess = (id) => (levelOf(packs, id) || {}).guess === true;
  const fits = (list) => {
    const shares = split(RUNDE_WIEDERHOLEN, list.length);
    const guesses = list.filter(isGuess).length;
    // die größten Anteile gehen an die Ratestufen; jede Ratestufe braucht MIN_AUFGABEN_RATEN
    return shares.slice(0, guesses).every((n) => n >= MIN_AUFGABEN_RATEN);
  };
  while (ids.length > 1 && !fits(ids)) ids = ids.slice(0, -1);
  const shares = split(RUNDE_WIEDERHOLEN, ids.length);
  // Anteile verteilen: zuerst die Ratestufen (in der Reihenfolge von due), dann die übrigen
  const order = [...ids.filter(isGuess), ...ids.filter((id) => !isGuess(id))];
  const n = Object.fromEntries(order.map((id, i) => [id, shares[i]]));
  return ids.map((id) => (isGuess(id) ? { id, n: n[id], guess: true } : { id, n: n[id] }));
}

// Urteil „sitzt“: bei n Aufgaben höchstens ⌊n / 5⌋ Fehler (3 oder 4: alle richtig; 5: einer daneben; 10: zwei).
// Ratestufen (guess, nur zwei Knöpfe; Korrektur W-B1): höchstens 2 · ⌊n / 10⌋ Fehler (4 und 5 Aufgaben: alle
// richtig, 10: zwei daneben). Wer nur rät, besteht so höchstens in 6,3 % der Runden (4 Aufgaben: 1/16; 5: 1/32;
// 10: 56/1024 = 5,5 %, so selten wie die Freischaltung mit 8 von 10); mit ⌊5 / 5⌋ waren es bei 5 Aufgaben 18,8 %.
export const passed = (n, fehler, guess = false) => fehler <= (guess ? 2 * Math.floor(n / 10) : Math.floor(n / 5));

// Ergebnis der gemischten Runde (engine: [{ id, n, ok }]) mit guess aus dem Plan (reviewPlan) ergänzen
export const withGuess = (perLevel, plan) => perLevel.map((e) => {
  const p = (plan || []).find((x) => x.id === e.id);
  return p && p.guess ? { ...e, guess: true } : e;
});

// Urteil je Stufe (Korrektur nach der Prüfung, W-B2): "sitzt" (passed), "fast" (genau ein Fehler, aber nicht
// bestanden – bei 3 oder 4 Aufgaben bzw. bei Ratestufen mit 4 oder 5) oder "wacklig" (zwei und mehr Fehler über der
// Grenze). Ein einzelner Fehler stuft damit nie zurück: Wer 90 % kann, bekäme sonst bei 4 + 3 + 3 Aufgaben in zwei
// von drei Runden ein „noch wacklig“. Bei 5 und mehr Aufgaben gilt ⌊n / 5⌋ unverändert (ein Fehler sitzt dort ohnehin).
// „fast“ erst ab 3 Aufgaben (bei 1 oder 2 wäre ein Fehler die Hälfte und mehr; reviewPlan plant nie weniger als 3).
export function verdictOf(n, fehler, guess = false) {
  if (passed(n, fehler, guess)) return "sitzt";
  return fehler === 1 && n >= 3 ? "fast" : "wacklig";
}

// Ergebnis einer Wiederholung eintragen. perLevel = [{ id, n, ok, guess? }] (n Aufgaben, ok davon richtig).
// sitzt: ein Fach weiter (höchstens FAECHER), fällig nach dem Abstand des neuen Fachs. fast: Fach bleibt, morgen
// wieder fällig. wacklig: ein Fach zurück (nicht unter 1), morgen wieder fällig. Fach 5 bleibt 5 und kommt alle 30
// Tage wieder. Gibt je Stufe { id, n, richtig, urteil, sitzt, fach, inTagen, faellig } zurück (für die Ergebniskarte;
// sitzt = urteil === "sitzt").
export function applyReview(state, perLevel, heute) {
  const rep = repOf(state);
  return perLevel.map(({ id, n, ok, guess }) => {
    const alt = rep[id] ? clampFach(rep[id].fach) : 1;
    const urteil = verdictOf(n, n - ok, guess === true);
    const sitzt = urteil === "sitzt";
    const fach = sitzt ? Math.min(FAECHER, alt + 1) : urteil === "fast" ? alt : Math.max(1, alt - 1);
    const inTagen = sitzt ? ABSTAENDE[fach - 1] : 1;
    const faellig = addDays(heute, inTagen);
    rep[id] = { fach, faellig, zuletzt: heute };
    return { id, n, richtig: ok, urteil, sitzt, fach, inTagen, faellig };
  });
}

// Nach einer normalen Runde (10 Aufgaben) in level mit correct Richtigen:
// - Stufe mit Hilfen: nichts (null);
// - noch nicht im Kasten: ab 8 Richtigen in Fach 1, fällig morgen ({ id, sitzt: true, fach: 1, inTagen: 1, neu: true });
// - im Kasten und fällig: zählt wie eine Wiederholung mit 10 Aufgaben (sitzt ab 8 Richtigen, sonst ein Fach zurück;
//   „fast“ gibt es bei 10 Aufgaben nicht, ein Fehler sitzt);
// - im Kasten, nicht fällig, ab 8 Richtigen: nichts (viel Üben am selben Tag soll den Abstand nicht verlängern);
// - im Kasten, nicht fällig, unter 8 Richtigen (Korrektur W-B7): ein deutliches Vergessen wird nicht übergangen –
//   die Stufe ist morgen wieder fällig (faellig = min(faellig, morgen)), das Fach bleibt (die Wiederholung morgen
//   entscheidet). Ergebnis { id, n, richtig, sitzt: false, fach, inTagen: 1, faellig, vorgezogen: true }.
export function afterRound(state, level, correct, heute) {
  if (!inBox(level)) return null;
  const e = (state.rep || {})[level.id];
  if (!e) {
    if (correct < 8) return null;
    enter(state, level.id, heute);
    return { id: level.id, sitzt: true, fach: 1, inTagen: ABSTAENDE[0], neu: true };
  }
  if (!isDueEntry(e, heute)) {
    if (correct >= 8) return null;
    const morgen = addDays(heute, 1);
    const fach = clampFach(e.fach);
    // nicht fällig heißt hier: faellig liegt nach heute, also mindestens morgen
    const faellig = typeof e.faellig === "string" && e.faellig < morgen ? e.faellig : morgen;
    state.rep[level.id] = { ...e, fach, faellig };
    return { id: level.id, n: RUNDE_WIEDERHOLEN, richtig: correct, sitzt: false, fach, inTagen: dayDiff(heute, faellig), faellig, vorgezogen: true };
  }
  return applyReview(state, [{ id: level.id, n: RUNDE_WIEDERHOLEN, ok: correct, guess: level.guess === true }], heute)[0];
}

// Warten heute nur Hörstufen auf die Wiederholung, weil der Ton aus ist? (fällig sind nur Hörstufen, state.muted;
// für die Zeile „Hörstufen warten, bis du den Ton einschaltest.“ auf der Karte „Heute“)
export function hearOnlyWaiting(state, packs, heute) {
  if (!skipsHear(state)) return false;
  const ids = due(state, packs, heute);
  return ids.length > 0 && ids.every((id) => isHearLevel(levelOf(packs, id)));
}

/* ---------- Voraussetzungen (Welle 11, Schritt 5) ----------
Jede Stufe kennt ihre direkten Voraussetzungen (level.needs, Tabelle in docs/PLAN.md, Abschnitt 1). Ohne das
Feld gilt die Voreinstellung: die nächste frühere Stufe ohne Hilfen im selben Paket (gibt es keine: keine).
Ein gesetztes needs ersetzt die Voreinstellung ganz (needs: [] = keine). Ziele sind immer Stufen ohne Hilfen,
weiter vorn im selben Paket oder in einem früheren Paket (Tests in test/repeat.test.js); der Graph hat damit
keinen Kreis. Nichts davon sperrt eine Stufe: Voraussetzungen ordnen und bieten an. */

// Direkte Voraussetzungen der Stufe levelId: Liste von Stufen-IDs (leer, wenn keine oder die Stufe unbekannt ist)
export function needsOf(packs, levelId) {
  const pos = position(packs, levelId);
  if (!pos) return [];
  const [p, i] = pos, lv = packs[p].levels[i];
  if (Array.isArray(lv.needs)) return lv.needs.slice();
  for (let j = i - 1; j >= 0; j--) if (inBox(packs[p].levels[j])) return [packs[p].levels[j].id];
  return [];
}

// Voraussetzung zum Denkschritt i der Aufgabe q: q.steps[i].needs, sonst level.stepNeeds[i] (gilt für alle
// Aufgaben der Stufe). null, wenn die Stufe nichts je Schritt sagt (dann zählt needsOf als Ganzes). Aufgaben
// mit nur einem Schritt in einer zweischrittigen Stufe (Intervalle: Prime, Quarte, Quinte, Oktave) haben nur
// Schritt 0 und damit dessen Eintrag.
export function stepNeedsOf(level, q, i) {
  const st = q && Array.isArray(q.steps) ? q.steps[i] : null;
  if (st && Array.isArray(st.needs)) return st.needs.slice();
  if (level && Array.isArray(level.stepNeeds) && Array.isArray(level.stepNeeds[i])) return level.stepNeeds[i].slice();
  return null;
}

// Was man in der Stufe kann (für „Dafür brauchst du: …“); ohne level.skill der Titel der Stufe
export const skillOf = (level) => (level ? level.skill || level.title || level.id || "" : "");

// „Noten mit Vorzeichen · Notenstufen zählen (Prime bis Oktave)“ – leer, wenn die Stufe keine Voraussetzungen hat
export const needsText = (packs, levelId) => needsOf(packs, levelId)
  .map((id) => skillOf(levelOf(packs, id))).filter(Boolean).join(" · ");

// „heute“, „morgen“, „in 3 Tagen“ (0 und weniger: heute)
export const dueText = (inTagen) => (inTagen <= 0 ? "heute" : inTagen === 1 ? "morgen" : `in ${inTagen} Tagen`);

// "2026-11-24" → „24.11.“ (ohne führende Null: "2026-12-05" → „5.12.“)
export function dayText(day) {
  const [, m, d] = String(day).split("-").map(Number);
  return `${d}.${m}.`;
}

/* ---------- „Grundlagen wiederholen“ und Fehlermuster (Welle 11, Schritt 7) ----------
Eine kurze Runde aus den direkten Voraussetzungen einer Stufe (gemischte Runde, engine.startMixed, Art
"grundlagen"): ohne Hilfen, ohne Sterne, ohne Freischaltung, der Karteikasten ändert sich nicht. Angeboten auf
der Startkarte jeder Stufe mit Voraussetzungen (basicsOffer) und auf der Ergebniskarte einer normalen Runde
(weniger als 5 Richtige oder ein Fehlermuster, gapsOf). Nie Pflicht. */

// Ab so vielen Fehlern zu derselben Grundlage in einer normalen Runde nennt die Ergebniskarte das Muster
export const LUECKE_AB = 3;
// „zuletzt unter 8 von 10“: Grenze wie bei der Freischaltung
const GUT = 8;

// Plan der Runde „Grundlagen wiederholen“ zur Stufe levelId: [{ id, n }] aus needsOf, n Aufgaben gleich verteilt,
// der Rest an die ersten (6 → 6 / 3+3 / 2+2+2 / 2+2+1+1). only (optional): nur diese Grundlage(n), Stufen-ID oder
// Liste (Angebot nach einem Fehlermuster). Leer, wenn es keine Voraussetzungen gibt.
export function basicsPlan(packs, levelId, n = RUNDE_GRUNDLAGEN, only = null) {
  const ids = only ? [].concat(only).filter((id) => levelOf(packs, id)) : needsOf(packs, levelId);
  if (!ids.length) return [];
  const shares = split(n, ids.length);
  return ids.map((id, i) => ({ id, n: shares[i] })).filter((e) => e.n > 0);
}

// Warum eine Voraussetzung empfohlen wird ("nie" | "faellig" | "schwach") oder null. seit (optional): Tag der letzten
// Grundlagen-Runde mit höchstens einem Fehler; dann zählt nur ein Auslöser, der danach neu zutraf:
// - „nie geübt“ kann danach nicht neu zutreffen (die Grundlagen-Runde trägt keine Runde in s.levels ein, wohl aber
//   den Merker geuebt, practiced);
// - „wieder dran“ nur, wenn die Stufe erst nach jenem Tag fällig wurde (faellig > seit);
// - „unter 8 von 10“ nur, wenn die letzte normale Runde der Stufe nach jenem Tag lag (day > seit). Gezählt wird
//   in ganzen Tagen: eine schwache Runde am selben Tag wie die Grundlagen-Runde weckt die Empfehlung nicht.
// „zuletzt“ ist level.last (seit Welle 11, Schritt 7); ältere Stände ohne last zählen mit der besten Runde.
// Eine über den Jahrgang geöffnete, nie geübte Stufe zählt als „nie“.
// seit ist der spätere von zwei Tagen (Korrektur W-B4 a): der Merker der Zielstufe (state.basics[levelId]) und der
// Tag, an dem in einer Grundlagen-Runde alle Aufgaben genau dieser Voraussetzung stimmten (state.basicsOk[id],
// afterBasicsLevels) – gezeigtes Können zählt so auch für Nachbarstufen mit denselben Voraussetzungen.
// Korrektur nach der Prüfung Welle 15 C (B1, Sandra 08.12.2026): „nie“ heißt nie geübt (practiced: keine normale
// Runde und keine beantwortete Aufgabe in einer gemischten Runde). Eine nur in gemischten Runden geübte Stufe kann nur
// „faellig“ sein: „unter 8 von 10“ setzt eine normale Runde voraus, die es nicht gibt. Damit „fällig“ auch nach
// Fehlern in einer Grundlagen- oder Stoff-Runde kommt, steht eine solche Stufe ab dem ersten Fehler im Kasten
// (Fach 1, morgen fällig; enterAfterMistake, B2 nach der Nachprüfung).
function needTrigger(state, id, heute, seit) {
  const st = (state.levels || {})[id] || {};
  const e = (state.rep || {})[id];
  const f = dueDay(e, heute);
  const faellig = !!f && f <= heute && (!seit || f > seit);
  if (!((st.played || 0) > 0)) {
    if (!practiced(state, id)) return seit ? null : "nie";
    return faellig ? "faellig" : null;
  }
  if (faellig) return "faellig";
  const last = typeof st.last === "number" ? st.last : st.best || 0;
  if (last < GUT && (!seit || (typeof st.day === "string" && st.day > seit))) return "schwach";
  return null;
}

// Angebot „Grundlagen wiederholen“ auf der Startkarte von levelId: { show, recommend, reason }.
// show: die Stufe hat Voraussetzungen. recommend: eine Voraussetzung wurde nie geübt (practiced), ist fällig (Karteikasten)
// oder lag zuletzt unter 8 von 10 – und seit der letzten Grundlagen-Runde zu dieser Stufe mit höchstens einem
// Fehler (state.basics[levelId], Tag) traf kein Auslöser neu zu (needTrigger). reason: { kind, id } zur ersten
// solchen Voraussetzung (Reihenfolge von needsOf) oder null.
export function basicsOffer(state, packs, levelId, heute) {
  const needs = needsOf(packs, levelId);
  const seit = dayOf(state.basics, levelId);
  for (const id of needs) {
    const ok = dayOf(state.basicsOk, id);
    const kind = needTrigger(state, id, heute, !seit ? ok : !ok ? seit : ok > seit ? ok : seit);
    if (kind) return { show: true, recommend: true, reason: { kind, id } };
  }
  return { show: needs.length > 0, recommend: false, reason: null };
}

// Tag aus einem Merker-Objekt (state.basics, state.basicsOk, state.geuebt) oder null
const dayOf = (map, id) => (map && typeof map === "object" && !Array.isArray(map) && typeof map[id] === "string" ? map[id] : null);

// Merker „geübt“ je Stufe (Korrektur nach der Prüfung Welle 15 C, B1; Sandra 08.12.2026: Merker je Stufe).
// state.geuebt = { Stufen-ID: "JJJJ-MM-TT" }: Tag der letzten beantworteten Aufgabe der Stufe in einer gemischten Runde
// (Wiederholen, Grundlagen, Stoff). Fehlt in fresh() (alte Stände: fehlt = nichts gemerkt, keine Umstellung);
// store.reset löscht es (Fortschritt). s.levels bleibt unberührt (keine Sterne, keine Freischaltung, played bleibt 0).
// Gelesen nur über practiced, geschrieben nur über markPracticed.
// practiced: eine normale Runde gespielt (played > 0) oder ein Eintrag in state.geuebt. Danach richten sich die Marke
// „noch nie geübt“ (Auswahlkarte) und der Tipp „… hast du in der App noch nicht geübt.“ (needTrigger „nie“). Die
// Kasten-Regel der Stoff-Runde (nie gespielt + alles richtig → Fach 1, afterStoffLevels) bleibt bei played.
export const practiced = (state, id) =>
  ((((state && state.levels) || {})[id] || {}).played || 0) > 0 || dayOf(state && state.geuebt, id) !== null;

// Nach jeder beantworteten Aufgabe einer gemischten Runde (afterMixedAnswer, C-N1; perLevel = [{ id, n, ok }]): jede
// Stufe mit mindestens einer Aufgabe (n > 0) bekommt geuebt[id] = heute. Ein kaputtes Feld (kein Objekt, Array) wird ersetzt. Gibt die gemerkten IDs zurück.
export function markPracticed(state, perLevel, heute) {
  const ids = (perLevel || []).filter((e) => e && typeof e.id === "string" && e.n > 0).map((e) => e.id);
  if (!ids.length) return [];
  if (!state.geuebt || typeof state.geuebt !== "object" || Array.isArray(state.geuebt)) state.geuebt = {};
  for (const id of ids) state.geuebt[id] = heute;
  return ids;
}

// Nach einer Grundlagen-Runde zu levelId: mit höchstens einem Fehler den Merker state.basics[levelId] = heute setzen
// (die Empfehlung verschwindet, bis ein Auslöser neu zutrifft). Gibt true zurück, wenn der Merker gesetzt wurde.
// state.basics zählt zum Fortschritt (store.reset löscht ihn).
export function afterBasics(state, levelId, correct, total, heute) {
  if (total - correct > 1) return false;
  if (!state.basics || typeof state.basics !== "object" || Array.isArray(state.basics)) state.basics = {};
  state.basics[levelId] = heute;
  return true;
}

// Nach jeder Grundlagen-Runde (auch nur zu einem Teil der Grundlagen), je Voraussetzung (Korrektur W-B4), und seit
// Welle 15 C nach jeder Stoff-Runde (afterStoffLevels ruft diese Funktion zuerst auf; dort je gewählte Stufe).
// perLevel = [{ id, n, ok }] aus engine (n Aufgaben dieser Voraussetzung, ok davon richtig).
// (a) Stimmten alle ihre Aufgaben: state.basicsOk[id] = heute (basicsOffer nimmt den späteren Tag aus diesem und
//     dem Merker der Zielstufe; die Empfehlung kommt dann auch bei Nachbarstufen erst wieder, wenn danach ein
//     Auslöser neu zutrifft). Zählt zum Fortschritt (store.reset löscht ihn).
// (b) War sie im Karteikasten fällig, hatte mindestens MIN_AUFGABEN_GRUNDLAGE Aufgaben und ist bestanden (passed,
//     mit guess der Stufe): Das zählt als ihre Wiederholung (applyReview, ein Fach weiter). Nicht bestanden ändert
//     den Kasten nicht (sie bleibt fällig; die Grundlagen-Runde stuft nicht zurück).
// (c) Hatte sie Fehler und wurde nie normal gespielt (ohne Kasteneintrag): Fach 1 (enterAfterMistake, B2). Ohne Urteil.
// Gibt die Urteile aus (b) zurück ([{ id, n, richtig, urteil, … }], leer, wenn nichts eingetragen wurde).
export const MIN_AUFGABEN_GRUNDLAGE = 3;
export function afterBasicsLevels(state, packs, perLevel, heute) {
  const out = [];
  for (const e of perLevel || []) {
    if (!e || !(e.n > 0)) continue;
    if (e.ok === e.n) {
      if (!state.basicsOk || typeof state.basicsOk !== "object" || Array.isArray(state.basicsOk)) state.basicsOk = {};
      state.basicsOk[e.id] = heute;
    }
    const lv = levelOf(packs, e.id);
    const entry = (state.rep || {})[e.id];
    const guess = !!lv && lv.guess === true;
    if (lv && inBox(lv) && entry && isDueEntry(entry, heute) && e.n >= MIN_AUFGABEN_GRUNDLAGE && passed(e.n, e.n - e.ok, guess)) {
      out.push(...applyReview(state, [{ id: e.id, n: e.n, ok: e.ok, guess }], heute));
    }
    // (c) Fehler in einer nie normal gespielten Stufe: in den Kasten (enterAfterMistake, B2)
    if (e.ok < e.n) enterAfterMistake(state, packs, e.id, heute);
  }
  return out;
}

// Korrektur nach der Nachprüfung Welle 15 C (B2, Sandra 08.12.2026: c): Eine nie normal gespielte Stufe ohne Hilfen
// (played 0) ohne Kasteneintrag, die in einer Grundlagen- oder Stoff-Runde einen Fehler hatte, kommt in den Kasten:
// Fach 1, fällig nach ABSTAENDE[0] Tagen – wie „nie gespielt + alles richtig → Fach 1“ (afterStoffLevels). So kommt
// die Empfehlung „Grundlagen wiederholen“ über „fällig“ wieder (needTrigger; eine nur gemischt geübte Stufe kann
// nicht „schwach“ sein). Keine Mindestzahl an Aufgaben (ein Fehler genügt), kein Urteil auf der Ergebniskarte (kein
// neuer Text; die Zeile bleibt „… · k von n“ mit dem Knopf zum Üben). Sonst bleibt alles: Ein Eintrag wird nie
// angelegt, wenn es ihn schon gibt (kein Rückschritt), s.levels bleibt unberührt.
// Aufgerufen nach jeder Grundlagen- und Stoff-Runde (afterBasicsLevels) und schon bei der falschen Antwort
// (afterMixedAnswer, C-N1: auch eine abgebrochene Runde zählt). Gibt true zurück, wenn ein Eintrag entstand.
export function enterAfterMistake(state, packs, id, heute) {
  const lv = levelOf(packs, id);
  if (!lv || !inBox(lv)) return false;
  if ((state.rep || {})[id]) return false;
  if ((((state.levels || {})[id] || {}).played || 0) > 0) return false;
  return !!enter(state, id, heute);
}

// Nach jeder beantworteten Aufgabe einer gemischten Runde (Korrektur nach der Nachprüfung Welle 15 C, C-N1, Sandra
// 08.12.2026: der Merker gilt ab der ersten beantworteten Aufgabe, auch wenn die Runde danach mit „← Start“
// abgebrochen wird). a = { id, ok } aus engine (hooks.onAnswer). Merker geuebt über markPracticed; bei einer falschen
// Antwort in einer Grundlagen- oder Stoff-Runde (kind) dazu enterAfterMistake (B2). In „Wiederholen“ steht jede Stufe
// schon im Kasten; dort nur der Merker.
export function afterMixedAnswer(state, packs, kind, a, heute) {
  if (!a || typeof a.id !== "string") return;
  markPracticed(state, [{ id: a.id, n: 1, ok: a.ok ? 1 : 0 }], heute);
  if (!a.ok && (kind === "grundlagen" || kind === "stoff")) enterAfterMistake(state, packs, a.id, heute);
}

// Fehlermuster einer normalen Runde in level (log aus engine: je Aufgabe { id, ok, oks }). Je Aufgabe mit Schritt i
// daneben zählt jede Stufe aus stepNeedsOf(level, null, i) einmal; sagt die Stufe nichts je Schritt (einschrittige
// Stufen), zählt eine Antwort daneben für needsOf als Ganzes. Eine Aufgabe zählt je Grundlage höchstens einmal.
// Ergebnis: [{ need, count, step }] mit count >= LUECKE_AB, nach count absteigend, bei gleicher Zahl nach dem
// Schritt (erster vor zweitem), sonst in der Reihenfolge von needsOf. step: Index des Schritts, wenn alle gezählten Fehler zu dieser Grundlage aus demselben Schritt einer
// Stufe mit stepNeeds kamen, sonst null („die Antwort“).
// Sonderfall (docs/PLAN.md, Welle 11, Abschnitt 2): Ein Schritt ohne Grundlage (stepNeeds[i] = []) in einer
// Stufe ohne Hilfen, deren Stufe direkt davor Hilfen hat, zählt für jene Stufe; der Eintrag trägt helps: true
// („Stufe n mit Hilfen üben“ statt „Grundlagen wiederholen“). Bis Welle 16 traf das Intervalle 4 (Schritt 2); seit
// Welle 16 hat dort Schritt 2 die Grundlage schritte-3, die Regel bleibt allgemein (Test über ein Probe-Paket).
export function gapsOf(packs, level, log) {
  if (!level) return [];
  const pos = position(packs, level.id);
  const before = pos && pos[1] > 0 ? packs[pos[0]].levels[pos[1] - 1] : null;
  const helpsFallback = inBox(level) && before && !inBox(before) ? before.id : null;
  const whole = needsOf(packs, level.id);
  const map = new Map();
  // seen: Grundlagen, die für diese Aufgabe schon gezählt sind (dann nur den Schritt vermerken)
  let seen = new Set();
  const add = (need, step, helps) => {
    if (!map.has(need)) map.set(need, { need, count: 0, steps: new Set(), helps });
    const x = map.get(need);
    if (!seen.has(need)) { seen.add(need); x.count++; }
    x.steps.add(step);
  };
  for (const e of log || []) {
    if (!e || e.id !== level.id || e.ok) continue;
    const oks = Array.isArray(e.oks) && e.oks.length ? e.oks : [false];
    seen = new Set();
    oks.forEach((ok, i) => {
      if (ok) return;
      const sn = stepNeedsOf(level, null, i);
      if (sn === null) { for (const n of whole) add(n, null, false); return; }
      if (!sn.length && helpsFallback) { add(helpsFallback, i, true); return; }
      for (const n of sn) add(n, i, false);
    });
  }
  const rank = (id) => { const k = whole.indexOf(id); return k < 0 ? whole.length : k; };
  // bei gleicher Zahl der erste Schritt vor dem zweiten (Intervalle 5–7: intervall-2 steht nicht in needsOf)
  const firstStep = (x) => { const st = [...x.steps].filter((v) => v !== null); return st.length ? Math.min(...st) : 99; };
  return [...map.values()].filter((x) => x.count >= LUECKE_AB)
    .sort((a, b) => b.count - a.count || firstStep(a) - firstStep(b) || rank(a.need) - rank(b.need))
    .map((x) => {
      const step = x.steps.size === 1 ? [...x.steps][0] : null;
      return x.helps ? { need: x.need, count: x.count, step, helps: true } : { need: x.need, count: x.count, step };
    });
}

/* ---------- „Wiederholen nach Stoff“ (Welle 15 C, PLAN Feinplan Welle 15 C) ----------
Die Schülerin wählt selbst Stufen ohne Hilfen (state.stoff, Liste von Stufen-IDs; fehlt das Feld, ist nichts gewählt).
Eine Runde (gemischte Runde, Art "stoff") hat RUNDE_WIEDERHOLEN Aufgaben aus höchstens MAX_STUFEN Stufen. Leitsätze:
Die Stoff-Runde schreibt nie state.levels (keine Sterne, keine Freischaltung) und ändert isUnlocked und sections nicht;
der Kasten rückt nur fällige, bestandene Stufen vor (wie bei den Grundlagen), dazu kommt eine nie gespielte Stufe mit
allen Aufgaben richtig in Fach 1; die Stoff-Runde stuft nie zurück. Hörstufen ohne Ton werden herausgefiltert, nicht
gesperrt. */

// Ist die Stufe offen? (isUnlocked aus store.js mit dem Paket aus der Lage; unbekannte Stufen: nein)
const openLevel = (state, packs, id) => {
  const pos = position(packs, id);
  return !!pos && isUnlocked(state, packs[pos[0]], id);
};

// Bereinigte Liste: nur Texte, die eine Stufe ohne Hilfen bezeichnen, ohne Doppelte, in der Reihenfolge der Pakete.
// Kein Array: leer.
const cleanIds = (list, packs) => {
  if (!Array.isArray(list)) return [];
  const want = new Set(list.filter((x) => typeof x === "string"));
  return boxIds(packs).filter((id) => want.has(id));
};

// Gewählter Stoff aus dem Spielstand (einziger Leseweg für state.stoff). Gesperrte Stufen bleiben gemerkt (sie stehen
// hier), kommen aber nicht in die Runde (stoffPlan). Müll (kein Array, fremde IDs, Stufen mit Hilfen) ergibt [].
export const stoffOf = (state, packs) => cleanIds(state && state.stoff, packs);

// Auswahl speichern (einziger Schreibweg für state.stoff): dieselbe bereinigte Liste wie stoffOf. Eine leere Auswahl
// löscht das Feld, damit „fehlt“ und „leer“ dasselbe sind. Gibt die gespeicherte Liste zurück.
export function setStoff(state, packs, ids) {
  const clean = cleanIds(ids, packs);
  if (clean.length) state.stoff = clean;
  else delete state.stoff;
  return clean;
}

// Plan der Stoff-Runde: [{ id, n, guess? }] wie reviewPlan. Liest nur.
// - Kandidaten: ids (Knopf „Dieses Paket wiederholen“, ändert die gemerkte Auswahl nicht; bereinigt wie stoffOf),
//   sonst stoffOf; davon nur offene Stufen (isUnlocked).
// - Ohne Ton (state.muted, opts.sound === false) fallen Hörstufen heraus. Bleiben dann nur Hörstufen, kommen sie doch
//   in den Plan, damit das Ton-Tor der gemischten Runde („Ton einschalten und starten“) erscheint.
// - done: in dieser Sitzung schon dran gewesen („Noch eine Runde“), fällt weg; waren alle schon dran, von vorn.
// - Reihenfolge: fällig (dueDay, am längsten fällig zuerst) → noch nicht im Kasten → übrige nach rep.zuletzt
//   aufsteigend (fehlt zuerst) → Reihenfolge der Pakete; davon die ersten MAX_STUFEN, verteilt mit shareOut.
export function stoffPlan(state, packs, heute, opts = {}, { ids = null, done = [] } = {}) {
  let cand = (ids ?? null) !== null ? cleanIds(ids, packs) : stoffOf(state, packs);
  cand = cand.filter((id) => openLevel(state, packs, id));
  if (skipsHear(state, opts)) {
    const ohne = cand.filter((id) => !isHearLevel(levelOf(packs, id)));
    if (ohne.length) cand = ohne;
  }
  const schon = new Set(Array.isArray(done) ? done : []);
  const neu = cand.filter((id) => !schon.has(id));
  if (neu.length) cand = neu;
  const rep = state && state.rep && typeof state.rep === "object" ? state.rep : {};
  // Rang: [Gruppe, Tag]; Gruppe 0 fällig (Tag = Fälligkeit), 1 ohne Eintrag, 2 übrige (Tag = zuletzt, fehlt: "")
  const rank = (id) => {
    const e = rep[id];
    if (!e) return [1, ""];
    const f = dueDay(e, heute);
    if (f !== null && f <= heute) return [0, f];
    return [2, typeof e.zuletzt === "string" ? e.zuletzt : ""];
  };
  const order = cand.map((id, i) => ({ id, i, r: rank(id) }))
    .sort((a, b) => a.r[0] - b.r[0] || (a.r[1] < b.r[1] ? -1 : a.r[1] > b.r[1] ? 1 : 0) || a.i - b.i)
    .map((x) => x.id);
  return shareOut(order.slice(0, MAX_STUFEN), packs);
}

// Nach einer Stoff-Runde (perLevel = [{ id, n, ok, guess? }] aus engine): zuerst wie nach einer Grundlagen-Runde
// (afterBasicsLevels: basicsOk, fällig und bestanden → ein Fach weiter; nicht bestanden ändert nichts; nie gespielt mit
// Fehler → Fach 1 ohne Urteil, B2). Dazu: Eine
// Stufe ohne Hilfen ohne Kasteneintrag, die nie gespielt wurde (state.levels[id].played fehlt oder 0), mit mindestens
// MIN_AUFGABEN_GRUNDLAGE Aufgaben, alle richtig, kommt in Fach 1 (enter, morgen fällig). Gespielte Stufen ohne
// Eintrag kommen wie bisher über eine normale Runde mit 8 von 10 in den Kasten. Schreibt nie state.levels und stuft
// nie zurück. Gibt alle Urteile zurück (erst die aus afterBasicsLevels, dann die neuen).
export function afterStoffLevels(state, packs, perLevel, heute) {
  const out = afterBasicsLevels(state, packs, perLevel, heute);
  for (const e of perLevel || []) {
    if (!e || !(e.n > 0)) continue;
    const lv = levelOf(packs, e.id);
    if (!lv || !inBox(lv)) continue;
    if ((state.rep || {})[e.id]) continue;
    if ((((state.levels || {})[e.id] || {}).played || 0) > 0) continue;
    if (e.n >= MIN_AUFGABEN_GRUNDLAGE && e.ok === e.n) {
      enter(state, e.id, heute);
      out.push({ id: e.id, n: e.n, richtig: e.ok, urteil: "sitzt", sitzt: true, neu: true, fach: 1, inTagen: ABSTAENDE[0] });
    }
  }
  return out;
}

// Vorschlag für den Jahrgang: die Voraussetzungen (needsOf) aller Stufen in „Jetzt dran“ (klasse.sections), nur
// Stufen ohne Hilfen, die offen sind, ohne Doppelte, in der Reihenfolge der Pakete. Ohne Jahrgang [].
export function stoffSuggest(state, packs) {
  const sec = sections(state, packs);
  if (!sec) return [];
  const want = sec.jetzt.flatMap((id) => needsOf(packs, id));
  return cleanIds(want, packs).filter((id) => openLevel(state, packs, id));
}

/* ---------- Vorschlag der Lehrkraft zum Wiederholen (Welle 15 E, PLAN Welle 15 E, Abschnitte 2 und 3.3) ----------
Der Lehrkraft-Link kann einen Vorschlag tragen (klasse.parseLink: k.stoff); nach „Übernehmen“ steht er im Spielstand als
state.klasse.stoff (geschrieben nur in store.setKlasse) und ist bei „Wiederholen nach Stoff“ angehakt (state.stoff über
setStoff). Die Schülerin ändert die Häkchen wie bisher; stoffLkHolen holt den Vorschlag zurück. Der Vorschlag öffnet und
sperrt keine Stufe (Leitsatz 15 C: isUnlocked, sections, levels, rep bleiben); gesperrte vorgeschlagene Stufen bleiben
gemerkt und kommen in die Runde, sobald sie offen sind (stoffPlan filtert beim Start). Zwei Lesungen:
- roh (klasse.stoffVon): für die Frage „anderer Vorschlag?“ – wie sameKlasse (uebernimmKlasse, klasseStoffNote);
- bereinigt (stoffLkOf, wie stoffOf: nur vorhandene Stufen ohne Hilfen, Reihenfolge der Pakete): für das Anhaken, die
  Karte (stoffLkGleich) und den Knopf (stoffLkHolen). */

// Vorschlag der Lehrkraft aus dem Spielstand, bereinigt wie stoffOf (einziger Leseweg für state.klasse.stoff in den
// Ansichten); ohne Jahrgang oder ohne Vorschlag []. Liest nur.
export const stoffLkOf = (state, packs) => cleanIds(stoffVon(state && state.klasse), packs);

// Gibt es einen Vorschlag, und ist die Auswahl der Schülerin (stoffOf) dieselbe Menge? (K1 auf der Karte)
export function stoffLkGleich(state, packs) {
  const lk = stoffLkOf(state, packs);
  const mine = stoffOf(state, packs);
  return lk.length > 0 && lk.length === mine.length && lk.every((id, i) => id === mine[i]);
}

// Knopf „Vorschlag deiner Lehrkraft zurückholen“: die Auswahl wird genau der Vorschlag (alle vorgeschlagenen Stufen,
// auch auf diesem Gerät gesperrte – sie bleiben gemerkt wie bisher). Ohne Vorschlag ändert es nichts. Gibt die
// gespeicherte Auswahl zurück.
export function stoffLkHolen(state, packs) {
  const lk = stoffLkOf(state, packs);
  return lk.length ? setStoff(state, packs, lk) : stoffOf(state, packs);
}

const gleicheMenge = (a, b) => {
  const x = new Set(a), y = new Set(b);
  return x.size === y.size && [...x].every((id) => y.has(id));
};
// Liste, die nach dem Übernehmen von k angehakt wird, oder null (kein neuer oder anderer Vorschlag): k bringt einen
// Vorschlag, der roh (stoffVon) eine andere Menge ist als der bisherige, und bereinigt nicht leer ist (sonst bliebe die
// Auswahl der Schülerin leer zurück). Gemeinsam für uebernimmKlasse und klasseStoffNote (der Dialog sagt, was geschieht).
function neuerVorschlag(state, packs, k) {
  if (!k || k.keine) return null;
  const neu = stoffVon(k);
  if (!neu.length || gleicheMenge(neu, stoffVon(state && state.klasse))) return null;
  const clean = cleanIds(neu, packs);
  return clean.length ? clean : null;
}

// Nach „Übernehmen“ bzw. „Entfernen“ im Dialog (der einzige Weg von app.js, Welle 15 E): k = Ergebnis von
// klasse.parseLink. { keine: true } → store.clearKlasse (der Vorschlag entfällt mit dem Jahrgang, die Auswahl bleibt);
// sonst store.setKlasse und, wenn der Vorschlag neu oder anders ist (neuerVorschlag), setStoff mit dem bereinigten
// Vorschlag. Derselbe Vorschlag (auch mit anderem Jahrgang) und ein Link ohne Vorschlag lassen state.stoff, wie es ist.
// Eine unbrauchbare Einstellung wirft (aus setKlasse), bevor etwas geschrieben ist. Rückgabe { ersetzt }.
export function uebernimmKlasse(state, packs, k) {
  if (k && k.keine) {
    clearKlasse(state);
    return { ersetzt: false };
  }
  const neu = neuerVorschlag(state, packs, k);
  setKlasse(state, k);
  if (!neu) return { ersetzt: false };
  setStoff(state, packs, neu);
  return { ersetzt: true };
}

// Zusatz im Dialog „Einstellung deiner Lehrkraft übernehmen?“ bzw. „Jahrgang entfernen?“ (Text K6, Entwurf; hinter dem
// vorhandenen Satz): neuer oder anderer Vorschlag → STOFF_NOTE_NEU, dazu STOFF_NOTE_ERSETZT, wenn die Schülerin schon
// eine eigene, andere Auswahl hat; bisher ein Vorschlag (roh) und der neue Link ohne (auch „Jahrgang entfernen“) →
// STOFF_NOTE_ENTFAELLT; sonst "". Liest nur.
export const STOFF_NOTE_NEU = "Bei „Wiederholen nach Stoff“ sind dann die Stufen angehakt, die deine Lehrkraft vorschlägt. Du kannst die Auswahl jederzeit ändern.";
export const STOFF_NOTE_ERSETZT = "Deine bisherige Auswahl dort wird ersetzt.";
export const STOFF_NOTE_ENTFAELLT = "Der Vorschlag deiner Lehrkraft zum Wiederholen entfällt. Deine Auswahl bleibt.";
export function klasseStoffNote(state, packs, k) {
  if (!k) return "";
  const neu = neuerVorschlag(state, packs, k);
  if (neu) {
    const mine = stoffOf(state, packs);
    return mine.length && !gleicheMenge(mine, neu) ? `${STOFF_NOTE_NEU} ${STOFF_NOTE_ERSETZT}` : STOFF_NOTE_NEU;
  }
  const alt = stoffVon(state && state.klasse);
  return alt.length && (k.keine || !stoffVon(k).length) ? STOFF_NOTE_ENTFAELLT : "";
}
