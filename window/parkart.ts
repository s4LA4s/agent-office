// The two blocks of the fair that are a park in the evening: their meadow, their plants, and the plain things that stand there. Pictures are in dots, two for each unit.
import { Pix, ball, bar, slab, tone } from '../hooks/people/brush'
import type { Tone } from '../hooks/people/brush'
import { speck } from '../hooks/people/kit'
import { BLUE, BRICK, CREAM, HONEY, NIGHT, ORANGE, PINE, PLUM, ROSE, TEAL, bulb, board, lit, mix, pathOf } from './fairart'
import type { Bends, Pool } from './fairart'
import { WALNUT, lay } from './kitparts'
import type { Draw } from './kitparts'
import { WOOD } from './room'

export const LEAFY = tone('#64884f', 0.85)
const PINY = tone('#4c7a5c', 0.85)
const BLOOM = tone('#d596a0', 0.75)
const BARK = tone('#7d5a48', 0.9)
export const ROCK = tone('#a59c9a', 0.75)
const LILAC = tone('#9a86b8', 0.8)
export const GLOW = '#ffe6ae'

// ---- the ground

const GRASS = tone('#67754c', 0.5)
const [LUSH, DRY] = [mix(GRASS.base, GRASS.shade, 0.45), mix(GRASS.base, GRASS.light, 0.45)]
const WATER = tone('#5d919b', 0.7)
const PETALS = [CREAM.light, ROSE.light, HONEY.light, CREAM.light, LILAC.light]
// How far the meadow goes beyond its block, to the sides and upwards, in units: its edge is ragged, and lies on the bare earth there.
export const RAGGED = { side: 12, top: 7 }

// Soft patches: noise whose spots are `wide` dots apart.
function patches(wide: number, seed: number) {
  const spots = new Map<number, number>()
  const spot = (i: number, j: number) => {
    const key = i * 4096 + j
    const known = spots.get(key) ?? speck(i, j, seed)
    spots.set(key, known)

    return known
  }
  const soft = (k: number) => k * k * (3 - 2 * k)

  return (x: number, y: number) => {
    const [i, j] = [Math.floor(x / wide), Math.floor(y / wide)], u = soft(x / wide - i), v = soft(y / wide - j)

    return (spot(i, j) * (1 - u) + spot(i + 1, j) * u) * (1 - v) + (spot(i, j + 1) * (1 - u) + spot(i + 1, j + 1) * u) * v
  }
}

// brook: where its middle is; the path crosses it on a bridge. steps: flat stones that lead from the path to something.
export type Meadow = { brook?: number; steps?: readonly (readonly [x: number, y: number])[] }
const BROOK = 9
const brookAt = (x: number, y: number) => y + Math.sin(x / 34) * 4 + Math.sin(x / 13) * 1.5

// All parts of the meadow share one pattern. x, y: where this one is in it, in units; isBelow, isBeside: whether there is another part above it, and to its left: then it has no edge there.
export type Lies = { x: number; y: number; isBelow: boolean; isBeside: boolean }
const ALONE: Lies = { x: 0, y: 0, isBelow: false, isBeside: false }
export function meadow(wide: number, high: number, bends: Bends, pools: readonly Pool[], { brook, steps = [] }: Meadow = {}, { x: x0, y: y0, isBelow, isBeside } = ALONE): Pix {
  const [side, left, top] = [RAGGED.side * 2, isBeside ? 0 : RAGGED.side * 2, isBelow ? 0 : RAGGED.top * 2]
  const pix = new Pix(wide * 2 + left + side, high * 2 + top)
  const [W, H] = [wide * 2, high * 2]
  const stoneAt = pathOf(bends)
  const stones = Array.from({ length: W * H }, (_, i) => stoneAt(i % W, Math.floor(i / W)))
  const path = (x: number, y: number) => (x < 0 || x >= W || y >= H ? null : y < 0 ? stoneAt(x, y) : stones[y * W + x]!)
  // Blades of grass stand out of the edge.
  const blades = (n: number, seed: number, from = 0) => { const soft = patches(17, seed); return Array.from({ length: n }, (_, k) => soft(k + from, seed) * 13 + (speck((k + from) >> 1, seed, 5) > 0.55 ? 3 : 0)) }
  const [atLeft, atRight, atTop, patch] = [blades(pix.h, 3, y0 * 2), blades(pix.h, 7, y0 * 2), blades(pix.w, 5, x0 * 2), patches(38, 2)]
  const isGrass = (x: number, y: number) => (isBeside || x + left > atLeft[y + top]!) && W + side - x > atRight[y + top]! && (isBelow || y + top > atTop[x + left]!)
  const set = (x: number, y: number, color: string) => pix.set(x + left, y + top, color)
  // How far the grass has grown over the edge of the path.
  const over = (y: number, side: number) => Math.floor(speck(y >> 2, side, 4) * 5)
  for (let y = -top; y < H; y += 1) for (let x = -left; x < W + side; x += 1) {
    const stone = path(x, y)
    if (stone !== null && (y < 0 || (path(x - over(y, 1), y) !== null && path(x + over(y, 2), y) !== null))) {
      if (y >= 0) set(x, y, stone)
      continue
    }
    if (!isGrass(x, y)) continue
    const tint = patch(x + x0 * 2, (y + y0 * 2) * 1.7)
    set(x, y, (y > -top && !isGrass(x, y - 1)) || (x > -left && !isGrass(x - 1, y)) ? GRASS.light : !isGrass(x + 1, y) ? GRASS.shade : tint < 0.34 ? LUSH : tint > 0.68 ? DRY : GRASS.base)
  }
  const isBare = (x: number, y: number) => x < 6 - left || x > W + side - 6 || y < 4 || y > H - 4 || path(x - 5, y) !== null || path(x + 5, y) !== null || path(x, y) !== null || !isGrass(x - 3, y - 6)
  // Tufts, and small flowers that stand together.
  for (let i = 0; i < (wide * high) / 90; i += 1) {
    const [x, y] = [Math.floor(speck(i, 1, 21) * W), Math.floor(speck(i, 2, 22) * H)]
    if (isBare(x, y)) continue
    if (i % 5 === 0) for (let k = 0; k < 4; k += 1) { const [a, b] = [x + Math.round(speck(i, k, 23) * 16 - 8), y + Math.round(speck(i, k, 24) * 10 - 5)]; if (!isBare(a, b)) { set(a, b + 1, GRASS.shade).set(a + left, b + top, PETALS[(i / 5) % 5]!).set(a + left + 1, b + top, PETALS[(i / 5) % 5]!) } }
    else for (const [a, b] of [[0, 0], [1, 1], [3, 0], [2, 1], [5, 1]] as const) set(x + a, y + b, i % 2 ? GRASS.light : GRASS.shade)
  }
  for (const [cx, cy] of steps) pix.oval(cx * 2 + left, cy * 2 + top + 1, 7.5, 4.6, GRASS.deep).oval(cx * 2 + left, cy * 2 + top, 7.2, 4.4, (dx, dy) => (dy < -0.45 && dx < 0.5 ? ROCK.light : dy > 0.55 ? ROCK.shade : mix(ROCK.base, '#b58d73', 0.4)))
  if (brook !== undefined) {
    for (let x = -left; x < W + side; x += 1) {
      const middle = Math.round(brookAt(x, brook * 2)), end = Math.min(x + left - 10, W + side - 10 - x)
      const half = Math.min(BROOK, Math.floor(Math.sqrt(Math.max(0, end)) * 2.6))
      if (half < 2) continue
      for (let y = -half - 2; y <= half + 2; y += 1) {
        const n = speck(x >> 3, y >> 1, 14)
        set(x, middle + y, y < -half ? GRASS.shade : y > half ? DRY : y < 2 - half ? WATER.deep : y < 4 - half ? WATER.shade : y > half - 1 ? WATER.light : n > 0.86 ? WATER.light : n < 0.1 ? WATER.shade : WATER.base)
      }
    }
    for (let i = 0; i < 26; i += 1) { const x = Math.floor(speck(i, 5, 15) * (W - 8)) + 4; if (path(x, brook * 2) === null) { const y = Math.round(brookAt(x, brook * 2)) + (i % 2 ? BROOK : -BROOK), r = 2.4 + speck(i, 6, 15) * 2.2; pix.oval(x + left, y + top + 1, r + 1, r * 0.7 + 0.6, GRASS.deep).oval(x + left, y + top, r, r * 0.7, (dx, dy) => (dx + dy < -0.3 ? ROCK.light : dx + dy > 0.6 ? ROCK.shade : ROCK.base)) } }
    bridge(pix, bends[0]![1] * 2 + left, brook * 2 + top)
  }

  return lit(pix, pools.map(([x, y, rx, ry, by]) => [x + left / 2, y + top / 2, rx, ry, by]))
}
// Planks over the water, as wide as the path.
const BRIDGE = { half: 43, high: 17 }
function bridge(pix: Pix, cx: number, cy: number) {
  const { half, high } = BRIDGE
  pix.rect(cx - half, cy + high, 2 * half, 3, WATER.deep)
  for (let j = 0; j < 7; j += 1) {
    const y = cy - high + j * 5
    // The middle of the bridge is higher, so more light falls on it.
    const c = tone(mix(PINE.base, j === 3 ? PINE.light : PINE.shade, j === 3 ? 0.4 : Math.abs(j - 3) * 0.16), 0.8)
    pix.rect(cx - half + (j % 2), y, 2 * half - (j % 3), 5, c.base).rect(cx - half + (j % 2), y, 2 * half - (j % 3), 1, c.light).rect(cx - half, y + 4, 2 * half, 1, c.deep)
    for (const x of [-half + 7, half - 9]) pix.rect(cx + x, y + 2, 2, 1, c.deep)
    for (let k = 0; k < 3; k += 1) pix.rect(cx - half + 14 + Math.floor(speck(j, k, 17) * 56), y + 2 + (k % 2), 8, 1, c.shade)
  }
}
const railPost = (x: number, y: number): Draw => pix => pix.rect(x, y, 5, 15, WOOD.base).rect(x, y, 1, 15, WOOD.glint).rect(x + 4, y, 1, 15, WOOD.shade).rect(x - 1, y - 1, 7, 3, WOOD.light)
// The hand rail beside the bridge: it goes away from who looks at it.
export const rail = (): Pix => lay(10, 52)(railPost(2, 3), pix => pix.rect(3, 6, 3, 34, PINE.light).rect(3, 6, 1, 34, PINE.glint).rect(5, 6, 1, 34, PINE.shade), railPost(2, 35))()

export const checkCloth = (): Pix => {
  const [w, h, lean] = [116, 46, 6], pix = new Pix(w, h), c = tone('#c9685a', 0.7)
  for (let y = 0; y < h - 2; y += 1) for (let x = 0; x < w - lean; x += 1) {
    const at = x + Math.round(((h - y) * lean) / h), [i, j] = [Math.floor(x / 8) % 2, Math.floor(y / 6) % 2]
    pix.set(at, y, y === 0 || x === 0 ? CREAM.glint : i && j ? c.base : i || j ? mix(c.light, CREAM.base, 0.45) : CREAM.base)
  }
  // One corner is turned over.
  for (let k = 0; k < 10; k += 1) pix.rect(w - lean - 10 + k, h - 3 - k, 10 - k, 1, k < 2 ? CREAM.shade : CREAM.light)
  for (let x = 1; x < w - lean - 2; x += 1) pix.set(x, h - 2, x % 3 ? CREAM.shade : CREAM.light)

  return pix
}

// ---- trees and bushes

type Puff = readonly [x: number, y: number, rx: number, ry: number]
// Leaves in clumps, one before the other, each with its own light.
const leaves = (puffs: readonly Puff[], c: Tone, seed = 1): Draw => pix => {
  for (const [x, y, rx, ry] of puffs) ball(pix, x, y, rx, ry, c, { steps: 4 })
  const before = [...pix.dots]
  for (let y = 1; y < pix.h; y += 3) for (let x = 1; x < pix.w; x += 4) {
    const n = speck(x, y, seed)
    if (n > 0.5) continue
    const [a, b] = [x + Math.floor(n * 6), y + (n > 0.25 ? 1 : 0)]
    const at = before[b * pix.w + a]
    const to = at === c.glint ? c.light : at === c.light ? (n > 0.2 ? c.glint : c.base) : at === c.base ? (n > 0.25 ? c.light : c.shade) : at === c.shade ? (n > 0.2 ? c.base : c.deep) : at === c.deep ? c.shade : null
    if (to) pix.set(a, b, to).set(a + 1, b, to).set(n > 0.3 ? a + 1 : a, b + 1, to)
  }
}
const trunk = (cx: number, y: number, h: number, half: number): Draw => pix => {
  for (let j = 0; j < h; j += 1) {
    const w = Math.round(half + (j > h - 9 ? (j - h + 9) * 0.7 : 0) + (j < 8 ? (8 - j) * 0.3 : 0))
    pix.rect(cx - w, y + j, w * 2, 1, BARK.base).rect(cx - w, y + j, Math.ceil(w * 0.4), 1, BARK.light).rect(cx + w - Math.ceil(w * 0.6), y + j, Math.ceil(w * 0.6), 1, BARK.shade)
  }
  for (let i = 0; i < h / 5; i += 1) pix.rect(cx - half + 2 + Math.floor(speck(i, h, 3) * (half * 2 - 5)), y + 6 + i * 5, 1, 3, i % 2 ? BARK.deep : BARK.shade)
}
// A string of lamps that lies on a tree.
const strung = (x0: number, y0: number, x1: number, y1: number, sag: number, n: number, first = 0): Draw => (_pix, all) => {
  const at = (k: number) => [Math.round(x0 + (x1 - x0) * k), Math.round(y0 + (y1 - y0) * k + sag * 4 * k * (1 - k))] as const
  for (let i = 0; i <= 200; i += 1) { const [x, y] = at(i / 200); if (all.get(x, y) !== null) all.set(x, y, PINY.deep) }
  for (let i = 0; i < n; i += 1) { const [x, y] = at((i + 0.5) / n); all.rect(x - 1, y, 4, 4, WALNUT.deep); bulb(all, x, y + 1, (i + first) % 2 === 0) }
}
const slats = (x: number, y: number, w: number, h: number, c: Tone = PINE): Draw => pix => board(pix, x, y, w, h, c)

const OAK: readonly Puff[] = [[80, 30, 34, 25], [44, 46, 30, 24], [118, 46, 30, 24], [26, 74, 23, 20], [136, 74, 22, 20], [80, 58, 40, 28], [52, 88, 28, 20], [110, 88, 28, 20], [80, 94, 24, 16]]
export const oak = (): Pix => lay(164, 168)(
  trunk(80, 98, 69, 11),
  pix => { bar(pix, 76, 118, 52, 98, 6, BARK); bar(pix, 85, 116, 110, 98, 6, BARK) },
  leaves(OAK, LEAFY),
  strung(38, 34, 124, 36, 12, 9), strung(12, 68, 150, 66, 14, 14, 1), strung(34, 98, 128, 98, 9, 9),
  // A bench goes round the trunk.
  ...[52, 78, 104].map((x): Draw => pix => pix.rect(x, 156, 4, 11, PINE.shade).rect(x, 156, 1, 11, PINE.base)),
  slats(44, 150, 72, 4), slats(44, 154, 72, 4),
)()

const CHERRY: readonly Puff[] = [[72, 28, 30, 22], [38, 44, 28, 21], [108, 42, 28, 21], [22, 68, 18, 15], [126, 68, 19, 16], [70, 56, 34, 22], [46, 78, 20, 13], [100, 78, 21, 14]]
export const cherry = (): Pix => lay(150, 146)(
  pix => { bar(pix, 70, 144, 74, 104, 13, BARK); bar(pix, 73, 112, 50, 84, 7, BARK); bar(pix, 75, 108, 98, 82, 7, BARK); for (let j = 0; j < 7; j += 1) pix.rect(62 - j, 139 + j, 17 + j * 2, 1, j ? BARK.base : BARK.light) },
  leaves(CHERRY, BLOOM, 4),
  (_pix, all) => { for (let i = 0; i < 26; i += 1) { const [x, y] = [14 + Math.floor(speck(i, 1, 31) * 120), 10 + Math.floor(speck(i, 2, 31) * 78)]; if (all.get(x, y) !== null && all.get(x + 3, y + 3) !== null) all.rows(x, y, ['.a.', 'aba', '.a.'], { a: CREAM.light, b: HONEY.base }) } },
  strung(22, 58, 122, 54, 14, 9),
)()

export const fir = (): Pix => lay(56, 104)(
  trunk(28, 86, 17, 4),
  ...([[74, 92, 25], [54, 76, 21], [34, 58, 17], [12, 40, 12]] as const).map(([y0, y1, half]): Draw => pix => {
    for (let y = y0 - 18 < 2 ? 2 : y0 - 18; y < y1; y += 1) {
      const k = (y - y0 + 18) / (y1 - y0 + 18), w = Math.max(1, half * k ** 0.8)
      for (let x = Math.ceil(28 - w); x < 28 + w; x += 1) {
        const at = (x - 28) / w, low = y1 - y
        if (low < 4 && (x + low) % 7 < 4 - low) continue
        const n = speck(x >> 1, y >> 1, 9)
        pix.set(x, y, at < -0.45 ? (n > 0.7 ? PINY.glint : PINY.light) : at > 0.4 ? (n > 0.75 ? PINY.base : PINY.shade) : n > 0.82 ? PINY.light : n < 0.14 ? PINY.shade : PINY.base)
      }
    }
  }),
)()

type Blossom = 'rose' | 'honey' | 'cream' | 'none'
const BLOSSOMS: Record<Blossom, Tone | null> = { rose: ROSE, honey: HONEY, cream: CREAM, none: null }
const ROSETTE = ['.ab.', 'abbs', 'bbcs', '.ss.']
export const bush = (kind: Blossom): Pix => lay(52, 34)(
  leaves([[14, 21, 12, 11], [38, 21, 12, 11], [26, 15, 15, 13], [19, 25, 12, 9], [33, 26, 12, 8]], kind === 'rose' ? PINY : LEAFY, kind.length),
  (_pix, all) => { const c = BLOSSOMS[kind]; if (c) for (const [x, y] of [[8, 16], [18, 8], [30, 6], [40, 14], [24, 17], [14, 25], [34, 23]] as const) all.rect(x, y, 5, 5, c.deep).rows(x, y, ROSETTE, { a: c.glint, b: c.light, c: c.base, s: c.shade }) },
)()

// ---- what stands in a park

export const parkLamp = (): Pix => lay(24, 88)(
  pix => pix.rect(8, 82, 8, 5, PLUM.base).rect(8, 82, 8, 1, PLUM.light).rect(6, 85, 12, 3, PLUM.shade).rect(6, 85, 12, 1, PLUM.light),
  pix => pix.rect(10, 26, 4, 56, PLUM.base).rect(10, 26, 1, 56, PLUM.light).rect(13, 26, 1, 56, PLUM.shade).rect(9, 44, 6, 2, PLUM.light).rect(9, 72, 6, 2, PLUM.light),
  pix => pix.rows(5, 9, ['.gggggggggggg.', 'gggwwwwwwggggg', 'ggwwwwwwwwgggh', 'ggwwwwwwwwgggh', 'ggwwwwwwwwgggh', 'ggwwwwwwwwggghh', 'ggwwwwwwwwggh.', '.ggwwwwwwgghh.', '.gggwwwwggghh.', '.ggggggggghh.', '..ggggggghhh.', '..gggggghhhh.', '...ggghhhhh..', '...hhhhhhhh..', '...hhhhhhhh..'].map(row => row.slice(0, 14)), { g: '#ffd98f', w: '#fff2cf', h: '#f0b765' }),
  pix => pix.rect(4, 7, 16, 3, PLUM.base).rect(4, 7, 16, 1, PLUM.glint).rect(7, 4, 10, 3, PLUM.base).rect(7, 4, 10, 1, PLUM.light).rect(11, 1, 2, 3, PLUM.light),
  pix => pix.rect(8, 23, 8, 3, PLUM.base).rect(8, 23, 8, 1, PLUM.light),
)()

export const parkBench = (): Pix => lay(72, 42)(
  ...[8, 59].map((x): Draw => pix => pix.rect(x, 4, 4, 38, PLUM.base).rect(x, 4, 1, 38, PLUM.light)),
  slats(3, 3, 66, 6), slats(3, 11, 66, 6),
  slats(2, 22, 68, 4), slats(2, 26, 68, 5),
  ...[5, 63].map((x): Draw => pix => pix.rect(x, 15, 4, 27, PLUM.base).rect(x, 15, 1, 27, PLUM.light).rect(x - 2, 14, 8, 3, PLUM.light)),
)()

export const picket = (): Pix => lay(128, 30)(
  pix => pix.rect(0, 11, 128, 3, CREAM.shade).rect(0, 22, 128, 3, CREAM.shade),
  ...Array.from({ length: 12 }, (_, i): Draw => pix => { const x = 3 + i * 10.5 | 0; pix.rect(x + 2, 3, 2, 1, CREAM.light).rect(x + 1, 4, 4, 1, CREAM.light).rect(x, 5, 6, 24, CREAM.base).rect(x, 5, 1, 24, CREAM.light).rect(x + 5, 5, 1, 24, CREAM.shade) }),
)()

// ---- what stands in the homes of things that nobody bought

const tulip = (all: Pix, x: number, y: number, c: Tone) => all.rect(x + 1, y + 4, 1, 5, LEAFY.shade).set(x, y + 6, LEAFY.light).set(x + 3, y + 5, LEAFY.base).rows(x - 1, y, ['a.b.s', 'abbbs', 'abbbs', '.bss.'], { a: c.glint, b: c.base, s: c.shade })
export const flowerBed = (): Pix => lay(88, 48)(
  pix => { for (let j = 0; j < 6; j += 1) pix.oval(44, 26 + j, 42, 15, ROCK.shade); pix.oval(44, 25, 42, 15.5, (dx, dy) => (Math.floor((Math.atan2(dy, dx) / Math.PI + 1) * 11) % 2 ? ROCK.light : ROCK.base)).oval(44, 25, 36, 11.5, BARK.deep).oval(44, 26, 35, 10.5, BARK.shade) },
  (_pix, all) => { for (const [row, y, half, n] of [[0, 9, 22, 7], [1, 14, 29, 9], [2, 19, 31, 10], [3, 24, 26, 8]] as const) for (let i = 0; i < n; i += 1) tulip(all, Math.round(43 - half + (i * 2 * half) / (n - 1)), y + ((i * 3 + row) % 2), [ROSE, HONEY, CREAM, BRICK][(i + row) % 4]!) },
)()

export const barrow = (): Pix => lay(80, 50)(
  pix => { bar(pix, 50, 34, 78, 25, 3, WOOD); pix.rect(52, 34, 4, 14, WOOD.shade).rect(52, 34, 1, 14, WOOD.base) },
  leaves([[20, 15, 11, 9], [36, 12, 13, 10], [50, 15, 10, 9]], LEAFY, 7),
  (_pix, all) => { for (const [x, y, c] of [[14, 8, ROSE], [22, 13, HONEY], [28, 5, CREAM], [36, 10, ROSE], [44, 5, LILAC], [50, 12, HONEY], [41, 16, CREAM], [17, 17, LILAC], [31, 16, BRICK]] as const) all.rect(x, y, 5, 5, c.deep).rows(x, y, ROSETTE, { a: c.glint, b: c.light, c: c.base, s: c.shade }) },
  pix => { for (let j = 0; j < 17; j += 1) { const [a, b] = [10 + Math.round(j * 0.7), 60 - Math.round(j * 0.45)]; pix.rect(a, 21 + j, b - a, 1, j < 1 ? TEAL.glint : j % 6 === 5 ? TEAL.shade : TEAL.base).rect(a, 21 + j, 2, 1, TEAL.light).rect(b - 3, 21 + j, 3, 1, TEAL.shade) } },
  pix => pix.oval(15, 40, 9, 9, (dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.72 ? PLUM.base : d < 0.26 ? HONEY.base : Math.abs(dx) < 0.13 || Math.abs(dy) < 0.13 ? WOOD.light : null }),
)()

const logEnd = (cx: number, cy: number, r = 8): Draw => pix => pix.oval(cx, cy, r, r, (dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.78 ? (dx + dy < -0.2 ? BARK.light : BARK.shade) : d > 0.55 ? '#d9b184' : d > 0.42 ? '#bf9266' : d > 0.2 ? '#e2bf92' : '#bf9266' })
// A bush that somebody has cut into a cat.
export const topiary = (): Pix => lay(60, 88)(
  leaves([[46, 52, 5, 12], [48, 40, 5, 7]], PINY, 2),
  leaves([[29, 55, 17, 15]], LEAFY, 5),
  pix => { for (const s of [-1, 1]) for (let j = 0; j < 12; j += 1) pix.rect(29 + s * 11 - Math.ceil(j * 0.45), 6 + j, Math.ceil(j * 0.9) + 1, 1, s < 0 ? LEAFY.light : LEAFY.base) },
  leaves([[29, 26, 17, 14]], LEAFY, 8),
  (_pix, all) => all.rows(20, 23, ['k......k..k......k', '.k....k....k....k.', '..kkkk......kkkk..'], { k: LEAFY.deep }).rows(26, 29, ['.ppp..', '..p...', 'k.k.k.', '.k.k..'], { p: ROSE.base, k: LEAFY.deep }),
  pix => { slab(pix, 11, 66, 36, 21, tone('#b9775a', 0.8), 1); pix.rect(9, 64, 40, 5, tone('#b9775a', 0.8).light).rect(9, 64, 40, 1, tone('#b9775a', 0.8).glint).rect(11, 69, 36, 1, tone('#b9775a', 0.8).deep) },
)()

// To sit on, beside a fire.
export const log = (): Pix => lay(40, 20)(
  pix => { for (let j = 0; j < 13; j += 1) pix.rect(6, 6 + j, 28, 1, j < 2 ? BARK.light : j > 9 ? BARK.shade : BARK.base); for (const [x, y, w] of [[10, 9, 9], [22, 11, 8], [13, 14, 7], [25, 7, 6]] as const) pix.rect(x, y, w, 1, BARK.deep) },
  logEnd(33, 12, 7),
)()
export const hamper = (): Pix => lay(76, 34)(
  pix => { for (const [x, y] of [[13, 9], [14, 5], [17, 2], [22, 1], [27, 2], [30, 5], [31, 9]] as const) pix.rect(x, y, 3, 4, PINE.shade) },
  pix => { slab(pix, 5, 12, 38, 20, PINE, 1); for (let y = 16; y < 31; y += 3) for (let x = 6 + (y % 2) * 3; x < 41; x += 6) pix.rect(x, y, 3, 1, PINE.deep) },
  pix => pix.rect(3, 10, 42, 4, PINE.light).rect(3, 10, 42, 1, PINE.glint).rows(8, 10, ['rwrwrwrwrw', 'wrwrwrwrwr', 'rwrwrwrwrw', '.rwrwrwrw.', '..rwrwrw..', '...rwrw...'], { r: '#c9685a', w: CREAM.light }),
  pix => pix.rect(52, 12, 8, 19, TEAL.base).rect(52, 12, 2, 19, TEAL.light).rect(58, 12, 2, 19, TEAL.shade).rect(53, 8, 6, 4, CREAM.base).rect(53, 8, 6, 1, CREAM.glint).rect(52, 17, 8, 1, CREAM.base),
  pix => pix.rows(63, 25, ['..ttttt...', '.tttttttt.', 'gggggggggg', 'hhhhhhhhhh', 'sssssssss.'], { t: '#e8c48a', g: '#7f9f62', h: '#d98a7a', s: '#cfa968' }),
)()

const ROWS = [LILAC, HONEY, ROSE] as const
// Three rows of flowers behind a low fence.
export const flowerRows = (): Pix => lay(140, 66)(
  ...ROWS.map((c, j): Draw => (_pix, all) => {
    all.rect(8, 21 + j * 13, 124, 5, BARK.deep).rect(9, 21 + j * 13, 122, 3, BARK.shade)
    for (let x = 9; x < 128; x += 5) {
      const y = 4 + j * 13 + Math.floor(speck(x, j, 41) * 4)
      all.rect(x + 1, y + 7, 3, 12, PINY.shade).rect(x + 1, y + 9, 1, 9, PINY.light)
      if (j === 0) all.rows(x, y, ['.a..', '.ab.', 'aabs', '.abs', 'aabs', '.abs', '.bs.'], { a: c.light, b: c.base, s: c.shade })
      else all.rows(x, y + 2, ['.aa..', 'aabb.', 'abkbs', '.bbs.'], { a: c.glint, b: c.base, s: c.shade, k: j === 1 ? BARK.base : CREAM.light })
    }
  }),
  pix => pix.rect(2, 53, 136, 3, CREAM.shade),
  ...Array.from({ length: 12 }, (_, i): Draw => pix => pix.rect(4 + i * 12, 46, 2, 1, CREAM.light).rect(3 + i * 12, 47, 4, 18, CREAM.base).rect(3 + i * 12, 47, 1, 18, CREAM.light)),
)()

// An arch with roses over a bench.
export const arbour = (): Pix => lay(104, 106)(
  ...[10, 88].map((x): Draw => pix => pix.rect(x, 34, 6, 71, CREAM.base).rect(x, 34, 1, 71, CREAM.light).rect(x + 5, 34, 1, 71, CREAM.shade)),
  pix => { for (let a = 0; a <= 180; a += 1) { const [cos, sin] = [Math.cos((a / 180) * Math.PI), Math.sin((a / 180) * Math.PI)]; for (let r = 36; r < 42; r += 0.5) pix.set(52 - cos * r, 42 - sin * (r - 6), r < 37 ? CREAM.shade : r > 40 ? CREAM.light : CREAM.base) } },
  (_pix, all) => { for (let y = 50; y < 76; y += 1) for (let x = 18; x < 86; x += 1) if ((x + y) % 10 === 0 || (x - y + 200) % 10 === 0) all.set(x, y, CREAM.shade) },
  slats(16, 72, 72, 5), slats(16, 79, 72, 5), slats(15, 89, 74, 4), slats(15, 93, 74, 4),
  ...[20, 80].map((x): Draw => pix => pix.rect(x, 97, 4, 8, PINE.shade)),
  leaves([[14, 40, 10, 8], [13, 58, 7, 9], [12, 74, 6, 8], [22, 24, 11, 8], [36, 13, 12, 8], [52, 9, 14, 8], [68, 13, 12, 8], [82, 24, 11, 8], [90, 40, 10, 8], [91, 56, 6, 8]], PINY, 3),
  (_pix, all) => { for (const [x, y] of [[8, 36], [16, 24], [28, 12], [40, 5], [52, 9], [63, 5], [74, 13], [84, 24], [90, 38], [9, 52], [14, 64], [22, 32], [88, 54], [34, 17], [68, 17], [8, 76]] as const) all.rect(x, y, 6, 6, ROSE.deep).rows(x, y, ['.aab.', 'aabbs', 'abcbs', 'bbbss', '.sss.'], { a: ROSE.glint, b: ROSE.light, c: ROSE.shade, s: ROSE.base }) },
)()

export const logPile = (): Pix => lay(72, 46)(
  logEnd(11, 36), logEnd(28, 36), logEnd(45, 36), logEnd(62, 36), logEnd(19, 22), logEnd(36, 22), logEnd(54, 22), logEnd(28, 9, 7),
  (_pix, all) => all.rows(38, 5, ['..rrrr..', '.rwrrrr.', 'rrrrrwrr', '.cccccc.', '...cc...', '...cc...', '...cc...', '...cc...'], { r: BRICK.base, w: CREAM.light, c: CREAM.base }),
  leaves([[66, 41, 5, 4]], LEAFY, 6),
)()

export const birdBath = (): Pix => lay(44, 62)(
  pix => pix.rect(15, 56, 14, 5, ROCK.base).rect(15, 56, 14, 1, ROCK.glint).rect(12, 58, 20, 4, ROCK.shade).rect(12, 58, 20, 1, ROCK.light),
  pix => { for (let j = 0; j < 26; j += 1) { const w = j < 5 ? 7 - j * 0.6 : 4 + Math.max(0, j - 20) * 0.5; pix.rect(Math.round(22 - w), 31 + j, Math.round(w * 2), 1, ROCK.base).rect(Math.round(22 - w), 31 + j, 2, 1, ROCK.light).rect(Math.round(22 + w - 3), 31 + j, 3, 1, ROCK.shade) } },
  pix => pix.oval(22, 26, 20, 8, (dx, dy) => (dy < 0 ? null : dx < -0.5 ? ROCK.light : dx > 0.4 ? ROCK.shade : ROCK.base)).oval(22, 24, 20, 6, ROCK.glint).oval(22, 24.5, 17, 4.4, '#54858e').oval(22, 25.5, 15, 3.2, '#8fbfc2'),
  pix => pix.rows(24, 9, ['..bbbb...', '.bbbbbb..', 'obbkbbb..', '.cbbbbbb.', '.ccbdbbbb', '..ccbbb.b', '...o.o...'], { b: BLUE.base, d: BLUE.shade, k: NIGHT, o: ORANGE.base, c: CREAM.light }),
)()
