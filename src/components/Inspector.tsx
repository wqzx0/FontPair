import { useEffect, useState } from 'react'
import { roles, groups, units, group, colors, type Role, type Level, ratios } from '../types/config'
import { useStudio, level, set, change, settings, fonts, notify, fail } from '../stores/studio'
import { family, weights, styles, missing } from '../services/fonts'
import { fontId, typography, activeWeight } from '../generators/css'
import { contrast, label, large, sizes, round } from '../utilities/scale'
import { palettes } from '../generators/pairing'
import { samples } from '../utilities/samples'
import { Section, Pick, Toggle, NumberField, Color, FontPick, useInfo } from './Controls'
import { Copy } from 'lucide-react'

function Access() {
  const { design: d, settings: s, role, local } = useStudio()
  const css = typography(d, role, local)
  const bg = css.background ?? d.colors.Background
  const n = contrast(css.color, bg)
  const size = sizes(d, role).px
  return (
    <Section name="Accessibility">
      <div className="measure" style={{ background: bg, color: css.color }}>
        Aa <span>{n.toFixed(2)}:1</span>
      </div>
      <div className="row">
        Normal text <b>{label(n)}</b>
      </div>
      <div className="row">
        Large text <b>{large(n)}</b>
      </div>
      {size < 14 && <p>Small type. Check readability at your target size.</p>}
      {d.levels[role].height < 1.4 && group(role) === 'Body' && (
        <p>For longer paragraphs, try 1.5 line height.</p>
      )}
      <NumberField
        name="Guide (ch)"
        min={0}
        max={120}
        value={s.guide}
        onChange={(guide) => settings({ guide })}
      />
      <Toggle name="Show spacing" value={s.spacing} onChange={(spacing) => settings({ spacing })} />
      <NumberField
        name="Text zoom (%)"
        min={100}
        max={200}
        value={s.enlarge}
        onChange={(enlarge) => settings({ enlarge })}
      />
    </Section>
  )
}
export function Characters() {
  const { design: d, role, local } = useStudio()
  const font = family(fontId(d, role), local)!
  const meta = useInfo(font)
  const [text, edit] = useState('')
  const sample = text || samples[d.language] || samples.English
  const absent = meta?.data ? missing(sample, meta.data) : []
  return (
    <Section name="Character test">
      <Pick
        name="Sample"
        value={d.language}
        choices={Object.keys(samples)}
        onChange={(language) => {
          change({ language })
          edit('')
        }}
      />
      <textarea
        aria-label="Test characters"
        value={sample}
        onChange={(e) => edit(e.target.value)}
        style={{ fontFamily: 'FP-' + font.id }}
      />
      <p>
        {meta?.error
          ? 'Could not read font metadata.'
          : !meta?.data
            ? 'Reading character map…'
            : absent.length
              ? 'Missing in ' + font.name + ': ' + absent.join(' ') + ' · Browser fallback may appear.'
              : 'All sample characters are in the font’s character map.'}
      </p>
    </Section>
  )
}
export function Scale() {
  const { design: d } = useStudio()
  const s = d.scale
  const update = (patch: Partial<typeof s>) => change({ scale: { ...s, ...patch } })
  const preset = Object.entries(ratios).find(([, v]) => v === s.ratio)?.[0] ?? 'Custom'
  return (
    <>
      <Section name="Type scale">
        <Pick
          name="Ratio preset"
          value={preset}
          choices={[...Object.keys(ratios), 'Custom']}
          onChange={(v) => update({ ratio: ratios[v as keyof typeof ratios] ?? 1.3 })}
        />
        <NumberField
          name="Base size"
          value={s.base}
          min={8}
          max={40}
          onChange={(base) =>
            change({
              scale: { ...s, base },
              levels: { ...d.levels, Body: { ...d.levels.Body, size: base, unit: 'px' } },
            })
          }
        />
        <NumberField
          name="Ratio"
          value={s.ratio}
          min={1}
          max={2}
          step={0.001}
          onChange={(ratio) => update({ ratio })}
        />
        <Toggle name="Responsive" value={s.fluid} onChange={(fluid) => update({ fluid })} />
        {s.fluid && (
          <>
            <NumberField
              name="Min viewport"
              min={240}
              max={Math.min(1800, s.vwMax - 1)}
              value={s.vwMin}
              onChange={(vwMin) => update({ vwMin })}
            />
            <NumberField
              name="Max viewport"
              min={Math.max(241, s.vwMin + 1)}
              max={3840}
              value={s.vwMax}
              onChange={(vwMax) => update({ vwMax })}
            />
            <NumberField
              name="Min size"
              min={8}
              max={Math.min(120, s.max - 1)}
              value={s.min}
              onChange={(min) => update({ min })}
            />
            <NumberField
              name="Max size"
              min={Math.max(9, s.min + 1)}
              max={300}
              value={s.max}
              onChange={(max) => update({ max })}
            />
          </>
        )}
      </Section>
      <Section name="Heading overrides">
        {roles.slice(0, 7).map((r) => (
          <NumberField
            key={r}
            name={r}
            min={0}
            max={300}
            value={d.levels[r].size}
            onChange={(size) => level(r, { size, unit: 'px' })}
          />
        ))}
        <p>Zero uses the calculated scale.</p>
      </Section>
    </>
  )
}
export function ScaleList() {
  const { design: d, local } = useStudio()
  const rows = roles.slice(0, 8)
  const values = rows
    .map((r) => '--' + r.toLowerCase().replace(' ', '-') + ': ' + sizes(d, r).css + ';')
    .join('\n')
  const copy = (v: string) =>
    navigator.clipboard
      .writeText(v)
      .then(() => notify('Copied'))
      .catch(fail)
  return (
    <>
      <button className="btn" onClick={() => copy(values)}>
        <Copy />
        Copy scale
      </button>
      <button className="btn" onClick={() => set({ dialog: 'Export' })}>
        Export scale
      </button>
      {rows.map((r) => {
        const v = sizes(d, r)
        return (
          <button key={r} className="scale" onClick={() => copy(v.css)}>
            <span
              style={{
                fontFamily: 'FP-' + fontId(d, r),
                fontSize: Math.min(48, v.px),
                color: typography(d, r, local).color === '#ffffff' ? 'white' : undefined,
              }}
            >
              Aa
            </span>
            <b>{r}</b>
            <small>
              {round(v.px)} px · {round(v.px / 16)} rem
            </small>
          </button>
        )
      })}
    </>
  )
}
export function Inspector() {
  const { design: d, role, local, panel } = useStudio()
  const l = d.levels[role],
    font = family(fontId(d, role), local)!
  const meta = useInfo(font)
  const setLevel = (v: Partial<Level>) => level(role, v)
  const [viewport, setViewport] = useState(800)
  useEffect(() => {
    const obs = new ResizeObserver(([e]) => setViewport(e.contentRect.width))
    const node = document.querySelector('.paper')
    if (node) obs.observe(node)
    return () => obs.disconnect()
  }, [d.template])
  const sizeset = sizes(d, role, viewport)
  const w = weights(font),
    range = w[0].split(' ').map(Number)
  const css = typography(d, role, local)
  const option = (name: string, key: 'align' | 'transform' | 'decoration', choices: string[]) => (
    <Pick name={name} value={l[key]} choices={choices} onChange={(v) => setLevel({ [key]: v })} />
  )
  if (panel === 'Type Scale') return <Scale />
  if (panel === 'Colors')
    return (
      <>
        <Section name="Preview colors">
          {colors.map((name) => (
            <Color
              key={name}
              name={name}
              value={d.colors[name]}
              onChange={(v) => change({ colors: { ...d.colors, [name]: v } })}
            />
          ))}
        </Section>
        <Access />
      </>
    )
  return (
    <>
      <Section name="Font pairing">
        {groups.map((g) => (
          <FontPick key={g} name={g} />
        ))}
      </Section>
      <Section name="Typography">
        <Pick name="Level" choices={roles} value={role} onChange={(r) => set({ role: r as Role })} />
        <Pick
          name="Family"
          choices={[
            ['', 'Inherit ' + group(role)],
            ...fonts().map((f) => [f.id, f.name] as [string, string]),
          ]}
          value={l.family}
          onChange={(family) => setLevel({ family, axes: {}, features: {}, style: 'normal' })}
        />
        {range.length > 1 ? (
          <NumberField
            name="Weight"
            value={activeWeight(font, l.weight)}
            min={range[0]}
            max={range[1]}
            onChange={(weight) => setLevel({ weight })}
          />
        ) : (
          <Pick
            name="Weight"
            choices={w}
            value={css['font-weight']}
            onChange={(v) => setLevel({ weight: Number(v) })}
          />
        )}
        <NumberField
          name="Size"
          value={l.size || round(Math.round(sizeset.px * 10) / 10)}
          min={1}
          max={300}
          step={0.1}
          onChange={(size) => setLevel({ size })}
        />
        <Pick
          name="Unit"
          value={l.unit}
          choices={units}
          onChange={(v) =>
            setLevel({
              unit: v as Level['unit'],
              size: Math.min(
                300,
                round(sizeset.px / { px: 1, em: 16, rem: 16, ch: 8, '%': 0.16 }[v as Level['unit']]),
              ),
            })
          }
        />
        {group(role) === 'Heading' && (
          <button className="btn" disabled={!l.size} onClick={() => setLevel({ size: 0, unit: 'px' })}>
            Use type scale
          </button>
        )}
        <NumberField
          name="Line height"
          min={0.5}
          max={4}
          step={0.05}
          value={l.height}
          onChange={(height) => setLevel({ height })}
        />
        <NumberField
          name="Letter spacing"
          min={-10}
          max={30}
          step={0.1}
          value={l.spacing}
          onChange={(spacing) => setLevel({ spacing })}
        />
        <Color name="Text color" value={css.color} onChange={(color) => setLevel({ color })} />
        {l.color && (
          <button className="btn" onClick={() => setLevel({ color: '' })}>
            Reset text color
          </button>
        )}
      </Section>
      <Section name="Text settings" closed>
        <Pick
          name="Style"
          choices={styles(font)}
          value={css['font-style']}
          onChange={(v) => setLevel({ style: v as Level['style'] })}
        />
        {option('Alignment', 'align', ['left', 'center', 'right', 'justify'])}
        {option('Transform', 'transform', ['none', 'uppercase', 'lowercase', 'capitalize'])}
        {option('Decoration', 'decoration', ['none', 'underline', 'line-through', 'overline'])}
        <NumberField
          name="Word spacing"
          min={-10}
          max={60}
          value={l.word}
          onChange={(word) => setLevel({ word })}
        />
        <NumberField
          name="Max width"
          min={0}
          max={2000}
          value={l.width}
          onChange={(width) => setLevel({ width })}
        />
        <Pick
          name="Width unit"
          choices={units}
          value={l.widthUnit}
          onChange={(v) => setLevel({ widthUnit: v as Level['widthUnit'] })}
        />
        <NumberField
          name="Paragraph spacing"
          min={0}
          max={100}
          value={l.paragraph}
          onChange={(paragraph) => setLevel({ paragraph })}
        />
      </Section>
      <Section name="Variable axes" closed>
        {meta?.data ? (
          Object.entries(meta.data.axes).map(([k, a]) => (
            <NumberField
              key={k}
              name={a.name || k}
              min={a.min}
              max={a.max}
              step={k === 'ital' ? 1 : 0.1}
              value={k === 'wght' ? activeWeight(font, l.weight) : (l.axes[k] ?? a.default)}
              onChange={(v) => setLevel(k === 'wght' ? { weight: v } : { axes: { ...l.axes, [k]: v } })}
            />
          ))
        ) : (
          <p>{meta?.error ? 'Metadata unavailable' : 'Reading font…'}</p>
        )}
        {meta?.data && !Object.keys(meta.data.axes).length && <p>This face has fixed axes.</p>}
      </Section>
      <Section name="OpenType" closed>
        {Object.entries({
          liga: 'Ligatures',
          calt: 'Contextual alternates',
          tnum: 'Tabular numbers',
          smcp: 'Small capitals',
          ...Object.fromEntries(
            (meta?.data?.features ?? [])
              .filter((f) => /^ss\d\d$/.test(f))
              .map((f) => [f, 'Style set ' + f.slice(2)]),
          ),
        }).map(([k, name]) => (
          <Toggle
            key={k}
            name={name}
            disabled={!meta?.data?.features.includes(k)}
            value={l.features[k] ?? ['liga', 'calt'].includes(k)}
            onChange={(v) => setLevel({ features: { ...l.features, [k]: v } })}
          />
        ))}
      </Section>
      <Characters />
      <Access />
    </>
  )
}
export function Colors() {
  return (
    <>
      {Object.entries(palettes).map(([name, value]) => (
        <button className="palette row" key={name} onClick={() => change({ colors: value })}>
          {name}
          <span>
            {Object.values(value)
              .slice(0, 5)
              .map((c) => (
                <i style={{ background: c }} key={c + name + Object.values(value).indexOf(c)} />
              ))}
          </span>
        </button>
      ))}
    </>
  )
}
