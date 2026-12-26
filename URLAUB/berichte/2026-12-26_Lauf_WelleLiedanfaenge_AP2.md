# Lauf 2026-12-26 14:20 – 15:10 KL – Welle „Liedanfänge“ AP 2 „Spielstand-Feld `lieder` und Sicherung“

Cloud, Opus koordiniert. Wochenzählung bei Start (seit Fr 25.12. 20:00 KL, alle drei Repos): 8 Läufe.
Wahl: songwerk gesperrt (Sperre 12:20 KL), notenlernapp ältester Eintrag (08:20) vor tutti (10:20).

## Nachprüfung AP 1 (Fable, Korrektur 905df7b)
- **A0 B0 C2**: B1, C1, C3, C4, C5 behoben. 57 Abschrift-Zeilen gegen die Recherche-Liste wörtlich gefunden.
- Gegenproben N1–N11: 7 rot, 4 grün → C7 (drei Zahlen in Sätzen von `docs/LIEDANFAENGE.md` ungebunden, :22, :78, :128), C8 (Spalte „Grund“ der sechs offenen Lieder nur schwach gebunden). Beides nur Doku, offen.

## Bau AP 2 (Opus)
- 97ab336 Code/Tests, df34049 PLAN „Umgesetzt AP 2“ + ARCHITEKTUR.
- `src/lieder.js`: `KEINE_EIGENEN`, `eigeneOf`, `zeichenOk`, `fuegeHinzu`, `entferne`, `meldungEigen` (T12, Entwurf). `src/sicherung.js`: `STAND_FELDER` + `lieder`, `FELD_OK.lieder`, `SICHERUNG_FORMAT` 4. `src/store.js` `reset` behält `lieder`. `src/scorm.js` nur Kopfkommentar.
- Geänderte Erwartungen (markiert „geändert (Welle Liedanfänge, AP 2)“): `test/sicherung.test.js` :74, :901, :987, :1052, :1100 (Format 3 → 4), :1074, :1119 (→ `SICHERUNG_FORMAT`), :912 (Schleife mit 4), :1053, :1101 (`STAND_FELDER` + `lieder`), :262, :838 (`lieder` angehängt; :838 nennt der Plan nur im Absatz C-N2), :218 (über `STAND_FELDER`); `test/sicherung-faelle.js:155` (über `STAND_FELDER`); `test/scorm.test.js:129` (3 → 4).
- Abweichung: `FELD_OK.lieder` strenger als Plan §6 (lehnt doppelten Leerraum, Tab, geschütztes Leerzeichen ab = Form, die `fuegeHinzu` schreibt). `meldungEigen` liefert `""` für „platz“ und fehlgeschlagenes `entferne`.
- Gegenproben des Bauers: 34, alle rot (u. a. die drei aus Z8 und der Quelltext-Test C6). Grenze: Schreiben über einen Alias findet der C6-Test nicht (wie C-N2).

## Prüfung Fable AP 2: A0 B0 C6
- 18 eigene Gegenproben, 16 rot, 2 grün (M11 → C2, M12 → C1).
- C1 Länge nach NFC, C2 unbrauchbares Feld ersetzen, C3 Packtest mit schlecht packbaren Texten, C4 fremde Schlüssel, C6 Doku/Hinweis für AP 3 → eingearbeitet in edbc125, 7da42e3 (8 Gegenproben rot). Über den Hinweis hinaus: auch die Liste eines Platzes wird beim Hinzufügen/Entfernen bereinigt. Eine Erwartung geändert (Quelltext-Test C6, neue `reset`-Zeile, markiert).
- **C5 offen:** „Wirklich alles löschen?“ (`src/views/stats.js:239`) ist stärker als der Code, weil `reset` eigene Texte behält. Auf NACHPRUEFUNG; vor live klären.
- Die Korrektur edbc125 ist nicht erneut geprüft → nächster Lauf zuerst Fable-Nachprüfung.

## Zahlen (aus den Läufen dieses Laufs)
- `npm test`: vorher 1537/0, nach Bau 1554/0, nach Korrektur 1558/0 (Koordinator nachgelaufen: 1558/1558).
- 58 Testdateien einzeln mit `timeout 120`: 0 rot.
- `node docs/screens/vergleich.mjs 684f0bf`: 720 Runden, kein Unterschied (Bauer, Fable, Korrektur).
- Keine Browser-Läufe (keine sichtbare Änderung).

## Gepusht
- `welle-liedanfaenge` e76638e..7da42e3. Kein Push auf `main`.
