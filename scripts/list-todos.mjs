// Lists every TODO left in the content files.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const content = path.resolve(import.meta.dirname, '../src/content');
let total = 0;
for (const file of (await readdir(content, { recursive: true })).sort()) {
  if (!/\.(ya?ml|md)$/.test(file)) continue;
  const lines = (await readFile(path.join(content, file), 'utf8')).split(/\r?\n/);
  lines.forEach((line, i) => {
    if (!line.includes('TODO')) return;
    total++;
    console.log(`${file.replaceAll('\\', '/')}:${i + 1}  ${line.trim()}`);
  });
}
console.log(`\n${total} left to do.`);
