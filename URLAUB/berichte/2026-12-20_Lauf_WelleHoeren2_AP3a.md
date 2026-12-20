# Lauf 2026-12-20 10:20 – 10:45 KL – Welle „Hören 2“ AP 3a Hilfen

Cloud, Opus koordiniert; Bau: Opus-Agent; Prüfung: Fable.

## Gebaut (Zweig `welle-hoeren2`, gepusht)
- ebaf51b – `src/packs/klang-hilfen.js` (`hilfeHtml`, `beispielTonart`, `akkordBtn`, `HILFE_STUFEN`, dazu `tonartHtml`, `HILFE_TITEL`, `HILFE_TEXT` u. a.), `test/packs/klang-hilfen.test.js` (19 Tests), CSS-Abschnitt „Hören 2: Hilfen“, je eine Zeile in `sw.js` und `src/mebis-paket.js` (CACHE unverändert -28)
- 5cee333 – PLAN „Umgesetzt AP 3a“, ARCHITEKTUR, schärferer Import-Test aus der Gegenprobe
- d8f9a2c – Fable-Befunde B1, C1–C5 behoben (nur Test und PLAN), C6/C7 notiert, PLAN „Geprüft AP 3a“

## Abweichung
- CSS „Hören 2: Hilfen“ steht **vor** „Hören 2: Schritte“ (nicht danach), weil `klang-kern.test.js` „Schritte“ direkt vor „Hören: Baukasten“ verlangt. Reihenfolge für AP 3b im PLAN festgelegt: Kadenz → Vorführung → Hilfen → Schritte → Hören: Baukasten.

## Tests (aus den Läufen)
- `npm test` 1449/0 (vorher 1430); 55 Testdateien einzeln mit `timeout 120`: 0 rot
- `vergleich.mjs 94c6d11`: 656 Runden, 28142 Zustände, 0 Unterschiede
- Gegenproben Bau: 30/30 rot (nach einem neuen Test); Fable: 26 Mutationen, 20 rot, 6 grün → B1, C2–C4 → nach Korrektur alle 5 Fälle rot
- Bildprüfung nur Chromium (Hilfen in die Seite gesetzt, 320/420 px, hell/dunkel): nichts über den Rahmen. `ueberlauf.mjs` nicht nötig (Paket noch nicht registriert). WebKit hier nicht installiert → [OFFEN] AP 6b

## Fable: A0 B1 C7
- B1 Leitton/Septime-Knöpfe durften unbemerkt zusammen klingen → Test; C1–C4 Tests geschärft; C5 PLAN eindeutig
- C6 zwei ▶-Knöpfe 31 × 28 px je Zeile bei 320 px knapp → AP 6b / Sandra
- C7 Schema „I – IV – V – I“ unter den Beispielen der Stufe 7 könnte eine Antwort nahelegen → Sandra
- Musiktheorie in allen 15 Tonarten ohne Befund (D7, Leitton, Septime, IV/V, Schreibweise)

## Nachprüfung der Korrektur
- Keine eigene Fable-Nachprüfung (nur Test- und Plan-Änderungen); Gegenproben belegen die Korrektur.
