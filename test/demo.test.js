// Vorführung (src/demo.js): reine Teile; der DOM-Teil wird im Browser geprüft
import { test } from "node:test";
import assert from "node:assert/strict";
import { demoHtml, marksHtml, markState, sayHtml, resultHtml, countText, playLabel, FRAME_MS, toneSteps, TONE_GAP } from "../src/demo.js";

const demo = {
  steps: ["1 · Erst", "2 · Dann"],
  frames: [
    { step: 0, body: "<i>0</i>", text: "Frage" },
    { step: 1, body: "<i>1</i>", text: "Schritt eins" },
    { step: 2, body: "<i>2</i>", text: "Schritt zwei" },
    { step: 3, body: "<i>3</i>", result: { title: "Ergebnis", chips: [{ step: 1, text: "3 Stufen" }, { step: 2, text: "3 Halbtöne" }] } },
  ],
};

test("Schritt-Marken: an, erledigt, noch nicht", () => {
  assert.deepEqual(demo.frames.map((f) => [markState(f, 1), markState(f, 2)]), [["", ""], ["on", ""], ["done", "on"], ["done", "done"]]);
  assert.equal(marksHtml(demo, 1), '<span class="demo-mark s1 on">1 · Erst</span><span class="demo-mark s2">2 · Dann</span>');
});

test("demoHtml: Knöpfe Zurück/Abspielen/Weiter › (aria-label „Nächster Schritt“), Zähler, Satz in der Farbe des Schritts, Bühne", () => {
  const first = demoHtml(demo, 0);
  assert.ok(first.includes('<button class="btn" data-act="prev" disabled>Zurück</button>'));
  assert.ok(first.includes('<button class="btn primary" data-act="play">Abspielen</button>'));
  assert.ok(first.includes('<button class="btn" data-act="next" aria-label="Nächster Schritt">Weiter ›</button>'));
  assert.ok(first.includes('<span class="small muted num demo-count">1 / 4</span>'));
  assert.ok(first.includes('<p class="demo-text s0">Frage</p>') && first.includes('<div class="demo-stage"><i>0</i></div>'));
  const mid = demoHtml(demo, 2, true);
  assert.ok(mid.includes('data-act="prev">Zurück') && mid.includes('data-act="next" aria-label="Nächster Schritt">Weiter ›') && mid.includes(">Pause<"));
  assert.ok(mid.includes('<p class="demo-text s2">Schritt zwei</p>'));
  const last = demoHtml(demo, 3);
  assert.ok(last.includes('data-act="next" aria-label="Nächster Schritt" disabled') && last.includes("4 / 4"));
  assert.ok(last.includes(resultHtml(demo.frames[3].result)));
  assert.equal(resultHtml(demo.frames[3].result), '<div class="demo-result"><p class="demo-result-title">Ergebnis</p><p class="demo-chips"><span class="demo-chip s1">3 Stufen</span><span class="demo-chip s2">3 Halbtöne</span></p></div>');
  assert.equal(sayHtml({ step: 1 }), '<p class="demo-text s1"></p>');
  assert.equal(countText(demo, 1), "2 / 4");
  assert.deepEqual([playLabel(false), playLabel(true)], ["Abspielen", "Pause"]);
  assert.equal(FRAME_MS, 1000);
});

test("Ergebniskarte: optionaler Satz (note) unter den Marken", () => {
  const r = { title: "T", chips: [{ step: 1, text: "a" }], note: "Die Lücke steht auf „3“." };
  assert.ok(resultHtml(r).endsWith('</p><p class="demo-result-note">Die Lücke steht auf „3“.</p></div>'));
  assert.ok(!resultHtml({ title: "T", chips: [] }).includes("demo-result-note"));
});

// Welle 13, Schritt 5: together am Bild – die Töne erklingen zusammen (playChord); ohne das Feld wie bisher nacheinander
test("toneSteps: ohne together nacheinander im Abstand TONE_GAP (wie bisher), mit together ein Akkord", () => {
  const a = { letter: "C", octave: 4, acc: 0 }, b = { letter: "E", octave: 4, acc: 0 }, c = { letter: "G", octave: 4, acc: 0 };
  assert.deepEqual(toneSteps({ tones: [a, b, c] }), [{ at: 0, notes: [a], chord: false }, { at: TONE_GAP, notes: [b], chord: false }, { at: 2 * TONE_GAP, notes: [c], chord: false }]);
  assert.deepEqual(toneSteps({ tones: [a, b, c], together: true }), [{ at: 0, notes: [a, b, c], chord: true }]);
  assert.deepEqual(toneSteps({ tones: [a], together: true }), [{ at: 0, notes: [a], chord: true }]);
  assert.deepEqual(toneSteps({}), []);
  assert.deepEqual(toneSteps({ together: true }), []);
  assert.deepEqual(toneSteps({ tones: [], together: true }), []);
  // die Liste im Bild bleibt unverändert
  const f = { tones: [a, b], together: true };
  toneSteps(f)[0].notes.push(c);
  assert.deepEqual(f.tones, [a, b]);
  assert.equal(TONE_GAP, 260);
});

// Prüfung Welle 13, Schritte 3 bis 6 (Gegenprobe am Quelltext): mountDemo spielt ein Bild mit together wirklich als
// Akkord – alle Töne beginnen zur selben Zeit (Ersatz für AudioContext und DOM)
test("mountDemo: Bild mit together lässt alle Töne gleichzeitig beginnen, ohne together nur den ersten sofort", async () => {
  const { mountDemo } = await import("../src/demo.js");
  const { setMuted } = await import("../src/audio.js");
  const starts = [];
  class FakeCtx {
    constructor() { this.state = "running"; this.currentTime = 0; this.destination = {}; }
    createOscillator() { return { frequency: {}, connect: (x) => x, start: (t) => starts.push(t), stop() {} }; }
    createGain() { return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect: (x) => x }; }
  }
  const had = "window" in globalThis, old = globalThis.window;
  globalThis.window = { AudioContext: FakeCtx };
  try {
    setMuted(false);
    const el = () => ({ innerHTML: "", textContent: "", disabled: false, dataset: {}, classList: { add() {} } });
    const parts = {};
    const root = { ...el(), isConnected: true, contains: () => true, querySelector: (s) => (parts[s] = parts[s] || el()) };
    const a = { letter: "C", octave: 4, acc: 0 }, b = { letter: "E", octave: 4, acc: 0 }, c = { letter: "G", octave: 4, acc: 0 };
    const demo = { steps: ["1 · a", "2 · b"], frames: [{ step: 0, text: "", body: "", tones: [a, b, c], together: true }, { step: 1, text: "", body: "", tones: [a, b, c] }] };
    const h = mountDemo(root, demo);
    h.show(0);
    assert.equal(starts.length, 3, "drei Töne sofort");
    starts.length = 0;
    h.show(1);
    assert.equal(starts.length, 1, "ohne together sofort nur der erste Ton");
    h.stop();
  } finally { if (had) globalThis.window = old; else delete globalThis.window; }
});
