# Notenheld – Status Urlaubs-Lauf

## Sperre
Lauf 2026-12-12 10:20 UTC (18:20 KL), Cloud, Opus – Welle 16 AP 2

## Jetzt dran (höchstens 5 Zeilen)
- Live: `main` ce18ffd = Welle 15 G (Cache -24). Arbeitszweig `welle-16` (8e71cba, gepusht): AP 1 gebaut + Fable-geprüft (A0 B1 C5, B1/C1/C5 behoben); `npm test` 1176/7 – rot nur AP-2-Dateien `store.test.js` (5), `noten-paket.test.js` (2), wie vorhergesagt
- Nächstes Arbeitspaket: Welle 16 **AP 2** Umstellung/Sicherung (`migrateSchritte`, `RENAMED_SCHRITTE`, Marker 7, `SICHERUNG_FORMAT` 2) nach PLAN „Welle 16“; zuerst wackligen Test `test/packs/noten.test.js:326` beheben (Ursache [OFFEN]); danach AP 3 Skripte/Vergleich/Doku/Browser
- Kein Push auf `main` vor AP 3 + Prüfung A0 B0 (AP 1 allein liefert alte IDs ohne `RENAMED_SCHRITTE`)
- [OFFEN] Zweig `welle-15g` löschen: `git push origin --delete welle-15g` → „send-pack: unexpected disconnect while reading sideband packet“; C-Befunde 15 G (C1–C8), Plan C6/C7, AP 1 C3/C4 später

## Einträge (ein Eintrag je Lauf, höchstens ca. 500 Zeichen)

**10.12.2026 – Start** – URLAUB/ angelegt (Claude im Chat mit Sandra). Stand siehe AUFTRAG.md.

**10.12.2026 – Lauf 2 (Probelauf, Cloud, Opus 5.5 koordiniert) – 15 G abgeschlossen** – C1-Test geschärft (7ebde09, Gegenproben 9/9 rot), 1171 Tests grün (47 Dateien einzeln), `vergleich.mjs ae17ffc` nur Achtel-Brücke NW 6/7. Playwright lief: ueberlauf 320/420 je 0/0/0; mebis.mjs Chromium/WebKit/Firefox je 103/0 (WebKit+Firefox ließen sich installieren). Fable-Agent lief: A0 B0 C8. Pushes: `urlaub` ok, `welle-15g` ok; **`main` abgelehnt** (Berechtigungssystem), ebenso Zeile in `CLAUDE.md`. Angehängt zu Beginn: songwerk, notenlernapp, tutti; kein `add_repo`.

**Lauf 2026-12-12 00:20 – 2026-12-12 00:25 KL (Cloud, Opus koordiniert) – 15 G live** – Push `welle-15g` → `main` als Fast-Forward ae17ffc..ce18ffd angenommen. Vorher auf ce18ffd: `npm test` 1171/1171, 47 Dateien einzeln 0 rot, `vergleich.mjs ae17ffc` 592 Runden / 16 Unterschiede, alle NW 6/7 (gewollte Achtel-Brücke C1, wie Prüfung). Browser-Läufe nicht wiederholt: Code seit 7ebde09 unverändert (nur Doku), Zahlen aus Lauf 2. Pages-Lauf ce18ffd success; live `sw.js` = -24. Keine neue Prüfung (A0 B0 aus Lauf 2). Rückblick: gut – Prüfung vor dem Push; Zeitfresser – abgelehnter Push im Probelauf.

**Lauf 2026-12-12 06:20 – 2026-12-12 06:50 KL (Cloud, Opus koordiniert) – Welle 16 Plan-Schritt (AP 0)** – Zweig `welle-16` ab ce18ffd: Plan Welle 16 in `docs/PLAN.md` (Abgleich mit main, Dateizuordnung neu, Cache -25), Stand 15 G live in CLAUDE/README/HANDOFF, Verweis auf Auftrag in CLAUDE „Arbeitsweise“ (diesmal angenommen), Rückblick 15 G in LESSONS: 9eb2ff1, 17fa045, 482deda, a9253d7, 1a17741; gepusht. Nur Doku: `npm test` 1171/0. Fable-Planprüfung A0 B3 C6 → eingearbeitet, Nachprüfung A0 B0 C2. Bericht `berichte/2026-12-12_Lauf_Welle16_Plan.md`.

**Lauf 2026-12-12 12:20 – 2026-12-12 13:15 KL (Cloud, Opus koordiniert) – Welle 16 AP 1 Bau** – Opus-Bau 5aac0a1, 9f5a25c, 0dada3d (Paket `schritte`, Tonleitern 10, Kanten, Jahrgang, Reiter „Tonschritte“, Cache -25); Fable-Prüfung bestanden mit Hinweisen A0 B1 C5, Nacharbeit 4d9521f, 8e71cba; gepusht. `npm test` 1183/1176/7, rot nur AP-2-Dateien (Vorhersage). Gegenproben 22/22 rot, Fable 16 → 14 rot, B1 behoben. Lehrkraft-Link 159 Z./QR 9. Wackliger Test noten.test.js:326 [OFFEN]. Bericht `berichte/2026-12-12_Lauf_Welle16_AP1.md`.
