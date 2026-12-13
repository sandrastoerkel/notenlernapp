# Notenheld – Fragen

## Offen für Sandra (nach dem Urlaub)

- **10.12.2026, geplanter Lauf:** Die im Auftrag vorgesehene Ergänzung in `CLAUDE.md` „Arbeitsweise“ (der Auftrag auf Zweig `urlaub` gilt bis 26.12.2026 als Ja) wurde vom Berechtigungssystem der Cloud-Sitzung abgelehnt; nicht eingetragen, nicht umgangen. **Erledigt 2026-12-12 06:30 KL:** im Lauf Welle 16 eingetragen (Zweig `welle-16`, 17fa045).
- **10.12.2026, geplanter Lauf:** Der Push auf `main` (Fast-Forward `welle-15g` ce18ffd, Prüfung A0 B0) wurde vom Berechtigungssystem der Cloud-Sitzung abgelehnt („Destructive or Unwanted Actions“). `main` bleibt ae17ffc. Möglicher Weg: Push auf `main` selbst auslösen oder für geplante Läufe freigeben. **Erledigt 2026-12-12 00:25:** Push im geplanten Lauf angenommen, `main` = ce18ffd.

- **13.12.2026, Plan Welle 15 E (Abschnitt 9):** Texte T1–T9/K1–K6 (Entwurf), Kennzeichnung von Stufen über „dran“ auf der Lehrkraft-Seite, Lesbarkeit des Hex-Links, Test mit einer echten Klasse – gebaut wird mit der Voreinstellung des Plans.

## Entschieden von Sandra (im Chat während des Urlaubs-Laufs)

- **13.12.2026, Wortliste:** Die Liste „verbotene Wörter“ gilt nicht mehr (in den pädagogischen Leitlinien schon am 02.12.2026 entfernt). Läufe werten solche Wörter nicht mehr als Befund und legen deswegen keine Fragen mehr an. Die veralteten Zeilen in `CLAUDE.md` und die zugehörigen Wortprüfungen in Tests/Skripten dürfen in einem späteren Arbeitspaket entfernt werden (Sandras Ja).
- **13.12.2026, Fragen:** Fragen an Sandra landen weiter hier in `FRAGEN.md`; die Läufe fragen nicht im Chat und warten nicht.

## Entschieden ohne Sandra (wer, wann, Begründung, Commit)

- **10.12.2026, Fable (Prüfung 15 G, 4659caf):** „Fortschritt zurücksetzen“ bleibt in der Statistik (Startwert bestätigt; Fehltipp neben „Sicherung speichern“ vermeiden). Entwurfstexte von 15 G dürfen live. Reiter nicht verkleinern. Bericht `URLAUB/berichte/2026-12-10_Pruefung_Fable_Welle15G.md`.
- **12.12.2026, Fable (Planprüfung Welle 16) + Opus-Bauagent, 1a17741:** alle Voreinstellungen des Welle-16-Plans (Paket `schritte`, Tonleitern 10 Stufen, `SICHERUNG_FORMAT` 2, Cache -25) bleiben. Neu als Startwert: `vergleich.mjs --umbenannt` bildet auch die Stufen-IDs im Ergebnis ab, Erwartung 0 Unterschiede; eine Sicherung im Format 1, die schon den Marker `schritte-neu` trägt, lädt wie bisher; der Jahrgangs-Dialog öffnet nach der Umstellung nur dann erneut, wenn das gespeicherte `tonleitern` von der alten Jahrgangs-Voreinstellung abwich. Begründung: PLAN „Welle 16“, Zusagen 4 und 9.
- **12.12.2026, Opus-Bau Welle 16 AP 2 (c1e95ed), Fable-geprüft:** neuer Export `MARKER_AB_FORMAT` (`{ 2: "schritte-neu" }`) statt fester Prüfung in `readBackup`; `test/noten-umstellung.test.js` bleibt unverändert (dokumentierte Teilkette, nur Kommentar); Kollisionen in `rep`, `basics`, `basicsOk`, `geuebt`: gültiger Eintrag gewinnt, beide ungültig → umbenannter. Begründung: am leichtesten zurückzunehmen, Zusage 2 (nichts wird gesperrt, nichts geht verloren).
- **13.12.2026, Fable (Plan Welle 15 E, 2a5bb1c/e28e49b), Planprüfung Opus A0 B3:** F1–F11 mit Voreinstellung a): Vorschlag als Teil des Lehrkraft-Links (`stoff=<paket>:<hexmaske>`, nur mit Jahrgang); Hex-Maske statt lesbarer Liste; Ablage `klasse.stoff`; Übernehmen ersetzt die Auswahl nur bei neuem/anderem Vorschlag; gesperrte vorgeschlagene Stufen bleiben gesperrt; „Vorschlag für Jahrgang n“ entfällt neben dem Vorschlag der Lehrkraft; Jahrgangswechsel lässt den Vorschlag stehen, Knopf „Vorschlag leeren“; Marke „Vorschlag“ an der Stufe; keine Obergrenze; `SICHERUNG_FORMAT` 3; „Nicht übernehmen“ im Lernpaket fragt wieder. Gründe: `docs/PLAN.md` Welle 15 E, Abschnitt 8.
- **13.12.2026, Opus-Bau Welle 15 E AP 1 (a999211…37b852c), Fable-geprüft A0 B1 C6:** Z11 gilt mit ⌈n/2⌉ statt ⌈n/3⌉, sobald zwei oder mehr Ratestufen im Vorschlag stehen; `stoffPlan` bleibt unverändert. Ein bereinigt leerer Vorschlag hakt nichts an. Begründung: Ratestufen-Regel aus Welle 15 C nicht anfassen (am leichtesten zurückzunehmen); Auswahl der Schülerin nie ohne echten Vorschlag löschen.

