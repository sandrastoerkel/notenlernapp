# Prüfung Welle Kadenz AP 3 „Nachträge Dreiklänge 13 und „B für H““ (Opus ersatzweise für Fable, 16.12.2026)

Geprüft: Zweig `welle-kadenz`, Commits 9f003d7..628dcc2 (e5bf009 Code/CSS/Tests, 628dcc2 PLAN/ARCHITEKTUR).
Arbeitsbaum nur gelesen; Gegenproben in der Kopie `/tmp/nh-rev` (danach `git status` leer).

**Urteil: bestanden mit Hinweisen – A0 B1 C5**

## Läufe

- `npm test`: **1311 Tests, 1311 grün, 0 rot** (Dauer ca. 31 s).
- Jede der **50 Testdateien** einzeln mit `timeout 120 node --test <Datei>`: **0 rot**.
- `node docs/screens/vergleich.mjs e933afe`: **592 Runden**, 25218 Zustände je Seite, **8 mit Unterschieden**, alle
  `dreiklang-13` (letters/keys × Folge 1/2 × Fokus), ab Schritt 0, **nur Feld `helps`**, „je Paket: dreiklang 8“ –
  genau die Erwartung aus Z1/§11 AP 3.
- Browser-Läufe nicht möglich (Test-Browser lassen sich hier nicht laden) – siehe B1.

## 1. Richtigkeit gegen PLAN §9 / §11 AP 3

- `leittonHilfe()` = `<details class="dk-hilfe-leitton">` ohne `open`, `<summary>` „Noch ein Weg: der Leitton“, ein
  Absatz mit dem Satz und dem Zusatz – wörtlich wie §9 und §10. Kein Beispiel mit Tonart, Symbol oder Ton. ✔
- `H[13].helpTable` = `symbolZeile() + leittonHilfe()`; nur Stufe 13 (Test über alle anderen Stufen). ✔
- **helpText 13 unverändert** (gegen `git show 9f003d7` verglichen; `dreiklang.test.js:1026` hält ihn wörtlich). ✔
- **Umbenennung `.dk-leitton` → `.dk-hilfe-leitton`: richtig.** `test/css.test.js:251` verlangt im Abschnitt
  „Dreiklänge: Hilfen“ nur Klassen mit dem Vorsatz `dk-hilfe-` (Abschnittskopf `css/style.css:1001` sagt dasselbe),
  und `dreiklang-hilfen.test.js` verlangt `dk-hilfe-` für alle Hilfen. Der Plan hat sich hier selbst widersprochen;
  die Abweichung ist im „Umgesetzt AP 3“ begründet. Gegenprobe M9 (fremde Klasse `.dk-leitton-x` im Abschnitt) wird rot.
- **Musiktheorie stimmt:** Die Terz des Dominantseptakkords (V⁷ in Dur) ist die 7. Stufe = Leitton, ein Halbton unter
  dem Grundton der Tonart; auf dem nächsten Buchstaben geschrieben (H→C, Fis→G, His→Cis, B→Ces, F→Ges). Der
  Z11-Test rechnet das für alle 15 Dur-Tonarten über `midi` nach (Buchstabe, Vorzeichen, `gName`), nicht über `symbol`.
  Stufe 13 kennt nur Dur-Dominanten (Entscheidung Welle 13, Punkt 1), der Satz gilt also für jede Aufgabe.
- **Kein Verrat der Antwort:** Text ohne Tonart, Symbol, Ziffer, Großbuchstaben-Tonnamen; die Hilfe ist für jede
  Aufgabe gleich.
- **Engine:** Das innere `<details>` löst kein `toggle` am äußeren `.helps` aus (`toggle` steigt nicht auf), der
  Handler `engine.js:847` reagiert ohnehin nur auf das Zuklappen von `ui.helps`. `helpsBody.onclick` (`:836–845`)
  trifft beim Klick auf das innere `<summary>` keinen Zweig. Enter/Leertaste auf dem inneren `<summary>`, während die
  Runde wartet: `OWN_KEY_SEL` (`engine.js:657`) enthält `summary` – die Taste klappt auf, die Runde schaltet nicht
  weiter (Test `home.test.js:400` hält `summary` in der Liste). Die Hilfe wird je Aufgabe neu gebaut
  (`engine.js:893`), nicht je Schritt – zwischen Schritt 1 und 2 bleibt sie offen, mit der nächsten Aufgabe ist sie
  wieder zu.
- **„B für H“:** `B_FUER_H` steht in `vorzeichenTafel()`, die `boards()` für **beide Schlüssel** liefert
  (`noten-demo.js:295`), als eigener Absatz nach dem Raster der 21 Namen. Inhalt richtig: im Englischen heißt unser H
  „B“, unser B „B flat“.

## 2. Zusagen gegen Code

- **Z11** gilt im Code und ist bewacht: der Rechenteil für alle 15 Tonarten, der Textteil (keine Tonart, kein
  Dur/Moll, keine Ziffer, kein Tonname als Wort) mit Selbstprobe; die Plan-Gegenprobe „G7 … C-Dur“ wird rot.
  Lücke siehe C1 (kleingeschriebene Tonnamen).
- **„Notenheld benutzt die deutschen Namen.“** (in `B_FUER_H`) stimmt heute: `grep` über `src/` findet außer
  `B_FUER_H` kein „Bb“, „B flat“ o. Ä. Kein Test hält das über alle Pakete fest – siehe C5.
- **„Die Terz … ist der Leitton – einen Halbton darüber liegt der Grundton der Tonart.“** – durch Z11 belegt.
- **Z1** (nur Dreiklänge 13, Feld `helps`, 8 Runden) – durch `vergleich.mjs` belegt.

## 3. Tests

- Geänderte Erwartungen: `dreiklang.test.js:104` (`L[13].helpTable()` jetzt mit `leittonHilfe()`), `ALLE` in
  `dreiklang-hilfen.test.js` um `leittonHilfe` erweitert, Tag-Prüfung um `details`/`summary` erweitert – alle markiert
  „geändert (Welle Kadenz, AP 3)“, begründet, **verschärft, nichts gelockert**.
- Neu: 3 Tests (Form der Leitton-Hilfe, Z11, „B für H“ in beiden Schlüsseln). Zählung 1308 → 1311 stimmt.

### Eigene Gegenproben (Kopie `/tmp/nh-rev`, je eine Stelle, Läufe über dreiklang-hilfen, dreiklang, noten-demo, css, texte, glyphen)

| Nr. | Veränderung | Ergebnis |
|---|---|---|
| M1 | Titel „Noch ein Weg: Leitton“ (Summary-Text geändert) | rot (1) |
| M2 | Leitton-Satz in den helpText 13 statt in die Tabelle | rot (3) |
| M3 | `.dk-hilfe-leitton-titel` mit `color: #5f6786` statt Token | rot (1, css.test) |
| M4 | „B für H“ fehlt nur im Bassschlüssel | rot (1) |
| M5 | verbotenes Wort „falsch“ im Leitton-Zusatz | rot (2, auch texte.test) |
| M6 | Leitton-Hilfe **vor** der Symbol-Zeile | rot (2) |
| M7 | „B für H“ grau (`small muted`) | rot (1) |
| M8 | „B für H“ zusätzlich in „So liest du eine Note mit Vorzeichen“ | rot (1) |
| M9 | fremde Klasse `.dk-leitton-x` im Abschnitt „Dreiklänge: Hilfen“ | rot (1, css.test) |
| M10 | falsche Theorie „einen Halbton darunter“ | rot (1, nur über den wörtlichen Text) |
| M11 | Zusatz „(wie bei C major)“ | rot (2, Z11 und Wortlaut) |
| M12 | `<details open …>` | rot (1) |
| M13 | Zusatz „(Beispiel: Terz h, darüber c)“ (klein geschrieben) | rot (1, **nur** über den wörtlichen Text) |
| M14 | „… das andere ist ein Fehler.“ in `B_FUER_H` | rot (1, **nur** über den wörtlichen Text) |

**14 von 14 rot**; davon nicht in der Liste des Bauenden: M1, M2, M3, M5, M6, M7, M8, M9, M10, M11, M13, M14 (12),
ähnlich zu seinen: M4 (er: nur Violinschlüssel), M12 (er: `details` offen).
Zusatzprobe M13b: M13 mit entfernter Wortlaut-Zeile – **Z11 allein bleibt grün** → C1.
M14 zeigt: `texte.test.js` bleibt grün → C3.

## Befunde

### B1 – Browser-Prüfungen offen (vor dem Live-Gang nötig)
Prozess, kein Code-Mangel. §11 AP 3 und CLAUDE.md („nach Änderungen an Aussehen oder Texten zusätzlich
`node docs/screens/ueberlauf.mjs`“) verlangen Browser-Läufe, die hier nicht möglich waren. **Vor dem Push auf `main`
nachholen:**
- [OFFEN] Hilfe 13 bei 320 px in Chromium und WebKit: inneres `<details>` auf- und zuklappen; Vorführung läuft weiter,
  Runde schaltet nicht weiter (auch per Enter/Leertaste auf dem inneren Titel, während die Runde wartet); Bild ansehen
  (Abstand zwischen Symbol-Zeile und Titel – es gibt kein `margin-top`; Marker des inneren `<summary>` in WebKit).
- [OFFEN] Hilfe 13 ab 600 px: Breite der Leitton-Hilfe neben der Klaviatur (`max-width: 24em`, nicht gemessen).
- [OFFEN] Tafel „Vorzeichen ♯ und ♭“ in beiden Schlüsseln bei 320 px mit dem neuen Satz.
- [OFFEN] `BREITEN=320` und `BREITEN=420 node docs/screens/ueberlauf.mjs` (je etwa 15 Minuten, im Hintergrund).
- [OFFEN] Kontrast des Titels `--muted`/`--fg` hell und dunkel im Bild ansehen (Tokens sind durch css.test bewacht).

### C1 – Z11 erkennt kleingeschriebene Tonnamen nicht
`test/packs/dreiklang-hilfen.test.js:171` (`nenntTon`) und `:206–209`: nur die 35 Namen in Großschreibung. Ein Beispiel
„(Terz h, darüber c)“ – im Deutschen übliche Schreibung für Oktavlage und Moll – lässt Z11 grün (M13b); nur der
wörtliche Texttest fängt es. **Fix:** zusätzlich kleingeschriebene Formen prüfen, mit Ausnahme des Artikels „des“, z. B.
`const KLEIN = TONNAMEN.map((x) => x.toLowerCase()).filter((x) => x !== "des");` und `nenntTon` über beide Listen;
in der Selbstprobe ein kleingeschriebenes Beispiel („Terz h → c“) ergänzen.

### C2 – Plantext nennt noch `.dk-leitton`
`docs/PLAN.md:10385`, `:10435`, `:10472`. Die Umbenennung ist richtig und im „Umgesetzt AP 3“ begründet, aber §9/§11
lesen sich für AP 4+ und die Nachprüfung noch wie vorher. **Fix:** an den drei Stellen „(gebaut als
`dk-hilfe-leitton`, siehe Umgesetzt AP 3)“ ergänzen.

### C3 – Wortliste erkennt „Fehler“ nur mit Ausrufezeichen (älter, außerhalb dieses Pakets)
`test/texte.test.js:18`: `fehler!` passt nur auf „Fehler!“; „… ist ein Fehler.“ in einem App-Text bleibt grün (M14).
Die neuen Texte dieses Pakets enthalten kein verbotenes Wort (von Hand geprüft). **Fix (eigenes kleines Paket):**
`fehler` als Wort prüfen und nur die Statuskennung in `src/scorm.js` (`"fehler"` in Anführungszeichen) ausnehmen,
z. B. Zeilen vorher mit `.replace(/"fehler"/g, "")` säubern; Gegenprobe „ein Fehler.“ muss rot werden.

### C4 – Wortlaut für die Nachprüfliste
„Schreib ihn mit dem nächsten Notennamen.“ – „ihn“ bezieht sich richtig auf den Grundton; „nächsten“ kann als
„nächstgelegenen“ gelesen werden. Vorschlag zur Prüfung durch die Eigentümerin (nicht ohne ihr Ja ändern):
„nächsthöheren Notennamen“. Ebenso dort: die Hilfe klappt mit jeder neuen Aufgabe wieder zu (gewollt?).

### C5 – Zusage „Notenheld benutzt die deutschen Namen.“ ohne Test über alle Pakete
Heute wahr (kein englischer Name in `src/` außer `B_FUER_H`). Mit AP 4 (Akkordsymbole) steigt das Risiko. **Fix
(spätestens AP 4/AP 6):** Test über alle UI-Texte aus `PACKS` und die Lerntafeln: kein `\bBb\b`, „B flat“, `\bmajor\b`,
`\bminor\b` außerhalb von `B_FUER_H`; Gegenprobe: Symbol „Bb“ in einem Vorrat wird rot.

## Fazit
Das Paket macht, was §9/§11 AP 3 verlangen; die Abweichung beim Klassennamen ist nötig und richtig; Theorie und
Zusagen stimmen; Testerwartungen nur verschärft; alle Läufe grün, `vergleich.mjs` exakt wie erwartet. Vor dem
Live-Gang die Browser-Prüfungen aus B1 nachholen; C1–C3 sind kleine Testverbesserungen, C4 gehört auf die
Nachprüfliste, C5 in AP 4/6.
