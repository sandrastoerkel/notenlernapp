# Lauf 2026-12-20 16:20 – 16:58 KL – Welle „Hören 2“ AP 3b Vorführungen und Lerntafeln

Cloud, Opus koordiniert; Bau: Opus-Agent; Prüfung: Fable.

## Gebaut (Zweig `welle-hoeren2`, gepusht)
- 2ad8331 – `src/packs/klang-demo.js` (Vorführungen 3, 5, 7: `intervallDemo`, `aufloesungDemo`, `kadenzDemo`; `boards()`, `boardHtml`, `mountBoard`, `TAFELN`; sechs Tafeln mit `data-kl-board`, kein `data-demo-board`), `test/packs/klang-demo.test.js` (16 Tests), CSS „Hören 2: Vorführung“ (nach „Kadenz“, vor „Hören 2: Hilfen“), je eine Zeile in `sw.js` und `src/mebis-paket.js` (CACHE unverändert -28)
- 2e878f8 – PLAN „Umgesetzt AP 3b“ (Festlegungen, Entwurfstexte), T51 nachgetragen, ARCHITEKTUR
- a4eaf38 – Fable-Befunde B1–B3, C1 in den Tests behoben (Modul unverändert), PLAN „Geprüft AP 3b“

## Festlegungen, die der Plan offen ließ (Einzelheiten PLAN „Umgesetzt AP 3b“)
- Vorführung 3: fünf Bilder; Vorführung 5: sechs Bilder des Plans + Ergebnisbild (die Tonika klingt im Ergebnis, weil `demo.js` je Bild nur einen Akkord erlaubt); Vorführung 7: vier Bilder, Ergebnis mit „Das ist die einfache Kadenz.“ bei I – IV – V – I
- Tafel 3: Knopf-Aufschriften aus Hilfe 5 (kein neuer Text); T51 = helpText 5 bzw. 7
- Keine vorhandene Testerwartung geändert

## Tests (aus den Läufen)
- `npm test` 1465/0 (vorher 1449); 56 Testdateien einzeln mit `timeout 120`: 0 rot (vor der Test-Schärfung; danach die geänderte Datei einzeln grün und `npm test` 1465/0 erneut)
- `vergleich.mjs 94c6d11`: 656 Runden, 28142 Zustände, 0 Unterschiede (Bau und Fable)
- Gegenproben Bau 50/50 rot; Fable 20 Veränderungen, 8 rot / 12 grün → nach Korrektur 12/12 rot
- Bildprüfung nur Chromium (Tafeln in der App, 320/420 px, hell/dunkel): nichts über den Rahmen, keine Konsolenfehler. WebKit hier nicht installiert → [OFFEN] AP 6b. `ueberlauf.mjs` nicht nötig (Paket noch nicht registriert)

## Fable: A0 B3 C4
- B1 Verdrahtung der Tafeln 2/4/6 ungeprüft → Test; B2 Vorführung 3: Zahlen, Klammer, Klaviatur ungeprüft → Tests; B3 „?“ über leeren Säulen und 44-px-Regel ungeprüft → Tests; C1 drei CSS-Regeln → Tests
- C2 Vorführung 5 Bild 6 leuchtet „2 · Stimme“, ohne die Stimme zu nennen → Sandra
- C3 Vorführung 7 Bild 3 ohne Hör-Anker außer bei IV → V → Sandra (nicht gebaut)
- C4 längster Satz 95 Zeichen (Cis-Dur) → in AP 6b messen
- Musiktheorie in allen 15 Tonarten ohne Befund (Auflösungen, Folgen, Intervalle, Schreibweise)

## Nachprüfung der Korrektur
- Keine eigene Fable-Nachprüfung (nur Teständerungen); die 12 Gegenproben belegen die Korrektur.
