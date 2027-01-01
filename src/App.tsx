import { useEffect, useRef, useState } from 'react'
import {
  Type,
  Shuffle,
  SlidersHorizontal,
  Ruler,
  Palette,
  PanelsTopLeft,
  FolderHeart,
  Settings,
  Undo2,
  Redo2,
  Heart,
  Columns2,
  Download,
  PanelLeft,
  PanelRight,
  X,
  Copy,
  Save,
  Github,
} from 'lucide-react'
import {
  useStudio,
  panels,
  undo,
  read,
  set,
  change,
  compare,
  pair,
  save,
  duplicate,
  fonts,
  upload,
  settings,
  toggle,
} from './stores/studio'
import { Sidebar, FontDetails } from './components/Library'
import { Preview } from './components/Preview'
import { Inspector } from './components/Inspector'
import { Code, Export } from './components/Code'
import { Compare } from './components/Compare'
import { NumberField, Toggle } from './components/Controls'
const icons = [Type, Shuffle, SlidersHorizontal, Ruler, Palette, PanelsTopLeft, FolderHeart, Settings]
function Dialog() {
  const { dialog, settings: s, message } = useStudio()
  const ref = useRef<HTMLDialogElement>(null)
  const close = () => set({ dialog: '' })
  useEffect(() => {
    const node = ref.current!
    node.showModal()
    return () => node.close()
  }, [])
  const font = fonts().find((f) => dialog === 'Font:' + f.id)
  return (
    <dialog ref={ref} aria-label={dialog} onCancel={close} className={dialog === 'Compare' ? 'compare' : ''}>
      <header>
        {font ? 'Font details' : dialog}
        <button title="Close" onClick={close}>
          <X />
        </button>
      </header>
      {font ? (
        <FontDetails font={font} />
      ) : dialog === 'Compare' ? (
        <Compare />
      ) : dialog === 'Exclude' ? (
        <div className="scroll">
          {fonts().map((f) => (
            <Toggle
              key={f.id}
              name={f.name}
              value={s.excluded.includes(f.id)}
              onChange={() => settings({ excluded: toggle(s.excluded, f.id) })}
            />
          ))}
        </div>
      ) : (
        <Export />
      )}
      {message && (
        <div role="status" className="toast">
          {message}
        </div>
      )}
    </dialog>
  )
}
function Project() {
  const { design: d } = useStudio()
  const [name, edit] = useState(d.name)
  useEffect(() => edit(d.name), [d.name])
  return (
    <input
      className="project-name"
      aria-label="Configuration name"
      value={name}
      maxLength={80}
      onChange={(e) => {
        edit(e.target.value)
        if (e.target.value.trim()) change({ name: e.target.value })
      }}
      onBlur={() => edit(d.name)}
    />
  )
}
export default function App() {
  const { design: d, dialog, panel, drawer, past, future, message, saved, settings: s } = useStudio()
  const liked = saved.some((x) => x.favorite && JSON.stringify(x.design) === JSON.stringify(d))
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') set({ drawer: '' })
      if (
        read().dialog ||
        (e.target instanceof Element &&
          e.target.closest('input,textarea,select,[contenteditable=true],.cm-editor'))
      )
        return
      if (e.key === ' ' && !(e.target instanceof Element && e.target.closest('button,a,summary'))) pair()
      else if (!e.ctrlKey && !e.metaKey) return
      else if (e.key === 'z') undo(e.shiftKey)
      else if (e.key === 'y') undo(true)
      else if (e.key === 's') save()
      else if (e.key === 'd') duplicate()
      else if (e.key === 'e') set({ dialog: 'Export' })
      else if (e.key === 'k') {
        set({ panel: 'Font Library', drawer: 'left' })
        requestAnimationFrame(() =>
          document.querySelector<HTMLInputElement>('[aria-label="Search fonts"]')?.focus(),
        )
      } else return
      e.preventDefault()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => set({ message: '' }), 3300)
    return () => clearTimeout(timer)
  }, [message])
  return (
    <div
      className="studio"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault()
        upload(e.dataTransfer.files)
      }}
    >
      <header className="toolbar">
        <div className="brand">
          <img src="./logo.svg" alt="" />
          FontPair
        </div>
        <span className="divider" />
        <Project />
        <div className="grow" />
        <button className="mobile" title="Open tools" onClick={() => set({ drawer: 'left' })}>
          <PanelLeft />
        </button>
        <button className="btn generate" title="Generate pairing" onClick={pair}>
          <Shuffle />
          <span>Generate pairing</span>
        </button>
        <span className="divider" />
        <button title="Undo" disabled={!past.length} onClick={() => undo()}>
          <Undo2 />
        </button>
        <button title="Redo" disabled={!future.length} onClick={() => undo(true)}>
          <Redo2 />
        </button>
        <button title="Save pairing" onClick={() => save()}>
          <Save />
        </button>
        <button title="Duplicate pairing" onClick={() => duplicate()}>
          <Copy />
        </button>
        <button title="Favorite pairing" aria-pressed={liked} onClick={() => save(true)}>
          <Heart fill={liked ? 'currentColor' : 'none'} />
        </button>
        <button
          className="btn"
          title="Compare"
          onClick={() => {
            if (!read().compare.length) compare(d)
            set({ dialog: 'Compare' })
          }}
        >
          <Columns2 />
          <span>Compare</span>
        </button>
        <a
          href="https://github.com/wqzx0/FontPair"
          title="GitHub"
          aria-label="GitHub"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Github />
        </a>
        <button className="btn primary" title="Export" onClick={() => set({ dialog: 'Export' })}>
          <Download />
          <span>Export</span>
        </button>
        <button title="Open properties" className="mobile" onClick={() => set({ drawer: 'right' })}>
          <PanelRight />
        </button>
      </header>
      <nav aria-label="Tools">
        {panels.map((p, i) => {
          const Icon = icons[i]
          return (
            <button key={p} aria-pressed={p === panel} onClick={() => set({ panel: p, drawer: 'left' })}>
              <Icon />
              {p}
            </button>
          )
        })}
      </nav>
      <aside className={'left ' + (drawer === 'left' ? 'open' : '')}>
        <header>
          {panel}
          <button className="mobile" title="Close tools" onClick={() => set({ drawer: '' })}>
            <X />
          </button>
        </header>
        <div className="scroll" key={panel}>
          <Sidebar />
        </div>
      </aside>
      <div className="middle">
        <Preview />
        <Code />
      </div>
      <aside className={'right ' + (drawer === 'right' ? 'open' : '')}>
        <header>
          Properties
          <button title="Close properties" className="mobile" onClick={() => set({ drawer: '' })}>
            <X />
          </button>
        </header>
        <div className="scroll" key={panel}>
          <Inspector />
          {s.device === 'Custom' && (
            <div className="fields">
              <NumberField
                name="Viewport width"
                min={240}
                max={1920}
                value={s.width}
                onChange={(width) => settings({ width })}
              />
              <NumberField
                name="Viewport height"
                min={260}
                max={2200}
                value={s.height}
                onChange={(height) => settings({ height })}
              />
            </div>
          )}
          <Toggle name="Preview guides" value={!!s.guide} onChange={(v) => settings({ guide: v ? 65 : 0 })} />
        </div>
      </aside>
      {dialog && <Dialog key={dialog} />}
      {message && !dialog && (
        <div className="toast" role="status">
          {message}
        </div>
      )}
    </div>
  )
}
