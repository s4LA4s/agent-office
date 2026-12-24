// The feasts: when they are, and what the shared rooms and some of the people wear then. The pictures of Christmas and Tet are here, the others in feasts.ts.
import { Pix, ball, bar, slab, tone } from '../hooks/people/brush'
import type { Tone } from '../hooks/people/brush'
import { speck } from '../hooks/people/kit'
import { hasBareTop } from '../hooks/people/roll'
import type { Hat, Person } from '../hooks/people/roll'
import { GOLD, RED, STRAW, WALNUT, lay, pot } from './kitparts'
import type { Draw } from './kitparts'
import { FEASTS, MIDDLES, NAILS, swag } from './feasts'
import { LEAF, leafAt } from './room'

export type Season = 'noel' | 'tet' | 'halloween' | 'trungthu' | 'valentine'
export type Beat = 0 | 1
export type Decor = { tree: (beat: Beat) => Pix; gifts: (beat: Beat) => Pix; garland: (beat: Beat) => Pix; door: () => Pix }

const LUNAR = new Intl.DateTimeFormat('en-u-ca-chinese', { month: 'numeric', day: 'numeric' })

export function seasonOf(date: Date): Season | null {
  const [month, day] = [date.getMonth() + 1, date.getDate()]
  if ((month === 12 && day >= 10) || (month === 1 && day <= 2)) return 'noel'
  if ((month === 10 && day >= 25) || (month === 11 && day === 1)) return 'halloween'
  const parts = LUNAR.formatToParts(date)
  const lunar = (type: 'month' | 'day') => parts.find(part => part.type === type)?.value
  // A leap month has a name such as 12bis.
  const at = Number(lunar('day'))
  // The new year of 2027 is 6 February, but Intl says the 7th. So its seventh day is one day too late.
  const isLate = date.toDateString() === 'Sat Feb 13 2027'
  if ((lunar('month') === '12' && at >= 20) || (lunar('month') === '1' && at <= 7 && !isLate)) return 'tet'
  if (lunar('month') === '8' && at >= 8 && at <= 16) return 'trungthu'

  return month === 2 && day >= 10 && day <= 14 ? 'valentine' : null
}

const FIR = tone('#4f7d5b')
const HOLLY = tone('#a9463f')
const CREAM = tone('#efe4cd', 0.7)
const PINK = tone('#dfa0a8', 0.8)
const GLAZE = tone('#4f7f8c')
const SKY = tone('#6f93a8')
// A light that is on, and the same one off.
const BULBS = [['#ffd98a', '#c79a4e'], ['#f7a08c', '#a9564c'], ['#a9dcd6', '#5f8f92']] as const

const BLOSSOM = ['.pp..', 'pplpp', 'plglp', '.plp.', '.p.p.']
const blossom = (pix: Pix, x: number, y: number) => pix.rows(x - 2, y - 2, BLOSSOM, { p: PINK.base, l: PINK.glint, g: RED.base })

// ---- Christmas

// One layer of boughs: each bough is lit at its left side and ends in a tip.
const boughs = (top: number, low: number, half: number, n: number): Draw => pix => {
  for (let y = top; y <= low + 3; y += 1) {
    const at = Math.min(1, (y - top) / (low - top))
    const wide = 1.5 + (half - 1.5) * at ** 0.85
    for (let x = Math.ceil(-wide); x < wide; x += 1) {
      const u = (x + 0.5) / wide
      const f = ((u + 1) / 2) * n
      const part = f - Math.floor(f)
      const end = low - 3 * u * u + 3 * Math.sin(Math.PI * part)
      if (y > end) continue
      const isTip = y > end - 4 && part > 0.2 && part < 0.6
      pix.set(26 + x, y, at < 0.25 && top > 10 ? FIR.deep : at < 0.42 ? FIR.shade : isTip ? (u < 0.4 ? FIR.glint : FIR.light) : part < 0.3 && u < 0.45 ? FIR.light : part > 0.72 || u > 0.72 ? FIR.shade : FIR.base)
    }
  }
}
const star: Draw = pix => pix.rows(21, 1, ['....gg....', '....gg....', '...gbbs...', 'ggggbbbsss', '.gbbbbbss.', '..gbbbs...', '..gbbbss..', '.gbs..bss.', '.bs....ss.'], { g: '#ffe9a8', b: '#e9bd55', s: '#c08f35' })

const bauble = (all: Pix, x: number, y: number, c: Tone) => all.box(x - 1, y - 1, 7, 7, '#2b4439', 2).box(x, y, 5, 5, c.base, 1).rect(x + 1, y + 4, 3, 1, c.shade).rect(x + 4, y + 1, 1, 3, c.shade).rect(x + 1, y + 1, 2, 1, c.glint).set(x + 1, y + 2, c.glint)
// Every second light is on, and the next beat it is the turn of the others.
function bulb(all: Pix, x: number, y: number, i: number, beat: Beat) {
  const isOn = (i + beat) % 2 === 1
  all.rect(x, y, 2, 2, BULBS[i % 3]![isOn ? 0 : 1])
  if (isOn) all.set(x, y, '#fffbe8')
}
const trimmed = (beat: Beat): Draw => (_pix, all) => {
  for (const [x, y, c] of [[20, 20, HOLLY], [29, 27, GOLD], [15, 34, GOLD], [26, 39, HOLLY], [35, 42, SKY], [8, 53, HOLLY], [19, 53, SKY], [30, 55, GOLD], [40, 54, HOLLY]] as const) bauble(all, x, y, c)
  for (const [i, [x, y]] of ([[27, 17], [22, 30], [33, 33], [21, 44], [13, 45], [30, 48], [38, 50], [14, 58], [26, 60], [36, 60]] as const).entries()) bulb(all, x, y, i, beat)
}
const basket: Draw = (pix, all) => {
  pot(26, 65, 22, 15, STRAW, 0.12)(pix, all)
  pix.over(15, 69, 22, 11, (c, x, y) => ((x + (Math.floor(y / 2) % 2) * 2) % 4 === 0 ? STRAW.shade : c))
}

const box = (x: number, y: number, w: number, h: number, c: Tone, band: Tone): Draw => pix => {
  const [lid, middle] = [Math.max(4, Math.round(h * 0.28)), x + Math.floor(w / 2) - 2]
  slab(pix, x + 1, y + lid, w - 2, h - lid, c, 0).rect(x + 1, y + lid, w - 2, 1, c.deep)
  slab(pix, x, y, w, lid, c, 0).rect(x, y, w, 1, c.light)
  pix.rect(middle, y, 4, h, band.base).rect(middle, y, 1, h, band.light).rect(middle + 3, y, 1, h, band.shade).rect(middle, y + lid, 4, 1, band.deep)
}
const bow = (cx: number, y: number, c: Tone): Draw => pix => pix.rows(cx - 5, y, ['.ll....bb..', 'lbbl..bbss.', 'lbsblbbssb.', '.bbbldsbb..', '...bbdss...'], { l: c.light, b: c.base, s: c.shade, d: c.deep })
const tails = (cx: number, y: number, c: Tone): Draw => pix => pix.rows(cx - 4, y, ['..bb.ss..', '..bb.ss..', '.lb...ss.', '.lb...ss.', 'lb.....ss', 'l.......s'], { l: c.light, b: c.base, s: c.shade })

const fir: Draw = pix => {
  for (let x = 0; x < 344; x += 1) {
    const y = Math.round(swag(x, 3, 8))
    pix.rect(x, y - (x % 4 === 2 ? 1 : 0), 1, x % 4 === 2 ? 3 : 2, FIR.light).rect(x, y + 1, 1, 2, x % 4 < 2 ? FIR.base : FIR.shade).rect(x, y + 3, 1, x % 4 === 1 ? 2 : 1, FIR.shade)
  }
}
const lights = (beat: Beat): Draw => (_pix, all) => {
  for (let i = 0; i < 30; i += 1) {
    const x = 5 + Math.floor((i * 344) / 30)
    if (NAILS.some(nail => Math.abs(x - nail) < 7)) continue
    const y = Math.round(swag(x, 3, 8)) + (i % 3 === 1 ? 2 : 1)
    all.box(x - 1, y - 1, 4, 4, '#2b4439', 1)
    bulb(all, x, y, i, beat)
  }
}

const wreath: Draw = pix => {
  for (let y = 0; y < 25; y += 1) for (let x = 0; x < 26; x += 1) {
    const [dx, dy] = [x - 12.5, y - 11.5]
    const [far, turn] = [Math.hypot(dx, dy), (Math.atan2(dy, dx) / Math.PI + 1) * 8 + Math.hypot(dx, dy) * 0.3]
    const part = turn - Math.floor(turn)
    if (far > 9.6 + 1.6 * part || far < 5.4 - 0.8 * part) continue
    pix.set(x, y, far > 7.4 && dx + dy > 5 ? FIR.shade : part < 0.35 ? (dx + dy < 3 ? FIR.glint : FIR.light) : part > 0.7 ? FIR.shade : FIR.base)
  }
}
const berries: Draw = (_pix, all) => {
  for (const [x, y] of [[5, 7], [13, 2], [19, 6], [4, 14], [20, 13]] as const) all.box(x - 1, y - 1, 4, 4, '#2b4439', 1).rect(x, y, 2, 2, HOLLY.base).set(x, y, HOLLY.glint)
}

// ---- Tet

const twigs: Draw = pix => {
  for (const [a, b, c, d, w] of [[26, 63, 24, 53, 4], [24, 54, 27, 42, 3], [27, 43, 25, 30, 2], [25, 51, 11, 38, 2], [27, 47, 41, 36, 2]] as const) bar(pix, a, b, c, d, w, WALNUT)
}
const PETALS = ['#efc3c6', '#e2a5ad', '#d18f9c'] as const
// A mass of blossom with a loose edge.
const cloud = (...parts: readonly (readonly [cx: number, cy: number, rx: number, ry: number])[]): Draw => pix => {
  for (const [cx, cy, rx, ry] of parts) pix.oval(cx, cy, rx, ry, (dx, dy, x, y) => {
    const n = dx * 0.5 + dy + (speck(x >> 1, y >> 1, 5) - 0.5) * 0.5

    return Math.hypot(dx, dy) > 0.82 && speck(x >> 1, y >> 1, 3) > 0.55 ? null : n < -0.45 ? PETALS[0] : n > 0.4 ? PETALS[2] : PETALS[1]
  })
}
const inBloom: Draw = (_pix, all) => {
  for (const [x, y] of [[25, 5], [32, 10], [18, 9], [11, 15], [24, 14], [8, 24], [16, 21], [38, 15], [43, 21], [33, 20], [27, 25], [5, 32], [13, 30], [20, 31], [46, 29], [39, 28], [33, 32], [43, 35], [10, 37], [26, 36]] as const) blossom(all, x, y)
  for (const [x, y] of [[28, 8], [14, 11], [37, 10], [20, 17], [29, 18], [5, 19], [11, 26], [22, 26], [39, 23], [47, 24], [33, 27], [16, 35], [30, 38]] as const) all.rect(x, y, 2, 2, RED.light).set(x, y, PETALS[0])
  for (const [x, y, a] of [[35, 6, -0.8], [15, 15, -2.3], [44, 15, -0.7], [4, 27, -2.6], [36, 37, 0.6], [48, 33, 0.4], [21, 22, -1.2]] as const) leafAt(all, x, y, 2, 1.2, a, LEAF)
}
// Lucky money: a red envelope with a gold seal, on a thread.
const envelope = (x: number, y: number): Draw => (pix, all) => {
  const c = tone('#b5483f')
  all.rect(x + 3, y - 5, 1, 5, GOLD.shade)
  slab(pix, x, y, 7, 10, c, 0).rect(x + 1, y + 1, 5, 1, c.deep).rect(x + 2, y + 2, 3, 1, c.deep).rect(x + 2, y + 5, 3, 3, GOLD.light).set(x + 3, y + 6, c.base)
}
const jar: Draw = pix => {
  for (const [j, half] of [12, 12, 10, 11, 12, 13, 13, 13, 13, 13, 12, 12, 11, 10, 9, 9, 9].entries()) pix.rect(26 - half, 63 + j, half * 2, 1, GLAZE.base).rect(26 - half, 63 + j, 3, 1, GLAZE.light).rect(26 + half - 5, 63 + j, 5, 1, GLAZE.shade)
  pix.rect(14, 63, 24, 1, GLAZE.glint).rect(16, 65, 20, 1, GLAZE.deep).rect(17, 68, 1, 6, GLAZE.glint).rect(18, 67, 1, 2, '#e4f1ee').rect(17, 78, 18, 2, GLAZE.deep)
  for (let x = 20; x < 36; x += 5) pix.rows(x, 70, ['.a.', 'aaa', '.a.'], { a: '#cfdccf' })
}

// Banh chung lies flat, so its top and its front side are both in sight.
const cake = (x: number, y: number, hasSeal = false): Draw => pix => {
  const c = tone('#6b8c55')
  pix.rect(x, y, 19, 11, c.base).rect(x, y, 19, 1, c.light).rect(x, y, 1, 11, c.light).rect(x, y + 11, 19, 6, c.shade).rect(x, y + 11, 19, 1, c.deep).rect(x, y + 16, 19, 1, c.deep).rect(x + 16, y + 12, 3, 5, c.deep)
  for (const [i, j] of [[1, 9], [7, 9], [14, 5], [14, 9], [1, 5]] as const) pix.line(x + i, y + j, x + i + 2, y + j - 2, c.light)
  for (const i of [5, 12]) pix.rect(x + i, y, 2, 11, '#e9dfb8').rect(x + i, y + 11, 2, 6, '#bdb489')
  for (const j of [3, 7]) pix.rect(x, y + j, 19, 1, '#e9dfb8')
  if (hasSeal) pix.rect(x + 6, y + 2, 7, 7, RED.base).rect(x + 6, y + 2, 7, 1, RED.light).rect(x + 8, y + 4, 3, 3, GOLD.light).set(x + 9, y + 5, RED.base)
}
const melon: Draw = pix => {
  const c = tone('#6c9a5c')
  pix.oval(49.5, 16.5, 9.5, 8.5, (dx, dy) => {
    const at = (((dx / Math.sqrt(1.02 - dy * dy)) * 2.4 + 9.5) % 1) + 0.1 * Math.sin(dy * 11)

    return at < 0.36 ? (dx + dy > 0.3 ? '#345142' : '#3f6349') : dx + dy > 0.7 ? c.shade : dx + dy < -0.55 ? c.glint : c.light
  })
  pix.rect(49, 6, 1, 3, WALNUT.base).set(50, 5, WALNUT.base)
}
const slice: Draw = pix => pix.rows(43, 18, ['..r.........', '.rrr........', '.rkrrr......', 'rrrrrkrr....', 'rrkrrrrrrr..', 'rrrrrkrrrkrc', 'ccccccccccc.', '.ggggggggg..'], { r: '#cf6e62', k: '#4a2f36', c: '#ece2c0', g: '#4f7a54' })
const fruit = (cx: number, cy: number, r: number, color: string): Draw => pix => ball(pix, cx, cy, r, r, tone(color))
const bananas: Draw = pix => pix.rows(19, 8, ['kk...........', '.kll.........', '.lbbll.......', '.lbsbbll.....', '.lbbssbbll...', '..lbbbssbbbk.', '..slbbbbsssk.', '...sllbbbbk..', '.....sssskk..', '.............'], { k: '#6b5138', l: '#eed38a', b: '#d9b758', s: '#b38c42' })
const tray: Draw = pix => pix.rect(19, 18, 21, 3, RED.base).rect(19, 18, 21, 1, GOLD.light).rect(19, 20, 21, 1, RED.shade).rect(25, 21, 9, 2, RED.shade).rect(23, 23, 13, 3, RED.base).rect(23, 23, 13, 1, GOLD.base)

const thread: Draw = (_pix, all) => { for (let x = 0; x < 344; x += 1) all.rect(x, Math.round(swag(x, 1, 6)), 1, 1, RED.shade).set(x, Math.round(swag(x, 1, 6)) + 1, x % 4 ? RED.base : GOLD.light) }
const lantern = (cx: number): Draw => (pix, all) => {
  const c = tone('#b5524a')
  ball(pix, cx + 0.5, 10, 7.5, 5.5, c)
  for (const x of [-4, 0, 4]) pix.over(cx + x, 5, 1, 10, () => c.shade)
  pix.rect(cx - 3, 3, 7, 2, GOLD.base).rect(cx - 3, 3, 7, 1, GOLD.light).rect(cx - 3, 15, 7, 2, GOLD.base).rect(cx - 3, 15, 7, 1, GOLD.light)
  for (const x of [-2, 0, 2]) all.rect(cx + x, 17, 1, x ? 6 : 8, x > 0 ? GOLD.shade : GOLD.base)
}
const tassel = (x: number): Draw => (_pix, all) => {
  const y = Math.round(swag(x, 1, 6))
  all.rect(x, y, 1, 3, GOLD.shade).rect(x - 1, y + 2, 3, 3, RED.base).set(x - 1, y + 2, RED.light).rect(x - 1, y + 4, 3, 1, RED.deep)
  for (const [i, color] of [GOLD.light, GOLD.base, GOLD.shade].entries()) all.rect(x - 1 + i, y + 5, 1, i === 1 ? 4 : 3, color)
}
const spray = (cx: number): Draw => pix => {
  for (const [x, a] of [[-5, 2.5], [5, 0.6]] as const) leafAt(pix, cx + x, 9, 2, 1.2, a, LEAF)
  for (const x of [-9, 0, 9]) blossom(pix, cx + x, Math.round(swag(cx + x, 1, 6)) + 1)
}

const lucky: Draw = pix => {
  for (let j = -11; j <= 11; j += 1) for (let i = Math.abs(j) - 11; i <= 11 - Math.abs(j); i += 1) {
    const far = Math.abs(i) + Math.abs(j)
    pix.set(13 + i, 13 + j, far === 11 ? (i + j < 0 ? GOLD.glint : GOLD.base) : far === 10 ? GOLD.shade : far === 8 ? GOLD.base : i + j > 5 ? RED.shade : RED.base)
  }
  pix.rows(9, 9, ['...ggg...', '..ggggg..', '.g.ggg.g.', 'gggg.gggg', 'ggg.r.ggg', 'gggg.gggg', '.g.ggg.g.', '..ggggg..', '...ggg...'], { g: GOLD.light, r: GOLD.glint })
}

const tree = lay(52, 80)
const gifts = lay(60, 26)
const garland = lay(344, 26)
const door = lay(26, 26)

export const DECOR: Record<Season, Decor> = {
  noel: {
    tree: beat => tree(basket, pix => slab(pix, 23, 58, 6, 8, WALNUT, 0), boughs(42, 61, 24, 9), boughs(29, 49, 19, 7), boughs(17, 36, 14, 5), boughs(7, 23, 9, 4), star, trimmed(beat))(),
    gifts: gifts(box(3, 7, 22, 19, HOLLY, GOLD), bow(14, 2, GOLD), box(37, 11, 19, 15, SKY, CREAM), bow(46, 6, CREAM), box(22, 15, 18, 11, CREAM, HOLLY), bow(31, 10, HOLLY)),
    garland: beat => garland(fir, lights(beat), ...NAILS.flatMap(x => [tails(x, 6, HOLLY), bow(x, 2, HOLLY)]))(),
    door: door(wreath, berries, tails(12, 19, HOLLY), bow(12, 16, HOLLY)),
  },
  tet: {
    tree: beat => tree(jar, twigs, cloud([38, 17, 10, 8], [13, 17, 9, 8], [25, 11, 12, 9], [9, 29, 8, 9], [43, 30, 8, 8], [26, 27, 14, 10]), inBloom, envelope(6, 45), envelope(36 + beat, 44), envelope(16, 48))(),
    gifts: gifts(cake(1, 9), cake(2, 2, true), melon, slice, fruit(32, 10, 5, '#a9b663'), fruit(26, 7, 4, '#c0706c'), fruit(35, 15.5, 3.5, '#d98f4a'), bananas, tray),
    garland: () => garland(thread, ...NAILS.map(lantern), ...MIDDLES.map(spray), ...MIDDLES.flatMap(x => [tassel(x + 22), tassel(x + 65)]))(),
    door: door(lucky),
  },
  ...FEASTS,
}

const HAT: Record<Season, Hat> = { noel: 'santa', tet: 'khanxep', halloween: 'witch', trungthu: 'bunny', valentine: 'hearts' }
const COLORS: Record<Season, readonly string[]> = { noel: ['#b8443d'], tet: ['#3f5688', '#a3443f'], halloween: ['#4b4468', '#8a5a34'], trungthu: ['#efe6da', '#d9b3a6'], valentine: ['#c4586a'] }
const dressed: Record<Season, WeakMap<Person, Person>> = { noel: new WeakMap(), tet: new WeakMap(), halloween: new WeakMap(), trungthu: new WeakMap(), valentine: new WeakMap() }

// Three in seven of those who have a place for a hat, which is one in three of all.
export function festive(person: Person, season: Season | null): Person {
  if (season === null || person.isOld || hasBareTop(person.kind) || person.spin % 7 > 2) return person
  const old = dressed[season].get(person)
  if (old !== undefined) return old
  const colors = COLORS[season]
  const one: Person = { ...person, hat: HAT[season], hatColor: colors[person.spin % colors.length]! }
  dressed[season].set(person, one)

  return one
}
