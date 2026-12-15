# Lauf 2026-12-16 00:20 – 2026-12-16 00:49 KL – Welle Kadenz AP 2 „Rechenkern“

Zweig `welle-kadenz` ab f9b787e (Basis `main` e933afe). Koordinator Opus, Bau Opus-Agent, Prüfung Opus ersatzweise (Fable im Limit bis 18.12. 20:00 KL – Aufruf endete sofort mit „rate_limit“, HTTP 429).

## Commits (gepusht)
- d53b836 Rechenkern `src/packs/kadenz-kern.js` (`akkordSymbol`, `vorrat`, `kadenzVon`, `symbolKnoepfe`, `stufenKnoepfe`, `statOf`, `alleStatKeys`, `KADENZ_MIT_VZ`, `ART`/`SCHRITTE`, zusätzlich `KADENZ_STUFEN`) mit Tests; je eine Zeile in `sw.js` und `src/mebis-paket.js` (`CACHE` unverändert)
- 3339e96 Tests aus den Gegenproben (M6, M19)
- 4fc6a89 PLAN „Umgesetzt AP 2“, ARCHITEKTUR
- 194b233 Prüfung B1, C1, C2 behoben (Oktave des Grundtons in Stufe 5–6 geprüft; Fall ohne Vorzeichnung geprüft; Vorräte eingefroren)
- 9f003d7 PLAN „Geprüft AP 2“

## Läufe (aus diesem Lauf)
- `npm test`: 1308 Tests, 1308 grün (vorher 1289), 50 Dateien (1 neu)
- jede Testdatei einzeln mit `timeout 120`: 50 Dateien, 0 rot
- `node docs/screens/vergleich.mjs e933afe`: 592 Runden, 25218 Zustände, 0 Unterschiede
- Kein vorhandener Test geändert (`git diff f9b787e..HEAD -- test/`: nur neue Datei)
- Gegenproben Bau: 25 Veränderungen, 24 rot; grün nur M6 (gleichwertig, Vorrat unverändert)
- `ueberlauf.mjs` nicht gelaufen: AP 2 ändert nichts Sichtbares (Modul wird erst ab AP 4/5 benutzt)

## Prüfung (Opus ersatzweise): bestanden mit Hinweisen, A0 B1 C2
18 eigene Gegenproben in einer Kopie, 15 rot, 2 gleichwertig grün, 1 echte Lücke (B1: Oktave von `root` in Stufe 5–6) → Test ergänzt, jetzt rot. C1 (Kommentar/Fall ohne Vorzeichnung) und C2 (Vorräte veränderbar) behoben.
C1 aus AP 1 nachgeprüft: `symbolSvg` ohne `keySig` mit den echten Vorräten der Stufen 1–6 (vz 2–7) Zeichen für Zeichen gleich; ein Test hält das fest.

## Ohne Sandra entschieden (nur Formfragen, kein Text)
`kadenzVon` liefert `{ chords, syms }`; Knöpfe als Array (`cols: 2` setzt AP 5); `KADENZ_STUFEN` = [1, 4, 5, 1] exportiert; Reihenfolge der Vorräte fest; `vorrat`/`statOf` nehmen nur Zahlen 1–8.

## Offen
- Fable prüft AP 2 nach (mit Plan, AP 1)
- Keine neuen [OFFEN]-Punkte; PLAN §15 unverändert
