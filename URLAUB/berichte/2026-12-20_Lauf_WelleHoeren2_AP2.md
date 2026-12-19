# Lauf 2026-12-20 04:20 – 04:53 KL – Welle „Hören 2“ AP 2 Rechenkern und Messung

Zweig `welle-hoeren2` (ab aec8d12), Opus-Bau, Fable-Prüfung.

## Gebaut (PLAN „Umgesetzt AP 2“)
- Neu `src/packs/klang-kern.js` (rein, nicht registriert): Vorräte, Auflösung D7, Folgen, `hearOf`, `playOf`, `klangKey`, Zeilen mit Ringen, `statOf`/`alleStatKeys` u. a. nach PLAN §6.
- Neu `test/packs/klang-kern.test.js` (27 Tests, über alle Einträge bei vz 2–7), CSS „Hören 2: Schritte“ (`kl-schritt-ring`), je eine Zeile in `sw.js` und `src/mebis-paket.js` (`CACHE` unverändert), ARCHITEKTUR.
- **Abweichung 1:** CSS-Abschnitt nach „Kadenz“, vor „Hören: Baukasten“ (`test/packs/hoeren.test.js:839-842` verlangt den Block „Hören: …“ direkt vor „Lehrkräfte: Tonarten“). AP 3a/3b setzen ihre Abschnitte ebenso.
- **Abweichung 2 (Messung):** mit den Plan-Lagen nur 1,5 frei zwischen Symbol und Kopf in Lage 10 (verlangt 3; D-/Des-Dur in 5/6, G-/Ges-Dur in 7/8). `D7_LAGE` [-3,3] → [-4,2], `TONIKA_LAGE` [-4,2] → [-5,1] (die einzig möglichen Fenster). Danach halten alle Maße in Chromium und WebKit (engste Werte: Symbol–Kopf 7,5, Ring–Symbol 8,5, Kopf–Taktstrich 13,5). Folgen: tiefster Ton g/ges statt as; gleich geschriebene Tonarten teils eine Oktave auseinander (13 statt 12 von 15 Klängen bei vz 7); gilt schon bei vz 2 (G-Dur, D-Dur).

## Commits
ba6e6ad, 84d305f, 4d08f4c (Fable C1, C3, C4, C5) – gepusht, HEAD 4d08f4c.

## Prüfung
- Fable: **A0 B0 C6**, abgenommen. Theorie in allen 15 Tonarten nachgerechnet (Leitton aufwärts, Septime abwärts, I–IV–V–I, H/B). C1 überholte Plan-Stellen markiert, C3 Satz „schon bei vz 2“, C4 CSS-Test vergleicht die ganze Regel, C5 „tief eingefroren“ berichtigt; C2 (Oktav-Paare direkt hintereinander) und C6 (Stufe 5 nur `q.hearChords`) → AP 4.
- Gegenproben: Bauer 51/51 rot; Fable 11, davon 7 rot, 3 gleichwertig/toter Code, 1 Lücke (`stroke-width: 0`) → C4, jetzt rot.

## Zahlen (aus diesem Lauf)
- `npm test` 1430/0 (vorher 1403; Koordinator nachgelaufen: 1430/0)
- 54 Testdateien einzeln mit `timeout 120`: 0 rot
- `node docs/screens/vergleich.mjs 94c6d11`: 656 Runden, 28142 Zustände, 0 Unterschiede
- Messung: einmaliges Skript (nur im Scratch-Ordner), 161 Zeilen je Browser, Chromium + WebKit
- Browser-Läufe `ueberlauf` nicht nötig (keine sichtbare Änderung; Pflicht vor dem Push auf `main` in AP 6b)

## [OFFEN]
- Tiefe Lage (G-Dur-Tonika ganz unter der Zeile) oder engeres Symbol – Sandra (Nachprüf-Liste)
- Ringe schneiden den Nachbarkopf eine Terz entfernt – Bild in AP 6b
- Echtes Safari am iPhone, Hörprobe tiefster Ton ges
