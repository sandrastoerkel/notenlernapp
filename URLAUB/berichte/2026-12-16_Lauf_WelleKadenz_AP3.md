# Lauf 2026-12-16 21:51 KL (Duet-Kanal, Paket 2 von 8) – Welle Kadenz AP 3

**Arbeitspaket:** Welle Kadenz AP 3 „Nachträge Dreiklänge 13 und ‚B für H‘“ nach `docs/PLAN.md` Welle Kadenz §9 und §11.
**Zweig:** `welle-kadenz` 9f003d7 → 8d9a616 (gepusht). `main` unverändert (e933afe).

## Bau (Opus)
- e5bf009: `leittonHilfe()` in `src/packs/dreiklang-hilfen.js` (zugeklapptes `<details class="dk-hilfe-leitton">`, Titel „Noch ein Weg: der Leitton“, Satz + Zusatz, ohne Beispiel mit Tonart), `H[13].helpTable` = `symbolZeile() + leittonHilfe()`, `B_FUER_H` in `src/packs/noten-demo.js` (Tafel „Vorzeichen ♯ und ♭“, beide Schlüssel), CSS nur `.dk-hilfe-leitton` (Tokens), 3 neue Tests.
- 628dcc2: PLAN „Umgesetzt AP 3“, ARCHITEKTUR.
- 8d9a616: PLAN „Geprüft AP 3“, C2 (Klassenname im Plan nachgetragen).
- Abweichung vom Plan: Klasse `dk-hilfe-leitton` statt `dk-leitton` (`test/css.test.js:251` verlangt den Vorsatz `dk-hilfe-`). Wortlaute unverändert.
- Geänderte Erwartungen (nur strenger): `test/packs/dreiklang.test.js:104` (markiert), Liste `ALLE` und Tag-Zählung in `test/packs/dreiklang-hilfen.test.js`.

## Zahlen
- `npm test`: 1311/1311 (vorher 1308).
- 50 Testdateien einzeln mit `timeout 120`: 0 rot.
- `vergleich.mjs e933afe`: 592 Runden, 25218 Zustände, 8 mit Unterschied, alle `dreiklang-13`, nur Feld `helps` (wie erwartet).
- Gegenproben: Bau 13/13 rot, Prüfer 14/14 rot.

## Prüfung
Fable im Limit (bis 18.12. 20:00 KL) → unabhängiger Opus ersatzweise: **bestanden mit Hinweisen, A0 B1 C5**. Bericht `2026-12-16_Pruefung_Opus_WelleKadenz_AP3.md`. Fable prüft nach.

## [OFFEN]
- Test-Browser: `node $(npm root -g)/playwright/cli.js install chromium webkit firefox` → „Failed to download Chrome for Testing 153.0.8010.12 (playwright chromium v1243) … Download failure, code=1“ (Download-Adresse in diesem Container gesperrt). Deshalb B1 offen: Hilfe 13 bei 320 px (Chromium, WebKit) auf-/zuklappen, Breite ab 600 px, Tafel „Vorzeichen“ bei 320 px, `ueberlauf.mjs` 320/420. Muss vor einem Push auf `main` laufen (in einem Lauf mit Browsern, z. B. die Routine).
