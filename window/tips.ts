import { make } from './dom'
import { gaugeColor } from './words'
import type { Tip } from './words'

const WAIT_MS = 350
const EDGE = 8
const asked = new WeakMap<Element, () => Tip | null>()

// Says what a button does, or what a row is about, when the mouse rests on it.
export function explain(node: Element, tip: () => Tip | null) {
  asked.set(node, tip)
}

function partsOf({ title, tone, state, marks, step, racks = [], bars = [], note }: Tip): HTMLElement[] {
  const parts = [make('b', 'tip-title', title)]
  if (state !== undefined) parts.push(make('span', 'tip-state', state))
  if (marks !== undefined) {
    const blocks = make('span', 'tip-steps')
    blocks.append(...marks.map(mark => make('i', `is-${mark}`)))
    parts.push(blocks)
  }
  if (step !== undefined) parts.push(make('span', 'tip-step', step))
  for (const { label, status } of racks) parts.push(make('span', `tip-rack is-${status}`, label))
  for (const { name, used, more } of bars) {
    const [bar, line, fill] = [make('span', 'tip-bar'), make('span'), make('i')]
    fill.style.cssText = `width:${Math.min(100, used)}%;background:${gaugeColor(used)}`
    line.append(fill)
    bar.append(make('span', '', name), make('span', '', `${used}%`), line)
    if (more !== '') bar.append(make('small', '', more))
    parts.push(bar)
  }
  if (note !== undefined) parts.push(make('small', 'tip-note', note))

  return parts
}

export function newTips(node: HTMLElement) {
  let shown = ''
  let over: { node: Element; at: number } | null = null

  document.addEventListener('pointerover', event => {
    let target = event.target instanceof Element ? event.target : null
    while (target !== null && !asked.has(target)) target = target.parentElement
    if (target !== over?.node) over = target && { node: target, at: performance.now() }
  })
  document.documentElement.addEventListener('pointerleave', () => (over = null))
  // A button that was pressed has said enough until the mouse comes back.
  document.addEventListener('pointerdown', () => over && (over.at = Infinity))

  function draw(tip: Tip) {
    const key = JSON.stringify(tip)
    if (key !== shown) {
      shown = key
      node.className = tip.tone === undefined ? '' : `is-${tip.tone}`
      node.replaceChildren(...partsOf(tip))
    }
    node.hidden = false
  }

  function put(x: number, y: number) {
    node.style.left = `${Math.round(Math.max(EDGE, Math.min(x, innerWidth - node.offsetWidth - EDGE)))}px`
    node.style.top = `${Math.round(Math.max(EDGE, Math.min(y, innerHeight - node.offsetHeight - EDGE)))}px`
  }

  return {
    // found: what lies under the mouse in the picture, and where to show it.
    show(found: { tip: Tip; x: number; y: number } | null) {
      const box = over?.node.getBoundingClientRect()
      if (over !== null && box !== undefined && box.width > 0) {
        const tip = performance.now() - over.at < WAIT_MS ? null : asked.get(over.node)!()
        if (tip === null) return (node.hidden = true)
        draw(tip)

        return put(box.left + box.width / 2 - node.offsetWidth / 2, box.top > innerHeight / 2 ? box.top - node.offsetHeight - 10 : box.bottom + 10)
      }
      if (found === null) return (node.hidden = true)
      draw(found.tip)
      put(found.x, found.y)
    },
  }
}
