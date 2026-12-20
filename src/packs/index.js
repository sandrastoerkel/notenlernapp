// Registry aller Themenpakete; noch nicht gebaute Pakete sind null und werden herausgefiltert.
// Die Reihenfolge gilt überall (Startseite, Lernen, Statistik); seit Welle 11 (Sandra, 24.11.2026) stehen die
// Intervalle vor den Tonleitern. Spielstände hängen nicht davon ab (sie kennen nur die Stufen-IDs).
import noten from "./noten.js";
import notenwerte from "./notenwerte.js";
// Seit Welle 16: „Ganz- und Halbtonschritte“ (bis dahin Tonleitern 1–3) zwischen Notenwerten und Intervallen
import schritte from "./schritte.js";
import intervalle from "./intervalle.js";
import tonleitern from "./tonleitern.js";
import dreiklang from "./dreiklang.js";
// Seit Welle Kadenz: „Kadenz und Akkordsymbole“ nach „Dreiklänge“, vor „Hören“ (PLAN Welle Kadenz, F2)
import kadenz from "./kadenz.js";
// Seit Welle 14: „Hören“ als sechstes Paket, ganz hinten (PLAN Welle 14, Abschnitt 5)
import hoeren from "./hoeren.js";
// Seit Welle Hören 2: „Hören 2“ (Zusammenklang, Auflösung, Kadenz hören) nach „Hören“, ganz hinten (PLAN Welle
// „Hören 2“, Abschnitt 1 und 11, AP 5a)
import klang from "./klang.js";

export const PACKS = [noten, notenwerte, schritte, intervalle, tonleitern, dreiklang, kadenz, hoeren, klang].filter(Boolean);
