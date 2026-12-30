@AGENTS.md

# Ohjeet sivuston muuttamiseen

- **Sääntö: tiedostojen tuoreus.** `src/build.js` lisää jokaisen tyylin, koodin, kuvan ja fontin osoitteeseen version sen
  sisällöstä (`?v=…`), jotta uusi sivu ei saa rinnalleen vanhaa tiedostoa selaimen muistista. `tests/sivusto.test.js` estää
  julkaisun, jos sääntö rikkoutuu. Testiä ei poisteta eikä ohiteta.
- Sisältö on kansiossa `content/`, ei koodissa. Sivuille ei jätetä täytetekstiä.
- Ei evästeitä, seurantaa eikä ulkopuolisia palveluita. Content-Security-Policy sallii vain omat tiedostot, joten
  rivityylejä (`style="…"`) ei käytetä.
- Jokaisella integraatiolla on esittelysivu tavalliselle kävijälle (`content/esittelyt.json`). Jos integraatiolla on myös
  puhelinsovellus, se mainitaan kohdassa *Näin saat sen käyttöön*.
- Muutokset: haara, pull request ja squash-yhdistäminen. `npm test` ensin.
- Tarkista ulkoasu leveyksillä 320, 390, 820 ja 1280 px sekä ilman JavaScriptiä.
