import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { asennukset, asennuksiaYhteensa, marketplacessa, paiva, repo, tahtiaYhteensa, tiivista } from "../src/luvut.js";
import { infosivu, integraatiosivu } from "../src/sivut.js";

const projektit = JSON.parse(readFileSync("content/projektit.json", "utf8"));
const yritys = { ...JSON.parse(readFileSync("content/yritys.json", "utf8")), some: [] };
const [a, b] = projektit.integraatiot;
const sivu = (luvut) => integraatiosivu(projektit, yritys, luvut).replaceAll("\u00a0", " ");
const kortti = (html, id) => html.split(`<article id="${id}">`)[1].split("</article>")[0];
const luku = (tahdet, lataukset, uusimmanLataukset = 0) => ({ tahdet, lataukset, uusimmanLataukset, versio: "1.2.3", julkaistu: "2026-12-19T22:30:00Z" });

test("jokaisen integraation linkistä löytyy repo", () => {
  for (const p of projektit.integraatiot) assert.match(repo(p.linkki) ?? "", /^PilcQ\/[\w-]+$/, p.nimi);
});

test("lataukset ovat zip-paketeista, ja versio on uusin valmis julkaisu", () => {
  const j = (tag_name, published_at, n, muut) => ({ tag_name, published_at, assets: [{ name: "x.zip", download_count: n }, { name: "x.js", download_count: 50 }], ...muut });
  assert.deepEqual(tiivista({ stargazers_count: 4 }, [
    j("v2.0.0b1", "2026-12-03T00:00:00Z", 1, { prerelease: true }), j("v1.0.0", "2026-12-01T00:00:00Z", 3), j("v1.1.0", "2026-12-02T00:00:00Z", 5), j("v9", null, 9, { draft: true }),
  ]), { tahdet: 4, lataukset: 9, uusimmanLataukset: 5, versio: "1.1.0", julkaistu: "2026-12-02T00:00:00Z" });
  assert.deepEqual(tiivista({ stargazers_count: 0 }, []), { tahdet: 0, lataukset: 0, uusimmanLataukset: 0 });
});

test("päivä on Suomen aikaa", () => assert.equal(paiva("2026-12-19T22:30:00Z"), "20.12.2026"));

test("pienet luvut jäävät piiloon, versio ja päivä näkyvät", () => {
  const html = sivu({ [a.id]: luku(9, 99) });
  assert.match(kortti(html, a.id), /Versio 1\.2\.3.*20\.12\.2026/s);
  assert.doesNotMatch(kortti(html, a.id), /latausta|★/);
  assert.match(kortti(html, a.id), /☆<\/span> Anna tähti/);
  assert.doesNotMatch(html, /yhteensä|Latausmäärissä/);
});

test("luvut tulevat näkyviin rajasta, ja yhteissumma laskee kaikki", () => {
  const html = sivu({ [a.id]: luku(10, 100, 40), [b.id]: luku(1, 1150, 7) });
  assert.match(kortti(html, a.id), /100 latausta/);
  assert.match(kortti(html, a.id), /★<\/span> 10/);
  assert.match(html, /\d+ integraatiota · yhteensä 1 250 latausta</);
  assert.match(html, /kaikki versiot, myös päivitykset\. Ne eivät siis kerro käyttäjien määrää\./);
});

test("sivu toimii myös ilman lukuja", () => {
  assert.doesNotMatch(sivu({}), /Versio|undefined|NaN/);
});

test("Info-sivulla on integraatioiden määrä ja samat lataukset kuin integraatiosivulla", () => {
  const info = (luvut) => infosivu(JSON.parse(readFileSync("content/info.json", "utf8")), yritys, { integraatioita: 16, sovelluksia: 5, luvut }).replaceAll("\u00a0", " ");
  const html = info({ [a.id]: luku(1, 1100), [b.id]: luku(1, 150) });
  assert.match(html, /<strong>16<\/strong> integraatiota/);
  assert.match(html, /<p class="kaytto">1 250 latausta<\/p>/);
  assert.doesNotMatch(info({ [a.id]: luku(1, 99) }), /latausta/);
});

test("aktiiviset asennukset tulevat Info-sivulle itsestään, kun Home Assistantin tilastossa on niitä", () => {
  const info = (luvut) => infosivu(JSON.parse(readFileSync("content/info.json", "utf8")), yritys, { integraatioita: 16, sovelluksia: 5, luvut }).replaceAll("\u00a0", " ");
  assert.equal(asennukset({ srva: { total: 7, versions: {} } }, "srva"), 7);
  assert.equal(asennukset({}, "srva"), undefined);
  assert.equal(asennukset(null, "srva"), undefined);
  const luvut = { [a.id]: { ...luku(1, 500), asennukset: 1200 }, [b.id]: { ...luku(1, 1), asennukset: 34 }, muu: luku(1, 1) };
  assert.equal(asennuksiaYhteensa(luvut), 1234);
  assert.match(info(luvut), /1 234 käytössä<\/p>/);
  assert.doesNotMatch(info({ [a.id]: { ...luku(1, 500), asennukset: 9 } }), /\d käytössä/);
  assert.doesNotMatch(info({ [a.id]: luku(1, 500) }), /\d käytössä/);
});

test("jokaisella integraatiolla on oma domain asennusten laskemista varten", () => {
  const domainit = projektit.integraatiot.map((p) => p.domain);
  for (const d of domainit) assert.match(d ?? "", /^[a-z][a-z0-9_]+$/);
  assert.equal(new Set(domainit).size, domainit.length);
});

test("Marketplacen luettelossa olevat lasketaan riville ja merkitään korttiin", () => {
  assert.equal(marketplacessa(["PilcQ/ha-antell-lounas"], "pilcq/HA-antell-lounas"), true);
  assert.equal(marketplacessa(["PilcQ/muu"], "PilcQ/ha-antell-lounas"), false);
  assert.equal(marketplacessa(null, "PilcQ/ha-antell-lounas"), false);
  const html = sivu({ [a.id]: { ...luku(1, 500), marketplace: true }, [b.id]: luku(1, 1) });
  assert.match(html, /integraatiota, joista 1 Marketplacen luettelossa · yhteensä 501 latausta</);
  assert.match(kortti(html, a.id), />Marketplacessa</);
  assert.doesNotMatch(kortti(html, b.id), /Marketplacessa/);
  assert.doesNotMatch(sivu({ [a.id]: luku(1, 500) }), /Marketplace(ssa|n luettelossa)/);
});

test("Info-sivulla ovat isoina integraatiot, Marketplacessa olevat ja puhelinsovellukset", () => {
  const info = (luvut) => infosivu(JSON.parse(readFileSync("content/info.json", "utf8")), yritys, { integraatioita: 16, sovelluksia: 5, luvut });
  const html = info({ [a.id]: { ...luku(1, 1), marketplace: true } });
  assert.match(html, /<strong>16<\/strong> integraatiota[\s\S]*<strong>1<\/strong> Marketplacessa[\s\S]*<strong>5<\/strong> puhelin&shy;sovellusta/);
  assert.doesNotMatch(info({}), /<\/strong> Marketplacessa|class="kaytto"/);
});

test("Info-sivulla on kaikkien omien repojen tähtien summa rajasta ylöspäin", () => {
  assert.equal(tahtiaYhteensa([{ stargazers_count: 20 }, { stargazers_count: 5 }, { stargazers_count: 99, fork: true }]), 25);
  const info = (tahdet) => infosivu(JSON.parse(readFileSync("content/info.json", "utf8")), yritys, { integraatioita: 16, sovelluksia: 5, tahdet });
  assert.match(info(25), /<span><span aria-hidden="true">★<\/span> 25 tähteä GitHubissa<\/span>/);
  assert.doesNotMatch(info(25), /<a [^>]*>[^<]*<span aria-hidden="true">★/);
  assert.doesNotMatch(info(9), /tähteä GitHubissa/);
});
