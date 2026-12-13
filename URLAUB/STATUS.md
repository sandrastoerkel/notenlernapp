# Notenheld – Status Urlaubs-Lauf

## Sperre
Lauf 2026-12-14 06:20 KL (2026-12-13 22:20 UTC) – Welle 15 E AP 3

## Jetzt dran (höchstens 5 Zeilen)
- **Live: `main` cd64699 = Welle 16** (Cache -25). Arbeitszweig **`welle-15e`** 8e847cd (gepusht): Plan, AP 1 Kern, **AP 2 Seite Für Lehrkräfte fertig** (Fable A0 B2 C7, B2 behoben; B1 = Bedingung „AP 2 nicht ohne AP 3 auf main“)
- Nächstes Arbeitspaket: **Welle 15 E AP 3** „Karte der Schülerin und Dialog“ (PLAN §6; dabei Node-Test, der beide Sätze von T3 an den Code bindet, und Fable-C3 AP 1 Zählweise); danach AP 4 (Cache -26, README T1, ueberlauf-Zustände, Ursache Abbruch 320 px beheben)
- Browser: WebKit/Firefox fehlen im frischen Container → `npx playwright install webkit firefox`; `ueberlauf.mjs` 320/420 je ~15 min
- [OFFEN] `ueberlauf.mjs:743` Abbruch bei 320 px zum 2. Mal (14.12., unter Last; 2. Lauf grün) → Ursache in AP 4 beheben; Zweig `welle-15g` löschen (push --delete wirkungslos, API 403); C-Befunde später

## Einträge (ein Eintrag je Lauf, höchstens ca. 500 Zeichen)

**10.12.2026 – Start** – URLAUB/ angelegt (Claude im Chat mit Sandra). Stand siehe AUFTRAG.md.

**10.12.2026 – Lauf 2 (Probelauf, Cloud, Opus 5.5 koordiniert) – 15 G abgeschlossen** – C1-Test geschärft (7ebde09, Gegenproben 9/9 rot), 1171 Tests grün (47 Dateien einzeln), `vergleich.mjs ae17ffc` nur Achtel-Brücke NW 6/7. Playwright lief: ueberlauf 320/420 je 0/0/0; mebis.mjs Chromium/WebKit/Firefox je 103/0 (WebKit+Firefox ließen sich installieren). Fable-Agent lief: A0 B0 C8. Pushes: `urlaub` ok, `welle-15g` ok; **`main` abgelehnt** (Berechtigungssystem), ebenso Zeile in `CLAUDE.md`. Angehängt zu Beginn: songwerk, notenlernapp, tutti; kein `add_repo`.

**Lauf 2026-12-12 00:20 – 2026-12-12 00:25 KL (Cloud, Opus koordiniert) – 15 G live** – Push `welle-15g` → `main` als Fast-Forward ae17ffc..ce18ffd angenommen. Vorher auf ce18ffd: `npm test` 1171/1171, 47 Dateien einzeln 0 rot, `vergleich.mjs ae17ffc` 592 Runden / 16 Unterschiede, alle NW 6/7 (gewollte Achtel-Brücke C1, wie Prüfung). Browser-Läufe nicht wiederholt: Code seit 7ebde09 unverändert (nur Doku), Zahlen aus Lauf 2. Pages-Lauf ce18ffd success; live `sw.js` = -24. Keine neue Prüfung (A0 B0 aus Lauf 2). Rückblick: gut – Prüfung vor dem Push; Zeitfresser – abgelehnter Push im Probelauf.

**Lauf 2026-12-12 06:20 – 2026-12-12 06:50 KL (Cloud, Opus koordiniert) – Welle 16 Plan-Schritt (AP 0)** – Zweig `welle-16` ab ce18ffd: Plan Welle 16 in `docs/PLAN.md` (Abgleich mit main, Dateizuordnung neu, Cache -25), Stand 15 G live in CLAUDE/README/HANDOFF, Verweis auf Auftrag in CLAUDE „Arbeitsweise“ (diesmal angenommen), Rückblick 15 G in LESSONS: 9eb2ff1, 17fa045, 482deda, a9253d7, 1a17741; gepusht. Nur Doku: `npm test` 1171/0. Fable-Planprüfung A0 B3 C6 → eingearbeitet, Nachprüfung A0 B0 C2. Bericht `berichte/2026-12-12_Lauf_Welle16_Plan.md`.

**Lauf 2026-12-12 12:20 – 2026-12-12 13:15 KL (Cloud, Opus koordiniert) – Welle 16 AP 1 Bau** – Opus-Bau 5aac0a1, 9f5a25c, 0dada3d (Paket `schritte`, Tonleitern 10, Kanten, Jahrgang, Reiter „Tonschritte“, Cache -25); Fable-Prüfung bestanden mit Hinweisen A0 B1 C5, Nacharbeit 4d9521f, 8e71cba; gepusht. `npm test` 1183/1176/7, rot nur AP-2-Dateien (Vorhersage). Gegenproben 22/22 rot, Fable 16 → 14 rot, B1 behoben. Lehrkraft-Link 159 Z./QR 9. Wackliger Test noten.test.js:326 [OFFEN]. Bericht `berichte/2026-12-12_Lauf_Welle16_AP1.md`.

**Lauf 2026-12-12 18:20 – 2026-12-12 19:20 KL (Cloud, Opus koordiniert) – Welle 16 AP 2 Umstellung/Sicherung** – Opus-Bau ad1a43f (wackliger Test: Ursache Zufallsziehung in `alle()`, fester Startwert, 500 Läufe 0 rot), c1e95ed (`migrateSchritte`, Marker 7, `SICHERUNG_FORMAT` 2), 666e007, PLAN d4f867c/e9ee937; Fable-Prüfung bestanden mit Hinweisen A0 B1 C4 → 9a7419b, eee7414; gepusht. `npm test` 1183/7 rot → 1208/0, 49 Dateien einzeln 0 rot. Gegenproben 40/40, Fable 12/15 (B1 behoben). Bericht `berichte/2026-12-12_Lauf_Welle16_AP2.md`.

**Lauf 2026-12-13 00:20 – 2026-12-13 01:25 KL (Cloud, Opus koordiniert) – Welle 16 AP 3 Skripte/Vergleich/Doku** – Opus-Bau 73808e6, 9a4e76b, 2b7b94d; PLAN 15cb281; gepusht. `npm test` 1209/0, 49 Dateien einzeln 0 rot. `vergleich.mjs ce18ffd` 80 Unterschiede (nur Tonleitern), `--umbenannt` 0. ueberlauf 420 0/0/0, 320 0/0 im 2. Lauf (1. Lauf Zeitlimit, wacklig [OFFEN]); mebis 3 Motoren je 103/0; pruefung 1230 Bilder. Gegenproben 18/18. Fable: A0 B0 C5. Bericht `berichte/2026-12-13_Lauf_Welle16_AP3.md`.

**Lauf 2026-12-13 06:20 – 2026-12-13 07:10 KL (Cloud, Opus koordiniert) – Welle 16 geprüft und live** – Opus-Nacharbeit C1–C3, C5: cb9eba5, 00fd8ab, 385aee6; Fable-Gesamtprüfung (3 Perspektiven) push-bereit A0 B0 C5, 36/36 Mutationen rot; Doku cd64699. `npm test` 1210/0, 49 Dateien einzeln 0 rot; `vergleich --umbenannt` 592/0; ueberlauf 320/420 je 0/0/0; mebis 3 Motoren je 103/0. `main` ce18ffd..cd64699 FF, Pages success, live -25. Rückblick: gut – Mutationen; Zeitfresser – Browser-Installation. Bericht `berichte/2026-12-13_Lauf_Welle16_live.md`.

**Lauf 2026-12-13 12:20 – 2026-12-13 12:43 KL (Cloud, Opus koordiniert) – Welle 15 E Plan (AP 0)** – Zweig `welle-15e` ab cd64699. Fable-Plan 2a5bb1c (Link `stoff=<paket>:<hex>` im Lehrkraft-Link, `klasse.stoff`, `SICHERUNG_FORMAT` 3, 4 AP, F1–F11 entschieden). Planprüfung unabhängiger Opus: bestanden mit Hinweisen A0 B3 C8, Zahlen nachgemessen; B1–B3 + 7 C von Fable eingearbeitet e28e49b; gepusht. `npm test` 1210/0 (nur Doku). Browser-Läufe nicht nötig. Bericht `berichte/2026-12-13_Lauf_Welle15E_Plan.md`.

**Lauf 2026-12-13 18:20 – 2026-12-13 19:12 KL (Cloud, Opus koordiniert) – Welle 15 E AP 1 Kern** – Opus-Bau a999211, 7f07014, 422a464, 24ba5aa, 7c45fc8 (`stoff=`-Link, `klasse.stoff`, reine Funktionen in `repeat.js`, `SICHERUNG_FORMAT` 3; 6 geänderte Erwartungen wie vorhergesagt). Fable: bestanden mit Hinweisen A0 B1 C6 → 37b852c (B1 Tests gleich großer Vorschläge, C2); gepusht. `npm test` 1237/0, 49 Dateien einzeln 0 rot; `vergleich cd64699` 592/0. Gegenproben 45/45, Fable 20/25 → M6/M23 nach Nacharbeit rot. Abweichung Z11 (⌈n/2⌉ bei ≥2 Ratestufen) auf NACHPRUEFUNG. Bericht `berichte/2026-12-13_Lauf_Welle15E_AP1.md`.

**Lauf 2026-12-14 00:20 – 2026-12-14 01:27 KL (Cloud, Opus koordiniert) – Welle 15 E AP 2 Seite Für Lehrkräfte** – Opus-Bau 2fab7f8, 3de0b5b, 558d8b1, ffb899b (Karte „Vorschlag zum Wiederholen“, Texte T1–T9 Entwurf, kein CSS). Fable: bestanden mit Hinweisen A0 B2 C7 → 8e847cd (B2 großer QR-Code getestet; B1 Bedingung „nicht ohne AP 3“); gepusht. `npm test` 1249/0, 49 Dateien einzeln 0 rot; `vergleich cd64699` 592/0; ueberlauf 420 0/0/0, 320 0/0/0 im 2. Lauf (1. Abbruch :743, wacklig [OFFEN]). Gegenproben 44/45, Fable 39/44 → M39/M40 rot. Bericht `berichte/2026-12-14_Lauf_Welle15E_AP2.md`.
