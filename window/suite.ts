import type { Prop } from './props'
import type { Box } from './solids'
import type { Bay, Spot } from './world'
import type { Text } from '../hooks/tongue'

// Three rooms side by side, together as wide as one area: the person's own room, the shop and the library.
export type SuiteId = 'director' | 'shop' | 'library'
// x: the middle of the room, from the left edge of the block.
export const ROOMS: readonly { id: SuiteId; name: Text; x: number }[] = [
  { id: 'director', name: 'Giám đốc', x: 33.5 },
  { id: 'shop', name: 'Shop', x: 86 },
  { id: 'library', name: 'Thư viện', x: 138.5 },
]
// Where the picture of the rooms begins in the block, and how wide and high it is.
export const FRAME = { x: 6, y: -6, w: 160, h: 82 }
// Half of a room, and where the desks in it end.
const HALF = 25
export const DESK = 68

// The room at a place in the office. at: the corner of the block.
export function roomAt(at: Spot, { x, y }: Spot): SuiteId | undefined {
  if (y < at.y + FRAME.y || y > at.y + FRAME.y + FRAME.h) return undefined

  return ROOMS.find(room => Math.abs(at.x + room.x - x) <= HALF + 2)?.id
}

// People pass before the rooms and never walk in.
export const suiteBox = ({ x, y }: Spot): Box => ({ x0: x + FRAME.x, x1: x + FRAME.x + FRAME.w, y0: y - 2, y1: y + FRAME.y + FRAME.h })
export const suiteProps = (at: Spot): Prop[] => ROOMS.map(({ id, x }) => ({ id: `suite/${id}`, x: at.x + x, half: HALF, base: at.y + FRAME.y + FRAME.h, tall: FRAME.h, spread: 0 }))

// The sessions that need the person, the one that waits longest first. After one of them comes the next, and then the first again.
export function callerAfter(waiting: readonly Bay[], last: string | null): Bay | undefined {
  const all = [...waiting].sort((a, b) => (a.room.since ?? 0) - (b.room.since ?? 0) || (a.id < b.id ? -1 : 1))

  return all[(all.findIndex(bay => bay.id === last) + 1) % all.length]
}
