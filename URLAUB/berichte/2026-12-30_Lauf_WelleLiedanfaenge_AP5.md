# Lauf 30.12.2026 20:20–21:35 KL – Welle „Liedanfänge“ AP 5 „Skripte, Cache, Doku“

Zweig `welle-liedanfaenge`, Basis 39bd98d, Ende 0ea8fad (gepusht). Nichts live, `main` unverändert 684f0bf.

## Bau (Opus-Bauer)
- 749b412 `CLAUDE.md` „Stand“: Zeile zur Welle im Wortlaut des PLAN (Koordinator), nicht „live“
- ca51444 Cache `notenheld-v0.2.0-30`; README, KONZEPT, THIRD_PARTY; Tests in `texte.test.js` und `sw.test.js`; drei Cache-Tests „mindestens 29“ (geändert, markiert)
- 54f05bb Skripte: `spiel.mjs` (`liederProbe`, `LIEDER_VIEW`, `liederDiff`), `ueberlauf.mjs` (`liederStates`, `NUR_LIEDER=1`), `pruefung.mjs` (Ziel `/tmp/notenheld-pruefung-wlied/`, Szene „lieder“); `screens.test.js`
- 6b77f90 ARCHITEKTUR, 2d28f7b PLAN „Umgesetzt AP 5“ + HANDOFF, abc1eac Zahlen des vollen `pruefung.mjs`-Laufs
- Abweichung vom Plan: Der Doku-Wortlaut „Liedbeispiele stehen im mebis-Lernpaket von selbst in mebis“ wurde nicht übernommen, weil er mit `LIEDER_IN_MEBIS` false unwahr wäre (Fable C8 aus AP 4). Ein Test bindet die Sätze an die Konstante.

## Prüfung Fable: A0 B1 C6
- B1 Probe-Text „ohne Leerzeichen“ enthielt Bindestriche und prüfte daher kein unteilbares Beispiel → neuer Text ohne Umbruchstelle, Abbruch im Skript; CSS-Gegenprobe ohne `overflow-wrap` 9/8 Treffer, mit CSS 0
- C1 Test gegen „Live:“ in der Stand-Zeile, C2 Erlaubt-Liste der mebis-Sätze, C3 Skripttest „Feld mit Meldung“, C4 Satz zur geladenen Sicherung im Lernpaket (Entwurf, Test Laden → Schreiben → Neustart), C5 „gemeinfrei (nicht rechtlich geprüft)“, C6 Kleinigkeiten
- Nacharbeit b124056, 0ea8fad; nicht erneut geprüft (Fable prüft nach, NACHPRUEFUNG)

## Zahlen (aus den Läufen dieses Laufs)
- `npm test` 1617/1617 (vorher 1606), 59 Dateien einzeln mit `timeout 120`: 0 rot
- `node docs/screens/vergleich.mjs 684f0bf`: 720 Runden, 16 mit Unterschieden, je Paket hoeren 16
- `ueberlauf.mjs --selftest` ok; `NUR_LIEDER=1` 320 und 420 px je 0 Treffer, 0 Überlappungen, 0 Konsolenfehler
- `pruefung.mjs` voll (vor B1): 2094 Bilder (1047 × 2), 624 Teilbilder, 2705 s, keine Fehler; Hörprobe 140 Klänge vor / 126 nach der Antwort, 1802 Töne, 96 Klicks gegen `hearEvents`; Szene „lieder“ nach B1: 16 Bilder, 104 Teilbilder
- Gegenproben in einer Kopie: 21 (Bau) + 10 (Nacharbeit), am Ende alle rot

## Offen
- AP 6 (volle Läufe, drei Motoren, Bilder, Hörprobe), danach die drei kleinen Änderungen
- [OFFEN Sandra] `LIEDER_IN_MEBIS`, `ZURUECKGESTELLT`, Texte T1–T24, neue Doku-Sätze (C4, C5)
