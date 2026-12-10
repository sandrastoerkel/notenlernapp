# Prüfung Welle 15 G (Fable, unabhängig) – Reiter „Sichern“

Stand: Zweig `welle-15g`, Kopf 4659caf, gegen live `main` ae17ffc. Geprüft am 10.12.2026 in eigenen Kopien
(drei Worktrees, am Ende entfernt); der Arbeitsbaum `/home/claude/nla-work` wurde nicht verändert.

**Urteil: A0 B0 C8**
**push-bereit: ja**

## Eigene Messungen (alle aus diesem Lauf)

| Lauf | Ergebnis |
| --- | --- |
| `npm test` (Kopie, 4659caf) | 1171 Tests, 1171 grün, 0 rot (57 s) |
| `node docs/screens/vergleich.mjs ae17ffc` | 592 Runden, 25182 Zustände je Seite, 16 Runden mit Unterschieden, alle im Paket Notenwerte: Stufe 6 acht Runden (nur Feld `fb`), Stufe 7 acht Runden (vier nur `fb`, vier `fb` + `next` ab Schritt 4). Kein anderes Paket. |
| `mebis.mjs` (Chromium 158, WebKit 26.6, Firefox) | je 103 ok, 0 Fehler (382 s) |
| `ueberlauf.mjs BREITEN=320` (dunkel, voller Lauf) | 0 Treffer, 0 Überlappungen, 0 Konsolenfehler; Reiter 46,3 / 46,3 / 46,3 / 46,3 / 54,2 / 48,8 px, Beschriftung „Sichern“ 40,8 px; Hörprobe 51 vor / 60 nach |
| `ueberlauf.mjs BREITEN=420` (hell, voller Lauf) | 0 / 0 / 0; alle Reiter 64,7 px; Hörprobe 51 vor / 59 nach |
| `ueberlauf.mjs NUR_SICHERUNG=1 BREITEN=320` | 0 Treffer; 6 Zustände ohne Tipp, 6 mit iPhone-Tipp, Dialog 288 px |
| Eigenes Skript: Reiter „Sichern“ bei 320 und 360 px in Chromium, WebKit, Firefox | Ansicht sichtbar, Statistik versteckt, kein Seitenüberlauf (scrollWidth = Fensterbreite), keine Beschriftung ragt hinaus, Knöpfe 254 × 45 px (320), 0 Konsolenfehler; Statistik zeigt die Karte nicht mehr, „Fortschritt zurücksetzen“ und „Für Lehrkräfte“ stehen dort. Bilder bei 320 px (WebKit mit iPhone-Tipp, Ende der Statistik) angesehen. |
| Gegenproben (22 einzelne Veränderungen am echten Quelltext, je voller `npm test`) | 21 rot, 1 grün (M19, siehe C2) |

Die Zahlen des Umsetzers (1171, vergleich 592/16, ueberlauf 0/0/0, mebis 3 × 103) stimmen mit meinen überein.
Die Einzelläufe „jede der 47 Testdateien mit `timeout 120`“ habe ich nicht wiederholt.

### Startkarten-Frage des Umsetzers (tonleitern-10 bei 641 px)

Eigenes kleines Skript, beide Stände nebeneinander (ae17ffc und 4659caf), 640 px hoch, alles offen, mit Empfehlung,
oberer Rand des ersten Knopfs:

| Stufe | 320 px ae17ffc | 320 px 4659caf | 420 px ae17ffc | 420 px 4659caf |
| --- | --- | --- | --- | --- |
| tonleitern-10 | 641 | 641 | 605 | 605 |
| tonleitern-12 | 569 | 569 | 608 | 608 |
| intervall-3 | 569 | 569 | 561 | 561 |
| noten-12 | 576 | 576 | 563 | 563 |
| notenwerte-6 | 496 | 496 | 492 | 492 |

Grenze in beiden Ständen 580 px, Leiste unten in beiden 60 px hoch (fünf bzw. sechs Reiter). **15 G hat daran nichts
geändert.** Dass tonleitern-10 den ersten Bildschirm nicht erreicht, ist seit Welle 11 bekannt und im Skript vermerkt
(`docs/screens/ueberlauf.mjs:436–439`, „erreicht das ohne Verlust an Inhalt nicht; seine Lage steht nur in der Ausgabe“);
für tonleitern-12 gilt die Vorgabe nur bei 320 px (`FIRST_SCREEN_320`). Kein Befund für 15 G.

## Drei Perspektiven

### 1. Schülerin / Schüler
- „Sichern“ steht als sechster Reiter mit Symbol und sichtbarer Beschriftung unten, bei 320 px ohne Überlauf, jeder
  Reiter ≥ 46 px breit. Die Ansicht beginnt mit „Sichern“ / „Fortschritt sichern“, dem unveränderten Satz und den beiden
  Knöpfen im ersten Bildschirm. Leichter zu finden als am Ende der langen Statistik; auch die mebis-Leiste
  („Speichere am Ende eine Sicherung als Datei.“) führt jetzt zu einem sichtbaren Ort.
- Texte: du-Form, urteilsfrei, keins der verbotenen Wörter in den neuen oder verschobenen Texten. Kein neuer
  Schülertext außer dem Reiter und der Oberzeile „Sichern“.
- C1 (punktierte Achtel): der Satz „Zwei Achtel füllen einen Schlag.“ fällt dort weg, wo er vom Gefragten (¾ Schlag)
  ablenkte; Stufe 7 läuft danach weiter wie die übrigen Aufgaben der Stufe. Achtel und Sechzehntel ohne Punkt
  unverändert (Test über alle Werte aller Stufen; Gegenprobe M06 rot).
- „Fortschritt zurücksetzen“ bleibt in der Statistik, getrennt von „Sicherung speichern“: gut gegen Fehltipps.

### 2. Lehrkraft / mebis
- „Notenheld gibt keine Bewertung an mebis.“ hält: `src/scorm.js` nutzt nur `cmi.suspend_data`, `cmi.exit`,
  `cmi.completion_status` (nur „incomplete“); Test „keine Bewertung: über alle Abläufe …“ (`test/scorm.test.js:747`).
- Neuer Satz zur Bewertungsspalte: in der Sache richtig und hilfreich, im Detail etwas zu bestimmt → C1.
- Zusagen zur Sicherung (README, KONZEPT: „im Reiter „Sichern““) stimmen mit dem Code; im mebis-Modus kein Home-Tipp,
  kein `persist()`, Karten- und Dialogsatz nach dem Status der Sitzung (Gegenproben M01–M03, M10, M11, M20 rot).
- SCORM C1 (`src/scorm.js:190`): nur genau „true“ oder „false“ + 103 zählt als gestartet. Entspricht dem Verhalten
  einer SCORM-2004-Laufzeit bei zweitem `Initialize`. Der geschärfte Test unterscheidet (M07 alte Bedingung rot,
  M21 „103 auch bei anderer Antwort“ rot).
- Lernpaket: `./src/views/sichern.js` steht in `PAKET_DATEIEN` und in `PRECACHE` direkt nach `stats.js` (M04, M05 rot);
  `mebis.mjs` in drei Motoren grün, einschließlich „Sichern“ im Rahmen bei 320 und 420 px.

### 3. Code / Tests
- Der Umzug ist ein reiner Umzug: `src/views/sichern.js` enthält die Abläufe aus `stats.js` wortgleich (Diff gelesen),
  dieselben IDs, dieselben Texte aus `src/sicherung.js`. Einzige Verhaltensänderung: `render()` der Ansicht ruft
  `ctx.renderTop()` (Kopfzeile nach „Laden“), die Statistik liest den Stand beim nächsten Öffnen.
- `app.js`: `VIEWS` mit `sichern`, `roundDone` über `sichern.persistAfterRound`; `show()` behandelt den Reiter wie die
  anderen (kein Eintrag in der Adresszeile).
- Geänderte Test-Erwartungen sind alle an der Stelle mit „geändert (15 G)“ und Grund markiert
  (`test/views/stats.test.js`, `test/mebis-modus.test.js`, `test/packs/notenwerte.test.js`); keine Erwartung wurde
  still gelockert. Die zwei inhaltlich geänderten Erwartungen (Wortlaut nach punktierter Achtel) folgen aus C1.
- `sw.js`: Cache `notenheld-v0.2.0-24` (M12 rot).

## Befunde

| Nr. | Klasse | Stelle | Befund | Vorschlag |
| --- | --- | --- | --- | --- |
| C1 | C | `src/views/lehrkraft.js:86`, `index.html:276`, `test/views/lehrkraft.test.js:283` | „mebis zeigt trotzdem eine Bewertungsspalte **mit 0**“ ist etwas bestimmter, als der Moodle-Quelltext (Stand 4.5, `mod/scorm`) hergibt: Die Spalte wird immer angelegt (`lib.php`, `scorm_grade_item_update`, Höchstwert 100). Einen Wert je Schülerin schreibt Moodle beim Speichern aber nur, wenn `score.raw` oder ein Status „completed“/„passed“ ankommt (`locallib.php:560–567`) – beides schickt Notenheld nie. Die 0 entsteht erst, wenn die Aktivität erneut gespeichert wird (z. B. Paket ersetzen: `lib.php:269` → für alle mit Versuch `scorm_grade_user` = 0). Bis dahin ist die Spalte vermutlich leer („–“). Die Bitte, sie zu verbergen, bleibt in beiden Fällen richtig; niemand wird in die Irre geführt. Welche Moodle-Version mebis nutzt: [OFFEN]. | Später, mit dem Kollegentest: Wortlaut z. B. „mebis legt trotzdem eine Bewertungsspalte an (leer oder mit 0) – bitte verbergen Sie sie in den Bewertungen.“ Gleiches in README. Bleibt als Entwurf für die Durchsicht nach der Rückkehr. |
| C2 | C | `index.html:203`, `test/views/sichern.test.js` | Gegenprobe M19 bleibt grün: `<section id="view-sichern" hidden>` ohne `hidden`. Folge wäre gering (`show()` setzt `hidden` beim Start für alle Ansichten; nur bis das Modul geladen ist, stünde die Karte unter der Startseite). Regel: jede grüne Veränderung wird ein Test. | Im Test „Ansicht „Sichern“ …“ eine Zeile: jede Ansicht außer `view-home` trägt im HTML `hidden`. |
| C3 | C | `docs/PLAN.md` „Umgesetzt 15 G“ (≈ Zeile 8081–8083 und ≈ 8104–8105), „Nachtrag 15 G“ | Drei überholte Zeilen: (a) „[OFFEN Sandra] ob auch „Fortschritt zurücksetzen“ in den Reiter „Sichern“ soll“ – laut Nachtrag bereits entschieden (bleibt in der Statistik); (b) „Nicht gebaut … Zusammenführen, B1-Satz, C1 `scorm.js` … [OFFEN]“ – inzwischen gebaut (5e08221, f4349ad); (c) „Offen für die Prüfung: Gegenprobe zu C1 bleibt grün“ – erledigt (7ebde09). | Je Zeile „erledigt (Commit)“ ergänzen. |
| C4 | C | `docs/PLAN.md` „Texte – Entwurf, nach Rückkehr … prüfen“ (15 G) | Die Entwürfe stehen an zwei Stellen: Reiter/Oberzeile/Doku-Wortlaut im Abschnitt 15 G, der Satz zur Bewertungsspalte unter „Geprüft Welle 15 F“. Vollständig, aber nicht „gesammelt im PLAN der Welle“ (Entscheidung 10.12., Punkt 3). | Im Abschnitt 15 G eine Zeile mit dem Bewertungs-Satz (wörtlich) und dem Wegfall des Satzes nach der punktierten Achtel ergänzen. |
| C5 | C | `README.md:49`, `CLAUDE.md:19`, `HANDOFF.md:6–8` | „nicht gepusht“ / „noch nicht live“ / „Als Nächstes: Prüfung, Push“ – stimmt bis zum Push, danach nicht mehr. | Mit dem Push nachziehen (Sachstand; `CLAUDE.md` „Stand“ darf der Koordinator). |
| C6 | C | `src/views/sichern.js` `render()` (mebis, Status nicht schreibbar) | Schon in 15 F als C3 notiert, durch den eigenen Reiter sichtbarer: Speichert die App nicht in mebis (Leiste „mebis antwortet nicht …“), zeigt „Sichern“ nur Überschrift und zwei Knöpfe, keinen Satz. Nach „Schließen“ der Leiste fehlt jede Erklärung. Bewusst so (kein Satz, der nicht stimmt). | Später mit einem neuen, freigegebenen Satz für diesen Zustand; nicht ohne Freigabe erfinden. |
| C7 | C | `HANDOFF.md:5`, `HANDOFF.md:8`, `docs/PLAN.md` ≈ 8108/8124, `test/scorm.test.js:256` | Öffentliches Repo: neu sind die Wörter „Urlaubs-Lauf“ und „… ~2 Wochen weg“. Dass etwa zwei Wochen ohne die Inhaberin gearbeitet wird, steht bereits auf `main` (PLAN, „Entscheidungen … 10.12.2026“), der Zweig heißt öffentlich `urlaub` – es kommt also nichts Neues hinaus. Keine Namen von Schulen oder Dritten, keine Kontaktdaten im Diff gefunden. | Künftig neutral formulieren („Lauf ohne Rückfrage“). Keine Änderung an der Historie. |
| C8 | C | außerhalb des Repos: `mebis-test/ANLEITUNG-Lernpaket-fuer-Lehrkraefte.md` | Laut PLAN an drei Stellen auf „im Reiter „Sichern““ umgestellt; liegt nicht im Repo, konnte ich nicht prüfen. | [OFFEN] – nach der Rückkehr gegen die App lesen. |

Keine A- und keine B-Befunde.

## Entscheidungen zu offenen Fragen (eigene Empfehlung)

1. **„Fortschritt zurücksetzen“ in den Reiter „Sichern“?** Startwert bestätigt: bleibt in der Statistik. Grund: Neben
   „Sicherung speichern“ / „Sicherung laden“ wäre es ein Fehltipp mit Folgen; „Sichern“ bleibt so eine Ansicht, in der
   nichts verloren gehen kann. Laut „Nachtrag 15 G“ ist das auch schon per Knopf so entschieden – die Zeile
   „[OFFEN Sandra]“ in „Umgesetzt 15 G“ ist überholt (C3).
2. **Satz zur Bewertungsspalte live?** Ja, als Entwurf. Er ist in der Handlung richtig (Spalte verbergen) und schützt
   davor, dass Kinder eine „0“ sehen; die Unschärfe „mit 0“ (C1) klärt der Kollegentest. Bleibt auf der Liste
   „Texte – Entwurf“.
3. **Reiter-Name und Kopf („Sichern“ / „Fortschritt sichern“) live?** Ja: Name entschieden, Überschrift ist der
   bisherige Kartentitel, Oberzeile nach dem Muster der Statistik.
4. **C1 punktierte Achtel ohne Satz live?** Ja; `vergleich.mjs` zeigt genau diese und nur diese Änderung.
5. **Startkarte tonleitern-10 (641 px):** nicht durch 15 G verursacht, bekannter, dokumentierter Stand – keine
   Korrektur in dieser Welle.
6. **Schrift/Abstände der Reiter verkleinern?** Nein: bei 320 px passt alles ohne Eingriff (nur sechs statt fünf
   Spalten), in drei Motoren gleich gemessen.

## Gegenproben im Einzelnen (Kopie, je voller `npm test`)

Rot (21): M01 Home-Tipp auch im mebis-Modus · M02 `persistOnBackup` ohne mebis-Sperre · M03 `persistAfterRound` ohne
mebis-Sperre · M04 `sw.js` ohne `sichern.js` · M05 Paketliste ohne `sichern.js` · M06 `bridgeOf` nur bei punktierten
Pausen leer · M07 `scorm.js` alte Bedingung · M08 Bewertungs-Satz nur in `index.html` entfernt · M09 Meldung vor
`render()` · M10 `mebisSpeichert` immer wahr · M11 Dialogsatz im mebis-Modus nicht gesetzt · M12 Cache -23 ·
M13 Reiter „Sichern“ zeigt auf `stats` · M14 „Laden“ ohne `ctx.save()` · M15 Fokus auf „Laden“ · M16 Datei-Eingabe
nicht geleert · M17 `persist` vor der Datei · M18 Jahrgangszeile im mebis-Modus wie Web · M20 mebis-Satz bleibt bei
Fehler sichtbar · M21 103 zählt auch bei anderer Antwort · M22 Link „Für Lehrkräfte“ zusätzlich in „Sichern“.

Grün (1): M19 `hidden` an `#view-sichern` im HTML entfernt → C2.

## Nicht geprüft
- Echte Geräte (iPhone, Android), echtes mebis: [OFFEN], wie im PLAN vorgesehen.
- Jede Testdatei einzeln mit `timeout` (nur der Gesamtlauf).
- `uhr40.mjs`, `pruefung.mjs`, `screenshots.mjs` (nicht Teil der Push-Bedingung; `pruefung.mjs` und `screenshots.mjs`
  wurden im Diff gelesen, nicht ausgeführt).
