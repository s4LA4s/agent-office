import { bust } from '../hooks/people/crowd'
import { personOf } from '../hooks/people/roll'
import type { Look } from '../hooks/settings'
import type { Room } from '../types'
import { newNeon } from './cards'
import { make } from './dom'
import { KITS } from './kits'
import { nodeOf } from './stage'
import { tr } from '../hooks/tongue'

const FACES = 8
const MOST = 10_000

// Another character for Claude, and another decoration, for one session.
export function newWardrobe(panel: HTMLElement, pick: (id: string, look: Look) => void, close: () => void) {
  const [head, neon, shut, body] = [make('header'), newNeon(), make('button', '', '×'), make('div', 'choices')]
  const [faces, others, kits, usual] = [make('div', 'faces'), make('button', 'wide', tr('Xem nhân vật khác')), make('div', 'kits'), make('button', 'wide', tr('Về như ban đầu'))]
  for (const button of [shut, others, usual]) button.type = 'button'
  shut.setAttribute('aria-label', tr('Đóng bảng trang trí'))
  shut.onclick = close
  head.append(neon.root, shut)
  body.append(make('h3', '', tr('Nhân vật')), faces, others, make('h3', '', tr('Phòng')), kits, usual)
  panel.append(head, body)
  let open: { room: Room; tube: number; look: Look; page: number } | null = null

  function choice(picture: HTMLCanvasElement, words: string, isChosen: boolean, look: Look) {
    const button = make('button')
    button.type = 'button'
    button.setAttribute('aria-pressed', String(isChosen))
    button.setAttribute('aria-label', words)
    button.append(picture)
    button.onclick = () => choose(look)

    return button
  }

  function draw() {
    if (open === null) return
    const { room, tube, look, page } = open
    const tintNow = look.tint ?? room.lead.tint
    faces.replaceChildren(...Array.from({ length: FACES }, (_, i) => {
      const tint = (page * FACES + i) % MOST

      return choice(nodeOf(bust(personOf(room.id, { id: 'lead', look: 0, tint }), 'happy'), 1), tr('Nhân vật {n}', { n: tint + 1 }), tint === tintNow, { ...look, tint })
    }))
    kits.replaceChildren(...KITS.map((kit, i) => {
      const button = choice(nodeOf(kit.corner(), 1), tr(kit.name), i === tube, { ...look, kit: i })
      button.append(make('span', '', tr(kit.name)))

      return button
    }))
  }

  function choose(look: Look) {
    if (open === null) return
    pick(open.room.id, look)
    open = { ...open, look, tube: look.kit ?? open.tube }
    neon.light(open.room.name, open.tube, 520, 16)
    draw()
  }
  others.onclick = () => {
    if (open !== null) open.page += 1
    draw()
  }
  usual.onclick = () => choose({ tint: null, kit: null })

  return {
    run: neon.run,
    show(room: Room, tube: number, look: Look) {
      open = { room, tube, look, page: Math.floor((look.tint ?? room.lead.tint) / FACES) }
      panel.setAttribute('aria-label', tr('Trang trí phòng {name}', { name: room.name }))
      neon.light(room.name, tube, 520, 16)
      draw()
    },
  }
}
