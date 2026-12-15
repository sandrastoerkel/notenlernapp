# Lauf 2026-12-15 20:20 – 21:00 KL – Welle Kadenz AP 1 „Klang nacheinander und Notenzeile mit mehreren Akkorden“

Zweig `welle-kadenz` ab 5b08dd1 (Basis `main` e933afe). Koordinator Opus, Bau Opus-Agent, Prüfung Opus ersatzweise (Fable im Limit bis 18.12. 20:00 KL – Aufruf mit Fable endete sofort mit „rate_limit“, HTTP 429).

## Commits (gepusht)
- ac82c57 Engine: `playChordsOf(q)`, `CHORDS_GAP` 1000 ms, `CHORDS_DUR` 0,9 s, Zweig in `hearEvents` (nur nach der Antwort, vor `q.play`/`playTogether`), Bedingung der Planung; 9 Tests
- 0873166 Notensatz: `chordRowSvg`, `barSvg`, `KADENZ_X` [180, 236, 292, 348], `KADENZ_STEP` 56, `KADENZ_W` 394; 6 Tests
- 812f126 PLAN „Umgesetzt AP 1“, ARCHITEKTUR
- 39c22ec Prüfung B1, C1, C2 behoben (Test „{ notes: [] } ist eine Lücke wie null“, immer wahre Bedingung entfernt)
- f9b787e PLAN „Geprüft AP 1“

## Läufe (aus diesem Lauf)
- `npm test`: 1289 Tests, 1289 grün (vorher 1273; +9 Engine, +7 Notensatz), 49 Dateien
- jede Testdatei einzeln mit `timeout 120`: 49 Dateien, 0 rot
- `node docs/screens/vergleich.mjs e933afe`: 592 Runden, 25218 Zustände, 0 Unterschiede
- Kein vorhandener Test geändert (Diff der Tests hängt nur an)
- `ueberlauf.mjs` nicht gelaufen: AP 1 ändert nichts Sichtbares (`chordRowSvg` wird erst ab AP 4/5 benutzt)

## Messung (einmaliges Skript, Chromium, 4-fach, 90 Kadenz-Zeilen bei vz 7, 418 s)
Kleinste Abstände: Vorzeichnung ↔ Kopf 17,77 (Cis-Dur, Bass); Symbol ↔ Symbol 27,76 (Des-Dur, Ges ↔ As); Symbol ↔ Taktstrich 21,69; Kopf ↔ Taktstrich 16,42; 0 Pixel außerhalb der viewBox. Symbole der Stufen 1–6: mindestens 7,12 („Hm“). Konstanten bleiben bei den Startwerten. Das Skript lag nur im Scratch-Ordner (nicht aufbewahrt).

## Prüfung (Opus ersatzweise): bestanden mit Hinweisen, A0 B1 C3
23 Gegenproben am echten Quelltext in einer Kopie, 21 rot. M23 (`{ notes: [] }` an `chordSvg`) → neuer Test (B1, behoben, Gegenprobe rot). M13 (`symbolSvg` ohne `keySig`) gleichwertig in allen 90 Zeilen (C1, im PLAN vermerkt; AP 2 prüft mit den Vorräten der Stufen 1–6 nach). C2 behoben. C3 ohne Änderung.

## Offen
- [OFFEN Hörprobe] `CHORDS_GAP`/`CHORDS_DUR` sind Startwerte
- `.kd-luecke` hat noch kein CSS; AP 4 muss die Schrift der Symbole (Outfit 700, 16 px) nehmen oder neu messen
- Fable prüft AP 1 nach
