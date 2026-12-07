// Töne per Web Audio. Der AudioContext entsteht erst beim ersten Ton (nach einer Nutzeraktion).
// Seit Welle 14 (Hör-Baukasten, PLAN Welle 14, Abschnitt 6): unlock() und available() für die Hörstufen, schedule(events)
// plant Töne und Klicks auf der Uhr des AudioContext (genauer als setTimeout, wichtig für Rhythmen) und liefert
// { stop(), endsAt }; „Ton aus“ (setMuted(true)) beendet alle laufenden Planungen. play und playChord wie bisher.
import { freq } from "./music.js";

let ctx = null;
let muted = false;

// Rhythmus: ein Schlag (Viertel) dauert 600 ms, also Tempo 100 Viertel pro Minute (seit Welle 9 in engine.js, seit
// Welle 14 hier, damit auch die Vorführungen (demo.js) ihn ohne Kreis-Import lesen; engine.js gibt ihn weiter)
export const BEAT_MS = 600;
// Vorlauf der Planung (s): der erste Ton beginnt so viel nach „jetzt“, damit nichts abgeschnitten wird
export const HEAR_LEAD = 0.05;
// Klick (Vorzähler, Grundschlag): kurzer Sinuston, 30 ms abklingend, synthetisch (keine Samples)
export const CLICK_VOL = 0.12, CLICK_ACCENT_VOL = 0.2;
export const CLICK_FREQ = 1000, CLICK_ACCENT_FREQ = 1600, CLICK_DECAY = 0.03;
// Lautstärke eines Tons (wie play); Ton ohne Dauer klingt wie bei play 0,9 s, ein Akkord wie bei playChord 1,4 s
export const TONE_VOL = 0.22, TONE_RING = 0.9, CHORD_RING = 1.4;
// Grundschlag: Schläge je Takt, Schlag 1 betont (alle Takte der App sind 4/4-Takte)
export const PULSE_BAR = 4;

// Laufende Planungen (schedule); „Ton aus“ und stopAll beenden sie
const active = new Set();

// Ton aus- oder einschalten (app.js gibt state.muted weiter). Ton aus beendet alle laufenden Planungen (Welle 14).
export function setMuted(m) { muted = !!m; if (muted) stopAll(); }
export const isMuted = () => muted;

// Konstruktor des AudioContext oder null (kein Web Audio, z. B. node)
const AC = () => (typeof window !== "undefined" && window ? window.AudioContext || window.webkitAudioContext || null : null);
// Gibt es Web Audio überhaupt?
export const available = () => !!AC();
// Läuft der AudioContext (dann darf ein Klang von selbst starten, ohne Klick)?
export const running = () => { const C = AC(); return !!C && ctx instanceof C && ctx.state === "running"; };

// Kontext für unlock und schedule: der vorhandene, sonst ein neuer. Ein Kontext einer anderen Klasse (nur in Tests, die
// window.AudioContext austauschen) wird ersetzt; im Browser gibt es nur eine Klasse, dort bleibt es bei einem Kontext.
function context() {
  const C = AC();
  if (!C) return null;
  if (!(ctx instanceof C)) ctx = new C();
  return ctx;
}

// AudioContext anlegen bzw. fortsetzen – nur aus einem Klick heraus aufrufen (Start der Runde, „Nochmal anhören“,
// „Nächste Aufgabe“, Abspielknöpfe). true, wenn der Kontext jetzt läuft.
export function unlock() {
  try {
    if (!context()) return false;
    if (ctx.state === "suspended" && typeof ctx.resume === "function") ctx.resume();
    return ctx.state === "running";
  } catch (e) { return false; }
}

// Frequenz eines Eintrags: Note { letter, octave, acc } oder MIDI-Nummer (Abspielknöpfe mit data-play)
const freqOf = (n) => (typeof n === "number" ? 440 * Math.pow(2, (n - 69) / 12) : freq(n));

// Ende eines geplanten Ereignisses (s, relativ zum Beginn der Planung): Ton bis at + toneEnd(dur), Klick bis
// at + CLICK_DECAY (rein, getestet)
export const eventEnd = (e) => e.at + (e.click ? CLICK_DECAY : e.dur > 0 ? toneEnd(e.dur) : TONE_RING);
// Länge einer Planung in Sekunden ab „jetzt“, mit Vorlauf (rein, getestet): danach ist alles verklungen
export const scheduleLength = (events) => ((events || []).length ? HEAR_LEAD + Math.max(...events.map(eventEnd)) : 0);

// Töne und Klicks planen. events: [{ at, note, dur?, vol? }] bzw. [{ at, click: true, accent }] mit at und dur in
// Sekunden (engine.hearEvents, demo.toneSteps). Ergebnis { stop(), endsAt, length, onstop }: endsAt ist die Zeit der
// Uhr des AudioContext, zu der alles verklungen ist; length dasselbe in Sekunden ab jetzt; stop() beendet alle noch
// klingenden und geplanten Oszillatoren und ruft danach onstop (falls gesetzt) – auch bei „Ton aus“. Ohne Ton, ohne
// Web Audio oder ohne Ereignisse geschieht nichts (length 0).
export function schedule(events) {
  const list = events || [];
  const h = { endsAt: 0, length: 0, stopped: false, onstop: null, stop() {} };
  if (muted || !list.length) return h;
  try {
    if (!context()) return h;
    if (ctx.state === "suspended" && typeof ctx.resume === "function") ctx.resume();
    // verklungene Planungen vergessen (sie brauchen kein stop mehr)
    for (const x of active) if (x.endsAt <= ctx.currentTime) active.delete(x);
    const t0 = ctx.currentTime + HEAR_LEAD, oscs = [];
    for (const e of list) {
      const t = t0 + e.at, o = ctx.createOscillator(), g = ctx.createGain();
      if (e.click) {
        o.type = "sine"; o.frequency.value = e.accent ? CLICK_ACCENT_FREQ : CLICK_FREQ;
        g.gain.setValueAtTime(e.accent ? CLICK_ACCENT_VOL : CLICK_VOL, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + CLICK_DECAY);
        o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + CLICK_DECAY + 0.01);
      } else {
        // Hüllkurve wie play: mit Dauer leicht abfallend halten, dann schnell ausklingen; ohne Dauer 0,9 s
        const vol = e.vol > 0 ? e.vol : TONE_VOL, end = e.dur > 0 ? toneEnd(e.dur) : TONE_RING;
        o.type = "triangle"; o.frequency.value = freqOf(e.note);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
        if (e.dur > 0) g.gain.exponentialRampToValueAtTime(vol * 0.6, t + Math.max(0.02, end - 0.04));
        g.gain.exponentialRampToValueAtTime(0.0001, t + end);
        o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + end + 0.05);
      }
      oscs.push(o);
    }
    h.length = scheduleLength(list);
    h.endsAt = ctx.currentTime + h.length;
    h.stop = () => {
      if (h.stopped) return;
      h.stopped = true;
      active.delete(h);
      for (const o of oscs) { try { o.stop(0); } catch (e) { /* schon beendet */ } }
      if (typeof h.onstop === "function") h.onstop();
    };
    active.add(h);
    return h;
  } catch (e) { return h; }
}

// Alle laufenden Planungen beenden (Ton aus, Wechsel der Ansicht)
export function stopAll() { [...active].forEach((h) => h.stop()); }
// Für Tests: Zahl der laufenden Planungen
export const activeCount = () => active.size;

// Note n kurz anspielen: Dreieckswelle, kurzer Anschlag, Ausklingen nach 0,9 s.
// dur (optional, Sekunden): der Ton klingt ungefähr so lange (für Rhythmen) und endet kurz vor dem
// nächsten Ton, damit gleiche Töne hintereinander getrennt hörbar sind. Ohne dur wie bisher.
export function play(n, vol = 0.22, dur) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "triangle"; o.frequency.value = freq(n);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    let end = 0.9;
    if (dur > 0) {
      end = toneEnd(dur);
      // leicht abfallend halten, dann schnell ausklingen
      g.gain.exponentialRampToValueAtTime(vol * 0.6, t + Math.max(0.02, end - 0.04));
    }
    g.gain.exponentialRampToValueAtTime(0.0001, t + end);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + end + 0.05);
  } catch (e) { /* kein Ton verfügbar */ }
}

// Klingende Länge eines Tons mit Dauer dur (Sekunden): 50 ms kürzer als notiert, mindestens 80 ms
export const toneEnd = (dur) => Math.max(0.08, dur - 0.05);

// Mehrere Töne gleichzeitig anspielen (Akkord): alle Oszillatoren starten zur selben Zeit;
// die Lautstärke je Ton sinkt mit der Zahl der Töne, damit der Akkord nicht lauter wird als ein Ton.
export function playChord(notes, vol = 0.22) {
  if (muted || !notes.length) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    const t = ctx.currentTime, v = vol / Math.sqrt(notes.length);
    for (const n of notes) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle"; o.frequency.value = freq(n);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 1.45);
    }
  } catch (e) { /* kein Ton verfügbar */ }
}
