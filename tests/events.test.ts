import { expect, test } from 'claude-code/testing'

import { live, newCat } from '../window/cat'
import { BIRDS, FIRE, LION, aheadOf, byItself, possible, runEvent, startEvent, wonder } from '../window/events'
import { soloAct } from '../window/acts'
import type { EventKind, Happening } from '../window/events'
import { fairOf } from '../window/fair'
import { EXIT, SEAT, STRIP, dropGuest, heightOf, liftGuest, stroll } from '../window/guests'
import type { Floor, Guest } from '../window/guests'
import { readPurse } from '../window/shop'
import { isBlocked, seatsOf, solidsOf } from '../window/solids'
import { POD } from '../window/world'

const diceOf = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
function floorOf(columns = 2, isNight = false): Floor {
  const ground = { rows: [{ y: 0, height: 86 }, { y: 86, height: 86 }], from: 0, to: columns * POD, end: 178 }

  return { ...ground, calls: [], isTaken: () => false, solids: solidsOf([], ground), seats: seatsOf([], ground), crowd: 1, uses: [], season: null, isNight, isWild: true }
}
// Lets an event run to its end, and some seconds more.
function play(kind: EventKind, seed: number, look: (guests: Guest[], age: number) => void = () => {}, floor = floorOf()) {
  const roll = diceOf(seed)
  let guests: Guest[] = []
  for (let t = 0; t < 4; t += 0.1) guests = stroll(guests, floor, 0.1, roll)
  const event = startEvent(kind, guests, floor, roll)
  let isOn = true
  for (let t = 0; t < 110; t += 0.1) {
    isOn = isOn && runEvent(event, guests, floor, 0.1, roll)
    guests = stroll(guests, floor, 0.1, roll)
    look(guests, t)
  }

  return { event, guests, isOn }
}

test('a UFO is for the night, and an empty office has no events', () => {
  expect([possible(floorOf(1)).includes('ufo'), possible(floorOf(1, true)).includes('ufo'), possible({ ...floorOf(), rows: [] })]).toEqual([false, true, []])
})

test('the courier brings a box, several come for a slice, and in the end the courier is gone', () => {
  let eating = 0
  const { event, guests, isOn } = play('pizza', 5, all => (eating = Math.max(eating, all.filter(one => one.act?.what === 'eat').length)))
  expect([event.box !== null, eating > 2, isOn, guests.some(one => one.part !== null)]).toEqual([true, true, false, false])
})

test('near the boss everybody is busy, and nobody is any more when he has left', () => {
  let most = 0
  const { guests, isOn } = play('boss', 6, all => {
    const boss = all.find(one => one.part === 'boss')
    const busy = all.filter(one => one.act?.what === 'busy')
    most = Math.max(most, busy.length)
    if (boss) for (const one of busy) expect(Math.hypot(one.x - boss.x, one.y - boss.y)).toBeLessThan(170)
  })
  expect([most > 1, isOn, guests.some(one => one.part !== null || one.act?.what === 'busy')]).toEqual([true, false, false])
})

test('the conga line stays one line on the shared floor, and breaks up at the end', () => {
  const floor = floorOf(3)
  let longest = 0
  const { event, guests } = play('conga', 7, (all, age) => {
    if (age < 12 || age > 25) return
    const line = all.filter(one => one.act?.what === 'feel').map(one => one.x).sort((a, b) => a - b)
    longest = Math.max(longest, line.length)
    for (const one of all.filter(guest => guest.act?.what === 'feel')) expect(Math.abs(one.y - heightOf(floor, 2))).toBeLessThan(3)
  }, floor)
  expect([longest > 3, event.line.length > 3, guests.some(one => one.act?.what === 'feel')]).toEqual([true, true, false])
})

test('the cat runs to its prey round the furniture, wonders when it is gone, and goes home', () => {
  const floor = floorOf(2)
  const cat = newCat()
  const seen = { from: floor.from, to: floor.to }
  const prey = { x: 200, y: floor.end + 70 }
  const roll = diceOf(4)
  for (let t = 0; t < 9; t += 0.05) {
    live(cat, floor, 0.05, seen, prey, [], roll)
    expect([t, isBlocked(floor.solids.map(({ x0, x1, y0, y1 }) => ({ x0: x0 + 4, x1: x1 - 4, y0: y0 + 1, y1: y1 - 1 })), cat)]).toEqual([t, false])
  }
  expect(Math.hypot(cat.x - prey.x, cat.y - prey.y)).toBeLessThan(6)
  live(cat, floor, 0.05, seen, null, [], roll)
  expect(cat.puzzled).toBeGreaterThan(1)
  for (let t = 0; t < 14; t += 0.05) live(cat, floor, 0.05, seen, null, [], roll)
  expect(cat.y).toBe(STRIP)
})

test('the cat gets to a dot of light behind a table, from any side: it does not change its mind at each step', () => {
  const floor = floorOf(2)
  const y = heightOf(floor, 2)
  for (const [from, to] of [[20, 150], [150, 20]] as const) for (const [dy, down] of [[33, 0], [0, 33], [33, 33]] as const) {
    const cat = Object.assign(newCat(), { x: from, y: y + dy, pause: 0 })
    const prey = { x: to, y: y + down }
    let steps = 0
    while (Math.hypot(cat.x - prey.x, cat.y - prey.y) > 6 && steps < 300) {
      live(cat, floor, 1 / 30, { from: 0, to: 344 }, prey, [])
      steps += 1
    }
    expect([from, dy, down, steps < 300]).toEqual([from, dy, down, true])
  }
})

test('the cat sleeps in a bed for a while, gets down where it got up, and leaves a bed that is put away', () => {
  const floor = floorOf(1)
  const bed = { x: 60, y: floor.end + 60, on: { x: 62, y: floor.end + 30 } }
  const nap = () => {
    // A low roll chooses the nap, and the first bed.
    const cat = Object.assign(newCat(), { pause: 0.01 })
    let steps = 0
    while (!cat.isInBed && steps < 600) {
      live(cat, floor, 1 / 30, { from: 0, to: POD }, null, [bed], () => 0)
      steps += 1
    }
    expect([cat.x, cat.y, cat.pause > 10]).toEqual([62, floor.end + 30, true])

    return cat
  }
  const rested = nap()
  while (rested.isInBed) live(rested, floor, 1 / 30, { from: 0, to: POD }, null, [bed], () => 0.9)
  expect([rested.x, rested.y]).toEqual([60, floor.end + 60])
  const woken = nap()
  live(woken, floor, 1 / 30, { from: 0, to: POD }, null, [], () => 0.9)
  expect([woken.isInBed, woken.x]).toEqual([false, 60])
})

test('when a row grows for new desks, whoever plays below it moves down with the floor', () => {
  const floor = floorOf()
  const roll = diceOf(5)
  let guests: Guest[] = []
  for (let t = 0; t < 4; t += 0.1) guests = stroll(guests, floor, 0.1, roll)
  const event = startEvent('conga', guests, floor, roll)
  const go = (on: Floor) => { runEvent(event, guests, on, 0.1, roll); guests = stroll(guests, on, 0.1, roll) }
  for (let t = 0; t < 16; t += 0.1) go(floor)
  const line = guests.filter(one => one.act?.what === 'feel').map(one => one.id)
  const lower: Floor = { ...floor, rows: [{ y: 0, height: 134 }, { y: 134, height: 86 }], end: floor.end + 48 }
  go(lower)
  expect(line.length).toBeGreaterThan(2)
  for (const one of guests.filter(guest => line.includes(guest.id) && guest.act !== null)) expect(Math.abs(one.y - heightOf(lower, 2))).toBeLessThan(3)
})

// Picks up who leads an event after some seconds, holds them for a while, and lets them go somewhere else, as the person does for fun.
function played(kind: 'boss' | 'pizza', after: number, isThrown: boolean) {
  const floor = floorOf()
  const roll = diceOf(11)
  let guests: Guest[] = []
  for (let t = 0; t < 4; t += 0.1) guests = stroll(guests, floor, 0.1, roll)
  const event = startEvent(kind, guests, floor, roll)
  const lead = guests.find(one => one.part !== null)!
  let isOn = true
  let last = { x: 0, y: 0 }
  let gone = Infinity
  for (let t = 0; t < 200; t += 0.1) {
    if (Math.abs(t - after) < 0.05) liftGuest(lead)
    if (Math.abs(t - after - 3) < 0.05) {
      dropGuest(lead, guests, floor, { x: 250, y: heightOf(floor, 1) }, roll)
      if (isThrown) lead.act = soloAct('dizzy', 3.5)
    }
    isOn = isOn && runEvent(event, guests, floor, 0.1, roll)
    guests = stroll(guests, floor, 0.1, roll)
    if (guests.includes(lead)) last = { x: lead.x, y: lead.y }
    else gone = Math.min(gone, t)
  }

  return { event, last, gone, isOn, floor }
}

for (const kind of ['boss', 'pizza'] as const)
  for (const after of [3, 25, 80])
    for (const isThrown of [false, true])
      test(`the ${kind === 'boss' ? 'boss' : 'courier'} who is ${isThrown ? 'thrown' : 'put down'} after ${after} s goes on, and leaves by the door`, () => {
        const { event, last, gone, isOn, floor } = played(kind, after, isThrown)
        expect([gone < 200, isOn]).toEqual([true, false])
        expect(Math.hypot(last.x - EXIT.x, last.y - heightOf(floor, EXIT.lane) - EXIT.dy)).toBeLessThan(4)
        if (kind === 'pizza') expect(Math.abs(event.box!.y - heightOf(floor, 2))).toBeLessThan(15)
      })

test('whoever sits on the sofa stays seated when the boss comes by: to look busy does not make them stand on it', () => {
  const floor = floorOf()
  const roll = diceOf(3)
  const guests = stroll([], floor, 0.1, roll)
  const at = { lane: 2, x: 133, dy: SEAT }
  const [sitter, stander] = guests as [Guest, Guest, ...Guest[]]
  const calm = { path: [], pause: 0, act: null, wish: null, chat: null, duty: null, seat: null, isLeaving: false }
  Object.assign(sitter, calm, { at, x: at.x, y: heightOf(floor, 2) + SEAT, isSitting: true })
  Object.assign(stander, calm, { at: { lane: 2, x: 100, dy: 0 }, x: 100, y: heightOf(floor, 2), isSitting: false })
  const event = startEvent('boss', guests, floor, roll)
  Object.assign(guests.find(one => one.part === 'boss')!, { x: 120, y: heightOf(floor, 2) })
  runEvent(event, guests, floor, 0.1, roll)
  expect([sitter.isSitting, sitter.act, stander.act?.what]).toEqual([true, null, 'busy'])
})

test('nobody leads a conga line when nobody is there', () => {
  expect(possible({ ...floorOf(), crowd: 0 }).includes('conga')).toBe(false)
})

// ---- fireworks, the lion and the penguins

function fairFloor(columns = 1): Floor {
  const floor = floorOf(columns)
  const fair = fairOf(readPurse(null), floor)

  return { ...floor, fair, solids: [...floor.solids, ...fair.solids], seats: [...floor.seats, ...fair.seats] }
}
const isWell = (one: Guest) => one.act?.what !== 'feel' && one.pause <= 0 && Number.isFinite(one.x) && Number.isFinite(one.y)
const SHOWS = ['fireworks', 'lion', 'penguins'] as const

test('in the evening there can be fireworks by themselves, by day only when somebody calls for them', () => {
  const floor = floorOf()
  expect(SHOWS.every(kind => possible(floor).includes(kind))).toBe(true)
  const kindsAt = (phase: 'day' | 'dusk' | 'night') => new Set(Array.from({ length: 300 }, (_, i) => byItself(possible(floor), { phase, season: null }, () => i / 300)))
  expect(['day', 'dusk', 'night'].map(phase => kindsAt(phase as 'day').has('fireworks'))).toEqual([false, true, true])
  expect(byItself(['fireworks'], { phase: 'day', season: null })).toBe(null)
})

test('at Tet and at the Moon Festival the lion comes more often than anything else', () => {
  const partOf = (season: 'tet' | 'trungthu' | 'noel') => {
    const all = Array.from({ length: 600 }, (_, i) => byItself(possible(floorOf()), { phase: 'day', season }, () => i / 600))

    return all.filter(kind => kind === 'lion').length / all.filter(kind => kind === 'mouse').length
  }
  expect([partOf('tet') > 3, partOf('trungthu') > 3, partOf('noel') < 1.2]).toEqual([true, true, true])
})

for (const seed of [3, 4]) test(`the lion goes from one side to the other (dice ${seed}), and those who are near clap for it`, () => {
  const floor = floorOf(1)
  const roll = diceOf(seed)
  let guests = stroll([], floor, 0.1, roll)
  const event = startEvent('lion', guests, floor, roll)
  const begin = aheadOf(event, event.troupe!.x)
  let [isOn, age, most, last] = [true, 0, 0, 0]
  while (isOn && age < 100) {
    isOn = runEvent(event, guests, floor, 0.1, roll)
    guests = stroll(guests, floor, 0.1, roll)
    most = Math.max(most, guests.filter(one => one.act?.load === 'small' && one.act.what === 'feel').length)
    last = aheadOf(event, event.troupe!.x)
    age += 0.1
  }
  expect([begin < 0 || begin > POD, last < 0 || last > POD, begin < 0 === last < 0]).toEqual([true, true, false])
  expect([age > 20, age < 28, most > 1]).toEqual([true, true, true])
  // The whole of it is out of the window: also the drummer at the end.
  expect(Math.abs(last - POD / 2)).toBeGreaterThan(POD / 2 + LION.drummer)
})

test('a very wide floor makes the lion walk longer, not run', () => {
  const [narrow, wide] = [floorOf(1), floorOf(8)].map(floor => startEvent('lion', [], floor).troupe!.pace) as [number, number]
  expect([narrow < wide, wide <= 40]).toEqual([true, true])
})

test('the penguins stay in their order, one now and then slides, and all have left after about 20 seconds', () => {
  const floor = floorOf(1)
  const roll = diceOf(8)
  const event = startEvent('penguins', [], floor, roll)
  let [isOn, age] = [true, 0]
  const did = new Set<string>()
  while (isOn && age < 100) {
    isOn = runEvent(event, [], floor, 0.05, roll)
    age += 0.05
    event.birds.forEach((one, i) => {
      did.add(one.does)
      if (i > 0) expect(event.birds[i - 1]!.x - one.x).toBeGreaterThan(BIRDS.close - 1)
    })
  }
  expect([event.birds.length, [...did].sort()]).toEqual([6, ['slide', 'still', 'walk']])
  expect([age > 16, age < 24]).toEqual([true, true])
  for (const one of event.birds) expect(aheadOf(event, one.x) < 0 || aheadOf(event, one.x) > POD).toBe(true)
})

test('at most three rockets are in the air, all of them burst over the fair, and none is left at the end', () => {
  const floor = fairFloor()
  const fair = floor.fair!
  const roll = diceOf(6)
  let guests = stroll([], floor, 0.1, roll)
  const event = startEvent('fireworks', guests, floor, roll)
  let [isOn, most, glad] = [true, 0, 0]
  const seen = new Set<string>()
  while (isOn && event.age < 100) {
    isOn = runEvent(event, guests, floor, 0.1, roll)
    guests = stroll(guests, floor, 0.1, roll)
    most = Math.max(most, event.fires.length)
    glad = Math.max(glad, guests.filter(one => one.act?.what === 'feel').length)
    for (const { x, y } of event.fires) {
      seen.add(`${x} ${y}`)
      // Nothing of it comes near the desks above the shared floor.
      expect([x >= FIRE.wide, x <= POD - FIRE.wide, fair.top + y - FIRE.wide > floor.end + 80, fair.top + y + FIRE.high < fair.low]).toEqual([true, true, true, true])
    }
  }
  expect([most, seen.size > 8, glad > 0, event.fires, Math.round(event.age)]).toEqual([3, true, true, [], 14])
})

test('without a fair the fireworks are seen in the windows only', () => {
  const floor = floorOf()
  const event = startEvent('fireworks', [], floor)
  runEvent(event, [], floor, 0.1)
  expect([event.fires.length, event.fires.every(({ sky }) => sky.x >= 0 && sky.x < 1)]).toEqual([1, true])
})

// The window takes the event away in the middle when its size changes; the end comes by itself.
for (const kind of SHOWS) for (const stop of [6, Infinity]) test(`some seconds after ${kind} ${stop === 6 ? 'are stopped in the middle' : 'are over'} everybody strolls on as before`, () => {
  const floor = fairFloor()
  const roll = diceOf(12)
  let guests = stroll([], floor, 0.1, roll)
  // One who sits, one in the hand of the person, and one who was thrown.
  const [sitter, held, thrown] = guests as [Guest, Guest, Guest, ...Guest[]]
  Object.assign(sitter, { path: [], act: null, wish: null, chat: null, at: { lane: 2, x: 133, dy: SEAT }, x: 133, y: heightOf(floor, 2) + SEAT, isSitting: true, rest: 99, stay: 999 })
  liftGuest(held)
  Object.assign(thrown, { act: soloAct('dizzy', 3) })
  const event = startEvent(kind, guests, floor, roll)
  let isOn = true
  for (let t = 0; t < 45; t += 0.1) {
    isOn = isOn && t < stop && runEvent(event, guests, floor, 0.1, roll)
    guests = stroll(guests, floor, 0.1, roll)
    if (sitter.act !== null && t < 6) expect(sitter.isSitting).toBe(true)
    expect([held.act, held.pause]).toEqual([null, Infinity])
    if (t < 2) expect(thrown.act?.what).toBe('dizzy')
  }
  expect([isOn, guests.filter(one => one !== held).every(isWell)]).toEqual([false, true])
})

for (const kind of ['lion', 'penguins'] as const) test(`${kind}: a row that comes moves them down with the floor, and an empty office ends it`, () => {
  const floor = floorOf()
  const event: Happening = startEvent(kind, [], floor)
  const y = () => event.troupe?.y ?? event.birds[0]!.y
  runEvent(event, [], floor, 0.1)
  const before = y()
  const lower: Floor = { ...floor, rows: [...floor.rows, { y: 172, height: 86 }], end: floor.end + 86 }
  expect([runEvent(event, [], lower, 0.1), y() - before]).toEqual([true, 86])
  expect(runEvent(event, [], { ...floor, rows: [], end: 0 }, 0.1)).toBe(false)
})

test('the cat turns to penguins that are near and wonders, but stays where it is', () => {
  const floor = floorOf()
  const event = startEvent('penguins', [], floor, () => 0)
  const cat = Object.assign(newCat(), { x: 60, y: event.birds[0]!.y - 40, pause: 5 })
  Object.assign(event.birds[0]!, { x: 20 })
  wonder(event, cat)
  expect([cat.isFacingLeft, cat.puzzled > 0, cat.path, cat.isHunting]).toEqual([true, true, [], false])
  const far = Object.assign(newCat(), { pause: 5, y: -400 })
  wonder(event, far)
  expect(far.puzzled).toBe(0)
})
