import { useEffect, useRef, useState } from 'react'
import { X, Plus } from 'lucide-react'
import { useStudio, set, change, compare } from '../stores/studio'
import { family, register } from '../services/fonts'
import { typography, selectedFonts } from '../generators/css'
import { type Design } from '../types/config'
import { samples } from '../utilities/samples'
import { Color, NumberField, Pick, Toggle } from './Controls'
import { applyFonts, curated, slug } from '../generators/pairing'
export function Compare() {
  const { design: d, compare: list, local, saved } = useStudio()
  const [text, edit] = useState(samples.English),
    [size, resize] = useState(44),
    [color, paint] = useState('#fafafa'),
    [overlay, show] = useState(false),
    [locked, lock] = useState(false)
  const panels = useRef<HTMLDivElement>(null)
  useEffect(() => {
    list.forEach((item) => selectedFonts(item, local).forEach(register))
  }, [list, local])
  const sample = (v: string) =>
    edit(
      (
        {
          Uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
          Lowercase: 'abcdefghijklmnopqrstuvwxyz',
          Glyph: 'a',
          Numbers: samples.Numbers,
          Punctuation: '! ? @ # $ : ; ( ) [ ] / “ ”',
          Code: 'const value = () => 42;',
          Paragraph: samples.English + ' ' + samples.English,
        } as Record<string, string>
      )[v] ?? v,
    )
  const css = (c: Design, k: 'Display' | 'Body' | 'Code block') => {
    const style = typography(c, k, local)
    return {
      fontFamily: style['font-family'],
      fontWeight: style['font-weight'],
      fontSize: locked ? style['font-size'] : k === 'Display' ? size : size * 0.4,
      color: locked ? style.color : color,
      lineHeight: style['line-height'],
      letterSpacing: style['letter-spacing'],
      fontStyle: style['font-style'],
      fontVariationSettings: style['font-variation-settings'],
      fontFeatureSettings: style['font-feature-settings'],
    }
  }
  return (
    <>
      <div className="actions">
        <button className="btn" disabled={list.length >= 4} onClick={() => compare(d)}>
          <Plus />
          Current pairing
        </button>
        <Pick
          name="Add pairing"
          value=""
          choices={[
            ['', 'Select'],
            ...saved.map((x) => [x.id, x.design.name] as [string, string]),
            ...curated.map((x) => [x[0], x[0] + ' + ' + x[1]] as [string, string]),
          ]}
          onChange={(v) => {
            const found = saved.find((x) => x.id === v)?.design
            const c = curated.find((x) => x[0] === v)
            if (found) compare(found)
            else if (c)
              compare({
                ...applyFonts(d, { Heading: slug(c[0]), Body: slug(c[1]), Monospace: slug(c[2]) }),
                name: c[0] + ' + ' + c[1],
              })
          }}
        />
        <Toggle name="Overlay glyphs" value={overlay} onChange={show} />
        <Toggle name="Keep individual styles" value={locked} onChange={lock} />
      </div>
      <div className="actions">
        <input
          className="grow"
          aria-label="Compare text"
          value={text}
          onChange={(e) => edit(e.target.value)}
        />
        <Pick
          name="Sample"
          value=""
          choices={['', 'Uppercase', 'Lowercase', 'Numbers', 'Punctuation', 'Paragraph', 'Code', 'Glyph']}
          onChange={sample}
        />
        {!locked && (
          <>
            <NumberField name="Size" min={10} max={140} value={size} onChange={resize} />
            <Color name="Text" value={color} onChange={paint} />
          </>
        )}
      </div>
      {overlay && (
        <div className="overlay">
          {list.map((c, i) => (
            <span
              key={i}
              style={{ ...css(c, 'Display'), color: ['#f77777', '#78baff', '#85eda6', '#fcba61'][i] }}
            >
              {[...text][0]}
            </span>
          ))}
        </div>
      )}
      <div className="comparisons" ref={panels}>
        {list.map((c, i) => (
          <div key={i}>
            <div className="row">
              <b>{family(c.fonts.Heading, local)?.name}</b>
              <button
                title="Remove comparison"
                onClick={() => set({ compare: list.filter((_, n) => n !== i) })}
              >
                <X />
              </button>
            </div>
            <div
              className="compare-paper"
              style={{ background: locked ? c.colors.Background : '#18181b' }}
              onScroll={(e) => {
                const el = e.currentTarget
                panels.current?.querySelectorAll('.compare-paper').forEach((x) => {
                  if (x !== el && x.scrollTop !== el.scrollTop) x.scrollTop = el.scrollTop
                })
              }}
            >
              <div style={css(c, 'Display')}>{text}</div>
              <p style={css(c, 'Body')}>
                {text} {text}
              </p>
              <pre style={css(c, 'Code block')}>const greeting = "Hello";{'\n'}0123456789 · =&gt; !=</pre>
            </div>
            <button
              className="btn"
              onClick={() => {
                change(c)
                set({ dialog: '' })
              }}
            >
              Apply pairing
            </button>
          </div>
        ))}
      </div>
    </>
  )
}
