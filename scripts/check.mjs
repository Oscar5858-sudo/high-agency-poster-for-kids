import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const required = [
  'dist/index.html','dist/exports/poster.svg','dist/exports/press-it-high-agency-poster-5400x7200.png','dist/exports/press-it-high-agency-poster-18x24.pdf','dist/exports/press-it-high-agency-poster-18x24-bleed.pdf','dist/exports/og.png','dist/exports/poster-preview.webp'
];
for (const file of required) await fs.access(path.join(root, file));

const png = await sharp(path.join(root, required[2])).metadata();
if (png.width !== 5400 || png.height !== 7200) throw new Error(`Poster PNG is ${png.width}x${png.height}`);
if (png.density !== 300) throw new Error(`Poster PNG density is ${png.density}, expected 300`);
const preview = await sharp(path.join(root, required[6])).metadata();
if (preview.width < 1000 || preview.height < 1300) throw new Error(`Preview is too small: ${preview.width}x${preview.height}`);
const og = await sharp(path.join(root, required[5])).metadata();
if (og.width !== 1200 || og.height !== 630) throw new Error(`OG is ${og.width}x${og.height}`);

const svg = await fs.readFile(path.join(root, 'dist/exports/poster.svg'), 'utf8');
for (const needle of ['Think clear.','Make it happen.','Stuck? Build a way.','No adults. No normal.','Why not?','Learn it:','Try it:','My first press',"Don't get stuck!",'Today I will start:','My first tiny step:',"Inspired by George Mack's 'High Agency in 30 Minutes' - highagency.com"]) {
  if (!svg.includes(needle)) throw new Error(`SVG check failed: missing ${needle}`);
}
const html = await fs.readFile(path.join(root, 'dist/index.html'), 'utf8');
for (const needle of ['Download PDF','Download PNG','https://www.highagency.com/','og:image','poster-preview.webp','See it. Learn it. Try it.','My first press',"Don't get stuck."]) {
  if (!html.includes(needle)) throw new Error(`Website check failed: missing ${needle}`);
}
if (/\.poster\{[^}]*transform:rotate/.test(html)) throw new Error('Website preview frame is still tilted');
console.log('Passed: 5400x7200 poster at 300 DPI, PDFs, OG, richer Learn/Try content, straight preview, credits and download links.');