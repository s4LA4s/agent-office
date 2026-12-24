import { NAME_MOST, SPECIAL, cleanName, faceOf } from './director'
import type { Director } from './director'
import { make } from './dom'
import { nodeOf } from './stage'
import { tr } from '../hooks/tongue'

const FACES = 12

// Where the person gives themselves a name and a character.
export function newBadge(root: HTMLElement, change: (director: Director) => void) {
  const [label, name, special, crowd, others] = [make('label', 'named', tr('Tên trên đầu nhân vật')), make('input'), make('div', 'faces'), make('div', 'faces'), make('button', 'wide', tr('Xem nhân vật khác'))]
  Object.assign(name, { type: 'text', maxLength: NAME_MOST, placeholder: tr('Để trống thì không hiện tên'), autocomplete: 'off', spellcheck: false })
  label.append(name)
  others.type = 'button'
  root.append(label, make('h3', '', tr('Nhân vật đặc biệt')), special, make('h3', '', tr('Nhân viên và khách')), crowd, others)
  let now: Director = { name: '', face: 'boss' }
  let page = 0

  function choice(face: Director['face'], words: string) {
    const button = make('button')
    button.type = 'button'
    button.setAttribute('aria-label', words)
    button.setAttribute('aria-pressed', String(face === now.face))
    button.append(nodeOf(faceOf(face), 1))
    button.onclick = () => set({ ...now, face })

    return button
  }
  function set(next: Director) {
    const isSame = next.face === now.face
    now = next
    change(now)
    if (!isSame) draw()
  }
  function draw() {
    special.replaceChildren(...SPECIAL.map(({ id, name }) => choice(id, tr(name))))
    crowd.replaceChildren(...Array.from({ length: FACES }, (_, i) => choice(page * FACES + i, tr('Nhân vật {n}', { n: page * FACES + i + 1 }))))
  }
  name.oninput = () => set({ ...now, name: cleanName(name.value).trimEnd() })
  others.onclick = () => {
    page += 1
    draw()
  }

  return {
    show(director: Director) {
      now = director
      page = typeof now.face === 'number' ? Math.floor(now.face / FACES) : 0
      name.value = now.name
      draw()
    },
  }
}
