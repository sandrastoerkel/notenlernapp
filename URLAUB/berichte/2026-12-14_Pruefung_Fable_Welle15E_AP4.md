# Prüfung Welle 15 E, AP 4 „Skripte, Läufe, Doku, Cache“ (Fable, 14.12.2026)

Zweig `welle-15e`, HEAD 25eef45, AP 4 = 0f48583..25eef45. Unabhängig geprüft, Bau nicht gesehen. Arbeitsbaum nicht
verändert (`git status` leer), Veränderungen nur in einer Kopie ohne `.git` (`/tmp/review-ap4`).

**Urteil: bestanden mit Hinweisen – A0 B1 C8.** B1 (zwei kleine Tests/ein Abbruch in den Skripten) vor dem Push auf
`main` beheben; nichts davon betrifft die App selbst.

## Eigene Läufe

- `npm test`: **1268 Tests, 1268 grün, 0 rot** (deckt sich mit dem Bericht).
- `node docs/screens/vergleich.mjs cd64699`: **592 Runden, 25218 Zustände, kein Unterschied** (ohne `--umbenannt`).
- `node docs/screens/ueberlauf.mjs --selftest`: in Ordnung, Code 0. Die 15-Minuten-Läufe nicht wiederholt.
- `ENGINE=chromium,webkit BREITEN=320 node docs/screens/vorschlag.mjs`: 2 Läufe, 0 Abweichungen; WebKit meldet die
  414 px der Seite „Für Lehrkräfte“ wie im Bericht.
- `uhr40.mjs` nicht nötig – bestätigt: `git diff cd64699..25eef45 -- src/repeat.js` enthält nur neue Funktionen zum
  Vorschlag und zwei erweiterte Importzeilen, keinen Eingriff in Fälligkeit oder Abstände.

## 1. Umfang

Geändert sind nur Dateien der Liste von AP 4, dazu die zwei gemeldeten Ausnahmen – beide vertretbar:
- `test/sw.test.js` (nur ein neuer Test „mindestens -26“, nichts Vorhandenes berührt; Muster jeder Welle).
- `docs/screens/mebis.mjs` (Abschnitt 6 verlangt den Lauf „Paket mit Vorschlag“; Wahl aus `PACKS` über
  `stoffWaehlbar`, zwei neue Prüfungen, keine vorhandene geändert; in `test/screens.test.js` festgehalten).
`CLAUDE.md`: genau eine neue Zeile in „Stand“, „Regeln“ unverändert.

## 2. Test-Erwartungen

Im Diff sind nur zwei `assert`-Zeilen entfernt und ersetzt (`test/screens.test.js`, Ziel `-w16` → `-w15e`, Titel
„(Welle 15 E)“), mit Kommentar und in Bericht und PLAN begründet. `SCRIPTS` um `vorschlag.mjs` erweitert (schärfer,
nicht lockerer). Keine still gelockerte Erwartung gefunden.

## 3. Behebung des wackligen Laufs

Richtig: nach `#klasse=99` `waitForSelector("#klasseBarClose", visible, 15 s)`; bleibt die Leiste aus, kommt
„Hinweis bei falschem Link fehlt …“ in `errs`, `errs` zählt in `bad`, Ende mit Code 1 – kein stiller Durchlauf, kein
Abbruch durch `click`. `dlg()` und die Schleife Jahrgang 5/7/9 warten auf `#klasseDialog` (dort erscheint jeweils ein
Dialog, also keine verlorenen 15 s). Aber: der Test dazu hält das Zählen nicht fest (siehe B1, M7).

## 4. Regeln für Skripte

Erfüllt: alle Probe-Stände aus `fresh()` über `uebernimmKlasse`, Einstellungen als `parseLink(buildLink(…))`;
Stufen aus `PACKS`/`STOFF_IDS`/`stoffWaehlbar`, keine hingeschriebene Stufen-ID (Test); Bedeutung mit Funktionen der
App nachgerechnet (längster `klasseText`, kein QR-Code, Zusatz K6, „Link fragt“, gesperrt/offen), Abbruch mit
`throw`, wenn es nicht stimmt; Bildnamen einmalig (`taken` in `shot`). Lücke: die Eigenschaft „je Stufe drei Marken“
der Karte „gleich“ (B1, M4).

## 5. Doku

ARCHITEKTUR, README, KONZEPT, HANDOFF und CLAUDE „Stand“ stimmen in Cache (-26), Format 3, Link-Angabe `&stoff=…`,
Lese-/Schreibfunktion und „nicht live“ überein; der Datenschutz-Satz in README ist wortgleich T1 (Z5). Abweichungen:
C3, C4, C5.

## 6. Gegenproben (eigene, in der Kopie)

Node (`node --test test/screens.test.js test/sw.test.js`, 55 Tests): **17 Veränderungen, 9 rot, 8 grün.**

| Nr. | Veränderung | Ergebnis |
|---|---|---|
| M1 | `stoffLkDiff`: Marke auch an gesperrten Stufen erwartet | rot |
| M2 | `stoffLkDiff`: F6-Prüfung entfernt | rot |
| M3 | `STOFF_CARD`: `lkLast` liest irgendeine `.st-lk-mark` statt „letzte Marke“ | **grün** |
| M4 | `vorschlagProbe`: Karte „gleich“ ohne `s.rep` (kein „↻ wieder dran“) | **grün** |
| M5 | Karte „teil“ schlägt alle Stufen vor | rot |
| M6 | `klasseDialogDiff`: doppelter Zusatz erlaubt | rot |
| M7 | `ueberlauf.mjs`: fehlende Leiste nach `#klasse=99` wird nicht gezählt | **grün** |
| M8 | `sw.js` Cache -25 | rot |
| M9 | `vorschlag.mjs`: `bad += r.errs.length` entfernt (immer Code 0) | **grün** |
| M10 | `eigenDran` nimmt die kürzeste Beschriftung | rot |
| M11 | `stoffLkDiff`: Knopf ohne Vorschlag erlaubt | rot |
| M12 | `klasseDialogDiff`: „Bisher“ nicht geprüft | rot |
| M13 | `ueberlauf.mjs` `cardCheck`: Vergleich der Marken mit der Rechnung in Node abgeschaltet | **grün** |
| M14 | `STOFF_EXPECT`: `lk` immer `null` | **grün** (im Browser-Lauf fiele es auf: „Zeile zum Vorschlag ohne Vorschlag“) |
| M15 | Karte „mit gesperrten“ aus dem halben Vorschlag | rot |
| M16 | `pruefung.mjs`, Szene „vorschlag“: Karte nicht mehr gegen `stoffCardDiff` | **grün** |
| M17 | `vorschlag.mjs`: `LETZTES = MIT[1]` statt letztes Paket | **grün** |

Browser (Kopie auf Port 8082, Veränderung an der App, `vorschlag.mjs` Chromium 420 und `ueberlauf.mjs`
`NUR_VORSCHLAG=1 BREITEN=420`): **2 von 2 gefunden.** Ba Marke „Vorschlag“ zuerst statt zuletzt → beide Skripte
Code 1; Bb `clearKlasse` löscht auch die Auswahl → `vorschlag.mjs` Code 1 („nach „Entfernen“: Auswahl … statt der
bisherigen“), `ueberlauf.mjs` Code 0 (bestätigt „Entfernen“ nicht, das ist Aufgabe von `vorschlag.mjs` – kein Befund).

## Befunde

**A: keine.**

**B1 (vor dem Push auf `main`, klein): grüne Veränderungen M4 und M7 werden zu Tests** (Regel 04.12.2026 „jede
Veränderung, die grün bleibt, wird zu einem Test“; Regel 27.11.2026 „das Skript prüft die Eigenschaft, wegen der es
einen Stand braucht, und bricht ab“).
- M4: Kommentar in `spiel.mjs` und im Test („je Stufe drei Marken“), PLAN und die Bildbeschreibung
  `vorschlag-karte-gleich` („an allen 37 Stufen „beste Runde …“, „↻ wieder dran“ und zuletzt „Vorschlag““) nennen
  diese Eigenschaft; weder `vorschlagProbe` noch ein Test noch die Szene prüft sie. Heute stimmt sie (nachgerechnet
  mit `stoffModel`: 37 × `best+due+lk`, auch mit `heute = 2026-11-26` und ohne Ton; im Bild 622 gesehen). Vorschlag:
  in `vorschlagProbe` über `stoffModel(gleich, PACKS, heute)` abbrechen, wenn nicht jede Stufe `best`, `due`, `lk`
  trägt, und dieselbe Zeile als `assert` in den Test.
- M7: Der Test verlangt nur `if (!(await appear("#klasseBarClose")))`, nicht das `errs.push` dahinter. Vorschlag:
  Regex bis `errs.push("Hinweis bei falschem Link fehlt` verlängern.

**C1** M3: `lkLast` in `STOFF_CARD` ist nicht festgehalten – das Ersatz-DOM im Test beantwortet auch `.st-lk-mark`
mit „da“. Ein Fall im Test, in dem die Marke nicht zuletzt steht (HTML umgestellt) und `card.levels[i].lkLast ===
false` verlangt wird, schließt das.

**C2** M9, M13, M16, M17 (und M14): Die Node-Tests halten die Browser-Skripte nur über einzelne Muster fest. Mit vier
weiteren Mustern wären diese Stellen gebunden (`bad += r.errs.length`, `l.lk !== mark[l.id]`, `stoffCardDiff(e, await
pg.evaluate(STOFF_CARD))` in der Szene, `MIT.at(-1)`).

**C3** `README.md:58` nennt für `pruefung.mjs` noch `/tmp/notenheld-pruefung-w16/` – Code, ARCHITEKTUR, HANDOFF und
CLAUDE „Stand“ sagen `-w15e`. Eine Zeile. Dazu `README.md:54` „je etwa 15 Minuten“; der Bericht nennt für 320 px
etwa 20 Minuten.

**C4** ARCHITEKTUR (Absatz „Vorschlag der Lehrkraft in den Skripten“) und der Kopfkommentar von `vorschlagStates`
nennen die Karte „teil“ und den Vergleich mit der Rechnung in Node (beide aus f45a81b) nicht; die Ausgabezeile
„6 Karten“ ist hingeschrieben.

**C5** README und KONZEPT: „Nach dem Bestätigen sind diese Stufen bei „Wiederholen nach Stoff“ angehakt.“ gilt nach
Z4 nur für einen neuen oder geänderten Vorschlag (derselbe Vorschlag mit anderem Jahrgang lässt eine inzwischen
geänderte Auswahl stehen). Derselbe Punkt wie C4 aus der Prüfung AP 1 zu T3 (Nachprüfung Sandra) – jetzt an zwei
Stellen mehr. Vorschlag für die Doku: „bei einem neuen oder geänderten Vorschlag“.

**C6** Hingeschriebene Zahlen und Listen im neuen Test: `stoffZahlText(37)`, `levels.length, 37`, Tonarten `[2, 4, 7]`
statt `STOFF_IDS.length` bzw. `VZ_WERTE`. In `pruefung.mjs` stehen „Jahrgang 5“, „Jahrgang 13, MuG“ und der
Knopftext „Vorschlag deiner Lehrkraft zurückholen“ als Text in den Beschreibungen (heute wahr, weil die Probe genau
diese Stände baut und prüft; besser aus `P.fuenf`/`P.lang` und der Konstante der App).

**C7** `vorschlagStates` wartet selbst noch mit festen Zeiten (`setState`: 500 ms nach dem Neuladen, 200–250 ms nach
Klicks) – gegen die eigene neue Lehre vom 14.12.; unter Last die nächste mögliche Wackelstelle. `vorschlag.mjs`
`norm` trägt das weiche Trennzeichen als unsichtbares Zeichen im Quelltext statt `­` (wie in `ueberlauf.mjs`).

**C8** WebKit, Seite „Für Lehrkräfte“ breiter als das Fenster (Befund des Bauers): **blockiert den Push von 15 E
nicht** – nicht aus 15 E (live seit cd64699), 15 E macht die Seite nicht breiter (`vorschlag.mjs` prüft „nicht
breiter als vor den Häkchen“, 0 Abweichungen). Eigene Messung (Playwright WebKit, einmaliges Skript): die Seite ist
nicht nur bei 320 px, sondern auch bei **375 und 390 px 414 px breit** (ab 414 px passt sie; Chromium überall
passend). Die Auswahlfelder selbst sind so breit wie ihre Zeile (254/309/324 px), nur `scrollWidth` der Zeilen ist
größer (381, 369, 335) – man sieht nichts hinausragen, die Seite lässt sich aber seitlich schieben. HANDOFF nennt
nur 320 px: ergänzen. Ob echtes Safari auf dem iPhone das auch zeigt: [OFFEN], am Gerät ansehen; kleines CSS-Paket
mit eigenem Lauf, bald.

## Offen aus früheren Prüfungen (unverändert, richtig gemeldet)

C8 (AP 3, Wortliste als Test), C1 und C6 (AP 1), C5 (AP 3, VoiceOver, [OFFEN Sandra]); Dialog mit den längsten Texten
bei 320 px 688 px hoch ([OFFEN Sandra]); `CLAUDE.md` „Regeln“ nennt noch `-w14` (Regelvorschlag liegt in LESSONS).

## Nachprüfung (Fable, 14.12.2026, Stand 85cd496)

**Urteil: bestanden – A0 B0** (B1 behoben; C3, C8 behoben; offen C1, C2, C4, C5, C6, C7 Wartezeiten; neu C9).

Geprüft: `git diff 25eef45..85cd496` (6 Dateien, +48/−6: `spiel.mjs`, `vorschlag.mjs`, `test/screens.test.js`, README,
HANDOFF, PLAN; kein Quelltext der App). Arbeitsbaum nicht verändert (`git status` leer, Zweig `welle-15e`).

- **`npm test` im echten Baum: 1268 von 1268, 0 rot** (61 s). Zahl wie vorher – die neuen Prüfungen stehen in
  vorhandenen Tests, kein neuer Test.
- **Gegenproben in der Kopie** (`/tmp/review-ap4b/`, ohne `.git`; mit `tar` statt `rsync`, das hier fehlt;
  `node --test test/screens.test.js`, Ausgang 30/30 grün, nach dem Zurücksetzen wieder 30/30):
  | Nr. | Veränderung | Ergebnis |
  |---|---|---|
  | M4 | Karte „gleich“ ohne `s.rep[id] = …` | **rot** (4 Tests: `vorschlagProbe` bricht ab) |
  | M4b | wie M4, dazu der Abbruch in `vorschlagProbe` abgeschaltet | **rot** (Test 26, `assert` im Test selbst) |
  | M7 | `errs.push(` nach fehlender `#klasseBarClose` durch `void (` ersetzt | **rot** (Test 30) |
  3 von 3 rot – die Angabe des Bauers in PLAN stimmt.
- **Erwartungen:** keine gelockert. `test/screens.test.js`: drei `assert` dazu, ein Muster verlängert (verlangt mehr
  als vorher). `vorschlagDreiMarken` zählt über `stoffModel` (Funktion der App), `STOFF_IDS.length` statt
  hingeschriebener Zahl.
- **C3:** README nennt `/tmp/notenheld-pruefung-w15e/` (wie Code, ARCHITEKTUR, HANDOFF, CLAUDE) und die Dauer „320 px
  etwa 17, 420 px etwa 18 Minuten“. Die Zahlen habe ich nicht nachgemessen (Quelle laut PLAN: Zeitstempel der
  Protokolle; mein Bericht nannte nach dem Bauer „etwa 20“).
- **C8:** HANDOFF nennt 320/375/390 px, 414 px Breite, `scrollWidth` 381/369/335, [OFFEN] echtes Safari, eigenes
  CSS-Paket, blockiert 15 E nicht – deckt sich mit meiner Messung und mit PLAN.
- **PLAN „Geprüft AP 4“:** A0 B1 C8, 9 rot/8 grün, Browser 2 von 2 – richtig übernommen. Offen ehrlich genannt: C1,
  C2, C4, C5, C6 als Liste, C7 (feste Wartezeiten) unter „zum Teil behoben“ als offen.
- **C9 (neu, klein):** `CLAUDE.md` („Vor jedem Commit“) und `docs/ARCHITEKTUR.md:2177` sagen für `ueberlauf.mjs` weiter
  „je Breite etwa 15 Minuten“, README jetzt 17/18. `CLAUDE.md` nennt für `pruefung.mjs` drei Ordner: „Stand“ richtig
  `-w15e`, daneben die ältere Zeile `-w16` und in „Vor jedem Commit“ noch `-w14`. Beim nächsten Doku-Commit angleichen.
  Kein Hindernis.
