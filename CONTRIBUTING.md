# Contributing to FontPair

Use Node.js 22.12+ and npm. Fork the repository, create a branch, run `npm ci` and start the editor with `npm run dev`.

- Keep the preview and export styles consistent through `src/generators/css.ts`.
- Check font licensing and available files before adding a Fontsource package. Update the notices and include character coverage tests.
- Keep imported files on the device. Validate configuration input and exclude private text and fonts from shared URLs.
- Include regression tests and an actual preview for visible changes. Keep local data and generated files out of the repository.

Run `npm test`, `npm run build` and `npm run test:browser` before submitting a pull request. Describe the change and how you verified it.

Contributions are covered by the [MIT license](LICENSE).
