// Sivujen HTML. Sisältö tulee kansiosta content/.
import { RAJAT, asennuksiaYhteensa, latauksiaYhteensa, numero, paiva } from "./luvut.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const luku = (n) => ["nolla", "yksi", "kaksi", "kolme", "neljä", "viisi", "kuusi", "seitsemän", "kahdeksan", "yhdeksän", "kymmenen", "yksitoista", "kaksitoista", "kolmetoista", "neljätoista", "viisitoista", "kuusitoista", "seitsemäntoista", "kahdeksantoista"][n] ?? String(n);
const iso = (s) => s[0].toUpperCase() + s.slice(1);

const SATEET = { 1: 104, 2: 190, 3: 272 };
/** Pisteen paikka renkaalla prosentteina 640 × 640 -kuvasta. */
export function paikka({ kerros, kulma }) {
  const r = SATEET[kerros], a = (kulma * Math.PI) / 180;
  return [50 + (r * Math.cos(a)) / 6.4, 50 + (r * Math.sin(a)) / 6.4].map((n) => n.toFixed(2));
}

const kuva = (k, juuri, alt, muut = "") =>
  `<img src="${juuri}kuvat/${k.tiedosto}" alt="${esc(alt)}" width="${k.leveys}" height="${k.korkeus}"${muut}>`;

const asennus = `<h3>Lisää se aloitusnäytölle</h3>
        <p><strong>iPhone ja iPad:</strong> avaa sovellus Safarissa ja valitse Jaa → Lisää Koti-valikkoon.</p>
        <p><strong>Android:</strong> avaa sovellus Chromessa ja valitse Asenna, tai valikosta ⋮ Lisää aloitusnäytölle.</p>`;

/** Hakukoneille: kuka on tekijä ja mitä sivulla on (schema.org). */
const tekija = (yritys) => ({ "@type": "Organization", "@id": `${yritys.osoite}#kulppalabs`, name: "Kulppa Labs", url: yritys.osoite, logo: `${yritys.osoite}apple-touch-icon.png`, email: yritys.sahkoposti, founder: { "@type": "Person", name: yritys.tekija }, sameAs: [yritys.github, ...yritys.some.map((s) => s.linkki)] });
const murupolku = (yritys, osat) => ({ "@type": "BreadcrumbList", itemListElement: osat.map(([name, polku], i) => ({ "@type": "ListItem", position: i + 1, name, item: new URL(polku, yritys.osoite).href })) });

function sivu({ otsikko, kuvaus, polku, juuri, yritys, skripti = "", tiedot = [], jako = "jako.jpg", jakoteksti = "Kulppa Labs", sisalto }) {
  const url = new URL(polku, yritys.osoite).href;
  const some = yritys.some.map((s) => `
      <li><a href="${esc(s.linkki)}" title="${esc(s.nimi)}" aria-label="${esc(s.nimi)}" rel="me noopener"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="${s.polku}"/></svg></a></li>`).join("");
  const linkit = `<a href="${juuri}home-assistant/"${polku === "home-assistant/" ? ' aria-current="page"' : ""}>Home Assistant</a>
    <a href="${juuri}#sovellukset">Puhelinsovellukset</a>
    <a href="${juuri}#projektit">Konsultointi ja projektit</a>
    <a href="${juuri}info/"${polku === "info/" ? ' aria-current="page"' : ""}>Info</a>`;
  return `<!doctype html>
<html lang="fi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'">
<title>${esc(otsikko)}</title>
<meta name="description" content="${esc(kuvaus)}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#0A111E">
<meta property="og:type" content="website">
<meta property="og:locale" content="fi_FI">
<meta property="og:site_name" content="Kulppa Labs">
<meta property="og:title" content="${esc(otsikko)}">
<meta property="og:description" content="${esc(kuvaus)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${new URL(jako, yritys.osoite).href}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(jakoteksti)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${juuri}logo.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${juuri}apple-touch-icon.png">
<link rel="preload" href="${juuri}fontit/montserrat-latin-800-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${juuri}tyyli.css">${skripti}${tiedot.length ? `
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": tiedot }).replace(/</g, "\\u003c")}</script>` : ""}
</head>
<body>
<a class="ohita" href="#sisalto">Siirry sisältöön</a>
<header class="leveys ylapalkki">
  <a class="logo" href="${juuri}"><img src="${juuri}logo.svg" alt="" width="44" height="44">KULPPA LABS</a>
  <nav class="leveana" aria-label="Päävalikko">
    ${linkit}
  </nav>
  <details class="valikko">
    <summary>Valikko</summary>
    <nav aria-label="Päävalikko">
    ${linkit}
    </nav>
  </details>
</header>
<main id="sisalto">
${sisalto}
</main>
<footer>
  <div class="leveys alapalkki">
    <a class="logo pieni" href="${juuri}"><img src="${juuri}logo.svg" alt="" width="34" height="34">KULPPA LABS</a>
    <ul class="some">${some}
    </ul>
    <nav aria-label="Alavalikko">
      <a href="${juuri}home-assistant/">Home Assistant</a>
      <a href="${juuri}info/">Info</a>${yritys.sahkoposti ? `
      <a href="mailto:${esc(yritys.sahkoposti)}">${esc(yritys.sahkoposti)}</a>` : ""}
    </nav>
    ${[yritys.yritysmuoto, yritys.ytunnus && `Y-tunnus ${yritys.ytunnus}`].filter(Boolean).map((t) => `<span>${esc(t)}</span>`).join("\n    ")}
  </div>
</footer>
</body>
</html>
`;
}

const RENKAAT = `<svg viewBox="-320 -320 640 640" aria-hidden="true"><defs><linearGradient id="vesi" gradientUnits="userSpaceOnUse" x1="80" y1="-300" x2="-80" y2="300"><stop offset="0" stop-color="#00D8C0"/><stop offset="1" stop-color="#00A6FF"/></linearGradient></defs><g fill="none" stroke="url(#vesi)" stroke-linecap="round"><circle r="104" stroke-width="5" stroke-dasharray="520 134" transform="rotate(-30)"/><circle r="190" stroke-width="4" stroke-dasharray="900 120 120 54" transform="rotate(64)"/><circle r="272" stroke-width="3" stroke-dasharray="1180 180 260 89" transform="rotate(-40)"/><circle r="316" stroke-width="1.5" opacity=".35"/></g></svg>`;

export function etusivu({ sovellukset, integraatiot, etusivunKortit }, yritys) {
  const pisteet = [...sovellukset.map((s) => ({ ...s, linkkiteksti: "Avaa sovellus", sovellus: true })), ...integraatiot.map((i) => ({ ...i, linkki: `./home-assistant/${i.id}/`, linkkiteksti: "Lue lisää" }))];
  const eka = pisteet[0];
  const yhteys = `<a class="nappi" href="${esc(yritys.sahkoposti ? `mailto:${yritys.sahkoposti}` : yritys.github)}">Ota yhteyttä</a>`;
  return sivu({
    otsikko: "Kulppa Labs – ohjelmistoja suomalaiseen arkeen",
    kuvaus: "Maksuttomia Home Assistant -integraatioita ja puhelinsovelluksia Suomeen: ladut, rinteet, lounas, liikenne, posti ja paljon muuta.",
    polku: "", juuri: "./", yritys,
    tiedot: [{ "@type": "WebSite", name: "Kulppa Labs", url: yritys.osoite, inLanguage: "fi", publisher: { "@id": `${yritys.osoite}#kulppalabs` } }, tekija(yritys)],
    skripti: `\n<script type="module" src="./renkaat.js"></script>`,
    sisalto: `<section class="leveys avaus">
  <div>
    <h1>Koodia, joka kertoo mitä lähellä tapahtuu</h1>
    <p class="johdanto">Kulppa Labs tekee Home Assistant <span class="yhdessa">-integraatioita</span> ja puhelinsovelluksia suomalaiseen arkeen. Jokainen niistä syntyi omaan tarpeeseen, kun valmista ei ollut. Ehkä sinäkin olet etsinyt samaa. <span class="vain-js">Valitse piste renkaalta.</span></p>
    <nav class="pikalinkit" aria-labelledby="pika-otsikko">
      <h2 id="pika-otsikko">Avaa puhelinsovellus</h2>
      <ul>
${sovellukset.map((s) => `        <li><a href="${esc(s.linkki)}">${esc(s.nimi)}</a></li>`).join("\n")}
      </ul>
    </nav>
    <div class="esittely" id="esittely" aria-live="polite">
      <div class="esikuva${eka.kuva.kuvake ? " kuvake" : ""}">${kuva(eka.kuva, "./", "")}</div>
      <div>
        <h2>${esc(eka.nimi)}</h2>
        <p><strong>${esc(eka.kysymys ?? "")}</strong> <span>${esc(eka.teksti)}</span></p>
        <a href="${esc(eka.linkki)}">${eka.linkkiteksti}</a>
      </div>
    </div>
  </div>
  <div class="renkaat" id="renkaat" role="group" aria-label="Projektit">
    ${RENKAAT}
    <img class="keskus" src="./logo.svg" alt="" width="136" height="136">
${pisteet.map((p, i) => `    <button type="button" class="piste p-${p.id}${p.sovellus ? " sovellus" : ""}" aria-pressed="${i === 0}" data-nimi="${esc(p.nimi)}" data-kysymys="${esc(p.kysymys ?? "")}" data-teksti="${esc(p.teksti)}" data-linkki="${esc(p.linkki)}" data-linkkiteksti="${p.linkkiteksti}" data-kuva="./kuvat/${p.kuva.tiedosto}"${p.kuva.kuvake ? " data-kuvake" : ""}><span>${esc(p.nimi)}</span></button>`).join("\n")}
  </div>
</section>
<div class="leveys osat">
  <section class="osa osa-ha" aria-labelledby="ha-otsikko">
    <div>
      <h2 id="ha-otsikko">Home Assistant</h2>
      <p>${iso(luku(integraatiot.length))} avointa integraatiota: laduista ja lounaasta eduskuntaan ja jäätelöautoon.</p>
      <a class="koko-osa" href="./home-assistant/">Tutustu kaikkiin</a>
    </div>
    <div class="kortit" aria-hidden="true">
${etusivunKortit.map((k, i) => `      <div class="kortti k${i + 1}">${kuva(k, "./", "", ' loading="lazy"')}</div>`).join("\n")}
    </div>
  </section>
  <section class="osa osa-sovellus" id="sovellukset" aria-labelledby="sov-otsikko">
    <div>
      <h2 id="sov-otsikko">Puhelinsovellukset</h2>
      <p>Suoraan puhelimen aloitusnäytölle, ilman sovelluskauppaa.</p>
      <ul class="sovellukset">
${sovellukset.map((s) => `        <li><a href="${esc(s.linkki)}">Avaa ${esc(s.nimi)}</a><span>${esc(s.lyhyesti)} · <a class="lue" href="./sovellukset/${s.polku}/" aria-label="Lue lisää: ${esc(s.nimi)}">Lue lisää</a></span></li>`).join("\n")}
      </ul>
    </div>
    <div class="puhelimet" aria-hidden="true">
${sovellukset.map((s) => `      <div class="puhelin">${kuva(s.kuva, "./", "", ' loading="lazy"')}</div>`).join("\n")}
    </div>
  </section>
  <section class="osa osa-projektit" id="projektit" aria-labelledby="pro-otsikko">
    <div>
      <h2 id="pro-otsikko">Onko sinulla kysymys, johon kukaan ei vastaa?</h2>
      <p>Konsultointia, projekteja ja kokeiluja. Kerro parilla lauseella, mitä haluaisit tietää tai saada toimimaan.</p>
    </div>
    ${yhteys}
  </section>
</div>`,
  });
}

/** Version, päivän ja latausten rivi. Pienet latausmäärät jäävät pois. */
function tiedot(l) {
  const osat = [
    l?.marketplace && `<strong class="kaupassa">Marketplacessa</strong>`,
    l?.versio && `Versio ${esc(l.versio)}`,
    l?.julkaistu && `<time datetime="${esc(l.julkaistu)}">${paiva(l.julkaistu)}</time>`,
    l?.lataukset >= RAJAT.lataukset && `${numero(l.lataukset)} latausta`,
  ].filter(Boolean);
  return osat.length ? `
      <p class="tiedot">${osat.map((o) => `<span>${o}</span>`).join(" ")}</p>` : "";
}

function tahtilinkki(p, l) {
  const nakyy = l?.tahdet >= RAJAT.tahdet;
  return `<a class="tahti" href="${esc(p.linkki)}" aria-label="Anna tähti: ${esc(p.nimi)} GitHubissa${nakyy ? `, tähtiä nyt ${numero(l.tahdet)}` : ""}"><span aria-hidden="true">${nakyy ? "★" : "☆"}</span> ${nakyy ? `${numero(l.tahdet)} · ` : ""}Anna tähti</a>`;
}

export function integraatiosivu({ integraatiot }, yritys, luvut = {}) {
  const yhteensa = latauksiaYhteensa(luvut);
  const kaupassa = Object.values(luvut).filter((l) => l.marketplace).length;
  return sivu({
    otsikko: "Suomalaiset Home Assistant -integraatiot – Kulppa Labs",
    kuvaus: `${iso(luku(integraatiot.length))} avointa ja maksutonta Home Assistant -integraatiota: rinteet, ladut, lounas, kalastus, liikenne, meri, eduskunta ja muuta.`,
    polku: "home-assistant/", juuri: "../", yritys,
    sisalto: `<div class="leveys integraatiot">
  <h1>Home Assistant <span class="yhdessa">-integraatiot</span></h1>
  <p class="johdanto">Kaikki ovat maksuttomia ja avointa lähdekoodia. Avaa esittely, niin näet, mitä integraatio tekee ja miten saat sen käyttöön.</p>${yhteensa >= RAJAT.lataukset ? `
  <p class="summa"><strong>${integraatiot.length} integraatiota${kaupassa ? `, joista ${numero(kaupassa)} Marketplacen luettelossa` : ""} · yhteensä ${numero(yhteensa)} latausta</strong> Latausmäärissä ovat mukana kaikki versiot, myös päivitykset. Ne eivät siis kerro käyttäjien määrää.</p>` : ""}
  <div class="ruudukko">
${integraatiot.map((p, i) => `    <article id="${p.id}">
      <a class="tausta${p.kuva.kuvake ? " kuvake" : ""}" href="./${p.id}/" tabindex="-1" aria-hidden="true">${kuva(p.kuva, "../", "", i > 2 ? ' loading="lazy"' : "")}</a>
      <h2><img src="../kuvat/ikoni-${p.id}.webp" alt="" width="36" height="36"${i > 2 ? ' loading="lazy"' : ""}><a href="./${p.id}/">${esc(p.nimi)}</a></h2>
      <p><strong>${esc(p.kysymys)}</strong> ${esc(p.teksti)}</p>${tiedot(luvut[p.id])}
      <div class="linkit"><a href="./${p.id}/" aria-label="Lue lisää: ${esc(p.nimi)}">Lue lisää</a><a class="kevyt" href="${esc(p.linkki)}" aria-label="${esc(p.nimi)} GitHubissa">GitHub</a>${tahtilinkki(p, luvut[p.id])}</div>
    </article>`).join("\n")}
  </div>
</div>`,
  });
}

const RENGASTAUSTA = `<svg class="rengastausta" viewBox="-320 -320 640 640" aria-hidden="true"><g fill="none" stroke="#00D8C0" stroke-linecap="round"><circle r="150" stroke-width="5" stroke-dasharray="760 183" transform="rotate(-30)"/><circle r="230" stroke="#00A6FF" stroke-width="4" stroke-dasharray="1050 160 150 85" transform="rotate(64)"/><circle r="308" stroke-width="3" stroke-dasharray="1380 190 280 85" transform="rotate(-40)"/></g></svg>`;

/** Yhden integraation esittely tavalliselle kävijälle. Tekstit: content/esittelyt.json. */
export function esittelysivu(p, e, yritys, sovellus) {
  const j = "../../";
  const kahvi = yritys.some.find((s) => s.ikoni === "buymeacoffee");
  return sivu({
    otsikko: e.haku.otsikko, kuvaus: e.haku.kuvaus,
    polku: `home-assistant/${p.id}/`, juuri: j, yritys, jako: `jako/${p.id}.jpg`, jakoteksti: `${p.nimi}: ${p.kysymys}`,
    tiedot: [
      { "@type": "SoftwareApplication", name: p.nimi, description: e.haku.kuvaus, applicationCategory: "HomeAutomationApplication", operatingSystem: "Home Assistant", url: new URL(`home-assistant/${p.id}/`, yritys.osoite).href, image: new URL(`jako/${p.id}.jpg`, yritys.osoite).href, inLanguage: "fi", isAccessibleForFree: true, offers: { "@type": "Offer", price: 0, priceCurrency: "EUR" }, sameAs: p.linkki, author: { "@id": `${yritys.osoite}#kulppalabs` } },
      tekija(yritys),
      murupolku(yritys, [["Home Assistant", "home-assistant/"], [p.nimi, `home-assistant/${p.id}/`]]),
    ],
    sisalto: `<article class="esittelysivu">
  <section class="leveys e-avaus">
    <div>
      <a class="takaisin" href="${j}home-assistant/">Kaikki integraatiot</a>
      <p class="e-nimi"><img src="${j}kuvat/ikoni-${p.id}.webp" alt="" width="48" height="48">${esc(p.nimi)}</p>
      <h1>${esc(p.kysymys)}</h1>
      <p class="johdanto">${esc(e.johdanto)}</p>
      <div class="e-napit"><a class="nappi" href="#kayttoon">Näin saat sen käyttöön</a><span>${sovellus ? "Maksuton, myös suoraan puhelimeen" : "Maksuton lisäosa Home Assistantiin"}</span></div>
    </div>
    <div class="e-kortti">${RENGASTAUSTA}${kuva(e.kortti, j, e.kortti.alt)}</div>
  </section>
  <section class="leveys e-kuvat">
    <h2>${esc(e.kuvatOtsikko)}</h2>
${e.kuvat.map((k) => `    <div class="e-rivi"${k.ankkuri ? ` id="${esc(k.ankkuri)}"` : ""}>
      <div><h3>${esc(k.otsikko)}</h3><p>${esc(k.teksti)}</p></div>
      ${kuva(k.kuva, j, k.kuva.alt, ' loading="lazy"')}
    </div>`).join("\n")}
    <p class="e-huom">Kuvissa on esimerkkitietoja.</p>
  </section>
  <section class="e-ilmoitus">
    <div class="leveys">
      <div class="e-puhelin">
        <p class="e-kello">${esc(e.ilmoitus.kello)}</p>
${e.ilmoitus.viestit.map((v) => `        <div class="e-viesti"><img src="${j}kuvat/ikoni-${p.id}.webp" alt="" width="36" height="36"><p><strong>${esc(v.otsikko)}</strong>${esc(v.teksti)}</p></div>`).join("\n")}
      </div>
      <div><h2>${esc(e.ilmoitus.otsikko)}</h2><p>${esc(e.ilmoitus.teksti)}</p></div>
    </div>
  </section>
  <section class="leveys e-kenelle">
    <h2>${esc(e.kenelle.otsikko)}</h2>
    <div>
      <p>${esc(e.kenelle.teksti)}</p>
      <ul>${e.kenelle.lista.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      <p>${esc(e.kenelle.lopuksi)}</p>
    </div>
  </section>
  <section class="leveys" id="kayttoon">
${sovellus ? `    <div class="e-sovellus">
      <div>
        <h2>Helpoin tapa: avaa se puhelimessa</h2>
        <p>${esc(sovellus.nimi)} on maksuton puhelinsovellus. Et tarvitse Home Assistantia, sovelluskauppaa etkä tunnuksia.</p>
        <a class="nappi" href="${esc(sovellus.linkki)}">Avaa ${esc(sovellus.nimi)}</a>
        ${asennus}
        <p><a href="${j}sovellukset/${sovellus.polku}/">Lue lisää sovelluksesta</a></p>
      </div>
      <div class="puhelin">${kuva(sovellus.kuva, j, `${sovellus.nimi} puhelimessa`, ' loading="lazy"')}</div>
    </div>
` : ""}    <div class="e-kayttoon">
      <h2>${sovellus ? "Tai lisää se Home Assistantiin" : "Näin saat sen käyttöön"}</h2>
      <ol>
${e.tarvitset.map((t) => `        <li><h3>${esc(t.otsikko)}</h3><p>${esc(t.teksti)}</p></li>`).join("\n")}
      </ol>
      <a class="nappi" href="${esc(e.ohje)}">Asennusohje GitHubissa</a>
      <p class="e-mika"><strong>Mikä Home Assistant?</strong> Maksuton ohjelma, joka kokoaa kodin laitteet ja arjen tiedot samaan näkymään puhelimeen, tietokoneelle tai seinänäytölle. Se pyörii omassa kodissasi pienellä tietokoneella. <a href="https://www.home-assistant.io/">Tutustu Home Assistantiin</a></p>
    </div>
  </section>
  <section class="leveys">
    <div class="tietoa">
${e.tietoa.map((t) => `      <div><h2>${esc(t.otsikko)}</h2><p>${esc(t.teksti)}</p></div>`).join("\n")}
    </div>
    <p class="e-tuki">Kysyttävää tai idea? <a href="mailto:${esc(yritys.sahkoposti)}">Kirjoita Kulppa Labsille</a>. Jos tästä on sinulle iloa, voit <a href="${esc(kahvi.linkki)}">tarjota kahvit</a>.</p>
  </section>
</article>`,
  });
}

/** Puhelinsovelluksen esittely. Tekstit: content/sovellukset.json. */
export function sovellussivu(s, integraatio, yritys) {
  const j = "../../", polku = `sovellukset/${s.polku}/`;
  const kahvi = yritys.some.find((x) => x.ikoni === "buymeacoffee");
  return sivu({
    otsikko: s.haku.otsikko, kuvaus: s.haku.kuvaus, polku, juuri: j, yritys, jako: `jako/${s.id}.jpg`, jakoteksti: `${s.nimi}: ${s.kysymys}`,
    tiedot: [
      { "@type": "WebApplication", name: s.nimi, description: s.haku.kuvaus, applicationCategory: s.kategoria, operatingSystem: "iOS, Android", browserRequirements: "Selain", url: new URL(polku, yritys.osoite).href, image: new URL(`jako/${s.id}.jpg`, yritys.osoite).href, inLanguage: "fi", isAccessibleForFree: true, offers: { "@type": "Offer", price: 0, priceCurrency: "EUR" }, sameAs: s.linkki, author: { "@id": `${yritys.osoite}#kulppalabs` } },
      tekija(yritys),
      murupolku(yritys, [["Kulppa Labs", ""], [s.nimi, polku]]),
    ],
    sisalto: `<article class="esittelysivu">
  <section class="leveys e-avaus sovellusavaus">
    <div>
      <a class="takaisin" href="${j}#sovellukset">Kaikki puhelinsovellukset</a>
      <p class="e-nimi">${esc(s.nimi)}</p>
      <h1>${esc(s.kysymys)}</h1>
      <p class="johdanto">${esc(s.johdanto)}</p>
      <div class="e-napit"><a class="nappi" href="${esc(s.linkki)}">Avaa ${esc(s.nimi)}</a><span>Maksuton, ilman sovelluskauppaa</span></div>
    </div>
    <div class="e-kortti">${RENGASTAUSTA}<div class="puhelin">${kuva(s.kuva, j, `${s.nimi} puhelimessa`)}</div></div>
  </section>
  <section class="leveys s-sisalto">
    <h2>Mitä sovellus näyttää</h2>
    <dl>
${s.sisalto.map((x) => `      <div><dt>${esc(x.otsikko)}</dt><dd>${esc(x.teksti)}</dd></div>`).join("\n")}
    </dl>
  </section>${s.kuvanostot ? `
  <section class="leveys s-kuvanostot">
${s.kuvanostot.map((k) => `    <div class="e-rivi${k.kapea ? " kapea" : ""}${k.pitka ? " pitka" : ""}">
      <div><h2>${esc(k.otsikko)}</h2><p>${esc(k.teksti)}</p></div>
      ${kuva(k.kuva, j, k.kuva.alt, ' loading="lazy"')}
    </div>`).join("\n")}
    <p class="e-huom">Kuvissa on esimerkkitietoja.</p>
  </section>` : ""}${s.ulkoasut ? `
  <section class="leveys s-ulkoasut">
    <h2>${esc(s.ulkoasut.otsikko)}</h2>
    <p>${esc(s.ulkoasut.teksti)}</p>
    <ul>
${s.ulkoasut.kuvat.map((u) => `      <li><div class="puhelin">${kuva(u.kuva, j, `${s.nimi}, ulkoasu ${u.nimi}`, ' loading="lazy"')}</div><strong>${esc(u.nimi)}</strong></li>`).join("\n")}
    </ul>
  </section>` : ""}
  <section class="leveys">
    <div class="e-kayttoon s-asennus">
      <h2>Näin saat sen käyttöön</h2>
      <p>Avaa sovellus puhelimen selaimessa. Se toimii heti, eikä mitään tarvitse ladata.</p>
      ${asennus}
      <a class="nappi" href="${esc(s.linkki)}">Avaa ${esc(s.nimi)}</a>${integraatio ? `
      <p class="e-mika"><strong>Onko sinulla Home Assistant?</strong> Saat samat tiedot myös kodin näytölle ja ilmoituksina puhelimeen. <a href="${j}home-assistant/${integraatio.id}/">Tutustu: ${esc(integraatio.nimi)} Home Assistantiin</a></p>` : ""}
    </div>
  </section>
  <section class="leveys">
    <div class="tietoa">
${s.tietoa.map((t) => `      <div><h2>${esc(t.otsikko)}</h2><p>${esc(t.teksti)}</p></div>`).join("\n")}
    </div>
    <p class="e-tuki">Kysyttävää tai idea? <a href="mailto:${esc(yritys.sahkoposti)}">Kirjoita Kulppa Labsille</a>. Jos tästä on sinulle iloa, voit <a href="${esc(kahvi.linkki)}">tarjota kahvit</a>.</p>
  </section>
</article>`,
  });
}

/** Tekstin nimet linkeiksi: { "GitHub": "https://…" }. Vain ensimmäinen osuma linkitetään. */
const linkita = (teksti, linkit) => Object.entries(linkit ?? {}).reduce((t, [nimi, osoite]) => t.replace(esc(nimi), () => `<a class="yhdessa" href="${esc(osoite)}">${esc(nimi)}</a>`), esc(teksti));

const merkkirivi = (merkit) => merkit.length ? `
      <ul class="merkit" aria-label="GitHub-merkkini">
${merkit.map((m) => `        <li><img src="../merkit/${esc(m.tiedosto)}" alt="${esc(m.nimi)}${m.taso ? `, ${esc(m.taso)}` : ""}" title="${esc(m.nimi)}" width="60" height="60" loading="lazy">${m.taso ? `<span aria-hidden="true">${esc(m.taso)}</span>` : ""}</li>`).join("\n")}
      </ul>` : "";

/** Tekemisten määrät isoina lukuina ja käyttöluvut niiden alla pienemmällä. Pienet käyttöluvut ja nolla jäävät pois. */
const lukurivi = (maara, sovelluksia, luvut, tahdet, github) => {
  const latauksia = latauksiaYhteensa(luvut), asennuksia = asennuksiaYhteensa(luvut);
  const kaupassa = Object.values(luvut).filter((l) => l.marketplace).length;
  const tehty = [[maara, "integraatiota"], [kaupassa, "Marketplacessa"], [sovelluksia, "puhelin&shy;sovellusta"]].filter(([n]) => n);
  const kaytto = [...(latauksia >= RAJAT.lataukset ? [`${numero(latauksia)} latausta`] : []), ...(asennuksia >= RAJAT.asennukset ? [`${numero(asennuksia)} käytössä`] : []),
    ...(tahdet >= RAJAT.tahdet ? [`<a href="${esc(github)}" rel="me noopener"><span aria-hidden="true">★</span> ${numero(tahdet)} tähteä GitHubissa</a>`] : [])];
  return `
      <ul class="luvut">
${tehty.map(([n, nimi]) => `        <li><strong>${numero(n)}</strong> ${nimi}</li>`).join("\n")}
      </ul>${kaytto.length ? `
      <p class="kaytto">${kaytto.join(" · ")}</p>` : ""}`;
};

export function infosivu(info, yritys, { merkit = [], integraatioita = 0, sovelluksia = 0, luvut = {}, tahdet = 0 } = {}) {
  return sivu({
    otsikko: "Info: kuka Kulppa Labsin takana on",
    kuvaus: `Kuka Kulppa Labsin takana on ja miten täällä tehdään ohjelmia. ${info.nimi}.`,
    polku: "info/", juuri: "../", yritys,
    sisalto: `<div class="leveys info">
  <section class="tekija">
    <div class="muotokuva">${kuva(info.kuva, "../", info.nimi)}</div>
    <div>
      <h1>Kuka täällä koodaa?</h1>
      <p class="johdanto">${linkita(info.johdanto, info.linkit)}</p>
      <div class="napit">
        ${yritys.sahkoposti ? `<a class="nappi" href="mailto:${esc(yritys.sahkoposti)}">Ota yhteyttä</a>
        ` : ""}<a class="nappi reuna" href="${esc(yritys.github)}" rel="me noopener"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="${yritys.githubIkoni}"/></svg>PilcQ GitHubissa</a>
      </div>
    </div>
  </section>
  <div class="tietoa">
${info.osiot.map((o) => `    <section>
      <h2>${esc(o.otsikko)}</h2>
      <p>${linkita(o.teksti, o.linkit).replaceAll("Home Assistant -integraatioita", 'Home Assistant <span class="yhdessa">-integraatioita</span>')}</p>${o.luvut && integraatioita ? lukurivi(integraatioita, sovelluksia, luvut, tahdet, yritys.github) : ""}${o.merkit ? merkkirivi(merkit) : ""}
    </section>`).join("\n")}
  </div>
</div>`,
  });
}

export function eiLoydy(yritys) {
  // GitHub Pages näyttää tämän missä tahansa osoitteessa, joten linkit ovat täysiä osoitteita.
  return sivu({
    otsikko: "Sivua ei löytynyt – Kulppa Labs", kuvaus: "Sivua ei löytynyt.", polku: "", juuri: new URL(yritys.osoite).pathname, yritys,
    sisalto: `<div class="leveys integraatiot">
  <h1>Sivua ei löytynyt</h1>
  <p class="johdanto">Osoite on voinut muuttua. Kaikki projektit löytyvät etusivulta.</p>
  <a class="nappi" href="${new URL(yritys.osoite).pathname}">Etusivulle</a>
</div>`,
  });
}

export function ohjaus(kohde) {
  // Lyhyt osoite ohjaa sovellukseen. Selain siirtyy heti; linkki on varalla.
  const k = esc(kohde);
  return `<!DOCTYPE html>
<html lang="fi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; base-uri 'none'; form-action 'none'">
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=${k}">
<link rel="canonical" href="${k}">
<title>Siirrytään – Kulppa Labs</title>
</head>
<body>
<p>Siirrytään sovellukseen: <a href="${k}">${k}</a></p>
</body>
</html>
`;
}
