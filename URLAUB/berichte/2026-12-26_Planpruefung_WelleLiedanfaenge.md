# Planprüfung Welle „Liedanfänge“ (Plan AP 0, Commit 3bfe01d)

Prüfer: unabhängiger Agent (Opus), 26.12.2026. Geprüft nur der Diff `git show 3bfe01d` (docs/PLAN.md, Z. 13821–14480)
gegen Recherche-Liste, Entscheidungen Sandra (Punkte 13, 17), CLAUDE.md, LESSONS.md, Leitlinien und Code (684f0bf).
Keine Datei im Repo geändert.

**Urteil: A0 B5 C11**

## Läufe

- `npm test`: **1512 Tests, 1512 grün** (`# pass 1512`, `# fail 0`, Dauer 117,8 s); 57 Testdateien
  (`ls test/*.test.js test/*/*.test.js | wc -l` = 57).
- `node docs/screens/vergleich.mjs 684f0bf`: „720 Runden verglichen (684f0bf gegen den Arbeitsbaum): kein Unterschied“
  (je 720 Runden, 30698 Zustände, nicht fertig 0).
- `PACKS` nachgezählt: noten 15, notenwerte 10, schritte 3, intervalle 10, tonleitern 10, dreiklang 16, kadenz 8,
  hoeren 10, klang 8 = 90 Stufen, `boxIds(PACKS)` 45 – wie im Plan.
- Recherche-Datei `/tmp/claude-0/2026-12-10_Liedanfaenge-Intervalle.md` ist byte-gleich mit
  `origin/urlaub:URLAUB/unterlagen/2026-12-10_Liedanfaenge-Intervalle.md` (`diff` leer).

## Nachgerechnete Musiktheorie (eigenes Skript mit `music.js`, Töne aus der Liste, nicht aus dem Gedächtnis)

- Alle **35 Einträge** der Tabelle in Abschnitt 2: Titel, Platz, Töne, Paar und `oldid` gegen die Liste gelesen;
  Halbtöne und Richtung des Paars mit `midi()`, Stufenzahl mit `intervalNumber()` gerechnet: **35 von 35 stimmen**
  (u. a. Nr. 12 g'→b' +3/Terz, Nr. 20 g'→es' −4/Terz, Nr. 26 es''→a' −6/Quinte (verminderte), Nr. 31 a'→d' −7,
  Nr. 32 h→g' +8/Sexte, Nr. 35 d'→d'' +12/Oktave). Jede `oldid` stimmt mit der Liste.
- Zählung je Platz nachgerechnet: 1+3+3+3+3+3+3+1+3+2+1+3+2+1+2+1 = 35 auf 16 Plätzen, 8 leer (6-auf, 8-ab, 9-ab,
  10-auf, 10-ab, 11-auf, 11-ab, 12-ab); 34 verschiedene Lieder (Summ, summ, summ zweimal).
- Liste nachgezählt: 54 Liedzeilen + Zeile „Weitere geprüfte Beispiele“ (4 Lieder), 2 doppelt → 56 Lieder;
  34 + 7 + 4 + 11 = 56 stimmt; Auswahl „höchstens 3 in Listenreihenfolge“ je Platz geprüft (Reserve 11 stimmt).
- „Ode an die Freude“: fis' fis' g' a', markiert „de, schö“ = fis'→g' = **1 Halbton** – der Plan hat recht, der Eintrag
  widerspricht sich.
- „Bunt sind schon die Wälder“: markiert „Herbst be“ = h'→cis' = **−10 Halbtöne, 7 Stufen = kleine Septime abwärts** –
  stimmig mit der Liste (siehe B4).
- Abschnitt 4 (Versetzen über `spell`): Nr. 1, 5, 11, 17, 21, 27 auf c' und g' nachgerechnet – genau die Töne des
  Plans (c' des' es' / g' as' b' … c' c' g' g' / g' g' d'' d''), kein `null`, kein `RARE`.
- Gemeinfreiheit: für alle 34 Lieder steht in der Liste „→ ja“ für Melodie (und, wo vorhanden, Text); kein Lied aus dem
  Abschnitt „Bekannt, aber nicht gemeinfrei“ ist im Plan genannt.

## Befunde

### B1 – AP 2: die Liste der „zwingend geänderten Erwartungen“ ist unvollständig; AP 2 wird so rot

Plan Z. 14259–14263 und 14274 („geänderte Erwartungen genau die vier Stellen oben“: `sicherung.test.js:74`, `:901`,
`:912`, `scorm.test.js:129`). Mit `SICHERUNG_FORMAT` 4 und `"lieder"` in `STAND_FELDER` werden zusätzlich rot:
- `test/sicherung.test.js:987` `assert.equal(SICHERUNG_FORMAT, 3)` (Welle 15 E, Z9)
- `test/sicherung.test.js:1052` und `:1053` (Welle Kadenz, Z8: Format 3; `STAND_FELDER` =
  `[...Object.keys(fresh()), "stoff", "geuebt"]` wörtlich)
- `test/sicherung.test.js:1074` `assert.equal(datei.format, 3)`
- `test/sicherung.test.js:1100`, `:1101` (Welle Hören 2, Z8: dasselbe), `:1119` `datei.format, 3`
- `test/sicherung.test.js:261` `for (const k of STAND_FELDER) assert.ok(k in g, k)` mit `g = gespielt()`
  (`test/sicherung-faelle.js:26`): `gespielt()` hat kein `lieder` → rot, solange `gespielt()` nicht über
  `fuegeHinzu` ein Beispiel bekommt (der Plan erweitert nur `alleSchreibwege()`).

Fix: In AP 2 alle Stellen nennen und als „geändert (Welle Liedanfänge, AP 2)“ markieren (`:1053`/`:1101` → mit
`"lieder"` bzw. besser `STAND_FELDER` aus den Schreibwegen; `:987`, `:1052`, `:1100` → 4 bzw. `SICHERUNG_FORMAT`;
`:1074`, `:1119` → `SICHERUNG_FORMAT`). `gespielt()` bekommt ein `fuegeHinzu(s, "4-auf", …)` (dann trägt der
gespielte Stand jedes Feld; `:262` Liste um `"lieder"` ergänzen) – und im selben Zug prüfen, dass `gespieltHoeren2()`
(`sicherung-faelle.js:186`, baut auf `gespielt()`) und `sicherung.test.js:1112` gleich bleiben. Den grep im Plan um
`STAND_FELDER\|format, 3\|"stoff", "geuebt"` erweitern.

### B2 – Die Fälle `GENAU.lieder` liefen ins Leere (Zusage Z6/Z8 ohne Wirkung)

Plan Z. 14264–14266 (`GENAU.lieder` …), Z6/Z8. `boeseStaende()` läuft über die feste Liste
`[...Object.keys(fresh()), "stoff", "geuebt"]` (`test/sicherung-faelle.js:155`), ebenso die Abdeckungsprüfung
`test/sicherung.test.js:218`. `lieder` steht nicht in `fresh()` (F11) → `GENAU.lieder` wird nie benutzt, der Test
bleibt grün, auch wenn `FELD_OK.lieder` alles annimmt. Genau die Falle aus LESSONS 09.12.2026 (C-N2).

Fix: AP 2 ändert beide Schleifen auf `STAND_FELDER` (Dateiliste AP 2: `sicherung-faelle.js:155`,
`sicherung.test.js:218`); Gegenprobe „`FELD_OK.lieder` = `() => true` → rot“ ausdrücklich in Z8.

### B3 – T2 verspricht „zwei hervorgehobene Silben“, die Liste markiert oft nur eine

Plan Z. 14203 (T2: „…achte auf die zwei hervorgehobenen Silben: Zwischen ihnen liegt das Intervall.“), Datenform
Z. 14128 (`text: [davor, markiert, danach]`, Markierung aus der Liste). In der Liste ist bei **Nr. 12** („Gu-ten ⟦A⟧-bend“),
**13** („Sah ein ⟦Knab⟧“), **20** („ta-ta-ta-⟦taa⟧“), **23** („Die Ge-⟦dan⟧-ken“), **27** („Mor-gen ⟦kommt⟧“) nur
**eine** Silbe fett – das Intervall liegt zwischen der Silbe davor und der fetten. Nr. 2, 24, 29 haben gar keine Silben.
Der Satz stimmt also für 8 der 35 Einträge nicht.

Fix (ohne die Liste zu „berichtigen“): T2 umformulieren, z. B. „Sing den Anfang in Gedanken. Die fett gedruckte Stelle
und das Tonpaar zeigen, wo das Intervall liegt.“; dazu ein Test, dass T2 nicht „zwei“ behauptet, bzw. dass bei jedem
Eintrag mit Text die Zahl der markierten Silben nicht als Aussage in einem Text vorkommt.

### B4 – Der Grund für das Weglassen von „Bunt sind schon die Wälder“ trägt nicht

Plan Z. 13937–13940, F5 (Z. 14395–14397), [OFFEN] Z. 14461–14463: „5 Silben, 6 Töne; welche Silbe auf welchem Ton
liegt, geht aus der Liste nicht hervor“. Die Liste markiert aber Silben **und** Töne: „und der ⟦Herbst be⟧-ginnt“ ↔
a' a' g' **⟦h' cis'⟧** d' – zwei fette Silben, zwei fette Töne; h'→cis' = −10 Halbtöne, 7 Stufen (nachgerechnet) = kleine
Septime abwärts, wie die Liste sagt („★ einziges gemeinfreies Beispiel“, Reichardt † 1814 / Salis-Seewis † 1834 → ja).
Der Plan nimmt dagegen Nr. 31 (8 Töne, gezeigt nur „… with the drun-ken“) und Nr. 26 auf – die Maßstäbe sind nicht
gleich. So bleibt ein Platz leer, für den die bindende Quelle ein belegtes Lied hat (Punkt 17: leer nur „ohne passendes
Lied“).

Fix vor AP 1: aufnehmen als Nr. 36 (Platz `10-ab`, Text „und der ⟦Herbst be⟧-ginnt“, Töne a' a' g' h' cis' d', Paar
4–5, Vermerk „nicht der Anfang: dritte Zeile“ – Liste: „Zeile 3“, dafür einen fünften Vermerk `zeile3` hat der Plan
schon) und alle Zahlen nachziehen (36 Einträge, 35 Lieder, 17 Plätze mit Lied, 7 leer = genau die 7 der Liste; „6
offene Lieder“; Z9, Fragen 3/11, §15). Wer beim Weglassen bleibt, muss den Grund richtig nennen (nicht „geht aus der
Liste nicht hervor“) und Nr. 31 nach demselben Maßstab behandeln.

### B5 – Zusagen zum Speicherort: mebis-Fall und vorhandene Doku-Sätze

- Plan Z5 (Z. 14175): Überschrift „Eigene Beispiele verlassen das Gerät nicht von selbst“. Im mebis-Lernpaket schreibt
  `scorm.js` den Stand **von selbst** nach `cmi.suspend_data` (Entprellung `ENTPRELLUNG_MS` 10 s, `scorm.js:21`, `:296`;
  beim Verbergen der Seite `:301–307`) – der Text des Kindes liegt dann ohne eigenes Zutun auf dem mebis-Server.
  Die Zusage ist stärker als der Code (Regel CLAUDE.md „Zusagen nie stärker …“).
- T15 (Z. 14216) „…werden mit deinem Fortschritt gespeichert und kommen mit in die Sicherung.“ hat keine mebis-Fassung,
  obwohl die App dafür ein Vorbild hat (`SICHERN_TEXT` / `SICHERN_TEXT_MEBIS`, `src/sicherung.js:35`,
  `src/views/sichern.js:21`). Frage 9 an Sandra nennt den mebis-Fall, die App aber nicht.
- `README.md:91` und `docs/KONZEPT.md:51` zählen auf, was die Sicherungsdatei enthält („…die eigenen Merksprüche, die
  Einstellungen, den Jahrgang …, keinen Namen und keine Kennung“). Mit `lieder` wird die Aufzählung unvollständig; AP 5
  nennt nur „Satz T20“ und KONZEPT „Abschnitt Hören“, nicht diese beiden Stellen. Leitlinie 10 („keine Daten von
  Kindern“) macht den Punkt wichtiger: Freitext von Kindern landet im mebis-Kurs.

Fix: Z5 neu fassen („…kein Netzweg in den neuen Modulen; die Beispiele stehen im Stand: auf dem Gerät, in einer
Sicherungsdatei, die das Kind selbst speichert, und im mebis-Lernpaket automatisch in mebis“). T15 in zwei Fassungen
(T15 / T15-mebis, Auswahl wie bei `SICHERN_TEXT_MEBIS`) mit Test, der im mebis-Modus die mebis-Fassung verlangt.
AP 5 Dateiliste: `README.md:91` (+ Absatz `:89`), `docs/KONZEPT.md:51` ergänzen („eigene Liedbeispiele“).

### C1 – „Steuerzeichen“ und die 10 000-Zeichen-Rechnung

Plan Z. 14090–14091, 14119–14122. Geprüft werden nur U+0000–U+001F, U+007F. Nicht abgedeckt: C1-Steuerzeichen
U+0080–U+009F (`\p{Cc}`), Richtungs-Steuerzeichen (U+202A–U+202E, U+2066–U+2069) und **einzelne Surrogate**: `length`
zählt sie als 1, `JSON.stringify` schreibt sie als `\udXXX` (6 Zeichen). Ein Stand aus einer Datei mit 72 × 60 einzelnen
Surrogaten wäre `standOk` und ~24·3·(360+3)+288 ≈ 26 400 Zeichen größer – die Zusage „höchstens 10 000 mehr“ hielte
nicht. Fix: in `fuegeHinzu` und `FELD_OK.lieder` `/\p{Cc}/u`, Richtungs-Steuerzeichen und nicht wohlgeformte Strings
(`!s.isWellFormed()` bzw. Regex auf einzelne Surrogate) ablehnen; `GENAU.lieder` um diese Fälle ergänzen.

### C2 – Meldung zu Steuerzeichen sagt mehr als der Code

T12 (Z. 14213): „Nimm nur Buchstaben, Zahlen und Satzzeichen.“ – die Prüfung lässt Emoji, ♪, ♯ usw. zu. Fix: „Dieses
Zeichen geht hier nicht.“ (o. ä.).

### C3 – `render()` ohne Argument und fremde Schleifen über alle Tafeln/Hilfen

`test/views/learn.test.js:61` ruft jede Lerntafel mit `c.render()` (ohne `c`), `:99` `learnCardsHtml(PACKS, clef,
undefined, t)`. Der Plan (Z. 14140) sagt nur `render(c)` / `tafelHtml(state)`. Fix: festschreiben, dass `render`
ohne `c` bzw. ohne `c.state` die leere Tafel liefert (Test). Außerdem in AP 4 als „berührt, bleibt“ nennen:
`test/engine.test.js:3700–3755` (`ALTE_PACKS` = alle außer klang: jeder Abspielknopf aller Hilfen und Tafeln muss über
`parsePlayAttr` gültig sein, kein `data-chords`), `test/glyphen.test.js:68` (helpTable aller Stufen), `kadenz-demo.test.js:702`
(alle Tafeln, kein „Bb“).

### C4 – `test/screens.test.js:117`

AP 5 nennt `:113-116` (Ziel von `pruefung.mjs`). `:117` hält zusätzlich den Kopf „Bildschirmfotos für die Prüfung (Welle
Hören 2)“ fest – ändert der Bau den Kopf mit, wird auch `:117` geändert. In die Liste aufnehmen.

### C5 – Titel sind gegenüber der Liste gekürzt, T19 sagt „Wortlaut der Liste“

Z. 13975, 13979, 13958, 13982, 13990, T19 (Z. 14220). Liste: „Beethoven, 5. Sinfonie (Schicksalsmotiv)“, „Eine kleine
Nachtmusik (Mozart, 1. Satz)“, „Joy to the World („Freue dich, Welt“)“, „Morgen kommt der Weihnachtsmann (= Twinkle,
Twinkle / …)“, „Happy Birthday / Zum Geburtstag viel Glück“; andere Klammern bleiben („Bruder Jakob (Frère Jacques)“,
„Guten Abend, gut' Nacht (Brahms)“). Fix: Regel für Titel festlegen (z. B. Liste wörtlich bis auf „/“-Zusätze) und in
`LIEDANFAENGE.md` je Zeile den Titel der Liste neben dem App-Titel; Z2 vergleicht sonst nur Code mit Doku, nicht mit der
Liste. Hinweis: „(= Twinkle, Twinkle)“ hilft beim Wiedererkennen; ob der deutsche Text „Zum Geburtstag viel Glück“
gemeinfrei ist, belegt die Liste nicht – dann weglassen.

### C6 – Lehre 25.12.2026 (Zähler 2) wird nicht umgesetzt

LESSONS 2026-12-25: „Eine Lehre, die einen Test verlangt, wird im nächsten AP als Test gebaut … der Live-Stand in
`CLAUDE.md` „Stand“ wird positiv gegen den Code geprüft“. AP 5 (Z. 14328) lässt `CLAUDE.md` beim Koordinator und baut
keinen Test (`grep CLAUDE.md test/*.test.js`: nur „noch nicht live“-Prüfung, `texte.test.js:44`). Fix: Test in AP 5
(Cache-Nummer in `CLAUDE.md` „Stand“ = `CACHE`), der vor dem Push grün sein muss – oder ausdrücklich begründen, warum
nicht.

### C7 – Kopfkommentare in `scorm.js` und `sicherung.js`

`src/scorm.js:1–8` („seit Welle 15 E Format 3 … kein neues Feld oben im Spielstand“) und der Kopf von
`src/sicherung.js:17–21` werden mit Format 4 falsch. Plan nennt nur „Kopfkommentar ergänzt“ für `sicherung.js`;
`scorm.js` gehört in die Dateiliste von AP 2 (nur Kommentar).

### C8 – „Wirklich alles löschen?“

`src/views/stats.js:239`: Die Rückfrage beim Zurücksetzen sagt „alles“; eigene Beispiele (wie schon die Merksprüche)
bleiben (F12). Frage 7 an Sandra deckt das ab; Hinweis für die Nachprüfliste, keinen Text ohne Auftrag ändern.

### C9 – Name „Tritonus“ und Vergleichsknopf genauer fassen

Z. 13924–13925, 14010–14011: `intervalLabel(num, quality)` (`music.js:103`) kann „Tritonus“ nicht liefern und braucht
Zahl und Qualität, nicht Halbtöne. Fix: im Plan die Tabelle `halbtoene → (stufen, qualität)` für die 11 übrigen Plätze
nennen und „Tritonus“ als feste Ausnahme; Vergleichsknopf aufwärts `spell(c', 3, 6)` = fis' (übermäßige Quarte), abwärts
`spell(c'', -4, -6)` = fis' (verminderte Quinte) – beides nachgerechnet, `transpose` nimmt negative Stufen.

### C10 – `docs/LIEDANFAENGE.md` darf keine fremden Titel übernehmen

Die Liste nennt weitere Titel mit offenem oder geschütztem Status („Narrhallamarsch“ – Urheber [OFFEN], „Nobody Knows…“,
„Winde wehn“, die Europahymne-Bemerkung bei „Ode an die Freude“, den ganzen Abschnitt „Bekannt, aber nicht gemeinfrei“).
Punkt 17: „nicht gemeinfreie Lieder werden auch nicht als Titel genannt“ (das Repo ist öffentlich). Der Plan zählt sie
richtig nicht mit, sagt aber nicht, dass die Doku sie nicht abschreiben darf. Fix: Satz in AP 1 und ein Test, dass
`LIEDANFAENGE.md` keinen Titel aus diesem Abschnitt der Liste enthält (Liste der Titel im Test aus der Recherche-Datei
abgeleitet, nicht hingeschrieben – oder als Negativliste ohne Nennung im öffentlichen Plan).

### C11 – Leitlinie 10 bei Freitext

Risiko 3 (Z. 14366–14368) nennt das Problem, die Texte T11/T14 helfen dem Kind aber nicht. Vorschlag (Sandra
entscheidet): ein kurzer Satz bei „Eigenes Beispiel“, z. B. „Schreib nur Lieder hinein, keine Namen.“

## Ohne Befund geprüft

- Zeilenangaben im Code (Stand 684f0bf): `sicherung.js:24, :104, :167, :220`; `store.js:59-64, :776-780`;
  `engine.js:396, :670-701, :893, :947, :1370-1385`; `views/learn.js:74, :77-82, :122-147`; `audio.js:12`, `TONE_VOL`
  0,22; `hoeren-hilfen.js:17-20, :28-36, :71, :73`; `hoeren.js:167, :253`; `hoeren-demo.js:202-209, :258-269`;
  `hoeren-kern.js:17-21`; `css/style.css:1071 ff.`; Tests `hoeren-demo.test.js:44-49`, `learn.test.js:53, :115`,
  `hoeren-hilfen.test.js:24, :214`, `hoeren.test.js:844, :863`, `klang-hilfen.test.js:456`, `klang-demo.test.js:546`,
  `klang.test.js:765`, `sw.test.js:248, :253-260`, `scorm.test.js:129` – stimmen.
- `sw.js`/`mebis-paket.js`: `./src/lieder.js` nach `./src/klasse.js` (alphabetisch) und `./src/packs/hoeren-lieder.js`
  nach `hoeren.js` verletzen weder `sw.test.js:236/248-249` noch `klang*.test.js`; `mebis-paket.test.js:36` verlangt
  dieselbe Reihenfolge in beiden Listen – der Plan setzt die Zeile in beiden im selben AP.
- CSS-Ort „vor Hören 2: Vorführung“ (= direkt nach „Kadenz“) verträgt sich mit `kadenz-demo.test.js:606`,
  `klang-demo.test.js:514`, `klang-hilfen.test.js:433`, `klang-kern.test.js:552`, `hoeren.test.js:844`,
  `css.test.js:254`.
- Feldform `lieder` (fehlt bei der Voreinstellung, Lesefunktion `eigeneOf`, Schreibfunktionen `fuegeHinzu`/`entferne`
  mit Parameter `state` für C-N2, `reset` bedingt gespreizt, `fromSaved` übernimmt per `Object.assign`) passt zu
  „vorhandene Tests bleiben unverändert“ – bis auf B1/B2.
- `esc` aus `sprueche.js:140` maskiert auch `"` (nötig für `aria-label` mit Kindertext).
- Wortliste über T1–T20 und alle 34 Titel/Textstellen: 0 Treffer (auch `(?<!noten)held`, „fail“ etc.).
- Kein Lied aus „Bekannt, aber nicht gemeinfrei“ im Plan genannt; „du“ in Kindertexten, „Sie“ in README-Satz.
- Jedes AP sonst für sich grün denkbar (AP 1/3 ohne Verdrahtung, AP 4 nennt die drei Tafel-/Hilfen-Tests).

---

## Nachprüfung (Commit dd2e777, 26.12.2026)

Geprüft nur `git show dd2e777` (docs/PLAN.md, +203/−87) gegen B1–B5 und C1–C11, jede neue Zeilenangabe am Code, Nr. 36
gegen die Liste; dazu Suche nach neuen Problemen. Keine Datei im Repo geändert.

**Urteil Nachprüfung: A0 B1 C3**

### Erledigt

- **B1** erledigt: `sicherung.test.js:74, :901, :987, :1052, :1100` (Format), `:1074, :1119` (`datei.format`),
  `:1053, :1101` (`STAND_FELDER` wörtlich), `:912`, `:261`/`:262` (`gespielt()` bekommt ein Beispiel), `:218`,
  `scorm.test.js:129`, `sicherung-faelle.js:155` – alle am Code nachgelesen; „zwölf Zeilen in sicherung.test.js“
  nachgezählt (74, 901, 912, 987, 1052, 1053, 1074, 1100, 1101, 1119, 218, 262 = 12). Die übrigen Nutzer von
  `gespielt()` (`scorm.test.js:358, :371, :429, :754, :797`, `sicherung.test.js:228, :242, :254`) vergleichen nur
  Rundläufe bzw. Formate – ein Beispiel in `gespielt()` macht sie nicht rot.
- **B2** erledigt (beide Schleifen über `STAND_FELDER`, Gegenprobe `FELD_OK.lieder = () => true` in Z8).
- **B3** erledigt (T2 neu, Test in Z3).
- **B4** erledigt. Nr. 36 gegen die Liste (Z. 164) gelesen: Titel „Bunt sind schon die Wälder“, Text „und der
  ⟦Herbst be⟧-ginnt“, Töne a' a' g' h' cis' d', fett h'–cis', „Zeile 3“, `oldid` 265580824 – alles gleich. Paar 4–5
  mit `music.js`: −10 Halbtöne, 7 Stufen → Platz 10-ab. Zahlen nachgerechnet: 36 Einträge auf 17 Plätzen, 35 Lieder,
  7 leere Plätze = genau die 7 der Liste; 35 + 6 + 4 + 11 = 56. Vermerk `zeile3` gibt es schon; Nr. 36 berührt die
  Hilfen 5/7 nicht.
- **B5** im Kern erledigt (Z5 neu gefasst, T15/T15-mebis, `README.md:89/:91`, `KONZEPT.md:51`, Risiko 3, Frage 9) –
  aber siehe neues **B-N1**.
- **C1–C11** erledigt bzw. mit begründeter Abweichung (C10: Erlaubt-Liste statt Verbotsliste – richtig, eine
  Verbotsliste nennte geschützte Titel im öffentlichen Repo; C11: „nichts über dich oder andere“ statt „keine Namen“ –
  nachvollziehbar). Zeilen `sicherung.js:1-5, :17-21`, `scorm.js:1-8, :296`, `views/stats.js:239`,
  `views/sichern.js:21, :153`, `screens.test.js:117` stimmen. C9: Tabelle Halbtöne → Stufen/Qualität stimmt mit
  `semitonesFor` (1 k2 … 12 r8), Tritonus-Knöpfe wie nachgerechnet. C5: Titelregel geprüft – nur die drei Zusätze
  (Nr. 3, 27, 35) fallen weg, Nr. 20 und 24 tragen wieder den Wortlaut der Liste.
- Wortliste über die neuen Texte (T2 neu, T11a, T12, T15, T15-mebis): 0 Treffer.

### Neu

**B-N1 – T15 im mebis-Modus ohne Speichern sagt „auf diesem Gerät gespeichert“, gespeichert wird aber nichts.**
Plan Abschnitt 6 (Verdrahtung, neu): `opts.mebis` = „dieselbe Bedingung, mit der `views/sichern.js:153` (`speichert`)
`SICHERN_TEXT_MEBIS` wählt“; fehlt sie, steht T15 („…auf diesem Gerät gespeichert“). Diese Bedingung ist
`mebisSpeichert()` (`views/sichern.js:24`: `!!mebis && !!mebis.sitzung && schreibbar(status)`). Im mebis-Lernpaket mit
Status „fehler“, „unlesbar“, „neuer“ oder „ohne-api“ ist sie falsch → die Tafel zeigt T15. Im mebis-Modus schreibt der
Stand aber nie in `localStorage` (`app.js:42-45`, `store.useStorage(sitzung.storage)`; README:158 „`localStorage`
bleibt dort unberührt“), und mebis wird nicht beschrieben (`scorm.js`: „geschrieben wird nur bei ok und leer“). T15
wäre dann eine falsche Zusage. `sichern.js:152-155` blendet in genau diesem Fall den Satz aus. Fix: drei Fälle –
kein mebis-Modus → T15; mebis-Modus und `schreibbar` → T15-mebis; mebis-Modus und nicht schreibbar → kein T15 (wie
`sichern.js`, die mebis-Leiste sagt dort schon „diesmal wird nichts gespeichert“). Z5-Test über alle sechs `STATUS`
plus „kein mebis“ (eine Fassung oder keine, nie T15 im mebis-Modus).

**C-N1 – Zeilenangaben in `learn.js` um eins verschoben.** Neu im Plan: Kontext `{ state: ctx.state }` „`learn.js:100`,
`:155`, `:253`“. Am Code: `:101` (`legendHtml`), `:156` (`remountSpruch` → `mountCards`), `:253` (stimmt).

**C-N2 – Längster Titel der Tafel ist jetzt ein anderer.** Abschnitt 5 (nicht geändert) nennt für die Messung
„Kuckuck, Kuckuck, ruft's aus dem Wald“ (37 Zeichen) als längsten Titel der Tafel; nach C5 sind „Beethoven, 5. Sinfonie
(Schicksalsmotiv)“ und „Eine kleine Nachtmusik (Mozart, 1. Satz)“ (je 40) länger. Fix: `ueberlauf.mjs`/`pruefung.mjs`
nehmen den längsten Titel aus `LIEDER` (Regel CLAUDE.md: aus den Listen im Code ableiten), Abschnitt 5 entsprechend.

**C-N3 – Test „CLAUDE.md „Stand“ gegen `CACHE` und `PACKS`“ genauer fassen.** „Kurzname“ festlegen (`p.short ?? p.title`
– `noten`, `intervalle`, `tonleitern` haben kein `short`). Und: Der Koordinator trägt in AP 5, also vor dem Push, eine
Zeile mit Cache -30 in „Stand“ ein; sie darf weder „live“ behaupten noch die von `texte.test.js:45-56` verbotenen
Wendungen nutzen – im Plan den Wortlaut der Zeile vorgeben (z. B. „Welle „Liedanfänge“ auf Zweig `welle-liedanfaenge`,
Cache `notenheld-v0.2.0-30`; Push: …“) und dass die erste Zeile „zuletzt Welle „Hören 2“ (Cache -29)“ bis zum Push
wahr bleibt.
