# HANDOFF – Welle 15 F und danach (Stand 10.12.2026)

**Sandra öffnet Claude Code in `~/notenlernapp-15f` und schreibt „weiter“. Dann gilt dieser Ablauf.**

## Stand (10.12.2026, abends – Sandra ab jetzt ~2 Wochen weg)
- Live: `main` ae17ffc (Welle 15 F mebis-Lernpaket + Korrektur iPhone, Cache -23, 1160 Tests).
- Worktree `~/notenlernapp-15g`, Zweig `welle-15g` (enthält main): Welle 15 G Reiter „Sichern“ gebaut + Nachtrag (Bewertungs-Satz, C1). **Als Nächstes:** C1-Test schärfen (Gegenprobe bleibt grün, PLAN „Nachtrag 15 G“), Browser-Läufe wiederholen (ueberlauf 320/420, mebis.mjs 3 Motoren), unabhängige Prüfung (Fable, sonst Opus), Push nach A0 B0.
- Urlaubs-Lauf 10.12.2026 (Cloud): C1-Test geschärft (7ebde09; Gegenproben 9 von 9 rot), 1171 Tests grün, `vergleich.mjs ae17ffc` nur die Achtel-Brücke in Notenwerte 6/7; Browser-Läufe und Ergebnisse: PLAN „Umgesetzt 15 G“. **Als Nächstes:** unabhängige Prüfung (Fable, sonst Opus), Push nach A0 B0.
- 15 G geprüft (Fable, A0 B0 C8, PLAN „Geprüft 15 G“) – Push auf `main` im geplanten Lauf vom Berechtigungssystem der Sitzung abgelehnt, `main` bleibt ae17ffc [OFFEN]. **Als Nächstes:** Push auf `main` (Fast-Forward von `welle-15g`), dann Welle 16.
- Danach Welle 16 „Ganz- und Halbtonschritte“: Plan + Prüfnachtrag `~/Documents/Sandra-Cowork/PROJECTS/notenheld/2026-12-10_Fable_Plan_Welle16_Ganz-Halbtonschritte.md` (baubar, 3 APs nacheinander, Cache nach 15 G +1).
- Dann 15 E, Kadenz + Akkordsymbole, Hören 2, Liedanfänge (Liste `…/notenheld/2026-12-10_Liedanfaenge-Intervalle.md`) – PLAN „Entscheidungen Sandra 10.12.2026“ Punkte 1–20.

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
