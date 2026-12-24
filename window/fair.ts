import { JOIN } from './fairart'
import type { Bends, Line, Papers, Plastic, Pool } from './fairart'
import { GARDEN, PARK } from './park'
import type { Meadow } from './parkart'
import type { Placed, Purse } from './shop'
import type { Box, Ground, Seat } from './solids'
import { WARES } from './wares'
import type { WareId } from './wares'
import { POD } from './world'
import type { Spot } from './world'

// The night fair below the shared floor. It is made of blocks, each as wide as an area: a narrow window has them one below the other, a wide one side by side.
// Everything that the shop sells has a home there. As long as it is not on show, something of the fair stands in its place.

export type Part =
  | 'arch' | 'fishbooth' | 'fishshut' | 'snacks' | 'bunch' | 'fruit' | 'crate' | 'booth' | 'canbooth' | 'tent' | 'crystal' | 'striker'
  | 'foodback' | 'food' | 'table' | 'stool' | 'stage' | 'mic' | 'speaker' | 'trio' | 'pond' | 'donate' | 'crates' | 'lampcrate' | 'bigtop' | 'spread' | 'photo'
  | 'parklamp' | 'parkbench' | 'picket' | 'rail' | 'bush' | 'rosebush' | 'fir' | 'oak' | 'cherry' | 'barrow' | 'topiary' | 'flowerbed' | 'hamper' | 'arbour' | 'flowerrows' | 'logpile' | 'log' | 'birdbath'
export type Role = 'seller' | 'teller' | 'cook' | 'singer' | 'clerk' | 'poser'
// base: where it touches the ground; sort: its place in the depth when that is not its base; deep: how far back nobody can walk, nothing when it is flat or hangs; foot: half of its width at the ground, when that is not all of it.
// step: the picture has other steps than a blink of its lamps, one each so many seconds.
export type Item = { part: Part; x: number; base: number; half: number; tall: number; deep?: number; foot?: number; sort?: number; color?: Plastic }
export type Figure = { role: Role; x: number; y: number; hop?: number }
export type Hanging = { line: Line; n: number; first?: number; y: number; isFlags?: boolean }
// via: where the path is at that height, by which one goes from lane to lane; stops: where people stand about.
type Lane = { y: number; via: number; stops: readonly number[] }
type Stool = { x: number; base: number }
export type Mat = Spot & { cloth?: 'check' }
type Filling = { items?: readonly Item[]; figures?: readonly Figure[]; seats?: readonly Stool[]; mat?: Mat }
type Home = { id: WareId; x: number; base: number; more?: Filling; without?: Filling }
// walls: where nobody can walk though nothing stands there.
export type Block = Filling & { high: number; bends: Bends; pools: readonly Pool[]; papers: readonly Papers[]; lanes: readonly Lane[]; hangings: readonly Hanging[]; homes: readonly Home[]; dance?: Spot; meadow?: Meadow; walls?: readonly Box[] }

const table = (color: Plastic, x: number, base: number): Item => ({ part: 'table', color, x, base, half: 12, tall: 16, deep: 6 })
const stool = (color: Plastic, x: number, base: number): Item => ({ part: 'stool', color, x, base, half: 5, tall: 9, deep: 4 })

const ENTRANCE: Block = {
  high: 132,
  bends: [[0, 86], [44, 86], [92, 101], [132, JOIN]],
  pools: [[86, 48, 44, 14, 0.3], [140, 62, 42, 12, 0.34], [26, 58, 32, 9, 0.3], [40, 126, 50, 6, 0.32], [146, 114, 32, 10, 0.36]],
  papers: [[86, 60, 34, 16, 30], [100, 112, 20, 14, 10]],
  lanes: [{ y: 66, via: 88, stops: [56, 72, 88, 106] }, { y: 97, via: 98, stops: [84, 100, 116] }, { y: 127, via: 98, stops: [98, 114, 130] }],
  items: [
    { part: 'arch', x: 86, base: 34, half: 33, tall: 40 },
    { part: 'snacks', x: 144, base: 48, half: 29, tall: 50, deep: 16 },
    { part: 'tent', x: 150, base: 104, half: 20, tall: 46, deep: 14 },
  ],
  figures: [{ role: 'teller', x: 160, y: 112 }],
  homes: [
    { id: 'fish', x: 26, base: 53, more: { items: [{ part: 'fishbooth', x: 27, base: 48, half: 27, tall: 50, deep: 16 }] },
      without: { items: [{ part: 'fishshut', x: 27, base: 48, half: 27, tall: 50, deep: 16 }, { part: 'bunch', x: 45, base: 44, half: 13, tall: 41, sort: 58 }], figures: [{ role: 'seller', x: 36, y: 59 }] } },
    { id: 'popcorn', x: 131, base: 57, without: { items: [{ part: 'fruit', x: 131, base: 56, half: 9, tall: 18, deep: 8 }] } },
    { id: 'gumball', x: 158, base: 55, without: { items: [{ part: 'crate', x: 158, base: 55, half: 9, tall: 14, deep: 8 }] } },
    { id: 'lava', x: 142, base: 111, without: { items: [{ part: 'crystal', x: 142, base: 111, half: 7, tall: 20, deep: 6 }] } },
    { id: 'claw', x: 17, base: 122, more: { items: [{ part: 'booth', x: 33, base: 116, half: 33, tall: 54, deep: 16 }] }, without: { items: [{ part: 'canbooth', x: 33, base: 116, half: 33, tall: 54, deep: 16 }] } },
    { id: 'bag', x: 58, base: 124, without: { items: [{ part: 'striker', x: 56, base: 127, half: 12, tall: 56, deep: 7 }] } },
  ],
  hangings: [{ line: [66, 70, 134, 78, 7], n: 8, y: 76, isFlags: true }, { line: [0, 132, 172, 120, 8], n: 8, y: 125 }],
}

const STAGE: Block = {
  high: 156,
  bends: [[0, JOIN], [4, 91], [54, 72], [100, 64], [144, 76], [156, JOIN]],
  pools: [[126, 50, 50, 14, 0.3], [30, 76, 40, 14, 0.34], [28, 120, 38, 18, 0.24], [112, 142, 60, 13, 0.36], [80, 20, 40, 12, 0.24]],
  papers: [[80, 20, 26, 18, 16], [110, 142, 58, 13, 34]],
  lanes: [{ y: 24, via: 84, stops: [70, 84] }, { y: 60, via: 74, stops: [66, 82, 108, 140] }, { y: 90, via: 66, stops: [66, 82] }, { y: 144, via: 64, stops: [56, 70] }],
  items: [
    { part: 'foodback', x: 27, base: 68, half: 27, tall: 58, deep: 18, sort: 60 },
    { part: 'food', x: 27, base: 68, half: 27, tall: 58 },
    { part: 'stage', x: 132, base: 122, half: 38, tall: 61, deep: 24, sort: 109 },
    { part: 'trio', x: 163, base: 148, half: 8, tall: 34, deep: 4 },
    table('blue', 30, 100), stool('red', 12, 101), stool('teal', 48, 101), table('red', 22, 130), stool('blue', 42, 131),
  ],
  figures: [{ role: 'cook', x: 27, y: 64, hop: 10 }],
  seats: [{ x: 12, base: 101 }, { x: 48, base: 101 }, { x: 42, base: 131 }],
  dance: { x: 116, y: 126 },
  homes: [
    { id: 'pingpong', x: 128, base: 50, without: { items: [table('teal', 122, 32), stool('blue', 104, 33), stool('red', 140, 33), table('honey', 146, 54), stool('teal', 128, 55), { part: 'crate', x: 163, base: 34, half: 9, tall: 14, deep: 8 }], seats: [{ x: 104, base: 33 }, { x: 140, base: 33 }, { x: 128, base: 55 }] } },
    { id: 'piano', x: 122, base: 113, more: { items: [{ part: 'mic', x: 152, base: 116, half: 4, tall: 22 }], figures: [{ role: 'singer', x: 160, y: 114 }] }, without: { items: [{ part: 'mic', x: 126, base: 116, half: 4, tall: 22 }], figures: [{ role: 'singer', x: 134, y: 114 }] } },
    { id: 'jukebox', x: 80, base: 118, without: { items: [{ part: 'speaker', x: 80, base: 118, half: 12, tall: 38, deep: 8 }] } },
  ],
  hangings: [{ line: [54, 18, 94, 65, 6], n: 3, first: 2, y: 60 }, { line: [0, 80, 94, 68, 8], n: 4, first: 1, y: 84 }, { line: [0, 144, 112, 153, 6], n: 5, first: 3, y: 154 }, { line: [125, 154, 172, 144, 5], n: 1, y: 154 }],
}

const TENT: Block = {
  high: 144,
  bends: [[0, JOIN], [28, 100], [60, 92], [102, 64], [144, 62]],
  pools: [[42, 46, 50, 16, 0.3], [144, 40, 36, 12, 0.3], [122, 112, 56, 18, 0.34], [26, 108, 30, 11, 0.32], [12, 134, 22, 9, 0.36]],
  papers: [[78, 78, 36, 46, 30]],
  lanes: [{ y: 14, via: 94, stops: [94, 110] }, { y: 60, via: 92, stops: [20, 40, 60, 80] }, { y: 88, via: 66, stops: [54, 70] }, { y: 128, via: 62, stops: [38, 56, 74, 94] }],
  items: [
    { part: 'donate', x: 123, base: 40, half: 18, tall: 53, deep: 10 },
    { part: 'bigtop', x: 122, base: 96, half: 41, tall: 54, deep: 14 },
    { part: 'lampcrate', x: 13, base: 134, half: 9, tall: 23, deep: 8 }, { part: 'crate', x: 150, base: 134, half: 9, tall: 14, deep: 8 },
  ],
  figures: [{ role: 'clerk', x: 123, y: 40 }],
  seats: [{ x: 150, base: 134 }],
  homes: [
    { id: 'pool', x: 42, base: 46, without: { items: [{ part: 'pond', x: 42, base: 44, half: 34, tall: 31, deep: 22 }] } },
    { id: 'cattree', x: 156, base: 41, without: { items: [{ part: 'crates', x: 153, base: 41, half: 18, tall: 37, deep: 10 }] } },
    { id: 'ballpit', x: 122, base: 112, without: { mat: { x: 122, y: 96 }, items: [{ part: 'spread', x: 123, base: 115, half: 16, tall: 11, sort: 116 }], seats: [{ x: 100, base: 114 }, { x: 146, base: 115 }] } },
    { id: 'statue', x: 24, base: 106, without: { items: [{ part: 'photo', x: 26, base: 108, half: 14, tall: 40, deep: 6 }], figures: [{ role: 'poser', x: 26, y: 107, hop: 11.5 }] } },
  ],
  hangings: [{ line: [0, 50, 122, 50, 9], n: 15, y: 49, isFlags: true }, { line: [122, 50, 172, 48, 6], n: 6, y: 49, isFlags: true }],
}

// Only a wide window has room for it: tables under lanterns.
const TABLES: Block = {
  high: 120,
  bends: [[0, JOIN], [40, 84], [90, 92], [120, JOIN]],
  pools: [[42, 48, 44, 14, 0.3], [130, 48, 40, 13, 0.3], [122, 98, 44, 14, 0.32], [34, 98, 34, 12, 0.28]],
  papers: [[86, 60, 40, 40, 26]],
  lanes: [{ y: 24, via: 86, stops: [56, 72, 88, 106] }, { y: 72, via: 88, stops: [40, 72, 88, 106] }, { y: 112, via: 90, stops: [60, 76, 92] }],
  items: [table('teal', 40, 52), stool('red', 22, 53), stool('honey', 58, 53), table('honey', 132, 50), stool('teal', 114, 51), stool('blue', 150, 51), table('rose', 128, 102), stool('blue', 110, 103), stool('red', 146, 103), { part: 'crates', x: 26, base: 104, half: 18, tall: 37, deep: 10 }, { part: 'bunch', x: 52, base: 103, half: 13, tall: 41 }, { part: 'crate', x: 52, base: 104, half: 9, tall: 14, deep: 8 }],
  seats: [{ x: 22, base: 53 }, { x: 58, base: 53 }, { x: 114, base: 51 }, { x: 150, base: 51 }, { x: 110, base: 103 }, { x: 146, base: 103 }],
  homes: [],
  hangings: [{ line: [0, 12, 172, 8, 12], n: 8, y: 30 }, { line: [0, 64, 172, 68, 10], n: 8, first: 2, y: 76 }],
}

// The same tables on the grass, for a column between two parts of the park.
const LAWN: Block = { ...TABLES, papers: [], meadow: {} }

export type BlockId = 'entrance' | 'stage' | 'tent' | 'park' | 'garden' | 'tables' | 'lawn'
export const BLOCKS: Record<BlockId, Block> = { entrance: ENTRANCE, stage: STAGE, tent: TENT, park: PARK, garden: GARDEN, tables: TABLES, lawn: LAWN }
// Which blocks are in each column. Every block is there once, and tables fill the columns up. A meadow has no lower edge, so no other ground can follow it, and all meadows lie side by side, so that the ground is no patchwork.
const PLANS: readonly (readonly (readonly BlockId[])[])[] = [
  [['entrance', 'stage', 'tent', 'park', 'garden']],
  [['entrance', 'tent', 'park'], ['stage', 'tables', 'garden']],
  [['entrance', 'park'], ['stage', 'lawn'], ['tent', 'garden']],
  [['entrance', 'garden'], ['stage', 'lawn'], ['tent', 'lawn'], ['tables', 'park']],
  [['entrance'], ['stage'], ['tent'], ['park'], ['garden']],
]
export const plan = (columns: number): readonly (readonly BlockId[])[] => PLANS[columns - 1] ?? Array.from({ length: columns }, (_, i) => PLANS.at(-1)![i] ?? ['lawn'])
const columnsOf = ({ from, to }: Pick<Ground, 'from' | 'to'>) => Math.max(1, Math.floor((to - from) / POD))

// How far below the last row the wooden floor ends.
export const EDGE = 126
export const fairHeight = (wide: number) => Math.max(...plan(columnsOf({ from: 0, to: wide })).map(ids => ids.reduce((sum, id) => sum + BLOCKS[id].high, 0)))

// A lane keeps a quarter off the whole numbers: a place at SEAT below it would be taken for the sofa of the shared floor (guests.ts).
const OFF = 0.25
// The feet of who sits on something hang this far above the ground before it.
const SIT = 5.5
export type FairLane = Lane & { column: number }
export type Fair = {
  top: number
  low: number
  left: number
  blocks: { id: BlockId; x: number; y: number }[]
  wares: Placed[]
  items: (Item & { id: string })[]
  figures: Figure[]
  hangings: (Hanging & { id: string })[]
  mats: Mat[]
  dances: Spot[]
  lanes: FairLane[]
  seats: Seat[]
  solids: Box[]
}

const boxOf = ({ x, base, half, deep = 0, foot = half }: Pick<Item, 'x' | 'base' | 'half' | 'deep' | 'foot'>): Box => ({ x0: x - foot + 1, x1: x + foot - 1, y0: base - deep, y1: base })
// How far back nobody can walk where something of the shop stands, when it does not say so itself.
const DEEP = 8
// One can walk through the arch, between its legs.
const LEG = { at: 26, half: 8, deep: 5 }

export function fairOf({ owned, stored }: Purse, { from, to, end }: Ground): Fair {
  const columns = columnsOf({ from, to })
  const left = from + (to - from - columns * POD) / 2
  const top = end + EDGE
  const fair: Fair = { top, low: top + fairHeight(to - from), left, blocks: [], wares: [], items: [], figures: [], hangings: [], mats: [], dances: [], lanes: [], seats: [], solids: [] }
  plan(columns).forEach((ids, column) => {
    const x = left + column * POD
    let y = top
    for (const id of ids) {
      const block = BLOCKS[id]
      const add = ({ items = [], figures = [], seats = [], mat }: Filling) => {
        for (const one of items) {
          const item = { ...one, id: `fair/${one.part}:${fair.items.length}`, x: x + one.x, base: y + one.base, ...(one.sort !== undefined && { sort: y + one.sort }) }
          fair.items.push(item)
          if (one.part === 'arch') fair.solids.push(...[-LEG.at, LEG.at].map(by => boxOf({ x: item.x + by, base: item.base, half: LEG.half, deep: LEG.deep })))
          else if (one.deep !== undefined) fair.solids.push(boxOf(item))
        }
        fair.figures.push(...figures.map(one => ({ ...one, x: x + one.x, y: y + one.y })))
        fair.seats.push(...seats.map(one => ({ id: `fair/${column}/${id}/${one.x}:${one.base}`, x: x + one.x, y: y + one.base - SIT, out: { x: x + one.x, y: y + one.base + 7 }, isChair: false })))
        if (mat) fair.mats.push({ ...mat, x: x + mat.x, y: y + mat.y })
      }
      fair.blocks.push({ id, x, y })
      add(block)
      for (const home of block.homes) {
        const isShown = owned.includes(home.id) && !stored.includes(home.id)
        add((isShown ? home.more : home.without) ?? {})
        if (!isShown) continue
        const { w, h, deep = DEEP, foot } = WARES[home.id]
        const ware = { id: home.id, x: x + home.x, base: y + home.base, half: w / 4, tall: h / 2 }
        fair.wares.push(ware)
        fair.solids.push(boxOf({ ...ware, deep, ...(foot !== undefined && { foot }) }))
      }
      fair.solids.push(...(block.walls ?? []).map(({ x0, x1, y0, y1 }) => ({ x0: x + x0, x1: x + x1, y0: y + y0, y1: y + y1 })))
      fair.lanes.push(...block.lanes.map(lane => ({ column, y: y + lane.y + OFF, via: x + lane.via, stops: lane.stops.map(at => x + at) })))
      fair.hangings.push(...block.hangings.map(({ line: [x0, y0, x1, y1, sag], ...one }, i) => ({ ...one, id: `${id}:${i}`, y: y + one.y, line: [x + x0, y + y0, x + x1, y + y1, sag] as const })))
      if (block.dance) fair.dances.push({ x: x + block.dance.x, y: y + block.dance.y })
      y += block.high
    }
  })

  return fair
}
