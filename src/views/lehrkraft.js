// Seite „Für Lehrkräfte“ (Welle 11, Schritt 12): Link und QR-Code für die Klasse. Erreichbar über die Adresse
// …/#lehrkraft und den Textlink am Ende der Statistik, kein Reiter in der unteren Leiste. Anrede „Sie“.
// Die Seite setzt NICHTS auf diesem Gerät: Sie liest und schreibt keinen Spielstand (kein ctx.state, kein
// ctx.save, kein localStorage), sie erzeugt nur Link und Code. Gesetzt wird der Jahrgang erst auf dem Gerät des
// Kindes nach dessen Bestätigung (app.js). Der QR-Code entsteht im Gerät (src/qr.js), ohne Netz.
// Seit Welle 15 F (AP 2) dazu die Karte „In mebis als Lernpaket“: der Knopf baut das Lernpaket (src/mebis-paket.js) mit
// der Einstellung der Seite und speichert es als Datei (Teilen-Blatt oder Download) – auch das setzt nichts am Spielstand.
// Seit Welle 15 E (AP 2) dazu die Karte „Vorschlag zum Wiederholen“ (#tStoff): Häkchen an Stufen ohne Hilfen, die als
// Angabe stoff=… in Link, QR-Code und Lernpaket kommen (klasse.buildLink). Auch das liest und schreibt keinen Spielstand;
// die Regel „ohne Hilfen“ kommt aus klasse.stoffWaehlbar (kein Import aus practice.js oder repeat.js – ueberlauf.mjs bindet
// dieses Modul in Node ein).
import { JAHRGAENGE, dranFor, buildLink, klasseText, VZ_WERTE, VZ_STANDARD, stoffWaehlbar } from "../klasse.js";
import { qrSvg } from "../qr.js";
import { baueMebisPaket } from "../mebis-paket.js";
import { isMobile } from "../sicherung.js";

const $ = (s) => document.querySelector(s);
let ctx = null;

/* ---------- Reine Teile (ohne DOM, getestet in test/views/lehrkraft.test.js) ---------- */

// Auswahl „bis Stufe …“ eines Pakets: 0 = „noch nichts“, sonst Nummer und Titel der Stufe
export function optionsFor(pack) {
  return [{ value: 0, label: "noch nichts" }, ...pack.levels.map((l, i) => {
    const no = l.no ?? i + 1;
    return { value: no, label: `bis Stufe ${no} · ${l.title}` };
  })];
}

// Auswahl „Tonarten bei Stufendreiklängen und Dominantseptakkord“ (Welle 13, #tVz): „bis 2 Vorzeichen“ … „bis 7
// Vorzeichen“, Voreinstellung 4 (VZ_STANDARD)
export const vzOptions = () => VZ_WERTE.map((n) => ({ value: n, label: `bis ${n} Vorzeichen` }));
// Tonarten-Auswahl des Formulars (form.vz fehlt = 4)
const vzOfForm = (form) => form.vz ?? VZ_STANDARD;

// Vorschlag zum Wiederholen des Formulars (Welle 15 E): Liste von Stufen-IDs, form.stoff fehlt = kein Vorschlag
const stoffOfForm = (form) => (form && Array.isArray(form.stoff) ? form.stoff : []);

// Formular → Einstellung für buildLink: { jahrgang, zweig, dran }, dazu vz, wenn es nicht 4 ist, und stoff, wenn ein
// Vorschlag angehakt ist (kanonische Form wie klasse.parseLink)
const klasseOf = (form) => {
  const vz = vzOfForm(form), stoff = stoffOfForm(form);
  return { jahrgang: form.jahrgang, zweig: form.mug ? "mug" : null, dran: { ...form.dran }, ...(vz !== VZ_STANDARD ? { vz } : {}),
    ...(stoff.length ? { stoff: [...stoff] } : {}) };
};

// Link für die Klasse (nur Abweichungen von der Voreinstellung im Link, siehe klasse.buildLink); jeder Link ist
// einer, den parseLink annimmt (Rundlauf in den Tests)
export const linkFor = (base, form, packs) => buildLink(base, klasseOf(form), packs);
// Link „Jahrgang wieder entfernen“
export const removeLinkFor = (base) => buildLink(base, null, []);

// Formular mit der Voreinstellung eines Jahrgangs (Tabelle in klasse.js); ohne Feld vz, also Tonarten bis 4 Vorzeichen
export const presetForm = (jahrgang, mug = false) => ({ jahrgang, mug: !!mug, dran: dranFor(jahrgang, mug ? "mug" : null) });
// Entspricht die Auswahl der Voreinstellung (Stufen je Paket und Tonarten bis 4 Vorzeichen)?
export function isPreset(form, packs) {
  const def = dranFor(form.jahrgang, form.mug ? "mug" : null) || {};
  return vzOfForm(form) === VZ_STANDARD && packs.every((p) => (form.dran[p.id] || 0) === (def[p.id] || 0));
}
export const presetLabel = (jahrgang) => `Voreinstellung für Jahrgang ${jahrgang}`;

// Satz unter den Paketen (Welle 14, PLAN Abschnitt 9; Wortlaut von Sandra freigegeben). Nur, wenn es das Paket „Hören“
// gibt: „diese Stufen“ meint die Zeilen der Hörpakete darüber („Hören“ und „Hören 2“; Welle Hören 2, AP 5b). Die
// Zusage „nichts anderes hängt davon ab“ halten die Tests in test/hoeren-jahrgang.test.js (keine Kante von einer Stufe
// ohne hear auf eine Hörstufe, keine fremde Stufe öffnet sich über ein Hörpaket).
export const HOEREN_PAKET_ID = "hoeren";
export const HOEREN_HINWEIS = "Hören braucht Ton – am besten mit Kopfhörern. Wer nicht hören kann, überspringt diese Stufen; nichts anderes hängt davon ab.";
export const dranNoteHtml = (packs) => ((packs || []).some((p) => p.id === HOEREN_PAKET_ID)
  ? `<p class="small muted">${HOEREN_HINWEIS}</p>` : "");

/* ---------- Vorschlag zum Wiederholen (Welle 15 E, AP 2; Texte T2–T7 Entwurf, PLAN Welle 15 E, Abschnitt 5) ---------- */

// Texte der Karte (in index.html wörtlich dieselben; test/views/lehrkraft.test.js vergleicht)
export const STOFF_TITEL = "Vorschlag zum Wiederholen";
export const STOFF_TEXT = "Haken Sie an, was Ihre Klasse wiederholen soll. Bei „Wiederholen nach Stoff“ sind diese Stufen dann angehakt. Es bleibt ein Vorschlag: Jede Schülerin und jeder Schüler kann die Auswahl ändern und Ihren Vorschlag mit einem Knopf zurückholen.";
export const STOFF_HINWEIS = "Zur Wahl stehen die Stufen ohne Hilfen. Der Vorschlag öffnet und sperrt nichts: Eine Stufe, die auf einem Gerät noch nicht offen ist, kommt dort erst in die Runde, wenn sie offen ist. Einen Vorschlag nehmen Sie zurück, indem Sie einen neuen Link ohne Vorschlag weitergeben.";
export const STOFF_LEEREN = "Vorschlag leeren";
// Zeile #tStoffZahl (T5)
export const stoffZahlText = (n) => (n === 0 ? "Kein Vorschlag" : n === 1 ? "1 Stufe im Vorschlag" : `${n} Stufen im Vorschlag`);
// Kopf eines Pakets (T7): „n gewählt“ (wie auf der Karte der Schülerin)
export const stoffGewaehlt = (n) => `${n} gewählt`;
// Häkchen einer Stufe (T7): „Stufe n · Titel“ (wie optionsFor, ohne „bis“; geschütztes Leerzeichen wie auf der Karte der
// Schülerin)
export const stoffStufeLabel = (w, level) => `Stufe\u00a0${w.no} · ${level.title}`;

// Pakete mit Stufen ohne Hilfen, je Stufe angehakt oder nicht (rein): [{ id, title, count, all, some, open, levels:
// [{ id, no, label, checked }] }]. Pakete ohne Stufe ohne Hilfen fehlen. Nichts ist gesperrt, es gibt keine Marken.
export function stoffGruppen(packs, chosen) {
  const set = new Set(chosen || []);
  return (packs || []).map((p) => {
    const levels = stoffWaehlbar(p).map((w) => {
      const level = p.levels.find((l) => l.id === w.id);
      return { id: w.id, no: w.no, label: stoffStufeLabel(w, level), checked: set.has(w.id) };
    });
    const count = levels.filter((l) => l.checked).length;
    const all = levels.length > 0 && count === levels.length;
    return { id: p.id, title: p.title, count, all, some: count > 0 && !all, open: count > 0, levels };
  }).filter((g) => g.levels.length);
}

// Neue Auswahl nach einem Häkchen (rein): { id, on } eine Stufe (an nur, wenn sie eine Stufe ohne Hilfen ist), { pack, on }
// „alle“ eines Pakets (an: alle Stufen ohne Hilfen des Pakets, aus: alle Stufen des Pakets heraus). Ergebnis in der
// Reihenfolge der Pakete und Stufen. Die Regel „ohne Hilfen“ prüfen die beiden Wege „an“ (je eine Stelle).
export function stoffFormToggle(packs, chosen, { id = null, pack = null, on = false } = {}) {
  const set = new Set(chosen || []);
  if (pack) {
    const p = (packs || []).find((x) => x.id === pack);
    for (const w of p ? stoffWaehlbar(p) : []) { if (on) set.add(w.id); else set.delete(w.id); }
  } else if (id) {
    if (!on) set.delete(id);
    else if ((packs || []).some((p) => stoffWaehlbar(p).some((w) => w.id === id))) set.add(id);
  }
  return (packs || []).flatMap((p) => p.levels.filter((l) => set.has(l.id)).map((l) => l.id));
}

// Karte #tStoff als HTML (rein): je Paket ein aufklappbarer Block im Aussehen der Auswahlkarte der Schülerin (dieselben
// Klassen st-pack, st-all, st-details, st-sum, st-levels, st-level aus css/style.css, eigene Datenattribute data-lk-…);
// „alle“ liegt außerhalb von <summary>. Aufgeklappt ist ein Paket, in dem etwas angehakt ist.
export function stoffFormHtml(packs, chosen) {
  const level = (l) => `<label class="st-level">
          <input type="checkbox" data-lk-id="${esc(l.id)}"${l.checked ? " checked" : ""}>
          <span class="st-text"><span class="st-name">${esc(l.label)}</span></span>
        </label>`;
  const group = (g) => `<div class="st-pack" data-lk-pack="${esc(g.id)}">
      <label class="st-all"><input type="checkbox" data-lk-all="${esc(g.id)}" aria-label="${esc(`${g.title}: alle`)}"${g.all ? " checked" : ""}>alle</label>
      <details class="st-details"${g.open ? " open" : ""}>
        <summary class="st-sum"><span class="st-pack-title">${esc(g.title)}</span><span class="small muted st-count" data-lk-count="${esc(g.id)}">${stoffGewaehlt(g.count)}</span></summary>
        <div class="st-levels">
        ${g.levels.map(level).join("")}
        </div>
      </details>
    </div>`;
  return `<div class="st-packs">
    ${stoffGruppen(packs, chosen).map(group).join("")}
    </div>`;
}

// Karte nach einem Häkchen nachführen, ohne sie neu aufzubauen (Fokus und aufgeklappte Pakete bleiben); box ist #tStoff
export function stoffFormApply(box, packs, chosen) {
  for (const g of stoffGruppen(packs, chosen)) {
    const all = box.querySelector(`[data-lk-all="${g.id}"]`);
    if (all) { all.checked = g.all; all.indeterminate = g.some; }
    const count = box.querySelector(`[data-lk-count="${g.id}"]`);
    if (count) count.textContent = stoffGewaehlt(g.count);
    for (const l of g.levels) {
      const c = box.querySelector(`[data-lk-id="${l.id}"]`);
      if (c) c.checked = l.checked;
    }
  }
}

// Sprechende Beschriftung des Codes für Screenreader: „QR-Code für Jahrgang 6“ (mit Zweig und „eigene Auswahl“
// wie in der Bestätigung auf dem Gerät des Kindes)
export const qrLabel = (form) => `QR-Code für ${klasseText(klasseOf(form))}`;
export const REMOVE_LABEL = "QR-Code zum Entfernen des Jahrgangs";

// Modulgröße: Code für die Klasse 8 px je Modul (Tafel, Beamer), Code zum Entfernen 6 px (kleiner). Beide mit
// Ruhezone von 4 Modulen (Vorgabe von qrSvg); auf schmalen Bildschirmen verkleinert CSS die Anzeige.
export const QR_SCALE = 8;
export const QR_SCALE_SMALL = 6;
export const QR_TOO_LONG = "Der Link ist zu lang für einen QR-Code. Bitte geben Sie den Link als Text weiter.";
// SVG des Codes oder ein Hinweis, wenn der Text nicht in einen Code passt (qrSvg → null)
export function qrHtml(link, label, scale = QR_SCALE) {
  return qrSvg(link, { scale, label }) || `<p class="small muted">${QR_TOO_LONG}</p>`;
}

// Basis des Links: Adresse der App ohne Angabe nach „#“ und ohne Suchteil
export const baseOf = (loc) => loc.origin + loc.pathname;

/* ---------- mebis-Lernpaket (Welle 15 F, AP 2; Texte von Sandra freigegeben 09.12.2026, PLAN Welle 15 F, „Texte“) ---------- */

// Texte der Karte „In mebis als Lernpaket“ (in index.html wörtlich dieselben; test/views/lehrkraft.test.js vergleicht)
export const MEBIS_TITEL = "In mebis als Lernpaket";
export const MEBIS_TEXT = "Sie können Notenheld als Lernpaket (SCORM) in Ihren mebis-Kurs legen. Dann speichert mebis den Fortschritt im Kurs – mit dem Konto der Schülerin oder des Schülers, auch auf einem anderen Gerät. Das Paket enthält die Einstellung oben.";
export const MEBIS_KNOPF = "Als mebis-Lernpaket herunterladen";
export const MEBIS_SO = "So geht es: Kurs → Bearbeiten einschalten → Material oder Aktivität anlegen → Lernpaket → Datei hineinziehen. Darstellung „Aktuelles Fenster“, „Neuen Versuch erzwingen“: Nein. Notenheld gibt keine Bewertung an mebis. mebis zeigt trotzdem eine Bewertungsspalte mit 0 – bitte verbergen Sie sie in den Bewertungen. Der Stand bleibt, solange der Kurs ihn aufbewahrt (meist bis zum Schuljahresende) – zusätzlich kann jede Schülerin und jeder Schüler eine Sicherung als Datei speichern.";
export const MEBIS_ERSTELLT = (name) => `Lernpaket erstellt: ${name}`;
export const MEBIS_NICHT = "Das Lernpaket konnte nicht erstellt werden. Prüfen Sie die Internetverbindung und versuchen Sie es noch einmal.";

// Einstellung, die ins Paket kommt: dieselbe wie im Link und im QR-Code darüber (klasseOf des Formulars, als Kopie im
// Moment des Tippens). baueMebisPaket schreibt sie als data-klasse (klasseWert) und bildet daraus den Dateinamen.
export const mebisKlasse = (form) => klasseOf(form);

// ZIP-Datei speichern wie die Sicherungsdatei (sicherung.saveFile, Welle 15 D), nur mit dem Typ application/zip: auf
// Handy und Tablet (isMobile) über das Teilen-Blatt, wenn es die Datei nimmt (Abbruch bleibt still); sonst und wenn das
// Teilen mit einem anderen Fehler scheitert, als Download über Blob und <a download>, die Adresse wird verzögert wieder
// freigegeben. Gibt den Weg zurück: "teilen", "abgebrochen", "download" oder "keiner" (ohne Blob/document).
export async function saveZip(bytes, name, {
  nav = globalThis.navigator, doc = globalThis.document, BlobCtor = globalThis.Blob, FileCtor = globalThis.File,
  url = globalThis.URL, later = (f) => setTimeout(f, 1000),
} = {}) {
  const type = "application/zip";
  if (isMobile(nav) && typeof nav.share === "function" && typeof nav.canShare === "function" && typeof FileCtor === "function") {
    let files = null;
    try {
      const f = [new FileCtor([bytes], name, { type })];
      if (nav.canShare({ files: f })) files = f;
    } catch (e) { files = null; }
    if (files) {
      try {
        await nav.share({ files });
        return "teilen";
      } catch (e) {
        if (e && e.name === "AbortError") return "abgebrochen";
      }
    }
  }
  if (!doc || typeof BlobCtor !== "function" || !url) return "keiner";
  const href = url.createObjectURL(new BlobCtor([bytes], { type }));
  const a = doc.createElement("a");
  a.href = href;
  a.download = name;
  a.hidden = true;
  doc.body.appendChild(a);
  a.click();
  a.remove();
  later(() => url.revokeObjectURL(href));
  return "download";
}

// Paket bauen und speichern: { ok, msg }. Gebaut wird mit der Einstellung des Formulars (mebisKlasse); scheitert das
// Bauen (eine Datei fehlt, kein Netz und nicht im Cache) oder das Speichern, kommt die Meldung „… konnte nicht erstellt
// werden …“. Nach einem Abbruch im Teilen-Blatt bleibt es still (msg ""), wie bei der Sicherung.
export async function mebisLaden(form, packs, { bauen = baueMebisPaket, speichern = saveZip, nav, doc } = {}) {
  let paket, weg;
  try {
    paket = await bauen({ k: mebisKlasse(form), packs });
    weg = await speichern(paket.bytes, paket.name, { nav, doc });
  } catch (e) {
    return { ok: false, msg: MEBIS_NICHT };
  }
  if (weg === "teilen" || weg === "download") return { ok: true, msg: MEBIS_ERSTELLT(paket.name) };
  if (weg === "abgebrochen") return { ok: true, msg: "" };
  return { ok: false, msg: MEBIS_NICHT };
}

// Klasse der Meldung: grün nach dem Erstellen, rot, wenn es nicht geklappt hat
export const MEBIS_MSG_KLASSE = "small lk-mebis-msg";
export const mebisMsgKlasse = (ok) => `${MEBIS_MSG_KLASSE} ${ok ? "lk-mebis-ok" : "lk-mebis-nicht"}`;

// Ablauf des Knopfs (ohne document, getestet mit Ersatz-Elementen): während des Bauens ist der Knopf gesperrt
// (disabled, aria-busy) und ein zweites Tippen baut nicht noch einmal; die Meldung steht danach in msg. holeForm liefert
// das Formular im Moment des Tippens.
export function mebisKnopf({ btn, msg, holeForm, packs, laden = mebisLaden }) {
  let laeuft = false;
  return async () => {
    if (laeuft) return null;
    laeuft = true;
    btn.disabled = true;
    btn.setAttribute("aria-busy", "true");
    msg.textContent = "";
    msg.className = MEBIS_MSG_KLASSE;
    try {
      const r = await laden(holeForm(), packs);
      msg.textContent = r.msg;
      msg.className = mebisMsgKlasse(r.ok);
      return r;
    } finally {
      laeuft = false;
      btn.disabled = false;
      btn.removeAttribute("aria-busy");
    }
  };
}

/* ---------- Ansicht ---------- */

let form = null;

function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

// Neues Formular (Voreinstellung eines Jahrgangs) mit dem Vorschlag des alten (Welle 15 E, F7)
const mitStoff = (neu, alt) => (stoffOfForm(alt).length ? { ...neu, stoff: [...stoffOfForm(alt)] } : neu);

export function init(c) {
  ctx = c;
  $("#tJahrgang").innerHTML = JAHRGAENGE.map((j) => `<option value="${j}">${j}</option>`).join("");
  $("#tDran").innerHTML = ctx.packs.map((p) => `<label class="dran-row"><span class="dran-pack">${p.title}</span>
      <select data-pack="${p.id}">${optionsFor(p).map((o) => `<option value="${o.value}">${esc(o.label)}</option>`).join("")}</select></label>`).join("")
    + dranNoteHtml(ctx.packs);
  $("#tVz").innerHTML = vzOptions().map((o) => `<option value="${o.value}">${esc(o.label)}</option>`).join("");
  // Jahrgang oder Zweig gewechselt: Auswahl folgt der Voreinstellung (auch die Tonarten: zurück auf 4)
  // Der Vorschlag zum Wiederholen bleibt stehen (Welle 15 E, F7: er hängt nicht an der Tabelle des Jahrgangs)
  $("#tJahrgang").addEventListener("change", () => { form = mitStoff(presetForm(+$("#tJahrgang").value, form.mug), form); update(); });
  $("#tMug").addEventListener("change", () => { form = mitStoff(presetForm(form.jahrgang, $("#tMug").checked), form); update(); });
  $("#tDran").addEventListener("change", (e) => {
    const sel = e.target.closest("select[data-pack]");
    if (!sel) return;
    form.dran[sel.dataset.pack] = +sel.value;
    update();
  });
  $("#tVz").addEventListener("change", () => { form.vz = +$("#tVz").value; update(); });
  $("#tPreset").addEventListener("click", () => { form = mitStoff(presetForm(form.jahrgang, form.mug), form); update(); });
  // Vorschlag zum Wiederholen (Welle 15 E): Häkchen je Stufe und „alle“ je Paket; die Karte wird nicht neu aufgebaut
  $("#tStoff").addEventListener("change", (e) => {
    const c = e.target;
    if (!c || !c.dataset) return;
    const what = c.dataset.lkAll ? { pack: c.dataset.lkAll, on: c.checked } : c.dataset.lkId ? { id: c.dataset.lkId, on: c.checked } : null;
    if (!what) return;
    form.stoff = stoffFormToggle(ctx.packs, stoffOfForm(form), what);
    update();
  });
  // „Vorschlag leeren“: danach ist der Knopf gesperrt – der Fokus geht auf das erste „alle“ der Karte
  $("#tStoffLeer").addEventListener("click", () => {
    form.stoff = [];
    update();
    const first = $("#tStoff").querySelector("[data-lk-all]");
    if (first) first.focus();
  });
  $("#tCopy").addEventListener("click", () => copy("#tLink", "#tCopied"));
  $("#tCopyRemove").addEventListener("click", () => copy("#tRemoveLink", "#tCopiedRemove"));
  $("#tBig").addEventListener("click", showBig);
  $("#tBack").addEventListener("click", () => ctx.show("home"));
  $("#qrBigClose").addEventListener("click", () => $("#qrBig").close());
  // Fokus nach dem Schließen (Esc oder „Schließen“) zurück auf „QR-Code groß zeigen“
  $("#qrBig").addEventListener("close", () => { $("#qrBigBox").innerHTML = ""; $("#tBig").focus(); });
  // mebis-Lernpaket: mit der Einstellung, die beim Tippen oben steht
  $("#tMebis").addEventListener("click", mebisKnopf({ btn: $("#tMebis"), msg: $("#tMebisMsg"), holeForm: () => form, packs: ctx.packs }));
}

// Link in die Zwischenablage; ohne Zugriff (z. B. ohne https) den Text markieren, damit er sich kopieren lässt
function copy(linkSel, msgSel) {
  const text = $(linkSel).textContent, msg = $(msgSel);
  const select = () => { const r = document.createRange(); r.selectNodeContents($(linkSel)); const s = getSelection(); s.removeAllRanges(); s.addRange(r); };
  const done = (ok) => { msg.textContent = ok ? "Kopiert" : "Link markiert – bitte kopieren"; if (!ok) select(); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => done(true), () => done(false));
  else done(false);
}

function showBig() {
  $("#qrBigBox").innerHTML = qrHtml(linkFor(baseOf(location), form, ctx.packs), qrLabel(form));
  $("#qrBigTitle").textContent = klasseText(klasseOf(form));
  $("#qrBig").showModal();
  $("#qrBigClose").focus();
}

function update() {
  const packs = ctx.packs;
  $("#tJahrgang").value = String(form.jahrgang);
  $("#tMug").checked = form.mug;
  $("#tDran").querySelectorAll("select[data-pack]").forEach((s) => { s.value = String(form.dran[s.dataset.pack] || 0); });
  $("#tVz").value = String(vzOfForm(form));
  $("#tPreset").textContent = presetLabel(form.jahrgang);
  $("#tPreset").disabled = isPreset(form, packs);
  $("#tCustom").hidden = isPreset(form, packs);
  const link = linkFor(baseOf(location), form, packs);
  $("#tLink").textContent = link;
  $("#tWhat").textContent = klasseText(klasseOf(form));
  $("#tQr").innerHTML = qrHtml(link, qrLabel(form));
  $("#tCopied").textContent = "";
  // Vorschlag zum Wiederholen: Häkchen, Zähler je Paket, Zeile und Knopf „Vorschlag leeren“
  const stoff = stoffOfForm(form);
  stoffFormApply($("#tStoff"), packs, stoff);
  $("#tStoffZahl").textContent = stoffZahlText(stoff.length);
  $("#tStoffLeer").disabled = !stoff.length;
  // Meldung zum Lernpaket gehört zur vorigen Einstellung
  $("#tMebisMsg").textContent = "";
}

export function render() {
  // Jedes Öffnen beginnt mit Jahrgang 5 und seiner Voreinstellung (unabhängig von einer Einstellung auf diesem Gerät),
  // ohne Vorschlag zum Wiederholen; die Karte #tStoff wird dafür neu aufgebaut (alles zu, nichts angehakt)
  form = presetForm(JAHRGAENGE[0]);
  $("#tStoff").innerHTML = stoffFormHtml(ctx.packs, []);
  const remove = removeLinkFor(baseOf(location));
  $("#tRemoveLink").textContent = remove;
  $("#tRemoveQr").innerHTML = qrHtml(remove, REMOVE_LABEL, QR_SCALE_SMALL);
  $("#tCopiedRemove").textContent = "";
  update();
  ctx.renderTop();
}
