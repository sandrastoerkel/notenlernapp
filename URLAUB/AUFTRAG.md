# Notenheld – Auftrag für den Urlaubs-Lauf (Stand 10.12.2026)

Repo `sandrastoerkel/notenlernapp` (**öffentlich** – in `URLAUB/` und in Berichten nichts Privates: keine Namen von Kolleginnen, Kollegen, Schulen oder Kindern, keine Kontaktdaten). Live: GitHub Pages, jeder Push auf `main` geht sofort live.

## Stand beim Start (per git gelesen, 10.12.2026, 15:00 KL)
- Live: `main` ae17ffc – Welle 15 F (mebis-Lernpaket) + Korrektur iPhone, Cache -23, 1160 Tests (Zahl aus `HANDOFF.md`)
- Arbeitszweig: `welle-15g` f4349ad – Reiter „Sichern“ gebaut + Nachtrag, nicht geprüft, nicht live
- Einzelheiten: `HANDOFF.md` im Arbeitszweig (Abschnitt „Stand“) und `docs/PLAN.md`, Abschnitt „Entscheidungen Sandra 10.12.2026“ (Punkte 1–20; die Datei ist sehr lang, nur gezielt lesen)

## Ziel
Die App möglichst komplett fertig bauen, Welle für Welle ohne Pause (Sandra 10.12.2026).

## Reihenfolge (aus `HANDOFF.md` und PLAN „Entscheidungen Sandra 10.12.2026“)
1. **Welle 15 G** Reiter „Sichern“: C1-Test schärfen, Browser-Läufe wiederholen, unabhängige Prüfung, Push
2. **Welle 16** Ganz- und Halbtonschritte – Plan mit Prüfnachtrag in `URLAUB/unterlagen/` (3 Arbeitspakete nacheinander)
3. **Welle 15 E** Lehrkraft-Link für „Wiederholen nach Stoff“ (Auswahl der Lehrkraft ist ein Vorschlag)
4. **Kadenz + Akkordsymbole** (I–IV–V–I in Dur, Grundstellung, Moll als „Am“)
5. **Hören 2** (Intervalle zusammenklingend, Auflösung des Dominantseptakkords, Kadenz hören)
6. **Liedanfänge** als Merkhilfe + eigene Beispiele der Schülerinnen und Schüler – Liste in `URLAUB/unterlagen/` (nur gemeinfreie Lieder mit belegten Noten; Intervalle ohne Lied bleiben leer)
7. Leitton-Hilfe Stufe 13, Satz „B für H“ mit Begründung – dort einplanen, wo sie hinpassen
- Bleibt für nach dem Urlaub: Kollegentest in mebis (ganz am Ende der Entwicklung), Android-Hörprobe, iPhone-Nachtest

## Je Welle
1. Plan (Fable, ersatzweise Opus) in `docs/PLAN.md`, Planprüfung durch einen unabhängigen Agenten
2. Bau in Arbeitspaketen auf einem Zweig `welle-<name>` ab `origin/main`, je Arbeitspaket ein Lauf; PLAN „Umgesetzt“ sofort mit committen
3. Unabhängige Prüfung aus drei Perspektiven (Zusagen gegen Code), Korrektur, Nachprüfung
4. Push auf `main` (Bedingungen unten), danach prüfen, dass der Pages-Deploy durchgelaufen ist und `sw.js` live die neue Cache-Nummer hat

## Push auf main nur, wenn
- die unabhängige Prüfung push-bereit meldet (**A0 B0**)
- alle Tests grün sind: `npm test`, jede Testdatei einzeln mit `timeout`, `node docs/screens/vergleich.mjs <letzter Live-Stand>` = 0, die Browser-Läufe (`ueberlauf.mjs` 320 und 420 px; in Chromium, WebKit und Gecko, soweit sie sich installieren lassen)
- Fast-Forward möglich ist
- Lassen sich die Browser-Läufe in der Cloud nicht starten: als **[OFFEN]** in `STATUS.md`, kein Push auf `main`; die Welle bleibt auf ihrem Zweig, die nächste baut darauf auf

## Zusätzlich zu den Entscheidungen im PLAN (Sandra 10.12.2026, Knöpfe)
- Löschen von Dateien und Zweigen ist erlaubt (Zweige nur, wenn sie vollständig in `main` enthalten sind)
- Hörproben und Geräteproben: Opus urteilt ersatzweise, alles auf die Nachprüf-Liste
- Neue App-Texte: als Entwurf bauen; sie dürfen live gehen, wenn die Prüfung sie aus drei Perspektiven für gut befindet. Gesammelt im PLAN der Welle („Texte – Entwurf, nach Rückkehr von Sandra prüfen“) und auf der Nachprüf-Liste
- Regeln für `CLAUDE.md`: nur vorschlagen (`LESSONS.md`); der Abschnitt „Stand“ darf nach jeder Welle aktualisiert werden
- Erster Lauf: in `CLAUDE.md` bei der Zeile „Push, Tag, Deploy und Löschen nur mit Sandras ausdrücklichem Ja“ ergänzen, dass bis 26.12.2026 der Auftrag auf dem Zweig `urlaub` als dieses Ja gilt

## Besonderheiten
- Speichern nur auf dem Gerät; in mebis als Lernpaket (SCORM), kein eigener Server
- Knopf „Als mebis-Lernpaket herunterladen“ bleibt sichtbar
- „Stufe“ bleibt (kein „Level“, keine „Übung“)
- Neues Feld im Spielstand → `STAND_FELDER`, `FELD_OK`, `SICHERUNG_FORMAT` + 1
- Status steht in `URLAUB/STATUS.md` statt in `PROJECTS/notenheld/01_STATUS.md`

## Gemeinsame Regeln (gleich in allen drei Apps)

Herkunft: Sandras Entscheidungen im Chat am 09.12. und 10.12.2026 (Knöpfe und Nachrichten), festgehalten in `2026-12-09_Urlaubs-Lauf_Uebergabe.md` mit Nachträgen. Diese Datei ist Sandras Ja für die Zeit ihres Urlaubs. Sie geht den Sätzen „nur mit Sandras Ja in der laufenden Sitzung“ in `CLAUDE.md`, `HANDOFF.md` und in Skills vor – nur für das, was hier erlaubt ist.

### Zeitraum
- Gilt vom Probelauf (10./11.12.2026) bis **26.12.2026, 24:00 Uhr Kuala Lumpur (UTC+8)**
- Danach gilt wieder „Ja je Schritt“. Die Abschluss-Aufgabe (26./27.12.) baut nichts mehr, sie schreibt nur den Bericht

### Umgebung
- Der Lauf arbeitet in der Cloud. Sandras Mac ist nicht erreichbar: Pfade wie `~/Documents/Sandra-Cowork/…` oder `../PROJECTS/…` gibt es hier nicht
- Kopien der nötigen Unterlagen liegen in `URLAUB/unterlagen/` (Stand 10.12.2026). Wo `CLAUDE.md` oder `HANDOFF.md` auf `PROJECTS/<app>/…` zeigen, gilt die Kopie hier
- Der Ordner `URLAUB/` liegt nur auf dem Zweig `urlaub` (daneben höchstens eine `vercel.json`, die den Vercel-Bau für diesen Zweig abschaltet). Er wird nie in einen anderen Zweig gemischt
- Was sonst in `PROJECTS/<app>/` geschrieben würde (Status, Pläne, Prüfberichte, Rückblicke), kommt nach `URLAUB/berichte/` bzw. in `URLAUB/STATUS.md`. Sandra kopiert es nach dem Urlaub zurück

### Ablauf eines Laufs
1. Zweig `urlaub` holen, `URLAUB/AUFTRAG.md` und `URLAUB/STATUS.md` lesen
2. Steht in `STATUS.md` unter „Sperre“ ein Lauf, der vor weniger als 3 Stunden begonnen hat: nichts tun, beenden. Sonst die Sperre mit der eigenen Startzeit (UTC) setzen und sofort pushen
3. Arbeitszweig aus „Jetzt dran“ holen, `CLAUDE.md`, `LESSONS.md` und den genannten Abschnitt von `HANDOFF.md` lesen (nicht das ganze HANDOFF)
4. **Genau ein Arbeitspaket** bauen: zusammenhängende Schritte bis zu einem getesteten Commit. Ist vom letzten Lauf etwas halb fertig, zuerst das beenden
5. Tests wie in `CLAUDE.md` verlangt. Nur grüne Stände werden gepusht. Arbeitszweig pushen
6. `URLAUB/STATUS.md`: ein Eintrag (höchstens ca. 500 Zeichen, Einzelheiten in `URLAUB/berichte/`), „Jetzt dran“ neu schreiben, Sperre lösen, Zweig `urlaub` pushen
7. Reicht die Zeit oder das Limit nicht: Stand committen und pushen, in „Jetzt dran“ schreiben, wo es weitergeht, Sperre lösen

### Wer macht was
- **Opus:** Koordinator, Code, Texte, Tests – ein Agent je Arbeitspaket
- **Fable (eigener Agent):** Pläne, Antworten auf Fragen, Prüfungen an Meilensteinen und bei heiklen Schritten, eine Abschlussprüfung je Stufe
- **Fable im Limit oder nicht erreichbar:** ein frischer, unabhängiger Opus-Agent prüft ersatzweise (er hat den Bau nicht gesehen). Es wird nicht gewartet. Der Punkt kommt mit „Fable prüft nach“ auf `URLAUB/NACHPRUEFUNG.md`
- Prüfer lesen den Diff und die Testergebnisse, nicht das ganze Repo neu

### Nicht stoppen
- Fragen, die sonst an Sandra gingen: Fable (ersatzweise Opus) entscheidet nach eigener Empfehlung. Entscheidung und Begründung in `URLAUB/FRAGEN.md` unter „Entschieden ohne Sandra“
- Fragen, die nur Sandra beantworten kann: nach `URLAUB/FRAGEN.md` unter „Offen für Sandra“; mit der Wahl weiterbauen, die sich am leichtesten zurücknehmen lässt. Geht das nicht, dieses Arbeitspaket überspringen und das nächste nehmen
- Ist alles Baubare fertig oder blockiert: Qualitätsrunde (Tests schärfen, Barrierefreiheit, Doku, unabhängige Prüfungen). Keine neuen Funktionen außerhalb des Plans

### Erlaubt ohne Einzel-Ja
- Push des Arbeitszweigs (auch Vorschau) nach jedem geprüften Arbeitspaket
- Push auf `main` = live, unter den Bedingungen im App-Teil unten
- Löschen von Dateien und Zweigen, wenn der Plan es verlangt oder ein Zweig vollständig in `main` enthalten ist
- Neue Texte in der App: nach den pädagogischen Leitlinien (`URLAUB/unterlagen/paedagogische-leitlinien.md`), vom Prüfer gelesen. Kinder duzen, Lehrkräfte und Eltern siezen, urteilsfrei
- Hörproben und Geräteproben: Opus urteilt ersatzweise (Messwerte, Browsertest in den Fenstergrößen von iPhone und iPad, Bildschirmfotos). Es wird weitergebaut
- Neue Baupläne und die Fragen darin: Fable entscheidet nach eigener Empfehlung

### Nachprüf-Liste
- Alles, was ohne Sandra beurteilt, getextet oder entschieden wurde, kommt auf `URLAUB/NACHPRUEFUNG.md`: jeder Punkt als Ja/Nein-Frage mit eigenem Startzustand, Stufe, Commit, Urteil und wo es zu sehen ist
- Sandra bekommt die Liste nach dem Urlaub vorgelegt. Sagt sie nein, wird der Punkt geändert

### Nie – auch nicht mit dieser Datei
- Git-Historie umschreiben (force-push, rebase oder amend gepushter Commits, reset)
- Geheimnisse (Schlüssel, Tokens, `.env`) ins Repo, in Berichte oder Protokolle
- Konten, Zahlungen, Domains, DNS, Mails, Termine; neue bezahlte Dienste
- Datenbanken, Server-Speicher, Anfragen an fremde Adressen aus der App; Daten oder Aufnahmen von Kindern im Repo
- Daten, Messwerte oder Quellen erfinden. Unbekanntes heißt **[OFFEN]**
- Regeln in `CLAUDE.md` ändern: nur als Vorschlag in `LESSONS.md` bzw. `URLAUB/FRAGEN.md`. Ausnahme: der eine Verweis auf diesen Auftrag und der Abschnitt „Stand“

### Rückblick
- Nach jedem Meilenstein (Stufe live bzw. Schritt geprüft): kurzer Rückblick in `URLAUB/STATUS.md` (gut, Zeitfresser, Fehler aus der Prüfung, Zahlen), Lehren in `LESSONS.md` im Arbeitszweig
