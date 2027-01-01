import { useEffect, useRef, useState, type CSSProperties } from 'react'
import {
  Monitor,
  ZoomIn,
  ZoomOut,
  Maximize,
  Minimize,
  Sun,
  Moon,
  RotateCcw,
  MousePointer2,
} from 'lucide-react'
import { devices, useStudio, settings, change } from '../stores/studio'
import { templates, type Design } from '../types/config'
import { Pages } from '../templates/Pages'
import { Pick } from './Controls'
import { stylesheet, selectedFonts } from '../generators/css'
import { register } from '../services/fonts'
import { palettes } from '../generators/pairing'
const sizes: Record<string, number[]> = { Laptop: [1366, 800], Tablet: [768, 1024], Mobile: [390, 844] }
export function Preview() {
  const { design: d, settings: s, role, local, panel } = useStudio()
  const [full, fullscreen] = useState(false)
  const [dims, resize] = useState([800, 600])
  const [loaded, status] = useState(false)
  const space = useRef<HTMLDivElement>(null)
  const [width, height] =
    sizes[s.device] ??
    (s.device === 'Desktop'
      ? [Math.max(260, dims[0] - 44), Math.max(320, dims[1] - 44)]
      : [s.width, s.height])
  const zoom = Math.min(1, (dims[0] - 44) / width, (dims[1] - 44) / height) * s.zoom
  const dark = d.colors.Background === palettes.Dark.Background
  useEffect(() => {
    const obs = new ResizeObserver(([e]) => resize([e.contentRect.width, e.contentRect.height]))
    obs.observe(space.current!)
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') fullscreen(false)
    }
    window.addEventListener('keydown', close)
    return () => {
      obs.disconnect()
      window.removeEventListener('keydown', close)
    }
  }, [])
  useEffect(() => {
    let alive = true
    selectedFonts(d, local).forEach(register)
    status(false)
    const timer = requestAnimationFrame(() =>
      document.fonts.ready.then(() => {
        if (alive) status(true)
      }),
    )
    return () => {
      alive = false
      cancelAnimationFrame(timer)
    }
  }, [d.fonts, d.levels, local])
  const vars = {
    '--accent': d.colors.Accent,
    '--border': d.colors.Border,
    '--color': d.colors.Body,
    '--paper': d.colors.Background,
    '--secondary': d.colors.Secondary,
    '--guide': s.guide + 'ch',
    '--enlarge': s.enlarge / 100,
  } as CSSProperties
  const update = (patch: Partial<Design>) => change(patch)
  const to = (n: number) => settings({ zoom: Math.min(2, Math.max(0.5, n)) })
  return (
    <main className={full ? 'preview fullscreen' : 'preview'}>
      <div className="previewbar">
        <Pick
          name="Template"
          choices={templates}
          value={d.template}
          onChange={(template) => update({ template: template as Design['template'], copy: {} })}
        />
        <div className="grow" />
        <Monitor />
        <Pick name="Device" choices={devices} value={s.device} onChange={(device) => settings({ device })} />
        <small>
          {Math.round(width)} × {Math.round(height)}
        </small>
        <button
          title="Toggle dark mode"
          onClick={() => update({ colors: dark ? palettes.Light : palettes.Dark })}
        >
          {dark ? <Sun /> : <Moon />}
        </button>
        <button title="Fullscreen" onClick={() => fullscreen(!full)}>
          {full ? <Minimize /> : <Maximize />}
        </button>
      </div>
      <div ref={space} className="workspace">
        <div className="center" style={{ width: width * zoom, height: height * zoom }}>
          <div
            className={'paper ' + (s.spacing ? 'spacing ' : '') + (panel === 'Typography' ? 'highlight' : '')}
            style={{ ...vars, width, height, transform: 'scale(' + zoom + ')' }}
            key={d.template}
          >
            <style>{stylesheet(d, local, true).replaceAll('[data-role=', '.paper [data-role=')}</style>
            {panel === 'Typography' && (
              <style>
                {'.paper [data-role="' + role + '"]{outline:1px dashed var(--accent);outline-offset:3px}'}
              </style>
            )}
            <div className="site">
              <Pages design={d} />
            </div>
            {s.guide > 0 && <div className="guide" />}
          </div>
        </div>
      </div>
      <div className="previewfoot">
        <small className="live">
          <i />
          {loaded ? 'Fonts ready' : 'Loading fonts…'}
        </small>
        <small className="edit-hint">
          <MousePointer2 />
          Click text to edit
        </small>
        <div className="grow" />
        <button title="Reset preview text" onClick={() => update({ copy: {} })}>
          <RotateCcw />
        </button>
        <button title="Zoom out" onClick={() => to(s.zoom - 0.1)}>
          <ZoomOut />
        </button>
        <button title="Reset zoom" onClick={() => to(1)}>
          {Math.round(s.zoom * 100)}%
        </button>
        <button title="Zoom in" onClick={() => to(s.zoom + 0.1)}>
          <ZoomIn />
        </button>
      </div>
    </main>
  )
}
