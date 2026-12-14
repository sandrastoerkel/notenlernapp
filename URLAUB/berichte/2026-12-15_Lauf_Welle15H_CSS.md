# Lauf 2026-12-15 02:20 – 03:10 KL – Welle 15 H „CSS-Paket WebKit-Breite Seite Für Lehrkräfte“ (+ Fable-C2)

Zweig `welle-15h-css` ab `main` 1d9a3c3, gepusht (10054b4). Nicht live.

## Bau (Opus)
- 51f90c6 Plan „Welle 15 H“ in `docs/PLAN.md`
- adbd754 CSS (`css/style.css`), Cache `notenheld-v0.2.0-27`, `test/css.test.js` (2 Tests), `test/sw.test.js` („mindestens -27“), README/ARCHITEKTUR (dabei C9 aus 15 E AP 4: 17/18 Minuten)
- 26aa56a `docs/screens/vorschlag.mjs` (Seitenbreite je Motor bei 320/360/375/390/414 px; Probe-Dialoge bei 320 × 568 und 320 × 640), `spiel.mjs` (`DIALOG_KNOEPFE`, `dialogKnoepfeDiff`), 2 Tests in `test/screens.test.js`
- f28b155 PLAN „Umgesetzt“, HANDOFF „Stand“
- 10054b4 PLAN „Geprüft Welle 15 H“, Berichtigungen C2–C4 (Koordinator)

Ursache C8: WebKit gibt die einzeilige Breite der längsten Option eines `select` in der Grid-Zeile als Überlauf an die Zeile weiter (Zeilen 381/335/369/310 px, Seite 414 px; mit längster Auswahl 446 px). Behebung `.dran-row select { width: 100%; contain: paint; }`. C2: `.klasse-dialog .klasse-actions` sticky (`bottom: -20px`, Ränder/Polster gleichen aus, `background: var(--surface)`); ohne Rollen unverändert.

Geänderte Test-Erwartungen: keine vorhandene; `vorschlag.mjs` wertet eine zu breite Lehrkraft-Seite jetzt als Abweichung statt als Hinweis (schärfer).

## Zahlen (Läufe dieses Laufs)
- `npm test` 1273/1273, 0 rot (Bau; Prüfer; Koordinator nach 10054b4)
- 49 Testdateien einzeln mit `timeout 600`: 0 rot
- `vergleich.mjs 1d9a3c3`: 592 Runden, 25218 Zustände, kein Unterschied
- `ueberlauf.mjs --selftest` Code 0; `BREITEN=320` und `BREITEN=420`: je 0 Treffer, 0 Überlappung, 0 Konsolenfehler (nur Chromium – das Skript startet nur Chromium; WebKit/Firefox über `vorschlag.mjs`)
- `vorschlag.mjs` Chromium, WebKit, Firefox × 320/420: 0 Abweichungen
- Gegenproben Bau M1–M5: M1–M3 im Browser rot (25/10/15), M4/M5 nur `test/css.test.js` rot

## Prüfung
Fable im Limit (HTTP 429, bis 18.12. 20:00 KL) → frischer Opus-Agent: **push-bereit, A0 B0 C5**. Eigene Gegenproben MA, MB, MB', MC, MD: 5/5 rot. C1 (kein Hinweis auf weiteren Text unter der Knopfzeile) → Nachprüfung; C2–C4 Doku berichtigt; C5 beim Push „Stand“ auf -27.

## [OFFEN]
- `ueberlauf.mjs` in WebKit und Firefox (Skript kann nur Chromium)
- echtes Safari/iPhone
- Fable-Nachprüfung (ab 18.12.)
