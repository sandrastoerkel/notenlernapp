// Korrektur iPhone (10.12.2026, K4): Nach App-Wechsel oder Sperren blieb der Ton bis zum Neuladen stumm. iOS setzt den
// AudioContext auf „interrupted“; audio.js setzte nur „suspended“ fort. Ersatz-AudioContext mit einstellbarem resume:
// "ok" (läuft danach), "reject" (Versprechen abgelehnt), "stay" (erfüllt, läuft aber nicht), "pending" (bleibt offen),
// "throw" (wirft). Eigene Datei: node --test startet je Datei einen eigenen Prozess, audio.js beginnt ohne Kontext.
import { test } from "node:test";
import assert from "node:assert/strict";
import { setMuted, unlock, wake, revive, running, schedule, play, playChord, activeCount, wachHalten, GESTEN,
  RESUME_WAIT_MS } from "../src/audio.js";
import { N } from "../src/music.js";

function fakeAudio({ state = "running", resume = "ok" } = {}) {
  const log = { made: 0, resumed: 0, closed: 0, oscs: 0, all: [] };
  class Param { setValueAtTime() {} exponentialRampToValueAtTime() {} }
  class Ctx {
    constructor() { log.made++; this.state = state; this.mode = resume; this.currentTime = 1; this.destination = {}; this.oscs = 0; log.ctx = this; log.all.push(this); }
    resume() {
      log.resumed++;
      if (this.mode === "throw") throw new Error("nicht erlaubt");
      if (this.mode === "reject") return Promise.reject(new Error("nicht erlaubt"));
      if (this.mode === "stay") return Promise.resolve();
      if (this.mode === "pending") return new Promise(() => {});
      this.state = "running";
      return Promise.resolve();
    }
    close() { log.closed++; this.state = "closed"; return Promise.resolve(); }
    createGain() { return { gain: new Param(), connect: (x) => x }; }
    createOscillator() {
      log.oscs++; this.oscs++;
      return { frequency: {}, connect: () => ({ connect: (d) => d }), start() {}, stop() {} };
    }
  }
  return { Ctx, log };
}
// window mit dem Ersatz setzen und fn ausführen (async erlaubt); danach window wieder entfernen
async function withAudio(opts, fn) {
  const f = fakeAudio(opts);
  globalThis.window = { AudioContext: f.Ctx };
  setMuted(false);
  try { return await fn(f.log, f.Ctx); } finally { setMuted(true); delete globalThis.window; }
}
const tick = () => new Promise((r) => setTimeout(r, 0));
// Uhr anhalten (für RESUME_WAIT_MS): t0 fest, later(ms, fn) läuft ms danach – so hängt kein Test davon ab, wie schnell
// der Rechner gerade ist
let t0 = 0;
const realNow = Date.now;
function frozen(fn) {
  t0 = realNow();
  Date.now = () => t0;
  return Promise.resolve().then(fn).finally(() => { Date.now = realNow; });
}
function later(ms, fn) {
  Date.now = () => t0 + ms;
  try { return fn(); } finally { Date.now = () => t0; }
}

test("revive und wake legen ohne vorhandenen Kontext keinen an (das tun unlock und der erste Ton)", async () => {
  // erster Test der Datei: audio.js hat in diesem Prozess noch keinen Kontext
  await withAudio({}, async (log) => {
    assert.equal(revive(), false); assert.equal(wake(), false);
    assert.equal(log.made, 0);
    unlock();
    assert.equal(log.made, 1);
  });
});

test("interrupted (iOS nach App-Wechsel/Sperren): play, playChord, schedule und unlock setzen fort – vorher nur bei suspended", async () => {
  for (const call of [() => play(N("A", 4)), () => playChord([N("C", 4), N("E", 4)]), () => schedule([{ at: 0, click: true }]).stop(), () => unlock()]) {
    await withAudio({}, async (log) => {
      unlock();
      assert.equal(log.made, 1); assert.equal(running(), true);
      log.ctx.state = "interrupted";
      assert.equal(running(), false);
      const r = log.resumed;
      call();
      assert.equal(log.resumed, r + 1, "resume bei interrupted");
      assert.equal(running(), true);
      assert.equal(log.made, 1, "derselbe Kontext");
    });
  }
});

test("suspended: jeder Ton setzt fort (wie bisher); ein laufender Kontext wird nicht angefasst", async () => {
  await withAudio({}, async (log) => {
    unlock();
    log.ctx.state = "suspended";
    schedule([{ at: 0, note: N("C", 4) }]).stop();
    assert.equal(log.ctx.state, "running"); assert.equal(log.resumed, 1);
    play(N("C", 4)); revive(); wake(); unlock();
    assert.equal(log.resumed, 1, "läuft: kein resume"); assert.equal(log.made, 1);
  });
});

test("closed: ein geschlossener Kontext wird ersetzt (Ton, Planung und Klick) und der Ton klingt auf dem neuen", async () => {
  for (const call of [() => play(N("A", 4)), () => playChord([N("C", 4)]), () => schedule([{ at: 0, click: true }]).stop(), () => unlock(), () => revive()]) {
    await withAudio({}, async (log) => {
      unlock();
      const old = log.ctx;
      old.state = "closed";
      call();
      assert.equal(log.made, 2, "neuer Kontext");
      assert.notEqual(log.ctx, old);
      assert.equal(old.oscs, 0, "nichts auf dem geschlossenen");
      assert.equal(running(), true);
    });
  }
});

test("resume abgelehnt: ohne Klick kein neuer Kontext, beim nächsten Klick (revive/unlock) ein neuer, der alte wird geschlossen", async () => {
  for (const gesture of [() => revive(), () => unlock()]) {
    await withAudio({}, async (log) => {
      unlock();
      const old = log.ctx;
      old.state = "interrupted"; old.mode = "reject";
      wake();
      await tick();
      // Töne ohne Klick (z. B. aus einem Zeitgeber) ersetzen nicht: ein Kontext ohne Klick dürfte nicht spielen
      play(N("A", 4)); schedule([{ at: 0, click: true }]).stop();
      assert.equal(log.made, 1);
      gesture();
      assert.equal(log.made, 2, "neuer Kontext im Klick");
      assert.equal(old.state, "closed"); assert.equal(log.closed, 1);
      assert.equal(running(), true);
      play(N("A", 4));
      assert.equal(log.ctx.oscs, 1, "der Ton klingt auf dem neuen Kontext");
    });
  }
});

test("resume wirft: Kontext gilt als verbraucht, der nächste Klick ersetzt ihn", async () => {
  await withAudio({}, async (log) => {
    unlock();
    log.ctx.state = "interrupted"; log.ctx.mode = "throw";
    assert.doesNotThrow(() => play(N("A", 4)));
    assert.equal(log.made, 1);
    revive();
    assert.equal(log.made, 2); assert.equal(running(), true);
  });
});

test("resume erfüllt, Kontext läuft trotzdem nicht: der nächste Klick legt einen neuen an", async () => {
  await withAudio({}, async (log) => {
    unlock();
    log.ctx.state = "interrupted"; log.ctx.mode = "stay";
    wake();
    await tick();
    assert.equal(log.made, 1);
    revive();
    assert.equal(log.made, 2); assert.equal(running(), true);
  });
});

test("resume bleibt offen: innerhalb von RESUME_WAIT_MS nur erneut resume, danach ersetzt der Klick den Kontext", async () => {
  assert.equal(RESUME_WAIT_MS, 300);
  await frozen(() => withAudio({}, async (log) => {
    unlock();
    log.ctx.state = "interrupted"; log.ctx.mode = "pending";
    wake();
    // derselbe Klick bzw. gleich danach: noch warten (iOS braucht einen Augenblick), kein neuer Kontext
    revive(); unlock();
    assert.equal(log.made, 1);
    later(RESUME_WAIT_MS - 1, () => revive());
    assert.equal(log.made, 1);
    later(RESUME_WAIT_MS, () => revive());
    assert.equal(log.made, 2, "nach RESUME_WAIT_MS ersetzt");
    assert.equal(running(), true);
  }));
});

test("Ein im Klick angelegter Kontext, der erst gleich danach läuft, wird im selben Klick nicht wieder ersetzt", async () => {
  await frozen(() => withAudio({ state: "suspended", resume: "pending" }, async (log) => {
    unlock(); unlock(); schedule([{ at: 0, click: true }]).stop(); revive();
    assert.equal(log.made, 1);
  }));
});

test("Ersetzen beendet laufende Planungen (sie sind auf dem alten Kontext stumm) und ruft deren onstop", async () => {
  await withAudio({}, async (log) => {
    unlock();
    const h = schedule([{ at: 0, note: N("C", 4), dur: 2 }]);
    let stopped = 0; h.onstop = () => stopped++;
    assert.equal(activeCount(), 1);
    log.ctx.state = "interrupted"; log.ctx.mode = "reject";
    wake(); await tick();
    revive();
    assert.equal(stopped, 1); assert.equal(activeCount(), 0);
  });
});

test("wachHalten: sichtbar → resume, versteckt → nichts, pageshow → resume, Berührung/Klick/Taste → revive in der Capture-Phase", async () => {
  await withAudio({}, async (log) => {
    const on = {}, opts = {};
    const doc = { visibilityState: "hidden", addEventListener: (t, f, o) => { on[t] = f; opts[t] = o; } };
    const win = { addEventListener: (t, f) => { on["win:" + t] = f; } };
    wachHalten(doc, win);
    assert.deepEqual(GESTEN, ["touchend", "click", "keydown"]);
    for (const t of GESTEN) assert.equal(opts[t] && opts[t].capture, true, t);
    unlock();
    log.ctx.state = "interrupted";
    on.visibilitychange();
    assert.equal(log.resumed, 0, "versteckt: nichts");
    doc.visibilityState = "visible";
    on.visibilitychange();
    assert.equal(log.resumed, 1); assert.equal(running(), true);
    log.ctx.state = "interrupted";
    on["win:pageshow"]();
    assert.equal(log.resumed, 2); assert.equal(running(), true);
    // abgelehntes Fortsetzen nach der Rückkehr: der nächste Klick (Capture vor dem Knopf) legt einen neuen Kontext an
    for (const t of GESTEN) {
      const n = log.made;
      log.ctx.state = "interrupted"; log.ctx.mode = "reject";
      on.visibilitychange(); await tick();
      on[t]();
      assert.equal(log.made, n + 1, t); assert.equal(running(), true);
    }
  });
});

test("app.js verdrahtet wachHalten beim Start mit document und window", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../src/app.js", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  assert.match(src, /\/\* -+ Start -+ \*\/[\s\S]*\n\s*audio\.wachHalten\(document, window\);/);
});
