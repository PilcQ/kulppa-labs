// Kokoaa sivuston kansioon dist/.
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { eiLoydy, esittelysivu, etusivu, infosivu, integraatiosivu, ohjaus, paikka, sovellussivu } from "./sivut.js";

const ULOS = "dist";
const json = (f) => JSON.parse(readFileSync(f, "utf8"));
const projektit = json("content/projektit.json");
const yritys = json("content/yritys.json");
const ikonit = json("content/ikonit.json");
yritys.some = yritys.some.map((s) => ({ ...s, polku: ikonit[s.ikoni] }));
const esittelyt = json("content/esittelyt.json");
const info = json("content/info.json");
yritys.tekija = info.nimi;
yritys.githubIkoni = ikonit.github;
const sovellustekstit = json("content/sovellukset.json");
projektit.sovellukset = projektit.sovellukset.map((s) => ({ ...s, ...sovellustekstit[s.id] }));
const oikopolut = json("content/oikopolut.json");
// GitHub-merkit haetaan julkaisussa (src/hae-merkit.js). Ilman niitä Info-sivu kootaan ilman merkkiriviä.
const merkit = existsSync("public/merkit/merkit.json") ? json("public/merkit/merkit.json") : [];
// GitHub-luvut haetaan julkaisussa (src/hae-luvut.js). Ilman niitä sivu kootaan ilman lukuja.
const luvut = existsSync("content/luvut.json") ? json("content/luvut.json") : {};

const { tahdet = 0 } = existsSync("content/tahdet.json") ? json("content/tahdet.json") : {};

const paikat = [...projektit.sovellukset, ...projektit.integraatiot]
  .map((p) => { const [x, y] = paikka(p.rengas); return `.p-${p.id} { left: ${x}%; top: ${y}%; }`; });
const suhteet = projektit.etusivunKortit.map((k, i) => `.k${i + 1} { aspect-ratio: ${k.suhde}; }`);
const tyyli = `${readFileSync("src/tyyli.css", "utf8")}\n/* Sisällöstä laskettu */\n${[...paikat, ...suhteet].join("\n")}\n`;
const koodi = readFileSync("src/renkaat.js", "utf8");

// SÄÄNTÖ: tiedostojen tuoreus. Tyyli, koodi ja kuvat saavat osoitteeseensa version sisällöstään,
// jotta uusi sivu ei koskaan saa rinnalleen selaimen muistissa ollutta vanhaa tiedostoa.
const versio = (sisalto) => createHash("sha256").update(sisalto).digest("hex").slice(0, 8);
const versiot = new Map();
function versioi(html) {
  return html.replace(/(["'](?:(?:\.{1,2}\/)+|\/(?:[\w-]+\/)??))((?:kuvat\/|fontit\/|merkit\/)?[\w.-]+\.(?:css|js|svg|webp|png|woff2))(?=["'])/g, (_, alku, tiedosto) => {
    if (!versiot.has(tiedosto)) {
      versiot.set(tiedosto, versio(tiedosto === "tyyli.css" ? tyyliV : tiedosto === "renkaat.js" ? koodi : readFileSync(`public/${tiedosto}`)));
    }
    return `${alku}${tiedosto}?v=${versiot.get(tiedosto)}`;
  });
}
const tyyliV = tyyli.replace(/url\((fontit\/[\w.-]+)\)/g, (_, f) => `url(${f}?v=${versio(readFileSync(`public/${f}`))})`);

rmSync(ULOS, { recursive: true, force: true });
cpSync("public", ULOS, { recursive: true });
mkdirSync(`${ULOS}/home-assistant`);
mkdirSync(`${ULOS}/info`);
writeFileSync(`${ULOS}/tyyli.css`, tyyliV);
writeFileSync(`${ULOS}/renkaat.js`, koodi);
writeFileSync(`${ULOS}/index.html`, versioi(etusivu(projektit, yritys)));
writeFileSync(`${ULOS}/home-assistant/index.html`, versioi(integraatiosivu(projektit, yritys, luvut)));
for (const [id, e] of Object.entries(esittelyt)) {
  mkdirSync(`${ULOS}/home-assistant/${id}`);
  writeFileSync(`${ULOS}/home-assistant/${id}/index.html`, versioi(esittelysivu(projektit.integraatiot.find((p) => p.id === id), e, yritys, projektit.sovellukset.find((s) => s.integraatio === id))));
}
mkdirSync(`${ULOS}/sovellukset`);
for (const s of projektit.sovellukset) {
  mkdirSync(`${ULOS}/sovellukset/${s.polku}`);
  writeFileSync(`${ULOS}/sovellukset/${s.polku}/index.html`, versioi(sovellussivu(s, projektit.integraatiot.find((p) => p.id === s.integraatio), yritys)));
}
writeFileSync(`${ULOS}/robots.txt`, `User-agent: *\nAllow: /\n\nSitemap: ${new URL("sitemap.xml", yritys.osoite).href}\n`);
writeFileSync(`${ULOS}/info/index.html`, versioi(infosivu(info, yritys, { merkit, integraatioita: projektit.integraatiot.length, sovelluksia: projektit.sovellukset.length, luvut, tahdet })));
writeFileSync(`${ULOS}/404.html`, versioi(eiLoydy(yritys)));
// Lyhyet osoitteet sovelluksiin, esim. www.kulppalabs.fi/antell/ → sovelluksen oma osoite.
for (const [polku, kohde] of Object.entries(oikopolut)) {
  mkdirSync(`${ULOS}/${polku}`);
  writeFileSync(`${ULOS}/${polku}/index.html`, ohjaus(kohde));
}
writeFileSync(`${ULOS}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["", "home-assistant/", ...Object.keys(esittelyt).map((id) => `home-assistant/${id}/`), ...projektit.sovellukset.map((s) => `sovellukset/${s.polku}/`), "info/"].map((p) => `  <url><loc>${new URL(p, yritys.osoite).href}</loc></url>`).join("\n")}\n</urlset>\n`);
console.log(`Valmis: ${projektit.sovellukset.length} sovellus, ${projektit.integraatiot.length} integraatiota`);
