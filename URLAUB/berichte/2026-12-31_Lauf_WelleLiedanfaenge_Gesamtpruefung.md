# Lauf 31.12.2026, 14:20 KL – Welle „Liedanfänge“: Gesamtprüfung und Nacharbeit

Cloud-Lauf, Opus koordiniert. Nichts live; `main` unverändert 684f0bf. Arbeitszweig `welle-liedanfaenge` 944d102 → ad5545f (gepusht).

## Ablauf
1. **Gesamtprüfung Fable** (drei Perspektiven, `git diff 684f0bf..944d102`): **A0 B1 C8**. Bericht `2026-12-31_Pruefung_Fable_WelleLiedanfaenge_gesamt.md`.
   - B1: Gruppen-Überschrift „Über die Quinte hinaus: Tritonus, …“ – der Tritonus (6 Halbtöne) liegt unter der Quinte (7).
   - Fable-Läufe: `npm test` 1623/1623; `vergleich.mjs 684f0bf` 720 Runden, 16 Unterschiede nur `helps` hoeren-5/7; 36/36 Liedeinträge gegen die Liste, Plätze aus Halbtönen nachgerechnet; 72 Versetzungen 0 Abweichungen; 6 Lieder am Permalink nachgelesen; 73 Gegenproben, 72 rot, 1 grün (→ C1); verbotene Wörter 107 Texte 0 Treffer; Szene „lieder“ eigener Lauf 18 Bilder, 11 angesehen.
   - Vorsichtige Variante (`LIEDER_IN_MEBIS` false, `ZURUECKGESTELLT`) durchgehend gebaut, je eine Konstante.
2. **Nacharbeit Opus** (5d42ea5 PLAN „Geprüft“, 345a3b3 Code+Tests, 57a65be PLAN/HANDOFF): Überschrift „Weitere Intervalle: Tritonus, Sexten, Septimen, Oktave“ (Entwurf T4), neuer Test Gruppen gegen Halbtöne, neuer Test `overflow-wrap` (C1). Geänderte Erwartung: `test/packs/hoeren-lieder.test.js` Z9 (Grund B1). Gegenproben 5/5 rot.
   - `npm test` 1625/1625; 59 Dateien einzeln 0 rot; `vergleich.mjs 684f0bf` 720/16 (nur `helps` hoeren-5/7); `ueberlauf.mjs` `NUR_LIEDER=1` 320 dunkel und 420 hell je 0 Treffer, 0 Überlappungen, 0 Konsolenfehler.
3. **Nachprüfung Fable 57a65be: A0 B0 C2 – push-bereit.** `npm test` 1625/1625; 4 Gegenproben, 3 rot von den neuen Tests, 1 nur über Z9 rot (N-C1). N-C2 (Datum in HANDOFF) behoben in ad5545f; `npm test` auf ad5545f 1625/1625.
4. **`pruefung.mjs` voll** (Koordinator, auf 944d102, also mit der alten Überschrift): 2096 Bilder (1048 Ansichten × 2), 652 Teilbilder, 2639 s, 0 Fehler im Log; Hörprobe 140 Klänge vor / 126 nach der Antwort ohne Abweichung. Bild 1048 (320 dunkel, Hören 7 mit vollen Beispielen) angesehen: nichts ragt über.

## Offen
- C2–C8 (siehe Bericht): C2/C3 Liste und Quellen-Doku, C4/C6/C7 → FRAGEN, C5 Rückmeldung bei Speicherproblem, C8 vorbestehend (mebis-Warnleiste verdeckt „Fortschritt zurücksetzen“ bei 420 × 900) – eigenes kleines Paket.
- Push auf `main` nur mit Sandras Ja nach ihrer Rückkehr; vorher ihre Entscheidungen zu `LIEDER_IN_MEBIS`, `ZURUECKGESTELLT` und den Text-Entwürfen (inkl. T4).
- Nicht gelaufen: `ueberlauf.mjs` voll nach der B1-Korrektur (nur `NUR_LIEDER`), WebKit/Gecko für diese Nacharbeit.
