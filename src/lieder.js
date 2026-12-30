// Liedanfänge als Merkhilfe für Intervalle (Welle „Liedanfänge“, AP 1 und AP 2; PLAN Abschnitte 2 und 6): reine Daten und
// Rechenfunktionen, ohne DOM; am Spielstand nur eigeneOf (lesen), fuegeHinzu und entferne (schreiben, nur state.lieder,
// AP 2). Liest nur music.js.
// Quelle (bindend): Recherche-Liste vom 10.12.2026 (Töne aus dem LilyPond- bzw. ABC-Quelltext der Notenbeispiele in
// Wikipedia/Wikibooks, Permalinks mit oldid). Jeder Eintrag steht mit Titel der Liste, Text, Tönen und Permalink in
// docs/LIEDANFAENGE.md; test/lieder.test.js bindet jede Zeile der Doku an ALLE_LIEDER. Nichts ist aus dem Gedächtnis
// ergänzt oder berichtigt – wer ein Lied, einen Ton oder eine Silbe ändern will, ändert zuerst die Liste.
// Die Liste belegt nur Tonhöhen, keinen Rhythmus.
import { N, dia, midi, spell, intervalLabel } from "./music.js";

/* ---------- Plätze: Zahl der Halbtöne (1 bis 12) und Richtung ---------- */

// Form der Kennung eines Platzes ("1-auf" … "12-ab"); eine Quelle für die Form (auch für sicherung.js, AP 2)
export const PLATZ_ID = /^(?:[1-9]|1[0-2])-(?:auf|ab)$/;

// Halbtöne → Intervallzahl („Stufen“) und Qualität (Planprüfung C9; intervalLabel braucht beides).
// 6 Halbtöne: Name fest „Tritonus“; aufwärts als übermäßige Quarte gerechnet (c'–fis'), abwärts als verminderte Quinte
// (c''–fis'), wie die Vergleichsknöpfe der Lerntafel (PLAN Abschnitt 3).
const TABELLE = {
  1: [2, "klein"], 2: [2, "groß"], 3: [3, "klein"], 4: [3, "groß"], 5: [4, "rein"], 7: [5, "rein"],
  8: [6, "klein"], 9: [6, "groß"], 10: [7, "klein"], 11: [7, "groß"], 12: [8, "rein"],
};
const TRITONUS = { auf: [4, "übermäßig"], ab: [5, "vermindert"] };

// Gruppen der Lerntafel (F3): „Bis zur Quinte“ (1, 2, 3, 4, 5, 7) und „Über die Quinte hinaus“ (6, 8, 9, 10, 11, 12)
const BIS_QUINTE = new Set([1, 2, 3, 4, 5, 7]);

// 24 Plätze in fester Reihenfolge: nach Halbtönen, je erst aufwärts, dann abwärts.
// { id, halbtoene, richtung: "auf" | "ab", stufen, qualitaet, name, gruppe: "quinte" | "weiter" }
export const PLAETZE = Object.freeze(
  Array.from({ length: 12 }, (_, i) => i + 1).flatMap((halbtoene) =>
    ["auf", "ab"].map((richtung) => {
      const [stufen, qualitaet] = halbtoene === 6 ? TRITONUS[richtung] : TABELLE[halbtoene];
      const intervall = halbtoene === 6 ? "Tritonus" : intervalLabel(stufen, qualitaet);
      return Object.freeze({
        id: `${halbtoene}-${richtung}`,
        halbtoene,
        richtung,
        stufen,
        qualitaet,
        name: `${intervall} ${richtung === "auf" ? "aufwärts" : "abwärts"}`,
        gruppe: BIS_QUINTE.has(halbtoene) ? "quinte" : "weiter",
      });
    }),
  ),
);

/* ---------- Töne in der Schreibweise der Liste ---------- */

// Helmholtz-Schreibweise der Liste → Note: "c'" = C4, "h" = H3, "b'" = B4 (H mit ♭), "es''" = Es5, "fis'" = Fis4.
// Nur die Namen, die in der Liste vorkommen; alles andere wirft (Schreibfehler fallen beim Laden auf).
const NAMEN = {
  c: ["C", 0], d: ["D", 0], e: ["E", 0], f: ["F", 0], g: ["G", 0], a: ["A", 0], h: ["H", 0],
  b: ["H", -1], es: ["E", -1], cis: ["C", 1], dis: ["D", 1], fis: ["F", 1],
};
function ton(text) {
  const m = /^([a-z]+)('*)$/.exec(text);
  const name = m && NAMEN[m[1]];
  if (!name) throw new Error(`lieder.js: unbekannter Ton ${text}`);
  return Object.freeze(N(name[0], 3 + m[2].length, name[1]));
}

// Ein Eintrag aus der Liste. text: [davor, markiert, danach] (markiert = in der Liste fett) oder null; stelle: Bezeichnung
// der Liste bei Stücken ohne Text oder null; toene: Töne der Liste (Leerzeichen getrennt); paar: Index des ersten Tons
// des Intervalls (ab 0); vermerk: null | "gleich" | "zweites" | "zeile1" | "zeile3"; quelle: "dw:<oldid>" (de.wikipedia),
// "ew:<oldid>" (en.wikipedia), "db:<oldid>" (de.wikibooks).
function lied(id, platz, titel, textOderStelle, toene, paar, vermerk, quelle) {
  const text = Array.isArray(textOderStelle) ? Object.freeze([...textOderStelle]) : null;
  const stelle = Array.isArray(textOderStelle) ? null : textOderStelle;
  return Object.freeze({
    id, platz, titel, text, stelle,
    toene: Object.freeze(toene.split(" ").map(ton)),
    paar, vermerk, quelle,
  });
}

/* ---------- Die 36 Datenzeilen (PLAN Abschnitt 2; Reihenfolge: Platz, dann Liste) ---------- */

// ALLE_LIEDER: alle 36 Zeilen der Liste – 35 Lieder auf 17 Plätzen; „Summ, summ, summ“ steht zweimal (1-ab: zweites
// Intervall, 2-ab: Anfang). Leer bleiben 6-auf, 8-ab, 9-ab, 10-auf, 11-auf, 11-ab, 12-ab (die Liste nennt dort kein
// belegtes Lied). Die App zeigt und spielt nur LIEDER (ohne ZURUECKGESTELLT, unten).
export const ALLE_LIEDER = Object.freeze([
  lied("kommt-ein-vogel", "1-auf", "Kommt ein Vogel geflogen", ["", "Kommt ein", " Vo-gel"], "a' b' c''", 0, null, "dw:270785137"),
  lied("fuer-elise", "1-ab", "Für Elise (Beethoven)", "Wechselnote am Anfang", "e'' dis'' e'' dis''", 0, null, "ew:1381296828"),
  lied("joy-to-the-world", "1-ab", "Joy to the World", ["", "Joy to", " the world"], "d'' cis'' h' a'", 0, null, "ew:1390482003"),
  lied("summ-1-ab", "1-ab", "Summ, summ, summ", ["Summ ", "summ summ", "!"], "d'' c'' h'", 1, "zweites", "dw:270163297"),
  lied("alle-meine-entchen", "2-auf", "Alle meine Entchen", ["", "Al-le", " mei-ne"], "c' d' e' f' g'", 0, null, "dw:271445921"),
  lied("bruder-jakob", "2-auf", "Bruder Jakob (Frère Jacques)", ["", "Bru-der", " Ja-kob"], "d' e' fis' d'", 0, null, "dw:267454112"),
  lied("fuchs-du-hast", "2-auf", "Fuchs, du hast die Gans gestohlen", ["", "Fuchs, du", " hast"], "d' e' fis' g'", 0, null, "dw:246341239"),
  lied("summ-2-ab", "2-ab", "Summ, summ, summ", ["", "Summ summ", " summ"], "d'' c'' h'", 0, null, "dw:270163297"),
  lied("schlaf-kindlein", "2-ab", "Schlaf, Kindlein, schlaf", ["", "Schlaf, Kind", "-lein"], "a' g' g' f'", 0, null, "dw:253778190"),
  lied("alle-jahre-wieder", "2-ab", "Alle Jahre wieder", ["Al-", "le Jah", "-re"], "a' h' a' g'", 1, "zweites", "dw:269928115"),
  lied("vogelhochzeit", "3-auf", "Die Vogelhochzeit", ["", "Ein Vo", "-gel woll-te"], "h' d'' h' d''", 0, null, "dw:260731563"),
  lied("guten-abend", "3-auf", "Guten Abend, gut' Nacht (Brahms)", ["Gu-ten ", "A", "-bend"], "g' g' b'", 1, "gleich", "dw:271362636"),
  lied("heidenroeslein", "3-auf", "Heidenröslein", ["Sah ein ", "Knab", ""], "fis' fis' a'", 1, "gleich", "dw:268254302"),
  lied("kuckuck-kuckuck", "3-ab", "Kuckuck, Kuckuck, ruft's aus dem Wald", ["", "Ku-ckuck", ""], "d'' h' d'' h'", 0, null, "dw:270233513"),
  lied("haenschen-klein", "3-ab", "Hänschen klein", ["", "Häns-chen", " klein"], "c'' a' a' b' g'", 0, null, "dw:271769524"),
  lied("kuckuck-und-esel", "3-ab", "Der Kuckuck und der Esel", ["", "Der Ku", "-ckuck"], "c'' a' c'' a'", 0, null, "dw:262888666"),
  lied("alle-voegel", "4-auf", "Alle Vögel sind schon da", ["", "Al-le", " Vö-gel"], "d' fis' a' d''", 0, null, "dw:268278777"),
  lied("when-the-saints", "4-auf", "When the Saints Go Marching In", ["Oh ", "when", " the saints"], "c' e' f' g'", 0, null, "dw:268342019"),
  lied("kumbaya", "4-auf", "Kumbaya", ["", "Kum-ba", "-ya"], "d' fis' a'", 0, null, "db:1080747"),
  lied("beethoven-5", "4-ab", "Beethoven, 5. Sinfonie (Schicksalsmotiv)", ["ta-ta-ta-", "taa", ""], "g' g' g' es'", 2, "gleich", "ew:1383986536"),
  lied("o-tannenbaum", "5-auf", "O Tannenbaum", ["", "O Tan", "-nen-baum"], "d' g' g' g'", 0, null, "dw:272527769"),
  lied("laterne", "5-auf", "Ich geh' mit meiner Laterne", ["", "Ich geh'", " mit"], "d' g' g'", 0, null, "dw:272324152"),
  lied("gedanken-frei", "5-auf", "Die Gedanken sind frei", ["Die Ge-", "dan", "-ken"], "g' g' c''", 1, "gleich", "dw:272175430"),
  lied("kleine-nachtmusik", "5-ab", "Eine kleine Nachtmusik (Mozart, 1. Satz)", "Hauptthema", "g'' d'' g'' d''", 0, null, "ew:1389220771"),
  lied("morgen-kinder", "5-ab", "Morgen, Kinder, wird's was geben", ["", "Mor-gen", ", Kin-der"], "g' d' e' d'", 0, null, "dw:272246378"),
  lied("maerzen-bauer", "6-ab", "Im Märzen der Bauer", ["der Bau-er ", "die Röß", "-lein"], "f' b' b' d'' c'' c'' es'' a'", 6, "zeile1", "dw:263686163"),
  lied("weihnachtsmann", "7-auf", "Morgen kommt der Weihnachtsmann", ["Mor-gen ", "kommt", ""], "d' d' a' a'", 1, "gleich", "dw:269623464"),
  lied("schaefchen", "7-auf", "Wer hat die schönsten Schäfchen", ["", "Wer hat", " die"], "f' c'' c'' b'", 0, null, "dw:269264378"),
  lied("zarathustra", "7-auf", "Also sprach Zarathustra (R. Strauss)", "Trompeten-Motiv", "c' g' c''", 0, null, "ew:1387506698"),
  lied("veermaster", "7-ab", "Hamborger Veermaster", ["", "Ick heff", " mol"], "g' c' e' e'", 0, null, "dw:260006032"),
  lied("drunken-sailor", "7-ab", "Drunken Sailor", ["… with the ", "drun-ken", ""], "a' a' a' a' a' a' a' d'", 6, "gleich", "dw:260438552"),
  lied("go-down-moses", "8-auf", "Go Down Moses", ["", "When Is", "-rael"], "h g' g' fis'", 0, null, "dw:264429107"),
  lied("koenigskinder", "9-auf", "Es waren zwei Königskinder", ["", "Es wa", "-ren"], "c' a' a' a'", 0, null, "dw:269783694"),
  lied("my-bonnie", "9-auf", "My Bonnie Is Over the Ocean", ["", "My Bon", "-nie"], "d' h' a' g'", 0, null, "ew:1390394540"),
  lied("bunt-waelder", "10-ab", "Bunt sind schon die Wälder", ["und der ", "Herbst be", "-ginnt"], "a' a' g' h' cis' d'", 3, "zeile3", "dw:265580824"),
  lied("happy-birthday", "12-auf", "Happy Birthday", ["Hap-", "py birth", "-day dear …"], "d' d' d'' h' g'", 1, "zeile3", "ew:1390385198"),
]);

// Vorsichtige Variante (Welle Liedanfänge, AP 4, 30.12.2026): Lieder, deren Gemeinfreiheit nur recherchiert ist und über
// die Sandra noch entscheidet (Frage auf URLAUB/FRAGEN.md, Zweig urlaub). Ihre Datenzeilen bleiben in ALLE_LIEDER und in
// docs/LIEDANFAENGE.md (dort „zurückgestellt, bis Sandra entscheidet“); die App zeigt und spielt sie nicht. Zurück zum
// Plan: die Liste leeren.
export const ZURUECKGESTELLT = Object.freeze(["happy-birthday", "zarathustra"]);
// Was die App zeigt und spielt (Lerntafel, Block der Hilfen): 34 Einträge, 33 Titel, 16 Plätze mit Lied, 8 leer
// (zu den sieben der Liste 12-auf, wo nur „Happy Birthday“ stand)
export const LIEDER = Object.freeze(ALLE_LIEDER.filter((l) => !ZURUECKGESTELLT.includes(l.id)));

/* ---------- Grenzen der eigenen Beispiele (Form des Spielstand-Felds lieder: AP 2) ---------- */

// höchstens 60 Zeichen je Beispiel (length, wie SPRUCH_MAX), höchstens 3 Beispiele je Platz
export const LIED_MAX = 60;
export const LIED_JE_PLATZ = 3;

/* ---------- Lesen ---------- */

// Einträge eines Platzes in der Reihenfolge der Liste (leeres Array bei Plätzen ohne Lied und unbekannten Plätzen)
export const liederVon = (platz) => LIEDER.filter((l) => l.platz === platz);
// erstes (in der Liste empfohlenes) Lied eines Platzes oder null
export const erstesLied = (platz) => LIEDER.find((l) => l.platz === platz) ?? null;
// Platz zu Halbtönen (1 bis 12) und Richtung ("auf" | "ab") oder null
export const platzVon = (halbtoene, richtung) =>
  PLAETZE.find((p) => p.halbtoene === halbtoene && p.richtung === richtung) ?? null;
// die zwei Töne des Intervalls (erster und zweiter Ton des markierten Paars)
export const paarVon = (lied) => [lied.toene[lied.paar], lied.toene[lied.paar + 1]];

// Das Lied so versetzt, dass der erste Ton des Paars start ist (für die Hilfen: Anfangston der Hörbeispiele).
// Jeder Ton behält Stufen und Halbtöne zum ersten Ton des Paars (über spell); null, wenn dafür ein Doppelvorzeichen
// nötig wäre.
export function toeneAb(lied, start) {
  const ref = lied.toene[lied.paar];
  const out = lied.toene.map((t) => spell(start, dia(t) - dia(ref), midi(t) - midi(ref)));
  return out.some((t) => t === null) ? null : out;
}

/* ---------- Eigene Beispiele im Spielstand (AP 2; PLAN Abschnitt 6 „Spielstand: state.lieder“) ---------- */

// Form: state.lieder = { "<Platz>": ["<Text>", …] } – nur Plätze aus PLAETZE (PLATZ_ID), je Platz 1 bis LIED_JE_PLATZ
// Texte, jeder 1 bis LIED_MAX Zeichen (length), in NFC, ohne Leerraum am Rand, innen nur einzelne Leerzeichen, ohne
// nicht erlaubte Zeichen (zeichenOk), in einem Platz kein Text zweimal (ohne Groß-/Kleinschreibung). Das Feld fehlt
// bei der Voreinstellung (nicht in fresh()); es entsteht mit dem ersten Beispiel, ein leerer Platz verliert seinen
// Schlüssel, ohne Beispiel verschwindet das Feld wieder. Gelesen nur über eigeneOf, mit neuem Inhalt geschrieben nur
// über fuegeHinzu und entferne (test/lieder.test.js prüft das am Quelltext); beide verändern nur state.lieder.
// sicherung.mergeImport und backupText kopieren das Feld als Ganzes; store.reset behält nur die brauchbaren Plätze
// (brauchbareLieder). Die Form prüft beim Laden einer Sicherung sicherung.FELD_OK.lieder (liest PLATZ_ID und listeOk
// von hier – eine Quelle für die Form). Fremde oder unbrauchbare Plätze im Feld (Schlüssel nicht nach PLATZ_ID, Liste
// nicht nach listeOk) übernehmen store.reset und jedes erfolgreiche fuegeHinzu und entferne nicht (brauchbareLieder;
// Prüfung Fable AP 2, C4): danach trägt der Stand nur die Form, die FELD_OK.lieder verlangt. Ein abgelehntes
// fuegeHinzu oder entferne (ok: false bzw. false) ändert nichts, auch keinen fremden Platz (Nachprüfung edbc125, N3).
// Die Funktionen nennen ihren Parameter state: so findet der Test C-N2 (test/sicherung.test.js) die Schreibstellen.

// Ergebnis von eigeneOf ohne Beispiele (eingefroren, immer dasselbe Array)
export const KEINE_EIGENEN = Object.freeze([]);

// Nicht erlaubte Zeichen (Planprüfung C1): alle Steuerzeichen (\p{Cc}: U+0000–U+001F, U+007F–U+009F), die
// Richtungs-Steuerzeichen U+202A–U+202E und U+2066–U+2069 und einzelne Surrogate (mit dem Schalter u trifft
// [\uD800-\uDFFF] nur Surrogate ohne Partner; ein Paar wie bei Emoji ist ein Zeichen). Regulärer Ausdruck statt
// isWellFormed (ältere Browser). Emoji und ♪ sind erlaubt.
const NICHT_ERLAUBT = /[\p{Cc}\u202A-\u202E\u2066-\u2069\uD800-\uDFFF]/u;
export const zeichenOk = (text) => typeof text === "string" && !NICHT_ERLAUBT.test(text);

const einfach = (o) => o !== null && typeof o === "object" && !Array.isArray(o);
const eigen = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
// Vergleich „steht hier schon“: ohne Groß-/Kleinschreibung (dieselbe Regel in sicherung.FELD_OK.lieder)
const gleich = (a, b) => a.toLowerCase() === b.toLowerCase();

// Beispiele eines Platzes (für Tafel und Block). Ohne Feld, ohne Platz oder bei unbrauchbarer Form KEINE_EIGENEN;
// unbrauchbare Einträge (kein String, leer, länger als LIED_MAX) werden übersprungen, nichts wirft. Eingefroren: über
// das Ergebnis lässt sich der Stand nicht ändern.
export function eigeneOf(state, platz) {
  const m = state && state.lieder;
  if (!einfach(m) || typeof platz !== "string" || !PLATZ_ID.test(platz) || !eigen(m, platz) || !Array.isArray(m[platz])) {
    return KEINE_EIGENEN;
  }
  const out = m[platz].filter((t) => typeof t === "string" && t.length >= 1 && t.length <= LIED_MAX);
  return out.length ? Object.freeze(out) : KEINE_EIGENEN;
}

// Text so, wie er gespeichert wird: Leerraum innen zu einem Leerzeichen, am Rand weg, in NFC
const bereinigt = (text) => text.replace(/\s+/g, " ").trim().normalize("NFC");

// Form eines gespeicherten Texts (wie fuegeHinzu ihn schreibt): 1 bis LIED_MAX Zeichen, zeichenOk, in NFC, ohne
// Leerraum am Rand, innen nur einzelne Leerzeichen
export const liedTextOk = (t) => typeof t === "string" && t.length >= 1 && t.length <= LIED_MAX && zeichenOk(t)
  && t === t.normalize("NFC") && t === t.trim() && !/\s\s|[^\S ]/.test(t);
// Form der Liste eines Platzes (sicherung.FELD_OK.lieder je Platz): 1 bis LIED_JE_PLATZ Texte nach liedTextOk, kein Text
// zweimal (ohne Groß-/Kleinschreibung)
export const listeOk = (a) => Array.isArray(a) && a.length >= 1 && a.length <= LIED_JE_PLATZ && a.every(liedTextOk)
  && new Set(a.map((t) => t.toLowerCase())).size === a.length;

// Die brauchbaren Plätze des Felds m (eigene Schlüssel nach PLATZ_ID mit einer Liste nach listeOk) als neues Objekt
// mit kopierten Listen, in der Reihenfolge von m; null, wenn keiner brauchbar ist (oder m kein einfaches Objekt).
export function brauchbareLieder(m) {
  if (!einfach(m)) return null;
  const out = {};
  for (const k of Object.keys(m)) if (PLATZ_ID.test(k) && listeOk(m[k])) out[k] = [...m[k]];
  return Object.keys(out).length ? out : null;
}

// Liste eines Platzes so, dass sie listeOk erfüllen kann: nur Texte nach liedTextOk, ohne zweiten gleichen Text (der
// erste bleibt). Bei einem Stand der App (FELD_OK) ist das dieselbe Liste wie eigeneOf.
const sauber = (liste) => liste.filter((t, i) => liedTextOk(t) && liste.findIndex((a) => gleich(a, t)) === i);

// Ein Beispiel hinzufügen → { ok, grund, text }. grund: null (gespeichert), "platz" (kein Platz aus PLAETZE), "leer",
// "lang" (mehr als LIED_MAX Zeichen), "zeichen" (nicht erlaubtes Zeichen), "doppelt" (steht in diesem Platz schon),
// "voll" (LIED_JE_PLATZ erreicht); text: der bereinigte Text (null bei "platz" und ohne String). Bei ok: false bleibt
// der Stand unverändert. Die App prüft das Beispiel nicht gegen die Lieder oder Töne (Zusage Z13, T14).
export function fuegeHinzu(state, platz, text) {
  if (typeof platz !== "string" || !PLATZ_ID.test(platz)) return { ok: false, grund: "platz", text: null };
  if (typeof text !== "string") return { ok: false, grund: "leer", text: null };
  const t = bereinigt(text);
  if (t === "") return { ok: false, grund: "leer", text: t };
  if (t.length > LIED_MAX) return { ok: false, grund: "lang", text: t };
  if (!zeichenOk(t)) return { ok: false, grund: "zeichen", text: t };
  const alt = sauber(eigeneOf(state, platz));
  if (alt.some((a) => gleich(a, t))) return { ok: false, grund: "doppelt", text: t };
  if (alt.length >= LIED_JE_PLATZ) return { ok: false, grund: "voll", text: t };
  // fremde oder unbrauchbare Plätze fallen weg (C4); ein unbrauchbares Feld wird durch die gültige Form ersetzt
  state.lieder = { ...brauchbareLieder(state.lieder), [platz]: [...alt, t] };
  return { ok: true, grund: null, text: t };
}

// Das Beispiel mit dem Index (in der Liste von eigeneOf) entfernen → true, wenn eines entfernt wurde, sonst false
// (Stand unverändert). Ein leerer Platz verliert seinen Schlüssel, ohne Beispiel verschwindet das Feld. Fremde oder
// unbrauchbare Plätze fallen dabei weg (C4); vom Platz selbst bleiben nur Texte nach liedTextOk, jeder einmal, und
// höchstens LIED_JE_PLATZ (die ersten; sonst bliebe ein überfüllter Platz eines fremden Stands gegen listeOk stehen –
// Nachprüfung edbc125, N1).
export function entferne(state, platz, index) {
  const alt = eigeneOf(state, platz);
  if (!Number.isInteger(index) || index < 0 || index >= alt.length) return false;
  const rest = sauber(alt.filter((_, i) => i !== index)).slice(0, LIED_JE_PLATZ);
  const neu = { ...brauchbareLieder(state.lieder) };
  if (rest.length) neu[platz] = rest;
  else delete neu[platz];
  if (Object.keys(neu).length) state.lieder = neu;
  else delete state.lieder;
  return true;
}

// Meldungen zu „Hinzufügen“ und „Entfernen“ (T12, Entwurf – nach Rückkehr von Sandra prüfen); kein Urteil über das Lied
export const MELDUNG_EIGEN = Object.freeze({
  gespeichert: "Gespeichert.",
  entfernt: "Entfernt.",
  leer: "Schreib einen Titel oder eine Liedzeile.",
  lang: `Höchstens ${LIED_MAX} Zeichen.`,
  doppelt: "Das steht hier schon.",
  voll: `Hier ist Platz für ${LIED_JE_PLATZ} Beispiele. Entferne eins, dann passt ein neues.`,
  zeichen: "Dieses Zeichen geht hier nicht.",
});

// Gründe mit Meldung (in der Reihenfolge der Prüfung in fuegeHinzu)
export const GRUENDE = Object.freeze(["leer", "lang", "zeichen", "doppelt", "voll"]);

// Meldung zum Ergebnis: r von fuegeHinzu ({ ok, grund }) oder von entferne (true/false). "" ohne Meldung (grund
// "platz", entferne false – beides nur bei einer veralteten Ansicht).
export function meldungEigen(r) {
  if (r === true) return MELDUNG_EIGEN.entfernt;
  if (!einfach(r)) return "";
  if (r.ok === true) return MELDUNG_EIGEN.gespeichert;
  return GRUENDE.includes(r.grund) ? MELDUNG_EIGEN[r.grund] : "";
}
