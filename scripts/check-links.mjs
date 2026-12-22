// Checks every local link and image in dist/ (or a given folder) against the files that exist.
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const dist = path.resolve(process.argv[2] ?? path.join(import.meta.dirname, '../dist'));
const base = `/${(process.env.BASE_PATH ?? '/Website').replace(/^\/|\/$/g, '')}/`.replace('//', '/');
const files = await readdir(dist, { recursive: true });
const pages = files.filter((f) => f.endsWith('.html'));
const isFile = (f) => stat(f).then((s) => s.isFile(), () => false);
const problems = new Set();
let checked = 0;

async function check(link, from) {
  const url = new URL(link, `https://local.test${base}${from.replaceAll('\\', '/').replace(/index\.html$/, '')}`);
  if (url.origin !== 'https://local.test') return;
  checked++;
  const where = `${from}: ${link}`;
  if (!url.pathname.startsWith(base)) return problems.add(`${where} (outside ${base})`);
  let target = path.join(dist, decodeURIComponent(url.pathname.slice(base.length)));
  if (url.pathname.endsWith('/')) target = path.join(target, 'index.html');
  if (!(await isFile(target))) return problems.add(`${where} (missing)`);
  if (url.hash && target.endsWith('.html')) {
    const html = await readFile(target, 'utf8');
    if (!html.includes(`id="${url.hash.slice(1)}"`)) problems.add(`${where} (no such section)`);
  }
}

for (const page of pages) {
  const html = await readFile(path.join(dist, page), 'utf8');
  for (const [, link] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) await check(link, page);
  for (const [, set] of html.matchAll(/\ssrcset="([^"]+)"/g)) {
    for (const part of set.split(/,\s+/)) await check(part.trim().split(/\s+/)[0], page);
  }
}
for (const css of files.filter((f) => f.endsWith('.css'))) {
  const text = await readFile(path.join(dist, css), 'utf8');
  for (const [, link] of text.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
    if (!link.startsWith('data:')) await check(link, css);
  }
}

console.log(`${pages.length} pages, ${checked} local links checked under ${base}`);
if (!pages.length || problems.size) {
  console.error([...problems].join('\n') || 'No pages found. Run the build first.');
  process.exit(1);
}
console.log('No broken links.');
