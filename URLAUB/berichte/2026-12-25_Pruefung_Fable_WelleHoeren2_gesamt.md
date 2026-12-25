# Gesamtprüfung Fable – Welle „Hören 2“ (25.12.2026)

Urteil: A0 B1 C11 – nicht push-bereit

Geprüft: Zweig `welle-hoeren2` auf 329aa1e gegen `main` 94c6d11 (`git diff 94c6d11..329aa1e`, 50 Dateien).
Nur gelesen; alle Läufe und Gegenproben in einem eigenen Klon bzw. in Kopien davon, nie im Arbeitsbaum.
B1 ist reine Doku (kein App-Code). Ist B1 erledigt und `npm test` grün, ist der Stand aus meiner Sicht push-bereit;
eine neue Prüfung braucht es dafür nicht.

## 1. Eigene Läufe

| Lauf | Ergebnis |
|---|---|
| `npm test` (Klon, 329aa1e) | 1512 Tests, 1512 grün, 0 rot, Code 0, 112,6 s |
| `node docs/screens/vergleich.mjs 94c6d11` | alt 656 Runden / 28142 Zustände, neu 720 / 30698, „nicht fertig“ 0; 656 Runden verglichen: kein Unterschied, Code 0. Nur im neuen Stand: `klang-1` … `klang-8` (der einzige, gewollte Unterschied) |
| Eigene Nachrechnung der Musiktheorie (Skript ohne die Rechenfunktionen aus `music.js`/Kern; Tonleitern aus dem Quintenzirkel) | 360 Einträge (Stufe 5: 120, Stufe 7: 240; vz 2 bis 7), 0 Abweichungen |
| Gegenproben | 46 Veränderungen, 45 rot, 1 grün (G25, Z14 → C1) |
| Bild | 14 Zeilen nach der Antwort selbst in Chrome gerendert und angesehen (D-, Des-, Cis-, Ces-, C-, E-Dur Stufe 5; G-, Ges-, Cis-, As-, C-, Fis-Dur Stufe 7; Sekunde, Quinte) |

Nicht gelaufen (läuft ein anderer Agent bzw. [OFFEN]): `ueberlauf.mjs`, `pruefung.mjs`, `mebis.mjs`, `vorschlag.mjs`,
WebKit/Gecko, Startkarten-Messungen, Hörprobe am Gerät. Die Zitate aus dem LehrplanPLUS habe ich nicht neu abgerufen
[OFFEN]; geprüft ist nur, dass Kommentar und Texte nicht mehr behaupten, als die Zitate im PLAN hergeben.

## 2. Perspektive Code und Tests

### Zusagen Z1–Z14

| Nr. | Befund | Gegenprobe |
|---|---|---|
| Z1 | hält. `vergleich.mjs` 0 Unterschiede; `hoeren.js`, `hoeren-kern.js`, `kadenz.js`, `chord.js`, `demo.js`, `audio.js`, `repeat.js`, `sicherung.js` nicht im Diff | G1 rot |
| Z2 | hält, Test über jede Aufgabe jeder Stufe bei vz 2, 4, 7 und die Startkarte | G2, G3, G45 rot |
| Z3 | hält; eigene Nachrechnung 0 Abweichungen (siehe unten) | G4–G8 rot |
| Z4 | hält; Lagen selbst gezählt: 5/6 −4 bis 9, 7/8 −5 bis 9 (wie „Umgesetzt AP 2“) | G9, G10 rot |
| Z5 | hält (je Tonart Leitton/Septime je einmal, vier Folgen je einmal) | G11 rot |
| Z6 | hält | G12, G46 rot |
| Z7 | hält | G13, G14 rot |
| Z8 | hält. `src/sicherung.js` unverändert, `SICHERUNG_FORMAT` 3, kein neues Feld | G15 rot |
| Z9 | hält. Selbst probiert: `#klasse=5/6/7/10` → klang 0/4/8/8; `dran=klang:0` kommt zurück; `klang:9`, `:-1`, `:x` → abgewiesen; Stand ohne `dran.klang` gegen neuen Link: `sameKlasse` wahr | G16 (rot in `hoeren-jahrgang.test.js`, grün in `klasse.test.js`), G17, G36, G44 rot |
| Z10 | hält (Planung, Schrittwechsel Stufe 7 genau einmal, Stufe 5 nicht) | G18, G19, G20, G41 rot |
| Z11 | hält; Kanten von „Hören 2“ zeigen nur auf Hörstufen oder von Hörstufen weg (`dreiklang-12`, `kadenz-6`) | G21 rot |
| Z12 | hält; Satz `#tVzNote` an `KLANG_MIT_VZ` gebunden | G22, G23 rot |
| Z13 | hält | G24 rot (auch in `hoeren-jahrgang.test.js`) |
| Z14 | Zusage hält (von Hand: im Diff kein `fetch`, kein `XMLHttpRequest`, `sendBeacon`, `WebSocket`, keine Adresse; einziges `fetch(` der App in `sw.js:113`, nur eigene Herkunft). **Aber kein Test würde einen neuen Netzweg merken** | G25 **grün**, auch in der ganzen Testreihe (1512/0) → C1 |

### Musiktheorie (selbst gerechnet, alle Einträge bei vz 2–7)

- Dominantseptakkord = V., VII., II., IV. Ton der Dur-Tonleiter, 4/7/10 Halbtöne über dem Grundton, Grundstellung.
- Leitton = Terz des Dominantseptakkords = VII. Stufe; Grundton der Tonika liegt 1 Halbton und 1 Stammton darüber.
- Septime = IV. Stufe; Terz der Tonika liegt 1 Halbton und 1 Stammton darunter.
- Leitton–Septime: 6 Halbtöne über 5 Stufen (verminderte Quinte); Ziel Grundton–Terz der Tonika: große Terz.
- Folgen: I, IV, V Dur in Grundstellung; IV 5, V 7 Halbtöne über dem Grundton der Tonika; erster = letzter Akkord.
- Was man hört bei vz 7: Stufe 5 26 verschiedene Klänge aus 30, Stufe 7 52 aus 60 (je 13 von 15 Tonarten, wie im PLAN).
- Tiefster Ton: Stufen 5/6 MIDI 56, Stufen 7/8 MIDI 54; höchster 80.
- Texte dazu (Rückmeldungen, Hilfe 5 und 7, Vorführungen 5 und 7, Lerntafeln) stimmen mit der Rechnung; keine erfundene Regel gefunden.

### Sonstiges

- Cache: `sw.js:4` `-29`, README Zeile 39 und 54 `-29`, Test „mindestens -29“ und „README nennt dieselbe Cache-Version“ (G26 rot). Vier neue Dateien in `PRECACHE` und `PAKET_DATEIEN`.
- Geänderte Erwartungen in alten Tests durchgesehen (entfernte Zeilen): Neuzählungen 82 → 90, 41 → 45, 246 → 270, Paketlisten, „anderes Paket“ → „Stufe ohne `hear`“. Keine gelockerte Erwartung gefunden.

## 3. Perspektive Schülerinnen und Schüler

- Wortliste (deutsch und englisch), „fröhlich/traurig“, „hell/dunkel“, „Level“, „Spannung/Reibung“: 0 Treffer in den neuen Texten (Diff von `src`, `index.html`; „level“ nur als Bezeichner im Code).
- „du“-Form, kurz, urteilsfrei („Nicht ganz: …“, „Richtig wäre: …“); „Stufe“ durchgehend.
- Reihenfolge erst hören, dann benennen, danach sehen: eingehalten (Z2).
- Hinweise siehe C5, C6, C7.

## 4. Perspektive Lehrkräfte

- Seite „Für Lehrkräfte“: Zeile „Hören 2“ aus `PACKS`; `#tVzNote` mit drittem Satz; `#tSource` sagt weiter „angelehnt an den LehrplanPLUS … Einiges steht dort nicht wörtlich“.
- `src/klasse.js:58-63`: Kommentar nennt Quelle und Zitate (Mu6, Mu7), sagt „nicht neu abgerufen“ und „das Hören steht dort nicht wörtlich“. Nichts überzogen.
- README (Absatz für Lehrkräfte, Zeile 79) stimmt mit dem Code: Jahrgang 5 nichts, 6 bis Stufe 4, ab 7 alle acht; bestätigter Link fragt nicht neu; Stufen 5–8 nach der Tonarten-Auswahl.
- Hinweis siehe C4.

## 5. Befunde

### A – keine

### B1 – `CLAUDE.md` „Stand“ wird mit dem Push falsch

- `CLAUDE.md:14`: „Live ist `main` …; zuletzt Welle „Kadenz + Akkordsymbole“ (Cache `notenheld-v0.2.0-28`, 19.12.2026). Pakete: … Hören.“ – nach dem Push ist die letzte Welle „Hören 2“, Cache -29, neun Pakete.
- `CLAUDE.md:23`: „82 Stufen, 41 im Kasten“ und „Als Nächstes: Hören 2, zuerst der Plan“ – nach dem Push 90 / 45, und die nächste Sitzung bekäme einen erledigten Auftrag als nächsten Schritt.
- Der Test „README, CLAUDE.md, KONZEPT, ARCHITEKTUR: keine Aussage … die nach dem Push falsch wird“ (`test/texte.test.js:45`) erkennt das nicht (er sucht nur „noch nicht live“).
- Gleicher Fall wie B1 der Gesamtprüfung Welle Kadenz; im PLAN („Geprüft Korrektur-AP 6c“, Nächstes AP) schon als Schritt genannt, aber noch nicht getan.
- **Vorschlag:** im Commit vor dem Push `CLAUDE.md` „Stand“ nachziehen (Zeile 14: zuletzt Welle „Hören 2“, Cache -29, Paketliste mit „Hören 2“; neue Zeile „Live: Welle „Hören 2““ mit Zweig, Basis 94c6d11, Prüfung, 90 Stufen / 45 im Kasten, `pruefung.mjs` schreibt nach `/tmp/notenheld-pruefung-whoeren2/`; „Als Nächstes“ nach `URLAUB/AUFTRAG.md`). Im selben Commit: `README.md:39` und `:54` „live seit <Datum>“, `docs/ARCHITEKTUR.md:18` („AP 1 bis 6a gebaut“), `HANDOFF.md` Stand. Datum und Commit erst eintragen, wenn sie feststehen.

### C – Hinweise

- **C1 (Z14, Bestand):** Kein Test merkt einen neuen Netzweg. Gegenprobe G25 (`fetch("https://example.org/…")` in `src/packs/klang.js`) bleibt in allen 1512 Tests grün. Die Welle verschlechtert nichts (kein Netzweg im Diff), aber nach der Regel „jede Veränderung, die grün bleibt, wird zu einem Test“ gehört ein Test dazu. Vorschlag (`test/texte.test.js` oder `test/sw.test.js`): über jede Datei aus `PRECACHE` ohne Kommentare kein `fetch(`, `XMLHttpRequest`, `sendBeacon`, `WebSocket`, `EventSource`, kein `http://`/`https://` außer einer kurzen Erlaubnisliste (`sw.js` eigene Herkunft, `holen` in `mebis-paket.js`, XML-Namensräume).
- **C2:** Veraltete Kopfkommentare „Noch nicht in PACKS …“: `src/packs/klang.js:12`, `klang-kern.js:4-5`, `klang-demo.js:2-3`, `klang-hilfen.js:2-3` (ebenso Bestand `kadenz-kern.js:4`). Nur Kommentare; solange -29 nicht live ist, ohne neue Cache-Nummer änderbar.
- **C3:** `docs/PLAN.md`: „Geprüft AP 6b“, „Umgesetzt Korrektur-AP 6c“ und „Geprüft Korrektur-AP 6c“ stehen am Dateiende (ab Zeile 13815), hinter „Einstieg in Claude Code auf dem Mac“, nicht im Abschnitt der Welle (endet Zeile 13752). Verschieben oder im Abschnitt der Welle darauf verweisen; den Eintrag der Gesamtprüfung in den Abschnitt der Welle setzen.
- **C4 (Lehrkräfte; schon „Geprüft AP 5a“ C1, [OFFEN Inhaberin]):** Ein alter Link mit `dran=hoeren:0` bekommt „Hören 2“ nach der Voreinstellung (selbst probiert: `#klasse=7&dran=hoeren:0` → klang 8). Wer „Hören“ bewusst abgewählt hat, sieht also neue Hörstufen unter „Jetzt dran“. Nichts hängt daran, ohne Ton werden sie ausgelassen. README Zeile 79 sagt das nur allgemein; Vorschlag: ein Satz dazu („Haben Sie „Hören“ auf 0 gestellt, stellen Sie auch „Hören 2“ auf 0 und geben Sie den neuen Link aus.“) oder in `dranBis` ein fehlendes `klang` einem gesetzten `hoeren: 0` folgen lassen (mit Test).
- **C5 (Theorie, Genauigkeit):** „Die Septime geht einen Halbton abwärts zur Terz der Tonika“ (`klang.js:214` Hinweis 6, `klang-hilfen.js:126` Hilfe 5 = Lerntafel 3, Vorführung 5) gilt für Dur; in Moll ist es ein Ganzton. Das Paket ist nur Dur (Untertitel „Dur bis n Vorzeichen“), der Satz selbst sagt es nicht. Vorschlag: auf der Lerntafel 3 „in Dur“ ergänzen (neuer Text, Entwurf).
- **C6 (Texte Stufe 3/4):** Hinweis 3 „klein, groß oder rein?“ (`klang.js:208`) – „rein“ wird nie gefragt (Quarte und Quinte enden nach Schritt 1); dazu die Startkarte „Beide Schritte müssen stimmen.“ (Bestand, wie Hören 7). Titelpaar 3/4 ungleich (6c C1).
- **C7:** Hilfe 7 (`klang-hilfen.js:127`) erklärt nur den Sprung zum zweiten Akkord; für Schritt 2 (dritter Akkord) fehlt ein Satz. Die Vorführung nennt es („Ein Ganzton über der IV. Stufe.“). Vorschlag für später: ein Satz „Bleibt der dritte Akkord gleich, oder geht er einen Ganzton höher oder tiefer?“ (neuer Text, vorher messen).
- **C8 (Plan gegen Code):** F7 im PLAN (Abschnitt 14) sagt, die verminderte Quinte werde „in Vorführung 5, Lerntafel 4 und der Rückmeldung genannt“; in der Rückmeldung (`klang.js:119-126`) steht sie nicht. Plan berichtigen oder so lassen und im PLAN vermerken.
- **C9 (Test zu B1):** `test/texte.test.js` um einen Test ergänzen: `CLAUDE.md` nennt die Cache-Nummer aus `sw.js` und jeden Kurznamen aus `PACKS`.
- **C10 (Register, [OFFEN Hörprobe am Gerät]):** Tiefster Akkord der Stufen 7/8 beginnt bei MIDI 54 (Tonika in Ges-/Fis-Dur), der Stufen 5/6 bei 56. Ob das auf einem Handy-Lautsprecher klar klingt, zeigt nur das Gerät.
- **C11 (offen aus früheren Prüfungen, unverändert):** Ringe überdecken Nachbarköpfe (S4; im eigenen Bild bestätigt, lesbar), S2, S5, S6, C5b (Hilfe 5 nicht als Beispiel-Tonart gekennzeichnet), kleine ▶-Knöpfe, Statistik-Spalte bei 320 px, Antwortknöpfe Stufe 4 bei 420 × 640 unten 604, Wortlisten-Test erkennt „Fehler“ nur mit „!“, `aria-label` der Zeile nach der Antwort nur „Notenzeile“; Messungen nur Chromium; alle neuen Texte sind Entwürfe [OFFEN Inhaberin].

## 6. Gegenproben (Kopie des Klons je Veränderung, gezielte Testdateien)

| Nr. | Datei | Veränderung | Ergebnis |
|---|---|---|---|
| G1 | `src/engine.js` | `hearChordsOf` liefert frisches `[]` | rot (`engine.test.js`, 5) |
| G2 | `src/packs/klang.js` | Zeile vor der Antwort = Zeile danach (5–8) | rot (`klang.test.js`) |
| G3 | `klang.js` | Zeile vor der Antwort leer, aber mit Vorzeichnung | rot (`klang.test.js`) |
| G4 | `klang-kern.js` | Septime → Quinte der Tonika | rot (`klang-kern`, `klang`) |
| G5 | `klang-kern.js` | Leitton = Quinte des Dominantseptakkords | rot (`klang-kern`) |
| G6 | `klang-kern.js` | Tonika eine Oktave tiefer | rot (`klang-kern`) |
| G7 | `klang-kern.js` | IV und V vertauscht | rot (`klang-kern`) |
| G8 | `klang-kern.js` | IV. Stufe unter der Tonika | rot (`klang-kern`) |
| G9 | `klang-kern.js` | `TONIKA_LAGE` `[-2, 4]` | rot (`klang-kern`) |
| G10 | `klang-kern.js` | Ring mit festem x | rot (`klang-kern`) |
| G11 | `klang-kern.js` | `FOLGEN` ohne `[4,4]`, `[5,5]` | rot (`klang-kern`, 7) |
| G12 | `klang-hilfen.js` | `beispielTonart` immer C-Dur | rot (`klang-hilfen`) |
| G13 | `klang.js` | `pick` vergleicht `key` | rot (`klang`) |
| G14 | `klang.js` | `pick` schließt die vorige Aufgabe nicht aus | rot (`klang`) |
| G15 | `klang.js` | Paket-ID `klang2` | rot (`sicherung.test.js`) |
| G16 | `src/klasse.js` | `klang` fehlt in `NEU_SEIT_W14` | rot (`hoeren-jahrgang`), grün (`klasse.test.js`) |
| G17 | `klasse.js` | Jahrgang 6: klang 8 | rot (`klasse`, `hoeren-jahrgang`) |
| G18 | `engine.js` | `hearChanged` mit `hearChords` immer falsch | rot (`engine`, `klang`) |
| G19 | `engine.js` | `hearChanged` mit `hearChords` immer wahr | rot (`engine`, `klang`) |
| G20 | `engine.js` | `hearEvents` liest vor der Antwort keine `hearChords` | rot (`engine`, 8) |
| G21 | `src/packs/kadenz.js` | `kadenz-8` mit `needs: ["klang-8"]` | rot (`hoeren-jahrgang`) |
| G22 | `klang.js` | Stufe 7 nimmt den Vorrat ohne vz | rot (`klang`, `lehrkraft`) |
| G23 | `index.html` | `#tVzNote` „Stufen 1 bis 8“ | rot (`lehrkraft`) |
| G24 | `klang.js` | `klang-8` ohne `hear` | rot (`hoeren-jahrgang`, `klang`) |
| G25 | `klang.js` | `fetch` an fremde Adresse | **grün** (ganze Testreihe 1512/0) → C1 |
| G26 | `sw.js` | Cache zurück auf -28 | rot (`sw.test.js`, 2) |
| G27 | `klang-kern.js` | `RICHTUNG` vertauscht | rot (`klang`, `klang-demo`) |
| G28 | `klang-kern.js` | Stufen 1–4 nacheinander statt zusammen | rot (`klang-kern`, `klang`) |
| G29 | `klang-kern.js` | Stufe 7, Schritt 1 hört alle vier Akkorde | rot (`klang-kern`, `klang`) |
| G30 | `klang-demo.js` | „verminderte Quinte (5 Halbtöne)“ | rot (`klang-demo`) |
| G31 | `klang-hilfen.js` | Hilfe 5: Septime „aufwärts“ | rot (`klang-hilfen`), grün (`klang.test.js`) |
| G32 | `klang-demo.js` | „Ein Halbton über der IV. Stufe“ | rot (`klang-demo`) |
| G33 | `klang.js` | „eine Quarte über“ für IV und V | rot (`klang`) |
| G34 | `klang-hilfen.js` | `data-chords` mit vertauschten Größen | rot (`klang-hilfen`), grün (`klang-demo`) |
| G35 | `klang.js` | `playChords` fehlt in 5–8 | rot (`klang`) |
| G36 | `klasse.js` | Jahrgang 5: klang 4 | rot (`klasse`, `hoeren-jahrgang`, `home`) |
| G37 | `klang.js` | Hinweis 6: Leitton abwärts | rot (`klang`) |
| G38 | `klang-hilfen.js` | Hilfe 7: Quarte und Quinte vertauscht | rot (`klang-hilfen`), grün (`klang-demo`) |
| G39 | `klang-kern.js` | nach der Antwort ohne die Stimme allein | rot (`klang-kern`, `klang`) |
| G40 | `klang-demo.js` | „kleine Terz“ statt „große Terz“ | rot (`klang-demo`) |
| G41 | `engine.js` | Lautstärke je Ton ohne `/√n` | rot (`engine`, 3) |
| G42 | `engine.js` | `data-chords` mit `data-together` erlaubt | rot (`engine`) |
| G43 | `klang-demo.js` | Lerntafel 5 in G-Dur | rot (`klang-demo`) |
| G44 | `klasse.js` | MuG ab 6: klang 8 | rot (`klasse`, `hoeren-jahrgang`) |
| G45 | `klang.js` | Stufe 8: richtige Folge immer zuerst | rot (`klang`) |
| G46 | `klang-hilfen.js` | Hilfe 1/3 immer ab c' | rot (`klang-hilfen`, 4) |

Protokolle der Läufe (im Arbeitsordner der Prüfung, nicht im Repo): `npmtest.log`, `vergleich.log`, `m1.out`, `m2.out`,
`m3.out`, Skripte `theorie.mjs`, `link.mjs`, `mut.mjs`, Bild `bild.png`.
