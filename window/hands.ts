import { liftOf } from '../hooks/people/crowd'
import { personOf } from '../hooks/people/roll'
import { soloAct } from './acts'
import type { Cat } from './cat'
import { WALL, dropGuest, landingOf, liftGuest, settleGuest, wayBack } from './guests'
import type { Floor, Guest } from './guests'
import { guestOf } from './scene'
import { seatAt } from './solids'
import type { Seat } from './solids'
import { DAZE, LANE, everyone, isHeld, pickUp, putDown, turned } from './world'
import type { Bay, Spot, Walker } from './world'
import { isCarried } from './uses'

// Everybody the person can pick up. It is only play: nothing here reaches the records.
export type Body = { kind: 'guest'; who: Guest } | { kind: 'worker'; who: Walker; bay: Bay } | { kind: 'cat'; who: Cat }
// x, y: where the feet would be without the swing; hang: how far that is below the hand; swing: how far the feet are off to a side;
// pull: how fast the hand goes, and how often it changed its way of late; flight: how somebody who was thrown goes on.
// floorY: where they come down, once the hand has let go; seat: the chair or sofa they come down on.
export type Caught = Spot & { body: Body; hang: number; swing: number; turn: number; speed: number; floorY: number | null; seat: Seat | null; flight: { vx: number; bounces: number } | null; pull: { vx: number; vy: number; way: number; shaken: number } }

const SIDE = 10
const TALL = { cat: 14, sitting: 30, standing: 44 }
const SWING = { drag: 0.7, spring: 60, brake: 5, most: 9 }
const DROP = 8
const GRAVITY = 500
// Faster than this, letting go is a throw. A body keeps so much of its speed at each bounce.
const THROW = { from: 190, most: 300, up: 130, keep: 0.45, bounces: 3, edge: 8 }
// So many turns of the hand, one soon after the other, make dizzy; each is forgotten after a while.
const SHAKE = { turns: 6, least: 1.2, fades: 1.6 }
export const DIZZY = { shaken: 5, thrown: 3.5 }

export const bodiesOf = (bays: readonly Bay[], guests: readonly Guest[], cat: Cat | null): Body[] =>
  [
    ...(cat === null ? [] : [{ kind: 'cat' as const, who: cat }]),
    ...bays.flatMap(bay => [bay.lead, ...bay.helpers.values()].filter(who => !who.isLeaving).map(who => ({ kind: 'worker' as const, who, bay }))),
    // Nobody is where a ride took them away from.
    ...guests.filter(who => !isCarried(who.act)).map(who => ({ kind: 'guest' as const, who })),
  ].filter(({ who }) => !isHeld(who))

export const spotOfBody = (body: Body): Spot =>
  body.kind === 'worker' ? { x: body.bay.spot.x + turned(body.bay, body.who.x), y: body.bay.spot.y + body.who.y } : { x: body.who.x, y: body.who.y }

const isSitting = (body: Body) =>
  body.kind === 'guest' ? body.who.isSitting : body.kind === 'worker' && (body.who.seat !== null || (body.who.isSettled && /^(desk|advisor|seat|sofa:[01])/.test(body.who.goal)))

export function tallOf(body: Body): number {
  if (body.kind === 'cat') return TALL.cat
  if (isSitting(body)) return TALL.sitting

  return TALL.standing - liftOf(body.kind === 'guest' ? guestOf(body.who) : personOf(body.bay.id, body.who.figure)) / 2
}

// Where a speech bubble points, above the feet. Beside somebody who sits it has to stay below the status bubbles of the others.
export const mouthOf = (body: Body) => (isSitting(body) ? 7 : tallOf(body) - 10)

// A bit more than the figure itself counts, and whoever stands in front wins.
export function bodyAt(bodies: readonly Body[], { x, y }: Spot): Body | undefined {
  return bodies
    .map(body => ({ body, at: spotOfBody(body) }))
    .filter(({ body, at }) => Math.abs(x - at.x) <= SIDE && y <= at.y + (isSitting(body) ? 12 : 3) && y >= at.y - tallOf(body) - 3)
    .sort((a, b) => a.at.y - b.at.y)
    .at(-1)?.body
}

export function lift(body: Body): Caught {
  if (body.kind === 'guest') liftGuest(body.who)
  else if (body.kind === 'worker') pickUp(body.bay, body.who)
  else Object.assign(body.who, { path: [], pause: Infinity })

  return { ...spotOfBody(body), body, hang: tallOf(body) - 3, swing: 0, turn: 0, speed: 0, floorY: null, seat: null, flight: null, pull: { vx: 0, vy: 0, way: 0, shaken: 0 } }
}

function feel({ pull, x, y, hang: below }: Caught, hand: Spot, seconds: number) {
  const [dx, dy] = [hand.x - x, hand.y + below - y]
  pull.vx = pull.vx * 0.6 + (dx / seconds) * 0.4
  pull.vy = pull.vy * 0.6 + (dy / seconds) * 0.4
  pull.shaken = Math.max(0, pull.shaken - SHAKE.fades * seconds)
  if (Math.abs(dx) < SHAKE.least) return
  if (Math.sign(dx) === -pull.way) pull.shaken += 1
  pull.way = Math.sign(dx)
}
export const isShaken = ({ pull }: Caught) => pull.shaken >= SHAKE.turns

// The feet lag behind the hand, then swing out. lowest: the feet do not go below the window.
function hang(caught: Caught, hand: Spot, lowest: number, seconds: number) {
  feel(caught, hand, seconds)
  caught.turn -= (caught.swing * SWING.spring + caught.turn * SWING.brake) * seconds
  caught.swing = Math.max(-SWING.most, Math.min(SWING.most, caught.swing - (hand.x - caught.x) * SWING.drag + caught.turn * seconds))
  caught.x = hand.x
  caught.y = Math.min(lowest, hand.y + caught.hang)
}

export const landingY = (floor: Floor, { x, y }: Spot) => landingOf(floor, y, DROP, x).y

// The free seat that somebody is held over. The cat does not sit.
export function seatUnder({ body, x, y }: Caught, floor: Floor, guests: readonly Guest[], bays: readonly Bay[]): Seat | null {
  if (body.kind === 'cat') return null
  const sitters = [...guests.filter(one => one.isSitting), ...bays.flatMap(everyone).flatMap(who => who.seat ?? [])]

  return seatAt(floor.seats.filter(seat => !sitters.some(one => Math.hypot(one.x - seat.x, one.y - seat.y) < 6)), { x, y }) ?? null
}

export function letGo(caught: Caught, floor: Floor, guests: readonly Guest[], bays: readonly Bay[]) {
  if (caught.floorY !== null) return
  const { vx, vy } = caught.pull
  if (Math.hypot(vx, vy) > THROW.from) {
    caught.flight = { vx: Math.max(-THROW.most, Math.min(THROW.most, vx)), bounces: 0 }
    caught.speed = -Math.min(THROW.up, 50 + Math.hypot(vx, vy) * 0.25)
    caught.floorY = landingY(floor, { x: caught.x, y: caught.y + Math.max(-60, Math.min(60, vy * 0.2)) })

    return
  }
  caught.seat = seatUnder(caught, floor, guests, bays)
  caught.floorY = caught.seat?.y ?? landingY(floor, caught)
}

// One step for whoever is in the air. True when the feet are on the floor again.
export function carry(caught: Caught, hand: Spot, lowest: number, floor: Floor, seconds: number): boolean {
  // The hand cannot keep somebody whose session closes, or who has nothing left to do here.
  if (caught.body.kind === 'worker' && caught.body.who.isLeaving) caught.floorY ??= landingY(floor, caught)
  if (caught.floorY === null) {
    hang(caught, hand, lowest, seconds)

    return false
  }
  if (caught.flight !== null) return fly(caught, caught.flight, caught.floorY, floor, seconds)
  caught.speed += GRAVITY * seconds
  const far = caught.floorY - caught.y
  caught.y += Math.sign(far) * Math.min(Math.abs(far), caught.speed * seconds)

  return Math.abs(caught.floorY - caught.y) < 0.01
}

// Over the floor in a curve, back from the edge of the window, and up again from the floor, lower each time.
function fly(caught: Caught, flight: NonNullable<Caught['flight']>, floorY: number, floor: Floor, seconds: number): boolean {
  caught.x += flight.vx * seconds
  const [left, right] = [floor.from + THROW.edge, floor.to - THROW.edge]
  if (caught.x < left || caught.x > right) {
    caught.x = Math.max(left, Math.min(right, caught.x))
    flight.vx *= -0.7
  }
  caught.speed += GRAVITY * seconds
  caught.y += caught.speed * seconds
  if (caught.y < floorY || caught.speed < 0) return false
  caught.y = floorY
  flight.bounces += 1
  flight.vx *= 0.6
  caught.speed *= -THROW.keep

  return flight.bounces >= THROW.bounces || caught.speed > -30
}

// On the floor again, everybody goes back to what they did. Whoever was thrown or shaken has to come round first.
export function land(caught: Caught, guests: readonly Guest[], floor: Floor, isStill: boolean) {
  const { body, x, y, seat } = caught
  const daze = isStill ? 0 : caught.flight !== null ? DIZZY.thrown : isShaken(caught) ? DIZZY.shaken : 0
  if (body.kind === 'guest') {
    dropGuest(body.who, guests, floor, { x, y }, Math.random, seat)
    if (daze > 0) body.who.act = soloAct('dizzy', daze)
    if (isStill) settleGuest(body.who, floor)

    return
  }
  if (body.kind === 'cat') {
    const home = { lane: WALL, x: Math.max(floor.from + 8, Math.min(floor.to - 8, x)), dy: 0 }
    Object.assign(body.who, { x, y, pause: Math.max(DAZE, daze), path: wayBack(floor, { x, y }, home) })

    return
  }
  const { bay, who } = body
  const inside = (spot: Spot) => ({ x: turned(bay, spot.x - bay.spot.x), y: spot.y - bay.spot.y })
  const home = { lane: bay.row, x: bay.spot.x + turned(bay, LANE), dy: 0 }
  if (seat === null) putDown(bay, who, inside({ x, y }), wayBack(floor, { x, y }, home).map(inside))
  else putDown(bay, who, inside(seat), [seat.out, ...wayBack(floor, seat.out, home)].map(inside), seat)
  who.daze = daze
  who.pause = Math.max(who.pause, daze)
}
