// Vergleich alt gegen neu (LESSONS, Welle 13 Schritt 0 und Schritt 2): belegt „Verhalten unverändert“ für eine
// Änderung an der Engine oder an gemeinsamem Code. Legt den Stand <Basis-Commit> als Arbeitsbaum daneben, spielt mit
// festem Zufall jede Stufe aus PACKS als ganze Runde im Ersatz-DOM durch (beide Eingabearten, zwei Zufallsfolgen, mit
// und ohne Fokus auf dem gedrückten Knopf; Antworten zufällig richtig und daneben) und vergleicht nach jeder Antwort
// und jedem Weitergehen Notenzeile, Rückmeldung, Knöpfe, Markierungen, „Nächste Aufgabe“, Zähler, Hilfen und am Ende
// das Ergebnis der Runde.
//   node docs/screens/vergleich.mjs <Basis-Commit>            Vergleich ohne den Fokus
//   node docs/screens/vergleich.mjs <Basis-Commit> --fokus    dazu, wo der Fokus liegt (body, Antwortbereich, Knopf)
//   node docs/screens/vergleich.mjs <Basis-Commit> --umbenannt
//       Welle 16 (PLAN Welle 16, Abschnitt 8, B3): Stufen, die seit dem Basis-Commit umbenannt sind, werden über
//       RENAMED_SCHRITTE aus src/store.js des Arbeitsbaums abgebildet (alt tonleitern-1..3 → schritte-1..3, alt
//       tonleitern-4..13 → tonleitern-1..10). Die neue Seite spielt jede umbenannte Stufe unter ihrer alten ID: der
//       Schlüssel der Spur (level.id|…) heißt wie alt, der Same nimmt die alte Nummer (no der alten Stufe, aus der Spur
//       des Basis-Commits), und die Stufen-IDs im Ergebnis der Runde (log[].id) werden zurück auf die alte ID gesetzt.
//       Sonst wird nichts abgebildet: jeder andere Unterschied (Text, Knöpfe, Hilfen, Zähler) bleibt ein Unterschied.
// Braucht keinen Browser und keinen Server. Stufen, die es nur auf einer Seite gibt, werden genannt und übersprungen;
// mit --umbenannt zählen sie als Unterschied (Ende 1). Ende mit Code 1 bei Unterschieden. Das Ersatz-DOM ersetzt wie
// ein Browser bei jeder Zuweisung an innerHTML die Kinder; ein Knopf, den es nicht mehr gibt, zählt beim Fokus als „weg“ (im Browser: body).
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SELF = fileURLToPath(import.meta.url), ROOT = resolve(SELF, "../../..");
const args = process.argv.slice(2);

if (args[0] !== "--spur") {
  const base = args.find((a) => !a.startsWith("--"));
  if (!base) { console.error("Aufruf: node docs/screens/vergleich.mjs <Basis-Commit> [--fokus] [--umbenannt]"); process.exit(2); }
  const fokus = args.includes("--fokus"), umbenannt = args.includes("--umbenannt");
  const tmp = mkdtempSync(join(tmpdir(), "notenheld-vergleich-")), alt = join(tmp, "alt");
  execFileSync("git", ["worktree", "add", "--detach", alt, base], { cwd: ROOT, stdio: "ignore" });
  let code = 0;
  try {
    const spur = (dir, out, extra = []) => {
      const r = spawnSync(process.execPath, [SELF, "--spur", dir, out, ...(fokus ? ["--fokus"] : []), ...extra], { stdio: "inherit" });
      if (r.status !== 0) throw new Error(`Spur für ${dir} gescheitert`);
      return JSON.parse(readFileSync(out, "utf8"));
    };
    // die alte Spur schreibt daneben die Nummer jeder Stufe (alt.json.no); mit --umbenannt liest die neue Spur sie
    const a = spur(alt, join(tmp, "alt.json")), b = spur(ROOT, join(tmp, "neu.json"), umbenannt ? ["--umbenannt", join(tmp, "alt.json.no")] : []);
    const nur = (x, y) => [...new Set(Object.keys(x).filter((k) => !(k in y)).map((k) => k.split("|")[0]))];
    const nurAlt = nur(a, b), nurNeu = nur(b, a);
    if (nurAlt.length) console.log("nur im alten Stand:", nurAlt.join(", "));
    if (nurNeu.length) console.log("nur im neuen Stand:", nurNeu.join(", "));
    // mit --umbenannt ist jede Stufe auf beiden Seiten abgebildet: eine Stufe nur auf einer Seite ist ein Unterschied
    // (Prüfung AP 3, C1). Ohne --umbenannt bleibt sie nur genannt (neue Pakete gibt es nur im neuen Stand).
    const einseitig = umbenannt ? nurAlt.length + nurNeu.length : 0;
    let runden = 0; const anders = [];
    for (const k of Object.keys(a)) {
      if (!(k in b)) continue;
      runden++;
      const i = a[k].findIndex((s, n) => JSON.stringify(s) !== JSON.stringify(b[k][n]));
      if (i < 0 && a[k].length === b[k].length) continue;
      const s = a[k][i] || {}, t = b[k][i] || {};
      const felder = typeof s === "object" && typeof t === "object" ? Object.keys({ ...s, ...t }).filter((f) => JSON.stringify(s[f]) !== JSON.stringify(t[f])) : ["Ergebnis"];
      anders.push(`${k} (Stufe|Eingabe|Folge|Fokus): ab Schritt ${i}, Felder ${felder.join(", ")}`);
    }
    console.log(`${runden} Runden verglichen (${base} gegen den Arbeitsbaum${fokus ? ", mit Fokus" : ""}${umbenannt ? ", umbenannte Stufen über RENAMED_SCHRITTE abgebildet" : ""}): ${anders.length ? anders.length + " mit Unterschieden" : "kein Unterschied"}${einseitig ? `; ${einseitig} ${einseitig === 1 ? "Stufe" : "Stufen"} nur auf einer Seite (zählt mit --umbenannt als Unterschied)` : ""}`);
    anders.slice(0, 30).forEach((x) => console.log("  - " + x));
    // Ausgezählt je Paket (Welle 13, Schritt 8): belegt „außerhalb von … nichts geändert“ auch über die 30 Zeilen hinaus
    if (anders.length) {
      const jePaket = {};
      for (const x of anders) { const p = x.split("|")[0].replace(/-\d+$/, ""); jePaket[p] = (jePaket[p] || 0) + 1; }
      console.log("je Paket: " + Object.entries(jePaket).map(([p, n]) => `${p} ${n}`).join(", "));
    }
    code = anders.length || einseitig ? 1 : 0;
  } finally {
    execFileSync("git", ["worktree", "remove", "--force", alt], { cwd: ROOT, stdio: "ignore" });
    rmSync(tmp, { recursive: true, force: true });
  }
  process.exit(code);
}

/* ---------- eine Spur: alle Runden eines Stands (eigener Prozess, weil Zufall, Uhr und Zeitgeber ersetzt werden) ---------- */

const dir = args[1], out = args[2], FOKUS = args.includes("--fokus");
const UMB = args.indexOf("--umbenannt"), ALT_NO = UMB > 0 ? JSON.parse(readFileSync(args[UMB + 1], "utf8")) : null;
let seed = 1; const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
Math.random = rnd;
let now = 0; globalThis.performance = { now: () => now };
const queue = []; let tid = 0;
globalThis.setTimeout = (fn, ms) => { queue.push({ id: ++tid, fn, at: now + (ms || 0) }); return tid; };
globalThis.clearTimeout = (id) => { const i = queue.findIndex((t) => t.id === id); if (i >= 0) queue.splice(i, 1); };
const flush = () => { let n = 0; while (queue.length && n++ < 200) { queue.sort((a, b) => a.at - b.at); const t = queue.shift(); now = t.at; t.fn(); } };
globalThis.document = { createElement: (t) => ({ t, className: "", textContent: "" }), createTextNode: (x) => ({ t: "#", textContent: x }) };
const { startRound, stop, handleKey } = await import(dir + "/src/engine.js");
const { PACKS } = await import(dir + "/src/packs/index.js");
const store = await import(dir + "/src/store.js"), { fresh } = store;
// --umbenannt: neue ID → alte ID (Umkehrung von RENAMED_SCHRITTE); jede Zeile der Tabelle muss es auf beiden Seiten geben
const ALT_ID = {};
if (ALT_NO) {
  if (!store.RENAMED_SCHRITTE) throw new Error("vergleich.mjs --umbenannt: RENAMED_SCHRITTE fehlt in src/store.js");
  for (const [a, n] of Object.entries(store.RENAMED_SCHRITTE)) {
    if (!(a in ALT_NO)) throw new Error(`vergleich.mjs --umbenannt: ${a} gibt es im Basis-Commit nicht`);
    if (!PACKS.some((p) => p.levels.some((l) => l.id === n))) throw new Error(`vergleich.mjs --umbenannt: ${n} gibt es im Arbeitsbaum nicht`);
    if (n in ALT_ID) throw new Error(`vergleich.mjs --umbenannt: ${n} kommt zweimal vor`);
    ALT_ID[n] = a;
  }
}
const altId = (id) => ALT_ID[id] || id;
const { setMuted } = await import(dir + "/src/audio.js"); setMuted(true);
function dom() {
  const doc = { body: { isBody: true }, activeElement: null }; doc.activeElement = doc.body;
  const marks = () => { const s = new Set(); return { set: s, add: (...c) => c.forEach((x) => s.add(x)), remove: (...c) => c.forEach((x) => s.delete(x)), toggle: (c, on) => (on ? s.add(c) : s.delete(c)), contains: (c) => s.has(c) }; };
  const attrs = () => { const a = {}; return { a, getAttribute: (k) => (k in a ? a[k] : null), setAttribute: (k, v) => { a[k] = v; }, removeAttribute: (k) => { delete a[k]; } }; };
  function el(name) {
    let html = "", kids = [], stale = true;
    const e = { name, textContent: "", className: "", hidden: false, open: false, ownerDocument: doc,
      style: { props: {}, setProperty(k, v) { this.props[k] = v; }, removeProperty(k) { delete this.props[k]; } }, classList: marks(),
      focus() { doc.activeElement = e; }, parts: [], append(x) { e.parts.push(x.t + ":" + x.className + ":" + x.textContent); },
      kids() { if (stale) { stale = false;
        const btns = [...html.matchAll(/<button class="btn"([^>]*)>([^<]*)<\/button>/g)].map((m) => { const ds = {}; for (const [, k, v] of m[1].matchAll(/data-([a-z]+)="([^"]*)"/g)) ds[k] = v;
          const b = { kind: "btn", dataset: ds, textContent: m[2], classList: marks(), ...attrs(), closest() { return b; }, focus() { doc.activeElement = b; } }; return b; });
        const rects = [...html.matchAll(/<rect[^>]*data-semi="(\d+)"/g)].map((m) => { const k = { kind: "rect", dataset: { semi: m[1] }, classList: marks(), ...attrs(), closest() { return k; } }; return k; });
        kids = btns.concat(rects); } return kids; },
      contains(x) { return x === e || e.kids().includes(x); },
      querySelectorAll(sel) { if (sel.startsWith("rect")) return e.kids().filter((k) => k.kind === "rect"); if (sel === ".btn[data-choice]") return e.kids().filter((k) => k.kind === "btn" && k.dataset.choice !== undefined); if (sel === ".btn") return e.kids().filter((k) => k.kind === "btn"); return []; },
      querySelector(sel) { const m = sel.match(/^\.btn\[data-letter="([A-H])"\](?:\[data-acc="(-?\d)"\])?(:not\(\[data-acc\]\))?$/); if (!m) return null;
        return e.kids().find((k) => k.kind === "btn" && k.dataset.letter === m[1] && (m[2] !== undefined ? k.dataset.acc === m[2] : m[3] ? k.dataset.acc === undefined : true)) || null; },
    };
    Object.defineProperty(e, "innerHTML", { get: () => html, set(v) { html = String(v); stale = true; } });
    return e;
  }
  const ui = {}; for (const n of ["staff", "feedback", "count", "dots", "answers", "typed", "piano", "helps", "helpsBody", "next", "origin"]) ui[n] = el(n);
  ui.next.hidden = true; return { ui, doc };
}
const snap = (ui, doc) => ({ staff: ui.staff.innerHTML, fb: ui.feedback.textContent + "§" + ui.feedback.parts.join("§"), fbc: ui.feedback.className, ans: ui.answers.innerHTML, cls: [...ui.answers.classList.set].sort().join(" "), cols: ui.answers.style.props["--cols"],
  marks: ui.answers.kids().map((k) => [...k.classList.set].join(".") + JSON.stringify(k.a)).join("|"), pm: ui.piano.kids().map((k) => [...k.classList.set].join(".")).join("|"), ah: ui.answers.hidden, ph: ui.piano.hidden,
  next: ui.next.hidden ? null : ui.next.textContent, count: ui.count.textContent, dots: ui.dots.innerHTML, typed: ui.typed.textContent + "/" + ui.typed.hidden, helps: ui.helpsBody.innerHTML, hh: ui.helps.hidden,
  fokus: FOKUS ? (doc.activeElement === doc.body ? "body" : doc.activeElement.name || (Object.values(ui).some((e) => e.kids().includes(doc.activeElement)) ? "knopf" : "weg")) : undefined });
const trace = {};
for (const p of PACKS) for (const level of p.levels) for (const input of ["letters", "keys"]) for (const lauf of [1, 2]) for (const fokus of [false, true]) {
  const id = altId(level.id), no = id !== level.id ? ALT_NO[id] : level.no;
  seed = 1000 * lauf + no; now = 0; queue.length = 0;
  const { ui, doc } = dom(); const state = fresh(); state.input = input; let fin = null; const t = [];
  startRound(level, ui, { state, save() {}, onFinish(r) { fin = r; } });
  t.push(snap(ui, doc));
  for (let n = 0; n < 80 && !fin; n++) {
    if (!ui.next.hidden) { if (rnd() < 0.5) ui.next.onclick(); else handleKey({ key: "Enter", preventDefault() {} }); flush(); t.push(snap(ui, doc)); continue; }
    const pool = !ui.piano.hidden && ui.piano.kids().length ? ui.piano.kids() : ui.answers.kids().filter((k) => k.kind === "btn");
    if (!pool.length) { t.push("keine Eingabe"); break; }
    const k = pool[Math.floor(rnd() * pool.length)];
    if (fokus && k.focus) k.focus();
    (k.kind === "rect" ? ui.piano : ui.answers).onclick({ target: k });
    t.push(snap(ui, doc)); flush(); t.push(snap(ui, doc));
  }
  if (fin && ALT_NO && Array.isArray(fin.log)) fin = { ...fin, log: fin.log.map((e) => (e && e.id in ALT_ID ? { ...e, id: ALT_ID[e.id] } : e)) };
  t.push(fin ? JSON.stringify(fin) : "NICHT FERTIG");
  stop();
  trace[`${id}|${input}|${lauf}|${fokus}`] = t;
}
writeFileSync(out, JSON.stringify(trace));
writeFileSync(out + ".no", JSON.stringify(Object.fromEntries(PACKS.flatMap((p) => p.levels.map((l) => [l.id, l.no])))));
const all = Object.values(trace);
console.log(`  ${dir}: ${all.length} Runden, ${all.reduce((n, t) => n + t.length, 0)} Zustände, nicht fertig: ${all.filter((t) => t[t.length - 1] === "NICHT FERTIG").length}`);
