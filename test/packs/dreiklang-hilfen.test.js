// Hilfen zum Aufklappen im Paket „Dreiklänge“ (src/packs/dreiklang-hilfen.js). Stand Schritt 2: Gerüst mit den
// endgültigen Namen; Schritt 4 baut die Hilfen aus und ergänzt hier die Tests (jede Tabelle gegen music.js, keine
// Hilfe hängt von der Aufgabe ab, Klassen nur mit dk-hilfe-). Eigene Datei seit der Prüfung von Schritt 2, damit
// Schritt 4 nicht in test/packs/dreiklang.test.js (Schritt 3) schreiben muss.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as hilfen from "../../src/packs/dreiklang-hilfen.js";
import { INVERSION_LABELS, D7_LABELS } from "../../src/packs/dreiklang-kern.js";

test("Gerüst dreiklang-hilfen.js: endgültige Namen, gültiges HTML, Werte aus music.js", () => {
  for (const f of ["terzTabelle", "typenTabelle", "stellungTabelle", "terzenreihe", "stufenTabelle", "symbolZeile", "d7StellungTabelle", "d7TerzenZeile"]) {
    assert.equal(typeof hilfen[f], "function", f);
    const h = hilfen[f]();
    assert.ok(typeof h === "string" && h.startsWith("<"), f);
    assert.ok(!/#[0-9a-f]{3,6}\b/i.test(h), `${f}: Farben nur über Tokens`);
  }
  assert.deepEqual(hilfen.TERZENREIHE, ["C", "E", "G", "H", "D", "F", "A", "C"]);
  const t = hilfen.typenTabelle();
  for (const s of ["groß – klein", "klein – groß", "klein – klein", "groß – groß", "4 + 3", "3 + 4", "3 + 3", "4 + 4"]) assert.ok(t.includes(s), s);
  assert.ok(hilfen.symbolZeile().includes("G7 = Dominantseptakkord auf G (G – H – D – F)"));
  for (const l of INVERSION_LABELS) assert.ok(hilfen.stellungTabelle().includes(l));
  for (const l of D7_LABELS) assert.ok(hilfen.d7StellungTabelle().includes(l));
  assert.ok(hilfen.d7TerzenZeile().includes("Dominantseptakkord: groß – klein – klein"));
});
