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
// Grundschlag nach der Antwort in Stufen ohne Hörklang (Notenwerte 8–10, „Takt füllen“; Korrektur iPhone, Sandra
// 10.12.2026: „ein bisschen lauter“): unbetonte Klicks CLICK_VOL × 1,4 = 0,168 (+2,9 dB, vorher 0,12). Schlag 1 bleibt
// CLICK_ACCENT_VOL 0,2 (× 1,4 wäre 0,28, lauter als der betonte Klick des Vorzählers). Vorzähler und Klicks im Paket
// „Hören“ unverändert. Gesetzt über das Feld vol des Klicks (engine.hearEvents).
export const PULSE_PLAY_VOL = 0.168;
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

/* Fortsetzen nach dem Hintergrund (Korrektur iPhone, 10.12.2026): Nach einem Wechsel in eine andere App oder dem
   Sperren des iPhones blieb der Ton bis zum Neuladen stumm. iOS setzt den Kontext dann auf „interrupted“ (nicht
   „suspended“), und vorher wurde nur bei „suspended“ fortgesetzt. Jetzt:
   - wake() (ohne Klick erlaubt: jeder Ton, visibilitychange → sichtbar, pageshow): läuft der Kontext nicht und ist er
     nicht geschlossen, resume(). Lehnt resume ab oder läuft der Kontext danach nicht, gilt er als verbraucht.
   - revive() (nur aus einem Klick, einer Taste bzw. touchend heraus; app.js ruft es vor jedem Klick-Handler auf, dazu
     unlock()): Ein geschlossener oder verbrauchter Kontext, oder einer, der RESUME_WAIT_MS nach einem resume() noch
     immer nicht läuft (iOS lässt das Versprechen manchmal offen), wird geschlossen und durch einen neuen ersetzt – ein
     im Klick angelegter Kontext darf spielen. Sonst wie wake().
   Ein geschlossener Kontext wird auch ohne Klick ersetzt (er kann nie wieder spielen). */
export const RESUME_WAIT_MS = 300;
// Kontext, der nach einem Fortsetzen nicht läuft (beim nächsten Klick ersetzen)
let stale = false;
// letzter Versuch, den Kontext fortzusetzen: { ctx, at } (at: Date.now())
let attempt = null;

// Kontext für unlock, schedule, play und playChord: der vorhandene, sonst ein neuer. Ein Kontext einer anderen Klasse
// (nur in Tests, die window.AudioContext austauschen) und ein geschlossener Kontext werden ersetzt.
function context() {
  const C = AC();
  if (!C) return null;
  if (!(ctx instanceof C) || ctx.state === "closed") neuerKontext(C);
  return ctx;
}
// neuen Kontext anlegen; den alten (falls da) beenden: laufende Planungen auf ihm sind ohnehin stumm
function neuerKontext(C) {
  const old = ctx;
  if (old) {
    stopAll();
    try { if (old.state !== "closed" && typeof old.close === "function") old.close().catch(() => {}); } catch (e) { /* schon zu */ }
  }
  ctx = new C(); stale = false; attempt = null;
}

// Kontext fortsetzen, wenn er nicht läuft (suspended, interrupted). Ohne Klick erlaubt; ersetzt nie einen Kontext,
// der nicht geschlossen ist. Ergebnis: läuft er jetzt?
export function wake() {
  try {
    const c = ctx;
    if (!c) return false;
    if (c.state === "running") { stale = false; attempt = null; return true; }
    if (c.state === "closed" || typeof c.resume !== "function") { stale = true; return false; }
    if (!attempt || attempt.ctx !== c) attempt = { ctx: c, at: Date.now() };
    const failed = () => { if (ctx === c && c.state !== "running") stale = true; };
    const p = c.resume();
    if (p && typeof p.then === "function") p.then(failed, () => { if (ctx === c) stale = true; });
    else failed();
    return c.state === "running";
  } catch (e) { stale = true; return false; }
}

// Aus einem Klick heraus: verbrauchten, geschlossenen oder hängenden Kontext ersetzen, sonst fortsetzen. Legt keinen
// Kontext an, wenn es noch keinen gibt (das tun unlock und der erste Ton).
export function revive() {
  try {
    const C = AC();
    if (!C || !ctx || ctx.state === "running") return running();
    const hangs = attempt && attempt.ctx === ctx && Date.now() - attempt.at >= RESUME_WAIT_MS;
    if (ctx.state === "closed" || stale || hangs) neuerKontext(C);
    return wake();
  } catch (e) { return false; }
}

// AudioContext anlegen bzw. fortsetzen – nur aus einem Klick heraus aufrufen (Start der Runde, „Nochmal anhören“,
// „Nächste Aufgabe“, Abspielknöpfe). true, wenn der Kontext jetzt läuft.
export function unlock() {
  try {
    if (!context()) return false;
    return revive();
  } catch (e) { return false; }
}

// Verdrahtung im Browser (app.js beim Start): sichtbar werden (visibilitychange) und pageshow (Rückkehr aus dem
// Zwischenspeicher des Browsers) → wake(); jede Berührung, jeder Klick und jede Taste → revive(), in der Capture-Phase,
// also bevor der Knopf selbst einen Ton spielt.
export const GESTEN = ["touchend", "click", "keydown"];
export function wachHalten(doc, win) {
  doc.addEventListener("visibilitychange", () => { if (doc.visibilityState === "visible") wake(); });
  win.addEventListener("pageshow", () => { wake(); });
  for (const t of GESTEN) doc.addEventListener(t, () => { revive(); }, { capture: true, passive: true });
}

// Frequenz eines Eintrags: Note { letter, octave, acc } oder MIDI-Nummer (Abspielknöpfe mit data-play)
const freqOf = (n) => (typeof n === "number" ? 440 * Math.pow(2, (n - 69) / 12) : freq(n));

// Ende eines geplanten Ereignisses (s, relativ zum Beginn der Planung): Ton bis at + toneEnd(dur), Klick bis
// at + CLICK_DECAY (rein, getestet)
export const eventEnd = (e) => e.at + (e.click ? CLICK_DECAY : e.dur > 0 ? toneEnd(e.dur) : TONE_RING);
// Länge einer Planung in Sekunden ab „jetzt“, mit Vorlauf (rein, getestet): danach ist alles verklungen
export const scheduleLength = (events) => ((events || []).length ? HEAR_LEAD + Math.max(...events.map(eventEnd)) : 0);

// Töne und Klicks planen. events: [{ at, note, dur?, vol? }] bzw. [{ at, click: true, accent, vol? }] mit at und dur in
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
    wake();
    // verklungene Planungen vergessen (sie brauchen kein stop mehr)
    for (const x of active) if (x.endsAt <= ctx.currentTime) active.delete(x);
    const t0 = ctx.currentTime + HEAR_LEAD, oscs = [];
    for (const e of list) {
      const t = t0 + e.at, o = ctx.createOscillator(), g = ctx.createGain();
      if (e.click) {
        o.type = "sine"; o.frequency.value = e.accent ? CLICK_ACCENT_FREQ : CLICK_FREQ;
        g.gain.setValueAtTime(e.vol > 0 ? e.vol : e.accent ? CLICK_ACCENT_VOL : CLICK_VOL, t);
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
    if (!context()) return;
    wake();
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
    if (!context()) return;
    wake();
    const t = ctx.currentTime, v = vol / Math.sqrt(notes.length);
    for (const n of notes) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle"; o.frequency.value = freq(n);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 1.45);
    }
  } catch (e) { /* kein Ton verfügbar */ }
}
