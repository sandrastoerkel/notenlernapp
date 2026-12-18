# Lauf Welle Kadenz Korrektur-AP (Cloud, Opus koordiniert)

Zeit: 2026-12-19 04:20 – 05:20 KL. Zweig `welle-kadenz` ef63721 → c5cff71, gepusht (Fast-Forward). `main` unverändert e933afe (live, Cache -27).

## Commits
- 776c3c8 Formel „I – IV – V – I“ aus einer Konstante (`KADENZ_FORMEL`, `FORMEL_STRICH` in `kadenz-kern.js`), `z.\u00a0B.` im Kadenz-Paket, `.kd-hilfe-namen { text-wrap: balance }`, Tests
- 9db536e Wortverbinder U+2060 nach dem Strich: `\u00a0–\u00a0` allein brach bei 320 px in Chromium und WebKit weiter nach dem Strich um (Unicode-Regel LB12a); wie `keepTogether` in `engine.js`
- cb0ae48, 3ee97c7 PLAN „Umgesetzt Korrektur-AP“, HANDOFF, Zahlen
- c5cff71 PLAN „Geprüft Korrektur-AP“ (Fable A0 B0 C5)

## Geänderte Testerwartungen
11 Assertions, alle als „geändert (Welle Kadenz, Korrektur-AP)“ markiert, Grund jeweils: Formel bzw. „z. B.“ jetzt unteilbar. `kadenz.test.js` (Titel 7/8, `q.display`/`q.reveal` 7/8, `s1.ok`/`s1.bad` 7, Hinweise 1 und 7), `kadenz-hilfen.test.js` (Zeile der Stufen, `HILFE_TEXT[7]`), `kadenz-demo.test.js` (`fr[1].text`, `res.note`, `frames[0].text`, `res.chips`). Nichts gelockert (Fable nachgezählt). Neu: 4 Tests (Form der Konstante, Rundum-Test über alle Kadenz-Texte, Quelltext-Test, CSS-Test).

## Läufe (aus den Logs)
- `npm test` 1382 → 1386, 0 rot (Bau; Fable selbst 1386/0; Koordinator nach c5cff71 1386/0)
- 53 Dateien einzeln mit `timeout 120`: 0 rot
- `vergleich.mjs e933afe`: 592 verglichen, 8 Unterschiede nur `dreiklang-13` `helps` (wie vorher); gegen ef63721 16 Unterschiede, nur Kadenz-Textfelder
- `ueberlauf.mjs --selftest` ok; `BREITEN=320` und `BREITEN=420` je 0 Treffer, 0 Überlappung, 0 Konsolenfehler (1202 s / 1203 s)
- Formel-Messung bei 320 px, Chromium 158 und WebKit 26.6 (Titel 7/8, Rückmeldung 7/8, Hilfen 7, Lerntafel 3, Startkarte 1): je Motor 42 × Formel einzeilig, 4 × „z. B.“ einzeilig
- Gegenproben Bau 18/18 rot; Fable 8/10 rot (R6, R7 grün → C2, C3)

## Prüfung Fable: A0 B0 C5
C1 Namenszeile beginnt mit „–“ (`.join("\u00a0– ")`); C2 Anzeigeweg `keepTogether`/`keepStufe` ohne Test; C3 CSS-Test bemerkt spätere `text-wrap`-Regel nicht; C4 ARCHITEKTUR nachziehen; C5 [OFFEN] VoiceOver/U+2060, Symbolketten und „z. B.“ in anderen Paketen. Urteil zur Welle: bereit für die abschließende Prüfung.

## [OFFEN]
iPhone/Safari und VoiceOver (Sandra); Firefox nicht angesehen; `uhr40.mjs` weiter nicht gelaufen (aus AP 7b).
