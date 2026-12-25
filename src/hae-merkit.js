// Hakee GitHub-merkit profiilisivulta kansioon public/merkit/. Ajetaan julkaisussa ennen kokoamista,
// joten kävijän selain ei ota yhteyttä GitHubiin.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { lueMerkit } from "./merkit.js";

const { github, osoite } = JSON.parse(readFileSync("content/yritys.json", "utf8"));
const KANSIO = "public/merkit";

async function hae(url) {
  const v = await fetch(url, { headers: { "user-agent": "kulppa-labs", "accept-language": "en" }, signal: AbortSignal.timeout(20_000) });
  if (!v.ok) throw new Error(`${url}: HTTP ${v.status}`);
  return v;
}

async function kuva(url) {
  const b = Buffer.from(await (await hae(url)).arrayBuffer());
  if (b.subarray(1, 4).toString() !== "PNG") throw new Error(`${url}: ei ole PNG-kuva`);
  return b;
}

async function githubista() {
  const merkit = lueMerkit(await (await hae(github)).text());
  if (!merkit.length) throw new Error("profiilisivulta ei löytynyt merkkejä");
  return Promise.all(merkit.map(async ({ kuva: url, ...m }) => ({ ...m, data: await kuva(url) })));
}

/** Sivustolla jo olevat merkit, jos GitHubin sivu ei vastaa tai sen rakenne on muuttunut. */
async function omaltaSivustolta() {
  const merkit = await (await hae(new URL("merkit/merkit.json", osoite))).json();
  return Promise.all(merkit.filter((m) => /^[a-z0-9-]+\.png$/.test(m.tiedosto))
    .map(async (m) => ({ ...m, data: await kuva(new URL(`merkit/${m.tiedosto}`, osoite)) })));
}

let merkit = [];
try {
  merkit = await githubista();
} catch (virhe) {
  console.warn(`::warning::GitHub-merkkien haku ei onnistunut (${virhe.message}), käytetään sivustolla olevia`);
  try { merkit = await omaltaSivustolta(); } catch (v) { console.warn(`::warning::Sivustollakaan ei ole merkkejä (${v.message}), rivi jää pois`); }
}

rmSync(KANSIO, { recursive: true, force: true });
mkdirSync(KANSIO, { recursive: true });
for (const { tiedosto, data } of merkit) writeFileSync(`${KANSIO}/${tiedosto}`, data);
writeFileSync(`${KANSIO}/merkit.json`, `${JSON.stringify(merkit.map(({ data, ...m }) => m), null, 2)}\n`);
for (const m of merkit) console.log(`${m.nimi}${m.taso ? ` ${m.taso}` : ""}: ${Math.round(m.data.length / 1024)} kt`);
