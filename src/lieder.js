// Liedanfänge als Merkhilfe für Intervalle (Welle „Liedanfänge“, AP 1; PLAN Abschnitte 2 und 6): reine Daten und
// Rechenfunktionen, ohne DOM, ohne Spielstand. Liest nur music.js.
// Quelle (bindend): Recherche-Liste vom 10.12.2026 (Töne aus dem LilyPond- bzw. ABC-Quelltext der Notenbeispiele in
// Wikipedia/Wikibooks, Permalinks mit oldid). Jeder Eintrag steht mit Titel der Liste, Text, Tönen und Permalink in
// docs/LIEDANFAENGE.md; test/lieder.test.js bindet jede Zeile der Doku an LIEDER. Nichts ist aus dem Gedächtnis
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

/* ---------- Die 36 Einträge (PLAN Abschnitt 2; Reihenfolge: Platz, dann Liste) ---------- */

// 35 Lieder auf 17 Plätzen; „Summ, summ, summ“ steht zweimal (1-ab: zweites Intervall, 2-ab: Anfang).
// Leer bleiben 6-auf, 8-ab, 9-ab, 10-auf, 11-auf, 11-ab, 12-ab (die Liste nennt dort kein belegtes Lied).
export const LIEDER = Object.freeze([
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
