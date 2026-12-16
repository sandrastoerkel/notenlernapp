# Lauf 2026-12-16 23:06 – 2026-12-17 00:05 KL (Duet-Kanal, Paket 5 von 8) – Welle Kadenz AP 5 „Stufen“

Opus koordiniert, Opus-Bauagent, unabhängiger Opus-Prüfer (Fable im Limit bis 18.12., prüft nach).

## Gebaut (Zweig `welle-kadenz`, 81248a6..4f08796, gepusht)
- 69a3200 Paket `src/packs/kadenz.js` (8 Stufen, noch nicht in `PACKS`), je eine Zeile `sw.js`/`src/mebis-paket.js` (`CACHE` unverändert), neu `test/packs/kadenz.test.js`
- a7bad5b Vorführung 5 setzt den Dreiklang auf den eingekreisten Tonleiterton (C1 aus AP 4; 26 von 180 bei vz 7 bleiben eine Oktave tiefer, sonst Stoß ans Symbol), Test angepasst (markiert „geändert (Welle Kadenz, AP 5)“)
- f600c5d PLAN „Umgesetzt AP 5“, ARCHITEKTUR
- Nacharbeit nach Prüfung: 834a8e1 (C4 Wortlaut 5/6, Kommentar C1), 5843061 (Tests B1 Startkarte ohne Lösung, B2 Verteilung der 15 Paare, B3 gewichtete Auswahl), 4f08796 (PLAN „Geprüft AP 5“)

## Läufe (ohne Browser)
- `npm test`: 1344 → 1369 → **1371 / 1371, 0 rot** (53 Dateien; vom Koordinator auf 4f08796 nachgelaufen)
- 53 Testdateien einzeln mit `timeout 120`: 0 rot
- `vergleich.mjs e933afe`: 592 Runden, 25218 Zustände, 8 Unterschiede, alle `dreiklang-13`, nur `helps` (aus AP 3, wie Plan)
- Gegenproben Bau: 30/30 + 5/5 rot. Prüfer: 29, davon 22 rot, 6 grün (B1–B3), 1 gleichwertig; nach Nacharbeit 6/6 rot

## Prüfung (Opus ersatzweise): A0 B3 C5 → B nachgearbeitet
Bericht `berichte/2026-12-16_Pruefung_Opus_WelleKadenz_AP5.md`. Musiktheorie mit eigenem Skript nachgerechnet (22 272 Aufgaben, 0 Abweichungen). C1–C5 offen für Sandra (NACHPRUEFUNG).

## Browser-Prüfungen, die AP 5 dazu verlangt [OFFEN]
Im Duet-Kanal keine Test-Browser (Download gesperrt). Vor `main`:
- Startkarten 1–8 bei 320 × 640 mit und ohne Empfehlung (längste Hinweise 3: 114 Zeichen, 5/6: 101)
- Zeile 7/8 (Breite 394) bei 320 px, beide Schlüssel, 7 Vorzeichen: „?“ in der Lücke, vier Symbole nach der Antwort
- Stufe 3/4: Symbol über der leeren Zeile
- Stufe 5: Wechsel Namensraster (Schritt 1) → zwei Knöpfe (Schritt 2), Fokus und Tippzeile (erste Stufe mit diesem Wechsel; `showStepAnswers` noch nie im Browser gesehen)
- Stufen 6–8: sechs Knöpfe in zwei Spalten bei 320 px; Stufe 7: Knöpfe I–VII
- Klang 7/8: vier Akkorde nacheinander
- Statistik-Zeilen des Pakets bei 320 px; Vorführung 5 nach C1 (auch die tieferen Fälle); Hilfen 1/3/5/7 bei 320 und 420 px
- `ueberlauf.mjs` 320/420 nach der Einbindung (AP 6)
