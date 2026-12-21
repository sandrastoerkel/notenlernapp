# Prüfung Fable – Welle „Hören 2“ AP 6b (Läufe, Bilder, Hörprobe)

Ergebnis: bestanden mit Hinweisen – A 0 B 2 C 11 (Zweig `welle-hoeren2` a685086..ac858d4; nur lesend)

## 1. Diff gegen Protokolle
Nur `docs/PLAN.md` (+114) und `HANDOFF.md` (+4/−2), kein App-Code. Alle Tabellenzahlen gegen `/tmp/ap6b/` geprüft und gleich: `npm test` 1512/1512 (119 s, 124 s); `vergleich.mjs` 656/720 Runden, 0 Unterschiede; `ueberlauf` 320: 0 Treffer, 3 „Fehler“, Code 1, 1459 s; 420: 0/0/0, Code 0, 1442 s; `mebis` je Motor 105 ok; `vorschlag` 0 Abweichungen; `pruefung` 2078 + 514 Bilder, 2645 s; Startkarten 609/590/594 bzw. 596/601/582; Antwortknöpfe 594/604; QR Version 10, 57 Module, 189 Zeichen; `#tVzNote` 254 × 79.
Selbst nachgerechnet/-gemessen: `TONE_VOL` 0,22 (`src/audio.js:24`) → 0,44 / 0,381 / +1,25 dB; 57 Dateien einzeln 0 rot (138 s); Startkarten in Chromium reproduziert; README-Bilder `start-*`/`lernen-*` 0 Pixel verschieden. Messskripte leiten Stufen aus `packById("klang")`, `KLANG_MIT_VZ`, `VZ_WERTE` ab; Grenze 580; Stände über `fresh()`/`setKlasse`. Unbekanntes als [OFFEN].

## 2. Bilder
S1, S3, C5b, S4, S6 bestätigt. S3-Ursache: Stufe 4 hat dieselben sechs Knöpfe wie live „Hören 8“ (dort 566/577), aber eine Titelzeile mehr. C6 und S5 nicht im Bild nachgesehen.

## 3. Schweregrade, Live-Gang
- **B1 = S1:** Akzeptanzkriterium 4 nicht erfüllt; `ueberlauf` 320 Code 1. Kein Push.
- **B2 = S3 bei 320 px** (14 px unter der Leiste). Bei 420 × 640 nur C.
- **Korrektur-AP (nur Texte in `src/packs/klang.js`, Entwürfe):** Hinweis Stufe 3 „Erst der Abstand, dann genauer: klein, groß oder rein?“ (609 → 563); Titel Stufe 4 „Groß, klein, rein zusammen ohne Hilfen“ (590 → 563, Knöpfe rechnerisch 566); Hinweis Stufe 5 „Erst klingt der Dominant­septakkord, dann die Tonika. Dann eine Stimme allein: Geht sie aufwärts oder abwärts?“ (594 → 571; kürzer: „Erst Dominant­septakkord, dann Tonika. Danach eine Stimme allein: aufwärts oder abwärts?“ 548/555); Stufe 6 nach Wahl „… Was hörst du?“ (575 → 552). Werte aus DOM-Probe, nach der echten Änderung neu messen. Erwartungen `test/packs/klang.test.js` :111, :135–137, :143 mit Grund melden; „Hören 7“ (live) nicht anfassen. Danach `ueberlauf` 320 ganz (Code 0), Startkarten Ton an/aus/ohne Web Audio, Antwortknöpfe Stufe 4, Startseite und Statistik mit neuem Titel. Cache bleibt -29. Nicht in dieses AP: S2, S4, S5, S6, C5b, C6.

## C-Hinweise
1. S2b: ohne Web Audio, ohne Empfehlung Stufe 3/5/6 bei 596/601/582 – in Befundliste und HANDOFF nachtragen.
2. S3 bei 420 × 640: keine Maßnahme.
3. S4, S5, S6 richtig als C.
4. C5b: auf die Liste; „Beispiel in C-Dur“ wäre neuer Text.
5. C6: ▶-Abstand messen, bisher geschätzt.
6. Zahlen ohne Protokoll: „115 s“ Dateien einzeln, Pixelzahlen der README-Bilder (Fable mit Schwelle > 32: 10 137–16 694), `screenshots.mjs` 8 s.
7. `pruefung.mjs` lief auf f10e9d3, nicht 2386155.
8. Stufe 3 Schritt 2 der Antwortknöpfe nicht gemessen (erste Aufgabe einschrittig).
9. §13 „Titel … ohne Hilfen auf der Startseite bei 320 px“ nicht gemessen.
10. `ueberlauf.mjs` nennt Startkarten-Befunde „Konsolenfehler“ – Beschriftung später ändern.
11. Bestand: Zeile nur „,“ in „Dafür brauchst du“ (Hören 2 Stufe 5, live Hören 8).

## 4. Nachprüf-Liste
Fable formulierte die Ja/Nein-Fragen neu (übernommen in `NACHPRUEFUNG.md`).
