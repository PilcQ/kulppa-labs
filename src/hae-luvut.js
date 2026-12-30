// Hakee integraatioiden tähdet, lataukset ja versiot GitHubista tiedostoon content/luvut.json.
// Ajetaan julkaisussa ennen kokoamista, joten kävijän selain ei ota yhteyttä GitHubiin.
import { readFileSync, writeFileSync } from "node:fs";
import { setTimeout as odota } from "node:timers/promises";
import { asennukset, asennuksiaYhteensa, marketplacessa, repo, tahtiaYhteensa, tiivista } from "./luvut.js";

const avain = process.env.GITHUB_TOKEN;

async function hae(polku) {
  for (let yritys = 1; ; yritys++) {
    try {
      const v = await fetch(`https://api.github.com/${polku}`, {
        headers: { accept: "application/vnd.github+json", "user-agent": "kulppa-labs", ...(avain && { authorization: `Bearer ${avain}` }) },
        signal: AbortSignal.timeout(20_000),
      });
      if (v.status === 404) return null;
      if (!v.ok) throw new Error(`${polku}: HTTP ${v.status}`);
      return await v.json();
    } catch (virhe) {
      // Jos GitHub ei vastaa, julkaisu keskeytyy ja edellinen sivu jää voimaan.
      if (yritys === 3) throw virhe;
      await odota(yritys * 3000);
    }
  }
}

async function julkaisut(nimi) {
  const kaikki = [];
  for (let s = 1; ; s++) {
    const osa = (await hae(`repos/${nimi}/releases?per_page=100&page=${s}`)) ?? [];
    kaikki.push(...osa);
    if (osa.length < 100) return kaikki;
  }
}

async function omatRepot(tunnus) {
  const kaikki = [];
  for (let s = 1; ; s++) {
    const osa = (await hae(`users/${tunnus}/repos?type=owner&per_page=100&page=${s}`)) ?? [];
    kaikki.push(...osa);
    if (osa.length < 100) return kaikki;
  }
}

/** Home Assistantin tilasto kaikista integraatioista. Ilman sitä sivu julkaistaan ilman asennusten määrää. */
async function tilasto() {
  try {
    const v = await fetch("https://analytics.home-assistant.io/custom_integrations.json", { headers: { "user-agent": "kulppa-labs" }, signal: AbortSignal.timeout(30_000) });
    if (!v.ok) throw new Error(`HTTP ${v.status}`);
    return await v.json();
  } catch (virhe) {
    console.warn(`::warning::Asennusten määrää ei saatu (${virhe.message})`);
    return null;
  }
}

/** Marketplacen oletusluettelo. Ilman sitä sivu julkaistaan ilman Marketplace-merkintöjä. */
async function oletusluettelo() {
  try {
    const v = await fetch("https://raw.githubusercontent.com/hacs/default/master/integration", { headers: { "user-agent": "kulppa-labs" }, signal: AbortSignal.timeout(30_000) });
    if (!v.ok) throw new Error(`HTTP ${v.status}`);
    return await v.json();
  } catch (virhe) {
    console.warn(`::warning::Marketplacen luetteloa ei saatu (${virhe.message})`);
    return null;
  }
}

const { integraatiot } = JSON.parse(readFileSync("content/projektit.json", "utf8"));
const luvut = {};
const kaikkiAsennukset = await tilasto();
const luettelo = await oletusluettelo();
for (const p of integraatiot) {
  const nimi = repo(p.linkki);
  const tiedot = nimi && (await hae(`repos/${nimi}`));
  if (!tiedot) { console.warn(`::warning::${p.nimi}: repoa ei löydy, kortti jää ilman lukuja`); continue; }
  luvut[p.id] = tiivista(tiedot, await julkaisut(nimi));
  const n = asennukset(kaikkiAsennukset, p.domain);
  if (n !== undefined) luvut[p.id].asennukset = n;
  if (marketplacessa(luettelo, nimi)) luvut[p.id].marketplace = true;
  const { tahdet, lataukset, uusimmanLataukset, versio } = luvut[p.id];
  console.log(`${p.nimi}: ${versio ?? "ei julkaisua"}, tähtiä ${tahdet}, latauksia ${lataukset}, uusimmalla ${uusimmanLataukset}`);
}
console.log(`Home Assistantin tilastossa ${Object.values(luvut).filter((l) => l.asennukset !== undefined).length}/${integraatiot.length} integraatiota (tilastossa kaikkiaan ${Object.keys(kaikkiAsennukset ?? {}).length}), asennuksia ${asennuksiaYhteensa(luvut)}`);
console.log(`Marketplacen oletusluettelossa ${Object.values(luvut).filter((l) => l.marketplace).length}/${integraatiot.length}`);
writeFileSync("content/luvut.json", `${JSON.stringify(luvut, null, 2)}\n`);

const { github } = JSON.parse(readFileSync("content/yritys.json", "utf8"));
const tahdet = tahtiaYhteensa(await omatRepot(new URL(github).pathname.slice(1)));
console.log(`Tähtiä kaikissa julkisissa repoissa yhteensä ${tahdet}`);
writeFileSync("content/tahdet.json", `${JSON.stringify({ tahdet })}\n`);
