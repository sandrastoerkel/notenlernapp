# Lauf 2026-12-14 06:20 – 07:26 KL – Welle 15 E AP 3 „Karte der Schülerin und Dialog“

Zweig `welle-15e`, Basis 8e847cd, gepusht bis 0f48583. Koordinator Opus, Bau Opus, Prüfung Fable (lief, mit Nachprüfung).

## Commits
- be93979 Karte mit Vorschlag der Lehrkraft (`#stLkInfo` K1/K2/K3, `#stLk`, Marke „Vorschlag“, kein `#stSuggest`), Dialog K6 über `uebernimmKlasse` (`app.js` ruft `setKlasse`/`clearKlasse` nicht mehr), eine CSS-Regel `.st-lk-info`, Tests
- 27a6dfc PLAN „Umgesetzt AP 3“ (C3 aus AP 1 entschieden: zwei Zählweisen bleiben, für jeden Link-Vorschlag gleich, Abweichung nur bei veralteter ID, als Test)
- 8dcda22 HANDOFF „Stand“; c4d6bcc Zahlen der Läufe in PLAN
- ee8e360, 11faa58 Nacharbeit Fable B1 (Zahl in K3 über alle Zustände), C2 (Vergleichsstand per SHA-256), C3 (`#stLk` baut die Karte neu, Verhaltenstest)
- 0f48583 PLAN „Geprüft AP 3“, LESSONS (Folgen-Tests bedienen Schalter in beide Richtungen; bestehende Lehre, Zähler 4), HANDOFF

## Zahlen (aus den Läufen dieser Sitzung)
- `npm test` 1249 → 1261 (Bau) → 1262/1262 (nach Nacharbeit); 49 Dateien einzeln, 0 rot (Bau, Fable, Nacharbeit, Fable-Nachprüfung)
- `vergleich.mjs cd64699`: 592 Runden, kein Unterschied (Bau, Fable, Nacharbeit)
- `ueberlauf.mjs` 320: 0 Treffer / 0 Überlappung / 0 Konsolenfehler; 420: 0/0/0 (je ein Lauf, kein Abbruch bei `:743`; nach der Nacharbeit nicht wiederholt, nur Tests und Doku geändert)
- Gegenproben Bau 34/34 rot; Fable 31 → 30 rot, 1 grün (M03 → B1); nach Nacharbeit Fable 8/8 rot
- Bilder 320×640 und 1280×720 (Bau, Fable): Dialog mit T8+K6 passt bei 320 ohne Rollen, `#stLk` als Knopf erkennbar, 0 Konsolenfehler

## Geänderte Erwartungen
- `test/repeat.test.js`, Folgen-Test: `unlockAll` jetzt in beide Richtungen; die Prüfung „keine Aktion außer reset/merge schließt eine offene Stufe“ nimmt das Aufheben der Demo-Freischaltung aus (das schließt gewollt, was nur die Demo geöffnet hat; `src/views/home.js:27`, Verhalten seit jeher). Fable: berechtigte Berichtigung, verdeckt nichts.
- Sonst keine vorhandene Erwartung geändert (Fable: 0 entfernte/geänderte Assert-Zeilen im Bau).

## Prüfung Fable: bestanden mit Hinweisen, A0 B1 C8 → nach Nacharbeit A0 B0 C7 (+C9)
- B1 behoben: K3 zählte nur gesperrte **vorgeschlagene** Stufen richtig, ohne Test (Lage über „Alle Stufen öffnen (Demo)“ und Aufheben erreichbar)
- Offen: C1 K2 „andere Auswahl“ auch, wenn nichts angehakt ist (Text, Nachprüfung); C4 Zählweise K3 / Marke (Text, Nachprüfung); C5 `aria-live` schreibt auch bei gleichem Text (VoiceOver); C6 Satz zum bereinigt leeren Vorschlag in ARCHITEKTUR (AP 4); C7 `ueberlauf.mjs` misst die Karte mit Vorschlag noch nicht (AP 4); C8 Wortlisten-Test ohne englische Wörter und K6; C9 Lage aus B1 kommt im Folgen-Test nur 18-mal vor (Grenze 10)
- Bedingung „AP 2 nicht ohne AP 3 auf `main`“: erfüllt, T3 ist jetzt wahr und durch einen Test gebunden (`test/mebis-modus.test.js`)
- Bericht: `2026-12-14_Pruefung_Fable_Welle15E_AP3.md`

## Rückblick
Gut: Fable fand über einen erreichbaren Weg (Demo an/aus) eine Testlücke, die 34 eigene Gegenproben nicht abdeckten. Zeitfresser: Bau 39 min (zwei Überlauf-Läufe). Fehler aus der Prüfung: Folgen-Test schaltete einen Schalter nur in eine Richtung.
