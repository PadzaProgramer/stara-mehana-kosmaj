// Povlači fotografije sa Google Business profila restorana i upisuje ih u
// public/restaurant/google/ zajedno sa public/gallery.json.
// Potrebno: GOOGLE_MAPS_API_KEY (Places API New) i PLACE_ID.
import {mkdir, writeFile, rm} from 'node:fs/promises';

const KEY = process.env.GOOGLE_MAPS_API_KEY;
const PLACE_ID = process.env.PLACE_ID || 'ChIJZTulHI-wUEcREWHnZKuhJJc';
const MAX = Number(process.env.MAX_PHOTOS || 12);
const OUT_DIR = 'public/restaurant/google';

if (!KEY) {
  console.log('GOOGLE_MAPS_API_KEY nije postavljen — galerija ostaje nepromenjena.');
  process.exit(0);
}

const res = await fetch(`https://places.googleapis.com/v1/places/${PLACE_ID}`, {
  headers: {'X-Goog-Api-Key': KEY, 'X-Goog-FieldMask': 'id,displayName,photos'}
});
if (!res.ok) {
  console.error('Places API greška', res.status, (await res.text()).slice(0, 300));
  process.exit(1);
}
const place = await res.json();
const photos = (place.photos || []).slice(0, MAX);
if (!photos.length) {
  console.log('Profil trenutno nema javnih fotografija — galerija ostaje nepromenjena.');
  process.exit(0);
}

await rm(OUT_DIR, {recursive: true, force: true});
await mkdir(OUT_DIR, {recursive: true});

const out = [];
for (const [i, p] of photos.entries()) {
  const media = await fetch(
    `https://places.googleapis.com/v1/${p.name}/media?maxWidthPx=1400&skipHttpRedirect=true&key=${KEY}`
  );
  if (!media.ok) { console.warn('preskačem fotografiju', i, media.status); continue; }
  const {photoUri} = await media.json();
  const bin = await fetch(photoUri);
  if (!bin.ok) { console.warn('preuzimanje nije uspelo', i); continue; }
  const file = `g${String(i + 1).padStart(2, '0')}.jpg`;
  await writeFile(`${OUT_DIR}/${file}`, Buffer.from(await bin.arrayBuffer()));
  // Google zahteva navođenje autora fotografije
  const author = p.authorAttributions?.[0]?.displayName;
  out.push({
    src: `restaurant/google/${file}`,
    label: `Stara Mehana „Kosmaj“`,
    attribution: author ? `Foto: ${author} / Google` : 'Foto: Google'
  });
}

await writeFile('public/gallery.json', JSON.stringify({
  source: 'google-places',
  placeId: PLACE_ID,
  updated: new Date().toISOString().slice(0, 10),
  photos: out
}, null, 2) + '\n');

console.log(`Preuzeto fotografija: ${out.length}`);
