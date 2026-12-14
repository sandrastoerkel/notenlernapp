# Prüfung Welle 15 E gesamt (Fable, 14.12.2026)

Stand: Zweig `welle-15e`, 85cd496 (30 Commits ab `origin/main` cd64699). Arbeitsbaum nur gelesen (`git status` leer vor und nach der Prüfung). Gegenproben in einer Kopie ohne `.git` unter `/tmp/claude-0/fable-mut/repo`.

**push-bereit: ja, A0 B0 C7** (7 neue C; dazu 18 noch offene C aus AP 1–4, siehe Abschnitt 6)

## 1. Läufe (nur echte Zahlen)

| Lauf | Ergebnis |
|---|---|
| `npm test` (Arbeitsbaum) | 1268 Tests, 1268 grün, 0 rot (155 s) |
| `node docs/screens/vergleich.mjs cd64699` | 592 Runden, 25218 Zustände, kein Unterschied |
| Gegenproben (Kopie, 18 Testdateien je Veränderung) | 49 Veränderungen, **47 rot, 2 grün** (M41 fast gleichwertig → C6; M51 gleichwertig) |
| Browser Chromium 320 × 640 und 420 × 800 (eigenes Skript: Lehrkraft-Seite, Dialoge, Karte, Startseite, Statistik, 5 kaputte Links) | 0 Konsolenfehler, `scrollWidth` = Fensterbreite auf allen gemessenen Ansichten, `localStorage` nach der Lehrkraft-Seite leer |
| Browser Chromium, WebKit, Firefox bei 320 × 568, 320 × 640, 420 × 800 (längster Dialog, Karte mit 37 Stufen) | je 0 Fehler, Seite nie breiter als das Fenster; Dialog rollt bei 320 px (C2) |
| `ueberlauf.mjs`, `pruefung.mjs`, `mebis.mjs` | nicht von mir gefahren (Vorgabe) – [OFFEN], Lauf der Koordination |
| echtes Safari/iPhone, echtes mebis, Android | [OFFEN] |

## 2. Perspektive Logik und Zusagen

Geprüft am Code und mit eigenen Node-Läufen gegen den echten Quelltext:

- **Z1** (öffnet/sperrt nichts): `store.setKlasse` speist `raiseKlasseOffen` nur aus `dran`. Eigene Stichprobe alle Jahrgänge 5–13 × Zweig, Vorschlag = alle 37 Stufen: 0 Unterschiede in `isUnlocked` und `klasseOffen`. Folgen-Test bindet (M16, M28 rot).
- **Z2** (Häkchen ändern den Vorschlag nicht): `klasse.stoff` wird nur in `setKlasse` geschrieben, als eigene Kopie (M13 rot, Quelltext-Test rot bei M28).
- **Z3** (Knopf holt zurück, auch gesperrte Stufen): M53, M57 rot; im Browser: nach Abwählen K2, nach `#stLk` K1, Fokus auf `#stLk`.
- **Z4** (ersetzt nur bei neuem oder anderem Vorschlag): M19, M20, M22, M24 rot. Browser: derselbe Link noch einmal → kein Dialog, Auswahl bleibt; gleicher Vorschlag mit Jahrgang 8 → Dialog ohne Zusatz.
- **Z5/T1** („Der Link enthält nur …“): M06, M54, M46 rot; `lehrkraft.js` ohne Spielstand (vorhandener Test), kein neuer Netzweg im Diff von `src/`.
- **Z6/T9** (Entfernen): M56, M47 rot; Browser: nach „Entfernen“ `klasse` = null, Auswahl 37 Stufen bleibt, Karte ohne Zeile und Knopf.
- **Z7** (Rundlauf, streng): M01, M02, M03, M10, M52 rot; eigene Proben `akkorde`, doppelte Angabe, Großbuchstaben, 8 Ziffern, doppeltes Paket, `constructor`, `__proto__`, Komma am Ende, `%2C` → alle `null`; im Browser zeigen 5 kaputte Links die Leiste, kein Dialog.
- **Z8** (Lernpaket trägt den Vorschlag): M45, M04 rot (mebis-Test mit Rundlauf über `cmi.suspend_data`).
- **Z9** (Sicherung): Format 3 geschrieben, Format 2 lädt, Format 4 → „neuer“; `klasse.stoff` = `[]`, HTML, Zeichenkette, Zahl, `null` im Feld, Objekt, Großbuchstaben → „keine“ (M25, M26, M27 rot). `fromSaved` behält `klasse.stoff`. `mergeImport`: Vorschlag des Geräts bleibt; ohne Jahrgang auf dem Gerät kommt `klasse` samt Vorschlag aus der Datei (wie seit 15 D beim Jahrgang).
- **Z10** (Karte K1/K2/K3): M18, M29, M30, M31, M32, M34, M35, M36 rot.
- **Z11**: `stoffPlan` unverändert zu cd64699; Folgen-Test rot bei M16/M28/M53.
- `STAND_FELDER` unverändert (kein Feld oben im Stand), `FELD_OK.klasse` um `stoff` erweitert, `SICHERUNG_FORMAT` 3 – entspricht der Regel vom 09.12.2026 sinngemäß.
- Alte Lehrkraft-Links: `buildLink` ohne Vorschlag Zeichen für Zeichen wie vorher (Test rot bei M06); `sameKlasse` fragt bei altem Stand und altem Link nicht neu.
- Alte Stände: keine Umstellung nötig (Feld fehlt = kein Vorschlag).

Kein A, kein B.

## 3. Perspektive Texte (Schülerin, Lehrkraft)

Im Browser gelesen bei 320 × 640 und 420 × 800. Lehrkräfte „Sie“, Kinder „du“; keine Wörter der Wortliste in den neuen Zeilen von `src/`, `index.html` (grep über das Diff; Treffer nur in Kommentaren/README-Altbestand). Kein Text nennt den Vorschlag „Pflicht“, „Aufgabe“ oder „Hausaufgabe“. Keine Bewertung, keine Rückstandsanzeige.

## 4. Perspektive Tests (Gegenproben)

49 einzelne Veränderungen am echten Quelltext (`klasse.js` 10, `store.js` 4, `repeat.js` 8, `sicherung.js` 4, `practice.js` 9, `lehrkraft.js` 8, `app.js` 2, `index.html` 3, `sw.js` 1 = 49; Protokoll `/tmp/claude-0/fable-mut/mut.log`, Liste `/tmp/claude-0/fable-mut/run.py`), je gegen 18 Testdateien: **47 rot, 2 grün**.
- M41 grün: `render()` baut `#tStoff` beim erneuten Öffnen nicht neu auf – Häkchen und Zähler führt `stoffFormApply` trotzdem zurück, nur „alles zugeklappt“ ist ungetestet (C6).
- M51 grün: Reihenfolge `model.suggest` vor `model.lk` in `stoffCardHtml` – gleichwertig, weil `suggest` mit `lk` immer `null` ist (F6, vom Modell-Test gehalten).

## 5. Befunde

### A – keine
### B – keine

### C (neu, 7)

- **C1 Altes Gerät und neuer Link** – `sw.js:96-110` (Cache zuerst, Update erst nach „Neu laden“), `src/app.js:229`, `docs/PLAN.md:9371-9373`. Aus dem Code abgeleitet, nicht im Browser nachgestellt: Jedes Gerät, das die App schon einmal geladen hat (Cache -25), startet beim ersten Öffnen eines Links mit `&stoff=…` noch mit der alten App, zeigt „Dieser Link funktioniert hier nicht. … Frag deine Lehrkraft nach einem neuen Link.“ und löscht die Raute; nach „Neu laden“ muss der Link noch einmal geöffnet werden. PLAN Risiko 6 schreibt „ohne Netz“ – es gilt auch mit Netz. Wie bei `vz` in Welle 13, kein Datenverlust. Vorschlag: Satz in README „Für Lehrkräfte“ („Beim ersten Mal nach einem Update: ‚Neu laden‘ tippen und den Link noch einmal öffnen“), PLAN-Satz berichtigen, auf die Nachprüfung; später: Raute behalten, solange ein Update wartet.
- **C2 Dialog rollt bei 320 px** – `css/style.css:697-700`, Texte `src/repeat.js:629-631`, `src/klasse.js:306`. Gemessen (Chromium, WebKit, Firefox gleich): längster Fall (Jahrgang 13 MuG, Tonarten, 37 Stufen, „Bisher …“, „wird ersetzt“) bei 320 × 640 Inhalt 641 px in 600 px – „Nicht übernehmen“ ragt 20 px unter den Rand; bei 320 × 568 schon der übliche Wochenwechsel (Jahrgang 7, neuer Vorschlag, „Bisher …“) 570 in 528 px, „Nicht übernehmen“ erst nach Rollen sichtbar. Der Dialog rollt (`overflow: auto`), beide Knöpfe sind erreichbar; bei 375 × 667 passt alles; vor 15 E passte der längste Fall (476 px). Vorschlag: `.klasse-actions` unten festhalten (`position: sticky; bottom: 0; background: var(--surface)`) oder „Bisher“ ohne den Vorschlag-Teil.
- **C3 K3 „Eine davon …“ ohne klaren Bezug** – `src/views/practice.js:716-717`. Nach K1 („Angehakt ist der Vorschlag deiner Lehrkraft. Eine davon …“) fehlt das Bezugswort; nach K2 liest man „davon“ als „von der anderen Auswahl“, gezählt wird vorgeschlagen ∩ angehakt ∩ gesperrt. Vorschlag: „Eine vorgeschlagene Stufe ist bei dir noch nicht offen. …“ / „n vorgeschlagene Stufen sind …“ (Nachprüfung Sandra; gehört zu AP 3 C4).
- **C4 Doku-Kleinigkeiten** – `README.md:51` „den Vorschlag mit ‚Vorschlag deiner Lehrkraft zurückholen‘ wiederholen“ → „zurückholen“; beim Push: `README.md:51` „noch nicht live“, `CLAUDE.md` „In Arbeit, nicht live“, `HANDOFF.md` „Stand“ auf „live“ stellen.
- **C5 `klasse.stoff` in der Sicherung ohne Obergrenze** – `src/sicherung.js:163`. Eine Datei mit 5000 gleichen IDs lädt (`klasseText` zählt verschiedene, Karte bereinigt; durch `MAX_BYTES` begrenzt, harmlos). Vorschlag: höchstens so viele wie Stufen ohne Hilfen bzw. keine Doppelten, mit bösem Fall in `test/sicherung-faelle.js`.
- **C6 Testlücke M41** – `src/views/lehrkraft.js:363` (`render`). „Jedes Öffnen beginnt … alles zugeklappt“ (ARCHITEKTUR) ist nicht gebunden. Vorschlag: im Test „Z8 und F7“ Paket aufklappen, Seite neu öffnen, `details[open]` = 0 erwarten.
- **C7 „Deine bisherige Auswahl dort wird ersetzt.“ auch ohne eigene Änderung** – `src/repeat.js:637-640`. Der Satz steht auch, wenn die Auswahl noch der unveränderte alte Vorschlag ist (gemessen, Fall „Wochenwechsel“). Sachlich richtig, aber der häufigste Fall bekommt den längsten Dialog (siehe C2). Vorschlag zur Nachprüfung: Satz nur, wenn die Auswahl vom bisherigen Vorschlag abweicht.

## 6. Offene C aus AP 1–4

**Geschlossen:** AP 1 C2, C3, C5 · AP 3 C2, C3, C6 (Satz in ARCHITEKTUR:1336), C7 (`ueberlauf.mjs` misst die Karte) · AP 4 C3.

**Weiter offen (18):**
- AP 1: C1 (Probe-Paket mit `level.no` ≠ Index – kein solcher Test gefunden), C4 (T3/K3/T4 Wortlaut, Nachprüfung), C6 (doppelte Prüfung `ALTE_PAKET_ID` in `parseStoff`; Testtitel „als Format 2 geschrieben“, `test/scorm.test.js:770`).
- AP 2: C1 (`esc` in `stoffFormHtml` ohne Test), C2 (Kommentar „Aufgeklappt ist ein Paket, in dem etwas angehakt ist“ gilt auf der Seite nie), C3 (T4/T3), C4 (`#tStoff` ohne `role="group"`), C5 (Fokus nach „Vorschlag leeren“), C6 (Messtest nur ganze Pakete), C7 (T1 nennt den Zweig nicht).
- AP 3: C1 (K2 bei leerer Auswahl – von mir im Browser bestätigt: nach leerer Auswahl „Angehakt ist gerade eine andere Auswahl.“, Start gesperrt, „Wähle mindestens eine Stufe.“), C4 (gesperrte vorgeschlagene Stufe ohne Marke – im Bild gesehen: Dreiklänge Stufe 16), C5 (`aria-live`, `practice.js:663` schreibt immer), C8 (Wortliste im Test ohne englische Wörter und K6).
- AP 4: C1 (`lkLast`), C2 (Muster für die Browser-Skripte), C4 (ARCHITEKTUR/Kopfkommentar `vorschlagStates`), C5 (README:72/KONZEPT:29 „Nach dem Bestätigen sind diese Stufen … angehakt“ gilt nur bei neuem oder anderem Vorschlag), C6 (hingeschriebene Zahlen), C7 Rest (feste Wartezeiten), C8 (WebKit-Breite „Für Lehrkräfte“, Altbestand).

Keiner davon blockiert den Push.

## 7. Texte, die ich für gut halte (für Sandras Nachprüfung)

Lehrkraft: T1 Kopfsatz (mit C7 aus AP 2: Zweig fehlt), T2 „Vorschlag zum Wiederholen“, T3, T4, T5 „Kein Vorschlag“ / „1 Stufe im Vorschlag“ / „n Stufen im Vorschlag“, T6 „Vorschlag leeren“, T7 „alle“ / „n gewählt“ / „Stufe n · Titel“, T8 „Vorschlag zum Wiederholen: n Stufen“ (Link-Karte, Dialog, Startseite, Statistik), T9 „Auch Ihr Vorschlag zum Wiederholen entfällt; die Auswahl der Schülerinnen und Schüler bleibt.“; README-Absatz „Seit Welle 15 E können Sie außerdem …“ (Zeile 72).

Schülerin: K1 „Angehakt ist der Vorschlag deiner Lehrkraft.“, K2 „Deine Lehrkraft schlägt n Stufen vor. Angehakt ist gerade eine andere Auswahl.“ (neutral, kein „du hast geändert“; Sonderfall leere Auswahl AP 3 C1), K4 „Vorschlag deiner Lehrkraft zurückholen“, K5 Marke „Vorschlag“, K6 „Bei ‚Wiederholen nach Stoff‘ sind dann die Stufen angehakt, die deine Lehrkraft vorschlägt. Du kannst die Auswahl jederzeit ändern.“, „Deine bisherige Auswahl dort wird ersetzt.“ (siehe C7), „Der Vorschlag deiner Lehrkraft zum Wiederholen entfällt. Deine Auswahl bleibt.“

Mit Änderungswunsch: K3 (C3).

## 8. Hinweise für den Push

- Vor dem Push das Ergebnis der laufenden `ueberlauf.mjs`-Läufe (320/420) abwarten; meine Messungen ersetzen sie nicht.
- C4 (README/CLAUDE/HANDOFF „live“) im Push-Commit erledigen.
- C1–C3, C7 und die Liste aus Abschnitt 7 auf `URLAUB/NACHPRUEFUNG.md`.
