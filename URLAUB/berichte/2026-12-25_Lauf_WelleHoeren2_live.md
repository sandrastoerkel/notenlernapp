# Lauf Welle „Hören 2“ – Gesamtprüfung und live (Cloud, Opus koordiniert)

Zeit: 2026-12-25 20:20 – 21:00 KL. Zweig `welle-hoeren2` 329aa1e → 684f0bf, gepusht. `main` 94c6d11 → f11ef26 → 684f0bf (Fast-Forward, live, Cache -29).

## Commits
- 4871ff5 – C2: Kopfkommentare „Noch nicht in PACKS“ in `src/packs/klang*.js` berichtigt (nur Kommentare)
- f11ef26 – B1: `CLAUDE.md` „Stand“ (nur dieser Abschnitt), README, ARCHITEKTUR, HANDOFF „live seit 25.12.2026“; PLAN „Geprüft Welle „Hören 2“ gesamt“, „Umgesetzt nach der Gesamtprüfung“; 90 Stufen / 45 im Kasten aus dem Code nachgezählt
- 684f0bf – PLAN „Push, Pages, live `sw.js`“, LESSONS Rückblick + Regelvorschlag (Test: `CLAUDE.md` nennt Cache aus `sw.js` und alle `PACKS`-Kurznamen)
- Keine Testerwartung geändert. Hinweis: der Bau-Agent hat 684f0bf vor dem Push einmal lokal mit `--amend` berichtigt (falsche Session-Zeile); der Commit war nie gepusht, keine geteilte Historie umgeschrieben.

## Prüfungen
- Fable gesamt (329aa1e): **A0 B1 C11** – 46 Gegenproben, 45 rot (1 grün → C1, Netz-Zusage Z14 ohne Test, Bestand); Musiktheorie unabhängig nachgerechnet, 360 Einträge vz 2–7, 0 Abweichungen. Bericht `2026-12-25_Pruefung_Fable_WelleHoeren2_gesamt.md`
- Fable Nachprüfung (f11ef26): **A0 B0 C2** – push-bereit

## Läufe (aus den Logs)
- `npm test` 1512/0 (329aa1e, Bau-Agent und Fable je 1×; f11ef26 1×; 684f0bf 1×)
- 57 Dateien einzeln `timeout 120`: 0 rot (329aa1e und f11ef26)
- `vergleich.mjs 94c6d11`: 656 Runden verglichen, kein Unterschied (329aa1e und f11ef26); neu nur klang-1 … klang-8
- `ueberlauf.mjs` (Chromium) 329aa1e: Selbsttest in Ordnung; 320 px 0 Treffer/0 Überlappung/0 Konsolenfehler, Code 0, 1413 s; 420 px ebenso, 1415 s
- WebKit 26.6 und Firefox 155.0 installiert; `motoren-glyphen` 3 Motoren „kein Fehler“; `mebis` je Motor 105 ok/0; `vorschlag` 3 Motoren × 2 Breiten 0 Abweichungen
- Browser-Läufe nach f11ef26 nicht wiederholt (nur Kommentare und Doku geändert)
- Pages-Läufe f11ef26 und 684f0bf „completed success“; live `sw.js` = `notenheld-v0.2.0-29` (HTTP 200)

## [OFFEN]
- `ueberlauf.mjs` in WebKit/Gecko: Skript startet fest Chromium (`spiel.mjs:45`)
- Fable C1, C3–C11 der Gesamtprüfung, C2 der Nachprüfung (veraltete Kommentare in `test/packs/klang*.test.js`, `src/packs/kadenz-kern.js:4`)
- Hörprobe am Gerät (C10: tiefster Akkord MIDI 54), iPhone/Safari; alle neuen Texte sind Entwürfe
- Alte Zweige löschen (API 403 bisher); `welle-hoeren2` ist jetzt ganz in `main`
