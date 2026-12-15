# Lauf 2026-12-15 08:20 – 08:46 KL – Welle 15 H live

Zweig `welle-15h-css` (ab `main` 1d9a3c3). Prüfung lag vor: Opus ersatzweise push-bereit A0 B0 C5 (Fable im Limit bis 18.12. 20:00 KL, prüft nach).

## Commits (Opus-Bau, Koordinator)
- 7ce6d47 Doku zum Push – „Stand“ in CLAUDE.md, README (neuer Punkt 15 H), HANDOFF auf 15 H / Cache -27 (Prüfer-C5)
- 15bfab7 PLAN „Läufe vor dem Push“, Rückblick in LESSONS
- e933afe PLAN – Live-Zeile (Hash, Pages-Lauf, live sw.js)

## Läufe (auf 7ce6d47 bzw. 15bfab7)
- `npm test` 1273/1273, 0 rot (Bau; Koordinator auf 15bfab7 und e933afe erneut 1273/0)
- 49 Testdateien einzeln mit `timeout 600`: 0 rot
- `vergleich.mjs 1d9a3c3`: 592 Runden, 25218 Zustände, kein Unterschied
- `ueberlauf.mjs --selftest` Code 0; `BREITEN=320` und `BREITEN=420` (Chromium): je 0 Treffer, 0 Überlappung, 0 Konsolenfehler; beide parallel, ca. 17 Minuten
- `vorschlag.mjs` Chromium, WebKit, Firefox × 320/420: 0 Abweichungen; Lehrkraft-Seite 320–414 px je Motor = Fensterbreite; Dialogknöpfe geprüft
- WebKit/Firefox ließen sich im Container installieren

## Push
- `welle-15h-css` 10054b4..e933afe
- `main` 1d9a3c3..15bfab7 (Fast-Forward), danach 15bfab7..e933afe (nur Doku, Fast-Forward)
- GitHub-Pages-Lauf 15bfab7: success; live `sw.js` = `notenheld-v0.2.0-27`

## Rückblick
- Gut: Prüfung lag vor, nur Doku + Läufe nötig; beide ueberlauf-Breiten parallel
- Zeitfresser: Browser-Läufe (~20 min)
- Fehler aus der Prüfung: A0 B0 C5 (C5 hier erledigt)
- Hinweis Bau-Agent: „Geprüft Welle 15 H“ und „Läufe vor dem Push“ stehen am Ende von `docs/PLAN.md`, nicht direkt unter „Welle 15 H“ – kleine Doku-Ordnung, [OFFEN]

## [OFFEN]
- Fable-Nachprüfung 15 H (ab 18.12. 20:00 KL)
- `ueberlauf.mjs` nur Chromium; echtes Safari/iPhone
- Zweig `welle-15h-css` ist jetzt vollständig in `main` (Löschen erlaubt; frühere Löschversuche: API 403)
