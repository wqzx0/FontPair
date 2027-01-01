import { useEffect, useRef, useState } from 'react'
import {
  Star,
  Search,
  Upload,
  Trash,
  Copy,
  Plus,
  Download,
  Heart,
  ArrowUpRight,
  RotateCcw,
} from 'lucide-react'
import {
  useStudio,
  choose,
  fonts,
  settings,
  set,
  change,
  compare,
  clear,
  pair,
  toggle,
  deleteFont,
  save,
  upload,
  importJson,
  fail,
  duplicate,
  undo,
} from '../stores/studio'
import { categories, groups, strategies, styles, templates } from '../types/config'
import { type Family } from '../types/fonts'
import { register, weights, styles as faces } from '../services/fonts'
import { applyFonts, curated, slug } from '../generators/pairing'
import { samples } from '../utilities/samples'
import { Pick, Toggle, FontPick } from './Controls'
import { ScaleList, Colors, Characters } from './Inspector'
import { download } from '../services/export'
function FontCard({ font: f }: { font: Family }) {
  const { target, settings: s, design: d } = useStudio()
  useEffect(() => register(f), [f])
  const active = d.fonts[target] === f.id
  return (
    <div className="font-card" data-active={active}>
      <button className="font-sample" onClick={() => choose(target, f.id)}>
        <b>{f.name}</b>
        <span style={{ fontFamily: 'FP-' + f.id }}>Aa Bb Cc 123</span>
        <small>
          {f.category} ·{' '}
          {f.variable ? 'Variable' : weights(f).length + ' weight' + (weights(f).length === 1 ? '' : 's')}
        </small>
      </button>
      <button
        className="star"
        title={'Favorite ' + f.name}
        aria-pressed={s.favorites.includes(f.id)}
        onClick={() => settings({ favorites: toggle(s.favorites, f.id) })}
      >
        <Star />
      </button>
      <button
        title={'Details for ' + f.name}
        className="info"
        onClick={() => set({ dialog: 'Font:' + f.id })}
      >
        <ArrowUpRight />
      </button>
    </div>
  )
}
export function FontDetails({ font: f }: { font: Family }) {
  const { settings: s, local } = useStudio()
  return (
    <>
      <h2>{f.name}</h2>
      <p>
        {f.category} · {f.variable ? 'Variable font' : 'Static faces'}
      </p>
      <p>
        Weights {weights(f).join(', ')} · {faces(f).join(', ')}
      </p>
      <p>Character sets {[...new Set(f.faces.map((v) => v.subset))].join(', ')}</p>
      {f.local ? (
        <>
          <input
            aria-label="Custom font name"
            defaultValue={f.name}
            maxLength={80}
            onBlur={(e) => {
              if (e.target.value.trim())
                set({ local: local.map((x) => (x === f ? { ...f, name: e.target.value } : x)) })
            }}
          />
          <button
            className="btn"
            onClick={() => {
              deleteFont(f)
              set({ dialog: '' })
            }}
          >
            <Trash />
            Remove font
          </button>
        </>
      ) : (
        <a href={f.source} rel="noreferrer" target="_blank">
          Fontsource · SIL Open Font License 1.1 <ArrowUpRight />
        </a>
      )}
      <Toggle
        name="Exclude from generation"
        value={s.excluded.includes(f.id)}
        onChange={() => settings({ excluded: toggle(s.excluded, f.id) })}
      />
      <details>
        <summary>License information</summary>
        <pre>{f.license}</pre>
      </details>
    </>
  )
}
function Library() {
  const { target, settings: s } = useStudio()
  const [query, search] = useState(''),
    [category, filter] = useState('All'),
    [features, feature] = useState('All fonts'),
    [setName, language] = useState('Any language'),
    [weight, chooseWeight] = useState('Any weight')
  const [top, scroll] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  const [height, resize] = useState(800)
  useEffect(() => {
    const obs = new ResizeObserver(([e]) => resize(e.contentRect.height))
    obs.observe(box.current!)
    return () => obs.disconnect()
  }, [])
  useEffect(() => {
    box.current!.scrollTop = 0
    scroll(0)
  }, [query, category, features, setName, weight])
  const support: Record<string, string> = {
    English: 'latin',
    Czech: 'latin-ext',
    Slovak: 'latin-ext',
    German: 'latin',
    Spanish: 'latin',
    French: 'latin',
    Polish: 'latin-ext',
    Portuguese: 'latin',
    Ukrainian: 'cyrillic',
    Italian: 'latin',
  }
  const list = fonts().filter(
    (f) =>
      (f.name + ' ' + f.category).toLowerCase().includes(query.toLowerCase()) &&
      (category === 'All' || category === f.category) &&
      (features === 'All fonts' ||
        (features === 'Favorites' && s.favorites.includes(f.id)) ||
        (features === 'Recent' && s.recent.includes(f.id)) ||
        (features === 'Variable' && f.variable) ||
        (features === 'Italic' && faces(f).includes('italic'))) &&
      (setName === 'Any language' || f.faces.some((x) => x.subset === (support[setName] ?? setName))) &&
      (weight === 'Any weight' ||
        weights(f).some((w) => {
          const [a, b] = w.split(' ').map(Number)
          return +weight >= a && +weight <= (b ?? a)
        })),
  )
  if (features === 'Recent') list.sort((a, b) => s.recent.indexOf(a.id) - s.recent.indexOf(b.id))
  const start = Math.max(0, Math.floor(top / 101) - 2)
  return (
    <>
      <label className="search">
        <Search />
        <input
          aria-label="Search fonts"
          placeholder="Search fonts"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      <div className="segments">
        {groups.map((g) => (
          <button key={g} aria-pressed={g === target} onClick={() => set({ target: g })}>
            {g === 'Monospace' ? 'Mono' : g}
          </button>
        ))}
      </div>
      <Pick name="Category" value={category} choices={categories} onChange={filter} />
      <details className="filter">
        <summary>
          Filters <small>{list.length} fonts</small>
        </summary>
        <Pick
          name="Type"
          value={features}
          choices={['All fonts', 'Favorites', 'Recent', 'Variable', 'Italic']}
          onChange={feature}
        />
        <Pick
          name="Language / set"
          value={setName}
          choices={[
            'Any language',
            ...Object.keys(support),
            ...new Set(fonts().flatMap((f) => f.faces.map((face) => face.subset))),
          ]}
          onChange={language}
        />
        <Pick
          name="Weight filter"
          value={weight}
          choices={['Any weight', ...Array.from({ length: 10 }, (_, i) => String((i + 1) * 100))]}
          onChange={chooseWeight}
        />
      </details>
      <div className="fontlist" ref={box} onScroll={(e) => scroll(e.currentTarget.scrollTop)}>
        <div style={{ height: list.length * 101, position: 'relative' }}>
          <div style={{ position: 'absolute', top: start * 101, width: '100%' }}>
            {list.slice(start, start + Math.ceil(height / 101) + 5).map((f) => (
              <FontCard key={f.id} font={f} />
            ))}
          </div>
        </div>
        {!list.length && <p>No matching fonts.</p>}
      </div>
      <label className="btn file">
        <Upload />
        Import fonts
        <input
          type="file"
          multiple
          accept=".ttf,.otf,.woff,.woff2"
          onChange={(e) => {
            if (e.target.files) upload(e.target.files)
            e.target.value = ''
          }}
        />
      </label>
    </>
  )
}
function Pairings() {
  const { design: d, settings: s, explanation } = useStudio()
  return (
    <>
      <Pick name="Style" choices={styles} value={s.style} onChange={(style) => settings({ style })} />
      <Pick
        name="Strategy"
        choices={strategies}
        value={s.strategy}
        onChange={(strategy) => settings({ strategy })}
      />
      <Pick
        name="Heading category"
        choices={categories}
        value={s.category}
        onChange={(category) => settings({ category })}
      />
      {groups.map((g) => (
        <FontPick key={g} name={g} />
      ))}
      <button className="btn primary" onClick={pair}>
        Generate pairing
      </button>
      <div className="actions">
        <button className="btn" onClick={() => undo()}>
          <RotateCcw />
          Previous
        </button>
        <button className="btn" onClick={() => save()}>
          Save
        </button>
      </div>
      <button className="btn" onClick={() => settings({ history: [] })}>
        Clear recent pairings
      </button>
      <button className="btn" onClick={() => set({ dialog: 'Exclude' })}>
        Exclude fonts ({s.excluded.length})
      </button>
      <p>{explanation}</p>
      <h3>Curated pairings</h3>
      {curated.map(([h, b, m, style, why]) => (
        <button
          className="pair-card"
          key={style}
          onClick={() => {
            change(applyFonts(d, { Heading: slug(h), Body: slug(b), Monospace: slug(m) }))
            set({ explanation: 'Curated · ' + why })
          }}
        >
          <b>
            {h} + {b}
          </b>
          <small>
            {style} · {m}
          </small>
          <p>{why}</p>
        </button>
      ))}
    </>
  )
}
function Collections() {
  const { saved, design } = useStudio()
  const [query, search] = useState(''),
    [favorite, filter] = useState(false),
    [name, edit] = useState('My pairings')
  const update = (id: string, v: Partial<(typeof saved)[number]>) =>
    set({ saved: saved.map((x) => (x.id === id ? { ...x, ...v } : x)) })
  const list = saved.filter(
    (p) =>
      (!favorite || p.favorite) &&
      (p.design.name + ' ' + p.collection).toLowerCase().includes(query.toLowerCase()),
  )
  return (
    <>
      <input
        placeholder="Collection name"
        aria-label="Collection name"
        maxLength={60}
        value={name}
        onChange={(e) => edit(e.target.value)}
      />
      <button className="btn" onClick={() => save(false, design, name)}>
        <Plus />
        Save pairing
      </button>
      <input
        placeholder="Search saved pairings"
        aria-label="Search pairings"
        value={query}
        onChange={(e) => search(e.target.value)}
      />
      <Toggle name="Favorites only" value={favorite} onChange={filter} />
      <button
        className="btn"
        disabled={!list.length}
        onClick={() => download(JSON.stringify(list, null, 2), 'collection.json')}
      >
        <Download />
        Export collection
      </button>
      {list.map((p) => (
        <div className="pair-card" key={p.id}>
          <button onClick={() => change(p.design)}>{p.design.name}</button>
          <small>{p.collection}</small>
          <div className="actions">
            <button
              title="Favorite pairing"
              aria-pressed={p.favorite}
              onClick={() => update(p.id, { favorite: !p.favorite })}
            >
              <Heart />
            </button>
            <button title="Duplicate pairing" onClick={() => duplicate(p.design)}>
              <Copy />
            </button>
            <button title="Delete pairing" onClick={() => set({ saved: saved.filter((x) => x !== p) })}>
              <Trash />
            </button>
            <button
              onClick={() => {
                compare(p.design)
                set({ dialog: 'Compare' })
              }}
            >
              Compare
            </button>
          </div>
          <details>
            <summary>Rename or move</summary>
            <input
              aria-label="Saved name"
              maxLength={80}
              defaultValue={p.design.name}
              onBlur={(e) => {
                if (e.target.value.trim()) update(p.id, { design: { ...p.design, name: e.target.value } })
              }}
            />
            <input
              aria-label="Move to collection"
              defaultValue={p.collection}
              maxLength={60}
              onBlur={(e) => update(p.id, { collection: e.target.value })}
            />
          </details>
        </div>
      ))}
    </>
  )
}
export function Sidebar() {
  const { panel, design: d, explanation } = useStudio()
  if (panel === 'Font Library') return <Library />
  if (panel === 'Pairings') return <Pairings />
  if (panel === 'Collections') return <Collections />
  if (panel === 'Colors') return <Colors />
  if (panel === 'Type Scale') return <ScaleList />
  if (panel === 'Templates')
    return (
      <>
        {templates.map((t) => (
          <button
            key={t}
            className="btn"
            aria-pressed={d.template === t}
            onClick={() => change({ template: t, copy: {} })}
          >
            {t}
          </button>
        ))}
      </>
    )
  if (panel === 'Typography')
    return (
      <>
        <p>{explanation}</p>
        <Characters />
        <Pick
          name="Language"
          choices={Object.keys(samples)}
          value={d.language}
          onChange={(language) => change({ language })}
        />
      </>
    )
  return (
    <>
      <label className="btn file">
        Import JSON
        <input
          type="file"
          accept=".json"
          onChange={async (e) => {
            const file = e.target.files?.[0]
            if (file)
              try {
                importJson(await file.text())
              } catch (err) {
                fail(err)
              }
          }}
        />
      </label>
      <button className="btn" onClick={clear}>
        Clear local data
      </button>
      <p>
        Space generates a pairing. Ctrl or Cmd with Z undoes, S saves, D duplicates, K searches and E exports.
      </p>
    </>
  )
}
