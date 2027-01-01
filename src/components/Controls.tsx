import { useEffect, useState, type ReactNode } from 'react'
import { ChevronDown, LockKeyhole, LockKeyholeOpen } from 'lucide-react'
import { settings, useStudio, toggle, fonts, choose } from '../stores/studio'
import { type Group } from '../types/config'
import { info, register } from '../services/fonts'
import type { Info, Family } from '../types/fonts'
export function useInfo(font: Family) {
  const [result, set] = useState<{ id: string; data?: Info; error?: boolean }>()
  useEffect(() => {
    let alive = true
    register(font)
    info(font)
      .then((data) => {
        if (alive) set({ id: font.id, data })
      })
      .catch(() => {
        if (alive) set({ id: font.id, error: true })
      })
    return () => {
      alive = false
    }
  }, [font])
  return result?.id === font.id ? result : undefined
}
export function Pick({
  name,
  value,
  choices,
  onChange,
}: {
  name: string
  value: string
  choices: readonly (string | [string, string])[]
  onChange: (v: string) => void
}) {
  return (
    <label className="field">
      {name}
      <span className="select">
        <select aria-label={name} value={value} onChange={(e) => onChange(e.target.value)}>
          {choices.map((v) =>
            typeof v === 'string' ? (
              <option key={v}>{v}</option>
            ) : (
              <option key={v[0]} value={v[0]}>
                {v[1]}
              </option>
            ),
          )}
        </select>
        <ChevronDown />
      </span>
    </label>
  )
}
export function Toggle({
  name,
  value,
  onChange,
  disabled = false,
}: {
  name: string
  value: boolean
  onChange: (v: boolean) => void
  disabled?: boolean
}) {
  return (
    <label className="field">
      {name}
      <input
        type="checkbox"
        checked={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
    </label>
  )
}
export function NumberField({
  name,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  name: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (v: number) => void
}) {
  const [text, draft] = useState(String(value))
  useEffect(() => draft(String(value)), [value])
  const commit = (str: string) => {
    const n = Math.max(min, Math.min(max, Number(str)))
    if (str && Number.isFinite(n) && n !== value) onChange(n)
    draft(String(str && Number.isFinite(n) ? n : value))
  }
  return (
    <div className="field">
      {name}
      <span className="slider">
        <input
          type="range"
          aria-label={name}
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(e) => commit(e.target.value)}
        />
        <input
          aria-label={name + ' value'}
          type="number"
          value={text}
          min={min}
          max={max}
          step={step}
          onChange={(e) => draft(e.target.value)}
          onBlur={() => commit(text)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur()
          }}
        />
      </span>
    </div>
  )
}
export function Color({
  name,
  value,
  onChange,
}: {
  name: string
  value: string
  onChange: (v: string) => void
}) {
  const [text, draft] = useState(value)
  useEffect(() => draft(value), [value])
  return (
    <div className="field">
      {name}
      <span className="color">
        <input
          type="color"
          aria-label={name + ' picker'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <input
          aria-label={name + ' hex'}
          maxLength={7}
          value={text.toUpperCase()}
          onChange={(e) => {
            draft(e.target.value)
            if (/^#[0-9a-f]{6}$/i.test(e.target.value)) onChange(e.target.value)
          }}
          onBlur={() => draft(value)}
        />
      </span>
    </div>
  )
}
export function Section({
  name,
  children,
  closed = false,
}: {
  name: string
  children: ReactNode
  closed?: boolean
}) {
  return (
    <details open={!closed}>
      <summary>
        <ChevronDown />
        {name}
      </summary>
      <div className="fields">{children}</div>
    </details>
  )
}
export function FontPick({ name }: { name: Group }) {
  const { design, settings: s } = useStudio()
  const locked = s.locks.includes(name)
  const Icon = locked ? LockKeyhole : LockKeyholeOpen
  return (
    <div className="fontpick">
      <Pick
        name={name}
        choices={fonts().map((f) => [f.id, f.name])}
        value={design.fonts[name]}
        onChange={(id) => choose(name, id)}
      />
      <button
        title={'Lock ' + name}
        aria-pressed={locked}
        onClick={() => settings({ locks: toggle(s.locks, name) })}
      >
        <Icon />
      </button>
    </div>
  )
}
