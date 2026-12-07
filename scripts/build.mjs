import fs from 'node:fs/promises';
import fss from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import PDFDocument from 'pdfkit';

const root = process.cwd();
const out = path.join(root, 'dist');
const exportsDir = path.join(out, 'exports');
const svgPath = path.join(root, 'poster.svg');
const pngPath = path.join(exportsDir, 'press-it-high-agency-poster-5400x7200.png');
const pdfPath = path.join(exportsDir, 'press-it-high-agency-poster-18x24.pdf');
const bleedPdfPath = path.join(exportsDir, 'press-it-high-agency-poster-18x24-bleed.pdf');
const ogPath = path.join(exportsDir, 'og.png');

await fs.rm(out, { recursive: true, force: true });
await fs.mkdir(exportsDir, { recursive: true });
const svg = await fs.readFile(svgPath);

// 18x24 inches at 300 pixels per inch. PNG stores 300 DPI metadata.
await sharp(svg, { density: 300 })
  .resize(5400, 7200, { fit: 'fill' })
  .png({ compressionLevel: 9, adaptiveFiltering: true })
  .withMetadata({ density: 300 })
  .toFile(pngPath);

// Lightweight previews for the website.
await sharp(svg, { density: 144 })
  .resize({ width: 1080 })
  .webp({ quality: 88, effort: 6 })
  .toFile(path.join(exportsDir, 'poster-preview.webp'));

await sharp(svg, { density: 120 })
  .resize({ width: 900 })
  .png({ compressionLevel: 9 })
  .toFile(path.join(exportsDir, 'poster-preview.png'));

function createPdf(output, widthPt, heightPt, imageBox) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ autoFirstPage: false, compress: true, info: {
      Title: 'Press it. — High Agency Poster for Kids',
      Author: 'Oscar5858-sudo',
      Subject: "Inspired by George Mack's High Agency in 30 Minutes",
      Keywords: 'high agency, kids poster, George Mack, poidh'
    }});
    const stream = fss.createWriteStream(output);
    stream.on('finish', resolve);
    stream.on('error', reject);
    doc.pipe(stream);
    doc.addPage({ size: [widthPt, heightPt], margin: 0 });
    doc.rect(0, 0, widthPt, heightPt).fill('#FAF3E3');
    doc.image(pngPath, imageBox.x, imageBox.y, { width: imageBox.width, height: imageBox.height });
    doc.end();
  });
}

// PDF trim size: exactly 18x24 inches (72 points per inch).
await createPdf(pdfPath, 18 * 72, 24 * 72, { x: 0, y: 0, width: 18 * 72, height: 24 * 72 });

// Bleed PDF: 18.25x24.25 inches. The approved 18x24 artwork stays identical,
// centred with 0.125 inch cream bleed on every edge.
await createPdf(bleedPdfPath, 18.25 * 72, 24.25 * 72, {
  x: 0.125 * 72,
  y: 0.125 * 72,
  width: 18 * 72,
  height: 24 * 72
});

const ogSvg = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#14213D"/>
  <circle cx="1070" cy="70" r="185" fill="#2B4C9B" opacity=".42"/>
  <circle cx="1020" cy="590" r="240" fill="#F25C42" opacity=".16"/>
  <path d="M610 72h474M610 558h474" stroke="#F6C343" stroke-width="5" stroke-dasharray="5 18"/>
  <text x="610" y="165" fill="#F6C343" font-family="Arial, sans-serif" font-size="26" font-weight="800" letter-spacing="3">FREE 18×24 PRINTABLE</text>
  <text x="610" y="255" fill="#FFFDF7" font-family="Arial, sans-serif" font-size="78" font-weight="900">High Agency</text>
  <text x="610" y="338" fill="#FFFDF7" font-family="Arial, sans-serif" font-size="78" font-weight="900">Poster for Kids</text>
  <text x="610" y="404" fill="#F6C343" font-family="Arial, sans-serif" font-size="36" font-weight="800">Press it. See what happens.</text>
  <text x="610" y="472" fill="#FFFDF7" font-family="Arial, sans-serif" font-size="27" font-weight="700">Made for the poidh High Agency bounty</text>
  <text x="610" y="518" fill="#FFFDF7" opacity=".78" font-family="Arial, sans-serif" font-size="22">Inspired by George Mack · highagency.com</text>
</svg>`);

const posterCard = await sharp(svg, { density: 180 })
  .resize(380, 507)
  .extend({ top: 8, bottom: 8, left: 8, right: 8, background: '#FFFDF7' })
  .png()
  .toBuffer();

await sharp(ogSvg)
  .composite([{ input: posterCard, left: 116, top: 57 }, { input: Buffer.from('<svg width="430" height="560"><rect x="12" y="12" width="406" height="536" rx="14" fill="none" stroke="#F6C343" stroke-width="5"/></svg>'), left: 91, top: 35 }])
  .png({ compressionLevel: 9 })
  .toFile(ogPath);

await fs.cp(path.join(root, 'site'), out, { recursive: true });
await fs.copyFile(svgPath, path.join(exportsDir, 'poster.svg'));
await fs.copyFile(path.join(root, 'LICENSE'), path.join(out, 'LICENSE.txt'));

console.log('Built:');
console.log('  PNG  5400x7200 @ 300 DPI');
console.log('  PDF  18x24 in');
console.log('  PDF  18.25x24.25 in with 0.125 in bleed');
console.log('  OG   1200x630');
console.log('  Site dist/');
