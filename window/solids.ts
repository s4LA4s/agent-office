import { POD, deskOf, needOf, spotOf, turned } from './world'
import type { Bay, Row, Spot } from './world'

// What stands on the floor: nobody walks through it. The numbers are those of paint.ts.
export type Box = { x0: number; x1: number; y0: number; y1: number }
// x, y: where the feet of who sits there are. out: where they stand up. isChair: a table is before them, and hides their knees.
export type Seat = Spot & { id: string; out: Spot; isChair: boolean }
export type Ground = { rows: readonly Row[]; from: number; to: number; end: number }

// The plant or the servers in the corner of an area leave the opening beside them free.
export const CORNER = { x: POD - 17, step: 14 }
const POST = 6
const SCREEN = { y0: -2, y1: 22 }
// Half of a body, and how far a way keeps from a thing.
const HALF = 5
const CLEAR = 1.5
// How far beside the straight line a way round is looked for.
const NEAR = 45
const REACH = { x: 11, above: 22, below: 9 }

const boxAt = (x: number, y: number, half: number, y0: number, y1: number): Box => ({ x0: x - half, x1: x + half, y0: y + y0, y1: y + y1 })

function inBay(bay: Bay, row: Row | undefined): Box[] {
  const { built, room, spot } = bay
  const at = (x: number, half: number, y0: number, y1: number) => boxAt(spot.x + turned(bay, x), spot.y, half, y0, y1)
  const boxes: Box[] = []
  if (built.has('rug')) {
    boxes.push(at(142, 22, 58, 77), at(109, 8, 41, 47))
    if (room.files.length > 0) boxes.push(at(21.5, 8.5, 65, 73))
    if (room.racks.length === 0) boxes.push(at(CORNER.x, 10, 45, 51))
    const spare = (row?.height ?? 0) - needOf(bay)
    const base = needOf(bay) + spare - 8
    if (spare > 44) boxes.push(at(60, 7, base - 5, base), at(86, 12, base - 6, base), at(112, 7, base - 5, base))
  }
  room.racks.forEach((_, i) => boxes.push(at(CORNER.x - i * CORNER.step, 7, 45, 51)))
  if (built.has('chair')) boxes.push(at(92, 11, 60, 76), at(110, 5, 70, 75))
  if (built.has('desk')) boxes.push(at(44, 17, 56, 71))
  for (const item of built) {
    if (!item.startsWith('desk:')) continue
    const { x, base } = deskOf(Number(item.slice(5)))
    boxes.push(at(x, 17, base - 14, base + 1))
  }

  return boxes
}

const turnsOf = ({ from, to }: Ground) => Array.from({ length: Math.ceil(to / POD) - Math.floor(from / POD) }, (_, i) => (Math.floor(from / POD) + i) * POD)

export function solidsOf(bays: readonly Bay[], ground: Ground): Box[] {
  const { rows, end } = ground
  const boxes = bays.filter(bay => !bay.isLeaving).flatMap(bay => inBay(bay, rows[bay.row]))
  for (const x of turnsOf(ground)) {
    for (const y of [...rows.map(row => row.y), end]) boxes.push({ x0: x + POST, x1: x + POD - POST, y0: y + SCREEN.y0, y1: y + SCREEN.y1 })
    for (const [at, half, y0, y1] of [[22, 7, 42, 47], [55, 24, 40, 46], [88, 7, 42, 47], [142, 23, 47, 60], [52, 17, 83, 98], [92, 17, 83, 98]] as const) boxes.push(boxAt(x + at, end, half, y0, y1))
  }

  return boxes
}

// The sofas, and the chairs that nobody of the area has.
export function seatsOf(bays: readonly Bay[], ground: Ground): Seat[] {
  const inAreas = bays.filter(bay => !bay.isLeaving && bay.built.has('rug')).flatMap(bay => {
    const isHad = (place: string) => [bay.lead, ...bay.helpers.values()].some(who => !who.isLeaving && (who.home === place || (who.goal === place && who.seat === null)))
    const seat = (id: 'desk' | 'sofa:0' | 'sofa:1', out: number, isChair: boolean): Seat[] => {
      const { x, y } = spotOf(bay, id)
      const at = { x: bay.spot.x + turned(bay, x), y: bay.spot.y + (isChair ? y - 0.5 : y) }

      return isHad(id) ? [] : [{ ...at, id: `${bay.id}/${id}`, out: { x: at.x, y: bay.spot.y + out }, isChair }]
    }

    return [...(bay.built.has('desk') ? seat('desk', 53, true) : []), ...seat('sofa:0', 80, false), ...seat('sofa:1', 80, false)]
  })
  const shared = turnsOf(ground).flatMap(x => [
    ...[133, 150].map(at => ({ id: `sofa/${x + at}`, x: x + at, y: ground.end + 53, out: { x: x + at, y: ground.end + 64 }, isChair: false })),
    ...[52, 92].map(at => ({ id: `table/${x + at}`, x: x + at, y: ground.end + 85.5, out: { x: x + at, y: ground.end + 80 }, isChair: true })),
  ])

  return [...inAreas, ...shared.filter(({ x }) => x > ground.from && x < ground.to)]
}

// The seat that somebody whose feet hang here is held over.
export const seatAt = (seats: readonly Seat[], { x, y }: Spot): Seat | undefined =>
  seats
    .filter(seat => Math.abs(seat.x - x) <= REACH.x && y >= seat.y - REACH.above && y <= seat.y + REACH.below)
    .sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]

const grown = ({ x0, x1, y0, y1 }: Box, by: number): Box => ({ x0: x0 - HALF - by, x1: x1 + HALF + by, y0: y0 - 1 - by, y1: y1 + 1 + by })
const isIn = ({ x0, x1, y0, y1 }: Box, { x, y }: Spot) => x > x0 && x < x1 && y > y0 && y < y1

export const isBlocked = (boxes: readonly Box[], spot: Spot) => boxes.some(box => isIn(grown(box, 0), spot))

// Whether a straight line goes through a box, by the part of the line that lies between each pair of its sides.
function isCut({ x0, x1, y0, y1 }: Box, from: Spot, to: Spot): boolean {
  let [start, end] = [0, 1]
  for (const [at, way, low, high] of [[from.x, to.x - from.x, x0, x1], [from.y, to.y - from.y, y0, y1]] as const) {
    if (way === 0) {
      if (at <= low || at >= high) return false
      continue
    }
    const [a, b] = [(low - at) / way, (high - at) / way]
    start = Math.max(start, Math.min(a, b))
    end = Math.min(end, Math.max(a, b))
  }

  return end - start > 1e-9
}

// Whoever came down in a thing first steps off it on its nearest free side.
function stepOff(from: Spot, walls: readonly Box[]): Spot {
  const inside = walls.find(wall => isIn(wall, from))
  if (inside === undefined) return from
  const { x0, x1, y0, y1 } = inside
  const sides = [{ x: from.x, y: y1 + CLEAR }, { x: from.x, y: y0 - CLEAR }, { x: x0 - CLEAR, y: from.y }, { x: x1 + CLEAR, y: from.y }]
  const free = sides.filter(side => !walls.some(wall => isIn(wall, side)))

  return free.sort((a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y))[0] ?? from
}

// The shortest way that goes round every box, by the corners of the boxes. Where the way ends in a box, that is somebody's place, and free to enter.
export function around(start: Spot, to: Spot, boxes: readonly Box[]): Spot[] {
  const near = boxes.map(box => grown(box, 0)).filter(({ x0, x1, y0, y1 }) => x1 > Math.min(start.x, to.x) - NEAR && x0 < Math.max(start.x, to.x) + NEAR && y1 > Math.min(start.y, to.y) - NEAR && y0 < Math.max(start.y, to.y) + NEAR)
  const walls = near.filter(wall => !isIn(wall, to))
  const from = stepOff(start, walls)
  const isFree = (a: Spot, b: Spot) => !walls.some(wall => isCut(wall, a, b))
  const first = from === start ? [] : [from]
  if (isFree(from, to)) return [...first, to]
  const corners = walls.flatMap(({ x0, x1, y0, y1 }) => [x0 - CLEAR, x1 + CLEAR].flatMap(x => [y0 - CLEAR, y1 + CLEAR].map(y => ({ x, y })))).filter(corner => !walls.some(wall => isIn(wall, corner)))
  const spots = [from, ...corners, to]
  const far = spots.map((_, i) => (i === 0 ? 0 : Infinity))
  const before = spots.map(() => -1)
  const open = new Set(spots.keys())
  while (open.size > 0) {
    const here = [...open].reduce((a, b) => (far[b]! < far[a]! ? b : a))
    open.delete(here)
    if (far[here] === Infinity || here === spots.length - 1) break
    for (const next of open) {
      const [a, b] = [spots[here]!, spots[next]!]
      const length = far[here]! + Math.hypot(a.x - b.x, a.y - b.y)
      if (length >= far[next]! || !isFree(a, b)) continue
      far[next] = length
      before[next] = here
    }
  }
  const way: Spot[] = []
  for (let i = spots.length - 1; i > 0; i = before[i]!) way.unshift(spots[i]!)

  return [...first, ...way]
}
