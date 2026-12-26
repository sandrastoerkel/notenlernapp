# Lauf 2026-12-26 20:20 – 2026-12-26 20:48 KL – Welle „Liedanfänge“ AP 3 „Lerntafel und Block als HTML“

Cloud, Opus koordiniert. Wochenzählung bei Start: 12 (alle drei Apps seit Fr 25.12. 20:00 KL). Zweig `welle-liedanfaenge` 7da42e3 → cd2fb25 (gepusht, kein Push auf `main`).

## Ablauf
1. **Nachprüfung Fable edbc125** (Korrektur AP 2): **A0 B0 C3** – C1–C4, C6 eingearbeitet, C5 offen; N1 `entferne`-Kappung ohne Test (Gegenprobe grün), N2/N3 Sätze in ARCHITEKTUR und Kopfkommentar `src/lieder.js` ungenau. 6 Gegenproben, 5 rot, 1 grün (→ N1). `npm test` 1558/0.
2. **Opus-Bau AP 3:** ba31e9a (neu `src/packs/hoeren-lieder.js`: `liedTafel`, `tafelHtml`, `eigeneHtml`, `liedBlock`, `LIED_STUFEN` [5, 7], `aktion` (mit `melden` für Hinweis C6), `speicherVon`, `LIED_SCHLAG` 1; CSS-Abschnitt „Liedanfänge“ vor „Hören 2: Vorführung“; je eine Zeile in `sw.js`/`mebis-paket.js` nach `hoeren.js`, `CACHE` unverändert; neu `test/packs/hoeren-lieder.test.js`), fc658d3, 68ebccf (PLAN „Umgesetzt AP 3“, ARCHITEKTUR). Noch nicht eingehängt (AP 4). 21 Gegenproben, alle rot. Kein vorhandener Test geändert.
3. **Prüfung Fable AP 3: A0 B0 C7** (10 Gegenproben, 3 grün → C3, C4, C6; 24 Vergleichsknöpfe mit eigenem Skript nachgerechnet, XSS auf allen 24 Plätzen maskiert, 30 Texte wörtlich aus PLAN Abschnitt 10).
4. **Korrektur (Opus):** 955b2ff, cd2fb25 – C3 Farbprüfung nur `var(--…)`, C4 Test aria-Verweise treffen ids, C5 Regel `.lied-form[hidden]` gestrichen, C7 `aktion`/`liedBlock` robust (`blockZeile`), N1 Test, N2/N3 Doku. Gegenproben G3, G5, N1 jetzt rot. Weitergegeben: C1 an AP 4 (drei Aufrufstellen in `learn.js` im mebis-Modus testen), C2 Frage an Sandra (FRAGEN), C6 und Landmarken an AP 6. Korrektur nicht erneut von Fable geprüft.

## Zahlen (aus den Läufen)
- `npm test`: 1558 → 1577 (AP 3) → **1582/0** (Koordinator auf cd2fb25 nachgelaufen: `# tests 1582`, `# fail 0`)
- 59 Testdateien einzeln mit `timeout 120`: 0 rot (Bauer, cd2fb25)
- `node docs/screens/vergleich.mjs 684f0bf`: „720 Runden verglichen … kein Unterschied“, Exit 0 (Koordinator)
- Keine Browser-Läufe (Modul noch nicht eingehängt; AP 4/AP 6)

## Neue App-Texte (Entwurf, wörtlich aus PLAN Abschnitt 10; sichtbar erst ab AP 4)
T1–T11, T11a, T14, T15, T15-mebis, T16–T18, Vermerke T8 – stehen schon als Sammelpunkt auf der Nachprüf-Liste (Plan).
