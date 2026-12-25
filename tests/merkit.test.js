import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { lueMerkit } from "../src/merkit.js";
import { infosivu } from "../src/sivut.js";

const kuva = (n) => `https://github.githubassets.com/assets/${n}.png`;
const merkki = (id, nimi, tiedosto, taso = "") => `<a href="/PilcQ?achievement=${id}&amp;tab=achievements" class="x">
  <img src="${kuva(tiedosto)}" width="64" alt="Achievement: ${nimi}" class="achievement-badge-sidebar">${taso && `<span class="Label">${taso}</span>`}</a>`;
const lista = merkki("yolo", "YOLO", "yolo-default-1") + merkki("pull-shark", "Pull Shark", "pull-shark-silver-2", "x3");

const json = (f) => JSON.parse(readFileSync(f, "utf8"));
const sivu = (merkit) => infosivu(json("content/info.json"), { ...json("content/yritys.json"), some: [], githubIkoni: "M0 0" }, { merkit });

test("merkit luetaan profiilisivulta kerran, tasoineen", () => {
  assert.deepEqual(lueMerkit(`<p>${lista}</p><a href="/x">muu</a><p>${lista}</p>`), [
    { nimi: "YOLO", tiedosto: "yolo.png", kuva: kuva("yolo-default-1") },
    { nimi: "Pull Shark", taso: "x3", tiedosto: "pull-shark.png", kuva: kuva("pull-shark-silver-2") },
  ]);
  assert.deepEqual(lueMerkit("<html></html>"), []);
});

test("kuva otetaan vain GitHubin omasta osoitteesta", () => {
  assert.deepEqual(lueMerkit(lista.replaceAll("github.githubassets.com", "example.com")), []);
});

test("Info-sivu näyttää haetut merkit, ja ilman niitä rivi jää pois", () => {
  const html = sivu([{ nimi: "Uusi & hieno", taso: "x2", tiedosto: "uusi.png" }]);
  assert.match(html, /merkit\/uusi\.png" alt="Uusi &amp; hieno, x2"/);
  assert.doesNotMatch(sivu([]), /class="merkit"/);
});

test("Info-sivulta pääsee GitHub-profiiliin", () => {
  assert.equal(sivu([]).match(/<a [^>]*href="https:\/\/github\.com\/PilcQ"/g)?.length, 2);
});
