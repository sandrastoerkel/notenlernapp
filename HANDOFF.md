# HANDOFF – Welle 15 F und danach (Stand 10.12.2026)

**Sandra öffnet Claude Code in `~/notenlernapp-15f` und schreibt „weiter“. Dann gilt dieser Ablauf.**

## Stand
- Live: `main` d740da8 (Cache `notenheld-v0.2.0-21`, 1063 Tests).
- Dieser Worktree: Zweig `welle-15f` ab `folge-15d` (20744a5), nicht gepusht. Enthält nur Doku: PLAN „Welle 15 F“ (Feinplan mebis-Lernpaket, SCORM 2004, mit allen Texten, von Sandra freigegeben 09.12.2026) und diese Datei.
- Plan von Opus; Planprüfung durch unabhängigen Opus-Agenten (A5 B8 C2, eingearbeitet).
- Sandra 09.12.2026 abends: **Bau beginnt jetzt; der Kollegentest in mebis kommt ganz ans Ende der Entwicklung der App, nicht ans Ende von 15 F** (PLAN, „Ganz am Ende der Entwicklung“).

## Bei „weiter“
1. Lesen: `~/Documents/Sandra-Cowork/ABOUT-ME/about-me.md` (Abschnitt „App-Arbeit“), `~/Documents/Sandra-Cowork/PROJECTS/notenheld/00_PROJEKT-BRIEFING.md`, „Jetzt dran“ in `…/notenheld/01_STATUS.md`, `CLAUDE.md`, `LESSONS.md`, `docs/PLAN.md` Abschnitt „Welle 15 F“.
2. ~~Sandra fragen~~ **Entschieden 10.12.2026 (Sandra, Knöpfe; PLAN „Entscheidungen Sandra 10.12.2026“):** Prüfer Fable, im Limit unabhängiger Opus-Agent (nicht warten). Sandra ist ab 10.12.2026 etwa zwei Wochen nicht da; ihren Auftrag dafür richtet sie selbst ein.
3. AP 1 bis AP 4 aus dem PLAN nacheinander bauen, je ein Opus-Agent in eigenem Worktree vom Zweig `welle-15f`; nach jedem AP `npm test`, jede Testdatei einzeln mit `timeout`, `node docs/screens/vergleich.mjs d740da8` = 0, Gegenproben; Commit; PLAN „Umgesetzt“ sofort committen; Eintrag in `01_STATUS.md` (≤ 500 Zeichen) + „Jetzt dran“.
4. Danach unabhängige Prüfung (drei Perspektiven, Zusagen gegen Code), Korrektur, Bericht an Sandra.
5. Push: **erlaubt ohne weitere Frage**, wenn die unabhängige Prüfung push-bereit meldet (A0 B0) und alle Tests grün sind (Sandra 10.12.2026). Knopf „Als mebis-Lernpaket herunterladen“ bleibt **sichtbar**. Der Kollegentest gehört nicht zu 15 F.
6. Danach: **Welle 15 G Reiter „Sichern“** (PLAN Entscheidungen 10.12., Punkt 18), dann nach PLAN „Entscheidungen Sandra 10.12.2026“ weiter: Ganz-/Halbtonschritte → 15 E Lehrkraft-Link (Vorschlag) → Kadenz + Akkordsymbole (Dur, Grundstellung, „Am“) → Hören 2 (Intervalle zusammen, Auflösung D7, Kadenz hören); Liedanfänge-Liste + eigene Beispiele; Leitton-Hilfe Stufe 13; „B für H“ mit Begründung. Neue Texte als Entwurf, dürfen nach Prüfung live gehen; Sandra prüft sie danach. CLAUDE.md-Regeln nur vorschlagen.
6a. **Ziel (Sandra 10.12.2026): die App möglichst komplett fertig bauen**, Welle für Welle ohne Pause dazwischen.
6b. **Browser-Prüfung in drei Motoren (Koordinator 10.12.2026, nach Sandras iPhone-Test):** Chromium, WebKit (alle iPhone-/iPad-Browser) und Gecko (Firefox), soweit Playwright sie installiert; CLAUDE.md-Regel dazu nur als Vorschlag in LESSONS.md.
6c. `CLAUDE.md` „Stand“ darf nach jeder Welle selbst aktualisiert werden (Sandra 10.12.2026); Regeln nur vorschlagen.
7. Sandras Testergebnisse (iPhone, `…/notenheld/2026-12-10_Testliste-iPhone.md`) kommen in den PLAN-Abschnitt vom 10.12.; „geht nicht“ = Korrektur einplanen.

## Hinweise aus der Planprüfung (stehen auch im PLAN)
- `test/views/stats.test.js:706-709` prüft die Zeilen `save`/`roundDone` in `app.js` wörtlich → `store.useStorage` statt `ctx.save` ändern; `persist` im mebis-Modus in `stats.js` abschalten.
- Leeres `suspend_data` beim ersten Start = beschreibbar, nicht „unlesbar“.
- `sw.js` gehört AP 1 (`test/sw.test.js` verlangt jede `src/`-Datei in `PRECACHE`).
- Neue Module ohne lokale Variablen `s`/`state`/`c` mit Feldzuweisungen (Quelltextsuche `test/sicherung.test.js:825`).
- Playwright liegt global (`spiel.mjs` → `loadPlaywright()`).
