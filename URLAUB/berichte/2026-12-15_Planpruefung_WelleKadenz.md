# Planprüfung Welle Kadenz – Opus ersatzweise für Fable (Fable im Limit), Fable prüft nach

Gegenstand: Commit e4cd81c auf `welle-kadenz`, Abschnitt „Welle „Kadenz + Akkordsymbole“ (Plan AP 0)“ in
`docs/PLAN.md` (Zeilen 10001–10573). Geprüft gegen den Code auf e933afe/e4cd81c (kein App-Code geändert), `CLAUDE.md`,
`LESSONS.md`, PLAN „Entscheidungen Sandra 10.12.2026“ (Zeile 7899 ff.). Nichts committet; Arbeitsbaum sauber
(`git status --short` leer, `git worktree list` nach dem Vergleich nur die beiden bekannten Bäume).

## Urteil

**Bestanden mit Hinweisen – A 0, B 3, C 11.** Die B-Befunde gehören vor AP 1 in den Plan (B1 betrifft den Bau der
Knöpfe in AP 2/AP 5, B2 die Dateiliste von AP 6 bzw. AP 1, B3 die Formulierung von Z4 und Abschnitt 2). Keine falsche
Musiktheorie in den Stufendreiklängen, Symbolen und Kadenzen; nichts widerspricht Sandras Entscheidung 8 (I–IV–V–I in
Dur, Grundstellung, Tonarten nach `vz`, „Am“, deutsche Buchstaben).

## Nachgezählt (eigene Läufe, 15.12.2026)

| Angabe im Plan | nachgezählt | Befehl / Quelle |
|---|---|---|
| `npm test` 1273 Tests, 1273 grün | **1273 / 1273 grün** | `timeout 600 npm test` → `# tests 1273 … # pass 1273` |
| 49 Testdateien | **49** | `ls test/*.test.js test/*/*.test.js \| wc -l` |
| 74 Stufen, 37 ohne Hilfen, 222 Sterne | **74 / 37 / 222** (noten 15/7, notenwerte 10/5, schritte 3/1, intervalle 10/6, tonleitern 10/5, dreiklang 16/8, hoeren 10/5) | Skript über `PACKS` (Scratch `packs.mjs`) |
| danach 82 / 41 / 246 | **82 / 41 / 246** (+8 Stufen, +4 ohne Hilfen, +24 Sterne) | Rechnung aus obigem |
| verschiedene Dreiklänge I–VI: 4·vz+6 | vz 2: **14**, 3: 18, 4: **22**, 5: 26, 6: 30, 7: **34**; je Hälfte Dur/Moll (7/11/17 Dur) | Skript `count.mjs` mit `degreeTriad`, `triadTypeOf`, `tonarten(vz)` |
| Stufen 1–4: 2·(4·vz+6) = 28/44/68 | **28 / 44 / 68** | dito |
| Stufen 5–6: 12·T = 60/108/180 | **60 / 108 / 180** | dito (T = 5/9/15) |
| Stufen 7–8: 4·T = 20/36/60 | **20 / 36 / 60** | dito |
| vz 2: „C Dm Em F G Am Hm D Fism A Gm B Cm Es“ | **identisch** | dito |
| vz 7 längste Tabellenzeile „Ces · Desm · Esm · Fes · Ges · Asm“ | **stimmt** (Ces-Dur I–VI) | dito |
| `vergleich.mjs e933afe`: 592 Runden | **592 Runden, kein Unterschied** (25218 Zustände je Seite) | `node docs/screens/vergleich.mjs e933afe` |
| Vorzeichnung: letztes ♯ bei x 136 / 139,5 | **136 / 139,5** (`KEYSIG_X` 64/67,5 + 6·12, `src/staff.js:231`) | Quelltext |
| `KADENZ_W − 18` = letzter Taktstrich | 394 − 18 = 376 = 348 + 28 **stimmt** | Rechnung |
| Zeilenangaben fremder Tests (hoeren:38-41, :876-894; store:583-596; klasse:62-70, :614-615; hoeren-jahrgang:45-48; practice:748-772; stats:240-263/:360/:369; repeat:50-55/:436-445; noten-paket:170-176; learn:50-53/:71; screens:639-660; dreiklang:103, :615-630; lehrkraft:215) | alle **an der genannten Stelle** | `sed -n` je Stelle |

Musiktheorie (Skript `count.mjs`, alle 15 Dur-Tonarten, Stufen I–VII mit `degreeTriad`): alle Dreiklänge richtig
geschrieben, z. B. F-Dur IV = B–D–F, D-Dur VII = Cis–E–G (vermindert), Ces-Dur II = Des–Fes–As, Cis-Dur III =
Eis–Gis–His, Cis-Dur V = Gis–His–Dis, Ces-Dur IV = Fes–As–Ces. Symbole Dur = Name, Moll = Name + „m“ (Hm, Bm = b-Moll,
Esm, Asm, Desm, Eism) korrekt und deutsch. Terzen der Stufe 4 („Fism → A, Desm → Fes, Gis → His“) stimmen; alle
nötigen Antworten liegen im Namensraster der 21 Namen (kein Doppelvorzeichen). Kadenzen I–IV–V–I alle drei Dur.
Leitton-Satz und Z11 stimmen für alle 15 Tonarten (Terz des D7 + Halbton = Tonika, z. B. Gis7: His → Cis; Ges7: B →
Ces). „B für H“ sachlich richtig.

Erste Auftritte seltener Symbole je vz (Skript `first.mjs`): vz 3 Cism E Fm As · vz 4 Gism H Bm Des · vz 5 Dism Fis
Esm Ges · vz 6 Aism Cis Asm Ces · **vz 7 Eism Gis Desm Fes**.

## B – vor AP 1 im Plan beheben

### B1 – `stufenKnoepfe` verraten die Antwort (Stufen 6, 7 Schritt 2, 8)

**Planzeile 10121** (dazu Z5, Zeile 10330). Knöpfe = Grundtöne der Stufen deg − 1, deg, deg + 1 je Dur und Moll, in
der Reihenfolge der Stammtöne. Drei Grundtöne benachbarter Stufen haben immer drei im Buchstabenkreis aufeinander
folgende Buchstaben; die Antwort ist **immer der mittlere** (der Buchstabe, dessen beide Nachbarn auch dastehen).
Beispiel D-Dur IV: Knöpfe „Fis · Fism / G · Gm / A · Am“ → G; G-Dur IV: „C · Cm / D · Dm / H · Hm“ → C (H–C–D). Das
Tongeschlecht folgt aus der genannten Stufe (IV/V Dur, II/III/VI Moll; in 7/8 ist es **immer Dur**). Stufe 6 und 8
sind damit ohne Kenntnis der Tonleiter lösbar, Stufe 8 sogar ohne die Tonart anzusehen. Z5 („die Antwort steht nicht
immer am selben Platz“) fängt das nicht, weil der Platz bei H/C-Übergang wechselt. Gleiche Fehlerart wie Welle 13,
Prüfung Lehrkraft B3 (Tonarten-Knöpfe); der Plan sagt selbst „nichts durch Weglassen verraten“ (Zeile 10117).
**Vorschlag:** Ablenker nicht aus den Nachbarstufen: Stufen 7/8 die Grundtöne von I, IV, V (je Dur und Moll; man
muss wissen, welcher IV und welcher V ist), Stufe 6 der Grundton der Stufe und zwei weitere Grundtöne der Tonleiter,
die nicht beide Nachbarn sind (z. B. zufällig aus den übrigen sechs, mit `rand`), oder die Grundtöne derselben Stufe
in den Nachbartonarten (k.sig ± 1, typische Verwechslung „falsche Tonart“). Z5 ergänzen: „über den Vorrat ist die
Antwort nicht aus der Lage der Grundtöne zueinander ableitbar“ (Test: Anteil der Aufgaben, in denen die Antwort der
Buchstabe mit beiden Nachbarn ist, < 100 %; Gegenprobe = heutiger Entwurf).

### B2 – Liste der fremden Testlisten in AP 6 unvollständig (Regel CLAUDE.md „Arbeitsweise“)

**Planzeilen 10445–10471** (dazu Zeile 10465 „… bleiben in ihren Erwartungen“, Zeile 10420 „nur :103“). Mit
`grep -rn '"hoeren"\]\|"dreiklang", "hoeren"\|PACKS.length\|hoeren: \(4\|10\)\|dreiklang: \(0\|8\|14\|16\)' test`,
`grep -rnE "\b(37|74|222)\b" test` und `grep -rn "jetzt\.\(ids\|groups\)\|hinaus\.groups" test` gefunden, **nicht im
Plan**, werden aber mit AP 6 zwingend rot:
- `test/packs/dreiklang.test.js:50` – `PACKS.slice(-2)` = `["dreiklang","hoeren"]` („vorletztes Paket“) → `["kadenz","hoeren"]`.
  Damit stimmt auch „in `dreiklang.test.js` ändert sich nur :103“ nicht ganz (Zeile 50 in AP 6).
- `test/packs/tonleitern.test.js:41`, `test/packs/schritte.test.js:23` – volle Paketliste.
- `test/views/home.test.js:143` (J5 „Darüber hinaus“ bekommt `["kadenz", 8]`), `:150-154` und `:161` (J7 „Jetzt dran“
  wird Dreiklänge 9–14 **plus** Kadenz 1–8; Testtitel nennt „Dreiklänge 9 bis 14“), `:189` (J7 `jetzt.groups`). Der Plan
  nennt `home.test.js` nur unter „bleiben“ (:368, :491).
- `test/views/learn.test.js:108-112` – `tabHasClef` je Reiter (Kadenz hat Tafeln je Schlüssel → Liste mit Schlüsselwahl)
  und „jeder Reiter genannt“ (sortierte Reiterliste ohne `kadenz`).
- `test/klasse.test.js:776` – „Vorschlag zum Wiederholen: 37 Stufen“ → 41.
- `test/screens.test.js:366-371` (`STOFF_IDS.length` 37), `:690` (`stoffZahlText(37)`), `:761` (37) – der Plan nennt
  nur :639-660.
- `test/mebis-paket.test.js:181` – `faelle[2].stoff.length` 37.
- `test/engine.test.js:1533-1537` – `NOTEN_SCHRITTE`: `levelNoteSteps` meldet für jede zweischrittige `letters`-Stufe mit
  Namensraster-Schritt `["names"]` (`src/engine.js:275-282`) → `kadenz-3` und `kadenz-5` müssen in die Tabelle. Diese
  Datei gehört laut Plan AP 1; die Stelle gehört in die Liste von AP 6.
- Geprüft und **bleibt grün**: `klasse.test.js:213/:215` (`raiseKlasseOffen` überspringt `kadenz: 0`, `store.js:647`),
  `home.test.js:156/:164`, `practice.test.js:186/:188` (Schleifen über feste IDs, prüfen Kadenz nur nicht mit – C).
**Vorschlag:** alle oben genannten Stellen mit Grund in die Liste von AP 6, `home.test.js` aus „bleiben“ streichen;
in AP 3 vermerken, dass `dreiklang.test.js:50` erst in AP 6 geändert wird; `engine.test.js:1537` als fremde Stelle in
AP 6 (Ausnahme zur Dateizuordnung von AP 1, weil nacheinander).

### B3 – Tonumfang in Abschnitt 2 und Zusage Z4 falsch formuliert

**Planzeilen 10096–10097 und 10329.** Abschnitt 2: „Violinschlüssel c' bis f'', Bassschlüssel E bis a“. Nachgerechnet
(Skript `range.mjs`, `placeLow` + `degreeTriad`, vz 7): Violin **ces' bis fis''**, Bass **Es bis ais**, Lage −2 bis 8.
Z4 verlangt „jeder Ton in c'–a'' bzw. E–c'“: nach Tonhöhe falsch für Ces-Dur (ces' < c') und Es-Dur/Esm im Bass
(Es < E) – der Test würde rot oder würde stillschweigend anders gebaut. Die vorhandenen Tests messen Lagen
(`test/packs/dreiklang.test.js:196-204`, `:861`: `staffPos` −2 … 4 bzw. … 10), nicht Tonhöhen.
**Vorschlag:** Abschnitt 2: „tiefster Ton Lage −2 bis 4, höchster Lage 8 (Violin ces' … fis'', Bass Es … ais)“; Z4:
„jeder Kopf in Lage −2 bis 8 (höchstens eine Hilfslinie unten, keine oben)“, Gegenprobe „Akkord eine Oktave höher“.

## C – Hinweise

- **C1 (Zeile 10350)** Leitton-Beispiel „G7: Terz H, einen Halbton darüber C → C-Dur.“ verrät bei jeder G7-Aufgabe
  der Stufe 13 die Antwort von Schritt 2 (C-Dur ist in jeder Auswahl, `tonarten(vz)` beginnt mit 0). Der Plan schreibt
  „vor der Antwort verrät die Hilfe nichts“ – das stimmt so nicht. Vorhanden ist dasselbe Muster schon für Schritt 1
  (`symbolZeile()` nennt G7 mit Tönen, `dreiklang-hilfen.js:66-70`). Vorschlag: Satz ehrlich fassen („festes Beispiel
  wie `symbolZeile`; bei G7 nennt es die Lösung“) und auf Sandras Nachprüfliste setzen, oder Beispiel nur als Regel
  ohne Tonart.
- **C2 (Zeile 10102-10103)** Untertitel „44 Akkordsymbole“ (Stufen 3/4): Es gibt 22 verschiedene Symbole; der
  Schlüssel ändert dort nur die leere Zeile (`task` ohne Schlüssel). Vorschlag „44 Aufgaben“. „Dur bis 4 Vorzeichen“
  bei Stufen mit Dur- und Moll-Akkorden kann als „nur Dur“ gelesen werden – Wortlaut mit Sandra.
- **C3 (Zeile 10545)** F17 „Eism, Fes, Desm bei vz 6/7“: Eism, Gis, Desm, Fes kommen **nur bei vz 7**; bei vz 6 neu
  sind Aism, Cis, Asm, Ces (Skript `first.mjs`). Text anpassen.
- **C4 (Zeile 10327)** Z2: „300 Aufgaben mit vz 7 enthalten eine Tonart über 4 Vorzeichen“ passt nicht auf Stufen 1–4
  (Einträge ohne `k`). Kriterium dort: ein Symbol, das in `vorrat(no, 4)` fehlt (12 von 34 bei vz 7).
- **C5 (Zeilen 10420, 10430)** `css/style.css` gehört AP 3 und AP 4, `test/screens.test.js` AP 6 und AP 7,
  `docs/ARCHITEKTUR.md` fast jedem AP – in die Ausnahme-Liste aufnehmen (wie `sw.js`). Außerdem
  `test/css.test.js:255` verlangt die fünf Welle-13-Abschnitte („Lehrkräfte: Tonarten“ … „Dreiklänge: Notensatz“) als
  letzte der Datei: `.dk-leitton` in „Dreiklänge: Hilfen“, der neue `kd-`-Abschnitt **vor** „Lehrkräfte: Tonarten“
  (LESSONS 2026-12-07 „am Ende anhängen“). Ort im Plan nennen.
- **C6 (Zeilen 10369-10370, 10463-10466)** `test/texte.test.js`, `test/glyphen.test.js` und die Tests über alle `PACKS`
  sehen `kadenz` erst ab AP 6. AP 4/AP 5 sollten Wortliste und Glyphen ihrer Module direkt prüfen (Import der Module);
  sonst müsste AP 6 bei einem Befund Dateien von AP 2/4/5 ändern – im Plan als erlaubte Ausnahme festhalten.
- **C7 (Zeile 10065)** Tests, die `engine.js` wörtlich lesen: zusätzlich `test/css.test.js:218`,
  `test/engine.test.js:2880`, `:3283` (`grep -rn 'engine.js", import.meta.url' test`). In AP 1 alle sieben prüfen.
- **C8 (Zeile 10313)** Die Beschriftung der Auswahl `index.html:238` „Tonarten bei Stufendreiklängen und
  Dominantseptakkord“ nennt die Kadenz nicht, obwohl die Auswahl jetzt alle 8 Kadenz-Stufen steuert. Bleibt sie
  (Test `lehrkraft.test.js:213`), auf Sandras Nachprüfliste setzen.
- **C9 (Zeile 10112, helpText Stufe 1)** „der Buchstabe den Grundton“: Bei Fis, Es, Des ist es der Name, nicht ein
  Buchstabe. Vorschlag „der Tonname (C, Fis, Es …) den Grundton“.
- **C10 (Zeilen 10398, 10473)** Umfang: AP 7 (zwei `ueberlauf.mjs`-Läufe je ≥ 15 min mit 30 min Zeitlimit, `mebis.mjs`
  und `vorschlag.mjs` in drei Motoren, `pruefung.mjs`, Bilder ansehen, vier Doku-Dateien, Cache) passt kaum in
  1–1,5 h; teilen in 7a (Skripte, Cache, Doku) und 7b (Läufe, Bilder). AP 1 mit Tinte-Messung von 90 Kadenz-Bildern
  plus Symbolen 1–6 ist knapp; Messskript vorab im Plan skizzieren.
- **C11 (Zeile 10423)** Erwartung „Feld „Hilfen““: `vergleich.mjs` nennt das Feld `helps`
  (`docs/screens/vergleich.mjs:132`). Stufe 5, Auflösung „… eine ⟨Hauptstufe: Dur-Dreiklang|…⟩ ⟨S⟩ = ⟨Töne⟩“: es fehlt
  ein Satzzeichen vor ⟨S⟩ (Entwurfstext).

## Geprüft ohne Befund

- Sandras Entscheidung 8 (I–IV–V–I, Dur, Grundstellung, `vz`, „Am“), Punkt 10 (Leitton als zweite Hilfe zum
  Aufklappen, Quinten-Regel bleibt), Punkt 11 („B für H“ mit Begründung), Welle 13 Entscheidung 5 (H, B): eingehalten.
- Neues Feld `q.playChords`: Form, Fehlen bei allen bisherigen Aufgaben, einzige Lesefunktion `playChordsOf`, Stelle
  `engine.js:1029` (`if (hearing || q.pulse)`) und `hearEvents` (`engine.js:541-546`) stimmen mit dem Code.
- Kein neues Spielstand-Feld nötig: `STUFE = /^[a-z]+-\d+$/` (`sicherung.js:116`), `PAKET` in `klasseOk`
  (`:158-164`), `fromSaved` mit `Object.assign` (`store.js:506`); `SICHERUNG_FORMAT` bleibt 3 – schlüssig.
- `NEU_SEIT_W14` + `dranBis` (`klasse.js:263-280`) und `clearKlasse`/`raiseKlasseOffen` (`store.js:644-692`, über
  `dranMitNeuen`) decken „fehlt = Voreinstellung“ und die Hochwassermarke für `kadenz` wie für `hoeren`.
- `#tVzNote`: Die beiden Tests (`dreiklang.test.js:615-630` Regex auf den ersten Satz, `lehrkraft.test.js:215`
  `includes`) bleiben mit einem zweiten Satz grün.
- Kanten-Tabelle (Abschnitt 7) erfüllt die Regeln aus `test/repeat.test.js:446-470` (needs ≠ Voreinstellung, Ziele
  ohne Hilfen und früher, `skill` genau an `kadenz-2`, `kadenz-6`; `dreiklang-2`, `dreiklang-10`, `intervall-4`
  haben schon `skill`).
- Inneres `<details>`: `toggle` steigt nicht auf; `engine.js:817` prüft `!ui.helps.open` – Plan richtig.
- Ausnahme `sw.js`/`src/mebis-paket.js`: berechtigt und sicher – `test/sw.test.js:55, :128` und
  `test/mebis-paket.test.js:36` verlangen die vollständige, gleiche Liste in jedem Zwischenstand; die APs laufen
  nacheinander, gepusht wird erst nach AP 7 (CACHE dann -28; `package.json` 0.2.0 bleibt, `sw.test.js:27` passt).
- Wortliste im neuen Abschnitt: einziger Treffer „Notenheld“ (Zeile 10362), vom Test erlaubt
  (`test/texte.test.js:18`, `(?<!noten)held`); „du“/„Sie“ eingehalten, keine Punkte- oder Serien-Wörter neu.
- Demo-Bilder zeigen die Lösung nur nach der Antwort (`openDemo` verlangt `r.answered`, `engine.js:1083`).

## Skripte (Scratch, nicht im Repo)

`count.mjs` (Vorräte je vz, I–VII aller Tonarten), `first.mjs` (erste Auftritte je vz), `range.mjs` (Tonumfang nach
`placeLow`), `packs.mjs` (Stufen/Sterne aus `PACKS`).

## Nachprüfung 5aefe9a

Geprüft: `git diff e4cd81c 5aefe9a -- docs/PLAN.md` (nur PLAN geändert, 117 +/46 −), nur die Behebungen von B1–B3 und
C1–C11. Nichts committet.

**Urteil: bestanden mit Hinweisen – A 0, B 1, C 1.** B1, B3 und C1–C11 sind behoben; B2 ist bis auf eine Stelle
behoben (neu B-N1).

- **B1 behoben (Stufe 6).** Neue Regel: Grundton der Stufe plus zwei zufällige andere Stufen derselben Tonart
  (`stufenKnoepfe(k, deg, rand)`). Nachgerechnet mit Skript `b1neu.mjs` über alle 15 Tonarten × Stufen I–VI × alle
  15 Paare (1350 Fälle): Die Antwort ist nur in **90 Fällen (6,7 % = 1/15)** der Buchstabe mit beiden Nachbarn.
  Platz der Antwort unter den drei Knöpfen: 455 / 455 / 440, also gleich verteilt. Bei gegebener Dreiermenge ist
  jeder der drei Grundtöne gleich wahrscheinlich die Antwort, die Lage verrät nichts mehr. Die Z5-Schranke „höchstens
  1/5“ und die Gegenprobe „Nachbarstufen = 100 %“ passen dazu.
- **C-N1 (Stufen 7/8, `kadenzKnoepfe` = I, IV, V).** Dasselbe Skript: Die Regel „Tonika steht in der Frage (Kadenz in
  ⟨k⟩), also weg; von den zwei benachbarten Buchstaben ist IV der untere und V der obere; immer Dur“ trifft **30 von
  30** Fällen. Das braucht nur das Wissen „IV liegt einen Tonleiterschritt unter V“, nicht die Tonleiter der Tonart.
  Das ist Kadenz-Wissen und kein reines Raten aus der Lage wie vorher, deshalb nur C. Wenn die Stufe die Tonart
  abfragen soll: in 7/8 dieselbe Regel wie in Stufe 6 (Antwort plus zwei zufällige andere Stufen der Tonart) oder IV
  und V der Nachbartonart dazu. Sonst den Plan-Satz „man muss wissen, welcher Ton die IV. … ist“ ehrlich als „…
  welche der beiden benachbarten Stufen IV ist“ fassen. Auf Sandras Nachprüfliste setzen.
- **B2 fast behoben → B-N1.** Alle Stellen aus dem ersten Bericht stehen jetzt in AP 6; `home.test.js` steht nicht
  mehr unter „bleiben“. Neu gesucht mit `grep -rnE '"tonleitern", "dreiklang"|"dreiklang", "hoeren"|"Dreiklänge",
  "Hören"|…' test docs/screens` und `grep -rnE "\b(37|74|222)\b" test docs/screens`. Dabei fehlt noch:
  **`test/views/home.test.js:21`** – `PACKS.map(packShort)` = `[… "Dreiklänge", "Hören"]`. Das wird mit AP 6 zu
  `[…, "Dreiklänge", "Kadenz", "Hören"]`. Diese Stelle hatte auch die erste Prüfung übersehen.
  **Vorschlag:** in die Liste von AP 6 aufnehmen.
  Sonst ist die Liste vollständig. Die `37` in `docs/screens/spiel.mjs` und `ueberlauf.mjs` stehen nur in
  Kommentaren (AP 7a). `practice.test.js:188`, `home.test.js:156/:484` und `sicherung-faelle.js:40` bleiben grün.
- **B3 behoben.** Abschnitt 2 und Z4 messen jetzt die Lage −2 bis 8 (`staffPos`, wie `dreiklang.test.js:196-204`).
  Ces'–fis'' und Es–ais sind genannt, die Gegenprobe „eine Oktave höher“ ist ergänzt. Das deckt sich mit `range.mjs`
  (Lage −2 bis 8).
- **C1–C11 behoben:**
  - C1: Leitton ohne Beispiel mit Tonart; Z11 prüft „keine Tonart, kein …7“; die vorhandene `symbolZeile` ist ehrlich
    beschrieben und steht auf der Nachprüfliste als Punkt 10.
  - C2: „44 Aufgaben“.
  - C3: F17 nach vz richtig.
  - C4: Kriterium für Z2.
  - C5: Ausnahmen genannt; neuer CSS-Abschnitt vor „Lehrkräfte: Tonarten“.
  - C6: Wortliste und Glyphen werden direkt geprüft, Befunde aus AP 6 sind als Ausnahme erlaubt.
  - C7: alle sieben Quelltext-Tests genannt.
  - C8: Nachprüfliste Punkt 9.
  - C9: „Tonname“.
  - C10: AP 7a/7b und Skizze des Messskripts.
  - C11: Feld `helps`, Satzzeichen.
