# Lauf 2026-12-19 22:20 – 22:48 KL – Welle „Hören 2“ AP 1 Engine

Zweig `welle-hoeren2` (ab e794081), Opus-Bau, Fable-Prüfung.

## Gebaut (PLAN „Umgesetzt AP 1“)
- `src/engine.js`: `KEINE_KLAENGE` (ein eingefrorenes leeres Array), `hearChordsOf(q, step)`, Zweig in `hearEvents` vor der Antwort (Klang k bei k · `CHORDS_GAP`, je Ton `TONE_VOL`/√n, `CHORDS_DUR`), `hearChanged`, `parsePlayAttr`/`playAttrQuestion` mit `data-chords`.
- `docs/ARCHITEKTUR.md`: Engine-Felder. 15 neue Tests in `test/engine.test.js`, keine vorhandene Erwartung geändert.
- **Abweichung vom Plan §6 (2):** `hearChanged` vergleicht, wenn einer der beiden Schritte `hearChords` hat, nur die Klänge; sonst unverändert der alte Vergleich. Grund: `hearOf` liefert ohne `q.hear` je Aufruf ein neues `[]`, der Plan-Wortlaut hätte Stufen 5–8 bei jedem Schrittwechsel neu klingen lassen (Test rot, 24 statt 12 Töne). Fable bestätigt: richtig und kleinste Lösung.

## Commits
da837f6, ae23326, 4a6e9a8, a084ed1 (Fable C1/C2/C4), aec8d12 (Geprüft + Hinweis C3) – gepusht.

## Prüfung
- Fable: **A0 B0 C4**. C1 (zwei Gegenproben nur über den Quelltext-Test gefangen → Verhaltenszeilen ergänzt), C2 (ganzer Körper von `hearOf` verglichen), C4 (Zählweise `steps[0]`) behoben. C3 → AP 4: jede Aufgabe mit Schritt-`hearChords` trägt auch `q.hearChords`.
- Gegenproben: Bauer 15/15 rot, Fable 10/10 rot (nach C1 auch die zwei Quelltext-Fälle verhaltensseitig rot).

## Zahlen (aus diesem Lauf)
- `npm test` 1403/0 (vorher 1388); 53 Testdateien einzeln mit `timeout 120`: 0 rot
- `node docs/screens/vergleich.mjs 94c6d11`: 656 Runden, 28142 Zustände, 0 Unterschiede
- Browser-Läufe nicht nötig (keine Oberfläche geändert; Pflicht vor dem Push auf `main` in AP 6b)

## [OFFEN]
- `CHORDS_GAP`, `CHORDS_DUR` und Pegel von vier Tönen zugleich (rechnerisch 0,44) bis zur Hörprobe (AP 6b)
