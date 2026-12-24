import { make, write } from './dom'
import { beside } from './options'
import type { Chosen, Option } from './options'
import { tr } from '../hooks/tongue'

// Options as rows: a name, and a choice between two arrows.
export function addOptions(root: HTMLElement, options: readonly Option[], chosen: Chosen, change: (option: Option, value: number) => void) {
  for (const option of options) {
    const [row, less, words, more] = [make('div', 'option'), make('button', '', '‹'), make('b'), make('button', '', '›')]
    const show = () => {
      const value = chosen[option.key]
      write(words, tr(option.choices.find(([one]) => one === value)![1]))
      less.disabled = beside(option, value, -1) === value
      more.disabled = beside(option, value, 1) === value
    }
    for (const [button, by, way] of [[less, -1, '{name}: bớt'], [more, 1, '{name}: thêm']] as const) {
      button.type = 'button'
      button.setAttribute('aria-label', tr(way, { name: tr(option.name) }))
      button.onclick = () => {
        change(option, beside(option, chosen[option.key], by))
        show()
      }
    }
    show()
    row.append(make('span', '', tr(option.name)), less, words, more)
    root.append(row)
  }
}
