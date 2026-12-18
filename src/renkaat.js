// Etusivun renkaat: piste vaihtaa esittelyn.
const esittely = document.getElementById("esittely");
const pisteet = [...document.querySelectorAll("#renkaat button")];
const [kuvalaatikko, sisalto] = esittely.children;
const kuva = kuvalaatikko.querySelector("img");
const [kysymys, teksti] = sisalto.querySelector("p").children;
const linkki = sisalto.querySelector("a");

function valitse(piste) {
  const d = piste.dataset;
  for (const p of pisteet) p.setAttribute("aria-pressed", String(p === piste));
  kuva.src = d.kuva;
  kuvalaatikko.classList.toggle("kuvake", "kuvake" in d);
  sisalto.querySelector("h2").textContent = d.nimi;
  kysymys.textContent = d.kysymys;
  teksti.textContent = d.teksti;
  linkki.href = d.linkki;
  linkki.textContent = d.linkkiteksti;
}
for (const p of pisteet) p.addEventListener("click", () => valitse(p));
document.documentElement.classList.add("js");

// Kuvat valmiiksi muistiin, kun sivu on muuten ladattu.
addEventListener("load", () => setTimeout(() => pisteet.forEach((p) => (new Image().src = p.dataset.kuva)), 800));
