import { type Design } from '../types/config'
import { type Family } from '../types/fonts'
import { source, selectedFonts, stylesheet, example } from '../generators/css'
import { faceCss } from './fonts'
export function download(data: Blob | string, name: string) {
  const url = URL.createObjectURL(
    typeof data === 'string' ? new Blob([data], { type: 'text/plain;charset=utf-8' }) : data,
  )
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
export async function zip(d: Design, local: Family[], include: boolean) {
  const { default: JSZip } = await import('jszip')
  const archive = new JSZip()
  archive.file('style.css', stylesheet(d, local))
  archive.file('index.html', example(d))
  archive.file('tokens.json', source(d, local, 'JSON tokens'))
  const notes = [
    'Serve this folder with a static HTTP server. Open index.html and edit style.css to customize the typography.',
  ]
  for (const font of selectedFonts(d, local)) {
    if (font.local && !include) {
      notes.push('Supply your licensed ' + font.name + ' file at fonts/' + font.faces[0].file)
      continue
    }
    for (const face of font.faces) {
      const response = await fetch(face.url)
      if (!response.ok) throw Error('Could not load ' + font.name)
      archive.file('fonts/' + face.file, await response.arrayBuffer())
    }
    archive.file('licenses/' + font.id + '.txt', font.license)
  }
  archive.file('README.txt', notes.join('\n'))
  download(await archive.generateAsync({ type: 'blob', compression: 'DEFLATE' }), 'fontpair-starter.zip')
}
export async function specimen(d: Design, local: Family[], pdf: boolean) {
  const { toCanvas } = await import('html-to-image')
  const node = document.querySelector<HTMLElement>('.paper')!
  const fonts = selectedFonts(d, local)
  const css = await Promise.all(
    fonts.flatMap((f) =>
      f.faces.map(async (face) => {
        const blob = await (await fetch(face.url)).blob()
        const url = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(String(reader.result))
          reader.onerror = reject
          reader.readAsDataURL(blob)
        })
        return faceCss(f, face, url)
      }),
    ),
  )
  await document.fonts.ready
  const width = node.clientWidth,
    height = node.scrollHeight
  const canvas = await toCanvas(node, {
    width,
    height,
    style: { transform: 'none', height: height + 'px', overflow: 'visible' },
    fontEmbedCSS: css.join('\n'),
    pixelRatio: Math.min(2, 8192 / Math.max(width, height)),
    filter: (n) => !n.classList?.contains('guide'),
  })
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(Error('Could not render specimen.')))),
  )
  if (!pdf) return download(blob, 'specimen.png')
  const { PDFDocument } = await import('pdf-lib')
  const doc = await PDFDocument.create()
  const page = doc.addPage([width * 0.75, height * 0.75])
  const image = await doc.embedPng(await blob.arrayBuffer())
  page.drawImage(image, { x: 0, y: 0, width: width * 0.75, height: height * 0.75 })
  download(new Blob([new Uint8Array(await doc.save())], { type: 'application/pdf' }), 'specimen.pdf')
}
