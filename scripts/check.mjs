import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const required = [
  'dist/index.html',
  'dist/exports/poster.svg',
  'dist/exports/press-it-high-agency-poster-5400x7200.png',
  'dist/exports/press-it-high-agency-poster-18x24.pdf',
  'dist/exports/press-it-high-agency-poster-18x24-bleed.pdf',
  'dist/exports/og.png'
];
for (const file of required) await fs.access(path.join(root, file));

const png = await sharp(path.join(root, required[2])).metadata();
if (png.width !== 5400 || png.height !== 7200) throw new Error(`Poster PNG is ${png.width}x${png.height}`);
if (png.density !== 300) throw new Error(`Poster PNG density is ${png.density}, expected 300`);
const og = await sharp(path.join(root, required[5])).metadata();
if (og.width !== 1200 || og.height !== 630) throw new Error(`OG is ${og.width}x${og.height}`);

const html = await fs.readFile(path.join(root, 'dist/index.html'), 'utf8');
for (const needle of ['Download PDF', 'Download PNG', 'https://www.highagency.com/', 'og:image', 'poster-preview.webp']) {
  if (!html.includes(needle)) throw new Error(`Website check failed: missing ${needle}`);
}
console.log('All dimensions, files, credits and download links passed.');
