# Notenheld – Abschlussbericht Urlaubs-Lauf (10.12.–26.12.2026)

- **Datum:** 27.12.2026
- **Erstellt vom Abschluss-Lauf (Claude), ohne Änderung am App-Code.** Kein Commit und kein Push durch diesen Lauf; die Datei liegt nur im Arbeitsbaum des Zweigs `urlaub`.
- **Quellen:** `URLAUB/AUFTRAG.md`, `URLAUB/STATUS.md`, `URLAUB/FRAGEN.md`, `URLAUB/NACHPRUEFUNG.md`, `URLAUB/berichte/*` (Zweig `urlaub`, Kopf ca76e01); git-Stände `origin/main` und `origin/welle-*` (gelesen am 27.12.2026); `docs/PLAN.md` (Stand `origin/welle-liedanfaenge`); `LESSONS.md` (Diff ae17ffc..`origin/main`); App-Texte aus `git diff ae17ffc..origin/main` und `origin/main..origin/welle-liedanfaenge` (Dateien `src/**`, `index.html`).
- Unbekanntes steht als **[OFFEN]**. Zahlen nur aus den genannten Dateien.

---

## 1. Stand 10.12.2026 gegen jetzt

### Beim Start (10.12.2026)
- Live: `main` **ae17ffc** (Commit 10.12.2026 13:48 KL) – Welle 15 F (mebis-Lernpaket) + Korrektur iPhone, Cache **`notenheld-v0.2.0-23`** (aus `sw.js` in ae17ffc gelesen), 1160 Tests (Zahl aus `AUFTRAG.md`, dort aus `HANDOFF.md`).
- Gegenprobe: `git log origin/main --until=2026-12-10T00:00 -1` liefert 9ebe86f (09.12.2026, nur PLAN/HANDOFF); ae17ffc kam am 10.12. vor dem Start dazu (`AUFTRAG.md` „Stand beim Start … 10.12.2026, 15:00 KL“). Maßgeblich ist ae17ffc.
- Arbeitszweig beim Start: `welle-15g` f4349ad (Reiter „Sichern“, nicht geprüft, nicht live).
- Pakete live: Noten lesen, Notenwerte und Pausen, Intervalle, Tonleitern, Dreiklänge, Hören (`CLAUDE.md` „Stand“).

### Jetzt (27.12.2026)
- Live: `main` **684f0bf** (25.12.2026, Welle „Hören 2“), Cache **`notenheld-v0.2.0-29`** (aus `sw.js` gelesen; live bestätigt im Bericht `2026-12-25_Lauf_WelleHoeren2_live.md`: „live `sw.js` = `notenheld-v0.2.0-29` (HTTP 200)“).
- 185 Commits von ae17ffc bis 684f0bf (`git rev-list --count`).
- Pakete live (9): Noten lesen, Notenwerte und Pausen, **Ganz- und Halbtonschritte** (neu, Welle 16), Intervalle, Tonleitern (jetzt 10 Stufen), Dreiklänge, **Kadenz und Akkordsymbole** (neu), Hören, **Hören 2** (neu). 90 Stufen, 45 im Kasten (`CLAUDE.md` „Stand“, „aus dem Code nachgezählt 25.12.2026“).
- Neu live außerdem: Reiter „Sichern“ (15 G), Lehrkraft-Link mit Vorschlag zum Wiederholen `&stoff=` (15 E), CSS-Paket WebKit-Breite und feste Knopfzeile im Dialog (15 H), Leitton-Hilfe in Dreiklänge 13 und Satz „B für H“ (Welle Kadenz AP 3).
- `SICHERUNG_FORMAT` live: 3 (ab Welle 15 E). Auf `welle-liedanfaenge`: 4 (nicht live).

### Zweige (`origin`, gelesen 27.12.2026)
- `welle-15g` ce18ffd – ganz in `main`
- `welle-16` cd64699 – ganz in `main`
- `welle-15e` 1d9a3c3 – ganz in `main`
- `welle-15h-css` e933afe – ganz in `main`
- `welle-kadenz` 94c6d11 – ganz in `main`
- `welle-hoeren2` 684f0bf – ganz in `main` (= live)
- `welle-liedanfaenge` **cd2fb25** – **nicht live**, 15 Commits vor `main`; Plan + AP 1–3 fertig, AP 4–6 fehlen (Einhängen, Skripte/Cache -30/Doku, Läufe/Bilder/Hörprobe). Das Modul `src/packs/hoeren-lieder.js` ist noch nicht eingehängt, also in der App nicht sichtbar.
- `urlaub` ca76e01 (26.12.2026 20:48 KL)
- Die sechs ganz in `main` enthaltenen Zweige sind nicht gelöscht: Löschversuche scheiterten (`git push --delete` ohne Wirkung, API „HTTP 403“; Bericht `2026-12-13_Lauf_Welle16_live.md`) [OFFEN].

### Was auf Sandra wartet
- Welle „Liedanfänge“ AP 4–6 und Push auf `main`: Der Auftrag endete am 26.12.2026, 24:00 KL; Bauen/Pushen nur mit Sandras Ja (`STATUS.md` „Jetzt dran“).
- Nachprüf-Liste (Abschnitt 4), offene Fragen (Abschnitt 5), Regelvorschläge (Abschnitt 9).

---

## 2. Erledigte Arbeitspakete

Format: Welle/AP – Commits – Datum – Prüfung (wer, Urteil). Quelle: `STATUS.md`, Einzelheiten im genannten Bericht.

### Welle 15 G „Sichern“ (live seit 12.12.2026, Cache -24)
- Abschluss (C1-Test geschärft) – 7ebde09 – 10.12. – Fable **A0 B0 C8** (`2026-12-10_Pruefung_Fable_Welle15G.md`)
- Push `main` ae17ffc..ce18ffd – 12.12. 00:25 KL – keine neue Prüfung (A0 B0 aus Lauf 2). Erster Push am 10.12. vom Berechtigungssystem abgelehnt.

### Welle 16 „Ganz- und Halbtonschritte vor Intervalle 3“ (live seit 13.12.2026, Cache -25)
- AP 0 Plan – 9eb2ff1, 17fa045, 482deda, a9253d7, 1a17741 – 12.12. – Fable-Planprüfung A0 B3 C6 → Nachprüfung **A0 B0 C2**
- AP 1 Bau – 5aac0a1, 9f5a25c, 0dada3d, Nacharbeit 4d9521f, 8e71cba – 12.12. – Fable **A0 B1 C5** (B1 behoben)
- AP 2 Umstellung/Sicherung – ad1a43f, c1e95ed, 666e007, d4f867c, e9ee937, Nacharbeit 9a7419b, eee7414 – 12.12. – Fable **A0 B1 C4** (B1 behoben)
- AP 3 Skripte/Vergleich/Doku – 73808e6, 9a4e76b, 2b7b94d, 15cb281 – 13.12. – Fable **A0 B0 C5**
- Gesamtprüfung + live – cb9eba5, 00fd8ab, 385aee6, cd64699 – 13.12. – Fable gesamt **A0 B0 C5**, 36/36 Mutationen rot; `main` ce18ffd..cd64699

### Welle 15 E „Lehrkraft-Link Wiederholen nach Stoff“ (live seit 14.12.2026, Cache -26)
- AP 0 Plan – 2a5bb1c, e28e49b – 13.12. – Planprüfung Opus **A0 B3 C8** → eingearbeitet
- AP 1 Kern – a999211, 7f07014, 422a464, 24ba5aa, 7c45fc8, 37b852c – 13.12. – Fable **A0 B1 C6** (B1 behoben)
- AP 2 Seite „Für Lehrkräfte“ – 2fab7f8, 3de0b5b, 558d8b1, ffb899b, 8e847cd – 14.12. – Fable **A0 B2 C7** (B behoben)
- AP 3 Karte der Schülerin und Dialog – be93979, 27a6dfc, 8dcda22, c4d6bcc, ee8e360, 11faa58, 0f48583 – 14.12. – Fable **A0 B1 C8** → Nachprüfung **A0 B0**
- AP 4 Skripte, Läufe, Doku, Cache – fdb012f, 11127d2, 721b5b9, 9e060f6, 925e240, 490e1d6, f45a81b, 25eef45, b513e70, 85cd496 – 14.12. – Fable **A0 B1 C8** → Nachprüfung **A0 B0**
- Gesamtprüfung + live – cb2bcce, 428e05c, 025bed1, 879b054, 48ff3b2, 1d9a3c3 – 14.12. – Fable gesamt **A0 B0 C7**, 47/49 Mutationen rot (2 gleichwertig); `main` cd64699..1d9a3c3

### Welle 15 H „CSS-Paket Für Lehrkräfte (WebKit) + Dialog-Knöpfe“ (live seit 15.12.2026, Cache -27)
- Bau – 51f90c6, adbd754, 26aa56a, f28b155, 10054b4 – 15.12. – **Opus ersatzweise A0 B0 C5** (Fable im Limit; „Fable prüft nach“ [OFFEN])
- live – 7ce6d47, 15bfab7, e933afe – 15.12. – keine neue Prüfung; `main` 1d9a3c3..e933afe

### Welle „Kadenz + Akkordsymbole“ (live seit 19.12.2026, Cache -28)
- AP 0 Plan – e4cd81c, 5aefe9a, 5b08dd1 – 15.12. – Plan und Planprüfung **Opus ersatzweise** A0 B3 C11 → Nachprüfung A0 B1 C1 → eingearbeitet
- AP 1 Klang nacheinander + Kadenz-Zeile – ac82c57, 0873166, 812f126, 39c22ec, f9b787e – 15.12. – **Opus ersatzweise A0 B1 C3** (behoben)
- AP 2 Rechenkern – d53b836, 3339e96, 4fc6a89, 194b233, 9f003d7 – 16.12. – **Opus ersatzweise A0 B1 C2** (behoben)
- AP 3 Leitton-Hilfe + „B für H“ – e5bf009, 628dcc2, 8d9a616 – 16.12. – **Opus ersatzweise A0 B1 C5**
- AP 4 Hilfen, Vorführungen, Lerntafeln – de7338e, 74e3bfe, 20654d6, fe9d26a, 81248a6 – 16.12. – **Opus ersatzweise A0 B0 C4**
- AP 5 Stufen – 69a3200, a7bad5b, f600c5d, 834a8e1, 5843061, 4f08796 – 16./17.12. – **Opus ersatzweise A0 B3 C5** (B nachgearbeitet)
- AP 6 Einbindung – b3524ee, 8cda8c6, 3f03a2f, bab86cd – 17.12. – **Opus ersatzweise A0 B0 C4**
- AP 7a Skripte, Cache, Doku – eb21a14, 0f59776, 8d64e51, 5db05ed, b5dd4ef, a65cdbb, 9dadde1, b49b71d – 17.12. – **Opus ersatzweise A0 B3 C5** (B behoben)
- AP 7b Läufe und Bilder – 922c154, 592e782, dfa59ff, ef63721 – 18.12. – Fable **A0 B2 C7** (B1 behoben, B2 → Korrektur-AP)
- Korrektur-AP – 776c3c8, 9db536e, cb0ae48, 3ee97c7, c5cff71 – 19.12. – Fable **A0 B0 C5**
- Gesamtprüfung + live – f451c8f, bf7763e, 7b77cea … de60fab, 94c6d11 – 19.12. – Fable gesamt **A0 B1 C9** → Nachprüfung **A0 B0 C3**; `main` e933afe..94c6d11

### Welle „Hören 2“ (live seit 25.12.2026, Cache -29)
- AP 0 Plan (Fable) – 72e40a3, db9bbdc, e794081 – 19.12. – Planprüfung Opus A0 B3 C4 → Nachprüfung A0 B1 C3 → eingearbeitet
- AP 1 Engine – da837f6, ae23326, 4a6e9a8, a084ed1, aec8d12 – 19.12. – Fable **A0 B0 C4**
- AP 2 Rechenkern und Messung – ba6e6ad, 84d305f, 4d08f4c – 20.12. – Fable **A0 B0 C6**
- AP 3a Hilfen – ebaf51b, 5cee333, d8f9a2c – 20.12. – Fable **A0 B1 C7** (B1 behoben)
- AP 3b Vorführungen und Lerntafeln – 2ad8331, 2e878f8, a4eaf38 – 20.12. – Fable **A0 B3 C4** (B behoben)
- AP 4 Stufen – 8d357d9, 5e6d511, fc6e17e, 481f6d5 – 20.12. – Fable **A0 B1 C5** (B1 behoben)
- AP 5a Registrierung, Jahrgang – 65e7f77, a4715e8, 12f3d72 – 21.12. – Fable **A0 B0 C4**
- AP 5b „Für Lehrkräfte“, Zusagen – d84cc84, 2b79f71, 4d9eeb1, bed881b, 4323cec – 21.12. – Fable **A0 B0 C4**
- AP 6a Skripte, Cache, Doku – 17d4559, 24031f6, 62c5466, 85cbd7e, a685086 – 21.12. – Fable **A0 B1 C6** (B1 behoben)
- AP 6b Läufe, Bilder, Hörprobe – 2386155, f10e9d3, ac858d4, dd6a632 – 21./22.12. – Fable **A0 B2 C11** → Korrektur-AP 6c
- Korrektur-AP 6c Texte der Startkarten – 9764007, 66619c0, a711030, 329aa1e – 22.12. – **Opus ersatzweise A0 B0 C5** (von der Fable-Gesamtprüfung mit abgedeckt, `NACHPRUEFUNG.md`)
- 23.12.: Lauf abgebrochen (Kontingent), nichts gebaut.
- Gesamtprüfung + live – 4871ff5, f11ef26, 684f0bf – 25.12. – Fable gesamt **A0 B1 C11** → Nachprüfung **A0 B0 C2**; `main` 94c6d11..684f0bf

### Welle „Liedanfänge“ (nicht live, Zweig `welle-liedanfaenge`)
- AP 0 Plan (Fable) – 3bfe01d, dd2e777, 3137ad6 – 26.12. – Planprüfung Opus **A0 B5 C11** → Nachprüfung **A0 B1 C3** → eingearbeitet, nicht erneut geprüft
- AP 1 Daten und Quellen – 9660b62, 905df7b, e76638e – 26.12. – Fable **A0 B1 C6** → Nachprüfung (im Lauf AP 2) **A0 B0 C2**
- AP 2 Spielstand-Feld `lieder` und Sicherung – 97ab336, df34049, edbc125, 7da42e3 – 26.12. – Fable **A0 B0 C6** (C5 offen) → Nachprüfung (im Lauf AP 3) **A0 B0 C3**
- AP 3 Lerntafel und Block als HTML – ba31e9a, fc658d3, 68ebccf, 955b2ff, cd2fb25 – 26.12. – Fable **A0 B0 C7** → Korrektur 955b2ff **nicht erneut geprüft**
- Nicht gebaut: AP 4 „Einhängen“, AP 5, AP 6.

### Nicht gebaut aus der Reihenfolge des Auftrags
- Punkt 6 „Liedanfänge“: nur bis AP 3 (siehe oben).
- Bleibt laut Auftrag für nach dem Urlaub: Kollegentest in mebis, Android-Hörprobe, iPhone-Nachtest.

---

## 3. Neue App-Texte wörtlich

Gewonnen aus den String-Konstanten im Code (`git diff ae17ffc..origin/main` bzw. `origin/main..origin/welle-liedanfaenge`, Dateien `src/**`, `index.html`). `${…}` = Einsetzung aus dem Code (Tonart, Symbol, Zahl). Weggelassen: reine HTML-/SVG-Bausteine, CSS-Selektoren, interne Fehlermeldungen (z. B. „Ungültiger Vorschlag“, „Akkordsymbol nur für Dur und Moll:“), Kommentare. Unsichtbare Zeichen (geschütztes Leerzeichen, weiches Trennzeichen, U+2060) sind als normale Leerzeichen bzw. weggelassen wiedergegeben. Alle Texte sind laut Auftrag **Entwürfe** („nach Rückkehr von Sandra prüfen“); die Listen je Welle stehen auch in `docs/PLAN.md` („Texte – Entwurf“).

### 3.1 Live – Welle 15 G (Reiter „Sichern“)
- Reiter / Oberzeile: „Sichern“ (Überschrift „Fortschritt sichern“ stand vorher in der Statistik, Text unverändert umgezogen)
- „Für Lehrkräfte“, Karte mebis, geändert: „So geht es: Kurs → Bearbeiten einschalten → Material oder Aktivität anlegen → Lernpaket → Datei hineinziehen. Darstellung „Aktuelles Fenster“, „Neuen Versuch erzwingen“: Nein. Notenheld gibt keine Bewertung an mebis. **mebis zeigt trotzdem eine Bewertungsspalte mit 0 – bitte verbergen Sie sie in den Bewertungen.** Der Stand bleibt, solange der Kurs ihn aufbewahrt (meist bis zum Schuljahresende) – zusätzlich kann jede Schülerin und jeder Schüler eine Sicherung als Datei speichern.“ (fett = neu)
- Notenwerte: nach der punktierten Achtel entfällt der Satz „Zwei Achtel füllen einen Schlag.“ (Text gestrichen, kein neuer Text).

### 3.2 Live – Welle 16 (Paket „Ganz- und Halbtonschritte“)
- Paketname „Ganz- und Halbtonschritte“, Kurzname / Reiter „Tonschritte“, Untertitel „Ganzton, Halbton und der Bauplan der Dur-Tonleiter“
- Stufentitel und Hinweise wurden aus „Tonleitern“ 1–3 übernommen (Wortlaut gleich, `vergleich.mjs --umbenannt` 0 Unterschiede): „Ganz- und Halbtonschritte in C-Dur“, „Bauplan der Dur-Tonleiter“, „Ganz- und Halbtonschritte ohne Hilfen“, „Bauplan Dur“ sowie die Hinweise „In C-Dur liegen die Halbtonschritte zwischen e und f und zwischen h und c, …“, „Jede Dur-Tonleiter hat denselben Bauplan: Ganz – Ganz – Halb – Ganz – Ganz – Ganz – Halb. …“, „Jetzt alle neun Tonarten bis 4 Vorzeichen, …“
- Aus vorhandenen Mustern mit dem neuen Namen gebildet (Wortlaut aus `NACHPRUEFUNG.md`): „Ganz- und Halbtonschritte (Tonschritte 3)“ · „Tipp: „Ganz- und Halbtonschritte“ hast du in der App noch nicht geübt.“ · „Der zweite Schritt (Ganz- und Halbtonschritte) hat oft nicht geklappt. Das übst du in Tonschritte, Stufe 3.“ · Knopf „Tonschritte 2 mit Hilfen üben“ · Knopf „Tonschritte 3 öffnen“

### 3.3 Live – Welle 15 E (Vorschlag zum Wiederholen)
Seite „Für Lehrkräfte“ (Sie-Form):
- „Hier erzeugen Sie einen Link und einen QR-Code für Ihre Klasse. Die Schülerinnen und Schüler öffnen den Link oder scannen den Code und bestätigen einmal. Der Link enthält nur den Jahrgang, die Auswahl der Stufen, die Auswahl der Tonarten **und Ihren Vorschlag zum Wiederholen** – keine Namen, keine Ergebnisse. Nichts verlässt das Gerät. Auf diesem Gerät ändert sich durch diese Seite nichts.“ (fett = neu)
- Überschrift „Vorschlag zum Wiederholen“
- „Haken Sie an, was Ihre Klasse wiederholen soll. Bei „Wiederholen nach Stoff“ sind diese Stufen dann angehakt. Es bleibt ein Vorschlag: Jede Schülerin und jeder Schüler kann die Auswahl ändern und Ihren Vorschlag mit einem Knopf zurückholen.“
- „Zur Wahl stehen die Stufen ohne Hilfen. Der Vorschlag öffnet und sperrt nichts: Eine Stufe, die auf einem Gerät noch nicht offen ist, kommt dort erst in die Runde, wenn sie offen ist. Einen Vorschlag nehmen Sie zurück, indem Sie einen neuen Link ohne Vorschlag weitergeben.“
- „Kein Vorschlag“ · „1 Stufe im Vorschlag“ · „${n} Stufen im Vorschlag“ · „Vorschlag leeren“ · „alle ${Paket}“ · „${n} gewählt“ · „Stufe ${n} · ${Titel}“
- „Vorschlag zum Wiederholen: ${n} Stufe/Stufen“ (Linktext-Zeile)
- „Mit diesem Link entfernen die Schülerinnen und Schüler den Jahrgang wieder, ebenfalls nach einer Bestätigung. Der Fortschritt bleibt, es schließt sich nichts. **Auch Ihr Vorschlag zum Wiederholen entfällt; die Auswahl der Schülerinnen und Schüler bleibt.**“ (fett = neu)

Schülerin/Schüler (du-Form):
- Karte „Wiederholen nach Stoff“: „Angehakt ist der Vorschlag deiner Lehrkraft.“ · „Deine Lehrkraft schlägt ${n} Stufe/Stufen vor. Angehakt ist gerade eine andere Auswahl.“ · „Eine davon ist bei dir noch nicht offen. Sie kommt in die Runde, sobald sie offen ist.“ · „${n} davon sind bei dir noch nicht offen. Sie kommen in die Runde, sobald sie offen sind.“ · Knopf „Vorschlag deiner Lehrkraft zurückholen“ · Marke „Vorschlag“
- Jahrgangs-Dialog, Zusatz K6: „Bei „Wiederholen nach Stoff“ sind dann die Stufen angehakt, die deine Lehrkraft vorschlägt. Du kannst die Auswahl jederzeit ändern.“ · „Deine bisherige Auswahl dort wird ersetzt.“ · „Der Vorschlag deiner Lehrkraft zum Wiederholen entfällt. Deine Auswahl bleibt.“

### 3.4 Live – Welle 15 H
- Keine neuen Texte (nur CSS).

### 3.5 Live – Welle „Kadenz + Akkordsymbole“
Dreiklänge 13 und Tafel „Vorzeichen“ (AP 3):
- „Noch ein Weg: der Leitton“ · „Die Terz des Dominantseptakkords ist der Leitton – einen Halbton darüber liegt der Grundton der Tonart.“ · „Schreib ihn mit dem nächsten Notennamen.“
- „In manchen Liederbüchern steht B für H: Im englischen Sprachraum heißt unser H „B“, und unser B heißt dort „B flat“. Notenheld benutzt die deutschen Namen.“

Paket und Stufen (`kadenz.js`, `kadenz-kern.js`):
- Paket „Kadenz und Akkordsymbole“, Reiter „Kadenz“, Untertitel „Akkordsymbole in Dur und Moll, Haupt- und Nebenstufen, Kadenz I–IV–V–I“
- Stufentitel: „Akkordsymbole Dur und Moll“ · „Akkordsymbole Dur und Moll ohne Hilfen“ · „Akkordsymbol: die Terz“ · „Akkordsymbol: die Terz ohne Hilfen“ · „Haupt- und Nebenstufen“ · „Haupt- und Nebenstufen ohne Hilfen“ · „Kadenz I – IV – V – I“ · „Kadenz I – IV – V – I ohne Hilfen“
- Hinweise: „Das Akkordsymbol nennt den Grundton. Dur: nur der Tonname, z. B. C. Moll: dazu ein „m“, z. B. Cm.“ · „Grundton unten, dann Dur oder Moll: C oder Cm.“ · „Ohne „m“ liegt über dem Grundton eine große Terz, mit „m“ eine kleine. Tippe den ganzen Namen an oder schreib ihn.“ · „${Symbol}: Grundton ${g}, darüber eine kleine/große Terz. Tippe den ganzen Namen an oder schreib ihn.“ · „Hauptstufen I, IV und V sind Dur, in C-Dur C, F, G. Nebenstufen II, III und VI sind Moll: Dm, Em, Am.“ · „Die einfache Kadenz: I – IV – V – I, in C-Dur C – F – G – C. Ein Akkord fehlt.“ · „Mal fehlt die IV., mal die V. Stufe. Welches Symbol gehört in die Lücke?“
- Untertitel: „Dur bis ${vz} Vorzeichen · beide Schlüssel · ${n} ${…}“ · „· zwei Schritte · mit Hilfen“
- Schritt-Namen: „1 · Dur oder Moll“ · „2 · Symbol“ · „2 · Terz“ · „1 · Grundton“ · „1 · Stufe“; Statistik: „Symbol zu Dur/Moll (Violin/Bass)“ · „Terz von ${Symbol}“ · „${röm.}. Stufe als Symbol“ · „Kadenz in ${Tonart}“ · „Keine Stufe“
- Fragen: „Dur oder Moll? Lies die Terzen von unten.“ · „${Dur/Moll}: Welches Akkordsymbol?“ · „Welches Akkordsymbol?“ · „${Symbol}: Dur oder Moll?“ · „${Dreiklang}: Welcher Ton ist die Terz?“ · „Welcher Ton ist die Terz von ${Symbol}?“ · „${Tonart}, ${R}. Stufe: Auf welchem Ton steht der Dreiklang?“ · „${R}. Stufe auf ${g}: Welches Akkordsymbol?“ · „Welches Akkordsymbol hat die ${R}. Stufe von ${Tonart}?“ · „Kadenz in ${Tonart}: Welche Stufe fehlt?“ · „${R}. Stufe von ${Tonart}: Welches Akkordsymbol?“ · „Kadenz in ${Tonart}: Welcher Akkord fehlt?“
- Rückmeldungen: „Richtig: ${…}“ · „Nicht ganz: ${…}“ · „unten eine große/kleine Terz (${n} Halbtöne), oben eine große/kleine (${n})“ · „große Terz (${n} Halbtöne)“ · „kleine Terz (${n} Halbtöne)“ · „„m“ steht für Moll“ · „Ohne „m“ ist es Dur“ · „Richtig wäre: ${Symbol}. Der Grundton ist ${g} (in Grundstellung unten), Dur schreibt man nur mit dem Tonnamen / Moll schreibt man mit „m“ dahinter: ${Symbol} = ${Töne}.“ · „${Dur/Moll} → ${Symbol} (${Dreiklang})“ · „Das Symbol stimmt, Dur oder Moll nicht: ${…} → ${Dur/Moll} → ${Symbol}.“ · „Richtig wäre: ${t}. ${Symbol} ist der ${Dreiklang}: über ${g} eine ${große/kleine Terz} → ${t}. ${Symbol} = ${Töne}.“ · „${Symbol}: Terz ${t} (${Töne})“ · „Die Terz stimmt, Dur oder Moll nicht: ${…} → ${t}.“ · „${R}. Stufe ${g} · Hauptstufe/Nebenstufe → ${Symbol} (${Tonika/Subdominante/Dominante})“ · „Richtig wäre: ${Symbol}. Die ${R}. Stufe von ${Tonart} ist ${g}, eine Hauptstufe, also ein Dur-Dreiklang / Nebenstufe, also ein Moll-Dreiklang: ${Symbol} = ${Töne}.“ · „${g} ist die ${R}. Stufe von ${Tonart}.“ · „Das Symbol stimmt, der Grundton nicht: Die ${R}. Stufe von ${Tonart} ist ${g} → ${Symbol}.“ · „${Kette} (I – IV – V – I)“ · „Richtig wäre: ${Symbol}. Die Kadenz in ${Tonart}: ${Kette} (I – IV – V – I). Die ${R}. Stufe ist ${g}, ein Dur-Dreiklang (${Funktion}).“ · „Die Kadenz ist I – IV – V – I, hier fehlt die ${R}.“ · „Das Symbol stimmt, die Stufe nicht: Hier fehlt die ${R}. Stufe → ${Symbol}.“
- Funktionsnamen: „Tonika“ · „Subdominante“ · „Dominante“

Hilfen (`kadenz-hilfen.js`):
- Überschriften: „Hilfen: Klaviatur und Akkordsymbol“ · „Hilfen: Klaviatur und Terz“ · „Hilfen: Haupt- und Nebenstufen“ · „Hilfen: Kadenz“
- „Zähle die Halbtöne von Ton zu Ton: 4 = große Terz, 3 = kleine Terz. Der Tonname im Symbol (C, Fis, Es …) ist der Grundton, in Grundstellung der unterste Ton. Moll bekommt ein „m“.“
- „Ohne „m“: über dem Grundton eine große Terz (4 Halbtöne). Mit „m“: eine kleine Terz (3 Halbtöne). Die Starttaste („Start“, kurz „S“) zählt nicht.“
- „Zähle vom Grundton der Tonart, er ist die I. Stufe. Hauptstufen I, IV, V: Dur. Nebenstufen II, III, VI: Moll, mit „m“.“
- „Die einfache Kadenz hat vier Akkorde: I – IV – V – I. I, IV und V sind die Hauptstufen, alle drei Dur.“
- Namenszeile: „Tonika – Subdominante – Dominante – Tonika“

Vorführungen und Lerntafeln (`kadenz-demo.js`):
- Tafeln: „So liest du ein Akkordsymbol“ · „Haupt- und Nebenstufen als Akkordsymbol“ · „Die einfache Kadenz“
- Einleitungen: „Das Akkordsymbol nennt den Grundton und das Tongeschlecht: Der Tonname (C, Fis, Es …) ist der Grundton, ein „m“ heißt Moll. C ist der C-Dur-Dreiklang, Cm der c-Moll-Dreiklang.“ · „Auf jeder Stufe der Dur-Tonleiter steht ein Dreiklang. Die Hauptstufen I, IV und V sind Dur: nur der Tonname. Die Nebenstufen II, III und VI sind Moll: Tonname und „m“.“ · „Die einfache Kadenz verbindet die drei Hauptstufen: I – IV – V – I (Tonika – Subdominante – Dominante – Tonika). Alle drei sind Dur-Dreiklänge.“
- Marken/Tabellen: „Dur: nur der Tonname“ · „Moll: Tonname und „m““ · „Dur-Tonarten bis ${vz} Vorzeichen:“ · „Tonart“ · „Kadenz“ · „Beispiel 1“ · „Beispiel 2“ · „groß“
- Vorführungssätze: „Welches Akkordsymbol hat dieser Dreiklang?“ · „Unten ${große/kleine Terz} (${n}), oben ${…} (${n}): ${Dur/Moll}.“ · „Der unterste Ton ist der Grundton: ${g}.“ · „${Regel} → ${Symbol}.“ · „${Symbol} (${Dreiklang})“ · „Welcher Ton ist die Terz von ${Symbol}?“ · „${Symbol}: Grundton ${g}, Dur / „m“: Moll.“ · „${g} + ${n} Halbtöne → ${t}“ · „${Symbol} = ${Töne}“ · „${Symbol}: Terz ${t}“ · „Terz ${t}“ · „${Tonart}, ${R}. Stufe: Welches Akkordsymbol?“ · „Die Tonleiter von ${Tonart}, vom Grundton ${g} an gezählt.“ · „${R}. Stufe: ${g}.“ · „Hauptstufe → Dur / Nebenstufe → Moll: ${Symbol}.“ · „${R}. Stufe von ${Tonart}: ${Symbol}“ · „Hauptstufe: Dur-Dreiklang / Nebenstufe: Moll-Dreiklang, ${Symbol} = ${Töne}.“ · „Die einfache Kadenz in ${Tonart}: I – IV – V – I.“ · „Kadenz in ${Tonart}: Welcher Akkord fehlt?“ · „Die Kadenz ist I – IV – V – I. Hauptstufen von ${Tonart}: ${…}.“ · „Hier fehlt die ${R}. Stufe: ${g}.“ · „${röm.} (${Funktion}): ${Symbol} – dieser Akkord fehlte.“ · „${röm.} (${Funktion}): ${Symbol}.“ · „Die einfache Kadenz in ${Tonart}.“ · „${röm.}. Stufe“ · „I – IV – V – I in ${Tonart}“

„Für Lehrkräfte“ (`index.html` `#tVzNote`): „Gilt für die Stufen 9 bis 16 von „Dreiklänge“. **Ebenso für alle Stufen von „Kadenz und Akkordsymbole“.** …“ (fett = neu in dieser Welle)

### 3.6 Live – Welle „Hören 2“
Paket und Stufen (`klang.js`, `klang-kern.js`):
- Paket „Hören 2“, Reiter „Hören 2“, Untertitel „Zusammenklänge: Intervalle, Dominantseptakkord, Kadenz – erst hören, dann antworten“
- Stufentitel 1–8: „Intervalle im Zusammenklang“ · „Intervalle im Zusammenklang ohne Hilfen“ · „Groß, klein, rein im Zusammenklang“ · „Groß, klein, rein zusammen ohne Hilfen“ · „Dominantseptakkord: Leitton und Septime“ · „Dominantseptakkord: Leitton und Septime ohne Hilfen“ · „Kadenz hören“ · „Kadenz hören ohne Hilfen“
- Fähigkeit (Voraussetzungen): „Intervalle im Zusammenklang hören“
- Hinweise: „Zwei Töne klingen zusammen. Wie weit liegen sie auseinander: Sekunde, Terz, Quarte oder Quinte?“ · „Zwei Töne zusammen. Summ erst den tieferen, dann den höheren – wie weit liegen sie auseinander?“ · „Erst der Abstand, dann genauer: klein, groß oder rein?“ · „Sechs Intervalle bis zur Quinte, beide Töne zusammen. Erst hören, dann wählen.“ · „Erst klingt der Dominantseptakkord, dann die Tonika. Dann eine Stimme allein: Geht sie aufwärts oder abwärts?“ · „Der Leitton geht einen Halbton aufwärts, die Septime einen Halbton abwärts. Was hörst du?“ · „Vier Akkorde, der erste und der letzte sind die Tonika. Hör auf die zwei in der Mitte: IV. oder V. Stufe?“ · „Welche Folge hörst du? Die einfache Kadenz ist I – IV – V – I.“
- Untertitel: „Sekunde bis Quinte · mit Hilfen“ · „Sekunde bis Quinte“ · „Sekunde bis Quinte · zwei Schritte · mit Hilfen“ · „Sekunde bis Quinte · sechs Intervalle“ · „Dur bis ${vz} Vorzeichen · zwei Schritte · mit Hilfen“ · „Dur bis ${vz} Vorzeichen · ${n} Aufgaben“ (Stufe 6) · „Dur bis ${vz} Vorzeichen · ${n} Folgen“ (Stufe 8)
- Schritt-Namen: „1 · Richtung“ · „2 · Stimme“ · „1 · Zweiter Akkord“ · „2 · Dritter Akkord“; Antworten „aufwärts“ · „abwärts“ · „Leitton“ · „Septime“; Statistik „(im Zusammenklang)“ · „Folge ${…}“
- Fragen: „Welches Intervall hörst du?“ · „${grob} – klein oder groß?“ · „Eine Stimme allein: Geht sie aufwärts oder abwärts?“ · „Halbton ${aufwärts/abwärts} – Leitton oder Septime?“ · „Leitton oder Septime?“ · „Tonika, dann ein zweiter Akkord: IV. oder V. Stufe?“ · „Jetzt alle vier Akkorde: Welche Stufe ist der dritte?“ · „Welche Folge hörst du?“
- Rückmeldungen: „${grob} (${Tonpaar}, ${Name})“ · „Richtig wäre: ${grob} (${Tonpaar}, ${Name}, ${n} Halbtöne).“ · „${Tonpaar}, ${n} Halbtöne“ · „${grob} → ${Name} (${…})“ · „Richtig: eine ${grob}.“ · „Nicht ganz: Es war eine ${grob}.“ · „Richtig wäre: ${Name} (${…}).“ · „Klein oder groß stimmt, der Abstand nicht: ${grob} → ${Name}.“ · „${Name} (${…})“ · „zum Grundton der Tonika“ · „zur Terz der Tonika“ · „${D7} → ${Tonika}“ · „${Richtung} → ${Stimme} (${Tonpaar}, ${Ziel}; ${D7} → ${Tonika})“ · „Richtig wäre: ${Stimme}. Er/Sie geht einen Halbton ${Richtung} ${Ziel} (${Tonpaar}, ${D7} → ${Tonika} in ${Tonart}).“ · „Richtig: Die Stimme geht einen Halbton ${Richtung}.“ · „Nicht ganz: Die Stimme geht einen Halbton ${Richtung}.“ · „Die Stimme stimmt, die Richtung nicht: Halbton ${Richtung} → ${Stimme}.“ · „${röm.}. Stufe“ · „${Folge} (${Symbole} in ${Tonart}) – die einfache Kadenz“ · „Richtig wäre: ${Folge} (${Symbole} in ${Tonart}). Das ist die einfache Kadenz.“ · „${Stufe}, eine Quarte/Quinte über der Tonika.“ · „Richtig: die ${…}“ · „Nicht ganz: Es war die ${…}“ · „Der dritte Akkord stimmt, der zweite nicht: ${Folge}.“

Hilfen (`klang-hilfen.js`):
- „Hilfen: Hörbeispiele“ · „Hilfen: Leitton und Septime“
- „Vergleiche mit den Beispielen. Summ erst den tieferen Ton, dann den höheren.“
- „Erst der Abstand, dann klein oder groß. Die kleine Form ist einen Halbton enger.“
- „Die Terz des Dominantseptakkords ist der Leitton: Er geht einen Halbton aufwärts zum Grundton der Tonika. Die Septime geht einen Halbton abwärts zur Terz der Tonika.“
- „Die IV. Stufe liegt eine Quarte über der Tonika, die V. Stufe eine Quinte. Hör auf den Sprung vom ersten zum zweiten Akkord.“
- Tabellenköpfe/Knöpfe: „zusammen“ · „nacheinander“ · „Halbtöne“ · „▶ ${Name} ${Tonpaar}“ · „▶ Dominantseptakkord und Tonika (${D7} – ${Tonika})“ · „▶ Tonika – IV. Stufe / V. Stufe (${…})“ · „IV. Stufe“ · „V. Stufe“; Vorlese-Texte „Hörbeispiel … abspielen“ (Wortlaut in `NACHPRUEFUNG.md`, AP 3a)

Vorführungen und Lerntafeln (`klang-demo.js`):
- Tafeln: „Intervalle im Zusammenklang“ · „So hörst du ein Intervall im Zusammenklang“ · „Dominantseptakkord und Tonika“ · „So löst sich der Dominantseptakkord auf“ · „Die Kadenz hören“ · „So hörst du die Kadenz“
- „Zwei Töne zugleich: Du hörst denselben Abstand wie nacheinander – nur auf einmal.“
- „Hör zu: zwei Töne zusammen.“ · „Der tiefere Ton allein: ${Ton}.“ · „${Töne}: ${n} Stufen, eine ${grob}“ · „${n} Halbtöne: ${Name}“ · „${Name} (${Tonpaar})“
- „Der Dominantseptakkord von ${Tonart}: ${Töne}.“ · „Die Terz ${Ton} ist der Leitton.“ · „${Ton} ist die Septime. Zwischen Leitton und Septime liegt eine verminderte Quinte (6 Halbtöne).“ · „Der Leitton geht einen Halbton aufwärts: ${a} → ${b}, Grundton der Tonika.“ · „Die Septime geht einen Halbton abwärts: ${a} → ${b}, Terz der Tonika.“ · „Aus der verminderten Quinte wird die große Terz ${a}–${b}.“ · „${Stimme} ${Tonpaar}“ · „Halbton ${Richtung}“ · „${Richtung} → ${Stimme} (${Tonpaar}, ${Ziel}; ${D7} → ${Tonika})“
- „Tonika: ${T}.“ · „Eine Quarte/Quinte höher: die ${Stufe}, ${Symbol}.“ · „${Stufe}, ${Symbol}.“ · „Ein Ganzton über der IV. Stufe.“ · „Zurück zur Tonika: ${T}. Das ist die einfache Kadenz.“ · „▶ ${Folge}“; Vorlese-Text „Folge ${…} in ${Tonart}“

„Für Lehrkräfte“ (`#tVzNote`, dritter Satz, neu): „Ebenso für die Stufen 5 bis 8 von „Hören 2“.“

### 3.7 Nicht live – Welle „Liedanfänge“ (Zweig `welle-liedanfaenge` cd2fb25, noch nicht eingehängt, in der App nicht sichtbar)
`src/packs/hoeren-lieder.js`:
- „Liedanfänge als Merkhilfe“
- „Ein Lied, das du kennst, hilft dir, ein Intervall wiederzuerkennen. Sing den Anfang in Gedanken. Die fett gedruckte Stelle und das Tonpaar zeigen, wo das Intervall liegt.“
- „▶ spielt die Töne nacheinander, alle gleich lang. Den Rhythmus kennst du vom Singen.“
- „Bis zur Quinte“ · „Über die Quinte hinaus: Tritonus, Sexten, Septimen, Oktave“
- „Hier steht kein Lied. Kennst du eins, das so beginnt? Trag es ein.“
- „Deine Beispiele“ · „Dein Beispiel“ · „Eigenes Beispiel“ · Platzhalter „Titel oder Liedzeile“ · Knopf „Hinzufügen“
- „Schreib nur ein Lied hinein – nichts über dich oder andere.“
- „Die App prüft dein Beispiel nicht. Sing die ersten zwei Töne und vergleiche mit ▶ neben dem Intervall.“
- „Deine Beispiele werden mit deinem Fortschritt auf diesem Gerät gespeichert. Sie kommen mit in die Sicherung.“
- „Deine Beispiele werden mit deinem Fortschritt in mebis gespeichert, in diesem Kurs. Sie kommen mit in die Sicherung.“
- „Merkhilfe: Liedanfänge“ · „Mehr Lieder und eigene Beispiele: Lernen → Hören.“
- Vermerke: „nach gleichen Tönen“ · „das zweite Intervall im Lied“ · „nicht der Anfang: mitten in der ersten Zeile“ · „nicht der Anfang: dritte Zeile“
- Vorlese-Texte: „Liedanfang ${Titel}“ · „Eigenes Beispiel: ${Platz}“ · „Beispiel ${Text} entfernen“

`src/lieder.js`:
- Meldungen: „Gespeichert.“ · „Entfernt.“ · „Schreib einen Titel oder eine Liedzeile.“ · „Höchstens 60 Zeichen.“ · „Das steht hier schon.“ · „Hier ist Platz für 3 Beispiele. Entferne eins, dann passt ein neues.“ · „Dieses Zeichen geht hier nicht.“
- Platzname „Tritonus“; „${Intervall} aufwärts/abwärts“
- Liedtitel (35 Lieder, 36 Einträge): Kommt ein Vogel geflogen · Für Elise (Beethoven) · Joy to the World · Summ, summ, summ · Alle meine Entchen · Bruder Jakob (Frère Jacques) · Fuchs, du hast die Gans gestohlen · Schlaf, Kindlein, schlaf · Alle Jahre wieder · Die Vogelhochzeit · Guten Abend, gut' Nacht (Brahms) · Heidenröslein · Kuckuck, Kuckuck, ruft's aus dem Wald · Hänschen klein · Der Kuckuck und der Esel · Alle Vögel sind schon da · When the Saints Go Marching In · Kumbaya · Beethoven, 5. Sinfonie (Schicksalsmotiv) · O Tannenbaum · Ich geh' mit meiner Laterne · Die Gedanken sind frei · Eine kleine Nachtmusik (Mozart, 1. Satz) · Morgen, Kinder, wird's was geben · Im Märzen der Bauer · Morgen kommt der Weihnachtsmann · Wer hat die schönsten Schäfchen · Also sprach Zarathustra (R. Strauss) · Hamborger Veermaster · Drunken Sailor · Go Down Moses · Es waren zwei Königskinder · My Bonnie Is Over the Ocean · Bunt sind schon die Wälder · Happy Birthday
- Textstellen und Tonpaare je Eintrag (Silben wie „Al-le“, „Vö-gel“, Bezeichnungen wie „Wechselnote am Anfang“, „Hauptthema“, „Trompeten-Motiv“): in `src/lieder.js`, vollständig mit Quelle in `docs/LIEDANFAENGE.md` (Zweig `welle-liedanfaenge`).
- Wortliste der Texte T1–T20, T11a, T15-mebis: `docs/PLAN.md`, Welle „Liedanfänge“, Abschnitt 10.

---

## 4. Nachprüfung (alle Einträge aus `NACHPRUEFUNG.md`, gekürzt; Ja/Nein je Punkt)

### Hörproben / Geräteproben
- Abschnitte „Hörproben“ und „Geräteproben“: „(noch keine)“ – die Einzelpunkte stehen bei ihrer Welle (unten).

### Neue Texte Welle 15 G (jetzt live)
1. Startseite: sechster Reiter „Sichern“, Überschrift „Fortschritt sichern“ – passt der Name?
2. „Für Lehrkräfte“, Karte mebis: Satz „mebis zeigt trotzdem eine Bewertungsspalte mit 0 – …“ – passt er? (Fable C1: „mit 0“ vermutlich zu bestimmt, Vorschlag „(leer oder mit 0)“ – klärt der Kollegentest)
3. Notenwerte 7, punktierte Achtel: kein „Zwei Achtel füllen einen Schlag.“, Runde ohne „Nächste Aufgabe“ – in Ordnung?

### Neue Texte Welle 16 AP 1 (jetzt live)
4. Intervalle 3, „Dafür brauchst du“: „Ganz- und Halbtonschritte (Tonschritte 3)“ – passt das?
5. Intervalle 3, Tonschritte 3 nie gespielt: „Tipp: „Ganz- und Halbtonschritte“ hast du in der App noch nicht geübt.“ – passt der Satz?
6. Intervalle 3, schwacher zweiter Schritt: „Der zweite Schritt (Ganz- und Halbtonschritte) hat oft nicht geklappt. Das übst du in Tonschritte, Stufe 3.“ – passt der Satz?
7. Tonschritte 2, schwache Runde: Knopf „Tonschritte 2 mit Hilfen üben“ – passt der Name?

### Prüfungen durch Opus statt Fable
8. Hören 2 Korrektur-AP 6c: Opus A0 B0 C5 – laut Eintrag von der Fable-Gesamtprüfung (25.12.) mit abgedeckt.

### Andere Entscheidungen ohne Sandra
9. 15 G: „Fortschritt zurücksetzen“, Jahrgangszeile, „Für Lehrkräfte“ bleiben in der Statistik – in Ordnung?
10. Welle 16 Plan: alter Spielstand mit Tonleitern 1–3 → im neuen Paket „Ganz- und Halbtonschritte“, Tonleitern 10 Stufen – in Ordnung?
11. Welle 16 Plan: Lehrkraft mit eigenem „Tonleitern bis Stufe n“ – App fragt den Jahrgang nach dem Update erneut – in Ordnung?
12. Welle 16 AP 1: Tests der alten Tonleitern 1–3 bleiben in `tonleitern.test.js` – in Ordnung?
13. Welle 16 AP 1: Hinweis „Halbton e–f“ ohne Oktavstriche (Plan: „e'–f'“) – in Ordnung?
14. Welle 16 AP 1: längster Lehrkraft-Link 159 Zeichen, QR Version 9 (vorher 148/8) – in Ordnung?
15. Welle 16 AP 2: beschädigter Eintrag unter alter und neuer ID – gültiger gewinnt, sonst der umbenannte – in Ordnung?
16. Welle 16 AP 2: Sicherung Format 2 ohne Marker `schritte-neu` gilt als „keine Sicherung“ – in Ordnung?
17. Welle 16 AP 2: wackliger Test zieht mit festem Zufall (Startwert 16) – in Ordnung?
18. Welle 16 AP 3: Probe-Stand „faellig“ in `pruefung.mjs` – Intervalle 4 einen Tag früher fällig – in Ordnung?
19. Welle 16 AP 3: Startkarte Tonleitern 7 bei 320 × 640, erster Knopf bei 641 px (> 580, wie vorher) – bleibt das vorerst so?
20. Welle 16 live C1: Empfehlung nach Intervalle 4 ohne Hilfen-Knopf – **beantwortet: Ja (Sandra, Chat 13.12.2026)**
21. Welle 16 live C3: alte Links mit `dran=tonleitern:n` lesen neue Nummern – **beantwortet: Ja**
22. Welle 16 live: alle Entwurfstexte – **beantwortet: Ja**
23. Titel „Fehler finden“ (Intervalle 10) – **beantwortet: bleibt** (Wortliste gilt nicht mehr)

### Entscheidungen Welle 15 E (Plan)
24. Vorschlag als Teil desselben Lehrkraft-Links, ohne Jahrgang kein Vorschlag (F1, F2) – in Ordnung?
25. Übernehmen ersetzt die eigenen Häkchen (Dialog sagt es vorher), Knopf holt den Vorschlag zurück (F4) – in Ordnung?
26. Gesperrte vorgeschlagene Stufe bleibt gesperrt und gemerkt (F5) – in Ordnung?
27. Mit Lehrkraft-Vorschlag kein Knopf „Vorschlag für Jahrgang n“, Marke „Vorschlag“ an Stufen (F6, F8) – in Ordnung?
28. F3, F7, F9–F11 (PLAN 15 E, Abschnitt 8) – passen sie?

### Welle 15 E AP 1
29. Vorschlag mit ≥ 2 Ratestufen: alle Stufen in ⌈n/2⌉ statt ⌈n/3⌉ Runden – in Ordnung?
30. Gespeicherter Vorschlag nur aus nicht mehr vorhandenen Stufen: eigene Häkchen bleiben – in Ordnung?

### Welle 15 E AP 2
31. Texte T1–T9 der Karte „Vorschlag zum Wiederholen“ – in Ordnung?
32. Nach „Vorschlag leeren“ springt der Fokus auf das erste „Noten lesen: alle“ – in Ordnung?
33. Bei 320 px mit allen Paketen offen wird die Karte sehr lang; anfangs alle zu – in Ordnung?
34. Vorschlag mit 4 ganzen Paketen: teils noch QR (bis 213 Zeichen), ab 5 keiner (Plan: „ab 4“) – in Ordnung?

### Welle 15 E AP 3
35. Dialog mit Zusatz K6, passt bei 320 px ohne Rollen – in Ordnung?
36. K2 „… Angehakt ist gerade eine andere Auswahl.“, ggf. K3, Knopf „Vorschlag deiner Lehrkraft zurückholen“, 4 Zeilen bei 320 px – in Ordnung?
37. Nach „Zurücksetzen“ (nichts angehakt) sagt K2 trotzdem „Angehakt ist gerade eine andere Auswahl.“ (Fable C1) – in Ordnung?
38. Marke „Vorschlag“ nur an offenen Stufen, K3 nennt die Zahl gesperrter (Fable C4) – in Ordnung?
39. Nicht mehr vorhandene ID im Vorschlag: Startseite zählt roh, Karte bereinigt – in Ordnung?

### Welle 15 E AP 4
40. Dialog mit längsten Texten bei 320 × 640: 688 px, Rollen nötig; üblicher Link 476 px – in Ordnung?
41. WebKit 320–390 px: Seite „Für Lehrkräfte“ 414 px breit (Altfehler) – als eigenes CSS-Paket beheben? (inzwischen in 15 H gebaut, live; echtes iPhone [OFFEN])

### Welle 15 E gesamt (live)
42. Gerät mit altem Cache -25 zeigt bei Link mit `&stoff=` evtl. „Dieser Link funktioniert hier nicht.“ bis „Neu laden“ – reicht der Hinweis im README?
43. Dialog rollt bei 320 × 568 schon beim üblichen Wochenwechsel – Knöpfe unten festhalten? (in 15 H gebaut, live)
44. K3 „Eine davon …“ ohne klaren Bezug – ändern in „Eine vorgeschlagene Stufe ist bei dir noch nicht offen. …“?
45. Dialog sagt „Deine bisherige Auswahl dort wird ersetzt.“, obwohl die Auswahl nur der alte Vorschlag war (C7) – nur bei abweichender Auswahl zeigen?
46. Texte T1–T9 und K1, K2, K4, K5, K6 (live als Entwurf) – in Ordnung?

### Welle 15 H (Fable prüft nach)
47. Echtes iPhone (Safari): lässt sich „Für Lehrkräfte“ noch seitlich schieben? Abgeschnittene lange Beschriftungen im Feld in Ordnung?
48. Feste Knopfzeile im Dialog ohne Strich/Schatten als Hinweis auf mehr Text (C1) – für Kinder verständlich?
49. Dialog „Sicherung laden?“ mit derselben festen Knopfzeile (nur von Hand geprüft) – in Ordnung?

### Welle Kadenz – Plan (Fable prüft nach)
50. „Kadenz und Akkordsymbole“ als eigenes Paket zwischen Dreiklänge und Hören (F1/F2) – richtig?
51. Bei 7 Vorzeichen auch Symbole wie Eism, Gis, Desm, Fes (F4/F17) – sollen sie vorkommen?
52. VII. Stufe ohne Symbol in der Lerntafel (F5) – richtig?
53. Kadenz-Zeile (Taktstriche, keine Taktangabe, Lücke mit „?“) auf dem Handy gut lesbar (F8)?
54. Kadenz klingt nacheinander im richtigen Tempo (F9)?
55. Kadenz 3: nur nach der Terz fragen (F10) – reicht das?
56. Leitton-Hilfe als zweite Hilfe zum Aufklappen (F12) – passt?
57. Satz „B für H“ an beiden Stellen (F13) – passt?
58. Entwurfstexte PLAN Kadenz Abschnitt 10 – in Ordnung?
59. Beschriftung „Tonarten bei Stufendreiklängen und Dominantseptakkord“ darf bleiben (zweiter Satz nennt Kadenz)?
60. Zeile „G7 = Dominantseptakkord auf G (G – H – D – F)“ darf bei G7-Aufgaben in Dreiklänge 13 Schritt 1 verraten?
61. Kadenz 8: Knöpfe = gesuchte Stufe + zwei zufällige andere (nicht I/IV/V) – richtig?

### Welle Kadenz AP 1
62. Kadenz-Zeile mit festen Säulen (`KADENZ_X` 180/236/292/348, Breite 394, kleinster Abstand 16,42) – in Ordnung?
63. 1 s Abstand, 0,9 s Dauer je Akkord als Startwerte – in Ordnung (Hörprobe)?

### Welle Kadenz AP 2
64. Formfragen `kadenzVon`, Knöpfe, `KADENZ_STUFEN`, Vorräte, `statOf` – in Ordnung?
65. Ersatzprüfung Opus (18 Gegenproben, 15 rot) reicht bis zur Fable-Nachprüfung?

### Welle Kadenz AP 3
66. Leitton-Hilfe mit Zusatz „Schreib ihn mit dem nächsten Notennamen.“ – in Ordnung? („nächsthöheren“ eindeutiger?)
67. Leitton-Hilfe klappt bei jeder neuen Aufgabe wieder zu – in Ordnung?
68. Satz „In manchen Liederbüchern steht B für H …“ in der Tafel „Vorzeichen“ – passt?
69. Klassenname `dk-hilfe-leitton` statt `dk-leitton` – in Ordnung?
70. Dreiklänge 13 bei 320 px: Leitton-Hilfe auf-/zuklappen ohne Ende der Vorführung? ([OFFEN] nur im Code geprüft)

### Welle Kadenz AP 4
71. Zwei Tabellen „Hauptstufen I · IV · V“ / „Nebenstufen II · III · VI“ – in Ordnung?
72. Kadenz 5 Vorführung: Dreiklang manchmal eine Oktave unter dem eingekreisten Ton – in Ordnung?
73. Kadenz 3 Hilfe nennt „Die Starttaste („Start“, kurz „S“) zählt nicht.“, obwohl vor der Antwort keine Starttaste zu sehen ist – passt der Text?
74. Texte der Vorführungen 1/3/5/7 und der drei Tafel-Einleitungen – in Ordnung?
75. Kadenz 7 Vorführung: am Ende klingt der fehlende Akkord (Tafel: Tonika) – richtig?
76. Ersatzprüfung Opus AP 4 (18/18 rot) reicht bis zur Fable-Nachprüfung?

### Welle Kadenz AP 5
77. Alle Texte des Pakets (PLAN „Umgesetzt AP 5“) – in Ordnung?
78. „Tonname“ statt „Buchstabe“ – richtig?
79. Satz „… ist G, eine Hauptstufe, also ein Dur-Dreiklang: G = G – H – D.“ – passt?
80. Kadenz 6 Hinweis „wie Stufe 5“ verrät C-Dur-Aufgaben (12 von 108 bei 4 Vz) – in Ordnung?
81. Kadenz 6: I. Stufe am Namen der Tonart ablesbar (etwa 1 von 6) – in Ordnung?
82. Kadenz 5 bei 7 Vz: Dreiklang in 26 von 180 Aufgaben (105 von 720 über vz 2–7) eine Oktave tiefer – in Ordnung?
83. Kadenz 7/8: Antwort immer Dur, nur auf Dur-Plätzen der sechs Knöpfe – in Ordnung?
84. Ersatzprüfung Opus AP 5 reicht bis zur Fable-Nachprüfung?

### Welle Kadenz AP 6
85. Zweiter Satz „Ebenso für alle Stufen von „Kadenz und Akkordsymbole“.“ – passt?
86. Beschriftung der Tonarten-Auswahl um „und Kadenz“ ergänzen?
87. Klassen-Link Jg. 7 vor dem Update: danach Kadenz 1–8 unter „Jetzt dran“ – in Ordnung?
88. „Vorschlag für Jahrgang 7“ nennt jetzt auch Kadenz 2 und 6 – in Ordnung?
89. QR-Code fasst höchstens zwei weit entfernte Pakete als Vorschlag (vorher drei; Link 159 → 168) – in Ordnung?
90. Ersatzprüfung Opus AP 6 reicht bis zur Fable-Nachprüfung?

### Welle Kadenz AP 7a
91. Ersatzprüfung Opus AP 7a reicht bis zur Fable-Nachprüfung?
92. Erster Knopf jeder Kadenz-Startkarte bei 320 × 640 im ersten Bildschirm (von `ueberlauf.mjs` verlangt) – so wollen?

### Welle Kadenz AP 7b
93. Kadenz 7 Ces-Dur auf dem iPhone: Notenköpfe etwa 8 px – gut lesbar?
94. „?“ über der Lücke (etwa 6 px) – für Kinder gut zu sehen?
95. Taste von ces' heißt in der Hilfe-Klaviatur weiter „H“ – so lassen?
96. README: nur Bilder `lernen-*` und `start-*` neu, acht alt – in Ordnung?

### Welle Kadenz Korrektur-AP
97. iPhone Safari, Kadenz 8 Ces-Dur: „I – IV – V – I“ einzeilig? (Chromium/WebKit ja, iPhone nicht geprüft)
98. VoiceOver: Formel ohne Zusatzlaut (U+2060)?
99. Zweite Namenszeile beginnt mit „–“ – in Ordnung? (danach geändert, siehe 100)

### Welle Kadenz live
100. 320 px, Kadenz 7 Hilfen: Strich jetzt am Zeilenende („Tonika – Subdominante – / Dominante – Tonika“)? (3 Motoren ja; iPhone nicht geprüft)
101. iPhone, Kadenz 5: „I.“ und „Stufe“ bleiben zusammen? (Chromium/WebKit ja)
102. Paket „Dreiklänge“: „‹römisch›. Stufe“ darf weiter umbrechen – in Ordnung?
103. README-Satz für Lehrkräfte zu alten Geräten („Neu laden“) – verständlich?

### Welle Hören 2 – Plan
104. „Hören 2“ als eigenes Paket nach „Hören“, Name passt?
105. Intervalle im Zusammenklang (Sekunde bis Quinte) richtig gestellt?
106. Stufe 5: Frage „aufwärts/abwärts → Leitton/Septime“ reicht?
107. Stufe 6: Zeile nach der Antwort ohne Aussage zu den anderen zwei Stimmen – richtig?
108. Verminderte Quinte nur erklärt, nicht gefragt – passt?
109. Vier Folgen (I–IV–V–I, I–V–IV–I, I–IV–IV–I, I–V–V–I) – richtige Auswahl?
110. Tonika in A-Dur mit zwei Hilfslinien unter der Zeile – darf sie?
111. Kein Text beschreibt Wirkung – richtig?
112. Stufe 7: Tempo und Lautstärke der Akkorde (Kopfhörer) – richtig?
113. Hören 2 in Jg. 6 bis Stufe 4, ab Jg. 7 ganz – so?
114. Dritter Satz „Ebenso für die Stufen 5 bis 8 von „Hören 2“.“ – in Ordnung?
115. Entwurfstexte T1–T56 – in Ordnung?

### Hören 2 AP 1
116. Klang wird beim Schrittwechsel nur neu gespielt, wenn sich die Klänge ändern (`hearChanged`) – in Ordnung?

### Hören 2 AP 2
117. Tonika von G-Dur ganz unter der Notenzeile (zwei Hilfslinien) – darf sie?
118. Dieselbe Folge in Fis-Dur und Ges-Dur eine Oktave auseinander – in Ordnung?
119. Handy-Lautsprecher, Des-Dur: tiefster Ton des D7 (kleines as) deutlich hörbar? [OFFEN Hörprobe]

### Hören 2 AP 3a
120. Vorlese-Texte „Hörbeispiel … abspielen“ – in Ordnung?
121. Zwei ▶-Knöpfe (31 × 28 px) in einer Zeile sicher treffbar?
122. Schema „I – IV – V – I“ unter den Hörbeispielen von Stufe 7 lassen?

### Hören 2 AP 3b
123. „Hör zu: zwei Töne zusammen.“ und „Der tiefere Ton allein: ⟨a⟩.“ – in Ordnung?
124. Vorführung 5 mit siebtem Bild (Ergebnis) – in Ordnung?
125. Titel „⟨Leitton|Septime⟩ ⟨a–b⟩“ und Marken – passen sie?
126. Marke „2 · Stimme“ erst im Ergebnis leuchten lassen?
127. Hör-Anker in Vorführung 7, Bild 3 („Noch einmal die IV. Stufe, F.“) ergänzen?
128. Titel ⟨Folge⟩ und Marken „IV. Stufe“/„V. Stufe“ – passen?
129. Tafel 3 mit den Knopf-Aufschriften der Hilfe 5; Vorlese-Text „Hörbeispiel Folge ⟨F⟩ in C-Dur abspielen“ – in Ordnung?

### Hören 2 AP 4
130. Hinweis Stufe 7 ersetzen durch „Erst zwei Akkorde, dann alle vier. …“?
131. Hinweis Stufe 6 „… die Septime einen Halbton abwärts“ (gilt nur in Dur) – in Ordnung?
132. „Richtig! aufwärts → Leitton (…)“ mit kleinem Anfang – in Ordnung?
133. Nie zwei gleich klingende Tonarten direkt nacheinander – in Ordnung?
134. Trennstelle „Dominant-|septakkord“ – in Ordnung?

### Hören 2 AP 5a
135. Link `#klasse=6&dran=hoeren:0`: „Hören 2“ 1–4 unter „Jetzt dran“ – in Ordnung?
136. Link `#klasse=7&dran=hoeren:0,kadenz:0`: „Hören 2“ 5–8 unter „Jetzt dran“ – in Ordnung?
137. QR-Code Version 10 (189 Zeichen) mit Schul-Tablet sicher lesbar?
138. „Hören 2“: Jg. 5 ganz „Darüber hinaus“, Jg. 6 Stufe 1–4, ab Jg. 7 alle – richtig?
139. Dritter Satz unter der Tonarten-Auswahl richtig und gut lesbar?

### Hören 2 AP 6a
140. Hilfe 5 nennt festes Beispiel (C-/G-Dur) ohne das Wort „Beispiel“ – in Ordnung?
141. Regelvorschlag: Plan sucht mit `grep -rn "v0.2.0-" test/` nach festen Cache-Nummern – übernehmen?

### Hören 2 AP 6b
142. iPhone, Stufe 5: D7 und Tonika etwa gleich laut? (rechnerisch +1,25 dB)
143. iPhone-Lautsprecher, Stufe 1: beide Töne des Zusammenklangs hörbar? [OFFEN Hörprobe]
144. Stufe 5 Hilfen: drei ▶-Knöpfe erkennbar als Beispiel? (Opus/Fable: eher nicht)
145. ▶-Knöpfe der Tabelle beim ersten Tippen getroffen? (Opus: unsicher)
146. Vorführung Bild 6: erkennbar, welche Köpfe die Ringe meinen? (Opus/Fable: ja)
147. Zeilenumbruch „C-“/„Dur“ in der D7-Tafel bei 320 px – in Ordnung?
148. Knöpfe springen unter dreizeiligem Satz um 22 px – in Ordnung?
149. iPhone-Kamera öffnet den Link vom ausgedruckten QR-Code? (Druck [OFFEN])

### Hören 2 Korrektur-AP 6c
150. Hinweis Stufe 3 „Erst der Abstand, dann genauer: klein, groß oder rein?“ – klar genug?
151. Titel Stufe 4 „Groß, klein, rein zusammen ohne Hilfen“ – passt?
152. Stufe 3 passend zu 4 „Groß, klein, rein zusammen“ nennen?
153. Hinweis Stufe 5 „Erst klingt der Dominantseptakkord, dann die Tonika. Dann eine Stimme allein: …“ – passt?
154. Hinweis Stufe 6 „Der Leitton geht einen Halbton aufwärts, die Septime einen Halbton abwärts. Was hörst du?“ – passt?
155. Statistik bei 320 px: schmale Namensspalte, 6 Zeilen für Stufe 4 – in Ordnung?

### Hören 2 live
156. (Vermerk) Fable-Gesamtprüfung deckt die Ersatzprüfung 6c mit ab.
157. D7-Tafel: „in Dur“ ergänzen (in Moll Ganzton abwärts)?
158. `#klasse=7&dran=hoeren:0`: „Hören 2“ nach Voreinstellung dran – in Ordnung? (= 135/136)
159. Stufe 3 „… klein, groß oder rein?“, obwohl „rein“ nie gefragt wird – passt?

### Welle Liedanfänge – Plan und AP 1–3 (nicht live)
160. Entscheidungen F1–F20 (u. a. keine neue Stufe) – in Ordnung?
161. Entwurfstexte T1–T20, T11a, T15-mebis – in Ordnung?
162. Lieder der Gruppe „Bis zur Quinte“ als Merkhilfe – in Ordnung?
163. „O Tannenbaum“ mit gleich langen Tönen erkennbar?
164. „Im Märzen der Bauer“, „Bunt sind schon die Wälder“, „Happy Birthday“ (nicht am Liedanfang) so lassen?
165. Satz „Hier steht kein Lied. Kennst du eins, das so beginnt? Trag es ein.“ – passt?
166. Block „Merkhilfe: Liedanfänge“ auch in „Hören 2“ Stufe 1 und 3?
167. Tonpaar als Text ohne Notenzeile – reicht das?
168. Eigenes Beispiel bleibt nach „Fortschritt zurücksetzen“ stehen – richtig?
169. Freier Text ≤ 60 Zeichen, ≤ 3 Beispiele je Intervall – in Ordnung?
170. Im mebis-Lernpaket werden eigene Beispiele von selbst in mebis gespeichert – in Ordnung?
171. Platz heißt „Tritonus“ – so?
172. 6 offene Lieder (u. a. „Ode an die Freude“) nach neuer Quellenprüfung nachtragen?
173. 11 Reserve-Lieder (z. B. „Stille Nacht“) auch auf die Tafel?
174. Satz „Schreib nur ein Lied hinein – nichts über dich oder andere.“ – passt?
175. 36 Einträge in `docs/LIEDANFAENGE.md` als Auswahl – stimmen sie? (Fable-Nachprüfung A0 B0 C2, C7/C8 Doku offen)
176. Eigene Beispiele mit doppeltem Leerraum/Tab/geschütztem Leerzeichen werden nicht gespeichert, fremde Plätze fallen weg – in Ordnung? (Korrektur edbc125, Fable prüft nach)
177. Rückfrage „Wirklich alles löschen?“ um „Merksprüche und eigene Liedbeispiele bleiben.“ ergänzen? (**vor live entscheiden**)
178. Modul `hoeren-lieder.js` so gebaut (Meldezeile immer, ohne Speicherort kein Satz, CSS-Abschnitt nach „Kadenz“) – in Ordnung? (Korrektur 955b2ff nicht erneut geprüft)

Zählung: 178 Punkte = alle Einträge der Liste (einschließlich der 4 schon beantworteten Nr. 20–23 und der Vermerke Nr. 8/156). Nicht nummeriert, nur Vermerk: Beim Plan Liedanfänge gelten die Startzustände für den Bau nach dem Plan (Einzelheiten PLAN Abschnitt 14).

---

## 5. Offene Fragen an Sandra (aus `FRAGEN.md`, „Offen für Sandra“)

Übersprungen: 2 Einträge in „Offen für Sandra“ sind als **erledigt** markiert (Zeile in `CLAUDE.md` am 12.12. eingetragen; Push auf `main` am 12.12. angenommen); dazu 2 Punkte, die Sandra im Chat am 13.12. entschieden hat (Wortliste gilt nicht mehr; Fragen nur in `FRAGEN.md`). „Voreinstellung“ = so gebaut (die Wahl, die sich laut Auftrag am leichtesten zurücknehmen lässt).

- **F-13.12 / Plan 15 E (a):** Sind die Texte T1–T9 und K1–K6 in Ordnung? Ja/Nein – Voreinstellung: Ja (live als Entwurf).
- **F-13.12 / Plan 15 E (b), Risiko 3:** Soll die Lehrkraft-Seite vorgeschlagene Stufen, die über „dran“ noch gesperrt wären, zusätzlich kennzeichnen? Ja/Nein – Voreinstellung: Nein (T4 und K3 sagen es).
- **F-13.12 / Plan 15 E (c), Risiko 4:** Reicht neben dem nicht lesbaren Hex-Link die Zeile „… n Stufen“? Ja/Nein – Voreinstellung: Ja.
- **F-13.12 / Plan 15 E (d):** Soll ein Test mit einer echten Klasse bzw. Lehrkraft vor dem Kollegentest in mebis stattfinden? Ja/Nein – keine Voreinstellung [OFFEN].
- **F-18.12 / Kadenz AP 7b (1):** Hilfe-Klaviatur bei Ces-Dur: A) Taste von ces' heißt weiter „H“ · B) Satz „Ces klingt auf der Taste H“ ergänzen – Voreinstellung: **A**.
- **F-18.12 / Kadenz AP 7b (2):** README-Bilder: A) nur die vier aus AP 7b neu · B) alle zwölf neu rendern – Voreinstellung: **A**.
- **F-21.12 / Hören 2 AP 5a, Fable C1:** Soll ein alter Link mit `dran=hoeren:0` auch „Hören 2“ auf 0 setzen? Ja/Nein – Voreinstellung: **Nein** (Stand des Plans Z9; Änderung = eine Zeile in `dranBis` + Test).
- **F-21.12 / Hören 2 AP 5b, Fable C3:** Die zwei „Ebenso …“-Sätze unter der Tonarten-Auswahl zu einem Satz zusammenziehen (z. B. „Ebenso für alle Stufen von „Kadenz und Akkordsymbole“ und für die Stufen 5 bis 8 von „Hören 2“.“)? Ja/Nein – Voreinstellung: **Nein** (T55 bleibt).
- **F-26.12 / Plan Liedanfänge (a), Risiko 3:** Freier Text der Kinder (eigene Liedbeispiele) im mebis-Lernpaket: A) wird mit dem Fortschritt automatisch in mebis gespeichert · B) im mebis-Modus keine eigenen Beispiele – Voreinstellung: **A** (so geplant/gebaut).
- **F-26.12 / Plan Liedanfänge (b):** Die Gemeinfreiheit der Lieder ist nur recherchiert, nicht rechtlich geprüft („Happy Birthday“, „Zarathustra“ heikel). A) Liste so lassen · B) die zwei heiklen Einträge vor live herausnehmen – Voreinstellung: **A** (so gebaut); keine Empfehlung des Laufs zur Rechtslage [OFFEN].
- **F-26.12 / Plan Liedanfänge (c):** Gilt die Zahl „37 geprüft“ (Punkt 17; die Liste hat 56 Lieder) als unbelegt, bis du die Quelle nennst? Ja/Nein – Voreinstellung: Ja (Herkunft [OFFEN]).
- **F-26.12 / Prüfung AP 3 Liedanfänge, C2:** Satz T2 ändern zu z. B. „Die fett gedruckte Stelle oder die Bezeichnung und das Tonpaar zeigen …“ (passt sonst nicht zu den drei Stücken ohne Text, Nr. 2, 24, 29)? Ja/Nein – Voreinstellung: **Nein** (Wortlaut des Plans bleibt, eine Zeile in `src/packs/hoeren-lieder.js`).

**Anzahl offener Fragen in diesem Abschnitt: 12** (aus 6 offenen Einträgen in `FRAGEN.md`).

Zusätzlich vor einem Live-Gang der Liedanfänge zu entscheiden (steht nur in `NACHPRUEFUNG.md`, Nr. 177): Rückfrage „Wirklich alles löschen?“ um „Merksprüche und eigene Liedbeispiele bleiben.“ ergänzen? Ja/Nein – noch nicht gebaut.

---

## 6. Entscheidungen ohne Sandra (aus `FRAGEN.md` „Entschieden ohne Sandra“)

- **10.12., Fable (Prüfung 15 G, 4659caf):** „Fortschritt zurücksetzen“ bleibt in der Statistik; Entwurfstexte 15 G dürfen live; Reiter nicht verkleinern. Grund: Fehltipp neben „Sicherung speichern“ vermeiden.
- **12.12., Fable + Opus (1a17741):** alle Voreinstellungen Welle 16 (Paket `schritte`, Tonleitern 10, `SICHERUNG_FORMAT` 2, Cache -25); `vergleich.mjs --umbenannt` bildet IDs ab; Format-1-Sicherung mit Marker lädt; Jahrgangs-Dialog nur bei abweichendem `tonleitern`. Grund: PLAN „Welle 16“, Zusagen 4 und 9.
- **12.12., Opus-Bau AP 2 (c1e95ed), Fable-geprüft:** Export `MARKER_AB_FORMAT`; `noten-umstellung.test.js` unverändert; bei Kollisionen gewinnt der gültige Eintrag, sonst der umbenannte. Grund: am leichtesten zurückzunehmen, Zusage 2 (nichts gesperrt, nichts verloren).
- **13.12., Fable (Plan 15 E):** F1–F11 mit Voreinstellung a) (Vorschlag im Lehrkraft-Link `stoff=<paket>:<hex>`, nur mit Jahrgang; Ablage `klasse.stoff`; Übernehmen ersetzt nur bei neuem/anderem Vorschlag; gesperrte bleiben gesperrt; Marke „Vorschlag“; `SICHERUNG_FORMAT` 3 u. a.). Grund: PLAN Welle 15 E, Abschnitt 8.
- **13.12., Opus-Bau 15 E AP 1, Fable-geprüft:** Z11 mit ⌈n/2⌉ ab zwei Ratestufen; leerer bereinigter Vorschlag hakt nichts an. Grund: Ratestufen-Regel aus 15 C nicht anfassen; Auswahl nie ohne echten Vorschlag löschen.
- **15.12., Opus ersatzweise (Plan Kadenz):** F1–F18 mit Empfehlung a) (eigenes Paket, nach `vz`, VII. ohne Symbol, kein V7, keine Moll-Kadenz, Klang nacheinander, Leitton-Hilfe und „B für H“ in AP 3, Jahrgang 7, eigener Reiter u. a.). Grund: PLAN Welle Kadenz, Abschnitt 14. Fable prüft nach.
- **19.12., Fable (Plan Hören 2):** F1–F17 mit Empfehlung a) (eigenes Paket `klang` nach „Hören“, weil gespeichertes `dran.hoeren` 10 angehängte Stufen unter „Darüber hinaus“ hielte; sechs Intervalle ohne Tritonus; Stimmführung von Grundton/Quinte nicht gezeigt [OFFEN Sandra]; vier Folgen; keine Wirkungswörter außer „auflösen“; Jg. 6 bis Stufe 4; Stufe 5 zweischrittig, F17 ehrlich benannt). Grund: PLAN Abschnitt 14.
- **20.12., Opus-Bau Hören 2 AP 2 (84d305f), Fable-geprüft:** `D7_LAGE` → [-4,2], `TONIKA_LAGE` → [-5,1] nach Messung (Symbol nur 1,5 frei statt 3); CSS-Abschnitt vor „Hören: Baukasten“. Grund: einziges Fenster ohne Eingriff in `chord.js`, zwei Konstanten leicht zurückzunehmen; `hoeren.test.js:839-842`.
- **26.12., Fable (Plan Liedanfänge):** F1–F20 mit Empfehlung a) (keine neue Stufe – sie würde Liedkenntnis werten; Lerntafel in „Hören“ + Block in Hören 5 und 7; leere Plätze bleiben leer; ≤ 3 Lieder je Platz; zweifelhafte Einträge weg [OFFEN]; alle Töne gleich lang; keine Notenzeile; Freitext 3 × 60 Zeichen, Feld `lieder`, `SICHERUNG_FORMAT` 4; Zurücksetzen lässt Beispiele stehen; Name „Tritonus“; Quellen in `docs/LIEDANFAENGE.md`). Grund: PLAN Abschnitt 14.

Weitere Entscheidungen der Läufe (aus Berichten/STATUS, nicht in `FRAGEN.md`):
- Hören 2 AP 1: `hearChanged` vergleicht nur die Klänge (Abweichung vom Plan-Wortlaut). Grund: Stufen 5–8 sollen beim Schrittwechsel nicht neu klingen (Fable: richtig).
- Kadenz AP 3: Klasse `dk-hilfe-leitton` statt `dk-leitton`. Grund: `test/css.test.js:251`.
- Kadenz Korrektur-AP: U+2060 nach dem Strich der Formel. Grund: geschütztes Leerzeichen allein brach bei 320 px weiter um (Unicode LB12a).
- Liedanfänge AP 2: `FELD_OK.lieder` strenger als Plan §6 (lehnt doppelten Leerraum, Tab, geschütztes Leerzeichen ab). Grund: Form, die `fuegeHinzu` schreibt.
- Je Welle: Prüfung durch einen frischen Opus-Agenten, wenn Fable im Limit war (15 H, Kadenz AP 0–7a, Hören 2 AP 6c). Grund: Auftrag „Es wird nicht gewartet“.

---

## 7. Alle [OFFEN]-Punkte (dedupliziert, mit Quelle)

### Geräte, Hören, echte Umgebung
- Echtes iPhone/Safari für alle Wellen (Lehrkraft-Seite 15 H, Kadenz-Zeile, Formel einzeilig, „I. Stufe“, VoiceOver mit U+2060, Leitton-`details`) – `berichte/2026-12-15_Lauf_Welle15H_*.md`, `…WelleKadenz_Korrektur-AP.md`, `…WelleKadenz_live.md`, PLAN Kadenz §15
- Hörprobe am Gerät: `CHORDS_GAP`/`CHORDS_DUR`, Pegel vier Töne, tiefster Akkord MIDI 54/56 (Hören 2 C10), Zusammenklang über iPhone-Lautsprecher, Liedknöpfe 600 ms – PLAN Hören 2 §15, Liedanfänge §15, `NACHPRUEFUNG.md`, `berichte/2026-12-25_Lauf_WelleHoeren2_live.md`
- Android-Hörprobe – `AUFTRAG.md`, PLAN Liedanfänge §15
- Kollegentest in einem echten mebis-Kurs (ganz am Ende) – `AUFTRAG.md`, PLAN „Ganz am Ende der Entwicklung“; dazu mebis-Satz „Bewertungsspalte mit 0“ [OFFEN Kollegentest] – PLAN 15 G
- QR-Code im echten Druck mit Kamera – `NACHPRUEFUNG.md` AP 6b, PLAN Hören 2
- Test mit einer echten Klasse/Lehrkraft; Test mit einem Kind (ob Kinder Jg. 5–7 die Lieder kennen) – PLAN 15 E §9, Liedanfänge §15, `CLAUDE.md` „Stand“

### Prüfungen nachzuholen
- Fable-Nachprüfung der Opus-Ersatzprüfungen: Welle 15 H, Welle Kadenz Plan und AP 1–7a – `STATUS.md` „Jetzt dran“, `NACHPRUEFUNG.md`
- Liedanfänge: Nachprüfung der Planprüfung-Einarbeitung 3137ad6, Korrektur edbc125 (laut AP-3-Bericht inzwischen A0 B0 C3), Korrektur 955b2ff nicht erneut geprüft – `berichte/2026-12-26_*`
- Offene C-Hinweise: Hören 2 gesamt C1 (kein Test gegen neue Netzwege), C3–C11; Nachprüfung C2 (veraltete Kommentare in `test/packs/klang*.test.js`, `src/packs/kadenz-kern.js:4`); Kadenz Fable C8, C9, Nachprüfung C1, C3; Liedanfänge AP 1 C7/C8 (Doku), AP 3 C1 (→ AP 4), C6 + Landmarken (→ AP 6) – `STATUS.md`, `berichte/2026-12-25_*`, `…WelleKadenz_live.md`, `…Liedanfaenge_AP3.md`

### Werkzeuge und Läufe
- `ueberlauf.mjs` nur in Chromium (startet fest Chromium, `spiel.mjs:45`); WebKit/Gecko nicht – `STATUS.md`, `berichte/2026-12-25_Lauf_WelleHoeren2_live.md`
- `mebis.mjs`, `vorschlag.mjs`, `uhr40.mjs` auf dem Kadenz-Live-Stand nicht gelaufen; `uhr40.mjs` seither nicht – `berichte/2026-12-19_Lauf_WelleKadenz_live.md`, PLAN Hören 2
- Wackliger Test: `npm test` einmal 1387/1 auf de60fab, Ausgabe nicht gesichert, Test unbekannt – `berichte/2026-12-19_Lauf_WelleKadenz_live.md`, PLAN Kadenz
- `ueberlauf.mjs` 320 wacklig (Abbrüche Welle 16 AP 3, 15 E AP 2; Wartefix `:743` in 15 E AP 4) – `STATUS.md`
- Browser-Installation in den Läufen am 16./17.12. fehlgeschlagen („Download failure“) – `STATUS.md` (später nachgeholt in AP 7b)
- Alte Zweige löschen (API 403) – `STATUS.md`, Live-Berichte
- PLAN-Ordnung: „Geprüft Welle 15 H“/„Läufe vor dem Push“ und Hören-2-Einträge 6b/6c am Dateiende – `berichte/2026-12-15_Lauf_Welle15H_live.md`, Hören 2 gesamt C3

### Inhalt und Quellen
- Liedanfänge: Gemeinfreiheit nicht rechtlich geprüft; 6 Lieder ohne Beleg (u. a. „Ode an die Freude“); 7 Plätze ohne Lied; Rhythmus der Lieder nicht belegt; „Bunt sind schon die Wälder“ Silben/Töne; Herkunft „37 geprüft“ – PLAN Liedanfänge §15, `FRAGEN.md`
- Liedanfänge Messungen: Tafel/Block bei 320/420 px, Feld in WebKit, Tab-Reihenfolge, `vergleich.mjs` nach AP 4, Testzahl nach der Welle – PLAN Liedanfänge §15
- Hören 2: Stimmführung von Grundton und Quinte des D7 [OFFEN Sandra]; ob Stufen 5/6 mehr verlangen sollen – PLAN Hören 2 §15
- 15 E: Name des Lernpakets mit Vorschlag (`notenheld-mebis-eigene-auswahl.zip` vs. `…-jahrgang-7-vorschlag.zip`) [OFFEN Sandra]; „alle“ aufklappen? – PLAN 15 E §9 und AP 2
- 15 G: ob weiteres in „Sichern“ gehört [OFFEN Sandra] – PLAN Zeile ~8076
- Kadenz: übrige Fälle der Vorführung 5 eine Oktave tiefer; Hilfetext 3 „Starttaste“ (C2) – PLAN Kadenz AP 5
- Lehrplan für Hören 2 nicht neu abgerufen – PLAN Hören 2 §15
- Alle neuen App-Texte sind Entwürfe [OFFEN Sandra] – `AUFTRAG.md`, PLAN je Welle

### Zeit
- Auftrag endete 26.12.2026, 24:00 KL; Liedanfänge AP 4–6 und Push nur mit Sandras Ja – PLAN Liedanfänge §15, `STATUS.md`

---

## 8. Testzahlen aus dem letzten Lauf (nur wörtlich aus `STATUS.md`/`berichte/`)

### Letzter Lauf (Liedanfänge AP 3, `welle-liedanfaenge` cd2fb25, nicht live) – Quelle `berichte/2026-12-26_Lauf_WelleLiedanfaenge_AP3.md`
- `npm test`: „1558 → 1577 (AP 3) → **1582/0** (Koordinator auf cd2fb25 nachgelaufen: `# tests 1582`, `# fail 0`)“
- „59 Testdateien einzeln mit `timeout 120`: 0 rot (Bauer, cd2fb25)“
- „`node docs/screens/vergleich.mjs 684f0bf`: „720 Runden verglichen … kein Unterschied“, Exit 0 (Koordinator)“
- „Keine Browser-Läufe (Modul noch nicht eingehängt; AP 4/AP 6)“
- Gegenproben: „21 Gegenproben, alle rot“ (Bau); Fable „10 Gegenproben, 3 grün“

### Letzter Live-Stand (`main` 684f0bf) – Quelle `berichte/2026-12-25_Lauf_WelleHoeren2_live.md` und `STATUS.md` (Eintrag 25.12.)
- „`npm test` 1512/0 (329aa1e, Bau-Agent und Fable je 1×; f11ef26 1×; 684f0bf 1×)“
- „57 Dateien einzeln `timeout 120`: 0 rot (329aa1e und f11ef26)“
- „`vergleich.mjs 94c6d11`: 656 Runden verglichen, kein Unterschied“
- „`ueberlauf.mjs` (Chromium) 329aa1e: Selbsttest in Ordnung; 320 px 0 Treffer/0 Überlappung/0 Konsolenfehler, Code 0, 1413 s; 420 px ebenso, 1415 s“
- „`motoren-glyphen` 3 Motoren „kein Fehler“; `mebis` je Motor 105 ok/0; `vorschlag` 3 Motoren × 2 Breiten 0 Abweichungen“
- Fable gesamt: „46 Gegenproben, 45 rot“; „Musiktheorie unabhängig nachgerechnet, 360 Einträge vz 2–7, 0 Abweichungen“
- Bilder `pruefung.mjs` zuletzt: „2078 Bilder/0“ (`STATUS.md`, AP 6b, 22.12.)

### Zum Vergleich beim Start
- 1160 Tests (`AUFTRAG.md`, aus `HANDOFF.md`); erster Lauf 10.12.: „1171 Tests grün (47 Dateien einzeln)“ (`STATUS.md`).

---

## 9. Lehren

### Änderungen in `LESSONS.md` seit 10.12.2026 (Diff ae17ffc..`origin/main`; auf `welle-liedanfaenge` keine weitere Änderung)
- Bestehende Lehre „Zusagen nie stärker als der Code“ erweitert (Zähler 4): Folgen-Tests bedienen jeden Schalter in beide Richtungen und zählen, dass die gemeinten Lagen vorkommen; Aussagen über fremde Systeme (mebis) nur so bestimmt, wie Quelle/Messung tragen, sonst „[OFFEN Kollegentest]“.
- 10.12. (15 G): Ein Test, der einen Fehlerweg erwartet, prüft, dass der Ablauf bis zur gemeinten Stelle kommt, und hat ein Gegenstück mit anderem Ausgang.
- 13.12. (Welle 16 AP 3): Wer IDs umbenennt, bringt im selben Plan die Regel für die Skripte mit (Test über alle `docs/screens/*.mjs`); `vergleich.mjs` braucht eine Abbildung.
- 14.12. (15 E AP 4): Browser-Skripte warten auf das erwartete Element, nie eine feste Zeit.
- 14.12. (15 E AP 4): Seiten mit `select` in allen drei Motoren auf `scrollWidth` messen; Altfehler gegen den alten Stand belegen.
- 14.12. (15 E gesamt C1): Aussagen über das Verhalten nach einem Update aus `sw.js` ableiten (Cache zuerst, wartender Worker).
- 19.12. (Kadenz gesamt B1): Live-Stand in der Doku positiv prüfen (Cache in README und `CLAUDE.md` „Stand“ = `CACHE` in `sw.js`).
- 25.12. (Hören 2 gesamt B1, Zähler 2): Eine Lehre, die einen Test verlangt, wird im nächsten AP als Test gebaut; `CLAUDE.md` „Stand“ positiv gegen Cache und `PACKS`-Kurznamen prüfen.
- Rückblicke: 15 G (12.12.), Welle 16 (13.12.), 15 E (14.12.), 15 H (15.12.), Kadenz (19.12.), Hören 2 (25.12.).

### Regelvorschläge für `CLAUDE.md` (nur vorgeschlagen, brauchen Sandras Ja)
- 13.12.: Ordner von `pruefung.mjs` nicht als feste Welle nennen (`…-w<Welle>/`).
- 21.12. (Fable C1): Plan sucht mit `grep -rn "v0.2.0-" test/` nach festgeschriebenen Cache-Nummern.
- 25.12.: Test in `test/texte.test.js`: `CLAUDE.md` „Stand“ nennt Cache aus `sw.js` und alle `PACKS`-Kurznamen; vor jedem Push grün. (Laut Planprüfung Liedanfänge C6 noch nicht umgesetzt; im Plan für AP 5 vorgesehen – `STATUS.md` „LESSONS-Vorschlag „CLAUDE.md Stand“ (AP 5)“.)

### Lehren aus den Berichten (Rückblicke)
- Gut: unabhängige Prüfung vor jedem Push; Gesamtprüfungen mit Gegenproben am echten Quelltext (36, 49, 48, 46 Mutationen); eigene Nachrechnung der Musiktheorie durch den Prüfer; Prüfung parallel zu Browser-Läufen.
- Zeitfresser: WebKit/Firefox in jedem Container neu installieren; `ueberlauf.mjs` je Breite 15–24 Minuten; Fable im Limit (Ersatzprüfungen nötig); im Probelauf abgelehnter Push; Abbruch am 23.12. wegen Kontingent.
- Wiederkehrender Befund: `CLAUDE.md` „Stand“ beim Push veraltet (Kadenz B1, Hören 2 B1) – Test noch nicht gebaut.
- Hinweis aus `berichte/2026-12-25_Lauf_WelleHoeren2_live.md`: Ein Bau-Agent hat einen nie gepushten Commit lokal mit `--amend` berichtigt; keine geteilte Historie umgeschrieben.
