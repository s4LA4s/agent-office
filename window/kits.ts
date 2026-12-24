// Eight ways to furnish an area, so that no two sessions look alike, and three small things for the states.
import { Pix, ball, bar, edge, slab, tone } from '../hooks/people/brush'
import type { Tone } from '../hooks/people/brush'
import { speck } from '../hooks/people/kit'
import { BRASS, DARK, LEAF, METAL, PAPER, SPINES, WOOD, between, leafAt, rug, screen } from './room'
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
const corner = lay(40, 60)
const side = lay(34, 44)
const hang = lay(320, 62)
const seat = lay(92, 62)

export const GOLD = tone('#bfa05c')
export const WALNUT = tone('#7d5644')
export const RED = tone('#a8504a')
const PLASTIC = tone('#c2665a', 0.9)
export const STRAW = tone('#d6c493', 0.8)
const BARK = tone('#9c7d5c', 0.8)
const CLAY = tone('#b9785c')
const GREEN = tone(LEAF.shade)
const GREENS = [LEAF.base, LEAF.light, LEAF.shade]
const NIGHT = '#241f38'

// ---- cloths and rugs

const cloth = (color: string, step: number, paint: (x: number, y: number, c: Tone) => string) => (): Pix => {
  const [pix, c] = [screen(), tone(color, step)]
  for (let y = 8; y < 56; y += 1) for (let x = 5; x < 635; x += 1) if (x < 80 || x % 80 > 2) pix.set(x, y, y === 8 || x === 5 || x === 634 ? c.shade : paint(x, y, c))

  return pix
}

const BLOCKS = ['....................', '..aa........b.......', '...aa.......bbb.....', '....................', '........c.......dd..', '.......ccc......dd..', '....................', '.e..................', '.e.....aaaa......b..', '.ee.............bb..', '................b...', '....................']

const mat = (color: string, step: number, paint: (pix: Pix, c: Tone) => unknown, fringe?: string) => (): Pix => {
  const [pix, c] = [new Pix(122, 66), tone(color, step)]
  pix.rect(3, 1, 116, 62, c.base)
  paint(pix, c)
  const all = [...pix.dots]
  const isBare = (x: number, y: number) => y < 0 || y > 65 || all[y * 122 + x] === null
  pix.over(0, 0, 122, 66, (now, x, y) => (isBare(x, y - 1) || isBare(x, y - 2) ? tone(now, step).light : isBare(x, y + 1) || isBare(x, y + 2) ? tone(now, step).shade : now))
  if (fringe) for (let y = 1; y < 63; y += 3) pix.rect(0, y, 3, 1, fringe).rect(119, y, 3, 1, fringe)

  return pix
}
const ring = (pix: Pix, by: number, color: string, w = 1) => pix.rect(3 + by, 1 + by, 116 - 2 * by, w, color).rect(3 + by, 63 - by - w, 116 - 2 * by, w, color).rect(3 + by, 1 + by, w, 62 - 2 * by, color).rect(119 - by - w, 1 + by, w, 62 - 2 * by, color)
const weave = (pix: Pix, c: Tone) => {
  const thread = between(c.base, c.shade)
  for (let y = 2; y < 62; y += 2) for (let x = 4 + (y % 4); x < 118; x += 4) if (pix.get(x, y) === c.base) pix.set(x, y, thread)
}

function straw(pix: Pix, c: Tone) {
  const [red, green, dark] = [tone('#a8605a'), tone('#7d9468'), between(c.base, c.shade)]
  for (let y = 1; y < 63; y += 2) pix.rect(3, y, 116, 1, dark)
  for (let x = 9; x < 119; x += 8) for (let y = 1; y < 63; y += 1) pix.set(x, y, y % 2 ? c.shade : dark)
  ring(pix, 0, green.base, 3)
  ring(pix, 6, red.base, 2)
  ring(pix, 10, green.base)
  for (let y = 15; y < 48; y += 8) for (const x of [16, 101]) pix.rows(x, y, ['..r..', '.rgr.', 'rgGgr', '.rgr.', '..r..'], { r: red.base, g: c.light, G: green.shade })
}

function gilded(pix: Pix, c: Tone) {
  ring(pix, 5, GOLD.base)
  ring(pix, 8, c.light)
  weave(pix, c)
  for (const [x, flip] of [[13, 1], [108, -1]] as const) for (const [y, turn] of [[11, 1], [52, -1]] as const) for (let i = 0; i < 9; i += 1) pix.set(x + i * flip, y, GOLD.shade).set(x, y + i * turn, GOLD.shade).set(x + Math.min(i, 5) * flip, y + Math.min(i, 5) * turn, GOLD.base)
  for (const x of [16, 105]) for (let j = -7; j <= 7; j += 1) for (const s of [-1, 1]) pix.set(x + s * Math.round((7 - Math.abs(j)) / 2), 32 + j, GOLD.base)
}

function leafy(pix: Pix, c: Tone) {
  const far = (x: number, y: number, by: number) => Math.abs((x + 0.5 - 61) / (58 - by)) ** 3 + Math.abs((y + 0.5 - 32) / (31 - by)) ** 3
  weave(pix, c)
  for (let i = 0; i < 26; i += 1) {
    const a = (i * Math.PI * 2) / 26
    leafAt(pix, Math.round(61 + 47 * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.7), Math.round(32 + 21 * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.7), 4, 2, a + 1.57 + (i % 2 ? 0.6 : -0.6), tone(i % 3 ? c.shade : between(c.shade, c.deep), 0.5))
  }
  for (let y = 0; y < 66; y += 1) for (let x = 0; x < 122; x += 1) if (far(x, y, 0) > 1) pix.set(x, y, null); else if (far(x, y, 3) > 1 && far(x, y, 2) <= 1) pix.set(x, y, c.glint)
}

function grid(pix: Pix, c: Tone) {
  const [line, glow] = [tone('#565f8c').base, '#8a7bab']
  for (let x = 11; x < 119; x += 10) pix.rect(x, 1, 1, 62, line)
  for (let y = 2; y < 63; y += 10) pix.rect(3, y, 116, 1, line)
  for (const [x, y] of [[1, 1], [2, 1], [2, 2], [8, 4], [9, 4], [9, 3], [1, 4], [8, 1]] as const) pix.rect(2 + x * 10, 3 + y * 10, 9, 9, c.light)
  ring(pix, 3, glow)
  for (const x of [3, 116]) for (const y of [1, 60]) pix.rect(x, y, 3, 3, null)
}

function dunes(pix: Pix, c: Tone) {
  const blue = tone('#93b1ba', 0.6)
  for (const x of [8, 18, 28, 88, 98, 108]) pix.rect(x, 1, x % 20 === 8 ? 6 : 3, 62, blue.base).rect(x, 1, 1, 62, blue.light)
  weave(pix, c)
}

function rubber(pix: Pix, c: Tone) {
  for (let y = 5; y < 60; y += 5) for (let x = 14 + (y % 2) * 3; x < 108; x += 6) pix.rect(x, y, 2, 2, c.light).set(x + 1, y + 1, c.shade)
  for (const x of [4, 109]) for (let y = 1; y < 63; y += 1) for (let i = 0; i < 9; i += 1) pix.set(x + i, y, (x + i + y) % 12 < 6 ? '#b8a266' : c.deep)
  for (let x = 3; x < 119; x += 12) pix.rect(x, 1, 6, 2, null).rect(x + 6, 61, 6, 2, null)
}

function brick(pix: Pix, c: Tone) {
  const cream = '#d9c39a'
  ring(pix, 4, cream)
  ring(pix, 11, cream)
  for (let x = 9; x < 112; x += 8) for (const y of [7, 54]) pix.rows(x, y, ['aaaaa', 'a...a', 'a.a.a'], { a: GOLD.base })
  for (let y = 15; y < 46; y += 8) for (const x of [9, 110]) pix.rows(x, y, ['aaa', 'a.a', 'a..', 'aaa'], { a: GOLD.base })
  weave(pix, c)
  for (const x of [22, 98]) pix.oval(x, 32, 7, 7, c.shade).rows(x - 4, 28, ['...pp...', '..pppp..', 'pp.pp.pp', 'pppggppp', '.ppggpp.', '..pppp..', '.ppp.ppp', '.pp...pp'], { p: '#d8a9a0', g: GOLD.light })
}

// ---- shapes that more than one kit needs

export const pot = (cx: number, y: number, w: number, h: number, c: Tone, taper = 0.18): Draw => pix => {
  for (let j = 0; j < h; j += 1) {
    const half = Math.round(w / 2 - (j < 3 ? 0 : 1 + j * taper))
    pix.rect(cx - half, y + j, half * 2, 1, c.base).rect(cx - half, y + j, 2, 1, c.light).rect(cx + half - 3, y + j, 3, 1, c.shade)
  }
  pix.rect(cx - w / 2, y, w, 1, c.glint).rect(cx - w / 2 + 1, y + 3, w - 2, 1, c.deep)
}

function books(pix: Pix, x: number, end: number, base: number, tall: number, n: number) {
  for (; x < end - 1; n += 1) {
    const [w, h, c] = [Math.min(2 + ((n * 7) % 3), end - x), tall - ((n * 5) % 4), tone(SPINES[n % 10]!, 0.9)]
    if (n % 7 !== 4) pix.rect(x, base - h, w, h, c.base).rect(x, base - h, 1, h, c.light).rect(x + w - 1, base - h, 1, h, c.shade).rect(x, base - h + 2, w, 1, c.glint)
    x += w
  }
}

const framed = (x: number, y: number, w: number, h: number, c: Tone, mount: string, wide = 3): Draw => pix => slab(pix, x, y, w, h, c, 0).rect(x + wide - 1, y + wide - 1, w - 2 * wide + 2, h - 2 * wide + 2, c.deep).rect(x + wide, y + wide, w - 2 * wide, h - 2 * wide, mount)

function stool(pix: Pix, cx: number, y: number, w: number, h: number, c: Tone) {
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

// ---- 0 warm wood

// A heart that hangs with its tip down, with slits from the rim to the middle rib.
const MONSTERA = ['...aaa...bbb...', '.aaaaaa.bbbbbb.', 'aaaaaaagbbbbbbb', 'a...aaagbbb...b', 'aaaaaaagbbbbbbb', 'aa....agb....bb', '.aaaaaagbbbbbb.', '.aa...agb...bb.', '..aaaaagbbbbb..', '....a.agb.b....', '....aaagbbb....', '.....aagbb.....', '......agb......', '.......g.......']
const monstera = (x: number, y: number, c: Tone): Draw => pix => pix.rows(x, y, MONSTERA, { a: c.light, b: c.base, g: c.shade })
const stems = (pix: Pix) => { for (const [x, y] of [[20, 6], [9, 12], [30, 11], [10, 28], [30, 28]] as const) bar(pix, 20, 45, x, y, 2, GREEN) }

const lowShelf: Draw = pix => {
  pix.rect(2, 17, 30, 27, DARK.deep).rect(2, 17, 2, 27, WOOD.light).rect(30, 17, 2, 27, WOOD.shade)
  books(pix, 5, 29, 28, 9, 2)
  books(pix, 5, 29, 40, 9, 11)
  pix.rect(4, 28, 26, 2, WOOD.base).rect(4, 28, 26, 1, WOOD.light).rect(4, 40, 26, 4, WOOD.shade).rect(4, 40, 26, 1, WOOD.light)
  pix.rect(1, 14, 32, 4, WOOD.base).rect(1, 14, 32, 1, WOOD.glint).rect(1, 17, 32, 1, WOOD.shade)
}
const radio: Draw = pix => slab(pix, 3, 4, 17, 10, CLAY, 1).rect(5, 6, 6, 6, CLAY.deep).rect(6, 7, 1, 4, CLAY.shade).rect(8, 7, 1, 4, CLAY.shade).rect(13, 6, 5, 2, PAPER.base).rect(13, 9, 2, 2, BRASS.light).rect(16, 9, 2, 2, BRASS.light).line(17, 3, 19, 1, METAL.base)

const dial: Draw = pix => {
  pix.oval(25, 30, 13, 13, WOOD.shade).oval(24.5, 29.5, 12.3, 12.3, WOOD.light).oval(25, 30, 10, 10, PAPER.base)
  pix.over(15, 20, 21, 21, (c, x, y) => (c === PAPER.base && x + y > 61 ? PAPER.shade : c))
  for (const [x, y] of [[24, 21], [24, 37], [16, 29], [32, 29]] as const) pix.rect(x, y, 2, 2, DARK.shade)
  pix.rect(24, 24, 2, 7, '#3a2a3f').rect(24, 29, 6, 2, '#3a2a3f').rect(24, 29, 2, 2, RED.light)
}
const hills: Draw = (pix, all) => {
  framed(278, 17, 35, 27, DARK, PAPER.base)(pix, all)
  pix.rect(283, 22, 25, 17, '#a9c6cc').oval(301, 27, 3, 3, '#f0d596')
  for (let x = 0; x < 25; x += 1) pix.rect(283 + x, 39 - Math.round(7 + 4 * Math.sin(x / 3.6 + 1)), 1, Math.round(7 + 4 * Math.sin(x / 3.6 + 1)), '#7f9a9c').rect(283 + x, 39 - Math.round(4 + 2 * Math.sin(x / 5 + 3)), 1, Math.round(4 + 2 * Math.sin(x / 5 + 3)), '#6f9270')
}

// ---- 1 iced tea on the pavement

const pole: Draw = pix => {
  bar(pix, 35, 2, 35, 59, 3, tone('#a98f5e'))
  for (const y of [14, 28, 42]) pix.rect(34, y, 3, 1, '#6f5a3c')
  bar(pix, 21, 3, 36, 3, 2, tone('#a98f5e'))
}
const nuts: Draw = pix => {
  const bag = tone('#d9c7a3', 0.8)
  pix.rect(26, 5, 1, 3, bag.deep).box(22, 8, 10, 13, bag.base, 2).rect(23, 9, 1, 9, bag.glint).rect(29, 10, 3, 10, bag.shade).rect(24, 7, 6, 2, '#b3aca6')
  for (const [x, y] of [[24, 11], [28, 11], [26, 13], [24, 15], [28, 15], [26, 17]] as const) pix.rect(x, y, 2, 2, '#a9814f').set(x, y, '#c9a26c')
}
const jar: Draw = pix => {
  const [tea, glass] = [tone('#b5854f'), tone('#cfdedb', 0.7)]
  pix.box(4, 16, 21, 24, glass.base, 2).rect(5, 23, 19, 16, tea.base).rect(5, 23, 19, 2, tea.glint).rect(21, 25, 3, 14, tea.shade).rect(6, 37, 17, 2, tea.shade)
  pix.rect(6, 19, 1, 18, glass.glint).rect(7, 21, 1, 13, '#ffffff').rect(5, 16, 19, 1, '#ffffff').rect(5, 18, 19, 1, glass.shade)
  for (const [x, y] of [[10, 24], [15, 25], [18, 23]] as const) pix.rect(x, y, 4, 3, '#e6d9bd').rect(x, y, 3, 1, '#ffffff')
}
const glassAt = (x: number, y: number, isFull: boolean): Draw => pix => pix.rect(x, y, 7, 8, '#dbe7e4').rect(x + 1, y + 2, 5, 5, isFull ? '#b5854f' : '#c3d3d0').rect(x + 1, y, 1, 7, '#ffffff').rect(x + 5, y + 2, 1, 5, isFull ? '#94663c' : '#a9bdbb')

const wheels = (all: Pix) => {
  for (const cx of [8.5, 25.5]) {
    all.oval(cx, 36, 8, 8, (dx, dy, x, y) => { const d = Math.hypot(dx, dy); return d > 0.74 ? '#352c3f' : d > 0.6 ? METAL.light : x === Math.floor(cx) || y === 35 || Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.09 ? '#b3aca6' : null })
  }
}
const bicycle: Draw = pix => {
  const [frame, seatOf] = [tone('#6f9a94'), tone('#7d5644')]
  bar(pix, 8, 35, 13, 24, 2, frame); bar(pix, 13, 24, 16, 36, 2, frame); bar(pix, 16, 36, 24, 23, 2, frame); bar(pix, 13, 26, 24, 24, 2, frame); bar(pix, 24, 20, 26, 36, 2, frame); bar(pix, 8, 36, 16, 36, 2, frame)
  pix.rect(9, 21, 8, 3, seatOf.base).rect(9, 21, 8, 1, seatOf.light).rect(19, 17, 6, 2, METAL.base).rect(18, 18, 3, 2, seatOf.base).rect(15, 35, 4, 4, METAL.shade).rect(16, 36, 2, 2, METAL.light)
}
const basket: Draw = pix => {
  pix.rect(24, 16, 9, 8, STRAW.base).rect(24, 16, 9, 1, STRAW.glint)
  for (let y = 18; y < 24; y += 2) for (let x = 25; x < 32; x += 2) pix.set(x + ((y / 2) % 2), y, STRAW.deep)
}

// The rows of a bamboo hat, seen from the side, with its ribbon.
const hat = (cx: number): Draw => (pix, all) => {
  for (const s of [-1, 1]) for (const i of [0, 1]) all.line(cx + s * 10 + i, 34, cx + s * 4 + i, 47, '#a57f92').line(cx + s * 4 + i, 47, cx + i - 1, 49, '#8a6579')
  for (let j = 0; j < 21; j += 1) {
    const half = Math.round(1 + j * 0.82)
    for (let x = -half; x < half; x += 1) pix.set(cx + x, 16 + j, j % 4 === 3 ? STRAW.shade : x < -half * 0.35 ? STRAW.light : x > half * 0.45 ? STRAW.shade : STRAW.base)
  }
  pix.rect(cx - 15, 37, 30, 1, STRAW.shade).rect(cx - 11, 38, 22, 1, STRAW.deep).rect(cx - 1, 16, 2, 2, STRAW.deep)
}
const bulbs: Draw = (pix, all) => {
  for (let x = 6; x <= 314; x += 1) all.set(x, 2 + 4 * (1 - (((x - 6) % 44) / 22 - 1) ** 2), '#4a3a44')
  for (let x = 11; x < 314; x += 11) if ((x - 6) % 44 > 2) { const y = Math.round(3 + 4 * (1 - (((x - 6) % 44) / 22 - 1) ** 2)); pix.rect(x - 1, y, 3, 4, '#f3dc9c').rect(x, y + 1, 1, 1, '#fffbe8').rect(x - 1, y, 3, 1, '#8a6a50') }
}

const benchBack: Draw = pix => {
  for (const x of [12, 44, 76]) slab(pix, x, 19, 4, 22, WALNUT, 0)
  for (const y of [18, 26]) pix.rect(9, y, 74, 6, WOOD.base).rect(9, y, 74, 1, WOOD.glint).rect(9, y + 5, 74, 1, WOOD.shade).rect(20 + y, y + 3, 14, 1, WOOD.shade).rect(12, y + 2, 9, 1, WOOD.shade)
}
const benchFront: Draw = pix => {
  pix.rect(7, 42, 78, 12, '#4a3038').rect(7, 48, 78, 2, WALNUT.shade)
  for (const x of [15, 71]) pix.rect(x, 42, 6, 15, WOOD.shade).rect(x, 42, 2, 15, WOOD.base)
  pix.rect(6, 36, 80, 4, WOOD.light).rect(6, 36, 80, 1, WOOD.glint).rect(6, 40, 80, 3, WOOD.shade).rect(6, 42, 80, 1, WOOD.deep).rect(24, 38, 17, 1, WOOD.base).rect(53, 38, 12, 1, WOOD.base)
}

// ---- 2 library

const tallShelf: Draw = pix => {
  pix.rect(2, 5, 33, 55, '#33202c').rect(2, 5, 3, 55, WALNUT.light).rect(32, 5, 3, 55, WALNUT.shade)
  for (let i = 0; i < 5; i += 1) {
    const y = 15 + i * 10
    books(pix, 6, 31, y, 8, i * 6 + 1)
    pix.rect(5, y, 27, 2, WALNUT.base).rect(5, y, 27, 1, WALNUT.light)
  }
  pix.rect(5, 57, 27, 3, WALNUT.shade).box(1, 1, 35, 5, WALNUT.base, 1).rect(2, 1, 33, 1, WALNUT.glint).rect(1, 5, 35, 1, WALNUT.deep)
}
const ladder: Draw = pix => {
  for (let y = 11; y < 58; y += 8) pix.rect(26 - Math.round((y - 4) / 14), y, 12, 2, WOOD.base).rect(26 - Math.round((y - 4) / 14), y, 12, 1, WOOD.light)
  bar(pix, 26, 4, 22, 59, 2, WOOD)
  bar(pix, 37, 4, 36, 59, 2, WOOD)
}

const globe: Draw = pix => {
  const [sea, land] = [tone('#7f9da3'), tone('#b7a272')]
  ball(pix, 16, 15, 11, 11, sea)
  const isLand = (x: number, y: number) => [[11, 9, 5, 3.5], [14, 13, 2, 3], [15, 20, 3, 5], [23, 11, 4.5, 5], [22, 18, 2, 2.5]].some(([cx, cy, rx, ry]) => ((x - cx!) / rx!) ** 2 + ((y - cy!) / ry!) ** 2 < 1)
  pix.over(4, 3, 26, 26, (c, x, y) => (!isLand(x, y) ? c : c === sea.light ? land.light : c === sea.base ? land.base : c === sea.shade ? land.shade : land.deep))
}
const globeStand: Draw = pix => {
  for (let i = -20; i <= 22; i += 1) { const a = i * 0.075; pix.rect(16 + 13.4 * Math.cos(a), 15 + 13.4 * Math.sin(a), 2, 2, i < 0 ? GOLD.light : GOLD.shade) }
  pix.rect(15, 28, 5, 2, GOLD.base).rect(16, 30, 3, 8, WALNUT.base).rect(16, 30, 1, 8, WALNUT.light).rect(14, 33, 7, 2, WALNUT.light).rect(10, 38, 15, 2, WALNUT.base).rect(10, 38, 15, 1, WALNUT.light)
  pix.rect(7, 40, 21, 4, WALNUT.shade).rect(7, 40, 21, 1, WALNUT.light).rect(13, 42, 9, 2, null)
}

const chart: Draw = (pix, all) => {
  const [old, sea] = [tone('#d8c69c', 0.8), '#a5b3a3']
  framed(7, 13, 37, 33, WALNUT, old.base)(pix, all)
  pix.rect(10, 16, 31, 27, sea).oval(17, 23, 7, 6, old.base).oval(22, 28, 5, 4, old.base).oval(33, 34, 7, 7, old.base).oval(30, 21, 4, 3, old.base)
  for (const [x, y] of [[16, 21], [17, 20], [18, 21], [33, 37], [34, 36], [35, 37]] as const) pix.set(x, y, old.deep).set(x, y + 1, old.shade)
  for (const [x, y] of [[19, 27], [21, 30], [23, 33], [26, 35], [29, 34]] as const) pix.rect(x, y, 2, 1, RED.shade)
  pix.line(32, 30, 36, 34, RED.base).line(36, 30, 32, 34, RED.base).rows(12, 34, ['..k..', '..k..', 'kkwkk', '..k..', '..k..'], { k: WALNUT.deep, w: old.glint })
}
const sitter: Draw = (pix, all) => {
  framed(281, 10, 30, 38, GOLD, '#52604f')(pix, all)
  const [fur, coat] = [tone('#c28f5c'), tone('#6a4452')]
  pix.box(286, 35, 20, 10, coat.base, 3).rect(287, 37, 1, 8, coat.light).rect(302, 37, 3, 8, coat.shade).rect(295, 38, 2, 7, GOLD.base)
  pix.rect(288, 18, 4, 5, fur.base).rect(300, 18, 4, 5, fur.shade).rect(288, 17, 2, 2, fur.light).rect(302, 17, 2, 2, fur.shade).box(288, 21, 16, 13, fur.base, 2).rect(290, 21, 11, 1, fur.light).rect(301, 23, 3, 9, fur.shade)
  pix.box(292, 28, 8, 6, PAPER.base, 1).rect(291, 25, 2, 3, NIGHT).rect(299, 25, 2, 3, NIGHT).rect(295, 28, 2, 1, RED.light).rect(287, 34, 18, 3, PAPER.base)
  for (let x = 288; x < 305; x += 3) pix.rect(x, 34, 1, 3, PAPER.deep)
}

// ---- 3 glasshouse

const frond = (x1: number, y1: number, lift: number, c: Tone, long: number): Draw => pix => {
  const [x0, y0] = [20, 19]
  for (let i = 0; i <= 40; i += 1) {
    const at = i / 40
    const x = x0 + (x1 - x0) * at, y = y0 + (y1 - y0) * at - lift * 4 * at * (1 - at)
    const drop = Math.max(1, Math.round(long * Math.sin(Math.PI * Math.min(1, 0.12 + at * 0.8))) - (Math.round(x) % 3 === 0 ? 2 : 0))
    for (let j = 0; j <= drop; j += 1) pix.set(x, y + j, j === 0 ? c.light : j < drop * 0.55 ? c.base : c.shade)
  }
}
const trunk: Draw = pix => {
  for (let y = 18; y < 50; y += 1) pix.rect(18 + Math.round(1.2 * Math.sin(y / 9)), y, 4, 1, y % 4 === 0 ? BARK.deep : BARK.shade).set(18 + Math.round(1.2 * Math.sin(y / 9)), y, BARK.base)
}
const wicker: Draw = (pix, all) => {
  pot(20, 45, 20, 15, STRAW, 0.12)(pix, all)
  pix.over(10, 49, 20, 10, (c, x, y) => ((x + (Math.floor(y / 2) % 2) * 2) % 4 === 0 ? STRAW.shade : c))
}

const bench: Draw = pix => {
  for (const x of [3, 27]) pix.rect(x, 29, 4, 15, WOOD.shade).rect(x, 29, 1, 15, WOOD.light)
  pix.rect(1, 26, 32, 4, WOOD.light).rect(1, 26, 32, 1, WOOD.glint).rect(1, 29, 32, 1, WOOD.shade)
}
const can: Draw = pix => {
  const zinc = tone('#8fa6a3')
  for (const [a, b, c, d] of [[10, 12, 4, 13], [4, 13, 3, 18], [3, 18, 9, 23]] as const) bar(pix, a, b, c, d, 2, zinc)
  bar(pix, 22, 22, 29, 11, 3, zinc)
  slab(pix, 9, 10, 14, 16, zinc, 1).rect(9, 14, 14, 1, zinc.shade).rect(10, 10, 12, 1, zinc.glint).rect(11, 16, 1, 7, zinc.glint)
  pix.rect(27, 8, 6, 2, zinc.light).rect(28, 10, 4, 1, zinc.shade)
  for (const [x, y] of [[11, 8], [12, 7], [19, 7], [20, 8]] as const) pix.rect(x, y, 2, 2, zinc.base)
  pix.rect(13, 6, 7, 2, zinc.light)
}
const sprout = (cx: number, c: Tone): Draw => pix => { for (const [x, y, a] of [[-2, 33, -2.4], [2, 33, -0.7], [0, 32, -1.57]] as const) leafAt(pix, cx + x, y, 3, 1.6, a, c) }

const ivy: Draw = pix => {
  const greens = [tone('#5f8a5f'), tone('#77a06c'), tone('#4d7455')]
  const leaf = (x: number, y: number, n: number) => { const c = greens[n % 3]!; pix.rows(x - 2, y, ['.a.b.', 'aabbb', 'aabbs', '.abs.', '..s..'], { a: c.light, b: c.base, s: c.shade }) }
  for (let x = 9, n = 0; x < 312; x += 4, n += 1) leaf(x, 1 + Math.floor(speck(n, 3) * 6), n * 5 + Math.floor(speck(n, 8) * 3))
  for (const [x, low] of [[9, 47], [16, 32], [22, 20], [29, 37], [36, 24], [41, 15], [280, 18], [286, 29], [292, 22], [298, 42], [305, 30], [311, 50]] as const) {
    pix.line(x, 4, x, low, GREEN.shade)
    for (let y = 7, n = x; y < low; y += 5, n += 1) leaf(Math.max(9, Math.min(311, x + (n % 2 ? 1 : -1))), y, n)
  }
}

// ---- 4 arcade

const INVADER = ['..a.....a..', '...a...a...', '..aaaaaaa..', '.aa.aaa.aa.', 'aaaaaaaaaaa', 'a.aaaaaaa.a', 'a.a.....a.a', '...aa.aa...']
const cabinet: Draw = pix => {
  const c = tone('#5b557d')
  slab(pix, 5, 8, 30, 52, c, 0).rect(5, 57, 30, 3, c.deep)
  pix.rect(8, 12, 24, 20, NIGHT).rect(10, 14, 20, 16, '#27355c').rect(10, 14, 20, 1, '#3d4f80').rect(10, 14, 1, 16, '#3d4f80')
  pix.rows(12, 16, ['a.a.a.a.a.a.a.a.', 'aaa.aaa.aaa.aaa.', '.a...a...a...a..'], { a: '#9fe3d6' }).rows(12, 20, ['bbb.bbb.bbb.....', 'b.b.b.b.b.b.....'], { b: '#e8a9c0' }).rect(19, 23, 1, 3, '#f6e6a8').rows(17, 27, ['..g..', '.ggg.', 'ggggg'], { g: '#f6e6a8' })
  pix.rect(9, 42, 4, 14, '#b77f98').rect(13, 42, 3, 14, '#7fa6ad').rect(20, 43, 11, 12, c.deep).rect(21, 44, 9, 10, c.shade).rect(23, 46, 5, 3, '#f0c27a').rect(24, 47, 3, 1, NIGHT).rect(22, 51, 7, 2, NIGHT)
}
const marquee: Draw = pix => pix.box(3, 1, 34, 10, '#d9a9bc', 1).rect(4, 1, 32, 1, '#f3d3de').rect(4, 10, 32, 1, '#a8738a').rows(12, 3, ['kkk.k...kkk.k.k', 'k.k.k...k.k.k.k', 'kkk.k...kkk.kkk', 'k...k...k.k..k.', 'k...kkk.k.k..k.'], { k: '#5a3a5c' })
const panel: Draw = pix => {
  const c = tone('#7a7299')
  pix.rect(3, 34, 34, 4, c.light).rect(3, 34, 34, 1, c.glint).rect(3, 38, 34, 3, c.shade).rect(10, 30, 2, 5, METAL.light).oval(11, 29, 2.6, 2.6, '#c9605a').set(10, 28, '#eba79b')
  for (const [x, y, color] of [[20, 35, '#9fe3d6'], [25, 35, '#f6e6a8'], [30, 35, '#e8a9c0']] as const) pix.rect(x, y, 3, 2, color)
}

const vending: Draw = pix => {
  const c = tone('#a85f5c')
  slab(pix, 3, 1, 28, 43, c, 1).rect(4, 41, 26, 3, c.deep).rect(6, 4, 17, 25, NIGHT).rect(7, 5, 15, 23, '#dfe8ea')
  for (let row = 0; row < 3; row += 1) {
    for (let i = 0; i < 4; i += 1) { const can = tone(['#6f97a8', '#b8645a', '#c9ac62', '#7d9a6c', '#8a7296'][(i * 2 + row * 3) % 5]!); pix.rect(8 + i * 4 - (i > 2 ? 1 : 0), 6 + row * 8, 3, 5, can.base).rect(8 + i * 4 - (i > 2 ? 1 : 0), 6 + row * 8, 1, 5, can.light).rect(8 + i * 4 - (i > 2 ? 1 : 0), 6 + row * 8, 3, 1, METAL.glint) }
    pix.rect(7, 11 + row * 8, 15, 1, METAL.shade).rect(7, 12 + row * 8, 15, 1, '#c4d0d4')
  }
  pix.rect(25, 5, 4, 7, NIGHT).rect(26, 6, 2, 2, '#9fe3d6').rect(26, 10, 1, 1, '#f0c27a').rect(25, 15, 4, 2, METAL.light).rect(26, 18, 2, 4, METAL.shade).rect(6, 32, 17, 7, c.deep).rect(7, 33, 15, 5, NIGHT).rect(7, 36, 15, 2, '#4a4460')
}

const poster: Draw = pix => {
  pix.rect(8, 11, 35, 38, PAPER.base).rect(8, 11, 35, 1, PAPER.glint).rect(42, 11, 1, 38, PAPER.shade).rect(10, 13, 31, 28, '#3d4a6e')
  for (const [x, y] of [[12, 15], [37, 17], [14, 36], [34, 37], [25, 14]] as const) pix.set(x, y, '#c9d3e6')
  INVADER.forEach((row, j) => [...row].forEach((dot, i) => { if (dot === 'a') pix.rect(15 + i * 2, 19 + j * 2, 2, 2, j < 3 ? '#a9d8cc' : '#86bdb4') }))
  pix.rect(12, 43, 17, 3, '#b77f98').rect(32, 43, 7, 3, '#7fa6ad')
}
const joystick: Draw = pix => {
  const [board, base, knob] = [tone('#d4c9b4', 0.8), tone('#5b557d'), tone('#b8605a')]
  pix.box(278, 12, 35, 36, board.base, 3).rect(281, 12, 29, 1, board.glint).rect(278, 15, 1, 30, board.glint).rect(311, 15, 2, 30, board.shade).rect(281, 46, 29, 2, board.shade)
  pix.rect(294, 24, 4, 14, METAL.shade).rect(294, 24, 2, 14, METAL.light)
  slab(pix, 284, 36, 24, 7, base, 1).rect(290, 35, 12, 2, base.deep).rect(301, 38, 3, 2, '#f0c27a')
  ball(pix, 296, 21, 6, 6, knob, { steps: 4 })
}

// ---- 5 seaside

const board: Draw = pix => {
  const c = tone('#e6dcc6', 0.7)
  for (let j = 0; j < 57; j += 1) {
    const half = Math.round(8.6 * (1 - Math.abs((j - 31) / (j < 31 ? 31.5 : 34)) ** 2.4))
    const color = (x: number) => { const d = j - Math.abs(x) * 0.5; return d > 17 && d < 24 ? '#7fa3aa' : d >= 26 && d < 28 ? '#cf9482' : d >= 40 && d < 43 ? '#7fa3aa' : x === 0 ? c.shade : x < -half + 2 ? c.glint : x > half - 4 ? c.shade : c.base }
    for (let x = -half; x < half; x += 1) pix.set(17 + x, 1 + j, color(x))
  }
}
const sand: Draw = pix => {
  const c = tone('#dcc79c', 0.7)
  pix.oval(20, 60, 18.5, 7.5, (dx, dy, x, y) => (dy < -0.75 ? c.light : speck(x, y, 4) > 0.86 ? c.shade : dx > 0.6 ? c.shade : c.base))
}
const shell: Draw = pix => {
  const c = tone('#d8a89c', 0.8)
  pix.rows(24, 49, ['.....lbl.....', '..lb.lbl.bs..', '.lbsblblbsbs.', 'lbsblbblbbsbs', 'lbsblbblbbsbs', '.lbslbblbsbs.', '..bslbblbss..', '...slbblbs...', '....sbbbs....', '...bbsssbb...', '...ssssss....'], { l: c.glint, b: c.base, s: c.shade })
}

const coolBox: Draw = pix => {
  const [c, lid] = [tone('#7398a6'), tone('#e6e0d0', 0.8)]
  slab(pix, 3, 28, 28, 16, c, 0).rect(3, 30, 28, 2, lid.base).rect(3, 42, 28, 2, c.deep).rows(13, 33, ['...i...', '.i.i.i.', '..iii..', 'iiiiiii', '..iii..', '.i.i.i.', '...i...'], { i: lid.glint }).rect(4, 34, 3, 1, lid.base).rect(4, 38, 3, 1, lid.base).rect(4, 34, 1, 5, lid.base).rect(27, 34, 3, 1, lid.base).rect(27, 38, 3, 1, lid.base).rect(29, 34, 1, 5, lid.base)
  slab(pix, 1, 23, 32, 7, lid, 2).rect(4, 26, 26, 1, lid.shade)
}
const beachBall: Draw = pix => {
  const colors = ['#c47868', '#f1ead8', '#d9b86a', '#f1ead8', '#7398a6', '#f1ead8'].map(color => tone(color, 0.8))
  pix.oval(17, 12.5, 10.5, 10.5, (dx, dy) => {
    const c = colors[Math.floor(((Math.atan2(dy + 0.32, dx + 0.14) + Math.PI) / (Math.PI * 2)) * 6 + 3.4) % 6]!
    const n = Math.hypot(dx + 0.36, dy + 0.46)

    return Math.hypot(dx + 0.14, dy + 0.32) < 0.18 ? '#ffffff' : n > 1.2 ? c.shade : n < 0.5 ? c.light : c.base
  })
}

const buoy: Draw = pix => {
  const [white, red] = [tone('#efe7d6', 0.8), tone('#b8605a')]
  pix.oval(25, 31, 16, 16, (dx, dy) => {
    const d = Math.hypot(dx, dy), turn = ((Math.atan2(dy, dx) / Math.PI + 2.125) * 2) % 1, c = turn < 0.5 ? red : white

    return d < 0.46 ? null : d > 0.88 && dx + dy > 0 ? c.shade : d < 0.58 && dx + dy < 0 ? c.shade : d > 0.6 && d < 0.8 && dx + dy < -0.3 ? c.light : c.base
  })
}
const rope: Draw = (_pix, all) => all.line(25, 6, 14, 20, '#b39a74').line(25, 6, 36, 20, '#b39a74').rect(24, 5, 3, 2, BRASS.shade).line(289, 6, 289, 22, '#b39a74').line(301, 6, 301, 22, '#b39a74')
const fish: Draw = pix => {
  const c = tone('#8fadb2')
  for (let j = -9; j <= 9; j += 1) pix.rect(304 + Math.round((9 - Math.abs(j)) * 0.7), 30 + j, 10 - Math.round((9 - Math.abs(j)) * 0.7) - (Math.abs(j) < 3 ? 3 - Math.abs(j) : 0), 1, j < 0 ? c.base : c.shade)
  for (let i = 0; i < 7; i += 1) pix.rect(288 + i * 2, 19 + Math.floor(Math.abs(i - 2) * 0.8), 2, 5, c.shade)
  pix.oval(293, 30, 15, 9, (dx, dy) => (dx > 0.05 && dx < 0.2 ? '#cf9482' : dx > 0.42 && dx < 0.55 ? '#cf9482' : dy < -0.45 ? c.light : dy > 0.4 ? '#e4ddcb' : c.base))
  pix.rect(283, 26, 4, 4, PAPER.base).rect(284, 27, 2, 2, NIGHT).rect(279, 33, 5, 1, c.deep).line(289, 27, 289, 34, c.shade).box(293, 32, 6, 3, c.shade, 1)
}

// ---- 6 workshop

const drawers: Draw = pix => {
  const c = tone('#9c5a54')
  for (const x of [5, 30]) pix.rect(x, 55, 5, 5, '#3a3440').rect(x + 1, 56, 2, 2, METAL.shade)
  slab(pix, 2, 25, 36, 31, c, 1).rect(1, 22, 38, 3, METAL.base).rect(1, 22, 38, 1, METAL.glint).rect(2, 25, 36, 1, c.deep)
  for (const [y, h] of [[27, 5], [33, 5], [39, 6], [46, 8]] as const) pix.rect(5, y, 30, h, c.light).rect(5, y + h - 1, 30, 1, c.deep).rect(34, y, 1, h, c.deep).rect(6, y + 1, 28, h - 2, c.base).rect(12, y + 1, 16, 2, METAL.light).rect(12, y + 2, 16, 1, METAL.shade)
}
const helmet: Draw = pix => {
  const c = tone('#cfae62')
  pix.oval(13, 21, 9, 10, (dx, dy) => (dy > -0.1 ? null : Math.abs(dx + 0.05) < 0.14 ? c.glint : dx < -0.3 ? c.light : dx > 0.4 ? c.shade : c.base)).rect(2, 19, 22, 2, c.light).rect(2, 20, 22, 1, c.shade)
}
const drivers: Draw = pix => {
  for (const [x, y, color] of [[27, 7, '#b8605a'], [30, 4, '#7398a6'], [33, 8, '#cfae62']] as const) pix.rect(x, y, 2, 7, color).rect(x, y + 7, 1, 6, METAL.light)
  slab(pix, 26, 14, 10, 8, tone('#7f8f86'), 0)
}

const carton = (x: number, y: number, w: number, h: number): Draw => pix => {
  const [c, tape] = [tone('#bf9a6c'), tone('#dcc9a0', 0.8)]
  const middle = x + Math.floor(w / 2) - 2
  pix.rect(x, y, w, h, c.base).rect(x, y, w, 5, c.light).rect(x, y, w, 1, c.glint).rect(x, y + 5, w, 1, c.shade).rect(x, y + 6, 1, h - 6, c.light).rect(x + w - 3, y + 6, 3, h - 6, c.shade)
  pix.rect(middle, y, 4, 5, tape.base).rect(middle, y + 5, 4, 4, tape.shade).rect(middle, y, 4, 1, tape.glint)
}
const marks: Draw = (_pix, all) => all.rows(7, 32, ['..a..', '.aaa.', 'aaaaa', '..a..', '..a..', '..a..'], { a: '#7a5540' }).rect(6, 39, 7, 1, '#7a5540').rect(20, 33, 8, 6, PAPER.base).rect(21, 35, 6, 1, PAPER.deep).rect(21, 37, 4, 1, PAPER.deep)

const saw: Draw = pix => {
  for (let i = 0; i < 25; i += 1) { const h = 10 - Math.floor(i / 5); pix.rect(18 + i, 14, 1, h, METAL.light).rect(18 + i, 14, 1, 1, METAL.glint).set(18 + i, 14 + h - 1, METAL.shade); if (i % 3 !== 2) pix.set(18 + i, 14 + h, METAL.shade) }
  pix.box(8, 12, 12, 15, WOOD.base, 2).rect(10, 12, 8, 1, WOOD.glint).rect(8, 14, 1, 11, WOOD.light).rect(17, 15, 3, 10, WOOD.shade).box(11, 16, 5, 7, WOOD.deep, 1).rect(12, 17, 3, 5, null)
}
const spanner: Draw = pix => {
  pix.rect(15, 38, 20, 4, METAL.base).rect(15, 38, 20, 1, METAL.glint).rect(15, 41, 20, 1, METAL.shade).rect(19, 39, 12, 1, METAL.shade)
  for (const [cx, dir] of [[12, -1], [38, 1]] as const) { ball(pix, cx, 40, 5, 6, METAL); pix.rect(dir < 0 ? 7 : 39, 38, 4, 4, null) }
}
const hammer: Draw = pix => {
  pix.rect(288, 22, 4, 29, WOOD.base).rect(288, 22, 1, 29, WOOD.light).rect(291, 22, 1, 29, WOOD.shade).rect(287, 40, 6, 11, RED.base).rect(287, 40, 1, 11, RED.light).rect(291, 40, 2, 11, RED.shade)
  pix.rect(284, 14, 10, 8, METAL.base).rect(284, 14, 10, 1, METAL.glint).rect(284, 20, 10, 2, METAL.shade).rect(279, 13, 5, 10, METAL.light).rect(279, 21, 5, 2, METAL.shade)
  pix.rect(294, 14, 3, 5, METAL.base).rect(294, 14, 3, 1, METAL.glint).rect(297, 15, 2, 5, METAL.base).rect(299, 17, 1, 5, METAL.shade).rect(294, 19, 3, 1, METAL.shade)
}
const screwdriver: Draw = pix => pix.box(303, 13, 7, 15, '#cfae62', 2).rect(304, 15, 1, 10, '#ecd394').rect(307, 14, 2, 13, '#a3844a').rect(305, 28, 3, 2, METAL.shade).rect(306, 30, 2, 17, METAL.light).rect(307, 30, 1, 17, METAL.shade).rect(305, 47, 4, 3, METAL.base)
const pegs: Draw = (_pix, all) => { for (const [x, y] of [[13, 9], [35, 9], [25, 34], [289, 10], [306, 9]] as const) all.rect(x, y, 2, 5, METAL.deep) }

// ---- 7 new year

const kumquat: Draw = pix => {
  const c = tone('#5c8458')
  for (let y = 2; y < 44; y += 1) {
    const half = 3.5 + 14.5 * Math.sin((Math.min(1, (y - 2) / 32) * Math.PI) / 2) - Math.max(0, y - 36) * 1.2
    for (let x = Math.ceil(20 - half - speck(1, y >> 1) * 1.6); x <= 20 + half - 1 + speck(2, y >> 1) * 1.6; x += 1) {
      const [n, side] = [speck(x >> 1, y >> 1, 7), (x - 20) / half + (y - 24) / 40]
      pix.set(Math.max(1, Math.min(38, x)), y, n > 0.82 ? c.glint : n < 0.2 ? c.deep : side < -0.35 ? c.light : side > 0.45 ? c.shade : c.base)
    }
  }
}
const fruits: Draw = (_pix, all) => {
  const c = tone('#dd9d50')
  for (const [x, y] of [[18, 6], [13, 13], [23, 12], [18, 18], [9, 22], [27, 20], [14, 26], [22, 27], [31, 28], [5, 31], [10, 35], [18, 34], [26, 35], [33, 36], [21, 40]] as const) all.box(x - 1, y - 1, 6, 6, '#3f5540', 1).box(x, y, 4, 4, c.base, 1).rect(x + 1, y, 1, 2, c.glint).rect(x + 1, y + 3, 2, 1, c.shade).set(x + 3, y + 2, c.shade)
}
const potOfLuck: Draw = (pix, all) => {
  pot(20, 45, 24, 15, RED, 0.2)(pix, all)
  pix.rect(10, 49, 20, 1, GOLD.light).oval(20, 55, 4, 4, GOLD.base).rect(18, 51, 3, 1, GOLD.light).rect(19, 54, 2, 2, RED.deep)
}

const vase: Draw = pix => {
  const c = tone('#dfe3e0', 0.8)
  for (let j = 0; j < 19; j += 1) {
    const half = [4, 4, 3, 3, 3, 4, 6, 7, 8, 8, 8, 8, 8, 7, 7, 6, 6, 5, 6][j]!
    pix.rect(17 - half, 25 + j, half * 2, 1, c.base).rect(17 - half, 25 + j, 2, 1, c.glint).rect(17 + half - 3, 25 + j, 3, 1, c.shade)
  }
  pix.rect(14, 28, 6, 1, '#6f8bac').rect(9, 33, 15, 1, '#6f8bac').rect(10, 39, 14, 1, '#6f8bac').rows(12, 34, ['.b...b..b', 'bbb.bbbb.', '.b.b.b..b', '..b...bb.'], { b: '#6f8bac' })
}
const branch: Draw = pix => {
  for (const [a, b, c, d] of [[17, 27, 15, 17], [15, 17, 20, 8], [20, 8, 18, 3], [15, 18, 7, 12], [7, 12, 5, 5], [18, 13, 27, 9], [27, 9, 30, 4], [16, 21, 26, 18]] as const) pix.line(a, b, c, d, WALNUT.base).line(a + 1, b, c + 1, d, WALNUT.shade)
  const pink = tone('#dfa0a8', 0.8)
  for (const [x, y] of [[18, 3], [5, 5], [30, 4], [11, 9], [23, 6], [27, 11], [6, 13], [15, 14], [27, 18], [12, 19], [21, 15]] as const) pix.rows(x - 2, y - 2, ['.pp..', 'pplpp', 'plglp', '.plp.', '.p.p.'], { p: pink.base, l: pink.glint, g: RED.base })
}

const couplet = (x: number): Draw => pix => {
  pix.rect(x, 12, 14, 40, RED.base).rect(x, 12, 1, 40, RED.light).rect(x + 12, 12, 2, 40, RED.shade).rect(x - 1, 10, 16, 3, GOLD.shade).rect(x - 1, 10, 16, 1, GOLD.light).rect(x - 1, 51, 16, 3, GOLD.shade).rect(x - 1, 51, 16, 1, GOLD.light)
  for (let i = 0; i < 4; i += 1) pix.rect(x + 3, 16 + i * 9, 1, 4 + (i % 2) * 2, GOLD.light).rect(x + 6, 15 + i * 9, 2, 7, GOLD.light).rect(x + 10, 17 + i * 9 - (i % 2), 1, 4 + ((i + 1) % 2), GOLD.light)
}
const lantern = (cx: number): Draw => (pix, all) => {
  all.rect(cx, 6, 1, 12, WALNUT.deep)
  ball(pix, cx + 0.5, 25, 7, 6.5, tone('#b8564e'))
  for (const x of [-4, 0, 4]) pix.over(cx + x, 19, 1, 13, () => RED.shade)
  pix.rect(cx - 3, 17, 7, 2, GOLD.base).rect(cx - 3, 31, 7, 2, GOLD.base).rect(cx - 3, 17, 7, 1, GOLD.light)
  for (const x of [-2, 0, 2]) pix.rect(cx + x, 33, 1, 7, GOLD.shade)
}
const garland: Draw = (pix, all) => {
  for (let x = 6; x <= 314; x += 1) all.set(x, 1 + 2 * (1 - (((x - 6) % 28) / 14 - 1) ** 2), WALNUT.deep)
  for (let x = 48; x < 276; x += 28) pix.rect(x - 2, 3, 5, 1, GOLD.light).box(x - 4, 4, 9, 6, '#b8564e', 1).rect(x - 2, 4, 1, 6, '#d98578').rect(x, 4, 1, 6, RED.shade).rect(x + 2, 4, 1, 6, RED.shade).rect(x - 2, 10, 5, 1, GOLD.base)
}

export const KITS: readonly Kit[] = [
  { name: 'Gỗ ấm', rug: () => rug(4), sofa: '#5f8aa6', screen, hang: hang(dial, hills),
    corner: corner(stems, monstera(12, 2, GREEN), monstera(1, 24, GREEN), monstera(24, 23, GREEN), pot(20, 43, 22, 17, tone('#d6c9b0', 0.8)), monstera(2, 9, LEAF), monstera(23, 8, LEAF), monstera(12, 21, LEAF)), leaves: { corner: GREENS },
    side: side(radio, pot(26, 8, 8, 6, CLAY), pix => leafAt(pix, 26, 5, 3, 2, -1.57, LEAF), lowShelf) },
  { name: 'Trà đá', rug: mat('#c9bb8c', 0.7, straw), sofa: '#8f7a55', seat: { back: seat(benchBack), front: seat(benchFront, pix => stool(pix, 8, 41, 14, 19, PLASTIC), pix => stool(pix, 83, 41, 14, 19, PLASTIC)) },
    screen: cloth('#6b9476', 0.7, (x, y, c) => (x % 16 < 2 ? '#d5dcc4' : x % 16 === 8 ? c.light : y === 24 || y === 40 ? c.shade : y === 25 || y === 41 ? c.light : (x + y) % 4 === 0 ? between(c.base, c.shade) : c.base)),
    hang: hang(bulbs, hat(25), hat(295)),
    corner: corner(pole, nuts, pix => stool(pix, 19, 40, 34, 20, tone('#6489a8')), pix => bar(pix, 14, 26, 8, 3, 2, METAL), jar, glassAt(27, 32, true), glassAt(27, 24, false)),
    side: side((_, all) => wheels(all), bicycle, basket) },
  { name: 'Thư viện', rug: mat('#46614f', 0.6, gilded, '#c9b98e'), sofa: '#8a5f48', screen: cloth('#81505a', 0.6, (x, y, c) => { const [i, j] = [(x + (Math.floor((y - 8) / 12) % 2) * 8) % 16, (y - 8) % 12], d = Math.abs(i - 8) + Math.abs(j - 6); return d === 5 ? c.light : d === 0 ? GOLD.base : d < 3 ? c.shade : c.base }),
    hang: hang(chart, sitter), corner: corner(tallShelf, ladder), side: side(globeStand, globe) },
  { name: 'Nhà kính', rug: mat('#adbd9f', 0.7, leafy), sofa: '#73875a', screen: cloth('#ddd5c0', 0.6, (x, y, c) => (speck(x >> 3, y, 4) > 0.94 ? between(c.base, c.shade) : x % 2 === 0 && y % 2 === 0 ? c.light : (x + y) % 4 === 1 ? between(c.base, c.shade) : c.base)),
    hang: hang(ivy),
    corner: corner(trunk, wicker, frond(11, 5, 6, GREEN, 5), frond(29, 5, 6, GREEN, 5), frond(9, 36, 15, GREEN, 5), frond(31, 36, 15, GREEN, 5), frond(2, 27, 14, LEAF, 5), frond(38, 27, 14, LEAF, 5), frond(4, 11, 7, LEAF, 5), frond(36, 11, 7, LEAF, 5)), leaves: { corner: GREENS, side: GREENS },
    side: side(can, bench, sprout(12, LEAF), sprout(22, GREEN), pot(12, 36, 9, 8, CLAY), pot(22, 36, 9, 8, tone('#8fa6a3'))) },
  { name: 'Arcade', rug: mat('#3d4569', 0.6, grid), sofa: '#6f6480', screen: cloth('#504f5f', 0.5, (x, y, c) => { const block = BLOCKS[Math.floor((y - 8) / 4)]![Math.floor((x % 80) / 4)]!, [i, j] = [x % 4, (y - 8) % 4]; return block !== '.' ? (i === 3 || j === 3 ? between(c.base, c.light) : c.light) : i === 0 && j === 0 && x % 8 === 0 && y % 8 === 0 ? c.light : c.base }),
    hang: hang(poster, joystick), corner: corner(cabinet, marquee, panel), side: side(vending) },
  { name: 'Biển', rug: mat('#e6dcc6', 0.6, dunes, '#cdbf9f'), sofa: '#a3bcba', screen: cloth('#e3e6e0', 0.6, (x, y, c) => (x % 20 < 10 ? (y % 2 && x % 2 ? c.light : c.base) : x % 20 === 10 ? '#92afbc' : y % 2 && x % 2 ? '#b2c9d1' : '#a6c0ca')),
    hang: hang(rope, buoy, fish), corner: corner(board, sand, shell), side: side(coolBox, beachBall) },
  { name: 'Xưởng', rug: mat('#74777b', 0.6, rubber), sofa: '#85805a', screen: cloth('#c4a981', 0.7, (x, y, c) => { const [i, j] = [x % 8, y % 8]; return (i === 3 || i === 4) && (j === 4 || j === 5) ? (i === 4 && j === 5 ? c.shade : c.deep) : (i === 5 && j === 5) || (j === 6 && i === 4) ? c.light : c.base }),
    hang: hang(pegs, saw, spanner, hammer, screwdriver), corner: corner(helmet, drivers, drawers), side: side(carton(5, 4, 22, 18), carton(1, 21, 32, 23), marks) },
  { name: 'Tết', rug: mat('#9a6156', 0.7, brick, '#d9c39a'), sofa: '#e2d6bc', screen: cloth('#e6dcc4', 0.6, (x, y, c) => (y < 11 || y > 49 ? (y === 50 ? GOLD.base : y > 52 ? RED.shade : RED.base) : (x % 20 === 10 && Math.abs(y - 31) < 2) || (y === 31 && Math.abs((x % 20) - 10) < 2) ? '#d9a79b' : (x + y) % 4 === 0 && y % 2 ? c.light : c.base)),
    hang: hang(garland, lantern(36), lantern(284), couplet(11), couplet(296)), corner: corner(kumquat, fruits, potOfLuck), side: side(branch, vase), leaves: { corner: [...GREENS, '#f0913a'], side: ['#f4a9b8', '#e8839b', '#fbd3db'] } },
]

// ---- for the states

const sign = lay(26, 36)
export const alarmBoard = sign(
  pix => bar(pix, 12, 20, 12, 35, 4, WOOD),
  pix => pix.box(1, 1, 24, 24, '#ffffff', 2).box(2, 2, 22, 22, '#e8351f', 1).rect(3, 2, 20, 2, '#ff6a4a').rect(3, 22, 20, 2, '#b81f12').box(10, 4, 6, 9, '#ffffff', 1).rect(11, 12, 4, 4, '#ffffff').box(10, 17, 6, 5, '#ffffff', 1),
)

export function discoBall(beat: 0 | 1): Pix {
  const [pix, c] = [new Pix(28, 40), tone('#9aa3bd')]
  const [flash, glow] = [['#ffffff', '#ff8fd0', '#7fe9ff', '#ffe169'], [c.deep, c.shade, c.base, c.light, c.glint]]
  pix.oval(14, 27, 11.4, 11.4, (dx, dy) => {
    const [row, wide] = [Math.floor((Math.asin(dy) / Math.PI + 0.5) * 9), Math.sqrt(1 - dy * dy)]
    const column = Math.floor((Math.asin(Math.max(-1, Math.min(1, dx / wide))) / Math.PI + 0.5) * 9)
    const [n, far] = [speck(row, column, 3 + beat), Math.hypot(dx + 0.36, dy + 0.46)]

    return n > 0.76 && far < 1.3 ? flash[Math.floor(speck(column, row, 9 + beat) * 4)]! : glow[Math.max(0, Math.min(4, Math.round(4 - far * 2.4 + ((row + column) % 2 ? 1 : -0.9))))]!
  })
  pix.rect(11, 13, 6, 3, METAL.shade).rect(11, 13, 6, 1, METAL.light)
  edge(pix, false)
  pix.rect(13, 0, 2, 12, '#4a4458').rect(13, 0, 1, 12, '#8a849c')
  for (const [x, y, color] of beat ? ([[23, 17, '#ffffff'], [4, 35, '#ffe169']] as const) : ([[5, 18, '#ffffff'], [23, 35, '#7fe9ff']] as const)) pix.rect(x, y - 3, 1, 7, color).rect(x - 3, y, 7, 1, color).rect(x - 1, y - 1, 3, 3, '#ffffff')

  return pix
}

export const limitBoard = lay(100, 44)(pix => {
  const c = tone('#6a6580')
  pix.box(1, 1, 98, 42, c.base, 1).rect(2, 1, 96, 1, c.glint).rect(1, 2, 1, 40, c.light).rect(97, 2, 2, 40, c.shade).rect(2, 41, 96, 2, c.shade).rect(4, 4, 92, 36, '#120e1e').rect(5, 5, 91, 35, '#1e1a30').rect(89, 41, 4, 1, '#4fd894')
  for (const x of [2, 96]) for (const y of [2, 40]) pix.rect(x, y, 2, 2, c.glint).set(x + 1, y + 1, c.deep)
})
