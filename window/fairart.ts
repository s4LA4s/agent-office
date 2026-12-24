// The night fair below the shared floor: what stands there, its ground, and its strings of lanterns. Pictures are in dots, two for each unit.
import { Pix, ball, bar, slab, tone } from '../hooks/people/brush'
import type { Tone } from '../hooks/people/brush'
import { speck } from '../hooks/people/kit'
import { WALNUT, lay } from './kitparts'
import type { Draw } from './kitparts'
import { METAL, WOOD, between } from './room'

type Beat = 0 | 1

export const BRICK = tone('#b8543f', 0.9)
export const CREAM = tone('#ecdcbc', 0.8)
export const ORANGE = tone('#dd8c46', 0.9)
export const TEAL = tone('#4f908c', 0.9)
export const PLUM = tone('#6b4d6b', 0.8)
export const PINE = tone('#b98352', 0.9)
export const ROSE = tone('#cf8486', 0.9)
export const HONEY = tone('#e0b04e', 0.9)
export const BLUE = tone('#5f87a6', 0.9)
export const LIT = '#ffdf94'
export const NIGHT = '#2a2440'
const OFF = '#c98a4a'
const [LIT_EDGE, OFF_EDGE] = ['#fffbe8', '#dca866']

const mixed = new Map<string, string>()
export const mix = (a: string, b: string, by: number): string => {
  const key = a + b + by
  const known = mixed.get(key)
  if (known !== undefined) return known
  const color = '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - by) + parseInt(b.slice(i, i + 2), 16) * by).toString(16).padStart(2, '0')).join('')
  mixed.set(key, color)

  return color
}
// The same picture with every lamp the other way: what was lit is dark, and what was dark is lit.
const TURNED: Record<string, string> = { [LIT]: OFF, [OFF]: LIT, [LIT_EDGE]: OFF_EDGE, [OFF_EDGE]: LIT_EDGE }
export function blinked(pix: Pix): Pix {
  const other = new Pix(pix.w, pix.h)
  pix.dots.forEach((color, i) => (other.dots[i] = color === null ? null : (TURNED[color] ?? color)))

  return other
}

export const board = (pix: Pix, x: number, y: number, w: number, h: number, c: Tone) => pix.rect(x, y, w, h, c.base).rect(x, y, w, 1, c.glint).rect(x, y + h - 1, w, 1, c.shade)
export const postAt = (x: number, y: number, h: number, c: Tone = PINE, w = 4): Draw => pix => pix.rect(x, y, w, h, c.base).rect(x, y, 1, h, c.light).rect(x + w - 1, y, 1, h, c.shade)
export const bulb = (all: Pix, x: number, y: number, isOn = true) => all.rect(x, y, 2, 2, isOn ? LIT : OFF).set(x, y, isOn ? LIT_EDGE : OFF_EDGE)

// Each picture is made once.
const made = new Map<string, Pix>()
export function once(name: string, make: () => Pix): Pix {
  const known = made.get(name)
  if (known !== undefined) return known
  const pix = make()
  made.set(name, pix)

  return pix
}

// ---- cloth roofs

// A striped roof that leans to the front, with a valance of round flaps.
export const canopy = (x: number, y: number, w: number, high: number, a: Tone, b: Tone, n: number, inset = 5): Draw => pix => {
  const cx = x + w / 2
  for (let j = 0; j < high + 7; j += 1) {
    const half = w / 2 - Math.max(0, inset * (1 - j / high))
    for (let i = Math.ceil(cx - half); i < cx + half; i += 1) {
      const at = Math.min(n - 0.001, ((i + 0.5 - cx + half) / (2 * half)) * n), part = at - Math.floor(at), c = Math.floor(at) % 2 ? b : a
      const side = Math.min(part, 1 - part) * ((2 * half) / n), left = high + 7 - j
      if (left < 4 && side < [0, 3.4, 1.9, 0.9][left]!) continue
      pix.set(i, y + j, j === high ? c.deep : j > high ? (part > 0.75 ? c.deep : c.shade) : j < 1 ? c.glint : part < 0.2 ? c.light : part > 0.8 ? c.shade : c.base)
    }
  }
}
export const bulbs = (x: number, y: number, w: number, n: number): Draw => (_pix, all) => { for (let i = 0; i < n; i += 1) bulb(all, Math.round(x + ((i + 0.5) * w) / n) - 1, y, i % 3 !== 1) }

// The inside of an open booth: a warm wall that is brightest under the roof.
const inside = (x: number, y: number, w: number, h: number, c: Tone): Draw => pix => {
  const cx = x + w / 2
  for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) {
    const far = Math.hypot((x + i - cx) / (w * 0.52), (j - 4) / (h * 0.8))
    pix.set(x + i, y + j, far < 0.45 ? c.glint : far < 0.75 ? c.light : far < 1.05 ? c.base : c.shade)
  }
  for (let i = 12; i < w; i += 12) for (let j = 0; j < h; j += 1) pix.set(x + i, y + j, mix(pix.get(x + i, y + j)!, c.deep, 0.22))
}

// ---- the booths

const GLOW = tone('#c98a55', 0.8)
const fluff = (x: number, y: number, c: Tone): Draw => (pix, all) => {
  all.rect(x + 5, y - 4, 1, 5, CREAM.shade)
  pix.box(x, y, 11, 15, c.base, 3).rect(x + 3, y, 5, 1, c.glint).rect(x + 1, y + 3, 2, 8, c.light).rect(x + 8, y + 4, 2, 8, c.shade).rect(x + 3, y + 5, 2, 2, c.glint).rect(x + 5, y + 9, 2, 1, c.glint).rect(x + 3, y + 14, 5, 1, c.shade)
}
export const snackStall = (): Pix => lay(116, 100)(
  inside(5, 20, 106, 80, GLOW),
  postAt(3, 20, 80), postAt(109, 20, 80),
  pix => board(pix, 7, 47, 102, 4, PINE),
  ...[[60, ROSE], [71, TEAL], [82, HONEY], [93, ORANGE]].map(([x, c]): Draw => pix => { const t = c as Tone, at = x as number; pix.box(at, 36, 8, 11, t.base, 1).rect(at + 1, 37, 2, 9, t.light).rect(at + 6, 37, 2, 9, t.shade).rect(at, 36, 8, 3, CREAM.light).rect(at, 38, 8, 1, CREAM.shade) }),
  fluff(9, 29, ROSE), fluff(97, 27, tone('#8fbdb6', 0.8)),
  pix => { pix.rect(5, 74, 106, 26, CREAM.base).rect(5, 74, 106, 2, CREAM.light); for (let i = 0; i < 9; i += 2) pix.rect(5 + i * 12, 76, 12, 24, TEAL.base).rect(5 + i * 12, 76, 2, 24, TEAL.light) },
  pix => board(pix, 3, 71, 110, 4, PINE),
  canopy(0, 1, 116, 18, TEAL, CREAM, 11),
  bulbs(4, 18, 108, 10),
)()

const FIN = ['.oo..', 'ooo.o', 'okooo', 'ooo.o', '.oo..']
const bagged = (x: number, y: number, long: number, isLeft = false): Draw => (pix, all) => {
  all.rect(x + 5, y - long, 1, long, CREAM.shade)
  pix.rect(x + 4, y, 3, 2, BRICK.base).box(x, y + 2, 11, 12, '#a9d0cf', 3).rect(x + 1, y + 6, 9, 6, '#83b6bb').rect(x + 1, y + 6, 9, 1, '#d5ebe6').rect(x + 2, y + 4, 1, 6, '#e8f5f0')
  pix.rows(x + 3, y + 7, isLeft ? FIN.map(row => [...row].reverse().join('')) : FIN, { o: '#e58a3c', k: NIGHT })
}
export const fishBooth = (isShut: boolean): Pix => lay(108, 100)(
  inside(5, 20, 98, 80, tone('#8fb0a6', 0.7)),
  postAt(3, 20, 80), postAt(101, 20, 80),
  ...(isShut ? [
    (pix: Pix) => { for (let j = 0; j < 46; j += 1) pix.rect(8, 24 + j, 92, 1, [METAL.light, METAL.base, METAL.base, METAL.shade][j % 4]!); pix.rect(8, 66, 92, 4, METAL.shade).rect(48, 66, 12, 2, METAL.deep) },
    (pix: Pix) => { slab(pix, 14, 34, 40, 20, PINE, 1); pix.rows(20, 38, ['..aa.....aa.', '.aa....aaa..', 'aaa......aaa', 'aaa.........', 'aaaa....aa..', '.aaaaaaaaa..', '..aaaaaaa...', '....aaa.....'], { a: CREAM.light }).rows(35, 38, ['zzzz....', '..z.....', '.z...zzz', 'zzzz..z.', '.....zzz'], { z: CREAM.light }) },
    ((_pix: Pix, all: Pix) => all.line(18, 33, 24, 25, WALNUT.deep).line(49, 33, 43, 25, WALNUT.deep)) as Draw,
  ] : [bagged(8, 28, 6), bagged(22, 33, 10, true), bagged(75, 33, 10), bagged(89, 28, 6, true), bagged(43, 25, 2), bagged(56, 25, 2, true)]),
  pix => { pix.rect(5, 74, 98, 26, CREAM.base).rect(5, 74, 98, 2, CREAM.light); for (let i = 0; i < 8; i += 2) pix.rect(5 + i * 14, 76, 14, 24, BRICK.base).rect(5 + i * 14, 76, 2, 24, BRICK.light) },
  pix => board(pix, 3, 71, 102, 4, PINE),
  canopy(0, 1, 108, 18, BRICK, CREAM, 11),
  bulbs(4, 18, 100, 9),
)()

const BEAR = ['.ll.....bs.', 'lbbllllbbbs', '.lbbbbbbbs.', 'lbbbbbbbbbs', 'lbkbbbbbkbs', 'lbbbwwwbbbs', 'lbbwwkwwbbs', '.bbbwwwbbs.', '..sssssss..']
const HARE = ['.lb...bb.', '.lp...ps.', '.lp...ps.', '.lb...bs.', '.llbbbbs.', 'lbbbbbbbs', 'lbkbbbkbs', 'lbbbkbbbs', '.bbbbbbs.', '..sssss..']
const CHICK = ['...ll....', '.llbbbb..', 'lbbbbbbs.', 'lbkbbkbs.', 'lbboobbbs', 'bbbbbbbbs', '.bbbbbbs.', '..sssss..']
const plush = (x: number, floor: number, rows: readonly string[], c: Tone): Draw => pix => pix.rows(x, floor - rows.length, rows, { l: c.light, b: c.base, s: c.shade, k: '#3a2a3f', w: '#f4ead2', p: ROSE.light, o: '#d98a4f' })
const target = (cx: number, cy: number): Draw => pix => { for (const [r, color] of [[9, CREAM.light], [6.6, BRICK.base], [4, CREAM.light], [1.8, BRICK.base]] as const) pix.oval(cx, cy, r, r, color) }
export const gameBooth = (): Pix => lay(132, 108)(
  inside(5, 20, 122, 88, tone('#9a5f52', 0.8)),
  postAt(3, 20, 88), postAt(125, 20, 88),
  pix => board(pix, 7, 44, 118, 3, PINE), pix => board(pix, 7, 66, 118, 3, PINE),
  plush(11, 44, BEAR, tone('#b98a62', 0.8)), plush(25, 44, HARE, tone('#e6d3c8', 0.8)), plush(38, 44, CHICK, tone('#dfbf6a', 0.8)), plush(81, 44, BEAR, tone('#8f9fbd', 0.8)), plush(95, 44, CHICK, tone('#cf8a94', 0.8)), plush(110, 44, HARE, tone('#9cbcae', 0.8)),
  plush(12, 66, CHICK, tone('#8fb4a8', 0.8)), plush(24, 66, BEAR, tone('#cf8a94', 0.8)), plush(39, 66, HARE, tone('#dfbf6a', 0.8)), plush(82, 66, HARE, tone('#b98a62', 0.8)), plush(95, 66, BEAR, tone('#e6d3c8', 0.8)), plush(111, 66, CHICK, tone('#dfbf6a', 0.8)),
  target(65.5, 38), target(65.5, 59),
  pix => { pix.rect(5, 80, 122, 28, CREAM.base).rect(5, 80, 122, 2, CREAM.light); for (let i = 0; i < 9; i += 2) pix.rect(5 + i * 14, 82, i === 8 ? 10 : 14, 26, ORANGE.base).rect(5 + i * 14, 82, 2, 26, ORANGE.light) },
  pix => board(pix, 3, 77, 126, 4, PINE),
  canopy(0, 1, 132, 18, ORANGE, CREAM, 11),
  bulbs(4, 18, 124, 11),
)()
export const cans = (): Pix => lay(44, 30)(...[[4, 20], [15, 20], [26, 20], [9.5, 11], [20.5, 11], [15, 2]].map(([x, y], i): Draw => pix => { const c = [BRICK, TEAL, HONEY, TEAL, BRICK, ORANGE][i]!, at = Math.round(x!); pix.rect(at, y!, 10, 9, c.base).rect(at, y!, 10, 1, METAL.glint).rect(at, y! + 8, 10, 1, METAL.shade).rect(at + 1, y! + 1, 2, 7, c.light).rect(at + 8, y! + 1, 2, 7, c.shade).rect(at + 3, y! + 3, 4, 3, CREAM.light) }), pix => ball(pix, 40.5, 26.5, 3, 3, BRICK))()

const STARLET = ['..g..', '.ggg.', 'ggggg', '.ggg.', '.g.g.']
export const starTent = (): Pix => {
  const half = (j: number) => 2 + 36 * (j / 30) ** 1.35
  const [a, b] = [PLUM, tone('#8a6a8c', 0.8)]
  return lay(80, 92)(
    pix => { for (let j = 0; j < 52; j += 1) for (let i = 9; i < 71; i += 1) { const c = Math.floor((i - 9) / 9) % 2 ? b : a, k = (i - 9) % 9; pix.set(i, 40 + j, k === 0 ? c.light : k > 6 ? c.shade : c.base) } },
    pix => { for (let j = 0; j < 46; j += 1) { const w = Math.round(6 + 13 * (j / 46) ** 0.7); pix.rect(40 - w, 46 + j, w * 2, 1, j < 12 ? '#e0a45c' : j < 26 ? '#c98450' : '#a8664c') } },
    pix => { for (const s of [-1, 1]) for (let j = 0; j < 46; j += 1) { const w = Math.round(6 + 13 * (j / 46) ** 0.7), x = s < 0 ? 40 - w - 4 : 40 + w; pix.rect(x, 46 + j, 4, 1, s < 0 ? HONEY.base : HONEY.shade).set(x, 46 + j, HONEY.light) } },
    pix => {
      for (let j = 0; j < 36; j += 1) {
        const w = j < 30 ? half(j) : 38
        for (let i = Math.ceil(40 - w); i < 40 + w; i += 1) {
          const at = Math.min(6.999, ((i + 0.5 - 40 + w) / (2 * w)) * 7), part = at - Math.floor(at), c = Math.floor(at) % 2 ? b : a, side = Math.min(part, 1 - part) * ((2 * w) / 7), left = 36 - j
          if (left < 4 && side < [0, 3.6, 2, 0.9][left]!) continue
          pix.set(i, 9 + j, j === 30 ? HONEY.base : j > 30 ? c.shade : part < 0.18 ? c.light : part > 0.8 ? c.shade : c.base)
        }
      }
    },
    (_pix, all) => { for (const [x, y] of [[38, 22], [24, 31], [51, 30]] as const) all.rows(x, y, STARLET, { g: HONEY.light }) },
    pix => pix.rows(35, 1, ['..gggg..', '.ggg....', 'ggg.....', 'ggg.....', 'ggg.....', '.ggg...g', '..ggggg.', '...ggg..'], { g: HONEY.light }),
  )()
}

export const bigTop = (): Pix => {
  const [W, eaves, cx] = [164, 56, 82]
  const half = (j: number) => 3 + 76 * (j / (eaves - 12)) ** 1.55
  const stripe = (i: number, w: number, n: number) => { const at = Math.min(n - 0.001, Math.max(0, ((i + 0.5 - cx + w) / (2 * w)) * n)); return { part: at - Math.floor(at), c: Math.floor(at) % 2 ? CREAM : BRICK } }
  return lay(W, 108)(
    pix => { for (let j = eaves; j < 108; j += 1) for (let i = cx - 72; i < cx + 72; i += 1) { const { part, c } = stripe(i, 72, 15); pix.set(i, j, part < 0.2 ? c.light : part > 0.78 ? c.shade : c.base) } },
    pix => { for (let j = 0; j < 46; j += 1) { const w = Math.round(12 + 30 * (j / 46) ** 0.8); pix.rect(cx - w, 62 + j, w * 2, 1, j < 12 ? '#eab56a' : j < 26 ? '#d2925a' : '#b0704e') } },
    pix => { for (const s of [-1, 1]) for (let j = 0; j < 46; j += 1) { const w = Math.round(12 + 30 * (j / 46) ** 0.8), x = s < 0 ? cx - w - 5 : cx + w; pix.rect(x, 62 + j, 5, 1, TEAL.base).set(x, 62 + j, TEAL.light).set(x + 4, 62 + j, TEAL.shade) } },
    pix => {
      for (let j = 0; j < eaves - 12 + 9; j += 1) {
        const w = j < eaves - 12 ? half(j) : 79
        for (let i = Math.ceil(cx - w); i < cx + w; i += 1) {
          const { part, c } = stripe(i, w, 13), side = Math.min(part, 1 - part) * ((2 * w) / 13), left = eaves - 12 + 9 - j
          if (left < 4 && side < [0, 3.8, 2.2, 1][left]!) continue
          pix.set(i, 12 + j, j === eaves - 12 ? c.deep : j > eaves - 12 ? (part > 0.75 ? c.deep : c.shade) : part < 0.18 ? c.light : part > 0.8 ? c.shade : c.base)
        }
      }
    },
    (_pix, all) => { for (let i = 0; i < 12; i += 1) bulb(all, 9 + Math.round(i * 13.1), 57, i % 3 !== 1) },
    pix => pix.rect(cx - 1, 1, 2, 13, WOOD.base).rows(cx + 1, 1, ['ttttt....', 'ttttttttt', 'tttttttt.', 'ttttt....', 'sss......'], { t: TEAL.light, s: TEAL.base }),
  )()
}

// ---- the entrance

const LETTERS = { P: ['aaaaa.', 'aa..aa', 'aa..aa', 'aa..aa', 'aaaaa.', 'aa....', 'aa....', 'aa....'], L: ['aa....', 'aa....', 'aa....', 'aa....', 'aa....', 'aa....', 'aa....', 'aaaaaa'], A: ['..aa..', '.aaaa.', 'aa..aa', 'aa..aa', 'aaaaaa', 'aa..aa', 'aa..aa', 'aa..aa'], Y: ['aa..aa', 'aa..aa', 'aa..aa', '.aaaa.', '..aa..', '..aa..', '..aa..', '..aa..'] } as const
export const arch = (): Pix => {
  const [cx, W] = [66, 132]
  // The band is a part of a wide ring; it is thicker in the middle.
  const top = (x: number) => 5 + 13 * ((x - cx) / 60) ** 2, low = (x: number) => 25 + 9 * ((x - cx) / 60) ** 2
  const leg = (x: number): Draw => pix => {
    for (let j = 22; j < 80; j += 1) for (let i = 0; i < 12; i += 1) { const isRed = Math.floor((i + j + 200) / 7) % 2 === 0, c = isRed ? BRICK : CREAM; pix.set(x + i, j, i < 2 ? c.light : i > 8 ? c.shade : c.base) }
    pix.rect(x - 2, 74, 16, 6, PINE.base).rect(x - 2, 74, 16, 1, PINE.glint).rect(x + 11, 75, 3, 5, PINE.shade)
  }
  return lay(W, 80)(
    leg(8), leg(112),
    pix => { for (let x = 4; x < 128; x += 1) for (let y = Math.round(top(x)); y <= Math.round(low(x)); y += 1) { const d = Math.min(y - Math.round(top(x)), Math.round(low(x)) - y); pix.set(x, y, d < 1 ? HONEY.light : d < 2 ? HONEY.base : d < 5 ? BRICK.base : BRICK.shade) } },
    pix => { slab(pix, cx - 23, 8, 46, 14, CREAM, 2) },
    (_pix, all) => { [...'PLAY'].forEach((letter, i) => all.rows(cx - 17 + i * 9, 11, LETTERS[letter as 'P'], { a: BRICK.shade })) },
    (_pix, all) => { for (const s of [-1, 1]) for (let i = 0; i < 4; i += 1) { const x = cx + s * (29 + i * 8), y = Math.round((top(x) + low(x)) / 2); all.box(x - 2, y - 2, 5, 5, BRICK.deep, 1).box(x - 1, y - 1, 3, 3, i % 2 ? OFF : LIT, 0).set(x - 1, y - 1, i % 2 ? OFF_EDGE : LIT_EDGE) } },
    ...[8, 112].map((x): Draw => pix => ball(pix, x + 6, 9, 5, 5, TEAL, { steps: 4 })),
    pix => pix.rows(cx - 5, 0, ['....gg....', '...gbbs...', 'ggggbbbsss', '.gbbbbbss.', '..gbbbs...', '.gbs..bss.'], { g: '#ffe9a8', b: '#e9bd55', s: '#c08f35' }),
  )()
}
// The booth where one can thank the author: see support.ts. The code on its front only looks like one; the real one opens with a press.
const SIGN = {
  D: ['aaaa.', 'a...a', 'a...a', 'a...a', 'a...a', 'a...a', 'aaaa.'], O: ['.aaa.', 'a...a', 'a...a', 'a...a', 'a...a', 'a...a', '.aaa.'], N: ['a...a', 'aa..a', 'aa..a', 'a.a.a', 'a..aa', 'a..aa', 'a...a'],
  A: ['.aaa.', 'a...a', 'a...a', 'aaaaa', 'a...a', 'a...a', 'a...a'], T: ['aaaaa', '..a..', '..a..', '..a..', '..a..', '..a..', '..a..'], E: ['aaaaa', 'a....', 'a....', 'aaaa.', 'a....', 'a....', 'aaaaa'], M: ['a...a', 'aa.aa', 'a.a.a', 'a.a.a', 'a...a', 'a...a', 'a...a'], ' ': [],
} as const
const CODE = ['aaaaa.a.a..a.aaaaa', 'a...a..aa.a..a...a', 'a.a.a.a..aa..a.a.a', 'a...a..a.a.a.a...a', 'aaaaa.a.aa.a.aaaaa', '......aa..a.......', 'a.aa.a.a.aa.a.aa.a', '.a..aa..a..a.a..a.', 'aa.a..aa.aa..aa.aa', '.a.aa.a.a..a.a..a.', 'a..a.a..aa.a..aa.a', '.aa..a.a..a.a.a.a.', '......a.aa..aa..aa', 'aaaaa..a.a.a..a.a.', 'a...a.aa..aa.a.aa.', 'a.a.a..a.a..a.a..a', 'a...a.a.aa.a.aa.a.', 'aaaaa..aa..a.a.aaa']
export const donateBooth = (): Pix => lay(76, 106)(
  pix => slab(pix, 8, 34, 60, 72, TEAL, 0),
  pix => pix.box(18, 37, 40, 24, '#e8b56c', 4).rect(20, 52, 36, 9, '#c98d55'),
  pix => board(pix, 4, 60, 68, 5, PINE),
  pix => pix.box(17, 66, 42, 39, '#fffaf0', 1).rect(18, 66, 40, 1, '#ffffff').rect(18, 104, 40, 1, CREAM.base),
  (_pix, all) => CODE.forEach((row, y) => [...row].forEach((dot, x) => dot === 'a' && all.rect(20 + x * 2, 68 + y * 2, 2, 2, NIGHT))),
  canopy(1, 15, 74, 16, ROSE, CREAM, 9, 6),
  bulbs(5, 30, 66, 7),
  pix => slab(pix, 5, 1, 66, 15, HONEY, 1).rect(7, 3, 62, 11, CREAM.light),
  (_pix, all) => { [...'DONATE ME'].reduce((x, letter) => { all.rows(x, 5, SIGN[letter as 'D'], { a: BRICK.shade }); return x + (letter === ' ' ? 5 : 7) }, 8) },
)()

// ---- the stage

export const stageBack = (): Pix => lay(152, 122)(
  postAt(4, 10, 98, WOOD, 6), postAt(142, 10, 98, WOOD, 6),
  pix => { for (let x = 10; x < 142; x += 1) { const k = (x + 60) % 11, c = k < 2 ? BRICK.light : k < 6 ? BRICK.base : k < 9 ? BRICK.shade : BRICK.deep; pix.rect(x, 14, 1, 84, c) } },
  // The floor of the stage, seen from above, and its front.
  pix => { pix.rect(2, 94, 148, 14, PINE.light); for (let x = 2; x < 150; x += 14) pix.rect(x, 94, 1, 14, PINE.base); pix.rect(2, 94, 148, 1, PINE.base).rect(2, 100, 148, 1, PINE.base) },
  pix => { pix.rect(2, 108, 148, 14, WOOD.shade).rect(2, 108, 148, 2, PINE.glint); for (let x = 8; x < 148; x += 12) pix.rect(x, 112, 8, 8, WOOD.deep).rect(x, 119, 8, 1, WOOD.base) },
  ...([[10, 1], [142, -1]] as const).map(([x, s]): Draw => pix => {
    for (let j = 0; j < 82; j += 1) { const w = Math.round(j < 50 ? 18 - 9 * (j / 50) ** 1.6 : 9 + (j - 50) * 0.16); for (let i = 0; i < w; i += 1) { const c = i % 6 < 2 ? BRICK.glint : i % 6 < 4 ? BRICK.light : BRICK.base; pix.set(s > 0 ? x + i : x - 1 - i, 14 + j, c) } }
  }),
  ...([[10, 1], [142, -1]] as const).map(([x, s]): Draw => pix => pix.rect(s > 0 ? x : x - 11, 62, 11, 4, HONEY.base).rect(s > 0 ? x : x - 11, 62, 11, 1, HONEY.glint)),
  pix => {
    for (let x = 2; x < 150; x += 1) { const k = ((x - 2) / 148) * 6, part = k - Math.floor(k), drop = Math.round(10 + 11 * Math.sin(Math.PI * part)); for (let y = 0; y < drop; y += 1) pix.set(x, 8 + y, y >= drop - 2 ? HONEY.base : y === drop - 3 ? BRICK.deep : part < 0.3 ? BRICK.light : part > 0.75 ? BRICK.shade : BRICK.base) }
  },
  pix => { pix.rect(0, 3, 152, 7, WOOD.base).rect(0, 3, 152, 1, WOOD.glint).rect(0, 9, 152, 1, WOOD.shade) },
  (_pix, all) => { for (let i = 0; i < 13; i += 1) bulb(all, 4 + i * 12, 5, i % 2 === 0) },
  (_pix, all) => { for (let i = 0; i < 8; i += 1) all.box(12 + i * 18, 105, 6, 4, WOOD.deep, 1).rect(13 + i * 18, 105, 4, 2, LIT) },
)()

export const micStand = (): Pix => lay(18, 44)(pix => pix.rect(8, 10, 2, 30, METAL.shade), pix => pix.box(3, 39, 12, 4, PLUM.base, 1).rect(4, 39, 10, 1, PLUM.light), pix => bar(pix, 9, 12, 5, 8, 2, METAL), pix => ball(pix, 5, 5, 3.5, 3.5, tone('#8b8f9f')))()
export const speaker = (beat: Beat): Pix => lay(48, 76)(
  pix => slab(pix, 2, 42, 44, 34, tone('#6a5348', 0.8), 1), pix => { pix.oval(24, 59, 13, 13, NIGHT).oval(24, 59, 11, 11, '#7b6a72').oval(24, 59, 9 - beat, 9 - beat, '#54485a').oval(24, 59, 4 + beat, 4 + beat, '#8f7f86') },
  pix => slab(pix, 5, 10, 38, 32, tone('#6a5348', 0.8), 1), pix => { pix.oval(24, 29, 10, 10, NIGHT).oval(24, 29, 8, 8, '#7b6a72').oval(24, 29, 6 - beat, 6 - beat, '#54485a').oval(24, 29, 3 + beat, 3 + beat, '#8f7f86') },
  (_pix, all) => { for (const x of [10, 36]) all.rect(x, 14, 3, 3, HONEY.light); for (const x of [6, 40]) all.rect(x, 46, 2, 2, HONEY.base) },
  pix => pix.box(14, 2, 20, 8, TEAL.base, 1).rect(15, 2, 18, 1, TEAL.glint).rect(17, 5, 5, 2, LIT).rect(26, 5, 5, 2, CREAM.base),
)()

// ---- food

const PUFFS = [[4, 14], [13, 6], [21, 16]] as const
const steamPuff = (all: Pix, x: number, y: number) => { for (const [i, j, w] of [[2, 0, 3], [1, 1, 3], [0, 2, 3], [0, 3, 3], [1, 4, 3], [2, 5, 3], [3, 6, 3], [3, 7, 3], [2, 8, 3], [1, 9, 3], [1, 10, 2]] as const) all.rect(x + i, y + j, w, 1, j < 4 ? '#efe2cf' : '#fdf6e6') }
export const foodBack = (): Pix => lay(108, 116)(
  inside(5, 20, 98, 90, tone('#c07f4e', 0.8)),
  postAt(3, 20, 96), postAt(101, 20, 96),
  pix => board(pix, 7, 46, 94, 3, PINE),
  ...[38, 49, 60].map((x): Draw => pix => pix.rect(x, 41, 9, 5, CREAM.base).rect(x, 41, 9, 1, CREAM.glint).rect(x + 1, 38, 7, 3, CREAM.light).rect(x + 1, 43, 7, 1, TEAL.base)),
  ...[[74, BRICK], [82, HONEY], [90, tone('#7f9f62')]].map(([x, c]): Draw => pix => { const t = c as Tone, at = x as number; pix.rect(at + 2, 34, 2, 3, t.shade).box(at, 36, 6, 10, t.base, 1).rect(at + 1, 37, 1, 8, t.glint).rect(at + 1, 40, 4, 3, CREAM.light) }),
  canopy(0, 1, 108, 18, BRICK, HONEY, 11),
  bulbs(4, 18, 100, 9),
)()
export const foodFront = (): Pix => lay(108, 116)(
  pix => { slab(pix, 4, 82, 100, 34, TEAL, 0); for (const x of [10, 42, 74]) pix.rect(x, 90, 24, 18, TEAL.shade).rect(x, 90, 24, 1, TEAL.deep).rect(x, 107, 24, 1, TEAL.light) },
  pix => { pix.oval(54, 99, 11, 8, CREAM.light) },
  (_pix, all) => all.rows(45, 94, ['...o..o..o........', '....o..o..o.......', '...o..o..o........', '..................', 'bbbbbbbbbbbbbbbbbb', '.brrrrrrrrrrrrrrb.', '.bbrrrrrrrrrrrrbb.', '..bbbbbbbbbbbbbb..', '....bbbbbbbbbb....'], { b: BRICK.base, r: BRICK.light, o: ORANGE.base }),
  pix => { board(pix, 1, 77, 106, 6, PINE); pix.rect(1, 81, 106, 2, PINE.shade) },
  // A big pot, a glass box with food, bowls that wait.
  pix => { pix.rect(10, 58, 26, 19, METAL.base).rect(10, 58, 4, 19, METAL.light).rect(30, 58, 6, 19, METAL.shade).rect(8, 56, 30, 4, METAL.glint).rect(8, 59, 30, 1, METAL.shade).rect(5, 63, 5, 3, METAL.shade).rect(36, 63, 5, 3, METAL.shade) },
  pix => { pix.rect(70, 54, 34, 23, '#f0d59a').rect(70, 54, 34, 3, CREAM.light).rect(70, 65, 34, 2, METAL.base).rect(70, 54, 1, 23, METAL.glint).rect(103, 54, 1, 23, METAL.shade) },
  (_pix, all) => { for (const [x, c] of [[73, ORANGE], [81, BRICK], [89, ORANGE], [96, HONEY]] as const) all.box(x, 59, 6, 6, c.base, 1).rect(x + 1, 59, 3, 1, c.glint).rect(x + 1, 64, 5, 1, c.shade); for (const x of [73, 80, 87, 94]) all.box(x, 71, 7, 5, x % 2 ? '#8fa85e' : CREAM.light, 1).rect(x + 1, 74, 6, 2, x % 2 ? '#6f8a4a' : CREAM.shade) },
  ...[44, 56].map((x): Draw => pix => pix.rect(x, 71, 11, 2, CREAM.glint).rect(x + 1, 73, 9, 3, CREAM.base).rect(x + 7, 73, 3, 3, CREAM.shade).rect(x + 2, 69, 7, 2, x === 44 ? '#8fa85e' : ORANGE.light)),
)()
// Three steps upwards.
export const steam = (step: 0 | 1 | 2): Pix => { const pix = new Pix(30, 30); for (const [x, y] of PUFFS) steamPuff(pix, x, y - step * 3); return pix }

const plastic = (c: Tone): Draw => pix => {
  pix.rect(2, 6, 4, 11, c.shade).rect(14, 6, 4, 11, c.shade).rect(3, 6, 14, 5, c.deep).box(1, 1, 18, 6, c.base, 1).rect(2, 1, 16, 1, c.glint).rect(1, 2, 2, 4, c.light).rect(1, 5, 18, 1, c.shade).rect(8, 3, 4, 1, c.deep)
}
const stoolOf = (c: Tone): Pix => lay(20, 18)(plastic(c))()
const dish = (x: number, y: number, c: Tone, food: string): Draw => pix => pix.rect(x, y + 2, 11, 1, c.glint).rect(x + 1, y + 3, 9, 3, c.base).rect(x + 7, y + 3, 3, 3, c.shade).rect(x + 2, y, 7, 2, food)
const tableOf = (c: Tone, food: readonly string[] = ['#e8b75c', '#8fa85e']): Pix => lay(48, 32)(
  pix => pix.rect(5, 18, 4, 13, c.shade).rect(39, 18, 4, 13, c.shade).rect(9, 18, 30, 3, c.deep),
  pix => pix.box(1, 8, 46, 11, c.light, 2).rect(3, 8, 42, 1, c.glint).rect(1, 15, 46, 4, c.shade).rect(3, 15, 42, 1, c.base),
  dish(6, 4, CREAM, food[0]!), dish(30, 5, CREAM, food[1]!),
  pix => pix.rect(21, 3, 5, 9, '#c7e0da').rect(21, 6, 5, 6, '#d99a4a').rect(21, 3, 1, 9, '#f1f9f5'),
)()

const PLASTIC = { red: tone('#b8543f'), teal: TEAL, blue: BLUE, honey: HONEY, rose: ROSE }
export type Plastic = keyof typeof PLASTIC
export const stool = (color: Plastic): Pix => stoolOf(PLASTIC[color])
export const table = (color: Plastic): Pix => tableOf(PLASTIC[color], color === 'red' || color === 'teal' ? ['#c96a4c', '#e8b75c'] : undefined)

// ---- small things

const lantern = (c: Tone, long = 4, isHung = true): Pix => {
  const H = long + 23
  return lay(18, H)(
    (_pix, all) => all.rect(8, 0, 2, long + 1, WALNUT.deep),
    pix => { ball(pix, 9, long + 9, 7.6, 6.4, c, { steps: 4 }); for (const x of [5, 8, 12]) pix.over(x, long + 3, 1, 12, (color, _x, y) => (y > long + 4 && y < long + 14 ? mix(color, c.deep, 0.3) : color)) },
    (_pix, all) => all.rect(7, long + 7, 4, 4, mix(c.glint, '#fff6d0', 0.6)).rect(8, long + 6, 2, 6, mix(c.glint, '#fff6d0', 0.6)),
    pix => pix.rect(6, long + 1, 6, 2, HONEY.base).rect(6, long + 15, 6, 2, HONEY.base).rect(6, long + 1, 6, 1, HONEY.glint),
    (_pix, all) => isHung && all.rect(8, long + 18, 1, 4, HONEY.base).set(9, long + 18, HONEY.shade).set(9, long + 20, HONEY.shade),
  )()
}
const crate = (c: Tone = PINE): Pix => lay(36, 28)(pix => {
  pix.rect(1, 1, 34, 8, c.light).rect(1, 1, 34, 1, c.glint).rect(1, 9, 34, 18, c.base)
  for (const y of [9, 15, 21]) pix.rect(1, y, 34, 1, c.deep).rect(1, y + 1, 34, 1, c.light)
  pix.rect(1, 9, 4, 18, c.base).rect(1, 9, 1, 18, c.light).rect(31, 9, 4, 18, c.shade).rect(5, 10, 1, 17, c.deep).rect(30, 10, 1, 17, c.deep)
  for (const y of [11, 17, 23]) pix.set(3, y, c.deep).set(32, y, c.deep)
})()
export const crates = (): Pix => new Pix(76, 74).put(crate(tone('#a87850', 0.9)), 38, 46).put(crate(), 2, 46).put(crate(tone('#c4905c', 0.9)), 20, 27).put(fruits(), 20, 18)
export const fruitCrate = (): Pix => new Pix(36, 37).put(crate(), 0, 9).put(fruits(), 0, 0)
const fruits = (): Pix => lay(36, 14)(...[[8, 9, ORANGE], [17, 8, ORANGE], [26, 9, HONEY], [13, 11, HONEY], [22, 11, ORANGE]].map(([x, y, c]): Draw => pix => ball(pix, x as number, y as number, 4.4, 4, c as Tone, { steps: 4 })))()

const BUNCH = [[13, 13, BRICK], [28, 9, HONEY], [42, 14, TEAL], [20, 24, CREAM], [35, 25, ROSE], [8, 28, BLUE], [47, 28, ORANGE], [27, 37, BRICK]] as const
type Balloon = readonly [x: number, y: number, c: Tone]
const TRIO: readonly Balloon[] = [[18, 12, HONEY], [35, 15, TEAL], [26, 28, BRICK]]
const flock = (list: readonly Balloon[], high: number): Pix => lay(56, high)(
  (_pix, all) => { for (const [x, y] of list) all.line(x, y + 9, 28, high - 4, CREAM.shade) },
  ...list.map(([x, y, c]): Draw => pix => { ball(pix, x, y, 7, 8.2, c, { steps: 4 }); pix.rect(x - 1, y + 8, 2, 2, c.shade) }),
)()
export const bunch = (): Pix => flock(BUNCH, 82)
export const trio = (): Pix => new Pix(56, 68).put(flock(TRIO, 62), 0, 0).put(weight(), 18, 54)
const weight = (): Pix => lay(20, 14)(pix => slab(pix, 2, 2, 16, 11, BRICK, 2), pix => pix.rect(8, 1, 4, 12, HONEY.base).rect(8, 1, 1, 12, HONEY.glint))()

// How high the slider went: 0 to 2.
export const striker = (step: 0 | 1 | 2): Pix => lay(48, 112)(
  pix => pix.box(2, 100, 44, 11, PINE.base, 1).rect(3, 100, 42, 1, PINE.glint).rect(3, 107, 42, 4, PINE.shade),
  pix => { slab(pix, 13, 22, 22, 80, BRICK, 1) },
  pix => { pix.rect(20, 26, 8, 72, CREAM.base).rect(20, 26, 2, 72, CREAM.light).rect(26, 26, 2, 72, CREAM.shade); for (let y = 34; y < 96; y += 8) pix.rect(20, y, y % 16 ? 4 : 8, 1, BRICK.deep) },
  pix => pix.rect(21, 86 - step * 28, 6, 5, TEAL.base).rect(21, 86 - step * 28, 6, 1, TEAL.glint),
  pix => ball(pix, 24, 13, 11, 10, step === 2 ? tone('#ffd98a', 0.6) : HONEY, { steps: 4 }),
  (_pix, all) => all.rect(22, 20, 4, 4, HONEY.deep),
  (_pix, all) => { for (let y = 28; y < 98; y += 10) { bulb(all, 15, y, y % 20 === 8); bulb(all, 31, y, y % 20 !== 8) } },
  pix => pix.box(16, 96, 16, 6, PLUM.base, 1).rect(17, 96, 14, 1, PLUM.glint),
)()

const DUCK = ['..yyy...', '.yykyy..', 'ooyyyy..', '..yyy..y', '.Yyyyyyy', 'YyyyYYys', '.yyyyys.']
export const duckPond = (beat: Beat): Pix => {
  const [W, H, cx] = [140, 62, 70]
  // They swim a little, each the way it looks.
  const duck = (at: number, y: number, isLeft = true): Draw => (pix, all) => { const x = at + (isLeft ? -beat : beat) * 2; all.rect(x - 1, y + 6, 11, 2, '#cfe6e2'); pix.rows(x, y, isLeft ? DUCK : DUCK.map(row => [...row].reverse().join('')), { y: '#e8c05a', Y: '#f5dc94', s: '#c4994a', k: NIGHT, o: '#d9743f' }) }
  return lay(W, H)(
    pix => {
      for (let j = 0; j < 16; j += 1) pix.oval(cx, 26 + j, 66, 19, (dx, dy, x) => { const k = Math.floor((x - cx + 330) / 15) % 2, c = k ? CREAM : BRICK; return dy < 0 ? null : j > 12 ? c.shade : c.base })
      pix.oval(cx, 25, 67, 21, (_dx, dy) => (dy < -0.2 ? PINE.light : PINE.glint)).oval(cx, 25, 62, 17.5, '#54858e').oval(cx, 27, 61, 16, '#74a9ae')
      for (const [x, y, w] of [[28, 20, 14], [62, 16, 18], [92, 22, 14], [40, 32, 16], [78, 36, 16], [104, 30, 10], [20, 28, 8]] as const) pix.rect(x, y, w, 1, '#a5cfcf')
    },
    duck(34, 13), duck(62, 20, false), duck(92, 13), duck(46, 27, false), duck(80, 28), duck(106, 22, false), duck(18, 21),
  )()
}

// A painted board with a hole for a face: a strong man at the sea.
export const photoBoard = (): Pix => {
  const pix = lay(56, 80)(
    pix => { bar(pix, 8, 64, 5, 78, 4, WOOD); bar(pix, 47, 64, 50, 78, 4, WOOD) },
    pix => { slab(pix, 1, 1, 54, 72, PINE, 1); pix.rect(4, 4, 48, 66, '#8fc0bd').rect(4, 4, 48, 14, '#b9d9cd').rect(4, 46, 48, 14, '#5f9aa0').rect(4, 58, 48, 12, '#e2c48c').rect(4, 58, 48, 1, '#f0dcae') },
    pix => { pix.oval(43, 12, 5, 5, HONEY.light) },
    // The body: two arms up with a bar, a striped suit.
    pix => { pix.rect(6, 21, 44, 2, METAL.shade); for (const x of [5, 47]) pix.box(x, 15, 4, 14, PLUM.base, 1).rect(x, 16, 1, 12, PLUM.light) },
    pix => { for (const [x, s] of [[12, 0], [39, 1]] as const) pix.rect(x, 20, 5, 22, s ? '#d99f78' : '#e8b48c').rect(x, 20, 1, 22, '#f2c8a4') },
    pix => { for (let j = 0; j < 20; j += 1) { const w = Math.round(15 - j * 0.35); pix.rect(28 - w, 40 + j, w * 2, 1, Math.floor(j / 3) % 2 ? CREAM.light : BRICK.base) } pix.rect(20, 60, 6, 8, '#e8b48c').rect(30, 60, 6, 8, '#d99f78').rect(18, 56, 20, 3, HONEY.base) },
    pix => pix.oval(28, 30, 12, 11, '#f2c8a4'),
  )()
  return pix.oval(28, 30, 10.2, 9.4, '#010101').over(0, 0, 56, 80, color => (color === '#010101' ? (null as unknown as string) : color))
}

export const mat = (): Pix => {
  const [w, h] = [148, 48], pix = new Pix(w, h), c = tone('#c9a25e', 0.7)
  pix.rect(3, 1, w - 6, h - 2, c.base)
  for (let y = 1; y < h - 1; y += 1) for (let x = 3; x < w - 3; x += 1) if ((Math.floor(x / 3) + Math.floor(y / 2)) % 2) pix.set(x, y, between(c.base, c.shade))
  for (const by of [3, 6]) pix.rect(3 + by, 1 + by, w - 6 - 2 * by, 1, BRICK.base).rect(3 + by, h - 2 - by, w - 6 - 2 * by, 1, BRICK.base).rect(3 + by, 1 + by, 1, h - 2 - 2 * by, BRICK.base).rect(w - 4 - by, 1 + by, 1, h - 2 - 2 * by, BRICK.base)
  for (let y = 2; y < h - 2; y += 3) pix.rect(0, y, 3, 1, c.light).rect(w - 3, y, 3, 1, c.shade)
  return pix.rect(3, h - 2, w - 6, 1, c.shade)
}
export const spread = (): Pix => lay(64, 22)(dish(2, 8, CREAM, '#e8b75c'), dish(24, 12, tone('#8fb4ae', 0.8), '#c96a4c'), dish(48, 9, CREAM, '#8fa85e'),
  pix => pix.rows(12, 1, ['.....rrr', '..rrrrrr', 'rrkrrkrr', 'rrrrrrrr', 'wwwwwwww', '.gggggg.'], { r: '#d2604e', k: '#4a2f36', w: '#f0e6c8', g: '#5d8a5a' }),
  pix => pix.rect(40, 5, 5, 9, '#c7e0da').rect(40, 8, 5, 6, '#d99a4a').rect(40, 5, 1, 9, '#f1f9f5'))()
export const lampCrate = (): Pix => new Pix(36, 46).put(crate(tone('#a87850', 0.9)), 0, 18).put(lantern(ORANGE, 0, false), 9, 0)
export const plainCrate = (): Pix => crate()
// A ball of glass on a stool with a cloth, for who tells the future.
export const crystal = (): Pix => lay(28, 40)(
  pix => { for (let j = 0; j < 22; j += 1) { const w = 8 + Math.floor(j / 5); pix.rect(14 - w, 17 + j, w * 2, 1, PLUM.base).rect(14 - w, 17 + j, 3, 1, PLUM.light).rect(14 + w - 4, 17 + j, 4, 1, PLUM.shade) } pix.rect(4, 15, 20, 4, HONEY.base).rect(4, 15, 20, 1, HONEY.glint) },
  pix => ball(pix, 14, 9, 7.5, 7.5, tone('#8fc4c8', 0.8), { steps: 4 }),
  (_pix, all) => all.rect(10, 5, 2, 3, '#f2fbf6'),
)()

// Points down at something that the person looks for.
const ARROW = ['.....gggggggg.....', '.....gaaaaaas.....', '.....gaaaaaas.....', '.....gaaaaaas.....', '.....gaaaaaas.....', '.....gaaaaaas.....', '.....gaaaaaas.....', '.....gaaaaaas.....', '.....gaaaaaas.....', 'gggggaaaaaaasssss.', '.gaaaaaaaaaaaaass.', '..gaaaaaaaaaaass..', '...gaaaaaaaaass...', '....gaaaaaaass....', '.....gaaaaass.....', '......gaaass......', '.......gass.......', '........s.........']
export const arrow = (): Pix => lay(36, 40)(pix => ARROW.forEach((row, y) => [...row].forEach((dot, x) => dot !== '.' && pix.rect(x * 2, 2 + y * 2, 2, 2, dot === 'g' ? '#ffe9a8' : dot === 'a' ? '#ffc93c' : '#d98a2b'))))()

// ---- the ground

const EARTH = tone('#7f5351', 0.6)
const STONE = tone('#b58d73', 0.55)
const WARM = '#ffbe6e'
const PAPERS = [BRICK.light, HONEY.light, TEAL.light, CREAM.light, ROSE.light, ORANGE.light]
export const EARTH_TILE = 128
const soil = (x: number, y: number) => { const n = speck(x >> 2, y >> 1, 8); return n > 0.985 ? EARTH.light : n < 0.02 ? EARTH.shade : EARTH.base }
export function earth(): Pix {
  const pix = new Pix(EARTH_TILE, EARTH_TILE)
  for (let y = 0; y < EARTH_TILE; y += 1) for (let x = 0; x < EARTH_TILE; x += 1) pix.set(x, y, soil(x, y))

  return pix
}

// The end of a path and the beginning of the next one meet here.
export const JOIN = 88
// The next numbers are in units, as in fair.ts. bends: where the middle of the path is at some heights.
export type Bends = readonly (readonly [y: number, x: number])[]
export function middleAt(bends: Bends, y: number): number {
  const i = Math.max(0, bends.findLastIndex(([at]) => at <= y))
  const [[y0, x0], [y1, x1]] = [bends[i]!, bends[i + 1] ?? bends[i]!]
  const k = Math.max(0, Math.min(1, (y - y0) / (y1 - y0 || 1)))

  return x0 + (x1 - x0) * k * k * (3 - 2 * k)
}

// A pool of light, or a handful of paper: x, y the middle, rx, ry how far it goes.
export type Pool = readonly [x: number, y: number, rx: number, ry: number, by: number]
export type Papers = readonly [x: number, y: number, rx: number, ry: number, n: number]
// The stones of the path: the colour of each of its dots, and nothing beside it.
export const pathOf = (bends: Bends) => {
  const middles = new Map<number, number>()

  return (x: number, y: number): string | null => {
    const row = Math.floor(y / 12)
    const middle = middles.get(row) ?? middleAt(bends, (row * 12 + 6) / 2) * 2
    middles.set(row, middle)
    const shift = (row * 11) % 22
    const j = y - row * 12
    const stone = Math.floor((x + shift) / 22)
    // The edge of the path follows whole stones, so that it looks laid and not cut.
    if (Math.abs(stone * 22 - shift + 11 - middle) >= 40) return null
    const i = x + shift - stone * 22
    const tint = speck(stone, row, 3)
    const c = tint < 0.3 ? mix(STONE.base, STONE.shade, 0.25) : tint > 0.75 ? mix(STONE.base, STONE.light, 0.35) : STONE.base
    const isCorner = (i < 2 && j === 0) || (i === 0 && j < 2) || (i > 18 && j === 10) || (i === 20 && j > 8)

    return i === 21 || j === 11 || isCorner ? mix(STONE.base, STONE.shade, 0.85) : j === 0 ? mix(c, STONE.glint, 0.3) : c
  }
}
export function land(wide: number, high: number, bends: Bends, pools: readonly Pool[], papers: readonly Papers[]): Pix {
  const pix = new Pix(wide * 2, high * 2)
  const path = pathOf(bends)
  for (let y = 0; y < pix.h; y += 1) for (let x = 0; x < pix.w; x += 1) pix.set(x, y, path(x, y) ?? soil(x, y))

  return littered(lit(pix, pools), papers)
}
// The light of the lamps on the ground.
export function lit(pix: Pix, pools: readonly Pool[]): Pix {
  for (const [cx, cy, rx, ry, by] of pools) for (let y = Math.floor((cy - ry) * 2); y < (cy + ry) * 2; y += 1) for (let x = Math.floor((cx - rx) * 2); x < (cx + rx) * 2; x += 1) {
    const far = ((x / 2 - cx) / rx) ** 2 + ((y / 2 - cy) / ry) ** 2
    const old = pix.get(x, y)
    if (far < 1 && old) pix.set(x, y, mix(old, WARM, far < 0.4 ? by : far < 0.72 ? by * 0.66 : by * 0.33))
  }

  return pix
}
function littered(pix: Pix, papers: readonly Papers[]): Pix {
  for (const [k, [cx, cy, rx, ry, n]] of papers.entries()) for (let i = 0; i < n; i += 1) {
    const a = speck(i, k * 4 + 1) * 6.283
    const r = Math.sqrt(speck(i, k * 4 + 2))
    pix.rect(Math.round((cx + Math.cos(a) * r * rx) * 2), Math.round((cy + Math.sin(a) * r * ry) * 2), i % 3 ? 2 : 1, i % 3 === 1 ? 1 : 2, PAPERS[i % 6]!)
  }

  return pix
}
// Where the wooden floor of the office ends.
export const sill = (): Pix => new Pix(64, 6).rect(0, 0, 64, 2, '#4a3038').rect(0, 2, 64, 3, PINE.base).rect(0, 2, 64, 1, PINE.glint).rect(0, 5, 64, 1, EARTH.deep)

const TILES = [ORANGE, TEAL, HONEY, ROSE, BRICK, BLUE]
export const danceFloor = (beat: Beat): Pix => {
  const [cols, rows] = [7, 4]
  const [w, h] = [cols * 18 + 8, rows * 12 + 12], pix = new Pix(w, h), dark = tone('#5d4560', 0.5)
  pix.rect(0, 0, w, h, WOOD.base).rect(0, 0, w, 1, WOOD.glint).rect(0, h - 6, w, 6, WOOD.shade).rect(0, h - 6, w, 1, WOOD.light).rect(0, h - 1, w, 1, WOOD.deep).rect(3, 2, w - 6, h - 9, dark.deep)
  for (let j = 0; j < rows; j += 1) for (let i = 0; i < cols; i += 1) {
    const isLit = (i + j) % 2 === beat, c = isLit ? TILES[((i + j * 3) >> 1) % 6]! : dark, [x, y] = [4 + i * 18, 3 + j * 12]
    pix.rect(x, y, 17, 11, isLit ? c.light : c.base).rect(x, y, 17, 1, isLit ? c.glint : c.light).rect(x, y + 10, 17, 1, isLit ? c.base : c.shade)
    if (isLit) pix.rect(x + 3, y + 3, 11, 5, c.glint).rect(x + 5, y + 4, 7, 3, mix(c.glint, '#fff6d8', 0.45))
  }
  return pix
}

// ---- strings that hang from side to side

export type Line = readonly [x0: number, y0: number, x1: number, y1: number, sag: number]
const COLORS = [ORANGE, BRICK, HONEY, TEAL]
const FLAGS = [BRICK, CREAM, TEAL, HONEY]
export const sagAt = ([x0, y0, x1, y1, sag]: Line, k: number) => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + sag * 4 * k * (1 - k)] as const
// The picture of a string begins at its left end and at its higher end.
export const cornerOf = ([x0, y0, , y1]: Line) => ({ x: x0, y: Math.min(y0, y1) - 1 })
const roomFor = (line: Line, below: number) => new Pix(Math.ceil((line[2] - line[0]) * 2) + 2, Math.ceil((Math.max(line[1], line[3]) - Math.min(line[1], line[3]) + line[4] + below) * 2))
const wire = (pix: Pix, at: (k: number) => readonly [number, number]) => { for (let i = 0; i <= 400; i += 1) pix.set(...at(i / 400), WALNUT.deep) }
const inDots = (line: Line) => { const from = cornerOf(line); return (k: number) => { const [x, y] = sagAt(line, k); return [Math.round((x - from.x) * 2), Math.round((y - from.y) * 2)] as const } }

export function lanterns(line: Line, n: number, first: number, beat: Beat): Pix {
  const pix = roomFor(line, 18)
  const at = inDots(line)
  wire(pix, at)
  for (let i = 0; i < n * 3; i += 1) if (i % 3 !== 1) { const [x, y] = at((i + 0.5) / (n * 3)); pix.rect(x - 1, y + 1, 3, 3, WALNUT.deep); bulb(pix, x, y + 1, (i % 2 === 0) === (beat === 0)) }
  for (let i = 0; i < n; i += 1) { const [x, y] = at((i + 0.5) / n); pix.put(lantern(COLORS[(i + first) % 4]!, 2 + ((i * 5) % 3) * 2), x - 9 + ((i + beat) % 2), y) }

  return pix
}
export function bunting(line: Line, n: number): Pix {
  const pix = roomFor(line, 8)
  const at = inDots(line)
  wire(pix, at)
  for (let i = 0; i < n; i += 1) {
    const [x, y] = at((i + 0.5) / n)
    const c = FLAGS[i % 4]!
    for (let j = 0; j < 9; j += 1) { const w = 4 - Math.floor(j / 2.2); pix.rect(x - w, y + j, w * 2, 1, j < 1 ? c.shade : c.base).set(x - w, y + j, c.light) }
  }

  return pix
}
