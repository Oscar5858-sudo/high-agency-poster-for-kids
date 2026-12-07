# Press it. — High Agency Poster for Kids

A free, print-ready 18 × 24 inch activity poster that translates ideas from **George Mack's [High Agency in 30 Minutes](https://www.highagency.com/)** into pictures, simple lessons and actions for children.

**Live site:** https://oscar5858-sudo.github.io/high-agency-poster-for-kids/

Made for the poidh “Turn High Agency into a poster for kids” bounty.

## Credit

This is an independent kids' adaptation inspired by **George Mack** and **[High Agency in 30 Minutes](https://www.highagency.com/)**. This project is not affiliated with or endorsed by George Mack.

## Source and exports

| File | Purpose |
|---|---|
| `poster.html` | Current source of truth: HTML/CSS layout with inline SVG illustrations |
| `poster.svg` | Earlier hand-coded SVG, retained as a secondary/legacy source |
| `exports/press-it-high-agency-poster-5400x7200.png` | 5400 × 7200 px PNG at 300 DPI |
| `exports/press-it-high-agency-poster-18x24.pdf` | 18 × 24 inch print PDF |
| `exports/press-it-high-agency-poster-18x24-bleed.pdf` | 18.25 × 24.25 inch PDF with 0.125 inch bleed |
| `exports/og.png` | 1200 × 630 Open Graph image |
| `site/index.html` | Download website |
| `design/` | Brief, approved-preview prompt and design notes |
| `scripts/` | Playwright export and automated layout checks |

The build renders the poster in headless Chromium at 100% layout scale. It rejects text overflow, checks that card content stays inside borders, and confirms the central NOW button does not overlap any card. GitHub Actions regenerates exports and deploys the site after every push to `main`.

## Rebuild

Requires Node.js 20+ and Chromium for Playwright.

```bash
npm install
npx playwright install chromium
npm run build
npm run check
```

Outputs land in `dist/`.

## Print notes

- Native size: 18 × 24 inches. Any 3:4 size works.
- Use the bleed PDF when a print shop asks for bleed.
- Body copy is at least 22 pt at print size; kid-facing titles are approximately 40 pt.
- Print matte if children will write in the “My first press” box.

## License

The poster artwork and code are released under **CC BY 4.0**. Share and adapt freely with credit. Please keep the credit to George Mack and https://www.highagency.com/.
