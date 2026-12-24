import type { Text } from '../hooks/tongue'

// Where the window can be. It is always a part of the screen: along an edge, in a half, in a corner or all over, never in the middle of it.
export type Kind = 'strip' | 'half' | 'corner' | 'full'
export type At = 'left' | 'right' | 'top' | 'bottom' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'all'
export type Place = { kind: Kind; at: At }
type Size = { w: number; h: number }
type Box = Size & { x: number; y: number }
// free: the screen without the task bar; bar: the height of the bar at the bottom of the window. Both in page pixels.
export type Desk = { free: Size; dpr: number; bar: number }

const SIDES = [['left', 'Trái'], ['right', 'Phải'], ['top', 'Trên'], ['bottom', 'Dưới']] as const
export const KINDS: readonly { kind: Kind; name: Text; spots: readonly (readonly [at: At, name: Text])[] }[] = [
  { kind: 'strip', name: 'Dải mép', spots: SIDES },
  { kind: 'half', name: 'Nửa màn hình', spots: SIDES },
  { kind: 'corner', name: 'Góc', spots: [['top-left', 'Trên trái'], ['top-right', 'Trên phải'], ['bottom-left', 'Dưới trái'], ['bottom-right', 'Dưới phải']] },
  { kind: 'full', name: 'Toàn màn hình', spots: [['all', 'Kín màn hình']] },
]

// In units of the office: an area; the wall with the board above the first row; one line of areas with a full bench.
const AREA = { w: 172, h: 86 }
const WALL = 50
const LINE = 188
// What a corner shows: the three rooms and five sessions.
const CORNER = { columns: 2, rows: 3, wide: 0.45, high: 0.66 }
// Device pixels for a unit. The usual one is as large on every screen, whatever its scale; four times a unit is as large as a picture gets.
const USUAL = 2
const LARGEST = 4
// So many areas a large window shows at least.
const SEEN = 6

export const usualZoom = (dpr: number) => Math.max(1, Math.round(USUAL * dpr))
// The scales above the usual one, the largest first. A dot is half a unit, so an odd one blurs it a little: that is only worth it where the next step down would be small.
const zoomsAbove = (dpr: number) => Array.from({ length: Math.max(0, Math.floor(LARGEST * dpr) - usualZoom(dpr)) }, (_, i) => Math.floor(LARGEST * dpr) - i).filter(zoom => zoom % 2 === 0 || zoom <= 3)
// One line of areas is for a low strip; anywhere else they stand in rows.
export const isLine = ({ kind, at }: Place) => kind === 'strip' && (at === 'top' || at === 'bottom')

// The largest scale at which the window still shows every session, and never fewer than SEEN areas. picture: in device pixels.
export function zoomIn(picture: Size, dpr: number, sessions: number): number {
  const areasAt = (zoom: number) => Math.floor(picture.w / zoom / AREA.w) * Math.floor((picture.h / zoom - WALL) / AREA.h)

  return zoomsAbove(dpr).find(zoom => areasAt(zoom) >= Math.max(SEEN, sessions + 1)) ?? usualZoom(dpr)
}

function cornerSize({ free, dpr, bar }: Desk): Size {
  const sizeAt = (zoom: number, rows: number) => ({ w: Math.ceil((CORNER.columns * AREA.w * zoom) / dpr), h: Math.ceil(((WALL + rows * AREA.h + 4) * zoom) / dpr) + bar })
  const large = zoomsAbove(dpr).map(zoom => sizeAt(zoom, CORNER.rows)).find(({ w, h }) => w <= free.w * CORNER.wide && h <= free.h * CORNER.high)
  // On a low screen a row less, so that it stays a corner.
  const usual = sizeAt(usualZoom(dpr), CORNER.rows)

  return large ?? (usual.h <= free.h * 0.75 ? usual : sizeAt(usualZoom(dpr), CORNER.rows - 1))
}

export const stripWidth = (dpr: number) => Math.ceil((AREA.w * usualZoom(dpr)) / dpr)
export const stripHeight = ({ dpr, bar }: Desk) => Math.ceil((LINE * usualZoom(dpr)) / dpr) + bar

// The place in the free part of the screen, which begins at 0, 0.
export function boxFor({ kind, at }: Place, desk: Desk): Box {
  const { free } = desk
  const size =
    kind === 'full' ? free
    : kind === 'corner' ? cornerSize(desk)
    : at === 'left' || at === 'right' ? { w: kind === 'half' ? Math.floor(free.w / 2) : stripWidth(desk.dpr), h: free.h }
    : { w: free.w, h: kind === 'half' ? Math.floor(free.h / 2) : stripHeight(desk) }
  const [w, h] = [Math.min(size.w, free.w), Math.min(size.h, free.h)]

  return { w, h, x: at.endsWith('right') ? free.w - w : 0, y: at.startsWith('bottom') ? free.h - h : 0 }
}

// How the page tells the helper (frame.ps1) the place: a letter for each, small for a strip and large for a half, and what it cannot know by itself.
const CORNERS: readonly At[] = ['top-left', 'top-right', 'bottom-left', 'bottom-right']
export function codeFor(place: Place, desk: Desk): string {
  const { kind, at } = place
  const letter = at.charAt(0)
  if (kind === 'full') return 'f'
  if (kind === 'half') return letter.toUpperCase()
  const { w, h } = boxFor(place, desk)

  return kind === 'corner' ? `c${CORNERS.indexOf(at)}x${w}x${h}` : `${letter}${letter === 'l' || letter === 'r' ? w : h}`
}

// The same kind of place that lies nearest to where the window is. x, y: its middle, from 0 to 1 over the screen.
export function nearestTo({ kind, at }: Place, { x, y }: { x: number; y: number }): Place {
  const [side, edge] = [x < 0.5 ? 'left' : 'right', y < 0.5 ? 'top' : 'bottom'] as const
  if (kind === 'full') return { kind, at }
  if (kind === 'corner') return { kind, at: `${edge}-${side}` }

  return { kind, at: at === 'left' || at === 'right' ? side : edge }
}

// The helper takes its strip of the screen away from the free part, so a half can be as large as what is left.
export function isThere(place: Place, inner: Size, desk: Desk): boolean {
  const { w, h } = boxFor(place, desk)
  const isNear = (a: number, b: number) => Math.abs(a - b) < 3
  const { free } = desk

  return (isNear(inner.w, w) || (place.kind === 'half' && isNear(inner.w, free.w))) && (isNear(inner.h, h) || (place.kind === 'half' && isNear(inner.h, free.h)))
}

const isPlace = (one: unknown): one is Place => KINDS.some(({ kind, spots }) => typeof one === 'object' && one !== null && 'kind' in one && 'at' in one && one.kind === kind && spots.some(([at]) => at === one.at))

// What was kept, also from the time when the window had a list of sizes. middle: where the window is now.
export function readPlace(kept: { place?: unknown; size?: unknown }, middle: { x: number; y: number }): Place {
  if (isPlace(kept.place)) return kept.place
  if (kept.size === 'edge') return nearestTo({ kind: 'strip', at: 'bottom' }, middle)
  if (kept.size === 'two' || kept.size === 'three' || kept.size === 'big') return nearestTo({ kind: 'corner', at: 'top-right' }, middle)

  return nearestTo({ kind: 'strip', at: 'right' }, middle)
}
