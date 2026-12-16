# Lauf Welle Kadenz AP 6 „Einbindung“ (Duet-Kanal, Paket 6 von 8)

Zeit: 2026-12-17 00:03 – 00:50 KL (16:03 – 16:50 UTC, 16.12.). Zweig `welle-kadenz` 4f08796 → bab86cd, gepusht. `main` unverändert e933afe.

## Gebaut (Opus-Bauagent)
- b3524ee: `kadenz` in `src/packs/index.js` zwischen `dreiklang` und `hoeren`; `LEARN_TABS` „Kadenz“ nach „Dreiklänge“; `src/klasse.js` Jahrgang 5/6 je 0, ab 7 alle 8 (Musisches Gymnasium gleich), `NEU_SEIT_W14 = ["hoeren","kadenz"]`, Quelle LehrplanPLUS Mu7 Lernbereich 4 als Kommentar (Zitate aus PLAN „Quelle“); `index.html` `#tVzNote` zweiter Satz „Ebenso für alle Stufen von „Kadenz und Akkordsymbole“.“ (Entwurf); fremde Testlisten (54 Marken „geändert (Welle Kadenz, AP 6)“).
- 8cda8c6: Tests Z8 (Sicherung mit Kadenz), Z9 (Stand ohne `dran.kadenz`), Lehrkraft-Seite; ARCHITEKTUR; in `ueberlauf.mjs`/`spiel.mjs` nur Beschriftungen aus `STOFF_IDS.length` (gehören laut Plan zu AP 7a, vorgezogen).
- 3f03a2f: PLAN „Umgesetzt AP 6“.
- Ausnahme nach Planregel: `kadenz-5` `q.answer` jetzt der Grundton (mit `q.note`, `namesOnly`), weil der Test über alle `PACKS` „jede Antwort hat einen Knopf im Namensraster“ rot war. Ablauf der Runde gleich (Prüfer: alter gegen neuen `kadenz.js` 656 Runden, 0 Unterschiede).
- `src/sicherung.js` unverändert (kein neues Feld, `SICHERUNG_FORMAT` 3).

## Zahlen (Node, Funktionen der App)
- 82 Stufen, 246 Sterne, 41 im Kasten (aus dem Code nachgezählt, wie Plan).
- Längster Link mit Voreinstellung 159 → 168 Zeichen, QR-Version 9. Jahrgang 6 eigene Auswahl 99/154 → 109/164 (9), Voreinstellung 170 → 180 (9), alle Stufen 258 → 277 (kein Code). Weit entfernte Pakete mit allen Stufen vorgeschlagen: bis 2 Pakete in einem Code (vorher 3).

## Läufe
- `npm test` 1376/1376; 53 Dateien einzeln mit `timeout 120` 0 rot.
- `vergleich.mjs e933afe`: 592 Runden verglichen, 8 Unterschiede nur Dreiklänge 13 Feld `helps` (wie AP 3–5); nur im neuen Stand kadenz-1 … -8.
- Gegenproben Bau 12/12 rot, Prüfer 4/4 rot.

## Prüfung (Opus ersatzweise, Fable prüft nach): A0 B0 C4
- C1 Beschriftung „Tonarten bei Stufendreiklängen und Dominantseptakkord“ nennt Kadenz nicht → NACHPRUEFUNG.
- C2 Kommentare `store.js` → bab86cd behoben. C3 ARCHITEKTUR „fünf alten Pakete“ → bab86cd behoben.
- C4 Verhalten nach F14 (alter Klassen-Link mit eigener Auswahl bekommt Kadenz 1–8; Vorschlag Jahrgang 7 mit kadenz-2/-6) → NACHPRUEFUNG.

## [OFFEN] Browser (im Duet-Kanal keine Test-Browser; für AP 7b)
- `ueberlauf.mjs` `BREITEN=320` und `BREITEN=420` mit dem neuen Paket
- Lernen, Reiter „Kadenz“ bei 320 px: waagrecht wischbar, kein Seitenüberlauf
- Startseite Jahrgang 7 (Kadenz 1–8 unter „Jetzt dran“), Jahrgang 5/6 unter „Darüber hinaus“
- „Für Lehrkräfte“ bei 320 px mit Zeile „Kadenz und Akkordsymbole“ und zweisätzigem Hinweis, auch WebKit
- `mebis.mjs` in Chromium, WebKit, Firefox
- dazu die Listen aus AP 3, 4, 5
