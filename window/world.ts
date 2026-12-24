import { hash } from '../hooks/record'
import { moodOf } from '../hooks/rooms'
import type { Figure, Handoff, Office, Room } from '../types'
import type { Seat } from './solids'

// One area. Its height goes from the partition behind it to the partition of the next row.
export const POD = 172
export const BAND = 18
const LONE = 86
const BENCH = [134, 178]
const SPEED = 64
const SET_DOWN = 0.45
const RUN = 2
// How long somebody who was dropped needs to come round.
export const DAZE = 0.5
const HAND = 0.9
// How long somebody of an area sits where the person put them, before the work calls again.
const SIT = 10
// Someone who calls on the advisor first has to wake him, and he dozes off again when nobody needs him.
const CONSULT = 2.6
const KNOCK = 1.1
const AWAKE = 5
const HOLD = 2
// The first eight decorations and the later ones: whoever had one of the first eight mostly keeps it.
const KITS = { first: 8, all: 16 }
// A finished task is danced for so long; a call for the person runs at first, then now and then, then stands still.
export const PARTY = 20
const FRESH = 2 * 60_000
const CALL = { first: 20, every: 120, again: 5, last: 600 }
const SLIDE = 7
const AISLE = 40
// Two ways through an area: one straight down between the lead and the advisor, one across in front of the benches.
// Desks come in by the side lane, so that they never hide the lead.
export const LANE = 74
const SIDE = 6
const CROSS = 96
const FRONT = 84
const COLUMN = 40

export type Item = 'rug' | 'desk' | 'laptop' | 'chair'
type Home = 'door' | 'desk' | 'advisor' | `seat:${number}` | `sofa:${number}`
export type Place = Home | `by:${Home}`
export type Spot = { x: number; y: number }
type Job = { carry: Item; leaves: string; to: Place }

export type Walker = Spot & {
  figure: Figure
  carry: Item | null
  jobs: Job[]
  path: Spot[]
  goal: Place
  home: Home
  errand: (Handoff & { isHanding: boolean }) | null
  got: { kind: Handoff['kind'] | 'advice'; age: number } | null
  isSettled: boolean
  isLeaving: boolean
  isFacingLeft: boolean
  // Infinity: in the hand of the person.
  pause: number
  // Carried off by the person and not back yet; back is the way through the office to the lane of the own area.
  isAstray: boolean
  back: Spot[]
  // Where the person put them down to sit for a while.
  seat: Seat | null
  // For how long the head still turns after a throw.
  daze: number
}
export const isHeld = ({ pause }: { pause: number }) => pause === Infinity

export type Dust = Spot & { age: number }

export type Bay = {
  id: string
  room: Room
  // Which decoration the area has, and whether its furniture stands the other way round. The paths know nothing of that: only the painter turns them.
  kit: number
  ownKit: number
  isMirrored: boolean
  spot: Spot
  row: number
  isPlaced: boolean
  at: number
  size: number
  built: Set<string>
  dust: Dust[]
  lead: Walker
  helpers: Map<string, Walker>
  handoffs: Handoff[]
  played: Set<string>
  awake: number
  party: number
  alarm: number
  isLeaving: boolean
}

// x as it is drawn, or a drawn x as the paths know it.
export const turned = ({ isMirrored }: Bay, x: number) => (isMirrored ? POD - x : x)

export type Mode = 'dance' | 'run' | 'stand'
export function modeOf({ room, party, alarm, isLeaving }: Bay): Mode | null {
  if (isLeaving) return null
  if (moodOf(room) !== 'needs') return party > 0 ? 'dance' : null

  return alarm < CALL.first || (alarm < CALL.last && alarm % CALL.every < CALL.again) ? 'run' : 'stand'
}

export type Row = { y: number; height: number }

// across: how much fits in one row when the areas stand in rows; null when they all stand in one line.
// aside: how much of the first row stays free at its end, for the rooms that belong to nobody's session.
export type World = { bays: Bay[]; rows: Row[]; time: number; isStill: boolean; isOpen: boolean; across: number | null; aside: number }

export const newWorld = (): World => ({ bays: [], rows: [], time: 0, isStill: false, isOpen: false, across: null, aside: 0 })

const benchesOf = (room: Room) => Math.ceil((Math.max(-1, ...room.helpers.map(one => one.seat)) + 1) / 4)
export const heightOf = (room: Room) => (benchesOf(room) === 0 ? LONE : BENCH[Math.min(benchesOf(room), BENCH.length) - 1]!)

// Whole steps keep every pixel square; below 3 they are too far apart, so there half steps count too.
export const zoomFor = (space: number) => Math.max(1, space >= 3 ? Math.floor(space) : Math.floor(space * 2) / 2)

// A row is as high as its highest area.
export function rowsOf(areas: readonly { size: number; height: number }[], across: number, aside = 0): { rows: Row[]; places: { x: number; row: number }[] } {
  const rows: Row[] = aside > 0 ? [{ y: 0, height: LONE }] : []
  let x = 0
  const places = areas.map(({ size, height }) => {
    const last = rows.at(-1)
    const free = rows.length === 1 ? aside : 0
    if (last === undefined || ((x > 0 || free > 0) && x + size > across - free)) {
      rows.push({ y: last === undefined ? 0 : last.y + last.height, height })
      x = 0
    } else last.height = Math.max(last.height, height)
    x += size

    return { x: x - size, row: rows.length - 1 }
  })

  return { rows, places }
}

const seatNumber = (place: Home) => Number(place.split(':')[1])
const isBeside = (place: Place): place is `by:${Home}` => place.startsWith('by:')

export const deskOf = (seat: number) => ({ x: 26 + (seat % 4) * COLUMN, base: 121 + Math.floor(seat / 4) * 44 })
export const LEAD_DESK = { x: 44, base: 70 }
export const ADVISOR = { x: 92, y: 66 }

// Beside someone: in the gap next to the desk, or in front of the chair or the sofa.
function besideOf(place: Home): Spot {
  if (place === 'desk') return { x: LANE - 5, y: LEAD_DESK.base + 2 }
  if (place === 'advisor') return { x: LANE, y: 78 }
  if (!place.startsWith('seat')) return { x: 116, y: FRONT }
  const { x, base } = deskOf(seatNumber(place))

  return { x: x - COLUMN / 2, y: base - 2 }
}

// Where the feet stand. People come and go through the opening in the partition, at the left edge of the area.
export function spotOf(bay: Bay, place: Place): Spot {
  if (isBeside(place)) return besideOf(place.slice(3) as Home)
  if (place === 'door') return { x: bay.spot.x < 1 ? -10 : 0, y: 22 }
  if (place === 'desk') return { x: LEAD_DESK.x, y: LEAD_DESK.base - 12 }
  if (place === 'advisor') return ADVISOR
  if (place === 'sofa:2') return { x: 122, y: FRONT }
  if (place.startsWith('sofa')) return { x: 133 + seatNumber(place) * 17, y: 70 }
  const { x, base } = deskOf(seatNumber(place))

  return { x, y: base - 12 }
}

const isBench = (place: Place) => place.startsWith('seat')

// From the opening in the partition to a bench, with a desk on the head.
function sideWay(bay: Bay, place: Place): Spot[] {
  const door = spotOf(bay, 'door')

  return [{ x: SIDE, y: door.y }, { x: SIDE, y: CROSS }, ...wayTo(bay, place).slice(1)]
}

// From the lane to the place. Every walk goes back to the lane first, so nobody crosses a desk.
function wayTo(bay: Bay, place: Place): Spot[] {
  const spot = spotOf(bay, place)
  if (place === 'door') return [{ x: LANE, y: AISLE }, { x: spot.x, y: AISLE }, spot]
  const isSeat = place.includes('seat')
  if (!isSeat && !place.includes('sofa')) return [{ x: LANE, y: spot.y }, spot]
  if (!isSeat) return [{ x: LANE, y: FRONT }, { x: spot.x, y: FRONT }, spot]
  const gap = isBeside(place) ? spot.x : spot.x - COLUMN / 2

  return [{ x: LANE, y: CROSS }, { x: gap, y: CROSS }, { x: gap, y: spot.y }, spot]
}

// Someone who turns round on the way goes to the lane by the nearest free floor.
function toLane({ x, y }: Spot): Spot[] {
  if (y <= AISLE + 4 || (x <= LANE && y < CROSS - 4)) return [{ x: LANE, y }]
  const across = y > CROSS - 2 ? CROSS : FRONT

  return [{ x, y: across }, { x: LANE, y: across }]
}

function send(bay: Bay, who: Walker, place: Place) {
  if (who.isSettled && who.goal === 'door' && isBench(place)) who.path = sideWay(bay, place)
  else if (who.isSettled && isBench(who.goal) && place === 'door') who.path = [...sideWay(bay, who.goal).reverse().slice(1), spotOf(bay, 'door')]
  else who.path = [...(who.isSettled ? wayTo(bay, who.goal).reverse().slice(1) : toLane(who.back.at(-1) ?? who)), ...wayTo(bay, place)]
  who.goal = place
  who.isSettled = false
}

function newWalker(bay: Bay, figure: Figure, home: Home): Walker {
  return { ...spotOf(bay, 'door'), figure, carry: null, jobs: [], path: [], goal: 'door', home, errand: null, got: null, isSettled: true, isLeaving: false, isFacingLeft: false, pause: 0, isAstray: false, back: [], seat: null, daze: 0 }
}

const leadPlace = (room: Room): Home => (!room.isLit || room.lead.act.icon === 'done' ? 'sofa:0' : 'desk')

function settle(bay: Bay, who: Walker) {
  Object.assign(who, spotOf(bay, who.home), { goal: who.home, path: [], jobs: [], carry: null, errand: null, got: null, isSettled: true, pause: 0, isAstray: false, back: [], seat: null, daze: 0 })
}

// It is only play: the errand and the jobs stay. A meeting that this breaks off starts again when both are there.
export function pickUp(bay: Bay, who: Walker) {
  for (const one of everyone(bay)) {
    if (one.errand?.isHanding !== true || !isIn(one.errand, who)) continue
    one.errand.isHanding = false
    one.pause = 0
  }
  Object.assign(who, { path: [], back: [], seat: null, daze: 0, isSettled: false, isAstray: true, pause: Infinity })
}

export function putDown(bay: Bay, who: Walker, spot: Spot, back: Spot[], seat: Seat | null = null) {
  Object.assign(who, spot, { back, seat, pause: seat === null ? DAZE : SIT })
  send(bay, who, who.goal)
}

// On the way through the areas of others. In the own area the furniture can stand before them.
export const isAway = ({ back, x, y }: Walker) => back.length > 0 && (x < 0 || x > POD || y < BAND || y > CROSS)

export const everyone = (bay: Bay) => [bay.lead, ...bay.helpers.values()]
// The height an area takes now: its benches, and whoever still stands where one was.
export function needOf(bay: Bay): number {
  const lowest = Math.max(0, ...everyone(bay).filter(who => !who.isAstray).map(who => who.y))
  const standing = lowest <= CROSS ? LONE : BENCH[lowest <= deskOf(4).base - 20 ? 0 : 1]!

  return Math.max(heightOf(bay.room), standing)
}

const isIn = ({ from, to }: Handoff, { figure }: Walker) => from === figure.id || to === figure.id

// Trips start one by one: nobody leaves while someone is on the way to them.
function direct(bay: Bay) {
  const isFree = (who: Walker) => who.isSettled && who.jobs.length === 0 && who.pause <= 0 && !everyone(bay).some(one => one.errand !== null && isIn(one.errand, who))
  for (const handoff of [...bay.handoffs]) {
    const from = everyone(bay).find(one => one.figure.id === handoff.from)
    const to = everyone(bay).find(one => one.figure.id === handoff.to)
    if (from === undefined || to === undefined || to.isLeaving || to.goal === 'door' || isBeside(to.goal) || !isFree(from) || !isFree(to)) continue
    bay.played.add(handoff.id)
    bay.handoffs = bay.handoffs.filter(one => one !== handoff)
    send(bay, from, `by:${to.goal}`)
    from.errand = { ...handoff, isHanding: false }
  }
  for (const who of everyone(bay)) {
    if (who.jobs.length > 0 || who.errand !== null || who.goal === who.home) continue
    const isNeeded = who.goal !== 'door' && !isBeside(who.goal) && [...bay.handoffs, ...everyone(bay).flatMap(one => one.errand ?? [])].some(one => isIn(one, who))
    if (!isNeeded) send(bay, who, who.home)
  }
}

function newBay(room: Room, isBuilt: boolean, beside: Bay | undefined): Bay {
  const sum = hash(room.id)
  const own = (sum % KITS.first) + (Math.floor(sum / 64) % 2) * KITS.first
  const kit = own === beside?.kit ? (own + 1) % KITS.all : own
  const bay: Bay = { id: room.id, room, kit, ownKit: kit, isMirrored: Math.floor(sum / KITS.first) % 2 === 1, spot: { x: 0, y: 0 }, row: 0, isPlaced: false, at: 0, size: isBuilt ? POD : 0, built: new Set(), dust: [], lead: undefined!, helpers: new Map(), handoffs: [], played: new Set(), awake: 0, party: 0, alarm: 0, isLeaving: false }
  bay.lead = newWalker(bay, room.lead, leadPlace(room))
  if (isBuilt) {
    for (const item of ['rug', 'desk', 'laptop']) bay.built.add(item)
    settle(bay, bay.lead)
  } else bay.lead.jobs = (['rug', 'desk', 'laptop'] as const).map(carry => ({ carry, leaves: carry, to: 'desk' }))

  return bay
}

const puff = (bay: Bay, spot: Spot) => bay.dust.push({ ...spot, age: 0 })

// Give everyone in the area a place to be; direct() makes them walk there.
function place(bay: Bay, room: Room, isBuilt: boolean, isMissed: boolean) {
  const isDone = ({ isLit, lead }: Room) => isLit && lead.act.icon === 'done'
  if (isDone(room) && (isMissed || !isDone(bay.room))) bay.party = PARTY
  if (!isDone(room)) bay.party = 0
  bay.room = room
  bay.kit = room.kit ?? bay.ownKit
  bay.isLeaving = false
  bay.lead.figure = room.lead
  bay.lead.isLeaving = false
  bay.lead.home = leadPlace(room)
  if (!bay.built.has('laptop') && bay.lead.jobs.length === 0) {
    bay.lead.jobs = (['rug', 'desk', 'laptop'] as const).filter(item => !bay.built.has(item)).map(carry => ({ carry, leaves: carry, to: 'desk' }))
  }

  const resting = room.resting.map((figure, i) => ({ figure, home: `sofa:${i + 1}` as Home }))
  const seated = room.helpers.map(figure => ({ figure, home: `seat:${figure.seat}` as Home }))
  const people = [...seated, ...resting, { figure: room.advisor, home: 'advisor' as Home }]
  const present = new Set(people.map(one => one.figure.id))
  for (const { figure, home } of people) {
    const known = bay.helpers.get(figure.id)
    if (known === undefined) {
      const walker = newWalker(bay, figure, home)
      bay.helpers.set(figure.id, walker)
      if (isBuilt) {
        if (home.startsWith('seat')) bay.built.add(`desk:${figure.seat}`)
        settle(bay, walker)
      }
      continue
    }
    known.figure = figure
    known.isLeaving = false
    known.home = home
  }
  for (const { figure, home } of seated) {
    const who = bay.helpers.get(figure.id)!
    if (who.jobs.length === 0 && !bay.built.has(`desk:${figure.seat}`)) who.jobs = [{ carry: 'desk', leaves: `desk:${figure.seat}`, to: home }]
  }
  for (const [id, walker] of bay.helpers) if (!present.has(id)) leave(walker)
  const advisor = bay.helpers.get('advisor')!
  if (isBuilt) bay.built.add('chair')
  else if (!bay.built.has('chair') && advisor.jobs.length === 0) advisor.jobs = [{ carry: 'chair', leaves: 'chair', to: 'advisor' }]

  if (isBuilt) for (const { id } of room.handoffs) bay.played.add(id)
  bay.handoffs = room.handoffs.filter(one => !bay.played.has(one.id) && [one.from, one.to].every(id => id === 'lead' || bay.helpers.has(id)) && bay.helpers.get(one.to)?.isLeaving !== true)
}

function leave(who: Walker) {
  if (who.isLeaving) return
  who.isLeaving = true
  who.home = 'door'
  who.jobs = []
  who.carry = null
}

export function listen(world: World, office: Office, now = Date.now()) {
  const isFirst = !world.isOpen
  world.isOpen = true
  const known = new Map(world.bays.map(bay => [bay.id, bay]))
  let beside: Bay | undefined
  const next = office.rooms.map(room => {
    const isBuilt = isFirst || world.isStill
    const bay = known.get(room.id) ?? newBay(room, isBuilt, beside)
    beside = bay
    const isNew = !known.has(room.id)
    if (isNew) bay.at = Infinity
    known.delete(room.id)
    // A window that has just opened, or loaded itself again, still celebrates what ended a moment ago.
    place(bay, room, isBuilt, isNew && room.since !== null && now - room.since < FRESH)

    return bay
  })
  // The areas that close keep their place in the row until they are empty.
  for (const bay of known.values()) {
    const index = world.bays.indexOf(bay)
    const before = world.bays.slice(0, index).reverse().find(one => next.includes(one))
    next.splice(before ? next.indexOf(before) + 1 : 0, 0, bay)
    if (bay.isLeaving) continue
    bay.isLeaving = true
    for (const item of bay.built) puff(bay, spotOf(bay, item.startsWith('desk:') ? (`seat:${item.slice(5)}` as Place) : item === 'chair' ? 'advisor' : 'desk'))
    bay.built.clear()
    bay.handoffs = []
    for (const who of everyone(bay)) {
      leave(who)
      who.errand = null
    }
  }
  world.bays = next
  arrange(world)
  // The door is where the area stands, which a new area knows only now.
  for (const bay of next) for (const who of everyone(bay)) if (who.isSettled && who.goal === 'door') Object.assign(who, spotOf(bay, 'door'))
}

function arrange(world: World, seconds = 0) {
  let at = 0
  for (const bay of world.bays) {
    bay.at = at
    at += bay.size
  }
  const { across } = world
  const areas = world.bays.map(bay => ({ size: bay.isLeaving || across === null ? bay.size : POD, height: needOf(bay) }))
  const { rows, places } = rowsOf(areas, across ?? Infinity, world.aside)
  const slide = (from: number | undefined, to: number) => (world.isStill || from === undefined ? to : near(from, to, seconds))
  world.rows = rows.map((row, i) => ({ y: slide(world.rows[i]?.y, row.y), height: slide(world.rows[i]?.height, row.height) }))
  world.bays.forEach((bay, i) => {
    const { x, row } = places[i]!
    const isMoving = across !== null && bay.isPlaced && !world.isStill
    bay.row = row
    bay.spot = isMoving ? { x: near(bay.spot.x, x, seconds), y: near(bay.spot.y, rows[row]!.y, seconds) } : { x: across === null ? bay.at : x, y: rows[row]!.y }
    bay.isPlaced = true
  })
}

// How long the two stand together: a talk with the advisor takes longer than a paper that changes hands.
export const stopOf = ({ to }: Handoff) => (to === 'advisor' ? CONSULT : HAND)

function tendAdvisor(bay: Bay, seconds: number) {
  const advisor = bay.helpers.get('advisor')
  if (advisor === undefined) return
  const caller = everyone(bay).find(who => who.errand?.to === 'advisor')
  const isShaken = caller?.errand?.isHanding === true && CONSULT - caller.pause > KNOCK
  const isExpected = caller !== undefined || bay.handoffs.some(one => one.to === 'advisor')
  const isBusy = advisor.figure.act.icon !== 'sleep' && !isExpected
  const isUp = advisor.goal !== 'advisor' || !advisor.isSettled || bay.handoffs.some(one => one.from === 'advisor')
  bay.awake = isShaken || isBusy || isUp || advisor.got !== null ? AWAKE : Math.max(0, bay.awake - seconds)
}

function handOver(bay: Bay, who: Walker, errand: Handoff & { isHanding: boolean }) {
  const to = everyone(bay).find(one => one.figure.id === errand.to)!
  if (to.isAstray) return
  if (!errand.isHanding) {
    errand.isHanding = true
    who.pause = stopOf(errand)
    who.isFacingLeft = to.x < who.x

    return
  }
  // Claude can do nothing else until the advisor has answered, and then it carries the answer home.
  if (errand.kind === 'question' && bay.room.isAsking && !to.isLeaving) return
  if (errand.kind === 'question') who.got = { kind: 'advice', age: 0 }
  else to.got = { kind: errand.kind, age: 0 }
  who.errand = null
  who.isSettled = true
}

function arrive(bay: Bay, who: Walker) {
  if (who.errand !== null) return handOver(bay, who, who.errand)
  const [job] = who.jobs
  if (job !== undefined && who.carry === null) {
    if (who.goal !== 'door') return send(bay, who, 'door')
    who.carry = job.carry
    who.path = isBench(job.to) ? sideWay(bay, job.to) : wayTo(bay, job.to)
    who.goal = job.to
    who.isSettled = false

    return
  }
  if (job !== undefined) {
    bay.built.add(job.leaves)
    puff(bay, { x: who.x, y: who.y + 8 })
    who.carry = null
    who.jobs.shift()
    who.isSettled = true
    who.pause = SET_DOWN
    if (who.jobs.length > 0) send(bay, who, 'door')

    return
  }
  who.isSettled = true
}

// Takes somebody along a way and tells how much of the step is left at its end.
export function advance(who: Spot & { isFacingLeft: boolean }, way: Spot[], step: number): number {
  let left = step
  while (left > 0 && way.length > 0) {
    const [to] = way as [Spot, ...Spot[]]
    const far = Math.hypot(to.x - who.x, to.y - who.y)
    if (Math.abs(to.x - who.x) > 0.5) who.isFacingLeft = to.x < who.x
    if (far <= left) {
      who.x = to.x
      who.y = to.y
      way.shift()
      left -= far
    } else {
      who.x += ((to.x - who.x) / far) * left
      who.y += ((to.y - who.y) / far) * left
      left = 0
    }
  }

  return left
}

function walk(bay: Bay, who: Walker, seconds: number) {
  if (who.pause > 0) {
    who.pause -= seconds
    who.daze = Math.max(0, who.daze - seconds)
    if (who.pause <= 0) who.seat = null

    return
  }
  if (who.isSettled) {
    if (who.jobs.length > 0) arrive(bay, who)
    else if (!who.isLeaving) Object.assign(who, spotOf(bay, who.goal))

    return
  }
  const left = advance(who, who.back, seconds * SPEED * (who.errand !== null || who.isAstray ? RUN : who.carry === null ? 1.25 : 1))
  if (who.back.length > 0) return
  advance(who, who.path, left)
  if (who.path.length > 0) return
  who.isAstray = false
  arrive(bay, who)
}

const near = (from: number, to: number, seconds: number) => (Math.abs(to - from) < 0.05 ? to : from + (to - from) * (1 - Math.exp(-SLIDE * seconds)))

function settleAll(world: World, bay: Bay) {
  bay.size = bay.isLeaving ? 0 : POD
  bay.handoffs = []
  for (const who of everyone(bay)) {
    for (const job of who.jobs) bay.built.add(job.leaves)
    if (!isHeld(who)) settle(bay, who)
  }
}

export function step(world: World, seconds: number) {
  const dt = Math.min(seconds, 0.1)
  world.time += dt
  for (const bay of world.bays) {
    if (world.isStill) settleAll(world, bay)
    bay.party = world.isStill ? 0 : Math.max(0, bay.party - dt)
    bay.alarm = moodOf(bay.room) === 'needs' ? bay.alarm + dt : 0
    direct(bay)
    tendAdvisor(bay, dt)
    for (const who of everyone(bay)) {
      if (who.got !== null) who.got = who.got.age + dt < HOLD ? { ...who.got, age: who.got.age + dt } : null
      walk(bay, who, dt)
    }
    for (const [id, who] of bay.helpers) {
      if (!who.isLeaving || !who.isSettled || who.goal !== 'door') continue
      bay.helpers.delete(id)
    }
    const kept = new Set(bay.room.helpers.map(one => `desk:${one.seat}`))
    for (const item of [...bay.built]) {
      if (!item.startsWith('desk:') || kept.has(item) || bay.isLeaving) continue
      bay.built.delete(item)
      puff(bay, spotOf(bay, `seat:${Number(item.slice(5))}`))
    }
    bay.dust = bay.dust.map(one => ({ ...one, age: one.age + dt })).filter(one => one.age < 0.6)
    const isEmpty = bay.isLeaving && bay.lead.isSettled && bay.helpers.size === 0
    bay.size = near(bay.size, isEmpty ? 0 : POD, dt)
  }
  world.bays = world.bays.filter(bay => !(bay.isLeaving && bay.lead.isSettled && bay.helpers.size === 0 && bay.size < 1))
  arrange(world, dt)
}
