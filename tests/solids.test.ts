import { expect, test } from 'claude-code/testing'

import { agentStarted, filesGiven, newRecord, taskStarted, turnEnded, turnStarted } from '../hooks/record'
import { floorOf as officeOf } from '../hooks/rooms'
import type { SessionRecord } from '../types'
import { dropGuest, landingOf, liftGuest, stroll } from '../window/guests'
import type { Floor, Guest } from '../window/guests'
import { carry, isShaken, land, letGo, lift } from '../window/hands'
import { propsOf } from '../window/props'
import { around, seatAt, seatsOf, solidsOf } from '../window/solids'
import type { Box } from '../window/solids'
import { usesOf } from '../window/uses'
import { POD, listen, newWorld, step, turned } from '../window/world'
import type { World } from '../window/world'

const T0 = 1_000_000_000
const diceOf = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const at = (id: string) => turnStarted(newRecord(id, id, T0), T0)
const busy = (id: string) => filesGiven(taskStarted(agentStarted(at(id), `${id}a`, 'Explore', T0), 't', 'npm', T0), [{ path: 'C:/a.md', at: 1 }])
const done = (id: string) => turnEnded(at(id), false, T0)

function officeWith(records: SessionRecord[], columns: number): World {
  const world = newWorld()
  world.across = columns * POD
  listen(world, officeOf(records.map(r => ({ ...r, beatAt: T0 })), T0), T0)
  step(world, 0.1)

  return world
}
function floorOf(world: World, columns: number): Floor {
  const last = world.rows.at(-1)!
  const size = { rows: world.rows, from: 0, to: columns * POD, end: last.y + last.height + 6 }

  return { ...size, calls: [], isTaken: () => false, solids: solidsOf(world.bays, size), seats: seatsOf(world.bays, size), crowd: 1, uses: usesOf(propsOf(world.bays, size), world.bays), season: null, isNight: false, isWild: true }
}
// The feet are some 8 wide. A touch at the edge of a thing is not a walk through it.
const isInside = (boxes: readonly Box[], { x, y }: { x: number; y: number }) => boxes.some(({ x0, x1, y0, y1 }) => x > x0 - 3 && x < x1 + 3 && y > y0 && y < y1)

test('a way goes round what stands in it, and straight where nothing does', () => {
  const box = { x0: 40, x1: 60, y0: 40, y1: 60 }
  expect(around({ x: 0, y: 50 }, { x: 30, y: 50 }, [box])).toEqual([{ x: 30, y: 50 }])
  const way = around({ x: 0, y: 50 }, { x: 100, y: 50 }, [box])
  expect(way.length).toBeGreaterThan(1)
  expect(way.at(-1)).toEqual({ x: 100, y: 50 })
  let from = { x: 0, y: 50 }
  for (const to of way) {
    for (let i = 0; i <= 50; i += 1) expect(isInside([box], { x: from.x + ((to.x - from.x) * i) / 50, y: from.y + ((to.y - from.y) * i) / 50 })).toBe(false)
    from = to
  }
})

// A window of one column is what the person keeps beside the screen. There every opening is at the very edge.
for (const columns of [1, 2, 3])
  test(`in ${columns} column(s) nobody strolls through furniture, plants, servers or partitions`, () => {
    const world = officeWith([busy('a'), done('b'), at('c'), busy('d'), done('e')], columns)
    const floor = floorOf(world, columns)
    const roll = diceOf(41 + columns)
    let guests: Guest[] = []
    let steps = 0
    for (let t = 0; t < 60; t += 0.1) {
      guests = stroll(guests, floor, 0.1, roll)
      for (const one of guests) {
        if (one.isSitting || one.path.at(-1)?.dy === -11 || one.at.dy === -11) continue
        steps += 1
        if (isInside(floor.solids, one)) throw new Error(`${one.id} at ${one.x.toFixed(1)}, ${one.y.toFixed(1)}`)
      }
    }
    expect(steps).toBeGreaterThan(1200)
  })

test('who was dropped among the furniture goes round it on the way back', () => {
  const world = officeWith([busy('a'), done('b')], 2)
  const floor = floorOf(world, 2)
  const roll = diceOf(5)
  let guests = stroll([], floor, 0.1, roll)
  for (const x of [75, 118, POD + 74]) for (const y of [30, 52]) {
    const one = guests.find(guest => !guest.isLeaving && guest.stay > 15)!
    const spot = { x, y: landingOf(floor, y).y }
    if (isInside(floor.solids, spot)) continue
    liftGuest(one)
    dropGuest(one, guests, floor, spot, roll)
    for (let t = 0; t < 12; t += 0.1) {
      guests = stroll(guests, floor, 0.1, roll)
      if (!one.isSitting && one.at.dy !== -11 && one.path.at(-1)?.dy !== -11) expect([x, y, isInside(floor.solids, one)]).toEqual([x, y, false])
    }
  }
})

test('the seats are the sofas and the chairs that nobody has', () => {
  const idsOf = (records: SessionRecord[]) => seatsOf(officeWith(records, 1).bays, floorOf(officeWith(records, 1), 1)).map(seat => seat.id)
  expect(idsOf([at('a')]).filter(id => id.startsWith('a/'))).toEqual(['a/sofa:0', 'a/sofa:1'])
  // Claude rests on the sofa when the task is done, so the chair at the desk is free.
  expect(idsOf([done('a')]).filter(id => id.startsWith('a/'))).toEqual(['a/desk', 'a/sofa:1'])
  expect(idsOf([at('a')]).filter(id => !id.startsWith('a/')).length).toBe(4)
})

test('a stroller who is dropped on a seat sits there for a while, then gets up and walks on', () => {
  const world = officeWith([at('a')], 1)
  const floor = floorOf(world, 1)
  for (const seat of floor.seats) {
    const roll = diceOf(9)
    let guests = stroll([], floor, 0.1, roll)
    const one = guests.find(guest => !guest.isSitting)!
    guests = guests.filter(guest => guest === one || !guest.isSitting)
    const caught = Object.assign(lift({ kind: 'guest', who: one }), { x: seat.x + 5, y: seat.y - 8 })
    letGo(caught, floor, guests, [])
    land(Object.assign(caught, { y: caught.floorY! }), guests, floor, false)
    let sat = 0
    for (let t = 0; t < 40; t += 0.1) {
      guests = stroll(guests, floor, 0.1, roll)
      if (one.seat !== null) sat += 0.1
      else if (sat > 0 && !one.isSitting && t < sat + 6 && one.path.at(-1)?.dy !== -11) expect([seat.id, isInside(floor.solids.filter(box => !isInside([box], seat)), one)]).toEqual([seat.id, false])
    }
    expect([seat.id, sat > 8, sat < 25]).toEqual([seat.id, true, true])
  }
})

test('a guest gives the seat back when somebody of the area comes for it', () => {
  const world = officeWith([at('a')], 1)
  const floor = floorOf(world, 1)
  const roll = diceOf(3)
  let guests = stroll([], floor, 0.1, roll)
  const one = guests.find(guest => !guest.isSitting)!
  dropGuest(one, guests, floor, seatAt(floor.seats, floor.seats[0]!)!, roll, floor.seats[0]!)
  guests = stroll(guests, floor, 1, roll)
  expect(one.isSitting).toBe(true)
  listen(world, officeOf([{ ...done('a'), beatAt: T0 }], T0), T0)
  guests = stroll(guests, floorOf(world, 1), 0.1, roll)
  expect(one.isSitting).toBe(false)
})

test('Claude too sits where it is put, and then goes back to work', () => {
  const world = officeWith([at('a')], 1)
  const [bay] = world.bays
  const floor = floorOf(world, 1)
  const seat = floor.seats.find(one => one.id === 'a/sofa:1')!
  const caught = Object.assign(lift({ kind: 'worker', who: bay!.lead, bay: bay! }), { x: seat.x - 4, y: seat.y + 3 })
  letGo(caught, floor, [], world.bays)
  land(Object.assign(caught, { y: caught.floorY! }), [], floor, false)
  step(world, 0.1)
  expect([bay!.lead.seat?.id, bay!.spot.x + turned(bay!, bay!.lead.x), bay!.lead.y + bay!.spot.y]).toEqual(['a/sofa:1', seat.x, seat.y])
  for (let t = 0; t < 7; t += 0.1) step(world, 0.1)
  expect(bay!.lead.seat).not.toBe(null)
  for (let t = 0; t < 20; t += 0.1) step(world, 0.1)
  expect([bay!.lead.seat, bay!.lead.goal, bay!.lead.isSettled, bay!.lead.isAstray]).toEqual([null, 'desk', true, false])
})

test('somebody who is put down on a thing goes to it and uses it, one at a time, and two at a table', () => {
  const world = officeWith([at('a'), done('b')], 1)
  const floor = floorOf(world, 1)
  const roll = diceOf(8)
  let guests = stroll([], floor, 0.1, roll).filter(one => !one.isSitting)
  for (const id of ['wall/0/coffee:149', 'lounge/0/shelf:43', 'a/corner', 'b/side']) {
    const use = floor.uses.find(one => one.id === id)!
    const one = guests.find(guest => guest.act === null && guest.stay > 40)!
    dropGuest(one, [one], floor, { x: use.prop.x + 2, y: landingOf(floor, use.prop.base - 2).y }, roll)
    let used = 0
    for (let t = 0; t < 30 && (used === 0 || one.act !== null); t += 0.1) {
      guests = stroll(guests, floor, 0.1, roll)
      if (one.act?.prop === id) used += 0.1
    }
    expect([id, used > 5, isInside(floor.solids, use.places[0]!)]).toEqual([id, true, false])
  }
})

// Holds the lead, moves the hand as told for a time, lets go, and waits until it lies on the floor.
function handle(way: (t: number) => { x: number; y: number }, seconds: number) {
  const world = officeWith([at('a')], 1)
  const bay = world.bays[0]!
  const floor = { ...floorOf(world, 1), seats: [], uses: [] }
  const caught = lift({ kind: 'worker', who: bay.lead, bay })
  for (let t = 0; t < seconds; t += 1 / 30) carry(caught, way(t), 1000, floor, 1 / 30)
  letGo(caught, floor, [], world.bays)
  const [spots, from] = [[] as { x: number; y: number }[], caught.x]
  for (let i = 0; i < 300 && !carry(caught, { x: 0, y: 0 }, 1000, floor, 1 / 30); i += 1) spots.push({ x: caught.x, y: caught.y })
  const isThrown = caught.flight !== null
  const wasShaken = isShaken(caught)
  land(caught, [], floor, false)

  return { world, bay, floor, spots, from, isThrown, wasShaken }
}

test('who is swung and let go flies on, bounces, stays in the window, and is dizzy for a while', () => {
  const { world, bay, floor, spots, from, isThrown } = handle(t => ({ x: 40 + t * 280, y: 40 }), 0.35)
  expect(isThrown).toBe(true)
  expect(Math.max(...spots.map(spot => Math.abs(spot.x - from)))).toBeGreaterThan(20)
  expect(spots.every(spot => spot.x >= floor.from && spot.x <= floor.to)).toBe(true)
  // Down, and up again at least once.
  expect(spots.some((spot, i) => i > 1 && spot.y < spots[i - 1]!.y - 0.2 && spots.slice(0, i).some(one => one.y > spot.y + 1))).toBe(true)
  expect(bay.lead.daze).toBeGreaterThan(3)
  for (let t = 0; t < 14; t += 0.1) step(world, 0.1)
  expect([bay.lead.daze, bay.lead.goal, bay.lead.isSettled]).toEqual([0, 'desk', true])
})

test('who is shaken to and fro is dizzy when put down; who is only carried far is not', () => {
  const shaken = handle(t => ({ x: 80 + Math.sin(t * 22) * 14, y: 40 }), 1.6)
  expect([shaken.wasShaken, shaken.bay.lead.daze > 4]).toEqual([true, true])
  const still = handle(t => ({ x: 80 + Math.sin(Math.min(t, 1.6) * 22) * 14, y: 40 }), 7)
  expect([still.wasShaken, still.isThrown, still.bay.lead.daze]).toEqual([false, false, 0])
  const carried = handle(t => ({ x: 20 + Math.min(t, 1) * 110, y: 40 }), 1.5)
  expect([carried.wasShaken, carried.isThrown, carried.bay.lead.daze]).toEqual([false, false, 0])
})
