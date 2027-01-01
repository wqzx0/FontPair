<h1 align="center">FontPair</h1>
<p align="center">Explore font combinations, test them in real layouts and export a typography system.</p>
<p align="center">By <a href="https://github.com/wqzx0">WQZX</a> · MIT License</p>

![FontPair showing Playfair Display, DM Sans and Geist Mono in the SaaS layout](docs/preview.png)

## Run locally

Use Node.js 22.12+ and npm. From the project directory, run

```sh
npm ci
npm run dev
```

Open the URL Vite prints. FontPair is a browser-only React and TypeScript application built with Vite, Tailwind CSS and Zustand. It requires no account, backend or API keys.

## Design a pairing

- Browse **50 local families** with live samples. Search, filter by category, subset, weight and style, or explore favorites and recent choices. Open a font’s details for its license and source.
- Select a heading, body and monospace family. Lock individual choices, exclude families and generate a new combination. **Pairings** distinguishes curated recommendations from rule-based generation.
- Click any preview text to edit it. Switch between 12 layouts and five viewport modes. Use **Typography** to inspect individual levels, available axes, OpenType features, character coverage and contrast.
- **Type Scale** offers eight ratios, custom values and fluid CSS clamps. Set a heading override to zero to restore the calculated size. The scale uses a 16 px reference root for rem calculations.
- Compare up to four designs with synchronized scrolling, shared text, size and color, or retain individual styles. Use the overlay to compare the first glyph of your sample.

The character test reads the font’s character map with Fontkit. Subset filters are a starting point for language selection. A missing character may still appear through a browser fallback. Character coverage alone cannot guarantee correct shaping.

## Projects and privacy

Project changes, collections, preferences and local font files are saved in IndexedDB for the current site and browser. **Settings** imports configuration or collection JSON and clears local data. Export a copy before clearing storage.

Drop TTF, OTF, WOFF or WOFF2 files into the editor or use **Import fonts**. Each file is treated as a separate face. Imported fonts stay local. JSON records their identifiers without embedding the font files. Reopening a configuration with private fonts requires the corresponding local records.

**Copy share link** omits custom text and project names and substitutes bundled fonts for private files. Short links such as `?heading=Geist&body=Inter` also work. FontPair uses no analytics or tracking.

## Export

Expand **Source code** to inspect and copy declarations. **Export** supports CSS, CSS custom properties, Tailwind configuration and theme variables, SCSS, JSON tokens, React style objects, HTML, editable JSON, PNG, PDF and a starter ZIP.

The ZIP contains a standalone example, stylesheet, tokens, selected bundled font files and licenses. Serve the extracted folder over HTTP. Standalone CSS references the same `fonts/` directory. Load its font-face declarations alongside the other code formats.

Imported fonts are excluded from ZIPs by default. Include them only with redistribution permission. The PNG and single-page raster PDF capture the current preview, including its text. Review the content before sharing.

## Shortcuts

| Action | Key |
| --- | --- |
| Generate | Space |
| Undo / redo | Ctrl+Z / Ctrl+Shift+Z |
| Save / duplicate | Ctrl+S / Ctrl+D |
| Search fonts | Ctrl+K |
| Export | Ctrl+E |
| Close dialog or drawer | Esc |

Use Cmd in place of Ctrl on macOS. Editable fields retain their own shortcuts.

## Build and test

```sh
npm test
npm run build
npm run preview
```

Stop the preview server before running the browser suite. Playwright starts a server for the production build.

```sh
npx playwright install chromium
npm run test:browser
```

Set `FONTPAIR_BROWSER` to an installed Chromium-compatible executable to use it instead. For GitHub Pages, publish the contents of `dist/` to a separate `gh-pages` branch and select its root in **Settings → Pages**. The production service worker supports offline reload on HTTPS or localhost after the editor and selected assets have been cached. First-time font and export-module loads require connectivity.

## License

[MIT](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md) · [Contributing](CONTRIBUTING.md)
