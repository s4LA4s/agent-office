// Shapes that carry their own light: from the top left, in the four tones of one colour.
import { Pix } from './kit'
import { hex, hsl, lineOf, tone } from './tone'
import type { Tone } from './tone'
export { Pix, hex, hsl, tone }
export type { Tone }
export const t = (color: string, step = 1) => tone(color, step)
type Lit = { flat?: number; steps?: 3 | 4 }
// n falls from 1 at the lit spot, up and left of the middle, to about -0.6 at the far edge.
const pick = (c: Tone, n: number, steps: number) => (n > 0.8 && steps === 4 ? c.glint : n > 0.52 ? c.light : n < -0.46 ? c.deep : n < -0.14 ? c.shade : c.base)
export function ball(pix: Pix, cx: number, cy: number, rx: number, ry: number, c: Tone, o: Lit = {}) {
  const { flat = 1, steps = 3 } = o
  return pix.oval(cx, cy, rx, ry, (dx, dy) => pick(c, 1 - Math.hypot(dx + 0.36, dy + 0.46) * (flat < 1 ? 0.96 : 1.04), steps))
}
// A box with round corners, lit at the top and the left edge, dark at the right and below.
export function slab(pix: Pix, x: number, y: number, w: number, h: number, c: Tone, r = 2) {
  pix.box(x, y, w, h, c.base, r)
  const edge = (i: number, j: number) => pix.get(i, j) !== null
  for (let i = x + r; i < x + w - r; i += 1) { pix.set(i, y, c.light); pix.set(i, y + h - 1, c.shade); if (h > 7) pix.set(i, y + h - 2, c.shade) }
  for (let j = y + r; j < y + h - r; j += 1) { pix.set(x, j, c.light); for (let k = 1; k <= (w > 9 ? 3 : 2); k += 1) if (edge(x + w - k, j)) pix.set(x + w - k, j, c.shade) }
  return pix
}
// A bar from point to point, w pixels wide.
export function bar(pix: Pix, x0: number, y0: number, x1: number, y1: number, w: number, c: Tone) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), isFlat = Math.abs(x1 - x0) > Math.abs(y1 - y0)
  for (let i = 0; i <= n; i += 1) {
    const [x, y] = [Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n)]
    for (let k = 0; k < w; k += 1) pix.set(x + (isFlat ? 0 : k - Math.floor(w / 2)), y + (isFlat ? k - Math.floor(w / 2) : 0), k === 0 ? c.light : k === w - 1 && w > 2 ? c.shade : c.base)
  }
  return pix
}
// The outline of a shape takes a dark tone of whatever it borders. An open shape stands on something, so its lower side has none.
export function edge(pix: Pix, isOpen = true) {
  const before = [...pix.dots], at = (x: number, y: number) => (x < 0 || y < 0 || x >= pix.w || y >= pix.h ? null : before[y * pix.w + x]!)
  for (let y = 0; y < pix.h; y += 1) for (let x = 0; x < pix.w; x += 1) {
    if (at(x, y)) continue
    const near = at(x, y + 1) ?? at(x + 1, y) ?? at(x - 1, y) ?? (isOpen ? null : at(x, y - 1))
    if (near) pix.set(x, y, lineOf(near))
  }

  return pix
}
