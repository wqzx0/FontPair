import { type Design, type Role, roles, group } from '../types/config'
import { type Family } from '../types/fonts'
import { family, stack, weights, styles, faceCss } from '../services/fonts'
import { sizes } from '../utilities/scale'
import { slug } from './pairing'
export const fontId = (d: Design, r: Role) => d.levels[r].family || d.fonts[group(r)]
export const selectedFonts = (d: Design, local: Family[]) =>
  [...new Set(roles.map((r) => fontId(d, r)))].map((id) => family(id, local)!)
export function activeWeight(f: Family, w: number) {
  const list = weights(f)
  if (list[0].includes(' ')) {
    const [min, max] = list[0].split(' ').map(Number)
    return Math.max(min, Math.min(max, w))
  }
  return list.map(Number).reduce((a, b) => (Math.abs(a - w) < Math.abs(b - w) ? a : b))
}
export function typography(d: Design, r: Role, local: Family[], preview = false) {
  const l = d.levels[r],
    f = family(fontId(d, r), local)!
  const code = group(r) === 'Monospace'
  const color =
    l.color ||
    d.colors[
      code
        ? 'Code text'
        : r === 'Button'
          ? 'Background'
          : r === 'Link'
            ? 'Link'
            : r === 'Caption' || r === 'Small'
              ? 'Secondary'
              : group(r) === 'Heading'
                ? 'Heading'
                : 'Body'
    ]
  const css: Record<string, string> = {
    'font-family': stack(f),
    'font-size': sizes(d, r).css.replace('vw', preview ? 'cqw' : 'vw'),
    'font-weight': String(activeWeight(f, l.weight)),
    'font-style': styles(f).includes(l.style) ? l.style : styles(f)[0],
    'line-height': String(l.height),
    'letter-spacing': l.spacing + 'px',
    'word-spacing': l.word + 'px',
    'text-align': l.align,
    'text-transform': l.transform,
    'text-decoration': l.decoration,
    color,
  }
  if (l.width) css['max-width'] = l.width + l.widthUnit
  if (l.paragraph) css['margin-bottom'] = l.paragraph + 'px'
  if (code) css.background = d.colors['Code background']
  if (r === 'Button') css.background = d.colors.Button
  if (Object.keys(l.axes).length)
    css['font-variation-settings'] = Object.entries(l.axes)
      .map(([k, v]) => '"' + k + '" ' + v)
      .join(', ')
  if (Object.keys(l.features).length)
    css['font-feature-settings'] = Object.entries(l.features)
      .map(([k, v]) => '"' + k + '" ' + Number(v))
      .join(', ')
  return css
}
export const selector = (role: Role) =>
  (
    ({
      Display: '.display',
      Body: 'body',
      Small: 'small',
      Caption: 'figcaption',
      Button: 'button',
      Link: 'a',
      'Inline code': 'code',
      'Code block': 'pre',
    }) as Partial<Record<Role, string>>
  )[role] ?? 'h' + role.at(-1)
export function declarations(css: Record<string, string>) {
  return Object.entries(css)
    .map(([key, v]) => '  ' + key + ': ' + v + ';')
    .join('\n')
}
export function faces(d: Design, local: Family[]) {
  return selectedFonts(d, local)
    .flatMap((f) =>
      f.faces.map(
        (face) =>
          (f.local ? '/* Supply your licensed font at fonts/' + face.file + ' */\n' : '') +
          faceCss(f, face, './fonts/' + face.file),
      ),
    )
    .join('\n\n')
}
export function stylesheet(d: Design, local: Family[], preview = false) {
  const rules = roles.map(
    (r) =>
      (preview ? '[data-role="' + r + '"]' : selector(r)) +
      ' {\n' +
      declarations(typography(d, r, local, preview)) +
      '\n}',
  )
  return (
    (preview ? '' : faces(d, local) + '\n\nbody { background: ' + d.colors.Background + '; }\n\n') +
    rules.join('\n\n')
  )
}
export const formats = [
  'CSS',
  'CSS properties',
  'Tailwind config',
  'Tailwind theme',
  'SCSS',
  'JSON tokens',
  'React styles',
  'HTML example',
  'JSON configuration',
] as const
export function source(d: Design, local: Family[], format: string) {
  const tokens = Object.fromEntries(roles.map((r) => [slug(r), typography(d, r, local)]))
  const vars = Object.fromEntries(
    Object.entries(tokens).flatMap(([name, css]) =>
      Object.entries(css).map(([key, value]) => ['--' + name + '-' + key, value]),
    ),
  )
  if (format === 'CSS properties') return ':root {\n' + declarations(vars) + '\n}'
  if (format === 'SCSS') return declarations(vars).replaceAll('  --', '$')
  if (format === 'JSON tokens') return JSON.stringify({ typography: tokens, colors: d.colors }, null, 2)
  if (format === 'JSON configuration') return JSON.stringify(d, null, 2)
  if (format === 'React styles')
    return (
      'export const typography = ' +
      JSON.stringify(
        Object.fromEntries(
          Object.entries(tokens).map(([name, css]) => [
            name,
            Object.fromEntries(
              Object.entries(css).map(([k, v]) => [k.replace(/-([a-z])/g, (_, s) => s.toUpperCase()), v]),
            ),
          ]),
        ),
        null,
        2,
      )
    )
  const families = Object.fromEntries(groupsEntries(d, local))
  const sizes = Object.fromEntries(
    Object.entries(tokens).map(([key, v]) => [
      key,
      [
        v['font-size'],
        { lineHeight: v['line-height'], fontWeight: v['font-weight'], letterSpacing: v['letter-spacing'] },
      ],
    ]),
  )
  if (format === 'Tailwind config')
    return (
      'export default ' +
      JSON.stringify(
        {
          content: ['./src/**/*.{html,js,tsx}'],
          theme: { extend: { fontFamily: families, fontSize: sizes } },
        },
        null,
        2,
      )
    )
  if (format === 'Tailwind theme')
    return (
      '@theme {\n' +
      declarations({
        ...Object.fromEntries(Object.entries(families).map(([k, v]) => ['--font-' + k, v])),
        ...Object.fromEntries(
          Object.entries(tokens).flatMap(([k, v]) => [
            ['--text-' + k, v['font-size']],
            ['--text-' + k + '--line-height', v['line-height']],
            ['--text-' + k + '--letter-spacing', v['letter-spacing']],
            ['--text-' + k + '--font-weight', v['font-weight']],
          ]),
        ),
      }) +
      '\n}'
    )
  if (format === 'HTML example') return example(d)
  return stylesheet(d, local)
}
function groupsEntries(d: Design, local: Family[]) {
  return Object.entries(d.fonts).map(([key, id]) => [key.toLowerCase(), stack(family(id, local)!)] as const)
}
const escape = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
export function example(d: Design) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(d.name)}</title>
  <link rel="stylesheet" href="style.css">
  <style>main { max-width: 70ch; margin: 8vh auto; padding: 1rem; } button { padding: .75em 1.2em; }</style>
</head>
<body>
  <main>
    <h1 class="display">${escape(d.copy.hero || 'Make room for better ideas.')}</h1>
    <p>${escape(d.copy.intro || 'Bring projects, notes and conversations together in one quiet workspace.')}</p>
    <button>Get started</button>
    <h2>Getting started</h2>
    <p>Install the package and read the <a href="#example">example</a>.</p>
    <pre id="example">npm install</pre>
  </main>
</body>
</html>`
}
