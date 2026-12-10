// Hör-Baukasten (Welle 14, AP 1): audio.js mit einem Ersatz-AudioContext, der jeden Oszillator protokolliert
import { test } from "node:test";
import assert from "node:assert/strict";
import { setMuted, isMuted, available, running, unlock, schedule, stopAll, activeCount, eventEnd, scheduleLength,
  play, playChord, toneEnd, BEAT_MS, HEAR_LEAD, CLICK_VOL, CLICK_ACCENT_VOL, CLICK_FREQ, CLICK_ACCENT_FREQ, CLICK_DECAY,
  TONE_RING } from "../src/audio.js";
import { N, freq } from "../src/music.js";

// Ersatz-AudioContext: Oszillatoren mit Art, Frequenz, Start, Ende und abgebrochenem Ende; Lautstärke-Verlauf je Ton
function fakeAudio({ state = "running" } = {}) {
  const log = { oscs: [], made: 0, resumed: 0 };
  class Param { constructor() { this.calls = []; } setValueAtTime(v, t) { this.calls.push(["set", v, t]); } exponentialRampToValueAtTime(v, t) { this.calls.push(["ramp", v, t]); } }
  class Ctx {
    constructor() { log.made++; this.state = state; this.currentTime = 10; this.destination = {}; log.ctx = this; }
    resume() { log.resumed++; this.state = "running"; return Promise.resolve(); }
    createGain() { const g = { gain: new Param(), connect: (x) => x }; log.lastGain = g; return g; }
    createOscillator() {
      const o = { type: "", frequency: {}, starts: [], stops: [], gain: null };
      o.connect = (g) => { o.gain = g; return { connect: (d) => d }; };
      o.start = (t) => o.starts.push(t);
      o.stop = (t) => { if (o.stops.length && o.stops[o.stops.length - 1] === 0) throw new Error("schon beendet"); o.stops.push(t); };
      log.oscs.push(o);
      return o;
    }
  }
  return { Ctx, log };
}
// window mit dem Ersatz setzen; fn(log) ausführen; danach alles zurück (ein neuer Kontext je Test über das Modul ist
// nicht möglich: audio.js behält seinen Kontext, deshalb läuft hier ein Kontext für alle Tests weiter)
const shared = fakeAudio();
function withWindow(fn, win = { AudioContext: shared.Ctx }) {
  const had = "window" in globalThis, old = globalThis.window;
  globalThis.window = win;
  try { return fn(shared.log); } finally { if (had) globalThis.window = old; else delete globalThis.window; }
}

test("available: Web Audio gibt es mit AudioContext oder webkitAudioContext, sonst nicht (auch ohne window)", () => {
  assert.equal(available(), false, "node ohne window");
  withWindow(() => assert.equal(available(), true));
  withWindow(() => assert.equal(available(), true), { webkitAudioContext: shared.Ctx });
  withWindow(() => assert.equal(available(), false), {});
  withWindow(() => assert.equal(unlock(), false), {});
});

test("schedule ohne Ton, ohne Ereignisse oder ohne Web Audio: nichts geplant, length 0", () => {
  setMuted(true);
  withWindow((log) => {
    const before = log.oscs.length;
    const h = schedule([{ at: 0, note: N("C", 4) }]);
    assert.equal(h.length, 0); assert.doesNotThrow(() => h.stop());
    assert.equal(log.oscs.length, before);
  });
  setMuted(false);
  withWindow((log) => {
    const before = log.oscs.length;
    assert.equal(schedule([]).length, 0);
    assert.equal(log.oscs.length, before);
  });
  assert.equal(schedule([{ at: 0, note: N("C", 4) }]).length, 0, "ohne window");
  setMuted(true);
});

test("unlock legt den Kontext an bzw. setzt ihn fort und meldet, ob er läuft", () => {
  setMuted(false);
  withWindow((log) => {
    assert.equal(unlock(), true);
    assert.equal(running(), true);
    log.ctx.state = "suspended";
    assert.equal(running(), false);
    const r = log.resumed;
    assert.equal(unlock(), true, "resume aus dem Klick heraus");
    assert.equal(log.resumed, r + 1);
    assert.equal(log.made, 1, "ein Kontext für alles");
  });
  setMuted(true);
});

test("schedule: Töne als Dreieck auf der Uhr des Kontexts (Vorlauf HEAR_LEAD), Klicks als Sinus 1000/1600 Hz, 30 ms", () => {
  setMuted(false);
  withWindow((log) => {
    log.ctx.currentTime = 10;
    const from = log.oscs.length;
    const c4 = N("C", 4), e4 = N("E", 4);
    const h = schedule([
      { at: 0, click: true, accent: true },
      { at: 0.6, click: true, accent: false },
      { at: 1.2, note: c4, dur: 0.8 },
      { at: 2.1, note: e4 },
      { at: 3, note: 64, dur: 0.6, vol: 0.1 },
    ]);
    const o = log.oscs.slice(from);
    assert.equal(o.length, 5);
    const t0 = 10 + HEAR_LEAD;
    // Klick betont: 1600 Hz, Lautstärke CLICK_ACCENT_VOL, nach CLICK_DECAY verklungen
    assert.equal(o[0].type, "sine"); assert.equal(o[0].frequency.value, CLICK_ACCENT_FREQ);
    assert.deepEqual(o[0].starts, [t0]);
    assert.deepEqual(o[0].gain.gain.calls, [["set", CLICK_ACCENT_VOL, t0], ["ramp", 0.0001, t0 + CLICK_DECAY]]);
    assert.equal(o[1].frequency.value, CLICK_FREQ);
    assert.deepEqual(o[1].gain.gain.calls[0], ["set", CLICK_VOL, t0 + 0.6]);
    assert.equal(CLICK_DECAY, 0.03); assert.equal(CLICK_FREQ, 1000); assert.equal(CLICK_ACCENT_FREQ, 1600);
    assert.equal(CLICK_VOL, 0.12); assert.equal(CLICK_ACCENT_VOL, 0.2);
    // Ton mit Dauer: Dreieck, Frequenz aus music.js, endet nach toneEnd(dur)
    assert.equal(o[2].type, "triangle"); assert.equal(o[2].frequency.value, freq(c4));
    assert.deepEqual(o[2].starts, [t0 + 1.2]);
    assert.ok(Math.abs(o[2].stops[0] - (t0 + 1.2 + toneEnd(0.8) + 0.05)) < 1e-9);
    // Ton ohne Dauer klingt wie play 0,9 s; MIDI-Nummer 64 = e'
    assert.ok(Math.abs(o[3].stops[0] - (t0 + 2.1 + TONE_RING + 0.05)) < 1e-9);
    assert.ok(Math.abs(o[4].frequency.value - freq(e4)) < 1e-9);
    assert.deepEqual(o[4].gain.gain.calls[1], ["ramp", 0.1, t0 + 3 + 0.015]);
    // Länge und Ende
    assert.ok(Math.abs(h.length - (HEAR_LEAD + 3 + toneEnd(0.6))) < 1e-9);
    assert.ok(Math.abs(h.endsAt - (10 + h.length)) < 1e-9);
    h.stop();
  });
  setMuted(true);
});

test("stop beendet alle Oszillatoren einer Planung (auch geplante) und ruft onstop einmal; stopAll und Ton aus ebenso", () => {
  setMuted(false);
  withWindow((log) => {
    const from = log.oscs.length;
    const a = schedule([{ at: 0, note: N("C", 4), dur: 0.8 }, { at: 0.9, note: N("D", 4), dur: 0.8 }]);
    let calls = 0; a.onstop = () => calls++;
    assert.equal(activeCount() >= 1, true);
    a.stop(); a.stop();
    assert.equal(calls, 1);
    log.oscs.slice(from).forEach((o) => assert.equal(o.stops[o.stops.length - 1], 0, "sofort beendet"));
    // stopAll
    const b = schedule([{ at: 0, note: N("C", 4) }]), c = schedule([{ at: 0, click: true }]);
    let n = 0; b.onstop = () => n++; c.onstop = () => n++;
    stopAll();
    assert.equal(n, 2); assert.equal(activeCount(), 0);
    // Ton aus beendet laufende Planungen (Welle 14: Ton aus stoppt Planungen)
    const d = schedule([{ at: 0, note: N("C", 4) }]);
    let off = 0; d.onstop = () => off++;
    setMuted(true);
    assert.equal(off, 1); assert.equal(isMuted(), true); assert.equal(activeCount(), 0);
    // danach plant nichts mehr
    assert.equal(schedule([{ at: 0, note: N("C", 4) }]).length, 0);
  });
});

test("verklungene Planungen werden vergessen (kein Wachsen der Liste)", () => {
  setMuted(false);
  withWindow((log) => {
    stopAll();
    log.ctx.currentTime = 100;
    schedule([{ at: 0, click: true }]);
    assert.equal(activeCount(), 1);
    log.ctx.currentTime = 200;
    const h = schedule([{ at: 0, click: true }]);
    assert.equal(activeCount(), 1, "die erste ist verklungen");
    h.stop();
  });
  setMuted(true);
});

test("eventEnd, scheduleLength: Klick CLICK_DECAY, Ton toneEnd(dur) bzw. 0,9 s, mit Vorlauf", () => {
  assert.equal(eventEnd({ at: 1, click: true }), 1 + CLICK_DECAY);
  assert.equal(eventEnd({ at: 1, note: 60, dur: 0.6 }), 1 + toneEnd(0.6));
  assert.equal(eventEnd({ at: 1, note: 60 }), 1 + TONE_RING);
  assert.equal(scheduleLength([]), 0);
  assert.equal(scheduleLength([{ at: 0, note: 60 }, { at: 0.5, click: true }]), HEAR_LEAD + TONE_RING);
  assert.equal(BEAT_MS, 600);
});

test("play und playChord unverändert: ein Oszillator je Ton, Ton aus spielt nichts", () => {
  setMuted(false);
  withWindow((log) => {
    const from = log.oscs.length;
    play(N("A", 4));
    playChord([N("C", 4), N("E", 4), N("G", 4)]);
    assert.equal(log.oscs.length - from, 4);
    assert.equal(log.oscs[from].type, "triangle");
    setMuted(true);
    play(N("A", 4)); playChord([N("C", 4)]);
    assert.equal(log.oscs.length - from, 4);
  });
  setMuted(true);
});

test("Korrektur iPhone (K5): Klick mit vol klingt mit vol, ohne vol wie bisher (CLICK_VOL bzw. CLICK_ACCENT_VOL)", () => {
  setMuted(false);
  withWindow((log) => {
    log.ctx.currentTime = 10;
    const from = log.oscs.length;
    schedule([{ at: 0, click: true, accent: false, vol: 0.168 }, { at: 0.6, click: true, accent: true }, { at: 1.2, click: true }]).stop();
    const o = log.oscs.slice(from), t0 = 10 + HEAR_LEAD;
    assert.deepEqual(o.map((x) => x.gain.gain.calls[0]), [["set", 0.168, t0], ["set", CLICK_ACCENT_VOL, t0 + 0.6], ["set", CLICK_VOL, t0 + 1.2]]);
    assert.deepEqual(o.map((x) => x.frequency.value), [CLICK_FREQ, CLICK_ACCENT_FREQ, CLICK_FREQ]);
  });
  setMuted(true);
});
