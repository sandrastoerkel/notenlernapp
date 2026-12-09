# HANDOFF – Welle 15 F (Stand 09.12.2026, abends)

**Sandra öffnet Claude Code in `~/notenlernapp-15f` und schreibt „weiter“. Dann gilt dieser Ablauf.**

## Stand
- Live: `main` d740da8 (Cache `notenheld-v0.2.0-21`, 1063 Tests).
- Dieser Worktree: Zweig `welle-15f` ab `folge-15d` (20744a5), nicht gepusht. Enthält nur Doku: PLAN „Welle 15 F“ (Feinplan mebis-Lernpaket, SCORM 2004, mit allen Texten, von Sandra freigegeben 09.12.2026) und diese Datei.
- Plan von Opus; Planprüfung durch unabhängigen Opus-Agenten (A5 B8 C2, eingearbeitet).
- Sandra 09.12.2026 abends: **Bau beginnt jetzt; der Kollegentest in mebis kommt ganz ans Ende der Entwicklung der App, nicht ans Ende von 15 F** (PLAN, „Ganz am Ende der Entwicklung“).

## Bei „weiter“
1. Lesen: `~/Documents/Sandra-Cowork/ABOUT-ME/about-me.md` (Abschnitt „App-Arbeit“), `~/Documents/Sandra-Cowork/PROJECTS/notenheld/00_PROJEKT-BRIEFING.md`, „Jetzt dran“ in `…/notenheld/01_STATUS.md`, `CLAUDE.md`, `LESSONS.md`, `docs/PLAN.md` Abschnitt „Welle 15 F“.
2. Sandra mit Knöpfen fragen, **bevor** der Lauf startet (gebündelt):
   - Modell heute: nur Opus (wie am 09.12.) oder Fable für Prüfungen erlaubt?
   - Wer prüft, falls Fable im Limit ist (oder nicht erlaubt): unabhängiger Opus-Agent (Startwert) oder warten?
3. AP 1 bis AP 4 aus dem PLAN nacheinander bauen, je ein Opus-Agent in eigenem Worktree vom Zweig `welle-15f`; nach jedem AP `npm test`, jede Testdatei einzeln mit `timeout`, `node docs/screens/vergleich.mjs d740da8` = 0, Gegenproben; Commit; PLAN „Umgesetzt“ sofort committen; Eintrag in `01_STATUS.md` (≤ 500 Zeichen) + „Jetzt dran“.
4. Danach unabhängige Prüfung (drei Perspektiven, Zusagen gegen Code), Korrektur, Bericht an Sandra.
5. Push-Frage an Sandra (mit Knöpfen; dazu: Knopf „Als mebis-Lernpaket herunterladen“ bis zum Kollegentest sichtbar? Startwert: sichtbar). **Kein Push ohne Sandras Ja.** Der Kollegentest gehört nicht zu 15 F.

## Hinweise aus der Planprüfung (stehen auch im PLAN)
- `test/views/stats.test.js:706-709` prüft die Zeilen `save`/`roundDone` in `app.js` wörtlich → `store.useStorage` statt `ctx.save` ändern; `persist` im mebis-Modus in `stats.js` abschalten.
- Leeres `suspend_data` beim ersten Start = beschreibbar, nicht „unlesbar“.
- `sw.js` gehört AP 1 (`test/sw.test.js` verlangt jede `src/`-Datei in `PRECACHE`).
- Neue Module ohne lokale Variablen `s`/`state`/`c` mit Feldzuweisungen (Quelltextsuche `test/sicherung.test.js:825`).
- Playwright liegt global (`spiel.mjs` → `loadPlaywright()`).
