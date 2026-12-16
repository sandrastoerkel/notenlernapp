# Lauf Welle Kadenz AP 7a „Skripte, Cache, Doku“ (Duet-Kanal, Paket 7 von 8)

Zeit: 2026-12-17 00:46 – 01:22 KL (16:46 – 17:22 UTC, 16.12.). Zweig `welle-kadenz` bab86cd → b49b71d, gepusht. `main` unverändert e933afe (live, Cache -27).

## Gebaut (Opus-Bauagent)
- eb21a14: `ueberlauf.mjs` (Kadenz 1–8 bei vz 2 und 7 aus `KADENZ_MIT_VZ`, Aufgabe gegen `kadenz-kern.vorrat`, Lerntafel „Kadenz“ vz 7 beide Schlüssel gegen `learnCardsHtml`, `START_CARDS`/`FIRST_SCREEN` mit Kadenz, Jahrgang 5/7/9, „Schwache Stellen“ 59 statKeys), `pruefung.mjs` (Szene „kadenz“ vz 2/4/7, Ziel `/tmp/notenheld-pruefung-wkadenz/`), `vorschlag.mjs` (41 Häkchen = `STOFF_IDS`), `test/screens.test.js`.
- 0f59776: `sw.js` CACHE `notenheld-v0.2.0-28`, Test „-28“.
- 8d64e51 README, KONZEPT, ARCHITEKTUR; 5db05ed Tests aus Gegenproben; b5dd4ef PLAN „Umgesetzt AP 7a“; a65cdbb HANDOFF „Stand (16.12.2026)“.
- `screenshots.mjs` unverändert (nimmt Reiter und Pakete aus dem Code); README-Bilder neu in AP 7b.
- Keine neuen App-Texte.

## Geänderte Erwartungen
- `START_CARDS`/`FIRST_SCREEN` verlangen zusätzlich Kadenz 1–8 (strenger). Ziel von `pruefung.mjs` `-w15e` → `-wkadenz`. Bedingung `KD_VZ` in `ueberlauf.mjs` strenger (C2).

## Läufe (ohne Browser)
- `npm test` 1382/1382 (vorher 1376: +5 screens, +1 sw); 53 Dateien einzeln mit `timeout 120` 0 rot.
- `vergleich.mjs e933afe`: 592 verglichen, 8 Unterschiede nur Dreiklänge 13 `helps`; nur im neuen Stand kadenz-1 … -8.
- `node --check` der drei Skripte ok. Prüfer: mit Ersatz-Playwright laufen `ueberlauf.mjs`/`pruefung.mjs` durch alle Startprüfungen bis zum Browserstart.

## Prüfung (Opus ersatzweise, Fable im Limit bis 18.12., prüft nach): A0 B3 C5
- B1 zweite Aufgabenprüfung in `pruefung.mjs` konnte die erste wiederholen; B2 Breitenmessung in `vorschlag.mjs` ohne aufgeklappte Pakete möglich; B3 gleicher Bildname für beide Schlüssel möglich → alles als Test festgehalten, B2 zusätzlich Fehler im Skript, Doppelname meldet `shot` schon seit Welle 16 (jetzt im Test).
- C1 drei weitere Stellen als Test; C2 gleiche Abbruchbedingung wie `pruefung.mjs`; C4 Untertitel der Kadenz-Stufen wird auf der Startseite geprüft; C3 Ausnahme README-Bilder in AP 7b im PLAN; C5 `CLAUDE.md` „Stand“ → nach dem Live-Gang der Welle.
- Nacharbeit 9dadde1, b49b71d. Gegenproben: Bau 29/29 rot, Prüfer 4/10 rot → nach Nacharbeit 10/10 rot.

## [OFFEN] Browser (für AP 7b; im Duet-Kanal keine Test-Browser)
Erst `python3 -m http.server 8080`, dann:
1. `node docs/screens/ueberlauf.mjs --selftest`
2. `BREITEN=320 node docs/screens/ueberlauf.mjs` und `BREITEN=420 …` (im Hintergrund, je mindestens 30 Minuten; Laufzeit mit Kadenz nicht gemessen). `FIRST_SCREEN` verlangt neu Kadenz-Startkarten 1–8 im ersten Bildschirm (320 × 640) – nie gemessen; ein Treffer dort ist ein Befund zu den Startkarten.
3. `node docs/screens/vorschlag.mjs` und `node docs/screens/mebis.mjs` in Chromium, WebKit, Firefox
4. `node docs/screens/pruefung.mjs`, Bilder ansehen (Kadenz-Zeile Ces-/Cis-Dur 320 px beide Schlüssel hell/dunkel, Lerntafel 2 vz 7, Startkarten 1–8 mit/ohne Empfehlung)
5. `node docs/screens/screenshots.mjs` (README-Bilder neu, ansehen, committen)
6. dazu die Listen aus AP 3, 4, 5, 6
