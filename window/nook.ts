import { bust } from '../hooks/people/crowd'
import { Pix } from '../hooks/people/kit'
import { RARE } from '../hooks/people/rare'
import { personOf } from '../hooks/people/roll'
import type { Person } from '../hooks/people/roll'
import { make, write } from './dom'
import type { EventKind } from './events'
import { BOOK, GOODS, TREATS } from './shop'
import type { Purse } from './shop'
import { nodeOf } from './stage'
import { explain } from './tips'
import { WARES } from './wares'
import type { WareId } from './wares'
import { tr } from '../hooks/tongue'

type Does = { buy: (id: WareId) => void; store: (id: WareId) => void; find: (id: WareId) => void; call: (kind: EventKind) => void }

// The shop: things for the fair, and small events that can be called at once.
export function newShop(root: HTMLElement, does: Does) {
  const [treats, goods] = [make('div', 'treats'), make('div', 'goods')]
  root.append(make('h3', '', tr('Gọi ngay')), treats, make('h3', '', tr('Đồ cho hội chợ ở cuối văn phòng')), goods)
  const calls = TREATS.map(({ id, name, price }) => {
    const button = make('button', 'wide', `${tr(name)} · ${price}`)
    button.type = 'button'
    button.onclick = () => does.call(id)
    treats.append(button)

    return { id, price, button }
  })
  const cards = GOODS.map(({ id, name, price, about }) => {
    const [card, picture, buy] = [make('div', 'ware'), make('button', 'shown'), make('button', 'wide')]
    // What is larger than the card is shown at half its size.
    picture.append(nodeOf(WARES[id].picture(0), WARES[id].h > 100 ? 0.5 : 1))
    buy.type = picture.type = 'button'
    picture.setAttribute('aria-label', tr(name))
    picture.onclick = () => does.find(id)
    card.append(picture, make('b', '', tr(name)), make('small', '', tr(about)), buy)
    goods.append(card)

    return { id, price, card, picture, buy }
  })

  return {
    // able: what can happen now.
    draw(purse: Purse, able: readonly EventKind[]) {
      for (const { id, price, button } of calls) {
        button.disabled = purse.coins < price || !able.includes(id)
        explain(button, () => (id === 'ufo' && !able.includes(id) ? { title: tr('UFO chỉ bay ban đêm') } : null))
      }
      for (const { id, price, card, picture, buy } of cards) {
        const [isOwned, isStored] = [purse.owned.includes(id), purse.stored.includes(id)]
        card.className = `ware${isOwned ? ' is-owned' : ''}`
        write(buy, isOwned ? (isStored ? tr('Bày ra') : tr('Cất đi')) : tr('Mua · {n} xu', { n: price }))
        picture.disabled = !isOwned || isStored
        explain(picture, () => (picture.disabled ? null : { title: tr('Bấm để xem nó ở đâu') }))
        buy.disabled = !isOwned && purse.coins < price
        buy.onclick = () => (isOwned ? does.store(id) : does.buy(id))
      }
    },
  }
}

// One character of each kind to show for it.
function modelOf(id: string): Person {
  const rare = RARE.find(one => one.id === id)
  if (rare) return rare.person
  for (let tint = 0; ; tint += 1) {
    const person = personOf('book', { id: 'model', look: 1 + (tint % 7), tint })
    if (person.kind === id || tint > 3000) return person
  }
}
function shadowOf(pix: Pix): Pix {
  const dark = new Pix(pix.w, pix.h)
  pix.dots.forEach((dot, i) => (dark.dots[i] = dot === null ? null : '#574a78'))

  return dark
}

// The book: everybody who was met, and the shadows of those who were not.
export function newBook(root: HTMLElement) {
  const [head, page] = [make('h3'), make('div', 'faces')]
  root.append(head, page)
  let drawn = ''

  return {
    draw({ met }: Purse) {
      const key = JSON.stringify(met)
      if (key === drawn) return
      drawn = key
      write(head, tr('Đã gặp {met}/{all}. Bấm vào khách đi dạo để làm quen.', { met: BOOK.filter(({ id }) => met[id]).length, all: BOOK.length }))
      page.replaceChildren(...[...BOOK].sort((a, b) => Number(b.isRare) - Number(a.isRare)).map(({ id, name, isRare, hint }) => {
        const times = met[id] ?? 0
        const picture = bust(modelOf(id), 'happy')
        const card = make('div', `face${isRare ? ' is-rare' : ''}`)
        card.append(nodeOf(times > 0 ? picture : shadowOf(picture), 1), make('span', '', times > 0 ? tr(name) : '???'))
        explain(card, () => ({ title: times > 0 ? tr(name) : '???', state: tr(hint), ...(times > 0 && { note: tr('Đã gặp {n} lần', { n: times }) }) }))

        return card
      }))
    },
  }
}
