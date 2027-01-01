import { groups, group, roles, colors, type Design, type Group, type Color, styles } from '../types/config'
import type { Family } from '../types/fonts'
export const curated = [
  [
    'Playfair Display',
    'DM Sans',
    'Geist Mono',
    'Editorial',
    'High-contrast serifs give headlines a clear rhythm. The rounded sans keeps longer passages calm.',
  ],
  [
    'Geist',
    'Geist',
    'Geist Mono',
    'Minimalist',
    'One sans family keeps the hierarchy quiet. Its mono companion separates technical details.',
  ],
  [
    'Manrope',
    'Source Sans 3',
    'Source Code Pro',
    'Professional',
    'Geometric headings contrast with open, humanist letterforms in the body.',
  ],
  [
    'Montserrat',
    'Open Sans',
    'IBM Plex Mono',
    'Corporate',
    'Wide headings frame the softer, compact shapes of the supporting text.',
  ],
  [
    'Cormorant Garamond',
    'Lato',
    'Space Mono',
    'Luxury',
    'Fine strokes in the display face are balanced by a sturdier body face.',
  ],
  [
    'Space Grotesk',
    'Inter',
    'Geist Mono',
    'Modern',
    'Distinctive curves in the headings transition into a neutral interface sans.',
  ],
  [
    'Sora',
    'Roboto',
    'Fira Code',
    'Technology',
    'Broad headings stand out against a compact body and dedicated code face.',
  ],
  [
    'Geist',
    'Inter',
    'JetBrains Mono',
    'Developer',
    'An even sans rhythm and a fixed-width code face distinguish prose from examples.',
  ],
  [
    'Bebas Neue',
    'IBM Plex Sans',
    'IBM Plex Mono',
    'Brutalist',
    'Condensed uppercase headlines leave room for dense information below.',
  ],
  [
    'Fraunces',
    'Work Sans',
    'Inconsolata',
    'Creative',
    'Expressive serifs contrast with the clean proportions of a workhorse sans.',
  ],
  [
    'Plus Jakarta Sans',
    'DM Sans',
    'Geist Mono',
    'Startup',
    'Rounded forms connect headlines and supporting copy with a subtle weight shift.',
  ],
  [
    'Outfit',
    'Lora',
    'Source Code Pro',
    'Portfolio',
    'A geometric title sets off the more calligraphic shapes in the project notes.',
  ],
  [
    'Libre Baskerville',
    'Merriweather',
    'IBM Plex Mono',
    'Academic',
    'Two serif families support a traditional reading hierarchy with a distinct typeface for references.',
  ],
  [
    'Poppins',
    'Nunito Sans',
    'Geist Mono',
    'E-commerce',
    'Rounded titles and an open body face suit product names and short descriptions.',
  ],
] as const
const themes: Record<string, string[]> = {
  Light: [
    '#fffefa',
    '#181817',
    '#393936',
    '#646460',
    '#a03918',
    '#1b1b19',
    '#ef682a',
    '#deded7',
    '#f0f0eb',
    '#252522',
  ],
  Dark: [
    '#17171b',
    '#fafafa',
    '#e4e4e7',
    '#b8b8c0',
    '#ffaf92',
    '#ffffff',
    '#ff8849',
    '#393940',
    '#24242a',
    '#e0e0e4',
  ],
  Monochrome: [
    '#ffffff',
    '#111111',
    '#292929',
    '#555555',
    '#191919',
    '#111111',
    '#666666',
    '#cccccc',
    '#eeeeee',
    '#191919',
  ],
  Midnight: [
    '#0b1428',
    '#f4f8ff',
    '#d3def3',
    '#9eb1cd',
    '#a4ccff',
    '#e1efff',
    '#6ab2ff',
    '#334366',
    '#17233b',
    '#d8e6ff',
  ],
  Paper: [
    '#f6f4ea',
    '#2d3025',
    '#3e4239',
    '#606353',
    '#466146',
    '#243629',
    '#8a9858',
    '#d8d8c8',
    '#e7eadd',
    '#293829',
  ],
  Sepia: [
    '#faecd6',
    '#462814',
    '#573922',
    '#765239',
    '#813a19',
    '#592f18',
    '#be6438',
    '#d5b798',
    '#ecd7b9',
    '#422313',
  ],
  Graphite: [
    '#272a30',
    '#ffffff',
    '#e3e3ed',
    '#c0c3cc',
    '#a7d6d7',
    '#fafafa',
    '#7eb8c1',
    '#494d57',
    '#171a20',
    '#e0e7f2',
  ],
  'High Contrast': [
    '#000000',
    '#ffffff',
    '#ffffff',
    '#ffffff',
    '#ffff00',
    '#ffffff',
    '#ffff00',
    '#ffffff',
    '#151515',
    '#ffffff',
  ],
}
export const palettes = Object.fromEntries(
  Object.entries(themes).map(([name, list]) => [
    name,
    Object.fromEntries(colors.map((key, i) => [key, list[i]])) as Record<Color, string>,
  ]),
)
export const initial: Design = {
  name: 'Studio Editorial',
  fonts: { Heading: 'playfair-display', Body: 'dm-sans', Monospace: 'geist-mono' },
  levels: Object.fromEntries(
    roles.map((role, i) => [
      role,
      {
        family: '',
        size: i < 7 ? 0 : [16, 14, 12, 14, 14, 14, 14][i - 7],
        unit: 'px',
        weight: i < 7 ? 600 : i === 10 ? 600 : 400,
        style: 'normal',
        height: i < 2 ? 1.06 : i < 7 ? 1.2 : 1.55,
        spacing: i < 2 ? -1.5 : 0,
        word: 0,
        align: 'left',
        transform: 'none',
        decoration: 'none',
        color: '',
        width: 0,
        widthUnit: 'ch',
        paragraph: 0,
        axes: {},
        features: {},
      },
    ]),
  ) as Design['levels'],
  colors: palettes.Light,
  template: 'SaaS Landing Page',
  copy: {},
  language: 'English',
  scale: { base: 16, ratio: 1.25, fluid: true, vwMin: 320, vwMax: 1100, min: 14, max: 96 },
}
export const slug = (v: string) => v.toLowerCase().replaceAll(' ', '-')
export function applyFonts(d: Design, fonts: Design['fonts']) {
  const levels = { ...d.levels }
  for (const role of roles)
    if (fonts[group(role)] !== d.fonts[group(role)] && !levels[role].family) {
      levels[role] = { ...levels[role], axes: {}, features: {}, style: 'normal' }
    }
  return { ...d, fonts, levels }
}
export function generate(
  d: Design,
  library: Family[],
  style: string,
  strategy: string,
  category: string,
  locked: Group[],
  excluded: string[],
  recent: string[],
) {
  const available = library.filter((f) => !excluded.includes(f.id))
  const pool = (type: string) => available.filter((f) => f.category === type)
  const match = (ids: string[]) => available.filter((f) => ids.includes(f.id))
  const sans = pool('sans-serif'),
    serif = pool('serif'),
    mono = pool('monospace')
  const neutral = match(['inter', 'roboto', 'open-sans', 'dm-sans', 'source-sans-3', 'geist'])
  const geometric = match(['montserrat', 'outfit', 'sora', 'poppins', 'manrope', 'space-grotesk'])
  const humanist = match(['lato', 'source-sans-3', 'open-sans', 'work-sans'])
  const rule: Record<string, Family[][]> = {
    'Serif + sans': [serif, sans],
    'Sans + serif': [sans, serif],
    'Display + neutral': [pool('display'), neutral],
    'Geometric + humanist': [geometric, humanist],
    'Mono + modern': [sans, neutral],
    'High contrast': [serif, neutral],
    Minimalist: [neutral, neutral],
    Editorial: [serif, humanist],
    Developer: [geometric, neutral],
    'Single family': [sans, sans],
  }
  const preferred = curated[styles.indexOf(style as (typeof styles)[number])] ?? curated[0]
  const single = strategy === 'Single family'
  const pick = (list: Family[]) => list[Math.floor(Math.random() * list.length)]?.id
  const candidates: Design['fonts'][] = []
  const allowed = (ids: Design['fonts']) =>
    groups.every((g) => locked.includes(g) || available.some((f) => f.id === ids[g])) &&
    (category === 'All' || library.some((f) => f.id === ids.Heading && f.category === category))
  for (let i = 0; i < 80; i++) {
    const [h, b] = rule[strategy] ?? [available, [...sans, ...serif]]
    const ids = {
      Heading: pick(category === 'All' ? h : h.filter((x) => x.category === category)),
      Body: pick(b),
      Monospace: pick(mono),
    }
    if (strategy !== 'Curated' && i < 12) {
      const choices = [slug(preferred[0]), slug(preferred[1]), slug(preferred[2])]
      if (
        h.some((f) => f.id === choices[0]) &&
        (category === 'All' || h.some((f) => f.id === choices[0] && f.category === category))
      )
        ids.Heading = choices[0]
      if (b.some((f) => f.id === choices[1])) ids.Body = choices[1]
      if (mono.some((f) => f.id === choices[2])) ids.Monospace = choices[2]
    }
    if (strategy === 'Curated') {
      const row = i === 0 ? preferred : curated[i % curated.length]
      Object.assign(ids, { Heading: slug(row[0]), Body: slug(row[1]), Monospace: slug(row[2]) })
    }
    for (const g of locked) ids[g] = d.fonts[g]
    if (single) {
      const id = locked.includes('Body') ? ids.Body : ids.Heading
      for (const g of groups) if (!locked.includes(g)) ids[g] = id
    }
    if (allowed(ids) && !recent.includes(JSON.stringify(ids))) candidates.push(ids)
  }
  if (!candidates.length)
    throw Error('No unused combination fits. Unlock a font, change filters or clear recent pairings.')
  const fonts = candidates[0]
  const row = curated.find((c) => groups.every((g, i) => slug(c[i]) === fonts[g]))
  return {
    design: applyFonts(d, fonts),
    explanation: row ? 'Curated · ' + row[4] : 'Generated · ' + strategy + ' · ' + style,
  }
}
