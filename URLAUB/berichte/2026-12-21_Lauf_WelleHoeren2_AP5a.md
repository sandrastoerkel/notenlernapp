# Lauf 2026-12-21 04:20 – 05:03 KL – Welle „Hören 2“ AP 5a Registrierung, Jahrgang, fremde Listen

Cloud, Opus koordiniert; Bau: Opus-Agent; Prüfung: Fable.

## Gebaut (Zweig `welle-hoeren2`, gepusht)
- 65e7f77 – `klang` in `PACKS` (nach `hoeren`), Reiter „Hören 2“ in `LEARN_TABS` (nach „Hören“), `src/klasse.js` (`klang` 0/4/8 in Jahrgang 5/6/ab 7, `NEU_SEIT_W14` um `klang`); fremde Testlisten in 26 Dateien, je markiert „geändert (Welle Hören 2, AP 5a)“ mit Grund
- a4715e8 – PLAN „Umgesetzt AP 5a“ (weitere Stellen, Messung, Gegenproben), PLAN §15 Messwerte, ARCHITEKTUR
- 12f3d72 – Fable C2, C3 behoben; PLAN „Geprüft AP 5a“

## Zahlen aus dem Code nachgezählt (stimmen mit dem Plan)
- 90 Stufen, 45 im Kasten, 270 Sterne, 18 Hörstufen; Kasten-Zähler 4608 und 9216 (9 Hörstufen im Kasten)
- Link-Längen (gemessen mit `linkFor`/`qrHtml`): längster dran-Link 168 → 176 (QR 9); Jahrgang 6 mit allen Stufen 164 → 173 (QR 9); längster Voreinstellungs-Link mit allen Stufen 180 → 189 (**QR 9 → 10**, Höchstversion, Kapazität 213)

## Abweichungen vom Plan (begründet in „Umgesetzt AP 5a“)
- `test/engine.test.js`: außer den zwei erlaubten Stellen drei weitere (Zahl der Vorführungen 38 → 41; `playChords`-Test ohne `klang`; zwei AP-1-Tests über `ALTE_PACKS`, dazu neue Prüfung der `data-chords`-Knöpfe, nach Fable C3 mit festen Zahlen je Quelle)
- Weitere fremde Stellen: „noch nicht in PACKS“ in den klang-Tests, dazu hoeren, hoeren-jahrgang, klasse, practice, home, stats
- `repeat.test.js` „nur Intervalle“: Eingabe um `klang: 0`, alte Erwartung bleibt; der Fall ohne `klang` ist eine eigene Erwartung (`… klang-2`)

## Tests
- `npm test` 1496/0 (Zahl der Tests gleich, nur Zusicherungen ergänzt); 57 Testdateien einzeln mit `timeout 120`: 0 rot (nach Bau und nach Korrektur)
- `vergleich.mjs 94c6d11`: 656 Runden verglichen, kein Unterschied; neu 720 Runden, „nur im neuen Stand: klang-1 … klang-8“ (Bau und Fable)
- Gegenproben Bau 15/15 rot; Fable 8/8 rot; Korrektur C3: 1/1 rot
- Browser-Läufe (`ueberlauf.mjs`, Startkarten 320 × 640, WebKit-Bilder): AP 6b

## Fable: A0 B0 C4
- C1 Ein vor dem Update verteilter Link mit `dran=hoeren:0` gibt jetzt `klang: 4` (Jahrgang 6) bzw. `klang-5 … 8` unter „Jetzt dran“ (Jahrgang 7 mit `hoeren:0,kadenz:0`), obwohl Hören abgewählt ist. Code folgt Plan Z9 („fehlender Schlüssel = Voreinstellung“) → Sandra; gebaut bleibt der Stand
- C2 ARCHITEKTUR „noch nicht registriert“ (4 Stellen) → behoben 12f3d72
- C3 neue Knopf-Prüfung nur mit Untergrenze → feste Zahlen je Hilfe/Tafel, 60 Aufgaben je Stufe → behoben 12f3d72
- C4 QR-Version 10 beim längsten Voreinstellungs-Link: Lesbarkeit am Beamer/im Druck → AP 6b
