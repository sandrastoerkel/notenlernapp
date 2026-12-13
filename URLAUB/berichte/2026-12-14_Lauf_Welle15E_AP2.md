# Lauf 2026-12-14 00:20 – 01:27 KL – Welle 15 E AP 2 „Seite Für Lehrkräfte“

Zweig `welle-15e`, Basis 37b852c, gepusht bis 8e847cd. Koordinator Opus, Bau Opus, Prüfung Fable.

## Commits
- 2fab7f8 Karte „Vorschlag zum Wiederholen“ (`src/views/lehrkraft.js`, `index.html` nur `#view-lehrkraft`, `test/views/lehrkraft.test.js`)
- 3de0b5b PLAN „Umgesetzt AP 2“
- 558d8b1 Tests aus den Gegenproben
- ffb899b Zahlen der Läufe in PLAN, HANDOFF „Stand“
- 8e847cd Nacharbeit Fable B1/B2, PLAN „Geprüft AP 2“, HANDOFF [OFFEN]

## Zahlen (aus den Läufen dieser Sitzung)
- `npm test` 1249/1249 (vorher 1237); 49 Dateien einzeln, 0 rot (vor und nach der Nacharbeit)
- `vergleich.mjs cd64699`: 592 Runden, kein Unterschied
- `ueberlauf.mjs` 420: 0 Treffer / 0 Überlappung / 0 Konsolenfehler; 320: erster Lauf Abbruch `ueberlauf.mjs:743` (`#klasseBarClose` nach `#klasse=99`, unter paralleler Last), zweiter Lauf 0/0/0 – zweites Auftreten, Ursache soll AP 4 beheben (HANDOFF [OFFEN])
- Gegenproben Bau 44/45 rot (grün nur „`mitStoff` ohne Kopie“, gleichwertig); Fable 39/44 rot, nach Nacharbeit M39/M40 rot (übrig grün: M22, M37, M41 = `esc`, C1)
- Längenmessung: ab 5 ganzen Paketen kein QR-Code; mit 4 Paketen passen 4 von 35 Kombinationen (213 Zeichen, Version 10) – Abweichung vom Plan (dort „ab 4“), als Test festgehalten, von Fable über alle 127 Kombinationen bestätigt
- CSS nicht nötig; keine Datei außerhalb AP 2 geändert

## Prüfung Fable: bestanden mit Hinweisen, A0 B2 C7
- B1: T3 verspricht Anhaken und „zurückholen“ – hält erst mit AP 3. Bedingung „AP 2 nicht ohne AP 3 auf main“ in PLAN und HANDOFF; AP 3 bringt den Test, der T3 an den Code bindet
- B2: großer QR-Code mit Vorschlag ungetestet → behoben (8e847cd)
- C1–C7 später (PLAN „Geprüft AP 2“). Bericht: `2026-12-14_Pruefung_Fable_Welle15E_AP2.md`

## Rückblick
Gut: Fable-Mutationen fanden die Lücke am großen QR-Code. Zeitfresser: Bau 42 min (zwei Überlauf-Läufe parallel). Fehler aus der Prüfung: Zusage T3 vorausgreifend auf AP 3.
