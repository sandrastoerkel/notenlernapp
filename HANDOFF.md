# HANDOFF – Welle 16 und danach (Stand 13.12.2026)

**Sandra öffnet Claude Code im Repo `notenlernapp` und schreibt „weiter“. Dann gilt dieser Ablauf.**
Während Sandras Urlaub (bis 26.12.2026) arbeitet der Urlaubs-Lauf in der Cloud nach `URLAUB/AUFTRAG.md` auf dem Zweig `urlaub`; Pfade wie `~/Documents/Sandra-Cowork/…` gibt es dort nicht – die Kopien der Unterlagen liegen in `URLAUB/unterlagen/` (Zweig `urlaub`), Status in `URLAUB/STATUS.md`.

## Stand (13.12.2026)
- **Welle 15 E in Arbeit (Zweig `welle-15e`, 14.12.2026, Urlaubs-Lauf):** AP 1 Kern gebaut und geprüft (Fable A0 B1 C6, B1 behoben); **AP 2 Seite „Für Lehrkräfte“ gebaut** (Karte „Vorschlag zum Wiederholen“, Texte T1–T9 als Entwurf; PLAN „Umgesetzt AP 2“; kein CSS nötig), noch nicht geprüft. Offen: AP 3 (Karte der Schülerin, Dialog), AP 4 (Skripte, Doku, `README.md:76` Satz T1, Cache -26). Nicht live.
- **Welle 16 live (13.12.2026, Urlaubs-Lauf):** Prüfung der ganzen Welle aus drei Perspektiven (Fable) push-bereit A0 B0 C5 (PLAN „Geprüft Welle 16“); C1–C3, C5 aus AP 3 behoben (cb9eba5, 00fd8ab, 385aee6); Push `welle-16` → `main` als Fast-Forward von ce18ffd, Cache -25. Die folgenden Zeilen beschreiben den Stand davor. **Als Nächstes: Welle 15 E** (Plan).
- Live: `main` ce18ffd = Welle 15 G Reiter „Sichern“ (Cache `notenheld-v0.2.0-24`, 1171 Tests). Push im Urlaubs-Lauf am 12.12.2026, 00:25 Uhr Kuala Lumpur (Fast-Forward ae17ffc..ce18ffd), Pages-Lauf erfolgreich, live `sw.js` = -24 (Quelle: `URLAUB/STATUS.md`). Davor live: 15 F (ae17ffc, -23), Korrektur iPhone (f7f8060, -22).
- Zweig `welle-15g` ist vollständig in `main` enthalten (darf nach dem Auftrag gelöscht werden).
- In Arbeit: **Welle 16 „Ganz- und Halbtonschritte vor Intervalle 3“** auf Zweig `welle-16` ab `origin/main` ce18ffd; Cache `notenheld-v0.2.0-25`. **AP 1, AP 2 und AP 3 gebaut**, noch nicht live:
  - AP 0 Plan (Fable, Planprüfung A0 B3 C6, eingearbeitet); AP 1 Paket, Kanten, Jahrgang (geprüft: Fable A0 B1 C5, behoben); AP 2 Umstellung `migrateSchritte`, `SICHERUNG_FORMAT` 2 (geprüft: Fable A0 B1 C4, behoben); AP 3 Skripte über `RENAMED_SCHRITTE`, `vergleich.mjs --umbenannt`, Regel in `test/screens.test.js`, Doku (PLAN „Umgesetzt AP 3“; noch nicht einzeln geprüft).
  - Zahlen AP 3: `npm test` 1209/1209; `vergleich.mjs ce18ffd` 80 Unterschiede nur in Tonleitern, mit `--umbenannt` 0 (592 Runden); Gegenproben 18/18 rot. Browser-Läufe: `ueberlauf.mjs` 320 und 420 px je 0 Treffer / 0 Konsolenfehler, `mebis.mjs` Chromium/WebKit/Firefox je 103 ok / 0 Fehler, `pruefung.mjs` 1230 Bilder nach `/tmp/notenheld-pruefung-w16/`.
  - **Als Nächstes:** unabhängige Prüfung der ganzen Welle 16 aus drei Perspektiven (Fable, sonst Opus; Zusagen 1–9 gegen den Code, Texte im Browser, PLAN „Geprüft AP 3 und Welle 16“); bei A0 B0 Push auf `main` (Auftrag `URLAUB/AUFTRAG.md`), danach Retro in `LESSONS.md`. Neue Texte stehen in PLAN „Texte – Entwurf, nach Rückkehr von Sandra prüfen“.
  - [OFFEN] wackliger Lauf: `ueberlauf.mjs` bei 320 px brach einmal ab (`#klasseBarClose` nicht sichtbar nach `#klasse=99`, `ueberlauf.mjs:743`, unter voller Last; zweiter Lauf grün). Tritt es wieder auf: Wartezeit nach dem Rautenwechsel auf das Erscheinen der Leiste umstellen statt 400 ms.
  - Offen, nicht durch Welle 16: Startkarte Tonleitern 7 (früher 10) bei 320 × 640 – erster Knopf bei 641 px, Grenze 580 (wie vor Welle 16); `CLAUDE.md` „Regeln“ nennt noch `/tmp/notenheld-pruefung-w14/` (Regelvorschlag in `LESSONS.md`).
- Danach: 15 E, Kadenz + Akkordsymbole, Hören 2, Liedanfänge (Liste `PROJECTS/notenheld/2026-12-10_Liedanfaenge-Intervalle.md`, im Urlaub `URLAUB/unterlagen/`) – PLAN „Entscheidungen Sandra 10.12.2026“ Punkte 1–20.

## Bei „weiter“
1. Lesen: `~/Documents/Sandra-Cowork/ABOUT-ME/about-me.md` (Abschnitt „App-Arbeit“), `~/Documents/Sandra-Cowork/PROJECTS/notenheld/00_PROJEKT-BRIEFING.md`, „Jetzt dran“ in `…/notenheld/01_STATUS.md` (im Urlaub: `URLAUB/STATUS.md` auf dem Zweig `urlaub`), `CLAUDE.md`, `LESSONS.md`, `docs/PLAN.md` Abschnitt „Welle 16“ (Abgleich, Dateizuordnung, Nachtrag).
2. Prüfer: Fable, im Limit ein unabhängiger Opus-Agent (nicht warten) – PLAN „Entscheidungen Sandra 10.12.2026“, Punkt 1.
3. Welle 16 AP 1 → AP 2 → AP 3: gebaut (siehe Stand). Prüfer belegen „Verhalten unverändert“ mit `node docs/screens/vergleich.mjs ce18ffd --umbenannt` (0 Unterschiede); ohne Option zeigt es erwartete Unterschiede in Tonleitern.
4. Danach unabhängige Prüfung (drei Perspektiven, Zusagen gegen Code), Korrektur, Nachprüfung.
5. Push auf `main`: erlaubt, wenn die Prüfung push-bereit meldet (A0 B0) und alle Tests grün sind (Entscheidung 10.12.2026, Punkt 2; im Urlaub nach `URLAUB/AUFTRAG.md`). Knopf „Als mebis-Lernpaket herunterladen“ bleibt sichtbar.
6. Neue Texte als Entwurf; sie dürfen nach der Prüfung live gehen, Sandra prüft sie danach (PLAN Welle 16, „Texte – Entwurf …“). Regeln für `CLAUDE.md` nur vorschlagen (`LESSONS.md`, „Regelvorschläge“); den Abschnitt „Stand“ darf der Koordinator nach jeder Welle nachziehen.
7. Ziel (Sandra 10.12.2026): die App möglichst komplett fertig bauen, Welle für Welle ohne Pause. Bleibt für nach dem Urlaub: Kollegentest in mebis (ganz am Ende), Android-Hörprobe, iPhone-Nachtest.

## Hinweise für Welle 16 (stehen auch im PLAN)
- `SICHERUNG_FORMAT` ist 1, `MARKER` (`src/sicherung.js:98-100`) und `fresh().migrated` (`src/store.js:36`) tragen sechs Marker; Welle 16 bringt den siebten (`schritte-neu`) und Format 2 – `test/scorm.test.js:126` hält Format 1 fest (AP 2, C5).
- `test/packs/hoeren.test.js:875-892` hält den längsten Lehrkraft-Link mit 148 Zeichen / QR-Version 8 fest; mit `schritte` neu messen (AP 1, C3).
- `test/packs/tonleitern.test.js` greift über den Platz in der Liste zu (`byId(n) = L[n-1]`, `slice(0, 9)`): ganze Datei in AP 1.
- Playwright liegt global (`spiel.mjs` → `loadPlaywright()`).
- Wackliger Test `test/packs/noten.test.js:326` „Schritt 3: zweischrittig …“: **behoben ad1a43f** (Ursache im Test: `alle()` zog mit `Math.random` höchstens 400-mal, bei „Noten lesen 15“ mit 42 Noten fehlte in etwa 1 von 590 Aufrufen eine; jetzt fester Zufall; 500 Einzelläufe, 0 rot; PLAN „Umgesetzt AP 2“).
