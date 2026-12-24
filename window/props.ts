import type { Fair } from './fair'
import { KITS } from './kits'
import { scene } from './scene'
import type { Season } from './season'
import { CORNER } from './solids'
import type { Ground } from './solids'
import { POD, deskOf, needOf, turned } from './world'
import type { Bay, Spot } from './world'

// What the person can click: it shakes, and a plant loses leaves. x: the middle, base: the floor under it.
// leaves: their colours; spread: how far before the plant they come down, also on the furniture there.
export type Prop = { id: string; x: number; half: number; base: number; tall: number; leaves?: readonly string[]; spread: number }
export type Leaf = Spot & { id: number; from: number; phase: number; floorY: number; front: number; age: number; lies: number; color: string }

export const FOOT = -12
// The width and height of what stands along the walls, in dots: two for each unit.
export const STANDS = { plant: [36, 46], cooler: [26, 52], shelf: [46, 56], coffee: [72, 64], door: [48, 68], windows: [86, 56], clock: [28, 28], frames: [50, 30] } as const
export type StandName = keyof typeof STANDS
type Standing = readonly [name: StandName, x: number, base: number]

// What stands at the wall of the hall, for each width of an area, and below the last row.
export const alongWall = (turn: number): readonly Standing[] =>
  turn === 0
    ? [['door', 18, FOOT], ['windows', 57, FOOT - 9], ['coffee', 149, FOOT + 5]]
    : turn % 2 === 0
      ? [['plant', 12, FOOT + 4], ['windows', 50, FOOT - 9], ['frames', 92, FOOT - 17], ['shelf', 124, FOOT + 3], ['cooler', 152, FOOT + 4]]
      : [['shelf', 18, FOOT + 3], ['shelf', 42, FOOT + 3], ['windows', 88, FOOT - 9], ['clock', 124, FOOT - 17], ['plant', 154, FOOT + 4]]
export const IN_LOUNGE: readonly Standing[] = [['plant', 22, 47], ['shelf', 43, 46], ['shelf', 67, 46], ['plant', 88, 47]]
// Which of them makes room for the tree of a feast.
export const TREE = 3
export const SPARE: readonly Standing[] = [['plant', 60, 0], ['plant', 112, 0], ['shelf', 86, 0]]
export const idOf = (place: string, [name, x]: Standing) => `${place}/${name}:${x}`

const GREENS = ['#5aa85f', '#7cc47a', '#3f8450']
// The trees that come with a feast: a fir, and a peach tree in bloom.
const FEAST_TREES: Record<Season, Partial<Prop>> = {
  noel: { half: 13, tall: 40, leaves: ['#4f7d5b', '#6b9a74', '#3d6347'] },
  tet: { half: 13, tall: 40, leaves: ['#efc3c6', '#e2a5ad', '#d18f9c'] },
  halloween: { half: 13, tall: 40, leaves: ['#c98544', '#a9603c', '#8a5a34'] },
  trungthu: { half: 13, tall: 40, leaves: ['#7f9a5c', '#a9b06a', '#5f7d4c'] },
  valentine: { half: 13, tall: 40, leaves: ['#e79aa8', '#d9707f', '#f3c6cd'] },
}
export const LIES = 5
const FALL = 17

const standing = (place: string, dx: number, dy: number, one: Standing): Prop => {
  const [name, x, base] = one
  const [w, h] = STANDS[name]

  return { id: idOf(place, one), x: dx + x, half: w / 4, base: dy + base, tall: h / 2, spread: base < 0 ? 4 : 12, ...(name === 'plant' && { leaves: GREENS }) }
}

function inBay(bay: Bay, height: number): Prop[] {
  const { built, kit, room, spot } = bay
  const at = (part: string, x: number, half: number, base: number, tall: number, leaves?: readonly string[]): Prop => ({ id: `${bay.id}/${part}`, x: spot.x + turned(bay, x), half, base: spot.y + base, tall, spread: 78 - base, ...(leaves && { leaves }) })
  const props = room.racks.map((_, i) => at(`rack:${i}`, CORNER.x - i * CORNER.step, 7, 51, 25))
  if (built.has('rug')) {
    const { leaves = {} } = KITS[kit]!
    props.push(at('sofa', 142, 23, 77, 31), at('side', 109, 8, 47, 22, leaves.side))
    if (room.racks.length === 0) props.push(at('corner', CORNER.x, 10, 51, 30, leaves.corner))
    if (height - needOf(bay) > 44) props.push(...SPARE.map(one => standing(`${bay.id}/spare`, spot.x, spot.y + height - 8, one)))
  }
  if (built.has('chair')) props.push(at('advisor', 92, 12, 76, 33), at('lamp', 110, 6, 75, 27))
  if (built.has('desk')) props.push(at('desk', 44, 18, 70, 30))
  for (const item of built) if (item.startsWith('desk:')) props.push(at(item, deskOf(Number(item.slice(5))).x, 18, deskOf(Number(item.slice(5))).base, 30))

  return props
}

export function propsOf(bays: readonly Bay[], { rows, from, to, end }: Ground, fair: Fair | null = null): Prop[] {
  const { season } = scene()
  const props = bays.filter(bay => !bay.isLeaving).flatMap(bay => inBay(bay, rows[bay.row]?.height ?? 0))
  for (let turn = Math.floor(from / POD); turn * POD < to; turn += 1) props.push(...alongWall(turn).map(one => standing(`wall/${turn}`, turn * POD, 0, one)))
  for (let x = Math.floor(from / POD) * POD; x < to; x += POD) {
    props.push(...IN_LOUNGE.map((one, i) => ({ ...standing(`lounge/${x}`, x, end, one), ...(i === TREE && season !== null && FEAST_TREES[season]) })))
    props.push({ id: `lounge/${x}/sofa`, x: x + 142, half: 23, base: end + 60, tall: 31, spread: 0 })
    for (const at of [52, 92]) props.push({ id: `lounge/${x}/table:${at}`, x: x + at, half: 18, base: end + 98, tall: 34, spread: 0 })
  }

  for (const { id, x, base, half, tall } of fair?.items ?? []) props.push({ id, x, base, half, tall, spread: 0 })
  for (const { id, x, base, half, tall } of fair?.wares ?? []) props.push({ id: `ware/${id}`, x, base, half, tall, spread: 0 })
  fair?.dances.forEach(({ x, y }, i) => props.push({ id: `fair/dance:${i}`, x, base: y + 27, half: 33, tall: 0, spread: 0 }))

  return props
}

// The thing in front wins, because that is the one the person sees there.
export const propAt = (props: readonly Prop[], { x, y }: Spot): Prop | undefined =>
  props.filter(one => Math.abs(x - one.x) <= one.half && y <= one.base + 1 && y >= one.base - one.tall).sort((a, b) => a.base - b.base).at(-1)

export const SHAKE = 0.4
const MOVES = [1, -1, 1, -0.5, 0.5, -0.5, 0.5, 0]
const shaken = new Map<string, number>()
export const shake = (id: string, time: number) => void shaken.set(id, time)

// How far to the side a thing is while it shakes.
export function swayOf(id: string, time: number): number {
  const age = time - (shaken.get(id) ?? -Infinity)

  return age >= 0 && age < SHAKE ? MOVES[Math.floor((age / SHAKE) * MOVES.length)]! : 0
}

export const isShaking = (time: number) => [...shaken.values()].some(at => time - at < SHAKE)

let count = 0
export function leavesOf({ x, half, base, tall, leaves, spread }: Prop, roll: () => number = Math.random): Leaf[] {
  if (leaves === undefined) return []

  return Array.from({ length: 8 + Math.floor(roll() * 5) }, () => {
    count += 1
    const from = x + (roll() * 2 - 1) * (half + 3)

    return { id: count, from, x: from, y: base - tall * (0.4 + roll() * 0.55), phase: roll() * 6, floorY: base + 1 + roll() * (spread - 1), front: base + spread, age: 0, lies: 0, color: leaves[Math.floor(roll() * leaves.length)]! }
  })
}

// They sway on the way down, lie on the floor for a while and are gone.
export const fall = (leaves: readonly Leaf[], seconds: number): Leaf[] =>
  leaves
    .map(leaf => {
      if (leaf.y >= leaf.floorY) return { ...leaf, lies: leaf.lies + seconds }
      const age = leaf.age + seconds

      return { ...leaf, age, x: leaf.from + Math.sin(age * 5 + leaf.phase) * 3, y: Math.min(leaf.floorY, leaf.y + FALL * seconds) }
    })
    .filter(leaf => leaf.lies < LIES)
