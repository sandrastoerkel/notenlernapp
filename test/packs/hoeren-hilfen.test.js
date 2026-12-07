// Hilfen des Pakets „Hören“ (Welle 14; Besitzer AP 5). Gerüst-Tests aus AP 3 (PLAN Welle 14, AP 3): endgültige
// Exportnamen, gültige Ausgaben, Regel für den Anfangston der Hörbeispiele (Abschnitt 3). AP 5 erweitert diese Datei.
import { test } from "node:test";
import assert from "node:assert/strict";
import { N, same } from "../../src/music.js";
import { beispielStart, hilfeHtml, HILFE_STUFEN, BEISPIEL_C, BEISPIEL_G } from "../../src/packs/hoeren-hilfen.js";
import { vorrat } from "../../src/packs/hoeren-kern.js";
import hoeren from "../../src/packs/hoeren.js";

test("Gerüst: Hilfen je Stufe mit Hilfen (1, 3, 5, 7, 9), Klassen hr-hilfe-, sonst leer", () => {
  assert.deepEqual([...HILFE_STUFEN], [1, 3, 5, 7, 9]);
  assert.deepEqual(hoeren.levels.filter((l) => l.helps && l.helps.length).map((l) => l.no), [...HILFE_STUFEN]);
  for (let no = 1; no <= 10; no++) {
    const html = hilfeHtml(no, vorrat(no)[0]);
    if (HILFE_STUFEN.includes(no)) {
      assert.equal(typeof html, "string");
      assert.ok(/class="hr-hilfe/.test(html), `Stufe ${no}`);
      // die Stufe zeigt das HTML als Tabelle der Hilfen
      assert.equal(hoeren.levels[no - 1].helpTable({}), hilfeHtml(no));
    } else assert.equal(html, "");
  }
});

test("Hörbeispiele beginnen auf c', liegt die Aufgabe selbst auf c', auf g' (kein Abgleichen gleicher Töne)", () => {
  assert.ok(same(BEISPIEL_C, N("C", 4)) && same(BEISPIEL_G, N("G", 4)));
  assert.equal(beispielStart(), BEISPIEL_C);
  for (let no = 1; no <= 10; no++) for (const it of vorrat(no)) {
    const s = beispielStart(it);
    if (it.art === "rhythmus") { assert.equal(s, BEISPIEL_C); continue; }
    const low = it.art === "dreiklang" ? it.notes[0] : it.low;
    assert.ok(!same(s, low), `${it.key}: Hörbeispiel beginnt nicht auf dem tiefsten Ton der Aufgabe`);
    assert.equal(s, same(low, N("C", 4)) ? BEISPIEL_G : BEISPIEL_C, it.key);
  }
});
