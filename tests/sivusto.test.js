import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import { test } from "node:test";

const sivut = ["index.html", "home-assistant/index.html", ...Object.keys(JSON.parse(readFileSync("content/esittelyt.json", "utf8"))).map((id) => `home-assistant/${id}/index.html`), ...Object.values(JSON.parse(readFileSync("content/sovellukset.json", "utf8"))).map((s) => `sovellukset/${s.polku}/index.html`), "info/index.html", "404.html"];
const lue = (f) => readFileSync(`dist/${f}`, "utf8");
const projektit = JSON.parse(readFileSync("content/projektit.json", "utf8"));
const yritys = JSON.parse(readFileSync("content/yritys.json", "utf8"));
const juuri = new URL(yritys.osoite).pathname;

test("jokainen sisäinen linkki ja tiedosto on olemassa", () => {
  for (const s of sivut) {
    for (const [, osoite] of lue(s).matchAll(/(?:href|src|data-kuva)="([^"]+)"/g)) {
      if (/^(https?:|mailto:)/.test(osoite)) continue;
      const [polku, ankkuri] = osoite.split("#").map((x) => x.split("?")[0]);
      let kohde = polku.startsWith(juuri) ? polku.slice(juuri.length) : polku ? normalize(join(dirname(s), polku)) : s;
      if (kohde === "" || kohde === "." || kohde === "./" || kohde.endsWith("/")) kohde = join(kohde, "index.html");
      assert.ok(existsSync(`dist/${kohde}`), `${s}: ${osoite}`);
      if (ankkuri) assert.match(lue(kohde), new RegExp(`id="${ankkuri}"`), `${s}: ${osoite}`);
    }
  }
});

test("SÄÄNTÖ: tiedostojen tuoreus, jokaisella tyylillä, koodilla ja kuvalla on versio", () => {
  for (const s of sivut) {
    for (const [, osoite] of lue(s).matchAll(/(?:href|src|data-kuva)="([^"]+\.(?:css|js|svg|webp|png|woff2)[^"]*)"/g)) {
      assert.match(osoite, /\?v=[0-9a-f]{8}$/, `${s}: ${osoite}`);
    }
  }
  for (const [, osoite] of lue("tyyli.css").matchAll(/url\(([^)]+)\)/g)) assert.match(osoite, /\?v=[0-9a-f]{8}$/);
});

test("kaikki projektit ovat mukana molemmilla sivuilla", () => {
  for (const p of projektit.integraatiot) {
    assert.ok(lue("index.html").includes(`data-nimi="${p.nimi}"`), p.nimi);
    assert.ok(lue("home-assistant/index.html").includes(`href="${p.linkki}"`), p.nimi);
    assert.ok(p.kysymys.endsWith("?") && p.teksti.endsWith("."), p.nimi);
  }
});

test("pisteet eivät ole päällekkäin", () => {
  const paikat = [...lue("tyyli.css").matchAll(/^\.p-([\w-]+) \{ left: ([\d.]+)%; top: ([\d.]+)%/gm)].map(([, id, x, y]) => [id, +x, +y]);
  assert.equal(paikat.length, projektit.integraatiot.length + projektit.sovellukset.length);
  for (const [a, x1, y1] of paikat) for (const [b, x2, y2] of paikat) if (a !== b) assert.ok(Math.hypot(x1 - x2, y1 - y2) > 13, `${a} ja ${b}`);
});

test("sivuilla ei ole täytetekstiä eikä tyhjiä linkkejä", () => {
  for (const s of sivut) {
    assert.doesNotMatch(lue(s), /\[[A-ZÅÄÖ -]{4,}\]|esimerkki\.fi|\bundefined\b|\bnull\b|href=""/, s);
    assert.match(lue(s), /<html lang="fi">/);
    assert.equal([...lue(s).matchAll(/<h1/g)].length, 1);
  }
});

test("käyttämättömiä kuvia ei julkaista", () => {
  const kaikki = sivut.map(lue).join("");
  for (const f of readdirSync("public/kuvat")) assert.ok(kaikki.includes(f), f);
});

test("Info-sivun linkit löytyvät esittelytekstistä", () => {
  const info = JSON.parse(readFileSync("content/info.json", "utf8"));
  for (const [nimi, osoite] of Object.entries(info.linkit)) assert.ok(lue("info/index.html").includes(`href="${osoite}">${nimi}</a>`), nimi);
});

test("some-linkit kuvakkeineen ovat jokaisella sivulla", () => {
  const ikonit = JSON.parse(readFileSync("content/ikonit.json", "utf8"));
  for (const s of yritys.some) {
    assert.ok(ikonit[s.ikoni], s.nimi);
    for (const sivu of sivut) assert.ok(lue(sivu).includes(`href="${s.linkki}" title="${s.nimi}" aria-label="${s.nimi}"`), s.nimi);
  }
});

test("jokaisella integraatiolla on kuvake nimen edessä", () => {
  const { integraatiot } = JSON.parse(readFileSync("content/projektit.json", "utf8"));
  for (const p of integraatiot) {
    assert.ok(readFileSync(`dist/kuvat/ikoni-${p.id}.webp`).length > 0, p.nimi);
    assert.ok(lue("home-assistant/index.html").includes(`kuvat/ikoni-${p.id}.webp?v=`), p.nimi);
  }
});

test("jokaisella integraatiolla on esittelysivu, joka mainitsee myös puhelinsovelluksen", () => {
  const lista = lue("home-assistant/index.html");
  for (const p of projektit.integraatiot) {
    const sivu = lue(`home-assistant/${p.id}/index.html`);
    assert.ok(sivu.includes(p.kysymys) && sivu.includes(`${p.linkki}#`), p.nimi);
    assert.ok(lista.includes(`href="./${p.id}/"`), p.nimi);
    const s = projektit.sovellukset.find((x) => x.integraatio === p.id);
    if (s) assert.ok(sivu.includes(`href="${s.linkki}"`), `${p.nimi}: ${s.nimi}`);
  }
  for (const s of projektit.sovellukset) if (s.integraatio) assert.ok(projektit.integraatiot.some((p) => p.id === s.integraatio), s.nimi);
});

test("SÄÄNTÖ: nimi kirjoitetaan yhteen, KulppaLabs", () => {
  for (const s of sivut) assert.doesNotMatch(lue(s), /kulppa(?:\s|&nbsp;)+labs/i, s);
});

test("hakukoneet: oma otsikko, kuvaus, jakokuva ja sivukartta jokaisella sivulla", () => {
  const nahdyt = new Set();
  const kartta = lue("sitemap.xml");
  for (const s of sivut.filter((x) => x !== "404.html")) {
    const html = lue(s), hae = (re) => html.match(re)?.[1] ?? "";
    const otsikko = hae(/<title>(.*)<\/title>/), kuvaus = hae(/name="description" content="([^"]*)"/), jako = hae(/og:image" content="([^"]*)"/), osoite = hae(/rel="canonical" href="([^"]*)"/);
    assert.ok(otsikko.length > 20 && otsikko.length <= 62, `${s}: ${otsikko.length} ${otsikko}`);
    assert.ok(kuvaus.length > 60 && kuvaus.length <= 170, `${s}: ${kuvaus.length}`);
    assert.ok(!nahdyt.has(otsikko) && !nahdyt.has(kuvaus), s);
    nahdyt.add(otsikko).add(kuvaus);
    assert.ok(existsSync(`dist/${new URL(jako).pathname.slice(1)}`), `${s}: ${jako}`);
    assert.ok(kartta.includes(`<loc>${osoite}</loc>`), s);
    assert.doesNotMatch(html, /noindex/);
    for (const [, data] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)) assert.equal(JSON.parse(data)["@context"], "https://schema.org");
  }
  assert.match(lue("robots.txt"), /^User-agent: \*\nAllow: \/\n\nSitemap: https:/);
});

test("lyhyet osoitteet ohjaavat sovelluksiin", () => {
  const oikopolut = JSON.parse(readFileSync("content/oikopolut.json", "utf8"));
  assert.ok(oikopolut.antell);
  for (const [polku, kohde] of Object.entries(oikopolut)) {
    assert.match(polku, /^[a-z0-9-]+$/);
    assert.match(kohde, /^https:\/\//);
    const html = lue(`${polku}/index.html`);
    assert.ok(html.includes(`<meta http-equiv="refresh" content="0; url=${kohde}">`), polku);
    assert.ok(html.includes(`href="${kohde}"`), polku);
  }
});

test("puhelimessa on sama valikko kuin leveällä näytöllä, ja etusivu nimeää sovellukset", () => {
  for (const s of sivut) {
    const [levea, puhelin] = [...lue(s).matchAll(/<nav[^>]*aria-label="Päävalikko">([\s\S]*?)<\/nav>/g)].map((m) => m[1].trim());
    assert.ok(levea && levea === puhelin, s);
    assert.match(lue(s), /<details class="valikko">/);
  }
  const pika = lue("index.html").match(/<nav class="pikalinkit"[\s\S]*?<\/nav>/)[0];
  for (const x of projektit.sovellukset) assert.ok(pika.includes(x.nimi), x.nimi);
});

test("Suorat linkit nollavikaohjeeseen toimivat", () => {
  const sivu = readFileSync("dist/home-assistant/sahkotaulu/index.html", "utf8");
  for (const id of ["nollavika", "jannitekortti"]) assert.equal(sivu.split(`id="${id}"`).length, 2, id);
});
