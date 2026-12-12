// Merksprüche wählbar (Welle 10, Schritt 4): Modul sprueche.js, Spielstand, Anzeige in Hinweisen,
// Rückmeldung (B3) und Lerntafeln, Sicherheit des eigenen Texts
import { test } from "node:test";
import assert from "node:assert/strict";
import { MERKHILFEN, SPRUCH_MAX, initials, checkSpruch, meldung, spruch, wortZu, aktiv, waehle, setzeEigen, wahlHtml, showHtml, esc } from "../src/sprueche.js";
import { fresh, load, save, reset, KEY_V2 } from "../src/store.js";
import { N, staffPos, helm } from "../src/music.js";
import { textOf, makeRound, feedbackText, feedbackParts, helpsHtml } from "../src/engine.js";
import noten, { lageText, revealText, revealParts, displayName, PROMPT, LEGEND, legendHtml } from "../src/packs/noten.js";
import tonleitern, { SHARPS_ALL, FLATS_ALL, circleBoard } from "../src/packs/tonleitern.js";
import { learnCardsHtml } from "../src/views/learn.js";
import { startHint, startMore } from "../src/views/practice.js";
import { PACKS } from "../src/packs/index.js";
import dreiklang from "../src/packs/dreiklang.js";
import { circleRing, circleHtml } from "../src/packs/dreiklang-demo.js";

const memStorage = (init = {}) => {
  const data = { ...init }; let writes = 0;
  return { data, get writes() { return writes; }, getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { writes++; data[k] = String(v); } };
};

test("Tabelle der Merkhilfen wie im Plan (Kennungen, Buchstaben, Vorschläge)", () => {
  assert.deepEqual(Object.keys(MERKHILFEN), ["violin-linien", "violin-raeume", "bass-linien", "bass-raeume", "kreuze", "kreuz-tonarten", "be-tonarten", "bes"]);
  const L = (id) => MERKHILFEN[id].buchstaben.join(" ");
  assert.equal(L("violin-linien"), "E G H D F");
  assert.equal(L("violin-raeume"), "F A C E");
  assert.equal(L("bass-linien"), "G H D F A");
  assert.equal(L("bass-raeume"), "A C E G");
  assert.equal(L("kreuze"), "F C G D A E H");
  assert.equal(L("kreuz-tonarten"), "G D A E H F");
  assert.equal(L("be-tonarten"), "F B E A D G");
  assert.equal(L("bes"), "B E A D G");
  assert.deepEqual(MERKHILFEN["bass-linien"].vorschlaege, ["Gute Hunde Dürfen Fast Alles"]);
  assert.deepEqual(MERKHILFEN["bass-raeume"].vorschlaege, ["Alle Clowns Essen Gern"]);
  assert.deepEqual(MERKHILFEN["be-tonarten"].vorschlaege, ["Frische Brezen Essen Asse Des Gesangs"]);
  assert.deepEqual(MERKHILFEN["kreuz-tonarten"].vorschlaege, ["Geh Du Alter Esel Hole Fische"]);
  assert.equal(MERKHILFEN.kreuze.vorschlaege.length, 3);
  assert.equal(MERKHILFEN.bes.von, "be-tonarten");
});

test("Jeder Vorschlag passt Wort für Wort zu seinen Buchstaben", () => {
  for (const [id, m] of Object.entries(MERKHILFEN)) for (const v of m.vorschlaege || []) {
    const r = checkSpruch(id, v);
    assert.ok(r.ok, `${id}: ${v} → ${r.ist.join(" ")}`);
    assert.deepEqual(r.ist, m.buchstaben, v);
    assert.equal(r.stelle, null);
  }
  // die abgeleitete Reihe der Be passt ebenso
  assert.ok(checkSpruch("bes", spruch(fresh(), "bes")).ok);
});

test("initials: Leerzeichen und Bindestrich trennen, Apostroph gehört zum Wort, Umlaut bleibt Umlaut", () => {
  assert.deepEqual(initials("Fritz Aß Citronen-Eis"), ["F", "A", "C", "E"]);
  assert.deepEqual(initials("Fünf Cowboys Gehen Durch Alle Einkaufs-Hallen"), ["F", "C", "G", "D", "A", "E", "H"]);
  assert.deepEqual(initials("Frische Croissants Gibt's Donnerstags Am Ersten Haus"), ["F", "C", "G", "D", "A", "E", "H"]);
  assert.deepEqual(initials("es geht hurtig durch fleiß"), ["E", "G", "H", "D", "F"]);
  assert.deepEqual(initials("  „Es  Geht – Hurtig“ "), ["E", "G", "H"]);
  assert.deepEqual(initials("Äpfel Öl Übung"), ["Ä", "Ö", "Ü"]);
  assert.deepEqual(initials(""), []);
  assert.deepEqual(initials(null), []);
});

test("checkSpruch und meldung: Anzahl, Buchstabe, Bindestrich, Apostroph, Umlaut, leer, zu lang", () => {
  const r1 = checkSpruch("violin-linien", "Es Geht Langsam Durch Fleiß");
  assert.deepEqual([r1.ok, r1.stelle, r1.grund], [false, 3, "buchstabe"]);
  assert.equal(meldung(r1), "Das 3. Wort muss mit H beginnen.");
  const r2 = checkSpruch("violin-linien", "Es Geht Hurtig");
  assert.deepEqual([r2.ok, r2.stelle, r2.grund], [false, 4, "fehlt"]);
  assert.equal(meldung(r2), "Es fehlen 2 Wörter.");
  assert.equal(meldung(checkSpruch("violin-linien", "Es Geht Hurtig Durch")), "Es fehlt 1 Wort.");
  const r3 = checkSpruch("violin-raeume", "Fritz Aß Citronen Eis Gern");
  assert.equal(r3.grund, "zuviel"); assert.equal(meldung(r3), "Das ist 1 Wort zu viel.");
  // Bindestrich: zwei Wörter, auch im eigenen Spruch
  assert.ok(checkSpruch("violin-raeume", "Frau Anna-Clara Erzählt").ok);
  assert.ok(!checkSpruch("violin-raeume", "Frau Annaclara Erzählt").ok);
  // Apostroph gehört zum Wort
  assert.ok(checkSpruch("bass-raeume", "Alle Clowns Essen's Gern").ok);
  // Umlaut zählt nicht als A, O, U
  const r4 = checkSpruch("bass-raeume", "Äpfel Clowns Essen Gern");
  assert.deepEqual([r4.ok, r4.stelle], [false, 1]);
  assert.equal(meldung(r4), "Das 1. Wort muss mit A beginnen.");
  // leer und zu lang
  const r5 = checkSpruch("bass-raeume", "   ");
  assert.equal(r5.grund, "leer"); assert.equal(meldung(r5), "Schreib 4 Wörter mit den Anfangsbuchstaben A C E G.");
  const long = "Alle " + "C".repeat(70) + " Essen Gern";
  assert.ok(long.length > SPRUCH_MAX);
  assert.equal(checkSpruch("bass-raeume", long).grund, "lang");
  assert.equal(meldung(checkSpruch("bass-raeume", long)), `Höchstens ${SPRUCH_MAX} Zeichen.`);
  assert.ok(checkSpruch("bass-raeume", "Alle " + "C".repeat(SPRUCH_MAX - 16) + " Essen Gern").ok);
  // Großschreibung egal
  assert.ok(checkSpruch("bass-raeume", "alle clowns essen gern").ok);
  assert.equal(meldung(checkSpruch("bass-raeume", "Alle Clowns Essen Gern")), "Passt: A C E G. Gespeichert.");
  // unbekannte Kennung
  assert.ok(!checkSpruch("gibt-es-nicht", "A").ok);
});

test("spruch: leerer, alter und neuer Spielstand; Wahl, eigener Text, ungültige Einträge", () => {
  assert.equal(spruch(undefined, "violin-linien"), "Es Geht Hurtig Durch Fleiß");
  assert.equal(spruch({}, "kreuze"), "Fünf Cowboys Gehen Durch Alle Einkaufs-Hallen");
  const old = fresh(); delete old.sprueche;
  assert.equal(spruch(old, "bass-linien"), "Gute Hunde Dürfen Fast Alles");
  const s = fresh();
  assert.deepEqual(s.sprueche, {});
  assert.ok(waehle(s, "kreuze", 2));
  assert.deepEqual(s.sprueche.kreuze, { wahl: 2 });
  assert.equal(spruch(s, "kreuze"), "Fritz Christian Geht Durch Alle Ecken Heim");
  assert.equal(aktiv(s, "kreuze"), 2);
  assert.ok(!waehle(s, "kreuze", 3) && !waehle(s, "kreuze", -1) && !waehle(s, "bes", 0) && !waehle(s, "x", 0));
  // eigener Spruch: nur gespeichert, wenn er passt
  const bad = setzeEigen(s, "violin-linien", "Ein Gutes Haus");
  assert.ok(!bad.ok); assert.equal(s.sprueche["violin-linien"], undefined);
  const good = setzeEigen(s, "violin-linien", "  Elefanten Gehen Heute Draußen Feiern ");
  assert.ok(good.ok);
  assert.deepEqual(s.sprueche["violin-linien"], { eigen: "Elefanten Gehen Heute Draußen Feiern" });
  assert.equal(spruch(s, "violin-linien"), "Elefanten Gehen Heute Draußen Feiern");
  assert.equal(aktiv(s, "violin-linien"), "eigen");
  // verfälschte Einträge (von Hand im Speicher) fallen auf die Voreinstellung zurück
  s.sprueche["violin-raeume"] = { eigen: "passt nicht" };
  s.sprueche["bass-raeume"] = { wahl: 7 };
  s.sprueche["bass-linien"] = "Unsinn";
  assert.equal(spruch(s, "violin-raeume"), "Fritz Aß Citronen-Eis");
  assert.equal(spruch(s, "bass-raeume"), "Alle Clowns Essen Gern");
  assert.equal(spruch(s, "bass-linien"), "Gute Hunde Dürfen Fast Alles");
});

test("bes folgt aus be-tonarten ohne das erste Wort", () => {
  const s = fresh();
  assert.equal(spruch(s, "bes"), "Brezen Essen Asse Des Gesangs");
  assert.ok(setzeEigen(s, "be-tonarten", "Fünf-Bären Essen Am Donnerstag Gemüse").ok);
  assert.equal(spruch(s, "bes"), "Bären Essen Am Donnerstag Gemüse");
  assert.ok(checkSpruch("bes", spruch(s, "bes")).ok);
  assert.ok(!setzeEigen(s, "bes", "Bären Essen Am Donnerstag Gemüse").ok || s.sprueche.bes === undefined);
  assert.equal(s.sprueche.bes, undefined);
});

test("wortZu: das Wort zur n-ten Stelle", () => {
  const s = fresh();
  assert.equal(wortZu(s, "violin-linien", 1), "Geht");
  assert.equal(wortZu(s, "violin-raeume", 2), "Citronen");
  assert.equal(wortZu(s, "violin-raeume", 3), "Eis");
  assert.equal(wortZu(s, "kreuze", 6), "Hallen");
  assert.equal(wortZu(s, "violin-linien", 9), "");
  waehle(s, "kreuze", 1);
  assert.equal(wortZu(s, "kreuze", 2), "Gibt's");
});

test("Spielstand: fresh mit sprueche, reset behält die Wahl, alter Stand lädt unverändert und wird nicht neu gespeichert", () => {
  const s = fresh();
  waehle(s, "kreuze", 1); setzeEigen(s, "bass-raeume", "Alle Clowns Essen Gurken");
  s.xp = 120;
  const r = reset(s);
  assert.equal(r.xp, 0);
  assert.deepEqual(r.sprueche, { kreuze: { wahl: 1 }, "bass-raeume": { eigen: "Alle Clowns Essen Gurken" } });
  // alter Stand ohne das Feld
  const old = fresh(); delete old.sprueche; old.xp = 7;
  const storage = memStorage({ [KEY_V2]: JSON.stringify(old) });
  const loaded = load(storage);
  assert.equal(storage.writes, 0, "nicht neu gespeichert");
  assert.equal(storage.data[KEY_V2], JSON.stringify(old));
  assert.deepEqual(loaded.sprueche, {});
  assert.equal(loaded.xp, 7);
  // neuer Stand: Wahl bleibt nach Speichern und Laden
  waehle(loaded, "kreuze", 2); save(loaded, storage);
  assert.equal(spruch(load(storage), "kreuze"), "Fritz Christian Geht Durch Alle Ecken Heim");
});

test("Sicherheit: eigener Spruch mit <b> und & wird nur als Text eingesetzt", () => {
  const s = fresh();
  const evil = `Es <b>Geht</b> Hurtig & Durch "Fleiß"`;
  // „<b>Geht</b>“ beginnt mit G? Nein: das Wort ist „<b>Geht</b>“, der erste Buchstabe ist b → gilt nicht
  assert.ok(!setzeEigen(s, "violin-linien", evil).ok);
  // so gespeichert, als hätte jemand den Speicher verändert, und mit passendem Text
  const sly = "Es Geht<b>x</b> Hurtig Durch Fleiß&amp;<img>";
  assert.ok(setzeEigen(s, "violin-linien", sly).ok, "Buchstaben passen, also gespeichert");
  for (const html of [wahlHtml(s, "violin-linien"), showHtml(s, "violin-linien"), legendHtml("treble", s),
    learnCardsHtml(PACKS, "treble", { state: s })]) {
    assert.ok(!html.includes("<b>x</b>") && !html.includes("<img"), html.slice(0, 120));
    assert.ok(html.includes("Geht&lt;b&gt;x&lt;/b&gt;") && html.includes("&amp;amp;&lt;img"), "maskiert");
  }
  assert.equal(esc(`<b>&"`), "&lt;b&gt;&amp;&quot;");
  // Hilfetexte der Tonleitern (HTML) setzen den Spruch maskiert ein
  assert.ok(setzeEigen(s, "kreuze", "Fünf <b>C</b>owboys Gehen Durch Alle Ecken Heim&").ok === false);
  s.sprueche.kreuze = { eigen: "Fünf Cowboys Gehen Durch Alle Ecken Heim<b>&</b>" };
  assert.ok(checkSpruch("kreuze", s.sprueche.kreuze.eigen).ok);
  const t8 = tonleitern.levels.find((l) => l.no === 5); // geändert (Welle 16): alt Tonleitern 8 = neu 5
  const h = helpsHtml(t8, makeRound(t8, 1)[0], { state: s });
  assert.ok(h.includes("Heim&lt;b&gt;&amp;&lt;/b&gt;") && !h.includes("<b>&</b>"));
  // Hinweise und Rückmeldungen sind Text (textContent): dort steht der Spruch wörtlich
  assert.ok(startHint(t8, { state: s }).includes("Heim<b>&</b>"));
});

test("Auswahl-HTML: Vorschläge, eigener Spruch, Hervorhebung, zugänglich", () => {
  const s = fresh();
  let html = wahlHtml(s, "kreuze");
  assert.equal((html.match(/type="radio"/g) || []).length, 4);
  assert.equal((html.match(/spruch-opt on/g) || []).length, 1);
  assert.ok(html.includes('value="0" checked'));
  assert.ok(html.includes('maxlength="80"') && html.includes('aria-label="Eigener Spruch: Reihenfolge der Kreuze') && html.includes("aria-describedby=") && html.includes('aria-live="polite"'));
  assert.ok(html.includes("<legend>"));
  waehle(s, "kreuze", 1);
  html = wahlHtml(s, "kreuze");
  assert.ok(html.includes('value="1" checked') && !html.includes('value="0" checked'));
  setzeEigen(s, "kreuze", "Fische Clowns Gibt Das Alles Ehrlich Heute");
  html = wahlHtml(s, "kreuze");
  assert.ok(html.includes('value="eigen" checked') && html.includes('value="Fische Clowns Gibt Das Alles Ehrlich Heute"'));
  assert.equal(wahlHtml(s, "bes"), "", "bes hat keine eigene Wahl");
});

test("B3: Lage einer Note für alle Noten der Stufen 5 und 10 (bis Welle 11: 3 und 6)", () => {
  const T = ["auf der Hilfslinie unter der Zeile", "unter der Zeile, ohne Hilfslinie", "1. Linie von unten", "1. Zwischenraum von unten",
    "2. Linie von unten", "2. Zwischenraum von unten", "3. Linie von unten", "3. Zwischenraum von unten", "4. Linie von unten",
    "4. Zwischenraum von unten", "5. Linie von unten", "über der Zeile, ohne Hilfslinie", "auf der Hilfslinie über der Zeile"];
  const want = {
    5: ["c'", "d'", "e'", "f'", "g'", "a'", "h'", "c''", "d''", "e''", "f''", "g''", "a''"],
    10: ["E", "F", "G", "A", "H", "c", "d", "e", "f", "g", "a", "h", "c'"],
  };
  for (const no of [5, 10]) {
    const l = noten.levels[no - 1];
    assert.deepEqual(l.items.map((it) => helm(it.n)), want[no]);
    l.items.forEach((it, i) => assert.equal(lageText(it.n, it.clef), T[i], `${no} ${helm(it.n)}`));
    assert.deepEqual(l.items.map((it) => staffPos(it.n, it.clef)), [-2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  }
  // Vorzeichen
  // Vorzeichen mit Stammton und neuem Namen (Abschlussprüfung Welle 10)
  assert.equal(lageText(N("F", 4, 1), "treble"), "1. Zwischenraum von unten, mit ♯: aus F wird Fis");
  assert.equal(lageText(N("H", 4, -1), "treble"), "3. Linie von unten, mit ♭: aus H wird B");
  assert.equal(lageText(N("E", 5, -1), "treble"), "4. Zwischenraum von unten, mit ♭: aus E wird Es");
  assert.equal(lageText(N("A", 4, -1), "treble"), "2. Zwischenraum von unten, mit ♭: aus A wird As");
  assert.equal(lageText(N("D", 5, 1), "treble"), "4. Linie von unten, mit ♯: aus D wird Dis");
  // weiter außen (in keiner Stufe): mit der Zahl der Hilfslinien
  assert.equal(lageText(N("H", 3), "treble"), "unter der 1. Hilfslinie unter der Zeile");
  assert.equal(lageText(N("A", 3), "treble"), "auf der 2. Hilfslinie unter der Zeile");
  assert.equal(lageText(N("C", 6), "treble"), "auf der 2. Hilfslinie über der Zeile");
});

test("B3: Frage, Name der großen Oktave, Rückmeldung mit dem gewählten Spruch", () => {
  assert.equal(PROMPT, "Wie heißt die Note?");
  assert.equal(displayName(N("G", 2)), "G (großes G)");
  assert.equal(displayName(N("G", 4)), "G (g')");
  assert.equal(displayName(N("C", 3)), "C (c)");
  const s = fresh();
  assert.equal(revealText(N("G", 4), "treble", s), "Das war ein G (g') – 2. Linie von unten (Es Geht Hurtig Durch Fleiß).");
  assert.equal(revealText(N("A", 4), "treble", s), "Das war ein A (a') – 2. Zwischenraum von unten (Fritz Aß Citronen-Eis).");
  assert.equal(revealText(N("C", 4), "treble", s), "Das war ein C (c') – auf der Hilfslinie unter der Zeile (von der untersten Linie abwärts: E – D – C).");
  assert.equal(revealText(N("D", 4), "treble", s), "Das war ein D (d') – unter der Zeile, ohne Hilfslinie (von der untersten Linie abwärts: E – D).");
  assert.equal(revealText(N("F", 4, 1), "treble", s), "Das war ein Fis (fis') – 1. Zwischenraum von unten, mit ♯: aus F wird Fis.");
  assert.equal(revealText(N("G", 2), "bass", s), "Das war ein G (großes G) – 1. Linie von unten (Gute Hunde Dürfen Fast Alles).");
  assert.equal(revealText(N("C", 3), "bass", s), "Das war ein C (c) – 2. Zwischenraum von unten (Alle Clowns Essen Gern).");
  // gewählter (eigener) Spruch in der Rückmeldung einer Runde
  setzeEigen(s, "violin-linien", "Ein Grüner Hase Döst Friedlich");
  for (const q of makeRound(noten.levels[0], 10, { notes: {}, state: s })) {
    // seit Welle 12 ist Stufe 1 zweischrittig (Lage → Name)
    assert.equal(q.prompt, "Auf welcher Linie liegt die Note? Zähle von unten.");
    assert.ok(feedbackText(q, false).includes("(Ein Grüner Hase Döst Friedlich)"), q.reveal);
    assert.ok(feedbackText(q, true).length <= 45, "richtig: kurz, läuft von selbst weiter");
  }
  // statKey und Antwortprüfung unverändert
  const q = makeRound(noten.levels[5], 1, { state: s })[0];
  assert.match(q.statKey, /^[A-H]\w* \(.+, Bass\)$/);
  assert.ok(noten.levels[5].check(q, q.answer));
});

test("Abschlussprüfung Welle 10: Rückmeldung markiert das Wort des Spruchs zur Stelle der Note", () => {
  const s = fresh();
  const mark = (n, clef, st = s) => revealParts(n, clef, st).filter((x) => x.mark).map((x) => x.t);
  // Violin-Linien E G H D F: g' ist die 2. Linie → „Geht“; f'' die 5. → „Fleiß“
  assert.deepEqual(mark(N("G", 4), "treble"), ["Geht"]);
  assert.deepEqual(mark(N("F", 5), "treble"), ["Fleiß"]);
  assert.deepEqual(mark(N("E", 4), "treble"), ["Es"]);
  // Zwischenräume F A C E, Bindestrich trennt: e'' → „Eis“
  assert.deepEqual(mark(N("E", 5), "treble"), ["Eis"]);
  assert.deepEqual(mark(N("A", 3), "bass"), ["Alles"]);
  assert.deepEqual(mark(N("G", 3), "bass"), ["Gern"]);
  // ohne Spruch (Hilfslinie, Vorzeichen): nichts markiert
  assert.deepEqual(mark(N("C", 4), "treble"), []);
  assert.deepEqual(mark(N("F", 4, 1), "treble"), []);
  // Teile ergeben genau den Text; für alle Noten der Stufen 1, 2, 4, 5 genau ein markiertes Wort mit dem
  // richtigen Anfangsbuchstaben (seit Welle 12 Stufen 1, 2, 6, 7)
  for (const no of [1, 2, 6, 7]) for (const it of noten.levels[no - 1].items) {
    const parts = revealParts(it.n, it.clef, s);
    assert.equal(parts.map((x) => x.t).join(""), revealText(it.n, it.clef, s));
    const m = parts.filter((x) => x.mark);
    assert.equal(m.length, 1);
    assert.equal(m[0].t[0].toUpperCase(), it.n.letter);
  }
  // eigener Spruch: Wort aus dem Text des Kindes, als Text (kein HTML)
  const t = fresh();
  setzeEigen(t, "violin-linien", "Ein <Grüner> Hase Döst Friedlich");
  assert.deepEqual(mark(N("G", 4), "treble", t), ["<Grüner>"]);
  // Engine: Teile nur, wenn sie den gezeigten Text ergeben
  const q = makeRound(noten.levels[0], 1, { notes: {}, state: s })[0];
  assert.equal(feedbackParts(q, feedbackText(q, false)), q.revealParts);
  assert.equal(feedbackParts(q, "anderer Text"), null);
  assert.equal(feedbackParts({ reveal: "x" }, "x"), null);
});

test("Hinweise Noten 1, 2, 6, 7 (bis Welle 11: 1, 2, 4, 5) mit dem gewählten Spruch; Bass mit Sandras Sprüchen", () => {
  const s = fresh();
  const H = (no, st) => textOf(noten.levels[no - 1].hint, { state: st });
  assert.ok(H(1, s).includes("Merkspruch: „Es Geht Hurtig Durch Fleiß“."));
  assert.ok(H(2, s).includes("Merkspruch: „Fritz Aß Citronen-Eis“."));
  assert.ok(H(6, s).includes("Merkspruch: „Gute Hunde Dürfen Fast Alles“."));
  assert.ok(H(7, s).includes("Merkspruch: „Alle Clowns Essen Gern“."));
  // ohne ctx: Voreinstellung
  assert.ok(textOf(noten.levels[5].hint).includes("Gute Hunde Dürfen Fast Alles"));
  setzeEigen(s, "bass-linien", "Grüne Hasen Dürfen Fast Alles");
  assert.ok(H(6, s).includes("„Grüne Hasen Dürfen Fast Alles“"));
  assert.ok(startHint(noten.levels[5], { state: s }).includes("Grüne Hasen"));
});

test("Lerntafel „Merkhilfen“: gewählter Spruch und Auswahl je Schlüssel", () => {
  const s = fresh();
  waehle(s, "kreuze", 1);
  setzeEigen(s, "violin-raeume", "Fünf Affen Chillen Entspannt");
  const t = learnCardsHtml(PACKS, "treble", { state: s }), b = learnCardsHtml(PACKS, "bass", { state: s });
  assert.ok(t.includes('<span data-spruch-show="violin-raeume">Fünf Affen Chillen Entspannt</span>'));
  assert.ok(t.includes('data-spruch-wahl="violin-linien"') && t.includes('data-spruch-wahl="violin-raeume"'));
  assert.ok(b.includes('<span data-spruch-show="bass-linien">Gute Hunde Dürfen Fast Alles</span>'));
  assert.ok(b.includes('<span data-spruch-show="bass-raeume">Alle Clowns Essen Gern</span>'));
  assert.ok(b.includes('data-spruch-wahl="bass-linien"') && !b.includes('data-spruch-wahl="violin-linien"'));
  // Quintenzirkel (ohne Schlüssel, in beiden): Kreuze, ♯- und ♭-Tonarten zur Wahl, die Be daraus abgeleitet
  for (const html of [t, b]) {
    for (const id of ["kreuze", "kreuz-tonarten", "be-tonarten"]) assert.ok(html.includes(`data-spruch-wahl="${id}"`), id);
    assert.ok(html.includes(`<span data-spruch-show="kreuze">Frische Croissants Gibt's Donnerstags Am Ersten Haus</span>`));
    assert.ok(html.includes('<span data-spruch-show="bes">Brezen Essen Asse Des Gesangs</span>'));
  }
  // LEGEND: Spruch-Zeilen tragen die Kennung
  assert.deepEqual(LEGEND.bass.filter(([k]) => k === "Merkspruch").map(([, v]) => v.spruch), ["bass-linien", "bass-raeume"]);
});

test("Tonleitern: ganze Reihenfolge (aus music.js) und Sprüche in Stufe 5, 7, 8 und im Quintenzirkel", () => {
  // geändert (Welle 16): Stufen 8, 10, 11 heißen jetzt 5, 7, 8 (Titel und by(…) nachgezogen)
  assert.deepEqual(SHARPS_ALL, ["Fis", "Cis", "Gis", "Dis", "Ais", "Eis", "His"]);
  assert.deepEqual(FLATS_ALL, ["B", "Es", "As", "Des", "Ges", "Ces", "Fes"]);
  // die Be-Reihe ist die Kreuz-Reihe rückwärts (Stammtöne)
  assert.deepEqual(FLATS_ALL.map((x) => x[0]), [...SHARPS_ALL].reverse().map((x) => (x[0] === "H" ? "B" : x[0])));
  const s = fresh();
  const by = (no) => tonleitern.levels.find((l) => l.no === no);
  // Stufe 7, bis Welle 16 Stufe 10 (Abschlussprüfung Welle 10): Startkarte kurz (Regel in zwei nummerierten Zeilen, Tonarten-Sprüche),
  // die ganze Reihenfolge mit Sprüchen in den Hilfen; „Kreuz-Reihe rückwärts“ als Buchstaben erklärt
  const h10 = startHint(by(7), { state: s });
  assert.ok(h10.includes("\n1. Das entscheidende Vorzeichen") && h10.includes("\n2. Die Tonart"), h10);
  // Nachprüfung: Die ganze Reihenfolge mit dem gewählten Spruch steht (wie im Plan) auch auf der Startkarte,
  // als zwei kurze Zeilen; Erklärung der Be-Reihe und Tonarten-Sprüche nur in den Hilfen. Seit Sandras
  // Entscheidung (26.11.2026) zum Aufklappen: „Reihenfolge der Vorzeichen“ (startMore), Inhalt unverändert
  const m10 = startMore(by(7), { state: s });
  assert.equal(m10.summary, "Reihenfolge der Vorzeichen");
  assert.equal(m10.text, "♯: Fis Cis Gis Dis Ais Eis His („Fünf Cowboys Gehen Durch Alle Einkaufs-Hallen“)\n♭: B Es As Des Ges Ces Fes („Brezen Essen Asse Des Gesangs“ bis Ges)");
  assert.ok(!h10.includes("♯:") && !h10.includes("♭:"), h10);
  assert.ok(h10.endsWith("\nEin einzelnes Be: F-Dur.\nBeide Schritte müssen stimmen."), h10);
  assert.ok(h10.split("\n").length <= 7 && h10.length <= 420, h10);
  for (const t of [h10, m10.text]) assert.ok(!t.includes("rückwärts") && !t.includes("Geh Du Alter"));
  { const e = fresh(); setzeEigen(e, "kreuze", "F<b> C G D A E H"); waehle(e, "kreuze", 1);
    assert.ok(startMore(by(7), { state: e }).text.startsWith("♯: Fis Cis Gis Dis Ais Eis His („"));
    // eigener Spruch: als Text, nie als HTML (die Startkarte setzt ihn per textContent ein)
    e.sprueche.kreuze = { eigen: "Fünf Cowboys Gehen Durch Alle Ecken Heim<b>&</b>" };
    assert.ok(startMore(by(7), { state: e }).text.includes("(„Fünf Cowboys Gehen Durch Alle Ecken Heim<b>&</b>“)")); }
  const help10 = (st) => helpsHtml(by(7), makeRound(by(7), 1)[0], { state: st });
  assert.ok(help10(s).includes("Kreuze: Fis Cis Gis Dis Ais Eis His („Fünf Cowboys Gehen Durch Alle Einkaufs-Hallen“)"));
  assert.ok(help10(s).includes("Be: B Es As Des Ges Ces Fes – dieselben Buchstaben wie bei den Kreuzen, rückwärts: H E A D G C F (H mit ♭ heißt B) („Brezen Essen Asse Des Gesangs“ für die ersten fünf)"));
  for (const t of [h10, help10(s), circleBoard(s)]) assert.ok(!t.includes("Kreuz-Reihe rückwärts"));
  waehle(s, "kreuze", 2);
  setzeEigen(s, "be-tonarten", "Frische Bananen Essen Affen Den Ganzen");
  assert.ok(help10(s).includes("(„Fritz Christian Geht Durch Alle Ecken Heim“)"));
  assert.ok(help10(s).includes("„Bananen Essen Affen Den Ganzen“ für die ersten fünf"));
  assert.ok(help10(s).includes("♭: F B Es As Des Ges („Frische Bananen Essen Affen Den Ganzen“)"));
  // eigener Spruch in den Hilfen maskiert
  const t = fresh(); setzeEigen(t, "kreuze", "F<b> C G D A E H");
  assert.ok(help10(t).includes("F&lt;b&gt; C G D A E H") && !help10(t).includes("F<b>"));
  assert.ok(startHint(by(5), { state: s }).includes("Merksprüche: ♯ „Fritz Christian Geht Durch Alle Ecken Heim“, ♭ „Bananen Essen Affen Den Ganzen“."));
  assert.ok(textOf(by(8).hint, { state: s }).includes("♭: „Frische Bananen Essen Affen Den Ganzen“"));
  const q10 = makeRound(by(7), 1)[0];
  assert.ok(helpsHtml(by(7), q10, { state: s }).includes("♭: F B Es As Des Ges („Frische Bananen Essen Affen Den Ganzen“)"));
  const cb = circleBoard(s);
  assert.ok(cb.includes("Fis Cis Gis Dis Ais Eis His") && cb.includes("B Es As Des Ges Ces Fes"));
  assert.ok(cb.includes('<span data-spruch-show="be-tonarten">Frische Bananen Essen Affen Den Ganzen</span>'));
});

test("Prüfung Schritt 4: zerlegte Umlaute (NFD) – gespeichert in NFC, bes schneidet an der richtigen Stelle", () => {
  const s = fresh();
  const nfd = "Fünf Bären Essen Äpfel Die Gären".normalize("NFD");
  assert.notEqual(nfd, nfd.normalize("NFC"));
  // „Äpfel“ beginnt mit Ä, nicht mit A – auch zerlegt
  assert.equal(setzeEigen(s, "be-tonarten", nfd).grund, "buchstabe");
  const ok = "Fünf Bären Essen Alle Dünne Gräten".normalize("NFD");
  assert.ok(setzeEigen(s, "be-tonarten", ok).ok);
  assert.equal(s.sprueche["be-tonarten"].eigen, "Fünf Bären Essen Alle Dünne Gräten");
  assert.equal(spruch(s, "bes"), "Bären Essen Alle Dünne Gräten");
  // von Hand zerlegt im Speicher: bes bleibt richtig geschnitten
  s.sprueche["be-tonarten"] = { eigen: ok };
  assert.equal(spruch(s, "bes"), "Bären Essen Alle Dünne Gräten");
  // 80 Zeichen zählen im NFC-Text
  const lang = ("Ü".repeat(15) + " ").repeat(5).trim();
  assert.equal(lang.length, 79);
  assert.notEqual(checkSpruch("violin-linien", lang.normalize("NFD")).grund, "lang");
});

test("Prüfung Schritt 4: Tafel „Quintenzirkel“ der Dreiklänge zeigt die gewählten Tonarten-Sprüche zum Ring", () => {
  // Reihen im Ring: ab G im Uhrzeigersinn, ab F gegen den Uhrzeigersinn (aus circleRing, nicht abgetippt)
  const ring = circleRing().map((e) => e.major.split("/"));
  assert.deepEqual([1, 2, 3, 4, 5, 6].map((i) => ring[i][0]), "G D A E H Fis".split(" "));
  assert.deepEqual([11, 10, 9, 8, 7, 6].map((i) => ring[i][ring[i].length - 1]), "F B Es As Des Ges".split(" "));
  const s = fresh();
  let h = circleHtml(s);
  assert.ok(h.includes("<b>G D A E H Fis</b>") && h.includes("<b>F B Es As Des Ges</b>"));
  assert.ok(h.includes('<span data-spruch-show="kreuz-tonarten">Geh Du Alter Esel Hole Fische</span>'));
  assert.ok(h.includes('<span data-spruch-show="be-tonarten">Frische Brezen Essen Asse Des Gesangs</span>'));
  s.sprueche["be-tonarten"] = { eigen: "Faule Bären Essen Abends Dicke Gurken<b>&</b>" };
  h = dreiklang.learn.find((c) => c.title === "Quintenzirkel").render({ state: s });
  assert.ok(h.includes("Gurken&lt;b&gt;&amp;&lt;/b&gt;") && !h.includes("<b>&</b>"));
  assert.ok(circleHtml().includes("Geh Du Alter Esel Hole Fische"), "ohne Spielstand die Voreinstellung");
});
