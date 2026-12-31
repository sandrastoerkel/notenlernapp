# Notenheld – Nachprüf-Liste für Sandra (nach dem Urlaub)

Regeln für jeden Eintrag: Ja/Nein-Frage mit eigenem Startzustand; nennt Welle, Commit, Urteil (wer) und wo es zu sehen ist. Sagt Sandra „nein“, wird der Punkt geändert.

## Hörproben (Opus-Urteil, bitte selbst hören)

(noch keine)

## Geräteproben (Opus: Browsertest in iPhone- und iPad-Fenstergrößen statt echtem Gerät)

(noch keine)

## Neue Texte in der App

**Welle 15 G, Zweig `welle-15g` ce18ffd, noch nicht live.** Von Fable aus drei Perspektiven geprüft, live-fähig (A0 B0). Ist der Text für dich in Ordnung? (ja/nein je Zeile)
- **Startzustand: App offen, Startseite.** Unten steht ein sechster Reiter „Sichern“ nach „Statistik“; die Ansicht hat die Oberzeile „Sichern“ und die Überschrift „Fortschritt sichern“. Passt der Name?
- **Startzustand: Seite „Für Lehrkräfte“, Karte „In mebis als Lernpaket“.** Nach „Notenheld gibt keine Bewertung an mebis.“ steht: „mebis zeigt trotzdem eine Bewertungsspalte mit 0 – bitte verbergen Sie sie in den Bewertungen.“ Passt der Satz? (Fable C1: „mit 0“ ist vermutlich zu bestimmt, Vorschlag „(leer oder mit 0)“ – klärt der Kollegentest)
- **Startzustand: Notenwerte Stufe 7, Aufgabe mit punktierter Achtel.** Nach der Antwort steht nur „… ¾ Schlag“, ohne „Zwei Achtel füllen einen Schlag.“, und die Runde läuft ohne „Nächste Aufgabe“ weiter. In Ordnung?

**Welle 16 AP 1, Zweig `welle-16` 4d9521f, noch nicht live** (Texte aus PLAN „Texte – Entwurf“, Fable-Prüfung AP 1 A0 B1 C5, B1 behoben). Ist der Text für dich in Ordnung? (ja/nein je Zeile)
- **Startzustand: frischer Spielstand, Intervalle Stufe 3 öffnen, Liste „Dafür brauchst du“.** Dort steht „Ganz- und Halbtonschritte (Tonschritte 3)“. Passt das?
- **Startzustand: frischer Spielstand, Intervalle Stufe 3 starten, Tonschritte 3 nie gespielt.** Über den Knöpfen steht „Tipp: „Ganz- und Halbtonschritte“ hast du in der App noch nicht geübt.“ Passt der Satz? (Breite bei 320 px wird in AP 3 gemessen)
- **Startzustand: Intervalle Stufe 3, Runde mit oft falschem zweiten Schritt beendet.** Es steht „Der zweite Schritt (Ganz- und Halbtonschritte) hat oft nicht geklappt. Das übst du in Tonschritte, Stufe 3.“ Passt der Satz?
- **Startzustand: Tonschritte Stufe 2, schwache Runde beendet.** Der Knopf heißt „Tonschritte 2 mit Hilfen üben“. Passt der Name?


## Prüfungen, die Opus statt Fable gemacht hat (Fable prüft nach)

- Welle „Hören 2“ Korrektur-AP 6c (22.12.2026, `welle-hoeren2` 329aa1e): Opus A0 B0 C5, Bericht `berichte/2026-12-22_Pruefung_Opus_WelleHoeren2_AP6c.md` – Fable im Limit bis 25.12., 20:00 KL. (Frühere Ersatzprüfungen stehen bei ihrer Welle.)

## Andere Entscheidungen ohne Sandra

- **Welle 15 G (Fable, 10.12.2026).** **Startzustand: Statistik geöffnet.** „Fortschritt zurücksetzen“, die Jahrgangszeile und „Für Lehrkräfte“ bleiben in der Statistik, nur die Sicherung zieht in „Sichern“. Ist das für dich in Ordnung? (Grund: Zurücksetzen neben „Sicherung speichern“ wäre ein Fehltipp mit Folgen)
- **Welle 16 Plan (Fable + Opus, 12.12.2026, Zweig `welle-16` 1a17741, PLAN „Welle 16“).** **Startzustand: App mit einem alten Spielstand, in dem Tonleitern Stufe 1–3 gespielt sind.** Nach dem Update stehen diese drei Stufen im neuen Paket „Ganz- und Halbtonschritte“ (Kurzname „Tonschritte“) vor „Intervalle“, und „Tonleitern“ hat 10 Stufen (alt 4–13). Ist das für dich in Ordnung? (noch nicht gebaut; die Texte kommen mit dem Bau auf diese Liste)
- **Welle 16 Plan (12.12.2026).** **Startzustand: Lehrkraft hatte einen Link mit eigenem „Tonleitern bis Stufe n“ bestätigt.** Nach dem Update fragt die App den Jahrgang noch einmal nach, weil sich die Nummern der Tonleitern-Stufen verschoben haben. In Ordnung?
- **Welle 16 AP 1 (Opus-Bau, 12.12.2026, `welle-16` 5aac0a1; Fable: vertretbar, C3).** **Startzustand: Repo, Ordner `test/packs/`.** Die Tests der alten Tonleitern-Stufen 1–3 bleiben in `tonleitern.test.js` (laufen über „Tonschritte + Tonleitern“ mit alter Zählung), `schritte.test.js` prüft Paketform, Texte, Kanten und Tafeln. In Ordnung?
- **Welle 16 AP 1 (Opus-Bau, 12.12.2026).** **Startzustand: Tonschritte Stufe 1, Hinweis lesen.** Im Hinweis steht „Halbton e–f“ (ohne Oktavstriche, wie bisher in Tonleitern 1), der Plan schrieb „e'–f'“. Der Code blieb so. In Ordnung?
- **Welle 16 AP 1 (gemessen, 12.12.2026).** **Startzustand: Seite „Für Lehrkräfte“, Link mit allen Einstellungen.** Der längste Lehrkraft-Link hat jetzt 159 Zeichen, der QR-Code Version 9 (vorher 148 / 8). In Ordnung?
- **Welle 16 AP 2 (Opus-Bau, 12.12.2026, `welle-16` c1e95ed/9a7419b; Fable geprüft).** **Startzustand: alter Spielstand mit beschädigtem Eintrag (z. B. in `rep`) unter einer alten und einer neuen Stufen-ID.** Bei der Umstellung gewinnt der gültige Eintrag; sind beide ungültig, der umbenannte. In Ordnung?
- **Welle 16 AP 2 (Opus-Bau, 12.12.2026, c1e95ed).** **Startzustand: Sicherungsdatei im Format 2 ohne Marker `schritte-neu`.** Die App behandelt sie als „keine Sicherung“; Dateien im Format 1 laden weiter, die alte App (ce18ffd) meldet eine neue Datei als „neuer“. In Ordnung?
- **Welle 16 AP 2 (Opus-Bau, 12.12.2026, ad1a43f).** **Startzustand: Repo, `test/packs/noten.test.js`.** Der wacklige Test zieht seine Aufgaben jetzt mit festem Zufall (Startwert 16) statt mit `Math.random`; Grenze und Erwartungen unverändert. In Ordnung?
- **Welle 16 AP 3 (Opus-Bau, 13.12.2026, `welle-16` 2b7b94d).** **Startzustand: Repo, `docs/screens/pruefung.mjs`, Probe-Stand „faellig“.** Weil „Tonschritte“ jetzt vor „Intervalle“ steht, ist im Probe-Stand Intervalle 4 einen Tag früher fällig, damit das Bild der Runde wieder Intervalle 4 zeigt. In Ordnung?
- **Welle 16 AP 3 (gemessen, 13.12.2026).** **Startzustand: 320 × 640, Startkarte Tonleitern 7 (früher 10).** Der erste Knopf liegt bei 641 px, unter der Grenze 580 (wie schon vor Welle 16). Bleibt das vorerst so?

- **Welle 16 live (Fable-Prüfung C1, 13.12.2026, `main` cd64699).** **Startzustand: Intervalle 4 gespielt, in Schritt 2 oft nicht geklappt.** Die Empfehlung lautet jetzt „Das übst du in Tonschritte, Stufe 3.“ mit Knopf „Tonschritte 3 öffnen“ (vorher „Mit Hilfen übst du das in Stufe 3.“; Tonschritte 3 hat keine Hilfen). Reicht das ohne zusätzlichen Knopf „Stufe 3 mit Hilfen üben“?
- **Welle 16 live (Fable-Prüfung C3, 13.12.2026, `main` cd64699).** **Startzustand: Lehrkraft-Link aus der Zeit vor Welle 16 mit eigenem `dran=tonleitern:n`.** Er wird mit den neuen Nummern gelesen und öffnet eher mehr als gemeint (nie weniger). In Ordnung, weil vor dem Kollegentest keine Links verteilt sind?
- **Welle 16 live (Fable-Prüfung, alle Entwurfstexte, 13.12.2026, `main` cd64699).** **Startzustand: App live, Paket „Ganz- und Halbtonschritte“.** Alle Texte aus PLAN Welle 16 „Texte – Entwurf“ gingen nach Fable-Urteil (drei Perspektiven gut) live. Passen sie?
- **Vor Welle 16 (Fable-Hinweis C5, 13.12.2026).** **Startzustand: Paket Intervalle, Stufe 10.** Der Titel „Fehler finden“ enthält ein Wort der Wortliste. Soll er umbenannt werden?

**Antworten Sandra (Chat, 13.12.2026) zu den vier Welle-16-Punkten oben:** Ja zu allen vier – Empfehlung nach Intervalle 4 reicht ohne zusätzlichen Hilfen-Knopf; alte Lehrkraft-Links in Ordnung; Entwurfstexte Welle 16 passen; Titel „Fehler finden“ (Intervalle 10) bleibt – die Wortliste gilt nicht mehr („mach dir wegen verbotener Wörter keine Gedanken“), daher keine Umbenennung.

## Entscheidungen Welle 15 E (Plan, Fable, 13.12.2026, Zweig `welle-15e` e28e49b, noch nicht gebaut)
- **Startzustand: Seite „Für Lehrkräfte“, Jahrgang gewählt.** Der Stoff-Vorschlag kommt als Teil desselben Lehrkraft-Links (`…&stoff=intervalle:a,…`); ohne Jahrgang gibt es keinen Vorschlag (F1, F2). In Ordnung?
- **Startzustand: Schülerin hat eigene Auswahl in „Wiederholen nach Stoff“, öffnet einen Link mit anderem Vorschlag.** Beim Übernehmen ersetzt der Vorschlag ihre Häkchen (der Dialog sagt es vorher); mit einem Knopf holt sie den Vorschlag jederzeit zurück (F4). In Ordnung?
- **Startzustand: Vorschlag enthält eine noch gesperrte Stufe.** Sie bleibt gesperrt und gemerkt, bis sie offen ist (F5). In Ordnung?
- **Startzustand: Vorschlag der Lehrkraft vorhanden.** Der Knopf „Vorschlag für Jahrgang n“ steht dann nicht da; an vorgeschlagenen Stufen steht die Marke „Vorschlag“ (F6, F8). In Ordnung?
- Alle weiteren Entscheidungen F3, F7, F9–F11: PLAN Welle 15 E, Abschnitt 8. Passen sie?

## Welle 15 E AP 1 (Zweig `welle-15e` 37b852c, 13.12.2026, nicht live)
- **Startzustand: Lehrkraft-Vorschlag mit zwei oder mehr Ratestufen (`schritte-3`, `dreiklang-2`, `hoeren-2`, `hoeren-10`), Runde „Wiederholen nach Stoff“.** Alle vorgeschlagenen Stufen kommen innerhalb von ⌈n/2⌉ Runden dran statt ⌈n/3⌉ (Ratestufen-Regel aus Welle 15 C: je Runde nur zwei Stufen; Opus-Bau, Fable bestätigt). In Ordnung?
- **Startzustand: gespeicherter Vorschlag besteht nur aus Stufen, die es nicht mehr gibt, Schülerin hat eigene Häkchen.** Beim Übernehmen bleiben ihre Häkchen stehen (nichts wird angehakt, nichts gelöscht; Opus-Bau, Fable geprüft). In Ordnung?

## Welle 15 E AP 2 (Zweig `welle-15e` 8e847cd, 14.12.2026, nicht live; Opus-Bau, Fable A0 B2 C7)
- **Startzustand: Seite „Für Lehrkräfte“, Jahrgang gewählt, Karte „Vorschlag zum Wiederholen“ aufgeklappt.** Texte T1–T9 (Wortlaut PLAN Welle 15 E §5 und „Umgesetzt AP 2“: Überschrift „Vorschlag zum Wiederholen“, Erklärsätze, „Kein Vorschlag“ / „n Stufen im Vorschlag“, „Vorschlag leeren“, „alle“, „Stufe n · Titel“). Sind die Texte für dich in Ordnung?
- **Startzustand: Seite „Für Lehrkräfte“, Jahrgang gewählt, Vorschlag mit einigen Stufen, dann „Vorschlag leeren“.** Der Fokus springt auf das erste „Noten lesen: alle“. In Ordnung?
- **Startzustand: Seite „Für Lehrkräfte“, bei 320 px alle Pakete aufgeklappt.** Die Karte wird sehr lang; anfangs sind alle Pakete zugeklappt. In Ordnung?
- **Startzustand: Seite „Für Lehrkräfte“, Vorschlag mit 4 ganzen Paketen.** Bei manchen Kombinationen gibt es noch einen QR-Code (bis 213 Zeichen), ab 5 Paketen keinen mehr (gemessen; der Plan schrieb „ab 4“). In Ordnung?


## Welle 15 E AP 3 (Zweig `welle-15e` 0f48583, 14.12.2026, nicht live; Opus-Bau, Fable A0 B1 C8 → A0 B0)
- **Startzustand: Lehrkraft-Link mit Vorschlag geöffnet, Schülerin hat schon eine eigene Auswahl.** Der Dialog nennt nach dem vorhandenen Satz den Zusatz K6 (Vorschlag ersetzt die Häkchen bzw. entfällt). Bei 320 px passt der Dialog ohne Rollen (Opus und Fable im Bild). Ist der Dialog so in Ordnung?
- **Startzustand: Vorschlag übernommen, in „Wiederholen nach Stoff“ ein Häkchen entfernt.** Die Karte zeigt „Deine Lehrkraft schlägt n Stufen vor. Angehakt ist gerade eine andere Auswahl.“ (K2), bei gesperrten Stufen dazu K3, und den Knopf „Vorschlag deiner Lehrkraft zurückholen“; bei 320 px vier Zeilen Text. Ist das so in Ordnung?
- **Startzustand: Vorschlag übernommen, dann „Zurücksetzen“ (nichts angehakt).** K2 sagt trotzdem „Angehakt ist gerade eine andere Auswahl.“ (Fable C1). In Ordnung?
- **Startzustand: Vorschlag vorhanden, eine vorgeschlagene Stufe noch gesperrt.** Die Marke „Vorschlag“ steht nur an offenen vorgeschlagenen Stufen; K3 nennt die Zahl der gesperrten (Fable C4). In Ordnung?
- **Startzustand: Lehrkraft-Link mit Vorschlag, eine ID im Vorschlag gibt es nicht mehr.** Startseite zählt roh, die Karte zählt bereinigt (Entscheidung C3 aus AP 1; über die App nicht erreichbar). In Ordnung?

## Welle 15 E AP 4 (Zweig `welle-15e` 85cd496, 14.12.2026, nicht live; Opus-Bau, Fable A0 B1 C8 → A0 B0)
- **Startzustand: Lehrkraft-Link mit Vorschlag und längstem Jahrgangstext, Schülerin hat eine eigene Auswahl, Fenster 320 × 640.** Der Dialog ist mit allen längsten Texten 688 px hoch, man muss rollen; mit einem üblichen Link (8 Stufen) 476 px, „Übernehmen“ ohne Rollen sichtbar (gemessen in Chromium, WebKit, Firefox). In Ordnung?
- **Startzustand: Seite „Für Lehrkräfte“ in WebKit (Safari-Motor) bei 320, 375 oder 390 px Breite.** Die Seite ist 414 px breit und lässt sich seitlich schieben; Ursache sind die Auswahlfelder in „Was ist dran?“ – schon live seit cd64699, nicht durch Welle 15 E. Auf einem echten iPhone ungeprüft [OFFEN]. Soll das als eigenes kleines CSS-Paket behoben werden?

## Welle 15 E gesamt – live (`main` 1d9a3c3, Cache -26, 14.12.2026; Fable-Gesamtprüfung A0 B0 C7)
- **Startzustand: Gerät hat die App vor dem Update (Cache -25) geöffnet, Lehrkraft-Link mit `&stoff=` wird geöffnet.** Das Gerät zeigt womöglich zuerst „Dieser Link funktioniert hier nicht.“, auch mit Netz, bis „Neu laden“ getippt ist (Fable C1, aus dem Code abgeleitet, nicht nachgestellt; README sagt es den Lehrkräften). Reicht der Hinweis im README?
- **Startzustand: Lehrkraft-Link mit Vorschlag, Schülerin hat eine eigene Auswahl, Fenster 320 × 568.** Schon beim üblichen Wochenwechsel rollt der Dialog (570 px Inhalt in 528 px), „Nicht übernehmen“ erst nach Rollen sichtbar; vor 15 E passte der längste Fall (Fable C2). Sollen die Knöpfe unten festgehalten werden?
- **Startzustand: Vorschlag übernommen, eine vorgeschlagene Stufe noch gesperrt.** K3 beginnt mit „Eine davon …“ – nach K1/K2 ohne klaren Bezug (Fable C3; Vorschlag: „Eine vorgeschlagene Stufe ist bei dir noch nicht offen. …“). Soll der Satz so geändert werden?
- **Startzustand: Vorschlag übernommen und nicht verändert, neuer Lehrkraft-Link mit anderem Vorschlag.** Der Dialog sagt „Deine bisherige Auswahl dort wird ersetzt.“, obwohl die Auswahl nur der alte Vorschlag war (Fable C7). Soll der Satz nur bei abweichender eigener Auswahl stehen?
- **Startzustand: Welle 15 E live, Texte T1–T9 (Seite „Für Lehrkräfte“) und K1, K2, K4, K5, K6 (Karte und Dialog der Schülerin).** Fable hält alle für gut (K3 siehe oben); live als Entwurf. Sind die Texte so in Ordnung?

## Welle 15 H CSS-Paket (Zweig `welle-15h-css` 10054b4, 15.12.2026, nicht live; Opus-Bau, Prüfung Opus ersatzweise A0 B0 C5 – **Fable prüft nach**)
- **Startzustand: Seite „Für Lehrkräfte“ auf einem echten iPhone (Safari), Hochformat.** Lässt sich die Seite noch seitlich schieben? (In Playwright-WebKit bei 320–414 px behoben, `contain: paint` an den Auswahlfeldern; lange Beschriftungen werden im Feld abgeschnitten.) Ist das so in Ordnung?
- **Startzustand: Lehrkraft-Link mit Vorschlag, Schülerin hat eine eigene Auswahl, Fenster 320 × 568.** Die Knöpfe „Übernehmen“ und „Nicht übernehmen“ stehen jetzt fest unten im Dialog, der Text rollt darunter; es gibt keinen Strich oder Schatten als Hinweis auf mehr Text (Prüfer-C1). Ist das für Kinder verständlich?
- **Startzustand: Datei „Sicherung laden“ gewählt, Fenster 320 × 568.** Der Dialog „Sicherung laden?“ hat dieselbe feste Knopfzeile (nur von Hand mit langen Texten geprüft). In Ordnung?

## Welle Kadenz – Plan (Zweig `welle-kadenz` 5b08dd1, 15.12.2026, noch nicht gebaut; Plan und Planprüfung Opus ersatzweise – **Fable prüft nach**)
- **Startzustand: frische App, Startseite.** Steht „Kadenz und Akkordsymbole“ als eigenes Paket zwischen „Dreiklänge“ und „Hören“ richtig? (F1/F2)
- **Startzustand: Lehrkraft-Link mit Jahrgang 7 und 7 Vorzeichen übernommen, Kadenz 1 geöffnet.** Sollen bei 7 Vorzeichen auch Symbole wie Eism, Gis, Desm und Fes vorkommen? (F4/F17)
- **Startzustand: Lerntafel „Haupt- und Nebenstufen als Akkordsymbol“.** Ist es richtig, dass die VII. Stufe dort kein Symbol hat? (F5)
- **Startzustand: Kadenz 7, erste Aufgabe, Handy.** Ist die Kadenz-Zeile (Taktstriche, keine Taktangabe, Lücke mit „?“) gut lesbar? (F8)
- **Startzustand: Kadenz 7, Ton an, eine Aufgabe beantwortet.** Klingt die Kadenz nacheinander im richtigen Tempo? (F9)
- **Startzustand: Kadenz 3, erste Aufgabe.** Reicht es, nur nach der Terz zu fragen? (F10)
- **Startzustand: Dreiklänge 13 mit Hilfen.** Passt die Leitton-Hilfe als zweite Hilfe zum Aufklappen? (F12)
- **Startzustand: Reiter „Tonhöhen“, Tafel „Vorzeichen ♯ und ♭“, und Tafel „So liest du ein Akkordsymbol“.** Passt der Satz „B für H“ an beiden Stellen? (F13)
- **Startzustand: Liste PLAN Welle Kadenz, Abschnitt 10.** Sind die Entwurfstexte so in Ordnung?
- **Startzustand: Seite „Für Lehrkräfte“, Karte „Tonarten“.** Darf die Beschriftung „Tonarten bei Stufendreiklängen und Dominantseptakkord“ bleiben, obwohl die Auswahl jetzt auch die Kadenz-Stufen steuert (ein zweiter Satz darunter nennt sie)?
- **Startzustand: Dreiklänge 13, Aufgabe mit G7, Hilfen aufgeklappt.** Darf die vorhandene Zeile „G7 = Dominantseptakkord auf G (G – H – D – F)“ bei G7-Aufgaben Schritt 1 verraten?
- **Startzustand: Kadenz 8, erste Aufgabe.** Ist es richtig, dass die Knöpfe die gesuchte Stufe und zwei zufällige andere Stufen der Tonart zeigen (nicht I, IV und V), sodass man die Tonleiter der Tonart braucht?

## Welle Kadenz – AP 1 (Zweig `welle-kadenz` f9b787e, 15.12.2026; Prüfung Opus ersatzweise A0 B1 C3 – **Fable prüft nach**)
- **Startzustand: Zweig `welle-kadenz` f9b787e, `src/chord.js`.** Ist die Kadenz-Zeile mit festen Säulen (`KADENZ_X` 180/236/292/348, Breite 394, gemessen: kleinster Abstand Kopf ↔ Taktstrich 16,42) als Grundlage für Stufe 7/8 in Ordnung? (sichtbar erst ab AP 5)
- **Startzustand: Zweig `welle-kadenz` f9b787e, `src/engine.js`.** Sind 1 Sekunde Abstand und 0,9 Sekunden Dauer je Akkord als Startwerte für die Kadenz nach der Antwort in Ordnung (Hörprobe nach dem Bau von Stufe 7)?

## Welle Kadenz – AP 2 (Zweig `welle-kadenz` 9f003d7, 16.12.2026; Prüfung Opus ersatzweise A0 B1 C2 – **Fable prüft nach**)
- **Startzustand: Zweig `welle-kadenz` 9f003d7, `src/packs/kadenz-kern.js`.** Sind die Formfragen ohne Sandra in Ordnung: `kadenzVon` liefert `{ chords, syms }`, Knöpfe als Liste, `KADENZ_STUFEN` = [1, 4, 5, 1] zusätzlich exportiert, feste Reihenfolge der Vorräte, `vorrat`/`statOf` nur mit Zahlen 1–8? (nichts sichtbar; Bericht `berichte/2026-12-16_Lauf_WelleKadenz_AP2.md`)
- **Startzustand: Zweig `welle-kadenz` 9f003d7, `test/packs/kadenz-kern.test.js`.** Reicht die Ersatzprüfung durch Opus (18 Gegenproben, 15 rot, 2 gleichwertig, 1 Lücke behoben) für AP 2, bis Fable nachgeprüft hat?

## Welle Kadenz – AP 3 (Zweig `welle-kadenz` 8d9a616, 16.12.2026; Prüfung Opus ersatzweise A0 B1 C5 – **Fable prüft nach**)
- **Startzustand: Dreiklänge 13, beliebige Aufgabe, Hilfen aufgeklappt.** Ist die zugeklappte zweite Hilfe „Noch ein Weg: der Leitton“ mit deinem Satz und dem Zusatz „Schreib ihn mit dem nächsten Notennamen.“ so in Ordnung? (Prüfer fragt, ob „nächsthöheren“ eindeutiger wäre)
- **Startzustand: Dreiklänge 13, Hilfe „Noch ein Weg: der Leitton“ aufgeklappt, dann „Nächste Aufgabe“.** Ist es in Ordnung, dass sich die Leitton-Hilfe bei jeder neuen Aufgabe wieder zuklappt?
- **Startzustand: Lernen, Reiter „Tonhöhen“, Tafel „Vorzeichen ♯ und ♭“ (Violin- oder Bassschlüssel).** Passt der Satz unter der Liste der 21 Namen: „In manchen Liederbüchern steht B für H: Im englischen Sprachraum heißt unser H „B“, und unser B heißt dort „B flat“. Notenheld benutzt die deutschen Namen.“?
- **Startzustand: Zweig `welle-kadenz` 8d9a616, `css/style.css`.** Ist der Klassenname `dk-hilfe-leitton` statt `dk-leitton` (Plan) in Ordnung? (nichts sichtbar; nötig wegen `test/css.test.js:251`)
- **Startzustand: Dreiklänge 13 bei 320 px in Chromium und WebKit.** Lässt sich die Leitton-Hilfe auf- und zuklappen, ohne dass die Vorführung endet oder die Runde weiterschaltet? ([OFFEN]: im Duet-Kanal am 16.12. keine Test-Browser; nur im Code geprüft)


## Welle Kadenz – AP 4 (Zweig `welle-kadenz` 81248a6, 16.12.2026; Prüfung Opus ersatzweise A0 B0 C4 – **Fable prüft nach**)
- **Startzustand: Lernen, Reiter „Kadenz“ (sichtbar ab AP 6), Tafel „Haupt- und Nebenstufen als Akkordsymbol“, Tonarten bis 7 Vorzeichen.** Sind zwei Tabellen „Hauptstufen I · IV · V“ und „Nebenstufen II · III · VI“ in Ordnung (ohne Messung gewählt; eine gemeinsame Tabelle ginge, wenn sie bei 320 px passt)?
- **Startzustand: Kadenz 5 mit Hilfen, Vorführung „So findest du das Symbol einer Stufe“.** Ist es in Ordnung, dass der Dreiklang manchmal eine Oktave unter dem eingekreisten Ton der Tonleiter steht? (Prüfung C1; Vorschlag: Akkord in der Lage des Tonleitertons)
- **Startzustand: Kadenz 3 mit Hilfen, Hilfen aufgeklappt.** Passt der Hilfetext mit „Die Starttaste („Start“, kurz „S“) zählt nicht.“, obwohl die Hilfe-Klaviatur vor der Antwort keine Starttaste zeigt? (Prüfung C2; Entwurf: „Der Grundton ist die Starttaste, er zählt nicht mit.“)
- **Startzustand: Liste PLAN Welle Kadenz „Umgesetzt AP 4“, neue Texte.** Sind die Texte der Vorführungen 1/3/5/7 und die drei Einleitungen der Lerntafeln so in Ordnung? (Entwurf, ohne Sandra geschrieben)
- **Startzustand: Kadenz 7 mit Hilfen, Vorführung „So findest du den fehlenden Akkord“.** Ist es richtig, dass am Ende der fehlende Akkord klingt (in der Lerntafel „Die einfache Kadenz“ am Ende die Tonika)?
- **Startzustand: Zweig `welle-kadenz` 81248a6.** Reicht die Ersatzprüfung durch Opus (18 Gegenproben, 18 rot) für AP 4, bis Fable nachgeprüft hat?

## Welle Kadenz – AP 5 (Zweig `welle-kadenz` 4f08796, 16.12.2026; Prüfung Opus ersatzweise A0 B3 C5 → B nachgearbeitet – **Fable prüft nach**)
- **Startzustand: Kadenz 1 bis 8 (sichtbar ab AP 6), Startkarte, Fragen, Rückmeldungen.** Sind alle Texte des Pakets so in Ordnung (Entwurf ohne Sandra, Liste in PLAN Welle Kadenz „Umgesetzt AP 5“)?
- **Startzustand: Kadenz 1, Startkarte und Rückmeldung nach falscher Antwort.** Ist „Tonname“ statt „Buchstabe“ (Plan) richtig, weil Fis, Es und B keine einzelnen Buchstaben sind?
- **Startzustand: Kadenz 5 oder 6, Rückmeldung nach falscher Antwort.** Passt der Satz „… ist G, eine Hauptstufe, also ein Dur-Dreiklang: G = G – H – D.“ (bei Nebenstufen „… also ein Moll-Dreiklang: …“)? (Prüfung C4, vorher zwei Doppelpunkte)
- **Startzustand: Kadenz 6, Startkarte.** Ist der Hinweis „wie Stufe 5“ in Ordnung, obwohl er alle sechs C-Dur-Symbole nennt und damit die C-Dur-Aufgaben dieser Stufe ohne Hilfen verrät (12 von 108 bei 4 Vorzeichen)? (Prüfung C2)
- **Startzustand: Kadenz 6, Aufgabe nach der I. Stufe.** Ist es in Ordnung, dass die I. Stufe am Namen der Tonart abzulesen ist (etwa 1 von 6 Aufgaben)? (Prüfung C3, plangetreu)
- **Startzustand: Kadenz 5 mit Hilfen, Vorführung „So findest du das Symbol einer Stufe“, 7 Vorzeichen.** Ist es in Ordnung, dass der Dreiklang in 26 von 180 Aufgaben (über 2 bis 7 Vorzeichen 105 von 720) noch eine Oktave unter dem eingekreisten Ton steht, weil er sonst an das Symbol stößt? (AP-4-Prüfung C1, in AP 5 teilweise behoben)
- **Startzustand: Kadenz 7 oder 8.** Ist es in Ordnung, dass die Antwort immer ein Dur-Akkord ist und damit nur auf den Dur-Plätzen der sechs Knöpfe stehen kann (den Grundton muss man trotzdem in der Tonleiter finden)?
- **Startzustand: Zweig `welle-kadenz` 4f08796.** Reicht die Ersatzprüfung durch Opus (29 Gegenproben: 22 rot, 6 grün → nach Nacharbeit 6/6 rot, 1 gleichwertig) für AP 5, bis Fable nachgeprüft hat?

## Welle Kadenz – AP 6 (Zweig `welle-kadenz` bab86cd, 17.12.2026; Prüfung Opus ersatzweise A0 B0 C4 – **Fable prüft nach**)
- **Startzustand: Für Lehrkräfte, Karte zur Auswahl der Tonarten.** Passt der neue zweite Satz unter der Auswahl „Ebenso für alle Stufen von „Kadenz und Akkordsymbole“.“? (Entwurf ohne Sandra)
- **Startzustand: Für Lehrkräfte, Auswahl der Tonarten.** Soll die Beschriftung „Tonarten bei Stufendreiklängen und Dominantseptakkord“ um „und Kadenz“ ergänzt werden? (Prüfung C1; nicht geändert, weil Tests den ersten Satz prüfen)
- **Startzustand: Gerät mit einem Klassen-Link für Jahrgang 7 mit eigener Auswahl, angenommen vor dem Update.** Ist es in Ordnung, dass nach dem Update Kadenz 1–8 als Voreinstellung unter „Jetzt dran“ stehen? (Prüfung C4, Entscheidung F14)
- **Startzustand: Für Lehrkräfte, Jahrgang 7, „Vorschlag für Jahrgang 7“.** Ist es in Ordnung, dass der Vorschlag jetzt auch Kadenz 2 und Kadenz 6 nennt, obwohl sie in Jahrgang 7 neu sind? (Prüfung C4, wie Dreiklänge 10 und 12)
- **Startzustand: Jahrgang 7, Lehrkraft-Link mit Voreinstellung.** Ist es in Ordnung, dass Vorschläge zum Wiederholen jetzt höchstens zwei weit entfernte Pakete in einem QR-Code fassen (vorher drei; Link 159 → 168 Zeichen)?
- **Startzustand: Zweig `welle-kadenz` bab86cd.** Reicht die Ersatzprüfung durch Opus (Gegenproben 12/12 und 4/4 rot) für AP 6, bis Fable nachgeprüft hat?

## Welle Kadenz – AP 7a (Zweig `welle-kadenz` b49b71d, 17.12.2026; Prüfung Opus ersatzweise A0 B3 C5 – **Fable prüft nach**)
- **Startzustand: Zweig `welle-kadenz` b49b71d.** Reicht die Ersatzprüfung durch Opus (Gegenproben Bau 29/29, Prüfer 4/10 → nach Nacharbeit 10/10 rot) für AP 7a, bis Fable nachgeprüft hat?
- **Startzustand: Startseite bei 320 × 640, Kadenz-Stufen 1–8.** Soll der erste Knopf jeder Kadenz-Startkarte im ersten Bildschirm liegen (neu von `ueberlauf.mjs` verlangt, wie bei Dreiklänge; noch nicht gemessen)?


## Welle Kadenz – AP 7b Läufe und Bilder (Zweig `welle-kadenz` ef63721, 18.12.2026; Prüfung Fable A0 B2 C7)
- **Startzustand: Zweig `welle-kadenz` ef63721, iPhone hochkant, Kadenz Stufe 7 bei 7 Vorzeichen (Ces-Dur).** Ist die Kadenz-Zeile mit etwa 8 px hohen Notenköpfen gut lesbar? (Opus und Fable: klein, aber lesbar, Bild 320 px)
- **Startzustand: Zweig `welle-kadenz` ef63721, iPhone hochkant, Kadenz Stufe 7, Frage offen.** Ist das „?“ über der Lücke (etwa 6 px hoch) für ein Kind gut zu sehen?
- **Startzustand: Zweig `welle-kadenz` ef63721, Kadenz Stufe 1 in Ces-Dur, Hilfe-Klaviatur offen.** Soll die Taste von ces' weiter „H“ heißen (die Klaviatur benennt Tasten, nicht Töne; so seit Welle 13)?
- **Startzustand: README auf GitHub nach dem Live-Gang der Welle.** Ist es in Ordnung, dass nur die Bilder `lernen-*` und `start-*` neu gerendert sind und die übrigen acht alt bleiben?

## Welle Kadenz – Korrektur-AP (Zweig `welle-kadenz` c5cff71, 19.12.2026; Prüfung Fable A0 B0 C5)
- **Startzustand: Zweig `welle-kadenz` c5cff71, iPhone hochkant in Safari, Kadenz Stufe 8 in Ces-Dur, nach der Antwort.** Steht „I – IV – V – I“ in Titel und Rückmeldung auf einer Zeile? (Chromium und WebKit bei 320 px: ja, Bilder des Laufs; iPhone nicht geprüft)
- **Startzustand: Zweig `welle-kadenz` c5cff71, iPhone mit VoiceOver, Kadenz Stufe 7, Titel vorlesen lassen.** Liest VoiceOver die Formel ohne Zusatzlaut (unsichtbarer Wortverbinder U+2060 nach jedem Strich)?
- **Startzustand: Zweig `welle-kadenz` c5cff71, 320 px, Kadenz Stufe 7, Hilfen offen.** Ist es in Ordnung, dass die zweite Zeile der Namen mit „–“ beginnt („Tonika – Subdominante / – Dominante – Tonika“)? (Fable C1 schlägt den Strich ans Zeilenende vor; nächstes Arbeitspaket)

## Welle Kadenz – live (`main` 94c6d11, Cache -28, 19.12.2026; Fable gesamt A0 B1 C9 → B1 behoben, Nachprüfung A0 B0 C3)
- **Startzustand: live-App, 320 px, Kadenz Stufe 7, Hilfen offen.** Steht der Strich jetzt am Zeilenende („Tonika – Subdominante – / Dominante – Tonika“) statt am Anfang der zweiten Zeile? (Chromium, WebKit, Firefox bei 320 px: ja, Messung des Laufs; iPhone nicht geprüft)
- **Startzustand: live-App, iPhone hochkant, Kadenz Stufe 5 mit Hilfen.** Bleiben „I.“ und „Stufe“ in Hilfe und Frage auf einer Zeile? (Chromium und WebKit bei 320 px: ja; iPhone nicht geprüft)
- **Startzustand: live-App, 320 px, Dreiklänge-Vorführung mit „V. Stufe“.** Ist es in Ordnung, dass im Paket „Dreiklänge“ „‹römisch›. Stufe“ weiter umbrechen darf (Fable C3, nicht geändert, nicht gemessen)?
- **Startzustand: README auf GitHub.** Ist der Satz für Lehrkräfte zu alten Geräten (Link mit Vorschlag oder mit `dran=kadenz:n` erst nach „Neu laden“) verständlich? (Entwurf, Fable C1)

## Welle Hören 2 – Plan (Zweig `welle-hoeren2` e794081, 19.12.2026; Plan Fable, Planprüfung Opus A0 B3 C4, Nachprüfung A0 B1 C3) – Startzustände gelten nach dem Bau (AP 6b); vor dem Vorlegen gegen Code und Tests prüfen
- **Startzustand: frische App, Startseite.** „Steht „Hören 2“ als eigenes Paket nach „Hören“ richtig, und passt der Name?“ (F1/F2/F3, PLAN Hören 2 §14)
- **Startzustand: Hören 2, Stufe 2, Ton an, erste Aufgabe.** „Sind die Intervalle im Zusammenklang (Sekunde bis Quinte, beide Töne zugleich) so richtig gestellt?“ (F4/F5, PLAN Hören 2 §14)
- **Startzustand: Hören 2, Stufe 5, Ton an, erste Aufgabe mit Hilfen.** „Reicht für die Auflösung des Dominantseptakkords die Frage „aufwärts oder abwärts → Leitton oder Septime“ – auch wenn der zweite Schritt aus dem ersten über die Regel folgt und nur das Hören der Richtung eine echte Wahl ist?“ (F6, PLAN Hören 2 §14)
- **Startzustand: Lehrkraft-Link `#klasse=7` übernommen, Hören 2, Stufe 6, eine Aufgabe beantwortet.** „Ist die Zeile nach der Antwort (Dominantseptakkord in Grundstellung, Tonika darüber, zwei Ringe) so richtig – auch ohne Aussage zu den anderen zwei Stimmen?“ (F8/F10, PLAN Hören 2 §14)
- **Startzustand: Reiter „Hören 2“ in „Lernen“, Tafel „So löst sich der Dominantseptakkord auf“.** „Passt es, dass die verminderte Quinte dort erklärt, aber in keiner Stufe gefragt wird?“ (F7, PLAN Hören 2 §14)
- **Startzustand: Hören 2, Stufe 8, Ton an, erste Aufgabe.** „Sind die vier Folgen (I – IV – V – I, I – V – IV – I, I – IV – IV – I, I – V – V – I) die richtige Auswahl?“ (F9, PLAN Hören 2 §14)
- **Startzustand: Lehrkraft-Link `#klasse=7` übernommen, Hören 2, Stufe 8, Aufgabe in A-Dur beantwortet.** „Darf die Tonika dort mit zwei Hilfslinien unter der Zeile stehen (a – cis' – e')?“ (F10, PLAN Hören 2 §14)
- **Startzustand: Liste der Texte im PLAN, Abschnitt 10.** „Ist es richtig, dass kein Text beschreibt, wie ein Intervall oder Akkord wirkt?“ (F11, PLAN Hören 2 §14)
- **Startzustand: Hören 2, Stufe 7, Ton an, Kopfhörer, erste Aufgabe.** „Klingen die Akkorde im richtigen Tempo und in angenehmer Lautstärke?“ (F12, PLAN Hören 2 §14)
- **Startzustand: Seite „Für Lehrkräfte“, Jahrgang 6 gewählt.** „Soll „Hören 2“ in Jahrgang 6 bis Stufe 4 dran sein und ab Jahrgang 7 ganz?“ (F14, PLAN Hören 2 §14)
- **Startzustand: Seite „Für Lehrkräfte“, Karte „Was ist dran?“.** „Ist der dritte Satz unter den Tonarten („Ebenso für die Stufen 5 bis 8 von „Hören 2“.“) so in Ordnung?“ (F16, PLAN Hören 2 §14)
- **Startzustand: Liste im PLAN.** „Sind die Entwurfstexte T1 bis T56 so in Ordnung?“ (Texte aus Abschnitt 10, PLAN Hören 2 §14)

## Welle „Hören 2“ AP 1 (Zweig `welle-hoeren2` aec8d12, 19.12.2026, nicht live; Opus-Bau, Fable A0 B0 C4)
- Entscheidung ohne Sandra: `hearChanged` weicht vom Plan-Wortlaut ab (nur die Klänge vergleichen, wenn ein Schritt `hearChords` hat), damit Stufen 5–8 beim Schrittwechsel nicht neu klingen. Startzustand: keiner (Engine, noch kein Paket). Frage: Ist es in Ordnung, dass ein Klang nur dann neu abgespielt wird, wenn sich die Klänge zwischen den Schritten wirklich ändern? Urteil Fable: richtig. Zu sehen: `src/engine.js` `hearChanged`, PLAN „Umgesetzt AP 1“.

## Welle „Hören 2“ AP 2 (Zweig `welle-hoeren2` 4d08f4c, 20.12.2026, nicht live; Opus-Bau, Fable A0 B0 C6)
- Entscheidung ohne Sandra (Messung): `D7_LAGE`/`TONIKA_LAGE` eine Lage tiefer, weil das Symbol sonst nur 1,5 statt 3 frei über dem Kopf stand. **Startzustand: Lehrkraft-Link ohne Tonarten-Wahl (bis 4 Vorzeichen), Hören 2, Stufe 8, Ton an, eine Aufgabe in G-Dur beantwortet (die Zeile zeigt g – h – d').** „Darf die Tonika von G-Dur ganz unter der Notenzeile stehen (zwei Hilfslinien, das g hängt darunter)?“ Urteil Fable: kleinste mögliche Änderung, in Ordnung. Zu sehen: PLAN „Umgesetzt AP 2“ (erst nach AP 5a in der App).
- **Startzustand: Lehrkraft-Link „bis 7 Vorzeichen“, Hören 2, Stufe 8, Ton an, Kopfhörer, nacheinander I – IV – V – I in Fis-Dur und in Ges-Dur beantwortet.** „Ist es in Ordnung, dass dieselbe Folge in Fis-Dur und Ges-Dur eine Oktave auseinander klingt?“ (Folge von AP 2; ob sie direkt hintereinander kommen dürfen, entscheidet AP 4, C2)
- **Startzustand: Hören 2, Stufe 6, Ton an, Handy-Lautsprecher ohne Kopfhörer, Aufgabe in Des-Dur (As7 ab dem kleinen as).** „Hörst du den tiefsten Ton des Dominantseptakkords deutlich?“ (Opus/Fable können das nicht hören; Hörprobe AP 6b ersatzweise)


## Welle „Hören 2“ AP 3a (Zweig `welle-hoeren2` d8f9a2c, 20.12.2026, nicht live; Opus-Bau, Fable A0 B1 C7)
- **Startzustand: PLAN „Umgesetzt AP 3a“, Liste „Texte – Entwurf“ (erst nach AP 5a in der App, Hören 2, Stufe 5 bzw. 7, Hilfe geöffnet, Screenreader an).** „Sind die neuen Vorlese-Texte der Knöpfe („Hörbeispiel Leitton … bis … abspielen“, „Hörbeispiel Septime …“, „Hörbeispiel Dominantseptakkord und Tonika …“, „Hörbeispiel Tonika – IV. Stufe …“, „… nacheinander abspielen“) so in Ordnung?“ Urteil Fable: du-frei, kurz, urteilsfrei, in Ordnung.
- **Startzustand: Handy 320 px breit, Hören 2, Stufe 1, Hilfe mit Tabelle geöffnet.** „Lassen sich die zwei ▶-Knöpfe „zusammen“ und „nacheinander“ in einer Zeile sicher mit dem Finger treffen?“ (Fable C6; Knöpfe 31 × 28 px; Bild in AP 6b)
- **Startzustand: Hören 2, Stufe 7, Hilfe geöffnet.** „Soll das Schema „I – IV – V – I“ unter den Hörbeispielen stehen bleiben, obwohl auch I – V – IV – I richtig sein kann?“ (Fable C7; sonst nur auf Lerntafel 5)

## Welle „Hören 2“ AP 3b (Zweig `welle-hoeren2` a4eaf38, 20.12.2026, nicht live; Opus-Bau, Fable A0 B3 C4 → B behoben)
- **Startzustand: Hören 2, Stufe 3 (erst nach AP 5a in der App), eine Aufgabe beantwortet, Vorführung geöffnet.** „Sind die neuen Sätze „Hör zu: zwei Töne zusammen.“ und „Der tiefere Ton allein: ⟨a⟩.“ so in Ordnung?“ Urteil Fable: du-Form, kurz, urteilsfrei, in Ordnung. Zu sehen: PLAN „Umgesetzt AP 3b“.
- **Startzustand: Hören 2, Stufe 5, eine Aufgabe beantwortet, Vorführung bis zum Ende.** „Ist es in Ordnung, dass die Vorführung ein siebtes Bild (Ergebnis) hat, in dem die Tonika klingt, statt Zieltöne und Tonika in einem Bild?“ (Grund: `demo.js` spielt je Bild einen Akkord.) Urteil Fable: vertretbar.
- **Startzustand: Hören 2, Stufe 5, Vorführung, Ergebniskarte.** „Passen Titel „⟨Leitton|Septime⟩ ⟨a–b⟩“ und die Marken „Halbton aufwärts/abwärts“ und „Leitton/Septime“?“
- **Startzustand: Hören 2, Stufe 5, Vorführung, Bild 6.** „Soll die Marke „2 · Stimme“ erst im Ergebnis leuchten (Bild 6 sagt noch nichts zur Stimme)?“ (Fable C2, nicht geändert)
- **Startzustand: Hören 2, Stufe 7, Aufgabe I – IV – IV – I oder I – V – IV – I, Vorführung Bild 3.** „Soll dort ein Hör-Anker stehen, z. B. „Noch einmal die IV. Stufe, F.“ bzw. „Ein Ganzton unter der V. Stufe.“?“ (Fable C3, nicht gebaut)
- **Startzustand: Hören 2, Stufe 7, Vorführung, Ergebniskarte.** „Passen Titel ⟨Folge⟩ und Marken „IV. Stufe“/„V. Stufe“?“
- **Startzustand: Reiter „Hören 2“, Lerntafel 3, Screenreader an.** „Ist es in Ordnung, dass die Knöpfe der Tafel 3 die Aufschriften der Hilfe 5 tragen („▶ Dominant­septakkord und Tonika (G7 – C)“) statt des kürzeren „▶ G7 – C“?“ Dazu Lerntafel 5: Vorlese-Text „Hörbeispiel Folge ⟨F⟩ in C-Dur abspielen“ in Ordnung?

## Welle „Hören 2“ AP 4 (Zweig `welle-hoeren2` 481f6d5, 20.12.2026, nicht live; Opus-Bau, Fable A0 B1 C5 → B1 behoben)
- **Startzustand: Hören 2, Stufe 7 (erst nach AP 5a in der App), Startkarte.** „Soll der Hinweis „Vier Akkorde … Hör auf die zwei in der Mitte“ ersetzt werden durch „Erst zwei Akkorde, dann alle vier. Der erste und der letzte sind die Tonika: IV. oder V. Stufe?“, weil Schritt 1 nur Tonika und zweiten Akkord spielt?“ (Fable C1; nicht geändert, Wortlaut aus dem Plan; nach Änderung Karte bei 320 × 640 neu messen)
- **Startzustand: Hören 2, Stufe 6, Startkarte.** „Ist der Hinweis „… die Septime einen Halbton abwärts“ so in Ordnung, obwohl er nur in Dur gilt (das Paket hat nur Dur-Tonarten)?“ (Fable C2) Urteil Fable: stimmt für dieses Paket.
- **Startzustand: Hören 2, Stufe 5, Aufgabe mit Leitton, richtig beantwortet.** „Ist die Rückmeldung „Richtig! aufwärts → Leitton (…)“ mit kleinem Anfang nach dem Ausrufezeichen in Ordnung?“ (Fable C5)
- **Startzustand: Hören 2, Stufe 5 oder 6, mehrere Aufgaben nacheinander.** „Ist es in Ordnung, dass nie zwei gleich klingende Tonarten (z. B. Fis-Dur und Ges-Dur) direkt nacheinander kommen?“ (Festlegung Bau, AP 2 C2) Urteil Fable: ohne Befund.
- **Startzustand: Hören 2, Stufe 5 oder 6, Titel.** „Ist die Trennstelle „Dominant-|septakkord“ (weiches Trennzeichen) in Titel, Hinweis und Untertitel in Ordnung?“ Urteil Fable: entspricht CLAUDE.md.

## Welle „Hören 2“ AP 5a (Zweig `welle-hoeren2` 12f3d72, 21.12.2026, nicht live; Opus-Bau, Fable A0 B0 C4)
- **Startzustand: Lehrkraft-Link `#klasse=6&dran=hoeren:0`, vor dem Update verteilt, auf einem Gerät nach dem Update geöffnet, Startseite.** „Ist es in Ordnung, dass dann „Hören 2“ Stufe 1–4 unter „Jetzt dran“ steht, obwohl „Hören“ abgewählt ist?“ (Fable C1; Code folgt Plan Z9 „fehlender Schlüssel = Voreinstellung“; bei Nein: `dranBis` setzt `klang` auf 0, wenn `dran.hoeren` ausdrücklich 0 ist, Test in AP 5b)
- **Startzustand: Lehrkraft-Link `#klasse=7&dran=hoeren:0,kadenz:0`, Startseite.** „Ist es in Ordnung, dass dann „Hören 2“ Stufe 5–8 unter „Jetzt dran“ steht?“ (Fable C1, wie oben)
- **Startzustand: „Für Lehrkräfte“, Jahrgang 10, Musisches Gymnasium, alle 45 Stufen als Vorschlag, QR-Code am Beamer bzw. ausgedruckt.** „Lässt sich der QR-Code (jetzt Version 10, 189 Zeichen) mit einem Schul-Tablet sicher lesen?“ (Fable C4; vorher Version 9; Bild in AP 6b)
- **Startzustand: Jahrgang 5 (Link `#klasse=5`), Startseite.** „Ist es richtig, dass „Hören 2“ in Jahrgang 5 ganz unter „Darüber hinaus“ steht, in Jahrgang 6 Stufe 1–4 und ab Jahrgang 7 alle acht unter „Jetzt dran“?“ (Tabelle aus PLAN §7, Fable ohne Befund)
- **Startzustand: „Für Lehrkräfte“, Abschnitt Tonarten-Auswahl (beliebiger Jahrgang).** „Ist der dritte Satz „Ebenso für die Stufen 5 bis 8 von „Hören 2“.“ unter der Auswahl richtig und gut lesbar?“ (Welle Hören 2 AP 5b, d84cc84, `index.html` `#tVzNote`; Urteil Fable: wahr, durch Test an den Code gebunden, liest sich mit zwei „Ebenso“ hölzern → FRAGEN 21.12., C3; Bild bei 320 px in AP 6b)

## Welle „Hören 2“ AP 6a (Zweig `welle-hoeren2` a685086, 21.12.2026, nicht live; Opus-Bau, Fable A0 B1 C6 → B1 behoben)
- **Startzustand: Hören 2, Stufe 5 (mit Hilfen), beliebige Aufgabe, Hilfe vor der Antwort geöffnet.** „Ist es in Ordnung, dass die Hilfe ein festes Hörbeispiel in C-Dur bzw. G-Dur nennt („D7 – G“, „Leitton fis'–g'“), ohne dass dabei „Beispiel“ steht?“ (Fable C5b; Urteil Fable: verrät weder Tonart noch Antwort der Aufgabe; Bild in AP 6b)
- **Startzustand: Zweig `welle-hoeren2`, Datei `LESSONS.md`, Abschnitt „Regelvorschläge“.** „Soll der Plan vor der Dateizuordnung mit `grep -rn "v0.2.0-" test/` nach festgeschriebenen Cache-Nummern suchen?“ (Fable C1, Vorschlag; nicht in `CLAUDE.md`)


## Welle „Hören 2“ AP 6b (Zweig `welle-hoeren2` dd6a632, 22.12.2026, nicht live; Opus-Messung, Fable A0 B2 C11; Bilder `pruefung.mjs`)
- **Startzustand: iPhone, Ton an, Reiter „Üben“ → „Alle Stufen öffnen (Demo)“ → „Hören 2“, Stufe 5 → „Runde starten“.** „Klingen Dominantseptakkord und Tonika für dich etwa gleich laut?“ (Opus rechnerisch: 0,44 gegen 0,38, +1,25 dB; kein Urteil über den Klang)
- **Startzustand: iPhone, Ton an, „Alle Stufen öffnen (Demo)“, „Hören 2“ Stufe 1, erste Aufgabe.** „Hörst du über den Lautsprecher des iPhones beide Töne des Zusammenklangs?“ [OFFEN Hörprobe]
- **Startzustand: „Alle Stufen öffnen (Demo)“, „Hören 2“ Stufe 5, erste Aufgabe, Schritt 1 beantwortet, „Hilfen“ aufgeklappt.** „Ist für dich erkennbar, dass die drei ▶-Knöpfe (G7 – C, h'–c'', f''–e'') ein Beispiel sind und nicht die Aufgabe?“ Urteil Opus und Fable: eher nicht (AP 6a C5b).
- **Startzustand: Handy, „Alle Stufen öffnen (Demo)“, „Hören 2“ Stufe 1, erste Aufgabe, „Hilfen“ aufgeklappt.** „Triffst du jeden ▶-Knopf der Tabelle beim ersten Tippen?“ (gemessen 31 × 28 px; Urteil Opus: unsicher)
- **Startzustand: 320 px, „Alle Stufen öffnen (Demo)“, „Hören 2“ Stufe 5, eine Aufgabe beantwortet, Vorführung bis Bild 6 von 7.** „Erkennst du, welche zwei Notenköpfe die Ringe meinen?“ Urteil Opus/Fable: ja, trotz Überlappung.
- **Startzustand: 320 px, Reiter „Lernen“ → „Hören 2“, Tafel zum Dominantseptakkord.** „Ist der Zeilenumbruch „C-“/„Dur“ für dich in Ordnung?“
- **Startzustand: 320 px, „Hören 2“ Stufe 5, Vorführung in Cis-Dur, Bild mit dem längsten Satz.** „Ist es in Ordnung, dass die Knöpfe unter dem dreizeiligen Satz um 22 px springen?“ Urteil Opus: ja, gering.
- **Startzustand: nach dem Live-Gang, „Für Lehrkräfte“, Jahrgang 10, Musisches Gymnasium, alle Stufen gewählt, QR-Code ausgedruckt.** „Öffnet die Kamera des iPhones vom Ausdruck den Link?“ (Bildschirm: drei Leser lesen; Druck [OFFEN])

## Welle „Hören 2“ Korrektur-AP 6c (Zweig `welle-hoeren2` 9764007/329aa1e, 22.12.2026, nicht live; Opus-Bau, Prüfung Opus ersatzweise A0 B0 C5 – **Fable prüft nach**; Bilder `berichte/2026-12-22_WelleHoeren2_AP6c_Bilder/`)
- **Startzustand: frischer Stand, „Alle Stufen öffnen (Demo)“, 320 px, „Hören 2“ Startkarte Stufe 3.** „Ist „Erst der Abstand, dann genauer: klein, groß oder rein?“ als Hinweis klar genug, obwohl der Satz nicht mehr sagt, welche Intervalle rein sind?“ (neuer Text, Entwurf; Urteil Opus: passt)
- **Startzustand: frischer Stand, „Alle Stufen öffnen (Demo)“, 320 px, „Hören 2“ Startkarte Stufe 4.** „Passt der Titel „Groß, klein, rein zusammen ohne Hilfen“?“ (neuer Text, Entwurf; Urteil Opus: passt)
- **Startzustand: Seite „Für Lehrkräfte“, Auswahl der Stufen von „Hören 2“.** „Soll Stufe 3 passend zu Stufe 4 „Groß, klein, rein zusammen“ heißen?“ (Prüfer C1; jetzt „… im Zusammenklang“ / „… zusammen ohne Hilfen“; bei Ja neu messen)
- **Startzustand: frischer Stand, „Alle Stufen öffnen (Demo)“, 320 px, „Hören 2“ Startkarte Stufe 5.** „Passt „Erst klingt der Dominantseptakkord, dann die Tonika. Dann eine Stimme allein: Geht sie aufwärts oder abwärts?“?“ (neuer Text, Entwurf; Urteil Opus: passt)
- **Startzustand: frischer Stand, „Alle Stufen öffnen (Demo)“, 320 px, „Hören 2“ Startkarte Stufe 6.** „Passt „Der Leitton geht einen Halbton aufwärts, die Septime einen Halbton abwärts. Was hörst du?“?“ (neuer Text, Entwurf; Urteil Opus: passt)
- **Startzustand: Statistik bei 320 px, zu „Hören 2“ Stufe 4 gerollt (Bild `6c-statistik-neu-320.png`).** „Ist die schmale Namensspalte mit 6 Zeilen für Stufe 4 in Ordnung?“ (Prüfer C2; Urteil Opus: lesbar, später CSS)

## Welle „Hören 2“ – live (`main` 684f0bf, Cache -29, 25.12.2026; Fable gesamt A0 B1 C11 → B1 behoben, Nachprüfung A0 B0 C2; Bericht `berichte/2026-12-25_Pruefung_Fable_WelleHoeren2_gesamt.md`)
- Die Fable-Gesamtprüfung deckt die Ersatzprüfung von Korrektur-AP 6c mit ab (Fable hat 329aa1e geprüft).
- **Startzustand: live, Reiter „Lernen“ → „Hören 2“, Tafel zur Auflösung des Dominantseptakkords.** „Soll dort „in Dur“ ergänzt werden, weil die Septime in Moll einen Ganzton abwärts geht?“ (Fable C5; jetzt ohne „in Dur“, das Paket ist nur Dur)
- **Startzustand: „Für Lehrkräfte“, Link mit `#klasse=7&dran=hoeren:0`.** „Ist es in Ordnung, dass „Hören 2“ dann nach der Voreinstellung (bis Stufe 8) dran ist, obwohl „Hören“ auf 0 steht?“ (Fable C4, schon AP 5a C1)
- **Startzustand: live, Startkarte „Hören 2“ Stufe 3.** „Passt der Hinweis „… klein, groß oder rein?“, obwohl „rein“ nie abgefragt wird?“ (Fable C6)

## Welle „Liedanfänge“ – Plan (Zweig `welle-liedanfaenge` 3137ad6, 26.12.2026, nicht gebaut, nicht live; Plan Fable, Planprüfung Opus A0 B5 C11 → Nachprüfung A0 B1 C3, eingearbeitet)
- Die Startzustände beziehen sich auf den Bau nach diesem Plan (noch nicht gebaut); Einzelheiten PLAN Abschnitt 14.
- **Startzustand: `docs/PLAN.md`, Abschnitt „Welle „Liedanfänge““, Abschnitt 14.** „Sind die Entscheidungen F1–F20 (u. a. keine neue Stufe, nur Lerntafel und Merkhilfe in „Hören“ 5 und 7) in Ordnung?“
- **Startzustand: `docs/PLAN.md`, Abschnitt „Welle „Liedanfänge““, Abschnitt 10.** „Sind die Entwurfstexte T1–T20, T11a und T15-mebis in Ordnung?“
- **Startzustand: „Lernen“ → Reiter „Hören“, Tafel „Liedanfänge als Merkhilfe“, Gruppe „Bis zur Quinte“.** „Sind alle Lieder dieser Gruppe für dich als Merkhilfe in Ordnung?“
- **Startzustand: „Lernen“ → Reiter „Hören“, Tafel „Liedanfänge als Merkhilfe“, Ton an, bei „O Tannenbaum“ auf ▶ getippt.** „Erkennst du das Lied, obwohl alle Töne gleich lang sind?“
- **Startzustand: „Lernen“ → Reiter „Hören“, Tafel „Liedanfänge als Merkhilfe“, „Über die Quinte hinaus“ aufgeklappt.** „Sollen „Im Märzen der Bauer“ (mitten in der Zeile), „Bunt sind schon die Wälder“ und „Happy Birthday“ (je dritte Zeile) so stehen bleiben?“
- **Startzustand: „Lernen“ → Reiter „Hören“, Tafel „Liedanfänge als Merkhilfe“, „Über die Quinte hinaus“ aufgeklappt, Platz „Tritonus aufwärts“ (ohne Lied).** „Passt der Satz „Hier steht kein Lied. Kennst du eins, das so beginnt? Trag es ein.“?“
- **Startzustand: „Üben“ → „Hören“ Stufe 5 („Intervalle bis zur Quinte“), erste Aufgabe, Hilfen aufgeklappt.** „Soll derselbe Block „Merkhilfe: Liedanfänge“ auch in „Hören 2“ Stufe 1 und 3 stehen?“
- **Startzustand: Tafel „Liedanfänge als Merkhilfe“, ein Lied mit Text und Tonpaar (z. B. „Alle Vögel sind schon da · d'–fis'“).** „Reicht das Tonpaar als Text (ohne Notenzeile)?“
- **Startzustand: Auf der Tafel „Liedanfänge als Merkhilfe“ (Reiter „Hören“) steht bei „große Terz aufwärts“ ein eigenes Beispiel; dann „Statistik“ → „Fortschritt zurücksetzen“ bestätigt (die Rückfrage dort lautet „Wirklich alles löschen?“, `views/stats.js:239` – unverändert, auch die Merksprüche bleiben schon heute; Planprüfung C8); zurück zur Tafel.** „Ist es richtig, dass das eigene Beispiel noch dasteht?“
- **Startzustand: „Lernen“ → Reiter „Hören“, Tafel „Liedanfänge als Merkhilfe“, bei „reine Quarte aufwärts“ „Eigenes Beispiel“ angetippt, Feld leer.** „Sind freier Text mit höchstens 60 Zeichen und höchstens 3 Beispiele je Intervall so in Ordnung?“
- **Startzustand: Notenheld als mebis-Lernpaket in einem Kurs geöffnet, „Lernen“ → „Hören“, Tafel „Liedanfänge als Merkhilfe“, unterer Rand.** „Ist es in Ordnung, dass eigene Beispiele dort von selbst in mebis gespeichert werden (Satz „Deine Beispiele werden mit deinem Fortschritt in mebis gespeichert, in diesem Kurs. …“)?“
- **Startzustand: „Lernen“ → Reiter „Hören“, Tafel „Liedanfänge als Merkhilfe“, „Über die Quinte hinaus“ aufgeklappt, Überschrift „Tritonus aufwärts“.** „Soll der Platz „Tritonus“ heißen?“
- **Startzustand: `docs/LIEDANFAENGE.md`, Abschnitt „Nicht aufgenommen“.** „Sollen die 6 offenen Lieder (u. a. „Ode an die Freude“) nach einer neuen Quellenprüfung nachgetragen werden?“
- **Startzustand: „Lernen“ → Reiter „Hören“, Tafel „Liedanfänge als Merkhilfe“, Gruppe „Bis zur Quinte“, je Platz höchstens drei Lieder.** „Sollen auch die 11 Lieder der Reserve (z. B. „Stille Nacht“) auf die Tafel?“
- **Startzustand: „Lernen“ → Reiter „Hören“, Tafel „Liedanfänge als Merkhilfe“, bei „reine Quarte aufwärts“ „Eigenes Beispiel“ angetippt, Feld leer.** „Passt der Satz unter dem Feld „Schreib nur ein Lied hinein – nichts über dich oder andere.“?“
- **Startzustand: `docs/LIEDANFAENGE.md` auf Zweig `welle-liedanfaenge` (e76638e), Haupttabelle.** „Stimmen die 36 Einträge (Titel, Tonpaar, Platz) für dich als Auswahl aus der Recherche-Liste?“ (AP 1, gebaut Opus 9660b62, geprüft Fable A0 B1 C6, Korrektur 905df7b; Nachprüfung Fable 26.12.2026 A0 B0 C2 – C7/C8 nur Doku, offen)
- **Startzustand: Zweig `welle-liedanfaenge` (7da42e3), `src/lieder.js` und `src/sicherung.js`, Feld `lieder` im Spielstand.** „Ist es in Ordnung, dass eigene Liedbeispiele mit doppeltem Leerraum, Tab oder geschütztem Leerzeichen nicht gespeichert werden und unbrauchbare oder fremde Plätze beim Hinzufügen, Entfernen und Zurücksetzen wegfallen?“ (AP 2, gebaut Opus 97ab336, geprüft Fable A0 B0 C6, Korrektur edbc125 – die Bereinigung der Liste eines Platzes geht über den Prüfhinweis C4 hinaus; Korrektur nicht erneut geprüft, Fable prüft nach)
- **Startzustand: Ein eigenes Beispiel steht auf einem Platz; „Statistik“ → „Fortschritt zurücksetzen“.** „Soll die Rückfrage „Wirklich alles löschen?“ einen Satz „Merksprüche und eigene Liedbeispiele bleiben.“ bekommen?“ (Fable AP 2 C5: die Rückfrage ist stärker als der Code; noch nicht gebaut, vor live entscheiden – in AP 3/4 mit der Wahl, die sich am leichtesten zurücknehmen lässt)
- **Startzustand: Zweig `welle-liedanfaenge` (cd2fb25), `src/packs/hoeren-lieder.js` (noch nicht eingehängt).** „Ist es in Ordnung, dass das Modul der Lerntafel und des Blocks so gebaut ist (Meldezeile immer im Seitenaufbau, ohne Speicherort-Angabe kein Satz, Abschnitt nach „Kadenz“ vor „Hören 2: Vorführung“)?“ (AP 3, gebaut Opus ba31e9a, geprüft Fable A0 B0 C7, Korrektur 955b2ff nicht erneut geprüft)

## Welle „Liedanfänge“ AP 4 Einhängen (Zweig `welle-liedanfaenge` 39bd98d, 30.12.2026, nicht live; Opus-Bau, Fable A0 B1 C8 → B1, C1–C6 behoben, Nacharbeit nicht erneut geprüft)
- **Startzustand: „Lernen“ → Reiter „Hören“, Tafel „Liedanfänge als Merkhilfe“ (vierte Tafel), ein Platz ohne Lied, z. B. „große Septime aufwärts“.** „Passt der Satz „Hier steht kein Lied.“ (T21)?“
- **Startzustand: mebis-Lernpaket geöffnet, „Lernen“ → „Hören“, Tafel „Liedanfänge als Merkhilfe“.** „Passt der Satz „Im mebis-Lernpaket gibt es hier kein Feld für eigene Beispiele.“ (T22)?“
- **Startzustand: ein eigenes Beispiel steht auf einem Platz; „Statistik“ → „Fortschritt zurücksetzen“ angetippt.** „Passt die Rückfrage „Wirklich alles löschen? Deine Merksprüche und deine eigenen Liedbeispiele bleiben.“ (T23; im mebis-Lernpaket nur „… Deine Merksprüche bleiben.“)?“
- **Startzustand: mebis-Lernpaket, Stufe „Hören“ 5, Hilfen aufgeklappt.** „Passt die Fußzeile „Mehr Lieder: Lernen → Hören.“ (T24)?“
- **Startzustand: Zweig `welle-liedanfaenge` 39bd98d, `src/scorm.js` `LIEDER_IN_MEBIS` und `src/lieder.js` `ZURUECKGESTELLT`.** „Ist die vorsichtige Variante (keine eigenen Beispiele in mebis; Happy Birthday und Zarathustra ausgelassen) bis zu deiner Entscheidung in Ordnung?“ (Fragen dazu in `FRAGEN.md`)

## Welle „Liedanfänge“ AP 5 (Zweig `welle-liedanfaenge` 0ea8fad, 30.12.2026, nicht live; Opus-Bau, Fable A0 B1 C6 → Nacharbeit **nicht erneut geprüft – Fable prüft nach**)
- **Startzustand: Zweig `welle-liedanfaenge` 0ea8fad, `README.md` Abschnitt zu mebis und Liedanfängen.** „Stimmen die Sätze zu eigenen Liedbeispielen in mebis (zurzeit kein Feld, nichts wird nach mebis geschrieben, Beispiele aus einer geladenen Sicherung bleiben nur in der Datei) mit dem, was du willst?“
- **Startzustand: Zweig `welle-liedanfaenge` 0ea8fad, `THIRD_PARTY.md` Abschnitt „Liedanfänge“.** „Ist „gemeinfreie Melodien (nicht rechtlich geprüft)“ für dich so in Ordnung?“
- **Startzustand: Zweig `welle-liedanfaenge` 0ea8fad, `sw.js`.** „Ist die Cache-Nummer `notenheld-v0.2.0-30` für den späteren Live-Gang in Ordnung?“


## Welle „Liedanfänge“ AP 6 Läufe, Bilder, Hörprobe (Zweig `welle-liedanfaenge` a082820, 31.12.2026, nicht live; Opus-Läufe, Fable A0 B1 C8; Opus urteilt ersatzweise über Gerät und Hörprobe)
- **Startzustand: iPhone, Lernen → Hören, Platz „Tritonus aufwärts“, „Eigenes Beispiel“ angetippt.** „Bleibt die Seite ohne Zoom, wenn du ins Feld tippst?“
- **Startzustand: iPhone, ein Platz mit 3 eigenen Beispielen, Feld offen, viertes Beispiel getippt, „Hinzufügen“.** „Siehst du die Meldung „Hier ist Platz für 3 Beispiele …“, ohne zu rollen?“ (Messung im Browser: meist nicht – Befund K1, wird im Korrektur-AP verschoben)
- **Startzustand: Tafel bei 320 px, ein Platz ohne eigenes Beispiel.** „Soll die Überschrift „Deine Beispiele“ dort stehen bleiben?“
- **Startzustand: „Hören“ 7, Hilfen offen, Spielstand mit je 3 langen eigenen Beispielen.** „Ist der Block in dieser Länge in Ordnung?“
- ~~K4 alte Frage~~ – seit dem Korrektur-AP (944d102) anders gebaut, siehe Abschnitt „Welle Liedanfänge – Korrektur-AP“ unten.
- **Startzustand: Lernen → Hören, Tafel offen, Ton an.** „Erkennst du „Alle meine Entchen“ am ▶ mit gleich langen Tönen?“ (gleiche Frage für jeden der 34 Liedknöpfe; geprüft ist nur, dass Zahl, Höhe und Beginn der Töne zu den Daten passen)
- **Startzustand: iPhone mit VoiceOver, Lernen → Hören, Tafel offen.** „Stören die 24 Plätze als eigene Regionen in der Landmarken-Liste nicht?“

## Welle Liedanfänge – Korrektur-AP (Zweig `welle-liedanfaenge` 944d102, 31.12.2026, nicht live; Opus-Bau, Fable A0 B0 C7)
- **Startzustand: Lernen → Hören → „Liedanfänge als Merkhilfe“, Platz „Tritonus aufwärts“ (ohne Lied) mit drei eigenen Beispielen, Feld zugeklappt.** „Du tippst „Eigenes Beispiel“: Es klappt kein Feld auf, darunter steht sofort „Hier ist Platz für 3 Beispiele. Entferne eins, dann passt ein neues.“ – Soll das so bleiben?“ (K4)
- **Startzustand: derselbe Platz mit drei eigenen Beispielen, Seite frisch geladen.** „Über „Deine Beispiele“ steht nur „Hier steht kein Lied.“ (ohne „Trag es ein.“) – ist der Satz dort in Ordnung?“ (K4)
- **Startzustand: Platz mit zwei eigenen Beispielen, Feld offen, 320 px; drittes und viertes Beispiel mit Enter.** „Ist die Reihenfolge Feld, „Hinzufügen“, Meldung, darunter „Schreib nur ein Lied hinein – nichts über dich oder andere.“ in Ordnung?“ (K1; Browser: Meldung in Chromium, WebKit, Firefox über der Leiste, 300 + 108 Prüfungen ok)
- **Startzustand: iPhone oder iPad, Platz mit drei eigenen Beispielen, ein Beispiel entfernt, Feld offen, Bildschirmtastatur offen, viertes Beispiel mit Enter.** „Siehst du die Meldung „Hier ist Platz für 3 Beispiele …“, ohne zu rollen?“ [OFFEN Gerät]
- **Startzustand: Lerntafel „Liedanfänge als Merkhilfe“ oben, ohne eigene Beispiele.** „Gibst du den Entwurf T2 „… Die fett gedruckte Stelle – bei Stücken ohne Text die Bezeichnung – und das Tonpaar zeigen, wo das Intervall liegt.“ frei?“
- **Startzustand: Seite „Für Lehrkräfte“, unter der Tonarten-Auswahl.** „Gibst du den Satz „Gilt für die Stufen 9 bis 16 von „Dreiklänge“. Ebenso für alle Stufen von „Kadenz und Akkordsymbole“ und für die Stufen 5 bis 8 von „Hören 2“.“ frei?“
- **Startzustand: README auf GitHub (Zweig `welle-liedanfaenge`).** „Sind die 12 neuen README-Bilder (bf9becc, mit `screenshots.mjs`, Probe-Stand) in Ordnung?“
- Kontrast `--muted` (grauer Vermerk, graue eigene Beispiele), aus den Tokens berechnet und im Browser nachgemessen: hell 5,57 : 1, dunkel 6,67 : 1 auf `--surface` (über 4,5) – Augenschein am Gerät [OFFEN Sandra].

## Welle Liedanfänge – Gesamtprüfung und Nacharbeit (Zweig `welle-liedanfaenge` ad5545f, 31.12.2026, nicht live; Fable A0 B1 C8 → B1 behoben, Nachprüfung Fable A0 B0 C2)
- **Startzustand: Lernen → Hören → „Liedanfänge als Merkhilfe“, beide Gruppen aufgeklappt.** „Gibst du die Überschrift der zweiten Gruppe „Weitere Intervalle: Tritonus, Sexten, Septimen, Oktave“ (Entwurf T4, ersetzt „Über die Quinte hinaus: …“) so frei?“
- **Startzustand: Gerät mit drei eigenen Liedbeispielen, Reiter „Sichern“, eine Sicherung ohne Liedbeispiele zum Laden bereit.** „Ist es für dich in Ordnung, dass nach „Laden“ die drei Beispiele weg sind, obwohl der Dialog nur den Fortschritt nennt?“ (C4)
- **Startzustand: Lerntafel „Liedanfänge als Merkhilfe“, Platz „Im Märzen der Bauer“.** „Ist es für dich in Ordnung, dass die Zeile die Stelle „der Bau-er die Röß-lein“ zeigt, ▶ aber ab „Im Mär-zen“ spielt?“ (C2)

