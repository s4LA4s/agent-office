// The pictures of what goes along the shared floor now and then: a lion of cloth with its drum, and penguins.
import { Pix, ball, bar, edge, slab, tone } from '../hooks/people/brush'
import type { Tone } from '../hooks/people/brush'
import { body } from '../hooks/people/crowd'
import type { Person } from '../hooks/people/roll'
import { lay } from './kitparts'
import type { Draw } from './kitparts'

type Beat = 0 | 1
type Turn = 0 | 1 | 2 | 3

const INK = '#3a2a3f'
const RED = tone('#c4473d', 0.9)
const GOLD = tone('#e6b450', 0.9)
const FUR = tone('#f1e6d6', 0.6)
const TEAL = tone('#4f9184', 0.9)
const PINK = tone('#d98a94', 0.8)
const MOUTH = '#7a2f34'

const letters = (c: Tone) => ({ d: c.deep, s: c.shade, b: c.base, l: c.light, g: c.glint })
const art = (x: number, y: number, rows: readonly string[], colors: Record<string, string>): Draw => pix => pix.rows(x, y, rows, colors)
const flat = (x: number, y: number, rows: readonly string[], colors: Record<string, string>): Draw => (_pix, all) => all.rows(x, y, rows, colors)

// ---- the lion

// Tufts of wool round an edge.
const wool = (cx: number, cy: number, rx: number, ry: number, n: number, r: number): Draw => pix => {
  for (let i = 0; i < n; i += 1) { const a = (i / n) * 2 * Math.PI; ball(pix, cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, r, r, FUR) }
  pix.oval(cx, cy, rx, ry, FUR.shade)
}
// It looks to the right. The jaw goes down by some dots when it opens its mouth.
export function lionHead(isOpen: boolean, isBlinking: boolean): Pix {
  const drop = isOpen ? 6 : 0
  const lid = (x: number): Draw => pix => { pix.oval(x, 22, 5, 5, isBlinking ? GOLD.base : '#fbf6ea'); if (isBlinking) pix.rect(x - 5, 23, 10, 1, GOLD.deep).rect(x - 4, 19, 6, 1, GOLD.light) }

  return lay(56, 58)(
    wool(27, 26, 20, 17, 15, 5),
    // the jaw, with a beard under it
    pix => { for (const x of [17, 22, 27, 32, 37]) ball(pix, x + 1, 43 + drop, 3.5, 4, FUR) },
    pix => pix.box(14, 34, 28, 8 + drop, RED.shade, 2).rect(16, 34, 24, 5 + drop, MOUTH).rect(16, 39 + drop, 24, 2, GOLD.base).rect(16, 39 + drop, 24, 1, GOLD.light),
    ...(isOpen ? [((_pix, all) => all.box(21, 38, 15, 6, PINK.base, 2).rect(23, 38, 8, 1, PINK.light).rect(18, 43, 3, 2, '#fbf6ea').rect(36, 43, 3, 2, '#fbf6ea')) as Draw] : []),
    // the forehead
    pix => ball(pix, 28, 22, 18, 14, RED),
    pix => pix.rows(20, 1, ['.....gg.....', '....gbbs....', '...gbbbs....', '..gbbbbbs...', '..gbbbbbbs..', '.gbbbbbbbs..', '.lbbbbbbbss.', '..bbbbbbss..'], letters(TEAL)),
    flat(23, 10, ['yy.yy.yy', '........', '..yyyy..', '.ywwwwy.', '.ywwwwy.', '..yyyy..'], { y: GOLD.light, w: '#dff0ee' }),
    // the ears
    pix => { ball(pix, 8, 17, 4, 6, PINK); pix.oval(8.5, 18, 2, 3.5, GOLD.light) },
    pix => { ball(pix, 48, 17, 4, 6, PINK); pix.oval(47.5, 18, 2, 3.5, GOLD.light) },
    // brows of wool, and the eyes under them
    lid(21), lid(36),
    ...(isBlinking ? [] : [flat(20, 19, ['kkkk...........kkkk', 'kwkk...........kwkk', 'kkkk...........kkkk', 'kkkk...........kkkk', '.kk.............kk.'], { k: INK, w: '#ffffff' })]),
    pix => { for (const [x, y] of [[14, 18], [18, 15], [23, 15], [33, 15], [38, 15], [42, 18]] as const) ball(pix, x, y, 3, 2.6, FUR) },
    // the lip, with teeth, and the nose
    pix => slab(pix, 11, 30, 35, 6, GOLD, 2).rect(14, 33, 29, 1, RED.base),
    flat(14, 36, ['ww....ww....ww....ww.....ww', 'w.....w.....w......w......w'], { w: '#fbf6ea' }),
    pix => ball(pix, 28.5, 28.5, 6, 4.5, TEAL),
    flat(25, 29, ['kk...kk'], { k: TEAL.deep }),
    flat(13, 27, ['ppp......................ppp', 'ppp......................ppp'], { p: PINK.base }),
  )()
}

const LONG = 104
// The cloth goes up and down along the line of those who carry it. All of its pattern goes with it.
export function lionBody(turn: Turn): Pix {
  const pix = new Pix(LONG + 20, 48)
  const liftAt = (x: number) => Math.round(8 + 3 * Math.sin((x / LONG) * 4 * Math.PI + (turn * Math.PI) / 2) + 5 * Math.max(0, 1 - x / 26) ** 2)
  const cloth = new Pix(pix.w, pix.h), trim = new Pix(pix.w, pix.h), back = new Pix(pix.w, pix.h)
  for (let x = 10; x < LONG + 18; x += 1) {
    const top = liftAt(x)
    for (let j = 0; j < 27; j += 1) {
      // Scales with a gold edge, each row half a scale further, between a gold band above and a green one below.
      const row = Math.floor(j / 6), i = (x + (row % 2) * 6 + 60) % 12, low = 5 - Math.round(((i - 5.5) / 5.5) ** 2 * 3)
      const isRim = j > 5 && j < 21 && j % 6 === low
      const c = j < 5 ? GOLD : j > 21 ? TEAL : RED
      cloth.set(x, top + j, isRim ? GOLD.base : j === 4 || j === 22 ? c.shade : j < 2 || (j % 6 < low && j % 6 > low - 3 && i < 5 && c === RED) ? c.light : j > 23 ? c.shade : c.base)
    }
    trim.rect(x, top + 26, 1, 3 + ((x + turn) % 4 === 0 ? 0 : 1), x % 4 === 3 ? FUR.shade : FUR.base)
  }
  for (let x = 16; x < LONG + 16; x += 9) ball(back, x, liftAt(x) + 0.5, 4, 3, FUR)
  const tail = new Pix(pix.w, pix.h)
  const low = liftAt(10)
  ball(tail, 8, low + 4 + (turn % 2) * 2, 6, 5, FUR)
  ball(tail, 5, low - 1 + (turn % 2) * 2, 4, 4, GOLD)

  return pix.put(edge(tail, false), 0, 0).put(edge(cloth, false), 0, 0).put(edge(trim, false), 0, 0).put(edge(back, false), 0, 0)
}

// Those who come for it. Only the legs of the dancers are seen: the rest of them is under the cloth.
const PLAIN: Person = { kind: 'small', skin: '#dba071', mark: 'plain', hair: 'short', hairColor: '#33283a', outfit: 'tracksuit', main: '#b5473f', second: '#f4efe2', legs: '#d9a94e', hat: 'none', hatColor: '#d9a94e', extra: 'none', eyes: 'dot', role: '#d9a94e', isOld: false, spin: 10 }
const DANCERS: readonly Person[] = [PLAIN, { ...PLAIN, kind: 'box', skin: '#a9b2c0' }, { ...PLAIN, kind: 'cat', skin: '#d99a5e' }]
export const DRUMMER: Person = { ...PLAIN, hat: 'nonla', hair: 'bob', hatColor: '#b5473f' }
export function legs(who: 0 | 1 | 2, frame: Beat): Pix {
  const whole = body(DANCERS[who]!, frame, 'wide', 'calm')
  const pix = new Pix(28, 22)
  for (let y = 0; y < pix.h; y += 1) for (let x = 0; x < pix.w; x += 1) pix.set(x, y, whole.get(x + (whole.w - pix.w) / 2, y + whole.h - pix.h))

  return pix
}

// It hangs before the belly of the drummer. The sticks go up and down in turn.
export function drum(beat: Beat): Pix {
  const stick = (x0: number, y0: number, x1: number, y1: number): Draw => pix => { bar(pix, x0, y0, x1, y1, 2, tone('#c99a64')); ball(pix, x1 + 0.5, y1, 2, 2, FUR) }

  return lay(36, 27)(
    pix => {
      for (let j = 0; j < 10; j += 1) { const half = 13 - Math.max(0, j - 5) * 0.8; pix.rect(18 - half, 13 + j, half * 2, 1, RED.base).rect(18 - half, 13 + j, 4, 1, RED.light).rect(18 + half - 7, 13 + j, 7, 1, RED.shade) }
      pix.rect(8, 22, 20, 2, GOLD.base).rect(8, 22, 20, 1, GOLD.light)
    },
    flat(8, 19, ['y...y....y....y...y'], { y: GOLD.light }),
    pix => pix.oval(18, 12, 13.5, 4.5, (dx, dy) => (Math.hypot(dx, dy) > 0.8 ? GOLD.base : dx + dy < -0.3 ? '#fbf1dc' : '#ecdcbc')),
    (_pix, all) => all.oval(18, 12, 4, 1.6, RED.light),
    ...(beat === 0 ? [stick(7, 6, 13, 11), stick(29, 9, 25, 4)] : [stick(7, 9, 11, 4), stick(29, 6, 22, 11)]),
  )()
}

// ---- the penguins

const COAT = tone('#4d5873', 0.8)
const BELLY = tone('#f3ece2', 0.5)
const BEAK = tone('#e59a48', 0.9)
const SCARF = tone('#c4585c', 0.9)
// They look to the right. a, b: from one foot to the other; still: it has just stopped; slide: on its belly.
export function penguin(pose: 'a' | 'b' | 'still' | 'slide'): Pix {
  if (pose === 'slide') return lay(28, 15)(
    art(1, 7, ['bb..', 'bbbb', 'bb..'], letters(BEAK)),
    pix => pix.oval(12, 9.5, 9, 5, (dx, dy) => (dy > 0.25 ? (dx + dy > 0.9 ? BELLY.shade : BELLY.base) : dy < -0.45 && dx < 0.3 ? COAT.light : COAT.base)),
    pix => bar(pix, 13, 8, 5, 5, 3, COAT),
    pix => pix.oval(20.5, 7, 5, 5, (dx, dy) => (dx > -0.05 && dy > -0.35 ? BELLY.base : dx + dy < -0.6 ? COAT.light : COAT.base)),
    art(15, 8, ['bb', 'bb', 'bs', '.s'], letters(SCARF)),
    art(24, 7, ['lb.', 'bbs'], letters(BEAK)),
    flat(21, 5, ['kk', 'kk'], { k: INK }),
  )()
  // The whole bird leans to the foot that it stands on.
  const lean = pose === 'a' ? -1 : pose === 'b' ? 1 : 0
  const foot = (x: number, isUp: boolean): Draw => pix => pix.rect(x, isUp ? 18 : 19, 5, 2, BEAK.base).rect(x, isUp ? 18 : 19, 5, 1, BEAK.light)

  return lay(18, 22)(
    foot(4, pose === 'b'), foot(10, pose === 'a'),
    pix => pix.oval(9, 13.5, 6, 6.5, (dx, dy) => (Math.hypot((dx - 0.25) / 0.72, (dy - 0.15) / 0.85) < 1 ? (dx + dy > 0.85 ? BELLY.shade : BELLY.base) : dx + dy < -0.6 ? COAT.light : dx > 0.6 ? COAT.shade : COAT.base)),
    pix => pix.oval(9 + lean, 6.5, 5.2, 5, (dx, dy) => (Math.hypot((dx - 0.42) / 0.62, (dy - 0.22) / 0.7) < 1 ? BELLY.base : dx + dy < -0.6 ? COAT.light : COAT.base)),
    pix => bar(pix, 4, 11, pose === 'b' ? 2 : 3, pose === 'b' ? 15 : 17, 3, COAT),
    pix => pix.rect(4 + lean, 10, 10, 2, SCARF.base).rect(4 + lean, 10, 5, 1, SCARF.light).rect(5 + lean, 12, 2, 3, SCARF.shade),
    art(13 + lean, 6, ['lb.', 'bbs'], letters(BEAK)),
    flat(10 + lean, 4, ['kk', 'kk'], { k: INK }),
  )()
}
