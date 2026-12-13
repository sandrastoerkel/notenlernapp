# Lauf 2026-12-13 12:20 – 12:42 KL – Welle 15 E Plan (AP 0)

- Zweig `welle-15e` neu ab `origin/main` cd64699, gepusht (e28e49b).
- Plan (Fable): `docs/PLAN.md`, Abschnitt „Welle 15 E“ (Zeilen 8975–9403), Commit 2a5bb1c.
  - Link: `stoff=<paket>:<hexmaske>,…` als Teil des Lehrkraft-Links (nur mit `klasse=N`), fehlt ohne Vorschlag; alte Links bleiben zeichengleich.
  - Spielstand: `state.klasse.stoff` (Liste von Stufen-IDs), fehlt ohne Vorschlag; geschrieben nur in `store.setKlasse`, gelesen über `repeat.stoffLkOf`; `STAND_FELDER` unverändert (Feld liegt in `klasse`), `klasseOk` erweitert, `SICHERUNG_FORMAT` + 1 → 3.
  - 4 Arbeitspakete: AP 1 Kern → AP 2 Seite „Für Lehrkräfte“ ∥ AP 3 Karte der Schülerin + Dialog → AP 4 Skripte, Browser-Läufe, Doku, Cache -26.
  - Fragen F1–F11 mit Voreinstellung a) entschieden (PLAN Abschnitt 8).
- Planprüfung (unabhängiger Opus-Agent, Planer war Fable): bestanden mit Hinweisen, A0 B3 C8; Bericht `2026-12-13_Planpruefung_Welle15E.md`. Zahlen nachgemessen (37 Stufen ohne Hilfen; Links 87/154/170/159 Zeichen, QR-Version 6/9/9/9; 258 Zeichen ohne Code). B1 (fehlende Testerwartungen zu Format 3), B2 (Satz K2 zu stark), B3 (Zusage ohne Test → Z11) von Fable eingearbeitet in e28e49b; C1–C3, C5–C8 übernommen, C4 begründet nicht übernommen.
- Tests: `npm test` 1210/1210 (nur Doku geändert). Browser-Läufe nicht gelaufen (kein Code geändert).
- Hinweis: Fable schrieb in seine beiden Commits „Co-Authored-By: Claude Fable 5.2“ (Vorgabe seiner Sitzung) – keine Wirkung auf den Inhalt.
