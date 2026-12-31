// Überlauf-Prüfung im Browser: findet jedes sichtbare Element (und jede Textzeile), dessen Kasten waagrecht
// über den eigenen Rahmen hinausragt. Rahmen ist der nächste Vorfahr mit sichtbarem Rand, eigener
// Hintergrundfläche oder abschneidendem overflow (Karte, Bild im Rahmen, Rollbereich), dazu das Fenster;
// Teile eines SVG werden gegen ihr SVG geprüft. Gewollte Rollbereiche (overflow-x: auto/scroll) dürfen
// breiteren Inhalt haben, absolut gesetzte Marken mit negativem Abstand (✓/✗ am Knopf) dürfen überstehen.
//
// Seit Welle 11, Schritt 13 zusätzlich: Überlappung innerhalb einer Zeile (OVERLAP). Sichtbare Textzeilen und
// kleine Bildelemente (Kästchen, Punkte, Balken; SVG nur mit SVG), deren Kästen sich um mehr als 1 px schneiden –
// so ragte einmal bei 320 px „Bassschlüssel“ in der Statistik in „noch nicht gespielt“ hinein, ohne über einen
// Rahmen hinauszugehen. Verglichen wird nur innerhalb derselben Ebene (Seite, fest stehende Leisten, offener
// Dialog samt Hintergrund); Zeilen desselben Textknotens und übereinanderstehende Zeilen (enge Zeilenhöhe) zählen
// nicht, ebenso Größe null, aria-hidden, Marken mit negativem Abstand und Teile, die ein Rollbereich abschneidet.
// Vor jedem Lauf beweist ein Selbsttest, dass die Prüfung echte Überlappungen findet (die alte Regel min-width: 0
// in der Statistik, ein verschobenes Wort) und gewollte nicht meldet; `--selftest` führt nur ihn aus.
//
// Geprüft werden bei 320 px (dunkel) und 420 px (hell): Startseite, alle Stufen aller Pakete (Startkarte,
// Aufgabe mit offenen Hilfen, nach jeder Antwort – abwechselnd richtig und daneben –, jede Vorführung Bild
// für Bild), drei Runden „Wiederholen“ (die dritte mit der Eingabe „Klaviatur“, Prüfung Schritt 13b) (Welle 11, Schritt 8: Karteikasten mit drei fälligen Stufen vorbereitet,
// Karte „Heute“ mit „Wiederholung starten“ und „↻ wieder dran“, Start über die Karte, alle Aufgaben abwechselnd
// richtig und daneben, dazu Herkunftszeile und keine Reste der vorigen Eingabeart, Ergebniskarte mit dem Urteil je
// Stufe und „… üben“, danach die Karte „Heute“ ohne Fälliges), eine normale Runde ganz richtig („Geschafft – kommt morgen …“),
// zwei Runden „Grundlagen wiederholen“ über die Startkarte und eine Ergebniskarte mit Fehlermuster (Schritt 7),
// Startkarten mit „Dafür brauchst du“ ohne Empfehlung (Grundlagen geschafft, Schritt 13), „Lernen“ je Reiter und
// Schlüssel mit allen Vorführungen, Blitz und Statistik, zuletzt die Bestätigung beim Link der Lehrkraft (setzen,
// ändern, entfernen) und der Hinweis bei einem Link, der nicht passt (Welle 11, Schritt 11), die Startseite mit
// Jahrgang 5, 7 und 9, die Statistik mit Jahrgang und die Seite „Für Lehrkräfte“ samt „QR-Code groß zeigen“
// (Schritt 12; dort auch: Esc schließt, Fokus zurück, der gespeicherte Stand bleibt unverändert).
// Welle 13, Schritt 7: alle Stufen-IDs aus dem Code (PACKS, RENAMED_AKKORDE, VZ_WERTE, optionsFor; Regel in
// CLAUDE.md); die Stufen von „Dreiklänge“, deren Vorrat von der Tonarten-Auswahl abhängt (STUFEN_MIT_VZ), zusätzlich
// mit vz 2 und 7 (Startkarte, Untertitel, zwei Aufgaben, Tonart höchstens vz Vorzeichen); Dialoge mit „&vz=“ und
// mit einem alten Link „dran=akkorde:1“; die Seite „Für Lehrkräfte“ mit jeder Tonarten-Auswahl; in Jahrgang 7 ohne
// MuG stehen Dreiklänge 15 und 16 im zugeklappten Abschnitt „Darüber hinaus“ (geprüft, dann über openLevel geöffnet).
// In jedem Zustand zählt außerdem ein zweiter sichtbarer Knopf „Nächste Aufgabe“ als Treffer (W2, Welle 11).
// Dazu je Breite die Reihenfolge der Teile auf allen Startkarten und die Lage der Knöpfe auf acht Startkarten bei einem
// 640 px hohen Fenster (startCards, J-B1; Welle 12: aus PACKS, dazu Noten lesen 4, 12, 13) und auf
// Startkarten mit Zusatz zum Aufklappen (Tonleitern 10, seit Welle 16 Tonleitern 7) auch der aufgeklappte Zusatz.
//
// Welle 14, AP 6: Hörprobe (spiel.mjs: Ersatz-AudioContext, vor jeder Antwort das Ende der Hörsperre abwarten und prüfen,
// dass genau hearEvents(q) geplant wurde, nach der letzten Antwort hearEvents(q, s, { play: true }) – in den Hörstufen
// und in den Aufgaben mit Grundschlag, Notenwerte 8–10); die Hörstufen kommen über die Startseite aus PACKS. Dazu eine
// Runde „Wiederholen“ mit zwei Hörstufen und einer Stufe mit Grundschlag (aus PACKS: level.hear bzw. q.pulse) und die
// Messung jedes Eintrags „(gehört)“ einzeln in „Schwache Stellen“ (alleStatKeys, je Eintrag ein Spielstand; LESSONS
// 04.12.2026) in jeder Breite. NUR=<RegExp> (Stufen-IDs): nur diese Stufen und Startkarten, die Runden „Wiederholen“
// mit einer passenden Stufe und die Messung „(gehört)“ – zum Belegen einzelner Stufen, kein vollständiger Lauf.
// NUR_STOFF=1: nur die Zustände „Wiederholen nach Stoff“ und ihre Messung (Welle 15 C).
//
// Welle Kadenz, AP 7a: Paket „Kadenz und Akkordsymbole“ (KD = packById("kadenz"), Stufen aus PACKS). Alle Stufen, deren
// Vorrat von der Tonarten-Auswahl abhängt (KADENZ_MIT_VZ, alle acht), kommen zu den Stufen aus STUFEN_MIT_VZ (VZ_LEVELS):
// mit vz 2 und 7 Untertitel, Startkarte und zwei Aufgaben, jede Aufgabe aus vorrat(no, vz) des Pakets (kadenz-kern.js);
// bei vz 7 der Reiter „Kadenz“ in „Lernen“ (Lerntafeln mit den Tabellen der Auswahl, je Schlüssel, alle Vorführungen,
// jede Tabelle mit data-vz = 7). Alle Startkarten des Pakets im ersten Bildschirm (FIRST_SCREEN; Lage in der Ausgabe,
// START_CARDS), die Startseite mit Jahrgang 5, 7 und 9 auch für die Stufen des Pakets über „dran“ (Jahrgang 5: alle acht
// unter „Darüber hinaus“) und in „Schwache Stellen“ jeder Eintrag aus kadenzStatKeys() (alle statKeys bei vz 7) einzeln.
//
// Welle „Hören 2“, AP 6a: Paket „Hören 2“ (KL = packById("klang"), Stufen aus PACKS). Die Stufen, deren Vorrat von der
// Tonarten-Auswahl abhängt (KLANG_MIT_VZ, Stufen 5–8; Abbruch, wenn die Liste nicht zum Paket passt), kommen zu
// VZ_LEVELS: mit vz 2 und 7 Untertitel, Startkarte und zwei Aufgaben, jede Aufgabe aus vorrat(no, vz) des Pakets
// (klang-kern.js). Alle Startkarten des Pakets im ersten Bildschirm (FIRST_SCREEN, Lage in der Ausgabe), die Startseite
// mit Jahrgang 5, 7 und 9 auch für die Stufen des Pakets über „dran“, im Reiter „Hören 2“ in „Lernen“ genau die
// Lerntafeln mit Vorführung aus boards() (data-kl-board, in Node gezählt) und in „Schwache Stellen“ jeder Eintrag aus
// klangStatKeys() (klang-kern.alleStatKeys, vz 7) einzeln. Die Runde „Wiederholen“ mit Hörstufen nimmt ihre Stufen
// über level.hear (aus PACKS) ohnehin; die Hörprobe prüft die Klangfolgen vor der Antwort (q.hearChords) über
// hearEvents und zählt sie (spiel.mjs, HOERPROBE_STAND.folgen).
//
// Welle 15 C, AP 6: „Wiederholen nach Stoff“ (stoffStates): Auswahlkarte mit allen Paketen aufgeklappt und allen
// Beschriftungen (STOFF_IDS; 37, seit Welle Kadenz 41) bei „alle Stufen offen“ (unlockAll im Stand) und einmal mit Jahrgang 7, in dem ein Teil
// gesperrt ist (eine gesperrte Stufe gemerkt), „Vorschlag für Jahrgang 7“, eine Stoff-Runde bis zur Ergebniskarte und
// „Noch eine Runde“ bis zur zweiten, „Auswahl ändern“, die Startseite mit „Dieses Paket wiederholen“ im offenen Paket
// (und in allen Paketen; der Knopf startet eine Runde nur aus seinem Paket und ändert die gemerkte Auswahl nicht) und
// die Karte „Heute“ mit vier Knöpfen. Jeder Probe-Stand kommt aus fresh(); was er bedeutet (offen, gesperrt, gewählt,
// Plan, fällig, Vorschlag), rechnet das Skript vorher mit den Funktionen der App nach (STOFF_EXPECT) und vergleicht
// die Karte damit (stoffCardDiff). Dazu je Breite bei 640 px Höhe die Lage der vier Knöpfe der Karte „Heute“ und von
// „Dieses Paket wiederholen“ im offenen Paket „Noten lesen“ (stoffMeasure, Ausgabe in Zeilen).
//
// Welle 15 E, AP 4: Vorschlag der Lehrkraft zum Wiederholen (vorschlagStates, Beschreibung dort; NUR_VORSCHLAG=1).
//
// Welle 15 D, AP 3: Karte „Fortschritt sichern“ (seit Welle 15 G im Reiter „Sichern“; sicherungStates), je Breite einmal
// ohne und einmal mit iPhone-userAgent (Tipp „Zum Home-Bildschirm“): Ansicht ohne Meldung, nach „Sicherung speichern“ (Download), mit einer
// fremden Datei, mit einer Datei aus einer neueren Version (MSG_NEUER, die längste Meldung), der offene Dialog „Sicherung
// laden?“ mit großen Zahlen (sicherungProbe: beide Stände aus fresh(), alle Stufen mit Sternen, fünf- bzw. sechsstellige
// Zahl der Aufgaben) und nach „Laden“. Was die Karte zeigen soll, kommt aus den Konstanten von src/sicherung.js und
// wird mit dem verglichen, was zu sehen ist (sicherungDiff); dazu Überlauf und Überlappung wie überall und die Zahl der
// Zeilen je Dialogzeile in der Ausgabe. NUR_SICHERUNG=1: nur diese Zustände.
//
// Welle „Liedanfänge“, AP 5: Lerntafel „Liedanfänge als Merkhilfe“ im Reiter „Hören“ und der Block „Merkhilfe:
// Liedanfänge“ in den Hilfen (liederStates; NUR_LIEDER=1). Probe-Stände aus liederProbe() (spiel.mjs): leer (fresh(),
// ohne Feld lieder) und voll (fresh() + fuegeHinzu: alle Plätze aus PLAETZE mit LIED_JE_PLATZ Texten aus LIED_MAX
// Zeichen, je einer ohne Leerzeichen). Je Stand die Tafel mit offenem <details> „Über die Quinte hinaus“, beim vollen
// Stand dazu ein aufgeklapptes Feld mit der Meldung „voll“ (die längste Meldung); die Hilfen der Stufen aus
// LIED_STUFEN (aus PACKS; Abbruch vor dem Lauf, wenn eine keine Hilfen hat) je ohne und mit vollem lieder. Was zu sehen
// sein soll (Plätze, Felder, Liedzeilen, leere Plätze, eigene Beispiele, Zeilen des Blocks, die längsten Titel aus
// LIEDER bzw. aus den Liedern des Blocks), kommt aus dem Code und wird verglichen (liederDiff).
//
// Playwright ist KEINE Abhängigkeit der App (siehe spiel.mjs). Aufruf bei laufendem Server:
//   python3 -m http.server 8080 &
//   node docs/screens/ueberlauf.mjs              (oder: BASE=… BREITEN=320,360,420 RUNDEN=4 node …)
//   node docs/screens/ueberlauf.mjs --selftest   (nur der Selbsttest der Überlappungs-Prüfung)
// Ende mit Code 1, wenn es Treffer oder Konsolenfehler gibt. Läuft nicht in `npm test` (braucht einen Browser).
import { liederProbe, LIEDER_VIEW, liederDiff } from "./spiel.mjs";
import { PLAETZE } from "../../src/lieder.js";
import { loadPlaywright, launch, BASE, KEY, vis, answerQuestion, goOn, want, renamed, openLevel, openAllPacks, packById, VZ_PROBE, SET_KLASSE, hoerprobe, hoerprobeText,
  CUR, STOFF_IDS, STOFF_EXPECT, STOFF_CARD, stoffCardDiff, openStoffCard,
  vorschlagProbe, eigenDran, KLASSE_DIALOG, klasseDialogDiff,
  IPHONE_UA, sicherungProbe, SICHERUNG_VIEW, sicherungDiff, sicherungWaehlen, sicherungSpeichern } from "./spiel.mjs";
import { alleStatKeys } from "../../src/packs/hoeren-kern.js";
import { PACKS } from "../../src/packs/index.js";
import { inBox, needsOf } from "../../src/repeat.js";
import { usesNames, hasHelps } from "../../src/engine.js";
import { RENAMED_NOTEN, RENAMED_AKKORDE, RENAMED_SCHRITTE, fresh, setKlasse, isUnlocked, addDays, today } from "../../src/store.js";
import { setStoff } from "../../src/repeat.js";
import { stoffModel, stoffLkInfo } from "../../src/views/practice.js";
import { VZ_WERTE, VZ_STANDARD, NEUE_PAKET_ID, dranFor, buildLink, parseLink, klasseText } from "../../src/klasse.js";
import { STUFEN_MIT_VZ } from "../../src/packs/dreiklang-kern.js";
import { KADENZ_MIT_VZ, vorrat as kadenzVorrat, alleStatKeys as kadenzStatKeys } from "../../src/packs/kadenz-kern.js";
import { KLANG_MIT_VZ, vorrat as klangVorrat, alleStatKeys as klangStatKeys } from "../../src/packs/klang-kern.js";
import { boards as klangBoards } from "../../src/packs/klang-demo.js";
import { optionsFor } from "../../src/views/lehrkraft.js";
import { learnCardsHtml } from "../../src/views/learn.js";

const playwright = loadPlaywright();
const WIDTHS = (process.env.BREITEN || "320,420").split(",").map(Number);
const ROUNDS = +(process.env.RUNDEN || 4);
const SELFTEST_ONLY = process.argv.includes("--selftest");
const NUR = process.env.NUR ? new RegExp(process.env.NUR) : null;
// NUR_STOFF=1: nur „Wiederholen nach Stoff“ (stoffStates und stoffMeasure), kein vollständiger Lauf
const NUR_STOFF = process.env.NUR_STOFF === "1";
// NUR_SICHERUNG=1: nur die Karte „Fortschritt sichern“ (sicherungStates, Welle 15 D), kein vollständiger Lauf
const NUR_SICHERUNG = process.env.NUR_SICHERUNG === "1";
// NUR_VORSCHLAG=1: nur der Vorschlag der Lehrkraft (vorschlagStates, Welle 15 E), kein vollständiger Lauf
const NUR_VORSCHLAG = process.env.NUR_VORSCHLAG === "1";
// NUR_LIEDER=1: nur die Zustände der Liedanfänge (liederStates, Welle „Liedanfänge“, AP 5)
const NUR_LIEDER = process.env.NUR_LIEDER === "1";
// Probe vor dem Lauf (bricht ab, wenn LIED_STUFEN keine Stufen mit Hilfen sind oder die Stände nicht stimmen)
const LIED_PROBE = liederProbe();

// läuft in der Seite: Liste der Treffer
// Welle 15 G: sechs Reiter unten – jede Beschriftung liegt in ihrem Reiter, jeder Reiter ist mindestens 44 px breit, die
// Leiste nicht breiter als das Fenster. Gibt Fehler (Text) zurück und die Maße als letzte Zeile (kind: "mass").
const REITER_MIN = 44;
const REITER = (min) => {
  const out = [], tabs = [...document.querySelectorAll(".tab")];
  const mass = tabs.map((t) => {
    const rg = document.createRange(); rg.selectNodeContents(t.lastChild);
    const tx = rg.getBoundingClientRect(), tb = t.getBoundingClientRect(), name = t.textContent.trim();
    if (tx.left < tb.left - 0.5 || tx.right > tb.right + 0.5) out.push(`„${name}“ ragt aus dem Reiter (${tx.width.toFixed(1)} von ${tb.width.toFixed(1)} px)`);
    if (tb.width < min) out.push(`„${name}“ nur ${tb.width.toFixed(1)} px breit (mindestens ${min})`);
    if (!tx.width || getComputedStyle(t).visibility === "hidden") out.push(`„${name}“: Beschriftung nicht zu sehen`);
    return `${name} ${tb.width.toFixed(1)}/${tx.width.toFixed(1)}`;
  });
  const nav = document.querySelector(".tabs-inner").getBoundingClientRect();
  if (nav.right > innerWidth + 0.5) out.push(`Leiste ragt rechts ${(nav.right - innerWidth).toFixed(1)} px hinaus`);
  return { fehler: out, mass: `${tabs.length} Reiter (Breite/Beschriftung px): ${mass.join(" · ")}` };
};

const FIND = (rootSel) => {
  const TOL = 1;
  const vis = (e) => { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false;
    const r = e.getBoundingClientRect(); return r.width > 0.5 && r.height > 0.5; };
  const hidden = (e) => { for (let a = e; a && a.nodeType === 1; a = a.parentElement) { const s = getComputedStyle(a);
    if (s.display === 'none' || s.visibility === 'hidden') return true; if (a.tagName === 'DETAILS' && !a.open && e !== a && !e.closest('summary')) return true; } return false; };
  const isFrame = (a) => {
    const s = getComputedStyle(a);
    if (a instanceof SVGElement) return a.tagName.toLowerCase() === 'svg';
    if (s.display === 'inline' || s.display === 'contents') return false;
    const clip = ['hidden', 'clip', 'auto', 'scroll'].includes(s.overflowX);
    const border = ['Left', 'Right'].some((k) => parseFloat(s['border' + k + 'Width']) > 0 && s['border' + k + 'Style'] !== 'none' && !/rgba\(0, 0, 0, 0\)|transparent/.test(s['border' + k + 'Color']));
    const bg = !/rgba\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor) || s.backgroundImage !== 'none';
    return clip || border || (bg && a !== document.body && a !== document.documentElement);
  };
  const sel = (e) => { const p = []; for (let a = e; a && a.nodeType === 1 && p.length < 4; a = a.parentElement) {
    p.unshift(a.tagName.toLowerCase() + (a.id ? '#' + a.id : '') + (a.classList && a.classList.length ? '.' + [...a.classList].join('.') : '')); } return p.join(' > '); };
  const hits = [], seen = new Set();
  const test = (e, r, what) => {
    if (r.width < 0.5) return;
    // Fenster
    if (r.left < -TOL || r.right > document.documentElement.clientWidth + TOL) {
      // in einem gewollten Rollbereich? dann unten über den Rahmen geprüft
      let sc = false; for (let a = e.parentElement; a; a = a.parentElement) { const s = getComputedStyle(a); if (['auto', 'scroll', 'hidden', 'clip'].includes(s.overflowX)) { sc = true; break; } }
      if (!sc) push(e, what, 'Fenster', r, { left: 0, right: document.documentElement.clientWidth });
    }
    for (let a = e.parentElement; a && a !== document.documentElement; a = a.parentElement) {
      if (!isFrame(a)) { continue; }
      const f = a.getBoundingClientRect();
      const s = getComputedStyle(a);
      const scroll = ['auto', 'scroll'].includes(s.overflowX);
      if (r.left < f.left - TOL || r.right > f.right + TOL) {
        if (scroll) return;            // gewollter Rollbereich: Inhalt darf breiter sein; der Bereich selbst wird als Element geprüft
        push(e, what, sel(a), r, f, ['hidden', 'clip'].includes(s.overflowX) ? 'abgeschnitten' : 'ragt hinaus');
        return;
      }
      if (scroll || ['hidden', 'clip'].includes(s.overflowX)) return;
    }
  };
  const push = (e, what, frame, r, f, kind = 'ragt hinaus') => {
    const key = sel(e) + '|' + frame + '|' + what; if (seen.has(key)) return; seen.add(key);
    hits.push({ el: sel(e), what, frame, kind, links: Math.max(0, +(f.left - r.left).toFixed(1)), rechts: Math.max(0, +(r.right - f.right).toFixed(1)), text: (e.textContent || '').trim().slice(0, 40) });
  };
  const root = document.querySelector(rootSel || 'main') || document.body;
  for (const e of root.querySelectorAll('*')) {
    if (!vis(e) || hidden(e)) continue;
    const s = getComputedStyle(e);
    if (e.closest('[aria-hidden="true"].sr, .sr-only, .visually-hidden')) continue;
    if (s.position === 'absolute' && (parseFloat(s.right) < 0 || parseFloat(s.left) < 0 || parseFloat(s.top) < 0)) continue; // gewollt überstehende Marken (✓ am Knopf)
    if (s.clip !== 'auto' || s.clipPath !== 'none') continue;
    if (e instanceof SVGElement && e.tagName.toLowerCase() !== 'svg') {
      if (!e.getBBox || ['g', 'defs', 'title', 'desc', 'tspan'].includes(e.tagName.toLowerCase())) continue;
      const svg = e.ownerSVGElement; if (!svg) continue;
      const r = e.getBoundingClientRect(), f = svg.getBoundingClientRect();
      if (r.left < f.left - TOL || r.right > f.right + TOL) push(e, 'svg-Teil', sel(svg), r, f, getComputedStyle(svg).overflow === 'visible' ? 'ragt hinaus' : 'abgeschnitten');
      continue;
    }
    test(e, e.getBoundingClientRect(), 'Kasten');
    for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent.trim()) {
      const rg = document.createRange(); rg.selectNodeContents(n);
      for (const r of rg.getClientRects()) test(e, r, 'Text');
    }
  }
  return hits;
};

// läuft in der Seite: Überlappung innerhalb einer Zeile (Welle 11, Schritt 13), Beschreibung oben. Blätter sind
// Textzeilen (Range#getClientRects je Textknoten), leere Elemente mit Fläche oder Rand (Kästchen, Punkte, Balken),
// Bilder, Formularfelder und SVG (als Ganzes). Treffer: zwei Blätter derselben Ebene, die sich waagrecht und
// senkrecht um mehr als TOL schneiden; ist Text beteiligt, muss die senkrechte Überdeckung mindestens die halbe
// Zeilenhöhe sein (sonst stehen zwei Zeilen nur eng übereinander). SVG wird nur mit SVG verglichen: Notenzeilen
// haben durchsichtige Ränder, auf denen Beschriftungen gewollt liegen (Notenkarte der Statistik).
const OVERLAP = () => {
  const TOL = 1;
  const de = document.documentElement;
  const css = new Map(), seenShown = new Map();
  const cs = (e) => { let s = css.get(e); if (!s) { s = getComputedStyle(e); css.set(e, s); } return s; };
  const sel = (e) => { const p = []; for (let a = e; a && a.nodeType === 1 && p.length < 4; a = a.parentElement) {
    p.unshift(a.tagName.toLowerCase() + (a.id ? '#' + a.id : '') + (a.classList && a.classList.length ? '.' + [...a.classList].join('.') : '')); } return p.join(' > '); };
  // sichtbar und gezählt? (Vorfahren: display, opacity, aria-hidden, zugeklappte <details>, sr-only, Marken)
  const counts = (e) => {
    if (seenShown.has(e)) return seenShown.get(e);
    const s = cs(e);
    let ok = s.visibility === 'visible' && s.display !== 'none' && +s.opacity !== 0 && e.getAttribute('aria-hidden') !== 'true'
      && s.clip === 'auto' && s.clipPath === 'none'
      && !(s.position === 'absolute' && (parseFloat(s.right) < 0 || parseFloat(s.left) < 0 || parseFloat(s.top) < 0));
    const p = e.parentElement;
    if (ok && p && p !== de) {
      if (p.tagName === 'DETAILS' && !p.open && e.tagName !== 'SUMMARY') ok = false;
      else ok = counts(p);
    }
    seenShown.set(e, ok);
    return ok;
  };
  // Ebene: offener Dialog oder fest stehende Leiste (Kopf, untere Leiste), sonst die Seite
  const layerOf = (e) => { for (let a = e; a && a.nodeType === 1; a = a.parentElement) {
    if (a.tagName === 'DIALOG' && a.open) return a;
    const p = cs(a).position; if (p === 'fixed' || p === 'sticky') return a; } return de; };
  // sichtbarer Teil: geschnitten mit jedem abschneidenden Vorfahren innerhalb der Ebene (from: bei Text das
  // Element des Textes selbst, bei Bildelementen ihr Elternteil – der eigene overflow schneidet den eigenen Kasten nicht)
  const clip = (from, layer, r) => {
    let l = r.left, t = r.top, rr = r.right, b = r.bottom;
    for (let a = from; a && a !== de && a !== document.body; a = a.parentElement) {
      const s = cs(a);
      const cx = s.overflowX !== 'visible', cy = s.overflowY !== 'visible';
      if (cx || cy) { const f = a.getBoundingClientRect();
        if (cx) { l = Math.max(l, f.left); rr = Math.min(rr, f.right); } if (cy) { t = Math.max(t, f.top); b = Math.min(b, f.bottom); } }
      if (a === layer) break;
    }
    return { l, t, r: rr, b };
  };
  const painted = (s) => !/rgba\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor) || s.backgroundImage !== 'none'
    || ['Top', 'Right', 'Bottom', 'Left'].some((k) => parseFloat(s['border' + k + 'Width']) > 0 && s['border' + k + 'Style'] !== 'none');
  const GRAPHIC = ['svg', 'img', 'canvas', 'video', 'input', 'select', 'textarea', 'progress', 'meter'];
  const leaves = [];
  const add = (r, kind, el, node) => {
    const layer = layerOf(el);
    const c = clip(node ? el : el.parentElement || el, layer, r);
    if (c.r - c.l <= 0.5 || c.b - c.t <= 0.5) return;
    leaves.push({ ...c, h: r.bottom - r.top, kind, el, node, layer });
  };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (n.nodeType === 3) {
      if (!n.textContent.trim()) continue;
      const p = n.parentElement;
      if (!p || p.closest('svg, select, option, script, style, noscript, template, title') || !counts(p)) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      for (const r of rg.getClientRects()) add(r, 'Text', p, n);
      continue;
    }
    const tag = n.tagName.toLowerCase();
    if (n instanceof SVGElement && tag !== 'svg') continue;
    if (tag === 'svg' && n.parentElement && n.parentElement.closest('svg')) continue;
    const graphic = GRAPHIC.includes(tag) || (!n.children.length && !n.textContent.trim() && painted(cs(n)));
    if (!graphic || !counts(n)) continue;
    add(n.getBoundingClientRect(), tag === 'svg' ? 'SVG' : 'Bild', n, null);
  }
  leaves.sort((a, b) => a.t - b.t);
  const lca = (a, b) => { for (let x = a; x; x = x.parentElement) if (x.contains(b)) return x; return de; };
  const word = (x) => (x.node ? x.node.textContent.trim() : (x.el.textContent || '').trim() || '<' + x.el.tagName.toLowerCase() + '>').slice(0, 30);
  const hits = [], seen = new Set();
  for (let i = 0; i < leaves.length; i++) {
    const A = leaves[i];
    for (let j = i + 1; j < leaves.length && leaves[j].t < A.b - TOL; j++) {
      const B = leaves[j];
      if (A.layer !== B.layer || (A.node && A.node === B.node) || A.el === B.el && !A.node) continue;
      if ((A.kind === 'SVG') !== (B.kind === 'SVG')) continue;
      const w = Math.min(A.r, B.r) - Math.max(A.l, B.l), h = Math.min(A.b, B.b) - Math.max(A.t, B.t);
      if (w <= TOL || h <= TOL) continue;
      if ((A.kind === 'Text' || B.kind === 'Text') && h < 0.5 * Math.min(A.h, B.h)) continue;
      const [P, Q] = sel(A.el) <= sel(B.el) ? [A, B] : [B, A];
      const key = sel(P.el) + '|' + sel(Q.el);
      if (seen.has(key)) continue; seen.add(key);
      hits.push({ el: sel(P.el) + '  ⟷  ' + sel(Q.el), what: P.kind + '/' + Q.kind, frame: sel(lca(A.el, B.el)), kind: 'Überlappung',
        links: 0, rechts: +w.toFixed(1), text: `${word(P)} ⟷ ${word(Q)}` });
    }
  }
  return hits;
};

// läuft in der Seite: Zahl der sichtbaren Knöpfe „Nächste Aufgabe“ (unter den Antworten und am Ende der Vorführung)
const NEXT_COUNT = () => [...document.querySelectorAll("button")].filter((b) => {
  if (b.textContent.trim() !== "Nächste Aufgabe") return false;
  for (let a = b; a && a.nodeType === 1; a = a.parentElement) { const s = getComputedStyle(a); if (s.display === "none" || s.visibility === "hidden") return false;
    if (a.tagName === "DETAILS" && !a.open && a !== b) return false; }
  const r = b.getBoundingClientRect(); return r.width > 0.5 && r.height > 0.5;
}).length;

// Runden „Wiederholen“ (je drei fällige Stufen, 4 + 3 + 3): Namensraster, Auswahlknöpfe, zwei Schritte;
// Buchstaben, namesOnly, lange Auswahltexte; mit der Eingabe „Klaviatur“ (Prüfung Schritt 13b): Klaviatur,
// Auswahlknöpfe und Namensraster (namesOnly bleibt beim Namensraster) im Wechsel
// Stufen-IDs aus dem Code (LESSONS: Abdeckung aus den Listen im Code). Welle 12: „Noten lesen“ hat 15 Stufen; die
// Stufen von früher heißen nach RENAMED_NOTEN (alt 7 „Noten mit Vorzeichen“ → neu 12, alt 3 → 5, alt 8 → 15). Jede
// Stufe einer gemischten Runde muss im Kasten sein (ohne Hilfen) – sonst bricht das Skript gleich am Anfang ab.
const LEVEL = Object.fromEntries(PACKS.flatMap((p) => p.levels.map((l) => [l.id, l])));
const NOTEN = PACKS.find((p) => p.id === "noten").levels;
const BOX = (id, names) => {
  const l = LEVEL[id];
  if (!l || !inBox(l) || (names !== undefined && usesNames(l) !== names)) throw new Error(`ueberlauf.mjs: ${id} passt nicht (gibt es nicht, hat Hilfen oder falsche Eingabe)`);
  return id;
};
const NOTEN_NAMES = BOX(RENAMED_NOTEN["noten-7"], true);     // Namensraster (Vorzeichen im Violinschlüssel ohne Hilfen)
const NOTEN_LETTERS = BOX(RENAMED_NOTEN["noten-3"], false);  // Buchstaben/Klaviatur (Violinschlüssel mit Hilfslinien)
const NOTEN_LATER = BOX(RENAMED_NOTEN["noten-8"]);           // im Kasten, erst in drei Tagen fällig (Alles gemischt)
const MIXED = [
  { ids: [NOTEN_NAMES, "notenwerte-5", "intervall-4"] },
  // Dreiklänge: die Stufe gleichen Inhalts wie früher akkorde-6 „Stufenakkorde in Dur“ (lange Auswahltexte)
  { ids: [NOTEN_LETTERS, "intervall-9", renamed("ueberlauf.mjs", RENAMED_AKKORDE, "akkorde-6", { box: true, input: "choices" }, "gemischte Runde")] },
  { ids: [NOTEN_LETTERS, "intervall-4", "intervall-9"], input: "keys" },
  // Welle 14, AP 6: zwei Hörstufen im Kasten und eine Stufe im Kasten, deren Aufgaben den Grundschlag spielen (aus PACKS)
  { ids: [...PACKS.flatMap((p) => p.levels).filter((l) => l.hear && inBox(l)).slice(0, 2).map((l) => l.id),
    PACKS.flatMap((p) => p.levels).find((l) => !l.hear && inBox(l) && Array.from({ length: 20 }, () => l.question(null)).every((q) => q.pulse === true)).id] },
];
MIXED.forEach((m) => m.ids.forEach((id) => BOX(id)));
if (MIXED.at(-1).ids.filter((id) => LEVEL[id].hear).length !== 2) throw new Error(`ueberlauf.mjs: Runde mit Hörstufen hat ${MIXED.at(-1).ids.join(", ")}`);
// Runde ganz richtig mit „Geschafft – kommt morgen …“: die erste Stufe von „Noten lesen“ ohne Hilfen und ohne
// Namensraster, die nach der letzten Runde „Wiederholen“ nicht im Kasten ist (früher noten-1; seit Welle 12 hat
// Stufe 1 Hilfen und kommt nie in den Kasten)
const NOTEN_FIRST_BOX = NOTEN.find((l) => inBox(l) && !usesNames(l) && ![...MIXED.flatMap((m) => m.ids), NOTEN_LATER].includes(l.id));
if (!NOTEN_FIRST_BOX) throw new Error("ueberlauf.mjs: keine Stufe für „Geschafft“");
// läuft in der Seite: Karteikasten im gespeicherten Stand so setzen, dass genau ids fällig sind (am längsten fällig
// zuerst; die erste mit zuletzt: null wie nach der Umstellung) und later (NOTEN_LATER) erst in drei Tagen; Eingabe input
// („letters“ oder „keys“); danach neu laden
const SETREP = async ([ids, input, later]) => {
  const st = await import("./src/store.js");
  const t = st.today(), s = JSON.parse(localStorage.getItem(st.KEY_V2));
  s.input = input;
  s.rep = { [later]: { fach: 3, faellig: st.addDays(t, 3), zuletzt: t } };
  ids.forEach((id, i) => { s.rep[id] = { fach: 2, faellig: st.addDays(t, -3 + i), zuletzt: i ? st.addDays(t, -6) : null }; });
  localStorage.setItem(st.KEY_V2, JSON.stringify(s));
};
// läuft in der Seite: Grundlagen der Stufen ids als geschafft eintragen (9 von 10, gestern, nicht fällig), damit die
// Startkarten „Dafür brauchst du“ ohne Empfehlung zeigen; danach neu laden
const SETBASICS = async (ids) => {
  const st = await import("./src/store.js");
  const { needsOf } = await import("./src/repeat.js");
  const { PACKS } = await import("./src/packs/index.js");
  const t = st.today(), s = JSON.parse(localStorage.getItem(st.KEY_V2));
  for (const id of ids) for (const n of needsOf(PACKS, id)) {
    s.levels[n] = { stars: 3, best: 9, played: 1, last: 9, day: st.addDays(t, -1) };
    s.rep[n] = { fach: 2, faellig: st.addDays(t, 2), zuletzt: st.addDays(t, -1) };
  }
  s.basics = {};
  localStorage.setItem(st.KEY_V2, JSON.stringify(s));
};
// läuft in der Seite: prüfen, dass Herkunftszeile und Antwortbereich zur Stufe der aktuellen Aufgabe der gemischten
// Runde passen (Fehlertext oder "")
const MIXED_CHECK = async () => {
  const e = await import("./src/engine.js");
  const q = e.currentQuestion();
  if (!q || !q.from) return "keine Aufgabe der gemischten Runde";
  const o = document.querySelector("#pOrigin"), a = document.querySelector("#pAnswers"), piano = document.querySelector("#pPiano");
  const bad = [];
  if (o.hidden || o.textContent !== e.originText(q.fromPack, q.from)) bad.push(`Herkunft „${o.textContent}“`);
  const choices = q.from.input === "choices";
  if (choices && a.querySelector("[data-letter]")) bad.push("Buchstaben bei Auswahlknöpfen");
  if (!choices && a.querySelector("[data-choice]")) bad.push("Auswahlknöpfe bei Buchstaben");
  if (!choices && a.classList.contains("names") !== !!q.from.acc) bad.push("Namensraster falsch");
  // Eingabe „Klaviatur“: Tasten genau bei Buchstaben-Stufen ohne namesOnly, dann ohne Antwortknöpfe (Prüfung Schritt 13b)
  const keys = e.effectiveInput(q.from.input, JSON.parse(localStorage.getItem("notenheld.v2")).input, !!q.from.namesOnly) === "keys";
  if (piano.hidden === keys) bad.push(keys ? "keine Klaviatur" : "Klaviatur übrig");
  if (keys && !a.hidden) bad.push("Antwortknöpfe neben der Klaviatur");
  if (!document.querySelector("#pHelps").hidden) bad.push("Hilfen sichtbar");
  return bad.length ? `${q.from.id}: ${bad.join(", ")}` : "";
};

// Probe-Stände „Wiederholen nach Stoff“ (Welle 15 C, AP 6), alle aus fresh(); ihre Bedeutung prüft stoffStates vor dem
// Lauf in der Seite mit STOFF_EXPECT (Funktionen der App).
// - STOFF_ALLE: „Alle Stufen offen“ im Stand (unlockAll), nichts gewählt → alle Stufen wählbar (STOFF_IDS; seit Welle Kadenz 41)
// - stoffJahrgang(): Jahrgang 7 (Voreinstellung aus dranFor) → ein Teil der Stufen ohne Hilfen gesperrt; gemerkt sind
//   die erste offene und die erste gesperrte Stufe (die gesperrte steht gewählt und grau da); due: dazu ist die erste
//   offene Stufe seit gestern fällig (Karte „Heute“ mit vier Knöpfen)
const STOFF_ALLE = () => ({ ...fresh(), unlockAll: true });
function stoffJahrgang({ due = false } = {}) {
  const s = fresh();
  setKlasse(s, { jahrgang: 7, zweig: null, dran: dranFor(7) });
  const open = STOFF_IDS.filter((id) => isUnlocked(s, PACKS.find((p) => p.levels.some((l) => l.id === id)), id));
  const shut = STOFF_IDS.filter((id) => !open.includes(id));
  if (!open.length || !shut.length) throw new Error(`ueberlauf.mjs: Jahrgang 7 – ${open.length} offen, ${shut.length} gesperrt (gebraucht: beides)`);
  setStoff(s, PACKS, [open[0], shut[0]]);
  if (due) { const t = today(); s.rep[open[0]] = { fach: 2, faellig: addDays(t, -1), zuletzt: addDays(t, -4) }; }
  return { s, open, shut };
}
// Messstand (stoffMeasure): aus fresh(), in „Noten lesen“ die Stufen bis zur ersten ohne Hilfen geschafft (9 von 10),
// diese ist aktuell und seit gestern fällig → Paket „Noten lesen“ offen, Karte „Heute“ mit vier Knöpfen
function stoffMessStand() {
  const s = fresh(), t = today();
  const first = NOTEN.find(inBox);
  for (const l of NOTEN.slice(0, NOTEN.indexOf(first) + 1)) s.levels[l.id] = { stars: 3, best: 9, played: 1, last: 9, day: addDays(t, -2) };
  s.rep[first.id] = { fach: 1, faellig: addDays(t, -1), zuletzt: addDays(t, -2) };
  s.current = first.id;
  return { s, first: first.id };
}
const SET_STATE = ([k, v]) => localStorage.setItem(k, v);

// Selbsttest der Überlappungs-Prüfung (320 px, dunkel): ohne Eingriff 0 Treffer in der Statistik; die alte Regel
// min-width: 0 (Prüfung Schritt 8) und ein verschobenes Wort werden gefunden; gewollte Fälle (Marke mit negativem
// Abstand, aria-hidden, Größe null, großer QR-Code als Dialog über der Seite) nicht. Gibt eine Fehlerliste zurück.
async function selftest(browser) {
  const ctx = await browser.newContext({ viewport: { width: 320, height: 900 }, colorScheme: "dark", serviceWorkers: "block" });
  const pg = await ctx.newPage();
  const fails = [];
  const n = async () => (await pg.evaluate(OVERLAP)).length;
  await pg.goto(BASE); await pg.waitForTimeout(500);
  await pg.click('.tab[data-view="stats"]'); await pg.waitForTimeout(300);
  const base = await pg.evaluate(OVERLAP);
  if (base.length) fails.push(`Statistik ohne Eingriff: ${base.length} Treffer (erwartet 0): ${base.map((h) => h.text).join("; ")}`);
  await pg.addStyleTag({ content: ".level-stat-name { min-width: 0 !important; }" }).then((h) => h.evaluate((e) => { e.id = "ueSelf"; }));
  await pg.waitForTimeout(100);
  const old = await pg.evaluate(OVERLAP);
  if (!old.some((h) => /level-stat/.test(h.el))) fails.push("alte Regel min-width: 0 in der Statistik nicht gefunden");
  await pg.evaluate(() => document.querySelector("#ueSelf").remove());
  // Prüfzeilen in der ersten Gruppe der Statistik (im normalen Fluss, kurz genug für eine Zeile bei 320 px)
  const probe = (html) => pg.evaluate((h) => { document.querySelectorAll(".ueProbe").forEach((e) => e.remove());
    document.querySelector("#sLevels .level-group").insertAdjacentHTML("beforeend", h); }, html);
  // ein Wort, das nach links in das Wort davor geschoben ist
  await probe('<p class="small ueProbe">Wort Wort <span id="ueShift" style="position: relative; left: -30px">XYZ</span></p>');
  if (!(await pg.evaluate(OVERLAP)).some((h) => /ueShift/.test(h.el))) fails.push("verschobenes Wort nicht gefunden");
  // gewollte Fälle: Marke mit negativem Abstand (wie ✓ am Knopf), aria-hidden, Größe null
  await probe('<p class="small ueProbe"><span style="position: relative; display: inline-block">Wort Wort<span style="position: absolute; top: -4px; right: -3px">✓</span></span></p>'
    + '<p class="small ueProbe">Wort Wort <span aria-hidden="true" style="margin-left: -30px">··</span></p>'
    + '<p class="small ueProbe">Wort Wort<span style="display: inline-block; width: 0; height: 0; position: relative; left: -20px; background: red"></span></p>');
  const ok = await pg.evaluate(OVERLAP);
  if (ok.length) fails.push(`gewollte Überdeckungen gemeldet: ${ok.map((h) => h.el).join("; ")}`);
  // Gegenprobe: dieselbe Marke ohne negativen Abstand mitten im Wort wird gefunden
  await probe('<p class="small ueProbe"><span style="position: relative; display: inline-block">Wort Wort<span id="ueMark" style="position: absolute; top: 0; left: 10px">✓</span></span></p>');
  if (!(await pg.evaluate(OVERLAP)).some((h) => /ueMark/.test(h.el))) fails.push("Marke über dem Wort (ohne negativen Abstand) nicht gefunden");
  await probe("");
  // Dialog über der Seite: der große QR-Code wird nicht mit der Seite darunter verglichen
  await pg.goto(BASE + "#lehrkraft"); await pg.waitForTimeout(400);
  await pg.click("#tBig"); await pg.waitForTimeout(250);
  if (await n()) fails.push("großer QR-Code: Dialog mit der Seite darunter verglichen");
  await ctx.close();
  return fails;
}

// Startkarten (Korrektur nach der Prüfung Welle 11, J-B1): alle Startkarten (seit Welle 12; früher nur die sechs
// Karten, die die Prüfung aus Sicht der Jugendlichen gemessen hat), bei width × 640 (etwa 580 px über der unteren Leiste), alles offen und nichts gespielt
// (mit Empfehlung), danach mit geschafften Grundlagen (ohne Empfehlung). Geprüft wird:
// - Reihenfolge (alle Karten): nach dem Hinweis (mit Empfehlung nach deren Satz) kommen sofort die Knöpfe, „Dafür brauchst du“ und
//   der Tastatur-Hinweis erst danach; zwischen zwei Teilen höchstens der Abstand der Karte;
// - erster Bildschirm: Auf den Karten, deren Startknopf schon auf main 2f3dfe8 bei 320 px im ersten Bildschirm lag
//   (FIRST_SCREEN), liegt der erste Knopf ganz darin, ohne Empfehlung auch „Runde starten“;
// - seit Sandras Entscheidung (26.11.2026, „Offen für Sandra“ 20, Hinweise leicht gekürzt): Bei 320 px beginnt der
//   erste Knopf auch auf Intervalle 3 und Tonleitern 12 (seit Welle 16: 9) mit Empfehlung im ersten Bildschirm (FIRST_SCREEN_320,
//   oberer Rand unter der Grenze). Tonleitern 10 (seit Welle 16: 7; Reihenfolge der Vorzeichen zum Aufklappen) erreicht das ohne
//   Verlust an Inhalt nicht; seine Lage steht nur in der Ausgabe.
// Die Lage des ersten Knopfs und von „Runde starten“ steht in der Ausgabe (zum Vergleich mit dem Bericht).
// Welle 12 (PLAN Schritt 6): noten-12 statt noten-7 (gleicher Inhalt), dazu noten-4 und noten-13 (neu, mit Hilfen).
// Reihenfolge und Lücken prüft startCards seitdem auf allen Startkarten (aus PACKS); die Lage steht nur für
// START_CARDS in der Ausgabe.
// Welle 13, Schritt 7: statt akkorde-1 die Stufe gleichen Inhalts (RENAMED_AKKORDE: ohne Hilfen, zwei Knöpfe, mit
// Voraussetzungen, also mit Empfehlung) und alle Stufen mit Hilfen von „Dreiklänge“ aus dem Paket; im ersten
// Bildschirm alle Startkarten von „Dreiklänge“ (PLAN Schritt 7; Stand Schritt 2: alle 16 erfüllen es)
const DK = packById(NEUE_PAKET_ID);
// Welle Kadenz, AP 7a: Paket „Kadenz und Akkordsymbole“ (Startkarten 1–8 im ersten Bildschirm, PLAN Abschnitt 3)
const KD = packById("kadenz");
// Welle „Hören 2“, AP 6a: Paket „Hören 2“ (Startkarten 1–8 im ersten Bildschirm, PLAN Welle „Hören 2“, AP 6b und
// Akzeptanzkriterium 4)
const KL = packById("klang");
const DK_CARD = renamed("ueberlauf.mjs", RENAMED_AKKORDE, "akkorde-1", { box: true, guess: true, needs: true }, "Startkarte mit Empfehlung");
// Welle 16 (PLAN AP 3): die Tonleitern-Stufen früherer Bedeutung über RENAMED_SCHRITTE (alt 10 → neu 7, alt 12 → neu 9).
// TL_MORE: Startkarte mit Zusatz zum Aufklappen (hintMore, geprüft), mit Hilfen, zwei Schritte; TL_NEEDY: mit Hilfen,
// zwei Schritten und Voraussetzungen (also mit Empfehlung)
const TL_MORE = renamed("ueberlauf.mjs", RENAMED_SCHRITTE, "tonleitern-10", { helps: true, twoSteps: true }, "Startkarte mit Zusatz zum Aufklappen");
if (!LEVEL[TL_MORE].hintMore) throw new Error(`ueberlauf.mjs: ${TL_MORE} (früher tonleitern-10) hat keinen Zusatz zum Aufklappen (hintMore)`);
const TL_NEEDY = renamed("ueberlauf.mjs", RENAMED_SCHRITTE, "tonleitern-12", { helps: true, twoSteps: true, needs: true }, "Startkarte mit Empfehlung");
const START_CARDS = ["intervall-3", TL_MORE, TL_NEEDY, "noten-4", "noten-12", "noten-13", "notenwerte-6", DK_CARD,
  ...DK.levels.filter(hasHelps).map((l) => l.id), ...KD.levels.map((l) => l.id), ...KL.levels.map((l) => l.id)];
const ALL_CARDS = Object.keys(LEVEL).filter((id) => !NUR || NUR.test(id));
[...START_CARDS].forEach((id) => { if (!LEVEL[id]) throw new Error(`ueberlauf.mjs: Startkarte ${id} gibt es nicht`); });
const FIRST_SCREEN = ["notenwerte-6", ...DK.levels.map((l) => l.id), ...KD.levels.map((l) => l.id), ...KL.levels.map((l) => l.id)];
// Stufen von „Dreiklänge“ (STUFEN_MIT_VZ) und, seit Welle Kadenz, von „Kadenz und Akkordsymbole“ (KADENZ_MIT_VZ) mit
// Tonarten-Auswahl (Untertitel als Funktion, PLAN Abschnitt 6) – Eigenschaft geprüft
const KD_VZ = KD.levels.filter((l) => KADENZ_MIT_VZ.includes(l.no));
if (KD_VZ.length !== KADENZ_MIT_VZ.length || KD_VZ.length !== KD.levels.length) throw new Error(`ueberlauf.mjs: KADENZ_MIT_VZ nennt ${KADENZ_MIT_VZ.length} Stufen, davon im Paket ${KD_VZ.length}, das Paket hat ${KD.levels.length}`);
// Welle „Hören 2“, AP 6a: dazu die Stufen von „Hören 2“ aus KLANG_MIT_VZ (5–8; 1–4 hängen nicht von vz ab)
const KL_VZ = KL.levels.filter((l) => KLANG_MIT_VZ.includes(l.no));
if (KL_VZ.length !== KLANG_MIT_VZ.length || !KL_VZ.length || KL_VZ.length >= KL.levels.length) throw new Error(`ueberlauf.mjs: KLANG_MIT_VZ nennt ${KLANG_MIT_VZ.length} Stufen, davon im Paket ${KL_VZ.length}, das Paket hat ${KL.levels.length}`);
const VZ_LEVELS = [...DK.levels.filter((l) => STUFEN_MIT_VZ.includes(l.no)), ...KD_VZ, ...KL_VZ];
// Aufgaben einer Kadenz-Stufe bei vz: die Einträge (key) aus dem Vorrat des Pakets (kadenz-kern.vorrat)
const KD_KEYS = (l, vz) => new Set(kadenzVorrat(l.no, vz).map((it) => it.key));
// ebenso für „Hören 2“ (klang-kern.vorrat)
const KL_KEYS = (l, vz) => new Set(klangVorrat(l.no, vz).map((it) => it.key));
// Lerntafeln „Hören 2“ mit Vorführung (mount) aus boards(); so viele data-kl-board stehen im Reiter
const KL_TAFELN = klangBoards().filter((b) => b.mount).length;
if (!KL_TAFELN) throw new Error("ueberlauf.mjs: keine Lerntafel mit Vorführung in „Hören 2“");
for (const l of VZ_LEVELS) if (typeof l.subtitle !== "function") throw new Error(`ueberlauf.mjs: ${l.id} hängt von vz ab, Untertitel ist aber keine Funktion`);
if (!VZ_LEVELS.length) throw new Error("ueberlauf.mjs: keine Stufe mit Tonarten-Auswahl");
// Welle 12, Schritt 7: dazu Noten lesen 12 (Hinweis leicht gekürzt wie bei Intervalle 3 und Tonleitern 12, seit Welle 16: 9)
const FIRST_SCREEN_320 = ["intervall-3", TL_NEEDY, "noten-12"];
// läuft in der Seite: Teile der Startkarte in ihrer Reihenfolge, Lage im Dokument und Grenze des ersten Bildschirms
const INTRO = () => {
  const parts = [...document.querySelectorAll("#pIntro > *")].filter((e) => !e.hidden && e.getBoundingClientRect().height > 0)
    .map((e) => { const r = e.getBoundingClientRect(); return { id: e.id, btn: e.tagName === "BUTTON", top: Math.round(r.top + scrollY), bottom: Math.round(r.bottom + scrollY) }; });
  return { parts, lim: innerHeight - document.querySelector(".tabs").offsetHeight };
};
// „Alle Stufen offen“ einschalten: #unlockAll ist ein Umschalter – nie blind klicken (LESSONS, Welle 12, Schritt 4:
// ein zweiter Klick schaltet wieder aus). Erst den gespeicherten Stand lesen, nur bei „aus“ klicken, danach prüfen.
async function openAll(pg) {
  const on = () => pg.evaluate((k) => { try { return JSON.parse(localStorage.getItem(k) || "{}").unlockAll === true; } catch { return false; } }, KEY);
  if (!(await on())) { await pg.click("#unlockAll"); await pg.waitForTimeout(300); }
  if (!(await on())) throw new Error("ueberlauf.mjs: „Alle Stufen offen“ ist nach dem Klick nicht an");
}
async function startCards(browser, width, scheme) {
  const ctx = await browser.newContext({ viewport: { width, height: 640 }, colorScheme: scheme, serviceWorkers: "block" });
  const pg = await ctx.newPage();
  const errs = [], lines = [];
  await pg.goto(BASE); await pg.waitForTimeout(500);
  await openAll(pg);
  for (const mit of [true, false]) {
    if (!mit) { await pg.evaluate(SETBASICS, ALL_CARDS); await pg.reload(); await pg.waitForTimeout(500); }
    const row = [];
    for (const id of ALL_CARDS) {
      await pg.click('.tab[data-view="home"]'); await pg.waitForTimeout(150);
      await openLevel(pg, id, "ueberlauf.mjs");
      await pg.evaluate(() => window.scrollTo(0, 0));
      const { parts, lim } = await pg.evaluate(INTRO);
      const where = `Startkarte ${id} ${width} px ${mit ? "mit" : "ohne"} Empfehlung`;
      const ids = parts.map((p) => p.id);
      const first = parts.findIndex((p) => p.btn), start = parts.find((p) => p.id === "pStart");
      // Empfehlung nur bei Stufen mit Voraussetzungen (needsOf); ohne Voraussetzungen kommt nach dem Hinweis sofort der Knopf
      const lead = mit && needsOf(PACKS, id).length ? ["pHint", "pBasicsWhy"] : ["pHint"];
      if (ids.slice(0, first).join() !== lead.join()) errs.push(`${where}: vor dem ersten Knopf steht ${ids.slice(0, first).join(", ")}`);
      if (parts.slice(first).some((p, i, a) => !p.btn && a.slice(i).some((q) => q.btn))) errs.push(`${where}: Text zwischen den Knöpfen (${ids.join(", ")})`);
      if (ids.indexOf("pNeeds") >= 0 && ids.indexOf("pNeeds") < first) errs.push(`${where}: „Dafür brauchst du“ vor den Knöpfen`);
      for (let i = 1; i < parts.length; i++) if (parts[i].top - parts[i - 1].bottom > 12) errs.push(`${where}: Lücke vor ${parts[i].id} (${parts[i].top - parts[i - 1].bottom} px)`);
      if (FIRST_SCREEN.includes(id)) {
        if (parts[first].bottom > lim) errs.push(`${where}: erster Knopf nicht ganz im ersten Bildschirm (${parts[first].bottom} > ${lim})`);
        if (!mit && start.bottom > lim) errs.push(`${where}: „Runde starten“ nicht ganz im ersten Bildschirm (${start.bottom} > ${lim})`);
      }
      if (width === 320 && FIRST_SCREEN_320.includes(id) && parts[first].top >= lim) errs.push(`${where}: erster Knopf beginnt nicht im ersten Bildschirm (${parts[first].top} ≥ ${lim})`);
      if (START_CARDS.includes(id) || NUR) row.push(`${id} ${parts[first].top}${parts[first].id === "pStart" ? "" : `/${start.top}`}`);
    }
    lines.push(`  Startkarten ${width} × 640 ${mit ? "mit" : "ohne"} Empfehlung (oberer Rand erster Knopf[/„Runde starten“], erster Bildschirm bis 580 px): ${row.join(", ")}`);
  }
  await ctx.close();
  return { errs, lines };
}

async function run(browser, width, scheme) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: scheme, serviceWorkers: "block" });
  await hoerprobe(ctx);
  const pg = await ctx.newPage();
  const errs = [], all = new Map();
  pg.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
  pg.on("pageerror", (e) => errs.push(String(e)));
  await pg.goto(BASE); await pg.waitForTimeout(600);
  const chk = async (where, rootSel) => {
    await pg.waitForTimeout(60);
    const hs = await pg.evaluate(FIND, rootSel);
    if (await pg.evaluate("document.documentElement.scrollWidth > innerWidth")) hs.push({ el: "html", what: "Seite", frame: "Fenster", kind: "waagrechter Überlauf", links: 0, rechts: 0, text: "" });
    // Überlappung innerhalb einer Zeile (Welle 11, Schritt 13): ganze Seite, je Ebene
    hs.push(...await pg.evaluate(OVERLAP));
    // W2 (Welle 11): „Nächste Aufgabe“ höchstens einmal sichtbar
    const nexts = await pg.evaluate(NEXT_COUNT);
    if (nexts > 1) hs.push({ el: "button", what: "Knopf", frame: "Seite", kind: "doppelter Knopf „Nächste Aufgabe“", links: 0, rechts: 0, text: `${nexts}×` });
    for (const h of hs) {
      const k = [h.el, h.frame, h.what, h.kind].join("|"), old = all.get(k);
      if (!old) all.set(k, { ...h, wo: [where] });
      else { old.wo.push(where); old.rechts = Math.max(old.rechts, h.rechts); old.links = Math.max(old.links, h.links); }
    }
  };
  const visible = (sel) => vis(pg, sel);
  // alle Vorführungen im Bereich: öffnen und Bild für Bild bis zum Ergebnis
  const demos = async (scope, where) => {
    const open = pg.locator(`${scope} [data-demo-btn]`);
    for (let i = 0; i < await open.count(); i++) {
      const b = open.nth(i);
      if (!(await b.isVisible()) || (await b.isDisabled())) continue;
      await b.click(); await pg.waitForTimeout(250); await chk(`${where} Vorführung ${i + 1} Bild 1`);
    }
    const next = pg.locator(`${scope} .demo [data-act="next"]`);
    for (let i = 0; i < await next.count(); i++) {
      for (let k = 2; k < 80 && (await next.nth(i).isVisible()) && !(await next.nth(i).isDisabled()); k++) {
        await next.nth(i).click(); await pg.waitForTimeout(25); await chk(`${where} Vorführung ${i + 1} Bild ${k}`);
      }
    }
  };
  // eine Aufgabe beantworten (aktuelle Aufgabe über engine.currentQuestion), nach jedem Schritt prüfen
  const answer = (w, right) => answerQuestion(pg, right, (label) => chk(`${w} ${label}`), errs);
  if (NUR_STOFF) { await stoffStates(pg, chk, errs); await ctx.close(); return { hits: [...all.values()], errs }; }
  await chk("Start (gesperrt)");
  await openAll(pg); await chk("Start (offen)");
  // Welle 15 B: Pakete zugeklappt, offen nur das aktuelle; dann alle aufgeklappt (Überlauf in jedem Paketkopf)
  { const open = await pg.evaluate("[...document.querySelectorAll('#levelList details.pack[open]')].map((d) => d.dataset.pack)");
    if (open.length !== 1) errs.push(`Start: ${open.length} Pakete offen statt 1 (${open.join(", ")})`); }
  await openAllPacks(pg); await chk("Start (alle Pakete offen)");
  const levels = await pg.evaluate("[...document.querySelectorAll('.level[data-id]')].map((e) => e.dataset.id)");
  // jede Stufe aus PACKS steht auf der Startseite (sonst fehlte sie still in der Prüfung)
  if (levels.join() !== Object.keys(LEVEL).join()) errs.push(`Startseite: Stufen ${levels.length} statt ${Object.keys(LEVEL).length} (fehlen: ${Object.keys(LEVEL).filter((id) => !levels.includes(id)).join(", ") || "keine"})`);
  // „← Start“ mitten in der Runde (Welle 15 B): Startseite sichtbar, Runde beendet ohne Eintrag, Fokus auf „Weiter üben“;
  // Enter auf „← Start“, während die Runde auf „Nächste Aufgabe“ wartet, führt ebenfalls zur Startseite (Prüfung B1)
  { const lid = levels[0], before = await pg.evaluate((id) => JSON.stringify((JSON.parse(localStorage.getItem("notenheld.v2")).levels || {})[id] || null), lid);
    await openLevel(pg, lid, "ueberlauf.mjs"); await pg.click("#pStart"); await pg.waitForTimeout(250);
    await answerQuestion(pg, false, null, errs); await pg.waitForTimeout(150);
    if (!(await vis(pg, "#backBtn"))) errs.push("Üben: „← Start“ nicht sichtbar");
    await pg.focus("#backBtn"); await pg.keyboard.press("Enter"); await pg.waitForTimeout(250);
    if (!(await vis(pg, "#view-home"))) errs.push("„← Start“ (Enter, Runde wartet): Startseite nicht sichtbar");
    if (await vis(pg, "#backBtn")) errs.push("Startseite: „← Start“ noch sichtbar");
    const focus = await pg.evaluate(() => document.activeElement && document.activeElement.id);
    if (focus !== "homeContinue") errs.push(`„← Start“: Fokus auf ${focus || "body"} statt „Weiter üben“`);
    const after = await pg.evaluate((id) => JSON.stringify((JSON.parse(localStorage.getItem("notenheld.v2")).levels || {})[id] || null), lid);
    if (after !== before) errs.push(`„← Start“ mitten in der Runde hat ${lid} verändert: ${before} → ${after}`); }
  for (const lid of levels.filter((id) => !NUR || NUR.test(id))) {
    await pg.click('.tab[data-view="home"]'); await pg.waitForTimeout(120);
    await openLevel(pg, lid, "ueberlauf.mjs"); await chk(`${lid} Startkarte`);
    // Zusatz zum Aufklappen unter dem Hinweis (Tonleitern 10, seit Welle 16: 7; Sandra 26.11.2026): zu Beginn zu, aufgeklappt ohne
    // Überlauf, Tippfläche mindestens 44 px hoch
    if (await pg.$("#pHint details")) {
      if (await pg.evaluate("document.querySelector('#pHint details').open")) errs.push(`${lid} Startkarte: Zusatz nicht zugeklappt`);
      const h = await pg.evaluate("document.querySelector('#pHint details > summary').getBoundingClientRect().height");
      if (h < 44) errs.push(`${lid} Startkarte: Tippfläche des Zusatzes nur ${h} px hoch`);
      await pg.click("#pHint details > summary"); await pg.waitForTimeout(120); await chk(`${lid} Startkarte, Zusatz aufgeklappt`);
    }
    await pg.click("#pStart"); await pg.waitForTimeout(250);
    for (let rnd = 0; rnd < ROUNDS && !(await visible("#pResult")); rnd++) {
      const w = `${lid} Aufgabe ${rnd + 1}`, right = rnd % 2 === 0;
      if ((await visible("#pHelps")) && !(await pg.evaluate("document.querySelector('#pHelps').open"))) { await pg.click("#pHelps summary"); await pg.waitForTimeout(150); }
      await chk(`${w} Frage`);
      await answer(w, right);
      if (rnd < 2 && (await visible("#pHelps"))) await demos("#pHelpsBody", w);
      await goOn(pg);
    }
  }
  // Runden „Wiederholen“ über die Karte „Heute“ (Welle 11, Schritt 8): jede Aufgabe, abwechselnd richtig und daneben
  for (const [k, { ids, input = "letters" }] of MIXED.entries()) {
    if (NUR && !ids.some((id) => NUR.test(id))) continue;
    await pg.evaluate(SETREP, [ids, input, NOTEN_LATER]); await pg.reload(); await pg.waitForTimeout(600);
    if (!(await visible("#homeReview"))) errs.push(`Wiederholen ${k + 1}: kein Knopf „Wiederholung starten“`);
    const again = await pg.locator("#levelList .again").count();
    if (again !== ids.length) errs.push(`Wiederholen ${k + 1}: ${again}× „wieder dran“ statt ${ids.length}×`);
    await chk(`Wiederholen ${k + 1} Startseite „Heute“ fällig`);
    await pg.click("#homeReview"); await pg.waitForTimeout(250);
    for (let rnd = 0; rnd < 12 && !(await visible("#pResult")); rnd++) {
      const w = `gemischt ${k + 1} Aufgabe ${rnd + 1}`, right = rnd % 2 === 0;
      const bad = await pg.evaluate(MIXED_CHECK);
      if (bad) errs.push(`${w}: ${bad}`);
      await chk(`${w} Frage`);
      await answer(w, right);
      await goOn(pg);
    }
    if (!(await visible("#pResult"))) errs.push(`gemischt ${k + 1}: keine Ergebniskarte`);
    const lines = await pg.locator("#pResult .review-line").count();
    if (lines !== ids.length) errs.push(`Wiederholen ${k + 1}: ${lines} Zeilen mit Urteil statt ${ids.length}`);
    await chk(`gemischt ${k + 1} Ergebnis`);
    // „Stufe … mit Hilfen üben“ bzw. „Stufe … üben“ öffnet die Startkarte
    if (await pg.locator("#pResult [data-review-open]").count()) {
      await pg.locator("#pResult [data-review-open]").first().click(); await pg.waitForTimeout(250);
      if (!(await visible("#pIntro"))) errs.push(`Wiederholen ${k + 1}: „… üben“ öffnet keine Startkarte`);
      await chk(`Wiederholen ${k + 1} „… üben“ Startkarte`);
    }
    await pg.click('.tab[data-view="home"]'); await pg.waitForTimeout(200);
    if (await visible("#homeReview")) errs.push(`Wiederholen ${k + 1}: nach der Runde noch „Wiederholung starten“`);
    if (!/^Nächste Wiederholung: /.test(await pg.locator("#homeSmall").textContent())) errs.push(`Wiederholen ${k + 1}: keine Zeile „Nächste Wiederholung“`);
    await chk(`Wiederholen ${k + 1} Startseite „Heute“ nicht fällig`);
  }
  // NUR: nur Stufen, Startkarten und Runden „Wiederholen“ (oben), kein vollständiger Lauf
  if (NUR) { await ctx.close(); return { hits: [...all.values()], errs }; }
  // wieder Buchstaben für den Rest des Laufs
  await pg.evaluate(() => { const s = JSON.parse(localStorage.getItem("notenheld.v2")); s.input = "letters"; localStorage.setItem("notenheld.v2", JSON.stringify(s)); });
  await pg.reload(); await pg.waitForTimeout(600);
  // Normale Runde ganz richtig in einer Stufe ohne Hilfen (noch nicht im Kasten): „Geschafft – kommt morgen …“ auf der Ergebniskarte
  const gw = `Noten lesen ${NOTEN_FIRST_BOX.no}`;
  await openLevel(pg, NOTEN_FIRST_BOX.id, "ueberlauf.mjs");
  await pg.click("#pStart"); await pg.waitForTimeout(250);
  for (let rnd = 0; rnd < 12 && !(await visible("#pResult")); rnd++) {
    await answer(`Kasten Aufgabe ${rnd + 1}`, true);
    await goOn(pg);
  }
  if (!(await visible("#rRepeat"))) errs.push(`${gw} ganz richtig: kein Satz „Geschafft – kommt morgen …“`);
  await chk(`${gw} Ergebnis „Geschafft“`);
  // „Grundlagen wiederholen“ über die Startkarte (Welle 11, Schritt 7): Intervalle 3 (Ziffern, Namensraster) und
  // die Stufe von „Dreiklänge“ wie früher akkorde-1 (DK_CARD; Grundlagen Intervalle 4 mit zwei Schritten, Noten lesen 15
  // mit Namensraster), jede Aufgabe abwechselnd richtig und daneben, dann „Zurück zu Stufe …“
  for (const lid of ["intervall-3", DK_CARD]) {
    await pg.click('.tab[data-view="home"]'); await pg.waitForTimeout(120);
    await openLevel(pg, lid, "ueberlauf.mjs");
    if (!(await visible("#pNeeds")) || !(await visible("#pBasics"))) errs.push(`${lid}: kein Angebot „Grundlagen wiederholen“`);
    await chk(`${lid} Startkarte mit Grundlagen`);
    await pg.click("#pBasics"); await pg.waitForTimeout(250);
    for (let rnd = 0; rnd < 8 && !(await visible("#pResult")); rnd++) {
      const w = `Grundlagen ${lid} Aufgabe ${rnd + 1}`, right = rnd % 2 === 0;
      const bad = await pg.evaluate(MIXED_CHECK);
      if (bad) errs.push(`${w}: ${bad}`);
      await chk(`${w} Frage`);
      await answer(w, right);
      await goOn(pg);
    }
    if (!(await visible("#pResult"))) errs.push(`Grundlagen ${lid}: keine Ergebniskarte`);
    await chk(`Grundlagen ${lid} Ergebnis`);
    await pg.click("#rBack"); await pg.waitForTimeout(250); await chk(`Grundlagen ${lid} zurück zur Startkarte`);
  }
  // Ergebniskarte mit Fehlermuster (Welle 11, Schritt 7): Intervalle 4, jede Antwort daneben
  await pg.click('.tab[data-view="home"]'); await pg.waitForTimeout(120);
  await openLevel(pg, "intervall-4", "ueberlauf.mjs");
  await pg.click("#pStart"); await pg.waitForTimeout(250);
  for (let rnd = 0; rnd < 12 && !(await visible("#pResult")); rnd++) {
    await answer(`Muster Aufgabe ${rnd + 1}`, false); await goOn(pg);
  }
  if (!(await visible("#pResult .gap-line"))) errs.push("Intervalle 4 ganz daneben: kein Fehlermuster auf der Ergebniskarte");
  await chk("Intervalle 4 Ergebnis mit Fehlermuster");
  // Startkarten mit „Dafür brauchst du“ ohne Empfehlung (Welle 11, Schritt 13): Grundlagen geschafft, nicht fällig
  const NEEDY = ["intervall-3", TL_NEEDY, DK_CARD, "notenwerte-6"];
  await pg.evaluate(SETBASICS, NEEDY); await pg.reload(); await pg.waitForTimeout(600);
  for (const lid of NEEDY) {
    await pg.click('.tab[data-view="home"]'); await pg.waitForTimeout(120);
    await openLevel(pg, lid, "ueberlauf.mjs");
    if (!(await visible("#pNeeds")) || (await visible("#pBasicsWhy"))) errs.push(`${lid}: Startkarte ohne Empfehlung stimmt nicht`);
    await chk(`${lid} Startkarte ohne Empfehlung`);
  }
  // „Wiederholen nach Stoff“ (Welle 15 C, AP 6): eigene Probe-Stände, danach wieder der Stand von hier (die Statistik
  // unten braucht die Kästchen aus den Runden oben)
  { const saved = await pg.evaluate((k) => localStorage.getItem(k), KEY);
    await stoffStates(pg, chk, errs);
    await pg.evaluate(SET_STATE, [KEY, saved]); await pg.reload(); await pg.waitForTimeout(600); }
  // „Lernen“ je Reiter (Welle 11, W3) und, wo die Schlüsselwahl sichtbar ist, je Schlüssel, mit allen Vorführungen
  await pg.click('.tab[data-view="learn"]'); await pg.waitForTimeout(300);
  const ltabs = await pg.evaluate("[...document.querySelectorAll('#lTabs [role=tab]')].map((e) => e.dataset.tab)");
  if (!ltabs.includes(KL.id)) errs.push(`Lernen: kein Reiter „${KL.short}“ (${ltabs.join(", ")})`);
  for (const t of ltabs) {
    await pg.click(`#ltab-${t}`); await pg.waitForTimeout(300);
    const clefs = (await visible("#lClefs")) ? ["lTreble", "lBass"] : [null];
    for (const clef of clefs) {
      if (clef) { await pg.click("#" + clef); await pg.waitForTimeout(400); }
      const w = `Lernen ${t}${clef ? " " + clef : ""}`;
      // Welle „Hören 2“, AP 6a: im Reiter „Hören 2“ genau die Lerntafeln mit Vorführung aus boards(), keine Tafel der
      // Intervalle (data-demo-board)
      if (t === KL.id) {
        const n = await pg.evaluate(() => ({ kl: document.querySelectorAll("#view-learn [data-kl-board]").length, iv: document.querySelectorAll("#view-learn [data-demo-board]").length }));
        if (n.kl !== KL_TAFELN || n.iv) errs.push(`${w}: ${n.kl} Lerntafeln mit data-kl-board statt ${KL_TAFELN}, ${n.iv} mit data-demo-board`);
      }
      await chk(w); await demos("#view-learn", w);
    }
  }
  await pg.click('.tab[data-view="blitz"]'); await pg.waitForTimeout(300); await chk("Blitz Startkarte");
  await pg.click("#bStart"); await pg.waitForTimeout(300); await chk("Blitz Frage");
  await pg.locator("#bAnswers .btn").first().click(); await pg.waitForTimeout(150); await chk("Blitz nach Antwort");
  await pg.click('.tab[data-view="stats"]'); await pg.waitForTimeout(400);
  // Karteikasten (Welle 11, Schritt 8): Kästchen an den Stufen im Kasten, „zuletzt geübt am“ (nicht bei zuletzt: null)
  if (!(await pg.locator("#sLevels .box").count())) errs.push("Statistik: keine Kästchen des Karteikastens");
  if (await visible("#view-stats #sBackup")) errs.push("Statistik zeigt noch die Karte „Fortschritt sichern“");
  await chk("Statistik");
  // Reiter „Sichern“ (Welle 15 G): Karte „Fortschritt sichern“; Maße der sechs Reiter
  await pg.click('.tab[data-view="sichern"]'); await pg.waitForTimeout(300);
  if (!(await visible("#view-sichern #sBackup"))) errs.push("Sichern: keine Karte „Fortschritt sichern“");
  await chk("Sichern");
  const reiter = await pg.evaluate(REITER, REITER_MIN);
  reiter.fehler.forEach((x) => errs.push(`Reiter ${width} px: ${x}`));
  console.log(`  ${width} px: ${reiter.mass}`);
  // Bestätigung beim Link der Lehrkraft (Welle 11, Schritt 11): Setzen, Setzen mit „Bisher“, Entfernen, Hinweis
  // bei einem Link, der nicht passt (Dialog und Leiste liegen außerhalb von <main>)
  // Welle 15 E, AP 4: nach dem Rautenwechsel auf den Dialog bzw. die Leiste warten statt fester 400 ms (unter Last brach
  // der Lauf zweimal bei #klasseBarClose ab, HANDOFF [OFFEN]); Zeitlimit 15 s, danach zählt es als Fehler
  const appear = (sel) => pg.waitForSelector(sel, { state: "visible", timeout: 15000 }).then(() => true, () => false);
  const dlg = async (hash, where) => {
    await pg.goto(BASE + hash); await appear("#klasseDialog"); await pg.waitForTimeout(100);
    if (!(await visible("#klasseDialog"))) { errs.push(`${where}: kein Dialog`); return; }
    await chk(where, "#klasseDialog"); await chk(`${where} (Seite)`);
  };
  await dlg("#klasse=6", "Dialog Jahrgang setzen"); await pg.click("#klasseYes"); await pg.waitForTimeout(300);
  // alter Link mit der Paket-ID „akkorde“ (bleibt als Probe der Umrechnung, PLAN Welle 13, Abschnitt 9)
  await dlg("#klasse=13&zweig=mug&dran=akkorde:1", "Dialog Jahrgang ändern (alter Link akkorde:1)"); await pg.keyboard.press("Escape");
  // Links mit Tonarten-Auswahl (jeder Wert ≠ 4 aus VZ_WERTE, Link über buildLink); der längste mit eigener Auswahl
  for (const vz of VZ_WERTE.filter((v) => v !== VZ_STANDARD)) {
    const hash = buildLink(BASE, { jahrgang: 7, zweig: null, dran: dranFor(7), vz }, PACKS).slice(BASE.length);
    if (!hash.includes(`vz=${vz}`)) errs.push(`buildLink ohne vz=${vz}: ${hash}`);
    await dlg(hash, `Dialog Jahrgang ändern ${hash}`); await pg.keyboard.press("Escape");
  }
  {
    const vz = VZ_WERTE[VZ_WERTE.length - 1];
    const hash = buildLink(BASE, { jahrgang: 13, zweig: "mug", dran: { ...dranFor(13, "mug"), [DK.id]: 1 }, vz }, PACKS).slice(BASE.length);
    await dlg(hash, `Dialog Jahrgang ändern ${hash}`); await pg.keyboard.press("Escape");
  }
  await dlg("#klasse=keine", "Dialog Jahrgang entfernen"); await pg.click("#klasseNo");
  await pg.goto(BASE + "#klasse=99");
  if (!(await appear("#klasseBarClose"))) errs.push("Hinweis bei falschem Link fehlt (nach 15 s nicht sichtbar)");
  else {
    await chk("Hinweis Link passt nicht", "#klasseBar");
    await pg.click("#klasseBarClose"); await pg.waitForTimeout(100);
  }
  // Startseite mit Jahrgang 5, 7 und 9 (Welle 11, Schritt 12): Abschnitte, „Darüber hinaus“ auf- und zugeklappt
  for (const j of [5, 7, 9]) {
    await pg.goto(BASE + "#klasse=" + j); await appear("#klasseDialog"); await pg.waitForTimeout(100);
    if (await visible("#klasseDialog")) { await pg.click("#klasseYes"); await pg.waitForTimeout(300); }
    if (!(await visible('#levelList [data-sec="jetzt"]'))) errs.push(`Jahrgang ${j}: kein Abschnitt „Jetzt dran“`);
    await chk(`Startseite Jahrgang ${j}`);
    // Stufen über „dran“ (Jahrgang 7 ohne MuG: Dreiklänge 15 und 16; seit Welle Kadenz auch „Kadenz und Akkordsymbole“,
    // Jahrgang 5: alle acht) stehen im zugeklappten Abschnitt „Darüber hinaus“
    const bis = dranFor(j)[DK.id] || 0;
    for (const p of [DK, KD, KL]) for (const l of p.levels.filter((x) => x.no > (dranFor(j)[p.id] || 0))) {
      const w = await pg.evaluate((id) => { const b = document.querySelector(`#levelList .level[data-id="${id}"]`); const d = b && b.closest("details[data-sec]");
        return b ? { sec: d ? d.dataset.sec : "", open: d ? d.open : true, cur: !!(d && d.querySelector(".level.current")) } : null; }, l.id);
      // zu, außer die Stufe von „Weiter üben“ steht dort (dann offen, Welle 15 B)
      if (!w || w.sec !== "hinaus" || w.open !== w.cur) errs.push(`Jahrgang ${j}: ${l.id} nicht im zugeklappten Abschnitt „Darüber hinaus“ (${JSON.stringify(w)})`);
    }
    if (j === 7) {
      const last = DK.levels.filter((x) => x.no > bis).at(-1);
      if (!last) errs.push("Jahrgang 7: keine Stufe von „Dreiklänge“ unter „Darüber hinaus“");
      else {
        await openLevel(pg, last.id, "ueberlauf.mjs"); await chk(`Jahrgang 7: ${last.id} Startkarte (aus „Darüber hinaus“)`);
        await pg.click('.tab[data-view="home"]'); await pg.waitForTimeout(150);
      }
    }
    if (await pg.locator('#levelList [data-sec="hinaus"]:not([open]) > summary').count()) {
      await pg.click('#levelList [data-sec="hinaus"] > summary'); await pg.waitForTimeout(150); await chk(`Startseite Jahrgang ${j} „Darüber hinaus“ offen`);
    }
  }
  // Seite „Für Lehrkräfte“ über den Textlink der Statistik: Voreinstellung, MuG, eigene Auswahl, „groß zeigen“.
  // Die Seite darf auf diesem Gerät nichts ändern: der gespeicherte Stand ist danach derselbe
  const stand = () => pg.evaluate("JSON.stringify(Object.fromEntries(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)])))");
  await pg.click('.tab[data-view="stats"]'); await pg.waitForTimeout(300);
  // Statistik mit Jahrgang (Schritt 12): Hinweis am Ende, dazu die Kästchen aus den Runden oben
  if (!(await visible("#sKlasse"))) errs.push("Statistik: kein Hinweis zum Jahrgang");
  await chk("Statistik mit Jahrgang 9");
  const vorher = await stand();
  await pg.click('#view-stats a[href="#lehrkraft"]'); await pg.waitForTimeout(400);
  if (!(await visible("#view-lehrkraft"))) errs.push("Für Lehrkräfte: Textlink öffnet die Seite nicht");
  await chk("Für Lehrkräfte Voreinstellung");
  await pg.selectOption("#tJahrgang", "13"); await pg.check("#tMug"); await pg.waitForTimeout(100); await chk("Für Lehrkräfte Jahrgang 13 MuG");
  // je Paket die Auswahl mit der längsten Beschriftung (aus optionsFor), die nicht die Voreinstellung ist
  for (const p of PACKS) {
    const pre = dranFor(13, "mug")[p.id] || 0;
    const o = optionsFor(p).filter((x) => x.value !== pre).sort((a, b) => b.label.length - a.label.length)[0];
    await pg.selectOption(`#tDran select[data-pack="${p.id}"]`, String(o.value));
  }
  await pg.waitForTimeout(100); await chk("Für Lehrkräfte eigene Auswahl (langer Link)");
  // jede Tonarten-Auswahl (VZ_WERTE), zuletzt die größte (längster Link)
  const vzOpts = await pg.evaluate("[...document.querySelectorAll('#tVz option')].map((o) => +o.value)");
  if (vzOpts.join() !== VZ_WERTE.join()) errs.push(`Für Lehrkräfte: Tonarten-Auswahl ${vzOpts.join()} statt ${VZ_WERTE.join()}`);
  for (const vz of VZ_WERTE) {
    await pg.selectOption("#tVz", String(vz)); await pg.waitForTimeout(80);
    const link = await pg.evaluate("document.querySelector('#tLink') ? (document.querySelector('#tLink').value || document.querySelector('#tLink').textContent) : ''");
    if (link && (vz === VZ_STANDARD) === link.includes("vz=")) errs.push(`Für Lehrkräfte: Link bei bis ${vz} Vorzeichen: ${link}`);
    await chk(`Für Lehrkräfte Tonarten bis ${vz} Vorzeichen`);
  }
  await pg.click("#tBig"); await pg.waitForTimeout(250);
  if (!(await visible("#qrBig"))) errs.push("Für Lehrkräfte: „QR-Code groß zeigen“ öffnet nichts");
  await chk("QR-Code groß", "#qrBig"); await chk("QR-Code groß (Seite)");
  await pg.keyboard.press("Escape"); await pg.waitForTimeout(150);
  if (await visible("#qrBig")) errs.push("QR-Code groß: Esc schließt nicht");
  if ((await pg.evaluate("document.activeElement && document.activeElement.id")) !== "tBig") errs.push("QR-Code groß: Fokus nicht zurück auf dem Knopf");
  await pg.click("#tPreset"); await pg.waitForTimeout(100);
  await pg.click("#tBack"); await pg.waitForTimeout(300);
  if (!(await visible("#view-home"))) errs.push("Für Lehrkräfte: „Zurück zur App“ führt nicht zur Startseite");
  if ((await stand()) !== vorher) errs.push("Für Lehrkräfte: gespeicherter Stand hat sich geändert");
  // Tonarten-Auswahl in den Aufgaben (Welle 13): Stufen aus STUFEN_MIT_VZ mit dem kleinsten und dem größten vz (die
  // Voreinstellung lief oben) – Jahrgang 13 MuG (alles dran), Untertitel auf der Startseite wie level.subtitle,
  // Startkarte, zwei Aufgaben (richtig, daneben), jede in einer Tonart mit höchstens vz Vorzeichen
  const norm = (t) => String(t || "").replace(/\u00ad/g, "").replace(/\s+/g, " ").trim();
  for (const vz of VZ_PROBE.filter((v) => v !== VZ_STANDARD)) {
    const k = await pg.evaluate(SET_KLASSE, { jahrgang: 13, zweig: "mug", dran: dranFor(13, "mug"), vz });
    await pg.reload(); await pg.waitForTimeout(500);
    if (!k || k.vz !== vz) errs.push(`vz ${vz}: Einstellung nicht gesetzt (${JSON.stringify(k)})`);
    for (const l of VZ_LEVELS) {
      const sub = norm(l.subtitle({ state: { klasse: k } }));
      const shown = norm(await pg.evaluate((id) => (document.querySelector(`#levelList .level[data-id="${id}"]`) || {}).textContent, l.id));
      if (!shown.includes(sub)) errs.push(`vz ${vz} ${l.id}: Untertitel „${sub}“ nicht auf der Startseite („${shown}“)`);
      await openLevel(pg, l.id, "ueberlauf.mjs"); await chk(`vz ${vz} ${l.id} Startkarte`);
      await pg.click("#pStart"); await pg.waitForTimeout(250);
      for (let rnd = 0; rnd < 2 && !(await visible("#pResult")); rnd++) {
        const w = `vz ${vz} ${l.id} Aufgabe ${rnd + 1}`;
        if ((await visible("#pHelps")) && !(await pg.evaluate("document.querySelector('#pHelps').open"))) { await pg.click("#pHelps summary"); await pg.waitForTimeout(150); }
        const it = await pg.evaluate(async () => { const e = await import("./src/engine.js"); const q = e.currentQuestion();
          return q && q.item ? { key: q.item.key === undefined ? null : q.item.key, sig: q.item.k ? q.item.k.sig : null } : null; });
        // Kadenz (alle acht Stufen, auch 1–4 ohne Tonart im Eintrag): der Eintrag steht im Vorrat bei vz; Dreiklänge:
        // Tonart mit höchstens vz Vorzeichen
        if (KD_VZ.includes(l)) { if (!it || !KD_KEYS(l, vz).has(it.key)) errs.push(`${w}: Aufgabe ${it && it.key} nicht im Vorrat bei vz ${vz}`); }
        else if (KL_VZ.includes(l)) { if (!it || !KL_KEYS(l, vz).has(it.key)) errs.push(`${w}: Aufgabe ${it && it.key} nicht im Vorrat von „Hören 2“ bei vz ${vz}`); }
        else if (!it || it.sig === null || Math.abs(it.sig) > vz) errs.push(`${w}: Tonart mit ${it && it.sig} Vorzeichen bei vz ${vz}`);
        await chk(`${w} Frage`);
        await answer(w, rnd === 0);
        await goOn(pg);
      }
    }
    // Welle Kadenz, AP 7a: Reiter „Kadenz“ in „Lernen“ bei der größten Auswahl (die Tabellen der Lerntafeln lesen vz
    // über vzOf), je Schlüssel mit allen Vorführungen. Welche Tabellen mit welchem data-vz dastehen, rechnet Node mit
    // learnCardsHtml (wie die App) für diesen Stand nach.
    if (vz === VZ_WERTE[VZ_WERTE.length - 1]) {
      await pg.click('.tab[data-view="learn"]'); await pg.waitForTimeout(300);
      await pg.click(`#ltab-${KD.id}`); await pg.waitForTimeout(300);
      const clefs = (await visible("#lClefs")) ? [["lTreble", "treble"], ["lBass", "bass"]] : [[null, null]];
      for (const [btn, clef] of clefs) {
        if (btn) { await pg.click("#" + btn); await pg.waitForTimeout(400); }
        const w = `vz ${vz} Lernen ${KD.id}${clef ? " " + clef : ""}`;
        const soll = [...learnCardsHtml(PACKS, clef, { state: { klasse: k } }, KD.id).matchAll(/data-vz="(\d+)"/g)].map((m) => m[1]);
        const ist = await pg.evaluate(() => [...document.querySelectorAll("#view-learn [data-vz]")].map((e) => e.dataset.vz));
        if (!soll.length || soll.some((x) => x !== String(vz))) errs.push(`${w}: in Node keine Tabelle mit vz ${vz} (${soll.join(", ")})`);
        if (ist.join() !== soll.join()) errs.push(`${w}: Tabellen mit vz ${ist.join(", ") || "keine"} statt ${soll.join(", ")}`);
        await chk(w); await demos("#view-learn", w);
      }
      await pg.click('.tab[data-view="home"]'); await pg.waitForTimeout(150);
    }
  }
  await ctx.close();
  return { hits: [...all.values()], errs };
}

// „Wiederholen nach Stoff“ (Welle 15 C, AP 6; Probe-Stände oben): chk(where) prüft Überlauf und Überlappung wie überall
const STOFF_LINES = [];   // Ausgabe je Breite: was stoffStates gespielt hat
async function stoffStates(pg, chk, errs) {
  const out = [];
  const visible = (sel) => vis(pg, sel);
  const setState = async (s) => { await pg.evaluate(SET_STATE, [KEY, JSON.stringify(s)]); await pg.reload(); await pg.waitForTimeout(500); };
  const expect = (arg = {}) => pg.evaluate(STOFF_EXPECT, arg);
  const cardCheck = async (where) => {
    const diff = stoffCardDiff(await expect(), await pg.evaluate(STOFF_CARD));
    diff.forEach((d) => errs.push(`${where}: ${d}`));
    await chk(where);
  };
  // eine gemischte Runde bis zur Ergebniskarte; Aufgaben abwechselnd richtig und daneben, je Aufgabe Herkunft und
  // Eingabeart (MIXED_CHECK); gibt { id: Zahl der Aufgaben } zurück
  const playStoff = async (w) => {
    const seen = {};
    for (let k = 0; k < 14 && !(await visible("#pResult")); k++) {
      const info = await pg.evaluate(CUR);
      if (!info) break;
      seen[info.id] = (seen[info.id] || 0) + 1;
      const bad = await pg.evaluate(MIXED_CHECK);
      if (bad) errs.push(`${w} Aufgabe ${k + 1}: ${bad}`);
      await chk(`${w} Aufgabe ${k + 1} Frage`);
      await answerQuestion(pg, k % 2 === 0, (label) => chk(`${w} Aufgabe ${k + 1} ${label}`), errs);
      await goOn(pg);
    }
    if (!(await visible("#pResult"))) errs.push(`${w}: keine Ergebniskarte`);
    return seen;
  };
  const planCheck = (w, plan, seen) => {
    out.push(`${w}: ${Object.entries(seen).map(([id, n]) => `${id} ×${n}`).join(", ")}`);
    const want = plan.map((p) => `${p.id}:${p.n}`).sort().join(), got = Object.entries(seen).map(([id, n]) => `${id}:${n}`).sort().join();
    if (want !== got) errs.push(`${w}: gespielt ${got} statt Plan ${want}`);
  };

  // 1. alle Stufen offen (unlockAll im Stand), nichts gewählt; dann je Paket „alle“ → alle gewählt (seit Welle Kadenz 41)
  await setState(STOFF_ALLE());
  let e = await expect();
  if (e.levels.length !== STOFF_IDS.length || e.levels.some((l) => !l.open) || e.chosen.length) throw new Error(`ueberlauf.mjs: Stand „alle offen“ – ${e.levels.filter((l) => l.open).length} von ${e.levels.length} offen, ${e.chosen.length} gewählt`);
  await openStoffCard(pg);
  await cardCheck("Stoff Auswahlkarte alle offen, nichts gewählt");
  const alls = await pg.locator("#pStoff [data-st-all]").count();
  for (let i = 0; i < alls; i++) {
    const box = pg.locator("#pStoff [data-st-all]").nth(i);
    if (!(await box.isChecked())) { await box.click(); await pg.waitForTimeout(60); }
  }
  e = await expect();
  if (e.chosen.length !== STOFF_IDS.length) errs.push(`Stoff: nach „alle“ in jedem Paket ${e.chosen.length} statt ${STOFF_IDS.length} gewählt`);
  await cardCheck("Stoff Auswahlkarte alle offen, alle gewählt");

  // 2. Jahrgang 7: ein Teil gesperrt, die erste gesperrte Stufe gemerkt (grau, gewählt); „Vorschlag für Jahrgang 7“
  const J = stoffJahrgang();
  await setState(J.s);
  e = await expect();
  const offen = e.levels.filter((l) => l.open).map((l) => l.id);
  if (offen.join() !== J.open.join()) throw new Error(`ueberlauf.mjs: Jahrgang 7 – offen in der Seite ${offen.length}, im Skript ${J.open.length}`);
  if (e.chosen.join() !== [J.open[0], J.shut[0]].join()) throw new Error(`ueberlauf.mjs: Jahrgang 7 – gewählt ${e.chosen.join(", ")}`);
  if (!e.suggest.length) throw new Error("ueberlauf.mjs: Jahrgang 7 – kein Vorschlag (stoffSuggest leer)");
  let card = await openStoffCard(pg);
  if (!card.suggest) errs.push("Stoff Jahrgang 7: kein Knopf „Vorschlag für Jahrgang 7“");
  await cardCheck(`Stoff Auswahlkarte Jahrgang 7, ${J.shut.length} gesperrt, eine gesperrte gemerkt`);
  await pg.click("#stSuggest"); await pg.waitForTimeout(250);
  e = await expect();
  if (e.chosen.join() !== e.suggest.join()) errs.push(`Stoff Vorschlag: gewählt ${e.chosen.join(", ")} statt ${e.suggest.join(", ")}`);
  await cardCheck("Stoff Auswahlkarte nach „Vorschlag für Jahrgang 7“");

  // 3. Runde aus dem Vorschlag bis zur Ergebniskarte, „Noch eine Runde“ bis zur zweiten, dann „Auswahl ändern“
  let plan = e.plan;
  if (!plan.length) throw new Error("ueberlauf.mjs: Plan der Stoff-Runde leer");
  await pg.click("#stStart"); await pg.waitForTimeout(300);
  let seen = await playStoff("Stoff-Runde 1");
  planCheck("Stoff-Runde 1", plan, seen);
  const lines = await pg.locator("#pResult .review-item").count();
  if (lines !== plan.length) errs.push(`Stoff-Runde 1: ${lines} Zeilen statt ${plan.length}`);
  await chk("Stoff-Runde 1 Ergebnis „Stoff wiederholt“");
  const done = await pg.evaluate(async (p) => (await import("./src/views/practice.js")).stoffDone([], p), plan);
  plan = (await expect({ done })).plan;
  await pg.click("#rStoffMore"); await pg.waitForTimeout(300);
  seen = await playStoff("Stoff-Runde 2 (Noch eine Runde)");
  planCheck("Stoff-Runde 2", plan, seen);
  await chk("Stoff-Runde 2 Ergebnis");
  await pg.click("#rStoffChange"); await pg.waitForTimeout(300);
  if (!(await visible("#pStoff"))) errs.push("Stoff: „Auswahl ändern“ zeigt die Auswahlkarte nicht");
  await chk("Stoff Auswahlkarte nach „Auswahl ändern“");

  // 4. Startseite: „Dieses Paket wiederholen“ im offenen Paket, dann in allen Paketen; der Knopf startet eine Runde
  //    nur aus seinen Stufen und ändert die gemerkte Auswahl nicht
  await pg.click('.tab[data-view="home"]'); await pg.waitForTimeout(250);
  if (!(await visible("#levelList details[open] .st-pack-btn"))) errs.push("Startseite: kein „Dieses Paket wiederholen“ im offenen Paket");
  await chk("Startseite mit „Dieses Paket wiederholen“ im offenen Paket");
  await openAllPacks(pg); await chk("Startseite alle Pakete offen mit „Dieses Paket wiederholen“");
  const before = (await expect()).chosen;
  const btn = pg.locator("#levelList .st-pack-btn").first();
  const ids = (await btn.getAttribute("data-stoff-ids")).split(" "), packId = await btn.getAttribute("data-stoff-pack");
  plan = (await expect({ ids })).plan;
  await btn.click(); await pg.waitForTimeout(300);
  seen = await playStoff(`Stoff-Runde Paket ${packId}`);
  planCheck("Stoff-Runde Paket", plan, seen);
  if (Object.keys(seen).some((id) => !ids.includes(id))) errs.push(`Stoff-Runde Paket: Stufen außerhalb des Pakets (${Object.keys(seen).join(", ")})`);
  if ((await expect()).chosen.join() !== before.join()) errs.push("„Dieses Paket wiederholen“ hat die gemerkte Auswahl geändert");
  await chk("Stoff-Runde Paket Ergebnis");

  // 5. Karte „Heute“ mit vier Knöpfen (etwas fällig)
  await setState(stoffJahrgang({ due: true }).s);
  e = await expect();
  if (!e.due.length) throw new Error("ueberlauf.mjs: Stand mit fälliger Stufe – nichts fällig");
  for (const sel of ["#homeReview", "#homeContinue", "#homeLearn", "#homeStoff"]) if (!(await visible(sel))) errs.push(`Karte „Heute“ (fällig): ${sel} nicht sichtbar`);
  await chk("Startseite Karte „Heute“ mit vier Knöpfen");
  STOFF_LINES.push(`  Stoff: Auswahlkarte ${STOFF_IDS.length} Stufen (alle offen; Jahrgang 7 mit ${J.shut.length} gesperrten); ${out.join("; ")}`);
}

// Lage der Knöpfe bei 640 px Höhe (Welle 15 C, Feinplan: „Karte Heute mit 4 Knöpfen bei 320 px messen“): Karte „Heute“
// mit etwas Fälligem (oberer/unterer Rand je Knopf, erster Bildschirm bis innerHeight − Tab-Leiste) und „Dieses Paket
// wiederholen“ im offenen Paket „Noten lesen“ (oberer Rand im Dokument, in Bildschirmen; seit Sandras Entscheidung vom
// 08.12.2026 erste Zeile im aufgeklappten Paket: Abstand zum Kopf des Pakets, erstes Element in div.levels)
const STOFF_POS = () => {
  const r = (sel) => { const e = document.querySelector(sel); if (!e) return null; const b = e.getBoundingClientRect(); return { top: Math.round(b.top + scrollY), bottom: Math.round(b.bottom + scrollY), shown: b.height > 0 }; };
  return { lim: innerHeight - document.querySelector(".tabs").offsetHeight, h: innerHeight,
    btns: Object.fromEntries(["#homeReview", "#homeContinue", "#homeLearn", "#homeStoff"].map((s) => [s, r(s)])),
    pack: r('#levelList details[open] .st-pack-btn[data-stoff-pack="noten"]'),
    head: r('#levelList details[open][data-pack="noten"] > summary'),
    first: (() => { const b = document.querySelector('#levelList details[open][data-pack="noten"] > .levels > *'); return b ? b.classList.contains("st-pack-btn") : null; })() };
};
async function stoffMeasure(browser, width, scheme) {
  const ctx = await browser.newContext({ viewport: { width, height: 640 }, colorScheme: scheme, serviceWorkers: "block" });
  const pg = await ctx.newPage();
  const errs = [];
  pg.on("pageerror", (e) => errs.push(String(e)));
  await pg.goto(BASE); await pg.waitForTimeout(400);
  const M = stoffMessStand();
  await pg.evaluate(SET_STATE, [KEY, JSON.stringify(M.s)]); await pg.reload(); await pg.waitForTimeout(500);
  const e = await pg.evaluate(STOFF_EXPECT, {});
  if (!e.due.includes(M.first)) throw new Error(`ueberlauf.mjs: Messstand – ${M.first} nicht fällig`);
  await pg.evaluate(() => window.scrollTo(0, 0));
  const p = await pg.evaluate(STOFF_POS);
  const b = p.btns;
  if (Object.values(b).some((x) => !x || !x.shown)) errs.push(`Messung ${width} px: Karte „Heute“ ohne alle vier Knöpfe (${JSON.stringify(b)})`);
  if (!p.pack) errs.push(`Messung ${width} px: kein „Dieses Paket wiederholen“ im offenen Paket „Noten lesen“`);
  else if (!p.first) errs.push(`Messung ${width} px: „Dieses Paket wiederholen“ ist nicht die erste Zeile im Paket „Noten lesen“`);
  else if (!p.head || p.pack.top - p.head.bottom > 40) errs.push(`Messung ${width} px: „Dieses Paket wiederholen“ ${p.head ? p.pack.top - p.head.bottom : "?"} px unter dem Kopf (über 40 px)`);
  const fmt = (k, x) => `${k} ${x.top}–${x.bottom}`;
  await ctx.close();
  return { errs, lines: [`  Stoff ${width} × 640 (erster Bildschirm bis ${p.lim} px): Karte „Heute“ mit vier Knöpfen ${Object.entries(b).filter(([, x]) => x).map(([k, x]) => fmt(k, x)).join(", ")}; „Weiter üben“ ${b["#homeContinue"] && b["#homeContinue"].bottom <= p.lim ? "ganz" : "nicht ganz"} im ersten Bildschirm; „Dieses Paket wiederholen“ in „Noten lesen“ ${p.pack ? `oben bei ${p.pack.top} px (${(p.pack.top / p.h).toFixed(2)} Bildschirmhöhen; Kopf des Pakets unten bei ${p.head ? p.head.bottom : "?"} px, Abstand ${p.head ? p.pack.top - p.head.bottom : "?"} px)` : "fehlt"}`] };
}

// „Schwache Stellen“ mit jedem Eintrag „(gehört)“ einzeln (Welle 14, AP 6; PLAN Welle 14, Abschnitt 11; LESSONS
// 04.12.2026): je Eintrag ein Spielstand mit nur diesem Eintrag (3× daneben), Statistik in der Breite width; geprüft
// mit FIND und OVERLAP (wie oben), dazu ob der Eintrag dasteht. Die Breite des Namens und die Zahl seiner Zeilen stehen
// in der Ausgabe. Seit Welle Kadenz (AP 7a) ebenso jeder statKey von „Kadenz und Akkordsymbole“ (kadenzStatKeys, vz 7),
// seit Welle „Hören 2“ (AP 6a) jeder von „Hören 2“ (klangStatKeys, vz 7).
const SET_WEAK = async (key) => {
  const st = await import("./src/store.js");
  const s = JSON.parse(localStorage.getItem(st.KEY_V2) || "null") || st.fresh();
  s.notes = { [key]: { ok: 2, bad: 3 } };
  localStorage.setItem(st.KEY_V2, JSON.stringify(s));
};
const WEAK_ROW = () => {
  const row = document.querySelector("#sWeak .list-row"), b = row && row.querySelector("b");
  if (!b) return null;
  const lh = parseFloat(getComputedStyle(b).lineHeight) || 20;
  const rg = document.createRange(); rg.selectNodeContents(b);
  const lines = new Set([...rg.getClientRects()].map((r) => Math.round(r.top))).size;
  return { text: b.textContent, w: +b.getBoundingClientRect().width.toFixed(1), row: +row.getBoundingClientRect().width.toFixed(1),
    lines, lh, rowScroll: row.scrollWidth > row.clientWidth + 1 };
};
async function weakKeys(browser, width, scheme) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: scheme, serviceWorkers: "block" });
  const pg = await ctx.newPage();
  const errs = [], lines = [];
  pg.on("pageerror", (e) => errs.push(String(e)));
  await pg.goto(BASE); await pg.waitForTimeout(500);
  const keys = alleStatKeys();
  if (!keys.length || keys.some((k) => !k.endsWith(" (gehört)"))) errs.push(`Einträge „(gehört)“: ${keys.join("; ")}`);
  // Welle Kadenz, AP 7a: dazu jeder statKey von „Kadenz und Akkordsymbole“ bei vz 7 (kadenz-kern.alleStatKeys, z. B.
  // „Symbol zu Moll (Bass)“, „Terz von Desm“, „Kadenz in Ces-Dur“), ebenso je Eintrag ein Spielstand
  const kdKeys = kadenzStatKeys();
  if (!kdKeys.length || kdKeys.some((k) => keys.includes(k))) errs.push(`Einträge „Kadenz“: ${kdKeys.join("; ")}`);
  // Welle „Hören 2“, AP 6a: dazu jeder statKey von „Hören 2“ bei vz 7 (klang-kern.alleStatKeys, z. B. „Leitton
  // (gehört)“, „kleine Sekunde (im Zusammenklang)“), keiner wie bei „Hören“ oder der Kadenz
  const klKeys = klangStatKeys();
  if (!klKeys.length || klKeys.some((k) => keys.includes(k) || kdKeys.includes(k))) errs.push(`Einträge „Hören 2“: ${klKeys.join("; ")}`);
  for (const key of [...keys, ...kdKeys, ...klKeys]) {
    await pg.evaluate(SET_WEAK, key); await pg.reload(); await pg.waitForTimeout(250);
    await pg.click('.tab[data-view="stats"]'); await pg.waitForTimeout(250);
    const r = await pg.evaluate(WEAK_ROW);
    if (!r || r.text.replace(/\u00ad/g, "") !== key) { errs.push(`Schwache Stellen ${width} px: „${key}“ steht nicht da (${r && r.text})`); continue; }
    const hits = [...await pg.evaluate(FIND, "#sWeak"), ...(await pg.evaluate(OVERLAP)).filter((h) => /sWeak/.test(h.el + h.frame))];
    if (await pg.evaluate("document.documentElement.scrollWidth > innerWidth")) hits.push({ kind: "waagrechter Überlauf der Seite", el: "html", rechts: 0, links: 0 });
    if (r.rowScroll) hits.push({ kind: "Zeile breiter als ihr Kasten", el: "#sWeak .list-row", rechts: 0, links: 0 });
    hits.forEach((h) => errs.push(`Schwache Stellen ${width} px „${key}“: ${h.kind} ${h.el} (rechts ${h.rechts} px, links ${h.links} px)`));
    lines.push(`${key}: ${r.w} px, ${r.lines} Zeile${r.lines > 1 ? "n" : ""}${hits.length ? `, ${hits.length} Treffer` : ""}`);
  }
  await ctx.close();
  return { errs, lines: [`  Schwache Stellen ${width} px, ${keys.length} Einträge „(gehört)“, ${kdKeys.length} der Kadenz und ${klKeys.length} von „Hören 2“ einzeln (Breite des Namens, Zeilen): ${lines.join(" · ")}`] };
}

// Welle 15 E, AP 4: Vorschlag der Lehrkraft zum Wiederholen (vorschlagStates; Probe-Stände aus vorschlagProbe in
// spiel.mjs: aus fresh(), Einstellung über uebernimmKlasse, Bedeutung vorher mit den Funktionen der App nachgerechnet):
// Seite „Für Lehrkräfte“ mit allen Paketen der Karte „Vorschlag zum Wiederholen“ aufgeklappt und allen Häkchen (seit Welle Kadenz 41), dann
// der Fall „kein Code“ (Jahrgang 13, MuG, eigene Auswahl in allen Paketen, Tonarten bis 7, alle Stufen (seit Welle Kadenz 41): QR_TOO_LONG);
// der Dialog mit dem längsten klasseText und jedem Zusatz K6 (neu + „wird ersetzt“ mit der längsten Zeile „Bisher“, neu,
// „entfällt“ über einen Link ohne Vorschlag und über „Jahrgang entfernen“); die Auswahlkarte mit Vorschlag – gleich
// (alle offen, Marke „Vorschlag“ an allen (41) hinter „beste Runde“ und „↻ wieder dran“), geändert (ein Häkchen weg,
// K2), zurückgeholt (#stLk, K1, Fokus), mit gesperrten (Jahrgang 5: K1 + K3, dann ein Häkchen weg: K2 + K3, die
// längste Zeile) – jeweils gegen STOFF_EXPECT (stoffCardDiff mit Vorschlag); Startseite und Statistik mit dem längsten
// klasseText. Dazu Überlauf und Überlappung wie überall und in der Ausgabe die Höhe von #stLkInfo und #stLk (Prüfung
// AP 3, C7). NUR_VORSCHLAG=1: nur diese Zustände.
async function vorschlagStates(browser, width, scheme) {
  const P = vorschlagProbe(BASE);
  const hits = new Map(), errs = [], mass = [];
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: scheme, serviceWorkers: "block" });
  const pg = await ctx.newPage();
  pg.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
  pg.on("pageerror", (e) => errs.push(String(e)));
  const chk = async (where, rootSel) => {
    const w = `Vorschlag: ${where}`;
    await pg.waitForTimeout(60);
    const hs = [...await pg.evaluate(FIND, rootSel), ...(rootSel ? await pg.evaluate(FIND) : []), ...await pg.evaluate(OVERLAP)];
    if (await pg.evaluate("document.documentElement.scrollWidth > innerWidth")) hs.push({ el: "html", what: "Seite", frame: "Fenster", kind: "waagrechter Überlauf", links: 0, rechts: 0, text: "" });
    for (const h of hs) {
      const k = [h.el, h.frame, h.what, h.kind].join("|"), old = hits.get(k);
      if (!old) hits.set(k, { ...h, wo: [w] }); else old.wo.push(w);
    }
  };
  const appear = (sel) => pg.waitForSelector(sel, { state: "visible", timeout: 15000 }).then(() => true, () => false);
  const setState = async (st) => { await pg.goto(BASE); await pg.evaluate(SET_STATE, [KEY, JSON.stringify(st)]); await pg.reload(); await pg.waitForTimeout(500); };
  const stand = () => pg.evaluate("JSON.stringify(Object.fromEntries(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)])))");
  const text = (sel) => pg.evaluate((x) => { const e = document.querySelector(x); return e ? e.textContent.replace(/\u00ad/g, "").replace(/\s+/g, " ").trim() : null; }, sel);
  const norm = (t) => String(t || "").replace(/\u00ad/g, "").replace(/\s+/g, " ").trim();
  // Karte gegen STOFF_EXPECT (in der Seite) und zusätzlich gegen eine Rechnung in Node aus dem gespeicherten Stand
  // (stoffModel, stoffLkInfo aus dem Arbeitsbaum): Zeile #stLkInfo und Marke „Vorschlag“ je Stufe (Gegenprobe B2: ein
  // Fehler in practice.js stünde sonst in Erwartung und Karte gleich)
  const cardCheck = async (where) => {
    const e = await pg.evaluate(STOFF_EXPECT, {}), card = await pg.evaluate(STOFF_CARD);
    stoffCardDiff(e, card).forEach((d) => errs.push(`Vorschlag ${width} px, ${where}: ${d}`));
    const roh = await pg.evaluate((k) => localStorage.getItem(k), KEY);
    const m = stoffModel(Object.assign(fresh(), JSON.parse(roh || "{}")), PACKS, today(), { available: true });
    if (norm(card.lkInfo) !== norm(m.lk ? stoffLkInfo(m.lk) : "")) errs.push(`Vorschlag ${width} px, ${where}: Zeile „${norm(card.lkInfo)}“, in Node „${m.lk ? stoffLkInfo(m.lk) : ""}“`);
    const mark = Object.fromEntries(m.groups.flatMap((g) => g.levels).map((l) => [l.id, l.marks.some((x) => x.k === "lk")]));
    for (const l of card.levels) if (l.lk !== mark[l.id]) errs.push(`Vorschlag ${width} px, ${where}: ${l.id} Marke „Vorschlag“ ${l.lk ? "da" : "fehlt"}, in Node ${mark[l.id] ? "da" : "keine"}`);
    await chk(where);
    return { e, card };
  };

  // 1. Seite „Für Lehrkräfte“: alle Pakete der Karte auf, alle Häkchen (seit Welle Kadenz 41); dann „kein Code“. Nichts im Speicher ändert sich.
  await pg.goto(BASE); await pg.waitForTimeout(400);
  await pg.goto(BASE + "#lehrkraft"); await appear("#tStoff");
  const vorher = await stand();
  const packs = await pg.locator("#tStoff .st-details").count();
  for (let i = 0; i < packs; i++) {
    if (!(await pg.locator("#tStoff .st-details").nth(i).evaluate((d) => d.open))) { await pg.locator("#tStoff .st-details > summary").nth(i).click(); await pg.waitForTimeout(40); }
  }
  for (let i = 0; i < await pg.locator("#tStoff [data-lk-all]").count(); i++) {
    const b = pg.locator("#tStoff [data-lk-all]").nth(i);
    if (!(await b.isChecked())) { await b.click(); await pg.waitForTimeout(40); }
  }
  const ticks = await pg.evaluate("[...document.querySelectorAll('#tStoff [data-lk-id]')].filter((c) => c.checked).map((c) => c.dataset.lkId)");
  if (ticks.join() !== STOFF_IDS.join()) errs.push(`Lehrkraft ${width} px: ${ticks.length} Häkchen statt ${STOFF_IDS.length}`);
  const link1 = await text("#tLink"), k1 = parseLink(link1.slice(link1.indexOf("#")), PACKS);
  if (!k1 || (k1.stoff || []).join() !== STOFF_IDS.join()) errs.push(`Lehrkraft ${width} px: Link ohne alle ${STOFF_IDS.length} Stufen (${link1})`);
  if ((await text("#tStoffZahl")) !== P.lehrkraft.alle) errs.push(`Lehrkraft ${width} px: „${await text("#tStoffZahl")}“ statt „${P.lehrkraft.alle}“`);
  if (k1 && (await text("#tWhat")) !== norm(klasseText(k1))) errs.push(`Lehrkraft ${width} px: #tWhat „${await text("#tWhat")}“`);
  await chk("Lehrkraft-Seite, alle Pakete auf, alle Häkchen (seit Welle Kadenz 41)");
  await pg.selectOption("#tJahrgang", "13"); await pg.check("#tMug"); await pg.waitForTimeout(80);
  const ed = eigenDran(13, "mug");
  for (const p of PACKS) await pg.selectOption(`#tDran select[data-pack="${p.id}"]`, String(ed[p.id]));
  await pg.selectOption("#tVz", String(VZ_WERTE.at(-1))); await pg.waitForTimeout(100);
  const link2 = await text("#tLink"), k2 = parseLink(link2.slice(link2.indexOf("#")), PACKS);
  if (!k2 || norm(klasseText(k2)) !== norm(P.lehrkraft.langText)) errs.push(`Lehrkraft ${width} px „kein Code“: Einstellung „${k2 && klasseText(k2)}“ statt „${P.lehrkraft.langText}“`);
  if (!(await text("#tQr")).includes(P.lehrkraft.qrTooLong)) errs.push(`Lehrkraft ${width} px „kein Code“: Hinweis QR_TOO_LONG fehlt`);
  if ((await pg.locator("#tQr svg").count()) !== 0) errs.push(`Lehrkraft ${width} px „kein Code“: trotzdem ein QR-Code`);
  await chk(`Lehrkraft-Seite, kein Code (längster Link, alle ${STOFF_IDS.length})`);
  if ((await stand()) !== vorher) errs.push(`Lehrkraft ${width} px: gespeicherter Stand hat sich geändert`);
  mass.push(`Lehrkraft-Link ${link2.length} Zeichen (kein Code)`);

  // 2. Dialog mit jedem Zusatz K6; „Nicht übernehmen“ (Escape) lässt den Stand, wie er war
  for (const d of P.dialoge) {
    await setState(d.s);
    const before = await stand();
    await pg.evaluate((h) => { location.hash = h; }, d.hash);
    if (!(await appear("#klasseDialog"))) { errs.push(`Vorschlag ${width} px, Dialog ${d.name}: kein Dialog`); continue; }
    klasseDialogDiff(d, await pg.evaluate(KLASSE_DIALOG)).forEach((x) => errs.push(`Vorschlag ${width} px, Dialog ${d.name}: ${x}`));
    await chk(`Dialog ${d.name}`, "#klasseDialog");
    const h = await pg.evaluate(() => { const r = document.querySelector("#klasseDialog").getBoundingClientRect(), y = document.querySelector("#klasseYes").getBoundingClientRect();
      return { h: Math.round(r.height), ja: Math.round(y.bottom), vh: innerHeight }; });
    mass.push(`Dialog „${d.name}“ ${h.h} px hoch (Knopf unten bei ${h.ja} von ${h.vh})`);
    await pg.keyboard.press("Escape"); await pg.waitForTimeout(200);
    if ((await stand()) !== before) errs.push(`Vorschlag ${width} px, Dialog ${d.name}: Escape hat den Stand geändert`);
  }

  // 3. Auswahlkarte mit Vorschlag
  await setState(P.karten.gleich);
  let c = (await openStoffCard(pg), await cardCheck(`Karte gleich (K1), alle offen, Marke an allen ${STOFF_IDS.length}`));
  if (!c.e.lk || !c.e.lk.gleich || c.card.levels.filter((l) => l.lk).length !== STOFF_IDS.length) errs.push(`Vorschlag ${width} px: Karte „gleich“ – ${c.card.levels.filter((l) => l.lk).length} Marken`);
  const weg = STOFF_IDS[1];
  await pg.click(`#pStoff [data-st-id="${weg}"]`); await pg.waitForTimeout(200);
  c = await cardCheck("Karte geändert (K2)");
  if (!c.e.lk || c.e.lk.gleich || c.e.chosen.includes(weg)) errs.push(`Vorschlag ${width} px: nach dem Häkchen nicht K2`);
  await pg.click("#stLk"); await pg.waitForTimeout(250);
  c = await cardCheck("Karte zurückgeholt (K1)");
  if (!c.e.lk || !c.e.lk.gleich) errs.push(`Vorschlag ${width} px: #stLk holt den Vorschlag nicht zurück`);
  if ((await pg.evaluate("document.activeElement && document.activeElement.id")) !== "stLk") errs.push(`Vorschlag ${width} px: Fokus nach #stLk nicht auf dem Knopf`);
  await setState(P.karten.teil);
  await openStoffCard(pg);
  c = await cardCheck("Karte teil (alle offen, jede zweite Stufe vorgeschlagen)");
  if (c.card.levels.filter((l) => l.lk).length !== P.karten.teil.klasse.stoff.length) errs.push(`Vorschlag ${width} px: Karte „teil“ – ${c.card.levels.filter((l) => l.lk).length} Marken statt ${P.karten.teil.klasse.stoff.length}`);
  await setState(P.karten.gesperrt);
  await openStoffCard(pg);
  c = await cardCheck(`Karte mit ${P.karten.zu} gesperrten (K1 + K3)`);
  if (!c.e.lk || c.e.lk.zu !== P.karten.zu) errs.push(`Vorschlag ${width} px: K3 zählt ${c.e.lk && c.e.lk.zu} statt ${P.karten.zu}`);
  await pg.click(`#pStoff [data-st-id="${P.karten.offen[0]}"]`); await pg.waitForTimeout(200);
  c = await cardCheck("Karte geändert mit gesperrten (K2 + K3, längste Zeile)");
  if (!c.e.lk || c.e.lk.gleich || !c.e.lk.zu) errs.push(`Vorschlag ${width} px: nicht K2 + K3`);
  const hk = await pg.evaluate(() => ["#stLkInfo", "#stLk"].map((x) => Math.round(document.querySelector(x).getBoundingClientRect().height)));
  mass.push(`Karte K2 + K3: #stLkInfo ${hk[0]} px, #stLk ${hk[1]} px hoch`);

  // 4. Startseite und Statistik mit dem längsten klasseText
  await setState(P.startseite.s);
  await pg.click('.tab[data-view="home"]'); await pg.waitForTimeout(250);
  if ((await text("#levelList .klasse-hint")) !== norm(P.startseite.hint)) errs.push(`Vorschlag ${width} px, Startseite: „${await text("#levelList .klasse-hint")}“ statt „${norm(P.startseite.hint)}“`);
  await chk("Startseite mit dem längsten klasseText");
  await pg.click('.tab[data-view="stats"]'); await pg.waitForTimeout(300);
  if ((await text("#sKlasse")) !== norm(P.startseite.note)) errs.push(`Vorschlag ${width} px, Statistik: „${await text("#sKlasse")}“ statt „${norm(P.startseite.note)}“`);
  await chk("Statistik mit dem längsten klasseText");
  await ctx.close();
  return { hits: [...hits.values()], errs, lines: [`  Vorschlag ${width} px: 2 Zustände Lehrkraft-Seite, ${P.dialoge.length} Dialoge, 6 Karten, Startseite, Statistik; ${mass.join("; ")}`] };
}

// Karte „Fortschritt sichern“ (Welle 15 D, AP 3; Beschreibung oben): je userAgent ein eigener Kontext mit dem Gerätestand
// aus sicherungProbe. Ergebnis { hits, errs, lines } – hits in derselben Form wie in run (mit wo).
async function sicherungStates(browser, width, scheme) {
  const P = sicherungProbe();
  const hits = new Map(), errs = [], lines = [];
  for (const iphone of [false, true]) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: scheme, serviceWorkers: "block",
      acceptDownloads: true, ...(iphone ? { userAgent: IPHONE_UA } : {}) });
    const pg = await ctx.newPage();
    pg.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
    pg.on("pageerror", (e) => errs.push(String(e)));
    await pg.goto(BASE); await pg.waitForTimeout(400);
    await pg.evaluate(SET_STATE, [KEY, JSON.stringify(P.geraet)]); await pg.reload(); await pg.waitForTimeout(500);
    await pg.click('.tab[data-view="sichern"]'); await pg.waitForTimeout(400);
    const ua = iphone ? "iPhone" : "ohne Tipp";
    const tip = iphone ? P.expect.tipp : "";
    const chk = async (where, want, rootSel) => {
      const w = `Sicherung ${ua}: ${where}`;
      sicherungDiff({ tip, ...want }, await pg.evaluate(SICHERUNG_VIEW)).forEach((x) => errs.push(`${w}: ${x}`));
      await pg.waitForTimeout(60);
      const hs = [...await pg.evaluate(FIND, rootSel), ...(rootSel ? await pg.evaluate(FIND) : []), ...await pg.evaluate(OVERLAP)];
      if (await pg.evaluate("document.documentElement.scrollWidth > innerWidth")) hs.push({ el: "html", what: "Seite", frame: "Fenster", kind: "waagrechter Überlauf", links: 0, rechts: 0, text: "" });
      for (const h of hs) {
        const k = [h.el, h.frame, h.what, h.kind].join("|"), old = hits.get(k);
        if (!old) hits.set(k, { ...h, wo: [w] }); else old.wo.push(w);
      }
    };
    const pick = async (text) => { await sicherungWaehlen(pg, text); await pg.waitForTimeout(300); };
    await pg.locator("#sBackup").scrollIntoViewIfNeeded();
    await chk("Sichern", { msg: "", dialog: false });
    const name = await sicherungSpeichern(pg).catch((e) => { errs.push(`Sicherung ${ua}: kein Download (${e.message.split("\n")[0]})`); return null; });
    await pg.waitForTimeout(200);
    if (name && name !== P.expect.name) errs.push(`Sicherung ${ua}: Download „${name}“ statt „${P.expect.name}“`);
    await chk("Meldung „Sicherung erstellt“", { msg: P.expect.erstellt, dialog: false });
    await pick(P.files.fremd); await chk("Meldung „keine Sicherung“", { msg: P.expect.keine, dialog: false });
    await pick(P.files.neuer); await chk("Meldung „neuere Version“ (MSG_NEUER)", { msg: P.expect.neuer, dialog: false });
    await pick(P.files.datei);
    await chk("Dialog „Sicherung laden?“ (große Zahlen)", { msg: "", dialog: true, datei: P.expect.datei, geraet: P.expect.geraet }, "#sicherungDialog");
    // Zeilen je Dialogzeile (Umbruch zwischen Zahl und Wort verhindert das geschützte Leerzeichen)
    // und ob eine Zahl und ihr Wort („222 Sterne“) in verschiedenen Zeilen stehen (Lage der letzten Ziffer gegen den
    // ersten Buchstaben des Worts)
    const rows = await pg.evaluate(() => ["#sicherungDatei", "#sicherungGeraet"].map((sel) => {
      const el = document.querySelector(sel), node = el.firstChild;
      const rg = document.createRange(); rg.selectNodeContents(el);
      const n = new Set([...rg.getClientRects()].map((r) => Math.round(r.top))).size;
      const top = (i) => { const r = document.createRange(); r.setStart(node, i); r.setEnd(node, i + 1); return Math.round(r.getBoundingClientRect().top); };
      const split = [...node.data.matchAll(/(\d+)\s(\S+)/g)].filter((m) => top(m.index + m[1].length - 1) !== top(m.index + m[1].length + 1)).map((m) => m[0]);
      return { n, split };
    }));
    rows.forEach((r, i) => { if (r.split.length) errs.push(`Sicherung ${ua}: Dialogzeile ${i + 1} bricht zwischen Zahl und Wort um (${r.split.join("; ")})`); });
    const dw = await pg.evaluate(() => Math.round(document.querySelector("#sicherungDialog").getBoundingClientRect().width));
    await pg.click("#sicherungYes"); await pg.waitForTimeout(400);
    await chk("Meldung „Sicherung geladen“", { msg: P.expect.geladen, dialog: false });
    const got = await pg.evaluate((k) => JSON.parse(localStorage.getItem(k)).answered, KEY);
    if (got !== P.expect.aufgaben) errs.push(`Sicherung ${ua}: nach „Laden“ ${got} Aufgaben im Speicher statt ${P.expect.aufgaben}`);
    const tipH = iphone ? await pg.evaluate(() => Math.round(document.querySelector("#sHomeTip").getBoundingClientRect().height)) : 0;
    lines.push(`  Sicherung ${width} px ${ua}: 6 Zustände, Dialog ${dw} px breit, Zeilen „${P.expect.datei}“ ${rows[0].n}, „${P.expect.geraet}“ ${rows[1].n}${iphone ? `; Tipp ${tipH} px hoch` : ""}`);
    await ctx.close();
  }
  return { hits: [...hits.values()], errs, lines };
}

async function liederStates(browser, width, scheme) {
  const P = LIED_PROBE, hits = new Map(), errs = [], lines = [];
  const hoeren = packById("hoeren");
  for (const [name, stand] of [["leer", P.leer], ["voll", P.voll]]) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: scheme, serviceWorkers: "block" });
    await hoerprobe(ctx);
    const pg = await ctx.newPage();
    pg.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
    pg.on("pageerror", (e) => errs.push(String(e)));
    await pg.goto(BASE); await pg.waitForTimeout(400);
    await pg.evaluate(SET_STATE, [KEY, JSON.stringify(stand)]); await pg.reload(); await pg.waitForTimeout(500);
    const voll = name === "voll";
    const chk = async (where, want, titel) => {
      const w = `Liedanfänge ${name}: ${where}`;
      liederDiff({ ...want, voll }, await pg.evaluate(LIEDER_VIEW), P.expect, titel).forEach((x) => errs.push(`${w}: ${x}`));
      await pg.waitForTimeout(60);
      const hs = [...await pg.evaluate(FIND), ...await pg.evaluate(OVERLAP)];
      if (await pg.evaluate("document.documentElement.scrollWidth > innerWidth")) hs.push({ el: "html", what: "Seite", frame: "Fenster", kind: "waagrechter Überlauf", links: 0, rechts: 0, text: "" });
      for (const h of hs) {
        const k = [h.el, h.frame, h.what, h.kind].join("|"), old = hits.get(k);
        if (!old) hits.set(k, { ...h, wo: [w] }); else old.wo.push(w);
      }
    };
    // Lerntafel im Reiter „Hören“, <details> „Über die Quinte hinaus“ offen (nur bei „zu“ klicken)
    await pg.click('.tab[data-view="learn"]'); await pg.waitForTimeout(300);
    await pg.click(`#ltab-${hoeren.id}`); await pg.waitForTimeout(400);
    if (!(await pg.evaluate("document.querySelector('#view-learn details.lied-weiter')?.open"))) {
      await pg.click("#view-learn details.lied-weiter > summary"); await pg.waitForTimeout(150);
    }
    await chk("Tafel, beide Gruppen offen", { ort: "tafel" }, P.tafelTitel);
    if (voll) {
      // letzter Platz aus PLAETZE (Gruppe „Über die Quinte hinaus“), voll: „Eigenes Beispiel“ klappt kein Feld auf, die
      // Meldezeile sagt gleich „voll“ (Korrektur-AP, K4)
      const platz = pg.locator(`#view-learn [data-lied-platz="${PLAETZE[PLAETZE.length - 1].id}"]`);
      await platz.locator("[data-lied-auf]").click(); await pg.waitForTimeout(150);
      if (await platz.locator("[data-lied-feld]").isVisible()) errs.push("Liedanfänge voll: „Eigenes Beispiel“ klappt am vollen Platz das Feld auf");
      let msg = await platz.locator("[data-lied-msg]").textContent();
      if (msg !== P.expect.voll) errs.push(`Liedanfänge voll: Meldung nach „Eigenes Beispiel“ „${msg}“ statt „${P.expect.voll}“`);
      await chk("Tafel, voller Platz mit Meldung „voll“ ohne Feld", { ort: "tafel" }, P.tafelTitel);
      // eins entfernen (der erste Text), Feld aufklappen, ein neuer Text passt; ein vierter (Enter) → Meldung „voll“
      await platz.locator('[data-lied-weg="0"]').click(); await pg.waitForTimeout(150);
      await platz.locator("[data-lied-auf]").click(); await pg.waitForTimeout(150);
      await platz.locator("[data-lied-feld]").fill(P.expect.neuText);
      await platz.locator("[data-lied-dazu]").click(); await pg.waitForTimeout(150);
      msg = await platz.locator("[data-lied-msg]").textContent();
      if (msg !== P.expect.nachEntfernen) errs.push(`Liedanfänge voll: Meldung „${msg}“ statt „${P.expect.nachEntfernen}“`);
      await platz.locator("[data-lied-feld]").fill("Ein viertes Beispiel");
      await platz.locator("[data-lied-feld]").press("Enter"); await pg.waitForTimeout(150);
      msg = await platz.locator("[data-lied-msg]").textContent();
      if (msg !== P.expect.voll) errs.push(`Liedanfänge voll: Meldung „${msg}“ statt „${P.expect.voll}“`);
      await chk("Tafel, Feld aufgeklappt mit Meldung „voll“", { ort: "tafel" }, P.tafelTitel);
    }
    // Hilfen der Stufen aus LIED_STUFEN: Runde starten, Hilfen aufklappen (nur bei „zu“)
    for (const lid of P.stufen) {
      await openLevel(pg, lid, "ueberlauf.mjs");
      await pg.click("#pStart"); await pg.waitForTimeout(300);
      if (!(await vis(pg, "#pHelps"))) { errs.push(`Liedanfänge ${name}: ${lid} ohne Hilfen`); continue; }
      if (!(await pg.evaluate("document.querySelector('#pHelps').open"))) { await pg.click("#pHelps summary"); await pg.waitForTimeout(150); }
      await chk(`Hilfen ${lid}`, { ort: "block", stufe: lid }, P.blockTitel);
    }
    await ctx.close();
  }
  lines.push(`  Liedanfänge ${width} px: längster Titel Tafel „${P.tafelLaengste.join("“, „")}“ (${P.tafelTitel.length} Zeichen), Block „${P.blockTitel}“ (${P.blockTitel.length}); Stufen ${P.stufen.join(", ")}`);
  return { hits: [...hits.values()], errs, lines };
}

const browser = await launch(playwright);
let bad = 0;
const fails = await selftest(browser);
console.log(`Selbsttest Überlappung: ${fails.length ? "FEHLER" : "in Ordnung"} (findet min-width: 0 und ein verschobenes Wort, meldet Marke, aria-hidden, Größe null und Dialog nicht)`);
fails.forEach((f) => console.log(`  Fehler: ${f}`));
bad += fails.length;
if (!SELFTEST_ONLY) {
  for (const width of WIDTHS) {
    const scheme = width <= 360 ? "dark" : "light";
    const NUR_EINES = NUR_STOFF || NUR_SICHERUNG || NUR_VORSCHLAG || NUR_LIEDER;
    const { hits, errs } = NUR_SICHERUNG || NUR_VORSCHLAG || NUR_LIEDER ? { hits: [], errs: [] } : await run(browser, width, scheme);
    const sc = NUR_EINES ? { errs: [], lines: [] } : await startCards(browser, width, scheme);
    errs.push(...sc.errs);
    if (!NUR_EINES) {
      const wk = await weakKeys(browser, width, scheme);
      errs.push(...wk.errs); sc.lines.push(...wk.lines);
    }
    if (!NUR_SICHERUNG && !NUR_VORSCHLAG && !NUR_LIEDER) {
      const sm = await stoffMeasure(browser, width, scheme);
      errs.push(...sm.errs); sc.lines.push(...sm.lines);
    }
    if (!NUR_STOFF && !NUR_VORSCHLAG && !NUR_LIEDER) {
      const sg = await sicherungStates(browser, width, scheme);
      hits.push(...sg.hits); errs.push(...sg.errs); sc.lines.push(...sg.lines);
    }
    if (!NUR_STOFF && !NUR_SICHERUNG && !NUR_LIEDER) {
      const vs = await vorschlagStates(browser, width, scheme);
      hits.push(...vs.hits); errs.push(...vs.errs); sc.lines.push(...vs.lines);
    }
    if (!NUR_STOFF && !NUR_SICHERUNG && !NUR_VORSCHLAG) {
      const ls = await liederStates(browser, width, scheme);
      hits.push(...ls.hits); errs.push(...ls.errs); sc.lines.push(...ls.lines);
    }
    bad += hits.length + errs.length;
    const over = hits.filter((h) => h.kind === "Überlappung").length;
    console.log(`${width} px (${scheme === "dark" ? "dunkel" : "hell"}): ${hits.length} Treffer (davon ${over} Überlappung), ${errs.length} Konsolenfehler`);
    sc.lines.push(...STOFF_LINES.splice(0));
    sc.lines.forEach((l) => console.log(l));
    errs.slice(0, 10).forEach((e) => console.log(`  Fehler: ${e}`));
    hits.sort((a, b) => Math.max(b.rechts, b.links) - Math.max(a.rechts, a.links)).forEach((h) => {
      console.log(`  - [${h.kind}] ${h.what}: ${h.kind === "Überlappung" ? `${h.rechts} px breit` : `rechts ${h.rechts} px, links ${h.links} px`}\n      ${h.el}\n      Rahmen: ${h.frame}\n      „${h.text}“ (${h.wo.length}×, z. B. ${h.wo.slice(0, 3).join("; ")})`);
    });
  }
}
await browser.close();
if (!SELFTEST_ONLY) console.log(hoerprobeText());
process.exit(bad ? 1 : 0);
