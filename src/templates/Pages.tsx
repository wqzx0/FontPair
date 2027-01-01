import { type ReactNode, type ElementType } from 'react'
import {
  ArrowUpRight,
  Layers,
  MessagesSquare,
  AlignLeft,
  Check,
  ChartNoAxesCombined,
  Box,
  Contact,
  Code,
  ArrowRight,
} from 'lucide-react'
import { type Role, type Design, templates } from '../types/config'
import { samples } from '../utilities/samples'
import { change, useStudio, set } from '../stores/studio'
import { fontId, activeWeight } from '../generators/css'
import { family } from '../services/fonts'
function Art() {
  return (
    <svg className="art" viewBox="0 0 300 300" aria-hidden="true">
      <defs>
        <clipPath id="crop">
          <circle cx="150" cy="150" r="143" />
        </clipPath>
      </defs>
      <g clipPath="url(#crop)">
        <circle cx="150" cy="150" r="143" fill="#ffc7a6" />
        <circle cx="181" cy="105" r="67" fill="var(--accent)" />
        <path d="M0 134Q75 94 160 148T300 118V300H0" fill="#dc4f2b" />
        <path d="M0 192Q100 104 212 162T300 189V300H0" fill="#f5894c" />
        <path d="M-5 151Q55 132 147 189T308 189V310H-5" fill="#1e1e1c" />
        {Array.from({ length: 28 }, (_, i) => (
          <path
            key={i}
            d={`M-8 ${167 + i * 5} Q65 ${140 + i * 6} 154 ${200 + i * 4} T310 ${178 + i * 5}`}
            fill="none"
            stroke="#fff5da"
            strokeWidth="1.25"
          />
        ))}
        <path d="M-5 262 Q70 214 159 259 T310 235V310H-5" fill="#181817" />
      </g>
    </svg>
  )
}
export function Pages({ design: d, editable = true }: { design: Design; editable?: boolean }) {
  const { local } = useStudio()
  const page = templates.indexOf(d.template)
  const txt = (role: Role, key: string, text: string, extra?: ReactNode) => {
    const tag =
      role === 'Display'
        ? 'h1'
        : role.startsWith('Heading')
          ? 'h' + role.at(-1)
          : (
              {
                Body: 'p',
                'Code block': 'pre',
                'Inline code': 'code',
                Button: 'button',
                Link: 'a',
                Small: 'small',
                Caption: 'figcaption',
              } as Partial<Record<Role, string>>
            )[role] || 'span'
    const Tag = tag as ElementType
    return (
      <Tag
        data-role={role}
        data-key={key}
        contentEditable={editable}
        suppressContentEditableWarning
        tabIndex={editable ? 0 : undefined}
        onFocus={() => editable && set({ role })}
        onBlur={(e: React.FocusEvent<HTMLElement>) => {
          const value = e.currentTarget.innerText.slice(0, 4000)
          if (value !== (d.copy[key] ?? text))
            change({ copy: { ...useStudio.getState().design.copy, [key]: value } })
        }}
      >
        {d.copy[key] ?? text}
        {extra}
      </Tag>
    )
  }
  const h = (key: string, value: string) => txt('Heading 2', key, value)
  const p = (key: string, value: string) => txt('Body', key, value)
  const hero = (value: string) => txt('Display', 'hero', value)
  const button = (key: string, value: string) => txt('Button', key, value)
  const nav = (name: string, links: string[]) => (
    <div className="site-nav">
      <b>
        <span className="mark" />
        {txt('Heading 4', 'brand', name)}
      </b>
      <div>{links.map((x, i) => txt('Link', 'nav' + i, x))}</div>
      {button('access', page === 0 ? 'Sign in' : 'Contact')}
    </div>
  )
  const cards = (list: string[][], icons = [Layers, MessagesSquare, AlignLeft]) => (
    <div className="cards">
      {list.map(([name, body], i) => {
        const Icon = icons[i % icons.length]
        return (
          <section key={i}>
            <Icon />
            {txt('Heading 3', 'card' + i, name)}
            {p('description' + i, body)}
          </section>
        )
      })}
    </div>
  )
  const pricing = (
    <div className="cards">
      {['Personal', 'Team', 'Studio'].map((name, i) => (
        <section key={name}>
          {txt('Heading 3', 'tier' + i, name)}
          {h('price' + i, ['$0', '$12', '$28'][i])}
          {p('term' + i, 'Per member / month')}
          {['Projects', 'Workspace history', 'Team support'].map((v, n) => (
            <div key={n} className="flex items-center gap-2">
              <Check size={14} />
              {txt('Small', 'benefit' + i + n, v)}
            </div>
          ))}
          {button('choose' + i, 'Choose plan')}
        </section>
      ))}
    </div>
  )
  const table = (rows: string[][]) => (
    <table>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>
            {row.map((v, j) => (
              <td key={j}>{txt(i ? 'Small' : 'Heading 6', 'cell' + i + j, v)}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
  const sample = samples[d.language] ?? samples.English
  const intro = (value: string) => p('intro', d.language === 'English' ? value : sample)
  if (page === 0)
    return (
      <>
        {nav('Forma', ['Product', 'Pricing', 'Resources'])}
        <div className="hero">
          <div>
            {txt('Caption', 'eyebrow', 'A WORKSPACE FOR TEAMS')}
            {hero('Make room for better ideas.')}
            {intro('Bring projects, notes and conversations together in one quiet workspace.')}
            <div className="cta">
              {button('cta', 'Get started')}
              {txt('Link', 'tour', 'Take a tour')}
              <ArrowUpRight size={16} />
            </div>
          </div>
          <Art />
        </div>
        {cards([
          ['Projects', 'Keep every idea and deadline in sight.'],
          ['Feedback', 'Share feedback right where work happens.'],
          ['Notes', 'Turn rough thoughts into clear plans.'],
        ])}
        <div className="block-space">
          {h('price-title', 'Simple pricing')}
          {pricing}
        </div>
      </>
    )
  if (page === 1)
    return (
      <>
        {nav('Alex Morgan', ['Work', 'About'])}
        {hero('I design and build for the web.')}
        {intro('Independent developer based in Prague, working on tools for creative teams.')}
        {cards(
          [
            ['Atlas', 'A field guide to local architecture.'],
            ['Relay', 'Collaborative notes for remote teams.'],
            ['Orbit', 'A motion library for React.'],
          ],
          [Box, Contact, Code],
        )}
        {h('stack', 'My toolkit')}
        {txt('Inline code', 'tools', 'React · TypeScript · Astro · Figma')}
        {h('contact', 'Let’s work together')}
        {txt('Link', 'mail', 'hello@example.com')}
      </>
    )
  if (page === 2)
    return (
      <article>
        {txt('Caption', 'topic', 'DESIGN JOURNAL')}
        {hero('The quiet power of a good margin')}
        {txt('Small', 'author', 'By Lina Ford · 12 May 2026')}
        {intro(
          'A margin sets the pace of a page before we read the first sentence. Give a paragraph room to breathe and its opening line becomes easier to find.',
        )}
        <blockquote>{h('quote', 'Whitespace is part of the sentence.')}</blockquote>
        {p(
          'article',
          'Start with a comfortable line length, then notice where your eye lands when you move to the next line. A small reduction in measure often helps more than another increase in type size.',
        )}
        {txt('Code block', 'code', 'article {\n  max-width: 65ch;\n  line-height: 1.65;\n}')}
      </article>
    )
  if (page === 3)
    return (
      <div className="docs">
        <div>
          {txt('Heading 4', 'brand', 'Atlas Docs')}
          {['Overview', 'Installation', 'Configuration', 'Reference'].map((s, i) =>
            txt('Link', 'doc' + i, s),
          )}
        </div>
        <article>
          {hero('Getting started')}
          {intro('Install the client and configure your first workspace.')}
          {h('install', 'Installation')}
          {txt('Code block', 'code', 'npm install @atlas/client')}
          {p('setup', 'Use the client in your application and set a timeout.')}
          {txt('Inline code', 'inline', 'createClient({ timeout: 5000 })')}
          {table([
            ['Option', 'Type', 'Default'],
            ['timeout', 'number', '5000'],
            ['retries', 'number', '3'],
          ])}
        </article>
      </div>
    )
  if (page === 4)
    return (
      <>
        {nav('Metric', ['Overview', 'Reports', 'Team'])}
        {hero('Overview')}
        {cards(
          [
            ['12,490', 'Visitors'],
            ['$8,340', 'Revenue'],
            ['5.3%', 'Conversion'],
          ],
          [ChartNoAxesCombined],
        )}
        {h('chart', 'Weekly traffic')}
        <div className="chart">
          {[35, 50, 43, 86, 63, 74, 92].map((v, i) => (
            <i key={i} style={{ height: v + '%' }} />
          ))}
        </div>
        {table([
          ['Source', 'Visitors', 'Sales'],
          ['Search', '8,500', '$4,800'],
          ['Direct', '3,990', '$3,540'],
        ])}
      </>
    )
  if (page === 5)
    return (
      <>
        {nav('Objects', ['Collection', 'Journal'])}
        <div className="hero">
          <div className="product">
            <Art />
          </div>
          <div>
            {hero('Orbit print')}
            {h('price', '$65')}
            {intro('A limited-edition print on warm, textured paper.')}
            {button('cart', 'Add to cart')}
          </div>
        </div>
        {table([
          ['Format', 'Material'],
          ['30 × 40 cm', 'Archival cotton'],
          ['Edition', '100 signed prints'],
        ])}
      </>
    )
  if (page === 6)
    return (
      <article>
        {txt('Caption', 'brand', 'FIELD NOTES / VOL. 08')}
        {hero('Where the hills meet the sea')}
        <Art />
        {txt('Caption', 'caption', 'Coastline at dusk · Illustration by Field Notes')}
        <div className="columns">
          {intro(
            'The first ferry cuts the water before sunrise. From the hill, the sound arrives long after the wake has folded back into the bay.',
          )}
          {p(
            'second',
            'Further inland, the paths narrow. Light slips through the trees in long bands, catching on the edge of each stone wall.',
          )}
        </div>
        {h('quote', '“The horizon moves with us.”')}
      </article>
    )
  if (page === 7)
    return (
      <div className="auth">
        {hero('Welcome back')}
        {intro('Sign in to your workspace.')}
        {['Email address', 'Password'].map((v, i) => (
          <label key={i}>
            {txt('Small', 'label' + i, v)}
            <input readOnly placeholder={i ? '••••••••' : 'you@example.com'} />
          </label>
        ))}
        {button('login', 'Sign in')}
        {txt('Link', 'help', 'Forgot password?')}
      </div>
    )
  if (page === 8)
    return (
      <div className="appview">
        {hero('Today')}
        {intro('Your schedule at a glance.')}
        {['Team check-in', 'Review sketches', 'Publish notes'].map((v, i) => (
          <section key={i}>
            {txt('Heading 4', 'task' + i, v)}
            {txt('Small', 'time' + i, ['9:00', '11:30', '16:00'][i])}
          </section>
        ))}
        {button('add', 'New task')}
        <div className="cta">
          {['Today', 'Calendar', 'Settings'].map((v, i) => txt('Link', 'app' + i, v))}
        </div>
      </div>
    )
  if (page === 9)
    return (
      <>
        {hero('Choose your plan')}
        {intro('Start small and scale with your team.')}
        {pricing}
        {table([
          ['Features', 'Personal', 'Team', 'Studio'],
          ['Projects', '3', 'Unlimited', 'Unlimited'],
          ['Storage', '1 GB', '10 GB', '100 GB'],
        ])}
      </>
    )
  if (page === 10)
    return (
      <>
        {hero(sample)}
        {h('letters', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')}
        {h('lower', 'abcdefghijklmnopqrstuvwxyz')}
        {txt('Heading 3', 'numbers', '0123456789 · & ! ? # @ $ € £ ¥')}
        {txt('Heading 1', 'level1', 'A clear hierarchy')}
        {txt('Heading 4', 'level4', 'Subhead and supporting text')}
        {txt('Heading 5', 'level5', 'Figures and examples')}
        {txt('Heading 6', 'level6', 'Notes and references')}
        {[300, 400, 500, 700, 900].map((n) => (
          <div
            key={n}
            style={{
              fontWeight: activeWeight(family(fontId(d, 'Body'), local)!, n),
              fontFamily: 'FP-' + fontId(d, 'Body'),
            }}
          >
            {n} · {sample}
          </div>
        ))}
        {txt('Body', 'body', 'A specimen for every screen.')}
        {txt('Small', 'small', 'Small text')}
        {txt('Caption', 'caption', 'Caption')}
        {txt('Inline code', 'inline', 'const font = "Aa"')}
        {txt('Code block', 'code', 'function greet(name) {\n  return "Hello, " + name\n}')}
        {txt('Link', 'link', 'Read more')}
        {button('button', 'Continue')}
      </>
    )
  return (
    <>
      {hero('Developer tools')}
      {intro('Explore the command line and preview your code face.')}
      {txt(
        'Code block',
        'code',
        '$ npm run dev\n  ready in 180 ms\n  Local: http://localhost:5173/\n  press h to show help',
      )}
      {h('usage', 'Configuration')}
      {txt('Inline code', 'inline', 'const options = { debug: true }')}
      {p('notes', 'Compare ambiguous characters at small sizes, then check whether tabular numerals align.')}
      {txt('Code block', 'mono', '0 O 1 l I |  => != === <= >=\n0123456789\nabcdefghij')}
      {txt('Link', 'help', 'Read the guide')}
      <ArrowRight size={16} />
    </>
  )
}
