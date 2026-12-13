# Planprüfung Welle 15 E „Lehrkraft-Link für ‚Wiederholen nach Stoff‘“

- Prüfer: unabhängiger Opus-Agent (Fable war Planer)
- Basis: Commit 2a5bb1c (Plan in `docs/PLAN.md`, Abschnitt „Welle 15 E“), Code-Stand cd64699, Worktree `welle-15e`
- Datum: 13.12.2026
- **Urteil: bestanden mit Hinweisen** – A 0 · B 3 · C 8. B1–B3 sind kleine Änderungen am Plan und kommen vor AP 1 hinein.

## Vorgehen

- Plan-Diff (`git show 2a5bb1c`), `CLAUDE.md`, `LESSONS.md` gelesen; alle Datei:Zeile-Angaben aus Abschnitt 1, 3 und 6
  im Code nachgeschlagen (`src/klasse.js`, `src/store.js`, `src/repeat.js`, `src/sicherung.js`, `src/scorm.js`,
  `src/mebis-paket.js`, `src/app.js`, `src/views/lehrkraft.js`, `src/views/practice.js`, `index.html`,
  `css/style.css`, `sw.js`, Tests).
- Zahlen neu gemessen mit einem Skript außerhalb des Repos (`/tmp/claude-0/review15e/m.mjs`: `boxIds`, `inBox`,
  `buildLink`, `qrMatrix` aus cd64699, `&stoff=…` nach Plan 3.1 angehängt).
- Format 3 in einer Kopie des Repos ausprobiert (`/tmp/claude-0/review15e/kopie`, nur `SICHERUNG_FORMAT = 3`),
  danach `npm test`. Im Arbeitsbaum wurde nichts geändert.

## Bestätigt (Auswahl)

- **37 Stufen ohne Hilfen**, die Nummern je Paket stimmen genau (noten 3 5 8 10 12 14 15 · notenwerte 3 5 7 9 10 ·
  schritte 3 · intervalle 2 4 6 7 9 10 · tonleitern 2 4 6 8 10 · dreiklang 2 4 … 16 · hoeren 2 4 6 8 10). Die IDs
  sind überall `<paket>-<no>`, nur bei „Intervalle“ `intervall-<no>`. Deshalb ist es richtig, dass der Link Nummern
  nennt.
- **Längen und QR-Versionen 3.5 stimmen alle**: Beispiel 87 Zeichen/V6; Jahrgang 6 + alle 37 = 154/V9 (`&stoff=…`
  99 Zeichen); längste Voreinstellung + alle 37 = 170/V9; längster `dran`-Link 159/V9; derselbe + alle 37 = 258,
  dafür gibt es keinen Code (`KAPAZITAET[9]` = 213, `src/qr.js:31`). Die lesbare Form kostet 157 Zeichen Zusatz,
  mit Jahrgang 6 sind es 212 Zeichen/V10. Masken: noten `6a94`, notenwerte `354`, schritte `4`, intervalle `36a`,
  tonleitern `2aa`, dreiklang `aaaa`, hoeren `2aa`.
- Zeilenangaben in Abschnitt 1: alle geprüften stimmen, u. a. `klasse.js:90-93/112/116/149-152/159-176/205-210/221-227`,
  `store.js:45/58-59/412-419/663-681/764-767`, `repeat.js:21/481-485/491/495-500/510-512/560-565`,
  `sicherung.js:19/23/99/125-127/152-157/216`, `app.js:47-50/195-220/223-230/254`, `mebis-paket.js:118/127-131`,
  `lehrkraft.js:19-24/34-37/41/46/48-51/71-75/84/190-191/199/227-243/247`, `index.html:48/110/225/245/261`,
  `sw.js:4` (-25), `spiel.mjs:35` (nur Chromium), `test/views/lehrkraft.test.js:111-114/132/196-208/217-218`,
  `test/packs/hoeren.test.js:877-894`, `test/qr.test.js:126-128`, `test/mebis-modus.test.js:346`.
- `klasse.js` bindet nichts ein. `repeat.js` bindet `store.js` schon ein (`repeat.js:5`). `uebernimmKlasse` in
  `repeat.js` kann also `setKlasse`/`clearKlasse` aufrufen, ohne dass Module sich im Kreis einbinden. `lehrkraft.js`
  braucht über `klasse.stoffWaehlbar` weder `repeat.js` noch `practice.js`, deshalb bleiben der Test `:111-114` und
  `ueberlauf.mjs:81` unberührt.
- Die Umstellungen in `store.js` (`:238`, `:331-333`, `:429`) bauen `klasse` mit `...s.klasse` neu. Damit bleibt
  ein künftiges `klasse.stoff` bei `load` erhalten. `reset` (`:766`) und `mergeImport` (`:216`) übernehmen `klasse`
  als Ganzes. Das passt zu 3.2.
- Feld-Regel aus CLAUDE.md: Form, Voreinstellung (fehlt), Lesefunktion (`stoffLkOf`, in `klasse.js` `stoffVon`),
  Schreibstelle (`setKlasse`) sind festgelegt. Dass `STAND_FELDER` gleich bleibt, ist richtig: Der Schlüssel
  oben im Stand heißt weiter `klasse`, und `standOk` prüft nur die obersten Schlüssel. Die Unterfelder prüft allein
  `klasseOk` über `form` (`sicherung.js:125-127`), und `form` lehnt fremde Schlüssel ab. Eine App mit Format 2
  meldet daher „keine Sicherung“, sobald `klasse.stoff` dasteht. **Format 3 ist deshalb nötig und richtig** (das
  gilt auch für `cmi.suspend_data`, `scorm.js:140-151` liest über `readBackup`). `MARKER_AB_FORMAT` bleibt
  `{ 2: … }`, damit gilt der Marker auch für Format 3.
- Gegenprobe „alte Links bleiben gleich“: `buildLink` hängt `stoff` nur mit Vorschlag an. `parseLink` liefert ohne
  `stoff` kein Feld. Die vorhandenen `deepEqual`-Tests bleiben also gleich.
- Nebeneinander AP 2 und AP 3: Die Dateien überschneiden sich nicht (`index.html`/`lehrkraft.js`/`lehrkraft.test.js`
  gegen `practice.js`/`app.js`/`css`/`practice.test.js`/`mebis-modus.test.js`). `lehrkraft.test.js:132` liest
  `app.js`. Der Plan sichert ab, dass die Zeichenkette dort wörtlich bleibt (3.3).
- Texte: Lehrkräfte werden mit „Sie“ angesprochen, Kinder mit „du“. Kein Wort aus der Wortliste, durchweg „Stufe“,
  kein „Pflicht“ oder „Aufgabe“.
- `vergleich.mjs cd64699` → 0 Unterschiede ist erreichbar, weil es keine Änderung an Paketen, Engine oder Aufgaben
  gibt. Cache `-26` ist richtig.

## Befunde

### B1 – Liste der „geänderten Erwartungen“ in AP 1 unvollständig (Format 3)

Plan, AP 1: „Geänderte Erwartungen … `test/sicherung.test.js:72-73` … und `:899`; `test/scorm.test.js:128` …, sonst
keine.“ Gemessen in einer Kopie mit `SICHERUNG_FORMAT = 3`: `npm test` → 1210 Tests, **6 rot**. Weitere feste
Annahmen von Welle 16 liegen hinter dem jeweils ersten Abbruch:
- `test/sicherung.test.js:913`: In der Schleife `format of [1, 2, 3]` erwartet sie für Format 3 „neuer“. Mit Format 3
  lädt das jetzt (mit Marker) bzw. ergibt „keine“ (ohne Marker).
- `test/sicherung.test.js:938`: `eigen.format, 2`.
- `test/sicherung.test.js:941`: `{ ...eigen, format: 3 }` → „neuer“.
- `test/scorm.test.js:787`: `neu.format, 2`.
- `test/scorm.test.js:796-797`: `echt.format, 2` und „Format 2 ist für ein Paket mit Format 1 neuer“.

**Fix:** Diese Stellen mit Grund in die Liste „Geänderte Erwartungen“ von AP 1 aufnehmen, jeweils mit der neuen
Form. Statt fester 3 besser „`SICHERUNG_FORMAT` + 1 → neuer“, damit Welle X nicht wieder dieselben Stellen anfasst.
Die Schleife bei `:908` läuft dann über `[1, 2, 3, SICHERUNG_FORMAT + 1]`. Format 2 und 3 verhalten sich mit Marker
gleich (laden), ohne Marker ergeben beide „keine“. Dazu ein neuer Fall: Format 2 mit `klasse.stoff` lädt in dieser
App (die Form gilt für alle Formate). Außerdem den Kopfkommentar in `src/scorm.js:4-6` („seit Welle 16 Format 2 …
kein neues Spielstand-Feld“) nachziehen. `scorm.js` gehört dazu in die Dateiliste von AP 1 (nur Kommentar).

### B2 – Satz K2 behauptet etwas, das der Code nicht weiß

K2: „Deine Lehrkraft schlägt n Stufen vor. **Du hast die Auswahl geändert.**“ Er steht da, sobald `stoffOf` ≠
`stoffLkOf`. Das gilt auch dann, wenn die Schülerin nichts geändert hat:
- nach „Zurücksetzen“: `store.reset` löscht `state.stoff` (`store.js:760-767`), behält aber `klasse` samt Vorschlag
  (Plan 3.2);
- nach „Sicherung laden“: `mergeImport` behält `klasse` des Geräts, `stoff` kommt aus der Datei (`sicherung.js:213-216`,
  Plan 3.2);
- nach Übernehmen eines Links mit demselben Vorschlag, aber anderem Jahrgang, wenn vorher z. B. `#klasse=keine` mit
  anschließendem Reset die Auswahl geleert hatte.

Das verstößt gegen die Regel „Zusagen nie stärker formulieren, als der Code hält“. Z10 prüft nur K1 und die Zahl.

**Fix:** K2 neutral fassen, z. B. „Deine Lehrkraft schlägt n Stufen vor. Angehakt ist gerade eine andere Auswahl.“
(oder nur „Deine Lehrkraft schlägt n Stufen vor.“, das ist ohnehin der Rückfall). Z10 um K2 erweitern: K2 steht genau
dann da, wenn es einen Vorschlag gibt und `stoffOf` ≠ `stoffLkOf`. Die Zustände nach `reset` und `mergeImport`
gehören schon zum Folgen-Test.

### B3 – Zusage K3/T4 „kommen in die Runde, sobald sie offen sind“ ohne Test und nicht ganz wahr

K3 („Sie kommen in die Runde, sobald sie offen sind.“) und T4 („… kommt dort erst in die Runde, wenn sie offen ist“)
sind Zusagen, haben aber keine Zeile in der Tabelle Z1–Z10. Und sie gelten nicht für jeden Fall:
`stoffPlan` lässt Hörstufen ohne Ton weg, sobald andere Stufen da sind (`repeat.js:513-516`). Außerdem nimmt eine
Runde höchstens `MAX_STUFEN` = 3 (`repeat.js:15`), der Rest kommt erst über „Noch eine Runde“.

**Fix:** Entweder neue Zeile Z11 mit Folgen-Test: Jede angehakte, offene Stufe kommt mit `done` über wiederholte
`stoffPlan`-Aufrufe irgendwann in den Plan, ausgenommen Hörstufen ohne Ton, wenn es andere Stufen gibt. Gegenprobe:
`stoffPlan` filtert `lk`-Stufen. Oder den Text abschwächen („Sie sind dabei, sobald sie offen sind.“ hat dieselbe
Schwäche, besser: „Bis dahin übst du die anderen.“) und den Fall „Hören ohne Ton“ ausdrücklich ausnehmen.
Voreinstellung: Test Z11, dazu bei K3 der Zusatz für Hören nicht nötig, wenn Z11 die Ausnahme nennt. Die Formulierung
entscheidet Fable.

### C1 – Neue Lehrkraft-Karte fällt in zwei vorhandene Test-Ausschnitte

`test/views/lehrkraft.test.js:150` und `:211` schneiden `index.html` von `<h3>Was ist dran?</h3>` bis `<h3>Link für
die Klasse</h3>`. Die neue Karte steht genau dazwischen (Plan 4). Dann gilt für sie still die Klassenliste von
`:221` (nur `lk-vz-*`, `dran-row`, `dran-pack`, `small`, `muted`, `card`, `stack`, `row`, `btn`, `ghost`) und das
du-Verbot von `:152`. Ein statisches `class="st-packs"` o. ä. in `index.html` macht `:221` rot.
**Fix:** In AP 2 festhalten, dass in `index.html` nur Klassen aus dieser Liste stehen (die `st-*`-Klassen kommen
erst über `stoffFormHtml` hinein). Andernfalls `:221` als geänderte Erwartung aufführen.

### C2 – Grenze „ab wie vielen Paketen kein Code“ ist schon messbar

[OFFEN bis AP 2] in 3.5 lässt sich jetzt beantworten: Mit dem längsten `dran`-Link (159 Zeichen) und den breitesten
Masken passen 1 Paket (180/V9), 2 (195/V10) und 3 (210/V10), ab 4 Paketen (225) gibt es keinen Code mehr. Die
Zahlen kann AP 2 als Test festschreiben.

### C3 – Welche Lesung entscheidet „anders“ in `uebernimmKlasse`/`klasseStoffNote`?

`sameKlasse` vergleicht die rohen Mengen (`stoffVon`), `stoffLkGleich` die bereinigten (`stoffLkOf`). Für
`uebernimmKlasse` und `klasseStoffNote` sagt der Plan nicht, welche Lesung gilt (LESSONS 07.12.2026: „genau diese
eine Lesefunktion“). **Fix:** Festlegen, dass beide über dieselbe Funktion vergleichen wie `sameKlasse` (rohe Menge
aus `stoffVon`), und Z4 mit einem Stand prüfen, der eine nicht mehr vorhandene ID in `klasse.stoff` trägt.

### C4 – Manipulierte Datei mit Format 1 und `klasse.stoff` wird nicht umbenannt

Der neue `klasseOk` nimmt `klasse.stoff` in jedem Format an. Bei einer Datei mit Format 1 ohne Marker benennt
`migrateSchritte` `state.stoff` um (`store.js:412-419`), `klasse.stoff` aber nicht. Echte Dateien mit Format 1 oder 2
tragen kein `klasse.stoff`, deshalb ist das harmlos. **Fix (wahlweise):** Entweder `klasse.stoff` erst ab Format 3
annehmen oder `migrateSchritte` gleich mitnehmen lassen. Das passt zu Risiko 5.

### C5 – Ältere App-Fassungen verwerfen den ganzen Link

Ein Gerät mit älterem Stand der App (Cache ≤ -25, ohne Netz) liest `…&stoff=…` streng als ungültig. Es zeigt den
Hinweis „Dieser Link funktioniert hier nicht“ und übernimmt auch den Jahrgang nicht. Das ist gewollt streng (wie bei
`vz` in Welle 13), sollte aber in Risiko 6 stehen.

### C6 – `paketName` „eigene-auswahl“, obwohl `#tCustom` versteckt bleibt

Mit Vorschlag heißt das Lernpaket `notenheld-mebis-eigene-auswahl.zip`. `isPreset` beachtet `stoff` aber nicht,
deshalb bleibt der Satz „Eigene Auswahl: …“ verborgen und `klasseText` sagt nicht „eigene Auswahl“. Das ist so
gewollt (3.4), wirkt aber uneinheitlich. Vorschlag: der Name für die Rückfrage nach der Rückkehr, z. B.
`…-jahrgang-7-vorschlag.zip`.

### C7 – Format 3 auch ohne Vorschlag

Mit Format 3 schreibt jede Sicherung und jedes `cmi.suspend_data` Format 3, auch ohne `klasse.stoff`. Ein älteres
Paket oder Gerät meldet dann „neuere Version“, obwohl es den Stand lesen könnte. Das ist dieselbe Abwägung wie in
Welle 16 und in Risiko 6 genannt, also nur zur Kenntnis.

### C8 – CSS-Test-Abschnitte

Ergänzt AP 3 CSS bei `css/style.css:867-887`, verlangt `test/css.test.js:252-276` den Vorsatz `st-` im Abschnitt
„Wiederholen nach Stoff“ sowie eine feste Reihenfolge der Abschnitte. Neue Klassen (z. B. für `#stLkInfo`) heißen
also `st-lk-…`. Das gehört als Satz in AP 3.

## Zusammenfassung für den Bau

Vor AP 1 einarbeiten:
- B1: vollständige Liste der Format-Erwartungen, `scorm.js` (nur Kommentar) in die Dateiliste;
- B2: K2 neutral fassen und in Z10 prüfen;
- B3: Zusage K3/T4 als Z11 testen oder abschwächen.

Die Hinweise C1–C8 nach Ermessen, C1 und C3 am besten gleich mit. Gegen die Form der Link-Angabe, den Ort im
Spielstand, Format 3, die Aufteilung der Arbeitspakete und die Läufe bestehen keine Einwände.
