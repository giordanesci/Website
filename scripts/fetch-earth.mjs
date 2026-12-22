// Saves the whole-Earth view (zoom 0 to 3, 85 tiles) in public/earth/, so the
// map always has imagery, even if the tile service is slow or down.
// Already done: only needed again if the files are lost. Files present are skipped.
// Imagery: EOX Sentinel-2 cloudless 2016, CC BY 4.0. Credit is shown on Places.
import { mkdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';

const target = path.resolve(import.meta.dirname, '../public/earth');
const queue = [];
for (let z = 0; z <= 3; z++) for (let y = 0; y < 2 ** z; y++) for (let x = 0; x < 2 ** z; x++) queue.push([z, y, x]);

let failed = 0;
async function save([z, y, x]) {
  const file = path.join(target, `${z}/${y}/${x}.jpg`);
  if (await stat(file).then(() => true, () => false)) return;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const url = `https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/${z}/${y}/${x}.jpg`;
      const response = await fetch(url, { signal: AbortSignal.timeout(15_000) });
      if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) throw new Error(`${response.status}`);
      const data = Buffer.from(await response.arrayBuffer());
      await mkdir(path.dirname(file), { recursive: true });
      return await writeFile(file, data);
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 2000 * attempt));
    }
  }
  failed++;
}

// Three at a time, to go easy on a free service.
await Promise.all(Array.from({ length: 3 }, async () => { while (queue.length) await save(queue.shift()); }));
console.log(failed ? `${failed} tiles failed. Run this again.` : 'The Earth is complete.');
process.exitCode = failed ? 1 : 0;
