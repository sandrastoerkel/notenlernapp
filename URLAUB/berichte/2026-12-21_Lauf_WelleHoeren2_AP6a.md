# Lauf 2026-12-21 16:20 – 17:10 KL – Welle „Hören 2“ AP 6a Skripte, Cache, Doku

Cloud, Opus koordiniert; Bau: Opus-Agent; Prüfung: Fable (Bericht `2026-12-21_Pruefung_Fable_WelleHoeren2_AP6a.md`).

## Gebaut (Zweig `welle-hoeren2`, gepusht, nicht live)
- 17d4559 – Skripte mit Paket „Hören 2“: `ueberlauf.mjs` (`KLANG_MIT_VZ`, statKeys, Lerntafeln; `START_CARDS`/`FIRST_SCREEN` mit allen Stufen von „Hören 2“ – nicht im Plan, für die Messung in AP 6b), `pruefung.mjs` (Szene „hoeren2“ mit eigenen Bausteinen `klangScenes`/`stepShots`, je Schritt Bild vor und nach der Antwort, Ziel `/tmp/notenheld-pruefung-whoeren2/`), `vorschlag.mjs` (45 Stufen, Abbruch wenn `STOFF_IDS` nicht zu `PACKS` passt), `screenshots.mjs` (Prüfung Pakete/Reiter), `spiel.mjs` (Zähler `HOERPROBE_STAND.folgen`); `test/screens.test.js`
- 24031f6 – `sw.js` `CACHE` = `notenheld-v0.2.0-29`, Test in `test/sw.test.js`; Kommentare `src/klasse.js`, `src/store.js` (Rest C4 aus AP 5b)
- 62c5466, 85cbd7e – PLAN „Umgesetzt AP 6a“, README, KONZEPT, ARCHITEKTUR, HANDOFF; Zahlen des Probelaufs
- a685086 – Fable B1 (Test: Cache-Nummer im README = `sw.js`), C2, C3 (Abbrüche mit Test), C5a (Kommentar `klang-hilfen.js`); PLAN „Geprüft AP 6a“; Regelvorschlag in LESSONS

## Geänderte Testerwartungen (alle markiert, keine gelockert)
1–5 `test/screens.test.js`: `START_CARDS`/`FIRST_SCREEN` mit „Hören 2“; Ziel `-whoeren2`; Zeile `VZ_LEVELS` mit `KL_VZ`; `[DK, KD, KL]` und `klKeys`; Szene „kadenz“ nicht mehr die letzte (jetzt „hoeren2“).
6–8 Je ein Test „CACHE unverändert“ in `test/packs/klang-hilfen.test.js`, `klang-demo.test.js`, `klang.test.js` erwartet `-29` statt `-28` (Grund: die Zeile `CACHE` ändert sich laut Plan in AP 6a; die Dateizuordnung des Plans nannte diese Stellen nicht – Fable C1).

## Tests
- `npm test` 1511/1511 nach Bau, 1512/1512 nach Korrektur (vom Koordinator nachgelaufen: 1512/0)
- 57 Testdateien einzeln mit `timeout 120`: 0 rot (Bau, Fable, Korrektur)
- `vergleich.mjs 94c6d11`: 656 Runden, kein Unterschied, nur neu `klang-1` … `klang-8` (Bau, Fable, Korrektur)
- Gegenproben: Bau 28/28 rot; Fable 9/12 rot (3 grün → B1, C2, C3); nach Korrektur 3/3 rot
- `ueberlauf.mjs --selftest` durch; Probelauf `pruefung.mjs` nur Szene „hoeren2“: 288 Bilder, Code 0, 403 s; Hörprobe 76 Klänge vor der Antwort (60 Klangfolgen), 64 danach, ohne Abweichung
- Volle Browser-Läufe (`ueberlauf` 320/420, `mebis`, `vorschlag` in drei Motoren): AP 6b

## Fable: A0 B1 C6
- B1 Cache-Nummer im README ohne Test → behoben
- C1 drei Cache-Tests in fremden Dateien erwarten genau -29 → werden beim nächsten Cache-Schritt rot; Regelvorschlag LESSONS
- C2, C3 Abbrüche ohne Test → behoben
- C4 übrige Erwartungen in Ordnung
- C5 Stufe 5: Hilfen zeigen ein festes Hörbeispiel (C-Dur bzw. G-Dur), nicht die Tonart der Aufgabe; (a) Kommentar behoben, (b) nicht als „Beispiel“ gekennzeichnet → AP 6b / Sandra
- C6 Doku gegen Code nachgerechnet: stimmt (9 Pakete, 90 Stufen, 45 im Kasten, 10 Reiter)

## Umgebung
Playwright: nur `@playwright/mcp` global; Lauf mit `NODE_PATH=/opt/node-tools/node_modules CHROME=/usr/bin/google-chrome`.
