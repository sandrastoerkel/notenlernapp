# Prüfung Welle Kadenz AP 5 (Opus ersatzweise für Fable, 16.12.2026)

Geprüft: Zweig `welle-kadenz`, Diff `81248a6..f600c5d` (AP 5 „Stufen“). Unabhängiger Prüfer, hat den Bau nicht gesehen.
Kein Browser (Playwright-Browser nicht ladbar), nur Prüfungen ohne Browser. Arbeitsbaum nicht verändert; Gegenproben in
der Kopie `/tmp/nh-review`, eigene Prüfskripte in `/tmp/rev/`.

## Urteil

**bestanden mit Hinweisen – A0 B3 C5**

Der Code von AP 5 ist richtig: Musiktheorie, Texte, Knöpfe, Klang, Kanten und Dateigrenzen stimmen mit PLAN §2–§8 und
§11. Die drei B sind **Lücken in den Tests** (sechs Gegenproben blieben grün); nach der Regel „Jede Veränderung, die
grün bleibt, wird zu einem Test“ müssen sie vor dem Push auf `main` als Tests nachgetragen werden. Der Code selbst muss
dafür nicht geändert werden.

## Läufe

- `npm test`: **1369 Tests, 1369 grün** (53 Dateien).
- Jede Testdatei einzeln mit `timeout 120`: **53 Dateien, 0 rot** (u. a. `kadenz.test.js` 24, `kadenz-demo.test.js` 20,
  `kadenz-kern.test.js` 19, `kadenz-hilfen.test.js` 14).
- `node docs/screens/vergleich.mjs e933afe`: **592 Runden, 25218 Zustände, 8 mit Unterschieden, alle `dreiklang-13`,
  nur Feld `helps`** („je Paket: dreiklang 8“) – wie erwartet (aus AP 3).

## 1. Richtigkeit und Plantreue

**Dateien:** geändert nur `src/packs/kadenz.js` (neu), `test/packs/kadenz.test.js` (neu), `src/packs/kadenz-demo.js`
und `test/packs/kadenz-demo.test.js` (nur C1), je eine Zeile `./src/packs/kadenz.js` in `PRECACHE` (`sw.js`) und
`PAKET_DATEIEN` (`src/mebis-paket.js`), `docs/ARCHITEKTUR.md`, `docs/PLAN.md`. `CACHE` in `sw.js` unverändert.
Unberührt: fremde Testdateien, `src/klasse.js`, `index.html`, `src/views/*`, `src/packs/index.js` (Paket nicht in
`PACKS`). Erfüllt.

**Musiktheorie, unabhängig nachgerechnet** (eigenes Skript `/tmp/rev/theory.mjs` mit eigener Rechtschreibung der
Tonleitern aus der Vorzeichnung und eigener Regel für deutsche Namen – nicht über `music.js`-Funktionen wie
`degreeTriad`/`spell`): alle Vorräte 1–8 bei vz 2–7 (Größen 2·(4·vz+6), 12·T, 4·T), jeder Eintrag (Töne, Typ, Symbol,
Grundstellung, Tonartname), Hauptstufen Dur / Nebenstufen Moll, Kadenz I – IV – V – I je Tonart, Terz zum Symbol
(Fism → A, Desm → Fes, Gis → His), dazu 22 272 gezogene Aufgaben (Antwort, Schritt-Antworten, Knöpfe in der Tonleiter
der Tonart, Stufe 5 Knöpfe „G · Gm“, `playChords` nur 7/8 mit vier Akkorden, kein `q.play` in 7/8): **0 Abweichungen**.
Lagen aller Köpfe bei vz 7: −2 bis 8 (höchstens eine Hilfslinie unten, keine oben).

**Stufen, Schritte, Knöpfe, Texte:** Titel, Eingaben (1/2 Auswahl, 3 Auswahl → Namensraster, 4 Namensraster, 5
Namensraster → Auswahl, 6 Auswahl, 7 I–VII → Auswahl, 8 Auswahl), Fragen, Sätze nach Schritt 1, richtig/daneben/
Teilerfolg, Hinweise der Startkarten und Untertitel („44 Akkorde“, „44 Aufgaben“, „108 Aufgaben“, „36 Kadenzen“ bei
vz 4) entsprechen PLAN §2/§3 (mit den genannten Abweichungen „Tonname“). `autoNext: false` genau an 2, 4, 6, 8;
`twoSteps` genau an 1, 3, 5, 7. `q.playChords` nur in 7/8, Form wie §6 (Array von vier nicht leeren Noten-Arrays,
Kopien), im Test über `playChordsOf` gelesen; Stufen 1–6 `play` + `playTogether`. Hilfen und Vorführungen an 1, 3, 5,
7 (Vorführung erst nach der Antwort, `engine.js:1114`); jede Vorführung läuft mit jeder Aufgabe bei vz 2–7 ohne Fehler
(1536 Aufgaben). Kanten = Tabelle §7 (needs, stepNeeds, skill). vz nur über `vzOf`. Namensraster mit `namesOnly`
(keine Klaviatur-Zahl).

## 2. Tests

Die Zusage-Tests prüfen über alle Einträge bzw. viele Züge, nicht über Beispiele: Z2 (Vorrat je vz-Paar, 300 Aufgaben
bei vz 7 gegen die Voreinstellung, Untertitel je vz, `makeRound`), Z5 (jeder Eintrag bei vz 2/4/7, Stufen-Knöpfe mit vier
Werten des zweiten Zugs, 2000 Züge je Stufe und vz für die Lage der Grundtöne), Z6 (jede Aufgabe bei vz 2–7, im HTML
nachgezählt), Z7 (2000 Züge je Stufe und vz 2–7, dazu 500 mit `ctx.notes`), C1-Test der Vorführung über jede Aufgabe
bei vz 2–7. Gut.

**Eigene Gegenproben** (Kopie, je eine Stelle, danach zurückgesetzt): **29 gesamt, 22 rot, 6 grün, 1 gleichwertig.**

Rot (22): M02 `pick` mit `ctx.notes` ohne prev-Filter · M05 `playChords` nur drei Akkorde · M06 Stufe 7 Schritt 1 ohne
VII · M07 `check` ohne Vorzeichen · M08 Stufe 6 ohne `cols` · M09 Lücke bleibt nach der Antwort · M10 `stepNeeds` 7
vertauscht · M11 Halbtöne der Terzen vertauscht · M12 Stufe 5 Schritt 1 fragt die Terz · M13 Auflösung 7 mit dem
Grundton des ersten Akkords · M14 statKey verändert · M15 `playTogether` fehlt · M16 `pick` ohne Kandidatenfilter ·
M17 „mit Hilfen“ im Untertitel überall · M18 Schritt 2 von 3 nennt das Ergebnis von Schritt 1 nicht · M20 Grenze
`unterSymbol` · M21 Ergebnisbild Vorführung 5 klingt in alter Lage · M22 Stufe 5 Schritt 2 Antwort zuerst · M23 Frage 4
ohne Symbol · M26 Stufe 3/4 ohne `namesOnly` · M28 Teilerfolg 1 ohne Tongeschlecht · M29 Stufe 8 ohne vz.

Gleichwertig (1, kein Befund): M19 Vorführung 5 Zahl nur nach `nrY(Tonleiter)` statt `nrY(Tonleiter ∪ Akkord)` – über
alle 720 Aufgaben (vz 2–7) ist der Wert gleich; der Teil „∪ Akkord“ wirkt nie (siehe C1).

Grün (6, auch mit dem ganzen `npm test`): M01, M03, M04, M24, M25, M27 – Befunde B1–B3.

## 3. Sicht Schülerin/Schüler und Lehrkraft

Texte kurz, „du“-Form, nicht wertend („Nicht ganz:“, „Richtig wäre:“), Wortliste und kombinierende Zeichen geprüft (Test
über alle Texte und Zeilen). Vor der Antwort verraten weder Knöpfe (Stammton-Reihenfolge, Antwort auf allen Plätzen bzw.
in 7/8 auf allen Dur-Plätzen) noch Hilfen (Klaviatur 1: die Töne der Zeile, 3: nur der Grundton) noch die Vorführung
(erst nach der Antwort) die Lösung. Die Startkarte zeigt heute die Zeile ohne Lösung – das ist aber nicht getestet (B1).
Der Hinweis der Startkarte von Stufe 6 nennt alle sechs C-Dur-Symbole (C2).

## Befunde

### B1 – Startkarte ohne Lösung ist nicht getestet (Gegenproben M03, M04 grün)
`src/packs/kadenz.js:279` (`example: ex.svg`) ist richtig, aber `test/packs/kadenz.test.js` prüft am `example` nur
`<svg` und die Größe der viewBox. Zeigt die Startkarte die aufgelöste Zeile (Stufe 7/8 alle vier Symbole statt „?“,
Stufe 1/2 die Säule mit Symbol), bleibt alles grün – entgegen F11 und §3 („Stufe 7/8 die Kadenz-Zeile mit Lücke“).
**Vorschlag:** im Test „Paket: …“ je Stufe `l.example` gleich dem `svg` der Aufgabe zum ersten Eintrag (`frageZu(l, 4, 0,
items.length, 0)`) setzen und zusätzlich: 1/2 kein Symbol im Text, 3/4 nur das Symbol, 5/6 kein Kopf, 7/8 „?“ und kein
Symbol der Kadenz.

### B2 – Zufällige Auswahl der zwei anderen Stufen (Stufen 6, 7, 8) nicht getestet (M24, M25 grün)
`src/packs/kadenz.js:175` und `:187` geben `rand` an `stufenKnoepfe` weiter. Mit festem Zufall (immer dasselbe Paar)
bleiben alle Z5-Tests grün, obwohl dann z. B. in 7/8 bei fehlender IV immer I, II, IV dastünden und die Antwort immer der
einzelne Buchstabe neben dem Paar wäre. PLAN §3 verlangt „gleich verteilt über die 15 Paare“.
**Vorschlag:** in „Z5: die Antwort folgt nicht aus der Lage …“ je Stufe und vz die Paare der beiden anderen Stufen
zählen (aus den Knöpfen über `majorScale` zurückgerechnet): alle 15 kommen vor, keines mehr als etwa doppelt so oft wie
1/15 erwartet (2000 Züge, Startwert fest).

### B3 – Gewichtete Auswahl mit `ctx.notes` nicht getestet (M01, M27 grün)
`src/packs/kadenz.js:41-46`: Weder die Gewichtung der Gruppen („Schwache Stellen“, §2) noch die Gleichverteilung in der
Gruppe ist geprüft. Gegenprobe M27 (Gruppe gleichverteilt statt `pickAmong`) und M01 (immer der erste Eintrag der
Gruppe – dann käme z. B. in Stufe 7/8 je Tonart fast nur Violinschlüssel mit fehlender IV) bleiben grün; in
„Dreiklänge“ fängt `test/packs/dreiklang.test.js:570` („gewichtete Auswahl“) das ab.
**Vorschlag:** Test wie `dreiklang.test.js:570`: eine unsichere Gruppe kommt deutlich öfter als gleichverteilt; dazu
über genug Züge kommt jeder Eintrag einer Gruppe vor (mindestens Stufen 1, 5, 7 bei vz 2).

### C (Hinweise)
- **C1 – Restfälle Vorführung 5 (aus Prüfung AP 4):** 26 von 180 Aufgaben bei vz 7 (über vz 2–7 zusammen 105 von 720)
  setzen den Dreiklang weiter eine Oktave unter den eingekreisten Ton. **Für jetzt annehmbar:** Grundton und Symbol
  stimmen, die Vorführung nennt die Töne mit Namen, die Säule steht unter der eingekreisten Stufe; die andere Lage stieße
  an das Symbol oder ginge über die Zeile. Bleibt auf Sandras Nachprüfliste (Vorschlag des Erbauers „so lassen“ geteilt).
  Nebenbei: Die Zahl unter dem Akkord wird in allen 720 Fällen allein von der Tonleiter bestimmt (M19 gleichwertig); der
  Satz im PLAN „tiefer nur unter einem tieferen Akkord“ beschreibt einen Fall, der nie eintritt – Kommentar
  `kadenz-demo.js:158-159` ggf. anpassen.
- **C2 – Startkarte Stufe 6 verrät C-Dur-Aufgaben:** Der Hinweis „wie 5“ (`kadenz.js:214`, `:227`) nennt alle sechs
  Symbole von C-Dur; bei vz 4 sind 12 von 108 Aufgaben der Stufe „ohne Hilfen“ C-Dur (bei vz 2: 12 von 60). Plangetreu
  (§3 „6 wie 5“); Frage für Sandras Liste. Vorschlag für 6: „Hauptstufen I, IV und V sind Dur. Nebenstufen II, III und VI
  sind Moll, mit „m“.“
- **C3 – I. Stufe in Stufe 6 ist ohne Denkschritt lösbar:** „Welches Akkordsymbol hat die I. Stufe von D-Dur?“ – die
  Antwort steht im Namen der Tonart (1/6 der Aufgaben). Plangetreu (Stufen I–VI); nur zur Kenntnis.
- **C4 – Doppelpunkt in der Auflösung 5/6** (`kadenz.js:161`): „… ist G, eine Hauptstufe: Dur-Dreiklang: G = G – H – D.“
  liest sich holprig. Vorschlag: „… eine Hauptstufe, also ein Dur-Dreiklang: G = G – H – D.“ (Entwurfstext, Sandra).
- **C5 – C2 aus Prüfung AP 4 weiter offen** (Hilfetext 3 nennt die „Starttaste“), richtig als [OFFEN] geführt.

## Entscheidungen des Erbauers ohne Sandra – Urteil

- „Tonname“ statt „Buchstabe“ (Hinweis 1, Auflösung 1/2): richtig, Fis/Es/B sind keine einzelnen Buchstaben – annehmen.
- Untertitel-Wörter 1/2 „Akkorde“, 3–6 „Aufgaben“, 7/8 „Kadenzen“: entspricht PLAN §2 – annehmen.
- Stufe 5 Schritt 2 „G · Gm“ ohne `cols`: beide Texte ≤ 4 Zeichen (längste z. B. „Eism“, „Desm“), also Klasse
  „choices short“ mit zwei Spalten nebeneinander – annehmen (Browser-Blick in AP 7b).
- Antwort in 7/8 nur auf den drei Dur-Plätzen: zwangsläufig (IV und V sind Dur); wer das weiß, muss trotzdem den
  Grundton in der Tonleiter finden, Ratechance 1/3 – annehmen.
- C1-Restfälle: siehe C1, annehmbar bis Sandras Entscheidung; kein Muss vor dem Push.
