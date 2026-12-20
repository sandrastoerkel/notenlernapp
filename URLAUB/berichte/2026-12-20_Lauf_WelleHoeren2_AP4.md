# Lauf 2026-12-20 22:20 – 23:04 KL – Welle „Hören 2“ AP 4 Stufen

Cloud, Opus koordiniert; Bau: Opus-Agent; Prüfung: Fable.

## Gebaut (Zweig `welle-hoeren2`, gepusht)
- 8d357d9 – `src/packs/klang.js` (8 Stufen, Paket `klang` „Hören 2“, noch **nicht** in `PACKS`), `test/packs/klang.test.js` (30 Tests), je eine Zeile in `sw.js` und `src/mebis-paket.js` (CACHE unverändert -28)
- 5e6d511 – PLAN „Umgesetzt AP 4“, ARCHITEKTUR
- fc6e17e – Fable B1, C3, C4 behoben (Test der gewichteten Auswahl mit `notes`, `helpMarks` in 5–8, Kommentar umbrochen)
- 481f6d5 – PLAN „Geprüft AP 4“

## Festlegungen ohne Sandra (Einzelheiten PLAN „Umgesetzt AP 4“)
- `pick` meidet in 5–8 zusätzlich denselben Grundton mit derselben Stimme/Folge direkt nacheinander (Cis/Des, Fis/Ges, H/Ces; AP 2 C2)
- Weiches Trennzeichen in „Dominantseptakkord“ (Titel 5/6, Hinweis 5, Untertitel), geschützte Leerzeichen „IV. Stufe“/„V. Stufe“, Folgen mit `FORMEL_STRICH`
- Bei zwei Schritten gelten Antwort und Knöpfe des letzten Schritts (wie Hören 7/9); zwei Spalten nur in 4 und 8; `helpMarks` nur in 1–4
- Keine neuen Entwurfstexte (alle aus PLAN §10 bzw. Hören 5–8); keine vorhandene Testerwartung geändert

## Tests (aus den Läufen)
- `npm test` 1496/0 (vorher 1465; nach dem Bau 1495, nach B1 1496); 57 Testdateien einzeln mit `timeout 120`: 0 rot
- `vergleich.mjs 94c6d11`: 656 Runden, 28142 Zustände, 0 Unterschiede (Bau und Fable)
- Gegenproben Bau 38/38 rot; Fable 20 Veränderungen, 16 rot / 4 grün → nach Korrektur die 4 rot (4/4)
- Browser-Läufe nicht nötig (Paket nicht registriert); `ueberlauf.mjs` und Startkarten 320 × 640 → AP 6b

## Fable: A0 B1 C5
- B1 Zweig mit `ctx.notes` in `pick` nur zur Hälfte festgehalten → Test (behoben)
- C1 Hinweis 7 „Hör auf die zwei in der Mitte“, Schritt 1 spielt aber nur Tonika und zweiten Akkord → Sandra (Vorschlag unten)
- C2 Hinweis 6 „Septime einen Halbton abwärts“ gilt so nur in Dur (Paket nur Dur) → Sandra
- C3 `helpMarks` in 5–8 ohne Test → behoben; C4 lange Kommentarzeile → behoben
- C5 nach der Registrierung muss `texte.test.js` das Paket über `PACKS` erfassen (AP 5a/6b); „Richtig! aufwärts …“ klein nach „!“ → Sandra
- Musiktheorie ohne Befund: D7/Auflösungen in allen 15 Tonarten mit eigener Halbtonrechnung, 60 Kadenz-Folgen, Intervalle 1–4

## Nachprüfung der Korrektur
- Keine eigene Fable-Nachprüfung (nur Teständerungen und ein Kommentar); die 4 Gegenproben belegen die Korrektur.
