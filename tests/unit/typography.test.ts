import { describe, expect, it } from 'vitest'
import { generate, initial, curated, slug } from '../../src/generators/pairing'
import { sizes, contrast, label, large } from '../../src/utilities/scale'
import { catalog, missing, weights } from '../../src/services/fonts'
import { validate, roles, strategies } from '../../src/types/config'
import { formats, source, stylesheet } from '../../src/generators/css'
import { samples } from '../../src/utilities/samples'
import { create } from 'fontkit'
import { readFileSync } from 'node:fs'

describe('local fonts', () => {
  it('includes all curated faces and licensed files', () => {
    expect(catalog.length).toBeGreaterThanOrEqual(31)
    for (const row of curated)
      for (const name of row.slice(0, 3)) expect(catalog.find((f) => f.id === slug(name))).toBeDefined()
    for (const f of catalog) {
      expect(f.license).toContain('SIL OPEN FONT LICENSE')
      expect(weights(f).length).toBeGreaterThan(0)
    }
  })
  it('reads Czech and Slovak glyphs from actual Geist font files', () => {
    const glyphs = new Set<number>()
    for (const subset of ['latin', 'latin-ext']) {
      const f = create(
        readFileSync('node_modules/@fontsource-variable/geist/files/geist-' + subset + '-wght-normal.woff2'),
      )
      if (!('characterSet' in f)) throw Error('Incorrect font')
      f.characterSet.forEach((c) => glyphs.add(c))
    }
    for (const test of [samples.Czech, samples.Slovak])
      expect(missing(test, { glyphs, features: [], axes: {} })).toEqual([])
    expect(missing('中', { glyphs, features: [], axes: {} })).toEqual(['中'])
  })
})
describe('typography', () => {
  it('calculates a fluid scale and overrides consistently', () => {
    const d = structuredClone(initial)
    expect(sizes(d, 'Heading 6').px).toBe(20)
    expect(sizes(d, 'Display', 320).px).toBe(sizes(d, 'Display').min)
    expect(sizes(d, 'Display', 1100).px).toBe(sizes(d, 'Display').max)
    expect(sizes(d, 'Display', 710).px).toBeCloseTo((sizes(d, 'Display').min + sizes(d, 'Display').max) / 2)
    expect(sizes(d, 'Display').css).toContain('clamp(')
    d.levels.Display.size = 3
    d.levels.Display.unit = 'rem'
    expect(sizes(d, 'Display').px).toBe(48)
    expect(sizes(d, 'Display').css).toBe('3rem')
  })
  it('calculates WCAG contrast at normal and large text thresholds', () => {
    expect(contrast('#ffffff', '#000000')).toEqual(21)
    expect(contrast('#ffffff', '#ffffff')).toEqual(1)
    expect(label(4.5)).toBe('AA')
    expect(large(3)).toBe('AA')
    expect(label(3)).toBe('Fail')
  })
  it('rejects invalid data and unknown fonts', () => {
    const ids = catalog.map((f) => f.id)
    expect(validate(initial, ids)).toEqual(initial)
    expect(() =>
      validate({ ...initial, colors: { ...initial.colors, Body: 'url(https://example.com)' } }, ids),
    ).toThrow()
    expect(() => validate({ ...initial, fonts: { ...initial.fonts, Body: 'unknown' } }, ids)).toThrow()
    expect(() =>
      validate({ ...initial, scale: { ...initial.scale, vwMin: 1000, vwMax: 500 } }, ids),
    ).toThrow()
  })
  it('honors locks, exclusions and recent combinations', () => {
    for (const strategy of strategies) {
      const d = generate(
        initial,
        catalog,
        'Editorial',
        strategy,
        'All',
        ['Heading'],
        ['roboto'],
        [JSON.stringify(initial.fonts)],
      ).design
      expect(d.fonts.Heading).toEqual(initial.fonts.Heading)
      expect(Object.values(d.fonts)).not.toContain('roboto')
      expect(d.fonts).not.toEqual(initial.fonts)
    }
  })
  it('generates all targets with valid theme data and no repeated faces', () => {
    for (const format of formats) expect(source(initial, [], format).length).toBeGreaterThan(50)
    const css = stylesheet(initial, [])
    expect(css).toContain('font-family: "FP-playfair-display"')
    const names = css.match(/url\("[^"]+"\)/g)!
    expect(new Set(names).size).toEqual(names.length)
    expect(Object.keys(JSON.parse(source(initial, [], 'JSON tokens')).typography)).toHaveLength(roles.length)
    expect(source({ ...initial, name: '<script>' }, [], 'HTML example')).not.toContain('<script>')
  })
})
