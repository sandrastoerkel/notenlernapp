# Lauf 2026-12-21 22:20 – 2026-12-22 00:15 KL – Welle „Hören 2“ AP 6b Läufe, Bilder, Hörprobe

Cloud, Opus koordiniert; Bau/Messung: Opus-Agent; Prüfung: Fable (Bericht `2026-12-22_Pruefung_Fable_WelleHoeren2_AP6b.md`).

## Commits (Zweig `welle-hoeren2`, gepusht, nicht live)
- 2386155 – „Umgesetzt AP 6b“ begonnen (Zahlen vor den langen Läufen)
- f10e9d3 – Zahlen `ueberlauf`, `mebis`, `vorschlag`, Messungen, Hörprobe
- ac858d4 – `pruefung.mjs`, Bilder, Befunde S1–S6, HANDOFF „Stand“
- dd6a632 – „Geprüft AP 6b“ (Koordinator), Korrektur-AP 6c festgelegt
Kein App-Code geändert. README-Bilder nicht neu (start-/lernen-* pixelgleich; übrige außerhalb des Umfangs).

## Läufe (Motoren: Chromium 158, WebKit 26.6, Firefox 155 – nach `/opt/pw-browsers` installiert)
| Lauf | Ergebnis | Code | Dauer |
|---|---|---|---|
| `npm test` Anfang / Ende | 1512/1512 | 0 | 119 s / 124 s |
| 57 Dateien einzeln (`timeout 300`) | 0 rot | – | ca. 115 s (Fable: 138 s) |
| `vergleich.mjs 94c6d11` | 656 Runden, 0 Unterschiede (neu nur `klang-1…8`) | 0 | 10 s |
| `ueberlauf` 320 | 0 Treffer, 0 Überlappungen, 3 Startkarten-Befunde (als „Konsolenfehler“ gezählt) | 1 | 1459 s |
| `ueberlauf` 420 | 0/0/0 | 0 | 1442 s |
| `mebis` 3 Motoren | je 105 ok / 0 | 0 | 385 s |
| `vorschlag` 3 Motoren × 320/420 | 0 Abweichungen | 0 | 135 s |
| `pruefung` (voll, Chromium) | 2078 Bilder + 514 Teilbilder, keine Fehler | 0 | 2645 s |
Hörprobe der Skripte ohne Abweichung (320: 107 vor/124 nach; 420: 107/123; pruefung: 140/126).

## Messungen
- Startkarten 320 × 640 (Grenze 580): mit Empfehlung erster Knopf Stufe 3/4/5 unten 609/590/594 (**S1**); ohne Empfehlung alle acht im ersten Bildschirm; ohne Web Audio ohne Empfehlung Stufe 3/5/6 596/601/582 (S2b); ohne Web Audio mit Empfehlung Hinweissatz unter 580 (S2). 420 × 640 alles im Bild.
- Antwortknöpfe: Stufe 4 dritte Zeile 594 (320) / 604 (420) (**S3**); Stufe 8 vier Folgen zweispaltig einzeilig, unten 467.
- QR Version 10 (189 Zeichen, 57 Module): 320 px 254 px, drei OpenCV-Leser lesen bei Dichte 1–3; Druck-Medium 2/3.
- `#tVzNote` 320 px: 254 × 79, kein Überlauf.
- Bilder: Zeilen nach der Antwort in allen genannten Tonarten im Rahmen (hell/dunkel, Chromium/WebKit); Sekunden Stufen 1–4 lesbar; neun Pakete, zehn Reiter ok. C-Befunde S4 (Ringe überlappen in Vorführung 5 Bild 6), S5 (Umbruch „C-“/„Dur“), S6 (`.demo-say` 3 Zeilen Cis-Dur), C6 (▶ 31 × 28 px in der Hilfe), C5b (Hilfe Stufe 5 nicht als Beispiel erkennbar).

## Hörprobe rechnerisch (Opus ersatzweise)
`TONE_VOL` 0,22; vier Töne 4·0,22/√4 = 0,44 gegen Dur-Dreiklang 0,381 (+1,25 dB); höchste Summe über alle Aufgaben 0,44; MIDI 54–80; Klänge nacheinander überlappen nach Nennwert nicht. Klang selbst: [OFFEN Hörprobe Sandra].

## Fable: A0 B2 C11 → kein Push auf `main`
B1 = S1 (Akzeptanzkriterium 4), B2 = S3 bei 320 px → Korrektur-AP 6c (nur Texte `src/packs/klang.js`).

## [OFFEN]
Hörprobe am Gerät, echtes Safari/iPhone, QR-Code im echten Druck; Browser in `/opt/pw-browsers` nach Container-Neustart neu installieren (`node /opt/node-tools/node_modules/playwright/cli.js install webkit firefox`, ca. 1 min).
