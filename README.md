# Press it. — High Agency Poster for Kids

A free, print-ready 18 × 24 inch poster that translates the core ideas from **George Mack's [High Agency in 30 Minutes](https://www.highagency.com/)** into pictures that young children can understand.

**Live site:** https://oscar5858-sudo.github.io/high-agency-poster-for-kids/

Made for the poidh “Turn High Agency into a poster for kids” bounty.

## Credit

This is an independent kids' adaptation. The ideas are inspired by **George Mack** and his essay/book **High Agency in 30 Minutes**: https://www.highagency.com/

This project is not affiliated with or endorsed by George Mack.

## Files

| File | Purpose |
|---|---|
| `poster.svg` | Hand-coded vector source of truth, 18 × 24 in artboard |
| `exports/press-it-high-agency-poster-5400x7200.png` | 5400 × 7200 px PNG, 300 DPI |
| `exports/press-it-high-agency-poster-18x24.pdf` | 18 × 24 in print PDF |
| `exports/press-it-high-agency-poster-18x24-bleed.pdf` | 18.25 × 24.25 in PDF with 0.125 in bleed |
| `exports/og.png` | 1200 × 630 Open Graph image referencing the poidh bounty |
| `exports/poster-preview.webp` | Lightweight preview for the website |
| `site/index.html` | Download website |
| `design/` | Brief, concept notes and image prompt used for the approved preview |
| `scripts/` | Export and verification scripts |

The `exports/` folder is regenerated and committed automatically by GitHub Actions on every push to `main`.

## Rebuild

Requires Node.js 20+.

```bash
npm install
npm run build
npm run check
```

Outputs land in `dist/`.

## Print notes

- Native size: 18 × 24 in. Any 3:4 size works (9 × 12, 12 × 16, 30 × 40 in).
- Use the bleed PDF when a print shop asks for bleed.
- All important content sits inside a 0.5 in safe margin.

## License

The poster artwork and code are released under **CC BY 4.0**. Share and adapt freely with credit. Please keep the credit to George Mack and https://www.highagency.com/.
