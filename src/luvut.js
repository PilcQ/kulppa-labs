// GitHub-luvut integraatioiden kortteihin: mitä lasketaan ja milloin luku näytetään.

/** Pieni luku ei kerro kävijälle mitään, joten se näytetään vasta näistä rajoista ylöspäin. */
export const RAJAT = { tahdet: 10, lataukset: 100, asennukset: 10 };

export const repo = (linkki) => linkki.match(/^https:\/\/github\.com\/([\w.-]+\/[\w.-]+?)\/?$/)?.[1];

const zipLataukset = (julkaisut) =>
  julkaisut.flatMap((j) => j.assets).filter((t) => t.name.endsWith(".zip")).reduce((n, t) => n + t.download_count, 0);

/** Repon tiedoista ja julkaisuista vain se, mitä sivu tarvitsee. Lataukset ovat zip-pakettien latauskertoja kaikista versioista,
    uusimmanLataukset vain uusimmasta valmiista julkaisusta. */
export function tiivista(tiedot, julkaisut) {
  const julkiset = julkaisut.filter((j) => !j.draft);
  const uusin = julkiset.filter((j) => !j.prerelease).sort((a, b) => b.published_at.localeCompare(a.published_at))[0];
  return {
    tahdet: tiedot.stargazers_count,
    lataukset: zipLataukset(julkiset),
    uusimmanLataukset: uusin ? zipLataukset([uusin]) : 0,
    ...(uusin && { versio: uusin.tag_name.replace(/^v/, ""), julkaistu: uusin.published_at }),
  };
}

/** Kaikkien integraatioiden lataukset yhteensä. Sama luku integraatiosivulle ja Info-sivulle. */
export const latauksiaYhteensa = (luvut) => Object.values(luvut).reduce((n, l) => n + l.lataukset, 0);

/** Aktiiviset asennukset Home Assistantin omasta tilastosta. Siinä ovat vain Marketplacen oletusluettelon integraatiot
    ja kodit, jotka jakavat käyttötiedot. Puuttuva integraatio ei siis tarkoita nollaa, ja lukua ei silloin ole. */
export const asennukset = (tilasto, domain) => tilasto?.[domain]?.total;
export const asennuksiaYhteensa = (luvut) => Object.values(luvut).reduce((n, l) => n + (l.asennukset ?? 0), 0);

/** Onko repo Marketplacen oletusluettelossa, eli löytyykö se haulla ilman omaa repositoriolisäystä. */
export const marketplacessa = (luettelo, nimi) => luettelo?.some((r) => r.toLowerCase() === nimi.toLowerCase()) ?? false;

/** Kaikkien julkisten repojen tähdet yhteensä. Forkit jäävät pois, koska ne eivät ole omia töitä. */
export const tahtiaYhteensa = (repot) => repot.filter((r) => !r.fork).reduce((n, r) => n + r.stargazers_count, 0);

export const numero = (n) => n.toLocaleString("fi-FI");
export const paiva = (aika) => new Intl.DateTimeFormat("fi-FI", { timeZone: "Europe/Helsinki" }).format(new Date(aika));
