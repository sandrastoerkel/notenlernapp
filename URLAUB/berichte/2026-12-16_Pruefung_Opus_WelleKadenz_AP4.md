# Prüfung Welle Kadenz AP 4 „Hilfen, Vorführungen, Lerntafeln Kadenz“ (Opus ersatzweise für Fable, 16.12.2026)

Geprüft: `git diff 8d9a616..fe9d26a` (4 Commits, Zweig `welle-kadenz`), gegen PLAN „Welle Kadenz“ §3, §4, §5, §8 (Z1, Z3, Z6, Z11), §9, §11 AP 4 und „Umgesetzt AP 4“; Regeln `CLAUDE.md`, `LESSONS.md`. Kein Browser verfügbar.

**Urteil: bestanden mit Hinweisen – A0 B0 C4**

## Läufe

- `npm test`: 1344 Tests, 1344 grün, 0 rot (52 Dateien).
- Jede Testdatei einzeln mit `timeout 120`: 52 Dateien, 0 rot.
- `node docs/screens/vergleich.mjs e933afe`: 592 Runden, 25218 Zustände, 8 mit Unterschieden, alle `dreiklang-13`, nur Feld `helps` (aus AP 3) – wie erwartet.
- Eigene Gegenproben in der Kopie `/tmp/nh-rev-ap4` (Läufe: `kadenz-hilfen`, `kadenz-demo`, `dreiklang-hilfen`, `texte`, `css`): **18 von 18 rot** – Kadenz-Tabelle mit IV/V vertauscht (nur A-Dur); Stufen-Beschriftung der Reihe in Tafel 2 verschoben; Vorführung 5 mit falscher römischer Stufe; Haupt/Neben in Vorführung 5 um eins verschoben; `symbolRegel` mit „C-Moll“; Hilfe 5 ohne `stufenTabelle`; Hilfe 7 ohne `stufenTabelle`; `B_FUER_H` nur im Violinschlüssel; Vorführung 7 nennt die andere fehlende Stufe; Tonleiter im Bass eine Oktave höher; Tonleiter mit Vorzeichen an den Noten trotz Vorzeichnung; Vorführung 3 Dur/Moll vertauscht; Klammer-Beschriftung unten mit der oberen Terz; Hilfe 3 Klaviatur eine Oktave über dem Grundton; Ergebnis Vorführung 7 klingt die Tonika; falsche Stufe hervorgehoben; große/kleine Terz im Hilfetext 1 vertauscht; Tafel 2 Tonarten umgekehrt. Keine grüne Gegenprobe.

## 1. Musiktheorie

- Nachgerechnet (eigenes Skript, vz 7): Kadenz-Tabelle aller 15 Tonarten richtig (z. B. „H-Dur · H – E – Fis – H“, „Ces-Dur · Ces – Fes – Ges – Ces“, „Cis-Dur · Cis – Fis – Gis – Cis“); Tafel 2 Haupt- und Nebenstufen richtig (u. a. „Cis-Dur · Dism Eism Aism“, „Ces-Dur · Desm Esm Asm“, „As-Dur · Bm Cm Fm“); Reihenfolge C, ♯, ♭.
- Deutsche Namen durchgehend (H, B, Fis, Es; Moll mit „m“: Am, Fism, Desm; „fis-Moll-Dreiklang“, „Des – Fes – As“). `B_FUER_H` sachlich richtig, in Tafel 1 beider Schlüssel.
- `symbolRegel` „C = C-Dur-Dreiklang · Cm = c-Moll-Dreiklang“ und `kadenzSchema` „I – IV – V – I / Tonika – Subdominante – Dominante – Tonika“ richtig.
- Z6: Stufe 1/2 markiert genau die drei sichtbaren Töne, Stufe 3/4 nur den Grundton (steht im Symbol), 5–8 nichts. Mit einem Marken-Ton gibt die Engine keinen Ausschnitt (`helpFit` erst ab zwei Marken) – kein Hinweis auf die Terz. **`helpFrom` in 1/2 (Ces-Dur, ces' = MIDI 59)** ist richtig und verrät nichts (nur aus Tönen gerechnet, die schon in der Zeile stehen); nachgerechnet: bei vz 2–7 liegen alle Töne der Stufen 1 und 3 in den zwei Oktaven ab `helpFrom` (0 Ausreißer).
- Vorführungen erst nach der letzten Antwort (`demoReady` in `engine.js` nach der Auflösung) – die Nennung von IV/V-Grundtönen im Schritt-1-Bild der Vorführung 7 ist daher kein Vorgriff.

## 2. Schülerin/Schüler

Texte kurz, du-Form, wertfrei; Wortliste in `kadenz-hilfen.js`/`kadenz-demo.js`: 0 Treffer (außer erlaubtem Namen).

## 3. Lehrkraft/Regeln

- Dateien: nur die Liste aus §11 AP 4, dazu `test/packs/dreiklang-hilfen.test.js` (siehe C3). `sw.js`/`mebis-paket.js` je zwei Zeilen, `CACHE` unverändert.
- CSS nur `kd-`, nur Tokens (alle benutzten Tokens auf `:root` hell und dunkel vorhanden). Abweichung „vor Hören: Baukasten“ begründet: direkt vor „Lehrkräfte: Tonarten“ verlangt `hoeren.test.js` den Hören-Block; der Plan hatte das übersehen.
- Ringe über `kopfX`/`yOf`, Zahlen an `KADENZ_X` bzw. den Köpfen der Reihe, Höhe über `nrY` – Regel eingehalten.
- Geänderte Erwartung in `dreiklang-hilfen.test.js` nur verschärft (Obermenge der Namen), markiert.
- Aussagen im Eintrag „Umgesetzt AP 4“ stimmen mit dem Code (33 neue Tests, 1311 → 1344, 32,67 Kopfabstand bei 7 Vorzeichen, `helpFrom` 48 bei Ces-Dur).

## Hinweise (C)

- **C1** `src/packs/kadenz-demo.js:146-157` (Vorführung 5): Der Ring in Bild 3 steht auf dem Ton der Tonleiter, der Dreiklang in Bild 4 auf `item.notes` – bei vz 7 in **64 von 180** Aufgaben eine Oktave tiefer (z. B. G-Dur, IV.: Ring auf c'', Akkord auf c'); dazu springt die Zeile der Stufenzahl (`nrY(item.notes)` statt `nrY(sc)`). Vorschlag: Akkord im Bild 4 aus der Lage des Tonleitertons setzen (gleiche Säule, nur Oktave) oder die Zahl auf die Höhe der Tonleiter setzen; sonst auf Sandras Nachprüfliste.
- **C2** `src/packs/kadenz-hilfen.js:35` (Hilfetext 3): „Die Starttaste („Start“, kurz „S“) zählt nicht.“ – die Hilfe-Klaviatur zeigt vor der Antwort keine Starttaste, nur den markierten Grundton. Vorschlag (Entwurf für Sandra): „Der Grundton ist die Starttaste, er zählt nicht mit.“
- **C3** `test/packs/dreiklang-hilfen.test.js` gehört laut §11 zu AP 3; AP 4 hat ihn (für die Prüfung AP 3 C1) geändert. Begründet und benannt; Vorschlag: in §11 AP 4 nachtragen, damit die Dateiliste stimmt.
- **C4** `docs/PLAN.md:10952`: „Zahlen über den Köpfen (`nrY`)“ – die Zahlen stehen **unter** den Köpfen; Vorschlag „Zahlen unter den Köpfen, Höhe über `nrY`“.

## Nur im Browser prüfbar (bestätigt die [OFFEN]-Liste des Bauers)

Tafel 2 bei vz 7 und 320 px (eine oder zwei Tabellen), Tonleiter mit 7 Vorzeichen (Abstand 32,67, Zahlen ohne Überlappung), Klammer-Beschriftungen und Ringe in beiden Schlüsseln, `.kd-luecke`, Umbruch von `kadenzSchema` bei 320 px, hell/dunkel; danach `ueberlauf.mjs` nach der Registrierung (AP 5/6).
