# Liedanfänge als Merkhilfe – Quellen

Quellen-Doku zu `src/lieder.js` (Welle Liedanfänge, AP 1; PLAN, Abschnitte 2 und 6). Eine Zeile je Eintrag von
`ALLE_LIEDER` (bis AP 4 hieß die Liste `LIEDER`; seit AP 4 zeigt die App `LIEDER` = `ALLE_LIEDER` ohne die zwei
zurückgestellten Einträge, Abschnitt Zurückgestellt). `test/lieder.test.js` liest diese Datei und vergleicht jede Zeile mit dem Code (id, Platz, Titel, Text bzw.
Stelle, Töne, Paar, Vermerk, Permalink); jeder Titel in den Tabellen steht in einer festen Erlaubt-Liste des Tests.

## Quelle und Regeln

- **Quelle:** Recherche-Liste vom 10.12.2026 (Zweig `urlaub`, `URLAUB/unterlagen/2026-12-10_Liedanfaenge-Intervalle.md`).
  Die Töne stammen dort aus dem LilyPond- bzw. ABC-Quelltext der Notenbeispiele in Wikipedia und Wikibooks, gelesen über
  die Wiki-API; alle Quellen abgerufen am 10.12.2026. Die Permalinks (`oldid`) zeigen genau die gelesene Fassung.
- **Benutzt werden nur Lieder aus den Liedzeilen der Abschnitte 1 bis 12 der Liste, mit genau den Tönen der Liste.**
  Nichts ist aus dem Gedächtnis ergänzt oder berichtigt. Was in der Liste offen oder in sich nicht stimmig ist, bleibt
  weg (Abschnitt Nicht aufgenommen).
- **Gemeinfrei ist die Melodie** (laut Liste: EU, 70 Jahre nach dem Tod; Volkslieder ohne bekannten Urheber, wenn vor
  1955 veröffentlicht). Die Angaben stammen aus der Recherche, nicht aus einer Rechtsprüfung [OFFEN Sandra]. Der
  Notensatz der Wiki-Grafiken wird nicht übernommen: Die App zeigt das Tonpaar als Text und spielt die Töne selbst.
- **Rhythmus:** Die Liste belegt nur Tonhöhen. Die App spielt jeden Ton gleich lang und behauptet keinen Rhythmus.
- **Schreibweise:** Töne in Helmholtz-Schreibweise wie in der Liste (c' = eingestrichenes c; b = B, h = H). Fett = in
  der Liste fett markierte Stelle. Paar = die zwei Töne des Intervalls, gezählt ab 1.
- **Titel der App:** Wortlaut der Liste; weggelassen sind nur Zusätze, die ein zweites Lied oder einen zweiten Text
  nennen, dessen Status die Liste nicht eigens belegt (bei Nr. 3, 27 und 35).
- Die App nennt keine Quelle und keine fremde Adresse; die Permalinks stehen nur hier.

## Die 36 Einträge (17 Plätze, 35 Lieder)

| Nr. | id | Platz | Titel (App) | Titel (Liste) | Text bzw. Stelle (Liste) | Töne (Liste) | Paar | Vermerk | Permalink | Gemeinfrei laut Liste (Melodie / Text) |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | kommt-ein-vogel | 1-auf | Kommt ein Vogel geflogen | Kommt ein Vogel geflogen | „**Kommt ein** Vo-gel“ | a' – b' – c'' | 1–2 | – | https://de.wikipedia.org/w/index.php?oldid=270785137 | Volkslied, Melodie vor 1824 bekannt / Volkslied → ja |
| 2 | fuer-elise | 1-ab | Für Elise (Beethoven) | Für Elise (Beethoven) | Wechselnote am Anfang | e'' – dis'' – e'' – dis'' | 1–2 | – | https://en.wikipedia.org/w/index.php?oldid=1381296828 | Beethoven († 1827) → ja / kein Text |
| 3 | joy-to-the-world | 1-ab | Joy to the World | Joy to the World („Freue dich, Welt“) | „**Joy to** the world“ | d'' – cis'' – h' – a' | 1–2 | – | https://en.wikipedia.org/w/index.php?oldid=1390482003 | Melodie nach Händel, bearb. Lowell Mason (1792–1872) / Text Isaac Watts (1674–1748) → ja |
| 4 | summ-1-ab | 1-ab | Summ, summ, summ | Summ, summ, summ | „Summ **summ summ**!“ | d'' – c'' – h' | 2–3 | das zweite Intervall im Lied | https://de.wikipedia.org/w/index.php?oldid=270163297 | Volksweise aus Böhmen (um 1825) / Hoffmann v. Fallersleben (1798–1874) → ja |
| 5 | alle-meine-entchen | 2-auf | Alle meine Entchen | Alle meine Entchen | „**Al-le** mei-ne“ | c' – d' – e' – f' – g' | 1–2 | – | https://de.wikipedia.org/w/index.php?oldid=271445921 | Volkslied, Urheber unbekannt → ja |
| 6 | bruder-jakob | 2-auf | Bruder Jakob (Frère Jacques) | Bruder Jakob (Frère Jacques) | „**Bru-der** Ja-kob“ | d' – e' – fis' – d' | 1–2 | – | https://de.wikipedia.org/w/index.php?oldid=267454112 | trad. → ja |
| 7 | fuchs-du-hast | 2-auf | Fuchs, du hast die Gans gestohlen | Fuchs, du hast die Gans gestohlen | „**Fuchs, du** hast“ | d' – e' – fis' – g' | 1–2 | – | https://de.wikipedia.org/w/index.php?oldid=246341239 | Volksweise / Ernst Anschütz (1780–1861) → ja |
| 8 | summ-2-ab | 2-ab | Summ, summ, summ | Summ, summ, summ | „**Summ summ** summ“ | d'' – c'' – h' | 1–2 | – | https://de.wikipedia.org/w/index.php?oldid=270163297 | ja (siehe oben) |
| 9 | schlaf-kindlein | 2-ab | Schlaf, Kindlein, schlaf | Schlaf, Kindlein, schlaf | „**Schlaf, Kind**-lein“ | a' – g' – g' – f' | 1–2 | – | https://de.wikipedia.org/w/index.php?oldid=253778190 | Melodie J. F. Reichardt (1752–1814) / Volkslied → ja |
| 10 | alle-jahre-wieder | 2-ab | Alle Jahre wieder | Alle Jahre wieder | „Al-**le Jah**-re“ | a' – h' – a' – g' | 2–3 | das zweite Intervall im Lied | https://de.wikipedia.org/w/index.php?oldid=269928115 | ja |
| 11 | vogelhochzeit | 3-auf | Die Vogelhochzeit | Die Vogelhochzeit | „**Ein Vo**-gel woll-te“ | h' – d'' – h' – d'' | 1–2 | – | https://de.wikipedia.org/w/index.php?oldid=260731563 | Volkslied (Melodie Schlesien, 1. Hälfte 19. Jh.) → ja |
| 12 | guten-abend | 3-auf | Guten Abend, gut' Nacht (Brahms) | Guten Abend, gut' Nacht (Brahms) | „Gu-ten **A**-bend“ | g' – g' – b' | 2–3 | nach gleichen Tönen | https://de.wikipedia.org/w/index.php?oldid=271362636 | Brahms (1833–1897) / Str. 1 aus *Des Knaben Wunderhorn* (1808), Str. 2 Georg Scherer (1824–1909) → ja |
| 13 | heidenroeslein | 3-auf | Heidenröslein | Heidenröslein | „Sah ein **Knab**“ | fis' – fis' – a' | 2–3 | nach gleichen Tönen | https://de.wikipedia.org/w/index.php?oldid=268254302 | Heinrich Werner (1800–1833) / Goethe († 1832) → ja |
| 14 | kuckuck-kuckuck | 3-ab | Kuckuck, Kuckuck, ruft's aus dem Wald | Kuckuck, Kuckuck, ruft's aus dem Wald | „**Ku-ckuck**“ | d'' – h' – d'' – h' | 1–2 | – | https://de.wikipedia.org/w/index.php?oldid=270233513 | Melodie Volkslied (seit 1817) / Hoffmann v. F. († 1874) → ja |
| 15 | haenschen-klein | 3-ab | Hänschen klein | Hänschen klein | „**Häns-chen** klein“ | c'' – a' – a' – b' – g' | 1–2 | – | https://de.wikipedia.org/w/index.php?oldid=271769524 | Melodie: Volksweise (Beleg 1784) / Franz Wiedemann (1821–1882) → ja |
| 16 | kuckuck-und-esel | 3-ab | Der Kuckuck und der Esel | Der Kuckuck und der Esel | „**Der Ku**-ckuck“ | c'' – a' – c'' – a' | 1–2 | – | https://de.wikipedia.org/w/index.php?oldid=262888666 | C. F. Zelter (1758–1832) / Hoffmann v. F. → ja |
| 17 | alle-voegel | 4-auf | Alle Vögel sind schon da | Alle Vögel sind schon da | „**Al-le** Vö-gel“ | d' – fis' – a' – d'' | 1–2 | – | https://de.wikipedia.org/w/index.php?oldid=268278777 | Melodie: Volksweise 18. Jh. / Hoffmann v. F. → ja |
| 18 | when-the-saints | 4-auf | When the Saints Go Marching In | When the Saints Go Marching In | „Oh **when** the saints“ | c' – e' – f' – g' | 1–2 | – | https://de.wikipedia.org/w/index.php?oldid=268342019 | trad. Spiritual → ja |
| 19 | kumbaya | 4-auf | Kumbaya | Kumbaya | „**Kum-ba**-ya“ | d' – fis' – a' | 1–2 | – | https://de.wikibooks.org/w/index.php?oldid=1080747 | trad. → ja |
| 20 | beethoven-5 | 4-ab | Beethoven, 5. Sinfonie (Schicksalsmotiv) | Beethoven, 5. Sinfonie (Schicksalsmotiv) | „ta-ta-ta-**taa**“ | g' – g' – g' – es' | 3–4 | nach gleichen Tönen | https://en.wikipedia.org/w/index.php?oldid=1383986536 | Beethoven († 1827) → ja |
| 21 | o-tannenbaum | 5-auf | O Tannenbaum | O Tannenbaum | „**O Tan**-nen-baum“ | d' – g' – g' – g' | 1–2 | – | https://de.wikipedia.org/w/index.php?oldid=272527769 | Volksweise / Zarnack, Anschütz († 1861) → ja |
| 22 | laterne | 5-auf | Ich geh' mit meiner Laterne | Ich geh' mit meiner Laterne | „**Ich geh'** mit“ | d' – g' – g' | 1–2 | – | https://de.wikipedia.org/w/index.php?oldid=272324152 | trad., belegt 1818, Druck 1913 (Jöde) → ja |
| 23 | gedanken-frei | 5-auf | Die Gedanken sind frei | Die Gedanken sind frei | „Die Ge-**dan**-ken“ | g' – g' – c'' | 2–3 | nach gleichen Tönen | https://de.wikipedia.org/w/index.php?oldid=272175430 | Melodie 1810–1820 / Volkslied, Fassung Hoffmann v. F. → ja |
| 24 | kleine-nachtmusik | 5-ab | Eine kleine Nachtmusik (Mozart, 1. Satz) | Eine kleine Nachtmusik (Mozart, 1. Satz) | Hauptthema | g'' – d'' – g'' – d'' | 1–2 | – | https://en.wikipedia.org/w/index.php?oldid=1389220771 | Mozart († 1791) → ja |
| 25 | morgen-kinder | 5-ab | Morgen, Kinder, wird's was geben | Morgen, Kinder, wird's was geben | „**Mor-gen**, Kin-der“ | g' – d' – e' – d' | 1–2 | – | https://de.wikipedia.org/w/index.php?oldid=272246378 | Melodie C. G. Hering (1766–1853, Vertonung 1809) bzw. 2. Melodie / Text in Splittegarbs Fassung, Druck ab 1809 → ja (Lebensdaten Splittegarb nicht gesondert geprüft) |
| 26 | maerzen-bauer | 6-ab | Im Märzen der Bauer | Im Märzen der Bauer | „der Bau-er **die Röß**-lein“ | f' – b' – b' – d'' – c'' – c'' – es'' – a' | 7–8 | nicht der Anfang: mitten in der ersten Zeile | https://de.wikipedia.org/w/index.php?oldid=263686163 | Volkslied aus Mähren (Druck 1905, Pommer † 1918; Melodie belegt 1908) → ja |
| 27 | weihnachtsmann | 7-auf | Morgen kommt der Weihnachtsmann | Morgen kommt der Weihnachtsmann (= Twinkle, Twinkle / *Ah! vous dirai-je, maman*) | „Mor-gen **kommt**“ | d' – d' – a' – a' | 2–3 | nach gleichen Tönen | https://de.wikipedia.org/w/index.php?oldid=269623464 | frz. Volkslied 18. Jh. / Hoffmann v. F. → ja |
| 28 | schaefchen | 7-auf | Wer hat die schönsten Schäfchen | Wer hat die schönsten Schäfchen | „**Wer hat** die“ | f' – c'' – c'' – b' | 1–2 | – | https://de.wikipedia.org/w/index.php?oldid=269264378 | J. F. Reichardt († 1814) / Hoffmann v. F. → ja |
| 29 | zarathustra | 7-auf | Also sprach Zarathustra (R. Strauss) | Also sprach Zarathustra (R. Strauss) | Trompeten-Motiv | c' – g' – c'' | 1–2 | – | https://en.wikipedia.org/w/index.php?oldid=1387506698 | Richard Strauss (1864–1949) → ja, seit 1.1.2020 |
| 30 | veermaster | 7-ab | Hamborger Veermaster | Hamborger Veermaster | „**Ick heff** mol“ | g' – c' – e' – e' | 1–2 | – | https://de.wikipedia.org/w/index.php?oldid=260006032 | trad. Shanty (Druck 1932, anonym) → ja |
| 31 | drunken-sailor | 7-ab | Drunken Sailor | Drunken Sailor | „… with the **drun-ken**“ | a' – a' – a' – a' – a' – a' – a' – d' | 7–8 | nach gleichen Tönen | https://de.wikipedia.org/w/index.php?oldid=260438552 | trad. Shanty → ja |
| 32 | go-down-moses | 8-auf | Go Down Moses | Go Down Moses | „**When Is**-rael“ | h – g' – g' – fis' | 1–2 | – | https://de.wikipedia.org/w/index.php?oldid=264429107 | trad. Spiritual → ja |
| 33 | koenigskinder | 9-auf | Es waren zwei Königskinder | Es waren zwei Königskinder | „**Es wa**-ren“ | c' – a' – a' – a' | 1–2 | – | https://de.wikipedia.org/w/index.php?oldid=269783694 | Volksballade → ja |
| 34 | my-bonnie | 9-auf | My Bonnie Is Over the Ocean | My Bonnie Is Over the Ocean | „**My Bon**-nie“ | d' – h' – a' – g' | 1–2 | – | https://en.wikipedia.org/w/index.php?oldid=1390394540 | schottisches Volkslied → ja |
| 36 | bunt-waelder | 10-ab | Bunt sind schon die Wälder | Bunt sind schon die Wälder | „und der **Herbst be**-ginnt“ | a' – a' – g' – h' – cis' – d' | 4–5 | nicht der Anfang: dritte Zeile | https://de.wikipedia.org/w/index.php?oldid=265580824 | J. F. Reichardt (1752–1814) / Salis-Seewis (1762–1834) → ja |
| 35 | happy-birthday | 12-auf | Happy Birthday | Happy Birthday / Zum Geburtstag viel Glück | „Hap-**py birth**-day dear …“ | d' – d' – d'' – h' – g' | 2–3 | nicht der Anfang: dritte Zeile | https://en.wikipedia.org/w/index.php?oldid=1390385198 | Mildred Hill (1859–1916), Patty Hill (1868–1946). Laut Artikel „public domain in the US and the EU“ → ja |

Hinweise zur Tabelle:
- Die Zeilen folgen der Reihenfolge von `LIEDER` (Platz, dann Liste); die Nummern sind die des PLANS (Abschnitt 2),
  deshalb steht Nr. 36 vor Nr. 35.
- Nr. 31: Die Liste schreibt die Töne als `a' (6×) – a' – d'`, also sieben a' und dann d'.
- Nr. 29: Die Liste schreibt hinter Trompeten-Motiv noch die Zahl 2001 in Klammern; die App nennt nur Trompeten-Motiv.
- Nr. 35: Die Liste stellt der Textstelle die Angabe 3. Zeile voran.
- Spalte Gemeinfrei: wörtlich aus der Liste. Bei Nr. 8 verweist siehe oben auf die Zeile von Nr. 4; bei Nr. 10 steht in
  der Liste nur ja, die Angaben zu Melodie und Text (Friedrich Silcher, Wilhelm Hey) stehen dort in der Zeile unter
  große Sekunde aufwärts. Nr. 10 hat in der Liste als Quelle wie oben, gemeint ist derselbe Permalink.
- Nr. 26, 35 und 36 sind keine Liedanfänge (die Liste sagt es selbst). Sie stehen mit Vermerk da, weil es für ihren
  Platz sonst kein Lied gäbe. Bei Nr. 36 hat die Textstelle 5 Silben und die Tonfolge 6 Töne: Belegt ist das Paar
  (Silben und Töne in der Liste markiert), nicht, wie sich die übrigen Silben auf die Töne verteilen [OFFEN].
- Gezählt aus den Tönen mit `music.js` (Test): Halbtöne und Richtung des Paars ergeben bei allen 36 Einträgen den Platz.

## Reserve (belegt, nicht auf der Tafel)

Je Platz stehen höchstens drei Lieder auf der Tafel, in der Reihenfolge der Liste. Diese Lieder der Liste kommen danach.

| Platz | Titel (Liste) | Töne (Liste) | Permalink |
|---|---|---|---|
| 2-auf | Stille Nacht | a' – h' – a' – fis' | https://de.wikipedia.org/w/index.php?oldid=272864761 |
| 2-auf | Lied der Deutschen (Nationalhymne) | es' – f' – g' – f' | https://de.wikipedia.org/w/index.php?oldid=270086679 |
| 3-auf | Macht hoch die Tür | h' – d'' – c'' – h' | https://de.wikipedia.org/w/index.php?oldid=270515756 |
| 3-auf | Greensleeves | a' – c'' – d'' – e'' | https://de.wikibooks.org/w/index.php?oldid=1060629 |
| 3-ab | Auf einem Baum ein Kuckuck | d'' – h' – g' | https://de.wikipedia.org/w/index.php?oldid=268921352 |
| 3-ab | Tochter Zion | d'' – h' – c'' – d'' | https://de.wikipedia.org/w/index.php?oldid=272441195 |
| 3-ab | Ihr Kinderlein, kommet | a' – a' – fis' | https://de.wikipedia.org/w/index.php?oldid=272334847 |
| 4-auf | Wenn ich ein Vöglein wär | g' – g' – g' – h' | https://de.wikipedia.org/w/index.php?oldid=247987153 |
| 4-auf | For He's a Jolly Good Fellow | f' – a' – a' | https://en.wikipedia.org/w/index.php?oldid=1388673432 |
| 5-auf | Ein Männlein steht im Walde | a – d' – e' – fis' | https://de.wikibooks.org/w/index.php?oldid=1014806 |
| 5-auf | Brüderchen, komm tanz mit mir | d' – g' – g' – g' | https://de.wikipedia.org/w/index.php?oldid=257223217 |

Das sind 11 Lieder. Außerdem führt die Liste Nr. 10 (Alle Jahre wieder) ein zweites Mal, als Anfang unter große Sekunde
aufwärts (a' – h'); auf der Tafel steht das Lied unter 2-ab.

## Nicht aufgenommen

| Platz | Titel (Liste; Ode an die Freude gekürzt, siehe Grund) | Permalink | Grund |
|---|---|---|---|
| 1-auf | Schneeflöckchen, Weißröckchen | https://de.wikipedia.org/w/index.php?oldid=272771410 | Gemeinfreiheit der Melodie laut Liste nicht belegt [OFFEN] |
| 2-auf | Ode an die Freude | https://de.wikipedia.org/w/index.php?oldid=272841956 | Eintrag in sich nicht stimmig: unter große Sekunde aufwärts geführt, die Töne der Liste ergeben an der markierten Stelle 1 Halbton [OFFEN]; nicht aus dem Gedächtnis berichtigt. Der Titel der Liste hat einen Zusatz, der hier wegbleibt |
| 2-ab | Leise rieselt der Schnee | https://de.wikipedia.org/w/index.php?oldid=271323815 | Herkunft der Melodie laut Liste unsicher [OFFEN] |
| 3-ab | Kling, Glöckchen | https://de.wikipedia.org/w/index.php?oldid=245904513 | Lebensdaten des Komponisten der Melodie laut Liste [OFFEN] |
| 4-ab | Swing Low, Sweet Chariot | https://de.wikibooks.org/w/index.php?oldid=1082556 | Liste: bedingt [OFFEN], keine saubere Notenquelle |
| 5-ab | Herbei, o ihr Gläub'gen (Adeste fideles) | https://en.wikipedia.org/w/index.php?oldid=1382094139 | Gemeinfreiheit laut Liste nur für die Melodie belegt, nicht für den Text, dessen Anfang die Liste nennt |
| 5-auf | Das Wandern ist des Müllers Lust | https://de.wikipedia.org/w/index.php?oldid=260890779 | Zeile Weitere geprüfte Beispiele: nur zwei Töne, keine markierte Textstelle |
| 5-auf | Ein Jäger aus Kurpfalz | https://de.wikipedia.org/w/index.php?oldid=272734397 | Zeile Weitere geprüfte Beispiele: nur zwei Töne, keine markierte Textstelle |
| 5-auf | Es tönen die Lieder | https://de.wikipedia.org/w/index.php?oldid=264877700 | Zeile Weitere geprüfte Beispiele: nur zwei Töne, keine markierte Textstelle |
| 5-auf | Auld Lang Syne | https://en.wikipedia.org/w/index.php?oldid=1390581101 | Zeile Weitere geprüfte Beispiele: nur zwei Töne, keine markierte Textstelle |

Rechnung: 35 aufgenommen + 11 Reserve + 6 offen + 4 aus der Zeile Weitere geprüfte Beispiele = 56 Lieder der Liste.

## Zurückgestellt, bis Sandra entscheidet

Vorsichtige Variante (AP 4, 30.12.2026): Für zwei Einträge ist die Gemeinfreiheit nur recherchiert; Sandra entscheidet
nach ihrer Rückkehr (Frage auf `URLAUB/FRAGEN.md`, Zweig `urlaub`). Ihre Zeilen bleiben oben in der Tabelle und in
`ALLE_LIEDER`; die App zeigt und spielt sie nicht (`ZURUECKGESTELLT` in `src/lieder.js`):

- Nr. 29, `zarathustra`, Platz 7-auf (dort bleiben 2 Lieder)
- Nr. 35, `happy-birthday`, Platz 12-auf (der Platz ist in der App leer, dort nur eigene Beispiele)

Die App zeigt damit 34 Einträge (33 Lieder) auf 16 Plätzen; 8 Plätze sind leer (die 7 unten und 12-auf). Zurück zum
Plan: `ZURUECKGESTELLT` leeren.

## Plätze ohne Lied

6-auf (Tritonus aufwärts), 8-ab (kleine Sexte abwärts), 9-ab (große Sexte abwärts), 10-auf (kleine Septime aufwärts),
11-auf und 11-ab (große Septime), 12-ab (Oktave abwärts): Die Liste nennt dort kein gemeinfreies Lied mit belegten
Noten [OFFEN]. Auf der Tafel stehen dort nur die eigenen Beispiele der Schülerinnen und Schüler.

## [OFFEN]

- Gemeinfreiheit ist nicht rechtlich geprüft (Angaben aus der Recherche, laut Artikel) [OFFEN Sandra].
- Rhythmus aller Liedanfänge (die Liste belegt ihn nicht).
- Die 6 offenen Lieder und die 7 leeren Plätze (siehe oben).
