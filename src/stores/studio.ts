import { create } from 'zustand'
import {
  type Design,
  type Group,
  type Role,
  type Saved,
  groups,
  roles,
  uid,
  validate,
  saved,
} from '../types/config'
import { type Family } from '../types/fonts'
import { catalog, restore, remove, importFont } from '../services/fonts'
import { applyFonts, generate, initial } from '../generators/pairing'
import { samples } from '../utilities/samples'
export const panels = [
  'Font Library',
  'Pairings',
  'Typography',
  'Type Scale',
  'Colors',
  'Templates',
  'Collections',
  'Settings',
] as const
export type Panel = (typeof panels)[number]
export const devices = ['Desktop', 'Laptop', 'Tablet', 'Mobile', 'Custom'] as const
type Settings = {
  device: string
  width: number
  height: number
  zoom: number
  guide: number
  spacing: boolean
  enlarge: number
  style: string
  strategy: string
  category: string
  locks: Group[]
  excluded: string[]
  favorites: string[]
  recent: string[]
  history: string[]
}
type State = {
  design: Design
  past: Design[]
  future: Design[]
  local: Family[]
  saved: Saved[]
  settings: Settings
  panel: Panel
  role: Role
  target: Group
  drawer: string
  dialog: string
  message: string
  explanation: string
  compare: Design[]
  source: boolean
}
const defaults = (): State => ({
  design: initial,
  past: [],
  future: [],
  local: [],
  saved: [],
  panel: 'Font Library',
  role: 'Display',
  target: 'Heading',
  drawer: '',
  dialog: '',
  message: '',
  explanation: 'Curated · Playfair Display and DM Sans',
  compare: [],
  source: false,
  settings: {
    device: 'Desktop',
    width: 1000,
    height: 720,
    zoom: 1,
    guide: 0,
    spacing: false,
    enlarge: 100,
    style: 'Editorial',
    strategy: 'Curated',
    category: 'All',
    locks: [],
    excluded: [],
    favorites: [],
    recent: [],
    history: [],
  },
})
export const useStudio = create<State>(() => defaults())
export const read = useStudio.getState,
  set = useStudio.setState
export const notify = (message: string) => set({ message })
export const fail = (e: unknown) =>
  notify(e instanceof Error ? e.message : 'Could not complete the operation.')
export const settings = (v: Partial<Settings>) => set({ settings: { ...read().settings, ...v } })
export const toggle = <T>(a: T[], v: T) => (a.includes(v) ? a.filter((x) => x !== v) : [v, ...a])
export const fonts = () => [...read().local, ...catalog]
export const fontIds = () => fonts().map((f) => f.id)
export function change(patch: Partial<Design>, merge = false) {
  const { design, past } = read()
  const next = { ...design, ...patch }
  if (JSON.stringify(next) === JSON.stringify(design)) return
  set({ design: next, past: merge && past.length ? past : [...past.slice(-79), design], future: [] })
}
export function undo(redo = false) {
  const { design, past, future } = read()
  const d = (redo ? future : past).at(-1)
  if (d)
    set({
      design: d,
      past: redo ? [...past, design] : past.slice(0, -1),
      future: redo ? future.slice(0, -1) : [...future, design],
      explanation: 'Restored pairing',
    })
}
export function level(role: Role, values: Partial<Design['levels'][Role]>) {
  const d = read().design
  change({ levels: { ...d.levels, [role]: { ...d.levels[role], ...values } } })
}
export function choose(g: Group, id: string) {
  const { design, settings: s } = read()
  change(applyFonts(design, { ...design.fonts, [g]: id }))
  settings({ recent: [id, ...s.recent.filter((x) => x !== id)].slice(0, 20) })
  set({ explanation: 'Custom pairing' })
}
export function pair() {
  const { design, settings: s } = read()
  try {
    const next = generate(design, fonts(), s.style, s.strategy, s.category, s.locks, s.excluded, [
      JSON.stringify(design.fonts),
      ...s.history,
    ])
    settings({
      history: [JSON.stringify(design.fonts), ...s.history].slice(0, 12),
      recent: [...new Set([...Object.values(next.design.fonts), ...s.recent])].slice(0, 20),
    })
    change(next.design)
    set({ explanation: next.explanation })
  } catch (e) {
    fail(e)
  }
}
export function save(favorite = false, d = read().design, collection = 'My pairings') {
  const list = read().saved
  const existing = list.find((p) => JSON.stringify(p.design) === JSON.stringify(d))
  if (existing && favorite) {
    set({ saved: list.map((p) => (p === existing ? { ...p, favorite: !p.favorite } : p)) })
    return
  }
  set({ saved: [{ id: uid(), favorite, design: d, collection }, ...list] })
  notify('Pairing saved locally')
}
export function duplicate(d = read().design) {
  const copy = { ...d, name: d.name.slice(0, 73) + ' copy' }
  save(false, copy)
  change(copy)
}
export function compare(d: Design) {
  const list = read().compare
  if (list.length === 4) return notify('Remove a comparison first.')
  set({ compare: [...list, d] })
}
export async function upload(files: FileList | File[]) {
  for (const file of Array.from(files)) {
    try {
      const font = await importFont(file)
      set({ local: [font, ...read().local] })
      choose(read().target, font.id)
    } catch (e) {
      fail(e)
    }
  }
}
export function deleteFont(f: Family) {
  if (!confirm('Remove this font? Designs using it will switch to bundled fallbacks.')) return
  const clean = (d: Design) => {
    const next = structuredClone(d)
    for (const g of groups) if (next.fonts[g] === f.id) next.fonts[g] = initial.fonts[g]
    for (const r of roles) if (next.levels[r].family === f.id) next.levels[r].family = ''
    return next
  }
  const { design, saved, local, compare } = read()
  remove(f)
  set({
    local: local.filter((x) => x !== f),
    design: clean(design),
    saved: saved.map((p) => ({ ...p, design: clean(p.design) })),
    compare: compare.map(clean),
    past: [],
    future: [],
  })
}
export function importJson(value: string) {
  if (value.length > 4000000) throw Error('Choose a JSON file under 4 MB.')
  const data = JSON.parse(value)
  if (Array.isArray(data)) {
    const imported = data
      .map((v) => saved.parse(v))
      .map((p) => ({ ...p, id: uid(), design: validate(p.design, fontIds()) }))
    set({ saved: [...imported, ...read().saved] })
  } else change(validate(data, fontIds()))
}
export function share(d: Design) {
  const url = new URL(location.href)
  url.search = ''
  url.hash = ''
  const clean = structuredClone(d)
  clean.copy = {}
  clean.name = 'Shared pairing'
  for (const g of groups) if (clean.fonts[g].startsWith('local-')) clean.fonts[g] = initial.fonts[g]
  for (const r of roles) if (clean.levels[r].family.startsWith('local-')) clean.levels[r].family = ''
  url.searchParams.set('design', JSON.stringify(clean))
  return url.href
}
let db: IDBDatabase
export async function storage() {
  db = await new Promise((resolve, reject) => {
    const req = indexedDB.open('fontpair', 1)
    req.onupgradeneeded = () => req.result.createObjectStore('studio')
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
  const data = await new Promise<Partial<State>>((resolve, reject) => {
    const req = db.transaction('studio').objectStore('studio').get('data')
    req.onsuccess = () => resolve(req.result ?? {})
    req.onerror = () => reject(req.error)
  })
  set({ ...data, local: (data.local ?? []).map(restore) })
  const params = new URLSearchParams(location.search)
  if (params.has('design'))
    try {
      change(
        validate(
          JSON.parse(params.get('design')!),
          catalog.map((f) => f.id),
        ),
      )
    } catch {
      notify('Invalid shared configuration.')
    }
  else if (params.has('heading') || params.has('body')) {
    for (const g of groups) {
      const id = params.get(g.toLowerCase())?.toLowerCase().replaceAll(' ', '-')
      if (id && catalog.some((f) => f.id === id)) choose(g, id)
    }
  }
  if (!Object.hasOwn(samples, read().design.language)) change({ language: 'English' })
  const persist = () => {
    const { design, settings, local, saved } = read()
    const tx = db.transaction('studio', 'readwrite')
    tx.objectStore('studio').put({ design, settings, local, saved }, 'data')
    tx.onabort = () => notify('Local saving failed. Export a copy of your design.')
  }
  let timer = 0
  useStudio.subscribe((state, prev) => {
    if (
      state.design !== prev.design ||
      state.settings !== prev.settings ||
      state.local !== prev.local ||
      state.saved !== prev.saved
    ) {
      clearTimeout(timer)
      if (state.saved !== prev.saved || state.local !== prev.local || state.design !== prev.design) persist()
      else timer = window.setTimeout(persist, 150)
    }
  })
  window.addEventListener('pagehide', persist)
}
export function clear() {
  if (!confirm('Delete all local fonts, saved pairings and preferences?')) return
  read().local.forEach(remove)
  set(defaults())
  history.replaceState(null, '', location.pathname)
  notify('Local data cleared')
}
