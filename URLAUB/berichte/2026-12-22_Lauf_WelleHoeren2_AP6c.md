# Lauf 2026-12-22 04:20 KL – Welle „Hören 2“, Korrektur-AP 6c

Zweig `welle-hoeren2` dd6a632 → 329aa1e (gepusht, nicht live). Opus koordiniert, Opus-Bau, Prüfung Opus ersatzweise (Fable im Limit bis 25.12.2026, 20:00 KL) – **Fable prüft nach**.

## Commits
- 9764007 Texte und Tests (`src/packs/klang.js`, `test/packs/klang.test.js`)
- 66619c0 PLAN „Umgesetzt Korrektur-AP 6c“ (dazu §2, §3, §10, Tabelle T3–T18)
- a711030 Zahlen der langen Läufe, HANDOFF „Stand (22.12.2026)“
- 329aa1e PLAN „Geprüft Korrektur-AP 6c“

## Texte (Entwurf, Nachprüf-Liste)
| Stufe | vorher | jetzt |
|---|---|---|
| 3 Hinweis | (gleich Hören 7) „Erst der Abstand, dann genauer: Sekunden und Terzen gibt es klein und groß, Quarte und Quinte sind rein.“ | „Erst der Abstand, dann genauer: klein, groß oder rein?“ |
| 4 Titel | „Groß, klein, rein im Zusammenklang ohne Hilfen“ | „Groß, klein, rein zusammen ohne Hilfen“ |
| 5 Hinweis | „… dann die Tonika. Danach hörst du eine Stimme allein: …“ | „… dann die Tonika. Dann eine Stimme allein: Geht sie aufwärts oder abwärts?“ |
| 6 Hinweis | „… Welche Stimme hörst du?“ | „… Was hörst du?“ |
Hören 7 (live) unverändert (`git diff dd6a632..a711030 -- src/packs/hoeren.js` leer). Cache bleibt -29.

## Geänderte Testerwartungen (`test/packs/klang.test.js`)
- :111 Titel Stufe 4 – Grund B2 (Antwortknöpfe Stufe 4)
- :135 Hinweis 3 – Grund B1 (Startkarte 3)
- :137 Hinweis 5 – Grund B1 (Startkarte 5)
- :138 Hinweis 6 – Karte 6 knapp (575), ohne Web Audio 582 (S2b)
- :143 „Hinweis 3 = Hören 7“ ersetzt durch: Hören 7 wörtlich wie bisher + `notEqual` – nicht gelockert, strenger

## Läufe (Bau)
- `npm test` 1512/1512, Code 0 (zweimal)
- 57 Testdateien einzeln mit `timeout 600`: 0 rot (159 s; Protokoll nur der letzten Datei, Prüfer bestätigt 0 rot in 170 s)
- `vergleich.mjs 94c6d11`: 656 Runden, 0 Unterschiede (vom Prüfer bestätigt)
- `ueberlauf.mjs` 320: 0 Treffer/0 Überlappungen/0 Befunde, **Code 0**, 1446 s (vorher Code 1); 420: 0/0/0, Code 0, 1458 s
- Nur Chromium; WebKit/Firefox für diese Messungen nicht gelaufen [OFFEN]

## Messungen (Chromium, Grenze 580, unterer Rand erster Knopf)
| Karte | 320 mit Empfehlung (vorher) | 320 ohne Empfehlung, ohne Web Audio | 420 mit Empfehlung |
|---|---|---|---|
| 3 | 563 (609) | 550 | 538 |
| 4 | 563 (590) | 550 | 538 |
| 5 | 571 (594) | 578 | 558 |
| 6 | 552 (575) | 559 | 512 |
Antwortknöpfe Stufe 4: 320 px unten 566 (vorher 594), 420 px 604 (C, unverändert). Stufe 3: 320 Schritt 1/2 515/461, 420 553/499. Titel Stufe 4 Startseite 320 px 3 Zeilen (vorher 4). Statistik 320 px: Stufe 4 jetzt 6 Zeilen in 68 px Spalte (neu C). (Antwortknöpfe ohne Protokolldatei, C4.)

## Bilder
`2026-12-22_WelleHoeren2_AP6c_Bilder/` – Startkarten 3–6 bei 320 × 640 mit Empfehlung, Statistik 320 px.

## Prüfung
Opus ersatzweise A0 B0 C5, Bericht `2026-12-22_Pruefung_Opus_WelleHoeren2_AP6c.md`.
