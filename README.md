# Stara Mehana „Kosmaj“

Sajt restorana — jelovnik, galerija i koncept poručivanja.

## Pokretanje

```bash
npm ci
npx vite
```

Produkcijska verzija: `npm run build` (izlaz u `dist/`).

Sajt: https://stara-mehana-kosmaj.sharpsole4096.chatgpt.site

Fotografije jela su generisane ilustracije, a izvori autentičnih fotografija navedeni su u `venue-image-sources.json`.

Poručivanje i rezervacije su demonstracione funkcije.

## Galerija sa Google profila

Galerija se čita iz `public/gallery.json`. Bez podešavanja prikazuje fotografije
iz `public/restaurant/`.

Za automatsko osvežavanje sa Google Business profila:

1. U Google Cloud konzoli uključi **Places API (New)** i napravi API ključ.
2. U repozitorijumu dodaj tajnu `GOOGLE_MAPS_API_KEY`
   (Settings -> Secrets and variables -> Actions).
3. Po potrebi dodaj promenljivu `PLACE_ID` (podrazumevano je Place ID
   Stare Mehane).

Workflow `.github/workflows/galerija.yml` se pokreće ponedeljkom i ručno
(Actions -> Run workflow). Povlači do 12 fotografija, upisuje ih u
`public/restaurant/google/`, osvežava `gallery.json` sa obaveznim navođenjem
autora i objavljuje novi build.

Bez ključa workflow ne menja ništa i galerija ostaje kakva jeste.

## Tema

Sajt prati sistemsku svetlu/tamnu temu, a prekidač u zaglavlju pamti izbor
u `localStorage`.

