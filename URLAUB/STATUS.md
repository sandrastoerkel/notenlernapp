# Notenheld – Status Urlaubs-Lauf

## Sperre
Lauf seit 2026-12-11 16:20 UTC (2026-12-12 00:20 KL), Cloud, Opus koordiniert

## Jetzt dran (höchstens 5 Zeilen)
- Arbeitszweig: `welle-15g` (ce18ffd, gepusht) – 15 G fertig und geprüft (A0 B0 C8), **Push auf `main` steht aus** (im Lauf abgelehnt, siehe FRAGEN)
- Nächstes Arbeitspaket: Push `welle-15g` → `main` (Fast-Forward), danach Pages-Deploy und `sw.js` live = `notenheld-v0.2.0-24` prüfen; klappt der Push wieder nicht: Welle 16 AP 1 auf Zweig `welle-16` ab `welle-15g` (Plan `unterlagen/2026-12-10_Fable_Plan_Welle16_…`)
- C-Befunde 15 G (C1–C8) später; Verweis in `CLAUDE.md` „Arbeitsweise“ offen (FRAGEN)
- Live: `main` ae17ffc

## Einträge (ein Eintrag je Lauf, höchstens ca. 500 Zeichen)

**10.12.2026 – Start** – URLAUB/ angelegt (Claude im Chat mit Sandra). Stand siehe AUFTRAG.md.

**10.12.2026 – Lauf 2 (Probelauf, Cloud, Opus 5.5 koordiniert) – 15 G abgeschlossen** – C1-Test geschärft (7ebde09, Gegenproben 9/9 rot), 1171 Tests grün (47 Dateien einzeln), `vergleich.mjs ae17ffc` nur Achtel-Brücke NW 6/7. Playwright lief: ueberlauf 320/420 je 0/0/0; mebis.mjs Chromium/WebKit/Firefox je 103/0 (WebKit+Firefox ließen sich installieren). Fable-Agent lief: A0 B0 C8. Pushes: `urlaub` ok, `welle-15g` ok; **`main` abgelehnt** (Berechtigungssystem), ebenso Zeile in `CLAUDE.md`. Angehängt zu Beginn: songwerk, notenlernapp, tutti; kein `add_repo`.
