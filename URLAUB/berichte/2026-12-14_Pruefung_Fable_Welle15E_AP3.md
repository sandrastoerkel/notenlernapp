# Prüfung Welle 15 E, AP 3 „Karte der Schülerin und Dialog“ (Fable, unabhängig, 14.12.2026)

Zweig `welle-15e`, Commits 8e847cd..c4d6bcc (be93979, 27a6dfc, 8dcda22, c4d6bcc). Arbeitsbaum vor und nach der
Prüfung sauber (`git status --short` leer). Veränderungen nur in einer Kopie ohne `.git` unter
`/tmp/claude-0/review-ap3/` (`git archive HEAD`).

**Urteil: bestanden mit Hinweisen – A0 B1 C8**

## Zahlen (eigene Läufe)

| Lauf | Ergebnis |
|---|---|
| `npm test` | 1261 Tests, 1261 grün, 0 rot (vorher 1249; +12 = 7 practice, 4 mebis-modus, 1 css) |
| jede Testdatei einzeln, `timeout 300 node --test <Datei>` | 49 Dateien, 0 rot, Summe 1261; längste `test/engine.test.js` 12 s |
| `node docs/screens/vergleich.mjs cd64699` | 592 Runden, 25218 Zustände, kein Unterschied |
| eigene Gegenproben | 31 Veränderungen: **30 rot, 1 grün** (M03 → B1) |
| geänderte/entfernte Testzeilen im Diff (`^-` in `test/`) | 0 – keine vorhandene Erwartung geändert (Angabe des Erbauers stimmt) |
| Browser (Chromium, 320 × 640 und 1280 × 720, frischer Kontext, echter Link) | 0 Konsolenfehler; Seite nicht breiter als das Fenster (320/320, 1280/1280) |
| `ueberlauf.mjs` | nicht gelaufen (Auftrag; Erbauer: 320/420 je 0/0/0) |

Geänderte Dateien (9): `src/views/practice.js`, `src/app.js`, `css/style.css`, `test/views/practice.test.js`,
`test/mebis-modus.test.js`, `test/css.test.js`, neu `test/views/stoff-karte-cd64699.js`, `docs/PLAN.md`, `HANDOFF.md`.
Alle in der Dateiliste von AP 3 oder als Abweichung gemeldet (Importzeile `app.js:5`, Hilfsdatei, eine CSS-Regel).
Die Hilfsdatei heißt nicht `*.test.js` und läuft deshalb nicht als eigener Test (Zahl der Dateien bleibt 49).

## 1. Sicht der Schülerin

- **Karte:** mit Vorschlag `#stLkInfo` (K1 bzw. K2, dazu K3 bei `zu` > 0), Knopf `#stLk`, kein `#stSuggest`, Marke
  „Vorschlag“ nur an offenen vorgeschlagenen Stufen (bleibt ohne Häkchen). Im Browser bestätigt: nach „Übernehmen“
  K1 + K3 („5 davon …“), Häkchen weg → K2 + K3 ohne Neuaufbau, `#stLk` → K1, Fokus auf `#stLk`, Stand in
  `localStorage` = Vorschlag.
- **Zusagen gegen den Code:** K1 genau bei gleicher Menge, K2 sonst, K3-Zahl = vorgeschlagen ∩ angehakt ∩ gesperrt –
  der Code hält das in allen von mir gebauten Lagen (auch nach `reset`, Sicherung, `mergeImport`, Demo-Freischaltung
  an und wieder aus). Der Folgen-Test deckt die Lage „Demo-Freischaltung wieder aus“ aber nicht ab → **B1**.
- **Öffnen/Sperren:** Die Karte ruft nur `stoffLkHolen`/`setStoff` (schreiben `state.stoff`), der Dialog nur
  `uebernimmKlasse`. Nichts wird geöffnet oder gesperrt; gesperrte vorgeschlagene Stufen stehen angehakt und als
  gesperrt da (bedienbar zum Abwählen). Dialog „Nicht übernehmen“ schreibt nichts (M23 rot im Verhaltenstest).
- **Dialog K6:** Zusatz hinter dem unveränderten Satz; „wird ersetzt“ nur mit eigener anderer Auswahl; „entfällt.
  Deine Auswahl bleibt.“ bei Link ohne Vorschlag und bei „Jahrgang entfernen?“ – im Browser und in Tests bestätigt.
  Dialog bei 320 × 640 ohne Rollen (Höhe 474, Knöpfe sichtbar).
- **Sprache:** „du“, kurz, ohne Wertung; kein Wort der Wortliste in den neuen Texten (K1–K5 in `practice.js`; K6 kam
  mit AP 1). Kein „Aufgabe/Pflicht/Hausaufgabe“.

## 2. Sicht der Lehrkraft

- **T3 ist jetzt wahr** für den Regelfall: Link aus `linkFor` → Dialog → „Übernehmen“ (`app.js:216`,
  `uebernimmKlasse`) → `stoffOf` = Vorschlag; nach einer Änderung steht `#stLk` da und holt den Vorschlag zurück.
- **Bindungstest ist echt** (`test/mebis-modus.test.js`, „Welle 15 E, T3“): ganzer Start von `app.js` im Ersatz-DOM,
  Link aus `linkFor` (zwei Formulare, eines mit eigener Auswahl, anderem Jahrgang, MuG, gesperrten Stufen), Stand aus
  `localStorage` gelesen, Gegenstück ohne Vorschlag. Gegenproben M24 (wieder `store.setKlasse`), M22 (ohne
  Speichern), M17 (`#stLk` holt nur bei leerer Auswahl), M09, M10 sind im Verhaltenstest rot, nicht nur im
  Quelltext-Test.
- **Bedingung „AP 2 nicht ohne AP 3 auf `main`“: erfüllt.** AP 2 (ffb899b) ist kein Vorfahr von `origin/main`
  (ce18ffd); AP 2 und AP 3 liegen beide nur auf `welle-15e`. HANDOFF nennt die Bedingung weiter.
- Bekannte Grenzen von T3 (gleicher Vorschlag mit anderem Jahrgang nach geänderten Häkchen; „Nicht übernehmen“)
  bleiben wie in „Geprüft AP 1“ C4 / „Geprüft AP 2“ C3 für die Nachprüfung – kein neuer Befund.

## 3. Tests und Code

- **Akzeptanzliste AP 3:** Z10 (Folgen-Test, 12 Startstände × 400 Schritte, mit/ohne Web Audio) – ja, mit der Lücke
  B1; `stoffModel` ohne Vorschlag ohne Feld `lk` – ja (M14 rot); `stoffCardHtml` ohne Vorschlag Zeichen für Zeichen
  wie cd64699 – ja (M18 rot); `#stLkInfo`, `#stLk`, Marken, kein `#stSuggest` – ja (M04, M05, M06, M12 rot);
  mebis-Fall mit „Übernehmen“/„Nicht übernehmen“ – ja; Quelltext-Test `app.js` ohne `setKlasse(`/`clearKlasse(` –
  ja (`grep`: 0 Aufrufe, ein `uebernimmKlasse(`).
- **Eingefrorener Vergleichsstand `test/views/stoff-karte-cd64699.js`:** von mir gegen
  `git show cd64699:src/views/practice.js` verglichen – jede Codezeile steht wörtlich im alten Stand, verschieden sind
  nur der Kopfkommentar und die vier Importzeilen. Als Bezug annehmbar: Er friert genau die beiden Funktionen samt
  ihren Texten ein; ihre Helfer (`repeat.js`, `home.js`, `store.js`) kommen aus dem heutigen Code – das ist richtig
  für die Aussage „AP 3 ändert die Karte ohne Vorschlag nicht“, heißt aber: Der Vergleich misst die zwei Funktionen,
  nicht die ganze Karte gegen cd64699 (das leistet `vergleich.mjs` für die Runden). Auseinanderlaufen kann er nur
  durch eine Änderung an der Datei selbst; davor schützt heute nur der Satz „Nicht ändern“ → C2.
- **C3 (zwei Zählweisen):** schlüssig und belegt – roh in `klasseText`/`STOFF_NOTE_ENTFAELLT`, bereinigt auf der
  Karte; gleich für jeden Vorschlag aus einem Link (Folgen-Test nach jedem Schritt, 300 Zufallsvorschläge), der
  abweichende Fall (veraltete ID) als Test festgehalten. Der Satz für ARCHITEKTUR steht in „Umgesetzt AP 3“ (AP 4).
- **C5:** Rundlauf über `cmi.suspend_data` vorhanden (`klasse.stoff` und Auswahl zurückgelesen, zweiter Start aus
  `api.daten["cmi.suspend_data"]` fragt nicht, K2 bleibt über das Speichern).
- **Geänderte Erwartungen:** keine (0 entfernte Zeilen in `test/`).

## Gegenproben (Kopie, je eine Stelle; erst die drei Testdateien von AP 3, bei grün alle 49)

| Nr. | Veränderung | Ergebnis |
|---|---|---|
| M01 | K3 erst ab `zu` > 1 | rot |
| M02 | `zu` ohne „angehakt“ | rot |
| **M03** | **`zu` ohne „vorgeschlagen“ (angehakt ∩ gesperrt)** | **grün (alle 49) → B1** |
| M04 | `suggest` trotz `lk` (Plan Nr. 18) | rot |
| M05 | Marke auch an gesperrten Stufen | rot |
| M06 | Marke nur an angehakten Stufen | rot |
| M07 | `n` zählt nur offene vorgeschlagene | rot |
| M08 | Zeile nach Häkchen nicht nachgeführt | rot (auch Verhalten: mebis, T3, Ablauf) |
| M09 | `#stLk` ohne Speichern | rot (Verhalten) |
| M10 | `#stLk` ohne Fokus | rot (Verhalten) |
| M11 | `#stLkInfo` ohne `aria-live` | rot |
| M12 | Marke „Vorschlag“ als erste | rot |
| M13 | K2 Einzahl „1 Stufen“ | rot |
| M14 | Feld `lk` auch ohne Vorschlag | rot |
| M15 | `gleich`: Obermenge zählt als gleich | rot (nur Folgen-Test) |
| M16 | `#stLk` gesperrt, wenn gleich | rot |
| M17 | `#stLk` holt nur bei leerer Auswahl | rot (Verhalten) |
| M18 | Karte ohne Vorschlag: ein Leerzeichen mehr | rot |
| M19 | K1 auch bei anderer Auswahl ohne gesperrte | rot |
| M20 | `app.js`: „Entfernen“ schreibt nichts | rot (Verhalten) |
| M21 | `app.js`: kein Zusatz bei „Jahrgang entfernen?“ | rot (Verhalten) |
| M22 | `app.js`: „Übernehmen“ ohne Speichern | rot (Verhalten) |
| M23 | `app.js`: „Nicht übernehmen“ schreibt | rot (Verhalten) |
| M24 | `app.js`: wieder `store.setKlasse`/`clearKlasse` | rot (Verhalten: mebis, T3) |
| M25 | `app.js`: Zusatz vor dem Satz | rot |
| M26 | `app.js`: nie „wird ersetzt“ | rot (Verhalten) |
| M27 | CSS ohne `overflow-wrap` | rot |
| M28 | `app.js`: nie „entfällt“ bei Link ohne Vorschlag | rot (Verhalten) |
| M29 | Marke ohne Klasse `st-lk-mark` | rot |
| M30 | K2 nennt `n − zu` | rot |
| M31 | `#stLk` ohne Neuaufbau (nur `applyStoff`) | rot (nur Quelltext-Test → C3) |

## Befunde

### B1 – Zahl in K3 nicht über alle Zustandswechsel geprüft (Test fehlt; Code richtig)
`src/views/practice.js:560` zählt richtig `l.locked && l.checked && lkSet.has(l.id)`. Ohne `&& lkSet.has(l.id)` (M03)
bleiben alle 1261 Tests grün. Die Lage ist über die App erreichbar: Vorschlag übernommen, auf der Startseite „Alle
Stufen öffnen (Demo)“, eigene Stufen anhaken, „Demo-Freischaltung aufheben“ (`home.js:27`) → angehakt und gesperrt,
aber nicht vorgeschlagen. Nachgerechnet (Jahrgang 5, Vorschlag `noten-3`, dazu `dreiklang-4`, `intervall-4`): echter
Code „Deine Lehrkraft schlägt 1 Stufe vor. Angehakt ist gerade eine andere Auswahl.“; mit M03 zusätzlich „2 davon
sind bei dir noch nicht offen …“ – ein unwahrer Satz, den kein Test bemerkt. Ursache: Der Folgen-Test setzt
`unlockAll` nur auf `true` (`test/views/practice.test.js:1419`), der Schalter geht in der App aber in beide Richtungen.
**Behebung:** (a) im Folgen-Test `case "unlockAll": s.unlockAll = !s.unlockAll; break;` (Zähler dazu: Lage „angehakt ∩
gesperrt ∩ nicht vorgeschlagen bei vorhandenem Vorschlag“ mindestens 10-mal); (b) fester Fall in „Karte mit Vorschlag –
feste Fälle“ (`:1481`): Vorschlag `["noten-3"]`, `unlockAll = true`, `dreiklang-4` und `intervall-4` anhaken,
`unlockAll = false` → `lk.zu === 0`, Zeile ohne „noch nicht offen“. Danach M03 in der Kopie wiederholen (muss rot
sein). Derselbe einseitige Schalter steht laut Kommentar auch im Folgen-Test von `test/repeat.test.js` – dort
mitziehen bzw. prüfen.

### C (später / Hinweis)
- C1 K2 bei leerer Auswahl (nach „Zurücksetzen“): „Angehakt ist gerade eine andere Auswahl.“, obwohl nichts angehakt
  ist (nachgerechnet) – Text für die Nachprüfung, z. B. bei leerer Auswahl „Angehakt ist gerade nichts.“
- C2 Vergleichsstand gegen stilles Ändern sichern: im Test „Vergleichsstand cd64699 …“
  (`test/views/practice.test.js:1373`) den SHA-256 der Datei festhalten; im Kopf vermerken, dass er bei einer
  gewollten Änderung der Karte bewusst neu eingefroren wird.
- C3 `#stLk` „neu aufbauen“ hängt nur am Quelltext-Test (M31): im Ablauf-Test eine gesperrte vorgeschlagene Stufe
  abwählen, `#stLk` klicken und prüfen, dass ihr Häkchen wieder gesetzt und bedienbar ist.
- C4 K3 hinter K2 („… andere Auswahl. 5 davon …“): „davon“ zählt nur vorgeschlagene **und angehakte** gesperrte
  Stufen; eine abgewählte gesperrte vorgeschlagene Stufe fehlt in der Zahl und trägt auch keine Marke „Vorschlag“
  (Marke nur an offenen) – so gewollt (Z10), aber für die Nachprüfung der Texte vormerken.
- C5 `aria-live`: `applyStoff` (`practice.js:663`) schreibt `textContent` nach jedem Häkchen, auch bei gleichem Text
  (kann wiederholt vorgelesen werden) – nur schreiben, wenn der Text sich ändert. Nach `#stLk` wird die Karte neu
  aufgebaut, K1 wird dann vermutlich nicht angesagt (neue Live-Region) – mit VoiceOver prüfen (AP 4 / Sandra).
- C6 Bereinigt leerer, roh nicht leerer Vorschlag (nur veraltete IDs): Startseite/Dialog nennen „Vorschlag zum
  Wiederholen: n Stufen“, die Karte zeigt nichts dazu – über die App nicht erreichbar, zum C3-Satz in ARCHITEKTUR
  dazuschreiben (AP 4).
- C7 `ueberlauf.mjs` misst die Karte mit Vorschlag noch nicht (AP 4, steht im Plan); eigene Messung 320 px: Zeile
  K2 + K3 116 px hoch, Knopf 68 px (zweizeilig), nichts über den Rand.
- C8 Wortlisten-Prüfung der neuen Texte im Test nennt nur die deutschen Wörter und liest K6 nicht mit
  (`test/views/practice.test.js`, Test „Texte K1–K5“) – englische Wörter und `STOFF_NOTE_*` ergänzen.

## Für das Gedächtnis der Hauptsitzung (Quelle: diese Prüfung)
- Folgen-Tests müssen Schalter in beide Richtungen bedienen (`unlockAll` an **und** aus), sonst fehlen erreichbare
  Lagen – Kandidat für LESSONS.md.

## Nachprüfung (Fable, 14.12.2026) – c4d6bcc..0f48583 (ee8e360, 11faa58, 0f48583)

**Urteil nach der Behebung: bestanden mit Hinweisen – A0 B0 C7** (B1 behoben; C2, C3 behoben; C1, C4–C8 offen, dazu
neu C9). Arbeitsbaum vor und nach sauber; Veränderungen in einer frischen Kopie ohne `.git`. Geändert sind nur
Testdateien, die Hilfsdatei (zwei Kommentarzeilen) und PLAN/LESSONS/HANDOFF – kein Quelltext unter `src/`.

| Lauf | Ergebnis |
|---|---|
| `npm test` | 1262 Tests, 1262 grün, 0 rot (vorher 1261; +1 = Test „C3 … `#stLk` baut die Karte neu auf“) |
| jede Testdatei einzeln, `timeout 300` | 49 Dateien, 0 rot, Summe 1262 |
| Zähler des Folgen-Tests (`LK_ZAEHLER=1`) | ohne 3828, K1 2656, K2 3116, K3 136, `fremdGesperrt` 18, K2 nach reset 260, nach merge 240, nach Sicherung 142 |
| Gegenproben wiederholt/neu | 8 von 8 rot |

| Nr. | Veränderung | vorher | jetzt |
|---|---|---|---|
| M03 | `zu` ohne „vorgeschlagen“ | grün | **rot** (Folgen-Test und feste Fälle) |
| M31 | `#stLk` ohne Neuaufbau | rot nur im Quelltext-Test | **rot auch im Verhaltenstest** (C3) |
| M01, M02, M15 | wie oben | rot | rot |
| M32 (neu) | Vergleichsstand still geändert (ein Leerzeichen) | – | rot (SHA-256, C2) |
| M33 (neu) | Marke „Vorschlag“ an angehakten gesperrten, nicht vorgeschlagenen Stufen | – | rot |
| M34 (neu) | `gleich` übersieht angehakte gesperrte fremde Stufen | – | rot |

**(2) Geänderte Erwartung in `test/repeat.test.js` („keine Aktion außer reset/merge schließt eine offene Stufe“, jetzt
auch ohne das Aufheben der Demo-Freischaltung): berechtigte Berichtigung, keine Lockerung, die etwas verdeckt.**
- Die Ausnahme ist die zwingende Folge davon, dass der Schalter im Test jetzt in beide Richtungen geht: Das Aufheben
  schließt gewollt, was nur die Demo geöffnet hat (`home.js:27` kippt nur `unlockAll`; so schon vor Welle 15 E).
- Sie gilt genau für den Schritt `unlockAll` → `false`; Links, „entfernen“, Häkchen, Runden und Sicherung bleiben
  unter der Prüfung. Die Zusage im Dialog („es schließt sich nichts“) betrifft diese Schritte und wird weiter geprüft.
- Z1 (Stand A mit, Stand B ohne Vorschlag: `isUnlocked` gleich) läuft weiter nach jedem Schritt, auch nach dem
  Aufheben – der Vorschlag kann sich dahinter nicht verstecken.
- Die Änderung ist im Test und im PLAN mit Grund genannt (Regel „geänderte Erwartung melden“ erfüllt).

**(3) Aktion „demoHaken“ und verschobene Anteile: annehmbar.** „demoHaken“ ist eine Folge erreichbarer Schritte
(Freischaltung an, ein bis zwei Stufen anhaken, Freischaltung aus bzw. wie vorher) und macht die seltene Lage häufig
genug; geprüft wird danach dasselbe wie nach jedem Schritt, die Erwartung rechnet unabhängig nach. Die Anteile von
„Runde“ (10 % → 6 %), „Ton“ (5 % → 3 %) und „Link gleich“ (5 % → 4 %) sinken, Jahrgang 5 ist bei „Link mit“ häufiger;
alle Lagen bleiben über die Zähler abgesichert (jede ≥ 10, tatsächlich siehe Tabelle).

- **C9 (neu, Hinweis):** `fremdGesperrt` liegt mit 18 knapp über der Grenze 10 – eine spätere Verschiebung der
  Anteile kann den Test wegen des Zählers rot machen. Der feste Fall deckt die Lage unabhängig davon; bei Gelegenheit
  den Anteil von „demoHaken“ erhöhen oder die Schrittzahl anheben.
