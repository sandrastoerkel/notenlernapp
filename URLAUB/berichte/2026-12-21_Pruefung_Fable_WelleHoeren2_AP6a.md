Ergebnis: A0 B1 C6

# Prüfung Welle „Hören 2“, AP 6a – Skripte, Cache, Doku (Fable, 21.12.2026)

Geprüft: `git diff 4323cec..85cbd7e` (4 Commits, 18 Dateien). Alle Läufe und Gegenproben in der Kopie `/tmp/claude-0/rv-6a` (Stand 85cbd7e); der Arbeitsbaum `/home/claude/nh-work` ist unberührt (`git status` leer).

## Eigene Zahlen
- `npm test`: **1511 Tests, 1511 grün, 0 rot** (147 s) – wie gemeldet.
- 57 Testdateien einzeln mit `timeout 120`: **0 rot** – wie gemeldet.
- `node docs/screens/vergleich.mjs 94c6d11`: alt 656 Runden, neu 720, nur neu `klang-1 … klang-8`, **656 Runden verglichen: kein Unterschied** – wie gemeldet.
- Eigene Gegenproben (je eine Veränderung am echten Quelltext, Kopie): **9 von 12 rot**. Rot: `release` in `stepShots` entfernt; `data-demo-board` nicht geprüft; `folge` auch nach der Antwort; `screenshots.mjs` nur Anzahl verglichen; `KLANG_MIT_VZ` mit Stufe 4; Paket über `PACKS.find(p.id === "klang")`; Vorrat fest bei vz 7; Folgen-Zähler nie ausgelöst; `START_CARDS` ohne `KL`. Grün geblieben: B1, C2, C3.
- Nicht selbst gelaufen: Browser-Skripte (`pruefung.mjs` 288 Bilder, `ueberlauf.mjs --selftest`) und die 28 Gegenproben des Bauers – nur gelesen.

## A – blockiert den Push
Keine.

## B – vor dem nächsten AP beheben
1. **README-Cache-Nummer hat keinen Test** (`README.md:39`, `test/sw.test.js:239`). Gegenprobe: README auf `-28` gestellt → `sw.test.js`, `texte.test.js`, `screens.test.js` bleiben grün. Der Plan verlangt „Cache-Nummer – positiv geprüft gegen `sw.js`, LESSONS“ (Lehre 19.12.2026), und nach CLAUDE.md wird jede grün gebliebene Veränderung ein Test. Heute stimmt die Zahl (README `-29` = `sw.js:4`). Fix: in `test/sw.test.js` an den neuen Test anhängen: die Nummer aus ``README.md`` (``/`const CACHE = "(notenheld-v[\d.]+-\d+)"`/``) muss gleich `CACHE` aus `sw.js` sein.

## C – Hinweise
1. **Drei Cache-Tests in fremden Testdateien** (`test/packs/klang-hilfen.test.js:456`, `klang-demo.test.js:546`, `klang.test.js:763`): Änderung war nötig (ohne sie 3 rote Tests nach der Zeile `CACHE`, die der Plan AP 6a zuweist), markiert und begründet, nicht gelockert (jetzt mit Anführungszeichen, genau eine Nummer). Lücke liegt im Plan (Dateizuordnung nannte die Stellen nicht). Folge: Beim nächsten Cache-Schritt werden dieselben drei wieder rot. Fix: dort die Nummer nicht mehr festschreiben, sondern wie `sw.test.js` „mindestens 29“ lesen – oder die drei Stellen im nächsten Plan beim Cache-AP nennen. Regelvorschlag für LESSONS: Der Plan sucht vor der Dateizuordnung mit `grep -rn "v0.2.0-" test/` nach festgeschriebenen Cache-Nummern.
2. **Abbruch ohne Test** (`docs/screens/ueberlauf.mjs:507`, `if (!KL_TAFELN) throw …`): entfernt → grün. Fix: eine `assert.match` im Test „ueberlauf.mjs: Stufen 5–8 von „Hören 2“ …“.
3. **Abbruch ohne Test** (`docs/screens/pruefung.mjs:141`, Untertitel von `KL_VZ` als Funktion): entfernt → grün. Fix: eine `assert.match` in der Schleife über `["ueberlauf.mjs", "pruefung.mjs"]` im ersten neuen Test (in `ueberlauf.mjs` deckt die Schleife über `VZ_LEVELS` es ab).
4. **Die übrigen fünf geänderten Erwartungen** (`test/screens.test.js`: `START_CARDS`/`FIRST_SCREEN`, Ziel `-whoeren2`, `VZ_LEVELS`, `[DK, KD, KL]`/`klKeys`, Szene „kadenz“ vor „hoeren2“): alle markiert, begründet, verschärft oder gleich streng; die alte Stelle bleibt jeweils verlangt. Nr. 5 hält weiter fest, dass zwischen „kadenz“ und „hoeren2“ keine Szene steht, und der neue Test verlangt „hoeren2“ als letzte. Die Abweichungen (`START_CARDS`/`FIRST_SCREEN` erweitert, `klangScenes`/`stepShots`, Zähler `folgen`, Abbrüche in `screenshots.mjs`/`vorschlag.mjs`) sind sachgerecht und in PLAN genannt.
5. **Stufe 5, offene Hilfen vor der Antwort („D7 – G“, „Leitton fis'–g'“)** – nicht Teil von AP 6a, für AP 6b: Das ist ein festes Hörbeispiel, nicht die Aufgabe. `beispielTonart` (`src/packs/klang-hilfen.js:26`) nimmt immer C-Dur (G7 – C) und nur dann G-Dur (D7 – G), wenn die Aufgabe selbst wie C-Dur klingt – mit Absicht eine andere Tonart als die Aufgabe. Die Tonart der Aufgabe und die Antwort (aufwärts/abwärts, Leitton/Septime) verrät es nicht; der Hilfetext nennt die Regel, das ist bei Stufen mit Hilfen gewollt. Zwei Punkte: (a) der Kommentar `klang-hilfen.js:71` „dieselben wie in der Aufgabe“ ist missverständlich (gemeint: dieselben Lagen aus `aufloesungVon`, nicht dieselbe Tonart) – umformulieren; (b) im Bild ist nicht als „Beispiel“ gekennzeichnet, dass die Akkordnamen nicht zur Aufgabe gehören – AP 6b sieht es an, ein Zusatz im Text wäre [OFFEN Sandra] (Texte sind Entwürfe).
6. **Doku gegen Code** (in Node nachgerechnet): 9 Pakete, 90 Stufen, 45 im Kasten, 10 Reiter, 12 statKeys, 6 Lerntafeln (3 mit Vorführung), zwei Schritte in 3, 5, 7, `KLANG_MIT_VZ` 5–8, Jahrgang 5: 0, 6: 4, ab 7: 8, keine Stufe außerhalb des Pakets hängt an `klang-n` – README, KONZEPT, ARCHITEKTUR, HANDOFF stimmen damit überein; keine Aussage „live“ für -29; keine Zusage stärker als der Code gefunden. Wortliste über alle neuen Zeilen: 0 Treffer außer der Aufzählung in PLAN und „Notenheld“. `CLAUDE.md` „Stand“ nennt noch -28 (Koordinator, so im Plan).

## Skript-Regeln (CLAUDE.md)
Eingehalten: Paket nur über `packById("klang")`, Stufen über `KL.levels`/`KLANG_MIT_VZ`, keine ID `klang-n` von Hand (Test über alle Skripte, auch zusammengesetzt – Gegenprobe rot); Eigenschaften geprüft mit Abbruch (Liste passt zum Paket, Hörstufe, Untertitel als Funktion, Lerntafeln, `STOFF_IDS` = Stufen ohne Hilfen); Probe-Stände der neuen Szene aus den vorhandenen Bausteinen (`OFFEN`, `withKlasse`), kein neuer von Hand; Bildnamen der Szene je Stufe/vz/Art/Schritt eindeutig. Die alten von Hand geschriebenen IDs in `START_CARDS` (`"intervall-3"`, `"noten-4"` …) stammen aus früheren Wellen und sind nicht Teil dieses AP.

## Urteil
A0 B1 C6. AP 6b kann starten, sobald B1 (ein kleiner Test in `test/sw.test.js`) nachgezogen ist; C2 und C3 am besten im selben Commit.
