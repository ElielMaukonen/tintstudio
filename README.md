# tintstudio.fi

Pelkkää HTML:ää, CSS:ää ja JavaScriptiä. Ei kehyksiä eikä build-vaihetta.

## Tiedostot
- `index.html`: etusivu ja kaikki osiot
- `css/style.css`: ulkoasu. Värit ovat tiedoston alussa (`:root`).
- `js/config.js`: **yritystiedot, varauslinkki, somelinkit, kartan sijainti ja lomakkeen avain**. Muuta näitä ensin.
- `js/main.js`: tummennusvalitsin (`LEVELS`-lista), kartta, lomake ja valikko
- `tietosuoja.html`, `evasteet.html`, `kayttoehdot.html`: lakisivut (pohjat)
- `assets/`: logo ja kuvat

Kohdat, jotka on vielä täytettävä, on merkitty sanalla `TODO`. Etsi ne editorin haulla.

## Esikatselu omalla koneella
Avaa `index.html` selaimessa tai aja `python3 -m http.server` ja mene osoitteeseen http://localhost:8000.

## Julkaisu (GitHub Pages, ilmainen)
Sivu julkaistaan GitHub-reposta. Jokainen muutos, joka viedään `main`-haaraan, päivittyy sivulle minuutissa.

1. Muokkaa tiedostoja ja vie muutokset GitHubiin (`git add -A`, `git commit -m "..."`, `git push`) tai muokkaa suoraan GitHubin selainnäkymässä.
2. Asetukset: repo → Settings → Pages → Source: *Deploy from a branch*, haara `main`, kansio `/ (root)`.

### Oma domain tintstudio.fi
1. Repo → Settings → Pages → Custom domain: `tintstudio.fi` → Save. (Tämä luo tiedoston `CNAME`.)
2. Domainin DNS-asetuksiin (domainin myyjän hallintapaneelissa):
   - `A`-tietueet juurelle (`@`): `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME`-tietue `www` → `elielmaukonen.github.io`
3. Kun DNS on päivittynyt (yleensä alle tunti, joskus vuorokausi), ruksaa **Enforce HTTPS**.

## Lomake
Luo ilmainen avain osoitteessa web3forms.com asiakkaan sähköpostilla ja liitä se `js/config.js`:n kenttään `lomakeAvain`.

## Kuvat
Tallenna kuvat muodossa `.webp`, enintään noin 1600 px leveinä, kansioon `assets/tyot/`. Korvaa `index.html`:n `.ph`-ruudut `<img>`-tageilla.
