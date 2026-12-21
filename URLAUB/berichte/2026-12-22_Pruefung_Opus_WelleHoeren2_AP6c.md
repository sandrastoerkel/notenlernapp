# Prüfung Opus (ersatzweise für Fable) – Welle „Hören 2“ Korrektur-AP 6c

Ergebnis: **bestanden, A0 B0 C5** (Zweig `welle-hoeren2` dd6a632..a711030; nur lesend). Fable im Limit bis 25.12.2026, 20:00 KL – **Fable prüft nach**.

## Geprüft
- Nur 4 Texte in `src/packs/klang.js:207–214`; `src/packs/hoeren.js` unverändert (Hören 7 live bleibt).
- 5 geänderte Erwartungen in `test/packs/klang.test.js` (:111, :135, :137, :138, :143), jede mit Grund im PLAN; :143 jetzt strenger (Hören 7 wörtlich + `notEqual`), `hoeren.test.js:86` sichert Hören 7 zusätzlich.
- Selbst gelaufen: `npm test` 1512/1512, Code 0; 57 Dateien einzeln 0 rot (170 s); `vergleich.mjs 94c6d11` 656 Runden, 0 Unterschiede.
- Eigene Messung (Chromium, 320 × 640, frischer Stand mit Empfehlung, Ton an; Grenze = Oberkante `.tabs` 580): Knopf „Grundlagen wiederholen“ klang-3 501–563, klang-4 501–563, klang-5 509–571 – alle unter 580, gleich wie im PLAN.
- Protokolle `ueberlauf` 320 (24 m 6,5 s, EXIT 0 = 1446 s) und 420 (24 m 17,7 s, EXIT 0 = 1458 s) stimmen mit dem PLAN.
- Bilder angesehen: Knöpfe ganz über der Leiste; „Dominant-/septakkord“ am weichen Trennzeichen getrennt; Statistik lesbar.

## Drei Perspektiven
- **Kind:** kürzer, du-Form, urteilsfrei. „klein, groß oder rein?“ musikalisch richtig (Vorrat k2, g2, k3, g3, r4, r5; kein Tritonus). „Was hörst du?“ eindeutig, die Knöpfe fragen „Leitton oder Septime?“. Kein Wort der Verbotsliste.
- **Lehrkraft:** Titel überall über `level.title` (Lehrkraft-Seite, Statistik, Startseite); mebis-Paket nennt nur `PAKET_TITEL`. README/KONZEPT/ARCHITEKTUR ohne alten Titel.
- **Code/Tests:** in Ordnung; Lücke C3 ist Bestand.

## Befunde (alle C)
- **C1** Titelpaar Stufe 3/4 folgt nicht mehr „X / X ohne Hilfen“; Titel „Groß, klein“, Hinweis „klein, groß“. → Sandra (Möglichkeit: Stufe 3 „Groß, klein, rein zusammen“, neu messen).
- **C2** Statistik 320 px: Stufe 4 in 6 Zeilen, Spalte 68 px (Stufe 6 hat 7). Später CSS-Mindestbreite der Namensspalte, nicht in dieser Welle.
- **C3** `test/texte.test.js:18` erkennt „Fehler“ nur als „Fehler!“ (Bestand). Vorschlag: Test über alle `PACKS` (title, subtitle, hint, Aufgabentexte) mit `/\bfehler/i`, Statusname `"fehler"` in `scorm.js` ausgenommen.
- **C4** Zahlen ohne Protokoll: Dateien einzeln (nur letzte Datei in `einzeln.out`), `vergleich`, Antwortknöpfe 566/604. Die ersten beiden vom Prüfer bestätigt, Antwortknöpfe nicht nachgemessen. Künftig mit `| tee` je Datei Name + Code.
- **C5** knapp: Karte 5 ohne Web Audio ohne Empfehlung 578; bei Ton aus mit Empfehlung liegt „Ton einschalten und starten“ bei 602–644 (Kriterium verlangt nur den ersten Knopf, wie vorher); Startkarte 3 „Beide Schritte müssen stimmen.“ trotz einschrittiger Quarte/Quinte (Bestand).

## Gegenproben (Kopie auf a711030, nie im Arbeitsbaum)
| Veränderung | klang.test | hoeren.test | texte.test |
|---|---|---|---|
| M1 Hinweis Hören 7 geändert | rot | rot | grün |
| M2 Titel 4 zurück | rot | grün | grün |
| M3 Hinweis 3 wieder = Hören 7 | rot | grün | grün |
| M4 Hinweis 5 ohne weiches Trennzeichen | rot | grün | grün |
| M5 „Falsch …“ in Hinweis 6 | rot | grün | rot |
| M6 „Kein Fehler.“ in Hinweis 3 | rot | grün | grün (→ C3) |
6/6 von mindestens einem Test rot erkannt.

## Bereit für die Gesamtprüfung
Ja – im nächsten Lauf Gesamtprüfung der Welle (3 Perspektiven, Z1–Z14), dann Push auf `main` nach Auftrag.
