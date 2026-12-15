# Notenheld – Hinweise für Claude Code

Notenlernapp für Schülerinnen und Schüler am Gymnasium (10 bis 18 Jahre).
Statische Web-App: HTML, CSS, JavaScript, keine Abhängigkeiten, kein Build.

## Zuerst lesen

1. `docs/KONZEPT.md` – Zielgruppe, Didaktik, Tonfall
2. `docs/ARCHITEKTUR.md` – verbindliche Modulstruktur und Paket-Schnittstelle
3. `docs/PLAN.md` – Arbeitspakete und Wellen mit Feinplan, Akzeptanzkriterien, „Umgesetzt“ und „Offen für Sandra“

## Stand

- Live ist `main` (Stand zeigt `git log origin/main`); zuletzt Welle 15 H „CSS-Paket Für Lehrkräfte in WebKit und Dialog bei 320 px“ (Cache `notenheld-v0.2.0-27`, 15.12.2026). Pakete: Noten lesen, Notenwerte und Pausen, Ganz- und Halbtonschritte, Intervalle, Tonleitern, Dreiklänge, Hören.
- Was jede Welle gebaut hat und warum: `docs/PLAN.md` (je Welle „Umgesetzt“, „Geprüft“, Entscheidungen). Module, Spielstand-Felder (mit Lese- und Schreibfunktion), Engine-Felder und Umstellungen alter Stände (`migrate*`, Marker in `migrated`): `docs/ARCHITEKTUR.md`.
- Spielstand in `localStorage` „notenheld.v2“ (Übernahme aus `notenheld.v1` automatisch); Sicherung als Datei über `src/sicherung.js`.
- Live: Korrektur iPhone (`main` f7f8060, Cache `notenheld-v0.2.0-22`, 10.12.2026; PLAN „Korrektur iPhone“): Fähnchen als Bravura-Pfad (WebKit zeigte die Kombinierzeichen nicht), Ton nach App-Wechsel wecken, Merkwort nicht in der Beschriftung der Notenzeile, „Theorie lernen“, Grundschlag lauter, Achtel-Brücke. Browser-Prüfung in Chromium, WebKit und Gecko (`docs/screens/motoren-glyphen.mjs`, `docs/screens/mebis.mjs`).
- Live: Welle 15 F mebis-Lernpaket (`main` ae17ffc, Cache `notenheld-v0.2.0-23`; neue Module `src/zip.js`, `src/scorm.js`, `src/mebis-paket.js`); der Kollegentest im echten mebis kommt ganz am Ende der Entwicklung. **Schreibt Sandra „weiter“: zuerst `HANDOFF.md` lesen und danach handeln.** Reihenfolge (PLAN „Entscheidungen Sandra 10.12.2026“): Welle 16 „Ganz- und Halbtonschritte“, 15 E, Kadenz, Hören 2. Offen: Test mit einem Kind, Android-Hörprobe, Kollegentest in mebis am Ende.
- Live: Welle 15 G Reiter „Sichern“ (`main` ce18ffd, Cache `notenheld-v0.2.0-24`; Push im Urlaubs-Lauf am 12.12.2026, 00:25 Uhr Kuala Lumpur, Pages-Lauf erfolgreich, live `sw.js` = -24; neues Modul `src/views/sichern.js`; Prüfung A0 B0 C8, PLAN „Geprüft 15 G“): sechster Reiter „Sichern“ mit der Karte „Fortschritt sichern“ (aus der Statistik), nach der punktierten Achtel kein „Zwei Achtel füllen einen Schlag.“; dazu Nachtrag (Satz zur Bewertungsspalte auf „Für Lehrkräfte“, Entwurf; C1 `scorm.js`: nur „true“ oder „false“ mit 103 zählt als gestartet, Test geschärft).
- Live: Welle 16 „Ganz- und Halbtonschritte vor Intervalle 3“ auf Zweig `welle-16` ab `main` ce18ffd (Cache `notenheld-v0.2.0-25`; PLAN „Welle 16“, „Umgesetzt AP 1–3“): eigenes Paket `schritte` („Ganz- und Halbtonschritte“, kurz „Tonschritte“, 3 Stufen = bisher Tonleitern 1–3) vor „Intervalle“, Tonleitern 10 Stufen, Reiter „Tonschritte“, Umstellung `migrateSchritte` (`RENAMED_SCHRITTE`, Marker `schritte-neu`), `SICHERUNG_FORMAT` 2, Skripte über `RENAMED_SCHRITTE`, `vergleich.mjs --umbenannt`. Pakete seitdem: Noten lesen, Notenwerte und Pausen, Ganz- und Halbtonschritte, Intervalle, Tonleitern, Dreiklänge, Hören. Push im Urlaubs-Lauf am 13.12.2026 (Fast-Forward von ce18ffd), Prüfung aus drei Perspektiven A0 B0 C5 (PLAN „Geprüft Welle 16“).
- Live: Welle 15 E Lehrkraft-Link „Wiederholen nach Stoff“ (Cache `notenheld-v0.2.0-26`; Zweig `welle-15e` ab `main` cd64699, Push im Urlaubs-Lauf am 14.12.2026, Fast-Forward von cd64699; PLAN „Welle 15 E“, „Umgesetzt AP 1–4“; Prüfung Fable gesamt A0 B0 C7, PLAN „Geprüft Welle 15 E gesamt“): fünfte Link-Angabe `&stoff=…` (Vorschlag zum Wiederholen, Hex-Maske je Paket), `state.klasse.stoff` (geschrieben nur in `store.setKlasse`, gelesen über `repeat.stoffLkOf`/`klasse.stoffVon`), `SICHERUNG_FORMAT` 3, Karte „Vorschlag zum Wiederholen“ auf „Für Lehrkräfte“, auf der Auswahlkarte Zeile `#stLkInfo`, Knopf `#stLk` und Marke „Vorschlag“, Dialog über `repeat.uebernimmKlasse` mit Zusatz K6. Neues Prüfskript `docs/screens/vorschlag.mjs` (drei Motoren); `pruefung.mjs` schreibt seit 15 E nach `/tmp/notenheld-pruefung-w15e/`.
- Live: Welle 15 H kleines CSS-Paket „Für Lehrkräfte“ in WebKit und Dialog bei 320 px (Cache `notenheld-v0.2.0-27`; Zweig `welle-15h-css` ab `main` 1d9a3c3, Push im Urlaubs-Lauf am 15.12.2026, Fast-Forward von 1d9a3c3; PLAN „Welle 15 H“, „Umgesetzt“; Prüfung Opus ersatzweise A0 B0 C5, Fable prüft nach, PLAN „Geprüft Welle 15 H“): nur `css/style.css` – `.dran-row select { contain: paint }` (WebKit: Seite „Für Lehrkräfte“ bei 320–414 px nicht mehr breiter als das Fenster, AP 4 C8), Knopfzeile `.klasse-dialog .klasse-actions` bleibt unten im Dialog stehen (Fable C2); `vorschlag.mjs` prüft beides je Motor. Als Nächstes: Welle „Kadenz + Akkordsymbole“, zuerst der Plan.
- Starten nur über einen Webserver (`npm run dev`), ES-Module laden nicht über `file://`.
- Veröffentlichung über GitHub Pages (`.github/workflows/pages.yml`), Pfade immer relativ.

## Regeln

- Deutsch in UI, Kommentaren und Commit-Nachrichten; Anrede „du“.
- Deutsche Notennamen (H, B, Fis, Es), Oktaven in Helmholtz-Schreibweise (c, c', c'').
- Keine Frameworks, keine npm-Abhängigkeiten. Tests mit `node --test`.
- Keine Musiktheorie erfinden: bei Unsicherheit im Commit-Text vermerken und nachfragen.
- Farben nur über die Tokens auf `:root` (hell und dunkel).
- Vor jedem Commit: `npm test` (sobald vorhanden; dazu jede Testdatei einzeln mit `timeout`) und die App im Browser prüfen. Nach Änderungen an Aussehen oder Texten zusätzlich `node docs/screens/ueberlauf.mjs` (bei laufendem Server; findet bei 320 px und 420 px alles, was über seinen Rahmen hinausragt, Überlappungen innerhalb einer Zeile und einen doppelten Knopf „Nächste Aufgabe“; Selbsttest vorab, `--selftest` führt nur ihn aus; seit Welle 13 je Breite etwa 15 Minuten – beide Breiten getrennt als zwei Läufe `BREITEN=320` und `BREITEN=420` im Hintergrund, Zeitlimit mindestens 30 Minuten). Weitere Browser-Skripte in `docs/screens/`: `uhr40.mjs` (40 Tage mit gestellter Uhr, nach Änderungen am Wiederholen), `pruefung.mjs` (Bildschirmfotos aller Ansichten für Prüfungen nach `/tmp/notenheld-pruefung-w14/`), `screenshots.mjs` (README-Bilder); gemeinsame Bausteine in `spiel.mjs` (`want`, `renamed`, `openLevel`, `VZ_PROBE`, `LEVELS`, `PACK_OF`; ohne Browser getestet in `test/screens.test.js`; seit Welle 14 die „Hörprobe“ `hoerprobe(ctx)`: Ersatz-`AudioContext`, der vor und nach jeder Antwort genau `hearEvents` erwartet – sie prüft, *was* geplant wird, nicht, wie es klingt). Ohne Browser: `node docs/screens/vergleich.mjs <Basis-Commit>` vergleicht jede Stufe alt gegen neu (für „Verhalten unverändert“ nach Änderungen an Engine oder gemeinsamem Code). Die Spielstände dieser Skripte haben erfundene Zahlen (nur zur Darstellung).
- Zusagen an Lernende und Lehrkräfte in App-Texten und Doku (z. B. „es schließt sich nichts“, „nichts verlässt das Gerät“, „der Link enthält nur …“) nie stärker formulieren, als der Code hält. Jede solche Zusage hat einen Test, der sie über alle Zustandswechsel prüft (nicht nur über Beispielpfade); Prüfer gleichen solche Sätze ausdrücklich mit dem Code ab. (Sandra, 26.11.2026, aus LESSONS.md)
- Prüf- und Fotoskripte (`docs/screens/*.mjs`, auch einmalige Prüfskripte) leiten Stufen, Eingabearten und Startkarten aus den Listen im Code ab (`PACKS`), nie von Hand aufgezählt. Probe-Spielstände entstehen aus `fresh()` (trägt alle Marker in `migrated`); Stufen „früherer Bedeutung“ kommen über `RENAMED_*`, nicht als neu hingeschriebene ID. Das Skript prüft die Eigenschaft, wegen der es eine Stufe braucht (mit/ohne Hilfen, im Kasten, Namensraster), bricht ab, wenn sie nicht stimmt, und gibt aus, welche Stufe wirklich offen ist. (27.11.2026, von Sandra an Fable übertragen, aus LESSONS.md) Auch Probe-Spielstände werden geprüft: Das Skript rechnet vor dem Lauf mit den Funktionen der App nach, was der Stand bedeutet (was fällig ist, welche Stufen eine Runde nimmt), und vergleicht im Lauf, was die Beschreibung eines Bildes nennt, mit dem, was zu sehen ist; ein Bildname kommt nur einmal vor. (Sandra, 04.12.2026, aus LESSONS.md)
- Titel mit „Dominantseptakkord“ tragen ein weiches Trennzeichen (`Dominant\u00adseptakkord`): Texte, die einen Titel nennen, über `level.title` bilden; Titel und Texte aus der Seite nie mit hingeschriebenen Sätzen vergleichen (weiches Trennzeichen, geschützte Leerzeichen, Großschreibung per CSS).
- Notensatz der Akkorde nur über `src/chord.js` (`chordSvg`, `symbolSvg`, `placeLow`; Köpfe einer Sekunde nebeneinander über `stemUp`/`headSides`/`SECOND_SHIFT`). Markierungen an Köpfen immer über die Lage des Kopfs im Satz (`kopfX` in `dreiklang-demo.js`), nie über das x der Säule; nach jedem Eingriff in `chord.js` die Tests „Ring … sitzt auf seinem Kopf“ laufen lassen. Neue Engine-Felder seit Welle 13: `q.steps[i].svg`, `q.helpOctaves`, `q.helpFit`, `level.subtitle` als Funktion.
- Neue Engine-Felder seit Welle 14 (Hören): `level.hear`, `q.hear`, `q.hearMode` (gelesen nur über `hearOf`), `q.countIn`, `q.pulse`, `q.playMode` (gelesen nur über `playMode`), `q.steps[i].hear`/`hearMode`; Vorführungen: `frame.beats`, `countIn`, `pulse`, `planned`, `chord` (`timedFrame`, `frameMs`). Ohne diese Felder bleibt alles wie vorher (`node docs/screens/vergleich.mjs d0c2357`: 0 Unterschiede in den fünf alten Paketen). Startkarten der Hörstufen liegen knapp am ersten Bildschirm (320 × 640, Grenze 580): Nach jeder Textänderung auf einer Startkarte neu messen, mit und ohne Empfehlung.
- Der Plan legt für jedes neue Feld (Aufgabe, Link, Spielstand) die genaue Form fest, bevor gebaut wird – auch, ob es bei der Voreinstellung dasteht oder fehlt und über welche Funktion es gelesen wird; er prüft diese Form gegen die Vorgabe „vorhandene Tests bleiben unverändert“. (Sandra, 04.12.2026, aus LESSONS.md) Ein neues Feld im Spielstand kommt im selben Arbeitspaket in `STAND_FELDER` und mit seiner Form in `FELD_OK` (`src/sicherung.js`), und `SICHERUNG_FORMAT` steigt um 1 – sonst gilt jede Sicherung mit diesem Feld als „keine Sicherung“. (Sandra, 09.12.2026, aus LESSONS.md)
- Prüfer belegen „Verhalten unverändert“ mit `node docs/screens/vergleich.mjs <Basis-Commit>` und prüfen neue Tests mit einzelnen Veränderungen am echten Quelltext – in einer Kopie des Repos, nie im Arbeitsbaum. Jede Veränderung, die grün bleibt, wird zu einem Test. (Sandra, 04.12.2026, aus LESSONS.md)
- Rechner: MacBook M4. Lokaler Server: `python3 -m http.server 8080`.

## Feste Entscheidungen (Sandra, November 2026)

- Der Name „Notenheld“ bleibt. Bewusste Ausnahme von der Wortliste („Held“); in UI-Texten das Wort sonst nicht verwenden.
- Eigenes App-Icon: Violinschlüssel im Aquarell-Stil, von Sandra mit Apple Image Playground erstellt (KI-generiert), Hinweis in README und THIRD_PARTY.md.
- Keine Begleit- oder Comic-Figuren (kein Drache, kein Schaf).
- Vorzeichen-Noten (ab Stufe 11 von „Noten lesen“, seit Welle 12; vorher ab Stufe 7): Namensraster mit 21 Namen (C … H, Cis … His, Ces … B) oder tippen („fis“ und Enter). Kein ♭/♯-Schalter.
- Bassschlüssel als Bravura-Umriss: Kopf auf der F-Linie, Punkte in den Zwischenräumen darüber und darunter. Nicht zurück zur Noto-Glyphe.
- Entscheidungen vom 24.11.2026 (Welle 10, siehe PLAN):
  - Bauplan der Dur-Tonleiter als „1 1 ½ 1 1 1 ½“, in Sätzen „Ganz – Ganz – Halb – Ganz – Ganz – Ganz – Halb“ (nicht „G G H …“).
  - „Grob- und Feinbestimmung“ statt „Rahmenintervall“, überall.
  - Merksprüche wählbar (Vorschläge laut KONZEPT-gehirngerecht und eigener Spruch, Anfangsbuchstaben geprüft, im Spielstand). Bassschlüssel: Linien „Gute Hunde Dürfen Fast Alles“, Zwischenräume „Alle Clowns Essen Gern“. ♭-Tonarten „Frische Brezen Essen Asse Des Gesangs“, ohne das erste Wort die Reihenfolge der Be.
  - Zählsilbe „+“, vom Rechen-Plus optisch abgesetzt (kleiner, grau; das Rechen-Plus nur in Rechnungen mit „=“).
  - Zählzeiten unter den Noten: jeder Schlag wird gezeigt; Schläge ohne neuen Einsatz (gehaltene Schläge langer Noten, Pausen) in Klammern, je Silbe eine Klammer: Halbe auf 1 „1 (2)“, Viertelpause auf 3 „(3)“.
  - Balken je Schlag (2 + 2), auch in „2 8 8 8 8“.
  - Form der ganzen und halben Pause: „Rechteck“.
  - Jahrgang als Einstellung der Lehrkraft und „Wiederholen ist der Kern“: Welle 11.
- Entscheidungen vom 24.11.2026 (Welle 11 „Wiederholen“, siehe PLAN, Welle 11):
  1. Abstände der Wiederholung 1 · 3 · 7 · 14 · 30 Tage; Runden mit 10 Aufgaben („Wiederholen“) bzw. 6 Aufgaben („Grundlagen wiederholen“).
  2. Die Wiederholung steht auf der Startseite ganz oben (Karte „Heute“).
  3. Eine Wiederholungsrunde zählt für Tagesserie und Erfahrungspunkte wie eine normale Runde.
  4. Das Paket „Intervalle“ kommt vor „Tonleitern“ (überall: Startseite, Lernen, Statistik, Doku).
  5. Jahrgänge 5 bis 13; Zuordnung der Stufen nach dem LehrplanPLUS (Gymnasium Bayern, Musik), Tabelle in `src/klasse.js`. In der App und auf der Seite „Für Lehrkräfte“ heißt es „angelehnt an den LehrplanPLUS“, weil einiges dort nicht wörtlich steht (PLAN, Welle 11, „Offen für Sandra“ 4).
  6. Der Jahrgang wird nur über den Lehrkraft-Link gesetzt, geändert oder entfernt, nicht frei in der App.
  7. Link und QR-Code für die Klasse (QR-Code im Gerät erzeugt, ohne Abhängigkeit, ohne Netz).
  8. Mit gesetztem Jahrgang sind auch die Stufen innerhalb von „Jetzt dran“ sofort offen.
  9. Die Runde heißt „Wiederholen“; „Grundlagen wiederholen“ bleibt.
  - Leitsatz: Nichts Gelerntes wird je gesperrt; alles bleibt auf dem Gerät (`localStorage` „notenheld.v2“, kein Server, kein Konto).
- Wünsche vom 25.11.2026 (Welle 11):
  - W1 Notenwerte: Gefragt wird die Dauer der Note in Schlägen, nicht die Schläge des Takts – „Wie viele Schläge dauert diese Note? (1 Schlag = 1 Viertelnote = 2 Achtelnoten)“, überall derselbe Wortlaut (Frage, Rückmeldung, Hilfen, Vorführung „So bestimmst du die Dauer“, Lerntafel); „Schläge im 4/4-Takt“ nicht mehr verwenden. Der genaue Wortlaut ist die von Fable geprüfte Voreinstellung (PLAN, Welle 11, „Offen für Sandra“ 1); „= 2 Achtelnoten“ und nach Achteln/Sechzehnteln „Zwei Achtel füllen einen Schlag.“ / „Vier Sechzehntel füllen einen Schlag.“ (dann wartet die Runde auf „Nächste Aufgabe“): Sandra 10.12.2026.
  - W2 „Nächste Aufgabe“ steht immer nur einmal da, in allen Paketen; bei offener Vorführung bleibt der Knopf am Ende der Vorführung (Voreinstellung, PLAN, Welle 11, „Offen für Sandra“ 2).
  - W3 „Lernen“ mit Reitern je Inhalt in der Reihenfolge der Pakete, per Tastatur bedienbar (ARIA-Tabs), bei 320 px waagrecht wischbar ohne Seitenüberlauf; die Schlüsselwahl bleibt.
  - W4 Dreiklänge bis zum Dominantseptakkord: nur als Vorgabe für das spätere Paket „Dreiklänge Schritt für Schritt“ (PLAN), in Welle 11 nicht gebaut.
- Entscheidungen vom 26.11.2026 (Welle 12 „Noten lesen gehirngerecht“, siehe PLAN, Welle 12, Abschnitt 13 – alle sieben Punkte mit der Voreinstellung):
  - Vorzeichen auch im Bassschlüssel (Vorgabe für die nächsten Wellen, Punkt 2).
  1. Linien und Zwischenräume in zwei Schritten: erst die Lage (1. bis 5. Linie bzw. 1. bis 4. Zwischenraum, von unten), dann der Name über den Merkspruch.
  2. Bezugston für Noten über und unter der Zeile ist die nächste äußere Linie der Zeile (unterste bzw. oberste).
  3. „Vorzeichen im Bassschlüssel“ mit acht Noten in der Zeile: fis, cis, gis, dis · B, es, as, des.
  4. Auflösungszeichen ♮ nicht in dieser Welle (eigene spätere Stufe).
  5. Tonumfang bleibt c' bis a'' (Violinschlüssel) und E bis c' (Bassschlüssel).
  6. Karteikasten beim Update: nur das Paar Linien + Zwischenräume eines Schlüssels wandert (in Stufe 3 bzw. 8), ein einzelner Eintrag entfällt.
  7. 15 Stufen.
- Entscheidungen vom 27.11.2026 (Welle 12, nach der Prüfung, PLAN Welle 12 Abschnitt 14; von Sandra an Fable übertragen): alle sechs Punkte wie gebaut – Schritt 2 nennt das Ergebnis von Schritt 1; Merkwort in Anführungszeichen („Es“ → E) – seit 10.12.2026 (Sandra) nicht mehr in der Beschriftung der Notenzeile nach der Antwort („5. Linie → F“), nur noch in Vorführung, Hilfen und Rückmeldung nach falscher Antwort; „G (großes G)“ bleibt (einheitliche Form später mit der Erklärzeile zur Oktave); „Stufe n mit Hilfen üben“ nach schwacher Runde in allen Paketen; der Knopf darf eine nach der Umstellung noch geschlossene Stufe mit Hilfen öffnen, sie bleibt offen; Namensraster in Stufe 11 und 13 erst in Schritt 2.
- Entscheidungen vom 27.11.2026 (Welle 13 „Dreiklänge Schritt für Schritt“, siehe PLAN, Welle 13):
  1. Dominantseptakkord nur in Dur (keine Moll-Dominante).
  2. Tonarten wählt die Lehrkraft über den Link („bis n Vorzeichen“, 2 bis 7); ohne Wahl bis 4 Vorzeichen; gilt für Stufendreiklänge und Dominantseptakkord (Stufen 9 bis 16).
  3. Umkehrungen des Dominantseptakkords als eigene Stufen (15, 16); „dran“ nur im Musischen Gymnasium, für alle sichtbar unter „Darüber hinaus“.
  4. Auflösung in die Tonika und verminderte Quinte zwischen Terz und Septime: später, in den Hörstufen.
  5. Akkordsymbole mit deutschen Buchstaben: H7, B7 (D7, G7, Fis7, Es7 …).
  6. Dominantseptakkord in Jahrgang 7; in den Jahrgängen danach offen und wiederholbar („Schon dran gewesen“).
  7. Das Paket „Dreiklänge“ ersetzt „Dreiklänge und Quintenzirkel“; die Stufe „Quintenzirkel“ entfällt (geübt in „Tonleitern“, als Lerntafel bleibt der Ring), alte Spielstände werden umgestellt.
  - Offene Punkte (PLAN, Welle 13, Abschnitt 13), alle mit der Voreinstellung a): 16 Stufen; Typ: erst die beiden Terzen, dann der Name, Grundton: erst die Reihenfolge in Terzen, dann der Grundton; Umkehrungen an den Intervallen über dem tiefsten Ton; Dominantseptakkord bauen + lesen; Hauptstufen I, IV, V, Nebenstufen II, III, VI, die VII. Stufe ohne Zuordnung („verminderter Dreiklang“).
- Entscheidungen vom 04.12.2026 (Welle 14 „Hören“, siehe PLAN, Welle 14; F1–F12 jeweils die Empfehlung): 10 Stufen; eigenes Paket „Hören“; zwei Denkschritte (Rhythmus: Töne zählen → Notenbild, Intervall: Abstand → klein oder groß, Dur/Moll: untere Terz → Name); Intervalle nacheinander aufwärts; ohne Ton Knopf „Ton einschalten und starten“; Karteikasten nur mit Ton; Jahrgang 5 bis Stufe 4, ab Jahrgang 6 alle; keine Liedanfänge in dieser Welle; Vorzähler und leiser Grundschlag (auch in Notenwerte 8–10 nach der Antwort); „Anhören“ vor der Antwort nur im Paket „Hören“; beliebig oft anhören ohne Abzug; Dur und Moll nur über die Terz-Regel (kein „fröhlich/traurig“, kein „hell/dunkel“). Alle Texte des Plans freigegeben (Wortlaut „nach Messung“ darf kürzer werden). Prüfungen durch einen unabhängigen Opus-Agenten (Fable diesmal nicht).
- Entscheidungen vom 07.12.2026 (Welle 14, per Knöpfe, siehe PLAN, Welle 14):
  - Nach M1: Ohne Web Audio steht auf der Karte „Heute“ bei fälligen Hörstufen „Auf diesem Gerät kann die App keinen Ton spielen. Hörstufen werden ausgelassen.“; bei Ton aus bzw. ohne Web Audio steht die Zeile auch, wenn daneben andere Stufen fällig sind.
  - Vor AP 4: Rhythmus-Takte mit Halber oder punktierter Viertel über die Taktmitte raus (Stufe 3 und 4); in Stufe 4 Takte mit zwei Viertelpausen auf 1–2 bzw. 3–4 und Takte mit nur einem Ton raus; Rhythmus auf h' (passend zum Notenbild).
  - Nach M3: nach Mustern gebildete Texte freigegeben; Stufe 9, Schritt 1 Knöpfe „kleine Terz · große Terz“; Stufe 3 zeigt A/B/C erst in Schritt 2; die Rhythmus-Vorführung nach der Antwort zeigt die A/B/C der eben gelösten Aufgabe (Lerntafel: festes Beispiel); Hinweis der Startkarte Stufe 9 „Erst klingen Grundton und Terz, dann der ganze Dreiklang. Hör auf die untere Terz: groß → Dur, klein → Moll.“
- Abgrenzung: Ohrwurmfänger (privates Repo `ohrwurmfaenger`) ist eine eigene App mit anderem Ansatz (Klang zuerst). Code und Texte nicht vermischen.

## Arbeitsweise

- Nur auf eigenem Zweig arbeiten. Push, Tag, Deploy und Löschen nur mit Sandras ausdrücklichem Ja. Bis 26.12.2026, 24:00 Uhr Kuala Lumpur, gilt der Auftrag `URLAUB/AUFTRAG.md` auf dem Zweig `urlaub` innerhalb seiner Grenzen als dieses Ja.
- Jeder Push auf `main` geht sofort live (GitHub Pages).
- Der Plan ordnet vor parallelen Schritten jede Datei genau einem Schritt zu – auch Testdateien: Tests zu Gerüsten stehen von Anfang an in der Testdatei des späteren Besitzers, und jede Liste in einer fremden Testdatei, die ein Schritt zwingend ändert (aufgezählte Stufen, Tabellen je Stufe), steht mit Datei und Stelle in seiner Dateiliste. Der Prüfer des Schritts davor sucht danach (`grep -rn` nach den Stufen-IDs und nach Listen über `PACKS`). (Sandra, 04.12.2026, aus LESSONS.md) Dazu gehören auch Tests, die über alle `PACKS` eine Eigenschaft verlangen, und Ablauf-Tests, die Oszillatoren oder Zeitgeber zählen; der Prüfer des Schritts davor sucht danach am Anfang seiner Prüfung. (Sandra, 09.12.2026, aus LESSONS.md)
- Vor parallelen Schritten nennt der Plan, welcher Schritt sich auf Maße eines anderen verlässt (Lage der Köpfe, Höhe der Zeile, Platz über der Säule). Markierungen an Noten holen ihre Lage aus dem Notensatz, nicht aus festen Zahlen; nach dem Zusammenführen prüft ein Test jede Markierung gegen die Köpfe im SVG, und der Prüfer sieht die seltenen Säulen im Bild an. (Sandra, 04.12.2026, aus LESSONS.md)
- Jeder Eintrag in PLAN („Umgesetzt“, „Geprüft“) und LESSONS wird sofort committet, bevor lange Läufe starten; Zahlen aus späteren Läufen kommen als eigener Commit dazu. (Sandra, 04.12.2026, aus LESSONS.md)
- Status und Übergaben: `~/Documents/Sandra-Cowork/PROJECTS/notenheld/01_STATUS.md`.
