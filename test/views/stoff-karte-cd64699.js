// Vergleichsstand für Welle 15 E, AP 3 (kein Test, nur eingebunden von test/views/practice.test.js): Auswahlkarte
// „Wiederholen nach Stoff“ – stoffModel und stoffCardHtml samt ihren Texten und Hilfen WÖRTLICH aus
// src/views/practice.js im Stand cd64699 (Zeilen 476–606 und 711; erzeugt mit `git show cd64699:src/views/practice.js`).
// Nicht ändern: Der Test „ohne Vorschlag Zeichen für Zeichen wie vorher“ vergleicht die heutige Karte damit.
// Der Test „Vergleichsstand cd64699 …“ hält den SHA-256 dieser Datei fest (Prüfung AP 3, C2). Nur bei einer gewollten
// Änderung der Karte ohne Vorschlag bewusst neu einfrieren und den SHA-256 dort nachziehen (mit Grund im Bericht).
import { isUnlocked } from "../../src/store.js";
import * as engine from "../../src/engine.js";
import { skillOf, inBox, due, isHearLevel, RUNDE_WIEDERHOLEN, MAX_STUFEN, stoffOf, stoffSuggest, practiced } from "../../src/repeat.js";
import { lockText, AGAIN_TEXT, HEAR_WAIT_TEXT, HEAR_NONE_TEXT } from "../../src/views/home.js";

// Texte der Auswahlkarte und der Ergebniskarte (rein, getestet)
export const STOFF_INTRO = `Hake an, was du wiederholen willst. Eine Runde hat ${RUNDE_WIEDERHOLEN} Aufgaben aus höchstens ${MAX_STUFEN} Stufen.`;
export const STOFF_NONE = "Wähle mindestens eine Stufe.";
export const STOFF_NEVER = "noch nie geübt";
export const STOFF_RESULT = "Stoff wiederholt";
export const STOFF_MORE = "Noch eine Runde";
export const STOFF_CHANGE = "Auswahl ändern";
export const stoffChosen = (n) => `${n} gewählt`;
// Startknopf der Auswahlkarte (Korrektur C5): dieselbe Zahl wie die Runde (repeat.RUNDE_WIEDERHOLEN, shareOut) und
// STOFF_INTRO, nicht engine.ROUND_LENGTH der normalen Runde
export const stoffStartLabel = () => `Runde starten · ${RUNDE_WIEDERHOLEN} Aufgaben`;
// Fokus nach „Vorschlag für Jahrgang n“ (Korrektur C1; die Karte wird neu aufgebaut): auf dem Vorschlag-Knopf, sonst
// auf dem Startknopf
export const stoffFocusAfterSuggest = (model) => (model && model.suggest ? "#stSuggest" : "#stStart");
export const stoffBest = (best) => `beste Runde ${best}/10`;
export const suggestLabel = (jahrgang) => `Vorschlag für Jahrgang ${jahrgang}`;
// „Stufe 3 · Notenstufen zählen (Prime bis Oktave)“ (Fähigkeit, sonst Titel; Zahl und „Stufe“ bleiben zusammen)
export const stoffLabel = (level) => `Stufe\u00a0${level.no} · ${skillOf(level)}`;

// Marken einer offenen Stufe (rein, getestet): „beste Runde 9/10“ (normale Runde gespielt) bzw. „noch nie geübt“ (nie
// geübt – repeat.practiced: keine normale Runde und keine beantwortete Aufgabe in einer gemischten Runde, Korrektur B1 –
// und nicht im Karteikasten, z. B. Einträge aus der Umstellung in Welle 12), dazu „↻ wieder dran“, wenn sie fällig ist
// (dueSet aus repeat.due). [{ k: "best" | "never" | "due", text }]
export function stoffMarks(state, id, dueSet = new Set()) {
  const st = ((state && state.levels) || {})[id] || {};
  const out = [];
  if ((st.played || 0) > 0) out.push({ k: "best", text: stoffBest(st.best || 0) });
  else if (!practiced(state, id) && !((state && state.rep) || {})[id]) out.push({ k: "never", text: STOFF_NEVER });
  if (dueSet.has(id)) out.push({ k: "due", text: AGAIN_TEXT });
  return out;
}

// Inhalt der Auswahlkarte (rein, getestet): je Paket mit Stufen ohne Hilfen (repeat.inBox) eine Gruppe
// { id, title, open, count, all, some, allOff, levels: [{ id, label, checked, locked, lock, marks }] }.
// - checked: gemerkte Auswahl (repeat.stoffOf; gesperrte bleiben gemerkt und stehen als gesperrt da)
// - locked: store.isUnlocked nein → grau, nicht wählbar, „frei ab 8/10 in Stufe n“ (lockText)
// - Paket-Kopf: count = Zahl der gewählten offenen Stufen (Korrektur C2: eine gemerkte gesperrte Stufe kommt nicht in
//   die Runde und zählt deshalb nicht mit); „alle“ an, wenn alle offenen Stufen gewählt sind (some: nur ein Teil);
//   allOff: keine offene Stufe im Paket; open: aufgeklappt, wenn im Paket etwas gewählt ist (auch eine gemerkte
//   gesperrte Stufe – so sieht man sie und kann sie abwählen, siehe stoffCardHtml)
// Dazu: suggest ({ label, ids } mit Jahrgang und nicht leerem repeat.stoffSuggest, sonst null), canStart (mindestens
// eine offene Stufe gewählt), hear (Zeile bei gewählten offenen Hörstufen ohne Ton: HEAR_NONE_TEXT ohne Web Audio,
// HEAR_WAIT_TEXT bei Ton aus, sonst "").
export function stoffModel(state, packs, heute, { available = true } = {}) {
  const chosen = new Set(stoffOf(state, packs));
  const dueSet = new Set(due(state, packs, heute));
  const groups = packs.map((pack) => {
    const levels = pack.levels.filter(inBox).map((l) => {
      const open = isUnlocked(state, pack, l.id);
      return { id: l.id, label: stoffLabel(l), checked: chosen.has(l.id), locked: !open, lock: open ? "" : lockText(pack, l),
        marks: open ? stoffMarks(state, l.id, dueSet) : [], hear: isHearLevel(l) };
    });
    const offen = levels.filter((l) => !l.locked);
    const count = offen.filter((l) => l.checked).length;
    const all = offen.length > 0 && offen.every((l) => l.checked);
    return { id: pack.id, title: pack.title, open: levels.some((l) => l.checked), count, all, some: !all && offen.some((l) => l.checked), allOff: !offen.length, levels };
  }).filter((g) => g.levels.length);
  const picked = groups.flatMap((g) => g.levels.filter((l) => l.checked && !l.locked));
  const ids = stoffSuggest(state, packs);
  const k = state && state.klasse;
  const suggest = ids.length && k ? { label: suggestLabel(k.jahrgang), ids } : null;
  const hearPicked = picked.some((l) => l.hear);
  const hear = !hearPicked ? "" : !available ? HEAR_NONE_TEXT : state && state.muted ? HEAR_WAIT_TEXT : "";
  return { groups, suggest, canStart: picked.length > 0, hear };
}

// Neue Auswahl nach einem Häkchen (rein, getestet): { id, on } eine Stufe (an nur, wenn sie offen ist; aus immer, auch
// eine gemerkte gesperrte – Korrektur C2); { pack, on } „alle“ im Paket-Kopf – an nimmt alle offenen Stufen ohne Hilfen
// des Pakets dazu, aus nimmt alle Stufen des Pakets heraus (auch gemerkte gesperrte).
// Gespeichert wird über repeat.setStoff (bereinigt, Reihenfolge der Pakete).
export function stoffToggle(state, packs, chosen, { id = null, pack = null, on = false } = {}) {
  const set = new Set(chosen || []);
  if (pack) {
    const p = packs.find((x) => x.id === pack);
    for (const l of p ? p.levels.filter(inBox) : []) {
      if (!on) set.delete(l.id);
      else if (isUnlocked(state, p, l.id)) set.add(l.id);
    }
  } else if (id) {
    const pos = packs.find((x) => x.levels.some((l) => l.id === id));
    if (!on) set.delete(id);
    else if (pos && isUnlocked(state, pos, id)) set.add(id);
  }
  return [...set];
}

// Was in dieser Sitzung schon dran war, für „Noch eine Runde“ (rein, getestet): done ∪ Stufen der Runde. Begann
// stoffPlan von vorn (eine Stufe der Runde war schon in done – das tut es nur, wenn alle schon dran waren), zählt nur
// die Runde selbst; sonst bliebe done voll und jede weitere Runde begänne wieder mit denselben Stufen.
export function stoffDone(done, plan) {
  const ids = plan.map((p) => p.id), before = Array.isArray(done) ? done : [];
  if (ids.some((id) => before.includes(id))) return ids;
  return [...new Set([...before, ...ids])];
}

const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const markHtml = (m) => (m.k === "due"
  ? `<span class="st-again"><span aria-hidden="true">↻</span>\u00a0${m.text}</span>`
  : `<span class="st-mark">${m.text}</span>`);

// Auswahlkarte als HTML (rein, getestet; nur eigene Texte). Echte Häkchen mit <label>; „alle“ steht im Kopf des Pakets
// (per CSS rechts neben der Überschrift), liegt aber außerhalb von <summary>, damit es kein Bedienelement im Knopf
// zum Aufklappen gibt. Gesperrte Stufen sind nicht wählbar (disabled); eine gemerkte gesperrte Stufe bleibt bedienbar,
// damit man sie abwählen kann (Korrektur C2; stoffToggle nimmt sie nicht wieder dazu, applyStoff lässt disabled
// stehen, damit der Fokus nicht verloren geht – erst der nächste Aufbau sperrt das Häkchen).
export function stoffCardHtml(model) {
  const level = (l) => `<label class="st-level${l.locked ? " st-locked" : ""}">
          <input type="checkbox" data-st-id="${l.id}"${l.checked ? " checked" : ""}${l.locked && !l.checked ? " disabled" : ""}>
          <span class="st-text"><span class="st-name">${l.label}</span>${l.locked
            ? (l.lock ? `<span class="small muted st-marks">${engine.keepStufe(l.lock)}</span>` : "")
            : l.marks.length ? `<span class="small muted st-marks">${l.marks.map(markHtml).join(" · ")}</span>` : ""}</span>
        </label>`;
  const group = (g) => `<div class="st-pack" data-st-pack="${g.id}">
      <label class="st-all"><input type="checkbox" data-st-all="${g.id}" aria-label="${esc(`${g.title}: alle`)}"${g.all ? " checked" : ""}${g.allOff ? " disabled" : ""}>alle</label>
      <details class="st-details"${g.open ? " open" : ""}>
        <summary class="st-sum"><span class="st-pack-title">${g.title}</span><span class="small muted st-count" data-st-count="${g.id}">${stoffChosen(g.count)}</span></summary>
        <div class="st-levels">
        ${g.levels.map(level).join("")}
        </div>
      </details>
    </div>`;
  return `<h2 class="st-title">${MIXED_HEAD.stoff}</h2>
    <p class="muted st-intro">${STOFF_INTRO}</p>
    ${model.suggest ? `<button class="btn ghost st-suggest" id="stSuggest">${model.suggest.label}</button>` : ""}
    <div class="st-packs">
    ${model.groups.map(group).join("")}
    </div>
    <p class="hr-bk-need st-hear" id="stHear"${model.hear ? "" : " hidden"}>${model.hear}</p>
    <p class="small muted st-none" id="stNone"${model.canStart ? " hidden" : ""}>${STOFF_NONE}</p>
    <button class="btn primary wide st-start" id="stStart"${model.canStart ? "" : " disabled"}>${stoffStartLabel()}</button>`;
}

export const MIXED_HEAD = { wiederholen: "Wiederholen", grundlagen: "Grundlagen wiederholen", stoff: "Wiederholen nach Stoff" };
