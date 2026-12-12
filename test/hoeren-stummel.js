// Stummel des Pakets „Hören“ für die Tests von Welle 14, AP 2 (Jahrgang, Spielstand, Wiederholen). Keine Testdatei
// (npm test liest nur *.test.js). Das echte Paket baut AP 3 (src/packs/hoeren.js); sobald es in PACKS steht, liefert
// mitHoeren(PACKS) die echten Pakete unverändert und alle Tests laufen gegen das echte Paket – ohne Änderung an den
// Tests. HOEREN_STUMMEL bleibt dann nur für die Tests, die ausdrücklich den Stummel wollen (z. B. „Paket fehlt“).
//
// Form laut docs/PLAN.md, Welle 14: 10 Stufen der Reihe nach (keine requires), alle mit hear: true, Hilfen in den
// ungeraden Stufen (Kasten: 2, 4, 6, 8, 10; Abschnitt 8), guess in 2 und 10 (Abschnitt 8), needs wie Abschnitt 7.
// Titel sind Platzhalter (die echten Titel setzt AP 3).
export const HOEREN_ID = "hoeren";

const NEEDS = {
  1: ["schritte-3"], 2: ["schritte-3"], // geändert (Welle 16): alt tonleitern-3
  3: ["notenwerte-5"], 4: ["notenwerte-5"],
  5: ["hoeren-2", "intervall-2"], 6: ["hoeren-2", "intervall-2"],
  7: ["hoeren-6", "intervall-4"], 8: ["hoeren-6", "intervall-4"],
  9: ["hoeren-8", "dreiklang-2"], 10: ["hoeren-8", "dreiklang-2"],
};

export const HOEREN_STUMMEL = Object.freeze({
  id: HOEREN_ID,
  title: "Hören",
  levels: Array.from({ length: 10 }, (_, i) => {
    const no = i + 1;
    return {
      id: `hoeren-${no}`, no, title: `Hörstufe ${no}`, subtitle: "", hear: true,
      helps: no % 2 === 1 ? [{ title: "Hilfe", html: () => "" }] : [],
      needs: NEEDS[no],
      ...(no === 2 || no === 10 ? { guess: true } : {}),
      autoNext: false,
      make: () => { throw new Error("Stummel: keine Aufgaben"); },
    };
  }),
});

// Die Pakete mit „Hören“: das echte Paket, wenn es in packs steht, sonst der Stummel am Ende (Reihenfolge laut PLAN:
// „Hören“ als sechstes Paket)
export const mitHoeren = (packs) => (packs.some((p) => p.id === HOEREN_ID) ? packs : [...packs, HOEREN_STUMMEL]);
// Ist der Stummel im Spiel (das echte Paket fehlt noch)?
export const nurStummel = (packs) => !packs.some((p) => p.id === HOEREN_ID);
