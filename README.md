<h1 align="center">FontPair</h1>
<p align="center">Explore font combinations, test them in real layouts and export a typography system.</p>
<p align="center">By <a href="https://github.com/wqzx0">WQZX</a></p>

![FontPair showing Playfair Display, DM Sans and Geist Mono in the SaaS layout](docs/preview.png)

## Run locally

Use Node.js 22.12+ and npm. From the project directory, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. No account or API key is required.

## Design a pairing

1. Choose heading, body and monospace fonts from 50 bundled families. Lock your favorites and press **Space** to generate a new combination.
2. Click the preview to edit the text. Try 12 layouts and five screen sizes, then check contrast in **Typography** and adjust sizes in **Type Scale**.
3. Compare up to four designs side by side with synchronized scrolling.

## Projects and sharing

Projects and imported fonts stay in your browser. Use **Import fonts** to add TTF, OTF, WOFF or WOFF2 files. Back up your project as JSON before clearing site data. Keep the original font files so you can reimport them when restoring the project.

**Copy share link** leaves out custom text and project names and replaces private fonts with bundled alternatives.

## Export

- **Code** — Copy styles from **Source code** or export CSS, Tailwind, SCSS, JSON tokens, React styles or HTML.
- **Project** — Save editable JSON or download a starter ZIP with an example page, styles, tokens, bundled fonts and licenses. Serve the extracted folder over HTTP.
- **Preview** — Download the current layout as PNG or PDF, including your sample text.

Imported fonts are excluded from ZIPs by default. Include them only if you have permission to redistribute them.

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

## License

[MIT](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md) · [Contributing](CONTRIBUTING.md)
