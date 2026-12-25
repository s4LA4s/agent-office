import type { Room } from '../types'
import { make, write } from './dom'
import { explain } from './tips'
import { appOf, inOrder, lowOf, matches, statusOf, summaryOf, tipOfRoom } from './words'
import { tr } from '../hooks/tongue'

type Does = { go: (id: string) => void; start: (room: Room) => void; hide: (id: string) => void; bring: (id: string) => void; low: () => number }
type Row = { root: HTMLLIElement; area: HTMLButtonElement; name: HTMLElement; state: HTMLElement; start: HTMLButtonElement; side: HTMLButtonElement }

// The list of all sessions. It opens upwards from its button in the bar.
export function newSessions(drawer: HTMLElement, toggle: HTMLButtonElement, does: Does) {
  const [list, find] = [drawer.querySelector('ul')!, drawer.querySelector('input')!]
  const [count, badge] = [make('span'), make('b')]
  toggle.append(count, badge)
  const [divider, nothing] = [make('li', 'divider', tr('Đang ẩn')), make('li', 'nothing', tr('Không có session nào tên như vậy.'))]
  const rows = new Map<string, Row>()
  let here: readonly Room[] = []
  let away: readonly Room[] = []
  let places: string[] = []
  let current: string | undefined

  function newRow(id: string): Row {
    const row = { root: make('li'), area: make('button'), name: make('span'), state: make('small'), start: make('button', 'side', '↗'), side: make('button', 'side') }
    row.area.type = row.start.type = row.side.type = 'button'
    row.area.append(row.name, row.state)
    row.area.onclick = () => {
      if (away.some(room => room.id === id)) does.bring(id)
      open(false)
      does.go(id)
    }
    row.side.onclick = () => (away.some(room => room.id === id) ? does.bring(id) : does.hide(id))
    row.start.onclick = () => {
      const room = [...here, ...away].find(room => room.id === id)
      open(false)
      if (room) does.start(room)
    }
    row.root.append(row.area, row.start, row.side)
    rows.set(id, row)

    return row
  }

  // The nodes stay the same while the words change, so that a click that has begun still ends on its row.
  function fillRow(room: Room, isAway: boolean, now: number): Row {
    const row = rows.get(room.id) ?? newRow(room.id)
    const { tone, words, more } = statusOf(room, now, does.low())
    const kind = `area is-${tone}${isAway ? ' is-hidden' : ''}`
    if (row.area.className !== kind) row.area.className = kind
    // The row says it all, unless its name is cut off. A card would only cover the rows beside it.
    explain(row.area, () => (row.name.scrollWidth > row.name.clientWidth ? tipOfRoom(room, Date.now(), does.low()) : null))
    row.area.setAttribute('aria-current', String(room.id === current))
    write(row.name, room.name)
    row.area.toggleAttribute('data-codex', room.app === 'codex')
    row.state.classList.toggle('is-low', lowOf(room, does.low()) !== null)
    write(row.state, more ? `${words} · ${more}` : words)
    row.start.setAttribute('aria-label', tr('Mở {name} trong {app}', { name: room.name, app: appOf(room) }))
    explain(row.start, () => ({ title: tr('Mở trong {app}', { app: appOf(room) }) }))
    write(row.side, isAway ? tr('Hiện') : '×')
    row.side.setAttribute('aria-label', tr(isAway ? 'Hiện lại phòng {name}' : 'Tạm ẩn phòng {name}', { name: room.name }))
    explain(row.side, () => (isAway ? { title: tr('Hiện lại phòng này') } : { title: tr('Tạm ẩn phòng này'), note: tr('Session không bị ảnh hưởng. Phòng hiện lại khi bạn nhắn tiếp.') }))
    row.root.hidden = !matches(room.name, find.value)

    return row
  }

  function draw() {
    const now = Date.now()
    const summary = summaryOf([...here, ...away], now)
    write(count, summary.count)
    write(badge, summary.badge)
    badge.className = summary.tone === null ? '' : `is-${summary.tone}`
    if (drawer.hidden) return
    // Each keeps its place while the list is open, or it would slip away from under the mouse.
    const placeOf = (room: Room) => (places.includes(room.id) ? places.indexOf(room.id) : Infinity)
    const inPlace = (rooms: readonly Room[]) => [...rooms].sort((a, b) => placeOf(a) - placeOf(b) || 0)
    const [shown, hidden] = [inPlace(here).map(room => fillRow(room, false, now).root), inPlace(away).map(room => fillRow(room, true, now).root)]
    divider.hidden = hidden.every(row => row.hidden)
    nothing.hidden = [...shown, ...hidden].some(row => !row.hidden)
    const nodes = [...shown, divider, ...hidden, nothing]
    if (nodes.length !== list.children.length || nodes.some((node, i) => list.children[i] !== node)) list.replaceChildren(...nodes)
  }

  function open(isOpen: boolean) {
    if (drawer.hidden === !isOpen) return
    drawer.hidden = !isOpen
    toggle.setAttribute('aria-expanded', String(isOpen))
    find.value = ''
    places = inOrder([...here, ...away], Date.now()).map(room => room.id)
    draw()
    if (isOpen) find.focus()
  }

  find.addEventListener('input', draw)
  find.addEventListener('keydown', event => {
    if (event.key !== 'Enter') return
    const first = [...list.children].find(row => row instanceof HTMLLIElement && !row.hidden && row.querySelector('.area'))
    first?.querySelector('button')?.click()
  })

  return {
    open,
    isOpen: () => !drawer.hidden,
    fill(shown: readonly Room[], hidden: readonly Room[]) {
      here = shown
      away = hidden
      for (const id of rows.keys()) if (![...here, ...away].some(room => room.id === id)) rows.delete(id)
      draw()
    },
    mark(id: string | undefined) {
      current = id
      draw()
    },
  }
}
