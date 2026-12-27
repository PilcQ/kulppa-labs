// Etusivun renkaat: piste vaihtaa esittelyn. Esittely vaihtuu myös itsestään, kunnes kävijä valitsee pisteen.
const VAIHTOVALI = 6000; // ms
const renkaat = document.getElementById("renkaat");
const esittely = document.getElementById("esittely");
const pisteet = [...document.querySelectorAll("#renkaat button")];
const [kuvalaatikko, sisalto] = esittely.children;
const kuva = kuvalaatikko.querySelector("img");
const [kysymys, teksti] = sisalto.querySelector("p").children;
const linkki = sisalto.querySelector("a");

function kirjoita(d) {
  sisalto.querySelector("h2").textContent = d.nimi;
  kysymys.textContent = d.kysymys;
  teksti.textContent = d.teksti;
  linkki.href = d.linkki;
  linkki.textContent = d.linkkiteksti;
}
const valittu = () => pisteet.find((p) => p.getAttribute("aria-pressed") === "true");
function valitse(piste) {
  const d = piste.dataset;
  for (const p of pisteet) p.setAttribute("aria-pressed", String(p === piste));
  kuva.src = d.kuva;
  kuvalaatikko.classList.toggle("kuvake", "kuvake" in d);
  kirjoita(d);
}

// Automaattinen vaihto: tauolla osoittimen tai kohdistuksen alla, pois jos kävijä on vähentänyt liikettä.
let ajastin;
let kiertaa = !matchMedia("(prefers-reduced-motion: reduce)").matches;
const tauolla = () => document.hidden || [esittely, renkaat].some((e) => e.matches(":hover, :focus-within"));
function kaynnista() {
  clearInterval(ajastin);
  if (kiertaa) ajastin = setInterval(() => tauolla() || valitse(pisteet[(pisteet.indexOf(valittu()) + 1) % pisteet.length]), VAIHTOVALI);
}
// Tila varataan pisimmän esittelyn mukaan, jotta sivu ei hypi vaihdon aikana.
function varaaTila() {
  if (!kiertaa) return;
  esittely.style.minHeight = "";
  const korkeudet = pisteet.map((p) => (kirjoita(p.dataset), esittely.offsetHeight));
  kirjoita(valittu().dataset);
  esittely.style.minHeight = `${Math.max(...korkeudet)}px`;
}
if (kiertaa) {
  esittely.setAttribute("aria-live", "off"); // ruudunlukija ei keskeydy itsestään vaihtuvaan tekstiin
  for (const e of [esittely, renkaat]) for (const t of ["mouseleave", "focusout"]) e.addEventListener(t, kaynnista);
  document.fonts.ready.then(varaaTila);
  let leveys = innerWidth;
  addEventListener("resize", () => innerWidth !== leveys && ((leveys = innerWidth), varaaTila()));
  kaynnista();
}

for (const p of pisteet)
  p.addEventListener("click", () => {
    kiertaa = false;
    clearInterval(ajastin);
    esittely.setAttribute("aria-live", "polite");
    valitse(p);
  });
// Etusivun osiin vievä valikon linkki ei lataa sivua uudelleen, joten valikko suljetaan täällä.
document.querySelector(".valikko nav").addEventListener("click", (e) => e.target.closest("a") && (document.querySelector(".valikko").open = false));

document.documentElement.classList.add("js");

// Kuvat valmiiksi muistiin, kun sivu on muuten ladattu.
addEventListener("load", () => setTimeout(() => pisteet.forEach((p) => (new Image().src = p.dataset.kuva)), 800));
