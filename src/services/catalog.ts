import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import type { Plugin } from 'vite'

// Vite emits local URLs, so the browser only requests faces that it uses.
export function catalog(): Plugin {
  const key = 'virtual:font-catalog'
  return {
    name: 'font-catalog',
    resolveId(id) {
      if (id === key) return '\0' + key
    },
    load(id) {
      if (id !== '\0' + key) return
      const deps = Object.keys(JSON.parse(readFileSync('package.json', 'utf8')).dependencies)
      const imports: string[] = []
      const families = deps
        .filter((p) => p.startsWith('@fontsource'))
        .map((pkg) => {
          const dir = resolve('node_modules', pkg)
          const read = (name: string) => readFileSync(resolve(dir, name), 'utf8')
          const meta = JSON.parse(read('metadata.json'))
          const variable = pkg.startsWith('@fontsource-variable/')
          const ranges = JSON.parse(read('unicode.json'))
          const license = read('LICENSE')
          if (meta.license.type !== 'OFL-1.1' || !license.includes('SIL OPEN FONT LICENSE'))
            throw Error('Check license for ' + pkg)
          const files = readdirSync(resolve(dir, 'files'))
          const faces = []
          for (const style of meta.styles)
            for (const subset of meta.subsets) {
              const variants = variable ? ['full', 'standard', 'wght'] : meta.weights
              for (const variant of variants) {
                const file = meta.id + '-' + subset + '-' + variant + '-' + style + '.woff2'
                if (!files.includes(file)) continue
                const key = 'file' + imports.length
                imports.push('import ' + key + ' from ' + JSON.stringify(pkg + '/files/' + file + '?url'))
                faces.push({
                  url: key,
                  subset,
                  range: ranges[subset],
                  style,
                  weight: variable ? meta.variable.wght.min + ' ' + meta.variable.wght.max : String(variant),
                  file,
                })
                if (variable) break
              }
            }
          if (!faces.some((f) => f.subset === 'latin' && f.style === 'normal'))
            throw Error('Missing Latin font: ' + pkg)
          return {
            id: meta.id,
            name: meta.family,
            category: ['bebas-neue', 'oswald', 'syne'].includes(meta.id) ? 'display' : meta.category,
            license,
            source: 'https://fontsource.org/fonts/' + meta.id,
            faces,
            variable,
          }
        })
      return (
        imports.join('\n') +
        '\nexport default ' +
        JSON.stringify(families).replace(/"url":"(file\d+)"/g, '"url":$1')
      )
    },
  }
}
