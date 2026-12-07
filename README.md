# Press it. — High Agency Poster for Kids

A free, print-ready 18 × 24 inch poster translating ideas from **George Mack's [High Agency in 30 Minutes](https://www.highagency.com/)** into five illustrated lessons and actions for children.

**Live site:** https://oscar5858-sudo.github.io/high-agency-poster-for-kids/

Made for the poidh “Turn High Agency into a poster for kids” bounty.

## Credit

This is an independent kids' adaptation inspired by **George Mack** and **[High Agency in 30 Minutes](https://www.highagency.com/)**. It is not affiliated with or endorsed by George Mack.

## Source and exports

| File | Purpose |
|---|---|
| `poster/poster.html` | Primary poster source: HTML/CSS Grid/Flexbox with inline SVG illustrations |
| `poster.svg` | Previous hand-coded SVG, retained as a secondary legacy source |
| `exports/press-it-high-agency-poster-5400x7200.png` | 5400 × 7200 PNG with 300 DPI metadata |
| `exports/press-it-high-agency-poster-18x24.pdf` | Exact 18 × 24 inch PDF |
| `exports/press-it-high-agency-poster-18x24-bleed.pdf` | 18.25 × 24.25 inch PDF with 0.125 inch bleed |
| `exports/og.png` | 1200 × 630 Open Graph image |
| `site/index.html` | Download website |
| `design/` | Design brief and prompt/instructions |
| `scripts/` | Playwright export and overflow-check scripts |

## Layout and quality checks

The poster uses normal HTML text flow inside fixed CSS Grid/Flexbox regions. Illustrations are inline SVG and never contain the lesson copy. Before exporting, the build checks every card and section for horizontal or vertical overflow. A failed overflow check stops deployment.

Exports are rendered with headless Chromium through Playwright. The high-resolution poster is captured at 3× device scale, producing exactly 5400 × 7200 pixels. PDFs are created by Chromium at exact print dimensions.

## Rebuild

Requires Node.js 20+.

```bash
npm install
npx playwright install chromium
npm run build
npm run check
```

Outputs land in `dist/` and are deployed automatically by GitHub Actions.

## Print notes

- Native size: 18 × 24 in.
- Other 3:4 sizes also work, including 9 × 12 and 12 × 16 in.
- Use the bleed PDF when a print shop asks for 0.125 in bleed.
- Print matte if a child will write in the “My first press” area.

## License

Artwork and code are released under **CC BY 4.0**. Please retain the credit to George Mack and https://www.highagency.com/.