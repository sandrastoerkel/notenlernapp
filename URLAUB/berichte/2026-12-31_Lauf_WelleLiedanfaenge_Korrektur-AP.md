# Lauf 2026-12-31 08:20 – 09:25 KL – Welle „Liedanfänge“, Korrektur-AP

Cloud, Opus koordiniert; Bau ein Opus-Agent, Prüfung Fable. Nichts live (`main` unverändert 684f0bf, Cache -29).
Wochenzählung bei Start: 23 Läufe seit Fr 25.12.2026 20:00 KL (ohne diesen).

## Gebaut (Zweig `welle-liedanfaenge`, gepusht)
- 815c358 App, Tests, Skripte: K1 Meldezeile direkt unter Feld/„Hinzufügen“, T11a darunter (mit dem Formular ein- und
  ausgeblendet), Meldung wird ins Bild gerollt (`nearest`); K4 voller Platz: nur „Hier steht kein Lied.“ (T21), „Eigenes
  Beispiel“ öffnet kein Feld, Meldung „voll“ (T12) sofort – nur vorhandene Texte; `#tVzNote` ein „Ebenso …“-Satz;
  T2 neu (Entwurf); `ueberlauf.mjs`/`pruefung.mjs` am vollen Platz angepasst.
- bf9becc README-Bilder neu (12, `screenshots.mjs`).
- deef0cb, 645f12f PLAN „Umgesetzt Korrektur-AP“, HANDOFF, ARCHITEKTUR, Zahlen.
- 944d102 PLAN „Geprüft Korrektur-AP“, ARCHITEKTUR `#tVzNote` (Fable C1).
- K2, K3: kein Code, Fragen an Sandra. Vorsichtige Variante unverändert (`LIEDER_IN_MEBIS` false, `ZURUECKGESTELLT`).
- Cache bleibt -30 (noch nicht live, keine Datei dazu).

## Läufe
- `npm test` 1617 → 1623/0 (Bauer; Prüfer in Kopie 1623/0; Koordinator auf 944d102 1623/0).
- 59 Testdateien einzeln: 0 rot.
- `vergleich.mjs 684f0bf`: 720 Runden, 16 mit Unterschieden (nur `hoeren-5`/`-7`, `helps`, erwartet).
- `ueberlauf.mjs` Selbsttest ok; 320 px dunkel 0/0/0 (1462 s), 420 px hell 0/0/0 (1453 s), nur Chromium.
- `vorschlag.mjs` drei Motoren 0 Abweichungen.
- Messskript K1/K4 (Chromium, WebKit 26.6, Firefox 155; 320/420; hell/dunkel): 300 ok, 0 abweichend.
- Kontrast `--muted`: hell 5,57 / dunkel 6,67 auf `--surface` (Tafel, Hilfen), alle Flächen ≥ 4,92.
- `pruefung.mjs` nicht gelaufen [OFFEN].

## Prüfung Fable: push-bereit A0 B0 C7
108 eigene Prüfungen im ungünstigsten Fall (Knopf 4 px über der Leiste) alle ok; 19 Gegenproben alle rot.
C1 behoben (ARCHITEKTUR). C2 Screenreader sagt gleiche Meldung beim zweiten Tippen nicht neu an [OFFEN, später].
C3–C5 als Fragen an Sandra (FRAGEN, NACHPRUEFUNG). C6 ungünstigster Fall bei Gelegenheit in `ueberlauf.mjs`. C7 Doku-Hinweise.

## Nächstes
Gesamtprüfung der Welle „Liedanfänge“ (drei Perspektiven) mit `pruefung.mjs`; danach nur mit Sandras Ja nach dem 03.01.2027 auf `main`.
