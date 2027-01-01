import { useEffect, useRef, useState } from 'react'
import { Code2, ChevronDown, ChevronUp, Download, Copy, Share2 } from 'lucide-react'
import { useStudio, set, share, fail, notify } from '../stores/studio'
import { source, formats, typography, declarations, fontId, selectedFonts } from '../generators/css'
import { download, specimen, zip } from '../services/export'
import { family } from '../services/fonts'
import { Pick, Toggle } from './Controls'
const copy = (value: string) =>
  navigator.clipboard
    .writeText(value)
    .then(() => notify('Copied to clipboard'))
    .catch(fail)
function Viewer({ text, format }: { text: string; format: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let alive = true,
      dispose: (() => void) | undefined
    import('./highlight')
      .then(({ highlight }) => {
        if (alive && ref.current) dispose = highlight(ref.current, format, text)
      })
      .catch(fail)
    return () => {
      alive = false
      dispose?.()
    }
  }, [text, format])
  return <div ref={ref} className="viewer" />
}
export function Code() {
  const { design: d, local, source: open, role } = useStudio()
  const [format, choose] = useState('CSS')
  const text = open ? source(d, local, format) : ''
  return (
    <section className={'codebar ' + (open ? 'open' : '')}>
      <div className="row">
        <button className="code-toggle" onClick={() => set({ source: !open })}>
          <Code2 />
          Source code{open ? <ChevronDown /> : <ChevronUp />}
        </button>
        <small>
          {role} · {family(fontId(d, role), local)?.name}
        </small>
        <Pick name="Format" choices={formats} value={format} onChange={choose} />
        <button title="Copy declarations" onClick={() => copy(declarations(typography(d, role, local)))}>
          <Copy />
        </button>
        <button title="Download code" onClick={() => download(source(d, local, format), filename(format))}>
          <Download />
        </button>
      </div>
      {open && <Viewer text={text} format={format} />}
    </section>
  )
}
function filename(format: string) {
  return (
    {
      CSS: 'style.css',
      'CSS properties': 'variables.css',
      'Tailwind config': 'tailwind.config.js',
      'Tailwind theme': 'theme.css',
      SCSS: '_typography.scss',
      'JSON tokens': 'tokens.json',
      'React styles': 'typography.js',
      'HTML example': 'index.html',
      'JSON configuration': 'fontpair.json',
    } as Record<string, string>
  )[format]
}
export function Export() {
  const { design: d, local } = useStudio()
  const [format, choose] = useState('CSS')
  const [include, consent] = useState(false)
  const [busy, working] = useState(false)
  const text = source(d, local, format)
  const files = selectedFonts(d, local)
  async function run(task: () => Promise<void>) {
    working(true)
    try {
      await task()
    } catch (e) {
      fail(e)
    } finally {
      working(false)
    }
  }
  return (
    <>
      <Pick name="File format" choices={formats} value={format} onChange={choose} />
      <Viewer text={text} format={format} />
      <div className="actions">
        <button className="btn" onClick={() => copy(text)}>
          <Copy />
          Copy code
        </button>
        <button className="btn" onClick={() => download(text, filename(format))}>
          <Download />
          Download file
        </button>
      </div>
      <p>
        Use the starter ZIP for font files, licenses, CSS and an HTML example. Standalone styles refer to the
        fonts/ directory.
      </p>
      {files.some((f) => f.local) && (
        <>
          <p>
            Imported fonts may have redistribution restrictions. Include them only if you have permission to
            distribute them.
          </p>
          <Toggle name="Include licensed local fonts" value={include} onChange={consent} />
        </>
      )}
      <button className="btn primary" disabled={busy} onClick={() => run(() => zip(d, local, include))}>
        {busy ? 'Preparing…' : 'Download starter ZIP'}
      </button>
      <div className="actions">
        <button disabled={busy} className="btn" onClick={() => run(() => specimen(d, local, false))}>
          Specimen PNG
        </button>
        <button className="btn" disabled={busy} onClick={() => run(() => specimen(d, local, true))}>
          Specimen PDF
        </button>
      </div>
      <button className="btn" onClick={() => copy(share(d))}>
        <Share2 />
        Copy share link
      </button>
      <p>Shared links omit custom text and names. Local fonts use bundled alternatives.</p>
    </>
  )
}
