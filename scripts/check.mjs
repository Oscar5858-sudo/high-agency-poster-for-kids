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

const posterPng = path.join(root, required[2]);
const png = await sharp(posterPng).metadata();
if (png.width !== 5400 || png.height !== 7200) throw new Error(`Poster PNG is ${png.width}x${png.height}`);
if (png.density !== 300) throw new Error(`Poster PNG density is ${png.density}, expected 300`);

const og = await sharp(path.join(root, required[5])).metadata();
if (og.width !== 1200 || og.height !== 630) throw new Error(`OG is ${og.width}x${og.height}`);

// Ink analysis on a downsampled copy of the poster.
// Scale: 900x1200 means 1 px = 2 units of the 1800x2400 artboard.
const W = 900, H = 1200;
const { data } = await sharp(posterPng).resize(W, H, { fit: 'fill' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const CREAM = [0xFA, 0xF3, 0xE3];
const isInk = (x, y) => {
  const i = (y * W + x) * 3;
  return Math.abs(data[i] - CREAM[0]) + Math.abs(data[i + 1] - CREAM[1]) + Math.abs(data[i + 2] - CREAM[2]) > 42;
};
const inkInBox = (x0, y0, x1, y1) => {
  let n = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (isInk(x, y)) n++;
  return n;
};

// 1. Safe margin: 0.5 in equals 25 px at this scale. Only the faint dotted
// guide frame may touch it, so allow a small tolerance.
const m = 25;
const margins = {
  top: inkInBox(0, 0, W, m),
  bottom: inkInBox(0, H - m, W, H),
  left: inkInBox(0, 0, m, H),
  right: inkInBox(W - m, 0, W, H)
};
for (const [side, count] of Object.entries(margins)) {
  if (count > 2600) throw new Error(`Content bleeds into the ${side} safe margin (${count} ink px)`);
}

// 2. Gutter bands that must stay clear so blocks never collide.
// Values are artboard coordinates divided by 2.
const gutters = [
  { name: 'between the speech-bubble caption and the closing line', box: [360, 985, 900, 1003] },
  { name: 'between the closing line and the credit footer', box: [60, 1058, 840, 1070] },
  { name: 'between the bridge caption and the closing line', box: [20, 985, 360, 1003] }
];
for (const g of gutters) {
  const count = inkInBox(...g.box);
  if (count > 60) throw new Error(`Overlap risk ${g.name}: ${count} ink px in a band that must stay clear`);
}

const html = await fs.readFile(path.join(root, 'dist/index.html'), 'utf8');
for (const needle of ['Download PDF', 'Download PNG', 'https://www.highagency.com/', 'og:image', 'poster-preview.webp']) {
  if (!html.includes(needle)) throw new Error(`Website check failed: missing ${needle}`);
}

console.log('Passed: dimensions, 300 DPI, OG size, safe margins, clear gutters, credits and download links.');
console.log('Margin ink counts:', margins);
