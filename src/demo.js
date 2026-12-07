// Vorführung (gemeinsamer Baukasten, docs/ARCHITEKTUR.md): eine Folge von Bildern mit den Knöpfen
// Zurück / Abspielen (Pause) / Weiter ›, Schritt-Marken („1 · …“ violett, „2 · …“ grün), Bildzähler und
// großer Ergebniskarte. Die Bilder baut das Paket (rein, in node testbar), dieses Modul zeigt sie nur.
//
// demo = { steps: ["1 · Grob: Stufen zählen", "2 · Fein: Halbtöne zählen"], frames: [Bild …] }
// Bild = { step, body, text?, result?, tones? }
//   step: 0 = Frage (noch kein Schritt), 1 bzw. 2 = Denkschritt, steps.length + 1 = Ergebnis
//   body: HTML der Bühne (Notenzeile, Klaviatur, Tabelle …)
//   text: kurzer Satz zum Bild (in der Farbe des Schritts); result: { title, chips: [{ step, text }] }
//   tones: Noten, die beim Zeigen des Bilds nacheinander erklingen (audio.js, beachtet „Ton aus“)
//   together (optional, seit Welle 13): die Töne erklingen zusammen als Akkord (playChord), z. B. im Ergebnis
//   „So baust du einen Dominantseptakkord“
//   beats (optional, seit Welle 14): Dauer je Ton in Schlägen (Viertel = 1), gleich lang wie tones; ein Ton null ist
//   eine Pause. countIn (optional, ganze Zahl): so viele Klicks Vorzähler (Klick 1 betont) vor den Tönen. pulse
//   (optional): Grundschlag, ein leiser Klick je Schlag der Töne mit beats, Schlag 1 jedes Takts betont. Bilder mit
//   einem dieser Felder klingen über audio.schedule (Uhr des AudioContext), alle anderen wie bisher.
//   planned (optional, seit Prüfung M3 der Welle 14): das Bild klingt über die Planung, auch ohne beats/countIn/pulse
//   (z. B. ein Akkord der Hörstufen). Bei allen geplanten Bildern wartet „Abspielen“, bis ihr Klang zu Ende ist
//   (frameMs); alle anderen Bilder bleiben wie bisher FRAME_MS lang stehen.
//   chord (optional, seit Welle 14, AP 7; ein geplantes Bild): "after" – nach den Tönen klingen alle zusammen, dort, wo
//   ein weiterer Ton käme (nacheinander, dann zusammen); "before" – erst alle zusammen, die Töne folgen nach chordBeats
//   Schlägen (zusammen, dann nacheinander). Wie hearMode "sequence-together" bzw. "both" der Hörstufen.
import { play, playChord, schedule, scheduleLength, BEAT_MS, PULSE_BAR, TONE_VOL, CHORD_RING } from "./audio.js";

// Fester Satz zum Zählen (Welle 10, B6): in den Hilfen der Intervalle ab Stufe 3 und der parallelen
// Molltonart sowie in deren Vorführungen beim Wechsel zu Schritt 2. Die Starttaste trägt dort „Start“.
export const COUNT_RULE = "Stufen: Beide Noten zählen mit. Halbtöne: Die Starttaste („Start“, kurz „S“) zählt nicht, du zählst die Schritte.";

// Abspielen: ein Bild pro Sekunde, am Ende hält die Vorführung an
export const FRAME_MS = 1000;
// Abstand zwischen mehreren Tönen eines Bilds
export const TONE_GAP = 260;

/* ---------- Reine Teile (getestet in test/demo.test.js) ---------- */

// Zustand einer Schritt-Marke s (1, 2 …) im Bild frame: "on" (dieser Schritt), "done" (schon erledigt) oder ""
export const markState = (frame, s) => (frame.step === s ? "on" : frame.step > s ? "done" : "");

export const marksHtml = (demo, i) => demo.steps
  .map((t, k) => { const st = markState(demo.frames[i], k + 1); return `<span class="demo-mark s${k + 1}${st ? " " + st : ""}">${t}</span>`; })
  .join("");

// Ergebniskarte: groß der Titel, darunter die Marken je Schritt in dessen Farbe; note (optional, seit Welle 10):
// ein ganzer Satz darunter (Notenwerte: „Die Lücke steht auf „2 +“, dort steht jetzt die Achtelnote.“)
export const resultHtml = (r) => `<div class="demo-result"><p class="demo-result-title">${r.title}</p>`
  + `<p class="demo-chips">${(r.chips || []).map((c) => `<span class="demo-chip s${c.step}">${c.text}</span>`).join("")}</p>`
  + `${r.note ? `<p class="demo-result-note">${r.note}</p>` : ""}</div>`;

// Satz bzw. Ergebniskarte zum Bild
export const sayHtml = (frame) => (frame.result ? resultHtml(frame.result) : `<p class="demo-text s${frame.step}">${frame.text || ""}</p>`);

// Wann welche Töne eines Bilds erklingen (rein): [{ at: ms, notes, chord }] – nacheinander im Abstand TONE_GAP, mit
// together alle zusammen als ein Akkord. Seit Welle 14 mit frame.beats, frame.countIn, frame.pulse (siehe oben):
// Töne mit beats bekommen dur (ms) und rücken um beats · BEAT_MS weiter, Pausen klingen nicht; Klicks als
// { at, click: true, accent }; nach at geordnet. Ohne diese Felder genau wie bisher.
export const timedFrame = (frame) => Array.isArray(frame.beats) || (Number.isInteger(frame.countIn) && frame.countIn > 0) || !!frame.pulse || !!frame.planned || !!frame.chord;
export const FRAME_CHORDS = ["after", "before"];
export function toneSteps(frame) {
  const list = frame.tones || [];
  if (!timedFrame(frame)) {
    if (frame.together) return list.length ? [{ at: 0, notes: list.slice(), chord: true }] : [];
    return list.map((n, k) => ({ at: k * TONE_GAP, notes: [n], chord: false }));
  }
  const out = [], n = Number.isInteger(frame.countIn) && frame.countIn > 0 ? frame.countIn : 0;
  for (let k = 0; k < n; k++) out.push({ at: k * BEAT_MS, click: true, accent: k === 0 });
  const start = n * BEAT_MS;
  let at = start, beats = 0;
  if (frame.together) {
    const notes = list.filter(Boolean);
    if (notes.length) out.push({ at, notes, chord: true });
  } else {
    // chord (AP 7): der Zusammenklang vor bzw. nach den Tönen
    const chord = FRAME_CHORDS.includes(frame.chord) ? frame.chord : "", notes = list.filter(Boolean);
    if (chord === "before" && notes.length) {
      out.push({ at, notes, chord: true });
      at += (frame.chordBeats > 0 ? frame.chordBeats : 0) * BEAT_MS;
    }
    list.forEach((t, k) => {
      const b = Array.isArray(frame.beats) && frame.beats[k] > 0 ? frame.beats[k] : 0;
      if (t) out.push(b ? { at, notes: [t], chord: false, dur: b * BEAT_MS } : { at, notes: [t], chord: false });
      at += b ? b * BEAT_MS : TONE_GAP;
      beats += b;
    });
    if (chord === "after" && notes.length) out.push({ at, notes, chord: true });
  }
  if (frame.pulse) for (let k = 0; k < Math.ceil(beats - 1e-9); k++) out.push({ at: start + k * BEAT_MS, click: true, accent: k % PULSE_BAR === 0 });
  return out.map((e, i) => [e, i]).sort((a, b) => a[0].at - b[0].at || a[1] - b[1]).map(([e]) => e);
}
// Ereignisse für audio.schedule aus toneSteps (rein): at und dur in Sekunden; Akkord je Ton mit der Lautstärke wie
// playChord
export const frameEvents = (steps) => steps.flatMap((t) => (t.click
  ? [{ at: t.at / 1000, click: true, accent: !!t.accent }]
  : t.chord
  ? t.notes.map((n) => ({ at: t.at / 1000, note: n, dur: CHORD_RING, vol: TONE_VOL / Math.sqrt(t.notes.length) }))
  : [t.dur ? { at: t.at / 1000, note: t.notes[0], dur: t.dur / 1000 } : { at: t.at / 1000, note: t.notes[0] }]));

// Wie lange „Abspielen“ bei einem Bild bleibt (ms, rein): geplante Bilder (timedFrame) bis ihr Klang samt Ausklingen
// zu Ende ist (audio.scheduleLength, mindestens FRAME_MS) – sonst schnitte das nächste Bild Takt und Intervall ab
// (Prüfung M3, Welle 14); alle anderen genau FRAME_MS wie bisher.
export function frameMs(frame) {
  if (!timedFrame(frame)) return FRAME_MS;
  return Math.max(FRAME_MS, Math.ceil(scheduleLength(frameEvents(toneSteps(frame))) * 1000 - 1e-6));
}

export const countText = (demo, i) => `${i + 1} / ${demo.frames.length}`;
// „Weiter ›“ (kurz, passt bei 320 px in eine Zeile); für Screenreader heißt der Knopf „Nächster Schritt“
// (NEXT_ARIA), damit er nicht mit „Nächste Aufgabe“ (engine.js) darunter verwechselt wird
export const PREV_LABEL = "Zurück", NEXT_LABEL = "Weiter ›", NEXT_ARIA = "Nächster Schritt";
export const playLabel = (playing) => (playing ? "Pause" : "Abspielen");

// Ganze Vorführung im Bild i (playing: Abspielen läuft)
export function demoHtml(demo, i = 0, playing = false) {
  const last = demo.frames.length - 1;
  return `<div class="demo-steps">${marksHtml(demo, i)}</div>`
    + `<div class="demo-controls">`
    + `<button class="btn" data-act="prev"${i <= 0 ? " disabled" : ""}>${PREV_LABEL}</button>`
    + `<button class="btn primary" data-act="play">${playLabel(playing)}</button>`
    + `<button class="btn" data-act="next" aria-label="${NEXT_ARIA}"${i >= last ? " disabled" : ""}>${NEXT_LABEL}</button>`
    + `<span class="small muted num demo-count">${countText(demo, i)}</span></div>`
    + `<div class="demo-say" aria-live="polite">${sayHtml(demo.frames[i])}</div>`
    + `<div class="demo-stage">${demo.frames[i].body}</div>`;
}

/* ---------- DOM ---------- */

const active = new Set();

// Alle laufenden Vorführungen anhalten (Wechsel der Ansicht, Ende der Runde)
export function stopDemos() { [...active].forEach((h) => h.stop()); }

// Vorführung in root zeigen. Ergebnis: { stop, show(i), index(), hush() }. Die Knöpfe bleiben stehen (der Fokus
// bleibt beim gedrückten Knopf), nur Marken, Satz, Bühne und Zähler werden ersetzt. hush() (seit Prüfung M3 der
// Welle 14) hält „Abspielen“ an und beendet den Klang, die Vorführung bleibt offen und spielbar (z. B. vor „Nochmal
// anhören“ der Aufgabe).
export function mountDemo(root, demo) {
  let i = 0, timer = null, tones = [], planned = null;
  const last = demo.frames.length - 1;
  root.classList.add("demo");
  root.innerHTML = demoHtml(demo, 0);
  const $ = (s) => root.querySelector(s);
  const btn = { prev: $('[data-act="prev"]'), play: $('[data-act="play"]'), next: $('[data-act="next"]') };

  function update() {
    $(".demo-steps").innerHTML = marksHtml(demo, i);
    $(".demo-say").innerHTML = sayHtml(demo.frames[i]);
    $(".demo-stage").innerHTML = demo.frames[i].body;
    $(".demo-count").textContent = countText(demo, i);
    btn.prev.disabled = i <= 0; btn.next.disabled = i >= last;
    btn.play.textContent = playLabel(!!timer);
  }
  function silence() { tones.forEach(clearTimeout); tones = []; if (planned) { planned.stop(); planned = null; } }
  function sound() {
    silence();
    // Bilder mit Dauern, Vorzähler oder Grundschlag (Welle 14) über die Planung, damit Rhythmus und Klicks genau sitzen
    if (timedFrame(demo.frames[i])) { planned = schedule(frameEvents(toneSteps(demo.frames[i]))); return; }
    toneSteps(demo.frames[i]).forEach((t) => {
      const go = () => (t.chord ? playChord(t.notes) : play(t.notes[0]));
      if (t.at === 0) go(); else tones.push(setTimeout(go, t.at));
    });
  }
  function pause() { if (timer) clearTimeout(timer); timer = null; }
  function show(k) { i = Math.max(0, Math.min(last, k)); update(); sound(); }
  function tick() {
    timer = null;
    if (!root.isConnected) return stop();
    i = Math.min(last, i + 1);
    if (i < last) timer = setTimeout(tick, frameMs(demo.frames[i]));
    update(); sound();
  }
  function toggle() {
    if (timer) { pause(); update(); return; }
    if (i >= last) i = 0;
    timer = setTimeout(tick, frameMs(demo.frames[i]));
    update(); sound();
  }
  function stop() { pause(); silence(); active.delete(handle); if (root.isConnected) update(); }
  function hush() { pause(); silence(); if (root.isConnected) update(); }

  root.onclick = (e) => {
    const b = e.target.closest("[data-act]");
    if (!b || !root.contains(b)) return;
    if (b.dataset.act === "play") return toggle();
    pause();
    show(i + (b.dataset.act === "next" ? 1 : -1));
  };
  const handle = { stop, show, hush, index: () => i, root };
  active.add(handle);
  return handle;
}
