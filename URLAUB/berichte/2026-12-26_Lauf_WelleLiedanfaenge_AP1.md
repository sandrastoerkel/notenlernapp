# Lauf 2026-12-26 08:20 – 08:47 KL – Welle „Liedanfänge“ AP 1 „Daten und Quellen-Doku“

Cloud, Opus koordiniert. Zweig `welle-liedanfaenge` (ab 3137ad6), gepusht bis e76638e. Kein Push auf `main`.

## Bau (Opus)
- 9660b62: neu `src/lieder.js` (PLATZ_ID, PLAETZE, LIEDER, liederVon, erstesLied, platzVon, paarVon, toeneAb, LIED_MAX 60, LIED_JE_PLATZ 3; liest nur `music.js`, keine Schreibfunktion), `docs/LIEDANFAENGE.md` (36 Einträge, 17 Plätze, 35 Lieder; Reserve 11; nicht aufgenommen 6 + 4; 7 leere Plätze), `test/lieder.test.js` (23 Tests); je eine Zeile `./src/lieder.js` in `sw.js` und `src/mebis-paket.js` (CACHE unverändert -29); ARCHITEKTUR, PLAN „Umgesetzt AP 1“.
- Abgleich: alle 36 Zeilen per Skript gegen `URLAUB/unterlagen/2026-12-10_Liedanfaenge-Intervalle.md` (Titel, Text, Töne, oldid) – 36/36 gleich; Intervall jedes Tonpaars mit `music.js` nachgerechnet – 36/36 passen zum Platz.
- Abweichungen (dokumentiert, von Fable angenommen): PLAETZE trägt zusätzlich `stufen`/`qualitaet`; `platzVon` liefert den Platz oder `null`; „Ode an die Freude“ ohne den Zusatz, der in der Liste unter den geschützten Titeln steht; Nr. 29 ohne Klammerzusatz (T13).
- Gegenproben Bauer: 33, alle rot (eine Lücke → Test „Abschrift der Liste“).

## Prüfung Fable (gegen 9660b62): A0 B1 C6
- Daten unabhängig nachgerechnet (eigenes Skript ohne `music.js`): alle 36 richtig, kein geschützter Titel, Wortliste sauber.
- B1: Tests banden Host des Permalinks, Vermerk, Reserve- und Nicht-aufgenommen-Tabellen nicht an die Liste (Gegenproben M1–M4, M8 grün). C1 Spalte „Gemeinfrei“ ungebunden (M5), C3 Satz „= 56 Lieder“ ungebunden (M7), C4 PLAN Abschnitt 6 nennt stufen/qualitaet nicht, C5 Tabellenkopf, C2/C6 Hinweise für AP 3–5 bzw. AP 2.
- 905df7b (Opus): B1, C1, C3–C5 behoben (Abschriften LISTE mit Permalink, Stelle und Gemeinfrei; LISTE_RESERVE, LISTE_NICHT; Zahlen-Test der Doku-Sätze). M1–M5, M7, M8 jetzt rot; 5 weitere eigene Gegenproben rot. Zwei Zellen „Gemeinfrei“ (Nr. 8, 10) auf den Wortlaut der Liste zurückgesetzt.
- e76638e (Koordinator): Wortlaut C2/C6 im PLAN nachgetragen.
- Nachprüfung der Korrektur 905df7b durch Fable: nicht gelaufen (Gegenproben vom Bauer, Testlauf vom Koordinator) → [OFFEN], vor AP 2 kurz nachprüfen lassen.

## Zahlen (dieser Lauf)
- `npm test`: 1535/0 (9660b62, Bauer und Fable gemessen) → 1537/0 (905df7b, Bauer).
- Jede Testdatei einzeln mit `timeout 120`: 58/58 grün (9660b62); `test/lieder.test.js` 25/0 (e76638e, Koordinator).
- `node docs/screens/vergleich.mjs 684f0bf`: „720 Runden verglichen …: kein Unterschied“ (9660b62 und 905df7b).
- Geänderte Erwartungen in vorhandenen Tests: keine. Browser-Lauf: nicht nötig (keine Oberfläche geändert). Neue App-Texte: keine.
