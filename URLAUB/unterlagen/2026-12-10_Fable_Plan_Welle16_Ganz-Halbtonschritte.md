# Feinplan Welle 16: „Ganz- und Halbtonschritte vor Intervalle 3“

Plan vom 10.12.2026 (Fable, nur gelesen, nichts geändert; vom Koordinator wörtlich gespeichert). Erste Welle nach 15 F (Entscheidung Sandra 10.12.2026, Punkt 6). Zweig `welle-16-schritte` von `main` nach dem Push von 15 F (bis dahin von `welle-15f`, danach rebase). Cache `notenheld-v0.2.0-23`.

**Koordinator 10.12.2026:** alle Voreinstellungen (fett) gelten nach Sandras Regel vom 08.12.2026 („nimm immer deinen Vorschlag“); Name „Welle 16“. Planprüfung durch unabhängigen Opus-Agenten.

## 1. Kontext (aus dem Code, Stand `welle-15f` 41bdbf1)

- Die drei Stufen „Ganz- und Halbtonschritte“ sind `tonleitern-1` … `-3` (`src/packs/tonleitern.js:1015-1041`, Vorrat `ITEMS_1..3`, `stepQuestion`, Hilfen `planHelps(STEP_DEMO)`, `guess: true`, statKeys `stepStat` = „Halbton e'–f'“). Das Paket „Tonleitern“ hat 13 Stufen, Kanten `tonleitern-4/5/12/13 → tonleitern-3` (`:1003-1013`).
- „Intervalle“ steht in `PACKS` vor „Tonleitern“ (`src/packs/index.js:12`, Entscheidung Welle 11, 4). Intervalle 3/4 haben deshalb `stepNeeds: [["intervall-2"], []]` – Schritt 2 (Halbtöne) ohne Grundlage, Kommentar `intervalle.js:569-571`; `repeat.needsOf`/Test `repeat.test.js:448-455` verlangen: Ziel einer Kante liegt im selben Paket weiter vorn oder in einem früheren Paket.
- Weitere Kanten auf die drei Stufen: `hoeren.js:174-175` (`hoeren-1/-2 → tonleitern-3`); auf spätere Tonleitern-Stufen: `dreiklang.js:404-409` (`tonleitern-9`, sechsmal, dazu `stepNeeds` in 9, 11, 13).
- Jahrgang (`src/klasse.js:52-57`): `tonleitern: 9` (J5), `13` (ab J6); Kommentar ordnet Mu5 „Ganz- und Halbtonschritt“ den Stufen 1–3 zu.
- Umstellungen: `store.js` `migrate*` mit Marker in `migrated`, `fresh()` trägt alle sechs Marker (`:33-63`); Reihenfolge `migrateAll` (`:383-390`); Muster „ein Durchgang in neue Objekte“, `rep`/`basics`/`basicsOk`/`klasse.dran`/`klasseOffen` wandern mit (Regel W-C6), seit 15 C dazu `stoff` und `geuebt` (nicht in `fresh()`). `sicherung.js:94-95` kennt nur die sechs Marker (`FELD_OK.migrated`), `SICHERUNG_FORMAT = 1` (`:16`), Prüfreihenfolge in `readBackup`: Rahmen → Format (größer → „neuer“) → `standOk` (`:180-194`).
- Browser-Skripte nennen `tonleitern-1/-2/-3/-10/-12` von Hand (`ueberlauf.mjs:431,441,654`, `pruefung.mjs:132,153,156,178,189,442`); Regel CLAUDE.md: Stufen früherer Bedeutung über `renamed(…, RENAMED_*, …)` (`spiel.mjs:332`). `vergleich.mjs` vergleicht je `level.id` und sät mit `level.no` (`:110`).
- 15 F (parallel) ändert `store.js` (nur `useStorage`), `sw.js` (Cache -22, drei Dateien), `app.js`, `stats.js`, `sicherung.js` (zusätzliche Konstanten), `lehrkraft.js`, `index.html`, CSS, `test/sicherung.test.js`, `test/store.test.js`, `test/sw.test.js` (je nur anhängen). Das mebis-Paket nimmt alle Dateien aus `PRECACHE` (`sw.js`) – eine neue Paketdatei dort genügt (dazu `PAKET_DATEIEN` in `src/mebis-paket.js`, Test verlangt Gleichheit mit `PRECACHE` ohne `./` – Ergänzung Koordinator aus 15 F AP 1).

## 2. Entscheidungen (Voreinstellung fett, je ein Grund)

1. **Wohin mit den drei Stufen?** a) **Eigenes Paket „Ganz- und Halbtonschritte“ (`schritte`, 3 Stufen) zwischen „Notenwerte und Pausen“ und „Intervalle“; „Tonleitern“ schrumpft auf 10 Stufen (alt 4–13 → 1–10).** b) In „Intervalle“ als Stufen 3–5. c) Nichts verschieben, nur Kanten `intervall-3/4 → tonleitern-3` und die Regel lockern. Grund für a): erfüllt „vorziehen“ (Sandra 26.11.) mit genau einer Umbenennung (Tonleitern).
2. **Paket-ID `schritte`, Stufen `schritte-1..3`, Kurzname `short: "Tonschritte"`**. Grund: kurzer Link (`dran=schritte:3`), kurze Aufzählung.
3. **Umstellung alter Stände: reine Umbenennung in einem Durchgang (`RENAMED_SCHRITTE`), kein Merker `offen` nötig**. Grund: jede alte Stufe behält genau ihre Vorgängerin; nur die neue `tonleitern-1` (alt 4) ist als erste Stufe immer offen – mehr, nie weniger.
4. **Tonleitern-Code bleibt in `tonleitern.js`, `schritte.js` ist dünn (importiert `ITEMS_1..3`, `stepQuestion`, `pickStep`, `planHelps`, `STEP_DEMO`, `planBoard`-Teile)**. Grund: kleinster Diff.
5. **Reiter „Lernen“: neuer Reiter „Tonschritte“ (id `schritte`), dorthin ziehen die beiden Tafeln „Bauplan Dur“ (Violin, Bass) um; Tonleitern behält die übrigen fünf**. Grund: „jedes Paket hat seinen Reiter, kein Reiter leer“.
6. **Alte Lehrkraft-Links mit `dran=tonleitern:n` werden mit den neuen Nummern gelesen; n = 11–13 → ungültig (vorhandener Hinweis), kein Umrechnen in `parseLink`**. Grund: wie Welle 12 für `noten`; verteilte Links gibt es vor dem Kollegentest nicht.
7. **`SICHERUNG_FORMAT` 1 → 2**. Grund: der neue Marker `"schritte-neu"` wäre für eine ältere App „keine Sicherung“; mit Format 2 sagt sie „neuere Version“. Alte Dateien (Format 1, `test/sicherung-alt.json`) laden weiter.
8. **`schritte` nicht in `NEU_SEIT_W14`**. Grund: die Umstellung trägt ihn aus `tonleitern` ein.
9. **Texte von Intervalle 3 unverändert**. Grund: Sandra 26.11. „Wortlaut unverändert“; „Dafür brauchst du: … · Ganz- und Halbtonschritte“ ergänzt sich aus `skill`.
10. **Name „Welle 16“** (Koordinator).

## 3. Genaue Formen

**Paket `src/packs/schritte.js`** (neu): `{ id: "schritte", title: "Ganz- und Halbtonschritte", short: "Tonschritte", subtitle: <Entwurf, Abschnitt 6>, levels, learn: [Bauplan Dur treble, Bauplan Dur bass], blitz: null }`. Stufen `schritte-1..3` mit `no` 1..3 = heutige Tonleitern 1–3 (Titel, Hinweise, Untertitel, `example`, `question`, Hilfen, Vorführung, `guess: true`, statKeys wörtlich gleich). `VORAUSSETZUNGEN`: `1: { needs: ["noten-5", "noten-10"], guess }`, `2: { needs: ["noten-12"], guess }`, `3: { needs: ["noten-12", "noten-14"], guess, skill: "Ganz- und Halbtonschritte" }`.

**`PACKS`** (`index.js`): `[noten, notenwerte, schritte, intervalle, tonleitern, dreiklang, hoeren]`. `LEARN_TABS`: `…, { id: "notenwerte" }, { id: "takt" }, { id: "schritte", label: "Tonschritte" }, { id: "intervalle" }, …`. `sw.js`: `"./src/packs/schritte.js"` in `PRECACHE`, Cache `notenheld-v0.2.0-23`.

**Tonleitern** (10 Stufen `tonleitern-1..10` = alt 4–13, Hinweise/Titel unverändert). `VORAUSSETZUNGEN` neu: `1: { needs: ["schritte-3", "noten-12"], stepNeeds: [["schritte-3"], ["noten-12"]] }`, `2: { needs: ["schritte-3", "noten-12", "noten-14"], skill: "Dur-Tonleitern" }`, `5: { needs: ["tonleitern-2"] }`, `6: { needs: ["tonleitern-2"], skill: "Vorzeichen der Dur-Tonleitern" }`, `9: { needs: ["intervall-2", "schritte-3"], stepNeeds: [["intervall-2"], ["schritte-3"]] }`, `10: { needs: ["intervall-2", "schritte-3"] }` (3, 4, 7, 8 ohne Eintrag: Voreinstellung = nächste frühere Stufe ohne Hilfen).

**Kanten anderer Pakete**: `intervalle.js` `3: { needs: ["intervall-2", "noten-12", "schritte-3"], stepNeeds: [["intervall-2"], ["schritte-3"]] }`, `4: { needs: ["intervall-2", "noten-12", "noten-14", "schritte-3"], stepNeeds: [["intervall-2"], ["schritte-3"]], skill unverändert }` (5–7 unverändert). `hoeren.js` 1, 2: `["schritte-3"]`. `dreiklang.js` 9–14: `tonleitern-9` → `tonleitern-6` (auch in `stepNeeds` 9, 11, 13). Kommentar `repeat.js:425-427` auf Hören 3 beziehen.

**Jahrgang** (`klasse.js`, Reihenfolge wie `PACKS`):
- `D5 = { noten: 15, notenwerte: 10, schritte: 3, intervalle: 2, tonleitern: 6, dreiklang: 0, hoeren: 4 }`
- `D6 = { …, schritte: 3, intervalle: 4, tonleitern: 10, dreiklang: 8, hoeren: 10 }`, `D7` wie D6 mit `dreiklang: 14`; `mug` unverändert.
- Link: `dran=schritte:n` (0–3), `tonleitern:n` (0–10); `buildLink` nennt beide nur bei Abweichung. Längsten Link neu messen (ARCHITEKTUR „148 Zeichen, Version 8“ nachziehen).

**Umstellung** (`store.js`): `MIGRATION_SCHRITTE = "schritte-neu"`; `RENAMED_SCHRITTE` (13 Einträge: tonleitern-1..3 → schritte-1..3, tonleitern-4..13 → tonleitern-1..10); `DRAN_SCHRITTE(n) = { schritte: Math.min(n, 3), tonleitern: Math.max(n - 3, 0) }` (n > 13 wie 13). `migrateSchritte(s)`: nur ohne Marker; ein Durchgang in neue Objekte; `levels` ganzer Eintrag unter neuer ID (Kollision → `mergeLevel`), `current` nach Tabelle; `rep`, `basics`, `basicsOk`, `geuebt` Schlüssel umbenennen; `stoff` abbilden, Reihenfolge bleibt, Doppelte raus; `klasse.dran`/`klasseOffen`: `tonleitern` ganze Zahl ≥ 0 → `DRAN_SCHRITTE(n)` (vorhandenes `schritte` → Maximum), unbrauchbarer Wert bleibt; `notes`, `xp`, Serie, `sprueche`, `vz` bleiben; Marker setzen. `fresh().migrated` sieben Marker; `migrateV1` lässt ihn stehen. Reihenfolge `migrateAll`: `…, migrateDreiklang, migrateSchritte, migrateWiederholen, migrateKlasseOffen`. `sicherung.js`: `MARKER` + `MIGRATION_SCHRITTE`, `SICHERUNG_FORMAT = 2`. Kein neues Spielstand-Feld.

## 4. Zusagen (jede als Test über alle Zustände, mit Gegenprobe)

1. Sterne, beste Runde, Runden, `last`/`day`, Merker `offen` jeder alten Tonleitern-Stufe stehen danach unter der neuen ID; andere Pakete unverändert.
2. Was offen war, bleibt offen: offen_neu = umbenannt(offen_alt) ∪ {`tonleitern-1`} – über Marke/`dran.tonleitern` 0…13 × `unlockAll` × Jahrgang × Zweig.
3. Kasten, `basics`, `basicsOk`, `geuebt`, `stoff`: unverändert unter neuer ID, keine Fälligkeit verschoben.
4. Jahrgang: `dran`/`klasseOffen` nach `DRAN_SCHRITTE`; alte Voreinstellung → `dranFor(j, zweig)`; kein zweiter Dialog; `vz` bleibt.
5. Zweites Laufen ändert nichts; `current` für alle 13 alten Werte; v1-Stand; Kette aller Fassungen; `load` mit echten `PACKS`.
6. Sicherung: 17 Stände aus `test/sicherung-alt.json` → Sicherung → `readBackup` gleich; `format === 2`; Format 3 → „neuer“; unbekannter Marker → „keine“. (Koordinator: auch mebis-`suspend_data` aus 15 F mit Format 1 lädt.)
7. statKeys der drei Stufen wörtlich wie bisher, `notes` unverändert.

## 5. Bestehende Tests („geändert (Welle 16)“, je mit Stelle)

`test/repeat.test.js:355-425, 548, 155-166, 222-224, 368-369, 398, 414, 516-526, 676, 707-709, 738-751, 1089`; `test/noten-paket.test.js:138-143`; `test/packs/hoeren.test.js:769`; `test/hoeren-stummel.js:12`; `test/hoeren-jahrgang.test.js:171, 186`; `test/klasse.test.js:59-65, 90, 105, 173, 205-207`; `test/store.test.js:559-566, 197-271, 344, 731`; `test/sicherung.test.js:71-72, 163, 308, 121-133`; `test/noten-umstellung.test.js:322`; `test/dreiklang-umstellung.test.js:68, 428ff`; `test/views/home.test.js:26-45, 127, 165-170, 345-373, 504-505`; `test/views/practice.test.js:168, 275, 360-382, 409, 435-437`; `test/engine.test.js:276, 438, 527`; `test/repeat.sim.test.js:106, 117`; `test/packs/dreiklang.test.js` (1 Stelle); `test/packs/tonleitern.test.js` (Indizes; Stufen-1–3-Tests → `schritte.test.js`); `test/views/learn.test.js:70-72, 91`; `test/screens.test.js:84`. Unverändert: Tests zu Intervallen, Noten, Notenwerten, Dreiklang-/Hören-Vorräten, `test/packs/intervalle.test.js`.

## 6. Texte – Entwurf, nach Rückkehr von Sandra prüfen (Entscheidung 10.12., Punkt 3)

- Paket-Titel „Ganz- und Halbtonschritte“; Kurzname „Tonschritte“; Untertitel „Ganzton, Halbton und der Bauplan der Dur-Tonleiter“.
- Reiter „Lernen“: „Tonschritte“.
- Doku: ARCHITEKTUR, KONZEPT („sieben Pakete“), README-Paketliste.
- Rückfall bei 320 × 640 (Risiko 3): `skill` von `schritte-3` kürzer „Ganz-/Halbtonschritte“ – nur nach Messung, im Bericht.
- Alt-Texte: keine neuen Bilder.

## 7. Arbeitspakete (nacheinander, je ein Agent; jede Datei genau einem AP)

- **AP 1 Paket und Tonleitern 10** – `src/packs/schritte.js` (neu), `src/packs/tonleitern.js`, `src/packs/index.js`, `src/views/learn.js`, `sw.js` (+ `src/mebis-paket.js` `PAKET_DATEIEN`), Tests `test/packs/schritte.test.js` (neu), `test/packs/tonleitern.test.js`, `test/views/learn.test.js`, `test/sw.test.js`, `test/mebis-paket.test.js`.
- **AP 2 Kanten und Jahrgang** – `src/packs/intervalle.js`, `src/packs/hoeren.js`, `src/packs/dreiklang.js`, `src/klasse.js`, `src/repeat.js` (Kommentar); Tests `test/repeat.test.js`, `test/noten-paket.test.js`, `test/packs/hoeren.test.js`, `test/hoeren-stummel.js`, `test/klasse.test.js`, `test/hoeren-jahrgang.test.js`, `test/views/home.test.js`, `test/views/practice.test.js`, `test/engine.test.js`, `test/repeat.sim.test.js`, `test/packs/dreiklang.test.js`, `test/views/lehrkraft.test.js` (anhängen).
- **AP 3 Umstellung und Sicherung** – `src/store.js`, `src/sicherung.js`; Tests `test/schritte-umstellung.test.js` (neu), `test/store.test.js`, `test/sicherung.test.js`, `test/sicherung-faelle.js`, `test/noten-umstellung.test.js`, `test/dreiklang-umstellung.test.js`.
- **AP 4 Skripte, Vergleich, Doku** – `docs/screens/ueberlauf.mjs`, `pruefung.mjs`, `vergleich.mjs` (Option `--umbenannt`), `test/screens.test.js`, ARCHITEKTUR, KONZEPT, README, CLAUDE.md „Stand“, PLAN, LESSONS.

Reihenfolge AP 1 → (AP 2 ∥ AP 3) → AP 4.

## 8. Prüfung

- Je AP: `npm test`, jede Testdatei einzeln mit `timeout` (Umstellungs-Tests < 60 s).
- `vergleich.mjs <main nach 15 F>`: ohne Mapping erwartete Unterschiede nur in Tonleitern; mit `--umbenannt RENAMED_SCHRITTE` 0.
- Gegenproben in Repo-Kopie (Kante entfernt, `D5.schritte` 0, `LEARN_TABS` ohne `schritte`, `sw.js` ohne Datei, `MARKER`/`fresh()` ohne Marker …); grüne → Test.
- Browser: `ueberlauf.mjs` 320 + 420 (Startkarte Intervalle 3, Tonleitern 9, acht Reiter, Lehrkraft-Seite), `pruefung.mjs` nach `/tmp/notenheld-pruefung-w16/`.
- Unabhängige Prüfung (Fable, sonst Opus) aus drei Perspektiven; Push nach Entscheidung 10.12., Punkt 2.

## 9. Risiken

1. Rebase auf 15 F (`sw.js`, `store.js`, `sicherung.js`, Tests, Doku); `SICHERUNG_FORMAT` 2 erst in Welle 16.
2. Alte Links `tonleitern:11–13` werden ungültig.
3. 320 × 640: längere Zeile „Dafür brauchst du“ auf Intervalle 3.
4. Umstellungs-Tests über 3^13 Stände langsam → Teilmenge mit Begründung.
5. `vergleich.mjs` ohne Mapping zeigt erwartete Tonleitern-Unterschiede.
6. Acht Reiter in „Lernen“ bei 320 px.
7. Zusage „Jahrgang öffnet, schließt nie“: nach Umstellung genau `tonleitern-1` (alt 4) zusätzlich offen.

---

## Nachtrag: Planprüfung (unabhängiger Opus, 10.12.2026) und Korrekturen (Koordinator, Startwerte nach Sandras Regel 08.12.2026)

Prüfung: A3 B7 C8, „baubar nach Korrektur“. Alles unten gilt **vor** den Abschnitten 1–9, wo es ihnen widerspricht.

**Arbeitspakete neu (ersetzt Abschnitt 7, Lösung A3 a), nacheinander, nicht parallel):**
- **AP 1 Paket, Kanten, Jahrgang (alle Quellteile außer Umstellung):** `src/packs/schritte.js`, `tonleitern.js` (exportiert `stepQuestion`, `planHelps`, `STEP_DEMO`, `pickStep`, `planBoard`, ITEMS_1..3 – C8), `index.js`, `src/views/learn.js`, `intervalle.js`, `hoeren.js`, `dreiklang.js` (alle neun `tonleitern-9` → `tonleitern-6`), `klasse.js`, `repeat.js`, `sw.js`, `src/mebis-paket.js` (`PAKET_DATEIEN`, `schritte.js` an derselben Stelle wie in `PRECACHE` – C6). Tests: alle Testdateien, die **nicht** AP 2 gehören, inkl. `test/sprueche.test.js` (A1: `no` 8→5, 10→7, 11→8, Testtitel), `test/views/lehrkraft.test.js:35,37` (`tonleitern: 13` → 10), `test/qr.test.js:118` (Kommentar, C7). Am Ende von AP 1 dürfen nur Tests in den AP-2-Dateien rot sein; die Liste der roten Tests steht im Bericht.
- **AP 2 Umstellung und Sicherung:** `src/store.js`, `src/sicherung.js`, `src/scorm.js` (nur Kommentar `:3-4`, A2); Tests `test/schritte-umstellung.test.js` (neu), `test/store.test.js`, `test/sicherung.test.js`, `test/sicherung-faelle.js`, `test/scorm.test.js` (`:126` → „suspend_data nutzt `SICHERUNG_FORMAT`“ + Test: mebis-Stand mit Format 1 lädt; Test: Stand Format 2 im alten Paket = „neuer“, nichts geschrieben – C5), `test/noten-umstellung.test.js`, `test/dreiklang-umstellung.test.js`, `test/noten-paket.test.js` (`:191-199, 272`), `test/hoeren-jahrgang.test.js` (`:171-186`). Danach `npm test` ganz grün.
- **AP 3 Skripte, Vergleich, Doku:** wie altes AP 4, dazu `docs/screens/qr-gegenprobe.py` (Kommentar, C7), `pruefung.mjs:173` (C1), Regel in `test/screens.test.js`: keine Tonleitern-/Schritte-ID von Hand, nur über `renamed(…, RENAMED_SCHRITTE, …)` oder `PACKS`.
- Jeder Agent erstellt die Liste betroffener Testzeilen selbst neu mit `grep -rn 'tonleitern\|MIGRATION_\|migrateAll\|levels\[' test/ docs/screens/` (B2; die Liste der Prüfung ist Startpunkt: store.test 76-83, 115-191, 277-286, 578-601, 766-778; repeat.test 69-99, 534-535, 573, 731-732, 822, 863-864, 1131-1137; home.test 139-182, 479-501; practice.test 182-184, 284-322, 419, 523; klasse.test 34, 266; noten-umstellung 231-235, 284, 329-340; dreiklang-umstellung 63, 136, 281-288, 387, 409-414, 440-451; engine.test 544-550; packs/hoeren.test 39; learn.test 104; sicherung.test 169-173, 330-341) und ordnet jede Zeile genau einem AP zu.

**Entscheidungen zu den Befunden:**
- **B1:** Die Änderung wird angenommen (Zweck der Welle: Ganz-/Halbtonschritte sind die Grundlage für Schritt 2). Intervalle 3 und 4: `stepNeeds: [["intervall-2"], ["schritte-3"]]`. Nach Fehlern in Schritt 2 heißt die Empfehlung künftig „Tonschritte 3 üben“ bzw. „Grundlagen wiederholen“ statt „Stufe 3 mit Hilfen üben“ → in die Texte-Liste (Abschnitt 6). Die Sonderregel in `repeat.js:432/451` (Schritt ohne Grundlage) bleibt, mit Test über ein Probe-Paket; der Kommentar beschreibt die Regel allgemein (kein Bezug auf Hören 3). Tests `repeat.test.js:731-732`, `practice.test.js:284-293, 318-322` „geändert (Welle 16)“.
- **B3:** `vergleich.mjs --umbenannt RENAMED_SCHRITTE`: neue Seite sät mit der **alten** `no` (Umkehrung der Tabelle), Schlüssel werden abgebildet; dann 0 Unterschiede erwartet.
- **B4:** Reiter „Tonleitern“ verliert die Schlüsselwahl (Violin/Bass), „Tonschritte“ bekommt sie → in Abschnitt 6; Test „schritte mit Schlüsselwahl, tonleitern ohne“.
- **B5:** Umstellung: Kollision bei `levels` über das Muster `put` aus `migrateNoten` (`store.js:208`, behält `offen`/`last`/`day`), `rep` über `mergeRep`, `basicsOk` über `minDay`, `basics` und `geuebt` späterer Tag; `stoff`/`geuebt` nur umstellen, wenn vorhanden und in richtiger Form (Liste bzw. Objekt), keine leeren Felder anlegen, Nicht-Zeichenketten unverändert lassen. Je Fall Test + Gegenprobe.
- **B6:** Zusage 4 eng: „kein zweiter Dialog“ nur für die Voreinstellung des Jahrgangs. Ein bestätigter eigener Link mit `dran=tonleitern:n` öffnet nach der Umstellung erneut den Dialog (Bedeutung der Nummer hat sich verschoben) – als Test festgehalten, Satz in ARCHITEKTUR.
- **B7:** In Abschnitt 6 zusätzlich: „Tonschritte n“ überall, wo `pack.short` erscheint (Übungs-/Ergebnis-/Startseite, Engine); neue Zeile „Ganz- und Halbtonschritte“ auf der Lehrkraft-Seite, Tonleitern-Auswahl mit neuen Nummern/Titeln; Tipp „„Ganz- und Halbtonschritte“ hast du in der App noch nicht geübt.“ auf Intervalle 3/4 für alle, die Tonschritte nicht gespielt haben; „Grundlagen wiederholen“ zu Intervalle 3/4 enthält Aufgaben aus `schritte-3`. Der Prüfer sieht alles im Browser an.
- **C2:** Für den ersten Bildschirm bei 320 × 640 `reasonText` („Tipp: …“) über den Startknöpfen messen, auf Intervalle 3 und 4. Rückfall „Ganz-/Halbtonschritte“ nur, wenn die Messung es verlangt (ändert dann auch Tonleitern 1 und Hören – im Bericht).
- **C3:** Längster Link ca. 157 Zeichen → QR Version 9 (`qr.js` kann bis 10); messen, ARCHITEKTUR:1562 nachziehen, QR bei 320 px ansehen.
- **C4:** Ja: Format ≥ 2 ohne Marker `schritte-neu` → „keine Sicherung“ (Test + Gegenprobe).
- **C6:** Cache-Nummer nach dem Rebase auf 15 F festlegen (15 F +1).
