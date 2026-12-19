# Lauf Welle Kadenz – Gesamtprüfung und live (Cloud, Opus koordiniert)

Zeit: 2026-12-19 10:20 – 11:35 KL. Zweig `welle-kadenz` c5cff71 → 94c6d11, gepusht. `main` e933afe → de60fab → 94c6d11 (Fast-Forward, live, Cache -28).

## Commits
- f451c8f, bf7763e – C1–C4 aus „Geprüft Korrektur-AP“ (Namenszeile `\u00a0– `, Test über `keepTogether`/`keepStufe`, CSS-Test geschärft, ARCHITEKTUR); 1 geänderte Erwartung (`kadenz-hilfen.test.js`, C1); Gegenproben 11/11 rot
- 7b77cea, 06a6d11, a0d8291, 24aaf61, 59165de, de60fab – nach der Gesamtprüfung: C4 „‹römisch›.\u00a0Stufe“ (19 Erwartungen, nur NBSP; statKeys unverändert), C2 Lerntafel-Einleitungen wörtlich, C3 Hörprobe zählt `playChords`, B1 Doku „live seit 19.12.2026“ + Test „Doku bleibt wahr“ geschärft, C1 README-Satz Lehrkräfte, C5–C7 Doku; Gegenproben 14/14 rot
- 94c6d11 – PLAN Push/Pages/live `sw.js`, LESSONS Rückblick + Lehre

## Prüfungen
- Fable gesamt (bf7763e): **A0 B1 C9**, 48 Gegenproben, 47 rot; Musiktheorie unabhängig nachgerechnet (3072 Vorrats-Einträge, 36 000 Aufgaben, 0 Abweichungen)
- Fable Nachprüfung (de60fab): **A0 B0 C3** – push-bereit; 7 Gegenproben, 5 rot (2 grün → C1, später)

## Läufe (aus den Logs)
- `npm test` 1386/0 (f451c8f) → 1388/0 (de60fab, Bau, Fable, Koordinator 3×); einmal 1387/1 beim Koordinator, Ausgabe nicht gesichert, Test [OFFEN] (flaky, R-8-ähnlich beobachten); 94c6d11 1388/0
- 53 Dateien einzeln `timeout 120`: 0 rot (f451c8f und de60fab)
- `vergleich.mjs e933afe`: 592 verglichen, 8 Unterschiede, alle `dreiklang-13` `helps` (gewollt)
- `ueberlauf.mjs` bf7763e: 320 px 0 Treffer/0 Überlappung/0 Konsolenfehler, 420 px ebenso; a0d8291: 320/420 je 0/0/0 (1180 s/1184 s), Hörprobe 51 vor / 76 nach der Antwort, davon 16 mit Akkorden
- 320-px-Messungen: Namenszeile in Chromium 158, WebKit 26.6, Firefox 155 ohne „–“ am Zeilenanfang; „I. Stufe“ in Chromium und WebKit einzeilig
- Pages-Läufe de60fab und 94c6d11 success; live `sw.js` = `notenheld-v0.2.0-28`

## [OFFEN]
- `mebis.mjs`, `vorschlag.mjs`, `uhr40.mjs` auf dem Live-Stand nicht gelaufen
- iPhone/Safari, VoiceOver mit U+2060 (Sandra); Fable C8, C9, Nachprüfung C1, C3 (später)
- Zweige `welle-15g`, `welle-16`, `welle-15e`, `welle-15h-css` löschen (bisher API 403); `welle-kadenz` ist jetzt ganz in `main`
