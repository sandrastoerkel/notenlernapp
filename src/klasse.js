// Jahrgang über den Lehrkraft-Link (Welle 11, Schritt 11). Reines Modul: keine Seite, kein Speicher.
// Die Einstellung kommt nur über einen Link der Lehrkraft auf das Gerät (#klasse=6, #klasse=6&zweig=mug,
// #klasse=6&dran=intervalle:6,dreiklang:2, #klasse=keine) und wird erst nach einer Bestätigung gespeichert
// (app.js, store.setKlasse). Leitsatz: Der Jahrgang ordnet und öffnet, er sperrt nie etwas.

export const JAHRGAENGE = [5, 6, 7, 8, 9, 10, 11, 12, 13];
export const ZWEIGE = ["mug"]; // Musisches Gymnasium; sonst zweig = null

// Tonarten-Auswahl der Lehrkraft „bis n Vorzeichen“ (Welle 13, Entscheidung 2; PLAN Welle 13, Abschnitt 9): gilt für
// die Stufen mit Tonart in „Dreiklänge“ (Stufendreiklänge, Dominantseptakkord). Im Link als vz=n, nur wenn n von der
// Voreinstellung 4 abweicht; im Spielstand als klasse.vz. Kanonische Form überall: das Feld vz steht nur da, wenn es
// von 4 abweicht (fehlt es, gilt 4) – so bleiben Einstellungen ohne Tonarten-Auswahl genau wie bisher.
export const VZ_MIN = 2;
export const VZ_MAX = 7;
export const VZ_STANDARD = 4;
export const VZ_WERTE = Object.freeze(Array.from({ length: VZ_MAX - VZ_MIN + 1 }, (_, i) => VZ_MIN + i));
const validVz = (n) => Number.isInteger(n) && n >= VZ_MIN && n <= VZ_MAX;
// vz einer Einstellung (fehlt oder unbrauchbar → 4)
const vzVon = (k) => (k && validVz(k.vz) ? k.vz : VZ_STANDARD);
// Tonarten-Auswahl aus dem Spielstand: klasse.vz (2 bis 7); ohne Spielstand, ohne Jahrgang oder mit unbrauchbarem
// Wert 4. Rein, liest nur.
export const vzOf = (state) => vzVon(state && state.klasse);

// „dran bis Stufe n“ je Paket-ID (0 = noch nichts aus dem Paket). Jeder Jahrgang enthält alles Frühere.
// Quelle: LehrplanPLUS Gymnasium Bayern, Fachlehrplan Musik, Lernbereich 4 „Musik und ihre Grundlagen“, abgerufen
// am 25.11.2026 (Zitate und Begründung in docs/PLAN.md, Welle 11, Abschnitt 4):
// - 5 (Mu5): „Tonhöhen im Violin- und Bassschlüssel, Kreuz- und b-Vorzeichen …“ → Noten lesen 1–15
//   (beide Schlüssel und beide Vorzeichen, deshalb auch die Stufen 13 und 14; PLAN Welle 12, Abschnitt 9);
//   „Noten- und Pausenwerte bis zum Sechzehntelwert“ → Notenwerte 1–5, dazu 6–10 (Punktierung, Takt füllen; nicht
//   wörtlich genannt, [OFFEN Sandra]); „diatonische Intervalle“ → Intervalle 1–2; „Ganz- und Halbtonschritt“,
//   „Dur-Tonleitern mit unterschiedlichen Grundtönen“ → Tonschritte 1–3 und Tonleitern 1–6 (bis Welle 16:
//   Tonleitern 1–9; die drei Stufen „Ganz- und Halbtonschritte“ sind seit Welle 16 das Paket schritte); „Dur-Dreiklang (Grundform)“ hat keine eigene
//   Stufe (Dreiklänge 1 fragt Dur oder Moll) → 0 [OFFEN Sandra].
// - 6 (Mu6): „Intervalle bis zur Oktave: rein, groß und klein“ → Intervalle 1–4; nur MuG „übermäßige und verminderte
//   Intervalle“ → Intervalle 1–10; „Tonleitern und Dreiklänge in Dur und Moll; Dreiklangsumkehrung“ → Tonschritte
//   1–3 und Tonleitern 1–10 (bis Welle 16 Tonleitern 1–13; 7–8 und die parallele Molltonart als Auslegung, [OFFEN Sandra]), Dreiklänge 1–8 (Welle 13: Dur und Moll
//   1–2, Umkehrungen 5–6, Grundton 7–8; vermindert und übermäßig 3–4 liegen in der Reihe davor; Sandra 26.11.2026:
//   passt so).
// - 7 (Mu7): „Haupt- und Nebenstufen“ → Dreiklänge 9–10; Kompetenzerwartung für alle „… ebenso wie den
//   Dominantseptakkord … auf der Grundlage von Akkordsymbolen“ → 11–14 (Welle 13, Entscheidung 6); nur MuG
//   „Dominantseptakkord und seine Umkehrungen“ → 15–16 (Entscheidung 3). Seit Welle 13 ersetzt das Paket „Dreiklänge“
//   (dreiklang, 16 Stufen) „Dreiklänge und Quintenzirkel“ (akkorde, 6 Stufen); alte Links mit dran=akkorde:n rechnet
//   parseLink um (DRAN_AKKORDE).
// - 8 bis 13 (Mu8 bis Mu13): keine weiteren Inhalte aus dem Umfang der App; alles ist Wiederholung (der
//   Dominantseptakkord bleibt „Schon dran gewesen“, Entscheidung 6). Intervalle 5–10 bleiben außerhalb des MuG
//   „Darüber hinaus“ [OFFEN Sandra].
// - Hören (hoeren, seit Welle 14; LehrplanPLUS wie oben, Lernbereich 4, abgerufen am 04.12.2026, Zitate in
//   docs/PLAN.md, Welle 14, Abschnitt 9): 5 → 4 (Mu5 Inhalt „Ganz- und Halbtonschritt“ → 1–2, Hören dort nicht
//   wörtlich; MuG Mu5 „erfassen kurze rhythmische Folgen hörend“, für alle angelehnt an „Melodie- und
//   Rhythmusverläufe … praktisch nach[vollziehen]“ → 3–4); ab 6 → 10 (Mu6 „bestimmen Intervalle bis zur Quinte sowie
//   Dreiklangsformen in Dur und Moll nach dem Höreindruck“ → 5–10), danach Wiederholung. MuG wie die anderen (die
//   MuG-Inhalte zum Hören, Tonfolgen notieren, sind nicht in Welle 14).
// - Kadenz und Akkordsymbole (kadenz, seit Welle Kadenz; LehrplanPLUS wie oben, Musik 7, Lernbereich 4, abgerufen am
//   25.11.2026 und 04.12.2026, Zitate in docs/PLAN.md, Welle „Kadenz + Akkordsymbole“, „Quelle“, und F14): 5 und 6 → 0;
//   ab 7 → 8 (Mu7 Inhalte „Aspekte der Harmonik: Einfache Kadenz, Haupt- und Nebenstufen“, Kompetenzerwartung „…
//   verwenden sie, ebenso wie den Dominantseptakkord, bei der Liedbegleitung auf der Grundlage von Akkordsymbolen.“
//   → 1–8), danach Wiederholung („Schon dran gewesen“). MuG wie die anderen.
// - Hören 2 (klang, seit Welle Hören 2; LehrplanPLUS wie oben, nicht neu abgerufen, Zitate in docs/PLAN.md, Welle
//   „Hören 2“, „Quelle“ und Abschnitt 7): 5 → 0; 6 → 4 (Mu6 „bestimmen Intervalle bis zur Quinte sowie
//   Dreiklangsformen in Dur und Moll nach dem Höreindruck“ – der Satz sagt nicht, ob nacheinander oder zusammen – →
//   Intervalle im Zusammenklang 1–4); ab 7 → 8 (Mu7 „Aspekte der Harmonik: Einfache Kadenz, Haupt- und Nebenstufen“
//   und „… ebenso wie den Dominantseptakkord …“ → Auflösung und Kadenz hören 5–8; das Hören steht dort nicht
//   wörtlich, „angelehnt an den LehrplanPLUS“), danach Wiederholung. MuG wie die anderen.
const D5 = { noten: 15, notenwerte: 10, schritte: 3, intervalle: 2, tonleitern: 6, dreiklang: 0, kadenz: 0, hoeren: 4, klang: 0 };
const D6 = { noten: 15, notenwerte: 10, schritte: 3, intervalle: 4, tonleitern: 10, dreiklang: 8, kadenz: 0, hoeren: 10, klang: 4 };
const D7 = { noten: 15, notenwerte: 10, schritte: 3, intervalle: 4, tonleitern: 10, dreiklang: 14, kadenz: 8, hoeren: 10, klang: 8 };
// Musisches Gymnasium: ab Jahrgang 6 alle zehn Stufen der Intervalle, ab Jahrgang 7 alle 16 Stufen der Dreiklänge;
// Hören, Kadenz und Hören 2 wie ohne Zweig
const mug = (d, j) => ({ ...d, ...(j >= 6 ? { intervalle: 10 } : {}), ...(j >= 7 ? { dreiklang: 16 } : {}) });

// Alte Links (bis Welle 12) nennen das frühere Paket „Dreiklänge und Quintenzirkel“ als dran=akkorde:m (m von 0 bis 6).
// parseLink rechnet m in „dran bis Stufe n“ von „Dreiklänge“ um: 0→0, 1→2, 2→4, 3→8, 4→8, 5→8, 6→10 (dieselbe Tabelle
// wie die Umstellung der Spielstände, store.js re-exportiert sie). akkorde und dreiklang im selben Link → verworfen.
export const ALTE_PAKET_ID = "akkorde";
export const NEUE_PAKET_ID = "dreiklang";
export const DRAN_AKKORDE = Object.freeze({ 0: 0, 1: 2, 2: 4, 3: 8, 4: 8, 5: 8, 6: 10 });
const AKKORDE_STUFEN = 6;

export const DRAN = Object.freeze(Object.fromEntries(JAHRGAENGE.map((j) =>
  [j, Object.freeze({ ...(j === 5 ? D5 : j === 6 ? D6 : D7) })])));
export const DRAN_MUG = Object.freeze(Object.fromEntries(JAHRGAENGE.map((j) =>
  [j, Object.freeze(mug(DRAN[j], j))])));

// Voreinstellung eines Jahrgangs (neues Objekt); null für einen Jahrgang außerhalb 5 … 13
export function dranFor(jahrgang, zweig = null) {
  const t = zweig === "mug" ? DRAN_MUG : DRAN;
  return t[jahrgang] ? { ...t[jahrgang] } : null;
}

const validJahrgang = (j) => Number.isInteger(j) && JAHRGAENGE.includes(j);
const validZweig = (z) => z === null || ZWEIGE.includes(z);
// Stufenzahl eines Pakets (höchste Nummer)
const levelCount = (pack) => pack.levels.length;

// Zahl ohne führende Null, nur Ziffern („0“, „7“, „12“); sonst NaN
const strictInt = (t) => (/^(0|[1-9][0-9]?)$/.test(t) ? Number(t) : NaN);

/* ---------- Vorschlag zum Wiederholen (Welle 15 E, PLAN Welle 15 E, Abschnitt 3.1) ----------
Fünfte Angabe des Lehrkraft-Links, immer zusammen mit klasse=N: stoff=<paket>:<maske>(,<paket>:<maske>)*. Die Maske
ist eine Hexzahl in Kleinbuchstaben ohne führende Null, größer 0, höchstens STOFF_HEX_MAX Ziffern; Bit n − 1 steht für
Stufe n des Pakets (level.no ?? i + 1). Wählbar sind nur Stufen ohne Hilfen (dieselbe Regel wie repeat.inBox; klasse.js
bindet nichts ein, ein Test verlangt die Gleichheit für jede Stufe aller PACKS). Im Ergebnis von parseLink und im
Spielstand (klasse.stoff, geschrieben nur in store.setKlasse) ist der Vorschlag eine Liste von Stufen-IDs in der
Reihenfolge der Pakete, mindestens eine; ohne Vorschlag fehlt das Feld (kanonisch wie vz). Der Vorschlag öffnet und
sperrt nichts. Gelesen wird k.stoff in diesem Modul nur über stoffVon. Wer Stufen-IDs umbenennt, benennt auch
klasse.stoff um (wie state.stoff); alte Links nennen dann alte Nummern (wie dran). */
export const STOFF_HEX_MAX = 7;
// Höchste Stufennummer, die eine Maske tragen kann (7 Hexziffern = 28 Bit)
export const STOFF_STUFEN_MAX = STOFF_HEX_MAX * 4;
// Maske: Kleinbuchstaben-Hex ohne führende Null (damit nicht 0), 1 bis STOFF_HEX_MAX Ziffern
const STOFF_MASKE = new RegExp(`^[1-9a-f][0-9a-f]{0,${STOFF_HEX_MAX - 1}}$`);
// Stufe ohne Hilfen (Regel wie repeat.inBox)
const ohneHilfen = (level) => !!level && !(Array.isArray(level.helps) && level.helps.length > 0);
// Stufen eines Pakets, die in einen Vorschlag dürfen: [{ id, no }] in der Reihenfolge des Pakets
export const stoffWaehlbar = (pack) => (pack && Array.isArray(pack.levels) ? pack.levels : [])
  .map((l, i) => ({ l, no: l.no ?? i + 1 })).filter((x) => ohneHilfen(x.l)).map((x) => ({ id: x.l.id, no: x.no }));
// Vorschlag einer Einstellung: die Zeichenketten aus k.stoff (roh, ohne Abgleich mit den Paketen), sonst []
export const stoffVon = (k) => (k && Array.isArray(k.stoff) ? k.stoff.filter((id) => typeof id === "string") : []);
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const gleicheMenge = (a, b) => {
  const x = new Set(a), y = new Set(b);
  return x.size === y.size && [...x].every((id) => y.has(id));
};

// Angabe stoff=… lesen: Liste der Stufen-IDs in der Reihenfolge der Pakete oder null (streng: unbekanntes, altes oder
// doppeltes Paket, Maske nicht kanonisch, gesetztes Bit ohne Stufe oder auf einer Stufe mit Hilfen)
function parseStoff(wert, packs) {
  const masken = {};
  for (const item of wert.split(",")) {
    const m = /^([a-z]+):(.*)$/.exec(item);
    if (!m || m[1] === ALTE_PAKET_ID || own(masken, m[1]) || !STOFF_MASKE.test(m[2])) return null;
    const pack = packs.find((p) => p.id === m[1]);
    if (!pack) return null;
    const maske = parseInt(m[2], 16);
    const waehlbar = stoffWaehlbar(pack);
    const ids = [];
    for (let bit = 0; bit < STOFF_STUFEN_MAX; bit++) {
      if (!(Math.floor(maske / 2 ** bit) % 2)) continue;
      const w = waehlbar.find((x) => x.no === bit + 1);
      if (!w) return null;
      ids.push(w.id);
    }
    masken[m[1]] = new Set(ids);
  }
  return packs.flatMap((p) => (masken[p.id] ? p.levels.filter((l) => masken[p.id].has(l.id)).map((l) => l.id) : []));
}

// Ist die Adresse eine Jahrgangs-Angabe (dann prüft app.js sie und zeigt bei Fehlern den Hinweis)? Gilt für jede
// Angabe mit klasse, zweig, dran, vz oder stoff, auch in falscher Schreibweise (#Klasse=6), damit ein verunglückter Link
// nicht stillschweigend übergangen wird.
export function isKlasseLink(hash) {
  const h = String(hash || "").replace(/^[^#]*#/, "");
  return h.split("&").some((p) => /^(klasse|zweig|dran|vz|stoff)(=|$)/i.test(p));
}

// Adresse (ganzer Link oder nur "#…") lesen. Ergebnis { jahrgang, zweig, dran } (dran vollständig je Paket), dazu vz,
// wenn die Tonarten-Auswahl von 4 abweicht (sonst fehlt das Feld, siehe VZ_STANDARD), und stoff, wenn der Link einen
// Vorschlag zum Wiederholen trägt (Welle 15 E; sonst fehlt das Feld), { keine: true } oder null.
// Streng: nur die Formen
//   klasse=N · klasse=N&zweig=mug · klasse=N&dran=<paket>:<n>,… · klasse=N&zweig=mug&dran=… · klasse=keine,
//   jede der ersten vier auch mit &vz=n (n von 2 bis 7) und/oder &stoff=<paket>:<maske>,… (parseStoff)
// (Reihenfolge der Angaben beliebig). Null bei leerem Wert, unbekannter oder doppelter Angabe, unbekanntem oder
// doppeltem Paket, Zahl außerhalb 0 … Stufenzahl, Jahrgang außerhalb 5 … 13, vz außerhalb 2 … 7 oder mit führender
// Null, vz oder stoff zusammen mit klasse=keine, ungültigem Vorschlag und bei Großschreibung.
export function parseLink(hash, packs) {
  let h = String(hash || "");
  const at = h.indexOf("#");
  if (at >= 0) h = h.slice(at + 1);
  try { h = decodeURIComponent(h); } catch (e) { return null; }
  if (!h) return null;
  const params = {};
  for (const part of h.split("&")) {
    const m = /^([a-z]+)=(.*)$/.exec(part);
    if (!m || !["klasse", "zweig", "dran", "vz", "stoff"].includes(m[1]) || m[1] in params || m[2] === "") return null;
    params[m[1]] = m[2];
  }
  if (!("klasse" in params)) return null;
  if (params.klasse === "keine") return Object.keys(params).length === 1 ? { keine: true } : null;
  const jahrgang = strictInt(params.klasse);
  if (!validJahrgang(jahrgang)) return null;
  let zweig = null;
  if ("zweig" in params) {
    if (!ZWEIGE.includes(params.zweig)) return null;
    zweig = params.zweig;
  }
  const dran = dranFor(jahrgang, zweig);
  if ("dran" in params) {
    const seen = new Set();
    for (const item of params.dran.split(",")) {
      const m = /^([a-z]+):([0-9]+)$/.exec(item);
      // alte Paket-ID: zählt wie „dreiklang“ (doppelt → verworfen), Zahl nach der alten Stufenzahl geprüft
      const alt = !!m && m[1] === ALTE_PAKET_ID && packs.some((p) => p.id === NEUE_PAKET_ID);
      const id = alt ? NEUE_PAKET_ID : m && m[1];
      if (!m || seen.has(id)) return null;
      const n = strictInt(m[2]);
      if (alt) {
        if (!(n >= 0 && n <= AKKORDE_STUFEN)) return null;
        seen.add(id);
        dran[id] = DRAN_AKKORDE[n];
        continue;
      }
      const pack = packs.find((p) => p.id === id);
      if (!pack || !(n >= 0 && n <= levelCount(pack))) return null;
      seen.add(id);
      dran[id] = n;
    }
  }
  // nur Pakete, die es gibt (die Tabelle nennt alle neun); die Voreinstellung der Pakete aus NEU_SEIT_W14 bleibt
  // auch ohne das Paket stehen (so ist das Ergebnis vor und nach dem Eintragen des Pakets „Hören“ dasselbe)
  for (const id of Object.keys(dran)) if (!packs.some((p) => p.id === id) && !NEU_SEIT_W14.includes(id)) delete dran[id];
  const out = { jahrgang, zweig, dran };
  if ("vz" in params) {
    const vz = strictInt(params.vz);
    if (!validVz(vz)) return null;
    if (vz !== VZ_STANDARD) out.vz = vz;
  }
  if ("stoff" in params) {
    const stoff = parseStoff(params.stoff, packs);
    if (!stoff) return null;
    out.stoff = stoff;
  }
  return out;
}

// Link für die Klasse: base + "#klasse=…". k = null oder { keine: true } → "#klasse=keine". Genannt wird nur,
// was von der Voreinstellung abweicht (zweig=mug, dran nur für abweichende Pakete, in der Reihenfolge der Pakete,
// vz nur, wenn es nicht 4 ist, stoff nur mit Vorschlag; Reihenfolge klasse, zweig, dran, vz, stoff). stoff nennt nur
// Pakete mit mindestens einer vorgeschlagenen Stufe, in der Reihenfolge der Pakete (Welle 15 E); jeder Link ohne
// Vorschlag bleibt Zeichen für Zeichen wie vorher.
// parseLink(buildLink(base, k, packs), packs) ergibt wieder k (mit vollständigem dran; vz: 4 fällt weg; stoff in der
// Reihenfolge der Pakete, ein leerer Vorschlag fällt weg).
export function buildLink(base, k, packs) {
  const b = String(base || "").replace(/#.*$/, "");
  if (!k || k.keine) return `${b}#klasse=keine`;
  if (!validJahrgang(k.jahrgang) || !validZweig(k.zweig ?? null)) throw new Error("Ungültiger Jahrgang");
  if (k.vz !== undefined && k.vz !== null && !validVz(k.vz)) throw new Error("Ungültige Tonarten-Auswahl");
  const vz = vzVon(k);
  const zweig = k.zweig ?? null;
  const def = dranFor(k.jahrgang, zweig);
  const diff = packs
    .filter((p) => k.dran && k.dran[p.id] !== undefined && k.dran[p.id] !== def[p.id])
    .map((p) => {
      const n = k.dran[p.id];
      if (!Number.isInteger(n) || n < 0 || n > levelCount(p)) throw new Error(`Ungültige Stufe für ${p.id}`);
      return `${p.id}:${n}`;
    });
  const stoff = stoffTeil(k, packs);
  return `${b}#klasse=${k.jahrgang}${zweig ? `&zweig=${zweig}` : ""}${diff.length ? `&dran=${diff.join(",")}` : ""}`
    + (vz !== VZ_STANDARD ? `&vz=${vz}` : "") + (stoff ? `&stoff=${stoff}` : "");
}

// Wert der Angabe stoff für buildLink ("" ohne Vorschlag). Wirft bei einem Vorschlag, der keine Liste von Stufen-IDs
// ist, und bei einer ID, die keine Stufe ohne Hilfen der Pakete ist („Ungültiger Vorschlag“).
function stoffTeil(k, packs) {
  if (k.stoff === undefined || k.stoff === null) return "";
  if (!Array.isArray(k.stoff) || !k.stoff.every((id) => typeof id === "string")) throw new Error("Ungültiger Vorschlag");
  // je Paket die Nummern der vorgeschlagenen Stufen (doppelte IDs zählen einmal)
  const nummern = new Map();
  for (const id of k.stoff) {
    const pack = packs.find((p) => stoffWaehlbar(p).some((w) => w.id === id));
    const w = pack && stoffWaehlbar(pack).find((x) => x.id === id);
    if (!w || !Number.isInteger(w.no) || w.no < 1 || w.no > STOFF_STUFEN_MAX) throw new Error("Ungültiger Vorschlag");
    if (!nummern.has(pack.id)) nummern.set(pack.id, new Set());
    nummern.get(pack.id).add(w.no);
  }
  const maske = (nos) => [...nos].reduce((m, no) => m + 2 ** (no - 1), 0);
  return packs.filter((p) => nummern.has(p.id)).map((p) => `${p.id}:${maske(nummern.get(p.id)).toString(16)}`).join(",");
}

// Pakete, die nach dem Start der Jahrgänge dazukamen (Welle 14, PLAN Abschnitt 9; seit Welle Kadenz auch „kadenz“,
// PLAN Welle Kadenz, Abschnitt 6 und F14; seit Welle Hören 2 auch „klang“, PLAN Welle „Hören 2“, Abschnitt 7 – der
// Name der Liste bleibt). Fehlt ihr Schlüssel in einem gespeicherten oder
// verlinkten dran (Einstellung von vor Welle 14 bzw. von vor Welle Kadenz), gilt die Voreinstellung des Jahrgangs und
// Zweigs – kanonische Form wie vz: Es wird nichts umgestellt und nichts gespeichert. Für die alten Pakete bleibt
// „fehlt = 0“.
export const NEU_SEIT_W14 = Object.freeze(["hoeren", "kadenz", "klang"]);

// „dran bis Stufe n“ eines Pakets aus einer Einstellung k ({ jahrgang, zweig, dran }) – die einzige Stelle, die
// k.dran liest (dranOf, sameKlasse, eigen; store.klasseDran). Ganze Zahl ≥ 0 aus k.dran[packId]; fehlt der Schlüssel
// und steht packId in NEU_SEIT_W14, die Voreinstellung (dranFor(k.jahrgang, k.zweig)[packId], 0 ohne gültigen
// Jahrgang); ein vorhandener, unbrauchbarer Wert (keine ganze Zahl ≥ 0) und alles andere: 0.
export function dranBis(k, packId) {
  if (!k || typeof k !== "object") return 0;
  const d = k.dran && typeof k.dran === "object" && !Array.isArray(k.dran) ? k.dran : {};
  if (!Object.prototype.hasOwnProperty.call(d, packId)) {
    if (!NEU_SEIT_W14.includes(packId)) return 0;
    const def = dranFor(k.jahrgang, k.zweig ?? null);
    return def && Number.isInteger(def[packId]) ? def[packId] : 0;
  }
  const n = d[packId];
  return Number.isInteger(n) && n >= 0 ? n : 0;
}

// Paket-IDs aus den dran der Einstellungen (fehlt ein Schlüssel in beiden, liefert dranBis für beide dasselbe)
const dranIds = (...ks) => new Set(ks.flatMap((k) => Object.keys((k && k.dran) || {})));

// Gleiche Einstellung? (null bzw. undefined gelten als „keine“; ein fehlendes vz zählt als 4; ein fehlendes
// dran.hoeren, dran.kadenz bzw. dran.klang zählt als Voreinstellung, dranBis – ein schon bestätigter Link von vor
// Welle 14, von vor Welle Kadenz bzw. von vor Welle „Hören 2“ fragt nicht noch einmal;
// Welle 15 E: gleiche Menge stoff über stoffVon, ein fehlender Vorschlag zählt als leer – ein Link, der nur den Vorschlag
// ändert, fragt)
export function sameKlasse(a, b) {
  if (!a || !b) return !a && !b;
  if (a.jahrgang !== b.jahrgang || (a.zweig ?? null) !== (b.zweig ?? null)) return false;
  if (vzVon(a) !== vzVon(b)) return false;
  if (!gleicheMenge(stoffVon(a), stoffVon(b))) return false;
  return [...dranIds(a, b)].every((id) => dranBis(a, id) === dranBis(b, id));
}

// Weicht dran von der Voreinstellung des Jahrgangs ab? (über dranBis: ein fehlendes dran.hoeren, dran.kadenz bzw.
// dran.klang ist keine Abweichung)
const eigen = (k) => {
  const def = dranFor(k.jahrgang, k.zweig ?? null) || {};
  return [...new Set([...Object.keys(def), ...dranIds(k)])].some((id) => dranBis(k, id) !== (def[id] || 0));
};

// „Jahrgang 6“ / „Jahrgang 6, Musisches Gymnasium“ / „Jahrgang 6, eigene Auswahl“ (beides: „…, Musisches
// Gymnasium, eigene Auswahl“), bei einer Tonarten-Auswahl ungleich 4 danach „Tonarten bis 3 Vorzeichen“, mit Vorschlag
// zum Wiederholen (Welle 15 E, Text T8) zuletzt „Vorschlag zum Wiederholen: 1 Stufe“ / „… n Stufen“ (n = Zahl der
// verschiedenen IDs aus stoffVon); "" ohne Einstellung
export const vorschlagText = (n) => `Vorschlag zum Wiederholen: ${n} ${n === 1 ? "Stufe" : "Stufen"}`;
export function klasseText(k) {
  if (!k || !validJahrgang(k.jahrgang)) return "";
  const vz = vzVon(k);
  const n = new Set(stoffVon(k)).size;
  return [`Jahrgang ${k.jahrgang}`, k.zweig === "mug" ? "Musisches Gymnasium" : "", eigen(k) ? "eigene Auswahl" : "",
    vz !== VZ_STANDARD ? `Tonarten bis ${vz} Vorzeichen` : "", n ? vorschlagText(n) : ""]
    .filter(Boolean).join(", ");
}

// „dran bis“ eines Pakets aus einer Einstellung (0, wenn nichts oder unbrauchbar; fehlendes dran.hoeren bzw.
// dran.kadenz: Voreinstellung, dranBis)
export const dranOf = (k, packId) => dranBis(k, packId);

export const geschafft = (state, id) => (((state.levels || {})[id] || {}).best || 0) >= 8;

// Abschnitte der Startseite mit Jahrgang (für Schritt 12), Listen von Stufen-IDs in der Reihenfolge der Pakete:
// - jetzt: was in diesem Jahrgang neu dazukommt (über „dran“ des Jahrgangs davor bis „dran“) und noch nicht
//   geschafft ist (beste Runde unter 8);
// - gewesen: alles bis „dran“ des Jahrgangs davor und das schon Geschaffte aus „jetzt“;
// - hinaus: alles über „dran“.
// „Davor“ ist die Voreinstellung des vorigen Jahrgangs im selben Zweig (Jahrgang 5: nichts), höchstens bis „dran“
// (bei einem eigenen Zuschnitt unter der Voreinstellung des Vorjahrs). Ohne Einstellung: null.
export function sections(state, packs) {
  const k = state && state.klasse;
  if (!k || !validJahrgang(k.jahrgang)) return null;
  const prev = dranFor(k.jahrgang - 1, k.zweig ?? null) || {};
  const out = { jetzt: [], gewesen: [], hinaus: [] };
  for (const pack of packs) {
    const bis = dranOf(k, pack.id);
    const vor = Math.min(prev[pack.id] || 0, bis);
    pack.levels.forEach((l, i) => {
      const no = l.no ?? i + 1;
      if (no > bis) out.hinaus.push(l.id);
      else if (no <= vor || geschafft(state, l.id)) out.gewesen.push(l.id);
      else out.jetzt.push(l.id);
    });
  }
  return out;
}

// Nächste Stufe aus „Jetzt dran“ (erste nicht geschaffte) oder null
export function nextUp(state, packs) {
  const s = sections(state, packs);
  return s && s.jetzt.length ? s.jetzt[0] : null;
}
