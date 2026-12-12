# Lauf 2026-12-13 06:20 – 07:10 KL – Welle 16: Prüfung der ganzen Welle, live

Koordinator Opus; Nacharbeit C1–C3, C5 Opus-Agent; Prüfung Fable (unabhängig, drei Perspektiven). Zweig `welle-16`, Basis 15cb281.

## Commits (gepusht)
- cb9eba5 C1: `vergleich.mjs --umbenannt` endet bei einer Stufe nur auf einer Seite mit Code 1 (+ Test)
- 00fd8ab C2/C3: Regel der Skripte geschärft (Deklarationen `TL_MORE`, `TL_NEEDY`, `TS_1`–`TS_3`; zusammengesetzte IDs)
- 385aee6 C5: Kommentar `ueberlauf.mjs:464`; PLAN „Behoben C1–C3, C5 aus AP 3“
- cd64699 PLAN „Geprüft Welle 16“, Stand live in CLAUDE/README/HANDOFF (C4), Rückblick LESSONS
- `main` ce18ffd..cd64699 (Fast-Forward). Pages-Lauf 49038171390 success; live `sw.js` = `notenheld-v0.2.0-25` (curl).

## Tests (Koordinator, 385aee6; cd64699 nur Doku, `npm test` dort erneut 1210/0)
- `npm test` 1210/1210; 49 Testdateien einzeln mit `timeout 600` 0 rot. Keine Erwartung geändert, nur neue Prüfungen.
- `vergleich.mjs ce18ffd` 568 Runden / 80 Unterschiede (Tonleitern, erwartet); `--umbenannt` 592 / 0 / Code 0.
- `ueberlauf.mjs --selftest` ok; 320 px und 420 px (parallel, Chromium) je 0 Treffer / 0 Überlappung / 0 Konsolenfehler, Exit 0. Das Skript kennt nur Chromium.
- `mebis.mjs`: Chromium 103/0; WebKit und Firefox erst nach `npx playwright install webkit firefox` (im Container fehlten sie), dann je 103/0.
- Gegenproben Bau: C1 4/4 rot (Test) + Laufzeit 2/2 Code 1; C2/C3 16/16 rot.

## Prüfung Fable
Push-bereit A0 B0 C5; 36 Veränderungen am Quelltext (Kopie), alle rot; Rundweg Sicherung alt → neu 0 Abweichungen. Alle Entwurfstexte gut. C1 Empfehlung nach Intervalle 4 ohne „mit Hilfen“, C3 alte Lehrkraft-Links lesen neue Nummern (beide auf NACHPRUEFUNG), C4 erledigt, C5 Titel „Fehler finden“ (Intervalle 10, vor Welle 16) für Sandra.

## Sonst
- [OFFEN] Zweig `welle-15g` löschen (in `main` enthalten): `git push origin --delete welle-15g` → „Everything up-to-date“, Zweig besteht weiter; `gh api -X DELETE …/git/refs/heads/welle-15g` → „Write access to this GitHub API path is not permitted through this proxy. (HTTP 403)“.
- Rückblick: gut – Prüfung je AP + Gesamtprüfung mit 36 Mutationen; Zeitfresser – WebKit/Firefox neu installieren, ueberlauf 2 × ~15 min; Fehler aus der Prüfung – 5 C.
