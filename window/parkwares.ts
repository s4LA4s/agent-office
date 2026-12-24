// What the shop sells for the park. Pictures are in dots, two for each unit; a step is one of the pictures of something that moves.
import { Pix, ball, bar, slab, tone } from '../hooks/people/brush'
import type { Tone } from '../hooks/people/brush'
import { speck } from '../hooks/people/kit'
import { BLUE, BRICK, CREAM, HONEY, NIGHT, ORANGE, PINE, PLUM, ROSE, TEAL, board, bulb, mix, once, postAt } from './fairart'
import { WALNUT, lay } from './kitparts'
import type { Draw } from './kitparts'
import { GLOW, LEAFY, ROCK } from './parkart'
import { BRASS, METAL, WOOD } from './room'

const MINT = tone('#8fbcaa', 0.8)
const COCOA = tone('#7a5240', 0.8)
const BERRY = tone('#d98c98', 0.8)
const STRIPES = [BRICK, HONEY, TEAL, ROSE] as const

// ---- the ice cream cart

// A round sunshade: its stripes meet at the tip.
const parasol = (cx: number, y: number, half: number, high: number, a: Tone, b: Tone, n: number): Draw => pix => {
  for (let j = 0; j < high + 6; j += 1) {
    const w = j < high ? half * Math.sin(Math.acos(1 - (j + 0.6) / high)) : half
    for (let x = Math.ceil(cx - w); x < cx + w; x += 1) {
      // Equal parts of a round cloth look narrower toward its sides.
      const at = Math.min(n - 0.001, (Math.asin((x + 0.5 - cx) / w) / Math.PI + 0.5) * n), part = at - Math.floor(at), c = Math.floor(at) % 2 ? b : a, left = high + 6 - j
      if (left < 4 && Math.min(part, 1 - part) < [0, 0.34, 0.2, 0.08][left]!) continue
      const side = (x - cx) / half
      pix.set(x, y + j, j === high - 1 ? c.deep : j >= high ? c.shade : j < 2 ? c.glint : side + (j / high) * 0.3 < -0.25 ? c.light : side > 0.5 ? c.shade : c.base)
    }
  }
}
const scoop = (cx: number, y: number, c: Tone): Draw => pix => { ball(pix, cx, y, 6, 5.5, c, { steps: 4 }); pix.set(cx + 2, y + 2, c.glint).set(cx - 3, y + 1, c.shade) }
const tyre = (cx: number, cy: number, r: number): Draw => pix => pix.oval(cx, cy, r, r, (dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.76 ? (dx + dy < -0.3 ? PLUM.light : PLUM.base) : d < 0.28 ? HONEY.base : Math.abs(dx) < 0.13 || Math.abs(dy) < 0.13 || Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.11 ? CREAM.base : null })
export const iceCart = (step: number): Pix => new Pix(80, 98).put(coneCart(step), 4, 0)
const coneCart = (step: number): Pix => lay(76, 98)(
  postAt(33, 18, 44, CREAM, 3),
  pix => { bar(pix, 62, 56, 72, 49, 3, WOOD); pix.rect(69, 46, 5, 4, PLUM.base).rect(69, 46, 5, 1, PLUM.light) },
  // Three tubs, and nothing is left in the last one.
  scoop(16, 48, BERRY), scoop(26, 48, BERRY), scoop(21, 43, BERRY),
  scoop(41, 48, COCOA), scoop(50, 48, COCOA), scoop(45, 43, COCOA),
  pix => pix.rect(55, 45, 10, 7, METAL.shade).rect(55, 45, 10, 1, METAL.light).rect(56, 47, 8, 5, METAL.deep),
  pix => { pix.rect(58, 33, 10, 9, CREAM.light).rect(58, 33, 10, 1, CREAM.glint).rect(62, 42, 2, 5, WALNUT.base).line(61, 35, 64, 39, BRICK.base).line(64, 35, 61, 39, BRICK.base) },
  pix => { slab(pix, 8, 55, 56, 32, MINT, 1); for (let x = 12; x < 62; x += 8) pix.rect(x, 57, 1, 28, MINT.shade) },
  // The sign: a cone with one ball.
  pix => { pix.oval(36, 70, 13, 13, CREAM.light) },
  (_pix, all) => all.rows(29, 60, ['....rrrrr.....', '..rrgrrrrrr...', '..rggrrrrrrd..', '.rrgrrrrrrrdd.', '.rrrrrrrrrrdd.', '.rrrrrrrrrddd.', '..rrrrrrrdddd.', '..wdwrrwdwwd..', '...cCcCcCcc...', '...cCcCcCcs...', '....CcCcCs....', '....cCcCcs....', '.....CcCs.....', '.....cCcs.....', '......Cs......', '......cs......'], { r: BERRY.base, g: BERRY.glint, d: BERRY.shade, w: BERRY.light, c: '#e2ac66', C: '#c98d4b', s: '#b0763f' }),
  pix => { board(pix, 4, 51, 64, 5, CREAM); pix.rect(4, 54, 64, 2, CREAM.shade) },
  tyre(19, 87, 10), tyre(53, 87, 10),
  parasol(34, 3, 33, 21, ROSE, CREAM, 9),
  pix => ball(pix, 34, 4, 2.6, 2.6, HONEY),
  (_pix, all) => { for (const [i, x] of [10, 22, 34, 46, 57].entries()) bulb(all, x, 26, i % 2 === step) },
)()

// ---- the campfire

// A tongue of fire: widest low down, and its tip bends to and fro.
const TONGUE = [0.62, 0.82, 0.95, 1, 1, 0.95, 0.86, 0.75, 0.63, 0.52, 0.42, 0.33, 0.25, 0.17, 0.09]
const tongue = (pix: Pix, cx: number, floor: number, half: number, high: number, bend: number, c: string) => {
  for (let j = 0; j < high; j += 1) {
    const k = j / high, w = half * TONGUE[Math.floor(k * TONGUE.length)]!, at = cx + bend * Math.sin(k * Math.PI * 1.1) * k * 1.6 - bend * k * k * 0.4
    pix.rect(Math.round(at - w), floor - j, Math.max(1, Math.round(w * 2)), 1, c)
  }
}
// How high the three tongues are at each step, and which way they bend.
const FIRE = [[36, 24, 20, 3], [32, 19, 25, -2], [38, 22, 18, -4], [33, 26, 22, 2]] as const
const mallow = (x0: number, y0: number, x1: number, y1: number, step: number): Draw => (pix, all) => { all.line(x0, y0, x1, y1, WALNUT.base).line(x0, y0 + 1, x1, y1 + 1, WALNUT.deep); pix.box(x1 - 3, y1 - 3, 7, 6, step % 2 ? '#f3dfc0' : '#f7e8d0', 1).rect(x1 - 2, y1 + 2, 5, 1, '#d9a468') }
export const campfire = (step: number): Pix => {
  const [high, left, right, bend] = FIRE[step % 4]!
  const fire = (by: number, wide: number, c: string): Draw => (pix, all) => { const on = by === 1 ? pix : all; tongue(on, 19, 47, 7 * wide, left * by, -bend * 0.8, c); tongue(on, 41, 47, 7 * wide, right * by, bend * 0.9, c); tongue(on, 30, 47, 12 * wide, high * by, bend, c) }
  const rocks = (isFront: boolean): Draw[] => [[8, 45], [14, 38], [24, 35], [36, 35], [46, 38], [52, 45], [17, 51], [43, 51], [30, 53]].filter(([, y]) => y! > 44 === isFront).map(([x, y], i): Draw => pix => ball(pix, x!, y!, 6.5, 4.6, i % 2 ? ROCK : tone('#b3a596', 0.75)))
  return lay(60, 58)(
    ...rocks(false),
    pix => { bar(pix, 13, 50, 43, 40, 6, BARKY); bar(pix, 47, 50, 17, 40, 6, BARKY); pix.oval(45, 41, 3, 3.4, '#d9b184').oval(15, 41, 3, 3.4, '#d9b184') },
    fire(1, 1, '#c9553a'), fire(0.76, 0.74, '#e08a3f'), fire(0.52, 0.5, '#f4bd58'), fire(0.3, 0.3, '#ffe9a8'),
    (_pix, all) => { for (const [x, y] of [[[18, 12], [40, 5]], [[22, 7], [43, 14]], [[16, 5], [38, 10]], [[24, 3], [45, 8]]][step % 4]!) all.rect(x!, y!, 2, 2, '#f4bd58') },
    ...rocks(true),
    mallow(2, 42, 17, 26, step), mallow(57, 40, 44, 25, step + 1),
  )()
}
const BARKY = tone('#8a5f48', 0.9)

// ---- the telescope

export const telescope = (): Pix => {
  // The tube goes up to the right; k: how far along it, from the eye.
  const at = (k: number) => [16 + k * 31, 35 - k * 25] as const
  const tube = (from: number, to: number, w: number, c: Tone): Draw => pix => {
    for (let k = from; k <= to; k += 0.004) { const [x, y] = at(k); for (let s = -w; s <= w; s += 0.5) pix.set(x - s * 0.63, y - s * 0.78, s > w * 0.45 ? c.light : s < -w * 0.5 ? c.shade : c.base) }
  }
  return lay(56, 78)(
    pix => bar(pix, 27, 38, 28, 75, 4, WOOD),
    pix => { bar(pix, 27, 38, 11, 76, 4, WOOD); bar(pix, 31, 38, 45, 76, 4, WOOD); pix.rect(17, 60, 23, 2, WOOD.shade) },
    ...[9, 42].map((x): Draw => pix => pix.rect(x, 75, 5, 3, PLUM.base)),
    pix => pix.rect(21, 32, 12, 8, BRASS.base).rect(21, 32, 12, 1, BRASS.glint).rect(29, 33, 4, 7, BRASS.shade).rect(24, 40, 6, 3, BRASS.shade),
    tube(-0.2, 0, 3, PLUM), tube(0, 0.18, 4.5, BRASS), tube(0.16, 0.72, 6, TEAL), tube(0.3, 0.36, 6.5, BRASS), tube(0.7, 1, 8, CREAM), tube(0.96, 1.04, 8.5, BRASS),
    (_pix, all) => { const [x, y] = at(1.04); for (let s = -6; s <= 6; s += 0.5) all.set(x - s * 0.63 + 1, y - s * 0.78 - 1, s > 2 ? '#d9eef0' : '#9cc7d3') },
    pix => bar(pix, 14, 24, 26, 15, 3, BRASS),
  )()
}

// ---- the photo booth

const PHOTO = ['aaa..a.a..aaa..aaaaa..aaa', 'a..a.a.a.a...a...a...a...a', 'aaa..aaa.a...a...a...a...a', 'a....a.a.a...a...a...a...a', 'a....a.a..aaa....a....aaa.']
const FACES = [['.......', '.k...k.', '.......', '.rrrrr.', '..ppp..', '..ppp..'], ['.k...k.', '..k.k..', '.k...k.', '.......', '..rrr..', '.r...r.'], ['.......', '.kk....', '.kk..k.', '.......', '...rrr.', '...rrr.'], ['k.....k', '.k...k.', '.......', '.r.r.r.', 'r.r.r.r', '.......']] as const
export const photoBooth = (step: number): Pix => {
  const isFlash = step === 1
  return lay(80, 98)(
    pix => slab(pix, 4, 14, 72, 82, TEAL, 1),
    pix => { pix.rect(10, 24, 40, 62, PLUM.deep); for (let j = 0; j < 62; j += 1) pix.rect(12, 24 + j, 38, 1, isFlash ? (j < 40 ? '#fff6d8' : '#f7dfa0') : j < 24 ? '#d9a05e' : j < 44 ? '#b9804f' : '#8f6148') },
    // The stool inside.
    pix => pix.rect(26, 68, 16, 4, isFlash ? BRICK.light : BRICK.base).rect(26, 68, 16, 1, BRICK.glint).rect(32, 72, 4, 14, METAL.shade),
    pix => { for (let x = 0; x < 22; x += 1) { const k = x % 6, c = Math.floor(x / 6) % 2 ? CREAM : ROSE; pix.rect(11 + x, 24, 1, 40 + (k > 1 && k < 5 ? 1 : 0), k < 1 ? c.glint : k > 4 ? c.shade : c.base) } },
    pix => { for (let x = 0; x < 7; x += 1) pix.rect(43 + x, 24, 1, 40, x % 6 < 1 ? CREAM.glint : x > 4 ? CREAM.shade : CREAM.base) },
    pix => pix.rect(9, 22, 43, 3, BRASS.base).rect(9, 22, 43, 1, BRASS.glint),
    // Four pictures of the same face.
    pix => pix.rect(56, 24, 15, 52, CREAM.light).rect(56, 24, 15, 1, CREAM.glint).rect(70, 24, 1, 52, CREAM.shade),
    (_pix, all) => FACES.forEach((face, i) => { const y = 26 + i * 12; all.rect(58, y, 11, 10, [TEAL, ROSE, HONEY, BLUE][i]!.light).box(59, y + 1, 9, 9, '#f2c8a4', 1).rows(60, y + 2, face, { k: NIGHT, r: BRICK.base, p: ROSE.base }) }),
    pix => pix.rect(58, 80, 11, 6, PLUM.deep).rect(58, 80, 11, 1, PLUM.shade).rect(61, 82, 5, 5, CREAM.light),
    pix => pix.rect(2, 90, 76, 6, PLUM.base).rect(2, 90, 76, 1, PLUM.light).rect(2, 95, 76, 3, PLUM.shade),
    pix => pix.box(1, 2, 78, 15, BRICK.base, 1).rect(2, 2, 76, 1, BRICK.glint).rect(2, 14, 76, 3, BRICK.shade),
    (_pix, all) => { all.rows(27, 7, PHOTO, { a: CREAM.light }); for (const [i, x] of [7, 13, 19, 58, 64, 70].entries()) bulb(all, x, 8, i % 2 === 0 || isFlash) },
    (_pix, all) => { if (isFlash) for (const [x, y, w, h] of [[36, 32, 3, 13], [31, 37, 13, 3], [35, 36, 5, 5]] as const) all.rect(x, y, w, h, '#ffffff') },
  )()
}

// ---- the swing

// How far to the side the bench is, in dots, at each step.
export const SWAY = [-4, -2, 0, 2, 4] as const
export const swing = (step: number): Pix => {
  const by = SWAY[step] ?? 0
  const leaf = (x: number, y: number, c: Tone = LEAFY) => (all: Pix) => all.rows(x, y, ['.ll.', 'lbbs', '.bs.'], { l: c.light, b: c.base, s: c.shade })
  return lay(132, 98)(
    ...[[16, 6], [116, 126]].map(([top, foot]): Draw => pix => bar(pix, top!, 10, foot!, 97, 6, PINE)),
    ...[[18, 26], [114, 106]].map(([top, foot]): Draw => pix => bar(pix, top!, 10, foot!, 97, 6, PINE)),
    ...[[11, 23], [109, 121]].map(([a, b]): Draw => pix => pix.rect(a!, 62, b! - a!, 4, WOOD.base).rect(a!, 62, b! - a!, 1, WOOD.glint)),
    // Ropes, and a bench with a soft back.
    pix => { for (const x of [36, 94]) bar(pix, x, 12, x + by, 76, 3, tone('#d6c493', 0.8)) },
    pix => { for (const y of [48, 56, 64]) board(pix, 32 + by, y, 68, 6, WOOD) },
    pix => { for (const [i, x] of [38, 68].entries()) { slab(pix, x + by, 53, 26, 18, i ? TEAL : ROSE, 2); pix.rect(x + by + 11, 59, 4, 4, (i ? TEAL : ROSE).glint) } },
    pix => { board(pix, 29 + by, 71, 74, 5, WOOD); pix.rect(29 + by, 76, 74, 4, WOOD.shade).rect(29 + by, 79, 74, 1, WOOD.deep) },
    ...[33, 96].map((x): Draw => pix => pix.rect(x + by, 58, 3, 16, WOOD.light).rect(x + by - 2, 57, 7, 3, WOOD.light).rect(x + by - 2, 57, 7, 1, WOOD.glint)),
    pix => { pix.box(4, 5, 124, 8, PINE.base, 1).rect(5, 5, 122, 1, PINE.glint).rect(5, 11, 122, 2, PINE.shade) },
    // Leaves grow over the beam, and lamps hang in them.
    (_pix, all) => { for (let i = 0; i < 17; i += 1) leaf(5 + i * 7, 2 + ((i * 5) % 4))(all); for (const [x, y] of [[8, 13], [10, 20], [7, 27], [121, 13], [119, 21], [122, 15]] as const) leaf(x, y)(all); for (const [x, y, c] of [[17, 3, ROSE], [45, 5, CREAM], [66, 2, ROSE], [87, 5, CREAM], [110, 3, ROSE]] as const) leaf(x, y, c)(all) },
    (_pix, all) => { for (let i = 0; i < 7; i += 1) { const x = 25 + i * 13; all.rect(x + 1, 13, 1, 3 + (i % 2) * 2, WALNUT.deep).rect(x - 1, 16 + (i % 2) * 2, 4, 5, WALNUT.deep).rect(x, 17 + (i % 2) * 2, 2, 3, GLOW) } },
  )()
}

// ---- the trampoline

// Step 1: somebody has just come down on it.
export const trampoline = (step: number): Pix => {
  const [cx, cy, dip] = [58, 21, step === 1 ? 4 : 0]
  return lay(116, 58)(
    ...[[14, 50], [40, 57], [75, 57], [101, 50]].map(([x, low]): Draw => pix => pix.rect(x! - 2, 30, 5, low! - 30, METAL.base).rect(x! - 2, 30, 1, low! - 30, METAL.light).rect(x! + 2, 30, 1, low! - 30, METAL.shade).rect(x! - 3, low! - 2, 7, 2, PLUM.base)),
    // The soft edge has the colours of a beach ball.
    pix => {
      for (let j = 0; j < 7; j += 1) pix.oval(cx, cy + 6 - j, 56, 19, (dx, dy) => { const c = STRIPES[Math.floor(((Math.atan2(dy, dx) / Math.PI + 1) * 6 + 0.5) % 12) % 4]!; return j < 6 ? (dy < 0.1 ? null : j < 2 ? c.deep : c.shade) : dy < -0.55 ? c.glint : dx > 0.6 ? c.base : c.light })
    },
    (_pix, all) => {
      all.oval(cx, cy, 44, 13.5, PLUM.deep).oval(cx, cy + 0.5, 42.5, 12.5, (dx, dy, x, y) => {
        const d = Math.hypot(dx, dy - (dip ? 0.1 : 0))
        const isThread = (x + Math.round(dx * dip * 2)) % 6 === 0 || (y + (d < 0.5 ? dip : 0)) % 4 === 0
        return dip && d < 0.42 ? (isThread ? '#463f63' : '#39334f') : dip && d < 0.5 ? '#5d5780' : dy < -0.62 ? '#453e60' : isThread ? '#6a648a' : '#544d74'
      })
      for (let a = 0; a < 30; a += 1) { const t = (a / 30) * 2 * Math.PI; all.set(cx + Math.cos(t) * 43.6, cy + Math.sin(t) * 13.2, METAL.light) }
    },
  )()
}

// ---- the koi pond

const KOI = [['#f3ead6', '#d8693f'], ['#e2924a', '#f3ead6'], ['#f3ead6', '#c9553a'], ['#e9b95c', '#d98a3f'], ['#efe2d2', '#5a4a5c']] as const
// From above: a head, a body with spots, two fins and a tail that beats. a: which way it swims.
const koi = (all: Pix, x: number, y: number, a: number, n: number, bend: number) => {
  const [base, spot] = KOI[n % 5]!, [cos, sin] = [Math.cos(a), Math.sin(a)]
  const at = (u: number, v: number) => [Math.round(x + u * cos - v * sin), Math.round(y + (u * sin + v * cos) * 0.72)] as const
  for (let u = -8; u <= 8; u += 0.5) { const w = u > 4 ? 2.7 - (u - 4) * 0.4 : u > -3 ? 2.7 : Math.max(0.6, 2.7 + (u + 3) * 0.45), off = u < 0 ? (u * u * bend) / 26 : 0; for (let v = -w; v <= w; v += 0.5) all.set(...at(u, v + off), (u > 3 && u < 6 && Math.abs(v) < 2) || (u > -3.5 && u < 0.5 && v * (n % 2 ? 1 : -1) > -1.4) ? spot : v > w - 0.8 ? mix(base, '#4d7f8a', 0.35) : base) }
  for (const v of [-1, 1]) for (let k = 0; k < 3; k += 1) { all.set(...at(-9 - k, v * (0.4 + k * 0.7) + bend * 2.6), base); all.set(...at(2 - k * 0.8, v * (3 + k * 0.6)), mix(base, '#8fbfc2', 0.3)) }
}
// Round the pond on ways of their own; all of them are back at the last step.
const SWIMS = [[40, 38, 16, 7, 0, 1], [98, 41, 20, 7, 0.6, -1], [70, 47, 26, 6, 2.6, 1], [84, 30, 22, 4, 3.6, 1], [58, 32, 18, 4, 5.4, -1]] as const
export const KOI_STEPS = 8
const pad = (all: Pix, x: number, y: number, r: number, c: Tone = LEAFY) => all.oval(x, y + 1, r, r * 0.6, '#47747f').oval(x, y, r, r * 0.6, (dx, dy) => (dx > 0 && Math.abs(dy) < dx * 0.5 ? null : dx + dy < -0.4 ? c.light : dy > 0.5 ? c.shade : c.base))
export const koiPond = (step: number): Pix => {
  const [cx, cy] = [72, 40]
  const inPond = (x: number, y: number) => ((x + 0.5 - cx) / 63) ** 2 + ((y + 0.5 - cy) / 20) ** 2 < 1
  const turn = ((step % KOI_STEPS) / KOI_STEPS) * 2 * Math.PI
  return lay(144, 72)(
    pix => pix.oval(cx, cy, 65, 22, '#4b7f8b'),
    (_pix, all) => {
      const art = new Pix(144, 72)
      art.oval(cx, cy + 1.5, 63, 19.5, (dx, dy, x, y) => (speck(x >> 3, y >> 1, 19) > 0.93 ? '#8fbcc0' : dx * dx + dy * dy < 0.4 ? '#5e939d' : '#699fa7'))
      for (const [i, [x, y, rx, ry, from, way]] of SWIMS.entries()) { const a = from + way * turn; koi(art, x + Math.cos(a) * rx, y + Math.sin(a) * ry, Math.atan2(Math.cos(a) * ry * way, -Math.sin(a) * rx * way), i, step % 2 ? 1 : -1) }
      pad(art, 28, 30, 8); pad(art, 41, 26, 5); pad(art, 115, 45, 9); pad(art, 101, 52, 6); pad(art, 123, 36, 5)
      art.rows(24, 23, ['...g...', '.g.g.g.', 'gwgggwg', '.wwgww.', '..wyw..'], { g: ROSE.glint, w: ROSE.light, y: HONEY.base }).rows(111, 37, ['...g...', '.g.g.g.', 'gwgggwg', '.wwgww.', '..wyw..'], { g: CREAM.glint, w: ROSE.glint, y: HONEY.base })
      for (let y = 0; y < 72; y += 1) for (let x = 0; x < 144; x += 1) if (art.get(x, y) && inPond(x, y)) all.set(x, y, art.get(x, y))
    },
    // A lantern of stone behind the water, and stones all round it.
    pix => { slab(pix, 112, 13, 8, 14, ROCK, 0); pix.rect(109, 24, 14, 4, ROCK.shade).rect(109, 24, 14, 1, ROCK.light) },
    pix => { slab(pix, 109, 5, 14, 10, ROCK, 0); pix.rect(112, 7, 8, 6, GLOW).rect(115, 7, 1, 6, ROCK.deep) },
    pix => pix.rows(104, 1, ['..........bb............', '.......lllbbbbss........', '...llllllbbbbbbbbsss....', '.lllllbbbbbbbbbbbbbssss.'], { l: ROCK.light, b: ROCK.base, s: ROCK.shade }),
    ...Array.from({ length: 24 }, (_, i) => ({ i, a: (i / 24) * 2 * Math.PI })).sort((a, b) => Math.sin(a.a) - Math.sin(b.a)).map(({ i, a }): Draw => pix => ball(pix, cx + Math.cos(a) * 62.5, cy + 2 + Math.sin(a) * 22, 7.4 + speck(i, 1, 27) * 1.2, i === 6 ? 6.8 : 5 + speck(i, 2, 27) * 1.2, i % 3 === 0 ? tone('#b3a596', 0.75) : i % 3 === 1 ? ROCK : tone('#928a92', 0.75))),
    (_pix, all) => { for (const [x, y] of [[12, 26], [15, 25], [130, 55], [8, 50]] as const) for (const [k, h] of [[0, 9], [2, 13], [4, 8]] as const) all.rect(x + k, y - h, 1, h, k === 2 ? LEAFY.light : LEAFY.base) },
  )()
}

// ---- the dance machine

type Way = 'left' | 'down' | 'up' | 'right'
const WAYS: readonly Way[] = ['left', 'down', 'up', 'right']
const POINTING: Record<Way, readonly string[]> = {
  up: ['...a...', '..aaa..', '.aaaaa.', 'aaaaaaa', '..aaa..', '..aaa..'], down: ['..aaa..', '..aaa..', 'aaaaaaa', '.aaaaa.', '..aaa..', '...a...'],
  left: ['..a....', '.aa....', 'aaaaaaa', 'aaaaaaa', '.aa....', '..a....'], right: ['....a..', '....aa.', 'aaaaaaa', 'aaaaaaa', '....aa.', '....a..'],
}
const HUES: Record<Way, Tone> = { left: tone('#d9788a', 0.8), down: tone('#6fa9b8', 0.8), up: tone('#e0b04e', 0.8), right: tone('#86ab74', 0.8) }
const SONG: readonly Way[] = ['left', 'up', 'right', 'down']
const DANCE = ['aa...aa..a..a..aa.aaa', 'a.a.a..a.aa.a.a...a..', 'a.a.aaaa.a.aa.a...aa.', 'a.a.a..a.a..a.a...a..', 'aa..a..a.a..a..aa.aaa']
export const dancePad = (step: number): Pix => {
  const now = SONG[step % 4]!, next = SONG[(step + 1) % 4]!
  const mat = (x: number): Draw => (_pix, all) => {
    // Seen from above: an arrow at each side, and the place to stand in the middle.
    for (const [way, i, j] of [['up', 1, 0], ['left', 0, 1], ['right', 2, 1], ['down', 1, 2]] as const) {
      const c = HUES[way], isLit = way === now, [px, py] = [x + i * 13, 68 + j * 9]
      all.rect(px, py, 12, 8, isLit ? c.light : mix(c.shade, NIGHT, 0.45)).rect(px, py, 12, 1, isLit ? c.glint : mix(c.base, NIGHT, 0.4)).rows(px + 2, py + 1, POINTING[way], { a: isLit ? '#fff6d8' : c.base })
    }
    for (const [i, j] of [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]] as const) all.rect(x + i * 13, 68 + j * 9, 12, 8, i === 1 ? PLUM.base : mix(PLUM.shade, NIGHT, 0.3)).rect(x + i * 13, 68 + j * 9, 12, 1, PLUM.light)
  }
  return lay(96, 100)(
    pix => slab(pix, 14, 14, 68, 52, PLUM, 1),
    ...[17, 65].map((x): Draw => pix => { pix.rect(x, 20, 14, 44, mix(PLUM.shade, NIGHT, 0.4)); for (const y of [30, 50]) pix.oval(x + 7, y, 6, 6, step % 2 ? BERRY.base : MINT.base).oval(x + 7, y, 4.4, 4.4, NIGHT).oval(x + 7, y, 2 + (step % 2), 2 + (step % 2), METAL.shade) }),
    // Arrows rise on the screen to the line at its top, where one has to hit them.
    pix => { pix.rect(33, 18, 30, 34, '#2f3558').rect(33, 18, 30, 1, '#4a5486') },
    (_pix, all) => {
      WAYS.forEach((way, i) => all.rows(34 + i * 7, 20, POINTING[way], { a: way === now ? '#fff6d8' : '#56608f' }))
      for (const [way, y] of [[next, 30], [SONG[(step + 2) % 4]!, 38], [SONG[(step + 3) % 4]!, 46]] as const) all.rows(34 + WAYS.indexOf(way) * 7, y, POINTING[way], { a: HUES[way].base })
    },
    pix => { pix.rect(12, 53, 72, 5, PLUM.light).rect(12, 53, 72, 1, PLUM.glint).rect(12, 58, 72, 3, PLUM.shade); for (const [i, x] of [22, 30, 62, 70].entries()) pix.rect(x, 54, 4, 2, STRIPES[i]!.light) },
    pix => pix.box(8, 2, 80, 15, tone('#c9707f', 0.8).base, 2).rect(10, 2, 76, 1, tone('#c9707f', 0.8).glint).rect(9, 14, 78, 2, tone('#c9707f', 0.8).shade),
    (_pix, all) => { all.rows(38, 6, DANCE, { a: CREAM.light }); for (const [i, x] of [13, 20, 27, 65, 72, 79].entries()) bulb(all, x, 7, (i + step) % 2 === 0) },
    pix => { pix.rect(2, 65, 92, 31, METAL.shade).rect(2, 65, 92, 2, METAL.light).rect(2, 95, 92, 5, METAL.deep).rect(2, 95, 92, 1, METAL.base) },
    mat(6), mat(51),
    pix => { for (const x of [14, 60]) { pix.rect(x, 48, 3, 20, BRICK.base).rect(x, 48, 1, 20, BRICK.light).rect(x + 20, 48, 3, 20, BRICK.base).rect(x + 20, 48, 1, 20, BRICK.light).rect(x, 46, 23, 3, BRICK.light).rect(x, 46, 23, 1, BRICK.glint) } },
  )()
}

// ---- the carousel

// Its middle, how far the horses are from it, and where their floor and the end of their poles are. In dots of its picture.
export const CAROUSEL = { w: 168, h: 160, cx: 84, floor: 136, rx: 58, ry: 9, horses: 6, up: 17 } as const
const ROOF = { top: 14, eaves: 46, half: 82, dip: 9, board: 13 }
export const carouselFloor = (): Pix => lay(168, 160)(
  pix => { for (let j = 12; j >= 0; j -= 1) pix.oval(84, 134 + j, 81, 14, (dx, dy) => (j > 0 && dy < 0 ? null : j > 9 ? BRICK.deep : j > 1 ? (Math.floor((Math.asin(Math.max(-1, Math.min(1, dx))) / Math.PI + 0.5) * 18) % 2 ? CREAM.base : BRICK.base) : j > 0 ? HONEY.shade : null)) },
  pix => pix.oval(84, 134, 81, 14, (dx, dy, x) => (dx * dx + dy * dy > 0.93 ? HONEY.light : Math.floor(((x - 84) / (1.6 + dy * 0.5) + 400) / 9) % 2 ? PINE.light : PINE.base)),
)()
export const ROOF_STEPS = 12
const COLUMN = [CREAM, ROSE, CREAM, TEAL] as const
// The middle with its mirrors, which go by with the roof: after the last step they too look as at the first.
export const carouselColumn = (step: number): Pix => lay(168, 138)(
  pix => { for (let x = 0; x < 40; x += 1) { const k = x + (step / ROOF_STEPS) * 40, i = Math.floor(k / 10), part = k - i * 10, c = COLUMN[i % 4]!; pix.rect(64 + x, 54, 1, 78, x < 3 ? c.light : x > 34 ? c.shade : part < 1 ? HONEY.base : c.base); if (part > 2 && part < 9 && x > 2 && x < 37) pix.rect(64 + x, 66, 1, 28, x < 20 ? '#cfe3df' : '#a9c8ca').rect(64 + x, 64, 1, 2, HONEY.base).rect(64 + x, 94, 1, 2, HONEY.base).rect(64 + x, 102, 1, 20, x > 34 ? c.deep : c.shade) } },
  pix => pix.rect(62, 130, 44, 6, HONEY.base).rect(62, 130, 44, 1, HONEY.glint).rect(62, 135, 44, 1, HONEY.deep),
)()
const CLOTHS = [BRICK, CREAM, TEAL, CREAM] as const
// The roof: a cone of cloth and a ring of painted boards with lamps. After the last step it looks as at the first.
export const carouselRoof = (step: number): Pix => {
  const { top, eaves, half, dip, board: high } = ROOF, cx = 84, n = 24
  const turn = (step / ROOF_STEPS) * 4
  // Which part of the cloth is seen here, when 1 is the whole width before us.
  const partAt = (side: number) => { const at = (Math.asin(Math.max(-0.999, Math.min(0.999, side))) / Math.PI + 0.5) * (n / 2) - turn + 40; return { i: Math.floor(at), part: at - Math.floor(at) } }
  const low = (side: number) => dip * Math.sqrt(Math.max(0, 1 - side * side))
  return lay(168, 76)(
    // The dark under the roof, and its far edge.
    pix => pix.oval(cx, eaves + 9, half - 3, 11, NIGHTLY.base),
    pix => {
      for (let x = cx - half; x < cx + half; x += 1) {
        const side = (x + 0.5 - cx) / half, end = eaves + low(side)
        for (let y = top; y < end; y += 1) {
          const k = (y - top) / (end - top), w = 5 + (half - 5) * (k ** 1.35)
          if (Math.abs(x + 0.5 - cx) > w) continue
          const { i, part } = partAt((x + 0.5 - cx) / w), c = CLOTHS[i % 4]!, lean = (x - cx) / half
          pix.set(x, y, part < 0.1 ? c.deep : lean + k * 0.3 < -0.22 ? c.light : lean > 0.42 ? c.shade : c.base)
        }
      }
    },
    pix => {
      for (let x = cx - half; x < cx + half; x += 1) {
        const side = (x + 0.5 - cx) / half, from = Math.round(eaves - 2 + low(side)), { i, part } = partAt(side), c = i % 2 ? ROSE : HONEY
        const long = high + Math.round(3.4 * Math.sin(Math.PI * part))
        for (let j = 0; j < long; j += 1) pix.set(x, from + j, j < 2 ? HONEY.glint : j < 3 ? HONEY.shade : j > long - 3 ? HONEY.light : side > 0.55 ? c.shade : side < -0.4 ? c.light : c.base)
      }
    },
    (_pix, all) => {
      for (let i = 0; i < n / 2 + 1; i += 1) {
        const angle = ((i + 0.5 + (turn % 1)) / (n / 2) - 0.5) * Math.PI
        if (Math.abs(angle) > 1.35) continue
        const side = Math.sin(angle), [x, y] = [Math.round(cx + side * half), Math.round(eaves + low(side)) + 4], isNarrow = Math.abs(side) > 0.8
        all.rect(x - 1, y, isNarrow ? 3 : 4, 4, WALNUT.base); bulb(all, x, y + 1, (i + Math.floor(step / 3)) % 2 === 0)
      }
    },
    pix => { ball(pix, cx, top - 1, 5, 5, HONEY, { steps: 4 }); pix.rect(cx - 1, 1, 2, 10, WOOD.base) },
    pix => pix.rows(cx + 1, 1, ['ttttt....', 'ttttttttt', 'tttttttt.', 'ttttt....', 'sss......'], { t: TEAL.light, s: TEAL.base }),
  )()
}
const NIGHTLY = tone('#4c3f5e', 0.6)

const COATS = [[tone('#efe3d0', 0.8), BRICK, HONEY], [tone('#a9744f', 0.8), TEAL, CREAM], [tone('#8f9fb8', 0.8), HONEY, ROSE], [tone('#d9a9a0', 0.8), PLUM, CREAM], [tone('#d8b06a', 0.8), BLUE, BRICK], [tone('#7c6a80', 0.8), ROSE, HONEY]] as const
export const HORSE = { w: 52, h: 46, back: 21 } as const
// It leaps to the right.
export const horse = (n: number): Pix => {
  const [coat, saddle, mane] = COATS[n % 6]!
  const leg = (points: readonly (readonly [number, number])[], c: Tone): Draw => pix => {
    points.slice(1).forEach(([x, y], i) => bar(pix, points[i]![0], points[i]![1], x, y, i ? 4 : 5, c))
    const [x, y] = points.at(-1)!
    pix.rect(x - 2, y, 5, 3, HONEY.shade)
  }
  const far = tone(coat.shade, 0.8)
  return lay(HORSE.w, HORSE.h)(
    leg([[13, 28], [7, 34], [3, 40]], far), leg([[34, 28], [41, 31], [40, 38]], far),
    pix => { for (const [x, y, w] of [[1, 17, 6], [0, 19, 7], [0, 22, 6], [1, 25, 4], [1, 28, 3]] as const) pix.rect(x, y, w, 3, y < 20 ? mane.light : mane.base).rect(x + w - 2, y, 2, 3, mane.shade) },
    pix => {
      pix.oval(23, 25, 17, 8.5, (dx, dy) => (dx * 0.4 + dy < -0.5 ? coat.light : dy > 0.45 ? coat.shade : coat.base))
      for (let j = 0; j < 19; j += 1) { const k = j / 18, w = 5 + k * 4; pix.rect(Math.round(41 - k * 7 - w / 2), 7 + j, Math.round(w), 1, coat.base).rect(Math.round(41 - k * 7 + w / 2) - 2, 7 + j, 2, 1, coat.shade) }
    },
    leg([[13, 28], [12, 35], [7, 41]], coat), leg([[35, 28], [43, 26], [47, 32]], coat),
    pix => { pix.rows(37, 2, ['..aa..a......', '..aba.aa.....', '..abbbbb.....', '.abbbbbbbb...', 'abbbbbbbbbbb.', 'bbbbbbbbbbbbb', 'bbbbbbbbbbbbs', '.bbbbbbbssss.', '.bbbbss......'], { a: coat.light, b: coat.base, s: coat.shade }).rect(43, 6, 2, 2, NIGHT) },
    pix => pix.rows(31, 4, ['.....mmm', '....mmmm', '...mmmm.', '...mmms.', '..mmms..', '..mmms..', '.mmmms..', '.mmms...', '.mmms...', 'mmmms...', 'mmms....', '.mms....'], { m: mane.base, s: mane.shade }),
    pix => pix.rows(14, 17, ['..aaaaaaaaaaa...', '.aaaaaaaaaaaaa..', 'aabbbbbbbbbbbba.', 'bbbbbbbbbbbbbbb.', '.bbbbbbbbbbbbs..', '.bbbbbbbbbbbbs..', '..bbbbbbbbbbs...', '..ggggggggggg...', '...g.g.g.g.g....'], { a: saddle.light, b: saddle.base, s: saddle.shade, g: HONEY.light }),
    (_pix, all) => all.line(38, 9, 48, 10, HONEY.base).line(44, 9, 44, 5, HONEY.base).line(36, 24, 31, 27, HONEY.base).line(37, 23, 38, 18, HONEY.base),
  )()
}
export const pole = (): Pix => { const pix = new Pix(4, 84); for (let y = 0; y < 84; y += 1) pix.rect(0, y, 4, 1, BRASS.deep).rect(1, y, 1, 1, BRASS.glint).set(2, y, (y >> 1) % 3 ? BRASS.base : BRASS.shade); return pix }
// Seen a little from its end, when it goes round the side.
export const narrow = (pix: Pix): Pix => { const other = new Pix(Math.round(pix.w * 0.66), pix.h); for (let y = 0; y < pix.h; y += 1) for (let x = 0; x < other.w; x += 1) other.set(x, y, pix.get(Math.floor((x + 0.5) / 0.66), y)); return other }

// ---- the big wheel

export const WHEEL = { w: 188, h: 206, cx: 94, cy: 80, r: 74, cabins: 8 } as const
export const RIM_STEPS = 8
const RIM = { w: 164, c: 82 } as const
// The ring with its spokes, whose two ends of a step are one part of sixteen apart.
export const wheelRim = (step: number): Pix => {
  const { c } = RIM, turn = (step / RIM_STEPS) * (Math.PI / 8)
  const ring = (r: number, w: number, color: Tone): Draw => pix => pix.oval(c, c, r, r, (dx, dy) => { const d = Math.hypot(dx, dy) * r; return d < r - w ? null : d > r - 1.2 && dx + dy < 0.3 ? color.glint : dx + dy > 0.7 ? color.shade : dx + dy < -0.5 ? color.light : color.base })
  return lay(RIM.w, RIM.w)(
    pix => { for (let i = 0; i < 16; i += 1) { const a = turn + (i * Math.PI) / 8, [cos, sin] = [Math.cos(a), Math.sin(a)]; for (let r = 12; r < 72; r += 0.4) { pix.set(c + cos * r - 0.5, c + sin * r - 0.5, CREAM.shade); pix.set(c + cos * r - 0.5 - sin * 0.9, c + sin * r - 0.5 + cos * 0.9, sin * cos > 0 ? CREAM.base : CREAM.light) } } },
    ring(46, 3, TEAL),
    ring(78, 8, BRICK),
    (_pix, all) => { for (let i = 0; i < 32; i += 1) { const a = turn + ((i + 0.5) * Math.PI) / 16, [x, y] = [Math.round(c + Math.cos(a) * 74 - 1), Math.round(c + Math.sin(a) * 74 - 1)]; all.rect(x - 1, y - 1, 4, 4, BRICK.deep); bulb(all, x, y, i % 2 === 0) } },
  )()
}
export const rimCorner = RIM.c
export const wheelHub = (): Pix => lay(36, 36)(
  pix => pix.oval(18, 18, 16, 16, (dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.82 ? (dx + dy < 0 ? HONEY.light : HONEY.base) : dx + dy < -0.6 ? TEAL.light : dx + dy > 0.7 ? TEAL.shade : TEAL.base }),
  pix => pix.rows(8, 8, ['.........gg.........', '.........gg.........', '........gggg........', '........gggb........', '.......gggbbb.......', 'ggggggggggbbbbbbbbbb', '.ggggggggbbbbbbbbbs.', '...gggggbbbbbbbss...', '.....ggbbbbbbss.....', '.....ggbbbbbbbs.....', '....gggbbbbbbbbs....', '....ggbbbbbbbbbs....', '...ggbbbbbssbbbbs...', '...gbbbss....ssbbs..', '..gbss..........sbs.', '..s...............s.'], { g: HONEY.glint, b: HONEY.light, s: HONEY.shade }),
)()
// Behind: the legs that carry the wheel. Before it: the platform where one gets in.
export const wheelLegs = (): Pix => lay(WHEEL.w, WHEEL.h)(
  ...[-1, 1].map((s): Draw => pix => { bar(pix, 94 + s * 4, 82, 94 + s * 46, 198, 8, PLUM) }),
  pix => pix.rect(64, 156, 60, 5, PLUM.base).rect(64, 156, 60, 1, PLUM.light).rect(64, 160, 60, 1, PLUM.shade),
)()
export const wheelGate = (): Pix => lay(WHEEL.w, WHEEL.h)(
  pix => { pix.rect(30, 191, 128, 14, PINE.base).rect(30, 191, 128, 5, PINE.light).rect(30, 191, 128, 1, PINE.glint).rect(30, 196, 128, 1, PINE.deep); for (let x = 42; x < 158; x += 13) pix.rect(x, 197, 1, 8, PINE.shade) },
  pix => pix.rect(76, 198, 36, 8, PINE.light).rect(76, 198, 36, 1, PINE.glint).rect(76, 201, 36, 1, PINE.shade).rect(76, 202, 36, 1, PINE.glint),
  ...[34, 118].map((x): Draw => pix => { pix.rect(x, 182, 36, 3, CREAM.base).rect(x, 182, 36, 1, CREAM.glint); for (const by of [0, 11, 22, 33]) pix.rect(x + by, 178, 3, 16, CREAM.base).rect(x + by, 178, 1, 16, CREAM.light) }),
)()
export const CABIN = { w: 40, h: 46, pin: 3, window: { x: 7, y: 16, w: 26, h: 15 } } as const
const INSIDE = ['#f7d796', '#eebf78']
const CABINS = [BRICK, HONEY, TEAL, ROSE, BLUE, ORANGE, MINT, PLUM] as const
// It hangs on its pin. A lamp shines inside.
export const cabin = (n: number): Pix => {
  const c = CABINS[n % 8]!, { x, y, w, h } = CABIN.window
  return lay(CABIN.w, CABIN.h)(
    pix => pix.rect(18, 2, 4, 6, METAL.base).rect(18, 2, 1, 6, METAL.light),
    pix => { pix.rect(x - 2, y - 1, w + 4, h + 2, INSIDE[0]!).rect(x - 2, y + 9, w + 4, h - 8, INSIDE[1]!) },
    ...[x - 3, x + w].map((at): Draw => pix => pix.rect(at, y - 2, 3, h + 4, CREAM.base).rect(at, y - 2, 1, h + 4, CREAM.glint)),
    pix => { for (let j = 0; j < 8; j += 1) { const half = [7, 11, 14, 16, 17, 18, 18, 18][j]!; pix.rect(20 - half, 7 + j, half * 2, 1, j > 5 ? CREAM.base : c.base).rect(20 - half, 7 + j, Math.round(half * 0.7), 1, j > 5 ? CREAM.glint : c.light).rect(20 + half - 5, 7 + j, 5, 1, j > 5 ? CREAM.shade : c.shade) } },
    pix => { for (let j = 0; j < 14; j += 1) { const half = j < 9 ? 17 : [17, 16, 15, 13, 10][j - 9]!; pix.rect(20 - half, y + h - 1 + j, half * 2, 1, j < 2 ? CREAM.light : c.base); if (j > 1) pix.rect(20 - half, y + h - 1 + j, 3, 1, c.light).rect(20 + half - 5, y + h - 1 + j, 5, 1, c.shade) } },
    (_pix, all) => all.rows(16, y + h + 3, ['.aa.aa.', 'aaaaaaa', 'aaaaaaa', '.aaaaa.', '..aaa..', '...a...'], { a: CREAM.light }),
  )()
}
// Who sits in a cabin is seen only in its window.
export const manned = (n: number, face: Pix): Pix => {
  const { x, y, w, h } = CABIN.window
  // Whatever kind they are, the eyes of a bust are between the rows 12 and 25, and its middle is at 37.
  return cabin(n).over(x, y, w, h, (color, i, j) => (INSIDE.includes(color) ? (face.get(i - 20 + 37, j - y + 11) ?? color) : color))
}

// ---- the parts, and where they are in dots of the whole picture. turn: how often it has gone round.

const ROUND = 2 * Math.PI
// The spokes look the same after a sixteenth of a turn, the roof after a sixth.
const [SPOKES, WEDGES] = [16, 6]
export const PARTS = {
  wheel: [['wheel-legs', wheelLegs], ['wheel-hub', wheelHub], ['wheel-gate', wheelGate], ...Array.from({ length: RIM_STEPS }, (_, i) => [`wheel-rim-${i}`, () => wheelRim(i)] as const), ...Array.from({ length: WHEEL.cabins }, (_, n) => [`cabin-${n}`, () => cabin(n)] as const)],
  carousel: [['carousel-floor', carouselFloor], ['carousel-pole', pole], ...Array.from({ length: ROOF_STEPS }, (_, i) => [[`carousel-roof-${i}`, () => carouselRoof(i)], [`carousel-column-${i}`, () => carouselColumn(i)]] as const).flat(), ...Array.from({ length: CAROUSEL.horses }, (_, n) => [[`horse-${n}`, () => horse(n)], [`horse-${n}-narrow`, () => narrow(horse(n))]] as const).flat()],
} as const satisfies Record<string, readonly (readonly [string, () => Pix])[]>
const ALL = new Map<string, () => Pix>([...PARTS.wheel, ...PARTS.carousel])
export const part = (name: string) => once(name, ALL.get(name)!)
const stepAt = (turn: number, alike: number, steps: number) => Math.floor((((turn * alike) % 1) + 1) * steps) % steps
export const spokesAt = (turn: number) => stepAt(turn, SPOKES, RIM_STEPS)
export const roofAt = (turn: number) => stepAt(turn, WEDGES, ROOF_STEPS)

// The pins of the cabins, the first one at the top.
export const cabinsAt = (turn: number) => Array.from({ length: WHEEL.cabins }, (_, n) => { const a = (n / WHEEL.cabins + turn - 0.25) * ROUND; return { n, x: WHEEL.cx + Math.cos(a) * WHEEL.r, y: WHEEL.cy + Math.sin(a) * WHEEL.r } })
export type Mount = { n: number; x: number; y: number; floor: number; isLeft: boolean; isNarrow: boolean }
// The horses, from the far ones to the near ones. y: where its hoofs are, floor: the foot of its pole.
export const horsesAt = (turn: number): Mount[] => Array.from({ length: CAROUSEL.horses }, (_, n) => {
  const a = (n / CAROUSEL.horses - turn) * ROUND + 0.3, near = Math.sin(a), floor = CAROUSEL.floor + near * CAROUSEL.ry

  return { n, x: CAROUSEL.cx + Math.cos(a) * CAROUSEL.rx, y: floor - 5 - 4 * Math.sin(turn * ROUND * 3 + n * 2.1), floor, isLeft: near < 0, isNarrow: Math.abs(near) < 0.36 }
}).sort((a, b) => a.floor - b.floor)
export const horseOf = ({ n, isNarrow }: Mount) => `horse-${n}${isNarrow ? '-narrow' : ''}`

// ---- all of it in one picture, for the shop

export function wheelPicture(step: number): Pix {
  const turn = step / RIM_STEPS / SPOKES
  const all = new Pix(WHEEL.w, WHEEL.h).put(part('wheel-legs'), 0, 0).put(part(`wheel-rim-${step}`), WHEEL.cx - rimCorner, WHEEL.cy - rimCorner).put(part('wheel-hub'), WHEEL.cx - 18, WHEEL.cy - 18).put(part('wheel-gate'), 0, 0)
  for (const { n, x, y } of cabinsAt(turn)) all.put(part(`cabin-${n}`), Math.round(x) - CABIN.w / 2, Math.round(y) - CABIN.pin)

  return all
}
export function carouselPicture(step: number): Pix {
  const all = new Pix(CAROUSEL.w, CAROUSEL.h).put(part('carousel-floor'), 0, 0)
  const mount = (one: Mount) => {
    const pix = part(horseOf(one))
    all.put(part('carousel-pole'), Math.round(one.x) - 2, Math.round(one.floor) - 84).put(pix, Math.round(one.x - pix.w / 2), Math.round(one.y) - HORSE.h, one.isLeft)
  }
  const horses = horsesAt(step / ROOF_STEPS / WEDGES)
  horses.filter(one => one.isLeft).forEach(mount)
  all.put(part(`carousel-column-${step}`), 0, 0)
  horses.filter(one => !one.isLeft).forEach(mount)

  return all.put(part(`carousel-roof-${step}`), 0, 0)
}
