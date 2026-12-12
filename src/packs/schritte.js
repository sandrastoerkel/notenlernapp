// Paket „Ganz- und Halbtonschritte“ (seit Welle 16, docs/PLAN.md „Welle 16“, Entscheidungen 1, 2, 4): die drei
// Stufen, die bis Welle 15 Tonleitern 1–3 waren, als eigenes Paket zwischen „Notenwerte und Pausen“ und
// „Intervalle“ – so liegen die Ganz- und Halbtonschritte vor Intervalle 3 (Schritt 2: Halbtöne zählen).
// Das Paket ist dünn: Aufgaben, Hilfen, Vorführung und die Tafel „Bauplan Dur“ kommen aus src/packs/tonleitern.js.
// Titel, Hinweise, Untertitel, Aufgaben und statKeys sind wörtlich dieselben wie vorher (Zusage 7).
import {
  ITEMS_1, ITEMS_2, ITEMS_3, KEYS_4, HALF_P, pickStep, stepStat, stepQuestion, adaptOf, planHelps, STEP_DEMO,
  planBoard, find, check,
} from "./tonleitern.js";

// Voraussetzungen (Bedeutung wie in tonleitern.js; Werte wie bis Welle 15 bei Tonleitern 1–3)
const VORAUSSETZUNGEN = {
  1: { needs: ["noten-5", "noten-10"], guess: true },
  2: { needs: ["noten-12"], guess: true },
  3: { needs: ["noten-12", "noten-14"], guess: true, skill: "Ganz- und Halbtonschritte" },
};

const levels = [
  {
    title: "Ganz- und Halbtonschritte in C-Dur",
    subtitle: `Violin- und Bassschlüssel · mit Hilfen · ${ITEMS_1.length} Schritte`,
    hint: "In C-Dur liegen die Halbtonschritte zwischen e und f und zwischen h und c, also zwischen der 3. und 4. und der 7. und 8. Stufe der Tonleiter. Auf der Klaviatur: Dort liegt keine schwarze Taste dazwischen.",
    items: ITEMS_1,
    example: stepQuestion(find(ITEMS_1, "treble:C:2")).svg,
    question(prev, ctx) { return stepQuestion(pickStep(ITEMS_1, prev, Math.random, HALF_P, adaptOf(ctx, stepStat))); },
    ...planHelps(STEP_DEMO),
  },
  {
    title: "Bauplan der Dur-Tonleiter",
    subtitle: `G-, D-, F- und B-Dur · mit Hilfen · ${ITEMS_2.length} Schritte`,
    hint: "Jede Dur-Tonleiter hat denselben Bauplan: Ganz – Ganz – Halb – Ganz – Ganz – Ganz – Halb. Die Halbtöne liegen immer zwischen der 3. und 4. und der 7. und 8. Stufe der Tonleiter. Achte auf die Vorzeichen: In D-Dur ist e'–fis' ein Ganzton, fis'–g' ein Halbton.",
    items: ITEMS_2,
    example: stepQuestion(find(ITEMS_2, "treble:D:2")).svg,
    question(prev, ctx) { return stepQuestion(pickStep(ITEMS_2, prev, Math.random, HALF_P, adaptOf(ctx, stepStat))); },
    ...planHelps(STEP_DEMO),
  },
  {
    title: "Ganz- und Halbtonschritte ohne Hilfen",
    subtitle: `Violin- und Bassschlüssel · ${KEYS_4.length} Tonarten · ${ITEMS_3.length} Schritte`,
    hint: "Jetzt alle neun Tonarten bis 4 Vorzeichen, in beiden Schlüsseln und ohne Hilfen. Zähle die Halbtöne zwischen den beiden Noten und achte auf die Vorzeichen: In Es-Dur ist g'–as' ein Halbton.",
    items: ITEMS_3,
    example: stepQuestion(find(ITEMS_3, "bass:A:2")).svg,
    question(prev, ctx) { return stepQuestion(pickStep(ITEMS_3, prev, Math.random, HALF_P, adaptOf(ctx, stepStat))); },
  },
].map((l, i) => ({ id: "schritte-" + (i + 1), no: i + 1, input: "choices", check, ...l, ...(VORAUSSETZUNGEN[i + 1] || {}) }));

export default {
  id: "schritte",
  title: "Ganz- und Halbtonschritte",
  short: "Tonschritte",
  subtitle: "Ganzton, Halbton und der Bauplan der Dur-Tonleiter",
  levels,
  // Die beiden Tafeln „Bauplan Dur“ (bis Welle 15 im Reiter „Tonleitern“); clef → Schlüsselwahl im Reiter
  learn: [
    { title: "Bauplan Dur", clef: "treble", render() { return planBoard("treble"); } },
    { title: "Bauplan Dur", clef: "bass", render() { return planBoard("bass"); } },
  ],
  blitz: null,
};
