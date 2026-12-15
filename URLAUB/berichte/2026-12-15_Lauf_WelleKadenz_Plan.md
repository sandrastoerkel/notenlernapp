# Lauf 2026-12-15 14:20 – 15:01 KL – Welle „Kadenz + Akkordsymbole“ Plan (AP 0)

- Zweig `welle-kadenz` neu ab `origin/main` e933afe, gepusht (5b08dd1).
- **Fable im Limit** (HTTP 429, „resets Dec 18, 8pm KL“) → Plan von Opus ersatzweise; Planprüfung von einem frischen Opus-Agenten. **Fable prüft nach** (Plan und Prüfung).
- Plan: `docs/PLAN.md`, Abschnitt „Welle „Kadenz + Akkordsymbole“ (Plan AP 0)“ (Zeilen 10001–10654), Commits e4cd81c, 5aefe9a, 5b08dd1.
  - Neues Paket `kadenz` („Kadenz und Akkordsymbole“, kurz „Kadenz“) zwischen „Dreiklänge“ und „Hören“, 8 Stufen in vier Paaren: Noten → Akkordsymbol (1/2), Symbol → Terz (3/4), Haupt- und Nebenstufen → Symbol (5/6), Kadenz I–IV–V–I mit fehlender IV oder V (7/8). Alle nach `vz`.
  - Vorräte (Formeln, nachgezählt vom Prüfer): vz 4 → Stufen 1–4 je 44, 5–6 je 108, 7–8 je 36.
  - Neues Aufgabenfeld `q.playChords` (gelesen nur über `playChordsOf`), `chordRowSvg` in `chord.js`; kein neues Spielstand-Feld, `SICHERUNG_FORMAT` bleibt 3; `kadenz` in `NEU_SEIT_W14`; Jahrgang 7.
  - Danach 82 Stufen, 41 ohne Hilfen, 246 Sterne (Formel; heute 74/37/222, nachgezählt).
  - Arbeitspakete nacheinander: AP 1 Klang + Notenzeile, AP 2 Rechenkern, AP 3 Leitton-Hilfe Dreiklänge 13 + „B für H“, AP 4 Hilfen/Vorführungen/Lerntafeln, AP 5 `kadenz.js`, AP 6 Einbindung (Liste aller fremden Testlisten), AP 7a Skripte/Cache -28/Doku, AP 7b Läufe/Bilder.
  - F1–F18 mit Empfehlung a) entschieden (PLAN Abschnitt 14); 11 Ja/Nein-Fragen für Sandra (→ `NACHPRUEFUNG.md`).
- Planprüfung (Opus ersatzweise): **bestanden mit Hinweisen, A0 B3 C11** → eingearbeitet (5aefe9a); Nachprüfung **A0 B1 C1** (B-N1 fehlende Zeile `home.test.js:21`, C-N1 Knöpfe I/IV/V verrieten die Antwort) → eingearbeitet (5b08dd1), nicht erneut geprüft. Bericht `2026-12-15_Planpruefung_WelleKadenz.md`.
- Tests: `npm test` 1273/1273 (nur Doku geändert; nach jedem der drei Commits). `vergleich.mjs e933afe` 592 Runden / 0 Unterschiede (Prüfer). Browser-Läufe nicht gelaufen (kein Code geändert).
- Hinweis für später [OFFEN]: In `docs/PLAN.md` stehen die Abschnitte „Geprüft Welle 15 H“ und „Läufe vor dem Push“ schon auf `main` hinter „Einstieg in Claude Code auf dem Mac“ statt im Abschnitt Welle 15 H (nicht in diesem Lauf entstanden).
