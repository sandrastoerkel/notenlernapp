# Lauf 2026-12-13 18:20 KL – Welle 15 E, AP 1 „Kern: Link, Spielstand, Sicherung“

Zweig `welle-15e`, Basis e28e49b, Ende 37b852c (gepusht).

## Bau (Opus)
- a999211 Kern (`stoff=`-Link in `klasse.js`, `store.setKlasse` mit `klasse.stoff`, neue reine Funktionen in `repeat.js`, `sicherung.js` `klasseOk` + `SICHERUNG_FORMAT` 3, Kopfkommentar `scorm.js`)
- 7f07014 Tests Z1–Z4, Z6–Z9, Z11, Regel „ohne Hilfen“, höchstens 28 Stufen je Paket
- 422a464 Tests aus den Gegenproben; 24ba5aa PLAN „Umgesetzt AP 1“ + ARCHITEKTUR; 7c45fc8 Zahlen
- Geänderte Erwartungen: genau die 6 vorhergesagten (Format 3), je „geändert (Welle 15 E)“; Nacharbeit: Fallzahl der Z4-Tabelle 3×3×3×2 → 4×4×3×2 (zusätzlicher Vorschlag C, Grund B1)
- Abweichung Z11: Grenze ⌈n/3⌉ Runden gilt nur mit höchstens einer Ratestufe (`schritte-3`, `dreiklang-2`, `hoeren-2`, `hoeren-10`), sonst ⌈n/2⌉ (Ratestufen-Regel aus Welle 15 C); `stoffPlan` unverändert, dokumentiert
- Zusätzlich: bereinigt leerer Vorschlag hakt nichts an (sonst wäre die Auswahl gelöscht worden)

## Zahlen
- `npm test` 1237/1237 (vorher 1210); 49 Testdateien einzeln mit `timeout` 0 rot (Erbauer und Fable)
- `node docs/screens/vergleich.mjs cd64699`: 592 Runden, 25218 Zustände, 0 Unterschiede
- Gegenproben Erbauer 45/45 rot (im ersten Lauf 1 grün → Test ergänzt)
- Browser-Läufe nicht nötig: keine Ansicht, kein HTML/CSS geändert; Cache bleibt -25

## Prüfung (Fable)
- bestanden mit Hinweisen, A0 B1 C6 – Bericht `2026-12-13_Pruefung_Fable_Welle15E_AP1.md`
- 25 eigene Mutationen: 20 rot, 5 grün (M6/M23 Lücke B1, M20 C1, M19/M24 gleichwertig)
- Nacharbeit 37b852c: B1 (gleich große, verschiedene Vorschläge getestet), C2 (Z11-Verweis); M6/M23 danach 2/2 rot; `npm test` 1237/0, 49 Dateien 0 rot
- Offen: C1, C4, C5, C6 (später), C3 in AP 3
