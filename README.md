# Kulppa Labs

Kulppa Labsin kotisivut: Home Assistant -integraatiot, puhelinsovellukset sekä konsultointi ja projektit.

![Kulppa Labs](public/jako.jpg)

## Sisällön muuttaminen

| Mitä | Missä |
|---|---|
| Integraatiot ja sovellukset (nimi, kysymys, teksti, linkki, kuva) | `content/projektit.json` |
| Some-linkit, sähköposti, yritysmuoto, Y-tunnus ja sivuston osoite | `content/yritys.json` |
| Integraatioiden esittelysivut (tekstit, kuvat, ilmoitukset, käyttöönotto) | `content/esittelyt.json` |
| Puhelinsovellusten sivut `/sovellukset/<polku>/` | `content/sovellukset.json` |
| Info-sivun tekstit ja kuva | `content/info.json` |
| Lyhyet osoitteet sovelluksiin (`www.kulppalabs.fi/antell/`) | `content/oikopolut.json` |
| Kuvat (WebP) | `public/kuvat/` |
| Tekstit ja rakenne | `src/sivut.js` |
| Ulkoasu | `src/tyyli.css` |

**Uusi integraatio:** lisää kansioon `public/kuvat/` kuva ja kuvake (`ikoni-<id>.webp`, 108 × 108 px) ja projekti tiedostoon `content/projektit.json`. `rengas` kertoo pisteen
paikan etusivulla: `kerros` on 1–3 (3 on uloin) ja `kulma` asteina (0 = oikealla, 90 = alhaalla). Testi kertoo, jos piste osuu
toisen päälle.

**Esittelysivu:** jokaisella integraatiolla on oma sivu `/home-assistant/<id>/`. Kirjoita se tavalliselle kävijälle tiedostoon
`content/esittelyt.json` ja lisää kuvat nimellä `esittely-….webp`. Kuvissa on vain esimerkkitietoja. Jos integraatiolla on
puhelinsovellus, sovelluksen `integraatio`-kenttä (`content/projektit.json`) tuo sen itsestään kohtaan *Näin saat sen käyttöön*.

**Hakukoneet:** jokaisella sivulla on oma otsikko ja kuvaus (`haku` tiedostoissa `esittelyt.json` ja `sovellukset.json`): otsikko
enintään 62 merkkiä, ja siinä on sana, jolla ihmiset hakevat. Uudelle integraatiolle ja sovellukselle tehdään jakokuva:
`npm run build && python3 src/jakokuvat.py <id>`. `robots.txt` ja sivukartta syntyvät koonnissa.

**Ota yhteyttä** -nappi avaa sähköpostin, ja osoite näkyy myös alareunassa. Jos `sahkoposti` on tyhjä (`null`), nappi vie GitHubiin. Yritysmuoto ja Y-tunnus näkyvät alareunassa, kun ne on täytetty.

**GitHub-luvut:** integraatiosivun versiot, päivät, tähdet ja lataukset haetaan GitHubista jokaisessa julkaisussa ja 6
tunnin välein (`npm run luvut`). Tähdet näkyvät 10:stä ja lataukset 100:sta ylöspäin; rajat ovat tiedostossa `src/luvut.js`.
Integraatioiden määrä ja latausten summa näkyvät myös Info-sivulla,
samoin kaikkien julkisten PilcQ-repojen (ei forkkien) tähtien summa (`content/tahdet.json`), linkkinä GitHub-profiiliin. Aktiiviset asennukset (`domain` tiedostossa
`content/projektit.json`) tulevat Home Assistantin tilastosta, ja ne ilmestyvät Info-sivulle itsestään 10:stä ylöspäin. Tilastossa
ovat vain Marketplacen oletusluettelon integraatiot. Yhteissumman vieressä on uusimpien versioiden osuus, joka alkaa nollasta, kun integraatiosta julkaistaan uusi versio.
Kävijän selain ei ota yhteyttä GitHubiin. Jos GitHub ei vastaa, julkaisu keskeytyy ja edellinen sivu jää voimaan. GitHub
pysäyttää ajastuksen, jos repoon ei tule muutoksia 60 päivään: **Actions → Sivusto → Enable workflow**.

**GitHub-merkit:** Info-sivun merkit (Achievements) luetaan julkiselta profiilisivulta jokaisessa julkaisussa ja 6
tunnin välein (`npm run merkit`), ja kuvat tallennetaan omalle sivustolle. Uusi merkki ja noussut taso tulevat näkyviin itsestään.
GitHubilla ei ole merkeille rajapintaa. Jos haku ei onnistu, käytetään sivustolla jo olevia merkkejä ja ajoon tulee varoitus.

## Julkaisu

1. Muuta repo julkiseksi (ilmaisella GitHub-tilillä Pages vaatii sen).
2. **Settings → Pages → Source: GitHub Actions**.
3. **Actions → Sivusto → Run workflow**. Sen jälkeen jokainen muutos `main`-haarassa julkaistaan itsestään.

Sivusto on osoitteessa **https://www.kulppalabs.fi/**. Osoite on tiedostossa `content/yritys.json` ja kohdassa **Settings → Pages →
Custom domain**. Verkkotunnuksen nimipalvelu (Louhi) ohjaa nimen `www` CNAME-tietueella osoitteeseen `pilcq.github.io`.

## Kehitys

```bash
npm run build   # sivut kansioon dist/
npm test        # kokoaa ja testaa
npm run dev     # katsele selaimessa
```

Sivuilla ei ole evästeitä, seurantaa eikä ulkopuolisia fontteja tai skriptejä.

## Merkki

Logo on `public/logo.svg`. Värit: Deep Abyss `#0A111E`, Arctic Teal `#00D8C0`, Glacier Blue `#00A6FF`, Deep Water `#133355`,
Pure Ice `#FFFFFF`. Fontit: Montserrat (otsikot) ja Barlow (teksti), molemmat SIL Open Font License.
Some-palvelujen kuvakkeet: Simple Icons (CC0), tiedostossa `content/ikonit.json`.

© Kulppa Labs. Logo, tekstit ja kuvat eivät ole vapaasti käytettävissä.
