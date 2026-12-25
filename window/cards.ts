import type { FileCard, Room } from '../types'
import { make, write } from './dom'
import { levelOf } from './room'
import { explain } from './tips'
import { FILE_WORDS } from './words'
import type { FileState } from './words'
import { tr } from '../hooks/tongue'

export type Open = (file: FileCard) => void
export type Remove = (files: readonly FileCard[]) => void
export type Card = { root: HTMLElement; pile: HTMLButtonElement; fill: (room: Room, tube: number, wide: number, letter: number, left: number | null) => void; run: (time: number) => void }

// A neon sign. The name runs through it, as often as it takes to fill it,
// and rests at the start of each round, so that a glance can read it.
const RUN = 18
const REST = 3
// How far from the edge the name rests, in letters.
const INSET = 1.6

export function newNeon() {
  const [root, band] = [make('div', 'neon'), make('div', 'band')]
  root.append(band)
  let shown = ''
  let one = 1
  let start = 0

  // tube: which colour, one for each rug; wide: how much of the page the sign takes; letter: its size of type. A new one of these starts the run again.
  function light(name: string, tube: number, wide: number, letter: number) {
    const key = JSON.stringify([name, tube, wide, letter])
    if (key === shown) return
    shown = key
    root.className = `neon neon-${tube}`
    band.replaceChildren(make('span', '', name))
    one = Math.ceil(band.getBoundingClientRect().width)
    start = Math.round(INSET * letter) - one
    band.replaceChildren(...Array.from({ length: Math.ceil(wide / one) + 2 }, () => make('span', '', name)))
  }

  // Moved with the frames of the picture and by whole pixels: an animation of the page itself would redraw it 60 times a second.
  function run(time: number) {
    const gone = Math.floor(Math.max(0, (time % (REST + one / RUN)) - REST) * RUN)
    const place = `translateX(${start - gone}px)`
    if (band.style.transform !== place) band.style.transform = place
  }

  return { root, light, run }
}

// The sign on the partition of an area, and the pile of its files.
export function newCard(showAll: () => void): Card {
  const [root, neon, low] = [make('article', 'card'), newNeon(), make('b', 'low')]
  neon.root.append(low)
  root.append(neon.root)
  // The pile is drawn in the picture; this button lies over it, with the number of files.
  const [pile, count] = [make('button', 'pile'), make('b')]
  pile.type = 'button'
  pile.append(count)
  pile.onclick = showAll

  // left: how much context is free, when that is little.
  function fill(room: Room, tube: number, wide: number, letter: number, left: number | null) {
    if (root.getAttribute('aria-label') !== room.name) root.setAttribute('aria-label', room.name)
    neon.light(room.name, tube, wide, letter)
    root.toggleAttribute('data-codex', room.app === 'codex')
    write(low, left === null ? '' : `${left}%`)
    low.hidden = left === null
    pile.hidden = room.files.length === 0
    if (pile.hidden) return
    const words = tr('{n} file', { n: room.files.length })
    if (count.textContent !== '' && count.textContent !== words && !matchMedia('(prefers-reduced-motion: reduce)').matches) count.animate([{ marginBottom: '0' }, { marginBottom: '4px' }, { marginBottom: '0' }], { duration: 500, iterations: 3 })
    write(count, words)
    const kind = `pile pile-${levelOf(room.files.length)}`
    if (pile.className !== kind) pile.className = kind
    pile.setAttribute('aria-label', tr('Mở danh sách {n} file của {name}', { n: room.files.length, name: room.name }))
  }

  return { root, pile, fill, run: neon.run }
}

function fileButton(file: FileCard, state: FileState, open: Open): HTMLButtonElement {
  const button = make('button', `file is-${state}`)
  button.type = 'button'
  explain(button, () => ({ title: file.name, step: file.folder, note: tr('Bấm để mở') }))
  button.append(make('i'), make('span', '', file.name), make('small', '', file.folder.split('/').slice(-3).join('/')), make('b', '', tr(FILE_WORDS[state])))
  button.onclick = () => open(file)

  return button
}

// Takes a file off the list. The file itself stays where it is.
function removeButton(file: FileCard, remove: Remove): HTMLButtonElement {
  const button = make('button', 'remove', '×')
  button.type = 'button'
  button.setAttribute('aria-label', tr('Bỏ {name} khỏi danh sách', { name: file.name }))
  explain(button, () => ({ title: tr('Bỏ khỏi danh sách'), note: tr('File trên máy vẫn còn') }))
  button.onclick = () => remove([file])

  return button
}

// The list of the files of one area, under the same sign as the area has. The sign is as wide as the list may be.
const LIST = { wide: 520, letter: 16 }

export function newList(panel: HTMLElement, open: Open, remove: Remove, close: () => void) {
  const [head, neon, shut, list, all] = [make('header'), newNeon(), make('button', '', '×'), make('ul'), make('button', 'remove-all')]
  shut.type = all.type = 'button'
  shut.setAttribute('aria-label', tr('Đóng danh sách file'))
  shut.onclick = close
  head.append(neon.root, shut)
  panel.append(head, list, all)
  explain(all, () => ({ title: tr('File trên máy vẫn còn') }))
  let shown = ''

  function fill(room: Room, tube: number, stateOf: (file: FileCard) => FileState) {
    neon.light(room.name, tube, LIST.wide, LIST.letter)
    const states = room.files.map(stateOf)
    const key = JSON.stringify([room.name, room.files, states])
    if (key === shown) return
    shown = key
    panel.setAttribute('aria-label', tr('File của {name}', { name: room.name }))
    all.hidden = room.files.length < 2
    write(all, tr('Bỏ tất cả {n} file', { n: room.files.length }))
    all.onclick = () => remove(room.files)
    list.replaceChildren(...room.files.map((file, i) => {
      const item = make('li')
      item.append(fileButton(file, states[i]!, open), removeButton(file, remove))

      return item
    }))
  }

  return { fill, run: neon.run }
}
