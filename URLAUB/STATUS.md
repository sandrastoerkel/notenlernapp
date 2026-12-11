# Notenheld – Status Urlaubs-Lauf

## Sperre
Lauf gestartet 2026-12-11 22:20 UTC (= 2026-12-12 06:20 KL), Welle 16 AP 1

## Jetzt dran (höchstens 5 Zeilen)
- Live: `main` ce18ffd = Welle 15 G (Cache `notenheld-v0.2.0-24`, Pages-Lauf ok, `sw.js` live geprüft)
- Nächstes Arbeitspaket: Welle 16 AP 1 auf neuem Zweig `welle-16` ab `origin/main` (Plan `unterlagen/2026-12-10_Fable_Plan_Welle16_…` → in `docs/PLAN.md` übernehmen, Planprüfung)
- Im selben Paket mitnehmen: „Stand“ in `CLAUDE.md`/`HANDOFF.md`/README („Push auf main steht aus“ → 15 G live), Rückblick 15 G in `LESSONS.md`
- C-Befunde 15 G (C1–C8) später; Verweis in `CLAUDE.md` „Arbeitsweise“ offen (FRAGEN); Zweig `welle-15g` ganz in `main` (darf gelöscht werden)

## Einträge (ein Eintrag je Lauf, höchstens ca. 500 Zeichen)

**10.12.2026 – Start** – URLAUB/ angelegt (Claude im Chat mit Sandra). Stand siehe AUFTRAG.md.

**10.12.2026 – Lauf 2 (Probelauf, Cloud, Opus 5.5 koordiniert) – 15 G abgeschlossen** – C1-Test geschärft (7ebde09, Gegenproben 9/9 rot), 1171 Tests grün (47 Dateien einzeln), `vergleich.mjs ae17ffc` nur Achtel-Brücke NW 6/7. Playwright lief: ueberlauf 320/420 je 0/0/0; mebis.mjs Chromium/WebKit/Firefox je 103/0 (WebKit+Firefox ließen sich installieren). Fable-Agent lief: A0 B0 C8. Pushes: `urlaub` ok, `welle-15g` ok; **`main` abgelehnt** (Berechtigungssystem), ebenso Zeile in `CLAUDE.md`. Angehängt zu Beginn: songwerk, notenlernapp, tutti; kein `add_repo`.

**Lauf 2026-12-12 00:20 – 2026-12-12 00:25 (Cloud, Opus koordiniert) – 15 G live** – Push `welle-15g` → `main` als Fast-Forward ae17ffc..ce18ffd angenommen. Vorher auf ce18ffd: `npm test` 1171/1171, 47 Dateien einzeln 0 rot, `vergleich.mjs ae17ffc` 592 Runden / 16 Unterschiede, alle NW 6/7 (gewollte Achtel-Brücke C1, wie Prüfung). Browser-Läufe nicht wiederholt: Code seit 7ebde09 unverändert (nur Doku), Zahlen aus Lauf 2. Pages-Lauf ce18ffd success; live `sw.js` = -24. Keine neue Prüfung (A0 B0 aus Lauf 2). Rückblick: gut – Prüfung vor dem Push; Zeitfresser – abgelehnter Push im Probelauf.

