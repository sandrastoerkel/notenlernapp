// Hilfen zum Aufklappen im Paket „Kadenz und Akkordsymbole“ (src/packs/kadenz-hilfen.js; Welle Kadenz, AP 4, PLAN Welle
// Kadenz, Abschnitt 4). Jede Tabelle und jede Zeile wird mit music.js nachgerechnet (Halbtöne über midi, Symbole über
// gName und eine eigene Regel, nicht über akkordSymbol), keine Hilfe hängt von der Aufgabe ab, und vor der Antwort
// markiert die Hilfe-Klaviatur nichts, was eine Antwort wäre (Zusage Z6): Stufen 1 und 2 genau die drei Töne der Zeile,
// Stufen 3 und 4 nur den Grundton. Wortliste und kombinierende Zeichen werden direkt an den Modulen geprüft (über
// import, nicht über PACKS: das Paket ist noch nicht registriert).
import { test } from "node:test";
import assert from "node:assert/strict";
import * as H from "../../src/packs/kadenz-hilfen.js";
import { terzTabelle, typenTabelle, stufenTabelle } from "../../src/packs/dreiklang-hilfen.js";
import { vorrat } from "../../src/packs/kadenz-kern.js";
import { N, MAJOR_KEYS, ROMAN, midi, gName, dia } from "../../src/music.js";
import { helpsHtml, helpKeysHtml, helpFrom, helpOctaves, HELP_FROM } from "../../src/engine.js";

const VZS = [2, 3, 4, 5, 6, 7];
// Die Formel „I – IV – V – I“ ganz unteilbar: vor jedem Strich ein geschütztes Leerzeichen (U+00A0), danach der
// Wortverbinder U+2060 und ein geschütztes Leerzeichen; hier von Hand geschrieben, nicht aus KADENZ_FORMEL
// (Korrektur-AP nach Prüfung AP 7b, B2)
const FORMEL = "I\u00a0–\u2060\u00a0IV\u00a0–\u2060\u00a0V\u00a0–\u2060\u00a0I";
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
// markierte Tasten (MIDI) einer Klaviatur
const marken = (svg) => [...svg.matchAll(/class="[wb]key mark[^"]*" data-midi="(\d+)"/g)].map((m) => +m[1]).sort((a, b) => a - b);
// alle Tasten (MIDI) einer Klaviatur
const tastenMidi = (svg) => [...svg.matchAll(/class="[wb]key[^"]*" data-midi="(\d+)"/g)].map((m) => +m[1]);
// Halbtöne von a aufwärts zu b (in einer Oktave)
const semi = (a, b) => (((midi(b) - midi(a)) % 12) + 12) % 12;
// Typ eines Dreiklangs in Grundstellung aus den Halbtönen (unabhängig von triadTypeOf)
const typVon = (ns) => ({ "4,3": "dur", "3,4": "moll" })[`${semi(ns[0], ns[1])},${semi(ns[1], ns[2])}`];
// eigene Regel für das Symbol: deutscher Name des Grundtons, Moll mit „m“
const symbolVon = (root, typ) => gName(root) + (typ === "moll" ? "m" : "");
// alle Aufgaben einer Stufe über alle vz
const alle = (no) => VZS.flatMap((vz) => vorrat(no, vz));
// Level wie AP 5 ihn bauen wird: Felder aus HILFEN
const level = (no) => ({ no, ...H.HILFEN[no] });
const FORBIDDEN = /nachhilfe|therapie|champion|mühelos|revolutionier|begabung|fehler|falsch|(?<!noten)held/i;
const MARK = /\p{M}/u;

test("Exporte: endgültige Namen; HILFEN für genau die Stufen 1, 3, 5, 7, eingefroren", () => {
  for (const f of ["symbolRegel", "kadenzSchema", "hilfeMarken"]) assert.equal(typeof H[f], "function", f);
  assert.deepEqual(Object.keys(H.HILFEN), ["1", "3", "5", "7"]);
  assert.deepEqual(Object.keys(H.HILFE_TEXT), ["1", "3", "5", "7"]);
  assert.ok(Object.isFrozen(H.HILFEN) && Object.isFrozen(H.HILFE_TEXT) && Object.isFrozen(H.FUNKTIONEN));
  for (const no of [1, 3, 5, 7]) {
    const h = H.HILFEN[no];
    assert.ok(Object.isFrozen(h) && Object.isFrozen(h.helps), no);
    assert.deepEqual(Object.keys(h).sort(), ["helpTable", "helpText", "helps", "helpsTitle"], no);
    assert.equal(typeof h.helpTable, "function", no);
    assert.equal(h.helpText, H.HILFE_TEXT[no], no);
  }
});

test("Art und Überschrift je Stufe (Abschnitt 4): 1 und 3 mit Klaviatur, 5 und 7 nur Tabelle", () => {
  assert.deepEqual(Object.fromEntries([1, 3, 5, 7].map((no) => [no, [H.HILFEN[no].helps.slice(), H.HILFEN[no].helpsTitle]])), {
    1: [["klaviatur", "tabelle"], "Hilfen: Klaviatur und Akkordsymbol"],
    3: [["klaviatur", "tabelle"], "Hilfen: Klaviatur und Terz"],
    5: [["tabelle"], "Hilfen: Haupt- und Nebenstufen"],
    7: [["tabelle"], "Hilfen: Kadenz"],
  });
});

test("Tabellen je Stufe: aus den Bausteinen von dreiklang-hilfen und den eigenen Zeilen zusammengesetzt", () => {
  assert.equal(H.HILFEN[1].helpTable(), terzTabelle() + typenTabelle(["dur", "moll"]) + H.symbolRegel());
  assert.equal(H.HILFEN[3].helpTable(), terzTabelle() + H.symbolRegel());
  assert.equal(H.HILFEN[5].helpTable(), stufenTabelle());
  assert.equal(H.HILFEN[7].helpTable(), H.kadenzSchema() + stufenTabelle());
  // Stufe 3 zeigt keine Typen-Tabelle (dort steht das Tongeschlecht schon im Symbol)
  assert.ok(!H.HILFEN[3].helpTable().includes(typenTabelle(["dur", "moll"])));
});

test("Symbol-Regel: C = C-Dur-Dreiklang · Cm = c-Moll-Dreiklang, mit music.js nachgerechnet", () => {
  const h = H.symbolRegel();
  assert.match(h, /^<p class="kd-hilfe-regel">[^<]*<\/p>$/);
  assert.equal(text(h), "C = C-Dur-Dreiklang · Cm = c-Moll-Dreiklang");
  // Die beiden Dreiklänge auf C: große + kleine bzw. kleine + große Terz
  const C = N("C", 4), dur = [C, N("E", 4), N("G", 4)], moll = [C, N("E", 4, -1), N("G", 4)];
  assert.equal(typVon(dur), "dur");
  assert.equal(typVon(moll), "moll");
  assert.equal(text(h), `${symbolVon(C, "dur")} = C-Dur-Dreiklang · ${symbolVon(C, "moll")} = c-Moll-Dreiklang`);
});

test("Kadenz-Schema: I – IV – V – I, darunter Tonika – Subdominante – Dominante – Tonika; ohne Tonart", () => {
  const h = H.kadenzSchema();
  // geändert (Welle Kadenz, Korrektur-AP): Zeile der Stufen unteilbar (Prüfung AP 7b, B2); die Namen darunter bleiben
  // teilbar (sie brechen über css .kd-hilfe-namen text-wrap: balance ausgewogen um, B2/K2)
  // geändert (Welle Kadenz, C1): vor jedem Strich der Namen ein geschütztes Leerzeichen, danach ein gewöhnliches – die
  // Zeile bricht nur nach einem Strich um, keine Zeile beginnt mit „–“ (Prüfung Korrektur-AP, C1: bei 320 px „Tonika –
  // Subdominante / – Dominante – Tonika“); Wortlaut gleich
  assert.equal(h, `<div class="kd-hilfe-schema"><p class="kd-hilfe-stufen">${FORMEL}</p><p class="kd-hilfe-namen">Tonika\u00a0– Subdominante\u00a0– Dominante\u00a0– Tonika</p></div>`);
  assert.equal(H.KADENZ_NAMEN, "Tonika\u00a0– Subdominante\u00a0– Dominante\u00a0– Tonika");
  assert.equal(H.KADENZ_NAMEN.replace(/\u00a0/g, " "), "Tonika – Subdominante – Dominante – Tonika");
  assert.deepEqual(H.FUNKTIONEN, { 1: "Tonika", 4: "Subdominante", 5: "Dominante" });
  for (const k of MAJOR_KEYS) assert.ok(!text(h).includes(k.name) && !text(h).includes(gName(k.tonic) + " "), k.name);
  assert.ok(!/Dur|Moll/.test(text(h)));
});

test("Texte je Stufe (Abschnitt 4), Halbtöne mit music.js nachgezählt", () => {
  assert.deepEqual({ ...H.HILFE_TEXT }, {
    1: "Zähle die Halbtöne von Ton zu Ton: 4 = große Terz, 3 = kleine Terz. Der Tonname im Symbol (C, Fis, Es …) ist der Grundton, in Grundstellung der unterste Ton. Moll bekommt ein „m“.",
    3: "Ohne „m“: über dem Grundton eine große Terz (4 Halbtöne). Mit „m“: eine kleine Terz (3 Halbtöne). Die Starttaste („Start“, kurz „S“) zählt nicht.",
    5: "Zähle vom Grundton der Tonart, er ist die I.\u00a0Stufe. Hauptstufen I, IV, V: Dur. Nebenstufen II, III, VI: Moll, mit „m“.",
    // geändert (Welle Kadenz, Korrektur-AP): Formel unteilbar (Prüfung AP 7b, B2/K1: „I – IV / – V – I“ bei 320 px)
    7: `Die einfache Kadenz hat vier Akkorde: ${FORMEL}. I, IV und V sind die Hauptstufen, alle drei Dur.`,
  });
  // große Terz = 4, kleine = 3 Halbtöne (C – E, C – Es)
  assert.equal(midi(N("E", 4)) - midi(N("C", 4)), 4);
  assert.equal(midi(N("E", 4, -1)) - midi(N("C", 4)), 3);
  // Haupt- und Nebenstufen: an jeder Dur-Tonart aus den Halbtönen der Stufendreiklänge nachgerechnet
  const sc = (k) => [0, 2, 4, 5, 7, 9, 11].map((s, i) => { const l = ["C", "D", "E", "F", "G", "A", "H"][(["C", "D", "E", "F", "G", "A", "H"].indexOf(k.tonic.letter) + i) % 7]; return { l, s }; });
  for (const k of MAJOR_KEYS) {
    // Halbtonzahl über dem Grundton je Stufe; Dreiklang aus Stufe d, d+2, d+4
    const st = sc(k).map((x) => x.s), typ = (d) => { const a = st[d - 1], b = st[(d + 1) % 7] + (d + 1 >= 7 ? 12 : 0), c = st[(d + 3) % 7] + (d + 3 >= 7 ? 12 : 0); return `${b - a},${c - b}`; };
    assert.deepEqual([1, 4, 5].map(typ), ["4,3", "4,3", "4,3"], k.name);
    assert.deepEqual([2, 3, 6].map(typ), ["3,4", "3,4", "3,4"], k.name);
  }
});

test("Keine Hilfe hängt von der Aufgabe ab: Tabelle und Text gleich über alle Aufgaben der Stufe und jedes vz", () => {
  for (const no of [1, 3, 5, 7]) {
    const l = level(no), tab = l.helpTable();
    assert.equal(l.helpTable(), tab, no);
    for (const it of alle(no)) {
      const q = { item: it, clef: it.clef, ...H.hilfeMarken(no, it) };
      const h = helpsHtml(l, q);
      assert.ok(h.includes(`<div class="help-table-wrap">${tab}</div>`), `${no} ${it.key}`);
      assert.ok(h.includes(`<p class="small help-text">${H.HILFE_TEXT[no]}</p>`), `${no} ${it.key}`);
      // ohne Klaviatur ist das ganze HTML für jede Aufgabe gleich
      if (!l.helps.includes("klaviatur")) assert.equal(h, helpsHtml(l, { item: alle(no)[0], clef: "treble" }), `${no} ${it.key}`);
    }
  }
});

test("Z6: Stufen 1 und 2 markieren genau die drei Töne der Zeile (sie stehen schon da), mit Ausschnitt über die drei", () => {
  let n = 0, unter = 0;
  for (const no of [1, 2]) for (const it of alle(no)) {
    const m = H.hilfeMarken(no, it);
    assert.deepEqual(Object.keys(m), ["helpMarks", "helpFrom"], it.key);
    assert.deepEqual(m.helpMarks.map(midi), it.notes.map(midi), it.key);
    // Anfang: das C auf oder unter dem tiefsten Ton (sonst fehlt im Violinschlüssel ces' von Ces-Dur, MIDI 59)
    const lo = Math.min(...it.notes.map(midi));
    assert.equal(m.helpFrom, lo - (lo % 12), it.key);
    assert.ok(Math.max(...it.notes.map(midi)) < m.helpFrom + 12 * helpOctaves({ ...m }), `${it.key}: alle Töne in den Oktaven`);
    assert.notEqual(m.helpMarks, it.notes, "eigene Liste (der Vorrat ist eingefroren)");
    const svg = helpKeysHtml({ clef: it.clef, ...m });
    assert.deepEqual(marken(svg), it.notes.map(midi).sort((a, b) => a - b), it.key);
    // alle drei Töne liegen auf der Klaviatur
    for (const t of it.notes) assert.ok(tastenMidi(svg).includes(midi(t)), `${it.key}: ${gName(t)} auf der Klaviatur`);
    if (it.notes.some((t) => midi(t) < HELP_FROM[it.clef])) unter++;
    n++;
  }
  assert.ok(n > 100);
  assert.ok(unter > 0, "es gibt Töne unter dem festen Anfang der Klaviatur (Ces-Dur im Violinschlüssel, vz 6 und 7)");
});

test("Z6: Stufen 3 und 4 markieren nur den Grundton – nie Terz oder Quinte; beide Oktaven ab dem C unter dem Grundton, die Terz liegt darin", () => {
  let n = 0;
  for (const no of [3, 4]) for (const it of alle(no)) {
    const m = H.hilfeMarken(no, it), root = it.notes[0], terz = it.notes[1], quinte = it.notes[2];
    // Grundton = der unterste Ton in Grundstellung, unabhängig vom Feld root gerechnet
    assert.ok(dia(terz) - dia(root) === 2 && dia(quinte) - dia(terz) === 2, it.key);
    assert.deepEqual(m.helpMarks.map(midi), [midi(root)], it.key);
    assert.equal(m.helpFrom, midi(root) - (midi(root) % 12), it.key);
    const q = { clef: it.clef, ...m };
    assert.equal(helpFrom(q), m.helpFrom);
    const svg = helpKeysHtml(q);
    assert.deepEqual(marken(svg), [midi(root)], it.key);
    assert.ok(!marken(svg).includes(midi(terz)) && !marken(svg).includes(midi(quinte)), it.key);
    // mit einem markierten Ton kein Ausschnitt: alle Tasten der Oktaven (helpOctaves) ab helpFrom
    const ks = tastenMidi(svg);
    assert.equal(Math.min(...ks), m.helpFrom, it.key);
    assert.ok(Math.max(...ks) >= m.helpFrom + 12 * helpOctaves(q) - 1, it.key);
    // die Terz (gesucht) liegt auf der Klaviatur, ohne Marke
    assert.ok(ks.includes(midi(terz)), `${it.key}: Terz ${gName(terz)} auf der Klaviatur`);
    assert.ok(midi(terz) - m.helpFrom <= 11 + 4, it.key);
    n++;
  }
  assert.ok(n > 100);
});

test("Z6: Stufen 5 bis 8 ohne Klaviatur und ohne Marken; die Tabellen nennen keine Tonart und kein Symbol", () => {
  for (const no of [5, 6, 7, 8]) for (const it of alle(no).slice(0, 12)) assert.deepEqual(H.hilfeMarken(no, it), { helpMarks: [] }, `${no}`);
  for (const no of [5, 7]) {
    const t = text(H.HILFEN[no].helpTable()) + " " + H.HILFE_TEXT[no];
    for (const k of MAJOR_KEYS) assert.ok(!t.includes(k.name), `${no}: ${k.name}`);
    // kein Akkordsymbol (Tonname mit oder ohne „m“ als ganzes Wort); erlaubt sind die römischen Stufen
    const SYMBOLE = new Set(MAJOR_KEYS.flatMap((k) => [symbolVon(k.tonic, "dur"), symbolVon(k.tonic, "moll")]));
    const woerter = t.split(/[^\p{L}]+/u).filter((w) => SYMBOLE.has(w));
    assert.deepEqual(woerter, [], `${no}`);
  }
  // Stufen 1 und 3 nennen als Beispiel nur C (beide Formen) und die Namensbeispiele C, Fis, Es – unabhängig von der Aufgabe
  for (const no of [1, 3]) assert.ok(!/[A-H](is|es|s)?m?-Dur|-Moll(?!-Dreiklang)/.test(H.HILFE_TEXT[no]), no);
});

test("Die Hilfen ändern sich nicht mit vz (die Tabellen lesen keinen Spielstand)", () => {
  for (const no of [1, 3, 5, 7]) {
    const l = level(no), tab = l.helpTable();
    for (const vz of VZS) {
      const q = { item: vorrat(no, vz)[0], clef: "treble", ...H.hilfeMarken(no, vorrat(no, vz)[0]) };
      assert.ok(helpsHtml(l, q, { state: { klasse: { jahrgang: 7, vz } } }).includes(tab), `${no} vz ${vz}`);
    }
  }
});

test("Klassen: eigene nur mit kd-hilfe-, sonst die dk-hilfe-Tabellen; keine festen Farben, kein style; Tags gehen auf", () => {
  for (const no of [1, 3, 5, 7]) {
    const h = H.HILFEN[no].helpTable();
    const cls = [...h.matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1].split(" "));
    for (const c of cls) assert.ok(/^(kd-hilfe-|dk-hilfe-)/.test(c), `${no}: Klasse ${c}`);
    assert.ok(!/#[0-9a-f]{3,6}\b|rgb\(|style=/i.test(h), no);
    for (const tag of ["table", "tr", "td", "th", "p", "div", "thead", "tbody"]) {
      const auf = (h.match(new RegExp(`<${tag}[\\s>]`, "g")) || []).length, zu = (h.match(new RegExp(`</${tag}>`, "g")) || []).length;
      assert.equal(auf, zu, `${no}: <${tag}>`);
    }
  }
  for (const h of [H.symbolRegel(), H.kadenzSchema()]) for (const m of h.matchAll(/class="([^"]+)"/g)) assert.ok(m[1].startsWith("kd-hilfe-"), m[1]);
});

test("Wortliste und kombinierende Zeichen: direkt an allen Texten und Tabellen von kadenz-hilfen.js", () => {
  const alles = [H.symbolRegel(), H.kadenzSchema(), ...Object.values(H.FUNKTIONEN), ...Object.values(H.HILFE_TEXT),
    ...[1, 3, 5, 7].flatMap((no) => [H.HILFEN[no].helpsTitle, H.HILFEN[no].helpTable(), ...H.HILFEN[no].helps])];
  for (const s of alles) {
    assert.ok(!FORBIDDEN.test(s), s);
    assert.ok(!MARK.test(s), s);
  }
  // Gegenprobe der Prüfungen
  assert.ok(FORBIDDEN.test("Das war ein Fehler") && FORBIDDEN.test("Held") && !FORBIDDEN.test("Notenheld"));
  assert.ok(MARK.test("á"));
});

test("Deutsche Namen: kein englisches Bb, kein „B flat“, Symbole und Beispiele mit H, B, Fis, Es", () => {
  const alles = [H.symbolRegel(), H.kadenzSchema(), ...Object.values(H.HILFE_TEXT), ...[1, 3, 5, 7].map((no) => H.HILFEN[no].helpTable())].map(text).join(" ");
  assert.ok(!/\b[A-H]b\b|B flat|\bflat\b|\bsharp\b|\bmaj\b|\bmin\b/.test(alles));
  assert.ok(alles.includes("C, Fis, Es"));
  assert.ok(ROMAN.includes("IV"));
});
