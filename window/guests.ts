import { RARE } from '../hooks/people/rare'
import type { RareId } from '../hooks/people/rare'
import { ROLES, personOf } from '../hooks/people/roll'
import { APART as SPACE, pairActs, pickPair, soloAct } from './acts'
import type { Act, Pair } from './acts'
import type { Fair, FairLane } from './fair'
import type { Emote } from './fx'
import type { Season } from './season'
import { around, isBlocked } from './solids'
import type { Box, Seat } from './solids'
import { useAt } from './uses'
import type { Use } from './uses'
import { DAZE, POD } from './world'
import type { Mode, Row, Spot } from './world'

// People who only stroll through the office. They never sit at a desk, and nothing hangs over their heads, so nobody takes them for an agent.
export type Point = { lane: number; x: number; dy: number }
export type Guest = {
  id: string
  look: number
  tint: number
  x: number
  y: number
  at: Point
  path: Point[]
  pace: number
  rest: number
  // Infinity: in the hand of the person.
  pause: number
  stay: number
  chat: string | null
  duty: { id: string; mode: Mode } | null
  isFacingLeft: boolean
  isSitting: boolean
  isLeaving: boolean
  // Where the person put them down to sit for a while.
  seat: Seat | null
  // What they are at now, and what they walk to.
  act: Act | null
  wish: Wish | null
  rare: RareId | null
  // The boss and the courier come for an event, which leads them: see events.ts.
  part: 'boss' | 'courier' | null
}
export type Wish = { pair: Pair } | { use: string; place: number } | { act: Act } | { seat: string }
// An area where something is on: a finished task is danced, a question to the person is carried around. at: where Claude is.
export type Call = { id: string; mode: Mode; lane: number; from: number; to: number; at: number }
// from, to: how far the floor goes sideways; end: where the shared floor below the last row begins.
// crowd: how full it is, 1 as usual. isWild: whether they do more with each other than chat.
// solids: what they walk round; seats: where the person can put them.
// shut: where a block of rooms closes the openings of the first partition.
// isTaken: before the files, Claude's desk, the advisor and Claude's place on the sofa people only pass.
export type Floor = { rows: readonly Row[]; from: number; to: number; end: number; calls: readonly Call[]; isTaken: (lane: number, x: number) => boolean; solids: readonly Box[]; seats: readonly Seat[]; crowd: number; uses: readonly Use[]; season: Season | null; isNight: boolean; isWild: boolean; shut?: { from: number; to: number }; fair?: Fair | null }

export const WALL = -1
export const STRIP = -7
const BENCHES = 120
// The two lanes of the shared floor: before the shelves and the sofa, and before the tables.
const LOUNGE = 64
const OPEN = 110
export const SEAT = -11
const APART = 14
export const DOOR = 18
export const EXIT: Point = { lane: WALL, x: DOOR, dy: -5 }
// The floor behind a partition ends this far above the place where it stands, and the floor before it begins this far below.
const SCREEN = { behind: 2, middle: 11, before: 24 }
// Where they stop, in one width of an area. In the lane of a row they stop wherever it is free.
const STOPS = { wall: [44, 64, 100, 122, 146], lounge: [14, 40, 58, 74, 98, 116], open: [24, 72, 112, 140] }
const SOFA = [133, 150]
const CROWD = { wall: 2, row: 2.4, busy: 2, lounge: 4.4, open: 1.5, fair: 1.5, most: 56 }
// How often somebody stays in the lane where he is.
const HOMELY = 0.6
const CREW: Record<Mode, number> = { dance: 4, run: 1, stand: 1 }
const HURRY = 62
const PARTS = 34

type Dice = () => number
const oneOf = <T>(roll: Dice, list: readonly T[]): T => list[Math.floor(roll() * list.length)]!

const lounge = ({ rows }: Floor) => rows.length
const lanesOf = (floor: Floor) => [WALL, ...floor.rows.map((_, i) => i), lounge(floor), lounge(floor) + 1]
// The fair has lanes of its own, which follow its path: see fair.ts. Their numbers stay the same when rows come and go.
const FAIR = 1000
const fairLane = (floor: Floor, lane: number): FairLane | undefined => floor.fair?.lanes[lane - FAIR]
const fairLanes = (floor: Floor) => (floor.fair?.lanes ?? []).map((_, i) => FAIR + i)
const isAtFair = (floor: Floor, { at }: Guest) => fairLane(floor, at.lane) !== undefined

export function heightOf(floor: Floor, lane: number): number {
  if (lane === WALL) return STRIP
  const row = floor.rows[lane]
  if (row === undefined) return fairLane(floor, lane)?.y ?? floor.end + (lane === lounge(floor) ? LOUNGE : OPEN)

  return row.y + (row.height < BENCHES ? 82 : 94)
}

const isRow = (floor: Floor, lane: number) => lane >= 0 && lane < lounge(floor)
const stopOf = (floor: Floor, lane: number, roll: Dice) =>
  isRow(floor, lane) ? 8 + Math.floor(roll() * 40) * 4 : oneOf(roll, lane === WALL ? STOPS.wall : lane === lounge(floor) ? STOPS.lounge : STOPS.open)

const isInTheWay = (floor: Floor, { lane, x }: Point) => isRow(floor, lane) && floor.isTaken(lane, x)

export function crowdFor(floor: Floor): number {
  const wide = (floor.to - floor.from) / POD
  const inRows = floor.rows.reduce((sum, row) => sum + (row.height < BENCHES ? CROWD.row : CROWD.busy), 0)

  return Math.round(Math.min(CROWD.most, wide * (CROWD.wall + inRows + CROWD.lounge + CROWD.open) + fairLanes(floor).length * CROWD.fair) * floor.crowd)
}

// People change lanes only in the openings between two partitions. An opening is narrow: they go through the middle of it, also at the edge of the window.
function openingFor(floor: Floor, from: number, to: number): number {
  const first = Math.ceil(floor.from / POD)
  const all = Array.from({ length: Math.max(1, Math.floor(floor.to / POD) - first + 1) }, (_, i) => (first + i) * POD)
  const { shut } = floor
  const open = all.filter(x => shut === undefined || x <= shut.from || x >= shut.to)

  return (open.length > 0 ? open : all).sort((a, b) => Math.abs(a - from) + Math.abs(a - to) - Math.abs(b - from) - Math.abs(b - to))[0]!
}

const spotOn = (floor: Floor, { lane, x, dy }: Point): Spot => ({ x, y: heightOf(floor, lane) + dy })
export const pointAt = (floor: Floor, { x, y }: Spot): Point => { const { lane } = landingOf(floor, y, 0, x); return { lane, x, dy: y - heightOf(floor, lane) } }

// Puts the ways round things between the points of a route. To a seat and from it they go straight.
function clearOf(floor: Floor, start: Spot, route: readonly Point[], isUp = false): Point[] {
  let from = start
  let isStraight = isUp

  return route.flatMap(point => {
    const to = spotOn(floor, point)
    const isSeat = point.dy === SEAT && !isRow(floor, point.lane)
    const way = isStraight || isSeat ? [to] : around(from, to, floor.solids)
    from = to
    isStraight = false

    return [...way.slice(0, -1).map(({ x, y }) => ({ lane: point.lane, x, dy: y - heightOf(floor, point.lane) })), point]
  })
}

function lanesFrom(floor: Floor, from: Point, to: Point): Point[] {
  const start = from.dy === SEAT ? [{ ...from, dy: 0 }] : []
  const end = to.dy === SEAT ? [{ ...to, dy: 0 }, to] : [to]
  if (from.lane === to.lane) return [...start, ...end]
  const [up, down] = [wayUp(floor, from.lane), wayUp(floor, to.lane).reverse()]
  // Between two lanes of one path they take only the part that lies between.
  const [on, back] = [down.findIndex(one => one.lane === from.lane), up.findIndex(one => one.lane === to.lane)]
  if (on >= 0) return [...start, ...down.slice(on), ...end]
  if (back >= 0) return [...start, ...up.slice(0, back + 1), ...end]
  const [a, b] = [up.at(-1) ?? from, down[0] ?? to]
  const x = openingFor(floor, a.x, b.x)

  return [...start, ...up, ...(a.lane === b.lane ? [] : [{ lane: a.lane, x, dy: 0 }, { lane: b.lane, x, dy: 0 }]), ...down, ...end]
}
// Along the path of the fair, from a lane of it up to the floor before the tables.
function wayUp(floor: Floor, lane: number): Point[] {
  const own = fairLane(floor, lane)
  if (own === undefined) return []
  const above = fairLanes(floor).filter(one => one <= lane && fairLane(floor, one)!.column === own.column).reverse()

  return [...above.map(one => ({ lane: one, x: fairLane(floor, one)!.via, dy: 0 })), { lane: lounge(floor) + 1, x: fairLane(floor, above.at(-1)!)!.via, dy: 0 }]
}
const routeOf = (floor: Floor, from: Point, to: Point): Point[] => clearOf(floor, spotOn(floor, from), lanesFrom(floor, from, to), from.dy === SEAT)

// Where somebody who is let go at this height comes down: behind a partition or before it, whichever is nearer, never on top of it.
// x: tells the column of the fair, where every column has its own lanes.
export function landingOf(floor: Floor, y: number, drop = 0, x = 0): { lane: number; y: number } {
  const screens = [...floor.rows.map(row => row.y), floor.end]
  const lane = screens.findLastIndex(at => y > at + SCREEN.middle)
  const [top, low] = [lane < 0 ? STRIP : screens[lane]! + SCREEN.before, (screens[lane + 1] ?? floor.fair?.low ?? Infinity) - SCREEN.behind]
  const down = Math.max(top, Math.min(low, y + drop))
  if (floor.fair && down > floor.fair.top) {
    const { lanes, left } = floor.fair
    const column = Math.max(0, Math.min(lanes.at(-1)!.column, Math.floor((x - left) / POD)))
    const [near] = fairLanes(floor).filter(one => fairLane(floor, one)!.column === column).sort((a, b) => Math.abs(heightOf(floor, a) - down) - Math.abs(heightOf(floor, b) - down))

    return { lane: near!, y: down }
  }
  const isLower = lane === lounge(floor) && down > floor.end + (LOUNGE + OPEN) / 2

  return { lane: isLower ? lane + 1 : lane, y: down }
}

// From any place on the floor first to its lane, then by the openings.
function pathFrom(floor: Floor, spot: Spot, to: Point): Point[] {
  const at = { lane: landingOf(floor, spot.y, 0, spot.x).lane, x: spot.x, dy: 0 }

  // At the fair straight to the path: a booth may stand between them and the height of the lane.
  return clearOf(floor, spot, [...(fairLane(floor, at.lane) ? [] : [at]), ...lanesFrom(floor, at, to)])
}
// From where somebody is through all these places, by the lanes and round what stands in the way.
export function routeTo(floor: Floor, { x, y }: Spot, stops: readonly Point[]): Point[] {
  let from: Spot = { x, y }

  return stops.flatMap(stop => {
    const way = pathFrom(floor, from, stop)
    from = spotOn(floor, stop)

    return way
  })
}
export const wayTo = (floor: Floor, spot: Spot, to: Spot): Spot[] => wayBack(floor, spot, pointAt(floor, to))
export const wayBack = (floor: Floor, spot: Spot, to: Point): Spot[] => pathFrom(floor, spot, to).map(point => spotOn(floor, point))

const isTaken = (guests: readonly Guest[], point: Point) =>
  guests.some(one => { const goal = one.path.at(-1) ?? one.at; return goal.lane === point.lane && Math.abs(goal.x - point.x) < APART })

function freeStop(floor: Floor, guests: readonly Guest[], roll: Dice, home?: number): Point {
  const columns = Math.max(1, Math.ceil((floor.to - floor.from) / POD))
  let point: Point = { lane: WALL, x: DOOR, dy: 0 }
  for (let i = 0; i < 12; i += 1) {
    const lane = home !== undefined && i < 6 && roll() < HOMELY ? home : oneOf(roll, [...lanesOf(floor), ...fairLanes(floor)])
    const fair = fairLane(floor, lane)
    const column = Math.floor(floor.from / POD) + Math.floor(roll() * (columns + 1))
    const isSeat = lane === lounge(floor) && roll() < 0.3
    point = { lane, x: fair ? oneOf(roll, fair.stops) : column * POD + (isSeat ? oneOf(roll, SOFA) : stopOf(floor, lane, roll)), dy: isSeat ? SEAT : lane === WALL ? Math.round(roll() * 3) : Math.round(roll() * 4) - 2 }
    if (point.x > floor.from + 6 && point.x < floor.to - 6 && !isTaken(guests, point) && !isInTheWay(floor, point)) break
  }

  return point
}

const RARELY = 0.035
const NEAR = { x: 22, y: 14 }
// Now and then somebody special comes in, one at a time, and only when their time is.
function rareFor({ season, isNight }: Floor, guests: readonly Guest[], roll: Dice): RareId | null {
  if (roll() > RARELY || guests.some(one => one.rare !== null)) return null
  const able = RARE.filter(({ when }) => when === 'any' || (when === 'night' ? isNight : when === season))
  let at = roll() * able.reduce((sum, { odds }) => sum + odds, 0)

  return able.find(({ odds }) => (at -= odds) < 0)?.id ?? null
}

let count = 0
function newGuest(floor: Floor, guests: readonly Guest[], at: Point, roll: Dice): Guest {
  count += 1
  const id = `guest-${count}`
  const look = Math.floor(roll() * (ROLES.length - 1))
  // Two alike beside each other would look like a mistake.
  const kinds = guests.map(one => personOf('hall', one).kind)
  let tint = Math.floor(roll() * 1000)
  for (let i = 0; i < 20 && kinds.includes(personOf('hall', { id, look, tint }).kind); i += 1) tint += 1

  return {
    id, look, tint, at, x: at.x, y: heightOf(floor, at.lane) + at.dy, path: [], pace: 17 + roll() * 12, rest: roll() * 6, pause: 0, stay: 50 + roll() * 130,
    chat: null, duty: null, isFacingLeft: roll() < 0.5, isSitting: at.dy === SEAT, isLeaving: false, seat: null,
    act: null, wish: null, rare: rareFor(floor, guests, roll), part: null,
  }
}

// Somebody who comes for an event. The event tells them where to go.
export function castGuest(part: NonNullable<Guest['part']>, floor: Floor, at: Point): Guest {
  return { ...newGuest(floor, [], at, () => 0.5), part, rare: null, rest: 0, stay: Infinity }
}

// In and out: by the door in the wall, or past the edge of the window.
function wayOut(floor: Floor, roll: Dice): Point {
  if (roll() < 0.4) return { lane: WALL, x: DOOR, dy: -5 }
  const lane = oneOf(roll, lanesOf(floor))

  return { lane, x: roll() < 0.5 ? floor.from - 16 : floor.to + 16, dy: 0 }
}

const isFree = (one: Guest) => one.path.length === 0 && one.chat === null && one.duty === null && one.act === null && one.wish === null && one.part === null && one.pause <= 0 && !one.isSitting && !one.isLeaving
// Which place of a thing somebody has, or goes to.
const placeOf = ({ act, wish }: Guest, id: string) => (act?.prop === id ? act.place : wish !== null && 'use' in wish && wish.use === id ? wish.place : -1)

// Goes and stands beside somebody, for something that takes two.
function meet(guest: Guest, friend: Guest, guests: readonly Guest[], floor: Floor, pair: Pair, start?: Spot): boolean {
  const space = SPACE[pair]
  const side = [guest.x < friend.x ? -1 : 1, guest.x < friend.x ? 1 : -1].find(one => {
    const beside = { ...friend.at, x: friend.at.x + one * space }

    return beside.x > floor.from + 6 && beside.x < floor.to - 6 && !isInTheWay(floor, beside) && !isBlocked(floor.solids, spotOn(floor, beside)) && !isTaken(guests.filter(other => other !== guest && other !== friend), beside)
  })
  if (side === undefined) return false
  const beside = { ...friend.at, x: friend.at.x + side * space }
  Object.assign(guest, { chat: friend.id, wish: { pair }, path: start ? pathFrom(floor, start, beside) : routeOf(floor, guest.at, beside) })
  friend.chat = guest.id

  return true
}

function goUse(guest: Guest, guests: readonly Guest[], floor: Floor, use: Use, start?: Spot): boolean {
  const taken = guests.filter(one => one !== guest).map(one => placeOf(one, use.id))
  const place = use.places.findIndex((_, i) => !taken.includes(i))
  if (place === -1) return false
  const goal = pointAt(floor, use.places[place]!)
  Object.assign(guest, { wish: { use: use.id, place }, path: pathFrom(floor, start ?? spotOn(floor, guest.at), goal) })

  return true
}

// The fair is long: who always goes to the other end of it is only on the way.
const CLOSE = 7
const nearest = <T>(list: readonly T[], { x, y }: Spot, spotOf: (one: T) => Spot): T[] => {
  const far = (one: T) => Math.hypot(spotOf(one).x - x, spotOf(one).y - y)

  return [...list].sort((a, b) => far(a) - far(b)).slice(0, CLOSE)
}

// To a free stool of the fair.
function goSit(guest: Guest, guests: readonly Guest[], floor: Floor, roll: Dice): boolean {
  const free = (floor.fair?.seats ?? []).filter(({ id }) => !guests.some(one => one.seat?.id === id || (one.wish !== null && 'seat' in one.wish && one.wish.seat === id)))
  if (free.length === 0) return false
  const seat = oneOf(roll, nearest(free, guest, one => one))
  Object.assign(guest, { wish: { seat: seat.id }, path: pathFrom(floor, spotOn(floor, guest.at), pointAt(floor, seat.out)) })

  return true
}

// How often they look for company, for a seat and for a thing to play with; for the rest they stroll on. To the fair they came to play.
const WISHES = { office: { friend: 0.35, seat: 0, use: 0.25 }, fair: { friend: 0.18, seat: 0.17, use: 0.55 } }
const STAYS = 0.85
const AT_TABLE: readonly Emote[] = ['coffee', 'laugh', 'talk', 'pizza']
function decide(guest: Guest, guests: readonly Guest[], floor: Floor, roll: Dice) {
  Object.assign(guest, { chat: null, wish: null })
  const what = roll()
  const isThere = isAtFair(floor, guest)
  const wishes = WISHES[isThere ? 'fair' : 'office']
  const others = guests.filter(one => one !== guest && isFree(one))
  const friend = what < wishes.friend ? others.find(one => isAtFair(floor, one) === isThere) : undefined
  if (friend && meet(guest, friend, guests, floor, pickPair(roll, floor.isWild, floor.season))) return
  if (what > wishes.friend && what < wishes.friend + wishes.seat && goSit(guest, guests, floor, roll)) return
  if (what > 1 - wishes.use && floor.uses.length > 0) {
    const near = floor.uses.filter(({ prop }) => prop.base > (floor.fair?.top ?? Infinity) === isThere)
    const use = oneOf(roll, near.length > 0 && roll() < STAYS ? (isThere ? nearest(near, guest, ({ prop }) => ({ x: prop.x, y: prop.base })) : near) : floor.uses)
    if (goUse(guest, guests, floor, use)) {
      // A table wants two, a dance more, and what is played there is worth a look.
      const free = others.sort((a, b) => Math.hypot(a.x - use.prop.x, a.y - use.prop.base) - Math.hypot(b.x - use.prop.x, b.y - use.prop.base))
      for (const { isWatching } of use.places.slice(1)) if (free.length > 0 && !(isWatching && roll() < 0.4)) goUse(free.shift()!, guests, floor, use)

      return
    }
  }
  guest.path = routeOf(floor, guest.at, freeStop(floor, guests.filter(one => one !== guest), roll, guest.at.lane))
}

// They have arrived: now they do what they came for.
function begin(guest: Guest, guests: readonly Guest[], floor: Floor, roll: Dice) {
  const { wish } = guest
  if (wish === null) return
  if ('act' in wish) Object.assign(guest, { act: wish.act, wish: null })
  else if ('seat' in wish) {
    const seat = floor.seats.find(one => one.id === wish.seat)
    guest.wish = null
    if (seat === undefined || guests.some(one => one.seat?.id === seat.id)) return
    Object.assign(guest, { x: seat.x, y: seat.y, at: pointAt(floor, seat), rest: 14 + roll() * 16, isSitting: true, seat, act: roll() < 0.6 ? soloAct('use', 5 + roll() * 4, { emote: oneOf(roll, AT_TABLE) }) : null })
  }
  else if ('use' in wish) {
    const use = floor.uses.find(one => one.id === wish.use)
    const place = use?.places[wish.place]
    guest.wish = null
    if (use === undefined || place === undefined) return
    guest.isFacingLeft = place.isFacingLeft
    const more = place.isWatching ? { emote: oneOf(roll, ['laugh', 'star'] as const) } : { emote: use.emote, load: use.load, held: use.held }
    guest.act = { ...soloAct('use', (!place.isWatching && use.lasts) || (isAtFair(floor, guest) ? 12 : 6) + roll() * (isAtFair(floor, guest) ? 14 : 7), { ...more, prop: use.id, place: wish.place, role: wish.place % 2 === 0 ? 0 : 1 }), ...(use.isDance && { what: 'dance' }) }
  } else {
    const friend = guests.find(one => one.id === guest.chat && one.chat === guest.id)
    if (friend === undefined) return void (guest.wish = null)
    if (friend.path.length > 0 || friend.act !== null) return
    const [mine, others] = pairActs(wish.pair, [guest.id, friend.id], friend.x - guest.x, roll)
    Object.assign(guest, { act: mine, wish: null, isFacingLeft: mine.gap < 0 })
    Object.assign(friend, { act: others, wish: null, isFacingLeft: others.gap < 0 })
  }
}

function act(guest: Guest, guests: readonly Guest[], floor: Floor, seconds: number, roll: Dice) {
  const now = { ...guest.act!, age: guest.act!.age + seconds }
  const isAlone = now.with !== null && !guests.some(one => one.id === now.with && one.act?.with === guest.id)
  if (now.age >= now.lasts || isAlone) return void Object.assign(guest, { act: null, chat: null, rest: 0.5 + roll() * 2 })
  guest.act = now
  // A row that grows for new desks moves whatever is below it, and them too.
  if (guest.seat === null && guest.path.length === 0) guest.y = heightOf(floor, guest.at.lane) + guest.at.dy
  if (now.with !== null) guest.isFacingLeft = now.gap < 0
}

function walk(guest: Guest, floor: Floor, seconds: number, pace = guest.pace) {
  let left = pace * seconds
  while (left > 0 && guest.path.length > 0) {
    const [next] = guest.path as [Point, ...Point[]]
    const goal = { x: next.x, y: heightOf(floor, next.lane) + next.dy }
    const far = Math.hypot(goal.x - guest.x, goal.y - guest.y)
    if (Math.abs(goal.x - guest.x) > 0.5) guest.isFacingLeft = goal.x < guest.x
    if (far > left) {
      guest.x += ((goal.x - guest.x) / far) * left
      guest.y += ((goal.y - guest.y) / far) * left

      return
    }
    guest.x = goal.x
    guest.y = goal.y
    guest.at = next
    guest.path.shift()
    left -= far
  }
}

// The people nearest to an area join in when something is on there, and stroll on when it is over.
function enlist(all: readonly Guest[], floor: Floor) {
  for (const guest of all) {
    const call = floor.calls.find(one => one.id === guest.duty?.id)
    if (guest.duty !== null && call === undefined) Object.assign(guest, { duty: null, path: [], rest: 0 })
    if (guest.duty !== null && call !== undefined && guest.duty.mode !== call.mode) Object.assign(guest, { duty: { id: call.id, mode: call.mode }, path: [] })
  }
  for (const { id, mode, lane, at } of floor.calls) {
    const far = (one: Guest) => Math.hypot(one.x - at, one.y - heightOf(floor, lane))
    const free = all.filter(one => one.duty === null && one.seat === null && one.part === null && !one.isLeaving).sort((a, b) => far(a) - far(b))
    const missing = CREW[mode] - all.filter(one => one.duty?.id === id).length
    for (const guest of free.slice(0, Math.max(0, missing))) Object.assign(guest, { duty: { id, mode }, chat: null, act: null, wish: null, isSitting: false, path: [] })
  }
}

// The runner goes from end to end of the lane; the others take the free places nearest to Claude.
// At a party nobody works, so the whole floor is free but for the place in front of Claude.
function serve(guest: Guest, all: readonly Guest[], floor: Floor): Point {
  const { mode, id } = guest.duty!
  const { lane, from, to, at } = floor.calls.find(one => one.id === id)!
  const place = all.filter(one => one.duty?.id === id).indexOf(guest)
  if (mode === 'run') {
    const [left, right] = [from + 12, to - 12]

    return { lane, x: Math.abs(guest.x - left) > Math.abs(guest.x - right) ? left : right, dy: 0 }
  }
  const free = Array.from({ length: Math.floor((to - from) / APART) }, (_, i) => from + 8 + i * APART).filter(x => (mode === 'dance' ? Math.abs(x - at) > APART : !floor.isTaken(lane, x))).sort((a, b) => Math.abs(a - at) - Math.abs(b - at))

  return { lane, x: free[place % free.length] ?? at, dy: place % 2 === 0 ? 0 : -3 }
}

// The boss and the courier who are on their way out stay so, for nothing else leads them any more.
export const liftGuest = (guest: Guest) => void Object.assign(guest, { pause: Infinity, path: [], chat: null, act: null, wish: null, isSitting: false, isLeaving: guest.part !== null && guest.isLeaving, seat: null })

export function dropGuest(guest: Guest, guests: readonly Guest[], floor: Floor, spot: Spot, roll: Dice = Math.random, seat: Seat | null = null) {
  if (guest.part !== null) {
    const at = pointAt(floor, spot)
    // The event that they came for sends them on.
    Object.assign(guest, spot, { at, path: guest.isLeaving ? pathFrom(floor, spot, EXIT) : [], pause: DAZE })

    return
  }
  if (seat !== null) {
    Object.assign(guest, { x: seat.x, y: seat.y, at: pointAt(floor, seat), path: [], pause: 0, rest: 12 + roll() * 8, isSitting: true, duty: null, seat })

    return
  }
  const at: Point = { lane: landingOf(floor, spot.y, 0, spot.x).lane, x: spot.x, dy: 0 }
  const others = guests.filter(one => one !== guest)
  if (guest.duty === null) {
    Object.assign(guest, spot, { at, pause: DAZE })
    const use = useAt(floor.uses, spot)
    if (use && goUse(guest, guests, floor, use, spot)) return
    // Put down beside somebody, the two have something to do with each other at once.
    const friend = others.filter(one => isFree(one) && Math.abs(one.x - spot.x) < NEAR.x && Math.abs(one.y - spot.y) < NEAR.y).sort((a, b) => Math.abs(a.x - spot.x) - Math.abs(b.x - spot.x))[0]
    if (friend && meet(guest, friend, guests, floor, pickPair(roll, floor.isWild, floor.season), spot)) return
  }
  Object.assign(guest, spot, { at, path: guest.duty === null ? pathFrom(floor, spot, freeStop(floor, others, roll, at.lane)) : clearOf(floor, spot, [at]), pause: DAZE })
}

// Up from the seat, when the time is over or somebody of the area comes for it.
function getUp(guest: Guest, guests: readonly Guest[], floor: Floor, roll: Dice) {
  const out = pointAt(floor, guest.seat!.out)
  const goal = freeStop(floor, guests.filter(one => one !== guest), roll, out.lane)
  Object.assign(guest, { seat: null, isSitting: false, path: [out, ...pathFrom(floor, guest.seat!.out, goal)] })
}

// For who wants less motion: there at once.
export function settleGuest(guest: Guest, floor: Floor) {
  if (guest.seat !== null) return
  const at = guest.path.at(-1) ?? guest.at
  Object.assign(guest, { at, x: at.x, y: heightOf(floor, at.lane) + at.dy, path: [], pause: 0, isSitting: at.dy === SEAT })
}

// One step for everyone who strolls. A window that has just opened finds them spread over the floor already.
export function stroll(guests: Guest[], floor: Floor, seconds: number, roll: Dice = Math.random): Guest[] {
  const wanted = floor.rows.length === 0 ? 0 : crowdFor(floor)
  const isFirst = guests.length === 0
  const all = [...guests]
  const staying = () => all.filter(one => !one.isLeaving && one.part === null)
  if (isFirst) while (all.length < wanted) all.push(newGuest(floor, all, freeStop(floor, all, roll), roll))
  else if (staying().length < wanted && roll() < seconds) all.push(Object.assign(newGuest(floor, all, wayOut(floor, roll), roll), { rest: 0 }))
  enlist(all, floor)
  const last = lounge(floor) + 1
  let spare = staying().length - wanted
  for (const guest of all) {
    // When rows come or go, a lane can be gone, or a place on the sofa can be bare floor.
    const isLost = [guest.at, ...guest.path].some(one => (one.lane > last && !fairLane(floor, one.lane)) || (one.dy === SEAT && one.lane !== lounge(floor)))
    if (isLost) Object.assign(guest, { at: { ...guest.at, lane: Math.min(guest.at.lane, last), dy: 0 }, path: [], isSitting: false, chat: null })
    guest.stay -= seconds
    // Whoever they meant to meet is gone, or in the hand of the person.
    if (guest.chat !== null && !all.some(one => one.id === guest.chat && one.chat === guest.id)) Object.assign(guest, { chat: null, wish: null })
    if (guest.seat !== null) {
      const { rest } = guest
      if (guest.act !== null) act(guest, all, floor, seconds, roll)
      // What they did there is over, but they sit on.
      guest.rest = rest
      const seat = floor.seats.find(one => one.id === guest.seat!.id)
      guest.rest -= seconds
      if (seat === undefined || guest.rest <= 0) getUp(guest, all, floor, roll)
      else Object.assign(guest, { seat, x: seat.x, y: seat.y, at: pointAt(floor, seat) })
      continue
    }
    if (guest.pause > 0) {
      guest.pause -= seconds
      continue
    }
    if (guest.part !== null) {
      if (guest.act !== null) {
        act(guest, all, floor, seconds, roll)
        continue
      }
      walk(guest, floor, seconds, PARTS)
      continue
    }
    if (guest.act !== null) {
      act(guest, all, floor, seconds, roll)
      continue
    }
    if (guest.duty !== null) {
      if (guest.path.length > 0) {
        walk(guest, floor, seconds, HURRY)
        continue
      }
      const goal = serve(guest, all, floor)
      const isThere = goal.lane === guest.at.lane && Math.abs(goal.x - guest.x) < 1 && Math.abs(heightOf(floor, goal.lane) + goal.dy - guest.y) < 1
      if (isThere) continue
      // Called in the middle of an opening, they go back through it and not across the partition.
      const isBetween = Math.abs(heightOf(floor, guest.at.lane) - guest.y) > 14
      guest.path = clearOf(floor, guest, [...(isBetween ? [{ lane: guest.at.lane, x: guest.x, dy: 0 }] : []), ...lanesFrom(floor, guest.at, goal)], guest.at.dy === SEAT)
      continue
    }
    if (!guest.isLeaving && guest.path.length === 0 && guest.wish === null && guest.chat === null && (guest.stay < 0 || spare > 0)) {
      spare -= 1
      Object.assign(guest, { isLeaving: true, isSitting: false, path: routeOf(floor, guest.at, wayOut(floor, roll)) })
    }
    if (guest.path.length > 0) {
      guest.isSitting = false
      walk(guest, floor, seconds)
      if (guest.path.length === 0) {
        guest.rest = (guest.at.dy === SEAT ? 9 : 2.5) + roll() * 7
        guest.isSitting = guest.at.dy === SEAT
        begin(guest, all, floor, roll)
      }
      continue
    }
    const y = heightOf(floor, guest.at.lane) + guest.at.dy
    if (Math.abs(y - guest.y) > 2) {
      guest.path = [guest.at]
      continue
    }
    guest.y = y
    if (isInTheWay(floor, guest.at)) guest.rest = 0
    const friend = all.find(one => one.id === guest.chat)
    // Nobody walks away while a friend is on the way.
    if (friend !== undefined && friend.path.length > 0) guest.rest = Math.max(guest.rest, 3)
    if (friend !== undefined) guest.isFacingLeft = friend.x < guest.x
    if (guest.wish !== null) begin(guest, all, floor, roll)
    if (guest.act !== null) continue
    guest.rest -= seconds
    if (guest.rest <= 0) decide(guest, all, floor, roll)
  }

  return all.filter(one => !(one.isLeaving && one.path.length === 0 && one.pause < Infinity))
}
