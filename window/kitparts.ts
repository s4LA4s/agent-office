// What all decorations of an area are made of: the places of a decoration, cloths, rugs, and the shapes that more than one of them needs.
import { Pix, edge, slab, tone } from '../hooks/people/brush'
import type { Tone } from '../hooks/people/brush'
import { SPINES, between, rug, screen } from './room'
import type { Text } from '../hooks/tongue'

export type Kit = {
  name: Text
  rug: () => Pix
  sofa: string
  seat?: { back: () => Pix; front: () => Pix }
  screen: () => Pix
  hang: () => Pix
  corner: () => Pix
  side: () => Pix
  // The colours of the leaves that fall from what is a plant.
  leaves?: { corner?: readonly string[]; side?: readonly string[] }
}

// Each shape gets an outline of its own, and a later one lies in front. What a shape draws on `all` gets no outline.
export type Draw = (pix: Pix, all: Pix) => unknown
export const lay = (w: number, h: number) => (...shapes: Draw[]) => (): Pix => {
  const all = new Pix(w, h)
  for (const draw of shapes) {
    const one = new Pix(w, h)
    draw(one, all)
    all.put(edge(one, false), 0, 0)
  }

  return all
}
export const corner = lay(40, 60)
export const side = lay(34, 44)
export const hang = lay(320, 62)
export const seat = lay(92, 62)

export const GOLD = tone('#bfa05c')
export const WALNUT = tone('#7d5644')
export const RED = tone('#a8504a')
export const STRAW = tone('#d6c493', 0.8)

// ---- cloths and rugs

export const cloth = (color: string, step: number, paint: (x: number, y: number, c: Tone) => string) => (): Pix => {
  const [pix, c] = [screen(), tone(color, step)]
  for (let y = 8; y < 56; y += 1) for (let x = 5; x < 635; x += 1) if (x < 80 || x % 80 > 2) pix.set(x, y, y === 8 || x === 5 || x === 634 ? c.shade : paint(x, y, c))

  return pix
}

export const mat = (color: string, step: number, paint: (pix: Pix, c: Tone) => unknown, fringe?: string) => (): Pix => {
  const [pix, c] = [new Pix(122, 66), tone(color, step)]
  pix.rect(3, 1, 116, 62, c.base)
  paint(pix, c)
  const all = [...pix.dots]
  const isBare = (x: number, y: number) => y < 0 || y > 65 || all[y * 122 + x] === null
  pix.over(0, 0, 122, 66, (now, x, y) => (isBare(x, y - 1) || isBare(x, y - 2) ? tone(now, step).light : isBare(x, y + 1) || isBare(x, y + 2) ? tone(now, step).shade : now))
  if (fringe) for (let y = 1; y < 63; y += 3) pix.rect(0, y, 3, 1, fringe).rect(119, y, 3, 1, fringe)

  return pix
}
export const ring = (pix: Pix, by: number, color: string, w = 1) => pix.rect(3 + by, 1 + by, 116 - 2 * by, w, color).rect(3 + by, 63 - by - w, 116 - 2 * by, w, color).rect(3 + by, 1 + by, w, 62 - 2 * by, color).rect(119 - by - w, 1 + by, w, 62 - 2 * by, color)
export const weave = (pix: Pix, c: Tone) => {
  const thread = between(c.base, c.shade)
  for (let y = 2; y < 62; y += 2) for (let x = 4 + (y % 4); x < 118; x += 4) if (pix.get(x, y) === c.base) pix.set(x, y, thread)
}

// ---- shapes that more than one kit needs

export const pot = (cx: number, y: number, w: number, h: number, c: Tone, taper = 0.18): Draw => pix => {
  for (let j = 0; j < h; j += 1) {
    const half = Math.round(w / 2 - (j < 3 ? 0 : 1 + j * taper))
    pix.rect(cx - half, y + j, half * 2, 1, c.base).rect(cx - half, y + j, 2, 1, c.light).rect(cx + half - 3, y + j, 3, 1, c.shade)
  }
  pix.rect(cx - w / 2, y, w, 1, c.glint).rect(cx - w / 2 + 1, y + 3, w - 2, 1, c.deep)
}

export function books(pix: Pix, x: number, end: number, base: number, tall: number, n: number) {
  for (; x < end - 1; n += 1) {
    const [w, h, c] = [Math.min(2 + ((n * 7) % 3), end - x), tall - ((n * 5) % 4), tone(SPINES[n % 10]!, 0.9)]
    if (n % 7 !== 4) pix.rect(x, base - h, w, h, c.base).rect(x, base - h, 1, h, c.light).rect(x + w - 1, base - h, 1, h, c.shade).rect(x, base - h + 2, w, 1, c.glint)
    x += w
  }
}

export const framed = (x: number, y: number, w: number, h: number, c: Tone, mount: string, wide = 3): Draw => pix => slab(pix, x, y, w, h, c, 0).rect(x + wide - 1, y + wide - 1, w - 2 * wide + 2, h - 2 * wide + 2, c.deep).rect(x + wide, y + wide, w - 2 * wide, h - 2 * wide, mount)

export function stool(pix: Pix, cx: number, y: number, w: number, h: number, c: Tone) {
  const leg = Math.round(w / 5) + 1
  for (let j = 3; j < h; j += 1) {
    const half = Math.round(w / 2 - 1 + j * 0.06)
    pix.rect(cx - half, y + j, half * 2, 1, c.base).rect(cx - half, y + j, 1, 1, c.light).rect(cx + half - leg, y + j, leg, 1, c.shade)
    if (j > h * 0.5) pix.rect(cx - half + leg, y + j, 2 * (half - leg), 1, null)
  }
  pix.rect(cx - w / 2 + leg, y + Math.floor(h * 0.5) + 1, 1, 1, c.base).rect(cx + w / 2 - leg - 1, y + Math.floor(h * 0.5) + 1, 1, 1, c.shade)
  for (let x = cx - w / 2 + leg; x < cx + w / 2 - leg; x += 3) pix.rect(x, y + 5, 1, Math.floor(h * 0.5) - 6, c.deep)

  return pix.box(cx - w / 2, y, w, 3, c.light, 1).rect(cx - w / 2 + 1, y, w - 2, 1, c.glint).rect(cx - w / 2 + 1, y + 3, w - 2, 1, c.deep)
}
