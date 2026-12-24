// Three small rooms side by side, open to the front: the director, the shop and the library.
import { Pix, ball, bar, hex, hsl, slab, tone } from '../hooks/people/brush'
import type { Tone } from '../hooks/people/brush'
import { speck } from '../hooks/people/kit'
import type { Person } from '../hooks/people/roll'
import { GOLD, RED, WALNUT, lay } from './kitparts'
import type { Draw } from './kitparts'
import { BRASS, LEAF, METAL, PAPER, SPINES, WOOD, between, leafAt } from './room'

type Beat = 0 | 1
export const SUITE = { w: 320, h: 164 } as const

const NIGHT = '#2a2440'
const PLUM = tone('#544c69', 0.85)
const CREAM = tone('#efe4cd', 0.7)
const ROSE = tone('#c08088', 0.9)
const TEAL = tone('#6f9a9c', 0.9)
const MOSS = tone('#5f8068', 0.8)
const WINE = tone('#93595a', 0.8)
const OAK = tone('#97623f', 0.9)
const TAN = tone('#c79a68', 0.8)
const SWEETS = ['#c4695c', '#dcb35c', '#6f9db0', '#86a873', '#a981a3', '#e6d9bd'].map(color => tone(color, 0.8))
// A wall of books is calm only with quiet colours.
const BOOKS = SPINES.map(color => { const [h, s, l] = hsl(color); return tone(hex([h, s * 0.6, l * 0.66 + 0.15]), 0.7) })

const item = (w: number, h: number, ...shapes: Draw[]) => lay(w, h)(...shapes)()
const stand = (room: Pix, pix: Pix, x: number, floor: number) => room.put(pix, x, floor - pix.h + 1)
const darker = (color: string, by: number) => { const [h, s, l] = hsl(color); return hex([h, s, l - by]) }
const dims = new Map<string, string>()
const dim = (color: string) => {
  const known = dims.get(color) ?? darker(color, 0.075)
  dims.set(color, known)

  return known
}
const shadow = (room: Pix, x: number, y: number, w: number, h: number) => room.over(x, y, w, h, dim)
const board = (pix: Pix, x: number, y: number, w: number, h: number, c: Tone) => pix.rect(x, y, w, h, c.base).rect(x, y, w, 1, c.glint).rect(x, y + h - 1, w, 1, c.shade)
// A panel that lies deeper than the wood round it.
const panel = (pix: Pix, x: number, y: number, w: number, h: number, c: Tone) => pix.rect(x, y, w, h, c.shade).rect(x, y, w, 1, c.deep).rect(x, y, 1, h, c.deep).rect(x + 1, y + h - 1, w - 1, 1, c.light).rect(x + w - 1, y + 1, 1, h - 1, c.light)

// ---- walls and floors: a room is 100 x 164, its wall 64 high

const ROOM = 100
const HIGH = 64

function parquet(room: Pix) {
  const oak = '#bf9972'
  const boards = [oak, darker(oak, -0.018), darker(oak, 0.018)]
  room.rect(0, HIGH, ROOM, 100, darker(oak, 0.05))
  for (let j = 0; j < 9; j += 1) for (let i = 0; i < 9; i += 1) for (let k = 0; k < 3; k += 1) {
    const [x, y, tint] = [i * 12 - 4, HIGH + j * 12, boards[Math.floor(speck(i * 3 + k, j, 4) * 3)]!]
    if ((i + j) % 2) room.rect(x + k * 4, y, 3, 12, tint); else room.rect(x, y + k * 4, 12, 3, tint)
  }
}

function tiles(room: Pix) {
  const pair = ['#e6d7bd', '#d9bca6'].map(base => ({ base, light: darker(base, -0.03), shade: darker(base, 0.045) }))
  for (let j = 0; j < 10; j += 1) for (let i = 0; i < 10; i += 1) {
    const [x, y, c] = [i * 10, HIGH + j * 10, pair[(i + j) % 2]!]
    room.rect(x, y, 10, 10, c.shade).rect(x, y, 9, 9, c.light).rect(x + 1, y + 1, 8, 8, c.base)
  }
}

function planks(room: Pix) {
  const pine = '#c9a87f'
  const boards = [pine, darker(pine, -0.02), darker(pine, 0.02)]
  room.rect(0, HIGH, ROOM, 100, darker(pine, 0.06))
  for (let row = 0; row < 13; row += 1) for (let i = 0; i < 9; i += 1) room.rect(i * 46 - row * 23 + 1, HIGH + row * 8, 45, 7, boards[Math.floor(speck(i, row, 7) * 3)]!)
}

function plate(room: Pix, x: number, y: number, w: number, h: number, line: string) {
  room.rect(x, y, w, h, '#120d22').rect(x + 1, y + 1, w - 2, h - 2, line).rect(x + 2, y + 2, w - 4, h - 4, '#1d1733')
}
// The shadows of the back wall, of the left wall and of the desk that the program puts here.
const settle = (room: Pix) => { shadow(room, 0, HIGH, ROOM, 2); shadow(room, 0, 0, 2, 164); shadow(room, 10, 147, 82, 4) }

// ---- the room of the director

const cabinet: Draw = pix => {
  pix.rect(2, 5, 23, 45, OAK.base).rect(2, 5, 1, 45, OAK.light).rect(22, 5, 3, 45, OAK.shade)
  pix.rect(5, 6, 17, 27, '#4a3a44').rect(5, 6, 17, 1, OAK.deep).rect(5, 19, 17, 2, OAK.light).rect(5, 20, 17, 1, OAK.shade)
  board(pix, 1, 1, 25, 4, OAK)
  board(pix, 1, 32, 25, 3, OAK)
  for (const x of [4, 14]) { panel(pix, x, 37, 9, 11, OAK); pix.rect(x === 4 ? 10 : 15, 41, 2, 2, BRASS.light) }
  pix.rect(2, 50, 5, 2, OAK.deep).rect(20, 50, 5, 2, OAK.deep)
}
const CUP = ['ggggggg.', 'aabbbsa.', 'aabbbsa.', '.abbbs..', '..abs...', '...b....', '...s....', '..abs...', '.kkkkk..', '.kkkkk..']
const cups: Draw = (_pix, all) => {
  all.rows(10, 9, CUP, { g: GOLD.glint, a: GOLD.light, b: GOLD.base, s: GOLD.shade, k: WALNUT.light })
  all.rows(6, 24, ['.aa.', 'abbs', 'abbs', '.bs.', '..s.', '.as.', '.kk.', '.kk.'], { a: METAL.glint, b: METAL.light, s: METAL.shade, k: WALNUT.light })
  for (const [i, x] of [12, 14, 17, 19].entries()) { const c = BOOKS[[0, 3, 1, 9][i]!]!; all.rect(x, 23 + (i % 2), 2, 9 - (i % 2), c.base).rect(x, 23 + (i % 2), 1, 9 - (i % 2), c.light) }
  all.line(6, 17, 11, 12, '#6a5a66').line(6, 14, 9, 11, '#6a5a66')
}
const award: Draw = pix => {
  slab(pix, 1, 1, 22, 15, GOLD, 0).rect(3, 3, 18, 11, PAPER.base).rect(3, 3, 18, 1, PAPER.shade)
  pix.rect(7, 5, 10, 1, WINE.base).rect(6, 8, 8, 1, PAPER.deep).rect(6, 10, 7, 1, PAPER.deep).rect(6, 12, 5, 1, PAPER.deep).rect(16, 9, 3, 3, RED.base).set(16, 12, RED.shade).set(18, 12, RED.shade)
}
const LANDS = ['....aaa.....', '...aaaaa..a.', '..aaaaa...aa', '...aaa...aaa', '....a.....aa', '....aa....a.', '.....aaa....', '.....aaa....', '......a.....']
const globe: Draw = pix => {
  bar(pix, 11, 22, 11, 32, 3, OAK)
  pix.rect(6, 33, 11, 2, OAK.base).rect(6, 33, 11, 1, OAK.glint).rect(4, 35, 15, 2, OAK.shade)
  pix.oval(11.5, 11.5, 11, 11, (dx, dy) => (Math.hypot(dx, dy) > 0.86 && dx - dy < 0.9 ? (dx < -0.2 ? GOLD.light : GOLD.base) : null))
  ball(pix, 11.5, 11.5, 8.4, 8.4, tone('#7fa6ac', 0.7), { steps: 4 })
  pix.over(5, 6, 13, 12, (c, x, y) => (LANDS[y - 7]?.[x - 5] === 'a' ? (x + y > 24 ? '#8a9a68' : '#a8b27c') : c))
}
const fern: Draw = pix => {
  for (const [x, y, a] of [[8, 7, -1.57], [4, 11, -2.5], [13, 11, -0.6]] as const) leafAt(pix, x, y, 6, 2.6, a, tone(LEAF.shade), true)
  for (const [x, y, a] of [[5, 7, -2], [12, 6, -1.1], [3, 15, 2.9], [14, 15, 0.2], [8, 12, -1.5]] as const) leafAt(pix, x, y, 5, 2.4, a, LEAF)
}
const fernPot: Draw = pix => pix.rect(4, 18, 10, 9, CREAM.base).rect(4, 18, 2, 9, CREAM.light).rect(11, 18, 3, 9, CREAM.shade).rect(3, 16, 12, 3, CREAM.light).rect(3, 16, 12, 1, CREAM.glint).rect(4, 22, 10, 1, GOLD.base)

function carpet(room: Pix) {
  const [x, y, w, h] = [4, 100, 92, 56]
  const inside = (by: number, color: string, wide = 1) => room.rect(x + by, y + by, w - 2 * by, wide, color).rect(x + by, y + h - by - wide, w - 2 * by, wide, color).rect(x + by, y + by, wide, h - 2 * by, color).rect(x + w - by - wide, y + by, wide, h - 2 * by, color)
  room.rect(x, y, w, h, WINE.base)
  const thread = between(WINE.base, WINE.shade)
  for (let j = 0; j < h; j += 2) for (let i = j % 4; i < w; i += 4) room.set(x + i, y + j, thread)
  inside(0, WINE.shade); inside(3, GOLD.base); inside(5, WINE.light)
  for (const [i, s] of [[9, 1], [82, -1]] as const) for (const [j, t] of [[9, 1], [46, -1]] as const) for (let k = 0; k < 6; k += 1) room.set(x + i + k * s, y + j, GOLD.shade).set(x + i, y + j + k * t, GOLD.shade)
  for (let j = 0; j < h; j += 3) room.rect(x - 2, y + j, 2, 1, GOLD.glint).rect(x + w, y + j, 2, 1, GOLD.glint)
}

const LAMP = { w: 26, h: 18 }
export function beacon(step: 0 | 1 | 2): Pix {
  const c = tone(step ? '#f0563c' : '#8a4440', 0.9)
  const pix = lay(LAMP.w, LAMP.h)(
    pix => pix.rect(8, 14, 10, 3, PLUM.base).rect(8, 14, 10, 1, PLUM.glint).rect(8, 16, 10, 1, PLUM.shade),
    pix => { for (const [j, half] of [2, 3, 4, 4, 4, 4, 4].entries()) pix.rect(13 - half, 7 + j, half * 2, 1, c.base).rect(13 - half, 7 + j, 2, 1, c.light).rect(13 + half - 2, 7 + j, 2, 1, c.shade) },
  )()
  if (step === 0) return pix.rect(10, 9, 1, 3, c.glint)
  const isLeft = step === 1
  pix.rect(isLeft ? 9 : 13, 8, 4, 6, '#ffc58a').rect(isLeft ? 9 : 14, 9, 3, 4, '#fff6dc')
  const ray = (x0: number, y0: number, x1: number, y1: number) => { for (const i of [0, 1]) pix.line(isLeft ? x0 : 25 - x0, y0 + i, isLeft ? x1 : 25 - x1, y1 + i, i ? '#ff8a5c' : '#ffd2a0') }
  ray(1, 11, 5, 11); ray(3, 5, 6, 7); ray(2, 16, 5, 15)

  return pix
}

function study(): Pix {
  const room = new Pix(ROOM, 164)
  const paper = tone('#7b9883', 0.5)
  const figure = between(paper.base, paper.shade)
  room.rect(0, 0, ROOM, HIGH, paper.base)
  for (let j = 0; j < 6; j += 1) for (let i = -1; i < 9; i += 1) room.rows(i * 12 + (j % 2) * 6 + 1, 2 + j * 7, ['..a..', '.aaa.', 'a.a.a', '..a..', '.a.a.'], { a: figure })
  const wood = tone(OAK.base, 0.5)
  room.rect(0, 47, ROOM, 17, wood.base).rect(0, 46, ROOM, 1, wood.deep).rect(0, 47, ROOM, 1, OAK.glint).rect(0, 48, ROOM, 1, OAK.light).rect(0, 49, ROOM, 1, wood.deep)
  for (let x = 2; x < ROOM; x += 14) panel(room, x, 51, 12, 8, wood)
  board(room, 0, 61, ROOM, 3, tone(OAK.shade, 0.7))
  parquet(room)
  carpet(room)
  settle(room)
  plate(room, 8, 7, 84, 20, '#ffb35c')
  shadow(room, 2, 91, 26, 3)
  stand(room, item(28, 53, cabinet, cups), 0, 91)
  shadow(room, 3, 111, 16, 3)
  stand(room, item(18, 28, fern, fernPot), 1, 111)
  room.put(beacon(0), BEACON.x - 5, BEACON.y)
  shadow(room, 76, 45, 23, 1)
  room.put(item(24, 17, award), 74, 28)
  shadow(room, 77, 101, 20, 3)

  return stand(room, item(23, 38, globe), 75, 101)
}

// ---- the shop

const awning = (room: Pix) => {
  for (let x = 0; x < ROOM; x += 1) {
    const [i, c] = [x % 10, Math.floor(x / 10) % 2 ? CREAM : ROSE]
    const end = 32 - [3, 1, 1, 0, 0, 0, 0, 1, 1, 3][i]!
    for (let y = 0; y < end; y += 1) room.set(x, y, y > 25 ? (i > 7 ? c.deep : c.shade) : y === 25 ? c.deep : i < 2 ? c.light : i > 7 ? c.shade : c.base)
    shadow(room, x, end, 1, 2)
  }
}
const LAVA: Draw = pix => pix.rows(1, 1, ['.mm.', 'mMMm', 'pppp', 'poop', 'pOop', 'pppp', 'qooq', 'oOoo', 'mMmm', '.mm.', 'mMmm', 'mMmm'], { m: METAL.shade, M: METAL.light, p: '#7d639a', q: '#a5789a', o: '#eaa06e', O: '#f8d09a' })
const GUM: Draw = pix => pix.rows(1, 1, ['..rrr..', '.wwwww.', 'wrwbwyw', 'wygrwbw', 'wbwyrgw', '.grbyw.', '.RRRRR.', '.rrmrs.', '.rrrrs.', 'RRRRRRS'], { r: RED.base, R: RED.light, s: RED.shade, S: RED.shade, w: '#dbe6e2', b: SWEETS[2]!.base, y: SWEETS[1]!.base, g: SWEETS[3]!.base, m: METAL.light })
const BOWL: Draw = pix => pix.rows(1, 1, ['.wwwwwww.', 'wbbbbbbbb', 'wbbooobBb', 'boOobobBb', 'bbbooobBb', 'bbbbbbbBb', '.sssssss.'], { w: '#e6f1ee', b: '#93bfc8', B: '#7fabb8', o: '#dd8f52', O: NIGHT, s: '#dcc79c' })
const BOT: Draw = pix => pix.rows(1, 1, ['...r....', '.gggggs.', '.gkkkks.', '.gkckcs.', '.gkkkks.', '..ssss..', 'ggggggss', 'g.grgs.s', '..gggs..', '..g..s..', '.gg..ss.'], { r: RED.light, g: GOLD.light, s: GOLD.base, k: NIGHT, c: '#86dfe6' })
const TEDDY: Draw = pix => pix.rows(1, 1, ['ll...bb.', 'lbbbbbb.', '.bkbbkb.', '.bbwwbs.', '.bbkwbs.', '..rrrr..', 'lbbwwbbs', '.bbwwbs.', '.bbbbbs.', 'll....ss'], { l: '#c9a27c', b: '#b08562', s: '#926a4d', k: NIGHT, w: '#ecdcc0', r: RED.base })
const DUCK: Draw = pix => pix.rows(1, 1, ['..yyy...', '.yykyy..', 'ooyyyy..', '..yyy..y', '.Yyyyyyy', 'YyyyYYys', '.yyyyys.', '..ssss..'], { y: '#e3bd62', Y: '#f0d58c', s: '#c4994a', k: NIGHT, o: '#d98a4f' })
const ROCKET: Draw = pix => pix.rows(1, 1, ['...r...', '..rrr..', '..www..', '.wwwws.', '.wbbws.', '.wbbws.', '.wwwws.', '.wwwws.', 'rwwwwsr', 'rrwwsrr', 'r.ooo.r'], { r: RED.base, w: PAPER.base, s: PAPER.deep, b: SWEETS[2]!.base, o: '#e3a552' })
const parcel = (w: number, h: number, c: Tone, r: Tone): Draw => pix => {
  const mid = Math.floor(w / 2)
  slab(pix, 1, 4, w - 2, h - 5, c, 0).rect(1, 6, w - 2, 1, c.shade).rect(mid - 1, 4, 3, h - 5, r.base).rect(mid - 1, 4, 1, h - 5, r.light).rows(mid - 3, 1, ['aa...bb', 'aaasbbb', 'aa.s.bb'], { a: r.light, b: r.base, s: r.shade })
}
const CACTUS: Draw = pix => pix.rows(1, 1, ['..rr..', '..gG..', 'g.gGG.', 'gggG.G', '..gGGG', '..gG..', 'cccccc', '.cccs.', '.cccs.'], { r: ROSE.light, g: '#7fa678', G: '#648a64', c: '#c98a6a', s: '#a56a50' })
const SWEETJAR: Draw = pix => pix.rows(1, 1, ['.rrrrr.', '.RRRRR.', 'wwwwwww', 'wbwywrw', 'wrgbyww', 'wybrgbw', 'wgrybrw', '.wwwww.'], { r: ROSE.light, R: ROSE.shade, w: '#dbe6e2', b: SWEETS[2]!.base, y: SWEETS[1]!.base, g: SWEETS[3]!.base })
const goods = (room: Pix, y: number, list: readonly (readonly [x: number, w: number, h: number, draw: Draw])[]) => { for (const [x, w, h, draw] of list) stand(room, item(w, h, draw), x, y) }

const ballBasket: Draw = (pix, all) => {
  for (const [i, [x, y]] of ([[7, 9], [15, 7], [22, 10], [11, 12], [19, 13]] as const).entries()) ball(all.oval(x, y, 5.6, 5.4, SWEETS[i]!.deep), x, y, 4.6, 4.4, SWEETS[i]!)
  for (let j = 0; j < 14; j += 1) { const half = 13 - Math.floor(j / 5); for (let x = -half; x < half; x += 1) pix.set(14 + x, 14 + j, j < 3 ? TAN.light : (Math.floor((x + 40) / 3) + Math.floor(j / 2)) % 2 ? TAN.base : TAN.shade) }
  pix.rect(1, 14, 26, 1, TAN.glint).rect(1, 16, 26, 1, TAN.deep)
}

function shop(): Pix {
  const room = new Pix(ROOM, 164)
  const paper = tone('#b3c8bf', 0.4)
  for (let x = 0; x < ROOM; x += 1) room.rect(x, 0, 1, HIGH, x % 10 < 5 ? paper.base : between(paper.base, paper.light))
  tiles(room)
  settle(room)
  awning(room)
  plate(room, 8, 7, 84, 20, '#ff7ab8')
  for (const x of [0, 79]) { shadow(room, x, 48, 21, 2); board(room, x, 46, 21, 3, TAN) }
  plate(room, 22, 32, 56, 14, '#b85a8c')
  goods(room, 45, [[1, 10, 12, BOT], [12, 8, 11, CACTUS], [79, 10, 10, DUCK], [88, 11, 11, parcel(11, 11, SWEETS[4]!, SWEETS[1]!)]])
  goods(room, 62, [[3, 9, 12, GUM], [16, 11, 9, BOWL], [31, 6, 14, LAVA], [41, 10, 12, TEDDY], [55, 9, 10, SWEETJAR], [67, 13, 12, parcel(13, 12, TEAL, ROSE)], [84, 9, 13, ROCKET]])
  shadow(room, 0, 78, ROOM, 3)
  room.rect(0, 66, ROOM, 12, CREAM.base).rect(0, 76, ROOM, 2, CREAM.deep)
  for (let x = 1; x < ROOM; x += 20) { panel(room, x, 67, 18, 9, tone(CREAM.base, 0.45)); room.rect(x + 8, 70, 2, 2, BRASS.base) }
  board(room, 0, 62, ROOM, 4, TAN)
  shadow(room, 2, 103, 28, 3)
  stand(room, item(27, 19, parcel(27, 19, SWEETS[2]!, SWEETS[1]!)), 1, 103)
  stand(room, item(17, 14, parcel(17, 14, CREAM, RED)), 6, 89)
  shadow(room, 72, 101, 27, 3)
  stand(room, item(28, 29, ballBasket), 71, 101)
  shadow(room, 85, 157, 11, 2)

  return stand(room, item(11, 11, pix => ball(pix, 5.5, 5.5, 4.4, 4.4, ROSE, { steps: 4 }).rect(2, 6, 7, 1, CREAM.base)), 85, 158)
}

// ---- the library

function rowOfBooks(room: Pix, base: number, tall: number, seed: number) {
  room.rect(0, base - tall - 2, ROOM, tall + 2, '#584350').rect(0, base - tall - 2, ROOM, 2, '#483442')
  for (let x = 1, n = seed; x < ROOM - 3; n += 1) {
    const [w, h, c] = [3 + Math.floor(speck(n, 1) * 3), tall - Math.floor(speck(n, 2) * 4), BOOKS[Math.floor(speck(n, 3) * 10)]!]
    if (speck(n, 5) > 0.9) { for (let k = 0; k < 3; k += 1) { const flat = BOOKS[(n + k * 3) % 10]!; room.rect(x, base - 3 * k - 3, 9 - k, 3, flat.base).rect(x, base - 3 * k - 3, 9 - k, 1, flat.light) } x += 10; continue }
    room.rect(x, base - h, w, h, c.base).rect(x, base - h, 1, h, c.light).rect(x + w - 1, base - h, 1, h, c.shade)
    if (speck(n, 4) > 0.4) room.rect(x, base - h + 2, w, 1, c.glint)
    if (speck(n, 6) > 0.6) room.rect(x, base - 3 - (n % 3), w, 1, c.shade)
    x += w
  }
}
const ladder: Draw = pix => {
  for (let y = 5; y < 62; y += 7) pix.rect(3 + Math.floor((62 - y) / 12), y, 13, 2, TAN.base).rect(3 + Math.floor((62 - y) / 12), y + 1, 13, 1, TAN.shade)
  bar(pix, 7, 1, 2, 66, 3, TAN)
  bar(pix, 20, 1, 15, 66, 3, TAN)
}
const flats = (list: readonly (readonly [x: number, w: number, n: number])[]): Draw => pix => {
  const base = pix.h - 1
  for (const [k, [x, w, n]] of list.entries()) { const [y, c] = [base - 4 * (k + 1), BOOKS[n]!]; pix.rect(x, y, w, 4, c.base).rect(x, y, w, 1, c.light).rect(x, y + 3, w, 1, c.shade).rect(x + w - 3, y + 1, 3, 2, PAPER.shade).rect(x + 3, y + 1, 1, 2, c.glint) }
}
const lampShade: Draw = pix => {
  const cloth = tone('#eec873', 0.8)
  for (let j = 0; j < 13; j += 1) { const half = 5 + Math.round(j * 0.36); pix.rect(11 - half, 1 + j, half * 2, 1, cloth.base).rect(11 - half, 1 + j, 3, 1, cloth.glint).rect(11 + half - 3, 1 + j, 3, 1, cloth.shade) }
  pix.rect(1, 14, 20, 1, cloth.shade)
}
const lampPole: Draw = pix => { bar(pix, 11, 14, 11, 56, 2, BRASS); pix.rect(6, 56, 11, 2, BRASS.base).rect(6, 56, 11, 1, BRASS.glint).rect(5, 58, 13, 1, BRASS.shade) }

function roundRug(room: Pix) {
  const c = tone('#7f9b98', 0.7)
  const thread = between(c.base, c.shade)
  room.oval(50, 122, 48, 35, (dx, dy, x, y) => { const d = Math.hypot(dx, dy); return d > 0.96 ? c.shade : d > 0.9 ? CREAM.base : d > 0.84 ? c.shade : d > 0.6 && d < 0.65 ? c.light : (x + y * 2) % 4 === 0 ? thread : c.base })
}

function library(): Pix {
  const room = new Pix(ROOM, 164)
  planks(room)
  roundRug(room)
  settle(room)
  shadow(room, 0, 84, ROOM, 3)
  room.rect(0, 0, ROOM, 29, WALNUT.base)
  for (const x of [1, 93]) panel(room, x, 8, 6, 18, tone(WALNUT.base, 0.6))
  board(room, 0, 4, ROOM, 2, WALNUT)
  rowOfBooks(room, 45, 13, 3); rowOfBooks(room, 61, 12, 40); rowOfBooks(room, 77, 12, 77)
  for (const y of [28, 45, 61, 77]) board(room, 0, y, ROOM, 3, tone('#8c614a', 0.8))
  room.rect(0, 80, ROOM, 4, WALNUT.shade).rect(0, 83, ROOM, 1, WALNUT.deep)
  plate(room, 8, 7, 84, 20, '#7fe08a')
  plate(room, 22, 32, 56, 14, '#5a9e6c')
  shadow(room, 80, 97, 18, 2)
  stand(room, item(24, 68, ladder), 76, 96)
  shadow(room, 3, 108, 18, 3)
  stand(room, item(22, 60, lampPole, lampShade), 0, 107)
  shadow(room, 3, 157, 20, 2)

  return stand(room, item(20, 10, flats([[1, 18, 7], [3, 15, 0]])), 2, 158)
}

// ---- the three together

const MIDDLES = [55, 160, 265] as const
export const BEACON = { x: 6, y: 23, ...LAMP }

export function suite(): Pix {
  const all = new Pix(SUITE.w, SUITE.h)
  for (const [i, draw] of [study, shop, library].entries()) draw().dots.forEach((color, at) => { all.dots[Math.floor(at / ROOM) * SUITE.w + MIDDLES[i]! - ROOM / 2 + (at % ROOM)] = color })
  const line = '#432832'
  all.rect(0, 0, SUITE.w, 1, line).rect(0, 1, SUITE.w, 1, WOOD.glint).rect(0, 2, SUITE.w, 1, WOOD.light).rect(0, 3, SUITE.w, 1, WOOD.deep)
  all.rect(0, 160, SUITE.w, 1, WOOD.glint).rect(0, 161, SUITE.w, 1, WOOD.light).rect(0, 162, SUITE.w, 1, WOOD.shade).rect(0, 163, SUITE.w, 1, line)
  for (const x of [0, 105, 210, 315]) {
    all.rect(x, 0, 5, SUITE.h, line).rect(x + 1, 1, 3, 150, WOOD.light).rect(x + 1, 1, 1, 150, WOOD.glint).rect(x + 3, 4, 1, 147, WOOD.base)
    all.rect(x + 1, 151, 3, 12, WOOD.shade).rect(x + 1, 151, 3, 1, WOOD.deep).rect(x + 1, 152, 1, 11, WOOD.base).rect(x + 1, 162, 3, 1, WOOD.deep)
  }

  return all
}

// ---- what stands before and behind the three: 100 x 70, the last row on the floor

const place = (...shapes: Draw[]) => item(100, 70, ...shapes)
const MAHOGANY = tone('#80503c', 0.85)

export const directorChair = (): Pix => place(
  pix => { for (const x of [23, 71]) pix.box(x, 22, 7, 16, MOSS.base, 2).rect(x + 2, 22, 3, 1, MOSS.glint).rect(x + 1, 24, 1, 12, MOSS.light).rect(x + 5, 24, 2, 12, MOSS.shade) },
  pix => {
    pix.box(27, 2, 46, 36, MOSS.base, 4).rect(31, 2, 38, 2, MOSS.light).rect(28, 7, 2, 28, MOSS.light).rect(68, 7, 5, 28, MOSS.shade).box(32, 6, 35, 30, between(MOSS.base, MOSS.shade), 2)
    for (const [i, y] of [10, 17, 24].entries()) for (let x = 36 + (i % 2) * 5; x < 65; x += 10) pix.set(x, y, MOSS.deep).set(x + 1, y + 1, MOSS.light)
    for (let x = 33; x < 68; x += 4) pix.set(x, 4, BRASS.light)
  },
)

const bureau: Draw = pix => {
  const c = MAHOGANY
  pix.rect(9, 53, 82, 15, c.shade).rect(34, 56, 32, 10, c.deep).rect(36, 57, 28, 8, between(c.shade, c.deep)).rect(36, 65, 28, 1, c.shade)
  for (const x of [10, 66]) {
    pix.rect(x, 55, 24, 13, c.base).rect(x, 55, 1, 13, c.light).rect(x + 22, 55, 2, 13, c.shade)
    for (const y of [56, 62]) { panel(pix, x + 2, y, 20, 5, c); pix.rect(x + 9, y + 2, 6, 1, BRASS.light).rect(x + 9, y + 3, 6, 1, BRASS.shade) }
  }
  pix.rect(9, 68, 82, 1, c.deep)
}
const bureauTop: Draw = pix => {
  const c = MAHOGANY
  pix.box(5, 34, 90, 21, c.base, 1).rect(6, 34, 88, 1, c.glint).rect(5, 35, 1, 16, c.glint).rect(94, 35, 1, 16, c.shade).rect(6, 51, 88, 1, c.light).rect(5, 52, 90, 1, c.shade).rect(6, 53, 88, 2, c.deep)
  for (let i = 0; i < 16; i += 1) pix.rect(8 + Math.floor(speck(i, 2) * 74), 36 + Math.floor(speck(i, 5) * 14), 6 + Math.floor(speck(i, 7) * 6), 1, between(c.base, c.shade))
  pix.rect(26, 37, 48, 13, GOLD.base).rect(27, 38, 46, 11, MOSS.base).rect(27, 38, 46, 1, MOSS.shade)
  for (const [x, w] of [[5, 4], [91, 4]] as const) pix.rect(x, 50, w, 4, BRASS.base).rect(x, 50, w, 1, BRASS.glint)
}
const phone: Draw = pix => {
  const c = CREAM
  pix.rect(11, 40, 12, 7, c.base).rect(10, 44, 14, 3, c.base).rect(11, 40, 1, 6, c.glint).rect(21, 40, 2, 6, c.shade).rect(10, 46, 14, 1, c.deep).oval(16.5, 43, 3, 2.6, BRASS.base).rect(16, 42, 1, 2, BRASS.deep)
}
const horn: Draw = pix => pix.box(8, 35, 18, 4, CREAM.light, 1).rect(9, 35, 16, 1, CREAM.glint).rect(12, 38, 10, 1, null).rect(8, 38, 4, 2, CREAM.shade).rect(22, 38, 4, 2, CREAM.shade)
const papers: Draw = pix => {
  for (let i = 0; i < 4; i += 1) pix.rect(77 + (i % 2), 44 - i * 2, 14, 2, PAPER.base).rect(77 + (i % 2), 45 - i * 2, 14, 1, PAPER.deep)
  pix.rect(77, 36, 14, 3, PAPER.base).rect(77, 36, 14, 1, PAPER.glint).rect(79, 37, 7, 1, PAPER.deep)
}
const pen: Draw = (_pix, all) => all.line(84, 39, 90, 35, BRASS.base).line(84, 38, 89, 34, BRASS.glint)
const namePlate: Draw = pix => pix.rect(38, 46, 24, 7, BRASS.base).rect(38, 46, 24, 1, BRASS.glint).rect(38, 52, 24, 1, BRASS.shade).rect(40, 48, 20, 3, NIGHT).rect(40, 48, 20, 1, '#3d3550')

export const directorDesk = (): Pix => place(bureau, bureauTop, phone, horn, papers, pen, namePlate)

const stall: Draw = pix => {
  pix.rect(8, 50, 84, 18, TEAL.base).rect(8, 50, 1, 18, TEAL.light).rect(89, 50, 3, 18, TEAL.shade)
  for (const x of [11, 37, 63]) panel(pix, x, 57, 25, 9, tone(TEAL.base, 0.7))
  pix.rows(46, 59, ['.a.a.', 'aaaab', 'aaabb', '.abb.', '..b..'], { a: ROSE.light, b: ROSE.base })
  for (let x = 8; x < 92; x += 1) { const [i, c] = [(x - 8) % 6, Math.floor((x - 8) / 6) % 2 ? CREAM : ROSE]; pix.rect(x, 50, 1, i === 0 || i === 5 ? 4 : 5, i === 5 ? c.shade : c.base).set(x, 50, c.deep) }
  pix.rect(8, 67, 84, 2, TEAL.deep)
}
const stallTop: Draw = pix => {
  pix.box(5, 34, 90, 16, WOOD.light, 1).rect(6, 34, 88, 1, WOOD.glint).rect(5, 35, 1, 12, WOOD.glint).rect(94, 35, 1, 12, WOOD.base).rect(6, 46, 88, 1, WOOD.glint).rect(5, 47, 90, 2, WOOD.shade).rect(6, 49, 88, 1, WOOD.deep)
  for (let i = 0; i < 14; i += 1) pix.rect(8 + Math.floor(speck(i, 12) * 74), 36 + Math.floor(speck(i, 15) * 9), 5 + Math.floor(speck(i, 17) * 6), 1, WOOD.base)
}
const till = (beat: Beat): Draw => pix => {
  const c = tone('#b5655c', 0.8)
  slab(pix, 74, 30, 18, 14, c, 1).rect(77, 19, 13, 10, PLUM.base).rect(77, 19, 13, 1, PLUM.glint).rect(88, 20, 2, 9, PLUM.shade).rect(81, 28, 5, 2, PLUM.deep)
  pix.rect(78, 21, 10, 5, '#23304a').rect(79, 23, 4, 1, '#7fd8c0').rect(85, 22, 2, 3, beat ? '#f7d774' : '#4a5a72')
  for (const y of [32, 35]) for (let x = 76; x < 88; x += 4) pix.rect(x, y, 3, 2, CREAM.base).rect(x, y, 3, 1, CREAM.glint)
  pix.rect(75, 38, 16, 1, c.deep).rect(80, 40, 6, 2, BRASS.base).rect(80, 40, 6, 1, BRASS.glint).rect(88, 32, 2, 2, beat ? '#f7d774' : c.deep)
}
const jar: Draw = pix => {
  pix.box(8, 24, 14, 20, '#d3e0dc', 2).rect(19, 27, 1, 14, '#b9cbc8')
  for (let row = 0; row < 4; row += 1) for (let i = 0; i < 3; i += 1) { const c = SWEETS[Math.floor(speck(i, row, 9) * 6)]!; const [x, y] = [10 + i * 4 - (row % 2), 28 + row * 4]; pix.rect(x, y, 3, 3, c.base).set(x, y, c.glint).set(x + 2, y + 2, c.shade) }
  pix.rect(9, 26, 1, 12, '#f6faf6').rect(9, 21, 12, 4, ROSE.base).rect(9, 21, 12, 1, ROSE.glint).rect(9, 24, 12, 1, ROSE.shade).rect(13, 19, 4, 2, ROSE.light)
}
const present: Draw = pix => {
  const c = SWEETS[1]!
  pix.rect(41, 39, 18, 7, c.base).rect(41, 39, 18, 1, c.glint).rect(41, 43, 18, 3, c.shade).rect(49, 39, 2, 7, RED.base).rect(41, 41, 18, 1, RED.base)
  pix.rows(46, 36, ['aa....bb', 'aaassbbb', 'aa.ss.bb'], { a: RED.light, b: RED.base, s: RED.shade })
}

export const shopCounter = (beat: Beat): Pix => place(stall, stallTop, jar, till(beat), present)

const readTable: Draw = pix => {
  const c = OAK
  pix.rect(9, 53, 82, 15, c.shade).rect(9, 53, 2, 15, c.base).rect(88, 53, 3, 15, c.deep)
  for (let x = 13; x < 88; x += 25) { panel(pix, x, 56, 23, 10, c); pix.rect(x + 9, 60, 5, 1, BRASS.light).rect(x + 9, 61, 5, 1, BRASS.shade) }
  pix.rect(9, 68, 82, 1, c.deep)
  pix.box(5, 34, 90, 19, c.light, 1).rect(6, 34, 88, 1, c.glint).rect(5, 35, 1, 15, c.glint).rect(94, 35, 1, 15, c.base).rect(6, 50, 88, 1, c.glint).rect(5, 51, 90, 1, c.base).rect(6, 52, 88, 2, c.deep)
  for (let i = 0; i < 16; i += 1) pix.rect(8 + Math.floor(speck(i, 22) * 74), 36 + Math.floor(speck(i, 25) * 13), 6 + Math.floor(speck(i, 27) * 6), 1, c.base)
}
const tome = (beat: Beat): Draw => pix => {
  const [x, y, cover] = [34, 36, tone('#8a4f55')]
  pix.box(x, y + 1, 32, 14, cover.base, 1).rect(x + 1, y + 14, 30, 1, cover.deep)
  pix.rect(x + 2, y, 13, 13, PAPER.base).rect(x + 17, y, 13, 13, PAPER.base).rect(x + 15, y + 1, 2, 13, PAPER.deep).rect(x + 13, y, 2, 13, PAPER.shade).rect(x + 2, y, 12, 1, PAPER.glint).rect(x + 17, y, 12, 1, PAPER.glint)
  for (let j = 3; j < 11; j += 2) pix.rect(x + 4, y + j, 5 + ((j * 3) % 4), 1, PAPER.deep).rect(x + 19, y + j, 5 + ((j * 5) % 4), 1, PAPER.deep)
  if (beat) pix.rect(x + 26, y + 9, 4, 4, PAPER.glint).line(x + 26, y + 12, x + 29, y + 9, PAPER.deep)
}
const pile: Draw = pix => {
  for (const [k, [x, w, n]] of ([[8, 20, 0], [10, 17, 3], [9, 18, 9], [11, 14, 1], [10, 15, 5]] as const).entries()) { const [y, c] = [42 - k * 4, BOOKS[n]!]; pix.rect(x, y, w, 4, c.base).rect(x, y, w, 1, c.light).rect(x, y + 3, w, 1, c.shade).rect(x + w - 3, y + 1, 3, 2, PAPER.shade).rect(x + 3, y + 1, 1, 2, c.glint) }
}
const deskLamp = (beat: Beat): Draw => (pix, all) => {
  const glass = tone('#5f9a72', 0.9)
  all.oval(82, 44, 11, 4, beat ? '#f0d79c' : '#e6c78a')
  pix.rect(81, 24, 2, 17, BRASS.base).rect(81, 24, 1, 17, BRASS.glint).box(76, 40, 12, 4, BRASS.base, 1).rect(77, 40, 10, 1, BRASS.glint).rect(77, 43, 10, 1, BRASS.shade)
  for (const [j, half] of [6, 8, 9, 10, 10, 11, 11].entries()) pix.rect(82 - half, 17 + j, half * 2, 1, glass.base).rect(82 - half, 17 + j, 4, 1, glass.light).rect(82 + half - 4, 17 + j, 4, 1, glass.shade)
  pix.rect(78, 18, 6, 1, glass.glint).rect(72, 24, 20, 1, beat ? '#fff0b8' : '#f2d98a').rect(80, 15, 4, 2, BRASS.light)
}

export const readingDesk = (beat: Beat): Pix => place(readTable, pile, deskLamp(beat), tome(beat))

// ---- the call for the director

export function bigMark(beat: Beat): Pix {
  const [pix, c] = [new Pix(40, 46), { paper: beat ? '#ee6038' : '#e2512f', edge: '#7a2415', foot: '#c23f20', rim: beat ? '#ffd9b0' : '#f7a988' }]
  pix.box(0, 0, 40, 37, c.edge, 3)
  for (let i = 0; i < 9; i += 1) pix.rect(12 + i, 37 + i, 16 - 2 * i, 1, c.edge)
  pix.box(1, 1, 38, 35, c.rim, 3).box(3, 3, 34, 31, c.paper, 2)
  for (let i = 0; i < 8; i += 1) pix.rect(13 + i, 36 + i, 14 - 2 * i, 1, c.rim)
  for (let i = 0; i < 7; i += 1) pix.rect(15 + i, 34 + i, 10 - 2 * i, 1, c.paper)
  pix.rect(5, 32, 30, 2, c.foot)
  pix.box(16, 6, 8, 15, '#ffffff', 1).rect(17, 21, 6, 2, '#ffffff').box(16, 25, 8, 6, '#ffffff', 1)

  return pix
}

// A spin whose rest by 7 is above 2 keeps the hats of the seasons off.
const PLAIN: Person = { kind: 'cat', skin: '#f3ece0', mark: 'patch', hair: 'bald', hairColor: '#33283a', outfit: 'apron', main: '#8fb3b0', second: '#8fb3b0', legs: '#4a5270', hat: 'none', hatColor: '#4a5270', extra: 'none', eyes: 'big', role: '#c0606f', isOld: false, spin: 10 }
export const KEEPER: Person = PLAIN
export const LIBRARIAN: Person = { ...PLAIN, kind: 'bird', skin: '#a08770', mark: 'spots', outfit: 'turtleneck', main: '#56766a', extra: 'glasses', eyes: 'wide', role: '#c79a52' }
