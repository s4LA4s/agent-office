import { soloAct } from './acts'
import { EXIT, castGuest, heightOf, pointAt, routeTo } from './guests'
import type { Floor, Guest, Point } from './guests'
import { advance } from './world'
import { isBlocked } from './solids'
import type { Spot } from './world'

// Small things that happen now and then, for some seconds.
export type EventKind = 'pizza' | 'mouse' | 'boss' | 'blackout' | 'ufo' | 'conga'
export type Mouse = Spot & { path: Spot[]; isFacingLeft: boolean }
export type Happening = { kind: EventKind; age: number; lasts: number; lead: string | null; stops: Point[]; box: (Spot & { isOpen: boolean }) | null; mouse: Mouse | null; line: string[]; way: 1 | -1 }

type Dice = () => number
const LASTS: Record<EventKind, number> = { pizza: 60, mouse: 12, boss: 70, blackout: 7, ufo: 11, conga: 26 }
const EATERS = 6
const FEAR = 62
const CONGA = { most: 7, apart: 13, gather: 7, pace: 30 }
const oneOf = <T>(roll: Dice, list: readonly T[]): T => list[Math.floor(roll() * list.length)]!

const lounge = (floor: Floor) => floor.rows.length
const isFree = (one: Guest) => one.duty === null && one.part === null && one.seat === null && !one.isLeaving && one.pause <= 0 && one.act?.what !== 'dizzy'
const free = (one: Guest) => void Object.assign(one, { act: null, wish: null, chat: null, isSitting: false })

// Which of them can happen now. A UFO is seen in the windows, and only at night. A conga line needs people.
export const possible = (floor: Floor): EventKind[] => (['pizza', 'mouse', 'boss', 'blackout', 'conga', 'ufo'] as const).filter(kind => floor.rows.length > 0 && (kind !== 'ufo' || floor.isNight) && (kind !== 'conga' || floor.crowd > 0))

// The box lies a little in front of the lane, on bare floor that no table hides.
const BOX = { low: 11, half: 15 }
const isBare = (floor: Floor, x: number) => {
  const y = heightOf(floor, lounge(floor)) + BOX.low

  return x > floor.from + 24 && x < floor.to - 24 && [-BOX.half, 0, BOX.half].every(dx => [0, 8].every(dy => !isBlocked(floor.solids, { x: x + dx, y: y + dy })))
}

// Adds who comes in for it to the guests.
export function startEvent(kind: EventKind, guests: Guest[], floor: Floor, roll: Dice = Math.random): Happening {
  const event: Happening = { kind, age: 0, lasts: LASTS[kind], lead: null, stops: [], box: null, mouse: null, line: [], way: 1 }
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
  if (event.mouse !== null) advance(event.mouse, event.mouse.path, 74 * seconds)
  const isOver = event.age > event.lasts || (event.kind === 'mouse' && event.mouse!.path.length === 0) || (event.kind === 'boss' && lead === undefined)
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
