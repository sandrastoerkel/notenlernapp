# Notenheld – klassische Notenlernapp

Noten lesen lernen im Violin- und Bassschlüssel, mit Notenwerten, Ganz- und Halbtonschritten, Intervallen, Dur-Tonleitern, Dreiklängen, Akkordsymbolen, der Kadenz I–IV–V–I und Hörstufen, gedacht für Schülerinnen und Schüler am Gymnasium (Jahrgang 5 bis 13). Deutsche Notennamen (H, B, Fis, Es), Oktavschreibweise wie im Musikunterricht (c, c', c'').

Die App ist eine statische Web-App ohne Konto und ohne Tracking. Der Fortschritt wird nur im Browser des Geräts gespeichert.

Im Mittelpunkt steht das Wiederholen: Jede Stufe, die auf anderen aufbaut, nennt ihre Voraussetzungen und bietet „Grundlagen wiederholen“ an, und was du ohne Hilfen mit mindestens 8 von 10 geschafft hast, kommt nach 1, 3, 7, 14 und 30 Tagen in der Runde „Wiederholen“ wieder (Karte „Heute“ ganz oben auf der Startseite). Mit „Nach Stoff wiederholen“ wählst du selbst, welche Stufen ohne Hilfen du wiederholst (oder unter einem Paket „Dieses Paket wiederholen“). Nichts Gelerntes wird je gesperrt.

## Starten

Die App besteht aus ES-Modulen. Browser laden Module nicht über `file://`, ein Doppelklick auf `index.html` zeigt deshalb nur eine leere Seite. Stattdessen einen kleinen Webserver im Projektordner starten:

```sh
npm run dev
```

oder ohne npm:

```sh
python3 -m http.server 8080
```

Dann http://localhost:8080 öffnen. Die Schriften liegen in `fonts/`, Internet ist dafür nicht nötig.

## Offline und Installation

Nach dem ersten Laden läuft Notenheld auch ohne Internet, zum Beispiel im Flugmodus. Ein Service Worker (`sw.js`) legt dafür alle Dateien der App in den Browser-Cache: HTML, CSS, JavaScript, Schriften, Icons und Manifest. Die Schriften (Noto Music, Outfit, Nunito) liegen selbst gehostet in `fonts/`, es wird nichts von Google Fonts nachgeladen.

Der Service Worker startet nur über `https` (GitHub Pages) oder auf dem eigenen Rechner (`localhost`, `127.0.0.1`).

Auf den Startbildschirm legen:

- **iPhone und iPad (Safari):** Teilen-Knopf → „Zum Home-Bildschirm“. Die App öffnet sich dann ohne Browserleiste.
- **Android (Chrome):** Menü ⋮ → „App installieren“ bzw. „Zum Startbildschirm hinzufügen“.
- **Computer (Chrome, Edge):** Symbol „Installieren“ rechts in der Adressleiste.

Für Entwicklerinnen und Entwickler:

- Die Cache-Version steht oben in `sw.js` (`const CACHE = "notenheld-v0.2.0-28"`, Stand Welle Kadenz, live seit 19.12.2026). Bei jedem Release erhöhen, sonst behalten installierte Geräte die alten Dateien.
- Welle 14 „Hören“ (Cache `notenheld-v0.2.0-17`) baut auf Welle 13 auf (`main` d0c2357, Cache `notenheld-v0.2.0-16`).
- Welle 10 „Korrekturen aus der Prüfung“ (auf `main` 2f3dfe8): Warten nach „daneben“ und Teilerfolg, Auflösungszeichen, „Stellung“, Bauplan „1 1 ½ 1 1 1 ½“, „Grob- und Feinbestimmung“, sichtbare Freischalt-Regel, wählbare Merksprüche (Tab „Lernen“), Balken und Zählzeiten bei den Notenwerten, Fokus, Kontrast und Zeichen ✓/✗, bessere Lesbarkeit bei 320 px.
- Welle 11 „Wiederholen“ (auf `main` bcd6e85, Cache `notenheld-v0.2.0-14`): Voraussetzungen je Stufe und „Grundlagen wiederholen“, Wiederholung über Tage (Karteikasten, Karte „Heute“, Runde „Wiederholen“), Jahrgang über den Lehrkraft-Link mit QR-Code, „Lernen“ mit Reitern, Intervalle vor Tonleitern, Notenwerte mit „Wie viele Schläge dauert diese Note? (1 Schlag = 1 Viertelnote)“.
- Welle 12 „Noten lesen gehirngerecht“ (auf `main` adc79cf, Cache `notenheld-v0.2.0-15`): „Noten lesen“ mit 15 statt 8 Stufen, erst mit Hilfen und in zwei Denkschritten (Lage → Name, Bezugston → Zählen, Stammton → Vorzeichen), dann ohne; Vorzeichen auch im Bassschlüssel; Hilfen (Merkleiste mit dem gewählten Merkspruch, Namensleiste, Vorzeichen-Regel), drei Vorführungen als Lerntafeln im Reiter „Tonhöhen“; alte Spielstände werden einmal umgestellt (Sterne und Freischaltung bleiben).
- Welle 13 „Dreiklänge Schritt für Schritt“ (auf `main` d0c2357, Cache `notenheld-v0.2.0-16`): Paket „Dreiklänge“ mit 16 Stufen bis zum Dominantseptakkord statt „Dreiklänge und Quintenzirkel“ (6 Stufen), erst mit Hilfen und in zwei Denkschritten (Terzen → Name, Intervalle → Stellung, Terzen schichten → Grundton bzw. Stellung, Stufe → Dreiklang, V. Stufe → dritte Terz, Akkordsymbol → Tonart), dann ohne; Akkordsymbole mit deutschen Buchstaben (H7, B7); sieben Vorführungen und acht Lerntafeln je Schlüssel im Reiter „Dreiklänge“; Notensatz für Vierklänge (`src/chord.js`); Tonarten-Auswahl der Lehrkraft für die Stufen 9 bis 16; alte Spielstände und alte Links werden umgestellt (Sterne und Freischaltung bleiben, außer den Sternen der entfallenen Stufe „Quintenzirkel“; der Quintenzirkel wird in „Tonleitern“ geübt und bleibt als Lerntafel).
- Welle 14 „Hören“ (ab Cache `notenheld-v0.2.0-17`, entwickelt auf `hoerstufen-14` von `main` d0c2357 aus): neues Paket „Hören“ mit 10 Stufen – Ganz- oder Halbtonschritt, Rhythmus hören (ein 4/4-Takt mit Vorzähler und Grundschlag, drei Notenbilder zur Wahl), Intervalle bis zur Quinte, groß/klein/rein, Dur oder Moll; erst hören, dann antworten, danach erscheinen die Noten; „Nochmal anhören“ beliebig oft (Taste `W`); erst mit Hilfen (Hörbeispiele) und in zwei Denkschritten, dann ohne; drei Vorführungen und sieben Lerntafeln im Reiter „Hören“; ohne Ton startet eine Hörstufe erst mit „Ton einschalten und starten“, „Wiederholen“ lässt Hörstufen dann aus; Grundschlag auch nach der Antwort in „Takt füllen“ (Notenwerte 8 bis 10); Jahrgang 5 bis Stufe 4, ab Jahrgang 6 alle Stufen. Alte Spielstände und Links bleiben unverändert.
- Welle 15 C „Wiederholen nach Stoff“ (Cache `notenheld-v0.2.0-19`, Branch `welle-15c`; heute in `main` enthalten, also live): Auswahlkarte „Wiederholen nach Stoff“ (offene Stufen ohne Hilfen je Paket anhaken, mit Jahrgang „Vorschlag für Jahrgang n“), Runde mit 10 Aufgaben aus höchstens drei Stufen, „Noch eine Runde“; Knopf „Nach Stoff wiederholen“ auf der Karte „Heute“ und „Dieses Paket wiederholen“ als erste Zeile im aufgeklappten Paket. Kasten wie bei „Grundlagen wiederholen“ (nur fällige bestandene Stufen rücken vor, nie gespielte mit allem richtig und – auch in „Grundlagen wiederholen“ – nie gespielte mit Fehler kommen in Fach 1, nichts rückt zurück), keine Sterne, keine Freischaltung. Die App merkt sich je Stufe, wann zuletzt in einer gemischten Runde eine Aufgabe beantwortet wurde (Feld `geuebt`, schon ab der ersten Antwort, auch bei Abbruch); „noch nie geübt“, der Tipp „… noch nicht geübt“ und „noch keine eigene Runde“ in der Statistik richten sich danach.
- Welle 15 D „Sicherungsdatei“ (Cache `notenheld-v0.2.0-20`, Branch `welle-15d`; live, zuletzt Folgekorrektur `main` d740da8 vom 09.12.2026): Karte „Fortschritt sichern“ in der Statistik – „Sicherung speichern“ legt den Fortschritt als Datei `notenheld-sicherung-JJJJ-MM-TT.json` ab (auf iPhone/iPad über das Teilen-Blatt, sonst Download), „Sicherung laden“ zeigt erst den Dialog „Sicherung laden?“ mit Sternen und Aufgaben beider Stände und ersetzt erst nach „Laden“ (Jahrgang des Geräts bleibt); eine veränderte Datei, die nicht so aussieht, wie die App sie schreibt, gilt als „keine Sicherung“; in Safari auf iPhone/iPad ein Tipp „Zum Home-Bildschirm“; nach der ersten beendeten Runde (ab einer beantworteten Aufgabe) oder beim Tippen auf „Sicherung speichern“ bittet die App den Browser einmal je Sitzung um dauerhaften Speicher (`navigator.storage.persist()`; der Browser entscheidet, die App zeigt nichts an). Ton-Tor gemischter Runden: „Für diese Runde brauchst du Ton.“
- Welle 15 F „mebis-Lernpaket“ (Cache `notenheld-v0.2.0-23`, live seit 10.12.2026): Karte „In mebis als Lernpaket“ auf „Für Lehrkräfte“ – das SCORM-2004-Paket entsteht im Gerät (ZIP ohne Kompression, `imsmanifest.xml`, `index.html` mit Marke und Jahrgang); im Paket liegt der Fortschritt in mebis (`cmi.suspend_data`, Sicherungsformat aus 15 D, große Stände gepackt), nicht in `localStorage`; Leiste, wenn mebis nicht antwortet, der Stand unlesbar oder neuer ist oder Speichern scheitert (dann wird nichts überschrieben).
- Welle 15 G „Reiter Sichern“ (Cache `notenheld-v0.2.0-24`, live seit 12.12.2026, `main` ce18ffd): sechster Reiter „Sichern“ unten nach „Statistik“ mit der Karte „Fortschritt sichern“ (Speichern, Laden, Tipp „Zum Home-Bildschirm“, im mebis-Lernpaket dessen Texte); die Statistik zeigt sie nicht mehr, Zurücksetzen, Jahrgang und „Für Lehrkräfte“ bleiben dort. Nach der punktierten Achtel steht „Zwei Achtel füllen einen Schlag.“ nicht mehr (die Runde wartet dort nicht).
- Welle 16 „Ganz- und Halbtonschritte vor Intervalle 3“ (Cache `notenheld-v0.2.0-25`, live seit 13.12.2026, Prüfung A0 B0 C5; Plan und Stand in `docs/PLAN.md`, Abschnitt „Welle 16“): eigenes Paket „Ganz- und Halbtonschritte“ (die bisherigen Tonleitern 1–3, Wortlaut gleich, kurz „Tonschritte“, eigener Reiter in „Lernen“) zwischen „Notenwerte und Pausen“ und „Intervalle“; „Tonleitern“ mit 10 Stufen; Intervalle 3 und 4 nennen „Ganz- und Halbtonschritte“ als Voraussetzung für Schritt 2. Alte Spielstände werden umgestellt (Sterne, Runden, Karteikasten, Jahrgang wandern mit; was offen war, bleibt offen), Sicherungsdateien haben Format 2 (ältere Dateien laden weiter); alte Lehrkraft-Links mit `tonleitern:n` lesen die neuen Nummern (11 bis 13 sind ungültig).
- Welle 15 E „Vorschlag der Lehrkraft zum Wiederholen“ (Cache `notenheld-v0.2.0-26`, live seit 14.12.2026, Prüfung A0 B0 C7; Plan und Stand in `docs/PLAN.md`, Abschnitt „Welle 15 E“): Auf „Für Lehrkräfte“ die Karte „Vorschlag zum Wiederholen“ (Stufen ohne Hilfen anhaken); der Link trägt den Vorschlag als fünfte Angabe `&stoff=…`. Nach „Übernehmen“ ist er bei „Wiederholen nach Stoff“ angehakt; die Schülerin kann die Häkchen ändern und den Vorschlag mit „Vorschlag deiner Lehrkraft zurückholen“ zurückholen; Marke „Vorschlag“ an den Stufen. Der Vorschlag öffnet und sperrt nichts. Sicherungsdateien haben Format 3 (ältere Dateien laden weiter).
- Welle 15 H „Für Lehrkräfte in Safari und Dialog bei kleinen Bildschirmen“ (Cache `notenheld-v0.2.0-27`, live seit 15.12.2026, Prüfung A0 B0 C5, Opus ersatzweise; Plan und Stand in `docs/PLAN.md`, Abschnitt „Welle 15 H“): Auf „Für Lehrkräfte“ machen die Auswahlfelder die Seite in Safari/WebKit nicht mehr breiter als das Fenster (sie ließ sich vorher bei 320 bis 390 px seitlich schieben); in den Dialogen zum Lehrkraft-Link (und „Sicherung laden?“) bleibt auf kleinen Bildschirmen die Knopfzeile unten zu sehen, der Text darüber rollt. Nur CSS, kein Text geändert.
- Welle Kadenz „Kadenz und Akkordsymbole“ (Cache `notenheld-v0.2.0-28`, entwickelt auf `welle-kadenz` von `main` e933afe aus, live seit 19.12.2026, Prüfung Fable A0 B1 C9, B1 behoben; Plan und Stand in `docs/PLAN.md`, Abschnitt „Welle „Kadenz + Akkordsymbole““): neues Paket „Kadenz und Akkordsymbole“ (kurz „Kadenz“, 8 Stufen) zwischen „Dreiklänge“ und „Hören“ – Akkordsymbole Dur und Moll, die Terz zum Akkordsymbol, Haupt- und Nebenstufen als Akkordsymbol, Kadenz I – IV – V – I (welche Stufe fehlt?); erst mit Hilfen und in zwei Schritten, dann ohne; alle Stufen in den Tonarten der Auswahl der Lehrkraft (ohne Auswahl bis 4 Vorzeichen); Reiter „Kadenz“ in „Lernen“ mit Lerntafeln je Schlüssel; Notenzeile mit mehreren Akkorden nacheinander (auch im Klang); Jahrgang 5 und 6 nichts „dran“, ab Jahrgang 7 alle acht Stufen. Dazu in „Dreiklänge“ Stufe 13 eine zweite Hilfe zum Aufklappen („Noch ein Weg: der Leitton“) und auf den Lerntafeln „Vorzeichen ♯ und ♭“ und „So liest du ein Akkordsymbol“ der Satz „B für H“ (englische Namen). Kein neues Feld im Spielstand, keine Umstellung alter Stände; zusammen 82 Stufen, 41 im Wiederholungskasten.
- Neue Dateien unter `src/`, `css/`, `fonts/` oder `icons/` in die Liste `PRECACHE` in `sw.js` eintragen; neue Dateien kommen seit Welle 15 F auch in `PAKET_DATEIEN` (`src/mebis-paket.js`), ein Test vergleicht beide Listen; `test/sw.test.js` vergleicht die Liste mit dem Dateibaum und schlägt sonst fehl.
- Vor einem Release bei laufendem Server die Browser-Skripte in `docs/screens/` laufen lassen (brauchen Playwright wie die Screenshots, keine Abhängigkeit der App; Adresse über `BASE=…`, gemeinsame Bausteine in `spiel.mjs`):
  - `node docs/screens/ueberlauf.mjs` klickt bei 320 px und 420 px durch alle Stufen, Hilfen und Vorführungen, die Runden „Wiederholen“ (auch mit Klaviatur) und „Grundlagen wiederholen“, „Lernen“ (seit Welle Kadenz neun Reiter), Statistik, „Sichern“ (mit den Maßen der sechs Reiter unten) und die Seite „Für Lehrkräfte“ (seit Welle 13 auch jede Tonarten-Auswahl und die Stufen 9 bis 16 von „Dreiklänge“ mit 2 und 7 Vorzeichen; seit Welle Kadenz auch alle acht Stufen von „Kadenz und Akkordsymbole“ mit 2 und 7 Vorzeichen, den Reiter „Kadenz“ mit 7 Vorzeichen und jeden Eintrag der Kadenz in „Schwache Stellen“). Mit `BREITEN=320` bzw. `BREITEN=420` nur eine Breite (gemessen am 14.12.2026: 320 px etwa 17 Minuten, 420 px etwa 18 Minuten neben anderen Läufen; seit Welle Kadenz je etwa 20 Minuten, gemessen am 18.12.2026: 1229 s je Breite nebeneinander; beide nebeneinander laufen lassen, Zeitlimit mindestens 30 Minuten). Es meldet jedes Element, das über seinen Rahmen hinausragt, Texte und kleine Bildelemente, die sich in einer Zeile überlappen, und einen doppelten Knopf „Nächste Aufgabe“. Vorher zeigt ein Selbsttest, dass die Überlappungs-Prüfung greift (`--selftest` führt nur ihn aus).
  - `node docs/screens/uhr40.mjs` spielt 40 Tage mit gestellter Uhr (Kuala Lumpur und Berlin) und vergleicht Karte „Heute“, Runden und Fächer mit der Erwartung aus `test/repeat.sim.test.js`.
  - `node docs/screens/vorschlag.mjs` (seit Welle 15 E) prüft den Vorschlag der Lehrkraft in Chromium, WebKit und Gecko bei 320 und 420 px: Häkchen auf „Für Lehrkräfte“, Link öffnen, „Übernehmen“, Häkchen ändern, „Vorschlag deiner Lehrkraft zurückholen“, „Nicht übernehmen“, Jahrgang entfernen; seit Welle 15 H je Motor auch die Seite „Für Lehrkräfte“ bei 320 bis 414 px (nie breiter als das Fenster) und die Dialoge zum Link bei 320 × 568 und 320 × 640 (beide Knöpfe ohne Rollen zu sehen); seit Welle Kadenz gehören zur längsten Auswahl auf „Für Lehrkräfte“ auch alle 41 Häkchen der Karte „Vorschlag zum Wiederholen“; `ueberlauf.mjs` misst dazu die längsten Texte (`NUR_VORSCHLAG=1` nur diese Zustände).
  - `node docs/screens/mebis.mjs` prüft das mebis-Lernpaket in Chromium, WebKit und Gecko (`ENGINE=…` wählt): Download auf „Für Lehrkräfte“, ZIP prüfen und entpacken, in einem Ersatz-Moodle-Rahmen spielen, neu laden, großer und kaputter Stand, `localStorage` bleibt leer, 320/420 px ohne Überlauf.
  - `node docs/screens/pruefung.mjs` legt Bildschirmfotos aller Ansichten (420 px hell, 320 px dunkel) für eine Prüfung in `/tmp/notenheld-pruefung-wkadenz/` ab (seit Welle Kadenz; dazu die Szene „kadenz“: Reiter „Kadenz“ und jede Stufe des Pakets mit 2, 4 und 7 Vorzeichen), mit `index.md`.
  - Die Browser-Skripte setzen seit Welle 14 die „Hörprobe“ ein: einen Ersatz für Web Audio, der jeden geplanten Ton und Klick mitschreibt und mit dem vergleicht, was die Aufgabe spielen soll. Wie es wirklich klingt (Lautstärke, Klick, Tempo, Handy-Lautsprecher), zeigt nur ein Test am Gerät. Die Spielstände darin sind vorbereitet, ihre Zahlen erfunden.
  - `node docs/screens/vergleich.mjs <Commit>` (ohne Browser und Server) spielt jede Stufe im alten und im neuen Stand mit festem Zufall durch und meldet jeden Unterschied – für Änderungen an gemeinsamem Code, die das Verhalten nicht ändern sollen. Mit `--umbenannt` (seit Welle 16) spielt es umbenannte Stufen (Tabelle `RENAMED_SCHRITTE`) unter ihrer alten ID und Nummer.
- Beim Entwickeln hilft in Chrome DevTools unter Application → Service Workers „Update on reload“, damit Änderungen sofort sichtbar sind.
- Die Icons in `icons/` sind aus einem Bild im Aquarell-Stil erzeugt, das Sandra Störkel mit Apple Image Playground erstellt hat (KI-generiert) (Violinschlüssel auf Blau, Grün und Gelb). Beim maskierbaren Icon liegt der Schlüssel ganz im sicheren Kreis, der Rand ist mit den verwischten Farben des Bildes aufgefüllt. Nachweise: [THIRD_PARTY.md](THIRD_PARTY.md).

## Online-Version

Jeder Push auf `main` veröffentlicht die App über GitHub Pages (Workflow in `.github/workflows/pages.yml`). Dafür einmalig in den Repo-Einstellungen unter **Settings → Pages** als Source „GitHub Actions“ wählen.

## Für Lehrkräfte

Unter https://sandrastoerkel.github.io/notenlernapp/#lehrkraft erzeugen Sie einen Link und einen QR-Code für Ihre Klasse (erreichbar auch über den Textlink „Für Lehrkräfte“ am Ende der Statistik). Sie wählen den Jahrgang (5 bis 13), wahlweise „Musisches Gymnasium“, je Paket, bis zu welcher Stufe es „dran“ ist, und die Tonarten für Stufendreiklänge und Dominantseptakkord (Stufen 9 bis 16 von „Dreiklänge“, „bis 2 Vorzeichen“ bis „bis 7 Vorzeichen“, vorbelegt „bis 4 Vorzeichen“; seit Welle Kadenz gilt die Auswahl ebenso für alle Stufen von „Kadenz und Akkordsymbole“); vorbelegt ist eine Voreinstellung angelehnt an den LehrplanPLUS (Gymnasium Bayern, Musik); einiges steht dort nicht wörtlich, die Auswahl lässt sich anpassen. Den QR-Code können Sie für Tafel oder Beamer groß zeigen. Die Schülerinnen und Schüler öffnen den Link oder scannen den Code und bestätigen einmal. Danach ordnet die Startseite in „Jetzt dran“, „Schon dran gewesen“ und „Darüber hinaus“, und alles bis „dran“ ist sofort offen; darüber hinaus gilt weiter „frei ab 8 von 10“. Es wird nichts gesperrt, der Fortschritt bleibt, und was einmal offen war, bleibt offen – auch wenn ein späterer Link den Jahrgang senkt oder entfernt. Ein zweiter Link samt QR-Code entfernt den Jahrgang wieder, ebenfalls nach einer Bestätigung. In der App selbst lässt sich der Jahrgang nicht ändern.

Seit Welle 15 E können Sie außerdem einen Vorschlag zum Wiederholen mitgeben (Karte „Vorschlag zum Wiederholen“, zur Wahl stehen die Stufen ohne Hilfen). Nach dem Bestätigen sind diese Stufen bei „Wiederholen nach Stoff“ angehakt. Es bleibt ein Vorschlag: Jede Schülerin und jeder Schüler kann die Auswahl ändern und Ihren Vorschlag mit einem Knopf zurückholen. Der Vorschlag öffnet und sperrt nichts; eine Stufe, die auf einem Gerät noch nicht offen ist, kommt dort erst in die Runde, wenn sie offen ist. Ein neuer Link ohne Vorschlag oder der Link zum Entfernen des Jahrgangs nimmt den Vorschlag zurück; die Häkchen der Schülerinnen und Schüler bleiben. Weichen Sie in vielen Paketen von der Voreinstellung ab und schlagen viele Pakete vor, passt der Link nicht mehr in einen QR-Code; dann geben Sie ihn als Text weiter (er funktioniert trotzdem). Auf einem Gerät, das die App schon vor diesem Update geöffnet hat, meldet ein Link mit Vorschlag – und seit Welle Kadenz auch ein Link mit eigener Auswahl bei „Kadenz und Akkordsymbole“ (`dran=kadenz:n`) – womöglich zuerst „Dieser Link funktioniert hier nicht.“; dann in der Leiste „Neue Version verfügbar“ auf „Neu laden“ tippen und den Link noch einmal öffnen.

Seit Welle Kadenz gibt es das Paket „Kadenz und Akkordsymbole“ (vorbelegt: Jahrgang 5 und 6 nichts, ab Jahrgang 7 alle acht Stufen; angelehnt an den LehrplanPLUS, Musik 7). Ein schon bestätigter Link von vor diesem Update fragt nicht noch einmal nach; für „Kadenz und Akkordsymbole“ gilt dann die Voreinstellung des Jahrgangs.

Seit Welle 14 gibt es das Paket „Hören“ (vorbelegt: Jahrgang 5 bis Stufe 4, ab Jahrgang 6 alle zehn Stufen). Hören braucht Ton, am besten mit Kopfhörern. Wer nicht hören kann, überspringt diese Stufen; nichts anderes hängt davon ab. Ein schon bestätigter Link von vor diesem Update fragt nicht noch einmal nach; für „Hören“ gilt dann die Voreinstellung des Jahrgangs.

Seit „Noten lesen“ 15 statt 8 Stufen hat (Welle 12): Wenn Sie vor diesem Update einen Link mit eigener Auswahl bei „Noten lesen“ erzeugt haben, erzeugen Sie bitte einen neuen. Der alte Link liest die Zahl nach den neuen Nummern und öffnet dort womöglich weniger Stufen als gemeint.

Seit „Dreiklänge“ 16 statt 6 Stufen hat (Welle 13): Alte Links mit eigener Auswahl bei „Dreiklänge und Quintenzirkel“ (`dran=akkorde:…`) werden in die Stufen des neuen Pakets umgerechnet (z. B. bis „Umkehrungen“ → bis Stufe 8 „Grundton bestimmen ohne Hilfen“, weil die Umkehrungen jetzt vor dem Grundton kommen). Ein Gerät, auf dem schon ein Jahrgang ab 7 mit der Voreinstellung gespeichert ist, bekommt beim Update die neue Voreinstellung (bis zum Dominantseptakkord, im Musischen Gymnasium mit seinen Umkehrungen).

Datenschutz: Der Link enthält nur den Jahrgang, die Auswahl der Stufen, die Auswahl der Tonarten und Ihren Vorschlag zum Wiederholen, keine Namen und keine Ergebnisse. Der QR-Code entsteht im Gerät, ohne Netz; nichts verlässt das Gerät, und die Seite „Für Lehrkräfte“ ändert auf dem eigenen Gerät nichts. Der Link ist eine Adresse, kein Schloss: Wer ihn kennt, kann ihn öffnen, und wer die Seite „Für Lehrkräfte“ findet, kann sich auch selbst einen Link bauen. Ein echter Schutz ginge nur mit einem Server.

In mebis als Lernpaket (seit Welle 15 F): Auf derselben Seite lädt „Als mebis-Lernpaket herunterladen“ ein SCORM-Paket (ZIP, z. B. `notenheld-mebis-jahrgang-7.zip`) mit der Einstellung oben herunter. So legen Sie es an: Kurs → Bearbeiten einschalten → Material oder Aktivität anlegen → Lernpaket → Datei hineinziehen; Darstellung „Aktuelles Fenster“, „Neuen Versuch erzwingen“: Nein. mebis speichert dann den Fortschritt im Kurs, mit dem Konto der Schülerin oder des Schülers, auch auf einem anderen Gerät; im Speicher des Browsers legt das Paket den Fortschritt nicht ab. Notenheld gibt keine Bewertung an mebis; mebis legt für das Lernpaket trotzdem eine Bewertungsspalte an und trägt dort 0 ein, weil keine Punkte kommen – verbergen Sie das Element in „Bewertungen → Einrichtung“ oder setzen Sie beim Lernpaket die Bestmögliche Bewertung auf 0. Im Vorschau-Modus von Moodle wird nichts gespeichert. Der Test in einem echten mebis-Kurs steht noch aus.

Sicherungsdatei (Reiter „Sichern“, „Fortschritt sichern“): Sie enthält den Fortschritt (Sterne und Runden je Stufe, Statistik je Aufgabe, Wiederholungskasten, Übungstage), die eigenen Merksprüche, die Einstellungen, den Jahrgang aus Ihrem Link und den Zeitpunkt der Sicherung, keinen Namen und keine Kennung. Sie verlässt das Gerät nur, wenn das Kind sie selbst speichert oder teilt. Die App bewertet nichts und meldet nichts an Sie; eine Sicherung (auch eine weitergegebene) ist kein Leistungsnachweis.

## Screenshots

Smartphone-Breite (420 px), helles Farbschema. Die dunklen Fassungen liegen daneben in `docs/screens/` (`*-dunkel.png`). Die Bilder zeigen einen vorbereiteten Beispiel-Spielstand (Jahrgang 6, zwei Stufen zum Wiederholen fällig, Uhr fest auf den 26.11.2026); alle Zahlen darin (XP, Serie, Sterne, Trefferquoten) sind erfunden. Neu erzeugen mit `node docs/screens/screenshots.mjs` bei laufendem Server (braucht Playwright, siehe Kopf des Skripts; keine Abhängigkeit der App).

| Start | Üben | Lernen | Blitz | Statistik | Sichern |
| ----- | ---- | ------ | ----- | --------- | ------- |
| ![Start](docs/screens/start-hell.png) | ![Üben](docs/screens/ueben-hell.png) | ![Lernen](docs/screens/lernen-hell.png) | ![Blitz](docs/screens/blitz-hell.png) | ![Statistik](docs/screens/statistik-hell.png) | ![Sichern](docs/screens/sichern-hell.png) |

## Bereiche

| Bereich    | Inhalt                                                                                  |
| ---------- | --------------------------------------------------------------------------------------- |
| Start      | Karte „Heute“ (Wiederholung oder „Weiter üben“), Tagesserie, XP, Pakete und Stufen; mit Jahrgang „Jetzt dran“, „Schon dran gewesen“, „Darüber hinaus“ |
| Üben       | Zehn Aufgaben pro Runde, Eingabe über Buchstaben, Namen, Auswahlknöpfe oder Klaviatur, Ton, Sterne; „Dafür brauchst du: …“ und „Grundlagen wiederholen“ (6 Aufgaben); Runde „Wiederholen“ (10 Aufgaben aus bis zu drei Stufen); „Wiederholen nach Stoff“ (selbst gewählte Stufen, seit Welle 15 C) |
| Lernen     | Reiter je Inhalt (Tonhöhen, Notenwerte, Takt, Tonschritte, Intervalle, Tonleitern, Dreiklänge, Kadenz, Hören), Notenzeile zum Antippen, Lerntafeln, Merksprüche (wählbar oder eigener Spruch) |
| Blitz      | 60 Sekunden, beide Schlüssel, Serienbonus, Rekord                                       |
| Statistik  | Schwache Stellen, Notenkarte, Sterne und Fach im Wiederholungskasten je Stufe, Fortschritt zurücksetzen, Jahrgang, Textlink „Für Lehrkräfte“ |
| Sichern    | „Fortschritt sichern“: Sicherung als Datei speichern und laden (seit Welle 15 D, eigener Reiter seit Welle 15 G), auf iPhone/iPad in Safari der Tipp „Zum Home-Bildschirm“ |

## Stufen

1. Violinschlüssel, Linien (E G H D F) – mit Hilfen
2. Violinschlüssel, Zwischenräume (F A C E) – mit Hilfen
3. Violinschlüssel, Linien und Zwischenräume
4. Violinschlüssel, über und unter der Zeile (d', c', g'', a'') – mit Hilfen
5. Violinschlüssel mit Hilfslinien (c' bis a'')
6. Bassschlüssel, Linien (G H D F A) – mit Hilfen
7. Bassschlüssel, Zwischenräume (A C E G) – mit Hilfen
8. Bassschlüssel, Linien und Zwischenräume
9. Bassschlüssel, über und unter der Zeile (F, E, h, c') – mit Hilfen
10. Bassschlüssel mit Hilfslinien (E bis c')
11. Vorzeichen ♯ und ♭ im Violinschlüssel – mit Hilfen
12. Vorzeichen im Violinschlüssel ohne Hilfen
13. Vorzeichen ♯ und ♭ im Bassschlüssel – mit Hilfen
14. Vorzeichen im Bassschlüssel ohne Hilfen
15. Alles gemischt

Das sind die Stufen von „Noten lesen“ (seit Welle 12; vorher 8). Die Stufen mit Hilfen fragen in zwei Schritten: erst die Lage (Linie bzw. Zwischenraum von unten), dann den Namen; über und unter der Zeile erst den Bezugston (die nächstgelegene Linie der Zeile), dann zählen; mit Vorzeichen erst den Stammton, dann den ganzen Namen. Die Pakete stehen in dieser Reihenfolge (Startseite, „Lernen“, Statistik):

1. **Noten lesen** (15 Stufen, oben; immer erst mit Hilfen – Merkleiste mit Merkspruch, Namensleiste, Vorzeichen-Regel – dann ohne; drei Vorführungen als Lerntafeln)
2. **Notenwerte und Pausen** (10 Stufen: Notenwerte, Pausen, Dauer in Schlägen, Punktierungen, Takt füllen; immer erst mit Hilfen – Merkmale, Notenwert-Pyramide, Zählleiste – dann ohne; drei Vorführungen als Lerntafeln)
3. **Ganz- und Halbtonschritte** (3 Stufen, seit Welle 16, kurz „Tonschritte“: Ganz- und Halbtonschritte in C-Dur, Bauplan der Dur-Tonleiter, ohne Hilfen – bis Welle 15 die ersten drei Stufen von „Tonleitern“; Grundlage für Intervalle 3 und 4, Tonleitern und Hören; Lerntafeln „Bauplan Dur“ je Schlüssel)
4. **Intervalle** (10 Stufen: erst nur die Zahl, dann Grob- und Feinbestimmung – rein/klein/groß und vermindert/übermäßig in zwei Schritten, abwärts, bauen, Fehler finden; Stufe 1, 3, 5 und 8 mit aufklappbaren Hilfen: Klaviatur und Tabelle)
5. **Tonleitern** (10 Stufen, bis Welle 15 13: welcher Ton fehlt, welcher Ton passt nicht, Vorzeichen, Tonart aus den Vorzeichen, parallele Molltonart; immer erst mit Hilfen – Klaviatur, Bauplan-Leiste bzw. Quintenzirkel – dann ohne; drei Vorführungen als Lerntafeln)
6. **Dreiklänge** (16 Stufen, seit Welle 13: Dur oder Moll, vier Dreiklangstypen, Umkehrungen, Grundton bestimmen, Stufendreiklänge in Dur, Dominantseptakkord aufbauen, „Welcher Ton fehlt?“, Akkordsymbol und Tonart, Umkehrungen des Dominantseptakkords; immer erst mit Hilfen in zwei Schritten – Terzen, Terzenreihe, Stellungen, Stufen, Akkordsymbole – dann ohne; die Stufen 9 bis 16 in den Tonarten der Auswahl der Lehrkraft, ohne Auswahl bis 4 Vorzeichen; sieben Vorführungen und acht Lerntafeln je Schlüssel, dazu der Quintenzirkel)
7. **Kadenz und Akkordsymbole** (8 Stufen, seit Welle Kadenz, kurz „Kadenz“: Akkordsymbole Dur und Moll, die Terz zum Akkordsymbol, Haupt- und Nebenstufen als Akkordsymbol, Kadenz I – IV – V – I; immer erst mit Hilfen in zwei Schritten – Klaviatur, Akkordsymbol, Terz, Haupt- und Nebenstufen, Kadenz – dann ohne; alle Stufen in den Tonarten der Auswahl der Lehrkraft, ohne Auswahl bis 4 Vorzeichen; Lerntafeln im Reiter „Kadenz“)
8. **Hören** (10 Stufen, seit Welle 14: Ganz- oder Halbtonschritt, Rhythmus hören, Intervalle bis zur Quinte, groß/klein/rein, Dur oder Moll; erst hören, dann antworten, danach erscheinen die Noten; immer erst mit Hilfen – Hörbeispiele, Zählleiste, Tabellen – und bei Rhythmus, Intervall und Dur/Moll in zwei Schritten, dann ohne; drei Vorführungen und sieben Lerntafeln; braucht Ton, am besten mit Kopfhörern – nichts anderes hängt davon ab)

Seit Welle 11 stehen die Intervalle vor den Tonleitern.

Eine Stufe öffnet sich, sobald in der vorherigen mindestens 8 von 10 Aufgaben richtig waren. Mit einem Jahrgang über den Link der Lehrkraft ist alles bis „dran“ sofort offen. Zum Ausprobieren gibt es auf der Startseite „Alle Stufen öffnen (Demo)“.

## Tastatur

`C` `D` `E` `F` `G` `A` `H` antworten sofort. In „Noten lesen“ wählen `1` bis `5` die Linie bzw. `1` bis `4` den Zwischenraum. Bei der Grobbestimmung (Paket „Intervalle“) wählen `1` bis `8` Prime bis Oktave. In den Hörstufen wählen die Ziffern die Antwortknöpfe, `W` spielt die Aufgabe noch einmal. In Stufen mit Vorzeichen tippst du den ganzen Namen (`fis`, `es`, `b` …) und bestätigst mit `Enter`; `Backspace` löscht ein Zeichen, `Esc` leert die Eingabe. Auf dem Bildschirm stehen dort alle 21 Namen von C bis B in drei Reihen.

## Technik

- Reines HTML, CSS und JavaScript, keine Abhängigkeiten, kein Build.
- Der Code ist in ES-Module aufgeteilt: `src/music.js` (Notenmodell), `src/staff.js` (SVG-Zeichner), `src/store.js` (Fortschritt), `src/sprueche.js` (Merksprüche), `src/engine.js` (Rundenablauf, auch gemischte Runden), `src/repeat.js` (Wiederholung über Tage, Voraussetzungen), `src/klasse.js` (Jahrgang über den Lehrkraft-Link), `src/sicherung.js` (Sicherungsdatei, Tipp „Zum Home-Bildschirm“), `src/zip.js`, `src/scorm.js`, `src/mebis-paket.js` (mebis-Lernpaket: ZIP, SCORM-Schnittstelle, Paket), `src/qr.js` (QR-Code, im Gerät erzeugt), `src/chord.js` (Notensatz der Akkorde), `src/packs/` (Themenpakete), `src/views/` (die sechs Bereiche und die Seite „Für Lehrkräfte“), `src/app.js` (Verdrahtung). Styles in `css/style.css`. Details in [docs/ARCHITEKTUR.md](docs/ARCHITEKTUR.md).
- Tests mit dem eingebauten Test-Runner von Node: `npm test` (ohne npm: `node --test "test/**/*.test.js"`).
- Notenzeile, Noten und Klaviatur werden als SVG gezeichnet.
- Töne entstehen per Web Audio API (keine Audiodateien).
- Violinschlüssel aus der Schrift „Noto Music“ (selbst gehostet in `fonts/`), Bassschlüssel als Umriss aus „Bravura“ (OFL, `fonts/OFL-Bravura.txt`). Nachweise in [THIRD_PARTY.md](THIRD_PARTY.md).
- Fortschritt liegt in `localStorage` unter dem Schlüssel `notenheld.v2` (seit Welle 11 auch Karteikasten und Jahrgang, ohne neuen Schlüssel). Ältere Daten unter `notenheld.v1` werden beim ersten Start automatisch übernommen (der alte Eintrag bleibt unverändert liegen). Im mebis-Lernpaket (seit Welle 15 F) liegt der Fortschritt statt dessen in mebis (`cmi.suspend_data`), `localStorage` bleibt dort unberührt.

## Weiterarbeiten

- [docs/KONZEPT.md](docs/KONZEPT.md): Zielgruppe, Didaktik, Ausbau-Ideen
- [docs/ARCHITEKTUR.md](docs/ARCHITEKTUR.md): Zielstruktur in Modulen, Paket-Schnittstelle
- [docs/PLAN.md](docs/PLAN.md): Arbeitspakete und Wellen (zuletzt Welle Kadenz „Kadenz + Akkordsymbole“, live seit 19.12.2026) mit Feinplan, Umsetzung und Prüfung
- `CLAUDE.md`: Regeln für Claude Code im Projekt
