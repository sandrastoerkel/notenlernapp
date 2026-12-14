# Lauf 2026-12-14 18:20 – 19:30 KL – Welle 15 E: Prüfung der ganzen Welle, live

Koordinator Opus; Prüfung Fable (unabhängig, drei Perspektiven); Doku Opus-Agent. Zweig `welle-15e`, Basis 85cd496.

## Commits (gepusht)
- cb2bcce PLAN „Geprüft Welle 15 E gesamt“, Risiko 6 berichtigt (Fable C1)
- 428e05c README: C4 „zurückholen“, Hinweis alter Cache (C1), 15 E live
- 025bed1 CLAUDE „Stand“ (nur Stand, keine Regel)
- 879b054 HANDOFF „Stand“
- 48ff3b2 LESSONS Rückblick „Welle 15 E live“
- 1d9a3c3 Zahlen 420 px / vorschlag.mjs / Testdateien einzeln, Verweis auf den Prüfbericht
- `main` cd64699..1d9a3c3 (Fast-Forward). Pages-Lauf 49275638867 success; live `sw.js` = `notenheld-v0.2.0-26` (curl).

## Tests (echte Läufe in diesem Lauf)
- `npm test` 1268/1268 (auf 1d9a3c3; Fable vorher auf 85cd496 ebenso).
- 49 Testdateien einzeln mit `timeout 600`: 0 rot (auf 48ff3b2; danach nur Doku).
- `vergleich.mjs cd64699` (Fable): 592 Runden, 25218 Zustände, kein Unterschied.
- `ueberlauf.mjs --selftest` in Ordnung; `BREITEN=320` 0 Treffer / 0 Überlappung / 0 Konsolenfehler, Exit 0; `BREITEN=420` ebenso (nacheinander, Chromium; das Skript kennt nur Chromium). Kein Abbruch.
- `vorschlag.mjs`: Chromium, WebKit, Firefox × 320/420: 0 Abweichungen (WebKit/Firefox nach `playwright install webkit firefox`).
- `mebis.mjs`, `pruefung.mjs` nicht wiederholt: seit AP 4 keine App-Datei geändert (nur Doku); Zahlen aus AP 4 (3 × 105/0, 1254 Bilder).

## Prüfung Fable
Push-bereit A0 B0 C7; 49 Mutationen, 47 rot (M41 fast gleichwertig → C6, M51 gleichwertig). Bericht `2026-12-14_Pruefung_Fable_Welle15E_gesamt.md`. C1–C3, C7 und die Textliste auf NACHPRUEFUNG.

## Sonst
- Zweige `welle-15g`, `welle-16`, `welle-15e` sind in `main` enthalten; Löschen nicht versucht (zuletzt API 403) [OFFEN].
- Rückblick: gut – Fable-Prüfung lief parallel zu den Browser-Läufen; Zeitfresser – Fable 43 min, ueberlauf 2 × ~17 min nacheinander; Fehler aus der Prüfung – 7 C, kein A/B.
