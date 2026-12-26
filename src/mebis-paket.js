// mebis-Lernpaket bauen (Welle 15 F, AP 1): ZIP („stored“, src/zip.js) mit imsmanifest.xml (SCORM 2004 4th Edition),
// index.html mit der Marke des mebis-Modus und dem Jahrgang der Lehrkraft, dazu alle Dateien der App aus der laufenden
// Version (fetch, über den Cache des Service Workers auch ohne Netz). Keine ZIP im Repo; der Knopf auf „Für
// Lehrkräfte“ kommt in AP 2. Rein bis auf baueMebisPaket, das fetch übergeben bekommt (in den Tests ein Ersatz).
import { zipStored } from "./zip.js";
import { buildLink, dranFor } from "./klasse.js";

// Dateien des Pakets: genau die Liste PRECACHE aus sw.js ohne "./" (test/mebis-paket.test.js prüft die Gleichheit;
// sw.js ist kein Modul, deshalb steht die Liste hier noch einmal). index.html wird beim Bauen verändert; sw.js gehört
// nicht dazu (im mebis-Modus kein Service Worker), manifest.webmanifest liegt bei, wird aber nicht verlinkt.
export const PAKET_DATEIEN = Object.freeze([
  "./index.html",
  "./manifest.webmanifest",
  "./css/style.css",
  "./src/adapt.js",
  "./src/app.js",
  "./src/audio.js",
  "./src/chord.js",
  "./src/demo.js",
  "./src/engine.js",
  "./src/grid.js",
  "./src/klasse.js",
  "./src/lieder.js",
  "./src/mebis-paket.js",
  "./src/music.js",
  "./src/qr.js",
  "./src/repeat.js",
  "./src/scorm.js",
  "./src/sicherung.js",
  "./src/sprueche.js",
  "./src/staff.js",
  "./src/store.js",
  "./src/zip.js",
  "./src/packs/index.js",
  "./src/packs/noten.js",
  "./src/packs/noten-lage.js",
  "./src/packs/noten-hilfen.js",
  "./src/packs/noten-demo.js",
  "./src/packs/notenwerte.js",
  "./src/packs/schritte.js",
  "./src/packs/tonleitern.js",
  "./src/packs/intervalle.js",
  "./src/packs/dreiklang.js",
  "./src/packs/dreiklang-kern.js",
  "./src/packs/dreiklang-hilfen.js",
  "./src/packs/dreiklang-demo.js",
  "./src/packs/kadenz.js",
  "./src/packs/kadenz-kern.js",
  "./src/packs/kadenz-hilfen.js",
  "./src/packs/kadenz-demo.js",
  "./src/packs/hoeren.js",
  "./src/packs/hoeren-lieder.js",
  "./src/packs/hoeren-kern.js",
  "./src/packs/hoeren-hilfen.js",
  "./src/packs/hoeren-demo.js",
  "./src/packs/klang-kern.js",
  "./src/packs/klang-hilfen.js",
  "./src/packs/klang-demo.js",
  "./src/packs/klang.js",
  "./src/views/home.js",
  "./src/views/practice.js",
  "./src/views/learn.js",
  "./src/views/blitz.js",
  "./src/views/stats.js",
  "./src/views/sichern.js",
  "./src/views/lehrkraft.js",
  "./fonts/NotoMusic-Regular-music.woff2",
  "./fonts/Nunito-latin.woff2",
  "./fonts/Outfit-latin.woff2",
  "./fonts/OFL-Bravura.txt",
  "./fonts/OFL-NotoMusic.txt",
  "./fonts/OFL-Nunito.txt",
  "./fonts/OFL-Outfit.txt",
  "./icons/favicon-32.png",
  "./icons/favicon-48.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
]);

// Feste Kennungen (Item- und Ressourcen-Kennung tragen in mebis die Daten beim Ersetzen des Pakets; nie ändern)
export const KENNUNGEN = Object.freeze({
  manifest: "notenheld", organisation: "notenheld-org", item: "notenheld-item", ressource: "notenheld-res",
});
export const PAKET_TITEL = "Notenheld";

const xml = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
  .replace(/'/g, "&apos;");
// Wert für ein HTML-Attribut in doppelten Anführungszeichen
export const attr = (t) => String(t).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Pfad im Paket: "./src/app.js" → "src/app.js"
export const imPaket = (p) => p.replace(/^\.\//, "");

// imsmanifest.xml (SCORM 2004 4th Edition, ein SCO, Start index.html, jede Datei des Pakets als <file>)
export function manifestXml(dateien = PAKET_DATEIEN) {
  const files = dateien.map((p) => `      <file href="${xml(imPaket(p))}"/>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="${KENNUNGEN.manifest}" version="1"
  xmlns="http://www.imsglobal.org/xsd/imscp_v1p1"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_v1p3"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>2004 4th Edition</schemaversion>
  </metadata>
  <organizations default="${KENNUNGEN.organisation}">
    <organization identifier="${KENNUNGEN.organisation}">
      <title>${xml(PAKET_TITEL)}</title>
      <item identifier="${KENNUNGEN.item}" identifierref="${KENNUNGEN.ressource}">
        <title>${xml(PAKET_TITEL)}</title>
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="${KENNUNGEN.ressource}" type="webcontent" adlcp:scormType="sco" href="index.html">
${files}
    </resource>
  </resources>
</manifest>
`;
}

// Einstellung der Lehrkraft ({ jahrgang, zweig, dran, vz? }, wie klasse.parseLink sie liefert) → Wert für data-klasse:
// der Teil des Lehrkraft-Links nach "#" ("klasse=7&zweig=mug&dran=noten:5"), den parseLink wieder liest; "" ohne
// Einstellung
export const klasseWert = (k, packs) => (k ? buildLink("", k, packs).replace(/^#/, "") : "");

// Entspricht die Einstellung der Voreinstellung ihres Jahrgangs (Stufen je Paket und Tonarten bis 4 Vorzeichen)?
// Gleicher kanonischer Link wie die Voreinstellung.
const istVoreinstellung = (k, packs) =>
  buildLink("", k, packs) === buildLink("", { jahrgang: k.jahrgang, zweig: k.zweig ?? null, dran: dranFor(k.jahrgang, k.zweig ?? null) }, packs);

// Dateiname: notenheld-mebis-jahrgang-7.zip, notenheld-mebis-jahrgang-7-mug.zip, bei abweichender Auswahl
// notenheld-mebis-eigene-auswahl.zip [Startwert, PLAN Welle 15 F]; ohne Einstellung notenheld-mebis.zip
export function paketName(k, packs) {
  if (!k) return "notenheld-mebis.zip";
  if (!istVoreinstellung(k, packs)) return "notenheld-mebis-eigene-auswahl.zip";
  return `notenheld-mebis-jahrgang-${k.jahrgang}${k.zweig === "mug" ? "-mug" : ""}.zip`;
}

const HTML_TAG = '<html lang="de">';
const MANIFEST_LINK = /^[ \t]*<link rel="manifest"[^>]*>[ \t]*\r?\n?/m;

// index.html der App → index.html des Pakets: <html lang="de" data-modus="mebis" data-klasse="…"> (Attribut-escaped),
// ohne <link rel="manifest">. Error, wenn die Vorlage nicht genau ein <html lang="de"> und genau einen Manifest-Link hat
// (dann hat sich index.html geändert und der Paketbauer muss nachziehen).
export function paketIndexHtml(html, klasse = "") {
  const text = String(html);
  if (text.split(HTML_TAG).length !== 2) throw new Error("index.html: nicht genau ein <html lang=\"de\">");
  if ((text.match(/<link rel="manifest"/g) || []).length !== 1) throw new Error("index.html: nicht genau ein Manifest-Link");
  return text
    .replace(HTML_TAG, `<html lang="de" data-modus="mebis" data-klasse="${attr(klasse)}">`)
    .replace(MANIFEST_LINK, "");
}

// Paket bauen: { name, bytes } (bytes: Uint8Array der ZIP-Datei). k: Einstellung der Lehrkraft oder null; packs: PACKS;
// holen: fetch (relativ zu basis, Voreinstellung "./"); datum: Zeitstempel der Einträge. Jede Datei muss mit ok
// kommen, sonst Error (die Ansicht zeigt dann die Meldung „konnte nicht erstellt werden“, AP 2).
export async function baueMebisPaket({ k = null, packs, holen = globalThis.fetch, basis = "./", datum = new Date() } = {}) {
  if (typeof holen !== "function") throw new Error("kein fetch");
  const inhalte = await Promise.all(PAKET_DATEIEN.map(async (p) => {
    const antwort = await holen(basis + imPaket(p));
    if (!antwort || !antwort.ok) throw new Error(`nicht geladen: ${p}`);
    if (p === "./index.html") return { name: imPaket(p), daten: paketIndexHtml(await antwort.text(), klasseWert(k, packs)) };
    return { name: imPaket(p), daten: new Uint8Array(await antwort.arrayBuffer()) };
  }));
  const bytes = zipStored([{ name: "imsmanifest.xml", daten: manifestXml() }, ...inhalte], datum);
  return { name: paketName(k, packs), bytes };
}
