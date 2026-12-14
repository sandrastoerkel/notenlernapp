# Welle 15 E, AP 4 „Skripte, Läufe, Doku, Cache“ – Bericht (Opus, 14.12.2026, Urlaubs-Lauf)

Zweig `welle-15e` (öffentliches Repo), ab 0f48583. Jeder Commit gleich nach `origin/welle-15e` gepusht, nie `main`,
kein Force-Push, kein Rebase, kein Amend.

## Commits

| Commit | Inhalt |
|---|---|
| fdb012f | Cache `notenheld-v0.2.0-26`, Test „mindestens -26“ (`test/sw.test.js`) |
| 11127d2 | Skripte: `ueberlauf.mjs` (Wackel-Behebung, `vorschlagStates`), `spiel.mjs` (Vorschlag in `STOFF_EXPECT`/`STOFF_CARD`/`stoffCardDiff`, `vorschlagProbe`, `eigenDran`, `KLASSE_DIALOG`, `klasseDialogDiff`, `MISS`), neu `vorschlag.mjs`, `pruefung.mjs` (Ziel -w15e, Szene „vorschlag“), `mebis.mjs` (Paket mit Vorschlag), `test/screens.test.js` |
| 721b5b9 | PLAN „Umgesetzt AP 4“ (vor den langen Läufen) |
| 9e060f6 | Doku: ARCHITEKTUR, README, KONZEPT |
| 925e240 | LESSONS (zwei Lehren) |
| 490e1d6 | Test aus Gegenprobe M11; CLAUDE „Stand“ |
| f45a81b | Gegenproben B1/B2: `ueberlauf.mjs` prüft die Karte zusätzlich gegen eine Rechnung in Node, Karte „teil“; `vorschlagStates` an ihren Platz nach den Importen |
| 25eef45 | PLAN-Zahlen der Läufe, HANDOFF „Stand“ |

## Geänderte Test-Erwartungen (mit Grund)

1. `test/screens.test.js`, Test „Skripte: keine hingeschriebene ID von „Dreiklänge“ …“: Zielordner von `pruefung.mjs`
   `/tmp/notenheld-pruefung-w16/` → `/tmp/notenheld-pruefung-w15e/`, Titel des Index „(Welle 15 E)“. Grund: PLAN AP 4
   verlangt das Ziel `-w15e`. Kommentar „geändert (Welle 15 E, PLAN AP 4 …)“ am Test.
2. `test/screens.test.js`: `SCRIPTS` um `vorschlag.mjs` ergänzt (Liste erweitert, damit die Regeln „keine
   hingeschriebene Stufen-ID“ auch für das neue Skript gelten; keine Erwartung gelockert).

Keine andere vorhandene Erwartung geändert. Cache: alle Cache-Tests in `test/sw.test.js` verlangen „mindestens“; keiner
wurde rot, keiner geändert; neu „mindestens -26“.

## Abweichungen von der Dateiliste von AP 4

- `test/sw.test.js`: neuer Test „mindestens -26“ (Muster jeder Welle; die Datei steht in keiner Liste von 15 E).
- `docs/screens/mebis.mjs`: nicht in der Dateiliste, aber Abschnitt 6 verlangt den Lauf „`mebis.mjs` in drei Motoren
  (Paket mit Vorschlag)“. Zwei neue Prüfungen (Vorschlag im Link; nach „Übernehmen“ angehakt in `cmi.suspend_data`),
  103 → 105 Prüfungen je Motor; Paketname dadurch `notenheld-mebis-eigene-auswahl.zip` (wie 3.4 gewollt).
- `docs/KONZEPT.md`: beschreibt den Lehrkraft-Link → ein Satz zum Vorschlag und Zusage-Satz nachgezogen (erlaubt).

## Läufe (Zahlen aus echten Läufen am 14.12.2026)

- `npm test`: **1268 Tests, 1268 grün, 0 rot** (vorher 1262; +1 `sw.test.js`, +5 `screens.test.js`). Nach dem letzten
  Code-Commit f45a81b erneut: 1268/1268.
- Jede Testdatei einzeln mit `timeout 300`: **49 Dateien, 0 rot** (Lauf nach 925e240; danach änderte sich nur
  `test/screens.test.js`, einzeln wieder grün: 30/30).
- `node docs/screens/vergleich.mjs cd64699`: **592 Runden, 25218 Zustände, „kein Unterschied“** (ohne `--umbenannt`).
- `node docs/screens/ueberlauf.mjs --selftest`: „in Ordnung“, Code 0.
- `BREITEN=320 node docs/screens/ueberlauf.mjs` (Hintergrund, Zeitlimit 45 Min, während des Laufs nur leichte Arbeit):
  **0 Treffer (davon 0 Überlappung), 0 Konsolenfehler**; Selbsttest in Ordnung; **kein Abbruch** bei `#klasse=99`.
  Dauer etwa 17 Min. (Log 12:35–12:52; 420 px etwa 18 Min. neben anderen Läufen).
- `BREITEN=420 node docs/screens/ueberlauf.mjs` (parallel dazu: Testdateien einzeln, Gegenproben, `vorschlag.mjs`,
  `mebis.mjs`): **0 Treffer (davon 0 Überlappung), 0 Konsolenfehler**.
- Nach f45a81b (neue Karte „teil“, Prüfung in Node) `NUR_VORSCHLAG=1` je Breite: 320 px 0/0/0, 420 px 0/0/0.
- Maße aus `ueberlauf.mjs` (Fenster 900 px hoch): Dialog mit den längsten Texten 688 px (320) / 469 px (420) hoch;
  „neu ohne eigene Auswahl“ 553 / 377; „Link ohne Vorschlag“ 493 / 372; „Jahrgang entfernen“ 366 / 268. Karte K2 + K3
  (Prüfung AP 3, C7): `#stLkInfo` 116 px / 93 px, `#stLk` 68 px / 45 px. Längster Lehrkraft-Link (Basis
  `http://localhost:8080/`) 232 Zeichen, kein Code.
- `node docs/screens/vorschlag.mjs` (Chromium, WebKit, Firefox × 320 × 640 und 420 × 800): **6 Läufe, 0 Abweichungen**.
  Dialog 476 px (320) bzw. 351/352 px (420) hoch, „Übernehmen“ ohne Rollen sichtbar (unten bei 482 von 640 bzw. 555 von
  800). WebKit 320: „Seite „Für Lehrkräfte“ schon vor den Häkchen 414 px breit (vorhanden seit cd64699, #tDran)“.
- `node docs/screens/mebis.mjs` (drei Motoren): **chromium 105 ok / 0 Fehler, webkit 105 / 0, firefox 105 / 0**
  (379 s).
- `node docs/screens/pruefung.mjs`: **1254 Bilder (627 Ansichten × 2) und 434 Teilbilder** nach `/tmp/notenheld-pruefung-w15e/`, „Keine Fehler beim Erzeugen“ (1703 s; Skripte geladen auf Stand 490e1d6, `index.md` nennt f45a81b, weil es HEAD erst am Ende liest – die Szene „vorschlag“ nutzt die Karte „teil“ aus f45a81b nicht), davon 12 Ansichten je Breite in der Szene „vorschlag“.
- WebKit und Firefox: `node $(npm root -g)/playwright/cli.js install webkit firefox` lief ohne Fehler (WebKit 2359,
  Firefox 1543 unter `/opt/pw-browsers/`).

## Gegenproben

Kopie ohne `.git` unter `/tmp/claude-0/mut-ap4/repo`, je Lauf eine ganze Code-Stelle, danach zurück:
- Node (27 Veränderungen an `spiel.mjs`, `ueberlauf.mjs`, `vorschlag.mjs`, `pruefung.mjs`, `mebis.mjs`, `sw.js`; Test
  `test/screens.test.js` bzw. `test/sw.test.js`): erster Lauf **26 von 27 rot**, grün M11 („Dialog 1 ohne eigene
  Auswahl“ – gleichwertig, weil die Auswahl nach `uebernimmKlasse` schon der alte Vorschlag war; daraus ein Test, der
  „eigene Auswahl ≠ bisheriger Vorschlag“ verlangt → M11 rot). Zweiter Lauf auf dem Stand f45a81b: **27 von 27 rot**.
- Browser (Kopie unter `/tmp/claude-0/mut-ap4/br`, Server Port 8082, Veränderungen an der App, `ueberlauf.mjs`
  `NUR_VORSCHLAG=1 BREITEN=420` und `vorschlag.mjs ENGINE=chromium BREITEN=420`): B1 Marke an jeder offenen Stufe, B2
  K1/K2 vertauscht, B3 Dialog ohne Zusatz K6, B4 `#stLk` holt nichts zurück. Erster Lauf: `vorschlag.mjs` 4 von 4 rot,
  `ueberlauf.mjs` 2 von 4 rot (B1, B2 grün: alle Probe-Karten schlugen alle offenen Stufen vor; die Erwartung kam aus
  dem veränderten `stoffLkInfo` der Seite). Behoben in f45a81b (Karte „teil“, Vergleich mit einer Rechnung in Node aus
  dem gespeicherten Stand). Zweiter Lauf: **8 von 8 rot** (`ueberlauf.mjs` 4/4, `vorschlag.mjs` 4/4).

## Behebung des wackligen Laufs (HANDOFF [OFFEN])

`ueberlauf.mjs` wartete nach `pg.goto(BASE + "#klasse=99")` fest 400 ms und klickte dann `#klasseBarClose` (unter Last
zweimal Abbruch nach 30 s). Jetzt: `waitForSelector("#klasseBarClose", { state: "visible", timeout: 15000 })`; kommt die
Leiste nicht, ist das ein Fehler im Ergebnis, kein Abbruch. Ebenso wartet `dlg()` und die Schleife Jahrgang 5/7/9 auf
`#klasseDialog`. Beide Läufe (320 mit leichter Last, 420 mit voller Last daneben) ohne Abbruch. Test in
`test/screens.test.js` (keine feste Wartezeit nach `#klasse=99`; Gegenprobe M18 rot).

## Neue Texte

Keine neuen App-Texte. Neue Doku-Sätze (Anrede „Sie“, Entwurf zur Nachprüfung): README „Für Lehrkräfte“ ein Absatz zum
Vorschlag, Datenschutz-Satz = T1; KONZEPT ein Satz. Wortliste (deutsch und englisch) über K1–K6, T2–T8 von Hand mit
den Funktionen der App geprüft: 19 Texte, 0 Treffer (C8 als Test bleibt offen, siehe unten).

## Offen

- [OFFEN] neuer Befund (nicht aus 15 E, live seit mindestens cd64699): WebKit 320 px, Seite „Für Lehrkräfte“ 414 px
  breit wegen `#tDran .dran-row` (`scrollWidth` 381 bei 254 px). Eigenes kleines CSS-Paket.
- C8 (AP 3): Wortlisten-Test „Texte K1–K5“ in `test/views/practice.test.js` (Datei von AP 3) – nicht in AP 4 geändert.
- C1, C6 (AP 1): Dateien von AP 1 (`test/klasse.test.js`, `src/klasse.js`, `test/scorm.test.js`) – nicht geändert.
- C5 (AP 3, `aria-live`/VoiceOver): [OFFEN Sandra].
- [OFFEN Sandra] Dialog mit allen längsten Texten bei 320 px 688 px hoch (rollen bei 640 px Fensterhöhe; mit
  gewöhnlichem Link passt er).
- `CLAUDE.md` „Regeln“ nennt noch `/tmp/notenheld-pruefung-w14/` (Regelvorschlag vom 13.12. in LESSONS steht schon).
- Prüfung von AP 4 bzw. der ganzen Welle 15 E steht aus.
