# Gesamtprüfung Welle „Liedanfänge“ aus drei Perspektiven (Fable, 31.12.2026)

Geprüft: Zweig `welle-liedanfaenge`, Commit 944d102, gegen den Live-Stand `main` 684f0bf (`git diff 684f0bf..944d102`, 54 Dateien). Gearbeitet nur in einem eigenen Klon; Gegenproben nur in Kopien dieses Klons. Jede Zahl unten stammt aus einem eigenen Lauf von heute.

**Urteil: A0 B1 C8 – noch nicht push-bereit.** Der eine B-Befund ist eine Überschrift (eine Zeile Quelltext, eine Zeile Test). Danach A0 B0.

Die vorsichtige Variante (`LIEDER_IN_MEBIS` false, `ZURUECKGESTELLT` mit „Happy Birthday“ und „Also sprach Zarathustra“, Rückfrage beim Zurücksetzen) ist kein Befund. Sie ist durchgehend gebaut und hängt an je einer Konstante (siehe „Vorsichtige Variante“).

## B-Befund

### B1 – Überschrift ordnet den Tritonus „über die Quinte hinaus“ ein (Musiktheorie)

- **Stelle:** `src/packs/hoeren-lieder.js`, Zeile 29 (`TEXTE.gruppeWeiter`, T4): „Über die Quinte hinaus: Tritonus, Sexten, Septimen, Oktave“.
- **Warum:** Der Tritonus hat 6 Halbtöne, die Quinte 7. Er liegt unter der Quinte, nicht darüber. Direkt unter der Überschrift steht „Tritonus aufwärts · 6 Halbtöne“, eine Gruppe darüber „reine Quinte · 7 Halbtöne“ – die Tafel widerspricht sich selbst (im Bild gesehen, 420 hell und 320 dunkel). Regel „Keine Musiktheorie erfinden“. Die Einteilung der Plätze selbst (6 Halbtöne in der zweiten Gruppe, weil die Hörstufen nur die sechs Intervalle bis zur Quinte ohne Tritonus üben) ist in Ordnung; falsch ist nur der Wortlaut.
- **Korrektur (alt → neu):**
  - `src/packs/hoeren-lieder.js:29`: `gruppeWeiter: "Über die Quinte hinaus: Tritonus, Sexten, Septimen, Oktave"` → `gruppeWeiter: "Weitere Intervalle: Tritonus, Sexten, Septimen, Oktave"`
  - `test/packs/hoeren-lieder.test.js:111`: im regulären Ausdruck denselben Text ersetzen (geänderte Erwartung, Grund: B1).
  - Mitziehen (nur Kommentare und Doku): `src/lieder.js:25`, `src/packs/hoeren-lieder.js:161`, `test/packs/hoeren-lieder.test.js:104`, `docs/ARCHITEKTUR.md:1161`, `docs/PLAN.md` T4 (Zeile 14257) und die Kommentare in `docs/screens/ueberlauf.mjs` (Zeilen 88, 1347, 1355).
  - Der neue Wortlaut ist ein Entwurf wie die anderen Texte der Welle → als Frage an Sandra in `URLAUB/FRAGEN.md`.
- **Gegenprobe (in einer Kopie gelaufen):** nur Zeile 29 geändert → `test/packs/hoeren-lieder.test.js` 30 Tests, 1 rot (Z9, Zeile 111). Zeile 111 mitgeändert → `hoeren-lieder`, `texte`, `screens`, `views/learn` zusammen 114 Tests, 0 rot. Der neue Text ist kürzer als der alte; `ueberlauf.mjs` habe ich damit nicht laufen lassen.

## C-Befunde

- **C1 – CSS-Umbruch ohne Node-Test.** Gegenprobe N21 (`overflow-wrap: anywhere` aus `.lied-tafel` entfernt) bleibt in `npm test` grün. Abgesichert ist das nur über `ueberlauf.mjs` im Browser. Vorschlag: in `test/css.test.js` verlangen, dass `.lied-tafel` und `.lied-block` `overflow-wrap: anywhere` tragen.
- **C2 – „Im Märzen der Bauer“: Text und Klang beginnen an verschiedenen Stellen.** Die Tafel zeigt „der Bau-er **die Röß**-lein“, ▶ spielt acht Töne ab „Im Mär-zen“ (am Permalink nachgelesen: Im f' · Mär b' · zen b' · der d'' · Bau c'' · er c'' · die es'' · Röß a'). Paar und Platz stimmen. Wer ändern will, ändert zuerst die Liste (Textstelle ab „Im Mär-zen …“).
- **C3 – [OFFEN] bei „Bunt sind schon die Wälder“ lässt sich schließen.** Am Permalink trägt „Herbst“ zwei gebundene Töne (g'–h'), „be-“ das cis'. Die sechs Töne und das Paar h'–cis' stimmen; `docs/LIEDANFAENGE.md` kann die Verteilung der Silben nachtragen.
- **C4 – „Sicherung laden“ ersetzt auch die eigenen Beispiele.** Gerät mit Beispielen + Sicherung ohne `lieder` → danach kein `lieder` (eigener Lauf). Der Dialog sagt nur „Dein Fortschritt auf diesem Gerät wird durch die Sicherung ersetzt.“, die Rückfrage beim Zurücksetzen sagt dagegen „bleiben“. Gleiches Verhalten wie bei den Merksprüchen. Eine im mebis-Lernpaket gespeicherte Sicherung enthält nie Beispiele. Text-Frage an Sandra.
- **C5 – „Gespeichert.“ ohne Rückmeldung des Speichers.** `store.save` schluckt Speicherprobleme; die Meldung und der Satz T15 erscheinen trotzdem (aus dem Code gelesen, im Browser nicht nachgestellt). Dasselbe Muster wie bei den Merksprüchen („Passt: … Gespeichert.“).
- **C6 – Hinweis für Sandras Entscheidung zu mebis.** Eigene Merksprüche (auch freier Text des Kindes) gehen seit Welle 15 F mit dem Stand nach mebis; `fuerMebis` nimmt nur `lieder` heraus (aus dem Code gelesen). Die vorsichtige Variante ist damit strenger als der Bestand – gehört zur offenen Frage in `FRAGEN.md`.
- **C7 – „Für Lehrkräfte“ nennt die Liedbeispiele nicht.** Dass das Lernpaket keine eigenen Liedbeispiele anbietet und speichert, steht in README und KONZEPT, nicht auf der Karte „In mebis als Lernpaket“. Kein falscher Satz, nur eine Lücke; mit Sandras Entscheidung zu `LIEDER_IN_MEBIS` zusammen klären.
- **C8 – Vorbestehend, nicht Teil der Welle:** Im mebis-Modus mit Warnleiste („mebis antwortet nicht …“) liegt „Fortschritt zurücksetzen“ bei 420 × 900 hinter der unteren Leiste (ganz nach unten gerollt: Knopf-Unterkante 787, Leiste beginnt bei 708; ein Klick trifft die Leiste). Ohne Warnleiste erreichbar (Leiste bei 840). Gemessen in Chromium auf 944d102, auf 684f0bf nicht nachgemessen; die Welle ändert dort kein CSS. Eigenes kleines Paket.

## Perspektive 1 – Code und Tests

**Läufe**

| Lauf | Ergebnis |
|---|---|
| `npm test` | 1623 Tests, 1623 grün, 0 rot, 114,9 s |
| `node docs/screens/vergleich.mjs 684f0bf` | 720 Runden, 30698 Zustände je Seite, 16 Unterschiede: 8 × `hoeren-5`, 8 × `hoeren-7`, je nur Feld `helps` (wie erwartet, Z1) |
| Liste gegen Code (eigenes Skript, eigener Ton-Parser ohne `music.js`) | 61 Zeilen der Recherche-Liste gelesen; 36 von 36 Einträgen von `ALLE_LIEDER` gleich in Tönen, Textstelle, Permalink; Halbtöne und Richtung des Paars ergeben bei allen 36 den Platz |
| Versetzen (`toeneAb`, Anfangston c' und g') | 72 Fälle, 0 Abweichungen, 0 × null |
| Quellen-Stichprobe am Permalink (Rohtext) | 6 Lieder nachgelesen: Heidenröslein, Bunt sind schon die Wälder, Im Märzen der Bauer, Go Down Moses, Hamborger Veermaster, Morgen, Kinder – alle Töne wie im Code. Zwei weitere Abrufe lieferten eine Fehlerseite (nicht geprüft) |
| Gegenproben am echten Quelltext (Kopien) | 73 Veränderungen, 72 rot, 1 grün (N21 → C1). Leerprobe ohne Veränderung: 461 Tests grün (16 Testdateien je Gegenprobe) |

**App zeigt:** 34 Einträge, 33 Titel, 16 Plätze mit Lied; leer sind 6-auf, 8-ab, 9-ab, 10-auf, 11-auf, 11-ab, 12-auf, 12-ab (aus dem Code gezählt).

**Zusagen Z1–Z14 gegen den Code** – alle gehalten:

- Z1: siehe `vergleich.mjs`. Gegenprobe Block auch für Stufe 9 → rot.
- Z2/Z3/Z9: Daten gleich der Liste (eigener Abgleich oben). Gegenproben: Ton geändert, Paar verschoben, Vermerk entfernt, markierte Stelle verschoben, Permalink ohne `oldid`, Tabelle Sexten vertauscht, Tritonus abwärts als übermäßige Quarte, `ZURUECKGESTELLT` geleert → alle rot.
- Z4: Block je Aufgabe nur im Anfangston verschieden; Aufgabe auf c' → Block auf g' (gesehen). Gegenproben ohne Versetzen, Beispiele vom falschen Platz → rot.
- Z5/Z14: kein Netzweg; im Browser 0 fremde Anfragen. Speichersatz: Web T15, mebis ohne Feld kein Satz.
- Z6: Text `<img src=x onerror=…> "&' </b>` im Browser eingetragen: als Text gezeigt, kein `img`, kein Skript; nach Neuladen gleich. Gegenproben ohne `esc` an drei Stellen → rot.
- Z7/Z13: `fuegeHinzu` und `entferne` ändern nur `lieder`.
- Z8/Z11/Z12: `SICHERUNG_FORMAT` 4, `STAND_FELDER`, `FELD_OK.lieder`. Eigener Kreuzlauf alt/neu: Format-3-Datei der alten Fassung lädt in der neuen; neue Datei (mit und ohne Beispiele) ergibt in der alten „neuer“; Format 3 mit `lieder` ergibt in der alten „keine“; 72 Beispiele (2530 Zeichen) lesen sich gleich zurück; `reset` behält 72 Beispiele bei `xp` 0; `load` ohne Feld bleibt ohne Feld. Gegenproben (`FELD_OK` immer wahr, Format 3, Schlüssel beliebig, 4 je Platz, Platz 13, ohne `trim`, ohne NFC, leeres Objekt statt Löschen, `reset` ohne Beispiele bzw. ungeprüft) → alle rot.
- Z10: Liedknöpfe mit gleich langen Schlägen. Gegenprobe ohne `data-beats` → rot.

**Ansicht (`views/learn.js`):** Gegenproben zu Speichern nach Hinzufügen und Entfernen, Enter, Tastenwiederholung, Eingabe im Zusammensetzen, Fokus (Feld, nächstes „Entfernen“, „Eigenes Beispiel“), `aria-expanded`, voller Platz, Regelzeile, Satz des leeren Platzes, Verdrahtung, Kontext aus `ctx.mebis` → alle rot.

**Vorsichtige Variante – stimmig und leicht umzustellen:**

- `LIEDER_IN_MEBIS` (eine Konstante in `src/scorm.js`): Tafel ohne Feld, Block ohne eigene Beispiele, Rückfrage ohne Liedbeispiele, beide Schreibwege ohne `lieder`. Umstellen auf `true` → 11 von 461 Tests rot (Tests und Doku-Tests halten die Variante fest – so gewollt).
- `ZURUECKGESTELLT` (eine Liste in `src/lieder.js`): Leeren → 6 von 461 rot (Zählungen 34/33/16/8 – so gewollt).
- Gegenproben: Schreibweg ohne `fuerMebis`, `kodiere` ohne `fuerMebis`, `fuerMebis` verändert den Stand, „wahr-artig“ statt `=== true`, `start` reicht die Option nicht durch, Block und Tafel ignorieren den mebis-Modus, `app.js` setzt den Modus nicht, Rückfrage immer mit Liedbeispielen → alle rot.

## Perspektive 2 – Lernende und Texte

- Verbotene Wörter: 107 Texte der Welle geprüft (T1–T24, Vermerke, Meldungen, Rückfragen, Titel und Textstellen aller 36 Einträge): 0 Treffer. In den neuen Zeilen von `src/`, `index.html`, `css/` nur zwei Treffer in Kommentaren („Schreibfehler“ und die Buchstabenfolge „hero“ in „Speicherort“), kein UI-Text.
- Ton: durchgehend „du“, kein Urteil über das Lied („Gespeichert.“, „Das steht hier schon.“, „Dieses Zeichen geht hier nicht.“, „Hier ist Platz für 3 Beispiele. Entferne eins, dann passt ein neues.“). T11a ist klar und freundlich.
- Zusagen: T15 (Web) stimmt (Beispiele stehen in `localStorage`, bleiben nach Neuladen und Zurücksetzen, kommen in die Sicherung – im Browser gesehen). T14 stimmt. T3 stimmt. Einschränkungen: C4, C5.
- Musik: Platznamen und Halbtonzahlen aller 24 Plätze, Vergleichsknöpfe (c' aufwärts, c'' abwärts, Tritonus c'–fis' bzw. c''–fis') richtig. Falsch ist nur die Überschrift (B1).
- Offene Text-Fragen aus `FRAGEN.md` (T22, T23, K2, K3) bleiben offen; nichts Neues dazu außer B1 und C4.

## Perspektive 3 – Lehrkräfte, Datenschutz, mebis

- „Für Lehrkräfte“: in der Welle nur der Satz unter „Tonarten“ zusammengezogen (ein Satz statt zwei „Ebenso …“). Die Zusagen „Der Link enthält nur …“, „Nichts verlässt das Gerät“ sind unberührt; `lieder` kommt in `klasse.js`, `qr.js`, `views/lehrkraft.js` nicht vor.
- mebis-Lernpaket im Browser (eigenes Skript, Ersatz-Schnittstelle): Tafel mit 0 Feldern und 0 Knöpfen „Eigenes Beispiel“, Hinweis T22, kein Speichersatz, leere Plätze nur „Hier steht kein Lied.“; Rückfrage „Wirklich alles löschen? Deine Merksprüche bleiben.“; ohne Schnittstelle dasselbe. Sicherung mit einem Beispiel im Lernpaket geladen („Sicherung geladen.“): 1 Schreibvorgang nach `cmi.suspend_data`, darin weder `lieder` noch der Beispieltext, der übrige Stand (`xp` 7) steht drin; die Tafel zeigt das Beispiel nicht. Das deckt den README-Satz „… zeigt das Lernpaket nicht und speichert sie nicht in mebis“. 0 Seitenfehler.
- `PAKET_DATEIEN` und `PRECACHE` enthalten beide neuen Module (Gegenproben rot); Cache `notenheld-v0.2.0-30`.
- Alte Stände: kein neuer Marker, keine Umstellung nötig; das Feld fehlt, bis das erste Beispiel eingetragen wird.
- README, KONZEPT, THIRD_PARTY: „gemeinfrei nach den genannten Quellen (nicht rechtlich geprüft)“ – nicht stärker als belegt.

## Bilder

- Der volle `pruefung.mjs`-Lauf des Koordinators war beim Schreiben noch nicht fertig (420-hell 990 Dateien, 320-dunkel 0, kein `index.md`). Daraus angesehen: 3 Bilder (690 mebis „Für Lehrkräfte“, 693 mebis Statistik, 694 mebis „Sichern“) – unauffällig. **Nicht angesehen:** dessen Szene „lieder“ und die 320-dunkel-Bilder von Lehrkraft, mebis, Sichern.
- Eigener Lauf derselben Szene (`NUR='^lieder$'`, eigener Port, 944d102): 18 Bilder (9 Ansichten × 2), 131 Teilbilder, keine Fehler, 41 s. Angesehen 11 Bilder der Szene „lieder“ (420 hell: Tafel leer Teile 2–6, Tafel voll Teile 9–10, Hilfen „Hören“ 7 voll; 320 dunkel: Hilfen „Hören“ 7 leer, Platz „Tritonus aufwärts“ mit Feld und „Gespeichert.“, Ausschnitt Sexten) und 2 Ausschnitte der Nachbartafeln.
- Urteil: sauber gesetzt, nichts ragt über den Rahmen, lange Texte ohne Leerzeichen brechen um, die Meldezeile steht direkt unter Feld und „Hinzufügen“, Vermerke grau und lesbar in hell und dunkel. Der Block in „Hören“ 7 mit je drei langen Beispielen ist sehr lang (bekannt, K3). Auffällig nur B1.

## Für die Hauptsitzung

- Nach der B1-Korrektur: `npm test` und `ueberlauf.mjs NUR_LIEDER=1` (Überschrift bei 320 px) laufen lassen; README-Bilder `lernen-*.png` zeigen die Überschrift nur, wenn die Gruppe im Bild liegt.
- Neu für `FRAGEN.md`: Wortlaut T4 (B1), C4 (Dialog „Sicherung laden“), C6 (Merksprüche stehen schon in mebis).

## Nachprüfung 57a65be (Fable, 31.12.2026)

Geprüft: nur `git diff 944d102..57a65be` (Commits 5d42ea5, 345a3b3, 57a65be; 8 Dateien), im eigenen Klon.

**Urteil: A0 B0 C2 – push-bereit** (der Push selbst bleibt bei Sandras Ja; offen bleiben wie vorher C2–C8 der Gesamtprüfung, `LIEDER_IN_MEBIS`, `ZURUECKGESTELLT` und die Text-Entwürfe).

- **B1 behoben.** `TEXTE.gruppeWeiter` lautet „Weitere Intervalle: Tritonus, Sexten, Septimen, Oktave“; Z9 mit geänderter Erwartung und Grund; Kommentare, ARCHITEKTUR und PLAN (Abschnitte 3, 4, T4, Fragen 3, 4, 10) mitgezogen. In `src/`, `test/`, `css/`, `index.html`, README, ARCHITEKTUR und den Skripten steht „Quinte hinaus“ nicht mehr als Überschrift (einziger Treffer: KONZEPT, „Später … Intervalle über die Quinte hinaus“ – dort richtig gebraucht).
- **C1 behoben.** Neuer Test in `test/css.test.js`.
- **Läufe:** `npm test` auf 57a65be: 1625 Tests, 1625 grün, 0 rot, 99,8 s.
- **Gegenproben in Kopien (4, je `hoeren-lieder.test.js` + `css.test.js`, 58 Tests):**
  - alte Überschrift zurück → 2 rot (Z9 und der neue Test B1)
  - `overflow-wrap` aus `.lied-block` entfernt → 1 rot (neuer Test C1)
  - neue Regel `.lied-eigen-text { word-break: keep-all; }` → 1 rot (neuer Test C1)
  - Überschrift „Größere Intervalle: Tritonus, …“ → 1 rot, aber nur Z9; der neue Test B1 bleibt grün (→ N-C1)
- **Doku:** Die Zahlen der Gesamtprüfung in PLAN und HANDOFF stimmen mit meinem Bericht überein (1623, 720/16, 36 von 36, 72, 73/72/1, 107, 18/131, 11 Bilder). Nichts Privates gefunden (keine Namen außer Sandra, keine Pfade, keine Adressen).

Neue C-Befunde:

- **N-C1:** Der neue Test B1 erkennt nur die Wörter „über die Quinte“, „hinaus“, „größer als die Quinte“, „nach der Quinte“. Eine andere falsche Ordnung (z. B. „Größere Intervalle: Tritonus …“) hält allein der Wortlaut in Z9 fest. Reicht, solange Z9 den Text wörtlich prüft; wer T4 neu fasst, liest die Überschrift gegen die Halbtöne.
- **N-C2:** HANDOFF nennt „Push … nach dem 03.01.2027“ – kein Verstoß, aber ein Datum zur Abwesenheit im öffentlichen Repo; „nach Sandras Rückkehr“ genügt. HANDOFF und PLAN sagen noch „nicht von Fable nachgeprüft“ – mit dieser Nachprüfung nachtragen.
