# Lauf Welle Kadenz AP 7b „Läufe und Bilder“ (Cloud, Opus koordiniert)

Zeit: 2026-12-18 22:20 – 23:40 KL. Zweig `welle-kadenz` b49b71d → ef63721, gepusht (Fast-Forward). `main` unverändert e933afe (live, Cache -27).

## Umgebung
Playwright 1.63.0 (global); Chromium 158.0.8127.107 vorinstalliert; WebKit 26.6 und Firefox 155.0 in diesem Lauf mit `node $(npm root -g)/playwright/cli.js install webkit firefox` installiert (ging in der Cloud, anders als im Duet-Kanal). Alle drei starten headless.

## Commits (Opus-Bauagent, dann Koordinator)
- 922c154 README-Bilder `docs/screens/lernen-{hell,dunkel}.png`, `start-{hell,dunkel}.png` neu
- 592e782 PLAN „Umgesetzt AP 7b“ (Zahlen, Laufzeiten, Befunde K1–K4)
- dfa59ff HANDOFF „Stand (18.12.2026)“
- ef63721 PLAN „Geprüft AP 7b“ (Fable A0 B2 C7), B1 behoben, HANDOFF

## Läufe (aus den Logs des Laufs)
- `npm test` 1382/1382 (auch nach ef63721); 53 Dateien einzeln mit `timeout 120` 0 rot
- `vergleich.mjs e933afe`: 592 verglichen, 8 Unterschiede nur `dreiklang-13` `helps` (gewollt)
- `ueberlauf.mjs --selftest` in Ordnung; `BREITEN=320` und `BREITEN=420` je 0 Treffer, 0 Überlappung, 0 Konsolenfehler, je 1229 s; Kadenz-Startkarten 1–8 im ersten Bildschirm (320 × 640, Grenze 580)
- `vorschlag.mjs` Chromium/WebKit/Firefox × 2 Breiten: 0 Abweichungen (139 s)
- `mebis.mjs` je Motor 105 ok, 0 Fehler (385 s)
- `pruefung.mjs` 1656 Bilder + 494 Teilbilder, Ausgang 0 (2030 s)
- `screenshots.mjs` 12 Bilder; committet nur die 4 aus dem Umfang AP 7b

## Angesehen (Opus urteilt ersatzweise, Fable hat nachgesehen)
Kadenz-Zeile bei 320 px (Ces/Cis-Dur, beide Schlüssel, hell/dunkel): 262 px breit, Kopfhöhe 8,1 px, nichts abgeschnitten – klein, aber lesbar, kein Hindernis. Lerntafel 2 bei vz 7: zwei Tabellen bleiben. Startkarten 1–8, Reiter „Kadenz“, Startseite Jahrgang 5/6/7, „Für Lehrkräfte“ in WebKit 320 px, Dreiklänge 13 Leitton: ohne Befund.

## Prüfung Fable: A0 B2 C7
- B1 Zeile „Klang nach der Antwort“ ohne Log (eigenes Skript brach ab) → in PLAN auf [OFFEN] gesetzt (ef63721)
- B2 Vorschlag „geschütztes Leerzeichen vor dem Strich“ behebt die Umbrüche nicht → richtige Korrektur steht in PLAN „Geprüft AP 7b“ und ist das nächste Arbeitspaket
- C1–C7: Angaben aus Bildern ohne Log; README-Bilder 4 neu/8 alt (Frage); „?“ in der Lücke 6 px; weitere Stellen der Formel; `z. B.` auch in drei anderen Paketen; geänderte Testerwartungen bei `\u00a0` (Liste im PLAN); K4 Taste ces' = „H“ (Frage)

## Nächstes Arbeitspaket: kleines Korrektur-AP (nach PLAN „Geprüft AP 7b“)
1. Formel „I – IV – V – I“ ganz unteilbar (`\u00a0–\u00a0`) aus einer Konstante: `kadenz.js:183/231/233`, `kadenz-hilfen.js:25/37`, `kadenz-demo.js:195/200/298`
2. `.kd-hilfe-namen { text-wrap: balance }` (`css/style.css:918`)
3. `z.\u00a0B.` in `kadenz.js:222`
4. Geänderte Testerwartungen einzeln melden
5. Läufe: `npm test`, Dateien einzeln, `vergleich.mjs e933afe`, `ueberlauf` 320/420, Bilder Titel 8, Rückmeldung 7/8, Hilfen 7, Lerntafel 3 bei 320 px in Chromium und WebKit
Danach: Prüfung der ganzen Welle aus drei Perspektiven, bei A0 B0 Push auf `main` (Cache -28).

## [OFFEN]
`uhr40.mjs` nicht gelaufen; Vorführung 5 die 26 Fälle mit tieferem Akkord nicht einzeln angesehen; Fokus Stufe 5 nicht gemessen; eigene Prüfpunkte nicht in Firefox; iPhone (Sandra).
