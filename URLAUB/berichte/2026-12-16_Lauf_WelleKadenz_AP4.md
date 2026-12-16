# Lauf 2026-12-16 22:34 KL (Duet-Kanal, Paket 4 von 8) – Welle Kadenz AP 4

**Arbeitspaket:** Welle Kadenz AP 4 „Hilfen, Vorführungen, Lerntafeln ‚Kadenz‘“ nach `docs/PLAN.md` Welle Kadenz §4 und §11 (ohne Registrierung in `PACKS`).
**Zweig:** `welle-kadenz` 8d9a616 → 81248a6 (gepusht). `main` unverändert (e933afe).

## Commits
- de7338e Hilfen, Vorführungen und Lerntafeln (`src/packs/kadenz-hilfen.js`, `src/packs/kadenz-demo.js`), CSS-Abschnitt „Kadenz“ (nur `kd-`)
- 74e3bfe Tests der Hilfen, `helpFrom` auch in Stufe 1 und 2 (Ces-Dur: ces' lag unter der Klaviatur)
- 20654d6 Tests der Vorführungen und Lerntafeln; C1 aus AP 3 (Z11 mit kleinen Tonnamen), C5 aus AP 3 (deutsche Namen)
- fe9d26a PLAN „Umgesetzt AP 4“, ARCHITEKTUR
- 81248a6 PLAN „Geprüft AP 4“, C3/C4 der Prüfung behoben

## Läufe
- `npm test`: vorher 1311/1311 (50 Dateien), nachher **1344/1344** (52 Dateien)
- jede Testdatei einzeln mit `timeout 120`: 52, 0 rot
- `vergleich.mjs e933afe`: 592 Runden, 25218 Zustände, 8 mit Unterschied – alle `dreiklang-13`, nur `helps` (aus AP 3, wie Plan)
- Gegenproben Bau 25/25 rot; Prüfer 18/18 rot

## Abweichungen vom Plan (Einzelheiten PLAN „Umgesetzt AP 4“)
- CSS-Abschnitt vor „Hören: Baukasten“ statt vor „Lehrkräfte: Tonarten“ (sonst `hoeren.test.js` rot)
- Vorführungen 5 und 7 in Breite `KADENZ_W` (394) statt Breite von `stufenReihe`
- Lerntafel 2: zwei Tabellen (Haupt-/Nebenstufen) **vorläufig ohne Messung**; Schalter `TAFEL2_GETRENNT`

## Prüfung
Unabhängiger Opus (Fable im Limit, prüft nach): **A0 B0 C4**, Bericht `2026-12-16_Pruefung_Opus_WelleKadenz_AP4.md`. C3, C4 behoben; C1 (Oktavlage in Vorführung 5) und C2 (Wort „Starttaste“ in Hilfe 3) offen, auf der Nachprüf-Liste.

## [OFFEN] Browser (im Duet-Kanal keine Test-Browser; vor `main`)
- Lerntafeln „Kadenz“ beide Schlüssel, 320/420 px, hell/dunkel, Chromium + WebKit; Tafel 2 bei vz 7 und 320 px (passt eine Tabelle?), Abstände der Symbole in der Zeile
- alle Bilder der Vorführungen 1/3/5/7 (Tonleiter mit 7 Vorzeichen), Aussehen `.kd-luecke`, Umbruch `kadenzSchema` bei 320 px, Hilfe-Klaviatur Ces-Dur im Violinschlüssel
- dazu weiter aus AP 3 (B1) und `ueberlauf.mjs` 320/420 nach der Registrierung (AP 6)
