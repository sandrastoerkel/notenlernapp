# Ausbauplan

Stand: November 2026. Die App läuft als eine Datei (`index.html`) mit acht
Stufen „Noten lesen“. Dieser Plan beschreibt, wie sie offline-fähig wird,
weitere Inhalte für Klasse 5 bis 12 bekommt und dabei wartbar bleibt.

Die Zielstruktur steht verbindlich in [ARCHITEKTUR.md](ARCHITEKTUR.md). Jedes
Arbeitspaket unten verweist darauf. Die Pakete sind so geschnitten, dass sie
von getrennten Claude-Agenten bearbeitet werden können, ohne dieselben Dateien
anzufassen.

## Reihenfolge

| Welle | Pakete                                   | Warum in dieser Reihenfolge                              |
| ----- | ---------------------------------------- | -------------------------------------------------------- |
| 1     | A (Module und Tests)                     | Grundlage; alle anderen bauen auf die Modulstruktur auf  |
| 2     | B, C, D, E (parallel möglich)            | berühren jeweils eigene Dateien, siehe Dateilisten        |
| 3     | F (Integration und Veröffentlichung)     | zusammenführen, prüfen, Screenshots, Release             |
| 4     | G (Noten-Heatmap, adaptive Auswahl)      | nach v0.2.0; nutzt die vorhandenen `statKey`s            |
| 5     | Tonleitern (Stufen 1–6, Dur)             | Kl. 5–6, vor den Intervall-Stufen 7 ff. und den Hörstufen |
| 6     | Intervalle 7–12 (Kl. 5–6)                | nach den Tonleitern (Ganz-/Halbton); vor Dreiklängen Schritt für Schritt und den Hörstufen |
| 7     | Intervalle neu (erst mit Hilfen, dann ohne) | ersetzt Welle 6 und die alten Intervall-Stufen 1–4; Tonarten wandern zu „Tonleitern“ |
| 8     | Tonleitern gehirngerecht                  | zweites Paket nach KONZEPT-gehirngerecht (Reihenfolge Sandra: Intervalle → Tonleitern → Notenwerte → Noten lesen → Dreiklänge → Hörstufen) |
| 9     | Notenwerte gehirngerecht                  | drittes Paket nach KONZEPT-gehirngerecht |
| 10    | Korrekturen aus der Prüfung (drei Perspektiven) | A-Befunde und kleine B-Befunde der ganzen App, Notenwerte-Befunde, wählbare Merksprüche; vor den nächsten großen Paketen |
| 11    | Wiederholen                               | zuerst Sandras Wünsche vom 25.11.2026 (ein Knopf „Nächste Aufgabe“, Wortlaut „Dauer in Schlägen“, „Lernen“ mit Reitern) und die neue Paketreihenfolge (Intervalle vor Tonleitern); dann Voraussetzungen je Stufe, „Grundlagen wiederholen“, Wiederholung über Tage, Jahrgang über den Lehrkraft-Link mit QR-Code (Feinplan vom 25.11.2026) |
| 12    | Noten lesen gehirngerecht                 | viertes Paket nach KONZEPT-gehirngerecht: 15 Stufen (erst mit Hilfen, dann ohne), zwei Denkschritte, Hilfen, Vorführungen, Vorzeichen auch im Bassschlüssel; Umstellung der Spielstände samt Karteikasten (Feinplan vom 26.11.2026) |
| 13    | Dreiklänge Schritt für Schritt (bis zum Dominantseptakkord) | fünftes Paket nach KONZEPT-gehirngerecht: Paket `dreiklang` mit 16 Stufen ersetzt „Dreiklänge und Quintenzirkel“ (erst mit Hilfen, dann ohne; Umkehrungen vor dem Grundton; Stufendreiklänge; Dominantseptakkord mit Akkordsymbol, seine Umkehrungen für das Musische Gymnasium), Tonarten-Auswahl der Lehrkraft „bis n Vorzeichen“, Umstellung der Spielstände (Feinplan vom 27.11.2026) |
| 14 | Hören (Hörstufen, Paket `hoeren`, 10 Stufen) | Feinplan und Entscheidungen Sandra 04.12.2026, Abschnitt „Welle 14“ |
| danach |  dazu eine eigene Welle „Ganz- und Halbtonschritte vor Intervalle 3“ (Zeitpunkt offen) | Reihenfolge Sandra; Vorgaben im Abschnitt „Vorgaben für die nächsten Wellen“ (Sandra, 26.11.2026) |

Vor Welle 2 muss Welle 1 gemergt und `npm test` grün sein. Welle 2 kann mit
vier Agenten gleichzeitig laufen (am besten je ein Git-Worktree oder je ein
Branch `paket-b`, `paket-c`, …).

## So startest du eine Welle mit Claude Code

1. Repo auf dem Mac klonen und in Claude Code öffnen.
2. Den Prompt des Pakets (unten, Abschnitt „Prompt“) einfügen. Modell: Opus.
3. Für Welle 2 pro Paket eine eigene Session oder einen eigenen Agenten starten.
4. Nach jedem Paket: `npm test`, App im Browser prüfen, committen.

---

## Paket A: Module und Tests (Schritt 5 aus dem Gespräch)

**Stand.** Erledigt auf Branch `paket-a` (Testbefehl abweichend: `node --test "test/**/*.test.js"`).

**Ziel.** `index.html` in die Struktur aus ARCHITEKTUR.md aufteilen, ohne dass
sich das Verhalten der App ändert. Tests für das Notenmodell und den Fortschritt.

**Dateien.** `index.html`, `css/style.css`, `src/**`, `test/**`,
`package.json`, `README.md` (Abschnitt „Starten“ anpassen).

**Schritte.**

1. `package.json` anlegen mit `"type": "module"`, Skripten `test`
   (`node --test test/`) und `dev` (`python3 -m http.server 8080`). Keine
   Abhängigkeiten.
2. Styles nach `css/style.css` verschieben. Tokens unverändert lassen.
3. `src/music.js` aus dem Abschnitt „Musik-Modell“ des bisherigen Skripts
   bilden. Zusätzlich `transpose(n, steps, acc)` anlegen.
4. `src/staff.js` aus den SVG-Funktionen bilden. `noteSvg` um `opts.value`
   und `opts.stemless` erweitern, `restSvg`, `glyphSvg`, `staffSvg(..., opts)`
   mit `opts.keySig` und `opts.height` ergänzen. Glyphen in Noto Music:
   Violinschlüssel U+1D11E, Bassschlüssel U+1D122, ganze Note U+1D15D, halbe
   U+1D15E, viertel U+1D15F, achtel U+1D160, sechzehntel U+1D161, Pausen ganze
   U+1D13B, halbe U+1D13C, viertel U+1D13D, achtel U+1D13E, sechzehntel
   U+1D13F. Vor dem Einsatz im Browser prüfen, dass die Glyphen sichtbar sind.
5. `src/store.js`: Zustand `notenheld.v2`, Migration von `notenheld.v1`
   (Stufe `n` wird `noten-n`), Freischaltung je Paket, Tagesserie. Alle
   Funktionen nehmen den Zustand als Parameter und geben ihn zurück, nur
   `load()` und `save()` greifen auf `localStorage` zu.
6. `src/engine.js`: den Rundenablauf aus dem bisherigen „Üben“ herauslösen,
   so dass er mit jeder Stufe nach der Paket-Schnittstelle funktioniert.
7. `src/packs/noten.js`: die acht bestehenden Stufen als erstes Paket, mit
   `learn` (die bisherige Legende) und `blitz` (der bisherige Pool).
   `src/packs/index.js` exportiert `PACKS = [noten]`. Für die Pakete B bis D
   schon leere Platzhalter anlegen (`export default null`) und in `index.js`
   mit `.filter(Boolean)` einbinden, damit Welle 2 keine gemeinsame Datei
   ändern muss.
8. `src/views/*.js` und `src/app.js`: die bisherigen Render-Funktionen
   aufteilen. Startseite zeigt Pakete als Abschnitte mit ihren Stufen.
9. Tests: `test/music.test.js` (staffPos für E4/G2/C4 in beiden Schlüsseln,
   gName und helm für Fis, B, Es, c', C₁; midi für a' = 69; range),
   `test/store.test.js` (Freischaltung, Sterne, Migration, Tagesserie),
   `test/packs/noten.test.js` (nach den Regeln in ARCHITEKTUR.md).
10. `README.md`: „Starten“ auf `npm run dev` umstellen und erklären, warum
    `file://` nicht mehr reicht.

**Akzeptanz.** `npm test` grün. Alle fünf Tabs verhalten sich wie vorher
(Stufen, Klaviatur, Lernen mit „Alle Namen zeigen“, Blitz, Statistik,
Zurücksetzen). Fortschritt aus `notenheld.v1` erscheint nach dem Update
weiter. Keine Konsolenfehler.

**Prompt.**

```
Lies docs/ARCHITEKTUR.md und docs/PLAN.md, Paket A. Teile index.html nach
dieser Architektur in Module auf, ohne das Verhalten zu ändern. Lege
package.json, css/style.css, src/** und test/** an, schreibe die Tests aus
Paket A und bringe `npm test` zum Laufen. Prüfe die App danach im Browser
(npm run dev, alle fünf Tabs) und mache einen Commit auf Deutsch. Keine
npm-Abhängigkeiten, kein Build-Schritt. Erfinde keine Musiktheorie: wenn du
dir bei einem Fachbegriff unsicher bist, schreib das in den Commit-Text.
```

---

## Paket B: Offline und installierbar (Schritt 3)

**Ziel.** Die App läuft ohne Netz, lässt sich auf Handy und Tablet zum
Startbildschirm hinzufügen und sieht dort wie eine normale App aus.

**Dateien.** `manifest.webmanifest`, `sw.js`, `icons/**`, `fonts/**`,
`index.html` (nur `<head>`: Manifest-Link, Icons, Font-Einbindung,
Service-Worker-Registrierung), `css/style.css` (nur `@font-face`-Blöcke),
`README.md` (Abschnitt „Offline und Installation“), `THIRD_PARTY.md` (neu).

**Schritte.**

1. Schriften selbst hosten: Noto Music, Outfit (500, 700) und Nunito
   (400, 600, 700, 800) als woff2 nach `fonts/`, nur Latin-Subset. Quelle ist
   Google Fonts; die Lizenz ist die SIL Open Font License, die Lizenztexte in
   `fonts/` ablegen und in `THIRD_PARTY.md` nennen. Den Google-Fonts-Link
   aus `index.html` entfernen.
2. `manifest.webmanifest`: Name „Notenheld“, Kurzname „Notenheld“, Sprache
   `de`, `display: standalone`, `start_url: ./`, `scope: ./`, Hintergrund und
   Themenfarbe aus den Tokens, Icons 192 und 512 px (PNG, davon eines
   `maskable`) sowie ein SVG. Die PNGs aus dem SVG erzeugen (zum Beispiel mit
   Playwright-Screenshot), nicht von Hand malen.
3. `sw.js`: beim Installieren alle App-Dateien (HTML, CSS, JS, Schriften,
   Icons, Manifest) in einen versionierten Cache legen. Strategie: Cache
   zuerst, bei Fehlschlag Netz. Beim Aktivieren alte Caches löschen. Die
   Cache-Version steht als Konstante oben in `sw.js` und wird bei jedem
   Release erhöht.
4. Registrierung in `index.html` nur, wenn `navigator.serviceWorker`
   existiert und die Seite über `https` oder `localhost` läuft.
5. Apple: `apple-touch-icon` (180 px) und
   `apple-mobile-web-app-capable` setzen, damit iPhone und iPad die App ohne
   Browserleiste öffnen.
6. GitHub Pages liegt unter `/notenlernapp/`: alle Pfade relativ halten
   (`./`), nie mit `/` beginnen.

**Akzeptanz.** Lighthouse-Kategorie „PWA“ ohne Fehler (oder die
entsprechenden Prüfungen in Chrome DevTools, Application → Manifest und
Service Workers). Nach einmaligem Laden funktioniert die App im Flugmodus,
inklusive Schlüssel-Glyphen. Installation auf iOS und Android getestet oder
als „nicht getestet“ im Commit vermerkt.

**Prompt.**

```
Lies docs/ARCHITEKTUR.md und docs/PLAN.md, Paket B. Mache die App
offline-fähig und installierbar wie dort beschrieben. Fasse außerhalb der
Dateiliste von Paket B nichts an. Hoste die drei Schriften selbst und lege
die OFL-Lizenztexte ab. Prüfe im Browser, dass Schlüssel und Noten ohne
Netz erscheinen. Commit auf Deutsch.
```

---

## Paket C: Notenwerte und Pausen (Klasse 5/6)

**Ziel.** Paket `notenwerte` nach der Schnittstelle in ARCHITEKTUR.md.

**Dateien.** `src/packs/notenwerte.js`, `test/packs/notenwerte.test.js`,
`src/music.js` nur anhängend (zum Beispiel Dauer in Schlägen).

**Stufen.**

1. Notenwerte erkennen: ganze, halbe, viertel, achtel, sechzehntel Note.
   Eingabe `choices`.
2. Pausen erkennen: dieselben fünf Werte als Pausen.
3. Wie viele Schläge? Note oder Pause im 4/4-Takt, Antwort als Zahl (4, 2, 1,
   ½, ¼) über `choices`.
4. Punktierungen: punktierte halbe (3), punktierte viertel (1½), punktierte
   achtel (¾).
5. Takt füllen: ein 4/4-Takt mit einer Lücke, welche Note oder Pause fehlt?
   Drei bis vier Werte zur Auswahl.
6. Gemischt.

**Lerntafel.** Tabelle Notenwert, Pause, Schläge im 4/4, mit Glyphen.

**Hinweise.** Noten in der Zeile auf einer festen Höhe (zum Beispiel h' im
Violinschlüssel) zeichnen, damit nur der Wert zählt. Für Stufe 5 mehrere
Noten nebeneinander über `noteSvg` mit `opts.value` setzen; Achtelgruppen
dürfen einzeln mit Fähnchen gezeichnet werden, Balken sind nicht nötig.

**Prompt.**

```
Lies docs/ARCHITEKTUR.md und docs/PLAN.md, Paket C. Baue das Paket
„Notenwerte und Pausen“ mit sechs Stufen und Lerntafel in
src/packs/notenwerte.js, dazu test/packs/notenwerte.test.js. Fasse keine
anderen Dateien an, außer du hängst eine reine Funktion an src/music.js
an. Prüfe im Browser, dass die Glyphen sichtbar sind und alle sechs Stufen
spielbar sind. Commit auf Deutsch.
```

---

## Paket D: Intervalle und Tonarten (Klasse 7 bis 9)

**Ziel.** Paket `intervalle` nach der Schnittstelle in ARCHITEKTUR.md.

**Dateien.** `src/packs/intervalle.js`, `test/packs/intervalle.test.js`,
`src/music.js` nur anhängend (Intervallgröße, Tonart aus Vorzeichen).

**Stufen.**

1. Intervallzahl: zwei Stammtöne im Violinschlüssel, Antwort Prime bis
   Oktave (`choices`). Beide Noten werden nacheinander abgespielt.
2. Intervallzahl im Bassschlüssel.
3. Groß oder klein: Sekunde, Terz, Sexte, Septime mit Vorzeichen, Antwort
   zum Beispiel „große Terz“ (`choices` mit vier Optionen).
4. Rein, vermindert, übermäßig: Quarte, Quinte, Oktave.
5. Tonart lesen: Vorzeichen hinter dem Schlüssel (`staffSvg` mit
   `opts.keySig`), Antwort Dur-Tonart (`choices`). Reihenfolge der Kreuze:
   Fis Cis Gis Dis Ais Eis His; der Bs: B Es As Des Ges Ces Fes.
6. Parallele Molltonart zur gezeigten Dur-Tonart.

**Lerntafel.** Intervalle mit Halbtonzahl und Beispiel; Quintenzirkel als
Liste (Tonart, Anzahl Vorzeichen, parallele Molltonart).

**Hinweise.** Intervallgröße aus `dia` ableiten (Zahl) und aus `midi`
(Qualität). Nur Intervalle bis zur Oktave. In Stufe 3 und 4 die Qualität
über die Halbtonzahl bestimmen: große Terz 4, kleine Terz 3, reine Quinte
7, verminderte Quinte 6, übermäßige Quarte 6. Keine Doppelvorzeichen.

**Prompt.**

```
Lies docs/ARCHITEKTUR.md und docs/PLAN.md, Paket D. Baue das Paket
„Intervalle und Tonarten“ mit sechs Stufen und Lerntafel in
src/packs/intervalle.js, dazu test/packs/intervalle.test.js. Fasse keine
anderen Dateien an, außer du hängst reine Funktionen an src/music.js an.
Teste die Intervall- und Tonartberechnung gründlich (Tests mit bekannten
Beispielen wie c'–e' = große Terz, h–f' = verminderte Quinte, drei Kreuze
= A-Dur). Commit auf Deutsch.
```

---

## Paket E: Dreiklänge und Quintenzirkel (Klasse 9 bis 12)

**Ziel.** Paket `akkorde` nach der Schnittstelle in ARCHITEKTUR.md.

**Dateien.** `src/packs/akkorde.js`, `test/packs/akkorde.test.js`,
`src/music.js` nur anhängend (Dreiklang aufbauen, Umkehrung).

**Stufen.**

1. Dur oder Moll: Dreiklang in Grundstellung auf der Zeile, Antwort
   `choices` mit zwei Optionen, Akkord wird gleichzeitig abgespielt
   (`play` mit drei Noten).
2. Dur, Moll, vermindert, übermäßig.
3. Grundton bestimmen: Dreiklang in Grundstellung, Antwort Buchstabe
   (`letters`).
4. Umkehrungen: Grundstellung, Sextakkord, Quartsextakkord.
5. Quintenzirkel: Zu einer Tonart die Nachbarn (Quinte aufwärts, Quinte
   abwärts) oder die Anzahl der Vorzeichen.
6. Stufenakkorde in Dur: Welche Stufe (I bis VII) ist der gezeigte Akkord in
   der genannten Tonart? Nur leitereigene Dreiklänge.

**Lerntafel.** Dreiklangstypen mit Halbtonaufbau (Dur 4+3, Moll 3+4,
vermindert 3+3, übermäßig 4+4) und der Quintenzirkel als Ring aus Text.

**Hinweise.** Akkorde gleichzeitig abspielen braucht in `audio.js` die
Möglichkeit, mehrere Töne zur gleichen Zeit zu starten; falls Paket A das
nicht vorgesehen hat, in `play` ein Array mit `{ together: true }`
unterstützen und die Erweiterung in ARCHITEKTUR.md nachtragen.

**Prompt.**

```
Lies docs/ARCHITEKTUR.md und docs/PLAN.md, Paket E. Baue das Paket
„Dreiklänge und Quintenzirkel“ mit sechs Stufen und Lerntafel in
src/packs/akkorde.js, dazu test/packs/akkorde.test.js. Fasse keine anderen
Dateien an, außer du hängst reine Funktionen an src/music.js an oder
erweiterst src/audio.js um gleichzeitiges Abspielen. Tests mit bekannten
Beispielen (c-e-g = C-Dur, a-c-e = a-Moll, h-d-f = vermindert). Commit auf
Deutsch.
```

---

## Paket F: Integration und Veröffentlichung

**Ziel.** Welle 2 zusammenführen, die Startseite mit allen Paketen prüfen,
Screenshots, Release.

**Schritte.**

1. Branches von B bis E auf `main` mergen, `npm test` grün.
2. `src/packs/index.js` prüfen: alle vier Pakete erscheinen auf der
   Startseite in der Reihenfolge Noten lesen, Notenwerte, Intervalle,
   Dreiklänge.
3. Blitz: optional ein Paket-Wahlschalter, falls mehr als ein Paket `blitz`
   definiert.
4. Statistik: „schwache Noten“ um Fehler je Stufe ergänzen, damit auch die
   neuen Pakete auswertbar sind.
5. Screenshots je Tab in `docs/screens/` (Playwright, Handybreite 420 px,
   hell und dunkel).
6. Cache-Version in `sw.js` erhöhen, Versionsnummer in `manifest.webmanifest`
   und README nachziehen, Tag `v0.2.0` setzen, Push. GitHub Pages
   veröffentlicht automatisch.
7. Mit einem Kind testen (siehe Konzept) und Beobachtungen als Issues anlegen.

**Prompt.**

```
Lies docs/PLAN.md, Paket F. Merge die Branches der Pakete B bis E auf
main, bringe npm test zum Laufen, prüfe alle Tabs im Browser bei 420 px in
hell und dunkel und lege Screenshots in docs/screens/ ab. Erhöhe die
Cache-Version, setze Tag v0.2.0 und pushe. Berichte, was du nicht prüfen
konntest.
```

---

## Paket G: Noten-Heatmap und adaptive Auswahl

Vorbild: die Heatmap und der adaptive „Garage“-Modus von Times Tables Rock
Stars, übertragen auf Noten. Ausgangsstand `main` 907b017 (v0.2.0 + Doku).

**Ziel.** Die App merkt sich je Note, wie sicher und wie schnell sie sitzt,
zeigt das als farbige Notenzeile in der Statistik und stellt in den Runden
öfter die Noten, die noch nicht sitzen. Kein Server, keine neuen
Abhängigkeiten, Fortschritt bleibt in `notenheld.v2`.

**Ausgangslage im Code.**

- `store.recordAnswer(s, key, ok)` zählt je `statKey` schon `{ ok, bad }`.
- `engine.js` misst die Antwortzeit schon (`r.times`), speichert sie aber
  nicht dauerhaft.
- `level.question(prev)` wählt zufällig aus (`pick` in `packs/noten.js`) und
  kennt den Fortschritt nicht.
- Die Statistik zeigt nur die sechs Einträge mit den meisten Fehlern
  (`weakList`).

**Dateien.** `src/adapt.js` (neu), `test/adapt.test.js` (neu), `src/store.js`,
`src/engine.js`, `src/packs/noten.js`, `src/views/stats.js`,
`src/views/home.js` (Schritt 6), `src/staff.js` (nur neue Klasse `"warn"`),
`css/style.css`, `index.html` (nur Container `#sHeat`), `sw.js` (`adapt.js`
in `PRECACHE`, Cache erhöhen), `test/store.test.js`, `test/engine.test.js`,
`test/views/stats.test.js`, `test/packs/noten.test.js`, `docs/ARCHITEKTUR.md`,
`docs/PLAN.md`.

**Schritte.**

1. **Store erweitern, ohne neue Version.** `recordAnswer(s, key, ok, sec)`
   bekommt einen optionalen vierten Parameter. Ein Eintrag in `s.notes` wird
   zu `{ ok, bad, sec, timed, last }`: `sec` ist die Summe der Antwortzeiten
   richtiger Antworten in Sekunden, `timed` deren Anzahl, `last` der Tag
   (`today()`). Fehlende Felder in alten Daten gelten als 0 bzw. `null`;
   keine Migration nötig, `notenheld.v2` bleibt.
2. **Engine reicht Zeit und Fortschritt durch.** `countAnswer(s, q, ok, sec)`
   gibt die gemessene Zeit an `recordAnswer` weiter. Blitz zählt die Zeit
   nicht (dort spielt Tempo-Druck mit). `makeRound(level, count, ctx)` ruft
   `level.question(prev, ctx)` mit `ctx = { notes: s.notes }`. Pakete ohne
   zweiten Parameter laufen unverändert weiter.
3. **`src/adapt.js` (rein, ohne DOM).** `status(entry)`: `"neu"` (weniger als
   6 Antworten), `"unsicher"` (Trefferquote unter 70 %), `"langsam"`
   (Trefferquote ab 70 %, aber im Schnitt über 4 s), `"sicher"` (sonst). Die
   Grenzen 6 / 70 % / 4 s sind Startwerte zum Justieren nach dem Test mit
   Kindern, keine Forschungswerte; als Konstanten oben in der Datei.
   `weight(entry)`: neu 2, unsicher 4, langsam 2, sicher 1.
   `pickWeighted(items, keyOf, notes, prev, rand = Math.random)`: wählt mit
   Gewichten, nie dieselbe Aufgabe wie `prev`; mit Wahrscheinlichkeit 0,3
   gleichverteilt, damit gemischt bleibt und auch sichere Noten wiederkommen.
4. **Paket „Noten lesen“ nutzt die Auswahl.** `question(prev, ctx)` nimmt
   `pickWeighted`, wenn `ctx?.notes` da ist, sonst wie bisher `pick`. Andere
   Pakete können später folgen (ihre `statKey`s gibt es schon).
5. **Heatmap in der Statistik.** Neue Karte „Notenkarte“ oberhalb der
   schwachen Noten: je Schlüssel eine Notenzeile mit allen Stammtönen aus
   „Noten lesen“ (Violin c' bis a'', Bass E bis c'), zwei Zeilen je Schlüssel
   bei 420 px Breite. Notenkopf-Farbe nach `status`: sicher `"ok"`, langsam
   `"warn"` (Token `--gold`), unsicher `"bad"`, neu `"ghost"`. Nicht nur
   Farbe: unter jeder Note Name und Trefferquote in Prozent; Antippen zeigt
   z. B. „Fis (fis', Violin): 12 von 15 richtig, im Schnitt 2,1 s“. Darunter
   eine Legende mit den vier Zuständen. Vorzeichen-Noten (Stufe 7) als eigene
   kleine Liste darunter.
6. **Startseite.** Auf der Karte von „Noten lesen“ ein Hinweis „3 Noten sitzen
   noch nicht“, wenn es unsichere Noten gibt.
7. **Tests.** `test/adapt.test.js`: `status` für alle vier Fälle und
   Grenzwerte; `pickWeighted` mit festem `rand` (unsichere Note kommt öfter,
   `prev` nie doppelt, leere `notes` = gleichverteilt).
   `test/store.test.js`: alte Einträge ohne `sec` funktionieren; `sec` und
   `timed` zählen nur bei richtigen Antworten.
   `test/views/stats.test.js`: reine Funktion `heatRows(notes, clef)`.
8. **Doku.** `docs/ARCHITEKTUR.md`: zweiter Parameter `ctx` bei `question`,
   neues Modul `adapt.js`, Felder in `notes`.

**Akzeptanz.**

- `npm test` grün; alte Spielstände laden ohne Fehler.
- Nach einigen Runden mit absichtlichen Fehlern bei einer Note taucht diese
  Note in den nächsten Runden spürbar öfter auf.
- Notenkarte in hell und dunkel bei 420 px lesbar, ohne Konsolenfehler.
- Keine Änderung an Freischaltung, Sternen und XP.

**Nachtrag 19.11.2026 (Entscheidungen Sandra nach dem ersten Test).**
Antwortzeit zählt höchstens 10 s; „langsam“ erst ab 3 gemessenen richtigen
Antworten; Zustand, Trefferquote und Zeit in der Notenkarte nur aus den
letzten 12 Antworten (Gesamtzahlen bleiben in der Detailzeile). Neue Felder
`hist` und `hsec` in `notes`, weiter ohne Migration. Startwerte, nach dem
Test mit einem Kind justieren.

**Prompt (Claude Code, Opus).**

```
Read CLAUDE.md, docs/ARCHITEKTUR.md and docs/PLAN.md, then the section
"Paket G: Noten-Heatmap und adaptive Auswahl". Work on branch paket-g.
Start in plan mode: show me your plan and wait for my OK. Then implement
exactly the listed steps and files, no other files. Keep notenheld.v2
backward compatible (no migration). No npm dependencies, no build step.
Run npm test, check the stats tab and a few practice rounds in the browser
at 420 px in light and dark mode. UI text, comments and commit message in
German. Do not push.
```

---

## Paket „Tonleitern“ (Klasse 5–6), Stufen 1–6

Ausgangsstand: Branch `paket-tonleitern` von `main` be8996e (Paket G mit
Nachbesserung: Zeit-Deckel 10 s, „langsam“ ab 3 Zeiten, Fenster 12 Antworten,
Cache `notenheld-v0.2.0-5`). Grundlage: `claude/DIDAKTIK-intervalle-tonleitern.md`
(Projekt-Doc, 19.11.2026) und LehrplanPLUS Gymnasium Musik Kl. 5
(Dur-Tonleitern mit verschiedenen Grundtönen, Ganz- und Halbtonschritt).

**Ziel.** Neues Paket `tonleitern` nach der Schnittstelle in ARCHITEKTUR.md,
auf der Startseite zwischen „Notenwerte und Pausen“ und „Intervalle und
Tonarten“. Nur Dur, nur bis 4 Vorzeichen, keine Doppelvorzeichen, keine
Eis/His/Ces/Fes. Moll (Stufen 7–8: a e h d g c f, alle drei Formen) kommt in
einem späteren Paket und hängt hinten an (`tonleitern-7` ff.), damit keine
Migration nötig ist.

**Dateien.** `src/packs/tonleitern.js` (neu), `test/packs/tonleitern.test.js`
(neu), `src/packs/index.js` (Reihenfolge), `sw.js` (Datei in `PRECACHE`,
Cache `notenheld-v0.2.0-6`), `css/style.css` (nur neue Klassen über
vorhandene Tokens), `src/views/stats.js` + `css/style.css` (Schritt 0),
`docs/ARCHITEKTUR.md`, `docs/PLAN.md`, `README.md`/`CLAUDE.md` (Cache, Stand).
`src/music.js` nur anhängend, falls nötig (`majorScale` gibt es schon).
`engine.js` bleibt unverändert; `staff.js` bekommt nur die optionale Breite
`opts.width` in `staffSvg` (Schritt 2).

**Tonleitern im Paket.** Dur-Tonleiter aufwärts über eine Oktave, acht Noten
(`majorScale(tonic)` + Grundton eine Oktave höher), als Vorzeichen vor den
Noten (keine Vorzeichnung), außer in Stufe 6 nach der Antwort.
Tonarten: bis 2 Vorzeichen C G D F B; bis 4 dazu A E Es As.
Lage Violinschlüssel: Grundton c' bis a' (C D E F G A in Oktave 4: c'–c'' …
a'–a''; Es es'–es'', As as'–as''), B-Dur b–b'. Lage Bassschlüssel: C und D
in der kleinen Oktave (c–c', d–d'), E F G A B Es As in der großen Oktave
(E–e … B–b, Es–es, As–as). So braucht keine Tonleiter mehr als eine Hilfslinie.

**Schritte.**

0. **Notenkarte: „neu“ grau statt blau** (Sandra, 19.11.: ja). In
   `src/views/stats.js` `HEAT_CLS.neu` auf eine neue Klasse `"new"`;
   `css/style.css`: `.note.new .notehead` und Hals/Vorzeichen in
   `var(--muted)`, hell und dunkel. Legende der Notenkarte entsprechend.
   Die Klasse `ghost` (Lernen) bleibt blau. Test in `test/views/stats.test.js`
   anpassen.
1. **Gerüst.** `src/packs/tonleitern.js` mit `id: "tonleitern"`,
   `title: "Tonleitern"`, `subtitle: "Dur-Tonleitern bauen und lesen"`,
   `grade: "Klasse 5–6"`, `blitz: null`. In `packs/index.js` zwischen
   `notenwerte` und `intervalle`.
2. **Acht Noten in einer Zeile.** Hilfsfunktion `scaleSvg(notes, clef, opts)`
   im Paket: schwarze Notenköpfe ohne Hals (`noteSvg(..., { stemless: true })`),
   `staffSvg` bekommt `opts.width` (Standard 320); `scaleSvg` nutzt 368, Noten
   bei x = 84 + 36·i (bei 320 stießen in Bass-D-Dur h–cis' und Bass-E-Dur
   E–Fis Vorzeichen an den Kopf davor). Mit `keySig` (Stufe 6, Auflösung)
   beginnen die Noten bei x = 126, Abstand 30.
   Optionen: `mark: [i, i+1]` (zwei Nachbarnoten hervorgehoben, Klasse
   `mark` über `--accent`, dazu eine eckige Klammer unter beiden Noten, damit
   es nicht nur an der Farbe hängt), `gap: i` (statt der Note eine
   gestrichelte Lücke mit „?“ auf Höhe der Mittellinie), `cls: { i: "ok" }`
   (einzelne Note färben), `keySig`. Prüfen im Browser bei 420 px und bei
   320 px Breite: kein Vorzeichen berührt den Kopf davor, Klammer und Lücke
   lesbar; ausdrücklich prüfen: Bass D-Dur und E-Dur, B-Dur im Violinschlüssel
   (b und c' auf Hilfslinien), erstes ♭ direkt nach dem Schlüssel (b, es', Es).
   Die Breite in ARCHITEKTUR.md eintragen.
3. **Stufen** (alle mit `play` nach der Antwort: Stufe 1–2 die beiden
   markierten Töne, Stufe 3–6 die ganze Tonleiter als `{ note, beats: 0.5 }`,
   also 300 ms je Ton, die Engine wartet bis zum Ende):
   1. **Halbtöne in C-Dur.** C-Dur im Violin- (c'–c'') und Bassschlüssel
      (c–c'), zwei Nachbarnoten markiert. Frage „Ganzton oder Halbton?“,
      Knöpfe „Ganztonschritt“, „Halbtonschritt“. 14 Aufgaben. Hinweis:
      „In C-Dur liegen die Halbtonschritte zwischen e und f und zwischen h und
      c, also zwischen der 3. und 4. und der 7. und 8. Stufe. Auf der Klaviatur:
      Dort liegt keine schwarze Taste dazwischen.“ Halbtöne werden mit
      Wahrscheinlichkeit 0,4 gezogen (sonst kämen sie nur 2 von 7 Mal).
      Nur zwei Knöpfe: Ausnahme von „4 bis 6“, in ARCHITEKTUR.md eintragen
      (Raten reicht in etwa 5,5 % der Runden für 8 von 10).
   2. **Bauplan der Dur-Tonleiter.** Wie Stufe 1, aber G D F B (Violin), mit
      Vorzeichen. 28 Aufgaben. Hinweis: „Jede Dur-Tonleiter hat denselben
      Bauplan: Ganz – Ganz – Halb – Ganz – Ganz – Ganz – Halb. Die Halbtöne
      liegen immer zwischen der 3. und 4. und der 7. und 8. Stufe. Achte auf die
      Vorzeichen: In D-Dur ist e'–fis' ein Ganzton, fis'–g' ein Halbton.“ (Die
      Vierergruppen und der Begriff „Tetrachord“ stehen nur in der Lerntafel,
      siehe Feinschliff.)
   3. **Welcher Ton fehlt?** C G D F B, Violinschlüssel, eine Note (Stufe
      2–7) ist eine Lücke. Eingabe Namensraster (`input: "letters"`,
      `acc: true`), Antwort `{ letter, acc }`. 30 Aufgaben. Nach der Antwort
      `revealSvg`: Tonleiter vollständig, die eingesetzte Note gefärbt.
      Mit Klaviatur zählt die Tonklasse (wie in „Noten lesen“, Fis = Ges).
   4. **Welcher Ton fehlt? Bis 4 Vorzeichen.** Alle neun Tonarten, beide
      Schlüssel. 108 Aufgaben.
   5. **Welcher Ton passt nicht?** Tonleiter (bis 4 Vorzeichen, beide
      Schlüssel), bei genau einer Note (Stufe 2–7) ist das Vorzeichen um einen
      Halbton verschoben (das Vorzeichen fehlt oder es steht eines zu viel), nur übliche
      Vorzeichen (keine Eis/His/Ces/Fes), nur Vorzeichen der eigenen Sorte
      (Feinschliff: in Kreuz-Tonarten kein ♭, in Be-Tonarten kein ♯, C-Dur
      entfällt). Frage „Welcher Ton passt nicht in G-Dur?“ (Tonart in der Frage),
      Knöpfe: die sechs Namen der Noten 2–7, wie sie dastehen (`gName`,
      kurz, eine Reihe). `revealSvg`: richtige Tonleiter, berichtigte Note
      grün. Auflösung z. B. „In G-Dur heißt die 7. Stufe Fis, nicht F.“
      68 Aufgaben (34 je Schlüssel; vor dem Feinschliff 144). Im Code nicht das Wort „falsch“
      verwenden, auch nicht in Bezeichnern (Wortliste prüft den Code).
   6. **Tonleiter und Vorzeichen.** Tonleiter mit Vorzeichen vor den Noten
      (bis 4, beide Schlüssel). Frage „Welche Vorzeichen stehen vorne?“
      Knöpfe: Reihen in der Reihenfolge der Vorzeichnung, z. B. „Fis, Cis“,
      „Fis“, „Fis, Cis, Gis“, „B, Es“; „keine“ für C-Dur. Vier Knöpfe:
      richtig, ein Vorzeichen mehr, eins weniger, gleiche Zahl mit der anderen
      Sorte. Ränder: C-Dur „keine“, „Fis“, „B“, „Fis, Cis“; bei 4 Vorzeichen
      eins weniger, zwei weniger, andere Sorte. Hinweis enthält: „Der Grundton
      steht zweimal da, sein Vorzeichen zählt nur einmal.“ `revealSvg`: dieselbe Tonleiter mit
      Vorzeichnung hinter dem Schlüssel und ohne Vorzeichen vor den Noten.
      18 Aufgaben (9 Tonarten × 2 Schlüssel).
   statKeys: Stufe 1–2 „Halbton e–f“ / „Ganzton f–g“ bzw. mit Vorzeichen
   („Ganzton e–fis“), Stufe 3–4 „G-Dur, 7. Stufe (Lücke)“, Stufe 5
   „G-Dur, 7. Stufe (Suchen)“, Stufe 6 „Vorzeichen von G-Dur“.
   Jede Aufgabe setzt `display` und `reveal`, z. B. „Richtig wäre:
   Halbtonschritt (e'–f').“, „Richtig wäre: Fis (G-Dur, 7. Stufe).“,
   „Richtig wäre: Fis, Cis (D-Dur).“
4. **Lerntafeln.** „Bauplan Dur“ (`clef: "treble"` und Bass-Variante):
   C-Dur mit Klammern an den Halbtönen, darunter „Ganz Ganz Halb · Ganz ·
   Ganz Ganz Halb“, Satz zu den zwei gleich gebauten Vierergruppen (Tetrachorde)
   mit kurzer Erklärung des Begriffs.
   „Dur-Tonleitern bis 4 Vorzeichen“ (ohne Schlüssel): Tabelle Tonart, Töne,
   Vorzeichen, Reihenfolge wie im Quintenzirkel (C G D A E, F B Es As).
   Liedanfänge: nicht in diesem Paket (sie gehören zu den Intervall-Hörstufen
   und müssen vorher Lied für Lied geprüft werden).
5. **Tests** `test/packs/tonleitern.test.js`: Paket registriert und steht vor
   `intervalle`; sechs Stufen, IDs `tonleitern-1` … `-6`; jede Stufe ≥ 8
   Aufgaben, Zahlen festgehalten; jede gezeigte Tonleiter hat Halbtöne genau
   bei 3–4 und 7–8 (über `midi`); nur übliche Vorzeichen, kein Doppelvorzeichen;
   Lage innerhalb der festgelegten Bereiche; `check` nimmt die richtige und
   lehnt eine falsche Antwort ab (auch Klaviatur-Zahl); bei `choices` ist
   `answer` enthalten, Knöpfe eindeutig; Stufe 5: genau eine Note weicht ab
   und ist die Antwort; Stufe 6: Knopftexte stimmen mit der Vorzeichen-
   Reihenfolge Fis Cis Gis Dis / B Es As Des überein; nie dieselbe Aufgabe
   zweimal hintereinander; Wortliste (`texte.test.js`) bleibt grün.
   `test/sw.test.js` prüft `PRECACHE` automatisch.
6. **Doku.** ARCHITEKTUR.md: Paket in der Liste, `scaleSvg`, ggf.
   `staffSvg`-Breite. PLAN.md: dieser Abschnitt + Reihenfolge-Tabelle (Welle
   5). README/CLAUDE.md: Stand, Cache -6.

**Akzeptanz.**

- `npm test` grün (am Mac Ausgabe „ℹ pass …“).
- Browser 420 px hell und dunkel (zusätzlich 320 px): alle sechs Stufen eine
  Runde gespielt, acht Noten lesbar, nichts überlappt, keine Konsolenfehler,
  alter Spielstand lädt, Freischaltung (ab 8 Richtigen) wie bei den anderen
  Paketen.
- Knopf „Fis, Cis, Gis, Dis“ bricht bei 320 px nicht unschön um.
- Ton nach der Antwort: Tonleiter vollständig und sauber hintereinander.
- Keine Änderung an Sternen, XP und den anderen Paketen (außer Schritt 0).

**Entschieden (Sandra, 20.11.2026).** „Tetrachord“ kommt in die Lerntafel, als
„Vierergruppen (Tetrachorde)“ mit einem Satz zur Erklärung.

### Feinschliff Tonleitern (Branch `tonleitern-feinschliff`, von `main` 5a5f175)

1. Stufe 5: nur Vorzeichen der eigenen Sorte. Kreuz-Tonarten: ein ♯ fehlt oder
   steht zu viel auf einem Stammton; Be-Tonarten ebenso mit ♭; C-Dur entfällt
   (jedes Vorzeichen fiele dort sofort auf). `fitsKey(moved, fifths)`;
   68 Aufgaben statt 144.
2. Lerntafel „Bauplan Dur“: „Vierergruppen (Tetrachorde)“ und der Satz „Ein
   Tetrachord sind vier stufenweise aufeinanderfolgende Töne im Umfang einer
   Quarte – trotz des Namens kein Akkord.“
3. Auflösung Stufe 3 bis 5: Die Zeile bleibt schwarz (`q.keepRow`), nur die
   eingesetzte bzw. berichtigte Note ist grün, ihr Name steht grün unter der
   Zeile (`scaleSvg`, `opts.label`). Das Feedback darunter wird wie bisher grün
   bzw. rot. Andere Pakete unverändert.
4. Kopfzeile bei 320 px: Tonknopf wurde abgeschnitten; `.icon-btn { flex: none }`
   und engere Abstände unter 360 px.
5. Cache `notenheld-v0.2.0-7`.

## Paket „Intervalle 7–12“ (Klasse 5–6), Welle 6

**Abgelöst durch Welle 7** (unten, Sandra 20.11.2026): Die Stufen `intervalle-1` … `-12` gibt es nicht
mehr; Bauen, Fehler finden, zwei Denkschritte, `namesOnly` und die Lerntafel leben dort weiter. Der
Abschnitt bleibt als Protokoll stehen.

Ausgangsstand: Branch `paket-intervalle`, abgezweigt erst nach dem Commit von
`tonleitern-feinschliff` (Cache `notenheld-v0.2.0-7`, Engine-Option `keepRow`,
`label` in `scaleSvg`). Grundlage: `claude/DIDAKTIK-intervalle-tonleitern.md`,
LehrplanPLUS Gymnasium Musik Kl. 5 (Ganz-/Halbtonschritt, diatonische
Intervalle) und Kl. 6 (Intervalle bis zur Oktave rein/groß/klein, schriftlich
genau; übermäßig/vermindert nur MuG). Didaktik wie bei den Tonleitern: erst
die Stufen zählen, dann die Halbtöne; bauen; Fehler finden; Lerntafel als
Bauplan.

**Ziel.** Das Paket „Intervalle und Tonarten“ bekommt sechs neue Stufen,
hinten angehängt (`intervalle-7` … `-12`), kein Umbau von Spielständen.
Plan freigegeben von Sandra am 20.11.2026. Danach: Paket „Dreiklänge Schritt für Schritt“ (Kl. 6), zuletzt Hörstufen. In den
neuen Stufen nur rein, groß, klein (Sekunde bis Oktave, keine Prime), kein
vermindert/übermäßig, keine Doppelvorzeichen, keine Eis/His/Ces/Fes.
Hörstufen kommen in einem späteren Paket. Klassenangabe: „Klasse 5–9“.

**Zwei Denkschritte sichtbar (Stufen 8–12).** Jede Rückmeldung zeigt den Weg,
z. B. „e'–g': 3 Stufen → Terz · 3 Halbtöne → kleine Terz“.

**Freischaltung.** Neues Feld `requires: "<Stufen-ID>"` (`src/store.js`
`isUnlocked` + Hilfsfunktion `unlockedBy`, genutzt von `home.js` und
`practice.js`): 7 ← 1 · 8 ← 7 · 9 ← 8 · 10 ← 9 · 11 ← 10 · 12 ← 11.
Gesperrte Stufen zeigen „frei nach Stufe X“; die Ergebniskarte nennt die
richtige nächste Stufe (nach Stufe 1 auch Stufe 7). Unbekannte ID → gesperrt.

**Stufen.**

7. **Ganzton oder Halbton?** Zwei Noten im Sekundabstand aufwärts, Violin-
   und Bassschlüssel. Zwei Knöpfe, Halbtöne mit Wahrscheinlichkeit 0,5. Keine
   chromatischen Halbtöne (f–fis). Vorzeichen (Sandra, 20.11.): nur Stammtöne und Fis, Cis, B, Es (beide Noten).
8. **Groß, klein, rein.** Aufwärts, Violin- und Bassschlüssel, 11 Namen.
   Vier Knöpfe: vier in der Größenfolge aufeinanderfolgende Namen, die die
   richtige Antwort enthalten, Fensteranfang zufällig (wie `numberChoices`).
   Hinweis erklärt „rein“ (Quarte 5, Quinte 7, Oktave 12 Halbtöne).
9. **Intervalle abwärts.** Violinschlüssel, links die obere, rechts die
   untere Note, `play` obere zuerst. Knöpfe wie 8.
10. **Intervall bauen.** „Baue eine große Terz über e'.“ Links die gegebene
    Note, nach der Antwort rechts die gebaute (grün, mit Namen, `keepRow`).
    `input: "letters"`, `acc: true`, `namesOnly: true` (Schreibweise zählt:
    gis ≠ as; Klaviatur-Wahl ausgeblendet, `effectiveInput` mit drittem
    Parameter). Gegebene Note und Lösung Stammtöne oder übliche Vorzeichen,
    beide in c'–a''. Die reine Oktave bleibt drin (Sandra, 20.11.: als leichte Aufgabe).
11. **Intervall bauen abwärts.** „Baue eine kleine Terz unter g'.“ Sonst wie 10.
12. **Fehler finden.** Eine Mitschülerin hat gebaut: „große Terz über e'“ →
    e'–g'. Frage „Stimmt das?“ Knöpfe: „stimmt“, „falsche Zahl (Stufen)“,
    „ein Halbton zu viel“, „ein Halbton zu wenig“. Trainiert genau die zwei
    Denkschritte. Etwa ein Viertel der Aufgaben stimmt.

**Lerntafel neu: „So bestimmst du ein Intervall“.** 1. Stufen zählen (beide
Noten mit) → Zahl. 2. Halbtöne zählen → groß/klein bzw. rein. Beispiel e'–g'
mit Klammer, Tabelle der 11 Intervalle mit Halbtonzahl. Hinweis: Fis ist
nicht Ges – beim Bauen zählt der Buchstabe.

statKeys eigen (nicht mit tonleitern-1/2 vermischt): „Halbton e–f
(Sekunde)“, „große Terz“, „große Terz abwärts“, „große Terz bauen“,
„große Terz abwärts bauen“, „große Terz (Fehler)“.

**Dateien.** `src/packs/intervalle.js`, `test/packs/intervalle.test.js`,
`src/store.js` + Test, `src/views/home.js`, `src/views/practice.js` + Test,
`src/engine.js` + Test (`namesOnly`), `src/music.js` nur anhängend
(`lowerNote`), `sw.js` (Cache `notenheld-v0.2.0-8`), Doku (ARCHITEKTUR,
PLAN Welle 6, README/CLAUDE.md).

**Tests.** Neue Stufen 7–12 mit festgehaltenen Zahlen; Name passt zu Stufen
und Halbtönen (aus unterer/oberer Note berechnet); Richtung bei 9 und 11;
Bauaufgaben prüfen Buchstabe + Vorzeichen; Fehler-Aufgaben: genau die
genannte Fehlerart liegt vor; Knöpfe eindeutig, Antwort an jeder Stelle
möglich; `requires` inkl. alter Spielstände; Stufen 1–6 unverändert (76, 76,
147, 115, 30, 30); bisherige Sammeltests auf die neuen Formen angepasst.

**Umgesetzt (Branch `paket-intervalle`).** Aufgaben je Stufe: 7: 51 (Violin
und Bass), 8: 408, 9: 206, 10: 206, 11: 206, 12: 873 (206 „stimmt“, 452
„Zahl stimmt nicht“, 110 „ein Halbton zu viel“, 105 „ein Halbton zu wenig“;
ohne Intervalle, die ♯ und ♭ mischen, z. B. cis'–es' – Sandra, 20.11.2026;
Aufgaben, bei denen Zahl und Halbtöne zugleich abweichen, bleiben: zuerst
zählt die Zahl);
Stufen 1–6 unverändert (76, 76, 147, 115, 30, 30). Entscheidungen bei der
Umsetzung: Der Knopf heißt „Zahl stimmt nicht (Stufen)“ statt „falsche Zahl
(Stufen)“, weil die Wortliste (`test/texte.test.js`) „falsch“ im Code
verbietet. In Stufe 12 ist das gezeigte Intervall bei „Zahl stimmt nicht“
selbst rein, groß oder klein (Nachbarbuchstabe der richtigen Note); bei „ein
Halbton zu viel/zu wenig“ nennt die Rückmeldung nur die Halbtonzahl, nicht
„übermäßig“/„vermindert“, und die obere Note liegt immer über der unteren.
In Stufe 12 wird erst die Antwort gleich verteilt gezogen (also ein Viertel
„stimmt“), dann das Intervall, dann die Aufgabe. Stufe 8 nutzt die
statKeys von Stufe 3 („große Terz“), wie im Plan genannt. Lerntafel „So
bestimmst du ein Intervall“ steht als erste Tafel des Pakets (ohne
Schlüssel). Ergebniskarte: nach Stufe 1 der Knopf „Stufe 2“ und „Stufe 7
ist offen“, unter 8 Richtigen „Stufe 2 und 7 öffnen sich ab 8 Richtigen“;
nach Stufe 6 „Stufe 7 ist frei nach Stufe 1“. Cache `notenheld-v0.2.0-8`.

**Akzeptanz.** `npm test` grün; Browser 420 und 320 px, hell und dunkel:
jede neue Stufe eine Runde mit richtiger und falscher Antwort, nichts
überlappt, keine Konsolenfehler, Freischaltung richtig, alter Spielstand lädt.

## Welle 7: Intervalle neu (erst mit Hilfen, dann ohne)

Ausgangsstand: Branch `paket-intervalle` 74af595 (enthält auch `tonleitern-feinschliff`; seit 20.11.2026, 10:49 auf `main` und live, Cache `notenheld-v0.2.0-8`), Branch `intervalle-neu`. Plan „Paket Intervalle neu“ vom 20.11.2026 mit
den Entscheidungen von Sandra. Anlass: ihr Unterrichtsweg. Die Schülerinnen und Schüler rechnen zuerst
mit Klaviatur und Tabelle (Rahmenintervalle, Halbtonzahlen), danach ohne. Immer zuerst das
Rahmenintervall (die Zahl aus den Notenstufen), dann die Feinbestimmung (die Qualität aus den
Halbtönen). Vermindert und übermäßig gehören standardmäßig dazu (musisches Gymnasium). An den Stufen
stehen keine Jahrgangsstufen; die Lehrkraft entscheidet.

**Entscheidungen Sandra (20.11.2026).** Die Klaviatur der Hilfen markiert die beiden Töne der Aufgabe
(beim Bauen nur die gegebene Note). Liegt die Zahl daneben, zeigt die App die richtige Zahl und fragt
die Qualität trotzdem; die Aufgabe zählt als daneben. „Tonart aus den Vorzeichen“ und „Parallele
Molltonart“ wandern ins Paket „Tonleitern“ (Stufen 7 und 8, Fortschritt umbenannt). „Ganzton oder
Halbton?“ entfällt hier (steht in Tonleitern 1–2).

**Bausteine.**
- Hilfen (`level.helps: ["klaviatur", "tabelle"]`): aufklappbarer Bereich „Hilfen: Klaviatur und
  Tabelle“ (`<details>`) unter der Notenzeile, nur während der Runde und nur in Stufen mit Hilfen.
  Klaviatur über zwei Oktaven (Violinschlüssel c'–c''', Bassschlüssel C–c'), weiße Tasten mit
  Buchstaben, nicht anklickbar, eigener Bereich (nicht `#pPiano`), `pianoSvg` mit Parametern. Tabelle:
  Stufe 1 nur Rahmenintervalle (Prime 1 … Oktave 8 Notenstufen); Stufe 3 Rahmenintervall → Halbtöne
  (Sandra, 20.11.2026: Stufe 1 und 2 heißen „Intervall bestimmen“, Frage „Welches Intervall?“,
  Tabellenkopf „Stufen = Intervall“; „Rahmenintervall“ nur als Hilfsbegriff ab Stufe 3, wo Zahl und
  Feinbestimmung unterschieden werden)
  (Sandra, 20.11.2026: Prime selten – Gewicht 1/4 und höchstens einmal pro Runde, über ctx.round aus
  makeRound; Cache notenheld-v0.2.0-10, weil -9 lokal schon getestet wurde)
  für klein, rein, groß; Stufe 5 und 8 auch vermindert und übermäßig (v, k, r, g, ü mit Erklärung),
  aus `semitonesFor` berechnet. Satz: „Die Zahl kommt aus den Notenstufen, die Klaviatur brauchst du
  nur für die Halbtöne.“ (Stufe 1: „… Bei Stammtönen sind das auf der Klaviatur die weißen Tasten.“)
  Zu Beginn der Runde zugeklappt, danach bleibt der Bereich, wie du ihn gelassen hast.
- Zweischrittige Antwort (`q.steps`): erst acht Knöpfe Prime … Oktave (2 × 4, Ziffern 1–8), dann die
  zur richtigen Zahl passenden Intervalle aus der erlaubten Menge (1 bis 3 Knöpfe). Ein Ergebnis je
  Aufgabe. Rückmeldung wie bisher: „e'–g': 3 Stufen → Terz · 3 Halbtöne → kleine Terz“; nur die Zahl
  daneben: „Die Halbtöne stimmen, die Zahl nicht: …“. Gibt es zur Zahl nur ein Intervall (in Stufe 3
  und 4 Prime, Quarte, Quinte, Oktave; ab Stufe 5 nur die Oktave), bleibt der zweite Schritt als
  Bestätigung: „c'–g': 5 Stufen → Quinte. Die Quinte ist hier rein: 7 Halbtöne. Zähle nach.“ mit dem
  einen Knopf „reine Quinte“ (Prüfung 20.11.2026); nach falscher Zahl folgt dann die Auflösung
  („Richtig wäre: …“) statt „Die Halbtöne stimmen“.
- Erlaubt: rein, klein, groß (Prime bis Oktave) und ab Stufe 5 übermäßige Prime, übermäßige Sekunde,
  verminderte und übermäßige Quarte und Quinte, verminderte Septime. Oktave nur rein. Nicht dabei:
  verminderte Sekunde, verminderte/übermäßige Terz und Sexte, übermäßige Septime, verminderte Prime
  und Oktave. Keine Doppelvorzeichen, kein Eis/His/Ces/Fes. ♯ und ♭ dürfen gemischt vorkommen
  (es'–fis'); die Regel „kein ♯/♭-Gemisch“ gilt nur in „Fehler finden“.

**Stufen** (IDs `intervall-1` … `-10`, Paket-ID bleibt `intervalle`, Titel „Intervalle“, der Reihe nach frei):

| Stufe | Inhalt | Schlüssel | Hilfen | Aufgaben |
|---|---|---|---|---|
| 1 | Rahmenintervall, Stammtöne | Violin | ja | 76 |
| 2 | Rahmenintervall, Stammtöne | Violin, Bass | – | 152 |
| 3 | zweischrittig: rein, klein, groß | Violin | ja | 238 |
| 4 | dasselbe | Violin, Bass | – | 471 |
| 5 | zweischrittig mit vermindert/übermäßig | Violin | ja | 335 |
| 6 | dasselbe | Violin, Bass | – | 660 |
| 7 | abwärts, zweischrittig, alle erlaubten ohne Prime | Violin | – | 284 |
| 8 | Intervall bauen aufwärts (Namensraster), alle erlaubten ohne Prime | Violin | ja (gegebene Note markiert) | 284 |
| 9 | bauen auf- und abwärts gemischt | Violin | – | 568 |
| 10 | Fehler finden (rein/klein/groß und seit 20.11. auch ü2, v4, ü4, v5, ü5, v7 verlangt) | Violin | – | 1198 |

Auswahl: Stufe 1 und 2 erst die Zahl gleich wahrscheinlich, ab Stufe 3 erst das Intervall, Stufe 9 erst
die Richtung (je 0,5), Stufe 10 erst das Urteil (je ein Viertel).

**Spielstände.** Einmalige Umstellung in `src/store.js` (`migrateIntervalle`, Marker `"intervalle-neu"`
in `s.migrated`): `intervalle-5` → `tonleitern-7`, `intervalle-6` → `tonleitern-8`, die übrigen
`intervalle-*` entfallen, `current` wird angepasst; `notes` bleibt. Gespielte Stufen bleiben offen.
Cache `notenheld-v0.2.0-9`.

**Umgesetzt (Branch `intervalle-neu`).** Entscheidungen bei der Umsetzung: Stufe 2 nur Stammtöne (wie
Stufe 1, jetzt beide Schlüssel); in Stufe 3 und 4 gehört die reine Prime dazu (dann ein Knopf „reine
Prime“ im zweiten Schritt, ebenso „reine Quarte/Quinte/Oktave“); abwärts und beim Bauen keine Prime;
„Fehler finden“ verlangt weiter nur rein, klein, groß (eindeutige Urteile), die Rückmeldung benennt das
gezeigte Intervall jetzt auch, wenn es vermindert oder übermäßig ist; Lerntafel „Intervalle über c'/c“
mit 17 Intervallen (verminderte Quarte und Septime bräuchten über c Fes bzw. ein Doppel-Be, Beispiele
cis'–f' und cis'–b' im Text; steht ein ♯ vor der oberen Note von Prime oder Sekunde, ist das Paar
8 Einheiten breiter, die Beschriftung im Violinschlüssel bei 118); Quintenzirkel-Tafel mit nach „Tonleitern“; Paketangabe `grade` bleibt
„Klasse 5–9“ (wird nirgends angezeigt), „Tonleitern“ jetzt „Klasse 5–9“.

**Vorführung und gemeinsamer Baukasten (20.11.2026, nach Sandras Nachtrag 11:34–11:42).**
- Baukasten für alle Pakete (`docs/ARCHITEKTUR.md`, Abschnitt „Gemeinsamer Baukasten“): Tokens
  `--step1…` (violett, Schritt 1) und `--step2…` (grün, Schritt 2), hell und dunkel; `src/demo.js`
  (Vorführung: Zurück / Abspielen mit Pause, 1 s je Bild, hält am Ende / Weiter ›, Schritt-Marken, Zähler,
  Ergebniskarte, Ton je Bild); `src/grid.js` (Kästchentabelle); `pianoSvg` mit `counts`.
- Vorführung „So bestimmst du ein Intervall“: Frage → je Notenstufe ein Bild (Kreise 1, 2, 3 …, hohle violette
  Zwischenstufen, Klammer, Tabellenzeile violett) → je Halbton ein Bild (Taste grün mit Zahl, auch schwarze;
  am Ende „3 Halbtöne → kleine Terz“ bzw. „6 Halbtöne = rein 5 + 1 → übermäßige Quarte“, Kästchen grün) →
  Ergebnis „e'–g' = kleine Terz“ mit „3 Stufen“ / „3 Halbtöne“. Erste Lerntafel des Pakets mit fünf
  Beispielen (e'–g', c'–e', d'–fis', f'–h', d'–a') und „Vorführen“ in den Hilfen (Stufen 1, 3, 5, 8) für die
  aktuelle Aufgabe, erst nach der Antwort; die Runde wartet dann auf „Nächste Aufgabe“.
- Tabelle neu (statt v/k/r/g/ü): eine Zeile je Rahmenintervall „1 Prime“ … „8 Oktave“, Spalten klein | rein |
  groß in Kästchen, leere Stellen als blasser Punkt, „rein“ grau hinterlegt; darunter ab Stufe 5 „vermindert =
  1 Halbton weniger · übermäßig = 1 Halbton mehr“. Stufe 1 nur die Rahmenspalte, Stufe 3 ohne diese Zeile.
- Hilfen kompakt: Satz und „Vorführen“ in einer Zeile, Tabelle in zwei Hälften, nach dem Aufklappen werden
  die Antwortknöpfe ins Bild gescrollt; bis 380 px stehen die Hilfen unter den Antwortknöpfen.
- Stufe 10 (Sandra): auch ü2, v4, ü4, v5, ü5, v7 als Ziel. 1198 Aufgaben (277 „stimmt“, 630 „Zahl stimmt
  nicht“, 145 „ein Halbton zu viel“, 146 „zu wenig“; davon 325 mit vermindertem/übermäßigem Ziel).

Entscheidungen bei der Umsetzung: In Stufe 1 zeigt die Vorführung nur den ersten Schritt (die Stufe kennt noch
keine Halbtöne); bei der Prime gibt es ein Bild „0 Halbtöne, dieselbe Taste“. Die Klaviatur der Vorführung
beginnt beim C unter der unteren Note und hat eine Oktave, wenn sie reicht (größere Tasten bei 320 px).
Bei vermindert/übermäßig leuchtet das Bezugs-Kästchen grün umrandet und der passende Teil der Zeile darunter
grün (die Tabelle hat keine eigene v/ü-Spalte). „Vorführen“ ist vor der Antwort gesperrt, der Hinweis steht im
`title`. Bei „Zahl stimmt nicht“ ist das gezeigte Intervall weiter selbst rein, klein oder groß; übermäßige
Ziele haben nie „ein Halbton zu viel“, verminderte nie „zu wenig“ (bräuchten Doppelvorzeichen, Eis, His, Ces
oder Fes). Cache bleibt `notenheld-v0.2.0-9` (nie live), `src/demo.js` und `src/grid.js` stehen in `PRECACHE`.

**Nachtrag 20.11.2026 (Entscheidungen Sandra): Warten auf „Nächste Aufgabe“, „Weiter ›“.**
- Stufen mit Hilfen (Intervalle 1, 3, 5, 8) gehen nach der Antwort nicht mehr von selbst weiter: Unter den
  Antwortknöpfen erscheint „Nächste Aufgabe“ (`#pNext`, sichtbar ohne die Hilfen zu öffnen, bei 320 × 640 ohne
  Scrollen); Tippen, Enter oder Leertaste geht weiter, auch nach der zehnten Aufgabe (dann Ergebniskarte).
  „Vorführen“ bleibt während des Wartens frei. Stufen ohne Hilfen gehen wie bisher nach der Pause weiter.
- Vorführung: der Knopf „Nächster Schritt“ heißt jetzt „Weiter ›“ (kürzer, die drei Knöpfe stehen bei 320 px in
  einer Zeile); `aria-label` bleibt „Nächster Schritt“.

**Akzeptanz.** `npm test` grün; Browser 420 und 320 px, hell und dunkel: jede Stufe Hilfen auf und zu,
eine Aufgabe ganz richtig, eine mit danebenliegender Zahl und dann Qualität; Klaviatur markiert richtig,
nichts abgeschnitten oder überlappend, kein waagrechter Überlauf, keine Konsolenfehler; Tonleitern 7/8;
alter Spielstand mit `intervalle-1` … `-12` wird richtig umgestellt; Lerntafeln.

## Welle 8: Tonleitern gehirngerecht (erst mit Hilfen, dann ohne)

Ausgangsstand: `main` bd29c40 (Intervalle neu, live seit 20.11.2026, 14:22, Cache `notenheld-v0.2.0-10`),
Branch `tonleitern-neu`. Grundlage: KONZEPT-gehirngerecht (Sandra, 20.11.2026; Cowork-Ordner) und der
gemeinsame Baukasten aus Welle 7 (`--step1…`/`--step2…`, `src/demo.js`, `src/grid.js`, `pianoSvg` mit
`counts`, `level.helps`, `q.steps`, Warten auf „Nächste Aufgabe“). Musikalischer Inhalt der Stufen bleibt wie
in Welle 5 und im Feinschliff (nur Dur bis 4 Vorzeichen in den Tonleiter-Stufen, Tonarten bis 7 Vorzeichen,
keine Doppelvorzeichen, kein Eis/His/Ces/Fes in Tonleitern). Keine Jahrgangsstufen an den Stufen.

**Die zwei Denkschritte.**
- Tonleiter: Schritt 1 (violett) = **Bauplan**: Notenstufen 1–8 und Ganz – Ganz – Halb – Ganz – Ganz – Ganz – Halb;
  Schritt 2 (grün) = **Klaviatur**: Halbtöne zählen → Vorzeichen. Passt der Abstand nicht zum Bauplan, ändert
  sich immer die obere Note: Abstand zu klein → ♯, Abstand zu groß → ♭ (z. B. As-Dur: as–h sind 3 Halbtöne, der
  Bauplan will Ganz → b). Der Grundton (1. und 8. Stufe) steht von Anfang an mit seinem Vorzeichen da (B, Es, As).
- Tonart aus den Vorzeichen: Schritt 1 = das entscheidende Vorzeichen (letztes ♯ bzw. vorletztes ♭);
  Schritt 2 = Halbton höher (♯) bzw. ablesen (♭) → Tonart.
- Parallele Molltonart: Schritt 1 = eine Terz abwärts, also drei Notenstufen, der Dur-Grundton zählt als 1
  (wie die Zahlenkreise bei den Intervallen) → Stammton; Schritt 2 = drei Halbtöne abwärts (kleine Terz; gezählt
  werden die Tastenschritte) → Vorzeichen → Molltonart. Das ist derselbe Weg wie bei den Intervallen
  (Zahl → Qualität). Achtung H/B: Des-Dur → Stammton H → mit ♭ heißt er B → b-Moll.

**Stufen** (der Reihe nach frei; H = Hilfen, 2S = Antwort in zwei Schritten):

| Neu | Inhalt | Schlüssel | H | 2S | Herkunft |
|---|---|---|---|---|---|
| 1 | Ganz- oder Halbtonschritt? C-Dur | Violin, Bass | ja | – | alt 1 |
| 2 | Bauplan mit Vorzeichen, G D F B | Violin | ja | – | alt 2 |
| 3 | Ganz- oder Halbtonschritt, alle 9 Tonarten | Violin, Bass | – | – | neu |
| 4 | Welcher Ton fehlt? bis 2 Vorzeichen | Violin | ja | ja | alt 3 |
| 5 | Welcher Ton fehlt? bis 4 Vorzeichen (Namensraster wie bisher) | Violin, Bass | – | – | alt 4 |
| 6 | Welcher Ton passt nicht? (alle Violin-Aufgaben von alt 5) | Violin | ja | – | neu |
| 7 | Welcher Ton passt nicht? | Violin, Bass | – | – | alt 5 |
| 8 | Tonleiter und Vorzeichen (alle 9 Tonarten) | Violin | ja | – | neu |
| 9 | Tonleiter und Vorzeichen | Violin, Bass | – | – | alt 6 |
| 10 | Tonart aus den Vorzeichen (15 Tonarten) | Violin | ja | ja | neu |
| 11 | Tonart aus den Vorzeichen | Violin, Bass | – | – | alt 7 |
| 12 | Parallele Molltonart (15 Tonarten) | Violin | ja | ja | neu |
| 13 | Parallele Molltonart | Violin, Bass | – | – | alt 8 |

Moll-Tonleitern (natürlich, harmonisch, melodisch; nur a e h d g c f) folgen später als `tonleitern-14` ff.,
ebenfalls paarweise mit/ohne Hilfen.

**Zweischrittige Antworten (`q.steps`, nur Knöpfe; die Stufe hat dann `input: "choices"`).** Die Knöpfe
stehen in fester Reihenfolge (nicht gemischt). Texte nach Schritt 1 über `steps[0].ok` / `.bad`, dazu
`q.partial` („Der Ton stimmt, der Schritt nicht: …“). Schritt 1 daneben: richtigen Knopf zeigen, Schritt 2
trotzdem fragen, Aufgabe zählt als daneben (macht die Engine schon so, wie bei den Intervallen).
- Stufe 4 (Ton fehlt): Schritt 1 „Von der Note davor zur Lücke: Ganz- oder Halbtonschritt?“ (2 Knöpfe; die
  Stelle musst du selbst abzählen, die Bauplan-Leiste hebt sie vor der Antwort nicht hervor). Die Lücke liegt
  auf der 2. bis 7. Stufe, ein Halbtonschritt kommt also nur bei der 4. Stufe vor (5 von 30 Aufgaben): Aufgaben
  mit Halbtonschritt mit Gewicht etwa 1/3 ziehen (wie `pickStep`). Schritt 2 „Welcher Ton?“: die erlaubten
  Namen zum Stammton der Lücke in der Reihenfolge Stammton, ♯-Form, ♭-Form (`usualNote`, ohne
  Eis/His/Ces/Fes): D | Dis | Des, G | Gis | Ges, A | Ais | As, C | Cis, E | Es, F | Fis, H | B. Nachgerechnet
  für alle 30 Aufgaben: immer 2 oder 3 Knöpfe, die richtige Antwort ist dabei, keine zwei klingen gleich.
  Rückmeldung: „6.→7. Stufe: Ganztonschritt · e''–fis'': 2 Halbtöne → Fis“. statKey wie bisher („… (Lücke)“).
- Stufe 10 (Tonart): Schritt 1 „Welches Vorzeichen ist entscheidend?“: Knöpfe = die Vorzeichen der Vorzeichnung
  in ihrer Reihenfolge, bis 7: Fis Cis Gis Dis Ais Eis His bzw. B Es As Des Ges Ces Fes (eigene Listen mit 7
  Einträgen; `SHARP_ORDER`/`FLAT_ORDER` mit 4 bleiben). Eis, His, Ces und Fes sind hier richtig und nötig: das
  Verbot gilt nur für Töne in den Tonleitern bis 4 Vorzeichen. Ohne `cols` (kurze Texte: eine Reihe, bei 7
  Knöpfen 4 + 3; bei 320 px prüfen). Antwort: letztes ♯ bzw. vorletztes ♭. Bestätigungsschritt mit einem
  Knopf: C-Dur „keine Vorzeichen“, G-Dur „Fis“ (nur ein Kreuz), F-Dur „B“ mit `ok`-Text „Richtig: Hier steht nur ein Be. Ein
  einzelnes Be ist die Ausnahme, die Tonart merkst du dir.“ (nennt F-Dur nicht, seit 20.11.2026 nach der Prüfung) – der Knopf selbst nennt die Tonart nicht (sonst stünde die Antwort
  von Schritt 2 schon da). Schritt 2 „Welche Dur-Tonart?“ mit `keyChoices` wie bisher (nie zwei gleich
  klingende Tonarten). Rückmeldung: „Letztes Kreuz Dis · einen Halbton höher → E-Dur“ bzw. „Vorletztes Be Es →
  Es-Dur“. Nachgerechnet für alle 15 Tonarten (Eis → Fis-Dur, His → Cis-Dur, Ces → Ces-Dur).
- Stufe 12 (Moll): Schritt 1 „Terz abwärts vom Dur-Grundton: welcher Stammton?“ (3 Knöpfe in der Reihenfolge
  der Stammtöne: der richtige und seine beiden Nachbarn, z. B. G | A | H; der Dur-Grundton zählt als 1).
  Schritt 2 „Drei Halbtöne abwärts: welche Molltonart?“: alle Molltonarten der 15 Tonarten auf diesem Stammton:
  A: a-Moll | ais-Moll | as-Moll, H: h-Moll | b-Moll, C: c-Moll | cis-Moll, D: d-Moll | dis-Moll,
  E: e-Moll | es-Moll, F: f-Moll | fis-Moll, G: g-Moll | gis-Moll. Nachgerechnet: jeder Stammton hat 2 oder 3
  Varianten, die richtige ist immer dabei, Varianten desselben Stammtons klingen nie gleich; `minorChoices`
  wird hier nicht gebraucht. Rückmeldung: „Es-Dur: Terz abwärts → Stammton C · 3 Halbtöne → c-Moll“,
  bei Des-Dur „… → Stammton H · 3 Halbtöne → b-Moll (H mit ♭ heißt B)“.
- Stufen ohne Hilfen (5, 7, 9, 11, 13) bleiben einschrittig wie bisher; ihre Rückmeldung nennt trotzdem beide
  Denkschritte (11: „Letztes Kreuz Gis · einen Halbton höher → A-Dur“, 13: „Terz abwärts: 3 Halbtöne unter Es
  liegt c → c-Moll“), so bleibt der Weg sichtbar (KONZEPT: „Rückmeldung zeigt beide Schritte“).

**Hilfen (`level.helps`, aufklappbar, nur Stufen mit H).** Die Engine kennt nur `"klaviatur"` und `"tabelle"`
(`level.helpTable`, festes HTML je Stufe, wird nach der Antwort nicht neu gezeichnet). Dabei bleibt es:
keine neuen Hilfe-Arten, Bauplan-Leiste und Quintenzirkel sind die `helpTable` der Stufe. Vor der Antwort
wird in den Hilfen nichts hervorgehoben, was die Antwort zeigt; die Hervorhebung (Spalte violett, Treffer
grün) gibt es in der Vorführung nach der Antwort.
- `"klaviatur"`: zwei Oktaven wie bisher, Buchstaben auf den weißen Tasten. Einzige Ergänzung an der Engine
  (zusätzlich, andere Pakete unverändert): `q.helpFrom` (MIDI-Nummer des untersten C; ohne das Feld wie bisher
  `HELP_FROM[q.clef]`). Nötig, weil B-Dur im Violinschlüssel auf b beginnt (unter c') und D-Dur im
  Bassschlüssel bis d' reicht. Regel: das C auf oder unter dem Grundton. Markiert (`q.helpMarks`): Stufe 1
  und 2 die beiden Nachbarnoten (Entscheidung Sandra bei den Intervallen: die Klaviatur markiert die Töne der
  Aufgabe); 4, 6, 8 alle gezeigten Noten (in 4 die Lücke nicht, in 6 auch die unpassende Note, wie sie
  dasteht); 10 nichts (das letzte Kreuz verriete Schritt 1); 12 nur der Dur-Grundton (steht schon in der
  Frage), in der zweigestrichenen Oktave, damit drei Halbtöne darunter Platz haben.
- Bauplan-Leiste (`helpTable` der Stufen 1, 2, 4, 6, 8; `tileTable`): Kopf „1–2 … 7–8“, Zeile „Schritt“ mit
  G G H G G G H in Kästchen, die Halbton-Spalten (3–4, 7–8) grau hinterlegt (`family`). Ohne Hervorhebung in
  der Aufgabe: eine umrandete Spalte verriete in Stufe 1 und 2 die Antwort und in Stufe 4 den Schritt 1.
  Satz (`helpText`): „Der Bauplan gibt die Schritte vor, die Klaviatur zeigt, ob die Noten ihn erfüllen.“
- Quintenzirkel-Kästchen (`helpTable` der Stufe 10): eine Zeile je Anzahl Vorzeichen 0 … 7, Spalten
  „♯-Tonart | ♭-Tonart“, ohne Hervorhebung. Wie die Tabelle bei den Intervallen ist das eine Nachschlagehilfe;
  den Weg über das entscheidende Vorzeichen erzwingt Schritt 1.
- Stufe 12: nur Klaviatur und Satz, keine Tabelle. Eine Spalte „parallel Moll“ gäbe beide Schritte durch
  bloßes Ablesen vor; die Spalte steht in der Lerntafel „Quintenzirkel“ und auf der Ergebniskarte der Vorführung.
- „Vorführen“ wie bei den Intervallen: erst nach der Antwort; Stufen mit Hilfen warten ohnehin auf
  „Nächste Aufgabe“ (`waitsForNext`, auch ohne `level.demo`).

**Vorführungen (`src/demo.js`, Bilder rein im Paket, testbar).**
1. **„So baust du eine Dur-Tonleiter“** (erste Lerntafel, Beispiele C, G, F, D, B im Violinschlüssel; in den
   Hilfen der Stufen 4, 6, 8 für die Tonleiter der Aufgabe):
   Frage („G-Dur bauen: Grundton g'“) → Schritt 1 violett „1 · Bauplan“: je Bild eine Notenstufe als Stammton
   mit Zahlenkreis 1 … 8 (nur der Grundton auf der 1 und der 8 trägt sein Vorzeichen schon: b, es, as), Ton
   erklingt; danach ein Bild, in dem die Bauplan-Leiste G G H G G G H erscheint →
   Schritt 2 grün „2 · Klaviatur“: je Bild ein Schritt (7 Bilder), Tasten der beiden Töne grün, Halbtöne einzeln
   nummeriert, Bauplan-Kästchen des Schritts grün; passt es nicht, steht im Satz „e''–f'': 1 Halbton, der
   Bauplan will Ganz → f'' wird zu fis''“, die Note bekommt das ♯ (grün, Schritt 2; keine dritte Farbe), das Kästchen grün; ist der Abstand zu groß,
   heißt es „a'–h': 2 Halbtöne, der Bauplan will Halb → h' wird zu b'“ (in Es- und As-Dur auch „3 Halbtöne,
   der Bauplan will Ganz“);
   der folgende Schritt rechnet mit der berichtigten Note (fis''–g'': 1 Halbton = Halb ✓) → Ergebnis groß
   „G-Dur: g a h c d e fis g“ mit den Marken „Bauplan G G H G G G H“ / „1 Vorzeichen: Fis“.
   Bei C-Dur passt jeder Schritt („kein Vorzeichen nötig“). Etwa 1 + 8 + 1 + 7 + 1 = 18 Bilder.
   In Stufe 1 und 2 (Ganz/Halb mit Hilfen) dieselbe Vorführung verkürzt für das gefragte Notenpaar: Frage → Schritt 1 „welche
   Stufen? 3.→4.“ (Bauplan-Spalte violett) → Schritt 2 Halbtöne zählen → Ergebnis „e'–f' = Halbtonschritt“.
2. **„So findest du die Tonart“** (Lerntafel, Hilfen Stufe 10): Schritt 1: Vorzeichen nacheinander aufbauen
   (je Bild eins, nummeriert), das entscheidende violett umrandet; Schritt 2: Klaviatur, vom letzten ♯ einen
   Halbton höher (grün) bzw. vorletztes ♭ = Grundton → Ergebnis „3 ♯ → A-Dur“ mit Marken
   „letztes Kreuz Gis“ / „+1 Halbton → A“. Kurzfassung ohne zweiten Schritt für C-Dur („keine Vorzeichen →
   C-Dur“) und F-Dur („ein einzelnes Be → F-Dur“), wie `DEMO_STEP_ONLY` bei den Intervallen.
3. **„So findest du die parallele Molltonart“** (Lerntafel, Hilfen Stufe 12): Schritt 1: vom Dur-Grundton drei
   Notenstufen abwärts (Kreise 1, 2, 3; die 1 ist der Dur-Grundton); Schritt 2: drei Halbtöne abwärts auf der
   Klaviatur (Tasten 1, 2, 3 nach dem Grundton), der Stammton bekommt, wenn nötig, sein Vorzeichen (A-Dur:
   F → fis; Des-Dur: H → b) → Ergebnis „Es-Dur → c-Moll“ mit „3 Stufen“ / „3 Halbtöne“. Verweis auf die
   Intervalle: das ist eine kleine Terz. Ces-Dur beginnt auf der Taste H (im Satz erwähnen).

**Lerntafeln (Reihenfolge).** So baust du eine Dur-Tonleiter (Vorführung) · Bauplan Dur (Violin/Bass, wie
bisher, dazu die Bauplan-Leiste als Kästchentabelle) · Dur-Tonleitern bis 4 Vorzeichen · So findest du die
Tonart (Vorführung) · Quintenzirkel (wie bisher, darunter die Kästchentabelle) · So findest du die parallele
Molltonart (Vorführung).

**Spielstände.** Einmalige Umstellung `migrateTonleitern` in `src/store.js` (Marker `"tonleitern-neu"`,
frischer Stand trägt beide Marker): `tonleitern-1→1, 2→2, 3→4, 4→5, 5→7, 6→9, 7→11, 8→13`; `current`
entsprechend; `notes` bleiben; statKeys der alten Stufen bleiben gleich (Notenkarte unverändert), neue Stufen
benutzen dieselben statKey-Formen.
- Reihenfolge zwingend: erst `migrateIntervalle` (macht aus `intervalle-5/-6` die alten `tonleitern-7/-8`),
  dann `migrateTonleitern` (→ 11 und 13). Umgekehrt landete der Fortschritt auf „Welcher Ton passt nicht?“.
  In `load` beide immer aufrufen und danach einmal speichern (`const a = …, b = …; if (a || b) save`), nicht
  mit `||` verketten (sonst liefe die zweite beim ersten Laden nicht). Auch im v1-Zweig beide aufrufen.
- In einem Durchgang in ein neues `levels`-Objekt umschreiben (nicht nacheinander im selben Objekt:
  3→4 und danach 4→5 würde verketten); `mergeLevel` wie bei den Intervallen.
- Freischaltung: Gespielte Stufen bleiben offen (`isUnlocked`: `played > 0`). Die neuen Stufen 3, 6, 8, 10, 12
  öffnen sich wie üblich über die Stufe davor (`best ≥ 8`); `isUnlocked` öffnet eine Stufe nicht deshalb,
  weil die Folgestufe gespielt ist. Folgen, bewusst hingenommen (keine Änderung an `isUnlocked`, kein
  `requires`): (a) eine alte Stufe, die offen, aber noch nie gespielt war, ist erst wieder offen, wenn die
  neue Stufe davor mit 8 geschafft ist; (b) wer die Tonarten früher im Paket „Intervalle“ gespielt hat, ohne
  alt 6 zu schaffen, sieht 11 offen und 10 gesperrt (12 ist offen, sobald 11 `best ≥ 8` hat). Nichts
  Gespieltes wird gesperrt; „Alle Stufen freischalten“ bleibt. Beide Fälle als Test festhalten.
- Tests anpassen: `test/store.test.js` (die Tests zu `migrateIntervalle` rufen die Funktion einzeln auf und
  bleiben; neu: beide nacheinander über `load`), `test/engine.test.js` (Liste der `keepRow`-Stufen: jetzt
  `tonleitern-4` bis `-7`), `test/packs/tonleitern.test.js` (13 IDs).
- Cache `notenheld-v0.2.0-11`.

**Schritte (je eigener Opus-Agent, danach Prüfung Fable).**
0. Stufen umbauen + Spielstand-Umstellung + Tests (Zahlen der Aufgaben festhalten, Halbtöne 3–4/7–8, keine
   unerlaubten Namen, `q.steps`-Antworten eindeutig, Umstellung alt → neu, auch mit vorher umgestellten
   Intervall-Spielständen).
1. Hilfen: Bauplan-Leiste, Quintenzirkel-Kästchen, Klaviatur je Stufe (`q.helpFrom`, Test: jede markierte
   Note liegt auf der gezeigten Klaviatur, für alle Aufgaben der Stufen mit Hilfen); Warten auf „Nächste
   Aufgabe“.
2. Vorführungen 1–3 + Lerntafeln; Ton je Bild über `audio.js`; Tests der reinen Bilderfolgen (Anzahl Bilder,
   jede Korrektur musikalisch richtig, für alle 9 Tonarten × beide Schlüssel nachgerechnet).
3. Doku: ARCHITEKTUR (`q.helpFrom`, Hilfen der Tonleitern), PLAN (dieser Abschnitt, „Umgesetzt“), README, CLAUDE.md
   (Stand, Cache -11).

**Akzeptanz.** `npm test` grün (am Mac „ℹ pass …“); Browser 420 und 320 px, hell und dunkel: jede Stufe eine
Runde, Hilfen auf/zu, je eine Aufgabe ganz richtig und eine mit danebenliegendem Schritt 1; alle drei
Vorführungen bis zum Ergebnis, Bildzähler und Knöpfe in einer Zeile bei 320 px; nichts überlappt, kein
waagrechter Überlauf, keine Konsolenfehler; alter Spielstand (Tonleitern 1–8 und alte Intervalle) wird richtig
umgestellt; andere Pakete unverändert. UI-Texte: Anrede „du“, sachlich; `test/texte.test.js` prüft den ganzen
Code in `src/` ohne Kommentare, auch Bezeichner: kein „falsch“, kein „Fehler!“ (stattdessen „daneben“, „passt
nicht“, „Richtig wäre: …“).

**Entscheidungen (ohne Rückfrage, Sandra 14:27: ohne Rückfragen bauen).**
- 13 Stufen, nicht 11. Sandras Regel heißt „neuer Inhalt mit Hilfen, die nächste Stufe festigt ihn ohne“. Ohne
  Stufe 3 gäbe es Ganz-/Halbtonschritte nur mit Hilfen, ohne Stufe 8 „Tonleiter und Vorzeichen“ nur ohne.
  Stufe 3 bringt außerdem Neues (A-, E-, Es-, As-Dur und den Bassschlüssel bei den Schritten). Die Stufen mit
  Hilfen sind kurz (nur Violinschlüssel); „Alle Stufen freischalten“ bleibt für Lehrkräfte.
- Stufe 4 zweischrittig mit Knöpfen (erst Ganz/Halb, dann der Name aus 2–3 Knöpfen), Stufe 5 offen über das
  Namensraster wie bisher (freies Abrufen ist die schwerere Form; Spielstand und statKeys bleiben).
- Stufe 6 = alle Violin-Aufgaben von alt 5, Stufe 8 = alle 9 Tonarten im Violinschlüssel (derselbe Inhalt wie
  die Stufe danach, nur ohne Bassschlüssel).
- Hilfen heben vor der Antwort nichts hervor, was die Antwort zeigt; Stufe 12 ohne Tabelle (siehe „Hilfen“).
- Einzige Ergänzung an der Engine: `q.helpFrom`. Keine neuen Hilfe-Arten, kein Neuzeichnen der Hilfen nach der
  Antwort, keine Änderung an `isUnlocked`.

**Prüfung (Fable, 20.11.2026).** Musiktheorie, Engine, Spielstände und Didaktik gegen Code und
KONZEPT-gehirngerecht geprüft; die Auswahlsätze der Stufen 4, 10 und 12 für jede Tonart nachgerechnet.
Geändert: (1) Bauplan-Leiste ohne umrandete Spalte in der Aufgabe (verriet in Stufe 1/2 die Antwort, in
Stufe 4 den Schritt 1); (2) F-Dur-Knopf in Stufe 10 nennt die Tonart nicht mehr, G-Dur als weiterer
Ein-Knopf-Fall, Vorzeichenlisten bis 7 (Eis/His/Ces/Fes dort erlaubt); (3) Stufe 12: „Stammton“ statt
„Buchstabe“, Zählweise der Terz klargestellt, H/B-Fall Des-Dur → b-Moll, feste Variantenlisten, kein
Rückgriff auf `minorChoices`, keine Moll-Spalte in den Hilfen; (4) Hilfen mit den vorhandenen Arten
`klaviatur`/`tabelle` statt neuer Arten, Klaviatur zwei Oktaven mit `q.helpFrom` statt „Oktave + Quinte“
(B-Dur im Violin- und D-Dur im Bassschlüssel lägen sonst neben der Klaviatur), keine Hervorhebung nach der
Antwort in den Hilfen (die Engine zeichnet sie nicht neu); (5) Vorführung 1: Grundton mit eigenem Vorzeichen,
Regel „zu klein → ♯, zu groß → ♭“ mit den 3-Halbton-Fällen in Es- und As-Dur, Berichtigung in Grün statt
Akzentfarbe, Kurzfassung nur für Stufe 1 und 2 (Stufe 2 stand doppelt, Stufe 3 hat keine Hilfen); (6)
Spielstände: Reihenfolge und Aufruf in `load`, Umschreiben in einem Durchgang, falsche Annahme zur
Freischaltung berichtigt, anzupassende Tests benannt; (7) Stufe 4: Halbtonschritt nur bei der 4. Stufe,
deshalb gewichtet ziehen; (8) Rückmeldung der Stufen ohne Hilfen nennt beide Denkschritte.

**Umgesetzt (Branch `tonleitern-neu`).** Aufgaben je Stufe: 1: 14, 2: 28, 3: 126, 4: 30, 5: 108, 6: 34, 7: 68,
8: 9, 9: 18, 10: 15, 11: 30, 12: 15, 13: 30. Stufen mit Hilfen (1, 2, 4, 6, 8, 10, 12) warten auf „Nächste
Aufgabe“ und haben „Vorführen“ (erst nach der Antwort). Engine: nur `q.helpFrom` (`helpFrom(q)`, optional).
`staff.js`: `keySigPos` (Lage der Vorzeichen; `keySigSvg` unverändert). `store.js`: `migrateTonleitern`,
`migrateAll`. Cache `notenheld-v0.2.0-11`.

Entscheidungen bei der Umsetzung (ohne Rückfrage, Sandra 14:27):
- Stufe 4: „Gewicht etwa 1/3“ als Wahrscheinlichkeit 1/3 für einen Halbtonschritt (`GAP_HALF_P`, wie `pickStep`);
  ein Gewicht 1/3 je Aufgabe hätte die 5 Halbton-Aufgaben noch seltener gemacht (6 % statt 17 %).
- Stufe 12, Schritt 1: drei aufeinanderfolgende Stammtöne in ihrer Reihenfolge, der Anfang zufällig (G | A | H,
  H | C | D, A | H | C …). Mit „der richtige und seine beiden Nachbarn“ stünde die Antwort immer in der Mitte.
  Die Frage nennt die Dur-Tonart („Parallele Molltonart zu Es-Dur. Terz abwärts vom Dur-Grundton: welcher
  Stammton?“), die Zeile zeigt wie in Stufe 13 die Vorzeichnung. Text nach Schritt 1: „Richtig: Es (1), D (2),
  C (3) → Stammton C.“
- Stufe 10, Schritt 2: die vier Tonarten aus `keyChoices` (nie zwei gleich klingende) in fester Reihenfolge nach
  dem Quintenzirkel von ♭ nach ♯ (`keyChoicesFixed`). Aufforderung: „Einen Halbton über Dis: welche
  Dur-Tonart?“ bzw. „Das vorletzte Be ist der Grundton: welche Dur-Tonart?“ (nennt den Weg, nicht die Tonart).
  Ein-Knopf-Fälle: C „Richtig: Hier steht kein Vorzeichen.“, G „Richtig: Fis ist das einzige Kreuz, also das
  letzte.“, F wie im Plan.
- Quintenzirkel-Kästchen (Hilfe Stufe 10, Lerntafel): im Kästchen nur der Grundton (C, G … Ces), Kopf „Anzahl |
  ♯-Tonart | ♭-Tonart“, darunter „Alle hier sind Dur-Tonarten: 3 ♯ → A-Dur, 3 ♭ → Es-Dur.“ Mit „-Dur“ war die
  Tabelle bei 420 px breiter als die Hilfen. Die Lerntafel „Quintenzirkel“ behält ihre Tabelle mit Moll.
- Bauplan-Leiste: darunter „G = Ganztonschritt (2 Halbtöne) · H = Halbtonschritt (1 Halbton)“, weil G und H
  sonst wie Notennamen gelesen werden könnten.
- Titel: Stufen ohne Hilfen heißen „… ohne Hilfen“ (wie bei den Intervallen), die Untertitel nennen „mit Hilfen“
  bzw. „zwei Schritte“. Stufe 3 heißt „Ganz- und Halbtonschritte ohne Hilfen“.
- Rückmeldungen mit beiden Denkschritten: Stufe 5 „Fis (G-Dur) · 6.→7. Stufe: Ganztonschritt · e''–fis'':
  2 Halbtöne → Fis“; Stufe 6 und 7 nennen den Schritt von der Note davor (er passt nie zum Bauplan, getestet):
  „F passt nicht in G-Dur: 6.→7. Stufe: e''–f'': 1 Halbton, der Bauplan will Ganz → Fis.“; Stufe 8 und 9
  „Fis, Cis (D-Dur): der Bauplan G G H G G G H braucht Fis und Cis“; Stufe 11 Auflösung „Drei Kreuze stehen für
  A-Dur (letztes Kreuz Gis · einen Halbton höher → A-Dur).“; Stufe 13 „Die parallele Molltonart zu Es-Dur ist
  c-Moll (Terz abwärts: 3 Halbtöne unter Es liegt c).“
- Vorführung 1: Im Schritt 1 ist die jeweils neue Stufe violett. Die Klaviatur zählt bis zur berichtigten Note
  (e''–fis'': f'' = 1, fis'' = 2), die Zeile „Halbtöne“ der Bauplan-Leiste zeigt den Abstand nach der
  Berichtigung (also den Bauplan-Wert); der gemessene Abstand steht im Satz. Der geprüfte Schritt hat eine grüne
  Klammer. Ohne Vorzeichen: „kein Vorzeichen nötig“ als zweite Marke. Klaviatur ab dem C auf oder unter dem
  Grundton, eine Oktave, wenn sie reicht.
- Vorführung 2: Vorzeichen im Abstand 22 statt 12 (Platz für die Zahlenkreise), Klaviatur eine Oktave ab c'
  (Taste nach dem Klang; „Eis liegt auf der Taste F“, „His … C“, „Ces … H“ im Satz). Marken „1 · Entscheidendes
  Vorzeichen“ / „2 · Klaviatur“, Kurzfassung (C, F) „Vorzeichen lesen“.
- Vorführung 3: Noten ohne Vorzeichnung, der Dur-Grundton mit seinem Vorzeichen; die Moll-Note bekommt im
  dritten Halbton-Bild ihr Vorzeichen in Grün; Satz endet mit „Das ist eine kleine Terz.“ Marken „1 · Terz
  abwärts: 3 Stufen“ / „2 · 3 Halbtöne abwärts“.
- Lerntafel-Beispiele: Tonleiter C, G, F, D, B; Tonart 3 ♯, 3 ♭, 7 ♯, 1 ♭, keine; Moll zu Es-, C-, A-, Des-,
  Ces-Dur. Die Tafeln tragen `data-tl-board` statt `data-demo-board`: die Intervall-Tafel sucht das erste
  `[data-demo-board]` im ganzen Lernbereich, und „Tonleitern“ steht davor.
- Vorführung bis 380 px: Knöpfe und Bildzähler in einer Zeile (kleinere Abstände und Schrift, gilt auch für die
  Intervall-Vorführung; nur Darstellung). Bauplan-Leiste bis 380 px mit Kästchen 21 px.
- Offen für Sandra: Die Überschrift der Hilfen heißt fest „Hilfen: Klaviatur und Tabelle“ (`index.html`), auch in
  Stufe 12, die nur die Klaviatur hat. Eine Änderung bräuchte ein neues Feld an der Engine (bewusst nicht gemacht).
  Erledigt in der Prüfung der Umsetzung (siehe unten).

Prüfung im Browser (20.11.2026, Headless Chrome 153 über Playwright im Container, nicht am Mac; `python3 -m
http.server 8080`, Service Worker beim Prüfen gesperrt): 420 und 320 px, hell und dunkel: alle 13 Stufen je eine
Runde (eine Aufgabe absichtlich daneben, in den Stufen 4, 10 und 12 mit danebenliegendem Schritt 1 und „Der Ton
stimmt …“ bzw. „Die Tonart/Molltonart stimmt …“, sonst ganz richtig), Hilfen auf/zu, in den Stufen mit Hilfen
„Vorführen“ bis zum Ergebnis, „Nächste Aufgabe“ bis zur Ergebniskarte; alle Lerntafel-Vorführungen (15 Beispiele)
bis zum letzten Bild, Bildzähler und Knöpfe bei 320 px in einer Zeile; kein waagrechter Überlauf, keine
Konsolenfehler. Alter Spielstand (tonleitern-1 … -6, intervalle-3/-5/-6, ohne Marker) wird zu 1, 2, 4, 5, 7, 9,
11, 13 umgestellt, `current` tonleitern-6 → -9, intervalle-3 entfällt. „Noten lesen“ Stufe 1 und „Intervalle“
Stufe 1 starten und zeigen Zeile und Knöpfe wie bisher. Am iPhone/Mac noch nicht geprüft.

**Prüfung der Umsetzung (Fable, 20.11.2026).** `git diff bd29c40..HEAD` geprüft. Musiktheorie mit einem eigenen
Skript nachgerechnet (eigene Tabellen der 9 Tonleitern und 15 Tonarten, ohne `music.js` und ohne die
vorhandenen Tests): alle 525 Aufgaben der 13 Stufen (Antwort, Knöpfe, Rückmeldungen, Vorzeichen im Bild,
markierte Tasten), die Auswahlsätze der Stufen 4, 10 und 12 für jede Tonart, die Tonleiter-Vorführung für
9 Tonarten × 2 Schlüssel (je 18 Bilder, jede Berichtigung, die 3-Halbton-Fälle in Es- und As-Dur), die
Kurzfassung für alle 42 Notenpaare der Stufen 1 und 2, die Tonart-Vorführung für 15 Tonarten × 2 Schlüssel und
die Moll-Vorführung für 15 Tonarten: rund 990 000 Einzelprüfungen, keine Abweichung (Gegenprobe: fünf absichtlich
eingebaute Abweichungen wurden alle gefunden). Vor der Antwort verrät nichts die Lösung (Hilfen ohne
Hervorhebung, „Vorführen“ gesperrt, Stufe 10 ohne markierte Taste, Stufe 12 nur der Dur-Grundton). Spielstände:
alter Stand ohne Marker, Stand nach Welle 7, frischer Stand, v1 und Stand mit beiden Markern über `load`
nachgestellt: richtig, ein Speichern, beim zweiten Laden keine Änderung. Andere Pakete: Stufen und Lerntafeln
von „Noten lesen“, „Notenwerte“, „Intervalle“ und „Dreiklänge“ sind gegenüber bd29c40 gleich, `keySigSvg` und
`helpsHtml` liefern für sie dasselbe wie vorher; die Änderung an `.demo-controls` bis 380 px betrifft auch die
Intervall-Vorführung (nur Darstellung). Farben nur über Tokens, Wortliste eingehalten, Cache `-11`, keine neuen
Dateien für PRECACHE.
- Geändert: Die Überschrift der Hilfen richtet sich jetzt nach der Stufe (`helpsTitle(level)` in `engine.js`,
  `ui.helpsTitle`, optional `level.helpsTitle`): Stufe 12 zeigt „Hilfen: Klaviatur“, alle anderen Stufen mit
  Hilfen wie bisher „Hilfen: Klaviatur und Tabelle“ (Test in `test/engine.test.js`). Der offene Punkt oben ist
  damit erledigt.
- Im Browser (Headless Chromium über Playwright im Container, 320 px, hell und dunkel): Stufen 4, 10 und 12 je
  eine Aufgabe mit Hilfen und „Vorführen“ bis zum Ergebnis, Lerntafel-Vorführung B-Dur; kein waagrechter
  Überlauf, Knöpfe und Bildzähler in einer Zeile, keine Konsolenfehler. Am iPhone/Mac weiterhin nicht geprüft.
- Nach der Prüfung behoben: Der Text nach Schritt 1 bei einem einzelnen Be nennt „F-Dur“ nicht mehr (sonst stünde
  die Antwort von Schritt 2 schon da). Offen für Sandra: Das Quintenzirkel-Kästchen
  in den Hilfen der Stufe 10 erlaubt, Schritt 2 nachzuschlagen (als Nachschlagehilfe gewollt).

## Welle 9: Notenwerte gehirngerecht (erst mit Hilfen, dann ohne)

Ausgangsstand: `main` 0cbe835 (Tonleitern gehirngerecht, gepusht 20.11.2026, 15:43, Cache `notenheld-v0.2.0-11`),
Branch `notenwerte-neu`. Grundlage: KONZEPT-gehirngerecht (Sandra, 20.11.2026; Cowork-Ordner) und der gemeinsame
Baukasten aus Welle 7/8 (`--step1…`/`--step2…`, `src/demo.js`, `src/grid.js`, `level.helps`, `level.helpTable`,
`level.helpsTitle`, `q.steps`, Warten auf „Nächste Aufgabe“). Musikalischer Inhalt bleibt wie in Paket C: fünf
Notenwerte und Pausen (ganze bis Sechzehntel), Punktierung nur bei halber, Viertel und Achtel (Noten, keine
punktierten Pausen), 4/4-Takt, die 25 festen Takte `BARS`. Alle Noten auf h' im Violinschlüssel. Keine
Jahrgangsstufen an den Stufen.

**Die zwei Denkschritte** (Farbe nach Reihenfolge: Schritt 1 violett, Schritt 2 grün).
- Notenwert: Schritt 1 = **Kopf** (hohl oder schwarz); Schritt 2 = **Hals und Fähnchen** (hohl: ohne Hals → ganze,
  mit Hals → halbe; schwarz: kein Fähnchen → Viertel, eins → Achtel, zwei → Sechzehntel).
- Dauer: Schritt 1 = **Notenwert erkennen** (bei punktierten Noten: der Wert vor dem Punkt); Schritt 2 =
  **Schläge**: aus der Notenwert-Pyramide ablesen, beim Punkt die Hälfte dazu (1 + ½ = 1½).
- Takt füllen: Schritt 1 = **Zählen**: die Werte im Takt der Reihe nach zusammenzählen (die Lücke überspringen),
  dann was bis 4 fehlt; Schritt 2 = **Wert wählen**: welche Note bzw. Pause dauert genau so lang. Hier steht das
  Zählen vorn, weil man vom Takt zur Lücke geht (KONZEPT: „Takt mit mitlaufenden Zählzeiten füllen“).
- Abweichung von der Tabelle im KONZEPT (dort für das ganze Paket: Schritt 1 Notenwert erkennen, Schritt 2 Schläge
  zählen/addieren): Genau so sind die Stufen 4 und 6 gebaut. Stufe 1 kennt noch keine Schläge und teilt deshalb
  das Erkennen in Kopf → Hals/Fähnchen; in Stufe 8 steckt das Erkennen im Zählen. Die Farben folgen wie im
  Baukasten der Reihenfolge.

**Stufen** (H = Hilfen, 2S = Antwort in zwei Schritten):

| Neu | Inhalt | H | 2S | Herkunft |
|---|---|---|---|---|
| 1 | Notenwerte erkennen (5) | ja | ja | alt 1 |
| 2 | Pausen erkennen (5) | ja | – | alt 2 |
| 3 | Noten und Pausen erkennen ohne Hilfen (10) | – | – | neu (alt 1 + 2) |
| 4 | Wie viele Schläge? Noten und Pausen (10) | ja | ja | neu (Inhalt alt 3) |
| 5 | Wie viele Schläge? ohne Hilfen (10) | – | – | alt 3 |
| 6 | Punktierungen (6 Aufgaben: halbe, Viertel, Achtel mit und ohne Punkt; punktierte doppelt im Vorrat, also 9) | ja | ja | neu (Inhalt alt 4) |
| 7 | Punktierungen ohne Hilfen (12: je Note Dauer oder Name gefragt; Vorrat 18) | – | – | alt 4 |
| 8 | Takt füllen (91) | ja | ja | neu (Inhalt alt 5) |
| 9 | Takt füllen ohne Hilfen (91) | – | – | alt 5 |
| 10 | Alles gemischt (Stufen 3, 5, 7, 9; 123 Aufgaben, jede der vier Stufen gleich oft) | – | – | alt 6 |

Nachgerechnet am Code (f5f8795): alt 1–6 haben 5, 5, 10, 12, 91 und 123 Aufgaben; die Zahlen oben stimmen. In
„Alles gemischt“ gab es bisher fünf gleich gewichtete Vorräte (alt 1, 2, 3, 4, 5), jetzt vier: Erkennen kommt
damit in einem Viertel statt in zwei Fünfteln der Aufgaben vor (gewollt, Erkennen ist das Leichteste). Die
Schlüssel der Aufgaben (`key`) bleiben je Inhalt gleich, damit „nie dieselbe Aufgabe zweimal hintereinander“ auch
in Stufe 10 gilt.

**Zweischrittige Antworten (`q.steps`, nur Knöpfe in fester Reihenfolge).** Schritt 1 daneben: richtigen Knopf
zeigen, Schritt 2 trotzdem fragen, Aufgabe zählt als daneben; `q.partial` wenn nur Schritt 1 daneben.
Texte nach Schritt 1 (`ok`/`bad` des Schritts) wie in den anderen Paketen „Richtig: …“ bzw. „Nicht ganz: …“ und
**ohne die Antwort von Schritt 2** (kein Notenwert nach „Kopf hohl“, keine Schläge nach dem Notenwert, kein
Notenwert nach „Es fehlt 1 Schlag“; vgl. 0cbe835). `q.partial` je Stufe: „Der Notenwert stimmt, der Kopf nicht:
…“ (1), „Die Schläge stimmen, der Notenwert nicht: …“ (4, 6), „Der Wert stimmt, die Schläge nicht: …“ (8), jeweils
gefolgt von der Rückmeldung der Stufe.
- Stufe 1: Schritt 1 „Wie sieht der Notenkopf aus?“ hohl | schwarz. Schritt 2 „Welcher Notenwert?“ nur die
  Werte dieser Kopfform: hohl → ganze Note | halbe Note; schwarz → Viertelnote | Achtelnote | Sechzehntelnote
  (nach Schritt 1 ist die Kopfform bekannt, die anderen Werte wären keine echte Wahl). Nach Schritt 1 nur
  „Richtig: Der Kopf ist hohl.“ bzw. „Nicht ganz: Der Kopf ist hohl.“. Rückmeldung am Ende:
  „Kopf hohl · mit Hals → halbe Note (2 Schläge)“, „Kopf hohl · ohne Hals → ganze Note (4 Schläge)“,
  „Kopf schwarz · kein Fähnchen → Viertelnote (1 Schlag)“, „Kopf schwarz · 1 Fähnchen → Achtelnote (½ Schlag)“.
  Wörter wie im bisherigen Hinweis der Stufe („hohler Kopf“, „schwarzer Kopf“, „Hals“, „Fähnchen“).
- Stufe 4: Schritt 1 „Welcher Notenwert?“ bzw. „Welche Pause?“ (die fünf Namen der Sorte). Schritt 2 „Wie viele
  Schläge im 4/4-Takt?“ 4 | 2 | 1 | ½ | ¼. Nach Schritt 1 nur der Name („Richtig: Das ist eine Achtelpause.“).
  Rückmeldung „Achtelpause → ½ Schlag“. Die Namen der Sorte zeigen, ob Note oder Pause gemeint ist; das ist
  hier keine Schwierigkeit und bleibt so.
- Stufe 6: Schritt 1 „Welcher Notenwert ist das ohne den Punkt?“ (bei Noten ohne Punkt: „Welcher Notenwert ist
  das?“; der Punkt steht hinter der Note, „vor dem Punkt“ wäre missverständlich) halbe Note | Viertelnote |
  Achtelnote. Schritt 2 „Wie viele Schläge dauert die Note?“ 3 | 2 | 1½ | 1 | ¾ | ½
  (wie `BEAT_CHOICES_4`). Rückmeldung „Viertelnote = 1 Schlag · Punkt: + ½ → 1½ Schläge“ bzw. ohne Punkt
  „Viertelnote = 1 Schlag · kein Punkt → 1 Schlag“.
- Stufe 8: Schritt 1 „Wie viele Schläge fehlen bis 4?“ ¼ | ½ | 1 | 1½ | 2 | 3 (feste Leiste, **sechs** Knöpfe in
  einer Reihe wie `BEAT_CHOICES_4` in Stufe 6/7). Schritt 2 „Welche Note fehlt?“ bzw. „Welche Pause fehlt?“ mit
  `fillChoices` wie bisher (vier Werte, alle mit verschiedener Dauer, nach Länge sortiert; einmal je Aufgabe in
  `make` gezogen). Nach Schritt 1 nur „Richtig: Im Takt stehen 3 Schläge, es fehlt 1 Schlag.“ bzw. „Nicht ganz:
  …“. Rückmeldung am Ende „Im Takt stehen 3 Schläge, es fehlt 1 Schlag → Viertelnote“ (Summe mit `beatsLabel`,
  auch „3½ Schläge“, „3¾ Schläge“; „fehlt/fehlen“ wie in `revealFill`).
  Nachgerechnet für alle 91 Aufgaben: jeder Takt hat genau 4 Schläge; es fehlen 1 (42-mal), ½ (22), 2 (17),
  ¼ (4), 1½ (4) oder 3 (2) Schläge, **nie 4** (kein Takt besteht aus einer ganzen Note). Der Knopf „4“ wäre nie
  richtig und entfällt deshalb; ohne ihn passen die Knöpfe in eine Reihe. Schritt 2 ist immer eindeutig
  (`fillChoices` gibt genau einen Wert mit der fehlenden Dauer, vier verschiedene Namen). Als Test festhalten:
  jede fehlende Dauer steht in der Leiste, jeder Knopf der Leiste kommt mindestens einmal vor (fällt auf, wenn
  `BARS` sich ändert). „1“ ist in fast der Hälfte der Aufgaben richtig; das liegt an den Takten und bleibt so.
- Stufen ohne Hilfen (3, 5, 7, 9, 10) bleiben einschrittig wie bisher; ihre Auflösung nennt schon beide
  Denkschritte (`revealBeats`: „Richtig wäre: 1½ Schläge, denn das ist eine punktierte Viertelnote.“,
  `revealFill`: „… denn es fehlt noch 1 Schlag.“). Stufe 3 fragt „Welcher Notenwert ist das?“ bzw. „Welche Pause
  ist das?“ mit den fünf Namen der Sorte (wie alt 1 und 2).

**Hilfen (`level.helps = ["tabelle"]`, keine Klaviatur, keine neuen Hilfe-Arten).**
Vor der Antwort wird nichts hervorgehoben; Hervorhebung nur in der Vorführung. Überschrift über
`level.helpsTitle`. Geprüft an `helpsHtml`: nur `"tabelle"` mit `level.helpTable` (beliebiges HTML, auch SVG, fest
je Stufe) ergibt `.help-grid` mit einem Kind, ab 600 px steht es in der breiten Spalte, mittig; `level.helpText`
als Satz darüber; „Vorführen“ nur mit `level.demo` (Stufe 2 hat keine Vorführung und damit keinen Knopf). Wörter
in Kästchen brauchen `cls: "tt-wide"` (sonst feste Kästchenbreite). Alle Stufen mit Hilfen warten auf „Nächste
Aufgabe“ (`waitsForNext`).
Eine kleine Änderung an der Engine ist nötig (Stufe 8): Der Rhythmus aus `q.play` läuft über Zeitgeber; bisher
wartete die Runde sein Ende ab, mit „Nächste Aufgabe“ kann man vorher weitergehen, dann klängen die restlichen
Töne in die nächste Aufgabe. Deshalb die Zeitgeber der Töne merken und in `r.advance` sowie beim Öffnen der
Vorführung löschen (Test in `test/engine.test.js`, soweit rein prüfbar; sonst Browserprüfung). Sonst keine
Änderung an der Engine.
- Stufe 1 „Hilfen: Merkmale“: Kästchentabelle (`tileTable`, `tt-wide`), **eine Spalte je Notenwert** (ganze,
  halbe, Viertel, Achtel, Sechzehntel), Zeilen „Kopf“ (hohl, hohl, schwarz, schwarz, schwarz), „Hals“ (leer, ja,
  ja, ja, ja) und „Fähnchen“ (leer, leer, leer, 1, 2); `family` = die zwei Spalten mit hohlem Kopf (`tileTable`
  hinterlegt nur Spalten, keine Zeilen; `hi` an einer Zeile ist Violett und der Vorführung vorbehalten). Keine
  Notenbilder in der Tabelle, sonst wäre die Aufgabe nur Bildvergleich. Passt „Sechzehntel“ bei 320 px nicht in
  den Spaltenkopf, Tabelle drehen (eine Zeile je Wert, ohne Hinterlegung). Satz: „Erst den Kopf ansehen, dann
  Hals und Fähnchen.“
- Stufe 2 „Hilfen: Pausen“: kleine Tabelle Name | woran du sie erkennst (ganze Pause: Balken, hängt an der vierten
  Linie von unten; halbe Pause: Balken, sitzt auf der Mittellinie; Viertelpause: Zickzack; Achtelpause: ein Haken;
  Sechzehntelpause: zwei Haken) – Wortlaut aus dem bisherigen Hinweis der Stufe 2. **Ohne Spalte mit dem
  Zeichen**: Zeichen neben Name wäre die fertige Antwort zum Ablesen; die Zeichen stehen in der Lerntafel.
  Geprüft: „hängt an der vierten Linie von unten, sitzt auf der Mittellinie“ stimmt mit der üblichen Notation
  und mit `restSvg` überein (ganze Pause: Balken von der zweiten Linie von oben nach unten; halbe Pause: Balken
  auf der Mittellinie nach oben). Keine Vorführung, ein Schritt.
- Stufen 4 und 6 „Hilfen: Notenwert-Pyramide“: SVG im Paket, fünf Zeilen (1 ganze, 2 halbe, 4 Viertel,
  8 Achtel, 16 Sechzehntel, jede Zeile gleich breit, Kästchen mit kleinem Zeichen), rechts „4 · 2 · 1 · ½ · ¼
  Schläge“. Stufe 6 zusätzlich die Zeile „Punkt: + die Hälfte“. Bei 320 px lesbar prüfen (Sechzehntel-Zeile
  darf ohne Zeichen nur Kästchen zeigen). Die Pyramide zeigt Noten ohne Namen (der Name ist Schritt 1) und keine
  Pausen; `helpText` der Stufe 4: „Eine Pause dauert so lang wie die Note mit demselben Wert.“ (Satz aus dem
  bisherigen Hinweis). Die Pyramide ist eine reine Funktion im Paket (auch für die Lerntafel und Vorführung 2).
- Stufe 8 „Hilfen: Zählleiste und Pyramide“: Zählleiste als Kästchentabelle mit acht Achtel-Feldern
  „1 + 2 + 3 + 4 +“ (gesprochen „eins und zwei und …“), die Schlag-Felder grau hinterlegt (`family` = Spalten
  0, 2, 4, 6); darunter die Pyramide klein. Leer und für jede Aufgabe gleich, verrät also nichts.

**Vorführungen (`src/demo.js`, Bilder rein im Paket, testbar).**
1. **„So erkennst du einen Notenwert“** (Lerntafel mit allen fünf Werten; Hilfen Stufe 1): Frage (Note allein)
   → Schritt 1 violett „1 · Kopf“: Kopf violett umrandet, „Kopf hohl“ bzw. „Kopf schwarz“ → Schritt 2 grün
   „2 · Hals und Fähnchen“: Hals bzw. Fähnchen grün markiert („mit Hals → halbe Note“, „2 Fähnchen →
   Sechzehntelnote“) → Ergebnis „Achtelnote · ½ Schlag“ mit Marken „Kopf schwarz“ / „1 Fähnchen“. Markierung
   als Rahmen über der Note, die Note selbst bleibt unverändert. 4 Bilder. Ton: das h' im letzten Bild.
2. **„So bestimmst du die Dauer“** (Lerntafel: Viertel, Achtelpause, punktierte halbe, punktierte Viertel,
   punktierte Achtel; Hilfen Stufen 4 und 6): Frage → Schritt 1 „1 · Notenwert“ (Name violett, bei Punkt
   „vor dem Punkt: Viertelnote“) → Schritt 2 „2 · Schläge“: Pyramiden-Zeile grün „Viertelnote = 1 Schlag“;
   mit Punkt ein weiteres Bild „Punkt: die Hälfte dazu → 1 + ½“ → Ergebnis „punktierte Viertelnote = 1½ Schläge“.
   3 bzw. 4 Bilder (+ Frage, Ergebnis).
3. **„So zählst du einen Takt“** (Lerntafel mit drei Takten aus `BARS`, darunter einer mit Pause und einer mit
   Punkt; Hilfen Stufe 8): Frage (Takt mit Lücke) → Schritt 1 violett „1 · Zählen“: je Bild ein Wert von links,
   der Wert violett, in der **Summenleiste** unter dem Takt (acht Achtel-Felder, in Schritt 1 **ohne**
   Zählzeiten beschriftet) füllen sich von links so viele Felder violett, wie der Wert dauert, Satz mit laufender
   Summe („Achtelnote: ½ Schlag · bisher 2 Schläge“); bei der Lücke „Lücke: überspringen“ (kein Feld); danach
   ein Bild „Im Takt stehen 3 Schläge · bis 4 fehlt 1 Schlag“ (die leeren Felder am Ende violett umrandet)
   → Schritt 2 grün „2 · Wert wählen“: leere Felder grün, die Lücke grün mit dem richtigen Wert gefüllt
   („1 Schlag → Viertelnote“) → Ergebnis: ganzer Takt, darunter die Zählleiste „1 + 2 + 3 + 4 +“ in der echten
   Reihenfolge (die Felder des eingesetzten Werts grün), Marken „3 Schläge da · 1 fehlt“ / „Viertelnote“.
   Warum Summe statt Zählzeiten in Schritt 1: Steht die Lücke nicht am Ende, weiß man beim Zählen noch nicht,
   auf welcher Zählzeit die Werte hinter der Lücke stehen; echte Zählzeiten unter dem Takt gibt es deshalb erst
   im Ergebnis. Sechzehntel füllen ein halbes Feld. Pausen füllen ihre Felder wie Noten (sie dauern ja auch);
   im Ergebnis stehen ihre Zählzeiten in Klammern ([OFFEN Sandra], siehe unten; als eine Konstante bauen).
   Bilderzahl bei n Zeichen im Takt (Lücke mitgezählt): 1 + n + 1 + 1 + 1 = n + 4, höchstens 9.
   Ton: je Bild in Schritt 1 ein Klick bei Noten (h'), keiner bei Pausen und bei der Lücke; den Rhythmus spielt
   wie bisher die Aufgabe nach der Antwort (er verstummt, wenn die Vorführung aufgeht, siehe Hilfen).

**Lerntafeln (Reihenfolge).** So erkennst du einen Notenwert (Vorführung) · Notenwerte und Pausen (Tabelle wie
bisher, darunter die Notenwert-Pyramide) · So bestimmst du die Dauer (Vorführung) · So zählst du einen Takt
(Vorführung). Tafeln mit eigenem Attribut (`data-nw-board`), siehe Welle 8 (`data-tl-board`).

**Spielstände.** Einmalige Umstellung `migrateNotenwerte` in `src/store.js` (Marker `"notenwerte-neu"`, frischer
Stand trägt alle drei Marker), aufgerufen in `migrateAll` nach den beiden anderen: `notenwerte-1→1, 2→2, 3→5,
4→7, 5→9, 6→10`, in einem Durchgang in ein neues Objekt (sonst verkettet 3→5 mit 5→9); `current` entsprechend.
Keine statKeys im Paket. Die Abbildung ist geprüft: jede alte Stufe landet auf der neuen Stufe gleichen Inhalts.
Die alten Stufen 3–6 landen auf den Stufen ohne Hilfen (5, 7, 9, 10). Die alten Stufen 1 und 2 bleiben auf 1 und 2,
also auf Stufen mit Hilfen (1 jetzt in zwei Schritten): Eine Stufe ohne Hilfen nur mit Notenwerten bzw. nur mit
Pausen gibt es nicht mehr, die neue Stufe 3 mischt beide und ist darum kein gleicher Inhalt. Die Reihenfolge ist hier unkritisch (die beiden anderen Umstellungen fassen `notenwerte-*` nicht
an); „als dritte“ nur der Ordnung halber. In `migrateAll` alle drei aufrufen und `a || b || c` zurückgeben
(nicht die Aufrufe mit `||` verketten). `load` braucht keine Änderung.
Freischaltung unverändert (`isUnlocked`: gespielt bleibt offen; 3, 4, 6, 8 öffnen sich über die Stufe davor).
Folgen für einen alten Stand, der alles geschafft hatte: 1, 2, 5, 7, 9, 10 bleiben offen (gespielt); 3 ist offen
(2 geschafft), 6 und 8 auch (5 bzw. 7 geschafft); **4 bleibt zu, bis 3 geschafft ist**, obwohl 5 offen ist. Wie
in Welle 8 bewusst hingenommen und als Test festgehalten.
Anzupassen: `test/store.test.js` (alle Stellen mit `[MIGRATION_INTERVALLE, MIGRATION_TONLEITERN]`, `fresh()`,
`migrateAll`), `test/packs/notenwerte.test.js`, der Satz zu `notenwerte-1`/`-2` in ARCHITEKTUR (fünf Aufgaben).
`test/views/stats.test.js` und `docs/screens/screenshots.mjs` nennen nur `notenwerte-1`/`-2` und bleiben gültig.

**Schritte (je eigener Opus-Agent, danach Prüfung Fable).**
0. Stufen umbauen, `q.steps` 1/4/6/8, Spielstand-Umstellung, Rhythmus-Zeitgeber in der Engine, Tests (Anzahl
   je Stufe, Eindeutigkeit aller Zwei-Schritt-Antworten, kein Text nach Schritt 1 enthält die Antwort von
   Schritt 2, Takt-Summen = 4 für alle 91 Aufgaben, Leiste der Stufe 8 deckt alle fehlenden Dauern, Umstellung
   alt → neu auch nach den beiden anderen Umstellungen).
1. Hilfen (Merkmale, Pausen, Pyramide, Zählleiste) und `helpsTitle`.
2. Vorführungen 1–3 und Lerntafeln; Tests der Bilderfolgen (Anzahl, Summen der Zählleiste, jede Lücke).
3. Doku: ARCHITEKTUR, PLAN „Umgesetzt“, README, CLAUDE.md (Stand), Cache `notenheld-v0.2.0-12`.

**Akzeptanz.** `npm test` grün (am Mac „ℹ pass …“); Browser 420 und 320 px, hell und dunkel: jede Stufe eine
Runde, Hilfen auf/zu, in 1/4/6/8 je eine Aufgabe ganz richtig und eine mit danebenliegendem Schritt 1, alle
Vorführungen bis zum Ergebnis, Knöpfe in einer Zeile (6 Knöpfe in Stufe 6 und 8), in Stufe 8 sofort
„Nächste Aufgabe“ tippen: der Rhythmus verstummt, kein
waagrechter Überlauf, keine Konsolenfehler; alter Spielstand richtig umgestellt; andere Pakete unverändert;
Wortliste (`test/texte.test.js`).

**Entscheidungen (ohne Rückfrage, Auftrag Sandra 20.11.2026).**
- 10 Stufen; Stufe 3 neu als Festigung von 1 und 2 zusammen.
- Hilfen nur als Tabelle/SVG, keine Klaviatur (Tonhöhe spielt hier keine Rolle).
- Takt füllen: Zählen vor Wert wählen (Reihenfolge der Denkschritte, Farben nach Reihenfolge).
- Zählleiste in Achteln „1 + 2 + 3 + 4 +“ („+“ = „und“). Das ist eine verbreitete Schreibweise im deutschen
  Musikunterricht, aber nicht die einzige („1 u 2 u“, „1 und 2 und“). [OFFEN Sandra] nur, falls sie an ihrer
  Schule anders schreibt; gebaut wird mit „+“, als eine Konstante.
- [OFFEN Sandra] Zählzeiten von Pausen in Klammern („(1) 2 + (3) 4“): in Arbeitsblättern üblich, aber keine feste
  Regel und hier nicht belegt. Gebaut wird es so, nur im Ergebnisbild der Vorführung 3 und abschaltbar über
  eine Konstante; in der Aufgabe, in den Hilfen und in Texten kommt es nicht vor.
- [OFFEN Sandra] Silben für Sechzehntel (verbreitet „1 e + e“, daneben andere Zählweisen) – zunächst keine
  Silben, die Sechzehntel füllt ein halbes Feld ohne eigene Zählzeit.
- [OFFEN Sandra] Reihenfolge der Schritte in Stufe 8 (Zählen → Wert wählen) und geteiltes Erkennen in Stufe 1
  (Kopf → Hals/Fähnchen) weichen von der einen Zeile im KONZEPT ab (siehe „Die zwei Denkschritte“); gebaut wird
  wie hier beschrieben.

**Prüfung (Fable, 20.11.2026).** Aufgabenzahlen, alle 91 Takt-Aufgaben, Auswahlsätze, Engine (`helpsHtml`,
`helpsTitle`, `waitsForNext`, `q.steps`), Spielstände und Wortlaut gegen den Code (f5f8795) nachgerechnet bzw.
gelesen. Geändert: (1) Stufe 8 Schritt 1 mit sechs statt sieben Knöpfen – „4 Schläge fehlen“ kommt in keinem
der 91 Takte vor, der Knopf wäre nie richtig; Verteilung der fehlenden Dauern und Test dazu ergänzt; (2) Texte
nach Schritt 1 dürfen Schritt 2 nicht nennen, Wortlaut „Richtig: …“/„Nicht ganz: …“ und `q.partial` je Stufe
festgelegt; (3) Stufe 6: „ohne den Punkt“ statt „vor dem Punkt“; (4) Hilfen Stufe 1: Tabelle mit einer Spalte je
Notenwert (`tileTable` hinterlegt nur Spalten), `tt-wide`, keine Notenbilder; Stufe 2: ohne Zeichen-Spalte
(Zeichen neben Name wäre die Antwort), Angabe zu ganzer und halber Pause an `restSvg` bestätigt; Pyramide ohne
Namen, Satz zu den Pausen als `helpText`; (5) „keine Änderung an der Engine“ berichtigt: Töne des Rhythmus
müssen beim Weitergehen und beim Öffnen der Vorführung verstummen; (6) Vorführung 3: in Schritt 1 Summenleiste
statt Zählzeiten (die Zählzeit hinter einer Lücke ist beim Zählen noch nicht bekannt), echte Zählleiste erst im
Ergebnis, Bilderzahl n + 4; (7) Spielstände: Verkettung, `migrateAll`, Folgen der Freischaltung (4 zu, 5 offen)
und anzupassende Tests benannt; (8) Stufe 10: 123 Aufgaben, vier statt fünf gleich gewichtete Vorräte;
(9) Abweichung von der KONZEPT-Zeile zu den Denkschritten offen benannt; Klammern bei Pausen und
Sechzehntel-Silben als [OFFEN Sandra], weil nicht belegt. Wortliste: keine verbotenen Wörter in den geplanten
Texten („Nicht ganz“, „Richtig wäre“), Anrede „du“.

**Umgesetzt (Branch `notenwerte-neu`).** Aufgaben je Stufe: 1: 5, 2: 5, 3: 10, 4: 10, 5: 10, 6: 6 (Vorrat 9),
7: 12 (Vorrat 18), 8: 91, 9: 91, 10: 123. Zwei Schritte in 1, 4, 6, 8; Hilfen in 1, 2, 4, 6, 8 (warten auf
„Nächste Aufgabe“, „Vorführen“ in 1, 4, 6, 8 erst nach der Antwort). Fehlende Dauern in Stufe 8 nachgerechnet:
1 (42), ½ (22), 2 (17), ¼ (4), 1½ (4), 3 (2). Engine: nur `r.tones`/`silenceTones` (Rhythmus verstummt beim
Weitergehen und beim Öffnen der Vorführung). `store.js`: `migrateNotenwerte`, `migrateAll` mit drei Aufrufen.
Cache `notenheld-v0.2.0-12`.

Entscheidungen bei der Umsetzung (ohne Rückfrage):
- Hilfen Stufe 1 gedreht (eine Zeile je Notenwert, Spalten Kopf | Hals | Fähnchen), ohne Hinterlegung: Mit einer
  Spalte je Notenwert wäre die Tabelle bei 320 px etwa 370 px breit (der Plan sieht das Drehen als Ausweg vor).
- Satz der Hilfen Stufe 2 (im Plan nicht festgelegt): „Achte auf die Form und bei den Balken auf die Lage.“;
  Stufe 6: „Der Punkt verlängert eine Note um die Hälfte ihres Wertes.“ (bisheriger Hinweis); Stufe 8: „Zähle die
  Werte im Takt zusammen und überspringe die Lücke. Was fehlt bis 4?“; unter der Zählleiste „+ heißt „und“: eins
  und zwei und drei und vier und“.
- Einheitliche Rückmeldung der zweischrittigen Stufen: `reveal` = „Richtig wäre: <beide Schritte>.“ (z. B.
  „Richtig wäre: Viertelnote = 1 Schlag · Punkt: + ½ → 1½ Schläge.“), `display` dieselben Schritte groß
  geschrieben. Bei 3 fehlenden Schlägen „Im Takt steht 1 Schlag, es fehlen 3 Schläge“ (Einzahl).
- Pyramide: Zeichen auf g' (Hals nach oben, passt ins Kästchen), Sechzehntel-Zeile nur Kästchen; in der
  Lerntafel „Notenwerte und Pausen“ unter den Tabellen mit dem Satz „Jede Zeile dauert gleich lang, zusammen ein
  4/4-Takt: 1 ganze = 2 halbe = 4 Viertel = 8 Achtel = 16 Sechzehntel.“
- Vorführung 2: Frage, Notenwert, Schläge, (Punkt), Ergebnis = 4 bzw. 5 Bilder; bei Pausen „Achtelpause = ½
  Schlag, so lang wie die Achtelnote“. Ton h' im Ergebnis nur bei Noten.
- Vorführung 3: Lerntafel mit „vier Viertel“ (4 4 4 4, Lücke am Ende), „mit Pause“ (4 r4 2, Lücke 2) und „mit
  Punkt“ (4. 8 4 4, Lücke in der Mitte); Ergebnis-Titel „Viertelnote (1 Schlag)“, Marken „3 Schläge da · 1 fehlt“
  / „Viertelnote“. Klammern: ein Feld, an dessen Anfang eine Pause klingt, steht in Klammern („(+)“).
- Vorführung 1: Rahmen um Hals und Fähnchen auch bei der Viertelnote („kein Fähnchen“), bei der ganzen Note
  gestrichelt an der Stelle, wo der Hals stünde.
- Spielstände: `notenwerte-1` und `-2` bleiben auf 1 und 2 (gleicher Inhalt, jetzt mit Hilfen bzw. in zwei
  Schritten); nur 3–6 landen auf Stufen ohne Hilfen (Abschnitt „Spielstände“ entsprechend berichtigt).

Browserprüfung (Headless Chrome im Container, Service Worker gesperrt, 420 und 320 px, hell und dunkel): jede
Stufe eine Runde, Hilfen auf/zu, in 1/4/6/8 je eine Aufgabe ganz richtig und eine mit danebenliegendem Schritt 1
(Text nach Schritt 1 ohne Antwort von Schritt 2, danach `q.partial`), „Vorführen“ bis zum Ergebnis, alle
Lerntafel-Vorführungen bis zum letzten Bild, Knöpfe und Bildzähler bei 320 px in einer Zeile, sechs Knöpfe der
Stufe 8 in einer Reihe, kein waagrechter Überlauf, keine Konsolenfehler; alter Spielstand umgestellt; „Noten
lesen“, „Intervalle“ und „Tonleitern“ Stufe 1 unverändert.

**Prüfung der Umsetzung (Opus, 20.11.2026).** Fable war im Nutzungslimit, deshalb hat Opus geprüft (eigener
Agent, unabhängig von der Umsetzung). Nachgerechnet mit eigenen Skripten und eigener Tabelle der Notenwerte (nicht
`music.js`): alle Aufgaben der 10 Stufen (Antworten, Knopfsätze, Texte nach Schritt 1, `partial`, `reveal`,
`display`), die 25 Takte (Summe 4) und alle 91 Takt-Aufgaben je 20-mal gezogen (fehlende Dauer in der Leiste,
Schritt 2 eindeutig, vier Werte derselben Sorte, nach Länge sortiert, Rhythmus = Takt); fehlend 1 (42), ½ (22),
2 (17), ¼ (4), 1½ (4), 3 (2) bestätigt. Alle 91 Bilderfolgen der Vorführung 3 (n + 4 Bilder, laufende Summen,
Felder der Summenleiste lückenlos, Lücke ohne Feld und ohne Ton, Umrandung bis 4, Zählleiste im Ergebnis mit
Klammern bei Pausen), Vorführung 1 für alle 5 Notenwerte, Vorführung 2 für alle Noten, Pausen und punktierten
Noten, Pyramide (1/2/4/8/16 gleich breite Kästchen, 4 · 2 · 1 · ½ · ¼), Lerntafeln. Zusammen 112 687 Einzelprüfungen;
einzige Auffälligkeit eine zu strenge eigene Regel (punktierte halbe auf Schlag 1 über die Taktmitte ist korrekt,
`BARS` unverändert seit Paket C). Nichts verrät die Antwort vorher: Texte nach Schritt 1 und Fragen ohne Antwort
von Schritt 2, Hilfen ohne Hervorhebung, keine Antwort in Attributen der Notenzeile, „Vorführen“ vor der Antwort
gesperrt. Stufe 10 aus 20 000 Ziehungen gleich verteilt auf 3/5/7/9, nie dieselbe Aufgabe zweimal hintereinander
(alle Stufen). Spielstände (39 Prüfungen): alter Stand ohne Marker, nach Welle 7, nach Welle 8, frisch, v1, zweites
Laden ändert nichts und speichert nicht; Freischaltung nach Umstellung wie geplant (4 zu, sonst offen). Andere
Pakete: `question()` (300 je Stufe mit festem Zufall), Hilfen, Vorführungen und Lerntafeln von „Noten lesen“,
„Intervalle“, „Tonleitern“ und „Akkorde“ byte-gleich mit 0cbe835; deren Quelltext ist unverändert. Die
Engine-Änderung (`r.tones`/`silenceTones`) wirkt auf alle Pakete gleich: Auch in „Intervalle“ und „Tonleitern“
verstummt eine laufende Tonfolge jetzt bei „Nächste Aufgabe“ und beim Öffnen der Vorführung (gewollt, vorher klang
sie in die nächste Aufgabe). Tokens: keine festen Farben, alle benutzten Tokens hell und dunkel definiert;
Wortliste grün; Cache `notenheld-v0.2.0-12`, PRECACHE vollständig (keine neuen Dateien). Browser (Headless Chrome,
Service Worker gesperrt, Port 8082, 320 px hell und dunkel): Stufen 1, 6, 8 mit Hilfen, Schritt 1 daneben (Text
ohne Antwort von Schritt 2, danach `partial`), „Vorführen“ bis zum Ergebnis, sechs Knöpfe in einer Reihe (6 und 8),
Lerntafel „So zählst du einen Takt“ mit allen drei Beispielen bis zum letzten Bild, kein waagrechter Überlauf,
keine Konsolenfehler (nur die bekannte Warnung, weil der Service Worker im Test gesperrt ist). Rhythmus mit Ton
gemessen: nach „Nächste Aufgabe“ und nach „Vorführen“ kein weiterer Ton, ohne Weitergehen spielt der Takt zu Ende.
Geändert: nur der Widerspruch im Abschnitt „Spielstände“ (alte Stufen 1 und 2 landen auf Stufen mit Hilfen) und
der gleichlautende Kommentar in `store.js`; die Abbildung bleibt. Keine Fehler im Code gefunden. Mitgeprüft: der
während der Prüfung hinzugekommene Commit 48b68ef (Punkt in Vorführung 2 in Schritt 1 schwarz, im Bild „die Hälfte
dazu“ grün; im Browser hell und dunkel gemessen, nur Tokens `--ink`/`--step2`).

## Welle 10: Korrekturen aus der Prüfung (drei Perspektiven)

Ausgangsstand: Branch `korrekturen-10` (von `notenwerte-neu` 7dcab7c, Cache `notenheld-v0.2.0-12`). Grundlage: die
Mängelliste der ganzen App (20.11.2026, Stand `main` 0cbe835; A = falsch oder lernhinderlich, B = deutlich
verbessern), die drei Einzelberichte (Lehrkraft, Jugendliche, Wissenschaft), die Prüfung des Pakets „Notenwerte
und Pausen“ aus drei Blickwinkeln (Stand 0da11d3, dort „Top 1–10“) und Sandras Entscheidungen vom 24.11.2026.
Diese Welle behebt alle A-Befunde außer A5 und die B-Befunde, die klein und örtlich begrenzt sind, dazu die
Befunde zu den Notenwerten und die wählbaren Merksprüche. Größere Umbauten stehen am Ende unter „Nicht in dieser
Welle“. Stufen, Stufen-IDs, Aufgabenvorräte und `statKey`s bleiben unverändert, soweit unten nichts anderes steht.

**Entscheidungen Sandra (24.11.2026, verbindlich).**
- Bauplan-Schritte als **„1 1 ½ 1 1 1 ½“**, in Sätzen ausgeschrieben „Ganz – Ganz – Halb – Ganz – Ganz – Ganz –
  Halb“ (A6).
- **„Grob- und Feinbestimmung“** ersetzt „Rahmenintervall“ überall (B5).
- **Merksprüche wählbar**: Vorschläge und eigener Spruch, Anfangsbuchstaben geprüft, im Spielstand gespeichert,
  sichtbar in Hinweisen und Lerntafeln; Vorschläge laut KONZEPT-gehirngerecht. Bassschlüssel: Linien „Gute Hunde
  Dürfen Fast Alles“, Zwischenräume „Alle Clowns Essen Gern“ (A2). ♭-Tonarten „Frische Brezen Essen Asse Des
  Gesangs“, ohne das erste Wort die Reihenfolge der Be.
- Jahrgang als Einstellung der Lehrkraft und „Wiederholen ist der Kern“: Welle 11.

**Übersicht: Befund → Schritt.**

| Befund | Kurz | Schritt |
|---|---|---|
| A1 (Notenwerte Top 8) | nach „daneben“ auf „Nächste Aufgabe“ warten | 0 |
| B10 | Teilerfolg nicht rot; Schritt mit nur einem Knopf entfällt | 0 |
| B11 (Notenwerte Top 9) | „Vorführen“ sagt sichtbar „nach deiner Antwort“ | 0 |
| A3 | Auflösungszeichen bei der übermäßigen Prime vom ♭-Ton | 1 |
| A4 | „Stellung“ statt „Lage“, Knöpfe mit „(1. Umkehrung)“ | 1 |
| B1 | Quintenzirkel-Frage ohne irreführenden Dreiklang | 1 |
| A2 (Zeile) | Bass-Lerntafel: unterste Linie G, darunter F | 1 |
| A6 | Bauplan 1 / ½ | 2 |
| B5 | Grob-/Feinbestimmung, Fachwörter beim ersten Auftreten erklärt | 2 |
| B6 | Satz „Stufen zählen / Halbtöne zählen“, Starttaste „Start“ | 2 |
| B15 | Wortlaut (Bassschlüssel-Satz, „Notenstufen“, Intervalltafel-Paare, Kleinigkeiten) | 2 |
| A7 | Freischalt-Regel sichtbar | 3 |
| Merksprüche, A2 (Sprüche), B3 | wählbare Merksprüche; Noten lesen mit Frage und Rückmeldung mit Lage und Spruch | 4 |
| Notenwerte Top 1 | Balken je Schlag | 5 |
| Notenwerte Top 2, 3, 4, 5, 6, 7, 10 | Zählzeiten unter den Noten, „+“, Frage Stufe 6, Wort für die Pausenform, Vorführung 3 und 2, Pyramide | 6 |
| B13, B14 | Lesbarkeit bei 320 px, Fokus, Kontrast, Zeichen ✓/✗ | 7 |
| – | Doku, Cache -13, Bildschirmfotos | 8 |

### Schritt 0 – Engine: Lesezeit, Teilerfolg, „Vorführen“ (A1, B10, B11)

**A1 – Warten nach „daneben“.** Wo: `src/engine.js` (`waitsForNext`, `finishQuestion`, `answerStep`,
`DELAY_BAD`, `DELAY_STEP_BAD`), `index.html` (`#pNext`), `src/views/practice.js`.
- Neu: `waitsAfter(level, ok, text)` (rein, getestet) entscheidet nach jeder Aufgabe: Stufe mit Hilfen → warten
  (wie bisher); Antwort daneben → **immer warten**; richtig in einer Stufe ohne Hilfen → von selbst weiter nur,
  wenn der Rückmeldetext kurz ist (`AUTO_OK_MAX`, Startwert 45 Zeichen, als Konstante mit Kommentar
  „Startwert“), sonst warten. `waitsForNext(level)` bleibt als Sonderfall erhalten (Tests).
- Zwischen Schritt 1 und Schritt 2 (`q.steps`): Schritt 1 richtig → wie bisher nach `DELAY_STEP_OK`; Schritt 1
  daneben → kein Zeitgeber, der Knopf `#pNext` erscheint mit der Aufschrift „Weiter zu Schritt 2“ (Enter und
  Leertaste wie bei „Nächste Aufgabe“). `DELAY_BAD` und `DELAY_STEP_BAD` entfallen. Blitz hat eigene Zeiten
  (`src/views/blitz.js`) und bleibt unverändert schnell.
- Rhythmus (`q.play` mit Dauern): `silenceTones` beim Weitergehen gilt weiter; `answerDelay` wird nur noch für
  richtige Antworten gebraucht.
- Akzeptanz: In jeder Stufe ohne Hilfen bleibt nach einer danebenliegenden Antwort die Auflösung stehen, bis
  man tippt; nach einer richtigen Antwort mit langem Text ebenso; kurze richtige Antworten (z. B. Noten lesen)
  laufen wie bisher weiter. Eine Runde „Noten lesen 1“ ohne Fehler dauert nicht länger als vorher.
- Tests (`test/engine.test.js`): `waitsAfter` für alle vier Fälle und die Grenze `AUTO_OK_MAX`; Runde mit
  falscher Antwort in einer Stufe ohne Hilfen wartet (kein Zeitgeber, `ui.next` sichtbar); Schritt 1 daneben →
  „Weiter zu Schritt 2“; Rhythmus verstummt beim Weitergehen (vorhandener Test bleibt grün).

**B10 – Teilerfolg und Ein-Knopf-Schritt.** Wo: `src/engine.js` (`stepsFeedback`, `finishQuestion`,
`svgResultClass`), `css/style.css` (neue Tokens), `src/packs/intervalle.js` (`twoStepQuestion`, `finePrompt`).
- Teilerfolg (nur Schritt 1 daneben, letzter Schritt richtig, `q.partial` gesetzt): Rückmeldung mit der Klasse
  `part` statt `bad`, Notenzeile nicht rot (`svgResultClass` → `""`), Fortschrittspunkt eigene Klasse. Neue
  Tokens `--part`, `--part-soft`, `--part-ink` auf `:root` (hell und dunkel, an allen drei Stellen), Farbton
  aus dem vorhandenen Gold abgeleitet; Schrift auf `--part-soft` mindestens 4,5 : 1 (im CSS-Test nachrechnen).
  Die Aufgabe **zählt weiter als daneben** (Sterne, Statistik, Freischaltung unverändert); das sagt die
  Startkarte der zweischrittigen Stufen in einem Halbsatz: „Beide Schritte müssen stimmen.“
- Schritt mit nur einem Knopf (Intervalle 3–7 bei Prime, Quarte, Quinte, Oktave): Der zweite Schritt entfällt,
  die Aufgabe endet nach Schritt 1; die Rückmeldung nennt das Ergebnis mit der Halbtonzahl („4 Stufen → Quarte ·
  hier rein: 5 Halbtöne“). Umsetzung im Paket: `steps` hat dann nur einen Eintrag; `engine.js` muss das schon
  können (prüfen: `answerStep` mit `steps.length === 1`), sonst dort ergänzen. Damit ändert Welle 7 („bleibt als
  Bestätigung“) ihr Verhalten bewusst (Befund J, L, W).
- Akzeptanz: Teilerfolg ist auf den ersten Blick von „daneben“ zu unterscheiden, auch ohne Farbe (Wortlaut
  „Der Ton stimmt, der Schritt nicht“ bleibt vorn). Keine Aufgabe zeigt einen Antwortsatz mit nur einem Knopf.
- Tests: `stepsFeedback`/Klasse je Fall; für alle Aufgaben der Intervall-Stufen 3–7: jeder gezeigte Schritt
  hat mindestens zwei Knöpfe; Rückmeldung der Ein-Schritt-Aufgaben enthält Zahl und Halbtöne.

**B11 – „Vorführen“.** Wo: `src/engine.js` (`helpsHtml`, `DEMO_WAIT`, `demoReady`), `css/style.css`.
- Vor der Antwort steht neben dem gesperrten Knopf sichtbar (nicht nur im `title`) „nach deiner Antwort“;
  nach der Antwort verschwindet der Zusatz. Kürzen der langen Vorführungen (18–20 Bilder) ist **nicht** Teil
  dieser Welle (siehe „Nicht in dieser Welle“).
- Tests: `helpsHtml` enthält den Zusatz nur bei `level.demo`; nach `demoReady` ist er weg.

### Schritt 1 – Fachliche Korrekturen (A3, A4, B1, A2-Zeile)

**A3 – Auflösungszeichen.** Wo: `src/staff.js` (`noteSvg`), `src/packs/intervalle.js` (`intervalSvg`,
`pairSvg`, Vorführung `intervalDemo`, Hinweis Stufe 5/6), `css/style.css` (`.acc`).
- Regel (Notation, nicht regional): Ein Vorzeichen vor einer Note gilt für alle folgenden Noten auf derselben
  Linie bzw. im selben Zwischenraum bis zum Taktstrich. Steht nach des' ein d' auf derselben Linie, braucht es
  ein Auflösungszeichen ♮. Betroffen sind nur die übermäßigen Primen vom ♭-Ton zum Stammton: in Stufe 5 neun von
  19 Primen, in Stufe 6 achtzehn von 37 (Zahlen aus der Prüfung; im Test nachzählen).
- `noteSvg(…, { natural: true })` zeichnet ♮ (U+266E, liegt im Bereich `U+2669-266F` der eingebundenen Noto
  Music; **im Browser prüfen**, dass das Zeichen wirklich aus der Musikschrift kommt) an der Stelle der
  Vorzeichen. Lage und Größe wie bei ♯ und ♭ ausmessen (ARCHITEKTUR, „Notenzeile“), nicht schätzen.
- `intervalle.js`: eine reine Funktion `needsNatural(first, second)` (gleiche Notenstufe, erste Note mit
  Vorzeichen, zweite ohne) steuert das Zeichen in Aufgabe, Auflösung und Vorführung.
- Da das Auflösungszeichen in der App noch nicht eingeführt ist: ein Satz im Hinweis der Stufe 5 und in der
  Rückmeldung dieser Aufgaben („Das ♮ hebt das ♭ auf: d'.“). Eine eigene Stufe „Auflösungszeichen“ kommt mit
  „Noten lesen gehirngerecht“.
- Nebenbefund, bleibt: Die reine Prime des'–des' zeigt das ♭ an beiden Noten. Das ist eindeutig, im strengen
  Notensatz stünde das zweite ♭ im selben Takt nicht noch einmal. [OFFEN Sandra] nur, falls sie es anders will.
- Akzeptanz: Keine Aufgabe in den Stufen 5 und 6 ist ohne ♮ mehrdeutig; ♮ in hell und dunkel, bei „ok“/„bad“
  mitgefärbt; kein Zusammenstoß mit dem ersten Notenkopf.
- Tests: `needsNatural` (des'–d' ja, c'–cis' nein, des'–des' nein, d'–d'' nein); Anzahl der Aufgaben mit ♮ in
  `POOL_5` und `POOL_6` (9 und 18 erwartet, Abweichung im Commit vermerken); `noteSvg` mit `natural`.

**A4 – „Stellung“ statt „Lage“.** Wo: `src/packs/akkorde.js` (`inversionLevel`), Hinweis der Stufe.
- Frage „Welche Stellung?“; Knöpfe „Grundstellung“, „Sextakkord (1. Umkehrung)“, „Quartsextakkord
  (2. Umkehrung)“. `INVERSIONS` in `music.js` bleibt (Rückmeldungen nutzen die kurzen Namen); die langen
  Aufschriften stehen im Paket. „Lage“ bleibt im Paket Notenwerte („Lage der Pause“) und in „alle Lagen“ bei den
  Noten: dort ist es Alltagssprache, kein Akkordbegriff.
- Akzeptanz: Drei Knöpfe passen bei 320 px (notfalls untereinander). Kein „Lage“ mehr in `akkorde.js`-Texten.
- Tests: Wortlaut der Frage und der drei Knöpfe; `check` nimmt die neue Aufschrift an.

**B1 – Quintenzirkel-Frage „Wie viele Vorzeichen hat D-Dur?“.** Wo: `src/packs/akkorde.js` (`circleQuestion`,
`kind === "count"`, `example` der Stufe).
- Die Frage zeigt die leere Notenzeile mit Violinschlüssel (kein Dreiklang); nach der Antwort erscheint die
  Vorzeichnung (`revealSvg` mit `keySigSvg`). Rückmeldung und `display`: „D-Dur: 2 ♯ (Fis, Cis)“, bei C-Dur
  „C-Dur: keine Vorzeichen“. Die Fragen „eine Quinte höher/tiefer“ bleiben wie sie sind.
- Tests: für alle 15 Tonarten kein Notenkopf im Fragebild, Vorzeichnung im Auflösungsbild, Namen der Vorzeichen
  in der richtigen Reihenfolge (aus `music.js` abgeleitet, nicht abgetippt).

**A2 – Bass-Lerntafel, Zeile.** Wo: `src/packs/noten.js` (`LEGEND.bass`).
- „Unterste Note ohne Hilfslinie: G“ ersetzen durch zwei Zeilen: „Unterste Linie: G (große Oktave)“ und „Unter
  der Zeile, ohne Hilfslinie: F“. Violinschlüssel entsprechend ergänzen: „Unter der Zeile, ohne Hilfslinie: d'“.
  Die Merksprüche kommen in Schritt 4.
- Tests: Die Zeilen werden gegen `staffPos` geprüft (G auf Lage 0, F auf −1, d' auf −1), nicht nur als Text.

### Schritt 2 – Begriffe und Wortlaut (A6, B5, B6, B15)

**A6 – Bauplan 1 / ½.** Wo: `src/packs/tonleitern.js` (`PLAN_SHORT`, `PLAN_TEXT`, `PLAN_NOTE`, `planTable`,
`sigWay`, Vorführung `scaleDemo` samt Ergebniskarte, Lerntafel `planBoard`, Hinweise).
- `PLAN_SHORT` = „1“ bzw. „½“. In Sätzen (`sigWay`, Rückmeldung Stufe 8/9, Ergebniskarte der Vorführung)
  ausgeschrieben: „der Bauplan Ganz – Ganz – Halb – Ganz – Ganz – Ganz – Halb braucht B und Es“. Ist das bei
  320 px zu lang, darf die Zeile umbrechen, aber nicht abkürzen.
- `PLAN_NOTE`: „1 = Ganztonschritt (2 Halbtöne) · ½ = Halbtonschritt (1 Halbton)“.
- Achtung, neue Verwechslungsgefahr: In der Vorführung steht unter der Zeile „Schritt“ (1 1 ½ …) die Zeile
  „Halbtöne“ (2 2 1 …), darüber der Kopf „1–2 … 7–8“ – drei Reihen aus Ziffern. Deshalb: Zeilenname
  „Tonschritt“ statt „Schritt“, Kopf klein und mit dem Wort „Stufen“, die Halbton-Zeile wie bisher grün. Die
  Prüfer sehen sich genau diese Stelle an.
- Akzeptanz: Nirgends in UI-Texten steht „G“ oder „H“ als Kürzel für einen Tonschritt; `grep` nach „G G H“ in
  `src/` leer.
- Tests: `PLAN_SHORT`, `planTable`, `sigWay` (alle neun Tonarten), Ergebniskarte der Vorführung.

**B5 – Grob- und Feinbestimmung, Fachwörter erklärt.** Wo: `src/packs/intervalle.js` (Fragen, `DEMO_STEPS`,
`intervalTable`-Kopf „Rahmen“, Hinweise, Lerntafel, `subtitle` des Pakets), `src/views/practice.js`
(`keysHint`), `src/demo.js` und `css/style.css` (Kommentare), `README.md`, `docs/ARCHITEKTUR.md`,
`src/packs/tonleitern.js` (Stufen 4, 10, 12, Lerntafel „Bauplan Dur“).
- Wortlaut: Frage Schritt 1 „Grobbestimmung: Welches Intervall?“ (abwärts „Abwärts – Grobbestimmung: Welches
  Intervall?“), Schritt 2 wie bisher mit „Feinbestimmung“ im Hinweis; Marken „1 · Grob: Stufen zählen“ und
  „2 · Fein: Halbtöne zählen“; Tabellenkopf „Intervall“ statt „Rahmen“; Tastaturhinweis ohne Klammerzusatz.
  Interne Namen (`"rahmen"`, `.tt-rahmen`) werden mit umbenannt (`"grob"`), damit das Wort nicht zurückkommt.
- Halbsatz beim ersten Auftreten (Hinweis der Stufe bzw. Frage): „Grobbestimmung = nur die Zahl: Prime,
  Sekunde, Terz …“, „Feinbestimmung = rein, klein oder groß“ (Intervalle 3); „Stammton = Note ohne Vorzeichen“
  (Tonleitern 4 und 12); „entscheidendes Vorzeichen = bei Kreuzen das letzte, bei Be das vorletzte“ (Tonleitern
  10, steht schon im Hinweis, künftig auch in der Frage); „Tetrachord“ ist in der Lerntafel erklärt und kommt in
  Fragen nicht vor (prüfen). Tonleitern 12: Verweis „wie bei den Intervallen“ streichen (das Paket steht in der
  Liste danach) und „kleine Terz abwärts“ schon im Hinweis nennen.
- Akzeptanz: `grep -ri rahmenintervall` in `src/`, `index.html`, `README.md`, `docs/ARCHITEKTUR.md`, `CLAUDE.md`
  (Abschnitt Stand: neuer Eintrag, alte Einträge bleiben Geschichte) ohne Treffer in UI-Texten.
- Tests: Fragen, Marken, Tabellenkopf; ein Test, der „Rahmenintervall“ in allen UI-Texten ausschließt (in
  `test/texte.test.js`).

**B6 – Stufen zählen und Halbtöne zählen.** Wo: `src/packs/intervalle.js` (Hilfetexte, `intervalDemo`,
Lerntafel), `src/staff.js` (`pianoSvg`, `counts`).
- Fester Satz in den Hilfen ab Stufe 3 und in der Vorführung beim Wechsel zu Schritt 2: „Stufen: Beide Noten
  zählen mit. Halbtöne: Die Starttaste zählt nicht, du zählst die Schritte.“ In der Vorführung trägt die
  Starttaste die Aufschrift „Start“ (bei 320 px „0“, falls „Start“ nicht passt), die gezählten Tasten wie bisher
  1, 2, 3 …
- Gilt genauso für Tonleitern 12 („drei Halbtöne abwärts“): gleiche Beschriftung in der Vorführung.
- Tests: Bilderfolge der Vorführung enthält die Start-Beschriftung genau an der unteren (abwärts: oberen) Note;
  Satz in den Hilfetexten.

**B15 – Wortlaut.** Wo: `src/packs/noten.js` (Hinweise Stufe 3 und 4), `src/packs/intervalle.js` (Lerntafel
„Intervalle über c' / c“: `PAIR_DX`, `PAIR_STEP`; Knopf in Stufe 10), `src/views/practice.js` (Ergebniskarte).
- Noten 4: statt „Im Bassschlüssel liegt alles zwei Stufen tiefer“: „Dieselbe Stelle heißt im Bassschlüssel
  anders: zwei Notennamen weiter. Aus E wird G, aus G wird H.“ (Aussage über den Namen, nicht über die Tonhöhe.)
- Noten 3: „Das c' liegt auf einer Hilfslinie unter der Zeile“ (statt „hängt an“).
- „Stufe“ dreifach (Stufe der App, Notenstufe, Tonleiterstufe): In erklärenden Texten immer „Notenstufen“ bzw.
  „Stufe der Tonleiter“ ausschreiben. Die Stufen der App umzubenennen ist eine eigene Entscheidung
  ([OFFEN Sandra], nicht in dieser Welle).
- Intervalltafel: Abstand innerhalb eines Paares deutlich kleiner als zwischen den Paaren (heute 44 gegen 28
  Einheiten laut Prüfung), dazu ein feiner Trennstrich zwischen den Paaren.
- Intervalle 10: Knopf „Zahl stimmt nicht (Stufen)“ → „anderes Intervall (Notenstufen)“ (Wortliste beachten).
- Ergebniskarte: „Ø 0,1 s“ mit Komma; „pro Aufgabe“ statt „pro Note“ außerhalb von „Noten lesen“.
- Tonleitern 8: Hinweis in zwei Zeilen „♯: Fis – Cis – Gis – Dis“ / „♭: B – Es – As – Des“.
- Tests: Wortlaute; Abstände der Intervalltafel (Paarabstand < Lückenabstand).

### Schritt 3 – Freischalt-Regel sichtbar (A7)

Wo: `src/views/home.js` (`lockText`, `levelHtml`), `src/views/practice.js` (`resultInfo`, `showResult`).
- Gesperrte Karte: immer „frei ab 8/10 in Stufe n“ (n = `unlockedBy`), auch ohne `requires`.
- Ergebniskarte bei weniger als 8 Richtigen und noch gesperrter Folgestufe: eigene, gut lesbare Zeile (nicht im
  kleinen grauen Text) „Noch k richtige, dann öffnet sich Stufe n.“ (k = 8 − Richtige; ab k ≥ 4 „Ab 8 von 10
  öffnet sich Stufe n.“). Ab 8 Richtigen: „Stufe n ist offen.“
- Die Regel selbst (beste Runde ≥ 8, schon gespielte Stufen bleiben offen, „Alle Stufen öffnen“) bleibt.
- Tests: `lockText` mit und ohne `requires`; `resultInfo` für 4, 7, 8 Richtige, für Stufen, die zwei Stufen
  freischalten, und für die letzte Stufe eines Pakets.

### Schritt 4 – Merksprüche wählbar (dazu A2-Sprüche und B3)

**Merkhilfen und Vorschläge** (Quelle: KONZEPT-gehirngerecht, Sandra 20. und 24.11.2026). Der erste Vorschlag
ist die Voreinstellung.

| Kennung | Wofür | Buchstaben | Vorschläge |
|---|---|---|---|
| `violin-linien` | Linien im Violinschlüssel | E G H D F | „Es Geht Hurtig Durch Fleiß“ |
| `violin-raeume` | Zwischenräume im Violinschlüssel | F A C E | „Fritz Aß Citronen-Eis“ |
| `bass-linien` | Linien im Bassschlüssel | G H D F A | „Gute Hunde Dürfen Fast Alles“ |
| `bass-raeume` | Zwischenräume im Bassschlüssel | A C E G | „Alle Clowns Essen Gern“ |
| `kreuze` | Reihenfolge der Kreuze | F C G D A E H | „Fünf Cowboys Gehen Durch Alle Einkaufs-Hallen“, „Frische Croissants Gibt's Donnerstags Am Ersten Haus“, „Fritz Christian Geht Durch Alle Ecken Heim“ |
| `kreuz-tonarten` | Dur-Tonarten mit 1–6 ♯ | G D A E H F(is) | „Geh Du Alter Esel Hole Fische“ [Wortlaut verbreitet, regional verschieden] |
| `be-tonarten` | Dur-Tonarten mit 1–6 ♭ | F B E(s) A(s) D(es) G(es) | „Frische Brezen Essen Asse Des Gesangs“ |
| `bes` | Reihenfolge der Be | B E(s) A(s) D(es) G(es) | folgt aus `be-tonarten` ohne das erste Wort: „Brezen Essen Asse Des Gesangs“ |

Nachgerechnet: Alle Vorschläge passen Wort für Wort zu den Buchstaben („Citronen-Eis“ und „Einkaufs-Hallen“
zählen als zwei Wörter). Was die Sprüche **nicht** abdecken: die siebte Tonart (Cis-Dur, Ces-Dur) und das
sechste und siebte Be (Ces, Fes). Dort zeigt die App die Reihe selbst; nichts dazuerfinden ([OFFEN Sandra]).
Zur Reihe der Be darf die App zusätzlich sagen, dass sie die Reihe der Kreuze rückwärts ist (H E A D G C F –
als Be: B Es As Des Ges Ces Fes); das ist ein Sachverhalt, kein Spruch.

**Was genau.**
- Neues Modul `src/sprueche.js` (rein, ohne DOM): `MERKHILFEN` (Tabelle oben), `initials(text)` (Wörter an
  Leerzeichen und Bindestrichen trennen, erster Buchstabe, Großschreibung egal; Apostroph gehört zum Wort),
  `checkSpruch(id, text)` → `{ ok, soll, ist, stelle }` (Anzahl der Wörter und jeder Anfangsbuchstabe; Umlaute
  zählen nicht als A, O, U), `spruch(state, id)` (gewählter Vorschlag oder eigener Text, sonst Voreinstellung),
  `wortZu(state, id, index)` (das Wort zur n-ten Linie, für die Rückmeldung). `bes` ist abgeleitet und hat
  keine eigene Wahl: Vorschlag oder eigener Spruch von `be-tonarten` ohne das erste Wort.
- Spielstand: neues Feld `sprueche: {}` in `fresh()`, je Kennung `{ wahl: <Nummer des Vorschlags> }` oder
  `{ eigen: "<Text>" }`. Eigener Text höchstens 80 Zeichen, nur gespeichert, wenn `checkSpruch` passt.
  `reset` behält `sprueche` (Einstellung wie Ton und Eingabeart, kein Fortschritt).
- Wählen: in „Lernen“, Tafel „Merkhilfen“ (je Schlüssel) und Tafel „Quintenzirkel“/„Tonarten“ (Kreuze, Be):
  je Merkhilfe die Vorschläge als Auswahl und ein Feld „Eigener Spruch“ mit sofortiger Prüfung („Das 3. Wort
  muss mit H beginnen.“, „Es fehlen 2 Wörter.“). Der gewählte Spruch ist hervorgehoben.
- Anzeigen: Hinweise der Stufen Noten 1, 2, 4, 5 (heute fest im Text; Bass heute ohne Spruch), Lerntafel
  „Merkhilfen“, Rückmeldung in „Noten lesen“ (B3), Hinweis und Hilfen Tonleitern 8 (Reihenfolge), 10 und 11
  (Tonarten), Lerntafel mit dem Quintenzirkel. Dafür bekommen Hinweise und Lerntafeln den Spielstand:
  `level.hint` darf eine Funktion `(ctx) => Text` sein, `card.render(ctx)`; `practice.js` und `learn.js` reichen
  `ctx.state` durch. Pakete lesen den Spielstand nur über `sprueche.js`.
- Sicherheit: Der eigene Text kommt vom Kind. Er wird überall als Text eingesetzt (`textContent` bzw. `esc`),
  nie als HTML. Als Test festhalten (Spruch mit `<b>` und `&`).
- Tonleitern 10: Auf der Startkarte die ganze Reihenfolge zeigen (Fis Cis Gis Dis Ais Eis His / B Es As Des Ges
  Ces Fes) mit dem gewählten Spruch (kleiner Teil von B7; die Teilung der Stufe in „bis 4“ und „5–7“ ist nicht
  Teil dieser Welle).

**B3 – Noten lesen: Frage und Rückmeldung.** Wo: `src/packs/noten.js` (`makeQuestion`, `LEGEND`, Hinweise).
- Frage auf dem Bildschirm: „Wie heißt die Note?“ (`q.prompt`).
- Rückmeldung daneben (`q.reveal`): Name, Lage, bei Linien und Zwischenräumen der Spruch: „G – 2. Linie von
  unten (Es Geht Hurtig Durch Fleiß)“, „A – 2. Zwischenraum von unten (Fritz Aß Citronen-Eis)“, „c' – auf der
  Hilfslinie unter der Zeile“, „d' – unter der Zeile, ohne Hilfslinie“. Reine Funktion `lageText(n, clef)` aus
  `staffPos` (Lagen −2 bis 10), kein abgetippter Text je Note. Bei Vorzeichen: Lage der Note, dann der Name
  („Fis – 1. Zwischenraum von unten, mit ♯“).
- Große Oktave: „G (großes G)“ statt „G (G)“; die anderen Oktaven wie bisher („G (g')“).
- `statKey`, Antwortprüfung und adaptive Auswahl bleiben unverändert.
- Tests: `initials`, `checkSpruch` (alle Vorschläge bestehen; falsche Anzahl, falscher Buchstabe, Bindestrich,
  Apostroph, Umlaut, leer, zu lang); `spruch` mit leerem, altem und neuem Spielstand; `lageText` für alle Noten
  der Stufen 3 und 6; Rückmeldung enthält den **gewählten** Spruch; `load` eines alten Stands ohne `sprueche`;
  `reset` behält die Wahl; `sw.test.js` (neue Datei in `PRECACHE`).
- Akzeptanz: Eigener Spruch eingeben → erscheint im Hinweis der Stufe, in der Rückmeldung und in der Lerntafel,
  bleibt nach Neuladen; falscher Spruch wird mit verständlicher Meldung abgelehnt; Bass-Stufen 4 und 5 zeigen
  Sandras Sprüche.

### Schritt 5 – Notenwerte: Balken (Top 1)

Wo: `src/staff.js` (neu `beamSvg`, `noteSvg` mit `opts.flagless`), `src/packs/notenwerte.js` (`barSvg`,
neu `beamGroups`, Lerntafel `learnHtml`, Hilfetext Stufe 8), `css/style.css`.

**Regeln, nach denen gebaut wird** (Notensatz; Quellen im Commit nennen, Maße messen wie bei den übrigen Zeichen):
- Gebalkt werden nur Achtel und Sechzehntel, die **innerhalb desselben Schlags** aufeinander folgen
  (`beamGroups(els)` rechnet mit den Einsatzzeiten). Kein Balken über eine Pause, kein Balken über eine
  Schlaggrenze. Eine einzelne Achtel in ihrem Schlag behält das Fähnchen (z. B. „4. 8“, „8 r8“, „r8 8“).
- Im 4/4-Takt ist es auch üblich, vier Achtel einer Takthälfte (Schlag 1–2 oder 3–4) unter **einen** Balken zu
  setzen; über die Taktmitte wird nie gebalkt. Beides ist richtig. Gebaut wird **je Schlag** (2 + 2), weil die
  App nach Schlägen zählt; betrifft nur den Takt „2 8 8 8 8“. [OFFEN Sandra], als eine Konstante.
- Achtel mit zwei Sechzehnteln („8 16 16“, „16 16 8“): ein durchgehender Balken über alle drei, ein zweiter nur
  über den beiden Sechzehnteln. In `BARS` kommen genau diese Gruppen vor: „8 8“ (vier Takte), „16 16 8“ und
  „8 16 16“ (je ein Takt). Gruppen, die einen Teilbalken (Stummel) bräuchten (z. B. „16 8 16“, „8. 16“), gibt
  es nicht; als Test festhalten, damit ein neuer Takt auffällt.
- Alle Noten stehen auf h' (Mittellinie), der Hals zeigt wie bisher nach unten, der Balken liegt waagrecht
  unter den Köpfen. Balkendicke, Abstand der beiden Balken und Halslänge an Bravura/Verovio messen
  (ARCHITEKTUR nennt das Verfahren) und in ARCHITEKTUR eintragen; nicht schätzen.
- **Lücke:** Gehört die Lücke zu einer Balkengruppe, verriete ein Balken an den Nachbarn den fehlenden Wert.
  Deshalb zeigt die Aufgabe eine Gruppe, in der die Lücke liegt, ganz mit Fähnchen; in der Auflösung
  (`filled`) und im Ergebnis der Vorführung steht sie mit Balken. Die Abstände ändern sich dabei nicht.
- Damit der Wechsel nicht überrascht: Lerntafel „Notenwerte und Pausen“ bekommt ein Bild „Zwei Achtel mit
  Fähnchen = zwei Achtel mit Balken“ (und „Achtel + zwei Sechzehntel“), ein Satz in den Hilfen der Stufe 8
  („Achtel und Sechzehntel in einem Schlag hängen an einem Balken.“). In den Stufen 1–7 (einzelne Zeichen)
  ändert sich nichts.
- Der Wortlaut „Fähnchen“ bleibt; „Balken“ ist ab jetzt nur noch dieser Balken (siehe Schritt 6, Pausen).
- Akzeptanz: Alle 25 Takte im Browser ansehen (Aufgabe mit jeder Lücke, Auflösung): keine Note mit Fähnchen
  **und** Balken, kein Balken über Pause oder Schlaggrenze, Balken trifft die Halsenden, hell und dunkel,
  gefärbt bei „ok“/„bad“ und in den Farben der Vorführung.
- Tests: `beamGroups` für alle 25 Takte (erwartete Gruppen ausgeschrieben), für jede der 91 Aufgaben: keine
  Gruppe im Fragebild enthält die Lücke; Auflösung enthält die Gruppen des vollen Takts; kein Takt braucht
  einen Teilbalken; Summe der Schläge je Takt weiter 4.

### Schritt 6 – Notenwerte: Zählen, Wortlaut, Vorführungen, Pyramide (Top 2–7, 10)

Wo: `src/packs/notenwerte.js`, `css/style.css`; `src/demo.js` nur, falls die Ergebniskarte einen Satz mehr
braucht.

- **Zählzeiten unter den Noten (Top 2).** Nach der Antwort (`revealSvg` der Stufen 8 und 9) und im Ergebnisbild
  der Vorführung 3 steht unter jedem Zeichen des Takts die Zählzeit, auf der es **beginnt** (x aus `layoutBar`):
  „1“, „+“, „2“ … Sechzehntel, die zwischen den Achteln beginnen, bekommen keine Silbe (wie bisher offen).
  Pausen in Klammern wie bisher (`REST_COUNTS_IN_PARENS`). Vor der Antwort stehen keine Zählzeiten unter den
  Noten (hinter der Lücke verrieten sie den fehlenden Wert). Die Zählleiste darunter bleibt. Höhe der Zeile
  bei Bedarf vergrößern; nichts darf den Hals oder den Balken berühren.
  [OFFEN Sandra] Unter langen Noten nur der Einsatz („1“ unter der halben Note) oder alle Schläge („1 2“)?
  Gebaut wird der Einsatz, als Konstante umschaltbar.
- **„+“ (Top 4).** Das Rechenzeichen bleibt in Rechnungen („1 + ½ = 1½“, immer mit „=“). Die Zählsilbe wird
  abgesetzt: kleiner und grau (`.nw-und`), nie in derselben Zeile wie eine Rechnung, und der Satz „+ heißt
  ‚und‘“ steht im Bild der Zählleiste selbst, nicht nur unter der Tafel. Die Silbe ist eine Konstante
  (`COUNT_SYLLABLES`); ob sie „+“, „u“ oder „und“ heißt, bleibt [OFFEN Sandra] aus Welle 9.
- **Frage Stufe 6 (Top 5).** Frage und Text nach Schritt 1 lauten für punktierte und nicht punktierte Noten
  **gleich** und verraten den Punkt nicht, z. B. Frage „Welcher Notenwert steckt in dieser Note? Einen Punkt
  lässt du zuerst weg.“, nach Schritt 1 „Richtig: Der Notenwert ist die Viertelnote.“ Den Punkt nennt erst die
  Rückmeldung am Ende („… · Punkt: + ½ → 1½ Schläge“ bzw. „kein Punkt“). Stufe 7 fragt schon neutral.
  Test: Für jedes Paar (Viertel, punktierte Viertel usw.) sind Frage und beide Texte nach Schritt 1 gleich.
- **Wort für die Form der ganzen und halben Pause (Top 7).** „Balken“ dort ersetzen (`REST_FEATURES`,
  `HELP_TEXT_REST`, Hinweis Stufe 2/3, Lerntafel). Vorschlag aus der Prüfung „Rechteck“ oder „Block“; in
  Schulbüchern schwankt das Wort. Gebaut wird beschreibend „schwarzes Rechteck“ als eine Konstante
  ([OFFEN Sandra]: ihr Wort aus dem Unterricht). Dazu „hängt unter der zweiten Linie von oben“ zusätzlich zu
  „vierte Linie von unten“ (dieselbe Linie; schneller abzuzählen). Test: kein „Balken“ in Texten zu Pausen.
- **Vorführung 3, Lücke (Top 3).** Die Summenleiste in Schritt 1 ist eine Menge, keine Zeitachse: anders
  zeichnen als die Zählleiste (ohne die grauen Schlagfelder, mit der Überschrift „Summe“ und den Marken 0 bis
  4), damit niemand die leere Stelle hinten für den Ort der Lücke hält. Im Ergebnis ein Satz: „Die Lücke steht
  auf ‚2 +‘, dort steht jetzt die Achtelnote.“ (Zählzeit aus den Einsatzzeiten berechnet.) Die Klammern der
  Pausen und „+ heißt ‚und‘“ werden im Ergebnisbild erklärt, nicht erst unter der Tafel. Bilderzahl bleibt
  n + 4; ändert sie sich doch, Tests und ARCHITEKTUR anpassen.
- **Vorführung 2, Pyramide (Top 6).** Beim Punkt nicht ganze Zeilen hervorheben: ein Kästchen des Notenwerts
  grün, darunter **ein** Kästchen der nächsten Zeile umrandet (die Hälfte), daneben „1 + ½ = 1½“. Gilt für
  punktierte halbe (halbe + eine Viertel), Viertel (+ eine Achtel), Achtel (+ eine Sechzehntel).
- **Pyramide lesbar (Top 10).** Bei 320 px Zeichen mindestens so groß wie die Beschriftung der Notenzeile;
  in Stufe 8 die Pyramide nicht verkleinern (`small` entfällt, Zählleiste und Pyramide untereinander); ganze
  Note mit größerem Zeichen; „Punkt: + die Hälfte“ als eigene, gut lesbare Zeile. Hilfen Stufe 1: leere
  Zellen als „–“ statt „·“.
- Kleinigkeiten aus derselben Prüfung, soweit ohne Rückfrage: Schläge in Rückmeldung und Vorführung der Stufen
  1–3 mit „im 4/4-Takt“ (dort sind Schläge noch nicht eingeführt); Ergebnis-Titel der Vorführung 3 bricht bei
  320 px höchstens zweizeilig um.
- Akzeptanz: je Stufe 4, 6, 8, 9 eine Runde bei 420 und 320 px, hell und dunkel; alle drei Vorführungen bis
  zum Ergebnis; Zählzeiten stehen genau unter den Zeichen (auch mit Balken und Punkt), nichts überlappt.
- Tests: Zählzeit je Zeichen für alle 25 Takte (aus den Einsatzzeiten, Pausen in Klammern, Sechzehntel ohne
  Silbe); keine Zählzeiten im Fragebild; Texte der Stufe 6; Pausen-Wortlaut; Bilderfolgen der Vorführungen 2
  und 3 (Anzahl, markierte Kästchen, Satz zur Lücke für jede der 91 Aufgaben).

### Schritt 7 – Lesbarkeit und Barrierefreiheit (B13, B14)

Wo: `css/style.css`, `src/staff.js` (`pianoSvg`), `src/engine.js` (`helpsHtml`, Knöpfe, Fortschrittspunkte),
`src/packs/tonleitern.js` (Quintenzirkel-Kästchen, Lerntafeln), `src/packs/intervalle.js` und `akkorde.js`
(Beschriftungen der Lerntafeln), `test/css.test.js`.
- **Fokus:** `outline` in `var(--accent)` statt `--accent-soft` (heute etwa 1,2 : 1); mindestens 3 : 1 gegen
  `--bg` und `--surface`, hell und dunkel.
- **Nicht nur Rot/Grün:** nach der Antwort ✓ bzw. ✗ im gewählten Knopf, ✓ im richtigen Knopf, Zeichen auch in
  den Fortschrittspunkten; Teilerfolg (Schritt 0) mit eigenem Zeichen („~“ oder halber Punkt, im Bild
  entscheiden). Zeichen per CSS oder Text, mit `aria-label`.
- **Kontrast Rückmeldetext hell:** `--ok` und `--bad` so abdunkeln, dass Text auf `--bg` und `--surface`
  mindestens 4,5 : 1 hat (Vorschlag der Prüfung: etwa `#157a55` und `#c23a30`; nachrechnen, nicht übernehmen).
  Dunkel ist in Ordnung. Flächen, die dieselben Tokens nutzen (Knöpfe, Punkte, Notenkarte), im Bild prüfen.
- **Klaviatur bei 320 px:** Die Hilfe-Klaviatur zeigt nur den nötigen Ausschnitt (eine Oktave plus das, was die
  Aufgabe braucht) oder wird waagrecht so groß gesetzt, dass Tastennamen und Zählziffern mindestens etwa 9 px
  hoch sind; kein waagrechtes Scrollen der Seite. Markierte schwarze Taste deutlich sichtbar.
- **Tabellen und Beschriftungen:** `.note-label` in Lerntafeln (Intervalle über c', Dreiklangstypen) bei
  320 px mindestens etwa 9 px (größere Schrift oder zwei Zeilen statt einer); Quintenzirkel-Kästchen
  (Tonleitern 10, Lerntafel): Kopfzeile auch über der zweiten Hälfte, nichts versetzt; „As-Dur f-Moll“ mit
  Abstand; Tabelle „Dur-Tonleitern bis 4 Vorzeichen“ ohne Umbruch mitten im Namen.
- Akzeptanz: Bildschirmfotos 320 px dunkel und 420 px hell der genannten Stellen; Tastaturbedienung einer
  ganzen Runde mit sichtbarem Fokus; Graustufen-Bild einer richtigen und einer danebenliegenden Antwort ist
  unterscheidbar.
- Tests (`test/css.test.js`): Kontrast aus den Tokens gerechnet (Fokus ≥ 3 : 1, `--ok`/`--bad`/`--part-ink` ≥
  4,5 : 1 auf ihren Hintergründen, hell und dunkel); alle neuen Tokens an allen drei Stellen definiert; keine
  festen Farben außerhalb von `:root`.

### Schritt 8 – Doku, Cache, Bildschirmfotos

- ARCHITEKTUR (Engine: `waitsAfter`, Klasse `part`, Ein-Schritt-Aufgaben; Notenzeile: ♮, Balken mit Maßen;
  neues Modul `sprueche.js`, Hinweis als Funktion, `render(ctx)`; Fortschritt: Feld `sprueche`), README,
  CLAUDE.md (Stand; feste Entscheidungen vom 24.11.2026), dieser Abschnitt um „Umgesetzt“ ergänzt.
- `sw.js`: Cache **`notenheld-v0.2.0-13`**, `PRECACHE` mit `src/sprueche.js`.
- Bildschirmfotos aller geänderten Stellen (420 hell, 320 dunkel) für die Abschlussprüfung;
  `docs/screens/screenshots.mjs` läuft weiter.

**Spielstände.** Kein Wechsel des Schlüssels (`notenheld.v2`), keine Umstellung mit Marker: Es kommt nur das
Feld `sprueche` dazu (fehlt es, gilt `{}`; `load` füllt es über `fresh()`). Stufen-IDs, `statKey`s, Sterne und
Freischaltung bleiben. Intervalle 3–7: Aufgaben mit nur einem möglichen Intervall haben künftig einen Schritt;
gezählt wird wie bisher je Aufgabe. Test: alter Stand (ohne `sprueche`, mit allen drei Markern) lädt unverändert
und wird nicht neu gespeichert.

**Reihenfolge und Prüfung.**
- Die Schritte 0 bis 8 laufen **nacheinander** auf `korrekturen-10`, je ein eigener Opus-Agent; mehrere fassen
  dieselben Dateien an (`engine.js`, `style.css`, `notenwerte.js`). Nach jedem Schritt prüft Fable (Code,
  `npm test`, Browser 420 und 320 px, hell und dunkel) und lässt nachbessern, bevor der nächste beginnt.
- Jeder Schritt: `npm test` grün, Wortliste (`test/texte.test.js`), keine Konsolenfehler, kein waagrechter
  Überlauf, Commit auf Deutsch. Kein Push ohne Sandras Ja.
- Musiktheorie und Notensatz nicht erfinden: Unsicheres im Commit vermerken und als [OFFEN Sandra] hier
  nachtragen.
- **Abschluss:** Prüfung aus drei Perspektiven (drei getrennte Fable-Prüfer: Lehrkraft, Jugendliche,
  Wissenschaft) mit den Bildschirmfotos aus Schritt 8 und dem Code; je Abschnitt die vier Fragen (inhaltlich
  richtig, übersichtlich, anschaulich, ansprechend). Danach Korrektur (Opus) und Nachprüfung (Fable). Erst dann
  Sandra fragen, ob gepusht wird.

**Offen für Sandra (Welle 10).** Gebaut wird jeweils die genannte Voreinstellung als Konstante.
1. Zählsilbe: „+“, „u“ oder „und“ (aus Welle 9; Voreinstellung „+“, abgesetzt).
2. Zählzeiten unter langen Noten: nur der Einsatz oder alle Schläge; Pausen: Klammer je Silbe oder eine Klammer
   über die ganze Pause (Voreinstellung: Einsatz, Klammer je Silbe).
3. Wort für die Form der ganzen und halben Pause statt „Balken“ (Voreinstellung „schwarzes Rechteck“).
4. Balken: je Schlag (2 + 2) oder vier Achtel einer Takthälfte unter einem Balken (Voreinstellung je Schlag).
5. Merksprüche: Wortlaut „Geh Du Alter Esel Hole Fische“ bestätigen; siebte Tonart und sechstes/siebtes Be ohne
   Spruch lassen?; welcher der drei Sprüche für die Kreuz-Reihe ist die Voreinstellung (bisher der erste);
   bleibt der eigene Spruch beim Zurücksetzen erhalten (Voreinstellung ja)?
6. Reine Prime mit Vorzeichen an beiden Noten (des'–des'): so lassen (Voreinstellung) oder zweites Vorzeichen
   weglassen?
7. Stufen der App anders nennen („Lektion“, „Etappe“), weil „Stufe“ dreifach vorkommt? (nicht in dieser Welle)

**Nicht in dieser Welle (spätere Wellen, je eine Zeile).**
- Welle 11: Wiederholen (Voraussetzungen, „Grundlagen wiederholen“, Wiederholung über Tage, Jahrgang; B9, B16).
- Noten lesen gehirngerecht: Bezugston → Stufen zählen, Hilfen, Vorführung; Namensregel -is/-es und „H mit ♭
  heißt B“, Namensraster (B4), Stufe „Auflösungszeichen“ (B8a).
- Dreiklänge Schritt für Schritt: neues Paket, Umkehrungen vor „Grundton bestimmen“ (A5, B2; Vorgabe Sandra),
  bis zum Dominantseptakkord (Vorgabe Sandra, 25.11.2026, eigener Abschnitt nach Welle 11).
- Moll-Tonleitern (natürlich, später harmonisch und melodisch; B8b).
- Hörstufen: erst hören, dann antworten (B8c); dazu Grundschlag beim Takt-Rhythmus.
- Startseite und Lernen: Pakete einklappbar, Sprungleiste, Tafeln umbenennen (B12); kürzere Vorführungen bzw.
  Einstieg beim gefragten Schritt (B11, Rest).
- Tonleitern 10 teilen (erst bis 4, dann 5–7 Vorzeichen; B7, Rest).
- Notenwerte: eigene Aufgaben zu Balken, Silben für Sechzehntel, Einstiegstest zum Überspringen.

**Entscheidungen Sandra (24.11.2026, nach dem Plan).** Zählsilbe „+“ (vom Rechen-Plus optisch abgesetzt); Zählzeiten: jeder Schlag wird gezeigt; Schläge ohne neuen Einsatz stehen in Klammern, also gehaltene Schläge langer Noten und Pausen (Halbe auf 1: „1 (2)“, Viertelpause auf 3: „(3)“; je Silbe eine Klammer); Balken je Schlag (2 + 2) auch in „2 8 8 8 8“; ganze und halbe Pause: „Rechteck“. Übrige offene Punkte (Merksprüche: Wortlaut „Geh Du Alter Esel Hole Fische“, Ces/Fes ohne Spruch, Voreinstellung Kreuz-Spruch, eigener Spruch bleibt beim Zurücksetzen; reine Prime mit zwei Vorzeichen) nach Voreinstellung des Plans bauen und Sandra im Bericht nennen.

**Umgesetzt (24.11.2026).** Branch `korrekturen-10` von `main` 5b2dd1b (nicht von `notenwerte-neu` 7dcab7c, wie
oben angenommen: Welle 9 war inzwischen auf `main`; Inhalt derselbe plus Pages-Workflow). Plan 0b58319, Sandras
Entscheidungen c838989. Je Schritt ein Opus-Agent, danach eine Prüfung mit eigenem Commit. Cache
`notenheld-v0.2.0-13`. `npm test` am Ende 366 grün, 0 rot. Noch nicht auf `main`.

| Schritt | Umsetzung | Prüfung |
|---|---|---|
| 0 Engine (A1, B10, B11) | 0d92099 | aeef5fd |
| 1 Fachliches (A3, A4, B1, A2-Zeile) | 0dc28c6 | – (Nachtrag ♮-Satz in Intervalle 6 mit Schritt 2) |
| 2 Begriffe (A6, B5, B6, B15) | 753a042 | 55e6ea0 |
| 3 Freischalt-Regel (A7) | 986e5bb | 292f449 |
| 4 Merksprüche (A2, B3) | a64a507 | 2620487 |
| 5 Balken (Top 1) | 1ea16a0 | d6bc7d4 |
| 6 Zählen, Wortlaut, Vorführungen (Top 2–7, 10) | b58bfa3 | 28ee14d |
| 7 Lesbarkeit, Barrierefreiheit (B13, B14) | 4d3c756 | 7d7657b |
| 8 Doku, Cache, Bildschirmfotos | 8ddb7a5 | Commit „Prüfung Schritt 8“ |

Abweichungen vom Plan und Entscheidungen der Prüfer, je Schritt:
- **Schritt 0.** `waitsAfter` und `AUTO_OK_MAX` = 45 wie geplant; Noten lesen 1–8 (richtige Rückmeldungen 14–20
  Zeichen) laufen wie vorher weiter, z. B. Intervalle 4 (53–70 Zeichen) wartet jetzt auch nach „richtig“. Neues
  Feld `level.twoSteps` (Notenwerte 1, 4, 6, 8; Tonleitern 4, 10, 12; Intervalle 3–7) für „Beide Schritte müssen
  stimmen.“; der Zusatz bleibt auch in Stufen, in denen einzelne Aufgaben nur einen Schritt haben. Prüfung:
  **Tonleitern 10 bei C-, G-, F-Dur** zeigte noch einen Schritt mit nur einem Knopf (Bestätigung aus Welle 8) –
  der Schritt entfällt dort ebenfalls, die Frage nennt die Vorzeichnung (`majorSinglePrompt`); Test über alle
  Pakete und Stufen: kein Knopfsatz unter zwei Knöpfen. `--part` steht nur an Rand und Punkt, Schrift in
  `--part-ink`.
- **Schritt 1.** ♮ gemessen (Verovio 6.4.1/Bravura, Leipzig): `NAT_SIZE` 46px, `ACC_DY.natural` 6,
  `ACC_X.natural` −20,5; im Browser geprüft, dass das Zeichen aus Noto Music kommt. 9 Aufgaben mit ♮ in
  `POOL_5`, 18 in `POOL_6` wie erwartet. Quintenzirkel: Namen der Vorzeichen aus `music.js` abgeleitet
  (`keyAccidentals`). Violin-Lerntafel bekam zusätzlich „Unter der Zeile, ohne Hilfslinie: d'“ (wie geplant).
- **Schritt 2.** Intervalltafel: Trennstrich nur unter der Zeile (durch die Linien sähe er wie ein Taktstrich
  aus), Zeilen dafür breiter (viewBox bis etwa 340, Noten etwa 6 % kleiner). Prüfung: „Start“ jetzt in **allen**
  Vorführungen, die Halbtöne zählen (auch `stepDemo`, `scaleDemo`, `keyDemo`), nicht nur Intervalle und
  Tonleitern 12; Lerntafel „parallele Molltonart“ ohne Verweis auf die Intervalle („kleine Terz abwärts“).
  „Stammton“ nur im Hinweis von Tonleitern 4/12 erklärt (reicht).
- **Schritt 3.** Wortlaut „Noch eine richtige Antwort, dann öffnet sich Stufe n.“ / „Noch k richtige
  Antworten, …“ (statt „Noch 1 richtige“), „Ab 8 von 10 …“ ab vier fehlenden, „Die Stufen 2 und 7 sind offen.“
  bei zwei Freischaltungen. Prüfung: `keepStufe` (geschützte Leerzeichen, auch „und 7“) liegt in `engine.js`,
  damit die Startseite nicht die Ansicht „Üben“ importiert. „Stufe n ist offen.“ steht auch nach einer
  schwachen Runde, wenn die Folgestufe schon offen ist (Aussage stimmt; bleibt). `requires`-Satz „Stufe 7 öffnet
  sich ab 8 von 10 in Stufe 1.“ bleibt (derzeit nutzt kein Paket `requires`).
- **Schritt 4.** Wie geplant; `checkSpruch` liefert zusätzlich `grund`, `meldung(r)` formuliert. Prüfung:
  Prüfung, Zählung und Speichern in NFC (zerlegte Umlaute aus eingefügtem Text), Optionsfelder mindestens 44 px
  hoch, die Ring-Tafel „Quintenzirkel“ der Dreiklänge zeigt die gewählten Tonarten-Sprüche mit Leserichtung
  (gewählt wird nur in der Quintenzirkel-Tafel der Tonleitern). Rückmeldung zeigt den ganzen Spruch (`wortZu`
  bleibt ungenutzt bereit); bei Vorzeichen-Noten kein Spruch. Wer einen Vorschlag wählt, verliert den zuvor
  gespeicherten eigenen Text (Plan: wahl **oder** eigen); bei ungültiger Änderung gilt der zuletzt gültige
  eigene Spruch weiter, ohne dass das Feld es sagt.
- **Schritt 5.** Gemessen (Verovio 6.4.1, Bravura, Leipzig gleich): Balken 0,50 LA, Abstand 0,25 LA
  (SMuFL beamThickness/beamSpacing), Außenkante bei unseren 3,5-LA-Hälsen 3,42 LA (Verhältnis zum einzelnen
  Hals wie bei Verovio 3,25 zu 3,33). `bravura_metadata.json` ließ sich nicht laden, Werte aus dem
  Verovio-Rendering. `BEAM_UNIT` = 1 Schlag (Sandra). Prüfung: Sechzehntel direkt vor der Lücke bekommt
  mindestens 23 Einheiten (`GAP_FLAG_ADVANCE`), sonst stieß ihr Fähnchen an den Kasten der Lücke. Balken
  bleibt in der Vorführung schwarz, wenn nur eine Note der Gruppe gefärbt ist (er gehört der Gruppe).
  Fähnchen an der Gruppe mit der Lücke verraten den Wert nicht (geprüft für alle 91 Aufgaben).
- **Schritt 6.** Zählzeiten nach Sandras Regel (`countSyllables`): jede Schlagzahl genau einmal, ohne neuen
  Einsatz in Klammern; **gehaltene „+“ stehen unter den Noten nicht** („+“ ist kein Schlag), in der Zählleiste
  stehen sie als „(+)“ – falls Sandra auch „1 (+) (2) (+)“ will, nur `countSyllables` ändern. Pausenlage:
  „hängt unter der zweiten Linie von oben (das ist die vierte Linie von unten)“ bzw. „sitzt auf der
  Mittellinie“, an `BAR_REST` nachgeprüft. Satz zur Lücke als `result.note` (`demo.js`). Prüfung: „zwischen
  den Zählzeiten „1“ und „1 +““ statt „zwischen „1“ und „1 +““ (2 der 91 Aufgaben); Grenzfälle getestet
  (Note auf „+“ über einen Schlag gehalten „+ (2)“, punktierte Viertel auf „+“, Pausen auf „+“, ganze Note und
  Pause).
- **Schritt 7.** Fokus ein Rahmen für alle Elemente (`:focus-visible`, 3 px `--accent`), hell 5,80/6,56,
  dunkel 6,91/6,16 : 1. `--ok` #157853, `--bad` #b63b32 (nachgerechnet, nicht der Vorschlag der Prüfung),
  neues Token `--on-mark`. Teilerfolg als halb gefüllter Punkt (im Bild entschieden, statt „~“); Punkte rund
  16 × 16 statt Striche (Platz für ✓/✗). Klaviatur: Ausschnitt `fit` ab zwei markierten Tönen und in allen
  Vorführungen; Hilfen mit einem Ton bleiben zweioktavig (Namen 9,6 px), sonst verriete der Ausschnitt die
  Lage. Kleinste Schrift in Grafiken bei 320 px 9,0 px (Dreiklangstypen). Prüfung: Teilerfolg auch in der
  Rückmeldung mit eigenem Zeichen; `--part` hell #b47e08 (auf `--bg` vorher nur 2,66 : 1, jetzt 3,13).
  Bekannt, ohne Änderung: Punkte „noch offen“ blass (tragen keine Rückmeldung), ✓/✗ aus der Systemschrift
  (iOS/Android ungetestet), Fokus an einer weißen Taste der Antwort-Klaviatur dunkel nur 2,7 : 1 (nicht per Tab
  erreichbar).
- **Schritt 8.** ARCHITEKTUR (Engine, Notenzeile, Merksprüche, Fortschritt), README, CLAUDE.md (Stand, feste
  Entscheidungen 24.11.2026; Welle 9 als „auf `main`“ berichtigt), dieser Abschnitt. `sw.js` Cache -13;
  `test/sw.test.js` prüft jetzt zusätzlich, dass `PRECACHE` genau den Dateibaum (src/, css/, fonts/, icons/,
  Shell, Manifest) abdeckt und die Version mindestens -13 ist. Bildschirmfotos für die Abschlussprüfung außerhalb
  des Repos (420 px hell, 320 px dunkel, mit Verzeichnis). Prüfung: Doku gegen den Code geprüft (alle
  genannten Namen und Werte vorhanden; in ARCHITEKTUR klargestellt, dass „Blitz“ sein eigenes `DELAY_BAD`
  behält). **Zählleiste der Hilfen in Notenwerte 8 ragte bei 320 px 26 px über ihren Rahmen** (letztes
  „+“-Feld und der Satz „+ heißt ‚und‘“): unter 380 px Felder 20 statt 22 px, engere Zellen, die Spalte der
  Abbildung darf schrumpfen. Neu `docs/screens/ueberlauf.mjs`: sucht im Browser bei 320 px und 420 px in allen
  Stufen aller Pakete (Startkarte, Hilfen offen, nach der Antwort, Vorführungen), in „Lernen“, Blitz und
  Statistik jedes Element, das über seinen Rahmen hinausragt – nach der Korrektur kein Treffer (auch 360 px).
  Rechnung für die Zählleiste zusätzlich in `test/css.test.js`. `npm test` 366 grün.

**Offen für Sandra (Welle 10, nach der Umsetzung).** Gebaut ist jeweils die Voreinstellung; Punkte 1–4 der
Liste oben hat Sandra am 24.11.2026 entschieden.
1. Wortlaut „Geh Du Alter Esel Hole Fische“ (verbreitet, regional verschieden) bestätigen.
2. Ces-/Fes-Be und die siebte Tonart (Cis-/Ces-Dur) ohne Spruch lassen? (Die App zeigt die Reihe selbst.)
3. Voreinstellung des Kreuz-Spruchs: bisher der erste („Fünf Cowboys Gehen Durch Alle Einkaufs-Hallen“).
4. Eigener Spruch bleibt beim Zurücksetzen erhalten (Voreinstellung ja).
5. Reine Prime des'–des': ♭ an beiden Noten lassen (Voreinstellung) oder das zweite weglassen?
6. Wortlaut der Pausenlage „hängt unter der zweiten Linie von oben“ (dazu „das ist die vierte Linie von
   unten“) – oder ihr Wort aus dem Unterricht.
7. Stufen mit gemischtem Weiterlaufen: In Tonleitern 10/11 und Akkorde 3, 5, 6 gehen nur ein Teil der richtigen
   Antworten von selbst weiter (etwa 54 %, 59 %, 36 %, 85 %), weil die Grenze am Text hängt (`AUTO_OK_MAX` 45).
   Nach dem Test mit Kindern: Grenze je Stufe statt je Text? – Nach der Abschlussprüfung je Stufe gebaut
   (`okWaits`, siehe unten); bestätigen oder zurück.
8. „Stufe n ist offen.“ steht auch nach einer schwachen Runde, wenn die Folgestufe schon offen ist (stimmt,
   kann aber überraschen).
9. Benennung „Stufe“ (Stufe der App, Notenstufe, Stufe der Tonleiter): umbenennen („Lektion“, „Etappe“)? Nicht in
   dieser Welle.
10. Gehaltene „+“ unter langen Noten: bisher nur Schlagzahlen („1 (2)“), nicht „1 (+) (2) (+)“.

**Abschlussprüfung und Korrektur (24.11.2026).** Drei getrennte Prüfer (Lehrkraft, Jugendliche, Wissenschaft) mit
den Bildschirmfotos aus Schritt 8 und dem Code, Stand 0ea360b: kein A-Befund; alle in Welle 10 behobenen Befunde
bestätigt. Die B-Befunde (zusammen 23, viele doppelt) sind in einer Korrekturrunde behoben, je ein Commit
„Korrektur nach Prüfung aus drei Perspektiven: …“:
- Antwortknöpfe brechen nicht mehr mitten im Wort, Rahmen immer 2 px (kein Springen nach der Antwort);
  „Vorführen“ auf Handys unter dem Hilfetext; Hilfen bis 599 px (vorher 380) unter den Antwortknöpfen (ded8393).
- Noten lesen: Wort des Merkspruchs zur Stelle der Note hervorgehoben (`revealParts`, als Text), Vorzeichen-Noten
  „mit ♭: aus H wird B“, Hinweis Stufe 7 mit -is, Dis, Es, As, Des und „aus H wird B“, Bass-Satz „Dieselbe Linie
  wie im Violinschlüssel …“ (d0c9726).
- Starttaste „S“ statt „0“, `COUNT_RULE` erklärt es (deee740).
- Notenwerte: Sechzehntel-Zeile der Pyramide gebalkt je Schlag statt leer, Brüche größer, Pausen-Hilfe mit
  Zeichen nach der Antwort, Pausen-Rückmeldung mit Merkmal, weiches Trennzeichen in der Lerntafel,
  „Zählzeiten ohne neuen Ton“, Satz zur Takthälfte unter Balken, Startkarte Stufe 1 als Liste (e462864).
- Tonleitern: Startkarte 10 kurz (Reihen und Sprüche in den Hilfen), 4 und 12 nummeriert, „dieselben
  Buchstaben wie bei den Kreuzen, rückwärts: H E A D G C F (H mit ♭ heißt B)“, Stufe 1–3 daneben mit Grund
  (c2f6c09).
- Intervalle 3 und 5: Startkarten in kurzen Zeilen (56180be).
- Dreiklänge: Umkehrung mit Knopfnamen und Ton („Unten liegt H, die Quinte des E-Dur-Dreiklangs“), Startkarte
  Quintenzirkel mit Vorzeichnung (382fed6).
- Weiterlaufen nach „richtig“ je Stufe statt je Text (`okWaits`; offener Punkt 7 damit nach Voreinstellung
  „je Stufe“ gebaut, nach dem Kindertest prüfen; neu wartend auch Notenwerte 3 und 10) (7b41e03).
Nachprüfung der Korrekturrunde (24.11.2026): alle B-Befunde bestätigt behoben; zwei Entscheidungen nachgeschärft:
- Weiterlaufen je Stufe bleibt. Notenwerte 3 und 10 laufen aber wieder von selbst weiter (`autoNext: true`): Nur ein
  Text („Richtig! Sechzehntelpause (¼ Schlag im 4/4-Takt)“, 48 Zeichen) lag 3 Zeichen über der Grenze; die Stufen
  gleichen den Stufen 5, 7, 9, die weiterlaufen. Es warten nach „richtig“: Tonleitern 11, Dreiklänge 3, 5, 6.
- Startkarte Tonleitern 10: Die ganze Reihenfolge mit dem gewählten Spruch steht wieder auf der Startkarte, wie
  oben verlangt, in zwei kurzen Zeilen („♯: Fis Cis Gis Dis Ais Eis His („…“)“, „♭: B Es As Des Ges Ces Fes
  („…“ bis Ges)“); Erklärung der Be-Reihe und Tonarten-Sprüche bleiben in den Hilfen (bei 320 px 16 statt rund
  20 Zeilen, gegliedert).
Nicht geändert (Entscheidungen Sandra bzw. offen): Pausenlage-Wortlaut (Punkt 6), reine Prime mit zwei ♭
(Punkt 5), Zählleiste „(+)“ (Punkt 10), Balken je Schlag. C-Befunde (Feinschliff, spätere Wellen) bleiben in
den Berichten. `npm test` 374 grün, `docs/screens/ueberlauf.mjs` 0 Treffer bei 320 und 420 px. Cache bleibt
`notenheld-v0.2.0-13` (noch nicht veröffentlicht).

## Welle 11: Wiederholen (Voraussetzungen, Grundlagen wiederholen, Wiederholung über Tage, Jahrgang über den Lehrkraft-Link)

Ausgangsstand: Branch `wiederholen-11` (von `main` 2f3dfe8, Cache `notenheld-v0.2.0-13`, 374 Tests grün).
Grundlage: KONZEPT-gehirngerecht, „Wiederholen ist der Kern“ und „Jahrgang“ (Sandra, 24.11.2026), Mängelliste B9
und B16, Bericht Wissenschaft („Adaptive Auswahl und Stufenfolge als Ganzes“), Sandras Antworten vom 24.11.2026
(21:25) und ihre Wünsche vom 25.11.2026 (10:38, W1–W4). Die Abschnitte 1 bis 5 sind das Konzept (mit den
Entscheidungen eingearbeitet), Abschnitt 6 ist der **Feinplan** je Schritt, Abschnitt 7 hält die Entscheidungen
fest, Abschnitt 8 ist die Liste „Offen für Sandra“.

**Leitsätze (Sandra).**
1. Schülerinnen und Schüler vergessen immer wieder. Die App ist dafür da, dass jede und jeder wiederholen kann,
   was für das Neue gebraucht wird.
2. Jede Stufe kennt ihre Voraussetzungen.
3. **Nichts Gelerntes wird je gesperrt.** Keine Regel dieser Welle schließt eine Stufe, die offen war; fällige
   Wiederholungen sind ein Angebot, nie eine Schranke; der Jahrgang ordnet und öffnet, er sperrt nicht.
4. Alles bleibt auf dem Gerät: nur `localStorage`, kein Server, kein Konto.

**Entscheidungen Sandra (24.11.2026, verbindlich).**
1. Abstände 1 · 3 · 7 · 14 · 30 Tage; Runden mit 10 Aufgaben („Wiederholen“) bzw. 6 Aufgaben („Grundlagen
   wiederholen“).
2. Die Wiederholung steht auf der Startseite ganz oben.
3. Eine Wiederholungsrunde zählt für Tagesserie und Erfahrungspunkte wie eine normale Runde.
4. Das Paket „Intervalle“ kommt **vor** „Tonleitern“ (Reihenfolge überall: Startseite, Lernen, Statistik, Doku).
5. Jahrgänge 5 bis 13; Zuordnung der Stufen nach dem LehrplanPLUS (Gymnasium Bayern, Musik), Tabelle in 4.
6. Der Jahrgang wird **nur über den Lehrkraft-Link** gesetzt, geändert oder entfernt, nicht frei in der App.
7. Link **und** QR-Code für die Klasse (QR-Code im Gerät erzeugt, ohne Abhängigkeit, ohne Netz).
8. Mit gesetztem Jahrgang sind auch die Stufen innerhalb von „Jetzt dran“ sofort offen.
9. Die Runde heißt „Wiederholen“; „Grundlagen wiederholen“ bleibt.

**Wünsche Sandra (25.11.2026) – die ersten Schritte dieser Welle.**
- W1 Notenwerte: Die Frage „Wie viele Schläge im 4/4-Takt?“ klingt nach der Zahl der Schläge im ganzen Takt.
  Gemeint ist die Dauer der Note in Schlägen (im 4/4-Takt ist ein Schlag eine Viertel). Ein eindeutiger Wortlaut,
  überall gleich (Schritt 1).
- W2 „Nächste Aufgabe“ erscheint doppelt, wenn die Vorführung offen ist. Nur einmal zeigen, in allen Paketen
  (Schritt 0).
- W3 „Lernen“ mit Reitern je Inhalt (Schritt 2).
- W4 Dreiklänge bis zum Dominantseptakkord: nur als Vorgabe für das spätere Paket „Dreiklänge Schritt für
  Schritt“ notiert (eigener Abschnitt nach dieser Welle), nicht bauen.

**Übersicht: Schritt → Inhalt.**

| Schritt | Inhalt | Dateien (Schwerpunkt) |
|---|---|---|
| 0 | W2: „Nächste Aufgabe“ nur einmal | `engine.js`, `test/engine.test.js`, `ueberlauf.mjs` |
| 1 | W1: Notenwerte – Dauer in Schlägen, ein Wortlaut | `packs/notenwerte.js`, Tests |
| 2 | W3: „Lernen“ mit Reitern | `views/learn.js`, `index.html`, `style.css`, Pakete (`tab`) |
| 3 | Paketreihenfolge: Intervalle vor Tonleitern | `packs/index.js`, Tests, Skripte, Doku |
| 4 | Örtliches Datum, Felder `rep` und `klasse`, Karteikasten als reine Logik | `store.js`, neu `repeat.js` |
| 5 | Voraussetzungen in allen Paketen | Pakete (`needs`, `skill`), `repeat.js` |
| 6 | Engine: gemischte Runde | `engine.js`, `store.js`, `index.html` |
| 7 | „Grundlagen wiederholen“ und Fehlermuster | `views/practice.js`, `repeat.js` |
| 8 | Wiederholung über Tage: Karte „Heute“, Runde „Wiederholen“, Statistik | `views/home.js`, `practice.js`, `stats.js` |
| 9 | Gewichtete Auswahl in Intervalle und Tonleitern, Gewicht nach Tagen | `adapt.js`, Pakete |
| 10 | QR-Code-Modul | neu `qr.js` |
| 11 | Jahrgang: Tabelle, Link, Bestätigung, Öffnen | neu `klasse.js`, `store.js`, `app.js` |
| 12 | Lehrkraft-Seite mit Link und QR-Code, Abschnitte der Startseite | neu `views/lehrkraft.js`, `home.js` |
| 13 | Doku, Cache -14, Bildschirmfotos, Überlauf, Lauf über 40 Tage | Doku, `sw.js`, `docs/screens/*` |

### 1. Datenmodell

**Voraussetzungen (im Code der Pakete, nicht im Spielstand).**
- Neues Feld `level.needs = ["<Stufen-ID>", …]`: die **direkten** Voraussetzungen einer Stufe. Ohne das Feld gilt
  die Voreinstellung: die nächste frühere Stufe **ohne Hilfen** im selben Paket (gibt es keine: keine
  Voraussetzung). Ein gesetztes `needs` ersetzt die Voreinstellung ganz (`needs: []` = keine).
- Regeln (als Tests): Jede genannte ID gibt es. Jedes Ziel ist eine Stufe **ohne Hilfen** (dort wird abgerufen,
  nicht abgelesen). Jedes Ziel liegt im selben Paket weiter vorn oder in einem **früheren** Paket (Reihenfolge
  `PACKS`, seit dieser Welle Intervalle vor Tonleitern). Damit hat der Graph keinen Kreis.
- Je Denkschritt (optional): `steps[i].needs` an der Aufgabe bzw. `level.stepNeeds = [[…], […]]` an der Stufe
  (gilt für alle Aufgaben der Stufe). Damit weiß die App, welche Grundlage zu welchem Schritt gehört (für die
  Fehlermuster, siehe 2).
- `level.skill` (kurzer Text, was man in dieser Stufe kann, z. B. „Noten mit Vorzeichen“): steht in der Zeile
  „Dafür brauchst du: …“. Fehlt er, gilt der Titel der Stufe.
- Neues reines Modul `src/repeat.js` (siehe Schritte 4, 5, 7).

**Kanten** (am 25.11.2026 an den Aufgabenvorräten nachgeprüft: Schlüssel, Vorzeichen und Knöpfe jeder Stufe aus
je 400 erzeugten Aufgaben; alle genannten IDs gibt es; Reihenfolge der Pakete: Noten lesen, Notenwerte und
Pausen, Intervalle, Tonleitern, Dreiklänge und Quintenzirkel). Die Tabelle nennt **jede** Stufe; sie ist die
Vorgabe für `needs` und wird als Ganzes getestet.

| Stufe | braucht (`needs`) | weil (am Vorrat geprüft) |
|---|---|---|
| `noten-1`, `-2`, `-4`, `-5` | – | Einstieg je Schlüssel (Linien, Zwischenräume) |
| `noten-3` | `noten-1`, `noten-2` | 13 Noten: Linien, Zwischenräume und Hilfslinien |
| `noten-6` | `noten-4`, `noten-5` | dasselbe im Bassschlüssel |
| `noten-7` | `noten-3` | 8 Noten mit ♯/♭ im Violinschlüssel |
| `noten-8` | `noten-3`, `noten-6`, `noten-7` | beide Schlüssel, alle Lagen, Vorzeichen |
| `notenwerte-1`, `-2`, `-3` | – | Einstieg (1 und 2 mit Hilfen, 3 ist die erste ohne) |
| `notenwerte-4`, `-5` | `notenwerte-3`; Stufe 4: Schritt 1 → `notenwerte-3` | Dauer setzt das Erkennen von Noten und Pausen voraus |
| `notenwerte-6` | `notenwerte-3`, `notenwerte-5`; Schritt 1 → `-3`, Schritt 2 → `-5` | Notenwert ohne Punkt erkennen; Dauer |
| `notenwerte-7` | `notenwerte-5` | Dauer ohne Punkt |
| `notenwerte-8`, `-9` | `notenwerte-5`, `notenwerte-7`; Schritt 1 und 2 (Stufe 8) → beide | Dauern zusammenzählen, auch punktierte; Wert zur Dauer |
| `notenwerte-10` | `notenwerte-3`, `-5`, `-7`, `-9` | mischt genau diese vier Stufen |
| `intervall-1` | `noten-3` | nur Violinschlüssel, keine Vorzeichen (0 von 400), c' bis a'' |
| `intervall-2` | `noten-3`, `noten-6` | beide Schlüssel, keine Vorzeichen, E bis a'' |
| `intervall-3`, `-4` | `intervall-2`, `noten-7`; Schritt 1 → `intervall-2` | Grobbestimmung = Notenstufen zählen; Noten mit Vorzeichen. Schritt 2 (Halbtöne zählen) wird in Stufe 3 selbst mit Klaviatur und Tabelle eingeführt, siehe Hinweis unten |
| `intervall-5`, `-6` | `intervall-4`; Schritt 1 → `intervall-2`, Schritt 2 → `intervall-4` | rein, klein, groß vor vermindert und übermäßig |
| `intervall-7` | `intervall-6`; Schritt 1 → `intervall-2`, Schritt 2 → `intervall-6` | abwärts, mit verminderten und übermäßigen |
| `intervall-8` | `intervall-6`, `noten-7` | bestimmen vor bauen (gebaut werden auch verminderte und übermäßige); Schreibweise der Namen |
| `intervall-9` | `intervall-7`, `noten-7` | auf- und abwärts bauen |
| `intervall-10` | `intervall-9` | Fehler in gebauten Intervallen finden |
| `tonleitern-1` | `noten-3`, `noten-6` | C-Dur in **beiden** Schlüsseln (c bis c''), ohne Vorzeichen |
| `tonleitern-2` | `noten-7` | G-, D-, F-, B-Dur im Violinschlüssel, jede Aufgabe mit Vorzeichen an den Noten |
| `tonleitern-3` | `noten-6`, `noten-7` | 9 Tonarten, beide Schlüssel, Vorzeichen an den Noten |
| `tonleitern-4`, `-5` | `tonleitern-3`, `noten-7`; Stufe 4: Schritt 1 → `tonleitern-3`, Schritt 2 → `noten-7` | Ganz-/Halbtonschritt; Namen mit Vorzeichen |
| `tonleitern-6`, `-7` | `tonleitern-5` | falschen Ton finden setzt die Dur-Tonleitern voraus |
| `tonleitern-8`, `-9` | `tonleitern-5` | Vorzeichen der Tonleiter ablesen (nicht `-7`: „passt nicht“ wird dafür nicht gebraucht) |
| `tonleitern-10`, `-11` | `tonleitern-9` | Tonart aus den Vorzeichen setzt die Vorzeichen der Tonleitern voraus |
| `tonleitern-12`, `-13` | `intervall-2`, `tonleitern-3`; Stufe 12: Schritt 1 → `intervall-2`, Schritt 2 → `tonleitern-3` | Terz abwärts als drei Notenstufen; drei Halbtöne zählen. Mit „Intervalle vor Tonleitern“ zeigt die Kante jetzt auf ein früheres Paket |
| `akkorde-1` | `intervall-4`, `noten-8` | große und kleine Terz (KONZEPT: „Dreiklänge → Terzen“); Dreiklänge in beiden Schlüsseln mit Vorzeichen |
| `akkorde-2` | `akkorde-1`, `intervall-4` | vier Typen aus großen und kleinen Terzen |
| `akkorde-3` | `noten-8` | Grundton in der Grundstellung: prüft das Notenlesen (Vorgabe Sandra, 20.11.) |
| `akkorde-4` | `akkorde-1`, `intervall-2` | Sexte bzw. Quarte und Sexte über dem Basston (Notenstufen zählen) |
| `akkorde-5` | `tonleitern-11` | Tonarten bis 7 Vorzeichen |
| `akkorde-6` | `tonleitern-9`, `akkorde-2` | Tonleiter mit Vorzeichen; Dreiklangstypen (VII. Stufe vermindert) |

Hinweis zur geänderten Reihenfolge: Im Entwurf verwies Schritt 2 der Intervalle 3/4 („Halbtöne zählen“) auf
`tonleitern-3`. Seit „Intervalle“ vor „Tonleitern“ steht, zeigte das auf ein späteres Paket und entfällt. Wer in
Intervalle 4 (ohne Hilfen) im zweiten Schritt danebenliegt, bekommt Stufe 3 (dieselbe Aufgabe mit Klaviatur und
Tabelle) angeboten, nicht eine Tonleiter-Stufe. Offen für Sandra (Abschnitt 8): Sollen die Stufen „Ganz- und
Halbtonschritte“ (heute Tonleitern 1–3) vor Intervalle 3 liegen?

Das Paket „Dreiklänge Schritt für Schritt“ bringt seine Kanten selbst mit (Terzen schichten → `intervall-4`).

**Spielstand (`notenheld.v2`, nur zusätzliche Felder, kein neuer Schlüssel).**
- `rep: { "<Stufen-ID>": { fach: 1…5, faellig: "JJJJ-MM-TT", zuletzt: "JJJJ-MM-TT" } }` – Wiederholung über Tage,
  je Stufe ohne Hilfen (siehe 3). Wird beim Zurücksetzen gelöscht (Fortschritt).
- `klasse: null | { jahrgang: 5…13, zweig: "mug" | null, dran: { noten: 8, notenwerte: 10, intervalle: 4, … } }`
  – über den Lehrkraft-Link gesetzt (siehe 4). `dran` wird beim Übernehmen vollständig eingetragen (nicht bei
  jedem Laden aus der Tabelle neu berechnet), damit ein Update der Tabelle die Einstellung nicht stillschweigend
  ändert. **Bleibt beim Zurücksetzen erhalten.**
- `klasseOffen: { noten: 8, intervalle: 10, … }` (Korrektur nach der Prüfung, W-A1): Hochwassermarke, je Paket das
  höchste je übernommene „dran“. Wächst nur (`setKlasse` nimmt das Maximum, `clearKlasse` und ein niedrigerer
  Jahrgang lassen sie stehen); `isUnlocked` liest sie. Gehört zur Einstellung: **bleibt beim Zurücksetzen erhalten**
  wie `klasse`. Alte Stände mit Jahrgang bekommen beim Laden die Marke = aktuelles „dran“.
- `basicsOk: { "<Stufen-ID>": "JJJJ-MM-TT" }` (Korrektur W-B4): je Voraussetzung der Tag, an dem in einer
  Grundlagen-Runde alle ihre Aufgaben stimmten. Fortschritt (wird beim Zurücksetzen gelöscht).
- Vorhanden und endlich genutzt: `notes[key].last` und `.hist` (je Aufgabe bzw. Note).
- Einmalige Umstellung mit Marker `"wiederholen"`: Für jede schon geschaffte Stufe ohne Hilfen (beste Runde
  ≥ 8) entsteht ein Eintrag in Fach 1. Die Fälligkeiten werden verteilt: Stufen in der Reihenfolge der Pakete
  (Grundlagen zuerst), je Tag höchstens so viele, wie eine Wiederholungsrunde fasst (3), beginnend heute.
- Datum: `today()` rechnet heute in UTC (der Tag wechselt in Malaysia um 8 Uhr morgens, in Bayern um 1 bzw.
  2 Uhr nachts). Für Fälligkeiten und die Tagesserie gilt künftig das **örtliche Datum**; alte Einträge bleiben
  gültig, die Serie reißt bei der Umstellung nicht ab (Schritt 4).

### 2. „Grundlagen wiederholen“

**Was es ist.** Eine kurze Runde (Startwert 6 Aufgaben) aus den direkten Voraussetzungen einer Stufe, gleich
verteilt, innerhalb jeder Voraussetzung bevorzugt die Aufgaben, die noch nicht sitzen oder lange nicht dran
waren. Ohne Hilfen, mit Auflösung und Warten nach „daneben“ (Welle 10). Es gibt Erfahrungspunkte (10 je richtige
Antwort) und die Runde zählt für die Tagesserie, aber es gibt keine Sterne und keine Freischaltung; jede Antwort
zählt in der Statistik ihrer eigenen Stufe. Der Karteikasten (siehe 3) ändert sich durch diese Runde nicht –
mit einer Ausnahme (Korrektur W-B4): Eine **fällige** Voraussetzung mit mindestens 3 Aufgaben in der Runde, die
bestanden ist, zählt als ihre Wiederholung (ein Fach weiter); nicht bestanden ändert nichts.

**Technische Voraussetzung.** Die Engine führt heute eine Runde für genau eine Stufe (Eingabeart, `check`,
Ziffern, Namensraster hängen an der Stufe). Für gemischte Runden trägt jede Aufgabe ihre Herkunft (`q.from` =
Stufe); die Engine stellt Eingabe und Prüfung je Aufgabe um. Das ist der größte Eingriff dieser Welle (Schritt 6,
vor allem, was darauf aufbaut), mit Tests für jede Eingabeart im Wechsel (Buchstaben, Klaviatur, Namensraster, Auswahlknöpfe, zwei
Schritte).

**Wann es angeboten wird.**
1. **Auf der Startkarte jeder Stufe mit Voraussetzungen**, immer sichtbar und unaufdringlich: „Dafür brauchst
   du: Noten mit Vorzeichen · Notenstufen zählen (Prime bis Oktave)“ und der Knopf „Grundlagen wiederholen (6 Aufgaben)“. Hervorgehoben
   (als Empfehlung vor „Runde starten“), wenn eine Voraussetzung nie gespielt wurde, fällig ist (siehe 3) oder
   zuletzt unter 8 von 10 lag. Nie Pflicht.
2. **Nach einer Runde mit weniger als 5 Richtigen** (kein Stern): auf der Ergebniskarte als erster Knopf.
3. **Nach Fehlern, die auf eine Lücke deuten.** Die Runde merkt sich je Voraussetzung, wie oft der zugehörige
   Denkschritt daneben lag (`stepNeeds`; bei einschrittigen Stufen `level.needs` als Ganzes). Ab drei
   solchen Fehlern in einer Runde (Startwert) nennt die Ergebniskarte den Grund und bietet genau diese Grundlage
   an: „Dreimal lag der erste Schritt daneben (Notenstufen zählen). Das übst du in Intervalle, Stufe 2.“ Knöpfe:
   „Grundlagen wiederholen“ und „Stufe 2 öffnen“. Erste Muster (aus den Rückmeldungen, die es schon gibt):
   - Intervalle 3–7: Schritt 1 daneben („Die Halbtöne stimmen, die Zahl nicht“) → `intervall-2`; Schritt 2
     daneben → in Stufe 5/6 `intervall-4`, in Stufe 7 `intervall-6`; in Stufe 4 keine Grundlage, sondern das
     Angebot „Stufe 3 mit Hilfen üben“ (Stufe 3 hat die Hilfen selbst).
   - Tonleitern 4: Schritt 1 daneben („Der Ton stimmt, der Schritt nicht“) → `tonleitern-3`; Name daneben →
     `noten-7`. Tonleitern 5 (ein Schritt): beide als Ganzes.
   - Tonleitern 12: Stammton daneben → `intervall-2`; Molltonart daneben → `tonleitern-3`. Tonleitern 13 (ein
     Schritt): beide als Ganzes.
   - Notenwerte 4, 6: Notenwert daneben → `notenwerte-3`; Notenwerte 8: Zählen daneben → `notenwerte-5`/`-7`.
   Feinere Muster (z. B. „immer einen Halbton zu viel“ = Starttaste mitgezählt) brauchen die gewählte Antwort im
   Rundenprotokoll und sind eine Ausbaustufe (nicht in dieser Welle).
4. Eine geöffnete, aber nie gespielte Voraussetzung (z. B. über den Jahrgang, siehe 4) zählt als „nie gespielt“
   und führt zu Punkt 1.

Das Angebot verschwindet für diese Stufe, sobald die Grundlagen-Runde mit höchstens einem Fehler gespielt wurde,
und kommt wieder, wenn einer der Auslöser erneut zutrifft. Seit der Korrektur W-B4 zählt gezeigtes Können auch je
Voraussetzung: Stimmten alle Aufgaben einer Voraussetzung, gilt für sie in **jeder** Stufe, die sie braucht, der
spätere Tag aus diesem und dem Merker der Stufe (Intervalle 4 empfiehlt nach fehlerfreien Grundlagen zu Intervalle 3
nicht noch einmal dasselbe).

### 3. Wiederholung über Tage

**Warum so.** Gut belegt sind zwei Dinge: Verteiltes Üben über Tage behält man besser als dieselbe Menge am
Stück, und selbst abrufen (eine Aufgabe lösen) wirkt stärker als noch einmal ansehen. Beides nennt auch der
Bericht Wissenschaft. Ob wachsende Abstände gleichmäßigen überlegen sind, ist in der Forschung nicht eindeutig;
wachsende Abstände sind aber sparsam (Sicheres kommt selten, Wackliges oft) und das übliche einfache Verfahren
(Karteikasten nach Leitner). Aufwendigere Verfahren mit Werten je Karte (SM-2, FSRS) passen hier schlecht: Die
Vorräte sind groß (bis 1198 Aufgaben je Stufe) und es geht um Fertigkeiten, nicht um einzelne Fakten.

**Einheit ist die Stufe ohne Hilfen**, nicht die einzelne Aufgabe. Innerhalb der Stufe wählt die vorhandene
gewichtete Auswahl (`adapt.js`) die Aufgaben.

**Karteikasten mit fünf Fächern.** Abstände (Startwerte, als Konstante, nach dem Test mit Kindern nachstellen):

| Fach | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| wieder fällig nach | 1 Tag | 3 Tagen | 7 Tagen | 14 Tagen | 30 Tagen |

- Eine Stufe kommt in Fach 1, sobald sie geschafft ist (beste Runde ≥ 8), fällig am nächsten Tag. Stufen mit Hilfen kommen nicht in
  den Kasten; für sie steht die Stufe ohne Hilfen danach.
- **Wiederholungsrunde „Wiederholen“** (10 Aufgaben): aus den am längsten fälligen Stufen, höchstens **drei**
  Stufen je Runde (4 + 3 + 3 Aufgaben; bei zwei fälligen Stufen 5 + 5, bei einer 10), gemischt (vermischtes
  Üben). Stufen mit nur zwei Antwortknöpfen (Raten) bekommen den größeren Anteil, mindestens 4 Aufgaben.
  Urteil je Stufe: bei n Aufgaben höchstens ⌊n / 5⌋ Fehler → „sitzt“, ein Fach weiter, fällig nach dem neuen
  Abstand (bei 3 oder 4 Aufgaben also alle richtig, bei 5 eine daneben erlaubt, bei 10 zwei – das entspricht
  8 von 10). Sonst ein Fach zurück (nicht unter 1), morgen wieder fällig, und die Ergebniskarte bietet die Stufe
  zum Üben an. **Korrektur nach der Prüfung (26.11.2026):** Genau ein Fehler, nicht bestanden (bei 3 oder 4
  Aufgaben) → „fast“: Fach bleibt, morgen wieder fällig; ein Fach zurück erst ab zwei Fehlern (W-B2). Ratestufen
  (`guess`) „sitzen“ erst bei höchstens 2 · ⌊n / 10⌋ Fehlern (4 und 5 Aufgaben: alle richtig, 10: zwei daneben), so
  besteht Raten höchstens in 6,3 % der Runden (W-B1); ein Fehler ist dort „fast“. Die Zeile der Ergebniskarte nennt
  die Zahl: „Notenwerte 5 · 2 von 3 · ↻ fast · morgen noch einmal“ (W-B2/J-B3). Die Runde zählt für Tagesserie und Erfahrungspunkte wie eine normale Runde (10 je richtige
  Antwort und der Bonus 20 · Sterne nach `starsFor`); Sterne werden bei keiner Stufe eingetragen.
- Eine normale Runde in einer fälligen Stufe mit ≥ 8 Richtigen zählt wie eine bestandene Wiederholung. Ist die
  Stufe nicht fällig, ändert die Runde das Fach nicht (viel am selben Tag soll den Abstand nicht verlängern).
  Korrektur W-B7: Mit weniger als 8 Richtigen in einer nicht fälligen Stufe ist sie morgen wieder fällig
  (`faellig = min(faellig, morgen)`, Fach bleibt; „Wiederholung: morgen noch einmal.“).
- Uhr vor- und zurückgestellt (Korrektur W-C1): Ein Eintrag mit `zuletzt` nach heute oder `faellig − heute` über
  dem Abstand seines Fachs gilt heute als fällig (ein Tag Spielraum für Reisen nach Westen; Einträge der Umstellung
  mit `zuletzt: null`: Grenze 30 Tage).
- Fach 5 ist nicht „fertig“: Die Stufe kommt weiter alle 30 Tage (Leitsatz 1).
- Nach langer Pause (Ferien) ist vieles fällig. Die App zeigt dann nicht die ganze Menge als Schuld, sondern
  immer nur die nächste Runde; die Reihenfolge ist „am längsten fällig zuerst“, Grundlagen vor dem, was auf
  ihnen aufbaut (Kanten aus 1).
- **Auswahl der Aufgaben:** `pickWeighted` wirkt heute nur in „Noten lesen“. `statKey`s schreiben außerdem
  „Intervalle“ und „Tonleitern“ (nachgeprüft: „Notenwerte und Pausen“ und „Dreiklänge“ schreiben keine). Künftig
  gewichten auch Intervalle und Tonleitern (Schritt 9); dazu steigt das Gewicht einer sicheren Aufgabe mit den
  Tagen seit `last` (Startwert: ab 7 Tagen wie „neu“). „Nie dieselbe Aufgabe zweimal hintereinander“, der
  Zufallsanteil und die Regeln der Vorräte (Gruppen, Anteil der Halbtonschritte, „Prime höchstens einmal“)
  bleiben.
- Was fällig ist, sperrt nichts: Jede Stufe lässt sich jederzeit starten, die Wiederholung jederzeit
  überspringen.

### 4. Jahrgang über den Lehrkraft-Link

**Heute:** `grade` steht fest im Code der Pakete („Klasse 5–7“, „Klasse 9–12“ …), wird nirgends angezeigt und
ist laut Prüfung teils zu hoch gegriffen (B16). KONZEPT: keine Jahrgangsstufen an den Stufen, die Lehrkraft
entscheidet, wie weit es geht.

**Neu:** `grade` entfällt. Was „dran“ ist, bestimmt die Einstellung `klasse` – und die kommt **nur** über den
Link der Lehrkraft auf das Gerät (Entscheidung 6).

**Wie die Lehrkraft den Link erzeugt.** Eigene Seite „Für Lehrkräfte“ (Ansicht `lehrkraft`, Adresse
`…/notenlernapp/#lehrkraft`, kein Reiter in der unteren Leiste; erreichbar über die Adresse und über einen
unauffälligen Textlink „Für Lehrkräfte“ am Ende der Statistik). Dort: Jahrgang 5 bis 13 wählen, wahlweise
„Musisches Gymnasium“, darunter je Paket „dran bis Stufe n“ (vorbelegt aus der Tabelle unten, zum Nachstellen).
Die Seite zeigt den Link als Text („Link kopieren“) und als QR-Code (für die Tafel, „groß zeigen“), dazu einen
zweiten Link samt QR-Code „Jahrgang wieder entfernen“. **Die Seite setzt nichts auf dem eigenen Gerät**: Sie
erzeugt nur Link und Code. Es gibt in der App keinen Schalter, mit dem Schülerinnen und Schüler den Jahrgang
ändern.

**Form des Links** (nur diese Angaben, keine Namen, keine Ergebnisse; nichts verlässt das Gerät):
- `#klasse=6` – Jahrgang 6 mit der Voreinstellung der Tabelle.
- `#klasse=6&zweig=mug` – Voreinstellung für das Musische Gymnasium.
- `#klasse=6&dran=intervalle:6,akkorde:1` – eigener Zuschnitt; genannt werden nur die Pakete, die von der
  Voreinstellung abweichen (kurzer Link, kleiner QR-Code). `n` von 0 (nichts aus dem Paket) bis zur Zahl der
  Stufen.
- `#klasse=keine` – entfernt den Jahrgang.

**Auf dem Gerät des Kindes.** Öffnet es den Link (oder scannt den Code), fragt die App **einmal**:
„Einstellung deiner Lehrkraft übernehmen? Jahrgang 6“ mit „Übernehmen“ und „Nicht übernehmen“. Erst nach
„Übernehmen“ wird `klasse` gespeichert; danach verschwindet die Angabe aus der Adresszeile
(`history.replaceState`), damit ein Neuladen nicht noch einmal fragt. Ist dieselbe Einstellung schon gesetzt,
fragt die App nicht. Ein Link mit unbekannten oder fehlerhaften Angaben wird als Ganzes verworfen (Hinweis „Der
Link passt nicht zu dieser App-Version.“), der Spielstand bleibt unberührt.

**Entfernen** (Feinplan-Entscheidung, passend zu „nur über den Lehrkraft-Link“): nur über den Link
`#klasse=keine`, wieder mit einer Bestätigung („Jahrgang entfernen? Dein Fortschritt bleibt, es schließt sich
nichts.“). „Fortschritt zurücksetzen“ lässt die Einstellung stehen. Ehrlich gesagt gehört dazu: Der Link ist
eine Adresse, kein Schloss – wer ihn kennt, kann ihn öffnen; ein echter Schutz ginge nur mit einem Server.

**Zuordnung Jahrgang → „dran“** (eine Tabelle an einer Stelle, `src/klasse.js`; die Lehrkraft kann sie über den
eigenen Zuschnitt überschreiben). Quelle: LehrplanPLUS Gymnasium Bayern, Fachlehrplan Musik, abgerufen am
25.11.2026, jeweils Lernbereich 4 „Musik und ihre Grundlagen“, „Inhalte zu den Kompetenzen“ (wörtliche Zitate
in Anführungszeichen):

- Jahrgang 5, <https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/5/musik> (Mu5 Lernbereich 4):
  „Tonhöhen im Violin- und Bassschlüssel, Kreuz- und b-Vorzeichen, Auflösungszeichen; einzeilig und in
  zweizeiligen Partituren“ · „Noten- und Pausenwerte bis zum Sechzehntelwert“ · „Dur-Tonleitern mit
  unterschiedlichen Grundtönen“ · „Ganz- und Halbtonschritt, diatonische Intervalle, Dur-Dreiklang (Grundform)“.
  Kompetenzerwartung: „lesen und schreiben traditionelle Notenschrift, um einfache musikalische Abläufe adäquat
  erfassen bzw. darstellen zu können.“
- Jahrgang 6, <https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/6/musik> (Mu6 Lernbereich 4):
  „Intervalle bis zur Oktave: rein, groß und klein“ · „Tonleitern und Dreiklänge in Dur und Moll;
  Dreiklangsumkehrung“ · „Aspekte der Rhythmik/Metrik: Triole, Taktwechsel, zusammengesetzte Taktarten, z. B.
  7/8- oder 5/4-Takt“ · nur Musisches Gymnasium: „(MuG) übermäßige und verminderte Intervalle“.
  Kompetenzerwartungen u. a.: „bestimmen Intervalle in schriftlicher Form genau.“ · „differenzieren verschiedene
  Tonvorräte im Moll-Bereich.“
- Jahrgang 7, <https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/7/musik> (Mu7 Lernbereich 4):
  „Aspekte der Harmonik: Einfache Kadenz, Haupt- und Nebenstufen“ · „Aspekte der Rhythmik/Metrik: Synkope,
  Off-Beat, …“ · nur MuG: „(MuG) Dominantseptakkord und seine Umkehrungen“. Kompetenzerwartung (alle):
  „beschreiben das Verhältnis von Haupt- und Nebenstufen und verwenden sie, ebenso wie den Dominantseptakkord,
  bei der Liedbegleitung auf der Grundlage von Akkordsymbolen.“
- Jahrgang 8, <https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/8/musik>: keine neuen Inhalte der
  Notenlehre (Popularmusik, Filmmusik, Musik anderer Kulturkreise; MuG: Naturtonreihe).
- Jahrgang 9, <https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/9/musik> (Mu9 Lernbereich 4): nur
  MuG: „(MuG) Aspekte der harmonischen Analyse: verminderte Akkorde, verschiedene Septakkorde, Nonakkord;
  Zwischendominante, Modulation“.
- Jahrgang 10, <https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/10/musik>: nur MuG: „(MuG)
  beschreiben und bilden Akkordstrukturen auch in einfacher Generalbass-Notation.“
- Jahrgang 11 (G9: 11 bis 13 sind die Oberstufe), <https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/11/musik>:
  keine Inhalte der Notenlehre aus dem Umfang der App.
- Jahrgang 12, <https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/12/musik/grundlegend> und
  <https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/12/musik/erhoeht>; Jahrgang 13,
  <https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/13/musik/grundlegend> und
  <https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/13/musik/erhoeht>: keine Inhalte aus dem Umfang der
  App (12 erhöht: Quadratnotation, modale Tonvorräte; 13: Generalbass).

Was im Lehrplan 5 bis 13 **nicht wörtlich** vorkommt (auf den genannten Seiten nachgesehen): punktierte Noten,
die Taktart 4/4 als eigener Inhalt (Mu5 Lernbereich 3 nennt „Taktart, Notenwerte“ nur als Beispiele für
Variation), die Wörter „Quintenzirkel“, „Tonart“ und „parallele Molltonart“, verminderte und übermäßige
**Dreiklänge** (nur MuG 9: „verminderte Akkorde“), die Zahl der Vorzeichen bei den Dur-Tonleitern.

Tabelle (Zahl = „dran bis Stufe n“ des Pakets, 0 = noch nichts; jeder Jahrgang enthält alles Frühere; nichts
wird je gesperrt):

| Jahrgang | Noten lesen (8) | Notenwerte und Pausen (10) | Intervalle (10) | Tonleitern (13) | Dreiklänge und Quintenzirkel (6) | Quelle und Begründung |
|---|---|---|---|---|---|---|
| 5 | 8 | 10 | 2 | 9 | 0 | Mu5 LB 4. Noten lesen 1–8: Violin- und Bassschlüssel, ♯/♭. Notenwerte 1–5: Werte und Pausen bis zum Sechzehntel; **6–10 (Punktierung, Takt füllen) nicht wörtlich genannt**, der Kompetenzerwartung „lesen und schreiben traditionelle Notenschrift …“ zugeordnet [Sandra 26.11.2026: passt so]. Intervalle 1–2: „diatonische Intervalle“ (nur die Zahl, ohne Vorzeichen). Tonleitern 1–3: „Ganz- und Halbtonschritt“, 4–9: „Dur-Tonleitern mit unterschiedlichen Grundtönen“ (App: bis 4 Vorzeichen; Zahl im Lehrplan offen). Dreiklänge: „Dur-Dreiklang (Grundform)“ hat in der App keine eigene Stufe (Stufe 1 fragt Dur **oder Moll**) → 0 [Sandra 26.11.2026: passt so] |
| 6 | 8 | 10 | 4 (MuG: 10) | 13 | 4 | Mu6 LB 4. Intervalle 3–4: „rein, groß und klein“; 5–10 enthalten alle verminderte und übermäßige Intervalle → nur MuG. Tonleitern 12–13 (parallele Molltonart): „Tonleitern … in Dur und Moll“ (Auslegung); **10–11 (Tonart aus den Vorzeichen, 15 Tonarten) nicht wörtlich genannt**, liegen in der Reihe davor [Sandra 26.11.2026: passt so]. Dreiklänge 1, 3, 4: „Dreiklänge in Dur und Moll; Dreiklangsumkehrung“; **Stufe 2 (vermindert, übermäßig) nicht genannt**, liegt in der Reihe davor [Sandra 26.11.2026: passt so] |
| 7 | 8 | 10 | 4 (MuG: 10) | 13 | 6 | Mu7 LB 4. Dreiklänge 6: „Haupt- und Nebenstufen“; **Stufe 5 (Quintenzirkel) im Lehrplan nicht genannt**, liegt in der Reihe davor [Sandra 26.11.2026: passt so]. Dominantseptakkord: kommt mit dem Paket „Dreiklänge Schritt für Schritt“ |
| 8 bis 13 | 8 | 10 | 4 (MuG: 10) | 13 | 6 | Mu8 bis Mu13: keine weiteren Inhalte aus dem Umfang der App; alles ist Wiederholung. Intervalle 5–10 sind außerhalb des MuG in keinem Jahrgang zugeordnet und bleiben deshalb „Darüber hinaus“ (offen nach der üblichen Regel, über den eigenen Zuschnitt jederzeit als „dran“ wählbar) [Sandra 26.11.2026: nur Musisches Gymnasium, so wie gebaut] |

Die Angabe ist je Paket eine Zahl („bis Stufe n“). Darum zieht eine spätere Stufe die Stufen davor mit (Dreiklänge
2 und 5, Tonleitern 10–11). Das war als [OFFEN Sandra] markiert (Sandra, 26.11.2026: passt so) und ist über den
eigenen Zuschnitt änderbar; mit dem
Paket „Dreiklänge Schritt für Schritt“ wird die Reihe ohnehin neu geordnet.

**Was die Einstellung ändert.**
1. Die Startseite ordnet in drei Abschnitte: „Jetzt dran“ (die Stufen, die in diesem Jahrgang neu dazukommen
   und noch nicht geschafft sind: über „dran“ des Jahrgangs davor, bis „dran“), darunter „Schon dran gewesen“
   (alles Frühere und das Geschaffte), darunter „Darüber hinaus“ (eingeklappt).
2. „Weiter üben“ schlägt die nächste Stufe aus „Jetzt dran“ vor.
3. **Alles bis „dran“ ist sofort offen** (Entscheidungen 6 und 8), auch wenn es auf diesem Gerät nie gespielt
   wurde – die Stufen in „Jetzt dran“ ebenso wie alles Frühere. Eine Schülerin der 7. Klasse muss sich nicht
   durch „Noten lesen 1“ spielen, kann es aber jederzeit wiederholen. Nie gespielte frühere Stufen erscheinen
   als Grundlagen (siehe 2), nicht als Rückstand.
4. In der Statistik steht der Jahrgang als Hinweis.
- **Was sich nie ändert.** Fortschritt, Sterne, Erfahrungspunkte, Karteikasten und alles schon Offene bleiben,
  egal wie die Einstellung gesetzt, geändert oder entfernt wird. Dafür sorgt seit der Korrektur W-A1 die
  Hochwassermarke `klasseOffen` (Abschnitt 1): Was ein Jahrgang einmal geöffnet hat, bleibt offen, auch nach
  „Jahrgang entfernen“ oder einem niedrigeren Jahrgang; Abschnitte, „Jetzt dran“ und „Weiter üben“ folgen der
  aktuellen Einstellung. „Darüber hinaus“ ist nicht gesperrt: Es gilt die
  bisherige Freischaltung (8 von 10 bzw. „Alle Stufen öffnen“). Ohne Einstellung verhält sich die App wie
  heute. Die Einstellung übersteht „Zurücksetzen“ und wird beim Laden nie stillschweigend geändert.
- Tests: Für jede Einstellung und jeden Spielstand gilt `offenMitKlasse ⊇ offenOhneKlasse` (die Einstellung
  öffnet nur); Wechsel 7 → 5 → keine schließt keine gespielte oder nach der üblichen Regel offene Stufe; seit W-A1
  für jeden Übergang zwischen zwei Einstellungen und das Entfernen: offen danach ⊇ offen davor; Link
  mit unbekannten oder fehlerhaften Angaben wird verworfen, ohne den Spielstand anzufassen.

### 5. Oberfläche in Worten

- **Startseite, ganz oben** (Entscheidung 2, statt der großen Trefferquote): eine Karte „Heute“. Ist etwas
  fällig: „Wiederholen · 10 Aufgaben aus Intervalle 4, Tonleitern 5 und Noten lesen 7“ mit dem Knopf
  „Wiederholung starten“; daneben „Weiter üben: Tonleitern, Stufe 6“. Ist nichts fällig: nur „Weiter üben“ und
  klein „Nächste Wiederholung morgen“. Kein Zähler für Versäumtes, keine roten Marken.
- **Stufenkarten:** kleines Zeichen „↻“ mit Text „wieder dran“ an fälligen Stufen; Abschnitte „Jetzt dran“,
  „Schon dran gewesen“, „Darüber hinaus“, wenn ein Jahrgang gesetzt ist. Pakete in der neuen Reihenfolge.
- **Startkarte einer Stufe:** Zeile „Dafür brauchst du: …“ (antippbar, führt zur Stufe) und „Grundlagen
  wiederholen (6 Aufgaben)“; als Empfehlung hervorgehoben, wenn einer der Auslöser zutrifft.
- **Runde „Wiederholen“ bzw. „Grundlagen wiederholen“:** wie eine normale Runde; über der Notenzeile steht
  klein, woher die Aufgabe kommt („Intervalle · Stufe 4“). Keine Hilfen, aber nach „daneben“ die Auflösung und
  auf der Ergebniskarte der Knopf „Stufe 3 mit Hilfen üben“ bzw. „Stufe 5 üben“.
- **Ergebniskarte:** je Stufe eine Zeile „sitzt · wieder in 7 Tagen“ bzw. „noch wacklig · morgen noch einmal“
  (seit der Korrektur mit Zahl und „fast“: „Notenwerte 5 · 2 von 3 · ↻ fast · morgen noch einmal“);
  bei einem Fehlermuster der Satz mit dem Grund (siehe 2).
- **Statistik:** je Stufe das Fach als fünf kleine Kästchen und „zuletzt geübt am …“; am Ende der Textlink „Für
  Lehrkräfte“ und, wenn gesetzt, „Jahrgang 6 (über den Link deiner Lehrkraft)“.
- **Lernen:** Reiter je Inhalt (W3).
- **Für Lehrkräfte:** eigene Seite mit Jahrgang, „dran bis Stufe n“ je Paket, Link und QR-Code (im Gerät
  erzeugt). Der Knopf „Alle Stufen öffnen (Demo)“ bleibt, wo er ist.
- Tonfall wie bisher: „du“, sachlich, kein Druck („wieder dran“, nicht „überfällig“). Die Seite „Für
  Lehrkräfte“ spricht Lehrkräfte mit „Sie“ an (Abschnitt 8).

### 6. Feinplan je Schritt

Für alle Schritte gilt: je Schritt ein Opus-Agent (eine Sitzung, etwa 1 bis 3 Stunden), danach Prüfung durch
Fable, erst dann der nächste Schritt (mehrere Schritte fassen `engine.js`, `practice.js`, `home.js`, `style.css`
an). `npm test` grün, Wortliste (`test/texte.test.js`), keine Konsolenfehler, bei laufendem Server
`node docs/screens/ueberlauf.mjs` mit 0 Treffern, Commit auf Deutsch. Kein Push ohne Sandras Ja. Musiktheorie,
Lehrplan und Daten nicht erfinden: Unsicheres im Commit vermerken und in Abschnitt 8 nachtragen. Stufen-IDs,
Aufgabenvorräte und `statKey`s bleiben unverändert.

#### Schritt 0 – W2: „Nächste Aufgabe“ nur einmal

**Ursache.** Seit Welle 10 zeigt `finishQuestion` (`src/engine.js`, Zeile 561–564) in jeder Stufe mit Hilfen
den Knopf `ui.next` (`#pNext`, `index.html` Zeile 93) unter den Antwortknöpfen. `openDemo` (`src/engine.js`,
Zeile 592) setzt zusätzlich einen zweiten Knopf in die Hilfe-Karte:
`<button class="btn primary wide" data-demo-next>${DEMO_NEXT}</button>`. Vor Welle 10 gab es `#pNext` in diesem
Zustand nicht; jetzt stehen beide untereinander (Bildschirmfoto `2026-11-25_intervalle-naechste-aufgabe-doppelt.png`).
Betroffen ist jede Stufe mit `level.demo`: Notenwerte 1, 4, 6, 8; Intervalle 1, 3, 5, 8; Tonleitern 1, 2, 4, 6,
8, 10, 12.

**Lösung.** Zu jedem Zeitpunkt ist genau ein Knopf „Nächste Aufgabe“ sichtbar – der, der beim Lesen am nächsten
liegt:
- Vorführung zu: nur `ui.next` (wie heute).
- Vorführung offen: `openDemo` setzt `ui.next.hidden = true`; der Knopf am Ende der Vorführung
  (`data-demo-next`) bleibt. Grund: Auf Handys (unter 600 px) steht die Hilfe-Karte **unter** den Antwortknöpfen
  (`#pHelps { order: 1 }`, `css/style.css` Zeile 298); wer die Vorführung zu Ende gesehen hat, ist dann beim
  Knopf. Enter und Leertaste gehen weiter wie bisher (`handleKey`).
- `r.advance` versteckt `ui.next` schon; nach dem Weitergehen ist keiner der beiden mehr da (die Hilfen werden
  mit der nächsten Aufgabe neu aufgebaut).
- „Weiter zu Schritt 2“ (`NEXT_STEP`) ist nicht betroffen: Vor der letzten Antwort lässt sich keine Vorführung
  öffnen (`r.answered`).

**Tests.**
- `test/engine.test.js`, neu „Nächste Aufgabe steht nur einmal da (alle Pakete)“: für **jede** Stufe aller
  Pakete aus `PACKS` mit `level.demo` eine Runde mit `runLevel` (vorhandenes Hilfsmittel, unechte Elemente)
  starten, die erste Aufgabe beantworten (alle Schritte), prüfen: `ui.next.hidden === false` und kein
  `[data-demo-next]` im Hilfe-Bereich; „Vorführen“ auslösen, prüfen: `ui.next.hidden === true` und genau ein
  `[data-demo-next]`; darauf tippen, prüfen: nächste Aufgabe, `ui.next.hidden === true`. Dazu für jede Stufe
  **ohne** `demo`: nach einer Antwort daneben ist `ui.next` sichtbar, einen zweiten Knopf gibt es nie.
- Bestehender Test (Zeile 690–720) bleibt, ergänzt um `ui.next.hidden === true` nach „Vorführen“.
- `docs/screens/ueberlauf.mjs`: in `chk` zusätzlich zählen, wie viele **sichtbare** Knöpfe mit dem Text
  „Nächste Aufgabe“ es gibt; mehr als einer ist ein Treffer („doppelter Knopf“). Damit ist jeder Zustand jeder
  Stufe bei 320 und 420 px abgedeckt.

**Abnahme.** Intervalle 3 wie auf dem Bildschirmfoto (Hilfen offen, Vorführung offen): ein Knopf. Vorführung
zu: ein Knopf unter den Antworten. In allen fünf Paketen bei 320 und 420 px kein Zustand mit zwei Knöpfen.

**Umgesetzt (25.11.2026, Opus).** Commit 8b7d499 (Prüfung: 679e454). Wie geplant: `openDemo` verbirgt `ui.next`, es bleibt der Knopf am Ende der
Vorführung (Voreinstellung aus Abschnitt 8, Punkt 2). Ergänzt, weil Sandra Handys (320 px, Hilfen unter den
Antworten) und Tastatur ausdrücklich nannte:
- **Fokus.** „Vorführen“ verschwindet beim Öffnen der Vorführung; hatte er den Fokus, geht er auf „Abspielen“.
  Verschwindet der gedrückte Knopf „Nächste Aufgabe“ (unter den Antworten oder am Ende der Vorführung), geht der
  Fokus auf den Antwortbereich (`#pAnswers`, jetzt `tabindex="-1"`), nicht auf `<body>`; bewusst nicht auf einen
  Antwortknopf, damit Enter oder Leertaste nicht aus Versehen antworten. Ohne Fokus in diesem Bereich (Tippen,
  Maus) wird nichts verschoben.
- **Scrollen.** Wer am Ende der Vorführung weitergeht, stand vorher tief unten (bei 320 px lag die neue Notenzeile
  365 px über dem Bildschirm). `resume` rückt die Notenzeile wieder ins Bild, wenn sie oben verdeckt ist
  (`#pStaff { scroll-margin-top: 72px }` unter der Kopfleiste); sonst bleibt die Seite stehen.
- Tests: „Nächste Aufgabe steht nur einmal da (alle Pakete)“ (alle 47 Stufen; 15 mit Vorführung: Notenwerte 1, 4,
  6, 8; Intervalle 1, 3, 5, 8; Tonleitern 1, 2, 4, 6, 8, 10, 12), Fokus-Test, Prüfung von `tabindex` und
  `scroll-margin-top`; bestehender Vorführ-Test um `ui.next.hidden` ergänzt. 377 Tests grün.
- `docs/screens/ueberlauf.mjs` zählt sichtbare Knöpfe „Nächste Aufgabe“ (mehr als einer = Treffer) und geht bei
  offener Vorführung über deren Knopf weiter: 320 px dunkel und 420 px hell je 0 Treffer, 0 Konsolenfehler. Mit
  dem alten `engine.js` zeigt dieselbe Zählung bei Intervalle 3 zwei Knöpfe.
- Keine Abweichung vom Plan; ein Fokus-Rahmen ohne `outline` war nicht möglich (Regel in `test/css.test.js`), der
  Antwortbereich zeigt bei Tastaturbedienung den üblichen Rahmen in `--accent`.

**Prüfung (25.11.2026, Fable).** Code und Tests gegen den Plan gelesen, 377 Tests grün. Eine Korrektur: Der
Antwortbereich ist jetzt Fokusziel, hatte aber keinen Namen – `#pAnswers` trägt `role="group"` und
`aria-label="Antworten"`, damit ein Vorleseprogramm nach „Nächste Aufgabe“ etwas ansagt. Der Ausweichweg auf die
Klaviatur (`ui.piano`) wird derzeit nie erreicht: Die einzige Buchstaben-Stufe mit Hilfen (Intervalle 8) nimmt
nur das Namensraster. **Noch offen:** `ueberlauf.mjs` und die Bildschirmfotos (420 hell, 320 dunkel) konnten in
der Prüfsitzung nicht laufen (der lokale Server ließ sich dort nicht starten); nachzuholen sind dabei der Abstand
72 px zur Kopfleiste und der Fokusrahmen um den Antwortbereich.

#### Schritt 1 – W1: Notenwerte – Dauer in Schlägen, ein Wortlaut

**Befund.** „Wie viele Schläge im 4/4-Takt?“ lässt sich als „Wie viele Schläge hat der 4/4-Takt?“ lesen
(Antwort 4). Gemeint ist: Wie lange dauert diese Note, gemessen in Schlägen, wenn ein Schlag eine Viertel ist.

**Wortlaut (verbindlich; zwei Bausteine als Konstanten in `src/packs/notenwerte.js`).**
- `BEAT_UNIT = "1 Schlag = 1 Viertelnote"` (in Klammern hinter der Frage; mit geschützten Leerzeichen, damit
  die Klammer nicht zerfällt).
- `BEAT_RULE = "Gezählt wird in Schlägen: Im 4/4-Takt ist ein Schlag so lang wie eine Viertelnote."` (Hinweise
  und Lerntafel).
- Die Wendung „Schläge im 4/4-Takt“ bzw. „Schläge im 4/4“ kommt in Fragen, Rückmeldungen, Hilfen, Vorführungen
  und Lerntafeln **nicht mehr** vor. „Ein 4/4-Takt hat vier Schläge“ bleibt dort, wo wirklich der ganze Takt
  gemeint ist (Takt füllen, Stufen 8 und 9).

| Stelle | bisher (`src/packs/notenwerte.js`) | neu |
|---|---|---|
| Frage Stufe 4, Schritt 2 (Zeile 310) und Stufe 5 (Zeile 318), auch in Stufe 10 | „Wie viele Schläge im 4/4-Takt?“ | Note: „Wie viele Schläge dauert diese Note? (1 Schlag = 1 Viertelnote)“ · Pause: „Wie viele Schläge dauert diese Pause? (1 Schlag = 1 Viertelnote)“ |
| Frage Stufe 6, Schritt 2 (Zeile 348) | „Wie viele Schläge dauert die Note?“ | „Wie viele Schläge dauert diese Note? (1 Schlag = 1 Viertelnote)“ |
| Frage Stufe 7 (Zeile 357), auch in Stufe 10 | „Wie viele Schläge dauert diese Note?“ | dieselbe Frage mit „(1 Schlag = 1 Viertelnote)“ |
| Richtig, Stufen 5, 7, 9 (`displayOf`, Zeile 230) | „Richtig! Achtelnote (½ Schlag)“ | „Richtig! Achtelnote = ½ Schlag“ (wie die Ergebniskarte der Vorführung) |
| Richtig und Daneben, Stufen 1–3 (`METER`, Zeile 228; `withBeats` 229; `valueWay` 274) | „… (½ Schlag im 4/4-Takt)“ | „… (dauert ½ Schlag)“, z. B. „Richtig! Achtelnote (dauert ½ Schlag)“, „Das war eine halbe Pause (dauert 2 Schläge) – das Rechteck sitzt auf der Mittellinie.“, „Kopf schwarz · 1 Fähnchen → Achtelnote (dauert ½ Schlag)“ |
| Daneben, Stufe 7 mit der Frage nach dem Namen (`revealName` ohne `meter`, Zeile 234) | „Das war eine punktierte Viertelnote (1½ Schläge).“ | „Das war eine punktierte Viertelnote (dauert 1½ Schläge).“ – `withBeats` schreibt überall „(dauert …)“ |
| Daneben, Stufen 5 und 7 (`revealBeats`, Zeile 236) | „Richtig wäre: ½ Schlag, denn das ist eine Achtelnote.“ | bleibt (eindeutig) |
| Zwei Schritte, Stufe 4 (`beatsWay`, Zeile 301) | „Achtelpause → ½ Schlag“ | bleibt |
| Teilerfolg Stufen 4 und 6 (Zeilen 313, 351) | „Die Schläge stimmen, der Notenwert nicht: …“ | „Die Dauer stimmt, der Notenwert nicht: …“ |
| Titel Stufe 4 und 5 (Zeilen 772, 774) | „Wie viele Schläge?“ / „Wie viele Schläge? Ohne Hilfen“ | „Dauer in Schlägen“ / „Dauer in Schlägen ohne Hilfen“ |
| Untertitel Stufe 4 und 5 (Zeilen 772, 774) | „4/4-Takt · Noten und Pausen · …“ | „Noten und Pausen · zwei Schritte · mit Hilfen“ / „Noten und Pausen“ (die Taktangabe 4/4 steht weiter in der Notenzeile) |
| Hinweis Stufe 4 (Zeile 773) | „… dann die Schläge ablesen. Im 4/4-Takt dauert eine Viertelnote einen Schlag. …“ | „Zwei Schritte: Erst den Notenwert erkennen, dann seine Dauer ablesen. Gezählt wird in Schlägen: Im 4/4-Takt ist ein Schlag so lang wie eine Viertelnote. Eine Pause dauert so lang wie die Note mit demselben Wert.“ |
| Hinweis Stufe 5 (Zeile 775) | „Im 4/4-Takt dauert eine Viertelnote einen Schlag. Ganze Note 4 Schläge, halbe 2, Achtel ½, Sechzehntel ¼. …“ | „Gezählt wird in Schlägen: Im 4/4-Takt ist ein Schlag so lang wie eine Viertelnote. Die ganze Note dauert 4 Schläge, die halbe 2, die Achtel ½ Schlag, die Sechzehntel ¼ Schlag. Eine Pause dauert so lang wie die Note mit demselben Wert.“ |
| Hinweise Stufe 6, 7 (Zeilen 777, 779), Stufe 8, 9 (781, 783) | – | bleiben (nennen Dauern bzw. den ganzen Takt eindeutig) |
| Hilfetext Stufe 4 (`HELP_TEXT_BEATS`, Zeile 558) | „Eine Pause dauert so lang wie die Note mit demselben Wert.“ | „1 Schlag = 1 Viertelnote. Eine Pause dauert so lang wie die Note mit demselben Wert.“ |
| Vorführung „So bestimmst du die Dauer“: Marken (`DEMO_STEPS_BEATS`, Zeile 578) | „1 · Notenwert“, „2 · Schläge“ | „1 · Notenwert“, „2 · Dauer“ |
| Vorführung, erstes Bild (Zeile 629) | „Wie lange dauert das? Erst der Notenwert, dann die Schläge.“ | „Wie viele Schläge dauert das? Erst der Notenwert, dann die Dauer (1 Schlag = 1 Viertelnote).“ |
| Vorführung, Bilder 2 bis Ergebnis (Zeilen 630–645) | „Viertelnote = 1 Schlag“, „Punkt: die Hälfte dazu · 1 + ½ = 1½“, Ergebnis „Punktierte Viertelnote = 1½ Schläge“ | bleiben |
| Vorführung „So erkennst du einen Notenwert“, Ergebnis (Zeile 602) | „Achtelnote · ½ Schlag im 4/4-Takt“ | „Achtelnote · dauert ½ Schlag“ |
| Lerntafel „So bestimmst du die Dauer“, Einleitung (`BOARDS.beats.intro`, Zeile 884) | „… Dann die Schläge in der Notenwert-Pyramide ablesen.“ | „… Dann die Dauer in der Notenwert-Pyramide ablesen (1 Schlag = 1 Viertelnote).“ |
| Lerntafel „Notenwerte und Pausen“, Spaltenkopf beider Tabellen (Zeilen 859, 861) | „Schläge im 4/4“ | „Dauer in Schlägen“ |
| Lerntafel, Satz unter den Tabellen (Zeile 862) | „Der Punkt verlängert eine Note um die Hälfte ihres Wertes. Im 4/4-Takt hat jeder Takt vier Schläge, ein Schlag ist eine Viertelnote.“ | „Gezählt wird in Schlägen: Im 4/4-Takt ist ein Schlag so lang wie eine Viertelnote, ein ganzer Takt hat vier Schläge. Der Punkt verlängert eine Note um die Hälfte ihres Wertes.“ |
| Pyramide, Spaltenkopf (Zeile 519) | „Schläge“ | bleibt |

**Geprüft.** Die Antwortknöpfe passen zum neuen Wortlaut: Stufen 4/5 „4 · 2 · 1 · ½ · ¼“ (ganze, halbe, Viertel,
Achtel, Sechzehntel, Note wie Pause), Stufen 6/7 „3 · 2 · 1½ · 1 · ¾ · ½“ (punktierte halbe 3, halbe 2,
punktierte Viertel 1½, Viertel 1, punktierte Achtel ¾, Achtel ½). Punktierte Werte (Stufe 6 und 7, nur Noten)
und Pausen (Stufen 4 und 5) benutzen dieselbe Frage; nur „Note“ bzw. „Pause“ wechselt. Länge: „Richtig!
Sechzehntelpause (dauert ¼ Schlag)“ hat 43 Zeichen und liegt unter `AUTO_OK_MAX` (45); `autoNext` in den Stufen 3
und 10 bleibt trotzdem stehen.

**Umsetzung.** `METER` entfällt (ersetzt durch `DAUERT = "dauert"` in `withBeats` und `valueWay`); neue
Funktion `beatsPrompt(e)` für alle vier Fragen; `displayOf(e)` ohne `meter`: „Name = Dauer“. Außerhalb des
Pakets: `docs/ARCHITEKTUR.md` Zeilen 82, 333, 561, 633 (Wortlaut), `README.md` falls betroffen.

**Tests** (`test/packs/notenwerte.test.js`; betroffen heute die Zeilen 126–139, 207–212, 222, 239, 478, 658).
- Neu: Kein Text des Pakets (Fragen aller Schritte, `display`, `reveal`, `partial`, Hinweise, Titel, Untertitel,
  Hilfetexte, alle Bilder aller Vorführungen, alle Lerntafeln) enthält „Schläge im 4/4“ oder „Schlag im 4/4“.
- Neu: Jede Frage nach der Dauer (Stufen 4 Schritt 2, 5, 6 Schritt 2, 7, 10) lautet genau „Wie viele Schläge
  dauert diese Note? (1 Schlag = 1 Viertelnote)“ bzw. „… diese Pause? …“, passend zu `q.el.rest`.
- Angepasst: die wörtlichen Erwartungen der genannten Zeilen.

**Abnahme.** Stufen 4 bis 7 und 10 je eine Runde bei 320 und 420 px: Frage in höchstens drei Zeilen, kein
Überlauf; Vorführung und Lerntafeln mit dem neuen Wortlaut. Fable prüft den Wortlaut (Sandra: „Fable prüft“).

**Umgesetzt (25.11.2026, Opus).** Commit 1a4db0e (Prüfung: f188573). Wortlaut wie in der Tabelle; `BEAT_UNIT`, `BEAT_RULE`, `beatsPrompt(e)`,
`DAUERT` in `src/packs/notenwerte.js`, `METER` entfällt, `displayOf(e, paren)` gibt „Name = Dauer“ bzw. mit
`paren` (Stufen 2, 3) „Name (dauert …)“, `revealName(e)` ohne zweiten Parameter. `BEAT_UNIT` ganz mit geschützten
Leerzeichen: Die Frage steht bei 320 und 420 px in genau zwei Zeilen (gemessen in den Stufen 4, 5, 6, 7, 10; bei
320 px „… dauert diese / Note? (1 Schlag = 1 Viertelnote)“), kein Überlauf. Stufen 8 und 9 unverändert („Wie viele
Schläge fehlen bis 4?“, „Ein 4/4-Takt hat vier Schläge“). Tests: ein neuer Test sammelt alle Texte des Pakets
(Fragen, Schritte, Rückmeldungen, Titel, Hinweise, Hilfen, alle Bilder aller Vorführungen, Lerntafeln) – keiner
enthält „Schläge/Schlag im 4/4“ – und prüft jede Frage nach der Dauer wörtlich. Doku: `docs/ARCHITEKTUR.md`
(Zeilen 82, 333, 561, 633); `README.md` nicht betroffen. **Abweichung:** Der Spaltenkopf „Dauer in Schlägen“ der
Lerntafel „Notenwerte und Pausen“ ragte bei 320 px über die schmale dritte Spalte (24 %; `ueberlauf.mjs` meldet das
nicht, nur auf dem Bildschirmfoto sichtbar). Spalten jetzt 38 % · 35 % · 27 %, Zellen links/rechts 4 px statt
6 px: Der Kopf passt in zwei Zeilen, und „Sechzehntel-pause“ trennt jetzt am weichen Trennzeichen statt wie bisher
„Sechzehnte|lpause“.

**Prüfung (25.11.2026, Fable): bestanden nach Korrektur.** Wortlaut für Noten, Pausen und punktierte Werte eindeutig
und richtig; Lerntafel 38/35/27 % bei 320 px dunkel/hell und 420 px hell angesehen (Kopf in zwei Zeilen, nichts
ragt über). Korrigiert: (1) Die Stufen 1–3 nennen „dauert ½ Schlag“ in der Rückmeldung, ohne dass die Einheit
irgendwo steht (seit „im 4/4-Takt“ entfiel; die Notenzeile dieser Stufen zeigt keine Taktangabe) – ihre Hinweise
enden jetzt mit „Die Rückmeldung nennt auch die Dauer (1 Schlag = 1 Viertelnote).“ (`BEAT_NOTE`). (2) Vorführung,
erstes Bild: „Wie viele Schläge dauert diese Note? …“ bzw. „… diese Pause? …“ wie die Aufgabe, statt „dauert das“.
(3) Hinweis Stufe 6: „… dann die Dauer.“ statt „dann die Schläge“ (wie Marke „2 · Dauer“ und Stufe 4).

#### Schritt 2 – W3: „Lernen“ mit Reitern

**Heute** (`src/views/learn.js`, `index.html` Zeilen 103–128): oben die Schlüsselwahl, die Notenzeile zum
Antippen, „Gewählte Note“, darunter **alle** Lerntafeln aller Pakete untereinander (`learnCardsHtml`).

**Reiter** (Reihenfolge wie die Pakete nach Schritt 3; „Takt“ steht hinter „Notenwerte“):

| Reiter (`id`) | Inhalt |
|---|---|
| Tonhöhen (`noten`) | Notenzeile zum Antippen, „Gewählte Note“ mit „Anhören“ und „Alle Namen zeigen“, Tafel „Merkhilfen“ (je Schlüssel) mit der Wahl der Merksprüche |
| Notenwerte (`notenwerte`) | „So erkennst du einen Notenwert“, „Notenwerte und Pausen“ (Tabellen Note/Pause/Dauer, punktierte Noten, Notenwert-Pyramide), „So bestimmst du die Dauer“ |
| Takt (`takt`) | „So zählst du einen Takt“, neu als eigene Tafel „Balken“ (der Abschnitt „Balken“ aus `learnHtml`, Zeilen 863–866, unverändert im Wortlaut) |
| Intervalle (`intervalle`) | „So bestimmst du ein Intervall“, „Intervalle über c'“ bzw. „Intervalle über c“ (je Schlüssel) |
| Tonleitern (`tonleitern`) | „So baust du eine Dur-Tonleiter“, „Bauplan Dur“ (je Schlüssel), „Dur-Tonleitern bis 4 Vorzeichen“, „So findest du die Tonart“, „Quintenzirkel“ (Tafel der Tonleitern mit den Merksprüchen), „So findest du die parallele Molltonart“ |
| Dreiklänge (`akkorde`) | „Dreiklangstypen“ (je Schlüssel), „Quintenzirkel“ (Ring der Dreiklänge) |

**Technik.**
- Jede Lerntafel bekommt das Feld `tab` (fehlt es, gilt die `id` des Pakets). In `notenwerte.js`: `learnHtml`
  wird in `valuesHtml()` (Tabellen, punktierte Noten, Pyramide) und `beamsHtml()` (Balken) geteilt; die Tafeln
  „So zählst du einen Takt“ und „Balken“ tragen `tab: "takt"`.
- `learn.js`: `LEARN_TABS = [{ id, label }]` (rein; die Reihenfolge folgt `PACKS`, „takt“ nach „notenwerte“);
  `learnCardsHtml(packs, clef, c, tab)` und `mountCards(packs, clef, root, tab)` filtern zusätzlich nach dem
  Reiter; `tabHasClef(packs, tab)` (rein): Gibt es im Reiter eine Tafel mit `clef` oder ist es „Tonhöhen“?
- `index.html`: über dem Inhalt `<div class="ltabs" role="tablist" aria-label="Lerninhalte" id="lTabs">` mit je
  einem `<button role="tab" id="ltab-<id>" aria-selected aria-controls="lPanel">`; der Inhalt in
  `<div role="tabpanel" id="lPanel" aria-labelledby="ltab-<id>" tabindex="0">`. Die Notenzeile, „Gewählte Note“
  und die Überschrift „Tippe auf die Notenzeile“ sind nur im Reiter „Tonhöhen“ sichtbar; in den anderen Reitern
  ist die Überschrift der Name des Reiters.
- **Tastatur (ARIA-Muster „Tabs“, Aktivierung beim Fokus):** nur der gewählte Reiter hat `tabindex="0"`, die
  anderen `-1` (wandernder Tabindex). Pfeil rechts/links wechselt (am Ende umlaufend), Pos1 zum ersten, Ende
  zum letzten; der Fokus geht mit und der Reiter wird gleich gezeigt. Tab springt vom gewählten Reiter in den
  Inhalt. Der Tastatur-Handler hängt an `#lTabs` (nicht an `document`), damit die Buchstabentasten anderer
  Ansichten unberührt bleiben.
- **320 px:** `.ltabs { display: flex; gap: 6px; overflow-x: auto; scroll-snap-type: x proximity;
  scrollbar-width: none; min-width: 0; padding: 4px 2px; }`, Reiter `flex: none; scroll-snap-align: start;
  white-space: nowrap; min-height: 44px`. Die Leiste rollt in sich, die Seite bekommt keinen waagrechten
  Überlauf (`ueberlauf.mjs` lässt gewollte Rollbereiche zu). Der gewählte Reiter wird nach jedem Wechsel mit
  `scrollIntoView({ inline: "nearest", block: "nearest" })` sichtbar gemacht. Farben über die vorhandenen
  Tokens (gewählt wie `.seg button.on`), Fokusring wie in Welle 10.
- **Schlüsselwahl bleibt:** `#lTreble`/`#lBass` stehen weiter oben rechts und gelten für alle Reiter; die Wahl
  bleibt beim Wechsel des Reiters erhalten. In Reitern ohne Tafel je Schlüssel („Notenwerte“, „Takt“) ist die
  Wahl ausgeblendet (`tabHasClef`), damit kein Schalter ohne Wirkung dasteht.
- **Gemerkt in der Sitzung:** `lTab` als Variable des Moduls (wie `lClef`): Wer „Lernen“ verlässt und
  zurückkommt, steht im selben Reiter. Nach einem Neuladen der Seite beginnt „Lernen“ wieder bei „Tonhöhen“.
- Wechsel des Reiters: `stopDemos()`, dann nur die Tafeln des Reiters neu setzen und verdrahten.
- „Erst anschauen“ auf der Startseite öffnet den Reiter des Pakets der aktuellen Stufe (`ctx.show("learn",
  { tab })`; `app.js`: `show(v, arg)` reicht `arg` an `render` weiter).

**Tests** (`test/views/learn.test.js`).
- Jede Lerntafel aller Pakete gehört zu genau einem Reiter aus `LEARN_TABS`; kein Reiter ist leer; die
  Reihenfolge der Reiter folgt `PACKS`.
- `learnCardsHtml` je Reiter und Schlüssel enthält genau die Titel der Tabelle oben.
- `tabHasClef`: wahr für `noten`, `intervalle`, `tonleitern`, `akkorde`; falsch für `notenwerte`, `takt`.
- Rein und getestet: `nextTab(ids, cur, key)` für ArrowRight, ArrowLeft, Home, End (umlaufend).
- `test/css.test.js`: `.ltabs` hat `overflow-x: auto`.
- `ueberlauf.mjs`: „Lernen“ je Reiter und je Schlüssel mit allen Vorführungen (statt bisher zwei Durchgänge).

**Abnahme.** Bei 320 px lässt sich die Leiste wischen, der letzte Reiter ist erreichbar, kein Seitenüberlauf;
mit der Tastatur sind alle Reiter und ihr Inhalt erreichbar; Schlüssel wechseln in „Tonleitern“ lässt den
Reiter stehen; Merkspruch-Wahl in „Tonhöhen“ und „Tonleitern“ funktioniert wie bisher.

**Umgesetzt (25.11.2026, Opus).** Commit 52234e0 (Prüfung: fac2c1e). Reiter wie in der Tabelle, Technik wie geplant (`LEARN_TABS`, `nextTab`,
`tabHasClef`, `learnCardsHtml`/`mountCards` mit Reiter, `show(v, arg)`, „Erst anschauen“ mit `{ tab }`,
`lTab` in der Sitzung). `notenwerte.js`: `valuesHtml()` und `beamsHtml()`, `learnHtml()` bleibt als beides
zusammen für die Wortprüfung der Tests; in „Balken“ entfällt nur die Zwischenüberschrift (jetzt Titel der Tafel).
Abweichungen und Ergänzungen:
- **Reihenfolge der Reiter:** `LEARN_TABS` ist eine feste Liste schon in der neuen Reihenfolge (Intervalle vor
  Tonleitern), weil `PACKS` erst in Schritt 3 umgestellt wird. Der Test prüft die Reihenfolge der Pakete in
  `LEARN_TABS` gegen die Liste nach Schritt 3 und dass jedes Paket seinen Reiter hat. **Für Schritt 3:** den Test
  auf `LEARN_TABS` ohne „takt“ = `PACKS.map(id)` umstellen.
- **Sichtbar machen des Reiters:** `scrollIntoView({ inline: "nearest" })` hält das Einrasten nicht (die Leiste
  sprang zum nächsten Einrastpunkt zurück, der Reiter blieb halb verdeckt; mit Playwright gefunden). Stattdessen
  rollt `tabScroll` (rein, getestet) zum kleinsten Einrastpunkt, bei dem der Reiter ganz sichtbar ist.
- Die Reiterknöpfe setzt `learn.js` aus `LEARN_TABS` in `#lTabs` (eine Quelle statt Liste in `index.html`); der
  Inhalt (Notenzeile, „Gewählte Note“, Lerntafeln) steht in `#lPanel` (`.lpanel`, Abstand wie die Abschnitte).
- `.ltabs` hat 6 px Innenabstand (Plan: 4 px 2 px), damit der Fokusring (3 px + 2 px) im Rollbereich nicht
  abgeschnitten wird; `.ltab` wie `.btn` mit Rand, gewählt wie `.seg button.on`.
Geprüft mit Playwright bei 320 px dunkel und 420 px hell: Tab zum gewählten Reiter und weiter in den Inhalt,
Umschalt+Tab zurück, Pfeile umlaufend, Pos1/Ende, Eingabe und Leertaste ändern nichts, gewählter Reiter nach
jedem Wechsel ganz sichtbar, letzter Reiter durch Rollen erreichbar, kein Seitenüberlauf, Schlüssel bleibt beim
Wechsel, Reiter bleibt nach „Statistik“ und zurück, nach Neuladen „Tonhöhen“, Merkspruch-Wahl in „Tonleitern“
speichert; `ueberlauf.mjs` (jetzt je Reiter und Schlüssel) 0 Treffer, 0 Konsolenfehler.

**Prüfung (25.11.2026, Fable).** Bestanden nach Korrektur. Mit Playwright bei 320 px dunkel und 420 px hell
nachgeprüft: genau ein gewählter Reiter, wandernder Tabindex, `aria-labelledby` folgt, Pfeile umlaufend,
Pos1/Ende, Tab in den Inhalt und zurück, gewählter Reiter immer ganz sichtbar, kein Seitenüberlauf, Schlüssel
und Reiter bleiben in der Sitzung, nach Neuladen „Tonhöhen“. Korrekturen:
- **„Erst anschauen“ bei „Takt füllen“:** Die Stufen 8 und 9 der Notenwerte tragen `learnTab: "takt"`;
  `learnTabOf(packs, levelId)` (rein, getestet) liefert `level.learnTab`, sonst die id des Pakets. So führt
  „Erst anschauen“ zu „So zählst du einen Takt“ statt zu den Notenwert-Tafeln. Stufe 10 „Alles gemischt“
  (Stufen 3, 5, 7 und 9) bleibt bei „Notenwerte“, weil drei der vier Teile dorthin gehören.
- **Leiste springt nicht zurück:** Der gewählte Reiter wird nur beim Öffnen der Ansicht und beim Wechsel des
  Reiters sichtbar gerollt, nicht mehr bei jedem Neuzeichnen (Notenzeile antippen, „Alle Namen zeigen“,
  Schlüssel wechseln) – wer die Leiste von Hand gewischt hat, behält ihre Stellung.

#### Schritt 3 – Paketreihenfolge: Intervalle vor Tonleitern

- `src/packs/index.js`: `PACKS = [noten, notenwerte, intervalle, tonleitern, akkorde]`. Startseite
  (`home.js`), Statistik (`levelGroups`) und „Lernen“ (`LEARN_TABS`) folgen `PACKS` und ändern sich damit von
  selbst. „Blitz“ ist nicht betroffen (nur „Noten lesen“ hat `blitz`).
- Tests: `test/packs/tonleitern.test.js` Zeile 29 (Reihenfolge der IDs); Suche nach weiteren festen Reihenfolgen
  in `test/**` und `docs/screens/*.mjs` (`ueberlauf.mjs` Zeile 111 ist eine Zuordnung, keine Reihenfolge).
- Texte, die die Lage nennen: `CLAUDE.md` Zeile 19 („zwischen ‚Notenwerte und Pausen‘ und ‚Intervalle …‘“ – als
  Stand von damals kennzeichnen), `README.md` (Aufzählung der Pakete), `docs/ARCHITEKTUR.md` (Registry),
  Reihenfolge-Tabelle oben in diesem Plan (ist angepasst).
- Hinweise der Stufen, die auf das jeweils andere Paket verweisen, lesen und anpassen, falls sie „später“ oder
  „schon gelernt“ voraussetzen (Tonleitern 12/13 nennen die Terz: passt jetzt; Intervalle 3 erklärt Halbtöne
  selbst: passt).
- Spielstände: unverändert (IDs bleiben). `s.current` bleibt.
- Abnahme: Startseite, Statistik und „Lernen“ zeigen Noten lesen → Notenwerte und Pausen → Intervalle →
  Tonleitern → Dreiklänge und Quintenzirkel; `docs/screens/screenshots.mjs` läuft.

**Umgesetzt (25.11.2026, Opus).** Commit 942a5f0. `PACKS = [noten, notenwerte, intervalle, tonleitern, akkorde]`; Startseite,
Statistik und „Lernen“ folgen von selbst (mit Playwright bei 420 px hell und 320 px dunkel nachgesehen: Noten
lesen → Notenwerte und Pausen → Intervalle → Tonleitern → Dreiklänge und Quintenzirkel, kein Seitenüberlauf).
- Tests: `tonleitern.test.js` (Reihenfolge der IDs); `learn.test.js` prüft jetzt `LEARN_TABS` ohne „takt“ =
  `PACKS.map(id)` und „Takt“ direkt hinter „Notenwerte“ (Hinweis aus Schritt 2 erledigt). Zwei weitere feste
  Reihenfolgen gefunden und angepasst: die Tafeln mit `mount` (`learn.test.js`) und die zweischrittigen Stufen
  (`practice.test.js`).
- Neu in `store.test.js`: Stufen-IDs je Paket wie vorher; ein gespeicherter Stand (alle Umstellungs-Marker,
  Fortschritt in jedem Paket, `current` in den Intervallen) wird unverändert geladen und nicht neu gespeichert;
  Freischaltung und `findLevel` jeder Stufe sind in alter und neuer Reihenfolge gleich; ein alter Stand
  (`intervalle-5/-6`, `notenwerte-3`) wird wie bisher umgestellt. Spielstände hängen nur an den IDs.
- Skripte: `ueberlauf.mjs` und `screenshots.mjs` hängen nicht an der Reihenfolge (keine Änderung nötig); beide
  laufen. Die Bildschirmfotos in `docs/screens/` sind nicht neu eingecheckt (das macht Schritt 13).
- Doku: `README.md` (Aufzählung der Pakete), `docs/ARCHITEKTUR.md` (Registry, Liste der Pakete), `CLAUDE.md`
  Zeile 19 als damaliger Stand gekennzeichnet. Hinweise der Stufen gelesen: keiner setzt das andere Paket als
  „später“ oder „schon gelernt“ voraus; nichts geändert.

**Geprüft (25.11.2026, Fable): bestanden ohne Korrektur.** 389 Tests grün, Überlauf 0; keine Texte setzen
Tonleitern vor Intervallen voraus (Eintrag in 01_STATUS.md, 16:25; Vermerk hier vom Koordinator nachgetragen).

#### Schritt 4 – Örtliches Datum, Felder `rep` und `klasse`, Karteikasten als reine Logik

**`src/store.js`.**
- `localDay(now = new Date(), offsetMin = now.getTimezoneOffset())` → `"JJJJ-MM-TT"` des örtlichen Tages (rein,
  die Verschiebung ist für Tests einstellbar). `today` ruft `localDay`. `addDays(day, n)` rechnet auf dem Text
  des Tages (über `Date.UTC`, unabhängig von Sommerzeit).
- `touchStreak`: „gestern“ = `addDays(heute, -1)`. Neu: Liegt `lastDay` **in der Zukunft** (alter UTC-Eintrag
  in Zeitzonen westlich von Greenwich), gilt er als heute (nichts ändern). Östlich von Greenwich liegt der alte
  UTC-Tag höchstens einen Tag zurück: Die Serie zählt dann einmalig einen Tag weiter, sie reißt nie ab.
- `fresh()`: `rep: {}`, `klasse: null`, Marker `MIGRATION_WIEDERHOLEN = "wiederholen"` in `migrated`.
- `migrateWiederholen(s, packs, heute)`: wie in 1 beschrieben (je Tag 3 Stufen, beginnend heute, Reihenfolge
  der Pakete, nur Stufen ohne Hilfen mit `best ≥ 8`). `load(storage, now)` reicht das Datum durch; `migrateAll`
  ruft sie als vierte. Weil `store.js` die Pakete nicht kennt, bekommt `load` die Liste der Stufen ohne Hilfen
  als Parameter (`app.js` übergibt sie aus `PACKS`); ohne Liste läuft die Umstellung nicht und der Marker wird
  nicht gesetzt.
- `reset`: behält zusätzlich `klasse`; `rep` wird gelöscht.

**`src/repeat.js` (neu, rein, ohne DOM).**
- `ABSTAENDE = [1, 3, 7, 14, 30]`, `RUNDE_WIEDERHOLEN = 10`, `RUNDE_GRUNDLAGEN = 6`, `MAX_STUFEN = 3`,
  `MIN_AUFGABEN_RATEN = 4`.
- `inBox(level)` = keine Hilfen. `enter(state, levelId, heute)`: Fach 1, fällig morgen (nur wenn noch kein
  Eintrag).
- `due(state, packs, heute)` → Stufen-IDs mit `faellig ≤ heute`, sortiert: am längsten fällig zuerst, bei
  Gleichstand Grundlagen vor dem, was auf ihnen aufbaut (Reihenfolge `PACKS`, dann Stufennummer).
- `nextDue(state, heute)` → frühestes künftiges Datum oder `null`.
- `reviewPlan(state, packs, heute)` → `[{ id, n }]` für die nächste Runde: höchstens `MAX_STUFEN` Stufen,
  Aufteilung 10 / 5+5 / 4+3+3; Stufen mit nur zwei Antwortknöpfen (`level.guess === true`, gesetzt in
  Tonleitern 1–3 und Dreiklänge 1) bekommen mindestens `MIN_AUFGABEN_RATEN` und den größten Anteil.
- `passed(n, fehler)` = `fehler ≤ Math.floor(n / 5)`.
- `applyReview(state, perLevel, heute)` (`perLevel = [{ id, n, ok }]`): bestanden → `fach = min(5, fach + 1)`,
  `faellig = heute + ABSTAENDE[fach − 1]`; sonst `fach = max(1, fach − 1)`, `faellig = heute + 1`; `zuletzt =
  heute`. Ergebnis je Stufe `{ id, sitzt, fach, inTagen }` für die Ergebniskarte.
- `afterRound(state, level, correct, heute)` (normale Runde, 10 Aufgaben): Stufe ohne Hilfen, `correct ≥ 8`,
  kein Eintrag → `enter`; Eintrag vorhanden und fällig → wie bestanden; fällig und `correct < 8` → wie nicht
  bestanden; nicht fällig → nichts.
- `dueText(inTagen)`: „morgen“, „in 3 Tagen“ …; `dayText(day)`: „24.11.“.

**Tests.** `test/store.test.js`: `localDay` mit festen Zeitpunkten und Verschiebungen −480 (Kuala Lumpur), −60
und −120 (Bayern), +300 (New York), je kurz vor und nach Mitternacht; Serie über die Umstellung (alter UTC-Tag
= gestern, = heute, = morgen): kein Abriss; `migrateWiederholen` (Verteilung 3 je Tag, nur ohne Hilfen, Marker,
läuft einmal); alter Stand ohne `rep`/`klasse` lädt; `reset` behält `klasse`. `test/repeat.test.js`: jede
Funktion; Fach 1→2→3→4→5 mit den Abständen 1, 3, 7, 14, 30; Fach 5 bleibt 5 und kommt nach 30 Tagen wieder;
zurück nicht unter 1; `passed` für n = 3, 4, 5, 10. **`test/repeat.sim.test.js`: Lauf über 40 Tage** mit
verstellter Uhr (rein, ohne Browser): Tag 0 drei Stufen geschafft; täglich `due`, `reviewPlan`, `applyReview`;
erwartet werden die Fälligkeiten an den Tagen 1, 4, 11, 25 (und die nächste am Tag 55 außerhalb des Laufs);
eine Stufe wird am Tag 4 nicht bestanden (Fach zurück, am Tag 5 wieder fällig); Ferienpause Tag 12 bis 26
(nichts gespielt): am Tag 27 ist alles fällig, `reviewPlan` liefert trotzdem genau eine Runde mit höchstens
drei Stufen, Grundlagen zuerst; während des ganzen Laufs bleibt jede Stufe offen (`isUnlocked` unverändert wahr).

**Abnahme.** `npm test` grün; in der Oberfläche ändert dieser Schritt nichts außer dem Tageswechsel um
Mitternacht Ortszeit.

**Umgesetzt (25.11.2026, Opus).** Commit a266868 (Prüfung: e234360). `store.js`: `localDay`, `today(now, offsetMin)`, `addDays`, `dayDiff` (für die
Texte in Schritt 8), `touchStreak(s, now, offsetMin)` mit örtlichem Tag; `fresh()` mit `rep: {}`, `klasse: null`
und dem Marker `"wiederholen"`; `migrateWiederholen(s, boxIds, heute)` als vierte Umstellung in `migrateAll`;
`load(storage, now, boxIds)`; `reset` behält `klasse`. `app.js` übergibt `boxIds(PACKS)`. Neues reines Modul
`src/repeat.js` wie oben (dazu `FAECHER` und `boxIds(packs)`); `sw.js`: `src/repeat.js` in `PRECACHE` (der
Cache wird erst in Schritt 13 hochgezählt). In der Oberfläche ändert sich nichts außer dem Tageswechsel
(mit Playwright nachgesehen: alter Stand lädt ohne Fehler, bekommt Fach 1 und den Marker).
- **v1-Stände:** `migrateV1` setzte bisher alle Marker aus `fresh()`; der Marker `"wiederholen"` wird dort jetzt
  herausgenommen, damit auch geschaffte Stufen aus v1 in den Kasten kommen.
- **Umstellung:** Einträge aus der Umstellung tragen `zuletzt: null` (noch nie wiederholt). Je Tag
  `UMSTELLUNG_JE_TAG = 3` in `store.js` (eigene Zahl, weil `repeat.js` `store.js` einbindet; ein Test prüft
  `UMSTELLUNG_JE_TAG === MAX_STUFEN`).
- **`reviewPlan` mit mehreren Ratestufen** (Lücke im Plan): Bei drei fälligen Stufen, von denen zwei oder drei
  `guess` tragen, ließe „mindestens 4“ einer Stufe nur 2 Aufgaben (4 + 4 + 2). Dann kommen nur die ersten zwei
  Stufen in die Runde (5 + 5); die dritte bleibt fällig. So hat jede Stufe mindestens drei, jede Ratestufe
  mindestens vier Aufgaben. Die Anteile gehen zuerst an die Ratestufen, die Reihenfolge der Runde bleibt wie `due`.
- `afterRound` meldet eine neu aufgenommene Stufe mit `neu: true` (für „Kommt morgen zum Wiederholen wieder.“ in
  Schritt 8); `dueText(0)` = „heute“; `dayText("2026-12-05")` = „5.12.“ (ohne führende Null).
- **Lauf über 40 Tage:** Die Fälligkeiten 1, 4, 11, 25 und die nächste an Tag 55 gelten für den Lauf **ohne**
  Ferien. Mit Ferien von Tag 12 bis 26 ist Tag 25 nicht gespielt; die Runde an Tag 27 setzt den Abstand ab Tag
  27 (nächste an Tag 57, so wie `applyReview` es vorgibt). Darum zwei Läufe: ohne Ferien (1, 4, 11, 25, 55; die
  an Tag 4 nicht bestandene Stufe: 1, 4, 5, 8, 15, 29, 59) und mit Ferien (an Tag 27 alle drei fällig, eine
  Runde 4 + 3 + 3, am längsten fällig zuerst, dann Grundlagen vor Intervallen). Dazu derselbe Lauf in Bayern
  (Start 00:30 MEZ) und ein Abbau nach langer Pause (7 Stufen → Runden 3 + 3 + 1, Grundlagen zuerst).
- Tests: `localDay` mit −480, −60, −120, +300 je um Mitternacht, dazu mit `process.env.TZ` (Asia/Kuala_Lumpur,
  Europe/Berlin über beide Umstellungen der Sommerzeit 2026); Serie über die Umstellung (alter UTC-Tag = gestern,
  heute, morgen; Kuala Lumpur, Bayern Winter und Sommer, New York): kein Abriss.

**Prüfung (25.11.2026, Fable).** Bestanden nach einer Korrektur.
- **Serie bei der Umstellung (Korrektur).** Die Annahme „östlich liegt der alte UTC-Tag höchstens einen Tag
  zurück“ stimmt nur für eine Runde von heute. Wer **gestern** vor dem alten Tageswechsel geübt hat (Kuala Lumpur
  vor 8 Uhr, Bayern vor 1 bzw. 2 Uhr), hat „vorgestern“ in `lastDay`; die Serie wäre beim ersten Üben nach dem
  Update abgerissen. `migrateWiederholen(s, boxIds, heute, offsetMin)` setzt deshalb einmalig, nur östlich von
  Greenwich (`offsetMin < 0`), ein `lastDay` von vorgestern auf gestern (`load` reicht `now.getTimezoneOffset()`
  durch). Bewusst großzügig: Auch wer wirklich einen Tag ausgelassen hat, behält bei der Umstellung einmal die
  Serie. Westlich von Greenwich gibt es den Fall nicht.
- **Abweichungen des Umsetzers, beurteilt:** Lauf über 40 Tage mit und ohne Ferien getrennt – richtig, die
  Erwartung im Plan (1, 4, 11, 25 **und** Ferien Tag 12 bis 26) widersprach sich. Zwei Ratestufen unter drei
  fälligen → 5 + 5 – richtig (kein Urteil auf nur zwei Aufgaben; die dritte Stufe steht in der nächsten Runde
  vorn). Marker `"wiederholen"` aus `migrateV1` genommen – richtig. `UMSTELLUNG_JE_TAG` als eigene Zahl mit
  Test auf Gleichheit – in Ordnung. `zuletzt: null` bei Einträgen aus der Umstellung: Schritt 8 muss damit
  umgehen (kein Datum anzeigen).
- **Hingenommen:** Ein `lastDay` weit in der Zukunft (falsch gestellte Geräteuhr) friert die Serie ein, bis der
  Tag erreicht ist. `notes[key].last` aus der Zeit vor Welle 11 bleibt ein UTC-Tag (höchstens ein Tag daneben,
  für die Gewichtung in Schritt 9 ohne Belang). `level.guess` ist in den Paketen noch nicht gesetzt (Schritt 5).

#### Schritt 5 – Voraussetzungen in allen Paketen

- Alle fünf Pakete: `needs` je Stufe nach der Tabelle in 1 (wo die Voreinstellung dasselbe ergibt, ohne Feld),
  `stepNeeds` für die zweischrittigen Stufen laut Tabelle, `skill` für jede Stufe, auf die verwiesen wird:
  `noten-1` „Linien im Violinschlüssel“, `noten-2` „Zwischenräume im Violinschlüssel“, `noten-3` „Noten im
  Violinschlüssel“, `noten-4` „Linien im Bassschlüssel“, `noten-5` „Zwischenräume im Bassschlüssel“, `noten-6`
  „Noten im Bassschlüssel“, `noten-7` „Noten mit Vorzeichen“, `noten-8` „Noten in beiden Schlüsseln“,
  `notenwerte-3` „Notenwerte und Pausen erkennen“, `notenwerte-5` „Dauer in Schlägen“, `notenwerte-7`
  „Punktierte Noten“, `notenwerte-9` „Takt füllen“, `intervall-2` „Notenstufen zählen (Prime bis Oktave)“,
  `intervall-4` „Intervalle rein, klein, groß“, `intervall-6` „Verminderte und übermäßige Intervalle“,
  `intervall-7` „Intervalle abwärts“, `intervall-9` „Intervalle bauen“, `tonleitern-3` „Ganz- und
  Halbtonschritte“, `tonleitern-5` „Dur-Tonleitern“, `tonleitern-9` „Vorzeichen der Dur-Tonleitern“,
  `tonleitern-11` „Tonart aus den Vorzeichen“, `akkorde-1` „Dur- und Moll-Dreiklang“, `akkorde-2`
  „Dreiklangstypen“. `guess: true` in Tonleitern 1–3 und Dreiklänge 1.
- `src/repeat.js`: `needsOf(packs, levelId)` (Feld oder Voreinstellung), `stepNeedsOf(level, q, i)`,
  `skillOf(level)`, `needsText(packs, levelId)` → „Noten mit Vorzeichen · Notenstufen zählen (Prime bis
  Oktave)“.
- Tests (`test/repeat.test.js`): Die ganze Tabelle aus 1 als erwartete Werte (jede der 47 Stufen); die Regeln
  aus 1 (ID vorhanden, Ziel ohne Hilfen, Ziel früher im selben oder in einem früheren Paket, kein Kreis); jedes
  Ziel hat `skill`; `stepNeeds` hat so viele Einträge wie die Stufe Schritte.
- Keine Änderung der Oberfläche in diesem Schritt.

**Umgesetzt (25.11.2026, Opus).** Commit 1e3d729 (Prüfung: 1f32217). Je Paket eine Tabelle `VORAUSSETZUNGEN` (Stufennummer → `needs`, `stepNeeds`,
`skill`, `guess`), beim Bau der Stufen eingemischt; `needs` nur dort, wo die Voreinstellung etwas anderes ergäbe
(ein Test prüft das), also auch `needs: []` an `noten-2`, `-4`, `-5`. `src/repeat.js`: `needsOf`, `stepNeedsOf`,
`skillOf`, `needsText`. Keine Änderung der Oberfläche (kein Überlauf-Lauf nötig).
- **`stepNeeds` mit leerem Eintrag:** Wo die Tabelle für einen Schritt keine Grundlage nennt, steht `[]`:
  `notenwerte-4` Schritt 2 (die Dauer führt Stufe 4 selbst ein), `intervall-3`/`-4` Schritt 2 (Halbtöne zählen;
  in Stufe 4 bietet Schritt 7 „Stufe 3 mit Hilfen üben“ an, siehe 2). So hat jede zweischrittige Stufe der
  Tabelle genau zwei Einträge.
- **Aufgaben mit einem Schritt in zweischrittigen Stufen** (Intervalle 3–7: Prime, Quarte, Quinte, Oktave) haben
  nur Schritt 0 = Notenstufen zählen; `stepNeedsOf(level, q, 0)` liefert dafür den ersten Eintrag. Tonleitern 10
  (ein Schritt bei C-, G-, F-Dur) hat laut Tabelle keine `stepNeeds`.
- **`stepNeedsOf`** gibt `null` zurück, wenn weder die Aufgabe (`q.steps[i].needs`) noch die Stufe etwas je
  Schritt sagt; dann zählt in Schritt 7 `needsOf` als Ganzes. `skillOf`: `skill`, sonst Titel.
- **`guess`** steht genau an den Stufen, deren Aufgaben nur zwei Knöpfe haben (am Vorrat geprüft: Tonleitern
  1–3, Dreiklänge 1); Tonleitern 1 und 2 haben Hilfen und kommen nie in den Kasten, das Feld schadet dort nicht.
- Tests (`test/repeat.test.js`): die 47 Stufen als erwartete Werte von `needsOf`, `stepNeeds` an genau den
  Stufen der Tabelle, Regeln für alle Ziele (auch die aus `stepNeeds`): vorhanden, ohne Hilfen, früher; jedes
  Ziel hat den `skill` aus der Liste oben und nur diese Stufen tragen einen; Tiefensuche ohne Kreis (mit
  Gegenprobe); `stepNeeds`-Länge = größte Schrittzahl am Vorrat; `guess` gegen die Knöpfe von je 100 Aufgaben;
  `reviewPlan` mit Dreiklänge 1 (4 Aufgaben).

#### Schritt 6 – Engine: gemischte Runde

**Ziel.** Eine Runde, deren Aufgaben aus verschiedenen Stufen stammen (Eingabeart, `check`, Ziffern, Namensraster
hängen heute an `r.level`).

- `makeMixed(packs, plan, ctx, rand = Math.random)` (rein): für jeden Eintrag `{ id, n }` erzeugt die Stufe n
  Aufgaben (`level.question(prev, ctx)`, `prev` innerhalb der Stufe), jede bekommt `q.from = level`; danach
  reihum gemischt (nie zwei Aufgaben derselben Stufe hintereinander, solange es anders geht).
- `startMixed(spec, ui, hooks)` mit `spec = { kind: "wiederholen" | "grundlagen", items }`. Im Lauf steht
  `r.mixed = true`; **alle** Stellen, die heute `r.level` lesen (`answer`, `showChoices`, `showQuestion`,
  `applyInput`, `handleKey`, `finishQuestion`), lesen über `cur(r) = r.mixed ? r.items[r.idx].from : r.level`.
- `showQuestion` baut im gemischten Lauf die Eingabe je Aufgabe neu auf (aus `startRound` herausgelöst als
  `setupAnswers(r, level)`: Buchstaben, Namensraster, Auswahlknöpfe, Klaviatur; `r.input =
  effectiveInput(level.input, state.input, namesOnly)`).
- Keine Hilfen und kein „Vorführen“ im gemischten Lauf (`ui.helps.hidden = true`). Warten: nach „daneben“
  immer, nach „richtig“ wie in der Herkunftsstufe (`okWaits(q.from)`), Stufen mit Hilfen kommen nicht vor.
- Herkunft: neues Element `ui.origin` (`#pOrigin`, klein über der Notenzeile, `index.html`): „Intervalle ·
  Stufe 4“ (`originText(pack, level)`, rein).
- Ende: `store.recordMixedRound(s, kind, correct, total, now)` – „wiederholen“: `gained = correct · 10 +
  starsFor(correct) · 20`; „grundlagen“: `gained = correct · 10`; beide `touchStreak`; **kein** Eintrag in
  `s.levels` (keine Sterne, keine beste Runde, keine Freischaltung). Ergebnis an `onFinish`: `{ kind, correct,
  total, gained, avg, results, perLevel: [{ id, n, ok }] }`.
- Für die Fehlermuster (Schritt 7) führt **jede** Runde, auch die normale, ein Protokoll `log: [{ id, ok, oks }]`
  (je Aufgabe die Stufe und das Ergebnis je Schritt) und gibt es im Ergebnis mit.
- Antworten zählen wie bisher über `countAnswer` (`statKey` der Aufgabe, `answered`, `correct`).

**Tests** (`test/engine.test.js`): gemischte Runde mit je einer Aufgabe jeder Eingabeart im Wechsel –
Buchstaben (`noten-3`), Namensraster (`noten-7`), Klaviatur (Vorliebe „keys“), Auswahlknöpfe
(`notenwerte-5`), Ziffern (`intervall-2`), zwei Schritte (`intervall-4`), `namesOnly` (`intervall-9`): richtige
Knöpfe je Aufgabe, richtige Prüfung, Tastatur je Art; `ui.helps` verborgen; `recordMixedRound` (XP, Serie,
`s.levels` unverändert); `perLevel` und `log`; `makeMixed` (Anzahl je Stufe, Reihenfolge, `q.from`). Alle
bisherigen Tests bleiben grün (eine normale Runde verhält sich unverändert).

**Abnahme.** Über die Konsole (`engine.startMixed`) bzw. den vorläufigen Start aus Schritt 7 läuft eine Runde
aus drei Stufen bei 320 und 420 px ohne Überlauf; Wechsel zwischen Namensraster und Auswahlknöpfen ohne Reste
der vorigen Aufgabe.

**Umgesetzt (25.11.2026, Opus, eigener Arbeitsbaum `mixed-11`, zusammengeführt):** Commit f207c4d. `makeMixed(packs,
plan, ctx, rand)` rein (je Stufe eigenes `prev`/`ctx.round`, Aufgaben als Kopie mit `q.from` und `q.fromPack`;
gemischt wird nach „meiste übrige Aufgaben, nicht die zuletzt gezogene Stufe“; unbekannte ID = Fehler).
`startMixed({ kind, items, plan? }, ui, hooks)`; `cur(r)` statt `r.level`; `startRound` in `newRun`/`begin`/
`setupAnswers` zerlegt, Eingabe je Aufgabe neu (`effectiveInput`). Keine Hilfen und kein „Vorführen“ in der
gemischten Runde, Warten wie in der Herkunftsstufe. `originText` („Intervalle · Stufe 4“), Rundenprotokoll `log`
(auch in normalen Runden), `perLevelOf`. `store.js`: `MIXED_KINDS`, `recordMixedRound` (ohne Sterne und
Freischaltung; „wiederholen“ XP wie eine normale Runde, „grundlagen“ 10 je Richtige). `#pOrigin` vor `#pStaff`.
Vorläufiger Start und schlichte Ergebniskarte in `practice.js` (nur Konsole/Playwright), ersetzt in Schritt 7/8.

**Prüfung (25.11.2026, Fable): bestanden nach Korrektur 2e8746d** (Fokus bleibt in der gemischten Runde im
Antwortbereich statt auf `<body>`). Normale Runden unverändert, Eingabewechsel je Aufgabe ohne Reste, `s.levels`
bleibt leer. Hinweise: erste Aufgabe einer neuen Stufe rechnet `okWaits` (bis ~110 ms) zwischen zwei Aufgaben –
auf Handys beobachten; Herkunftszeile ohne `aria-live` (in 7/8 entscheiden); Bonus `starsFor` zählt absolute
Richtige (kürzere Runden kleinerer Bonus, in 8 im Blick); `ueberlauf.mjs` dauert über 10 Minuten.

#### Schritt 7 – „Grundlagen wiederholen“ und Fehlermuster

- `repeat.js`: `basicsPlan(packs, levelId, n = RUNDE_GRUNDLAGEN, only = null)` → `[{ id, n }]` aus `needsOf`
  (gleich verteilt, Rest an die erste; `only`: nur diese eine Grundlage); `basicsOffer(state, packs, levelId,
  heute)` → `{ show, recommend, reason }`: `show`, wenn es Voraussetzungen gibt; `recommend`, wenn eine nie
  gespielt wurde, fällig ist oder zuletzt unter 8 von 10 lag, und seit der letzten Grundlagen-Runde mit
  höchstens einem Fehler kein Auslöser neu zutraf (Merker `s.basics = { "<Stufen-ID>": "JJJJ-MM-TT" }`, zählt
  zum Fortschritt); `gapsOf(packs, level, log)` → Liste `{ need, count, step }` mit `count ≥ LUECKE_AB` (3):
  je Aufgabe mit Schritt i daneben zählt jede Stufe aus `stepNeeds[i]`; bei einschrittigen Stufen zählt eine
  falsche Antwort für `needs` als Ganzes.
- `views/practice.js`:
  - Startkarte: Zeile `#pNeeds` „Dafür brauchst du: Noten mit Vorzeichen · Notenstufen zählen (Prime bis
    Oktave)“ (jeder Eintrag ein Knopf, öffnet die Startkarte jener Stufe) und der Knopf `#pBasics` „Grundlagen
    wiederholen · 6 Aufgaben“. Bei `recommend` steht er als erster, hervorgehoben, mit dem Grund darüber:
    „Empfohlen: ‚Noten mit Vorzeichen‘ hast du hier noch nie geübt.“ / „… ist wieder dran.“ / „… lag zuletzt
    unter 8 von 10.“ (Wortlaut seit 26.11.2026: „Tipp: … hast du in der App noch nicht geübt.“, Abschnitt 8,
    Punkt 18.) Sonst steht er unter „Runde starten“ als ruhiger Knopf (`btn ghost`).
  - `render(arg)`: `arg.mode` „grundlagen“ (mit `arg.levelId`, optional `arg.only`) startet `startMixed`;
    Kopf: „Grundlagen wiederholen“ / „für Intervalle, Stufe 3“; die Wahl Buchstaben/Klaviatur ist verborgen.
  - Ergebniskarte normale Runde: bei weniger als 5 Richtigen „Grundlagen wiederholen“ als erster Knopf; bei
    einem Fehlermuster der Satz „Dreimal lag der erste Schritt daneben (Notenstufen zählen). Das übst du in
    Intervalle, Stufe 2.“ mit „Grundlagen wiederholen“ (nur diese Grundlage) und „Stufe 2 öffnen“.
    Zahlwörter: „Dreimal“, „Viermal“ … „Zehnmal“; „der erste Schritt“ / „der zweite Schritt“; bei
    einschrittigen Stufen „Dreimal lag die Antwort daneben. Das übst du in …“.
  - Ergebniskarte Grundlagen-Runde: „Grundlagen wiederholt“, „5 / 6“, „+50 XP“, je Stufe eine Zeile
    „Intervalle 2 · 3 von 3“ und die Knöpfe „Zurück zu Stufe 3“ (erste), „Nochmal“, „Übersicht“.
- Tests: `basicsPlan` (Verteilung für 1, 2, 3, 4 Voraussetzungen), `basicsOffer` (jeder Auslöser, Verschwinden
  nach einer Runde mit höchstens einem Fehler, Wiederkehr), `gapsOf` (Muster der Liste in 2 mit echten Stufen:
  Intervalle 4 Schritt 1 → `intervall-2`; Tonleitern 4 Schritt 1 → `tonleitern-3`, Schritt 2 → `noten-7`;
  Tonleitern 12; Notenwerte 6, 8); reine Textfunktionen der Start- und Ergebniskarte in
  `test/views/practice.test.js`.
- Abnahme: Startkarte von Intervalle 3 und Tonleitern 12 bei 320 px ohne Überlauf; Grundlagen-Runde zu
  Dreiklänge 1 (aus `intervall-4` und `noten-8`) läuft; nach der Runde ist die Empfehlung weg.

**Umgesetzt (25.11.2026, Opus):** Commit 5b768dd. `repeat.js`: `LUECKE_AB = 3`,
`basicsPlan` (gleich verteilt, Rest an die ersten: 6 / 3+3 / 2+2+2 / 2+2+1+1; `only` als ID oder Liste),
`basicsOffer`, `afterBasics` (Merker `s.basics`), `gapsOf`. `practice.js`: Startkarte mit `#pNeeds`,
`#pBasicsWhy`, `#pBasics`; `render(arg)` mit `mode: "grundlagen"` (und vorläufig `mode: "wiederholen"` mit festem
`plan` bis Schritt 8, nur für die Browserprüfung); der vorläufige Start `practice.startMixed` aus Schritt 6 ist
ersetzt (Konsole/Playwright: `practice.open(arg)` = `ctx.show("practice", arg)`). Ergebniskarten normal (Muster,
„Grundlagen wiederholen“ unter 5) und „Grundlagen wiederholt“. Entscheidungen:
- **„zuletzt unter 8 von 10“** braucht die letzte Runde: `recordRound` trägt seit diesem Schritt `last` (Richtige
  der letzten Runde) und `day` (örtlicher Tag) in `s.levels[id]` ein; ältere Stände ohne `last` zählen mit `best`.
- **„kein Auslöser neu zutraf“** (Merker = Tag der letzten Grundlagen-Runde mit höchstens einem Fehler): „nie
  gespielt“ kann danach nicht neu zutreffen (die Grundlagen-Runde trägt nichts in `s.levels` ein, sonst käme die
  Empfehlung sofort wieder); „wieder dran“ nur, wenn `faellig` nach dem Merker liegt; „unter 8“ nur bei einer
  normalen Runde an einem späteren Tag (Tagesgenauigkeit, weil der Merker laut Plan ein Tag ist). Der Merker gilt
  je Stufe und zählt zum Fortschritt (`fresh().basics = {}`, Zurücksetzen löscht ihn).
- **Fehlermuster:** je Aufgabe zählt jede Grundlage höchstens einmal; `step` nur, wenn alle Fehler zu dieser
  Grundlage aus demselben Schritt kamen (sonst „Dreimal lag die Antwort daneben.“, z. B. Notenwerte 8 mit beiden
  Schritten). Gleiche Zahl und gleicher Schritt werden zu einem Satz zusammengefasst (einschrittige Stufen mit
  mehreren Voraussetzungen, z. B. Notenwerte 10: „… Das übst du in Notenwerte und Pausen, Stufen 3, 5, 7 und 9.“);
  „… öffnen“ nur bei genau einer Grundlage. Die Klammer nennt den `skill` ohne eigene Klammer („Notenstufen
  zählen“). Intervalle 4, zweiter Schritt: allgemeine Regel „Schritt ohne Grundlage (`stepNeeds[i] = []`) in einer
  Stufe ohne Hilfen, deren Stufe davor Hilfen hat“ → `{ need: "intervall-3", helps: true }`, Satz „Mit Hilfen übst
  du das in Stufe 3.“ und Knopf „Stufe 3 mit Hilfen üben“; trifft am Vorrat nur Intervalle 4. In gemischten
  Runden keine Muster (Abschnitt 7).
- **Ergebniskarte:** Gibt es ein Muster, bietet es genau seine Grundlage an; der allgemeine Knopf „Grundlagen
  wiederholen“ (unter 5 Richtigen) entfällt dann, damit nicht zwei gleich beschriftete Knöpfe Verschiedenes tun.
- **Startkarte:** Mit Empfehlung ist „Grundlagen wiederholen“ der Hauptknopf und „Runde starten“ ein normaler
  Knopf darunter; sonst umgekehrt (`btn ghost`). Die Knöpfe in „Dafür brauchst du“ öffnen die Startkarte jener
  Stufe auch dann, wenn sie auf der Startseite noch zu ist (Voraussetzung, Leitsatz „nichts wird gesperrt“;
  `isUnlocked` unverändert).
- **Herkunftszeile `#pOrigin`:** `aria-live="polite"`; die Engine setzt den Text nur, wenn er sich ändert, also
  sagt ein Bildschirmleser die Stufe an, wenn sie (und damit die Eingabeart) wechselt.
- Tests: `test/repeat.test.js` (`basicsPlan` für 1–4 Voraussetzungen und jede Stufe, `basicsOffer` mit jedem
  Auslöser, Verschwinden und Wiederkehr, `gapsOf` mit den Mustern aus 2), `test/views/practice.test.js`
  (Texte der Start- und Ergebniskarte, `resultBasics`). `ueberlauf.mjs`: zwei Grundlagen-Runden über die
  Startkarte (Intervalle 3, Dreiklänge 1) und eine Ergebniskarte mit Muster (Intervalle 4, alles daneben).

**Prüfung (25.11.2026, Fable): bestanden nach Korrektur** (Commit d6c347f):
- **Ein Knopf „Grundlagen wiederholen“ je Ergebniskarte:** Bei zwei Mustern (z. B. Intervalle 5–7, beide Schritte
  daneben) standen zwei gleich beschriftete Hauptknöpfe mit verschiedener Wirkung untereinander. Jetzt steht unter
  jedem Satz nur „Stufe n öffnen“ bzw. „Stufe 3 mit Hilfen üben“ und in der Knopfzeile ein einziger Hauptknopf
  „Grundlagen wiederholen“ für die Grundlagen aller Muster zusammen (`resultBasics().only`).
- **Reihenfolge der Muster:** bei gleicher Zahl der erste Schritt vor dem zweiten (`gapsOf`; in Intervalle 5–7 stand
  der zweite vorn, weil `intervall-2` dort nicht in `needsOf` steht).
- **Merker `s.basics`** wird nur nach einer Runde über alle Voraussetzungen gesetzt; eine Runde nur zu einer
  Grundlage (nach einem Muster) nimmt die Empfehlung zu den übrigen nicht weg.
- **Wortlaut:** „… hast du hier noch nicht geübt.“ statt „noch nie“ (ruhiger, kein Vorwurf); mehrere Pakete in
  einem Satz mit „und in“ („Das übst du in Dreiklänge und Quintenzirkel, Stufe 1 und in Intervalle, Stufe 4.“).
- Tippfläche der Verweise in „Dafür brauchst du“ höher (6 px Innenabstand).
- Geprüft: Sätze für alle 47 Stufen durchgespielt (erster Schritt, zweiter Schritt, beide), alte Stände ohne
  `last`/`day`/`basics` (zählen mit `best`, `fresh()` ergänzt `basics`), `#pOrigin` `aria-live="polite"`.
- Hinweise ohne Änderung: In einschrittigen Stufen löst jede Runde mit höchstens 7 Richtigen den Satz „Dreimal lag
  die Antwort daneben …“ aus (so im Plan, Startwert 3; nach dem Test mit Kindern nachstellen). Mit Jahrgang (Schritt
  11) sind Stufen offen, deren Grundlagen nie gespielt wurden: dort steht die Empfehlung auf vielen Startkarten, bis
  eine Grundlagen-Runde mit höchstens einem Fehler gelaufen ist (so gewollt, nie Pflicht).

#### Schritt 8 – Wiederholung über Tage: Karte „Heute“, Runde „Wiederholen“, Statistik

- `views/home.js`, `index.html` (Karte `.hero`): reine Funktion `todayCard(state, packs, heute)` →
  `{ title, line, primary, secondary, small }`:
  - etwas fällig: Titel „Wiederholen“, Zeile „10 Aufgaben aus Intervalle 4, Tonleitern 5 und Noten lesen 7“,
    Hauptknopf „Wiederholung starten“, zweiter Knopf „Weiter üben: Tonleitern, Stufe 6“.
  - nichts fällig, Kasten nicht leer: Titel „Bereit für eine Runde?“, Hauptknopf „Weiter üben: Tonleitern,
    Stufe 6“, klein „Nächste Wiederholung: morgen“ / „… in 3 Tagen“.
  - Kasten leer: wie heute („Starten: …“ bzw. „Weiter üben: …“, Satz zur Serie); zusätzlich klein „Was du mit
    8 von 10 schaffst, kommt nach einem Tag zum Wiederholen wieder.“
  - Die große Trefferquote entfällt auf der Startseite (sie steht in der Statistik). „Erst anschauen“ bleibt.
  - „Weiter üben“ nennt jetzt Paket und Stufe (bisher nur „Stufe n“).
- Stufenkarten (`levelHtml`): an fälligen Stufen „↻ wieder dran“ (Text, nicht nur Zeichen; `aria` über den
  sichtbaren Text).
- `views/practice.js`: `arg.mode` „wiederholen“ → `reviewPlan` → `makeMixed` → `startMixed`; Kopf
  „Wiederholen“ / „10 Aufgaben aus 3 Stufen“. Ergebniskarte: „Wiederholung beendet“, Sterne nach `starsFor`
  nur als Anzeige der Runde, „8 / 10“, „+… XP“, je Stufe eine Zeile „Intervalle 4 · sitzt · wieder in 7
  Tagen“ bzw. „Tonleitern 5 · noch wacklig · morgen noch einmal“ mit dem Knopf „Stufe 4 mit Hilfen üben“ (die
  Stufe mit Hilfen direkt davor, falls es sie gibt) bzw. „Stufe 5 üben“; unten „Noch eine Wiederholung“ (nur
  wenn weiter etwas fällig ist) und „Übersicht“.
- Normale Runde: `showResult` ruft `repeat.afterRound`; die Ergebniskarte nennt bei einer neu geschafften Stufe
  ohne Hilfen „Kommt morgen zum Wiederholen wieder.“
- `views/stats.js`: je Stufe im Kasten fünf Kästchen (`boxHtml(fach)`, gefüllt bis zum Fach, `role="img"`,
  `aria-label="Fach 3 von 5"`) und „zuletzt geübt am 24.11.“; Stufen mit Hilfen und Stufen außerhalb des
  Kastens ohne Kästchen. Eine Zeile Erklärung: „Fach 1 kommt nach einem Tag wieder, Fach 5 nach 30 Tagen.“
- CSS: Kästchen und „↻“ über vorhandene Tokens; die Karte „Heute“ einspaltig bei 320 px.
- Tests: `todayCard` (drei Fälle, Wortlaut, Aufzählung mit „und“), Zeilen der Ergebniskarte (`reviewLine`),
  `boxHtml`, `afterRound` im Ablauf (`test/views/*.test.js`, `test/repeat.test.js`); der Lauf über 40 Tage
  bleibt grün.
- Abnahme: mit einem vorbereiteten Stand (drei fällige Stufen) zeigt die Startseite die Karte, die Runde läuft,
  die Ergebniskarte nennt je Stufe das Urteil, die Statistik die Fächer; nichts ist rot, kein Zähler für
  Versäumtes; kein Überlauf bei 320 px.

**Umgesetzt (25.11.2026, Opus):** Commit 1730832.
- `views/home.js`: Karte „Heute“ über `todayCard(state, packs, heute)` → `{ title, line, review, cont, small }`
  (drei Fälle wie oben); `index.html`: Knopf `#homeReview` „Wiederholung starten“ (Hauptknopf, wenn etwas fällig
  ist; „Weiter üben“ dann normaler Knopf), Zeile `#homeSmall`; die große Trefferquote ist entfernt, `.hero`
  einspaltig. „Weiter üben“/„Starten“ nennt Paket und Stufe (`continueText`). Stufenkarten: „↻ wieder dran“
  (`againHtml`, Zeichen `aria-hidden`, Text sichtbar, Farbe `--accent`). Die Paketliste ist unverändert; die
  Abschnitte mit Jahrgang („Jetzt dran“ …) kommen in Schritt 12 an derselben Stelle (Kommentar in `render`).
- **Kurzname der Pakete** (neues optionales Feld `pack.short`, ARCHITEKTUR): „Notenwerte“, „Dreiklänge“. In
  Aufzählungen („10 Aufgaben aus Dreiklänge 1 und Notenwerte 5“, Urteilszeilen, „Weiter üben: Dreiklänge,
  Stufe 2“) liest das „und“ aus „Dreiklänge und Quintenzirkel“ sonst wie die Aufzählung. Die Statistik und die
  Überschriften behalten den vollen Titel.
- `views/practice.js`: `{ mode: "wiederholen" }` → `reviewPlan` → `makeMixed` → `startMixed` (der vorläufige
  Start mit festem `plan` aus Schritt 6/7 ist entfernt; nichts fällig → Startseite). Kopf „Wiederholen“ /
  `reviewTitle` („10 Aufgaben aus 3 Stufen“, „… aus einer Stufe“). Nach der Runde `applyReview` mit `perLevel`.
  Ergebniskarte „Wiederholung beendet“: Sterne nur als Anzeige, „8 / 10“, Satz wie in der normalen Runde, XP, je
  Stufe `reviewLine` („Intervalle 4 · sitzt · wieder in 7 Tagen“ / „… · noch wacklig · morgen noch einmal“), bei
  „noch wacklig“ `practiceOffer` („Stufe 4 mit Hilfen üben“, wenn die Stufe direkt davor Hilfen hat, sonst
  „Stufe 5 üben“). „Noch eine Wiederholung“ (Hauptknopf) nur, wenn danach noch etwas fällig ist, sonst ist
  „Übersicht“ der Hauptknopf.
- Normale Runde: `showResult` ruft `afterRound` und speichert; Satz `#rRepeat` (`repeatNote`): neu aufgenommen
  „Neu im Kasten: kommt morgen zum Wiederholen wieder.“, fällige Stufe „Wiederholung: sitzt · wieder in 3 Tagen.“
  bzw. „Wiederholung: noch wacklig · morgen noch einmal.“ (`verdictText` kennt dafür auch „neu im Kasten ·
  morgen zum Wiederholen“).
- `views/stats.js`: `levelRow(level, entry, repEntry)` mit `fach` (nur Stufen ohne Hilfen mit Eintrag; ungültige
  Werte auf 1 … 5 begrenzt) und `zuletzt` = der spätere Tag aus `rep.zuletzt` und `levels[id].day`; **`zuletzt:
  null` aus der Umstellung** zählt nicht, ohne beide Tage gibt es kein Datum. `boxHtml(fach)` (fünf Kästchen,
  `role="img"`, „Fach 3 von 5“), `lastText` („zuletzt geübt am 24.11.“), Erklärung über der Liste nur, wenn etwas
  im Kasten ist: „Kästchen: Fach im Wiederholungskasten. Fach 1 kommt nach einem Tag wieder, Fach 5 nach 30
  Tagen.“ (der Plan nannte nur den zweiten Satz; ohne den ersten ist unklar, was die Kästchen sind).
- **Bonus `starsFor` bei kurzen Runden (Hinweis Prüfung 6):** `reviewPlan` füllt immer `RUNDE_WIEDERHOLEN` = 10
  Aufgaben (auch bei einer oder zwei Stufen), also gilt `starsFor` auf 10 Aufgaben wie in einer normalen Runde;
  „Grundlagen wiederholen“ hat keinen Bonus. Keine Änderung nötig.
- Tests: neu `test/views/home.test.js` (`todayCard` in drei Fällen mit Wortlaut und „und“, lange Pause ohne
  Zähler, Kurznamen, `continueText`, „↻ wieder dran“, Ablauf `recordRound` → `afterRound` → morgen fällig →
  `applyReview` → „in 3 Tagen“); `test/views/practice.test.js` (`reviewTitle`, `verdictText`, `reviewLine`,
  `practiceOffer`, `repeatNote`); `test/views/stats.test.js` (`boxHtml`, `levelRow` mit Kasten und `zuletzt: null`).
  Der Lauf über 40 Tage bleibt grün.
- `ueberlauf.mjs`: zwei Runden „Wiederholen“ über die Karte „Heute“ (Kasten im Stand vorbereitet, je drei fällige
  Stufen, eine mit `zuletzt: null`; geprüft: Knopf da, „wieder dran“ genau an den fälligen Stufen, Urteilszeilen,
  „… üben“ öffnet die Startkarte, danach „Heute“ ohne Fälliges mit „Nächste Wiederholung“), eine normale Runde
  ganz richtig („Neu im Kasten“), Statistik mit Kästchen; „Kasten leer“ ist die erste Startseite.

**Prüfung (25.11.2026, Fable): bestanden nach Korrektur** (Commit bdfa074):
- **Statistik bei 320 px:** `.level-stat-name` trug `min-width: 0`; lange Wörter („Bassschlüssel“,
  „Violinschlüssel“) ragten damit in „noch nicht gespielt“ hinein (in allen Zeilen, auch ohne Kasten;
  `ueberlauf.mjs` sieht Überlappung innerhalb einer Zeile nicht). Ohne `min-width: 0` ist die Spalte wieder so
  breit wie ihr längstes Wort (wie vor Schritt 8).
- **Satz zur Serie auf der Karte „Heute“:** „Eine Runde heute hält die Serie am Leben.“ stand auch direkt nach der
  Runde von heute und bei gerissener Serie (die Zahl in `dayStreak` bleibt bis zur nächsten Runde stehen). Jetzt
  `streakText(s, heute)`: Zusatz nur, wenn bis gestern geübt und heute noch nicht; heute schon geübt → nur „4 Tage
  in Folge geübt.“; Serie gerissen → der allgemeine Satz (kein Hinweis auf Versäumtes).
- **Schreibweise:** „Noch wacklig.“ (`resultMessage`) wie „noch wacklig“ in den Urteilszeilen (beides stand auf
  derselben Ergebniskarte in zwei Schreibweisen).
- **Kurzname `short` (Abweichung des Umsetzers): richtig.** „Dreiklänge 1 und Notenwerte 5“ liest sich eindeutig,
  der volle Titel mit „und“ nicht; Überschriften und Statistik behalten den Titel. Hinweis: Der Satz aus Schritt 7
  („Das übst du in Dreiklänge und Quintenzirkel, Stufe 1 und in …“) nutzt noch den vollen Titel.
- **Ablauf über Tage im Browser** (gestellte Uhr, Zeitzone Kuala Lumpur, 07:30 Uhr – in UTC noch der Vortag):
  Tag 0 Kasten leer → drei Runden → „Neu im Kasten“, „Nächste Wiederholung: morgen“; Tag 1 „Wiederholen“ (3
  Stufen) → Fach 2, „in 3 Tagen“, Serie 2, +160 XP; Tag 2 normale Runde in nicht fälliger Stufe ändert nichts;
  Tag 4 eine Stufe daneben → Fach 1, „morgen noch einmal“, die anderen Fach 3 („in 7 Tagen“); Tag 5 normale
  Runde in der fälligen Stufe → „Wiederholung: sitzt · wieder in 3 Tagen.“; Tag 11 → Fach 4 („in 14 Tagen“);
  nach drei Wochen Pause mit sieben fälligen Stufen nennt die Karte nur die nächste Runde (drei Stufen, am
  längsten fällig zuerst), kein Zähler, „Noch eine Wiederholung“ erst auf der Ergebniskarte; nie eine Stufe
  gesperrt, keine Konsolenfehler.
- Hinweise ohne Änderung: Nach langer Pause tragen alle fälligen Stufen in der Liste „↻ wieder dran“ (so im Plan;
  ruhig, ohne Zahl). Die Zahl der Tagesserie oben in der Leiste bleibt nach einem ausgelassenen Tag bis zur
  nächsten Runde stehen (schon vor Welle 11 so). Die Sterne der Ergebniskarte „Wiederholen“ sind nur Anzeige;
  bei 0 Richtigen stehen drei leere Sterne.

#### Schritt 9 – Gewichtete Auswahl in Intervalle und Tonleitern, Gewicht nach Tagen

- `src/adapt.js`: `TAGE_WIE_NEU = 7`; `weight(entry, heute)`: Eine „sichere“ Aufgabe, deren `last` mindestens
  `TAGE_WIE_NEU` Tage zurückliegt, bekommt das Gewicht von „neu“ (ohne `heute` wie bisher). Neu
  `pickAmong(cands, keyOf, notes, rand, heute)`: gewichtete Wahl aus einer schon gefilterten Liste (mit
  `ANTEIL_ZUFALL`), ohne eigene Regel zu `prev`.
- `packs/intervalle.js` (`pickItem`, `pickBy`, `pickBuild9`, `pickCheck`) und `packs/tonleitern.js` (`pickItem`,
  `pickStep`): An der Stelle, an der heute gleichverteilt aus den Kandidaten gezogen wird, zieht `pickAmong`
  über `statKey`, wenn `ctx.notes` da ist. **Alle Regeln davor bleiben** (Gruppen gleich häufig, Anteil der
  Halbtonschritte `HALF_P`, „Prime höchstens einmal je Runde“, nie dieselbe Aufgabe zweimal hintereinander).
  Ohne `ctx.notes` (Stichprobe `okTextsMax`, Tests) verhalten sich die Pakete wie bisher.
- „Notenwerte und Pausen“ und „Dreiklänge“ schreiben keine `statKey`s und bleiben unverändert (siehe „Nicht in
  dieser Welle“).
- Tests: `weight` mit Datum (6 Tage: sicher, 7 Tage: wie neu); `pickAmong` mit festem Zufall; je Paket: eine als
  „unsicher“ eingetragene Aufgabe kommt in 2000 Zügen deutlich öfter als im Mittel, die Regeln der Vorräte gelten
  weiter (bestehende Tests grün).
- Abnahme: `npm test` grün; fünf Runden Intervalle 4 und Tonleitern 5 im Browser ohne Auffälligkeiten.
  Dieser Schritt ist von den anderen unabhängig; zeigt die Prüfung Nebenwirkungen in den Vorräten, wird er
  zurückgenommen, ohne dass etwas anderes davon abhängt.

**Umgesetzt (25.11.2026, Opus):** Commit bcf50a8 (Prüfung: e055125). `adapt.js`: `TAGE_WIE_NEU = 7`,
`weight(entry, heute)` (nur „sicher“ wird nach 7 Tagen wie „neu“; fehlendes, beschädigtes oder künftiges `last` ändert
nichts), `pickAmong(cands, keyOf, notes, rand, heute, baseOf)`. Die Pakete bekommen je Stufe eine Funktion, die den
`statKey` einer Aufgabe aus dem Vorrat liefert (`numberStat`, `twoStepStat`, `buildStat`, `checkStat`; `stepStat`,
`gapStat`, `oddStat`, `sigStat`, `majorStat`, `minorStat`); die Fragen tragen genau diese Texte ein (Tests gleichen
beides ab). `heute` kommt aus `ctx.heute` (Tests) oder `today()` aus `store.js`. Entscheidungen und Abweichungen:
- **Intervalle: gewichtet wird die Gruppe, nicht der Zug in der Gruppe.** Alle Aufgaben einer Gruppe (Zahl bzw.
  Intervall) tragen denselben `statKey` ein (Test); eine Gewichtung erst im Zug innerhalb der Gruppe hätte nichts
  bewirkt. Deshalb wählt `pickBy` die Gruppe mit `pickAmong` und dem Grundgewicht als `baseOf` (1, Prime
  `PRIME_WEIGHT`), der Zug in der Gruppe bleibt gleichverteilt. Ohne Fortschritt und im Zufallsanteil (30 %) sind die
  Gruppen wie bisher gleich häufig (Prime seltener); mit Fortschritt kommt ein unsicheres Intervall etwa 2,6- bis
  3-mal so oft wie das Mittel. Davor bleiben: Prime höchstens einmal je Runde, nie dieselbe Aufgabe zweimal
  hintereinander, Richtung in Stufe 9 und Urteil in Stufe 10 je gleich wahrscheinlich (Tests).
- **Tonleitern 10 bis 13 (`pickKey`) gewichten auch**, obwohl der Plan nur `pickItem` und `pickStep` nennt: Sie
  schreiben `statKey`s („Dur zu …“, „Moll zu …“), und Abschnitt 3 will alle Stufen mit `statKey` gewichten.
  `pickStep` (Stufe 1–4) wählt erst Ganz oder Halb mit dem festen Anteil (`HALF_P`, `GAP_HALF_P`, Test), dann
  gewichtet in der Liste.
- `baseOf` ist ein sechster, freiwilliger Parameter von `pickAmong` (für die seltene Prime).
- `okTextsMax` gibt `notes: {}` mit; dann sind alle Gewichte gleich (alles „neu“), die Verteilung ist dieselbe wie
  vorher, nur die Zufallsfolge eine andere.
- Browser (Playwright, 420 px hell und 320 px dunkel): je fünf Runden Intervalle 4 und Tonleitern 5, keine
  Konsolenfehler, nie dieselbe Aufgabe zweimal hintereinander, Prime höchstens einmal je Runde. Keine Änderung an
  Oberfläche oder Texten, deshalb keine Überlauf-Prüfung nötig.
- Rücknahme: den Commit zurücknehmen; nichts anderes hängt davon ab.

**Prüfung (25.11.2026, Fable):** bestanden nach Korrektur. Die vier Abweichungen sind richtig entschieden (Gruppe
gewichten, weil sonst nichts wirkt; Tonleitern 10–13 gehören nach Abschnitt 3 dazu; `baseOf` hält die Prime selten;
`notes: {}` in `okTextsMax` gab es schon, die Verteilung ist dieselbe – nachgemessen je Stufe mit 15 000 Zügen,
Abweichung je `statKey` unter 1 %).
- Korrektur: Die neuen Häufigkeitstests liefen über `Math.random` und hätten selten zufällig scheitern können.
  Jetzt zieht jede Auswahl beider Pakete über `ctx.rand` (freiwillig, sonst `Math.random`; auch Gruppe, Aufgabe in
  der Gruppe, Richtung in Intervalle 9, Urteil in Intervalle 10, Ganz/Halb in Tonleitern 1–4), und die Tests geben
  einen festen Zufall mit (mulberry32 mit Startwert). Gleicher Startwert → gleiche Folge von Aufgaben.
- Keine Antwort wird vorhersagbar: Im schlimmsten Fall (eine Aufgabe unsicher, alle anderen sicher und heute geübt)
  hat die häufigste Antwort einer Stufe höchstens etwa ein Drittel (Intervalle 1: 33 %, sonst 9 bis 26 %); in
  Tonleitern 1–3 bleibt „Ganztonschritt“ bei 60 %, in Intervalle 10 jedes Urteil bei einem Viertel.
- Prime: höchstens einmal je Runde bleibt. Ist die Prime selbst unsicher und alles andere sicher, kommt sie in
  etwa der Hälfte bis zwei Dritteln der Runden einmal vor (ohne Fortschritt in etwa einem Viertel bis einem
  Drittel) – gewollt, weil sie dann geübt werden soll.

#### Schritt 10 – QR-Code-Modul (`src/qr.js`)

Eigener kleiner Encoder, keine Abhängigkeit, kein Netz, rein (ohne DOM); die Datei kommt in `PRECACHE` und läuft
damit offline.

- Umfang: QR-Code Modell 2, **Byte-Modus** (UTF-8), **Fehlerkorrektur M**, **Versionen 1 bis 10** (bis 213
  Bytes). Die Links dieser Welle haben 55 Zeichen (`…/notenlernapp/#klasse=6`, Version 4) bis etwa 135 Zeichen
  (eigener Zuschnitt für alle fünf Pakete, Version 8). Längerer Text → `null` (die Seite zeigt dann nur den
  Link).
- Schnittstelle: `qrMatrix(text)` → `{ version, size, mask, modules: boolean[][] }` oder `null`;
  `qrSvg(text, { scale = 6, margin = 4 })` → SVG-Text (ein `<path>` für die dunklen Module auf heller Fläche,
  Ruhezone 4 Module, `shape-rendering="crispEdges"`, `role="img"` mit `aria-label`). Farben über zwei eigene
  Tokens `--qr-dark` und `--qr-light` auf `:root`, **in hell und dunkel gleich** (schwarz auf weiß; ein
  umgekehrter Code ist für viele Scanner unlesbar).
- Bausteine und feste Tabellen (im Code als Konstanten, mit Kommentar zur Herkunft ISO/IEC 18004):
  - Datenbytes je Version bei M: 16, 28, 44, 64, 86, 108, 124, 154, 182, 216; Fehlerkorrektur-Bytes je Block:
    10, 16, 26, 18, 24, 16, 18, 22, 22, 26; Blöcke: 1, 1, 1, 2, 2, 4, 4, 2 + 2 (38 und 39 Datenbytes), 3 + 2
    (36 und 37), 4 + 1 (43 und 44). Nutzbare Bytes im Byte-Modus: 14, 26, 42, 62, 84, 106, 122, 152, 180, 213
    (Modus 4 Bit, Länge 8 Bit bis Version 9, 16 Bit bei Version 10).
  - Auffüllen: Abschluss 0000, auf volle Bytes, dann abwechselnd 236 und 17.
  - Reed-Solomon über GF(256) mit dem Polynom 0x11D; Blöcke verschränkt (erst Daten, dann Fehlerkorrektur);
    Restbits: Version 2 bis 6 je 7, sonst 0.
  - Muster: drei Suchmuster mit Trennern, Taktlinien, dunkles Modul, Ausrichtungsmuster (Mitten: V2 6/18, V3
    6/22, V4 6/26, V5 6/30, V6 6/34, V7 6/22/38, V8 6/24/42, V9 6/26/46, V10 6/28/50).
  - Formatangabe: 15 Bit, BCH mit 0x537, Maske 0x5412; Versionsangabe ab Version 7: 18 Bit, BCH mit 0x1F25.
  - Alle acht Masken, Wahl nach den vier Strafregeln.
- **Tests (`test/qr.test.js`).** Verlässlich ableitbare Bezugswerte (am 25.11.2026 nachgerechnet):
  - Formatangabe für M, Maske 0 bis 7: `101010000010010`, `101000100100101`, `101111001111100`,
    `101101101001011`, `100010111111001`, `100000011001110`, `100111110010111`, `100101010100000`.
  - Versionsangabe: V7 `000111110010010100`, V8 `001000010110111100`, V9 `001001101010011001`, V10
    `001010010011010011`.
  - Reed-Solomon: Daten `32 91 11 120 209 114 220 77 67 64 236 17 236 17 236 17` mit 10 Prüfbytes →
    `196 35 39 119 235 215 231 226 93 23` (bekanntes Beispiel „HELLO WORLD“, Version 1-M).
  - Kapazitäten: Texte mit 14/15, 26/27 … 213/214 Bytes ergeben Version n bzw. n + 1 (214 → `null`).
  - Struktur für jede Version 1 bis 10: Größe 17 + 4 · Version; Suchmuster, Trenner, Taktlinien, dunkles Modul
    und Ausrichtungsmuster an ihren Stellen; die gelesene Formatangabe ist eine der acht oben und passt zu `mask`.
  - **Selbstprüfung durch Rücklesen** (statt fertiger Bezugsmatrizen: eine ganze Matrix lässt sich hier nicht
    verlässlich von Hand ableiten, und eine Bibliothek darf nicht ins Projekt): Ein kleiner Leser nur im Test
    (Format lesen, Maske abnehmen, Bytes im Zickzack lesen, Blöcke entschränken, Reed-Solomon-Syndrome müssen
    0 sein, Byte-Modus auslesen) gibt für jeden Link dieser Welle (alle Jahrgänge, mit `zweig`, mit `dran`,
    `keine`) und für Zufallstexte jeder Länge 1 bis 213 genau den Text zurück. Dazu ein Test mit Umlauten
    (UTF-8).
  - Ehrlich: Rücklesen mit eigenem Leser findet keinen Fehler, den Schreiber und Leser gemeinsam haben (z. B.
    eine falsch verstandene Leserichtung). Deshalb zusätzlich, **außerhalb von `npm test`**: In der
    Cloud-Umgebung den Code für drei Links als Bild rendern (Playwright) und mit einem unabhängigen Leser
    prüfen (dort vorhanden: `cv2.QRCodeDetector` aus OpenCV); Ergebnis im Commit vermerken. Und Sandra scannt
    vor dem Push einmal mit der Handykamera (Abschnitt 8).
- Abnahme: `npm test` grün; die Gegenprobe mit dem unabhängigen Leser liest alle drei Links.

**Umgesetzt (25.11.2026, Opus, eigener Arbeitsbaum `qr-11`, zusammengeführt):** Commits 3689ed3 (Modul, Tests,
Gegenprobe `docs/screens/qr-gegenprobe.py`), 51e705a (PRECACHE). `qrMatrix(text, { mask })` (`mask` nur für Tests,
ungültige Werte → Wahl nach Strafregeln), `qrSvg(text, { scale = 6, margin = 4, label })` mit `role="img"`, Farben
`var(--qr-dark, #000)` / `var(--qr-light, #fff)` (Tokens folgen in Schritt 12). Strafregel 3 zählt die Ruhezone als
hell (Norm 2015). Tests: Bezugswerte, Struktur V1–V10, alle acht Masken, eigener Testleser für 37 Links,
Zufallstexte 1–213 Bytes.

**Prüfung (25.11.2026, Fable): bestanden nach Korrektur e478c74** (ungültige Maske abgefangen, `strafe()` mit von
Hand gerechneten Flächen getestet, Gegenprobe vergleicht Modul für Modul mit `cv2.QRCodeEncoder`: 93 Texte gleich;
Strafregeln an 107 Texten × 8 Masken nachgerechnet). Gegenprobe 22/22 mit drei Lesern (aruco, wechat, zbar). Der
klassische `cv2.QRCodeDetector` verfehlt manche Codes ab Version 8 – genauso bei OpenCVs eigenem Encoder, also
Leserschwäche, kein Defekt. Für Schritt 12: sprechendes `label` („QR-Code für Jahrgang 6“), `scale` ≥ 6.
Offen für Sandra: Handy-Scan (iOS/Android) je eines kurzen (V4) und eines langen Codes (V8–V10).

#### Schritt 11 – Jahrgang: Tabelle, Link, Bestätigung, Öffnen

- `src/klasse.js` (neu, rein): `JAHRGAENGE = [5 … 13]`; `DRAN` und `DRAN_MUG` nach der Tabelle in 4 (je Jahrgang
  ein Objekt je Paket-ID; Quellen als Kommentar); `dranFor(jahrgang, zweig)`; `parseLink(hash, packs)` →
  `{ jahrgang, zweig, dran }`, `{ keine: true }` oder `null` (streng: nur die Formen aus 4; unbekannter
  Parameter, unbekanntes Paket, Zahl außerhalb 0 … Stufenzahl, doppelte Angabe, Jahrgang außerhalb 5 … 13 →
  `null`); `buildLink(base, { jahrgang, zweig, dran }, packs)` (nennt nur Abweichungen von der Voreinstellung;
  `parseLink(buildLink(x))` ergibt wieder x); `sameKlasse(a, b)`; `klasseText(k)` → „Jahrgang 6“ / „Jahrgang 6,
  Musisches Gymnasium“ / „Jahrgang 6, eigene Auswahl“; `sections(state, packs)` → `{ jetzt, gewesen, hinaus }`
  (Listen von Stufen-IDs nach 4, „Was die Einstellung ändert“); `nextUp(state, packs)` (erste nicht geschaffte
  Stufe aus „Jetzt dran“ oder `null`).
- `src/store.js`: `isUnlocked` zusätzlich wahr, wenn `level.no ≤ (s.klasse && s.klasse.dran[pack.id] || 0)`.
  `setKlasse(s, k)` / `clearKlasse(s)` (einzige Stellen, die `klasse` schreiben).
- `src/app.js`: beim Start und bei `hashchange` die Adresse lesen. `#klasse=…`: `parseLink`; `null` → Hinweis
  „Der Link passt nicht zu dieser App-Version.“ (Leiste wie der Update-Hinweis, „Schließen“); gleich der
  geltenden Einstellung → nichts; sonst Bestätigung in einem `<dialog id="klasseDialog">` (`showModal`, Fokus
  auf dem ersten Knopf, Escape = „Nicht übernehmen“):
  - Setzen: Überschrift „Einstellung deiner Lehrkraft übernehmen?“, darunter „Jahrgang 6“ (bzw. `klasseText`)
    und „Alles bis dahin ist dann sofort offen. Dein Fortschritt bleibt, es schließt sich nichts.“; bei einer
    bestehenden Einstellung zusätzlich „Bisher: Jahrgang 5.“ Knöpfe „Übernehmen“ und „Nicht übernehmen“.
  - Entfernen: „Jahrgang entfernen?“, „Dein Fortschritt bleibt, es schließt sich nichts.“, Knöpfe „Entfernen“
    und „Nicht entfernen“.
  - Danach in jedem Fall `history.replaceState` ohne die Angabe; Startseite neu zeichnen.
- `grade` aus allen fünf Paketen entfernen; Tests anpassen (`test/packs/intervalle.test.js` Zeile 32,
  `tonleitern.test.js` Zeile 33, `notenwerte.test.js` Zeile 40); ARCHITEKTUR (Paket-Schnittstelle).
- Tests (`test/klasse.test.js`, `test/store.test.js`): Tabelle je Jahrgang wie in 4 und **aufsteigend** (kein
  Jahrgang hat weniger als der davor); `parseLink` für jede gültige Form und eine Liste ungültiger (leerer
  Wert, `klasse=4`, `klasse=14`, `dran=noten:9`, `dran=foo:1`, `dran=noten:x`, zusätzlicher Parameter,
  Großschreibung); Rundlauf `buildLink`/`parseLink`; `offenMitKlasse ⊇ offenOhneKlasse` für alle Jahrgänge und
  mehrere Spielstände; Wechsel 7 → 5 → keine schließt keine gespielte oder nach der üblichen Regel offene
  Stufe; `sections` (Jahrgang 5 ohne Fortschritt: alles aus „dran“ in „Jetzt dran“; Jahrgang 7 ohne
  Fortschritt: „Jetzt dran“ = Dreiklänge 5 und 6, alles andere bis „dran“ in „Schon dran gewesen“; Jahrgang 9:
  „Jetzt dran“ leer); ungültiger Link fasst den Spielstand nicht an; `reset` behält `klasse`.
- Abnahme (Browser): `#klasse=6` fragt einmal, „Übernehmen“ öffnet Intervalle 3 und 4 sofort, Neuladen fragt
  nicht wieder; `#klasse=keine` entfernt; `#klasse=99` zeigt den Hinweis; Dialog mit Tastatur bedienbar, bei
  320 px ohne Überlauf.

**Umgesetzt (25.11.2026, Opus, eigener Arbeitsbaum `klasse-11`, zusammengeführt):** Commit 12280c5. `src/klasse.js`
(rein): `DRAN`/`DRAN_MUG` wie Abschnitt 4 (MuG ab Jahrgang 6 Intervalle bis 10; Quellen als Kommentar), `dranFor`,
`parseLink` (streng: unbekannte, doppelte, leere Angaben, Zahlen außerhalb, führende Null, Großschreibung und
`dran`/`zweig` ohne `klasse` werden verworfen; Reihenfolge beliebig, prozentkodiert erlaubt), `buildLink`,
`sameKlasse`, `klasseText`, `sections`, `nextUp`, `isKlasseLink`, `dranOf`. `store.js`: `isUnlocked` zusätzlich bei
`no ≤ klasse.dran[pack]` (auch „Jetzt dran“ sofort offen), `klasseDran`, `setKlasse`, `clearKlasse`. `app.js`: Adresse
bei Start und `hashchange`, Bestätigung im `<dialog id="klasseDialog">` (mit „Bisher: …“), danach
`history.replaceState`; Hinweisleiste `#klasseBar` bei unpassendem Link; Token `--backdrop`. Kein Schalter in der App.
`grade` aus allen Paketen entfernt. Entscheidungen: nach „Nicht übernehmen“ kein Neuzeichnen (laufende Runde bleibt);
gleiche Einstellung fragt nicht; `sections`: „Jetzt dran“ beginnt über der Voreinstellung des Vorjahrs im selben
Zweig, geschafft = beste Runde ≥ 8. Tests in `test/klasse.test.js` (nicht zusätzlich in `store.test.js`).

**Prüfung (25.11.2026, Fable): bestanden nach Korrektur abe8a48** (Dialog sagt beim Vorlesen den Jahrgang an;
zweiter Link bei offener Frage ersetzt nur den Inhalt). 14 fehlerhafte und bösartige Links im Browser: nichts
eingeschleust, Spielstand unverändert. Hinweise: `#klasse6` ohne „=“ wird still übergangen; „Übernehmen“ wechselt
auf die Startseite; `setKlasse` nur mit Ergebnissen von `parseLink` aufrufen (Schritt 12).

#### Schritt 12 – Lehrkraft-Seite mit Link und QR-Code, Abschnitte der Startseite

- `src/views/lehrkraft.js` (neu), `index.html` (`<section id="view-lehrkraft" hidden>`), `app.js` (Ansicht
  `lehrkraft`, erreichbar über `#lehrkraft` und `hashchange`; kein Eintrag in der unteren Leiste; „Zurück zur
  App“ führt zur Startseite), `sw.js` (`PRECACHE`).
- Inhalt (Anrede „Sie“):
  - Überschrift „Für Lehrkräfte“, Einleitung: „Hier erzeugen Sie einen Link und einen QR-Code für Ihre Klasse.
    Die Schülerinnen und Schüler öffnen den Link oder scannen den Code und bestätigen einmal. Der Link enthält
    nur den Jahrgang und die Auswahl der Stufen – keine Namen, keine Ergebnisse. Nichts verlässt das Gerät.
    Auf diesem Gerät ändert sich durch diese Seite nichts.“
  - „Jahrgang“: Auswahl 5 bis 13; Kästchen „Musisches Gymnasium“.
  - „Was ist dran?“: je Paket eine Auswahl „bis Stufe …“ (0 = „noch nichts“, sonst Nummer und Titel der Stufe),
    vorbelegt aus der Tabelle; Knopf „Voreinstellung für Jahrgang 6“. Darunter klein: „Voreinstellung nach dem
    LehrplanPLUS (Gymnasium Bayern, Musik). Alles Frühere bleibt offen, nichts wird gesperrt.“
  - „Link für die Klasse“: der Link als Text (nur lesbar, markierbar), „Link kopieren“ (Rückmeldung „Kopiert“),
    der QR-Code (`qrSvg`), „QR-Code groß zeigen“ (füllt die Breite, für Beamer und Tafel; `Esc` bzw. „Schließen“).
  - „Jahrgang wieder entfernen“: Link `#klasse=keine` mit eigenem, kleinerem QR-Code.
  - Basis des Links: `location.origin + location.pathname`.
- Reine Teile für Tests: `linkFor(base, form, packs)`, `optionsFor(pack)`.
- `views/home.js`: mit gesetztem Jahrgang drei Abschnitte aus `klasse.sections`: „Jetzt dran“ (Stufenkarten
  mit dem Paketnamen in der Unterzeile), „Schon dran gewesen“ (je Paket ein Abschnitt wie heute), „Darüber
  hinaus“ (`<details>`, zugeklappt, je Paket). Ist „Jetzt dran“ leer: Satz „In Jahrgang 9 kommt nichts Neues
  dazu. Alles hier ist zum Wiederholen da.“ Über den Abschnitten klein „Jahrgang 6 · über den Link deiner
  Lehrkraft“. Ohne Jahrgang bleibt die Startseite wie nach Schritt 8. „Weiter üben“ nimmt `klasse.nextUp`,
  sonst wie bisher.
- `views/stats.js`: am Ende „Jahrgang 6 (über den Link deiner Lehrkraft)“ bzw. nichts; Textlink „Für
  Lehrkräfte“ (`href="#lehrkraft"`).
- Tests: `test/views/lehrkraft.test.js` (Link je Auswahl, nur Abweichungen im Link, MuG), reine Teile der
  Startseite (`homeSections`-Texte), `test/sw.test.js` (neue Dateien in `PRECACHE`).
- Abnahme: Seite bei 320 und 420 px ohne Überlauf, QR-Code scharf und mit Ruhezone, im dunklen Modus schwarz
  auf weiß; der gescannte Link öffnet die App mit der Bestätigung; offline (Netz aus, nach erstem Laden)
  erscheint der QR-Code weiter.

**Umgesetzt (25.11.2026, Opus):** Commit 094fb13. `src/views/lehrkraft.js` (Anrede „Sie“, setzt nichts auf dem Gerät:
kein `ctx.state`, kein `ctx.save`, kein `localStorage` – als Test und im Browser geprüft), Ansicht über `#lehrkraft`
und den Textlink am Ende der Statistik; „Zurück zur App“ und jeder andere Ansichtswechsel nehmen `#lehrkraft` aus
der Adresszeile. Reine Teile `optionsFor`, `linkFor` (über `klasse.buildLink`, nur Abweichungen), `removeLinkFor`,
`presetForm`, `isPreset`, `qrLabel` („QR-Code für Jahrgang 6“), `qrHtml`, `baseOf`. QR-Code für die Klasse mit 8 px
je Modul, Code zum Entfernen mit 6 px (kleiner), beide mit Ruhezone; Tokens `--qr-dark`/`--qr-light` nur auf dem
hellen `:root` (dunkel gleich, Test in `css.test.js`). „QR-Code groß zeigen“ als `<dialog id="qrBig">` (füllt die
Breite, Esc bzw. „Schließen“, Fokus zurück auf den Knopf). Startseite mit Jahrgang: `homeSections` (Hinweis, „Jetzt
dran“ mit Paket-Kurzname in der Unterzeile, „Schon dran gewesen“ je Paket, „Darüber hinaus“ zugeklappt), „Weiter
üben“ und „Erst anschauen“ über `continueId` (= `klasse.nextUp`, sonst aktuelle Stufe); ohne Jahrgang dieselbe
Ausgabe wie nach Schritt 8. Statistik: „Jahrgang 6 (über den Link deiner Lehrkraft)“ und Textlink. Fehlermuster-Satz
und Knopf „… öffnen“ mit `packShort`. Leser der QR-Tests nach `test/qrleser.js` ausgelagert (dazu `svgModule`:
Module aus dem SVG). `PRECACHE` um die Ansicht ergänzt (Cache bleibt -13). Entscheidungen: Die Seite beginnt immer
mit Jahrgang 5 (nicht mit der Einstellung des Geräts); Wechsel von Jahrgang oder „Musisches Gymnasium“ setzt die
Auswahl auf die Voreinstellung, der Knopf „Voreinstellung für Jahrgang n“ ist nur bei eigener Auswahl aktiv; bei
leerem „Jetzt dran“ unterscheidet die Seite „In Jahrgang 9 kommt nichts Neues dazu …“ von „Was in Jahrgang 7 neu
ist, hast du mit 8 von 10 geschafft …“. Rücklesen der Codes aus der Seite (kurz V3, lang V6 bei `localhost`;
mit der GitHub-Adresse im Test ab V7) mit dem Testleser und mit OpenCV WeChat: alle gleich dem Link. 518 Tests grün,
Überlauf 0 bei 320 und 420 px. Offen für Sandra: Handy-Scan (8.14).

**Geprüft (26.11.2026, Fable): bestanden nach Korrektur** (Commit aa4bfa5). Im Browser unter der echten Adresse
`https://sandrastoerkel.github.io/notenlernapp/` (Dateien lokal untergeschoben) bei 420 px hell und 320 px dunkel:
Startseite ohne Jahrgang zeichengleich mit dem Stand nach Schritt 8 (bdfa074); mit Jahrgang 5, 7, 9, 13 und 6 MuG
stimmen die Abschnitte mit `klasse.sections` überein, die Karte „Heute“ steht zuoberst, „Darüber hinaus“ ist
zugeklappt, „Weiter üben“ öffnet `klasse.nextUp`; der Jahrgang öffnet nur (`store.isUnlocked`), er sperrt nichts.
Lehrkraft-Seite: jeder Link wird von `parseLink` angenommen, nur Abweichungen im Link, „Kopiert“ (Zwischenablage
gleich Link), großer Code mit Esc und „Schließen“, Fokus zurück, gespeicherter Stand unverändert; Codes aus
Bildschirmfotos (auch dunkel: schwarz auf weiß, Ruhezone) mit OpenCV und OpenCV WeChat zurückgelesen, kurz (V4, V5)
und lang (V8, 118 Zeichen) gleich dem Link; ohne Netz nach dem ersten Laden erscheinen Seite und Codes weiter.
Korrekturen: (1) Mit Jahrgang war die Stufe `state.current` umrandet, „Weiter üben“ führte aber zu einer anderen
(`nextUp`) – umrandet ist jetzt die Stufe von „Weiter üben“ (`levelHtml(…, cur)`, ohne Jahrgang unverändert).
(2) Satz „… hast du mit mindestens 8 von 10 geschafft“ (vorher „mit 8 von 10“, bei 10 von 10 ungenau). (3) Die zwei
Knöpfe „Link kopieren“ haben unterscheidbare Namen für Screenreader. Entscheidungen der Umsetzung angenommen: Die
Seite beginnt mit Jahrgang 5 (sie liest den Stand des Geräts nicht); Wechsel von Jahrgang oder Zweig setzt die
Auswahl zurück („dran bis“ bezieht sich auf den Jahrgang, der Knopf bliebe sonst mehrdeutig); zwei Sätze bei leerem
„Jetzt dran“; „… Noten sitzen noch nicht“ nur einmal, beim ersten Abschnitt mit „Noten lesen“. Hinweis: Bei 320 px
ist der Code zum Entfernen so breit wie der Code der Klasse (beide füllen die Karte); auf breiteren Bildschirmen ist
er kleiner. 519 Tests grün. Offen für Sandra: 8.14 und 8.19.

#### Schritt 13 – Doku, Cache, Bildschirmfotos, Überlauf, Lauf über 40 Tage

- Doku: `docs/ARCHITEKTUR.md` (neue Module `repeat.js`, `klasse.js`, `qr.js`, `views/lehrkraft.js`; Engine:
  gemischte Runde, `cur(r)`, `ui.origin`, Protokoll; Paket-Schnittstelle: `needs`, `stepNeeds`, `skill`,
  `guess`, `tab`, ohne `grade`; Fortschritt: `rep`, `klasse`, `basics`, Marker, örtliches Datum; Ansichten:
  Reiter in „Lernen“, Karte „Heute“, Adress-Angaben `#lehrkraft` und `#klasse=…`), `docs/KONZEPT.md`
  (Wiederholen ist der Kern, Jahrgang), `README.md` (Pakete in neuer Reihenfolge, „Für Lehrkräfte“ mit der
  Adresse, Datenschutz-Satz zum Link), `CLAUDE.md` (Stand Welle 11, feste Entscheidungen vom 24./25.11.2026),
  dieser Abschnitt um „Umgesetzt“ ergänzt (Commits je Schritt, Entscheidungen der Prüfer).
- `sw.js`: Cache **`notenheld-v0.2.0-14`**; `PRECACHE` mit `src/repeat.js`, `src/klasse.js`, `src/qr.js`,
  `src/views/lehrkraft.js` (`test/sw.test.js` prüft die Vollständigkeit).
- **Neues Skript `docs/screens/pruefung.mjs`** (Bildschirmfotos für die Prüfung aus drei Perspektiven; Playwright
  wie in `screenshots.mjs`, keine Abhängigkeit der App): 420 px hell und 320 px dunkel, ganze Seite, feste Uhr
  (`page.clock.setFixedTime`), vorbereitete Spielstände über `addInitScript`; Ausgabe nach `OUT` (Vorgabe
  `/tmp/notenheld-pruefung-w11/`, nicht im Repo). Aufnahmen: Startseite (leer; mit Karte „Heute“ fällig; nichts
  fällig; mit Jahrgang 5, 7 und 9), jede Startkarte mit „Dafür brauchst du“ (mindestens Intervalle 3,
  Tonleitern 12, Dreiklänge 1, Notenwerte 6; mit und ohne Empfehlung), Runde „Wiederholen“ (Aufgabe je
  Eingabeart, nach „daneben“, Ergebniskarte mit „sitzt“ und „noch wacklig“), Runde „Grundlagen wiederholen“
  (Aufgabe, Ergebniskarte), Ergebniskarte mit Fehlermuster, „Lernen“ je Reiter und Schlüssel, Notenwerte 4 bis
  7 (Frage, Rückmeldung richtig und daneben, Vorführung „So bestimmst du die Dauer“ alle Bilder, Lerntafel),
  Intervalle 3 mit offener Vorführung (ein Knopf), Seite „Für Lehrkräfte“ (Voreinstellung, eigene Auswahl,
  QR-Code groß), Bestätigung des Links (setzen, ändern, entfernen, ungültig), Statistik mit Fächern und
  Jahrgang.
- **`docs/screens/ueberlauf.mjs` erweitert** auf alle neuen Ansichten: Startseite in den Zuständen oben,
  Startkarten mit Voraussetzungen, eine ganze Runde „Wiederholen“ und „Grundlagen wiederholen“ (jede Aufgabe,
  richtig und daneben im Wechsel), deren Ergebniskarten, „Lernen“ je Reiter, Seite „Für Lehrkräfte“ (auch „groß
  zeigen“), der Dialog, Statistik mit Fächern; dazu die Zählung sichtbarer „Nächste Aufgabe“-Knöpfe aus
  Schritt 0. Ziel: 0 Treffer bei 320 und 420 px.
- **Lauf über 40 Tage im Browser** (`docs/screens/uhr40.mjs`, `page.clock`): Tag 0 drei Stufen mit 9 von 10
  spielen; Uhr tageweise vorstellen; an jedem Tag prüfen, was die Karte „Heute“ zeigt, fällige Runden spielen
  (richtig), einmal bewusst daneben, Ferienpause Tag 12 bis 26; am Ende die Fächer in der Statistik mit der
  Erwartung aus `test/repeat.sim.test.js` vergleichen; zu keinem Zeitpunkt ist eine zuvor offene Stufe zu
  (Leitsatz 3). Ende mit Code 1 bei Abweichung. Der reine Lauf aus Schritt 4 bleibt Teil von `npm test`.
- `docs/screens/screenshots.mjs` läuft weiter (README-Bilder neu, Stand mit Jahrgang und Karte „Heute“).

**Umgesetzt (13a: Doku und Cache; 26.11.2026, Opus):** Commit d25504b. Die Skripte in `docs/screens/` und die
Bildschirmfotos sind Teil 13b (eigener Arbeitsbaum) und hier nicht angefasst.
- `docs/ARCHITEKTUR.md`: Verzeichnisse mit `repeat.js`, `klasse.js`, `qr.js`, `views/lehrkraft.js`; Stufe mit
  `needs`, `stepNeeds`, `skill`, `guess`, `learnTab` (dazu `steps[i].needs`, `autoNext`), Lerntafel mit `tab`,
  Absatz „Voraussetzungen“ (Tabelle `VORAUSSETZUNGEN` je Paket, Regeln) und „Gewichtete Auswahl in den
  Paketen“; Engine: gemischte Runde (`makeMixed`, `startMixed`, `cur(r)`, `ui.origin`/`#pOrigin`, Protokoll
  `r.log`, `perLevelOf`, Ergebnis von `onFinish`); Ansichten: `show(view, arg)`, Adress-Angaben `#lehrkraft` und
  `#klasse=…` (Dialog, Hinweisleiste, `replaceState`), Startseite (Karte „Heute“, Abschnitte mit Jahrgang),
  Üben (Startkarte mit Voraussetzungen, Ergebniskarten), Lernen (Reiter, ARIA-Tabs, `tabScroll`), Für
  Lehrkräfte, Statistik (`fach`, `boxHtml`, `klasseNote`); neue Abschnitte zu `repeat.js`, `klasse.js` und
  `qr.js`; Fortschritt mit `rep`, `klasse`, `basics`, `levels[id].last/day`, Marker `"wiederholen"`
  (`migrateWiederholen`), örtlichem Datum, Freischaltung mit Jahrgang, vollständiger Liste der Exporte; Tests
  der Welle. Berichtigt, weil der Code es inzwischen anders macht: „nur Noten lesen gewichtet“ (seit Schritt 9
  auch Intervalle und Tonleitern, `pickAmong`, `weight(entry, heute)`), `migrateAll` (vier Umstellungen),
  `levelRow`/`levelGroups` mit Karteikasten, `render(arg)`.
- `docs/KONZEPT.md`: Abschnitte „Wiederholen ist der Kern“ und „Jahrgang“ (nach KONZEPT-gehirngerecht und den
  Entscheidungen vom 24.11.2026); Ausbaustufe „Lehrkraft-Modus“ mit dem Hinweis auf den Link ohne Server.
- `README.md`: Pakete als Liste in der neuen Reihenfolge (Noten lesen → Notenwerte und Pausen → Intervalle →
  Tonleitern → Dreiklänge und Quintenzirkel), Abschnitt „Für Lehrkräfte“ mit
  <https://sandrastoerkel.github.io/notenlernapp/#lehrkraft> und dem Datenschutz-Satz (nur Jahrgang und Auswahl
  der Stufen, keine Namen, keine Ergebnisse, QR-Code im Gerät), Tabelle „Bereiche“ (Karte „Heute“, Reiter,
  Fächer), Freischaltung mit Jahrgang, Module, Stand (`main` 2f3dfe8 live, Welle 11 auf `wiederholen-11`, Cache
  -14). „Klasse 5 bis 12“ → „Jahrgang 5 bis 13“ (Entscheidung 5). Die Bildertabelle bleibt (neue Bilder: 13b).
- `CLAUDE.md`: Stand Welle 11 (Schritte 0–12), Welle 10 als auf `main` vermerkt, „Danach“ laut Projektstand;
  feste Entscheidungen vom 24.11.2026 (1–9, Leitsatz) und Wünsche vom 25.11.2026 (W1–W4).
- `sw.js`: Cache `notenheld-v0.2.0-14`. `PRECACHE` war schon vollständig (die Schritte 10–12 hatten `qr.js`,
  `repeat.js`, `klasse.js` und `views/lehrkraft.js` eingetragen; keine weitere neue Datei). `test/sw.test.js`
  prüft die Vollständigkeit gegen den Dateibaum (gab es schon, mit den vier Dateien ausdrücklich) und neu „Cache
  mindestens -14“. 520 Tests grün.
- Commits je Schritt in den Vermerken „Umgesetzt“ und „Prüfung“ eingetragen (nur Hashes, die `git log` eindeutig
  zuordnet): Schritte 0–5 neu (0: 8b7d499/679e454, 1: 1a4db0e/f188573, 2: 52234e0/fac2c1e, 3: 942a5f0, 4:
  a266868/e234360, 5: 1e3d729/1f32217), 7: 5b768dd/d6c347f, 8: 1730832/bdfa074, 9: bcf50a8/e055125 (statt
  „siehe `git log`“), 12: Prüfung aa4bfa5. Schritte 6, 10, 11 hatten ihre Hashes schon.
- Keine Änderung an Oberfläche oder UI-Texten, deshalb kein Überlauf-Lauf.

**Geprüft (26.11.2026, Opus statt Fable): bestanden nach Korrektur** (Commit 9aaaa45). Jede neue Aussage in
`README.md`, `docs/ARCHITEKTUR.md`, `docs/KONZEPT.md` und `CLAUDE.md` gegen den Code gelesen: alle Namen in
Backticks gibt es, die Exportlisten von `store.js`, `repeat.js`, `klasse.js`, `qr.js` und der Ansichten stimmen
mit den Modulen überein, die Zahlen auch (1 · 3 · 7 · 14 · 30, 10 und 6 Aufgaben, höchstens drei Stufen, ⌊n / 5⌋,
`UMSTELLUNG_JE_TAG` 3, Tabelle `DRAN` 5/6/7 und MuG, Jahrgänge 5 bis 13, QR bis Version 10 = 213 Bytes, 47 Stufen,
`skill` genau an den Zielen der Kanten, `guess` an Tonleitern 1–3 und Dreiklänge 1, `tab` an „So zählst du einen
Takt“ und „Balken“, `short` an Notenwerte und Dreiklänge). Paketreihenfolge überall Noten lesen → Notenwerte →
Intervalle → Tonleitern → Dreiklänge. Entscheidungen 1–9 und W1–W4 wie in der Übergabe; die Aussagen zur
Forschung und zum Lehrplan stehen so schon im Feinplan (Abschnitte 3 und 4), nichts hinzuerfunden. Hashes im PLAN:
alle 26 gehören zum genannten Schritt (Umsetzung bzw. Prüfung). `sw.js`: Cache `notenheld-v0.2.0-14` (auf `main`
-13), `PRECACHE` deckt genau den Dateibaum ab (nachgezählt), 520 Tests grün. Korrekturen:
- Grenze des Links: README und ARCHITEKTUR nennen jetzt auch, dass man sich über die Seite „Für Lehrkräfte“ selbst
  einen Link bauen kann (Punkt 9 unten); neben „In der App selbst lässt sich der Jahrgang nicht ändern“ wirkte der
  Schutz sonst stärker, als er ist.
- README: „Grundlagen wiederholen“ nur bei Stufen mit Voraussetzungen; in den Kasten kommt, was ohne Hilfen mit
  mindestens 8 von 10 geschafft ist; „mindestens 8 von 10“ auch bei der Freischaltung und in KONZEPT.
- CLAUDE.md: Wortlaut W1 und der Platz des Knopfs bei W2 als Voreinstellung gekennzeichnet (Punkte 1 und 2 unten).
- ARCHITEKTUR: Das Gewicht nach Tagen wirkt nur über `pickAmong` (Intervalle, Tonleitern); `pickWeighted` („Noten
  lesen“) ruft `weight` ohne `heute` (so gebaut in Schritt 9, dort nicht verlangt); `levelRow.zuletzt` wie `fach`
  nur mit Eintrag im Kasten.
- Hinweis an den Koordinator: Schritt 3 hat im PLAN keinen Prüfvermerk und keinen Prüf-Commit; `CLAUDE.md` nennt
  „Schritte 0–12 umgesetzt und geprüft“.

**Umgesetzt (13b: Browser-Skripte; 26.11.2026, Opus):** Commits 632977c (App-Korrektur) und b5b348c (Skripte), auf
`wiederholen-11` zusammengeführt als d793200; 521 Tests grün.
- `docs/screens/spiel.mjs` (neu): gemeinsame Bausteine – Playwright laden (eigener Browser über `CHROME=…`),
  Spielstand und fester Zufall per `addInitScript`, `HOLD_TIMERS` (hält das Weitergehen nach „Richtig!“ für ein
  Foto an), Aufgabe gezielt richtig oder daneben je Schritt (auch Teilerfolg) über `engine.currentQuestion`, `goOn`,
  `playRound`.
- `docs/screens/pruefung.mjs` (neu): 141 Ansichten × 2 = 282 Bilder und 197 Teilbilder langer Seiten, 0 Fehler,
  etwa 6 Minuten; Ausgabe `/tmp/notenheld-pruefung-w11/` (`420-hell/`, `320-dunkel/`, `*/teile/`, `index.md`).
  Entscheidungen: „ganze Seite“ heißt, das Fenster wächst auf die Höhe der Seite (mit `fullPage` stand die feste
  untere Leiste mitten über dem Inhalt); lange Seiten zusätzlich in Teilen zu 1200 px; Dialoge nur als Bildschirm
  (900 px hoch); Uhr fest 26.11.2026, 10:00 Uhr Europe/Berlin, `SEED` 7; Spielstände mit erfundenen Zahlen, im
  Index vermerkt. Über den Plan hinaus: die Gründe der Empfehlung (Grundlage fällig, zuletzt unter 8 von 10),
  Lehrkraft-Seite mit Jahrgang 6 und Musischem Gymnasium, Blitz, erste Aufgabe jeder Stufe.
- `docs/screens/ueberlauf.mjs`: neu die Überlappung innerhalb einer Zeile (Textzeilen und kleine Bildelemente je
  Ebene – Seite, fest stehende Leisten, offener Dialog –, Toleranz 1 px, mit Text mindestens die halbe
  Zeilenhöhe, SVG nur mit SVG; nicht gezählt: Größe null, `aria-hidden`, Marken mit negativem Abstand, von
  Rollbereichen abgeschnittene Teile) und ein Selbsttest vor jedem Lauf (`--selftest`: findet die alte Regel
  `min-width: 0` der Statistik und ein verschobenes Wort, meldet Marke, `aria-hidden`, Größe null und den Dialog
  nicht). Neu besucht: Startkarten ohne Empfehlung, Statistik mit Jahrgang. Abweichung: Die Antworten waren vorher
  nicht wirklich abwechselnd richtig und daneben (geprüft wurde gegen die zuletzt erzeugte Aufgabe, die Runde
  erzeugt zehn im Voraus), jetzt gegen die aktuelle Aufgabe; Lauf 11,5 statt über 20 Minuten. Ergebnis: 0 Treffer
  bei 320 und 420 px, 0 Konsolenfehler.
- `docs/screens/uhr40.mjs` (neu): Kuala Lumpur und Berlin „wie erwartet“; Runden an den Tagen 1, 4, 5, 8, 11, 27
  wie in `test/repeat.sim.test.js`; am Ende Noten lesen 3 und Intervalle 2 in Fach 5 (fällig an Tag 57),
  Notenwerte 5 in Fach 4 (fällig an Tag 41); 119 Prüfungen je Zone, etwa 106 s; keine offene Stufe ging zu;
  Gegenprobe mit falscher Erwartung endet mit Code 1. Entscheidungen: Tag 0 um 23:30 Uhr UTC (örtlich schon der
  25.11.: Kuala Lumpur 7:30 Uhr, Berlin 0:30 Uhr); je Zone dieselbe Geschichte mit Ferien und dem Fehler an Tag 4;
  in den Ferien wird die Karte angesehen, nicht gespielt; die Stufen vor den drei des Laufs gelten als früher
  geschafft (ohne Eintrag im Kasten).
- `docs/screens/screenshots.mjs`: feste Uhr, fester Zufall, Stand mit Jahrgang 6 und Karte „Heute“ („Wiederholen“);
  README-Bilder neu (Start, Üben, Lernen; Blitz und Statistik ohne sichtbare Änderung).
- App-Korrektur 632977c, gefunden von der neuen Prüfung: In der Notenkarte der Statistik überlappten bei 320 px zwei
  „100 %“ um 2,1 px. Bis 360 px rückt `.heat-row` 8 px in den Innenrand der Karte, die Quote ist etwas kleiner
  (.92em); Abstand jetzt 1,9 px (320) bis 6 px (360); `test/css.test.js` rechnet nach.
- Hinweis ohne Änderung: Die Tippflächen der Notenkarte überlappen bei 320 und 412 px um etwa 2 px (nur die Fläche,
  nicht der Text). Die Doku (ARCHITEKTUR, README, CLAUDE.md) nannte die neuen Skripte noch nicht.

**Geprüft (26.11.2026, Opus statt Fable): bestanden nach Korrektur** (Commits e92e080, 2374266, c572fe3 und dieser
Vermerk). 522 Tests grün.
- Abgleich mit der Liste oben: `pruefung.mjs` hatte jede genannte Ansicht (Startseite in allen Zuständen;
  Startkarten der vier Pflicht-Stufen mit und ohne Empfehlung; Runden „Wiederholen“ mit Namensraster,
  Auswahlknöpfen, zwei Schritten, Buchstaben und namesOnly, nach „daneben“, Teilerfolg, „sitzt“ und „noch
  wacklig“; „Grundlagen wiederholen“; Fehlermuster; „Lernen“ je Reiter und Schlüssel; Notenwerte 4–7 mit allen
  Bildern der Vorführung, die Lerntafel im Reiter „Notenwerte“; Intervalle 3 mit einem Knopf; Lehrkraft-Seite;
  Dialoge; Statistik). Zwei Lücken ergänzt (2374266): Die Eingabe „Klaviatur“ kam in keinem Skript vor –
  `spiel.mjs` antwortet jetzt auch auf der Klaviatur, `ueberlauf.mjs` spielt eine dritte Runde „Wiederholen“ mit
  Klaviatur und prüft je Aufgabe die Eingabeart (Tasten genau bei Buchstaben-Stufen ohne namesOnly, dann keine
  Antwortknöpfe), `pruefung.mjs` fotografiert sie; „jede Startkarte mit ‚Dafür brauchst du‘“: jetzt alle 40 Stufen
  mit Voraussetzungen (bisher die vier Pflicht-Stufen). Neuer Umfang: 181 Ansichten.
- Überlappungs-Prüfung: Der Selbsttest bildet den Fehler aus Prüfung Schritt 8 (bdfa074, `min-width: 0` an
  `.level-stat-name`, Statistik bei 320 px) genau nach und findet ihn – die Prüfung hätte ihn gefunden. Gegenprobe
  mit abgeschalteten Ausschlüssen über Startseite, Statistik (alle Quoten 100 %), alle Reiter von „Lernen“ mit
  Vorführungen und alle 47 Stufen (Startkarte, Frage, Antwort, Vorführung) bei 320 und 420 px: ohne den Ausschluss
  `aria-hidden` und ohne den der Marken keine weiteren Treffer; Text gegen SVG nur die gewollten Beschriftungen der
  Notenkarte; Flächen von Elementen mit Inhalt nur die bekannten 2 px der Tippflächen. Die Ausschlüsse verdecken
  derzeit also nichts. Blinde Stellen (Text über SVG, Flächen mit Inhalt, Pseudo-Elemente, senkrechtes
  Abschneiden) stehen jetzt in `docs/ARCHITEKTUR.md`.
- Läufe: `ueberlauf.mjs --selftest` in Ordnung; `ueberlauf.mjs` voll zweimal (nach der CSS-Korrektur und mit der
  Runde mit Klaviatur): 0 Treffer bei 320 und 420 px, 0 Fehler, je knapp 12 Minuten. `uhr40.mjs` (mit dem
  geänderten `spiel.mjs`): beide Zonen wie erwartet, 119 Prüfungen je Zone, 108 s. `pruefung.mjs` zum Schluss neu
  erzeugt (der Index nennt den Commit).
- App-Korrektur 632977c: Rechnung und Messung stimmen (1,9 px bei 320). Korrigiert (e92e080): Mit „–“ (noch keine
  Antworten) war eine Tippfläche nur so breit wie der Name, bei „f“ 9,7 px → `.heat-cell { min-width: 24px }`
  (WCAG 2.5.8; gemessen mindestens 24 × 35 px, schmale Flächen berühren sich nicht). Die kleinere Quote (9,1 statt
  9,9 px) galt bis 360 px, also auch für die häufige Breite 360 px, wo sie nicht nötig ist → nur noch bis 340 px
  (Abstand 341 px: 1,7, 360 px: 3,7, zum Vergleich 412 px: 1,6). Bei 320 px dunkel und 420 px hell angesehen
  (zweifach vergrößert): lesbar, die Quoten stehen dicht, aber getrennt; der Rahmen der angetippten Note berührt
  den Text der Nachbarn nicht. `test/css.test.js` rechnet beide Grenzen und die Mindestbreite nach.
- Erfundene Zahlen: nur in den Spielständen der Skripte (`pruefung.mjs`, `screenshots.mjs`, `uhr40.mjs`), nie in der
  App. Die README-Bilder zeigen sie; dort steht jetzt, dass es ein vorbereiteter Beispiel-Spielstand mit erfundenen
  Zahlen ist; `index.md` der Prüfbilder sagt es ausdrücklich.
- Doku (c572fe3): ARCHITEKTUR (Abschnitt „Browser-Skripte in `docs/screens/`“), README und CLAUDE.md nennen
  `ueberlauf.mjs` mit Überlappung und `--selftest`, `pruefung.mjs`, `uhr40.mjs` und `spiel.mjs`; CLAUDE.md mit
  Stand „Schritte 0–13“.
- Hinweis für die Prüfung aus drei Perspektiven (nicht geändert, schon vor Welle 11 so; Bild
  `wiederholen-klaviatur-daneben-noten-3`): Nach „daneben“ auf der Klaviatur ist nur die getippte Taste rot, die
  richtige nicht markiert (die Rückmeldung nennt sie); die Beschriftung der roten Taste ist im Dunklen schwach.

**Spielstände.** Kein Wechsel des Schlüssels (`notenheld.v2`). Neu: `rep`, `klasse`, `basics` und der Marker
`"wiederholen"`. Stufen-IDs, `statKey`s, Sterne und Freischaltung bleiben; die Einstellung `klasse` öffnet nur.
Test: alter Stand (ohne die neuen Felder, mit den drei alten Markern) lädt, bekommt einmal die Umstellung und
wird danach nicht mehr neu gespeichert.

**Reihenfolge und Prüfung.**
- Schritte 0 bis 13 nacheinander auf `wiederholen-11`. Abhängigkeiten: 5 braucht 3 und 4; 6 braucht 4; 7
  braucht 5 und 6; 8 braucht 6; 11 braucht 4; 12 braucht 8, 10 und 11. Die Schritte 0 bis 3 (Sandras Wünsche
  und die Reihenfolge) stehen bewusst am Anfang und sind für sich abgeschlossen.
- **Abschluss:** Prüfung aus drei Perspektiven (drei getrennte Prüfer: Lehrkraft, Jugendliche, Wissenschaft)
  mit den Bildschirmfotos aus Schritt 13 und dem Code; je Abschnitt die vier Fragen (inhaltlich richtig,
  übersichtlich, anschaulich, ansprechend). Danach Korrektur (Opus) und Nachprüfung (Fable). Erst dann Sandra
  fragen, ob gepusht wird.

**Nicht in dieser Welle.**
- `statKey`s und gewichtete Auswahl für „Notenwerte und Pausen“ und „Dreiklänge“ (bräuchten lesbare Schlüssel
  für „Schwache Stellen“).
- Feinere Fehlermuster aus der gewählten Antwort („immer einen Halbton zu viel“).
- Dominantseptakkord und das Paket „Dreiklänge Schritt für Schritt“ (Vorgabe im nächsten Abschnitt).
- Export/Import des Spielstands, Klassenübersicht für die Lehrkraft (bräuchte einen Server).

### 7. Entscheidungen zu den offenen Fragen

Sandras Antworten (24.11.2026):
- Abstände und Rundenlängen: 1 · 3 · 7 · 14 · 30 Tage, 10 bzw. 6 Aufgaben – so beginnen.
- Platz der Wiederholung: ganz oben auf der Startseite.
- Tagesserie und Erfahrungspunkte: Die Wiederholungsrunde zählt wie eine normale Runde.
- Kanten: „Intervalle“ kommt vor „Tonleitern“; die Tabelle in 1 ist danach an den Vorräten nachgeprüft.
- Jahrgänge: 5 bis 13, Zuordnung nach dem LehrplanPLUS (Tabelle in 4 mit Quellen).
- Jahrgang ändern: nur über den Lehrkraft-Link.
- Link und QR-Code: beides.
- Mit gesetztem Jahrgang sind auch die Stufen innerhalb von „Jetzt dran“ sofort offen.
- Name der Runde: „Wiederholen“.

Vom Feinplan entschieden (Fable, 25.11.2026; jeweils als Konstante gebaut):
- Urteil „sitzt“: höchstens ⌊n / 5⌋ Fehler bei n Aufgaben der Stufe; höchstens drei Stufen je Runde, damit je
  Stufe mindestens drei Aufgaben das Urteil tragen.
- Stufen mit nur zwei Knöpfen (Raten): mindestens vier Aufgaben in der Runde.
- Fehlermuster: ab drei Fehlern desselben Schritts in einer normalen Runde; in gemischten Runden keine Muster.
- Erfahrungspunkte: „Wiederholen“ wie eine normale Runde (10 je Richtige und der Sterne-Bonus), „Grundlagen
  wiederholen“ 10 je Richtige ohne Bonus; beide zählen für die Tagesserie; keine der beiden trägt Sterne ein.
- Lehrkraft-Seite über `#lehrkraft`; sie setzt nichts auf dem eigenen Gerät. Entfernen des Jahrgangs nur über
  den Link `#klasse=keine`.
- `klasse.dran` wird beim Übernehmen fest eingetragen.
- Keine Kante auf ein späteres Paket (Intervalle 3/4, Schritt 2, verweist nicht mehr auf `tonleitern-3`).

Nach der Prüfung aus drei Perspektiven (26.11.2026; Sandras Zahlen 1 · 3 · 7 · 14 · 30, 10 / 6 Aufgaben, höchstens
drei Stufen bleiben):
- Urteil „fast“: genau ein Fehler, nicht bestanden → Fach bleibt, morgen wieder; zurück erst ab zwei Fehlern.
- Ratestufen in der Wiederholung: höchstens 2 · ⌊n / 10⌋ Fehler.
- Hochwassermarke zum Jahrgang (`klasseOffen`), bleibt beim Zurücksetzen wie `klasse`.
- Gezeigtes Können in „Grundlagen wiederholen“ zählt je Voraussetzung; eine fällige, bestandene Voraussetzung mit
  mindestens 3 Aufgaben zählt als Wiederholung.
- Schwache normale Runde (unter 8) in einer nicht fälligen Stufe: morgen wieder fällig, Fach bleibt.
- Uhr zurückgestellt: Einträge „aus der Zukunft“ sind heute fällig (ein Tag Spielraum).

### 8. Offen für Sandra (Welle 11)

Gebaut wird jeweils die genannte Voreinstellung. Sandras Antworten vom 26.11.2026 stehen je Punkt unter
„Entscheidung Sandra“. Offen bleiben 12 (bis zum Test mit einem Kind), 14 (QR-Code scannen) und 15
(Dominantseptakkord); zwei Aufgaben für später (7 und 17) stehen in der Übersicht „Reihenfolge“ und im Abschnitt
„Vorgaben für die nächsten Wellen“.
1. **W1 Wortlaut:** „Wie viele Schläge dauert diese Note? (1 Schlag = 1 Viertelnote)“, Rückmeldung „Richtig!
   Achtelnote = ½ Schlag“, in den Stufen 1–3 „(dauert ½ Schlag)“, Titel „Dauer in Schlägen“ – so recht?
   **Entscheidung Sandra (26.11.2026):** so lassen.
2. **W2:** Bei offener Vorführung bleibt der Knopf am Ende der Vorführung, der unter den Antworten verschwindet
   (sonst umgekehrt). Oder soll immer nur der Knopf unter den Antworten stehen?
   **Entscheidung Sandra (26.11.2026):** so lassen.
3. **W3 Reiter:** Tonhöhen · Notenwerte · Takt · Intervalle · Tonleitern · Dreiklänge. „Takt“ enthält „So
   zählst du einen Takt“ und „Balken“; der Quintenzirkel steht unter „Tonleitern“ (Tafel mit Merksprüchen) und
   unter „Dreiklänge“ (Ring). Eigener Reiter „Quintenzirkel“ gewünscht? Schlüsselwahl in „Notenwerte“ und
   „Takt“ ausgeblendet – recht?
   **Entscheidung Sandra (26.11.2026):** so lassen.
4. **Lehrplan, nicht wörtlich belegt** (Tabelle in 4): Punktierung und „Takt füllen“ in Jahrgang 5
   (Notenwerte 6–10); Tonart aus den Vorzeichen bis 7 Vorzeichen und parallele Molltonart in Jahrgang 6
   (Tonleitern 10–13); Dreiklänge 2 (vermindert, übermäßig) in Jahrgang 6 und 5 (Quintenzirkel) in Jahrgang 7,
   weil die Angabe „bis Stufe n“ sie mitzieht; Dreiklänge in Jahrgang 5 gar nicht (Stufe 1 fragt Dur oder
   Moll).
   **Entscheidung Sandra (26.11.2026):** passt so.
5. **Verminderte und übermäßige Intervalle** (Intervalle 5–10): laut Lehrplan nur am Musischen Gymnasium
   (Jahrgang 6). Am übrigen Gymnasium in keinem Jahrgang „dran“, sondern „Darüber hinaus“ – oder ab einem
   bestimmten Jahrgang für alle?
   **Entscheidung Sandra (26.11.2026):** nur Musisches Gymnasium (so wie gebaut).
6. **Musisches Gymnasium** als eigene Voreinstellung (Kästchen auf der Lehrkraft-Seite, `zweig=mug`) – gewünscht?
   **Entscheidung Sandra (26.11.2026):** so lassen.
7. **Halbtöne vor Intervalle 3?** Seit „Intervalle“ vor „Tonleitern“ steht, kommen „Ganz- und Halbtonschritte“
   (Tonleitern 1–3) erst nach „rein, klein, groß“. Intervalle 3 erklärt das Zählen der Halbtöne selbst mit
   Klaviatur. So lassen, oder die drei Stufen später vorziehen (eigene Welle)?
   **Entscheidung Sandra (26.11.2026):** später vorziehen – eigene Welle: „Ganz- und Halbtonschritte“ vor
   Intervalle 3, dort Grundlage für Schritt 2. Noch nicht gebaut (Aufgabe für später, siehe „Reihenfolge“ und
   „Vorgaben für die nächsten Wellen“).
8. **Lehrkraft-Seite:** erreichbar über die Adresse `…/#lehrkraft` und einen unauffälligen Textlink am Ende der
   Statistik – oder nur über die Adresse? Anrede dort „Sie“ – recht?
   **Entscheidung Sandra (26.11.2026):** so lassen.
9. **Schutz:** Der Link ist kein Schloss. Wer die Lehrkraft-Seite findet, kann sich selbst einen Link bauen.
   Mehr geht ohne Server nicht. In Ordnung?
   **Entscheidung Sandra (26.11.2026):** so lassen.
10. **Namen der Abschnitte** mit Jahrgang: „Jetzt dran“ · „Schon dran gewesen“ · „Darüber hinaus“ (statt
    „Wiederholen“ und „Später“, weil „Wiederholen“ jetzt die Runde heißt und „Später“ in Jahrgang 13 nicht
    passt).
    **Entscheidung Sandra (26.11.2026):** so lassen.
11. **Startseite:** Die große Trefferquote oben entfällt (steht in der Statistik). Recht?
    **Entscheidung Sandra (26.11.2026):** so lassen.
12. **Wiederholungsrunde:** höchstens drei Stufen (4 + 3 + 3 Aufgaben), „sitzt“ nur ohne Fehler bei 3 oder 4
    Aufgaben. Nach dem Test mit Kindern nachstellen? **Gebaut seit der Korrektur nach der Prüfung (26.11.2026):**
    mildere Rückstufung – ein Fehler bei 3 oder 4 Aufgaben ist „fast“ (Fach bleibt, morgen wieder), zurück erst ab
    zwei Fehlern; die Zeile nennt die Zahl („2 von 3“). Sandras Zahlen sind unverändert. Offen bleibt, ob nach dem
    Test mit einem Kind ein Fehler bei 4 Aufgaben schon „sitzt“ sein soll.
    **Entscheidung Sandra (26.11.2026):** offen bis zum Test mit einem Kind.
13. **Nach dem Update:** Schon geschaffte Stufen kommen in Fach 1, je Tag drei, beginnend am ersten Tag.
    **Entscheidung Sandra (26.11.2026):** so lassen.
14. **QR-Code:** Bitte vor dem Push einmal mit der Handykamera scannen (Tafel/Beamer und Bildschirm).
    **Entscheidung Sandra (26.11.2026):** offen – Sandra scannt den QR-Code selbst.
15. **Dominantseptakkord** (nächster Abschnitt): die markierten Punkte.
    **Entscheidung Sandra (26.11.2026):** offen – kommt mit dem Paket „Dreiklänge Schritt für Schritt“ (Punkte im
    Abschnitt „Vorgabe für das Paket …“).
16. **Parallele Molltonart (Tonleitern 12/13), zweiter Schritt:** Gebaut ist „Ganz- und Halbtonschritte“
    (`tonleitern-3`) als Grundlage für „drei Halbtöne abwärts“. Seit „Intervalle“ vor „Tonleitern“ steht, träfe
    „Intervalle rein, klein, groß“ (`intervall-4`: kleine Terz = 3 Halbtöne) die Sache genauer, ist aber die
    schwerere Stufe (alle Intervalle, Vorzeichen). So lassen oder umhängen? (Prüfung Schritt 5)
    **Entscheidung Sandra (26.11.2026):** so lassen.
17. **Vorzeichen im Bassschlüssel werden nirgends eigens geübt** (am Vorrat geprüft, je 600 Aufgaben):
    „Noten mit Vorzeichen“ (`noten-7`) und der Vorzeichen-Anteil von `noten-8` stehen nur im Violinschlüssel;
    Intervalle 4 und 6, Tonleitern 3, 5, 7, 9 und Dreiklänge 1–4, 6 zeigen aber Noten mit ♯/♭ im Bassschlüssel.
    Die Kanten stimmen trotzdem (Bassschlüssel über `noten-6`, Vorzeichen über `noten-7`). Vorschlag: im Paket
    „Noten lesen“ (nächste Welle) Vorzeichen auch im Bassschlüssel aufnehmen. (Prüfung Schritt 5)
    **Entscheidung Sandra (26.11.2026):** ja – Vorzeichen im Bassschlüssel ins Paket „Noten lesen“. Noch nicht
    gebaut (Aufgabe für später, siehe „Reihenfolge“ und „Vorgaben für die nächsten Wellen“).
18. **Empfehlung auf der Startkarte, Wortlaut:** Gebaut ist „Empfohlen: „Noten mit Vorzeichen“ hast du hier noch
    nicht geübt.“ / „… ist wieder dran.“ / „… lag zuletzt unter 8 von 10.“ Recht so, oder lieber ohne das Wort
    „Empfohlen“, z. B. „Tipp: …“? Und: Wer „Intervalle“ beginnt, ohne „Noten lesen“ 3 hier gespielt zu haben,
    sieht „Grundlagen wiederholen“ als Hauptknopf vor „Runde starten“ – in Ordnung? (Prüfung Schritt 7)
    **Entscheidung Sandra (26.11.2026):** „Tipp: … in der App“ – gebaut: „Tipp: „Noten mit Vorzeichen“ hast du in
    der App noch nicht geübt.“ / „Tipp: … ist wieder dran.“ / „Tipp: … lag zuletzt unter 8 von 10.“ (`reasonText`);
    die Reihenfolge der Knöpfe bleibt („Grundlagen wiederholen“ mit Empfehlung vor „Runde starten“). – 45cc666
19. **Lehrkraft-Seite und Startseite mit Jahrgang:** Die Seite beginnt immer mit Jahrgang 5; ein Wechsel von
    Jahrgang oder „Musisches Gymnasium“ setzt eine eigene Auswahl auf die Voreinstellung zurück – recht so? Mit
    Jahrgang führt „Weiter üben“ immer zur ersten offenen Stufe aus „Jetzt dran“ (auch wenn zuletzt etwas anderes
    geübt wurde); ist „Jetzt dran“ leer, steht dort „In Jahrgang 9 kommt nichts Neues dazu. Alles hier ist zum
    Wiederholen da.“ bzw. „Was in Jahrgang 7 neu ist, hast du mit mindestens 8 von 10 geschafft. …“ – Wortlaut
    recht? (Prüfung Schritt 12)
    **Entscheidung Sandra (26.11.2026):** so lassen.
20. **Startkarte, lange Hinweise (Rest von J-B1):** Seit der Korrektur stehen die Knöpfe direkt unter dem Hinweis.
    Bei 320 × 640 px mit Empfehlung liegt der erste Knopf trotzdem noch unter dem ersten Bildschirm (Grenze 580 px)
    bei Intervalle 3 (593 px), Tonleitern 10 (756 px) und Tonleitern 12 (616 px), weil deren Hinweise fünf bis
    sieben Zeilen lang sind (Tonleitern 10 mit der Reihenfolge der ♯ und ♭ samt Merksprüchen). Weiter ginge es nur
    über den Inhalt: kürzere Hinweise, oder die Reihenfolge der Vorzeichen in Tonleitern 10 zum Aufklappen bzw. nur
    in der Lerntafel. Gebaut: alles bleibt sichtbar (der Hinweis ist die Strategie der Stufe). Kürzen oder
    aufklappbar – und wenn ja, welche Zeilen? (Nachprüfung Welle 11)
    **Entscheidung Sandra (26.11.2026):** Vorzeichen-Reihenfolge aufklappbar, Intervalle 3 und Tonleitern 12 leicht
    kürzen – gebaut:
    - Tonleitern 10: die Reihenfolge der ♯ und ♭ samt gewähltem Merkspruch in einem nativen `<details>`
      „Reihenfolge der Vorzeichen“ unter dem Hinweis (zu Beginn zu, Tastatur, Tippfläche 44 px; Inhalt
      unverändert, `level.hintMore`). – d1bdfeb
    - Intervalle 3: die beiden Familien in einer Zeile, Wortlaut unverändert. Tonleitern 12: „2. Drei Halbtöne
      abwärts: So bekommt er sein Vorzeichen.“ und „Zusammen: kleine Terz abwärts. Stammton = Note ohne Vorzeichen.
      Moll wird klein geschrieben.“ in einer Zeile. Strategie und Fachwörter bleiben. – a099b00
    - Gemessen bei 320 × 640 mit Empfehlung (oberer Rand des ersten Knopfs, Grenze 580 px; `ueberlauf.mjs`
      `startCards`): Intervalle 3 593 → 569, Tonleitern 12 616 → 569 (beide im ersten Bildschirm, seitdem von
      `ueberlauf.mjs` geprüft, `FIRST_SCREEN_320`), Tonleitern 10 756 → 641 – **nicht** im ersten Bildschirm: Der
      Rest des Hinweises (zwei Schritte, „Ein einzelnes Be: F-Dur.“) ist die Strategie der Stufe; weiter ginge es
      nur mit weniger Inhalt. Ohne Empfehlung „Runde starten“: 545 → 522, 689 → 594, 568 → 522. Bei 420 × 640
      mit Empfehlung: 561 (gleich), 654 → 605, 608 (gleich).

Dazu die Regel aus `LESSONS.md` (Lehre „Zusagen nicht stärker als der Code“, Zähler 2): Sandra (26.11.2026): ja –
in CLAUDE.md übernommen („Zusagen an Lernende und Lehrkräfte … nie stärker formulieren, als der Code hält“, mit
Test über alle Zustandswechsel). – 3dafaa9

### 9. Korrektur nach der Prüfung aus drei Perspektiven (26.11.2026)

Berichte: `pruefung-3-perspektiven/2026-11-26_Welle11_Pruefung_{jugendliche,lehrkraft,wissenschaft}.md`. Zwei
Arbeitsbäume: LOGIK (`wiederholen-11`: `repeat.js`, `store.js`, `klasse.js`, Tests, in `practice.js` nur
`reviewLine`/`repeatNote` und was sie brauchen) und OBERFLAECHE (`korr-ui`, Ansichten, Texte, CSS). Je Befund
eine Zeile mit Commit.

LOGIK:
- **W-A1** (A) Hochwassermarke `klasseOffen` je Paket (nur wachsend; `setKlasse` Maximum, `clearKlasse` und
  Senken lassen sie stehen, `reset` behält sie wie `klasse`); `isUnlocked` liest sie, Abschnitte/„Jetzt
  dran“/`nextUp` die aktuelle Einstellung; alte Stände mit Jahrgang: Marke = aktuelles „dran“ beim Laden. Test für
  jeden Übergang zwischen allen Einstellungen (5–13, MuG, eigene Auswahl) und das Entfernen, alle Spielstände:
  offen danach ⊇ offen davor. Der Satz „Dein Fortschritt bleibt, es schließt sich nichts.“ und Leitsatz 3 stimmen
  damit (einzige Ausnahme bleibt das ausdrückliche „Fortschritt zurücksetzen“ für selbst Erspieltes und die
  Demo-Freischaltung, beides schon vor Welle 11). – 8bd9d47
- **W-B1** Ratestufen: „sitzt“ bei höchstens 2 · ⌊n / 10⌋ Fehlern; `reviewPlan` trägt `guess`, `withGuess` reicht
  es an das Ergebnis weiter. Raten: 5 Aufgaben 18,8 % → 3,1 %, 4: 6,3 %, 10: 5,5 %. – 11192fd
- **W-B2 / J-B3** Urteil „fast“ (ein Fehler, nicht bestanden: Fach bleibt, morgen wieder; zurück erst ab zwei);
  `applyReview` liefert je Stufe `n, richtig, urteil, fach, faellig`; `reviewLine` „Notenwerte 5 · 2 von 3 · ↻ fast ·
  morgen noch einmal“ / „Noten lesen 7 · 4 von 4 · ✓ sitzt · wieder in 7 Tagen“ (Kurzname, geschützte Leerzeichen,
  Zeichen `aria-hidden`, nicht rot). Lauf über 40 Tage: Fehler an Tag 4 jetzt zwei (Geschichte und Erwartungen
  bleiben), dazu ein Lauf mit einem Fehler („fast“); `uhr40.mjs` angepasst, Kuala Lumpur und Berlin wie erwartet. –
  db11179, 7c80aac („noch wacklig“ bricht nicht um)
- **J-B8** (Text in `repeatNote`, darum hier) „Geschafft – kommt morgen zum Wiederholen wieder.“ statt „Neu im
  Kasten …“. – db11179
- **W-B4** (a) `basicsOk` je Voraussetzung (alle Aufgaben richtig), `basicsOffer` nimmt den späteren Tag aus diesem
  und dem Merker der Stufe; (b) fällige Voraussetzung mit ≥ 3 Aufgaben, bestanden → `applyReview`.
  `afterBasicsLevels`, aufgerufen in `practice.js` `startBasics` (eine Zeile). – f61a0ad
- **W-B7** Normale Runde unter 8 in einer nicht fälligen Stufe: morgen wieder fällig, Fach bleibt; „Wiederholung:
  morgen noch einmal.“ – 9891d58
- **W-C1** Uhr vor- und zurück: `zuletzt` nach heute oder `faellig − heute` über dem Abstand des Fachs → heute
  fällig (`due`, `nextDue`, Empfehlung, `afterRound`); Abweichung vom Vorschlag: ein Tag Spielraum (Reise nach
  Westen, Kuala Lumpur → Bayern), Einträge der Umstellung mit Grenze 30 Tage. – f3a2cae
- Browser: `ueberlauf.mjs` 320 (dunkel) und 420 (hell) 0 Treffer; `uhr40.mjs` beide Zeitzonen wie erwartet.

OBERFLAECHE (Zeilen vom Koordinator nach dem Bericht eingetragen; zusammengeführt mit Merge-Commit, Konflikte in
`repeatNote`, `practice.test.js` und `uhr40.mjs` zugunsten von LOGIK gelöst):
- **J-B1, J-C1** Startkarte: Hinweis → (Grund → „Grundlagen wiederholen“) → „Runde starten“ → „Dafür brauchst du“
  (eine Zeile mit Kommas, Stufe sichtbar, z. B. „Notenstufen zählen (Intervalle 2)“) → Tastatur-Hinweis;
  `ueberlauf.mjs` misst sechs Karten (`startCards`). Gemessen bei 320 × 640 (Grenze erster Bildschirm 580 px), mit
  Empfehlung erster Knopf: Intervalle 3 593 (vorher 848), Tonleitern 10 756 (910), Tonleitern 12 616 (821), Noten
  lesen 7 567 (810), Notenwerte 6 496 (682), Dreiklänge 1 430 (636); ohne Empfehlung „Runde starten“ überall gleich
  hoch oder höher als auf `main`. Nicht ganz erfüllt: Bei Intervalle 3 und Tonleitern 10/12 bräuchte es kürzere
  Hinweistexte der Pakete (später). – dac7ac9
- **J-B2, L-B1** `resultMessage(stars, { correct, total, short })`: bei 10 von 10 überall „Stark, alles richtig.“;
  Runde „Wiederholen“ nur „Stark.“ / „Gut.“ / „Solide Basis.“ / „Noch wacklig.“ (kein Sterne-Versprechen). – 64ac69b
- **J-B4** Klaviatur: Beschriftung markierter Tasten in `--fg` (hell und dunkel ≥ 4,5 : 1, `css.test.js`), die
  richtige Taste grün (`markRight` in `engine.js`). – cc6b149
- **J-B5, L-B2** „Jetzt dran“ je Paket mit kleiner Überschrift (h3), ohne Paketnamen in der Unterzeile. – 8e59a25
- **J-B6, L-B4, W-B3** „Grundlagen wiederholt“: je Zeile mit Fehlern ein Knopf aus `practiceOffer` („Intervalle 1 mit
  Hilfen üben“, „Noten lesen 7 üben“; mit Paketname, weil Grundlagen aus anderen Paketen kommen); Hauptknopf diese
  Übung, wenn eine Grundlage zur Hälfte oder mehr danebenlag; „Zurück zu Stufe n“ Hauptknopf nur bei höchstens einem
  Fehler; bei verteilten Fehlern kein Hauptknopf. – 88e89f3
- **J-B7, W-B5, W-B6** Ergebniskarte mit Fehlermuster: höchstens ein Muster (erster Schritt vor dem zweiten), höchstens
  drei Knöpfe (Knopf „Stufe n“ entfällt mit Muster), Wortlaut „Der erste Schritt (…) hat oft nicht geklappt. Das übst
  du in …“; einschrittige Stufen ohne Muster-Behauptung: „Drei Antworten lagen daneben. Die Grundlagen dazu findest du
  in …“; kein „Übe zuerst in ‚Lernen‘“ neben einem Muster; Satz ohne Rahmen. – f582c8b
- **W-B8** Leerer Kasten: „Was du ohne Hilfen mit mindestens 8 von 10 schaffst, kommt am nächsten Tag zum Wiederholen
  wieder.“ – 10a554f
- **J-B9** Dialog: „Die Startseite zeigt dir dann, was in Jahrgang n dran ist. Alle Stufen bis dahin sind sofort
  offen. Dein Fortschritt bleibt, es schließt sich nichts.“ – a70fb6f
- **J-B10, W-C8** Link passt nicht: „Dieser Link funktioniert hier nicht. Er ist unvollständig oder passt nicht zu
  dieser Version der App. Frag deine Lehrkraft nach einem neuen Link. Dein Fortschritt bleibt.“ – 1fd0126
- **L-B3** Seite „Für Lehrkräfte“: „angelehnt an den LehrplanPLUS …“ und „Auf den Geräten der Klasse ist danach alles
  bis zur gewählten Stufe sofort offen …“. – 36498a3
- **J-C3, J-C4, L-C7** `engine.keepTogether` (nur Anzeige): Zahl und Einheit, ♯/♭ beim Wort davor, Notenpaare wie
  „as–c'“ ohne Umbruch; Kurzname des Pakets in Herkunftszeile und `perLevelLine`. – 5e8d9c5
- (J-B8 und das Kasten-Wort in `repeatNote` siehe LOGIK.) Nicht gemacht: J-C10 (Tastatur-Hinweis steht jetzt ohnehin
  unter den Knöpfen), „3 Halbtöne“ in den Vorführungstexten (`demo.js`).
- Nach der Zusammenführung: 544 Tests grün.

#### Nachprüfung (26.11.2026, Opus statt Fable)

Geprüft am zusammengeführten Stand (`d235a8f`): jeder A- und B-Befund der drei Berichte an Code, Test und Bild
(Bilder `pruefung.mjs`, Nummern wie in den Berichten; neu 182). Urteil: **bestanden nach Korrektur** – 22 von 23
behoben, J-B1 teilweise (Rest als „Offen für Sandra“ 20).

| Befund | Urteil | Beleg |
|---|---|---|
| W-A1 Jahrgang schließt beim Entfernen/Senken | behoben | `store.klasseOffen`/`klasseOffenBis` (nur wachsend, `setKlasse`/`clearKlasse` heben, `reset` behält, Umstellung alter Stände); `isUnlocked` liest die Marke, `sections`/`nextUp` die Einstellung. Test „Marke: Entfernen, Senken und Wechsel schließen nichts“ (alle 5–13, MuG, eigene Auswahl). Dialog (093, 094) und Lehrkraft-Seite (088, „Was einmal offen war, bleibt offen.“) stimmen jetzt; Leitsatz 3 hält (Ausnahmen wie vorher: „Fortschritt zurücksetzen“, Demo). |
| W-B1 Ratestufen bestehen zu leicht | behoben | `passed(n, f, guess)` 2 · ⌊n / 10⌋; `reviewPlan` trägt `guess`, `withGuess` in `startReview`; ebenso `afterRound` und `afterBasicsLevels` (bei 10 Aufgaben gleiche Grenze). Test mit 18,8 % → 3,1 %. |
| W-B2 / J-B3 ein Fehler stuft zurück, Grund unsichtbar | behoben | `verdictOf` „fast“ (Fach bleibt, morgen), zurück ab zwei Fehlern; `reviewLine` mit „… von …“, ✓/↻ (`aria-hidden`, nicht rot). Tests; 025, 033; `uhr40.mjs` in beiden Zeitzonen wie erwartet. |
| W-B3 / J-B6 / L-B4 „Grundlagen wiederholt“ ohne Weg | behoben | `basicsResultPlan`, `needOffer`: Knopf je Zeile mit Fehlern, Hauptknopf ab der Hälfte daneben, „Zurück“ nur bei höchstens einem Fehler. Test; 042. |
| W-B4 Können zählt nur für die Zielstufe | behoben | `basicsOk` je Voraussetzung, `basicsOffer` nimmt den späteren Tag; fällige bestandene Grundlage → `applyReview`. Tests (a) und (b). Dazu Nachprüfung: Urteil in der Zeile der Karte (182). |
| W-B5 Muster-Behauptung bei einschrittigen Stufen | behoben | `gapText`: „Drei Antworten lagen daneben. Die Grundlagen dazu findest du in …“. Test. |
| W-B6 / J-B7 zu viele Wege bei Fehlermuster | behoben | höchstens ein Muster (erster Schritt zuerst), ein Hauptknopf + „Nochmal“ + „Übersicht“, kein Lernen-Satz, kein doppeltes „… öffnen“, Satz ohne Rahmen, ohne Nachzählen. Test; 043. |
| W-B7 schwache Runde in nicht fälliger Stufe ohne Folge | behoben | `afterRound` → `vorgezogen`, morgen fällig, Fach bleibt; „Wiederholung: morgen noch einmal.“ Tests. |
| W-B8 Satz zum leeren Kasten | behoben | `BOX_EMPTY_TEXT`; 001, 004. |
| J-B1 Startknopf unter dem ersten Bildschirm | teilweise | Reihenfolge Hinweis → (Grund → „Grundlagen wiederholen“) → „Runde starten“ → „Dafür brauchst du“ (eine Zeile) → Tastatur; `ueberlauf.mjs` misst sechs Karten (`startCards`), Notenwerte 6 und Dreiklänge 1 ganz im ersten Bildschirm, bei Noten lesen 7 beginnt der Knopf darin (567 px). Intervalle 3, Tonleitern 10 und 12 mit Empfehlung noch darunter (593/756/616 px, lange Hinweise) → „Offen für Sandra“ 20. 008–017. |
| J-B2 / L-B1 Satz verspricht Stern, 10/10 „fast alles“ | behoben | `resultMessage(stars, { correct, total, short })`; 025, 027, 033, 044. Test. |
| J-B4 Klaviatur nach „daneben“ (dunkel) | behoben | Beschriftung markierter Tasten in `--fg` (≥ 4,5 : 1 hell und dunkel, `css.test.js`), richtige Taste grün (`markRight`); 035. |
| J-B5 / L-B2 „Jetzt dran“ ohne Paket-Überschriften | behoben | `homeSections(…).jetzt.groups`, `packsHtml` mit h3, Unterzeile ohne Paketnamen. Test; 004–006. |
| J-B8 „Neu im Kasten“ | behoben | „Geschafft – kommt morgen zum Wiederholen wieder.“ (`repeatNote`); 044; `uhr40.mjs` Tag 0. |
| J-B9 Dialog „bis dahin“ ohne Bezug | behoben | „Die Startseite zeigt dir dann, was in Jahrgang n dran ist. …“; 092, 093. Test. |
| J-B10 „App-Version“ ohne nächsten Schritt | behoben | Leiste mit Grund und „Frag deine Lehrkraft …“; 095. Test. |
| L-B3 Lehrkraft-Seite, zwei Sätze | behoben | „angelehnt an den LehrplanPLUS …“ und „Auf den Geräten der Klasse …“; 088. Test. |

Zusammenspiel der beiden parallelen Änderungen (geprüft, wo nötig korrigiert):
- „fast“ und die Knöpfe der Karte „Wiederholen“: Die Karte zeigte den Übungsknopf bei jedem Urteil außer „sitzt“,
  bei 8 von 10 also zwei Knöpfe unter zwei „fast“-Zeilen (025). Jetzt nur unter „noch wacklig“ (`reviewOffers`). –
  0afb61c
- `afterBasicsLevels` und die Karte „Grundlagen wiederholt“: Eine fällige Grundlage, die als Wiederholung zählte,
  verschwand ohne Erklärung aus „Heute“. Entschieden: keine eigene Zeile, sondern ihr Urteil in ihrer Zeile wie auf
  der Karte „Wiederholen“ („Noten lesen 7 · 3 von 3 · ✓ sitzt · wieder in 7 Tagen“), ohne Übungsknopf (182). –
  9c4ee8c
- Raten: `guess` ist überall dieselbe Regel (Wiederholen, normale Runde, Grundlagen-Runde); keine Änderung nötig.
- Hochwassermarke und Startseite: Abschnitte und „Weiter üben“ folgen der aktuellen Einstellung, über die Marke
  offene Stufen stehen offen unter „Darüber hinaus“; der Satz der Lehrkraft-Seite stimmt. Keine Änderung nötig.
- Ergebnissatz kurz (`short`) auch bei „Grundlagen wiederholen“ zuerst (unter 5 Richtigen): „Noch wacklig.“ statt
  des Lernen-Satzes, passt zum Hauptknopf.
- `uhr40.mjs` und der reine Lauf: Erwartungen (zwei Fehler an Tag 4) unverändert gültig; Kuala Lumpur und Berlin
  wie erwartet (je 119 Prüfungen).
- Statistik: Nach vor- und zurückgestellter Uhr stand „zuletzt geübt am 30.12.“ (Hinweis LOGIK); Tage nach heute
  zählen nicht mehr. – 5833e63
- Doku: ARCHITEKTUR (Hinweisleiste, Dialog, Startseite, Startkarte, Ergebniskarten, engine, Statistik, Jahrgang
  „angelehnt an“, `ueberlauf.mjs`), README und KONZEPT („angelehnt an“, was offen war, bleibt offen, milde
  Rückstufung), CLAUDE.md (Stand, Entscheidung 5); `pruefung.mjs` Beschreibungen, Bild 044 heißt
  „ergebnis-geschafft“, Runde 1 zeigt alle drei Urteile, neue Szene 182 am Ende. – ff06d86, 0afb61c, 9c4ee8c

Läufe am Ende: `npm test` 544 grün; `ueberlauf.mjs --selftest` in Ordnung, voller Lauf 320 px (dunkel) und
420 px (hell) je 0 Treffer, 0 Konsolenfehler (Startkarten wie oben gemessen); `uhr40.mjs` Kuala Lumpur und Berlin
wie erwartet; `pruefung.mjs` 364 Bilder (182 Ansichten × 2) in `w11/shots-final/`, der Index nennt den Commit
dieser Nachprüfung.

Bleibt für später (C, nicht in dieser Runde): J-C2 (Satz „Kurz auffrischen …“ auf der Karte „Heute“), J-C5
(Notenzeile auf Ergebniskarten), J-C6 („→“ gegen „=“), J-C7 (Lernen-Überschrift, Schlüsselwahl), J-C8
(Statistik-Erklärung), J-C9 (blasse Klaviatur der Vorführung), J-C10 (Tastatur-Hinweis nur mit feinem Zeiger;
bei 320 px bricht „8 Oktave“ um); L-C1 bis L-C6, L-C8 bis L-C10; W-C2 (Sortierung nach relativer
Überfälligkeit), W-C3 (Tonleitern 3 ohne Hilfen 50 : 50), W-C4 (`heute` in Noten lesen), W-C5 (Sandra 7), W-C6
(Umbenennungen von Stufen-IDs nehmen `rep`, `basics` und `basicsOk` mit), W-C7 (Fokus im Entfernen-Dialog), W-C9
(Notenbilder ohne Beschriftung), W-C10 (Kindertest); geschützte Leerzeichen in den Vorführungstexten
(`demo.js`, „3 Halbtöne“).

## Welle 12: Noten lesen gehirngerecht (erst mit Hilfen, dann ohne; Vorzeichen auch im Bassschlüssel)

Ausgangsstand: Branch `noten-lesen-12` (von `main` bcd6e85, Cache `notenheld-v0.2.0-14`, 545 Tests grün).
Grundlage: KONZEPT-gehirngerecht (Sandra, 20.11.2026; die Tabelle dort ist ausdrücklich ein „Entwurf, vor dem Bau
von Fable prüfen lassen“), „Wiederholen ist der Kern“, die Vorgabe „Vorzeichen auch im Bassschlüssel“ (Abschnitt
„Vorgaben für die nächsten Wellen“, Punkt 2), die Mängelliste vom 20.11.2026 (B3, B4: „Noten lesen ist noch auf
altem Stand: Rückmeldung ohne Weg, keine Hilfen“; „Namensregel -is/-es, B/Es/As nicht erklärt“) und die C-Punkte
der Prüfung Welle 11, die „Noten lesen“ betreffen (W-C4 Gewicht nach Tagen, W-C6 Umbenennungen nehmen `rep` und
`basics` mit, J-C7 Überschrift und Schlüsselwahl in „Lernen“, L-C4 Auflösungszeichen, L-C5 Teil-Stufen im Kasten).
Baukasten wie in Welle 7 bis 9 (`--step1…`/`--step2…`, `src/demo.js`, `src/grid.js`, `level.helps`,
`level.helpTable`, `level.helpsTitle`, `q.steps`, Warten auf „Nächste Aufgabe“). Feste Entscheidungen gelten
(Namensraster mit 21 Namen oder tippen, Bassschlüssel nach Bravura, keine Figuren, Merksprüche nur aus
`src/sprueche.js`). Keine Jahrgangsstufen an den Stufen. Dieser Abschnitt ist der Feinplan; gebaut wird mit den
Voreinstellungen aus Abschnitt 13, solange Sandra dort nichts anderes entscheidet.

**Übersicht: Schritt → Inhalt** (Einzelheiten in Abschnitt 12).

| Schritt | Inhalt | Dateien (Schwerpunkt) | parallel |
|---|---|---|---|
| 0 | Engine: Denkschritt mit Noteneingabe (Buchstaben, Namensraster, Klaviatur) | `engine.js`, `views/practice.js` | mit 1 |
| 1 | Spielstand: `migrateNoten` vorbereiten, Merker `offen`, Gewicht nach Tagen | `store.js`, `adapt.js` | mit 0 |
| 2 | Paket-Gerüst: 15 Stufen, Vorräte, Kanten, Jahrgang, Umstellung einschalten, alle Stufen-IDs in Tests | `packs/noten.js`, Pakete, `klasse.js`, Tests | – |
| 3 | Zweischrittige Aufgaben und Rückmeldungen | `packs/noten.js` | mit 4, 5, 6 |
| 4 | Hilfen | `packs/noten-hilfen.js` (neu in Schritt 2) | mit 3, 5, 6 |
| 5 | Vorführungen und Lerntafeln, Reiter „Tonhöhen“ | `packs/noten-demo.js` (neu in Schritt 2), `views/learn.js` | mit 3, 4, 6 |
| 6 | Statistik/Notenkarte, Blitz, Browser-Skripte auf die neuen IDs | `views/stats.js`, `docs/screens/*.mjs` | mit 3, 4, 5 |
| 7 | Zusammenführen, Doku, Cache -15, Überlauf, Bildschirmfotos | Doku, `sw.js` | – |

### 1. Die zwei Denkschritte

Farbe nach Reihenfolge wie im Baukasten: Schritt 1 violett, Schritt 2 grün. Wie in Welle 9 hängt der Inhalt der
beiden Schritte vom Inhalt der Stufe ab; es sind drei Arten:

- **Linien bzw. Zwischenräume (Stufen 1, 2, 6, 7): Lage → Name.** Schritt 1 = **Lage**: die Linie bzw. den
  Zwischenraum von unten abzählen (1. bis 5. Linie, 1. bis 4. Zwischenraum). Schritt 2 = **Name**: das Wort des
  Merkspruchs an dieser Stelle beginnt mit dem Notennamen. Das ist der Weg, den die App seit Welle 10 schon in der
  Rückmeldung zeigt („2. Linie von unten (Es **Geht** Hurtig Durch Fleiß)“, Entscheidung Sandra 24.11.2026).
- **Über und unter der Zeile (Stufen 4, 9): Bezugston → zählen.** Schritt 1 = **Bezugston**: die nächste Linie der
  Zeile (unterste oder oberste) und ihr Name. Schritt 2 = **Zählen**: von dort Stelle für Stelle weiter (Linie –
  Zwischenraum – Linie), nach unten im Alphabet rückwärts, nach oben vorwärts → Name. So steht es in der Tabelle
  im KONZEPT („Schlüssel → Bezugston“, „Stufen zählen → Name“, Vorführung „vom Bezugston zur Note zählen“).
- **Vorzeichen (Stufen 11, 13): Stammton → Vorzeichen.** Schritt 1 = **Stammton** (die Note ohne ihr Vorzeichen
  lesen). Schritt 2 = **Vorzeichen**: ♯ erhöht um einen Halbton („-is“), ♭ erniedrigt um einen Halbton („-es“;
  Es, As, B) → ganzer Name im Namensraster.
- Die Stufen ohne Hilfen (3, 5, 8, 10, 12, 14, 15) bleiben einschrittig („Wie heißt die Note?“); ihre Auflösung
  nennt beide Denkschritte (Abschnitt 6).

**Abweichungen von der Tabelle im KONZEPT** (dort für das ganze Paket: Schritt 1 „Schlüssel → Bezugston (g' / f)“,
Schritt 2 „Stufen zählen → Name“; Hilfen „Merkleiste Linien/Zwischenräume, Merksprüche“):
1. In den Stufen 1, 2, 6, 7 ist der erste Schritt die Lage, nicht der Bezugston. Grund: Eine Stufe mit nur einem
   Schlüssel hat immer denselben Bezugston – der Schritt hätte eine feste Antwort (seit Welle 10 gibt es keine
   Schritte ohne echte Wahl). Und die Hilfe dieser Stufen ist laut KONZEPT die Merkleiste mit Merkspruch; wer mit
   dem Spruch liest, braucht die Nummer der Linie, nicht den Abstand zum g'. Schritte und Hilfe müssen denselben
   Weg gehen. Der Bezugston des Schlüssels (g' auf der 2. Linie, f auf der 4. Linie) steht in der Merkleiste an
   seiner Linie und in der Lerntafel-Vorführung „So zählst du vom Bezugston“ (dort wörtlich wie im KONZEPT: vom g'
   bzw. f aus zählen).
2. In den Stufen 4 und 9 ist der Bezugston die nächste äußere Linie der Zeile, nicht g' bzw. f: Vom g' zum c'
   wären es vier Stellen, von der untersten Linie zwei. Kürzere Wege, weniger Zählfehler.
3. Vorzeichen stehen in der KONZEPT-Zeile nicht; Stammton → Vorzeichen ist die Reihenfolge, in der man die Note
   liest, und entspricht dem bisherigen Hinweis der Stufe („aus F wird Fis“).

Alle drei Punkte stehen als Frage 1 und 2 in Abschnitt 13.

### 2. Stufen

H = Hilfen zum Aufklappen, 2S = Antwort in zwei Schritten. Vorräte am Code nachgezählt (`node`, Stand bcd6e85:
alt 1–8 haben 5, 4, 13, 5, 4, 13, 8, 34 Noten).

| Neu | Titel | Inhalt (Vorrat) | H | 2S | Herkunft |
|---|---|---|---|---|---|
| 1 | Linien im Violinschlüssel | 5: e' g' h' d'' f'' | ja | Lage → Name | alt 1 (gleicher Inhalt) |
| 2 | Zwischenräume im Violinschlüssel | 4: f' a' c'' e'' | ja | Lage → Name | alt 2 (gleicher Inhalt) |
| 3 | Violinschlüssel: Linien und Zwischenräume | 9: e' bis f'' ohne Hilfen | – | – | neu (alt 1 + 2) |
| 4 | Violinschlüssel: über und unter der Zeile | 4: d', c' (Hilfslinie), g'', a'' (Hilfslinie) | ja | Bezugston → zählen | neu (Teil von alt 3) |
| 5 | Violinschlüssel mit Hilfslinien | 13: c' bis a'' ohne Hilfen | – | – | alt 3 |
| 6 | Linien im Bassschlüssel | 5: G H d f a | ja | Lage → Name | alt 4 (gleicher Inhalt) |
| 7 | Zwischenräume im Bassschlüssel | 4: A c e g | ja | Lage → Name | alt 5 (gleicher Inhalt) |
| 8 | Bassschlüssel: Linien und Zwischenräume | 9: G bis a ohne Hilfen | – | – | neu (alt 4 + 5) |
| 9 | Bassschlüssel: über und unter der Zeile | 4: F, E (Hilfslinie), h, c' (Hilfslinie) | ja | Bezugston → zählen | neu (Teil von alt 6) |
| 10 | Bassschlüssel mit Hilfslinien | 13: E bis c' ohne Hilfen | – | – | alt 6 |
| 11 | Vorzeichen im Violinschlüssel | 8: fis' cis'' gis' dis'' · b' es'' as' des'' | ja | Stammton → Vorzeichen | neu (Inhalt alt 7) |
| 12 | Vorzeichen im Violinschlüssel ohne Hilfen | 8 (wie 11) | – | – | alt 7 |
| 13 | Vorzeichen im Bassschlüssel | 8: fis cis gis dis · B es as des | ja | Stammton → Vorzeichen | **neu** (Vorgabe Sandra 26.11.) |
| 14 | Vorzeichen im Bassschlüssel ohne Hilfen | 8 (wie 13) | – | – | **neu** |
| 15 | Alles gemischt | 42: Stufen 5, 10, 12 und 14 (13 + 13 + 8 + 8) | – | – | alt 8 (34) + 8 neue |

Nachgerechnet (`staffPos`): Stufe 3 = e' f' g' a' h' c'' d'' e'' f'' (9), Stufe 8 = G A H c d e f g a (9);
Stufe 4: d' (−1), c' (−2), g'' (9), a'' (10); Stufe 9: F (−1), E (−2), h (9), c' (10) – genau die Noten aus alt 3
bzw. alt 6, die nicht in der Zeile liegen. Stufe 13 (Voreinstellung, Frage 3 in Abschnitt 13): dieselben acht Namen
wie im Violinschlüssel (die ersten vier ♯ und die ersten vier ♭), alle in der Zeile: fis (4. Linie), cis
(2. Zwischenraum), gis (4. Zwischenraum), dis (3. Linie), B (2. Linie), es (3. Zwischenraum), as (5. Linie), des
(3. Linie). Jede dieser Noten kommt in den späteren Paketen im Bassschlüssel vor (gezählt an je 1500 Aufgaben:
Intervalle 4 und 6, Tonleitern 3, 5, 7, 9, Dreiklänge 1–4 und 6 zeigen ♯/♭ im Bassschlüssel; dort außerdem Es,
Fis, Ges, Gis, As, Ais der großen Oktave, ges, ais, b und cis').

- Zusammen 15 Stufen (bisher 8), davon 7 ohne Hilfen (3, 5, 8, 10, 12, 14, 15; bisher 8). Im Karteikasten sind
  danach 30 Stufen (bisher 31), die App hat 54 Stufen (bisher 47), höchstens 162 Sterne.
- „Alles gemischt“: wie bisher ein gemeinsamer Vorrat, jede Note gleich wahrscheinlich (vor der gewichteten
  Auswahl). Der Anteil der Vorzeichen-Noten steigt von 8 / 34 (24 %) auf 16 / 42 (38 %), der Bassschlüssel von
  13 / 34 auf 21 / 42 (die Hälfte). Gewollt: Vorzeichen in beiden Schlüsseln sind das, was die späteren Pakete
  brauchen.
- Freischaltung unverändert der Reihe nach (ab 8 von 10 in der Stufe davor); kein `requires`.
- Titel so, dass die beiden Schlüssel in Listen („Heute“, Statistik) unterscheidbar sind. Untertitel wie bisher
  „Violinschlüssel · 5 Noten“, bei Stufen mit Hilfen mit „· zwei Schritte · mit Hilfen“ (wie Notenwerte 8).
- Hinweise der Startkarte (kurz halten: erster Knopf bei 320 × 640 im ersten Bildschirm, `ueberlauf.mjs`):
  - 1, 2, 6, 7: die bisherigen Hinweise (Reihe und gewählter Merkspruch), davor ein Satz zum Weg: „Zähle die
    Linien von unten.“ bzw. „Zähle die Zwischenräume von unten.“ Stufe 6 behält den Satz zu den beiden Punkten des
    Schlüssels (F-Linie); der Vergleich mit dem Violinschlüssel („Dieselbe Linie wie im Violinschlüssel heißt im
    Bassschlüssel zwei Notennamen weiter: Aus E wird G, aus G wird H.“) wandert unverändert in die Lerntafel.
  - 3, 8: „Linien und Zwischenräume gemischt, jetzt ohne Hilfen. Erst die Lage, dann der Name.“
  - 4: „Neu sind vier Noten außerhalb der Zeile. Nimm die nächste Linie der Zeile als Bezugston und zähle von dort
    weiter: Jede Stelle ist ein Notenname weiter. Das c' liegt auf einer Hilfslinie unter der Zeile.“ Stufe 9
    entsprechend („Das c' liegt auf einer Hilfslinie über der Zeile, das E auf einer Hilfslinie darunter.“).
  - 5, 10: die bisherigen Hinweise von alt 3 und alt 6.
  - 11, 12: der bisherige Hinweis von alt 7 (♯ „-is“, ♭ „-es“, Es, As, B; ganzen Namen antippen oder tippen), in 11
    mit dem Satz „Lies erst den Stammton – die Note ohne Vorzeichen –, dann das Zeichen.“
  - 13, 14: „♯ und ♭ bedeuten im Bassschlüssel dasselbe. Lies erst den Stammton im Bassschlüssel, dann das
    Zeichen.“
  - 15: der bisherige Hinweis von alt 8.

### 3. Hilfen (zum Aufklappen)

Nur `level.helps = ["tabelle"]` mit `level.helpTable` (HTML bzw. SVG aus `src/packs/noten-hilfen.js`, reine
Funktionen; `helpTable` darf dafür wie `helpText` eine Funktion `(ctx) => HTML` sein, weil die Merkleiste den
gewählten Spruch aus `ctx.state` braucht – kleine Ergänzung in `helpsHtml` über `textOf`, Schritt 0), `level.helpText` und eigener Überschrift `level.helpsTitle`; keine neue Hilfe-Art in der Engine. Vor
der Antwort hebt keine Hilfe etwas hervor; alle Stufen mit Hilfen warten auf „Nächste Aufgabe“. Der Merkspruch
kommt immer aus `sprueche.js` (gewählter Vorschlag oder eigener Spruch; eigene Texte nur mit `esc`).

| Stufe | `helpsTitle` | Inhalt | `helpText` |
|---|---|---|---|
| 1, 6 | „Hilfen: Merkspruch für die Linien“ | Merkleiste Linien | „Zähle die Linien von unten. Das Wort im Merkspruch beginnt mit dem Notennamen.“ |
| 2, 7 | „Hilfen: Merkspruch für die Zwischenräume“ | Merkleiste Zwischenräume | „Zähle die Zwischenräume von unten. Das Wort im Merkspruch beginnt mit dem Notennamen.“ |
| 4, 9 | „Hilfen: Notennamen der Reihe nach“ | Namensleiste, darunter die Zeile „Linien von unten: <Merkspruch>“ | „Nimm die nächstgelegene Linie der Zeile als Bezugston. Jede Stelle weiter ist ein Name weiter: nach oben vorwärts, nach unten rückwärts.“ |
| 11, 13 | „Hilfen: Vorzeichen“ | Vorzeichen-Regel, darunter eine Oktave Klaviatur ohne Markierung | „Lies erst den Stammton (die Note ohne Vorzeichen), dann das Zeichen.“ |

- **Merkleiste** (`merkleiste(clef, art, state)`): Tabelle in der Reihenfolge der Notenzeile – oben die 5. Linie,
  unten die 1. – mit zwei Spalten: „5. Linie“ | Wort des Spruchs (Anfangsbuchstabe fett). Senkrecht, weil ein
  eigener Spruch lange Wörter haben kann (bis 80 Zeichen) und fünf Wörter nebeneinander bei 320 px nicht passen;
  außerdem liegt die Tabelle so wie die Zeile. An der Linie des Schlüssels steht klein der Bezugston: Violinschlüssel
  2. Linie „hier sitzt der Schlüssel: g'“, Bassschlüssel 4. Linie „zwischen den beiden Punkten: f“ (beides steht
  schon in `LEGEND`). Die Merkleiste der Zwischenräume hat diese Zeile nicht. Die Leiste zeigt alle Namen der Stufe;
  das ist die Hilfe (wie die Pyramide die Schläge zeigt), die Denkarbeit bleibt das Abzählen der Lage.
- **Namensleiste** (`namensleiste()`): Kästchentabelle (`tileTable`) mit einer Zeile „C D E F G A H C“ und den
  Köpfen „← tiefer“ und „höher →“; fest, für jede Aufgabe gleich.
- **Vorzeichen-Regel** (`vorzeichenRegel()`): drei Spalten, zwei Zeilen – „♯ Kreuz | einen Halbton höher | „-is“:
  F → Fis“ und „♭ Be | einen Halbton tiefer | „-es“: D → Des · aber E → Es, A → As, H → B“. Darunter
  `pianoSvg({ from: 60, octaves: 1, interactive: false })` (eine Oktave, lesbar bei 320 px; ohne Markierung, sie
  verriete den Stammton). Damit sind B4 der Mängelliste („Namensregel nicht erklärt“, „H mit ♭ heißt B fehlt“)
  erledigt; das Namensraster bleibt wie entschieden.
- Nach der Antwort: „Vorführen“ (Abschnitt 4) in allen acht Stufen mit Hilfen.
- Stufen ohne Hilfen haben keinen Bereich „Hilfen“; ihr Hinweis auf der Startkarte nennt den Spruch wie bisher.

### 4. Vorführungen (`src/demo.js`, Bilder rein in `src/packs/noten-demo.js`)

Kurz halten (Mängelliste B11): höchstens 5 Bilder. Jede Vorführung ist Lerntafel (Reiter „Tonhöhen“, je Schlüssel
eigene Beispiele) und „Vorführen“ der eben gelösten Aufgabe in den Hilfen. Markierungen als Rahmen bzw. eigene
Elemente über der Zeile; Farben nur `--step1…`/`--step2…`.

1. **„So liest du eine Note“** – `lageDemo(n, clef, state)`, Marken „1 · Lage“ / „2 · Name“; Stufen 1, 2, 6, 7.
   Bild 0 Frage (Note in der Zeile) → Bild 1 violett: die Linien bzw. Zwischenräume von unten bis zur Note tragen
   links ihre Nummer, die der Note violett; Satz „Zähle von unten: Die Note liegt auf der 2. Linie.“ → Bild 2 grün:
   der Merkspruch, das Wort der Stelle grün; Satz „Das 2. Wort beginnt mit G.“ → Ergebnis: Titel „G (g')“, Marken
   „2. Linie“ (violett) / „Geht → G“ (grün). 4 Bilder; Ton: die Note im Ergebnis.
2. **„So zählst du vom Bezugston“** – `zaehlDemo(ref, n, clef)`, Marken „1 · Bezugston“ / „2 · Zählen“; Stufen 4
   und 9 (Bezugston = nächste äußere Linie) und Lerntafel (dort auch vom Schlüsselton aus, wie im KONZEPT). Bild 0
   Frage → Bild 1 violett: die Bezugslinie violett, die Bezugsnote blass darauf, Satz „Die unterste Linie ist das E
   (e').“ → Bild 2 grün: die Stellen bis zur Note nacheinander als blasse grüne Köpfe mit Namen darunter, Satz „Von
   E abwärts: E – D – C.“ (ein Bild; bei mehr als zwei Stellen in der Lerntafel zwei Bilder) → Ergebnis „C (c')“,
   Marken „unterste Linie E“ / „E – D – C“. 4 bis 5 Bilder; Töne: im Zähl-Bild die gezählten Noten nacheinander.
   Gezählt wird mit den Namen, nicht mit Zahlen: So entsteht kein Streit mit der Regel der Intervalle („Beide
   Noten zählen mit“).
3. **„So liest du eine Note mit Vorzeichen“** – `vorzeichenDemo(n, clef)`, Marken „1 · Stammton“ / „2 ·
   Vorzeichen“; Stufen 11 und 13. Bild 0 Frage → Bild 1 violett: Rahmen um den Notenkopf, Satz „Ohne das Vorzeichen
   ist das ein F.“, darunter eine Oktave Klaviatur mit der Taste F markiert → Bild 2 grün: Rahmen um das Zeichen,
   Satz „♯ erhöht um einen Halbton: Aus F wird Fis.“ bzw. „♭ erniedrigt um einen Halbton: Aus H wird B.“, auf der
   Klaviatur die Nachbartaste grün → Ergebnis „Fis (fis')“, Marken „Stammton F“ / „♯ → Fis“. 4 Bilder; Töne:
   Stammton (Bild 1), Note mit Vorzeichen (Bild 2 und Ergebnis).

Beispiele der Lerntafeln (fest, je Schlüssel; der Test prüft jede Zeile gegen `staffPos`):
- „So liest du eine Note“: Violinschlüssel g' (2. Linie) und c'' (3. Zwischenraum); Bassschlüssel f (4. Linie)
  und c (2. Zwischenraum).
- „So zählst du vom Bezugston“: Violinschlüssel vom g' zum h' (Schlüsselton), von der untersten Linie zum c', von
  der obersten Linie zum a''; Bassschlüssel vom f zum d, von der untersten Linie zum E, von der obersten zum c'.
- „So liest du eine Note mit Vorzeichen“: Violinschlüssel fis' und b'; Bassschlüssel fis und B.

### 5. Lerntafeln, Reiter „Tonhöhen“

Reihenfolge im Reiter (die Notenzeile zum Antippen und „Alle Namen zeigen“ bleiben oben): So liest du eine Note
(Vorführung) · Merkhilfen (wie bisher: Tabelle und Wahl der Merksprüche) · So zählst du vom Bezugston (Vorführung)
· Vorzeichen ♯ und ♭ (neu: die Vorzeichen-Regel aus den Hilfen und das Raster der 21 Namen als Tabelle „ohne ·
mit ♯ · mit ♭“) · So liest du eine Note mit Vorzeichen (Vorführung). Alle Tafeln tragen `clef` (die Vorführungen
zeigen den gewählten Schlüssel – J-C7), Tafeln mit Vorführung das Attribut `data-nl-board="lage|zaehlen|vorzeichen"`
(wie `data-nw-board`). In die Tafel „Merkhilfen“ des Bassschlüssels kommt der Satz „Dieselbe Linie wie im
Violinschlüssel heißt im Bassschlüssel zwei Notennamen weiter: Aus E wird G, aus G wird H.“ (bisher Hinweis der
Stufe „Linien im Bassschlüssel“, Wortlaut unverändert).
Dazu aus der Prüfung Welle 11 (J-C7, klein): Überschrift des Reiters „Tonhöhen“, die Aufforderung „Tippe auf die
Notenzeile“ als Zeile darunter; die Schlüsselwahl steht in allen Reitern an derselben Stelle.
„Erst anschauen“ führt für alle 15 Stufen in den Reiter „Tonhöhen“ (kein `learnTab` nötig).

### 6. Eingabe und Rückmeldung

**Engine-Erweiterung (Schritt 0): Denkschritt mit Noteneingabe.** Heute kennt `q.steps` nur Auswahlknöpfe
(`value === set.answer`). Damit Buchstaben-Tasten, Namensraster mit Tippen (feste Entscheidung) und Klaviatur auch
in den zweischrittigen Stufen gehen, darf ein Schritt die Noteneingabe der Stufe benutzen:

```js
steps: [
  { prompt, choices: ["1.", "2.", "3.", "4.", "5."], digits: true, answer: "2.", ok, bad }, // Auswahl wie bisher
  { prompt, note: "letters", answer: { letter: "G", acc: 0 }, ok, bad },                    // neu: C … H
  // note: "names" → Namensraster (21 Namen) und getippter Name mit Enter
]
```
- Reine Funktionen (getestet): `stepInput(q, i)` → `"choices" | "letters" | "names"`; `checkStep(set, value)` –
  bei `note`: `{ letter, acc }` genau gleich, eine Taste der Klaviatur (Zahl) nach Tonklasse (wie `checkNote`).
- Ablauf: Beim Wechsel des Schritts baut die Engine den Antwortbereich neu (Auswahlknöpfe, Buchstaben oder
  Namensraster). Die Klaviatur erscheint nur in Noten-Schritten und nur mit der Wahl „Klaviatur“; in
  Auswahl-Schritten sind die Knöpfe sichtbar. Tastatur: Auswahl-Schritt Ziffern (`digits`), „letters“ ein
  Buchstabe, „names“ Name und Enter; die Zeile `#pTyped` nur im Schritt „names“. `markRight` markiert im
  Noten-Schritt den richtigen Knopf bzw. die richtige Taste (der Zweig für `{ letter, acc }` ist schon da).
- Die Stufe trägt weiter `input: "letters"` (Startkarte mit der Wahl Buchstaben/Klaviatur) und `twoSteps: true`.
  Neues optionales Feld `level.keysHint` (HTML) ersetzt den Tastatur-Hinweis der Startkarte, z. B. „Tastatur: 1 bis
  5 für die Linie, dann C D E … H“.
- Gemischte Runden kennen nur Stufen ohne Hilfen und damit keine solchen Schritte (Test).
- Ausweg, falls Schritt 0 in seiner Zeit nicht sauber fertig wird (entscheidet der Koordinator): Schritt 2 der
  Aufgabe als Auswahlknöpfe (`choices` mit 7 bzw. 21 Namen, `cols: 7`), in den Stufen mit Hilfen dann ohne
  Klaviatur und ohne Tippen; in PLAN „Umgesetzt“ vermerken.

**Die Schritte je Stufe.** Texte nach Schritt 1 wie in den anderen Paketen „Richtig: …“ / „Nicht ganz: …“ und
**ohne die Antwort von Schritt 2**. `display` = beide Schritte (steht hinter „Richtig! “), `partial` wenn nur
Schritt 1 daneben lag. `reveal` und `revealParts` bleiben in allen 15 Stufen die eine vorhandene Auflösung
(`revealText`: „Das war ein … – Lage (Spruch)“, von Sandra am 24.11.2026 so entschieden), ergänzt um den Zählweg
außerhalb der Zeile.
- Stufen 1, 6 (Linien): Schritt 1 „Auf welcher Linie liegt die Note? Zähle von unten.“ Knöpfe 1. | 2. | 3. | 4. |
  5. (eine Reihe, Ziffern 1–5). Danach „Richtig: 2. Linie von unten.“ bzw. „Nicht ganz: Es ist die 2. Linie von
  unten.“ Schritt 2 „2. Linie – wie heißt die Note?“ (C … H, Klaviatur; seit der Korrektur nach der Prüfung mit
  dem Ergebnis von Schritt 1). `display` „2. Linie → G (g')“; `reveal` wie bisher
  mit Spruch und markiertem Wort: „Das war ein G (g') – 2. Linie von unten (Es **Geht** Hurtig Durch Fleiß).“;
  `partial` „Der Name stimmt, die Linie nicht: 2. Linie → G (g').“
- Stufen 2, 7 (Zwischenräume): genauso mit „In welchem Zwischenraum liegt die Note? Zähle von unten.“ und 1. | 2. |
  3. | 4. Jeder Knopf ist in jeder dieser vier Stufen bei genau einer Note richtig (5 Linien, 4 Zwischenräume).
- Stufen 4, 9: Schritt 1 „Bezugston: Wie heißt die nächstgelegene Linie der Zeile?“ (bis zur Korrektur nach der
  Prüfung „nächste“) (C … H; richtig ist im
  Violinschlüssel E bei d' und c', F bei g'' und a''; im Bassschlüssel G bei F und E, A bei h und c'). Danach
  „Richtig: Die unterste Linie ist das E.“ Schritt 2 „Zähle vom E weiter: Wie heißt die Note?“ (bis zur Korrektur „von dort“). `display`
  „unterste Linie E · abwärts E – D – C → C (c')“; `reveal` „Das war ein C (c') – auf der Hilfslinie unter der
  Zeile (von der untersten Linie abwärts: E – D – C).“; `partial` „Der Name stimmt, der Bezugston nicht: …“.
- Stufen 11, 13: Schritt 1 „Stammton: Wie heißt die Note ohne ihr Vorzeichen?“ (C … H). Danach „Richtig: Ohne
  Vorzeichen ist das ein F.“ Schritt 2 „Stammton F – und mit dem Vorzeichen?“ (Namensraster oder tippen; bis zur Korrektur „Und mit dem
  Vorzeichen?“). `display` „Stammton
  F · ♯ erhöht → Fis (fis')“ bzw. „Stammton H · ♭ erniedrigt → B (b')“; `partial` „Der Name stimmt, der Stammton
  nicht: …“.
- Stufen ohne Hilfen (einschrittig, Eingabe wie heute; Namensraster in 12, 14, 15 – das sind die bisherigen
  `acc: true`-Stufen und die neue 14): Die Auflösung nennt den Weg. In der Zeile wie bisher Lage und Spruch;
  außerhalb der Zeile neu mit dem Zählweg (wie oben bei Stufe 4); mit Vorzeichen wie bisher („…, mit ♯: aus F
  wird Fis“). Die richtige
  Rückmeldung bleibt kurz („Richtig! G (g')“), die Stufen laufen nach „richtig“ von selbst weiter (`okWaits`).
- Statistik je Note: derselbe `statKey` in der Stufe mit und ohne Hilfen (eine Note, ein Eintrag); eine
  zweischrittige Aufgabe zählt nur richtig, wenn beide Schritte stimmen.
- Gewichtete Auswahl wie bisher in allen Stufen, jetzt mit „Gewicht nach Tagen“ (`heute`, W-C4).

### 7. Voraussetzungen (`needs`, `stepNeeds`, `skill`, `guess`)

Regeln wie in Welle 11 (Ziele sind Stufen ohne Hilfen, weiter vorn im selben Paket oder in einem früheren Paket;
„Noten lesen“ ist das erste Paket – der Graph bleibt ohne Kreis). `guess` setzt keine Stufe (keine Antwort mit nur
zwei Knöpfen).

| Stufe | `needs` | `stepNeeds` | `skill` |
|---|---|---|---|
| `noten-1`, `-2`, `-6`, `-7` | – (`[]`) | – | Titel |
| `noten-3` | – (`[]`; erste Stufe ohne Hilfen) | – | „Linien und Zwischenräume im Violinschlüssel“ |
| `noten-4` | `noten-3` | `[["noten-3"], []]` (Korrektur nach der Prüfung, B1) | Titel |
| `noten-5` | `noten-3` | – | „Noten im Violinschlüssel“ (wie bisher alt 3) |
| `noten-8` | – (`[]`) | – | „Linien und Zwischenräume im Bassschlüssel“ |
| `noten-9` | `noten-8` | `[["noten-8"], []]` (Korrektur nach der Prüfung, B1) | Titel |
| `noten-10` | `noten-8` | – | „Noten im Bassschlüssel“ (wie bisher alt 6) |
| `noten-11` | `noten-5` | `[["noten-5"], []]` | Titel |
| `noten-12` | `noten-5` | – | „Vorzeichen im Violinschlüssel“ |
| `noten-13` | `noten-10`, `noten-12` | `[["noten-10"], ["noten-12"]]` | Titel |
| `noten-14` | `noten-10`, `noten-12` | – | „Vorzeichen im Bassschlüssel“ |
| `noten-15` | `noten-5`, `noten-10`, `noten-12`, `noten-14` | – | „Noten in beiden Schlüsseln“ (wie bisher alt 8) |

Die `skill`-Texte ohne Klammern (die Startkarte schneidet eine Klammer am Ende ab, `shortSkill`). „Noten mit
Vorzeichen“ gibt es als Text nicht mehr (zwei Stufen); Tests und Doku nachziehen.

**Kanten der anderen Pakete** (am Vorrat geprüft, je 1500 Aufgaben; Schlüssel und Vorzeichen wie in Welle 11,
Abschnitt 1). Umbenannt wird überall alt → neu; **neu auf `noten-14` zeigen** die Stufen, die heute schon eine
Kante auf „Noten mit Vorzeichen“ haben und im Bassschlüssel ♯/♭ zeigen:

| Stufe | bisher | neu | weil |
|---|---|---|---|
| `intervall-1` | `noten-3` | `noten-5` | nur Violinschlüssel, keine Vorzeichen |
| `intervall-2` | `noten-3`, `noten-6` | `noten-5`, `noten-10` | beide Schlüssel, keine Vorzeichen |
| `intervall-3` | `intervall-2`, `noten-7` | `intervall-2`, `noten-12` | nur Violinschlüssel |
| `intervall-4` | `intervall-2`, `noten-7` | `intervall-2`, `noten-12`, **`noten-14`** | beide Schlüssel mit Vorzeichen (etwa 70 % der Aufgaben im Bassschlüssel tragen ♯ oder ♭) |
| `intervall-8`, `-9` | …, `noten-7` | …, `noten-12` | nur Violinschlüssel |
| `tonleitern-1` | `noten-3`, `noten-6` | `noten-5`, `noten-10` | C-Dur in beiden Schlüsseln |
| `tonleitern-2` | `noten-7` | `noten-12` | nur Violinschlüssel |
| `tonleitern-3` | `noten-6`, `noten-7` | `noten-12`, **`noten-14`** | beide Schlüssel mit Vorzeichen; `noten-14` baut auf `noten-10` auf |
| `tonleitern-4` | `tonleitern-3`, `noten-7`; Schritt 2 → `noten-7` | `tonleitern-3`, `noten-12`; Schritt 2 → `noten-12` | nur Violinschlüssel |
| `tonleitern-5` | `tonleitern-3`, `noten-7` | `tonleitern-3`, `noten-12`, **`noten-14`** | beide Schlüssel mit Vorzeichen |
| `akkorde-1` | `intervall-4`, `noten-8` | `intervall-4`, `noten-15` | „Alles gemischt“ enthält jetzt die Vorzeichen im Bassschlüssel |
| `akkorde-3` | `noten-8` | `noten-15` | wie oben |

Keine eigene neue Kante bekommen `intervall-6`, `tonleitern-7`, `-9`, `akkorde-2`, `-4`, `-6`: Sie zeigen zwar
Vorzeichen im Bassschlüssel, haben aber heute keine direkte Kante auf „Noten lesen“; der Bassschlüssel mit
Vorzeichen kommt über ihre Vorgänger (`intervall-4`, `tonleitern-5`, `akkorde-1`) mit. So bleibt „Dafür brauchst
du“ kurz, und die Runde „Grundlagen wiederholen“ (6 Aufgaben) verteilt sich auf höchstens drei bzw. vier Stufen
(2 + 2 + 2; Stufe 15: 2 + 2 + 1 + 1). Die ganze Tabelle der Kanten (Welle 11, Abschnitt 1) wird mit den neuen
IDs als ein Test geprüft; die Tiefensuche auf Kreise bleibt.

### 8. Wiederholen

- **Karteikasten** (`rep` je Stufen-ID): Im Kasten sind die sieben Stufen ohne Hilfen. Neu dazu kommen 3, 8 und 14
  (sobald geschafft). Die Einträge alter Stände zieht die Umstellung um (Abschnitt 10).
- **Runde „Wiederholen“ und „Grundlagen wiederholen“:** Es kommen nur einschrittige Stufen von „Noten lesen“ vor
  (Buchstaben, Namensraster, Klaviatur) – die gemischte Runde kann das schon. Stufe 14 und 15 mit Namensraster.
- **Fehlermuster** (ab drei Fehlern desselben Schritts, Texte aus `gapText` mit dem `skill` der Grundlage):
  - Stufe 4 bzw. 9, erster Schritt (Bezugston = Name der äußeren Linie): „Der erste Schritt (Linien und
    Zwischenräume im Violinschlüssel) hat oft nicht geklappt. Das übst du in Stufe 3.“ (bzw. Bassschlüssel,
    Stufe 8). Zweiter Schritt (Weiterzählen): kein Muster (neu in der Stufe). Korrektur nach der Prüfung aus drei
    Perspektiven (B1): vorher war es umgekehrt eingetragen.
  - Stufe 11, erster Schritt: „Der erste Schritt (Noten im Violinschlüssel) hat oft nicht geklappt. Das übst du in
    Stufe 5.“ Zweiter Schritt: kein Muster (die Regel ist neu in der Stufe).
  - Stufe 13: erster Schritt → Stufe 10 („Noten im Bassschlüssel“), zweiter Schritt → Stufe 12 („Vorzeichen im
    Violinschlüssel“).
  - Stufen 1, 2, 6, 7 haben keine Voraussetzungen und damit kein Muster. Einschrittige Stufen (5, 10, 12, 14, 15):
    wie bisher „Drei Antworten lagen daneben. Die Grundlagen dazu findest du in …“.
- **Teil-Stufen im Kasten** (L-C5): 3 steckt in 5, 8 in 10, alle in 15; sie kommen weiter einzeln wieder. Ob eine
  bestandene „Alles gemischt“ ihre Teil-Stufen mitnehmen soll, bleibt bis zum Test mit einem Kind offen (nicht in
  dieser Welle).
- `uhr40.mjs` und `test/repeat.sim.test.js` benutzen `noten-3` und `noten-2` als Beispiel: auf die neuen IDs
  gleichen Inhalts umstellen (`noten-5`; als Stufe mit Hilfen `noten-2` bleibt).

### 9. Jahrgang (`src/klasse.js`)

`noten: 15` in allen Jahrgängen (D5, D6, D7; bisher 8). Begründung nur aus dem, was schon im Plan steht (Welle 11,
Abschnitt 4, LehrplanPLUS Mu5, Lernbereich 4): „Tonhöhen im Violin- und Bassschlüssel, Kreuz- und b-Vorzeichen,
Auflösungszeichen; einzeilig und in zweizeiligen Partituren“. Das Zitat nennt beide Schlüssel und beide
Vorzeichen ohne Einschränkung auf einen Schlüssel; die neuen Stufen 13 und 14 gehören deshalb in Jahrgang 5 wie
die übrigen. Der Kommentar in `klasse.js` wird „→ Noten lesen 1–15“. Nicht abgedeckt bleibt das
Auflösungszeichen (Frage 4 in Abschnitt 13).
- Gespeicherte Einstellungen (`klasse.dran.noten`, `klasseOffen.noten`) rechnet die Umstellung um (Abschnitt 10).
- **Links, die schon verteilt sind:** Ein Link nennt „Noten lesen“ nur, wenn die Lehrkraft von der Voreinstellung
  abgewichen ist (`dran=noten:n` mit n < 8). Ein solcher alter Link wird nach dem Update mit den neuen Nummern
  gelesen und öffnet dann weniger als gemeint (z. B. `noten:6` früher „bis Bassschlüssel mit Hilfslinien“, jetzt
  „bis Linien im Bassschlüssel“). Es schließt sich dadurch nichts (die Marke wächst nur), die Lehrkraft erzeugt bei
  Bedarf einen neuen Link. Hingenommen, weil die Lehrkraft-Seite erst seit dem 26.11.2026 live ist; ein
  Versionszeichen im Link wäre der Ausbau (nicht in dieser Welle). In ARCHITEKTUR und im Abschnitt „Umgesetzt“
  genau so benennen – nicht stärker.

### 10. Spielstände (`src/store.js`)

Einmalige Umstellung `migrateNoten` mit Marker `MIGRATION_NOTEN = "noten-neu"` (ein frischer Stand trägt ihn).
Sie läuft in `migrateAll` **vor** `migrateWiederholen` (die legt Einträge mit den neuen IDs an) und nach den drei
Umbenennungen der anderen Pakete. Ein Stand von vor Welle 11 hat noch keinen Kasten: Für ihn legt
`migrateWiederholen` danach nur Einträge zu den geschafften Stufen ohne Hilfen an (alt 3, 6, 7, 8 unter den neuen
IDs; für alt 1, 2, 4, 5 keinen – dieselbe Folge wie bei einem einzelnen Eintrag). Wichtig: `migrateV1` nimmt den Marker wieder heraus (v1 hat die alten Nummern).
Alles in einem Durchgang in neue Objekte (sonst verkettet 3 → 5 mit 5 → 7).

| Was | Regel |
|---|---|
| `levels`, `current` | `RENAMED_NOTEN`: 1→1, 2→2, 3→5, 4→6, 5→7, 6→10, 7→12, 8→15 – jede alte Stufe landet auf der Stufe gleichen Inhalts (1, 2, 4, 5 haben jetzt Hilfen und zwei Schritte, wie in Welle 9). Der ganze Eintrag wandert mit (`stars`, `best`, `played`, `last`, `day`). |
| `rep` (W-C6) | 3→5, 6→10, 7→12, 8→15 unverändert (Fach, Fälligkeit, „zuletzt“). Alt 1 und 2 haben jetzt Hilfen und gehören nicht mehr in den Kasten: Gibt es **beide** Einträge, entsteht daraus der Eintrag für `noten-3` (kleineres Fach, frühere Fälligkeit, späteres „zuletzt“); ebenso 4 + 5 → `noten-8`. Ein einzelner Eintrag entfällt (Frage 6 in Abschnitt 13). |
| `basics` (Merker je Zielstufe) | wie `levels` (1→1 … 8→15) |
| `basicsOk` (Merker je Voraussetzung) | wie `rep` (bei 1 + 2 bzw. 4 + 5 der frühere Tag) |
| `klasse.dran.noten`, `klasseOffen.noten` | `DRAN_NOTEN`: 0→0, 1→1, 2→3, 3→5, 4→6, 5→8, 6→10, 7→12, 8→15 („dran bis n“: die Festigungsstufen 3 und 8 gehören dazu, sobald ihre beiden Teile dran waren) |
| offene, nie gespielte Stufen | Merker `offen: true` im Eintrag der Stufe, siehe unten |
| `notes`, `xp`, Serie, `sprueche`, alles zu anderen Paketen | unverändert (die `statKey`s von „Noten lesen“ hängen an der Note, nicht an der Stufe) |

**Was offen war, bleibt offen.** Vier alte Stufen hätten nach der Umstellung eine neue Stufe vor sich: alt 3
(neu 5, davor 4), alt 6 (neu 10, davor 9), alt 7 (neu 12, davor 11), alt 8 (neu 15, davor 14). War eine davon
offen, aber noch nie gespielt (weil die Stufe davor mit 8 von 10 geschafft war), ginge sie zu. Deshalb: Die
Umstellung rechnet vor dem Umbenennen aus, welche alten Stufen nach der alten Regel offen waren, und setzt für
jede davon ohne gespielte Runde den Eintrag `{ stars: 0, best: 0, played: 0, offen: true }` unter der neuen ID.
`isUnlocked` bekommt eine Regel dazu (oder-verknüpft): Eintrag mit `offen === true` → offen. Der Merker zählt
nirgends als gespielt (Statistik, „nie gespielt“ in `needTrigger`, Startseite prüfen und testen); „Fortschritt
zurücksetzen“ löscht ihn wie bisher alles Erspielte (die bekannte Ausnahme).
Neue Stufen können dagegen zu sein, obwohl spätere offen sind (4 bis 3 geschafft ist, 9 bis 8, 14 bis 13) – wie
in Welle 8 und 9 bewusst hingenommen und als Test festgehalten. Mit Jahrgang ist alles bis „dran“ offen.

**Zusagen und ihre Tests** (Regel „Zusagen nicht stärker als der Code“; jeder Satz bekommt einen Test über alle
Zustände, nicht über Beispiele). Alter Aufbau im Test als Stummel mit acht Stufen der Reihe nach.
1. *Sterne, beste Runde und Runden bleiben:* für alle 3⁸ = 6561 Stände (je Stufe: nie gespielt / gespielt mit
   5 / gespielt mit 8) ist der Eintrag jeder alten Stufe unter der neuen ID gleich; Summe der Sterne gleich.
2. *Was offen war, bleibt offen:* für alle 6561 Stände × Marke `klasseOffen.noten` 0 … 8 × `unlockAll` aus/an ist
   das Bild jeder alten offenen Stufe danach offen (`isUnlocked` mit dem echten Paket).
3. *Karteikasten:* für alle 2⁸ Teilmengen von Einträgen (mit verschiedenen Fächern und Tagen) gilt die Tabelle
   oben; Einträge anderer Pakete unverändert; kein Eintrag zeigt danach auf eine Stufe mit Hilfen oder auf eine
   ID, die es nicht gibt.
4. *Jahrgang:* für `dran.noten` und Marke 0 … 8 gilt `DRAN_NOTEN`; die anderen Pakete bleiben.
5. Zweites Laden ändert nichts und speichert nicht; v1-Stand, Stand vor Welle 7, vor Welle 11 und frischer Stand
   laufen durch `migrateAll` (Reihenfolge); `current` für alle acht alten Werte.
App-Texte versprechen dazu nichts Neues. In Doku und „Umgesetzt“ steht genau das: Sterne und Freischaltung
bleiben vollständig; der Karteikasten bleibt bis auf einzelne Einträge zu alt 1, 2, 4, 5.

Anzupassen: jede Stelle mit der Liste der Marker (`fresh()`, Tests), `mergeLevel` (behält heute nur `stars`,
`best`, `played` – hier wird nichts zusammengeführt, der Eintrag wandert als Ganzes), ARCHITEKTUR „Fortschritt“
mit der Regel W-C6 („Umbenennungen nehmen `rep`, `basics`, `basicsOk`, `klasse.dran` und `klasseOffen` mit“).

### 11. Statistik, Notenkarte, Blitz

- `HEAT_NOTES = { treble, bass, acc }`: `treble` = Vorrat Stufe 5, `bass` = Stufe 10 (wie bisher alt 3 und 6),
  `acc` = Stufe 12 und Stufe 14 (16 Noten). Die Statistik zeigt statt „Vorzeichen (Stufe 7)“ zwei Listen
  „Vorzeichen im Violinschlüssel“ und „Vorzeichen im Bassschlüssel“ (keine Stufennummer im Text). Die Schlüssel
  unterscheiden sich schon („Fis (fis', Violin)“ / „Fis (fis, Bass)“), alte Einträge bleiben gültig.
  `NOTE_KEYS` (Hinweis der Startseite) und „schwache Noten“ nehmen die neuen Noten von selbst auf.
- **Blitz bleibt** bei den 26 Stammtönen beider Schlüssel (Stufe 5 und 10), gezählt wird nur der Buchstabe.
  Vorzeichen bräuchten in 60 Sekunden das Namensraster; der Rekord bliebe nicht vergleichbar. `BLITZ_POOL` und
  `HEAT_NOTES` benennen ihre Vorräte künftig mit Namen statt `RAW[2]`.
- Statistik „je Stufe“ und Sterne-Summe (54 Stufen, 162 Sterne) folgen aus dem Paket.

### 12. Feinplan je Schritt

Je Schritt ein eigener Opus-Agent (etwa 30 bis 60 Minuten), danach Prüfung und Korrektur; parallele Schritte in
eigenen `git worktree`-Ordnern mit der festen Dateiaufteilung unten, der Koordinator führt zusammen und trägt die
Zeile „Umgesetzt“ ein. Vor jedem Commit `npm test`; Commits klein und sofort (LESSONS). Lokaler Server je Agent
auf eigenem Port 8100–8199. Keine Musiktheorie und keine Daten erfinden: Alles, was eine Stufe zeigt oder sagt,
steht in diesem Plan oder wird aus `music.js`/`staffPos` gerechnet; Unklares als [OFFEN] in den Commit.

#### Schritt 0 – Engine: Denkschritt mit Noteneingabe (parallel zu Schritt 1)
- Dateien: `src/engine.js`, `src/views/practice.js` (nur `keysHint`, `lettersLabel`), `test/engine.test.js`,
  `test/views/practice.test.js`. Nicht: Pakete, `store.js`, CSS (nur falls nötig der Abschnitt der Antworten).
- Inhalt: Abschnitt 6 („Engine-Erweiterung“): `stepInput`, `checkStep`, Antwortbereich je Schritt, Klaviatur nur
  in Noten-Schritten, Tastatur je Schrittart, `#pTyped` nur bei „names“, `markRight` für Knopf und Taste,
  `level.keysHint`, Beschriftung der Wahl („Buchstaben“/„Namen“) nach den Schritten der Stufe.
  Dazu `level.helpTable` auch als Funktion `(ctx) => HTML` (`helpsHtml` über `textOf`, wie `helpText`; `helpsTitle`
  prüft nur, ob es das Feld gibt).
- Akzeptanz: die 545 Tests unverändert grün (kein vorhandener Test wird angepasst); neue Tests mit einer
  Probe-Stufe [Auswahl, „letters“] und [„letters“, „names“]: Reihenfolge der Antwortbereiche, Schritt 1 daneben →
  „Weiter zu Schritt 2“, Teilerfolg, Klaviatur an/aus je Schritt und Wechsel der Eingabe mitten in Schritt 2,
  Buchstabe in einem Auswahl-Schritt wird nicht gewertet, getippter Name mit Enter im Schritt „names“, ungültiger
  Name zählt nicht, Fokus bleibt im Antwortbereich; gemischte Runde unverändert. Browser (420 und 320 px): eine
  vorhandene zweischrittige Stufe (Intervalle 3, Notenwerte 1) verhält sich wie vorher.
- **Umgesetzt und geprüft (26.11.2026).** Wie geplant; drei Abweichungen, in der Prüfung entschieden:
  - `stepInput(q, i, level)` mit drittem, optionalem Parameter: ohne `q.steps` gilt die Eingabe der Stufe. Bleibt
    so (die Engine fragt damit an einer Stelle nach der Art des Antwortbereichs; `stepInput(q, i)` wie im Plan
    geht weiter).
  - `levelNoteSteps(level)` (für die Beschriftung „Buchstaben“/„Namen“ der Startkarte) befragt **eine** Aufgabe
    der Stufe als Probe, ohne Spielstand (`question(null, { notes: {}, round: [] })`). Bleibt so, mit zwei
    **Vorgaben für Schritt 3**: (1) Alle Aufgaben einer Stufe haben dieselbe Folge von Schrittarten – Test über
    alle Aufgaben jeder Stufe von „Noten lesen“ (`q.steps.map((_, i) => stepInput(q, i))` gleich, und
    `levelNoteSteps` passt dazu). (2) `question` kommt ohne `ctx.state` aus (kein Merkspruch nötig, kein Fehler).
  - Die Fokus-Regel (Fokus bleibt im Antwortbereich, wenn Knöpfe neu entstehen) gilt für Stufen mit
    Buchstaben-Eingabe und Schritten; Stufen mit `input: "choices"` bleiben wie bisher (Akzeptanz: bestehende
    Pakete unverändert). Eine Angleichung wäre eine eigene, kleine Aufgabe für alle Pakete, nicht Teil dieser Welle.
  - Korrekturen der Prüfung: Der Fokus bleibt auch **zur nächsten Aufgabe** im Antwortbereich (dort entstehen die
    Knöpfe ebenfalls neu; `keepFocus`), und `#pPiano` nimmt den Fokus an (`tabindex="-1"` in `index.html` – eine
    Datei mehr als vorgesehen; zählt für den Cache in Schritt 7). Browser mit zwei Probe-Stufen (nicht im Repo)
    bei 420 und 320 px: 82 Prüfungen ohne Fehler; Vergleich alt/neu über 473 Zustände bestehender Stufen
    (Intervalle 3, Notenwerte 1, Noten lesen 1 und 7 mit Buchstaben und Klaviatur, Tonleitern) ohne Unterschied.
  - Für Schritt 6 (steht dort schon): `PICK` in `spiel.mjs` vergleicht Schritte noch mit `===` bzw. `level.check`
    und braucht für Noten-Schritte `checkStep`.

#### Schritt 1 – Spielstand und Gewichtung (parallel zu Schritt 0)
- Dateien: `src/store.js`, `src/adapt.js`, `test/store.test.js`, `test/adapt.test.js`.
- Inhalt: `MIGRATION_NOTEN`, `RENAMED_NOTEN`, `DRAN_NOTEN`, `migrateNoten(s)` nach Abschnitt 10 (als Funktion
  fertig und getestet, aber noch **nicht** in `migrateAll` und `fresh()` – das Paket hat noch die alten Nummern);
  `isUnlocked` mit dem Merker `offen`; `pickWeighted(items, keyOf, notes, prev, rand, heute)` reicht `heute` an
  `weight` (W-C4; ohne `heute` wie bisher).
- Akzeptanz: die fünf Zusagen aus Abschnitt 10 als Tests gegen einen Stummel des neuen Pakets (15 Stufen der
  Reihe nach, Hilfen in 1, 2, 4, 6, 7, 9, 11, 13); alle vorhandenen Tests grün.

#### Schritt 2 – Paket-Gerüst und Umnummerierung (nach 0 und 1; allein)
- Dateien: `src/packs/noten.js`, neu `src/packs/noten-lage.js` (Rechenkern, in diesem Schritt fertig),
  `src/packs/noten-hilfen.js` und `src/packs/noten-demo.js` (Gerüste mit den endgültigen Namen der Exporte:
  `merkleiste`, `namensleiste`, `vorzeichenRegel`, `lageDemo`, `zaehlDemo`, `vorzeichenDemo`, `boards`; sie liefern
  schon gültige, schlichte Ausgaben), `src/packs/intervalle.js`,
  `tonleitern.js`, `akkorde.js` (nur `VORAUSSETZUNGEN`), `src/klasse.js` (nur die Tabelle und ihr Kommentar),
  `src/store.js` (nur: `migrateNoten` in `migrateAll`, Marker in `fresh()`, Marker in `migrateV1` entfernen),
  `sw.js` (nur die drei neuen Dateien in `PRECACHE`), `css/style.css` (nur drei leere, beschriftete Abschnitte am
  Ende: „Noten lesen: Schritte“, „Noten lesen: Hilfen“, „Noten lesen: Vorführung“, mit Leerzeilen getrennt), alle
  Tests mit Stufen-IDs von „Noten lesen“ (`test/repeat.test.js`, `repeat.sim.test.js`, `store.test.js`,
  `klasse.test.js`, `engine.test.js`, `views/home.test.js`, `views/practice.test.js`, `views/stats.test.js`,
  `packs/*.test.js`).
- Inhalt: die 15 Stufen aus Abschnitt 2 mit Vorräten, Titeln, Untertiteln, Hinweisen, `acc` (11–15), `helps` mit
  `helpsTitle`/`helpText`/`helpTable` aus dem Gerüst (1, 2, 4, 6, 7, 9, 11, 13), `demo` aus dem Gerüst,
  `VORAUSSETZUNGEN` (Abschnitt 7), Kanten der anderen Pakete, `noten: 15` in `klasse.js`, `HEAT_NOTES` und
  `BLITZ_POOL` mit benannten Vorräten (Inhalt von `HEAT_NOTES.acc` schon 16 Noten), `pickWeighted` mit `ctx.heute`.
  Dazu der gemeinsame Rechenkern `noten-lage.js`, den `noten.js`, die Hilfen und die Vorführungen einbinden (eine
  eigene Datei, damit kein Kreis zwischen `noten.js` und `noten-demo.js` entsteht) und den die Schritte 3 bis 5
  nur benutzen: `lage(n, clef)` (Art und Nummer aus `staffPos`), `bezug(n, clef)` (nächste äußere Linie und die
  Noten von dort bis n), `stammton(n)`, `displayName`, `lageText`, `spruchId` (aus `noten.js` dorthin verschoben,
  `noten.js` reicht sie weiter), die Namen der Schritte als Konstanten (`SCHRITTE.lage = ["1 · Lage", "2 · Name"]`
  usw.). Alle Stufen in diesem
  Schritt noch **einschrittig** (die Stufen mit Hilfen warten schon auf „Nächste Aufgabe“).
- Tests: Anzahl und Inhalt jedes Vorrats (Abschnitt 2, jede Note mit ihrer Lage), Stufe 4/9 = Stufe 5/10 ohne
  Stufe 3/8, Stufe 15 = 5 + 10 + 12 + 14, keine Note doppelt; Tabelle der Kanten als Ganzes, kein Kreis, jedes
  Ziel ohne Hilfen; `boxIds` 30 Stufen; alte Stände durch `load` (mit dem echten Paket) – Zusagen 1 bis 5 aus
  Abschnitt 10 noch einmal gegen `PACKS`; Jahrgang 5 öffnet alle 15; PRECACHE-Test.
- Akzeptanz: `npm test` grün; Browser: jede der 15 Stufen startet und läuft eine Runde, Hilfen gehen auf, alter
  Spielstand (alle acht Stufen geschafft; nur 1 und 2 geschafft; 2 geschafft und 3 offen) wird richtig umgestellt,
  „Heute“ und Statistik zeigen die neuen Stufen; andere Pakete unverändert.
- **Umgesetzt und geprüft (26.11.2026).** Wie geplant (e352518, 119317f, adb7b3f; Korrekturen der Prüfung 7333fb2,
  6d88ac2); 589 Tests grün. Mit `node` nachgerechnet: Vorräte Note für Note mit Oktave und Lage in beiden Schlüsseln
  (Stufe 13/14: fis 4. Linie, cis 2. Zwischenraum, gis 4. Zwischenraum, dis 3. Linie, B 2. Linie, es
  3. Zwischenraum, as 5. Linie, des 3. Linie), Bezugston der Stufen 4/9 = äußere Linie (E/F bzw. G/A), Kanten aller
  54 Stufen wie Abschnitt 7 und ohne Kreis, jedes Ziel ohne Hilfen, `noten: 15` in allen Jahrgängen. Browser
  (320 dunkel, 420 hell): alle 15 Stufen je eine Runde, Hilfen auf, „Nächste Aufgabe“ einmal, kein Überlauf, keine
  Konsolenfehler; alle 16 Vorzeichen-Noten im Bild geprüft (Zeichen auf der Höhe des Kopfs, Bassschlüssel nach
  Bravura); drei alte Stände richtig umgestellt (alle acht geschafft; nur 1 und 2; 2 geschafft und 3 offen).
  - Entscheidungen der Prüfung zu dem, was der Plan offen ließ – alle bleiben so:
    - Untertitel bis Schritt 3 nur „· mit Hilfen“; **Schritt 3** setzt „· zwei Schritte · mit Hilfen“ (Abschnitt 2).
    - `needs` steht nur, wo die Voreinstellung etwas anderes ergäbe (6, 7, 8 leer); `needsOf` liefert genau die
      Tabelle aus Abschnitt 7 (Test über alle 54 Stufen). `skill` nur an Zielen.
    - Der Vergleich „Dieselbe Linie wie im Violinschlüssel …“ steht schon jetzt in `legendHtml` der Bass-Tafel
      (`LEGEND_NOTE`, `BASS_VERGLEICH`), damit er zwischen Schritt 2 und 5 nicht fehlt; Schritt 5 lässt ihn dort.
    - `boards` liefert im Gerüst nur die zwei Tafeln „Merkhilfen“ (keine leeren Tafeln); Schritt 5 ergänzt.
  - Korrekturen der Prüfung: Zusage 2 und 3 mit dem echten Paket über alle Zustände (Marke und `unlockAll`
    unabhängig vom Fortschritt, alle 2⁸ Kasten-Teilmengen); der Satz unter der Bass-Tafel über die ganze Breite.
  - Geänderte Erwartungen in vorhandenen Tests: jede durch die neue Nummerierung bzw. den neuen Aufbau begründet
    (alt → neu nach `RENAMED_NOTEN`; Stufen mit Hilfen warten; vor Stufe 12 steht jetzt 11 mit Hilfen; Intervalle 4
    und Tonleitern 5 brauchen dazu `noten-14`; „ohne Liste“ speichert `load` einmal wegen „noten-neu“). Der
    J-C3-Test (geschütztes Leerzeichen vor ♯/♭) prüft die Regel an einer Stufe mit dem alten Titel, weil kein
    Titel mehr ♯ oder ♭ trägt.
  - **Vorgaben für die nächsten Schritte:**
    - Schritt 3: die Ausnahme in `test/repeat.test.js` („stepNeeds hat so viele Einträge wie die Stufe Schritte“,
      `noten-4`, `-9`, `-11`, `-13`) **entfernen**, sobald die Stufen zwei Schritte haben. Bis dahin findet
      `gapsOf` in Stufe 4 und 9 kein Fehlermuster (Schritt 1 hat dort keine Grundlage) – nur Zwischenstand.
    - Schritt 3/5: Die Engine ruft `level.demo(q)` ohne Spielstand (`engine.js`). `lageDemo(n, clef, state)`
      braucht den gewählten Merkspruch: Schritt 3 legt ihn in die Aufgabe (z. B. `q.spruch` aus `teileZu`), oder
      der Koordinator gibt `engine.js` für den zweiten Parameter frei.
    - Schritt 3/7: Startkarte bei 320 px – „Runde starten“ endet in Stufe 4 bei 680 px, 9 bei 703, 11 bei 776,
      12 bei 734 (Stufe 12 = alt 7, unverändert); ein `keysHint` darf das nicht verlängern, Schritt 7 misst mit
      `ueberlauf.mjs`.
    - Schritt 6: Statistik „Vorzeichen (Stufe 7)“ → zwei Listen; die Zeile der Stufe 3 bzw. 8 zeigt nach der
      Umstellung „zuletzt geübt am …“ neben „noch nicht gespielt“ (Kasten-Eintrag aus dem Paar 1 + 2 bzw. 4 + 5) –
      Wortlaut prüfen; `ueberlauf.mjs`, `uhr40.mjs`, `pruefung.mjs` haben bis dahin alte IDs (nicht laufen lassen).
    - Für Sandra (klein, nicht dringend): Der übernommene Hinweis der Stufe 5 beginnt mit „Jetzt kommen Noten über
      und unter der Zeile dazu.“ – die kommen jetzt schon in Stufe 4.

#### Schritt 3 – Zweischrittige Aufgaben und Rückmeldungen (parallel zu 4, 5, 6)
- Dateien: `src/packs/noten.js` (Aufgaben, Texte), `test/packs/noten.test.js`, `css/style.css` nur Abschnitt
  „Noten lesen: Schritte“. Nicht: `noten-lage.js`, `noten-hilfen.js`, `noten-demo.js` (fehlt im Rechenkern etwas,
  meldet der Agent es dem Koordinator, statt die Datei zu ändern).
- Inhalt: Abschnitt 6 „Die Schritte je Stufe“: `steps`, `ok`/`bad`, `display`, `reveal`, `revealParts` (markiertes
  Wort bleibt), `partial`, `twoSteps`, `keysHint` für 1, 2, 4, 6, 7, 9, 11, 13; Auflösung der einschrittigen
  Stufen mit Zählweg außerhalb der Zeile.
- Tests (über **alle** Aufgaben jeder Stufe, nicht Stichproben): Schritt 1 und 2 eindeutig; jeder Knopf der
  Leisten 1.–5. bzw. 1.–4. ist bei genau einer Note richtig; kein Text nach Schritt 1 enthält den Namen aus
  Schritt 2 (auch nicht im Merkspruch: nach Schritt 1 wird kein Spruch gezeigt); Bezugston = `bezug`; Zählweg
  lückenlos im Alphabet; Stammton und Name passen zu `gName`; „aus H wird B“, „aus E wird Es“, „aus A wird As“;
  `okWaits` falsch für 3, 5, 8, 10, 12, 14, 15 (laufen nach „richtig“ weiter); Wortliste (`texte.test.js`); ein
  eigener Merkspruch mit „<b>“ erscheint nur als Text.
- Akzeptanz: Browser 420 und 320 px, hell und dunkel: in jeder der acht Stufen eine Aufgabe ganz richtig, eine mit
  Schritt 1 daneben (danach Teilerfolg), eine mit Schritt 2 daneben; mit Klaviatur, mit Tastatur (Ziffer, dann
  Buchstabe; „fis“ + Enter), keine Konsolenfehler.
- **Umgesetzt und geprüft (26.11.2026).** Wie geplant (a19cbd0, bf486b1, 16cb015, 46aaa52, Zusammenführung ce53adf;
  Korrektur der Prüfung e68d6db, siehe Schritt 4); 620 Tests grün. Mit `node` über alle Aufgaben der acht Stufen
  nachgelesen (Fragen, Knöpfe, Antworten, Texte nach Schritt 1, `display`, `partial`, `reveal`, Beschriftung der
  Auflösung): Lage und Name jeder Note, Bezugston (Violinschlüssel E bzw. F, Bassschlüssel G bzw. A), Zählwege
  („E – D – C“, „F – G – A“, „G – F – E“, „A – H – C“), Stammton und Name mit Vorzeichen (B, Es, As, Des; „aus H
  wird B“), Oktaven („großes G“, „c'“) stimmen; kein Text nach Schritt 1 nennt die Antwort von Schritt 2.
  Fehlermuster wie Abschnitt 8 (4/9 Schritt 2 → Stufe 3/8, 11 Schritt 1 → 5, 13 → 10 bzw. 12; sonst keines).
  Browser (420 hell, 320 dunkel) in allen acht Stufen: ganz richtig, Schritt 1 daneben (Teilerfolg), Schritt 2
  daneben; Klick, Tastatur (Ziffer bzw. Buchstabe, „fis“ + Enter), Klaviatur; „Vorführen“ nach der Antwort bis zum
  Ergebnis ohne `NaN`; kein Überlauf, keine Konsolenfehler; eigener Merkspruch mit 76 Zeichen und „<“.
  - Abweichungen vom Plan, in der Prüfung entschieden – bleiben so:
    - **Kürzere Hinweise der Startkarte** (damit die Karte mit „Beide Schritte müssen stimmen.“ bei 320 px nicht
      länger wird als vor Schritt 3; gemessen: „Runde starten“ endet in Stufe 4 bei 680 px, 9 bei 680, 11 bei 753,
      13 bei 614 – mit dem Tipp „Grundlagen wiederholen“ eines leeren Spielstands, also nicht bei allen im ersten
      Bildschirm von 640 px; Schritt 7 misst mit `ueberlauf.mjs`). Stufe 4/9: „Nimm die nächste Linie als Bezugston
      und zähle weiter.“ statt „… der Zeile … von dort weiter: Jede Stelle ist ein Notenname weiter.“ – der
      entfallene Satz steht wörtlich im Satz der Hilfen. Stufe 9: „das E auf einer darunter“. Stufe 13: „Lies erst
      den Stammton, dann das Zeichen.“ (ohne „im Bassschlüssel“; Stufe 14 behält den Wortlaut des Plans). Stufe 11:
      der Satz „Tippe den ganzen Namen an …“ steht dort im Tastatur-Hinweis (`keysHint`), in Stufe 12 im Hinweis.
      Stufe 5: „Alle Noten von c' bis a'' gemischt, jetzt ohne Hilfen. …“ statt „Jetzt kommen Noten über und unter
      der Zeile dazu.“ (die kommen seit Welle 12 schon in Stufe 4; Vorgabe aus Schritt 2). Musikalisch und
      didaktisch in Ordnung: nichts Falsches, nichts Nötiges fehlt.
    - `keysHint` nur in 1, 2, 6, 7, 11, 13; die Stufen 4 und 9 haben zwei Buchstaben-Schritte und behalten den
      üblichen Hinweis „C D E … H“.
    - Nach der Antwort zeigt die Notenzeile beide Schritte (`q.revealSvg`: Linie bzw. Zwischenraum bzw. Bezugslinie
      violett, darunter „4. Linie · Durch → D“; ein Wort des Spruchs über 12 Zeichen entfällt dort, es bleibt der
      Name). Steht nicht im Plan, passt zum Baukasten (Farben nur `--step1…`/`--step2…`).
    - `q.spruch` ist der ganze gültige Merkspruch als reiner Text (nur bei Noten in der Zeile ohne Vorzeichen);
      `lageDemo(q)` liest `q.note`, `q.clef`, `q.spruch` – `engine.js` blieb unverändert.
  - Klein, offen (C): Die Beschriftung der Auflösung ist bei 320 px klein (14 px im Bild von 340 px Breite, auf dem
    Handy etwa 11 px), in Stufe 4/9 am kleinsten („unterste Linie G · G – F – E“); lesbar, in Schritt 7 mit ansehen.

#### Schritt 4 – Hilfen (parallel zu 3, 5, 6)
- Dateien: `src/packs/noten-hilfen.js`, neu `test/packs/noten-hilfen.test.js`, `css/style.css` nur Abschnitt
  „Noten lesen: Hilfen“.
- Inhalt: Abschnitt 3 (Merkleiste, Namensleiste, Vorzeichen-Regel mit einer Oktave Klaviatur).
- Tests: Merkleiste hat je Stufe genau so viele Zeilen wie der Spruch Wörter (5 bzw. 4), oben die höchste Stelle;
  jedes Wort an seiner Stelle beginnt mit dem Namen der Note dieser Stelle (gegen `staffPos`, beide Schlüssel,
  jeder Vorschlag und ein eigener Spruch); Zeile des Schlüssels nur bei den Linien (2. bzw. 4. Linie); keine Hilfe
  enthält eine Hervorhebung oder hängt von der Aufgabe ab (gleiches HTML für alle Aufgaben der Stufe); eigener
  Spruch mit HTML-Zeichen wird maskiert; Regel-Tabelle nennt Es, As, B.
- Akzeptanz: Browser 320 und 420 px, hell und dunkel: Hilfen aller acht Stufen auf und zu, ein eigener Spruch mit
  80 Zeichen bricht um und läuft nicht über; Schriftgrößen wie in den Hilfen der Notenwerte; Farben nur aus Tokens
  (`css.test.js`).
- **Umgesetzt und geprüft (26.11.2026).** Wie geplant (6fd8d84, 682376a, b47a566; Korrektur der Prüfung e68d6db).
  Merkleiste (oben die höchste Stelle, Lage violett, Anfangsbuchstabe grün und fett in jeder Zeile gleich, Zeile
  des Schlüssels nur bei den Linien: Violinschlüssel 2. Linie g', Bassschlüssel 4. Linie f), Namensleiste
  „C D E F G A H C“ mit „← tiefer / höher →“ und der Zeile „Linien von unten: <Spruch>“, Vorzeichen-Regel im
  Wortlaut des Plans (auf Handys zweizeilig je Zeichen) mit einer Oktave Klaviatur ohne Markierung: am Bild geprüft
  bei 420 hell und 320 dunkel, vor und nach der Antwort gleich, gewählter und eigener Spruch (76 Zeichen, mit „<“
  und „&“: als Text, bricht um, kein Überlauf). „Vorführen“ ist vor der Antwort gesperrt („nach deiner Antwort“).
  - **Korrektur der Prüfung (A):** Nach dem Zusammenführen mit Schritt 5 trafen zwei Regeln der Vorführung die
    Hilfen, weil beide Schritte dieselben Klassennamen gewählt hatten: `.nl-namen td { min-width: 4em }` (Tabelle
    der 21 Namen) machte die Namensleiste der Stufen 4 und 9 443 px breit – waagrechter Überlauf bei 320 und
    420 px –, `.nl-name` (16 px, fett) vergrößerte die dritte Spalte der Vorzeichen-Regel. Die Hilfen heißen jetzt
    `nl-reihe`, `nl-endung`, `nl-regel-keys`; ein Test liest den CSS-Abschnitt „Noten lesen: Vorführung“ und lässt
    dort keine Klasse der Hilfen zu.

#### Schritt 5 – Vorführungen, Lerntafeln, Reiter „Tonhöhen“ (parallel zu 3, 4, 6)
- Dateien: `src/packs/noten-demo.js`, neu `test/packs/noten-demo.test.js`, `src/views/learn.js` und `index.html`
  (nur Kopf des Reiters „Tonhöhen“ und Platz der Schlüsselwahl, J-C7), `test/views/learn.test.js`,
  `css/style.css` nur Abschnitt „Noten lesen: Vorführung“. `noten.js` nennt die Tafeln schon über `boards` aus
  dem Gerüst; Reihenfolge und Titel der Tafeln stehen in `noten-demo.js`.
- Inhalt: Abschnitte 4 und 5.
- Tests: Bilderfolge jeder Vorführung für **jede** Note ihrer Stufen (Anzahl ≤ 5, Schritte 0 → 1 → 2 → Ergebnis,
  Marken in der Farbe ihres Schritts, Ergebnis-Titel = `displayName`, Töne = die Noten des Bilds); Zählweg der
  `zaehlDemo` lückenlos von der Bezugsnote zur Note; Lerntafel-Beispiele gegen `staffPos`; Tafeln je Schlüssel;
  `data-nl-board`; eigener Spruch maskiert.
- Akzeptanz: Browser: alle Lerntafel-Vorführungen in beiden Schlüsseln bis zum letzten Bild, „Vorführen“ in je
  einer Aufgabe der acht Stufen (nach der Antwort, „Nächste Aufgabe“ nur einmal), Knöpfe und Bildzähler bei
  320 px in einer Zeile, Reiterwechsel hält die Vorführung an.
- **Umgesetzt und geprüft (26.11.2026, Prüfung B).** Wie geplant (56c51c2, 42dd69e; `q.spruch` über 46aaa52;
  Korrektur der Prüfung cef3853). Mit `node` nachgerechnet: alle Lerntafel-Beispiele und je eine Aufgabe der acht
  Stufen gegen `staffPos` (g' 2. Linie, c'' 3. Zwischenraum, f 4. Linie, c 2. Zwischenraum; Zählwege G – A – H,
  E – D – C, F – G – A bzw. F – E – D, G – F – E, A – H – C; fis'/b' und fis/B mit Stammton F bzw. H), Töne in jedem
  Zähl-Bild und im Ergebnis. Im Bild angesehen (420 hell, 320 dunkel): alle 14 Lerntafel-Vorführungen Bild für Bild
  und „Vorführen“ in den Stufen 1, 4, 6, 9, 11, 13 – Bassschlüssel nach Bravura (Kopf auf der F-Linie, Punkte darüber
  und darunter), Rahmen um das Vorzeichen auf der Höhe des Kopfs, Klaviatur (B = schwarze Taste zwischen A und H, As
  zwischen G und A), unter 600 px die Reihenfolge Marken · Knöpfe · Notenzeile · Spruch bzw. Klaviatur · Satz (jedes
  Teil der Bühne hat ein `order`). Eigener Merkspruch („Eine Gans Hat Drei Federn<i>&“): erscheint nach der Wahl
  sofort in der Tafel (neu aufgesetzt, Bild 1) und in „Vorführen“ der Stufe 1, als Text maskiert; ein Spruch mit
  falschen Anfangsbuchstaben gilt nicht (Voreinstellung). Reiterwechsel hält die Vorführung an.
  - Korrektur der Prüfung (J-C7, cef3853): Die Schlüsselwahl stand **nicht** in allen Reitern an derselben Stelle
    (420 px: in „Tonhöhen“ unter der Aufforderung bei 16/145, sonst rechts oben bei 170/76; die Leiste der Reiter
    sprang zwischen 193, 173 und 129 px). Jetzt: Überschrift · Leiste · im Inhalt des Reiters zuerst die
    Schlüsselwahl, darunter (nur „Tonhöhen“) „Tippe auf die Notenzeile“ direkt über der Notenzeile. Gemessen bei
    320, 420 und 800 px: Leiste immer bei 129, Schlüsselwahl immer bei 199. Test in `test/views/learn.test.js`.
    Dazu die Ziffern der Linien/Zwischenräume in „So liest du eine Note“ 11,5 statt 10 (bei 320 px vorher rund 8 px).
  - Befund aus dem Zusammenführen (A, von Prüfung A in e68d6db behoben, hier nichts geändert): Schritt 4 und 5
    benutzten dieselben Klassennamen (`nl-namen`, `nl-name`, `nl-keys`); `.nl-namen td { min-width: 4em }` der Tafel
    „Alle 21 Namen“ traf die Namensleiste der Stufen 4 und 9 (`ueberlauf.mjs` auf ce53adf: 35 Treffer bei 320 px,
    25 bei 420 px, alle dort). Die Klassen gehören jetzt der Vorführung, die Hilfen heißen anders.
  - Entscheidungen der Prüfung zu dem, was der Plan offen ließ – alle bleiben so:
    - Beispiel-Knöpfe nennen, was das Beispiel zeigt („2. Linie“, „vom Schlüssel“, „unter der Zeile“, „mit ♯“), nie
      den Notennamen – wie die Knöpfe der anderen Pakete („Viertelnote“, „G-Dur“). Die Lage steht damit schon auf
      dem Knopf; in einer Lerntafel (vorgemachtes Beispiel, keine Aufgabe) ist das in Ordnung.
    - Klaviatur der Vorzeichen-Vorführung: Stammton violett (bleibt bis zum Ergebnis stehen), Note mit Vorzeichen
      grün – die Farben der beiden Schritte, wie in Abschnitt 4 beschrieben.
    - Satz zum Schlüsselton (nur Lerntafel „vom Schlüssel“): „Der Kringel des Schlüssels umschließt die G-Linie:
      das G (g').“ bzw. „Die zwei Punkte des Schlüssels umschließen die F-Linie: das F (f).“; Marke „Schlüssel:
      G-Linie“. In den Stufen 4 und 9 ist der Bezugston immer die äußere Linie (Entscheidung 2 a; Test über alle
      Aufgaben).
    - Die Vorführung liest den Merkspruch als Text aus `q.spruch` (die Engine ruft `level.demo(q)` ohne Spielstand);
      die Lerntafel aus dem Spielstand. `spruch: true` an der Tafel: nur sie wird nach einer neuen Wahl neu aufgesetzt.
  - Klein, nicht geändert (C): „Die unterste Linie ist das G (großes G).“ nennt den Namen doppelt (`displayName`
    der großen Oktave, `noten-lage.js`).

#### Schritt 6 – Statistik, Notenkarte, Browser-Skripte (parallel zu 3, 4, 5)
- Dateien: `src/views/stats.js`, `test/views/stats.test.js`, `docs/screens/ueberlauf.mjs`, `pruefung.mjs`,
  `uhr40.mjs`, `screenshots.mjs`, `spiel.mjs`.
- Inhalt: Abschnitt 11 (zwei Listen der Vorzeichen-Noten); in den Skripten alle Stufen-IDs von „Noten lesen“ nach
  `RENAMED_NOTEN`, Spielstände der Skripte mit den neuen Stufen (erfundene Zahlen wie bisher, nur zur
  Darstellung), `START_CARDS` mit `noten-12` statt `noten-7`, dazu `noten-4` und `noten-13`; `spiel.mjs` kann
  einen Schritt mit Noteneingabe beantworten (Buchstaben, Namensraster, Klaviatur); `pruefung.mjs` leitet die
  Stufen von „Noten lesen“ aus dem Paket ab (LESSONS: Abdeckung aus den Listen im Code), Ausgabe nach
  `/tmp/notenheld-pruefung-w12/`.
- Akzeptanz: `npm test` grün; `node docs/screens/ueberlauf.mjs --selftest` in Ordnung (der volle Lauf folgt in
  Schritt 7).
- **Umgesetzt und geprüft (26.11.2026, Prüfung B).** Wie geplant (a532521, d279388, 374f798; Korrektur der Prüfung
  b23b095). Statistik im Bild (320 dunkel, 420 hell): zwei Listen
  „Vorzeichen im Violinschlüssel“ / „Vorzeichen im Bassschlüssel“ mit je acht Noten, Stufe 3 und 8 nach der
  Umstellung mit Kästchen, „zuletzt geübt am …“ und „noch keine eigene Runde“.
  - Zusage „noch keine eigene Runde“ mit dem Code abgeglichen – sie hält über alle Zustände: Der Text erscheint genau
    bei `played === 0` und einem Eintrag im Kasten. `played` zählt nur `recordRound` (normale Runde der Stufe);
    `recordMixedRound` („Wiederholen“, „Grundlagen wiederholen“) schreibt nichts nach `state.levels` (Test seit
    Welle 11); auch v1-Stände tragen `played`; der Merker `offen` hat `played: 0`. Einträge im Kasten ohne eigene
    Runde entstehen nur aus dem Paar bei der Umstellung. Test über alle Kombinationen von Eintrag, Kasten und Tag.
    Unverändert seit Welle 11 (C): Eine Stufe ohne Kasten-Eintrag, aus der nur in „Grundlagen wiederholen“ Aufgaben
    kamen, heißt weiter „noch nicht gespielt“ – gemeint ist die Runde der Stufe.
  - Skripte: Stufen „früherer Bedeutung“ über `RENAMED_NOTEN[…]` mit Prüfung der Eigenschaft (ohne Hilfen, im Kasten,
    Namensraster; Abbruch, wenn sie nicht stimmt), Stufen, Spielstände und Grundlagen aus `PACKS`/`needsOf`. Fest
    bleiben die drei Startkarten `noten-4`, `-12`, `-13` (so im Plan) und die erfundenen Zahlen in `screenshots.mjs`
    (dort gegen `PACKS` geprüft). Korrektur: `openAll` in `ueberlauf.mjs` liest erst den Stand, klickt nur bei „aus“
    und prüft danach (LESSONS: Umschalter nie blind klicken).
  - Browser auf dem zusammengeführten Stand mit den Korrekturen beider Prüfungen (Prüfung B + Prüfung A bis 414e2bc,
    Port 8181): Selbsttest in Ordnung; `ueberlauf.mjs` 320 px (dunkel) und 420 px (hell) je **0 Treffer, 0
    Konsolenfehler**, Ende mit Code 0 – damit ist auch `PICK` mit `checkStep` an den echten zweischrittigen Stufen
    gelaufen (jede Stufe abwechselnd richtig und daneben). Auf ce53adf allein: Code 1 (nur die Namensleiste, siehe
    Schritt 5). `uhr40.mjs`: Kuala Lumpur und Berlin wie erwartet, je 119 Prüfungen (Runden an den Tagen 1, 4, 5, 8,
    11, 27; Noten lesen 5 Fach 5, Notenwerte 5 Fach 4, Intervalle 2 Fach 5).
  - Startkarten bei 320 × 640 (erster Bildschirm bis 580 px; oberer Rand erster Knopf / „Runde starten“), mit
    Empfehlung: Noten lesen 4 568/638, **Noten lesen 12 622/692**, Noten lesen 13 502/572; ohne Empfehlung 501, 575,
    454. Stufe 12 beginnt mit Empfehlung nicht im ersten Bildschirm (wie Tonleitern 10 mit 641); kürzer wird die
    Karte nur über den Hinweis der Stufe in `noten.js` → Frage an Sandra bzw. Schritt 7.

#### Schritt 7 – Zusammenführen, Doku, Cache, Bildschirmfotos (zuletzt, allein)
- Zusammenführen der Arbeitsbäume 3 bis 6 (Konflikte nur in den vereinbarten Abschnitten zu erwarten), `npm test`.
- Doku: `docs/ARCHITEKTUR.md` (Paket „Noten lesen“ mit 15 Stufen, Schritt mit Noteneingabe, `keysHint`, Merker
  `offen`, `migrateNoten` und die Regel W-C6, Baukasten-Abschnitt „Noten lesen (Welle 12)“, Verzeichnis mit den
  drei neuen Dateien), `docs/KONZEPT.md` („Die acht Stufen …“ → 15 Stufen, „ab Stufe 7“ → „ab Stufe 11“),
  `README.md`, `CLAUDE.md` (Stand Welle 12; in „Feste Entscheidungen“ nur die Stufennummer „ab Stufe 7“ → „ab
  Stufe 11“), dieser Plan („Umgesetzt“, Zahlen nachgerechnet), `LESSONS.md` über den Rückblick (step-retro).
- `sw.js`: `CACHE = "notenheld-v0.2.0-15"`; PRECACHE-Test grün (drei neue Dateien).
- Browser (Server läuft): `node docs/screens/ueberlauf.mjs` bei 320 px (dunkel) und 420 px (hell), je 0 Treffer
  und 0 Konsolenfehler, Zeitlimit 25 Minuten, im Hintergrund (LESSONS); `uhr40.mjs` Kuala Lumpur und Berlin wie
  erwartet; `pruefung.mjs` (alle Ansichten, 420 hell und 320 dunkel) nach `/tmp/notenheld-pruefung-w12/` für die
  Prüfung aus drei Perspektiven; `screenshots.mjs` für die README-Bilder.
- Danach wie in Welle 10 und 11: Prüfung aus drei Perspektiven (Lehrkraft, Jugendliche, Wissenschaft) über jede
  Stufe, Hilfe, Vorführung und Lerntafel des Pakets, Korrektur, Nachprüfung. Push und Deploy nur mit Sandras Ja.
- **Umgesetzt (26.11.2026).** Zusammengeführt war schon vor diesem Schritt (5f81594, 621 Tests grün). Commits:
  a0726bd („das große G“), 69a7d65 (Hinweis Stufe 12), fa61a45 (Cache), 9b92ef3 (ARCHITEKTUR), KONZEPT, README,
  CLAUDE.md, README-Bilder, dieser Eintrag. 621 Tests grün.
  - Entscheidungen des Koordinators, umgesetzt:
    - **Startkarte „Noten lesen 12“** (Vorzeichen im Violinschlüssel ohne Hilfen): Bei 320 × 640 mit Empfehlung begann
      der erste Knopf bei 622 px (Grenze 580), jetzt bei **576 px** („Runde starten“ 692 → 646; ohne Empfehlung 528;
      420 px 586 → 563). Wie Sandras Entscheidung Welle 11, 20 („leicht kürzen“) bei Intervalle 3 und Tonleitern 12:
      „♯ erhöht um einen Halbton, „-is“: aus F wird Fis, ebenso Cis, Gis, Dis. / ♭ erniedrigt um einen Halbton: aus D
      wird Des, aus E wird Es, aus A wird As, aus H wird B. Tippe den ganzen Namen an oder schreib ihn.“ Entfallen
      sind nur „und hängt … an“ und das Beispiel „z. B. „fis“ und Enter“ (steht auf derselben Karte im
      Tastatur-Hinweis „Namen tippen, z. B. fis es b, dann Enter“); alle acht Namen des Vorrats, „-is“ und „aus H
      wird B“ bleiben (Test aus Welle 10 unverändert grün). Stufe 11 unverändert. `ueberlauf.mjs` prüft `noten-12`
      jetzt in `FIRST_SCREEN_320`. Kandidaten wurden Zeile für Zeile im Browser gemessen (16 px, 254 px Textbreite,
      23,2 px je Zeile: zwei Zeilen weniger waren nötig).
    - **„Die unterste Linie ist das G (großes G).“** (C-Befund Prüfung B): neu `dasName(n)` in `noten-lage.js`
      („das große G“, sonst „das E (e')“), benutzt im Satz zum Bezugston der Vorführung (`bezugSatz`). Alle Sätze
      der Vorführungen und Lerntafeln mit `node` durchgesehen: nur dieser Satz war betroffen. „G (großes G)“ als
      Name mit Oktave in Titel, Rückmeldung, `display` und Auflösung bleibt (Entscheidung Welle 10, B3).
  - Doku: ARCHITEKTUR (drei neue Module, Felder `keysHint`, `helpTable` als Funktion, `q.steps[i].note`, `q.spruch`,
    Baukasten „Noten lesen (Welle 12)“, Engine `stepInput`/`checkStep`/`levelNoteSteps`/`keepFocus`, `pickWeighted`
    mit `heute`, zwei Listen der Vorzeichen-Noten, Jahrgang 5 „Noten lesen 15“, `migrateNoten` mit W-C6, Merker
    `offen` und den alten Lehrkraft-Links wie Abschnitt 9, Beispiele mit neuen IDs, 54 Stufen), KONZEPT (15 Stufen,
    „ab Stufe 11“), README (Stufenliste, Stand, Cache, Tastatur 1–5 für die Lage), CLAUDE.md (Stand Welle 12, Welle
    11 auf `main` bcd6e85, Entscheidungen vom 26.11.2026, „ab Stufe 11“). Jede Angabe am Code nachgelesen.
  - Browser (Port 8191): Selbsttest in Ordnung; `ueberlauf.mjs` 320 px (dunkel) und 420 px (hell) je **0 Treffer
    (0 Überlappung), 0 Konsolenfehler**, Code 0 (im Hintergrund, Zeitlimit 25 Minuten);
    `uhr40.mjs` Kuala Lumpur und Berlin wie erwartet (Runden an den Tagen 1, 4, 5, 8, 11, 27; je 119 Prüfungen,
    Code 0); `pruefung.mjs` 586 Bilder (291 Ansichten × 2) und 240 Teilbilder in `/tmp/notenheld-pruefung-w12/`
    mit `index.md`, Code 0; `screenshots.mjs` README-Bilder neu (acht von zehn Bildern geändert, Blitz gleich).
  - Startkarten bei 320 × 640 mit Empfehlung (oberer Rand erster Knopf / „Runde starten“): Noten lesen 4 568/638,
    12 576/646, 13 502/572; Tonleitern 10 bleibt bei 641 (wie entschieden).
- **Geprüft (26.11.2026, Fable): bestanden ohne Korrektur am Code.** 621 Tests grün. Am Code nachgelesen bzw. mit
  `node` gerechnet: 15 Stufen (Hilfen 1, 2, 4, 6, 7, 9, 11, 13), 54 Stufen in fünf Paketen (15 + 10 + 10 + 13 + 6),
  Vorräte 5/4/9/4/13 je Schlüssel, Vorzeichen 8 + 8, „Alles gemischt“ 42; Tabellen `RENAMED_NOTEN`, `BOX_NOTEN`,
  `PAARE_NOTEN`, `DRAN_NOTEN`, Reihenfolge in `migrateAll`, fünf Marker im frischen Stand; Cache
  `notenheld-v0.2.0-15` in `sw.js`; alle genannten Commits vorhanden, bcd6e85 ist `main` und Vorfahr des Zweigs.
  Zusagen: „Sterne und Freischaltung bleiben“ (README) und „bleiben vollständig“ (ARCHITEKTUR) sind durch
  `test/noten-umstellung.test.js` (Zusagen 1 und 2 über alle 3⁸ Stände) gedeckt; der Satz zu alten Lehrkraft-Links
  verspricht nichts über den Code hinaus (ein alter Link öffnet weniger, die Marke `klasseOffenBis` ist ein Maximum
  und sinkt nicht). Hinweis Stufe 12: alle acht Namen des Vorrats (Fis, Cis, Gis, Dis · Des, Es, As, B), musikalisch
  richtig; der Tastatur-Hinweis mit „fis es b … Enter“ steht bei der Eingabe „Namen“ auf der Karte (bei „Klaviatur“
  ist er ausgeblendet, dort wird nicht getippt). `dasName`: einziger Aufrufer ist `bezugSatz`; die acht Sätze der
  Stufen 4 und 9 und die sechs Beispiele der Lerntafel lauten „das E (e')“, „das F (f'')“, „das G (g')“, „das große
  G“, „das A (a)“, „das F (f)“ – Helmholtz richtig (große Oktave = `octave` 2). README-Bilder angesehen (Üben,
  Lernen, Start dunkel): zeigen den Stand der Welle. Nicht neu gemessen: die Pixelwerte der Startkarten und die
  Browser-Läufe (kein Eingriff in die Oberfläche).
  - Klein, nicht geändert (C): „♯ erhöht um einen Halbton, „-is“: …“ ist knapp (Telegrammstil); „(Endung „-is“)“
    wäre runder, kostet bei 320 px aber voraussichtlich eine Zeile (Abstand zur Grenze 4 px). Für die Prüfung aus
    drei Perspektiven vormerken.
  - Zum Nachtrag in Abschnitt 13: keiner der drei Punkte braucht jetzt eine Entscheidung von Sandra.
    Startkarte 11: lassen (wie Tonleitern 10; die Kürzung von Stufe 12 spart zwei Zeilen = 46 px, 641 → etwa 595,
    reicht also nicht bis 580 – dafür müsste Inhalt der Regel entfallen, die hier neu eingeführt wird).
    „Das war ein G (großes G)“: lassen (einheitliche Form „Name (Oktave)“ in Rückmeldung, Titel, Auflösung; Welle 10,
    B3); mit in die Prüfung aus drei Perspektiven. Alte Lehrkraft-Links: nur ein Hinweis – Welle 11 ist seit dem
    26.11.2026 live, verteilte Links mit eigener Auswahl für „Noten lesen“ sind kaum zu erwarten.

**Akzeptanz der Welle.** `npm test` grün; alle 15 Stufen je eine Runde bei 420 und 320 px, hell und dunkel; in den
acht Stufen mit Hilfen Hilfen auf/zu, beide Schritte, „Vorführen“ bis zum Ergebnis; Lerntafeln in beiden
Schlüsseln; alter Spielstand richtig umgestellt (Zusagen 1 bis 5); Runde „Wiederholen“ und „Grundlagen
wiederholen“ mit Stufen von „Noten lesen“; Intervalle 4, Tonleitern 3 und 5 nennen auf der Startkarte die
Vorzeichen im Bassschlüssel; kein waagrechter Überlauf, keine Konsolenfehler; andere Pakete in Aufgaben, Hilfen
und Vorführungen unverändert (nur ihre Kanten); Wortliste; Farben nur über Tokens.

**Entscheidungen des Feinplans (ohne Rückfrage, jeweils begründet oben).**
- 15 Stufen; je Schlüssel eine Festigungsstufe „Linien und Zwischenräume“ (wie Notenwerte 3) und eine eigene
  Stufe mit Hilfen für die Noten außerhalb der Zeile.
- Engine: ein Denkschritt darf die Noteneingabe der Stufe benutzen (Klaviatur und Tippen bleiben überall möglich).
- Merkleiste senkrecht in der Reihenfolge der Zeile; gezählt wird beim Bezugston mit Namen, nicht mit Zahlen.
- Hilfen ohne Markierung; die Klaviatur der Vorzeichen-Hilfe eine Oktave.
- Blitz unverändert; Notenkarte mit 16 Vorzeichen-Noten.
- Merker `offen` statt `requires`, damit die Stufen für neue Spielstände streng der Reihe nach öffnen.
- Alte Lehrkraft-Links mit eigener Auswahl für „Noten lesen“ werden mit den neuen Nummern gelesen (Abschnitt 9).
- Nicht in dieser Welle: Auflösungszeichen, Altschlüssel, Noten jenseits von c' bis a'' bzw. E bis c' (Fragen 4
  und 5), Teil-Stufen im Kasten (L-C5), Hörstufen.

### 13. Offen für Sandra (Welle 12)

**Nachtrag nach Schritt 7 (26.11.2026), klein, nicht dringend – gebaut ist jeweils der beschriebene Stand:**
- Startkarte „Noten lesen 11“ (Vorzeichen im Violinschlüssel, mit Hilfen): bei 320 × 640 mit Empfehlung beginnt der
  erste Knopf bei 641 px (Grenze 580), wie Tonleitern 10. Nicht gekürzt (nicht Teil des Auftrags; der Hinweis trägt
  den Satz zum Stammton und die ganze Regel). Kürzen wie bei Stufe 12, oder so lassen?
- „Das war ein G (großes G) – …“ und „G (großes G)“ in Titel und Auflösung: Name mit Oktave nach der Entscheidung
  Welle 10 (B3). Nur der Satz der Vorführung heißt jetzt „Die unterste Linie ist das große G.“ Soll die Rückmeldung
  ebenfalls „Das war ein großes G – …“ heißen?
- Alte Lehrkraft-Links mit eigener Auswahl für „Noten lesen“ (`dran=noten:n`, n < 8) öffnen nach dem Update weniger
  als gemeint (Abschnitt 9, hingenommen). Falls schon solche Links verteilt sind: neuen Link erzeugen.

**Entschieden (Sandra, 26.11.2026, 19:05 KL):** alle sieben Punkte mit der Voreinstellung –
1 a) Lage → Name; 2 a) Bezugston ist die äußere Linie der Zeile; 3 a) acht Noten in der Zeile
(fis, cis, gis, dis · B, es, as, des); 4 a) Auflösungszeichen ♮ nicht in dieser Welle; 5 a) Tonumfang bleibt
c'–a'' und E–c'; 6 a) im Karteikasten wandert nur das Paar Linien + Zwischenräume eines Schlüssels;
7 a) 15 Stufen.

Gebaut wird jeweils die **Voreinstellung**, solange Sandra nichts anderes entscheidet.

1. **Die zwei Denkschritte bei Linien und Zwischenräumen (Stufen 1, 2, 6, 7).** Deine Tabelle im KONZEPT nennt
   „Schlüssel → Bezugston (g' / f)“ und „Stufen zählen → Name“, als Hilfe aber die Merkleiste mit Merkspruch.
   - a) Schritt 1 „Auf welcher Linie liegt die Note?“ (1. bis 5., von unten), Schritt 2 der Name über den
     Merkspruch – so wie die Rückmeldung seit Welle 10. **(Voreinstellung)**
   - b) Wie im KONZEPT: Schritt 1 „Wo liegt die Note vom Bezugston g' (bzw. f) aus – tiefer, genau darauf,
     höher?“, Schritt 2 vom Bezugston zählen → Name; der Merkspruch steht nur in den Hilfen.
   - c) Diese vier Stufen bleiben einschrittig (nur „Wie heißt die Note?“), aber mit Hilfen und Vorführung.
2. **Bezugston für die Noten über und unter der Zeile (Stufen 4, 9).**
   - a) Die nächste äußere Linie der Zeile (unterste bzw. oberste), von dort zählen: zum c' zwei Stellen.
     **(Voreinstellung)**
   - b) Immer der Ton des Schlüssels (g' bzw. f), wie im KONZEPT: zum c' vier Stellen.
   - c) Das c' auf der Hilfslinie als eigener Bezugston, den man auswendig weiß; die übrigen drei Noten von der
     äußeren Linie aus.
3. **Welche Noten in „Vorzeichen im Bassschlüssel“ (Stufen 13, 14)?**
   - a) Acht Noten in der Zeile, dieselben Namen wie im Violinschlüssel: fis, cis, gis, dis · B, es, as, des.
     **(Voreinstellung)**
   - b) Zehn: dazu Gis und As der großen Oktave (1. Linie, 1. Zwischenraum).
   - c) Achtzehn: alle Vorzeichen-Noten, die Intervalle, Tonleitern und Dreiklänge heute im Bassschlüssel zeigen
     (Es, Fis, Ges, Gis, As, Ais, B, cis, des, dis, es, fis, ges, gis, as, ais, b, cis') – dann auch mit Noten
     außerhalb der Zeile.
4. **Auflösungszeichen ♮.** Der Lehrplan nennt es in Jahrgang 5 zusammen mit ♯ und ♭; in der App kommt es nur in
   Intervalle 5 und 6 vor. Eine einzelne Note mit ♮ ergibt keine Aufgabe, es bräuchte zwei Noten hintereinander.
   - a) Nicht in dieser Welle; als eigene spätere Stufe notiert. **(Voreinstellung)**
   - b) Nur eine Zeile mit Bild in der Lerntafel „Vorzeichen ♯ und ♭“ („♮ hebt ein ♯ oder ♭ wieder auf“), keine
     Stufe.
   - c) Eigene Stufe in dieser Welle (zwei Noten, die zweite mit ♮, gefragt ist die zweite) – dann 16 bzw. 17
     Stufen und ein weiterer Schritt im Feinplan.
5. **Tonumfang.** Die Tonleitern zeigen im Violinschlüssel das b unter dem c' (Tonleitern 2 bis 9) und im
   Bassschlüssel das d' über dem c' (Tonleitern 3, 5, 7, 9); beide Stellen übt „Noten lesen“ nicht.
   - a) Umfang bleibt c' bis a'' und E bis c' wie heute. **(Voreinstellung)**
   - b) h im Violinschlüssel und d' im Bassschlüssel in die Stufen 4/5 und 9/10 aufnehmen (je eine Note mehr).
   - c) Wie b, dazu b (Violinschlüssel) in die Vorzeichen-Stufen 11/12.
6. **Karteikasten beim Update.** „Linien“ und „Zwischenräume“ (alt 1, 2, 4, 5) haben künftig Hilfen und stehen
   deshalb nicht mehr im Kasten.
   - a) Waren beide Stufen eines Schlüssels im Kasten, wandern sie zusammen in die neue Stufe „Linien und
     Zwischenräume“ (vorsichtig: kleineres Fach, früherer Tag). Ein einzelner Eintrag entfällt; die Wiederholung
     kommt wieder, sobald die neue Stufe 3 bzw. 8 geschafft ist. **(Voreinstellung)**
   - b) Alle Einträge zu diesen vier Stufen entfallen (einfacher; wer „mit Hilfslinien“ schon im Kasten hat,
     wiederholt die Noten dort ohnehin).
   - c) Auch ein einzelner Eintrag wandert in die neue Stufe (dann kommen in der Wiederholung auch Noten vor, die
     noch nicht geschafft waren).
7. **Umfang des Pakets: 15 Stufen.**
   - a) 15 Stufen wie in Abschnitt 2. **(Voreinstellung)**
   - b) 13 Stufen: ohne die eigenen Stufen „über und unter der Zeile“ (4, 9); die Hilfslinien kommen dann wie
     heute direkt in „mit Hilfslinien“ ohne Hilfen dazu.
   - c) 13 Stufen: „Vorzeichen im Bassschlüssel“ nur als eine Stufe ohne Hilfen (die Regel ist aus dem
     Violinschlüssel bekannt), dafür „Linien und Zwischenräume“ (3, 8) wie geplant.

### 14. Korrektur nach der Prüfung aus drei Perspektiven (27.11.2026)

Berichte: `pruefung-3-perspektiven/2026-11-27_Welle12_Pruefung_{lehrkraft,jugendliche,wissenschaft}.md` (L, J, W).
Zählung: A 0 in allen drei Berichten; B: L 2, J 4, W 3 (L-B1 = W-B1). Korrigiert in zwei parallelen Zweigen:
TEXT (`korr-text-12`, Pakettexte, Tests, PLAN, README) und LOGIK (`korr-logik-12`, `src/engine.js`,
`src/views/*.js`). Beide Zweige sind zusammengeführt (7836ec2, 407c753); die Nachprüfung (27.11.2026, Abschnitt
unten) hat den Stand der LOGIK-Punkte eingetragen.

**A – keine.**

**B – Stand:**

| Befund | Inhalt | Zweig | Stand |
|---|---|---|---|
| L-B1 = W-B1 | Fehlermuster der Stufen 4 und 9 am falschen Schritt | TEXT | erledigt (78837c6): `stepNeeds` `[["noten-3"], []]` bzw. `[["noten-8"], []]`; Abschnitt 7 und 8 nachgezogen; Test mit dem Satz „Der erste Schritt (Linien und Zwischenräume im Violinschlüssel) hat oft nicht geklappt. Das übst du in Noten lesen, Stufe 3.“; nur Weiterzählen daneben → kein Muster |
| L-B2 (= W-C4) | „Es → E“ / „Eis → E“ in Beschriftung und Vorführung | TEXT | erledigt (f348368, entschieden 27.11.2026: bleibt): Merkwort in Anführungszeichen, „Es“ → E, in der Beschriftung der Auflösung und im Ergebnis der Vorführung „So liest du eine Note“ (auch Lerntafel). Merkleiste unverändert (Wort allein in seiner Zeile, ohne Pfeil, fetter Anfangsbuchstabe); die Rückmeldung nennt den ganzen Spruch. `WORT_MAX` 12 → 11 (gemessen, sonst ragte ein Wort aus zwölf breiten Buchstaben über die Zeile) |
| J-B1 | „Nächste Aufgabe“ bei 320 × 640 unter dem Rand (Stufen 11–15) | LOGIK | erledigt (c016166): `revealNext` in `engine.js` rollt `#pNext` („Nächste Aufgabe“ und „Weiter zu Schritt 2“) ins Bild, sobald er erscheint und nicht ganz zu sehen ist (`block: "nearest"`, `scroll-margin-bottom` 72 px über dem unteren Menü, ohne Bewegung bei „Bewegung reduzieren“); der Fokus bleibt. Nachgemessen 320 × 640 dunkel: Stufe 11 Schritt 2 Knopf 523–568 (Menü ab 580), mit Klaviatur 386–431, Stufe 12 nach „daneben“ 522–568 |
| J-B2 | Doppeltipp beantwortet den nächsten Schritt | LOGIK | erledigt (fbf4d6b, Skripte 92483ad): nach jedem Weitergehen von Hand (`resume`: Knopf, Enter, Leertaste, Knopf am Ende der Vorführung, Zuklappen der Hilfen) zählt `SWITCH_GUARD` = 380 ms lang keine Antwort (Knopf, Klaviatur, Tastatur). Nach „richtig“ mit selbsttätigem Weiterlaufen gibt es keine Sperre – zügiges Spielen bleibt, wie es war. Nachgemessen (Touch, 80 / 250 / 360 ms, Eingabe „Namen“ und „Klaviatur“): kein Schritt und keine neue Aufgabe wird ungesehen beantwortet |
| J-B3 | Schritt 2 nennt das Ergebnis von Schritt 1 nicht | TEXT | erledigt (a18c2a9): „4. Linie – wie heißt die Note?“ (1, 2, 6, 7), „Zähle vom F weiter: Wie heißt die Note?“ (4, 9, Bezugston der Aufgabe), „Stammton C – und mit dem Vorzeichen?“ (11, 13); nie die Antwort von Schritt 2 (Test unverändert grün). Entschieden 27.11.2026: bleibt |
| J-B4 | Startkarte „Noten lesen 11“ ohne Knopf im ersten Bildschirm | TEXT | erledigt (0f767a3), siehe unten |
| W-B2 | Zeit zweischrittiger Aufgaben färbt die Notenkarte „langsam“ | LOGIK | erledigt (13c26d8): Aufgaben mit `q.steps` tragen keine Zeit ein (`countAnswer(…, q.steps ? undefined : sec)`), richtig/daneben zählt weiter; gilt für alle Pakete (ohne Zeit entscheidet die Trefferquote, `adapt.js`). Test „Zeit je Note …“ |
| W-B3 | Ergebniskarte ohne Rückweg zur Stufe mit Hilfen | LOGIK | erledigt (88bdcb8, Nachprüfung f0ebde1): `helpOffer` – Stufe ohne Hilfen unter 8 Richtigen (`HELP_BELOW`), Stufe direkt davor mit Hilfen → „Stufe 11 mit Hilfen üben“ als Hauptknopf; Knöpfe und Reihenfolge in `resultActions`, höchstens drei. Gilt in allen Paketen (20 Stufen: Noten lesen 3, 5, 8, 10, 12, 14; Notenwerte 3, 5, 7, 9; Intervalle 2, 4, 6, 9; Tonleitern 3, 5, 7, 9, 11, 13) |

**Startkarte „Noten lesen 11“ (J-B4, L-C2, offener Punkt 1 aus Abschnitt 13).** Neuer Hinweis: „Lies erst den
Stammton (ohne Vorzeichen), dann das Zeichen. ♯ Halbton höher, „-is“: F → Fis. ♭ Halbton tiefer, „-es“: D → Des,
aber E → Es, A → As, H → B.“ (Wortlaut der Hilfe „Vorzeichen“, Pfeile mit geschütztem Leerzeichen). Die ganze
Regel steht in den Hilfen derselben Stufe, alle Namen im Namensraster und in der Lerntafel; der Test aus Welle 10
(„nennt Dis“, alle Namen im Hinweis) gilt jetzt nur für Stufe 12. Gemessen bei 320 × 640, dunkel (Kandidaten
Zeile für Zeile, LESSONS): Hinweis mit „Beide Schritte müssen stimmen.“ 232 → 139 px; „Runde starten“ ohne
Empfehlung 593 → 501 px (ganz sichtbar, Unterkante 543); mit Empfehlung erster Knopf („Grundlagen wiederholen“)
641 → 548 px, Unterkante 610 (Grenze 580: der Knopf beginnt im ersten Bildschirm, ganz sichtbar ist er nicht –
dafür müssten noch zwei Zeilen weg, dann fehlte ein Beispiel; wie bei Stufe 4 und 9 mit 568 px).

**Kleine C-Punkte gleich mit erledigt (TEXT):**
- L-C1 = J-C5 „nächste Linie“: jetzt „nächstgelegene Linie“ in der Frage („Bezugston: Wie heißt die
  nächstgelegene Linie der Zeile?“), in der Hilfe und im Hinweis der Stufen 4 und 9 (a18c2a9). Hinweis
  umgestellt („Zähle vom Bezugston weiter, der nächstgelegenen Linie.“), damit die Startkarte von Stufe 9 nicht
  länger wird (gemessen: 116 px wie vorher; „Nimm die nächstgelegene Linie als Bezugston …“ hätte 139 px).
- Offener Punkt 3 (alte Lehrkraft-Links): ein Satz im README, Abschnitt „Für Lehrkräfte“ (ac4024e).
- Offener Punkt 2 („G (großes G)“): bleibt so (Voreinstellung des Koordinators; L rät zu „großes G“, J und W
  raten, es in dieser Welle zu lassen). Entschieden 27.11.2026: bleibt.

**C – für später gesammelt** (nicht gebaut; Kürzel nach Bericht):
- L-C3 Hinweis Stufe 13 und 14: „… dasselbe wie im Violinschlüssel“.
- L-C4 = W-C5 Auflösungszeichen ♮ (Entscheidung 4 a) und der Begriff Versetzungszeichen/Vorzeichen; Satz in der
  Lerntafel, Wortlaut von Sandra. L-C12: Vorzeichen vor einer Note / Vorzeichen am Zeilenanfang unterscheiden.
- L-C5 Statistik „B (B)“, „A (A, Bass)“ in der großen Oktave.
- L-C6 Klaviatur in den Vorzeichen-Stufen (Gis = As), ggf. nur Namensraster (Sandra entscheidet).
- L-C7 = J-C8 Statistik Stufe 3 und 8 nach dem Update: halber Satz zu „noch keine eigene Runde“; Titel bricht um.
- L-C8 Hinweis Stufe 10 an Stufe 5 angleichen. W-C7: Hinweis 4 und 5 nennt nur das c' auf einer Hilfslinie (auch
  das a''). W-C6: Hinweis 15 „hin und wieder ein Vorzeichen“ (gemessen 38 %).
- L-C9 Beschriftung 031/032 im `index.md` der Bildschirmfotos.
- L-C10 Reihenfolge Vorzeichen vor Bassschlüssel für den Unterricht (erst auf Nachfrage).
- L-C11 = J-C3 Beschriftung unter der Notenzeile bei 320 px klein, im Dunklen blass.
- J-C1 „Dafür brauchst du“: Komma allein in einer Zeile bei 320 px.
- J-C2 Zählnummern in der Vorführung „So liest du eine Note“ bei 320 px 9 px.
- J-C4 Oktav-Zusatz ohne Erklärung, drei Formen („E (e)“, „großes H“, „große Oktave“) – Wortlaut von Sandra.
- J-C6 Antwortbereich springt (Namensraster in Schritt 1 schon zeigen?; Klaviatur und Weiter-Knopf).
- J-C7 Startseite: 15 Karten, Schlüssel doppelt im Untertitel, Nummer auf gesperrten Karten.
- J-C9 Merkleiste: Wörter in Kästchen sehen wie Eingabefelder aus.
- J-C10 Tastatur-Hinweis nur bei feinem Zeiger.
- J-C11 Tippflächen der Vorführung unter 44 px.
- J-C12 „Erst anschauen“ rollt zur passenden Lerntafel.
- W-C1 Stufe 15: Voraussetzung je Aufgabe (`q.needs`). W-C2 Test zum Gewicht nach Tagen in „Noten lesen“.
- W-C3 Teilerfolg zählt für die Note als falsch. W-C8 Teil-Stufen nach der Umstellung (mit L-C5 aus Welle 11).
- W-C9 kurzer Weg für Kinder, die schon Noten lesen. W-C10 Link „Beispiel ansehen“ auf der Startkarte.
- W-C11 Schlüssel erst in Stufe 15 gemischt (Kindertest). W-C12 Versionszeichen im Lehrkraft-Link bei der nächsten
  Umnummerierung.

**Nachprüfung (27.11.2026, nach dem Zusammenführen beider Zweige).** Alle acht B-Befunde sind behoben
(L-B1 = W-B1 zählt einmal: L-B1/W-B1, L-B2, J-B1 bis J-B4, W-B2, W-B3). Am Code und im Browser (320 × 640, dunkel,
Touch) nachgesehen:
- Fehlermuster Stufe 4 und 9 gespielt: drei Fehler nur in Schritt 1 → „Der erste Schritt (Linien und Zwischenräume im
  Violinschlüssel) hat oft nicht geklappt. Das übst du in Noten lesen, Stufe 3.“ mit „Grundlagen wiederholen“ als
  Hauptknopf; nur Schritt 2 daneben → kein Muster. Stufe 11 und 13 unverändert richtig.
- Fragen von Schritt 2 über alle Aufgaben der acht zweischrittigen Stufen durchgerechnet (je 400 Ziehungen): jede
  nennt das Ergebnis von Schritt 1, keine die Antwort von Schritt 2.
- Sperre und Rollen zusammen: Doppeltipp auf „Weiter zu Schritt 2“ und auf „Nächste Aufgabe“ (80 / 250 / 360 ms),
  Enter – Enter – Buchstabe, Doppeltipp auf den Knopf am Ende der Vorführung: nichts wird ungesehen beantwortet; 450 ms
  später zählt die Antwort. Schritt 1 richtig → Schritt 2 lässt sich sofort beantworten (keine Sperre). Der Weiter-Knopf
  stand in jeder Aufgabe ganz über dem Menü; nach dem Weitergehen rückt die Notenzeile wieder ins Bild, der Fokus
  liegt auf dem Antwortbereich bzw. der Klaviatur.
- Startkarte 11 nachgemessen: „Runde starten“ 501–543 ohne Empfehlung; mit Empfehlung „Grundlagen wiederholen“
  548–610, „Runde starten“ 618 (wie oben beschrieben: beginnt im ersten Bildschirm, ist nicht ganz zu sehen).
- Ergebniskarte Stufe 12 mit 3 von 10: Satz zu den Grundlagen mit „Grundlagen wiederholen“, darunter „Stufe 11 mit
  Hilfen üben“ als Hauptknopf und „Nochmal“ – drei Knöpfe; der Knopf führt zur Startkarte von Stufe 11.
- Korrigiert in der Nachprüfung: ARCHITEKTUR nannte noch `ZAEHL_PROMPT`, `VZ_PROMPT` und `WORT_MAX` = 12, README „die
  nächste Linie“ (f78b677); `resultActions` ließ den Rückweg fallen, wenn ein Muster „mit Hilfen“ keinen eigenen Knopf
  hat (heute nicht erreichbar, f0ebde1, Test dazu).
- Aufgefallen, so gelassen: Nach der Umstellung alter Spielstände kann die Stufe mit Hilfen davor noch zu sein (z. B.
  Stufe 5 gespielt, Stufe 4 neu und „frei ab 8/10 in Stufe 3“). Der Knopf „Stufe 4 mit Hilfen üben“ öffnet sie
  trotzdem; nach einer Runde bleibt sie offen. Das passt zu „erst mit Hilfen, dann ohne“ und sperrt nichts (Sandra
  kann anders entscheiden, siehe Fragen).

**Fragen an Sandra aus den Berichten:** J 1 (darf Schritt 2 das Ergebnis von Schritt 1 nennen? – gebaut: ja),
J 2 (Namensraster schon in Schritt 1, = J-C6), J 3 (Erklärzeile zur Oktave und eine Form, = J-C4). Aus der
Nachprüfung: Darf „Stufe n mit Hilfen üben“ eine Stufe öffnen, die nach der Umstellung noch zu ist? (gebaut: ja)

**Entschieden (27.11.2026, von Sandra an Fable übertragen):** alle sechs Punkte wie gebaut – Schritt 2 nennt das Ergebnis von Schritt 1; Merkwort in Anführungszeichen; „G (großes G)“ bleibt (einheitliche Form später zusammen mit der Erklärzeile zur Oktave, J-C4); „Stufe n mit Hilfen üben“ in allen Paketen; der Knopf darf eine noch geschlossene Stufe mit Hilfen öffnen, sie bleibt offen; Namensraster in Stufe 11 und 13 erst in Schritt 2 (J-C6 beim Kindertest ansehen). Dazu Regel „Prüf- und Fotoskripte aus den Listen im Code“ in CLAUDE.md übernommen. Beim Kindertest ansehen: wird „Es“ als Wort gelesen; stört der Sprung des Antwortbereichs in Stufe 11/13.

## Vorgaben für die nächsten Wellen (Sandra, 26.11.2026)

Aus „Offen für Sandra“ (Welle 11, Abschnitt 8, Punkte 7 und 17). In Welle 11 wird davon nichts gebaut; die
Einzelheiten legt jeweils der Feinplan fest.

1. **Eigene Welle „Ganz- und Halbtonschritte vor Intervalle 3“** (Punkt 7): Die Stufen „Ganz- und
   Halbtonschritte“ (heute Tonleitern 1–3) kommen vor Intervalle 3 („Rein, klein, groß“) und sind dort die
   Grundlage für Schritt 2 (Feinbestimmung aus den Halbtönen). Hintergrund: Seit „Intervalle“ vor „Tonleitern“
   steht (Welle 11), kommen sie erst nach „rein, klein, groß“; Intervalle 3 erklärt das Zählen der Halbtöne bis
   dahin selbst mit Klaviatur. Zeitpunkt der Welle offen. [OFFEN Feinplan] wie (Stufen verschieben oder neu
   anlegen, IDs, Kanten in `VORAUSSETZUNGEN`, Umstellung gespeicherter Stände, Zuordnung in der Jahrgangstabelle).
2. **Paket „Noten lesen“ (nächste Welle): Vorzeichen auch im Bassschlüssel** (Punkt 17): Heute stehen „Noten mit
   Vorzeichen“ (`noten-7`) und der Vorzeichen-Anteil von `noten-8` nur im Violinschlüssel, während Intervalle 4
   und 6, Tonleitern 3, 5, 7, 9 und Dreiklänge 1–4, 6 Noten mit ♯/♭ im Bassschlüssel zeigen (am Vorrat geprüft,
   Prüfung Schritt 5). Das Paket „Noten lesen“ nimmt Vorzeichen im Bassschlüssel auf. Festgelegt im Feinplan
   Welle 12: Stufen `noten-13` und `noten-14`, Kanten in Abschnitt 7 dort.

## Vorgabe für das Paket „Dreiklänge Schritt für Schritt“ (nach Welle 11): bis zum Dominantseptakkord

Sandra, 25.11.2026 (W4): Das neue Paket „Dreiklänge Schritt für Schritt“ (nach Welle 11 und „Noten lesen“) führt
**bis zum Dominantseptakkord**. In Welle 11 wird davon nichts gebaut; dieser Abschnitt ist die Vorgabe für den
Feinplan des Pakets. Er ergänzt die Vorgaben vom 20.11.2026 (KONZEPT-gehirngerecht: Terzen schichten;
Umkehrungen vor „Grundton bestimmen“).

**Lehrplan** (LehrplanPLUS Gymnasium Bayern, Musik 7, Lernbereich 4,
<https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/7/musik>, abgerufen am 25.11.2026):
Kompetenzerwartung für alle: „beschreiben das Verhältnis von Haupt- und Nebenstufen und verwenden sie, ebenso wie
den Dominantseptakkord, bei der Liedbegleitung auf der Grundlage von Akkordsymbolen.“ Inhalte: „Aspekte der
Harmonik: Einfache Kadenz, Haupt- und Nebenstufen“; nur Musisches Gymnasium: „(MuG) Dominantseptakkord und seine
Umkehrungen“. Zuvor Jahrgang 5 „Dur-Dreiklang (Grundform)“, Jahrgang 6 „Tonleitern und Dreiklänge in Dur und
Moll; Dreiklangsumkehrung“.

**Was gelehrt wird** (Anforderung; Stufenfolge wie überall: neuer Inhalt mit Hilfen, die nächste Stufe festigt
ohne Hilfen):
1. Dreiklang als zwei geschichtete Terzen; Dur und Moll, dann vermindert und übermäßig (heute `akkorde-1`, `-2`).
2. Umkehrungen (Grundstellung, Sextakkord, Quartsextakkord), **danach** „Grundton bestimmen“ aus gemischten
   Stellungen (Vorgabe 20.11.).
3. Stufendreiklänge in Dur, Haupt- und Nebenstufen (heute `akkorde-6`).
4. **Dominantseptakkord:** der Dur-Dreiklang auf der V. Stufe mit einer weiteren Terz darüber – vier Töne,
   die Septime über dem Grundton ist klein. Beispiel C-Dur: g–h–d–f, Akkordsymbol G7.
   - Erkennen: Vierklang aus drei Terzen; Unterscheidung vom Dreiklang.
   - Bestimmen: Grundton nennen; zu welcher Dur-Tonart gehört er als Dominante (Grundton = V. Stufe)?
   - Bauen: Dominantseptakkord einer gegebenen Dur-Tonart notieren bzw. den fehlenden Ton ergänzen.
   - Akkordsymbol lesen (G7, D7 …), passend zur Kompetenzerwartung „auf der Grundlage von Akkordsymbolen“.

**Einordnung in das Zwei-Schritte-Schema** (violett = Schritt 1, grün = Schritt 2; wie in den anderen Paketen):
- Schritt 1 (violett) „Terzen schichten“: die Töne so ordnen, dass sie im Terzabstand übereinanderstehen; der
  unterste Ton der Schichtung ist der Grundton (dasselbe Verfahren wie bei den Dreiklangs-Umkehrungen).
- Schritt 2 (grün) „Terzen bestimmen“: große Terz – kleine Terz – kleine Terz → Dominantseptakkord (Dur-Dreiklang
  mit kleiner Septime).
- Hilfen: Klaviatur mit den vier Tönen, Terz-Tabelle; Vorführung „So baust du einen Dominantseptakkord“ Terz für
  Terz, am Ende mit Klang.
- Voraussetzungen (Kanten): `intervall-4` (große und kleine Terz, kleine Septime), die Stufen „Dreiklangstypen“
  und „Stufendreiklänge“ des neuen Pakets, `tonleitern-9` (Tonleiter mit Vorzeichen).

**Fachlich von Sandra zu prüfen, bevor der Feinplan entsteht** – **entschieden (Sandra, 27.11.2026)**; der
Feinplan steht im Abschnitt „Welle 13: Dreiklänge Schritt für Schritt“:
- Nur in Dur oder auch in Moll (Dominante mit erhöhtem Leitton)? → **Nur in Dur**, keine Moll-Dominante.
- Welche Tonarten (wie bei den Stufenakkorden bis 4 Vorzeichen)? → **Die Lehrkraft wählt** über den
  Lehrkraft-Link „bis n Vorzeichen“ (z. B. 2, 3, 4 oder 7); ohne Wahl **bis 4 Vorzeichen**. Gilt für
  Stufendreiklänge und Dominantseptakkord (Feinplan: Angabe `vz`, 2 bis 7, Stufen 9 bis 16).
- Umkehrungen des Dominantseptakkords (Quintsextakkord, Terzquartakkord, Sekundakkord): laut Lehrplan nur MuG –
  als eigene Stufen für die MuG-Voreinstellung, oder weglassen? → **Eigene Stufen**; „dran“ nur im Musischen
  Gymnasium (`zweig=mug`), für alle sichtbar unter „Darüber hinaus“.
- Auflösung in die Tonika (Leitton aufwärts, Septime abwärts) und die verminderte Quinte zwischen Terz und
  Septime: gehört das in dieses Paket, in die „einfache Kadenz“ oder in die Hörstufen? → **Später, in den
  Hörstufen**; nicht in diesem Paket.
- Schreibweise der Akkordsymbole (G7; in B-Tonarten z. B. B7 für den Akkord auf B – deutsche oder
  internationale Buchstaben?) → **Deutsch**: H7, B7 (D7, G7, Fis7, Es7 …).
- Zuordnung zum Jahrgang in der Tabelle der Lehrkraft-Einstellung (Voreinstellung: Jahrgang 7). → **Jahrgang 7**;
  in den Jahrgängen danach bleibt der Dominantseptakkord offen und wiederholbar („Schon dran gewesen“,
  Wiederholen), weil er wieder vergessen wird – mit eigenem Test.
- Dazu: Das neue Paket **ersetzt** „Dreiklänge und Quintenzirkel“ (`akkorde`, 6 Stufen). Die Stufe
  „Quintenzirkel“ (`akkorde-5`) entfällt, der Quintenzirkel wird in „Tonleitern“ geübt. Alte Spielstände werden
  umgestellt (Sterne, Karteikasten, `basics`, `klasseOffen`, `unlockAll` …), mit Tabelle `RENAMED_AKKORDE`, damit
  Skripte und Lehrkraft-Links weiter gehen; nichts Gelerntes wird gesperrt.


## Welle 13: Dreiklänge Schritt für Schritt (bis zum Dominantseptakkord)

Ausgangsstand: Branch `dreiklaenge-13` (von `main` adc79cf, Cache `notenheld-v0.2.0-15`, 630 Tests grün).
Grundlage: KONZEPT-gehirngerecht (Sandra, 20.11.2026: Dreiklang = zwei geschichtete Terzen; Umkehrungen **vor**
„Grundton bestimmen“; Grundton aus gemischten Stellungen in zwei Schritten – violett „Terzen schichten“, grün
„der unterste Ton der Schichtung ist der Grundton“), die „Vorgabe für das Paket „Dreiklänge Schritt für Schritt““
(W4, 25.11.2026) und Sandras Entscheidungen vom 27.11.2026 (unten). Baukasten wie in Welle 7 bis 12
(`--step1…`/`--step2…`, `src/demo.js`, `src/grid.js`, `level.helps`, `level.helpTable`, `level.helpsTitle`,
`q.steps` auch mit Noteneingabe, Warten auf „Nächste Aufgabe“, `helpOffer`). Feste Entscheidungen gelten (deutsche
Notennamen, Namensraster mit 21 Namen oder tippen, Bassschlüssel nach Bravura, keine Figuren). Keine
Jahrgangsstufen an den Stufen. Dieser Abschnitt ist der Feinplan; gebaut wird mit den Voreinstellungen aus
Abschnitt 13, solange Sandra dort nichts anderes entscheidet.

**Entscheidungen von Sandra (27.11.2026), verbindlich:**
1. Dominantseptakkord nur in Dur (keine Moll-Dominante).
2. Tonarten: Die Lehrkraft wählt über den Lehrkraft-Link „bis n Vorzeichen“; ohne Wahl gilt **bis 4 Vorzeichen**.
   Gilt für Stufendreiklänge und Dominantseptakkord (Abschnitt 9: Angabe `vz`, Stufen 9 bis 16).
3. Umkehrungen des Dominantseptakkords (Quintsextakkord, Terzquartakkord, Sekundakkord) als eigene Stufen; „dran“
   nur im Musischen Gymnasium (`zweig=mug`), für alle sichtbar unter „Darüber hinaus“.
4. Auflösung in die Tonika und die verminderte Quinte zwischen Terz und Septime: später, in den Hörstufen – nicht
   in diesem Paket.
5. Akkordsymbole mit deutschen Buchstaben: H7, B7 (D7, G7, Fis7, Es7 …).
6. Dominantseptakkord in Jahrgang 7; in den Jahrgängen danach bleibt er offen und wiederholbar („Schon dran
   gewesen“, Wiederholen), weil er wieder vergessen wird – mit eigenem Test (Abschnitt 10, Zusage 6).
7. Das neue Paket **ersetzt** „Dreiklänge und Quintenzirkel“ (Paket `akkorde`, 6 Stufen). Die Stufe
   „Quintenzirkel“ (`akkorde-5`) entfällt (der Quintenzirkel wird in „Tonleitern“ geübt). Alte Spielstände werden
   umgestellt (Sterne, Karteikasten, `basics`, `klasseOffen`, `unlockAll` …, wie `migrateNoten`); nichts Gelerntes
   wird gesperrt.

**Übersicht: Schritt → Inhalt** (Einzelheiten in Abschnitt 12).

| Schritt | Inhalt | Dateien (Schwerpunkt) | parallel |
|---|---|---|---|
| 0 | Engine: Notenzeile je Denkschritt (`steps[i].svg`), Untertitel als Funktion | `engine.js`, `views/home.js` | mit 1 |
| 1 | Tonarten-Auswahl `vz` (Link, Seite „Für Lehrkräfte“, Spielstand), `migrateDreiklang` vorbereiten | `klasse.js`, `store.js`, `views/lehrkraft.js`, `index.html` | mit 0 |
| 2 | Paket-Gerüst: 16 Stufen, Vorräte, Kanten, Jahrgang, Notensatz nach `src/chord.js`, Umstellung einschalten, alle Stufen-IDs in Tests | `packs/dreiklang*.js`, `chord.js`, `klasse.js`, `store.js`, Tests | – |
| 3 | Zweischrittige Aufgaben und Rückmeldungen | `packs/dreiklang.js` | mit 4, 5, 6, 7 |
| 4 | Hilfen | `packs/dreiklang-hilfen.js` | mit 3, 5, 6, 7 |
| 5 | Vorführungen und Lerntafeln, Reiter „Dreiklänge“ | `packs/dreiklang-demo.js` | mit 3, 4, 6, 7 |
| 6 | Notensatz Vierklang: Sekunden im Akkord, vier Vorzeichen | `chord.js` | mit 3, 4, 5, 7 |
| 7 | Statistik, Browser-Skripte auf die neuen IDs | `views/stats.js`, `docs/screens/*.mjs` | mit 3, 4, 5, 6 |
| 8 | Zusammenführen, Doku, Cache -16, Überlauf, Bildschirmfotos | Doku, `sw.js` | – |
| danach | Prüfung aus drei Perspektiven, Korrektur, Nachprüfung (Abschnitt 14) | – | – |

Abhängigkeiten: 0 und 1 → 2 → {3, 4, 5, 6, 7} → 8 → Prüfung → Korrektur → Nachprüfung.

### 1. Die zwei Denkschritte

Farbe nach Reihenfolge wie im Baukasten: Schritt 1 violett, Schritt 2 grün. Der Leitgedanke des Pakets steht in
jeder Stufe: **Ein Akkord ist ein Stapel aus Terzen.** Je nach Inhalt der Stufe sind es fünf Arten:

- **Dreiklangstyp (Stufen 1, 3): Terzen → Name.** Der Dreiklang steht in Grundstellung, die Terzen liegen schon
  übereinander. Schritt 1 = **Terzen**: Welche zwei Terzen sind es, von unten gelesen (groß – klein, klein – groß,
  klein – klein, groß – groß)? Schritt 2 = **Name**: Dur, Moll, vermindert, übermäßig.
- **Umkehrungen (Stufe 5): Intervalle → Stellung.** Schritt 1 = **Intervalle** über dem tiefsten Ton (Terz und
  Quinte, Terz und Sexte, Quarte und Sexte). Schritt 2 = **Stellung** (Grundstellung, Sextakkord,
  Quartsextakkord). So erklären sich die Namen selbst; der Grundton wird dafür noch nicht gebraucht (Vorgabe:
  Umkehrungen vor „Grundton bestimmen“).
- **Grundton (Stufe 7) und Umkehrungen des Dominantseptakkords (Stufe 15): Terzen schichten → Grundton bzw.
  Stellung.** Schritt 1 = **Terzen schichten**: die Töne so ordnen, dass nur Terzen übereinanderstehen.
  Schritt 2 = **Grundton**: der unterste Ton der Schichtung (Stufe 7) bzw. **Stellung**: welcher Ton der
  Schichtung liegt im Akkord unten (Stufe 15). Wörtlich die Vorgabe vom 20.11.2026.
- **Stufendreiklänge (Stufe 9): Stufe → Dreiklang.** Schritt 1 = **Stufe**: vom Grundton der Tonart bis zum
  Grundton des Dreiklangs zählen (I bis VII). Schritt 2 = **Dreiklang**: Dur, Moll oder vermindert.
- **Dominantseptakkord (Stufen 11, 13).** Aufbauen (11): Schritt 1 = **Grundton** (die V. Stufe der Tonart),
  Schritt 2 = **Terzen** (über dem Dur-Dreiklang die dritte, kleine Terz). Lesen (13): Schritt 1 =
  **Akkordsymbol** (Grundton und „7“), Schritt 2 = **Tonart** (der Grundton ist die V. Stufe – von welcher
  Dur-Tonart?).
- Die Stufen ohne Hilfen (2, 4, 6, 8, 10, 12, 14, 16) bleiben einschrittig; ihre Auflösung nennt beide
  Denkschritte (Abschnitt 6).

**Abweichungen von der Vorgabe** (Abschnitt „Vorgabe … bis zum Dominantseptakkord“: Schritt 1 „Terzen schichten“,
Schritt 2 „Terzen bestimmen“, für das ganze Paket):
1. In den Stufen 1 und 3 (Grundstellung) ist der erste Schritt „Terzen bestimmen“, der zweite der Name. Grund: In
   Grundstellung ist nichts zu schichten – der Schritt hätte eine feste Antwort (seit Welle 10 gibt es keine
   Schritte ohne echte Wahl). „Terzen schichten“ kommt dort, wo es etwas zu ordnen gibt: Stufen 7 und 15.
2. Bei den Umkehrungen (Stufe 5) ist der erste Schritt das Lesen der Intervalle über dem tiefsten Ton, nicht das
   Schichten: Die Umkehrungen stehen laut Vorgabe vor dem Grundton; ihre Namen (Sext-, Quartsextakkord) kommen
   von genau diesen Intervallen.
3. Beim Dominantseptakkord in Grundstellung (Stufen 11 bis 14) wäre „Terzen bestimmen“ immer „groß – klein –
   klein“ (das Paket kennt nach Entscheidung 1 keinen anderen Septakkord) – wieder ein Schritt ohne Wahl. Die
   Schritte folgen deshalb den vier Anforderungen der Vorgabe (erkennen, bestimmen, bauen, Akkordsymbol lesen);
   „groß – klein – klein“ steht in der Hilfe, in der Vorführung und in jeder Auflösung.

Die Punkte 1 bis 3 stehen als Fragen 2 und 4 in Abschnitt 13.

### 2. Stufen

Paket-ID **`dreiklang`** (neu, ersetzt `akkorde`), Stufen `dreiklang-1` bis `dreiklang-16`, Titel des Pakets
„Dreiklänge“ (`short` „Dreiklänge“ wie bisher), Untertitel „Dreiklangstypen, Umkehrungen, Stufen,
Dominantseptakkord“. Die neue Paket-ID ist Absicht: Ein alter Lehrkraft-Link mit `dran=akkorde:n` ist damit als
alt erkennbar und wird richtig umgerechnet (Abschnitt 9) – ohne Versionszeichen im Link (W-C12 aus Welle 12).

H = Hilfen zum Aufklappen, 2S = Antwort in zwei Schritten, vz = die Tonarten-Auswahl der Lehrkraft (2 bis 7, ohne
Wahl 4). Vorräte am Code nachgezählt (`node`, Stand adc79cf: alt 1–6 haben 46, 78, 78, 138, 43, 126 Aufgaben;
je Schlüssel 12 Dur- und 11 Moll-Dreiklänge, 8 verminderte, 8 übermäßige; Grundtöne C D E F G A H Fis Cis B Es
As Des, ohne Schreibweisen mit Eis, His, Fes, Ces).

| Neu | Titel | Inhalt (Vorrat) | Eingabe | H | 2S | Herkunft |
|---|---|---|---|---|---|---|
| 1 | Dur oder Moll | 46: Dur und Moll, Grundstellung, beide Schlüssel | Auswahl | ja | Terzen → Name | neu (Inhalt alt 1) |
| 2 | Dur oder Moll ohne Hilfen | 46 (wie 1) | Auswahl (2 Knöpfe) | – | – | alt 1 |
| 3 | Vier Dreiklangstypen | 78: Dur, Moll, vermindert, übermäßig | Auswahl | ja | Terzen → Name | neu (Inhalt alt 2) |
| 4 | Vier Dreiklangstypen ohne Hilfen | 78 (wie 3) | Auswahl | – | – | alt 2 |
| 5 | Umkehrungen | 138: Dur und Moll in drei Stellungen | Auswahl | ja | Intervalle → Stellung | neu (Inhalt alt 4) |
| 6 | Umkehrungen ohne Hilfen | 138 (wie 5) | Auswahl | – | – | alt 4 |
| 7 | Grundton bestimmen | 138: Dur und Moll in drei Stellungen (wie 5) | Auswahl | ja | Terzen schichten → Grundton | **neu** |
| 8 | Grundton bestimmen ohne Hilfen | 138 (wie 7) | Namensraster, Klaviatur | – | – | alt 3 (dort 78, nur Grundstellung) |
| 9 | Stufendreiklänge in Dur | 14 · (2 · vz + 1); vz 4: 126 | Auswahl | ja | Stufe → Dreiklang | neu (Inhalt alt 6) |
| 10 | Stufendreiklänge in Dur ohne Hilfen | wie 9 | Auswahl (I bis VII) | – | – | alt 6 |
| 11 | Dominantseptakkord aufbauen | 2 · (2 · vz + 1); vz 4: 18 | Namensraster | ja | Grundton → Terzen | **neu** |
| 12 | Dominantseptakkord: Welcher Ton fehlt? | 8 · (2 · vz + 1); vz 4: 72 | Namensraster | – | – | **neu** |
| 13 | Akkordsymbol und Tonart | 2 · (2 · vz + 1); vz 4: 18 | Auswahl | ja | Akkordsymbol → Tonart | **neu** |
| 14 | Akkordsymbol und Tonart ohne Hilfen | 3 · (2 · vz + 1); vz 4: 27 | Auswahl | – | – | **neu** |
| 15 | Umkehrungen des Dominantseptakkords | 8 · (2 · vz + 1); vz 4: 72 | Auswahl | ja | Terzen schichten → Stellung | **neu** (MuG) |
| 16 | Umkehrungen des Dominantseptakkords ohne Hilfen | wie 15 | Auswahl | – | – | **neu** (MuG) |

Die alte Stufe 5 „Quintenzirkel“ hat keine Nachfolgerin (Entscheidung 7).

Vorräte der Stufen mit Tonart (Zahl der Dur-Tonarten = 2 · vz + 1, beide Schlüssel):

| vz | Tonarten | Stufen 9/10 | 11 und 13 | 12 | 14 | 15/16 |
|---|---|---|---|---|---|---|
| 2 | 5 | 70 | 10 | 40 | 15 | 40 |
| 3 | 7 | 98 | 14 | 56 | 21 | 56 |
| 4 (ohne Wahl) | 9 | 126 | 18 | 72 | 27 | 72 |
| 5 | 11 | 154 | 22 | 88 | 33 | 88 |
| 6 | 13 | 182 | 26 | 104 | 39 | 104 |
| 7 | 15 | 210 | 30 | 120 | 45 | 120 |

Der Dominantseptakkord je Dur-Tonart, mit `music.js` gerechnet (`degreeTriad(tonic, 5)` und darüber die
IV. Stufe; in allen 15 Tonarten 4, 3 und 3 Halbtöne, vom Grundton zur Septime 10):

| Tonart | Symbol | Töne | | Tonart | Symbol | Töne |
|---|---|---|---|---|---|---|
| C-Dur | G7 | G – H – D – F | | | | |
| G-Dur (1 ♯) | D7 | D – Fis – A – C | | F-Dur (1 ♭) | C7 | C – E – G – B |
| D-Dur (2 ♯) | A7 | A – Cis – E – G | | B-Dur (2 ♭) | F7 | F – A – C – Es |
| A-Dur (3 ♯) | E7 | E – Gis – H – D | | Es-Dur (3 ♭) | B7 | B – D – F – As |
| E-Dur (4 ♯) | H7 | H – Dis – Fis – A | | As-Dur (4 ♭) | Es7 | Es – G – B – Des |
| H-Dur (5 ♯) | Fis7 | Fis – Ais – Cis – E | | Des-Dur (5 ♭) | As7 | As – C – Es – Ges |
| Fis-Dur (6 ♯) | Cis7 | Cis – Eis – Gis – H | | Ges-Dur (6 ♭) | Des7 | Des – F – As – Ces |
| Cis-Dur (7 ♯) | Gis7 | Gis – His – Dis – Fis | | Ces-Dur (7 ♭) | Ges7 | Ges – B – Des – Fes |

- Zusammen 16 Stufen (bisher 6), davon 8 ohne Hilfen (2, 4, 6, 8, 10, 12, 14, 16). Im Karteikasten sind danach
  32 Stufen (bisher 30: − 6 + 8), die App hat 64 Stufen (bisher 54), höchstens 192 Sterne.
- Jede Stufe zeigt den Akkord als Säule ganzer Noten in beiden Schlüsseln; nach der Antwort klingen die Töne
  zusammen (`playTogether`, auch zu viert). Tiefster Ton wie bisher in der Lage −2 bis 4 (`placeLow`); der
  Dominantseptakkord reicht damit höchstens bis zur ersten Hilfslinie über der Zeile (Lage 10, gerechnet).
- Stufen 1 bis 8 und 11 bis 16: Vorzeichen stehen **an den Noten**, keine Vorzeichnung (eine Vorzeichnung verriete
  in 13/14 die Tonart). Stufen 9 und 10: Vorzeichnung am Zeilenanfang wie bisher (die Tonart ist genannt).
- Stufe 12: Die Zeile zeigt drei der vier Töne des Dominantseptakkords ohne Platzhalter; jeder der vier Töne
  fehlt gleich oft (4 Aufgaben je Akkord). Stufe 14: zwei Arten gemischt – der Akkord in Noten („Zu welcher
  Dur-Tonart gehört dieser Dominantseptakkord?“, 2 je Tonart) und nur das Akkordsymbol über der leeren Zeile
  („Welche Töne hat E7?“, 1 je Tonart).
- Stufen 15 und 16: alle vier Stellungen, auch die Grundstellung (sonst wäre sie nie eine richtige Antwort).
- **Wofür `vz` gilt:** für die Stufen 9 bis 16 (alle Stufen, in denen eine Tonart vorkommt). Die Stufen 1 bis 8
  haben keine Tonart; ihr Vorrat (13 Grundtöne mit Vorzeichen an den Noten) ist der bisherige von alt 1 bis 4 und
  bleibt für alle gleich – sonst hinge der Fortschritt in „Dur oder Moll“ von einer Einstellung ab, die mit der
  Stufe nichts zu tun hat. Kleinster Wert 2: Mit weniger Tonarten hätten die Stufen 11 und 13 unter 8 Aufgaben.
- Freischaltung unverändert der Reihe nach (ab 8 von 10 in der Stufe davor); kein `requires`.
- Untertitel wie bisher „Beide Schlüssel · 46 Dreiklänge“, bei Stufen mit Hilfen mit „· zwei Schritte · mit
  Hilfen“; in den Stufen 9 bis 16 als Funktion mit der Auswahl: „Dur bis 4 Vorzeichen · beide Schlüssel · 126
  Akkorde“.
- Hinweise der Startkarte (kurz: erster Knopf bei 320 × 640 im ersten Bildschirm, `ueberlauf.mjs`; jede Karte
  nach jeder Textänderung messen, LESSONS):
  - 1: „Ein Dreiklang besteht aus zwei Terzen übereinander. Dur: unten die große Terz (4 Halbtöne), oben die
    kleine (3). Moll: umgekehrt.“ · 2: der bisherige Hinweis von alt 1.
  - 3: „Lies die beiden Terzen von unten: Dur groß – klein, Moll klein – groß, vermindert klein – klein,
    übermäßig groß – groß.“ · 4: der bisherige Hinweis von alt 2.
  - 5: „Lies die Intervalle über dem tiefsten Ton. Grundstellung: Terz und Quinte. Sextakkord: Terz und Sexte.
    Quartsextakkord: Quarte und Sexte.“ · 6: der bisherige Hinweis von alt 4.
  - 7: „Ordne die Töne so, dass nur Terzen übereinanderstehen. Der unterste Ton dieser Schichtung ist der
    Grundton.“ · 8: derselbe Gedanke und der Satz zur Eingabe aus alt 3 („Tippe den ganzen Namen an, z. B. Fis
    oder B, oder schreib ihn …“). Der bisherige erste Satz von alt 3 („In der Grundstellung liegt der Grundton
    unten …“) entfällt, er gilt nur noch für einen Teil der Aufgaben. **Wortlaut seit der Prüfung von Schritt 2
    (gemessen):** „Ordne die Töne in Terzen: Der unterste Ton ist der Grundton. Tippe den ganzen Namen an, z. B. Fis
    oder B, oder schreib ihn.“ – die längere Fassung schob mit der Empfehlung „Grundlagen wiederholen“ den ersten
    Knopf bei 320 × 640 unter das Menü; wie getippt wird, steht in der Zeile „Tastatur: …“.
  - 9: „Zähle vom Grundton der Tonart bis zum Grundton des Dreiklangs. In Dur sind I, IV und V Dur-Dreiklänge,
    II, III und VI Moll, VII ist vermindert.“ (Wortlaut alt 6) · 10: derselbe Hinweis.
  - 11: „Der Dominantseptakkord steht auf der V. Stufe: ein Dur-Dreiklang und darüber noch eine kleine Terz.
    Vier Töne, drei Terzen: groß – klein – klein.“ · 12: „Drei Töne des Dominantseptakkords stehen da. Welcher
    fehlt? Tippe den ganzen Namen an oder schreib ihn.“
  - 13: „Das Akkordsymbol nennt den Grundton und die Septime: G7 ist der Dominantseptakkord auf G. Sein Grundton
    ist die V. Stufe der Tonart.“ · 14: „Mal steht der Akkord in Noten da, mal nur sein Symbol.“
  - 15: „Auch der Dominantseptakkord lässt sich umkehren. Schichte die vier Töne in Terzen und sieh nach, welcher
    davon unten liegt.“ · 16: „Grundton unten: Grundstellung. Terz unten: Quintsextakkord. Quinte unten:
    Terzquartakkord. Septime unten: Sekundakkord.“

### 3. Hilfen (zum Aufklappen)

`level.helps` mit den vorhandenen Arten „klaviatur“ (zwei Oktaven, markiert die Töne aus `q.helpMarks`) und
„tabelle“ (`level.helpTable`, HTML aus `src/packs/dreiklang-hilfen.js`, reine Funktionen), `level.helpText` und
eigener Überschrift `level.helpsTitle`; keine neue Hilfe-Art in der Engine. Vor der Antwort hebt keine Hilfe die
Lösung hervor: Die Klaviatur markiert nur die Töne, die in der Zeile stehen (wie bei den Intervallen); in Stufe 11
steht dort nur der Grundton der Tonart. Alle Stufen mit Hilfen warten auf „Nächste Aufgabe“.

| Stufe | `helpsTitle` | Inhalt | `helpText` |
|---|---|---|---|
| 1, 3 | „Hilfen: Klaviatur und Terzen“ | Klaviatur mit den drei Tönen; Terz-Tabelle; Typen-Tabelle (1: Dur, Moll; 3: alle vier) | „Zähle die Halbtöne von Ton zu Ton: 4 = große Terz, 3 = kleine Terz.“, dazu der feste Satz `COUNT_RULE` |
| 5 | „Hilfen: Stellungen“ | Stellungs-Tabelle | „Zähle die Stufen vom tiefsten Ton zu jedem der beiden anderen. Beide Noten zählen mit.“ |
| 7 | „Hilfen: Terzenreihe“ | Terzenreihe | „Ordne die Töne so, dass sie in der Terzenreihe nebeneinanderstehen. Vorzeichen ändern die Reihenfolge nicht.“ |
| 9 | „Hilfen: Stufen in Dur“ | Stufen-Tabelle | „Zähle vom Grundton der Tonart. Der Grundton selbst ist die I. Stufe.“ |
| 11 | „Hilfen: Klaviatur und Terzen“ | Klaviatur mit dem Grundton der Tonart; Terz-Tabelle; Zeile „Dominantseptakkord: groß – klein – klein“ | „V. Stufe: fünf Töne der Tonleiter, der Grundton zählt mit. Darüber große Terz, kleine Terz, kleine Terz.“ |
| 13 | „Hilfen: Klaviatur und Akkordsymbol“ | Klaviatur mit den vier Tönen; Symbol-Zeile | „Der unterste Ton ist der Grundton, er gibt dem Symbol den Namen. Von ihm fünf Töne abwärts (er zählt mit) liegt der Grundton der Tonart.“ (seit der Prüfung mit der reinen Quinte, Abschnitt 15) |
| 15 | „Hilfen: Terzenreihe und Stellungen“ | Terzenreihe; Stellungs-Tabelle des Dominantseptakkords | „Schichte erst in Terzen. Dann: Welcher Ton der Schichtung liegt im Akkord unten?“ |

- **Terz-Tabelle** (`terzTabelle()`): zwei Zeilen – „große Terz | 4 Halbtöne“, „kleine Terz | 3 Halbtöne“.
- **Typen-Tabelle** (`typenTabelle(types)`): je Typ eine Zeile „Dur | groß – klein | 4 + 3“, „Moll | klein – groß |
  3 + 4“, „vermindert | klein – klein | 3 + 3“, „übermäßig | groß – groß | 4 + 4“ (aus `TRIAD_TYPES`, Reihenfolge
  der Terzen von unten). Sie nennt die Regel der Stufe – das ist die Hilfe (wie die Pyramide die Schläge nennt);
  die Denkarbeit bleibt das Bestimmen der Terzen.
- **Stellungs-Tabelle** (`stellungTabelle()`): „Terz und Quinte | Grundstellung“, „Terz und Sexte | Sextakkord
  (1. Umkehrung)“, „Quarte und Sexte | Quartsextakkord (2. Umkehrung)“ (`INVERSION_LABELS`).
- **Terzenreihe** (`terzenreihe()`): Kästchentabelle (`tileTable`) mit einer Zeile „C E G H D F A C“ – die
  Stammtöne im Terzabstand; fest, für jede Aufgabe gleich.
- **Stufen-Tabelle** (`stufenTabelle()`): „I II III IV V VI VII“ mit „Dur Moll Moll Dur Dur Moll vermindert“
  darunter (`DEGREE_TYPES`), die Spalten I, IV und V hinterlegt (`family`), Kopf „Hauptstufen: I, IV, V“.
  **Entscheidung der Prüfung von Schritt 2 (Fable, 27.11.2026): gedreht bauen** – je Stufe eine Zeile („I | Dur“ …
  „VII | vermindert“), die Zeilen I, IV und V hinterlegt, Kopf wie oben. Die Form mit sieben Spalten war bei 320 px
  390 px breit (im Browser gemessen); Abkürzungen („verm.“) sollen es nicht sein. Von oben nach unten liest sie sich
  wie das Zählen ab der I. Stufe. Schritt 4 misst sie bei 320 und 420 px.
- **Zeile zum Dominantseptakkord** (`d7TerzenZeile()`, Stufe 11 unter der Terz-Tabelle): „Dominantseptakkord: groß –
  klein – klein“, aus den Tönen gerechnet (eigener Export seit der Prüfung von Schritt 2, damit das HTML aller Hilfen
  in `dreiklang-hilfen.js` liegt).
- **Klaviatur der Stufe 11** beginnt mit dem C auf oder unter dem Grundton der Tonart (`q.helpFrom`, wie in
  „Tonleitern“): sonst läge ces' (Ces-Dur im Violinschlüssel) links neben der Klaviatur. **Offen, Pflicht für
  Schritt 4 (B-Befund am Entwurf, nicht am Gerüst):** Die Klaviatur zeigt zwei Oktaven ab einem C. Der
  Dominantseptakkord reicht vom markierten Grundton der Tonart bis 17 Halbtöne darüber (V. Stufe + 7, Septime + 17)
  und passt nur, wenn dieser Grundton höchstens auf G liegt. Bei As-, A-, B-, H- und Ces-Dur (bei vz 4 also in drei
  von neun Tonarten) liegt die Septime – die gesuchte Antwort von Schritt 2 – rechts außerhalb, bei H- und Ces-Dur
  auch die Quinte: Wer wie im `helpText` auf den Tasten zählt, kommt nicht an. Aus dem Paket allein ist das nicht zu
  lösen (die Klaviatur beginnt immer auf einem C). Vorschlag: kleine Ergänzung der Engine `q.helpOctaves` (optional,
  sonst `HELP_OCTAVES`) und Ausschnitt `fit` vom Grundton der Tonart bis zur Septime (18 Halbtöne, etwa elf weiße
  Tasten – größer als heute); `engine.js` gehört dafür in Schritt 4 (kein anderer paralleler Schritt fasst die Datei
  an), mit Test über alle 15 Tonarten in beiden Schlüsseln (jeder Ton des Akkords liegt auf der Klaviatur, markiert
  ist nur der Grundton der Tonart) und Messung bei 320 px.
- **Symbol-Zeile**: „G7 = Dominantseptakkord auf G (G – H – D – F)“ als festes Beispiel, darunter „Der Grundton
  ist die V. Stufe der Tonart.“
- **Stellungs-Tabelle des Dominantseptakkords** (`d7StellungTabelle()`): „Grundton unten | Grundstellung“, „Terz
  unten | Quintsextakkord (1. Umkehrung)“, „Quinte unten | Terzquartakkord (2. Umkehrung)“, „Septime unten |
  Sekundakkord (3. Umkehrung)“; dritte Spalte „über dem tiefsten Ton“: „Terz, Quinte, Septime“, „Quinte und
  Sexte“, „Terz und Quarte“, „Sekunde“ (am Beispiel G7 nachgerechnet: h–d–f–g, d–f–g–h, f–g–h–d).
- Nach der Antwort: „Vorführen“ (Abschnitt 4) in allen acht Stufen mit Hilfen.
- Stufen ohne Hilfen haben keinen Bereich „Hilfen“; nach einer schwachen Runde bietet die Ergebniskarte „Stufe n
  mit Hilfen üben“ an (`helpOffer`, gilt von selbst für 2, 4, 6, 8, 10, 12, 14, 16).

### 4. Vorführungen (`src/demo.js`, Bilder rein in `src/packs/dreiklang-demo.js`)

Kurz halten (Mängelliste B11): höchstens 5 Bilder, Ausnahme „So baust du einen Dominantseptakkord“ mit 6 (Terz
für Terz, Vorgabe Sandra). Jede Vorführung ist Lerntafel (Reiter „Dreiklänge“, je Schlüssel eigene Beispiele) und
„Vorführen“ der eben gelösten Aufgabe in den Hilfen. Markierungen als Rahmen, Klammern bzw. eigene Elemente über
der Zeile; Farben nur `--step1…`/`--step2…`. Jedes Teil der Bühne bekommt ein `order` (LESSONS: unter 600 px ist
die Bühne `display: contents`).

1. **„So erkennst du den Dreiklang“** – `terzenDemo(item)`, Marken „1 · Terzen“ / „2 · Name“; Stufen 1 und 3.
   Frage → violett: Klammer um die untere Terz mit „große Terz (4)“, Klaviatur mit gezählten Tasten → violett:
   Klammer um die obere Terz „kleine Terz (3)“ → Ergebnis „Dur (C-Dur-Dreiklang)“, Marken „groß – klein“ / „Dur“.
   4 Bilder; Töne: je Terz die zwei Töne nacheinander, im Ergebnis der Dreiklang zusammen.
2. **„So erkennst du die Stellung“** – `stellungDemo(item)`, Marken „1 · Intervalle“ / „2 · Stellung“; Stufe 5.
   Frage → violett: Klammer tiefster–mittlerer Ton mit dem Intervall → violett: Klammer tiefster–höchster Ton →
   Ergebnis „Sextakkord (1. Umkehrung)“, Marken „Terz und Sexte“ / „Sextakkord“. 4 Bilder.
3. **„So findest du den Grundton“** – `grundtonDemo(item)`, Marken „1 · Terzen schichten“ / „2 · Grundton“;
   Stufe 7. Frage → violett: neben dem Akkord entsteht die Schichtung, der versetzte Ton wandert eine Oktave
   (Satz „Das C rückt eine Oktave nach unten – jetzt stehen nur Terzen übereinander.“; in Grundstellung „Die Töne
   stehen schon in Terzen.“) → grün: der unterste Ton der Schichtung umrahmt, Satz „Der unterste Ton ist der
   Grundton: C.“ → Ergebnis „Grundton C (C-Dur-Dreiklang)“. 4 Bilder; Töne: Akkord, Schichtung, Grundton.
4. **„So bestimmst du die Stufe“** – `stufenDemo(item)`, Marken „1 · Stufe“ / „2 · Dreiklang“; Stufe 9. Frage →
   violett: die Tonleiter der Tonart mit den Stufenzahlen bis zum Grundton des Dreiklangs → grün: der Dreiklang
   mit seinen Terzen → Ergebnis „V. Stufe: D-Dur-Dreiklang“. 4 Bilder.
5. **„So baust du einen Dominantseptakkord“** – `d7Demo(k, clef)`, Marken „1 · Grundton“ / „2 · Terzen“; Stufe 11.
   Frage („Dominantseptakkord von C-Dur“) → violett: Tonleiter, die V. Stufe umrahmt („Die V. Stufe von C-Dur
   ist G.“) → grün: große Terz („G – H, 4 Halbtöne“) → grün: kleine Terz („H – D, 3 Halbtöne: der
   Dur-Dreiklang“) → grün: kleine Terz („D – F, 3 Halbtöne: die Septime“) → Ergebnis „G7 (G – H – D – F)“,
   Marken „V. Stufe G“ / „groß – klein – klein“. 6 Bilder; Töne: je Bild der neue Ton, **im Ergebnis der ganze
   Akkord zusammen**. `demo.js` spielt `tones` heute nacheinander; für den Zusammenklang bekommt ein Bild das
   optionale Feld `together: true` (kleine Ergänzung in `demo.js`, Schritt 5; `playChord` gibt es).
6. **„So liest du ein Akkordsymbol“** – `symbolDemo(item)`, Marken „1 · Akkordsymbol“ / „2 · Tonart“; Stufe 13.
   Frage → violett: der unterste Ton umrahmt, darüber das Symbol („Grundton E, vier Töne: E7“) → grün: vom
   Grundton fünf Töne abwärts („E ist die V. Stufe von A-Dur.“) → Ergebnis „E7 → A-Dur“. 4 Bilder. (Seit der Prüfung:
   fünf Stufen, dann 7 Halbtöne, „dazu die Septime (7)“, 5 Bilder; Abschnitt 15.)
7. **„So erkennst du die Umkehrung“** – `d7StellungDemo(item)`, Marken „1 · Terzen schichten“ / „2 · Stellung“;
   Stufe 15. Wie 3 mit vier Tönen; grün: „Im Akkord liegt H unten, die Terz: Quintsextakkord.“ 4 Bilder.

Beispiele der Lerntafeln (fest, je Schlüssel; der Test rechnet jede Zeile mit `music.js` nach): C-Dur und a-Moll
(1); C-Dur als Sextakkord und als Quartsextakkord (2, 3); C-Dur, alle sieben Stufen, vorgeführt die V. (4); C-Dur
→ G7 und Es-Dur → B7 (5, 6; B7 zeigt die deutsche Schreibweise); G7 als Quintsextakkord (7).

### 5. Lerntafeln, Reiter „Dreiklänge“

Der Reiter heißt weiter „Dreiklänge“, seine `id` wird `dreiklang` (`LEARN_TABS`). Reihenfolge: So erkennst du den
Dreiklang (Vorführung) · Dreiklangstypen (wie bisher: die vier Typen nebeneinander, je Schlüssel) · So erkennst
du die Stellung (Vorführung) · So findest du den Grundton (Vorführung) · Stufendreiklänge in Dur (neu: die
C-Dur-Tonleiter mit den sieben Dreiklängen und der Stufen-Tabelle; Vorführung) · So baust du einen
Dominantseptakkord (Vorführung) · Akkordsymbole (neu: Tabelle „Tonart · Symbol · Töne“ aus Abschnitt 2 für die
Tonarten der Auswahl `vz` aus `ctx.state`; Vorführung „So liest du ein Akkordsymbol“) · Umkehrungen des
Dominantseptakkords (Stellungs-Tabelle und Vorführung) · Quintenzirkel (der Ring wie bisher, unverändert; er
zeigt, dass der Grundton des Dominantseptakkords im Uhrzeigersinn neben der Tonart steht). Tafeln mit Vorführung
tragen `data-dk-board="terzen|stellung|grundton|stufen|d7|symbol|d7stellung"`. „Erst anschauen“ führt für alle
16 Stufen in den Reiter „Dreiklänge“.

### 6. Eingabe und Rückmeldung

**Engine-Erweiterungen (Schritt 0), beide klein und ohne Wirkung auf vorhandene Stufen:**
- `q.steps[i].svg` (optional): Notenzeile ab Schritt i. Beim Wechsel zum Schritt ersetzt die Engine das SVG der
  Aufgabe, wenn der Schritt eines mitbringt (Stufe 7: neben dem Akkord die Schichtung in Violett; Stufe 11: der
  Dur-Dreiklang der V. Stufe; Stufe 15 wie 7). `revealSvg` nach der letzten Antwort wie bisher.
- `level.subtitle` darf wie `hint` eine Funktion `(ctx) => Text` sein (`textOf`; Startseite `home.js`): die
  Stufen 9 bis 16 nennen die Tonarten-Auswahl und die Zahl der Aufgaben.
- Ausweg, falls `steps[i].svg` in Schritt 0 nicht sauber fertig wird (entscheidet der Koordinator): Der Text
  nach Schritt 1 nennt die Schichtung bzw. den Dreiklang in Worten, die Zeile bleibt; in „Umgesetzt“ vermerken.

**Tonarten-Auswahl in den Aufgaben.** `question(prev, ctx)` der Stufen 9 bis 16 liest `vzOf(ctx.state)` aus
`klasse.js` (2 bis 7; ohne Spielstand, ohne Jahrgang oder mit unbrauchbarem Wert 4). `level.items` ist der Vorrat
für vz 4; `vorrat(no, vz)` im Rechenkern liefert jeden anderen. Weil die Engine die Stufe auch ohne Spielstand
befragt (`okTextsMax`, `levelNoteSteps`), setzen die Stufen 10, 12, 14 und 16 `autoNext: false` fest (sie warten
auch nach „richtig“ – wie bisher alt 6; die Länge der Texte hinge sonst von der Auswahl ab).

**Die Schritte je Stufe.** Texte nach Schritt 1 „Richtig: …“ / „Nicht ganz: …“, **ohne die Antwort von
Schritt 2**; die Frage von Schritt 2 nennt das Ergebnis von Schritt 1 (Entscheidung 27.11.2026, J-B3). `display` =
beide Schritte, `partial`, wenn nur Schritt 1 daneben lag, `reveal` „Richtig wäre: …“ mit dem Weg. Knöpfe mit
Notennamen oder Akkordsymbolen stehen in der Reihenfolge der Stammtöne (C D E F G A H), nie in der Reihenfolge
der Noten im Bild – sonst verriete der Platz des Knopfs die Antwort.
- Stufen 1, 3: Schritt 1 „Welche Terzen liegen übereinander? Lies von unten.“ Knöpfe „groß – klein“ | „klein –
  groß“ (Stufe 3 dazu „klein – klein“ | „groß – groß“, `cols: 2`). Danach „Richtig: unten eine große Terz
  (4 Halbtöne), oben eine kleine (3).“ Schritt 2 „Groß – klein: Welcher Dreiklang?“ Knöpfe Dur | Moll (Stufe 3:
  alle vier Typen). `display` „groß – klein → Dur (C-Dur-Dreiklang)“; `reveal` „Richtig wäre: Dur. Das war ein
  C-Dur-Dreiklang: unten eine große Terz (4 Halbtöne), oben eine kleine (3).“; `partial` „Der Name stimmt, die
  Terzen nicht: groß – klein → Dur.“
- Stufe 5: Schritt 1 „Welche Intervalle liegen über dem tiefsten Ton?“ Knöpfe „Terz und Quinte“ | „Terz und
  Sexte“ | „Quarte und Sexte“ (`cols: 1`). Schritt 2 „Terz und Sexte – welche Stellung?“ (`INVERSION_LABELS`,
  `cols: 1`). `display` „Terz und Sexte → Sextakkord von C-Dur“; `reveal` wie alt 4 („Richtig wäre: Sextakkord
  (1. Umkehrung). Unten liegt E, die Terz des C-Dur-Dreiklangs.“), davor die Intervalle.
- Stufe 7: Schritt 1 „Wie stehen die Töne in Terzen übereinander? Lies von unten.“ Drei Knöpfe mit den drei
  Reihenfolgen der Töne, z. B. „C – E – G“ | „E – G – C“ | „G – C – E“ (`cols: 1`); genau eine ist eine
  Terzschichtung (gerechnet über die Stammtöne wie `triadRoot`). Danach „Richtig: C – E – G, nur Terzen.“ – das
  Wort „Grundton“ fällt hier nicht. Schritt 2 (mit `svg`: Akkord und Schichtung) „In Terzen: C – E – G. Welcher
  Ton ist der Grundton?“ Knöpfe C | E | G. `display` „Terzen C – E – G → Grundton C (C-Dur-Dreiklang)“; `reveal`
  „Der Grundton ist C. In Terzen: C – E – G, der unterste Ton der Schichtung ist der Grundton. Das war ein
  Sextakkord von C-Dur.“
- Stufe 9: Schritt 1 „Auf welcher Stufe von G-Dur steht der Dreiklang?“ I bis VII (sieben Knöpfe wie alt 6).
  Danach „Richtig: E ist die VI. Stufe von G-Dur.“ Schritt 2 „VI. Stufe – welcher Dreiklang steht dort?“ Dur |
  Moll | vermindert. `display` „VI. Stufe · Moll → e-Moll-Dreiklang“; `reveal` wie alt 6.
- Stufe 11 (`input: "letters"`, `acc`, `namesOnly` – die Schreibweise zählt, B ist nicht Ais): Die Zeile ist
  leer. Schritt 1 (`note: "names"`) „Dominantseptakkord von A-Dur: Auf welchem Ton steht er? (V. Stufe)“. Danach
  „Richtig: Die V. Stufe von A-Dur ist E.“ Schritt 2 (`note: "names"`, mit `svg`: E – Gis – H) „Über E steht der
  Dur-Dreiklang E – Gis – H. Welcher Ton kommt als dritte Terz dazu?“ `display` „V. Stufe E · groß – klein –
  klein → E7 (E – Gis – H – D)“; `revealSvg` der ganze Akkord mit dem Symbol darüber; `reveal` „Richtig wäre: D.
  Der Dominantseptakkord von A-Dur ist E7: E – Gis – H – D.“
- Stufe 13: Schritt 1 „Welches Akkordsymbol hat dieser Dominantseptakkord?“ Vier Knöpfe aus den vier Tönen des
  Akkords, je mit „7“ (z. B. D7 | E7 | Gis7 | H7). Danach „Richtig: Der Grundton ist E, also E7.“ Schritt 2 „E7:
  E ist die V. Stufe – von welcher Dur-Tonart?“ Vier Dur-Tonarten, die im Quintenzirkel nebeneinanderliegen
  (ein zufälliges Fenster von vier, das die richtige enthält; in der Reihenfolge des Quintenzirkels; nie zwei
  gleich klingende). `display` „E7 · E ist die V. Stufe → A-Dur“.
- Stufe 15: Schritt 1 wie Stufe 7 mit vier Reihenfolgen (z. B. „D – F – G – H“ …, `cols: 1`). Schritt 2 „In
  Terzen: G – H – D – F. Welche Stellung hat der Akkord?“ Knöpfe „Grundstellung“ | „Quintsextakkord
  (1. Umkehrung)“ | „Terzquartakkord (2. Umkehrung)“ | „Sekundakkord (3. Umkehrung)“ (`cols: 1`). `display`
  „Terzen G – H – D – F · unten H, die Terz → Quintsextakkord von G7“.
- Stufen ohne Hilfen (einschrittig): 2 „Dur oder Moll?“, 4 „Welcher Dreiklangstyp?“, 6 „Welche Stellung?“, 8 „Wie
  heißt der Grundton?“ (Namensraster, Klaviatur nach Tonklasse wie alt 3), 10 „Welche Stufe in G-Dur?“ – jeweils
  wie bisher; 12 „Dominantseptakkord von A-Dur: Welcher Ton fehlt?“ (Namensraster, `namesOnly`); 14 „Zu welcher
  Dur-Tonart gehört dieser Dominantseptakkord?“ (vier Tonarten wie Stufe 13) bzw. „Welche Töne hat E7?“ (vier
  Tonfolgen, `cols: 1`: richtig „E – Gis – H – D“; Ablenker auf demselben Grundton, mit `spell` gerechnet:
  Dur-Dreiklang mit großer Septime, Moll-Dreiklang mit kleiner Septime, verminderter Dreiklang mit kleiner
  Septime – nur als Tonfolgen, ohne Namen; bräuchte einer ein Doppelvorzeichen, entfällt er, mindestens drei
  Knöpfe; **Ersatz, in der Prüfung von Schritt 2 angenommen:** Bleiben sonst nur zwei Knöpfe – das trifft allein
  Ges7 bei vz 7, weil Moll- und verminderter Dreiklang auf Ges ein Heses brauchen –, kommt als dritter der
  übermäßige Dreiklang mit kleiner Septime dazu, „Ges – B – D – Fes“. Zahl der Knöpfe: vier bei G7, D7, A7, E7, H7,
  Fis7, Cis7, C7, F7, B7; drei bei Gis7 (große Septime wäre Fisis), Es7, As7, Des7 (verminderte Quinte mit
  Doppel-♭) und Ges7); 16 „Welche Stellung?“ (vier Knöpfe). Die Auflösung nennt immer den Weg (Terzen, Intervalle,
  Schichtung, V. Stufe).
- Akkordsymbole: `symbol(root)` = `gName(root) + "7"` – damit von selbst deutsch (H7, B7, Fis7, Es7;
  Entscheidung 5). Ein Test hält alle 15 Symbole der Tabelle in Abschnitt 2 fest.

**Notensatz (`src/chord.js`, Schritt 2 und 6).** `chordSvg`, `placeAccidentals`, `accClash`, `accTouchesLedger`,
`keyAcc`, `placeLow` ziehen unverändert aus `akkorde.js` in das neue Modul `src/chord.js` (Schritt 2). Neu
(Schritt 6):
- **Sekunde im Akkord:** In den Umkehrungen des Dominantseptakkords liegen Septime und Grundton eine Sekunde
  auseinander (h–d–f–**g**, d–**f–g**–h, **f–g**–h–d). Zwei Köpfe im Sekundabstand stehen nicht übereinander: Der
  obere rückt um eine Kopfbreite nach rechts. Maße (Versatz, Hilfslinien, Vorzeichen vor versetzten Köpfen) wie
  in Paket E an Verovio/Bravura messen und im Kommentar festhalten – **[OFFEN Messung]**, nichts schätzen.
- **Vier Vorzeichen in einer Säule** (Gis7, Ges7 bei vz 7; drei bei Es7, Fis7, Cis7, As7, Des7): `accClash` ist
  an Paaren und Dreiergruppen gemessen. Für jede Säule der Vorräte 11 bis 16 bei vz 7 prüfen (Test: kein
  Vorzeichen überdeckt ein anderes oder einen Kopf; Bild bei 320 px ansehen) – **[OFFEN Messung]** für die
  Spaltenfolge bei vier Zeichen.
- Akkordsymbol über der Zeile (`revealSvg` 11, Frage 14): Text in der Schrift der Beschriftungen, Klasse
  `dk-satz-symbol`.

### 7. Voraussetzungen (`needs`, `stepNeeds`, `skill`, `guess`)

Regeln wie in Welle 11 (Ziele sind Stufen ohne Hilfen, weiter vorn im selben Paket oder in einem früheren Paket;
kein Kreis). `guess` nur Stufe 2 (zwei Knöpfe).

| Stufe | `needs` | `stepNeeds` | `skill` |
|---|---|---|---|
| `dreiklang-1` | `intervall-4`, `noten-15` | `[["intervall-4"], []]` | Titel |
| `dreiklang-2` | `intervall-4`, `noten-15` (wie alt 1) | – | „Dur- und Moll-Dreiklang“; `guess` |
| `dreiklang-3` | `dreiklang-2`, `intervall-4` | `[["intervall-4"], ["dreiklang-2"]]` | Titel |
| `dreiklang-4` | `dreiklang-2`, `intervall-4` (wie alt 2) | – | „Dreiklangstypen“ |
| `dreiklang-5` | `dreiklang-2`, `intervall-2` | `[["intervall-2"], []]` | Titel |
| `dreiklang-6` | `dreiklang-2`, `intervall-2` (wie alt 4) | – | „Umkehrungen“ |
| `dreiklang-7` | `dreiklang-6`, `noten-15` | `[["noten-15"], []]` | Titel |
| `dreiklang-8` | `dreiklang-6`, `noten-15` | – | „Grundton eines Dreiklangs“ |
| `dreiklang-9` | `tonleitern-9`, `dreiklang-4` | `[["tonleitern-9"], ["dreiklang-4"]]` | Titel |
| `dreiklang-10` | `tonleitern-9`, `dreiklang-4` (wie alt 6) | – | „Stufendreiklänge in Dur“ |
| `dreiklang-11` | `dreiklang-10`, `intervall-4`, `tonleitern-9` | `[["tonleitern-9"], ["intervall-4"]]` | Titel |
| `dreiklang-12` | `dreiklang-10`, `intervall-4`, `tonleitern-9` | – | „Dominantseptakkord aufbauen“ |
| `dreiklang-13` | `dreiklang-12`, `tonleitern-9` | `[["noten-15"], ["tonleitern-9"]]` | Titel |
| `dreiklang-14` | `dreiklang-12`, `tonleitern-9` | – | – (kein Ziel) |
| `dreiklang-15` | `dreiklang-12`, `dreiklang-8` | `[["dreiklang-8"], []]` (bis zur Prüfung `["dreiklang-6"]`, Abschnitt 15, W-B2) | Titel |
| `dreiklang-16` | `dreiklang-12`, `dreiklang-8` | – | – (kein Ziel) |

Die Kanten zum Dominantseptakkord folgen der Vorgabe (`intervall-4`, Dreiklangstypen über `dreiklang-10`,
Stufendreiklänge, `tonleitern-9`). Kein anderes Paket zeigt auf „Dreiklänge“ (es ist das letzte); die Kanten von
`akkorde-1` bis `-6` entfallen mit dem Paket. Die ganze Tabelle wird als ein Test geprüft (64 Stufen), die
Tiefensuche auf Kreise bleibt. `skill` ohne Klammern (`shortSkill`).

### 8. Wiederholen

- **Karteikasten:** die acht Stufen ohne Hilfen. Die Einträge alter Stände zieht die Umstellung um (Abschnitt 10).
- **Runden „Wiederholen“ und „Grundlagen wiederholen“:** nur einschrittige Stufen (Auswahl, Namensraster, in
  Stufe 12 `namesOnly` wie `intervall-9`) – die gemischte Runde kann das schon. Die Aufgaben der Stufen 10, 12,
  14, 16 folgen auch dort der Auswahl `vz` (`makeMixed` reicht `state` weiter; Test).
- **Der Dominantseptakkord bleibt wiederholbar (Entscheidung 6):** Ist `dreiklang-12` bzw. `-14` ohne Hilfen
  mit 8 von 10 geschafft, kommt sie nach 1, 3, 7, 14 und 30 Tagen wieder – unabhängig vom Jahrgang; ab Jahrgang 8
  stehen die Stufen 11 bis 14 unter „Schon dran gewesen“ und sind sofort offen (Abschnitt 9, Test Zusage 6).
- **Fehlermuster** (ab drei Fehlern desselben Schritts, `gapText`): Stufe 1 und 3 erster Schritt → „Intervalle
  rein, klein, groß“ (Intervalle 4); Stufe 3 zweiter Schritt → Stufe 2; Stufe 5 erster Schritt → Intervalle 2;
  Stufe 7 erster Schritt → Noten lesen 15; Stufe 9 → Tonleitern 9 bzw. Stufe 4; Stufe 11 → Tonleitern 9 bzw.
  Intervalle 4; Stufe 13 → Noten lesen 15 bzw. Tonleitern 9; Stufe 15 erster Schritt → Stufe 8 (zweiter Schritt
  ohne Muster: Stufe 6 übt die Namen der Dreiklang-Umkehrungen, nicht Quintsext-, Terzquart-, Sekundakkord;
  Prüfung, Abschnitt 15, W-B2). Schritte mit `[]` sind neu in der Stufe: kein Muster.
- `uhr40.mjs` und `test/repeat.sim.test.js` benutzen `akkorde-3` als Beispiel einer Stufe im Kasten: über
  `RENAMED_AKKORDE["akkorde-3"]` holen (`dreiklang-8`) und prüfen, dass sie ohne Hilfen ist.

### 9. Jahrgang und Tonarten-Auswahl der Lehrkraft (`src/klasse.js`, Seite „Für Lehrkräfte“)

**Tabelle „dran bis Stufe n“** (Paket `dreiklang` statt `akkorde`; die übrigen Pakete unverändert):

| Jahrgang | bisher `akkorde` (6) | neu `dreiklang` (16) | Begründung (LehrplanPLUS wie Welle 11, Abschnitt 4) |
|---|---|---|---|
| 5 | 0 | 0 | „Dur-Dreiklang (Grundform)“ hat weiter keine eigene Stufe (Stufe 1 fragt Dur oder Moll; Sandra 26.11.2026: passt so) |
| 6 | 4 | 8 | Mu6 „Dreiklänge in Dur und Moll; Dreiklangsumkehrung“: Stufen 1–2, 5–6, dazu Grundton 7–8 (bisher alt 3); 3–4 (vermindert, übermäßig) liegen in der Reihe davor (Sandra 26.11.2026: passt so) |
| 7 | 6 | 14 (MuG: 16) | Mu7 „Haupt- und Nebenstufen“: 9–10; Kompetenzerwartung für alle „… ebenso wie den Dominantseptakkord … auf der Grundlage von Akkordsymbolen“: 11–14 (Entscheidung 6); nur MuG „Dominantseptakkord und seine Umkehrungen“: 15–16 (Entscheidung 3) |
| 8 bis 13 | 6 | 14 (MuG: 16) | keine weiteren Inhalte; alles ist Wiederholung, der Dominantseptakkord bleibt „Schon dran gewesen“ |

Außerhalb des MuG stehen die Stufen 15 und 16 in jedem Jahrgang unter „Darüber hinaus“: sichtbar, nicht gesperrt
(übliche Regel: frei ab 8 von 10 in Stufe 14 bzw. 15), über den eigenen Zuschnitt als „dran“ wählbar. Mit
Jahrgang 7 sind „Jetzt dran“ die Stufen 9 bis 14 (MuG bis 16). `mug(d, j)` setzt ab Jahrgang 7 `dreiklang: 16`
(ab 6 wie bisher `intervalle: 10`).

**Tonarten-Auswahl „bis n Vorzeichen“ (Entscheidung 2).**
- **Angabe im Link:** `vz=n`, n von 2 bis 7, z. B. `#klasse=7&vz=3` oder `#klasse=7&zweig=mug&dran=dreiklang:14&vz=2`.
  Genannt wird sie nur, wenn sie von 4 abweicht (kurzer Link, kleiner QR-Code). `parseLink` bleibt streng: `vz`
  doppelt, leer, außerhalb 2 bis 7, mit führender Null oder zusammen mit `klasse=keine` → der ganze Link wird
  verworfen. **Kanonische Form (so gebaut in Schritt 1, in der Prüfung angenommen; ersetzt „`parseLink` liefert
  immer `vz`“):** Das Feld `vz` steht in Link, Ergebnis von `parseLink` und Spielstand **nur, wenn es von 4
  abweicht**; fehlt es, gilt 4. `parseLink` liefert also `{ jahrgang, zweig, dran }` und nur bei 2, 3, 5, 6, 7
  zusätzlich `vz` (ein ausdrückliches `vz=4` wird angenommen und fällt weg). Grund: Es gibt für „bis 4
  Vorzeichen“ genau eine Schreibweise – Stände und Links von vor Welle 13 sind ohne Umstellung gleich denen von
  danach, und kein vorhandener Test musste angepasst werden. `buildLink`, `sameKlasse` (fehlendes `vz` zählt als
  4) und `klasseText` kennen das Feld. Konstanten `VZ_MIN = 2`, `VZ_MAX = 7`, `VZ_STANDARD = 4`, `VZ_WERTE`;
  reine Funktion `vzOf(state)`. **Für Schritt 2 und alle späteren: Die Auswahl nie als `klasse.vz` oder `k.vz`
  direkt lesen, immer über `vzOf(state)`** (liefert 2 bis 7, bei fehlendem oder unbrauchbarem Feld 4) – ein
  direktes Lesen ergibt bei der Voreinstellung `undefined`.
- **Bestätigung auf dem Gerät des Kindes:** `klasseText` hängt bei einer Abweichung an: „Jahrgang 7, Tonarten bis
  3 Vorzeichen“ (Reihenfolge: Jahrgang, Musisches Gymnasium, eigene Auswahl, Tonarten). Ein Link, der nur `vz`
  ändert, fragt wieder (andere Einstellung).
- **Spielstand:** `klasse.vz` (2, 3, 5, 6 oder 7; bei 4 fehlt das Feld – kanonische Form oben). `setKlasse` prüft
  es (ungültig → Fehler, Stand unverändert) und speichert es nur, wenn es nicht 4 ist, `clearKlasse` entfernt
  es mit dem Jahrgang (dann gilt 4). Alte Stände haben das Feld nicht: `vzOf` liest 4, **keine Umstellung, kein
  Speichern**. Eine Hochwassermarke braucht `vz` nicht: Eine andere Auswahl ändert nur, aus welchen Tonarten die
  Aufgaben kommen – sie schließt keine Stufe und fasst Sterne, Karteikasten und Statistik nicht an (Zusage 7).
- **Seite „Für Lehrkräfte“:** in der Karte „Was ist dran?“ unter den Paketen eine Zeile „Tonarten bei
  Stufendreiklängen und Dominantseptakkord“ mit der Auswahl `#tVz` „bis 2 Vorzeichen“ … „bis 7 Vorzeichen“,
  vorbelegt „bis 4 Vorzeichen“; darunter klein „Gilt für die Stufen 9 bis 16 von „Dreiklänge“.“ Jahrgang- oder
  Zweigwechsel und „Voreinstellung für Jahrgang n“ setzen sie auf 4 zurück; `isPreset` rechnet sie mit. Die
  Auswahl steht auch dann da, wenn „Dreiklänge“ in dem Jahrgang noch nicht dran ist (sie gilt für jede offene
  Stufe).
  Der Satz „Gilt für die Stufen 9 bis 16 von „Dreiklänge“.“ ist eine Zusage an Lehrkräfte: Schritt 2 hält ihn
  mit einem Test am Paket fest (genau die Stufen, deren Vorrat von `vz` abhängt, sind 9 bis 16; der Satz wird aus
  `index.html` gelesen) – in Schritt 1 gibt es das Paket noch nicht.
- **Zusage der Seite anpassen:** Der Satz „Der Link enthält nur den Jahrgang und die Auswahl der Stufen …“
  (`index.html`, KONZEPT, README, ARCHITEKTUR) nennt künftig auch die Tonarten-Auswahl; der Test dazu prüft die
  Form jedes erzeugten Links (nur `klasse`, `zweig`, `dran`, `vz`).

**Links, die schon verteilt sind.**
- `#klasse=n` und `#klasse=n&zweig=mug` (ohne `dran`): gelten weiter und ergeben die neue Voreinstellung.
- `dran=akkorde:m` (m von 0 bis 6): `parseLink` erkennt die alte Paket-ID und rechnet nach `DRAN_AKKORDE` in
  `dreiklang` um (Abschnitt 10); `akkorde` und `dreiklang` im selben Link → verworfen (doppelt). `buildLink`
  schreibt nur noch `dreiklang`. Test: Jeder Link, den das alte `buildLink` erzeugen konnte (Jahrgang 5 bis 13 ×
  Zweig × `akkorde` 0 bis 6), wird angenommen und öffnet mindestens die Bilder der Stufen, die er früher öffnete.
- In ARCHITEKTUR und „Umgesetzt“ genau so benennen – nicht stärker.

### 10. Spielstände (`src/store.js`)

Einmalige Umstellung `migrateDreiklang` mit Marker `MIGRATION_DREIKLANG = "dreiklang-neu"` (ein frischer Stand
trägt ihn). Sie läuft in `migrateAll` nach `migrateNoten` und **vor** `migrateWiederholen`. `migrateV1` lässt den
Marker stehen (v1 kannte nur „Noten lesen“). Alles in einem Durchgang in neue Objekte.

| Alt | Neu | |
|---|---|---|
| `akkorde-1` Dur oder Moll | `dreiklang-2` | gleicher Inhalt, ohne Hilfen |
| `akkorde-2` Vier Dreiklangstypen | `dreiklang-4` | gleicher Inhalt |
| `akkorde-3` Grundton bestimmen | `dreiklang-8` | gleicher Titel; neu aus allen drei Stellungen (bisher nur Grundstellung, dort mit vermindert und übermäßig) |
| `akkorde-4` Umkehrungen | `dreiklang-6` | gleicher Inhalt |
| `akkorde-5` Quintenzirkel | – | entfällt (Entscheidung 7) |
| `akkorde-6` Stufenakkorde in Dur | `dreiklang-10` | gleicher Inhalt (bei vz 4) |

| Was | Regel |
|---|---|
| `levels` | `RENAMED_AKKORDE` (Tabelle oben); der ganze Eintrag wandert mit (`stars`, `best`, `played`, `last`, `day`). Der Eintrag `akkorde-5` entfällt (`ENTFALLEN_AKKORDE`). |
| `current` | nach `RENAMED_AKKORDE`; `akkorde-5` → `dreiklang-6` (das Bild der Stufe davor), dort bei fehlendem Eintrag mit dem Merker `offen` |
| `rep`, `basicsOk` | nach `RENAMED_AKKORDE`, unverändert (Fach, Fälligkeit, „zuletzt“ bzw. Tag); alle fünf Ziele sind Stufen ohne Hilfen. `akkorde-5` entfällt. |
| `basics` (Merker je Zielstufe) | nach `RENAMED_AKKORDE`; `akkorde-5` entfällt |
| `klasse.dran`, `klasseOffen` | Schlüssel `akkorde` → `dreiklang` mit `DRAN_AKKORDE`: 0→0, 1→2, 2→4, 3→8, 4→8, 5→8, 6→10 (ein Wert über 6 wie 6). 3→8, weil das Bild von alt 3 die Stufe 8 ist und die Umkehrungen jetzt davor liegen. **Ausnahme für `klasse.dran`:** Stand dort genau die alte Voreinstellung des Jahrgangs (6 ab Jahrgang 7), wird daraus die neue (14, im MuG 16) – eine 7. Klasse mit dem Link `#klasse=7` bekommt den Dominantseptakkord als „Jetzt dran“, ohne neuen Link. `migrateKlasseOffen` hebt danach die Marke. |
| `klasse.vz` | bleibt, wie es ist (fehlt in alten Ständen → gilt als 4) |
| offene, nie gespielte Stufen | Merker `offen: true`, siehe unten |
| `notes`, `xp`, Serie, `sprueche`, alles zu anderen Paketen | unverändert (das alte Paket schrieb keine `statKey`s) |

**Was offen war, bleibt offen.** Vor jedem Bild einer alten Stufe steht jetzt eine neue Stufe mit Hilfen (vor 2
die 1, vor 4 die 3 …). Die Umstellung rechnet vor dem Umbenennen aus, welche alten Stufen nach der alten Regel
offen waren (der Reihe nach ab 8 von 10; ohne `unlockAll` und ohne Jahrgang – die bleiben Schalter bzw. Marke),
und setzt für jede davon ohne gespielte Runde `{ stars: 0, best: 0, played: 0, offen: true }` unter der neuen ID
(`isUnlocked` liest den Merker seit Welle 12). Weil alt 1 immer offen war, ist `dreiklang-2` nach der Umstellung
eines alten Stands immer offen. Neue Stufen können zu sein, obwohl spätere offen sind (z. B. 7, bis 6 geschafft
ist) – wie in Welle 8, 9 und 12 hingenommen und als Test festgehalten; „Stufe n mit Hilfen üben“ öffnet sie.

**Zusagen und ihre Tests** (jeder Satz über alle Zustände, nicht über Beispiele; alter Aufbau im Test als Stummel
mit sechs Stufen der Reihe nach; neue Datei `test/dreiklang-umstellung.test.js`):
1. *Sterne, beste Runde und Runden bleiben – außer denen der entfallenen Stufe „Quintenzirkel“:* für alle
   3⁶ = 729 Stände (je Stufe: nie gespielt / gespielt mit 5 / gespielt mit 8) ist der Eintrag jeder alten Stufe
   außer alt 5 unter der neuen ID gleich; Summe der Sterne = alte Summe minus die Sterne von alt 5; `xp`, Serie
   und `answered` unverändert.
2. *Was offen war, bleibt offen:* für alle 729 Stände × Marke `klasseOffen.akkorde` 0 … 6 × `unlockAll` aus/an ×
   Jahrgang (keiner, 5 … 13) × Zweig ist das Bild jeder alten offenen Stufe (außer alt 5) danach offen
   (`isUnlocked` mit dem echten Paket).
3. *Karteikasten:* für alle 2⁶ Teilmengen von Einträgen (mit verschiedenen Fächern und Tagen, auch ungültigen)
   gilt die Tabelle; Einträge anderer Pakete unverändert; kein Eintrag zeigt danach auf eine Stufe mit Hilfen oder
   auf eine ID, die es nicht gibt; dasselbe für `basics` und `basicsOk`.
4. *Jahrgang:* für `dran.akkorde` und Marke 0 … 8 × Jahrgang 5 … 13 × Zweig gilt `DRAN_AKKORDE` bzw. die
   Ausnahme; der Schlüssel `akkorde` ist danach weg; die anderen Pakete bleiben; offen danach ⊇ offen davor
   (Bilder).
5. Zweites Laden ändert nichts und speichert nicht; v1-Stand, Stand vor Welle 7, vor Welle 11, vor Welle 12 und
   frischer Stand laufen durch `migrateAll` (Reihenfolge); `current` für alle sechs alten Werte und einen
   unbekannten; nach der Umstellung ist `current` eine offene Stufe, wenn es vorher eine war.
6. *Der Dominantseptakkord bleibt offen und wiederholbar (Entscheidung 6):* für Jahrgang 7 … 13 × Zweig ×
   {frischer Stand, umgestellter alter Stand} × jede Auswahl `vz`: `dreiklang-11` bis `-14` sind offen
   (`isUnlocked`), stehen in `sections` unter „jetzt“ (Jahrgang 7) bzw. „gewesen“ (8 … 13), nie unter „hinaus“,
   und lassen sich starten (`makeRound` liefert zehn gültige Aufgaben). Nach einer Runde mit 8 von 10 in
   `dreiklang-12` bzw. `-14` steht die Stufe im Kasten und ist am nächsten Tag in `due` und `reviewPlan`. Jeder
   Wechsel 7 → 8 → … → 13 → „keine“ und zurück auf 5: Die vier Stufen bleiben offen (Hochwassermarke). Im MuG
   dasselbe für 15 und 16; ohne MuG stehen 15 und 16 in jedem Jahrgang unter „hinaus“ und öffnen nach der
   üblichen Regel.
7. *Die Tonarten-Auswahl schließt nichts:* für jeden Wechsel von `vz` (2 … 7, auch Entfernen des Jahrgangs) bleibt
   die Menge der offenen Stufen gleich, Sterne, Kasten und `notes` bleiben; für jedes `vz` hat jede der Stufen
   9 bis 16 mindestens 10 verschiedene Aufgaben, jede Aufgabe liegt in einer Tonart mit höchstens `vz`
   Vorzeichen, und die Zahl der Aufgaben stimmt mit der Tabelle in Abschnitt 2 und mit dem Untertitel überein.

App-Texte versprechen dazu nichts Neues. In Doku und „Umgesetzt“ steht genau das: Sterne und Freischaltung
bleiben, außer den Sternen der entfallenen Stufe „Quintenzirkel“ (höchstens 3); der Karteikasten bleibt bis auf
den Eintrag zu dieser Stufe. Der Satz in ARCHITEKTUR, die Einstellung der Lehrkraft werde „beim Laden nie
stillschweigend geändert“, wird um die Ausnahme oben ergänzt (alte Voreinstellung → neue Voreinstellung).

Anzupassen: jede Stelle mit der Liste der Marker (`fresh()`, Tests – jetzt sechs), ARCHITEKTUR „Fortschritt“.

### 11. Statistik und gewichtete Auswahl

- **`statKey`s (neu im Paket)** je Gruppe, damit „Schwache Stellen“ und die gewichtete Auswahl greifen
  (`adapt.pickAmong` wie bei den Intervallen: die Gruppe wird gewichtet, der Zug in der Gruppe bleibt
  gleichverteilt; `ctx.heute`): Stufen 1–4 je Typ und Schlüssel („Dur-Dreiklang (Violin)“), 5–6 je Stellung
  („Sextakkord (Bass)“), 7–8 „Grundton im Sextakkord (Violin)“, 9–10 je Stufe („Stufe V in Dur“, seit der Prüfung „V. Stufe in Dur“, Abschnitt 15), 11–14 je Symbol
  („G7“), 15–16 je Stellung („Quintsextakkord“). Stufe mit und ohne Hilfen teilen sich den Eintrag; eine
  zweischrittige Aufgabe zählt nur richtig, wenn beide Schritte stimmen, und trägt keine Zeit ein (W-B2). Ein
  Test gleicht `statKey` der Aufgabe und `statOf` des Vorrats für alle Aufgaben ab; kein Text gleicht einem
  `statKey` eines anderen Pakets.
- Statistik „je Stufe“ und Sterne-Summe (64 Stufen, 192 Sterne) folgen aus dem Paket; die Überschrift der Gruppe
  heißt „Dreiklänge“. Notenkarte und Blitz bleiben unberührt.
- Der Hinweis zum Jahrgang in der Statistik zeigt die Tonarten-Auswahl mit (`klasseText`).

### 12. Feinplan je Schritt

Je Schritt ein eigener Opus-Agent, danach Prüfung und Korrektur; parallele Schritte in eigenen
`git worktree`-Ordnern mit der **festen Dateiaufteilung und dem Klassen-Vorsatz** unten, der Koordinator führt
zusammen und trägt „Umgesetzt“ ein. Vor jedem Commit `npm test`; Commits klein und sofort (LESSONS). Lokaler
Server je Agent auf eigenem Port 8100–8199. Keine Musiktheorie und keine Daten erfinden: Alles, was eine Stufe
zeigt oder sagt, steht in diesem Plan oder wird aus `music.js` gerechnet; Unklares als [OFFEN] in den Commit.

**Vorab festgelegt (gilt für alle Schritte):**
- **CSS:** Schritt 2 legt am Ende von `css/style.css` fünf leere, beschriftete Abschnitte an. Jeder Schritt
  schreibt nur in seinen Abschnitt und nur Klassen mit seinem Vorsatz:
  | Abschnitt | Vorsatz | Schritt |
  |---|---|---|
  | „Dreiklänge: Schritte“ | `dk-schritt-` | 3 |
  | „Dreiklänge: Hilfen“ | `dk-hilfe-` | 4 |
  | „Dreiklänge: Vorführung“ | `dk-demo-` | 5 |
  | „Dreiklänge: Notensatz“ | `dk-satz-` | 6 |
  | „Lehrkräfte: Tonarten“ | `lk-vz-` | 1 |
  Ein Test (Schritt 2) liest jeden Abschnitt und lässt dort nur Selektoren mit dem eigenen Vorsatz zu (dazu die
  vorhandenen Klassen `chord`, `ledger`, `acc`, `note` in „Notensatz“). Nach dem Zusammenführen läuft der Browser
  noch einmal über alle Hilfen.
- **Rechenkern `src/packs/dreiklang-kern.js`** (Schritt 2, danach von 3 bis 5 nur benutzt; fehlt etwas, meldet
  der Agent es dem Koordinator, statt die Datei zu ändern):
  - Vorrat: `vorrat(no, vz = 4)` → Liste; Einträge `{ clef, notes, root, key, … }` mit `type`, `inv`
    (Dreiklänge), `k`, `deg` (Stufen), `k`, `inv`, `fehlt` (Index des fehlenden Tons, nur Stufe 12), `art`
    (`"noten"` | `"symbol"`, nur Stufe 14).
  - `terzen(notes)` → z. B. `["gross", "klein"]` (Halbtöne 4/3 zwischen benachbarten Tönen der Schichtung),
    `TERZ_TEXT = { gross: "groß", klein: "klein" }`, `terzenText(notes)` → „groß – klein“.
  - `schichtung(notes)` → die Töne in Terzen von unten (über die Stammtöne, für drei und vier Töne; `null`, wenn
    es keine gibt), `reihenfolgen(notes)` → alle Drehungen als Namenslisten, `ueberBass(notes)` → Intervallzahlen
    über dem tiefsten Ton, `stellung(notes)` → 0 … 3.
  - `d7(k)` → vier Töne, `symbol(root)`, `tonartVon(root)` (Dur-Tonart, deren V. Stufe `root` ist),
    `tonartKnoepfe(k, rand)`, `D7_STELLUNGEN = ["Grundstellung", "Quintsextakkord", "Terzquartakkord",
    "Sekundakkord"]`, `D7_LABELS` (mit „(1. Umkehrung)“ …).
  - `SCHRITTE = { terzen: ["1 · Terzen", "2 · Name"], stellung: ["1 · Intervalle", "2 · Stellung"], grundton:
    ["1 · Terzen schichten", "2 · Grundton"], stufe: ["1 · Stufe", "2 · Dreiklang"], bauen: ["1 · Grundton",
    "2 · Terzen"], symbol: ["1 · Akkordsymbol", "2 · Tonart"], d7stellung: ["1 · Terzen schichten",
    "2 · Stellung"] }`, `ART` je Stufennummer, `statOf(no, item)`.
- **Felder der Aufgabe, die parallele Schritte lesen** (Schritt 2 setzt sie schon; LESSONS zu `q.spruch`):
  `q.item` (der Eintrag des Vorrats, unverändert), `q.clef`, `q.helpMarks`, `q.statKey`. Die Engine ruft
  `level.demo(q)` ohne Spielstand; jede Vorführung liest nur `q.item` und `q.clef`. Hilfen hängen nicht von der
  Aufgabe ab (gleiches HTML für alle Aufgaben einer Stufe; die Klaviatur baut die Engine aus `q.helpMarks`).
- **Namen der Exporte** (Gerüste in Schritt 2, liefern schon gültige, schlichte Ausgaben):
  `dreiklang-hilfen.js`: `terzTabelle`, `typenTabelle`, `stellungTabelle`, `terzenreihe`, `stufenTabelle`,
  `symbolZeile`, `d7StellungTabelle`, `d7TerzenZeile` (seit der Prüfung von Schritt 2); `dreiklang-demo.js`: `terzenDemo`, `stellungDemo`, `grundtonDemo`,
  `stufenDemo`, `d7Demo`, `symbolDemo`, `d7StellungDemo`, `boards`, dazu `circleRing`, `circleHtml` (der Ring,
  unverändert aus `akkorde.js`).
- **Vorhandene Tests, die Stufen, IDs oder Zahlen des alten Pakets festhalten** (mit `grep` am Stand adc79cf
  gesucht; jeder ist einem Schritt zugeordnet; vor dem Bau noch einmal `grep -rn "akkorde\|Dreikl" test/` und
  `grep -rn readFileSync test/`):
  | Datei | Stelle | Schritt |
  |---|---|---|
  | `test/packs/akkorde.test.js` | ganz: Notensatz-Tests → `test/chord.test.js`, Paket-Tests → `test/packs/dreiklang.test.js` („sechs Stufen“, Knopfzahlen, Stufe 5 Quintenzirkel entfällt, Ring-Tests bleiben) | 2 |
  | `test/engine.test.js` | Import; `usesNames` (`["akkorde-3"]` → 8, 11, 12); Tabelle `want` zu `okWaits` (`akkorde-3` … `-6`); `originText` „Dreiklänge · Stufe 6“ | 2 (Werte von `want` für die neuen Stufen: 3) |
  | `test/klasse.test.js` | `dranFor` (5, 6, 7 …), `klasseOffen`, `sections`/`nextUp` (`akkorde-5`, `-6`), Links mit `akkorde:n`, „`akkorde:7` ist ungültig“ | 2 (neue Tests zu `vz`: 1, nur anhängen) |
  | `test/repeat.test.js` | `due`/`reviewPlan` mit `akkorde-1`, ganze Tabelle der Voraussetzungen (54 → 64 Stufen, Zeilen `akkorde-*`), `skill`-Texte, `guess`-Liste, `basicsOffer`/`afterBasics` mit `akkorde-1`/`-2`, „30 Stufen im Kasten“ → 32, Ausnahmeliste „stepNeeds hat so viele Einträge wie Schritte“ | 2 (Ausnahmeliste wieder entfernen: 3) |
  | `test/repeat.sim.test.js` | `akkorde-3` | 2 |
  | `test/store.test.js` | Import, `OLD_ORDER`, Paketreihenfolge, Stände mit `akkorde-1`/`-3`, Liste der Marker | 2 (neue Tests zu `setKlasse` mit `vz`: 1, nur anhängen) |
  | `test/noten-paket.test.js`, `test/noten-umstellung.test.js` | Kanten `akkorde-1`/`-3` → `noten-15`; `akkorde`-IDs als Beispiel „anderes Paket“ | 2 |
  | `test/sprueche.test.js` | Import von `circleRing`, `circleHtml`, Lerntafel „Quintenzirkel“ | 2 |
  | `test/views/home.test.js` | `continueText`, `reviewListText`, Abschnitte mit Jahrgang (`["akkorde", 6]`, `akkorde-5`/`-6` als „jetzt“) | 2 |
  | `test/views/learn.test.js` | Tafeln je Reiter (`akkorde: { both: [...] }`), Reiter mit Schlüsselwahl | 2 (endgültige Tafelliste: 5) |
  | `test/views/lehrkraft.test.js`, `test/qr.test.js` | Links mit `akkorde:n` (neu: `dreiklang:n`; ein alter Link bleibt als Test der Umrechnung), längster Link (jetzt mit `vz`) | 2 (Auswahl `#tVz`: 1) |
  | `test/views/practice.test.js` | `perLevelLine`, `needLabel`, `placesText`, `reviewLine`, `practiceOffer`, `needOffer`, `resultLine` mit `akkorde`-IDs | 2 |
  | `test/packs/tonleitern.test.js`, `test/store.test.js` | Liste der Paket-IDs | 2 |
  | `test/sw.test.js` | PRECACHE (liest das Verzeichnis; `sw.js` anpassen) | 2 |
  | `test/views/practice.test.js` | Liste `two` der zweischrittigen Stufen (Test zu `startHint`) | 3 (in der Prüfung von Schritt 2 ergänzt) |
  | `test/engine.test.js` | Tabelle `NOTEN_SCHRITTE` zu `levelNoteSteps` (Stufe 11 bekommt Noten-Schritte) | 3 (ergänzt) |
  | `test/packs/dreiklang-hilfen.test.js` | Gerüst-Test der Hilfen (aus `dreiklang.test.js` herausgezogen) | 4 (ergänzt) |
  | `test/packs/dreiklang-demo.test.js` | Gerüst-Test der Vorführungen, Lerntafeln „wie bisher“ (herausgezogen) | 5 (ergänzt) |
  | `test/repeat.test.js` | Ausnahme „`tonleitern-11` trägt `skill` ohne Verweis“ | 8 (ergänzt) |
  Regel dazu (LESSONS): Erwartungen nur dort ändern, wo die neue Nummerierung oder der neue Aufbau es begründet;
  nach der Umnummerierung jede Testdatei einzeln laufen lassen (`timeout 100 node --test <Datei>`), Ersetzungen
  über eindeutige Textstellen.

#### Schritt 0 – Engine: Notenzeile je Schritt, Untertitel als Funktion (parallel zu Schritt 1)
- Dateien: `src/engine.js`, `src/views/home.js` (nur der Untertitel der Stufe über `textOf`),
  `test/engine.test.js`, `test/views/home.test.js` (beide nur anhängen). Nicht: Pakete, `store.js`, `klasse.js`,
  `index.html`, CSS.
- Inhalt: Abschnitt 6 „Engine-Erweiterungen“.
- Akzeptanz: die 630 Tests unverändert grün (kein vorhandener Test wird angepasst; vorher `grep -rn readFileSync
  test/`); neue Tests mit einer Probe-Stufe: Schritt 2 mit `svg` ersetzt die Zeile (nach Schritt 1 richtig und
  nach „Weiter zu Schritt 2“), ohne `svg` bleibt sie; `revealSvg` gewinnt nach der letzten Antwort; Untertitel
  als Text und als Funktion. Browser (420 und 320 px): eine vorhandene zweischrittige Stufe (Intervalle 3, Noten
  lesen 11) verhält sich wie vorher.
- **Umgesetzt (27.11.2026).** Wie geplant (3d17204, 7a250da): `stepSvg(q, i)`, `revealedSvg(q, step)`, Ersetzen der
  Zeile beim Schrittwechsel, `level.subtitle` über `textOf` mit `{ state, notes }`. Der Ausweg aus Abschnitt 6 wird
  nicht gebraucht.
- **Geprüft (27.11.2026, Fable): bestanden, kein A-Befund, ein B-Befund (Testlücke) behoben.** 636 Tests grün (630 +
  5 + 1), jede Datei einzeln mit `timeout` und `npm test`. Nur die vier Dateien des Schritts geändert, Tests nur
  angehängt; keine Datei von Schritt 1 berührt.
  - Vorhandene Stufen unverändert, unabhängig nachgeprüft: eigener Vergleich gegen `adc79cf` (Arbeitsbaum daneben)
    mit festem Zufall im Ersatz-DOM – alle 54 Stufen, Eingabe Buchstaben und Klaviatur, je drei Zufallsfolgen (324
    ganze Runden, 4392 Antworten zufällig richtig und daneben): jede Setzung der Notenzeile, Rückmeldung, Knöpfe,
    „Weiter zu Schritt 2“/„Nächste Aufgabe“, Ergebnis und beide Formen jeder Stufenkarte ohne Unterschied. Keine
    vorhandene Aufgabe bringt `steps[i].svg` mit, kein vorhandener Untertitel ist eine Funktion.
  - Tests gegen den Code geprüft (acht Veränderungen am Code, je ein Lauf): sieben ließen mindestens einen Test
    scheitern. **B1:** `q.svg` statt `stepSvg(q, 0)` beim Erscheinen der Aufgabe blieb grün – die Zeile eines
    ersten Schritts war nur an der reinen Funktion geprüft, nicht im Ablauf. Test ergänzt (f33f05b).
  - Fokus und Tastatur am Code: Ersetzt wird nur der Inhalt von `#pStaff` (kein `tabindex`, nichts Fokussierbares
    darin), nach dem Aufheben der Sperre und vor dem Neuaufbau der Antworten; der Fokus-Weg (`keepFocus`,
    `resume`) ist unberührt.
  - **Nicht geprüft: der echte Browser.** Der Prüfer durfte in seiner Umgebung keinen Server für diesen Zweig
    starten; die Browser-Läufe (420 und 320 px) stehen nur im Commit des Umsetzers (3d17204). Nachholen spätestens
    in der Prüfung von Schritt 2 mit den ersten echten Zeilen je Schritt (LESSONS: Fokus-Regeln im echten Browser).
  - C, für die Schritte 2 und 3 (kein Fehler in Schritt 0): (1) Die Zeile eines Schritts braucht dieselbe Höhe
    (`viewBox`) wie `q.svg`, sonst springen die Antwortknöpfe beim Wechsel – bei 320 px messen. (2) `#pStaff` ist
    kein `aria-live`-Bereich und jede Zeile heißt „Notenzeile“: Bildschirmleser erfahren den Wechsel nur über den
    Fragetext des Schritts, der Text muss also sagen, was neu zu sehen ist. (3) Hilfen und „Vorführen“ bekommen
    `q`, nicht die Zeile des Schritts – wer dort die Schichtung zeigen will, baut sie selbst. (4) Im Wechsel prüft
    die Engine nur `q.steps[r.step].svg`, `stepSvg` wird dort nicht gerufen; gleichwertig, solange die Zeile nur
    an diesen drei Stellen gesetzt wird.

#### Schritt 1 – Tonarten-Auswahl und Umstellung vorbereiten (parallel zu Schritt 0)
- Dateien: `src/klasse.js` (nur `vz`: Konstanten, `vzOf`, `parseLink`, `buildLink`, `sameKlasse`, `klasseText`;
  die Tabelle `DRAN` bleibt bis Schritt 2), `src/store.js` (`setKlasse`/`clearKlasse` mit `vz`;
  `MIGRATION_DREIKLANG`, `RENAMED_AKKORDE`, `ENTFALLEN_AKKORDE`, `DRAN_AKKORDE`, `migrateDreiklang(s)` als
  Funktion fertig und getestet, aber noch **nicht** in `migrateAll` und `fresh()`), `src/views/lehrkraft.js`,
  `index.html` (nur die Karte „Was ist dran?“ der Seite „Für Lehrkräfte“ und der Satz „Der Link enthält nur …“),
  `src/app.js` (nur falls der Dialog `vz` nicht von selbst zeigt), `css/style.css` Abschnitt „Lehrkräfte:
  Tonarten“ (`lk-vz-`; hier selbst anlegen, Schritt 2 lässt ihn stehen), Tests: `test/klasse.test.js`,
  `test/store.test.js`, `test/views/lehrkraft.test.js`, `test/qr.test.js` (alle nur anhängen), neu
  `test/dreiklang-umstellung.test.js`.
- Inhalt: Abschnitt 9 „Tonarten-Auswahl“ ganz; Abschnitt 10 als Funktion.
- Tests: Rundlauf `parseLink(buildLink(…))` für alle Jahrgänge × Zweig × `vz` 2 … 7; jede ungültige Form von
  `vz` wird verworfen; `sameKlasse`, `klasseText`; `setKlasse` hebt die Marke wie bisher und speichert `vz`;
  Zusagen 1 bis 5 und der Teil „Wechsel von `vz` schließt nichts“ aus Zusage 7 gegen einen Stummel des neuen
  Pakets (16 Stufen der Reihe nach, Hilfen in den ungeraden); der längste Link mit `vz` passt in den QR-Code.
  (Gebaut: Die Tests zu `setKlasse` stehen in `test/klasse.test.js`, der längste Link in
  `test/views/lehrkraft.test.js`; `test/store.test.js` und `test/qr.test.js` blieben unberührt.)
- Akzeptanz: alle vorhandenen Tests grün; Browser: Seite „Für Lehrkräfte“ bei 320 und 420 px, hell und dunkel –
  Auswahl, Link, QR-Code, Rücksetzen auf die Voreinstellung; Link mit `vz=3` auf einem zweiten Profil
  übernehmen, Dialog nennt „Tonarten bis 3 Vorzeichen“.
- **Umgesetzt (27.11.2026, Zweig `wt-13-1`, 927e28c und f164dfc):** wie oben, mit der kanonischen Form von `vz`
  (Abschnitt 9). `migrateDreiklang` ist fertig, aber nicht in `migrateAll` und nicht in `fresh()`.
- **Geprüft (Fable, 27.11.2026):** kein A-Befund, kein B-Befund am Code. Abweichung „`vz` nur bei ≠ 4“
  angenommen und oben eingetragen. Tabellen (`RENAMED_AKKORDE`, `ENTFALLEN_AKKORDE`, `DRAN_AKKORDE`, Ausnahme alte
  → neue Voreinstellung, Merker `offen`, `current` auf der entfallenen Stufe) mit Abschnitt 10 und mit dem alten
  `src/packs/akkorde.js` abgeglichen (sechs Stufen der Reihe nach, kein `requires`, keine Hilfen). Gegenproben
  am echten Quelltext: 24 einzelne Veränderungen in `store.js`, `klasse.js` und `lehrkraft.js` (falsches Ziel,
  falsche Zahl in `DRAN_AKKORDE`, ohne Ausnahme, ohne Merker, alt 5 bleibt, `current` falsch, Kasten oder
  `basics` nicht umbenannt, ohne Marker, `vz` nicht gespeichert, nicht geprüft, immer im Link, in `sameKlasse`,
  `klasseText` oder `isPreset` vergessen …) – jede lässt mindestens einen Test scheitern. Browser (320 und
  420 px, hell und dunkel): Auswahl mit Beschriftung und Beschreibung (`label`, `aria-describedby`), Fokus-Umriss
  3 px, Link, Rücksetzen bei Jahrgang, Zweig und Voreinstellung, Dialog „…, Tonarten bis 7 Vorzeichen“, gleicher
  Link fragt nicht noch einmal, Link nur mit anderem `vz` fragt wieder; kein Überlauf, keine Konsolenfehler.
  CSS-Abschnitt nur mit `lk-vz-`. Nachgezogen: `current` in der Prüfung zu Zusage 5 über jede Marke 0 bis 6.
  C-Hinweise für später: (1) Bis Schritt 2 nennt die Seite „Stufen 9 bis 16 von „Dreiklänge““, obwohl das Paket
  noch sechs Stufen hat – der Zweig geht erst nach Schritt 8 hinaus; Test dazu in Schritt 2 (Abschnitt 9).
  (2) Ist nur die Tonarten-Auswahl geändert, zeigt die Seite „Eigene Auswahl: Im Link stehen nur die
  Abweichungen …“, während Dialog und QR-Beschriftung dann nicht „eigene Auswahl“ sagen (dort heißt es nur
  „Tonarten bis n Vorzeichen“) – sachlich richtig, im Wortlaut uneinheitlich; in der Prüfung nach Schritt 8
  ansehen. (3) Die Zeile zum Jahrgang auf der Startseite und in der Statistik wird mit „Tonarten bis n
  Vorzeichen“ länger (bei 320 px mehrzeilig, kein Überlauf) – in Schritt 8 die Startseite mit Jahrgang
  und `vz` ≠ 4 mitmessen. (4) KONZEPT, README und ARCHITEKTUR nennen die Tonarten im Satz „Der Link enthält nur
  …“ erst ab Schritt 8.

#### Schritt 2 – Paket-Gerüst und Umnummerierung (nach 0 und 1; allein)
- Dateien: neu `src/chord.js` (Notensatz unverändert aus `akkorde.js`), `src/packs/dreiklang.js`,
  `dreiklang-kern.js` (in diesem Schritt fertig), `dreiklang-hilfen.js` und `dreiklang-demo.js` (Gerüste mit den
  endgültigen Namen), `src/packs/akkorde.js` **entfällt**, `src/packs/index.js`, `src/klasse.js` (Tabelle,
  Kommentar, `mug`, alte Paket-ID in `parseLink`), `src/store.js` (nur: `migrateDreiklang` in `migrateAll`,
  Marker in `fresh()`), `src/views/learn.js` (nur `LEARN_TABS`), `sw.js` (nur `PRECACHE`), `css/style.css` (nur
  die vier leeren Abschnitte „Dreiklänge: …“), alle Tests der Tabelle oben.
- Inhalt: die 16 Stufen aus Abschnitt 2 mit Vorräten (auch je `vz`), Titeln, Untertiteln, Hinweisen, `helps` mit
  `helpsTitle`/`helpText`/`helpTable` aus dem Gerüst, `demo` aus dem Gerüst, `VORAUSSETZUNGEN` (Abschnitt 7),
  `statKey` und gewichtete Auswahl (Abschnitt 11), Jahrgangstabelle (Abschnitt 9), Lerntafeln „Dreiklangstypen“
  und „Quintenzirkel“ wie bisher. Alle Stufen in diesem Schritt noch **einschrittig** (die Stufen mit Hilfen
  warten schon auf „Nächste Aufgabe“ und fragen bis Schritt 3 nur ihren zweiten Schritt).
- Tests: Zahl jedes Vorrats für jedes `vz` (Tabellen in Abschnitt 2), Stufe 5 = 6 = 7 = 8 im Vorrat, die 15
  Dominantseptakkorde Ton für Ton (4, 3, 3 Halbtöne; Symbol; Tonart), jede Aufgabe von 12 hat genau eine Lösung,
  keine Aufgabe doppelt; Tabelle der Kanten als Ganzes (64 Stufen), kein Kreis, jedes Ziel ohne Hilfen; `boxIds`
  32 Stufen; alte Stände durch `load` mit dem echten Paket – Zusagen 1 bis 7 gegen `PACKS`; alte Links;
  CSS-Vorsätze; PRECACHE.
- Akzeptanz: `npm test` grün; Browser: jede der 16 Stufen startet und läuft eine Runde (vz 2, 4 und 7), Hilfen
  gehen auf, alter Spielstand (alle sechs geschafft; nur 1 und 2; 4 geschafft und 5 aktuell; mit Jahrgang 7) wird
  richtig umgestellt, „Heute“ und Statistik zeigen die neuen Stufen; andere Pakete unverändert.
- **Umgesetzt (27.11.2026, 3a996ce, c7b88c8, 1a4edce, c4a17d7; eingetragen von der Prüfung).** Wie geplant: `src/chord.js`
  (Notensatz unverändert aus `akkorde.js`, Funktion für Funktion verglichen), `dreiklang-kern.js` fertig,
  `dreiklang.js` mit 16 einschrittigen Stufen, Gerüste `dreiklang-hilfen.js` und `dreiklang-demo.js` mit den
  endgültigen Namen, `akkorde.js` entfernt, Jahrgangstabelle (5: 0, 6: 8, ab 7: 14, MuG ab 7: 16), alte Links
  `dran=akkorde:m` über `DRAN_AKKORDE` (die Tabelle steht jetzt in `klasse.js`, `store.js` reicht sie weiter),
  `migrateDreiklang` in `migrateAll` und Marker in `fresh()`, Reiter-ID `dreiklang`, PRECACHE, vier leere
  CSS-Abschnitte. 689 Tests (670 + 19). Abweichungen des Umsetzers, in der Prüfung entschieden:
  1. *Ersatz-Ablenker in Stufe 14 für Ges7 (vz 7)* – übermäßiger Dreiklang mit kleiner Septime „Ges – B – D – Fes“,
     nur damit es drei Knöpfe sind: **angenommen** (Abschnitt 6). Die Tonfolge ist richtig geschrieben (Terzen nach
     Buchstaben, 4 + 4 + 2 Halbtöne, Grundton–Septime 10), kein Doppelvorzeichen, klingt nicht wie die richtige
     Antwort und steht ohne Namen da. Die drei Knöpfe unterscheiden sich in Quinte (Des/D) und Septime (Fes/F) –
     gefragt ist dasselbe Wissen wie bei den anderen Symbolen. Ein Test hält fest, dass der Ersatz nur bei Ges7
     steht.
  2. *Weiches Trennzeichen in den Titeln mit „Dominantseptakkord“* (`Dominant\u00adseptakkord`): **angenommen**. Das
     Wort allein ist in der Titelschrift 168 px breit und schob die Startseite bei 320 px auf 335 px; die Trennung
     „Dominant-septakkord“ ist richtig. Folge für spätere Schritte: Titel nie mit einem hingeschriebenen Wort
     vergleichen oder durchsuchen (Statistik, Skripte, Tests) – das Zeichen steht mitten im Wort.
  3. *Gedrehte Stufen-Tabelle im Gerüst* (je Stufe eine Zeile): **als endgültige Form entschieden** (Abschnitt 3).
  4. *Text-Tabellen der Hilfen als schlichte Tabelle statt Kästchen* (`tt-box` ist für kurze Zahlen gebaut),
     Spaltenkopf „über dem / tiefsten Ton“ zweizeilig, Terzenreihe ohne Zeilenbeschriftung: **angenommen als
     Gerüst**; Schritt 4 baut die endgültige Form mit eigenen Klassen (`dk-hilfe-`), nicht mit `tt-…`.
  5. *`skill` von `tonleitern-11` bleibt stehen*, obwohl nach dem Wegfall von „Quintenzirkel“ keine Stufe mehr
     darauf zeigt (Ausnahme im Test „skill genau an den Stufen, auf die verwiesen wird“): **angenommen bis
     Schritt 8** – dort die Zeile in `tonleitern.js` und die Ausnahme im Test entfernen (ohne sichtbare Wirkung:
     `skill` wird nur an Zielen gelesen).
  6. *Stufen mit Hilfen fragen bis Schritt 3 nur ihren zweiten Schritt* (so im Plan); in Stufe 13 nennt die Frage
     deshalb vorerst das Symbol. *Stufe 14, Art „Symbol“:* die Zeile ist leer, das Symbol steht nur in der Frage,
     bis `symbolSvg` aus Schritt 6 da ist.
- **Geprüft (27.11.2026, Fable): bestanden nach Korrektur – kein A-Befund, fünf B-Befunde behoben, 692 Tests grün**
  (689 + 3; jede Datei einzeln mit `timeout` und `npm test`).
  - **Musiktheorie unabhängig nachgerechnet** (eigenes Skript mit von Hand geschriebenen Tabellen der 15
    Dur-Tonarten, ihrer Tonleitern, der 15 Dominantseptakkorde und der deutschen Namen – nicht mit den Rechenwegen
    aus `music.js`): alle 16 Stufen × vz 2 bis 7, jeder Eintrag jedes Vorrats über `question` gezogen, je drei
    Zufallsfolgen für die Knöpfe; 599 350 Einzelprüfungen, kein Fehler. Geprüft: Zahl jedes Vorrats (Tabellen in
    Abschnitt 2), keine Aufgabe doppelt, Töne aufsteigend in Terzen und innerhalb einer Oktave, tiefster Ton in der
    Lage −2 bis 4, höchster höchstens Lage 10; Typ aus den Halbtönen (4 + 3 Dur, 3 + 4 Moll, 3 + 3 vermindert,
    4 + 4 übermäßig); Stellung aus den Intervallen über dem tiefsten Ton (3 5, 3 6, 4 6; 3 5 7, 3 5 6, 3 4 6, 2 4 6)
    gegen die Namen Sext-, Quartsext-, Quintsext-, Terzquart-, Sekundakkord; Stufendreiklänge leitereigen mit I, IV,
    V Dur, II, III, VI Moll, VII vermindert; Dominantseptakkord = die Tabelle in Abschnitt 2, 4 + 3 + 3 Halbtöne,
    Septime 10, Grundton = V. Stufe, alle Töne leitereigen; Symbole deutsch (H7, B7, Fis7, Es7 …); jede Antwort
    genau einmal unter den Knöpfen, `check` nimmt genau sie; in Stufe 11 und 12 zählt die Schreibweise (keine
    Klaviatur); Texte von Frage, `display` und `reveal` nennen Ton, Stufe und Tonart richtig; Tonarten-Knöpfe sind
    vier Nachbarn im Quintenzirkel; alle Ablenker der Stufe 14 stehen auf demselben Grundton und sind in Terzen
    geschrieben. Oktaven in Helmholtz-Schreibweise kommen nur in der Lerntafel „Dreiklangstypen“ vor (wie bisher).
  - **Gegenproben am echten Quelltext** (in einer Kopie des Repos): 57 einzelne Veränderungen an Kern, Paket,
    `klasse.js`, `store.js`, CSS, `sw.js`, `learn.js`, `index.html` (falscher Stufentyp, Septime eine Stufe tiefer,
    Symbol ohne deutschen Namen, Tonart fehlt, Umkehrungsnamen vertauscht, Grundton falsch, seltene Schreibweisen
    zugelassen, vz ohne Wirkung, falsche Jahrgangszahl, alter Link ohne Umrechnung, Umstellung aus oder an falscher
    Stelle, fremde CSS-Klasse …) – 54 ließen mindestens einen Test scheitern. **B1 (Testlücken, a2c3beb):** grün
    blieben „Antwort von Stufe 12 ist immer der Grundton“ (geprüft war nur der fehlende Grundton), „Ersatz-Ablenker
    auch bei Es7, As7, Des7, Gis7“ und „statKey der Stufen 13/14 je Stellung statt je Symbol“; dazu vier
    Veränderungen an Texten der Auflösung (Stufe, Ton unten, V. Stufe). Tests ergänzt: jede Tonart × jeder fehlende
    Ton, Zahl der Knöpfe je Symbol, statKeys 12 bis 14, Auflösung der Stufen 9, 10, 13 bis 16 über jeden Eintrag.
  - **B2 (Fokus; nicht aus Schritt 2, in allen Stufen mit Auswahlknöpfen schon vorher vorhanden; bf2aad0):** `showChoices` baut die Knöpfe
    bei jedem Schrittwechsel und zu jeder Aufgabe neu; der Fokus fiel auf `<body>`. Jetzt meldet `showChoices` den
    Neuaufbau, `showQuestion` und der Schrittwechsel halten den Fokus im Antwortbereich (`keepFocus`). Test über
    Probe-Stufen und über jede Stufe mit Auswahlknöpfen aus `PACKS` (scheitert ohne die Korrektur und ohne jede
    ihrer zwei Stellen); das Ersatz-DOM der Tests ersetzt jetzt wie ein Browser bei jeder Zuweisung an `innerHTML`
    die Kinder. Im Browser mit der Tastatur bei 320 px (Tab, Enter): Intervalle 3, Tonleitern 4, Dreiklänge 2, 9, 13
    – nach jedem Schrittwechsel und jeder neuen Aufgabe liegt der Fokus auf `#pAnswers`, ein Tab führt zum ersten
    Antwortknopf. Andere Pakete sonst unverändert: `node docs/screens/vergleich.mjs c4a17d7` (neu, 34bf0c1; 512
    Runden über alle 64 Stufen) zeigt außer dem Fokus nur die beabsichtigte Änderung an den Hilfen von Stufe 11.
  - **B3 (Stufe 11, b59bb08):** Bei Ces-Dur im Violinschlüssel war auf der Hilfe-Klaviatur nichts markiert (ces' liegt
    unter c'). Die Klaviatur beginnt jetzt mit dem C auf oder unter dem Grundton der Tonart; Test über jede Aufgabe
    der Stufen 1, 3, 11, 13 bei jedem vz. Dabei gefunden und an Schritt 4 übergeben: Die Septime liegt in fünf
    Tonarten außerhalb der Klaviatur (Abschnitt 3).
  - **B4 (Startkarte 8, b59bb08):** erster Knopf mit Empfehlung bei 320 × 640 unter dem Menü; Hinweis gekürzt
    (Abschnitt 2). Alle 16 Startkarten mit und ohne Empfehlung gemessen: erster Knopf überall ganz im ersten
    Bildschirm (unterer Rand höchstens 564, Grenze 580).
  - **B5 (Dateiaufteilung, b59bb08):** Die Tests der Gerüste lagen in `test/packs/dreiklang.test.js` (Datei von
    Schritt 3) – die Schritte 4 und 5 hätten sie dort ändern müssen. Sie stehen jetzt in
    `test/packs/dreiklang-hilfen.test.js` und `test/packs/dreiklang-demo.test.js`; der Test zur Verdrahtung der
    Hilfen vergleicht mit dem, was `dreiklang-hilfen.js` liefert. Die Dateilisten der Schritte 3 bis 8 sind unten
    ergänzt.
  - **Browser (Chrome, 320 × 640, hell und dunkel):** jede der 16 Stufen eine ganze Runde bei vz 4, die Stufen 9 bis
    16 auch bei vz 2 und 7 (32 Runden, 320 Aufgaben, richtig und daneben gemischt): Untertitel mit der Auswahl, jede
    Aufgabe in einer Tonart mit höchstens vz Vorzeichen, Hilfen der acht Stufen offen, kein Überlauf, keine
    Konsolenfehler. Alte Spielstände (alle sechs geschafft mit Karteikasten; nur 1 und 2; 4 geschafft und 5 aktuell;
    Jahrgang 7 mit alter Voreinstellung): Sterne, `current`, Kasten (ohne „Quintenzirkel“), `dran` 6 → 14, „Jetzt
    dran“ 9 bis 14, „Schon dran gewesen“ 1 bis 8, „Darüber hinaus“ 15 und 16; Statistik 15 von 192 Sternen.
    `ueberlauf.mjs` als Kopie mit den neuen IDs (das Skript im Repo nennt noch `akkorde-1`/`-6` und bricht ab –
    Schritt 7): 320 px (dunkel) und 420 px (hell) je 0 Treffer,
    0 Überlappungen, 0 Konsolenfehler, Selbsttest in Ordnung (420 px am 30.11.2026 nachgeholt).
  - **Jahrgang, Links, Umstellung:** Tabelle, `mug`, Umrechnung alter Links (auch `akkorde` und `dreiklang` im selben
    Link → verworfen), Reihenfolge in `migrateAll` und Marker in `fresh()` am Code und über die Gegenproben geprüft;
    Zusagen 1 bis 7 laufen gegen das echte Paket (`load` mit `PACKS` über alle 3⁶ Stände).
  - **C (kein Fehler, für später):** (1) Notensatz der Vierklänge: Köpfe im Sekundabstand liegen übereinander
    (Stufen 15/16), vier Vorzeichen stehen eng – beides Schritt 6; bis dahin sind 15/16 nicht lesbar. (2) Bei 320 × 640
    liegt der unterste Antwortknopf der ersten Aufgabe in Stufe 11 (599) und 16 (592) unter der Grenze 580 – wie
    schon bei „Noten lesen“ 12 (600); Schritt 3 misst nach seinen Texten neu. (3) Die Tonarten-Knöpfe verraten an
    den Rändern den Platz: Ces-Dur steht immer vorn, Cis-Dur immer hinten (nur bei vz 7); bei kleinem vz stehen auch
    Tonarten außerhalb der Auswahl als Ablenker da (D-Dur bei vz 2 neben A, E, H) – in der Prüfung aus drei
    Perspektiven ansehen. (4) Nach der letzten Aufgabe liegt der Fokus auf `<body>`, bis die Ergebniskarte ihn
    übernimmt (ein Tab führt zum ersten Knopf der Karte) – vorhanden, nicht Teil von B2. (5) `docs/screens/*.mjs`
    laufen bis Schritt 7 nicht (alte IDs).

#### Schritt 3 – Zweischrittige Aufgaben und Rückmeldungen (parallel zu 4, 5, 6, 7)
- Dateien: `src/packs/dreiklang.js` (Aufgaben, Texte), `test/packs/dreiklang.test.js`, `test/engine.test.js`
  (nur die Zeile `want` zu `okWaits` und die Tabelle `NOTEN_SCHRITTE` zu `levelNoteSteps`), `test/repeat.test.js`
  (nur die Ausnahmeliste zu `stepNeeds`), `test/views/practice.test.js` (nur die Liste `two` der zweischrittigen
  Stufen), `css/style.css` nur Abschnitt „Dreiklänge: Schritte“ (`dk-schritt-`). Nicht: Kern, Hilfen, Vorführung,
  `chord.js`, `test/packs/dreiklang-hilfen.test.js`, `test/packs/dreiklang-demo.test.js`.
- Aus der Prüfung von Schritt 2 (verbindlich):
  - In `dreiklang.js` bleibt der Block „Hilfen und Vorführungen“ (`H`: welche Bausteine je Stufe, `helpsTitle`,
    `helpText`, `demo`) unverändert – ein Test hält ihn fest; `q.item`, `q.clef`, `q.helpMarks`, `q.helpFrom`
    (Stufe 11) und `q.statKey` bleiben, wie sie sind.
  - `twoSteps` hängt an jede Startkarte „Beide Schritte müssen stimmen.“ an (`startHint`): alle acht Startkarten
    mit und ohne Empfehlung neu messen (Stand Schritt 2, erster Knopf unten: höchstens 564 bei Grenze 580 – Stufe 8;
    die Stufen mit Hilfen liegen bei 492 bis 543), dazu den untersten Antwortknopf der ersten Aufgabe jeder Stufe
    (Stufe 11: 599, Stufe 16: 592; nach „Nächste Aufgabe“ rückt die Zeile ins Bild).
  - Tests über jeden Eintrag des Vorrats mit `frageZu(level, vz, i, n)` (in `test/packs/dreiklang.test.js`), nicht
    über `find()`; die Erwartung aus `music.js` neu rechnen. Der Test „Auflösung nennt Stufe, Ton unten und V. Stufe
    richtig“ wird mit den neuen Texten angepasst, nicht gestrichen.
  - Titel tragen ein weiches Trennzeichen: Texte, die einen Titel nennen, über `level.title` bilden.
  - Die Zeile eines Schritts hat dieselbe Höhe (`viewBox`) wie `q.svg` (Test dazu vorhanden, auf `steps[i].svg`
    ausdehnen); der Fragetext von Schritt 2 sagt, was neu zu sehen ist (Schritt 0, C-Hinweise 1 und 2).
  - Der Fokus bleibt beim Schrittwechsel im Antwortbereich (Engine, bf2aad0) – im Browser mit Tab und Enter in
    Stufe 7, 11 und 15 nachprüfen (dort wechselt auch die Notenzeile).
- Inhalt: Abschnitt 6 „Die Schritte je Stufe“: `steps` (mit `svg` in 7, 11, 15), `ok`/`bad`, `display`,
  `reveal`, `revealSvg`, `partial`, `twoSteps`, Untertitel „· zwei Schritte · mit Hilfen“.
- Tests (über **alle** Aufgaben jeder Stufe und jedes `vz`, nicht Stichproben): Schritt 1 und 2 eindeutig (genau
  ein richtiger Knopf, kein Knopf doppelt, nie weniger als zwei); genau eine Reihenfolge ist eine Terzschichtung;
  kein Text nach Schritt 1 enthält die Antwort von Schritt 2 als Antwort (Stufe 7: nicht „Grundton“; 13: nicht
  die Tonart; 15: nicht die Stellung); die Frage von Schritt 2 nennt das Ergebnis von Schritt 1; Knöpfe mit
  Namen in der Reihenfolge der Stammtöne; der richtige Knopf steht über den Vorrat verteilt auf jedem Platz;
  alle Aufgaben einer Stufe haben dieselbe Folge von Schrittarten (`stepInput`), `question` kommt ohne
  `ctx.state` aus; `okWaits` wie Abschnitt 6; Wortliste (`texte.test.js`).
- Akzeptanz: Browser 420 und 320 px, hell und dunkel: in jeder der acht Stufen eine Aufgabe ganz richtig, eine
  mit Schritt 1 daneben (Teilerfolg), eine mit Schritt 2 daneben; Tastatur (Ziffern, Namen + Enter);
  Startkarten gemessen; keine Konsolenfehler.

- **Umgesetzt (30.11.2026, 09cca7e; eingetragen von der Prüfung).** Wie geplant: die acht Stufen mit Hilfen fragen in
  zwei Denkschritten (`q.steps`, `twoSteps`, Untertitel „· zwei Schritte · mit Hilfen“) – 1/3 Terzen → Name, 5
  Intervalle → Stellung, 7 Terzen schichten → Grundton, 9 Stufe → Dreiklang, 11 V. Stufe → dritte Terz (Namensraster in
  beiden Schritten, Schritt 1 mit leerer Zeile, ab Schritt 2 der Dur-Dreiklang; Startkarte mit dem Dreiklang), 13
  Akkordsymbol → Tonart, 15 Terzen schichten → Stellung. Ab Schritt 2 der Stufen 7 und 15 steht neben dem Akkord die
  Schichtung in Violett mit der Marke „in Terzen“ (`schichtungSvg`, Klassen `dk-schritt-`). Texte nach Schritt 1 ohne
  die Antwort von Schritt 2, die Frage von Schritt 2 nennt das Ergebnis von Schritt 1, `partial`, `display`, `reveal`
  mit dem Weg; auch die Auflösung der Stufen ohne Hilfen nennt den Weg; Tonika, Subdominante, Dominante nur in der
  Auflösung der Stufen I, IV, V (Abschnitt 13, 5 a). Abweichungen vom Wortlaut des Plans, in der Prüfung angenommen:
  (1) die Frage von Schritt 2 der Stufen 7 und 15 beginnt mit „Rechts daneben in Terzen: …“ (sie sagt, was neu zu sehen
  ist – Vorgabe aus der Prüfung von Schritt 0); (2) der Satz nach Schritt 1 der Stufe 5 nennt die Töne („Über E liegen
  eine Terz (G) und eine Sexte (C).“); (3) nach Schritt 1 daneben in Stufe 7/15 „Nicht ganz: In Terzen stehen …“.
- **Geprüft:** zusammen mit den Schritten 4 bis 6, siehe unter Schritt 6.

#### Schritt 4 – Hilfen (parallel zu 3, 5, 6, 7)
- Dateien: `src/packs/dreiklang-hilfen.js`, `test/packs/dreiklang-hilfen.test.js` (seit der Prüfung von Schritt 2
  vorhanden, ergänzen), `css/style.css` nur Abschnitt „Dreiklänge: Hilfen“ (`dk-hilfe-`); dazu `src/engine.js` und
  `test/engine.test.js` (anhängen) **nur** für die Klaviatur der Stufe 11 (Abschnitt 3, „Offen, Pflicht für
  Schritt 4“) – und für das Feld an der Aufgabe eine Zeile in `bauen` von `dreiklang.js`, die der Koordinator beim
  Zusammenführen mit Schritt 3 einsetzt (Schritt 4 liefert sie im Bericht, statt die Datei zu ändern).
- Inhalt: Abschnitt 3.
- Aus der Prüfung von Schritt 2 (verbindlich): Die Namen und Aufrufe der Exporte bleiben (`typenTabelle(types)` mit
  der Liste der Typen; alle anderen ohne Argument) – `dreiklang.js` setzt sie zusammen und wird in diesem Schritt
  nicht geändert. Eigene Klassen nur mit `dk-hilfe-`; die Klassen `tt`, `tt-col`, `tt-label`, `tt-box` aus
  `grid.js` dürfen im HTML stehen, aber nicht in Selektoren des Abschnitts (der Test lässt dort nur `dk-hilfe-` zu).
  Stufen-Tabelle gedreht (Abschnitt 3). Text-Zellen nicht als Kästchen (`tt-box` lief bei 320 px über). Jede Hilfe
  bei 320 px auf- und zuklappen und im Bild ansehen; auf Handys stehen die Hilfen unter den Antworten.
- Tests: jede Tabelle gegen `music.js` (`TRIAD_TYPES`, `DEGREE_TYPES`, `INVERSION_LABELS`, Terzenreihe = jeder
  zweite Stammton, Stellungen des Dominantseptakkords gegen `ueberBass` an allen 15 Akkorden); keine Hilfe hängt
  von der Aufgabe ab oder hebt etwas hervor; Klassen nur mit `dk-hilfe-`.
- Akzeptanz: Browser 320 und 420 px, hell und dunkel: Hilfen aller acht Stufen auf und zu, kein Überlauf;
  Klaviatur mit drei bzw. vier Tönen lesbar (Ausschnitt `fit`); Farben nur aus Tokens (`css.test.js`).

- **Umgesetzt (30.11.2026, 7504ded, 0a6f7ac, Zeile des Koordinators 5f4638b; eingetragen von der Prüfung).** Wie
  geplant: alle Tabellen in `dreiklang-hilfen.js` mit eigenen Klassen (`dk-hilfe-`), Text-Zellen ohne Kästchen;
  Stufen-Tabelle gedreht mit hinterlegten Hauptstufen, Kopf „Hauptstufen: I, IV, V (hinterlegt)“ und „Nebenstufen: II,
  III, VI“; Zusatz „(n. Umkehrung)“ klein in eigener Zeile; Stellungs-Tabelle des Dominantseptakkords ab 600 px mit drei
  Spalten, auf Handys zwei (Name, darunter „… über dem tiefsten Ton“). Engine: `q.helpOctaves` (1 bis 4, sonst
  `HELP_OCTAVES`) und `q.helpFit` (Töne oder MIDI-Nummern), ohne die Felder wie bisher. Stufe 11: drei Oktaven ab dem C
  auf oder unter dem Grundton der Tonart, sichtbar vom Grundton der Tonart bis zur Septime (17 Halbtöne darüber), je
  eine weiße Taste Rand – 12 bis 14 weiße Tasten, markiert nur der Grundton der Tonart.
- **Geprüft:** zusammen mit den Schritten 3, 5 und 6, siehe unter Schritt 6.

#### Schritt 5 – Vorführungen und Lerntafeln (parallel zu 3, 4, 6, 7)
- Dateien: `src/packs/dreiklang-demo.js`, `test/packs/dreiklang-demo.test.js` (seit der Prüfung von Schritt 2
  vorhanden: Gerüst-Test und Lerntafeln „wie bisher“ – ergänzen bzw. mit der neuen Tafelliste ersetzen),
  `src/demo.js` (nur `together` am Bild) mit `test/demo.test.js` (anhängen), `test/views/learn.test.js`
  (Tafelliste), `css/style.css` nur Abschnitt „Dreiklänge: Vorführung“ (`dk-demo-`). `test/sprueche.test.js` sucht
  die Tafel „Quintenzirkel“ über ihren Titel – der Titel bleibt.
- Aus der Prüfung von Schritt 2 (verbindlich): Aufrufe wie im Gerüst (`terzenDemo(item)` …, `d7Demo(k, clef)`,
  `boards()`); `dreiklang.js` wird nicht geändert. Die Vorführungen der Stufen 7, 11 und 15 bauen ihre Schichtung
  selbst (sie bekommen `q`, nicht die Zeile des Schritts; Schritt 0, C-Hinweis 3). Akkorde mit vier Tönen setzt bis
  zum Zusammenführen noch das alte `chordSvg` (Sekunden übereinander) – Bilder der Vorführung 7 nach Schritt 8 noch
  einmal ansehen.
- Inhalt: Abschnitte 4 und 5.
- Tests: Bilderfolge jeder Vorführung für **jede** Aufgabe ihrer Stufe und jedes `vz` (Anzahl ≤ 5 bzw. 6, Schritte
  0 → 1 → 2 → Ergebnis, Marken in der Farbe ihres Schritts, Ergebnis-Titel = `display`-Kern, Töne = die Noten des
  Bilds, im Ergebnis `together`); Lerntafel-Beispiele gegen `music.js`; Tafeln je Schlüssel; `data-dk-board`;
  die Tabelle „Akkordsymbole“ folgt `vz`.
- Akzeptanz: Browser: alle Lerntafel-Vorführungen in beiden Schlüsseln bis zum letzten Bild; „Vorführen“ in je
  einer Aufgabe der acht Stufen; bei 320 px Reihenfolge der Bühne von oben nach unten im Bild angesehen (jedes
  Teil mit `order`); der Akkord klingt im Ergebnis zusammen; Reiterwechsel hält die Vorführung an.

- **Umgesetzt (30.11.2026, 800a517, d330553, 7512592, 99de864; eingetragen von der Prüfung).** Wie geplant: sieben
  Vorführungen mit ganzen Bilderfolgen, Markierungen (Klammern, Ringe, Zahlen, gefärbte Akkorde, gezählte Tasten) in
  der Farbe ihres Schritts (`dk-demo-`), alle Markierungen im SVG der Notenzeile (die Bühne hat nur `.demo-staff` und
  `.demo-keys`, beide mit `order`); `together` am Bild über die reine Funktion `toneSteps` (`demo.js`); Reiter
  „Dreiklänge“ mit acht Tafeln je Schlüssel und dem Quintenzirkel, `data-dk-board`, „Akkordsymbole“ folgt `vz`.
  Abweichung, angenommen: „So erkennst du den Dreiklang“ und „So erkennst du die Stellung“ haben 5 statt 4 Bilder (ein
  grünes Bild für den zweiten Schritt, sonst stünde dessen Marke nie auf „an“; höchstens 5 bleibt eingehalten).
- **Geprüft:** zusammen mit den Schritten 3, 4 und 6, siehe unter Schritt 6.

#### Schritt 6 – Notensatz Vierklang (parallel zu 3, 4, 5, 7)
- Dateien: `src/chord.js`, `test/chord.test.js`, `css/style.css` nur Abschnitt „Dreiklänge: Notensatz“
  (`dk-satz-`). Die Signatur von `chordSvg(notes, clef, x, opts)` bleibt.
- Inhalt: Abschnitt 6 „Notensatz“ (Sekunde im Akkord, vier Vorzeichen, Akkordsymbol über der Zeile als
  `symbolSvg(text, x)`).
- Aus der Prüfung von Schritt 2: `symbolSvg` wird in diesem Schritt nur gebaut und getestet; eingesetzt wird es in
  Schritt 8 (`dreiklang.js`: `revealSvg` der Stufe 11, Frage und `revealSvg` der Stufe 14 in der Art „Symbol“).
  Das Symbol braucht einen Platz, der auch bei einem Kopf in Lage 10 frei ist (oberster Ton des Akkords auf der
  ersten Hilfslinie über der Zeile) und die Höhe der Zeile (`viewBox`) nicht ändert – messen. Tests in
  `test/packs/dreiklang.test.js` zählen Köpfe über `class="notehead` und vergleichen Zeilen mit `chordSvg(…)`
  selbst: Klassenname und Signatur bleiben.
- Tests: alle vorhandenen Notensatz-Tests unverändert grün (Dreiklänge sehen aus wie vorher); für jede Säule der
  Vorräte 11 bis 16 bei vz 7 in beiden Schlüsseln: Köpfe im Sekundabstand versetzt, sonst übereinander; kein
  Vorzeichen überdeckt ein anderes, einen Kopf oder eine Hilfslinie (Rechtecke gerechnet); Maße im Kommentar mit
  Quelle der Messung.
- Akzeptanz: Bilder aller 15 Dominantseptakkorde in vier Stellungen und beiden Schlüsseln bei 320 und 420 px
  angesehen. Ohne Messwerte (**[OFFEN Messung]**) baut der Schritt nichts Geschätztes: Dann meldet er es, und
  der Koordinator entscheidet (Ausweg: Stufen 15/16 erst mit der Korrekturrunde freigeben).

- **Umgesetzt (30.11.2026, f997be9; eingetragen von der Prüfung).** Köpfe im Sekundabstand nebeneinander (gedachter
  Hals wie Verovio: Hals oben → der obere Ton der Sekunde rechts, Hals unten → der untere links; `stemUp`, `headSides`,
  Versatz `SECOND_SHIFT` 19,29), Hilfslinien über alle Köpfe, die sie brauchen, Vorzeichen halten Abstand zu Köpfen
  weiter links (`placeAccidentals` mit drittem Argument), `accClash` unverändert; `symbolSvg(text, x)` mit
  `.dk-satz-symbol`, Grundlinie 13,5, `viewBox` unverändert – gebaut und getestet, noch nicht eingesetzt (Schritt 8).
  Beide **[OFFEN Messung]** erledigt: gemessen mit Verovio 6.4.1/Bravura an allen 240 Säulen der Stufen 11 bis 16 bei
  vz 7 und 29 Zusatzsäulen (Maße und Quelle im Kommentar von `chord.js`, Referenztabelle in `test/chord.test.js`).
  Dreiklänge und alle Säulen der Stufen 1 bis 14 sehen aus wie vorher.
- **Geprüft (30.11.2026, Fable; Schritte 3 bis 6 zusammen am zusammengeführten Stand 8702e44): bestanden nach
  Korrektur – kein A-Befund, drei B-Befunde behoben (3af9ce3, 4d2f6a2, 178182e), 745 Tests grün** (735 + 10; jede Datei
  einzeln mit `timeout` und `npm test`).
  - **Musiktheorie unabhängig nachgerechnet** (eigenes Skript mit von Hand geschriebenen Tabellen der 15 Dur-Tonarten,
    ihrer Tonleitern, der 15 Dominantseptakkorde, der Tonklassen und der deutschen Namen): alle 16 Stufen × vz 2 bis 7,
    jeder Eintrag jedes Vorrats über `question`, je drei Zufallsfolgen; 670 620 Einzelprüfungen, kein Fehler. Geprüft:
    Antwort, Knöpfe und beide Texte jedes Schritts (Terzen aus den Halbtönen, Intervalle über dem tiefsten Ton, genau
    eine Reihenfolge ist eine Terzschichtung, Stufe und Stufentyp, V. Stufe und Septime, Symbol, Tonart, Stellung und
    ihre Namen Sext-, Quartsext-, Quintsext-, Terzquart-, Sekundakkord), `display`, `reveal`, `partial`; Namen und
    Symbole in der Reihenfolge der Stammtöne; die richtige Antwort steht über den Vorrat auf jedem Platz; kein Text nach
    Schritt 1 nennt die Antwort von Schritt 2; `viewBox` von `steps[i].svg` und `revealSvg` wie `q.svg`; Zahl der Köpfe je
    Zeile. Hilfe-Klaviatur der Stufe 11 in jeder Tonart und beiden Schlüsseln: markiert nur der Grundton der Tonart,
    alle vier Töne des Akkords liegen auf den Tasten. Jede Vorführung für jede Aufgabe: Bilderzahl, Schrittfolge, Sätze
    (Halbtöne, Stufen, wandernde Töne, Tonleiter aufwärts bzw. fünf Töne abwärts), Töne je Bild, Ergebnis zusammen.
    Notensatz: Seiten der Köpfe aller 465 Säulen der Stufen 11 bis 16 (vz 7) nach der Regel neu gerechnet, keine
    Sekunde übereinander; alle 120 Vierklänge mit Symbol im Bild angesehen. Hilfen-Tabellen am Text gelesen.
  - **B1 (Zusammenspiel Schritt 5 + 6, 3af9ce3):** In der Vorführung „So erkennst du die Umkehrung“ saß der Ring um
    den tiefsten Ton an der Säule; seit dem neuen Notensatz steht der tiefste Kopf im Sekundakkord oft links daneben –
    der Ring umrahmte dann den Ton eine Sekunde höher (12 von 120 Akkorden bei vz 7, 8 von 72 bei vz 4), während der
    Satz den richtigen Ton nannte. `kopfX` rechnet das x über `headSides`; Tests über jede Aufgabe der Stufe 15.
  - **B2 (Zusammenspiel Schritt 3 + 6, 4d2f6a2):** Die Marke „in Terzen“ über der Schichtung (Stufen 7, 15 ab
    Schritt 2) stand mittig über der Säule; das ♭ vor einem obersten Ton auf der ersten Hilfslinie lief durch das „i“
    (B7 im Violinschlüssel, schon bei vz 4). Die Marke beginnt jetzt über dem linken Rand der Köpfe (`MARKE_X`); an
    allen 258 Zeilen im Browser gemessen (Tinte, 4-fach): mindestens 4,25 frei. Test dazu.
  - **B3 (Testlücken, 178182e):** 85 einzelne Veränderungen am echten Quelltext in einer Kopie des Repos
    (`dreiklang.js`, `dreiklang-hilfen.js`, `dreiklang-demo.js`, `demo.js`, `chord.js`, `engine.js`); acht blieben grün –
    darunter „unten/oben“ im Satz zu den Terzen vertauscht (Stufen 1 bis 4) und die Töne im Satz nach Schritt 1 der
    Stufe 5 vertauscht. Tests ergänzt (auch: Teilerfolg der Stufen 1, 3, 11, zweiter Ring und Klammern der
    Vorführungen, `mountDemo` spielt `together` als Akkord, ♭ vor links versetztem Kopf auf der Hilfslinie); danach
    scheitert jede der 85 Veränderungen.
  - **Browser (Chrome, 320 und 420 px, hell und dunkel, Server 127.0.0.1:8310):** in jeder der acht Stufen mit Hilfen
    vier Aufgaben (ganz richtig, Schritt 1 daneben → Teilerfolg, Schritt 2 daneben, beide daneben) mit offenen Hilfen;
    „Vorführen“ vor bis zum Ende, zurück bis zum Anfang, wieder vor, „Nächste Aufgabe“ genau einmal; alle Tafeln des
    Reiters „Dreiklänge“ in beiden Schlüsseln Bild für Bild (Reihenfolge der Bühne: Marken, Knöpfe, Notenzeile,
    Klaviatur, Satz); kein Überlauf, keine Konsolenfehler. Tastatur (Tab, Enter, Namen tippen + Enter) in den Stufen 1,
    5, 7, 9, 11, 13, 15: Fokusring sichtbar, nach jedem Schrittwechsel und jeder neuen Aufgabe liegt der Fokus im
    Antwortbereich. Berührung (Finger, 320 × 640) in Stufe 11 und 15 samt Vorführung. `ueberlauf.mjs` als Kopie
    außerhalb des Repos mit dem Stand der Skripte aus Schritt 7 (noch nicht zusammengeführt): 320 px (dunkel) und
    420 px (hell) je 0 Treffer, 0 Überlappungen, 0 Konsolenfehler, Selbsttest in Ordnung.
  - **Startkarten bei 320 × 640** (alle 16, mit und ohne Empfehlung): erster Knopf überall ganz im ersten Bildschirm
    (unterer Rand höchstens 566, Grenze 580). Unterster Antwortknopf der ersten Aufgabe: überall im Bild bis auf
    Stufe 15 (586) und 16 (592) – **entschieden: bleibt** (C). Die Aufschrift des vierten Knopfs ist ganz zu lesen, es
    fehlen 6 bzw. 12 px seines unteren Rands; wie „Noten lesen“ 12 (600). Zwei Spalten wären für „Quintsextakkord
    (1. Umkehrung)“ zu schmal, und die vier Reihenfolgen der Stufe 15 stehen mit Absicht untereinander (vergleichbar).
  - **Andere Pakete unverändert:** `node docs/screens/vergleich.mjs aec415e` – 512 Runden, Unterschiede nur in den 16
    Stufen von „Dreiklänge“ (128 Runden; je Paket ausgezählt).
  - **C (kein Fehler; Entscheidungen der Prüfung):** (1) Die Hilfe-Klaviatur der Stufe 11 endet immer eine weiße Taste
    nach der gesuchten Septime: **bleibt**. Der Abstand vom markierten Grundton zur Septime ist in jeder Aufgabe
    derselbe (das ist der Inhalt der Stufe, der `helpText` nennt den Weg), die Schreibweise zählt (die Tasten tragen nur
    Stammtöne), und es ist eine Stufe mit Hilfen; in der Prüfung aus drei Perspektiven noch einmal ansehen. (2) B7 als
    letzter Knopf in Stufe 13: richtig so – B steht in der Reihenfolge der Stammtöne auf dem Platz von H (wie im
    Namensraster); der Platz der richtigen Antwort wechselt über den Vorrat (alle vier Plätze kommen vor). (3) „groß –
    klein – klein“ bricht bei 320 px in der Rückmeldung der Stufe 11 nach dem zweiten Strich um („… groß – klein – /
    klein → G7 …“): unschön, lesbar; für die Korrekturrunde (geschützte Leerzeichen in `terzenText` beträfen viele
    Tests). In den Hilfen und in der Marke der Vorführung steht es in einer Zeile. (4) Akkordsymbol über der Säule
    (`symbolSvg`, noch nicht eingesetzt): bei einem Vorzeichen vor einem Ton in Lage 9/10 steht das Zeichen dicht links
    neben dem Symbol (B7 und As7 im Violinschlüssel, C7 und Des7 im Bassschlüssel) – frei, aber eng; Schritt 8 sieht es
    nach dem Einsetzen bei 320 px an. (5) Gis7 als Terzquartakkord im Violinschlüssel (nur vz 7): zwischen dem rechts
    versetzten Kopf des Akkords und den vier ♯ der Schichtung bleiben 3,5 – eng, frei. (6) Beim Start einer Runde über
    die Tastatur liegt der Fokus bis zur ersten Antwort auf `<body>` (in allen Paketen so, vorhanden). (7) Knöpfe der
    Vorführung („Zurück“, „Weiter ›“) sind 35 px hoch (in allen Paketen so, vorhanden).

#### Schritt 7 – Statistik und Browser-Skripte (parallel zu 3, 4, 5, 6)
- Dateien: `src/views/stats.js`, `test/views/stats.test.js`, `docs/screens/ueberlauf.mjs`, `pruefung.mjs`,
  `uhr40.mjs`, `screenshots.mjs`, `spiel.mjs`.
- Inhalt: Abschnitt 11 (Statistik); in den Skripten **nach der Regel in CLAUDE.md** alles aus den Listen im Code:
  - Stufen, Eingabearten und Startkarten aus `PACKS` (Stufen mit Hilfen = `hasHelps`, zweischrittig =
    `twoSteps`, Namensraster = `usesNames`); `START_CARDS` nimmt alle Stufen mit Hilfen von „Dreiklänge“ aus dem
    Paket, nicht als Liste von Hand; `FIRST_SCREEN` entsprechend.
  - Stufen „früherer Bedeutung“ über `RENAMED_AKKORDE` (`"akkorde-1"` → Startkarte mit Empfehlung, `"akkorde-6"`
    → Stufe im Kasten), mit Prüfung der Eigenschaft (ohne Hilfen, im Kasten, `guess`) und Abbruch, wenn sie
    nicht stimmt; Ausgabe, welche Stufe wirklich offen ist.
  - Probe-Spielstände aus `fresh()` (trägt jetzt sechs Marker); dazu ein **alter** Stand ohne den Marker
    „dreiklang-neu“ für die Bilder der Umstellung.
  - Seite „Für Lehrkräfte“: jede Auswahl aus `VZ_WERTE`, Dialoge mit `&vz=` und mit einem alten Link
    `dran=akkorde:1`; die Auswahl je Paket aus `optionsFor`.
  - `spiel.mjs` beantwortet die neuen Schritte (Auswahl und Namensraster über `checkStep`); `pruefung.mjs`
    schreibt nach `/tmp/notenheld-pruefung-w13/` und spielt die Stufen 9 bis 16 mit vz 2, 4 und 7.
  - Aus der Prüfung von Schritt 2: Stellen mit alten IDs heute – `ueberlauf.mjs` (`akkorde-6` in `MIXED`,
    `akkorde-1` in `START_CARDS`, `FIRST_SCREEN`, `NEEDY` und der Schleife „Grundlagen wiederholen“,
    `data-pack="akkorde"` auf der Seite „Für Lehrkräfte“; der alte Link `dran=akkorde:1` im Dialog bleibt als Probe
    der Umrechnung), `pruefung.mjs` (`akkorde-6` im Kasten, `akkorde-1` in `NEEDY`, `data-pack="akkorde"`). Mit
    Jahrgang 7 ohne MuG stehen die Stufen 15 und 16 unter „Darüber hinaus“ (zugeklappt): Skripte, die jede Stufe
    anklicken, öffnen den Abschnitt oder nehmen einen Stand im MuG. Texte aus der Seite nicht mit hingeschriebenen
    Sätzen vergleichen (geschützte Leerzeichen, weiches Trennzeichen im Titel, Großschreibung per CSS; LESSONS).
    `FIRST_SCREEN` um alle Startkarten von „Dreiklänge“ erweitern (aus dem Paket; Stand Schritt 2: alle 16 erfüllen
    es). Neu im Repo: `docs/screens/vergleich.mjs` (Vergleich alt gegen neu, ohne Browser) – in CLAUDE.md nennen
    (Schritt 8).
- Akzeptanz: `npm test` grün; `node docs/screens/ueberlauf.mjs --selftest` in Ordnung (der volle Lauf folgt in
  Schritt 8).
- **Umgesetzt (30.11.2026, d68dfc5, 29a9041, 876b73c, fbbdb66, b597e3b, zusammengeführt mit f5c22a0; eingetragen von
  der Prüfung).** Wie geplant: Die Kachel „Sterne“ rechnet aus den Gruppen (`starsTotal(groups)`: 64 Stufen, 192
  Sterne), der Text der „Schwachen Stellen“ wird für HTML maskiert (`esc`), Tests zu Gruppe, Umstellung, `statKey`s
  (alle 16 Stufen bei vz 2, 4, 7) und zum Hinweis mit der Tonarten-Auswahl. `spiel.mjs` mit `LEVELS`, `PACK_OF`,
  `packById`, `want` (prüft box, helps, names, guess, needs, input, twoSteps und bricht mit dem ab, was die Stufe
  wirklich ist), `renamed` (Stufe früherer Bedeutung über `RENAMED_*`), `VZ_PROBE` (2, 4, 7 aus `VZ_WERTE`),
  `SET_KLASSE`, `openLevel` (klappt „Darüber hinaus“ auf – erst lesen, dann klicken, danach prüfen). `ueberlauf.mjs`:
  `START_CARDS` und `FIRST_SCREEN` aus dem Paket, Stufen 9 bis 16 zusätzlich mit vz 2 und 7, Dialoge mit `&vz=` und
  mit dem alten Link `dran=akkorde:1`, Seite „Für Lehrkräfte“ mit jeder Tonarten-Auswahl und der Auswahl je Paket aus
  `optionsFor`. `pruefung.mjs` nach `/tmp/notenheld-pruefung-w13/` mit den Szenen „dreiklaenge“, „dreiklaenge-vz“,
  „umstellung-dreiklang“, „jahrgang-7-hinaus“, „lehrkraft-vz“. `uhr40.mjs` und `screenshots.mjs` ohne IDs von Hand.
  Neu: `test/screens.test.js` (Bausteine ohne Browser, Regel „keine ID von „Dreiklänge“ von Hand“).
  **Verhalten geändert (gewollt):** Die Kachel zählt nur noch Sterne von Stufen, die es gibt; vorher zählte jeder
  Eintrag in `state.levels`, geteilt durch die Zahl der vorhandenen Stufen.
- **Geprüft (30.11.2026, Fable; am zusammengeführten Stand f5c22a0): bestanden nach Korrektur – kein A-Befund, drei
  B-Befunde behoben (b33b5e4, 13fecc7, a4d8397), 759 Tests grün** (757 + 2; jede Datei einzeln mit `timeout` und
  `npm test`).
  - **B1 (behoben, a4d8397) – Bilder der Runden „Wiederholen“ zeigten nicht, was die Beschreibungen nannten.** Im
    Probe-Stand von `pruefung.mjs` standen seit Welle 12 „Noten lesen“ 12 und 15 mit Fach 2 und Fälligkeit in 7 bzw. 6
    Tagen. Die App hält so einen Eintrag für eine vorgestellte Uhr (`dueDay`: weiter weg als der Abstand des Fachs) und
    zeigt ihn heute als fällig. Folge im ersten Lauf: Runde 1 mit „Noten lesen“ 15 statt Intervalle 4 (kein Bild vom
    Teilerfolg), die Runden 3 und 4 ohne Intervalle 9 und **ohne Dreiklänge 10**, „nichts fällig“ mit Fälligem, zwei
    Bilder je Ordner still überschrieben (gemeldet 1016 Bilder, im Ordner 1012 – daran fiel es auf). Das betraf auch die
    Bilder der Prüfung aus drei Perspektiven von Welle 12. Jetzt: Fälligkeit erfundener Einträge höchstens im Abstand
    des Fachs (`kommt`), vor dem Lauf mit `due`/`reviewPlan` der App geprüft (Abbruch mit dem, was wirklich fällig ist;
    Gegenprobe mit den alten Zahlen bricht ab: „im Stand „nichts fällig“ ist fällig: noten-12, noten-15“), nach jeder
    Runde die gesehenen Stufen gegen den Plan, doppelter Bildname ist ein Fehler.
  - **B2 (behoben, b33b5e4) – Testlücken an den Bausteinen und an der Regel.** 83 Veränderungen an `spiel.mjs` und
    den Skripten in einer Kopie des Repos, 29 blieben grün: in `want` die Eigenschaften names, needs, input, twoSteps
    und der Teil der Meldung „was die Stufe wirklich ist“; die Regel fing nur ausgeschriebene IDs, nicht
    `` `dreiklang-${no}` ``, `"dreiklang-" + n`, `levels[14]`, `l.no === 15`; `FIRST_SCREEN`/`START_CARDS` ohne das
    Paket. Neuer Test über jede Eigenschaft an jeder der 64 Stufen (richtiger Wert geht durch, falscher bricht ab und
    nennt genau diese Eigenschaft; jede Eigenschaft kommt in beiden Werten vor), Regel erweitert, Startkarten-Listen am
    Quelltext festgehalten. Danach bleibt eine Veränderung grün, die nichts ändert (jede Stufe trägt `input`).
  - **B3 (behoben, 13fecc7) – die Ansicht der Statistik war nur am Quelltext geprüft.** 18 Veränderungen an
    `stats.js`, 6 blieben grün (Kachel „192 / 192“ und vertauscht, `esc` ohne Wirkung, höchstens 3 statt 6 Einträge).
    Neuer Test zeichnet `render` mit einem kleinen Ersatz-DOM: Kachel „5 / 192“ bei zwei vorhandenen, einer entfallenen
    und einer unbekannten Stufe, sechs Schwache Stellen in der Reihenfolge, Text maskiert, Zeile der Gruppe „2 / 16
    gespielt · 5 / 48 Sterne“, 64 Zeilen. Danach scheitern alle 18.
  - **`starsTotal` beurteilt: richtig so.** Kachel und Summen der Gruppen kommen aus derselben Rechnung und können
    nicht mehr auseinanderlaufen; der Nenner war schon immer „vorhandene Stufen × 3“, nur der Zähler nahm fremde
    Einträge mit. Nach den Umstellungen gibt es keine solchen Einträge (die Sterne von „Quintenzirkel“ entfallen mit
    der Stufe, Entscheidung des Feinplans); es gibt keine zweite Stelle in der App, die Sterne summiert.
  - **Statistik mit echten zweischrittigen Runden** (eigenes Skript im Browser, 320 px dunkel mit vz 2, 4, 7 und 420 px
    hell mit vz 4; je alle 16 Stufen eine Runde mit dem Muster beide richtig / erster daneben / zweiter daneben / beide
    daneben, 640 Aufgaben): 0 Fehler. Je Aufgabe ändert sich genau ein Eintrag (`statKey` der Aufgabe), „richtig“ nur,
    wenn beide Schritte stimmen (Stufen mit Hilfen 4 von 10, ohne 6 von 10), zweischrittige Aufgaben tragen keine Zeit
    ein, „Aufgaben beantwortet“ zählt je Aufgabe (160), Stufen mit Hilfen kommen nicht in den Kasten. 34 / 40 / 45
    verschiedene `statKey`s bei vz 2 / 4 / 7; die Liste im Bild gleicht `weakList`, Kachel „8 / 192“, Gruppe „16 / 16
    gespielt · 8 / 48 Sterne“, Hinweis „Jahrgang 13, Musisches Gymnasium, Tonarten bis 2 Vorzeichen (über den Link
    deiner Lehrkraft)“.
  - **Startkarten mit „Beide Schritte müssen stimmen.“** (eigenes Skript, alle 16 Stufen, 320 × 640 und 420 × 640, vz
    2, 4, 7, mit und ohne Empfehlung; Grenze 580): die Zeile steht genau auf den acht zweischrittigen Karten; unterer
    Rand des ersten Knopfs höchstens 566 (Stufe 11 mit Empfehlung, 320 px; Stufe 8: 564, Stufe 6: 562), bei 420 px
    höchstens 538; ohne Empfehlung „Runde starten“ höchstens 499 bzw. 491. Die Karten hängen nicht von vz ab.
  - **`openLevel` im Browser** (Jahrgang 7 ohne MuG, 15 und 16 im zugeklappten „Darüber hinaus“): mit „Alle Stufen
    offen“ geöffnet, auch dreimal nacheinander (der Abschnitt ist nach jedem Zeichnen der Startseite wieder zu und wird
    nie zugeklickt); ohne: Abbruch „Stufe … ist zu“; unbekannte Stufe: Abbruch „steht nicht auf der Startseite“.
  - **Läufe am zusammengeführten Stand** (Server 127.0.0.1:8311): `ueberlauf.mjs --selftest` in Ordnung;
    `ueberlauf.mjs` 320 px (dunkel) **0 Treffer, 0 Konsolenfehler**, 420 px (hell) **0 Treffer, 0 Konsolenfehler**
    (beide Breiten gleichzeitig als zwei Läufe, je unter 15 Minuten), `FIRST_SCREEN` mit allen 16 Startkarten ohne
    Meldung; `uhr40.mjs` Kuala Lumpur und Berlin „wie erwartet“, je 119 Prüfungen (112 s, 111 s); `pruefung.mjs` nach
    der Korrektur B1: **1022 Bilder (511 Ansichten × 2) und 395 Teilbilder**, keine Fehler beim Erzeugen, 1360 s (der erste Lauf vor der Korrektur: 1016 gemeldet, 506 Ansichten); die Bilder liegen in `/tmp/notenheld-pruefung-w13/` für die Prüfung aus drei Perspektiven; `screenshots.mjs` als Probe nach
    `/tmp` (zehn Bilder, Statistik „16 / 192“; die Bilder im Repo ersetzt Schritt 8).
  - **C (kein Fehler; vorgemerkt):** (1) „Schwache Stellen“ bei 320 px: lange Einträge von „Dreiklänge“ brechen in
    drei Zeilen um („Dur- / Dreiklang / (Violin)“, „Grundton im Quartsextakkord (Bass)“), der Balken ist dann 60 px
    breit – lesbar, kein Überlauf; für die Prüfung aus drei Perspektiven (Name in eigener Zeile über dem Balken wäre
    ruhiger). Bei 420 px höchstens zwei Zeilen. (2) In `ueberlauf.mjs` und `pruefung.mjs` stehen weiter IDs anderer
    Pakete von Hand (`intervall-3`, `notenwerte-5`, `tonleitern-12`, `noten-4` …; 10 bzw. 15 verschiedene); der Test
    hält die Regel nur für „Dreiklänge“ fest – beim nächsten Umbau eines dieser Pakete ableiten. (3)
    `docs/screens/qr-gegenprobe.py` nennt Probe-Links mit `akkorde:` (als alte Links weiter gültig). (4) „Längste
    Serie“ in der Statistik kommt nur aus dem Blitz (vorhanden, nicht Teil dieser Welle).

#### Schritt 8 – Zusammenführen, Doku, Cache, Bildschirmfotos (zuletzt, allein)
- Zusammenführen der Arbeitsbäume 3 bis 7 (Konflikte nur in den vereinbarten Abschnitten zu erwarten), `npm
  test`, jede Testdatei einzeln; danach der Browser über alle Hilfen und Vorführungen (LESSONS).
- Aus der Prüfung von Schritt 2, beim Zusammenführen: `symbolSvg` (Schritt 6) in `dreiklang.js` einsetzen (Stufe 11
  `revealSvg`, Stufe 14 Art „Symbol“) mit Test; die Zeile für die Klaviatur der Stufe 11 aus Schritt 4 einsetzen;
  `skill` von `tonleitern-11` und die Ausnahme in `test/repeat.test.js` entfernen; `node docs/screens/vergleich.mjs
  b59bb08` – außerhalb von „Dreiklänge“ darf sich nur ändern, was ein Schritt begründet (`together` in `demo.js`,
  die Klaviatur-Ergänzung der Engine); Stufen 15/16 mit dem neuen Notensatz im Bild ansehen; den Wortlaut „eigene
  Auswahl“ bei nur geänderter Tonarten-Auswahl und die Startseite mit Jahrgang und vz ≠ 4 messen (Schritt 1,
  C-Hinweise 2 und 3).
- Aus der Prüfung der Schritte 3 bis 6 (30.11.2026), offen für diesen Schritt:
  - `symbolSvg` einsetzen (wie oben) und danach die Zeilen mit Symbol bei 320 px ansehen: B7 und As7 im
    Violinschlüssel, C7 und Des7 im Bassschlüssel (Vorzeichen in Lage 9/10 dicht links neben dem Symbol). Ist es zu
    eng, das Symbol erst über der Kopfmitte beginnen lassen (messen, Test anpassen).
  - Die Zeile der Klaviatur von Stufe 11 ist schon eingesetzt (5f4638b) – der Punkt oben ist erledigt.
  - Markierungen an Köpfen immer über die Lage des Kopfs im Satz (`kopfX` in `dreiklang-demo.js`, `headSides`), nie
    über das x der Säule; nach jedem Eingriff in `chord.js` die Tests „Ring … sitzt auf seinem Kopf“ laufen lassen.
  - Nach dem Zusammenführen von Schritt 7: `ueberlauf.mjs` aus dem Repo bei 320 und 420 px (der Lauf der Prüfung war
    eine Kopie mit dem Zwischenstand der Skripte), `FIRST_SCREEN` mit allen 16 Startkarten; die Statistik mit den
    `statKey`s der zweischrittigen Stufen ansehen.
- Aus der Prüfung von Schritt 7 (30.11.2026), offen für diesen Schritt:
  - Die drei Punkte darüber sind am Stand f5c22a0 erledigt (Läufe und Zahlen unter Schritt 7). Nach jeder weiteren
    Änderung an Aussehen oder Texten in diesem Schritt (`symbolSvg`, Doku-Texte in der App) laufen `ueberlauf.mjs` und
    `pruefung.mjs` noch einmal; die Bilder für die Prüfung aus drei Perspektiven entstehen aus dem letzten Stand.
  - `pruefung.mjs` bricht jetzt ab, wenn ein Probe-Stand etwas anderes fällig zeigt als gewollt, und meldet einen
    doppelten Bildnamen als Fehler – neue Szenen bauen ihre Kasten-Einträge mit `kommt(fach, n)`.
  - CLAUDE.md: bei den Browser-Skripten `/tmp/notenheld-pruefung-w13/`, `vergleich.mjs`, die Bausteine `want`,
    `renamed`, `openLevel`, `VZ_PROBE` und `test/screens.test.js` nennen; Laufzeit von `ueberlauf.mjs` (beide Breiten
    getrennt als zwei Läufe: `BREITEN=320` und `BREITEN=420`).
  - Für die Prüfung aus drei Perspektiven vormerken: „Schwache Stellen“ bei 320 px mit langen Einträgen (drei
    Zeilen, Balken 60 px).
  - Für die Prüfung aus drei Perspektiven vormerken: Klaviatur der Stufe 11 endet kurz hinter der Septime; unterster
    Antwortknopf der ersten Aufgabe in Stufe 15/16 bei 320 × 640 (586/592 bei Grenze 580); Umbruch „groß – klein – /
    klein“ in der Rückmeldung der Stufe 11; Stufen-Tabelle der Stufe 9 nennt die Antwort von Schritt 2 (so geplant:
    die Regel ist die Hilfe).
  - CLAUDE.md und ARCHITEKTUR.md: `q.helpOctaves`, `q.helpFit`, `toneSteps`/`together`, `schichtungSvg`, `kopfX`,
    `stemUp`/`headSides`/`SECOND_SHIFT`/`symbolSvg` nennen.
- Doku: `docs/ARCHITEKTUR.md` (Paket „Dreiklänge“ mit 16 Stufen, `src/chord.js`, die drei neuen Paket-Dateien,
  `steps[i].svg`, Untertitel als Funktion, `together`, Baukasten-Abschnitt „Dreiklänge (Welle 13)“, Jahrgang mit
  `vz`, `migrateDreiklang`, alte Links, 64 Stufen), `docs/KONZEPT.md` (Link der Lehrkraft mit der
  Tonarten-Auswahl), `README.md`, `CLAUDE.md` (Stand Welle 13, Entscheidungen vom 27.11.2026), dieser Plan
  („Umgesetzt“, Zahlen nachgerechnet), `LESSONS.md` über den Rückblick (step-retro). Jede Zusage in den Texten
  mit dem Code abgleichen.
- `sw.js`: `CACHE = "notenheld-v0.2.0-16"`; PRECACHE-Test grün (`akkorde.js` heraus, vier neue Dateien hinein).
- Browser (Server läuft): `node docs/screens/ueberlauf.mjs` bei 320 px (dunkel) und 420 px (hell), je 0 Treffer
  und 0 Konsolenfehler, Zeitlimit mindestens 30 Minuten, im Hintergrund (zehn Stufen mehr als in Welle 12);
  `uhr40.mjs` Kuala Lumpur und Berlin; `pruefung.mjs` nach `/tmp/notenheld-pruefung-w13/`; `screenshots.mjs` für
  die README-Bilder.
- **Umgesetzt (30.11. bis 04.12.2026; Sitzung am 01.12. nach 1464f45 unterbrochen, die nicht committeten Einträge in
  PLAN und LESSONS gingen verloren und sind am 04.12. neu geschrieben).** Zusammengeführt waren die Schritte 3 bis 7
  schon vorher (9b639e4, 7f8c87c, 0fe405d, 81208d2, f5c22a0). Commits dieses Schritts:
  - b63e2eb: `symbolSvg` in `dreiklang.js` eingesetzt (Auflösung der Stufe 11, Frage und Auflösung der Stufe 14, Art
    „Symbol“; viewBox unverändert), Test über jede Aufgabe aller 16 Stufen bei vz 2 bis 7 (Symbol genau dort, sonst
    nie); die vier engen Fälle (B7 und As7 im Violinschlüssel, C7 und Des7 im Bassschlüssel) bei 320 px hell und
    dunkel im Bild angesehen – die ♭ stehen frei links neben dem Symbol, das Symbol bleibt linksbündig mit dem Kopf;
    `skill` von „Tonleitern“ 11 und die Ausnahme in `test/repeat.test.js` entfernt.
  - ae30150: `CACHE = "notenheld-v0.2.0-16"`; Test für Welle 13 (Version mindestens -16, die fünf neuen Dateien in
    PRECACHE, `akkorde.js` nicht; scheitert mit -15).
  - e5ac4e4: Doku – ARCHITEKTUR, KONZEPT, README, CLAUDE.md (Stand Welle 13, Entscheidungen vom 27.11.2026, Regeln
    zu Skripten, Titeln und Notensatz).
  - 066a36c: `vergleich.mjs` zählt die Unterschiede je Paket aus (Zeile „je Paket: …“). Lauf nach dem Einsetzen von
    `symbolSvg` gegen b59bb08 und aec415e (auch mit `--fokus`): je 512 Runden, 128 mit Unterschieden, alle in
    „Dreiklänge“.
  - 1464f45: README-Bilder neu (`screenshots.mjs`); geändert nur die beiden Bilder der Statistik („16 / 192“ über 64
    Stufen), die übrigen acht Byte für Byte gleich.
  - Dieser Eintrag mit ARCHITEKTUR (Browser-Skripte: `uhr40.mjs` und `screenshots.mjs` ohne IDs von Hand, `OUT` in
    `screenshots.mjs`, Zeile „je Paket“ in `vergleich.mjs`, in `ueberlauf.mjs` `optionsFor`, `RENAMED_AKKORDE` und
    Jahrgang 7 mit `openLevel`) und LESSONS.
  - **`npm test`: 761 Tests grün** (34 Testdateien; 759 nach der Prüfung von Schritt 7, + 1 Symbol, + 1 Cache).
  - Dieser Eintrag 38307fd; die Zahlen der Browser-Läufe als eigener Commit danach.
  - **Browser-Läufe am Endstand** (04.12.2026, Stand 38307fd, App-Code gleich 1464f45; Chromium von Playwright, Server
    `python3 -m http.server` auf 127.0.0.1:8401 und :8402): `ueberlauf.mjs --selftest` in Ordnung; `ueberlauf.mjs`
    `BREITEN=320` (dunkel) und `BREITEN=420` (hell) als zwei Läufe nebeneinander, je **0 Treffer (0 Überlappung), 0
    Konsolenfehler**, je etwa 11,5 Minuten; Startkarten bei 640 px Höhe unverändert gegen Welle 12 und die Messung von
    Schritt 7 (320 mit Empfehlung: Dreiklänge 1–15 zwischen 430 und 504, Stufe 11 504/574; Tonleitern 10 641/711 wie
    entschieden; 420 mit Empfehlung Tonleitern 10 605, Tonleitern 12 608 wie in Welle 11 gemessen). `uhr40.mjs`
    Kuala Lumpur und Berlin je „wie erwartet“ (Runden an den Tagen 1, 4, 5, 8, 11, 27; je 119 Prüfungen, 110 s bzw.
    109 s, Code 0). `pruefung.mjs` nach `/tmp/notenheld-pruefung-w13/`: **1022 Bilder (511 Ansichten × 2) und 395
    Teilbilder** (320 dunkel 220, 420 hell 175), 1345 s, keine Fehler; im Ordner je Breite genau 511 Bilder mit 511
    verschiedenen Nummern und gleichen Namen in beiden Breiten (kein Bild überschrieben), 1417 Dateien = 1022 + 395.
    Diese Bilder sind die Grundlage der Prüfung aus drei Perspektiven (Abschnitt 14).
- **Commits der Welle 13 je Schritt** (`git log main..dreiklaenge-13`, von `main` adc79cf; 53 Commits bis 1464f45):
  - Feinplan und Entscheidungen: 10884a2, bc6e5d4.
  - Schritt 0: 3d17204, 7a250da; Prüfung f33f05b, b1ca0ea.
  - Schritt 1: 927e28c, f164dfc; Prüfung 324f26d, dd99e58; zusammengeführt f093565.
  - Schritt 2: 3a996ce, c7b88c8, 1a4edce, c4a17d7; Prüfung bf2aad0, a2c3beb, b59bb08, 34bf0c1, aec415e.
  - Schritt 3: 09cca7e; zusammengeführt 9b639e4.
  - Schritt 4: 7504ded, 0a6f7ac; zusammengeführt 7f8c87c; Zeile der Klaviatur Stufe 11 5f4638b.
  - Schritt 5: 800a517, d330553, 7512592, 99de864; zusammengeführt 0fe405d.
  - Schritt 6: f997be9; zusammengeführt 81208d2; Zusammenspiel 4 + 5 8702e44.
  - Prüfung der Schritte 3 bis 6: 3af9ce3, 4d2f6a2, 178182e, 50478a2.
  - Schritt 7: d68dfc5, 29a9041, 876b73c, fbbdb66, b597e3b; zusammengeführt f5c22a0; Prüfung b33b5e4, 13fecc7,
    a4d8397, 65eab5f.
  - Schritt 8: b63e2eb, ae30150, e5ac4e4, 066a36c, 1464f45 und die Einträge vom 04.12.2026.

**Akzeptanz der Welle.** `npm test` grün; alle 16 Stufen je eine Runde bei 420 und 320 px, hell und dunkel, die
Stufen 9 bis 16 mit vz 2, 4 und 7; in den acht Stufen mit Hilfen Hilfen auf/zu, beide Schritte, „Vorführen“ bis
zum Ergebnis; Lerntafeln in beiden Schlüsseln; alter Spielstand richtig umgestellt (Zusagen 1 bis 7); Runden
„Wiederholen“ und „Grundlagen wiederholen“ mit Stufen von „Dreiklänge“; Link mit `vz` und alter Link mit
`akkorde:n` übernommen; kein waagrechter Überlauf, keine Konsolenfehler; andere Pakete unverändert; Wortliste;
Farben nur über Tokens.

**Entscheidungen des Feinplans (ohne Rückfrage, jeweils begründet oben).**
- Neue Paket-ID `dreiklang` (alte Links und alte Stände sind damit erkennbar); Titel des Pakets „Dreiklänge“.
- Angabe `vz` im Link, 2 bis 7, ohne Wahl 4; gilt für die Stufen 9 bis 16, nicht für 1 bis 8; im Spielstand als
  `klasse.vz`, ohne Umstellung und ohne Hochwassermarke.
- Jahrgang 6 → bis Stufe 8, Jahrgang 7 → bis Stufe 14 (MuG 16). Eine gespeicherte alte Voreinstellung ab
  Jahrgang 7 wird zur neuen Voreinstellung.
- Die Sterne der entfallenen Stufe „Quintenzirkel“ entfallen mit ihr (höchstens 3; Erfahrungspunkte und Serie
  bleiben). Alt 3 „Grundton bestimmen“ wandert samt Sternen und Karteikasten auf die neue Stufe 8, obwohl die
  jetzt mehr verlangt – eine Wiederholung zeigt es, und der Kasten stellt sich von selbst nach.
- Der Ring „Quintenzirkel“ bleibt als Lerntafel im Reiter „Dreiklänge“.
- `statKey`s und gewichtete Auswahl auch in „Dreiklänge“.
- Knöpfe mit Namen in der Reihenfolge der Stammtöne; Dominantseptakkord ohne Vorzeichnung, Vorzeichen an den
  Noten.
- Nicht in dieser Welle: Moll-Dominante, Auflösung in die Tonika, verminderte Quinte (Entscheidungen 1 und 4),
  andere Septakkorde, Kadenz, weite Lage, Hörstufen, die Welle „Ganz- und Halbtonschritte vor Intervalle 3“.

### 13. Offen für Sandra (Welle 13)

Gebaut wird jeweils die **Voreinstellung**, solange Sandra nichts anderes entscheidet.

**Entscheidung Sandra (27.11.2026):** alle fünf Punkte mit Voreinstellung a) (16 Stufen; beide Terzen, dann Name / Reihenfolge in Terzen, dann Grundton; Intervalle über dem Basston; Bauen + Lesen; VII ohne Zuordnung).

1. **Umfang: 16 Stufen, davon vier zum Dominantseptakkord in Grundstellung (11 bis 14).**
   - a) 16 Stufen wie in Abschnitt 2: aufbauen (11, 12), Akkordsymbol und Tonart (13, 14), Umkehrungen (15, 16).
     **(Voreinstellung)**
   - b) 14 Stufen: nur ein Paar zum Dominantseptakkord (aufbauen mit Hilfen; ohne Hilfen gemischt aus „Welcher Ton
     fehlt?“ und „Akkordsymbol und Tonart“).
   - c) 18 Stufen: „Welche Töne hat E7?“ (nur das Symbol) als eigenes Paar statt gemischt in Stufe 14.
2. **Die zwei Denkschritte bei den Dreiklangstypen (Stufen 1, 3) und beim Grundton (Stufe 7).**
   - a) Typ: erst die beiden Terzen von unten („groß – klein“), dann der Name. Grundton: erst die Reihenfolge
     der Töne in Terzen wählen („C – E – G“), dann den Grundton antippen. **(Voreinstellung)**
   - b) Typ: Schritt 1 nur die untere Terz (groß oder klein), Schritt 2 der Name.
   - c) Grundton: Schritt 1 „Welcher Ton muss eine Oktave nach unten bzw. oben?“ statt der Reihenfolge.
3. **Umkehrungen der Dreiklänge (Stufe 5): Woran erkennt man die Stellung, bevor der Grundton dran war?**
   - a) An den Intervallen über dem tiefsten Ton: Terz und Quinte, Terz und Sexte, Quarte und Sexte – daher die
     Namen. **(Voreinstellung)**
   - b) An der Lage der Quarte („keine Quarte“, „Quarte oben“, „Quarte unten“).
   - c) Einschrittig mit Hilfen (nur „Welche Stellung?“).
4. **Dominantseptakkord in Grundstellung: Was wird gefragt?**
   - a) Aufbauen: V. Stufe der Tonart nennen, dann den vierten Ton (dritte Terz); ohne Hilfen „Welcher Ton
     fehlt?“. Lesen: Akkordsymbol wählen, dann die Tonart; ohne Hilfen auch „Welche Töne hat E7?“.
     **(Voreinstellung)**
   - b) Zusätzlich „Dreiklang oder Dominantseptakkord?“ als erste, leichte Stufe (Vorgabe „Unterscheidung vom
     Dreiklang“; hier weggelassen, weil die Zahl der Köpfe die Antwort verrät).
   - c) Beim Aufbauen alle vier Töne nacheinander eingeben statt nur Grundton und Septime.
5. **Haupt- und Nebenstufen: Wortlaut.** Sicher ist: I, IV, V sind Dur-Dreiklänge (Hauptstufen), II, III, VI
   Moll, VII vermindert (so steht es im Code und im bisherigen Hinweis).
   - a) Die Texte sagen „Hauptstufen: I, IV, V“ und nennen II, III und VI „Nebenstufen“; die VII. Stufe heißt nur
     „verminderter Dreiklang“, ohne Zuordnung. Die Namen Tonika, Subdominante, Dominante stehen in der Lerntafel
     und in der Auflösung der Stufen I, IV, V; gefragt werden sie nicht. **(Voreinstellung)**
   - b) Die VII. Stufe zählt in den Texten zu den Nebenstufen.
   - c) Schritt 2 der Stufe 9 fragt „Hauptstufe oder Nebenstufe?“ statt „Dur, Moll oder vermindert?“.

### 14. Prüfung aus drei Perspektiven, Korrektur, Nachprüfung

Nach Schritt 8, wie in Welle 10 bis 12:
- **Prüfung aus drei Perspektiven** (Lehrkraft, Jugendliche, Wissenschaft) über jede Stufe, Hilfe, Vorführung und
  Lerntafel des Pakets, die Seite „Für Lehrkräfte“ mit der Tonarten-Auswahl und die Umstellung alter Stände;
  Grundlage sind die Bilder aus `/tmp/notenheld-pruefung-w13/` und der laufende Stand. Berichte nach
  `pruefung-3-perspektiven/<Datum>_Welle13_Pruefung_{lehrkraft,jugendliche,wissenschaft}.md`, Befunde A/B/C.
  Besonders ansehen: jede Zusage in Texten gegen den Code (Regel in CLAUDE.md); Notensatz der Vierklänge;
  ob ein Knopfplatz die Antwort verrät; Startkarten bei 320 × 640; „Schon dran gewesen“ in Jahrgang 8 bis 13.
- **Korrektur** in parallelen Zweigen mit fester Dateiaufteilung (TEXT: Pakettexte, Tests, Doku; LOGIK:
  `engine.js`, `views/*.js`, `store.js`, `klasse.js`), jede Korrektur sofort als kleiner Commit.
- **Nachprüfung** nach dem Zusammenführen: jeder A- und B-Befund am Code und im Browser; `npm test` auch mit
  vorgestellter Uhr (+1 und +35 Tage); `ueberlauf.mjs` noch einmal. Ergebnis und Entscheidungen hier eintragen.
- Push und Deploy nur mit Sandras Ja.

### 15. Prüfung aus drei Perspektiven + Vor-Push-Prüfung (Opus, 04.12.2026, Fable nicht verfügbar)

Vier Berichte zum Stand 553507c (nur gelesen, außerhalb des Repos unter `/tmp/w13-pruefung/`,
`2026-12-04_Welle13_Pruefung_{schritt8-vorpush,lehrkraft,jugendliche,wissenschaft}.md`): Vor-Push-Prüfung
(Schritt 8, `git diff main..dreiklaenge-13`), Lehrkraft, Jugendliche, Wissenschaft. Alle von Opus, weil Fable nicht
verfügbar war. Musiktheorie in allen vier unabhängig nachgerechnet: kein falscher Ton, keine falsche Stellung, Stufe
oder Akkordsymbol.

**Zählung: A 0 · B 9 · C (für später).** Korrigiert auf `dreiklaenge-13`, je Befund ein Commit, `npm test` danach
768 grün (vorher 761):

| Befund | Was | Commit |
|---|---|---|
| Vor-Push B1 | Akkordsymbol und ♯ des obersten Tons (H7, Gis7 im Violinschlüssel): `symbolSvg(text, x, chord)` rückt das Symbol nach rechts, wenn ein Vorzeichen in sein Band reicht (linke Kante = max(Kopf links, rechte Kante des Vorzeichens + 1,5)); Test über alle 30 Akkorde und alle Umkehrungen. Nachgemessen mit Noto Music (Chrome, Tinte): schon vorher ≥ 3,25 zu jedem Vorzeichen; die Berührung im Prüfbild kam von einer Ersatzschrift. Die Regel ist eine Sicherung. | c6cd40f |
| Lehrkraft B1 | Stufe 13: Regel „fünf Töne abwärts“ verlor Vorzeichen (F7 → H statt B). Jetzt „Eine reine Quinte (7 Halbtöne) tiefer …: fünf Stufen abwärts, der Grundton des Akkords zählt mit“; Vorführung (auch Lerntafel „Akkordsymbole“) zählt erst fünf Stufen (Stammtöne), dann 7 Halbtöne auf der Klaviatur, nie die Tonleiter der gesuchten Tonart. | 290653a |
| Lehrkraft B2 | Vorführung Stufe 13, Bild 2: „…, dazu die Septime (7): F7.“ statt „vier Töne: F7“. | 290653a |
| Lehrkraft B3 | Tonarten-Knöpfe der Stufen 13/14 in −vz … vz, Dur-Tonart auf dem Grundton des Akkords (F-Dur zu F7) immer dabei, wenn in der Auswahl. | 14c058c |
| Lehrkraft B4 | „V. Stufe in Dur“ (statKey), „e-Moll-Dreiklang auf der VI. Stufe“ / „verminderter Dreiklang auf fis, der VII. Stufe“ (Stufe 10). | abb9169 |
| Jugendliche B1 | Startkarte Stufe 6 über die Intervalle über dem tiefsten Ton (ohne „Bass“, „Grundton“); bei 320 × 640 „Grundlagen wiederholen“ 454–516, „Runde starten“ 524–566 (vorher 500–562 / 570–612). | 9122293 |
| Jugendliche B2 (= Wiss. C10) | Hilfetext Stufen 1 und 3 nur mit Halbtönen (`TERZ_HALBTOENE`), ohne „Stufen: Beide Noten zählen mit“. | e31587d |
| Wissenschaft B1 | Keine direkte Wiederholung derselben Aufgabe im anderen Schlüssel: Feld `task` (key ohne Schlüssel) im Vorrat, `pick` schließt es aus. Nachgerechnet (Skript der Prüfung): Runden mit direkter Wiederholung bei vz 2/4/7 in allen Stufen 0,0 % (vorher Stufen 11 und 13 bis 87 %). | 2d1b0b2 |
| Wissenschaft B2 | Stufe 15, Schritt 2 ohne Fehlermuster (`stepNeeds: [["dreiklang-8"], []]`, Abschnitte 7 und 8). | 8945780 |

**Neue Folge einer Korrektur (C):** Mit der Tonart des Grundtons im Fenster (Lehrkraft B3) steht die richtige
Tonart nur am rechten Rand der Auswahl ganz rechts – Platz 4 ist in 7 bis 20 % richtig (vz 7 bis 2) statt 25 %.
Mit Kindertest beobachten; Ausgleich z. B. über eine andere Reihenfolge der Knöpfe (nicht nach dem Quintenzirkel).

**C – offen für später** (Kurzform; Wortlaut und Orte in den Berichten):
- Vor-Push: C1 `mitSymbol` mit `it.root` statt `notes[0]` (heute nur Grundstellung); C2 CLAUDE.md und README nach
  dem Push nachtragen; C3 Startkarten 15/16 (erster Knopf jetzt 481–543 bzw. 486–548), „Schwache Stellen“ bei
  320 px, Umbruch „groß – klein – / klein“; C4 nur Chromium (iOS/Android ungetestet); C6 Sterne der entfallenen Stufe
  „Quintenzirkel“ in den Release-Hinweis.
- Lehrkraft: C1 Ablenker-Symbole Fes7, Ces7, Eis7, His7 in Stufe 13; C2 „Welche Töne hat E7?“ mit 3 oder 4 Knöpfen;
  C4 „Stufe“ in drei Bedeutungen (Übungsstufe, Tonleiterstufe, Notenstufe); C5 Groß/klein bei Einzeltönen; C6
  Beschriftung der Klammern in den Vorführungen bei 320 px; C7 Lehrkraft-Seite „bis 2 ♯ bzw. 2 ♭“; C9 Umstellung
  alt 3 → neu 8; C10 „(in Grundstellung)“ im Hilfetext 13; C11 „G7 ist der Dominantseptakkord auf G“ genauer; C12
  Marke „in Terzen“ am ♭ (Stufe 15); C13 Startkarte 15 „Dominantseptakkord aufbauen (Dreiklänge 12)“; C14 Stufe 9
  mit offener Hilfe als Nachschlagen. (C3 mit Jugendliche B2 erledigt.)
- Jugendliche: C1 Stufe 7, Schritt 2 nennt die Antwort im Fragesatz; C2 Klaviatur der Hilfen 11/13 bei 320 px klein;
  C3 einzelnes Komma bei „Dafür brauchst du“; C4 „(hinterlegt)“; C5 Grundton klein bei vermindert/übermäßig; C6
  „Das übst du in Dreiklänge, Stufe 8.“; C7 zwei ♭ nebeneinander in Stufe 16; C8 Untertitel der Karten 9–16 zu lang;
  C9 erste Aufgaben einer neuen Stufe in Tonarten mit wenigen Vorzeichen; C10 „als dritte Terz“ → „eine kleine Terz
  darüber“; C11 Lerntafel „Dreiklänge“ sehr lang; C12 „in Terzen“ am ♭ (wie Lehrkraft C12); C13 „Runde starten“ mit
  Empfehlung in 8 von 16 Karten unter dem Menü.
- Wissenschaft: C1 Ausblenden in einem Sprung (Kindertest); C2 keine Stufe „Alles gemischt“; C3 Stufe 7, Schritt 2
  (wie Jugendliche C1); C4 Stufe 3, Schritt 2 → Stufe 2 nur halb passend; C5 statKey 11–14 für Bauen und Lesen
  gemeinsam; C6 Knopfplatz Stufe 7 und 13, Schritt 1 ungleich; C7 Stufe 9, Schritt 2 auch durch Lesen lösbar; C8
  Tonart-Fenster am Rand des Quintenzirkels (Tonart des Grundtons jetzt mit B3 immer dabei); C9 Ablenker in „Welche
  Töne hat …?“ (Mehrheitsregel); C11 Rückmeldung in 13/14 geht nicht auf die gewählte falsche Tonart ein; C12
  „Erst anschauen“ springt nicht zur Tafel der Stufe.

**[OFFEN] für Sandra:**
- Zweite Regel zur Tonart in Stufe 13 (Lehrkraft B1, Alternative): „Die Terz des Dominantseptakkords ist der
  Leitton – einen Halbton darüber liegt der Grundton der Tonart“ (F7: A → B; B7: D → Es). Nicht eingebaut; gebaut ist
  nur die reine Quinte. **Entschieden 10.12.2026 (Sandra): kommt als zweite Hilfe zum Aufklappen.**
- LehrplanPLUS Mu7 (Lehrkraft C8, Zusammenfassung des Abrufs, nicht der Wortlaut): „Einfache Kadenz“ (I–IV–V–I) und
  Akkordsymbole für Dur- und Moll-Dreiklänge (Liedbegleitung) sind noch nicht in der App; Schreibweise der
  Moll-Symbole (a oder Am) offen – eher Hörstufen oder eigene Welle. **Entschieden 10.12.2026 (Sandra): „Am“; eigene Welle „Kadenz + Akkordsymbole“, Dur, Grundstellung.**
- Satz in der Lerntafel „In manchen Liederbüchern steht B für H“ (Lehrkraft zu Entscheidung 5). **Entschieden 10.12.2026: ja, mit Begründung (englischer Sprachraum).**
- Langfristig ein anderes Wort für die Übungsstufen („Level“/„Übung“, Lehrkraft C4). **Entschieden 10.12.2026: „Stufe“ bleibt.**

**Dazu (gefunden im Browser-Lauf nach den Korrekturen):** `ueberlauf.mjs` 320 px fand 15 Treffer in der Statistik –
„Dominantseptakkord in Grundstellung“ (statKey, neu in Welle 13) ließ „Schwache Stellen“ 17,9 px überlaufen; vorher
kam der Eintrag im Lauf zufällig nicht vor (Vor-Push C3). Anzeige jetzt mit weichem Trennzeichen, alle 46 statKeys
einzeln bei 320 px gemessen: kein Überlauf (7ec5b9d).

**Läufe nach der Korrektur** (04.12.2026, Stand 7ec5b9d, Chromium von Playwright, `python3 -m http.server` auf
127.0.0.1): `npm test` **768 grün**; Prüfskripte der vier Berichte noch einmal: Musiktheorie aller Vorräte 0 Fehler
(`check.mjs`, `chk1.mjs`), Runden mit direkter Wiederholung im anderen Schlüssel bei vz 2/4/7 in allen Stufen
**0,0 %** (`chk3.mjs`, `chk2.mjs`), Fehlermuster Stufe 15 Schritt 2 „kein Muster“ (`chk4.mjs`), Kasten und gemischte
Runde unverändert (`chk5.mjs`, 0 von 5000 außerhalb der Auswahl), Tonarten-Knöpfe 0 außerhalb der Auswahl bei vz 2
bis 7; Tinte Symbol ↔ Säule für alle 30 Dominantseptakkorde mit Noto Music: engste Stelle 2,25 (Kopf), Vorzeichen
≥ 3,25. Startkarten bei 320 × 640 (Messskript der Prüfung Jugendliche): Stufe 6 jetzt 454–516 / 524–566.
`ueberlauf.mjs` `BREITEN=420` (hell) **0 Treffer, 0 Konsolenfehler**; `BREITEN=320` (dunkel) nach 7ec5b9d
**0 Treffer, 0 Konsolenfehler**. `pruefung.mjs` nach `/tmp/notenheld-pruefung-w13-korr/`: **1024 Bilder (512
Ansichten × 2) und 395 Teilbilder**, 1360 s, je Breite genau 512 Dateien (eine Ansicht mehr als vorher: die
Vorführung „Akkordsymbol“ hat fünf Bilder).

**Noch offen:** Nachprüfung der Korrekturen (Abschnitt 14) und Push mit Sandras Ja. Cache bleibt
`notenheld-v0.2.0-16` (noch nicht live; erhöht wird einmal je Release).

## Welle 14: Hören (Hörstufen)

**Entscheidungen Sandra (04.12.2026, Chat, per Knöpfe):** F1–F12 jeweils Option A (empfohlen): 10 Stufen; eigenes Paket „Hören“; zwei Denkschritte; Intervalle nacheinander aufwärts; ohne Ton Knopf „Ton einschalten und starten“; Karteikasten nur mit Ton; Jg. 5 bis Stufe 4, ab Jg. 6 alle; keine Liedanfänge in Welle 14; Vorzähler + leiser Grundschlag (auch Notenwerte 8–10 nach der Antwort); „Anhören“ vor der Antwort nur im Paket „Hören“; beliebig oft anhören ohne Abzug; Dur/Moll nur Terz-Regel. **Alle Texte und Alt-Texte dieses Plans freigegeben** (Wortlaut „nach Messung“ darf kürzer werden). Lauf freigegeben: Branch `hoerstufen-14` von `main` d0c2357, 7 Arbeitspakete mit Opus, Prüfungen durch unabhängigen Opus-Agenten (Fable diesmal nicht, Entscheidung Sandra), Weckruf alle 2 Stunden. Push/Deploy nur mit Sandras eigenem Ja. Hinweis: CLAUDE.md nennt Welle 13 noch „nicht auf main“ – veraltet, in AP 7 korrigieren.


Stand: 04.12.2026 · Entwurf, Planer (Opus; Fable nicht verfügbar) · noch **nicht** in `docs/PLAN.md` · nichts gebaut,
nichts committet. Gebaut wird erst nach Sandras Antworten auf die Fragen am Ende (Abschnitt „Fragen an Sandra“);
bis dahin gilt bei jedem [OFFEN] die genannte Voreinstellung.

Vorschlag Zweig: `hoerstufen-14` von `main` d0c2357 (Welle 13 live, Cache `notenheld-v0.2.0-16`, 768 Tests grün laut
`UEBERGABE-nach-welle-13.md`). Cache-Erhöhung einmal zum Release: `notenheld-v0.2.0-17`.

---

## Ausgangslage (mit Quellen)

**Was die App heute mit Ton macht** (Code am Stand d0c2357 gelesen):
- `src/audio.js`: Web-Audio-Synthesizer mit Dreieckswelle, `play(n, vol, dur)`, `playChord(notes, vol)`,
  `setMuted`/`isMuted`; der `AudioContext` entsteht beim ersten Ton. Keine Samples, kein Klick-Ton, keine Planung
  über die Uhr des `AudioContext` (Rhythmen laufen über `setTimeout` je Ton, `engine.js` `playSchedule`, `BEAT_MS` 600
  = 100 Viertel pro Minute).
- `src/engine.js` (Z. 840 ff., `finishQuestion`): Töne erklingen **erst nach der Antwort** (`q.play`, bei
  `q.playTogether` als Akkord). Vor der Antwort gibt es in der Übung keinen Ton und keinen Knopf „Anhören“.
- „Anhören“ gibt es nur in „Lernen“, Reiter „Tonhöhen“ (`index.html` Z. 129, `#lPlay`, eine gewählte Note).
- Ton aus/an: Knopf `#muteBtn` oben (🔊/🔇), gespeichert als `state.muted`.
- Ein Paket „Hören“ gibt es nicht; kein Code und kein Test nennt `hoeren`.

**Was zu den Hörstufen schon notiert oder entschieden ist** (gesammelt aus `docs/PLAN.md`, `CLAUDE.md`,
`UEBERGABE-nach-welle-13.md` und den Prüfberichten):
1. Prüfung Lehrkraft 20.11.2026, Befund 6 (c) (`pruefung-3-perspektiven/2026-11-20_Pruefung_Lehrkraft.md`, Z. 45):
   „Kein Hören vor der Antwort (Jgst. 6: Intervalle bis zur Quinte und Dur/Moll-Dreiklänge nach dem Höreindruck)“;
   Lösungsvorschlag dort: „Knopf „Anhören“ schon bei der Frage; Hörstufen wie geplant“. **Der Knopf ist nicht gebaut.**
2. PLAN Welle 10, „Nicht in dieser Welle“ (Z. 1812): „Hörstufen: erst hören, dann antworten (B8c); dazu Grundschlag
   beim Takt-Rhythmus.“
3. PLAN Welle 5 (Z. 543) und Welle 6 (Z. 608–611): Liedanfänge gehören zu den Intervall-Hörstufen „und müssen vorher
   Lied für Lied geprüft werden“; Hörstufen „in einem späteren Paket“.
4. Sandra 27.11.2026 (Welle 13, Entscheidung 4; `CLAUDE.md` Z. 93): Auflösung des Dominantseptakkords in die Tonika
   (Leitton aufwärts, Septime abwärts) und die verminderte Quinte zwischen Terz und Septime: „später, in den
   Hörstufen“.
5. Prüfung Lehrkraft Welle 13 (04.12.2026), Punkt 8, und PLAN Welle 13 Abschnitt 15 [OFFEN]: „Einfache Kadenz“
   (I–IV–V–I) und Akkordsymbole für Dur- und Moll-Dreiklänge fehlen noch; „eher Hörstufen oder eigene Welle“;
   Schreibweise der Moll-Symbole (a oder Am) – entschieden 10.12.2026: „Am“.
6. PLAN „Später“ (Z. 6168) und KONZEPT: „Gehörbildung: Note hören und auf der Zeile setzen.“
7. Reihenfolge Sandra (KONZEPT-gehirngerecht): … → Dreiklänge Schritt für Schritt → **Hörstufen**. Eigene, spätere
   Welle „Ganz- und Halbtonschritte vor Intervalle 3“ – **nicht** Teil dieser Welle.

**LehrplanPLUS Gymnasium Bayern, Fachlehrplan Musik, Lernbereich 4 „Musik und ihre Grundlagen“** – mit WebFetch
geprüft, **abgerufen am 04.12.2026**. „Wörtlich“ = Zitat (unter 15 Wörtern), „sinngemäß“ = Zusammenfassung des
Abrufs. Der Abruf lief über ein Werkzeug, das die Seite zusammenfasst; die Zitate sind die vom Werkzeug als wörtlich
gelieferten Stellen.

| Jg. | Quelle | Was dort steht | Art |
|---|---|---|---|
| 5 | <https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/5/musik> | „beschreiben einfache Melodie- und Rhythmusverläufe und vollziehen sie praktisch nach“ | wörtlich |
| 5 | ebd. | (MuG) „erfassen kurze rhythmische Folgen hörend und notieren sie“ | wörtlich |
| 5 | ebd. | Inhalte: „Ganz- und Halbtonschritt, diatonische Intervalle, Dur-Dreiklang (Grundform)“ – ohne Hinweis aufs Hören | wörtlich |
| 6 | <https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/6/musik> | „bestimmen Intervalle bis zur Quinte sowie Dreiklangsformen in Dur und Moll nach dem Höreindruck“ | wörtlich |
| 6 | ebd. | „hören, benennen und notieren Tonleitern und Dreiklänge in Dur und Moll“ | wörtlich |
| 6 | ebd. | (MuG) kurze Tonfolgen nach dem Höreindruck erfassen und notieren, bis zum Quintumfang, in verschiedenen Taktarten | sinngemäß |
| 6 | ebd. | Inhalte zu Rhythmik/Metrik: Triole, Taktwechsel, zusammengesetzte Taktarten | sinngemäß |
| 7 | <https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/7/musik> | Inhalte: „Aspekte der Harmonik: Einfache Kadenz, Haupt- und Nebenstufen“ | wörtlich |
| 7 | ebd. | „notieren gängige Akkordfolgen sowie Rhythmuspatterns“ (um Grundstrukturen von Songs zu erfassen) | wörtlich + sinngemäß |
| 7 | ebd. | (MuG) kurze Tonfolgen in Dur und Moll nach dem Höreindruck erfassen und notieren, bis zum Oktavumfang | sinngemäß |
| 8 | <https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/8/musik> | Lernbereich 4 nennt weder Höreindruck noch Intervalle, Dreiklang, Kadenz oder Tonfolgen | sinngemäß |

Daraus (Auslegung, nicht Wortlaut): Pflicht für alle ist das Hören von **Intervallen bis zur Quinte** und von **Dur-
und Moll-Dreiklängen** in Jahrgang 6. „Grundschlag“ und „Metrum“ stehen in Lernbereich 4 der Jahrgänge 5 bis 7 nicht
wörtlich (im Abruf nur „Rhythmik/Metrik“; Jg. 5, Lernbereich 3: „gebundenem Metrum“). Rhythmus hörend erfassen steht
wörtlich nur für das MuG (Jg. 5). Moll-Tonleitern hören (Jg. 6) setzt Moll-Tonleitern voraus, die die App noch nicht hat.

**Verbindliche Grundsätze für diesen Plan:** KONZEPT-gehirngerecht (neuer Inhalt erst mit Hilfen, die nächste Stufe
festigt ohne Hilfen; violett = Schritt 1, grün = Schritt 2; Vorführungen; Hilfen zum Aufklappen), pädagogische
Leitlinien (urteilsfrei, duzen, Fehlversuch neutral, keine Mythen – deshalb keine Lerntypen und kein „Dur ist
fröhlich“ als Regel), `CLAUDE.md` (deutsche Notennamen, Helmholtz, Farben nur über Tokens, keine Abhängigkeiten,
Zusagen nie stärker als der Code), LESSONS (Regelvorschläge freiwillig befolgt: genaue Feldformen, jede Datei genau
einem parallelen Arbeitspaket, Maße aus dem Notensatz, PLAN- und LESSONS-Einträge sofort committen).

---

## Vorschlag Umfang Welle 14 / später

**In Welle 14 (Voreinstellung, Frage F1):** ein neues, sechstes Paket **„Hören“** (`hoeren`, Frage F2) mit
**10 Stufen** in fünf Paaren (mit Hilfen → ohne Hilfen), dazu der Hör-Baukasten in Engine und Audio und der
**Grundschlag** beim Rhythmus (auch in „Notenwerte“, Stufen 8 bis 10, Frage F9):

| Paar | Inhalt | Lehrplan-Bezug |
|---|---|---|
| 1/2 | Ganz- oder Halbtonschritt hören | Jg. 5 Inhalt (Hören dort nicht wörtlich; Grundlage für 5–8) |
| 3/4 | Rhythmus hören (ein 4/4-Takt, mit Vorzähler und Grundschlag; drei Notenbilder zur Wahl) | Jg. 5 MuG wörtlich; sonst angelehnt |
| 5/6 | Intervalle bis zur Quinte hören (Sekunde, Terz, Quarte, Quinte) | Jg. 6 wörtlich |
| 7/8 | Groß, klein, rein hören (kleine/große Sekunde und Terz, reine Quarte und Quinte) | Jg. 6 wörtlich |
| 9/10 | Dur oder Moll hören | Jg. 6 wörtlich |

**Später (eigene Wellen, je eine Zeile; Reihenfolge Sandra):**
- „Hörstufen 2“: Auflösung des Dominantseptakkords in die Tonika und die verminderte Quinte (Entscheidung 27.11.)
  zusammen mit der einfachen Kadenz I–IV–V–I und Akkordsymbolen für Dur/Moll (Lehrkraft-Prüfung Welle 13, Punkt 8).
  Grund für „später“: Was genau gefragt wird und welche Stimmführung gezeigt wird (z. B. wohin die Quinte geht),
  muss Sandra vorgeben – sonst würde Musiktheorie erfunden.
- Intervalle über die Quinte hinaus (Sexte, Septime, Oktave), abwärts und zusammenklingend (Frage F4).
- Dur-/Moll-Tonleitern hören (nach einem Paket Moll-Tonleitern; Prüfung Lehrkraft B8b).
- Gehörbildung: Note bzw. kurze Tonfolge hören und auf der Zeile setzen (MuG Jg. 6/7; braucht eine neue Eingabe).
- Taktart hören (2er, 3er, 4er), Triole, Synkope.
- Liedanfänge als Merkhilfe (Frage F8; nur nach Prüfung Lied für Lied durch Sandra).
- „Anhören“ in den Lesestufen der anderen Pakete (Frage F10; Voreinstellung: nicht in Welle 14).
- Eigene Welle „Ganz- und Halbtonschritte vor Intervalle 3“ (unverändert offen).

Zahlen danach: App 74 Stufen (bisher 64), höchstens 222 Sterne (bisher 192), Karteikasten 37 Stufen (bisher 32; die
fünf Stufen ohne Hilfen von „Hören“).

---

## Übersicht: Arbeitspaket → Inhalt

Ein Agent je Arbeitspaket (AP), jedes endet mit einem getesteten Commit. Prüfung an Meilensteinen (M) durch einen
**unabhängigen Opus-Agenten** (Fable nicht verfügbar; vor dem Lauf mit Sandra festhalten, about-me „Fable-Limit
vorab klären“). Rückblick mit `step-retro` je Meilenstein.

| AP | Inhalt | Dateien (Schwerpunkt) | parallel |
|---|---|---|---|
| 1 | Hör-Baukasten: Audio (Klick, Planung, Entsperren), Engine (`level.hear`, `q.hear`, „Nochmal anhören“, Hörsperre), Start mit Ton, Abspielknöpfe in Hilfen und Lerntafeln, `demo.js` mit Dauern | `audio.js`, `engine.js`, `demo.js`, `views/practice.js`, `views/learn.js`, `index.html` | mit 2 |
| 2 | Jahrgang, Spielstand, Wiederholen: `hoeren` in der Jahrgangstabelle, Lesen eines fehlenden `dran.hoeren`, Kasten und „Wiederholen“ ohne Ton, Seite „Für Lehrkräfte“ | `klasse.js`, `store.js`, `repeat.js`, `views/home.js`, `views/lehrkraft.js` | mit 1 |
| M1 | Prüfung AP 1 + 2 (unabhängiger Opus-Agent), Zusammenführen | – | – |
| 3 | Paket-Gerüst „Hören“: 10 Stufen, Vorräte, Kanten, `statKey`s, Registrierung, Reiter, PRECACHE, alle Zähl-Tests | `packs/hoeren*.js`, `packs/index.js`, `views/learn.js` (nur `LEARN_TABS`), `sw.js`, Tests | allein |
| M2 | Prüfung AP 3 | – | – |
| 4 | Aufgaben in zwei Schritten, Rhythmus-Bilder A/B/C, Rückmeldungen | `packs/hoeren.js` | mit 5, 6 |
| 5 | Hilfen, Vorführungen, Lerntafeln (Reiter „Hören“) | `packs/hoeren-hilfen.js`, `packs/hoeren-demo.js` | mit 4, 6 |
| 6 | Grundschlag in „Notenwerte“ 8–10, Statistik, Browser-Skripte mit Hörprobe | `packs/notenwerte.js`, `views/stats.js`, `docs/screens/*.mjs` | mit 4, 5 |
| M3 | Prüfung AP 4–6 nach dem Zusammenführen | – | – |
| 7 | Zusammenführen, Doku, Cache -17, Browser-Läufe, Bildschirmfotos | Doku, `sw.js` | allein |
| M4 | Prüfung aus drei Perspektiven (Lehrkraft, Jugendliche, Wissenschaft) + Vor-Push-Prüfung, Korrektur, Nachprüfung | – | – |

Abhängigkeiten: {1, 2} → M1 → 3 → M2 → {4, 5, 6} → M3 → 7 → M4 → Push nur mit Sandras Ja.

---

### 1. Die zwei Denkschritte

Farben wie im Baukasten (Schritt 1 violett, Schritt 2 grün). Leitgedanke des Pakets: **Erst hören, dann
benennen – und danach sehen, was du gehört hast** (nach jeder Antwort erscheinen die Noten, die Töne klingen noch
einmal; KONZEPT: „damit Auge und Ohr zusammen lernen“). Zwei Schritte nur dort, wo der erste Schritt eine echte
Wahl hat (Regel seit Welle 10). Voreinstellung, Frage F3:

- **Intervalle genau (Stufe 7): Abstand → groß oder klein.** Schritt 1 = **Abstand** (Sekunde, Terz, Quarte,
  Quinte – die Grobbestimmung wie im Paket „Intervalle“). Schritt 2 = **Feinbestimmung** (kleine/große Sekunde bzw.
  Terz). Bei Quarte und Quinte gibt es nur „rein“: Schritt 2 entfällt (wie Intervalle seit Welle 10, kein Schritt
  mit einem Knopf); die Rückmeldung nennt „reine Quarte“ bzw. „reine Quinte“.
- **Dur oder Moll (Stufe 9): untere Terz → Name.** Schritt 1 = **untere Terz**: Die App spielt nur Grundton und
  Terz (nacheinander, dann zusammen); groß oder klein? Schritt 2 = **Name**: Der ganze Dreiklang klingt noch einmal;
  Dur oder Moll? (wie „Dreiklänge“ Stufe 1: Terzen → Name; die Regel „große Terz unten → Dur“ ist die Hilfe, die
  Denkarbeit ist das Hören der Terz.)
- **Rhythmus (Stufe 3): Töne zählen → Rhythmus wählen.** Schritt 1 = **Töne zählen**: Wie viele Töne hörst du im
  Takt? Schritt 2 = **Rhythmus**: Welches der drei Notenbilder A, B, C war es? Alle drei Bilder haben gleich viele
  Töne (sonst verriete Schritt 1 die Antwort), unterscheiden sich aber in den Einsätzen.
- **Einschrittig:** Stufe 1 (Ganz- oder Halbtonschritt; zwei Knöpfe), Stufe 5 (Abstand Sekunde bis Quinte; dieser
  Schritt ist schon die Grobbestimmung, eine Teilung hätte keine echte Wahl) und alle Stufen ohne Hilfen
  (2, 4, 6, 8, 10). Ihre Auflösung nennt den Weg (Abstand und Halbtöne, Terz und Name, Zahl der Töne).

**Abweichung von KONZEPT-gehirngerecht:** Dort steht für die Hörstufen noch kein Schema. Die drei Schemata oben sind
Vorschläge des Plans in Anlehnung an „Intervalle“ (Grob → Fein) und „Dreiklänge“ (Terzen → Name). Ob das Zerlegen
beim Hören hilft (statt den Klang als Ganzes zu erkennen), ist eine didaktische Entscheidung → Frage F3.

### 2. Stufen

Paket-ID **`hoeren`**, Titel „Hören“, `short` „Hören“, Untertitel „Intervalle, Dur und Moll, Rhythmus – erst
hören, dann antworten“. Stufen `hoeren-1` bis `hoeren-10`. Alle Stufen `input: "choices"`, `hear: true`,
`autoNext: false` (alle warten nach der Antwort auf „Nächste Aufgabe“: Wer die Noten zum Gehörten ansehen und noch
einmal hören will, soll Zeit haben; sonst klänge die nächste Aufgabe in die Auflösung). H = Hilfen, 2S = zwei Schritte.

Vorräte mit `music.js` gerechnet (Stand d0c2357, Skript `/tmp/zaehl.mjs`; AP 3 zählt nach und hält die Zahlen im
Test fest). Tiefster Ton jeder Intervall-Aufgabe c' bis h' in den 13 Schreibweisen der „Dreiklänge“ (C Cis Des D Es E
F Fis G As A B H), oberer Ton mit `spell` richtig geschrieben; Aufgaben mit Eis, His, Ces, Fes oder Doppelvorzeichen
entfallen.

| Nr. | Titel (zur Freigabe) | Inhalt (Vorrat) | Knöpfe | H | 2S |
|---|---|---|---|---|---|
| 1 | Ganz- oder Halbtonschritt | 22: kleine Sekunde (9) und große Sekunde (13) aufwärts | Ganztonschritt · Halbtonschritt | ja | – |
| 2 | Ganz- oder Halbtonschritt ohne Hilfen | 22 (wie 1) | wie 1 (`guess`) | – | – |
| 3 | Rhythmus hören | 4/4-Takte aus Halbe, Viertel, zwei Achteln: 29 Takte gerechnet, davon 27 mit einer Tonzahl (3 bis 7 Töne), die mindestens drei Takte hat | Schritt 1: Zahlen · Schritt 2: A · B · C | ja | Töne → Rhythmus |
| 4 | Rhythmus hören ohne Hilfen | dazu Viertelpause und punktierte Viertel mit Achtel: 139 Takte gerechnet, nach derselben Regel höchstens 137 (ohne den Takt ohne Ton); AP 3 zählt nach verschiedenen Einsätzen | A · B · C | – | – |
| 5 | Intervalle bis zur Quinte | 71: kl./gr. Sekunde (9 + 13), kl./gr. Terz (11 + 12), reine Quarte (13), reine Quinte (13) | Sekunde · Terz · Quarte · Quinte | ja | – |
| 6 | Intervalle bis zur Quinte ohne Hilfen | 71 (wie 5) | wie 5 | – | – |
| 7 | Groß, klein, rein | 71 (wie 5) | Schritt 1 wie 5 · Schritt 2: kleine … · große … | ja | Abstand → Feinbestimmung |
| 8 | Groß, klein, rein ohne Hilfen | 71 (wie 5) | kleine Sekunde · große Sekunde · kleine Terz · große Terz · reine Quarte · reine Quinte (`cols: 2`) | – | – |
| 9 | Dur oder Moll | 23: die Dur- und Moll-Dreiklänge im Violinschlüssel aus dem Vorrat von `dreiklang-1` (12 Dur, 11 Moll) | Schritt 1: große Terz · kleine Terz · Schritt 2: Dur · Moll | ja | untere Terz → Name |
| 10 | Dur oder Moll ohne Hilfen | 23 (wie 9) | Dur · Moll (`guess`) | – | – |

- **Klang (Voreinstellung, Frage F4):** Intervalle und Schritte **nacheinander aufwärts** (tiefer Ton, dann hoher),
  danach einmal zusammen nur in der Auflösung. Dreiklänge erst **zusammen**, dann **nacheinander aufwärts**
  (`hearMode: "both"`). Nur Violinschlüssel-Lage: tiefster Ton c' bis h' (Handy-Lautsprecher geben tiefe Töne um
  100 Hz kaum wieder; der Bassschlüssel-Vorrat der Dreiklänge entfällt deshalb).
- **Rhythmus:** ein Takt auf einem Ton (a', 440 Hz), Tempo wie in „Notenwerte“ (`BEAT_MS` 600 = 100 Viertel pro
  Minute), davor **Vorzähler** von vier Klicks (Schlag 1 betont), der **Grundschlag** läuft leise mit (Frage F9).
- **Ablenker im Rhythmus:** zwei andere Takte aus demselben Vorrat mit **gleich vielen Tönen** und **anderen
  Einsätzen** (verschieden in der Menge der Einsatzzeiten, nicht nur in der Dauer – „Halbe“ und „Viertel +
  Viertelpause“ klingen mit dem Synthesizer fast gleich). Reihenfolge A, B, C zufällig. Test über jede Aufgabe.
- **Vor der Antwort** zeigt die Notenzeile **keine Noten** (leere Zeile mit Violinschlüssel), damit nichts verraten
  wird; in Stufe 3/4 stehen die drei Takte A, B, C untereinander (das ist die Aufgabe). **Nach der Antwort**: die
  Noten der Aufgabe (`revealSvg`), die Töne klingen noch einmal (`q.play`).
- Freischaltung der Reihe nach (ab 8 von 10 in der Stufe davor), kein `requires`.
- Untertitel (zur Freigabe): 1 „Aufwärts · 22 Aufgaben · mit Hilfen“, 2 „Aufwärts · 22 Aufgaben“, 3 „4/4-Takt ·
  zwei Schritte · mit Hilfen“, 4 „4/4-Takt mit Pausen und Punkten“, 5 „Sekunde bis Quinte · mit Hilfen“, 6 „Sekunde
  bis Quinte“, 7 „Sekunde bis Quinte · zwei Schritte · mit Hilfen“, 8 „Sekunde bis Quinte · sechs Intervalle“,
  9 „Dreiklänge · zwei Schritte · mit Hilfen“, 10 „Dreiklänge in Grundstellung“. (Zahl der Aufgaben in 3/4 trägt
  AP 3 ein, nachgezählt.)
- **Hinweise der Startkarte (zur Freigabe; AP 4 misst jede Karte bei 320 × 640 mit und ohne Empfehlung, LESSONS):**
  - alle Stufen, erste Zeile: „Du hörst zuerst, dann antwortest du. Am besten mit Kopfhörern.“
  - 1: „Zwei Töne nacheinander. Liegen sie einen Halbton auseinander (wie e–f) oder einen Ganzton (wie f–g)?“
  - 2: „Ganz oder halb? Hör genau hin – „Nochmal anhören“ geht so oft du willst.“
  - 3: „Erst zählt die App vor (vier Klicks), dann klingt ein Takt. Zähle die Töne, dann wähle das passende
    Notenbild.“ · 4: „Jetzt auch mit Pausen und Punkten. Der leise Klick ist der Grundschlag.“
  - 5: „Zwei Töne nacheinander, aufwärts. Wie weit liegen sie auseinander: Sekunde, Terz, Quarte oder Quinte?“
    · 6: wie 5, ohne „aufwärts“-Satz gekürzt [Wortlaut nach Messung].
  - 7: „Erst der Abstand, dann genauer: Sekunden und Terzen gibt es klein und groß, Quarte und Quinte sind rein.“
    · 8: „Sechs Intervalle bis zur Quinte. Erst hören, dann wählen.“
  - 9: „Ein Dreiklang klingt, erst zusammen, dann Ton für Ton. Hör auf die untere Terz: groß → Dur, klein → Moll.“
    **Ersetzt** (Entscheidung Sandra nach M3, umgesetzt in AP 7): „Erst klingen Grundton und Terz, dann der ganze
    Dreiklang. Hör auf die untere Terz: groß → Dur, klein → Moll.“
    · 10: „Dur oder Moll? Die untere Terz entscheidet.“
- **Muster-Herkunft:** Knopfbeschriftungen „Ganztonschritt“/„Halbtonschritt“ wie „Tonleitern“ 1–3; Intervallnamen wie
  `music.js` (`intervalLabel`), Dreiklangsnamen wie „Dreiklänge“ (`triadLabel`).

### 3. Hilfen (zum Aufklappen)

`level.helps` mit neuer Art **„hoerbeispiele“** (Knöpfe mit `data-play`, abgespielt von der Engine, AP 1) und den
vorhandenen Arten „tabelle“ (`level.helpTable`) und „klaviatur“. **Vor der Antwort verrät keine Hilfe die Lösung:**
Hörbeispiele beginnen immer auf **c'** (fest) – liegt die Aufgabe selbst auf c', beginnen sie auf **g'** (so kann man
nicht durch Vergleich gleicher Töne „abgleichen“); die Klaviatur markiert vor der Antwort nichts, nach der Antwort
die Töne der Aufgabe (`q.helpMarks`, wie Intervalle).

| Stufe | `helpsTitle` (zur Freigabe) | Inhalt | `helpText` (zur Freigabe) |
|---|---|---|---|
| 1 | „Hilfen: Hörbeispiele“ | ▶ Halbtonschritt c'–cis' · ▶ Ganztonschritt c'–d'; Klaviatur (nach der Antwort markiert) | „Halbtonschritt: zwei Tasten direkt nebeneinander. Ganztonschritt: eine Taste liegt dazwischen.“ |
| 3 | „Hilfen: Grundschlag und Zählen“ | ▶ Vorzähler und Grundschlag allein; Zählleiste „1 + 2 + 3 + 4 +“ (vorhanden in „Notenwerte“, `nw-countbar`) | „Zähle beim Hören mit. Jeder Ton, der neu anfängt, zählt – auch zwei gleiche hintereinander.“ |
| 5 | „Hilfen: Hörbeispiele“ | ▶ Sekunde, Terz, Quarte, Quinte (je die große bzw. reine Form) über c'; Tabelle „Intervall · Stufen · Halbtöne“ | „Vergleiche mit den Beispielen. Je weiter der zweite Ton springt, desto größer das Intervall.“ |
| 7 | „Hilfen: Hörbeispiele“ | ▶ alle sechs Intervalle über c'; Tabelle mit Halbtönen (kl. Sekunde 1, gr. Sekunde 2, kl. Terz 3, gr. Terz 4, r. Quarte 5, r. Quinte 7) | „Erst der Abstand, dann klein oder groß. Die kleine Form ist einen Halbton enger.“ |
| 9 | „Hilfen: Hörbeispiele“ | ▶ große Terz c'–e' · ▶ kleine Terz c'–es' · ▶ C-Dur-Dreiklang · ▶ c-Moll-Dreiklang; Typen-Tabelle Dur/Moll aus „Dreiklänge“ (`typenTabelle(["Dur","Moll"])`, nur gelesen) | „Dur: unten die große Terz (4 Halbtöne). Moll: unten die kleine Terz (3 Halbtöne).“ |

- Tabellen-HTML rein in `src/packs/hoeren-hilfen.js` (AP 5), Klassen `hr-hilfe-…`.
- Jeder Knopf „▶ …“ hat ein `aria-label` (z. B. „Hörbeispiel große Terz c' bis e' abspielen“); bei „Ton aus“ sagt
  die Hilfe statt zu spielen: „Der Ton ist aus. Schalte ihn oben mit 🔊 ein.“
- Wortlaut zu Dur und Moll: **nur die Terz-Regel**, keine Zuschreibung wie „hell/fröhlich“ (Leitlinie „keine
  Mythen“; Frage F12).
- Nach der Antwort: „Vorführen“ in den Stufen 3, 7 und 9 (Abschnitt 4); Stufe 1 und 5 ohne Vorführung (einschrittig;
  die Lerntafel reicht).

### 4. Vorführungen (`src/demo.js`, Bilder rein in `src/packs/hoeren-demo.js`)

Höchstens 5 Bilder; Marken „1 · …“ violett / „2 · …“ grün; jedes Teil der Bühne mit eigenem `order` (LESSONS).
Jedes Bild bringt seine Töne mit (`tones`, `together`; neu `beats` für Rhythmen, AP 1). Jede Vorführung ist Lerntafel
(Reiter „Hören“) und „Vorführen“ der eben gelösten Aufgabe.

1. **„So hörst du ein Intervall“** – `intervallDemo(item)`, Marken „1 · Abstand“ / „2 · Groß oder klein“ (Stufe 7).
   Bild 1 Frage: leere Zeile, Text „Hör zu: zwei Töne nacheinander.“ (Töne) → Bild 2 violett: beide Noten in der
   Zeile, Stufen gezählt („c' – d' – e': 3 Stufen, eine Terz“) → Bild 3 grün: Klaviatur mit den Halbtönen gezählt
   („4 Halbtöne: große Terz“, Startregel `COUNT_RULE` wie Intervalle) → Bild 4 Ergebnis „große Terz (c'–e')“, Marken
   „Terz“ / „groß“; Töne nacheinander, dann zusammen.
2. **„So hörst du Dur und Moll“** – `durMollDemo(item)`, Marken „1 · Untere Terz“ / „2 · Dur oder Moll“ (Stufe 9).
   Bild 1: Dreiklang klingt (zusammen, dann nacheinander) → Bild 2 violett: nur Grundton und Terz klingen, Klammer um
   die untere Terz, „c'–e': große Terz“ → Bild 3 grün: „Große Terz unten: Dur“ → Bild 4 Ergebnis „C-Dur-Dreiklang“;
   Lerntafel-Beispiele: C-Dur und c-Moll (je Bild 2 im Vergleich).
3. **„So hörst du einen Rhythmus“** – `rhythmusDemo(item)`, Marken „1 · Töne zählen“ / „2 · Rhythmus wählen“
   (Stufe 3). Bild 1: Vorzähler und Takt klingen → Bild 2 violett: unter dem Takt die Zählzeiten (wie „So zählst du
   einen Takt“, Klammern für gehaltene Schläge, Entscheidung 24.11.2026), jeder Einsatz markiert, „4 Töne“ → Bild 3
   grün: die drei Notenbilder, das richtige umrahmt, „Nur B setzt auf 1, 2, 2 + und 3 ein.“ → Bild 4 Ergebnis.
   Töne mit Dauern (`beats`) und Grundschlag.

Beispiele der Lerntafeln fest (der Test rechnet jede Zeile mit `music.js` bzw. den Schlägen nach): große Terz c'–e'
(1); C-Dur und c-Moll (2); Takt „4 8 8 2“ mit Ablenkern wie „8 8 4 2“ und „2 4 8 8“ (je 4 Töne) – **[OFFEN AP 5]** Ablenker aus dem
Kern rechnen, nicht hinschreiben (gleich viele Töne, andere Einsätze; die genannten sind nur Platzhalter).

### 5. Lerntafeln, Reiter „Hören“

Neuer Reiter `{ id: "hoeren", label: "Hören" }` als letzter in `LEARN_TABS` (Reihenfolge der Pakete). Ohne
Schlüsselwahl (alle Tafeln ohne `clef`; `tabHasClef` liefert dann false). Tafeln (Titel zur Freigabe):
1. „Ganz- und Halbtonschritt hören“ – zwei Knöpfe ▶ und die Klaviatur-Zeile c'–cis', c'–d'.
2. „Intervalle bis zur Quinte“ – Tabelle „Intervall · Beispiel · Halbtöne · ▶“, sechs Zeilen über c'.
3. „So hörst du ein Intervall“ (Vorführung 1).
4. „Dur und Moll“ – ▶ C-Dur, ▶ c-Moll, je mit Noten (`chordSvg` aus `src/chord.js`, nur benutzt).
5. „So hörst du Dur und Moll“ (Vorführung 2).
6. „Grundschlag und Rhythmus“ – ▶ Vorzähler, ▶ Takt mit Grundschlag, Takt in Noten mit Zählzeiten.
7. „So hörst du einen Rhythmus“ (Vorführung 3).

„Erst anschauen“ führt für alle 10 Stufen in den Reiter „Hören“. Abspielknöpfe der Lerntafeln über dieselbe
Delegation wie in den Hilfen (`data-play`, AP 1).

### 6. Eingabe, Abspielen und Rückmeldung

**Engine- und Audio-Erweiterungen (AP 1), ohne Wirkung auf vorhandene Stufen** (belegt mit
`node docs/screens/vergleich.mjs d0c2357`; Unterschiede nur, wo ein AP sie begründet):

*Neue Felder (genaue Form; fehlt ein Feld, gilt das Verhalten von heute):*
- `level.hear` (Boolean, optional): Hörstufe. Nur dann gelten die Punkte unten.
- `q.hear` (Array, Pflicht bei `level.hear`): was **vor** der Antwort erklingt; Einträge in der Form von `q.play`
  (Note `{ letter, octave, acc }` oder `{ note, beats }` / `{ rest: true, beats }`).
- `q.hearMode` (optional): `"sequence"` (Voreinstellung) | `"together"` | `"both"` (erst zusammen, nach
  `HEAR_CHORD_MS` nacheinander).
- `q.countIn` (Ganzzahl, optional, Voreinstellung 0): Klicks des Vorzählers vor `q.hear` (Rhythmus: 4).
- `q.pulse` (Boolean, optional): Grundschlag läuft mit (je `BEAT_MS` ein leiser Klick, Schlag 1 betont), auch in
  `q.play` nach der Antwort.
- `q.steps[i].hear`, `q.steps[i].hearMode` (optional): eigener Klang ab Schritt i (Stufe 9, Schritt 1: nur
  Grundton und Terz; Schritt 2: wieder `q.hear`). Fehlt es, gilt `q.hear`. Gelesen nur über `hearOf(q, step)`.
- Abspielknöpfe in Hilfen und Lerntafeln: `data-play="60,64"` (MIDI-Nummern, Komma) und optional
  `data-together`, `data-beats="1,0.5,0.5,2"`, `data-count-in="4"`, `data-pulse`. Reine Funktion
  `parsePlayAttr(el.dataset)` mit Test.

*Konstanten (Startwerte, nach Sandras Hörprobe nachstellen):* `HEAR_GAP = 900` (ms zwischen zwei Tönen), `HEAR_DUR =
0.8` (s Tondauer), `HEAR_CHORD_MS = 1600` (Akkord, dann Pause bis zu den Einzeltönen), `HEAR_LEAD = 0.05` (s Vorlauf
der Planung), `CLICK_VOL = 0.12`, `CLICK_ACCENT_VOL = 0.2`.

*Audio (`src/audio.js`):*
- `unlock()`: legt den `AudioContext` an bzw. setzt ihn fort – **nur aus einem Klick heraus** aufgerufen (Start der
  Runde, „Nochmal anhören“, „Nächste Aufgabe“, Abspielknöpfe). Liefert `true`, wenn der Kontext läuft.
- `available()`: gibt es Web Audio überhaupt (`AudioContext` oder `webkitAudioContext`)?
- `schedule(events)`: plant Töne und Klicks auf der Uhr des `AudioContext` (genauer als `setTimeout`, wichtig für
  Rhythmus) und liefert `{ stop(), endsAt }`; `stop()` beendet alle noch nicht verklungenen Oszillatoren (für „Nächste
  Aufgabe“, Wechsel der Ansicht, Ton aus).
- Klick: kurzer Sinuston (1000 Hz, betont 1600 Hz), 30 ms abklingend – synthetisch, keine Samples.
- Reine Funktion `hearEvents(q, step, opts)` (in `engine.js`, getestet ohne Browser): Liste `{ at, note | click,
  dur, accent }` in Sekunden aus `q.hear`/`q.steps[i].hear`, `hearMode`, `countIn`, `pulse`.
- `setMuted(true)` stoppt laufende Planungen.
- iOS: Web Audio folgt dort vermutlich dem Stummschalter – **[OFFEN Messung auf einem iPhone]**; der Plan setzt
  `navigator.audioSession` **nicht** (der Stummschalter soll im Unterricht wirken), die Startkarte nennt den
  Schalter (Text unten).

*Ablauf einer Hörstufe:*
1. **Start:** „Runde starten“ ruft `unlock()`. Ist der Ton aus (`state.muted`), startet die Runde nicht; die Startkarte
   zeigt den Satz „Für diese Stufe brauchst du Ton.“ und den Knopf **„Ton einschalten und starten“** (schaltet
   `state.muted` aus, speichert, startet). Gibt es kein Web Audio (`available()` false): Satz „Auf diesem Gerät
   kann die App keinen Ton spielen.“, kein Startknopf (Frage F5; nichts wird gesperrt – die anderen Pakete hängen nicht
   an „Hören“). Dasselbe gilt für „Grundlagen wiederholen“ einer Hörstufe und für die Runde „Wiederholen“, wenn sie
   Hör-Aufgaben enthält (Abschnitt 8).
2. **Aufgabe erscheint:** leere Zeile (bzw. die drei Takte), Frage, Knopf **„▶ Nochmal anhören“** (`#pHear`, über den
   Antworten). Der Klang startet von selbst (der Kontext läuft seit dem Klick). Läuft er nicht (z. B. iOS nach dem
   Wechsel ins Hintergrundbild), startet nichts von selbst; der Knopf heißt dann „▶ Anhören“.
3. **Hörsperre:** Bis der erste Klang zu Ende ist (`endsAt`), zählt keine Antwort (Knöpfe sehen gleich aus,
   `aria-disabled="true"`; derselbe Weg wie `r.guarded`, an jedem Eingang geprüft – Knöpfe, Ziffern, Klaviatur;
   LESSONS „alle Wege“). „Nochmal anhören“ geht immer, **beliebig oft** (Frage F11), ohne Abzug.
4. **Zwei Schritte:** Nach Schritt 1 (richtig oder „Weiter zu Schritt 2“) spielt die Engine von selbst, wenn der
   Schritt ein eigenes `hear` hat (Stufe 9); sonst nicht (Stufe 3, 7: „Nochmal anhören“ steht da).
5. **Antwort:** Auflösung mit `revealSvg` (Noten der Aufgabe), `q.play` klingt (Intervalle: nacheinander, dann
   zusammen; Dreiklang: zusammen; Rhythmus: mit Grundschlag). Keine Zeit wird eingetragen (wie zweischrittige
   Aufgaben, W-B2: die Dauer des Hörens verfälschte „langsam“). Warten auf „Nächste Aufgabe“.
6. **Tastatur:** Ziffern wählen Knöpfe wie bisher; **Taste W** = „Nochmal anhören“ (nur in Hör-Aufgaben aktiv; W
   ist kein Notenname). Hinweis der Startkarte: „Tastatur: 1 … 4 wählen · W nochmal anhören“.
7. **Gemischte Runde:** `level.hear` wirkt je Aufgabe (`cur(r).hear`), damit „Wiederholen“ und „Grundlagen
   wiederholen“ Hör-Aufgaben richtig zeigen.
8. **Ton aus während der Runde:** stoppt den Klang; „Nochmal anhören“ zeigt dann in der Rückmeldezeile: „Der Ton ist
   aus. Schalte ihn oben mit 🔊 ein.“ Antworten bleiben möglich (die Aufgabe wurde schon gehört).

**Die Schritte und Texte je Stufe (zur Freigabe).** Texte nach Schritt 1 ohne die Antwort von Schritt 2; die Frage
von Schritt 2 nennt das Ergebnis von Schritt 1 (Entscheidung 27.11.2026). Knöpfe in fester Reihenfolge (nie nach der
Aufgabe).
- **1/2:** Frage „Ganztonschritt oder Halbtonschritt?“ · `display` „Halbtonschritt (e'–f', 1 Halbton)“ · `reveal`
  „Richtig wäre: Ganztonschritt (f'–g', 2 Halbtöne).“
- **3:** Schritt 1 „Wie viele Töne hörst du?“ Knöpfe: ~~vier aufeinanderfolgende Zahlen, die richtige an zufälliger
  Stelle, nie unter 2 („3 · 4 · 5 · 6“)~~ – **seit der Korrektur M4 fest „4 · 5 · 6 · 7“** (die Tonzahlen des Vorrats;
  Entscheidung Sandra 07.12.2026 nach Prüfung M4 Wissenschaft B1: die wandernde Reihe verriet die Zahl, Raten 43 %). Danach „Richtig: 4 Töne.“ / „Nicht ganz: Es waren 4 Töne.“ Schritt 2
  „4 Töne – welcher Rhythmus war es?“ A · B · C. `display` „4 Töne → Rhythmus B: Viertel, zwei Achtel, Halbe“;
  `reveal` „Richtig wäre: B – Viertel, zwei Achtel, Halbe. Einsätze auf 1, 2, 2 + und 3.“; `partial` „Das Bild
  stimmt, die Zahl nicht: Es waren 4 Töne.“
- **4:** Frage „Welchen Rhythmus hörst du?“ A · B · C; Auflösung wie 3, ohne Schritt.
- **5/6:** Frage „Welches Intervall hörst du?“ Sekunde · Terz · Quarte · Quinte; `display` „Terz (c'–e', große
  Terz)“; `reveal` „Richtig wäre: Quarte (d'–g', reine Quarte, 5 Halbtöne).“
- **7:** Schritt 1 wie 5; danach „Richtig: eine Terz.“ Schritt 2 „Terz – klein oder groß?“ kleine Terz · große Terz.
  Quarte/Quinte: einschrittig mit `display` „Quarte → reine Quarte (d'–g', 5 Halbtöne)“. `display` „Terz → große
  Terz (c'–e', 4 Halbtöne)“; `partial` „Klein oder groß stimmt, der Abstand nicht: Terz → große Terz.“
- **8:** Frage „Welches Intervall hörst du?“ sechs Knöpfe (`cols: 2`); Auflösung mit Halbtönen.
- **9:** Schritt 1 (klingt: Grundton und Terz) „Hör auf die untere Terz: klein oder groß?“ kleine Terz · große Terz.
  Danach „Richtig: unten eine große Terz.“ Schritt 2 (klingt: der Dreiklang) „Große Terz unten – Dur oder Moll?“
  Dur · Moll. `display` „große Terz unten → Dur (C-Dur-Dreiklang)“; `reveal` „Richtig wäre: Moll. Unten liegt eine
  kleine Terz (c'–es', 3 Halbtöne): c-Moll-Dreiklang.“
- **10:** Frage „Dur oder Moll?“; Auflösung wie 9.

**Alt-Texte (zur Freigabe; `role="img"`, `aria-label`):**
- Leere Zeile vor der Antwort: „Notenzeile ohne Noten – hör zu“.
- Drei Takte (Stufe 3/4): Gruppe „Drei Rhythmen zur Wahl“, je Takt „Rhythmus A: Viertel, zwei Achtel, Halbe“ (aus
  den Notenwerten gerechnet, `nameOf` aus „Notenwerte“).
- Zeile nach der Antwort: „Notenzeile“ wie bisher (Ausnahme: Rhythmus „Notenzeile: der gehörte Rhythmus“).
- Knopf `#pHear`: sichtbarer Text „▶ Nochmal anhören“, `aria-label` „Nochmal anhören (Taste W)“.
- Vorführungen: wie die übrigen (`demo-say` mit `aria-live`); Klaviatur „Klaviatur“, Zählleiste „Zählleiste“.

### 7. Voraussetzungen (`needs`, `stepNeeds`, `skill`, `guess`)

Regeln wie Welle 11 (Ziele: Stufen ohne Hilfen, weiter vorn im selben Paket oder in einem früheren Paket; kein
Kreis). **Keine Kante zeigt aus einem anderen Paket auf „Hören“** – wer nicht hören kann oder keinen Ton hat, wird in
den anderen Paketen nie auf eine Hörstufe verwiesen.

| Stufe | `needs` | `stepNeeds` | `skill` |
|---|---|---|---|
| `hoeren-1` | `tonleitern-3` | – | Titel |
| `hoeren-2` | `tonleitern-3` | – | „Ganz- und Halbtonschritt hören“; `guess` |
| `hoeren-3` | `notenwerte-5` | `[[], ["notenwerte-5"]]` | Titel |
| `hoeren-4` | `notenwerte-5`, `notenwerte-7` (Korrektur M4) | – | „Rhythmus hören“ |
| `hoeren-5` | `hoeren-2`, `intervall-2` | – | Titel |
| `hoeren-6` | `hoeren-2`, `intervall-2` | – | „Intervalle bis zur Quinte hören“ |
| `hoeren-7` | `hoeren-6`, `intervall-4` | `[["hoeren-6"], ["intervall-4"]]` | Titel |
| `hoeren-8` | `hoeren-6`, `intervall-4` | – | „Groß, klein und rein hören“ |
| `hoeren-9` | `hoeren-8`, `dreiklang-2` | `[["hoeren-8"], ["dreiklang-2"]]` | Titel |
| `hoeren-10` | `hoeren-8`, `dreiklang-2` | – | „Dur und Moll hören“; `guess` |

`notenwerte-5` („Dauer in Schlägen ohne Hilfen“) statt `-9` („Takt füllen“), weil Jahrgang 5 beides hat und der
Rhythmus nur das Lesen der Werte braucht [Entscheidung des Plans]. Stufe 4 hat punktierte Viertel: dazu `notenwerte-7` („Punktierungen ohne Hilfen“; Notenwerte 5 hat keine punktierte Note – Korrektur M4, Lehrkraft B1). Fehlermuster (ab drei Fehlern desselben Schritts,
`gapText`): Stufe 3 Schritt 2 → Notenwerte 5; Stufe 7 Schritt 1 → Hören 6, Schritt 2 → Intervalle 4; Stufe 9 Schritt 1
→ Hören 8, Schritt 2 → Dreiklänge 2; Schritte mit `[]` ohne Muster. Die Tabelle der Voraussetzungen (74 Stufen) wird
als Ganzes getestet.

### 8. Wiederholen

- **Karteikasten:** die fünf Stufen ohne Hilfen (2, 4, 6, 8, 10) wie überall (Voreinstellung, Frage F6).
- **„Wiederholen“ ohne Ton:** `reviewPlan` lässt Hörstufen aus, solange `state.muted` an ist; sie bleiben fällig
  und verlieren kein Fach (kein Nachteil). Sind nur Hörstufen fällig, zeigt die Karte „Heute“ die Zeile (zur Freigabe)
  „Hörstufen warten, bis du den Ton einschaltest.“ Mit Ton nimmt die Runde sie wie jede andere Stufe.
- **„Grundlagen wiederholen“** einer Hörstufe: enthält auch Hör-Aufgaben (z. B. `hoeren-6` vor Stufe 7) – Start nur
  mit Ton (Abschnitt 6, Ablauf 1).
- `guess` (zwei Knöpfe) für 2 und 10: dort braucht „Wiederholen“ mehr Aufgaben (`MIN_AUFGABEN_RATEN`, vorhanden).

### 9. Jahrgang (`src/klasse.js`, Seite „Für Lehrkräfte“)

**Tabelle „dran bis Stufe n“** – neu je Jahrgang der Schlüssel `hoeren` (Voreinstellung, Frage F7):

| Jahrgang | `hoeren` | Begründung (LehrplanPLUS, abgerufen 04.12.2026) |
|---|---|---|
| 5 | 4 | Inhalt Mu5 „Ganz- und Halbtonschritt“ (1–2; Hören dort nicht wörtlich); MuG Mu5 rhythmische Folgen hörend erfassen, für alle angelehnt an „Melodie- und Rhythmusverläufe … praktisch nach[vollziehen]“ (3–4) |
| 6 bis 13 | 10 | Mu6 „Intervalle bis zur Quinte sowie Dreiklangsformen in Dur und Moll nach dem Höreindruck“ (5–10); danach Wiederholung („Schon dran gewesen“) |
| MuG | wie oben | keine Abweichung (die MuG-Inhalte zum Hören – Tonfolgen notieren – sind nicht in dieser Welle) |

**Ältere Einstellungen ohne `hoeren` (genaue Form, technische Entscheidung des Plans):**
- Ein Spielstand, dessen `klasse.dran` vor Welle 14 gespeichert wurde, hat keinen Schlüssel `hoeren`. **Kanonische
  Form:** Fehlt `hoeren` in `dran`, gilt die Voreinstellung des Jahrgangs und Zweigs (`dranFor(j, zweig).hoeren`).
  Es wird **nichts umgestellt und nichts gespeichert** (wie `vz`, Welle 13).
- Gelesen wird `dran` künftig nur über **eine** Funktion `dranBis(k, packId)` in `klasse.js`: ganze Zahl ≥ 0 aus
  `k.dran[packId]`; fehlt sie und steht `packId` in `NEU_SEIT_W14 = ["hoeren"]`, die Voreinstellung; sonst 0 (für die
  fünf alten Pakete bleibt „fehlt = 0“ wie bisher). Benutzt von `dranOf`, `sameKlasse`, `eigen` (klasse.js) und
  `klasseDran` (store.js). Grund: Ein Laden mit Umstellung hätte vorhandene Tests geändert, die `s.klasse` nach dem
  Laden vergleichen (u. a. `test/dreiklang-umstellung.test.js` Z. 287/319, `test/noten-umstellung.test.js` Z. 234,
  `test/store.test.js` Z. 542); so bleiben sie unverändert.
- `parseLink` liefert wie bisher `dran` vollständig (jetzt mit `hoeren`); `buildLink` nennt `hoeren` nur bei
  Abweichung. Ein alter Link ohne `hoeren` ergibt die neue Voreinstellung. Ein schon bestätigter alter Link fragt
  beim erneuten Öffnen **nicht** noch einmal (`sameKlasse` über `dranBis`) – Test.
- **Hochwassermarke** `klasseOffen.hoeren`: `klasseOffenBis` nimmt wie bisher das Maximum aus Marke und `klasseDran`
  (das jetzt die Voreinstellung liefert) – eine Stufe von „Hören“, die über den Jahrgang offen ist, bleibt offen.
- **Längster Link** (alle sechs Pakete abweichend, MuG, `vz`) muss weiter in den QR-Code passen (Test
  `test/views/lehrkraft.test.js` Z. 195 läuft über `PACKS`) – **[OFFEN Messung AP 3]**; passt er nicht, wählt
  `qr.js` die nächste Version (Test), kein Kürzen der Angaben.
- **Seite „Für Lehrkräfte“:** Die Paket-Zeile „Hören“ entsteht aus `PACKS` von selbst; darunter klein (zur
  Freigabe): „Hören braucht Ton – am besten mit Kopfhörern. Wer nicht hören kann, überspringt diese Stufen; nichts
  anderes hängt davon ab.“ Die Zusage „nichts anderes hängt davon ab“ hält ein Test (keine Kante auf `hoeren-*`,
  `isUnlocked` keiner fremden Stufe hängt an `hoeren`).

### 10. Spielstände (`src/store.js`)

- **Keine Umstellung, kein neuer Marker in `migrated`** (die Liste der Marker bleibt; Tests mit der Liste bleiben
  unverändert). Neue Stufen-IDs `hoeren-1` … `-10` brauchen nichts: Ein fehlender Eintrag in `levels` heißt „nie
  gespielt“, `hoeren-1` ist offen (erste Stufe ohne `requires`).
- Neue Felder im Spielstand: **keine.** `state.muted` gibt es; Einträge in `levels`, `rep`, `notes` wie überall.
- `statKey`s (Abschnitt 11) sind neue Schlüssel in `notes`; kein Text gleicht einem Schlüssel eines anderen Pakets
  (Test).
- **Zusagen und ihre Tests** (über alle Zustände, nicht Beispiele):
  1. *Alter Stand bleibt gleich:* für jeden Stand aus `test/`-Vorräten (v1, vor Welle 7, 11, 12, 13, frisch) ist
     `load` → `save` bis auf nichts gleich (kein neues Feld gespeichert).
  2. *Fehlendes `dran.hoeren` = Voreinstellung:* für Jahrgang 5 … 13 × Zweig × {`hoeren` fehlt, 0 … 10}: `dranBis`,
     `sections`, `isUnlocked` stimmen; ein Wechsel des Jahrgangs schließt keine Stufe von „Hören“ (Marke).
  3. *Nichts anderes hängt an „Hören“:* für jede Stufe der fünf anderen Pakete ändert kein Ergebnis in `hoeren-*`
     `isUnlocked`, `sections`, `needsOf`, `basicsPlan`.
  4. *Ohne Ton kein Nachteil:* für jeden Kasten-Stand mit Hörstufen: `reviewPlan` mit `muted` enthält keine Hörstufe,
     `rep` der Hörstufen bleibt unverändert nach einer Runde „Wiederholen“; ohne `muted` wie bisher.

### 11. Statistik und gewichtete Auswahl

- `statKey` je Gruppe mit dem Zusatz „(gehört)“: „Halbtonschritt (gehört)“, „Ganztonschritt (gehört)“, „große Terz
  (gehört)“ … „reine Quinte (gehört)“, „Dur-Dreiklang (gehört)“, „Moll-Dreiklang (gehört)“, „Rhythmus mit 4 Tönen
  (gehört)“. Stufe mit und ohne Hilfen teilen sich den Eintrag; zweischrittig zählt nur „beide richtig“; keine Zeit.
- Gewichtete Auswahl über `adapt.pickAmong` wie Intervalle (Gruppe = `statKey`).
- Statistik je Stufe und Sterne-Summe folgen aus dem Paket (74 Stufen, 222 Sterne); Überschrift „Hören“. Die
  Wörter „(gehört)“ verlängern Einträge in „Schwache Stellen“: jeden neuen Eintrag einzeln bei 320 px messen (LESSONS).
- Notenkarte und Blitz unverändert.

### 12. Feinplan je Arbeitspaket

**Vorab festgelegt (gilt für alle APs):**
- Jeder AP auf eigenem `git worktree`-Ordner/Zweig (`wt-14-1` …), Server auf eigenem Port 8100–8199. Vor jedem
  Commit `npm test` und jede Testdatei einzeln (`timeout 100 node --test <Datei>`); Commits klein und sofort;
  Einträge „Umgesetzt“ in PLAN und LESSONS **sofort committen**, Zahlen späterer Läufe als eigener Commit.
- Vor dem Bau: `grep -rn readFileSync test/` (Tests, die Quelltext lesen), `grep -rn "dreiklang\"\]\|64\|192\|32\b"
  test/` (Zähl-Tests), `grep -rn "innerHTML" src/engine.js` (Fokus-Regeln: alle Stellen, an denen Knöpfe neu
  entstehen).
- **CSS:** Abschnitte am Ende von `css/style.css`, je AP ein Abschnitt und nur Klassen mit eigenem Vorsatz (Test aus
  AP 3 liest die Abschnitte):
  | Abschnitt | Vorsatz | AP |
  |---|---|---|
  | „Hören: Baukasten“ | `hr-bk-` | 1 |
  | „Hören: Schritte“ | `hr-schritt-` | 4 |
  | „Hören: Hilfen“ | `hr-hilfe-` | 5 |
  | „Hören: Vorführung“ | `hr-demo-` | 5 |
  AP 2 und AP 6 schreiben kein CSS (brauchen sie doch etwas, meldet der Agent es dem Koordinator).
- **Rechenkern `src/packs/hoeren-kern.js`** (AP 3, danach von 4 und 5 nur benutzt):
  - `vorrat(no)` → Liste; Einträge (genaue Form):
    - Stufen 1/2: `{ art: "schritt", low, high, halb: true|false, key }`
    - Stufen 3/4: `{ art: "rhythmus", bar: "4 8 8 2", toene: 4, einsaetze: [0, 1, 1.5, 2], key }` (`bar` in der
      Schreibweise von `parseBar` aus „Notenwerte“; `einsaetze` in Schlägen)
    - Stufen 5–8: `{ art: "intervall", low, high, iv: "k2"|"g2"|"k3"|"g3"|"r4"|"r5", key }`
    - Stufen 9/10: `{ art: "dreiklang", notes, root, type: "Dur"|"Moll", key }` (aus `dreiklang-kern.vorrat(1)`, nur
      `clef: "treble"`)
  - `IV` = Tabelle der sechs Intervalle `{ key, name, grob, stufen, halbtoene }` (aus `music.js` gerechnet, Test).
  - `ablenker(item, rand)` (Rhythmus): zwei Takte, gleiche `toene`, andere `einsaetze`; `tonZahlKnoepfe(n, rand)`.
  - `hearOf(item)` → `{ hear, hearMode, countIn, pulse }`; `playOf(item)` → `{ play, playTogether }`.
  - `leereZeile()` (SVG ohne Noten, Violinschlüssel), `revealOf(item)` (SVG mit den Noten der Aufgabe; Takt über
    `barSvg` aus „Notenwerte“, nur benutzt), `taktWahlSvg([a, b, c])` (drei Takte untereinander, Beschriftung A/B/C).
  - `SCHRITTE = { intervall: ["1 · Abstand", "2 · Groß oder klein"], dreiklang: ["1 · Untere Terz", "2 · Dur oder
    Moll"], rhythmus: ["1 · Töne zählen", "2 · Rhythmus wählen"] }`, `statOf(no, item)`.
- **Felder der Aufgabe, die parallele APs lesen** (AP 3 setzt sie schon): `q.item` (Eintrag des Vorrats,
  unverändert), `q.clef` (`"treble"`), `q.helpMarks` (Töne der Aufgabe, nur nach der Antwort markiert), `q.statKey`,
  `q.hear`, `q.hearMode`, `q.countIn`, `q.pulse`. Vorführungen lesen nur `q.item` – **seit AP 7** (Entscheidung Sandra
  nach M3) liest die Rhythmus-Vorführung nach der Antwort dazu `q.takte` (die drei Takte A, B, C der Aufgabe in ihrer
  Reihenfolge, einer davon `q.item`; `rhythmusDemo(item, takte)`, `wahlOf`).
- **Maße, auf die sich andere verlassen:** Die drei Takte in `taktWahlSvg` (AP 3) setzen ihre Höhe aus `barSvg`; die
  Vorführung „Rhythmus“ (AP 5) holt die x-Lage der Einsätze aus `layoutBar` (Notenwerte), nie aus festen Zahlen;
  Markierungen (Rahmen um Takt B, Punkte an Einsätzen) werden in einem Test gegen die Köpfe im SVG geprüft (LESSONS
  Regelvorschlag 30.11.).
- **Vorhandene Tests, die Pakete, Stufen oder Zahlen festhalten** (`grep` am Stand d0c2357; jeder einem AP
  zugeordnet; AP 3 sucht vor dem Bau noch einmal):
  | Datei | Stelle | AP |
  |---|---|---|
  | `test/klasse.test.js` | Z. 53–59 `dranFor(5/6/7…)` und MuG als ganze Objekte (+ `hoeren`) | 2 |
  | `test/store.test.js` | Z. 559 Liste der Paket-IDs (+ `hoeren`) | 3 |
  | `test/noten-paket.test.js` | Z. 166–171 Kasten 32 → 37, App 64 → 74 Stufen, 192 → 222 Sterne | 3 |
  | `test/repeat.test.js` | Z. 50–51 Kasten 32 → 37; Z. 352 ff. Tabelle der Voraussetzungen (64 → 74 Zeilen) | 3 |
  | `test/views/learn.test.js` | Z. 67 Reiter-Beschriftungen (+ „Hören“) | 3 |
  | `test/views/lehrkraft.test.js` | Z. 195 längster Link (läuft über `PACKS`; nur prüfen) | 3 |
  | `test/views/home.test.js`, `test/klasse.test.js` | Listen aus `sections`/`nextUp` über alle Pakete (Jahrgang 5/6) – vor dem Bau suchen | 3 |
  | `test/sw.test.js` | PRECACHE liest das Verzeichnis (`sw.js` ergänzen) | 3 |
  | `test/views/practice.test.js` | Liste `two` der zweischrittigen Stufen (+ 3, 7, 9) | 4 |
  | `test/packs/notenwerte.test.js` | Aufgaben der Stufen 8–10 mit `q.play` (nur anhängen: `q.pulse`) | 6 |
  | `test/screens.test.js` | Ableitungen aus `PACKS` (nur anhängen) | 6 |
  Regel: Erwartungen nur ändern, wo das neue Paket es begründet; jede Testdatei einzeln laufen lassen.

#### AP 1 – Hör-Baukasten (parallel zu AP 2)
- **Dateien:** `src/audio.js`, `src/engine.js`, `src/demo.js` (nur `frame.beats`, `frame.countIn`, `frame.pulse` in
  `toneSteps`), `src/views/practice.js` (Startkarte: Satz und Knopf „Ton einschalten und starten“, „Grundlagen
  wiederholen“ und „Wiederholen“ mit Hör-Aufgaben; Hinweis Kopfhörer), `src/views/learn.js` (nur Delegation
  `data-play` in den Lerntafeln), `src/app.js` (nur: Ton aus stoppt Planungen), `index.html` (nur `#pHear` in
  `#pPlay`), `css/style.css` Abschnitt „Hören: Baukasten“ (selbst anlegen); Tests: neu `test/audio.test.js`
  (Ersatz-`AudioContext`), `test/engine.test.js`, `test/demo.test.js`, `test/views/practice.test.js`,
  `test/views/learn.test.js` (alle nur anhängen). Nicht: Pakete, `store.js`, `klasse.js`, `repeat.js`.
- **Inhalt:** Abschnitt 6 „Engine- und Audio-Erweiterungen“ ganz; Probe-Stufe im Test (Stummel mit `hear: true`).
- **Tests:** `hearEvents` für jede Form (`sequence`, `together`, `both`, `countIn`, `pulse`, Pausen, `steps[i].hear`);
  Hörsperre an jedem Eingang (Knopf, Ziffer, Taste W, Klaviatur) mit Test je Weg; „Nochmal anhören“ beliebig oft;
  Start bei `muted` startet nicht, Knopf schaltet ein; `stop()` bei „Nächste Aufgabe“, Ansichtswechsel, Ton aus;
  keine Zeit bei `hear`; gemischte Runde mit Hör-Aufgabe; Fokus: `#pHear` bleibt beim Schrittwechsel fokussierbar
  (im echten Browser prüfen, LESSONS).
- **Akzeptanz:** alle 768 Tests unverändert grün; `node docs/screens/vergleich.mjs d0c2357` – Unterschiede je Paket
  0 (die Probe-Stufe ist nicht in `PACKS`); Browser 420/320 px hell/dunkel mit Probe-Stufe und Ersatz-Audio
  (Protokoll der geplanten Töne) – Abspielen, Sperre, Knopf, Ton aus.

#### AP 2 – Jahrgang, Spielstand, Wiederholen (parallel zu AP 1)
- **Dateien:** `src/klasse.js` (`hoeren` in D5/D6/D7 und `mug`, `NEU_SEIT_W14`, `dranBis`, Kommentar mit Quelle
  und Abrufdatum), `src/store.js` (`klasseDran` über `dranBis`), `src/repeat.js` (`reviewPlan` ohne Hörstufen bei
  `muted`; erkennt Hörstufen nur über `level.hear`), `src/views/home.js` (Zeile „Hörstufen warten …“),
  `src/views/lehrkraft.js` (Satz unter den Paketen); Tests: `test/klasse.test.js` (Z. 53–59 ändern, sonst
  anhängen), `test/repeat.test.js`, `test/views/home.test.js`, `test/views/lehrkraft.test.js` (nur anhängen), neu
  `test/hoeren-jahrgang.test.js` (Zusagen 2 bis 4 gegen einen Stummel des Pakets: 10 Stufen der Reihe nach,
  `hear: true`, Hilfen in den ungeraden).
- **Akzeptanz:** alle vorhandenen Tests grün (bis auf die genannten Zeilen); Gegenproben am echten Quelltext in einer
  Kopie des Repos (`dranBis` ohne Voreinstellung, `sameKlasse` ohne `dranBis`, `reviewPlan` ohne Filter …), jede
  lässt einen Test scheitern.

#### M1 – Prüfung AP 1 + 2 (unabhängiger Opus-Agent)
- Prüft Diff und Testergebnisse, nicht das ganze Repo; Vergleich alt gegen neu (`vergleich.mjs d0c2357`); Gegenproben
  am Quelltext in einer Kopie; Browser mit Ersatz-Audio; Feldformen gegen Abschnitt 6 und 9. Danach Zusammenführen,
  `step-retro`.

#### AP 3 – Paket-Gerüst „Hören“ (allein)
- **Dateien:** neu `src/packs/hoeren.js`, `hoeren-kern.js` (in diesem AP fertig), `hoeren-hilfen.js` und
  `hoeren-demo.js` (Gerüste mit den endgültigen Exportnamen, schlichte gültige Ausgaben), `src/packs/index.js`,
  `src/views/learn.js` (nur `LEARN_TABS`), `sw.js` (nur PRECACHE), `css/style.css` (die drei leeren Abschnitte
  „Hören: Schritte/Hilfen/Vorführung“), Tests der Tabelle oben (AP 3), neu `test/packs/hoeren.test.js`; Gerüst-Tests
  der Hilfen und Vorführungen **von Anfang an** in `test/packs/hoeren-hilfen.test.js` bzw. `hoeren-demo.test.js`
  (Besitzer AP 5; LESSONS).
- **Inhalt:** die 10 Stufen aus Abschnitt 2 (Titel, Untertitel, Hinweise, `hear`, `autoNext: false`, `helps` mit
  Gerüst), Vorräte, `VORAUSSETZUNGEN` (Abschnitt 7), `statKey`s und gewichtete Auswahl (Abschnitt 11). Alle Stufen
  noch **einschrittig** (die mit Hilfen fragen bis AP 4 nur ihren letzten Schritt).
- **Tests:** Zahl jedes Vorrats (Abschnitt 2), jedes Intervall Ton für Ton aus `music.js` (Halbtöne, Schreibweise, kein
  Eis/His/Ces/Fes), jeder Dreiklang aus `dreiklang-kern`, jeder Takt hat 4 Schläge; je Rhythmus-Aufgabe zwei
  Ablenker mit gleicher Tonzahl und anderen Einsätzen; nie dieselbe Aufgabe direkt hintereinander (Vergleich dessen,
  was man hört, LESSONS 04.12.); CSS-Vorsätze; PRECACHE; Wortliste (`texte.test.js`).
- **Akzeptanz:** `npm test` grün; Browser: jede Stufe startet und läuft eine Runde mit Ersatz-Audio; „Heute“,
  Statistik, Lehrkraft-Seite zeigen „Hören“; QR-Code mit längstem Link gemessen.

#### M2 – Prüfung AP 3 (unabhängiger Opus-Agent)
- Musikalische Richtigkeit jedes Vorrats per Skript, Zähl-Tests, Kanten, Jahrgang; Startkarten bei 320 × 640.

#### AP 4 – Aufgaben in zwei Schritten (parallel zu 5 und 6)
- **Dateien:** `src/packs/hoeren.js` (nur Aufgaben und Texte), `test/packs/hoeren.test.js`,
  `test/views/practice.test.js` (Liste `two`), CSS „Hören: Schritte“.
- **Inhalt:** Abschnitt 1 und 6 „Die Schritte und Texte je Stufe“, Rhythmus-Bilder A/B/C, Alt-Texte.
- **Tests:** jeder ganze Satz der Rückmeldung aus `music.js`/Notenwerten neu gebaut (nicht `includes`, LESSONS);
  Stufe 9 Schritt 1 klingt nur Grundton und Terz; Knöpfe in fester Reihenfolge; jede Startkarte gemessen.

#### AP 5 – Hilfen, Vorführungen, Lerntafeln (parallel zu 4 und 6)
- **Dateien:** `src/packs/hoeren-hilfen.js`, `src/packs/hoeren-demo.js`, ihre Testdateien, CSS „Hören: Hilfen“ und
  „Hören: Vorführung“.
- **Tests:** kein Hörbeispiel beginnt auf dem tiefsten Ton der Aufgabe; jede Lerntafel-Zeile nachgerechnet; jede
  Markierung gegen die Köpfe im SVG; `order` je Bühnenteil; bei 320 px im Bild angesehen.

#### AP 6 – Grundschlag in „Notenwerte“, Statistik, Browser-Skripte (parallel zu 4 und 5)
- **Dateien:** `src/packs/notenwerte.js` (nur `pulse: true` an den Aufgaben der Stufen 8, 9 und 10 mit Rhythmus),
  `test/packs/notenwerte.test.js` (anhängen), `src/views/stats.js` (nur falls „(gehört)“ eine Anpassung braucht),
  `docs/screens/spiel.mjs` (Ersatz-`AudioContext` per `addInitScript`, der jede geplante Note und jeden Klick
  protokolliert: „Hörprobe“), `ueberlauf.mjs`, `pruefung.mjs`, `screenshots.mjs`, `test/screens.test.js` (anhängen).
- **Inhalt:** Grundschlag nach der Antwort in „Takt füllen“ (nur Klang; Wartezeit `answerDelay` unverändert, weil der
  Grundschlag nicht über das Ende des Takts hinausläuft – Test). Skripte leiten die Hörstufen aus `PACKS` ab und
  prüfen im Lauf, dass vor jeder Antwort genau `hearEvents(q)` geplant wurde.

#### M3 – Prüfung AP 4–6 nach dem Zusammenführen (unabhängiger Opus-Agent)
- Browser über alle Hilfen, Vorführungen, Lerntafeln (beide Breiten, hell/dunkel); Hörprobe-Protokoll gegen die
  Aufgaben; Gegenproben am Quelltext; `vergleich.mjs d0c2357`: Unterschiede nur in „Hören“ und (Klang) „Notenwerte“
  8–10.

#### AP 7 – Zusammenführen, Doku, Cache, Läufe (allein)
- Doku: `docs/ARCHITEKTUR.md` (Paket „Hören“, neue Felder `level.hear`, `q.hear`, `hearMode`, `countIn`, `pulse`,
  `steps[i].hear`, `data-play`, `audio.unlock/schedule/available`, `dranBis`, 74 Stufen), `docs/KONZEPT.md`
  (Hörstufen, Ton nötig, nichts hängt daran), `README.md`, `CLAUDE.md` (Stand Welle 14, Entscheidungen), PLAN
  („Umgesetzt“), LESSONS über `step-retro`. Jede Zusage mit dem Code abgleichen.
- `sw.js`: `CACHE = "notenheld-v0.2.0-17"` (Test: mindestens -17, neue Dateien in PRECACHE).
- Läufe: `ueberlauf.mjs` `BREITEN=320` und `BREITEN=420` als zwei Läufe im Hintergrund (Zeitlimit ≥ 30 Min);
  `uhr40.mjs` Kuala Lumpur und Berlin; `pruefung.mjs` nach `/tmp/notenheld-pruefung-w14/`; `screenshots.mjs`.
- **Hörprobe durch Menschen:** Die Skripte prüfen nur, *was* geplant wird. Wie es klingt (Lautstärke, Klick,
  Tempo, Handy-Lautsprecher, iPhone-Stummschalter) prüft Sandra am Gerät – **[OFFEN Sandra]**, Liste im Bericht.

#### M4 – Abschlussprüfung
- Drei Perspektiven (Lehrkraft, Jugendliche, Wissenschaft: Musiktheorie und Hörpsychologie/Lernpsychologie) je
  Abschnitt: richtig, übersichtlich, anschaulich, ansprechend; dazu Vor-Push-Prüfung (heikel: Push geht sofort live).
  Danach Korrektur (Opus), Nachprüfung (unabhängiger Opus-Agent), Push nur mit Sandras Ja.

**Akzeptanz der Welle.** `npm test` grün; alle 10 Stufen je eine Runde bei 420 und 320 px, hell und dunkel, mit
Hörprobe-Protokoll; Start ohne Ton zeigt den Einschalt-Knopf; „Wiederholen“ ohne Ton nimmt keine Hörstufe und
straft nicht; alter Spielstand mit Jahrgang sieht „Hören“ unter „Jetzt dran“ (Jg. 6) ohne Rückfrage; alter Link fragt
nicht noch einmal; andere Pakete unverändert (bis auf den Grundschlag in Notenwerte 8–10); kein Überlauf, keine
Konsolenfehler; Farben nur über Tokens.

**Entscheidungen des Plans (ohne Rückfrage, jeweils begründet oben).**
- Eigene Paket-ID `hoeren`; keine Umnummerierung, keine Umstellung, kein neuer Marker.
- `dran.hoeren` fehlt in alten Ständen → Voreinstellung, gelesen nur über `dranBis` (kanonische Form wie `vz`).
- Synthetisch bleiben (Dreieckswelle; Klick als kurzer Sinuston); Planung auf der Uhr des `AudioContext`.
- Nur Violinschlüssel-Lage (Handy-Lautsprecher).
- Hörsperre bis zum Ende des ersten Klangs; Taste W; keine Zeitmessung; alle Hörstufen warten auf „Nächste Aufgabe“.
- `navigator.audioSession` nicht setzen (Stummschalter bleibt wirksam).
- Kein Anhören in den Lesestufen anderer Pakete in dieser Welle (außer Frage F10 sagt anders).

### 13. Offen für Sandra (Welle 14)

Gebaut wird jeweils die **Voreinstellung (empfohlen)**, solange Sandra nichts anderes entscheidet. Dazu ohne
eigene Frage, im Bericht nach dem Bau vorzulegen:
- alle Texte und Alt-Texte dieses Entwurfs (Abschnitte 2, 3, 5, 6, 8, 9) – Freigabe vor dem Bau (about-me);
- Hörprobe am Gerät (Lautstärke, Tempo 100, Klick, Handy, iPhone-Stummschalter) [OFFEN Sandra];
- Kandidaten für Liedanfänge (nur falls F8 = B oder C; **ungeprüft, aus Erinnerung, nicht als Tatsache
  verwenden**): „Alle meine Entchen“ (große Sekunde?), „Kuckuck, Kuckuck, ruft's aus dem Wald“ (kleine Terz
  abwärts?), „Alle Vögel sind schon da“ (große Terz?), „O Tannenbaum“ (Quarte?), „Morgen kommt der Weihnachtsmann“
  (Quinte?) – Intervall, Richtung und Gemeinfreiheit von Melodie und Text **entschieden 10.12.2026: Claude stellt die Liste aus belegten Noten zusammen, Schüler dürfen eigene Beispiele hinzufügen (Abschnitt „Entscheidungen Sandra 10.12.2026“, Punkt 13)**; die
  Noten liefert Sandra, nichts wird aus dem Gedächtnis notiert.

---

### Umgesetzt AP 1 (Hör-Baukasten, 07.12.2026, Opus, Zweig `wt-14-1`)

- `audio.js`: `unlock()`, `available()`, `running()`, `schedule(events)` → `{ stop(), endsAt, length, onstop }`, Klick
  (Sinus 1000/1600 Hz, 30 ms, `CLICK_VOL` 0,12 / `CLICK_ACCENT_VOL` 0,2), `HEAR_LEAD` 0,05, `stopAll()`; Ton aus beendet
  Planungen. `BEAT_MS` liegt jetzt in `audio.js` (engine.js gibt ihn weiter; demo.js ohne Kreis-Import).
- `engine.js`: `hearOf(q, step)`, `hearChanged`, `hearEvents(q, step, { play })`, `hearMs`, `parsePlayAttr`,
  `playAttrQuestion`, `isHearKey`, `playButton`, `isHearLocked`; `HEAR_GAP` 900, `HEAR_DUR` 0,8, `HEAR_CHORD_MS` 1600.
  Ablauf wie Abschnitt 6 (Ablauf 2–8); `q.play` nach der Antwort über die Planung bei Hör-Aufgaben und bei `q.pulse`.
- `demo.js`: `frame.beats`, `frame.countIn`, `frame.pulse` (Ton `null` = Pause), solche Bilder über `schedule`.
- Startkarte, `#pHear`, `data-play` in Hilfen und Lerntafeln, Ansichtswechsel stoppt Klänge; CSS „Hören: Baukasten“.
- Entscheidungen ohne Rückfrage: Hörsperre nur, wenn wirklich ein Klang läuft (kein Klang → keine Sperre, nichts hängt
  fest); „Nochmal anhören“ während der Sperre verlängert sie; nach der Antwort spielt es `q.play`; ein Schritt spielt
  beim Wechsel von selbst, wenn sein Klang anders ist als der des vorigen (`hearChanged`); Ziffern wählen in
  Hör-Aufgaben immer die Knöpfe; vor dem ersten Klang `aria-label` „Anhören (Taste W)“; CSS-Abschnitt vor den
  Abschnitten der Welle 13 (Test verlangt diese als letzte). Bericht: `/tmp/w14/berichte/AP1_bericht.md`.

### Umgesetzt AP 2 (07.12.2026, Zweig `wt-14-2`, Opus)
- `klasse.js`: `hoeren` in D5 (4), D6/D7 (10), MuG gleich; `NEU_SEIT_W14`, `dranBis` (fehlt `hoeren` → Voreinstellung,
  unbrauchbarer Wert → 0), benutzt von `dranOf`, `sameKlasse`, `eigen`, `store.klasseDran`. `parseLink` behält die
  Voreinstellung von `hoeren` auch ohne das Paket (Ergebnis vor und nach AP 3 gleich). `setKlasse`/`clearKlasse` heben
  die Marke `klasseOffen.hoeren` über `dranBis`; beim Laden kommt nichts dazu (Zusage 1, gegen 159b2f0 an 51 Ständen
  verglichen: gleich).
- `repeat.js`: `reviewPlan` lässt bei `state.muted === true` Stufen mit `level.hear === true` aus; `isHearLevel`,
  `hearOnlyWaiting`. `home.js`: Zeile „Hörstufen warten, bis du den Ton einschaltest.“ (`HEAR_WAIT_TEXT`) in `small`.
- `lehrkraft.js`: Satz „Hören braucht Ton …“ unter den Paketen in `#tDran`, **nur wenn es das Paket `hoeren` gibt**
  (sonst meinte „diese Stufen“ nichts); kein CSS.
- Tests: Stummel `test/hoeren-stummel.js` (`mitHoeren(PACKS)`: echtes Paket, sobald es in `PACKS` steht);
  `test/klasse.test.js` läuft über `mitHoeren(PACKS)`, Erwartungen `dranFor` und Marke (+ `hoeren`); neu
  `test/hoeren-jahrgang.test.js` (Zusagen 1–4). Längster Link mit sechs Paketen: 148 Zeichen, QR Version 8 (wie mit fünf).

### Geprüft M1 (AP 1 + 2, 07.12.2026, unabhängiger Opus-Agent, Zweig `m1-pruefung`)

- Urteil: **bestanden nach Korrektur**. Kein A-Befund; drei B-Befunde korrigiert, Bericht `/tmp/w14/berichte/M1_pruefung.md`.
  - B1 (8b74944): Bei Ton aus ersetzte „Der Ton ist aus. …“ die Rückmeldezeile (Frage, Frage von Schritt 2, Auflösung samt
    Farbe verschwanden). Jetzt eigene Zeile `span.hr-bk-muted` zusätzlich, höchstens einmal.
  - B2 (28e554f): Ohne Web Audio sperrte die Karte „Auf diesem Gerät …“ die ganze Runde „Wiederholen“, auch für die anderen
    Pakete. Jetzt `reviewPlan(state, packs, heute, { sound: false })` lässt Hörstufen aus wie bei Ton aus (Startseite und
    Runde geben `audio.available()` mit).
  - B3 (65000e5): Drei Schleifen über alle `PACKS` in den AP-1-Tests (`test/engine.test.js`
    „isHearKey …“, `test/views/practice.test.js` „hearGate …“ und „Startkarte der Hörstufe …“) verlangten „keine
    Stufe ist eine Hörstufe“ und wären mit dem Paket aus AP 3 gescheitert; sie stehen in keiner Dateiliste von AP 3.
    Jetzt über alle Pakete außer `hoeren`.
  - Testlücken aus Gegenproben geschlossen (fe0437f: `hearStartCard`, `hearStartAction`, Hörbeispiel der Hilfen, Aufschrift
    nach der Antwort); Zufallsfehler im Test „Stufe 10 bis 13“ (Tonleitern) behoben (c115aa8, Testfehler).
- `npm test` 831 grün (3 Läufe); `vergleich.mjs d0c2357` 512 Runden ohne Unterschied (auch `--fokus`); Browser 420/320 px
  hell/dunkel mit Stummel `hoeren` und Ersatz-Audio 140 Prüfungen grün.
- Vorgaben für AP 3–5: CSS-Abschnitte „Hören: …“ als Block direkt vor „Lehrkräfte: Tonarten“ in der Reihenfolge der
  Tabelle (Baukasten, Schritte, Hilfen, Vorführung); `test/css.test.js` bleibt. Feld für „nacheinander, dann zusammen“
  nach der Antwort: Vorschlag `q.playMode` im Bericht (vor AP 3/4 im Plan festlegen).

### Festlegungen vor AP 3 (Koordinator, 07.12.2026, aus der Prüfung M1)

Technische Festlegungen (keine Musiktheorie, keine neuen Texte); übernommen aus `M1_pruefung.md`, Abschnitt „Vorschläge für AP 3–5“, wörtlich:

- **CSS-Regel:** Alle Abschnitte „Hören: …“ als **zusammenhängender Block direkt vor „/* ===== Lehrkräfte: Tonarten“**, in
  der Reihenfolge der Plan-Tabelle: Baukasten (steht schon), Schritte (AP 4), Hilfen (AP 5), Vorführung (AP 5). AP 3 legt
  die drei leeren Abschnitte dort an. Tests lesen die Abschnitte über ihre Überschrift, nie über die Lage;
  `test/css.test.js` (Z. 255, die fünf Abschnitte der Welle 13 als letzte) bleibt unverändert.
- **Feld „nacheinander, dann zusammen“ nach der Antwort** (vor AP 3/4 im Plan festlegen):
  - `q.playMode` (optional, String): `"sequence"` | `"together"` | `"sequence-together"`. **Fehlt es, gilt das heutige
    Verhalten** (`q.playTogether` und mehr als ein Ton → together, sonst sequence); keine vorhandene Aufgabe setzt es
    (Vergleich bleibt 0).
  - Gelesen nur über die vorhandene Funktion `playMode(q)` in engine.js: liefert `q.playMode`, wenn es in
    `PLAY_MODES = ["sequence", "together", "sequence-together"]` steht, sonst wie bisher.
  - `"sequence-together"` nur über die Planung (`hearEvents(q, step, { play: true })`, also bei `level.hear` oder
    `q.pulse`): Töne bei `k · HEAR_GAP` mit `HEAR_DUR` (wie vor der Antwort gehört), danach der Zusammenklang bei
    `n · HEAR_GAP` (ein Abstand nach dem letzten Einsatz) mit `CHORD_RING`, Lautstärke `TONE_VOL / √n`. Ohne Planung
    (alte Stufen) nicht erlaubt (Test: keine Stufe ohne `hear` setzt es).
  - AP 4: Intervalle (Stufen 1/2, 5–8) `playMode: "sequence-together"`; Dreiklänge (9/10) `playTogether: true` (wie
    heute); Rhythmus (3/4) ohne Feld, mit `pulse`. Tests: `hearEvents` je Form, `answerDelay` unberührt (alle
    Hörstufen `autoNext: false`).
- **Wer baut `q.playMode`:** AP 3 (läuft allein) ergänzt `playMode(q)`/`PLAY_MODES` und `hearEvents(…, { play: true })` in `src/engine.js` mit Tests; AP 4 setzt nur die Felder an den Aufgaben.
- **AP 3:** `question` der Hörstufen ohne Nebenwirkung beim Probe-Aufruf (C 4); Stummel-Voraussetzungen (C 12);
  die Listen aus B3 sind schon angepasst – AP 3 prüft in `test/packs/hoeren.test.js`, dass jede Stufe `hear: true` hat.
- **AP 4:** kein eigenes `steps[i].hear` in Stufe 3 und 7 (C 6).
- **AP 5:** W/„Nochmal anhören“ bei offener Vorführung (C 3).
- **M3:** Hörstufen und `q.pulse` mit dem Hörprobe-Protokoll im Browser belegen (C 9).


---

### Umgesetzt AP 3 (Paket-Gerüst „Hören“, 07.12.2026, Opus, Zweig `wt-14-3`)

- `src/packs/hoeren-kern.js` (fertig): `vorrat(no)` in den Formen aus Abschnitt 12, `IV`, `GROB`, `ALLE_TAKTE`,
  `ablenker(item, rand, no?)` (Stufe 3 bzw. 4 aus der Herkunft des Eintrags), `tonZahlKnoepfe`, `hearOf(item)`,
  `playOf(item)` (Intervalle schon mit `playMode: "sequence-together"`), `klangKey` (Vergleich des Gehörten),
  `leereZeile`, `revealOf`, `taktWahlSvg`, `rhythmusName`, `einsatzText`, `SCHRITTE`, `statOf`, `alleStatKeys`.
- Vorräte nachgerechnet, alle Zahlen des Plans bestätigt: 22 (9 + 13), Rhythmus 29 → 27 und 139 → 137 Takte (Stufe 4:
  107 verschiedene Einsatzfolgen), 71 (9 + 13 + 11 + 12 + 13 + 13), 23 (12 Dur, 11 Moll). Regel des Rhythmus-Vorrats:
  Tonzahl mit mindestens drei verschiedenen Einsatzfolgen.
- `src/packs/hoeren.js`: 10 Stufen mit Titeln, Untertiteln (3: „4/4-Takt · 27 Aufgaben · zwei Schritte · mit Hilfen“,
  4: „4/4-Takt mit Pausen und Punkten · 137 Aufgaben“), Hinweisen, `helpsTitle`/`helpText`, `hear`, `autoNext: false`,
  Voraussetzungen, gewichtete Auswahl; noch einschrittig (3, 7, 9 fragen bis AP 4 den letzten Schritt).
  Gerüste `hoeren-hilfen.js` (`beispielStart`, `hilfeHtml`, `HILFE_STUFEN`) und `hoeren-demo.js` (`intervallDemo`,
  `durMollDemo`, `rhythmusDemo`, `boards`, `TAFELN`). Registriert als sechstes Paket, Reiter „Hören“, PRECACHE, die
  drei leeren CSS-Abschnitte vor „Lehrkräfte: Tonarten“.
- `src/engine.js`: `PLAY_MODES`, `playMode(q)` mit `q.playMode`, `hearEvents(…, { play: true })` mit
  „sequence-together“ (Festlegungen vor AP 3).
- Abweichungen vom Plan: `guess` auch in Stufe 1 (zwei Knöpfe, Regel der Architektur wie Tonleitern 1); kein `skill`
  an 4 und 10 (keine Kante zeigt dorthin, Regel der Architektur). Stufe 1 noch ohne Klaviatur: Die Engine markiert
  `q.helpMarks` schon vor der Antwort; `helpTable` bekommt die Aufgabe nicht (Anfangston der Hörbeispiele) – für AP 5
  bzw. den Koordinator.
- Entscheidungen Sandra 07.12.2026 (M1 C 1 und C 2), in `src/views/home.js`: Ohne Web Audio steht auf der Karte
  „Heute“ bei fälligen Hörstufen „Auf diesem Gerät kann die App keinen Ton spielen. Hörstufen werden ausgelassen.“;
  bei Ton aus bzw. ohne Web Audio steht die Zeile auch, wenn neben den Hörstufen andere Stufen fällig sind.
- Zähl-Tests angepasst (Kasten 37, 74 Stufen, 222 Sterne, Tabelle der Voraussetzungen, Reiter, Paketlisten), dazu
  Listen über alle Stufen, die nicht in der Tabelle von Abschnitt 12 standen (`test/engine.test.js` Überschriften der
  Hilfen und Zahl der Vorführungen, `test/packs/dreiklang.test.js` und `test/packs/tonleitern.test.js` Paketliste,
  `test/views/practice.test.js` Startkarte und `helpOffer`, `test/views/stats.test.js`). Längster Link mit sechs
  Paketen: 148 Zeichen, QR Version 8. Bericht: `/tmp/w14/berichte/AP3_bericht.md`.

### Geprüft M2 (AP 3, 07.12.2026, unabhängiger Opus-Agent, Zweig `m2-pruefung`)

- Urteil: **bestanden nach Korrektur**. Kein A-Befund; zwei B-Befunde korrigiert, Bericht `/tmp/w14/berichte/M2_pruefung.md`.
  - B1 (7a3e12d, AP 3 [OFFEN] 1): Die Engine markierte `q.helpMarks` auf der Hilfe-Klaviatur schon vor der Antwort (in
    Hörstufen die Lösung); `level.helpTable(ctx)` bekam die Aufgabe nicht.
  - B2 (06c9484): `helpTable` von „Hören“ reicht die Aufgabe an `hilfeHtml(no, item)` weiter (Anfangston c' bzw. g').
- **Vertrag der Engine für AP 5** (`src/engine.js`, ohne `level.hear` alles wie vorher, `vergleich.mjs d0c2357` 0):
  - `helpText` und `helpTable` als Funktion bekommen `ctx = { state, q }` (`ctx.q` = die aktuelle Aufgabe, auch bei
    zwei Schritten dieselbe; in der gemischten Runde gibt es keine Hilfen). `hilfeHtml(no, ctx.q.item)` liest daraus
    den Anfangston (`beispielStart`).
  - Hörstufen (`level.hear`) mit `"klaviatur"` in `helps`: Vor der Antwort zeigt `.help-keys` die Klaviatur **ohne
    Marken und ohne Ausschnitt** (`helpKeysHtml(q, false)`: `helpFrom(q)`, `helpOctaves(q)`, `q.helpFit` und
    `q.helpMarks` bleiben unbenutzt). Nach der letzten Antwort der Aufgabe (auch nach „daneben“; nicht nach Schritt 1)
    ersetzt die Engine den Inhalt von `.help-keys` durch `helpKeysHtml(q, true)` – Marken aus `q.helpMarks`,
    Ausschnitt aus `q.helpFit` bzw. den Marken (wie in „Intervalle“). AP 5 schreibt also nur `helps: ["klaviatur",
    "tabelle"]` und lässt `q.helpMarks` von AP 3 stehen; eigene Marken in `helpTable` nur über `data-after-answer`.
- Unabhängig nachgerechnet (`/tmp/m2-tools/pools.mjs`, eigene Tonhöhen- und Schlagrechnung): 22 (9 + 13), 71
  (9 + 13 + 11 + 12 + 13 + 13), 23 (12 Dur, 11 Moll, gleich `dreiklang-kern`), Rhythmus 29 → 27 und 139 → 137, jeder
  Takt 4 Schläge, Ablenker über 40 Zufallsfolgen je Takt, 3000 Aufgaben je Stufe ohne direkte Wiederholung des Gehörten;
  Kanten (§7), keine Kante auf „Hören“, `isUnlocked` fremder Stufen unabhängig, Jahrgang 5 → 4, 6–13 → 10 (auch MuG),
  17 statKeys mit „(gehört)“ ohne Kollision; `q.playMode` wie „Festlegungen vor AP 3“. 16 Gegenproben am Quelltext
  (Kopie `/tmp/m2-gp`), alle scheitern. Startkarten bei 320/420 × 640 mit und ohne Empfehlung: erster Knopf überall im
  ersten Bildschirm (knappste: `hoeren-2` 320 px mit Empfehlung, unterer Rand 571 bei Grenze 580 – AP 4 misst neu).
- Offen für Sandra (Zahlen im Bericht): Halbe bzw. punktierte Viertel über die Taktmitte (Stufe 3: 4 von 27 Takten,
  ohne sie 21; Stufe 4: 18 von 137, ohne sie 119); Rhythmus-Bild auf h', Klang a'.

### Entscheidungen Sandra vor AP 4 (07.12.2026, per Knöpfe, aus M2 Punkt 4/5 und C5)

- **Taktmitte:** Rhythmus-Takte mit Halber oder punktierter Viertel über die Taktmitte (Schlag 2 → 3) **rausnehmen** – in Stufe 3 und 4 (wie „Takt füllen“ in Notenwerte).
- **Pausen:** In Stufe 4 Takte mit zwei Viertelpausen auf 1–2 bzw. 3–4 **und** Takte mit nur einem Ton **rausnehmen**.
- **Tonhöhe:** Rhythmus **auf h' spielen** (passend zum Notenbild auf der Mittellinie); die Angabe „a', 440 Hz“ in §2 ist damit ersetzt.
- Umsetzung in AP 4 (`hoeren-kern.js` gehört in dieser Phase AP 4; AP 5 liest nur). Neue Vorrats-Zahlen rechnet AP 4 nach, hält sie im Test fest und trägt sie in die Untertitel 3/4 ein (Regel „mindestens drei Takte je Tonzahl“ bleibt).

### Umgesetzt AP 4 (Aufgaben in zwei Schritten, 07.12.2026, Opus, Zweig `wt-14-4`)

- **Vorräte nach Sandras Entscheidungen** (`hoeren-kern.js`, `ueberMitte`, `zweiPausen`): Stufe 3 **21** Aufgaben (Tonzahlen
  4/5/6/7: 5/6/6/4 Takte, 21 verschiedene Einsatzfolgen), Stufe 4 **99** Aufgaben (2–7 Töne: 9/24/28/22/12/4, 80
  Einsatzfolgen). Rechenweg: 29 bzw. 139 Takte → ohne Taktmitte 25 bzw. 121 → Stufe 4 ohne zwei Viertelpausen auf 1–2/3–4
  und ohne Ein-Ton-Takte 100 → Regel „≥ 3 Einsatzfolgen je Tonzahl“ 21 bzw. 99 (fällt weg: der 8-Ton-Takt). Jede Aufgabe
  hat zwei Ablenker (Test über jeden Eintrag, 8 Zufallsfolgen). Untertitel 3/4 mit 21 bzw. 99. Rhythmus klingt auf h'
  (`RHYTHMUS_TON = PITCH` aus „Notenwerte“). statKey „Rhythmus mit 1 Ton (gehört)“ entfällt.
- **Zwei Schritte** (`twoSteps`, Startkarte „Beide Schritte müssen stimmen.“): 3 Töne zählen (vier Zahlen aufsteigend) →
  Rhythmus A · B · C, die drei Takte erst ab Schritt 2 (`steps[1].svg`; in Schritt 1 verrieten sie die Zahl); 7 Abstand →
  klein oder groß, Quarte/Quinte einschrittig mit „reine …“; 9 untere Terz (`steps[0].hear` nur Grundton und Terz, „both“)
  → Dur · Moll (`steps[1].hear` der Dreiklang, spielt beim Schrittwechsel von selbst). Kein eigenes `hear` in 3 und 7.
  `playMode` unverändert aus AP 3 (Festlegungen vor AP 3).
- Texte wie Abschnitt 6; nach Muster gebildet (Bericht [OFFEN]): „Nicht ganz: Es war eine Terz.“ (7), „Nicht ganz: Unten
  liegt eine große Terz.“ (9), Teilerfolg 9 „Dur oder Moll stimmt, die Terz nicht: große Terz unten → Dur.“
- Drei Takte zur Wahl in der Aufgabe beschnitten (`taktWahlSvg(items, { knapp: true })`, Zeile 94 statt 122 Einheiten, Grenzen
  aus der Tinte gemessen; ohne Option unverändert für AP 5) und im CSS „Hören: Schritte“ höchstens 210 px hoch: Antwortknöpfe
  vorher unter dem Menü (Stufe 4 bis 752), jetzt bei 320/420 × 640 unten 546–574 (Grenze 580).
- Gemessen 320/420 × 640, hell/dunkel: Startkarten aller 10 Stufen mit Empfehlung erster Knopf unten höchstens 571 (Stufe 2
  bei 320 px, unverändert), Stufe 3 mit „Beide Schritte müssen stimmen.“ 562; ohne Empfehlung Antwortknöpfe der ersten
  Aufgabe höchstens 577 (Stufe 8, 420 px). Browser-Runden 3/4/7/8/9/10 mit Ersatz-Audio: 864 Prüfungen, 0 Fehler (Rhythmus
  494 Hz, Stufe 9 Schritt 1 nur Grundton und Terz, Schritt 2 spielt den Dreiklang von selbst, Teilerfolge gesehen).
  `npm test` 875 grün; `vergleich.mjs d0c2357` 512 Runden ohne Unterschied; 36 Gegenproben am Quelltext, 35 scheitern
  (die eine grüne ist gleichwertig: Ein-Ton-Takte fallen schon durch die übrigen Filter).
- Nachtrag (Koordinator, aus AP 5): Stufe 1 hat `helps: ["klaviatur", "tabelle"]` (Abschnitt 3); vor der Antwort Klaviatur ohne
  Marken, danach genau die zwei Töne (Test, Browser 320/420 hell/dunkel je 3 Aufgaben, 0 Fehler).
- Bericht `/tmp/w14/berichte/AP4_bericht.md`.


### Umgesetzt AP 5 (Hilfen, Vorführungen, Lerntafeln, 07.12.2026, Opus, Zweig `wt-14-5`)

- `src/packs/hoeren-hilfen.js`: Hörbeispiele je Stufe mit Hilfen über c' bzw. g' (Aufgabe auf c'): 1 „▶ Halbtonschritt
  c'–cis'“, „▶ Ganztonschritt c'–d'“; 3 „▶ Vorzähler und Grundschlag allein“ (vier Klicks, dann vier Schläge ohne Ton) und
  die Zählleiste aus „Notenwerte“; 5 Tabelle „Intervall · Stufen · Halbtöne · ▶“ (große bzw. reine Form); 7 Tabelle
  „Intervall · Halbtöne · ▶“ (sechs Intervalle); 9 „▶ große Terz“, „▶ kleine Terz“, „▶ C-Dur-Dreiklang“, „▶ c-Moll-Dreiklang“
  und `typenTabelle(["dur", "moll"])`. Knöpfe `data-play` (MIDI), `aria-label` „Hörbeispiel … abspielen“; bei Ton aus
  der Satz der Engine (`playButton`). Exporte für die Tafeln: `playBtn`, `ariaOf`, `bisText`, `halbtonOf`, `ganztonOf`, `ueber`.
- `src/packs/hoeren-demo.js`: drei Vorführungen mit je vier Bildern (Frage → violett → grün → Ergebnis), Klang aus
  `hearOf`/`playOf` des Kerns (Abstand `HEAR_GAP` über `beats`), Intervall mit Stufen- und Halbton-Bild aus „Intervalle“
  (`demoStaffSvg`, `demoKeysSvg`, `COUNT_RULE`), Dur/Moll mit Klammer um die untere Terz (x über `kopfX`), Rhythmus mit
  Ringen an den Einsätzen (`layoutBar`/`elementCenter`), drei Notenbildern (Ablenker aus `ablenker` mit festem Zufall je
  Aufgabe, keiner über die Taktmitte; der gehörte Takt als B) und Zählleiste im Ergebnis. Sieben Lerntafeln im Reiter
  „Hören“ (`section.hr-demo-tafel`; Vorführungen mit `mount`, Beispiele große Terz c'–e', C-Dur/c-Moll, „4 8 8 2“).
- Tests: kein Hörbeispiel auf dem tiefsten Ton der Aufgabe (über den Klang, jede Aufgabe), jede Zeile und jeder Satz mit
  `music.js` bzw. den Schlägen nachgerechnet, jede Markierung gegen die Köpfe im SVG, `order` je Teil der Bühne,
  `parsePlayAttr` für jeden Knopf, Satz bei Ton aus. 44 Gegenproben am Quelltext, alle scheitern. Browser 320/420 px,
  hell/dunkel: alle Hilfen, Vorführungen und Tafeln ohne Überlauf (nach Korrektur der Tabellen bei 320 px).
- Fremde Testdatei: Liste der Tafeln mit `mount` in `test/views/learn.test.js` (+ drei Tafeln „Hören“), stand in keiner
  Dateiliste. Bericht: `/tmp/w14/berichte/AP5_bericht.md`.
- [OFFEN Koordinator] Klaviatur der Stufe 1: `helps` steht in `hoeren.js` (AP 4) noch auf `["tabelle"]`, nötig
  `["klaviatur", "tabelle"]` für Stufe 1. C 3 (W bei offener Vorführung) braucht `engine.js`. `demo.js` kann je Bild nur
  „nacheinander“ oder „zusammen“ und „Abspielen“ blättert jede Sekunde weiter (schneidet Takt und Intervall ab).


### Umgesetzt AP 6 (Grundschlag, Statistik, Browser-Skripte, 07.12.2026, Opus, Zweig `wt-14-6`)

- `src/packs/notenwerte.js`: `pulse: true` in `barBase` (alle Aufgaben „Takt füllen“ der Stufen 8 und 9, damit die
  Takt-Aufgaben in 10). Nur Klang nach der Antwort; `answerDelay` unverändert (Test: die Planung samt Vorlauf endet
  spätestens mit dem Takt, 2400 ms; Wartezeit mit und ohne `pulse` gleich 2700 ms). Endet ein Takt mit einer Pause,
  klingen die Klicks in die Pause hinein (bis zum Taktende).
- `test/engine.test.js` (nur der Test „Ablauf Notenwerte Stufe 8: sofort „Nächste Aufgabe“ …“, mit Erlaubnis des
  Koordinators; stand in keiner Dateiliste): mit `pulse` plant die Engine den ganzen Takt (8 Oszillatoren) – jetzt
  zwei Fälle, (a) ohne `pulse` wie bisher, (b) mit `pulse` bekommt jeder offene Oszillator beim Weitergehen `stop(0)`.
- `src/views/stats.js` unverändert: alle Einträge „(gehört)“ einzeln bei 320 und 420 px ohne Überlauf (Zahlen im
  Bericht `/tmp/w14/berichte/AP6_bericht.md`; bei 320 px zwei bis drei Zeilen je Name).
- `docs/screens/spiel.mjs`: „Hörprobe“ (`HOERPROBE`/`hoerprobe(ctx)`: Ersatz-`AudioContext`, protokolliert jeden
  geplanten Ton und Klick je Aufgabe); `answerQuestion` wartet in Hörstufen das Ende der Hörsperre ab und prüft vor
  jeder Antwort genau `hearEvents(q, Schritt)` (Schritt 0 und Schritte mit `hearChanged`), nach der letzten Antwort
  (Hörstufen, `q.pulse`) genau `hearEvents(q, Schritt, { play: true })`; Zähler `HOERPROBE_STAND`.
- `ueberlauf.mjs`: Hörprobe; vierte Runde „Wiederholen“ (zwei Hörstufen im Kasten + Stufe mit Grundschlag, aus
  PACKS); Messung „(gehört)“ je Breite (`alleStatKeys`); `NUR=<RegExp>` für begrenzte Läufe. `pruefung.mjs`: Hörprobe,
  Szenen „hoeren“, „hoeren-ohne-ton“, „notenwerte-grundschlag“ am Ende; Hörstufen in „stufen“ starten über „Ton
  einschalten und starten“. `screenshots.mjs`: Hörprobe, Abbruch bei einer Hörstufe im Bild „Üben“.
- `vergleich.mjs d0c2357` (auch `--fokus`): 512 Runden, kein Unterschied; nur im neuen Stand `hoeren-1` … `-10`. Der
  Grundschlag ist dort nicht sichtbar (die Spur läuft mit Ton aus) – belegt durch die Tests und die Hörprobe.

### Geprüft M3 (AP 4–6 nach dem Zusammenführen, 07.12.2026, unabhängiger Opus-Agent, Zweig `m3-pruefung`)

- Urteil: **bestanden nach Korrektur**. Kein A-Befund; fünf B-Befunde korrigiert (vier Entscheidungen des Koordinators
  zu den [OFFEN]-Punkten, eine Testlücke), Bericht `/tmp/w14/berichte/M3_pruefung.md`.
  - B1 (417068a, AP 4 [OFFEN] 2): Stufe 9, Schritt 1 klingt jetzt „nacheinander, dann zusammen“ (Abschnitt 1). Neu
    `hearMode: "sequence-together"` vor der Antwort (`HEAR_MODES`; Töne im Abstand `HEAR_GAP` mit `HEAR_DUR`, ein Abstand
    nach dem letzten Einsatz zusammen – dieselbe Planung wie `q.playMode` nach der Antwort). Schritt 2 bleibt `"both"`.
  - B2 (87341b3, AP 5 [OFFEN] 3): „Abspielen“ der Vorführung blättert erst weiter, wenn der Klang des Bilds zu Ende ist
    (`demo.frameMs`; neu `frame.planned` für Zusammenklänge über die Planung). Bilder ohne Planung (alle Vorführungen
    der anderen Pakete) bleiben genau `FRAME_MS` (Test über alle).
  - B3 (01d7d6c, AP 5 C 3): W bzw. „▶ Nochmal anhören“ bei offener Vorführung beendet deren Klang und hält „Abspielen“
    an (`demo.hush()`, die Vorführung bleibt offen); die Knöpfe der Vorführung beenden den Klang der Aufgabe. Es klingt
    immer nur, was zuletzt gedrückt wurde.
  - B4 (8c85893, AP 6 [OFFEN] 1): `pruefung.mjs` schreibt nach `/tmp/notenheld-pruefung-w14/` (Test zieht mit).
  - B5 (45b3438): Test der Hörprobe beim Schritt mit eigenem Klang (Gegenprobe ohne `hearChanged` blieb grün).
- AP 4 [OFFEN] 4 (Rhythmus-Vorführung zeigt die drei Takte unbeschnitten): bei 320 px 254 × 291 px, kein Überlauf →
  C, bleibt.
- `vergleich.mjs d0c2357` (auch `--fokus`): 512 Runden ohne Unterschied, neu nur `hoeren-1` … `-10`. 34 Gegenproben am
  Quelltext (Kopie), 32 scheitern, 2 gleichwertig. Browser (eigenes Skript, 320/420, hell/dunkel): alle Hilfen,
  Vorführungen und Lerntafeln ohne Überlauf, 0 Konsolenfehler (300 Prüfungen). `ueberlauf.mjs NUR=^hoeren-` vor den
  Korrekturen (320) und danach (320, 420): je 0 Treffer, 0 Konsolenfehler, Hörprobe 51 Klänge vor / 50 nach der Antwort
  (14 mit Grundschlag); knappste Startkarte `hoeren-2` 320 px mit Empfehlung 579 (Grenze 580). `pruefung.mjs
  NUR=hoeren`: 108 Bilder nach `/tmp/notenheld-pruefung-w14/`, Hörprobe 36/32 ohne Fehler.
- Für Sandra (Optionen im Bericht): nach Muster gebildete Texte (AP 4 [OFFEN] 1, AP 5 Liste); Reihenfolge der
  Terz-Knöpfe in Stufe 9 (Abschnitt 2 gegen 6); Takte der Stufe 3 erst in Schritt 2; Rhythmus-Vorführung nach der
  Antwort mit dem gehörten Takt immer als B; Hinweis der Startkarte 9 („Ein Dreiklang klingt …“), obwohl Schritt 1 nur
  Grundton und Terz spielt.

---

### Entscheidungen Sandra nach M3 (07.12.2026, per Knöpfe)

- Die nach Mustern gebildeten Texte (Liste in `M3_pruefung.md`, „Für Sandra“ Punkt 1) sind **freigegeben**.
- Stufe 9, Schritt 1: Knöpfe **„kleine Terz · große Terz“** (wie gebaut, §6).
- Stufe 3: die drei Notenbilder A/B/C **erst in Schritt 2** (wie gebaut).
- Rhythmus-Vorführung nach der Antwort zeigt **die A/B/C der eben gelösten Aufgabe** (nicht eigene Ablenker); als Lerntafel ohne Aufgabe bleibt das feste Beispiel. Umsetzung AP 7.
- Hinweis der Startkarte Stufe 9 neu: **„Erst klingen Grundton und Terz, dann der ganze Dreiklang. Hör auf die untere Terz: groß → Dur, klein → Moll.“** (ersetzt den Satz aus §2). Umsetzung AP 7, bei 320 × 640 messen.

### Umgesetzt AP 7 (Zusammenführen, Doku, Cache, Läufe, 07.12.2026, Opus, Zweig `wt-14-7`)

- **Rhythmus-Vorführung mit den A/B/C der Aufgabe** (Entscheidung Sandra nach M3; 0e6f430): `rhythmusDemo(item, takte)`
  liest die drei Takte der eben gelösten Aufgabe (`q.takte`, Reihenfolge wie in der Aufgabe) und deren Buchstaben
  (`wahlOf`): Wahlbild, Rahmen, Satz „Nur … setzt auf … ein.“, Ergebnis „Rhythmus …“. Ohne Aufgabe (Lerntafel) bzw. mit
  ungültigen Takten das feste Beispiel mit B (`demoTakte`). Die Regel „Vorführungen lesen nur `q.item`“ (Abschnitt 12)
  gilt damit für die Rhythmus-Vorführung nicht mehr (dort nachgetragen); Gerüst-Test angepasst (Stufe 3 liest
  `q.item` und `q.takte`). Prüfung M3 C 2: `ueberMitte` kommt aus `hoeren-kern.js`, `TAKTMITTE` entfällt.
- **Startkarte Stufe 9** (d8de3cd): „Erst klingen Grundton und Terz, dann der ganze Dreiklang. Hör auf die untere Terz:
  groß → Dur, klein → Moll.“ Gemessen (Unterkante, Grenze 580; hell und dunkel gleich): 320 × 640 erster Knopf
  „Grundlagen wiederholen“ mit Empfehlung 562, „Runde starten“ ohne Empfehlung 494; 420 × 640: 534 bzw. 486.
- **Prüfung M3 C 3** (50cf54c): „So hörst du ein Intervall“ klingt im Ergebnis nacheinander, dann zusammen; Bild 1 „So
  hörst du Dur und Moll“ zusammen, dann nacheinander (§4). Neu in `demo.js`: `frame.chord` `"after"` | `"before"` (mit
  `chordBeats`) für geplante Bilder (`FRAME_CHORDS`); ohne das Feld bleibt jedes Bild wie vorher. Test: dieselben
  Einsätze, Töne und Lautstärken wie `hearEvents` mit „sequence-together“ bzw. „both“. Zwei AP-5-Tests geändert
  (alte Erwartung „nur zusammen“).
- **Prüfung M3 C 6** (85034b4): `uhr40.mjs` mit Hörprobe in jedem Kontext; A, B, C ohne Hören und Grundschlag – jede
  geprüfte Planung wäre eine Abweichung. M3 C 4 (Startkarte `hoeren-2` bei 320 px knapp): als Regel in CLAUDE.md
  („nach jeder Textänderung neu messen“).
- **Cache** (7d66ea2): `notenheld-v0.2.0-17`, Test „mindestens -17“ mit den vier Dateien von „Hören“.
- **Doku**: ARCHITEKTUR (4e6553b; Paket „Hören“, alle neuen Felder, Hör-Baukasten, `audio`, `demo` mit `planned`,
  `chord`, `frameMs`, `hush`, Vertrag der Hilfen `ctx.q`, `dranBis`, Tests, Browser-Skripte, 74 Stufen / 222 Sterne /
  Kasten 37), KONZEPT und README (Abschnitt „Hören“, Welle 13 auf `main` d0c2357, Taste W, Hörprobe, Prüfpfad -w14),
  CLAUDE.md (Stand Welle 14, Entscheidungen 04.12. und 07.12., veralteter Satz zu Welle 13 korrigiert, Prüfpfad -w14).
  PLAN: „Umgesetzt AP 1/AP 2“ und „Geprüft M1“ aus dem Teil hinter „Fragen an Sandra“ hierher verschoben. Jede Zusage
  der Doku gegen den Code geprüft (Bericht).
- Gegenproben am Quelltext (Kopie `/tmp/ap7-gp`, `/tmp/ap7-tools/mut.py`): 21 Veränderungen, alle scheitern.
- Nicht geändert (nur notiert): `repeat.hearOnlyWaiting` ohne Nutzer in der App (M2 C 3; mit Tests, wirkungslos) – für
  M4.
- Läufe (Nachtrag, Stand 85034b4 … c1e6361; Code seit 7d66ea2 unverändert, Server je Lauf auf eigenem Port):
  - `npm test`: 923 Tests grün (vorher 918); die geänderten Testdateien einzeln grün.
  - `ueberlauf.mjs` `BREITEN=320` und `BREITEN=420` (zwei Läufe im Hintergrund): je **0 Treffer** (0 Überlappung),
    **0 Konsolenfehler**; Hörprobe je 51 Klänge vor / 59 nach der Antwort (23 mit Grundschlag), 406 bzw. 399 Töne und
    180 Klicks; „(gehört)“ 16 Einträge (320 px 2–3 Zeilen, 420 px 1–2 Zeilen).
  - Startkarten der Hörstufen (eigenes Messskript, hell und dunkel gleich; Unterkante, Grenze 580): mit Empfehlung
    320 × 640 erster Knopf 492 (Stufe 10) bis 571 (Stufe 2), 420 × 640 487 bis 557 (Stufe 3); ohne Empfehlung „Runde
    starten“ 320 × 640 425 bis 503, 420 × 640 440 bis 509. Stufe 9 neu: 562/494 bzw. 534/486.
  - `uhr40.mjs` Kuala Lumpur und Berlin: je **wie erwartet** (Runden an den Tagen 1, 4, 5, 8, 11, 27; Fächer 5/4/5; 119
    Prüfungen; 111 s bzw. 110 s); Hörprobe 0 Planungen, wie erwartet.
  - `pruefung.mjs` (ganz, nach `/tmp/notenheld-pruefung-w14/`): 1180 Bilder (590 Ansichten × 2) und 437 Teilbilder,
    ohne Fehler (1594 s); Hörprobe 36 Klänge vor / 38 nach der Antwort (12 mit Grundschlag), 278 Töne, 96 Klicks.
    Angesehen: Stufe 3, Teilerfolg mit Antwort C, Vorführung Bild 3 zeigt dieselben Takte, Rahmen und „Nur C setzt auf
    …“ (320 px dunkel).
  - `screenshots.mjs` (Probeordner, Pixelvergleich): nur `statistik-hell/-dunkel.png` anders (Sterne 16 / 222 statt
    16 / 192), übernommen (c18f83a); die anderen acht Bilder pixelgleich.
  - `node docs/screens/vergleich.mjs d0c2357`: 512 Runden, **kein Unterschied**; nur im neuen Stand `hoeren-1` … `-10`.

### Korrektur M4 (07.12.2026, Opus, Zweig `korrektur-14` von `hoerstufen-14` 715ae48)

**Entscheidungen Sandra (07.12.2026, abends, zu den Berichten M4 in `/tmp/w14-pruefung/`):**
- Hörsperre: Ein Antwortversuch (Knopf, Ziffer, Klaviatur, Buchstabe, Name) zeigt in der Rückmeldezeile genau „Erst zu
  Ende hören, dann antworten.“ – neutral, zählt nicht, einmal je Sperre, verschwindet mit dem Ende der Sperre bzw. mit der
  normalen Rückmeldung (Jugendliche B2).
- Stufe 3, Schritt 1: Knöpfe fest „4 · 5 · 6 · 7“ (Wissenschaft B1; Abschnitt 6 nachgetragen).
- Dur/Moll-Regel überall, wo sie als Regel steht, mit „in Grundstellung“ (Lehrkraft C1); Hinweis Stufe 10 „Dur oder Moll?
  In Grundstellung entscheidet die untere Terz.“; Hinweis Stufe 9 (Sandras Wortlaut) bleibt.
- Startkarte der Hörstufen mit „Hörst du nichts? Prüfe am iPhone, ob der Stummmodus aus ist.“ (Ort nach Messung).

**Umgesetzt (je Befund ein kleiner Commit mit Test, der ohne die Änderung scheitert):**
- Lehrkraft B1 (51d7201): `hoeren-4` braucht `["notenwerte-5", "notenwerte-7"]` (Punktierungen übt erst Notenwerte 7
  „Punktierungen ohne Hilfen“; Notenwerte 5 hat keine punktierte Note); Abschnitt 7, `test/repeat.test.js`, Test über die
  Vorräte 3/4.
- Jugendliche B1 / Lehrkraft C4 (2d6dc67): keine Durchschnittszeit für Hör-Aufgaben – `r.times` trägt bei Hör-Aufgaben
  `null` ein, `avg` nur über Aufgaben mit Zeit (nur Hören: `null`), `resultLine` dann nur „+80 XP“. Gemischte Runden zeigen
  ohnehin nur die XP; ihr `avg` zählt nur die Aufgaben ohne Hören. Andere Pakete unverändert (zweischrittige Stufen
  dort: später, Lehrkraft C4).
- Jugendliche B3 (98436f7): „(wie e–⁠f)“, „(wie f–⁠g)“ mit Wortverbinder U+2060; Test: kein Tonpaar „x–y“ ohne Wortverbinder
  in Hinweisen und Hilfetexten.
- Lehrkraft C6 (9079f72): „sooft du willst“.
- Vor-Push C2 (a3ef946): README und CLAUDE.md ohne „noch nicht auf `main`“ (Test in `test/texte.test.js`).
- Wissenschaft B1 (80aac67): `tonZahlKnoepfe(pool)` = Tonzahlen des Vorrats (Stufe 3: 4 bis 7, geprüft),
  `TONZAHL_KNOEPFE`; Raten aus den Knöpfen vorher 43,3 %, nachher 25,4 % (Zufall 25 %; `leaks.mjs`).
- Lehrkraft C1 (eb1df11): „in Grundstellung“ – Hinweis 10, Hilfetext 9 „Dreiklang in Grundstellung: Dur hat unten die große
  Terz (4 Halbtöne), Moll die kleine Terz (3 Halbtöne).“, Vorführung Bild 3 „Große/Kleine Terz unten (Grundstellung):
  Dur/Moll“, KONZEPT.
- Jugendliche B2 (db7ff73): `WAIT_TEXT`, `span.hr-bk-wait` (wie der Satz bei Ton aus), gesetzt in `answer` und `handleKey`
  vor der unveränderten Sperr-Prüfung (`answerKey`: nur Tasten, die eine Antwort wären). Am Ende der Sperre wird der Satz zu
  einem geschützten Leerzeichen (`aria-hidden`), die Zeile bleibt bis zur Antwort stehen: Sonst sprängen die Knöpfe
  (+21 bis +24 px) genau beim nächsten Tippen zurück.
- Satz zum Stummmodus (c328aef): `HEAR_SILENT`, `hearSilent(level, { available })`, `p#pHearSilent` klein unter den
  Startknöpfen, vor „Dafür brauchst du“ (nicht im Hinweis: Stufe 2 hat bei 320 × 640 mit Empfehlung nur 9 px Luft; nicht
  zwischen den Knöpfen: Regel der Startkarte seit Welle 11, `ueberlauf.mjs`); nicht ohne Web Audio.
- Jugendliche C5 (47ae4d9): Abspielknöpfe der Lerntafeln mindestens 44 × 44 px (vorher 33,7 px hoch, ▶ 35,2 px breit).
- Nicht geändert, nur berichtet: Jugendliche C1/C3 (bei Ton aus bzw. „Runde starten“ mit Empfehlung unter der
  Tab-Leiste – erreichbar durch Rollen, der erste Knopf steht im Bild; den Satz nach oben zu stellen, schöbe „Grundlagen
  wiederholen“ der Stufe 2 auf 602 > 580); Jugendliche C4 (Satz zum Fehlermuster: Muster aus Welle 11 für alle Pakete,
  kein freigegebener anderer Wortlaut → [OFFEN Sandra]). Später: Hörvergleich der eigenen Antwort (Lehrkraft C3), neue
  Hörstrategie in „So hörst du ein Intervall“ (C2), Wissenschaft C1–C5, Abspielknöpfe der Hilfen in den Stufen (28–34 px).
- Bericht: `/tmp/w14/berichte/Korrektur_M4.md` (Sätze alt → neu, Messungen, Läufe, Gegenproben).
- Läufe (Stand 2c65097): `npm test` 931 grün (vorher 923), die sieben geänderten Testdateien einzeln grün;
  `vergleich.mjs d0c2357` (auch `--fokus`): 512 Runden, kein Unterschied, neu nur `hoeren-1` … `-10`; `ueberlauf.mjs
  NUR=^hoeren-` 320 und 420: je 0 Treffer, 0 Konsolenfehler (erster Lauf: je 10 × „Text zwischen den Knöpfen“ → Satz zum
  Stummmodus hinter beide Knöpfe), Hörprobe 51 / 50 (14 mit Grundschlag); `pruefung.mjs NUR=hoeren`: 108 Bilder, Hörprobe
  36 / 32 ohne Fehler; Startkarten (eigenes Messskript, 160 Zustände, hell = dunkel): erster Knopf unverändert außer
  Stufe 10 bei 420 px (+23, Hinweis eine Zeile länger: 510 mit / 463 ohne Empfehlung), kein Umbruch in einem Tonpaar;
  Hörsperre im Browser (alle 10 Stufen, 320/420): Satz erscheint einmal, nichts gezählt, Knöpfe +21 bis +24 px und danach
  ohne Sprung; Gegenproben am Quelltext (Kopie `/tmp/korr-gp`): 35 Veränderungen, alle scheitern (zwei blieben zuerst grün –
  Taste ohne Antwort, Namensraster – und wurden zu Tests).

### Nachprüfung (07.12.2026, unabhängiger Opus-Agent, Zweig `korrektur-14` ab ed570c4)

**Urteil: bestanden.** Alle B-Befunde aus M4 sind richtig behoben, Sandras Entscheidungen vom 07.12. abends genau so
gebaut; zwei neue Punkte (Sandras Wortlaut Vorführung Bild 3, Knöpfe rücken bei der Hörsperre) behoben. Kein A-, kein
offener B-Befund. Bericht: `/tmp/w14-pruefung/2026-12-07_Welle14_Nachpruefung.md`.

- Geprüft (Quelltext, Tests, Browser): Jugendliche B1 (keine Ø-Zeit in Hör-Runden, gemischte Runden nur über Aufgaben
  ohne Hören), B2 (Satz „Erst zu Ende hören, dann antworten.“ an allen Eingängen, einmal je Sperre, zählt nicht), B3
  (Wortverbinder in „e–f“, „f–g“); Lehrkraft B1 (`hoeren-4` braucht Notenwerte 5 und 7, Notenwerte 7 = „Punktierungen
  ohne Hilfen“, in Jg. 5 dran); Wissenschaft B1 (Knöpfe fest „4 · 5 · 6 · 7“ = Tonzahlen des Vorrats 3); „in
  Grundstellung“ (Hinweis 10, Hilfetext 9, KONZEPT); Satz zum Stummmodus unter den Startknöpfen (nicht ohne Web Audio);
  „sooft“. Gegenproben in einer Kopie (`/tmp/nach-gp`, `mut.py`): 36 Veränderungen am Quelltext, **alle scheitern**.
- Neu, behoben (aed80c8): Vorführung „So hörst du Dur und Moll“, Bild 3 nach Sandras Wortlaut „In Grundstellung: große
  Terz unten → Dur“ / „In Grundstellung: kleine Terz unten → Moll“; die Regel mit geschützten Leerzeichen – bei 320 px
  „In Grundstellung:“ / „große Terz unten → Dur“ (ohne sie brach es nach „große Terz“ um), bei 420 px eine Zeile;
  Satzfeld unverändert 48 px (Lerntafel und Hilfen der Stufe 9, hell/dunkel gemessen).
- Neu, behoben (a1638ab): Der Satz der Hörsperre war eine eigene Zeile und schob die Antwortknöpfe um 21–24 px nach unten
  (Stufe 4 bei 320: 574 → 595, Stufe 8: 566 → 588, bei 420: 577 → 598; Tab-Leiste ab 581). Jetzt liegt er über der Frage
  (`position: absolute`, Hintergrund `--bg`, Bezug `#pFeedback:has(> .hr-bk-wait)`) und wird mit dem Ende der Sperre
  entfernt; die Frage bleibt im DOM. Gemessen 10 Stufen × 320/420 × hell/dunkel: Knöpfe vorher = mit Satz = danach
  (±0 px), Satz einzeilig in der Zeile, Kontrast 4,9 : 1 (hell) bzw. 7,5 : 1 (dunkel). Nebenwirkung: Während der Satz
  steht (höchstens bis zum Ende des ersten Klangs), ist die Frage verdeckt. LESSONS (f12280d).
- Hinweise (C, nicht geändert): erster `ueberlauf.mjs`-Lauf 320 meldete einmal „Dialog Jahrgang ändern #klasse=7&vz=3:
  kein Dialog“, während parallel `pruefung.mjs` und der Lauf 420 liefen (feste Wartezeit 400 ms im Skript) – zweiter Lauf
  allein 0 Fehler; der Satz bei Ton aus („Der Ton ist aus …“ nach „Nochmal anhören“) bleibt eine eigene Zeile und schiebt
  die Knöpfe (unverändert seit AP 1, selten: nur bei Ton aus mitten in der Runde).
- Läufe (Stand a1638ab, Doku danach): `npm test` 2× **932 grün**; `vergleich.mjs d0c2357` und `--fokus`: je 512 Runden,
  **kein Unterschied**, neu nur `hoeren-1` … `-10`; `ueberlauf.mjs` BREITEN=420 **0 Treffer, 0 Konsolenfehler** (Hörprobe
  51 / 60, 24 mit Grundschlag), BREITEN=320 zweiter Lauf **0 Treffer, 0 Konsolenfehler** (Hörprobe 51 / 59, 23 mit
  Grundschlag); `uhr40.mjs` Kuala Lumpur und Berlin je **wie erwartet** (Runden an den Tagen 1, 4, 5, 8, 11, 27; 119
  Prüfungen); `pruefung.mjs` ganz nach `/tmp/notenheld-pruefung-w14/`: **1180 Bilder** (590 Ansichten × 2, wie AP 7) und
  437 Teilbilder, jeder Name einmal, beide Ordner mit denselben Namen, Hörprobe 36 / 38 ohne Fehler.
- Trockenlauf vor dem Push: frischer Klon, `origin/main` = d0c2357, `main` per fast-forward auf den Stand dieses Zweigs
  (nicht gepusht).

---

## Fragen an Sandra

### F1 Umfang
Frage: Welchen Umfang soll Welle 14 haben?
- A (empfohlen): 10 Stufen – Ganz/Halb, Rhythmus, Intervalle bis Quinte, groß/klein/rein, Dur/Moll; Dominantseptakkord-Auflösung und Kadenz in einer späteren Welle.
- B: 8 Stufen ohne Rhythmus – Rhythmus und Grundschlag kommen später.
- C: 12 Stufen mit Auflösung – zusätzlich Dominantseptakkord und Auflösung hören (Vorgaben zur Stimmführung von dir nötig).

### F2 Paket
Frage: Sollen die Hörstufen ein eigenes Paket sein?
- A (empfohlen): Eigenes Paket „Hören“ – sechstes Paket am Ende, keine Umnummerierung, keine Umstellung alter Stände.
- B: In bestehenden Paketen – z. B. Intervalle und Dreiklänge bekommen Hörstufen; Umnummerierung und Umstellung nötig.

### F3 Denkschritte
Frage: Sollen die Hörstufen mit Hilfen in zwei Schritten fragen?
- A (empfohlen): Zwei Schritte wie vorgeschlagen – Intervall erst Abstand dann groß/klein, Dur/Moll erst untere Terz, Rhythmus erst Töne zählen.
- B: Alle einschrittig – Hilfen nur Hörbeispiele, der Klang wird als Ganzes erkannt.
- C: Nur Intervalle zweischrittig – Dur/Moll und Rhythmus einschrittig.

### F4 Klangart
Frage: Wie sollen Intervalle in Welle 14 erklingen?
- A (empfohlen): Nacheinander aufwärts – abwärts und zusammenklingend in einer späteren Welle.
- B: Auf- und abwärts gemischt – schon in Welle 14.
- C: Auch zusammenklingend – eigenes Stufenpaar für harmonische Intervalle.

### F5 Ohne Ton
Frage: Was passiert, wenn der Ton aus ist und jemand eine Hörstufe startet?
- A (empfohlen): Knopf schaltet Ton ein – „Ton einschalten und starten“; Sterne wie überall.
- B: Spielbar ohne Sterne – Runde läuft, zählt aber nicht.
- C: Nur ein Hinweis – Start bleibt möglich, keine Prüfung.

### F6 Wiederholen
Frage: Wie kommen Hörstufen in den Karteikasten und in „Wiederholen“?
- A (empfohlen): Kasten, nur mit Ton – „Wiederholen“ nimmt sie nur bei Ton an, sonst warten sie ohne Nachteil.
- B: Nicht im Karteikasten – Hörstufen nur als normale Runden.
- C: Wie alle Stufen – „Wiederholen“ verlangt dann Ton.

### F7 Jahrgang
Frage: Bis zu welcher Hörstufe ist welcher Jahrgang „dran“?
- A (empfohlen): Jg. 5 bis Stufe 4 – Ganz/Halb und Rhythmus in 5, ab Jg. 6 alle zehn Stufen.
- B: Jg. 5 bis Stufe 2 – Rhythmus erst ab Jg. 6 (wörtlich nur MuG in 5), ab 6 alle.
- C: Hören erst ab Jg. 6 – Jahrgang 5 nichts, ab 6 alle zehn Stufen.

### F8 Lieder
Frage: Sollen Liedanfänge als Merkhilfe für Intervalle vorkommen?
- A (empfohlen): Nicht in Welle 14 – du lieferst später eine geprüfte Liste mit Noten.
- B: Nur Liedtitel in Hilfen – du prüfst jedes Lied vor dem Bau.
- C: Liedanfänge abspielen – Noten von dir, Lied für Lied geprüft.

### F9 Grundschlag
Frage: Wie soll der Grundschlag beim Rhythmus klingen?
- A (empfohlen): Vorzähler und leiser Grundschlag – in „Hören“ und nach der Antwort in Notenwerte 8–10.
- B: Nur in „Hören“ – Notenwerte bleibt, wie es ist.
- C: Nur Vorzähler – kein mitlaufender Grundschlag.

### F10 Lesestufen
Frage: Soll es in den anderen Paketen ein „Anhören“ vor der Antwort geben (Prüfung B8c)?
- A (empfohlen): Nur im Paket „Hören“ – Lesestufen bleiben Lesen, Ton erst nach der Antwort.
- B: In den Hilfen der Lesestufen – „Anhören“ als Hilfe vor der Antwort.
- C: Bei jeder Frage – Knopf „Anhören“ in allen Paketen.

### F11 Wiederhören
Frage: Wie oft darf man eine Aufgabe vor der Antwort anhören?
- A (empfohlen): Beliebig oft – ohne Abzug, zählt nicht für die Sterne.
- B: Höchstens dreimal – danach nur noch antworten.
- C: Beliebig, aber weniger Sterne – ab dem dritten Mal zählt die Aufgabe nicht.

### F12 Dur und Moll
Frage: Wie sollen Hilfen und Rückmeldungen Dur und Moll beschreiben?
- A (empfohlen): Nur die Terz-Regel – „große Terz unten → Dur, kleine → Moll“.
- B: Dazu „hell“ und „dunkel“ – als Höreindruck, ausdrücklich nicht als Regel.
- C: Dazu „fröhlich“ und „traurig“ – wie in vielen Schulbüchern.

## Welle 15 A1: Hörprobe am iPhone und Ton-Feinschliff

- **Sandra entschieden 08.12.2026:** Nächste Welle ist A „Hörprobe am Gerät“ aus „Offen für Sandra“ (Welle 14), geteilt:
  **A1 jetzt am iPhone**, **A2 später auf Android** (Gegenprobe mit denselben Punkten). In A1 nur ändern, was am
  iPhone wirklich stört; Feinabstimmung der Konstanten (`HEAR_GAP`, `HEAR_DUR`, `HEAR_CHORD_MS`, `TONE_VOL`,
  `CLICK_VOL`, `CLICK_ACCENT_VOL`, `BEAT_MS`) erst nach A2.
- Hörliste (13 Punkte): `~/Documents/Sandra-Cowork/PROJECTS/notenheld/2026-12-08_Hoerliste-iPhone.md`.
- Ergebnisse der Hörprobe am iPhone (Sandra 08.12.2026): 1 Start klingt von selbst – ok; 2 Lautstärke angenehm; 3 Abstand
  0,9 s passt; 4 tiefe Töne um c' klingen gut; 5 Vorzähler hörbar, erster Klick betont; 6 Tempo 100, Klicks und Töne im
  Takt; 7 alles gut hörbar, Akkord nicht lauter als ein Einzelton, eher minimal leiser (so gewollt: TONE_VOL/√n) – bisher
  **keine Änderung an den Konstanten nötig**. Noch offen [OFFEN Sandra]: 8 (Grundschlag im Paket **Notenwerte**, Stufe 8 –
  Sandra hatte Hören 8 geöffnet), 9 (Satz „Erst zu Ende hören …“ erscheint nur, wenn man **während** des Klangs eine
  Antwort antippt), 10 Stummmodus, 11 App-Wechsel/Sperre, 13 AirPods (freiwillig). Lehre: In Hörlisten Paket **und**
  Stufe immer ausschreiben und sagen, wie man einen Zustand auslöst. Danach Plan-Modus, Plan hier, Bau auf Branch `welle-15`.

### Welle 15 B: Startseite mit aufklappbaren Paketen
- **Sandra entschieden 08.12.2026:** Auf der Startseite steht jedes Paket als aufklappbarer Abschnitt („Dropdown“): Das
  Paket mit der Stufe, die man gerade übt, ist ganz offen, die anderen sind zugeklappt, man sieht nur die
  Kapitelüberschriften. Dazu ein Zurück-Knopf.
- **Sandra entschieden 08.12.2026 (Knöpfe):** „← Start“ oben in „Üben“ (Startkarte, Runde, Ergebnis) und in „Lernen“,
  führt zur Startseite; mitten in der Runde endet die Runde ohne Nachfrage (wie „Start“ unten); zugeklapptes Paket
  zeigt Name + Fortschritt + „↻ wieder dran“ (z. B. „5 von 16 geschafft“); mit Jahrgang bleiben „Jetzt dran“, „Schon
  dran gewesen“, „Darüber hinaus“, die Pakete darin sind klappbar. Offen ist bei jedem Aufbau nur das Paket der Stufe
  von „Weiter üben“ (continueId); nichts wird gespeichert.

#### Umgesetzt (Welle 15 B, 08.12.2026, Opus in Claude Code)
- `src/views/home.js`: `packsHtml` (exportiert, rein) baut je Paket `<details class="pack" data-pack>` (Stufen in
  innerem `div.levels`); `packSummary(s, ids, dueSet)` „n von m geschafft“ (`klasse.geschafft`, jetzt exportiert) +
  `packAgainHtml` (eigene Klasse `pack-again`, damit `.again` je Stufe zählt); `packOpen(ids, cur)`; `hinausOpen(h, cur)`;
  `continueId` normalisiert eine unbekannte `current` über `findLevel` (erste Stufe).
- „← Start“: **in der festen Kopfleiste statt des Logos** (`#backBtn`, `data-back`, sichtbar in `BACK_VIEWS` =
  Üben, Lernen; `app.js` `show`), danach Fokus auf „Weiter üben“. Erst stand der Knopf oben in `#view-practice`; der
  Browser-Lauf zeigte, dass er auf Startkarten den ersten Knopf unter 580 px schob (noten-12, intervall-3, tonleitern-12
  u. a.) – daher die Kopfleiste (Entscheidung Claude Code im Rahmen von Sandras „oben in Üben“, 08.12.2026).
- `engine.js` `OWN_KEY_SEL`: Wartet die Runde auf „Nächste Aufgabe“, behalten „← Start“, Reiter und Ton-Knopf
  Enter/Leertaste (Prüfung B1; die Lücke bestand für Reiter und Ton schon vorher).
- `css/style.css`: `.pack`, `.pack > summary` (Pfeil ▸/▾ ohne Vorlesen, min. 44 px), `.back-btn`, `.pack-again`.
  `sw.js` Cache -18.
- Tests: 9 neue in `test/views/home.test.js` (941 grün); Gegenproben 6/6 (erste Fassung) und 4/4 (nach der Prüfung) rot.
- Browser: `spiel.openLevel` klappt geschachtelte details auf, `openAllPacks`; `ueberlauf.mjs` prüft „1 Paket offen“,
  „alle Pakete offen“ und „← Start“ mitten in der Runde (Enter, Startseite, Fokus, Stand unverändert); `uhr40.mjs`,
  `pruefung.mjs` angepasst. Läufe vor der Prüfung: `ueberlauf` 320 dunkel + 420 hell je 0 Treffer, 0 Konsolenfehler;
  `uhr40` Kuala Lumpur + Berlin wie erwartet (je 119 Prüfungen).
- Unabhängige Prüfung (Opus, 08.12.2026): A0 · B4 · C8. Behoben: B1 (Tasten), B2 (Verhaltens- statt Quelltext-Tests),
  B3/B4 (Doku), C1 (Pfeil vorgelesen), C3 (Fokus), C5 (unbekannte Stufe), C7 (Kommentar). Offen: C2/C4 am iPhone mit
  VoiceOver/Safari ansehen, C6 Hinweis „n Noten sitzen noch nicht“ steht im zugeklappten Paket „Noten lesen“, C8 Tippfläche
  „← Start“ 34 px wie der Ton-Knopf.
- **Sandra 08.12.2026 nach dem Push (iPhone):** Startseite „besser“, Pfeil „wunderbar“ (C2/C4 erledigt); C6 ja – der Hinweis
  „n Noten sitzen noch nicht“ darf im zugeklappten Paket verschwinden; C8 ja – 34 px reichen. Frage „Rahmen beim offenen
  Paket weg (breitere Stufenkarten bei 320 px)?“ war unklar, neu gestellt. **Sandra 08.12.2026: Rahmen bleibt, wie er ist**
  (keine Änderung).

### Welle 15 C (später, Plan durch Fable): Wiederholen nach Stoff
- **Sandra gewünscht 08.12.2026:** Die Wiederholung muss stoffangepasst möglich sein – man klickt an, was man
  wiederholen muss (z. B. Dreiklänge), weil „Hören“ in allen Jahrgängen eingesetzt wird und jede Klasse andere
  Grundlagen braucht. Problembeschreibung (Entwurf, wartet auf Sandras Ja, dann an Fable):
  `~/Documents/Sandra-Cowork/PROJECTS/notenheld/2026-12-08_Problem_Wiederholen-nach-Stoff.md`. Sandras Ja 08.12.2026, dazu
  Frage 8 „Haltbarkeit der Daten“ (nur `localStorage`; wie bleibt der Fortschritt über Jahre?). An Fable gegeben (Plan).

- Fables Plan: `~/Documents/Sandra-Cowork/PROJECTS/notenheld/2026-12-08_Fable_Plan_Welle15C_Wiederholen-nach-Stoff.md`.
- **Sandra entschieden 08.12.2026:** F1 (a) Stoff = Stufe ohne Hilfen, nach Paket gruppiert, Paket-Kopf „alle“
  (Fables Voreinstellungen); F2 (a) erst die Schülerin wählt in der App, Lehrkraft-Link später (Welle 15 E).
  **F11 (a) Speichern über mebis/ByCS:** Notenheld als SCORM-2004-Lernpaket im mebis-Kurs (Welle 15 F, Login und
  Gerätewechsel über das ByCS-Konto, kein eigener Server) + Sicherung als Datei (Welle 15 D). Kein Supabase für
  Schülerdaten. ~~Vor dem Bau von 15 F~~ (geändert 09.12.2026, Sandra: am Ende, wenn die App fertig ist): 15-Minuten-Test in einem echten mebis-Kurs durch einen Kollegen (Sandra hat
  gerade keine Klassen) [OFFEN Sandra]. **F3–F10 und F12–F14: jeweils (a), Fables Voreinstellungen (Sandra
  08.12.2026)** – u. a. F3 10 Aufgaben/höchstens 3 Stufen, F4 wie Grundlagen + nie Gespieltes mit allem richtig → Fach 1,
  F7 nur offene Stufen wählbar, F10 persist + Hinweis + Datei, F12 keine Bewertung an Moodle, F13 Anzeige im Rahmen nach
  bestandener Hörprobe, F14 Reihenfolge 15 C → 15 D → 15 F. Testpaket für den mebis-Kurs:
  `~/Documents/Sandra-Cowork/PROJECTS/notenheld/mebis-test/`.

#### Feinplan Welle 15 C (Claude Code, Plan-Modus; von Sandra freigegeben 08.12.2026, mit allen Texten)

##### Context
Heute nimmt „Wiederholen“ nur fällige Stufen aus dem Karteikasten. Was auf dem Gerät nie mit 8/10 geschafft wurde, kommt nie dran. Sandra will, dass die Schülerin selbst anklickt, was sie wiederholen will (z. B. Dreiklänge), weil jede Klasse andere Grundlagen braucht. Grundlage: Fables Plan `2026-12-08_Fable_Plan_Welle15C_Wiederholen-nach-Stoff.md`, Sandra: F1–F10 alle (a). Schon erledigt: Sandras Antwort „Rahmen bleibt“ steht in PLAN (7447a6b auf `welle-15`), in der Übergabe und in `01_STATUS.md`.

Das heißt (a): Stoff = Stufe ohne Hilfen (`inBox`, 37 Stufen), nach Paket gruppiert, Paket-Kopf „alle“ · die Schülerin wählt (Lehrkraft-Link erst in 15 E) · 10 Aufgaben, höchstens 3 Stufen, „Noch eine Runde“ · Kasten wie Grundlagen + nie gespielt mit allem richtig → Fach 1 · Knopf „Vorschlag für Jahrgang n“ · Ort: Karte „Heute“ + Auswahlkarte + Knopf im Paket · nur offene Stufen wählbar, gesperrte grau · Auswahl im Spielstand · XP wie Grundlagen. F10 (Sichern) ist Welle 15 D, nicht hier.

##### Leitsätze (gelten unverändert)
- Die Stoff-Runde schreibt nie `s.levels` (keine Sterne, keine Freischaltung) und ändert `isUnlocked`/`sections` nicht.
- Der Kasten rückt nur fällige, bestandene Stufen vor; die Stoff-Runde stuft nie zurück.
- Hörstufen bei Ton aus bzw. ohne Web Audio werden herausgefiltert, nicht gesperrt.
- Alte Spielstände: `stoff` fehlt = keine Auswahl. Es gibt keine Umstellung und keinen neuen Marker.

##### Genaue Feldformen (vor dem Bau festgelegt)
| Feld | Form | Voreinstellung | Gelesen nur über |
|---|---|---|---|
| `state.stoff` (Spielstand) | Array von Stufen-IDs (Strings) | **fehlt** (nicht in `fresh()`) | `repeat.stoffOf(state, packs)` |
| geschrieben | nur über `repeat.setStoff(state, packs, ids)` | – | – |
| Runde, Art | `MIXED_KINDS = ["wiederholen", "grundlagen", "stoff"]` | – | `store.recordMixedRound`, `engine.startMixed` |
| Ansicht-Argument | `{ mode: "stoff-wahl" }` öffnet die Auswahlkarte · `{ mode: "stoff", ids?, done? }` startet die Runde | – | `practice.render(arg)` |

- `stoffOf`: liefert nur IDs, die es gibt und die `inBox` sind, ohne Doppelte, in der Reihenfolge der Pakete. Bei Müll (kein Array, fremde IDs) kommt `[]`. Gesperrte Stufen bleiben gemerkt, kommen aber nicht in die Runde.
- `setStoff`: speichert dieselbe bereinigte Liste. Eine leere Auswahl löscht das Feld (`delete state.stoff`), damit „fehlt“ und „leer“ dasselbe sind.
- `store.reset`: `stoff` ist nicht in `fresh()` und nicht in der Liste, die erhalten bleibt. Zurücksetzen löscht die Auswahl also mit dem Fortschritt (kein Code nötig, nur ein Test).
- `ids` in `{ mode: "stoff", ids }` ist die Runde aus dem Knopf im Paket. Sie ändert die gemerkte Auswahl **nicht**. `done` sind die IDs, die in dieser Sitzung schon dran waren, für „Noch eine Runde“. Beides lebt nur in der Sitzung.

##### Kernfunktionen (`src/repeat.js`, rein)
- `stoffPlan(state, packs, heute, opts = {}, { ids = null, done = [] } = {})` → `[{ id, n, guess? }]` wie `reviewPlan`:
  1. Kandidaten = `ids ?? stoffOf(state, packs)`, davon nur offene Stufen (`isUnlocked` aus `store.js`, Paket über die Lage). Ohne Ton (`state.muted` bzw. `opts.sound === false`) fallen Hörstufen heraus. Bleibt dann nichts übrig, kommen die Hörstufen doch in den Plan, damit das vorhandene Ton-Tor in `playMixed` mit „Ton einschalten und starten“ erscheint.
  2. Ohne `done`, sonst neu von vorn, wenn alle schon dran waren.
  3. Reihenfolge: fällig (wie `due`) → nie im Kasten → übrige nach `rep.zuletzt` aufsteigend (fehlt zuerst) → Paketreihenfolge.
  4. Die ersten `MAX_STUFEN`; die Aufteilung und die Ratestufen-Regel werden aus `reviewPlan` herausgezogen: Eine gemeinsame innere Funktion `shareOut(ids, packs)` macht das, `reviewPlan` ruft sie auf, das Verhalten bleibt gleich (Beleg: `vergleich.mjs`, `repeat.sim.test.js`).
- `afterStoffLevels(state, packs, perLevel, heute)` = `afterBasicsLevels(…)` (basicsOk, fällig + bestanden → Fach weiter), **dazu**: Hat eine Stufe keinen Kasteneintrag, wurde sie nie gespielt (`played` 0), hatte sie mindestens `MIN_AUFGABEN_GRUNDLAGE` (3) Aufgaben und waren alle richtig, dann `enter(...)`. Ergebnis `{ id, n, richtig, neu: true, sitzt: true, fach: 1, inTagen: 1 }`. Gibt alle Urteile zurück.
- `stoffSuggest(state, packs)` → IDs: die Vereinigung von `needsOf` über `sections(state, packs).jetzt`, nur `inBox` und offen, in Paketreihenfolge. Ohne Jahrgang `[]`.

##### Texte (bitte mit dem Plan freigeben)
- Karte „Heute“, Knopf (ghost, immer da): **„Nach Stoff wiederholen“**
- Auswahlkarte: Überschrift **„Wiederholen nach Stoff“**, Satz **„Hake an, was du wiederholen willst. Eine Runde hat 10 Aufgaben aus höchstens 3 Stufen.“**
- Je Paket ein aufklappbarer Block mit „alle“-Häkchen im Kopf und **„n gewählt“**. Je Stufe ein Häkchen mit „Stufe n · {skill, sonst Titel}“ und Marken: **„↻ wieder dran“ · „noch nie geübt“ · „beste Runde 9/10“**. Gesperrt: grau, nicht wählbar, „frei ab 8/10 in Stufe n“ (`lockText`).
- Mit Jahrgang: Knopf **„Vorschlag für Jahrgang n“** (ersetzt die Auswahl durch `stoffSuggest`; nur sichtbar, wenn der Vorschlag nicht leer ist)
- Startknopf **„Runde starten · 10 Aufgaben“**. Bei leerer Auswahl ist er gesperrt, dazu **„Wähle mindestens eine Stufe.“**
- Ton aus und Hörstufen gewählt: Zeile `HEAR_WAIT_TEXT` bzw. `HEAR_NONE_TEXT` (schon freigegeben)
- Runde: Kopf **„Wiederholen nach Stoff“** (`MIXED_HEAD.stoff`), Titel wie „Wiederholen“: „10 Aufgaben aus 3 Stufen“
- Ergebnis: **„Stoff wiederholt“**, „x / y“, „+XP“, je Stufe eine Zeile wie bei „Grundlagen wiederholt“ (`basicsResultPlan`, gezählte und neue Stufen über `reviewLine`: „… · ✓ geschafft · morgen zum Wiederholen“). Knöpfe: **„Noch eine Runde“** (Haupt), **„Auswahl ändern“**, „Übersicht“
- Im aufgeklappten Paket auf der Startseite, unter den Stufen: **„Dieses Paket wiederholen“**. Nur da, wenn das Paket mindestens eine offene Stufe ohne Hilfen hat (mit Jahrgang nur in der Gruppe, deren `ids` solche Stufen enthält).

##### Arbeitspakete und Dateien (jede Datei genau einem AP)
**AP 1+2 Kern + Spielstand** (ein Agent, zwei Commits): `src/repeat.js`, `test/repeat.test.js`, `src/store.js`, `test/store.test.js`.
- `MIXED_KINDS` um `"stoff"` erweitern. XP: nur 10 je Richtige; die vorhandene Bedingung `kind === "wiederholen"` reicht.
- Ausdrücklich geänderter Test: `test/store.test.js` Z. 867 (`deepEqual(MIXED_KINDS, …)`).
- Etwa 30 neue Tests: Feldform/Lesung `stoffOf`, `setStoff`, reset löscht, alter Stand ohne Feld, `stoffPlan` (Reihenfolge, gesperrt, Hören stumm, nur Hören, Rotation über `done`, Ratestufen) und `afterStoffLevels`.
- Pflichttest „Kasten“ über alle Zustände: nie gespielt / gespielt ohne Eintrag / Eintrag nicht fällig / fällig bestanden / fällig nicht bestanden / 2 Aufgaben. Dazu: nie Zurückstufen, nie `s.levels`.

**AP 3 Üben** ∥ **AP 4 Startseite** (danach, parallel, eigene Worktrees):
- AP 3 besitzt `src/views/practice.js`, `test/views/practice.test.js`, `index.html`, `css/style.css`.
  - Auswahlkarte `#pStoff` in `#view-practice` (Klassen-Vorsatz `st-`).
  - Runde über das vorhandene `playMixed("stoff", …)`, Ergebnis `showStoffResult`.
  - In `index.html` den Knopf `<button class="btn ghost" id="homeStoff">Nach Stoff wiederholen</button>` in der Karte „Heute“ nach `#homeLearn`.
  - CSS-Abschnitt „Wiederholen nach Stoff“ **vor** „Lehrkräfte: Tonarten“, wegen `css.test.js` Z. 255. Er enthält auch `.st-pack-btn` für AP 4.
  - Ausdrücklich geänderter Test: `practice.test.js` Z. 218 (`MIXED_HEAD`).
  - Bleibt fest: genau 2 Aufrufe von `reviewPlan(… { sound: audio.available() })` (`home.test.js` ~Z. 290).
- AP 4 besitzt `src/views/home.js`, `test/views/home.test.js`.
  - `#homeStoff` → `ctx.show("practice", { mode: "stoff-wahl" })`.
  - `packsHtml` bekommt im `div.levels` den Knopf `<button class="btn ghost small st-pack-btn" data-stoff-pack="…">`, klickbar über die Delegation in `#levelList` → `{ mode: "stoff", ids }`.
  - Unverändert bleiben müssen `home.test.js` Z. 358/368 (der Kopf enthält kein `class="level`) und Z. 187–190.
  - Kein Import aus `practice.js`.
- Vertrag zwischen AP 3 und AP 4: die IDs `#homeStoff` und `data-stoff-pack`, die Klasse `st-pack-btn` und die Ansicht-Argumente oben.

**AP 6 Abschluss** (nach dem Zusammenführen):
- `sw.js` Cache `notenheld-v0.2.0-19` und `test/sw.test.js`.
- Doku: ARCHITEKTUR, KONZEPT (Satz zur Stoffwahl), README, CLAUDE.md „Stand“ und Feld `stoff`, PLAN „Umgesetzt“.
- Browser-Skripte in `docs/screens/`:
  - `ueberlauf.mjs`: Auswahlkarte mit allen 37 Beschriftungen offen, Stoff-Runde, Ergebnis, Knopf im Paket.
  - `uhr40.mjs`: 40 Tage mit Stoff-Runden; Kasten nur vorwärts bei fälligen Stufen.
  - `pruefung.mjs`: Bilder der neuen Ansichten.
  - Alles aus `PACKS`, Probe-Stände aus `fresh()`.

##### Prüfung und Abläufe
- Nach jedem AP: `npm test` und jede Testdatei einzeln mit `timeout`. Gegenproben am echten Quelltext in einer Kopie (ganze Code-Stellen ersetzen). Commit auf Deutsch, PLAN-Eintrag sofort.
- `node docs/screens/vergleich.mjs 7447a6b`: 0 Unterschiede in allen Stufen (die Stoff-Runde ändert keine normale Runde).
- Browser (Server `python3 -m http.server 8080`): `BREITEN=320` und `BREITEN=420` getrennt im Hintergrund (≥ 30 Min), `uhr40` Kuala Lumpur + Berlin, `pruefung`.
- Jede Beschriftung der Auswahlkarte bei 320 px einzeln messen. Die Karte „Heute“ mit 4 Knöpfen bei 320 px messen.
- Danach eine **unabhängige Opus-Prüfung** (Diff + Testergebnisse, Zusagen gegen den Code), Korrektur, `01_STATUS.md`, Übergabe, Rückblick (`step-retro`). **Kein Push ohne dein Ja.**

##### Umgesetzt AP 1+2 (Opus, 08.12.2026)
- `src/store.js` (f0e4b21): `MIXED_KINDS = ["wiederholen", "grundlagen", "stoff"]`, XP bei „stoff“ 10 je Richtige ohne Bonus; `stoff` nicht in `fresh()` und nicht in der Liste von `reset` (Kommentar). Test `MIXED_KINDS` ausdrücklich geändert („geändert in Welle 15 C“), 3 neue Tests (XP/Tagesserie, reset löscht, alter Stand ohne Feld lädt unverändert und wird nicht neu gespeichert – Schreibversuche gezählt, weil `save` Fehler abfängt).
- `src/repeat.js` (43d906d): `stoffOf`, `setStoff`, `stoffPlan`, `afterStoffLevels`, `stoffSuggest`; innere `shareOut` aus `reviewPlan` herausgezogen. Import von `sections` aus `klasse.js` (bindet nichts ein, kein Kreis). 21 neue Tests.
- Abweichung/Klarstellung: `ids` in `stoffPlan` wird wie `stoffOf` bereinigt (nur Stufen ohne Hilfen, ohne Doppelte, Paketreihenfolge); `ids = []` ergibt eine leere Runde (nicht die gemerkte Auswahl). `done` greift nach dem Ton-Filter (Reihenfolge wie im Feinplan).
- Tests: 941 → 965, alle grün; `repeat.test.js` 57, `store.test.js` 43, `repeat.sim.test.js` 5 einzeln grün. `node docs/screens/vergleich.mjs 7447a6b`: 592 Runden, kein Unterschied.
- Gegenproben in einer Kopie (`/private/tmp/claude-501/gp-15c`): 42 Veränderungen (u. a. inBox-Filter, offen-Filter, Hör-Rückfall, `opts.sound`, `done`-Neustart, Reihenfolge-Kriterien, `dueDay`, `played`-Prüfung, `>=` → `>`, `afterBasicsLevels` weg, `stoffSuggest` ohne offen-Filter, `MIXED_KINDS`, reset/fresh), 42/42 rot. Im ersten Lauf blieb „fällige nicht nach Tag sortiert“ grün → Test „am längsten fällig zuerst, auch gegen die Paketreihenfolge“ ergänzt.


##### Umgesetzt AP 3 ∥ AP 4 (Opus in Worktrees wt-15c-3/-4, 08.12.2026; zusammengeführt 2795d13)
- AP 3 (`practice.js`, `index.html`, `css/style.css`): Auswahlkarte `#pStoff` aus reinen Bausteinen (`stoffModel`,
  `stoffCardHtml`, `stoffToggle`, `stoffMarks`, `stoffLabel`), Runde `{ mode: "stoff", ids?, done? }`, Ergebnis
  `stoffResultPlan`/`showStoffResult`, `MIXED_HEAD.stoff`; `#homeStoff` in der Karte „Heute“, `id="pHead"` an der Kopfzeile.
  Gegenproben 31/31, Browser 320/420: alle 37 Beschriftungen ohne Überlauf, 0 Konsolenfehler.
- AP 4 (`home.js`): `packStoffIds`, `stoffPackBtnHtml`, `stoffPackIds`, `STOFF_PACK_TEXT`; Knopf trägt die IDs seines
  Abschnitts (`data-stoff-ids`), ändert weder `stoff` noch `current`. Gegenproben 20/20.
- Abweichungen vom Feinplan (Claude Code): CSS-Abschnitt steht vor „Hören: Baukasten“ (`hoeren.test.js` Z. 836 verlangt die
  vier Hör-Abschnitte direkt vor „Lehrkräfte“); „Noch eine Runde“ führt `done` nach einem Neubeginn nur mit der eben
  gespielten Runde weiter (`stoffDone`), sonst kämen nach dem ersten Umlauf immer dieselben drei Stufen; „noch nie geübt“
  nur ohne Kasteneintrag; „alle“-Häkchen außerhalb von `<summary>` mit `aria-label` „{Paket}: alle“. Zusätzlich
  ausdrücklich geänderter Test: `practice.test.js` „Hilfen: nur während der Runde“ (4 → 6 Stellen `#pHelps` verborgen).
- Nach dem Zusammenführen: 987 Tests grün, `vergleich.mjs 7447a6b` 592 Runden ohne Unterschied.

##### Umgesetzt AP 6 (Opus, 08.12.2026)
- Cache `notenheld-v0.2.0-19` (166a415), neuer Test „Cache-Version seit Welle 15 C mindestens -19“ in `test/sw.test.js`.
- Doku (a7804e6): ARCHITEKTUR (Feld `stoff` nur über `stoffOf`/`setStoff`, `reset` löscht es; Funktionen in `repeat.js`,
  Ansicht-Argumente `stoff-wahl`/`stoff`, Art `"stoff"` in `MIXED_KINDS`, Auswahlkarte, Knopf im Paket, vierter Knopf der
  Karte „Heute“), KONZEPT (Absatz zur Stoffwahl mit der Kasten-Regel), README (Einleitung, Welle 15 C, Tabelle „Üben“),
  CLAUDE.md „Stand“ mit dem Feld `stoff`.
- Browser-Skripte (b70ce63, 1386c4f): Bausteine in `spiel.mjs` (`STOFF_IDS`, `STOFF_EXPECT` – Rechnung der App in der
  Seite –, `STOFF_CARD`, `stoffCardDiff`, `openStoffCard`, `stoffBoxDiff`), die reinen mit 6 neuen Tests in
  `test/screens.test.js` (dazu ein Strukturtest der Skripte). `ueberlauf.mjs`: `stoffStates` (Auswahlkarte alle offen über
  `unlockAll` im Stand, alle 37 Beschriftungen, „alle“ je Paket; Jahrgang 7 mit 5 gesperrten, eine gesperrte gemerkt;
  „Vorschlag für Jahrgang 7“; zwei Stoff-Runden mit „Noch eine Runde“, „Auswahl ändern“; „Dieses Paket wiederholen“ im
  offenen und in allen Paketen – Runde nur aus dem Paket, gemerkte Auswahl unverändert; Karte „Heute“ mit vier Knöpfen),
  `stoffMeasure` (640 px Höhe), `NUR_STOFF=1`. `uhr40.mjs`: `runStoff` je Zone (jeden 3. Tag eine Stoff-Runde, Kasten
  danach gegen `stoffBoxDiff`; verlangt, dass jede Art vorkommt). `pruefung.mjs`: Szene „stoff“ (5 Bilder je Ordner).
  Probe-Stände aus `fresh()`, vor dem Lauf mit den Funktionen der App geprüft.
- Messung 320 × 640 (erster Bildschirm bis 580 px), Stand „Noten lesen 3 fällig“: Karte „Heute“ mit vier Knöpfen
  `#homeReview` 187–232, „Weiter üben“ 242–311 (zweizeilig, ganz im ersten Bildschirm), „Erst anschauen“ 321–366,
  „Nach Stoff wiederholen“ 376–421. „Dieses Paket wiederholen“ im offenen Paket „Noten lesen“ (15 Stufen) oben bei
  3322 px (5,19 Bildschirmhöhen); bei 420 px 2496 px (3,90).
- Tests 987 → 993, alle grün; `vergleich.mjs 7447a6b`: 592 Runden, kein Unterschied. App-Code nicht geändert.
- Läufe (Stand 1386c4f, Server `python3 -m http.server 8080 --bind 127.0.0.1`): Selbsttest in Ordnung; `BREITEN=320` und
  `BREITEN=420` je 0 Treffer, 0 Konsolenfehler (Hörprobe 320: 51 vor / 59 nach, 420: 51 / 60). `uhr40.mjs` Kuala Lumpur
  und Berlin: erster Lauf wie erwartet (Runden 1, 4, 5, 8, 11, 27; 119 Prüfungen); Stoff-Lauf wie erwartet – 13
  Stoff-Runden, 7 Runden „Wiederholen“, Kasten 7× vorgerückt, 2× neu in Fach 1, 10× fällig nicht bestanden (blieb),
  3× nie gespielt mit Fehler (blieb draußen), 27× unverändert, 67 Prüfungen, nie zurückgestuft, `levels` unverändert.
  `pruefung.mjs`: 1190 Bilder (595 Ansichten × 2), 275 Teilbilder, keine Fehler; neu Nr. 591–595 (Szene „stoff“) in
  `/tmp/notenheld-pruefung-w14/`.

##### Unabhängige Prüfung (Opus, 08.12.2026, Stand 7abe255): A0 · B1 · C9
- Bericht: `~/Documents/Sandra-Cowork/PROJECTS/notenheld/pruefung-3-perspektiven/2026-12-08_Welle15C_Pruefung.md`.
- 993 Tests grün, `vergleich.mjs 7447a6b` 0 Unterschiede, Gegenproben 59/60 (die grüne trifft toten Code), Simulation
  „Noch eine Runde“ über 3000 Auswahlen ohne Abweichung, Browser 320 px ohne Konsolenfehler.
- B1: Marke „noch nie geübt“ (und der Tipp „… hast du in der App noch nicht geübt.“) bleibt nach einer Stoff-Runde mit
  Fehler stehen – Zusage stärker als der Code (Sandra: Merker je Stufe, siehe unten).
- C1 Fokus nach „Vorschlag“, C2 gesperrte gemerkte Stufe zählt in „n gewählt“, C3 Ton-Tor „diese Stufe“ (alt), C4 Ablauf nur
  über Quelltext-Muster getestet, C5 `ROUND_LENGTH` vs. `RUNDE_WIEDERHOLEN`, C6 Kommentare `basicsOk`, C7 ARCHITEKTUR „im
  Kasten, nie gespielt“, C8 toter Code `hearRetry = null`, C9 Kontrast gesperrter Zeilen.
- Lage des Knopfs „Dieses Paket wiederholen“ (Noten lesen: 4,6 Bildschirmhöhen unter dem Kopf bei 320 px).
- **Sandra entschieden 08.12.2026 (Knöpfe):** B1 – **Merker je Stufe**: Die App merkt sich, sobald in einer Stufe eine
  Aufgabe beantwortet wurde (auch in gemischten Runden); „noch nie geübt“ und der Tipp „… noch nicht geübt“ richten sich
  danach. Paket-Knopf – **oben über den Stufen** (erste Zeile im aufgeklappten Paket, nicht im Kopf).
- Feldform (Claude Code, vor dem Bau): `state.geuebt` = Objekt `{ Stufen-ID: "JJJJ-MM-TT" }` (Tag der letzten beantworteten
  Aufgabe in einer gemischten Runde), **fehlt** in `fresh()`, gelesen nur über `repeat.practiced(state, id)` (= `played > 0`
  oder Eintrag in `geuebt`), geschrieben nur über `repeat.markPracticed(state, perLevel, heute)` nach jeder gemischten
  Runde (Wiederholen, Grundlagen, Stoff) für Einträge mit `n > 0`; `reset` löscht es (Fortschritt). `s.levels` bleibt
  unberührt. Die Kasten-Regel „nie gespielt + alles richtig → Fach 1“ bleibt bei `played` (F4 unverändert).

##### Korrektur nach der Prüfung (Opus, 08.12.2026)
- **B1 (Sandra: Merker je Stufe)** (77a2cf6): `repeat.practiced(state, id)` (= `played > 0` oder Tag in `state.geuebt`)
  und `repeat.markPracticed(state, perLevel, heute)` (je Eintrag mit `n > 0`, kaputtes Feld wird ersetzt), Feldform wie
  oben; `practice.js` ruft `markPracticed` als Erstes in den drei `onFinish` (Grundlagen, Wiederholen, Stoff), vor dem
  Kasten. `stoffMarks`: „noch nie geübt“ nur ohne `practiced` und ohne Kasteneintrag (Einträge aus der Umstellung in
  Welle 12 zeigen wie bisher keine Marke). `needTrigger`: „nie“ nur ohne `practiced`; eine nur gemischt geübte Stufe
  kann nur „faellig“ sein (mit der `seit`-Regel), **nie „schwach“** – „lag zuletzt unter 8 von 10“ wäre ohne normale
  Runde eine neue falsche Zusage. Folge (zur Kenntnis): Nach einer Grundlagen-Runde mit zwei und mehr Fehlern zu einer
  nie gespielten Voraussetzung verschwindet die Empfehlung, bis die Stufe fällig wird oder eine normale Runde unter 8
  bleibt. *(Überholt durch B2 nach der Nachprüfung, siehe unten: Die Stufe kommt dann in Fach 1 und wird morgen fällig.)* Kasten-Regel „nie gespielt + alles richtig → Fach 1“ bleibt bei `played` (Test: erst mit Fehler gemischt
  geübt, später alles richtig → trotzdem Fach 1). `reset` löscht `geuebt` (nicht in `fresh()`, nicht in der Liste).
  `grep` aller Zusagen: „noch nicht gespielt“/„noch keine eigene Runde“ in der Statistik (`stats.js`, zählt Runden,
  stimmt weiter), „noch nicht geübt“ der Notenkarte (`heatCell`, liest `s.notes`, die gemischte Runden füllen, stimmt);
  `pruefung.mjs`/`uhr40.mjs` nutzen Stände aus `fresh()` ohne `geuebt` – ihre „nie gespielt“-Stände bleiben wahr.
- **Paket-Knopf (Sandra: oben)** (6c4089a): „Dieses Paket wiederholen“ ist die erste Zeile in `div.levels`, **vor** dem
  Hinweis „n Noten sitzen noch nicht. Sie kommen in den Runden öfter dran.“ – wörtlich Sandras „erste Zeile im
  aufgeklappten Paket“, gleiche Lage in allen Paketen (nur „Noten lesen“ hat den Hinweis), und der Hinweis spricht von
  den Runden der Stufen und bleibt direkt über ihnen. CSS `margin-bottom` statt `margin-top`. `home.test.js` Z. 358/368
  und 187–190 unverändert; ausdrücklich geändert (Kommentar „geändert nach Sandras Entscheidung“) nur die zwei eigenen
  AP-4-Tests zur Lage (Knopf vor der ersten Stufe; Quelltext-Reihenfolge), dazu ein neuer Test Knopf → Hinweis →
  Stufen. `ueberlauf.mjs` `stoffMeasure`: prüft „erste Zeile“ und Abstand zum Kopf (≤ 40 px) und gibt ihn aus;
  Bildtext in `pruefung.mjs` „über den Stufen (erste Zeile)“.
- **C1** (a1081f2): nach „Vorschlag“ Fokus auf `#stSuggest` (`stoffFocusAfterSuggest`, sonst `#stStart`).
  **C2**: „n gewählt“ zählt nur offene Stufen; eine gemerkte gesperrte Stufe bleibt angehakt und **abwählbar** (Häkchen
  nicht `disabled`), `stoffToggle` nimmt eine gesperrte nie wieder dazu; das Paket ist aufgeklappt, solange eine
  gemerkte gesperrte darin steht. Nicht gewählt: kein Beschneiden beim Aufbau über `setStoff` – das widerspräche
  „gesperrte Stufen bleiben gemerkt“ (Feinplan) und dem Lehrkraft-Link in 15 E. **C5**: `stoffStartLabel` mit
  `RUNDE_WIEDERHOLEN`. **C8**: `hearRetry = null` entfernt (Kommentar an `hearRetry`). **C6**: Kommentare zu `basicsOk`
  in `store.js` und `afterBasicsLevels` (77a2cf6). **C4**: dazu ein Ablauf-Test der Auswahlkarte mit Ersatz-DOM
  (`render({ mode: "stoff-wahl" })`, Häkchen speichert, Vorschlag mit Fokus, Start, gesperrter Start, leerer Plan →
  Karte, „alle“ aus); die Quelltext-Muster bleiben. **C3** (alter Satz „Für diese Stufe brauchst du Ton.“ im Ton-Tor
  gemischter Runden): bleibt, ein eigener Satz nur nach Sandras Wortlaut. → Entschieden 09.12.2026: „Für diese Runde brauchst du Ton.“ (Welle 15 D).
- **C9** (a10ecce): `opacity: .55` gemessen (WCAG, auf `--surface`): Zeile „frei ab 8/10 …“ (`--muted`) **2,28 : 1
  hell, 2,97 : 1 dunkel**, Name (`--fg`) 3,66 / 5,27. Jetzt ohne `opacity`, Name in `--muted`: **5,57 : 1 hell, 6,67 : 1
  dunkel** (beide Zeilen); Test rechnet die Tokens nach. Gleiches Muster `.level.locked { opacity: .55 }` auf der
  Startseite (seit Welle 10, nicht Teil von 15 C) → offen für Sandra.
- **C7** (b539168): ARCHITEKTUR mit dem Zustand „im Kasten, nie gespielt“, Feld `geuebt`, `practiced`/`markPracticed`;
  dazu KONZEPT, README, CLAUDE.md „Stand“.
- Tests 993 → 1006, alle grün (repeat 61, store 44, practice 57, home 38, css 19, screens 18, repeat.sim 5, sw 18 einzeln
  grün). `vergleich.mjs 7447a6b`: 592 Runden, kein Unterschied. Gegenproben in `/private/tmp/claude-501/gp-korr`
  (`mut.py`): **30 Veränderungen ganzer Code-Stellen, 30 rot** (practiced/markPracticed/needTrigger je Zweig, Marke,
  `markPracticed` in jedem `onFinish` – diese vier nur über den Quelltext-Test –, C1, C2 ×4, C5, C9 ×2, Knopf-Lage ×2,
  reset/fresh). Cache bleibt `notenheld-v0.2.0-19` (nie veröffentlicht).

##### Nachprüfung und Sandras Entscheidungen (08.12.2026)
- Nachprüfung (unabhängiger Opus, 17a7793): bestanden, A0 B1 C4; 1006 Tests, `vergleich.mjs 7447a6b` 0 Unterschiede,
  Gegenproben 32/35. Bericht im Cowork-Ordner `pruefung-3-perspektiven/2026-12-08_Welle15C_Nachpruefung.md`.
- **B2 (Sandra: c):** Eine nie normal gespielte Stufe, die in einer Grundlagen- oder Stoff-Runde **Fehler** hatte, kommt
  in den Kasten (Fach 1, fällig nach 1 Tag) – wie „nie gespielt + alles richtig → Fach 1“. So kommt die Empfehlung
  „Grundlagen wiederholen“ über „fällig“ mit dem bisherigen Text wieder; kein neuer Satz. Doku „bis diese fällig wird“
  stimmt danach. `uhr40.mjs` (Stoff-Lauf „nie gespielt mit Fehler (bleibt draußen)“) anpassen.
- **C-N1 (Sandra: ja):** Merker `geuebt` schon ab der ersten beantworteten Aufgabe einer Stufe setzen, auch bei Abbruch
  mit „← Start“, nicht erst am Rundenende.
- C-N2 (Statistik „noch nicht gespielt“ bei nur gemischt geübter Stufe, `stats.js`), C-N3 (Merker in den Runden nur über
  Quelltext getestet), C-N4 (Mauszeiger „not-allowed“ an abwählbarer gemerkter gesperrter Zeile): beheben.
- **Umgesetzt (zweite Korrektur, Worktree `wt-15c-k2` ab 4d0c9b4, Opus):**
  - **B2** (f884c6d): `repeat.enterAfterMistake(state, packs, id, heute)` – Stufe ohne Hilfen, `played` 0, ohne
    Kasteneintrag, mit Fehler in einer Grundlagen- oder Stoff-Runde → `enter` (Fach 1, fällig nach 1 Tag); keine
    Mindestzahl an Aufgaben (ein Fehler genügt), kein Urteil in der Rückgabe, also kein neuer Text (die Zeile der
    Ergebniskarte bleibt „… · k von n“ mit dem Knopf zum Üben). `afterBasicsLevels` ruft es je Eintrag mit Fehlern
    (damit auch `afterStoffLevels`). Kasten-Regeln sonst unverändert (nur fällig + bestanden rückt vor, nie zurück, nie
    `s.levels`; gespielte Stufen kommen weiter nur über die normale Runde hinein). Test über Tage (Fall der
    Nachprüfung, `dreiklang-2`/`noten-15`): 3/6 und 5/6 → am selben Tag keine Empfehlung, an Tag +1, +2, +7, +30, +120
    „faellig“; nach bestandenem „Wiederholen“ an Tag +1 weg bis Tag +4. Doku „bis diese fällig wird“ jetzt wahr
    (ARCHITEKTUR neu formuliert: „fehlt höchstens bis zum nächsten Tag“). `spiel.mjs` `stoffBoxDiff` erwartet für
    „nie gespielt mit Fehler“ Fach 1 (mit `inBox`, `ABSTAENDE` aus der App), `uhr40.mjs` gibt „… (Fach 1)“ aus statt
    „(bleibt draußen)“. Offen zur Kenntnis: In einer Grundlagen-Runde kann eine Voraussetzung gesperrt sein (eigener
    Zuschnitt des Jahrgangs); sie kommt dann ebenfalls in den Kasten und in „Wiederholen“.
  - **C-N1** (f884c6d): Engine-Hook `hooks.onAnswer({ id, ok })` (optional, nach jeder gezählten Aufgabe, vor dem
    Speichern); `practice.js` `playMixed` gibt ihn allen drei gemischten Runden mit → `repeat.afterMixedAnswer(state,
    packs, kind, a, heute)`: `markPracticed` für die Stufe, bei falscher Antwort in Grundlagen/Stoff dazu
    `enterAfterMistake`. Die drei `onFinish` rufen `markPracticed` nicht mehr. Feldform `geuebt` unverändert, gelesen
    nur über `practiced`, geschrieben nur über `markPracticed`. Normale Runden setzen den Merker nicht (wie bisher; ein
    Abbruch nach einer Antwort ließe sonst die Empfehlung ohne Kasteneintrag verschwinden).
  - **C-N3** (f884c6d): Ablauf-Test im Ersatz-DOM (`practice.test.js`, „C-N3: Merker in den Runden“): Stoff (richtig
    und falsch), Grundlagen und Wiederholen starten über `render`, eine Antwort per Taste, Abbruch über `engine.stop`
    → Merker, Kasten nach B2, Marke weg, `s.levels` leer; Quelltext-Test angepasst (nur `playMixed` startet gemischte
    Runden, Hook mit `kind`).
  - **C-N2** (12ec878): `levelGroups(packs, levels, rep, heute, state)` setzt `row.practiced` (nur wenn
    `repeat.practiced` wahr, sonst fehlt das Feld); `levelRowText` sagt dann den vorhandenen Satz „noch keine eigene
    Runde“. „noch nicht gespielt“ steht nur noch bei nie geübten Stufen ohne Kasteneintrag (Test über alle Stufen).
    Kein neuer Satz.
  - **C-N4** (0c5bdad): `.st-locked:has(input:disabled)` für `cursor: not-allowed` und den Hover; die abwählbare
    gemerkte gesperrte Zeile zeigt den Zeiger der übrigen Zeilen. Tests zu den drei grünen Gegenproben der
    Nachprüfung: `STOFF_CARD` im Ersatz-DOM aus `stoffCardHtml` (`screens.test.js`), `.st-pack-btn` mit
    `margin-bottom` ohne `margin-top` (`css.test.js`), Abwählen einer gemerkten gesperrten Stufe lässt das Häkchen
    bedienbar und den Fokus stehen (`practice.test.js`).
  - Doku (6b47251): KONZEPT, README, CLAUDE.md „Stand“; ARCHITEKTUR in f884c6d und 12ec878.
  - Tests 1006 → **1015**, alle grün; einzeln mit `timeout` grün: repeat 64, practice 59, stats 23, screens 19, css 21,
    store 44, home 38, engine 124, repeat.sim 5. `vergleich.mjs 7447a6b`: **592 Runden, 25180 Zustände, kein
    Unterschied**. Gegenproben in `/private/tmp/claude-501/gp-k2` (`gp-k2-run/mut.py`): **27 Veränderungen, 27 rot**
    (B2 ×7, `afterMixedAnswer` ×5, Engine-Hook ×3, `playMixed` ×2, C-N2 ×4, C-N4 ×2, Paket-Knopf, `STOFF_CARD`,
    `applyStoff`, `stoffBoxDiff`). Keine Browser-Läufe (`uhr40.mjs`, `ueberlauf.mjs` nicht gelaufen). Cache bleibt
    `notenheld-v0.2.0-19`.

### Welle 15 D: Sicherungsdatei (F10 a)
- **Sandra entschieden 09.12.2026 (Fragerunde im Plan-Modus):** Wortlaut der Karte „Fortschritt sichern“ wie unten; Home-Tipp nur auf iPhone/iPad; beim Laden behält das Gerät seinen Jahrgang (sonst der aus der Datei), `klasseOffen` = Maximum aus beiden; **C3 entschieden:** Ton-Tor gemischter Runden sagt „Für diese Runde brauchst du Ton.“ (Startkarte einer Hörstufe bleibt „Für diese Stufe …“).

#### Feinplan Welle 15 D (Claude Code, Plan-Modus; von Sandra freigegeben 09.12.2026, mit allen Texten)

##### Context
Der Fortschritt liegt nur in `localStorage` („notenheld.v2“). Safari löscht ihn nach 7 Tagen ohne Besuch; die Home-Bildschirm-App auf iOS hat einen eigenen, leeren Speicher; Gerätewechsel geht nicht. Sandra hat F10 (a) entschieden (08.12.2026): `navigator.storage.persist()` anfragen, Hinweis „Zum Home-Bildschirm“, Export/Import des Fortschritts als Datei. Danach folgt 15 F (mebis-Paket). Basis: `main` 417608f, Branch `welle-15d`.

##### Sandras Antworten in dieser Fragerunde (09.12.2026) → PLAN + HANDOFF/Übergabe + 01_STATUS
1. Karte „Fortschritt sichern“: Wortlaut wie vorgelegt (unten).
2. Home-Tipp nur auf iPhone/iPad (nicht in der Home-Bildschirm-App selbst).
3. Laden: Jahrgang des Geräts bleibt, wenn gesetzt, sonst der aus der Datei; `klasseOffen` = Maximum aus beiden je Paket; alles andere aus der Datei.
4. C3: Ton-Tor gemischter Runden sagt „Für diese Runde brauchst du Ton.“ (Startkarte einer Hörstufe bleibt „Für diese Stufe …“).

##### Leitsätze
- Kein neues Spielstand-Feld, keine Umstellung, kein neuer Marker. `fresh()`, `load`, `save` behalten ihr Verhalten (`vergleich.mjs 417608f`: 0 Unterschiede).
- Nur `store.load`/`store.save` greifen auf `localStorage` zu (bleibt so). Die Datei verlässt das Gerät nur, wenn die Schülerin sie selbst speichert/teilt.
- Laden ersetzt erst nach „Laden“ im Dialog; Fehler und „Nicht laden“ lassen den Stand unverändert (Test über alle Wege).
- Keine Statusanzeige zu `persist()` (keine Zusage, die der Browser nicht hält).

##### Genaue Formen
**Datei** (JSON, UTF-8, `JSON.stringify(…, null, 1)` nicht nötig → kompakt):
```
{ "app": "notenheld", "art": "sicherung", "format": 1, "gespeichert": "<ISO-Zeit>", "tag": "JJJJ-MM-TT", "stand": { …Spielstand wie in localStorage… } }
```
- Dateiname `notenheld-sicherung-JJJJ-MM-TT.json` (örtlicher Tag über `store.today`).
- `SICHERUNG_FORMAT = 1`, `MAX_BYTES = 2_000_000`.

**Neues Modul `src/sicherung.js`** (rein bis auf `saveFile`/`askPersist`, die `navigator`/`document` übergeben bekommen):
- `backupOf(state, now)` → Objekt oben (Kopie des Stands, `stand` = `JSON.parse(JSON.stringify(state))`).
- `backupName(now)` → Dateiname.
- `readBackup(text, boxIds, now)` → `{ ok: true, stand, tag }` oder `{ ok: false, grund: "keine" | "neuer" }`. Prüft: Länge ≤ MAX_BYTES, JSON, Objekt, `app === "notenheld"`, `art === "sicherung"`, `format` ganze Zahl ≥ 1 (> FORMAT → „neuer“), `stand` einfaches Objekt mit `levels` als Objekt. Stand läuft durch **denselben Weg wie `load`**: neue Funktion `store.fromSaved(parsed, boxIds, now)` (aus `load` herausgezogen: `Object.assign(fresh(), parsed, { migrated })` + `migrateAll`); `load` ruft sie auf, Verhalten gleich.
- `mergeImport(device, stand)` → neuer Stand: alles aus `stand`; `klasse` = `device.klasse ?? stand.klasse`; `klasseOffen` = je Paket `max(device, stand)`.
- `summary(state, packs)` → `{ sterne, aufgaben }` (Sterne über vorhandenes `starsTotal`/`levelGroups` aus `views/stats.js` bzw. Summe `levels[*].stars`; Aufgaben = `answered`).
- `isAppleMobile(nav)` (iPhone/iPad/iPod oder `MacIntel` mit `maxTouchPoints > 1`), `isStandalone(win)` (`matchMedia("(display-mode: standalone)")` oder `navigator.standalone`), `homeTip(nav, win)` → Text oder `""`.
- `saveFile(text, name, { nav, doc })`: wenn `nav.canShare?.({ files: [file] })` → `nav.share({ files })` (Abbruch = still), sonst Blob + `<a download>`.
- `askPersist(nav)`: einmal je Sitzung; nur wenn `nav.storage?.persist` da ist und `persisted()` false liefert; Fehler werden geschluckt.

**Verdrahtung**
- `src/app.js`: `ctx.save` ruft nach dem Speichern einmal je Sitzung `askPersist(navigator)`, sobald `state.answered > 0` (also nach der ersten Antwort, nicht beim ersten Öffnen); neuer Dialog `#sicherungDialog` sperrt Tasten wie `#klasseDialog`.
- `index.html`: Statistik-Karte `card soft stack` umgebaut (unten), `<input type="file" id="sFile" accept=".json,application/json" hidden>`, `<dialog id="sicherungDialog">` (wie `#klasseDialog`).
- `src/views/stats.js`: Knöpfe `#sBackup`, `#sRestore`, Meldung `#sBackupMsg` (`aria-live="polite"`, per `textContent`), Tipp `#sHomeTip`; nach „Laden“: `ctx.state = mergeImport(…)`, `ctx.save()`, `render()`, Meldung „Sicherung geladen.“.
- `css/style.css`: nur Tokens; Knopfreihe bricht bei 320 px um.
- `sw.js`: `./src/sicherung.js` in PRECACHE, Cache `notenheld-v0.2.0-20`.
- C3: `src/views/practice.js` neue Konstante `HEAR_NEED_MIXED = "Für diese Runde brauchst du Ton."`; `hearGate(levels, { …, mixed })` bzw. `showHearGate` nutzt sie für gemischte Runden. Test `practice.test.js:567/578` bleibt unverändert (Stufe), neuer Test für gemischt.

##### Texte (freigegeben 09.12.2026)
- Überschrift „Fortschritt sichern“; Satz „Dein Fortschritt wird nur auf diesem Gerät im Browser gespeichert. Speichere ab und zu eine Sicherung als Datei. Damit holst du ihn auf ein anderes Gerät oder nach dem Löschen zurück.“
- Knöpfe „Sicherung speichern“, „Sicherung laden“.
- Meldungen: „Sicherung erstellt: {Dateiname}“ · „Sicherung geladen.“ · „Diese Datei ist keine Sicherung von Notenheld.“ · „Diese Sicherung stammt aus einer neueren Version von Notenheld. Lade die App neu und versuche es noch einmal.“
- Dialog: „Sicherung laden?“ · „Sicherung vom TT.MM.JJJJ: n Sterne, m Aufgaben.“ · „Auf diesem Gerät: n Sterne, m Aufgaben.“ · „Dein Fortschritt auf diesem Gerät wird durch die Sicherung ersetzt.“ · „Laden“ / „Nicht laden“.
- iPhone/iPad (nicht in der Home-Bildschirm-App): „Tipp für iPhone und iPad: Tippe in Safari auf „Teilen“ → „Zum Home-Bildschirm“. Safari kann den Fortschritt löschen, wenn du die Seite 7 Tage nicht öffnest – in der App auf dem Home-Bildschirm nicht. Die App fängt aber leer an: Speichere hier eine Sicherung und lade sie dort.“
- Darunter unverändert „Fortschritt zurücksetzen“, Jahrgangszeile, „Für Lehrkräfte“.

##### Arbeitspakete (nacheinander, je ein Opus-Agent, Worktree vom Branch `welle-15d`)
**AP 1 Kern** — `src/sicherung.js` (rein), `src/store.js` (nur `fromSaved` herausziehen), `test/sicherung.test.js` (neu), `test/store.test.js` (nur anhängen). Tests: Dateiform, Name, Rundweg Export→Import = gleicher Stand, alter Stand ohne Marker wird umgestellt wie bei `load`, Müll/fremde App/`format` 2/zu groß/`stand` ohne `levels`, `mergeImport` (Jahrgang beide Fälle, Marke Maximum, nie kleiner), `homeTip` (iPhone, iPad als MacIntel, Android, Standalone), `askPersist` (fehlt, schon persistent, Fehler, nur einmal), `saveFile` (Teilen / Download / Abbruch). Commit.
**AP 2 Oberfläche + C3** — `index.html`, `src/views/stats.js`, `src/app.js`, `css/style.css`, `sw.js`, `src/views/practice.js` (nur C3); Tests `test/views/stats.test.js`, `test/views/practice.test.js` (nur anhängen), `test/sw.test.js`/`css.test.js` falls Listen. Ablauf-Test im Ersatz-DOM: Laden → Dialog → „Nicht laden“ ändert nichts; „Laden“ ersetzt; fehlerhafte Datei ändert nichts. Commit.
**AP 3 Abschluss** — Doku (`docs/ARCHITEKTUR.md`, `KONZEPT.md`, `README.md`, `CLAUDE.md` „Stand“, `docs/PLAN.md` Welle 15 D mit Antworten), Browser-Skripte `docs/screens/ueberlauf.mjs`/`pruefung.mjs` (Statistik mit Tipp (iPhone-UA), Meldungen, Dialog), `test/screens.test.js` falls Liste. PLAN-Einträge sofort committen, Zahlen aus Läufen als eigener Commit.

##### Prüfung
- Je AP: `npm test` + jede Testdatei einzeln mit `timeout`; `node docs/screens/vergleich.mjs 417608f` = 0; Gegenproben (ganze Code-Stellen) in Repo-Kopie, grüne → Test.
- Browser (lokaler Server `python3 -m http.server`): `ueberlauf.mjs` BREITEN=320 und 420 (Hintergrund, ≥ 30 Min.), `uhr40.mjs`, `pruefung.mjs`; Rundweg Export→Import im echten Chromium (Download abfangen, Datei wieder laden).
- Danach unabhängige Opus-Prüfung (Diff + Testergebnisse, drei Perspektiven, Zusagen gegen Code), Korrektur, dann Sandra fragen. Kein Push ohne Sandras Ja.
- [OFFEN Sandra, später] iPhone: Speichern (Teilen-Blatt), Laden aus „Dateien“, Home-Bildschirm-App mit Sicherung befüllen.

##### Status/Doku
- Sofort nach Freigabe: Antworten 1–4 in `docs/PLAN.md` (Welle 15 D) auf `welle-15d` committen, `01_STATUS.md` Eintrag + „Jetzt dran“, Übergabe-Datei; C3 in `UEBERGABE-nach-welle-15C.md`/`01_STATUS.md` als entschieden markieren (grep „C3“, „[OFFEN]“).

##### Umgesetzt AP 1 (Kern, Commit 02ebb7d, 09.12.2026)
- `src/sicherung.js` neu (Formen und Texte wie oben), `store.fromSaved(parsed, boxIds, now)` → `{ s, changed }` aus `load` herausgezogen (`load` ruft es auf). Abweichungen: `readBackup` verlangt zusätzlich `tag` als „JJJJ-MM-TT“ (sonst „keine“; der Dialog nennt ihn); Dialogzeilen mit „1 Stern“/„1 Aufgabe“ im Singular; `sw.js` trägt `./src/sicherung.js` schon in PRECACHE (sonst `test/sw.test.js` rot), die Cache-Nummer (-20) erhöht AP 2.
- Tests: 1015 → 1029 (`test/sicherung.test.js` 13 neu, `test/store.test.js` 44 → 45, `test/sw.test.js` 18 unverändert), alle grün, jede Datei einzeln grün; `vergleich.mjs 417608f`: 592 Runden, kein Unterschied.
- Gegenproben (Repo-Kopie): 46 Veränderungen an `sicherung.js` und `fromSaved`, 42 sofort rot; 3 grüne als Tests nachgezogen (Sterne über 3, „iPod“ ohne „iPhone“, `persisted()` ohne `false`), 1 gleichwertig (`parsed.migrated || []`: jede Umstellung macht aus einem Nicht-Array wieder eine Liste) → 45/46 rot.

##### Umgesetzt AP 2 (Oberfläche + C3, Commit 5225483, 09.12.2026)
- `index.html` Karte „Fortschritt sichern“ (Titel, Satz, `#sBackup`, `#sRestore`, `#sFile`, `#sBackupMsg`, `#sHomeTip`, darunter unverändert Zurücksetzen/Jahrgang/„Für Lehrkräfte“) und `<dialog id="sicherungDialog" class="klasse-dialog">`; `src/views/stats.js` `backupSave`, `backupPick`, `backupAnswer`, `persistAfterSave` (Knöpfe einmal in `init` verdrahtet); `src/app.js` `ctx.save` → `persistAfterSave` nach `store.save`, Tastensperre bei offenem Dialog; CSS-Abschnitt nur mit Tokens; Cache `notenheld-v0.2.0-20`; C3 `HEAR_NEED_MIXED` über `hearGate(…, { mixed: true })` nur aus `playMixed`. `docs/ARCHITEKTUR.md` ergänzt (Modul, IDs, Abläufe).
- Abweichungen: Fokus im Dialog auf „Nicht laden“ (Enter ersetzt nichts aus Versehen; `#klasseDialog` fokussiert „Übernehmen“); eine Datei ohne bekannte Größe gilt als „keine Sicherung“ und wird nicht gelesen; `render` leert die Meldung (nach „Laden“ steht sie danach). Kein vorhandener Test geändert (`test/sw.test.js` pinnt die Cache-Nummer nicht, neuer Test „mindestens -20“).
- Tests: 1029 → 1045 (`stats.test.js` 23 → 35, `practice.test.js` 59 → 61, `css.test.js` 21 → 22, `sw.test.js` 18 → 19), alle grün, jede berührte Datei einzeln grün; `vergleich.mjs 417608f`: 592 Runden, kein Unterschied. Zusage „ersetzt erst nach Laden“: 9 Dateiarten × 3 Antworten × mit/ohne Jahrgang.
- Gegenproben (Repo-Kopie `/private/tmp/claude-501/gp-15d-ap2`): 38 Veränderungen an `stats.js`, `app.js`, `practice.js`, `index.html`, `style.css`, `sw.js`; 35 sofort rot, 3 grüne als Tests nachgezogen (Größe unbekannt, Escape nach früherem „Laden“, `boxIds` beim Lesen) → 38/38 rot.
- Browser (Chromium, Server 8095): 320 × 640 und 420 × 800, je normal und iPhone-UA: Speichern (Download `notenheld-sicherung-2026-12-09.json`, Meldung), Zurücksetzen, Laden derselben Datei dreimal (Enter auf „Nicht laden“ und Escape ändern nichts, „Laden“ stellt `levels`, `answered` 23, `xp` 77 wieder her, Jahrgang 6 bleibt), falsche Datei → Meldung, Stand unverändert; Tipp nur mit iPhone-UA (Höhe 176 px bei 320, 136 px bei 420); Karte 288 bzw. 388 px breit, nichts ragt heraus, Seite ohne Querscrollen; Knöpfe bei 320 untereinander (254 px), bei 420 nebeneinander; Dialog 288 bzw. 388 px, nichts ragt heraus; `persist()` 0× vor, 1× nach dem ersten Speichern mit Antworten; 0 Konsolenfehler. `ueberlauf.mjs` 320 und 420: je 0 Treffer, 0 Konsolenfehler.
- Offen: Dialogzeile bricht bei 320 px zwischen Zahl und „Sterne“ um („5 / Sterne“; Text aus `sicherung.js`, ggf. geschütztes Leerzeichen in AP 3); iPhone-Prüfung (Teilen-Blatt, „Dateien“) bleibt [OFFEN Sandra, später].

##### Umgesetzt AP 3 (Abschluss, Commits 7574286 und dieser, 09.12.2026)
- Umbruch „5 / Sterne“ behoben: `dlgDatei`/`dlgGeraet` setzen zwischen Zahl und Wort ein geschütztes Leerzeichen (`\u00a0`). Der Test „Texte: wie im Plan freigegeben“ vergleicht die Zeilen jetzt mit dem Wortlaut im Plan, nachdem er das geschützte Leerzeichen als gewöhnliches liest (der Plan schreibt den Satz mit Leerzeichen; der Wortlaut ist unverändert), und prüft zusätzlich genau zwei geschützte Leerzeichen je Zeile; `test/views/stats.test.js` erwartet `\u00a0` in den Dialogzeilen.
- Browser-Skripte: Bausteine in `spiel.mjs` (`IPHONE_UA`, `sicherungProbe` – Stände aus `fresh()`, alle Stufen mit Sternen, 98765 bzw. 123456 Aufgaben, Dateien Sicherung/„neuer“/fremd, erwartete Texte aus den Konstanten von `sicherung.js`, bricht ab, wenn eine Datei nicht so gelesen wird, wie sie soll –, `SICHERUNG_VIEW`, `sicherungDiff`, `sicherungWaehlen` über „Sicherung laden“ + Dateidialog, `sicherungSpeichern`); `ueberlauf.mjs` `sicherungStates` (je Breite ohne und mit iPhone-UA: Statistik, „erstellt“, „keine“, „neuer“, Dialog mit großen Zahlen, „geladen“; prüft zusätzlich, dass keine Zahl in einer anderen Zeile steht als ihr Wort; `NUR_SICHERUNG=1`); `pruefung.mjs` Szene „sicherung“ (7 Bilder je Ordner). `test/screens.test.js` 19 → 22.
- Gegenprobe des neuen Umbruch-Checks (kurz im Arbeitsbaum, danach zurückgesetzt): ohne geschütztes Leerzeichen meldet `NUR_SICHERUNG=1 BREITEN=320` „Dialogzeile 1 bricht zwischen Zahl und Wort um (222 Sterne,)“ ohne und mit iPhone-UA, mit ihm 0.
- Doku: `docs/KONZEPT.md` (Abschnitt „Fortschritt sichern“, Ausbaustufe als gebaut markiert), `README.md` (Statistik-Zeile, Welle-15-D-Zeile, Modul), `CLAUDE.md` „Stand“, `docs/ARCHITEKTUR.md` (geschütztes Leerzeichen, Skript-Bausteine).
- Tests: 1045 → 1048, alle grün; `sicherung.test.js` 13, `views/stats.test.js` 35, `screens.test.js` 22 einzeln grün; `vergleich.mjs 417608f`: 592 Runden, kein Unterschied. Vorlauf `NUR_SICHERUNG=1`: 320 und 420 je 0 Treffer, 0 Konsolenfehler; Dialogzeilen bei 320 und 420 px je 2 Zeilen, Tipp 176 bzw. 136 px hoch. Zahlen der vollständigen Läufe folgen als eigener Commit.
- Browser-Läufe (Stand 4d099f2, Server 8096, 09.12.2026, Logs `/private/tmp/claude-501/w15d-laeufe/`): `ueberlauf.mjs` `BREITEN=320` 0 Treffer (0 Überlappung), 0 Konsolenfehler; `BREITEN=420` 0 Treffer, 0 Konsolenfehler (je etwa 16 Minuten, beide nebeneinander; „Sicherung“ je 2 × 6 Zustände, Dialogzeilen je 2 Zeilen ohne Umbruch zwischen Zahl und Wort, Tipp 176 bzw. 136 px hoch). `uhr40.mjs` Kuala Lumpur und Berlin je „wie erwartet“ (Runden an den Tagen 1, 4, 5, 8, 11, 27, je 119 Prüfungen; Stoff je 13 Runden, 67 Prüfungen), Ende mit Code 0. `pruefung.mjs`: 1204 Bilder (602 Ansichten × 2, davon 7 neue der Szene „sicherung“, Nr. 596–602) und 377 Teilbilder in `/tmp/notenheld-pruefung-w14/`, „Keine Fehler beim Erzeugen“, Code 0. Tests: 1048, alle grün.

##### Korrektur nach der Prüfung (Prüfbericht `pruefung-3-perspektiven/2026-12-09_Welle15D_Pruefung.md`: A 1, B 1, C 6)
Korrektur nach der Prüfung, entschieden: (Startwert, Sandras Regel 08.12.2026 „Vorschlag übernehmen“; Koordinator 09.12.2026)
1. **A1 + B1 + C1** – `readBackup` prüft den ganzen Stand streng gegen die Felder und Formen, die die App selbst schreibt; jede Abweichung macht die ganze Datei zu „keine Sicherung“ (bestehender Text „Diese Datei ist keine Sicherung von Notenheld.“, kein neuer). Nichts wird still bereinigt. Zusätzlich (Absicherung) maskieren die Kacheln der Statistik ihre Werte (`esc`). Unbekannte Felder oben im Stand: abgelehnt (seit Welle 1 ist nie ein Feld aus dem Stand verschwunden, git-Verlauf geprüft; ein künftiges neues Feld kommt in `STAND_FELDER` und erhöht `SICHERUNG_FORMAT`, dann meldet eine ältere App „neuere Version“).
2. **C2** – Teilen-Blatt nur auf Handy und Tablet (`isMobile`: iPhone/iPad, `navigator.userAgentData.mobile`, „Android“/„Mobile“ im userAgent); Safari am Mac und andere Computer laden herunter.
3. **C3** – nur Doku: Android-Chrome teilt `application/json` nicht und lädt herunter (KONZEPT, Kommentar über `saveFile`).
4. **C4** – dauerhaften Speicher nicht mehr mitten in der Runde anfragen, sondern einmal je Sitzung (a) nach einer beendeten Runde (Ergebniskarte von Üben, gemischter Runde, Blitz) mit `answered > 0` oder (b) beim Tippen auf „Sicherung speichern“, was zuerst kommt; nie beim ersten Öffnen.
5. **C5** – Home-Tipp nur in Safari auf iPhone/iPad (nicht bei CriOS, FxiOS, EdgiOS, OPiOS, OPT, GSA, DuckDuckGo im userAgent); Wortlaut unverändert.
6. **C6** – kein neuer App-Text; ein Satz in `docs/KONZEPT.md` und im Abschnitt „Für Lehrkräfte“ der `README.md`, was die Datei enthält (Fortschritt, eigene Merksprüche, Übungstage, Einstellungen, Jahrgang, Zeitpunkt; kein Name, keine Kennung).

##### Umgesetzt Korrektur (Commit b988965, 09.12.2026)
- A1/B1/C1: `src/sicherung.js` `standOk(stand)` und `STAND_FELDER` (`Object.keys(fresh())` + `stoff`, `geuebt`); `readBackup` prüft vor und nach `fromSaved`. Formen aus dem Code abgeleitet: `xp`, `dayStreak`, `answered`, `correct`, `bestCombo`, `blitzRecord` ganze Zahlen ≥ 0; `lastDay` null oder „JJJJ-MM-TT“; `levels` je Stufen-ID `{ stars 0–3, best 0–10 (RUNDE_MAX = engine.ROUND_LENGTH), played ≥ 0, last? 0–10, day?, offen?: true }`; `notes` je Aufgabe `{ ok, bad, timed ≥ 0, sec ≥ 0, hist „0/1“ ≤ 12, hsec ≤ 12 Zahlen ≥ 0, last }` (alle wahlweise); `rep` `{ fach 1–5, faellig, zuletzt Tag oder null }`; `sprueche` genau `{ wahl ≥ 0 }` oder `{ eigen ≤ 80 Zeichen }`; `klasse` null oder wie `setKlasse` (Jahrgang 5–13, `zweig` null/„mug“, `dran` je Paket ≥ 0, `vz` 2–7); `klasseOffen` je Paket ≥ 0; `basics`, `basicsOk`, `geuebt` je Stufe ein Tag; `stoff` Liste von Stufen-IDs; `migrated` nur bekannte Marker; `unlockAll`, `muted` boolean; `input` „letters“/„keys“; `current` Stufen-ID. Stufen-IDs `/^[a-z]+-\d+$/`, Paket-IDs `/^[a-z]+$/`, nie `__proto__`/`constructor`/`prototype`. `summary` bleibt (C1 fällt mit der Prüfung weg). `views/stats.js`: Kachelwerte über `esc`.
- C2: `isMobile(nav)`, `saveFile` teilt nur bei `isMobile`. C5: `isIosSafari(nav)`, `homeTip` nutzt es. C4: `stats.persistAfterRound` (ab `answered > 0`) über `ctx.roundDone` in `app.js`, aufgerufen nach `showResult`, nach dem `onFinish` gemischter Runden (`practice.js`) und am Ende von `blitz.finish`; `stats.persistOnBackup` beim Klick auf „Sicherung speichern“ (nach dem Start von `backupSave`, damit das Teilen-Blatt den Klick behält); `ctx.save` speichert nur. C3/C6: `docs/KONZEPT.md`, `README.md` (Welle-15-D-Zeile, „Für Lehrkräfte“), `docs/ARCHITEKTUR.md`, `CLAUDE.md` „Stand“.
- Geänderte vorhandene Tests: `probe()` in `test/sicherung.test.js` mit `zweig: null` statt „allgemein“ (gibt es im Code nicht); der Test „kaputte Einträge wie bei load“ erwartet jetzt „keine“; „alter Stand ohne Marker“ dritter Fall mit gültigem Jahrgang (`dran.akkorde`) statt `migrated: "kaputt"`; Quelltext-Test in `practice.test.js` auf `onFinish: (res) => { onFinish(res); roundDone(); }`; Speichern-Test der Ansicht mit iPhone-UA (Teilen nur auf Handy).
- Neue Tests: `test/sicherung-faelle.js` (kein Testfile: `gespielt()` aus den echten Schreibwegen von store/repeat/sprueche, `boeseStaende()` je Feld HTML `<img onerror>`, falsche Typen, Werte außerhalb, verbotene und fremde Schlüssel – über 400 Fälle je Basis); `sicherung.test.js` 13 → 19 (A1/B1 je Feld, echte Stände laden – `fresh()`, `gespielt()`, `probe()`, `sicherungProbe` aus `spiel.mjs`, nach `load`, aus v1 –, Felder und Grenzen wie im Code, Prüfung nach den Umstellungen, C2, C5); `views/stats.test.js` 35 → 37 (A1/B1 über den echten Weg der Ansicht: Meldung „keine“, kein Dialog, Stand und Speicher unberührt, auch nach „Laden“; Kacheln maskiert); C4-Tests umgeschrieben.
- Tests: 1048 → 1056, alle grün (`npm test` 6,8 s); einzeln mit `timeout 120`: `sicherung.test.js` 19, `views/stats.test.js` 37, `views/practice.test.js` 61. `vergleich.mjs 417608f`: 592 Runden, kein Unterschied.
- Gegenproben (Kopie `/private/tmp/claude-501/gp-15d-k1`): 45 Veränderungen ganzer Code-Stellen (29 an der Prüfung, Kacheln, 4 × C2, 2 × C5, 9 × C4); 44 sofort rot, 1 grün (Prüfung nach `fromSaved` entfernt) → Test „Uhr im Jahr 9999: Fälligkeit „+010000-…“ aus der Umstellung“ nachgezogen → 45/45 rot.
- Browser (Chromium, Server 8098 aus dem Arbeitsbaum, danach beendet): `NUR_SICHERUNG=1 BREITEN=320` und `BREITEN=420 ueberlauf.mjs` je 0 Treffer (0 Überlappung), 0 Konsolenfehler, je 2 × 6 Zustände, Dialogzeilen je 2 Zeilen, Tipp 176 bzw. 136 px hoch. Playwright mit Chromium- und Mac-Safari-UA bei 320 × 640: drei manipulierte Dateien (`<img onerror>` in `answered`, `dayStreak`, `blitzRecord`, `bestCombo`; Sterne 4; `__proto__` im Stand) → je „Diese Datei ist keine Sicherung von Notenheld.“, kein Dialog, kein Skript (Zähler 0, 0 `img` in der Statistik), `localStorage` unverändert auch nach Neuladen; danach Download `notenheld-sicherung-2026-12-09.json` und eine echte Sicherung lädt („Sicherung geladen.“); 0 Konsolenfehler, 0 Browser-Dialoge. `uhr40.mjs` nicht gelaufen: `store.js` und `repeat.js` unverändert.
- Offen: iPhone-Prüfung durch Sandra (Teilen-Blatt, Laden aus „Dateien“, Home-Bildschirm-App befüllen) [OFFEN Sandra, später]; Safari am Mac und Firefox (Rückfrage nach der Runde) nur über Unit-Tests geprüft, Playwright hat hier kein WebKit und kein `navigator.share`.

##### Nachprüfung (09.12.2026)
- Unabhängiger Opus, 86cde7b: **push-bereit, A0 B0 C3**; 1056 Tests, `vergleich.mjs 417608f` 0 Unterschiede, Gegenproben 32/33;
  17 historische Stände (v1 bis 15 C) über `load` → Sicherung → `readBackup` alle angenommen; ueberlauf 320+420 voll 0/0/0,
  uhr40 KL+Berlin wie erwartet, pruefung 1204 Bilder. Bericht im Cowork-Ordner
  `pruefung-3-perspektiven/2026-12-09_Welle15D_Nachpruefung.md`.
- Auf später gesetzt (Startwert, Sandras Regel 08.12.2026; nur über eine selbst manipulierte Datei erreichbar bzw. Wartung):
  C-N1 Obergrenzen für Zähler/Zeiten und `correct ≤ answered` in `standOk`; C-N2 Test, der neue Spielstand-Felder ohne
  Eintrag in `STAND_FELDER` findet (Regelvorschlag für CLAUDE.md: „neues Feld → `STAND_FELDER`, `FELD_OK`,
  `SICHERUNG_FORMAT` + 1“, Sandra: ja 09.12.2026, in CLAUDE.md); C-N3 Reihenfolge `persistOnBackup`/`backupSave` (Kommentar oder Test). → erledigt in der Folgekorrektur (unten).
- [OFFEN Sandra] iPhone: Speichern (Teilen-Blatt), Laden aus „Dateien“, Home-Bildschirm-App mit Sicherung befüllen.

##### Rückblick und Entscheidungen nach dem Push (09.12.2026)
- Rückblick: LESSONS.md (Import = neue Eingabe-Fläche; neues Feld im Spielstand), 01_STATUS.md.
- Sandra (Knöpfe, 09.12.2026): als Nächstes C-N1 bis C-N3 als kleine Folgekorrektur, danach Welle 15 F planen; Regel „neues Feld → `STAND_FELDER`, `FELD_OK`, `SICHERUNG_FORMAT` + 1“ ja; Regel vom 07.12. (Tests über alle `PACKS`, Oszillatoren/Zeitgeber) ja; Abschnitt „Stand“ in CLAUDE.md gekürzt (Einzelheiten hier und in ARCHITEKTUR).

##### Folgekorrektur C-N1 bis C-N3 (09.12.2026)
Entschieden (Koordinator, Startwert; Sandra: Prüfer bei Fable-Limit = unabhängiger Opus-Agent). Zweig `folge-15d` ab `retro-15d` (d7fdcdd). Kein neuer App-Text, keine Änderung an der Oberfläche.
1. **C-N1** – Obergrenzen in `standOk` und dieselben Grenzen in den Schreibwegen (Sättigung), damit kein Stand aus einer angenommenen Datei später die eigene Sicherung zu „keine Sicherung“ macht:
   - Zähler `xp`, `dayStreak`, `answered`, `correct`, `bestCombo`, `blitzRecord`, `levels[].played`, `notes[].ok`/`bad`/`timed` ≤ `ZAEHLER_MAX` = 10^9 (`store.js`, von `sicherung.js` eingebunden); `notes[].sec` ≤ `SEK_MAX` = `ZEIT_DECKEL` · `ZAEHLER_MAX`; jeder Eintrag in `hsec` ≤ `ZEIT_DECKEL`; `correct ≤ answered`; je Aufgabe `timed ≤ ok`.
   - Schreibwege sättigen an derselben Grenze (`recordAnswer`, `engine.countAnswer`, `recordRound`, `recordMixedRound`, `recordBlitz`, `touchStreak`, `mergeLevel`); die Beziehungen bleiben dabei wahr. Für echte Werte ändert sich nichts.
   - Nur Beziehungen, die der git-Verlauf für jeden je geschriebenen Stand belegt. `sec ≤ ZEIT_DECKEL · timed` bleibt weg (2a1edc9 schrieb `sec` ungedeckelt und lag auf `main`, gedeckelt erst ab caf8d1b); `klasse.dran`, `klasseOffen`, `sprueche[].wahl` ohne neue Grenze (werden nie hochgezählt, nur übernommen).
2. **C-N2** – Test, der die Felder des Stands aus den Schreibstellen im Quelltext (`src/**/*.js`) und aus allen Schreibwegen ableitet, statt `STAND_FELDER` mit der eigenen Definition zu vergleichen; der alte Test wird „geändert (C-N2)“.
3. **C-N3** – Test: „Sicherung speichern“ ruft `nav.share` vor dem ersten `persisted()`; Kommentar in `stats.js`: Reihenfolge zur Vorsicht (`askPersist` wartet erst auf `persisted()`, heute gehen beide).
4. Die 17 historischen Stände der Nachprüfung (v1 bis 15 C) als feste Testdaten (`test/sicherung-alt.json`) mit Test `load` → Sicherung → `readBackup`.

##### Umgesetzt Folgekorrektur (Commits 6bdf446, b0cef31, Zweig `folge-15d`, 09.12.2026)
- C-N1: `store.ZAEHLER_MAX` = 10^9, `store.SEK_MAX` = `ZEIT_DECKEL · ZAEHLER_MAX`; `standOk`: Zähler oben, `levels[].played`, `notes[].ok`/`bad` ≤ `ZAEHLER_MAX`, `timed ≤ ok` (damit auch ≤ `ZAEHLER_MAX`; eine eigene Grenze für `timed` war gleichwertig und als Gegenprobe nicht zu fassen), `sec` ≤ `SEK_MAX`, `hsec` je ≤ `ZEIT_DECKEL`, `correct ≤ answered` (fehlend = 0). Sättigung in `recordAnswer`, neuer `store.zaehleAntwort` (auch für `engine.countAnswer`), `recordRound`, `recordMixedRound`, `recordBlitz`, `touchStreak`, `mergeLevel`.
- Belege im git-Verlauf: `answered`/`correct` zählen nur zusammen hoch (`P.answered++; if (ok) P.correct++` seit 2c124df, `store`/`engine` seit 6bcf104; keine andere Schreibstelle in der ganzen Geschichte); `timed++` nur in `if (ok …)` im selben Aufruf wie `ok` (2a1edc9); `hsec` erst mit dem Deckel (caf8d1b), `ZEIT_DECKEL` nie geändert (10). Weggelassen: `sec ≤ ZEIT_DECKEL · timed` (2a1edc9 schrieb `sec` ungedeckelt und lag 19 Minuten auf `main`, Pages-Workflow seit 2c124df); keine neue Grenze für `klasse.dran`, `klasseOffen`, `sprueche[].wahl` (werden nie hochgezählt).
- C-N2: `test/sicherung.test.js` sucht Schreibstellen am Stand in `src/**/*.js` (`s`, `state`, `ctx.state`, `hooks.state`, `c.state`, in `sicherung.js` `out`; alle Zuweisungen, `++`/`--` davor und dahinter, `[„…“]`, Ketten, `Object.assign` auf den Stand oder `fresh()`; drei Ausnahmen mit Grund: `s` als Tonquelle, `<select>`, Element) – jedes Feld muss in `STAND_FELDER` und im (jetzt exportierten) `FELD_OK` stehen; Selbsttest der Muster. `alleSchreibwege()` in `test/sicherung-faelle.js`: `STAND_FELDER` = `fresh()` ∪ Felder aller Schreibwege. Geänderter vorhandener Test: der Vergleich `STAND_FELDER` mit der eigenen Definition („geändert (C-N2)“); Kommentar in `sicherung.js` nachgezogen.
- C-N3: Test in `views/stats.test.js` (echter `askPersist` mit eigenem Merker: Reihenfolge `share`, `persisted`, `persist`); Kommentar in `stats.js` (Vorsicht, heute gingen beide Reihenfolgen).
- C-N1-Tests: `boeseStaende()` mit Fällen über den Grenzen, die drei Fälle der Nachprüfung, Stand an allen Grenzen über jeden Schreibweg weitergespielt (nach jedem Schritt lädt die eigene Sicherung), `FELD_OK` je Zähler; die 17 historischen Stände der Nachprüfung als `test/sicherung-alt.json` (auf d7fdcdd erzeugt) mit Test `load` → Sicherung → `readBackup`: 17/17 angenommen und gleich (ebenso `echt.mjs` des Prüfers gegen den Zweig).
- Cache `notenheld-v0.2.0-21` (+ Test in `sw.test.js`). Kein App-Text, keine Oberfläche geändert → keine Browser-Läufe.
- Tests: 1056 → 1063, alle grün; einzeln mit `timeout 120`: `sicherung.test.js` 24, `views/stats.test.js` 38, `sw.test.js` 20, `store.test.js` 45, `engine.test.js` 124. `vergleich.mjs 258cc75`: 592 Runden, kein Unterschied.
- Gegenproben (Kopie `/private/tmp/claude-501/gp-folge-15d`, Skript `gp-folge-15d-gp.mjs`, Log `gp-folge-15d-gp.log`): 64 Veränderungen (22 Grenzen/Beziehungen, 17 Sättigungen, 9 neue Felder in store/repeat/home/engine/sprueche/mergeImport, 3 an `STAND_FELDER`/`FELD_OK`, 12 an den Mustern der Suche, 1 Reihenfolge in `stats.js`); erster Lauf 58 rot, 6 grün (Grenze `timed`, Grenze `correct`, `xp` in `recordRound` und `recordMixedRound`, `recordAnswer`/`countAnswer` ohne `zaehleAntwort`) → Tests nachgezogen bzw. `timed` vereinfacht → 64/64 rot.

##### Prüfung Folgekorrektur (09.12.2026)
- Unabhängige Prüfung (Fable, e0ef46c): **push-bereit, A0 B0 C2**; 1063 Tests, `vergleich.mjs 258cc75` 592 Runden, 0
  Unterschiede; historische Stände 17/17 (Test und `echt.mjs`), dazu 29 eigene Stände (2a1edc9 mit ungedeckeltem
  `sec`, v1 an den Grenzen, Umstellungen mit summiertem `played`, `mergeImport`, Blitz): 23 angenommen und weitergespielt,
  6 zu Recht abgelehnt, kein Stand, der später die eigene Sicherung zu „keine Sicherung“ macht. Belege des Umsetzers im
  git-Verlauf bestätigt. Gegenproben 67, 63 rot, 4 grün (absichtliche Umgehungen der Quelltextsuche, C1). Bericht im
  Cowork-Ordner `pruefung-3-perspektiven/2026-12-09_Welle15D_Folgekorrektur_Pruefung.md`.
- C1 (Quelltextsuche C-N2 erkennt den Stand nur unter festen Namen; Alias-Konstante, anderer Parametername,
  `Object.assign` mit Variable, ungetestete neue Schreibfunktion entgehen ihr; der zweite Test über `alleSchreibwege()`
  fängt Aliasse innerhalb bekannter Schreibwege): Kommentar in `sicherung.js` ehrlich gemacht (Koordinator, Startwert);
  Regel-Halbsatz für CLAUDE.md und dritter Test (jede exportierte Schreibfunktion in `alleSchreibwege()`) → später,
  Regeländerung nur mit Sandras Ja.
- C2 (Suche liest Kommentare und Texte mit; heute kein Treffer, künftig höchstens ein lauter Fehlalarm) → später.
- Hinweise ohne Handlungsbedarf: Blitz meldet an 10^9 jede Runde „Rekord“ (unerreichbar); `#xpVal` zeigt höchstens
  zehn Stellen.
- Push mit Sandras Ja (09.12.2026): `main` 258cc75 → d740da8 (Fast-Forward, 7 Commits inkl. `retro-15d`), Pages-Deploy
  success, live `sw.js` `notenheld-v0.2.0-21`.

### Welle 15 F: Notenheld als mebis-Lernpaket (SCORM 2004, F11 a)
- **Sandra entschieden 09.12.2026 (Knöpfe, Plan-Modus):** (1) Das Paket entsteht über einen **Knopf auf „Für Lehrkräfte“** im Gerät aus der laufenden Version, mit der gewählten Einstellung; keine ZIP im Repo. (2) ~~Erst planen, gebaut wird nach dem Kollegentest~~ **geändert 09.12.2026 abends (Sandra): Bau beginnt am 10.12.2026; der Kollegentest in einem echten mebis-Kurs kommt ganz ans Ende der Entwicklung der App, nicht ans Ende von 15 F** (Abschnitt „Ganz am Ende der Entwicklung“ vor „Später“). 15 F wird wie jede Welle gebaut, geprüft und mit Sandras Ja gepusht; vor dem Push fragt der Koordinator, ob der Knopf „Als mebis-Lernpaket herunterladen“ bis zum Kollegentest sichtbar sein soll (Startwert: sichtbar) – **entschieden 10.12.2026 (Sandra): sichtbar**. (3) Heute nur Opus: Plan von Opus, Planprüfung durch einen unabhängigen Opus-Agenten statt Fable (A5 B8 C2, alles eingearbeitet). Feinplan mit allen Texten von Sandra freigegeben 09.12.2026.

#### Feinplan Welle 15 F (Claude Code, Plan-Modus; von Sandra freigegeben 09.12.2026, mit allen Texten)

##### Leitsätze
- Web-Version unverändert: ohne mebis-Modus gleiche Wege und gleiches Timing (`vergleich.mjs d740da8` = 0), vorhandene Tests unverändert (einzige benannte Ausnahme in AP 3).
- mebis-Modus nur über eine Marke im Paket (`<html … data-modus="mebis">`, vom Paketbauer gesetzt), nie aus einer gefundenen API erraten.
- Im mebis-Modus kein `localStorage` (geteilte Schul-iPads; alle mebis-Pakete teilen einen Ursprung). Neu `store.useStorage(adapter)`: `defaultStorage()` liefert dann den Adapter; `ctx.save` (`app.js:26`) bleibt wörtlich gleich, nur `load`/`save` greifen auf den Speicher zu.
- Ein Format, eine Prüfung: `cmi.suspend_data` enthält das Sicherungsformat aus 15 D; Lesen über `readBackup(text, boxIds(PACKS), now)`. Kein neues Spielstand-Feld, `SICHERUNG_FORMAT` bleibt 1, art „sicherung“.
- Nie überschreiben, was sich nicht lesen lässt – aber leer = beschreibbar (`""` mit `GetLastError()==="0"` beim ersten Start).
- Sicherungsdatei bleibt in mebis (mebis-Stand lebt ein Schuljahr; Datei trägt den Fortschritt Web ↔ mebis).

##### Genaue Formen
- Status: `ok` | `leer` | `ohne-api` | `unlesbar` | `neuer` | `fehler` (GetValue-Fehler, Zeitlimit, Ausnahme). Geschrieben wird nur bei `ok`/`leer`.
- `cmi.suspend_data`: `backupText(stand)`, wenn ≤ 64.000 Zeichen (Moodle `CMIString64000`); sonst `"z1:" + base64(deflate-raw)` über `CompressionStream` (Fable gemessen: max. ca. 77.800 → ca. 19.800). Lesen `z1:` → `DecompressionStream`, beim Strömen bei `MAX_BYTES` gedeckelt. Ohne Streams (iOS < 16.4): `z1:` → `unlesbar`; großer Stand nicht schreibbar → `fehler` + Leiste.
- Adapter: `getItem(KEY_V2)` → `JSON.stringify(r.stand)`; `getItem(KEY_V1)` → `null`; `setItem` merkt den neuesten Wert, Entprellung kodiert einmal und ruft `SetValue`. `load` schreibt nichts zurück; Umstellungen gehen mit dem nächsten Speichern nach mebis.
- Start nur im mebis-Zweig (`MEBIS ? await scorm.start(…) : undefined`): `findApi` (Elternkette ≤ 10, dann `opener`) → `Initialize` → `GetValue("cmi.suspend_data")` → dekodieren; try/catch mit Zeitlimit 3 s → `fehler`. In jedem Status mit API `cmi.exit = "suspend"` (sonst neuer Versuch, alte Daten weg) und `completion_status` `incomplete` bei `unknown`/`not attempted`. Test: die Ersatz-API sieht nur `cmi.exit`, `cmi.completion_status`, `cmi.suspend_data` (belegt auch „keine Bewertung“, F12).
- Commit: 10 s nach dem letzten Speichern (Entprellung), bei `visibilitychange` hidden und `pagehide` (dann `Terminate`); `pageshow` mit `persisted` → `location.reload()`. `roundDone` und Statistik-Abläufe bleiben unberührt.
- Paket (ZIP „stored“): `imsmanifest.xml` (SCORM 2004 4th Ed.; feste Kennungen `notenheld` / `notenheld-org` / `notenheld-item` / `notenheld-res` – Item- und Ressourcen-Kennung tragen die Daten beim Ersetzen [OFFEN Test, Kollegentest am Ende]); `index.html` mit `data-modus="mebis" data-klasse="…"` (Attribut-escaped), ohne `<link rel="manifest">`; alle Dateien aus `PRECACHE` außer `./`. Dateiname `notenheld-mebis-jahrgang-7.zip` / `…-jahrgang-7-mug.zip` / `…-eigene-auswahl.zip` [Startwert]. Dateien per `fetch` aus der laufenden Version (SW-Cache).
- Jahrgang aus dem Paket: `parseLink(data-klasse)`; gültig und anders als `state.klasse` → vorhandener Dialog `askKlasse` (Texte unverändert), ohne `clearHash`; ungültig → nichts (keine `#klasseBar`). „Nicht übernehmen“ gilt nur für diesen Seitenaufruf (kein neues Feld) [Startwert].
- mebis-Modus außerdem: kein Service Worker, kein Home-Tipp, kein `persist()` (Prüfung in `stats.persistAfterRound`/`persistOnBackup`), Link „Für Lehrkräfte“ versteckt.
- Neue Module ohne lokale Variablen `s`, `state`, `c` mit Feldzuweisungen (Quelltextsuche C-N2, `test/sicherung.test.js:825`).

##### Texte (freigegeben 09.12.2026)
- Für Lehrkräfte, Überschrift „In mebis als Lernpaket“: „Sie können Notenheld als Lernpaket (SCORM) in Ihren mebis-Kurs legen. Dann speichert mebis den Fortschritt im Kurs – mit dem Konto der Schülerin oder des Schülers, auch auf einem anderen Gerät. Das Paket enthält die Einstellung oben.“ · Knopf „Als mebis-Lernpaket herunterladen“ · „So geht es: Kurs → Bearbeiten einschalten → Material oder Aktivität anlegen → Lernpaket → Datei hineinziehen. Darstellung „Aktuelles Fenster“, „Neuen Versuch erzwingen“: Nein. Notenheld gibt keine Bewertung an mebis. mebis zeigt trotzdem eine Bewertungsspalte mit 0 – bitte verbergen Sie sie in den Bewertungen. Der Stand bleibt, solange der Kurs ihn aufbewahrt (meist bis zum Schuljahresende) – zusätzlich kann jede Schülerin und jeder Schüler eine Sicherung als Datei speichern.“ · „Lernpaket erstellt: {Dateiname}“ / „Das Lernpaket konnte nicht erstellt werden. Prüfen Sie die Internetverbindung und versuchen Sie es noch einmal.“
- Karte „Fortschritt sichern“ in mebis (nur bei `ok`/`leer`): „Dein Fortschritt wird in mebis gespeichert, in diesem Kurs. Speichere am Schuljahresende eine Sicherung als Datei – damit kannst du ihn später weiter nutzen.“
- Sicherung laden in mebis: „Dein Fortschritt in mebis wird durch die Sicherung ersetzt.“ · „In mebis: n Sterne, m Aufgaben.“
- Jahrgang in der Statistik (mebis): „Jahrgang 6 (aus dem Lernpaket deiner Lehrkraft)“.
- Leiste (mebis): ohne API/Fehler „mebis antwortet nicht. Dein Fortschritt wird diesmal nicht gespeichert. Speichere am Ende eine Sicherung als Datei.“ · unlesbar „Dein Fortschritt in mebis ließ sich nicht lesen. Er bleibt, wie er ist; diesmal wird nichts gespeichert.“ · neuer „Dein Fortschritt in mebis stammt aus einer neueren Version von Notenheld. Bitte deine Lehrkraft, das Lernpaket zu erneuern.“ · Commit fehlgeschlagen „Speichern in mebis hat nicht geklappt. Speichere zur Sicherheit eine Sicherung als Datei.“

##### Arbeitspakete (nacheinander, je ein Opus-Agent, Worktree vom Branch `welle-15f`; jede Datei genau einem AP)
- **AP 1 Kern + Dateiliste:** `src/zip.js`, `src/scorm.js`, `src/mebis-paket.js`, `src/store.js` (nur `useStorage`), `sw.js` (drei neue Dateien, Cache `notenheld-v0.2.0-22`). Tests `test/zip.test.js`, `test/scorm.test.js` (Ersatz-Moodle-API mit 64.000-Grenze und Fehlercodes), `test/mebis-paket.test.js` (Liste = `PRECACHE` ohne `./`; Kennungen; genau ein `<html lang="de">`; Jahrgang-Rundweg inkl. `&`), `test/store.test.js`, `test/sw.test.js` (nur anhängen).
- **AP 2 Lehrkraft-Seite:** `src/views/lehrkraft.js`, `index.html` (Abschnitt, `#mebisBar`), `css/style.css` (nur Tokens). Test `test/views/lehrkraft.test.js` (nur anhängen; `:110-123` bleibt grün).
- **AP 3 Verdrahtung:** `src/app.js`, `src/views/stats.js`, `src/sicherung.js` (mebis-Dialogzeilen als zusätzliche Konstanten). Tests `test/views/stats.test.js`, `test/sicherung.test.js` (nur anhängen) + Test „Web-Modus unverändert“. Benannte Ausnahme: `test/views/stats.test.js:706-709` soll grün bleiben; muss AP 3 es doch ändern → „geändert (15 F)“ und im Bericht nennen.
- **AP 4 Abschluss:** `docs/screens/mebis.mjs` (Chromium: Lehrkraft-Seite → ZIP → `python3 -m zipfile -t` → entpacken → Ersatz-Moodle-Rahmen mit `API_1484_11` und Grenze → Runde, Neuladen, Stand zurück; großer Stand über `z1:`; manipulierte `suspend_data` → Leiste, kein Schreiben, `cmi.exit` gesetzt; `localStorage` bleibt leer; 320/420 ohne Überlauf im Rahmen; ohne die `localStorage`-Helfer aus `spiel.mjs`), `test/screens.test.js:14` (`SCRIPTS`), `docs/screens/pruefung.mjs` (mebis-Zustände), Doku (`ARCHITEKTUR`, `KONZEPT`, `README`, `CLAUDE.md` „Stand“, `PLAN`), Lehrkraft-Anleitung für das echte Paket im Cowork-Ordner `mebis-test/` (Hinweis: Vorschau-Modus speichert nicht).

##### Prüfung
- Je AP: `npm test` + jede Testdatei einzeln mit `timeout`; `vergleich.mjs d740da8` = 0; Gegenproben in Repo-Kopie (grün → Test). Browser: `mebis.mjs`, `ueberlauf.mjs` 320/420, `pruefung.mjs`.
- Danach unabhängige Prüfung (drei Perspektiven, Zusagen gegen Code), Korrektur, Sandra. Kein Push ohne Sandras Ja.
- Echtes mebis (Hochladen, Ton am iPhone im Rahmen, zweites Gerät, Paket ersetzen) → „Ganz am Ende der Entwicklung“.

### Umgesetzt AP 1 (Welle 15 F, 10.12.2026, Opus, Zweig `wt-15f-1`)
- **Gebaut** (aac9d04, Tests aus den Gegenproben 02933db): `src/zip.js` (`crc32`, `dosZeit`, `zipStored`: „stored“, UTF-8-Bit, lokale Köpfe + zentrales Verzeichnis, kein ZIP64), `src/scorm.js` (`findApi`, `start`, `kodiere`, `liesWert`, `packe`/`entpacke`, Sitzung mit `storage`, `speichereJetzt`, `beenden`, `verdrahte`), `src/mebis-paket.js` (`PAKET_DATEIEN`, `KENNUNGEN`, `manifestXml`, `paketIndexHtml`, `klasseWert`, `paketName`, `baueMebisPaket` mit übergebenem `holen` = fetch), `src/store.js` nur `useStorage(adapter)`, `sw.js` drei Dateien + Cache `notenheld-v0.2.0-22`. Keine neuen Texte für Lernende oder Lehrkräfte.
- **Schnittstelle für AP 3:** `const sitzung = await scorm.start({ win: window, boxIds: boxIds(PACKS), melde })` → `sitzung.status` (einer aus `STATUS`), `store.useStorage(sitzung.storage)` **vor** `store.load` (in `app.js` steht `ctx` mit `store.load` oben im Modul), `sitzung.verdrahte(window, document)` (visibilitychange hidden → schreiben, pagehide → schreiben + `Terminate`, pageshow `persisted` → `location.reload()`). `melde(art)`: `"fehler"` (Stand auch gepackt zu groß oder ohne `CompressionStream` → Status wird `fehler`, Leiste), `"commit"` (SetValue/Commit scheitert → Leiste „Speichern in mebis hat nicht geklappt …“; beim nächsten Speichern neuer Versuch). Für AP 2: `baueMebisPaket({ k, packs: PACKS })` → `{ name, bytes }`; Error bei jeder fehlenden Datei (→ Meldung „konnte nicht erstellt werden“).
- **Entscheidungen beim Bau (Startwerte, bitte in der Prüfung ansehen):**
  1. Dateiliste als Konstante `PAKET_DATEIEN` in `mebis-paket.js` (`sw.js` ist kein Modul); ein Test verlangt Gleichheit mit `PRECACHE` ohne `./`, gleiche Reihenfolge. Neue Dateien also an beiden Stellen eintragen – der Test meldet es.
  2. `data-klasse` = Teil des Lehrkraft-Links nach `#` (`klasse=7&zweig=mug&dran=…`, aus `klasse.buildLink`), `parseLink` liest ihn mit und ohne `#`. Ohne Einstellung `data-klasse=""`.
  3. Dateiname wörtlich nach Plan: `notenheld-mebis-jahrgang-7.zip`, `…-jahrgang-7-mug.zip`, bei abweichender Auswahl `notenheld-mebis-eigene-auswahl.zip` (ohne Jahrgang); „eigene Auswahl“ = kanonischer Link weicht von der Voreinstellung ab (Stufen oder Tonarten ≠ 4, wie `isPreset` der Lehrkraft-Seite). Ohne Einstellung `notenheld-mebis.zip` (im Plan nicht genannt).
  4. Manifest wie Testpaket 2 (`imscp_v1p1`, `adlcp_v1p3`), Titel „Notenheld“, jede Datei als `<file>`.
  5. Start: `cmi.exit`/`completion_status` werden direkt nach dem Lesen gesetzt und mit einem `Commit` gesichert (auch bei unlesbar/neuer, damit mebis den alten Stand behält); `Initialize` ≠ `"true"` → `fehler`, dann kein `Terminate`.
  6. Schreiben: roher Stand synchron (geht auch noch in pagehide), gepackter Stand über `CompressionStream` asynchron; ein älterer gepackter Lauf überschreibt keinen neueren. `getItem(KEY_V2)` liefert nach einem `setItem` den neuesten Wert.
- **Nachtrag 10.12.2026 (beide Entscheidungen oben):** `npm test` 1105 grün (scorm 26 Tests), `vergleich.mjs d740da8`: 592 Runden, kein Unterschied; Gegenproben neu über 97 Veränderungen (8 neue zu 403 und `persisted`), 96 rot, gleichwertig bleibt dieselbe eine.
- **Nachtrag 2, 10.12.2026 (103):** `npm test` 1106 grün (scorm 27 Tests), `vergleich.mjs d740da8`: 592 Runden, kein Unterschied; Gegenproben 101 (5 neue zu 103, eine davon erst grün → Test „nur genau "true"“), 100 rot, gleichwertig bleibt dieselbe eine.
- **Geprüft:** `npm test` 1103 grün (40 neue Tests: zip 7, scorm 24, mebis-paket 7, store 1, sw 1), alle 43 Testdateien einzeln mit `timeout 120` grün; `node docs/screens/vergleich.mjs d740da8`: 592 Runden, kein Unterschied; `python3 -m zipfile -t` im Test (ZIP und ganzes Paket aus den Dateien des Repos). Gegenproben: 89 Veränderungen am Quelltext in einer Kopie des Repos; 83 sofort rot, 5 grün → je ein Test (02933db), danach 88/89 rot; gleichwertig bleibt „`darfSchreiben` ohne `initialisiert`“ (ok/leer gibt es nur nach erfolgreichem `Initialize`).
- **Offen für AP 2–4 und den Kollegentest:**
  - **Entschieden 10.12.2026 (Koordinator, Startwert), gebaut:** `""` mit `GetLastError()` `"0"` **oder `"403"`** (nicht gesetzt, SCORM 2004 für ein nie geschriebenes `cmi.suspend_data`) gilt als `leer` (beschreibbar; `LEER_CODES` in `scorm.js`); jeder andere Fehlercode und 403 mit Inhalt → `fehler`. [OFFEN Kollegentest] Welchen Code das echte mebis beim ersten Start meldet (Testpaket 1 hat ihn nicht geprüft).
  - **Entschieden 10.12.2026 (Koordinator, Startwert), gebaut:** `pagehide` mit `persisted === true` → nur schreiben (SetValue + Commit), **kein** `Terminate`; `Terminate` nur bei `pagehide` ohne `persisted` (false oder fehlend). `pageshow` mit `persisted` → neu laden bleibt.
  - **Entschieden 10.12.2026 (Koordinator, Startwert), gebaut:** `Initialize` → `"false"` mit `GetLastError()` `"103"` („schon gestartet“, z. B. nach dem Neuladen, die API des Moodle-Rahmens läuft noch) zählt als gestartet; es geht normal mit `GetValue` weiter (`SCHON_GESTARTET` in `scorm.js`). Jede andere Antwort als genau `"true"` bzw. `"false"` mit 103 → `fehler`. [OFFEN Kollegentest] Wie sich das echte mebis nach dem Neuladen verhält.
  - Gepackter Stand (> 64.000 Zeichen) beim Schließen: das Packen ist asynchron und kann beim Entladen abbrechen; visibilitychange hidden kommt meist vorher. Betrifft nur sehr große Stände.
  - AP 4: `docs/ARCHITEKTUR.md` (neue Module, `useStorage`, Cache `-22`) – in AP 1 nicht bearbeitet (Datei gehört AP 4).

### Umgesetzt AP 2 (Welle 15 F, 10.12.2026, Opus, Zweig `wt-15f-2`)
- **Gebaut** (e3029f9): Karte „In mebis als Lernpaket“ auf „Für Lehrkräfte“ (`index.html`, unter „Jahrgang wieder entfernen“, vor „Zurück zur App“): Überschrift, Text, Knopf „Als mebis-Lernpaket herunterladen“ (sichtbar, Entscheidung 10.12.2026 Punkt 5), Meldung `#tMebisMsg` (aria-live), „So geht es: …“ – alle Texte wörtlich aus „Texte (freigegeben 09.12.2026)“ (aus dieser Datei herauskopiert, nicht abgetippt), als Konstanten `MEBIS_*` in `src/views/lehrkraft.js`. Leerer, versteckter Behälter `#mebisBar` in der unteren Leiste nach `#klasseBar` (`#mebisBarText` leer, Knopf `#mebisBarClose` „Schließen“ wie bei `#klasseBar`). CSS-Abschnitt „Lehrkräfte: mebis“ (`lk-mebis-msg`, `lk-mebis-ok` = `--ok`, `lk-mebis-nicht` = `--bad`), vor „Wiederholen nach Stoff“ (die Reihenfolge ab „Hören: Baukasten“ halten `test/css.test.js` und `test/packs/hoeren.test.js` fest).
- **Ablauf:** `mebisKlasse(form)` = dieselbe Einstellung wie Link und QR-Code (`klasseOf`, Kopie im Moment des Tippens) → `baueMebisPaket({ k, packs })` (AP 1) → `saveZip(bytes, name)`: wie `sicherung.saveFile` (`isMobile` importiert, `sicherung.js` unverändert), aber Typ `application/zip` – auf Handy/Tablet Teilen-Blatt, wenn es die Datei nimmt (Abbruch still), sonst Download über Blob + `<a download>`. `mebisLaden` → „Lernpaket erstellt: {Dateiname}“ bei teilen/download, still nach Abbruch, „Das Lernpaket konnte nicht erstellt werden. …“ bei jedem Fehler beim Bauen (fehlende Datei) oder Speichern und ohne Weg. `mebisKnopf`: Knopf während des Bauens `disabled` + `aria-busy`, ein zweites Tippen baut nicht noch einmal. Jede Änderung der Einstellung leert die Meldung. Kein Spielstand, kein `ctx.save` (Test „Die Seite setzt nichts“ bleibt grün).
- **Abweichungen/Startwerte:** (1) `saveFile` aus `sicherung.js` nicht direkt benutzt, weil es den Typ `application/json` fest setzt; `saveZip` ist eine Kopie mit `application/zip` (sicherung.js gehört AP 3 und blieb unberührt). (2) `#mebisBar` mit Textfeld und „Schließen“, weil `index.html` nicht zu AP 3 gehört; AP 3 setzt nur Text, `hidden` und den Klick. (3) Meldung „konnte nicht erstellt werden“ auch, wenn weder Teilen noch Download geht („keiner“, praktisch nie).
- **Zusage „Das Paket enthält die Einstellung oben“:** Test über die ganze Seite (Ersatz-DOM, echter Paketbauer, Dateien des Repos, Download über Blob aufgelöst): nach jeder Änderung (Jahrgang, MuG, Stufe je Paket, Tonarten, Voreinstellung, 30 zufällige Änderungen, Seite neu geöffnet) ist `data-klasse` der heruntergeladenen ZIP = Einstellung aus `#tLink`, `klasseText` = `#tWhat`, Dateiname = `paketName` derselben Einstellung.
- **Geprüft:** `npm test` 1115 grün (12 neue Tests in `test/views/lehrkraft.test.js`, nur angehängt; Zeilen 110–123 unverändert grün), alle 43 Testdateien einzeln mit `timeout 120` grün; `node docs/screens/vergleich.mjs d740da8`: 592 Runden, kein Unterschied. Gegenproben in einer Kopie des Repos: 49 Veränderungen an `lehrkraft.js`, `index.html`, `style.css` (Einstellung, Typ, Teilen/Abbruch/Download, Freigabe der Adresse, Meldungen, Sperre, Doppelklick, Verdrahtung, Texte, sichtbar, Leiste, Tokens) – 49/49 rot. Browser (Chromium, 320 hell/dunkel, 420): Karte angesehen, Download `notenheld-mebis-jahrgang-5.zip` mit `data-klasse="klasse=5"`, nach Jahrgang 7 + MuG `…-jahrgang-7-mug.zip` mit `klasse=7&amp;zweig=mug`, `python3 -m zipfile -t` ok, fehlende Datei (404) → rote Meldung, Knopf frei, 0 Konsolenfehler, keine Überbreite. `ueberlauf.mjs` (zwei Läufe `BREITEN=320` und `BREITEN=420`): 320 px 0 Treffer (0 Überlappung), 0 Konsolenfehler; 420 px 0 Treffer (0 Überlappung), 0 Konsolenfehler.
- **Für AP 3:** `#mebisBar`/`#mebisBarText`/`#mebisBarClose` füllen und verdrahten (wie `#klasseBar`). Im mebis-Modus ist „Für Lehrkräfte“ versteckt (Plan); die Karte selbst prüft den Modus nicht.
- **Für AP 4 / Kollegentest:** [OFFEN Kollegentest] Auf iPhone/iPad läuft das Bauen (gut 60 `fetch`) vor `navigator.share`; ist die Nutzer-Geste dann abgelaufen, wirft Safari `NotAllowedError` und `saveZip` lädt herunter (Download statt Teilen-Blatt) – am echten Gerät ansehen. `mebis.mjs` kann den Knopf über das `download`-Ereignis von Playwright nutzen (so im Blick-Skript dieser Prüfung). Der Satz der Seite „Nichts verlässt das Gerät.“ bleibt wahr (die ZIP speichert die Lehrkraft selbst) – in der unabhängigen Prüfung mit ansehen.

### Umgesetzt AP 3 (Welle 15 F, 10.12.2026, Opus, Zweig `wt-15f-3`)
- **Gebaut** (29eb67c): `src/app.js` – `MEBIS` nur aus `<html data-modus="mebis">` (nie aus einer gefundenen API); `const sitzung = MEBIS ? await scorm.start({ win: window, boxIds: boxIds(PACKS), melde: mebisLeiste }) : undefined` (Top-Level-await), `store.useStorage(sitzung.storage)` vor `store.load` (`ctx.save` wörtlich gleich), `sitzung.verdrahte(window, document)`; kein Service Worker; Link „Für Lehrkräfte“ (sein `<p>`) versteckt; Leiste `#mebisBar` je Status (ohne-api/fehler, unlesbar, neuer) und bei `melde("fehler"|"commit")`, „Schließen“ wie `#klasseBar`; Jahrgang aus `data-klasse` über `parseLink` → gültig und anders als `state.klasse` → `askKlasse(k, false)` (Texte unverändert, ohne `clearHash`), ungültig oder `keine` → nichts. `src/views/stats.js` – `ctx.mebis = { sitzung, klasse }` (sonst `null`); `persistAfterRound`/`persistOnBackup` im mebis-Modus `false` (kein `persist()`); kein Home-Tipp; Karte mit mebis-Text nur bei ok/leer; Dialogzeilen „In mebis: …“/„Dein Fortschritt in mebis wird …“ (nur bei ok/leer; `backupPick(…, inMebis)`); Jahrgangszeile „… (aus dem Lernpaket deiner Lehrkraft)“. `src/sicherung.js` – nur zusätzlich `DLG_ERSETZT_MEBIS`, `dlgMebis`. Alle Texte per Skript aus „Texte (freigegeben 09.12.2026)“ kopiert; die Tests lesen sie ebenfalls aus dieser Datei.
- **Startwerte beim Bau (bitte in der Prüfung ansehen):**
  1. Karte „Fortschritt sichern“ im mebis-Modus bei ohne-api/fehler/unlesbar/neuer: **ohne Text** (`#sSichernText` versteckt; Titel und Knöpfe bleiben) – der Satz der Web-Version („nur auf diesem Gerät im Browser“) stimmte dort nicht, ein neuer Text ist nicht freigegeben; die Leiste sagt, was los ist. Wechselt der Status während der Seite auf „fehler“ (Stand zu groß), gilt das ab dem nächsten Öffnen der Statistik.
  2. Dialog „Sicherung laden?“ im mebis-Modus bei diesen Status: die Zeilen der Web-Version („Auf diesem Gerät: …“, „Dein Fortschritt auf diesem Gerät wird …“) – „in mebis … ersetzt“ wäre falsch (es wird nichts nach mebis geschrieben).
  3. Jahrgangszeile „aus dem Lernpaket“ nur, wenn `state.klasse` gleich der Einstellung des Pakets ist (`sameKlasse`); sonst (z. B. „Nicht übernehmen“ und ein Jahrgang aus einer geladenen Sicherung) die Zeile der Web-Version.
  4. Leistentexte als reiner Text (ohne `<b>` wie bei `#klasseBar`); `MEBIS_LEISTE` ist aus `app.js` exportiert (für den Test).
  5. `#lehrkraft` in der Adresse öffnet die Seite im mebis-Modus weiter (nur der Link ist versteckt); ein Jahrgangs-Link in der Adresse wirkt wie bisher (Frage vom Paket zuerst, der Link danach).
- **Benannte Ausnahme:** `test/views/stats.test.js:706-709` unverändert grün (nicht geändert).
- **Geprüft:** `npm test` 1136 grün (18 neue: `test/mebis-modus.test.js` 11 – die ganze App im Ersatz-DOM mit Ersatz-Moodle-API, Web-Modus unverändert auch mit vorhandener API; `test/views/stats.test.js` 6 und `test/sicherung.test.js` 1, nur angehängt), alle 44 Testdateien einzeln mit `timeout 120` grün; `node docs/screens/vergleich.mjs d740da8`: 592 Runden, kein Unterschied. Gegenproben in einer Kopie des Repos: 58 Veränderungen an `app.js`, `stats.js`, `sicherung.js` (MEBIS aus der API, useStorage fehlt/zu spät/null, localStorage bei unlesbar, Service Worker, verdrahte, Leiste je Status/Text/Schließen/melde, Link, Jahrgang aus dem Paket, clearHash, persist, Home-Tipp, Karte je Status, Dialogzeilen, Jahrgangszeile, Texte) – 56 rot, 2 gleichwertig grün („paketKlasse auch ohne Marke“: wirkt nur in `if (sitzung)`; „Dialogzeile auch im Web setzen“: gleicher Text). Browser (Chromium): Paket über „Für Lehrkräfte“ gebaut (`notenheld-mebis-jahrgang-5.zip`, `zipfile -t` ok), entpackt, im Ersatz-Moodle-Rahmen (`API_1484_11` im Speicher, Grenze 64.000): Frage Jahrgang 5 → Übernehmen, Runde gespielt (XP 160), Statistik mit mebis-Text und „Jahrgang 5 (aus dem Lernpaket deiner Lehrkraft)“, Rahmen neu geladen → XP 160 zurück, `cmi.exit` = suspend, `cmi.suspend_data` im Sicherungsformat (1223 Zeichen), Terminate, nur die drei Elemente, `localStorage` leer (Rahmen und Ursprung), kein Service Worker, 0 Konsolenfehler; Leiste bei unlesbar/neuer/ohne API bei 320 px sichtbar, ohne Überbreite, nichts geschrieben, Karte ohne Text. `ueberlauf.mjs` (zwei Läufe `BREITEN=320` und `BREITEN=420`): 320 px 0 Treffer (0 Überlappung), 0 Konsolenfehler; 420 px 0 Treffer (0 Überlappung), 0 Konsolenfehler.
- **Für AP 4:** Das einmalige Prüfskript (Rahmen `rahmen.html`, `lauf.mjs`, `leiste.mjs`) lag im Scratch-Ordner dieser Sitzung; `docs/screens/mebis.mjs` kann den Ablauf übernehmen (Download über `waitForEvent("download")`, `python3 -m zipfile -e`, zweiter Server für Rahmen + `paket/`, Neuladen des iframes). Der Ersatz-Rahmen setzt nach `Terminate` wieder auf „nicht gestartet“ (neues `Initialize` → `"true"`); den 103-Weg prüft nur `test/scorm.test.js`. `docs/ARCHITEKTUR.md`: Top-Level-await in `app.js`, `ctx.mebis`, `MEBIS_LEISTE`. Bei „neuer“/„unlesbar“ fragt das Paket trotzdem nach dem Jahrgang (gilt nur im Speicher) – in der Prüfung ansehen.

### Umgesetzt AP 4 (Welle 15 F, 10.12.2026, Opus, Zweig `wt-15f-4`)
- **Gebaut** (b8cafd7 Skripte, Doku im Commit dieses Eintrags): `docs/screens/mebis.mjs` – je Motor (`ENGINE`, Voreinstellung `chromium,webkit,firefox`; Entscheidung 10.12.2026 Punkt 16; ein fehlender Motor heißt „nicht installiert“ und zählt nicht als Fehler): Seite „Für Lehrkräfte“ mit Jahrgang 6 + MuG (data-klasse mit „&“) → Download-Ereignis, Name = `paketName`, Meldung = `MEBIS_ERSTELLT` → `python3 -m zipfile -t` → entpacken, Dateien = `imsmanifest.xml` + `PAKET_DATEIEN`, Marke und `data-klasse` → Ersatz-Moodle-Rahmen (`API_1484_11` im Speicher, 64.000 mit 406, 403 für nie gesetzt, 103 bei zweitem Initialize, Aufzeichnung) → erster Start (Frage mit `klasseText`, Übernehmen, Runde, Statistik mit mebis-Text und Jahrgangszeile, iframe neu laden: Stand zurück, `cmi.exit` suspend, `completion_status` incomplete, Terminate, nur die drei Elemente, Wert in Node über `liesWert` gelesen) → „zweites Gerät“ (neuer Kontext mit den Daten) bei 320 und 420 px ohne Überlauf (Startseite, Startkarte, Aufgabe, Lernen, Statistik; Selbsttest der Prüfung) → großer Stand (Sicherungstext > 64.000) als `z1:` gelesen, Runde, nach der Entprellung wieder `z1:` geschrieben, Rundweg → manipulierte `cmi.suspend_data` (unlesbar, `z1:` kaputt, neuere Version) und ohne Rahmen: Leiste mit dem Text aus `MEBIS_LEISTE` (im Paket gelesen), 320 px ohne Überlauf, Runde, Karte ohne Text, Neuladen → nichts geschrieben, Wert unverändert, `cmi.exit` gesetzt, Terminate. In jedem Kontext `localStorage` leer (Rahmen und Paket), kein Service Worker, 0 Konsolenfehler. `test/screens.test.js`: `SCRIPTS` + `mebis.mjs` und ein angehängter Test (ohne `SEED_STATE`/`CUR`/`answerQuestion`/`playRound`/`KEY`, kein `localStorage.setItem/getItem`, drei Motoren, Erwartungen aus dem Code). `docs/screens/pruefung.mjs`: Szene „mebis“ am Ende (zehn Bilder je Ordner). Doku: `docs/ARCHITEKTUR.md` (Module zip/scorm/mebis-paket, `store.useStorage`, Top-Level-await in `app.js`, `ctx.mebis`, `MEBIS_LEISTE`/`LEISTE_ART`, Statusliste, Adapter, Schreiben, Cache `-22`, kein Service Worker im Paket, Skripte), `docs/KONZEPT.md` (Abschnitt „In mebis als Lernpaket“), `README.md` (Für Lehrkräfte, Welle 15 F, Module, Speicher, `mebis.mjs`, `PAKET_DATEIEN`), `CLAUDE.md` nur „Stand“. Lehrkraft-Anleitung (Entwurf, Sie-Form, Schritte wörtlich aus `MEBIS_SO`, Hinweis Vorschau-Modus, Punkte des Kollegentests): `~/Documents/Sandra-Cowork/PROJECTS/notenheld/mebis-test/ANLEITUNG-Lernpaket-fuer-Lehrkraefte.md`. Cache-Name in `sw.js` unverändert (Umnummerierung beim Rebase).
- **Abweichungen/Startwerte (bitte in der Prüfung ansehen):**
  1. Rahmen und Paket liefert ein kleiner Node-Server im Skript (ein Ursprung, Port frei gewählt), kein zweiter `python3 -m http.server`; `rahmen.html` schreibt das Skript in einen Ordner unter `tmpdir()` (mit `KEEP=1` bleibt er).
  2. Ohne `localStorage` kennt das Skript die Stufe einer normalen Runde nicht über `CUR`: `CUR_MEBIS` nimmt `q.from` oder die eine Stufe aus `PACKS`, deren Titel und Nummer in der Kopfzeile der Übung stehen (sonst Fehler „passt zu n Stufen“). Geantwortet wird mit `PICK`, weiter mit `goOn` aus `spiel.mjs`. Hörstufen spielt das Skript nicht (Abbruch mit Meldung, falls eine käme).
  3. Überlauf im Rahmen: eigene einfache Prüfung (Breite der Seite und jedes sichtbare Element außerhalb waagrecht scrollender/abschneidender Behälter und außerhalb von SVG), nicht `ueberlauf.mjs`; Selbsttest mit einem 2000 px breiten Element je Breite.
  4. Der gepackte Stand wird nach der Entprellung (10 s) geprüft, nicht beim Entladen (AP 1: Packen kann beim Entladen abbrechen; im iframe-Neuladen kommt kein `visibilitychange`).
  5. `pruefung.mjs` fotografiert den mebis-Modus ohne Rahmen: `index.html` per `route` durch `paketIndexHtml`, Ersatz-API im Fenster selbst (`findApi` prüft zuerst das Fenster); Leiste „Speichern hat nicht geklappt“ über eine API mit scheiterndem Commit nach „Sicherung laden“ → „Laden“ (Entprellung abgewartet). Neue Option `page(…, { mebis, ignore })` – ohne sie unverändert.
  6. Die Anleitung nennt „Sicherung speichern“ in der Statistik (Stand dieses Zweigs; Welle 15 G zieht die Karte in den Reiter „Sichern“ – dann Anleitung anpassen).
- **Geprüft** (Stand 7874c26, alle Läufe nacheinander): `npm test` 1137 grün (1 neuer Test in `test/screens.test.js`), alle 44 Testdateien einzeln mit `timeout 120` grün; `node docs/screens/vergleich.mjs d740da8`: 592 Runden, kein Unterschied. `ueberlauf.mjs` (zwei Läufe `BREITEN=320` und `BREITEN=420`): 320 px 0 Treffer (0 Überlappung), 0 Konsolenfehler; 420 px 0 Treffer (0 Überlappung), 0 Konsolenfehler. `mebis.mjs` (alle drei Motoren, 356 s): Chromium 159.0.8154.6 99 ok / 0 Fehler, WebKit 27.2 99 ok / 0 Fehler, Gecko (Firefox 159.0) 99 ok / 0 Fehler. Gegenprobe in einer Kopie des Repos (`useStorage` in `app.js` abgeschaltet): `mebis.mjs` meldet 4 Fehler (u. a. „localStorage leer (Rahmen 1, Paket 1)“, Stand auf dem zweiten Gerät XP 0). `pruefung.mjs` (`OUT=/tmp/notenheld-pruefung-15f/`): 1224 Bilder (612 Ansichten × 2, davon 10 neue der Szene „mebis“) und 469 Teilbilder, keine Fehler beim Erzeugen.
- **Für die unabhängige Prüfung:** Zusagen in KONZEPT/README/Anleitung („im Speicher des Browsers legt das Paket den Fortschritt nicht ab“, „gibt keine Bewertung“, „bleibt, wie er ist“) gegen `scorm.js`/`app.js`; bei „unlesbar“/„neuer“ fragt das Paket trotzdem nach dem Jahrgang (AP 3); [OFFEN Kollegentest] Fehlercode beim ersten Start (0/403), 103 nach dem Neuladen, Teilen-Blatt nach gut 60 `fetch` am iPhone.

### Geprüft Welle 15 F (Fable, 10.12.2026, Kopf 3c8414d)
- Bericht `~/Documents/Sandra-Cowork/PROJECTS/notenheld/pruefung-3-perspektiven/2026-12-10_Welle15F_Pruefung.md`: A0 B1 C9; 1160 Tests, vergleich f7f8060 0, ueberlauf 320/420 0/0, mebis.mjs Chromium/WebKit/Firefox je 99/0, Gegenproben 44/44.
- B1 behoben (Koordinator, nur Doku): mebis legt für jedes Lernpaket eine Bewertungsspalte an und trägt 0 von 100 ein (Moodle `mod/scorm/lib.php`, `locallib.php`). Hinweis in README und `mebis-test/ANLEITUNG-Lernpaket-fuer-Lehrkraefte.md` (Abschnitt 2 Punkt 4, Kollegentest Punkt 6).
- **Texte – Entwurf, nach Rückkehr von Sandra prüfen:** Satz auf der Karte „In mebis als Lernpaket“ nach „Notenheld gibt keine Bewertung an mebis.“: „mebis zeigt trotzdem eine Bewertungsspalte mit 0 – bitte verbergen Sie sie in den Bewertungen.“ – wird in Welle 15 G eingebaut (Entwürfe dürfen nach Prüfung live, Entscheidung 10.12., Punkt 3). [OFFEN Kollegentest]: Verhalten im echten mebis, genauer Wortlaut der Menüs.
- C1–C9 später (C3 Kartentext in Fehlerzuständen und C1 Initialize-Antwort mit Welle 15 G prüfen).

### Nachtrag 15 G (Koordinator, 10.12.2026, mit Sandras Ja)
- main ae17ffc (15 F live) eingemischt; Entwurfssatz auf der Karte „In mebis als Lernpaket“: „mebis zeigt trotzdem eine Bewertungsspalte mit 0 – bitte verbergen Sie sie in den Bewertungen.“ (lehrkraft.js, index.html, Test, Texte-Zeile oben); C1 `scorm.js`: nur genau "true" oder "false" + 103 zählt als gestartet, Test mit 103 bei anderen Antworten.
- **Offen für die Prüfung:** Gegenprobe zu C1 (alte Bedingung zurück) bleibt grün – der neue Test unterscheidet nicht (vermutlich scheitert der Ersatz-Moodle danach sowieso). Test schärfen, bevor gepusht wird.
- Sandra (Knopf): Zurücksetzen, Jahrgangszeile und Link „Für Lehrkräfte“ bleiben in der Statistik.
- 1171 Tests grün nach den Änderungen (nachgemessen); Browser-Läufe nach dem Nachtrag noch nicht wiederholt.

## Entscheidungen Sandra 10.12.2026 (vor zwei Wochen Arbeit ohne Sandra, per Knöpfe)

Gilt für die Zeit, in der Claude ohne Sandra arbeitet (ab 10.12.2026, etwa zwei Wochen). Den Auftrag dafür richtet Sandra selbst ein.

**Arbeitsweise**
1. Prüfer: **Fable**; ist Fable im Limit, prüft ein **unabhängiger Opus-Agent** (nicht warten). Pläne ebenso.
2. Push auf `main`: **erlaubt nach der unabhängigen Prüfung**, wenn sie push-bereit meldet (A0 B0) und alle Tests grün sind (`npm test`, jede Datei einzeln, `vergleich.mjs`, Browser-Läufe).
3. Neue App-Texte: **bauen mit Entwurf**; Entwurfstexte dürfen **mit live gehen**, wenn die Prüfung sie aus drei Perspektiven für gut befindet. Alle Entwurfstexte gesammelt im PLAN der Welle (Abschnitt „Texte – Entwurf, nach Rückkehr von Sandra prüfen“), Sandra prüft sie danach.
4. Regeln für `CLAUDE.md` aus Rückblicken: **nur vorschlagen** (LESSONS.md); C1-Regel aus 15 D bleibt offen bis zu Sandras Ja.

**Welle 15 F**
5. Knopf „Als mebis-Lernpaket herunterladen“ bis zum Kollegentest **sichtbar**.

**Reihenfolge nach 15 F** (je Welle: Plan, Planprüfung, Bau, Prüfung, Push nach Punkt 2)
6. Welle „Ganz- und Halbtonschritte vor Intervalle 3“ (siehe Welle 12/13, Punkt 1; Feinplan entscheidet Stufen-IDs und Umstellung alter Stände).
7. Welle 15 E Lehrkraft-Link für „Wiederholen nach Stoff“: die Auswahl der Lehrkraft ist ein **Vorschlag** (vorausgewählt, die Schülerin kann ändern und mit einem Knopf zurückholen).
8. Welle „Kadenz + Akkordsymbole“ (LehrplanPLUS Mu 7): **I–IV–V–I in Dur, alle Akkorde in Grundstellung**, Tonarten nach der Auswahl der Lehrkraft; Moll-Akkordsymbole **„Am“** (Großbuchstabe + m).
9. Welle „Hören 2“: **Intervalle zusammenklingend**, **Auflösung des Dominantseptakkords** (Leitton aufwärts, Septime abwärts), **Kadenz hören** (I–IV–V–I). Nicht: Intervalle abwärts.

**Inhalt**
10. Dreiklänge Stufe 13: Leitton-Regel kommt als **zweite Hilfe zum Aufklappen** („Die Terz des Dominantseptakkords ist der Leitton – einen Halbton darüber liegt der Grundton der Tonart“); die Quinten-Regel bleibt der Weg.
11. Lerntafel Notennamen: Satz „B für H“ **mit Begründung** (im englischen Sprachraum heißt unser H „B“, unser B heißt dort „B flat“) – Wortlaut als Entwurf nach Punkt 3.
12. „Stufe“ bleibt (kein „Level“/„Übung“).
13. Liedanfänge als Merkhilfe für Intervalle: **Claude stellt eine Liste zusammen** (bekannte Lieder, die die meisten kennen; Intervall und Richtung aus belegten Noten, Gemeinfreiheit von Melodie und Text geprüft, Quellen in `02_QUELLEN.md`, nichts aus dem Gedächtnis notiert); **Schülerinnen und Schüler dürfen eigene Beispiele hinzufügen** (neues Spielstand-Feld → Form im Feinplan, STAND_FELDER/FELD_OK/SICHERUNG_FORMAT). Eigene Welle, nach Punkt 9 oder dort mit eingeplant.
14. Android-Hörprobe (A2): **später, wird nachgeholt** (die App soll auch auf Android funktionieren); bis dahin bleiben die Ton-Konstanten.

15. **Ziel (Sandra 10.12.2026): die App in diesen zwei Wochen möglichst komplett fertig bauen** – alle Wellen oben nacheinander; danach bleibt nur der Kollegentest in mebis („Ganz am Ende der Entwicklung“) und die Android-Hörprobe.

16. **Nach dem iPhone-Test (10.12.2026), Korrektur auf Zweig `korrektur-iphone` ab `main`:** Achtel-/Sechzehntel-Fähnchen als Bravura-Pfad (auf dem iPhone unsichtbar), Ton nach App-Wechsel/Sperre wieder wecken, Merkwort nicht mehr in der Beschriftung der Notenzeile („5. Linie → F“), „Erst anschauen“ → „Theorie lernen“, Grundschlag in Notenwerte etwa ×1,4 lauter; Achtel ↔ ½ Schlag: Frage „(1 Schlag = 1 Viertelnote = 2 Achtelnoten)“ und Rückmeldung „Zwei Achtel füllen einen Schlag.“ / „Vier Sechzehntel füllen einen Schlag.“ (Sandra, Knöpfe). Browser-Prüfung künftig in Chromium, WebKit und Gecko.
17. Liedanfänge (Punkt 13): nur gemeinfreie Lieder mit belegten Noten (`~/Documents/Sandra-Cowork/PROJECTS/notenheld/2026-12-10_Liedanfaenge-Intervalle.md`, 37 geprüft); Intervalle ohne passendes Lied bleiben leer (dort nur eigene Beispiele der Schüler); nicht gemeinfreie Lieder werden auch nicht als Titel genannt (Startwert Koordinator, Rechtsfrage vermieden).

18. **Reiter „Sichern“ (Sandra 10.12.2026, Knöpfe):** neuer sechster Reiter unten nach „Statistik“, Name **„Sichern“**; die Karte „Fortschritt sichern“ (mit Home-Bildschirm-Tipp und, in mebis, den mebis-Texten) zieht **ganz** dorthin, nicht mehr in der Statistik. Gebaut als kleine Welle 15 G nach 15 F (gleiche Dateien wie 15 F AP 3), vor Welle 16; 320 px mit sechs Reitern messen, in drei Motoren.
19. iPhone-Test Sicherung (Sandra 10.12.2026): S2–S6 ok (Speichern über Teilen-Blatt in „Dateien“, Laden, Home-Bildschirm-App startet leer, Laden dort, bleibt nach Schließen); S7: andere Dateien sind im Auswahlfenster ausgegraut (gut); S1: Tipp steht in der Statistik (Testliste hatte „Startseite“, Fehler der Liste). Hörprobe H8 lauter, H9 ok, H10 klingt im Stummmodus (ok), H11 Fehler → Korrektur iPhone; H13 nicht getestet.

20. **`CLAUDE.md`, Abschnitt „Stand“ (Sandra 10.12.2026):** darf der Koordinator nach jeder Welle bzw. Korrektur selbst nachziehen (nur Sachstand: Zweig, Commit, Cache, Tests, Wortlaute); Regeln in `CLAUDE.md` bleiben nur Vorschläge (Punkt 4). Korrektur iPhone: Nächste Aufgabe wartet nur, wenn der Achtel-/Sechzehntel-Satz dasteht; Merkwort in der Vorführung und nach falscher Antwort bleibt (Sandra, Knöpfe).

**Von Sandra noch zu testen** (erledigt 10.12.2026 bis auf H13 AirPods; Liste `~/Documents/Sandra-Cowork/PROJECTS/notenheld/2026-12-10_Testliste-iPhone.md`): Hörprobe H8–H11, H13; Sicherung am iPhone S1–S7. Ergebnisse kommen in diesen Abschnitt.

### Korrektur iPhone (10.12.2026, Opus, Zweig `korrektur-iphone`)

Anlass: Sandras Test der Live-App (`main` d740da8) auf dem iPhone am 10.12.2026. Fünf Punkte, je ein Commit.

- **K1 Fähnchen fehlen in Safari** (Notenwerte: Achtelnote mit Hals, ohne Fähnchen). Ursache: `GLYPHS.flags` zeichnete
  U+1D16E/U+1D16F (COMBINING FLAG-1/-2, Unicode-Kategorie Mc) als eigenes `<text>`; Chromium und Firefox zeichnen sie,
  WebKit/CoreText nicht (Playwright-WebKit: 0 Pixel, `getBBox` 0 × 0). Lösung (865d5d7): `flagSvg` mit den Umrissen
  flag8thUp/flag8thDown/flag16thUp/flag16thDown (U+E240–E243) aus Bravura 1.482 (`FLAG_OUTLINES`, mit fontTools
  ausgelesen wie `BASS_CLEF_PATH`, Quelle und SHA-256 in THIRD_PARTY.md), in der Box der alten Glyphe (`FLAG_BOX`:
  Achtel 13,15 × 36, Sechzehntel 13,73 × 39,26; in Chromium gemessen, mit fontTools nachgerechnet). Hals nach unten
  jetzt mit der eigenen Form von Bravura statt der gespiegelten Glyphe. Sonst kein kombinierendes Zeichen in einem
  `<text>` (durchsucht: Quelltext, alle gezeichneten SVGs). Tests `test/glyphen.test.js` (kein Zeichen der Kategorie
  M in Notensatz, allen Aufgaben, Vorführungen, Lerntafeln, `index.html`) und `staff.test.js` (Box je Fall). Beweis
  `docs/screens/motoren-glyphen.mjs` (Chromium, WebKit, Firefox, alt gegen neu).
- **K2 Merkwort in der Beschriftung** (Noten lesen, Linien/Zwischenräume): „5. Linie · „Fleiß“ → F“, „1. Linie · „Es“ →
  E“ – „Es“ sieht aus wie der Notenname Es. **Sandra entschieden 10.12.2026:** neu „5. Linie → F“, der Merkspruch nur in
  den Hilfen. Umgesetzt (266a86e) in den Lage-Stufen 1, 2, 6, 7 (beide Schlüssel); `merkPfeil` und `WORT_MAX` entfallen.
  Unverändert: Ergebnis der Vorführung „So liest du eine Note“ (Chip „„Es“ → E“ direkt unter dem Spruch, auch als
  Lerntafel), die Rückmeldung bei falscher Antwort (ganzer Spruch, Wort markiert), Merkleiste – **entschieden (Sandra
  10.12.2026): beide bleiben so.**
- **K3 Knopf „Erst anschauen“** → **„Theorie lernen“** (Sandra entschieden 10.12.2026; 6e9f923). Nur `#homeLearn` in der
  Karte „Heute“; Test: „Erst anschauen“ in keinem UI-Text. Frühere PLAN-Einträge bleiben als Geschichte.
- **K4 Ton nach App-Wechsel oder Sperren stumm** bis zum Neuladen (zweimal). Ursache: `audio.js` setzte nur bei
  `state === "suspended"` fort, iOS meldet `"interrupted"`. Lösung (941e355): `wake()` setzt jeden nicht laufenden,
  nicht geschlossenen Kontext fort (jeder Ton, `visibilitychange` → sichtbar, `pageshow`); `revive()` aus einer Geste
  (`touchend`, `click`, `keydown` in der Capture-Phase, `unlock`) ersetzt einen geschlossenen, verbrauchten (resume
  abgelehnt, geworfen, danach nicht laufend) oder nach `RESUME_WAIT_MS` = 300 ms hängenden Kontext. Tests
  `test/audio-wach.test.js` mit Ersatz-AudioContext. Am iPhone noch zu prüfen.
- **K5 Grundschlag nach der Antwort** (Notenwerte 8–10) „ein bisschen lauter“: `PULSE_PLAY_VOL` = 0,168 für die
  unbetonten Klicks (vorher `CLICK_VOL` 0,12; × 1,4 ≈ +2,9 dB); Schlag 1 bleibt 0,2 (× 1,4 wäre lauter als der betonte
  Vorzählerklick); Hören unverändert (19ef7c0).
- **K6 „Achtel“ und „½ Schlag“ verwechselt** (Notenwerte, Fragen nach der Dauer). **Entscheidung Sandra 10.12.2026:**
  (a) Klammer der Frage „(1 Schlag = 1 Viertelnote = 2 Achtelnoten)“ überall, wo sie steht (`BEAT_UNIT`: Frage der
  Stufen 4, 5, 6, 7, 10 und der Runden „Wiederholen“/„Grundlagen wiederholen“, Hinweis der Stufen 1–3 `BEAT_NOTE`, erstes
  Bild der Vorführung „So bestimmst du die Dauer“; dazu Hilfetext `HELP_TEXT_BEATS` und Lerntafel „So bestimmst du die
  Dauer“); (b) nach jeder Antwort auf eine Frage nach der Dauer bei Achteln „Zwei Achtel füllen einen Schlag.“, bei
  Sechzehnteln „Vier Sechzehntel füllen einen Schlag.“ (Note und Pause, richtig, daneben und Teilerfolg; gebildet aus
  `beats` und `valueName` in `bridgeOf`). Startwerte des Umsetzers: auch die punktierte Achtel bekommt den Satz (die
  Rechnung beginnt bei „Achtelnote = ½ Schlag“); umbrechen darf die Klammer bei 320 px vor dem zweiten „=“.
  Folge über die Regel `AUTO_OK_MAX` = 45: Notenwerte 5, 7, 10 warteten zunächst nach jeder richtigen Antwort.
  **Entschieden (Sandra 10.12.2026, „Nur bei Achtel warten“):** gewartet wird nach „richtig“ nur, wenn der Satz dasteht
  (Achtel, Sechzehntel, punktierte Achtel; `q.waitOk = true`, enge Ausnahme in `engine.waitsAfter(level, ok, text, q)`;
  diese Aufgaben zählen in `okTextsMax` nicht mit). Alle anderen Aufgaben laufen weiter wie vor d740da8; Stufe 10 hat
  wieder `autoNext: true`.
- Cache `notenheld-v0.2.0-22`.
- `CLAUDE.md` („Wünsche vom 25.11.2026“ W1 nennt den alten Wortlaut der Klammer) nicht geändert: Änderungen an CLAUDE.md
  nur durch Sandra bzw. den Koordinator.

##### Umgesetzt Korrektur iPhone (Commits 266a86e, 6e9f923, 941e355, 19ef7c0, 865d5d7, bef1a1a, 59a3d81, e0552cd)
- Tests 1063 → 1086, alle grün (`npm test`, dazu jede der 42 Testdateien einzeln mit `timeout 120`). Ein Lauf neben
  zwei Browser-Läufen hatte einen roten Test, nicht wiederholbar (drei weitere Läufe grün); vermutete Ursache: zwei Tests
  in `audio-wach.test.js` hingen an der echten Uhr (`RESUME_WAIT_MS`), seitdem mit angehaltener Uhr (e0552cd).
- `vergleich.mjs d740da8`: 592 Runden, 112 mit Unterschieden (noten 32, notenwerte 72, hoeren 8). Nach Abzug der
  Fähnchen (80 Runden: Notenwerte 1, 3–10 und Hören 4 zeigen Achtel/Sechzehntel), der Beschriftung (32: Noten lesen 1, 2,
  6, 7) und der Texte aus K6 blieben zuerst 17 Runden („Nächste Aufgabe“ nach jeder richtigen Antwort in Notenwerte 5,
  7, 10). Nach „Nur bei Achtel warten“ (Stand mit `q.waitOk`): 9 Runden (Notenwerte 5: 4, 7: 5), nur das Feld „Nächste
  Aufgabe“; an allen 22 Stellen, an denen es nach „richtig“ neu dasteht, trägt die Rückmeldung „… füllen einen Schlag.“
  Sonst kein Unterschied in der Logik. Gegenproben zu `q.waitOk`: 8/8 rot.
- Gegenproben (Kopie im Scratch-Ordner, Skript `gegenproben.mjs`): 52 Veränderungen; erster Lauf 50 rot, 2 grün:
  „kombinierendes Zeichen in `GLYPHS.rests[1]`“ (die ganze Pause ist ein Rechteck, das Zeichen wird nie gezeichnet) →
  neuer Test über die Zeichentabelle (59a3d81), jetzt rot; „lauter auch vor der Antwort“ (K5) ist gleichwertig: vor der
  Antwort klingt in Aufgaben ohne Hörklang kein Grundschlag, nicht zu fassen. Damit 51/52 rot, 1 gleichwertig.
- Fähnchen in drei Motoren (`docs/screens/motoren-glyphen.mjs`, Playwright 1.65.2: Chromium 159, WebKit 27.2, Firefox
  159): alt in WebKit 0 Pixel bei allen vier Fällen (Achtel und Sechzehntel, Hals oben und unten), in Chromium und
  Firefox gezeichnet; neu in allen drei Motoren gezeichnet, Box höchstens 0,12 Einheiten von `FLAG_BOX`.
- Bilder bei 320 px in Chromium und WebKit angesehen: Notenwerte 5 (Achtel, richtig: „Richtig! Achtelnote = ½ Schlag.
  Zwei Achtel füllen einen Schlag.“), Notenwerte 4 (Sechzehntelpause, daneben), Notenwerte 1 (Achtel), Noten lesen 1
  („5. Linie → F“) und 7 („2. Zwischenraum → C“); die Frage „(1 Schlag = 1 Viertelnote“ / „= 2 Achtelnoten)“ bricht vor
  dem zweiten „=“ um.
- `ueberlauf.mjs` (Stand bef1a1a, Server im Arbeitsbaum): `BREITEN=320` 0 Treffer, 0 Überlappungen, 0 Konsolenfehler;
  `BREITEN=420` ebenso; Hörprobe je Lauf 51 Klänge vor und 59 nach der Antwort (23 mit Grundschlag) wie `hearEvents`.
- Nach „Nur bei Achtel warten“ (55e0ad5) und den neuen README-Bildern (6b7c220): 1086 Tests grün (auch je Datei mit
  `timeout 120`), `ueberlauf.mjs` 320 und 420 px je 0 Treffer, 0 Konsolenfehler.

### Welle 15 G: Reiter „Sichern“ (10.12.2026)

Auftrag: PLAN „Entscheidungen Sandra 10.12.2026“, Punkt 18 (Reiter „Sichern“), dazu C1 aus der Prüfung der Korrektur
iPhone (punktierte Achtel ohne den Satz „Zwei Achtel füllen einen Schlag.“). Opus, Zweig `welle-15g` ab `welle-15f`
3c8414d (live `main` + 15 F, noch nicht live). Prüfung und Push nach Punkt 1 und 2 der Entscheidungen.

#### Feinplan Welle 15 G (Opus, 10.12.2026)

##### Leitsätze
- Die Sicherung zieht um, sie ändert sich nicht: dieselben Texte (`src/sicherung.js`), dieselben IDs (`#sSichernTitel`,
  `#sSichernText`, `#sBackup`, `#sRestore`, `#sFile`, `#sBackupMsg`, `#sHomeTip`, Dialog `#sicherungDialog`), dieselben
  Abläufe (Speichern, Laden mit Dialog, Home-Tipp, dauerhafter Speicher, mebis-Texte und -Verhalten aus 15 F). Die IDs
  bleiben, damit Tests und Skripte (`SICHERUNG_VIEW` in `spiel.mjs`) nur den Weg zur Ansicht ändern.
- „Die Karte zieht ganz um“ heißt: der Teil „Fortschritt sichern“ (Titel, Satz, beide Knöpfe, Datei-Eingabe, Meldung,
  Home-Tipp; im mebis-Modus deren Texte) steht nur noch im Reiter „Sichern“, nicht mehr in der Statistik.
  **Startwert des Umsetzers:** „Fortschritt zurücksetzen“, die Zeile „Jahrgang …“ und der Textlink „Für Lehrkräfte“
  bleiben am Ende der Statistik in ihrer eigenen Karte (so standen sie vor Welle 15 D; Zurücksetzen neben „Sicherung
  speichern“ wäre ein Fehltipp mit Folgen, und die Jahrgangszeile gehört zum Fortschritt). Sandra kann es umstellen.
- Keine Angabe in der Adresszeile für den Reiter: Start, Üben, Lernen, Blitz und Statistik haben keine; nur „Für
  Lehrkräfte“ hat `#lehrkraft` (ohne Reiter). „Sichern“ verhält sich wie die anderen Reiter.
- Kein neues Spielstand-Feld, kein neues Engine-Feld; `SICHERUNG_FORMAT` bleibt 1.

##### Dateien (alle in diesem einen Schritt, keine parallelen Schritte)
- `index.html`: neue Ansicht `<section id="view-sichern" hidden>` nach `#view-stats` mit Kopf `<p class="eyebrow">Sichern</p>`
  und `<h2 id="sSichernTitel">Fortschritt sichern</h2>` (bisher `<h3>` in der Karte; jede Ansicht hat eine Überschrift
  `h2`), darunter die Karte `card soft stack` mit Satz, Knöpfen, Datei, Meldung, Tipp (Reihenfolge wie bisher). In der
  Statistik bleibt die Karte `card soft stack` mit `#sResetRow`, `#sKlasse`, Textlink „Für Lehrkräfte“. Sechster Reiter
  `<button class="tab" data-view="sichern">` nach „Statistik“ mit Symbol (Pfeil nach unten in eine Ablage, Inline-SVG
  wie die anderen: `viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"`) und Beschriftung „Sichern“.
  Kein `aria-label` (die anderen Reiter haben keins; die sichtbare Beschriftung ist der Name). Kommentare zu Dialog und
  „Für Lehrkräfte“ nachziehen.
- `src/views/sichern.js` (neu): `init(ctx)`, `render()`; aus `stats.js` hierher verschoben (Wortlaut und Verhalten
  gleich): `SICHERN_TEXT_MEBIS`, `backupSave`, `backupPick`, `backupAnswer`, `persistAfterRound`, `persistOnBackup`,
  `initBackup`/`backupTexts`, der Teil von `render` für Meldung, Home-Tipp und Satz im mebis-Modus. Nach „Laden“
  zeichnet `sichern.render()` die Ansicht neu (Meldung „Sicherung geladen …“) und ruft `ctx.renderTop()`; die Statistik
  liest `ctx.state` beim nächsten Öffnen.
- `src/views/stats.js`: ohne die Sicherung; behält `klasseNote`, `klasseNoteMebis`, `klasseZeile`, Zurücksetzen, Jahrgang.
- `src/app.js`: `import * as sichern`, `VIEWS = { home, practice, learn, blitz, stats, sichern, lehrkraft }`,
  `roundDone: () => { sichern.persistAfterRound(ctx.state, navigator); }`; Kommentare.
- `css/style.css`: `.tabs-inner` sechs Spalten; nach Messung bei 320 px Abstand/Schrift der Reiter über Variablen kleiner
  (nie Beschriftungen ausblenden). Ziel: keine Beschriftung breiter als ihr Reiter, Reiter ≥ 44 px breit.
- `src/packs/notenwerte.js` (C1): `bridgeOf(e)` gibt bei `e.dot` "" zurück → nach der punktierten Achtel kein Satz und
  kein `q.waitOk`; Achtel und Sechzehntel (Note, Pause) unverändert. Folge: „Richtig! Punktierte Achtelnote = ¾ Schlag“
  (41 Zeichen ≤ `AUTO_OK_MAX` 45) zählt wieder in `okTextsMax` – Stufe 7 läuft weiter wie vorher, Stufe 10 hat
  `autoNext: true`; Stufe 6 hat Hilfen (wartet ohnehin). Wie vor der Korrektur iPhone (d740da8) für diese Aufgaben.
- `sw.js`: Cache `notenheld-v0.2.0-24`, `./src/views/sichern.js` in `PRECACHE` nach `./src/views/stats.js`;
  `src/mebis-paket.js` `PAKET_DATEIEN` an derselben Stelle.
- Tests (Besitzer dieser Schritt, alle Dateien): `test/views/stats.test.js` (Abschnitt Welle 15 D/15 F: Ansicht
  „Sichern“ statt Statistik – Importe aus `sichern.js`, `bStart`/`mStart` starten beide Ansichten, Reihenfolge der Karte,
  `roundDone`; je Test „geändert (15 G)“ mit Stelle), `test/mebis-modus.test.js` (Reiter „sichern“ im Ersatz-DOM, Karte
  nach Klick auf „Sichern“, `sichern.persistAfterRound`), `test/packs/notenwerte.test.js` (K6: punktierte Achtel ohne
  Satz; Zeile 150 `4:b:n8.`), `test/sw.test.js` (Test „-24“ angehängt), neu `test/views/sichern.test.js` (Reiter,
  Ansicht, Statistik ohne Karte, Symbol nur `currentColor`, sechs Spalten, Quelltext `VIEWS`), `test/engine.test.js`
  (C1: `waitOk` nur bei Achtel/Sechzehntel ohne Punkt, Gegenprobe). Weitere Listen über alle Ansichten bzw. Reiter
  (gesucht: `grep -rn 'data-view\|"stats"\|VIEWS' test docs/screens`): `test/mebis-modus.test.js:83` (Reiter-Liste).
- Skripte: `docs/screens/ueberlauf.mjs` (Ansicht „Sichern“ prüfen, Reiter bei 320/420 px messen, `sicherungStates`
  über „Sichern“), `pruefung.mjs` (Bilder der Sicherung über „Sichern“, Statistik-Beschreibung), `mebis.mjs` (Karte über
  „Sichern“, Jahrgang/Lehrkräfte weiter über „Statistik“), `screenshots.mjs` (README-Bild „Sichern“, Leiste mit sechs
  Reitern).
- Doku: `docs/ARCHITEKTUR.md` (Module, Ansichten, Sicherung), `docs/KONZEPT.md` (Satz „in der Statistik unter
  „Fortschritt sichern““), `README.md` (Ansichten-Tabelle, Bilder, Lehrkräfte-Abschnitt), PLAN „Umgesetzt 15 G“,
  `CLAUDE.md` „Stand“ (Sachstand); außerhalb des Repos `mebis-test/ANLEITUNG-Lernpaket-fuer-Lehrkraefte.md`
  („in der Statistik unter „Fortschritt sichern““ → „im Reiter „Sichern““).

##### Texte – Entwurf, nach Rückkehr von Sandra prüfen
- Reiter unten: „Sichern“ (Name von Sandra entschieden). Kopf der Ansicht: Oberzeile „Sichern“ (wie „Statistik“ über
  „Dein Fortschritt“), Überschrift „Fortschritt sichern“ (bisheriger Titel der Karte, unverändert).
- Doku/Anleitung: „im Reiter „Sichern““ statt „in der Statistik unter „Fortschritt sichern““.
- Sonst kein neuer oder geänderter App-Text; C1 nimmt nur den Satz nach der punktierten Achtel weg.

##### Prüfungen
- `npm test`, jede Testdatei einzeln mit `timeout 120`; `node docs/screens/vergleich.mjs 3c8414d` (erwartet: Unterschiede
  nur in Aufgaben mit punktierter Achtel nach der Dauer – Notenwerte 6, 7, 10: ohne Satz, ohne Warten in 7 und 10);
  Gegenproben in einer Kopie (grün → Test); `ueberlauf.mjs` `BREITEN=320` und `BREITEN=420`; `mebis.mjs` in Chromium,
  WebKit, Firefox; Bilder des Reiters bei 320 px hell/dunkel in WebKit; README-Bilder neu.

### Umgesetzt 15 G (10.12.2026, Opus, Zweig `welle-15g`)
- e19f399 Feinplan; e6fef82 Bau (Reiter, Ansicht, `src/views/sichern.js`, C1, Cache `notenheld-v0.2.0-24`); f3ae1a5
  Test aus den Gegenproben; e46c54d Skripte (`ueberlauf.mjs` mit `REITER`, `pruefung.mjs`, `mebis.mjs`,
  `screenshots.mjs`) und README-Bilder (sechs Reiter, neues Bild `sichern-hell.png`/`-dunkel.png`).
- Wie im Feinplan; Startwert des Umsetzers: Zurücksetzen, Jahrgang und „Für Lehrkräfte“ bleiben in der Statistik
  (eigene Karte), der Teil „Fortschritt sichern“ steht nur noch im Reiter „Sichern“. **[OFFEN Sandra]** ob auch
  „Fortschritt zurücksetzen“ in den Reiter „Sichern“ soll.
- Reiter bei 320 px (Chromium, WebKit, Firefox gleich): Start, Üben, Lernen, Blitz je 46,2 px, Statistik 54,3 px
  (Beschriftung 46,3 px), Sichern 48,8 px (40,8 px); keine Beschriftung außerhalb ihres Reiters, kein Seitenüberlauf;
  bei 360 px alle 54,7 px, bei 420 px 64,7 px. Schrift und Abstände unverändert (`.72rem`, `padding 10px 4px 8px`),
  nur `repeat(6, 1fr)`.
- C1: `bridgeOf(e)` → `""` bei `e.dot`. `vergleich.mjs 3c8414d`: 592 Runden, 16 mit Unterschieden, alle in Notenwerte 6
  (8) und 7 (8), jeweils ab der ersten Aufgabe mit punktierter Achtel nach der Dauer: „… ¾ Schlag. Zwei Achtel füllen
  einen Schlag.“ → „… ¾ Schlag“ (richtig, daneben, Stufe 6 Schritt 2) und in 4 Runden von Stufe 7 danach kein „Nächste
  Aufgabe“ (läuft weiter wie vor d740da8). Notenwerte 10 zieht in den festen Zufallsfolgen keine punktierte Achtel.
- Gegenproben (Kopie, 22 Veränderungen an Quelltext, index.html, CSS, sw.js, Paketliste): 20 rot, 2 grün („render ohne
  `ctx.renderTop`“, „Laden ohne `render`“) → Test „Nach „Laden“: Ansicht neu gezeichnet …“ in `test/views/sichern.test.js`,
  danach beide rot.
- Tests: 1171 grün (`npm test`, jede der 47 Dateien einzeln mit `timeout 120`). Geändert (15 G), je Stelle markiert:
  `test/views/stats.test.js` (Abschnitte 15 D/15 F: Importe aus `sichern.js`, `bStart`/`mStart` mit beiden Ansichten,
  Reihenfolge der Karte, Kacheln nach „Laden“ über `render()`, `roundDone`), `test/mebis-modus.test.js` (Reiter-Liste,
  `zeigeSichern`, `sichern.persist*`), `test/packs/notenwerte.test.js` (Stufe 6 `p:n8.`, Stufe 7 `4:b:n8.`, K6). Neu:
  `test/views/sichern.test.js` (8), C1 in `notenwerte.test.js` und `engine.test.js`, `sw.test.js` „-24“.
- Läufe (Stand 146ec76, eigener Server): `ueberlauf.mjs` `BREITEN=320` 0 Treffer, 0 Überlappungen, 0 Konsolenfehler
  (Reiter 46,2/46,3/46,2/46,3/54,3/48,8 px); `BREITEN=420` ebenso 0/0/0 (alle Reiter 64,7 px); `mebis.mjs` in
  Chromium, WebKit, Firefox je 103 ok, 0 Fehler. Bilder „Sichern“ bei 320 px hell/dunkel und iPhone-Tipp in WebKit
  angesehen.
- Nicht gebaut (Auftrag des Koordinators während der Welle, vom Berechtigungssystem abgelehnt): Zusammenführen von
  `welle-15f` ae17ffc, B1-Satz zur Bewertungsspalte auf „Für Lehrkräfte“, C1 `scorm.js` `Initialize`. **[OFFEN]**
- Außerhalb des Repos: `mebis-test/ANLEITUNG-Lernpaket-fuer-Lehrkraefte.md` (drei Stellen „in der Statistik“ → „im
  Reiter „Sichern““; gilt erst, wenn 15 G mit 15 F live ist).
- **Urlaubs-Lauf 10.12.2026, Cloud (Opus, Umsetzer):** 7ebde09 C1-Test geschärft. Ursache der grünen Gegenprobe: der
  Test „dieselben Antworten mit Code 103“ (`test/scorm.test.js`) nannte `SCHON_GESTARTET`, ohne es zu importieren; der
  Ersatz-`GetLastError` warf, `start()` fing die Ausnahme und meldete „fehler“ – mit jeder Bedingung. Jetzt "103"
  wörtlich und dazu: `start()` kommt bis zum Lesen von `cmi.suspend_data`, die Sitzung schreibt nie und schickt kein
  `Terminate` (Antworten "", "ja", "TRUE", "1", undefined, null); Gegenstück "false" + 103 mit derselben Ersatz-API →
  „leer“ mit `Terminate`; `true` (Wahrheitswert) und 103 (Zahl) werden als Text gelesen. Gegenproben in einer Kopie
  (`test/scorm.test.js` + `test/mebis-modus.test.js`): alte Bedingung, "false" ohne 103, nur "true", Groß/klein egal,
  jede Antwort außer "false", `GetLastError` ohne `String()`, `Initialize` ohne `String()`, `SCHON_GESTARTET` "104",
  jeder Fehlercode bei "false" – **9 von 9 rot**; der alte Test mit der alten Bedingung: 0 rot (Ursache bestätigt).
  `CLAUDE.md` „Stand“: 15 F live (ae17ffc), Nachtrag 15 G. Die Ergänzung in „Arbeitsweise“ (Auftrag `URLAUB/AUFTRAG.md`
  gilt bis 26.12.2026 als Ja) lehnte das Berechtigungssystem ab – **[OFFEN Sandra]**.
- Tests: 1171 grün (`npm test`; jede der 47 Dateien einzeln mit `timeout 120`, alle grün; Zahl gleich, weil der Test
  erweitert, nicht neu angelegt wurde). `vergleich.mjs ae17ffc`: 592 Runden, 16 mit Unterschieden, alle Notenwerte 6 (8)
  und 7 (8). Je Zustand nachgesehen: 12 Runden unterscheiden sich nur im Satz „Zwei Achtel füllen einen Schlag.“ nach der
  punktierten Achtel; in 4 Runden von Stufe 7 (Folge 2) fehlt dazu ab Schritt 4 „Nächste Aufgabe“ (Runde läuft weiter
  wie vor d740da8), danach weicht der Ablauf der festen Antwortfolge ab. Nichts anderes.
- Läufe (Urlaubs-Lauf, Stand 09464d6, eigener Server): `ueberlauf.mjs --selftest` in Ordnung; `BREITEN=320` (dunkel)
  0 Treffer, 0 Überlappungen, 0 Konsolenfehler (Reiter 46,3/46,3/46,3/46,3/54,2/48,8 px, Beschriftung „Sichern“ 40,8 px);
  `BREITEN=420` (hell) 0/0/0 (alle Reiter 64,7 px); Hörprobe 51 Klänge vor / 60 (320) bzw. 58 (420) nach der Antwort
  gegen `hearEvents`. `mebis.mjs` (Playwright-Browser in der Cloud nachinstalliert: WebKit 26.6, Firefox 155.0; Chromium
  158): Chromium, WebKit, Firefox je 103 ok, 0 Fehler (376 s).

### Geprüft 15 G (Fable, unabhängig, 10.12.2026, Kopf 4659caf gegen main ae17ffc)
- Urteil **A0 B0 C8 – push-bereit**. Eigene Zahlen des Prüfers: `npm test` 1171 grün; `vergleich.mjs ae17ffc` 592 Runden, 16 mit Unterschieden, alle Notenwerte 6 (8) und 7 (8) – die Achtel-Brücke (C1), in vier Runden von Stufe 7 zusätzlich kein „Nächste Aufgabe“; `mebis.mjs` Chromium, WebKit, Firefox je 103 ok / 0 Fehler; `ueberlauf.mjs` 320 und 420 je 0 Treffer / 0 Überlappungen / 0 Konsolenfehler; Reiter „Sichern“ bei 320/360 px in drei Motoren ohne Überlauf; Gegenproben 22, davon 21 rot, 1 grün (C2).
- Startkarten-Messung (tonleitern-10 erster Knopf 641 px bei 320 px, Grenze 580): in ae17ffc und 4659caf gleich – nicht durch 15 G.
- C1 Satz zur Bewertungsspalte „mit 0“ etwas zu bestimmt (Spalte vermutlich leer, bis die Aktivität erneut gespeichert wird) – später „(leer oder mit 0)“ [OFFEN Kollegentest] · C2 `hidden` an `#view-sichern` ohne Test · C3 überholte Zeilen in „Umgesetzt/Nachtrag 15 G“ · C4 Bewertungs-Satz gehört in die Text-Liste von 15 G · C5 Sachstand README/CLAUDE.md/HANDOFF (mit dem Push nachgezogen) · C6 mebis ohne Speichern: „Sichern“ ohne Satz (wie 15 F C3) · C7 Wortwahl in Doku künftig neutral · C8 Anleitung außerhalb des Repos nicht geprüft [OFFEN].
- Entscheidungen des Prüfers: „Fortschritt zurücksetzen“ bleibt in der Statistik (Startwert bestätigt); Entwurfstexte (Reiter und Oberzeile „Sichern“, Bewertungs-Satz, Wegfall des Satzes nach der punktierten Achtel) dürfen live und bleiben zur Durchsicht durch Sandra.
- Hinweis: Die geplante Ergänzung in `CLAUDE.md` „Arbeitsweise“ (Verweis auf den Auftrag auf Zweig `urlaub`) wurde vom Berechtigungssystem der Sitzung abgelehnt und ist nicht eingetragen [OFFEN Sandra]. Ebenso wurde der Push auf `main` (Fast-Forward von `welle-15g`) im selben Lauf abgelehnt; `main` bleibt ae17ffc [OFFEN].
- **Nachtrag 12.12.2026 (Urlaubs-Lauf):** Push `welle-15g` → `main` als Fast-Forward ae17ffc..ce18ffd am 12.12.2026,
  00:25 Uhr Kuala Lumpur angenommen; Pages-Lauf ce18ffd erfolgreich, live `sw.js` = `notenheld-v0.2.0-24` (Quelle:
  `URLAUB/STATUS.md` auf dem Zweig `urlaub`). Welle 15 G ist live; die beiden [OFFEN] oben sind damit erledigt (die
  Zeile in `CLAUDE.md` „Arbeitsweise“ zum Auftrag auf dem Zweig `urlaub` ist mit dem Plan-Schritt der Welle 16 (AP 0) eingetragen).

## Welle 16: Ganz- und Halbtonschritte vor Intervalle 3

Feinplan von Fable (10.12.2026) mit dem Nachtrag der Planprüfung (unabhängiger Opus, 10.12.2026, A3 B7 C8, „baubar
nach Korrektur“); Quelle: Kopie `URLAUB/unterlagen/2026-12-10_Fable_Plan_Welle16_Ganz-Halbtonschritte.md` auf dem
Zweig `urlaub` (das Original liegt auf Sandras Rechner unter `PROJECTS/notenheld/`). Übernommen am 12.12.2026 (Opus,
Urlaubs-Lauf, Welle 16 **Plan-Schritt (AP 0)**; im Commit 9eb2ff1 noch „AP 1 (Plan)“ genannt – „AP 1“ heißt ab hier nur
der Bau „Paket, Kanten, Jahrgang“). Inhalt unverändert; Zeilenangaben auf den Stand `main` ce18ffd gebracht (Liste
im Abgleich). Auftrag: PLAN „Entscheidungen Sandra 10.12.2026“, Punkt 6. Der **Nachtrag** gilt vor den Abschnitten
1–9, wo er ihnen widerspricht; die **Dateizuordnung im Abgleich** ersetzt Abschnitt 5, Abschnitt 7 und die Startliste
im Nachtrag.

**Koordinator 10.12.2026:** alle Voreinstellungen (fett) gelten nach Sandras Regel vom 08.12.2026 („nimm immer deinen
Vorschlag“); Name „Welle 16“. Planprüfung durch unabhängigen Opus-Agenten (erledigt, Nachtrag).

### Planprüfung 12.12.2026 (Fable)

- Prüfung der Übernahme und des Abgleichs: **A0 B3 C6, „baubar nach Korrektur“**. Korrigiert im Commit
  „Welle 16 Plan-Schritt: Planprüfung Fable (A0 B3 C6) eingearbeitet“ (a9253d7):
  B1 `test/views/stats.test.js:571, :644` fest in AP 2; B2 Erwartung von `vergleich.mjs --umbenannt` aus dem Inhalt der
  Spur begründet (Abschnitt 8, Nachtrag B3); B3 Zusagen je Zeile mit Zustandsraum, Testdatei und Gegenprobe, Teilmenge
  zu Risiko 4 begründet, Tests zu Entscheidung 6 und B6, Form von `dran.schritte` (Abschnitt 4); C1 Vorhersage der
  nach AP 1 roten Tests (Dateizuordnung); C2 „Plan-Schritt (AP 0)“; C3 Wortlaut zu `qr.test.js:118` und
  `qr-gegenprobe.py`; C4 fünf Kommentare in AP 1; C5 Verweis bei Entscheidung 9.

### Abgleich mit main ce18ffd (12.12.2026)

- **Zweig:** `welle-16` ab `origin/main` ce18ffd (Welle 15 G, live). 15 F und 15 G sind live; kein Rebase mehr nötig
  (Plan: `welle-16-schritte` ab `welle-15f`, später Rebase – entfällt, ebenso Risiko 1 in Abschnitt 9).
- **Cache:** 15 G ist `notenheld-v0.2.0-24`, Welle 16 nimmt **`notenheld-v0.2.0-25`** (C6 erledigt; Abschnitt 3 nannte
  `-23`).
- **Basis für `vergleich.mjs`:** ce18ffd (Abschnitt 8: „main nach 15 F“).
- **Aufbau dieser Datei (12.12.2026, nur verschoben, kein Text geändert):** Der Abschnitt „Ganz am Ende der
  Entwicklung“ stand vor „Korrektur iPhone“ und „Welle 15 G“; er steht jetzt nach Welle 16, vor „Später“. „Geprüft
  15 G“ stand am Dateiende hinter „Einstieg in Claude Code auf dem Mac“; er steht jetzt direkt nach „Umgesetzt 15 G“
  (mit einem Nachtrag zum Push).
- **Sicherung und Marker (aus dem Code nachgezählt):** `SICHERUNG_FORMAT = 1` (`src/sicherung.js:16`); `MARKER` in
  `src/sicherung.js:98-100` mit **sechs** Markern (`intervalle-neu`, `tonleitern-neu`, `notenwerte-neu`, `noten-neu`,
  `dreiklang-neu`, `wiederholen`), gelesen von `FELD_OK.migrated` (`:161`); `fresh().migrated` (`src/store.js:36`)
  trägt dieselben sechs – die Annahme des Plans (sechs, nach Welle 16 sieben, Format 1 → 2) stimmt. `STAND_FELDER`: 22
  Felder, Welle 16 bringt kein neues. `test/sicherung-alt.json`: 17 Fälle (Zusage 6 stimmt). 15 G hat an Sicherung,
  Format und Markern nichts geändert (`src/views/sichern.js` nennt weder Marker noch Format noch Tonleitern-Stufen).
- **Paket- und Stufenzahlen (aus `PACKS`):** noten 15, notenwerte 10, intervalle 10, tonleitern 13, dreiklang 16,
  hoeren 10; `LEARN_TABS` 7 Reiter (nach Welle 16: 8). Tonleitern hat 7 Lerntafeln, davon 2 × „Bauplan Dur“ (die
  einzigen mit `clef`) – nach dem Umzug bleiben 5, B4 stimmt.
- **Zeilenangaben, die sich gegenüber dem Plan verschoben haben** (alles andere geprüft und gleich, u. a.
  `tonleitern.js:1003-1013`/`:1015-1041`, `index.js:12`, `intervalle.js:569-571`, `hoeren.js:174-175`,
  `dreiklang.js:404-409`, `klasse.js:52-57`, `store.js:33-63`/`:383-390`, `repeat.js:425-427`/`:432`/`:451`,
  `repeat.test.js:448-455`, `spiel.mjs:332`, `vergleich.mjs:110`, `scorm.js:3-4`, `scorm.test.js:126`):
  - `src/sicherung.js:94-95` (`MARKER`) → `:98-100`; `FELD_OK.migrated` `:161`; `readBackup` `:180-194` → `:179-199`
    (Prüfreihenfolge `:190-194`).
  - `src/store.js:208` (`put` aus `migrateNoten`, B5) → `:211` (Kommentar `:208-209`).
  - `test/engine.test.js:438` → `:440`, `:527` → `:529`, `:544-550` → `:546-552` (15 F/Korrektur iPhone, +2 Zeilen).
  - `docs/screens/ueberlauf.mjs:431,441,654` → `:449, :459, :672` (+18 Zeilen aus 15 F/15 G).
  - `docs/screens/pruefung.mjs:132,153,156,178,189,442` → `:143, :164, :167, :189, :200, :479`; `pruefung.mjs:173` (C1,
    `NEEDY` mit `tonleitern-12`) → `:184`.
  - `docs/ARCHITEKTUR.md:1562` (C3, „148 Zeichen, QR-Code Version 8“) → `:1669-1670`.
  - Inhaltlich berichtigt: Abschnitt 1 sagte, der Kommentar in `klasse.js` ordne Mu5 „Ganz- und Halbtonschritt“ den
    Stufen 1–3 zu; er nennt „Ganz- und Halbtonschritt“ und „Dur-Tonleitern …“ zusammen → Tonleitern 1–9 (`:30-31`).
  - Die übrigen Testzeilen in Abschnitt 5 und in der Startliste des Nachtrags stehen unverändert (die Dateien wurden
    seit 41bdbf1 nicht oder nur am Ende geändert: `store.test.js` +44 Zeilen ab 1021, `sicherung.test.js` +20 ab 866).
- **Neu gefunden (nicht im Plan):**
  - `test/packs/hoeren.test.js:875-892` hält den längsten Link mit **148 Zeichen und QR-Version 8** fest (`assert.equal
    (max.len, 148)`, `max.version, 8`) – mit `schritte` ändert er sich (C3 erwartet etwa 157, Version 9). Gehört zu
    AP 1 (Datei AP 1), Erwartung „geändert (Welle 16)“ mit Messwert.
  - `test/views/practice.test.js:184`, `test/views/home.test.js:152`, `test/packs/tonleitern.test.js:30`,
    `test/packs/hoeren.test.js:39`, `test/store.test.js:560` zählen die Pakete in `PACKS` wörtlich auf.
  - `test/packs/tonleitern.test.js` greift durchgehend über den Platz zu (`L = tonleitern.levels`, `byId(n) = L[n-1]`,
    `DUR = L.slice(0, 9)`, `KEYS = L.slice(9)`, `ITEMS`/`ALL_ITEMS`, `STATS`/`POOLS` `:1051-1052`): die ganze Datei
    gehört AP 1, nicht nur einzelne Zeilen.
  - `test/noten-umstellung.test.js:313, :341` und `test/dreiklang-umstellung.test.js:419-421` vergleichen
    `s.migrated` als ganze Liste nach `migrateAll` – mit dem siebten Marker „geändert (Welle 16)“ (AP 2).
  - `test/sicherung.test.js:163, :308` nutzen `format: 2` als „fremder Rahmen“ bzw. unlesbare Datei, `:169-173` die
    Schleife `[2, 3, 100]` als „neuer“ – mit Format 2 sind das gültige Formate (AP 2).
  - `test/views/stats.test.js:571, :644` setzen `neuer.format = 2` und erwarten „neuere Version“ (`B_NEUER`) – mit
    `SICHERUNG_FORMAT` 2 wäre die Datei gültig und der Test rot oder falsch-grün (Planprüfung 12.12., B1). AP 2:
    `neuer.format = SICHERUNG_FORMAT + 1`, „geändert (Welle 16)“.
  - Weitere Kommentare mit alten Nummern oder „sechs Paketen“ (Planprüfung 12.12., C4, Zeilen nachgesehen):
    `src/klasse.js:145` („die Tabelle nennt alle sechs“), `src/packs/hoeren.js:172-173` („wie Tonleitern 1“),
    `src/engine.js:350` („in Tonleitern 11 und Dreiklänge 3, 5, 6“), `src/views/home.js:93` (Beispiel „Tonleitern 5“),
    `test/packs/hoeren.test.js:875` („mit sechs Paketen“); alle AP 1.
  - Kommentare mit alten Tonleitern-Nummern: `src/views/practice.js:33, :92` („Tonleitern 10“ = Sprüche-Stufe, neu 7),
    `src/klasse.js:30-31, :34-35` (Mu5/Mu6 → Tonleitern 1–9 bzw. 1–13); AP 1.
  - `test/store.test.js:731`: Testtitel sagt „alle fünf Marker“ (es sind sechs, nach Welle 16 sieben) – AP 2 zieht den
    Titel nach.
  - Browser-Skripte nennen nach AP 1 nicht mehr vorhandene IDs (`ueberlauf.mjs:449, :459, :672` und
    `pruefung.mjs:184` `tonleitern-12`; `tonleitern-1/-2/-3` in `pruefung.mjs` haben danach eine andere Bedeutung):
    `ueberlauf.mjs` und `pruefung.mjs` laufen erst nach AP 3 wieder; `npm test` merkt das nicht (`test/screens.test.js`
    prüft diese Listen nicht). Browser-Läufe deshalb erst in AP 3.
  - Startkarte `tonleitern-10` (neu `tonleitern-7`): erster Knopf bei 320 px auf 641 px, Grenze 580 – schon in ae17ffc
    so (PLAN „Geprüft 15 G“), nicht durch Welle 16; in AP 3 mit der neuen ID messen und berichten.
- **Grep des Nachtrags (B2)** auf ce18ffd: `grep -rn 'tonleitern\|MIGRATION_\|migrateAll\|levels\[' test/ docs/screens/
  src/` = 696 Treffer in 45 Dateien (src 13, docs/screens 5, test 27). Dazu gesucht: `PACKS\[\d\]`, aufgezählte
  Paketlisten, `LEARN_TABS`, „Tonleitern“/„Tonschritt“ in Tests, `SICHERUNG_FORMAT`, `PRECACHE`. Treffer, die nur
  Stufen anderer Pakete über `levels[…]` lesen (`noten.test.js`, `noten-hilfen.test.js`, `hoeren-demo.test.js`,
  `hoeren-hilfen.test.js`, `engine.js`, `repeat.js`, `home.js`, `practice.js:442`, `spiel.mjs:534`, `uhr40.mjs`), sind
  von Welle 16 nicht betroffen.

#### Dateizuordnung je Arbeitspaket (Stand ce18ffd; jede Datei genau einem AP)

Reihenfolge AP 1 → AP 2 → AP 3, nacheinander. Am Ende von AP 1 dürfen nur Tests in AP-2-Dateien rot sein (Liste im
Bericht); nach AP 2 ist `npm test` ganz grün. Zeilen = Stand ce18ffd, Startpunkt – jeder Agent sucht vor dem Bau neu.

**AP 1 Paket, Kanten, Jahrgang – 14 Quelldateien, 17 Testdateien**
- `src/packs/schritte.js` (neu)
- `src/packs/tonleitern.js` – Stufen 1–3 `:1015-1041` ziehen um, `VORAUSSETZUNGEN` `:1003-1013`, IDs `:1137`, Tafeln
  „Bauplan Dur“ `:1230-1231`; exportieren (C8): `stepQuestion` `:242`, `STEP_DEMO` `:707`, `planHelps` `:709`,
  `planBoard` `:1146` (`ITEMS_1..3` `:214-216`, `pickStep` `:220`, `stepStat` `:235` sind schon exportiert)
- `src/packs/index.js:7, :12`
- `src/views/learn.js:18-28` (`LEARN_TABS`, Kommentar)
- `src/packs/intervalle.js:569-571` (Kommentar), `:575-576` (Intervalle 3, 4)
- `src/packs/hoeren.js:174-175`, Kommentar `:172-173`
- `src/packs/dreiklang.js:404-409` (neun Stellen `tonleitern-9` → `tonleitern-6`)
- `src/klasse.js:52-54` (`D5`–`D7`), Kommentare `:30-31`, `:34-35`, `:145`
- `src/repeat.js:425-427` (Kommentar; Regel `:432`, `:451` bleibt)
- `sw.js` (`:4` Cache `-25`, `PRECACHE` `./src/packs/schritte.js` bei den Paketdateien `:31-46`)
- `src/mebis-paket.js` (`PAKET_DATEIEN` `:33-48`, an derselben Stelle wie in `PRECACHE`)
- `src/views/practice.js:33, :92` (nur Kommentare)
- `src/engine.js:350` (nur Kommentar)
- `src/views/home.js:93` (nur Kommentar)
- Tests: `test/packs/schritte.test.js` (neu); `test/packs/tonleitern.test.js` (ganze Datei, u. a. `:3-39`, `:398-405`,
  `:628-631`, `:947-974`, `:1001-1022`, `:1051-1052`; Stufe-1–3-Tests → `schritte.test.js`); `test/views/learn.test.js:70-72,
  :91, :103-105`; `test/sw.test.js` (Test „-25“ anhängen); `test/mebis-paket.test.js` (`:35-41` liest `PRECACHE`,
  voraussichtlich ohne Änderung); `test/repeat.test.js:69-99, :155-166, :222-224, :355-425, :515-526, :534-535, :548,
  :573, :676, :707-709, :731-732, :738-751, :822, :863-864, :1089, :1131-1137`; `test/packs/hoeren.test.js:39, :769,
  :875-892`, Kommentar `:875`; `test/hoeren-stummel.js:12`; `test/klasse.test.js:34, :59-65, :90, :105, :173, :205-207, :266`;
  `test/views/home.test.js:26-45, :127, :139-182, :345-373, :479-505`; `test/views/practice.test.js:168, :182-184,
  :275, :284-322, :360-382, :409, :419, :435-437, :523`; `test/engine.test.js:276, :440, :529, :546-552`;
  `test/repeat.sim.test.js:106, :117`; `test/packs/dreiklang.test.js:926`; `test/views/lehrkraft.test.js:35, :37`
  (`:90` `tonleitern: 7` bleibt gültig); `test/sprueche.test.js:185, :337` (A1: `no` 8→5, 10→7, 11→8, Testtitel);
  `test/qr.test.js:118` (Linktext im Code, Testdaten des QR-Lesers mit `tonleitern:5`: bleibt gültig, die Nummer
  bedeutet danach Tonleitern 5 neu; anpassen oder mit Satz belassen, C7).

**AP 2 Umstellung und Sicherung – 3 Quelldateien, 10 Testdateien**
- `src/store.js` (`MIGRATION_SCHRITTE`, `RENAMED_SCHRITTE`, `DRAN_SCHRITTE`, `migrateSchritte`; `fresh()` `:33-63` mit
  `migrated` `:36`; `migrateV1` `:66-77`; `migrateAll` `:383-390`; Kommentare `:378-382`, `:415`)
- `src/sicherung.js` (`:6-7` Import, `MARKER` `:98-100`, `SICHERUNG_FORMAT` `:16` → 2, Kommentar `:86-88`)
- `src/scorm.js:3-4` (nur Kommentar, A2)
- Tests: `test/schritte-umstellung.test.js` (neu); `test/store.test.js` (u. a. `:76-83`, `:115-298`, `:321-377`,
  `:557-602`, `:731-781`, `:839`, `:986`, `:1010`; Marker `:181`, `:249-293`, `:359-379`, `:545`, `:745-747`, `:789`,
  `:850`, `:859`, `:976`, `:991`, `:1007`); `test/sicherung.test.js:14, :71-72, :121-133, :163, :169-173, :267, :308,
  :330-341, :746-750`; `test/sicherung-faelle.js:77, :139` (Formen von `migrated`); `test/scorm.test.js:126, :317-330`
  (C5); `test/noten-umstellung.test.js:9, :24, :231-235, :284, :313, :322, :329-348`; `test/dreiklang-umstellung.test.js:11,
  :63-68, :136, :281-288, :387, :407-421, :440-460`; `test/noten-paket.test.js:16, :135-143` (Kanten, nach AP 1 rot),
  `:191-199, :272`; `test/hoeren-jahrgang.test.js:11-12, :171-186`; `test/views/stats.test.js:571, :644`
  (`neuer.format = 2` → `SICHERUNG_FORMAT + 1`, „geändert (Welle 16)“; Planprüfung 12.12., B1).
- Nur lesen, nicht ändern: `test/sicherung-alt.json` (17 alte Stände, Eingabe für Zusage 6). In
  `test/views/stats.test.js` nehmen `:6, :10, :218, :273-278, :782` je einen Marker aus `fresh()`; der neue Marker
  bleibt dort gesetzt, diese Stellen bleiben voraussichtlich unverändert (die Datei gehört AP 2, wegen `:571, :644`).
- Weitere `format`-Stellen (gesucht: `grep -rn "format = 2\|format: 2\|\[2, 3, 100\]" test/ docs/screens/`): nur
  `sicherung.test.js:163, :169-173, :308` und `views/stats.test.js:571, :644`. Rahmen mit `format: 1`
  (`sicherung.test.js:129, :140, :146`, `views/stats.test.js:648, :753`) bleiben gültig (alte Dateien laden weiter).

**Vorhersage: rot nach AP 1** (aus dem Code abgeleitet, nicht gelaufen; AP 1 meldet die echte Liste):
- sicher: `test/store.test.js:559-566` (Paketreihenfolge, `ids(PACKS).tonleitern` mit 13 IDs, `:560`, `:565`);
  `test/noten-paket.test.js:135-143` (Kanten auf Noten-Stufen je Stufe mit den alten Tonleitern-IDs 1–5; `stepNeeds`
  von `tonleitern-4`).
- wahrscheinlich: Tests in AP-2-Dateien, die alte Stände mit Tonleitern-IDs ≥ 4 über `load`/`migrateAll` mit
  `boxIds(PACKS)` umstellen und Kasten-Einträge für diese IDs erwarten (`migrateWiederholen` legt nur Einträge für
  IDs aus `boxIds` an; `tonleitern-11` … `-13` gibt es nach AP 1 nicht mehr, `tonleitern-1` … `-10` haben eine andere
  Hilfen-Eigenschaft) – u. a. in `test/store.test.js:115-298` und `test/sicherung.test.js:121-133`; welche genau,
  [OFFEN] bis zum Lauf.
- bleiben grün (Vorhersage): `test/scorm.test.js` (Format bleibt in AP 1 bei 1), Tests, die `fresh().migrated`
  vergleichen (`store.js` ändert sich erst in AP 2), `test/noten-umstellung.test.js:228-240` und
  `test/dreiklang-umstellung.test.js:278-300` (rufen `migrateNoten`/`migrateDreiklang` direkt; `dran.tonleitern`
  bleibt dort unberührt).

**AP 3 Skripte, Vergleich, Doku – 4 Skripte, 1 Testdatei, Doku**
- `docs/screens/ueberlauf.mjs:449, :459, :672`; `docs/screens/pruefung.mjs:50, :143, :164, :167, :184 (C1), :189,
  :200, :479` (und die Bildnamen mit `tonleitern-3`); `docs/screens/vergleich.mjs:109-110` (Option `--umbenannt`, B3);
  `docs/screens/qr-gegenprobe.py:45, :51` (Linktexte im Code – Probe-Links mit `tonleitern:5,akkorde:6`; bleiben als alte
  Links gültig, Bedeutung der Nummer neu; anpassen oder mit Satz belassen, C7).
- `test/screens.test.js` (neue Regel neben `:84-96`: keine Tonleitern-/Schritte-ID von Hand, nur über
  `renamed(…, RENAMED_SCHRITTE, …)` oder `PACKS`).
- Doku: `docs/ARCHITEKTUR.md` (u. a. `:1669-1670`), `docs/KONZEPT.md`, `README.md`, `CLAUDE.md` „Stand“,
  `docs/PLAN.md`, `LESSONS.md`, `HANDOFF.md`.
- Geprüft, ohne Treffer bzw. ohne Änderung erwartet: `docs/screens/spiel.mjs` (`renamed` `:332`, `:534` generisch),
  `uhr40.mjs`, `mebis.mjs`, `screenshots.mjs`, `motoren-glyphen.mjs`.

### Texte – Entwurf, nach Rückkehr von Sandra prüfen

Neue oder geänderte App-Texte der Welle 16 (Entscheidung 10.12.2026, Punkt 3: Entwürfe dürfen nach der Prüfung aus drei
Perspektiven live gehen; Sandra prüft sie danach; kommen auf `URLAUB/NACHPRUEFUNG.md`):
- Paket-Titel „Ganz- und Halbtonschritte“; Kurzname „Tonschritte“; Untertitel „Ganzton, Halbton und der Bauplan der
  Dur-Tonleiter“ (Abschnitt 6).
- Reiter „Lernen“: „Tonschritte“, mit Schlüsselwahl (Violin/Bass, wegen „Bauplan Dur“); der Reiter „Tonleitern“ hat
  danach keine Schlüsselwahl mehr (B4).
- „Tonschritte n“ überall, wo der Kurzname erscheint (Übungs-, Ergebnis-, Startseite, Engine `originText`) (B7).
- Stufen 1–3 von „Ganz- und Halbtonschritte“: Titel, Hinweise, Untertitel und statKeys wörtlich wie Tonleitern 1–3
  (Zusage 7, kein neuer Text); Tonleitern 1–10 tragen ihre bisherigen Titel mit neuer Nummer.
- Nach Fehlern in Schritt 2 von Intervalle 3/4: Empfehlung „Tonschritte 3 üben“ bzw. „Grundlagen wiederholen“ statt
  „Stufe 3 mit Hilfen üben“ (B1; Wortlaut aus den vorhandenen Mustern).
- Intervalle 3/4: „Dafür brauchst du: … · Ganz- und Halbtonschritte“ (aus `skill`, Entscheidung 9) und der Tipp
  „„Ganz- und Halbtonschritte“ hast du in der App noch nicht geübt.“ für alle, die Tonschritte nicht gespielt haben
  (B7); „Grundlagen wiederholen“ zu Intervalle 3/4 enthält Aufgaben aus `schritte-3`.
- Seite „Für Lehrkräfte“: neue Zeile „Ganz- und Halbtonschritte“, Tonleitern-Auswahl mit neuen Nummern und Titeln (B7).
- Rückfall nur nach Messung (C2, Risiko 3): `skill` von `schritte-3` kürzer „Ganz-/Halbtonschritte“ (ändert dann auch
  Tonleitern 1 und Hören; im Bericht).
- Doku: ARCHITEKTUR, KONZEPT („sieben Pakete“), README-Paketliste; Alt-Texte: keine neuen Bilder.

### 1. Kontext (aus dem Code; Plan: Stand `welle-15f` 41bdbf1, Zeilen nachgezogen auf ce18ffd)

- Die drei Stufen „Ganz- und Halbtonschritte“ sind `tonleitern-1` … `-3` (`src/packs/tonleitern.js:1015-1041`, Vorrat
  `ITEMS_1..3`, `stepQuestion`, Hilfen `planHelps(STEP_DEMO)`, `guess: true`, statKeys `stepStat` = „Halbton e'–f'“).
  Das Paket „Tonleitern“ hat 13 Stufen, Kanten `tonleitern-4/5/12/13 → tonleitern-3` (`:1003-1013`).
- „Intervalle“ steht in `PACKS` vor „Tonleitern“ (`src/packs/index.js:12`, Entscheidung Welle 11, 4). Intervalle 3/4
  haben deshalb `stepNeeds: [["intervall-2"], []]` – Schritt 2 (Halbtöne) ohne Grundlage, Kommentar
  `intervalle.js:569-571`; `repeat.needsOf`/Test `repeat.test.js:448-455` verlangen: Ziel einer Kante liegt im selben
  Paket weiter vorn oder in einem früheren Paket.
- Weitere Kanten auf die drei Stufen: `hoeren.js:174-175` (`hoeren-1/-2 → tonleitern-3`); auf spätere
  Tonleitern-Stufen: `dreiklang.js:404-409` (`tonleitern-9`, neunmal in sechs Zeilen, dazu `stepNeeds` in 9, 11, 13).
- Jahrgang (`src/klasse.js:52-57`): `tonleitern: 9` (J5), `13` (ab J6); Kommentar (`:30-31`) ordnet Mu5 „Ganz- und
  Halbtonschritt“ den Stufen 1–9 zu (darin 1–3).
- Umstellungen: `store.js` `migrate*` mit Marker in `migrated`, `fresh()` trägt alle sechs Marker (`:33-63`, Liste
  `:36`); Reihenfolge `migrateAll` (`:383-390`); Muster „ein Durchgang in neue Objekte“,
  `rep`/`basics`/`basicsOk`/`klasse.dran`/`klasseOffen` wandern mit (Regel W-C6), seit 15 C dazu `stoff` und `geuebt`
  (nicht in `fresh()`). `sicherung.js:98-100` kennt nur die sechs Marker (`FELD_OK.migrated` `:161`),
  `SICHERUNG_FORMAT = 1` (`:16`), Prüfreihenfolge in `readBackup`: Rahmen → Format (größer → „neuer“) → `standOk`
  (`:190-194`).
- Browser-Skripte nennen `tonleitern-1/-2/-3/-10/-12` von Hand (`ueberlauf.mjs:449, 459, 672`,
  `pruefung.mjs:143, 164, 167, 189, 200, 479`); Regel CLAUDE.md: Stufen früherer Bedeutung über
  `renamed(…, RENAMED_*, …)` (`spiel.mjs:332`). `vergleich.mjs` vergleicht je `level.id` und sät mit `level.no`
  (`:110`).
- (Plan 10.12., erledigt: 15 F und 15 G sind live.) 15 F änderte `store.js` (nur `useStorage`), `sw.js`, `app.js`,
  `stats.js`, `sicherung.js` (zusätzliche Konstanten), `lehrkraft.js`, `index.html`, CSS und Tests (je nur anhängen).
  Das mebis-Paket nimmt alle Dateien aus `PRECACHE` (`sw.js`) – eine neue Paketdatei dort genügt (dazu `PAKET_DATEIEN`
  in `src/mebis-paket.js`, Test verlangt Gleichheit mit `PRECACHE` ohne `./`).

### 2. Entscheidungen (Voreinstellung fett, je ein Grund)

1. **Wohin mit den drei Stufen?** a) **Eigenes Paket „Ganz- und Halbtonschritte“ (`schritte`, 3 Stufen) zwischen
   „Notenwerte und Pausen“ und „Intervalle“; „Tonleitern“ schrumpft auf 10 Stufen (alt 4–13 → 1–10).** b) In
   „Intervalle“ als Stufen 3–5. c) Nichts verschieben, nur Kanten `intervall-3/4 → tonleitern-3` und die Regel
   lockern. Grund für a): erfüllt „vorziehen“ (Sandra 26.11.) mit genau einer Umbenennung (Tonleitern).
2. **Paket-ID `schritte`, Stufen `schritte-1..3`, Kurzname `short: "Tonschritte"`**. Grund: kurzer Link
   (`dran=schritte:3`), kurze Aufzählung.
3. **Umstellung alter Stände: reine Umbenennung in einem Durchgang (`RENAMED_SCHRITTE`), kein Merker `offen` nötig**.
   Grund: jede alte Stufe behält genau ihre Vorgängerin; nur die neue `tonleitern-1` (alt 4) ist als erste Stufe immer
   offen – mehr, nie weniger.
4. **Tonleitern-Code bleibt in `tonleitern.js`, `schritte.js` ist dünn (importiert `ITEMS_1..3`, `stepQuestion`,
   `pickStep`, `planHelps`, `STEP_DEMO`, `planBoard`-Teile)**. Grund: kleinster Diff.
5. **Reiter „Lernen“: neuer Reiter „Tonschritte“ (id `schritte`), dorthin ziehen die beiden Tafeln „Bauplan Dur“
   (Violin, Bass) um; Tonleitern behält die übrigen fünf**. Grund: „jedes Paket hat seinen Reiter, kein Reiter leer“.
6. **Alte Lehrkraft-Links mit `dran=tonleitern:n` werden mit den neuen Nummern gelesen; n = 11–13 → ungültig
   (vorhandener Hinweis), kein Umrechnen in `parseLink`**. Grund: wie Welle 12 für `noten`; verteilte Links gibt es vor
   dem Kollegentest nicht.
7. **`SICHERUNG_FORMAT` 1 → 2**. Grund: der neue Marker `"schritte-neu"` wäre für eine ältere App „keine Sicherung“;
   mit Format 2 sagt sie „neuere Version“. Alte Dateien (Format 1, `test/sicherung-alt.json`) laden weiter.
8. **`schritte` nicht in `NEU_SEIT_W14`**. Grund: die Umstellung trägt ihn aus `tonleitern` ein.
9. **Texte von Intervalle 3 unverändert**. Grund: Sandra 26.11. „Wortlaut unverändert“; „Dafür brauchst du: … · Ganz-
   und Halbtonschritte“ ergänzt sich aus `skill`. Siehe Nachtrag B1 und B7: Empfehlung nach Fehlern in Schritt 2,
   Tipp „… hast du in der App noch nicht geübt.“ und „Tonschritte n“ ändern trotzdem Texte rund um Intervalle 3/4.
10. **Name „Welle 16“** (Koordinator).

### 3. Genaue Formen

**Paket `src/packs/schritte.js`** (neu): `{ id: "schritte", title: "Ganz- und Halbtonschritte", short: "Tonschritte",
subtitle: <Entwurf, Abschnitt 6>, levels, learn: [Bauplan Dur treble, Bauplan Dur bass], blitz: null }`. Stufen
`schritte-1..3` mit `no` 1..3 = heutige Tonleitern 1–3 (Titel, Hinweise, Untertitel, `example`, `question`, Hilfen,
Vorführung, `guess: true`, statKeys wörtlich gleich). `VORAUSSETZUNGEN`: `1: { needs: ["noten-5", "noten-10"], guess }`,
`2: { needs: ["noten-12"], guess }`, `3: { needs: ["noten-12", "noten-14"], guess, skill: "Ganz- und Halbtonschritte" }`.

**`PACKS`** (`index.js`): `[noten, notenwerte, schritte, intervalle, tonleitern, dreiklang, hoeren]`. `LEARN_TABS`:
`…, { id: "notenwerte" }, { id: "takt" }, { id: "schritte", label: "Tonschritte" }, { id: "intervalle" }, …`. `sw.js`:
`"./src/packs/schritte.js"` in `PRECACHE`, Cache `notenheld-v0.2.0-25` (Plan: `-23`; Abgleich).

**Tonleitern** (10 Stufen `tonleitern-1..10` = alt 4–13, Hinweise/Titel unverändert). `VORAUSSETZUNGEN` neu:
`1: { needs: ["schritte-3", "noten-12"], stepNeeds: [["schritte-3"], ["noten-12"]] }`, `2: { needs: ["schritte-3",
"noten-12", "noten-14"], skill: "Dur-Tonleitern" }`, `5: { needs: ["tonleitern-2"] }`, `6: { needs: ["tonleitern-2"],
skill: "Vorzeichen der Dur-Tonleitern" }`, `9: { needs: ["intervall-2", "schritte-3"], stepNeeds: [["intervall-2"],
["schritte-3"]] }`, `10: { needs: ["intervall-2", "schritte-3"] }` (3, 4, 7, 8 ohne Eintrag: Voreinstellung = nächste
frühere Stufe ohne Hilfen).

**Kanten anderer Pakete**: `intervalle.js` `3: { needs: ["intervall-2", "noten-12", "schritte-3"], stepNeeds:
[["intervall-2"], ["schritte-3"]] }`, `4: { needs: ["intervall-2", "noten-12", "noten-14", "schritte-3"], stepNeeds:
[["intervall-2"], ["schritte-3"]], skill unverändert }` (5–7 unverändert). `hoeren.js` 1, 2: `["schritte-3"]`.
`dreiklang.js` 9–14: `tonleitern-9` → `tonleitern-6` (auch in `stepNeeds` 9, 11, 13). Kommentar `repeat.js:425-427`
auf Hören 3 beziehen (Nachtrag B1: allgemein beschreiben, ohne Bezug auf Hören 3).

**Jahrgang** (`klasse.js`, Reihenfolge wie `PACKS`):
- `D5 = { noten: 15, notenwerte: 10, schritte: 3, intervalle: 2, tonleitern: 6, dreiklang: 0, hoeren: 4 }`
- `D6 = { …, schritte: 3, intervalle: 4, tonleitern: 10, dreiklang: 8, hoeren: 10 }`, `D7` wie D6 mit `dreiklang: 14`;
  `mug` unverändert.
- Link: `dran=schritte:n` (0–3), `tonleitern:n` (0–10); `buildLink` nennt beide nur bei Abweichung. Längsten Link neu
  messen (ARCHITEKTUR `:1669-1670` „148 Zeichen, Version 8“ und `test/packs/hoeren.test.js:875-892` nachziehen).

**Umstellung** (`store.js`): `MIGRATION_SCHRITTE = "schritte-neu"`; `RENAMED_SCHRITTE` (13 Einträge: tonleitern-1..3 →
schritte-1..3, tonleitern-4..13 → tonleitern-1..10); `DRAN_SCHRITTE(n) = { schritte: Math.min(n, 3), tonleitern:
Math.max(n - 3, 0) }` (n > 13 wie 13). `migrateSchritte(s)`: nur ohne Marker; ein Durchgang in neue Objekte; `levels`
ganzer Eintrag unter neuer ID (Kollision → `mergeLevel`), `current` nach Tabelle; `rep`, `basics`, `basicsOk`,
`geuebt` Schlüssel umbenennen; `stoff` abbilden, Reihenfolge bleibt, Doppelte raus; `klasse.dran`/`klasseOffen`:
`tonleitern` ganze Zahl ≥ 0 → `DRAN_SCHRITTE(n)` (vorhandenes `schritte` → Maximum), unbrauchbarer Wert bleibt;
`notes`, `xp`, Serie, `sprueche`, `vz` bleiben; Marker setzen. `fresh().migrated` sieben Marker; `migrateV1` lässt ihn
stehen. Reihenfolge `migrateAll`: `…, migrateDreiklang, migrateSchritte, migrateWiederholen, migrateKlasseOffen`.
`sicherung.js`: `MARKER` + `MIGRATION_SCHRITTE`, `SICHERUNG_FORMAT = 2`. Kein neues Spielstand-Feld.

### 4. Zusagen (jede als Test über alle Zustände, mit Gegenprobe)

Je Zusage: Zustandsraum · Testdatei · benannte Gegenprobe (in einer Kopie des Repos; bleibt sie grün, wird sie zum Test).
Neu gefasst nach der Planprüfung 12.12.2026 (B3); Inhalt der Zusagen 1–7 wie im Plan vom 10.12.

1. **Einträge wandern:** Sterne, beste Runde, Runden, `last`/`day`, Merker `offen` jeder alten Tonleitern-Stufe stehen
   danach unter der neuen ID; andere Pakete unverändert. · Raum: jede der 13 alten IDs einzeln mit vollem Eintrag, ohne
   Eintrag, mit nur `offen: true`; Kollision (alte `tonleitern-4` und schon vorhandene `tonleitern-1`, alte
   `tonleitern-1` und vorhandene `schritte-1`); dazu je ein Eintrag in jedem anderen Paket. · `test/schritte-umstellung.test.js`
   · Gegenproben: `put` ohne `mergeLevel` (Kollision verliert Runden); `RENAMED_SCHRITTE` mit `tonleitern-13` →
   `tonleitern-9` (um eins verschoben).
2. **Was offen war, bleibt offen:** offen_neu ⊇ umbenannt(offen_alt) ∪ {`tonleitern-1`}, gemessen mit `isUnlocked` alt
   (13 Stufen) gegen neu. · Raum (Risiko 4: nicht 3^13 × alles, sondern begründete Aufzählung): `isUnlocked`
   (`store.js:506-516`) liest nur `unlockAll`, `played`, `offen`, `no ≤ klasseOffenBis` und `best` der Vorgängerin
   (`unlockedBy`, `store.js:481-487`; Tonleitern und Schritte haben kein `requires`). Stufen hängen also nur über
   „Vorgängerin ≥ 8“ zusammen. Deshalb: (a) alle 2^13 = 8192 Ketten „best ≥ 8 ja/nein“ der 13 alten Stufen (gespielt,
   best 9 bzw. 5), ohne Jahrgang, `unlockAll` aus; (b) je alte Stufe einzeln: Eintrag fehlt / nur `offen: true` /
   gespielt mit best < 8 (13 × 3); (c) `klasse.dran.tonleitern` 0…13 × `klasseOffen.tonleitern` 0…13 × `unlockAll`
   {aus, an} × Jahrgang {keiner, 5, 6, 13} × Zweig {ohne, mug} auf drei Ketten (leer, alle ≥ 8, nur alt 1–3 ≥ 8) =
   14 · 14 · 2 · 4 · 2 · 3 = 9408 Stände. Jahrgang 7–12 lesen für Tonleitern dieselben Zahlen wie 6 (`D6`/`D7`), der
   Zweig ändert Tonleitern nicht (`mug` nur Intervalle, Dreiklänge). · `test/schritte-umstellung.test.js` · Gegenproben:
   `DRAN_SCHRITTE` ohne `Math.max(…, 0)` (negative Marke); `offen` beim Umbenennen weggelassen.
3. **Kasten und Merker:** `rep`, `basics`, `basicsOk`, `geuebt`, `stoff` unverändert unter neuer ID, keine Fälligkeit
   verschoben. · Raum: je Feld jede der 13 alten IDs; Kollision je Feld (B5: `mergeRep`, `minDay`, späterer Tag);
   Feld fehlt, falsche Form (keine Liste bzw. kein Objekt, Nicht-Zeichenketten in `stoff`), Doppelte in `stoff`. ·
   `test/schritte-umstellung.test.js` · Gegenproben: `rep` ohne `mergeRep`; `stoff` ohne „Doppelte raus“; `geuebt`
   nicht umbenannt; leeres `stoff`/`geuebt` angelegt, wo das Feld fehlte.
4. **Jahrgang:** `dran`/`klasseOffen` nach `DRAN_SCHRITTE`; die alten Voreinstellungen landen genau auf
   `dranFor(j, zweig)` (J5: `tonleitern` 9 → `schritte` 3, `tonleitern` 6; ab J6: 13 → 3 und 10 – keine Sonderregel
   nötig); kein zweiter Dialog nur für die Voreinstellung (B6); `vz` bleibt. · Raum: `dran.tonleitern` 0…13, fehlend,
   unbrauchbar (`"7"`, −1, 1,5, `null`) × vorhandenes `schritte` (fehlt, 0, 2, 3, unbrauchbar) × Jahrgang 5…13 × Zweig;
   dasselbe für `klasseOffen`. · `test/schritte-umstellung.test.js` · Gegenproben: `DRAN_SCHRITTE` mit `n - 2`;
   vorhandenes `schritte` nicht als Maximum; `vz` beim Neuaufbau von `klasse` vergessen.
   **Genaue Form (vor dem Bau festgelegt, Regel CLAUDE.md; Startwert Opus 12.12.2026, Prüfer bestätigt):**
   - `klasse.dran.tonleitern` ist eine ganze Zahl n ≥ 0 → danach `dran.schritte = max(vorhandenes schritte, wenn ganze
     Zahl ≥ 0, sonst –; min(n, 3))` und `dran.tonleitern = max(n − 3, 0)`.
   - `dran.tonleitern` fehlt oder ist unbrauchbar → `dran` bleibt, wie es ist; **`dran.schritte` wird nicht angelegt**
     (fehlt). Gelesen wird nur über `klasse.dranBis` (`klasse.js:187-197`; im Spielstand über `store.klasseDran`/
     `klasseOffenBis`): ein fehlender Schlüssel ergibt 0, weil `schritte` nicht in `NEU_SEIT_W14` steht
     (Entscheidung 8). Vorher las `dranBis` für `tonleitern` ebenfalls 0 – es öffnet sich also weder mehr noch weniger.
   - `klasseOffen` (Marke) nach derselben Regel; gelesen nur über `store.klasseMarke` (ganze Zahl > 0 zählt).
   - Links: `parseLink` beginnt mit `dranFor(j, zweig)` (`klasse.js:123`); ein Link ohne `schritte` bekommt daher die
     Voreinstellung des Jahrgangs, ein gespeichertes `klasse.dran` aus einem Link hat immer beide Schlüssel.
5. **Einmal und in der Kette:** zweites Laufen ändert nichts; `current` für alle 13 alten Werte; v1-Stand; Kette aller
   Fassungen; `load` mit echten `PACKS`. · Raum: Marker-Listen jeder Fassung (v1, vor W7, vor W11, vor W12, vor W13,
   vor W16) × `current` alle 13 alten Tonleitern-IDs und je eine ID jedes anderen Pakets. · `test/schritte-umstellung.test.js`
   · Gegenproben: Marker nicht gesetzt (zweiter Lauf benennt `tonleitern-1` erneut um); `migrateSchritte` in
   `migrateAll` vor `migrateTonleitern` (alte Welle-8-Nummern würden doppelt verschoben).
6. **Sicherung:** 17 Stände aus `test/sicherung-alt.json` → Sicherung → `readBackup` gleich; `format === 2`; Format 3 →
   „neuer“; unbekannter Marker → „keine“; Format ≥ 2 ohne `schritte-neu` → „keine“ (C4); mebis-`suspend_data` mit
   Format 1 lädt, Format 2 im alten Paket → „neuer“, nichts geschrieben (C5). Startwert: eine Datei mit Format 1 **und**
   Marker `schritte-neu` wird gelesen wie bisher (der Rahmen der Tests, `sicherung.test.js:146`, baut so eine Datei;
   eine ältere App erzeugt sie nie). · Raum: 17 Fälle × {Format 1, 2, 3}, Marker-Listen mit/ohne `schritte-neu`. ·
   `test/sicherung.test.js`, `test/scorm.test.js`, `test/views/stats.test.js:571, :644` · Gegenproben:
   `SICHERUNG_FORMAT` bleibt 1; `MARKER` ohne `MIGRATION_SCHRITTE`; Prüfung „Format ≥ 2 braucht den Marker“
   weggelassen.
7. **statKeys:** die drei Stufen liefern statKeys wörtlich wie bisher (`stepStat`, „Halbton e'–f'“), `notes`
   unverändert. · Raum: jeder Eintrag von `ITEMS_1..3` (je Stufe der ganze Vorrat). · `test/packs/schritte.test.js` ·
   Gegenprobe: `stepStat` in `schritte.js` neu geschrieben (Bindestrich statt Halbgeviertstrich).
8. **Alte Links (Entscheidung 6) öffnen mehr, schließen nie:** `dran=tonleitern:n` wird mit den neuen Nummern gelesen;
   n = 11…13 → `parseLink` = `null` (vorhandener Hinweis). · Raum: n = 0…13 × vorhandener Stand (frisch; umgestellter
   Stand mit `dran.tonleitern` alt 0…13 und Marke; drei Ketten aus Zusage 2) × Jahrgang {5, 6, 13} × Zweig; Prüfung:
   nach `parseLink` + `setKlasse` ist die Menge offener Stufen ⊇ vorher (`setKlasse` hebt die Marke nur,
   `store.js:566-578`). · `test/klasse.test.js` (`parseLink` n = 0…13, AP 1) und `test/schritte-umstellung.test.js`
   (umgestellte Stände, AP 2) · Gegenproben: `parseLink` ohne Grenze `levelCount` (n = 11 gültig); `setKlasse` ohne
   `raiseKlasseOffen` des bisherigen `klasse`.
9. **Dialog nach der Umstellung (B6):** Voreinstellung: `sameKlasse(umgestellt.klasse, parseLink("#klasse=j[&zweig=mug]"))`
   ist wahr (kein Dialog, `app.js:228`). Ein bestätigter Link, dessen `tonleitern` von der alten Voreinstellung des
   Jahrgangs abwich (alt n ≠ 9 bzw. 13), ergibt beim erneuten Öffnen desselben alten Links `sameKlasse` falsch – der
   Dialog öffnet erneut (gewollt; der Link liest `schritte` aus der Voreinstellung und `tonleitern:n` neu; gilt auch
   für die Klasse im mebis-Paket, `app.js:254`). Weicht der Link nur in anderen Paketen ab, bleibt `sameKlasse` wahr. ·
   Raum: j 5…13 × Zweig × alt n 0…13 × ein weiteres Paket abweichend ja/nein. · `test/schritte-umstellung.test.js`; Satz in ARCHITEKTUR (AP 3) · Gegenprobe:
   `DRAN_SCHRITTE` lässt `tonleitern` unverändert (dann wäre auch die Voreinstellung „anders“).

### 5. Bestehende Tests („geändert (Welle 16)“, je mit Stelle) – ersetzt durch die Dateizuordnung im Abgleich

Plan 10.12. (Zeilen Stand 41bdbf1; verschobene Zeilen im Abgleich): `test/repeat.test.js:355-425, 548, 155-166,
222-224, 368-369, 398, 414, 516-526, 676, 707-709, 738-751, 1089`; `test/noten-paket.test.js:138-143`;
`test/packs/hoeren.test.js:769`; `test/hoeren-stummel.js:12`; `test/hoeren-jahrgang.test.js:171, 186`;
`test/klasse.test.js:59-65, 90, 105, 173, 205-207`; `test/store.test.js:559-566, 197-271, 344, 731`;
`test/sicherung.test.js:71-72, 163, 308, 121-133`; `test/noten-umstellung.test.js:322`;
`test/dreiklang-umstellung.test.js:68, 428ff`; `test/views/home.test.js:26-45, 127, 165-170, 345-373, 504-505`;
`test/views/practice.test.js:168, 275, 360-382, 409, 435-437`; `test/engine.test.js:276, 438 (jetzt 440), 527 (jetzt
529)`; `test/repeat.sim.test.js:106, 117`; `test/packs/dreiklang.test.js` (1 Stelle, `:926`);
`test/packs/tonleitern.test.js` (Indizes; Stufen-1–3-Tests → `schritte.test.js`); `test/views/learn.test.js:70-72, 91`;
`test/screens.test.js:84`. Unverändert: Tests zu Intervallen, Noten, Notenwerten, Dreiklang-/Hören-Vorräten,
`test/packs/intervalle.test.js`.

### 6. Texte (Plan 10.12.) – gesammelt in „Texte – Entwurf, nach Rückkehr von Sandra prüfen“ oben

- Paket-Titel „Ganz- und Halbtonschritte“; Kurzname „Tonschritte“; Untertitel „Ganzton, Halbton und der Bauplan der
  Dur-Tonleiter“.
- Reiter „Lernen“: „Tonschritte“.
- Doku: ARCHITEKTUR, KONZEPT („sieben Pakete“), README-Paketliste.
- Rückfall bei 320 × 640 (Risiko 3): `skill` von `schritte-3` kürzer „Ganz-/Halbtonschritte“ – nur nach Messung, im
  Bericht.
- Alt-Texte: keine neuen Bilder.

### 7. Arbeitspakete (Plan 10.12.) – ersetzt durch den Nachtrag und die Dateizuordnung im Abgleich

- AP 1 Paket und Tonleitern 10 – `src/packs/schritte.js` (neu), `src/packs/tonleitern.js`, `src/packs/index.js`,
  `src/views/learn.js`, `sw.js` (+ `src/mebis-paket.js` `PAKET_DATEIEN`), Tests `test/packs/schritte.test.js` (neu),
  `test/packs/tonleitern.test.js`, `test/views/learn.test.js`, `test/sw.test.js`, `test/mebis-paket.test.js`.
- AP 2 Kanten und Jahrgang – `src/packs/intervalle.js`, `src/packs/hoeren.js`, `src/packs/dreiklang.js`,
  `src/klasse.js`, `src/repeat.js` (Kommentar); Tests `test/repeat.test.js`, `test/noten-paket.test.js`,
  `test/packs/hoeren.test.js`, `test/hoeren-stummel.js`, `test/klasse.test.js`, `test/hoeren-jahrgang.test.js`,
  `test/views/home.test.js`, `test/views/practice.test.js`, `test/engine.test.js`, `test/repeat.sim.test.js`,
  `test/packs/dreiklang.test.js`, `test/views/lehrkraft.test.js` (anhängen).
- AP 3 Umstellung und Sicherung – `src/store.js`, `src/sicherung.js`; Tests `test/schritte-umstellung.test.js` (neu),
  `test/store.test.js`, `test/sicherung.test.js`, `test/sicherung-faelle.js`, `test/noten-umstellung.test.js`,
  `test/dreiklang-umstellung.test.js`.
- AP 4 Skripte, Vergleich, Doku – `docs/screens/ueberlauf.mjs`, `pruefung.mjs`, `vergleich.mjs` (Option
  `--umbenannt`), `test/screens.test.js`, ARCHITEKTUR, KONZEPT, README, CLAUDE.md „Stand“, PLAN, LESSONS.

Reihenfolge AP 1 → (AP 2 ∥ AP 3) → AP 4.

### 8. Prüfung

- Je AP: `npm test`, jede Testdatei einzeln mit `timeout` (Umstellungs-Tests < 60 s).
- `vergleich.mjs ce18ffd` (Plan: „main nach 15 F“): ohne Mapping erwartete Unterschiede nur in Tonleitern; mit
  `--umbenannt RENAMED_SCHRITTE` **0** (Planprüfung 12.12., B2: gewählt ist die Abbildung, keine Liste erlaubter
  Unterschiede). Die Option bildet drei Dinge ab: die Schlüssel der Spur (`level.id|…`), den Samen (neue Seite sät mit
  der alten `no`) und die Stufen-IDs im Ergebnis der Runde (`log[].id`, `engine.js:1004`; das Ergebnis ist der letzte
  Eintrag jeder Spur, `vergleich.mjs:123`). Warum dann nichts anderes abweicht: Die Spur (`snap`, `vergleich.mjs:104`)
  hält nur Notenzeile, Rückmeldung, Knöpfe, Markierungen, Klaviatur, „Nächste Aufgabe“, Zähler, Punkte, Eingabe, Hilfen
  und Fokus einer Runde **einer** Stufe fest; `startRound` bekommt dort keine Pakete, nur `fresh()`. Kurzname und
  Nummer („Tonschritte n“, `originText`, `engine.js:137`) zeigt die Engine nur in gemischten Runden (`engine.js:855`),
  die die Spur nicht spielt; Voraussetzungen, Empfehlung nach Fehlern, „Dafür brauchst du“, Tipp und „Grundlagen
  wiederholen“ (Nachtrag B1/B7) entstehen in Ansichten und `repeat.js`, nicht in der Engine (`grep needs
  src/engine.js`: kein Treffer). Diese Änderungen prüfen `test/views/practice.test.js`, `test/views/home.test.js`,
  `test/repeat.test.js`, `test/views/lehrkraft.test.js` und die Browser-Läufe, nicht `vergleich.mjs`. [OFFEN] bis zum
  Lauf in AP 3, ob eine Aufgabe, Hilfe oder Rückmeldung der umgezogenen Stufen Stufen-ID oder -Nummer der App trägt
  (die Texte in `tonleitern.js` nennen nur Tonleiterstufen wie „3. Stufe“).
- Gegenproben in Repo-Kopie (Kante entfernt, `D5.schritte` 0, `LEARN_TABS` ohne `schritte`, `sw.js` ohne Datei,
  `MARKER`/`fresh()` ohne Marker …); grüne → Test.
- Browser: `ueberlauf.mjs` 320 + 420 (Startkarte Intervalle 3, Tonleitern 9, acht Reiter, Lehrkraft-Seite),
  `pruefung.mjs` nach `/tmp/notenheld-pruefung-w16/`; dazu `mebis.mjs` in drei Motoren (Auftrag). Erst nach AP 3
  (Abgleich: Skripte nennen bis dahin alte IDs).
- Unabhängige Prüfung (Fable, sonst Opus) aus drei Perspektiven; Push nach Entscheidung 10.12., Punkt 2.

### 9. Risiken

1. ~~Rebase auf 15 F~~ – entfällt (Zweig ab ce18ffd); `SICHERUNG_FORMAT` 2 erst in Welle 16.
2. Alte Links `tonleitern:11–13` werden ungültig.
3. 320 × 640: längere Zeile „Dafür brauchst du“ auf Intervalle 3.
4. Umstellungs-Tests über 3^13 Stände langsam → Teilmenge mit Begründung (aufgezählt in Zusage 2, Planprüfung 12.12.).
5. `vergleich.mjs` ohne Mapping zeigt erwartete Tonleitern-Unterschiede.
6. Acht Reiter in „Lernen“ bei 320 px.
7. Zusage „Jahrgang öffnet, schließt nie“: nach Umstellung genau `tonleitern-1` (alt 4) zusätzlich offen.

### Nachtrag: Planprüfung (unabhängiger Opus, 10.12.2026) und Korrekturen (Koordinator, Startwerte nach Sandras Regel 08.12.2026)

Prüfung: A3 B7 C8, „baubar nach Korrektur“. Alles unten gilt **vor** den Abschnitten 1–9, wo es ihnen widerspricht.
Zeilen auf ce18ffd nachgezogen; die vollständige Dateizuordnung steht im Abgleich.

**Arbeitspakete neu (ersetzt Abschnitt 7, Lösung A3 a), nacheinander, nicht parallel):**
- **AP 1 Paket, Kanten, Jahrgang (alle Quellteile außer Umstellung):** `src/packs/schritte.js`, `tonleitern.js`
  (exportiert `stepQuestion`, `planHelps`, `STEP_DEMO`, `pickStep`, `planBoard`, ITEMS_1..3 – C8), `index.js`,
  `src/views/learn.js`, `intervalle.js`, `hoeren.js`, `dreiklang.js` (alle neun `tonleitern-9` → `tonleitern-6`),
  `klasse.js`, `repeat.js`, `sw.js`, `src/mebis-paket.js` (`PAKET_DATEIEN`, `schritte.js` an derselben Stelle wie in
  `PRECACHE` – C6). Tests: alle Testdateien, die **nicht** AP 2 gehören, inkl. `test/sprueche.test.js` (A1: `no`
  8→5, 10→7, 11→8, Testtitel), `test/views/lehrkraft.test.js:35,37` (`tonleitern: 13` → 10), `test/qr.test.js:118`
  (Kommentar, C7). Am Ende von AP 1 dürfen nur Tests in den AP-2-Dateien rot sein; die Liste der roten Tests steht im
  Bericht.
- **AP 2 Umstellung und Sicherung:** `src/store.js`, `src/sicherung.js`, `src/scorm.js` (nur Kommentar `:3-4`, A2);
  Tests `test/schritte-umstellung.test.js` (neu), `test/store.test.js`, `test/sicherung.test.js`,
  `test/sicherung-faelle.js`, `test/scorm.test.js` (`:126` → „suspend_data nutzt `SICHERUNG_FORMAT`“ + Test:
  mebis-Stand mit Format 1 lädt; Test: Stand Format 2 im alten Paket = „neuer“, nichts geschrieben – C5),
  `test/noten-umstellung.test.js`, `test/dreiklang-umstellung.test.js`, `test/noten-paket.test.js` (`:191-199, 272`),
  `test/hoeren-jahrgang.test.js` (`:171-186`). Danach `npm test` ganz grün.
- **AP 3 Skripte, Vergleich, Doku:** wie altes AP 4, dazu `docs/screens/qr-gegenprobe.py` (Kommentar, C7),
  `pruefung.mjs:184` (Plan: `:173`; C1), Regel in `test/screens.test.js`: keine Tonleitern-/Schritte-ID von Hand, nur
  über `renamed(…, RENAMED_SCHRITTE, …)` oder `PACKS`.
- Jeder Agent erstellt die Liste betroffener Testzeilen selbst neu mit `grep -rn
  'tonleitern\|MIGRATION_\|migrateAll\|levels\[' test/ docs/screens/` (B2; die Liste der Prüfung ist Startpunkt:
  store.test 76-83, 115-191, 277-286, 578-601, 766-778; repeat.test 69-99, 534-535, 573, 731-732, 822, 863-864,
  1131-1137; home.test 139-182, 479-501; practice.test 182-184, 284-322, 419, 523; klasse.test 34, 266;
  noten-umstellung 231-235, 284, 329-340; dreiklang-umstellung 63, 136, 281-288, 387, 409-414, 440-451; engine.test
  546-552 (Plan: 544-550); packs/hoeren.test 39; learn.test 104; sicherung.test 169-173, 330-341) und ordnet jede
  Zeile genau einem AP zu.

**Entscheidungen zu den Befunden:**
- **B1:** Die Änderung wird angenommen (Zweck der Welle: Ganz-/Halbtonschritte sind die Grundlage für Schritt 2).
  Intervalle 3 und 4: `stepNeeds: [["intervall-2"], ["schritte-3"]]`. Nach Fehlern in Schritt 2 heißt die Empfehlung
  künftig „Tonschritte 3 üben“ bzw. „Grundlagen wiederholen“ statt „Stufe 3 mit Hilfen üben“ → in die Texte-Liste
  (Abschnitt 6). Die Sonderregel in `repeat.js:432/451` (Schritt ohne Grundlage) bleibt, mit Test über ein
  Probe-Paket; der Kommentar beschreibt die Regel allgemein (kein Bezug auf Hören 3). Tests `repeat.test.js:731-732`,
  `practice.test.js:284-293, 318-322` „geändert (Welle 16)“.
- **B3:** `vergleich.mjs --umbenannt RENAMED_SCHRITTE`: neue Seite sät mit der **alten** `no` (Umkehrung der Tabelle),
  Schlüssel werden abgebildet; dann 0 Unterschiede erwartet. Ergänzt (Planprüfung 12.12., B2): auch die Stufen-IDs in
  `log` des Ergebnisses werden abgebildet; Begründung und Grenzen in Abschnitt 8.
- **B4:** Reiter „Tonleitern“ verliert die Schlüsselwahl (Violin/Bass), „Tonschritte“ bekommt sie → in Abschnitt 6;
  Test „schritte mit Schlüsselwahl, tonleitern ohne“.
- **B5:** Umstellung: Kollision bei `levels` über das Muster `put` aus `migrateNoten` (`store.js:211`, Plan: `:208`;
  behält `offen`/`last`/`day`), `rep` über `mergeRep`, `basicsOk` über `minDay`, `basics` und `geuebt` späterer Tag;
  `stoff`/`geuebt` nur umstellen, wenn vorhanden und in richtiger Form (Liste bzw. Objekt), keine leeren Felder
  anlegen, Nicht-Zeichenketten unverändert lassen. Je Fall Test + Gegenprobe.
- **B6:** Zusage 4 eng: „kein zweiter Dialog“ nur für die Voreinstellung des Jahrgangs. Ein bestätigter eigener Link
  mit `dran=tonleitern:n` öffnet nach der Umstellung erneut den Dialog (Bedeutung der Nummer hat sich verschoben) –
  als Test festgehalten, Satz in ARCHITEKTUR.
- **B7:** In Abschnitt 6 zusätzlich: „Tonschritte n“ überall, wo `pack.short` erscheint (Übungs-/Ergebnis-/Startseite,
  Engine); neue Zeile „Ganz- und Halbtonschritte“ auf der Lehrkraft-Seite, Tonleitern-Auswahl mit neuen
  Nummern/Titeln; Tipp „„Ganz- und Halbtonschritte“ hast du in der App noch nicht geübt.“ auf Intervalle 3/4 für alle,
  die Tonschritte nicht gespielt haben; „Grundlagen wiederholen“ zu Intervalle 3/4 enthält Aufgaben aus `schritte-3`.
  Der Prüfer sieht alles im Browser an.
- **C2:** Für den ersten Bildschirm bei 320 × 640 `reasonText` („Tipp: …“) über den Startknöpfen messen, auf
  Intervalle 3 und 4. Rückfall „Ganz-/Halbtonschritte“ nur, wenn die Messung es verlangt (ändert dann auch
  Tonleitern 1 und Hören – im Bericht).
- **C3:** Längster Link ca. 157 Zeichen → QR Version 9 (`qr.js` kann bis 10, `MAX_VERSION` `:26`); messen,
  ARCHITEKTUR `:1669-1670` (Plan: `:1562`) und `test/packs/hoeren.test.js:875-892` nachziehen, QR bei 320 px ansehen.
- **C4:** Ja: Format ≥ 2 ohne Marker `schritte-neu` → „keine Sicherung“ (Test + Gegenprobe).
- **C6:** ~~Cache-Nummer nach dem Rebase auf 15 F festlegen (15 F +1).~~ Erledigt: `notenheld-v0.2.0-25` (15 G = -24).

### Umgesetzt AP 1 (Paket, Kanten, Jahrgang)
Opus (Bau), 12.12.2026, Zweig `welle-16`, Basis 1a17741. Commits: 5aac0a1 (Bau und Tests), 9f5a25c (Gegenprobe-Lücke
geschlossen, Test „Für Lehrkräfte“).
- **Gebaut:** `src/packs/schritte.js` (neu; Stufen `schritte-1..3`, Titel/Hinweise/Untertitel/Aufgaben/Hilfen/statKeys
  wörtlich wie Tonleitern 1–3 – Stufenliste per `diff` gegen ce18ffd geprüft: gleich; Lerntafeln „Bauplan Dur“ Violin
  und Bass; `short: "Tonschritte"`, Untertitel „Ganzton, Halbton und der Bauplan der Dur-Tonleiter“);
  `tonleitern.js` 10 Stufen, `VORAUSSETZUNGEN` wie Abschnitt 3, exportiert `stepQuestion`, `STEP_DEMO`, `planHelps`,
  `planBoard`, dazu `find` und `check` (von `schritte.js` gebraucht); `PACKS` `[noten, notenwerte, schritte,
  intervalle, tonleitern, dreiklang, hoeren]`; `LEARN_TABS` mit `{ id: "schritte", label: "Tonschritte" }` vor
  „Intervalle“ (Schlüsselwahl folgt aus `clef` der Tafeln: „Tonschritte“ mit, „Tonleitern“ ohne); Kanten
  `intervalle.js` 3/4 (`needs` + `stepNeeds` → `schritte-3`), `hoeren.js` 1/2 → `schritte-3`, `dreiklang.js` 9–14
  `tonleitern-9` → `tonleitern-6` (neun Stellen); `klasse.js` D5/D6/D7 mit `schritte: 3`, Tonleitern 6 bzw. 10;
  `sw.js` Cache `notenheld-v0.2.0-25`, `./src/packs/schritte.js` nach `notenwerte.js` in `PRECACHE` und
  `PAKET_DATEIEN`; Kommentare `repeat.js` (Sonderregel allgemein), `practice.js:33, :92`, `engine.js:350`,
  `home.js:93`, `klasse.js:30-31, :34-35, :145`, `hoeren.js:172-173`, `intervalle.js:569-571`.
- **Entscheidungen beim Bau (leicht rückgängig zu machen):**
  1. Die übrigen Kommentare in `tonleitern.js` nennen die Stufen weiter in alter Zählung (1–13); der Kopf der Datei
     sagt das mit der Abbildung (Stufe n alt = `tonleitern-(n − 3)`, 1–3 = `schritte-1..3`). Grund: kleinster Diff,
     keine Verwechslung im Code.
  2. `test/packs/tonleitern.test.js` behält die Tests der früheren Stufen 1–3 (über `L = [...schritte.levels,
     ...tonleitern.levels]`, `byId(n)` = alte Stufe n, Satz im Kopf der Datei) statt sie nach `schritte.test.js` zu
     verschieben; `schritte.test.js` prüft Paketform, Texte, Zusage 7, Kanten und Tafeln. Schleifen über
     `tonleitern.levels`/`tonleitern.learn` laufen jetzt über alle 13 Stufen bzw. alle Tafeln (sonst wären die drei
     Stufen still aus den Prüfungen gefallen).
  3. `test/repeat.test.js` und `test/views/practice.test.js`: alle Tonleitern-IDs per Tabelle umgeschrieben (alt 1–3
     → `schritte-n`, alt n → `tonleitern-(n − 3)`), Satz im Kopf der Datei; inhaltliche Änderungen einzeln markiert.
  4. Plan-Text „Halbton e'–f'“ (Zusage 7): `stepStat` liefert ohne Oktavstriche „Halbton e–f“ (Code gilt, Test
     prüft das).
- **Neue Tests:** `test/packs/schritte.test.js` (7 Tests, u. a. Zusage 7 über jeden Eintrag von `ITEMS_1..3`);
  `test/klasse.test.js` Zusage 8 (n = 0…13 × Jahrgang 5/6/13 × Zweig × 15 Stände, n ≤ 10 gültig mit Voreinstellung
  `schritte`, 11–13 `null`, offene Stufen ⊇ vorher) und `buildLink` mit `schritte`; `test/repeat.test.js` Sonderregel
  `gapsOf` über ein Probe-Paket (und: in den echten Paketen trifft sie seit Welle 16 keine Stufe mehr);
  `test/sw.test.js` Cache ≥ -25 und `schritte.js` nach `notenwerte.js`; `test/views/lehrkraft.test.js` Auswahl
  Tonschritte/Tonleitern; `test/engine.test.js` prüft jetzt, dass es jede ID der Liste `want` gibt (vorher fielen
  `tonleitern-3`/`-11` nach der Umbenennung still heraus).
- **Geänderte Erwartungen („geändert (Welle 16)“, je am Ort kommentiert):** Paketlisten (`tonleitern.test.js`,
  `hoeren.test.js`, `home.test.js` Kurznamen/Gruppen, `practice.test.js` Listen); IDs/Nummern alt → neu
  (`engine.test.js` keepRow, helpsTitle, startRound-Plätze, okWaits-Liste; `klasse.test.js`; `repeat.sim.test.js`;
  `dreiklang.test.js:926`; `sprueche.test.js` `no` 8→5, 10→7, 11→8 und Testtitel; `lehrkraft.test.js:35` 13→10;
  `hoeren-stummel.js:12`); Lerntafeln (`tonleitern.test.js`, `learn.test.js`: acht Reiter, „Bauplan Dur“ im Reiter
  „Tonschritte“, Schlüsselwahl schritte ja / tonleitern nein); Jahrgangstabelle; Intervalle 3/4 mit `schritte-3`
  (`repeat.test.js` Tabellen, `stepNeedsOf`, `needsText` „· Ganz- und Halbtonschritte“, W-B4 (a)/(b) mit
  `schritte-3`, `gapsOf` Schritt 2 → `schritte-3` statt „Stufe 3 mit Hilfen“; `practice.test.js` „Dafür brauchst du“
  mit „Ganz- und Halbtonschritte (Tonschritte 3)“, `resultBasics` Schritt 2 → Grundlage `schritte-3` (vorher
  `intervall-3` mit Hilfen), `placesText`/`needOffer` mit „Tonschritte“, `helpOffer`-Tabelle); längster
  Lehrkraft-Link (`hoeren.test.js`): gemessen **159 Zeichen, QR-Version 9** (vorher 148 / 8; Link
  `…#klasse=5&zweig=mug&dran=noten:14,notenwerte:9,schritte:2,intervalle:10,tonleitern:10,dreiklang:16,hoeren:10&vz=2`).
  `qr.test.js:118`: Link mit `tonleitern:5` belassen, Satz dazu (C7).
- **Texte:** alle aus „Texte – Entwurf“, kein weiterer neuer Text. Gesehen in Tests: „Tipp: „Ganz- und
  Halbtonschritte“ hast du in der App noch nicht geübt.“, „Der zweite Schritt (Ganz- und Halbtonschritte) hat oft
  nicht geklappt. Das übst du in Tonschritte, Stufe 3.“, „Tonschritte 2 mit Hilfen üben“. Rückfall C2
  („Ganz-/Halbtonschritte“) nicht angewendet – Messung bei 320 × 640 [OFFEN] bis zu den Browser-Läufen in AP 3.
- **Tests (echte Läufe, 12.12.2026):** `npm test` vorher (1a17741) 1171 pass / 0 fail; nach AP 1 (9f5a25c) 1183
  Tests, **1176 pass / 7 fail**. Jede Datei einzeln mit `timeout 600`: rot nur `test/store.test.js` (5: `:120`
  Umstellung über load, `:264` Umstellung Tonleitern Freischaltung, `:559` Paketreihenfolge, `:568` gespeicherte
  Stände, `:753` migrateWiederholen) und `test/noten-paket.test.js` (2: `:126` Kanten auf Noten lesen, `:270`
  Karteikasten mit `tonleitern-5` aus `:272`). **Stimmt mit der Vorhersage** (beide „sicher“ genannten Stellen rot,
  die übrigen in AP-2-Dateien aus „wahrscheinlich“; `scorm.test.js`, `sicherung.test.js`, Umstellungs-Dateien grün).
  Einmal rot, danach 18 Läufe grün: `test/packs/noten.test.js` (ein Einzellauf; welcher Test, nicht festgehalten –
  [OFFEN], wahrscheinlich Zufall in einem Häufigkeitstest; in `npm test` grün).
- **Gegenproben** (Kopie des Repos je Probe, Skript im Scratchpad, 22 Proben): 21 rot, 1 grün → Test ergänzt, danach
  rot. Proben: `stepStat` in `schritte.js` mit Bindestrich (Z7); `parseLink` ohne Grenze `levelCount` (Z8);
  `setKlasse` ohne `raiseKlasseOffen` des bisherigen `klasse` (Z8 – **war grün**, Zusage-8-Test um Stände mit
  Jahrgang 13 mit/ohne Marke erweitert, jetzt rot); D5 `schritte` 0; D6 `tonleitern` 9; `LEARN_TABS` ohne
  `schritte`; `sw.js` ohne `schritte.js`; Cache bleibt -24; `PAKET_DATEIEN` ohne `schritte.js`; Intervalle 3
  Schritt 2 ohne Grundlage; Intervalle 4 ohne `schritte-3`; Hören 1 → `noten-12`; Dreiklänge 13 → `tonleitern-5`;
  Tonleitern 9 ohne `stepNeeds`; Tonleitern 6 ohne `skill`; Tafel „Bauplan Dur“ ohne `clef`; `schritte` hinter
  `intervalle`; ohne `short`; `schritte-3` ohne `guess`; Untertitel Stufe 3 geändert; `gapsOf` ohne Sonderregel;
  `buildLink` nennt `schritte` immer.
- **Nicht in AP 1:** Umstellung (`migrateSchritte`, `SICHERUNG_FORMAT` 2, Zusagen 1–6, 9), Skripte, `vergleich.mjs`,
  Doku, Browser-Läufe (AP 2, AP 3). ARCHITEKTUR `:1669-1670` (148 Zeichen / Version 8) zieht AP 3 nach.

### Geprüft AP 1
- **Prüfer:** Fable, unabhängig, 12.12.2026. **Urteil: bestanden mit Hinweisen, A0 B1 C5.**
- **Zahlen des Prüfers:** `npm test` 1183 Tests, 1176 pass / 7 fail; rot nur `test/store.test.js` und
  `test/noten-paket.test.js` (AP-2-Dateien, wie vorhergesagt); 16 eigene Veränderungen am Quelltext, davon 14 rot,
  2 grün → B1.
- **B1** (`test/packs/schritte.test.js:35-44`): Test „… wörtlich wie Tonleitern 1–3“ prüfte die Hinweise nur mit
  `startsWith`/`endsWith`; grün blieben „e'–fis' ein Halbton“ im Hinweis von Stufe 2 und ein anderes Beispielbild
  (`treble:G:2`). **Behoben** in 4d9521f: alle drei Hinweise im ganzen Wortlaut von ce18ffd
  (`tonleitern.js:1019, :1028, :1037`), `example` gegen `stepQuestion(find(ITEMS_n, key)).svg`. Gegenprobe in einer
  Kopie: beide Veränderungen jetzt rot.
- **C1** veraltete Testtitel/Kommentare (`hoeren.test.js:38` „sechstes und letztes Paket“, `:877-878` „148 Zeichen“
  → 159 / QR 9, `tonleitern.test.js:49` „13 Stufen“ → „(alte Zählung …)“, `practice.test.js:419` Tonleitern 10/12 →
  7/9): **behoben** in 4d9521f.
- **C5** `test/repeat.test.js:660` n 3 → 2 ohne Grund: **behoben** in 4d9521f („geändert (Welle 16)“: 6 Aufgaben
  auf drei Grundlagen = 2 + 2 + 2).
- **Offen:**
  - C2 wackliger Test `test/packs/noten.test.js:326` „Schritt 3: zweischrittig genau die Stufen mit Hilfen …“: einmal
    rot in 340 Einzelläufen des Prüfers (beim Bau: einmal rot im Einzellauf, nach 4d9521f einmal rot in `npm test`,
    Test 593); gab es schon vor Welle 16; Ursache [OFFEN] → im nächsten Arbeitspaket finden (HANDOFF).
  - C3 Tests der alten Stufen 1–3 bleiben in `tonleitern.test.js` (alte Zählung) – angenommen.
  - C4 Kommentare in `tonleitern.js` zählen 1–13 – AP 3.
  - Für AP 2: `RENAMED_SCHRITTE` fehlt noch (alte Spielstände nennen alte IDs) → **AP 1 darf nicht allein live gehen.**
  - ARCHITEKTUR „148 Zeichen, Version 8“ → 159 / 9: AP 3.
- **Tests nach den Korrekturen (4d9521f):** `npm test` 1183 Tests, 1176 pass / 7 fail (dieselben sieben in
  `store.test.js` und `noten-paket.test.js`); jede Datei einzeln: rot nur diese beiden.

### Umgesetzt AP 2 (Umstellung und Sicherung)
Opus (Bau), 12.12.2026, Zweig `welle-16`, Basis 8e71cba. Commits: ad1a43f (Schritt 0: wackliger Test), c1e95ed (Bau und
Tests), d4f867c (dieser Eintrag), 666e007 (Gegenprobe-Lücke geschlossen).
- **Schritt 0 – wackliger Test `test/packs/noten.test.js:326`** („Schritt 3: zweischrittig …“, Regel R-8): Ursache im
  Test, nicht in der App. Der Helfer `alle()` zog mit `Math.random` höchstens 400 Aufgaben, bis jede Note des Vorrats
  einmal da war; „Noten lesen 15“ hat 42 Noten. Nachgestellt: in 34 von 20000 Aufrufen fehlte danach noch eine Note
  (etwa 1 von 590); die Datei ruft `alle()` für Stufe 15 zweimal auf → etwa einmal rot in 300 Läufen (passt zu „1 in
  340“). Behoben: `alle()` übergibt `ctx.rand` mit festem Zufall (mulberry32, Startwert 16, wie die Häufigkeitstests in
  `intervalle`/`tonleitern`); Stufe 15 braucht damit 182 Züge (Grenze 400 unverändert), die anderen höchstens 33.
  Beleg: 500 Einzelläufe der Datei, 0 rot. Erwartung unverändert.
- **Gebaut:** `src/store.js`: `MIGRATION_SCHRITTE = "schritte-neu"`, `RENAMED_SCHRITTE` (13 Einträge, eingefroren),
  `DRAN_SCHRITTE(n)` (n > 13 wie 13), `migrateSchritte` (ein Durchgang in neue Objekte; `levels` mit `put`/`mergeLevel`
  wie `migrateNoten`; `current`; `rep` mit `mergeRep`, `basicsOk` früherer Tag, `basics` und `geuebt` späterer Tag –
  bei Kollision gewinnt sonst der gültige, ohne gültigen der umbenannte Eintrag; `stoff` umbenannt, Reihenfolge
  bleibt, Doppelte raus, Nicht-Zeichenketten bleiben; fehlende oder falsch geformte Felder bleiben, wie sie sind;
  `klasse.dran`/`klasseOffen` nach der „Genauen Form“ in Zusage 4, `vz` bleibt; kein eigener Merker `offen` nötig – die
  Stufen hängen in derselben Kette wie vorher, `tonleitern-1` ist als erste Stufe des Pakets immer offen); `fresh()`
  mit sieben Markern; `migrateAll`: `…, migrateDreiklang, migrateSchritte, migrateWiederholen, migrateKlasseOffen`;
  `migrateV1` lässt den Marker stehen (nur Kommentar). `src/sicherung.js`: Import, `MARKER` mit `MIGRATION_SCHRITTE`,
  `SICHERUNG_FORMAT = 2`, neu `MARKER_AB_FORMAT = { 2: MIGRATION_SCHRITTE }` – `readBackup` lehnt eine Datei mit
  Format ≥ 2 ohne den Marker ab („keine“, C4; auch ohne Feld `migrated`); Format 1 mit dem Marker wird gelesen wie
  bisher (Startwert Zusage 6). `src/scorm.js:1-6`: nur Kommentar (A2). Kein neues Spielstand-Feld (`STAND_FELDER`
  unverändert).
- **Entscheidungen beim Bau (leicht rückgängig zu machen):**
  1. Neues Export `MARKER_AB_FORMAT` statt einer festen Bedingung in `readBackup` (eine Stelle, testbar).
  2. `test/noten-umstellung.test.js`: keine Erwartung geändert. Ihre `kette` ist eine dokumentierte Teilfolge (ohne
     `migrateDreiklang` seit Welle 13); dort nur ein Kommentar, dass `migrateSchritte` mit Absicht fehlt. Die in der
     Dateizuordnung genannten Zeilen (`:231-235, :284, :313, :322, :329-348`) blieben grün und sachlich richtig.
  3. `test/dreiklang-umstellung.test.js:63-68, :136, :281-288, :387` (Einträge `tonleitern-9`, Marke `tonleitern: 13`
     als „anderes Paket“) unverändert: `oldState` dort behält "schritte-neu", `migrateSchritte` läuft in diesen Tests
     nicht; die Erwartung „andere Pakete bleiben“ gilt weiter.
  4. `test/store.test.js`: Tests der älteren Umstellungen behalten die Tonleitern-IDs in Welle-8-Zählung; neue Helfer
     `W16(id)`/`W16_LEVELS` bilden die Erwartung nach Welle 16 ab (Satz am Kopf der Helfer).
- **Neue Tests:** `test/schritte-umstellung.test.js` (17 Tests): Tabelle/Hilfen gleich, Zusage 1 (13 IDs × voll/offen/
  fehlt, Kollisionen), Zusage 2 (a) 2 × 2^13 Ketten mit Gleichheit „offen danach = umbenannt(offen davor) ∪
  {tonleitern-1}“, (b) 13 × 3, (c) 9408 Stände mit Jahrgang/Marke/unlockAll/Zweig, auch nach `migrateKlasseOffen` und
  „Jahrgang entfernen“; Zusage 3 (je Feld, Kollision je Feld, `stoff`, fehlende/falsche Felder); Zusage 4 (20 × 5 × 9 ×
  2 Fälle, alte Voreinstellung = `dranFor`); Zusage 5 (Marker, `current` alle 13, Kette aller Fassungen über `load` mit
  `PACKS`, Reihenfolge in `migrateAll`); Zusage 8 für umgestellte Stände (2772 Prüfungen: 14 × 3 Ketten × 3 Jahrgänge ×
  2 Zweige × 11 gültige Links; n = 11…13 → `null`); Zusage 9 (9 × 2 × 14 × 2 = 504).
  `test/sicherung.test.js`: zwei Tests „Welle 16, Zusage 6“ (Format 1/2/3 × Marker-Listen; 17 alte Stände × Format 1,
  2, 3). `test/scorm.test.js`: zwei Tests C5 (mebis-Stand Format 1 lädt, wird umgestellt, als Format 2 geschrieben;
  Format nach dem eigenen → „neuer“, nichts geschrieben). Gegenprobe von Hand mit dem Code von ce18ffd (`git archive`,
  Scratchpad): die alte App liest eine Datei dieser Version als `{ ok: false, grund: "neuer" }`, diese App liest eine
  Datei der alten (Format 1) mit `ok: true`. `test/sicherung-faelle.js`: Fall `["schritte-neu", "fremd"]` (bekannter
  mit fremdem Marker → keine Sicherung).
- **Geänderte Erwartungen („geändert (Welle 16)“, je am Ort kommentiert):**
  - Marker-Listen um "schritte-neu" (nach "dreiklang-neu", vor "wiederholen"): `store.test.js` (`fresh()`, `load`
    alter Stände, v1, `ALL4`, `fromSaved`), `noten-paket.test.js` (Reihenfolge `migrateAll`, Testtitel),
    `dreiklang-umstellung.test.js` (`migrateV1`), `hoeren-jahrgang.test.js` (`MARKER` sieben; „vor W13“ ohne beide neuen
    Marker, neue Fassung „vor W16“). Grund: siebter Marker (Abschnitt 3).
  - `store.test.js` Titel „alle fünf Marker“ → „alle sieben Marker“ (Abgleich, es waren schon sechs).
  - IDs nach `load`/`migrateAll` alter Stände über `W16(…)` (`store.test.js`: Intervalle neu, Tonleitern Welle 8,
    Notenwerte, Paketreihenfolge; `noten-paket.test.js`: fremder Kasten-Eintrag `tonleitern-5` → `tonleitern-2`;
    `dreiklang-umstellung.test.js` „vor W7“: `tonleitern-13` → `tonleitern-10`). Grund: `migrateSchritte` läuft für
    Stände ohne den Marker.
  - `store.test.js` „Umstellung Tonleitern: Freischaltung danach“ (a): alte Stufe 4 war zu, bis 3 geschafft – jetzt
    offen (`tonleitern-1` ist erste Stufe des Pakets). Öffnet mehr, schließt nichts (Zusage 2 „∪ {tonleitern-1}“);
    dazu ein Schritt weiter geprüft (alt 5 zu, bis alt 4 geschafft).
  - `store.test.js` „über load … v1“: statt „`tonleitern-8` fehlt“ jetzt die ganze Liste der Tonleitern-/Schritte-IDs
    (nach Welle 16 ist `tonleitern-8` die alte 11 und belegt) – nicht gelockert, die Liste ist strenger.
  - `store.test.js` „Paketreihenfolge“: sieben Pakete, `OLD_ORDER` mit `schritte`, Tonleitern 10 IDs + Schritte 3 IDs;
    der „Stand nach allen Umstellungen“ trägt den Marker und die IDs nach Welle 16.
  - `store.test.js` `migrateWiederholen` (direkt aufgerufen): IDs in aktueller Zählung (`tonleitern-5` alt → `-2`;
    `tonleitern-5` neu hat Hilfen). `fromSaved`: der Stand „vor Welle 11“ trägt "schritte-neu" (sonst wäre er ohne
    Liste nicht „unverändert“).
  - `noten-paket.test.js` Kanten auf „Noten lesen“: `schritte-1..3`, `tonleitern-1/-2` statt `tonleitern-1..5`;
    `stepNeeds` von `tonleitern-1` = `[["schritte-3"], ["noten-12"]]` (Kanten aus AP 1, rot seit AP 1).
  - `dreiklang-umstellung.test.js` `kette` mit `migrateSchritte` (sonst wiche sie bei Ständen ohne Marker von
    `migrateAll` ab).
  - Format: `sicherung.test.js:71-72` 1 → 2; `:163` fremde App mit `SICHERUNG_FORMAT + 1` (vorher 2); `:169-173`
    `[SICHERUNG_FORMAT + 1, SICHERUNG_FORMAT + 2, 100]` (vorher `[2, 3, 100]`); `:308` „neuer“ mit `SICHERUNG_FORMAT + 1`;
    `views/stats.test.js:571, :644` `neuer.format = SICHERUNG_FORMAT + 1` (B1 der Planprüfung); `scorm.test.js:126`
    „SICHERUNG_FORMAT bleibt 1“ → „suspend_data nutzt SICHERUNG_FORMAT (seit Welle 16: 2)“ (C5); `scorm.test.js:317-330`
    alte Stände als Datei mit `format: 1` (so schrieb sie das alte Paket; mit Format 2 ohne Marker keine Sicherung).
- **Tests (echte Läufe, 12.12.2026):** vorher (8e71cba) 1183 Tests, 1176 pass / 7 fail (nur `store.test.js` 5,
  `noten-paket.test.js` 2). Nach AP 2 (c1e95ed): `npm test` **1204 Tests, 1204 pass, 0 fail**; jede der 49
  Testdateien einzeln mit `timeout 600`: alle grün, zusammen 1204 pass.
- **Gegenproben** (Kopie des Repos im Scratchpad, je Probe eine Stelle des echten Quelltexts ersetzt, danach `git
  checkout -- src`; gelaufen: die zehn AP-2-Testdateien und `test/klasse.test.js`): **40 Proben, 39 rot, 1 grün → Test
  ergänzt (666e007), danach rot; Endstand 40/40 rot.** Grün war: `rep` ohne `mergeRep` (der Kollisionsfall im Test
  ergab mit `mergeRep` zufällig genau den umbenannten Eintrag). Proben: `RENAMED_SCHRITTE` ohne `tonleitern-13`, um
  eins verschoben, Grenze 2 statt 3; Marker nicht gesetzt / nicht geprüft; `put` ohne `mergeLevel`; andere Pakete
  verloren; Eintrag ohne `offen`/`last`/`day`; `current` nicht umbenannt; `rep` ohne `mergeRep`; `basics` früherer,
  `basicsOk` späterer Tag; `geuebt` nicht umbenannt / angelegt, wo es fehlte; `stoff` ohne „Doppelte raus“, ohne
  Nicht-Zeichenketten, angelegt, nicht umbenannt; Kollision ohne `merge` / ungültiger Eintrag bleibt; `DRAN_SCHRITTE`
  ohne `Math.max(…, 0)`, mit n − 2, ohne Grenze 13, lässt `tonleitern` unverändert (Zusage 9); vorhandenes `schritte`
  nicht als Maximum; unbrauchbares `tonleitern` umgerechnet; `vz` vergessen; `klasse.dran` bzw. `klasseOffen` nicht
  umgestellt; `migrateAll` ohne `migrateSchritte`, vor `migrateTonleitern`, nach `migrateWiederholen`; `fresh()` ohne
  Marker; `migrateV1` nimmt den Marker heraus; `SICHERUNG_FORMAT` bleibt 1; `MARKER` ohne `MIGRATION_SCHRITTE`;
  Prüfung „Format ≥ 2 braucht den Marker“ weggelassen, erst ab Format > 2, schon ab Format 1; fehlendes `migrated`
  zählt als „Marker da“.
- **Tests nach 666e007:** `npm test` 1204 Tests, 1204 pass, 0 fail; 49 Dateien einzeln grün (zusammen 1204 pass).
- **Nicht in AP 2:** Skripte (`ueberlauf.mjs`, `pruefung.mjs`, `vergleich.mjs --umbenannt`, `qr-gegenprobe.py`), Regel in
  `test/screens.test.js`, Doku (ARCHITEKTUR u. a. Satz zu B6/Zusage 9), Browser-Läufe – AP 3.

### Geprüft AP 2
- **Prüfer:** Fable, unabhängig, 12.12.2026. **Urteil: bestanden mit Hinweisen, A0 B1 C4.**
- **Zahlen des Prüfers:** `npm test` 1204/1204; 49 Dateien einzeln grün; 15 eigene Veränderungen am Quelltext, 12 rot,
  3 grün (eine gleichwertig, eine = B1, eine = C1); die alte App (ce18ffd) liest eine Datei dieser Version als „neuer“.
- **B1** (`store.js` `renameSchritte`, `else if (!ok(out[to])) out[to] = e;`): Regel „beide ungültig → der
  umbenannte“ ungetestet, Veränderung `&& ok(e)` blieb grün. **Behoben** in 9a7419b: Test „Prüfung AP 2, B1“ (je Feld
  `rep`, `basics`, `basicsOk`, `geuebt`: vorhanden ungültig, umbenannt ungültig, beide ungültig).
- **C1** Reihenfolge von `merge` ungetestet: **behoben** in 9a7419b – Kommentar (für gültige Einträge gleichgültig:
  `minDay`/`maxDay` symmetrisch, `mergeRep` symmetrisch in Fach/Fälligkeit/„zuletzt“, `repOk` erlaubt keine weiteren
  Felder) und Test „Prüfung AP 2, C1“ über beide Reihenfolgen. Die Veränderung `merge(e, out[to])` bleibt deshalb grün
  (gleichwertig, kein Testloch).
- **C2** `RENAMED_SCHRITTE[id]` las auch geerbte Schlüssel („constructor“, „toString“): **behoben** in 9a7419b –
  `neueId` liest nur eigene Schlüssel; dazu `setze` (eigener Schlüssel auch für „__proto__“, wie `JSON.parse` ihn
  anlegt; eine Zuweisung hätte den Prototyp gesetzt und den Eintrag verloren). Test „Prüfung AP 2, C2“ (fünf Schlüssel
  in `levels`, `rep`, `basics`, `basicsOk`, `geuebt`, `stoff`, `current`).
- **C3** `put` breitete bei Kollision einen Eintrag aus, der kein Objekt ist: **behoben** in 9a7419b – zusammengeführt
  nur zwei Objekte, sonst gewinnt das Objekt, sind beide keins, der umbenannte. Test „Prüfung AP 2, C3“.
- **C4** HANDOFF nannte den wackligen Test `noten.test.js:326` noch [OFFEN]: nachgezogen („behoben ad1a43f“); die
  übrige HANDOFF-Pflege gehört zu AP 3.
- **Gegenproben der Korrektur** (Kopie des Repos, 7 Veränderungen): 6 rot, 1 grün = `merge(e, out[to])` (C1,
  gleichwertig, s. o.). Rot: B1 `&& ok(e)`, B1 Zeile weg, C2 `neueId` ohne `own`, C2 `setze` als Zuweisung, C3 `put`
  ohne Objekt-Prüfung, C3 „beide ungültig → vorhandener bleibt“.
- **Tests nach 9a7419b:** `npm test` 1208 Tests, 1208 pass, 0 fail (4 neue Tests); 49 Dateien einzeln grün (zusammen
  1208 pass).

### Umgesetzt AP 3 (Skripte, Vergleich, Doku)
Opus (Bau), 13.12.2026, Zweig `welle-16`, Basis eee7414. Commits: 73808e6 (Skripte, `vergleich.mjs --umbenannt`, Regel in
`test/screens.test.js`), danach Doku und dieser Eintrag (eigener Commit, vor den Browser-Läufen); Zahlen der Browser-Läufe
als eigener Commit.
- **Skripte:** `ueberlauf.mjs` – `TL_MORE = renamed(…, RENAMED_SCHRITTE, "tonleitern-10", { helps, twoSteps })` mit
  Prüfung `hintMore` (Zusatz zum Aufklappen; sonst Abbruch), `TL_NEEDY = renamed(…, "tonleitern-12", { helps, twoSteps,
  needs })`; in `START_CARDS`, `FIRST_SCREEN_320` und `NEEDY` statt `tonleitern-10/-12` (die Plan-Stellen `:449, :459,
  :672`). `pruefung.mjs` – `TS_1/TS_2/TS_3` (früher `tonleitern-1..3`, jetzt `schritte-1..3`; TS_3 im Kasten mit zwei
  Knöpfen, Eigenschaft geprüft) für die Probe-Stände `fort`/`faellig` und die zweite Runde „Wiederholen“ (Bildname
  `wiederholen-2-aufgabe-${TS_3}`, Beschreibung über `nameOf`), `TL_NEEDY` in `NEEDY` (C1, `:184`); Ausgabe
  `/tmp/notenheld-pruefung-w16/`, Überschrift „(Welle 16)“. Keine neue Szene: Reiter „Tonschritte“ und die neuen Stufen
  kommen über `LEARN_TABS`/`PACKS` in „lernen“/„stufen“. `qr-gegenprobe.py`: Probe-Links bleiben, Satz dazu (C7).
  `src/packs/tonleitern.js`: nur Kommentare – Abschnittsköpfe nennen die neue ID, Kopf sagt, dass „Stufe k“ in Texten
  die Stufe der Tonleiter meint (C4 aus „Geprüft AP 1“).
- **`vergleich.mjs --umbenannt`** (Abschnitt 8, B3): die neue Spur spielt jede Stufe aus `RENAMED_SCHRITTE` unter ihrer
  alten ID (Schlüssel `level.id|…`), sät mit der alten Nummer (die alte Spur schreibt `alt.json.no` mit der `no` jeder
  Stufe) und setzt `log[].id` im Ergebnis zurück; Abbruch, wenn eine Zeile der Tabelle auf einer Seite fehlt oder eine
  neue ID doppelt vorkommt. Echte Läufe (13.12.2026):
  - `node docs/screens/vergleich.mjs ce18ffd`: alt 592 Runden / 25182 Zustände, neu 592 / 25218; nur alt
    `tonleitern-11..13`, nur neu `schritte-1..3`; **568 Runden verglichen, 80 mit Unterschieden, je Paket: tonleitern 80**
    (= 10 IDs × 8 Läufe; erwartet, Risiko 5).
  - `node docs/screens/vergleich.mjs ce18ffd --umbenannt`: **592 Runden, kein Unterschied** (Ende 0); dazu mit
    `--fokus`: 592 Runden, kein Unterschied.
  - **[OFFEN] aus Abschnitt 8 beantwortet:** Keine Aufgabe, Hilfe oder Rückmeldung der umgezogenen Stufen trägt eine
    Stufen-ID oder -Nummer der App – sonst wiche die Spur mit `--umbenannt` ab (Notenzeile, Rückmeldung, Knöpfe, Hilfen
    werden wörtlich verglichen; alt `tonleitern-4` gegen neu `tonleitern-1` usw.). Gegenlesen: `grep` in
    `tonleitern.js`/`schritte.js` findet „Stufe ${k}“ nur als Stufe der Tonleiter (1 bis 8). Nicht von der Spur gesehen
    (gemischte Runden mit „Tonschritte n“, Voraussetzungen, Empfehlungen): Tests der Ansichten und Browser-Läufe.
- **Regel `test/screens.test.js`** (neuer Test neben `:84-96`): in jedem `docs/screens/*.mjs` (auch künftigen) keine
  `schritte-n` von Hand, `tonleitern-n` nur unmittelbar in `renamed(…, RENAMED_SCHRITTE, …)`, nicht zusammengesetzt,
  kein `RENAMED_SCHRITTE[…]` ohne Prüfung; dazu die Stellen der Skripte und die verlangten Eigenschaften.
  **Geändert (Welle 16):** Ausgabeordner `pruefung.mjs` `-w14` → `-w16` (Grund: neue Prüfung der Welle 16).
- **Gegenproben** (Kopie über `git clone` im Scratchpad, je Probe eine Stelle ersetzt, danach `git checkout`): **18 von
  18 rot.** Regel (14): ID von Hand in `START_CARDS`, `FIRST_SCREEN_320`, `NEEDY` (zusammengesetzt; einfache
  Anführungszeichen), `hintMore`-Prüfung weg, `TL_MORE` über `RENAMED_SCHRITTE[…]`, `"schritte-1"` in `fort`,
  Vorlage `` `tonleitern-${2}` ``, `renamed` mit `RENAMED_AKKORDE`, `rest`-Prüfung mit ID, `NEEDY` in `pruefung.mjs`
  mit `tonleitern-12`, Ausgabe wieder `-w14`, ID in `vergleich.mjs`, neues Skript `neu-probe.mjs` mit ID.
  `vergleich.mjs --umbenannt` (4, je ein Lauf gegen ce18ffd): Same mit neuer Nummer (80 Unterschiede), `log[].id` nicht
  abgebildet (104), Schlüssel nicht abgebildet (nur alt/nur neu, Unterschiede), Tabelle um eins verschoben (64).
- **Doku:** ARCHITEKTUR (Module `packs/schritte.js`, `PACKS`, `LEARN_TABS`, Jahrgang, längster Link **159 Zeichen / QR
  Version 9** – geprüft gegen `test/packs/hoeren.test.js:893-894` –, alte Links `tonleitern:n`, Umstellung
  `migrateSchritte` mit Satz zu B6/Zusage 9, Sicherung Format 2, mebis-Format, Exporte, Skripte, `vergleich.mjs
  --umbenannt`, Stufennummern alt → neu an den Stellen mit heutiger Bedeutung), KONZEPT (Absatz Welle 16, „sieben
  Pakete“), README (Paketliste, Lernen-Reiter, Welle 16, Skripte), `CLAUDE.md` nur „Stand“, HANDOFF, LESSONS.
- **Tests:** `npm test` nach 73808e6 und nach 9a4e76b: 1209 Tests, 1209 pass, 0 fail (1 neuer Test). Jede der 49
  Testdateien einzeln mit `timeout 600`: alle grün, zusammen 1209 pass.
- **Browser-Läufe (13.12.2026, Server `python3 -m http.server 8080` im Arbeitsbaum):**
  - `ueberlauf.mjs --selftest`: in Ordnung.
  - `BREITEN=420`: **0 Treffer (0 Überlappung), 0 Konsolenfehler**, Ende 0. `BREITEN=320`: erster Lauf (parallel zu
    420, `mebis.mjs` und Einzeltests) brach ab – `page.click('#klasseBarClose')` nach 30 s, die Leiste „Link passt
    nicht“ nach `#klasse=99` war nicht sichtbar (`ueberlauf.mjs:743`, wahrscheinlich Zeit: Wechsel nur der Raute bei
    voller Last, 400 ms Wartezeit); zweiter Lauf: **0 Treffer (0 Überlappung), 0 Konsolenfehler**, Ende 0. Als
    wackliger Lauf in HANDOFF [OFFEN].
  - Startkarten 320 × 640 mit Empfehlung (oberer Rand des ersten Knopfs, Grenze 580): Intervalle 3 **569**,
    Tonleitern 9 (alt 12) **569**, Noten lesen 12 576 – Rückfall C2 („Ganz-/Halbtonschritte“) nicht nötig;
    **Tonleitern 7 (alt 10) 641** (wie vor Welle 16, nicht durch Welle 16). 420 × 640: Intervalle 3 561, Tonleitern 7
    605, Tonleitern 9 608.
  - `mebis.mjs` (WebKit und Firefox mit `playwright install webkit firefox` nachgeladen): **Chromium, WebKit, Firefox
    je 103 ok, 0 Fehler** (395 s).
  - `pruefung.mjs`: erster Start brach am Anfang ab – Stand „faellig“: die Runde „Wiederholen“ nahm `schritte-3` statt
    Intervalle 4 (bei gleichem Fälligkeitstag zählt die Reihenfolge von `PACKS`, und „Ganz- und Halbtonschritte“ steht
    seit Welle 16 vor „Intervalle“). Die Prüfung des Skripts hat das gefunden; Probe-Stand angepasst (Intervalle 4
    seit gestern fällig, `TS_3` seit heute; Kommentar am Ort). Danach: **1230 Bilder (615 Ansichten × 2) und 329
    Teilbilder** in `/tmp/notenheld-pruefung-w16/`, Ende 0 (1717 s). Angesehen (420 px hell): Startkarte Intervalle 3
    mit Empfehlung („Dafür brauchst du: … Ganz- und Halbtonschritte (Tonschritte 3)“), Startkarte Tonleitern 9 mit
    Empfehlung, Reiter „Tonschritte“ mit Schlüsselwahl und Tafel „Bauplan Dur“, Reiter „Tonleitern“ ohne
    Schlüsselwahl, zweite Runde „Wiederholen“ mit „Tonschritte · Stufe 3“ und zwei Knöpfen – sehen richtig aus.

### Geprüft AP 3 (Fable, 13.12.2026)
- **Prüfer:** Fable, unabhängig, Diff eee7414..2b7b94d. **Urteil: bestanden mit Hinweisen, A0 B0 C5.**
- **Zahlen des Prüfers:** `npm test` 1209/1209 (49 Dateien), `test/screens.test.js` 24/24; `vergleich.mjs ce18ffd` 568 Runden / 80 Unterschiede (alle Tonleitern), mit `--umbenannt` (auch mit `--fokus`) 592 Runden / 0. Doku gegen Code: 7 Pakete (15/10/3/10/10/16/10), 8 Reiter, 7 Marker, längster Link 159 Zeichen / QR 9. Browser-Läufe nicht wiederholt (Zahlen aus dem Bau).
- **Gegenproben des Prüfers:** 21 rot / 29 (Regel 13/20, Vergleich 8/9; 1 gleichwertig nicht gewertet).
- **C1** `vergleich.mjs:44-45`: Stufe nur auf einer Seite → genannt, aber Ende 0 (Gegenprobe `hoeren-10` entfernt bleibt 0). Vorschlag: mit `--umbenannt` dann `code = 1`.
- **C2** `test/screens.test.js:124-141`: Regel prüft nicht, dass die Skripte die Eigenschaften verlangen (`TL_MORE`, `TL_NEEDY`, `TS_1`, `TS_3`). Vorschlag: `assert.match` auf die Deklarationen.
- **C3** `test/screens.test.js:129`: zusammengesetzte IDs (`"tonleitern" + "-9"`, `.join`, `Object.values(RENAMED_SCHRITTE)`) entgehen der Regel.
- **C4** `CLAUDE.md` „Regeln“ nennt noch `/tmp/notenheld-pruefung-w14/` – Regelvorschlag in LESSONS (braucht Sandras Ja).
- **C5** `ueberlauf.mjs:464`: Kommentar „Tonleitern 12“ ohne „(seit Welle 16: 9)“.
- C1–C3, C5 gehen in die Prüfung der ganzen Welle (nächster Lauf) bzw. werden dort behoben.

### Behoben C1–C3, C5 aus AP 3 (13.12.2026)
- **C1** (cb9eba5) `vergleich.mjs`: mit `--umbenannt` zählt eine Stufe nur auf einer Seite (alt oder neu) als
  Unterschied, Ende 1; die Zusammenfassung nennt „n Stufe(n) nur auf einer Seite“. Ohne `--umbenannt` bleibt sie nur
  genannt (neue Pakete gibt es nur im neuen Stand; die 80 Unterschiede in Tonleitern beenden dort ohnehin mit 1). Test
  in `test/screens.test.js` (Form der Entscheidung). Gegenproben in einer Kopie: `hoeren-10` im neuen Stand entfernt
  → Ende 1; `hoeren-11` nur im neuen Stand → Ende 1; Kopie unverändert → Ende 0. Am Test: 4 Veränderungen an
  `vergleich.mjs`, alle rot.
- **C2/C3** (00fd8ab) `test/screens.test.js`: die Deklarationen `TL_MORE`, `TL_NEEDY` (`ueberlauf.mjs`) und `TS_1`,
  `TS_2`, `TS_3`, `TL_NEEDY` (`pruefung.mjs`) mit genau den verlangten Eigenschaften; IDs aus Teilen fallen auf
  (Paketname als Text nur in `packById(…)`, kein Text „-<Zahl>“, `RENAMED_SCHRITTE` nur im `import` aus `src/store.js`
  und in `renamed(…, RENAMED_SCHRITTE, …)`; Ausnahme `vergleich.mjs`: nur `!store.RENAMED_SCHRITTE` und
  `Object.entries(store.RENAMED_SCHRITTE)`). Gegenproben in einer Kopie: 16 Veränderungen (7 Eigenschaften entfernt
  oder geändert; `"schritte" + "-3"`, `["schritte", 3].join("-")`, `"tonleitern" + "-9"`, `["tonleitern", "1"].join("-")`,
  `Object.values(RENAMED_SCHRITTE)[2]`, `Object.keys(RENAMED_SCHRITTE).find(…)`, `const T = RENAMED_SCHRITTE`,
  `Object.entries(store.RENAMED_SCHRITTE)` in `ueberlauf.mjs`, `{ ...store.RENAMED_SCHRITTE }` in `vergleich.mjs`) – alle
  rot, mit dem Test vor dem Commit alle grün; dazu `"schritte-" + 3` (schon vorher rot).
- **C5** `ueberlauf.mjs:464`: „Tonleitern 12, seit Welle 16: 9“ (`RENAMED_SCHRITTE["tonleitern-12"]` = `tonleitern-9`).
- **Geänderte Erwartungen:** keine; nur neue Prüfungen (ein neuer Test, Test „Skripte: keine hingeschriebene ID …“
  um Prüfungen ergänzt).
- **Zahlen:** `npm test` 1210/1210 (vorher 1209, +1 Test C1); 30 Testdateien einzeln, 0 rot.
  `vergleich.mjs ce18ffd`: 568 Runden / 80 Unterschiede (alle Tonleitern), Ende 1; `--umbenannt`: 592 / 0, Ende 0;
  `--umbenannt --fokus`: 592 / 0, Ende 0.
- C4 bleibt Regelvorschlag in LESSONS (braucht Sandras Ja).

### Geprüft Welle 16 (unabhängige Prüfung aus drei Perspektiven)
- **Prüfer:** Fable, unabhängig, Diff ce18ffd..385aee6, Perspektiven Schülerin (10–12), Lehrkraft, Technik/Zusagen gegen Code. **Urteil: push-bereit, A0 B0 C5.** Alle Texte aus „Texte – Entwurf“ aus allen drei Perspektiven gut (dürfen live; Sandra prüft nach).
- **Zahlen des Prüfers:** `npm test` 1210/1210; `vergleich.mjs ce18ffd --umbenannt` 592 Runden, 0 Unterschiede, Code 0; Rundweg Sicherung alt (Format 1, Jahrgang 5) → neu: 0 Abweichungen, Format 2 in der alten App „neuer“. 36 Veränderungen am echten Quelltext (Kopie), alle rot.
- **Zahlen des Koordinators (13.12.2026, 385aee6):** `npm test` 1210/1210; 49 Testdateien einzeln mit `timeout 600` 0 rot; `vergleich.mjs ce18ffd` 568 Runden / 80 Unterschiede (Tonleitern, erwartet), `--umbenannt` 592 / 0 / Code 0; `ueberlauf.mjs --selftest` ok; `ueberlauf.mjs` 320 px und 420 px je 0 Treffer / 0 Überlappung / 0 Konsolenfehler (Chromium; das Skript kennt nur Chromium); `mebis.mjs` Chromium, WebKit, Firefox je 103 ok / 0 Fehler.
- **C1** Intervalle 4, Schritt 2: Empfehlung jetzt „Das übst du in Tonschritte, Stufe 3.“ statt „Mit Hilfen übst du das in Stufe 3.“ (Tonschritte 3 ohne Hilfen) – so geplant, Nachprüf-Liste (ob zusätzlich „Stufe 3 mit Hilfen üben“).
- **C2** Startkarte Intervalle 4 mit vier Einträgen „Dafür brauchst du“ – im `ueberlauf.mjs`-Lauf 0 Treffer.
- **C3** Früher verteilte Lehrkraft-Links mit `tonleitern:n` lesen die neuen Nummern (öffnen mehr, nie weniger) – Nachprüf-Liste.
- **C4** README-Beispiel Cache und „noch nicht live“ in README/CLAUDE „Stand“ – beim Live-Schritt nachgezogen.
- **C5** (vor Welle 16) Titel Intervalle 10 „Fehler finden“ enthält ein Wort der Liste – live seit früherer Welle, für Sandra vorgemerkt.

## Welle 15 E: Lehrkraft-Link für „Wiederholen nach Stoff“

Feinplan von Fable (13.12.2026, Urlaubs-Lauf; nur Plan, kein Code). Auftrag: PLAN „Entscheidungen Sandra 10.12.2026“,
Punkt 7: „die Auswahl der Lehrkraft ist ein **Vorschlag** (vorausgewählt, die Schülerin kann ändern und mit einem Knopf
zurückholen)“; Vorgeschichte: Welle 15 C, F2 (a) „erst die Schülerin wählt in der App, Lehrkraft-Link später
(Welle 15 E)“. Zweig `welle-15e` ab `origin/main` cd64699 (Welle 16, live). Alle Zeilenangaben: Stand cd64699.
Fragen sind mit der Voreinstellung entschieden (Abschnitt 8; kommen auf `URLAUB/NACHPRUEFUNG.md` unter „Entschieden
ohne Sandra“). Planprüfung vor dem Bau durch Fable oder einen unabhängigen Opus-Agenten (Punkt 1 der Entscheidungen).

**Kurz:** Der Lehrkraft-Link bekommt eine fünfte Angabe `stoff=…` (Stufen ohne Hilfen, die die Klasse wiederholen
soll). Nach „Übernehmen“ steht der Vorschlag im Spielstand (`klasse.stoff`) und ist bei „Wiederholen nach Stoff“
angehakt. Die Schülerin ändert die Häkchen wie bisher; ein Knopf holt den Vorschlag zurück. Der Vorschlag öffnet und
sperrt keine Stufe. Kein neues Paket, keine neue Stufe, keine Änderung an Engine oder Aufgaben.

### Planprüfung (unabhängiger Opus, 13.12.2026): A0 B3 C8, eingearbeitet

Bericht: `URLAUB/berichte/2026-12-13_Planpruefung_Welle15E.md` (Zweig `urlaub`), Urteil „bestanden mit Hinweisen“ zum
Plan-Commit 2a5bb1c. Eingearbeitet im Commit „Welle 15 E: Planprüfung eingearbeitet (B1–B3, C1–C3, C5–C8)“:
- **B1** Liste der geänderten Erwartungen zu Format 3 vollständig (AP 1: `test/sicherung.test.js:908-913`, `:938`,
  `:941`, `test/scorm.test.js:787`, `:796-797` dazu), wo möglich als `SICHERUNG_FORMAT` bzw. `SICHERUNG_FORMAT + 1`
  statt fester Zahl; neuer Fall „Format 2 mit `klasse.stoff` lädt“; `src/scorm.js` (nur Kopfkommentar `:3-6`) in AP 1.
- **B2** K2 neutral („Angehakt ist gerade eine andere Auswahl.“ statt „Du hast die Auswahl geändert.“); Z10 prüft K2.
- **B3** neue Zusage **Z11** mit Folgen-Test zu K3/T4 (Ausnahme Hörstufen ohne Ton genannt); Gegenprobe 23.
- **C1** AP 2: in `index.html` für die neue Karte nur Klassen aus der Liste von `test/views/lehrkraft.test.js:221`.
- **C2** Grenze „ab wie vielen Paketen kein Code“ in 3.5 eingetragen (nicht mehr [OFFEN]).
- **C3** `uebernimmKlasse` und `klasseStoffNote` vergleichen wie `sameKlasse` über `stoffVon` (3.3); Z4 mit
  veralteter ID.
- **C5, C7** Sätze in Risiko 6. **C6** als Frage an Sandra in Abschnitt 9. **C8** Satz in AP 3 (`st-lk-…`).
- Planprüfung C4: nicht übernommen, weil die Form von `klasse.stoff` für alle Formate gelten soll (B1, neuer Fall
  „Format 2 mit `klasse.stoff` lädt“), echte Dateien mit Format 1 oder 2 das Feld nie tragen und `stoffLkOf` jede ID
  verwirft, die keine Stufe ohne Hilfen mehr ist; der Fall steht als Satz in Risiko 5.

### 1. Abgleich mit dem Code (cd64699)

**Lehrkraft-Link heute**
- Formen: `#klasse=N`, dazu `&zweig=mug`, `&dran=<paket>:<n>,…`, `&vz=n`; `#klasse=keine` (`src/klasse.js:95-102`).
  `parseLink` ist streng: nur die Angaben `klasse`, `zweig`, `dran`, `vz` (`klasse.js:112`), jede höchstens einmal,
  kein leerer Wert; `klasse=keine` nur allein (`klasse.js:116`). Ergebnis `{ jahrgang, zweig, dran }`, `vz` nur, wenn
  es von 4 abweicht (`klasse.js:149-152`, kanonische Form `klasse.js:9-12`).
- `buildLink` nennt nur Abweichungen von der Voreinstellung, Reihenfolge `klasse`, `zweig`, `dran`, `vz`
  (`klasse.js:159-176`). `isKlasseLink` erkennt jede Angabe mit `klasse|zweig|dran|vz` (`klasse.js:90-93`).
- `sameKlasse` (`klasse.js:205-210`) entscheidet, ob gefragt wird; `klasseText` (`klasse.js:221-227`) ist der Text im
  Dialog (`src/app.js:199`), auf der Startseite (`src/views/home.js:162`), in der Statistik (`src/views/stats.js:158`,
  `:166`), auf „Für Lehrkräfte“ (`src/views/lehrkraft.js:238`) und im QR-Etikett (`lehrkraft.js:64`).
- Übernahme: `readKlasseLink` (`app.js:223-230`) → `askKlasse` (`app.js:195-220`); erst „Übernehmen“ schreibt
  (`app.js:212`: `store.setKlasse` / `store.clearKlasse`, die einzigen Schreibstellen von `s.klasse`,
  `src/store.js:663-681`). `setKlasse` schreibt genau `{ jahrgang, zweig, dran, vz? }` (`store.js:673`).
  `store.reset` behält `klasse` (`store.js:764-767`).
- mebis: Das Lernpaket trägt die Einstellung als `data-klasse` = Teil des Links nach `#`
  (`src/mebis-paket.js:118`, über `buildLink`); `app.js:47-50` liest sie mit `parseLink`, `app.js:254` fragt mit
  demselben Dialog. Eine neue Angabe im Link kommt also ohne Änderung an `mebis-paket.js` ins Paket.
- Sicherung: `klasseOk` lässt in `klasse` nur `jahrgang`, `zweig`, `dran`, `vz` zu (`src/sicherung.js:152-157`, `form`
  `:125-127` lehnt fremde Schlüssel ab); `SICHERUNG_FORMAT` 2 (`sicherung.js:19`), `MARKER_AB_FORMAT` `{ 2: … }`
  (`:23`). `mergeImport`: der Jahrgang des Geräts bleibt (`sicherung.js:216`).

**„Wiederholen nach Stoff“ heute (Welle 15 C)**
- Auswahl der Schülerin: `state.stoff`, Liste von Stufen-IDs, fehlt ohne Auswahl (`store.js:58-59`); gelesen nur über
  `repeat.stoffOf` (`src/repeat.js:491`), geschrieben nur über `repeat.setStoff` (`repeat.js:495-500`); beide
  bereinigen mit `cleanIds` (`repeat.js:481-485`: nur Stufen ohne Hilfen, `inBox` `repeat.js:21`, in der Reihenfolge
  der Pakete). Gesperrte Stufen bleiben gemerkt, kommen aber nicht in die Runde (`stoffPlan`, `repeat.js:510-512`).
- Stufen ohne Hilfen: **37** in sieben Paketen (gemessen 13.12.2026 mit `boxIds(PACKS)`; je Paket die Nummern:
  noten 3 5 8 10 12 14 15 · notenwerte 3 5 7 9 10 · schritte 3 · intervalle 2 4 6 7 9 10 · tonleitern 2 4 6 8 10 ·
  dreiklang 2 4 6 8 10 12 14 16 · hoeren 2 4 6 8 10). Die Stufen-ID ist nicht überall `<paket>-<nummer>` (Paket
  „Intervalle“), deshalb nennt der Link Nummern (`level.no ?? i + 1`), nicht IDs.
- Auswahlkarte `#pStoff` (`index.html:110`), Inhalt aus `src/views/practice.js`: `stoffModel` (`:519-541`),
  `stoffToggle` (`:546-560`), `stoffCardHtml` (`:581-606`), `applyStoff` (`:623-638`), `onStoffChange` (`:640-647`),
  `onStoffClick` (`:649-660`). Es gibt schon einen Knopf `#stSuggest` „Vorschlag für Jahrgang n“
  (`practice.js:534-536`, `:599`; Inhalt `repeat.stoffSuggest`, `repeat.js:560-565` – von der App aus „Jetzt dran“
  errechnet, nur offene Stufen). Einstieg: `#homeStoff` (`index.html:48`).
- Umstellungen benennen `state.stoff` mit um (`migrateSchritte`, `store.js:412-419`).

**Seite „Für Lehrkräfte“ heute**
- Karten „Jahrgang“, „Was ist dran?“ (`index.html:235-245`), „Link für die Klasse“ (`:247-257`), „Jahrgang wieder
  entfernen“ (`:259-268`), „In mebis als Lernpaket“. Zusage im Kopf (`index.html:225`): „Der Link enthält nur den
  Jahrgang, die Auswahl der Stufen und die Auswahl der Tonarten – keine Namen, keine Ergebnisse. Nichts verlässt das
  Gerät. Auf diesem Gerät ändert sich durch diese Seite nichts.“
- Formular → Einstellung: `klasseOf` (`lehrkraft.js:34-37`), `linkFor` (`:41`), `presetForm` (`:46`), `isPreset`
  (`:48-51`); Jahrgang- oder Zweigwechsel und „Voreinstellung“ ersetzen das ganze Formular (`:190-191`, `:199`); jedes
  Öffnen beginnt mit Jahrgang 5 (`:247`). Passt der Link nicht in den Code, steht `QR_TOO_LONG` da (`:71-75`).
- Die Seite liest und schreibt keinen Spielstand (Test `test/views/lehrkraft.test.js:111-114`: Quelltext ohne
  `ctx.state`, `ctx.save`, `localStorage`, `setKlasse`, `clearKlasse`, `store.js`). `docs/screens/ueberlauf.mjs:81`
  bindet `lehrkraft.js` in Node ein – das Modul darf deshalb `practice.js` nicht einbinden.

**Länge und QR-Code heute**
- QR bis Version 10, 213 Bytes (`src/qr.js:26`, `KAPAZITAET`). Längster Link heute 159 Zeichen, Version 9
  (`test/packs/hoeren.test.js:877-894`; `test/views/lehrkraft.test.js:196-208`); `…#klasse=6` 55 Zeichen, Version 4
  (`test/qr.test.js:126-128`).

**Cache:** `notenheld-v0.2.0-25` (`sw.js:4`); Welle 15 E nimmt **`notenheld-v0.2.0-26`**. `PRECACHE` bleibt (kein
neues Modul).

### 2. Zusagen (jede mit Test über alle Zustände und Gegenprobe)

Zustandsraum für Z1–Z6 (ein gemeinsamer Folgen-Test in `test/repeat.test.js`, fester Zufallssamen, mindestens 2000
Schritte je Startstand): Startstände aus `fresh()` × {ohne Jahrgang, Jahrgang 5, 7, 7 MuG} × {nichts geschafft, ein
Teil geschafft, `unlockAll`}; Aktionen: Häkchen an/aus je Stufe ohne Hilfen (`stoffToggle` + `setStoff`), „alle“ je
Paket an/aus, „Vorschlag für Jahrgang n“, **Vorschlag zurückholen**, Link übernehmen mit Vorschlag A, mit Vorschlag B,
ohne Vorschlag, mit anderem Jahrgang und gleichem Vorschlag, „Nicht übernehmen“ (= nichts aufrufen), `#klasse=keine`,
`store.reset`, Sicherung schreiben und lesen (`backupText` → `readBackup`), `mergeImport` mit einem zweiten Stand.
Nach jeder Aktion werden alle Zusagen geprüft.

| Nr. | Zusage | Prüfung | Gegenprobe (muss rot werden) |
|---|---|---|---|
| Z1 | Der Vorschlag öffnet und sperrt nichts: `isUnlocked` jeder Stufe, `klasse.sections`, `state.levels`, `state.rep`, `state.klasseOffen` sind mit und ohne `stoff` in der Einstellung gleich | Folgen-Test: derselbe Lauf doppelt (Links mit bzw. ohne `&stoff=…`), Vergleich nach jedem Schritt; dazu für alle Jahrgänge × Zweig: `setKlasse(k)` gegen `setKlasse({ …k, stoff })` | `raiseKlasseOffen` in `setKlasse` auch aus `k.stoff` speisen |
| Z2 | Die Schülerin kann den Vorschlag ändern: Nach dem Übernehmen wirkt jedes Häkchen genau wie ohne Vorschlag; `klasse.stoff` ändert sich durch kein Häkchen, kein „alle“, keinen Start einer Runde | Folgen-Test: `klasse.stoff` vor/nach jeder Aktion, die kein Link ist, gleich; `stoffOf` nach dem Häkchen = Erwartung aus `stoffToggle` | in `onStoffChange`/`setStoff` auch `klasse.stoff` schreiben (Quelltext-Test: `klasse.stoff` wird nur in `store.setKlasse` geschrieben) |
| Z3 | Ein Knopf holt den Vorschlag zurück: Aus jedem Zustand der Auswahl (leer, eigene, Obermenge, Teilmenge, mit gemerkter gesperrter Stufe) ist nach `stoffLkHolen` `stoffOf` = `stoffLkOf` | Folgen-Test nach jeder Aktion „zurückholen“; dazu einzeln alle fünf Ausgangslagen | `stoffLkHolen` nimmt nur offene Stufen bzw. vereinigt mit der alten Auswahl |
| Z4 | Übernehmen ersetzt die Auswahl nur, wenn der Vorschlag neu oder anders ist; derselbe Vorschlag mit anderem Jahrgang, ein Link ohne Vorschlag und `#klasse=keine` lassen `state.stoff` wie es ist; „Nicht übernehmen“ ändert nichts | Tabelle aller 3 × 3 Paare (bisher: kein Vorschlag, A, B · neu: kein Vorschlag, A, B) × {Auswahl leer, = A, eigene}; dazu ein Stand, dessen `klasse.stoff` eine nicht mehr vorhandene ID trägt (Vergleich über `stoffVon`, 3.3); Folgen-Test | `uebernimmKlasse` ruft `setStoff` immer |
| Z5 | „Der Link enthält nur den Jahrgang, die Auswahl der Stufen, die Auswahl der Tonarten und Ihren Vorschlag zum Wiederholen – keine Namen, keine Ergebnisse.“ | `test/klasse.test.js`: jeder Link aus `buildLink` passt auf ein festes Muster (Abschnitt 3); `test/views/lehrkraft.test.js`: Link aus dem Formular hängt nur vom Formular ab; der vorhandene Test `:111-114` (kein Spielstand im Modul) bleibt | `klasseOf` hängt ein weiteres Feld an; `lehrkraft.js` liest `ctx.state` |
| Z6 | Entfernen: `#klasse=keine` nimmt den Vorschlag mit dem Jahrgang; die Auswahl der Schülerin bleibt, der Fortschritt bleibt, es schließt sich nichts (wie bisher) | Folgen-Test nach `clearKlasse`: `stoffLkOf` leer, `stoffOf`, `levels`, `rep` unverändert, `isUnlocked` nie von offen auf gesperrt | `clearKlasse` löscht `state.stoff` |
| Z7 | Rundlauf: `parseLink(buildLink(k))` ergibt `k`, für jede Teilmenge der Stufen ohne Hilfen je Paket (vollständig: höchstens 2^8 je Paket) und für Zufallsmengen über alle Pakete; jeder nicht kanonische oder fremde Wert → `null` (Liste in Abschnitt 3) | `test/klasse.test.js` | Maske um ein Bit verschoben; führende Null erlaubt; Stufe mit Hilfen angenommen |
| Z8 | „Das Paket enthält die Einstellung oben.“ (`MEBIS_TEXT`, `lehrkraft.js:84`) gilt auch für den Vorschlag | `test/views/lehrkraft.test.js` (bei `:543-557`, derselbe Test um Häkchen erweitert – neuer Fall, Erwartungen bleiben), `test/mebis-paket.test.js`: `parseLink(klasseWert(k))` mit `stoff` | `mebisKlasse` ohne `stoff` |
| Z9 | Sicherung: Ein Stand mit Vorschlag liest sich zurück; Dateien im Format 1 und 2 laden wie bisher; `mergeImport`: Vorschlag des Geräts bleibt | `test/sicherung.test.js`, `test/sicherung-faelle.js` (böse Werte für `klasse.stoff`) | `klasseOk` ohne `stoff` (Rundlauf rot); `stoff: jeder` (böse Fälle rot) |
| Z10 | Karte der Schülerin sagt die Wahrheit: K1 „Angehakt ist der Vorschlag deiner Lehrkraft.“ steht genau dann da, wenn es einen Vorschlag gibt und `stoffOf` = `stoffLkOf`; K2 „… Angehakt ist gerade eine andere Auswahl.“ genau dann, wenn es einen Vorschlag gibt und `stoffOf` ≠ `stoffLkOf` (auch nach `reset` und `mergeImport`, ohne dass die Schülerin etwas geändert hat – deshalb sagt K2 nicht „du hast geändert“); die Zahl „noch nicht offen“ = vorgeschlagen ∩ angehakt ∩ gesperrt | `test/views/practice.test.js`: `stoffModel` und der Text von `#stLkInfo` über die Stände des Folgen-Tests (darunter nach `reset` und `mergeImport`) | Vergleich nur über die Länge der Listen; K2 nur nach einem Häkchen |
| Z11 | K3/T4 „kommt in die Runde, sobald sie offen ist“: Jede angehakte Stufe, die offen ist, steht nach höchstens ⌈Zahl der angehakten offenen Stufen / `MAX_STUFEN`⌉ Aufrufen von `stoffPlan` mit fortgeschriebenem `done` (`stoffDone`, „Noch eine Runde“) einmal im Plan; eine gesperrte nie; wird sie geöffnet (Jahrgang-Link, 8 von 10, `unlockAll`), gilt für sie dasselbe. **Ausnahme, ausdrücklich:** Hörstufen ohne Ton, solange andere Stufen da sind (`repeat.js:513-516`) – das sagt die Karte schon mit `HEAR_WAIT_TEXT`/`HEAR_NONE_TEXT` | Folgen-Test in `test/repeat.test.js`: nach jedem Schritt Runden bis zur Grenze planen (mit und ohne Ton), dazu die Fälle „eben geöffnet“ | `stoffPlan` lässt Stufen aus `stoffLkOf` weg; `stoffLkHolen` verwirft gesperrte Stufen (Grenze ⌈n / `MAX_STUFEN`⌉ nur mit höchstens einer Ratestufe, sonst ⌈n / 2⌉ – siehe „Umgesetzt AP 1“, Abweichung vom Wortlaut Z11) |

„Nichts verlässt das Gerät“ bleibt unverändert wahr (kein neuer Netzweg; vorhandene Tests). Der Vorschlag ist **kein
Schutz und keine Pflicht**: Kein Text nennt ihn „Aufgabe“, „Pflicht“ oder „Hausaufgabe“.

### 3. Genaue Formen

**3.1 Link-Angabe `stoff`** (fünfte Angabe, immer zusammen mit `klasse=N`)

- Form: `stoff=<paket>:<maske>(,<paket>:<maske>)*`. `<paket>` = Paket-ID. `<maske>` = Hexzahl in Kleinbuchstaben
  ohne führende Null, größer 0, höchstens 7 Ziffern (`STOFF_HEX_MAX = 7`, also Pakete bis 28 Stufen; ein Test
  verlangt das für alle `PACKS`). **Bit n − 1 = Stufe n** des Pakets (`level.no ?? i + 1`).
  Beispiel: `#klasse=7&stoff=intervalle:a,dreiklang:aa` = Intervalle 2 und 4, Dreiklänge 2, 4, 6, 8.
- Voreinstellung: **die Angabe fehlt** (kein Vorschlag). `stoff=` (leer) ist ungültig (wie jede leere Angabe,
  `klasse.js:112`). `buildLink` hängt `&stoff=…` als letzte Angabe an (Reihenfolge `klasse`, `zweig`, `dran`, `vz`,
  `stoff`), nur Pakete mit mindestens einer Stufe, in der Reihenfolge der Pakete – jeder bisherige Link bleibt
  Zeichen für Zeichen gleich.
- `parseLink` (streng) → `null` bei: `stoff` ohne `klasse` oder mit `klasse=keine`; unbekanntem oder doppeltem Paket;
  alter Paket-ID `akkorde`; Großbuchstaben, führender Null, `0`, mehr als 7 Ziffern, anderem Zeichen; einem gesetzten
  Bit ohne Stufe oder auf einer Stufe **mit** Hilfen. Reihenfolge der Pakete im Link beliebig (wie bei `dran`).
- Ergebnis: `{ jahrgang, zweig, dran, vz?, stoff? }`; `stoff` = Liste der Stufen-IDs in der Reihenfolge der Pakete,
  mindestens eine; **ohne Angabe fehlt das Feld** (kanonisch wie `vz`) – alle vorhandenen `deepEqual`-Tests auf
  `parseLink` bleiben unverändert.
- „Stufe ohne Hilfen“ in `klasse.js`: eigene kleine Prüfung mit derselben Regel wie `repeat.inBox` (`klasse.js` bindet
  nichts ein, `repeat.js:6-7`); ein Test verlangt für jede Stufe aller `PACKS` Gleichheit mit `repeat.inBox`.
- `isKlasseLink`: Muster um `stoff` erweitert (ein verunglückter Link `#stoff=…` zeigt den Hinweis statt nichts).
- `sameKlasse`: zusätzlich gleiche Menge `stoff` (fehlt = leer) – ein Link, der nur den Vorschlag ändert, fragt.
- `klasseText`: hängt zuletzt „Vorschlag zum Wiederholen: n Stufen“ („1 Stufe“) an, nur mit Vorschlag.
- Gelesen in `klasse.js` nur über **`stoffVon(k)`** (neu, exportiert: Liste der Zeichenketten aus `k.stoff`, sonst
  `[]`); `buildLink` wirft bei einer ID, die keine Stufe ohne Hilfen der Pakete ist („Ungültiger Vorschlag“).

**3.2 Spielstand `state.klasse.stoff`** (kein neues Feld oben im Stand)

| | |
|---|---|
| Form | Liste von Stufen-IDs (Zeichenketten), mindestens eine, Reihenfolge der Pakete |
| Voreinstellung | **fehlt** (auch in `fresh()`: `klasse: null`, `store.js:45`); alte Stände: fehlt = kein Vorschlag, **keine Umstellung, kein Marker** |
| geschrieben | nur in `store.setKlasse` (`store.js:673`: `…(stoff.length ? { stoff: […] } : {})`); geprüft dort ohne Pakete: fehlt/`null` oder nicht leere Liste von Zeichenketten der Form `STUFE`, sonst wirft es wie bisher; `clearKlasse` entfernt ihn mit dem Jahrgang |
| gelesen | nur über **`repeat.stoffLkOf(state, packs)`** = `cleanIds(stoffVon(state.klasse), packs)` (bereinigt wie `stoffOf`: nur vorhandene Stufen ohne Hilfen) |
| `store.reset` | bleibt (Teil von `klasse`, `store.js:766`) – Einstellung, kein Fortschritt |
| `STAND_FELDER` | unverändert (`sicherung.js:99`); der Test „Schreibstellen am Stand“ (C-N2) bleibt unverändert |
| `FELD_OK` | `klasseOk` bekommt `stoff: (a) => Array.isArray(a) && a.length > 0 && a.every((id) => typeof id === "string" && STUFE.test(id))` (`sicherung.js:152-157`) |
| `SICHERUNG_FORMAT` | **3** (Regel 09.12.2026 sinngemäß: Eine App mit Format 2 lehnt `klasse.stoff` als „keine Sicherung“ ab; mit Format 3 meldet sie „neuere Version“). `MARKER_AB_FORMAT` bleibt `{ 2: … }` (kein neuer Marker) |
| `mergeImport` | unverändert: `klasse` des Geräts bleibt samt Vorschlag (`sicherung.js:216`), `stoff` (Auswahl) kommt aus der Datei |
| Umstellungen später | Wer Stufen-IDs umbenennt, benennt auch `klasse.stoff` um (wie `state.stoff`, `store.js:412-419`) – Kommentar an `setKlasse` und in ARCHITEKTUR |

**3.3 Neue reine Funktionen in `src/repeat.js`** (AP 1)

- `stoffLkOf(state, packs)` → IDs (siehe oben).
- `stoffLkGleich(state, packs)` → `true`, wenn es einen Vorschlag gibt und `stoffOf` dieselbe Menge ist.
- `stoffLkHolen(state, packs)` → `setStoff(state, packs, stoffLkOf(…))`, nur mit Vorschlag (sonst ändert es nichts);
  nimmt **alle** vorgeschlagenen Stufen, auch auf diesem Gerät gesperrte (sie bleiben gemerkt wie bisher und kommen in
  die Runde, sobald sie offen sind – `stoffPlan` filtert beim Start).
- `uebernimmKlasse(state, packs, k)` → der einzige Weg, den `app.js` nach „Übernehmen“/„Entfernen“ geht:
  `k.keine` → `clearKlasse`; sonst `setKlasse`, und wenn der neue Vorschlag nicht leer ist und sich vom bisherigen
  unterscheidet, `setStoff(state, packs, neu)`. Rückgabe `{ ersetzt: true | false }`.
  „Unterscheidet“ heißt hier und in `klasseStoffNote` dasselbe wie in `sameKlasse`: andere **rohe** Menge aus
  `klasse.stoffVon` (eine Lesefunktion für die Frage „anderer Vorschlag?“, Planprüfung C3); angehakt wird die
  bereinigte Liste (`stoffLkOf`). `stoffLkGleich` (Karte) vergleicht bereinigt mit `stoffOf`.
- `klasseStoffNote(state, packs, k)` → Zusatzsatz für den Dialog (Abschnitt 5, K6), `""` wenn sich am Vorschlag
  nichts ändert. `app.js:202-203` hängt ihn **hinter** die vorhandene Zeichenkette (die bleibt wörtlich stehen:
  `test/views/lehrkraft.test.js:132` sucht sie samt Backticks im Quelltext, `test/mebis-modus.test.js:346` vergleicht
  den Text ohne Vorschlag).

**3.4 Ansichten**

- `stoffModel` (`practice.js:519`): neues Feld **`lk`**, nur mit Vorschlag (sonst fehlt es – vorhandene Tests auf das
  Modell bleiben): `{ ids, n, gleich, zu }` (`n` = Zahl der vorgeschlagenen Stufen, `zu` = vorgeschlagen ∩ angehakt ∩
  gesperrt). Mit `lk` ist `suggest` `null` (F6). Je Stufe des Vorschlags, die offen ist, die Marke
  `{ k: "lk", text: "Vorschlag" }` als letzte Marke.
- Formular der Lehrkraft: `form.stoff` (Liste von IDs, fehlt = kein Vorschlag; `presetForm` liefert es nicht,
  `isPreset` beachtet es nicht – beide Tests bleiben). `klasseOf` (`lehrkraft.js:34-37`) hängt `stoff` an, wenn
  nicht leer.
- mebis-Lernpaket: `src/mebis-paket.js` bleibt unverändert. `klasseWert` (`:118`) trägt den Vorschlag über `buildLink`;
  ein Paket mit Vorschlag heißt ohne Codeänderung `notenheld-mebis-eigene-auswahl.zip` (`paketName`, `:127-131`: der
  Link weicht von der Voreinstellung ab) – so gewollt, ein Test hält es fest (AP 1, `test/mebis-paket.test.js`).

**3.5 Länge und QR-Code** (gemessen 13.12.2026 mit `buildLink` und `qrMatrix` aus cd64699, `&stoff=…` von Hand
nach 3.1 angehängt; Basis `https://sandrastoerkel.github.io/notenlernapp/` wie in den Tests; AP 2 schreibt die Zahlen
nach dem Bau als Test fest und meldet Abweichungen)

| Fall | Zeichen | QR-Version |
|---|---|---|
| Beispiel `#klasse=7&stoff=intervalle:a,dreiklang:aa` | 87 | 6 |
| Jahrgang 6 + alle 37 Stufen (`&stoff=` mit sieben Paketen: 99 Zeichen) | 154 | 9 |
| längster Link mit Voreinstellung bei „Was ist dran?“ (Jahrgang 10–13, MuG, vz 7) + alle 37 | 170 | 9 |
| längster Link heute ohne Vorschlag (alle sieben `dran` abweichend, MuG, vz) | 159 | 9 |
| derselbe + alle 37 | 258 | **kein Code** (über 213) |

Folge: Mit der Voreinstellung bei „Was ist dran?“ passt jeder Vorschlag in den Code. Nur wer in vielen Paketen von
der Voreinstellung abweicht **und** viele Pakete vorschlägt, bekommt den vorhandenen Hinweis `QR_TOO_LONG` und gibt
den Link als Text weiter (der Link selbst funktioniert). Die lesbare Form (`noten:3.5.8…`) wurde verworfen: alle 37
= 157 Zeichen Zusatz, mit Jahrgang 6 schon 212 Zeichen (Version 10), mit dem nächsten Paket kein Code mehr.
Grenze beim längsten `dran`-Link (159 Zeichen) mit den breitesten Masken (Planprüfung C2, gemessen vom Prüfer,
nachgerechnet): Vorschlag aus 1 Paket 180 Zeichen (Version 9), aus 2 Paketen 195 (Version 10), aus 3 Paketen 210
(Version 10), **ab 4 Paketen (225) kein Code**. AP 2 schreibt diese Zahlen als Test fest.

### 4. Seite „Für Lehrkräfte“ und Karte der Schülerin

**Lehrkraft:** neue Karte „Vorschlag zum Wiederholen“ zwischen „Was ist dran?“ und „Link für die Klasse“
(`index.html`, nach `:245`). Inhalt `#tStoff` aus `lehrkraft.js` (reine Bausteine, getestet):
- je Paket mit Stufen ohne Hilfen ein aufklappbarer Block im Aussehen der Auswahlkarte der Schülerin – dieselben
  CSS-Klassen `st-pack`, `st-all`, `st-details`, `st-sum`, `st-levels`, `st-level` (`css/style.css:867-887`), eigene
  Datenattribute `data-lk-pack`, `data-lk-all`, `data-lk-id`, `data-lk-count`; im Kopf „alle“ und „n gewählt“; je Stufe
  ein Häkchen „Stufe n · {Titel}“ (wie `optionsFor`, `lehrkraft.js:19-24`, ohne „bis“). Keine Marken, nichts gesperrt.
- neue reine Funktionen: `stoffGruppen(packs, chosen)`, `stoffFormHtml(packs, chosen)`,
  `stoffFormToggle(packs, chosen, { id | pack, on })`, `stoffZahlText(n)`. Kein Import aus `practice.js` oder
  `repeat.js` (die Regel „ohne Hilfen“ kommt über eine neue Ausfuhr `klasse.stoffWaehlbar(pack)` → Stufen ohne Hilfen
  mit Nummer, dieselbe Prüfung wie in `parseLink`).
- Zeile `#tStoffZahl` („Kein Vorschlag“ / „n Stufen im Vorschlag“), Knopf `#tStoffLeer` „Vorschlag leeren“ (gesperrt
  ohne Vorschlag). Jahrgang, Zweig und „Voreinstellung für Jahrgang n“ lassen den Vorschlag stehen (F7); jedes Öffnen
  der Seite beginnt ohne Vorschlag.
- `update()` (`lehrkraft.js:227-243`) führt Häkchen, Zähler, Link, `#tWhat`, QR und die mebis-Meldung nach; nach einem
  Häkchen wird die Karte nicht neu aufgebaut (Fokus und aufgeklappte Pakete bleiben).

**Schülerin:** Auswahlkarte `#pStoff`, nur mit Vorschlag (`model.lk`), zwischen Einleitung und Paketen:
- Zeile `#stLkInfo` (`aria-live="polite"`): K1 bzw. K2, dazu K3, wenn `zu > 0`.
- Knopf `#stLk` „Vorschlag deiner Lehrkraft zurückholen“ (Klasse wie `#stSuggest`: `btn ghost st-suggest`), immer
  bedienbar: `stoffLkHolen`, speichern, Karte neu aufbauen, Fokus zurück auf `#stLk`.
- `#stSuggest` „Vorschlag für Jahrgang n“ steht mit Vorschlag der Lehrkraft nicht da (F6).
- Marke „Vorschlag“ an jeder offenen vorgeschlagenen Stufe (bleibt auch, wenn das Häkchen entfernt ist – so sieht man,
  was vorgeschlagen war). `applyStoff` führt `#stLkInfo` nach jedem Häkchen nach.
- Dialog (`app.js:195-220`): `#klasseWhat` nennt den Vorschlag über `klasseText`; `#klasseNote` bekommt den Zusatz
  `klasseStoffNote`; „Übernehmen“/„Entfernen“ rufen `repeat.uebernimmKlasse` statt `store.setKlasse`/`clearKlasse`
  direkt. Kein neues Element in `index.html` (der Ersatz-DOM in `test/mebis-modus.test.js` bleibt).
- Startseite und Statistik zeigen den längeren `klasseText` ohne Codeänderung (`home.js:162`, `stats.js:158`); bei
  320 px messen (AP 4).

### 5. Texte – Entwurf, nach Rückkehr von Sandra prüfen

Lehrkräfte „Sie“, Kinder „du“; kein Wort der Wortliste; „Stufe“ bleibt. Kommen auf `URLAUB/NACHPRUEFUNG.md`.

Seite „Für Lehrkräfte“:
- T1 Kopf (`index.html:225`, **geändert**): „… Der Link enthält nur den Jahrgang, die Auswahl der Stufen, die Auswahl
  der Tonarten und Ihren Vorschlag zum Wiederholen – keine Namen, keine Ergebnisse. …“ (Rest unverändert)
- T2 Überschrift: „Vorschlag zum Wiederholen“
- T3 „Haken Sie an, was Ihre Klasse wiederholen soll. Bei „Wiederholen nach Stoff“ sind diese Stufen dann angehakt. Es
  bleibt ein Vorschlag: Jede Schülerin und jeder Schüler kann die Auswahl ändern und Ihren Vorschlag mit einem Knopf
  zurückholen.“
- T4 (klein, grau) „Zur Wahl stehen die Stufen ohne Hilfen. Der Vorschlag öffnet und sperrt nichts: Eine Stufe, die auf
  einem Gerät noch nicht offen ist, kommt dort erst in die Runde, wenn sie offen ist. Einen Vorschlag nehmen Sie
  zurück, indem Sie einen neuen Link ohne Vorschlag weitergeben.“
- T5 „Kein Vorschlag“ · „1 Stufe im Vorschlag“ · „n Stufen im Vorschlag“
- T6 Knopf „Vorschlag leeren“
- T7 je Paket „alle“ (Screenreader „{Paket}: alle“), „n gewählt“; je Stufe „Stufe n · {Titel}“
- T8 Teil von `klasseText` (Karte „Link für die Klasse“, QR-Etikett, Dialog, Startseite, Statistik): „Vorschlag zum
  Wiederholen: 1 Stufe“ / „… n Stufen“ – z. B. „Jahrgang 7, Vorschlag zum Wiederholen: 6 Stufen“
- T9 Karte „Jahrgang wieder entfernen“ (`index.html:261`, **ergänzt** um einen Satz): „Auch Ihr Vorschlag zum
  Wiederholen entfällt; die Auswahl der Schülerinnen und Schüler bleibt.“

Karte „Wiederholen nach Stoff“ und Dialog (Kinder):
- K1 „Angehakt ist der Vorschlag deiner Lehrkraft.“
- K2 „Deine Lehrkraft schlägt n Stufen vor. Angehakt ist gerade eine andere Auswahl.“ („… schlägt 1 Stufe vor. …“) –
  bewusst nicht „Du hast … geändert“: Nach „Zurücksetzen“ oder „Sicherung laden“ weicht die Auswahl ab, ohne dass
  die Schülerin sie geändert hat (Planprüfung B2).
- K3 „n davon sind bei dir noch nicht offen. Sie kommen in die Runde, sobald sie offen sind.“ / „Eine davon ist bei
  dir noch nicht offen. Sie kommt in die Runde, sobald sie offen ist.“
- K4 Knopf „Vorschlag deiner Lehrkraft zurückholen“
- K5 Marke an der Stufe: „Vorschlag“
- K6 Zusatz im Dialog „Einstellung deiner Lehrkraft übernehmen?“ (hinter dem vorhandenen Satz):
  - neuer oder anderer Vorschlag: „Bei „Wiederholen nach Stoff“ sind dann die Stufen angehakt, die deine Lehrkraft
    vorschlägt. Du kannst die Auswahl jederzeit ändern.“ – und nur, wenn die Schülerin schon eine andere eigene
    Auswahl hat: „Deine bisherige Auswahl dort wird ersetzt.“
  - bisher Vorschlag, neuer Link ohne: „Der Vorschlag deiner Lehrkraft zum Wiederholen entfällt. Deine Auswahl bleibt.“
  - „Jahrgang entfernen?“ mit bisherigem Vorschlag, hinter „Dein Fortschritt bleibt, es schließt sich nichts.“:
    „Der Vorschlag deiner Lehrkraft zum Wiederholen entfällt. Deine Auswahl bleibt.“
- Rückfall nur nach Messung (320 px): K5 entfällt bzw. K2 kürzer „Deine Lehrkraft schlägt n Stufen vor.“ (im Bericht).

### 6. Arbeitspakete (je ein Lauf, etwa 45 Minuten; Reihenfolge AP 1 → AP 2 ∥ AP 3 → AP 4)

Jede Datei gehört genau einem AP. AP 2 und AP 3 laufen nach AP 1 parallel in eigenen Worktrees; sie teilen keine
Datei und kein Maß (AP 2 nutzt vorhandene CSS-Klassen unverändert; braucht AP 2 doch CSS, meldet es das und AP 4
ergänzt es).

**AP 1 Kern: Link, Spielstand, Sicherung**
- Dateien: `src/klasse.js`, `src/store.js` (nur `setKlasse`, `:663-675`, und Kommentare), `src/repeat.js` (3.3),
  `src/sicherung.js` (`:19`, `:152-157`), `src/scorm.js` (nur der Kopfkommentar `:3-6`: Format 3 seit Welle 15 E,
  Unterfeld `klasse.stoff`); Tests: `test/klasse.test.js`, `test/store.test.js`, `test/repeat.test.js`,
  `test/sicherung.test.js`, `test/sicherung-faelle.js`, `test/scorm.test.js`, `test/mebis-paket.test.js`.
- **Geänderte Erwartungen (Welle 15 E), sonst keine** – Grund überall: Format 3 (3.2). Vollständige Liste nach der
  Planprüfung (B1; dort in einer Kopie mit `SICHERUNG_FORMAT = 3` gemessen: 6 von 1210 Tests rot). Jede Stelle trägt
  den Kommentar „geändert (Welle 15 E)“; wo es geht, steht danach `SICHERUNG_FORMAT` statt einer festen Zahl, damit
  die nächste Formatstufe dieselben Stellen nicht wieder anfasst:
  - `test/sicherung.test.js:72-73`: `b.format` und `SICHERUNG_FORMAT` 2 → 3 (die eine Stelle mit fester Zahl).
  - `test/sicherung.test.js:899`: `SICHERUNG_FORMAT` 2 → 3; `:900` (`MARKER_AB_FORMAT` `{ 2: … }`) bleibt.
  - `test/sicherung.test.js:908-913`: Schleife über `[1, 2, 3, SICHERUNG_FORMAT + 1]`; „neuer“ gilt für
    `format > SICHERUNG_FORMAT` (vorher `format === 3`); Format 3 verhält sich wie Format 2 (mit allen Markern laden,
    ohne `schritte-neu` bzw. ohne `migrated` „keine“) – Bedingung `:914` von `format === 2` auf `format >= 2`.
  - `test/sicherung.test.js:938`: `eigen.format` = `SICHERUNG_FORMAT` (vorher 2).
  - `test/sicherung.test.js:941`: `{ …eigen, format: SICHERUNG_FORMAT + 1 }` → „neuer“ (vorher `format: 3`); dazu
    neu: dieselbe Datei mit `format: 2` lädt denselben Stand.
  - `test/scorm.test.js:128`: 2 → 3 (Text der Meldung nachziehen).
  - `test/scorm.test.js:787`: `neu.format` = `SICHERUNG_FORMAT` (vorher 2).
  - `test/scorm.test.js:796-797`: `echt.format` = `SICHERUNG_FORMAT` und `echt.format > 1` mit nachgezogenem Text.
  - Neuer Fall (keine geänderte Erwartung): eine Datei mit Format 2 **und** `klasse.stoff` lädt in dieser App (die
    Form gilt für alle Formate).
  Jede weitere rote Stelle wird vor dem Ändern gemeldet. Der Prüfer sucht am Anfang noch einmal nach festen Zahlen
  zum Format (`grep -rn "format" test/`); `test/sicherung-alt.json` bleibt Format 1 und muss weiter laden.
- Akzeptanz: Z1–Z4, Z6, Z7, Z9, Z11 als Tests; Z8 in `test/mebis-paket.test.js` (`klasseWert` mit `stoff`, Rundlauf);
  Test „`klasse.js`-Regel = `repeat.inBox` für jede Stufe“; Test „jedes Paket höchstens 28 Stufen“; alle vorhandenen
  Tests in `test/klasse.test.js`, `test/hoeren-jahrgang.test.js`, `test/qr.test.js`, `test/packs/hoeren.test.js`
  unverändert grün; `npm test` und jede Testdatei einzeln mit `timeout`.

**AP 2 Seite „Für Lehrkräfte“** (nach AP 1)
- Dateien: `src/views/lehrkraft.js`, `index.html` (nur `#view-lehrkraft`: `:225`, neue Karte nach `:245`, `:261`),
  `test/views/lehrkraft.test.js` (samt dem Ersatz-DOM `mitSeite` dort, der die neuen Elemente `#tStoff`,
  `#tStoffZahl`, `#tStoffLeer` kennen muss).
- **Geänderte Erwartung:** `test/views/lehrkraft.test.js:217-218` (Satz T1; der alte Wortlaut kommt in die Zeile
  „nicht mehr“). Sucht ein Test den Absatz `index.html:261` wörtlich: melden (am 13.12. kein Treffer mit `grep`).
- Die neue Karte liegt in `index.html` zwischen `<h3>Was ist dran?</h3>` und `<h3>Link für die Klasse</h3>` und fällt
  damit in die Ausschnitte von `test/views/lehrkraft.test.js:150` und `:211` (Planprüfung C1): Im statischen HTML
  der Karte stehen deshalb nur Klassen aus der Liste von `:221` (`card`, `stack`, `row`, `btn`, `ghost`, `small`,
  `muted`, `dran-row`, `dran-pack`, `lk-vz-…`) und kein „du/dein“ (`:152`); die `st-*`-Klassen kommen erst über
  `stoffFormHtml` in `#tStoff`. Beide Tests bleiben unverändert.
- Akzeptanz: Z5 und Z8 (Formular → Link, Formular → Paket nach jeder Änderung); reine Bausteine getestet (alle
  Stufen ohne Hilfen aus `PACKS` abgeleitet, nie aufgezählt); „alle“ an/aus; Jahrgangswechsel und „Voreinstellung“
  lassen den Vorschlag stehen; `isPreset`/`presetForm`-Tests unverändert; neuer Messtest „längster Link mit
  Vorschlag“ mit den Zahlen aus 3.5 (Länge, Version, Rücklesen mit `test/qrleser.js`; Grenze 1/2/3 Pakete mit Code,
  ab 4 Paketen beim längsten `dran`-Link `QR_TOO_LONG`); die Tests `test/views/lehrkraft.test.js:196-208` und `test/packs/hoeren.test.js:877-894` bleiben
  unverändert (159 Zeichen, Version 9); `:111-114` grün (kein Spielstand, kein `store.js`).

**AP 3 Karte der Schülerin und Dialog** (nach AP 1, parallel zu AP 2)
- Dateien: `src/views/practice.js`, `src/app.js` (nur `askKlasse`, `:195-220`), `css/style.css` (nur falls nötig, ein
  Block bei `:867-887`), `test/views/practice.test.js`, `test/mebis-modus.test.js`, `test/css.test.js` (nur bei neuem
  CSS).
- Neues CSS (falls nötig) steht im Abschnitt „Wiederholen nach Stoff“ und heißt `st-lk-…`: `test/css.test.js:252-276`
  verlangt dort den Vorsatz `st-` und eine feste Reihenfolge der Abschnitte (Planprüfung C8) – kein neuer Abschnitt.
- Akzeptanz: Z10; `stoffModel` ohne Vorschlag unverändert (kein Feld `lk`; `test/views/practice.test.js:860-874`
  bleibt); `stoffCardHtml` ohne Vorschlag Zeichen für Zeichen wie vorher (Test gegen den Stand cd64699 über die Stände
  des Folgen-Tests); mit Vorschlag `#stLkInfo`, `#stLk`, Marken, kein `#stSuggest`; `test/mebis-modus.test.js`: neuer
  Fall `klasse=7&stoff=…` im Lernpaket (Dialogtexte, „Übernehmen“ hakt an, „Nicht übernehmen“ ändert nichts),
  vorhandene Fälle unverändert; Quelltext-Test: `app.js` ruft `setKlasse`/`clearKlasse` nicht mehr direkt.
- **Dazu (Prüfung AP 2, B1, 14.12.2026):** ein Node-Test, der beide Sätze von T3 an den Code bindet: Link aus
  `linkFor` der Lehrkraft-Seite (mit Vorschlag) → Dialog „Übernehmen“ (`uebernimmKlasse` über den Weg von `app.js`) →
  `stoffOf` = Vorschlag („sind diese Stufen dann angehakt“); danach Häkchen ändern → `#stLk` vorhanden, Klick →
  `stoffOf` = Vorschlag („mit einem Knopf zurückholen“). **AP 2 geht nicht ohne AP 3 auf `main`.**

**AP 4 Skripte, Läufe, Doku, Cache** (nach dem Zusammenführen)
- Dateien: `sw.js` (`-26`), `docs/screens/ueberlauf.mjs`, `docs/screens/spiel.mjs`, `docs/screens/pruefung.mjs`,
  neu `docs/screens/vorschlag.mjs`, `test/screens.test.js`, `docs/ARCHITEKTUR.md`, `docs/KONZEPT.md` (falls dort der
  Lehrkraft-Link beschrieben ist), `README.md`, `HANDOFF.md`, `CLAUDE.md` (nur „Stand“), `LESSONS.md`,
  `docs/PLAN.md` („Umgesetzt“, sofort committen).
- `ueberlauf.mjs` (läuft nur in Chromium, `spiel.mjs:35`): neue Zustände, alle Probe-Stände aus `fresh()` und über
  `uebernimmKlasse` gebaut, vorher mit den Funktionen der App nachgerechnet (Regel 04.12.2026): Lehrkraft-Seite mit
  allen Paketen aufgeklappt und allen 37 Häkchen; Lehrkraft-Seite im Fall „kein Code“; Dialog mit dem längsten
  `klasseText` und allen Zusätzen K6; Auswahlkarte mit Vorschlag (gleich / geändert / mit gesperrten, Marken an allen
  37); Startseite und Statistik mit dem längsten `klasseText`. `stoffCardDiff`/`STOFF_CARD` (`spiel.mjs`) um den
  Vorschlag erweitert, in `test/screens.test.js` ohne Browser getestet.
- `vorschlag.mjs` (Muster `motoren-glyphen.mjs`: Chromium, WebKit, Firefox, je 320 und 420 px): Lehrkraft-Seite →
  Häkchen → Link lesen → frischer Kontext öffnet den Link → Dialog → „Übernehmen“ → Karte zeigt K1 und die Häkchen →
  ein Häkchen weg → K2 → `#stLk` → K1; „Nicht übernehmen“ → nichts angehakt; `#klasse=keine` → kein `#stLk`, Auswahl
  bleibt; je Schritt Überlauf-Messung der neuen Elemente; Ende mit Code 1 bei Abweichung.
- Läufe: `npm test`; jede Testdatei einzeln; `node docs/screens/vergleich.mjs cd64699` → **0 Unterschiede** in allen
  sieben Paketen (keine Änderung an Stufen, Engine, Aufgaben; ohne `--umbenannt`); `ueberlauf.mjs` `BREITEN=320` und
  `BREITEN=420` (je 0 Treffer, 0 Konsolenfehler); `vorschlag.mjs` in drei Motoren; `mebis.mjs` in drei Motoren (Paket
  mit Vorschlag); `pruefung.mjs` (Ziel `/tmp/notenheld-pruefung-w15e/`). `uhr40.mjs` nicht nötig (kein Eingriff ins
  Wiederholen über Tage) – der Prüfer bestätigt das am Diff von `repeat.js`.
- Doku: ARCHITEKTUR (Link-Formen bei `:1201`, `klasse.stoff` mit Lese- und Schreibfunktion, neue Funktionen,
  Karte), README (Lehrkraft-Link, Cache), HANDOFF, CLAUDE „Stand“.

**Gegenproben** (Prüfer, in einer Kopie des Repos; jede muss mindestens einen Test rot machen, sonst wird sie zum
Test): die elf Zeilen der Tabelle in Abschnitt 2, dazu: (11) `sameKlasse` ohne `stoff`; (12) `klasseText` ohne
Vorschlag-Teil; (13) `parseLink` nimmt `stoff` mit `klasse=keine`; (14) `buildLink` setzt `stoff` vor `vz`;
(15) `stoffLkOf` ohne `cleanIds`; (16) `store.reset` verliert `klasse.stoff`; (17) `SICHERUNG_FORMAT` bleibt 2;
(18) `stoffModel` zeigt `suggest` trotz `lk`; (19) Marke „Vorschlag“ auch an nicht vorgeschlagenen Stufen;
(20) `klasseStoffNote` nennt „wird ersetzt“ auch ohne eigene Auswahl; (21) `stoffFormToggle` „alle“ nimmt Stufen mit
Hilfen; (22) Jahrgangswechsel auf der Lehrkraft-Seite löscht `form.stoff`; (23) `uebernimmKlasse` vergleicht bereinigt
statt über `stoffVon` (Stand mit veralteter ID); (24) `readBackup` meldet erst ab Format 4 „neuer“.

### 7. Risiken

1. **Zwei „Vorschläge“** (Jahrgang, Lehrkraft) verwirren – deshalb F6; Prüfung aus Sicht der Schülerin sieht darauf.
2. **Dialog bei 320 px** wird mit T8 und K6 lang – messen; Rückfall: K6 kürzen, nie die vorhandenen Sätze.
3. **Gesperrte vorgeschlagene Stufen:** Ohne passenden Jahrgang im selben Link kann der Start gesperrt sein („Wähle
   mindestens eine Stufe.“). T4 sagt es der Lehrkraft, K3 der Schülerin; [OFFEN Sandra] ob die Lehrkraft-Seite Stufen
   über „dran“ zusätzlich kennzeichnen soll.
4. **Hex-Maske ist nicht lesbar** – die Seite zeigt daneben `klasseText` („… 6 Stufen“); [OFFEN Sandra] ob das reicht.
5. **Spätere Umbenennungen** von Stufen müssen `klasse.stoff` mitnehmen, und alte Links nennen dann alte Nummern
   (wie `dran`, Welle 16, C3) – Kommentar und ARCHITEKTUR; künftige Wellen (Kadenz, Hören 2) hängen Pakete hinten an
   und ändern die Masken nicht. Eine von Hand gebaute Datei mit Format 1 ohne Marker **und** `klasse.stoff` würde
   von `migrateSchritte` nicht mit umbenannt (Planprüfung C4); echte Dateien dieser Formate tragen das Feld nie.
6. **Format 3:** Ein Lernpaket oder Gerät mit älterer App liest neue Sicherungen als „neuere Version“ – gewollt.
   Das gilt für jede Sicherung und jedes `cmi.suspend_data` ab dieser Welle, auch ohne Vorschlag (dieselbe Abwägung
   wie in Welle 16; Planprüfung C7). **Ältere App und neuer Link:** Ein Gerät mit altem Stand der App (Cache bis -25)
   liest `…&stoff=…` als ungültig, zeigt „Dieser Link funktioniert hier nicht.“ und übernimmt auch den Jahrgang
   nicht – gewollt streng wie bei `vz` in Welle 13 (Planprüfung C5). Das gilt **auch mit Netz**: `sw.js` antwortet aus
   dem Cache zuerst, das Update wartet, bis „Neu laden“ getippt ist; danach muss der Link noch einmal geöffnet werden
   (die Raute ist dann gelöscht). Kein Datenverlust. (Berichtigt nach Prüfung Welle 15 E gesamt, C1: von Fable aus
   dem Code abgeleitet, nicht im Browser nachgestellt.)

### 8. Entschieden ohne Sandra (Fragen F1–F11, Voreinstellung fett, je ein Grund – zum Kopieren nach `URLAUB/NACHPRUEFUNG.md`)

- **F1 Ein Link oder zwei?** a) **Teil des Lehrkraft-Links** (`#klasse=N&…&stoff=…`) · b) eigener Link `#stoff=…`.
  Grund: ein Code an der Tafel, ein Dialog, Entfernen über den vorhandenen Link, das mebis-Lernpaket trägt den
  Vorschlag ohne neue Technik, und `sameKlasse`/`reset`/`mergeImport` gelten mit. Preis: kein Vorschlag ohne Jahrgang.
- **F2 Schreibweise im Link:** a) **Hex-Maske je Paket** · b) lesbare Liste. Grund: Messung 3.5.
- **F3 Ort im Spielstand:** a) **`klasse.stoff`** · b) neues Feld oben im Stand. Grund: gehört zur Einstellung der
  Lehrkraft, wird mit ihr gesetzt, behalten, entfernt; keine neue Schreibstelle.
- **F4 Wann ersetzt der Vorschlag die Auswahl?** a) **beim Übernehmen, nur wenn der Vorschlag neu oder anders ist**
  (der Dialog sagt es vorher) · b) nie von selbst, nur über den Knopf. Grund: Sandras „vorausgewählt“.
- **F5 Vorgeschlagene, aber gesperrte Stufen:** a) **bleiben gemerkt, öffnen sich nicht** · b) der Vorschlag öffnet
  sie. Grund: Leitsatz 15 C (die Stoff-Runde ändert `isUnlocked` nicht); öffnen kann die Lehrkraft über „Was ist
  dran?“.
- **F6 „Vorschlag für Jahrgang n“ neben dem Vorschlag der Lehrkraft:** a) **steht dann nicht da** · b) beide Knöpfe.
  Grund: ein Vorschlag, eine Quelle; die Häkchen bleiben frei.
- **F7 Lehrkraft-Seite, Jahrgangswechsel und „Voreinstellung“:** a) **Vorschlag bleibt stehen, eigener Knopf
  „Vorschlag leeren“** · b) wird mit zurückgesetzt. Grund: Der Vorschlag hängt nicht an der Tabelle des Jahrgangs.
- **F8 Marke „Vorschlag“ an der Stufe:** a) **ja** (Rückfall nach Messung: nein) · b) nein. Grund: Nach dem Ändern
  bleibt sichtbar, was vorgeschlagen war.
- **F9 Obergrenze für den Vorschlag:** a) **keine** (die Runde nimmt ohnehin höchstens 3 Stufen, „Noch eine Runde“
  wechselt durch) · b) höchstens n Stufen. Grund: „alle“ je Paket soll gehen; der seltene Fall ohne Code ist gedeckt.
- **F10 `SICHERUNG_FORMAT` 3, obwohl kein Feld oben im Stand dazukommt:** a) **ja** · b) nein. Grund: 3.2.
- **F11 „Nicht übernehmen“ im Lernpaket:** a) **fragt beim nächsten Öffnen wieder** (wie bisher beim Jahrgang) · b)
  neues Feld „abgelehnt“. Grund: kein weiteres Feld; Verhalten wie seit 15 F.

### 9. [OFFEN]

- Alle Maße bei 320/420 px (Dialog, Karte mit Marken, Startseite, Statistik, Lehrkraft-Karte) – erst nach dem Bau.
- Die Zahlen aus 3.5 nach dem Bau mit echtem `buildLink` bestätigen (AP 2).
- [OFFEN Sandra] Name des Lernpakets mit Vorschlag: heute ohne Codeänderung `notenheld-mebis-eigene-auswahl.zip`,
  obwohl die Seite nicht „eigene Auswahl“ sagt (Planprüfung C6); Alternative `…-jahrgang-7-vorschlag.zip`.
- [OFFEN Sandra] Texte T1–T9, K1–K6; Risiko 3 (Kennzeichnung über „dran“) und 4 (Lesbarkeit des Links); F1–F11.
- [OFFEN] Test mit einer echten Klasse bzw. Lehrkraft (wie „Test mit einem Kind“).

### Umgesetzt AP 1 „Kern: Link, Spielstand, Sicherung“ (Opus, 13.12.2026, Urlaubs-Lauf)

Zweig `welle-15e`. Commits: a999211 (Kern: `klasse.js`, `store.setKlasse`, `repeat.js`, `sicherung.js` Format 3,
Kopfkommentar `scorm.js`, die geänderten Erwartungen), 7f07014 (Tests), 422a464 (Tests aus den Gegenproben), dazu der
Commit mit diesem Eintrag und ARCHITEKTUR. Nur die Dateien aus der Liste von AP 1 (dazu `docs/PLAN.md`,
`docs/ARCHITEKTUR.md`); `sw.js` bleibt `-25` (AP 4), keine Ansicht, kein `index.html`, kein CSS.

Gebaut wie 3.1–3.3:
- `src/klasse.js`: `STOFF_HEX_MAX` 7, `STOFF_STUFEN_MAX` 28, `stoffWaehlbar(pack)` (Regel „ohne Hilfen“ wie
  `repeat.inBox`, für AP 2 schon exportiert), `stoffVon(k)`, `vorschlagText(n)` (T8); `parseLink` mit der Angabe
  `stoff` (streng, innere `parseStoff`), `buildLink` hängt `&stoff=…` zuletzt an und wirft „Ungültiger Vorschlag“,
  `isKlasseLink` mit `stoff`, `sameKlasse` mit der Menge `stoff`, `klasseText` mit T8 zuletzt.
- `src/store.js`: nur `setKlasse` (prüft und schreibt `klasse.stoff`, nur mit Vorschlag, eigene Kopie) und Kommentare
  (Feld `klasse` in `fresh()`, Hinweis „Umbenennungen nehmen `klasse.stoff` mit“).
- `src/repeat.js`: `stoffLkOf`, `stoffLkGleich`, `stoffLkHolen`, `uebernimmKlasse`, `klasseStoffNote` mit den Texten
  `STOFF_NOTE_NEU`, `STOFF_NOTE_ERSETZT`, `STOFF_NOTE_ENTFAELLT` (K6, Entwurf, wörtlich aus Abschnitt 5). Gemeinsame
  innere Bedingung `neuerVorschlag` für Übernehmen und Dialog (roh über `stoffVon` verglichen, angehakt wird
  bereinigt). Zusätzlich zu 3.3: Ist der neue Vorschlag bereinigt leer (nur veraltete IDs – über `parseLink` nicht
  erreichbar), wird nichts angehakt (sonst hätte `setStoff([])` die Auswahl gelöscht; Gegenprobe blieb grün → Test).
- `src/sicherung.js`: `SICHERUNG_FORMAT` 3, `klasseOk` mit `stoff` (nicht leere Liste von Stufen-IDs);
  `MARKER_AB_FORMAT` bleibt `{ 2: … }`. `src/scorm.js`: nur der Kopfkommentar.

**Geänderte Erwartungen (Welle 15 E)** – genau die Liste aus AP 1, Grund überall Format 3; mit `SICHERUNG_FORMAT = 3`
waren vorher genau 6 von 1210 Tests rot (wie in der Planprüfung gemessen), sonst keiner:
- `test/sicherung.test.js` „backupOf: Form der Datei …“: `b.format` = `SICHERUNG_FORMAT`, `SICHERUNG_FORMAT` 3.
- `test/sicherung.test.js` „Welle 16, Zusage 6: sieben Marker …“: `SICHERUNG_FORMAT` 3; Schleife über
  `[1, 2, 3, SICHERUNG_FORMAT + 1]`, „neuer“ für `format > SICHERUNG_FORMAT`, Bedingung `format >= 2`.
- `test/sicherung.test.js` „Welle 16, Zusage 6: 17 alte Stände …“: `eigen.format` = `SICHERUNG_FORMAT`,
  `format: SICHERUNG_FORMAT + 1` → „neuer“; neu dazu: dieselbe Datei mit `format: 2` lädt denselben Stand.
- `test/scorm.test.js` „Konstanten: …“: 2 → 3 (Text der Meldung nachgezogen).
- `test/scorm.test.js` „Welle 16, C5: mebis-Stand mit Format 1 …“: `neu.format` = `SICHERUNG_FORMAT` (der Testtitel
  nennt weiter „als Format 2 geschrieben“; Titel nicht geändert).
- `test/scorm.test.js` „Welle 16, C5: ein Stand im Format nach dem eigenen …“: `echt.format` = `SICHERUNG_FORMAT`,
  Text von `echt.format > 1` nachgezogen.
Keine weitere vorhandene Erwartung geändert; `test/klasse.test.js`, `test/hoeren-jahrgang.test.js`,
`test/qr.test.js`, `test/packs/hoeren.test.js` nur ergänzt bzw. unverändert, alle grün.

Neue Tests (Akzeptanz): `test/klasse.test.js` – Regel „ohne Hilfen“ = `repeat.inBox` für jede Stufe (und Grenzfälle),
jedes Paket höchstens 28 Stufen, Z7 Rundlauf für jede Teilmenge je Paket (vollständig, Maske von Hand nach 3.1) und
3000 Zufallsmengen über alle Pakete mit Jahrgang/Zweig/`dran`/`vz` (Z5-Muster, `stoff` zuletzt, Link ohne Vorschlag
Zeichen für Zeichen gleich, Reihenfolge beliebig), 60 ungültige Formen (auch HTML, prozentkodiert, `__proto__`),
`isKlasseLink`, `buildLink` wirft, `sameKlasse`, `klasseText` (T8). `test/store.test.js` – `setKlasse` mit `stoff`
(Kopie, `clearKlasse`, `reset`), böse Werte abgewiesen (Stand bleibt), Z1 für alle Jahrgänge × Zweig × drei Stände ×
vorheriger Jahrgang. `test/repeat.test.js` – `stoffLkOf`, `stoffLkGleich`, Z3 (fünf Ausgangslagen), Z4 (Tabelle
3 × 3 × 3 × zwei Jahrgänge, `#klasse=keine`, unbrauchbare Einstellung schreibt nichts), C3/Gegenprobe 23 (veraltete
ID), veralteter Vorschlag, K6-Wortlaut, Quelltext-Test „`klasse.stoff` nur in `setKlasse`“, **Folgen-Test** Z1–Z4, Z6,
Z11 (12 Startstände aus `fresh()` × {ohne, 5, 7, 7 MuG} × {nichts, Teil, `unlockAll`}, je 2000 Schritte mit festem
Samen, 16 Aktionen je mindestens 100-mal; Lauf mit und ohne Vorschlag im Link nebeneinander, nach jedem Schritt alle
Zusagen; Z9-Rundlauf in der Aktion „Sicherung“). `test/sicherung.test.js` + `test/sicherung-faelle.js` – Z9 (Rundlauf
Format 3, Format 1/2 mit `klasse.stoff` laden, 19 böse Werte für `klasse.stoff` über `readBackup` in Format 1, 2, 3,
`mergeImport`). `test/mebis-paket.test.js` – Z8 (`klasseWert` mit Vorschlag, Rundlauf über `data-klasse`, Paketname
`notenheld-mebis-eigene-auswahl.zip` wie in 3.4 gewollt).

**Abweichung vom Wortlaut Z11 (gemeldet):** Die Grenze „⌈n / `MAX_STUFEN`⌉ Aufrufe“ hält der Code nur, solange
höchstens eine Ratestufe angehakt ist. Mit zwei und mehr Ratestufen (Kasten: `schritte-3`, `dreiklang-2`,
`hoeren-2`, `hoeren-10`) nimmt `stoffPlan` nach der Ratestufen-Regel aus Welle 15 C (`shareOut`: jede Ratestufe
mindestens 4 Aufgaben) nur zwei Stufen je Runde; der Folgen-Test fand das im ersten Lauf. Der Test prüft deshalb
⌈n / 3⌉ mit höchstens einer Ratestufe und ⌈n / 2⌉ sonst. Die Zusage K3/T4 („kommt in die Runde, sobald sie offen
ist“) bleibt wahr; `stoffPlan` wurde nicht geändert (AP 1 ändert das Verhalten der Runden nicht).

Läufe (13.12.2026): `npm test` 1237 Tests, 1237 grün, 0 rot (vorher 1210). Jede Testdatei einzeln mit `timeout 300`:
49 Dateien, 0 rot (Lauf nach 7f07014 und noch einmal nach 422a464). `node docs/screens/vergleich.mjs
cd64699`: 592 Runden, 25218 Zustände, **kein Unterschied** (ohne `--umbenannt`). Browser-Läufe (`ueberlauf.mjs`)
nicht nötig: AP 1 ändert nichts Sichtbares (keine Ansicht, kein HTML, kein CSS).

Gegenproben (Kopie des Repos unter `/tmp`, je Lauf eine ganze Code-Stelle, die sechs Testdateien von AP 1): 45
Veränderungen – die zutreffenden Zeilen der Tabelle in Abschnitt 2 (Z1, Z2, Z3 ×2, Z4, Z6, Z7 ×4, Z8, Z9 ×2, Z11) und
aus Abschnitt 6 die Nummern 11–17, 20, 23, 24 (18, 19, 21, 22 gehören zu AP 2/3), dazu 24 eigene. Erster Lauf: 44
rot, 1 grün („`neuerVorschlag` ohne Schutz vor leerem bereinigtem Vorschlag“ → neuer Test, danach rot). Eine
Gegenprobe (führende Null) war im ersten Lauf wegen eines Sondermusters mit `$` in der Ersetzung (`String.replace`) kaputt (alle Dateien rot) und wurde mit
einer Ersetzungsfunktion wiederholt: rot nur in `test/klasse.test.js`. Zweiter Lauf über alle 45 (Stand 422a464,
mit Ersetzungsfunktion): **45 von 45 rot**, 0 grün, 0 ohne Treffer.

Offen für AP 2/3/4: `stoffWaehlbar` ist da (AP 2); `uebernimmKlasse`/`klasseStoffNote` warten auf `app.js` (AP 3);
`stoffModel.lk` (AP 3); Messwerte 3.5 mit echtem `buildLink` (AP 2); Cache `-26` (AP 4).

### Geprüft AP 1 (Fable, 13.12.2026): A0 B1 C6, B1 behoben

Bericht `/tmp/claude-0/pruefung_ap1.md` (Stand 7c45fc8), Urteil „bestanden mit Hinweisen“. Fable-Läufe: `npm test`
1237/1237, 49 Dateien einzeln 0 rot, `vergleich.mjs cd64699` kein Unterschied. Eigene Veränderungen Fables: 25, davon
**20 rot, 5 grün** (M6, M23: Lücke B1; M20: Lücke C1; M19, M24: gleichwertig).
- **B1 behoben** (Nacharbeit, Commit „Welle 15 E, AP 1, Prüfung B1/C2“; danach `npm test` 1237/1237, 49 Dateien einzeln 0 rot): gleich große, verschiedene Vorschläge waren ungetestet
  (`gleicheMenge` in `klasse.js` und `repeat.js` hätte nur die Größe vergleichen dürfen, ohne dass ein Test rot wird).
  Neu: `test/klasse.test.js` `sameKlasse` falsch für `intervalle:a` gegen `intervalle:28`; `test/repeat.test.js`
  Vorschlag C in der Z4-Tabelle (so groß wie A, eine Stufe anders; Zahl der Fälle **geändert** 3 × 3 × 3 × 2 →
  4 × 4 × 3 × 2, Grund: neuer Vorschlag), Folgen-Test mit der Aktion „linkGetauscht“ (bisheriger Vorschlag, eine Stufe
  getauscht), `klasseStoffNote` mit gleich großer, anderer eigener Auswahl → „wird ersetzt“. M6 und M23 in einer Kopie
  ohne `.git` wiederholt, gegen alle 49 Dateien: **M6 rot** (`test/klasse.test.js`), **M23 rot**
  (`test/repeat.test.js`) – 2 von 2.
- **C2 behoben:** §2 Zeile Z11 und der Kopfkommentar von `pruefeZ11` (`test/repeat.test.js`) verweisen auf die
  Abweichung oben. Die Abweichung gehört zusätzlich auf `URLAUB/NACHPRUEFUNG.md` „Entschieden ohne Sandra“ (Zweig
  `urlaub`, nicht in diesem AP).
- **Offen:**
  - C1 (AP 4 oder nächste Gelegenheit): Probe-Paket mit `level.no` ≠ Index durch `stoffWaehlbar`, `parseLink`,
    `buildLink` (heute nur über echte Pakete geprüft, dort `no` = `i + 1`).
  - **C3 → AP 3:** zwei Zählweisen – `klasseText` und `STOFF_NOTE_ENTFAELLT` zählen roh, die Karte zählt bereinigt
    (`stoffLkOf`); K2 und Startseite gegeneinander prüfen und die Wahl in ARCHITEKTUR festhalten.
  - C4 (Texte, Nachprüfung Sandra): T3 gilt nicht bei gleichem Vorschlag mit anderem Jahrgang nach geänderten
    Häkchen und nicht nach „Nicht übernehmen“; K3/T4 „sobald“ heißt „in einer der nächsten Runden“ (bis ⌈n/2⌉);
    T4 „zurücknehmen“: der Vorschlag entfällt, die Häkchen bleiben.
  - C5 (AP 3): Rundlauf mit `klasse.stoff` durch `cmi.suspend_data` neben dem neuen mebis-Fall.
  - C6 (AP 4, Kleinigkeiten): doppelte Prüfung `m[1] === ALTE_PAKET_ID` in `parseStoff` (schadet nicht); Titel des
    Tests `test/scorm.test.js` „… als Format 2 geschrieben“.

### Umgesetzt AP 2 „Seite Für Lehrkräfte“ (Opus, 14.12.2026, Urlaubs-Lauf)

Zweig `welle-15e`. Commit 2fab7f8 (Seite, HTML, Tests), dazu der Commit mit diesem Eintrag und ein Commit mit den
Zahlen der langen Läufe. Nur die Dateien aus der Liste von AP 2: `src/views/lehrkraft.js`, `index.html` (nur
`#view-lehrkraft`), `test/views/lehrkraft.test.js` (dazu `docs/PLAN.md`, `HANDOFF.md` „Stand“). **Kein CSS nötig**:
die Karte nutzt die vorhandenen Klassen `st-*` der Auswahlkarte der Schülerin unverändert (AP 4 muss für AP 2 nichts
ergänzen; Maße bei 320/420 px siehe unten).

Gebaut wie 3.4 und 4:
- `src/views/lehrkraft.js`: Formularfeld `form.stoff` (Liste von IDs, fehlt = kein Vorschlag); `klasseOf` hängt `stoff`
  an, wenn nicht leer (damit auch `qrLabel`, `#tWhat`, `#qrBigTitle` und `mebisKlasse`). Reine Bausteine
  `stoffGruppen(packs, chosen)`, `stoffFormHtml(packs, chosen)`, `stoffFormToggle(packs, chosen, { id | pack, on })`,
  `stoffZahlText(n)`, dazu `stoffFormApply(box, packs, chosen)` (Häkchen, „alle“ samt `indeterminate`, Zähler nachführen,
  ohne Neuaufbau), `stoffGewaehlt(n)`, `stoffStufeLabel`; Texte als Konstanten `STOFF_TITEL`, `STOFF_TEXT`,
  `STOFF_HINWEIS`, `STOFF_LEEREN`. Regel „ohne Hilfen“ nur über `klasse.stoffWaehlbar`, kein Import aus `practice.js`
  oder `repeat.js`. Häkchen über ein Ereignis `change` an `#tStoff`; Jahrgang, Zweig und „Voreinstellung für
  Jahrgang n“ lassen den Vorschlag stehen (F7, `mitStoff`); „Was ist dran?“ und Tonarten ändern ihn nicht; jedes
  Öffnen (`render`) baut `#tStoff` neu auf, ohne Vorschlag, alles zugeklappt.
- `index.html` (nur `#view-lehrkraft`): Kopfsatz T1; neue Karte „Vorschlag zum Wiederholen“ zwischen „Was ist dran?“
  und „Link für die Klasse“ (`#tStoffTitel`, `#tStoffText` T3, `#tStoffHinweis` T4 klein/grau, `#tStoff`, `#tStoffZahl`
  mit `aria-live="polite"`, Knopf `#tStoffLeer` anfangs gesperrt) – im statischen HTML nur Klassen aus der Liste von
  „Was ist dran?“ (Planprüfung C1); Satz T9 an den Absatz von „Jahrgang wieder entfernen“ angehängt.

**Entschieden ohne Sandra (für `URLAUB/NACHPRUEFUNG.md`):**
- Nach „Vorschlag leeren“ ist der Knopf gesperrt; damit der Fokus nicht auf `<body>` fällt, geht er auf das erste
  „alle“ der Karte (Paket „Noten lesen“). Der Plan sagte dazu nichts.
- Häkchen einer Stufe: „Stufe&nbsp;n · {Titel}“ mit geschütztem Leerzeichen nach „Stufe“ wie auf der Karte der
  Schülerin (`practice.stoffLabel`), Titel aus `level.title` (wie `optionsFor`, nicht `skillOf`).
- Z8 (Plan: „derselbe Test um Häkchen erweitert“): Der vorhandene Test „Das Paket enthält die Einstellung oben“ bleibt
  Zeichen für Zeichen; die Häkchen stehen in einem **neuen** Test mit denselben Aktionen plus Häkchen, „alle“,
  „Vorschlag leeren“ (so bleibt die Zufallsfolge des alten Tests gleich).

**Geänderte Erwartung (Welle 15 E), sonst keine:** `test/views/lehrkraft.test.js`, Test „Seite „Für Lehrkräfte“:
Auswahl #tVz … nennt die Tonarten“: der erwartete Satz ist jetzt T1 („… die Auswahl der Tonarten und Ihren Vorschlag
zum Wiederholen – keine Namen, keine Ergebnisse.“), Grund: neue Angabe `stoff` im Link; der Wortlaut bis Welle 16
steht jetzt als dritte Zeile „nicht mehr“ (die vorhandene Zeile „nicht mehr“ bleibt). Kein Test suchte den Absatz von
„Jahrgang wieder entfernen“ wörtlich (`grep`, 14.12.2026). Am Ersatz-DOM `seitenDom` (Hilfsfunktion, keine
Erwartung): `#tStoff` setzt seine Kinder bei jeder Zuweisung an `innerHTML` neu und kennt `querySelector` für
`[data-lk-…]` – ohne das scheiterten die vier vorhandenen `mitSeite`-Tests an `querySelector` (kein Erwartungswert
geändert).

**Neue Tests** (`test/views/lehrkraft.test.js`, alle Stufen ohne Hilfen unabhängig über `repeat.inBox` aus `PACKS`
abgeleitet): Texte T2–T7 wörtlich; Karte in `index.html` (Lage, Texte = Konstanten, Klassen, kein „du“, Knopf
gesperrt); T9; `stoffGruppen` (je Stufe einzeln, alle, Stufen mit Hilfen ändern nichts); `stoffFormToggle` (jede Stufe,
jedes Paket an/aus, nie Hilfen – Gegenprobe 21 –, 3000 Schritte gegen ein Modell); `stoffFormHtml` (42 Auswahlen);
`stoffFormApply`; **Z5** (600 Zufallsformulare: `parseLink(linkFor)` = genau das Formular, nur die fünf Angaben, `stoff`
zuletzt, ohne Vorschlag Zeichen für Zeichen wie vorher); `presetForm`/`isPreset` mit `stoff`, `qrLabel`,
`mebisKlasse` (Kopie); **Messtest 3.5**; **Z8 + F7** über die ganze Seite mit Ersatz-DOM (Häkchen, „alle“, Jahrgang,
MuG, „Was ist dran?“, Tonarten, „Voreinstellung“, „Vorschlag leeren“ mit Fokus, 40 Zufallsschritte, nach jedem Schritt
Link, `#tWhat`, QR-Beschriftung, Zähler, Knopf, kein Neuaufbau und ein echtes Lernpaket mit `pruefePaket`; neu
geöffnet ohne Vorschlag – Gegenprobe 22).

**Zahlen aus 3.5 mit echtem `buildLink` bestätigt** (Test „Vorschlag: Länge und QR-Code …“, Lesen mit
`test/qrleser.js`): Beispiel 87 Zeichen / Version 6; Jahrgang 6 + alle 37 154 / 9 (`&stoff=…` 99 Zeichen); längster
Link mit Voreinstellung + alle 37 170 / 9; längster `dran`-Link 159 / 9, mit allen 37 258 / kein Code; Grenze mit den
breitesten Masken 1 Paket 180 / 9, 2 195 / 10, 3 210 / 10, ab 4 (225) kein Code – **alle gleich wie im Plan**.
Zusätzlich gemessen (nicht im Plan): mit den **schmalsten** ganzen Paketen (Noten, Tonschritte, Hören, Dreiklänge)
passen beim längsten `dran`-Link noch **vier** Pakete in den Code (213 Zeichen = Kapazität von Version 10), erst fünf
(228) nicht – „ab 4 Paketen kein Code“ gilt also nur für die breitesten Masken; als Test festgehalten.

**Für AP 4 (nicht in AP 2 geändert):** `README.md:76` nennt noch den alten Satz „Der Link enthält nur den Jahrgang, die
Auswahl der Stufen und die Auswahl der Tonarten …“ – mit T1 nachziehen. `ueberlauf.mjs` misst die neue Karte bisher
nur zugeklappt ohne Häkchen (Zustände „alle Pakete auf, alle 37 Häkchen“ und „kein Code“ sind AP 4).

Läufe (14.12.2026): `npm test` 1248 Tests, 1248 grün, 0 rot (vorher 1237). Jede Testdatei einzeln mit `timeout 300`:
49 Dateien, 0 rot. Nach dem Commit aus den Gegenproben (558d8b1): `npm test` 1249/1249, 49 Dateien einzeln 0 rot.
`node docs/screens/vergleich.mjs cd64699`: 592 Runden, 25218 Zustände, „kein Unterschied“.

`ueberlauf.mjs` (Chromium, `python3 -m http.server 8080`, beide Breiten parallel im Hintergrund, Selbsttest jeweils
„in Ordnung“): **420 px: 0 Treffer (davon 0 Überlappung), 0 Konsolenfehler.** **320 px:** erster Lauf brach ab
(`page.click("#klasseBarClose")`: Hinweis „Dieser Link funktioniert hier nicht.“ nach `#klasse=99` nicht sichtbar,
Zeitlimit 30 s, `ueberlauf.mjs:743`) – gleichzeitig liefen der 420-Lauf und die Gegenproben (CPU-Last), die Stelle
hängt nicht an AP 2 (`app.js` unverändert); **zweiter Lauf: 0 Treffer (davon 0 Überlappung), 0 Konsolenfehler**.
Als **unsicherer Lauf (flaky)** vermerkt: `ueberlauf.mjs`, Abschnitt Jahrgangs-Links, `#klasse=99` mit 400 ms
Wartezeit unter Last. Das Skript besucht die Seite „Für Lehrkräfte“ (Textlink der Statistik, Zustände Voreinstellung,
Jahrgang 13 MuG, eigene Auswahl, alle Tonarten, QR groß) – die neue Karte dabei nur zugeklappt ohne Häkchen (AP 4).

Eigene Browser-Messung (einmaliges Skript, Chromium, 320 × 640, 420 × 800, 1280 × 720): Karte zugeklappt; alle Pakete
aufgeklappt mit allen 37 Häkchen („37 Stufen im Vorschlag“, `#tWhat` „Jahrgang 5, Vorschlag zum Wiederholen: 37
Stufen“); eine Stufe weg („alle“ teilweise, 36); Jahrgang 5 + MuG (Vorschlag bleibt, 37); Fall „kein Code“ (alle
Pakete abweichend, Tonarten 2: `QR_TOO_LONG` steht da); „Vorschlag leeren“ (Fokus auf „Noten lesen: alle“, Knopf
gesperrt) – je Zustand nichts über den rechten Rand, keine Seite breiter als das Fenster, jede Zeile mit Häkchen,
„alle“ und Paket-Kopf mindestens 44 px hoch, 0 Konsolenfehler. Bilder bei 320 und 1280 px angesehen: Häkchen,
„alle“, Aufklapp-Dreiecke und der (gesperrte bzw. freie) Knopf sind als Bedienelemente erkennbar; die Karte sieht aus
wie die Auswahlkarte der Schülerin. Mit allen Paketen offen ist die Karte bei 320 px lang (Bild etwa 3700 px hoch
für die ganze Karte) – [OFFEN Sandra] ob das stört (Pakete sind anfangs zu).

Gegenproben (Kopie des Repos ohne `.git` im Scratch-Ordner, je Lauf eine ganze Code-Stelle in `lehrkraft.js` bzw.
`index.html`, erst `test/views/lehrkraft.test.js`, bei grün alle Tests): 45 Veränderungen, darunter Z5 (fremde Angabe
im Link, `ctx.state` gelesen), Z8 (`klasseOf` ohne `stoff`), 21 („alle“ nimmt Stufen mit Hilfen), 22
(Jahrgangswechsel löscht `form.stoff`, ebenso MuG und „Voreinstellung“). Erster Lauf: 41 rot, 4 grün – „alle“ mit
Hilfen (21) und „Stufe an ohne Prüfung“ (das Ergebnis wurde zum Schluss noch einmal nach „ohne Hilfen“ gefiltert →
Code geändert: die Regel steht nur noch auf den beiden Wegen „an“), „Paket ohne Stufe ohne Hilfen nicht
herausgefiltert“ (in `PACKS` gibt es kein solches Paket → neuer Test mit Probe-Paketen, auch `level.no` ≠ Index),
„`mitStoff` ohne Kopie“. Zweiter Lauf (Stand 558d8b1): **44 von 45 rot**; grün bleibt nur „`mitStoff` ohne Kopie“ –
gleichwertig, weil `form.stoff` nie an Ort und Stelle geändert, sondern immer neu zugewiesen wird (kein Test möglich).

Wortliste (Nachhilfe, Therapie, Held außer „Notenheld“, Champion, mühelos, revolutionieren, Begabung, Fehler,
falsch, tutoring, wrong, mistake, fail, hero, effortless, streak) über die neuen Zeilen in `src/` und `index.html`:
kein Treffer.

### Geprüft AP 2 (Fable, 14.12.2026): A0 B2 C7

Bericht im Scratch-Ordner der Sitzung (`2026-12-14_Pruefung_Fable_Welle15E_AP2.md`), Urteil „bestanden mit Hinweisen“
zu ffb899b. Fable-Läufe: `npm test` 1249/1249; eigene Gegenproben 44, **39 rot, 5 grün** (M39, M40 → B2; M22, M37,
M41 → C1); „ab 5 Paketen kein Code“ für alle 127 Kombinationen ganzer Pakete nachgemessen (bei 4 Paketen 4 von 35
mit Code, 213 Zeichen). Browser 1280/320: 0 Konsolenfehler, `localStorage` vor und nach leer.
- **B1 (Bedingung, nicht in AP 2 behebbar):** T3 („sind diese Stufen dann angehakt“, „mit einem Knopf zurückholen“)
  wird erst mit AP 3 wahr (`app.js:212` ruft noch `store.setKlasse`, kein `#stLk`). **AP 2 nicht ohne AP 3 auf
  `main`; AP 3 bringt den Node-Test, der beide Sätze von T3 an den Code bindet** (in die Liste von AP 3 in Abschnitt 6
  eingetragen; Bedingung auch in HANDOFF „Stand“).
- **B2 behoben:** Test „Z8 und F7“ löst nach jedem Schritt „QR-Code groß zeigen“ (`#tBig`) aus und vergleicht
  `#qrBigBox` mit `qrHtml(#tLink, „QR-Code für …“)` (zurückgelesen = `#tLink`, sonst `QR_TOO_LONG`) und
  `#qrBigTitle` mit `klasseText(parseLink(#tLink))` (mit Vorschlag samt „Vorschlag zum Wiederholen: n …“). Gegenprobe
  in einer Kopie des Repos: **M39 (Titel ohne Vorschlag) rot, M40 (großer Code ohne Vorschlag) rot** – 2 von 2.
  Keine Erwartung geändert (nur ergänzt).
- **Später** (C, je eine Zeile):
  - C1 `esc` in `stoffFormHtml` ohne Test (M22, M37, M41 grün) – Probe-Paket mit Titel `A & <B> "C"`.
  - C2 Feld `open`/Kommentar „aufgeklappt, wenn angehakt“ gilt auf der Seite nie (Aufbau immer ohne Auswahl) – Kommentar berichtigen oder streichen; [OFFEN Sandra] ob „alle“ aufklappen soll.
  - C3 T4 sagt nicht, dass die Häkchen der Schülerinnen und Schüler bleiben; T3 „angehakt“ nur bei neuem oder anderem Vorschlag – auf `URLAUB/NACHPRUEFUNG.md`.
  - C4 `#tStoff` ohne Namen als Gruppe – `role="group" aria-labelledby="tStoffTitel"` (Test auf die statische Karte zieht mit).
  - C5 Fokus nach „Vorschlag leeren“ springt bei langer Karte weit nach oben – Alternative: Fokus auf `#tStoffZahl` (`tabindex="-1"`); zur Entscheidung oben dazuschreiben.
  - C6 Messtest deckt nur ganze Pakete – Zeile „kürzester Vorschlag aus 5 Paketen (218) → `QR_TOO_LONG`“, Satz in 3.5.
  - C7 T1 nennt den Zweig nicht (`zweig=mug` steht schon vor AP 2 im Link) – auf die Nachprüfung („den Jahrgang mit Zweig“).
- Läufe nach der Behebung (14.12.2026): `npm test` 1249 Tests, 1249 grün, 0 rot (Zahl gleich: der Test „Z8 und F7“ wurde
  ergänzt, kein neuer Test); jede Testdatei einzeln mit `timeout 300`: 49 Dateien, 0 rot.

### Umgesetzt AP 3 „Karte der Schülerin und Dialog“ (Opus, 14.12.2026, Urlaubs-Lauf)

Zweig `welle-15e`. Commit be93979 (Karte, Dialog, CSS, Tests), dazu der Commit mit diesem Eintrag und ein Commit mit den
Zahlen der langen Läufe. Dateien: `src/views/practice.js`, `src/app.js` (`askKlasse` und – nötig – die Importzeile von
`repeat.js`, `:5`), `css/style.css` (eine Regel im Abschnitt „Wiederholen nach Stoff“), `test/views/practice.test.js`,
`test/mebis-modus.test.js`, `test/css.test.js`, **neu** `test/views/stoff-karte-cd64699.js` (kein Test, nur
Vergleichsstand: `stoffModel`/`stoffCardHtml` samt Texten wörtlich aus `git show cd64699:src/views/practice.js`, damit
der Vergleich auch in einer Kopie ohne `.git` läuft); dazu `docs/PLAN.md`, `HANDOFF.md` „Stand“.

Gebaut wie 3.4 und 4:
- `src/views/practice.js`: Texte K1–K5 als `STOFF_LK_GLEICH`, `stoffLkAnders(n)`, `stoffLkZu(n)`, `STOFF_LK_HOLEN`,
  `STOFF_LK_MARK` (wörtlich aus Abschnitt 5, Entwurf), Zeile `stoffLkInfo(lk)`. `stoffModel` bekommt `lk = { ids, n,
  gleich, zu }` nur, wenn `repeat.stoffLkOf` nicht leer ist (sonst fehlt das Feld, Modell und Karte wie cd64699);
  mit `lk` ist `suggest` `null` (F6), jede **offene** vorgeschlagene Stufe trägt als letzte Marke `{ k: "lk", text:
  "Vorschlag" }` (HTML `<span class="st-mark st-lk-mark">`, die Klasse `st-lk-mark` nur als Anker für AP 4, ohne CSS).
  `stoffCardHtml`: an der Stelle von `#stSuggest` die Zeile `<p class="st-lk-info" id="stLkInfo" aria-live="polite">`
  und der Knopf `#stLk` (`btn ghost st-suggest`). `applyStoff` führt `#stLkInfo` nach jedem Häkchen nach; Klick auf
  `#stLk` → `stoffLkHolen`, speichern, Karte neu aufbauen, Fokus auf `#stLk`. Die Ansicht liest `klasse.stoff` nie
  direkt (Quelltext-Test).
- `src/app.js` (`askKlasse`): Zusatz `klasseStoffNote(ctx.state, PACKS, k)` hinter dem vorhandenen Satz (der bleibt
  wörtlich, auch für „Jahrgang entfernen?“); „Übernehmen“/„Entfernen“ rufen nur noch `uebernimmKlasse(ctx.state, PACKS,
  k)` – `setKlasse`/`clearKlasse` kommen in `app.js` nicht mehr vor (Quelltext-Test).
- `css/style.css`: `.st-lk-info { margin: 0; overflow-wrap: anywhere; }` (sonst hätte das `<p>` den Außenabstand des
  Browsers; der Knopf nutzt `.st-suggest`).

**C3 (Prüfung AP 1) – zwei Zählweisen, entschieden:** `klasseText` (Dialog, Startseite, Statistik, Lehrkraft-Seite) und
`STOFF_NOTE_ENTFAELLT` lesen den Vorschlag **roh** (`klasse.stoffVon`, `klasse.js` kennt beim Text keine Pakete), die
Karte zählt **bereinigt** (`stoffLkOf`, die Stufen, die der Knopf zurückholt). Beide Zahlen sind gleich für jeden
Vorschlag, der über einen Link kommt (`parseLink` nimmt nur vorhandene Stufen ohne Hilfen): geprüft im Folgen-Test der
Karte nach jedem Schritt (Zahl in `klasseText` = `lk.n`) und für 300 Zufallsvorschläge. Verschieden nur bei einem Stand
mit einer ID, die es nicht mehr gibt (von Hand gebaute Sicherung; künftige Umbenennung ohne Umstellung, Risiko 5): dann
nennt `klasseText` die Zahl des Links, die Karte die Zahl der Stufen, die es noch gibt – als Test festgehalten (Stand mit
`noten-3`, `noten-99`: Text 2, Karte 1). Nicht angeglichen, weil `klasse.js` dafür Pakete bräuchte und der Fall über
die App nicht entsteht. **Für AP 4 (ARCHITEKTUR):** „Vorschlag zählen: roh in `klasseText`/`STOFF_NOTE_ENTFAELLT`
(was die Lehrkraft geschickt hat), bereinigt auf der Karte (`stoffLkOf`); gleich, solange Umbenennungen `klasse.stoff`
mitnehmen.“

**Neue Tests** (keine vorhandene Erwartung geändert):
- `test/views/practice.test.js`: K1–K5 wörtlich gegen Abschnitt 5 und ohne Wortliste; Vergleichsstand = Karte von
  cd64699 auf frischem Stand; **Folgen-Test der Karte (Z10)**: 12 Startstände aus `fresh()` × {ohne, 5, 7, 7 MuG} ×
  {nichts, Teil, `unlockAll`}, je 400 Schritte mit festem Samen (Häkchen, alle, Vorschlag für Jahrgang n,
  zurückholen, Link mit/ohne/gleichem Vorschlag, entfernen, `reset`, Sicherung, `mergeImport`, Runde, `unlockAll`, Ton),
  nach jedem Schritt mit und ohne Web Audio: ohne Vorschlag kein Feld `lk`, Modell `deepEqual` und HTML **Zeichen für
  Zeichen** wie cd64699; mit Vorschlag `lk` unabhängig nachgerechnet, K1 genau bei gleicher Menge, K2 mit n sonst, K3
  genau bei `zu` > 0, Marke genau an offenen vorgeschlagenen Stufen als letzte, kein `#stSuggest`, übrige Karte wie
  cd64699, C3-Zahl; jede Lage mindestens 10-mal, auch K2 nach `reset` und nach `mergeImport`. Dazu feste Fälle, C3,
  Ablauf im Ersatz-DOM (K1 → Häkchen → K2 ohne Neuaufbau → `#stLk` → K1, gespeichert, Fokus) und Quelltext.
- `test/mebis-modus.test.js`: Quelltext-Test (`app.js` ohne `setKlasse(`/`clearKlasse(`, genau ein `uebernimmKlasse`
  nach „ja“, Zusatz hinter dem Satz); **mebis-Fall** `klasse=7&stoff=intervalle:a,dreiklang:aa` (Dialog „Jahrgang 7,
  Vorschlag zum Wiederholen: 6 Stufen“ + K6; „Übernehmen“ hakt an, Karte K1; **C5: Rundlauf über
  `cmi.suspend_data`** – `klasse.stoff` und Auswahl zurückgelesen, nächstes Öffnen fragt nicht, Häkchen weg → K2 bleibt
  über das nächste Speichern; „Nicht übernehmen“ mit eigener Auswahl: K6 mit „wird ersetzt“, nichts geschrieben;
  „Übernehmen“ ersetzt; Paket ohne Vorschlag nach einem mit: „entfällt“, Auswahl bleibt); Web: „Jahrgang entfernen?“
  mit/ohne Vorschlag; **T3-Bindung (Prüfung AP 2, B1)**: Link aus `linkFor` der Lehrkraft-Seite (zwei Formulare, eines
  mit eigener Auswahl, anderem Jahrgang, MuG und gesperrten Stufen) → die ganze App im Ersatz-DOM → „Übernehmen“ →
  `stoffOf` (aus `localStorage`) = Vorschlag; Häkchen weg → `#stLk` da → Klick → `stoffOf` = Vorschlag; Gegenstück
  ohne Vorschlag. Der Test steht in `test/mebis-modus.test.js`, weil nur dort `app.js` als Ganzes läuft.
- `test/css.test.js`: Regel `.st-lk-info` im Abschnitt „Wiederholen nach Stoff“.

**Abweichungen vom Plan:** Importzeile `app.js:5` außerhalb von `askKlasse` geändert (nötig für `uebernimmKlasse`,
`klasseStoffNote`); neue Hilfsdatei `test/views/stoff-karte-cd64699.js` (siehe oben); CSS-Regel nötig (eine Zeile).
Keine neuen Texte.

Läufe (14.12.2026): `npm test` 1261 Tests, 1261 grün, 0 rot (vorher 1249). Jede Testdatei einzeln mit `timeout 300`:
49 Dateien, 0 rot. `node docs/screens/vergleich.mjs cd64699`: 592 Runden, kein Unterschied.

Gegenproben (Kopie ohne `.git` unter `/tmp/claude-0/mut-ap3/`, je Lauf eine Stelle, erst die drei Testdateien von AP 3,
bei grün alle): 34 Veränderungen, darunter Abschnitt 6 Nr. 18 (`suggest` trotz `lk`), 19 (Marke an jeder Stufe), 20
(„wird ersetzt“ ohne eigene Auswahl), 23 (bereinigt statt roh verglichen), 15 (`stoffLkOf` ohne `cleanIds`), Z10
(Vergleich nur über die Länge – in der Karte und in `stoffLkGleich`; K2 erst nach Neuaufbau), T3 (`app.js` wieder mit
`store.setKlasse`, „Übernehmen“ ohne Speichern, „Nicht übernehmen“ schreibt), Karte ohne Vorschlag um ein Leerzeichen
geändert. **34 von 34 rot**, 0 grün. T3-Gegenproben einzeln nachgesehen: rot im Verhaltenstest, nicht nur im
Quelltext-Test.

Eigene Bilder (einmaliges Skript, Chromium, 320 × 640 und 1280 × 720, frischer Kontext über den echten Link
`#klasse=6&stoff=noten:4,intervalle:a,dreiklang:aa,hoeren:202` bzw. `#klasse=5&stoff=noten:4,dreiklang:aa`): Dialog
mit T8 und K6 passt bei 320 × 640 ohne Rollen (Knöpfe sichtbar); Karte mit K1, K2, K2 + K3; Knopf `#stLk` als
Knopf erkennbar (68 px hoch bei 320, zweizeilig), Marke „Vorschlag“ hinter „noch nie geübt“; nichts über den rechten
Rand, Seite nicht breiter, 0 Konsolenfehler; nach `#stLk` K1 und Fokus auf `#stLk`.

`ueberlauf.mjs` (Chromium, `python3 -m http.server 8080`, `BREITEN=320` und `BREITEN=420` als zwei Läufe parallel im
Hintergrund, sonst kein Lauf; Selbsttest jeweils „in Ordnung“): **320 px: 0 Treffer (davon 0 Überlappung), 0
Konsolenfehler; 420 px: 0 Treffer (davon 0 Überlappung), 0 Konsolenfehler** – je ein Lauf, kein Abbruch bei
`ueberlauf.mjs:743`. Das Skript misst die Karte noch ohne Vorschlag (Zustände mit Vorschlag sind AP 4).

### Geprüft AP 3 (Fable, 14.12.2026): A0 B1 C8, B1 behoben

Bericht im Scratch-Ordner der Sitzung (`2026-12-14_Pruefung_Fable_Welle15E_AP3.md`), Urteil „bestanden mit Hinweisen“
zu c4d6bcc. Fable-Läufe: `npm test` 1261/1261; 49 Dateien einzeln, 0 rot; `vergleich.mjs cd64699` kein Unterschied;
eigene Gegenproben 31, **30 rot, 1 grün** (M03 → B1); keine vorhandene Erwartung geändert; Browser 320 × 640 und
1280 × 720 ohne Konsolenfehler. Bedingung „AP 2 nicht ohne AP 3 auf `main`“ erfüllt (beide nur auf `welle-15e`).
- **B1 behoben** (Commits ee8e360, 11faa58): Die Zahl in K3 (vorgeschlagen ∩ angehakt ∩ gesperrt) war nicht über alle
  Zustandswechsel gebunden – ohne „vorgeschlagen“ (M03) blieben alle Tests grün; erreichbar über „Alle Stufen öffnen
  (Demo)“, eigene Stufen anhaken, „Demo-Freischaltung aufheben“. Der Folgen-Test der Karte schaltet `unlockAll` jetzt
  in beide Richtungen, dazu die Aktion „demoHaken“ (an, ein bis zwei Stufen anhaken – meist ohne Demo gesperrte –, aus)
  und der Zähler „angehakt ∩ gesperrt ∩ nicht vorgeschlagen bei vorhandenem Vorschlag“ (mindestens 10; im Lauf 18).
  Dafür im selben Test geändert (eigener Test aus AP 3, keine ältere Erwartung): Anteile der Aktionen („runde“ 6 statt
  10 %, „unlockAll“ 6 statt 2 %, „ton“ 3 statt 5 %, neu „demoHaken“ 3 %) und die Jahrgänge bei „Link mit Vorschlag“
  `[5, 5, 5, 6, 7, 8, 10]` statt `[5, 6, 7, 8, 10]` – sonst öffnen Jahrgang 8/10 und Runden fast alles, und die Lage
  bleibt selten (erst 0, dann 2). Fester Fall in „Karte mit Vorschlag – feste Fälle“: Vorschlag `noten-3`
  (Jahrgang 5), Demo an, `dreiklang-4` und `intervall-4` anhaken, Demo aus → `lk.zu` 0, Zeile K2 ohne „noch nicht
  offen“. **M03 in einer Kopie ohne `.git` wiederholt: rot** (Folgen-Test und fester Fall).
  - Folgen-Test in `test/repeat.test.js` hatte denselben einseitigen Schalter → **geändert**: `s.unlockAll =
    !s.unlockAll`. **Geänderte Erwartung** dort: Die Prüfung „keine Aktion außer `reset`/`merge` schließt eine offene
    Stufe“ (Z6/Leitsatz) nimmt jetzt auch das Aufheben der Demo-Freischaltung aus – Grund: der Schalter schließt
    gewollt, was nur die Demo geöffnet hat (App-Verhalten seit jeher, unabhängig vom Vorschlag); Z1 (Lauf mit und ohne
    Vorschlag gleich offen) gilt weiter nach jedem Schritt. Die übrigen Zähler (jede Aktion mindestens 100-mal) bleiben.
- **C2 behoben:** SHA-256 von `test/views/stoff-karte-cd64699.js` im Test „Vergleichsstand cd64699 …“ festgehalten; der
  Kopf der Datei sagt, dass sie nur bei einer gewollten Änderung der Karte neu eingefroren wird (Gegenprobe: ein
  geänderter Text in der Datei → rot).
- **C3 behoben:** Verhaltenstest – Vorschlag mit gesperrter Stufe (`dreiklang-16`), abgewählt, Karte neu geöffnet
  (Häkchen gesperrt), `#stLk` → Auswahl = Vorschlag, die Stufe angehakt und **nicht** gesperrt. M31 (`#stLk` ohne
  Neuaufbau, nur `applyStoff`) jetzt **rot im Verhalten**, nicht nur im Quelltext-Test.
- **Offen** (je eine Zeile):
  - C1 K2 bei leerer Auswahl („Angehakt ist gerade eine andere Auswahl.“, obwohl nichts angehakt ist) – Text für die
    Nachprüfung Sandra (z. B. „Angehakt ist gerade nichts.“); auf `URLAUB/NACHPRUEFUNG.md`.
  - C4 K3 „davon“ zählt nur angehakte gesperrte vorgeschlagene Stufen; eine abgewählte gesperrte vorgeschlagene Stufe
    trägt keine Marke „Vorschlag“ (Marke nur an offenen) – so gewollt (Z10), Texte zur Nachprüfung.
  - C5 `aria-live`: `applyStoff` schreibt `#stLkInfo` auch bei gleichem Text (nur bei Änderung schreiben); nach `#stLk`
    neue Live-Region, K1 vermutlich nicht angesagt – mit VoiceOver prüfen (AP 4 / Sandra).
  - C6 Bereinigt leerer, roh nicht leerer Vorschlag (nur veraltete IDs): Startseite/Dialog nennen „Vorschlag zum
    Wiederholen: n Stufen“, die Karte nichts – über die App nicht erreichbar; zum C3-Satz in ARCHITEKTUR (AP 4).
  - C7 `ueberlauf.mjs` misst die Karte mit Vorschlag noch nicht (AP 4); Fable bei 320 px: K2 + K3 116 px, Knopf 68 px.
  - C8 Wortlisten-Prüfung im Test „Texte K1–K5“ ohne englische Wörter und ohne `STOFF_NOTE_*` (K6) – ergänzen.
- Läufe nach der Behebung (14.12.2026): `npm test` **1262 Tests, 1262 grün**, 0 rot (+1: C3); jede Testdatei einzeln
  mit `timeout 300`: 49 Dateien, 0 rot; `node docs/screens/vergleich.mjs cd64699`: 592 Runden, kein Unterschied.
  Gegenproben nach der Behebung in einer Kopie ohne `.git`: M03, M31, „Vergleichsstand still geändert“ – **3 von 3
  rot**. Kein Eingriff in `src/` oder CSS, deshalb kein neuer `ueberlauf.mjs`-Lauf.

### Umgesetzt AP 4 „Skripte, Läufe, Doku, Cache“ (Opus, 14.12.2026, Urlaubs-Lauf)

Zweig `welle-15e`. Commits fdb012f (Cache), 11127d2 (Skripte und Tests), dazu dieser Eintrag, die Doku und ein Commit mit
den Zahlen der langen Läufe.

Gebaut wie Abschnitt 6, AP 4:
- `sw.js`: `notenheld-v0.2.0-26`. Kein Test hielt die Zahl genau fest (alle „mindestens“); neu der Test „Cache-Version
  seit Welle 15 E … mindestens -26“ in `test/sw.test.js` (**Abweichung:** die Datei steht in keiner Dateiliste von
  15 E; Muster jeder Welle seit Welle 9).
- `docs/screens/ueberlauf.mjs`: **zuerst der wacklige Lauf** (HANDOFF [OFFEN], zweimal unter Last bei
  `ueberlauf.mjs:743` abgebrochen): nach `#klasse=99` wartet das Skript auf `#klasseBarClose` (sichtbar, bis 15 s)
  statt fester 400 ms; ebenso wartet `dlg()` und die Schleife über Jahrgang 5/7/9 auf `#klasseDialog`. Kommt die
  Leiste nicht, ist das ein Fehler im Ergebnis (kein Abbruch durch `page.click`). Neu `vorschlagStates` (je Breite ein
  eigener Kontext): Lehrkraft-Seite mit allen Paketen aufgeklappt und allen 37 Häkchen (Häkchen, `#tStoffZahl`, Link,
  `#tWhat` gegen die App), Fall „kein Code“ (Jahrgang 13, MuG, eigene Auswahl in allen Paketen, Tonarten bis 7, alle
  37 → `QR_TOO_LONG`, kein SVG; der Stand im Speicher bleibt gleich); Dialog mit jedem Zusatz K6 (neu + „wird ersetzt“
  mit dem längsten `klasseText` und der längsten Zeile „Bisher“, neu ohne eigene Auswahl, „entfällt“ über einen Link
  ohne Vorschlag und über `#klasse=keine`; Escape ändert nichts); Auswahlkarte gleich (alle offen, an allen 37 „beste
  Runde“, „↻ wieder dran“ und zuletzt „Vorschlag“), geändert (K2), zurückgeholt (`#stLk`, K1, Fokus), mit 18
  gesperrten (Jahrgang 5: K1 + K3), geändert mit gesperrten (K2 + K3, längste Zeile); Startseite und Statistik mit dem
  längsten `klasseText`. `NUR_VORSCHLAG=1` nur diese Zustände. In der Ausgabe die Höhe der Dialoge und von
  `#stLkInfo`/`#stLk` (Prüfung AP 3, **C7**).
- `docs/screens/spiel.mjs`: `STOFF_EXPECT` mit `lk` (`stoffLkOf`, `stoffLkGleich`, `zu` aus offen/gewählt gezählt, Text
  über `practice.stoffLkInfo`); `STOFF_CARD` liest `#stLkInfo`, `#stLk` und je Stufe die Marke `.st-lk-mark` (und ob sie
  die letzte ist); `stoffCardDiff` prüft mit `lk` (nur wenn die Erwartung `lk` trägt – vorhandene Aufrufe unverändert):
  Zeile genau, Knopf da, kein `#stSuggest` (F6), Marke genau an offenen vorgeschlagenen Stufen als letzte; ohne
  Vorschlag weder Zeile noch Knopf noch Marke. Neu `vorschlagProbe` (alle Stände aus `fresh()`, Einstellung über
  `uebernimmKlasse`, jede Einstellung = `parseLink(buildLink(…))`; vorher geprüft: längster `klasseText` über alle
  Jahrgänge × Zweig × Auswahl × Tonarten, kein QR-Code, jeder Zusatz K6 = `klasseStoffNote`, jeder Link fragt,
  „gleich“ alle offen, „mit gesperrten“ mindestens 2 gesperrt und 1 offen), `eigenDran`, `KLASSE_DIALOG`,
  `klasseDialogDiff`, `MISS` (Überlauf-Messung ohne `OVERLAP` für alle drei Motoren).
- neu `docs/screens/vorschlag.mjs` (Ablauf wie Abschnitt 6; Erwartungen vorher in Node aus `fresh()` über
  `uebernimmKlasse`, `stoffModel`, `stoffLkInfo`, dazu `stoffCardDiff` in der Seite; je Schritt `MISS`; Code 1 bei
  Abweichung). Fenster 320 × 640 und 420 × 800; die Ausgabe nennt, ob „Übernehmen“ ohne Rollen zu sehen ist.
- `docs/screens/pruefung.mjs`: Ziel `/tmp/notenheld-pruefung-w15e/`, neue Szene „vorschlag“ am Ende (12 Ansichten je
  Breite; Beschreibungen aus den vorher geprüften Texten).
- `docs/screens/mebis.mjs` (**Abweichung:** nicht in der Dateiliste von AP 4, aber Abschnitt 6 verlangt den Lauf „Paket
  mit Vorschlag“): auf der Lehrkraft-Seite zusätzlich „alle“ im ersten Paket mit Stufen ohne Hilfen (aus `PACKS`); zwei
  neue Prüfungen (Vorschlag im Link; nach „Übernehmen“ in `cmi.suspend_data` angehakt) → 105 statt 103 Prüfungen je
  Motor. Der Paketname ist jetzt `notenheld-mebis-eigene-auswahl.zip` (über `paketName`, wie 3.4 gewollt).
- `test/screens.test.js`: `vorschlag.mjs` in `SCRIPTS`; neue Tests ohne Browser: `vorschlagProbe`, `stoffCardDiff` mit
  Vorschlag (jede einzelne Abweichung gemeldet), `STOFF_CARD` gegen die echte Karte (`stoffCardHtml`) im Ersatz-DOM mit
  und ohne Vorschlag, `klasseDialogDiff`, Aufbau der Skripte (Wartezeit nach `#klasse=99`, drei Motoren, Code 1,
  Szene „vorschlag“, keine hingeschriebenen Stufen-IDs, mebis mit Vorschlag).

**Geänderte Erwartung (Welle 15 E), sonst keine:** `test/screens.test.js`, Test „Skripte: keine hingeschriebene ID von
„Dreiklänge“ …“: Zielordner von `pruefung.mjs` `-w16` → `-w15e` und Titel des Index „(Welle 15 E)“ – Grund: PLAN AP 4
verlangt das Ziel `/tmp/notenheld-pruefung-w15e/`.

**Neuer Befund (nicht aus 15 E, [OFFEN]):** In WebKit bei 320 px ist die Seite „Für Lehrkräfte“ schon auf cd64699 (live)
414 px breit statt 320 – die Auswahlfelder in „Was ist dran?“ (`#tDran .dran-row`, `scrollWidth` 381 bei 254 px Breite)
schieben die Seite; Chromium und Firefox nicht. Gemessen mit einem einmaligen Skript gegen `git archive cd64699` und
gegen diesen Stand (gleich). CSS gehört nicht zu AP 4; `vorschlag.mjs` prüft dort deshalb „nicht breiter als vor den
Häkchen“ und nennt die Breite in der Ausgabe. Korrektur in einem eigenen Paket (CSS `.dran-row select`).

**Offen geblieben aus den Prüfungen:** C8 aus AP 3 (Wortliste im Test „Texte K1–K5“ auch englisch und mit
`STOFF_NOTE_*`) – der Test steht in `test/views/practice.test.js` (Datei von AP 3), nicht in AP 4: offen für die
nächste Gelegenheit; eine Prüfung über dieselben Texte steht jetzt im Bericht (siehe Läufe). C1 aus AP 1 (Probe-Paket mit
`level.no` ≠ Index durch `parseLink`/`buildLink`) – `test/klasse.test.js` gehört zu AP 1: offen. C6 aus AP 1
(`parseStoff`, Testtitel in `test/scorm.test.js`): Dateien von AP 1, offen. C5 aus AP 3 (`aria-live`, VoiceOver):
[OFFEN Sandra].

**Nachtrag aus den Gegenproben (f45a81b):** Die Browser-Gegenproben B1 (Marke „Vorschlag“ an jeder offenen Stufe) und B2
(K1/K2 vertauscht) blieben in `ueberlauf.mjs` zuerst grün – alle Probe-Karten schlugen alle offenen Stufen vor, und die
Erwartung der Zeile kam aus dem (veränderten) `stoffLkInfo` der Seite. Seitdem prüft `vorschlagStates` jede Karte
zusätzlich gegen eine Rechnung in Node aus dem gespeicherten Stand (`stoffModel`, `stoffLkInfo` aus dem Arbeitsbaum),
dazu die Karte „teil“ (alle offen, jede zweite Stufe vorgeschlagen; in `vorschlagProbe`). Gegenprobe M11 (Dialog 1 ohne
eigene Auswahl) war gleichwertig grün → Test „eigene Auswahl ≠ bisheriger Vorschlag“.

Läufe (14.12.2026):
- `npm test` **1268 Tests, 1268 grün**, 0 rot (vorher 1262; +1 `sw.test.js`, +5 `screens.test.js`), nach f45a81b erneut
  1268/1268. Jede Testdatei einzeln mit `timeout 300`: **49 Dateien, 0 rot**.
- `node docs/screens/vergleich.mjs cd64699`: 592 Runden, 25218 Zustände, **kein Unterschied** (ohne `--umbenannt`).
- `ueberlauf.mjs --selftest`: in Ordnung. **320 px: 0 Treffer (davon 0 Überlappung), 0 Konsolenfehler; 420 px: 0
  Treffer (davon 0 Überlappung), 0 Konsolenfehler** – je ein Lauf, kein Abbruch bei `#klasse=99` (der 420-Lauf neben
  Gegenproben, Testdateien und den Läufen in drei Motoren). Nach f45a81b `NUR_VORSCHLAG=1` je Breite 0/0/0.
  Maße (Fenster 900 px): Dialog mit den längsten Texten 688 px (320) / 469 px (420); Karte K2 + K3 `#stLkInfo` 116 / 93
  px, `#stLk` 68 / 45 px (C7).
- `vorschlag.mjs`: Chromium, WebKit, Firefox je 320 × 640 und 420 × 800 – **6 Läufe, 0 Abweichungen**; Dialog mit einem
  gewöhnlichen Link 476 px (320), „Übernehmen“ ohne Rollen sichtbar.
- `mebis.mjs`: **chromium 105 ok / 0 Fehler, webkit 105 / 0, firefox 105 / 0**.
- `pruefung.mjs`: **1254 Bilder (627 Ansichten × 2) und 434 Teilbilder** nach `/tmp/notenheld-pruefung-w15e/`, „Keine Fehler beim Erzeugen“ (1703 s; Stand 490e1d6 – die Szene „vorschlag“ nutzt die Karte „teil“ aus f45a81b nicht), davon 12 Ansichten je Breite in der Szene „vorschlag“.
- Gegenproben (Kopie ohne `.git`): Node 27 Veränderungen an Skripten, `spiel.mjs` und `sw.js` – erster Lauf 26 rot,
  M11 grün (→ Test), zweiter Lauf **27 von 27 rot**; Browser 4 Veränderungen an der App (B1–B4) gegen `ueberlauf.mjs`
  `NUR_VORSCHLAG` und `vorschlag.mjs` – erster Lauf 6 von 8 rot (siehe Nachtrag), zweiter Lauf **8 von 8 rot**.
- Wortliste (deutsch und englisch) über K1–K6, T2–T8 aus den Funktionen der App: 19 Texte, 0 Treffer (kein Test, C8
  bleibt offen).
- [OFFEN Sandra] Dialog mit allen längsten Texten (Jahrgang 13, MuG, eigene Auswahl, Tonarten bis 7, 37 Stufen, „wird
  ersetzt“, lange Zeile „Bisher“) ist bei 320 px 688 px hoch: in einem 640 px hohen Fenster muss man rollen (Risiko 2;
  Rückfall wäre K6 kürzen).

### Geprüft AP 4 (Fable, 14.12.2026): A0 B1 C8

Bericht `/tmp/notenheld-ap4-pruefung-fable.md` (Stand 25eef45), Urteil „bestanden mit Hinweisen“. Fable-Läufe: `npm test`
1268/1268; `vergleich.mjs cd64699` kein Unterschied; `ueberlauf.mjs --selftest` in Ordnung; `vorschlag.mjs` Chromium und
WebKit bei 320 px 0 Abweichungen. Eigene Gegenproben 17 (Node) **9 rot, 8 grün**, Browser 2 von 2 gefunden.
- **B1 behoben** (b513e70): M4 – Karte „gleich“ ohne `s.rep` blieb grün; jetzt bricht `vorschlagProbe` ab, wenn nicht
  jede der 37 Stufen genau die Marken `best`, `due`, `lk` trägt (`vorschlagDreiMarken`, aus `stoffModel` gezählt,
  `MARKEN_GLEICH`), und `test/screens.test.js` verlangt dasselbe (dazu: ohne Kasten 0). M7 – der Test hielt nur das
  `if` nach `#klasse=99` fest; jetzt auch das `errs.push("Hinweis bei falschem Link fehlt …")`. In einer Kopie ohne
  `.git` wiederholt: **M4 rot, M4 mit abgeschalteter Prüfung in `vorschlagProbe` rot (Test), M7 rot – 3 von 3**.
- **C3 behoben** (Doku-Commit): README `pruefung.mjs` nach `-w15e`; Dauer von `ueberlauf.mjs` wie gemessen (320 px etwa
  17 Min., 420 px etwa 18 Min. neben anderen Läufen; Zeitstempel der Protokolle).
- **C7 zum Teil behoben** (b513e70): weiches Trennzeichen in `vorschlag.mjs` (`norm`) als `\u00ad` statt unsichtbar im
  Quelltext (gleiches Verhalten). Offen: feste Wartezeiten in `vorschlagStates` (500 ms nach dem Neuladen, 200–250 ms
  nach Klicks) auf das Warten auf Elemente umstellen.
- **C8 in HANDOFF ergänzt:** WebKit, Seite „Für Lehrkräfte“ 414 px breit auch bei 375 und 390 px (Fable gemessen), nicht
  nur 320; [OFFEN] echtes Safari am iPhone; eigenes kleines CSS-Paket; blockiert 15 E nicht.
- **Offen** (je eine Zeile):
  - C1 `lkLast` in `STOFF_CARD` nicht festgehalten (Ersatz-DOM beantwortet auch eine nicht letzte Marke mit „da“) – Fall mit umgestellter Marke im Test.
  - C2 Node-Tests binden die Browser-Skripte nur über einzelne Muster (M9 `bad += r.errs.length`, M13 `l.lk !== mark[l.id]`, M16 `stoffCardDiff` in der Szene, M17 `MIT.at(-1)`, M14) – vier Muster mehr.
  - C4 ARCHITEKTUR und Kopfkommentar von `vorschlagStates` nennen Karte „teil“ und den Vergleich mit Node nicht; „6 Karten“ hingeschrieben.
  - C5 README/KONZEPT „Nach dem Bestätigen sind diese Stufen … angehakt“ gilt nur bei neuem oder geändertem Vorschlag (wie C4 aus AP 1) – Doku-Satz und Nachprüfung Sandra.
  - C6 hingeschriebene Zahlen/Texte im neuen Test (`stoffZahlText(37)`, `37`, Tonarten `[2, 4, 7]`) und in den Beschreibungen von `pruefung.mjs` („Jahrgang 5“, „Jahrgang 13, MuG“, Knopftext) – aus `STOFF_IDS.length`, `VZ_WERTE`, `P.fuenf`/`P.lang` und der Konstante der App.

### Geprüft Welle 15 E gesamt (Fable, 14.12.2026): A0 B0 C7, push-bereit

Bericht `URLAUB/berichte/2026-12-14_Pruefung_Fable_Welle15E_gesamt.md` (Zweig `urlaub`), Stand 85cd496 (30 Commits ab `origin/main` cd64699), Arbeitsbaum nur
gelesen, Gegenproben in einer Kopie ohne `.git`. Live auf `main` (Cache `notenheld-v0.2.0-26`; Push im Urlaubs-Lauf am
14.12.2026, Fast-Forward von cd64699).
- **Logik und Zusagen:** Z1–Z11 und T1/T9 am Code und mit eigenen Node-Läufen geprüft (u. a. alle Jahrgänge 5–13 ×
  Zweig mit Vorschlag aller 37 Stufen: 0 Unterschiede in `isUnlocked`/`klasseOffen`); alte Links ohne Vorschlag Zeichen
  für Zeichen wie vorher, alte Stände ohne Umstellung, Sicherung Format 3 mit bösen Fällen. Kein A, kein B.
- **Texte:** im Browser bei 320 × 640 und 420 × 800 gelesen; Lehrkräfte „Sie“, Kinder „du“, keine Wörter der Wortliste
  in neuen Zeilen, kein „Pflicht“/„Hausaufgabe“, keine Bewertung, keine Rückstandsanzeige.
- **Tests:** 49 Veränderungen am echten Quelltext je gegen 18 Testdateien: **47 rot, 2 grün** (M41 fast gleichwertig →
  C6; M51 gleichwertig, weil `suggest` mit `lk` immer `null` ist).
- **Zahlen:** `npm test` 1268/1268 (Fable); `vergleich.mjs cd64699` 592 Runden / 25218 Zustände / kein Unterschied;
  `ueberlauf.mjs` 320 px 0 Treffer / 0 Überlappung / 0 Konsolenfehler (Chromium, Code 0), 420 px 0 Treffer / 0 Überlappung / 0 Konsolenfehler (Chromium, Code 0); `vorschlag.mjs` 3 Motoren × 2 Breiten 0 Abweichungen; 49 Testdateien einzeln 0 rot; Fable
  im Browser Chromium/WebKit/Firefox bei 320 × 568, 320 × 640, 420 × 800: 0 Fehler, Seite nie breiter als das Fenster.
  [OFFEN] echtes Safari/iPhone, echtes mebis, Android.
- **Neu C1–C7** (je eine Zeile; C1, C2, C3, C7 auf NACHPRUEFUNG):
  - C1 (auf NACHPRUEFUNG) `sw.js:96-110`, `src/app.js:229`: Gerät mit Cache -25 zeigt bei einem Link mit `&stoff=` „Dieser Link funktioniert hier nicht“ bis „Neu laden“, auch mit Netz (aus dem Code abgeleitet, nicht nachgestellt) – Satz in README „Für Lehrkräfte“ ergänzt, Risiko 6 oben berichtigt; später: Raute behalten, solange ein Update wartet.
  - C2 (auf NACHPRUEFUNG) `css/style.css:697-700`: Dialog rollt bei 320 × 640 im längsten Fall (641 in 600 px) und bei 320 × 568 schon beim Wochenwechsel; beide Knöpfe erreichbar – `.klasse-actions` unten festhalten (`position: sticky`) oder „Bisher“ kürzen.
  - C3 (auf NACHPRUEFUNG) `src/views/practice.js:716-717`: K3 „Eine davon …“ ohne klaren Bezug nach K2 – „Eine vorgeschlagene Stufe ist bei dir noch nicht offen. …“ (zu AP 3 C4).
  - C4 `README.md:51` „wiederholen“ → „zurückholen“; README/CLAUDE/HANDOFF beim Push auf „live“ – mit diesem Doku-Commit erledigt.
  - C5 `src/sicherung.js:163`: `klasse.stoff` ohne Obergrenze (5000 gleiche IDs laden, durch `MAX_BYTES` begrenzt, harmlos) – keine Doppelten bzw. höchstens so viele wie Stufen, böser Fall in `test/sicherung-faelle.js`.
  - C6 `src/views/lehrkraft.js:363`: „Jedes Öffnen beginnt … alles zugeklappt“ ungebunden (M41 grün) – im Test „Z8 und F7“ aufklappen, neu öffnen, `details[open]` = 0 erwarten.
  - C7 (auf NACHPRUEFUNG) `src/repeat.js:637-640`: „Deine bisherige Auswahl dort wird ersetzt.“ steht auch, wenn die Auswahl der unveränderte alte Vorschlag ist – Satz nur bei abweichender Auswahl (kürzt auch C2).
- **Alte C geschlossen** (laut Fable): AP 1 C2, C3, C5 · AP 3 C2, C3, C6, C7 · AP 4 C3.
- **Alte C weiter offen (18):** AP 1 C1, C4, C6 · AP 2 C1–C7 · AP 3 C1, C4, C5, C8 · AP 4 C1, C2, C4, C5, C6, C7 (Rest:
  feste Wartezeiten), C8 (WebKit-Breite „Für Lehrkräfte“). Keiner blockiert den Push.
- **Texte, die Fable für gut hält** (für Sandras Nachprüfung): Lehrkraft T1 (Zweig fehlt, AP 2 C7), T2–T4, T5 „Kein
  Vorschlag“ / „1 Stufe im Vorschlag“ / „n Stufen im Vorschlag“, T6 „Vorschlag leeren“, T7 „alle“ / „n gewählt“ /
  „Stufe n · Titel“, T8 „Vorschlag zum Wiederholen: n Stufen“, T9 „Auch Ihr Vorschlag zum Wiederholen entfällt; die
  Auswahl der Schülerinnen und Schüler bleibt.“, README-Absatz „Seit Welle 15 E können Sie außerdem …“; Schülerin K1,
  K2 (Sonderfall leere Auswahl AP 3 C1), K4 „Vorschlag deiner Lehrkraft zurückholen“, K5 Marke „Vorschlag“, K6, „Deine
  bisherige Auswahl dort wird ersetzt.“ (siehe C7), „Der Vorschlag deiner Lehrkraft zum Wiederholen entfällt. Deine
  Auswahl bleibt.“ Mit Änderungswunsch: K3 (C3).

## Welle 15 H: kleines CSS-Paket „Für Lehrkräfte“ in WebKit und Dialog bei 320 px

Zweig `welle-15h-css` ab `origin/main` 1d9a3c3 (live, Cache -26). Plan von Opus (15.12.2026, Urlaubs-Lauf), ohne
Textänderung. Behebt AP 4 C8 (WebKit-Breite der Seite „Für Lehrkräfte“) und Fable C2 aus „Geprüft Welle 15 E gesamt“
(Dialog „Einstellung deiner Lehrkraft übernehmen?“ rollt bei 320 px). C7 (Satz „… wird ersetzt“ nur bei abweichender
Auswahl) ist eine Textfrage und bleibt auf der Nachprüfung.

**Ursache C8 (gemessen, Playwright WebKit 26.6, einmaliges Skript, Stand 1d9a3c3):** Seite bei 320, 375, 390 und 414 px
je 414 px breit (`scrollWidth`). Die Auswahlfelder sind so breit wie ihre Zeile (254/309/324/348 px), ihr eigenes
`scrollWidth` passt (252–347). Zu breit ist der **überlaufende Inhalt der Auswahlfelder** (die längste Beschriftung der
`option`, im `select` in einer Zeile ohne Umbruch): WebKit gibt ihn aus einem `select`, das **Gitter-Element** ist
(`.dran-row { display: grid }`), als rollbaren Überlauf an die Zeile weiter – `scrollWidth` der Zeilen 381/335/369/310 px,
von dort an `#tDran`, die Karte (397 px) und die Seite. Gegenproben im Browser (je eine Regel dazu, 320/375/390/414 px):
`select { contain: paint }` → Seite so breit wie das Fenster; `.dran-row { display: block }` → ebenso; `overflow: clip`
an der Zeile → Seite passt, Zeile bleibt innen zu breit; `select { overflow: clip }`, `contain: inline-size` und
`grid-template-columns: minmax(0, 1fr)` → keine Wirkung (414 px). Chromium und Firefox geben den Überlauf nicht weiter.

**Ursache C2 (gemessen, Chromium/WebKit/Firefox gleich, Probe-Dialoge aus `vorschlagProbe`):** Der modale Dialog ist
höchstens Fensterhöhe − 2 em − 6 px hoch (Voreinstellung des Browsers) und rollt (`overflow: auto`); die Knöpfe stehen am
Ende des Inhalts. Bei 320 × 568 (528 px Platz) ragen sie im längsten Fall (686 px Inhalt) und schon beim neuen Vorschlag
ohne eigene Auswahl (551 px) unter den Rand, bei 320 × 640 (600 px) im längsten Fall. Der Fokus auf „Übernehmen“ rollt den
Dialog dann so weit, dass die Überschrift oben verschwindet.

**Behebung (nur `css/style.css`, keine neuen Farben):**
1. `.dran-row select { …; contain: paint; }` – der Inhalt des Auswahlfelds bleibt in seinem Rahmen (sichtbar war er dort
   ohnehin abgeschnitten); Lage und Größe der Felder bleiben gleich. Gilt für alle Auswahlfelder in `.dran-row` (die
   Pakete in `#tDran` und `#tVz`).
2. `.klasse-dialog .klasse-actions { position: sticky; bottom: -20px; margin: -8px 0 -20px; padding: 8px 0 20px;
   background: var(--surface); }` – die Knopfzeile bleibt unten im Dialog stehen, der Text darüber rollt unter ihr;
   Ränder und Polster heben sich auf (−8/+8 oben, −20/+20 unten = Polster des Dialogs), ohne Rollen sieht der Dialog
   genau aus wie vorher. Gilt auch für „Sicherung laden?“ (`#sicherungDialog` nutzt dieselben Klassen). Reihenfolge im
   DOM, Tab-Reihenfolge und Fokus („Übernehmen“) bleiben.

**Tests:**
- `docs/screens/vorschlag.mjs`: (a) die Seite „Für Lehrkräfte“ darf nicht mehr breiter sein als das Fenster (bisher nur
  Hinweis „schon vor den Häkchen … breit“ – die Erwartung wird **schärfer**); (b) neuer Teil je Motor: Seite „Für
  Lehrkräfte“ bei mehreren Handy-Breiten mit der längsten Auswahl je Paket (`eigenDran`) – `scrollWidth` ≤ Fenster;
  (c) neuer Teil je Motor: jeder Probe-Dialog aus `vorschlagProbe().dialoge` bei 320 × 568 und 320 × 640 – mit
  `scrollTop` 0 beide Knöpfe ganz im sichtbaren Teil des Dialogs, Überschrift sichtbar; ganz gerollt verdeckt die
  Knopfzeile keinen Text. Selbstprüfung: mindestens ein Fall muss wirklich rollen, sonst Abbruch.
- Messfunktionen in `spiel.mjs` (`DIALOG_KNOEPFE` in der Seite, `dialogKnoepfeDiff` rein), ohne Browser getestet in
  `test/screens.test.js`; `test/css.test.js` hält die zwei Regeln fest.
- Gegenprobe: neue Prüfungen in einer Kopie des Repos mit dem CSS von 1d9a3c3 rot, mit der Behebung grün.
- Cache `notenheld-v0.2.0-27` (Cache zuerst in `sw.js`: ohne neue Version behielten installierte Geräte das alte CSS),
  Test „mindestens -27“ in `test/sw.test.js` nach dem Muster der Wellen davor.
- Vorhandene Test-Erwartungen: keine geändert; in `vorschlag.mjs` wird die Toleranz für die schon breite Seite entfernt
  (schärfer).

### Umgesetzt (Opus, 15.12.2026, Urlaubs-Lauf)

Commits 51f90c6 (Plan), adbd754 (CSS, Cache -27, `test/css.test.js`, `test/sw.test.js`, Doku), 26aa56a (`vorschlag.mjs`,
`spiel.mjs`, `test/screens.test.js`). Behebung wie oben geplant, keine Abweichung vom Plan, kein Text geändert.
- **Geänderte Test-Erwartungen:** keine vorhandene. `vorschlag.mjs`: eine schon zu breite Seite „Für Lehrkräfte“ ist
  jetzt eine Abweichung statt eines Hinweises (schärfer). Neu: 2 Tests in `test/css.test.js`, 2 in
  `test/screens.test.js`, 1 in `test/sw.test.js` („mindestens -27“).
- **Gegenproben** (Kopien unter `/tmp/nl-mut/`, je eigener Server, `vorschlag.mjs` mit `BREITEN=320`, drei Motoren):
  M1 CSS von 1d9a3c3 → **25 Abweichungen, Code 1** (Chromium 5, WebKit 15 = Seite 320 px + 9 Breiten + 5 Dialoge,
  Firefox 5; `test/css.test.js` 2 rot); M2 nur `contain: paint` weg → **10, Code 1** (nur WebKit: Seite bei 320–414 px;
  Chromium und Firefox grün, wie erwartet); M3 nur die Knopfzeile weg → **15, Code 1** (je Motor 5 Dialog-Fehler);
  M4 Knopfzeile ohne Fläche, M5 `bottom: 0` statt `-20px` und ohne die ausgleichenden Ränder/Polster: von `vorschlag.mjs`
  nicht erfasst (es misst nur ganz oben und ganz unten gerollt), `test/css.test.js` je 1 rot.
- **Zahlen (Stand 26aa56a):** `npm test` **1273 / 1273 grün, 0 rot** (vorher 1268 + 5 neue); 49 Testdateien einzeln mit
  `timeout 600`: **0 rot**; `vergleich.mjs 1d9a3c3`: **592 Runden, 25218 Zustände, kein Unterschied**;
  `ueberlauf.mjs --selftest` in Ordnung (Code 0); `ueberlauf.mjs` (nur Chromium – das Skript startet nur Chromium)
  `BREITEN=320`: **0 Treffer (davon 0 Überlappung), 0 Konsolenfehler, Code 0**; `BREITEN=420`: **0 Treffer (davon 0
  Überlappung), 0 Konsolenfehler, Code 0** (beide nebeneinander, je etwa 17 Minuten, 02:31–02:48 Uhr);
  `vorschlag.mjs` Chromium, WebKit, Firefox × 320/420: **0 Abweichungen, Code 0**; Lehrkraft-Seite in allen drei Motoren
  bei 320/360/375/390/414 px mit Voreinstellung und längster Auswahl so breit wie das Fenster; 4 Probe-Dialoge × 2 Fenster
  je Motor, davon rollen 3 (320 × 568 die zwei Fälle mit neuem Vorschlag, 320 × 640 der längste) – überall beide Knöpfe
  ohne Rollen zu sehen.
- **Bilder** (deviceScaleFactor 1, angesehen): WebKit 320 px „Was ist dran?“ hell/dunkel – Felder in der Karte, lange
  Beschriftungen im Feld abgeschnitten, seitliches Schieben geht nicht mehr (`scrollTo(500)` → `scrollX` 0); Dialog
  320 × 568 längster Fall (WebKit, Chromium, hell/dunkel) – Überschrift oben, Text endet unter der Knopfzeile, beide
  Knöpfe ganz zu sehen, Fokusrahmen um „Übernehmen“; gerollt verschwindet der Text sauber unter der Zeile. Fokusrahmen
  eines Auswahlfelds in WebKit mit `contain: paint` ganz zu sehen.
- **[OFFEN]** `ueberlauf.mjs` in WebKit/Gecko (das Skript kennt nur Chromium); echtes Safari auf iPhone/iPad (C8 nur in
  Playwright-WebKit gemessen); ob Kinder merken, dass unter der Knopfzeile noch Text steht (kein Rand, keine Andeutung –
  Nachprüfung Sandra; C7 würde den häufigsten Fall kürzen).

## Welle „Kadenz + Akkordsymbole“ (Plan AP 0)

**Plan von Opus an Stelle von Fable** (Fable im Limit; 15.12.2026, Urlaubs-Lauf; nur Plan, kein Code). Auftrag: PLAN
„Entscheidungen Sandra 10.12.2026“, Punkt 8: „**I–IV–V–I in Dur, alle Akkorde in Grundstellung**, Tonarten nach der
Auswahl der Lehrkraft; Moll-Akkordsymbole **„Am“** (Großbuchstabe + m)“, dazu Welle 13, Entscheidung 5 (deutsche
Buchstaben: H7, B7) und Welle 13, Abschnitt 13, „[OFFEN] für Sandra“ (Leitton-Hilfe Stufe 13, Satz „B für H“). Zweig
`welle-kadenz` ab `origin/main` e933afe (Welle 15 H, live). Alle Zeilenangaben: Stand e933afe. Cache dieser Welle:
**`notenheld-v0.2.0-28`**. Offene Fragen sind von Opus mit der eigenen Empfehlung entschieden (Abschnitt 14; kommen auf
`URLAUB/NACHPRUEFUNG.md` unter „Entschieden ohne Sandra“). Planprüfung vor dem Bau durch Fable oder einen unabhängigen
Opus-Agenten (Punkt 1 der Entscheidungen).

**Kurz:** Ein neues, achtes Paket **„Kadenz und Akkordsymbole“** (`kadenz`, Kurzname „Kadenz“, Reiter „Kadenz“) mit
**8 Stufen** in vier Paaren (mit Hilfen → ohne Hilfen): Akkordsymbol zu Dur- und Moll-Dreiklängen in Noten (1/2), vom
Symbol zur Terz (3/4), Haupt- und Nebenstufen einer Dur-Tonart als Akkordsymbol (5/6), einfache Kadenz I – IV – V – I
mit einem fehlenden Akkord (7/8). Alle Akkorde in Grundstellung, nur Dur-Tonarten, Tonarten nach `vz` (alle 8 Stufen).
Neu in der Engine nur ein Klangfeld (`q.playChords`: Akkorde nacheinander), neu in `src/chord.js` die Notenzeile mit
mehreren Akkorden (`chordRowSvg`). Kein neues Spielstand-Feld, `SICHERUNG_FORMAT` bleibt 3. Dazu, weil sie hierher
passen (F12): zweite Hilfe „Leitton“ in Dreiklänge 13 und der Satz „B für H“ mit Begründung.

**Quelle (Lehrplan, nicht neu abgerufen, Zitate aus diesem PLAN):** LehrplanPLUS Gymnasium Bayern, Musik 7,
Lernbereich 4 (<https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/7/musik>, abgerufen 25.11.2026, PLAN Welle 11
Abschnitt 4 und „Vorgabe … bis zum Dominantseptakkord“): Inhalte „Aspekte der Harmonik: Einfache Kadenz, Haupt- und
Nebenstufen“; Kompetenzerwartung „beschreiben das Verhältnis von Haupt- und Nebenstufen und verwenden sie, ebenso wie
den Dominantseptakkord, bei der Liedbegleitung auf der Grundlage von Akkordsymbolen.“; dazu (abgerufen 04.12.2026, PLAN
Welle 14 „Ausgangslage“) „notieren gängige Akkordfolgen sowie Rhythmuspatterns“. In App und Doku heißt es weiter
„angelehnt an den LehrplanPLUS“.

### 1. Abgleich mit dem Code (e933afe)

Gezählt mit `node` über `PACKS` (Skript im Scratch-Ordner, 15.12.2026) und `npm test` (15.12.2026):
- `npm test`: **1273 Tests, 1273 grün**, 49 Testdateien (`ls test/*.test.js test/*/*.test.js | wc -l`).
- Pakete (`src/packs/index.js:14`): noten 15 Stufen (7 ohne Hilfen), notenwerte 10 (5), schritte 3 (1), intervalle
  10 (6), tonleitern 10 (5), dreiklang 16 (8), hoeren 10 (5) – zusammen **74 Stufen, 37 ohne Hilfen**, 222 Sterne.
- Paket „Dreiklänge“: Stufen in `src/packs/dreiklang.js:354-390` (`RAW`), Hilfen `:326-343` (`H`), Kanten `:395-414`
  (`VORAUSSETZUNGEN`); Rechenkern `src/packs/dreiklang-kern.js` (`tonarten(vz)` `:46`, `STUFEN_MIT_VZ` `:51` = 9–16,
  `symbol(root)` `:106` = Name + „7“, `keyBySig`). Stufendreiklänge 9/10 zeigen schon I–VII mit Hauptstufen I, IV, V
  (Dur), Nebenstufen II, III, VI (Moll), VII vermindert; Lerntafel „Stufendreiklänge in Dur“ (`stufenReihe`,
  `dreiklang-demo.js`, sieben Säulen in einer Zeile, Breite 352).
- Notensatz: `src/chord.js` – `chordSvg(notes, clef, x, { keySig })` `:213`, `symbolSvg(text, x, chord)` `:265`
  (Text frei, linksbündig mit dem Kopf, rückt vor Vorzeichen aus, `SYMBOL_Y` 13,5, gemessen an den „…7“-Symbolen),
  `placeLow` `:270` (tiefster Ton in Lage −2 bis 4). Eine Zeile mit mehreren Akkorden und Taktstrichen gibt es als
  Funktion nicht; Taktstrich nur in `notenwerte.js:49` (`barlineSvg`, 1,8 stark).
- Klang: Nach der Antwort klingt `q.play` nacheinander oder mit `q.playTogether` zusammen (`engine.js:1029-1040`);
  über die Planung (`audio.schedule`, endet mit „Nächste Aufgabe“, Ansichtswechsel, Ton aus) nur bei Hörstufen und
  `q.pulse` (`engine.js:1029`). Akkorde **nacheinander** gibt es nach der Antwort nicht. In Vorführungen spielt ein Bild
  mit `together: true` seine Töne als Akkord (`demo.js:61`) – eine Kadenz-Vorführung braucht dort nichts Neues.
- Jahrgang (`src/klasse.js:53-55`): `D5` dreiklang 0, `D6` 8, `D7` 14 (MuG ab 7: 16). „dran bis Stufe n“ ist immer ein
  Anfang des Pakets (`sections`, `klasse.js:322-337`). Pakete, die nach dem Start der Jahrgänge dazukamen, stehen in
  `NEU_SEIT_W14` (`klasse.js:263`, heute `["hoeren"]`): Fehlt ihr Schlüssel in einem gespeicherten `dran`, gilt die
  Voreinstellung (`dranBis`, `klasse.js:271-280`). Seite „Für Lehrkräfte“: Zeile je Paket aus `ctx.packs`
  (`views/lehrkraft.js:277`), Satz zur Tonarten-Auswahl `index.html:240` „Gilt für die Stufen 9 bis 16 von
  „Dreiklänge“.“ (gebunden in `test/packs/dreiklang.test.js:615-630` und `test/views/lehrkraft.test.js:215`).
- Link: `stoff`-Masken bis 28 Stufen je Paket (`STOFF_HEX_MAX` 7); längster `dran`-Link 159 Zeichen / QR-Version 9
  (`test/packs/hoeren.test.js:876-894`, `test/views/lehrkraft.test.js:936-945`), mit allen 37 Stufen im Vorschlag
  258 Zeichen, kein Code.
- Sicherung (`src/sicherung.js`): `SICHERUNG_FORMAT` 3 (`:24`), `STAND_FELDER` (`:104`), `klasseOk` (`:158-164`:
  `dran` = Paket-ID → Zahl, jede Paket-ID `^[a-z]+$`), Stufen-IDs `^[a-z]+-\d+$`. **Ein neues Paket braucht kein neues
  Feld:** `levels["kadenz-3"]`, `rep[…]`, `dran.kadenz`, `klasseOffen.kadenz`, `stoff`/`klasse.stoff` mit `kadenz-n`
  passen in die vorhandenen Formen. Eine ältere App (Cache bis -27) lädt eine Sicherung mit `kadenz-n` und behält die
  Einträge (`fromSaved`, `store.js:506-510`: `Object.assign`, nichts wird gelöscht); sie zeigt sie nur nicht.
- Lernen: `LEARN_TABS` (`views/learn.js:21-30`, acht Reiter; `test/views/learn.test.js:71-74` verlangt je Paket einen
  Reiter in der Reihenfolge von `PACKS`, kein Reiter leer).
- Cache `notenheld-v0.2.0-27` (`sw.js:4`), `PRECACHE` und `PAKET_DATEIEN` (`src/mebis-paket.js:11`) nennen jede Datei
  aus `src/` (`test/sw.test.js`).
- Tests, die Quelltext wörtlich lesen (`grep -rln readFileSync test`): u. a. `test/engine.test.js:46, :247, :288, :975`
  (`engine.js`) – AP 1 prüft sie vor dem Umformulieren (LESSONS).

### 2. Stufen

Paket-ID **`kadenz`** (neu), Stufen `kadenz-1` bis `kadenz-8`, Titel „Kadenz und Akkordsymbole“, `short` „Kadenz“,
Untertitel „Akkordsymbole in Dur und Moll, Haupt- und Nebenstufen, Kadenz I–IV–V–I“. Platz in `PACKS`: **nach
„Dreiklänge“, vor „Hören“** (F2). Keine bestehende Stufen-ID ändert sich, kein Paket wird umnummeriert, keine
Umstellung alter Spielstände.

H = Hilfen zum Aufklappen, 2S = Antwort in zwei Schritten, vz = Tonarten-Auswahl der Lehrkraft (2 bis 7, ohne Wahl 4),
T = Zahl der Dur-Tonarten = 2 · vz + 1. Vorräte gerechnet mit `music.js` (`degreeTriad`, `triadTypeOf`) über
`tonarten(vz)` (Skript im Scratch-Ordner, 15.12.2026); die Formeln gelten für alle vz von 2 bis 7.

| Nr. | Titel | Vorrat | Eingabe | H | 2S | vz 2 / 4 / 7 |
|---|---|---|---|---|---|---|
| 1 | Akkordsymbole Dur und Moll | verschiedene Dur- und Moll-Dreiklänge der Stufen I–VI aller Tonarten der Auswahl, Grundstellung, beide Schlüssel: 2 · (4 · vz + 6) | Auswahl (6 Knöpfe) | ja | Dur oder Moll → Symbol | 28 / 44 / 68 |
| 2 | Akkordsymbole Dur und Moll ohne Hilfen | wie 1 | Auswahl (6) | – | – | 28 / 44 / 68 |
| 3 | Akkordsymbol: die Terz | wie 1 (gezeigt nur das Symbol) | Schritt 1 Auswahl (2), Schritt 2 Namensraster | ja | Dur oder Moll → Terz | 28 / 44 / 68 |
| 4 | Akkordsymbol: die Terz ohne Hilfen | wie 3 | Namensraster | – | – | 28 / 44 / 68 |
| 5 | Haupt- und Nebenstufen | Stufen I–VI je Tonart, beide Schlüssel: 12 · T | Schritt 1 Namensraster, Schritt 2 Auswahl (2) | ja | Grundton der Stufe → Symbol | 60 / 108 / 180 |
| 6 | Haupt- und Nebenstufen ohne Hilfen | wie 5 | Auswahl (6) | – | – | 60 / 108 / 180 |
| 7 | Kadenz I – IV – V – I | je Tonart fehlt IV oder V, beide Schlüssel: 4 · T | Schritt 1 Auswahl (I … VII), Schritt 2 Auswahl (6) | ja | fehlende Stufe → Symbol | 20 / 36 / 60 |
| 8 | Kadenz I – IV – V – I ohne Hilfen | wie 7 | Auswahl (6) | – | – | 20 / 36 / 60 |

- Verschiedene Dreiklänge der Stufen I–VI: je Schlüssel 4 · vz + 6 (vz 2: 14, vz 4: 22, vz 7: 34; davon je die Hälfte
  Dur, die andere Moll). vz 2: C Dm Em F G Am Hm D Fism A Gm B Cm Es; bei vz 7 auch Eism, Gis, Desm, Fes (Fes-Dur als
  IV. Stufe von Ces-Dur, Gis-Dur als V. Stufe von Cis-Dur – als Dreiklang, nicht als Tonart).
- Die VII. Stufe (verminderter Dreiklang) kommt in diesem Paket nicht als Symbol vor (F5).
- Notensatz: Stufen 1–4 Vorzeichen **an den Noten** (keine Vorzeichnung; sie verriete nichts, aber 1–4 nennen keine
  Tonart), 5–8 **mit Vorzeichnung** der genannten Tonart (wie Dreiklänge 9/10). Jeder Akkord einzeln mit `placeLow`
  gesetzt (tiefster Ton Lage −2 bis 4): Violinschlüssel c' bis f'', Bassschlüssel E bis a – innerhalb der festen
  Tonumfänge c'–a'' und E–c'.
- Zusammen danach (Formel, in AP 6 nachzählen): **82 Stufen, 41 ohne Hilfen** (Karteikasten), höchstens 246 Sterne.
- Freischaltung der Reihe nach (ab 8 von 10 in der Stufe davor), kein `requires`, wie in allen Paketen.
- `autoNext: false` an 2, 4, 6, 8 (wie Dreiklänge 10, 12, 14, 16: die Länge der Texte hängt von der Auswahl ab, die
  Engine befragt die Stufe ohne Spielstand; F15). Stufen mit Hilfen warten ohnehin.
- Untertitel (Funktion wie `dreiklang.subtitleOf`): „Dur bis 4 Vorzeichen · beide Schlüssel · 44 Akkorde“ (1, 2),
  „… · 44 Akkordsymbole“ (3, 4), „… · 108 Aufgaben“ (5, 6), „… · 36 Kadenzen“ (7, 8); mit Hilfen dazu „· zwei Schritte ·
  mit Hilfen“.
- statKeys (gewichtete Auswahl, „Schwache Stellen“; je Eintrag bei 320 px messen, LESSONS): 1–2 „Symbol zu Dur
  (Violin)“, „Symbol zu Moll (Bass)“ … (4 Gruppen); 3–4 „Terz von Am“ (je Symbol, bis 34 Gruppen); 5–6 „IV. Stufe als
  Symbol“ (6 Gruppen); 7–8 „Kadenz in D-Dur“ (je Tonart, T Gruppen). `alleStatKeys()` in `kadenz-kern.js` liefert alle
  für vz 7 (für `ueberlauf.mjs`).

### 3. Aufgaben, Denkschritte und Rückmeldungen (Wortlaut: Entwurf, Abschnitt 10)

Leitgedanke des Pakets (steht in Vorführungen und Lerntafeln): **Das Akkordsymbol nennt den Grundton und das
Tongeschlecht: der Buchstabe den Grundton, ein „m“ Moll.** Farben der Schritte wie im Baukasten (violett, grün). Platz-
halter: ⟨S⟩ Symbol (z. B. Am), ⟨G⟩ Grundton (A), ⟨T⟩ Terz, ⟨Töne⟩ „A – C – E“, ⟨Dur|Moll⟩, ⟨k⟩ Tonart („D-Dur“),
⟨R⟩ römische Stufe („IV“).

**Knöpfe** (nie in der Reihenfolge der Antwort, nichts durch Weglassen verraten):
- `symbolKnoepfe(notes)` (Stufen 1, 2): je Ton des Dreiklangs in der Reihenfolge der Stammtöne (C D E F G A H) das Dur-
  und das Moll-Symbol, zwei Spalten (`cols: 2`): bei A – C – E „C · Cm / E · Em / A · Am“. Jeder Ton kommt zweimal vor,
  jedes Tongeschlecht dreimal.
- `stufenKnoepfe(k, deg)` (Stufen 6, 7 Schritt 2, 8): die Grundtöne der Stufen deg − 1, deg, deg + 1 der Tonleiter
  (umlaufend: zu I gehören VII und II) in der Reihenfolge der Stammtöne, je Dur und Moll, `cols: 2`.

**Stufe 1 (2S, Dur oder Moll → Symbol).** Zeile: der Dreiklang (Säule, Vorzeichen an den Noten).
- Schritt 1: „Dur oder Moll? Lies die Terzen von unten.“ – Knöpfe „Dur · Moll“; danach „Richtig: unten eine große Terz
  (4 Halbtöne), oben eine kleine (3).“ bzw. „Nicht ganz: …“ (wie Dreiklänge 1, `terzSatz`).
- Schritt 2: „⟨Dur|Moll⟩: Welches Akkordsymbol?“ – `symbolKnoepfe`.
- richtig: „⟨Dur|Moll⟩ → ⟨S⟩ (⟨G⟩-⟨Dur|Moll⟩-Dreiklang)“; daneben: „Richtig wäre: ⟨S⟩. Der Grundton ist ⟨G⟩ (in
  Grundstellung unten), ⟨Dur: „Dur schreibt man nur mit dem Buchstaben“ | Moll: „Moll schreibt man mit „m“ dahinter“⟩:
  ⟨S⟩ = ⟨Töne⟩.“; Teilerfolg: „Das Symbol stimmt, Dur oder Moll nicht: ⟨Terzsatz⟩ → ⟨Dur|Moll⟩ → ⟨S⟩.“
- Nach der Antwort: Säule mit Symbol darüber (`revealSvg`), Töne zusammen (`playTogether`).

**Stufe 2 (einschrittig).** Frage „Welches Akkordsymbol?“, Knöpfe `symbolKnoepfe`; Auflösung wie Stufe 1.

**Stufe 3 (2S, Dur oder Moll → Terz).** Zeile: nur das Symbol über der leeren Zeile (Schlüssel des Eintrags).
- Schritt 1: „⟨S⟩: Dur oder Moll?“ – „Dur · Moll“; danach Moll „Richtig: „m“ steht für Moll.“ / „Nicht ganz: „m“ steht
  für Moll.“, Dur „Richtig: Ohne „m“ ist es Dur.“ / „Nicht ganz: Ohne „m“ ist es Dur.“
- Schritt 2 (Namensraster, `namesOnly`): „⟨G⟩-⟨Dur|Moll⟩-Dreiklang: Welcher Ton ist die Terz?“
- richtig: „⟨S⟩: Terz ⟨T⟩ (⟨Töne⟩)“; daneben: „Richtig wäre: ⟨T⟩. ⟨S⟩ ist der ⟨G⟩-⟨Dur|Moll⟩-Dreiklang: über ⟨G⟩ eine
  ⟨große Terz (4 Halbtöne)|kleine Terz (3 Halbtöne)⟩ → ⟨T⟩. ⟨S⟩ = ⟨Töne⟩.“; Teilerfolg: „Die Terz stimmt, Dur oder Moll
  nicht: ⟨„m“ steht für Moll|Ohne „m“ ist es Dur⟩ → ⟨T⟩.“
- Nach der Antwort: Säule mit Symbol (`revealSvg`), Töne zusammen.

**Stufe 4 (einschrittig).** „Welcher Ton ist die Terz von ⟨S⟩?“ (Namensraster, `namesOnly`; die Schreibweise zählt:
Fism → A, Desm → Fes, Gis → His). Auflösung wie 3.

**Stufe 5 (2S, Grundton der Stufe → Symbol).** Zeile: leere Notenzeile mit der Vorzeichnung von ⟨k⟩.
- Schritt 1 (Namensraster, `namesOnly`): „⟨k⟩, ⟨R⟩. Stufe: Auf welchem Ton steht der Dreiklang?“; danach „Richtig:
  ⟨G⟩ ist die ⟨R⟩. Stufe von ⟨k⟩.“ / „Nicht ganz: ⟨G⟩ ist die ⟨R⟩. Stufe von ⟨k⟩.“
- Schritt 2: „⟨R⟩. Stufe auf ⟨G⟩: Welches Akkordsymbol?“ – Knöpfe „⟨G⟩ · ⟨G⟩m“ (Dur zuerst).
- richtig: „⟨R⟩. Stufe ⟨G⟩ · ⟨Hauptstufe|Nebenstufe⟩ → ⟨S⟩“ (I, IV, V mit Namen: „(Tonika)“, „(Subdominante)“,
  „(Dominante)“ wie Dreiklänge 9); daneben: „Richtig wäre: ⟨S⟩. Die ⟨R⟩. Stufe von ⟨k⟩ ist ⟨G⟩, eine ⟨Hauptstufe:
  Dur-Dreiklang|Nebenstufe: Moll-Dreiklang⟩ ⟨S⟩ = ⟨Töne⟩.“; Teilerfolg: „Das Symbol stimmt, der Grundton nicht: Die
  ⟨R⟩. Stufe von ⟨k⟩ ist ⟨G⟩ → ⟨S⟩.“
- Nach der Antwort: Säule mit Vorzeichnung und Symbol, Töne zusammen.

**Stufe 6 (einschrittig).** „Welches Akkordsymbol hat die ⟨R⟩. Stufe von ⟨k⟩?“, Knöpfe `stufenKnoepfe`; Auflösung wie 5.

**Stufe 7 (2S, fehlende Stufe → Symbol).** Zeile: die Kadenz in ⟨k⟩ (Abschnitt 5) ohne die IV. bzw. V. Stufe; im
leeren Takt ein „?“ in der Höhe der Symbole; vor der Antwort keine Symbole (F11).
- Schritt 1: „Kadenz in ⟨k⟩: Welche Stufe fehlt?“ – Knöpfe I bis VII (alle sieben, wie Dreiklänge 10); danach „Richtig:
  Die Kadenz ist I – IV – V – I, hier fehlt die ⟨R⟩.“ / „Nicht ganz: Die Kadenz ist I – IV – V – I, hier fehlt die ⟨R⟩.“
- Schritt 2: „⟨R⟩. Stufe von ⟨k⟩: Welches Akkordsymbol?“ – `stufenKnoepfe`.
- richtig: „⟨S1⟩ – ⟨S2⟩ – ⟨S3⟩ – ⟨S1⟩ (I – IV – V – I)“; daneben: „Richtig wäre: ⟨S⟩. Die Kadenz in ⟨k⟩: ⟨S1⟩ – ⟨S2⟩ –
  ⟨S3⟩ – ⟨S1⟩ (I – IV – V – I). Die ⟨R⟩. Stufe ist ⟨G⟩, ein Dur-Dreiklang (⟨Subdominante|Dominante⟩).“; Teilerfolg: „Das
  Symbol stimmt, die Stufe nicht: Hier fehlt die ⟨R⟩. Stufe → ⟨S⟩.“
- Nach der Antwort: die ganze Kadenz mit allen vier Symbolen (`revealSvg`), die vier Akkorde klingen **nacheinander**
  (`q.playChords`).

**Stufe 8 (einschrittig).** „Kadenz in ⟨k⟩: Welcher Akkord fehlt?“, Knöpfe `stufenKnoepfe`; Auflösung wie 7.

**Hinweise der Startkarte** (kurz; erster Knopf bei 320 × 640 im ersten Bildschirm, mit und ohne Empfehlung messen):
1 „Das Akkordsymbol nennt den Grundton. Dur: nur der Buchstabe, z. B. C. Moll: dazu ein „m“, z. B. Cm.“ ·
2 „Grundton unten, dann Dur oder Moll: C oder Cm.“ ·
3 „Ohne „m“ liegt über dem Grundton eine große Terz, mit „m“ eine kleine. Tippe den ganzen Namen an oder schreib ihn.“ ·
4 „Am: Grundton A, darüber eine kleine Terz. Tippe den ganzen Namen an oder schreib ihn.“ ·
5 „Hauptstufen I, IV und V sind Dur, in C-Dur C, F, G. Nebenstufen II, III und VI sind Moll: Dm, Em, Am.“ · 6 wie 5 ·
7 „Die einfache Kadenz: I – IV – V – I, in C-Dur C – F – G – C. Ein Akkord fehlt.“ ·
8 „Mal fehlt die IV., mal die V. Stufe. Welches Symbol gehört in die Lücke?“

**Startkarte** (`level.example`): Zeile der Aufgabe aus dem ersten Eintrag; Stufe 3/4 Symbol über leerer Zeile,
Stufe 7/8 die Kadenz-Zeile mit Lücke.

### 4. Hilfen, Vorführungen, Lerntafeln (Reiter „Kadenz“)

**Hilfen** (`level.helps`, vorhandene Arten, keine neue Engine-Hilfe; vor der Antwort keine Markierung der Lösung):

| Stufe | helps | Überschrift | helpText (Entwurf) | Tabelle / Klaviatur |
|---|---|---|---|---|
| 1 | klaviatur, tabelle | „Hilfen: Klaviatur und Akkordsymbol“ | „Zähle die Halbtöne von Ton zu Ton: 4 = große Terz, 3 = kleine Terz. Der Buchstabe des Symbols ist der Grundton, in Grundstellung der unterste Ton. Moll bekommt ein „m“.“ | `terzTabelle() + typenTabelle(["dur","moll"])` (aus `dreiklang-hilfen.js`) + `symbolRegel()` (neu: „C = C-Dur-Dreiklang · Cm = c-Moll-Dreiklang“); Klaviatur markiert die drei Töne der Zeile |
| 3 | klaviatur, tabelle | „Hilfen: Klaviatur und Terz“ | „Ohne „m“: über dem Grundton eine große Terz (4 Halbtöne). Mit „m“: eine kleine Terz (3 Halbtöne). Die Starttaste („Start“, kurz „S“) zählt nicht.“ | `terzTabelle()` + `symbolRegel()`; Klaviatur markiert nur den Grundton (`helpMarks: [root]`, `helpFrom` wie Dreiklänge 11) |
| 5 | tabelle | „Hilfen: Haupt- und Nebenstufen“ | „Zähle vom Grundton der Tonart, er ist die I. Stufe. Hauptstufen I, IV, V: Dur. Nebenstufen II, III, VI: Moll, mit „m“.“ | `stufenTabelle()` (aus `dreiklang-hilfen.js`) |
| 7 | tabelle | „Hilfen: Kadenz“ | „Die einfache Kadenz hat vier Akkorde: I – IV – V – I. I, IV und V sind die Hauptstufen, alle drei Dur.“ | `kadenzSchema()` (neu: Zeile „I – IV – V – I“, darunter „Tonika – Subdominante – Dominante – Tonika“) + `stufenTabelle()` |

**Vorführungen** (`level.demo`, Bilder rein in `src/packs/kadenz-demo.js`, Ablauf `src/demo.js` unverändert; Akkord
klingt über ein Bild mit `together: true`):
- 1 „So findest du das Akkordsymbol“ (aus der Aufgabe): Dreiklang mit violetten Terzen → „unten groß, oben klein: Dur“;
  Grundton grün markiert → „Der unterste Ton ist der Grundton: ⟨G⟩.“; Symbol erscheint → „Dur: nur der Buchstabe → ⟨S⟩.“
  bzw. „Moll: Buchstabe und „m“ → ⟨S⟩.“, Akkord klingt.
- 3 „So findest du die Terz“: Symbol → „⟨S⟩: Grundton ⟨G⟩, ⟨Dur|„m“: Moll⟩.“; Grundton in Noten; Terz dazu → „⟨G⟩ +
  ⟨4|3⟩ Halbtöne → ⟨T⟩“; Quinte dazu mit Symbol → „⟨S⟩ = ⟨Töne⟩“, Akkord klingt.
- 5 „So findest du das Symbol einer Stufe“: Tonleiter von ⟨k⟩ mit I–VII darunter (Breite wie `stufenReihe`, Messung
  AP 4); Stufe markiert → „⟨R⟩. Stufe: ⟨G⟩.“; Akkord mit Symbol → „⟨Hauptstufe → Dur|Nebenstufe → Moll⟩: ⟨S⟩.“
- 7 „So findest du den fehlenden Akkord“: Tonleiter von ⟨k⟩, I, IV, V markiert; dann die vier Akkorde nacheinander,
  jeder mit Symbol und eigenem Klang (vier Bilder mit `together: true`).
Die Vorführungen benutzen die Aufgabe wie in „Dreiklänge“ (`symbolDemo(q.item)` …); keine Vorführung zeigt vor der
Antwort etwas, das die Hilfe nicht auch zeigt (Gerüst wie `dreiklang-demo.js`).

**Lerntafeln, Reiter „Kadenz“** (je Schlüssel, Reihenfolge fest; `pack.learn` wie `dreiklang-demo.boards()`):
1. „So liest du ein Akkordsymbol“ (Vorführung, Beispiele „Beispiel 1“ C-Dur-Dreiklang, „Beispiel 2“ a-Moll-Dreiklang),
   darunter der Satz „B für H“ (Abschnitt 9).
2. „Haupt- und Nebenstufen als Akkordsymbol“ (ohne Vorführung): Zeile der sechs Dreiklänge I–VI von C-Dur mit Symbol
   darüber und Stufe darunter (VII nicht, F5), darunter Tabelle „Tonart · I · II · III · IV · V · VI“ für die Tonarten der
   Auswahl (`vzOf(ctx.state)`, wie `symbolTabelle`). Bei vz 7 ist die längste Zeile „Ces-Dur · Ces · Desm · Esm · Fes ·
   Ges · Asm“; passt sie bei 320 px nicht, zwei Tabellen „Hauptstufen I · IV · V“ und „Nebenstufen II · III · VI“
   (Entscheidung nach Messung in AP 4, im PLAN nachtragen).
3. „Die einfache Kadenz“ (Vorführung: Beispiele C-Dur und Es-Dur, je die vier Akkorde nacheinander mit Symbol und
   Klang), darunter Tabelle „Tonart · Kadenz“ für die Auswahl („D-Dur · D – G – A – D“).

### 5. Notensatz und Klang

**Notenzeile der Kadenz: `chordRowSvg(chords, clef, opts)` in `src/chord.js`** (Regel CLAUDE.md: Notensatz der Akkorde
nur über `chord.js`; später auch für „Kadenz hören“ in Hören 2).
- `chords`: Array von Einträgen `{ notes, symbol? }` oder `null` (Lücke); `opts`: `{ keySig, gap: "?" | "", bars:
  true }`. Jeder Akkord über `chordSvg(notes, clef, x, { keySig })`, jedes Symbol über `symbolSvg(symbol, x, { notes,
  clef, keySig })` – keine eigenen Maße für Köpfe, Vorzeichen, Symbol. Rückgabe: der Inhalt für `staffSvg(clef, …,
  { keySig, width: KADENZ_W })`; die Stufe ruft `staffSvg`.
- **Ganze Noten, eine Zeile, Vorzeichnung der Tonart, keine Taktangabe, ein dünner Taktstrich nach jedem Akkord** (der
  letzte am Ende der Linien), kein Schlussstrich (F8). Taktstrich wie `notenwerte.barlineSvg` (1,8 stark, `TOP` bis
  `BOTTOM`; Funktion in `chord.js` neu, gleiche Werte, ein Test gleicht sie ab).
- **Feste Breite und feste Säulen** (Startwerte, Messung in AP 1): `KADENZ_X = [180, 236, 292, 348]`, `KADENZ_STEP` 56,
  Taktstriche bei `x + 28`, `KADENZ_W = 394` (letzter Taktstrich = Ende der Linien bei `KADENZ_W − 18`). Feste x für alle
  Tonarten, damit die Zeile von Aufgabe zu Aufgabe gleich groß bleibt; Platz für 7 Vorzeichen (letztes ♯ der Vorzeichnung
  bei x 136 im Violin-, 139,5 im Bassschlüssel). Höhe 122 wie jede Zeile (viewBox-Höhe gleich der Startkarte, wie
  Dreiklänge).
- Lücke: kein Akkord; „?“ als `<text class="kd-luecke">` an `symbolX(x)` und `SYMBOL_Y` (wie ein Symbol).
- **Maße, auf die sich andere Schritte verlassen** (Regel CLAUDE.md „Arbeitsweise“): `KADENZ_X`, `KADENZ_W`,
  `SYMBOL_Y` (Vorführung 7 und Lerntafel 3 setzen Marken bzw. Stufen unter die Säulen nur über `KADENZ_X`, Köpfe über
  `staffPos`/`yOf` aus dem Satz, nie mit festen Zahlen); Zeilenhöhe 122. Wer die Startwerte nach der Messung ändert,
  ändert nur die Konstanten.
- Messung in AP 1 (einmaliges Skript, Tinte wie LESSONS „an der Tinte, nicht an getBBox“, 4-fach, Chromium): alle
  Kadenzen bei vz 7 (15 Tonarten × 2 Schlüssel × {ganz, Lücke IV, Lücke V}): Vorzeichnung ↔ erster Kopf, Symbol ↔ Symbol,
  Symbol ↔ Taktstrich, Kopf ↔ Taktstrich je mindestens 3 frei; nichts außerhalb der viewBox; das engste Bild ansehen.
  Dazu die Symbole der Stufen 1–6 („Gism“, „Desm“, „Fism“ …) über ihrer Säule bei 320 und 420 px (`SYMBOL_INK` wurde
  an „…7“ gemessen).

**Klang: `q.playChords`** (neues Aufgabenfeld, Abschnitt 6): nach der Antwort klingen die Akkorde nacheinander, je
Akkord alle Töne zugleich (`TONE_VOL / √n`), Einsatzabstand `CHORDS_GAP` = 1000 ms, Dauer `CHORDS_DUR` = 0,9 s
(Startwerte, nach Sandras Hörprobe nachstellen, [OFFEN Hörprobe]). Über die Planung (`hearEvents(q, step, { play: true
})` → `sound(r, …)`): endet mit „Nächste Aufgabe“, Ansichtswechsel und „Ton aus“ wie Hörklänge. Ohne Ton (Ton aus,
kein Web Audio) ändert sich an der Aufgabe nichts (das Paket ist keine Hörstufe).

### 6. Genaue Formen (neue Felder; geprüft gegen „vorhandene Tests bleiben unverändert“)

- **`q.playChords`** (Aufgabe, neu): Array von mindestens zwei Akkorden, jeder ein Array von Noten `{ letter, octave,
  acc }`. **Fehlt bei jeder bisherigen Aufgabe** und bei den Stufen 1–6 dieses Pakets; gesetzt nur in Stufen 7 und 8.
  Gelesen **nur über `playChordsOf(q)`** (`engine.js`, rein, exportiert): liefert die Akkorde oder `[]` bei fehlendem
  bzw. unbrauchbarem Feld (kein Array, weniger als zwei Einträge, ein Eintrag kein nicht leeres Array von Noten). Ist
  `playChordsOf(q)` nicht leer, gilt es vor `q.play`/`q.playTogether` (in 7/8 fehlt `q.play`). Stellen: `hearEvents`
  (Zweig `play`) und die Bedingung in `engine.js:1029` (`hearing || q.pulse || playChordsOf(q).length`). Weil das Feld
  sonst fehlt, ist jeder bisherige Ablauf gleich (Beleg: `vergleich.mjs e933afe` 0 Unterschiede nach AP 1) und kein
  vorhandener Test ändert sich; die Tests, die `engine.js` wörtlich lesen (`:46`, `:247`, `:288`, `:975`), prüft AP 1
  vor dem Bau.
- **`chordRowSvg`** (`chord.js`, neue Funktion) und `KADENZ_X`, `KADENZ_STEP`, `KADENZ_W` (exportierte Konstanten);
  `chordSvg`, `symbolSvg`, `placeLow` bleiben Zeichen für Zeichen gleich (alle Tests von `test/chord.test.js` bleiben).
- **Vorrats-Einträge** (`kadenz-kern.js`, rein):
  - 1–4 `{ clef, type: "dur"|"moll", root, notes, sym, key: "<clef>|<sym>", task: "<sym>" }`
  - 5–6 `{ clef, k, deg (1–6), type, root, notes, sym, key: "<clef>|<k.sig>|<deg>", task: "<k.sig>|<deg>" }`
  - 7–8 `{ clef, k, fehlt (1 = IV, 2 = V; Index in chords), chords (4 Arrays von Noten), syms (4), key:
    "<clef>|<k.sig>|<fehlt>", task: "<k.sig>|<fehlt>" }`
  `vorrat(no, vz)` gemerkt wie `dreiklang-kern.vorrat`; `task` ohne Schlüssel (nie dieselbe Aufgabe direkt danach, auch
  nicht im anderen Schlüssel; LESSONS).
- **`akkordSymbol(root, type)`** = `gName(root)` + („m“ bei Moll, sonst nichts); nur Dur und Moll (bei anderem Typ wirft die Funktion).
  Deutsche Buchstaben (H, B, Fis, Es …), Moll-Form „Am“ (Sandra, Punkt 8).
- **`KADENZ_MIT_VZ`** (`kadenz-kern.js`) = `[1, 2, 3, 4, 5, 6, 7, 8]`: alle Stufen hängen von vz ab (F4); die Skripte
  und die Zusage Z2 lesen diese Liste (wie `STUFEN_MIT_VZ`).
- **Lehrkraft-Link:** keine neue Angabe. `dran` und `stoff` kennen das Paket `kadenz` wie jedes andere (Masken bis 8
  Stufen = 2 Hexziffern). Ein Link nennt `kadenz:n` nur, wenn n von der Voreinstellung abweicht (`buildLink`, wie
  bisher) – jeder bisherige Link bleibt Zeichen für Zeichen gleich und ergibt beim Lesen dasselbe, nur mit dem
  vollständigen `dran` samt `kadenz` (Voreinstellung).
- **Spielstand:** kein neues Feld, `STAND_FELDER`, `FELD_OK` und `SICHERUNG_FORMAT` (3) bleiben. `klasse.dran.kadenz`
  fehlt in jedem gespeicherten Stand von vor der Welle; `"kadenz"` kommt in **`NEU_SEIT_W14`** (Name bleibt, Kommentar
  ergänzt; F14): Fehlt der Schlüssel, gilt die Voreinstellung des Jahrgangs (über `dranBis`, die einzige Lesestelle).
  Nichts wird umgestellt oder gespeichert.

### 7. Voraussetzungen, Jahrgang, Wiederholen

**Kanten** (`VORAUSSETZUNGEN` in `kadenz.js`; Regeln aus `test/repeat.test.js:436-470`: `needs` nur, wo die
Voreinstellung – die letzte Stufe ohne Hilfen davor im Paket – etwas anderes ergäbe; Ziele ohne Hilfen und früher;
`skill` genau an den Stufen, auf die verwiesen wird):

| Stufe | needs | stepNeeds | skill |
|---|---|---|---|
| 1 | dreiklang-2 | [dreiklang-2], [] | – |
| 2 | dreiklang-2 | – | „Akkordsymbole Dur und Moll“ |
| 3 | kadenz-2, intervall-4 | [kadenz-2], [intervall-4] | – |
| 4 | kadenz-2, intervall-4 | – | – |
| 5 | dreiklang-10, kadenz-2 | [dreiklang-10], [kadenz-2] | – |
| 6 | dreiklang-10, kadenz-2 | – | „Haupt- und Nebenstufen als Akkordsymbol“ |
| 7 | (Voreinstellung: kadenz-6) | [], [kadenz-6] | – |
| 8 | (Voreinstellung: kadenz-6) | – | – |

Vorhandene `skill` an `dreiklang-2`, `dreiklang-10`, `intervall-4` bleiben (alle drei werden schon verwiesen).
Keine Stufe mit nur zwei Knöpfen ist Ziel (`guess` nirgends).

**Jahrgang** (`src/klasse.js`; „angelehnt an den LehrplanPLUS“, Kommentar mit dem Zitat aus Abschnitt „Quelle“):
`D5` und `D6` `kadenz: 0`, `D7` (Jahrgang 7 bis 13) `kadenz: 8`; MuG wie ohne Zweig. In Jahrgang 7 stehen damit alle
acht Stufen unter „Jetzt dran“ (nach Dreiklänge 1–14 in der Reihenfolge der Pakete), ab Jahrgang 8 unter „Schon dran
gewesen“ (offen und wiederholbar, wie der Dominantseptakkord, Welle 13 Entscheidung 6), in 5 und 6 unter „Darüber
hinaus“. Leitsatz bleibt: Der Jahrgang öffnet, er sperrt nichts.

**Seite „Für Lehrkräfte“:** neue Zeile in „Was ist dran?“ (aus `PACKS`, keine Änderung an `lehrkraft.js` nötig;
Beschriftung „Kadenz und Akkordsymbole“ in drei Motoren bei 320 px messen, Welle 15 H). Satz `#tVzNote`
(`index.html:240`) wird zu: „Gilt für die Stufen 9 bis 16 von „Dreiklänge“. Ebenso für alle Stufen von „Kadenz und
Akkordsymbole“.“ – der erste Satz bleibt Zeichen für Zeichen, die vorhandenen Tests (`dreiklang.test.js:615-630`,
`lehrkraft.test.js:215`) bleiben unverändert; der zweite Satz bekommt einen eigenen Test (Z2).

**Wiederholen/Karteikasten:** Die Stufen 2, 4, 6, 8 kommen wie jede Stufe ohne Hilfen in den Kasten (Regel
`repeat.inBox`), in „Wiederholen“, „Grundlagen wiederholen“ (über die Kanten oben) und „Wiederholen nach Stoff“
(41 Stufen). Keine Hörstufe, kein Ton nötig.

### 8. Zusagen (jede mit Test über alle Zustände und Gegenprobe in einer Kopie)

| Nr. | Zusage | Test | Gegenprobe (muss rot werden) |
|---|---|---|---|
| Z1 | Bisheriges Verhalten bleibt: jede Runde jeder alten Stufe wie in e933afe | `node docs/screens/vergleich.mjs e933afe`: nach AP 1, 2, 4, 5, 6 0 Unterschiede; nach AP 3 nur Dreiklänge 13, Feld „Hilfen“ (8 Runden) | `chordSvg` setzt in jeder Säule einen Taktstrich (Änderung an gemeinsamem Notensatz wird sichtbar) |
| Z2 | „Gilt … Ebenso für alle Stufen von „Kadenz und Akkordsymbole“.“: genau diese Stufen hängen von vz ab, auch in `question` mit Spielstand | `test/packs/kadenz.test.js` wie `dreiklang.test.js:615`: für jedes Paar vz die Schlüssel des Vorrats; 300 Aufgaben mit vz 7 enthalten eine Tonart über 4 Vorzeichen | Stufe 3 nimmt `vorrat(3)` ohne vz |
| Z3 | Symbole stimmen: jeder Eintrag jedes Vorrats bei jedem vz – Symbol, Terz, Töne, Tongeschlecht, Grundton der Stufe – aus `music.js` neu gerechnet (`spell`, Halbtöne), nicht mit `akkordSymbol` | `test/packs/kadenz-kern.test.js`, jeder Eintrag (LESSONS „jeden Eintrag bei jeder Auswahl“) | `akkordSymbol` hängt „m“ an Dur; Terz mit `spell(root, 2, 3)` für Dur |
| Z4 | Kadenz stimmt: in jeder Tonart I, IV, V aus `degreeTriad`, alle drei Dur, alle in Grundstellung; mit Vorzeichnung steht kein Vorzeichen an einer Note; jeder Ton in c'–a'' bzw. E–c' | wie Z3, alle 15 Tonarten × 2 Schlüssel | IV und V vertauscht; Akkord in Sextakkordstellung |
| Z5 | Knöpfe verraten nichts: die Antwort steht unter den Knöpfen, jeder Ton zweimal, jedes Tongeschlecht dreimal, Reihenfolge der Stammtöne; über den ganzen Vorrat steht die Antwort nicht immer am selben Platz | `kadenz.test.js`, jede Aufgabe jeder Stufe bei vz 2, 4, 7 | Knöpfe in der Reihenfolge der Antwort |
| Z6 | Hilfen verraten vor der Antwort nichts: Klaviatur Stufe 1 markiert genau die Töne der Zeile, Stufe 3 nur den Grundton; Tabellen gleich für alle Aufgaben einer Stufe | wie `dreiklang.test.js:150-162` | Stufe 3 markiert auch die Terz |
| Z7 | Nie dieselbe Aufgabe direkt hintereinander (Vergleich über `task`), über 2000 Züge je Stufe und vz | `kadenz.test.js` | `pick` vergleicht `key` statt `task` |
| Z8 | Kein neues Spielstand-Feld: `STAND_FELDER`, `FELD_OK`, `SICHERUNG_FORMAT` 3 unverändert; ein Stand mit gespielten `kadenz-n`, `rep`, `stoff`, `klasse.dran.kadenz` liest sich zurück (`backupText` → `readBackup`); Dateien Format 1–3 laden wie bisher | `test/sicherung.test.js` (neuer Fall, vorhandene Erwartungen bleiben) | `STUFE`-Muster ohne Ziffernfolge |
| Z9 | Jahrgang: für jeden Jahrgang × Zweig × {gespeichert mit, ohne `dran.kadenz`} liefert `dranBis(k, "kadenz")` die Voreinstellung bzw. den Wert; `sections` legt kadenz-1…8 in 7 nach „jetzt“, ab 8 nach „gewesen“, in 5/6 nach „hinaus“; `sameKlasse` eines Stands ohne `dran.kadenz` mit dem Link desselben Jahrgangs ist wahr (kein neuer Dialog nach dem Update); keine Stufe wechselt durch das Update von offen zu gesperrt | `test/klasse.test.js`, `test/hoeren-jahrgang.test.js` (Fälle wie für „hoeren“) | `"kadenz"` fehlt in `NEU_SEIT_W14` |
| Z10 | Klang endet: `q.playChords` läuft über `sound(r, …)`; „Nächste Aufgabe“, Ansichtswechsel, „Ton aus“ beenden ihn | `test/engine.test.js` mit Ersatz-AudioContext (wie Hörstufen) | Zweig über `playChord` je Akkord mit Zeitgeber |
| Z11 | Leitton-Hilfe stimmt: in allen 15 Dur-Tonarten ist der Ton einen Halbton über der Terz des Dominantseptakkords, auf dem nächsten Notennamen geschrieben, der Grundton der Tonart; das Beispiel der Hilfe ist aus `music.js` gerechnet | `test/packs/dreiklang-hilfen.test.js` | Beispiel als festes „H → C“ ohne Rechnung |
| Z12 | „Nichts verlässt das Gerät“, „der Link enthält nur …“ bleiben wahr (kein Netzweg, keine Link-Angabe neu) | vorhandene Tests bleiben grün | – |

### 9. Nachträge in diese Welle: Leitton-Hilfe (Dreiklänge 13) und „B für H“

**Passt es hierher? Ja (F12).** Beide Punkte betreffen Akkordsymbole und Tonart – genau den Inhalt dieser Welle; der
Leitton (Terz der V. Stufe, ein Halbton unter dem Grundton) ist dieselbe Beziehung V → I, die die Kadenz übt. Beide
sind klein und ändern keine Aufgabe; sie bekommen ein eigenes AP (AP 3), damit `vergleich.mjs` ihre Wirkung allein
zeigt.

- **Leitton-Hilfe, Dreiklänge 13** (Sandra 10.12.2026, Punkt 10: „kommt als **zweite Hilfe zum Aufklappen**“; „die
  Quinten-Regel bleibt der Weg“): In der Tabelle der Hilfen von Stufe 13 nach `symbolZeile()` ein eigenes
  `<details class="dk-leitton">` (zu Beginn zugeklappt), Titel „Noch ein Weg: der Leitton“, Inhalt Sandras Satz „Die
  Terz des Dominantseptakkords ist der Leitton – einen Halbton darüber liegt der Grundton der Tonart.“ und ein festes,
  gerechnetes Beispiel „G7: Terz H, einen Halbton darüber C → C-Dur.“ (nicht die Aufgabe – vor der Antwort verrät die
  Hilfe nichts). Neue Funktion `leittonHilfe()` in `dreiklang-hilfen.js`; `H[13].helpTable` = `symbolZeile() +
  leittonHilfe()`. helpText von 13 bleibt (Test `dreiklang.test.js:1025`). Das innere `<details>` löst kein `toggle`
  des äußeren aus (das Ereignis steigt nicht auf) – im Browser prüfen, dass Auf- und Zuklappen die Vorführung nicht
  beendet und die Runde nicht weiterschaltet (`engine.js:817`).
  Geändert dadurch: `test/packs/dreiklang.test.js:103` (`L[13].helpTable()` = `symbolZeile() + leittonHilfe()`),
  markiert „geändert (Welle Kadenz, AP 3)“.
- **„B für H“** (Punkt 11: „Lerntafel Notennamen: Satz „B für H“ **mit Begründung** (im englischen Sprachraum heißt unser
  H „B“, unser B heißt dort „B flat“)“). Auslegung „Lerntafel Notennamen“ = Tafel „Vorzeichen ♯ und ♭“ im Reiter
  „Tonhöhen“ (dort steht „Alle 21 Namen:“, `noten-demo.js:278-279`); dazu dieselbe Konstante in der Tafel „So liest du
  ein Akkordsymbol“ (Reiter „Kadenz“), weil die Verwechslung dort passiert (in englischen Akkordtabellen ist „Bm“ unser
  Hm). Konstante `B_FUER_H` in `noten-demo.js` (exportiert, `kadenz-demo.js` liest sie). Entwurf: „In manchen
  Liederbüchern steht B für H: Im englischen Sprachraum heißt unser H „B“, und unser B heißt dort „B flat“. Notenheld
  benutzt die deutschen Namen.“ Kein Test hält die Tafel wörtlich fest (`grep -rn "Alle 21 Namen\|vorzeichenTafel"
  test`: nichts); neuer Test: Satz steht in beiden Tafeln, beide Schlüssel.

### 10. Texte – Entwurf, nach Rückkehr von Sandra prüfen

Alle neuen App-Texte dieser Welle (Wortlaute in Abschnitt 3, 4, 7, 9; „du“ für Schülerinnen und Schüler, „Sie“ für
Lehrkräfte). Wortliste geprüft (Nachhilfe, Therapie, Held, Champion, mühelos, revolutionieren, Begabung, Fehler,
falsch): 0 Treffer im Entwurf; jedes AP prüft seine Texte mit `test/texte.test.js` erneut.
- Paket: Titel „Kadenz und Akkordsymbole“, Kurzname und Reiter „Kadenz“, Untertitel „Akkordsymbole in Dur und Moll,
  Haupt- und Nebenstufen, Kadenz I–IV–V–I“.
- Titel der Stufen 1–8 (Abschnitt 2), Untertitel-Wörter „Akkorde“, „Akkordsymbole“, „Aufgaben“, „Kadenzen“.
- Hinweise der Startkarten 1–8 (Abschnitt 3).
- Fragen, Texte nach Schritt 1, Rückmeldungen richtig/daneben/Teilerfolg der Stufen 1–8 (Abschnitt 3).
- Hilfen: Überschriften und helpTexts 1, 3, 5, 7; `symbolRegel()` „C = C-Dur-Dreiklang · Cm = c-Moll-Dreiklang“;
  `kadenzSchema()` „I – IV – V – I“ / „Tonika – Subdominante – Dominante – Tonika“ (Abschnitt 4).
- Vorführungen 1, 3, 5, 7 (Titel und Bildtexte, Abschnitt 4).
- Lerntafeln „So liest du ein Akkordsymbol“, „Haupt- und Nebenstufen als Akkordsymbol“, „Die einfache Kadenz“ mit
  Einleitungssätzen (in AP 4 festgelegt und hier nachgetragen) und Tabellenköpfen.
- skills „Akkordsymbole Dur und Moll“, „Haupt- und Nebenstufen als Akkordsymbol“; statKeys (Abschnitt 2).
- „Für Lehrkräfte“: „Ebenso für alle Stufen von „Kadenz und Akkordsymbole“.“ (Sie-Form ohne Anrede).
- Dreiklänge 13: „Noch ein Weg: der Leitton“, Sandras Satz (Wortlaut von Sandra), Beispiel „G7: Terz H, einen Halbton
  darüber C → C-Dur.“
- „B für H“ (Abschnitt 9).
- Doku: README, KONZEPT (Paket „Kadenz“), ARCHITEKTUR.

### 11. Arbeitspakete (nacheinander, je ein Lauf von etwa 1 bis 1,5 Stunden)

Reihenfolge **AP 1 → AP 2 → AP 3 → AP 4 → AP 5 → AP 6 → AP 7**, keine parallelen Schritte. Jede Datei gehört genau einem
AP; **Ausnahme, weil die APs nacheinander laufen** (wie Welle 14: PRECACHE in AP 3, Cache in AP 7): `sw.js` und
`src/mebis-paket.js` – je neuer Datei die eine Zeile in `PRECACHE` bzw. `PAKET_DATEIEN` im AP, das die Datei anlegt
(sonst wird `test/sw.test.js` rot), die Zeile `CACHE` nur in AP 7. `docs/ARCHITEKTUR.md`: jedes AP schreibt seine Felder
sofort dazu (LESSONS), AP 7 fasst zusammen. `docs/PLAN.md`: jedes AP seinen Abschnitt „Umgesetzt AP n“, sofort
committen. Nach jedem AP: `npm test`, jede Testdatei einzeln mit `timeout 120`, `vergleich.mjs e933afe`, Prüfung
(Fable oder unabhängiger Opus) vor dem nächsten AP.

**AP 1 – Klang nacheinander und Notenzeile mit mehreren Akkorden** (Engine, Notensatz; kein Paket)
- `src/engine.js`: `playChordsOf(q)`, `CHORDS_GAP`, `CHORDS_DUR`, Zweig in `hearEvents` (play), Bedingung `:1029`;
  Kopfkommentar der Felder.
- `src/chord.js`: `chordRowSvg`, `barSvg` (Taktstrich), `KADENZ_X`, `KADENZ_STEP`, `KADENZ_W`.
- Tests: `test/engine.test.js` (neu angehängt: Form, Lesefunktion, Planung, Ende des Klangs, Z10; Gegenprobe),
  `test/chord.test.js` (neu angehängt: Zeile, Lücke, Taktstriche, Symbole über `symbolSvg`, keine Vorzeichen bei
  Vorzeichnung, Maße aus der Messung).
- Messung (Abschnitt 5), Ergebnis in PLAN „Umgesetzt AP 1“; `docs/ARCHITEKTUR.md` (Engine-Feld, `chord.js`).
- Erwartung: `vergleich.mjs e933afe` 592 Runden, 0 Unterschiede; kein vorhandener Test geändert.

**AP 2 – Rechenkern „Kadenz“** (rein, ohne Registrierung)
- Neu `src/packs/kadenz-kern.js`: `akkordSymbol`, `vorrat(no, vz)`, `kadenzVon(k, clef)`, `symbolKnoepfe`,
  `stufenKnoepfe`, `statOf`, `alleStatKeys`, `KADENZ_MIT_VZ`, `ART`/`SCHRITTE` (Marken der Vorführungen: „1 · Dur oder
  Moll“/„2 · Symbol“, „1 · Dur oder Moll“/„2 · Terz“, „1 · Grundton“/„2 · Symbol“, „1 · Stufe“/„2 · Symbol“).
  `tonarten`, `keyBySig`, `VZ_BEREICH` aus `dreiklang-kern.js` (nur lesen), `placeLow` aus `chord.js`.
- Neu `test/packs/kadenz-kern.test.js` (Z3, Z4, Vorräte = Formeln aus Abschnitt 2 für vz 2–7, Knöpfe für jeden Eintrag).
- `sw.js`/`src/mebis-paket.js`: je eine Zeile `./src/packs/kadenz-kern.js` (an der Stelle, an der die Liste sie nach
  ihrer Ordnung verlangt; `test/sw.test.js` und `test/mebis-paket.test.js` vorher lesen).
- Erwartung: `vergleich.mjs` 0 Unterschiede.

**AP 3 – Nachträge Dreiklänge 13 und „B für H“** (Abschnitt 9)
- `src/packs/dreiklang-hilfen.js` (`leittonHilfe`), `src/packs/dreiklang.js` (nur `H[13]`), `src/packs/noten-demo.js`
  (`B_FUER_H`, `vorzeichenTafel`), `css/style.css` (nur `.dk-leitton`, falls nötig).
- Tests: `test/packs/dreiklang-hilfen.test.js` (Z11, neu), `test/packs/dreiklang.test.js:103` (geändert, markiert),
  `test/packs/noten-demo.test.js` (neu: Satz in der Tafel, beide Schlüssel).
- Erwartung: `vergleich.mjs e933afe` 592 Runden, Unterschiede nur in Dreiklänge 13, nur Feld „Hilfen“ (8 Runden);
  Browser: Hilfe 13 bei 320 px auf- und zuklappen (Chromium, WebKit), Bild ansehen.

**AP 4 – Hilfen, Vorführungen, Lerntafeln „Kadenz“** (ohne Registrierung)
- Neu `src/packs/kadenz-hilfen.js` (`symbolRegel`, `kadenzSchema`; liest `terzTabelle`, `typenTabelle`, `stufenTabelle`
  aus `dreiklang-hilfen.js`), neu `src/packs/kadenz-demo.js` (Vorführungen 1, 3, 5, 7, `boards()`, Tabellen; liest
  `B_FUER_H`, `chordRowSvg`, `KADENZ_X`).
- `css/style.css`: nur Klassen mit Vorsatz `kd-` (`kd-luecke`, `kd-demo-…`, `kd-hilfe-…`, `kd-tafel`), Farben nur über
  Tokens (hell und dunkel; `test/css.test.js`).
- Tests neu: `test/packs/kadenz-hilfen.test.js`, `test/packs/kadenz-demo.test.js` (jedes Bild jeder Vorführung aus
  `music.js` nachgerechnet; Marken über die Köpfe im SVG, nicht über feste x – Regel CLAUDE.md; Tabelle für vz 2–7).
- `sw.js`/`mebis-paket.js`: je zwei Zeilen. Messung Lerntafel 2 bei vz 7 und 320 px (Entscheidung eine oder zwei
  Tabellen, PLAN nachtragen).

**AP 5 – Stufen** (`kadenz.js`, noch nicht in `PACKS`)
- Neu `src/packs/kadenz.js`: 8 Stufen (`RAW`, `H`, `VORAUSSETZUNGEN`, `subtitleOf`, `pick` wie Dreiklänge, `check`),
  Aufgaben und Texte aus Abschnitt 3, `playChords` in 7/8; Paketobjekt `{ id: "kadenz", title, short, subtitle, levels,
  learn: boards(), blitz: null }`.
- Neu `test/packs/kadenz.test.js` (importiert das Paket direkt): Z2 (Teil Stufen), Z5, Z6, Z7, Texte je Stufe,
  zwei Schritte, Teilerfolg, Höhe der Zeile = Startkarte, `autoNext`, Kanten-Form.
- `sw.js`/`mebis-paket.js`: je eine Zeile. Erwartung `vergleich.mjs` 0 Unterschiede (außer AP 3).

**AP 6 – Einbindung** (Paket registrieren; alle fremden Listen)
- `src/packs/index.js` (`kadenz` zwischen `dreiklang` und `hoeren`), `src/views/learn.js` (nur `LEARN_TABS`: `{ id:
  "kadenz", label: "Kadenz" }` nach „Dreiklänge“), `src/klasse.js` (`D5`/`D6`/`D7`, `NEU_SEIT_W14`, Kommentar mit
  Quelle), `index.html` (nur `#tVzNote`), `docs/ARCHITEKTUR.md` (Paket, Jahrgang).
- Fremde Testlisten, die sich zwingend ändern (gesucht mit `grep -rn` nach Zahlen 74/37/222, Paketlisten, `NEU_SEIT_W14`,
  `LEARN_TABS`, `dranFor(…)`-Literalen; Stand e933afe), je markiert „geändert (Welle Kadenz, AP 6)“ mit Grund:
  - `test/packs/hoeren.test.js:38-41` (Reihenfolge der Pakete; Titel „seit Welle 16 das siebte“), `:876-894` (längster
    Link: neu messen, Erwartung Formel: 159 + Länge von `,kadenz:n` – [OFFEN] bis zur Messung, Version 9 oder 10)
  - `test/store.test.js:583-596` (Reihenfolge, `OLD_ORDER` um `kadenz`)
  - `test/klasse.test.js:62-70` (`dranFor` je Jahrgang mit `kadenz`), `:614-615` (37 → 41)
  - `test/hoeren-jahrgang.test.js:45-48` (`NEU_SEIT_W14` = `["hoeren", "kadenz"]`)
  - `test/views/lehrkraft.test.js:930-960` (Längen 170/9, 159/9, 258, Grenze „1 → 180 … ab 4 kein Code“: neu messen)
  - `test/views/practice.test.js:748-772` (37 → 41)
  - `test/views/stats.test.js:240-263, :360, :369` (74 → 82, 222 → 246)
  - `test/repeat.test.js:50-55` (37 → 41), `:436-445` (74 → 82, Tabellen `NEEDS`, `STEP_NEEDS`, `SKILLS` um kadenz)
  - `test/noten-paket.test.js:170-176` (37, 74, 222)
  - `test/views/learn.test.js:50-53` (Tafeln mit Vorführung: „So liest du ein Akkordsymbol“, „Die einfache Kadenz“ je
    Schlüssel nach `dk`), `:71` (Reiter-Namen mit „Kadenz“)
  - `test/screens.test.js:639-660` („mit allen 37“ → 41; längster klasseText/Link neu)
  - Tests über **alle** `PACKS` (z. B. `test/views/practice.test.js:421, :498, :742`, `test/views/home.test.js:368,
    :491`, `test/glyphen.test.js`, `test/texte.test.js`, `test/views/learn.test.js:79-84`) bleiben in ihren Erwartungen;
    sie prüfen das neue Paket mit (fällt eines rot, ist das ein Befund an `kadenz*.js`, nicht am Test).
  - `test/sicherung.test.js`, `test/sicherung-faelle.js` (Z8: neuer Fall), `test/views/lehrkraft.test.js` (neu: Satz
    „Ebenso für …“, Zeile „Kadenz und Akkordsymbole“).
- Vor dem Bau nach weiteren Listen suchen (`grep -rn "hoeren\"\]\|\"dreiklang\", \"hoeren\"\|PACKS.length\|slice(-" test
  docs/screens`); jede gefundene Stelle kommt in „Umgesetzt AP 6“.
- Erwartung `vergleich.mjs e933afe`: 592 Runden, Unterschiede nur wie nach AP 3; „nur im neuen Stand: kadenz-1 … -8“.

**AP 7 – Skripte, Läufe, Doku, Cache**
- `docs/screens/ueberlauf.mjs` (Stufen mit vz aus `STUFEN_MIT_VZ` **und** `KADENZ_MIT_VZ`, statKeys aus
  `kadenz-kern.alleStatKeys`, Lerntafel „Kadenz“ bei vz 7), `docs/screens/pruefung.mjs` (Szene „kadenz“: jede Stufe aus
  `PACKS` mit vz 2, 4, 7; Ziel `/tmp/notenheld-pruefung-wkadenz/`), `docs/screens/vorschlag.mjs` (längste Auswahl mit
  41 Stufen), `docs/screens/screenshots.mjs` (falls ein README-Bild die Reiter zeigt), `test/screens.test.js` (Ziel von
  `pruefung.mjs`, Regel „keine Stufen-ID von Hand“ gilt auch für `kadenz-n`).
- `sw.js` `CACHE` = `notenheld-v0.2.0-28`, `test/sw.test.js` (Test „-28“ angehängt).
- Doku: `README.md`, `docs/KONZEPT.md` (Pakete), `docs/ARCHITEKTUR.md` (Zusammenfassung), `HANDOFF.md`, PLAN
  „Umgesetzt AP 7“; `CLAUDE.md` „Stand“ nur durch den Koordinator.
- Läufe: `ueberlauf.mjs` `BREITEN=320` und `BREITEN=420` (je mindestens 30 Minuten Zeitlimit, im Hintergrund),
  `mebis.mjs` und `vorschlag.mjs` in Chromium, WebKit, Firefox; `pruefung.mjs`; Bilder ansehen: Kadenz-Zeile Ces-Dur
  und Cis-Dur bei 320 px (beide Schlüssel, hell/dunkel), Lerntafel 2 bei vz 7, Startkarten 1–8 mit und ohne Empfehlung.

### 12. Prüfungen und Erwartungen

- Je AP: unabhängige Prüfung (Fable, sonst frischer Opus), Gegenproben am echten Quelltext in einer Kopie (eine ganze
  Code-Stelle je Lauf; jede grüne wird ein Test). Am Ende: Prüfung der ganzen Welle aus drei Perspektiven (Lehrkraft,
  Jugendliche, Wissenschaft), Zusagen Z1–Z12 gegen den Code, Push nach `URLAUB/AUFTRAG.md` nur bei A0 B0.
- Musiktheorie (Wissenschaft): jede Aufgabe jeder Stufe bei vz 2–7 mit einem eigenen Prüfskript aus `music.js`
  nachrechnen (Symbol, Terz, Stufe, Kadenz), 0 Abweichungen erwartet.
- `vergleich.mjs e933afe` (Erwartungen je AP in Abschnitt 11); Zahlen der Runden aus dem Lauf, nicht aus dem Plan.
- Testzahl: vor der Welle 1273 (49 Dateien); jede neue Zahl aus dem Lauf.

### 13. Risiken

1. Kadenz-Zeile bei 320 px zu klein (Breite 394 statt 320, Maßstab etwa 0,8 der gewohnten Zeile): in AP 1 messen
   (Höhe eines Kopfs in px), in AP 7 ansehen; Ausweg: `KADENZ_STEP` kleiner, Vorzeichnung enger, nicht weglassen.
2. Neue Symbole mit „m“ und vier Zeichen („Gism“, „Desm“) breiter als die gemessenen „…7“: Messung in AP 1; `symbolSvg`
   bleibt unverändert, falls nichts anstößt.
3. Eine ältere App (Cache bis -27) liest einen neuen Lehrkraft-Link mit `kadenz:n` als ungültig („Dieser Link
   funktioniert hier nicht“) bis zum Neuladen – wie Welle 15 E C1; Links nennen `kadenz` nur bei Abweichung von der
   Voreinstellung. Satz für Lehrkräfte („Neu laden“) steht schon (README, Welle 15 E).
4. Längster Link wächst um etwa 9 Zeichen; QR-Grenzen in `lehrkraft.test.js` neu messen ([OFFEN] Werte).
5. Acht Pakete auf der Startseite und neun Reiter in „Lernen“ (wischbar seit Welle 11 W3): in AP 7 bei 320 px ansehen.
6. Stufe 5 Schritt 2 und Stufe 3 Schritt 1 haben nur zwei Knöpfe (wie Dreiklänge 1 Schritt 2); beide Stufen haben
   Hilfen und sind nie Ziel – kein `guess` nötig.

### 14. Entschieden ohne Sandra (F1–F18; Empfehlung a, je ein Grund – zum Kopieren nach `URLAUB/NACHPRUEFUNG.md`)

- **F1 Ort:** a) **neues Paket `kadenz`** · b) Stufen 17–24 an „Dreiklänge“ · c) Einschub vor Dreiklänge 15. → a: „dran“
  ist immer „bis Stufe n“; hinter 16 stünde die Kadenz nach den MuG-Stufen 15/16 und wäre in Jahrgang 7 nur mit ihnen
  „dran“; c hieße bestehende IDs umbenennen und alte Stände umstellen.
- **F2 Name und Platz:** a) **„Kadenz und Akkordsymbole“, kurz „Kadenz“, nach „Dreiklänge“, vor „Hören“** · b) ans Ende.
  → a: baut auf Dreiklänge 9/10 auf; „Hören“ bleibt das letzte Paket.
- **F3 Umfang:** a) **8 Stufen in vier Paaren** (Noten → Symbol, Symbol → Terz, Stufe → Symbol, Kadenz) · b) nur Kadenz
  (2 Stufen). → a: Lehrplan nennt Akkordsymbole, Haupt- und Nebenstufen und die Kadenz; jedes Paar ein Denkschritt mehr.
- **F4 Tonarten:** a) **alle 8 Stufen nach vz** (1–4: Dreiklänge der Stufen I–VI dieser Tonarten) · b) nur 5–8. → a: ein
  Satz für Lehrkräfte, und mit vz 2 bleiben auch die Symbole einfach (kein Gism).
- **F5 VII. Stufe:** a) **kein Symbol in dieser Welle** · b) „H°“ · c) „Hdim“. → a: Schreibweise nicht entschieden, der
  Lehrplan nennt sie nicht; Sandra kann sie nachreichen.
- **F6 Dominantseptakkord in der Kadenz (I – IV – V7 – I):** a) **nein** · b) als weiteres Paar. → a: Sandra entschied
  I – IV – V – I; G7 übt Dreiklänge 11–16.
- **F7 Moll-Kadenz:** a) **nein** · b) ja. → a: Sandra: Dur.
- **F8 Notation:** a) **eine Zeile, Vorzeichnung, ganze Noten, dünner Taktstrich nach jedem Akkord, keine Taktangabe,
  kein Schlussstrich, feste Breite** · b) ohne Taktstriche · c) mit Schlussstrich. → a: Takte trennen die Akkorde klar;
  für den Schlussstrich fehlen gemessene Maße (nichts erfinden).
- **F9 Klang:** a) **nacheinander, neues Feld `q.playChords`**, Startwerte 1000 ms / 0,9 s · b) nur zusammen. → a: eine
  Kadenz ist eine Folge; dieselbe Grundlage braucht „Kadenz hören“ (Hören 2).
- **F10 Stufen 3/4 fragen nach der Terz:** a) **ja, nur die Terz** · b) auch die Quinte. → a: die Terz entscheidet Dur
  oder Moll; Grundton steht im Symbol, die Quinte zeigt die Auflösung.
- **F11 Symbole vor der Antwort in der Kadenz-Zeile:** a) **nein, erst danach** · b) ja. → a: sonst wird Lesen statt
  Bestimmen geübt.
- **F12 Leitton-Hilfe und „B für H“ in dieser Welle:** a) **ja, eigenes AP 3** · b) später. → a: beide gehören zu
  Akkordsymbol und Tonart; klein, eigener Vergleich.
- **F13 Ort „B für H“:** a) **Tafel „Vorzeichen ♯ und ♭“ und Tafel „So liest du ein Akkordsymbol“** · b) nur eine. → a:
  Sandra nannte die Notennamen; gebraucht wird der Satz bei den Akkordsymbolen.
- **F14 Jahrgang:** a) **Jahrgang 7 alle 8 Stufen, MuG gleich; `kadenz` in `NEU_SEIT_W14`** · b) 6. → a: Mu7 „Einfache
  Kadenz, Haupt- und Nebenstufen“; ohne Eintrag in `NEU_SEIT_W14` stünde das Paket auf Geräten mit Jahrgang 7 unter
  „Darüber hinaus“.
- **F15 `autoNext: false` an 2, 4, 6, 8:** a) **ja** · b) Engine entscheiden lassen. → a: wie Dreiklänge mit Tonart.
- **F16 Lerntafeln:** a) **eigener Reiter „Kadenz“** · b) im Reiter „Dreiklänge“ (`card.tab`). → a: jedes Paket hat seinen
  Reiter (`test/views/learn.test.js:74`); „Dreiklänge“ hat schon 17 Tafeln.
- **F17 seltene Schreibweisen (Eism, Fes, Desm) bei vz 6/7:** a) **ja, wie in den Tonarten** · b) ausfiltern. → a: Sie
  gehören zu Tonarten, die die Lehrkraft gewählt hat (wie Dreiklänge 9–16).
- **F18 Satz für Lehrkräfte:** a) **zweiter Satz „Ebenso für alle Stufen von „Kadenz und Akkordsymbole“.“** · b) einen
  Satz umschreiben. → a: der vorhandene Satz und seine zwei Tests bleiben unverändert.

**Auf Sandras Nachprüfliste** (je Ja/Nein mit eigenem Ausgangszustand):
1. F1/F2 – Ausgangszustand: frische App, Startseite. „Steht „Kadenz und Akkordsymbole“ als eigenes Paket zwischen
   „Dreiklänge“ und „Hören“ richtig?“
2. F4/F17 – Ausgangszustand: Lehrkraft-Link `#klasse=7&vz=7` übernommen, Kadenz 1 geöffnet. „Sollen bei 7 Vorzeichen
   auch Symbole wie Eism und Desm vorkommen?“
3. F5 – Ausgangszustand: Lerntafel „Haupt- und Nebenstufen als Akkordsymbol“. „Ist es richtig, dass die VII. Stufe dort
   kein Symbol hat?“
4. F8 – Ausgangszustand: Kadenz 7, erste Aufgabe, Handy. „Ist die Kadenz-Zeile (Taktstriche, keine Taktangabe, Lücke mit
   „?“) so gut lesbar?“
5. F9 – Ausgangszustand: Kadenz 7, Ton an, eine Aufgabe beantwortet. „Klingt die Kadenz nacheinander im richtigen
   Tempo?“
6. F10 – Ausgangszustand: Kadenz 3. „Reicht es, nur nach der Terz zu fragen?“
7. F12/F13 – Ausgangszustand: Dreiklänge 13 mit Hilfen; Reiter „Tonhöhen“, Tafel „Vorzeichen ♯ und ♭“. „Passt die
   Leitton-Hilfe als zweite Hilfe zum Aufklappen?“ und „Passt der Satz „B für H“ an beiden Stellen?“
8. Texte aus Abschnitt 10 – Ausgangszustand: Liste im PLAN. „Sind die Entwurfstexte so in Ordnung?“

### 15. [OFFEN]

- Längster Lehrkraft-Link und QR-Version mit acht Paketen (Messung AP 6).
- Startwerte `KADENZ_X`, `KADENZ_W`, `CHORDS_GAP`, `CHORDS_DUR` nach Messung (AP 1) bzw. Sandras Hörprobe.
- Lerntafel 2: eine oder zwei Tabellen (Messung AP 4).
- Ob echtes Safari am iPhone die Kadenz-Zeile und das innere `<details>` (Leitton) gleich zeigt (Playwright-WebKit in
  AP 3/AP 7, das Gerät später).
- Hören 2 („Kadenz hören“) nutzt `q.playChords` und `chordRowSvg`; dort zu planen.

## Ganz am Ende der Entwicklung (Sandra, 09.12.2026)

- **Kollegentest in einem echten mebis-Kurs (Lehrkraft-Check)** – erst wenn die App fertig entwickelt ist, nicht nach 15 F. [OFFEN Sandra]
  Prüfen: Hochladen als Lernpaket, Ton am iPhone im Rahmen, Speichern und Wiederkommen auf einem zweiten Gerät, Paket ersetzen behält den Stand, Herunterladen/Teilen im Rahmen, Module und Schriften aus Unterordnern.
- Testpaket `mebis-test/` prüft Lernpaket, 20.000 Zeichen, Ton im Rahmen, zweites Gerät. Nicht abgedeckt: ES-Module aus `pluginfile.php`, Schriften im Unterordner, Herunterladen/Teilen im Rahmen, Paket ersetzen. Dafür gebaut (09.12.2026, Sandras Ja): zweites Testpaket `mebis-test/notenheld-mebis-test2-v1.zip`/`-v2.zip` mit Anleitung `ANLEITUNG-Test-2-fuer-Kollegen.md` (Modul, Schrift, Herunterladen/Teilen, Paket ersetzen; im Ersatz-Rahmen geprüft). Am Ende testet der Kollege am besten gleich das echte Paket (Knopf „Als mebis-Lernpaket herunterladen“) mit denselben Punkten; Ergebnis kann Korrekturen nach sich ziehen, vor dem Push auf `main`.

## Später (nicht geplant, nur notiert)

- Altschlüssel für Bratsche als Stufen in „Noten lesen“.
- Gehörbildung: Note hören und auf der Zeile setzen.
- Export und Import des Fortschritts als Datei → Welle 15 D (09.12.2026).
- Lehrkraft-Modus mit Klassen-Code und Klassenübersicht (bräuchte einen Server, bewusst
  zurückgestellt; den Jahrgang setzt seit Welle 11 der Lehrkraft-Link ohne Server).

---

## Einstieg in Claude Code auf dem Mac

Repo klonen, Ordner in Claude Code (Desktop) öffnen und diesen Prompt
einfügen:

```
Du arbeitest im Projekt Notenheld, einer Notenlernapp für Gymnasiasten.
Lies zuerst CLAUDE.md, dann docs/KONZEPT.md, docs/ARCHITEKTUR.md und
docs/PLAN.md. Fasse mir in zehn Zeilen zusammen, was die App heute kann,
wie die Zielarchitektur aussieht und welches Arbeitspaket als Nächstes
dran ist. Starte dann mit Paket A aus docs/PLAN.md: Plan-Modus, zeig mir
deinen Vorgehensplan, warte auf mein Okay, dann umsetzen. Arbeite auf einem
Branch paket-a und committe auf Deutsch. Erfinde keine Musiktheorie.
```

Für Welle 2 danach je Paket eine eigene Session mit dem Prompt aus dem
jeweiligen Abschnitt (B bis E), jeweils auf einem eigenen Branch.

### Geprüft Welle 15 H (Opus ersatzweise, 15.12.2026, Urlaubs-Lauf; Fable im Limit bis 18.12., prüft nach)

Unabhängiger Opus-Agent (Bau nicht gesehen), Diff 1d9a3c3..f28b155. **Urteil: push-bereit – A0 B0 C5.**
- Eigene Läufe: `npm test` **1273 / 1273, 0 rot**; `vorschlag.mjs` `BREITEN=320` in Chromium, WebKit, Firefox **0
  Abweichungen**; ohne Rollen gleiche Lage und Größe von Dialog und Knöpfen (WebKit 420 × 800, 4 Probe-Dialoge, CSS alt
  gegen neu); „Sicherung laden?“ mit langen Texten in drei Motoren bei 320 × 568 von Hand: rollt, Knöpfe zu sehen.
- Eigene Gegenproben (Kopie, BREITEN=320): MA `contain: paint` nur an der ersten Zeile → WebKit rot (10); MB Knopfzeile
  ohne Fläche → Browser grün, `test/css.test.js` rot; MB' Fläche `--surface-2` → `css.test.js` rot; MC `bottom: 0` mit
  Rändern/Polster → rot (16, „verdeckt Text ganz gerollt“); MD `position: static` → rot (10). 5 von 5 rot.
- C1 Text endet hart an der Knopfzeile, kein Strich/Schatten als Hinweis auf mehr Text (`css/style.css:710`) – [OFFEN
  Sandra], Nachprüf-Liste. C2 HANDOFF nannte „auch Sicherung laden?“ als gemessen – berichtigt. C3/C4 Wortlaut der
  Gegenproben M4/M5 – berichtigt (oben). C5 beim Push „Stand“ in `CLAUDE.md` und `README.md:51` auf 15 H / -27 stellen.

### Läufe vor dem Push (15.12.2026, Urlaubs-Lauf)

Stand 7ce6d47 (Doku zum Push: „Stand“ in `CLAUDE.md`, `README.md`, `HANDOFF.md` auf 15 H / -27, Prüfung C5). Alle
Läufe auf dem committeten Stand, Server `python3 -m http.server 8080`, WebKit und Firefox vorher mit `playwright install`
nachinstalliert (fehlten im Container).
- `npm test`: **1273 / 1273, 0 rot** (Code 0).
- 49 Testdateien einzeln mit `timeout 600`: **0 rot**.
- `vergleich.mjs 1d9a3c3`: **592 Runden, 25218 Zustände, kein Unterschied** (Code 0).
- `ueberlauf.mjs --selftest`: in Ordnung (Code 0). `BREITEN=320`: **0 Treffer (davon 0 Überlappung), 0
  Konsolenfehler, EXIT 0**; `BREITEN=420`: **0 Treffer (davon 0 Überlappung), 0 Konsolenfehler, EXIT 0** (beide
  nebeneinander, Start 08:22, beide vor 08:39 fertig; nur Chromium).
- `vorschlag.mjs` Chromium, WebKit, Firefox × 320/420 und je Motor Lehrkraft-Seite (320–414 px: `scrollWidth` = Fenster)
  und Dialoge (4 × 2, davon rollen 3): **0 Abweichungen, Code 0**.
- Live: `main` 1d9a3c3..15bfab7 als Fast-Forward (Urlaubs-Lauf 15.12.2026, 08:46 KL), Pages-Lauf 15bfab7 success, live `sw.js` = `notenheld-v0.2.0-27`.
