import type { Load } from '../hooks/people/crowd'
import { soloAct } from './acts'
import type { Emote } from './fx'
import { EXIT, castGuest, heightOf, pointAt, routeTo } from './guests'
import type { Floor, Guest, Point } from './guests'
import { advance } from './world'
import { isBlocked } from './solids'
import type { Scene } from './scene'
import type { Spot } from './world'

// Small things that happen now and then, for some seconds.
export type EventKind = 'pizza' | 'mouse' | 'boss' | 'blackout' | 'ufo' | 'conga' | 'fireworks' | 'lion' | 'penguins'
export type Mouse = Spot & { path: Spot[]; isFacingLeft: boolean }
// A rocket. x, y: where it bursts, from the upper left corner of the fair; sky: the same in the windows, from 0 to 1; gap: how long the next one waits.
export type Fire = Spot & { sky: Spot; age: number; gap: number; hue: number; isWillow: boolean }
// Where one is behind a window, in steps: the wall is drawn again only when something there has moved.
export type FarFire = { x: number; y: number; step: number; hue: number }
// The lion of cloth. x: the middle of its head; its body and the drummer come behind it.
export type Troupe = Spot & { pace: number }
// still: it has stopped, slide: on its belly. x: along the way of the line.
export type Bird = Spot & { does: 'walk' | 'still' | 'slide'; age: number; isHurrying: boolean }
export type Happening = { kind: EventKind; age: number; lasts: number; lead: string | null; stops: Point[]; box: (Spot & { isOpen: boolean }) | null; mouse: Mouse | null; line: string[]; way: 1 | -1; fires: Fire[]; troupe: Troupe | null; birds: Bird[] }

type Dice = () => number
const LASTS: Record<EventKind, number> = { pizza: 60, mouse: 12, boss: 70, blackout: 7, ufo: 11, conga: 26, fireworks: 14, lion: 120, penguins: 120 }
const EATERS = 6
const FEAR = 62
const CONGA = { most: 7, apart: 13, gather: 7, pace: 30 }
const oneOf = <T>(roll: Dice, list: readonly T[]): T => list[Math.floor(roll() * list.length)]!

const lounge = (floor: Floor) => floor.rows.length
const isFree = (one: Guest) => one.duty === null && one.part === null && one.seat === null && !one.isLeaving && one.pause <= 0 && one.act?.what !== 'dizzy'
const free = (one: Guest) => void Object.assign(one, { act: null, wish: null, chat: null, isSitting: false })

// Which of them can happen now. A UFO is seen in the windows, and only at night. A conga line needs people.
export const possible = (floor: Floor): EventKind[] => (['pizza', 'mouse', 'boss', 'blackout', 'conga', 'ufo', 'penguins', 'lion', 'fireworks'] as const).filter(kind => floor.rows.length > 0 && (kind !== 'ufo' || floor.isNight) && (kind !== 'conga' || floor.crowd > 0))

// What of it happens when nobody calls for it: fireworks wait for the evening, and the lion comes most of all in the feasts that it belongs to.
export function byItself(able: readonly EventKind[], { phase, season }: Pick<Scene, 'phase' | 'season'>, roll: Dice = Math.random): EventKind | null {
  const isLionTime = season === 'tet' || season === 'trungthu'
  const all = able.filter(kind => kind !== 'fireworks' || phase === 'dusk' || phase === 'night').flatMap(kind => Array<EventKind>(kind === 'lion' && isLionTime ? 4 : 1).fill(kind))

  return all.length === 0 ? null : oneOf(roll, all)
}

// The box lies a little in front of the lane, on bare floor that no table hides.
const BOX = { low: 11, half: 15 }
const isBare = (floor: Floor, x: number) => {
  const y = heightOf(floor, lounge(floor)) + BOX.low

  return x > floor.from + 24 && x < floor.to - 24 && [-BOX.half, 0, BOX.half].every(dx => [0, 8].every(dy => !isBlocked(floor.solids, { x: x + dx, y: y + dy })))
}

// Adds who comes in for it to the guests.
export function startEvent(kind: EventKind, guests: Guest[], floor: Floor, roll: Dice = Math.random): Happening {
  const event: Happening = { kind, age: 0, lasts: LASTS[kind], lead: null, stops: [], box: null, mouse: null, line: [], way: 1, fires: [], troupe: null, birds: [] }
  if (kind === 'pizza' || kind === 'boss') {
    const actor = castGuest(kind === 'pizza' ? 'courier' : 'boss', floor, EXIT)
    guests.push(actor)
    event.lead = actor.id
    const bare = [...Array(Math.floor((floor.to - floor.from) / 8)).keys()].map(i => floor.from + i * 8).filter(x => isBare(floor, x))
    const middle = bare.length > 0 ? oneOf(roll, bare) : (floor.from + floor.to) / 2
    event.stops = kind === 'pizza' ? [{ lane: lounge(floor), x: middle, dy: 0 }] : [...floor.rows.map((_, i) => i), lounge(floor)].flatMap((lane, i) => { const ends = [floor.from + 24, floor.to - 24]; return (i % 2 === 0 ? ends : ends.reverse()).map(x => ({ lane, x, dy: 0 })) })
  }
  if (kind === 'mouse') {
    const isLeft = roll() < 0.5
    const y = heightOf(floor, oneOf(roll, [...floor.rows.map((_, i) => i), lounge(floor)])) + 1
    const [from, to] = isLeft ? [floor.from - 14, floor.to + 14] : [floor.to + 14, floor.from - 14]
    event.mouse = { x: from, y, path: [{ x: to, y }], isFacingLeft: !isLeft }
  }
  if (kind === 'conga') {
    const near = (one: Guest) => Math.abs(one.y - heightOf(floor, lounge(floor)))
    const line = guests.filter(isFree).sort((a, b) => near(a) - near(b)).slice(0, CONGA.most)
    event.line = line.map(one => one.id)
    line.forEach((one, i) => {
      free(one)
      one.path = routeTo(floor, one, [{ lane: lounge(floor), x: Math.min(floor.to - 8, floor.from + 12 + (line.length - 1 - i) * CONGA.apart), dy: 0 }])
      one.wish = { act: soloAct('feel', event.lasts, { emote: i === 0 ? 'music' : null }) }
    })
  }
  if (kind === 'lion' || kind === 'penguins') {
    event.way = roll() < 0.5 ? 1 : -1
    const start = event.way === 1 ? floor.from : -floor.to
    const wide = floor.to - floor.from
    if (kind === 'lion') event.troupe = { x: start - LION.before, y: trackOf(floor), pace: paceFor(wide + LION.before + LION.behind, LION.walks) }
    else event.birds = Array.from({ length: BIRDS.n }, (_, i) => ({ x: start - BIRDS.before - i * BIRDS.apart, y: trackOf(floor, LOW_TRACK) - (i % 2), does: 'walk', age: 0, isHurrying: false }))
  }

  return event
}

// Leads somebody from stop to stop. True when all are behind them. In the hand of the person, or dizzy after a throw, they do nothing, and go on afterwards.
function tour(event: Happening, lead: Guest, floor: Floor): boolean {
  if (lead.pause > 0 || lead.act !== null || lead.path.length > 0) return false
  const [next] = event.stops
  if (next === undefined) return true
  if (Math.hypot(lead.x - next.x, lead.y - heightOf(floor, next.lane) - next.dy) < 2) event.stops.shift()
  else lead.path = routeTo(floor, lead, [next])

  return event.stops.length === 0
}

// One step. False when it is over.
export function runEvent(event: Happening, guests: readonly Guest[], floor: Floor, seconds: number, roll: Dice = Math.random): boolean {
  event.age += seconds
  const lead = guests.find(one => one.id === event.lead)
  if (event.kind === 'pizza') deliver(event, lead, guests, floor, roll)
  if (event.kind === 'boss') inspect(event, lead, guests, floor)
  if (event.kind === 'conga') march(event, guests, floor, seconds)
  if (event.kind === 'fireworks') shoot(event, guests, floor, seconds, roll)
  if (event.troupe !== null) dance(event, event.troupe, guests, floor, seconds, roll)
  if (event.birds.length > 0) waddle(event, floor, seconds, roll)
  if (event.mouse !== null) advance(event.mouse, event.mouse.path, 74 * seconds)
  const end = event.way === 1 ? floor.to : -floor.from
  // In an office where everybody has gone home the shared floor is gone too.
  const isAlone = floor.rows.length === 0 && (event.troupe !== null || event.birds.length > 0 || event.kind === 'fireworks')
  const isAcross = (event.troupe !== null && event.troupe.x - LION.behind > end) || (event.birds.length > 0 && event.birds.at(-1)!.x - BIRDS.before > end)
  const isOver = isAlone || isAcross || event.age > event.lasts || (event.kind === 'mouse' && event.mouse!.path.length === 0) || (event.kind === 'boss' && lead === undefined)
  if (isOver) {
    if (lead) leave(lead, floor)
    for (const one of guests.filter(guest => event.line.includes(guest.id))) free(one)
  }

  return !isOver
}

function leave(one: Guest, floor: Floor) {
  if (one.isLeaving) return
  one.isLeaving = true
  one.path = routeTo(floor, one, [EXIT])
}

// The courier puts the box down, and whoever is free comes for a slice.
function deliver(event: Happening, courier: Guest | undefined, guests: readonly Guest[], floor: Floor, roll: Dice) {
  if (event.box === null) {
    if (courier === undefined || !tour(event, courier, floor)) return
    event.box = { x: courier.x, y: courier.y + BOX.low, isOpen: false }
    event.lasts = event.age + 24
    const { x } = courier
    const near = (one: Guest) => Math.hypot(one.x - x, one.y - courier.y)
    const eaters = guests.filter(isFree).sort((a, b) => near(a) - near(b)).slice(0, EATERS)
    eaters.forEach((one, i) => {
      free(one)
      const side = (i % 2 === 0 ? 1 : -1) * (9 + Math.floor(i / 2) * 14)
      one.path = routeTo(floor, one, [{ lane: lounge(floor), x: Math.max(floor.from + 8, Math.min(floor.to - 8, x + side)), dy: i % 3 === 0 ? 0 : -2 }])
      one.wish = { act: soloAct('eat', 8 + roll() * 5, { emote: 'pizza', held: 'slice' }) }
    })
    leave(courier, floor)

    return
  }
  event.box.isOpen = guests.some(one => one.act?.what === 'eat')
}

// Whoever the boss comes near to looks very busy until he has gone by.
function inspect(event: Happening, boss: Guest | undefined, guests: readonly Guest[], floor: Floor) {
  if (boss === undefined) return
  if (!boss.isLeaving && tour(event, boss, floor)) leave(boss, floor)
  for (const one of guests) {
    // Whoever sits, or is just on the way up from a seat, stays as they are.
    if (!isFree(one) || one.isSitting || isBlocked(floor.solids, one) || Math.hypot(one.x - boss.x, one.y - boss.y) > FEAR) continue
    if (one.act?.what === 'busy' && one.act.age < one.act.lasts - 0.5) continue
    free(one)
    Object.assign(one, { at: pointAt(floor, one), path: [], act: soloAct('busy', 2.5, { emote: one.x % 2 < 1 ? 'sweat' : 'book' }), isFacingLeft: boss.x < one.x })
  }
}

// One behind the other along the shared floor, there and back.
function march(event: Happening, guests: readonly Guest[], floor: Floor, seconds: number) {
  if (event.age < CONGA.gather) return
  const line = event.line.flatMap(id => guests.filter(one => one.id === id && one.act?.what === 'feel'))
  const [first] = line
  if (first === undefined) return
  const next = first.x + event.way * CONGA.pace * seconds
  if (next < floor.from + 10 || next > floor.to - 10) event.way = event.way === 1 ? -1 : 1
  line.forEach((one, i) => {
    const goal = i === 0 ? next : line[i - 1]!.x - Math.sign(line[i - 1]!.x - one.x || event.way) * CONGA.apart
    const x = i === 0 ? Math.max(floor.from + 10, Math.min(floor.to - 10, goal)) : one.x + Math.max(-CONGA.pace * 1.6 * seconds, Math.min(CONGA.pace * 1.6 * seconds, goal - one.x))
    if (Math.abs(x - one.x) > 0.01) one.isFacingLeft = x < one.x
    Object.assign(one, { x, at: { lane: lounge(floor), x, dy: 0 } })
  })
}

// ---- what everybody likes to see

// Whoever is near stops for it, turns to it and is happy. Who sits stays seated. It is over by itself, so nobody has to be freed after it.
const GLAD = 2.4
const JOYS: readonly (Emote | null)[] = ['star', 'heart', 'laugh', 'music', null, null]
function enjoy(guests: readonly Guest[], floor: Floor, spots: readonly Spot[], reach: number, roll: Dice, load: Load = 'none') {
  for (const one of guests) {
    const near = spots.find(({ x, y }) => Math.hypot(one.x - x, one.y - y) < reach)
    if (near === undefined || (one.act?.what === 'feel' && one.act.age < one.act.lasts - 0.4)) continue
    const act = soloAct('feel', GLAD, { emote: oneOf(roll, JOYS), load })
    if (one.isSitting) {
      if (one.act === null && one.path.length === 0 && one.pause <= 0 && one.duty === null) one.act = act
      continue
    }
    if (!isFree(one) || isBlocked(floor.solids, one)) continue
    free(one)
    Object.assign(one, { at: pointAt(floor, one), path: [], act, isFacingLeft: near.x < one.x })
  }
}

// ---- fireworks

// rise, burst: how long a rocket goes up, and how long its sparks fall. high: how far it goes up.
export const FIRE = { rise: 1, burst: 2, high: 62, most: 3, wide: 34, hues: 6 }
const LOOK_UP = 75
function shoot(event: Happening, guests: readonly Guest[], floor: Floor, seconds: number, roll: Dice) {
  const { fair = null } = floor
  event.fires = event.fires.map(one => ({ ...one, age: one.age + seconds })).filter(one => one.age < FIRE.rise + FIRE.burst)
  if (event.fires.length < FIRE.most && event.fires.every(one => one.age > one.gap) && event.age < event.lasts - FIRE.rise - FIRE.burst) {
    const [wide, tall] = fair ? [floor.to - floor.from, fair.low - fair.top] : [0, 0]
    // The one of some places that is farthest from the others: so they spread over the whole fair.
    const places = Array.from({ length: 5 }, () => ({ x: FIRE.wide + roll() * (wide - 2 * FIRE.wide), y: 24 + roll() * (tall - FIRE.high - 36) }))
    const far = (one: Spot) => Math.min(...event.fires.map(other => Math.hypot(one.x - other.x, one.y - other.y)))
    const [place] = places.sort((a, b) => far(b) - far(a))
    event.fires.push({ ...place!, sky: { x: roll(), y: roll() }, age: 0, gap: 0.75 + roll() * 0.5, hue: Math.floor(roll() * FIRE.hues), isWillow: roll() < 0.3 })
  }
  if (fair === null) return
  const bursts = event.fires.filter(one => one.age > FIRE.rise && one.age < FIRE.rise + 1).map(one => ({ x: floor.from + one.x, y: fair.top + one.y + 25 }))
  enjoy(guests, floor, bursts, LOOK_UP, roll, roll() < 0.4 ? 'wide' : 'none')
}

// ---- those who go along the shared floor from one side to the other

// Their way lies between the sofa and the tables. The lion goes before those who stand in the lane, and the small birds clear of the chairs.
const TRACK = 8
const LOW_TRACK = 3
const trackOf = (floor: Floor, dy = TRACK) => heightOf(floor, lounge(floor)) + dy
// Where something is on the floor that has gone so far along its way.
export const aheadOf = ({ way }: Pick<Happening, 'way'>, x: number) => x * way
const paceFor = (long: number, seconds: number) => Math.min(40, long / seconds)

// before, behind: how much of it is before and behind the middle of its head. walks: for how many seconds in all it goes on, and does not stand and dance.
export const LION = { before: 20, behind: 102, walks: 16.2, drummer: 82, turn: 4, stands: 2.7 }
// What it does at an age: it walks with a hop, then it stands, holds up its head, shakes it, and opens its mouth.
export function lionAt(age: number) {
  const at = age % LION.turn
  const isWalking = at < LION.stands
  const stood = at - LION.stands

  return {
    isWalking,
    hopAt: (late: number) => { const way = (at - late - 1) / 0.55; return way > 0 && way < 1 ? Math.sin(way * Math.PI) * 5 : 0 },
    up: isWalking ? 0 : Math.min(1, stood * 5, (LION.turn - at) * 5) * 4,
    aside: !isWalking && stood > 0.2 && stood < 0.9 ? (Math.floor(stood / 0.1) % 2 === 0 ? 1.5 : -1.5) : 0,
    isOpen: isWalking ? at > 1 && at < 1.55 : Math.floor(stood / 0.22) % 2 === 0,
    isBlinking: at < 0.16 || (at > 2.2 && at < 2.36),
  }
}
const CLAP = { near: 62, seconds: 0.2 }
function dance(event: Happening, troupe: Troupe, guests: readonly Guest[], floor: Floor, seconds: number, roll: Dice) {
  if (lionAt(event.age).isWalking) troupe.x += troupe.pace * seconds
  troupe.y = trackOf(floor)
  enjoy(guests, floor, [{ x: aheadOf(event, troupe.x), y: troupe.y }], CLAP.near, roll)
  // Hands together, and apart again.
  for (const one of guests) if (one.act?.what === 'feel' && !one.isSitting) one.act.load = Math.floor((event.age + one.pace) / CLAP.seconds) % 2 === 0 ? 'small' : 'none'
}

export const BIRDS = { n: 6, apart: 13, close: 9, before: 10, walks: 19, stops: 0.6, still: 1.1, slide: 0.75 }
// The first one leads. When one of the others stops, those behind it wait, and then they all hurry on.
function waddle(event: Happening, floor: Floor, seconds: number, roll: Dice) {
  const { birds } = event
  const pace = paceFor(floor.to - floor.from + 2 * BIRDS.before + BIRDS.n * BIRDS.apart, BIRDS.walks)
  const [first] = birds as [Bird, ...Bird[]]
  first.x += pace * seconds
  if (birds.every(one => one.does === 'walk' && !one.isHurrying) && roll() < BIRDS.stops * seconds) Object.assign(birds[1 + Math.floor(roll() * (birds.length - 1))]!, { does: 'still', age: 0 })
  birds.forEach((one, i) => {
    one.y = trackOf(floor, LOW_TRACK) - (i % 2)
    if (i === 0) return
    one.age += seconds
    if (one.does === 'still' && one.age > BIRDS.still) Object.assign(one, { does: 'slide', age: 0 })
    else if (one.does === 'slide' && one.age > BIRDS.slide) Object.assign(one, { does: 'walk', age: 0 })
    const goal = Math.min(first.x - i * BIRDS.apart, birds[i - 1]!.x - BIRDS.close)
    one.isHurrying = one.does === 'walk' && goal - one.x > 1.5
    if (one.does !== 'still') one.x += Math.max(0, Math.min(goal - one.x, pace * (one.does === 'slide' ? 2.4 : one.isHurrying ? 1.9 : 1.05) * seconds))
  })
}

// The cat has never seen such birds. It does not run after them: it turns to them and wonders.
const WONDER = 100
export function wonder(event: Happening | null, cat: Spot & { isFacingLeft: boolean; pause: number; puzzled: number }) {
  if (event === null || cat.pause <= 0 || cat.pause === Infinity) return
  const near = event.birds.map(one => ({ x: aheadOf(event, one.x), y: one.y })).find(one => Math.hypot(one.x - cat.x, one.y - cat.y) < WONDER)
  if (near !== undefined) Object.assign(cat, { isFacingLeft: near.x < cat.x, puzzled: 0.5 })
}
