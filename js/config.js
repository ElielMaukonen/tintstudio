/* ============================================================
   TINT STUDIO – ASETUKSET
   Muuta tietoja täältä. Ne päivittyvät koko sivustolle.
   ============================================================ */
window.TINT = {
  yritys:   "TintStudio Automotive",  // virallinen nimi (YTJ)
  ytunnus:  "3588980-7",
  osoite:   "Uutiskuja 1 A 26, 01770 Vantaa", // käyntiosoite (postiosoite: Koverrinpolku 6, 01650 Vantaa)
  puhelin:  "+358 40 000 0000",       // TODO
  email:    "info@tintstudio.fi",     // TODO
  aukiolo:  "Ma–Pe 9–17 · Ajanvarauksella", // TODO
  // Kalentio: yrityksen tunnus on osoitteen loppuosa, esim. kalentio.fi/tintstudio -> "tintstudio"
  kalentioTunnus: "tintstudio-automotive",
  // Palveluiden id:t Kalentiosta. Kun id on annettu, nappi avaa varauksen suoraan tällä palvelulla.
  // Jätä tyhjäksi, niin asiakas valitsee palvelun itse.
  kalentioPalvelut: { takalasit: "", kokoAuto: "", pesu: "" },
  instagram:"https://instagram.com/",  // TODO
  tiktok:   "https://tiktok.com/",     // TODO
  // Kartan sijainti (lat, lon) – OpenStreetMap
  kartta:   { lat: 60.2900, lon: 24.8572, zoom: 16 }, // Uutiskuja 1, Vantaa
  // Lomakkeen vastaanotto: luo ilmainen avain osoitteessa web3forms.com
  // Työt-osion kuvat. Lisää kuva kansioon assets/tyot/ ja rivi tähän, esim.
  // { kuva: "assets/tyot/audi-a4.webp", auto: "Audi A4", savy: "20 %" },
  tyot: [],
  lomakeAvain: "7d2a84cb-7ed3-4b8b-b4f0-fc58a5dd0afc"
};
