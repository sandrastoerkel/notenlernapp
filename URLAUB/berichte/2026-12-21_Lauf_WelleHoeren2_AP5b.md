# Lauf 2026-12-21 10:20 – 11:00 KL – Welle „Hören 2“ AP 5b „Für Lehrkräfte“ und Zusagen Z8, Z9, Z12

Cloud, Opus koordiniert; Bau: Opus-Agent; Prüfung: Fable.

## Gebaut (Zweig `welle-hoeren2`, gepusht)
- d84cc84 – `index.html` `#tVzNote` dritter Satz „Ebenso für die Stufen 5 bis 8 von „Hören 2“.“ (T55 aus dem Plan); Kommentar `src/views/lehrkraft.js` (auch zweiter Kommentarsatz an Z11 angepasst, nur Kommentar); geänderte Erwartung `test/views/lehrkraft.test.js:269-279` (markiert, Grund F16); neue Tests Z8 (`sicherung.test.js`, `sicherung-faelle.js` `gespieltHoeren2`), Z12 (2 in `lehrkraft.test.js`), Z9 (3 in `hoeren-jahrgang.test.js`, davon einer zu AP 5a C1 als „Stand Plan, [OFFEN Sandra]“), `klasse.test.js` (Jahrgang 6: `klang-1` … `-4`)
- 2b79f71 – C1-Test prüft auch den gespeicherten Stand ohne `dran.klang` (Gegenprobe M16 war vorher grün)
- 4d9eeb1 – PLAN „Umgesetzt AP 5b“
- bed881b, 4323cec – Fable C1 (C1-Test über alle Jahrgänge × Zweige), C2 (`haengtVonVzAb` für vz 2 … 7), C4 Testtitel; PLAN „Geprüft AP 5b“

## Tests
- `npm test` 1503/1503 (1496 + 7 neue); 57 Testdateien einzeln mit `timeout 120`: 0 rot (nach Bau und nach Korrektur)
- `vergleich.mjs 94c6d11`: 656 Runden verglichen, kein Unterschied; „nur im neuen Stand: klang-1 … klang-8“ (Bau und Fable; die Korrektur änderte nur Tests)
- Gegenproben Bau 16/16 rot (M16 erst nach 2b79f71); Fable 14/14 rot (R13/R14 nur durch ältere Tests → C1/C2); nach Korrektur 5/5 rot, M17/M18 jetzt im gemeinten Test
- Browser-Läufe: laut Plan AP 6b

## Fable: A0 B0 C4
- C1 C1-Test nur Jahrgang 6/7 → behoben
- C2 Z12 nur vz 2 gegen 7 → behoben
- C3 zwei „Ebenso …“ hintereinander → FRAGEN (Sandra), NACHPRUEFUNG
- C4 veraltete Kommentare `src/klasse.js`, `src/store.js` → AP 6a; Testtitel → behoben
