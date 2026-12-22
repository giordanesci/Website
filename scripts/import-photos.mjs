// Turns the originals in photos/ into web copies in src/assets/photos/.
// Safe to run again at any time: it only reads photos/, and it never
// overwrites the text files in src/content/photos/.
import { readdir, readFile, writeFile, mkdir, access } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import exifr from 'exifr';

const root = path.resolve(import.meta.dirname, '..');
const SOURCE = path.join(root, 'photos');
const IMAGES = path.join(root, 'src/assets/photos');
const CONTENT = path.join(root, 'src/content/photos');
const LONG_EDGE = 2400;
const AT_ONCE = 4;

const slugify = (name) =>
  path.parse(name).name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const exists = (file) => access(file).then(() => true, () => false);

const stub = `title: TODO
alt: TODO
themes: []
place: TODO
# Which part stays visible when the photo is cropped: across, then down.
focal: 50% 50%
`;

const names = (await readdir(SOURCE)).sort();
const jpgs = names.filter((n) => /\.jpe?g$/i.test(n));
const skipped = names.filter((n) => !jpgs.includes(n));

const bySlug = new Map();
for (const name of jpgs) {
  const slug = slugify(name);
  if (!slug) throw new Error(`"${name}" needs at least one letter or number in its name.`);
  if (bySlug.has(slug)) {
    throw new Error(`"${name}" and "${bySlug.get(slug)}" would both become "${slug}.jpg". Rename one.`);
  }
  bySlug.set(slug, name);
}

await mkdir(IMAGES, { recursive: true });
await mkdir(CONTENT, { recursive: true });

const notes = [];

async function importPhoto([slug, name]) {
  const input = await readFile(path.join(SOURCE, name));

  // sharp drops all metadata and converts to sRGB unless told otherwise.
  const { data, info } = await sharp(input, { limitInputPixels: 500_000_000 })
    .autoOrient()
    .resize({ width: LONG_EDGE, height: LONG_EDGE, fit: 'inside', withoutEnlargement: true })
    .toColourspace('srgb')
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer({ resolveWithObject: true });

  const meta = await sharp(data).metadata();
  if (meta.exif || meta.xmp || meta.iptc) throw new Error(`${name}: metadata was not removed.`);

  const target = path.join(IMAGES, `${slug}.jpg`);
  const current = (await exists(target)) ? await readFile(target) : null;
  const changed = !current?.equals(data);
  if (changed) await writeFile(target, data);
  console.log(`${changed ? 'written  ' : 'unchanged'} ${slug}.jpg  ${info.width}x${info.height}  ${Math.round(info.size / 1024)} KB`);

  const text = path.join(CONTENT, `${slug}.yaml`);
  if (!(await exists(text))) {
    await writeFile(text, stub);
    notes.push(`New photo: fill in src/content/photos/${slug}.yaml`);
  }

  const gps = await exifr.gps(input).catch(() => undefined);
  if (Number.isFinite(gps?.latitude) && Number.isFinite(gps?.longitude)) {
    notes.push(`${name} has GPS data. Proposed coordinates: ${gps.latitude.toFixed(2)}, ${gps.longitude.toFixed(2)}`);
  }
}

const queue = [...bySlug];
await Promise.all(
  Array.from({ length: AT_ONCE }, async () => {
    while (queue.length) await importPhoto(queue.shift());
  }),
);

for (const name of skipped) notes.push(`Skipped ${name}: export it as a JPG to include it.`);
for (const file of await readdir(IMAGES)) {
  if (!bySlug.has(path.parse(file).name)) notes.push(`${file} no longer has an original in photos/. It was kept.`);
}
console.log(`\n${jpgs.length} photos ready.`);
if (notes.length) console.log(notes.map((n) => `- ${n}`).join('\n'));
