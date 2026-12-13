# Prüfung Welle 15 E, AP 2 „Seite Für Lehrkräfte“ (Fable, 14.12.2026)

Unabhängige Prüfung (Bau nicht gesehen). Zweig `welle-15e`, Commits 37b852c..ffb899b (2fab7f8, 3de0b5b, 558d8b1,
ffb899b). Arbeitsbaum nicht verändert (`git status --short`: 0 Zeilen vor und nach der Prüfung); Gegenproben nur in
einer Kopie ohne `.git` im Scratch-Ordner, die Kopie ist am Ende wieder gleich dem Arbeitsbaum (`diff -rq`: leer).

## Urteil

**Bestanden mit Hinweisen – A 0, B 2, C 7.**

Die Karte ist wie in Abschnitt 3.4, 4 und 5 des Plans gebaut, die Texte T1–T9 stehen wörtlich da, der Link aus dem
Formular liest sich mit `parseLink` aus AP 1 zum selben `stoff` zurück, die Seite liest und schreibt keinen Spielstand.
Beide B-Punkte sind keine Abweichung im Code von AP 2, müssen aber vor „live“ erledigt sein.

## Zahlen (alle selbst gemessen, 14.12.2026)

| Was | Ergebnis |
|---|---|
| `npm test` auf ffb899b | 1249 Tests, 1249 grün, 0 rot (77 s) |
| `npm test` auf 37b852c (`git archive` in den Scratch-Ordner) | 1237 Tests, 1237 grün – „vorher 1237“ im Plan stimmt |
| `node --test test/views/lehrkraft.test.js` | 43 Tests, 43 grün |
| Geänderte Dateien 37b852c..ffb899b | `HANDOFF.md`, `docs/PLAN.md`, `index.html`, `src/views/lehrkraft.js`, `test/views/lehrkraft.test.js` – genau die Liste aus Abschnitt 6 (AP 2) plus Doku |
| `index.html` | drei Stellen, alle in `#view-lehrkraft` (Zeilen 220–290): `:225` T1, `:247-255` neue Karte, `:271` T9 |
| Entfernte Test-Zeilen | 1 (der alte Satz T1, jetzt als „nicht mehr“) – deckt sich mit „Geänderte Erwartung … sonst keine“ |
| Gegenproben | 44 Veränderungen am echten Quelltext, **39 rot, 5 grün** (Tabelle unten) |
| Wortliste über die neuen Zeilen in `src/` und `index.html` (dazu Pflicht, Hausaufgabe) | kein Treffer |
| „du/dich/dir/dein“ in den neuen Zeilen von `index.html` | kein Treffer; Anrede durchgehend „Sie/Ihre/Ihren“ |
| Browser (Chrome headless über DevTools-Protokoll, 1280 × 720 und 320 × 640) | 0 Konsolenfehler, keine Seite breiter als das Fenster, `localStorage` vor und nach allen Aktionen leer |

### Abweichung „ab 5 Paketen kein Code“ nachgemessen

Eigenes Skript (Stufen ohne Hilfen unabhängig über `repeat.inBox`, `buildLink`, `qrMatrix`; Basis wie in den Tests;
längster `dran`-Link 159 Zeichen, mit Code). Vorschlag aus **ganzen** Paketen, alle 127 Kombinationen:

| ganze Pakete | Kombinationen | Länge | mit Code | ohne Code |
|---|---|---|---|---|
| 1 | 7 | 176–180 | 7 | 0 |
| 2 | 21 | 187–195 | 21 | 0 |
| 3 | 35 | 198–210 | 35 | 0 |
| 4 | 35 | 213–225 | **4** | 31 |
| 5 | 21 | 228–236 | 0 | 21 |
| 6 | 7 | 243–247 | 0 | 7 |
| 7 | 1 | 258 | 0 | 1 |

Die Meldung des Baus stimmt: Bei vier Paketen gibt es genau 4 von 35 Kombinationen mit 213 Zeichen (= Kapazität von
Version 10), alle mit Noten + Tonschritte + Hören und einem vierten Paket; „ab 4 Paketen kein Code“ aus dem Plan gilt
nur für die breitesten Masken. Zusätzlich gemessen (nicht im Bau): Auch mit nur **einer** Stufe je Paket passen beim
längsten `dran`-Link höchstens vier Pakete (205 Zeichen), fünf nie (218). „Ab 5 Paketen kein Code“ gilt also für jede
Auswahl, nicht nur für ganze Pakete (siehe C6). Stufen ohne Hilfen: 37 (7 · 5 · 1 · 6 · 5 · 8 · 5), `stoffWaehlbar` =
`inBox` für alle Pakete. 5000 Zufallslinks: Rundlauf `parseLink(buildLink(k)).stoff` = `k.stoff`, jeder Link passt auf
das Muster `#klasse=N(&zweig=mug)?(&dran=…)?(&vz=n)?(&stoff=paket:hex,…)?`.

## Perspektive 1: Lehrkraft (Texte gegen den Code)

| Text | Zusage | Hält der Code? |
|---|---|---|
| T1 `index.html:225` | „Der Link enthält nur … und Ihren Vorschlag – keine Namen, keine Ergebnisse.“ | ja: Link hängt nur vom Formular ab (Test Z5, 600 Formulare; eigene 5000 Links); Modul ohne `ctx.state`/`localStorage` (M16 rot). Der Zweig (`zweig=mug`) steht wie bisher im Link, ohne im Satz genannt zu sein – schon vor AP 2 so (C7) |
| T1 | „Auf diesem Gerät ändert sich durch diese Seite nichts.“ | ja: im Browser `localStorage` vor/nach leer |
| T3 `index.html:250` | „Bei ‚Wiederholen nach Stoff‘ sind diese Stufen dann angehakt“, „mit einem Knopf zurückholen“ | **auf diesem Stand noch nicht** – `src/app.js:212` ruft weiter `store.setKlasse` direkt, `#stLk` gibt es in `src/views/practice.js` nicht (AP 3 fehlt auf dem Zweig) → **B1** |
| T4 `index.html:251` | „Zur Wahl stehen die Stufen ohne Hilfen.“ | ja (M05, M06, M30 rot) |
| T4 | „öffnet und sperrt nichts“, „kommt dort erst in die Runde, wenn sie offen ist“ | AP 1 (Z1, Z11; dort geprüft), AP 2 ändert daran nichts (kein Zugriff auf den Stand) |
| T4 | „Einen Vorschlag nehmen Sie zurück, indem Sie einen neuen Link ohne Vorschlag weitergeben.“ | ja für `klasse.stoff` (AP 1, Z4); die Häkchen der Schülerin bleiben dabei – das sagt T4 nicht (C3) |
| T5/T6 | Zeile und Knopf | ja (M07, M09, M18, M24, M26 rot) |
| T9 `index.html:271` | „Auch Ihr Vorschlag … entfällt; die Auswahl … bleibt.“ | ja: `clearKlasse` (AP 1, Z6); Wortlaut als Test (M15 rot) |
| „Das Paket enthält die Einstellung oben“ (Z8) | Lernpaket trägt den Vorschlag | ja (M01 rot, echtes Paket nach jedem Schritt) |

Bedienung im Browser: „alle“ per Leertaste → „7 Stufen im Vorschlag“, Link `…#klasse=5&stoff=noten:6a94`, `#tWhat`
„Jahrgang 5, Vorschlag zum Wiederholen: 7 Stufen“; eine Stufe weg → „alle“ teilweise (`indeterminate`), „6 gewählt“;
Jahrgang 7 → Vorschlag bleibt; „QR-Code groß zeigen“ → Titel und Code mit Vorschlag (Code gleich dem kleinen);
„Vorschlag leeren“ → 0 Häkchen, kein „teilweise“, Link `…#klasse=7`, Knopf gesperrt. Bilder bei 1280 und 320 px
angesehen: Häkchen, „alle“, Dreieck und Knopf sind als Bedienelemente erkennbar.

## Perspektive 2: Schülerin / Spielstand

- Link → `parseLink` (AP 1) → dieselbe Menge `stoff` in der Reihenfolge der Pakete: Test Z5, eigene 5000 Links und
  127 Paket-Kombinationen, 0 Abweichungen. Klickreihenfolge spielt keine Rolle (M21 rot).
- Im Link steht nichts Privates: nur `klasse`, `zweig`, `dran`, `vz`, `stoff` (Paket-ID und Hexmaske).
- Die Seite schreibt nichts auf dem Gerät. Was nach „Übernehmen“ geschieht, ist AP 1 (gebaut, geprüft) und AP 3
  (fehlt noch) – siehe B1.

## Perspektive 3: Tests und Gegenproben

Jede Veränderung einzeln in der Kopie, erst `test/views/lehrkraft.test.js`, bei grün `npm test` ganz.

| Nr. | Veränderung | Ergebnis |
|---|---|---|
| M01 | `klasseOf` ohne `stoff` (Z8) | rot |
| M02 | Jahrgangswechsel löscht den Vorschlag (F7) | rot |
| M03 | MuG-Wechsel löscht den Vorschlag | rot |
| M04 | „Voreinstellung“ löscht den Vorschlag | rot |
| M05 | „alle“ nimmt auch Stufen mit Hilfen | rot |
| M06 | Stufe an ohne Prüfung „ohne Hilfen“ | rot |
| M07 | „1 Stufen im Vorschlag“ | rot |
| M08 | „Vorschlag leeren“ ohne Fokus | rot |
| M09 | Knopf „Vorschlag leeren“ nie gesperrt | rot |
| M10 | „alle“: `indeterminate` nicht gesetzt | rot |
| M11 | `render` baut `#tStoff` nicht neu | rot |
| M12 | `render` behält den Vorschlag im Formular | rot |
| M13 | `aria-label` an „alle“ fehlt | rot |
| M14 | `aria-live` an `#tStoffZahl` fehlt | rot |
| M15 | T9 ohne „die Auswahl … bleibt“ | rot |
| M16 | Modul liest `ctx.state` (Z5) | rot |
| M17 | `open` immer `false` | rot |
| M18 | `update` führt `#tStoffZahl` nicht nach | rot |
| M19 | Häkchen einer Stufe invertiert | rot |
| M20 | `klasseOf` ohne Kopie von `stoff` | rot |
| M21 | Ergebnis in Klickreihenfolge | rot |
| M22 | Name der Stufe ohne `esc` | **grün** |
| M23 | `stoffFormApply` führt Stufen-Häkchen nicht nach | rot |
| M24 | „Vorschlag leeren“ ohne `update()` | rot |
| M25 | Tonarten-Wechsel löscht den Vorschlag | rot |
| M26 | Knopf im HTML anfangs nicht gesperrt | rot |
| M27 | Fokus nach „leeren“ auf erste Stufe statt „alle“ | rot |
| M28 | Leerzeichen statt geschütztem Leerzeichen im Namen | rot |
| M29 | `checked` der Stufen fehlt im HTML | rot |
| M30 | Paket ohne Stufe ohne Hilfen nicht gefiltert | rot |
| M31 | „alle“ aus lässt Stufen stehen | rot |
| M32 | T1 ohne „Ihren Vorschlag“ | rot |
| M33 | T4 ohne „öffnet und“ | rot |
| M34 | Zähler je Paket nicht nachgeführt | rot |
| M35 | „alle“ innerhalb von `<summary>` | rot |
| M36 | „Was ist dran?“ löscht den Vorschlag | rot |
| M37 | Pakettitel ohne `esc` | **grün** |
| M38 | `all` schon bei einem Häkchen | rot |
| M39 | „QR-Code groß zeigen“: Titel ohne Vorschlag | **grün** |
| M40 | „QR-Code groß zeigen“: **Code ohne Vorschlag** | **grün** |
| M41 | `data-lk-id` ohne `esc` | **grün** |
| M42 | „alle“ invertiert | rot |
| M43 | `some` auch bei allen | rot |
| M44 | Lernpaket-Meldung nach Änderung nicht geleert | rot |

39 von 44 rot. Grün: M39/M40 (→ B2) und M22/M37/M41 (→ C1). Die Tests sind insgesamt dicht; die Seite wird über
Ersatz-DOM mit Folgen (40 Zufallsschritte, nach jedem Schritt Link, Zeile, Knopf, Zähler, echtes Lernpaket) geprüft.

## Barrierefreiheit der neuen Bedienelemente

- Namen: 44 Häkchen, 0 ohne Namen; „alle“ heißt „{Paket}: alle“, Stufen „Stufe n · {Titel}“ (über `<label>`).
- Tastatur: Tab-Folge „alle“ → Paket-Kopf (`summary`) → nächstes „alle“ …; Enter klappt auf, Leertaste hakt an, der
  Fokus bleibt nach einem Häkchen auf dem Häkchen (kein Neuaufbau, im Browser bestätigt). Nach dem letzten Paket geht
  Tab bei gesperrtem Knopf weiter zu „Link kopieren“.
- Fokus nach „Vorschlag leeren“ (per Enter): auf „Noten lesen: alle“, Fokusring sichtbar (3 px, `:focus-visible`),
  im Bild; `#tStoffZahl` (`aria-live="polite"`) meldet „Kein Vorschlag“.
- Maße: jede Zeile, jedes „alle“ und jeder Paket-Kopf mindestens 44 px hoch (320 und 1280 px, alle Pakete offen).
- Hinweise: C4 (Gruppe ohne Namen), C5 (Sprung des Fokus bei langer Karte).

## Befunde

### A (blockiert)

keine

### B (vor „live“ beheben)

- **B1 – T3 verspricht, was erst AP 3 baut.** `index.html:250` / `src/views/lehrkraft.js:74`: „Bei ‚Wiederholen nach
  Stoff‘ sind diese Stufen dann angehakt … und Ihren Vorschlag mit einem Knopf zurückholen.“ Auf ffb899b ruft
  `src/app.js:212` noch `store.setKlasse` direkt (kein `uebernimmKlasse`), und `src/views/practice.js` hat keinen
  Knopf `#stLk`: Der Vorschlag steht nach „Übernehmen“ nur in `klasse.stoff`, angehakt wird nichts, zurückholen kann
  man nichts. So geplant (AP 2 ∥ AP 3), aber: **AP 2 darf nicht ohne AP 3 auf `main`.** Behebung: AP 3 bauen und
  zusammenführen; dazu ein Test, der die beiden Sätze von T3 an den Code bindet (in `test/mebis-modus.test.js` bzw.
  dem Folgen-Test: Link aus `linkFor` der Lehrkraft-Seite → „Übernehmen“ → `stoffOf` = Vorschlag; `#stLk` vorhanden)
  – `vorschlag.mjs` aus AP 4 prüft das nur im Browser. In HANDOFF als Bedingung für den Push festhalten.
- **B2 – „QR-Code groß zeigen“ ist mit Vorschlag ungetestet.** `src/views/lehrkraft.js:329-334` (`showBig`): M40
  (großer Code ohne Vorschlag) und M39 (Titel ohne Vorschlag) bleiben in allen 1249 Tests grün; kein Test löst
  `#tBig` aus. Der große Code ist der, den die Klasse vom Beamer scannt – die Zusage „der Code trägt den Vorschlag“
  hat dort keinen Test. Der Code selbst ist richtig (im Browser: Titel „Jahrgang 7, Vorschlag zum Wiederholen:
  6 Stufen“, großer Code = kleiner Code). Behebung: im Test „Z8 und F7“ (`test/views/lehrkraft.test.js:961`) in
  `pruefe` nach jedem Schritt `#tBig` auslösen (Ersatz-DOM `seitenDom`, `:488`, um `showModal`/`close` ergänzen) und
  prüfen: `#qrBigBox` = `qrHtml(#tLink-Text, QR-Beschriftung)` bzw. mit `test/qrleser.js` zurückgelesen = Text von
  `#tLink`; `#qrBigTitle` = `klasseText(parseLink(#tLink))`.

### C (später)

- **C1 – `esc` ohne Test.** `src/views/lehrkraft.js:120-126`: M22, M37, M41 grün (Titel und IDs der echten Pakete
  enthalten kein `<`, `&`, `"`). Behebung: im Probe-Paket-Test (`test/views/lehrkraft.test.js`, letzter Test) ein
  Paket mit Titel `A & <B> "C"` und prüfen, dass `stoffFormHtml` `&amp;`, `&lt;`, `&quot;` enthält (auch im
  `aria-label`).
- **C2 – „Aufgeklappt ist ein Paket, in dem etwas angehakt ist“ gilt auf der Seite nie.**
  `src/views/lehrkraft.js:96` (`open`) und Kommentar `:117`: `render` baut die Karte immer mit `[]`,
  `stoffFormApply` (`:138`) öffnet nichts. Im Browser: „alle“ an einem zugeklappten Paket → „7 gewählt“, Paket bleibt
  zu. Kein Schaden (Zähler und „alle“ zeigen es), aber Feld und Kommentar beschreiben etwas, das es nicht gibt.
  Behebung: Kommentar berichtigen („nur beim Aufbau mit Auswahl; die Seite baut ohne Auswahl auf“) oder das Feld
  streichen; [OFFEN Besitzerin], ob „alle“ das Paket aufklappen soll.
- **C3 – T4 sagt nicht, dass die Häkchen bleiben.** `index.html:251`: „Einen Vorschlag nehmen Sie zurück, indem Sie
  einen neuen Link ohne Vorschlag weitergeben.“ Der Vorschlag entfällt, die bei den Schülerinnen und Schülern
  angehakten Stufen bleiben angehakt (AP 1, Z4; T9 sagt es für „entfernen“ ausdrücklich). Vorschlag für die
  Nachprüfung: „… weitergeben; was bei den Schülerinnen und Schülern angehakt ist, bleibt.“ Ebenso T3 „sind diese
  Stufen dann angehakt“: gilt nach „Übernehmen“ und nur bei neuem oder anderem Vorschlag (derselbe Vorschlag mit
  neuem Jahrgang hakt eine geänderte Auswahl nicht wieder an, Z4) – mit auf `URLAUB/NACHPRUEFUNG.md`.
- **C4 – Gruppe der Häkchen ohne Namen.** `index.html:252`: `<div id="tStoff">` ohne Rolle. Behebung:
  `role="group" aria-labelledby="tStoffTitel"` (kein CSS, keine Klasse; der Test auf die statische Karte vergleicht
  `<div id="tStoff"></div>` wörtlich und muss mit).
- **C5 – Fokus nach „Vorschlag leeren“ springt an den Anfang der Karte.** `src/views/lehrkraft.js:303-308`: bei
  320 px und allen Paketen offen ist das ein Sprung über die ganze Karte (laut Bau etwa 3700 px). Bedienbar und
  sichtbar; Alternative: Fokus auf `#tStoffZahl` mit `tabindex="-1"` (steht direkt über dem Knopf und nennt das
  Ergebnis). Ist im Plan als ohne die Besitzerin entschieden gemeldet – dort diese Alternative dazuschreiben.
- **C6 – Messtest deckt nur ganze Pakete.** `test/views/lehrkraft.test.js:954`: „ab 5 Paketen kein Code“ ist für
  ganze Pakete festgehalten. Gemessen: auch mit einer Stufe je Paket 4 Pakete 205 (Code), 5 Pakete 218 (kein Code).
  Behebung: eine Zeile im Test (kürzester Vorschlag aus 5 Paketen → `QR_TOO_LONG`) und der Satz in PLAN 3.5.
- **C7 – T1 nennt den Zweig nicht.** `index.html:225`: Der Link trägt wie bisher auch `zweig=mug`; der Satz zählt
  „Jahrgang, Auswahl der Stufen, Tonarten, Vorschlag“ auf. Nicht von AP 2 verursacht; mit T1 auf die Nachprüfung
  („den Jahrgang mit Zweig“). `README.md:76` (alter Satz) ist für AP 4 schon vermerkt.

## Bestätigt aus dem Bericht des Baus

- Nur die Dateien von AP 2; kein CSS; genau eine geänderte Erwartung (T1).
- Zahlen aus 3.5 (87/6, 154/9, 170/9, 159/9, 258/kein Code, 180/195/210/225) durch den Test mit echtem `buildLink`
  gedeckt; 213 bei vier schmalen Paketen selbst nachgemessen.
- 1237 → 1249 Tests.
- Nicht nachgeprüft: `vergleich.mjs cd64699`, `ueberlauf.mjs` 320/420 und die 45 Gegenproben des Baus (eigene 44
  stattdessen); der als unsicher vermerkte Lauf `ueberlauf.mjs` (`#klasse=99`) gehört nicht zu AP 2.
