# Architektur

Notenheld ist eine statische Web-App ohne Build-Schritt: natives HTML, CSS und
ES-Module. Tests laufen mit dem eingebauten Test-Runner von Node (`node --test`),
es gibt keine npm-Abhängigkeiten. Die App braucht einen Webserver (ES-Module und
Service Worker laufen nicht über `file://`): `npm run dev` oder
`python3 -m http.server 8080`.

**Welle Kadenz in Kürze** (Zweig `welle-kadenz` ab `main` e933afe, AP 1 bis 7a gebaut, live seit 19.12.2026; PLAN „Welle
„Kadenz + Akkordsymbole““): Notenzeile mit mehreren Akkorden (`chordRowSvg` in `src/chord.js`) und Akkorde
nacheinander im Klang (`q.playChords`, Engine „Akkorde nacheinander“); Rechenkern `packs/kadenz-kern.js`; Hilfen,
Vorführungen und Lerntafeln `packs/kadenz-hilfen.js`, `packs/kadenz-demo.js`; Paket `packs/kadenz.js` (8 Stufen) in
`PACKS` zwischen „Dreiklänge“ und „Hören“, Reiter „Kadenz“, Jahrgang (5/6: 0, ab 7: 8, `NEU_SEIT_W14`), Satz
`#tVzNote`; Nachträge Dreiklänge 13 (`leittonHilfe`) und `B_FUER_H`; Prüfskripte und Cache `notenheld-v0.2.0-28`
(AP 7a). Kein neues Spielstand-Feld, `SICHERUNG_FORMAT` bleibt 3, keine Umstellung alter Stände; 82 Stufen, 41 im
Kasten. Einzelheiten in den Abschnitten unten.

**Welle „Hören 2“ in Kürze** (Zweig `welle-hoeren2` ab `main` 94c6d11, AP 1 bis Korrektur-AP 6c gebaut, live seit
25.12.2026; PLAN „Welle „Hören 2““):
Klänge nacheinander **vor** der Antwort (`q.hearChords`, `q.steps[i].hearChords`, gelesen nur über `hearChordsOf`;
Abspielknöpfe mit `data-chords`, Engine „Klänge nacheinander vor der Antwort“); Rechenkern `packs/klang-kern.js`
(Vorräte, `KLANG_MIT_VZ` = Stufen 5–8, `klangKey`, Zeilen mit Ringen, `alleStatKeys`); Hilfen `packs/klang-hilfen.js`;
Vorführungen 3, 5, 7 und sechs Lerntafeln `packs/klang-demo.js` (`data-kl-board`); Paket `packs/klang.js` (id `klang`,
„Hören 2“, 8 Hörstufen) als neuntes Paket in `PACKS` nach „Hören“, Reiter „Hören 2“, Jahrgang (5: 0, 6: 4, ab 7: 8,
`NEU_SEIT_W14` mit `klang`), dritter Satz in `#tVzNote`; Prüfskripte (`ueberlauf.mjs`, `pruefung.mjs` Szene „hoeren2“,
`vorschlag.mjs`, `screenshots.mjs`, Hörprobe-Zähler `folgen` in `spiel.mjs`) und Cache `notenheld-v0.2.0-29` (AP 6a).
Kein neues Spielstand-Feld, `SICHERUNG_FORMAT` bleibt 3, keine Umstellung alter Stände; 90 Stufen, 45 im Kasten.
Einzelheiten in den Abschnitten unten.

**Welle „Liedanfänge“ in Kürze** (Zweig `welle-liedanfaenge` ab `main` 684f0bf, AP 1 bis 5 gebaut; PLAN „Welle
„Liedanfänge““): keine neue Stufe, kein neues Paket, Engine unverändert. Neue Module `src/lieder.js` (24 Plätze
`PLAETZE`, Datenzeilen `ALLE_LIEDER` aus der Recherche-Liste, gezeigt `LIEDER` ohne `ZURUECKGESTELLT`; Spielstand-Feld
`lieder` mit `eigeneOf` – einzige Lesefunktion – und `fuegeHinzu`/`entferne` – einzige Schreibwege) und
`src/packs/hoeren-lieder.js` (Lerntafel „Liedanfänge als Merkhilfe“ als vierte Tafel des Reiters „Hören“, Block
„Merkhilfe: Liedanfänge“ in den Hilfen von „Hören“ 5 und 7 über `helpTable`, `LIED_STUFEN`, `aktion`, `tafelKontext`,
`eigeneAn`); Verdrahtung `views/learn.js` (`wireLieder`), Rückfrage `views/stats.js` (`resetFrage`). Neues Feld `lieder`
(fehlt bei der Voreinstellung, nicht in `fresh()`; bleibt bei `reset`), `STAND_FELDER` + `lieder`, `FELD_OK.lieder`,
**`SICHERUNG_FORMAT` 4**; keine Umstellung alter Stände. mebis-Lernpaket vorsichtig: **`scorm.LIEDER_IN_MEBIS` false**
(`fuerMebis` nimmt `lieder` vor jedem Schreiben nach mebis heraus; die Tafel bietet dort kein Feld an) – Frage an
Sandra. Quellen `docs/LIEDANFAENGE.md`. Prüfskripte (`ueberlauf.mjs` `liederStates`, `pruefung.mjs` Szene „lieder“,
`liederProbe`/`LIEDER_VIEW`/`liederDiff` in `spiel.mjs`) und Cache `notenheld-v0.2.0-30` (AP 5). 90 Stufen, 45 im
Kasten bleiben. Einzelheiten in den Abschnitten unten.

## Verzeichnisse

```
index.html              Shell: Kopfzeile (seit Welle 15 B mit „← Start“ #backBtn statt des Logos in Üben/Lernen), <main>, Tab-Leiste, lädt src/app.js als Modul
manifest.webmanifest    PWA-Manifest (ab Paket B)
sw.js                   Service Worker (Offline-Cache, ab Paket B)
icons/                  App-Icons (PNG, ab Paket B)
fonts/                  selbst gehostete Schriften (woff2) + Lizenzen (ab Paket B)
css/style.css           alle Styles, Farb- und Schrift-Tokens auf :root
src/
  music.js              Notenmodell, reine Funktionen (keine DOM-Zugriffe)
  staff.js              SVG-Zeichner für Notenzeile, Noten, Pausen, Vorzeichen, Klaviatur (liefert Strings)
  audio.js              Töne per Web Audio; seit Welle 14 auch Planung auf der Uhr des AudioContext (schedule), Klick,
                        Entsperren aus einem Klick (unlock)
  store.js              Fortschritt: Zustand, Freischaltung, Serie, Persistenz; seit Welle 15 F useStorage(adapter)
                        (eigener Speicher statt localStorage, im mebis-Modus)
  sicherung.js          Sicherungsdatei (seit Welle 15 D): Datei schreiben/lesen, Laden mit Jahrgang des Geräts,
                        Home-Tipp iPhone/iPad, Teilen/Download, dauerhaften Speicher anfragen
  zip.js                ZIP-Archiv „stored“ (ohne Kompression, UTF-8-Namen, kein ZIP64): crc32, dosZeit, zipStored
                        (rein, seit Welle 15 F)
  scorm.js              mebis-Lernpaket: SCORM-2004-Schnittstelle (API_1484_11) finden, Stand aus cmi.suspend_data
                        lesen und schreiben (Sicherungsformat, groß gepackt als „z1:“), Speicher-Adapter (seit Welle 15 F)
  mebis-paket.js        mebis-Lernpaket bauen: imsmanifest.xml, index.html mit Marke und Jahrgang, Dateiliste,
                        Dateiname (rein bis auf baueMebisPaket mit übergebenem fetch; seit Welle 15 F)
  adapt.js              adaptive Auswahl: Zustand je Note (neu, unsicher, langsam, sicher), Gewichte (seit Paket G)
  engine.js             generischer Rundenablauf (10 Aufgaben, Feedback, Sterne, XP; seit Welle 11 auch gemischte Runden)
  repeat.js             Wiederholung über Tage (Karteikasten), Voraussetzungen, „Grundlagen wiederholen“, Fehlermuster
                        (rein, seit Welle 11); seit Welle 15 C „Wiederholen nach Stoff“ (stoffOf, setStoff, stoffPlan, …)
  klasse.js             Jahrgang über den Lehrkraft-Link: Tabelle „dran“, Link lesen und bauen, Abschnitte der Startseite
                        (rein, seit Welle 11)
  qr.js                 QR-Code im Gerät erzeugen (eigener Encoder, ohne Abhängigkeit, ohne Netz; rein, seit Welle 11)
  sprueche.js           Merksprüche: Vorschläge, eigener Spruch, Prüfung der Anfangsbuchstaben (rein, seit Welle 10)
  lieder.js             Liedanfänge als Merkhilfe: 24 Plätze (Intervall und Richtung), 36 Datenzeilen aus der Recherche-Liste
                        (ALLE_LIEDER; gezeigt LIEDER: 34, seit AP 4 ohne ZURUECKGESTELLT),
                        Versetzen auf einen Anfangston (rein, seit Welle „Liedanfänge“ AP 1; Quellen: docs/LIEDANFAENGE.md)
  demo.js               Baukasten: Vorführung (Bilder mit Zurück/Abspielen/Weiter ›, Schritt-Marken, Ergebniskarte)
  grid.js               Baukasten: Kästchentabelle („gehirngerechte“ Übersicht, eine Zeile je Eintrag)
  chord.js              Notensatz eines Akkords als Säule ganzer Noten (auch Vierklänge), Akkordsymbol über der Zeile
                        (rein, seit Welle 13; vorher Teil von packs/akkorde.js); seit Welle Kadenz (AP 1) auch die
                        Notenzeile mit mehreren Akkorden und Taktstrichen (chordRowSvg)
  packs/index.js        Registry aller Themenpakete (PACKS; ihre Reihenfolge gilt für Startseite, Lernen, Statistik:
                        Noten lesen, Notenwerte, Ganz- und Halbtonschritte, Intervalle, Tonleitern, Dreiklänge,
                        Kadenz und Akkordsymbole, Hören; Intervalle vor Tonleitern seit Welle 11, Hören als sechstes
                        Paket seit Welle 14, Ganz- und Halbtonschritte als drittes von sieben Paketen seit Welle 16,
                        Kadenz als siebtes von acht Paketen zwischen Dreiklänge und Hören seit Welle Kadenz AP 6,
                        Hören 2 als neuntes Paket nach Hören seit Welle „Hören 2“ AP 5a)
  packs/noten.js        Paket „Noten lesen“ (seit Welle 12: 15 Stufen, erst mit Hilfen, dann ohne; Vorzeichen in beiden
                        Schlüsseln; Aufgaben, Rückmeldungen, Hinweise)
  packs/noten-lage.js   Rechenkern „Noten lesen“: Lage, Bezugston, Stammton, Namen und Lage als Text (rein, seit Welle 12)
  packs/noten-hilfen.js Hilfen „Noten lesen“: Merkleiste, Namensleiste, Vorzeichen-Regel (rein, seit Welle 12)
  packs/noten-demo.js   Vorführungen und Lerntafeln „Noten lesen“ (Bilder rein; seit Welle 12)
  packs/notenwerte.js   Paket „Notenwerte und Pausen“
  packs/schritte.js     Paket „Ganz- und Halbtonschritte“ (seit Welle 16, Kurzname „Tonschritte“: 3 Stufen = bis
                        Welle 15 Tonleitern 1–3, wörtlich gleich; dünn: Aufgaben, Hilfen, Vorführung und Tafel
                        „Bauplan Dur“ aus packs/tonleitern.js)
  packs/intervalle.js   Paket „Intervalle“ (10 Stufen, neu seit Welle 7: erst mit Hilfen, dann ohne)
  packs/tonleitern.js   Paket „Tonleitern“ (seit Welle 16: 10 Stufen = bis Welle 15 Stufen 4–13; seit Welle 8 erst mit
                        Hilfen, dann ohne; Dur bis 4 Vorzeichen, Tonart aus den Vorzeichen und parallele Molltonart bis
                        7; drei Vorführungen; exportiert die Teile für packs/schritte.js)
  packs/dreiklang.js    Paket „Dreiklänge“ (seit Welle 13: 16 Stufen bis zum Dominantseptakkord, erst mit Hilfen, dann
                        ohne; ersetzt „Dreiklänge und Quintenzirkel“, packs/akkorde.js entfällt)
  packs/dreiklang-kern.js   Rechenkern „Dreiklänge“: Vorräte je Tonarten-Auswahl, Terzen, Schichtung, Stellung,
                        Dominantseptakkord, Akkordsymbol, statKeys (rein, seit Welle 13)
  packs/dreiklang-hilfen.js Hilfen „Dreiklänge“: Terzen, Typen, Stellungen, Terzenreihe, Stufen, Akkordsymbole (rein)
  packs/dreiklang-demo.js   Vorführungen und Lerntafeln „Dreiklänge“ (Bilder rein; seit Welle 13)
  packs/kadenz.js       Paket „Kadenz und Akkordsymbole“ (seit Welle Kadenz AP 5: 8 Stufen, erst mit Hilfen, dann
                        ohne; Akkordsymbol Dur/Moll, Terz zum Symbol, Haupt- und Nebenstufen, Kadenz I – IV – V – I;
                        in PACKS seit AP 6)
  packs/kadenz-kern.js  Rechenkern „Kadenz und Akkordsymbole“: Akkordsymbol (C, Am), Vorräte je Tonarten-Auswahl,
                        Kadenz I – IV – V – I, Knöpfe, statKeys, Marken (rein, seit Welle Kadenz AP 2)
  packs/kadenz-hilfen.js Hilfen „Kadenz“: HILFEN je Stufe 1, 3, 5, 7, Symbol-Regel, Kadenz-Schema, Marken der
                        Hilfe-Klaviatur (rein, seit Welle Kadenz AP 4)
  packs/kadenz-demo.js  Vorführungen 1, 3, 5, 7 und Lerntafeln „Kadenz“ (Bilder rein, seit Welle Kadenz AP 4)
  packs/hoeren.js       Paket „Hören“ (seit Welle 14: 10 Stufen, erst hören, dann antworten; Ganz-/Halbtonschritt,
                        Rhythmus, Intervalle bis zur Quinte, groß/klein/rein, Dur oder Moll; erst mit Hilfen, dann ohne)
  packs/hoeren-kern.js  Rechenkern „Hören“: Vorräte, Intervalle (IV), Takte und Ablenker, Klang (hearOf/playOf),
                        Notenbilder, statKeys (rein, seit Welle 14)
  packs/hoeren-hilfen.js    Hilfen „Hören“: Hörbeispiele (Knöpfe mit data-play), Tabellen (rein, seit Welle 14)
  packs/hoeren-demo.js  Vorführungen und Lerntafeln „Hören“ (Bilder rein; seit Welle 14)
  packs/hoeren-lieder.js    Lerntafel „Liedanfänge als Merkhilfe“ und Block „Merkhilfe: Liedanfänge“ der Hilfen
                        von „Hören“ 5 und 7, Ablauf Hinzufügen/Entfernen (rein, seit Welle „Liedanfänge“ AP 3)
  packs/klang-kern.js   Rechenkern „Hören 2“: Vorräte (1–4 = Hören 5–8, Auflösung des Dominantseptakkords, Folgen aus
                        I, IV, V), Klang (hearOf/playOf), klangKey, Zeilen mit Ringen, statKeys (rein, seit Welle
                        „Hören 2“ AP 2)
  packs/klang-hilfen.js Hilfen „Hören 2“: Hörbeispiele der Stufen 1, 3, 5, 7 (Tabellen mit „▶“ zusammen und nacheinander,
                        Knöpfe mit data-chords über akkordBtn), Beispiel-Tonart, Überschriften und Texte (rein, seit
                        Welle „Hören 2“ AP 3a)
  packs/klang-demo.js   Vorführungen „Hören 2“ (Stufen 3, 5, 7) und sechs Lerntafeln (data-kl-board; Bilder rein, seit
                        Welle „Hören 2“ AP 3b)
  packs/klang.js        Paket „Hören 2“ (id klang; 8 Hörstufen: Intervalle im Zusammenklang, Dominantseptakkord –
                        Leitton und Septime, Kadenz hören; erst mit Hilfen, dann ohne; seit Welle „Hören 2“ AP 4;
                        in PACKS nach „Hören“ seit AP 5a, Reiter „Hören 2“)
  views/home.js         Startseite: Karte „Heute“ (seit Welle 11), Pakete und Stufen, mit Jahrgang in drei Abschnitten (seit Welle 15 B je Paket aufklappbar: offen nur das Paket der Stufe von „Weiter üben“, Kopf mit „n von m geschafft“ und „↻ wieder dran“)
  views/practice.js     Üben (nutzt engine.js): Startkarte, Runde, Ergebniskarte; Runden „Wiederholen“ und
                        „Grundlagen wiederholen“; seit Welle 15 C Auswahlkarte und Runde „Wiederholen nach Stoff“
  views/learn.js        Lernen: Reiter je Inhalt (seit Welle 11), Notenzeile zum Antippen, Lerntafeln der Pakete
  views/blitz.js        Blitz (60 Sekunden)
  views/stats.js        Statistik (mit Notenkarte seit Paket G; Fächer des Karteikastens, Jahrgang seit Welle 11;
                        Zurücksetzen, Textlink „Für Lehrkräfte“)
  views/sichern.js      Reiter „Sichern“ (seit Welle 15 G): Karte „Fortschritt sichern“ (Welle 15 D; bis 15 G in der
                        Statistik) mit Speichern, Laden, Home-Tipp, Bitte um dauerhaften Speicher, mebis-Texten
  views/lehrkraft.js    Seite „Für Lehrkräfte“ (#lehrkraft): Link und QR-Code für die Klasse (seit Welle 11); seit
                        Welle 15 F Karte „In mebis als Lernpaket“ mit Download des Pakets
  app.js                Navigation und Verdrahtung, Adress-Angaben #lehrkraft und #klasse=…; seit Welle 15 F der
                        mebis-Modus (Top-Level-await auf scorm.start, Leiste #mebisBar)
test/                   node --test; eine Datei je Modul, z. B. test/music.test.js (test/qrleser.js: Leser nur für Tests)
docs/                   Konzept, Architektur, Plan; docs/screens/ Bildschirmfotos und Prüfskripte (Playwright)
```

## Notenmodell (`src/music.js`)

Eine Note ist ein einfaches Objekt `{ letter, octave, acc }`:

- `letter` ist einer von `C D E F G A H` (deutsche Namen, H statt B)
- `octave` ist die wissenschaftliche Oktave (c' = C4, c = C3, C = C2)
- `acc` ist `-1`, `0` oder `1` (♭, ohne, ♯)

Exporte (alle rein, ohne Seiteneffekte):

| Funktion            | Bedeutung                                                                 |
| ------------------- | ------------------------------------------------------------------------- |
| `N(letter, octave, acc = 0)` | Note anlegen                                                     |
| `LETTERS`, `SEMI`   | Buchstaben in Reihenfolge; Halbtonabstand zu C                            |
| `dia(n)`            | diatonische Nummer (octave * 7 + Index des Buchstabens)                   |
| `fromDia(d, acc)`   | Umkehrung von `dia`                                                       |
| `staffPos(n, clef)` | Position in halben Linienabständen über der untersten Linie (`"treble"` oder `"bass"`); E4 ist 0 im Violinschlüssel, G2 ist 0 im Bassschlüssel |
| `midi(n)`, `freq(n)`| MIDI-Nummer und Frequenz (a' = 440 Hz)                                    |
| `pc(semi)`          | Tonklasse 0 bis 11                                                        |
| `gName(n)`          | deutscher Name ohne Oktave: C, Fis, Es, B, H …                            |
| `helm(n)`           | Helmholtz-Schreibweise: C, c, c', c'' …                                   |
| `range(from, to)`   | alle Stammtöne zwischen zwei Noten (inklusive)                            |
| `same(a, b)`        | Gleichheit                                                                |
| `transpose(n, steps, acc)` | Stammton um diatonische Schritte verschieben                       |

Erweiterung aus Paket E (Dreiklänge und Quintenzirkel), ebenfalls rein:
`semis(a, b)` (Halbtonabstand), `spell(n, steps, semi)` (Ton über Buchstabenschritte
und Halbtöne, `null` bei Doppelvorzeichen), `TRIAD_TYPES` (`dur` 4+3, `moll` 3+4,
`vermindert` 3+3, `uebermaessig` 4+4), `triad(root, type)` (Grundstellung als
gestapelte Terzen), `triadQuality(lower, upper)`, `triadRoot(notes)`,
`triadTypeOf(notes)`, `invert(notes, k)` und `inversionOf(notes)` (0
Grundstellung, 1 Sextakkord, 2 Quartsextakkord; `INVERSIONS`), `fifthUp`,
`fifthDown`, `majorTonic(sig)`, `MAJOR_KEYS` (15 Dur-Tonarten von Ces bis Cis),
`relativeMinorOf(tonic)`, `triadName(root, type)` („C-Dur“, „a-Moll“, „h
vermindert“), `majorScale(tonic)`, `degreeTriad(tonic, deg)`, `ROMAN`.

Erweiterung aus Paket C (Notenwerte und Pausen): `VALUES` (`[1, 2, 4, 8, 16]`),
`beats(value, dotted)` (Dauer in Schlägen, 1 Schlag = 1 Viertelnote, Punkt verlängert um die
Hälfte), `beatsText(b)` („1½“, „¾“), `beatsLabel(b)` („1 Schlag“, „2 Schläge“),
`valueName(value, rest, dotted)` („punktierte halbe Note“, „Achtelpause“).

Erweiterung aus Paket D (Intervalle und Tonarten): `INTERVAL_NAMES`,
`isPerfectNumber(num)`, `intervalNumber(a, b)`, `intervalSemitones(a, b)`,
`semitonesFor(num, quality)`, `intervalQuality(a, b)`, `intervalLabel(num,
quality)` („große Terz“), `intervalName(a, b)`; Tonarten aus der Vorzeichnung
(`fifths`: Anzahl ♯ positiv, ♭ negativ): `majorKeyFromKeySig(fifths)`,
`relativeMinor(fifths)`, `majorName(fifths)` („Fis-Dur“), `minorName(fifths)`
(„fis-Moll“).

Erweiterung aus Paket F2 (Namensraster): `NAME_ACCS` (`[0, 1, -1]`, Reihenfolge
der Reihen im Raster), `parseNoteName(str)` (deutscher Name → `{ letter, acc }`
oder `null`; groß oder klein, Leerzeichen am Rand egal; gültig sind genau die
21 Namen, die `gName` für die Stammtöne ohne, mit ♯ und mit ♭ liefert, also
„es“, „as“, „b“, nicht „hes“, „ass“ oder „eses“).

Erweiterung aus Paket „Intervalle 7–12“: `lowerNote(high, num, quality)` (untere Note
`num − 1` Buchstaben tiefer mit der Halbtonzahl aus `semitonesFor`; `null` bei Doppelvorzeichen oder
unbekannter Kombination), Gegenstück zu `upperNote` im Paket.

**Bekannte Dopplungen.** Die Pakete D und E entstanden parallel und haben je
eigene Hilfsfunktionen für dasselbe angelegt. Beide Fassungen sind getestet und
in Gebrauch; sie werden bewusst nicht zusammengelegt (Risiko ohne Nutzen für
v0.2.0). Neue Pakete sollen die jeweils erste Fassung nutzen:

| Paket D | Paket E | gleiche Bedeutung |
| ------- | ------- | ----------------- |
| `intervalSemitones(a, b)` | `semis(a, b)` | Halbtonabstand von a nach b |
| `majorKeyFromKeySig(fifths)`, `majorName(fifths)` | `majorTonic(sig)`, `MAJOR_KEYS` | Dur-Tonart aus der Vorzeichnung |
| `relativeMinor(fifths)` | `relativeMinorOf(tonic)` | parallele Molltonart (aus der Vorzeichnung bzw. aus dem Dur-Grundton) |

Pakete dürfen dieses Modul erweitern (neue Funktionen anhängen), aber keine
bestehende Signatur ändern.

## Notenzeile (`src/staff.js`)

Alle Funktionen liefern SVG-Markup als String. Konstanten: Linienabstand
`S = 12`, oberste Linie `TOP = 34`, unterste Linie `BOTTOM = 82`, Breite 320 (Standard, siehe `opts.width`),
Höhe `H = 122`. Eine halbe Stufe sind 6 Einheiten.

| Funktion | Bedeutung |
| -------- | --------- |
| `staffSvg(clef, inner, opts)` | komplette Zeile mit Schlüssel; `inner` wird eingesetzt. Das dritte Argument ist entweder ein String (zusätzliche Klasse am `<svg>`, wie in der ersten Fassung) oder ein Objekt `{ cls, height, keySig, width }`: `height` darf die Höhe erhöhen, `width` ändert die Breite (Standard 320, Ausgabe dann unverändert; die Linien enden 18 vor dem rechten Rand, nur `scaleSvg` nutzt 368), `keySig` (Anzahl ♯ als positive, ♭ als negative Zahl, höchstens 7) zeichnet Vorzeichen hinter dem Schlüssel |
| `noteSvg(n, clef, x, cls, opts)` | Note mit Hals, Hilfslinien und Vorzeichen; `cls` ist `""`, `"ok"`, `"bad"`, `"warn"` (langsam, Notenkarte, Token `--gold`), `"new"` (neu, Notenkarte, Token `--muted`) oder `"ghost"` (Lernen, Token `--accent`); `opts.value` ist `1`, `2`, `4`, `8`, `16` (ganze bis sechzehntel, Standard 4), `opts.stemless` lässt den Hals weg, `opts.flagless` (Balken) lässt das Fähnchen weg, der Hals endet dann im Balken (`beamStemEnd`); `opts.natural` (seit Welle 10) zeichnet vor einer Note ohne Vorzeichen ein Auflösungszeichen ♮ (Klasse `acc nat`, mitgefärbt wie ♯/♭) |
| `beamSvg(xs, cy, up, levels, cls)` | waagrechte Balken einer Gruppe (Kopfmitten `xs` auf gleicher Höhe `cy`): erster Balken über alle Hälse, `levels` = `[[i, j], …]` Bereiche des zweiten Balkens (Sechzehntel); `<g class="beam-group">` mit `<rect class="beam">` |
| `noteheadSvg(x, y, value)` | nur der Notenkopf mit Mitte (x, y), so wie ihn `noteSvg` zeichnet (ohne Hals, Hilfslinien, Vorzeichen); `value` 4, 8, 16 schwarz, 2 und 1 hohl, Standard 4. Nutzt die Ansicht „Lernen“ für „Alle Namen zeigen“ |
| `restSvg(value, x)` | Pause (1, 2, 4, 8, 16); ganze und halbe als `<rect class="rest">`, die übrigen als Glyphe (`<text class="rest">`) |
| `glyphSvg(char, x, y, size)` | ein Zeichen aus der Musikschrift |
| `keySigSvg(clef, count)` | nur die Vorzeichen (wird von `staffSvg` genutzt); Kreuze in der Reihenfolge Fis Cis Gis Dis Ais Eis His, Be in der Reihenfolge B Es As Des Ges Ces Fes |
| `keySigPos(clef, count, step, x0)` | seit Welle 8: Lage der Vorzeichen einer Vorzeichnung `[{ x, y, line, sharp }]` (x links, y Grundlinie, line Linie bzw. Zwischenraum); `step` (Standard 12) und `x0` nur für die Vorführung „So findest du die Tonart“ (Abstand 22 zum Mitzählen); `keySigSvg` nutzt sie mit den Standardwerten, Ausgabe unverändert |
| `pianoSvg(opts)` | ohne Parameter wie bisher: eine Oktave Klaviatur (8 weiße, 5 schwarze Tasten, 13 `rect`), anklickbar; Tasten tragen `data-semi` (Halbtonzahl ab C, das obere C wieder 0). Seit Welle 7 mit `opts = { from, octaves, marks, interactive }`: `from` MIDI-Nummer des untersten C, `octaves` Anzahl Oktaven (weiße Tasten bis zum C darüber, bei 2: 15 weiße, 10 schwarze), `marks` MIDI-Nummern markierter Tasten (Klasse `mark`), `interactive: false` nur zum Anschauen (`<svg class="keys-static">`, kein `data-semi`, kleinere Tasten, größere Schrift); mit `from` trägt jede Taste `data-midi`. Seit der Vorführung `counts` (siehe Baukasten), seit Welle 10 `start` (Starttaste „Start“/„0“, B6) und `fit: [tiefste, höchste MIDI-Nummer]` (B13): nur der nötige Ausschnitt, je eine weiße Taste Rand, mindestens `FIT_MIN` = 8 weiße Tasten (`fitRange`, `whiteIndex`); `keys-wide` („0“ statt „Start“ bis 380 px) erst ab mehr als `WIDE_KEYS` = 10 weißen Tasten |

Weitere Exporte: die Maße `S`, `TOP`, `BOTTOM`, `W`, `H`, `X0`, `X1`, die
Glyphen-Tabelle `GLYPHS` (`treble`, `bass`, `notes[1…16]`, `rests[1…16]`; seit 10.12.2026 ohne `flags`),
die Fähnchen `FLAG_OUTLINES`, `FLAG_BOX` und `flagSvg(value, fx, y2, up)`, die Kopfmaße `HEAD`, `ACC_SIZE`, `ACC_DY` (mit `natural`),
`NAT_SIZE`, `KEYSIG_DY`, die Balkenmaße `BEAM` mit `stemX` und `beamStemEnd`, `WHITE`, `BLACK` (Tasten der
Klaviatur), `START_LABEL`/`START_SHORT`, `FIT_MIN`, `WIDE_KEYS`, `whiteIndex`, `fitRange`.
Beim Auswerten färbt die Engine die ganze Zeile: sie setzt `ok` oder `bad` als
Klasse auf das `<svg>`; `css/style.css` färbt dann `.notehead`, `.acc`,
`.flag` (Füllung) und `.stem` (Strich).

**Notensatz.** Größe und Lage aller Zeichen sind gegen Verovio 6.4.1 mit der
SMuFL-Schrift Bravura gemessen (Leipzig zur Kontrolle), bei 12 px pro
Linienabstand; Messbericht vom 06.11.2026. Die Werte stehen mit Quelle als
Kommentar in `staff.js`. Angaben in Linienabständen (LA):

- Violinschlüssel: Glyphe aus „Noto Music“, Schriftgröße `4.2 * S`, die
  Grundlinie liegt auf der untersten Linie (`y = BOTTOM`); die Schnecke
  umschließt die G-Linie.
- Bassschlüssel: Umriss der Glyphe fClef (U+E062) aus Bravura 1.482 als
  `<path class="clef">` (`BASS_CLEF_PATH`, SIL OFL 1.1, Lizenz in
  `fonts/OFL-Bravura.txt`). Nach SMuFL ist 1 em = 1000 Einheiten = 4 LA,
  daher `scale(S/250, −S/250)`; der Ursprung (`BASS_CLEF`) liegt bei x = 26
  auf der F-Linie (`TOP + S`). Damit sitzt der Kopf auf der F-Linie, die
  Punkte stehen mittig in den Zwischenräumen darüber und darunter, der Bogen
  endet 2,54 LA unter der F-Linie, knapp über der untersten Linie (im Browser
  gemessen: Kopf +0,01, Punkte −0,51/+0,49, Oberkante −1,04, Ende +2,54 LA).
  Die Noto-Glyphe U+1D122 vorher hatte den Kopf 0,18 LA über der F-Linie und
  endete schon 2,25 LA darunter. Die Vorzeichnung im Bassschlüssel beginnt
  bei x = 67,5: Abstand zu den Punkten 0,9 LA, wie beim Violinschlüssel.
- Schwarzer Notenkopf: Ellipse `HEAD` (rx 7,7, ry 5,25, um −31° gedreht),
  1,18 × 1,00 LA wie Bravura. Halbe und ganze Note sind gefüllte Pfade mit
  Loch (`fill-rule: evenodd`), Form nach Bravura (ganze Note 1,7 LA breit).
- Hals: Strichstärke 1,8, Außenkante bündig mit dem Kopf (Halsmitte ±6,2
  neben der Kopfmitte), Länge 3,5 LA ab Kopfmitte; Noten außerhalb der Zeile
  reichen bis zur Mittellinie, mit Fähnchen einen halben LA weiter. Hals
  nach oben unterhalb der Mittellinie, ab der Mittellinie nach unten.
- Fähnchen (seit der Korrektur iPhone, 10.12.2026): Umrisse aus Bravura 1.482 als `<path class="flag">`
  (`FLAG_OUTLINES`: flag8thUp/flag8thDown/flag16thUp/flag16thDown, U+E240–U+E243, mit fontTools ausgelesen wie der
  Bassschlüssel), immer rechts vom Hals, links bündig mit der linken Halskante, oben (Hals nach oben) bzw. unten
  (Hals nach unten) am Halsende. Größe wie die bisherige Glyphe aus Noto Music (`FLAG_BOX`: Achtel 13,15 × 36,
  Sechzehntel 13,73 × 39,26). Vorher waren es die Zeichen U+1D16E/U+1D16F, kombinierende Zeichen (Kategorie Mc), die
  Safari/WebKit ohne Grundzeichen nicht zeichnet (auf dem iPhone fehlte das Fähnchen). `test/glyphen.test.js` prüft,
  dass kein gezeichnetes SVG und kein Text der App ein kombinierendes Zeichen enthält; `docs/screens/motoren-glyphen.mjs`
  vergleicht die Fähnchen in Chromium, WebKit und Firefox.
- Vorzeichen (vor Noten und als Vorzeichnung) mit `ACC_SIZE` = 44px:
  ♯ 2,8 LA, ♭ 2,45 LA hoch. Die Grundlinie liegt `ACC_DY`/`KEYSIG_DY`
  (♯ 6, ♭ 5,5) unter der Linie bzw. dem Zwischenraum. Vor der Note bleibt
  0,25 LA Abstand zum Kopf, bei jedem Notenwert: vor der breiteren ganzen
  Note rückt das Vorzeichen um 3,15 weiter nach links. Hat die Note eine
  Hilfslinie (durch den Kopf oder direkt daneben), rückt es um weitere 1,9:
  Abstand zum Kopf 0,38–0,41 LA, die Hilfslinie bleibt frei (wie Verovio).
- Auflösungszeichen ♮ (Welle 10, A3; `noteSvg(…, { natural: true })`): U+266E aus Noto Music (im Browser
  geprüft, dass die eigene Schrift greift: `unicode-range` U+2669-266F). Gemessen gegen Verovio 6.4.1/Bravura
  (Leipzig zur Kontrolle) an d', e', h', c'', e'', c' als ganze, halbe und Viertelnote: accidentalNatural 2,70 LA
  hoch (Leipzig 2,81), 1,36 LA über und 1,34 LA unter der Linie, 0,245 LA vor dem Kopf (mit Hilfslinie 0,39).
  Glyphe (fontTools) x 50…226, y −221…486 je 1000 em. Daraus `NAT_SIZE` = 46px (2,71 LA; bei 44px nur 2,59),
  `ACC_DY.natural` = 6, `ACC_X.natural` = −20,5 (Abstand zum Kopf 0,247 LA); vor der ganzen Note und bei
  Hilfslinien rückt es wie ♯/♭ weiter nach links. CSS `.acc.nat { font-size: 46px }`. Genutzt nur in
  „Intervalle“ (`needsNatural`, siehe unten).
- Hilfslinien ragen über den Kopf hinaus: bei schwarzen und halben Köpfen
  11 Einheiten zu jeder Seite (1,83 LA lang), bei der ganzen Note 13,4
  (2,23 LA, wie Verovio/Bravura 2,22). Die Vorzeichnung im Bassschlüssel ist dasselbe
  Muster einen Zwischenraum tiefer; das Fes liegt unter der Zeile (von
  Verovio bestätigt).
- Pausen: Viertel, Achtel, Sechzehntel als Glyphen mit Schriftgröße 48
  (vier LA), Glyphenmitte 2,0 / 2,13 / 2,625 LA unter der obersten Linie.
  Ganze und halbe Pause sind Rechtecke (14 × 6,5): die ganze hängt an der
  vierten Linie von unten (= zweite Linie von oben, Oberkante `TOP + S`), die halbe sitzt auf der
  Mittellinie (Unterkante `TOP + 2S`); so steht es seit Welle 10 auch in den Texten (`REST_SHAPE` „Rechteck“).
- Balken (Welle 10, Schritt 5; `BEAM` in `staff.js`): gemessen an Verovio 6.4.1
  mit Bravura (Leipzig identisch) an h' mit Hals nach unten in „8 8“, „16 16 8“
  und „8 16 16“. Balkendicke 0,50 LA (`BEAM.thick` = 6), Abstand der beiden
  Balken 0,25 LA (`BEAM.gap` = 3) – das sind die SMuFL-engravingDefaults
  beamThickness/beamSpacing von Bravura, die Verovio umsetzt. Der Balken liegt
  waagrecht, seine Außenkante bei Verovio 3,25 LA unter der Kopfmitte, 0,08 LA
  vor dem Halsende einer einzelnen Viertel/Achtel (3,33). Weil unsere Hälse
  3,5 LA lang sind (siehe Hals), liegt die Außenkante 1 Einheit vor unserem
  Halsende (`BEAM.outer` = 41 = 3,42 LA); so stehen gebalkte und einzelne Hälse
  zueinander wie bei Verovio. Mit zwei Balken wird der Hals nicht länger: der
  erste Balken bleibt außen, der zweite liegt innen. Die Hälse enden 0,10 LA
  vor der Außenkante, also im Balken (`BEAM.stemIn`). Der Balken reicht von
  der Außenkante des ersten bis zur Außenkante des letzten Halses; der zweite
  Balken endet am Gruppenende an der Halskante, innen in der Halsmitte.
  Farbe: `.beam` wie der Notenkopf (Fläche), `svg.ok`/`svg.bad`, `.nw-s1`/`.nw-s2`.
  Ist in der Vorführung nur eine Note der Gruppe gefärbt (gezählte Note violett, eingesetzte Antwort grün),
  bleibt der Balken in der Tintenfarbe: Er gehört der ganzen Gruppe, ein gefärbter Balken würde auch die
  Nachbarn als gezählt bzw. als Antwort ausweisen (Prüfung Schritt 5).
- Abstand vor der Lücke (`layoutBar`, `GAP_FLAG_ADVANCE` = 23): Eine Sechzehntel direkt vor der Lücke steht in
  der Aufgabe mit Fähnchen (1,15 LA breit); mit c · Dauer^0,6 berührte es den Kasten der Lücke. Sie bekommt
  deshalb mindestens 23 Einheiten (0,35 LA frei), die übrigen Zeichen teilen sich den Rest wie bisher. Betrifft
  „16 ? 8“, „16 16 ?“ und „8 16 ?“; Aufgabe und Auflösung haben dieselben Abstände.

**Tonleitern.** `src/packs/tonleitern.js` setzt acht Noten in eine Zeile mit
`scaleSvg(notes, clef, opts)`: schwarze Köpfe ohne Hals (`noteSvg(…, { stemless: true })`),
`staffSvg` mit `width: 368`, Noten bei x = 84 + 36·i (bei 320 Einheiten stießen in Bass-D-Dur
h–cis' und Bass-E-Dur E–Fis die Vorzeichen an den Kopf davor). Mit `keySig` (Vorzeichnung, Stufe 6
nach der Antwort) beginnen die Noten bei x = 126 im Abstand 30 und stehen ohne eigene Vorzeichen.
Optionen: `mark: [i, i + 1]` bzw. `marks` (Nachbarnoten in `--accent`, Klasse `mark`, dazu eine
eckige Klammer `.bracket` darunter, damit es nicht nur an der Farbe hängt), `gap: i` (gestrichelter
Kasten `.gap-box` mit „?“ auf Höhe der Mittellinie statt der Note), `cls: { i: "ok" }` (einzelne
Note färben), `keySig`, `svgCls`, `label: { i, text }` (Name in `--ok` unter Note i, Klasse
`note-label ok`, 18 Einheiten groß, immer unter dem tiefsten Punkt der Zeile (`lowestY`: unterste
Linie, Köpfe, ♯ reicht 1,4 LA unter die Kopfmitte); die Höhe des SVG wächst dann über 122). Die
Auflösungen der Stufen 4 bis 7 (seit Welle 8; vorher 3 bis 5) nutzen `cls` und `label` zusammen mit `q.keepRow`.
`opts.extra` (seit Welle 8) hängt zusätzliches SVG an (Zahlenkreise und Klammern der Vorführung). Im Browser gemessen (getBBox): kein Vorzeichen berührt den Kopf
davor oder den Schlüssel, in allen Tonleitern der Stufen 3 bis 6 und ihren Auflösungen.

**Akkorde (`src/chord.js`, seit Welle 13; vorher in `src/packs/akkorde.js`).** `chordSvg(notes, clef, x, opts)`
setzt einen Akkord als Säule ganzer Noten (Köpfe aus `noteSvg`), mit einer gemeinsamen Reihe Hilfslinien
(1,12 LA je Seite, wie Verovio bei ganzen Noten) und Vorzeichen in Spalten:
oberstes 0,25 LA vor dem Kopf, dann das unterste, das mittlere am weitesten links;
eng beieinander liegende Zeichen (Terz, Quarte) weichen ganz aus, ♭ im Abstand
Quarte bis Sexte rücken nur teilweise ein (`accClash`, Werte aus Verovio 6.4.1 /
Bravura, 06.11.2026). Ragt ein Vorzeichen in eine Hilfslinie des Akkords (♯ bis
zwei halbe Stufen darüber oder darunter, ♭ auf seiner Stufe und bis zwei halbe
Stufen darüber), rückt es wie in `staff.js` 1,9 (0,16 LA) weiter nach links
(`accTouchesLedger`). `opts.keySig` lässt Vorzeichen weg, die die Vorzeichnung
schon enthält (`keyAcc(letter, sig)`). Seit Welle 13, Schritt 6 auch Vierklänge: Köpfe im Sekundabstand stehen
nebeneinander wie bei Verovio – ein gedachter Hals (`stemUp(ps)`: nach oben, wenn der höchste Kopf nicht weiter von
der Mittellinie entfernt ist als der tiefste) entscheidet, ob der obere Ton der Sekunde rechts (Hals oben) oder der
untere links (Hals unten) steht (`headSides(ps)` → 0 / 1 / −1, Versatz `SECOND_SHIFT` = 19,29); Hilfslinien reichen
über alle Köpfe, die sie brauchen; Vorzeichen halten auch Abstand zu Köpfen weiter links (`placeAccidentals(accs,
ledgers, { heads, spans })`). Akkorde ohne Sekunde sehen aus wie vorher (Tests). `symbolSvg(text, x, chord)`: Akkordsymbol
(H7, B7, Fis7 …) über der Zeile, linksbündig mit dem Kopf an x (mit `chord = { notes, clef }` mindestens 1,5 rechts
von jedem Vorzeichen der Säule, das in sein Band reicht; `symbolXFor`) (Klasse `.dk-satz-symbol`, Grundlinie `SYMBOL_Y` =
13,5); die Höhe der Zeile (`viewBox` 122) bleibt, auch über einem Kopf auf der ersten Hilfslinie über der Zeile (Maße
und Quelle der Messung im Kommentar). `placeLow(letter, acc, clef)` legt den tiefsten Ton eines Akkords in die Lage
−2 bis 4 (Violinschlüssel c' bis h', Bassschlüssel E bis d). Maße aller Säulen der Stufen 11 bis 16 bei vz 7 gegen
Verovio 6.4.1/Bravura im Kommentar von `chord.js` und als Tabelle in `test/chord.test.js`.
**Mehrere Akkorde in einer Zeile (seit Welle Kadenz, AP 1; PLAN Welle Kadenz, Abschnitt 5).**
`chordRowSvg(chords, clef, opts)` setzt bis zu vier Akkorde als ganze Noten an den festen Säulen `KADENZ_X` =
[180, 236, 292, 348] (`KADENZ_STEP` 56), nach jedem Akkord ein dünner Taktstrich bei x + 28 (`barSvg(x)`, dieselben
Werte wie `notenwerte.barlineSvg`, 1,8 stark; ein Test gleicht beide ab), der letzte am Ende der Linien; keine
Taktangabe, kein Schlussstrich. `chords`: Einträge `{ notes, symbol? }` oder `null` (Lücke); `opts`: `{ keySig, gap:
"?" | "", bars }` (Voreinstellung `gap` „?“, `bars` true). Jeder Akkord über `chordSvg(notes, clef, x, { keySig })`,
jedes Symbol über `symbolSvg(symbol, x, { notes, clef, keySig })`; die Lücke bekommt `gap` als `<text
class="kd-luecke">` an `symbolX(x)` und `SYMBOL_Y` (Stil der Klasse: AP 4). Rückgabe: der Inhalt für `staffSvg(clef,
…, { keySig, width: KADENZ_W })` mit `KADENZ_W` = 394 (Höhe 122 wie jede Zeile). Feste Säulen für alle Tonarten, Platz
für sieben Vorzeichen. Auf `KADENZ_X`, `KADENZ_W` und `SYMBOL_Y` verlassen sich Vorführung 7 und Lerntafel 3 (AP 4).
Gemessen am 15.12.2026 in Chromium mit den Schriften der App (90 Zeilen bei vz 7, Tinte 4-fach, PLAN „Umgesetzt AP
1“): kleinster Abstand Vorzeichnung ↔ Kopf 17,77, Symbol ↔ Symbol 27,76, Symbol ↔ Taktstrich 21,69, Kopf ↔
Taktstrich 16,42, nichts außerhalb der viewBox; die Zahlen stehen in `test/chord.test.js` (`KADENZ_GEMESSEN`) und sind
dort an die Konstanten gebunden.
**Rechenkern „Kadenz“ (seit Welle Kadenz, AP 2; PLAN Welle Kadenz, Abschnitte 2, 3 und 6).** `packs/kadenz-kern.js`
(rein, alles aus `music.js` gerechnet; liest `tonarten`, `VZ_BEREICH`, `VZ_VOR` aus `dreiklang-kern.js` und `placeLow`
aus `chord.js`): `akkordSymbol(root, type)` = `gName(root)` + „m“ bei Moll (nur „dur“ und
„moll“, sonst wirft sie: C, Am, Fism, B, Bm, Esm); `KADENZ_MIT_VZ` = [1 … 8] (alle Stufen hängen von vz ab);
`KADENZ_STUFEN` = [1, 4, 5, 1]; `FORMEL_STRICH` = `"\u00a0–\u2060\u00a0"` und `KADENZ_FORMEL` (die römischen Zahlen
von `KADENZ_STUFEN` über `ROMAN`, verbunden mit `FORMEL_STRICH`: „I – IV – V – I“ als eine unteilbare Zeile; seit dem
Korrektur-AP nach der Prüfung AP 7b, B2). Vor jedem Strich ein geschütztes Leerzeichen, nach dem Strich der unsichtbare
Wortverbinder U+2060 und ein geschütztes Leerzeichen – `\u00a0–\u00a0` allein reicht nicht, weil der Browser nach
einem Strich auch vor einem geschützten Leerzeichen umbrechen darf (Unicode-Zeilenumbruch, Regel LB12a; bei 320 px in
Chromium und WebKit gesehen). Alle Texte des Pakets (Titel 7/8, Hinweis 7, Anzeige, Rückmeldung, Schritt 1, Hilfetext
und Schema 7, Vorführung 7, Lerntafel 3) nennen die Formel nur über `KADENZ_FORMEL`; die Anzeige (`keepTogether`,
`keepStufe`) lässt sie ganz (Rundum-Test in `test/packs/kadenz.test.js`). `kadenzVon(k, clef)` → `{ chords, syms }` (vier Dreiklänge der Stufen I, IV, V, I von
`k` in Grundstellung, jeder einzeln mit `placeLow` gesetzt, Symbole ohne „m“); `vorrat(no, vz)` (gemerkt; vz 2 bis 7,
sonst 4; andere Stufe als die Zahlen 1 bis 8 wirft „Keine Stufe …“) mit den Einträgen 1–4 `{ clef, type, root, notes,
sym, key: "<clef>|<sym>", task: "<sym>" }` (die verschiedenen Dur- und Moll-Dreiklänge der Stufen I–VI aller Tonarten
der Auswahl, je Schlüssel 4 · vz + 6), 5–6 `{ clef, k, deg, type, root, notes, sym, key: "<clef>|<k.sig>|<deg>",
task: "<k.sig>|<deg>" }` (12 · T, T = 2 · vz + 1), 7–8 `{ clef, k, fehlt (1 = IV, 2 = V; Index in chords), chords,
syms, key: "<clef>|<k.sig>|<fehlt>", task: "<k.sig>|<fehlt>" }` (4 · T); `symbolKnoepfe(notes)` (je Ton des Dreiklangs
in der Reihenfolge der Stammtöne Dur- und Moll-Symbol, sechs Knöpfe, die Stufe setzt `cols: 2`); `stufenKnoepfe(k,
deg, rand)` (Grundton der Stufe deg 1–7 und zweier anderer, mit `rand` gleich verteilt über die 15 Paare der übrigen
sechs Stufen gewählter Stufen von `k`, Reihenfolge der Stammtöne, je Dur und Moll); `statOf(no, item)` („Symbol zu
Moll (Bass)“, „Terz von Am“, „IV. Stufe als Symbol“, „Kadenz in D-Dur“), `alleStatKeys()` (alle bei vz 7, 59);
`SCHRITTE`/`ART` (Marken der Vorführungen: „1 · Dur oder Moll“/„2 · Symbol“, „1 · Dur oder Moll“/„2 · Terz“,
„1 · Grundton“/„2 · Symbol“, „1 · Stufe“/„2 · Symbol“). Tests: `test/packs/kadenz-kern.test.js`.
**Rechenkern „Hören 2“ (seit Welle „Hören 2“, AP 2; PLAN Welle „Hören 2“, Abschnitte 2, 5 und 6, „Umgesetzt AP 2“).**
`packs/klang-kern.js` (rein; liest `music.js`, `staff.js`, `chord.js`, `hoeren-kern.js`, aus `dreiklang-kern.js`
`tonarten`, `d7`, `symbol`, `VZ_BEREICH`, `VZ_VOR`, aus `kadenz-kern.js` `akkordSymbol`, `FORMEL_STRICH`, aus
`dreiklang-demo.js` `kopfX`): `vorrat(no, vz)` – 1–4 ist `hoeren-kern.vorrat(5)` selbst (die
71 Intervalle, ohne vz), 5–6 `{ art: "aufloesung", k, stimme: "leitton" | "septime", d7, tonika, von, nach, key:
"<k.sig>|<stimme>" }` (2 · T), 7–8 `{ art: "folge", k, folge, chords, syms, key: "<k.sig>|<45 …>" }` (4 · T; gemerkt,
eingefroren; vz 2 bis 7, sonst 4; `KLANG_MIT_VZ` = [5, 6, 7, 8]); `aufloesungVon(k)` (Dominantseptakkord in
Grundstellung mit dem tiefsten Ton in `D7_LAGE` = [-4, 2], Tonika eine Quarte darüber; Leitton = Terz → Grundton,
Septime → Terz der Tonika); `folgeVon(k, folge)` (Tonika mit dem Grundton in `TONIKA_LAGE` = [-5, 1], IV. und V. Stufe
eine Quarte bzw. Quinte darüber; `FOLGEN` = [[4, 5], [5, 4], [4, 4], [5, 5]]); `hearOf(item, schritt)` (1–4 `{ hear,
hearMode: "together" }`, 5–8 `{ hearChords }`, Stufe 7 Schritt 0: Tonika und zweiter Akkord), `playOf(item)` (1–4 wie
Hören 5–8, 5–8 `{ playChords }`), `klangKey(item)` (MIDI-Nummern der Klänge), `revealOf(item)` (1–4 Säule über
`chordSvg`, 5–8 `chordRowSvg` mit Vorzeichnung, Symbolen, Taktstrichen, Breite `KADENZ_W`; in 5/6 zwei Ringe
`kl-schritt-ring` über `kopfX`), `leerBreit()` (leere Zeile in der Breite `KADENZ_W`, ohne Vorzeichnung),
`STIMMEN`/`RICHTUNG` (Knöpfe, gleicher Index gehört zusammen), `SCHRITTE` (Marken der Vorführungen), `statOf`,
`alleStatKeys()` (12: sechs Intervalle „(im Zusammenklang)“, „Leitton (gehört)“, „Septime (gehört)“, vier Folgen).
Lagen nach der Messung in AP 2 eine Lage tiefer als im Plan (kein Kopf in Lage 10 unter einem Symbol). Tests:
`test/packs/klang-kern.test.js`.
**Hilfen „Hören 2“ (seit Welle „Hören 2“, AP 3a; PLAN Welle „Hören 2“, Abschnitt 4, „Umgesetzt AP 3a“).**
`packs/klang-hilfen.js` (rein; liest `music.js`, aus `hoeren-kern.js` `IV`, `IV_KEYS`, `paarText`, aus
`hoeren-hilfen.js` `playBtn`, `ariaOf`, `bisText`, `beispielStart`, `GROSS_REIN`, `ueber`, `PLAY`, aus `kadenz-hilfen.js`
`kadenzSchema`, aus `kadenz-kern.js` `FORMEL_STRICH`, aus `dreiklang-kern.js` `keyBySig`, aus `klang-kern.js`
`aufloesungVon`, `folgeVon`): `hilfeHtml(no, item)` (`HILFE_STUFEN` = [1, 3, 5, 7], sonst "";
1: Tabelle „Intervall · Stufen · Halbtöne · zusammen · nacheinander“ mit der großen bzw. reinen Form je Abstand über
`beispielStart(item)`, 3: „Intervall · Halbtöne · zusammen · nacheinander“ mit allen sechs Intervallen, je Zeile zwei
Knöpfe „▶“ – zusammen mit `data-together`, nacheinander ohne; 5 und 7: Knöpfe in `beispielTonart(item)`),
`beispielTonart(item)` (C-Dur, klingt die Tonart der Aufgabe wie C-Dur: G-Dur; Zusage Z6), `tonartHtml(no, k)` (Hilfe 5
bzw. 7 in einer beliebigen Dur-Tonart, für die Tests an allen 15 Tonarten), `akkordBtn(label, aria, chords)` (Knopf mit
`data-play` = alle Töne der Reihe nach und `data-chords` = Größe jedes Klangs; Klassen wie `playBtn`, das unverändert
bleibt), `HILFE_TITEL`, `HILFE_TEXT` (für `level.helpsTitle`/`level.helpText` in AP 4; 3 wie Hören 7). Eigene Klassen
`kl-hilfe-knoepfe`, `kl-hilfe-tab` (css „Hören 2: Hilfen“, vor „Hören 2: Schritte“). Tests:
`test/packs/klang-hilfen.test.js`.
**Vorführungen und Lerntafeln „Hören 2“ (seit Welle „Hören 2“, AP 3b; PLAN Welle „Hören 2“, Abschnitt 4, „Umgesetzt
AP 3b“).** `packs/klang-demo.js` (rein; liest `music.js`, `staff.js`, `chord.js`, `demo.js`, aus `intervalle.js`
`demoStaffSvg`, `demoKeysSvg`, aus `dreiklang-demo.js` `kopfX`, aus `dreiklang-kern.js` `symbol`, aus `kadenz-kern.js`
`akkordSymbol`, `FORMEL_STRICH`, aus `hoeren-kern.js` `CLEF`, `IV`, `LEER_LABEL`, `paarText`, `halbtoeneText`, aus
`hoeren-demo.js` `stufenNoten`, `hoeheOf`, `HEAR_BEATS`, `BEISPIEL_TERZ`, aus `hoeren-hilfen.js` `ariaOf`, `PLAY`, aus
`kadenz-hilfen.js` `kadenzSchema`, aus `klang-kern.js` `SCHRITTE`, `RICHTUNG`, `STIMMEN`, `vorrat`, aus `klang-hilfen.js`
`hilfeHtml`, `akkordBtn`, `HILFE_TEXT`, `BEISPIEL_C_DUR`): `VORFUEHRUNGEN` {3, 5, 7} (nur
`q.item`; AP 4 setzt sie als `level.demo`) – `intervallDemo(item)` (5 Bilder: beide Töne zusammen vor leerer Zeile,
der tiefere Ton allein (`tieferAllein`), der höhere mit den Stufen, Halbtöne an der Klaviatur mit `COUNT_RULE`,
Ergebnis zusammen; Marken aus „Hören“), `aufloesungDemo(item)` (7 Bilder in der Zeile `KADENZ_W` mit Vorzeichnung:
Dominantseptakkord, Ring um den Leitton, Ring um die Septime (verminderte Quinte), Leitton → Grundton, Septime → Terz,
große Terz, Ergebnis mit der gehörten Stimme; Ringe `kl-demo-ring kl-demo-t0/1/2` über `kopfX` und `staffPos`;
`teileOf(item)`), `kadenzDemo(item)` (4 Bilder, je ein Akkord der Folge über `chordRowSvg`, der neue Akkord in der
Farbe seines Schritts `kl-demo-s1/-s2`; `formelOf(folge)`); jedes Bild mit Tönen klingt über die Planung (`planned`
bzw. `beats`). `boards()` mit `TAFELN` (sechs, ohne Schlüssel; 2, 4, 6 mit `mount`), `boardHtml(id)`/`mountBoard(id)`
(`BOARD_IDS` intervall, aufloesung, kadenz; Attribut `data-kl-board`), feste Beispiele `BEISPIEL_INTERVALL` (c'–e'),
`BEISPIEL_AUFLOESUNG` (C-Dur, Leitton), `BEISPIEL_FOLGE` (C-Dur, I – IV – V – I), `TAFEL_SATZ` (1 = T50, 3 = Hilfe 5,
5 = Hilfe 7), `folgenKnoepfe(k)` (vier Knöpfe „▶ I – IV – V – I“ … mit `data-chords="3,3,3,3"`). Eigene Klassen
`kl-demo-…` (css „Hören 2: Vorführung“, direkt nach „Kadenz“, vor „Hören 2: Hilfen“; `.kl-demo-regel` mit eigenem
`order`). Tests: `test/packs/klang-demo.test.js`.
**Paket „Hören 2“ (seit Welle „Hören 2“, AP 4; PLAN Welle „Hören 2“, Abschnitte 2, 3, 6 und 7, „Umgesetzt AP 4“).**
`packs/klang.js` (liest `adapt.js`, `music.js`, `klasse.js` `vzOf`, aus `hoeren-kern.js`, `kadenz-kern.js`
`FORMEL_STRICH`/`KADENZ_FORMEL`, `klang-kern.js`, `klang-hilfen.js`, `klang-demo.js`; seit AP 5a in `PACKS` als
letztes Paket, nach „Hören“, Reiter „Hören 2“ in `LEARN_TABS` nach „Hören“, ohne Schlüsselwahl):
Paket `{ id: "klang", title/short: "Hören 2", subtitle, levels, learn: boards(), blitz: null }`, Stufen `klang-1` …
`-8`, alle `hear: true`, `input: "choices"`, `autoNext: false`, `twoSteps` an 3, 5, 7 (`ZWEI_SCHRITTE`), Hilfen an 1,
3, 5, 7 (`helps: ["tabelle"]`, `helpsTitle`/`helpText` aus `HILFE_TITEL`/`HILFE_TEXT`, `helpTable: (ctx) =>
hilfeHtml(no, ctx.q.item)`), `demo` an 3, 5, 7 (`VORFUEHRUNGEN`). Aufgaben: `q.item` (Eintrag aus `klang-kern.vorrat`;
5–8 über `vzOf(ctx.state)`, `level.items` = Voreinstellung), `q.clef` „treble“, `q.key`, `q.statKey`; 1–4 wie Hören 5–8
(Frage, Knöpfe, Antwort, Rückmeldungen, `helpMarks`) mit `q.hear` [low, high], `hearMode: "together"`, `q.play` mit
`playMode: "sequence-together"`, Zeile `leereZeile()` → `revealOf(item)`; 5–8 `q.hearChords` und `q.playChords` (aus
`klang-kern.hearOf`/`playOf`, ohne `q.hear`), Zeile `leerBreit()` → `revealOf(item)` (beide `KADENZ_W` breit); Stufe 7
dazu `steps[0].hearChords` (Tonika und zweiter Akkord), Stufe 5 kein Klang je Schritt. `pick(items, no, prev, ctx)`
meidet nach `klingtGleich(a, b)`: gleicher `klangKey` oder (5–8) gleicher Grundton im Klang mit derselben Stimme bzw.
Folge (Oktav-Paare Cis-/Des-Dur, Fis-/Ges-Dur); mit `ctx.notes` gewichtet nach statKey. `subtitleOf(no, ctx)` (1–4
fest, 5–8 „Dur bis n Vorzeichen · …“), `FOLGEN_KNOEPFE` (vier Formeln, unteilbar). Kanten `needs`/`stepNeeds`/`skill`
(`klang-2`)/`guess` (`klang-6`) wie Abschnitt 7. Tests: `test/packs/klang.test.js`.
**Hilfen, Vorführungen, Lerntafeln „Kadenz“ (seit Welle Kadenz, AP 4; PLAN Welle Kadenz, Abschnitt 4).**
`packs/kadenz-hilfen.js` (rein): `HILFEN` {1, 3, 5, 7} je `{ helps, helpsTitle, helpText, helpTable }` (Felder wie
`level.*`, AP 5 setzt sie an die Stufen; `helpTable` ohne Bezug zur Aufgabe: Terzen-/Typen-/Stufen-Tabelle aus
`dreiklang-hilfen.js`, dazu `symbolRegel()` „C = C-Dur-Dreiklang · Cm = c-Moll-Dreiklang“ und `kadenzSchema()`:
Zeile `.kd-hilfe-stufen` = `KADENZ_FORMEL` (unteilbar), darunter `.kd-hilfe-namen` = `KADENZ_NAMEN` „Tonika –
Subdominante – Dominante – Tonika“, vor jedem Strich `\u00a0`, danach ein gewöhnliches Leerzeichen – die Zeile bricht nur
nach einem Strich um, keine Zeile beginnt mit „–“; CSS `text-wrap: balance`, keine andere Regel setzt dort
`text-wrap`/`white-space`, Test in `test/css.test.js`; dieselben Namen in der Einleitung der Lerntafel 3; Prüfung
Korrektur-AP, C1/C3), `FUNKTIONEN`, `KADENZ_NAMEN`, `HILFE_TEXT`, `hilfeMarken(no, item)`
→ Felder für q (Zusage Z6): 1/2 `helpMarks` = die drei Töne, 3/4 nur der Grundton; `helpFrom` = C auf oder unter dem
tiefsten markierten Ton; 5–8 keine Marken. Klassen `kd-hilfe-`. `packs/kadenz-demo.js` (Bilder rein, Format von
`demo.js`; Notensatz nur über `chord.js`): `symbolDemo` (Vorführung 1), `terzDemo` (3), `stufeDemo` (5), `kadenzDemo`
(7), `VORFUEHRUNGEN` {1, 3, 5, 7} (q → Bilder aus `q.item`), `kadenzFolge(k, clef)` (Kadenz ohne Lücke, Lerntafel 3),
`tonleiter`/`leiterXs`/`leiterX0` (Tonleiter-Reihe in der Breite `KADENZ_W`), `nrY`; Lerntafeln `boards()` (je
Schlüssel „So liest du ein Akkordsymbol“, „Haupt- und Nebenstufen als Akkordsymbol“, „Die einfache Kadenz“; AP 5 setzt
sie als `pack.learn`), `symbolReihe`, `stufenTafel(vz)` (zwei Tabellen, Schalter `TAFEL2_GETRENNT`), `kadenzTafel(vz)`,
`BEISPIELE`, `TAFEL_TEXTE`, `boardHtml`, `mountBoard`. Klassen `kd-demo-`, `kd-tafel-`; CSS-Abschnitt „Kadenz“ (vor
„Hören: Baukasten“). Tests: `test/packs/kadenz-hilfen.test.js`, `test/packs/kadenz-demo.test.js`. Seit AP 5 setzt
`stufeDemo` den Dreiklang auf den Ton, den Bild 3 einkreist (`stufenLage(item, sc)`: Lage des Tonleitertons, solange
`unterSymbol(notes, clef)` gilt – Oberkante des höchsten Kopfs nicht über `SYMBOL_INK.bottom` –, sonst wie in der
Aufgabe), die Zahl darunter bei `nrY(Tonleiter ∪ Akkord)`.
**Paket „Kadenz und Akkordsymbole“ (seit Welle Kadenz, AP 5; PLAN Welle Kadenz, Abschnitte 3, 6 und 7).**
`packs/kadenz.js`, Paketobjekt `{ id: "kadenz", title: "Kadenz und Akkordsymbole", short: "Kadenz", subtitle, levels,
learn: boards(), blitz: null }`; in `PACKS` seit AP 6 (zwischen „Dreiklänge“ und „Hören“), Reiter „Kadenz“ in
`LEARN_TABS`. 8 Stufen `kadenz-1` … `-8` in vier Paaren (mit Hilfen
→ ohne): 1/2 Akkordsymbol zum Dreiklang (`choices`, `symbolKnoepfe`), 3/4 Terz zum Symbol (`letters`, `acc`,
`namesOnly`; Zeile: nur das Symbol über der leeren Zeile), 5/6 Haupt- und Nebenstufen (5 `letters` mit Schritt 1
Namensraster und Schritt 2 „G · Gm“, seit AP 6 `q.answer` = Antwort von Schritt 1 (Grundton als Name), `q.note`
= Grundton, `namesOnly` – wie die übrigen Stufen mit Namensraster; 6 `choices`, `stufenKnoepfe`; Zeile: leere Zeile mit Vorzeichnung), 7/8 Kadenz
mit Lücke (`choices`; 7 Schritt 1 Knöpfe I bis VII, Schritt 2 und 8 `stufenKnoepfe`; Zeile: `chordRowSvg` in der
Breite `KADENZ_W`, vor der Antwort ohne Symbole und mit „?“ in der Lücke). Alle Stufen lesen die Auswahl über
`vzOf(ctx.state)` (`KADENZ_MIT_VZ`), `level.items` = `vorrat(no)` (Voreinstellung). Felder je Aufgabe: `q.item`
(Eintrag des Vorrats, unverändert), `q.clef`, `q.key`, `q.statKey` (`statOf`), Marken aus `hilfeMarken`, `svg`,
`revealSvg` (Säule mit Symbol bzw. ganze Kadenz mit allen Symbolen), Stufen 1–6 `q.play` + `q.playTogether`, Stufen
7/8 `q.playChords` (Kopien der vier Akkorde, ohne `q.play`). Stufen 1, 3, 5, 7 `twoSteps` mit `q.steps` (Art je
Schritt: 1 Auswahl/Auswahl, 3 Auswahl/Namensraster, 5 Namensraster/Auswahl, 7 Auswahl/Auswahl), `q.partial`, Hilfen
aus `HILFEN`, `demo` aus `VORFUEHRUNGEN`; Stufen 2, 4, 6, 8 `autoNext: false`. `pick(items, no, prev, ctx)` wie
„Dreiklänge“ (nie derselbe `task` direkt danach; mit `ctx.notes` gewichtet über `statOf`), `check` (Auswahl: genau der
Text; Namensraster: Buchstabe und Vorzeichen, keine Klaviatur-Zahl), `subtitleOf(no, ctx)` („Dur bis n Vorzeichen ·
beide Schlüssel · m Akkorde|Aufgaben|Kadenzen“, mit Hilfen „· zwei Schritte · mit Hilfen“). Kanten
(`VORAUSSETZUNGEN`): 1 `needs` [dreiklang-2], `stepNeeds` [[dreiklang-2], []]; 2 `needs` [dreiklang-2], `skill`
„Akkordsymbole Dur und Moll“; 3 `needs` [kadenz-2, intervall-4], `stepNeeds` [[kadenz-2], [intervall-4]]; 4 `needs`
wie 3; 5 `needs` [dreiklang-10, kadenz-2], `stepNeeds` [[dreiklang-10], [kadenz-2]]; 6 `needs` wie 5, `skill` „Haupt-
und Nebenstufen als Akkordsymbol“; 7 `stepNeeds` [[], [kadenz-6]]; 7 und 8 sonst Voreinstellung (kadenz-6). Kein neues
Spielstand-Feld. Tests: `test/packs/kadenz.test.js`.
Die Frage „Welche Stellung?“ nimmt `INVERSION_LABELS` („Grundstellung“, „Sextakkord (1. Umkehrung)“,
„Quartsextakkord (2. Umkehrung)“, `cols: 1`; seit Welle 10, jetzt in `dreiklang-kern.js`; `INVERSIONS` in `music.js`
bleibt für die Rückmeldungen). Die Stufe „Quintenzirkel“ des alten Pakets entfällt mit Welle 13; die Ring-Tafel
„Quintenzirkel“ bleibt als Lerntafel im Reiter „Dreiklänge“ und zeigt die gewählten Tonarten-Sprüche. Das Paket
selbst: Abschnitt „Dreiklänge (Welle 13)“ im Baukasten.

**Intervalle.** `src/packs/intervalle.js` (neu seit Welle 7, davor Welle 6): zwei ganze Noten bei `X_LOW`/`X_HIGH`
(`intervalSvg`; Stufe 7 abwärts mit der oberen Note links). Bauaufgaben (Stufe 8, 9):
`buildSvg(it)` zeigt nur die gegebene Note (links), `buildRevealSvg(it)` beide, die gebaute rechts grün
(`noteSvg(…, "ok")`) mit ihrem Namen darunter (`note-label ok`, 18 Einheiten, unter dem tiefsten Punkt
beider Noten, `lowestY` wie in „Tonleitern“); Frage und Auflösung haben dieselbe Höhe (`buildHeight`,
mindestens 122), die Karte springt nicht. Dazu `q.keepRow`. Erlaubte Intervalle: `TYPES_RKG` (rein, klein,
groß von Prime bis Oktave, 12), `TYPES_ALL` (dazu übermäßige Prime und Sekunde, verminderte/übermäßige
Quarte und Quinte, verminderte Septime, 19), `TYPES_NO_PRIME` (abwärts und Bauen, 17), `ALLOWED_NAMES`;
`qualityChoices(num, types)` (Knöpfe im zweiten Schritt), `frameText(a, b)` („e'–g': 3 Stufen → Terz“),
`stepsText(a, b)` (beide Denkschritte; nur erlaubte Intervalle werden benannt), `twoStepQuestion(it, types, down)`,
`intervalTable(kind, { row, hit, split })` (Kästchentabelle aus `grid.js`, Werte aus `semitonesFor`: `"grob"`
Stufe 1 nur „1 Prime … 8 Oktave“, `"rkg"` Stufe 3 klein | rein | groß, `"all"` dazu die Zeile „vermindert = 1
Halbton weniger · übermäßig = 1 Halbton mehr“; `row` violett, `hit` grün, bei vermindert/übermäßig das
Bezugs-Kästchen umrandet (`baseQuality`) und der passende Teil der Zeile grün), `intervalDemo(low, high,
{ clef, table, fine })` (Bilder der Vorführung, siehe unten), `fineText`, `demoXs`, `demoBoard`/`mountBoard`
(Lerntafel), `pairLayout(row, clef, c)` (Lerntafel „Intervalle über c'“ seit Welle 10: Lage der Paare nach dem
Platz der Zeichen, freier Raum im Paar `PAIR_INNER` 6, zwischen den Paaren `PAIR_OUTER` 26, feiner Trennstrich
`.pair-sep` unter der Zeile), `CHECK_TYPES`/`CHECK_NAMES` (Ziele in Stufe 10: alle erlaubten ohne Prime, 17),
`SIZE_ORDER`/`SIZE_NAMES` (rein/groß/klein ohne Prime: das gezeigte Intervall bei „anderes Intervall (Notenstufen)“),
`checkBuild` (Buchstabe und Vorzeichen), `VERDICTS` (Stufe 10). `lowerNote(high, num, quality)` in `music.js`.
Seit Welle 10: `needsNatural(first, second)` (gleiche Notenstufe, erste mit, zweite ohne Vorzeichen; rein) setzt
das ♮ in Aufgabe, Auflösung und Vorführung (Stufe 5: 9, Stufe 6: 18 Aufgaben, im Test nachgezählt),
`naturalText` den Satz „Das ♮ hebt das ♭ auf: d'.“ in Rückmeldung und erstem Vorführbild. Die reine Prime
des'–des' zeigt das ♭ an beiden Noten. Grobbestimmung (Schritt 1, Frage „Grobbestimmung: Welches Intervall?“,
Marken „1 · Grob: Stufen zählen“ / „2 · Fein: Halbtöne zählen“); gibt es zur Zahl nur ein Intervall (Prime,
Quarte, Quinte, Oktave in 3/4, sonst die Oktave), hat die Aufgabe nur einen Schritt (siehe Engine).

**Vorführung „So bestimmst du ein Intervall“** (`intervalDemo`, seit 20.11.2026). Bilder: 1 Frage + je
gezählter Notenstufe eins (Zwischenstufen als hohle violette Köpfe, Kreise 1, 2, 3 …, nach der letzten die
Klammer und die violette Tabellenzeile) + je Halbton eins (die Taste über der vorigen leuchtet grün mit ihrer
Zahl, schwarze Tasten mitgezählt; bei der Prime ein Bild „0 Halbtöne“) + 1 Ergebnis („e'–g' = kleine Terz“,
Marken „3 Stufen“ violett, „3 Halbtöne“ grün). Satz zum letzten Halbton: „3 Halbtöne → kleine Terz“ bzw.
„6 Halbtöne = rein 5 + 1 → übermäßige Quarte“, „9 Halbtöne = klein 10 − 1 → verminderte Septime“. Je Bild ein
Ton (Stufe bzw. Taste). Klaviatur ab dem C unter der unteren Note, eine Oktave, wenn sie reicht, sonst zwei.
Stufe 1 (`fine: false`): nur der erste Schritt, ohne Klaviatur. Verwendet als erste Lerntafel (fünf Beispiele
e'–g', c'–e', d'–fis', f'–h', d'–a') und als `level.demo(q)` in den Stufen mit Hilfen (1, 3, 5, 8; beim Bauen
das gebaute Intervall).

## Themenpakete (`src/packs/*.js`)

Ein Paket ist ein Default-Export mit dieser Form:

```js
export default {
  id: "noten",                 // eindeutig, nur Kleinbuchstaben
  title: "Noten lesen",
  subtitle: "Violin- und Bassschlüssel",
  short: "Noten lesen",        // optional, Kurzname für Aufzählungen („Heute“, „Wiederholen“); sonst title
  levels: [ /* Stufen in Reihenfolge */ ],
  learn: [ /* optionale Lerntafeln */ ],
  blitz: null,                 // optional, siehe unten
};
```

Ein Paket nennt keinen Jahrgang (das frühere Feld `grade` entfällt seit Welle 11). Was in welchem Jahrgang
„dran“ ist, steht an einer Stelle in `src/klasse.js` und kommt nur über den Link der Lehrkraft auf das Gerät.

Eine Stufe:

```js
{
  id: "noten-1",               // "<paket>-<nummer>"
  no: 1,
  title: "Linien im Violinschlüssel",
  subtitle: "Violinschlüssel · 5 Noten", // optional, kleine Zeile unter dem Titel auf der Startseite; seit Welle 13 auch (ctx) => Text (ctx: { state, notes }), z. B. mit der Tonarten-Auswahl der Lehrkraft
  hint: "Text auf der Startkarte der Stufe", // seit Welle 10 auch (ctx) => Text (ctx: { state }), z. B. mit Merkspruch
  hintMore: { summary: "…", text: "…" }, // optional (Sandra, 26.11.2026): Zusatz zum Aufklappen unter dem Hinweis (<details>, zu Beginn zu); text auch (ctx) => Text; nur Tonleitern 7 (bis Welle 15: 10)
  example: "<svg …>",          // optional, festes SVG für die Startkarte (vor der Runde)
  input: "letters",            // "letters" | "choices" | "keys"
  acc: false,                  // optional, true zeigt bei "letters" das Namensraster (21 Namen) statt C–H
  namesOnly: false,            // optional, true: nur Namensraster, keine Klaviatur (die Schreibweise zählt, gis ≠ as)
  requires: "x-1",             // optional, Stufen-ID im selben Paket, deren best >= 8 diese Stufe öffnet (sonst die Stufe davor; seit Welle 7 von keinem Paket genutzt)
  digits: false,               // optional, true: Hinweis „Tastatur: 1 Prime … 8 Oktave“ auf der Startkarte (Knopfsätze mit digits)
  helps: ["klaviatur", "tabelle"], // optional (seit Welle 7): aufklappbarer Bereich „Hilfen“ unter der Notenzeile, nur während der Runde
  helpText: "…",               // optional, Satz oben in den Hilfen (HTML; seit Welle 10 auch (ctx) => HTML)
  twoSteps: true,              // optional (seit Welle 10): zweischrittige Stufe, Startkarte mit „Beide Schritte müssen stimmen.“
  helpTable: "<table …>",      // optional, HTML der Tabelle in den Hilfen (seit Welle 12 auch (ctx) => HTML, z. B. Merkleiste mit dem gewählten Spruch)
  keysHint: "Tastatur: …",     // optional (seit Welle 12, HTML): ersetzt den Tastatur-Hinweis der Startkarte (z. B. Ziffern für die Lage, dann Buchstaben)
  helpsTitle: "…",             // optional, eigene Überschrift der Hilfen (sonst aus helps: „Hilfen: Klaviatur und Tabelle“ bzw. „Hilfen: Klaviatur“)
  autoNext: true,              // optional (seit Welle 10): nach „richtig“ von selbst weiter (true) bzw. warten (false), sonst aus den Texten (okWaits)
  needs: ["noten-3"],          // optional (seit Welle 11): direkte Voraussetzungen (Stufen-IDs), siehe „Voraussetzungen“ unten
  stepNeeds: [["intervall-2"], []], // optional (seit Welle 11): Voraussetzung je Denkschritt (für die Fehlermuster)
  skill: "Vorzeichen im Violinschlüssel", // optional (seit Welle 11): was man hier kann, für „Dafür brauchst du: …“ (sonst title)
  guess: true,                 // optional (seit Welle 11): nur zwei Antwortknöpfe (Raten) → mehr Aufgaben in „Wiederholen“
  hear: true,                  // optional (seit Welle 14): Hörstufe – die Aufgabe klingt vor der Antwort, siehe „Hören“ unter Engine
  learnTab: "takt",            // optional (seit Welle 11): Reiter in „Lernen“, den „Theorie lernen“ öffnet (sonst die id des Pakets)
  demo(q) { return { steps, frames }; }, // optional (seit 20.11.2026): Vorführung der Aufgabe q für den Knopf „Vorführen“ in den Hilfen (src/demo.js)
  items: [ /* … */ ],          // optional, Vorrat der Aufgaben (nur für Tests und Blitz)
  question(prev, ctx) {        // liefert eine neue Aufgabe, nie dieselbe wie prev; ctx siehe unten
    return {
      svg: "<svg …>",          // fertiges SVG (meist staffSvg(...))
      prompt: "",              // optionale Frage über der Zeile, z. B. "Wie viele Schläge dauert diese Note? (1 Schlag = 1 Viertelnote = 2 Achtelnoten)"
      answer: { letter: "G", acc: 0 }, // kanonische Antwort: bei "letters" { letter, acc }, sonst String oder Zahl
      display: "G (g')",       // Text fürs Feedback: „Richtig! G (g')“ bzw. „Das war ein G (g').“
      reveal: "Richtig wäre: A-Dur.", // optional, ganzer Satz bei falscher Antwort statt „Das war ein …“
      revealSvg: "<svg …>",    // optional, ersetzt nach der Antwort svg (richtig und falsch), z. B. der volle Takt
      keepRow: false,          // optional, true: nach der Antwort kein ok/bad am <svg>, die Zeile bleibt schwarz
      play: [ /* Noten oder { note, beats } / { rest: true, beats } */ ], // optional, nach der Antwort abgespielt
      playTogether: false,     // optional, true spielt alle Töne aus play gleichzeitig (Akkord)
      choices: ["…"],          // nur bei input "choices": 4 bis 6 Auswahlknöpfe, enthält answer
      cols: 4,                 // optional, feste Spaltenzahl der Knöpfe (Klasse cols, --cols), z. B. Prime … Oktave in 2 × 4
      digits: true,            // optional, Ziffer k auf der Tastatur wählt den k-ten Knopf
      steps: [ /* optional, zweischrittig: { choices, cols?, digits?, answer, prompt?, ok?, bad?, needs?, svg? } je Schritt; svg (seit Welle 13, optional): eigene Notenzeile ab diesem Schritt (stepSvg); seit Welle 10 auch nur ein Eintrag; needs (seit Welle 11, optional) geht vor level.stepNeeds; seit Welle 12 statt choices auch note: "letters" | "names" mit answer { letter, acc } (Denkschritt mit Noteneingabe, siehe Engine) */ ],
      spruch: "Es Geht Hurtig Durch Fleiß", // optional (seit Welle 12, nur „Noten lesen“): gültiger Merkspruch zur Stelle der Note als reiner Text, für level.demo(q)
      partial: "…",            // optional, Rückmeldung, wenn nur der erste Schritt daneben lag (Satz mit Punkt)
      helpMarks: [N("E", 4)],  // optional, Töne, die die Klaviatur der Hilfen markiert
      helpFrom: 48,            // optional (seit Welle 8), unterstes C der Hilfe-Klaviatur (MIDI)
      helpOctaves: 3,          // optional (seit Welle 13), Zahl der Oktaven der Hilfe-Klaviatur (1 bis 4, sonst HELP_OCTAVES)
      helpFit: [N("A", 3), 74], // optional (seit Welle 13), sichtbarer Ausschnitt der Hilfe-Klaviatur (Töne oder MIDI-Nummern)
      note: N("G", 4),         // optional, die gefragte Note (Ton im Blitz, Feedback ohne Oktave)
      clef: "treble",          // optional, Schlüssel der Aufgabe (damit prev nicht wiederholt wird)
      statKey: "G (g', Violin)", // optional, Eintrag in state.notes („Schwache Stellen“, Notenkarte)
      // seit Welle 14 (Hören, Einzelheiten unter Engine): hear, hearMode, countIn, pulse, playMode, steps[i].hear,
      // steps[i].hearMode; im Paket „Hören“ dazu item (Eintrag des Vorrats) und in Stufe 3/4 takte (die drei Takte A, B, C)
      // seit Welle Kadenz (AP 1, Einzelheiten unter Engine): playChords (Akkorde nacheinander nach der Antwort)
      // seit Welle „Hören 2“ (AP 1, Einzelheiten unter Engine): hearChords, steps[i].hearChords (Klänge nacheinander
      // vor der Antwort)
    };
  },
  check(q, value) { return value === q.answer; }, // value ist bei "letters" {letter, acc}, bei "keys" eine Halbtonzahl, bei "choices" der Knopftext
}
```

Auswahlknöpfe (`input: "choices"`): die Engine setzt auf das Antwortfeld die
Klasse `choices` (zwei Spalten, lange Begriffe wie „punktierte Viertelnote“
passen bei 420 px in eine Zeile); sind alle Texte höchstens 4 Zeichen lang
(„½“, „VII“, „3 ♭“), zusätzlich `short` mit `--cols` Spalten (bis 6 Knöpfe in
einer Reihe, ab 7 in zwei Reihen). Buchstaben und Klaviatur bleiben bei 7
Spalten. In der Regel 4 bis 6 Knöpfe; Ausnahmen im Paket „Dreiklänge“ (seit Welle 13): Stufe 1 und 2 haben
zwei (Terzen „groß – klein“/„klein – groß“ bzw. Dur, Moll), die Stellungen stehen untereinander (`cols: 1`; drei
beim Dreiklang, vier beim Dominantseptakkord), Schritt 1 der Stufe 9 und Stufe 10 zeigen alle sieben Stufen I bis
VII, Schritt 2 der Stufe 9 drei (Dur, Moll, vermindert). Im Paket „Ganz- und Halbtonschritte“ (seit Welle 16; bis
dahin Tonleitern 1–3) haben Stufe 1 bis 3 (`schritte-1` … `-3`) nur zwei Knöpfe („Ganztonschritt“, „Halbtonschritt“);
Halbtöne werden dort mit Wahrscheinlichkeit 0,4 gezogen. Im Paket „Tonleitern“ seit Welle 8 zweischrittig (Nummern
seit Welle 16, in Klammern bis Welle 15): Stufe 1 (4; Ganz/Halb, dann
2 oder 3 Namen), Stufe 7 (10; das entscheidende Vorzeichen, 2 bis 7 Knöpfe; bei C-, G- und F-Dur gäbe es nur
einen Knopf, dort entfällt der Schritt seit Welle 10; dann vier Dur-Tonarten in fester Reihenfolge nach dem Quintenzirkel) und Stufe 9 (12; drei
aufeinanderfolgende Stammtöne, dann 2 oder 3 Molltonarten desselben Stammtons). Raten reicht in etwa 5,5 % der Runden für 8 von 10.
Im Paket „Intervalle“ (seit Welle 7) hat die Grobbestimmung (so heißt die Zahl seit Welle 10) acht Knöpfe (Prime … Oktave, `cols: 4`)
und der zweite Schritt die zur Zahl passenden Intervalle (2 oder 3 Knöpfe; gäbe es nur einen, z. B. „reine Oktave“,
entfällt der Schritt seit Welle 10). Ein Test über alle Pakete und Stufen stellt sicher, dass kein Knopfsatz
weniger als zwei Knöpfe hat.

Rhythmen (seit Paket F): Ein Eintrag in `play` ist entweder eine Note (wie
bisher; mehrere Noten nacheinander im Abstand `PLAY_GAP` = 500 ms) oder ein Wert
mit Dauer: `{ note, beats }` für einen Ton, `{ rest: true, beats }` für eine
Pause. `beats` zählt Schläge (Viertel = 1, punktierte Viertel 1,5); ein Schlag
dauert `BEAT_MS` = 600 ms (Tempo 100). Der Ton klingt dann `beats · 0,6 s`
lang (`play(n, vol, dur)` in `audio.js`). Die nächste Aufgabe erscheint erst,
wenn der Rhythmus vorbei ist, plus `RHYTHM_TAIL` = 300 ms (bei
ausgeschaltetem Ton nach 800 ms); das gilt seit Welle 10 nur nach richtigen Antworten, nach „daneben“ wartet
die Runde immer (`waitsAfter`). Wartet die Runde auf „Nächste Aufgabe“, kann man vorher weitergehen: Die Zeitgeber der Töne
stehen in `r.tones`, `silenceTones(r)` löscht sie beim Weitergehen (`r.advance`)
und beim Öffnen der Vorführung (seit Welle 9; ein schon klingender Ton endet nach
seiner Dauer). Genutzt von „Takt
füllen“: Nach der Antwort zeigt `revealSvg` den Takt mit dem fehlenden Wert in
der Lücke (`<g class="filled">`), und der ganze Takt erklingt auf h'.

`revealSvg` (seit Paket F): Ist es gesetzt, ersetzt die Engine nach der Antwort
das SVG der Aufgabe durch `revealSvg`; die Färbung `ok`/`bad` gilt für das
angezeigte SVG. Ohne `revealSvg` bleibt `svg` stehen (`revealedSvg(q)`).

`keepRow` (seit Feinschliff Tonleitern): Setzt eine Aufgabe `keepRow: true`,
lässt die Engine die Klasse `ok`/`bad` am `<svg>` weg (`svgResultClass(q, ok)`
gibt dann `""`); die Zeile bleibt schwarz, und das Paket färbt selbst einzelne
Noten (Tonleitern, Stufe 4 bis 7 seit Welle 8). Das Feedback darunter wird wie bisher grün
bzw. rot. Ohne `keepRow` unverändert.

Gleichzeitiges Abspielen (seit Paket E): Setzt eine Aufgabe `playTogether: true`
und enthält `play` mehr als einen Ton, startet die Engine alle Töne zur selben
Zeit über `playChord(notes)` aus `src/audio.js` (gleicher Startzeitpunkt für alle
Oszillatoren, Lautstärke je Ton geteilt durch √Anzahl). Die Entscheidung trifft die
reine Hilfsfunktion `playMode(q)` in `engine.js` (`"together"` oder `"sequence"`);
ohne `playTogether` bleibt es beim Nacheinander mit `PLAY_GAP`.

Eingabeart: hat eine Stufe `input: "letters"` und hat das Kind „Klaviatur“
gewählt (`state.input === "keys"`), nutzt die Engine die Klaviatur. Andere
Eingabearten bleiben unverändert. Ausnahme `namesOnly: true` (seit Paket
„Intervalle 7–12“, Stufen 10 und 11 „Intervall bauen“): `effectiveInput(levelInput,
pref, namesOnly)` bleibt dann bei `"letters"` (Namensraster), beide Aufrufe in
`engine.js` geben `level.namesOnly` weiter, und `practice.js` blendet die Wahl
Namen/Klaviatur aus. Grund: Beim Bauen zählt die Schreibweise (Gis ist nicht As),
die Klaviatur kennt nur die Tonklasse.

Namensraster (seit Paket F2, `acc: true` bei `input: "letters"`, geprüft mit
`usesNames(level)`): Statt der Buchstaben C–H und einer Vorzeichen-Wahl wählt
man den ganzen deutschen Namen. `namesHtml()` baut drei Reihen zu sieben
Knöpfen, die Spalten gehören zum selben Stammton: C D E F G A H, darunter
Cis Dis Eis Fis Gis Ais His, darunter Ces Des Es Fes Ges As B (in der
H-Spalte also H, His, B). Die Beschriftung kommt aus `gName`; jeder Knopf trägt
`data-letter` und `data-acc` und antwortet als `{ letter, acc }`, `check()` der
Pakete bleibt gleich. Auf der Computertastatur tippt man den Namen
(`c cis ces d dis des e eis es f fis fes g gis ges a ais as h his b`, groß oder
klein) und bestätigt mit Enter; Backspace löscht ein Zeichen, Escape leert.
Der Puffer steht unter den Knöpfen („Eingabe: fis“, Element `ui.typed`). Ein
Name, den es nicht gibt („hes“, „eses“), zeigt einen neutralen Hinweis und
zählt nicht als Antwort. Gedeutet wird mit `parseNoteName(str)` aus
`music.js`, der Puffer mit `nameKey(buf, e)`. Das Tippen geht auch, wenn die
Klaviatur gewählt ist.

Ohne `acc` antwortet ein Buchstabe auf der Tastatur sofort als
`{ letter, acc: 0 }` (Knöpfe C–H). Die frühere Vorzeichen-Wahl (Knöpfe ♭ ♮ ♯,
Tasten `+` `-` `0`, `setMod`) gibt es nicht mehr.

Blitz-Modus (optional, die Ansicht nimmt das erste Paket mit `blitz`):

```js
blitz: {
  title: "60 Sekunden, beide Schlüssel",
  example: "<svg …>",          // festes SVG für die Startkarte
  question(prev) { /* wie bei einer Stufe */ },
  check(q, value) { /* value ist der gedrückte Buchstabe, z. B. "F" */ },
}
```

Regeln für Pakete:

- Fragen werden mit reinen Funktionen erzeugt; Zufall nur über `Math.random`.
- Kein DOM-Zugriff. Pakete liefern Daten und SVG-Strings, die Engine zeichnet.
- Jede Stufe hat mindestens 8 unterschiedliche mögliche Aufgaben. Ausnahmen:
  in „Noten lesen“ (seit Welle 12) die Stufen mit Hilfen 1, 6 (5 Linien), 2, 7
  (4 Zwischenräume) und 4, 9 (je 4 Noten über und unter der Zeile) – bewusst so,
  die Vorräte zählt `test/packs/noten.test.js` einzeln nach. Stufen 1 und 2 von „Notenwerte und Pausen“
  (`notenwerte-1`, `notenwerte-2`) haben nur 5 Aufgaben: die fünf Notenwerte
  bzw. Pausenwerte von der ganzen bis zur Sechzehntel, alle auf derselben Höhe,
  damit nur der Wert zählt; Stufe 6 (`notenwerte-6`, Punktierungen mit Hilfen) hat
  6 Aufgaben (halbe, Viertel, Achtel mit und ohne Punkt; Vorrat 9, punktierte
  doppelt). Im Test `test/packs/notenwerte.test.js` vermerkt.
- Texte auf Deutsch, Anrede „du“, Fachbegriffe wie im Musikunterricht am Gymnasium.
- Jedes Paket hat eine Testdatei `test/packs/<id>.test.js`, die prüft: Stufen-IDs eindeutig, `question()` liefert gültige Aufgaben, `check()` erkennt die richtige Antwort und lehnt eine falsche ab, bei `choices` ist `answer` enthalten.

Voraussetzungen (seit Welle 11, Schritt 5): Jedes Paket hat eine Tabelle `VORAUSSETZUNGEN` (Stufennummer →
`{ needs, stepNeeds, skill, guess }`), die beim Bau der Stufen eingemischt wird. Die Werte folgen der Tabelle in
`docs/PLAN.md` (Welle 11, Abschnitt 1, an den Aufgabenvorräten nachgeprüft; für „Noten lesen“ und die Kanten der
anderen Pakete dorthin seit Welle 12: PLAN, Welle 12, Abschnitt 7; für „Hören“ PLAN, Welle 14, Abschnitt 7);
`test/repeat.test.js` prüft alle 82 Stufen als Ganzes (seit Welle Kadenz AP 6; Welle 14 bis 16: 74, vorher 64, davor 54); für „Kadenz“ PLAN, Welle Kadenz, Abschnitt 7. Keine Kante eines
anderen Pakets zeigt auf „Hören“ (Test in `test/hoeren-jahrgang.test.js`). Regeln: Ohne `needs` gilt die Voreinstellung, die nächste frühere Stufe **ohne Hilfen** im
selben Paket (gibt es keine: keine Voraussetzung); ein gesetztes `needs` ersetzt sie ganz (`needs: []` = keine)
und steht nur dort, wo die Voreinstellung etwas anderes ergäbe. Jedes Ziel gibt es, es ist eine Stufe ohne
Hilfen und liegt weiter vorn im selben Paket oder in einem früheren Paket (Reihenfolge `PACKS`); der Graph hat
damit keinen Kreis. `stepNeeds[i]` nennt die Grundlage des Denkschritts `i` (`[]` = keine), eine Aufgabe darf
sie mit `q.steps[i].needs` überschreiben (genutzt wird das derzeit nicht). `skill` tragen genau die Stufen, die
Ziel einer Kante sind; `guess` genau die Stufen mit nur zwei Knöpfen (Tonschritte 1–3 – bis Welle 15 Tonleitern 1–3 –, Dreiklänge 2, Hören 1, 2 und 10; Dreiklänge 1 ist zweischrittig mit
Hilfen und kommt nicht in den Kasten). Gelesen
wird alles nur über `src/repeat.js` (`needsOf`, `stepNeedsOf`, `skillOf`, `needsText`). Nichts davon sperrt
eine Stufe: Voraussetzungen ordnen und bieten an.

Gewichtete Auswahl in den Paketen (seit Welle 11, Schritt 9): Außer „Noten lesen“ wählen auch „Intervalle“ und
„Tonleitern“ ihre Aufgaben nach dem Zustand je `statKey` (`adapt.pickAmong`). Dafür hat jede Stufe dieser
Pakete eine Funktion, die den `statKey` einer Aufgabe aus dem Vorrat liefert (Intervalle `numberStat`,
`twoStepStat`, `buildStat`, `checkStat`; Tonleitern `stepStat`, `gapStat`, `oddStat`, `sigStat`, `majorStat`,
`minorStat`); die Fragen tragen genau diese Texte ein (Tests gleichen beides ab). `adaptOf(ctx, statOf)` liest
`ctx.notes`, `ctx.heute` (sonst `today()`) und `ctx.rand` (nur Tests, fester Zufall). In „Intervalle“ wird die
Gruppe (Zahl bzw. Intervall) gewichtet, der Zug in der Gruppe bleibt gleichverteilt. Seit Welle 13 auch
„Dreiklänge“ (`statOf(no, item)` in `dreiklang-kern.js`; die Gruppe wird gewichtet, der Zug in der Gruppe bleibt
gleichverteilt; Stufe mit und ohne Hilfen teilen sich den Eintrag). Seit Welle 14 auch „Hören“ (`statOf(no, item)`
in `hoeren-kern.js`, Einträge mit dem Zusatz „(gehört)“, z. B. „große Terz (gehört)“, „Rhythmus mit 4 Tönen
(gehört)“; 16 Einträge, `alleStatKeys()`). „Notenwerte und Pausen“ schreibt keine
`statKey`s und wählt weiter gleichverteilt.

Lerntafel (optional, erscheint im Tab „Lernen“ als Karte):

```js
{ title: "Notenwerte", clef: "treble", tab: "takt", render(ctx) { return "<div>…HTML…</div>"; } }
```

`tab` (optional, seit Welle 11): Reiter in „Lernen“, in dem die Tafel steht; ohne das Feld der Reiter mit der
`id` des Pakets (siehe Ansichten, `LEARN_TABS`). Genutzt von „So zählst du einen Takt“ und „Balken“ (Reiter
„Takt“).

`render(ctx)` bekommt seit Welle 10 `ctx = { state }` (gewählte Merksprüche); Tafeln ohne Parameter laufen
unverändert.

`clef` ist optional. Eine Tafel mit `clef` erscheint nur, wenn im Tab „Lernen“
dieser Schlüssel gewählt ist; eine Tafel ohne `clef` erscheint bei beiden
Schlüsseln. Alle Tafeln stehen in der Karte „Lerntafeln“ im Raster `.legend`;
`title` zeigt die Ansicht als Überschrift (`<h3 class="legend-title">`, über
die ganze Breite) vor dem Inhalt von `render()`. `render()` bringt deshalb
keine eigene Hauptüberschrift mit. Optional `mount(root)`: wird nach dem Einsetzen aufgerufen
(`learn.js` `mountCards`) und verdrahtet Knöpfe, z. B. die Vorführung bei „Intervalle“. Die Lerntafeln
werden nur beim Öffnen der Ansicht und beim Wechsel des Schlüssels neu aufgebaut, nicht beim Antippen der
Notenzeile (eine laufende Vorführung bleibt stehen).

## Gemeinsamer Baukasten „gehirngerecht“ (seit 20.11.2026)

Für alle Pakete gedacht (Plan: `KONZEPT-gehirngerecht`, Reihenfolge Intervalle → Tonleitern → Notenwerte →
Noten lesen → Dreiklänge).

- **Farben der Denkschritte** (Tokens auf `:root`, hell und dunkel): `--step1`, `--step1-ink`, `--step1-soft`
  (violett: Schritt 1, z. B. Stufen/Grobbestimmung), `--step2`, `--step2-ink`, `--step2-soft` (grün: Schritt 2, z. B.
  Halbtöne/Feinbestimmung), `--step-on` (Schrift auf dem vollen Grundton), `--family` (hinterlegte Spalte),
  für die Klaviatur (hell und dunkel gleich) `--key-step2`, `--key-step2-soft`, `--key-step2-ink`,
  `--key-step2-on`. Komponenten nutzen nur diese Tokens.
- **Vorführung** (`src/demo.js`): `demo = { steps: ["1 · …", "2 · …"], frames: [{ step, body, text?, result?,
  tones?, together? }] }`; `step` 0 = Frage, 1/2 = Denkschritt, `steps.length + 1` = Ergebnis (`result = { title, chips:
  [{ step, text }] }`). Reine Teile: `demoHtml(demo, i, playing)`, `marksHtml`, `markState`, `sayHtml`,
  `resultHtml`, `countText`, `playLabel`. DOM: `mountDemo(root, demo)` → `{ stop, show(i), index() }`;
  Knöpfe Zurück / Abspielen (Pause, `FRAME_MS` = 1000 ms je Bild, hält am Ende an) / „Weiter ›“ (`NEXT_LABEL`,
  für Screenreader `aria-label` „Nächster Schritt“ = `NEXT_ARIA`; bei 320 px stehen die drei Knöpfe in einer
  Zeile, der Bildzähler darunter), Bildzähler;
  beim Zeigen eines Bilds klingen `tones` (`audio.js`, „Ton aus“ gilt), nacheinander im Abstand `TONE_GAP`; mit
  `together` (seit Welle 13) alle zusammen als Akkord (`playChord`), Plan als reine Funktion `toneSteps(frame)` →
  `[{ at, notes, chord }]`. `stopDemos()` hält alle an
  (`app.js` beim Wechsel der Ansicht, `learn.js` vor dem Neuaufbau, `engine.stop()`). Die Bilder baut das
  Paket als reine Funktion (testbar in node).
  Seit Welle 14 (Hören) kann ein Bild über die Planung klingen (`audio.schedule`, Uhr des `AudioContext`):
  `beats` (Dauer je Ton in Schlägen, `null` = Pause), `countIn` (Klicks Vorzähler), `pulse` (Grundschlag), `planned`
  (Zusammenklang über die Planung, Prüfung M3) und `chord` (AP 7: `"after"` = nacheinander, dann zusammen, dort, wo
  ein weiterer Ton käme; `"before"` mit `chordBeats` = erst zusammen, die Töne folgen nach `chordBeats` Schlägen –
  wie `hearMode` „sequence-together“ bzw. „both“ der Hörstufen). Solche Bilder erkennt `timedFrame(frame)`;
  `toneSteps` liefert dann auch Klicks und Dauern, `frameEvents(steps)` die Ereignisse für `schedule`. „Abspielen“
  bleibt auf einem geplanten Bild, bis sein Klang zu Ende ist (`frameMs(frame)`, mindestens `FRAME_MS`); alle
  übrigen Bilder (alle Vorführungen der anderen Pakete) bleiben genau `FRAME_MS` (Test über `PACKS`).
  `mountDemo` liefert zusätzlich `hush()`: hält „Abspielen“ an und beendet den Klang, die Vorführung bleibt offen
  (vor „Nochmal anhören“ der Aufgabe, Prüfung M3).
- **Kästchentabelle** (`src/grid.js`): `tileTable({ head, rows: [{ label, cells: [null | { text, state }], hi }],
  family, split, cls })`: eine Zeile je Eintrag, Zahlen in Kästchen (`.tt-box`), leere Stellen als blasser
  Punkt (`.tt-dot`), Familien-Spalten hinterlegt (`.fam`), Zeile violett (`hi`), Treffer grün (`hit`), Bezug
  grün umrandet (`ref`); `split` setzt zwei Hälften nebeneinander (Hilfen; bis 380 px wieder untereinander).
- **Klaviatur**: `pianoSvg({ …, counts: [[midi, Zahl] …] })` färbt gezählte Tasten (Klasse `count`) und
  schreibt die Zahl darauf. `start: midi` (seit Welle 10, B6) beschriftet die Starttaste beim Halbtöne-Zählen
  mit „Start“ (`START_LABEL`, Klasse `kstart`, `data-start`); auf schwarzen Tasten und bei zwei Oktaven bis
  380 px (Klasse `keys-wide`) steht „S“ (`START_SHORT`; seit der Abschlussprüfung Welle 10 keine Ziffer, eine
  „0“ lud zum Mitzählen ein). Fester Satz dazu `COUNT_RULE` in `demo.js` („Stufen: Beide Noten zählen mit.
  Halbtöne: Die Starttaste („Start“, kurz „S“) zählt nicht, du zählst die Schritte.“): Hilfen der Intervalle ab Stufe 3 und
  Tonleitern 9 (bis Welle 15: 12), Vorführungen beim Wechsel zu Schritt 2. Die Starttaste ist in allen Vorführungen beschriftet,
  die Halbtöne zählen: Intervall, Ganz-/Halbtonschritt (`stepDemo`), Dur-Tonleiter (`scaleDemo`, je Schritt die
  untere Note), Tonart aus Kreuzen (`keyDemo`, letztes Kreuz), parallele Molltonart (`minorDemo`, Dur-Grundton).
- **Bis 380 px** stehen die drei Knöpfe der Vorführung und der Bildzähler in einer Zeile (seit Welle 8: kleinere
  Abstände und Schrift, `flex-wrap: nowrap`; vorher rutschte der Zähler darunter).

**Tonleitern (Welle 8).** (Stufennummern dieses Absatzes in der Zählung bis Welle 15 mit 13 Stufen; seit Welle 16 ist Stufe n die Stufe Tonleitern n − 3, Stufen 1–3 sind Tonschritte 1–3, Tabelle `RENAMED_SCHRITTE`.) Denkschritte: 1 = Bauplan (Leiste 1 1 ½ 1 1 1 ½, seit Welle 10; in Sätzen „Ganz – Ganz – Halb – Ganz – Ganz –
Ganz – Halb“ = `PLAN_TEXT`), 2 = Klaviatur (Halbtöne → Vorzeichen); bei
den Tonarten 1 = entscheidendes Vorzeichen (letztes ♯, vorletztes ♭), 2 = Halbton höher bzw. ablesen; bei Moll
1 = Terz abwärts (drei Notenstufen, Dur-Grundton = 1), 2 = drei Halbtöne abwärts. Hilfen (`level.helps`, nur die
vorhandenen Arten): Stufen 1, 2, 4, 6, 8 Klaviatur + Bauplan-Leiste (`planTable()`, Kästchentabelle mit kleinem Kopf „Stufen 1–2 … 7–8“, Zeile „Tonschritt“
(`PLAN_SHORT` 1 / ½), in der Vorführung grüne Zeile „Halbtöne“; Halbton-Spalten als `family`), Stufe 10 Klaviatur ohne Markierung + Quintenzirkel-Kästchen (`circleTable`),
Stufe 12 nur Klaviatur (Dur-Grundton in der zweigestrichenen Oktave). Vor der Antwort hebt keine Hilfe etwas
hervor. Vorführungen als reine Funktionen im Paket: `scaleDemo(tonic, clef)` (18 Bilder: Frage, 8 Stufen,
Bauplan-Leiste, 7 Schritte, Ergebnis; Berichtigung immer an der oberen Note, zu klein → ♯, zu groß → ♭, grün
`note step2`), `stepDemo(notes, i, clef)` (Kurzfassung Stufe 1 und 2, 3 + Halbtöne Bilder), `keyDemo(fifths,
clef)` (n + 3 Bilder, C- und F-Dur 3), `minorDemo(fifths)` (8 Bilder). Lerntafeln mit Vorführung tragen
`data-tl-board="scale|key|minor"` (nicht `data-demo-board`, das sucht die Intervall-Tafel). Klassen: `.tl-keys`
(Töne grün), `.tl-bracket`, `.tl-decisive`, `.keysig.step1`, `.tt-box.s1`, `.tt-plan`, `.tt-wide`.

**Notenwerte (Welle 9).** Zehn Stufen, zweischrittig (`q.steps`) 1, 4, 6, 8, Hilfen 1, 2, 4, 6, 8 (nur
`helps: ["tabelle"]` mit `helpTable` und eigener Überschrift `helpsTitle`). Denkschritte: Notenwert 1 = Kopf
(hohl/schwarz), 2 = Hals und Fähnchen; Dauer 1 = Notenwert (beim Punkt ohne den Punkt), 2 = Schläge aus der
Pyramide (beim Punkt die Hälfte dazu); Takt füllen 1 = Zählen (was fehlt bis 4), 2 = Wert wählen. Zweischrittige
Aufgaben: `display` = beide Schritte („Kopf schwarz · 1 Fähnchen → Achtelnote (½ Schlag)“), `reveal` =
„Richtig wäre: …“, `partial` je Stufe; `ok`/`bad` von Schritt 1 nennen die Antwort von Schritt 2 nie. Reine
Funktionen im Paket: `featureTable()` (Kopf | Hals | Fähnchen je Notenwert, ohne Notenbilder), `restTable()`
(woran du die Pausen erkennst; Form der ganzen und halben Pause `REST_SHAPE` = „Rechteck“; seit der
Abschlussprüfung eine Spalte „Zeichen“ mit `data-after-answer hidden`, die erst nach der Antwort erscheint;
die Rückmeldung zu Pausen nennt das Merkmal, `restFeature(e)`),
`pyramidSvg({ hit, hitBox, add, addBox, sum, dot })` (1/2/4/8/16 Kästchen, rechts die Schläge, ohne Namen; in jedem Kästchen ein Zeichen, die
Sechzehntel je Schlag zu vier gebalkt (`pyrBeamGroup`), Brüche ½ ¼ in der Grundschrift und größer (`.frac`); ein
Kästchen grün, beim Punkt ein Kästchen der Zeile darunter direkt dahinter umrandet, `dotPyr(e)`; `sum` und `dot`
als eigene Textzeilen unter der Pyramide; keine verkleinerte Fassung mehr), `countTable()` (Zählleiste
`COUNT_SYLLABLES` „1 + 2 + 3 + 4 +“ als `figure` mit dem Satz „+ heißt ‚und‘“ im Bild; die Zählsilbe „+“ als
`.nw-und`, kleiner und grau, nie in einer Zeile mit einer Rechnung – das Rechen-Plus steht nur in Rechnungen mit
„=“), `valueDemo(e)` (4 Bilder), `beatsDemo(e)` (4, mit Punkt 5), `barDemo(els, gap)` (n + 4 Bilder; Schritt 1
und 2 mit der Summenleiste `sumBarSvg` als Menge – leere Leiste, Überschrift „Summe“, Marken 0–4; im Ergebnis die
Zählzeiten unter den Noten, die Zählleiste `countBarSvg` mit `countLabels(els)` und die Zeit des eingesetzten
Werts als grüner Streifen unter den Feldern, die Erklärung `COUNT_EXPLAIN` im Bild und der Satz
`gapSentence(els, gap)` als `result.note` der Ergebniskarte). `barSvg(els, gap, filled, { mark, counts })` färbt
ein Zeichen violett bzw. setzt die Zählzeiten unter die Zeichen.
Zählzeiten (Welle 10, Sandra 24.11.2026; `countSyllables`, `countLabelText`, `countMarks`): gezählt in Achteln
„1 + 2 + 3 + 4 +“. Je Zeichen (Einsatz a, Ende b in Achteln): (1) beginnt es genau auf einer Silbe, steht diese
darunter – bei einer Note ohne, bei einer Pause mit Klammern; eine Sechzehntel zwischen zwei Silben bekommt keine;
(2) jede Schlagzahl mit a < Schlag < b folgt in Klammern (gehaltene „+“ nicht). Halbe auf 1 „1 (2)“, punktierte
Viertel „1 (2)“, Viertelpause auf 3 „(3)“, Achtelpause auf „+“ „(+)“, ganze Note „1 (2) (3) (4)“; jede Schlagzahl
steht genau einmal im Takt. Die erste Silbe mittig unter Kopf bzw. Pause, weitere im Abstand `COUNT_STEP` (22)
rechts; Grundlinie `COUNT_Y` = 116 (Halsende und Balken bei 100, gemessen: Abstand der Schriftbox ≥ 2, der
Ziffern etwa 6; Zeilenhöhe bleibt 122). Nur nach der Antwort (`revealSvg` der Stufen 8/9) und im Ergebnis der
Vorführung 3, nie im Fragebild. Die Zählleiste im Ergebnis setzt alle acht Silben, ohne Klammern nur dort, wo eine
Note beginnt. Wortlaut der Dauer (Welle 11, W1): Jede Frage nach der Dauer heißt `beatsPrompt(e)` – „Wie viele
Schläge dauert diese Note? (1 Schlag = 1 Viertelnote = 2 Achtelnoten)“ bzw. „… diese Pause? …“ (`BEAT_UNIT`,
geschützte Leerzeichen, umbrechen darf sie nur vor dem zweiten „=“; „= 2 Achtelnoten“ seit der Korrektur iPhone,
Entscheidung Sandra 10.12.2026); Hinweise und Lerntafel nennen `BEAT_RULE`. Die Hinweise der Stufen 1–3 enden mit `BEAT_NOTE`
(„Die Rückmeldung nennt auch die Dauer (1 Schlag = 1 Viertelnote = 2 Achtelnoten).“), das erste Bild der Vorführung fragt wie die Aufgabe. In den Stufen 1–3 stehen Rückmeldungen und Vorführung 1
mit „(dauert ½ Schlag)“ (`DAUERT`), in den Stufen 5, 7, 9 „Achtelnote = ½ Schlag“. Nach jeder Frage nach der
Dauer (Stufen 4, 5, 6, 7, 10) hängen `display`, `reveal` und `partial` bei Achteln und Sechzehnteln (Note, Pause, ohne
Punkt) den Satz `bridgeOf(e)` an: „Zwei Achtel füllen einen Schlag.“ bzw. „Vier Sechzehntel füllen einen Schlag.“
(aus `beats` und `valueName` gebildet; Korrektur iPhone, Entscheidung Sandra 10.12.2026) und setzen `q.waitOk`. Seit
Welle 15 G (C1 der Prüfung) nicht nach der punktierten Achtel (`bridgeOf` → `""`, kein `q.waitOk`; „Richtig!
Punktierte Achtelnote = ¾ Schlag“ mit 41 Zeichen zählt wieder in `okTextsMax`, Stufe 7 und 10 laufen dort weiter). „Schläge im 4/4-Takt“ kommt in
keinem Text mehr vor; „Ein 4/4-Takt hat vier Schläge“ bleibt dort, wo der ganze Takt gemeint ist (Stufen 8, 9).
Stufe 6: Frage `PROMPT_6` und Texte nach Schritt 1 gleich mit und ohne Punkt; den Punkt nennt erst `dotWay`.
Balken (Welle 10): `beamGroups(els)` rechnet aus den Einsatzzeiten (`onsetsOf`) die Gruppen – nur Achtel und
Sechzehntel, die im selben Schlag aufeinander folgen (`BEAM_UNIT` = 1 Schlag, Sandra: je Schlag 2 + 2 auch in
„2 8 8 8 8“), nie über eine Pause oder Schlaggrenze; eine einzelne Achtel behält das Fähnchen.
`secondaryBeams(els, group)` gibt die Sechzehntel-Bereiche für den zweiten Balken, `needsStub` erkennt Gruppen,
die einen Teilbalken bräuchten (kommt in `BARS` nicht vor, Test). `barBeams(els, gap, filled)`: In der Aufgabe
fehlt die Gruppe mit der Lücke (dort Fähnchen, der Balken verriete den Wert), in der Auflösung und im Ergebnis
der Vorführung stehen alle Gruppen. Die Abstände bleiben gleich. Die Lerntafel „Notenwerte und Pausen“ zeigt
`beamPictureSvg` („mit Fähnchen = mit Balken“, `BEAM_PICTURES`), die Hilfen der Stufe 8 den Satz `HELP_TEXT_BEAM`. Lerntafeln mit
Vorführung tragen `data-nw-board="value|beats|bar"`. Klassen: `.nw-ring` (Rahmen über der Note), `.nw-s1`/`.nw-s2`
(Zeichen in der Farbe des Schritts), `.nw-pyr*`, `.nw-sum*`, `.nw-seg`, `.nw-rests`, `.nw-und`, `.nw-cnt`,
`.nw-count-fig`, `.demo-result-note`; `tileTable({ blank })` setzt ein Zeichen in leere Felder („–“ in Stufe 1).

**Noten lesen (Welle 12).** 15 Stufen (`noten-1` … `-15`), zweischrittig mit Hilfen (`helps: ["tabelle"]` mit
`helpTable`, `helpText`, `helpsTitle`) und Vorführung 1, 2, 4, 6, 7, 9, 11, 13; ohne Hilfen einschrittig 3, 5, 8, 10,
12, 14, 15 („Wie heißt die Note?“). Vorräte (`VORRAT`): Violinschlüssel Linien 5, Zwischenräume 4, Zeile 9, über und
unter der Zeile 4 (d', c', g'', a''), mit Hilfslinien 13 (c' bis a''); Bassschlüssel genauso (außerhalb F, E, h, c';
E bis c'); Vorzeichen je Schlüssel 8 (Violinschlüssel fis' cis'' gis' dis'' · b' es'' as' des'', Bassschlüssel fis cis
gis dis · B es as des, alle in der Zeile); „Alles gemischt“ 42 (Stufen 5, 10, 12, 14). Namensraster (`acc`) in 11–15.
Drei Arten von Denkschritten (`ARTEN`, Marken `SCHRITTE` in `noten-lage.js`):
- Lage → Name (1, 2, 6, 7): Schritt 1 Auswahl „1.“ … „5.“ bzw. „1.“ … „4.“ (`LAGE_PROMPT`, `LAGE_CHOICES`, Ziffern),
  Schritt 2 `note: "letters"` (`lageNamePrompt(ort)`).
- Bezugston → Zählen (4, 9): Schritt 1 `note: "letters"` – die nächstgelegene (äußere) Linie der Zeile (`BEZUG_PROMPT`;
  Violinschlüssel E bzw. F, Bassschlüssel G bzw. A), Schritt 2 `note: "letters"` (`zaehlPrompt(ref)`).
- Stammton → Vorzeichen (11, 13): Schritt 1 `note: "letters"` (`STAMM_PROMPT`), Schritt 2 `note: "names"`
  (`vzPrompt(st)`, Namensraster oder getippter Name).
Seit der Korrektur nach der Prüfung Welle 12 (J-B3) nennt die Frage von Schritt 2 das Ergebnis von Schritt 1
(`lageNamePrompt` „4. Linie – wie heißt die Note?“, `zaehlPrompt` „Zähle vom E weiter: Wie heißt die Note?“,
`vzPrompt` „Stammton F – und mit dem Vorzeichen?“), nie die Antwort von Schritt 2.
Die Texte nach Schritt 1 (`ok`/`bad`) nennen nie die Antwort von Schritt 2 (auch keinen Spruch); `display` nennt
beide Schritte („2. Linie → G (g')“, „unterste Linie E · abwärts E – D – C → C (c')“, „Stammton H · ♭ erniedrigt →
B (b')“), `partial` ebenso. `reveal`/`revealParts` sind in allen 15 Stufen dieselbe Auflösung (`revealText`, siehe
Merksprüche), außerhalb der Zeile mit dem Zählweg (`zaehlWeg`). Nach der Antwort zeigt `q.revealSvg` der
zweischrittigen Stufen Schritt 1 violett an der Zeile (Linie, Zwischenraum bzw. Bezugslinie) und darunter beide
Schritte als Beschriftung: Lage-Stufen (1, 2, 6, 7) „5. Linie → F“ ohne Wort des Merkspruchs (Sandra, 10.12.2026,
Korrektur iPhone; vorher „5. Linie · „Fleiß“ → F“ mit `merkPfeil`/`WORT_MAX`, entfallen), die übrigen „Teil 1 · Teil 2“
(`marks`, `sep`). Der Spruch steht in Merkleiste, Vorführung und Rückmeldung bei falscher Antwort. `keysHint`
in 1, 2, 6, 7 (Ziffer, dann Buchstabe), 11 und 13 (Buchstabe, dann Name tippen); 4 und 9 behalten den üblichen
Hinweis. Die Stufen mit Hilfen warten auf „Nächste Aufgabe“; die übrigen laufen nach „richtig“ von selbst weiter.
Rechenkern `noten-lage.js` (rein, aus `staffPos`, `dia`, `fromDia`): `lage(n, clef)` (`{ pos, art, nr }`, Linie 1–5,
Zwischenraum 1–4 von unten, sonst `"unter"`/`"ueber"`), `bezug(n, clef)` (`{ linie, ref, richtung, weg }`, nur
außerhalb der Zeile), `stammton(n)`, `displayName(n)`, `dasName(n)` (Name mit Artikel im Satz, große Oktave „das
große G“; seit Schritt 7), `lageText`, `spruchId`. Hilfen (`noten-hilfen.js`, für jede Aufgabe einer Stufe gleich,
ohne Hervorhebung): `merkleiste(clef, art, state)` (senkrecht wie die Zeile, oben die höchste Stelle, Lage violett,
Anfangsbuchstabe grün; an der 2. bzw. 4. Linie der Bezugston des Schlüssels g' bzw. f, `SCHLUESSEL_BEZUG`; eigener
Spruch mit `esc`), `namensleiste(clef, state)` („C D E F G A H C“ mit „← tiefer“ / „höher →“, darunter „Linien von
unten: <Spruch>“), `vorzeichenRegel()` (`REGEL`: ♯ „-is“, ♭ „-es“, aber Es, As, B; darunter eine Oktave Klaviatur
ohne Markierung, `REGEL_KLAVIATUR`). Klassen der Hilfen `nl-reihe`, `nl-endung`, `nl-regel-keys` (nicht die
Klassen der Vorführung; ein Test liest den CSS-Abschnitt). Vorführungen (`noten-demo.js`, je höchstens 5 Bilder):
`lageDemo(q)` „So liest du eine Note“ (Nummern der Linien/Zwischenräume, dann der Merkspruch aus `q.spruch` mit dem
Wort der Stelle grün), `zaehlDemo(ref, n, clef)` „So zählst du vom Bezugston“ (Bezugslinie violett, dann die Stellen
nacheinander mit Namen; gezählt wird mit Namen, nicht mit Zahlen), `vorzeichenDemo(n, clef)` „So liest du eine Note
mit Vorzeichen“ (Rahmen um den Kopf, dann um das Zeichen; eine Oktave Klaviatur, Stammton violett, Note mit
Vorzeichen grün). Jedes Teil der Bühne hat ein `order` (unter 600 px ist die Bühne `display: contents`). Lerntafeln
im Reiter „Tonhöhen“ je Schlüssel (`TAFELN`, `BEISPIELE`, `boards`): So liest du eine Note · Merkhilfen · So zählst
du vom Bezugston · Vorzeichen ♯ und ♭ (`vorzeichenTafel`: Regel und die 21 Namen als Tabelle „ohne · mit ♯ · mit ♭“,
darunter seit Welle Kadenz (AP 3) in beiden Schlüsseln der Satz `B_FUER_H` „In manchen Liederbüchern steht B für H …“;
ab AP 4 liest ihn auch die Tafel „So liest du ein Akkordsymbol“) · So liest du
eine Note mit Vorzeichen; Tafeln mit Vorführung tragen `data-nl-board="lage|zaehlen|vorzeichen"`, die Tafel mit
`spruch: true` wird nach einer neuen Wahl des Spruchs neu aufgesetzt.

**Dreiklänge (Welle 13).** Paket `dreiklang` mit 16 Stufen (`dreiklang-1` … `-16`; ersetzt `akkorde`, siehe
„Fortschritt“), je ein Paar aus einer Stufe mit Hilfen (ungerade, zweischrittig, `twoSteps`, Untertitel „· zwei
Schritte · mit Hilfen“, warten auf „Nächste Aufgabe“) und einer ohne (gerade, einschrittig): Dur oder Moll (1/2),
Vier Dreiklangstypen (3/4), Umkehrungen (5/6), Grundton bestimmen (7/8, Stufe 8 mit Namensraster), Stufendreiklänge
in Dur (9/10), Dominantseptakkord aufbauen (11, Namensraster in beiden Schritten) und „Welcher Ton fehlt?“ (12),
Akkordsymbol und Tonart (13/14; 14 gemischt: Akkord in Noten → Tonart, oder nur das Symbol → „Welche Töne hat E7?“),
Umkehrungen des Dominantseptakkords (15/16). Die zwei Denkschritte (`q.steps`): Terzen → Name (1, 3), Intervalle über
dem tiefsten Ton → Stellung (5), Terzen schichten → Grundton (7) bzw. Stellung (15), Stufe → Dreiklang (9), V. Stufe →
dritte Terz (11), Akkordsymbol → Tonart (13). Texte nach Schritt 1 nennen nie die Antwort von Schritt 2; die Frage von
Schritt 2 nennt das Ergebnis von Schritt 1; `display`, `reveal` und `partial` nennen den Weg, auch in den Stufen ohne
Hilfen. Knöpfe mit Namen bzw. Symbolen stehen in der Reihenfolge der Stammtöne (nie in der Reihenfolge der Noten im
Bild). Ab Schritt 2 der Stufen 7 und 15 steht neben dem Akkord die Schichtung in Terzen (`schichtungSvg(notes, clef)`
über `q.steps[1].svg`, violett, Marke „in Terzen“ = `SCHICHTUNG_MARKE` ab `MARKE_X` über dem linken Rand der Köpfe);
Stufe 11 beginnt mit leerer Zeile, ab Schritt 2 steht der Dur-Dreiklang da. Das Akkordsymbol über der Zeile
(`symbolSvg`) steht in der Auflösung der Stufe 11 und in Frage und Auflösung der Stufe 14, Art „Symbol“ – sonst nie
(in Stufe 13 ist es die Antwort von Schritt 1). Rechenkern `dreiklang-kern.js` (rein, alles aus `music.js` gerechnet):
`vorrat(no, vz)` (Vorräte bei vz 4: 46, 78, 138 Dreiklänge bzw. Akkorde in 1–8; 126 in 9/10, 18 in 11/13, 72 in 12,
15, 16, 27 in 14; die Stufen 9 bis 16 = `STUFEN_MIT_VZ` aus den Dur-Tonarten bis vz Vorzeichen, `tonarten(vz)`;
jeder Eintrag mit `key` und `task` = `key` ohne Schlüssel, `pick` nimmt nach einer Aufgabe nie denselben `task`),
`terzen`, `terzenText` („groß – klein – klein“), `schichtung`, `reihenfolgen`, `ueberBass`, `stellung`, `d7(k)`,
`symbol(root)` („G7“, deutsch: H7, B7), `tonartVon`, `tonartKnoepfe(k, rand, vz)` (vier Nachbarn im Quintenzirkel innerhalb der Tonarten-Auswahl, mit der Dur-Tonart auf dem Grundton des Akkords), `statOf(no,
item)`; Namen `INVERSION_LABELS`, `D7_LABELS`, `D7_STELLUNGEN`, `DEGREE_TYPES`, `triadLabel`. Hilfen
(`dreiklang-hilfen.js`, für jede Aufgabe einer Stufe gleich, ohne Hervorhebung, Klassen `dk-hilfe-`): `terzTabelle`,
`typenTabelle(types)`, `stellungTabelle`, `terzenreihe`, `stufenTabelle` (gedreht, Hauptstufen I, IV, V hinterlegt),
`symbolZeile`, `d7TerzenZeile`, `d7StellungTabelle`, seit Welle Kadenz (AP 3) `leittonHilfe` (`<details
class="dk-hilfe-leitton">`, zu Beginn zugeklappt, Titel `LEITTON_TITEL` „Noch ein Weg: der Leitton“, Text `LEITTON_SATZ`
und `LEITTON_ZUSATZ`, ohne Tonart, Symbol oder Ton; nur in der Hilfe der Stufe 13 nach `symbolZeile`, helpText von 13
unverändert; das innere `<details>` löst kein `toggle` am äußeren `.helps` aus); die Klaviatur der Stufe 11 markiert nur den Grundton der Tonart
(`q.helpOctaves` 3, `q.helpFit` bis zur Septime, siehe Engine). Vorführungen (`dreiklang-demo.js`, je höchstens 5
bzw. 6 Bilder, Marken im SVG der Notenzeile, Klassen `dk-demo-`): `terzenDemo`, `stellungDemo`, `grundtonDemo`,
`stufenDemo`, `d7Demo`, `symbolDemo`, `d7StellungDemo`; Ringe um einen Kopf über seine Lage im Satz (`kopfX` mit
`headSides`, nie über das x der Säule); im Ergebnis erklingt der Akkord zusammen (`together`). Lerntafeln im Reiter
„Dreiklänge“ je Schlüssel (`TAFELN`, `boards()`): So erkennst du den Dreiklang · Dreiklangstypen · So erkennst du die
Stellung · So findest du den Grundton · Stufendreiklänge in Dur · So baust du einen Dominantseptakkord ·
Akkordsymbole (folgt `vz`) · Umkehrungen des Dominantseptakkords; dazu ohne Schlüssel der Ring „Quintenzirkel“.
Tafeln mit Vorführung tragen `data-dk-board`. CSS in vier Abschnitten „Dreiklänge: Schritte / Hilfen / Vorführung /
Notensatz“ (`dk-schritt-`, `dk-hilfe-`, `dk-demo-`, `dk-satz-`; ein Test lässt in jedem Abschnitt nur seinen Vorsatz
zu, im Notensatz dazu die vorhandenen Klassen `chord`, `ledger`, `acc`, `note`). Titel mit „Dominantseptakkord“ tragen ein weiches Trennzeichen (`Dominant\u00adseptakkord`): Texte, die einen
Titel nennen, über `level.title` bilden, nie mit einem hingeschriebenen Wort vergleichen.

**Hören (Welle 14).** Paket `hoeren`, 10 Stufen in fünf Paaren (mit Hilfen → ohne): 1/2 Ganz- oder Halbtonschritt (22
Aufgaben), 3/4 Rhythmus hören (21 bzw. 99 Takte; ohne Noten über die Taktmitte, in Stufe 4 ohne zwei Viertelpausen
auf 1–2 bzw. 3–4 und ohne Ein-Ton-Takte, Entscheidungen Sandra vor AP 4), 5/6 Intervalle bis zur Quinte (71), 7/8
groß, klein, rein (71), 9/10 Dur oder Moll (23, Violinschlüssel-Vorrat von `dreiklang-1`). Alle Stufen `hear: true`,
`input: "choices"`, `autoNext: false`; nur Violinschlüssel-Lage (tiefster Ton c' bis h'; Handy-Lautsprecher). Vor der
Antwort zeigt die Zeile keine Noten (`leereZeile()`, Alt-Text „Notenzeile ohne Noten – hör zu“), nach der Antwort
die Noten der Aufgabe (`revealOf`). Denkschritte: 3 Töne zählen (Knöpfe fest „4 · 5 · 6 · 7“ =
`TONZAHL_KNOEPFE` = `tonZahlKnoepfe(vorrat(3))`, die Tonzahlen des Vorrats; Korrektur M4) → Rhythmus A · B · C (die drei Takte erst ab
Schritt 2 über `steps[1].svg`, beschnitten mit `taktWahlSvg(items, { knapp: true })`), 7 Abstand → klein oder groß
(Quarte/Quinte einschrittig mit „reine …“), 9 untere Terz (Knöpfe „kleine Terz · große Terz“, klingt nur Grundton
und Terz) → Dur · Moll (klingt der Dreiklang). Rhythmus auf h' (`RHYTHMUS_TON` = `PITCH` der Notenwerte), Tempo 100
(`BEAT_MS`), Vorzähler 4 Klicks, Grundschlag (`pulse`). Ablenker im Rhythmus: gleich viele Töne, andere Einsätze
(`ablenker`), Reihenfolge A, B, C zufällig; die Aufgabe trägt die drei Takte in `q.takte` (der gehörte ist `q.item`,
sein Buchstabe `q.answer`). Nie dieselbe Aufgabe direkt hintereinander, verglichen über das, was man hört
(`klangKey`: Cis–Dis klingt wie Des–Es). Hilfen (`hoeren-hilfen.js`, Klassen `hr-hilfe-`): Hörbeispiele über c'
(liegt die Aufgabe auf c', über g'; `beispielStart`), Stufe 1 dazu die Klaviatur (nach der Antwort markiert), 3
Vorzähler und Grundschlag allein und die Zählleiste, 5/7 Tabellen mit Halbtönen und ▶, 9 große und kleine Terz,
C-Dur und c-Moll und die Typen-Tabelle aus „Dreiklänge“. Wortlaut zu Dur und Moll: nur die Terz-Regel (kein „hell“,
„fröhlich“; Test). Vorführungen (`hoeren-demo.js`, Klassen `hr-demo-`, je vier Bilder): `intervallDemo(item)`
(Stufen gezählt, Halbtöne auf der Klaviatur, Ergebnis nacheinander, dann zusammen), `durMollDemo(item)` (Bild 1
zusammen, dann nacheinander; Klammer um die untere Terz über `kopfX`; Bild 3 „In Grundstellung: große Terz unten →
Dur“ bzw. „… kleine Terz unten → Moll“, die Regel mit geschützten Leerzeichen), `rhythmusDemo(item, takte)` (Ringe an den
Einsätzen über `layoutBar`/`elementCenter`, die drei Notenbilder mit Rahmen, Zählleiste im Ergebnis). Die Vorführungen
lesen `q.item`; die Rhythmus-Vorführung nach der Antwort dazu `q.takte` und zeigt die A/B/C der eben gelösten Aufgabe
mit deren Buchstaben (Entscheidung Sandra nach M3, `wahlOf`); als Lerntafel ohne Aufgabe ein festes Beispiel („4 8 8
2“ als B, Ablenker aus dem Kern mit festem Zufall, `demoTakte`). Sieben Lerntafeln im Reiter „Hören“ (`TAFELN`,
`boards()`): Ganz- und Halbtonschritt hören · Intervalle bis zur Quinte · So hörst du ein Intervall · Dur und Moll · So
hörst du Dur und Moll · Grundschlag und Rhythmus · So hörst du einen Rhythmus. Voraussetzungen und Kasten wie überall
(Kasten: die Stufen 2, 4, 6, 8, 10). CSS in vier Abschnitten „Hören: Baukasten / Schritte / Hilfen / Vorführung“
(`hr-bk-`, `hr-schritt-`, `hr-hilfe-`, `hr-demo-`) als Block direkt vor „Lehrkräfte: Tonarten“. Zahlen der App
seitdem: 74 Stufen, höchstens 222 Sterne, Karteikasten 37 Stufen; seit Welle Kadenz (AP 6, Paket „Kadenz und
Akkordsymbole“ mit 8 Stufen): 82 Stufen, höchstens 246 Sterne, Karteikasten 41 Stufen.

## Merksprüche (`src/sprueche.js`, seit Welle 10)

Rein, ohne DOM, getestet in `test/sprueche.test.js`. `MERKHILFEN` je Kennung `{ wofuer, buchstaben, reihe,
vorschlaege }` (Vorschläge laut KONZEPT-gehirngerecht, Sandra 20. und 24.11.2026; der erste ist die
Voreinstellung): `violin-linien` „Es Geht Hurtig Durch Fleiß“, `violin-raeume` „Fritz Aß Citronen-Eis“,
`bass-linien` „Gute Hunde Dürfen Fast Alles“, `bass-raeume` „Alle Clowns Essen Gern“, `kreuze` (drei
Vorschläge), `kreuz-tonarten` „Geh Du Alter Esel Hole Fische“, `be-tonarten` „Frische Brezen Essen Asse Des
Gesangs“; `bes` (Reihenfolge der Be) ist abgeleitet (`von: "be-tonarten"`, ohne das erste Wort, keine eigene
Wahl). Nicht abgedeckt: siebte Tonart (Cis-/Ces-Dur) und sechstes/siebtes Be (Ces, Fes); dort zeigt die App die
Reihe selbst.

- `initials(text)`: Wörter an Leerzeichen und Bindestrichen getrennt, Apostroph gehört zum Wort, Umlaute bleiben
  Umlaute; gerechnet wird in NFC (zerlegte Umlaute aus eingefügtem Text).
- `checkSpruch(id, text)` → `{ ok, soll, ist, stelle, grund }`, `meldung(r)` („Das 3. Wort muss mit H
  beginnen.“, „Es fehlen 2 Wörter.“), `SPRUCH_MAX` = 80.
- `aktiv(state, id)` (Nummer oder `"eigen"`), `spruch(state, id)` (geltender Spruch), `wortZu(state, id, i)`,
  `waehle(state, id, n)`, `setzeEigen(state, id, text)` (speichert nur gültige Sprüche).
- HTML: `esc`, `showHtml(state, id)` (`<span data-spruch-show>`, `learn.js` frischt die Stelle nach einer Wahl
  per `textContent` auf, `refreshSprueche`), `wahlHtml(state, id)` (Optionsfelder je Vorschlag, „Eigener Spruch“
  mit Feld und `aria-live`-Meldung; verdrahtet in `learn.js` `wireSprueche`). Der eigene Text kommt vom Kind und
  wird überall als Text eingesetzt (`textContent` bzw. `esc`), nie als HTML (Test mit `<b>` und `&`).
- Gewählt wird in „Lernen“: Tafel „Merkhilfen“ je Schlüssel und Tafel „Quintenzirkel“ der Tonleitern (Kreuze,
  ♯-Tonarten, ♭-Tonarten). Angezeigt in den Hinweisen Noten lesen 1, 2, 6, 7 (seit Welle 12; vorher 1, 2, 4, 5), in
  deren Hilfen (Merkleiste) und Vorführung (`q.spruch`), in den Hilfen 4 und 9 (Namensleiste), der Rückmeldung „Noten lesen“, Hinweis
  und Hilfen Tonleitern 5, 7, 8 (bis Welle 15: 8, 10, 11; Startkarte 7 mit der ganzen Reihe Fis … His / B … Fes, aus `music.js`
  abgeleitet, seit 26.11.2026 zum Aufklappen „Reihenfolge der Vorzeichen“ über `level.hintMore`) und der Ring-Tafel „Quintenzirkel“ der Dreiklänge (mit Leserichtung). Dafür dürfen `level.hint`
  und `level.helpText` Funktionen `(ctx) => Text` sein (`engine.textOf`), und `card.render(ctx)` bekommt
  `{ state }`.
- „Noten lesen“ (B3): Frage „Wie heißt die Note?“ (`PROMPT`); Rückmeldung daneben `revealText(n, clef, state)`:
  Name, Lage aus `lageText(n, clef)` (aus `staffPos`, Lagen −2 bis 10, weiter außen mit der Zahl der
  Hilfslinien) und bei Linien/Zwischenräumen ohne Vorzeichen der gewählte Spruch (`spruchId`), z. B. „Das war
  ein G (g') – 2. Linie von unten (Es Geht Hurtig Durch Fleiß).“; bei Vorzeichen „…, mit ♭: aus H wird B“
  ohne Spruch; große Oktave „G (großes G)“ (`displayName`); seit Welle 12 außerhalb der Zeile mit dem Zählweg
  („Das war ein C (c') – auf der Hilfslinie unter der Zeile (von der untersten Linie abwärts: E – D – C).“). Seit der Abschlussprüfung dazu `revealParts` (Teile
  `{ t, mark }`, Wort zur Stelle aus `teileZu` in `sprueche.js`): Die Engine (`feedbackParts`, `setFeedback`)
  setzt die Teile per `textContent`, das Wort des Spruchs zur Stelle der Note in `<b class="fb-mark">`
  (unterstrichen); nie HTML aus dem Text des Kindes. `statKey`, Prüfung und adaptive Auswahl unverändert.

## Liedanfänge (`src/lieder.js`, seit Welle „Liedanfänge“, AP 1)

Rein, ohne DOM, liest nur `music.js`, getestet in `test/lieder.test.js` (PLAN Welle „Liedanfänge“, Abschnitte 2 und 6).
Stand AP 5: Daten und das Spielstand-Feld `lieder` (eigene Beispiele, siehe Fortschritt und Sicherungsdatei); das HTML
steht in `packs/hoeren-lieder.js` (unten), eingehängt seit AP 4 (`hoeren.js`, `views/learn.js`); Prüfskripte seit AP 5
(`ueberlauf.mjs`, `pruefung.mjs`, siehe Tests).

- `PLAETZE`: 24 eingefrorene Plätze `{ id, halbtoene, richtung: "auf" | "ab", stufen, qualitaet, name, gruppe:
  "quinte" | "weiter" }` in fester Reihenfolge (`"1-auf"`, `"1-ab"` … `"12-ab"`). Stufen und Qualität als feste
  Tabelle (1 → kleine Sekunde … 12 → reine Oktave; `semitonesFor(stufen, qualitaet)` = `halbtoene`); 6 Halbtöne heißen
  „Tritonus“ (aufwärts übermäßige Quarte, abwärts verminderte Quinte). `name` = `intervalLabel` bzw. „Tritonus“ +
  „aufwärts“/„abwärts“. Gruppe „quinte“ = 1, 2, 3, 4, 5, 7 Halbtöne.
- `ALLE_LIEDER` (seit AP 4; bis AP 3 hieß diese Liste `LIEDER`): 36 eingefrorene Datenzeilen `{ id, platz, titel, text: [davor, markiert, danach] | null, stelle | null,
  toene: [Noten], paar, vermerk: null | "gleich" | "zweites" | "zeile1" | "zeile3", quelle: "dw:<oldid>" }`
  (genau eines von `text` und `stelle`; `paar` = Index des ersten Tons des Intervalls; `id` steht nie im Spielstand).
  35 Lieder auf 17 Plätzen, 7 Plätze leer. Jede Zeile steht mit Permalink in `docs/LIEDANFAENGE.md`; ein Test bindet
  Doku und Code Zeile für Zeile und rechnet Halbtöne und Richtung jedes Paars aus `music.js` nach.
- `ZURUECKGESTELLT` (seit AP 4, vorsichtige Variante): `["happy-birthday", "zarathustra"]` – Gemeinfreiheit nur
  recherchiert, Sandra entscheidet (Frage auf `URLAUB/FRAGEN.md`). `LIEDER` = `ALLE_LIEDER` ohne diese Einträge
  (eingefroren, dieselben Objekte): was die App zeigt und spielt – 34 Einträge, 33 Titel, 16 Plätze mit Lied, 8 leer
  (die 7 der Liste und 12-auf). `liederVon`/`erstesLied` lesen `LIEDER`. Zurück zum Plan: die Liste leeren.
- `liederVon(platz)`, `erstesLied(platz)`, `platzVon(halbtoene, richtung)` (Platz oder `null`), `paarVon(lied)`,
  `toeneAb(lied, start)` (versetzt so, dass der erste Ton des Paars `start` ist, über `spell`; `null` bei
  Doppelvorzeichen).
- Konstanten `LIED_MAX` 60, `LIED_JE_PLATZ` 3 (Grenzen der eigenen Beispiele, ab AP 2), `PLATZ_ID` (Form der Kennung).
- Seit AP 2 am Spielstand (nur `state.lieder`, Parameter heißt `state`): `eigeneOf(state, platz)` (einzige Lesefunktion
  für die Ansicht – `sicherung.mergeImport` und `backupText` kopieren das Feld als Ganzes, `store.reset` behält nur
  die brauchbaren Plätze über `brauchbareLieder`; Nachprüfung edbc125, N2);
  Array des Platzes, eingefroren, unbrauchbare Einträge übersprungen; ohne Feld/Platz `KEINE_EIGENEN`, ein eingefrorenes
  leeres Array), `fuegeHinzu(state, platz, text)` → `{ ok, grund, text }` (`grund` `null` | `"platz"` | `"leer"` |
  `"lang"` | `"zeichen"` | `"doppelt"` | `"voll"`, in dieser Reihenfolge geprüft; gespeichert wird der Text mit Leerraum
  innen zu einem Leerzeichen, ohne Rand, in NFC; abgelehnt ändert nichts) und `entferne(state, platz, index)` →
  `true`/`false` (leerer Platz verliert den Schlüssel, ohne Beispiel verschwindet das Feld) – die einzigen Schreibwege,
  die neuen Inhalt schreiben (übernommen, nicht neu geschrieben wird das Feld außerdem von `store.reset`, das nur die
  brauchbaren Plätze behält, und von `sicherung.mergeImport`, das es aus der Datei nimmt; Quelltext-Test C6 in
  `test/lieder.test.js` über alle `src/**/*.js`). Fremde oder unbrauchbare Plätze (Schlüssel nicht nach `PLATZ_ID`,
  Liste nicht nach `listeOk`) übernehmen `reset` und jedes erfolgreiche `fuegeHinzu` und `entferne` nicht
  (`brauchbareLieder(m)`, Prüfung Fable AP 2, C4); ein abgelehntes `fuegeHinzu` oder `entferne` ändert nichts, auch
  keinen fremden Platz (Nachprüfung edbc125, N3); `entferne` behält vom Platz höchstens `LIED_JE_PLATZ` Texte (die
  ersten; N1); `liedTextOk`/`listeOk` sind die Form je Text bzw. Platz, eine Quelle auch für
  `sicherung.FELD_OK.lieder`. `zeichenOk(text)` (keine Steuerzeichen `\p{Cc}`,
  keine Richtungs-Steuerzeichen U+202A–U+202E, U+2066–U+2069, keine einzelnen Surrogate; auch von `sicherung.js`
  benutzt); `MELDUNG_EIGEN`, `meldungEigen(r)` (Texte T12, Entwurf; `""` bei `"platz"` und `entferne` = false),
  `GRUENDE`. `fuegeHinzu` liest weder `LIEDER` noch Töne (T14, Z13).
- In `sw.js` (`PRECACHE`) und `mebis-paket.js` (`PAKET_DATEIEN`) direkt nach `./src/klasse.js`.

### HTML der Liedanfänge (`src/packs/hoeren-lieder.js`, seit Welle „Liedanfänge“, AP 3)

Rein, ohne DOM; liest `music.js`, `lieder.js`, aus `hoeren-hilfen.js` `playBtn`, `ariaOf`, `bisText`, `beispielStart`,
`PLAY`, `GROSS_REIN`, aus `hoeren-kern.js` `IV`, `IV_KEYS`, `paarText`, `halbtoeneText`, `esc` aus `sprueche.js` und
`schreibbar` aus `scorm.js`. Klassen nur `lied-…` (CSS-Abschnitt „Liedanfänge“ nach „Kadenz“, vor „Hören 2:
Vorführung“). Getestet in `test/packs/hoeren-lieder.test.js`. Seit AP 4 eingehängt: `hoeren.js` `learn` (die Tafel an
vierter Stelle, nach „So hörst du ein Intervall“) und `helpsOf` (`helpTable` der Stufen 5 und 7 = `hilfeHtml(no, item)
+ liedBlock(no, item, ctx.state)`; für 1, 3, 9 liefert `liedBlock` `""`), `views/learn.js` `wireLieder`.
- Seit AP 4: `eigeneAn(mebisModus, liederInMebis = scorm.LIEDER_IN_MEBIS)` – bietet die Tafel eigene Beispiele an?
  ohne mebis-Modus immer, im mebis-Modus nur mit `true`. `tafelKontext(state, mebis, liederInMebis)` → `{ state,
  speicher, eigene }` aus `ctx.mebis` (`{ sitzung, klasse }` oder `null`; `speicher` über `speicherVon(!!mebis,
  mebis.sitzung.status)` wie `views/sichern.js` `mebisSpeichert`, bei jedem Aufruf neu). `tafelHtml(state, { eigene:
  false })`: kein Bereich „Deine Beispiele“ (kein Feld, keine Knöpfe, kein eigener Text), ein leerer Platz nur mit T21
  („Hier steht kein Lied.“), statt T14 und T15/T15-mebis der Satz T22; `eigene` fehlend oder anders als `false` → wie
  bisher. Texte `TEXTE.leerOhneEigene` (T21), `TEXTE.ohneEigene` (T22).
- Seit der Prüfung AP 4 (B1): `setzeMebisModus(an)` / `mebisModusGesetzt()` – Modus der Seite für den Block der Hilfen,
  einmal gesetzt von `app.js` aus `MEBIS` (Voreinstellung: kein mebis-Modus). `liedBlock(no, item, state, eigene =
  eigeneAn(Modus))`: mit `eigene` false keine eigenen Beispiele (Stand ungelesen) und Fuß T24 „Mehr Lieder: Lernen →
  Hören.“ (`TEXTE.blockFussOhneEigene`) statt T18. „Eigenes Beispiel“ und „Hinzufügen“ tragen `aria-describedby` auf
  den Namen des Platzes (C6).

- `liedTafel()` → Lerntafel `{ title: "Liedanfänge als Merkhilfe", render(c) }` (kein `mount`, kein `clef`);
  `render()`, `render({})` liefern die Tafel ohne eigene Beispiele; `c` = `{ state, speicher, eigene }`
  (`tafelKontext`).
- `tafelHtml(state, opts)`: Einleitung (T2), Satz zum Klang (T3), Gruppe „Bis zur Quinte“ (12 Plätze, 1–5 und 7
  Halbtöne) offen, „Weitere Intervalle“ (12 Plätze; 6 und 8–12 Halbtöne) im zugeklappten `<details>`, darunter T14 und der Satz zum
  Speicherort `speicherSatz(opts.speicher)`: `"geraet"` oder fehlend → T15, `"mebis"` → T15-mebis, sonst (auch
  `"keiner"`) kein Satz. Je Platz `<section class="lied-platz" data-lied-platz="<Platz>">`: Name (`PLAETZE.name`),
  „⟨n⟩ Halbtöne“, Vergleichsknopf „▶ a–b“ (`vergleichOf`: aufwärts über c', abwärts von c'' nach unten, Stufen und
  Halbtöne aus `PLAETZE`); die Lieder (`liederVon`) als Zeile „Titel · Textstelle (markierte Silben in `<b>`) · Tonpaar“,
  Vermerk (`VERMERK`, T8), Knopf „▶“ mit allen Tönen der Liste in der Tonart der Quelle; ohne Lied T9. Bereich „Deine
  Beispiele“: Container `[data-lied-eigen]` mit `eigeneHtml`, Knopf „Eigenes Beispiel“ (`data-lied-auf`,
  `aria-expanded`, `aria-controls`), verstecktes Formular (Feld `data-lied-feld`, `maxlength` = `LIED_MAX`, Platzhalter
  „Titel oder Liedzeile“, `aria-describedby` auf T11a und die Meldezeile; „Hinzufügen“ `data-lied-dazu`), direkt
  darunter die Meldezeile `data-lied-msg` (`aria-live="polite"`, leer, außerhalb des versteckten Teils), danach T11a
  (`data-lied-regel`, `hidden` wie das Formular; Korrektur-AP 31.12.2026, K1). ids `lied-name-…`, `lied-form-…`,
  `lied-feld-…`, `lied-regel-…`, `lied-msg-…` je Platz eindeutig. Platz ohne Lied: `<p class="lied-leer"
  data-lied-leer>` mit `leerSatz(state, platz)` – T9, auf einem vollen Platz (`platzVoll`: `LIED_JE_PLATZ` Beispiele)
  nur T21 (K4).
- `eigeneHtml(state, platz)`: Liste der eigenen Beispiele (über `eigeneOf`), je Eintrag Text (maskiert) und Knopf
  „Entfernen“ (`data-lied-weg="<Index>"`, `aria-label` „Beispiel ⟨Text⟩ entfernen“); ohne Beispiele `""`.
- `liedBlock(no, item, state)`: für `no` aus `LIED_STUFEN` (`[5, 7]`) der Block „Merkhilfe: Liedanfänge“ (Stufe 5:
  `GROSS_REIN`, 7: `IV_KEYS`; je Intervall das erste Lied des Platzes „⟨n⟩-auf“, versetzt mit `toeneAb(lied,
  beispielStart(item))`, dahinter „Dein Beispiel: …“ bzw. „Deine Beispiele: … · …“ und Fuß T18); sonst `""`. Jede
  Zeile baut `blockZeile(key, start, state, lied)` (Voreinstellung `lied`: `erstesLied` des Platzes); sie liefert `""`
  ohne Lied oder bei `toeneAb` `null`, ohne jede Zeile ist der Block `""` (Prüfung Fable AP 3, C7).
- Alle Liedknöpfe über `playBtn` mit `data-beats` aus lauter `LIED_SCHLAG` (1 Schlag = 600 ms), kein Vorzähler, kein
  Grundschlag; `aria-label` „Hörbeispiel Liedanfang ⟨Titel⟩ abspielen“.
- `aktion(state, { art: "dazu" | "weg" | "auf", platz, text, index })` → `{ ok, meldung, melden }` (ruft `fuegeHinzu` bzw.
  `entferne`; `index` als Zahl oder Ziffernfolge; „auf“ seit dem Korrektur-AP, K4: auf einem vollen Platz `ok` false mit
  der Meldung „voll“, sonst `ok` ohne Meldung, der Stand bleibt). `melden` ist genau dann falsch, wenn `meldung` `""` ist (Grund
  „platz“, `entferne` false, unbekannte `art`, `a` fehlt oder `null`); dann lässt die Ansicht eine stehende Meldung stehen und sagt nichts
  Leeres an – `meldeZeile(alt, ergebnis)` liefert den Text der Meldezeile.
- `speicherVon(mebisModus, status)` → `"geraet"` ohne mebis-Modus, `"mebis"` bei `schreibbar(status)`, sonst
  `"keiner"`. `TEXTE` (T1–T18, Entwurf), `VERMERK` (T8), `ariaVergleich`, `ariaLied`, `ariaFeld`, `ariaEntfernen`,
  `blockKeys`, `platzOfKey`, `VERGLEICH_AUF`/`VERGLEICH_AB`.
- In `sw.js` (`PRECACHE`) und `mebis-paket.js` (`PAKET_DATEIEN`) direkt nach `./src/packs/hoeren.js`.

## Engine (`src/engine.js`)

`startRound(level, ui, hooks)` führt zehn Aufgaben durch. Die Engine kennt kein
Paket im Detail, sie ruft `question`, `check`, zeigt `svg`, baut die
Antwort-Elemente nach `input` und vergibt Sterne (5/7/9 richtige = 1/2/3) und
XP (10 je richtige Antwort, 20 je Stern). Ergebnisse landen im Store unter der
Stufen-ID.

- `ui`: `{ staff, feedback, count, dots, answers, typed, piano, helps, helpsTitle, helpsBody, next, origin }`
  (DOM-Elemente; `typed` zeigt den getippten Namen, nur bei Stufen mit Namensraster; `helps` ist das
  `<details>` der Hilfen, `helpsTitle` sein `<summary>`, `helpsBody` sein Inhalt; `next` ist der Knopf „Nächste
  Aufgabe“ `#pNext` direkt unter den Antwortknöpfen; `origin` (seit Welle 11, optional) die Herkunftszeile
  `#pOrigin` der gemischten Runde, in der normalen Runde verborgen)
- Gemischte Runde (seit Welle 11, Schritt 6; Runden „Wiederholen“, „Grundlagen wiederholen“ und seit Welle 15 C
  „Wiederholen nach Stoff“): Die reine
  Funktion `makeMixed(packs, plan, ctx, rand)` erzeugt zu `plan = [{ id, n }]` je Stufe `n` Aufgaben über
  `level.question(prev, ctx)` (`prev` und `ctx.round` je Stufe, damit Regeln wie „Prime höchstens einmal“ und
  „nie dieselbe Aufgabe zweimal hintereinander“ je Stufe gelten) und gibt sie als flache Kopien mit `q.from`
  (Stufe) und `q.fromPack` (Paket) zurück, gemischt: immer die Stufe mit den meisten übrigen Aufgaben außer der
  zuletzt gezogenen (Gleichstand per `rand`), also nie zwei Aufgaben derselben Stufe hintereinander, solange es
  anders geht. Eine unbekannte ID ist ein Fehler. `startMixed({ kind, items, plan? }, ui, hooks)` führt die
  Runde (`kind` aus `MIXED_KINDS` in `store.js`: `"wiederholen"`, `"grundlagen"`, seit Welle 15 C `"stoff"`). Überall, wo die Engine sonst
  `r.level` fragt, steht `cur(r)`: in der gemischten Runde die Herkunft der aktuellen Aufgabe (`q.from`), sonst
  die Stufe der Runde. So richten sich Eingabeart, `check`, Ziffern, Namensraster und das Warten
  (`waitsAfter(cur(r), …)`) nach der Aufgabe; der Antwortbereich wird vor jeder Aufgabe neu aufgebaut
  (`setupAnswers`, Klassen und `--cols` der vorigen Aufgabe fallen weg; lag der Fokus auf einem Antwortknopf,
  geht er auf den Antwortbereich). Keine Hilfen, kein „Vorführen“, keine Sterne. Über der Notenzeile steht die
  Herkunft (`originText(pack, level)` → „Intervalle · Stufe 4“, `#pOrigin` mit `aria-live="polite"`; gleicher
  Text wird nicht neu gesetzt, damit nur ein Wechsel der Stufe angesagt wird). Ende über
  `store.recordMixedRound` (kein Eintrag in `s.levels`).
- Protokoll der Runde (seit Welle 11, `r.log`): je Aufgabe `{ id, ok, oks }` – Stufe, Ergebnis, Ergebnis je
  Schritt (`oks` bei einschrittigen Aufgaben `[ok]`). Es geht in beiden Rundenarten an `onFinish` (`log`) und
  ist die Grundlage der Fehlermuster (`repeat.gapsOf`) und der Ergebnisse je Stufe in der gemischten Runde
  (`perLevelOf(log, order)` → `[{ id, n, ok }]`, zuerst in der Reihenfolge des Plans).
- Weiter zur nächsten Aufgabe (seit Welle 10, A1): Nach der letzten Antwort einer Aufgabe entscheidet die reine
  Funktion `waitsAfter(level, ok, text)`: Stufe mit `helps` (`waitsForNext(level)`, Sonderfall, z. B. „Intervalle“
  1, 3, 5, 8, „Tonleitern“ 1, 2, 4, 6, 8, 10, 12, „Notenwerte“ 1, 2, 4, 6, 8) → warten; daneben (auch
  Teilerfolg) → **immer** warten; richtig in einer Stufe ohne Hilfen → nur von selbst weiter (nach
  `answerDelay(q, muted)`), wenn **keine** richtige Rückmeldung der Stufe länger als `AUTO_OK_MAX` = 45 Zeichen
  sein kann (`okWaits(level)`, seit der Abschlussprüfung je Stufe statt je Text: Stichprobe von `OK_SAMPLE` =
  1500 Aufgaben mit `okTextsMax`, je Stufe gemerkt und beim Start der Runde gerechnet; `level.autoNext`
  true/false setzt es fest; ohne `level.question` gilt der Text). Es laufen weiter: Noten lesen 3, 5, 8, 10, 12, 14, 15 (seit Welle 12; die übrigen haben Hilfen), Notenwerte
  3, 5, 7, 9, 10 (seit der Korrektur iPhone, 10.12.2026, wartet nur die einzelne Aufgabe mit `q.waitOk`, Achtel/Sechzehntel mit Brückensatz; `okTextsMax` lässt sie aus), Tonschritte 3 (bis Welle 15 Tonleitern 3), Intervalle 2, Dreiklänge 2, 4, 6 (seit Welle 13; die Stufen 10, 12, 14 und 16 sind
  mit `autoNext: false` festgelegt, weil die Länge ihrer Texte von der Tonarten-Auswahl abhinge); alle übrigen Stufen
  ohne Hilfen warten auch nach „richtig“ (u. a. Tonleitern 8 – bis Welle 15: 11 –, Dreiklänge 8). Notenwerte 3 und 10 sind mit `autoNext: true` festgelegt
  (Nachprüfung; damals hatte „Richtig! Sechzehntelpause (¼ Schlag im 4/4-Takt)“ 48 Zeichen, seit Welle 11 sind es mit
  „(dauert ¼ Schlag)“ 43 – die Festlegung bleibt). Gewartet wird
  ohne Zeitgeber (`isWaiting()`), bis du „Nächste Aufgabe“ tippst
  (`#pNext`, ohne die Hilfen zu öffnen sichtbar, auch bei 320 × 640 ohne Scrollen) oder Enter bzw. die
  Leertaste drückst (`handleKey`; ein fokussierter Knopf der Vorführung oder `summary` behält seine Taste).
  Während des Wartens zählen keine Antworten. Auch die zehnte Aufgabe wartet; erst das Tippen zeigt die
  Ergebniskarte.
- Zweischrittige Aufgaben (seit Welle 7, `q.steps`): Die Engine zeigt die Knöpfe von `steps[0]`
  (Frage `q.prompt`), wertet die Wahl aus (`ok`/`bad`-Text farbig, richtige Wahl markiert). Schritt 1 richtig →
  nach `DELAY_STEP_OK` = 700 ms `steps[1]` mit dessen `prompt`; Schritt 1 daneben → seit Welle 10 **kein
  Zeitgeber**: `#pNext` erscheint mit der Aufschrift „Weiter zu Schritt 2“ (`NEXT_STEP`; Knopf, Enter oder
  Leertaste), danach heißt er wieder „Nächste Aufgabe“ (`DELAY_STEP_BAD` und `DELAY_BAD` gibt es in `engine.js` nicht mehr; „Blitz“ hat sein eigenes `DELAY_BAD` in `views/blitz.js`).
  Korrektur nach der Prüfung Welle 12: Nach dem Weitergehen über `#pNext`, Enter, Leertaste oder den Knopf am Ende
  der Vorführung (auch beim Zuklappen der Hilfen während der Vorführung: alle Wege laufen über `resume`) zählt
  `SWITCH_GUARD` = 380 ms lang keine Antwort (Knopf, Taste der Klaviatur, Tastatur; Doppeltipp, J-B2; `isGuarded()` für die
  Browser-Skripte). Erscheint `#pNext` nicht ganz im Bild (Fensterrand, unteres Menü), rollt `revealNext` ihn hinein
  (`block: "nearest"`, `scroll-margin-bottom` in `style.css`, ohne Bewegung bei „Bewegung reduzieren“, J-B1).
  Erst nach dem letzten Schritt zählt die Aufgabe, einmal, und nur richtig, wenn alle Schritte stimmen
  (Statistik, Sterne, XP, `statKey` wie bisher). Rückmeldung `stepsFeedback(q, oks)`: alles richtig
  `Richtig! ${display}`, nur der erste Schritt daneben `q.partial` (falls gesetzt), sonst `q.reveal`.
  Ziffern: `digitAction(e, set)` bei Knopfsätzen mit `digits`.
- Notenzeile je Denkschritt (seit Welle 13, Schritt 0): `q.steps[i].svg` (optional) ersetzt die Zeile ab Schritt i
  (`stepSvg(q, i)`: das SVG des letzten Schritts bis i, der eines mitbringt, sonst `q.svg`; rein, getestet); beim
  Schrittwechsel setzt die Engine es ein. Nach der Antwort gewinnt `q.revealSvg`, ohne bleibt die Zeile des letzten
  Schritts stehen (`revealedSvg(q, step)`). Jede Zeile hat dieselbe Höhe (`viewBox`) wie `q.svg` (Test in „Dreiklänge“).
  Seit der Prüfung von Schritt 2 hält die Engine den Fokus im Antwortbereich auch in Stufen mit Auswahlknöpfen, wenn
  die Knöpfe beim Schrittwechsel oder zur nächsten Aufgabe neu entstehen (`showChoices` meldet den Neuaufbau,
  `keepFocus`).
- Ein-Schritt-Aufgaben (seit Welle 10, B10): `q.steps` darf nur einen Eintrag haben (Intervalle 3–7, wenn es zur
  Zahl nur ein Intervall gibt: Rückmeldung „c'–f': 4 Stufen → Quarte · hier rein: 5 Halbtöne“; Tonleitern 7 (bis Welle 15: 10) bei
  C-, G- und F-Dur nur der Schritt „Tonart“ mit eigener Frage `majorSinglePrompt`). Kein Knopfsatz hat weniger als
  zwei Knöpfe (Test über alle Pakete). `level.twoSteps` markiert die zweischrittigen Stufen (Notenwerte 1, 4, 6,
  8; Tonleitern 1, 7, 9 – bis Welle 15: 4, 10, 12; Intervalle 3–7; seit Welle 12 Noten lesen 1, 2, 4, 6, 7, 9, 11, 13); `startHint(level, ctx)` in `practice.js` hängt „Beide Schritte
  müssen stimmen.“ an (`TWO_STEPS_NOTE`, bei mehrzeiligen Hinweisen in eine eigene Zeile).
- Denkschritt mit Noteneingabe (seit Welle 12, Schritt 0): Ein Schritt mit `set.note = "letters"` (C … H, Klaviatur,
  Buchstaben-Tasten) oder `"names"` (Namensraster mit 21 Namen, Klaviatur, getippter Name mit Enter) statt
  `choices`; `set.answer` ist dann `{ letter, acc }`. Reine Funktionen: `stepInput(q, i, level)` → `"choices"` |
  `"letters"` | `"names"` (ohne `q.steps` die Eingabe der Stufe; `NOTE_STEPS`), `checkStep(set, value)` (Auswahl:
  genau der Text; Noteneingabe: `{ letter, acc }` genau gleich, eine Taste der Klaviatur nach Tonklasse wie
  `checkNote`; bei `"letters"` zählt ein Name mit Vorzeichen nicht), `levelNoteSteps(level)` (Noteneingaben der
  Schritte einer Stufe, z. B. `["letters", "names"]`, aus **einer** Aufgabe als Probe ohne Spielstand, gemerkt; nur
  Stufen mit `twoSteps` und Buchstaben-Eingabe – ein Test prüft, dass alle Aufgaben einer Stufe dieselbe Folge haben;
  für die Beschriftung der Wahl „Buchstaben“/„Namen“ der Startkarte). Beim Wechsel des Schritts baut die Engine den
  Antwortbereich neu (Knöpfe, Buchstaben oder Namensraster); die Klaviatur erscheint nur in Noten-Schritten mit der
  Wahl „Klaviatur“, `#pTyped` nur im Schritt `"names"`; Tastatur je Schrittart (Ziffern bei `digits`, ein Buchstabe,
  Name + Enter; ein Buchstabe in einem Auswahl-Schritt zählt nicht). `markRight` markiert auch im Noten-Schritt den
  richtigen Knopf bzw. die Taste. Lag der Fokus im Antwortbereich, bleibt er dort, wenn die Knöpfe neu entstehen
  (beim Schrittwechsel und zur nächsten Aufgabe, `keepFocus`; `#pPiano` hat dafür `tabindex="-1"`) – in Stufen mit
  Buchstaben-Eingabe und Schritten; Stufen mit `input: "choices"` wie bisher. Gemischte Runden enthalten nur Stufen
  ohne Hilfen und damit keine solchen Schritte.
- Teilerfolg (seit Welle 10, B10): `isPartial(q, oks)` (q.partial gesetzt, Schritt 1 daneben, letzter Schritt
  richtig) bzw. `stepsResult(q, oks)` → `"ok"`, `"part"`, `"bad"`. Bei `"part"` bekommt die Rückmeldung die
  Klasse `part` (eigene Fläche mit Rand, davor ein halb gefüllter Punkt per CSS), die Notenzeile wird nicht
  rot (`svgResultClass(q, ok, part)` → `""`), der Fortschrittspunkt heißt `.dot.part`. Die Aufgabe zählt
  weiter als daneben. Tokens `--part` (Rand, Punkt; hell ≥ 3 : 1 auf `--bg`, `--surface`, `--part-soft`),
  `--part-soft`, `--part-ink` (Schrift, hell 7,1 : 1, dunkel 9,1 : 1), an allen drei Stellen von `:root`.
- Nicht nur Farbe (seit Welle 10, B14): `markAnswer(el, cls)` setzt nach der Antwort `ok`/`bad` am gewählten
  und `ok` am richtigen Knopf (Plakette ✓/✗ per CSS) und ergänzt das `aria-label` („Fis, richtig“);
  `clearMark(el)` nimmt beides bei der nächsten Aufgabe zurück (Tasten der Klaviatur bekommen nur die Klasse).
  Die Rückmeldung beginnt mit ✓/✗ (CSS), `dotsHtml` gibt jedem Punkt `role="img"` und ein `aria-label`
  („Aufgabe 2: teilweise richtig“, `DOT_LABEL`). Fokus für alle Elemente: `:focus-visible` 3 px in `--accent`.
- Hilfen (seit Welle 7, `level.helps`): `helpsHtml(level, q, ctx)` baut `helpText` (seit Welle 10 über
  `textOf(level.helpText, ctx)`, also auch als Funktion; `helpTable` seit Welle 12 ebenso), die Klaviatur
  (`pianoSvg({ from: helpFrom(q), octaves: 2, marks: q.helpMarks, interactive: false, fit })`, Violinschlüssel
  c' bis c''', Bassschlüssel C bis c'; eigener Bereich, nicht `#pPiano`; ab zwei markierten Tönen seit Welle 10
  nur der Ausschnitt `fit`, mit einem Ton bleiben beide Oktaven, sonst verriete der Ausschnitt Richtung bzw.
  Lage) und `helpTable`. Seit Welle 8 darf eine
  Aufgabe `q.helpFrom` setzen (MIDI-Nummer des untersten C; optional, ohne das Feld wie bisher
  `HELP_FROM[q.clef]`): „Tonleitern“ nimmt das C auf oder unter dem Grundton (B-Dur im Violinschlüssel ab c,
  D-Dur im Bassschlüssel ab d), bei den Tonarten c'. Seit Welle 13 (Schritt 4) zusätzlich `q.helpOctaves` (ganze
  Zahl 1 bis 4, sonst `HELP_OCTAVES` = 2; `helpOctaves(q)`) und `q.helpFit` (Töne oder MIDI-Nummern; gezeigt wird von
  der tiefsten bis zur höchsten, je eine weiße Taste Rand; ohne das Feld wie bisher ab zwei markierten Tönen deren
  Bereich; `helpFit(q, marks)`): „Dreiklänge“ 11 zeigt drei Oktaven ab dem C auf oder unter dem Grundton der Tonart,
  sichtbar vom Grundton der Tonart bis zur Septime (17 Halbtöne darüber), markiert nur den Grundton der Tonart.
  Zu Beginn der Runde
  ist der Bereich zugeklappt; danach bleibt er so, wie du ihn gelassen hast (auf oder zu), der Inhalt wechselt
  mit jeder Aufgabe. Ob die Hilfe offen war, wird nicht gezählt. Stufen ohne `helps` zeigen keinen Bereich.
  Aufbau: Satz und Knopf „Vorführen“ (nur mit `level.demo`) ab 600 px in einer Zeile, darunter untereinander
  (Text in voller Breite, Knopf darunter; Abschlussprüfung Welle 10), dann Klaviatur und Tabelle
  (`.help-grid`, ab 600 px nebeneinander, Tabelle in zwei Hälften). Ab dem Aufklappen scrollt `practice.js`
  so weit, dass die erste Reihe der Antwortknöpfe über der Tab-Leiste steht (`answersScroll`); kein Scrollen
  innerhalb der Hilfen. Bis 599 px Breite (seit der Abschlussprüfung; vorher 380 px) stehen die Hilfen per CSS
  (`order`) unter den Antwortknöpfen, damit Notenzeile, Rückmeldung und Knöpfe auf Handys zusammen sichtbar
  bleiben. Teile der Hilfen mit `data-after-answer` (Pausen-Zeichen) zeigt `demoReady` erst nach der Antwort.
  Antwortknöpfe: Rahmen immer 2 px (die Breite ändert sich nach der Antwort nicht), Auswahlknöpfe brechen nur
  zwischen Wörtern (`overflow-wrap: normal`, `hyphens: manual`).
- „Vorführen“ (seit 20.11.2026): zu Beginn jeder Aufgabe gesperrt (`disabled`, verriete die Antwort), frei nach
  der Antwort (nach dem letzten Schritt), auch während die Runde auf „Nächste Aufgabe“ wartet. Seit Welle 10
  (B11) steht daneben sichtbar „nach deiner Antwort“ (`DEMO_WAIT_SHORT`, `data-demo-wait`), `demoReady` nimmt
  den Zusatz weg. Klaviatur und
  Tabelle weichen der Vorführung (`level.demo(q)` in `.help-demo`, darunter ein zweiter Knopf „Nächste
  Aufgabe“); „Nächste Aufgabe“ (dort oder `#pNext`), Enter/Leertaste oder Zuklappen der Hilfen während der
  Vorführung geht weiter (Zuklappen ohne Vorführung nicht). Die Antwortzeit ist da schon gezählt.
- Startkarte und Ergebniskarte (`practice.js`): Hinweis per `startHint(level, { state })` als Text
  (`textContent`); Ergebniskarte mit eigener Zeile zur Freischaltung (`resultInfo`, siehe Fortschritt) und
  „Ø 2,3 s pro Aufgabe“ (Dezimalkomma, „pro Note“ nur in „Noten lesen“; `resultLine`). Hör-Aufgaben tragen keine Zeit
  ein (`r.times` bekommt `null`), `avg` gilt nur über Aufgaben mit Zeit; eine Runde nur aus Hör-Aufgaben hat
  `avg: null`, die Zeile heißt dann nur „+80 XP“ (Korrektur M4).
- `hooks`: `{ state, save, onFinish(result), onAnswer? }`; `result` ist
  `{ correct, total, stars, gained, avg, results, log }`, in der gemischten Runde
  `{ kind, correct, total, gained, avg, results, perLevel, log }`. `onAnswer({ id, ok })` (optional, seit der
  Nachprüfung von Welle 15 C, C-N1) kommt nach jeder gezählten Aufgabe vor dem Speichern, also auch, wenn die Runde
  danach abgebrochen wird; `practice.js` gibt es nur den gemischten Runden mit (`playMixed`).
- weitere Funktionen für die Ansichten: `stop()` (laufende Runde abbrechen,
  Zeitgeber löschen), `isRunning()`, `setInput(pref)`,
  `handleKey(e)` (gibt `true` zurück, wenn die Taste verwendet wurde); für Tests und die Browserprüfung
  `isWaiting()` und `currentQuestion()` (die aktuelle Aufgabe oder `null`)
- seit Welle 11, rein und getestet: `makeMixed`, `originText` (Kurzname des Pakets, `pack.short`), `perLevelOf`;
  seit der Korrektur nach der Prüfung `keepTogether(text)` (nur Anzeige: Zahl und Einheit wie „3 Halbtöne“,
  „7 Tagen“ und ♯/♭ nach einem Wort mit geschütztem Leerzeichen, Notenpaare wie „as–c'“ ohne Umbruch) und
  `resultMessage(stars, { correct, total, short })` (alles richtig: „Stark, alles richtig.“; `short`: nur „Stark.“
  / „Gut.“ / „Solide Basis.“ / „Noch wacklig.“). Nach „daneben“ auf der Klaviatur ist die richtige Taste grün
  (`markRight`), die Beschriftung markierter Tasten in `--fg` (J-B4).
- reine Hilfsfunktionen (getestet): `starsHtml`, `effectiveInput`, `makeRound`,
  `findLevel(packs, id)`, `nextLevel(pack, level)`, `countAnswer`,
  `feedbackText`, `resultMessage`, `dotsHtml`, `lettersHtml`, `choicesHtml`,
  `choicesClass(choices)`, `choiceCols(choices)`,
  `keyAction(e)` (nur noch `{ letter }` für C–H oder `null`), `blitzPoints(combo)`,
  `notesToPlay(q)`, `playMode(q)`; seit Welle 10 `waitsAfter`, `textOf(v, ctx)` (Text oder `(ctx) => Text`),
  `keepStufe(text)`, `isPartial`, `stepsResult`, `markAnswer`, `clearMark` (DOM, aber ohne Zustand), Konstanten
  `AUTO_OK_MAX`, `NEXT_STEP`, `DEMO_WAIT_SHORT`, `DOT_LABEL`, `MARK_LABEL`
- seit Paket F2 (Namensraster), rein und getestet: `usesNames(level)`,
  `namesHtml()` (21 Knöpfe), `nameKey(buf, e)` (Taste auf den Puffer anwenden:
  `null` oder `{ buf, answer?, invalid? }`), `typedText(buf, invalid)`,
  Konstante `NAME_MAX` (4 Zeichen); entfallen: `setMod(acc)`
- seit Paket F, ebenfalls rein und getestet: `revealedSvg(q)` (`q.revealSvg`
  oder `q.svg`; seit Welle 13 mit zweitem Argument `step`, siehe oben), `svgResultClass(q, ok)` (seit Feinschliff Tonleitern: `"ok"`,
  `"bad"` oder `""` bei `q.keepRow`), `playSchedule(q)` (Abspielplan `[{ note, at, dur }]` in ms;
  `note` ist `null` bei Pausen, `dur` ist `null` bei Einträgen ohne Dauer),
  `rhythmEnd(q)` (Ende des letzten Eintrags mit Dauer in ms, sonst 0),
  `answerDelay(q, muted)` (Wartezeit bis zur nächsten Aufgabe, seit Welle 10 nur noch nach richtigen Antworten);
  Konstanten `ROUND_LENGTH`, `DELAY_OK`, `PLAY_GAP`, `BEAT_MS`, `RHYTHM_TAIL`
- seit Welle 12, rein und getestet: `stepInput`, `checkStep`, `levelNoteSteps`, Konstante `NOTE_STEPS`;
  `keysHint(level)` in `practice.js` (`level.keysHint`, sonst der übliche Tastatur-Hinweis)
- seit Welle 7, rein und getestet: `choiceSet(q, step)`, `setClass(set)`, `stepsFeedback(q, oks)`,
  `digitAction(e, set)`, `hasHelps(level)`, `helpsHtml(level, q, ctx)`; Konstanten `DELAY_STEP_OK`,
  `HELP_FROM`, `HELP_OCTAVES`; seit Welle 8 `helpFrom(q)` (`q.helpFrom` oder `HELP_FROM[q.clef]`); seit Welle 13
  `helpOctaves(q)`, `helpFit(q, marks)`, `stepSvg(q, i)` und `revealedSvg(q, step)`
- `notesToPlay(q)` liefert nur die Noten aus `play` (ohne Pausen); damit
  bleibt `playMode` für Akkorde unverändert

### Hören (seit Welle 14; PLAN, Welle 14, Abschnitt 6)

Felder (fehlt ein Feld, gilt das Verhalten von vorher; `node docs/screens/vergleich.mjs d0c2357`: kein Unterschied in
den fünf anderen Paketen):
- `level.hear` (Boolean): Hörstufe. Nur dann klingt die Aufgabe **vor** der Antwort, es gibt „▶ Nochmal anhören“
  (`ui.hear`, `#pHear`, Taste W), die Hörsperre, und es wird keine Antwortzeit eingetragen. In der gemischten Runde
  je Aufgabe über `cur(r)` (Herkunft der Aufgabe).
- `q.hear` (Array, Pflicht bei `level.hear`): was vor der Antwort erklingt, Einträge in der Form von `q.play`.
- `q.hearMode`: `"sequence"` (Voreinstellung; Abstand `HEAR_GAP` = 900 ms, Dauer `HEAR_DUR` = 0,8 s) |
  `"together"` | `"both"` (erst zusammen, nach `HEAR_CHORD_MS` = 1600 ms nacheinander) | `"sequence-together"`
  (seit Prüfung M3: nacheinander, ein `HEAR_GAP` nach dem letzten Einsatz zusammen); Liste `HEAR_MODES`.
- `q.countIn` (ganze Zahl, Voreinstellung 0): Klicks des Vorzählers (Schlag 1 betont). `q.pulse` (Boolean):
  Grundschlag läuft leise mit, auch nach der Antwort – dort auch ohne `level.hear` (Notenwerte, „Takt füllen“,
  Stufen 8 bis 10: nur Klang, die Wartezeit `answerDelay` bleibt gleich, Test).
- `q.steps[i].hear`, `q.steps[i].hearMode`: eigener Klang ab Schritt i (Hören 9, Schritt 1: nur Grundton und Terz,
  „nacheinander, dann zusammen“; Schritt 2: der Dreiklang, „both“). Gelesen nur über `hearOf(q, step)`;
  `hearChanged(q, a, b)` sagt, ob ein Schritt anders klingt – dann spielt die Engine beim Schrittwechsel von selbst.
- `q.playMode` (nach der Antwort; Festlegungen vor AP 3): `"sequence"` | `"together"` | `"sequence-together"`
  (`PLAY_MODES`), gelesen nur über `playMode(q)`; fehlt es, gilt das Verhalten von vorher (`playTogether`). Die Form
  „sequence-together“ wirkt nur über die Planung (bei `level.hear` oder `q.pulse`); keine Stufe ohne `hear` setzt
  sie (Test). Hören: Intervalle (1/2, 5–8) „sequence-together“, Dreiklänge (9/10) `playTogether`, Rhythmus (3/4) mit
  `pulse`.
- Reine Funktion `hearEvents(q, step, { play })` → Ereignisse für `audio.schedule` (vor der Antwort aus
  `hearOf(q, step)`, mit `play` die Töne nach der Antwort); `hearMs(events)` = Dauer der Hörsperre.

### Akkorde nacheinander (seit Welle Kadenz, AP 1; PLAN Welle Kadenz, Abschnitte 5 und 6)

- `q.playChords` (Array, optional; gesetzt nur in Kadenz 7 und 8, fehlt in jeder anderen Aufgabe): mindestens zwei
  Akkorde, jeder ein nicht leeres Array von Noten `{ letter, octave, acc }`. Gelesen **nur über `playChordsOf(q)`**
  (rein, exportiert): die Akkorde oder `[]` bei fehlendem bzw. unbrauchbarem Feld (kein Array, weniger als zwei
  Einträge, ein Eintrag kein nicht leeres Array von Noten). Ist es nicht leer, gilt es vor `q.play`/`q.playTogether`
  (und vor `q.note`, ohne Grundschlag).
- Nach der Antwort: `hearEvents(q, step, { play: true })` legt Akkord k bei k · `CHORDS_GAP` (1000 ms), jeden Ton mit
  `TONE_VOL / √n` und der Dauer `CHORDS_DUR` (0,9 s; beides Startwerte, [OFFEN Hörprobe]). Die Bedingung der Planung
  im Ablauf ist `hearing || q.pulse || playChordsOf(q).length`: Der Klang läuft über `sound(r, …)` und endet mit
  „Nächste Aufgabe“, Ansichtswechsel (`stop`) und „Ton aus“ (Zusage Z10, Tests in `test/engine.test.js`). Vor der
  Antwort wirkt das Feld nicht (keine Hörstufe). Ohne das Feld bleibt jeder Ablauf gleich (`vergleich.mjs e933afe`).

### Klänge nacheinander vor der Antwort (seit Welle „Hören 2“, AP 1; PLAN Welle „Hören 2“, Abschnitte 5 und 6)

- `q.hearChords` (Array, optional; gesetzt erst in Hören 2, Stufen 5 bis 8 – fehlt in jeder Aufgabe der Pakete
  davor, Test über 60 Aufgaben je Stufe): mindestens zwei Klänge, jeder ein nicht leeres Array von Tönen – dieselbe
  Form wie `q.playChords`, zusätzlich darf ein Ton eine MIDI-Nummer sein (ganze Zahl 0 bis 127, für Abspielknöpfe).
- `q.steps[i].hearChords` (optional, dieselbe Form): eigener Klang im Schritt i (Hören 2, Stufe 7, `steps[0]`, der erste Schritt);
  fehlt es oder ist es unbrauchbar, gilt `q.hearChords`.
- Gelesen **nur über `hearChordsOf(q, step = 0)`** (rein, exportiert): das brauchbare Feld des Schritts, sonst das
  brauchbare `q.hearChords`, sonst **`KEINE_KLAENGE`** – ein eingefrorenes leeres Array, bei jedem Aufruf dasselbe
  Objekt (Unbrauchbar: kein Array, weniger als zwei Einträge, ein Eintrag kein nicht leeres Array von Tönen).
- Vor der Antwort: Ist `hearChordsOf(q, step)` nicht leer, legt `hearEvents(q, step)` Klang k bei k · `CHORDS_GAP`
  (1000 ms), jeden Ton mit `TONE_VOL / √n` und der Dauer `CHORDS_DUR` (0,9 s) – dieselben Startwerte wie
  `q.playChords` ([OFFEN Hörprobe]; vier Töne zugleich zusammen 2 · `TONE_VOL` = 0,44, drei etwa 0,38). `q.hear`,
  `q.hearMode`, `q.countIn` und `q.pulse` zählen dann nicht. Nach der Antwort wirkt das Feld nicht (dort
  `q.playChords` bzw. `q.play`). Der Klang läuft über die Planung (`sound`): Hörsperre bis `hearMs`, „Nochmal
  anhören“, „Nächste Aufgabe“, Ansichtswechsel und Ton aus wie jeder Hörklang (Z10, Tests mit Ersatz-AudioContext).
- `hearChanged(q, a, b)`: Klingt in einem der zwei Schritte `hearChords`, entscheidet nur `hearChordsOf(q, a) !==
  hearChordsOf(q, b)` (hear und hearMode zählen dann nicht, und `hearOf` liefert ohne `q.hear` je Aufruf ein frisches
  `[]`); sonst der Vergleich von vorher (`hear`, `hearMode` aus `hearOf`, unverändert).
- Abspielknöpfe: `data-chords="4,3"` (nur zusammen mit `data-play`) = Größen der Klänge in der Reihenfolge der Töne;
  `parsePlayAttr` liefert dann zusätzlich `chords` (Arrays der MIDI-Nummern) – der Schlüssel steht nur, wenn das
  Attribut da ist. Ungültig (`null`): Summe ≠ Zahl der Töne, eine Größe keine ganze Zahl ≥ 1, weniger als zwei Klänge,
  zusammen mit `data-beats`, `data-together`, `data-count-in` oder `data-pulse`, eine Pause `r`.
  `playAttrQuestion(p)` liefert mit `p.chords` `{ hearChords }`; `playButton` und die Delegation bleiben unverändert.
  Ohne die Felder bleibt jeder Ablauf gleich (`vergleich.mjs 94c6d11`: 656 Runden, kein Unterschied).

Ablauf: Die Startkarte (`practice.js`) ruft beim Start `audio.unlock()`. Ist der Ton aus, startet keine Runde mit
Hör-Aufgaben: Satz „Für diese Stufe brauchst du Ton.“ (`HEAR_NEED`) und Knopf „Ton einschalten und starten“
(`HEAR_ON_START`); ohne Web Audio „Auf diesem Gerät kann die App keinen Ton spielen.“ (`HEAR_NONE`) und kein
Startknopf (`hearGate`, `hearStartCard`, `hearStartAction`; dasselbe für „Grundlagen wiederholen“ und
„Wiederholen“ mit Hör-Aufgaben – dort seit Welle 15 D (C3) „Für diese Runde brauchst du Ton.“ (`HEAR_NEED_MIXED`,
`hearGate(levels, { muted, available, mixed: true })` nur aus `playMixed`)). Erste Zeile jeder Startkarte einer Hörstufe: „Du hörst zuerst, dann antwortest
du. Am besten mit Kopfhörern.“ (`HEAR_NOTE`); Tastatur-Hinweis `hearKeysHint` („1 … 4 wählen · W nochmal
anhören“); klein unter den Startknöpfen (vor „Dafür brauchst du“) „Hörst du nichts? Prüfe am iPhone, ob der Stummmodus aus ist.“
(`HEAR_SILENT`, `hearSilent(level, { available })`, `p#pHearSilent`; nicht ohne Web Audio; Korrektur M4). In der Runde klingt jede Aufgabe von selbst (der Kontext läuft seit dem Klick; läuft er nicht, heißt der
Knopf „▶ Anhören“, `HEAR_FIRST`). **Hörsperre:** Bis der Klang zu Ende ist, zählt keine Antwort – an jedem Eingang
(Knöpfe, Ziffern, Klaviatur; Knöpfe mit `aria-disabled="true"`, `isHearLocked()`), nur wenn wirklich ein Klang
läuft. Ein Antwortversuch in der Sperre (Knopf, Ziffer, Klaviatur, Buchstabe, Name; nicht W) setzt in die
Rückmeldezeile einmal „Erst zu Ende hören, dann antworten.“ (`WAIT_TEXT`, `span.hr-bk-wait`). Der Satz liegt über der
Frage (`position: absolute` mit dem Hintergrund der Seite, Bezug `#pFeedback:has(> .hr-bk-wait)`), nimmt also keinen
Platz ein – die Antwortknöpfe rücken nicht; mit dem Ende der Sperre wird er entfernt und die Frage ist wieder zu sehen
(Korrektur M4, Nachprüfung; vorher eigene Zeile, Knöpfe +21 bis +24 px). „Nochmal anhören“ geht beliebig oft ohne Abzug (`isHearKey(e)`: Taste W ohne Strg/Alt/Cmd). Bei Ton aus
steht in der Rückmeldezeile zusätzlich „Der Ton ist aus. Schalte ihn oben mit 🔊 ein.“ (`MUTED_TEXT`, eigene Zeile
`span.hr-bk-muted`); Antworten bleiben möglich. Nach der Antwort spielt `q.play` über die Planung; „Nächste
Aufgabe“, Wechsel der Ansicht und Ton aus beenden jeden Klang. Ist eine Vorführung offen, beendet W bzw. „Nochmal
anhören“ deren Klang (`demo.hush()`), und die Knöpfe der Vorführung beenden den Klang der Aufgabe: Es klingt immer
nur, was zuletzt gedrückt wurde.

Abspielknöpfe in Hilfen und Lerntafeln: `data-play="60,64"` (MIDI-Nummern; `r` = Pause, nur mit `data-beats`),
optional `data-together`, `data-beats="1,0.5,0.5,2"`, `data-count-in="4"`, `data-pulse`, seit Welle „Hören 2“
`data-chords` (Abschnitt „Klänge nacheinander vor der Antwort“); gelesen mit der reinen
Funktion `parsePlayAttr(dataset)` (ungültig → `null`, der Knopf spielt nichts), gespielt über `playButton(b)`
(Delegation in der Engine für die Hilfen, in `learn.js` für die Lerntafeln); bei Ton aus steht direkt hinter dem
Knopf `MUTED_TEXT` (`role="status"`).

Hilfen der Hörstufen (Vertrag seit Prüfung M2): `helpText` und `helpTable` als Funktion bekommen `ctx = { state,
q }` (`ctx.q` = die aktuelle Aufgabe; `hilfeHtml(no, ctx.q.item)` liest daraus den Anfangston der Hörbeispiele:
c', liegt die Aufgabe auf c', dann g'). Mit `"klaviatur"` in `helps` zeigt die Klaviatur vor der Antwort **keine**
Marken und keinen Ausschnitt; nach der letzten Antwort der Aufgabe (auch nach „daneben“) ersetzt die Engine sie
durch die Klaviatur mit `q.helpMarks` (`helpKeysHtml(q, after)`).

Für Browser-Skripte: `currentQuestion()` (aktuelle Aufgabe) und `isHearLocked()`.

## Töne (`src/audio.js`)

`play(n, vol = 0.22, dur)` spielt eine Note (Dreieckswelle). Ohne `dur`
klingt sie etwa 0,9 s aus; mit `dur` (Sekunden, für Rhythmen) klingt sie
`toneEnd(dur)` lang, also 50 ms kürzer als notiert und mindestens 80 ms,
damit gleiche Töne hintereinander getrennt hörbar sind. `playChord(notes,
vol)` startet mehrere Töne gleichzeitig. `setMuted(m)`, `isMuted()`. Der
`AudioContext` entsteht erst beim ersten Ton.

Seit Welle 14 (Hör-Baukasten, AP 1):
- `available()`: gibt es Web Audio (`AudioContext` oder `webkitAudioContext`)? `running()`: läuft der Kontext?
- `unlock()`: legt den Kontext an bzw. setzt ihn fort (seit 10.12.2026 über `revive()`, siehe unten), **nur aus einem Klick heraus** aufgerufen (Start der Runde,
  „Nochmal anhören“, „Nächste Aufgabe“, Abspielknöpfe); liefert `true`, wenn er läuft.
- `schedule(events)`: plant Töne und Klicks auf der Uhr des `AudioContext` (genauer als `setTimeout`, wichtig für
  Rhythmen), Ereignisse `{ at, note, dur?, vol? }` bzw. `{ at, click: true, accent }` in Sekunden (Note als
  `{ letter, octave, acc }` oder MIDI-Nummer), Vorlauf `HEAR_LEAD` = 0,05 s; Ergebnis `{ stop(), endsAt, length,
  onstop }`. `stop()` beendet alle noch nicht verklungenen Oszillatoren; `stopAll()` alle Planungen
  (`setMuted(true)` ruft es auf). `scheduleLength(events)` und `eventEnd(e)` rechnen die Dauer rein.
- Klick: kurzer Sinuston, `CLICK_FREQ` 1000 Hz bzw. betont `CLICK_ACCENT_FREQ` 1600 Hz, `CLICK_DECAY` 30 ms,
  `CLICK_VOL` 0,12 bzw. `CLICK_ACCENT_VOL` 0,2; synthetisch, keine Samples. Ein Klick mit `vol` klingt mit diesem
  Wert: der Grundschlag nach der Antwort in Aufgaben ohne Hörklang (Notenwerte 8–10) hat unbetont `PULSE_PLAY_VOL`
  0,168 (= `CLICK_VOL` × 1,4, ≈ +3 dB; Sandra 10.12.2026 „ein bisschen lauter“), Schlag 1 bleibt 0,2;
  `engine.hearEvents` setzt das nur mit `{ play: true }` und leerem `hearOf(q).hear` (Hören unverändert). Dazu `TONE_VOL`, `TONE_RING`,
  `CHORD_RING`, `PULSE_BAR` (4 Schläge je Takt) und `BEAT_MS` (600 ms; liegt seit Welle 14 hier, `engine.js` gibt ihn
  weiter, damit `demo.js` ihn ohne Kreis-Import liest). Alle Werte sind Startwerte, nachzustellen nach Sandras
  Hörprobe am Gerät.
- Fortsetzen nach dem Hintergrund (Korrektur iPhone, 10.12.2026; vorher blieb der Ton nach App-Wechsel oder Sperren
  bis zum Neuladen stumm, weil iOS den Kontext auf `"interrupted"` setzt und nur `"suspended"` fortgesetzt wurde):
  `wake()` setzt jeden nicht laufenden, nicht geschlossenen Kontext fort (jeder Ton, `visibilitychange` → sichtbar,
  `pageshow`); lehnt `resume()` ab, wirft es oder läuft der Kontext danach nicht, gilt er als verbraucht. `revive()`
  (nur aus einer Geste) ersetzt einen geschlossenen, verbrauchten oder nach `RESUME_WAIT_MS` = 300 ms noch hängenden
  Kontext durch einen neuen (der alte wird geschlossen, laufende Planungen beendet), sonst wie `wake()`. `unlock()`
  ruft `revive()`. `wachHalten(document, window)` (app.js beim Start) hängt `wake` an `visibilitychange`/`pageshow`
  und `revive` an `touchend`, `click`, `keydown` (`GESTEN`, Capture-Phase, also vor dem Knopf). Ohne Geste wird nie
  ein nicht geschlossener Kontext ersetzt. Ein geschlossener Kontext wird immer ersetzt. Tests: `test/audio-wach.test.js`.
- `navigator.audioSession` wird nicht gesetzt: Der Stummschalter eines iPhones soll im Unterricht wirken (ob Web
  Audio ihm dort folgt, ist am Gerät noch zu prüfen).

Ein Wechsel des Tabs beendet eine laufende Runde (Üben und Blitz) ohne Eintrag.

## Ansichten (`src/views/*.js`) und `src/app.js`

Jede Ansicht exportiert `init(ctx)` (einmal beim Start, Ereignisse binden) und
`render(arg)` (bei jedem Wechsel auf den Tab; `arg` optional, seit Welle 11). Üben und Blitz exportieren
zusätzlich `stop()` und `handleKey(e)`. Die Ansicht `lehrkraft` hat keinen Reiter in der unteren Leiste. Seit Welle 15 G
hat die Leiste sechs Reiter: Start, Üben, Lernen, Blitz, Statistik, Sichern (`.tabs-inner` mit
`repeat(6, 1fr)`; gemessen bei 320 px: jeder Reiter ≥ 46 px breit, „Statistik“ 54 px mit 46 px Beschriftung, keine
Beschriftung außerhalb ihres Reiters, in Chromium, WebKit und Firefox – `ueberlauf.mjs` prüft das mit `REITER`). Kein
Reiter hat eine Angabe in der Adresszeile; nur `#lehrkraft` (ohne Reiter).
`app.js` baut den gemeinsamen Kontext:

```js
const ctx = {
  state,        // aktueller Zustand aus store.load(); wird beim Zurücksetzen ersetzt,
                // Ansichten lesen ihn deshalb immer als ctx.state
  save,         // () => store.save(ctx.state)
  show,         // (view, arg) => Ansicht wechseln: "home" | "practice" | "learn" | "blitz" | "stats" | "sichern" | "lehrkraft";
                // arg (optional, seit Welle 11) geht an render der Ansicht, z. B. { tab } für „Lernen“
  renderTop,    // Kopfzeile (Serie, XP, Ton-Knopf) neu zeichnen
  packs,        // PACKS aus src/packs/index.js
  roundDone,    // nach der Ergebniskarte: sichern.persistAfterRound (seit Welle 15 D; bis 15 G stats.persistAfterRound)
  mebis,        // seit Welle 15 F: { sitzung, klasse } im mebis-Modus (Sitzung aus scorm.start, Jahrgang des
                // Lernpakets oder null), sonst null – gelesen in views/sichern.js (Karte) und views/stats.js (Jahrgang)
};
```

mebis-Modus in `app.js` (seit Welle 15 F, AP 3): `MEBIS` nur aus `<html data-modus="mebis">` (vom Paketbauer gesetzt,
nie aus einer gefundenen Schnittstelle). Das Modul wartet oben mit **Top-Level-await** auf
`scorm.start({ win: window, boxIds: boxIds(PACKS), melde: mebisLeiste })` (nur im mebis-Zweig; ohne Marke
`undefined`, kein Warten) und ruft `store.useStorage(sitzung.storage)` **vor** `store.load` im Kontext; `ctx.save`
bleibt wörtlich gleich. Am Ende des Starts: `sitzung.verdrahte(window, document)`, Leiste je Status, Link „Für
Lehrkräfte“ (sein `<p>`) versteckt, Jahrgang aus `data-klasse` (`parseLink`) → gültig und anders als
`state.klasse` → `askKlasse(k, false)` (Texte des Lehrkraft-Links, ohne `clearHash`; „Nicht übernehmen“ gilt nur für
diesen Seitenaufruf). Kein Service Worker. Leiste `#mebisBar` (`#mebisBarText`, `#mebisBarClose` „Schließen“, wie
`#klasseBar`): Texte in `MEBIS_LEISTE` (exportiert, `Object.freeze`; Schlüssel `fehler`, `unlesbar`, `neuer`,
`commit`), Zuordnung `LEISTE_ART` (Status `ohne-api` und `fehler` → `fehler`; `ok`/`leer` → keine Leiste); dieselbe
Funktion bekommt als `melde` die Meldungen der Sitzung („fehler“: Stand auch gepackt zu groß, „commit“: SetValue
oder Commit scheitert).

Tastendrücke mit Strg, Alt oder Cmd werden ignoriert, alle anderen gehen an
`handleKey` der aktiven Ansicht (nicht, solange die Bestätigung des Jahrgangs oder der große QR-Code offen ist).
`store.load` bekommt beim Start `boxIds(PACKS)` aus `repeat.js` (für die Umstellung „wiederholen“).

Adress-Angaben (seit Welle 11, in `app.js`; gelesen beim Start und bei `hashchange`):
- `#lehrkraft` öffnet die Seite „Für Lehrkräfte“ (`views/lehrkraft.js`, kein Reiter in der unteren Leiste;
  erreichbar auch über den Textlink am Ende der Statistik). Jeder andere Ansichtswechsel nimmt `#lehrkraft` aus
  der Adresszeile (`history.replaceState`); verschwindet die Angabe (Zurück im Browser), geht es zur Startseite.
- `#klasse=…` (Formen und Prüfung in `klasse.js`, siehe unten; seit Welle 13 auch `&vz=…`, seit Welle 15 E auch
  `&stoff=…`, z. B. `#klasse=7&stoff=intervalle:a,dreiklang:aa`): `readKlasseLink` prüft jede Angabe mit
  `klasse`, `zweig`, `dran`, `vz` oder `stoff` (`isKlasseLink`, auch in falscher Schreibweise). Passt der Link nicht
  (`parseLink` → `null`), erscheint über der unteren Leiste der Hinweis `#klasseBar` „**Dieser Link funktioniert
  hier nicht.** Er ist unvollständig oder passt nicht zu dieser Version der App. Frag deine Lehrkraft nach einem
  neuen Link. Dein Fortschritt bleibt.“ (Korrektur J-B10/W-C8), der Spielstand bleibt unberührt. Ist dieselbe Einstellung schon gesetzt (bzw. es gibt
  nichts zu entfernen), fragt die App nicht. Sonst fragt sie **einmal** im `<dialog id="klasseDialog">`
  (`showModal`): „Einstellung deiner Lehrkraft übernehmen?“ mit `klasseText`, „Die Startseite zeigt dir dann,
  was in Jahrgang 6 dran ist. Alle Stufen bis dahin sind sofort offen. Dein Fortschritt bleibt, es schließt sich
  nichts.“ (J-B9) und „Bisher: …“, bzw. „Jahrgang entfernen?“ mit „Dein Fortschritt bleibt, es schließt sich
  nichts.“ – beides stimmt seit der Hochwassermarke (`store.klasseOffen`, W-A1). Seit Welle 15 E (AP 3) steht hinter
  diesem Satz der Zusatz `repeat.klasseStoffNote` (K6: „Bei „Wiederholen nach Stoff“ sind dann die Stufen angehakt, …“,
  dazu „Deine bisherige Auswahl dort wird ersetzt.“ bzw. „Der Vorschlag deiner Lehrkraft zum Wiederholen entfällt.
  Deine Auswahl bleibt.“), nur wenn sich am Vorschlag etwas ändert. Erst „Übernehmen“ bzw. „Entfernen“ schreibt – seit
  Welle 15 E nur über `repeat.uebernimmKlasse` (ruft `store.setKlasse` bzw. `store.clearKlasse` und hakt einen neuen
  oder anderen Vorschlag an; `app.js` ruft `setKlasse`/`clearKlasse` nicht mehr direkt, Quelltext-Test) –, speichert und
  zeigt die Startseite; Escape und „Nicht übernehmen“ ändern nichts. In jedem Fall verschwindet die Angabe danach
  aus der Adresszeile (`history.replaceState`, kein neuer Eintrag im Verlauf), damit ein Neuladen nicht noch
  einmal fragt. Kommt bei offener Frage ein zweiter Link, wechselt nur der Inhalt (kein `close()`). In der App
  gibt es keinen Schalter, mit dem Schülerinnen und Schüler den Jahrgang ändern.

Startseite (`src/views/home.js`, seit Welle 11, Schritt 8 und 12; reine Teile getestet in
`test/views/home.test.js`):
- Ganz oben die Karte „Heute“ (statt der großen Trefferquote): `todayCard(state, packs, heute)` →
  `{ title, line, review, cont, small }`. Ist etwas fällig (`repeat.reviewPlan` nicht leer): Titel
  „Wiederholen“, Zeile `reviewListText` („10 Aufgaben aus Intervalle 4, Tonleitern 5 und Noten lesen 12“),
  Hauptknopf `#homeReview` „Wiederholung starten“ (`ctx.show("practice", { mode: "wiederholen" })`), daneben
  „Weiter üben: …“. Sonst „Bereit für eine Runde?“ mit dem Satz zur Tagesserie (`streakText`), „Weiter üben“
  als Hauptknopf und klein `#homeSmall` „Nächste Wiederholung: morgen“ bzw. bei leerem Kasten
  `BOX_EMPTY_TEXT` („Was du ohne Hilfen mit mindestens 8 von 10 schaffst, kommt am nächsten Tag zum Wiederholen
  wieder.“, W-B8). Kein Zähler für Versäumtes. `continueText` („Weiter üben: Tonleitern, Stufe 6“ bzw.
  „Starten: …“), `continueId(state, packs)` = `klasse.nextUp` oder `state.current`; „Weiter üben“ und „Theorie
  lernen“ (bis 10.12.2026 „Erst anschauen“; Reiter aus `learn.learnTabOf`) nehmen diese Stufe.
  Seit Welle 14: Sind Hörstufen fällig und lässt die Runde sie aus (Ton aus bzw. kein Web Audio, `reviewPlan` mit
  `{ sound: audio.available() }`), steht klein „Hörstufen warten, bis du den Ton einschaltest.“ (`HEAR_WAIT_TEXT`)
  bzw. ohne Web Audio „Auf diesem Gerät kann die App keinen Ton spielen. Hörstufen werden ausgelassen.“
  (`HEAR_NONE_TEXT`) – auch, wenn daneben andere Stufen fällig sind (Entscheidungen Sandra 07.12.2026, M1 C 1/C 2).
  Seit Welle 15 C steht in der Karte immer der ruhige Knopf `#homeStoff` „Nach Stoff wiederholen“ (nach „Theorie
  lernen“) → `ctx.show("practice", { mode: "stoff-wahl" })`; ist etwas fällig, hat die Karte damit vier Knöpfe.
- Stufenkarten: `levelHtml(s, pack, l, dueSet, cur)` (Titel und Unterzeile über `engine.keepTogether`); fällige
  Stufen (`repeat.due`) tragen die Marke „↻ wieder dran“ (`againHtml`, das Zeichen ist `aria-hidden`); umrandet
  ist die Stufe von „Weiter üben“. Den Paketnamen trägt immer die Überschrift darüber, nie die Unterzeile.
  `packShort(pack)` (Kurzname `pack.short`, sonst `title`) wird auch in `practice.js` genutzt.
- Seit Welle 15 B ist jedes Paket ein `<details class="pack">` (`packsHtml`, rein): offen nur das Paket mit der Stufe von
  „Weiter üben“ (`packOpen(ids, continueId)`), Kopf mit Name und `packSummary` („n von m geschafft“ nach `klasse.geschafft`,
  dazu `packAgainHtml` mit eigener Klasse `pack-again`); „Darüber hinaus“ geht auf, wenn die Stufe dort steht (`hinausOpen`).
- Seit Welle 15 C als erste Zeile im aufgeklappten Paket, über den Stufen und vor dem Hinweis „… Noten sitzen noch
  nicht“ (Sandra 08.12.2026 nach der Prüfung; nicht im Kopf `<summary>`), je Paket bzw. Paketgruppe eines Abschnitts
  mit Jahrgang der Knopf „Dieses Paket wiederholen“ (`STOFF_PACK_TEXT`, `stoffPackBtnHtml(s, pack, ids)`, Klasse `st-pack-btn`), nur wenn
  `packStoffIds` nicht leer ist (offene Stufen ohne Hilfen der Gruppe). Die IDs stehen auf dem Knopf
  (`data-stoff-ids`, gelesen über `stoffPackIds`); ein Klick startet `ctx.show("practice", { mode: "stoff", ids })`
  und ändert weder die gemerkte Auswahl (`state.stoff`) noch `state.current`.
- Ohne Jahrgang je Paket ein aufklappbarer Abschnitt. Mit Jahrgang `homeSections(state, packs)` aus `klasse.sections`: klein
  der Hinweis „Jahrgang 6 · über den Link deiner Lehrkraft“ (`klasseHint`), „Jetzt dran“ (je Paket mit kleiner
  Überschrift `h3` wie die anderen Abschnitte, `homeSections(…).jetzt.groups`, Korrektur J-B5/L-B2; leer:
  `nothingNewText` „In Jahrgang 9 kommt nichts Neues dazu. …“ bzw. `allDoneText` „Was in Jahrgang 7 neu ist, hast du mit mindestens 8 von 10 geschafft. …“), „Schon dran gewesen“
  (je Paket), „Darüber hinaus“ (`<details>`, zugeklappt außer mit der aktuellen Stufe, je Paket). Titel in `SECTION_TITLES`.

Üben (`src/views/practice.js`; reine Teile getestet in `test/views/practice.test.js`):
- `render(arg)`: ohne `arg` die Startkarte der aktuellen Stufe; `{ mode: "grundlagen", levelId, only }` startet
  „Grundlagen wiederholen“ zur Stufe (`only`: nur diese Grundlage(n), nach einem Fehlermuster); `{ mode:
  "wiederholen" }` startet die Runde „Wiederholen“ aus `repeat.reviewPlan` (ist nichts fällig: Startseite).
  Seit Welle 15 C: `{ mode: "stoff-wahl" }` zeigt die Auswahlkarte „Wiederholen nach Stoff“ (`#pStoff`), `{ mode:
  "stoff", ids?, done? }` startet deren Runde aus `repeat.stoffPlan` (`ids` aus „Dieses Paket wiederholen“, ändert die
  gemerkte Auswahl nicht; `done` aus „Noch eine Runde“, nur in der Sitzung; ohne Plan wieder die Auswahlkarte).
  Beide laufen über `playMixed` → `engine.makeMixed` und `engine.startMixed`; Kopf `MIXED_HEAD`, Titel
  `basicsTitle` („für Intervalle, Stufe 3“) bzw. `reviewTitle` („10 Aufgaben aus 3 Stufen“); die Wahl
  Buchstaben/Klaviatur ist dort verborgen.
- Startkarte (Reihenfolge seit der Korrektur J-B1, damit der Start weit oben steht): Hinweis `#pHint` (ein `div`;
  mit `level.hintMore` darin ein natives `<details class="hint-more">` aus `startMore(level, ctx)`, zu Beginn zu,
  Tippfläche mindestens 44 px, Text per `textContent` – Tonleitern 7, bis Welle 15: 10, „Reihenfolge der Vorzeichen“) →
  (mit Empfehlung: Grund `#pBasicsWhy` → `#pBasics` als Hauptknopf) → `#pStart` „Runde starten“ → (ohne
  Empfehlung: `#pBasics` ruhig) → `#pNeeds` „Dafür brauchst du: …“ → Tastatur-Hinweis `#pKeys`. `#pBasics`
  „Grundlagen wiederholen · 6 Aufgaben“ (`BASICS_LABEL`). `needsHtml`: eine fortlaufende Zeile mit Kommas, je
  Voraussetzung ein Knopf im Textfluss mit sichtbarer Stufe (`needLabel`: „Notenstufen zählen (Intervalle 2)“,
  Fähigkeit ohne Klammerzusatz), der ihre Startkarte öffnet (J-C1). Empfehlung aus `repeat.basicsOffer` (nie
  gespielt, wieder dran oder zuletzt unter 8 von 10), Grund `reasonText`: „Tipp: „Vorzeichen im Violinschlüssel“
  hast du in der App noch nicht geübt.“ (Wortlaut Sandra, 26.11.2026). Nie Pflicht. `ueberlauf.mjs` prüft
  Reihenfolge und Lücken auf allen Startkarten (`startCards`) und gibt die Lage der Knöpfe für acht Karten aus
  (`START_CARDS`); bei 320 × 640 mit Empfehlung beginnt der erste Knopf auf Intervalle 3, Tonleitern 9 (bis Welle 15:
  12) und seit Welle 12 Noten lesen 12 im ersten Bildschirm (geprüft, `FIRST_SCREEN_320`; gemessen 13.12.2026: 569,
  569 und 576 px, Grenze 580), Tonleitern 7 (bis Welle 15: 10) nicht (641 px).
- Ergebniskarte der normalen Runde: Satz `engine.resultMessage(stars, { correct, total, short })` (10 von 10
  „Stark, alles richtig.“; mit Fehlermuster oder „Grundlagen wiederholen“ zuerst nur der erste Teil, z. B. „Noch
  wacklig.“), dazu `repeatNote` (Karteikasten über `repeat.afterRound`: „Geschafft – kommt morgen zum Wiederholen
  wieder.“ (J-B8), „Wiederholung: sitzt · wieder in 7 Tagen.“, „Wiederholung: noch wacklig · morgen noch einmal.“
  bzw. bei einer schwachen Runde in einer nicht fälligen Stufe „Wiederholung: morgen noch einmal.“, W-B7) und
  `resultBasics(packs, pack, level, correct, log)` → `{ first, gaps, only }` mit **höchstens einem**
  Fehlermuster (J-B7/W-B6; der erste Denkschritt vor dem zweiten): ein Satz ohne Rahmen (`gapText`, ohne die
  Fehler nachzuzählen: „Der erste Schritt (Notenstufen zählen) hat oft nicht geklappt. Das übst du in Intervalle,
  Stufe 2.“; einschrittige Stufen ohne Behauptung über die Ursache, W-B5: „Drei Antworten lagen daneben. Die
  Grundlagen dazu findest du in Noten lesen, Stufe 5.“) und darunter genau ein Hauptknopf („Grundlagen
  wiederholen“ mit nur den Grundlagen des Musters, bzw. „Stufe 3 mit Hilfen üben“, `openLabel`), dazu nur
  „Nochmal“ und „Übersicht“. Ohne Muster unter 5 Richtigen (`BASICS_BELOW`) „Grundlagen wiederholen“ mit allen
  Voraussetzungen zuerst, sonst „Nochmal“, „Stufe n“ (wenn offen), „Übersicht“. Rückweg zum Gerüst (Korrektur
  nach der Prüfung Welle 12, W-B3): Stufe ohne Hilfen unter 8 Richtigen (`HELP_BELOW`), Stufe davor mit Hilfen →
  `helpOffer` („Stufe 11 mit Hilfen üben“, wie `practiceOffer`) als Hauptknopf, kurzer Ergebnissatz, höchstens drei
  Knöpfe; Reihenfolge und Wegfall („Stufe n“, dann „Übersicht“) in `resultActions`.
- Ergebniskarte „Wiederholen“: je Stufe `reviewLine` mit der Zahl der Richtigen („Noten lesen 12 · 4 von 4 · ✓ sitzt
  · wieder in 7 Tagen“, „Notenwerte 5 · 2 von 3 · ↻ fast · morgen noch einmal“, „… · ↻ noch wacklig · …“;
  `verdictText`, `URTEIL_TEXT`; Zeichen `aria-hidden`, nicht rot), nur bei „noch wacklig“ ein Knopf
  (`reviewOffers` → `practiceOffer`: „Stufe 4 mit Hilfen üben“ bzw. „Stufe 5 üben“; nicht bei „fast“,
  Nachprüfung), „Noch eine Wiederholung“ nur, wenn weiter etwas fällig ist; Sterne nur als Anzeige, der Satz nur
  „Stark.“ / „Gut.“ / „Solide Basis.“ / „Noch wacklig.“ (kein Sterne-Versprechen, J-B2/L-B1).
- Ergebniskarte „Grundlagen wiederholt“ (`basicsResultPlan(packs, res, counted)`, J-B6/L-B4/W-B3): je
  Grundlage eine Zeile `perLevelLine` („Intervalle 2 · 0 von 3“, Kurzname), bei Fehlern darunter ein Knopf
  `needOffer` („Intervalle 1 mit Hilfen üben“, „Noten lesen 12 üben“); Hauptknopf ist dieser Knopf, wenn eine
  Grundlage zur Hälfte oder mehr danebenlag, „Zurück zu Stufe n“ nur bei höchstens einem Fehler, sonst keiner.
  Eine fällige Grundlage, die als Wiederholung zählte (`repeat.afterBasicsLevels`, W-B4 b), zeigt ihr Urteil in
  ihrer Zeile (`reviewLine`: „Noten lesen 12 · 3 von 3 · ✓ sitzt · wieder in 7 Tagen“) und hat keinen Knopf.
- „Wiederholen nach Stoff“ (seit Welle 15 C): Auswahlkarte `#pStoff` (Klassen `st-`) aus reinen Bausteinen –
  `stoffModel(state, packs, heute, { available })` (je Paket mit Stufen ohne Hilfen eine Gruppe mit „alle“-Häkchen
  und „n gewählt“, je Stufe `stoffLabel` „Stufe n · {skill, sonst Titel}“ und `stoffMarks`: „beste Runde 9/10“, „noch
  nie geübt“ (nie geübt nach `repeat.practiced` und ohne Kasteneintrag), „↻ wieder dran“; gesperrte Stufen grau (Name in
  `--muted`, kein `opacity`, Korrektur C9) mit `lockText`; „n gewählt“ zählt nur offene Stufen, eine gemerkte gesperrte
  Stufe bleibt angehakt und abwählbar, aber nicht wieder wählbar (Korrektur C2); mit Jahrgang „Vorschlag für Jahrgang n“ aus
  `repeat.stoffSuggest`; Zeile `HEAR_WAIT_TEXT`/`HEAR_NONE_TEXT` bei gewählten Hörstufen ohne Ton), `stoffCardHtml`,
  `stoffToggle` (Häkchen bzw. „alle“; gespeichert nur über `repeat.setStoff`). Nach „Vorschlag“ bleibt der Fokus auf
  dem Vorschlag-Knopf (`stoffFocusAfterSuggest`, Korrektur C1). Startknopf `stoffStartLabel` „Runde starten · 10
  Aufgaben“ (Zahl aus `RUNDE_WIEDERHOLEN` wie die Runde, Korrektur C5), bei leerer Auswahl gesperrt mit „Wähle mindestens eine Stufe.“. Runde über `playMixed("stoff", …)`, Kopf
  `MIXED_HEAD.stoff`, Titel `reviewTitle`; danach `repeat.afterStoffLevels` und die Karte „Stoff wiederholt“
  (`stoffResultPlan`: Zeilen wie „Grundlagen wiederholt“, ohne hervorgehobenen Knopf darin) mit „Noch eine Runde“
  (Hauptknopf, `done` über `stoffDone`), „Auswahl ändern“, „Übersicht“.
  Mit Vorschlag der Lehrkraft (seit Welle 15 E, AP 3; nur wenn `repeat.stoffLkOf` nicht leer ist): `stoffModel`
  bekommt `lk = { ids, n, gleich, zu }` (`n` bereinigt gezählt, `gleich` = `repeat.stoffLkGleich`, `zu` = vorgeschlagen ∩
  angehakt ∩ gesperrt; ohne Vorschlag fehlt `lk`, Modell und Karte wie vor 15 E – Vergleichsstand
  `test/views/stoff-karte-cd64699.js`), `suggest` ist dann `null` (F6: kein „Vorschlag für Jahrgang n“), jede **offene**
  vorgeschlagene Stufe trägt zuletzt die Marke „Vorschlag“ (`STOFF_LK_MARK`, Klasse `st-lk-mark`). An der Stelle von
  `#stSuggest` stehen die Zeile `#stLkInfo` (`aria-live="polite"`, `stoffLkInfo(lk)`: K1 `STOFF_LK_GLEICH` bzw. K2
  `stoffLkAnders(n)`, dazu K3 `stoffLkZu(zu)`) und der Knopf `#stLk` „Vorschlag deiner Lehrkraft zurückholen“
  (`repeat.stoffLkHolen`, speichern, Karte neu aufbauen, Fokus zurück auf `#stLk`); `applyStoff` führt `#stLkInfo` nach
  jedem Häkchen nach. Die Ansicht liest `klasse.stoff` nie direkt. **Zählweise (Prüfung AP 1, C3, entschieden in AP 3):**
  Vorschlag zählen roh in `klasseText`/`STOFF_NOTE_ENTFAELLT` (was die Lehrkraft geschickt hat: `klasse.stoffVon`),
  bereinigt auf der Karte (`stoffLkOf`: die Stufen, die der Knopf zurückholt); gleich, solange Umbenennungen
  `klasse.stoff` mitnehmen und der Vorschlag über einen Link kommt. **Grenzfall (Prüfung AP 3, C6):** Trägt ein Stand nur
  noch veraltete IDs (roh nicht leer, bereinigt leer – über die App nicht erreichbar, nur aus einer von Hand gebauten
  Sicherung oder nach einer Umbenennung ohne Umstellung), nennen Startseite, Statistik und Dialog „Vorschlag zum
  Wiederholen: n Stufen“, die Karte zeigt keinen Vorschlag (kein `lk`, kein `#stLk`).
- `open(arg)` (für die Konsole und `docs/screens/ueberlauf.mjs`) = `ctx.show("practice", arg)`.

Lernen (`src/views/learn.js`, seit Welle 11, Schritt 2, W3; reine Teile getestet in `test/views/learn.test.js`):
- Reiter je Inhalt `LEARN_TABS`: Tonhöhen (`noten`) · Notenwerte · Takt · Tonschritte (`schritte`, seit Welle 16: die
  beiden Tafeln „Bauplan Dur“ je Schlüssel, deshalb mit Schlüsselwahl; „Tonleitern“ hat seitdem keine) · Intervalle ·
  Tonleitern · Dreiklänge
  (`dreiklang`, seit Welle 13; vorher `akkorde`) · Kadenz (`kadenz`, seit Welle Kadenz AP 6: Tafeln „So liest du ein
  Akkordsymbol“, „Haupt- und Nebenstufen als Akkordsymbol“ und „Die einfache Kadenz“ je Schlüssel, deshalb mit Schlüsselwahl) · Hören (`hoeren`, seit Welle 14: sieben Tafeln ohne Schlüssel,
  Abspielknöpfe mit `data-play`, drei davon Vorführungen), Reihenfolge wie `PACKS`, „Takt“ hinter „Notenwerte“ (Test). Ein Reiter mit der `id` eines Pakets
  zeigt dessen Tafeln ohne eigenes `tab`; „Tonhöhen“ zeigt zusätzlich die Notenzeile zum Antippen und „Alle
  Namen zeigen“. `learnCardsHtml(packs, clef, c, tab)` und `mountCards(packs, clef, root, tab)` nehmen den
  Reiter.
- ARIA-Muster „Tabs“ (`role="tab"`, `aria-selected`, `aria-controls="lPanel"`), Aktivierung beim Fokus,
  wandernder Tabindex; Pfeiltasten umlaufend, Pos1/Ende (`nextTab(ids, cur, key)`); der Tastatur-Handler hängt
  an der Leiste `#lTabs`, nicht an `document`. Bei schmalen Fenstern rollt die Leiste in sich
  (`overflow-x: auto`, Einrasten am Anfang eines Reiters); `tabScroll(…)` rechnet die kleinste Rollweite, bei
  der der gewählte Reiter ganz sichtbar ist, nur beim Öffnen der Ansicht und beim Wechsel des Reiters.
- Die Schlüsselwahl erscheint nur, wenn der Reiter eine Tafel je Schlüssel hat oder „Tonhöhen“ ist
  (`tabHasClef`). Der gewählte Reiter bleibt für die Sitzung (`lTab`); `render({ tab })` öffnet einen Reiter
  („Theorie lernen“, `learnTabOf(packs, levelId)`: `level.learnTab`, sonst die `id` des Pakets).
- Seit Welle „Liedanfänge“, AP 4: `wireLieder(root, c)` (neben `wireSprueche`, Delegation am Bereich `#lLegend`; `c` =
  `{ get state, save }`): „Eigenes Beispiel“ klappt das Formular und T11a auf (Fokus ins Feld) – auf einem vollen Platz
  nicht, dort setzt es gleich die Meldung „voll“ (`aktion` „auf“, Korrektur-AP, K4); nach jeder Änderung auch
  `leerSatz` neu; eine Meldung rückt über die untere Leiste ins Bild (`scrollIntoView` „nearest“,
  `scroll-margin-bottom` von `.lied-msg` wie `#pNext`, K1); „Hinzufügen“ oder Enter im Feld
  (nicht beim Zusammensetzen, `isComposing`) → `aktion` „dazu“, „Entfernen“ → `aktion` „weg“; bei `ok` `c.save()` und nur
  die Liste des Platzes neu (`eigeneHtml`), die Meldezeile über `meldeZeile` (nur bei `melden`). Fokus: nach „Hinzufügen“
  im Feld, nach „Entfernen“ auf dem nächsten „Entfernen“ des Platzes, sonst auf „Eigenes Beispiel“. Der Kontext der
  Lerntafeln ist an allen drei Stellen (`legendHtml`, `draw` → `mountCards`, `remountSpruch`) `kontext()` =
  `hoeren-lieder.tafelKontext(ctx.state, ctx.mebis)`.

Für Lehrkräfte (`src/views/lehrkraft.js`, seit Welle 11, Schritt 12; reine Teile getestet in
`test/views/lehrkraft.test.js`): Anrede „Sie“. Die Seite setzt **nichts** auf dem Gerät (kein `ctx.state`, kein
`ctx.save`, kein `localStorage`; Test), sie erzeugt nur Link und Code; jedes Öffnen beginnt mit Jahrgang 5 und
seiner Voreinstellung. Auswahl Jahrgang 5 bis 13, Kästchen „Musisches Gymnasium“, je Paket „bis Stufe …“
(`optionsFor(pack)`: 0 = „noch nichts“, sonst Nummer und Titel; seit Welle 14 darunter klein, nur wenn es das Paket
„Hören“ gibt: „Hören braucht Ton – am besten mit Kopfhörern. Wer nicht hören kann, überspringt diese Stufen; nichts
anderes hängt davon ab.“ (`HOEREN_HINWEIS`; die Zusage prüft `test/hoeren-jahrgang.test.js`: keine Kante auf
`hoeren-*`, keine fremde Stufe öffnet sich über „Hören“)), seit Welle 13 darunter „Tonarten bei
Stufendreiklängen und Dominantseptakkord“ (`#tVz`, `vzOptions()`: „bis 2 Vorzeichen“ … „bis 7 Vorzeichen“, Hinweis
„Gilt für die Stufen 9 bis 16 von „Dreiklänge“. Ebenso für alle Stufen von „Kadenz und Akkordsymbole“ und für die
Stufen 5 bis 8 von „Hören 2“.“, der zweite Satz seit Welle Kadenz AP 6, um „Hören 2“ ergänzt, im Korrektur-AP der Welle
Liedanfänge zu einem Satz zusammengezogen); ein Wechsel von Jahrgang oder Zweig setzt die Auswahl auf die
Voreinstellung (`presetForm`, Tonarten bis 4 Vorzeichen), der Knopf „Voreinstellung für Jahrgang n“ ist nur bei
eigener Auswahl aktiv (`isPreset`, auch bei geänderter Tonarten-Auswahl). Link: `linkFor(base, form, packs)` über `klasse.buildLink` (nur Abweichungen von der
Voreinstellung), Basis `baseOf(location)` = `origin + pathname`; dazu `removeLinkFor(base)` (`#klasse=keine`).
Beide als Text (markierbar, „Link kopieren“ mit Rückmeldung „Kopiert“; ohne Zugriff auf die Zwischenablage wird
der Text markiert) und als QR-Code (`qrHtml(link, label, scale)`, Klasse 8 px je Modul `QR_SCALE`, Entfernen
6 px `QR_SCALE_SMALL`, beide mit Ruhezone; passt der Text nicht in einen Code, steht `QR_TOO_LONG`).
Beschriftung für Screenreader `qrLabel(form)` („QR-Code für Jahrgang 6“) bzw. `REMOVE_LABEL`. „QR-Code groß
zeigen“ öffnet `<dialog id="qrBig">` (füllt die Breite; Esc oder „Schließen“, Fokus zurück auf den Knopf).
„Zurück zur App“ führt zur Startseite. Farben des Codes über die Tokens `--qr-dark`/`--qr-light` (hell und
dunkel gleich: schwarz auf weiß, Test in `test/css.test.js`).
Karte „Vorschlag zum Wiederholen“ (seit Welle 15 E, AP 2; zwischen „Was ist dran?“ und „Link für die Klasse“): Formular-
feld `form.stoff` (Liste von Stufen-IDs, fehlt = kein Vorschlag; `klasseOf` hängt es an, damit auch Link, `#tWhat`,
QR-Beschriftung und Lernpaket). `#tStoff` aus reinen Bausteinen – `stoffGruppen(packs, chosen)`, `stoffFormHtml`
(je Paket mit Stufen ohne Hilfen ein aufklappbarer Block in den Klassen der Auswahlkarte der Schülerin `st-*`, Daten-
attribute `data-lk-pack`, `data-lk-all`, `data-lk-id`, `data-lk-count`; je Stufe „Stufe n · {Titel}“),
`stoffFormToggle` (Häkchen bzw. „alle“; „an“ nur über `klasse.stoffWaehlbar`, kein Import aus `practice.js` oder
`repeat.js`), `stoffFormApply` (nachführen ohne Neuaufbau) –, Zeile `#tStoffZahl` (`stoffZahlText`: „Kein Vorschlag“,
„1 Stufe im Vorschlag“, „n Stufen im Vorschlag“), Knopf `#tStoffLeer` „Vorschlag leeren“ (gesperrt ohne Vorschlag;
danach Fokus auf das erste „alle“). Jahrgang, Zweig und „Voreinstellung für Jahrgang n“ lassen den Vorschlag stehen
(F7, `mitStoff`); jedes Öffnen beginnt ohne Vorschlag, alles zugeklappt. Mit allen Paketen weit weg von der
Voreinstellung **und** vielen vorgeschlagenen Paketen passt der Link nicht mehr in einen Code (`QR_TOO_LONG`, Zahlen
in PLAN Welle 15 E, 3.5; seit Welle Kadenz AP 6 mit acht Paketen schon ab drei Paketen weit weg von der Voreinstellung bei
allen vorgeschlagenen Stufen, gemessen in `test/views/lehrkraft.test.js`); der Link selbst funktioniert. Kopfsatz T1: „Der Link enthält nur den Jahrgang, die Auswahl
der Stufen, die Auswahl der Tonarten und Ihren Vorschlag zum Wiederholen – keine Namen, keine Ergebnisse.“

Statistik (`src/views/stats.js`, seit Paket F) exportiert reine Hilfsfunktionen
(getestet in `test/views/stats.test.js`):

- Seit Welle „Liedanfänge“, AP 4: `resetFrage(mebisModus)` – Rückfrage bei „Fortschritt zurücksetzen“ (T23, Entwurf):
  `RESET_FRAGE` „Wirklich alles löschen? Deine Merksprüche und deine eigenen Liedbeispiele bleiben.“, wo die App eigene
  Beispiele anbietet (`hoeren-lieder.eigeneAn`), sonst `RESET_FRAGE_OHNE_LIEDER` „Wirklich alles löschen? Deine
  Merksprüche bleiben.“. Die Zusage prüft ein Test am Code (`spruch`, `aktiv`, `eigeneOf` vor und nach `store.reset`
  über alle Schreibwege und 2000 Schritte). Grenze: ein Platz in einer Form, die weder die App schreibt noch eine
  Sicherung durchlässt (nur von Hand im Speicher des Browsers), fällt bei `reset` weg (`brauchbareLieder`).

- `weakList(notes, limit = 6)`: Einträge aus `state.notes` mit `bad > 0`,
  absteigend nach `bad` (Gleichstand nach Name), `[{ key, bad, ok, pct }]`;
  `pct` ist der Balken relativ zum größten Wert
- `levelRow(level, entry, repEntry, heute)`: `{ id, no, title, played, best, stars, pct, fach, zuletzt }`
  für eine Stufe (`pct` = `best · 10`); seit Welle 11 `fach` (1 bis 5, nur bei Stufen ohne Hilfen mit Eintrag
  in `state.rep`, sonst `null`) und `zuletzt` (der spätere Tag aus `rep.zuletzt` und der letzten normalen
  Runde `levels[id].day`; ebenfalls nur mit Eintrag im Kasten, sonst `null`; mit `heute` zählen Tage nach
  heute nicht – nach vor- und zurückgestellter Uhr kein „zuletzt geübt am“ aus der Zukunft, Nachprüfung)
- `levelGroups(packs, levels, rep, heute)` (die Statistik übergibt `today()`): Stufen je Paket in der Reihenfolge der
  Registry, je Gruppe `{ id, title, rows, played, stars, maxStars }`;
  unbekannte IDs in `state.levels` werden übergangen
- `levelRowText(row)`: „8/10 · 3× gespielt“ bzw. „noch nicht gespielt“; ohne normale Runde, aber im Kasten oder
  in einer gemischten Runde geübt „noch keine eigene Runde“ (`levelGroups(packs, levels, rep, heute, state)` setzt
  `row.practiced` über `repeat.practiced`, nur wenn wahr; Nachprüfung Welle 15 C, C-N2)
- seit Welle 11: `boxHtml(fach)` (das Fach als fünf Kästchen, `role="img"`, „Fach 3 von 5“), `lastText(day)`
  („zuletzt geübt am 24.11.“), `BOX_NOTE` (Erklärung über der Liste, nur wenn etwas im Kasten ist),
  `klasseNote(k)` („Jahrgang 6 (über den Link deiner Lehrkraft)“, `#sKlasse`); am Ende der Statistik der
  Textlink „Für Lehrkräfte“ (`href="#lehrkraft"`)
- Notenkarte (seit Paket G, Container `#sHeat`): `heatRows(notes, clef, perRow = 7)`
  liefert für `"treble"` oder `"bass"` die Stammtöne aus `HEAT_NOTES` in
  `packs/noten.js` (Violin c' bis a'', Bass E bis c') als Zeilen zu höchstens
  7 Zellen; `heatAccList(notes)` die 16 Vorzeichen-Noten (`HEAT_NOTES.acc` = Vorräte der Stufen 12 und 14),
  `heatAccGroups(notes)` daraus seit Welle 12 zwei Listen „Vorzeichen im Violinschlüssel“ und „Vorzeichen im
  Bassschlüssel“ (`CLEF_NAME`, ohne Stufennummer); `HEAT_NOTES.treble`/`.bass` und `BLITZ_POOL` (Blitz: weiter die
  26 Stammtöne, gezählt nur der Buchstabe) heißen nach den Vorräten (`VORRAT.violin`, `VORRAT.bass`);
  `heatCell(n, clef, entry)` → `{ key, n, clef, name, helm, status, cls, ok,
  total, pct, avg, detail }`. `cls` folgt `HEAT_CLS` (sicher `"ok"`, langsam
  `"warn"`, unsicher `"bad"`, neu `"new"`, grau über `--muted`; das Blau `ghost` bleibt der Ansicht „Lernen“); unter jeder Note stehen Name und
  Trefferquote (Knopf `.heat-cell`, mindestens 24 px breit; bis 360 px rückt die Zeile 8 px in den Innenrand der
  Karte, bis 340 px ist die Quote etwas kleiner), Antippen zeigt `detail`, z. B. „Fis (fis', Violin): 12 von 15
  richtig, im Schnitt 2,1 s“. `pct` und `avg` kommen wie die Farbe aus
  `recent` (letzte 12 Antworten); weicht das von der Gesamtzahl ab, lautet
  `detail` z. B. „… zuletzt 11 von 12 richtig (insgesamt 30 von 45) …“.

Karte „Fortschritt sichern“ (seit Welle 15 D, AP 2; seit Welle 15 G im Reiter „Sichern“, `src/views/sichern.js`,
`<section id="view-sichern">`, Kopf „Sichern“ / `<h2 id="sSichernTitel">`; IDs, Texte und Abläufe unverändert aus
`stats.js` verschoben; Texte nur aus `src/sicherung.js`, per `textContent`):
`#sSichernTitel`, `#sSichernText`, Knöpfe `#sBackup` „Sicherung speichern“ und `#sRestore` „Sicherung laden“ (öffnet
`<input type="file" id="sFile" hidden>`), Meldung `#sBackupMsg` (`aria-live="polite"`, `render` leert sie), Tipp
`#sHomeTip` (`homeTip(navigator, window)`, versteckt bei `""`). `#sResetRow`, `#sKlasse` und „Für Lehrkräfte“ bleiben
am Ende der Statistik (eigene Karte). Die Knöpfe werden einmal in `init` verdrahtet. Abläufe ohne
DOM: `backupSave(state, { now, save, nav, doc })` → „Sicherung erstellt: …“ nach Teilen/Download, `""` nach Abbruch;
`backupPick(file, state, packs, now)` → `null` (keine Datei), `{ msg }` (Größe unbekannt oder über `MAX_BYTES` – vor
dem Lesen –, nicht lesbar, keine/neuere Sicherung) oder `{ stand, datei, geraet }` (Zeilen des Dialogs);
`backupAnswer(returnValue, device, stand)` → `mergeImport(device, stand)` nur bei `"ja"`, sonst `null`;
`persistAfterRound(state, nav, ask)` ruft `askPersist` erst bei `answered > 0`, `persistOnBackup(nav, ask)` ohne Bedingung (beide nicht abgewartet; Korrektur C4). „Sicherung speichern“ startet erst `backupSave`, dann `persistOnBackup` – zur Vorsicht, damit das Teilen-Blatt den Klick behält (`askPersist` wartet heute zuerst auf `persisted()`); ein Test verlangt `nav.share` vor dem ersten `persisted()` (Folgekorrektur C-N3). Die Kacheln maskieren ihre Werte (`esc`, Korrektur A1). Dialog
`<dialog id="sicherungDialog" class="klasse-dialog">` mit `#sicherungDatei`, `#sicherungGeraet`, `#sicherungNote`,
Knöpfen `#sicherungYes` (`value="ja"`, „Laden“) und `#sicherungNo` („Nicht laden“, bekommt den Fokus); erst `close`
mit `returnValue === "ja"` setzt `ctx.state`, ruft `ctx.save()` und `render()` von „Sichern“ (das `ctx.renderTop()`
ruft; die Statistik zeigt den Stand beim nächsten Öffnen) und meldet „Sicherung geladen.“;
`returnValue` wird vor jedem Öffnen geleert, `#sFile.value` nach jeder Wahl (dieselbe Datei noch einmal wählbar).

## Sicherungsdatei (`src/sicherung.js`, seit Welle 15 D)

Datei `{ app: "notenheld", art: "sicherung", format: 4, gespeichert: ISO-Zeit, tag: "JJJJ-MM-TT", stand }`
(`backupOf`, `backupText`; Name `backupName(now)` = `notenheld-sicherung-JJJJ-MM-TT.json`). `readBackup(text, boxIds,
now)` → `{ ok: true, stand, tag }` oder `{ ok: false, grund: "keine" | "neuer" }`; der Stand wird vorher und nach
`store.fromSaved` (derselbe Weg wie `load`) streng geprüft (`standOk`, Korrektur A1/B1/C1): nur Felder aus
`STAND_FELDER` (`fresh()` plus `stoff`, `geuebt`, `lieder`), jedes in der Form, die die App schreibt (Zahlen ganz und ≥ 0, Sterne
0–3, `best`/`last` 0–`RUNDE_MAX`, Tage „JJJJ-MM-TT“, Stufen-IDs `/^[a-z]+-\d+$/`, Jahrgang wie `setKlasse`, keine
Schlüssel `__proto__`/`constructor`/`prototype`); sonst „keine“. Ein neues Feld im Stand verlangt einen Eintrag dort
und `SICHERUNG_FORMAT` + 1. Format 2 seit Welle 16 (neuer Marker `"schritte-neu"`, neue Bedeutung der
Tonleitern-IDs, kein neues Feld): Eine App vor Welle 16 meldet bei einer Datei mit Format 2 „neuer“; Dateien mit
Format 1 laden weiter und werden über `fromSaved` umgestellt; eine Datei mit Format ≥ 2 ohne den Marker
(`MARKER_AB_FORMAT`) gilt als „keine“. Format 3 seit Welle 15 E (Unterfeld `klasse.stoff`, kein neuer Marker,
`MARKER_AB_FORMAT` bleibt `{ 2: "schritte-neu" }`): Eine App mit Format 2 meldet bei einer Datei mit Format 3 „neuer“
(statt „keine“ wegen `klasse.stoff`); Dateien mit Format 1 und 2 laden weiter, die Form von `klasse.stoff` gilt für
alle Formate (`klasseOk`: nicht leere Liste von Stufen-IDs). Format 4 seit Welle „Liedanfänge“, AP 2 (neues Feld
`lieder` oben im Stand, eigene Liedbeispiele; kein neuer Marker, `MARKER_AB_FORMAT` bleibt): Eine App mit Format 3
meldet bei einer Datei mit Format 4 „neuer“ (statt „keine“ wegen des unbekannten Felds); Dateien mit Format 1 bis 3
laden weiter, die Form von `lieder` gilt für alle Formate. `FELD_OK.lieder` (`liederOk`): einfaches Objekt, Schlüssel
nur `PLATZ_ID`, je Platz 1 bis `LIED_JE_PLATZ` Texte, jeder 1 bis `LIED_MAX` Zeichen, `zeichenOk`, genau so, wie
`fuegeHinzu` speichert (NFC, ohne Rand, innen nur einzelne Leerzeichen), kein Text doppelt (ohne Groß-/Kleinschreibung);
`{}` erlaubt; die Form je Platz ist `lieder.listeOk` (eine Quelle). `mergeImport` nimmt `lieder` aus der Datei (fehlt es dort, fehlt es danach). Obergrenzen (Folgekorrektur C-N1): Zähler (`xp`, `dayStreak`, `answered`, `correct`,
`bestCombo`, `blitzRecord`, `levels[].played`, `notes[].ok`/`bad`) ≤ `store.ZAEHLER_MAX` = 10^9, `notes[].sec` ≤
`store.SEK_MAX` = `ZEIT_DECKEL · ZAEHLER_MAX`, jede Zeit in `hsec` ≤ `ZEIT_DECKEL`, `correct ≤ answered` (fehlend = 0),
je Aufgabe `timed ≤ ok`; nicht `sec ≤ ZEIT_DECKEL · timed` (2a1edc9 schrieb `sec` ungedeckelt). Die Schreibwege in
`store.js` sättigen an denselben Grenzen (`recordAnswer`, `zaehleAntwort` – auch für `engine.countAnswer` –,
`recordRound`, `recordMixedRound`, `recordBlitz`, `touchStreak`, `mergeLevel`), damit kein Stand aus einer
angenommenen Datei die nächste eigene Sicherung zu „keine“ macht; für echte Werte ändert sich nichts. `FELD_OK` ist
exportiert (nur für den Test C-N2). Tests (`test/sicherung.test.js`, „C-N1: …“, „C-N2: …“): ein Stand an allen Grenzen,
über jeden Schreibweg weitergespielt, ergibt nach jedem Schritt eine Sicherung, die lädt; 17 echte Stände aller
Fassungen (`test/sicherung-alt.json`, v1 bis Welle 15 C) laden über `load` → Sicherung → `readBackup` unverändert; die
Schreibstellen am Stand werden im Quelltext gesucht (`src/**/*.js`: `s`, `state`, `ctx.state`, `hooks.state`,
`c.state`, in `sicherung.js` `out`; `=`, `+=`, `??=`, `++` … auch mit `[…]`/`.x` dahinter, `Object.assign` auf den
Stand oder `fresh()`; Ausnahmen mit Grund in `KEIN_STANDFELD`), jedes gefundene Feld muss in `STAND_FELDER` und
`FELD_OK` stehen; `alleSchreibwege()` (`test/sicherung-faelle.js`) läuft jeden Schreibweg einmal, `STAND_FELDER` muss
genau `fresh()` ∪ diese Felder sein. `mergeImport(device, stand)`: alles aus der Sicherung, `klasse` des
Geräts bleibt (sonst die aus der Datei), `klasseOffen` je Paket als Maximum. `summary(state, packs)` → `{ sterne,
aufgaben }` für die Dialogzeilen `dlgDatei`/`dlgGeraet` (zwischen Zahl und Wort ein geschütztes Leerzeichen, seit AP 3:
kein Umbruch „5 / Sterne“ bei 320 px). Gerät: `homeTip(nav, win)` (nur Safari auf iPhone/iPad, `isIosSafari`, nicht in der
Home-Bildschirm-App), `saveFile(text, name, { nav, doc })` → `"teilen" | "abgebrochen" | "download" | "keiner"`
(Teilen-Blatt nur bei `isMobile(nav)`, sonst Download), `askPersist(nav)` (einmal
je Sitzung, nur wenn `persisted()` false liefert). Bis Welle „Liedanfänge“ kein neues Spielstand-Feld (seitdem `lieder`, siehe oben); nur `store.load`/`store.save` greifen
auf `localStorage` zu. `src/app.js`: `ctx.roundDone` ruft `sichern.persistAfterRound(ctx.state, navigator)` nach der Ergebniskarte
(Üben, gemischte Runden, Blitz), `ctx.save` speichert nur;
die Tastatur ruht, solange `#sicherungDialog` offen ist.

Im mebis-Modus (seit Welle 15 F, AP 3; `ctx.mebis`): `persistAfterRound`/`persistOnBackup` liefern `false` (kein
`persist()`), kein Home-Tipp; `#sSichernText` zeigt `SICHERN_TEXT_MEBIS` nur, wenn die App in mebis speichert
(`schreibbar(sitzung.status)`, also ok/leer), sonst ist der Text leer (Titel und Knöpfe bleiben); der Dialog
„Sicherung laden?“ zeigt dann `dlgMebis(sum)` „In mebis: …“ und `DLG_ERSETZT_MEBIS`, sonst die Zeilen der
Web-Version; `#sKlasse` „Jahrgang 6 (aus dem Lernpaket deiner Lehrkraft)“, wenn `state.klasse` gleich der Einstellung
des Pakets ist (`sameKlasse`).

## mebis-Lernpaket (`src/zip.js`, `src/scorm.js`, `src/mebis-paket.js`, seit Welle 15 F)

Lehrkräfte laden auf „Für Lehrkräfte“ (Karte „In mebis als Lernpaket“, Knopf `#tMebis`, Meldung `#tMebisMsg`, Texte
`MEBIS_*` in `views/lehrkraft.js`) ein SCORM-2004-Paket herunter, das sie in ihren mebis-Kurs legen; mebis speichert
dann den Stand im Kurs. Keine ZIP im Repo: das Paket entsteht im Gerät aus der laufenden Version.

- **Paket bauen** (`mebis-paket.js`): `baueMebisPaket({ k, packs, holen = fetch })` → `{ name, bytes }`; jede Datei aus
  `PAKET_DATEIEN` (= `PRECACHE` aus `sw.js` ohne `./`, gleiche Reihenfolge; `test/mebis-paket.test.js` hält das fest)
  muss mit `ok` kommen, sonst Error → „Das Lernpaket konnte nicht erstellt werden. …“. Inhalt: `imsmanifest.xml`
  (`manifestXml`, SCORM 2004 4th Edition, ein SCO, feste Kennungen `KENNUNGEN` `notenheld` / `notenheld-org` /
  `notenheld-item` / `notenheld-res` – nie ändern, sie tragen in mebis die Daten beim Ersetzen), `index.html` über
  `paketIndexHtml(html, klasseWert(k, packs))`: `<html lang="de" data-modus="mebis" data-klasse="…">` (Attribut-escaped,
  `data-klasse` = Teil des Lehrkraft-Links nach `#`, `""` ohne Einstellung), ohne `<link rel="manifest">`. Dateiname
  `paketName(k, packs)`: `notenheld-mebis-jahrgang-7.zip`, `…-jahrgang-7-mug.zip`, `notenheld-mebis-eigene-auswahl.zip`
  (Auswahl weicht von der Voreinstellung ab), ohne Einstellung `notenheld-mebis.zip`. Gespeichert über
  `lehrkraft.saveZip` (wie `sicherung.saveFile`, Typ `application/zip`: Teilen-Blatt auf Handy/Tablet, sonst Download).
- **ZIP** (`zip.js`): `zipStored(eintraege, datum)` – lokale Köpfe + zentrales Verzeichnis, Methode 0, UTF-8-Bit;
  `python3 -m zipfile -t` im Test.
- **Verbindung** (`scorm.js`): `findApi(win)` sucht `API_1484_11` im Fenster und bis zu `SUCHTIEFE` = 10 Eltern, dann
  in `opener`. `start(...)` → Sitzung mit `status` aus `STATUS`:
  `ok` (gelesen) · `leer` (`cmi.suspend_data` `""` mit `GetLastError()` in `LEER_CODES` = 0 oder 403) · `ohne-api` ·
  `unlesbar` (kaputt, `z1:` ohne `DecompressionStream`, über `MAX_BYTES`) · `neuer` (Sicherungsformat einer neueren
  Version) · `fehler` (`Initialize` nicht `"true"` – außer `"false"` mit `SCHON_GESTARTET` 103 –, Fehlercode beim
  Lesen, Ausnahme, Zeitlimit `ZEITLIMIT_MS` = 3 s). Geschrieben wird nur bei `ok`/`leer` (`schreibbar`). Mit
  Schnittstelle wird in jedem Status `cmi.exit = "suspend"` gesetzt und `cmi.completion_status` `unknown`/`not
  attempted` → `incomplete`, dann `Commit`. Genutzt werden nur `cmi.suspend_data`, `cmi.exit`,
  `cmi.completion_status` (keine Bewertung, keine Zeit).
- **Format**: `cmi.suspend_data` ist das Sicherungsformat aus Welle 15 D (`backupText`, gelesen über `readBackup` mit
  `boxIds`): ein Format, eine Prüfung, kein neues Spielstand-Feld, `SICHERUNG_FORMAT` wie die Sicherungsdatei (bis
  Welle 15: 1, seit Welle 16: 2, seit Welle 15 E: 3, seit Welle „Liedanfänge“: 4 mit dem Feld `lieder` – eigene
  Liedbeispiele stünden damit im mebis-Modus in `cmi.suspend_data`; **seit AP 4 (vorsichtige Variante)
  `LIEDER_IN_MEBIS` = false**: `fuerMebis(stand, liederInMebis)` nimmt `lieder` aus einer flachen Kopie des Stands, bevor
  er nach mebis geht – in `kodiere` (vierter Parameter `liederInMebis`) und in jedem Schreiben der Sitzung
  (`speichereJetzt`: Entprellung, Verlassen der Seite, `beenden`; Option `liederInMebis` von `start`); der Stand im
  Speicher der Seite bleibt. Zurück zum Plan: `LIEDER_IN_MEBIS` = true. Für diesen Fall gilt: der vollste erlaubte Stand `lieder` macht den Text
  9101 Zeichen länger, Test „höchstens 10 000“ – beides gilt für den ungepackten Text; gepackt prüft ein zweiter Test
  mit schlecht packbaren Texten (72 × 60 pseudozufällige CJK-Zeichen), dass auch der große Probestand unter
  `SUSPEND_MAX` bleibt; ein mebis-Stand mit älterem Format lädt (Format 1 wird
  umgestellt), ein Stand mit neuerem Format im alten Paket gilt dort als „neuer“, nichts wird geschrieben). Bis `SUSPEND_MAX` =
  64.000 Zeichen (Moodle `CMIString64000`) roh, darüber `"z1:" + Base64(deflate-raw)` über `CompressionStream`
  (`packe`/`entpacke`, beim Entpacken bei `MAX_BYTES` gedeckelt); auch gepackt zu groß oder ohne Strom → Status
  `fehler` + Meldung, nichts geschrieben.
- **Adapter** `sitzung.storage` für `store.useStorage`: `getItem(KEY_V2)` → zuletzt gesetzter Wert, sonst
  `JSON.stringify(stand)` (null ohne Stand); jeder andere Schlüssel (auch `KEY_V1`) → null; `setItem` merkt den
  neuesten Wert und plant das Schreiben (Entprellung `ENTPRELLUNG_MS` = 10 s, kodiert wird einmal je Schreiben);
  `removeItem` tut nichts. `store.load` schreibt nichts zurück; Umstellungen gehen mit dem nächsten Speichern nach
  mebis. Im mebis-Modus also kein `localStorage` (geteilte Schul-iPads; alle mebis-Pakete teilen einen Ursprung).
- **Schreiben**: `speichereJetzt()` (roh synchron, gepackt asynchron; ein älterer gepackter Lauf überschreibt keinen
  neueren), `beenden()` (Offenes schreiben, dann `Terminate`). `verdrahte(win, doc)`: `visibilitychange` hidden →
  schreiben; `pagehide` ohne `persisted` → `beenden`, mit `persisted` nur schreiben; `pageshow` mit `persisted` →
  `location.reload()`. Ein gepackter Stand kann beim Entladen abbrechen (nur sehr große Stände; die Entprellung
  schreibt ihn meist vorher).

## Adaptive Auswahl (`src/adapt.js`, seit Paket G)

Rein, ohne DOM, getestet in `test/adapt.test.js`. Die Startwerte stehen als
Konstanten oben in der Datei und sind zum Justieren nach dem Test mit Kindern
gedacht, keine Forschungswerte: `MIN_ANTWORTEN = 6`, `QUOTE_SICHER = 0.7`,
`LANGSAM_SEK = 4`, `ANTEIL_ZUFALL = 0.3`, `GEWICHT = { neu: 2, unsicher: 4,
langsam: 2, sicher: 1 }`, `FENSTER = 12`, `ZEIT_DECKEL = 10`, `MIN_ZEITEN = 3`
(die letzten drei festgelegt von Sandra am 19.11.2026).

- `recent(entry)`: Kennzahlen `{ ok, n, timed, avg }`. Hat der Verlauf `hist`
  mindestens 6 Einträge, zählen nur die letzten 12 Antworten und die letzten
  12 Zeiten aus `hsec`; sonst die Gesamtwerte (alte Spielstände). So hält ein
  früher oft falsch gelesener Ton eine Note nicht lange rot.
- `status(entry)`: aus `recent`: `"neu"` (weniger als 6 Antworten),
  `"unsicher"` (Trefferquote unter 70 %), `"langsam"` (sonst, wenn mindestens
  3 Zeiten gemessen sind und die richtigen Antworten im Schnitt über 4 s
  dauern; Einträge ohne Zeitmessung nie), `"sicher"`
- `weight(entry, heute)`: Gewicht nach `GEWICHT`; seit Welle 11 (Schritt 9) bekommt eine sichere Aufgabe,
  deren `last` mindestens `TAGE_WIE_NEU` = 7 Tage vor `heute` liegt, das Gewicht von „neu“ (fehlendes,
  beschädigtes oder künftiges `last` und ein Aufruf ohne `heute` ändern nichts). Mit `heute` rufen `pickAmong`
  (Intervalle, Tonleitern) und seit Welle 12 (W-C4) auch `pickWeighted` („Noten lesen“: `ctx.heute`, sonst der
  örtliche Tag `today()`)
- `pickWeighted(items, keyOf, notes, prev, rand = Math.random, heute)`: nie dieselbe
  Aufgabe wie `prev` (Vergleich über `keyOf`); mit Wahrscheinlichkeit 0,3
  gleichverteilt, sonst nach Gewicht; ohne `notes` gleichverteilt
- `pickAmong(cands, keyOf, notes, rand, heute, baseOf)` (seit Welle 11): gewichtete Wahl aus einer schon
  gefilterten Liste, ohne eigene Regel zu `prev` (die Regeln der Vorräte wendet das Paket vorher an); mit
  Wahrscheinlichkeit 0,3 (und immer ohne `notes`) zählt nur das Grundgewicht `baseOf` (sonst 1, z. B. die
  seltene Prime), sonst `baseOf · weight(…, heute)`
- `countUnsure(notes, keys)`: Anzahl unsicherer Einträge (Hinweis auf der
  Startseite bei „Noten lesen“, Schlüssel aus `NOTE_KEYS` in `packs/noten.js`;
  Text aus `unsureText(k)` in `views/home.js`)

Die Engine ruft `question(prev, ctx)` mit `ctx = { notes: state.notes, state }`
(`makeRound(level, count, ctx)`; `state` seit Welle 10 für den gewählten Merkspruch in der Rückmeldung,
`ctx.round` enthält die bisher erzeugten Aufgaben der Runde). Pakete ohne zweiten Parameter laufen
unverändert. Die gewichtete Auswahl nutzen „Noten lesen“ (alle 15 Stufen, `pickWeighted`) und seit Welle 11
„Intervalle“ und „Tonleitern“ (`pickAmong`, siehe Themenpakete), Blitz nicht. Die Aufgaben einer Runde
entstehen beim Start, die Gewichte wirken also ab der nächsten Runde.

## Wiederholung über Tage und Voraussetzungen (`src/repeat.js`, seit Welle 11)

Rein, ohne DOM und ohne Speicher, getestet in `test/repeat.test.js` und `test/repeat.sim.test.js`. Nur `enter`,
`applyReview`, `afterRound` (verändern `state.rep`), `afterBasics` (verändert `state.basics`) und
`afterBasicsLevels` (verändert `state.basicsOk` und über `applyReview` bzw. `enterAfterMistake` `state.rep`), seit
Welle 15 C `setStoff` (`state.stoff`), `afterStoffLevels` (wie `afterBasicsLevels`, dazu `enter`), `markPracticed`
(`state.geuebt`), `enterAfterMistake` (`state.rep`) und `afterMixedAnswer` (beide) schreiben in den
übergebenen Zustand. Tage sind Texte `"JJJJ-MM-TT"` (örtlich, `store.today`). Leitsatz: Nichts hier sperrt eine
Stufe; was fällig ist, ist ein Angebot.

Karteikasten nach Leitner (Schritte 4 und 8). Konstanten (Sandra, 24.11.2026, bzw. Feinplan): `ABSTAENDE = [1, 3,
7, 14, 30]` (Fach 1 … 5), `FAECHER`, `RUNDE_WIEDERHOLEN = 10`, `RUNDE_GRUNDLAGEN = 6`, `MAX_STUFEN = 3`,
`MIN_AUFGABEN_RATEN = 4`.
- Einheit ist die **Stufe ohne Hilfen** (`inBox(level)`); innerhalb der Stufe wählt die gewichtete Auswahl der
  Pakete die Aufgaben. `boxIds(packs)`: alle Stufen ohne Hilfen in der Reihenfolge der Pakete.
- `enter(state, id, heute)`: neu in Fach 1, fällig morgen (nur ohne vorhandenen Eintrag).
- `due(state, packs, heute)`: fällige Stufen, am längsten fällig zuerst, bei Gleichstand Grundlagen vor dem, was
  auf ihnen aufbaut (Reihenfolge der Pakete, dann der Stufen); Einträge zu unbekannten Stufen oder Stufen mit
  Hilfen bleiben außen vor. `nextDue(state, heute)`: frühester künftiger Tag oder `null`. Beide über
  `isDueEntry(e, heute)`: fällig ist auch ein Eintrag „aus der Zukunft“ (Uhr vor- und zurückgestellt, Korrektur
  W-C1: `zuletzt` mehr als `TOLERANZ_TAGE` = 1 nach heute oder `faellig − heute` über dem Abstand des Fachs plus
  1; Einträge der Umstellung mit `zuletzt: null`: Grenze 30 Tage). Der Tag Spielraum fängt Reisen nach Westen ab.
- `reviewPlan(state, packs, heute)` → `[{ id, n, guess? }]` (`guess: true` nur an Ratestufen) für die Runde „Wiederholen“: die ersten höchstens drei
  fälligen Stufen, zusammen 10 Aufgaben (10 / 5 + 5 / 4 + 3 + 3); Stufen mit `guess` bekommen den größten Anteil
  und mindestens 4 Aufgaben – reicht das bei drei Stufen nicht, kommen nur die ersten zwei (5 + 5), die dritte
  bleibt fällig. Leer, wenn nichts fällig ist. Nach langer Pause zeigt die App so immer nur die nächste Runde.
  Seit Welle 14 `reviewPlan(state, packs, heute, opts)`: Bei `state.muted` bzw. `opts.sound === false` (kein Web
  Audio) kommen Hörstufen (`isHearLevel(level)`: `level.hear === true`) nicht in den Plan; sie bleiben fällig und
  behalten ihr Fach (nichts hier schreibt `state.rep`), mit Ton nimmt die Runde sie wie jede andere Stufe (Zusage 4
  in `test/hoeren-jahrgang.test.js`). `hearOnlyWaiting(state, packs, heute)` wird seit der Entscheidung zu M1 C 2 von
  der Startseite nicht mehr benutzt (bleibt mit Tests).
- `passed(n, fehler, guess)`: „sitzt“ bei höchstens ⌊n / 5⌋ Fehlern (3 oder 4 Aufgaben: alle richtig; 5: einer
  daneben; 10: zwei, also 8 von 10); Ratestufen (`guess`, Korrektur W-B1) bei höchstens 2 · ⌊n / 10⌋ (4 und 5: alle
  richtig, 10: zwei), Raten besteht so höchstens in 6,3 %. `verdictOf(n, fehler, guess)` → `"sitzt"`, `"fast"`
  (genau ein Fehler, nicht bestanden, ab 3 Aufgaben; Korrektur W-B2) oder `"wacklig"`. `withGuess(perLevel, plan)`
  reicht `guess` aus dem Plan an das Ergebnis der Runde weiter. `applyReview(state, perLevel, heute)` mit `perLevel =
  [{ id, n, ok, guess? }]`: sitzt → ein Fach weiter (höchstens 5), fällig nach dessen Abstand; fast → Fach bleibt,
  morgen wieder; wacklig → ein Fach zurück (nicht unter 1), morgen wieder. Fach 5 bleibt 5 und kommt alle 30 Tage.
  Ergebnis je Stufe `{ id, n, richtig, urteil, sitzt, fach, inTagen, faellig }`.
- `afterRound(state, level, correct, heute)` nach einer normalen Runde: Stufe mit Hilfen → nichts; noch nicht im
  Kasten → ab 8 Richtigen in Fach 1 (`neu: true`); im Kasten und fällig → wie eine Wiederholung mit 10 Aufgaben;
  nicht fällig und ab 8 Richtigen → nichts (viel Üben am selben Tag verlängert den Abstand nicht); nicht fällig und
  unter 8 → morgen wieder fällig, Fach bleibt (`vorgezogen: true`, Korrektur W-B7).
- Texte: `dueText(inTagen)` („heute“, „morgen“, „in 3 Tagen“), `dayText(day)` („24.11.“).

Voraussetzungen (Schritt 5): `needsOf(packs, id)` (`level.needs` oder die Voreinstellung, siehe Themenpakete),
`stepNeedsOf(level, q, i)` (`q.steps[i].needs`, sonst `level.stepNeeds[i]`, sonst `null` = die Stufe sagt nichts
je Schritt), `skillOf(level)` (`skill`, sonst Titel), `needsText(packs, id)` (Intervalle 3: „Notenstufen zählen (Prime bis
Oktave) · Vorzeichen im Violinschlüssel“; die Stufen-IDs von „Noten lesen“ seit Welle 12).

„Grundlagen wiederholen“ und Fehlermuster (Schritt 7):
- `basicsPlan(packs, id, n = 6, only)` → `[{ id, n }]` aus `needsOf`, gleich verteilt, der Rest an die ersten
  (6 / 3 + 3 / 2 + 2 + 2 / 2 + 2 + 1 + 1); `only` (ID oder Liste) nach einem Fehlermuster.
- `basicsOffer(state, packs, id, heute)` → `{ show, recommend, reason }`: `show`, wenn die Stufe
  Voraussetzungen hat; `recommend`, wenn eine Voraussetzung nie geübt wurde (`practiced`: keine normale Runde und
  keine beantwortete Aufgabe in einer gemischten Runde; auch eine über den Jahrgang geöffnete), fällig ist oder
  zuletzt unter 8 von 10 lag (`levels[id].last`) – und seit dem Merker
  `state.basics[id]` (Tag der letzten Grundlagen-Runde mit höchstens einem Fehler, `afterBasics`) kein Auslöser
  neu zutraf; als „seit“ gilt je Voraussetzung der spätere Tag aus diesem Merker und `state.basicsOk[need]`
  (Korrektur W-B4). `reason = { kind: "nie" | "faellig" | "schwach", id }`. Eine nur in gemischten Runden geübte
  Stufe (`played` 0, Eintrag in `geuebt`) kann nur „faellig“ sein, nie „schwach“ (es gibt keine normale Runde, die
  „zuletzt unter 8 von 10“ belegen könnte; Korrektur B1 nach der Prüfung von Welle 15 C). Damit sie fällig werden
  kann, kommt eine nie normal gespielte Voraussetzung mit einem Fehler in einer Grundlagen- oder Stoff-Runde in den
  Kasten (Fach 1, morgen fällig; `enterAfterMistake`, B2 nach der Nachprüfung, Sandra 08.12.2026). Folge: Nach einer
  solchen Runde fehlt die Empfehlung höchstens bis zum nächsten Tag; dann kommt sie mit „… ist wieder dran.“
  (`faellig`), bis die Stufe in „Wiederholen“ (oder einer Grundlagen-/Stoff-Runde) bestanden ist.
- `practiced(state, id)` und `markPracticed(state, perLevel, heute)` (Korrektur B1, Sandra 08.12.2026: Merker je
  Stufe): geübt heißt `levels[id].played > 0` oder ein Tag in `state.geuebt[id]`. `markPracticed` trägt für jede
  Stufe mit `n > 0` den Tag ein; seit der Nachprüfung (C-N1, Sandra 08.12.2026) schon bei jeder beantworteten Aufgabe
  einer gemischten Runde (Wiederholen, Grundlagen, Stoff): `practice.js` `playMixed` gibt `engine.startMixed` den Hook
  `onAnswer` mit, der `afterMixedAnswer(state, packs, kind, { id, ok }, heute)` ruft (Merker, bei einer falschen
  Antwort in Grundlagen oder Stoff dazu `enterAfterMistake`). Auch eine mit „← Start“ abgebrochene Runde zählt so. Danach richten sich die Marke „noch nie geübt“ der Auswahlkarte (`stoffMarks`, dazu ohne
  Kasteneintrag) und der Tipp „… hast du in der App noch nicht geübt.“ (`needTrigger` „nie“). `s.levels` bleibt
  unberührt; die Kasten-Regel der Stoff-Runde (nie gespielt + alles richtig → Fach 1) bleibt bei `played`.
- `afterBasicsLevels(state, packs, perLevel, heute)` nach jeder Grundlagen-Runde (Korrektur W-B4): stimmten alle
  Aufgaben einer Voraussetzung, `state.basicsOk[id] = heute`; ist sie fällig, hatte mindestens
  `MIN_AUFGABEN_GRUNDLAGE` = 3 Aufgaben und ist bestanden, zählt das als ihre Wiederholung (`applyReview`); hatte sie
  Fehler und wurde nie normal gespielt (ohne Eintrag), `enterAfterMistake` (Fach 1, ohne Urteil). Seit Welle 15 C
  auch nach jeder Stoff-Runde (über `afterStoffLevels`, je gewählte Stufe).
- `enterAfterMistake(state, packs, id, heute)` (B2, Sandra 08.12.2026: c): eine Stufe ohne Hilfen mit `played` 0 und
  ohne Kasteneintrag kommt in Fach 1 (`enter`, fällig nach `ABSTAENDE[0]` Tagen) – wie „nie gespielt + alles richtig
  → Fach 1“; keine Mindestzahl an Aufgaben. Schon vorhandene Einträge bleiben genau, wie sie sind (kein Rückschritt),
  `s.levels` bleibt unberührt. Kein Urteil und kein neuer Text: Die Ergebniskarte zeigt die Zeile „… · k von n“ mit
  dem Knopf zum Üben wie bisher.
- `gapsOf(packs, level, log)` → `[{ need, count, step, helps? }]` mit `count ≥ LUECKE_AB` (3): je Aufgabe mit
  Schritt `i` daneben zählt jede Grundlage aus `stepNeedsOf(level, null, i)` einmal; sagt die Stufe nichts je
  Schritt, zählt eine Antwort daneben für `needsOf` als Ganzes. Sonderfall Intervalle 4 (zweiter Schritt ohne
  Grundlage, Stufe davor mit Hilfen): der Eintrag nennt jene Stufe mit `helps: true` („Stufe 3 mit Hilfen
  üben“). In gemischten Runden gibt es keine Muster.
- Die Grundlagen-Runde trägt keine Sterne ein, schaltet nichts frei und ändert den Karteikasten nicht (Ausnahmen:
  eine fällige, bestandene Voraussetzung und eine nie gespielte mit Fehler, siehe `afterBasicsLevels`); jede Antwort zählt in der Statistik ihrer
  eigenen Stufe (über `statKey`).

„Wiederholen nach Stoff“ (seit Welle 15 C; PLAN „Feinplan Welle 15 C“): Die Schülerin wählt selbst Stufen ohne Hilfen.
- `stoffOf(state, packs)`: einziger Leseweg für `state.stoff` – nur IDs, die es gibt und die `inBox` sind, ohne
  Doppelte, in der Reihenfolge der Pakete; Müll (kein Array, fremde IDs) ergibt `[]`. Gesperrte Stufen bleiben
  gemerkt, kommen aber nicht in die Runde. `setStoff(state, packs, ids)`: einziger Schreibweg, speichert dieselbe
  bereinigte Liste; eine leere Auswahl löscht das Feld (`delete state.stoff`).
- `stoffPlan(state, packs, heute, opts, { ids, done })` → `[{ id, n, guess? }]` wie `reviewPlan`: Kandidaten `ids`
  (bereinigt wie `stoffOf`) bzw. `stoffOf`, davon nur offene Stufen (`isUnlocked`); ohne Ton fallen Hörstufen heraus
  (bleiben nur Hörstufen, kommen sie doch in den Plan, damit das Ton-Tor der gemischten Runde erscheint); ohne `done`
  (waren alle schon dran: von vorn); Reihenfolge fällig (am längsten fällig zuerst) → nicht im Kasten → übrige nach
  `rep.zuletzt` → Paketreihenfolge; die ersten `MAX_STUFEN`, verteilt mit der inneren `shareOut` (aus `reviewPlan`
  herausgezogen, Verhalten von `reviewPlan` unverändert).
- `afterStoffLevels(state, packs, perLevel, heute)`: zuerst `afterBasicsLevels` (fällig und bestanden → ein Fach
  weiter; nicht bestanden ändert nichts; nie gespielt mit Fehler → Fach 1 ohne Urteil, B2), dazu kommt eine Stufe ohne Kasteneintrag, die nie gespielt wurde
  (`levels[id].played` fehlt oder 0), mit mindestens `MIN_AUFGABEN_GRUNDLAGE` Aufgaben alle richtig, in Fach 1
  (`enter`). Die Stoff-Runde stuft nie zurück, schreibt nie `state.levels` (keine Sterne, keine Freischaltung) und
  ändert weder `isUnlocked` noch `klasse.sections`; XP wie die Grundlagen-Runde (10 je Richtige).
  Neuer Zustand seit Welle 15 C (Prüfung C7): **im Kasten, nie gespielt** – eine über die Stoff-Runde (alles
  richtig) bzw. nach einem Fehler in einer Grundlagen- oder Stoff-Runde (B2) aufgenommene Stufe hat einen Eintrag in
  `rep`, aber `played` 0. Sie kommt in „Wiederholen“ wie jede andere; die Statistik nennt
  sie „noch keine eigene Runde“ (`NO_OWN_ROUND`), die Startseite zeigt keine beste Runde; für `needTrigger` ist sie
  geübt (`geuebt`) und kann nur „faellig“ sein. Eine Stoff-Runde mit allem richtig setzt auch `basicsOk[id]`
  (über `afterBasicsLevels`): Die Empfehlung „Grundlagen wiederholen“ der Stufen, die darauf aufbauen, verschwindet
  dann wie nach einer Grundlagen-Runde.
- `stoffSuggest(state, packs)`: die Voraussetzungen (`needsOf`) aller Stufen in „Jetzt dran“, nur offene Stufen ohne
  Hilfen, in Paketreihenfolge; ohne Jahrgang `[]`.

Vorschlag der Lehrkraft zum Wiederholen (seit Welle 15 E, AP 1; PLAN „Welle 15 E“, Abschnitte 2 und 3.3): Der
Lehrkraft-Link kann einen Vorschlag tragen (`k.stoff`, siehe „Jahrgang“); nach „Übernehmen“ steht er als
`state.klasse.stoff` im Stand und ist bei „Wiederholen nach Stoff“ angehakt. Er öffnet und sperrt nichts (`isUnlocked`,
`sections`, `levels`, `rep`, `klasseOffen` sind mit und ohne Vorschlag gleich; Folgen-Test in `test/repeat.test.js`).
Zwei Lesungen: roh über `klasse.stoffVon` (Frage „anderer Vorschlag?“, wie `sameKlasse`) und bereinigt über
`stoffLkOf` (Anhaken, Karte, Knopf).
- `stoffLkOf(state, packs)`: einziger Leseweg für `state.klasse.stoff` in den Ansichten, bereinigt wie `stoffOf` (nur
  vorhandene Stufen ohne Hilfen, Paketreihenfolge, gesperrte bleiben); ohne Vorschlag `[]`.
- `stoffLkGleich(state, packs)`: `true`, wenn es einen Vorschlag gibt und `stoffOf` dieselbe Menge ist (Karte K1/K2).
- `stoffLkHolen(state, packs)`: Knopf „Vorschlag deiner Lehrkraft zurückholen“ – `setStoff` mit `stoffLkOf` (alle
  vorgeschlagenen Stufen, auch gesperrte); ohne Vorschlag ändert es nichts.
- `uebernimmKlasse(state, packs, k)`: der Weg nach „Übernehmen“/„Entfernen“ (AP 3 verdrahtet ihn in `app.js`):
  `k.keine` → `store.clearKlasse` (Vorschlag entfällt, Auswahl bleibt); sonst `store.setKlasse` und, wenn der neue
  Vorschlag roh eine andere Menge ist als der bisherige und bereinigt nicht leer, `setStoff` mit dem bereinigten
  Vorschlag. Derselbe Vorschlag (auch mit anderem Jahrgang), ein Link ohne Vorschlag und „Nicht übernehmen“ lassen
  `state.stoff`, wie es ist. Eine unbrauchbare Einstellung wirft, bevor etwas geschrieben ist. → `{ ersetzt }`.
- `klasseStoffNote(state, packs, k)`: Zusatz für den Dialog (Text K6, Entwurf): `STOFF_NOTE_NEU` bei neuem oder
  anderem Vorschlag (dieselbe Bedingung wie `uebernimmKlasse`), dazu `STOFF_NOTE_ERSETZT`, wenn die Schülerin eine
  eigene, andere Auswahl hat; `STOFF_NOTE_ENTFAELLT`, wenn ein bisheriger Vorschlag wegfällt (Link ohne Vorschlag,
  `#klasse=keine`); sonst `""`.
- Z11 („kommt in die Runde, sobald sie offen ist“): Jede angehakte offene Stufe steht nach höchstens ⌈n / 3⌉ Runden
  „Noch eine Runde“ (`stoffDone`) einmal im Plan, solange höchstens eine Ratestufe dabei ist; mit zwei und mehr
  Ratestufen nimmt eine Runde nach der Ratestufen-Regel nur zwei Stufen, dann ⌈n / 2⌉ (Ausnahme: Hörstufen ohne Ton,
  solange andere Stufen da sind).

## Jahrgang (`src/klasse.js`, seit Welle 11)

Rein, ohne Seite und ohne Speicher, getestet in `test/klasse.test.js`. Der Jahrgang kommt **nur** über einen Link
der Lehrkraft auf das Gerät und wird erst nach der Bestätigung gespeichert (`app.js`, `store.setKlasse`).
Leitsatz: Der Jahrgang ordnet und öffnet, er sperrt nie etwas.
- Tabelle „dran bis Stufe n“ je Paket (`DRAN`, `DRAN_MUG` für das Musische Gymnasium; `JAHRGAENGE` 5 bis 13,
  `ZWEIGE = ["mug"]`), Voreinstellung angelehnt an den LehrplanPLUS Gymnasium Bayern, Musik (Zitate und
  Begründung in `docs/PLAN.md`, Welle 11, Abschnitt 4, als Kommentar im Modul; was dort nicht wörtlich steht:
  Abschnitt 8, Punkt 4). Jahrgang 5: Noten lesen 15 (seit Welle 12; vorher 8), Notenwerte 10, Ganz- und
  Halbtonschritte 3 (seit Welle 16), Intervalle 2, Tonleitern 6 (seit Welle 16; bis Welle 15: 9, darin die drei
  Stufen Ganz- und Halbtonschritte), Dreiklänge 0; Jahrgang 6: Intervalle 4, Tonleitern 10 (bis Welle 15: 13),
  Dreiklänge 8; ab Jahrgang 7: Dreiklänge 14
  (bis zum Dominantseptakkord in Grundstellung; seit Welle 13, vorher 4 bzw. 6 Stufen des alten Pakets);
  Musisches Gymnasium ab Jahrgang 6 Intervalle 10, ab Jahrgang 7 Dreiklänge 16 (mit den Umkehrungen des
  Dominantseptakkords). Seit Welle 14 „Hören“: Jahrgang 5 bis Stufe 4 (Ganz- und Halbtonschritt, Rhythmus), ab
  Jahrgang 6 alle 10 (LehrplanPLUS Mu6: Intervalle bis zur Quinte und Dur/Moll „nach dem Höreindruck“), im
  Musischen Gymnasium gleich. Seit Welle Kadenz (AP 6) „Kadenz und Akkordsymbole“: Jahrgang 5 und 6 0, ab Jahrgang 7
  alle 8 (LehrplanPLUS Mu7, Lernbereich 4: „Einfache Kadenz, Haupt- und Nebenstufen“, Akkordsymbole), im Musischen
  Gymnasium gleich. Seit Welle „Hören 2“ (AP 5a) „Hören 2“ (`klang`): Jahrgang 5 0, Jahrgang 6 die Stufen 1–4
  (Intervalle im Zusammenklang; LehrplanPLUS Mu6 „nach dem Höreindruck“), ab Jahrgang 7 alle 8 (Auflösung des
  Dominantseptakkords, Kadenz hören; Mu7 Kadenz und Dominantseptakkord, das Hören steht dort nicht wörtlich), im
  Musischen Gymnasium gleich (PLAN Welle „Hören 2“, Abschnitt 7). `dranFor(jahrgang, zweig)` gibt eine Kopie.
- Ältere Einstellungen ohne `hoeren` (seit Welle 14, kanonische Form wie `vz`): Gelesen wird `dran` nur über
  `dranBis(k, packId)`: ganze Zahl ≥ 0 aus `k.dran[packId]`; fehlt sie und steht `packId` in `NEU_SEIT_W14 =
  ["hoeren", "kadenz", "klang"]` (`kadenz` seit Welle Kadenz AP 6, `klang` seit Welle „Hören 2“ AP 5a, ebenso für
  Einstellungen ohne `kadenz` bzw. `klang`), die Voreinstellung des Jahrgangs und Zweigs; sonst 0 (für die anderen Pakete wie bisher). Benutzt
  von `dranOf`, `sameKlasse`, `eigen` und `store.klasseDran`; beim Laden wird nichts umgestellt und nichts
  gespeichert. Ein schon bestätigter Link von vor Welle 14 fragt nicht noch einmal (`sameKlasse` über `dranBis`),
  ein alter Link ohne `hoeren` ergibt die Voreinstellung; `buildLink` nennt `hoeren` nur bei Abweichung. Die
  Hochwassermarke `klasseOffen.hoeren` hebt `setKlasse`/`clearKlasse` über `dranBis`. Längster Link mit neun
  Paketen (seit Welle „Hören 2“ AP 5a, gemessen 21.12.2026): 176 Zeichen, QR-Code Version 9 (gemessen in
  `test/packs/hoeren.test.js`; mit acht Paketen seit Welle Kadenz AP 6 168 Zeichen, Version 9; mit
  sieben Paketen seit Welle 16 159 Zeichen, Version 9; bis Welle 15 mit sechs Paketen 148 Zeichen, Version 8). `schritte` steht nicht in `NEU_SEIT_W14`: ein fehlender Schlüssel ergibt 0
  (die Umstellung trägt ihn aus `tonleitern` ein, siehe „Ganz- und Halbtonschritte vor Intervalle 3“).
- Alte Links mit `dran=tonleitern:n` (seit Welle 16): `n` wird mit den neuen Nummern gelesen (kein Umrechnen in
  `parseLink`); `n` = 11 … 13 ist ungültig (vorhandener Hinweis); `schritte` kommt aus der Voreinstellung des
  Jahrgangs. Ein Link öffnet damit mehr oder gleich viel, nie weniger (`setKlasse` hebt die Marke nur; Zusage 8,
  `test/klasse.test.js`, `test/schritte-umstellung.test.js`).
- Formen des Links (nur diese Angaben, keine Namen, keine Ergebnisse): `#klasse=6`, `#klasse=6&zweig=mug`,
  `#klasse=6&dran=intervalle:6,dreiklang:2` (nur die Pakete, die von der Voreinstellung abweichen; `n` von 0 bis
  zur Zahl der Stufen), seit Welle 13 jede dieser Formen auch mit `&vz=n` (Tonarten-Auswahl, siehe unten), seit
  Welle 15 E auch mit `&stoff=…` (Vorschlag zum Wiederholen, siehe unten),
  `#klasse=keine` (entfernen). `parseLink(hash, packs)` → `{ jahrgang, zweig, dran }` (`dran` vollständig je Paket;
  dazu `vz`, wenn es von 4 abweicht), `{ keine: true }` oder `null`; streng: unbekannte, doppelte oder leere
  Angaben, unbekannte oder doppelte Pakete, Zahlen außerhalb, führende Null, Großschreibung, `zweig`/`dran`/`vz`
  ohne `klasse`, `vz` außerhalb 2 … 7 und `vz` mit `klasse=keine` verwerfen den ganzen Link (Reihenfolge der
  Angaben beliebig, prozentkodiert erlaubt). Alte Links (bis Welle 12) mit `dran=akkorde:m` (m von 0 bis 6) rechnet
  `parseLink` in „Dreiklänge bis Stufe n“ um (`DRAN_AKKORDE`: 0→0, 1→2, 2→4, 3→8, 4→8, 5→8, 6→10; `akkorde` und
  `dreiklang` im selben Link → verworfen; `ALTE_PAKET_ID`, `NEUE_PAKET_ID`). `buildLink(base, k, packs)`: der
  kürzeste Link (Reihenfolge `klasse`, `zweig`, `dran`, `vz`, `stoff`), `parseLink(buildLink(…))` ergibt wieder `k`
  (Test für alle Einstellungen × `vz`). `isKlasseLink(hash)`: Angabe mit `klasse`, `zweig`, `dran`, `vz` oder `stoff`
  (auch falsch geschrieben).
- Vorschlag zum Wiederholen (seit Welle 15 E, AP 1; PLAN „Welle 15 E“, Abschnitt 3.1): fünfte Angabe
  `stoff=<paket>:<maske>(,<paket>:<maske>)*`, nur zusammen mit `klasse=N`. Maske = Hexzahl in Kleinbuchstaben ohne
  führende Null, größer 0, höchstens `STOFF_HEX_MAX` = 7 Ziffern (Pakete bis `STOFF_STUFEN_MAX` = 28 Stufen, Test für
  alle `PACKS`); Bit n − 1 = Stufe n (`level.no ?? i + 1`). Beispiel `#klasse=7&stoff=intervalle:a,dreiklang:aa` =
  Intervalle 2 und 4, Dreiklänge 2, 4, 6, 8. Wählbar sind nur Stufen ohne Hilfen: `stoffWaehlbar(pack)` → `[{ id, no }]`
  mit derselben Regel wie `repeat.inBox` (Test für jede Stufe). `parseLink` verwirft den ganzen Link bei `stoff` ohne
  `klasse` oder mit `klasse=keine`, unbekanntem, altem (`akkorde`) oder doppeltem Paket, Großbuchstaben, führender
  Null, `0`, mehr als 7 Ziffern, anderem Zeichen, gesetztem Bit ohne Stufe oder auf einer Stufe mit Hilfen; Ergebnis
  `stoff` = Liste der Stufen-IDs in der Reihenfolge der Pakete, mindestens eine; ohne Angabe fehlt das Feld
  (kanonisch wie `vz`). `buildLink` hängt `&stoff=…` als letzte Angabe an (nur Pakete mit mindestens einer Stufe, in
  der Reihenfolge der Pakete; jeder Link ohne Vorschlag bleibt Zeichen für Zeichen gleich) und wirft bei einer ID, die
  keine Stufe ohne Hilfen ist („Ungültiger Vorschlag“). Gelesen wird `k.stoff` in `klasse.js` nur über `stoffVon(k)`
  (roh: die Zeichenketten aus `k.stoff`, sonst `[]`). `sameKlasse` vergleicht zusätzlich die Menge `stoff` (fehlt =
  leer), `klasseText` hängt zuletzt „Vorschlag zum Wiederholen: 1 Stufe“ / „… n Stufen“ an (`vorschlagText`, T8). Das
  mebis-Lernpaket trägt den Vorschlag ohne Codeänderung über `klasseWert` (Name dann
  `notenheld-mebis-eigene-auswahl.zip`).
- Tonarten-Auswahl (seit Welle 13, Entscheidung Sandra 2): „Tonarten bis n Vorzeichen“ für die Stufen 9 bis 16 von
  „Dreiklänge“ (Stufendreiklänge, Dominantseptakkord), `VZ_MIN` 2 … `VZ_MAX` 7, `VZ_WERTE`, ohne Wahl
  `VZ_STANDARD` = 4. Kanonische Form überall: Das Feld `vz` steht nur da, wenn es von 4 abweicht (im Link und im
  Spielstand als `klasse.vz`); gelesen wird es nur über `vzOf(state)` (fehlt, unbrauchbar oder ohne Jahrgang → 4).
  Die Auswahl ändert nur, aus welchen Tonarten Aufgaben kommen; sie öffnet und schließt keine Stufe (keine
  Hochwassermarke, Test).
- `sameKlasse(a, b)` (ein fehlendes `vz` zählt als 4, ein fehlender Vorschlag als leer), `klasseText(k)` („Jahrgang
  6“, „Jahrgang 6, Musisches Gymnasium“, „…, eigene Auswahl“, bei `vz` ≠ 4 „Tonarten bis 3 Vorzeichen“, zuletzt mit
  Vorschlag „Vorschlag zum Wiederholen: n Stufen“), `dranOf(k, packId)`.
- `sections(state, packs)` → `{ jetzt, gewesen, hinaus }` (Listen von Stufen-IDs) oder `null` ohne Jahrgang:
  „Jetzt dran“ ist, was in diesem Jahrgang neu dazukommt (über „dran“ der Voreinstellung des Vorjahrs im selben
  Zweig, bis „dran“) und noch nicht geschafft ist (beste Runde unter 8); „Schon dran gewesen“ alles bis „dran“
  des Vorjahrs und das Geschaffte; „Darüber hinaus“ alles über „dran“. `nextUp(state, packs)`: erste Stufe aus
  „Jetzt dran“ oder `null`.
- Was ein Jahrgang einmal geöffnet hat, bleibt offen (Hochwassermarke `klasseOffen` in `store.js`, Korrektur
  W-A1); `sections` und `nextUp` lesen nur die aktuelle Einstellung.
- Grenze: Der Link ist eine Adresse, kein Schloss; wer ihn kennt, kann ihn öffnen, und wer die Seite „Für
  Lehrkräfte“ findet, kann sich selbst einen Link bauen (PLAN, Welle 11, „Offen für Sandra“ 9). Ein echter
  Schutz ginge nur mit einem Server.

## QR-Code (`src/qr.js`, seit Welle 11)

Eigener kleiner Encoder, ohne Abhängigkeit, ohne Netz, ohne DOM, getestet in `test/qr.test.js` (Rücklesen mit
`test/qrleser.js`) und gegengeprüft mit `docs/screens/qr-gegenprobe.py`. Umfang: QR-Code Modell 2, Byte-Modus
(UTF-8), Fehlerkorrektur M, Versionen 1 bis 10 (bis 213 Bytes); längerer Text → `null`. Feste Tabellen und
Verfahren nach ISO/IEC 18004 (Blockaufteilung, Restbits, Ausrichtungsmuster, Format- und Versionsangabe,
Reed-Solomon über GF(256) mit 0x11D, Zickzack, acht Masken, vier Strafregeln; Strafregel 3 zählt die Ruhezone als
hell).
- `qrMatrix(text, { mask })` → `{ version, size, mask, modules }` oder `null` (`modules[zeile][spalte]`, `true` =
  dunkel; `mask` nur für Tests, sonst – auch bei ungültigem Wert – Wahl nach den Strafregeln, bei Gleichstand die
  kleinere Nummer).
- `qrSvg(text, { scale = 6, margin = 4, label })` → SVG-Text oder `null`: ein `<path>` für die dunklen Module auf
  heller Fläche, Ruhezone `margin` Module, `shape-rendering="crispEdges"`, `role="img"`, `aria-label` (`label`,
  sonst „QR-Code: <Text>“). Farben `var(--qr-dark, #000)` und `var(--qr-light, #fff)`, in hell und dunkel gleich
  (schwarz auf weiß; ein umgekehrter Code ist für viele Scanner unlesbar).
- Weitere Exporte für Tests: `rsRemainder`, `formatBits`, `versionBits`, `strafe`, `versionFor`, `DATENBYTES`,
  `KAPAZITAET`, `MAX_VERSION`.

## Offline und Updates (`sw.js`, `src/app.js`)

`sw.js` legt alle App-Dateien beim Installieren in den Cache `CACHE`
(`notenheld-v<Version>-<Zähler>`; bei jedem Release erhöhen) und liefert sie
„Cache zuerst“ aus; Seitenaufrufe ohne Netz bekommen `index.html`.
`test/sw.test.js` prüft, dass jede Datei aus `src/`, `css/`, `fonts/` und
`icons/` (aus dem Dateibaum gelesen) sowie `index.html`, das Manifest und alle von dort verlinkten Dateien in
`PRECACHE` stehen, die Liste genau den Dateibaum abdeckt (nichts fehlt, nichts zu viel; dazu ausdrücklich
`src/repeat.js`, `src/klasse.js`, `src/qr.js` und `src/views/lehrkraft.js`, damit Seite und QR-Code auch offline
erscheinen), jeder Eintrag als Datei existiert und die Cache-Version seit Welle 11 mindestens
`notenheld-v0.2.0-14` ist, seit Welle 13 mindestens `-16`, seit Welle 14 mindestens `-17`, seit Welle 15 C `-19`, seit Welle 15 D `-20` mit
`src/sicherung.js`, seit der Folgekorrektur C-N1 bis C-N3 `-21`, seit der Korrektur iPhone (10.12.2026) `-22`, seit Welle 15 F `-23` mit `src/zip.js`, `src/scorm.js`
und `src/mebis-paket.js`, seit Welle 15 G `-24`, seit Welle 16 `-25`, seit Welle 15 E `-26`, seit Welle 15 H `-27`, seit Welle Kadenz (AP 7a, live seit 19.12.2026) `-28`, seit Welle „Hören 2“ (AP 6a) `-29`, seit Welle „Liedanfänge“ (AP 5) `-30` (Stand: `notenheld-v0.2.0-30`; seit Welle „Liedanfänge“ mit `src/lieder.js` direkt nach `src/klasse.js` und `src/packs/hoeren-lieder.js` direkt nach `src/packs/hoeren.js`; seit Welle „Hören 2“ mit den vier Dateien des Pakets „Hören 2“ – `klang-kern.js`, `klang-hilfen.js`, `klang-demo.js`, `klang.js`, direkt nach `hoeren-demo.js`; seit Welle Kadenz mit den vier Dateien des Pakets „Kadenz und Akkordsymbole“ – `kadenz.js`, `kadenz-kern.js`, `kadenz-hilfen.js`, `kadenz-demo.js`, zwischen `dreiklang-demo.js` und `hoeren.js`; seit Welle 14 mit den vier Dateien des Pakets „Hören“; seit Welle 13 mit
`src/chord.js` und den vier Dateien des Pakets „Dreiklänge“, ohne `src/packs/akkorde.js`; seit Welle 12 mit
`src/packs/noten-lage.js`, `noten-hilfen.js` und `noten-demo.js`). Beim Aktivieren löscht der Worker alte Caches
der App und übernimmt die offenen Seiten (`clients.claim`). Im mebis-Modus registriert `app.js` keinen Worker (das
Paket enthält `sw.js` nicht; `manifest.webmanifest` liegt bei, ist aber nicht verlinkt).

Updates (seit Paket F): Der neue Worker ruft beim Installieren **kein**
`skipWaiting` auf, sondern wartet. `src/app.js` registriert den Worker (nur
über https oder localhost) und zeigt dann über der Tab-Leiste den Hinweis
`#updateBar` „Neue Version verfügbar“ mit „Später“ (`#updateLater`, blendet
aus) und „Neu laden“ (`#updateReload`). „Neu laden“ schickt dem wartenden
Worker die Nachricht `{ type: "SKIP_WAITING" }`; er ruft `skipWaiting()` auf,
und beim folgenden `controllerchange` lädt die Seite genau einmal neu. Bei der
ersten Installation (noch kein `controller`) erscheint kein Hinweis und die
Seite lädt nicht neu. Kommt die App aus dem Hintergrund zurück
(`visibilitychange`), sucht sie mit `reg.update()` nach einer neuen Version.

## Fortschritt (`src/store.js`)

Zustand (persistiert unter `localStorage["notenheld.v2"]`; im mebis-Modus seit Welle 15 F über
`store.useStorage(adapter)` statt dessen im Adapter der Sitzung aus `scorm.js`, also in `cmi.suspend_data`):

```js
{
  xp, dayStreak, lastDay,
  levels: { "noten-1": { stars, best, played, last, day } },   // last, day seit Welle 11: Richtige und örtlicher Tag der letzten Runde; seit Welle 12 auch { stars: 0, best: 0, played: 0, offen: true }
  notes: { "G (g', Violin)": { ok, bad, sec, timed, last, hist, hsec } },   // je Aufgabe (statKey)
  answered, correct, bestCombo, blitzRecord,
  unlockAll, muted, input, current: "noten-1",
  migrated: ["intervalle-neu", "tonleitern-neu", "notenwerte-neu", "noten-neu", "dreiklang-neu", "wiederholen"],   // einmalige Umstellungen, die schon gelaufen sind (seit Welle 7; "noten-neu" seit Welle 12, "dreiklang-neu" seit Welle 13)
  sprueche: { "kreuze": { wahl: 1 }, "violin-linien": { eigen: "…" } },   // gewählte Merksprüche (seit Welle 10)
  rep: { "intervall-4": { fach: 3, faellig: "2026-12-02", zuletzt: "2026-11-25" } },   // Karteikasten (seit Welle 11)
  klasse: null,   // oder { jahrgang: 6, zweig: "mug" | null, dran: { noten: 15, notenwerte: 10, intervalle: 4, … }, vz?: 2 … 7, stoff?: ["intervall-2", …] } (seit Welle 11; vz seit Welle 13, nur wenn ≠ 4; stoff seit Welle 15 E, nur mit Vorschlag)
  basics: { "intervall-3": "2026-11-25" },   // Tag der letzten „Grundlagen wiederholen“-Runde mit höchstens einem Fehler (seit Welle 11)
  klasseOffen: { noten: 8, intervalle: 10 },   // Hochwassermarke: höchstes je übernommenes „dran“ je Paket (Korrektur W-A1)
  basicsOk: { "noten-12": "2026-11-26" },   // Tag, an dem alle Aufgaben dieser Voraussetzung in einer Grundlagen-Runde stimmten (Korrektur W-B4)
  stoff: ["noten-5", "dreiklang-10"],   // gewählter Stoff für „Wiederholen nach Stoff“ (seit Welle 15 C; fehlt = nichts gewählt, nicht in fresh())
  geuebt: { "noten-5": "2026-12-08" },   // Tag der letzten beantworteten Aufgabe je Stufe in einer gemischten Runde (Welle 15 C, Korrektur B1; nicht in fresh())
  lieder: { "4-auf": ["Alle Vögel sind schon da"] },   // eigene Liedbeispiele je Platz (Welle „Liedanfänge“, AP 2; fehlt ohne Beispiel, nicht in fresh())
}
```

Welle 11 (Schritte 4, 6, 7, 11) bringt nur zusätzliche Felder, keinen neuen Schlüssel:
- `rep`: je Stufe ohne Hilfen `{ fach: 1…5, faellig, zuletzt }` (Tage als `"JJJJ-MM-TT"`, örtlich), gelesen und
  geschrieben nur über `src/repeat.js`. Fortschritt: `reset` löscht ihn.
- `klasse`: die Einstellung der Lehrkraft, geschrieben **nur** über `setKlasse(s, k)` (prüft Jahrgang 5 bis 13,
  Zweig `null`/`"mug"`, `dran` mit ganzen Zahlen ≥ 0; sonst Fehler, der Stand bleibt) und `clearKlasse(s)`, beide
  erst nach der Bestätigung in `app.js` mit dem Ergebnis von `klasse.parseLink`. `dran` wird beim Übernehmen
  vollständig eingetragen (nicht bei jedem Laden neu aus der Tabelle berechnet, damit ein Update der Tabelle die
  Einstellung nicht stillschweigend ändert). Eine Ausnahme gibt es (Welle 13, `migrateDreiklang`, einmal): Stand bei
  „Dreiklänge und Quintenzirkel“ genau die alte Voreinstellung des Jahrgangs, wird daraus die neue Voreinstellung
  von „Dreiklänge“ (z. B. Jahrgang 7: 6 → 14, im MuG 16); jeder andere Wert wird nach `DRAN_AKKORDE` umgerechnet.
  Sonst ändert das Laden die Einstellung nicht. Seit Welle 13 speichert `setKlasse` auch die Tonarten-Auswahl
  (`k.vz` 2 bis 7, als `klasse.vz` nur, wenn ≠ 4; ohne Hochwassermarke, sie öffnet und schließt nichts);
  `clearKlasse` entfernt sie mit dem Jahrgang. Einstellung, kein Fortschritt: `reset` behält sie.
  Seit Welle 15 E (AP 1) auch den Vorschlag zum Wiederholen `klasse.stoff`: Liste von Stufen-IDs (Form „paket-n“),
  mindestens eine, Reihenfolge der Pakete; fehlt ohne Vorschlag (auch in `fresh()`, alte Stände: fehlt = kein
  Vorschlag, keine Umstellung, kein Marker). Geschrieben **nur** in `setKlasse` (prüft ohne Pakete: fehlt/`null` oder
  nicht leere Liste von Zeichenketten der Form `/^[a-z]+-\d+$/`, sonst Fehler, der Stand bleibt; eigene Kopie;
  Quelltext-Test in `test/repeat.test.js`), angehakt über `repeat.uebernimmKlasse`; gelesen nur über
  `repeat.stoffLkOf` (bereinigt) und `klasse.stoffVon` (roh). Keine Hochwassermarke (der Vorschlag öffnet nichts).
  `clearKlasse` entfernt ihn mit dem Jahrgang, `reset` behält ihn, `mergeImport` behält den des Geräts (Teil von
  `klasse`). `STAND_FELDER` unverändert; `FELD_OK.klasse` prüft das Unterfeld; `SICHERUNG_FORMAT` 3. **Wer Stufen-IDs
  umbenennt (`migrate*`), benennt auch `klasse.stoff` um** (wie `state.stoff` in `migrateSchritte`); alte Links nennen
  dann alte Nummern (wie `dran`).
- `basics`: Merker zu „Grundlagen wiederholen“ (`repeat.afterBasics`). Fortschritt: `reset` löscht ihn.
- `lieder` (Welle „Liedanfänge“, AP 2): eigene Liedbeispiele `{ "<Platz>": ["<Text>", …] }` (Plätze aus
  `lieder.PLAETZE`, je Platz 1 bis 3 Texte zu höchstens 60 Zeichen). Fehlt bei der Voreinstellung (nicht in `fresh()`),
  entsteht mit dem ersten Beispiel, verschwindet mit dem letzten. Gelesen (für die Ansicht) nur über `lieder.eigeneOf`,
  mit neuem Inhalt geschrieben nur über `lieder.fuegeHinzu`/`lieder.entferne` (die Ansicht ruft danach `ctx.save()`);
  als Ganzes kopiert von `sicherung.mergeImport` und `backupText`, von `reset` nur mit den brauchbaren Plätzen
  (Nachprüfung edbc125, N2); `load`/`fromSaved`
  lassen es unverändert und schreiben nichts. Notizen, kein Fortschritt: `reset` behält es (nur die brauchbaren Plätze
  über `lieder.brauchbareLieder`, Prüfung Fable AP 2, C4 – ohne einen solchen Platz entsteht kein Schlüssel). In `STAND_FELDER` und `FELD_OK`, `SICHERUNG_FORMAT` 4.
- `klasseOffen` (Korrektur W-A1): Hochwassermarke zum Jahrgang, je Paket das höchste je übernommene „dran“;
  geschrieben nur in `setKlasse` (Maximum aus Marke, bisheriger und neuer Einstellung) und `clearKlasse` (Marke
  bleibt, mindestens das bisherige „dran“); `migrateKlasseOffen` hebt sie beim Laden auf das aktuelle „dran“ (ohne
  Marker, idempotent, in `migrateAll` als letzte). Einstellung wie `klasse`: `reset` behält sie.
- `basicsOk` (Korrektur W-B4): je Voraussetzung der Tag einer fehlerfreien Grundlagen-Runde, seit Welle 15 C auch
  einer Stoff-Runde mit allen Aufgaben dieser Stufe richtig (`repeat.afterBasicsLevels`). Fortschritt: `reset` löscht ihn.
- `levels[id].last` und `.day` (`recordRound`): für „zuletzt unter 8 von 10“ in `repeat.basicsOffer`.
- `stoff` (seit Welle 15 C): Liste von Stufen-IDs ohne Hilfen, gelesen nur über `repeat.stoffOf`, geschrieben nur
  über `repeat.setStoff`. Fehlt bei der Voreinstellung (nicht in `fresh()`); fehlt und leer bedeuten dasselbe. Keine
  Umstellung, kein Marker. Fortschritt: `reset` löscht es (nicht in der Liste, die erhalten bleibt).
- `geuebt` (Welle 15 C, Korrektur B1 nach der Prüfung, Sandra 08.12.2026): Objekt `{ Stufen-ID: "JJJJ-MM-TT" }`, Tag
  der letzten beantworteten Aufgabe der Stufe in einer gemischten Runde (Wiederholen, Grundlagen, Stoff). Fehlt bei
  der Voreinstellung (nicht in `fresh()`); gelesen nur über `repeat.practiced(state, id)`, geschrieben nur über
  `repeat.markPracticed(state, perLevel, heute)` (seit der Nachprüfung je beantworteter Aufgabe über
  `repeat.afterMixedAnswer`, C-N1). Ändert `levels` nicht. Keine Umstellung, kein Marker; ein alter
  Stand ohne das Feld lädt unverändert. Fortschritt: `reset` löscht es.
- Fehlt ein Feld, setzt `load` über `fresh()` den leeren Wert; ein alter Stand wird dadurch nicht neu
  gespeichert (Test).

Örtliches Datum (seit Welle 11, Schritt 4): `localDay(now, offsetMin)` und `today(now, offsetMin)` rechnen den
Tag in Ortszeit (bis Welle 10 in UTC; der Tag wechselte in Malaysia um 8 Uhr morgens, in Bayern um 1 bzw. 2 Uhr
nachts); `offsetMin` wie `Date#getTimezoneOffset`, für Tests einstellbar. `addDays(day, n)` und `dayDiff(a, b)`
rechnen nur auf dem Text des Tages (über `Date.UTC`, unabhängig von Sommerzeit). Fälligkeiten, Tagesserie und
`notes[key].last` nutzen das örtliche Datum. `touchStreak(s, now, offsetMin)`: Die Serie reißt bei der
Umstellung nicht ab (westlich von Greenwich gilt ein `lastDay` in der Zukunft als heute; östlich gleicht
`migrateWiederholen` eine Runde von gestern früh, die als „vorgestern“ im Stand steht, einmalig aus).

Umstellung „wiederholen“ (Welle 11, `migrateWiederholen(s, boxIds, heute, offsetMin)`, Marker `"wiederholen"`,
ein frischer Stand trägt alle Marker – seit Welle 16 sieben; ein übernommener v1-Stand durchläuft sie): Jede schon geschaffte Stufe ohne Hilfen
(beste Runde ≥ 8) kommt in Fach 1; die Fälligkeiten werden verteilt, in der Reihenfolge von `boxIds` (Pakete wie
`PACKS`, Grundlagen zuerst) je Tag `UMSTELLUNG_JE_TAG` = 3 Stufen (so viele, wie eine Wiederholungsrunde fasst;
ein Test prüft die Gleichheit mit `repeat.MAX_STUFEN`), beginnend heute, `zuletzt: null`. Vorhandene Einträge
bleiben. `store.js` kennt die Pakete nicht: `app.js` übergibt `boxIds(PACKS)` an `load(storage, now, boxIds)`;
ohne Liste läuft die Umstellung nicht. `migrateAll` ruft sie nach `migrateNoten` und `migrateDreiklang` auf; danach
(ohne Marker) `migrateKlasseOffen`.

Umstellung „Noten lesen gehirngerecht“ (Welle 12, `migrateNoten(s)`, Marker `"noten-neu"` = `MIGRATION_NOTEN`; ein
frischer Stand trägt ihn, `migrateV1` nimmt ihn heraus, weil v1 die alten Nummern hat). Reihenfolge in
`migrateAll`: `migrateIntervalle`, `migrateTonleitern`, `migrateNotenwerte`, `migrateNoten`, `migrateDreiklang` (seit
Welle 13), `migrateSchritte` (seit Welle 16), `migrateWiederholen` (legt Einträge mit den neuen IDs an), `migrateKlasseOffen`. Alles in einem Durchgang in neue Objekte (sonst
verkettet 3 → 5 mit 5 → 7). Regel W-C6: Umbenennungen nehmen `rep`, `basics`, `basicsOk`, `klasse.dran` und
`klasseOffen` mit.
- `levels`, `current`, `basics`: `RENAMED_NOTEN` 1→1, 2→2, 3→5, 4→6, 5→7, 6→10, 7→12, 8→15 (jede alte Stufe auf
  die Stufe gleichen Inhalts; der ganze Eintrag wandert mit).
- `rep`, `basicsOk`: `BOX_NOTEN` 3→5, 6→10, 7→12, 8→15 unverändert; alt 1 und 2 bzw. 4 und 5 haben jetzt Hilfen und
  gehören nicht mehr in den Kasten: Gibt es beide Einträge eines Paars (`PAARE_NOTEN`), entsteht daraus der Eintrag
  für `noten-3` bzw. `noten-8` (`rep`: kleineres Fach, frühere Fälligkeit, späteres „zuletzt“; `basicsOk`: der
  frühere Tag); ein einzelner Eintrag entfällt (Sandra 26.11.2026, Frage 6 a).
- `klasse.dran.noten`, `klasseOffen.noten`: `DRAN_NOTEN` 0→0, 1→1, 2→3, 3→5, 4→6, 5→8, 6→10, 7→12, 8→15 (ein Wert
  über 8 → 15).
- „Was offen war, bleibt offen“: Vor dem Umbenennen bestimmt die Umstellung nach der alten Regel (der Reihe nach ab
  8 von 10), welche alten Stufen offen waren; jede davon ohne gespielte Runde, deren neue Stufe davor nicht mit 8 von
  10 geschafft ist (alt 3, 6, 7, 8 – neu davor 4, 9, 11, 14), bekommt unter der neuen ID den Merker
  `{ stars: 0, best: 0, played: 0, offen: true }`. `isUnlocked` liest ihn (oder-verknüpft). Der Merker zählt nirgends
  als gespielt; „Fortschritt zurücksetzen“ löscht ihn mit allem Erspielten.
- `notes`, `xp`, Serie, `sprueche` und alles zu anderen Paketen bleiben (die `statKey`s hängen an der Note).
- Folge, bewusst hingenommen (Test): Neue Stufen können zu sein, obwohl spätere offen sind (4 bis 3 geschafft ist,
  9 bis 8, 14 bis 13). Mit Jahrgang ist alles bis „dran“ offen.
- Links der Lehrkraft, die schon verteilt sind: Ein Link nennt „Noten lesen“ nur, wenn die Lehrkraft von der
  Voreinstellung abgewichen ist (`dran=noten:n` mit n < 8). Ein solcher alter Link wird nach dem Update mit den
  neuen Nummern gelesen und öffnet dann weniger als gemeint (z. B. `noten:6` früher „bis Bassschlüssel mit
  Hilfslinien“, jetzt „bis Linien im Bassschlüssel“). Es schließt sich dadurch nichts (die Marke wächst nur); die
  Lehrkraft erzeugt bei Bedarf einen neuen Link. Ein Versionszeichen im Link gibt es nicht.
- Was gilt (Tests über alle Zustände, PLAN Welle 12, Abschnitt 10): Sterne, beste Runde, Runden und Freischaltung
  bleiben vollständig; der Karteikasten bleibt bis auf einzelne Einträge zu alt 1, 2, 4, 5.

Umstellung „Dreiklänge Schritt für Schritt“ (Welle 13, `migrateDreiklang(s)`, Marker `"dreiklang-neu"` =
`MIGRATION_DREIKLANG`; ein frischer Stand trägt ihn, `migrateV1` lässt ihn stehen, weil v1 nur „Noten lesen“ kannte).
Das Paket „Dreiklänge“ (`dreiklang-1` … `-16`) ersetzt „Dreiklänge und Quintenzirkel“ (`akkorde-1` … `-6`). Alles in
einem Durchgang in neue Objekte.
- `levels`, `current`, `rep`, `basics`, `basicsOk`: `RENAMED_AKKORDE` 1→2, 2→4, 3→8, 4→6, 6→10 (jede alte Stufe auf
  die neue Stufe gleichen Inhalts ohne Hilfen; der ganze Eintrag wandert mit, Kasten-Einträge unverändert). Alt 5
  „Quintenzirkel“ entfällt (`ENTFALLEN_AKKORDE`, Entscheidung Sandra 7: der Quintenzirkel wird in „Tonleitern“ geübt)
  samt Sternen (höchstens 3), Kasten-Eintrag und Merkern; `current` dort → `dreiklang-6`.
- `klasse.dran.akkorde`, `klasseOffen.akkorde` → `…dreiklang` nach `DRAN_AKKORDE` (0→0, 1→2, 2→4, 3→8, 4→8, 5→8,
  6→10; ein Wert über 6 wie 6); Ausnahme für `klasse.dran`: die alte Voreinstellung des Jahrgangs
  (`ALTE_VOREINSTELLUNG_AKKORDE`) wird zur neuen (`NEUE_VOREINSTELLUNG_DREIKLANG`, Jahrgang 6: 8, ab 7: 14, im MuG
  16). `klasse.vz` bleibt, wie es ist (fehlt in alten Ständen, gilt als 4).
- „Was offen war, bleibt offen“ wie bei `migrateNoten`: Jede nach der alten Regel offene alte Stufe (außer alt 5)
  ohne gespielte Runde bekommt unter der neuen ID den Merker `offen: true`; `dreiklang-2` ist nach der Umstellung
  eines alten Stands immer offen. Folge, hingenommen (Test): Neue Stufen mit Hilfen davor (1, 3, 5, 7, 9) können zu
  sein, obwohl ihre Nachfolgerin offen ist; „Stufe n mit Hilfen üben“ öffnet sie.
- `notes`, `xp`, Serie, `sprueche` und alles zu anderen Paketen bleiben (das alte Paket schrieb keine `statKey`s).
- Was gilt (Tests über alle Zustände, PLAN Welle 13, Abschnitt 10, Zusagen 1 bis 7, `test/dreiklang-umstellung.test.js`):
  Sterne, beste Runde, Runden und Freischaltung bleiben, außer den Sternen der entfallenen Stufe „Quintenzirkel“; der
  Karteikasten bleibt bis auf den Eintrag zu dieser Stufe; der Dominantseptakkord bleibt ab Jahrgang 7 offen und
  wiederholbar; die Tonarten-Auswahl schließt nichts.

Umstellung „Ganz- und Halbtonschritte vor Intervalle 3“ (Welle 16, `migrateSchritte(s)`, Marker `"schritte-neu"` =
`MIGRATION_SCHRITTE`; ein frischer Stand trägt ihn, `migrateV1` lässt ihn stehen, weil v1 keine Tonleitern kannte;
PLAN Welle 16, Abschnitte 3 und 4, `test/schritte-umstellung.test.js`). Reine Umbenennung in einem Durchgang in neue
Objekte, nach `migrateDreiklang`, vor `migrateWiederholen`:
- `RENAMED_SCHRITTE` (13 Einträge, eingefroren): `tonleitern-1..3` → `schritte-1..3`, `tonleitern-4..13` →
  `tonleitern-1..10`. `levels` (der ganze Eintrag mit Sternen, bester Runde, Runden, `last`/`day`, Merker `offen`;
  bei einer schon belegten neuen ID wie `migrateNoten` zusammengeführt), `current`, `rep` (`mergeRep`), `basicsOk`
  (früherer Tag), `basics` und `geuebt` (späterer Tag), `stoff` (Reihenfolge bleibt, Doppelte raus,
  Nicht-Zeichenketten bleiben); fehlende oder falsch geformte Felder bleiben, wie sie sind. `notes`, `xp`, Serie,
  `sprueche`, `vz` und alle anderen Pakete bleiben. Gelesen werden die Schlüssel nur als eigene Schlüssel
  (`__proto__`, `constructor` usw. sind keine alten IDs).
- `klasse.dran.tonleitern`, `klasseOffen.tonleitern` (ganze Zahl n ≥ 0) → `DRAN_SCHRITTE(n)` = `{ schritte: min(n, 3),
  tonleitern: max(n − 3, 0) }` (n > 13 wie 13); ein vorhandenes `schritte` (ganze Zahl ≥ 0) zählt als Maximum; ein
  fehlender oder unbrauchbarer Wert bleibt, `schritte` wird dann nicht angelegt. Die alte Voreinstellung landet genau auf
  der neuen (Jahrgang 5: 9 → 3 und 6; ab 6: 13 → 3 und 10).
- Was offen war, bleibt offen: offen danach = umbenannt(offen davor) ∪ {`tonleitern-1`} (alt 4, als erste Stufe des
  Pakets immer offen); kein Merker `offen` nötig, die Stufen hängen in derselben Kette wie vorher.
- Dialog nach der Umstellung (Planprüfung B6, Zusage 9): Für die Voreinstellung des Jahrgangs fragt die App nicht noch
  einmal (`sameKlasse(umgestellt, parseLink("#klasse=j"))` ist wahr). Ein schon bestätigter eigener Link, dessen
  `dran=tonleitern:n` von der alten Voreinstellung abwich, öffnet beim nächsten Öffnen desselben Links den Dialog
  erneut – gewollt: die Nummer bedeutet seit Welle 16 eine andere Stufe (gilt auch für die Klasse im mebis-Paket).
  Weicht der Link nur in anderen Paketen ab, fragt die App nicht.
- Sicherung: `SICHERUNG_FORMAT` 2 (siehe Sicherungsdatei).

Umstellung „Intervalle neu“ (Welle 7, `migrateIntervalle(s)`): läuft beim Laden genau einmal (Marker
`"intervalle-neu"` in `migrated`; ein frischer Stand trägt ihn schon). Sie benennt `intervalle-5` →
`tonleitern-7` und `intervalle-6` → `tonleitern-8` um (gab es die neue ID schon: bester Wert, Runden
zusammen), löscht alle übrigen `intervalle-1 … -12` und setzt `current` um (auf eine entfallene Stufe →
`intervall-1`). `notes` (Statistik je Aufgabe) bleibt unverändert. Danach speichert `load` einmal.
`isUnlocked`: eine schon gespielte Stufe (`played > 0`) bleibt offen (seit Welle 12 auch eine mit dem Merker
`offen: true`, siehe „Noten lesen gehirngerecht“), so sind übernommene
`tonleitern-7`/`-8` spielbar, auch wenn `tonleitern-6` noch nicht geschafft ist.

Umstellung „Tonleitern gehirngerecht“ (Welle 8, `migrateTonleitern(s)`, Marker `"tonleitern-neu"`, ein frischer
Stand trägt beide Marker): `tonleitern-1→1, 2→2, 3→4, 4→5, 5→7, 6→9, 7→11, 8→13`, in einem Durchgang in ein
neues `levels`-Objekt (sonst verketteten sich 3→4 und 4→5), `current` entsprechend, `notes` und statKeys
bleiben. Reihenfolge zwingend: `load` ruft `migrateAll(s)` = erst `migrateIntervalle`, dann `migrateTonleitern`
(beide laufen immer, nicht mit `||` verkettet; danach einmal speichern), auch im v1-Zweig. So landen alte
`intervalle-5/-6` über `tonleitern-7/-8` auf 11 und 13. Freischaltung unverändert: Gespieltes bleibt offen; eine
alte, offene, aber nie gespielte Stufe öffnet sich erst wieder über die neue Stufe davor.

Umstellung „Notenwerte gehirngerecht“ (Welle 9, `migrateNotenwerte(s)`, Marker `"notenwerte-neu"`, ein frischer
Stand trägt alle drei Marker): `notenwerte-1→1, 2→2, 3→5, 4→7, 5→9, 6→10`, in einem Durchgang in ein neues
`levels`-Objekt (sonst verkettet 3→5 mit 5→9), `current` entsprechend, `notes` bleibt (keine statKeys im Paket).
`migrateAll` ruft alle Umstellungen auf (jede läuft, das Ergebnis ist `a || b || c || n || k || d || e`; seit Welle 11
`migrateWiederholen` und `migrateKlasseOffen`, seit Welle 12 `migrateNoten`, seit Welle 13 `migrateDreiklang` und seit Welle 16 `migrateSchritte` davor); die Reihenfolge ist für die Notenwerte unkritisch. Folge der
Freischaltung bei einem alten Stand, der alles geschafft hatte: 4 bleibt zu, bis 3 geschafft ist (im Test).

Feld `sprueche` (Welle 10, Schritt 4): je Kennung aus `MERKHILFEN` entweder `{ wahl: n }` (Nummer des
Vorschlags) oder `{ eigen: "Text" }` (NFC, höchstens 80 Zeichen, nur gespeichert, wenn die Anfangsbuchstaben
passen). Gelesen und geschrieben wird nur über `src/sprueche.js`. Keine Umstellung nötig: Fehlt das Feld, setzt
`load` über `fresh()` `{}`; ein alter Stand wird dadurch nicht neu gespeichert (Test). `reset` behält
`sprueche` wie `muted` und `input` (Einstellung, kein Fortschritt).

Ein Eintrag in `notes` (seit Paket G): `ok` und `bad` zählen richtige und
falsche Antworten, `sec` ist die Summe der Antwortzeiten richtiger Antworten
in Sekunden, `timed` deren Anzahl, `last` der Tag der letzten Antwort
(`today()`). Jede Zeit zählt höchstens 10 s (`ZEIT_DECKEL`). `hist` ist ein
Text aus den letzten 12 Ergebnissen (`"1"` richtig, `"0"` falsch, neueste
hinten), `hsec` die letzten 12 gemessenen Zeiten richtiger Antworten. Blitz
zählt keine Zeit, ebenso Aufgaben mit Schritten (`q.steps`, seit der Korrektur
nach der Prüfung Welle 12, W-B2: die Zeit enthielte zwei Antworten und die
Pause `DELAY_STEP_OK`). Ältere Einträge haben nur `{ ok, bad }`;
fehlende Felder gelten als 0 bzw. `null`, deshalb ist keine Migration nötig
und der Schlüssel bleibt `notenheld.v2`.

Freischaltung: die erste Stufe jedes Pakets ist offen. Jede weitere öffnet
sich, wenn die vorherige Stufe desselben Pakets `best >= 8` hat, oder wenn
`unlockAll` gesetzt ist. Seit Paket „Intervalle 7–12“ darf eine Stufe statt
der vorherigen eine andere Stufe desselben Pakets nennen: `requires:
"intervalle-1"` (Stufe 7 öffnet sich nach Stufe 1, nicht nach Stufe 6).
`unlockedBy(pack, levelId)` liefert die freischaltende Stufe (`requires` oder
die davor; `null` bei der ersten Stufe, bei unbekannter Stufe und bei einem
`requires`, das es im Paket nicht gibt: die Stufe bleibt dann gesperrt, außer
mit `unlockAll`). `unlocks(pack, levelId)` liefert umgekehrt die Stufen, die
`levelId` freischaltet. Genutzt von `isUnlocked`, der Startseite (`lockText`
in `home.js`: „frei ab 8/10 in Stufe n“ unter jeder gesperrten Stufe, seit
Welle 10, A7) und der Ergebniskarte (`resultInfo` in `practice.js`: eigene
Zeile „Noch eine richtige Antwort, dann öffnet sich Stufe 3.“, „Noch 2
richtige Antworten, dann …“, ab 4 fehlenden „Ab 8 von 10 öffnet sich
Stufe 3.“, ab 8 Richtigen „Stufe 3 ist offen.“). `keepStufe(text)` in
`engine.js` (rein) setzt in beiden Texten ein geschütztes Leerzeichen
zwischen „Stufe“ und Zahl sowie vor die letzte Zahl einer Aufzählung
(„und 7“), damit bei 320 px keine Zahl allein in der Zeile steht; die
Ansichten importieren einander nicht. Spielstände ändern
sich dadurch nicht. Alte Daten unter `notenheld.v1` werden beim ersten
Start übernommen (Stufe `n` wird zu `noten-n`, `current: n` zu `"noten-n"`)
und als v2 gespeichert; der v1-Eintrag bleibt unverändert.

Jahrgang und Freischaltung (seit Welle 11, Schritt 11): Mit gesetztem `klasse` ist zusätzlich alles bis „dran“
des Pakets sofort offen (`klasseOffenBis(s, packId)` = Maximum aus Hochwassermarke `klasseMarke` und aktueller
Einstellung `klasseDran`, auch die Stufen in „Jetzt dran“; Entscheidung Sandra 8). Die Regel kommt nur dazu
(oder-verknüpft): Der Jahrgang öffnet, er schließt nie – auch nicht beim Entfernen oder Senken (Marke, Korrektur
W-A1). Tests: für jede Einstellung und jeden Spielstand ist die Menge der offenen Stufen mit Jahrgang eine
Obermenge der ohne, und nach jedem Wechsel oder Entfernen eine Obermenge der davor. „Darüber hinaus“ folgt der
üblichen Regel. Fällige Wiederholungen und Voraussetzungen sperren nichts.

Exporte (alle rein bis auf das Verändern des übergebenen Zustands; nur `load`
und `save` greifen auf `localStorage` zu): `KEY_V1`, `KEY_V2`, `fresh()`,
`load(storage, now, boxIds)`, `save(s)`, `migrateV1(v1)`, `migrateIntervalle(s)` (→ `true`, wenn geändert),
`migrateTonleitern(s)`, `migrateNotenwerte(s)`, `migrateNoten(s)`, `migrateDreiklang(s)`, `migrateWiederholen(s, boxIds, heute, offsetMin)`,
`migrateAll(s, boxIds, heute, offsetMin)`, `MIGRATION_INTERVALLE`, `MIGRATION_TONLEITERN`,
`MIGRATION_NOTENWERTE`, `MIGRATION_NOTEN`, `MIGRATION_DREIKLANG`, `MIGRATION_SCHRITTE`, `MIGRATION_WIEDERHOLEN`, `UMSTELLUNG_JE_TAG`, `RENAMED_INTERVALLE`, `RENAMED_TONLEITERN`,
`RENAMED_NOTENWERTE`, `RENAMED_NOTEN`, `BOX_NOTEN`, `PAARE_NOTEN`, `DRAN_NOTEN`, `RENAMED_AKKORDE`, `ENTFALLEN_AKKORDE`, `RENAMED_SCHRITTE`, `DRAN_SCHRITTE`, `migrateSchritte(s)`,
`DRAN_AKKORDE` (aus `klasse.js` weitergereicht), `ALTE_VOREINSTELLUNG_AKKORDE`, `NEUE_VOREINSTELLUNG_DREIKLANG`, `localDay(now, offsetMin)`, `today(now, offsetMin)`, `addDays(day, n)`, `dayDiff(a, b)`,
`touchStreak(s, now, offsetMin)`,
`isUnlocked(s, pack, levelId)`, `unlockedBy(pack, levelId)`, `unlocks(pack, levelId)`, `klasseDran(s, packId)`,
`klasseMarke(s, packId)`, `klasseOffenBis(s, packId)`, `migrateKlasseOffen(s)`,
`setKlasse(s, k)`, `clearKlasse(s)`, `starsFor(correct)`,
`recordRound(s, levelId, correct, now)` → `{ stars, gained }` (seit Welle 11 auch `last` und `day`),
`MIXED_KINDS`, `recordMixedRound(s, kind, correct, total, now)` → `{ gained, total }` (gemischte Runde: 10 XP je
richtige Antwort, bei `"wiederholen"` dazu `20 · starsFor(correct)`, bei `"grundlagen"` und `"stoff"` nicht; Tagesserie wie eine normale Runde; kein
Eintrag in `s.levels`, keine Sterne),
`recordAnswer(s, key, ok, sec, now)` (`sec` optional, zählt nur bei richtigen Antworten), `zaehleAntwort(s, ok)`
(`answered`, bei richtiger Antwort `correct`; auch für `engine.countAnswer`), `recordBlitz(s, score, bestCombo)` →
`{ record, gained }` (alle Zähler gesättigt an `ZAEHLER_MAX`, `sec` an `SEK_MAX`, Folgekorrektur C-N1), `reset(s)` (behält nur `muted`, `input`, `sprueche`, `klasse`, `klasseOffen` und – seit Welle „Liedanfänge“, wenn da – die brauchbaren Plätze von `lieder`; `rep`,
`basics`, `basicsOk`, `stoff` und `geuebt` werden gelöscht), `accuracy(s)`.

## Tests

`npm test` führt `node --test "test/**/*.test.js"` aus (ein Verzeichnis als
Argument funktioniert mit Node 22 nicht). Reine Module werden direkt
importiert; aus den Ansichten nur reine Exporte wie `learnCardsHtml`
(`test/views/learn.test.js`). `test/css.test.js` prüft, dass
`css/style.css` außerhalb der `:root`-Blöcke keine Farbwerte enthält;
`test/texte.test.js` prüft `index.html` und `src/` auf Wörter, die laut
Konzept nicht vorkommen sollen (Tonfall), dazu die Doku: keine der Wendungen aus `NICHT_LIVE`, seit Welle „Liedanfänge“ (AP 5)
`CLAUDE.md` „Stand“ mit `CACHE` aus `sw.js` und jedem Kurznamen aus `PACKS`, die Aufzählung der Sicherungsdatei in
README und KONZEPT mit den Liedbeispielen (ohne „keinen Namen“); dazu jeder Satz der Doku, der eigene Beispiele
und das Lernpaket zusammen nennt, aus einer festen Liste, solange die Konstante in `scorm.js` false ist; ein Satz
„Live:“/„live seit“ mit dem Cache aus `sw.js` in `CLAUDE.md` „Stand“ nur, wenn HEAD in `origin/main` liegt
(Nacharbeit nach der Prüfung Fable AP 5, C1/C2). Für Module, die den DOM brauchen, gibt es keine Tests; sie sollen
deshalb so dünn wie möglich sein und ihre Logik in reine Module auslagern.

Seit Welle 14: `test/audio.test.js` (Planung, Klick, Entsperren, `stop`, Ton aus – mit Ersatz-`AudioContext`),
`test/hoeren-jahrgang.test.js` (Zusagen 1 bis 4 aus PLAN, Welle 14, Abschnitt 10 über alle Zustände: alter Stand
bleibt gleich, fehlendes `dran.hoeren` = Voreinstellung, nichts anderes hängt an „Hören“, ohne Ton kein Nachteil;
Stummel `test/hoeren-stummel.js`, solange das Paket fehlte), `test/packs/hoeren.test.js` (jeder Vorrat gezählt und
Ton für Ton mit `music.js` nachgerechnet, Ablenker je Aufgabe, nie dieselbe Aufgabe nach dem, was man hört, beide
Denkschritte, jeder Satz der Rückmeldung neu gebaut), `test/packs/hoeren-hilfen.test.js` (kein Hörbeispiel auf dem
tiefsten Ton der Aufgabe, `parsePlayAttr` für jeden Knopf), `test/packs/hoeren-demo.test.js` (Bilderfolge jeder
Vorführung für jede Aufgabe, Markierungen gegen die Köpfe im SVG, Klang wie die Planung der Aufgabe, A/B/C der
gelösten Aufgabe in der Rhythmus-Vorführung); in `test/engine.test.js`, `test/demo.test.js`,
`test/views/practice.test.js` angehängt: Hörsperre an jedem Eingang, `hearEvents` je Form, Startkarte ohne Ton.

Seit Welle 13: `test/dreiklang-umstellung.test.js` (`migrateDreiklang`: Zusagen 1 bis 7 aus PLAN, Welle 13,
Abschnitt 10 über alle Zustände, gegen einen Stummel des alten Pakets und über `load` mit dem echten Paket),
`test/packs/dreiklang.test.js` (Vorräte je `vz`, die 15 Dominantseptakkorde Ton für Ton, beide Denkschritte über jede
Aufgabe jeder Stufe und jedes `vz`, Höhe jeder Zeile, Akkordsymbol), `test/packs/dreiklang-hilfen.test.js`,
`test/packs/dreiklang-demo.test.js` (Bilderfolge jeder Vorführung für jede Aufgabe), `test/chord.test.js` (Notensatz
mit Messwerten aus Verovio), `test/screens.test.js` (Bausteine der Browser-Skripte ohne Browser; Regel „keine ID von
„Dreiklänge“ von Hand“).

Seit Welle 12: `test/noten-umstellung.test.js` (`migrateNoten`: die fünf Zusagen aus PLAN, Welle 12, Abschnitt 10
über alle Zustände, gegen Stummel des alten und neuen Pakets), `test/noten-paket.test.js` (Rechenkern, Kanten,
Karteikasten, dieselben Zusagen mit dem echten Paket über `load`), `test/packs/noten-hilfen.test.js`,
`test/packs/noten-demo.test.js` (Bilderfolge jeder Vorführung für jede Note ihrer Stufen, Beispiele gegen
`staffPos`).

Seit Welle 11: `test/repeat.test.js` (Karteikasten, die Tabelle der Voreinstellungen aller Stufen – seit Welle Kadenz AP 6
82, Welle 14 bis 16: 74 –,
Graph ohne Kreis, „Grundlagen wiederholen“, Fehlermuster), `test/repeat.sim.test.js` (Lauf über 40 Tage mit
verstellter Uhr, rein, mit echten Paketen und örtlichem Datum in Kuala Lumpur und Bayern; zu keinem Zeitpunkt
schließt sich eine offene Stufe), `test/klasse.test.js` (Tabelle, `parseLink` mit fehlerhaften Links,
Rundlauf `buildLink` → `parseLink`, der Jahrgang öffnet nur), `test/qr.test.js` (Bezugswerte, Struktur der
Versionen 1 bis 10, alle acht Masken, Rücklesen mit dem eigenen Testleser `test/qrleser.js`, der nicht aus
`src/qr.js` übernommen ist), `test/views/lehrkraft.test.js` (Link je Auswahl, nur Abweichungen, Musisches
Gymnasium, Codes zurückgelesen, die Seite schreibt keinen Spielstand). Gegenprobe des QR-Codes mit unabhängigen
Lesern (OpenCV, WeChat, zbar): `docs/screens/qr-gegenprobe.py`, nicht Teil von `npm test`.

Browser-Skripte in `docs/screens/` (Playwright wie bei `screenshots.mjs`, keine Abhängigkeit der App, laufen nicht
in `npm test`; Aufruf bei laufendem Server, Adresse über `BASE=…`, eigener Browser über `CHROME=…`):

- `ueberlauf.mjs` (seit Welle 10, Prüfung Schritt 8): findet jedes sichtbare Element und jede Textzeile, die
  waagrecht über den eigenen Rahmen hinausragt (nächster Vorfahr mit Rand, eigener Fläche oder abschneidendem
  `overflow`; Teile eines SVG gegen ihr SVG; dazu das Fenster). Gewollte Rollbereiche (`overflow-x: auto`) und
  absolut gesetzte Marken mit negativem Abstand (✓/✗ am Knopf) zählen nicht. Seit Welle 11, Schritt 13 zusätzlich
  die **Überlappung innerhalb einer Zeile**: sichtbare Textzeilen und kleine Bildelemente (Kästchen, Punkte,
  Balken; SVG nur mit SVG) derselben Ebene (Seite, fest stehende Leisten, offener Dialog), die sich um mehr als
  1 px schneiden, mit Text mindestens um die halbe Zeilenhöhe; nicht gezählt werden Größe null, `aria-hidden`,
  Marken mit negativem Abstand und Teile, die ein Rollbereich abschneidet. Vor jedem Lauf beweist ein Selbsttest,
  dass die Prüfung die alte Regel `min-width: 0` der Statistik (Prüfung Schritt 8) und ein verschobenes Wort
  findet und gewollte Fälle nicht meldet (`--selftest` führt nur ihn aus). Ein zweiter sichtbarer Knopf „Nächste
  Aufgabe“ zählt ebenfalls als Treffer (W2). Geprüft werden bei 320 px dunkel und 420 px hell die Startseite
  (auch mit Jahrgang 5, 7 und 9), alle Stufen aller Pakete (Startkarte, Aufgabe mit offenen Hilfen, nach jeder
  Antwort abwechselnd richtig und daneben, jede Vorführung Bild für Bild), drei Runden „Wiederholen“ (die dritte
  mit der Eingabe „Klaviatur“; je Aufgabe Herkunftszeile und Eingabeart ohne Reste der vorigen), „Grundlagen
  wiederholen“, die Ergebniskarten (Urteil je Stufe, „Geschafft – kommt morgen …“, Fehlermuster), Startkarten mit
  „Dafür brauchst du“ mit und ohne Empfehlung (seit Welle 12 alle Startkarten; dazu je Breite die Lage der Knöpfe
  auf acht Startkarten bei 640 px Höhe, `START_CARDS`, `startCards`, J-B1; Startkarten mit Zusatz zum Aufklappen auch aufgeklappt), „Lernen“ je Reiter und Schlüssel, Blitz, Statistik (auch mit Jahrgang),
  Dialog und Hinweis zum Link der Lehrkraft und die Seite „Für Lehrkräfte“ samt „QR-Code groß zeigen“. Ende mit
  Code 1 bei Treffern oder Konsolenfehlern; seit Welle 14 mit 74 Stufen, Hörprobe (unten, `spiel.mjs`), einer
  vierten Runde „Wiederholen“ mit zwei Hörstufen und einer Stufe mit Grundschlag, der Messung jedes Eintrags
  „(gehört)“ in „Schwache Stellen“ und `NUR=<RegExp>` für begrenzte Läufe; seit Welle 13 mit den Stufen 9 bis 16 von „Dreiklänge“
  zusätzlich mit vz 2 und 7 (gemessen am 14.12.2026: 320 px etwa 17, 420 px etwa 18 Minuten neben anderen Läufen) – beide Breiten als zwei Läufe nebeneinander (`BREITEN=320`
  und `BREITEN=420`, im Hintergrund, Zeitlimit mindestens 30 Minuten). Seit Welle 13 auch: Dialoge mit `&vz=` und mit
  dem alten Link `dran=akkorde:1`, die Seite „Für Lehrkräfte“ mit jeder Tonarten-Auswahl und der Auswahl je Paket
  aus `optionsFor`, `START_CARDS` und `FIRST_SCREEN` aus dem Paket, Stufen früherer Bedeutung über
  `RENAMED_AKKORDE` (gemischte Runde, Startkarte mit Empfehlung), Jahrgang 7 mit den Stufen im zugeklappten
  „Darüber hinaus“ (Stufe 16 über `openLevel`). Seit Welle 16 (AP 3) die Tonleitern-Startkarten früherer Bedeutung
  über `renamed(…, RENAMED_SCHRITTE, …)` mit Prüfung der Eigenschaft (`TL_MORE` = früher Tonleitern 10, mit Zusatz zum
  Aufklappen `hintMore`; `TL_NEEDY` = früher Tonleitern 12, mit Empfehlung); acht Reiter in „Lernen“ über
  `LEARN_TABS`. `test/screens.test.js` verlangt: keine Tonleitern- oder Schritte-ID von Hand in `docs/screens/*.mjs`. Seit Welle Kadenz (AP 7a): `KD = packById("kadenz")`; alle Stufen aus `KADENZ_MIT_VZ` (`kadenz-kern.js`, alle acht) gehören mit den Stufen 9 bis 16 von „Dreiklänge“ zu `VZ_LEVELS` (vz 2 und 7); bei Kadenz muss die gestellte Aufgabe (`q.item.key`) im Vorrat `kadenz-kern.vorrat(no, vz)` liegen (statt „höchstens vz Vorzeichen“); bei vz 7 der Reiter „Kadenz“ in „Lernen“ in beiden Schlüsseln (jede Tabelle mit `data-vz` wie `learnCardsHtml(…, "kadenz")`, dazu Überlauf und jede Vorführung); `START_CARDS` und `FIRST_SCREEN` mit allen acht Kadenz-Startkarten; Jahrgang 5, 7 und 9 je Paket `[DK, KD]` über `dranFor`; in „Schwache Stellen“ jeder Eintrag aus `kadenz-kern.alleStatKeys()` (59, getrennt von den Einträgen „(gehört)“). Keine Kadenz-ID von Hand (`test/screens.test.js`); die Laufzeit beider Breiten ist seitdem nicht gemessen ([OFFEN], AP 7b). Seit Welle „Hören 2“ (AP 6a): `KL = packById("klang")`; die Stufen aus `KLANG_MIT_VZ` (`klang-kern.js`, Stufen 5–8; Abbruch, wenn die Liste nicht zum Paket passt) gehören zu `VZ_LEVELS` (vz 2 und 7, Aufgabe im Vorrat `klang-kern.vorrat(no, vz)`); `START_CARDS` und `FIRST_SCREEN` mit allen acht Startkarten von „Hören 2“; Jahrgang 5, 7 und 9 je Paket `[DK, KD, KL]`; im Reiter „Hören 2“ so viele `data-kl-board` wie Lerntafeln mit Vorführung aus `boards()` und kein `data-demo-board`; in „Schwache Stellen“ jeder Eintrag aus `klang-kern.alleStatKeys()` (12, getrennt von „Hören“ und der Kadenz). Keine ID `klang-n` von Hand (`test/screens.test.js`); Laufzeit [OFFEN], AP 6b. Nicht geprüft: senkrechtes Abschneiden, Text über
  einem SVG (die Beschriftungen der Notenkarte liegen gewollt auf dem Rand der Notenzeile), Flächen von Elementen
  mit Inhalt (Karten, Knöpfe), Pseudo-Elemente (`::before`, `::after`). Vor jedem Release laufen lassen. Anlässe:
  Die Zählleiste der Hilfen in Notenwerte 8 ragte bei 320 px 26 px über ihren Rahmen; seitdem hat `.nw-count`
  unter 380 px kleinere Felder (`--tile` 20 px), die Rechnung dazu steht in `test/css.test.js`. In Welle 11
  überlappten bei 320 px zwei „100 %“ der Notenkarte; seitdem rückt `.heat-row` bis 360 px 8 px in den Innenrand
  der Karte und die Quote ist bis 340 px etwas kleiner (ebenfalls in `test/css.test.js` nachgerechnet).
- `pruefung.mjs` (seit Welle 11, Schritt 13): Bildschirmfotos für die Prüfung aus drei Perspektiven, jede Ansicht
  bei 420 px hell und 320 px dunkel, ganze Seite (das Fenster wächst auf die Höhe der Seite, damit die untere
  Leiste unten steht; lange Seiten zusätzlich in Teilen zu 1200 px), mit offenem Dialog nur der Bildschirm. Feste
  Uhr (26.11.2026, 10:00 Uhr, Europe/Berlin), fester Zufall (`SEED`, beide Farbschemata zeigen dieselben
  Aufgaben), vorbereitete Spielstände mit erfundenen Zahlen (Fälligkeit erfundener Kasten-Einträge höchstens im
  Abstand des Fachs, `kommt(fach, n)`; vor dem Lauf mit `due`/`reviewPlan` der App geprüft, nach jeder Runde
  „Wiederholen“ die gesehenen Stufen gegen den Plan; ein doppelter Bildname ist ein Fehler). Ausgabe nach `OUT`
  (Vorgabe seit Welle „Liedanfänge“ `/tmp/notenheld-pruefung-wlied/`, in Welle „Hören 2“ `-whoeren2`, in Welle Kadenz `-wkadenz`, in Welle 15 E bis 15 H `-w15e`, in Welle 16 `-w16`, von Welle 14 bis 15 G `-w14`, nicht im
  Repo; seit Welle 15 E die Szene „vorschlag“, seit Welle Kadenz danach als letzte die Szene „kadenz“ (vz 2, 4, 7 aus `VZ_PROBE`: Reiter „Kadenz“ je Schlüssel mit `data-vz` wie `learnCardsHtml`, jede Stufe aus `KADENZ_MIT_VZ` über `levelScenes(pg, shot, l, { pre, zusatz, pruefe })` mit Bildnamen `vz-<n>-…` und Prüfung, dass die Aufgabe im Vorrat `kadenz-kern.vorrat(no, vz)` liegt); seit Welle „Hören 2“ danach als letzte die Szene „hoeren2“ (jede Stufe von „Hören 2“ mit Ton über `klangScenes`: Startkarte, eine Aufgabe ganz richtig, eine daneben bzw. Teilerfolg, je Schritt ein Bild vor und nach der Antwort über `stepShots`, Vorführung; Stufen ohne Tonarten-Auswahl einmal, die aus `KLANG_MIT_VZ` mit vz 2, 4, 7, Bildnamen `hoeren2-…` bzw. `hoeren2-vz-<n>-…`, Aufgabe im Vorrat `klang-kern.vorrat(no, vz)`, Untertitel auf der Startseite; Abweichung, wenn die Hörprobe keine Klangfolge gezählt hat); seit Welle „Liedanfänge“ (AP 5) danach als letzte die Szene „lieder“ (Stände aus `liederProbe()`: Lerntafel leer und voll mit offenem `<details>`, ein leerer Platz mit Feld und „Gespeichert.“, der letzte Platz voll mit der Meldung „voll“, die Hilfen der Stufen aus `LIED_STUFEN` je leer und voll; vor jedem Bild `liederDiff` gegen die Seite); seit Welle 16
  Probe-Stände und Startkarten mit Tonleitern-Stufen früherer Bedeutung über `renamed(…, RENAMED_SCHRITTE, …)`; seit Welle 14 mit Hörprobe und den Szenen
  „hoeren“, „hoeren-ohne-ton“, „notenwerte-grundschlag“; Hörstufen starten über „Ton einschalten und starten“; Szenen „dreiklaenge“, „dreiklaenge-vz“
  (Stufen 9 bis 16 mit vz 2, 4, 7), „umstellung-dreiklang“, „jahrgang-7-hinaus“, „lehrkraft-vz“) mit `index.md` (Commit, Nummer, Name und Inhalt jedes Bildes);
  `NUR=…` wählt einzelne Szenen. Ende mit Code 1, wenn eine erwartete Ansicht fehlt oder die Seite einen Fehler
  meldet.
- `uhr40.mjs` (seit Welle 11, Schritt 13): Lauf über 40 Tage im Browser mit gestellter Uhr (`page.clock`), in
  `Asia/Kuala_Lumpur` und `Europe/Berlin`, Tag 0 um 23:30 Uhr UTC (örtlich schon der nächste Tag). Dieselbe
  Geschichte wie in `test/repeat.sim.test.js`: drei Stufen mit 9 von 10, an jedem Tag die Karte „Heute“, fällige
  Runden über „Wiederholung starten“, ein Fehler an Tag 4, Ferien von Tag 12 bis 26; am Ende Fächer der Statistik
  und Fälligkeiten im Speicher wie erwartet, zu keinem Zeitpunkt geht eine offene Stufe zu (Leitsatz 3). Ende mit
  Code 1 bei Abweichung; etwa 2 × 110 s. Seit Welle 13, Schritt 7 ohne IDs von Hand: die drei Stufen über
  `RENAMED_NOTEN`, `RENAMED_NOTENWERTE` bzw. die erste Stufe von „Intervalle“ im Kasten, mit Prüfung „ohne Hilfen“
  (dieselben Stufen wie `test/repeat.sim.test.js`). Seit Welle 14 (AP 7) mit Hörprobe in jedem Kontext: Die drei
  Stufen haben weder Hören noch Grundschlag, jede geprüfte Planung wäre eine Abweichung.
- `screenshots.mjs`: die Bilder im README (420 px, hell und dunkel); seit Welle 11 mit fester Uhr, festem Zufall
  und einem Beispiel-Spielstand (Jahrgang 6, zwei Stufen fällig; Zahlen erfunden). Seit Welle 13, Schritt 7 kommen
  die Stufen aus `PACKS` (die ersten vier von „Noten lesen“, die ersten drei von „Notenwerte“; fällig je Paket die
  erste davon ohne Hilfen, Sterne über `starsFor`; seit Welle 14 mit Hörprobe, Abbruch, wenn im Bild „Üben“ eine
  Hörstufe stünde; seit Welle „Hören 2“, AP 6a prüft es vor den Bildern „Start“ und „Lernen“, dass die Seite jedes Paket
  aus `PACKS` bzw. genau die Reiter aus `LEARN_TABS` trägt, sonst Abbruch, und gibt aus, wie viele davon ganz im Bild
  stehen); `OUT=…` schreibt eine Probe in einen anderen Ordner, ohne die
  Bilder im Repo zu ersetzen.
- `spiel.mjs` (seit Welle 11, Schritt 13): gemeinsame Bausteine – Playwright laden, Spielstand (`SEED_STATE`) und
  fester Zufall (`SEED_RANDOM`) per `addInitScript`, `HOLD_TIMERS` (hält das Weitergehen nach „Richtig!“ für ein
  Foto an), `answerQuestion` (aktuelle Aufgabe über `engine.currentQuestion`, je Schritt gezielt richtig oder
  daneben, auch Teilerfolg; Antwortknöpfe, Namensraster oder Klaviatur), `goOn`, `playRound`. Seit Welle 13, Schritt 7
  (Regel in CLAUDE.md: Stufen aus den Listen im Code): `LEVELS`, `PACK_OF`, `packById`, `want(script, id, props)`
  (prüft die Eigenschaft, wegen der ein Skript eine Stufe braucht – Kasten, Hilfen, Namensraster, `guess`, `needs`,
  Eingabe, `twoSteps` – und bricht mit dem ab, was die Stufe wirklich ist), `renamed(script, table, oldId, props)`
  (Stufe früherer Bedeutung über `RENAMED_*`), `VZ_PROBE` (2, 4, 7 aus `VZ_WERTE`), `SET_KLASSE`, `openLevel(pg, id)`
  (klappt „Darüber hinaus“ auf, wenn die Stufe dort steht). Seit Welle 14 die **Hörprobe**: `hoerprobe(ctx)` setzt per
  `addInitScript` einen Ersatz-`AudioContext` (`HOERPROBE`), der jeden geplanten Ton und Klick je Aufgabe
  protokolliert, ohne zu klingen; `answerQuestion` wartet in Hörstufen das Ende der Hörsperre ab und prüft vor jeder
  Antwort (Schritt 0 und Schritte mit `hearChanged`) genau `hearEvents(q, s)`, nach der letzten Antwort (Hörstufen,
  `q.pulse`, seit der Gesamtprüfung Welle Kadenz C3 auch Akkorde nacheinander über `playChordsOf(q)`, Zähler `akkorde`) genau `hearEvents(q, s, { play: true })` (`HOERCHECK`, Zähler `HOERPROBE_STAND`, Text `hoerprobeText()`). Seit Welle „Hören 2“ (AP 6a) meldet `HOERCHECK`
  vor der Antwort `folge`, wenn der Schritt Klänge nacheinander hat (`hearChordsOf(q, s)`) und eine Planung erwartet
  war; gezählt in `HOERPROBE_STAND.folgen` („davon … Klangfolgen“). Geprüft wurden sie schon vorher über `hearEvents`.
  Die Hörprobe prüft nur, *was* geplant wird, nicht, wie es klingt. Getestet ohne Browser in `test/screens.test.js`.
- „Wiederholen nach Stoff“ in den Skripten (seit Welle 15 C, AP 6): Bausteine in `spiel.mjs` (`STOFF_IDS`, `STOFF_EXPECT`
  rechnet in der Seite mit den Funktionen der App, `STOFF_CARD`, `stoffCardDiff`, `openStoffCard`, `stoffBoxDiff`;
  die reinen in `test/screens.test.js` getestet). `ueberlauf.mjs` (`stoffStates`, `NUR_STOFF=1`): Auswahlkarte alle
  offen und mit Jahrgang 7, Vorschlag, zwei Stoff-Runden, „Auswahl ändern“, „Dieses Paket wiederholen“, Karte „Heute“
  mit vier Knöpfen, dazu `stoffMeasure` (Lage der Knöpfe bei 640 px Höhe). `uhr40.mjs` (`runStoff`, je Zone): jeden
  dritten Tag eine Stoff-Runde, danach der Kasten gegen `stoffBoxDiff`. `pruefung.mjs`: Szene „stoff“.
- Karte „Fortschritt sichern“ in den Skripten (seit Welle 15 D, AP 3): Bausteine in `spiel.mjs` (`IPHONE_UA`,
  `sicherungProbe(now)` – Gerätestand und Sicherung aus `fresh()` mit Sternen an allen Stufen und fünf- bzw.
  sechsstelliger Zahl der Aufgaben, Dateien Sicherung/„neuer“ (`format` + 1)/fremd, erwartete Texte aus den Konstanten
  von `src/sicherung.js` –, `SICHERUNG_VIEW`, `sicherungDiff`, `sicherungWaehlen` (über „Sicherung laden“ und den
  Dateidialog), `sicherungSpeichern` (Download); die reinen in `test/screens.test.js` getestet). `ueberlauf.mjs`
  (`sicherungStates` je Breite ohne und mit iPhone-`userAgent`, `NUR_SICHERUNG=1`; seit Welle 15 G über den Reiter
  „Sichern“): Ansicht ohne Meldung, Meldungen „erstellt“,
  „keine“, „neuer“, Dialog mit großen Zahlen (dazu: keine Zahl in einer anderen Zeile als ihr Wort), „geladen“.
  `pruefung.mjs`: Szene „sicherung“ (sieben Bilder je Ordner).
- Vorschlag der Lehrkraft in den Skripten (seit Welle 15 E, AP 4): Bausteine in `spiel.mjs` – `STOFF_EXPECT` mit `lk`
  (`stoffLkOf`, `stoffLkGleich`, `zu`, Text über `practice.stoffLkInfo`), `STOFF_CARD` liest `#stLkInfo`, `#stLk` und je
  Stufe die Marke `.st-lk-mark` (und ob sie zuletzt steht), `stoffCardDiff` prüft damit Zeile, Knopf, F6 und Marken (nur
  wenn die Erwartung `lk` trägt); `vorschlagProbe(base, heute)` (alle Stände aus `fresh()`, Einstellung über
  `repeat.uebernimmKlasse`, jede Einstellung = `parseLink(buildLink(…))`; vorher geprüft: längster `klasseText` über
  alle Jahrgänge × Zweig × Auswahl × Tonarten, kein QR-Code, jeder Zusatz K6 = `klasseStoffNote`, jeder Link fragt),
  `eigenDran`, `KLASSE_DIALOG`, `klasseDialogDiff`, `MISS` (Überlauf-Messung ohne Überlappung, für alle Motoren); die
  reinen in `test/screens.test.js` getestet (die Karte auch gegen `stoffCardHtml` im Ersatz-DOM). `ueberlauf.mjs`
  (`vorschlagStates` je Breite, `NUR_VORSCHLAG=1`): Lehrkraft-Seite mit allen Häkchen (37, seit Welle Kadenz AP 6: 41) und „kein Code“, Dialog mit
  jedem Zusatz K6 und dem längsten `klasseText`, Auswahlkarte gleich / geändert / zurückgeholt / mit gesperrten
  (K1 + K3, K2 + K3), Startseite und Statistik mit dem längsten `klasseText`; nach `#klasse=99` wartet es auf die
  Leiste (bis 15 s) statt fester 400 ms. `vorschlag.mjs`: der Weg Lehrkraft → Link → Dialog → Karte → Häkchen → `#stLk`,
  „Nicht übernehmen“, `#klasse=keine` in Chromium, WebKit und Firefox bei 320 × 640 und 420 × 800 (`ENGINE`,
  `BREITEN`; Code 1 bei Abweichung). Seit Welle 15 H je Motor dazu: die Seite „Für Lehrkräfte“ bei 320, 360, 375,
  390 und 414 px mit Voreinstellung und längster Auswahl je Paket (`eigenDran`) – nie breiter als das Fenster (eine
  schon zu breite Seite ist seitdem eine Abweichung, kein Hinweis) –, und jeder Dialog aus `vorschlagProbe().dialoge`
  bei 320 × 568 und 320 × 640: ohne Rollen beide Knöpfe ganz zu sehen, ganz gerollt kein Text unter der Knopfzeile
  (`DIALOG_KNOEPFE`, `dialogKnoepfeDiff` in `spiel.mjs`; Abbruch, wenn bei 320 × 568 kein Probe-Dialog rollt).
  Seit Welle Kadenz (AP 7a) gehören zur längsten Auswahl auf „Für Lehrkräfte“ auch alle Häkchen der Karte „Vorschlag zum Wiederholen“ (alle Pakete aufgeklappt, „alle“ je Paket); die Häkchen und der Link müssen genau `STOFF_IDS` (41, seit Welle „Hören 2“ 45) tragen. Seit Welle „Hören 2“ (AP 6a) bricht `vorschlag.mjs` vor dem Lauf ab, wenn `STOFF_IDS` nicht genau die Stufen ohne Hilfen aus `PACKS` sind (`KASTEN_IDS`).
  `mebis.mjs` legt seit 15 E ein Paket mit Vorschlag an. `pruefung.mjs`: Szene „vorschlag“.
- `mebis.mjs` (seit Welle 15 F, AP 4): der ganze Weg des Lernpakets in jedem Motor, den Playwright hat (`ENGINE`,
  Voreinstellung `chromium,webkit,firefox`; ein fehlender Motor wird als „nicht installiert“ genannt): Seite „Für
  Lehrkräfte“ (Jahrgang 6 + MuG) → Download-Ereignis → `python3 -m zipfile -t` → entpacken (Dateien gegen
  `PAKET_DATEIEN`, Marke und `data-klasse`) → eigener kleiner Server mit Ersatz-Moodle-Rahmen (`API_1484_11` im
  Speicher, 64.000-Grenze mit 406, 403 für ein nie gesetztes Element, 103 bei zweitem `Initialize`, Aufzeichnung) →
  erster Start mit Frage nach dem Jahrgang, Runde, Statistik und „Sichern“ (seit Welle 15 G), iframe neu laden (Stand zurück, `cmi.exit`, `Terminate`,
  nur die drei Elemente, Wert in Node über `liesWert` gelesen) → „zweites Gerät“ mit denselben Daten bei 320 und
  420 px ohne Überlauf im Rahmen (mit Selbsttest der Überlauf-Prüfung) → großer Stand als `z1:` hin und zurück →
  manipulierte `cmi.suspend_data` (unlesbar, `z1:` kaputt, neuere Version) und ohne API: Leiste mit dem Text aus
  `MEBIS_LEISTE`, nichts geschrieben, Wert unverändert, `cmi.exit` gesetzt. In jedem Kontext `localStorage` leer, kein
  Service Worker, keine Konsolenfehler. Ohne die `localStorage`-Helfer aus `spiel.mjs` (eigene `CUR_MEBIS`: Stufe aus
  der Kopfzeile der Übung und `PACKS`; geantwortet mit `PICK`, weiter mit `goOn`). `pruefung.mjs`: Szene „mebis“
  (elf Bilder je Ordner seit Welle 15 G: Karte nach Download und bei fehlender Datei, Frage nach dem Jahrgang,
  Statistik mit Jahrgang, „Sichern“ mit mebis-Text, Dialog „Sicherung laden?“ mit „In mebis: …“, Leisten
  commit/unlesbar/neuer/ohne API, „Sichern“ ohne Text); der mebis-Modus
  dort über `page(…, { mebis })`: `index.html` per `route` durch `paketIndexHtml`, Ersatz-API im Fenster.
- Liedanfänge (seit Welle „Liedanfänge“, AP 5): `liederProbe()` in `spiel.mjs` (rein, getestet in
  `test/screens.test.js`) baut die Probe-Stände aus `fresh()` (mit `unlockAll`) – leer ohne Feld `lieder`, voll über
  `fuegeHinzu` mit `LIED_PROBE_TEXTE` (je Platz 3 Texte aus `LIED_MAX` Zeichen, einer ohne Leerzeichen) –, nimmt die
  Stufen über `LIED_STUFEN` aus dem Paket „Hören“ (Abbruch, wenn eine fehlt, keine Hilfen hat oder zu ist) und die
  längsten Titel aus `LIEDER` (Tafel) bzw. aus den ersten Liedern der Plätze des Blocks (`blockKeys`, `platzOfKey`,
  `erstesLied`); `LIEDER_VIEW` (in der Seite) und `liederDiff` vergleichen Plätze, Felder, Liedzeilen, leere Plätze,
  eigene Beispiele, Zeilen des Blocks, den längsten Titel und T15 mit der Erwartung. `ueberlauf.mjs`: `liederStates`
  je Breite (`NUR_LIEDER=1`), `pruefung.mjs`: Szene „lieder“.
- `vergleich.mjs` (seit Welle 13, Prüfung Schritt 2; ohne Browser und ohne Server): `node docs/screens/vergleich.mjs
  <Basis-Commit> [--fokus]` legt den alten Stand als Arbeitsbaum daneben, spielt mit festem Zufall jede Stufe aus
  `PACKS` als ganze Runde im Ersatz-DOM (beide Eingabearten, zwei Zufallsfolgen, Antworten richtig und daneben) und
  vergleicht nach jeder Antwort Notenzeile, Rückmeldung, Knöpfe, Markierungen, Zähler, Hilfen und Ergebnis; Ende mit
  Code 1 bei Unterschieden. Die Liste nennt höchstens 30 Runden; seit Welle 13, Schritt 8 zählt die Zeile „je Paket:
  …“ alle Runden mit Unterschieden je Paket aus (belegt „außerhalb von … nichts geändert“). Belegt „Verhalten unverändert“ nach Änderungen an Engine oder gemeinsamem Code.
  Seit Welle 16 mit `--umbenannt`: Stufen, die seit dem Basis-Commit umbenannt sind, über `RENAMED_SCHRITTE` des
  Arbeitsbaums abgebildet – Schlüssel der Spur (alte ID), Same (alte Nummer, aus der Spur des Basis-Commits) und
  `log[].id` im Ergebnis; sonst nichts. `node docs/screens/vergleich.mjs ce18ffd` (ohne Option): 568 Runden, 80 mit
  Unterschieden, alle in Tonleitern (dazu nur alt `tonleitern-11..13`, nur neu `schritte-1..3`); mit `--umbenannt`
  (auch mit `--fokus`): 592 Runden, kein Unterschied (PLAN Welle 16, „Umgesetzt AP 3“). Was die Spur nicht sieht
  (Kurzname in gemischten Runden, Voraussetzungen, Empfehlungen), prüfen die Tests der Ansichten und `repeat.js`.
- `qr-gegenprobe.py`: Gegenprobe des QR-Codes (oben).

## Stil

- Deutsch in UI, Kommentaren und Commit-Nachrichten.
- Keine Frameworks, keine Abhängigkeiten.
- Zwei Leerzeichen Einrückung, doppelte Anführungszeichen, Semikolons.
- Farben nur über die Tokens in `css/style.css` (hell und dunkel).
