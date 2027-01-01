import { EditorView } from '@codemirror/view'
import { EditorState } from '@codemirror/state'
import { css } from '@codemirror/lang-css'
import { javascript } from '@codemirror/lang-javascript'
import { html } from '@codemirror/lang-html'
import { json } from '@codemirror/lang-json'
import { oneDark } from '@codemirror/theme-one-dark'
export function highlight(parent: HTMLElement, format: string, text: string) {
  const language = format.startsWith('JSON')
    ? json()
    : format === 'HTML example'
      ? html()
      : format === 'React styles' || format === 'Tailwind config'
        ? javascript()
        : css()
  const editor = new EditorView({
    doc: text,
    parent,
    extensions: [language, oneDark, EditorState.readOnly.of(true), EditorView.lineWrapping],
  })
  return () => editor.destroy()
}
