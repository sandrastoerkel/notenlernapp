# HANDOFF – Welle 16 und danach (Stand 12.12.2026)

**Sandra öffnet Claude Code im Repo `notenlernapp` und schreibt „weiter“. Dann gilt dieser Ablauf.**
Während Sandras Urlaub (bis 26.12.2026) arbeitet der Urlaubs-Lauf in der Cloud nach `URLAUB/AUFTRAG.md` auf dem Zweig `urlaub`; Pfade wie `~/Documents/Sandra-Cowork/…` gibt es dort nicht – die Kopien der Unterlagen liegen in `URLAUB/unterlagen/` (Zweig `urlaub`), Status in `URLAUB/STATUS.md`.

## Stand (12.12.2026)
- Live: `main` ce18ffd = Welle 15 G Reiter „Sichern“ (Cache `notenheld-v0.2.0-24`, 1171 Tests). Push im Urlaubs-Lauf am 12.12.2026, 00:25 Uhr Kuala Lumpur (Fast-Forward ae17ffc..ce18ffd), Pages-Lauf erfolgreich, live `sw.js` = -24 (Quelle: `URLAUB/STATUS.md`). Davor live: 15 F (ae17ffc, -23), Korrektur iPhone (f7f8060, -22).
- Zweig `welle-15g` ist vollständig in `main` enthalten (darf nach dem Auftrag gelöscht werden).
- In Arbeit: **Welle 16 „Ganz- und Halbtonschritte vor Intervalle 3“** auf Zweig `welle-16` ab `origin/main` ce18ffd; Cache wird `notenheld-v0.2.0-25`.
  - Plan-Schritt (AP 0) fertig: Fables Feinplan mit Prüfnachtrag (A3 B7 C8) in `docs/PLAN.md`, Abschnitt „Welle 16“, mit „Abgleich mit main ce18ffd“ (Zeilen nachgezogen, Dateizuordnung je AP, Vorhersage der nach AP 1 roten Tests, Marker/Format aus dem Code), Zusagen mit Zustandsraum, Testdatei und Gegenprobe, und „Texte – Entwurf, nach Rückkehr von Sandra prüfen“. Planprüfung der Übernahme (Fable, 12.12.2026): A0 B3 C6, eingearbeitet. Kein App-Code geändert. (Im Commit 9eb2ff1 hieß dieser Schritt noch „AP 1 (Plan)“; AP 1 ist ab jetzt nur der Bau.)
  - **Als Nächstes: AP 1 Bau** (Paket `schritte`, Tonleitern 10 Stufen, Kanten, Jahrgang, Reiter „Tonschritte“, `sw.js`/`PAKET_DATEIEN`); dann AP 2 (Umstellung `migrateSchritte`, `SICHERUNG_FORMAT` 2), AP 3 (Skripte, `vergleich.mjs --umbenannt`, Doku, Browser-Läufe). Nacheinander, je ein Agent; nach AP 1 dürfen nur Tests in AP-2-Dateien rot sein.
- Danach: 15 E, Kadenz + Akkordsymbole, Hören 2, Liedanfänge (Liste `PROJECTS/notenheld/2026-12-10_Liedanfaenge-Intervalle.md`, im Urlaub `URLAUB/unterlagen/`) – PLAN „Entscheidungen Sandra 10.12.2026“ Punkte 1–20.

## Bei „weiter“
1. Lesen: `~/Documents/Sandra-Cowork/ABOUT-ME/about-me.md` (Abschnitt „App-Arbeit“), `~/Documents/Sandra-Cowork/PROJECTS/notenheld/00_PROJEKT-BRIEFING.md`, „Jetzt dran“ in `…/notenheld/01_STATUS.md` (im Urlaub: `URLAUB/STATUS.md` auf dem Zweig `urlaub`), `CLAUDE.md`, `LESSONS.md`, `docs/PLAN.md` Abschnitt „Welle 16“ (Abgleich, Dateizuordnung, Nachtrag).
2. Prüfer: Fable, im Limit ein unabhängiger Opus-Agent (nicht warten) – PLAN „Entscheidungen Sandra 10.12.2026“, Punkt 1.
3. Welle 16 AP 1 → AP 2 → AP 3 auf `welle-16` bauen; nach jedem AP `npm test`, jede Testdatei einzeln mit `timeout`, Gegenproben in einer Kopie; PLAN „Umgesetzt AP n“ sofort committen. `node docs/screens/vergleich.mjs ce18ffd` und die Browser-Läufe (`ueberlauf.mjs` 320/420, `mebis.mjs` in drei Motoren) erst in AP 3 – bis dahin nennen die Skripte Stufen-IDs, die es nach AP 1 nicht mehr gibt (`tonleitern-12`).
4. Danach unabhängige Prüfung (drei Perspektiven, Zusagen gegen Code), Korrektur, Nachprüfung.
5. Push auf `main`: erlaubt, wenn die Prüfung push-bereit meldet (A0 B0) und alle Tests grün sind (Entscheidung 10.12.2026, Punkt 2; im Urlaub nach `URLAUB/AUFTRAG.md`). Knopf „Als mebis-Lernpaket herunterladen“ bleibt sichtbar.
6. Neue Texte als Entwurf; sie dürfen nach der Prüfung live gehen, Sandra prüft sie danach (PLAN Welle 16, „Texte – Entwurf …“). Regeln für `CLAUDE.md` nur vorschlagen (`LESSONS.md`, „Regelvorschläge“); den Abschnitt „Stand“ darf der Koordinator nach jeder Welle nachziehen.
7. Ziel (Sandra 10.12.2026): die App möglichst komplett fertig bauen, Welle für Welle ohne Pause. Bleibt für nach dem Urlaub: Kollegentest in mebis (ganz am Ende), Android-Hörprobe, iPhone-Nachtest.

## Hinweise für Welle 16 (stehen auch im PLAN)
- `SICHERUNG_FORMAT` ist 1, `MARKER` (`src/sicherung.js:98-100`) und `fresh().migrated` (`src/store.js:36`) tragen sechs Marker; Welle 16 bringt den siebten (`schritte-neu`) und Format 2 – `test/scorm.test.js:126` hält Format 1 fest (AP 2, C5).
- `test/packs/hoeren.test.js:875-892` hält den längsten Lehrkraft-Link mit 148 Zeichen / QR-Version 8 fest; mit `schritte` neu messen (AP 1, C3).
- `test/packs/tonleitern.test.js` greift über den Platz in der Liste zu (`byId(n) = L[n-1]`, `slice(0, 9)`): ganze Datei in AP 1.
- Playwright liegt global (`spiel.mjs` → `loadPlaywright()`).
- [OFFEN] Wackliger Test: `test/packs/noten.test.js:326` „Schritt 3: zweischrittig genau die Stufen mit Hilfen …“ – einmal rot in 340 Einzelläufen (Prüfung AP 1, Fable 12.12.2026; am 12.12. auch einmal rot in `npm test`), gab es schon vor Welle 16; Ursache [OFFEN] → im nächsten Arbeitspaket finden und beheben (Regel R-8).
