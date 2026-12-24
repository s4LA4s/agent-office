import { make } from './dom'
import { KINDS, boxFor } from './places'
import type { Desk, Place } from './places'
import { tr } from '../hooks/tongue'
import type { Text } from '../hooks/tongue'

// The choice of a place for the window: first what kind of place, then which one. Each is a small picture of the person's own screen.
export function newPlacer(root: HTMLElement, choose: (place: Place) => void) {
  const [kinds, spots] = [make('div', 'spots'), make('div', 'spots')]
  for (const [group, words] of [[kinds, 'Kiểu cửa sổ'], [spots, 'Vị trí']] as const) {
    group.setAttribute('role', 'group')
    group.setAttribute('aria-label', tr(words))
  }
  const which = make('h3', '', tr('Vị trí'))
  root.append(kinds, which, spots)

  function button(place: Place, name: Text, isChosen: boolean, desk: Desk) {
    const { x, y, w, h } = boxFor(place, desk)
    const { w: wide, h: high } = desk.free
    const [one, screen, window] = [make('button', 'spot'), make('i', 'desk'), make('i')]
    screen.style.aspectRatio = `${wide} / ${high}`
    window.style.cssText = `left:${(x / wide) * 100}%;top:${(y / high) * 100}%;width:${(w / wide) * 100}%;height:${(h / high) * 100}%`
    screen.append(window)
    one.type = 'button'
    one.setAttribute('aria-pressed', String(isChosen))
    one.append(screen, make('span', '', tr(name)))
    one.onclick = () => choose(place)

    return one
  }

  return {
    draw(now: Place, desk: Desk) {
      kinds.replaceChildren(...KINDS.map(({ kind, name, spots }) => button(kind === now.kind ? now : { kind, at: spots[0]![0] }, name, kind === now.kind, desk)))
      const { kind, spots: all } = KINDS.find(one => one.kind === now.kind)!
      // They keep their room, so that nothing jumps.
      for (const one of [which, spots]) one.classList.toggle('is-away', all.length === 1)
      spots.replaceChildren(...all.map(([at, name]) => button({ kind, at }, name, at === now.at, desk)))
    },
  }
}
