import bundled from 'virtual:font-catalog'
import type { Face, Family, Info, Axis } from '../types/fonts'
import type { Font } from 'fontkit'
export const catalog = bundled.sort((a, b) => a.name.localeCompare(b.name))
export const family = (id: string, local: Family[]) =>
  local.find((f) => f.id === id) ?? catalog.find((f) => f.id === id)
export const alias = (id: string) => 'FP-' + id
export const weights = (font: Family) => [...new Set(font.faces.map((face) => face.weight))]
export const styles = (font: Family) => [...new Set(font.faces.map((face) => face.style))]
export const stack = (font: Family) =>
  '"' +
  alias(font.id) +
  '", ' +
  ({
    serif: 'Georgia, serif',
    monospace: 'ui-monospace, monospace',
    handwriting: 'cursive',
    display: 'fantasy',
  }[font.category] ?? 'system-ui, sans-serif')
export const faceCss = (font: Family, face: Face, url: string) => `@font-face {
  font-family: "${alias(font.id)}";
  src: url("${url}");
  font-style: ${face.style};
  font-weight: ${face.weight};
  font-display: swap;${face.range ? '\n  unicode-range: ' + face.range + ';' : ''}
}`
const registered = new Map<string, HTMLStyleElement>()
export function register(font: Family) {
  if (registered.has(font.id)) return
  const style = document.createElement('style')
  style.textContent = font.faces.map((face) => faceCss(font, face, face.url)).join('\n')
  document.head.append(style)
  registered.set(font.id, style)
}
const cache = new Map<string, Promise<Info>>()
export function remove(font: Family) {
  registered.get(font.id)?.remove()
  registered.delete(font.id)
  cache.delete(font.id)
  if (font.local) URL.revokeObjectURL(font.faces[0].url)
}
async function decode(data: ArrayBuffer) {
  const { create } = await import('fontkit')
  const font = create(new Uint8Array(data) as Buffer)
  if (!('characterSet' in font)) throw Error('Choose a single font instead of a collection.')
  return font
}
function read(font: Font): Info {
  const axes: Record<string, Axis> = {}
  for (const [key, value] of Object.entries(font.variationAxes))
    if (value && /^[a-zA-Z0-9 ]{4}$/.test(key)) axes[key] = value
  return { axes, features: font.availableFeatures, glyphs: new Set(font.characterSet) }
}
export function info(font: Family) {
  const cached = cache.get(font.id)
  if (cached) return cached
  const task = (async () => {
    const result: Info = { axes: {}, features: [], glyphs: new Set() }
    const faces = font.faces.filter(
      (f) => f.style === font.faces[0].style && f.weight === font.faces[0].weight,
    )
    for (const face of faces) {
      const data = font.data ?? (await (await fetch(face.url)).arrayBuffer())
      const parsed = read(await decode(data))
      for (const point of parsed.glyphs) result.glyphs.add(point)
      result.axes = parsed.axes
      result.features = [...new Set([...result.features, ...parsed.features])]
    }
    return result
  })()
  cache.set(font.id, task)
  task.catch(() => cache.delete(font.id))
  return task
}
export function missing(text: string, info: Info) {
  return [...new Set([...text].filter((c) => !/[\r\n\t]/.test(c) && !info.glyphs.has(c.codePointAt(0)!)))]
}
export function restore(font: Family) {
  if (!font.data) return font
  return {
    ...font,
    faces: font.faces.map((face) => ({ ...face, url: URL.createObjectURL(new Blob([font.data!])) })),
  }
}
export async function importFont(file: File) {
  if (!/\.(ttf|otf|woff2?)$/i.test(file.name) || file.size > 16000000)
    throw Error('Choose a TTF, OTF, WOFF or WOFF2 file under 16 MB.')
  const data = await file.arrayBuffer()
  const font = await decode(data)
  const detail = read(font)
  const id = 'local-' + crypto.randomUUID()
  const name = (font.familyName || file.name).slice(0, 80)
  const weight = detail.axes.wght
    ? `${detail.axes.wght.min} ${detail.axes.wght.max}`
    : String(font['OS/2']?.usWeightClass || 400)
  const style = /italic|oblique/i.test(font.subfamilyName) || font.italicAngle ? 'italic' : 'normal'
  const face = {
    url: '',
    subset: 'Local',
    style,
    weight,
    file: id + '.' + file.name.split('.').at(-1)!.toLowerCase(),
  }
  const check = new FontFace(alias(id), data)
  await check.load()
  cache.set(id, Promise.resolve(detail))
  return restore({
    id,
    name,
    category: 'custom',
    license: 'Private file. Verify redistribution rights with the font owner.',
    source: '',
    faces: [face],
    variable: !!Object.keys(detail.axes).length,
    local: true,
    data,
  })
}
