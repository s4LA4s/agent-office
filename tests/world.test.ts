import { expect, test } from 'claude-code/testing'

import { advisorAnswered, advisorAsked, blocked, agentStarted, agentsListed, handedOver, newRecord, turnEnded, turnStarted } from '../hooks/record'
import { floorOf } from '../hooks/rooms'
import type { SessionRecord } from '../types'
import type { Floor } from '../window/guests'
import { carry, land, letGo, lift } from '../window/hands'
import type { Body } from '../window/hands'
import { solidsOf } from '../window/solids'
import { PARTY, POD, deskOf, heightOf, listen, modeOf, newWorld, rowsOf, spotOf, step, zoomFor } from '../window/world'
import type { Bay, Walker, World } from '../window/world'

const T0 = 1_000_000
const at = (id: string, order: number) => turnStarted(newRecord(id, id, T0 + order), T0)
const floor = (...records: SessionRecord[]) => floorOf(records.map(r => ({ ...r, beatAt: T0 })), T0)
const run = (world: World, seconds: number) => {
  for (let t = 0; t < seconds; t += 0.05) step(world, 0.05)
}
const helped = (r: SessionRecord, ...ids: string[]) => ids.reduce((all, id) => agentStarted(all, id, 'Explore', T0), r)
const listed = (r: SessionRecord, ended: string[]) =>
  agentsListed(r, r.agents.map(one => ({ id: one.id, status: ended.includes(one.id) ? 'completed' : 'running', tokenCount: 0 })), T0)
const isAt = (bay: Bay, who: { x: number; y: number }, place: Parameters<typeof spotOf>[1]) => {
  const spot = spotOf(bay, place)
  return Math.abs(who.x - spot.x) < 1 && Math.abs(who.y - spot.y) < 1
}

test('a window that opens finds everyone at their desk already', () => {
  const world = newWorld()
  listen(world, floor(helped(at('a', 0), 'x'), at('b', 1)))
  const [a] = world.bays
  expect(world.bays.map(bay => bay.id)).toEqual(['a', 'b'])
  expect([...a!.built].sort()).toEqual(['chair', 'desk', 'desk:0', 'laptop', 'rug'])
  expect(isAt(a!, a!.lead, 'desk')).toBe(true)
  expect(isAt(a!, a!.helpers.get('x')!, 'seat:0')).toBe(true)
})

test('for a new session someone comes in, sets up piece by piece, and sits down', () => {
  const world = newWorld()
  listen(world, floor(at('a', 0)))
  listen(world, floor(at('a', 0), at('new', 1)))
  const bay = world.bays[1]!
  expect([bay.built.size, isAt(bay, bay.lead, 'door')]).toEqual([0, true])
  const order: string[] = []
  for (let i = 0; i < 400 && (bay.lead.jobs.length > 0 || !bay.lead.isSettled); i += 1) {
    step(world, 0.05)
    for (const item of bay.built) if (!order.includes(item)) order.push(item)
  }
  expect(order.filter(item => item !== 'chair')).toEqual(['rug', 'desk', 'laptop'])
  expect([bay.built.has('chair'), isAt(bay, bay.helpers.get('advisor')!, 'advisor')]).toEqual([true, true])
  expect([bay.lead.isSettled, bay.lead.carry, isAt(bay, bay.lead, 'desk')]).toEqual([true, null, true])
})

test('a new helper carries its own desk in before it sits', () => {
  const world = newWorld()
  listen(world, floor(at('a', 0)))
  listen(world, floor(helped(at('a', 0), 'x')))
  const bay = world.bays[0]!
  const helper = bay.helpers.get('x')!
  step(world, 0.05)
  expect([helper.carry, bay.built.has('desk:0')]).toEqual(['desk', false])
  run(world, 8)
  expect([helper.isSettled, bay.built.has('desk:0'), isAt(bay, helper, 'seat:0')]).toEqual([true, true, true])
})

test('the lead rests on the sofa when its turn is over and goes back to work', () => {
  const world = newWorld()
  listen(world, floor(at('a', 0)))
  const { lead } = world.bays[0]!
  listen(world, floor(turnEnded(at('a', 0), false, T0)))
  run(world, 6)
  expect(isAt(world.bays[0]!, lead, 'sofa:0')).toBe(true)
  listen(world, floor(at('a', 0)))
  run(world, 6)
  expect(isAt(world.bays[0]!, lead, 'desk')).toBe(true)
})

test('a finished helper rests, then leaves, and its desk goes with it', () => {
  const world = newWorld()
  const r = helped(at('a', 0), 'x', 'y')
  listen(world, floor(r))
  const bay = world.bays[0]!
  const done = listed(r, ['x'])
  listen(world, floor(done))
  run(world, 6)
  expect(isAt(bay, bay.helpers.get('x')!, 'sofa:1')).toBe(true)
  listen(world, floor({ ...done, agents: done.agents.filter(one => one.id !== 'x') }))
  run(world, 8)
  expect([bay.helpers.has('x'), bay.helpers.has('y'), bay.built.has('desk:0'), bay.built.has('desk:1')]).toEqual([false, true, false, true])
})

test('a closed session packs up, and the ones after it close the gap', () => {
  const world = newWorld()
  listen(world, floor(at('a', 0), at('b', 1), at('c', 2)))
  listen(world, floor(at('a', 0), at('c', 2)))
  expect(world.bays.length).toBe(3)
  run(world, 10)
  expect(world.bays.map(bay => bay.id)).toEqual(['a', 'c'])
  expect(Math.abs(world.bays[1]!.at - world.bays[0]!.size) < 0.5).toBe(true)
})

test('areas never overlap while they grow, shrink and move', () => {
  const world = newWorld()
  listen(world, floor(at('a', 0), at('b', 1)))
  listen(world, floor(helped(at('a', 0), '1', '2', '3', '4', '5'), at('c', 2)))
  for (let i = 0; i < 200; i += 1) {
    step(world, 0.05)
    for (let n = 1; n < world.bays.length; n += 1) {
      const before = world.bays[n - 1]!
      expect(world.bays[n]!.at + 0.001 >= before.at + before.size).toBe(true)
    }
  }
})

test('a session that returns while it packs up stays', () => {
  const world = newWorld()
  listen(world, floor(at('a', 0), at('b', 1)))
  listen(world, floor(at('a', 0)))
  run(world, 0.5)
  listen(world, floor(at('a', 0), at('b', 1)))
  run(world, 14)
  const bay = world.bays[1]!
  expect([bay.id, bay.isLeaving, bay.lead.isSettled, bay.built.has('desk')]).toEqual(['b', false, true, true])
})

test('someone who asked for less motion sees every change at once', () => {
  const world = newWorld()
  world.isStill = true
  listen(world, floor(at('a', 0)))
  listen(world, floor(at('a', 0), helped(at('b', 1), 'x')))
  step(world, 0.05)
  const bay = world.bays[1]!
  expect([bay.lead.isSettled, bay.helpers.get('x')!.isSettled, bay.built.size]).toEqual([true, true, 5])
})

test('areas fill rows like words fill lines, and a row is as high as its highest area', () => {
  const area = (size: number, height = 86) => ({ size, height })
  expect(rowsOf([area(100), area(100, 134), area(100)], 250)).toEqual({
    rows: [{ y: 0, height: 134 }, { y: 134, height: 86 }],
    places: [{ x: 0, row: 0 }, { x: 100, row: 0 }, { x: 0, row: 1 }],
  })
  expect(rowsOf([area(100), area(100), area(100)], 300).rows.length).toBe(1)
  expect(rowsOf([area(400), area(100)], 250).places.map(one => one.row)).toEqual([0, 1])
  expect(rowsOf([], 250)).toEqual({ rows: [], places: [] })
})

test('the end of the first row stays free for the rooms of the office, also when nothing else fits beside them', () => {
  const area = { size: 172, height: 86 }
  const placed = (columns: number, count: number) => rowsOf(Array.from({ length: count }, () => area), columns * 172, 172).places.map(({ x, row }) => `${row}:${x / 172}`)
  expect(placed(1, 2)).toEqual(['1:0', '2:0'])
  expect(placed(3, 4)).toEqual(['0:0', '0:1', '1:0', '1:1'])
  // The rooms are there before the first session is.
  expect(rowsOf([], 172, 172).rows).toEqual([{ y: 0, height: 86 }])
  // In one line everything is beside them.
  expect(rowsOf([area, area], Infinity, 172).places.map(one => one.row)).toEqual([0, 0])
})

test('an area is only as high as its benches need', () => {
  const high = (count: number) => heightOf(floor(helped(at('a', 0), ...Array.from({ length: count }, (_, i) => `h${i}`))).rooms[0]!)
  expect([0, 1, 4, 5, 8, 12].map(high)).toEqual([86, 134, 134, 178, 178, 178])
})

test('in rows, areas slide to their new place when one grows or leaves', () => {
  const world = newWorld()
  world.across = 2 * POD
  listen(world, floor(at('a', 0), at('b', 1), at('c', 2)))
  step(world, 0.05)
  expect(world.bays.map(bay => bay.spot)).toEqual([{ x: 0, y: 0 }, { x: POD, y: 0 }, { x: 0, y: 86 }])
  listen(world, floor(helped(at('a', 0), 'x'), at('b', 1), at('c', 2)))
  step(world, 0.05)
  const c = world.bays.find(bay => bay.id === 'c')!
  expect([c.spot.y > 86, c.spot.y < 134, c.spot.y === world.rows[1]!.y]).toEqual([true, true, true])
  listen(world, floor(at('b', 1), at('c', 2)))
  run(world, 14)
  expect(world.bays.map(bay => [bay.id, Math.round(bay.spot.x), Math.round(bay.spot.y)])).toEqual([['b', 0, 0], ['c', POD, 0]])
})

test('a row stays high until the last one has left the bench', () => {
  const world = newWorld()
  const r = helped(at('a', 0), 'x', 'y')
  listen(world, floor(r))
  const bay = world.bays[0]!
  listen(world, floor(listed(r, ['x', 'y'])))
  let hidden = 0
  for (let i = 0; i < 300; i += 1) {
    step(world, 0.05)
    for (const who of bay.helpers.values()) if (who.y > world.rows[0]!.height) hidden += 1
  }
  expect([hidden, Math.round(world.rows[0]!.height)]).toEqual([0, 86])
})

test('back in one line, every area stands right after the one before it', () => {
  const world = newWorld()
  world.across = 2 * POD
  listen(world, floor(at('a', 0), at('b', 1), at('c', 2)))
  step(world, 0.05)
  world.across = null
  step(world, 0.05)
  expect(world.bays.map(bay => bay.spot)).toEqual([{ x: 0, y: 0 }, { x: POD, y: 0 }, { x: 2 * POD, y: 0 }])
})

test('a narrow window still gets the largest picture that fits, in half steps while it is small', () => {
  expect([0.4, 1.2, 1.8, 2.39, 2.6, 3.9, 6.2].map(zoomFor)).toEqual([1, 1, 1.5, 2, 2.5, 3, 6])
})

const given = (r: SessionRecord, from: string, to: string, kind: 'task' | 'report' | 'note' = 'task', now = T0) => handedOver(r, from, to, kind, now)
const until = (world: World, isTrue: () => boolean, most = 12) => {
  let t = 0
  for (; t < most && !isTrue(); t += 0.05) step(world, 0.05)
  return t < most
}

test('the lead brings the task to the desk of a new agent, once that one sits, and goes back to work', () => {
  const world = newWorld()
  listen(world, floor(at('a', 0)))
  listen(world, floor(given(helped(at('a', 0), 'x'), 'lead', 'x')))
  const bay = world.bays[0]!
  const x = bay.helpers.get('x')!
  step(world, 0.05)
  expect([x.carry, bay.lead.errand]).toEqual(['desk', null])
  expect(until(world, () => bay.lead.errand !== null)).toBe(true)
  expect(isAt(bay, x, 'seat:0')).toBe(true)
  expect(until(world, () => x.got !== null)).toBe(true)
  expect([isAt(bay, bay.lead, 'by:seat:0'), x.got?.kind]).toEqual([true, 'task'])
  run(world, 4)
  expect([isAt(bay, bay.lead, 'desk'), bay.lead.errand, x.got]).toEqual([true, null, null])
})

test('one trip is made once, however often the office is told of it', () => {
  const world = newWorld()
  const r = given(helped(at('a', 0), 'x'), 'x', 'lead', 'note')
  listen(world, floor(helped(at('a', 0), 'x')))
  const bay = world.bays[0]!
  let trips = 0
  let isOut = false
  for (let i = 0; i < 300; i += 1) {
    if (i % 20 === 0) listen(world, floor(r))
    step(world, 0.05)
    const isNow = bay.helpers.get('x')!.errand !== null
    if (isNow && !isOut) trips += 1
    isOut = isNow
  }
  expect(trips).toBe(1)
})

test('a window that opens does not play the trips made before', () => {
  const world = newWorld()
  listen(world, floor(given(helped(at('a', 0), 'x'), 'lead', 'x')))
  step(world, 0.05)
  expect([world.bays[0]!.lead.errand, isAt(world.bays[0]!, world.bays[0]!.lead, 'desk')]).toEqual([null, true])
})

test('the lead waits at its desk for a report, though its turn is over, and then rests', () => {
  const world = newWorld()
  const r = helped(at('a', 0), 'x')
  listen(world, floor(r))
  const bay = world.bays[0]!
  const x = bay.helpers.get('x')!
  listen(world, floor(turnEnded(listed(r, ['x']), false, T0)))
  expect(until(world, () => bay.lead.got !== null)).toBe(true)
  expect([bay.lead.got?.kind, isAt(bay, bay.lead, 'desk'), isAt(bay, x, 'by:desk')]).toEqual(['report', true, true])
  run(world, 6)
  expect([isAt(bay, bay.lead, 'sofa:0'), isAt(bay, x, 'sofa:1')]).toEqual([true, true])
})

test('an agent with no place left on the sofa still brings its report before it leaves', () => {
  const world = newWorld()
  const r = helped(at('a', 0), 'x', 'y', 'z')
  listen(world, floor(r))
  const bay = world.bays[0]!
  listen(world, floor(listed(r, ['x', 'y', 'z'])))
  let reports = 0
  for (let i = 0; i < 400; i += 1) {
    step(world, 0.05)
    if (bay.lead.got?.age === 0) reports += 1
  }
  expect([reports, bay.helpers.size]).toEqual([3, 3])
})

test('two who bring each other something never run past each other or get stuck', () => {
  const world = newWorld()
  const r = helped(at('a', 0), 'x', 'y')
  listen(world, floor(r))
  const bay = world.bays[0]!
  const [x, y] = [bay.helpers.get('x')!, bay.helpers.get('y')!]
  listen(world, floor(given(given(r, 'x', 'y', 'note'), 'y', 'x', 'note')))
  let isBothOut = false
  const got = new Set<string>()
  for (let i = 0; i < 300; i += 1) {
    step(world, 0.05)
    isBothOut ||= x.errand !== null && y.errand !== null
    if (x.got) got.add('x')
    if (y.got) got.add('y')
  }
  expect([isBothOut, got.size, isAt(bay, x, 'seat:0'), isAt(bay, y, 'seat:1')]).toEqual([false, 2, true, true])
})

test('a session that closes in the middle of a trip still empties', () => {
  const world = newWorld()
  const r = helped(at('a', 0), 'x')
  listen(world, floor(r, at('b', 1)))
  listen(world, floor(given(r, 'lead', 'x'), at('b', 1)))
  run(world, 0.5)
  expect(world.bays[0]!.lead.errand === null).toBe(false)
  listen(world, floor(at('b', 1)))
  run(world, 12)
  expect(world.bays.map(bay => bay.id)).toEqual(['b'])
})

test('less motion means no trips at all', () => {
  const world = newWorld()
  world.isStill = true
  const r = helped(at('a', 0), 'x')
  listen(world, floor(r))
  listen(world, floor(given(r, 'lead', 'x')))
  step(world, 0.05)
  world.isStill = false
  run(world, 1)
  expect([world.bays[0]!.lead.errand, isAt(world.bays[0]!, world.bays[0]!.lead, 'desk')]).toEqual([null, true])
})

test('nobody walks through a desk, whoever goes to whom', () => {
  const world = newWorld()
  const ids = Array.from({ length: 8 }, (_, i) => `h${i}`)
  const r = helped(at('a', 0), ...ids)
  listen(world, floor(r))
  const bay = world.bays[0]!
  const desks = [{ x: 44, base: 70 }, ...ids.map((_, i) => deskOf(i))]
  const pairs = [['lead', 'h0'], ['h1', 'h6'], ['h7', 'lead'], ['h4', 'h3'], ['lead', 'advisor'], ['h2', 'h5']] as const
  let through = 0
  for (const [from, to] of pairs) {
    listen(world, floor(given(r, from, to, 'note', T0 + pairs.findIndex(one => one[0] === from) * 10_000)))
    for (let i = 0; i < 160; i += 1) {
      step(world, 0.05)
      for (const { x, y, isSettled } of [bay.lead, ...bay.helpers.values()]) {
        if (!isSettled && desks.some(desk => Math.abs(x - desk.x) < 14 && y > desk.base - 9 && y < desk.base - 1)) through += 1
      }
    }
  }
  expect([through, bay.played.size]).toEqual([0, 6])
})

test('the lead asks the advisor at its chair and brings the advice home; the advisor never leaves', () => {
  const world = newWorld()
  const r = at('a', 0)
  listen(world, floor(r))
  const bay = world.bays[0]!
  const advisor = bay.helpers.get('advisor')!
  expect([isAt(bay, advisor, 'advisor'), bay.built.has('desk:0')]).toEqual([true, false])
  listen(world, floor(advisorAsked(r, undefined, 'c', T0)))
  expect(until(world, () => bay.lead.errand?.isHanding === true)).toBe(true)
  run(world, 9)
  expect([isAt(bay, bay.lead, 'by:advisor'), isAt(bay, advisor, 'advisor'), bay.lead.got]).toEqual([true, true, null])
  listen(world, floor(advisorAnswered(advisorAsked(r, undefined, 'c', T0), 'c')))
  expect(until(world, () => bay.lead.got !== null)).toBe(true)
  expect([bay.lead.got?.kind, advisor.got]).toEqual(['advice', null])
  run(world, 4)
  expect([isAt(bay, bay.lead, 'desk'), isAt(bay, advisor, 'advisor')]).toEqual([true, true])
})

const asleep = (world: World) => until(world, () => world.bays[0]!.awake === 0)

test('the advisor dozes in every area, wakes only when shaken, and dozes off again', () => {
  const world = newWorld()
  listen(world, floor(at('a', 0)))
  const bay = world.bays[0]!
  const advisor = bay.helpers.get('advisor')!
  run(world, 1)
  expect([bay.awake, isAt(bay, advisor, 'advisor')]).toEqual([0, true])
  const r = given(agentStarted(at('a', 0), 'v', 'advisor', T0), 'lead', 'v')
  listen(world, floor(r))
  expect(until(world, () => bay.lead.errand?.isHanding === true)).toBe(true)
  step(world, 0.05)
  expect(bay.awake).toBe(0)
  expect(until(world, () => bay.awake > 0, 2)).toBe(true)
  expect(until(world, () => advisor.got?.kind === 'task')).toBe(true)
  run(world, 20)
  expect(bay.awake > 0).toBe(true)
  listen(world, floor(listed(r, ['v'])))
  expect(until(world, () => bay.lead.got?.kind === 'report')).toBe(true)
  expect([bay.helpers.size, asleep(world), isAt(bay, advisor, 'advisor')]).toEqual([1, true, true])
})

test('a window that opens while the advisor works finds it awake', () => {
  const world = newWorld()
  listen(world, floor(agentStarted(at('a', 0), 'v', 'advisor', T0)))
  step(world, 0.05)
  expect(world.bays[0]!.awake > 0).toBe(true)
})

test('someone who has to leave goes, though a paper for them was still to come', () => {
  const world = newWorld()
  const r = helped(at('a', 0), 'x', 'y')
  listen(world, floor(r))
  const bay = world.bays[0]!
  const sent = given(given(r, 'lead', 'y', 'note'), 'lead', 'x', 'note')
  listen(world, floor(sent))
  run(world, 0.3)
  listen(world, floor({ ...sent, agents: sent.agents.filter(one => one.id !== 'x') }))
  run(world, 10)
  expect([bay.helpers.has('x'), bay.helpers.has('y')]).toEqual([false, true])
})

test('an agent called back from the sofa brings a desk again', () => {
  const world = newWorld()
  const r = helped(at('a', 0), 'x')
  listen(world, floor(r))
  const bay = world.bays[0]!
  const resting = listed(r, ['x'])
  listen(world, floor(resting))
  run(world, 8)
  expect([isAt(bay, bay.helpers.get('x')!, 'sofa:1'), bay.built.has('desk:0')]).toEqual([true, false])
  listen(world, floor(helped(resting, 'x')))
  run(world, 12)
  expect([isAt(bay, bay.helpers.get('x')!, 'seat:0'), bay.built.has('desk:0')]).toEqual([true, true])
})

test('an area that returns while it packs up gets every desk back', () => {
  const world = newWorld()
  const r = helped(at('b', 1), 'x')
  listen(world, floor(at('a', 0), r))
  listen(world, floor(at('a', 0)))
  run(world, 0.5)
  listen(world, floor(at('a', 0), r))
  run(world, 16)
  expect([...world.bays[1]!.built].sort()).toEqual(['chair', 'desk', 'desk:0', 'laptop', 'rug'])
})

test('a task that ends is danced for a while, then the office is calm again', () => {
  const world = newWorld()
  const r = at('a', 0)
  listen(world, floor(r))
  expect(modeOf(world.bays[0]!)).toBe(null)
  listen(world, floor(turnEnded(r, false, T0)))
  expect(modeOf(world.bays[0]!)).toBe('dance')
  listen(world, floor(turnEnded(r, false, T0)))
  run(world, PARTY + 1)
  expect(modeOf(world.bays[0]!)).toBe(null)
})

test('a window that opens later does not celebrate old work, and new work ends the party', () => {
  const r = at('a', 0)
  const late = newWorld()
  listen(late, floor(turnEnded(r, false, T0)), T0 + 5 * 60_000)
  expect(modeOf(late.bays[0]!)).toBe(null)
  const world = newWorld()
  listen(world, floor(r))
  listen(world, floor(turnEnded(r, false, T0)))
  listen(world, floor(turnStarted(r, T0)))
  expect(modeOf(world.bays[0]!)).toBe(null)
})

test('a window that loads itself again just as a task ends does not miss the party', () => {
  const world = newWorld()
  listen(world, floor(turnEnded(at('a', 0), false, T0)), T0 + 3_000)
  expect(modeOf(world.bays[0]!)).toBe('dance')
  run(world, PARTY + 1)
  listen(world, floor(turnEnded(at('a', 0), false, T0)), T0 + 30_000)
  expect(modeOf(world.bays[0]!)).toBe(null)
})

test('a question to the person is carried around at first, then mostly held still, and stops with the answer', () => {
  const world = newWorld()
  const r = at('a', 0)
  listen(world, floor(blocked(r, true, T0)))
  const bay = world.bays[0]!
  const modes: Record<string, string | null> = {}
  for (const seconds of [5, 60, 122, 300, 700]) {
    run(world, seconds - bay.alarm)
    modes[seconds] = modeOf(bay)
  }
  expect(modes).toEqual({ 5: 'run', 60: 'stand', 122: 'run', 300: 'stand', 700: 'stand' })
  listen(world, floor(r))
  step(world, 0.05)
  expect([modeOf(bay), bay.alarm]).toEqual([null, 0])
})

test('areas do not all look alike: decoration and direction differ, and neighbours never share a decoration', () => {
  const world = newWorld()
  listen(world, floor(...Array.from({ length: 24 }, (_, i) => at(`5f1c-${i * 7919}`, i))))
  expect(new Set(world.bays.map(bay => bay.kit)).size).toBeGreaterThan(5)
  expect(new Set(world.bays.map(bay => bay.isMirrored)).size).toBe(2)
  for (const [i, bay] of world.bays.entries()) if (i > 0) expect(bay.kit === world.bays[i - 1]!.kit).toBe(false)
})

const ground = (world: World): Floor => {
  const last = world.rows.at(-1)!
  const size = { rows: world.rows, from: 0, to: Math.max(POD, world.across ?? 0), end: last.y + last.height + 6 }

  // No seats: these tests are about the way back. What a seat does is in solids.test.ts.
  return { ...size, calls: [], isTaken: () => false, solids: solidsOf(world.bays, size), seats: [], crowd: 1, uses: [], season: null, isNight: false, isWild: true }
}
const bodyOf = (bay: Bay, who: Walker): Body => ({ kind: 'worker', who, bay })
const inOffice = (bay: Bay, { x, y }: Walker) => ({ x: bay.spot.x + (bay.isMirrored ? POD - x : x), y: bay.spot.y + y })
// Held for some seconds over a place, then dropped there.
const drag = (world: World, body: Body, x: number, y: number, seconds = 1) => {
  const caught = lift(body)
  for (let t = 0; t < seconds; t += 0.05) {
    step(world, 0.05)
    carry(caught, { x, y }, 1000, ground(world), 0.05)
  }
  letGo(caught, ground(world), [], world.bays)
  for (let i = 0; i < 40 && !carry(caught, { x, y }, 1000, ground(world), 0.05); i += 1) step(world, 0.05)
  land(caught, [], ground(world), world.isStill)
}
const inRowsOf = (...ids: string[]) => {
  const world = newWorld()
  world.across = 2 * POD
  listen(world, floor(...ids.map((id, i) => (i === 0 ? helped(at(id, i), 'x') : at(id, i)))))
  step(world, 0.05)
  return world
}

test('a worker who was dropped anywhere runs back to the own seat, and only through the openings', () => {
  const world = inRowsOf(...Array.from({ length: 5 }, (_, i) => `5f1c-${i * 7919}`))
  expect(new Set(world.bays.map(bay => bay.isMirrored)).size).toBe(2)
  for (const [i, bay] of world.bays.entries()) {
    for (const who of [bay.lead, ...bay.helpers.values()]) {
      for (const [x, y] of [[30, -30], [300, 60], [90, 150], [200, 260], [60, 420], [bay.spot.x + 90, bay.spot.y + 40]] as const) {
        drag(world, bodyOf(bay, who), x, y, 0.2)
        const screens = [...world.rows.map(row => row.y), ground(world).end]
        for (let t = 0; t < 14 && !who.isSettled; t += 0.05) {
          step(world, 0.05)
          const spot = inOffice(bay, who)
          const isInScreen = screens.some(top => spot.y > top + 2 && spot.y < top + 21)
          if (isInScreen) expect([i, x, y, Math.min(...[0, 1, 2].map(n => Math.abs(spot.x - n * POD))) < 6]).toEqual([i, x, y, true])
        }
        expect([i, who.figure.id, x, y, who.isSettled, who.isAstray, isAt(bay, who, who.home)]).toEqual([i, who.figure.id, x, y, true, false, true])
      }
    }
  }
})

test('the seat is empty while somebody is held, and nothing else in the office moves for it', () => {
  const world = inRowsOf('a', 'b', 'c')
  const bay = world.bays[0]!
  const before = JSON.stringify([world.rows, world.bays.map(one => one.spot), [...bay.built]])
  drag(world, bodyOf(bay, bay.helpers.get('x')!), 200, 420, 3)
  expect(bay.helpers.get('x')!.isSettled).toBe(false)
  step(world, 0.05)
  expect(JSON.stringify([world.rows, world.bays.map(one => one.spot), [...bay.built]])).toBe(before)
})

test('an errand still happens when the one who runs it is carried off on the way', () => {
  const world = newWorld()
  const r = helped(at('a', 0), 'x')
  listen(world, floor(r))
  const bay = world.bays[0]!
  listen(world, floor(given(r, 'lead', 'x')))
  run(world, 0.4)
  expect(bay.lead.errand === null).toBe(false)
  drag(world, bodyOf(bay, bay.lead), 120, 150)
  expect(bay.helpers.get('x')!.got).toBe(null)
  expect(until(world, () => bay.helpers.get('x')!.got?.kind === 'task')).toBe(true)
  run(world, 4)
  expect([isAt(bay, bay.lead, 'desk'), bay.lead.errand]).toEqual([true, null])
})

test('a paper waits for somebody who is carried off just before it arrives', () => {
  const world = newWorld()
  const r = helped(at('a', 0), 'x')
  listen(world, floor(r))
  const bay = world.bays[0]!
  const x = bay.helpers.get('x')!
  listen(world, floor(given(r, 'lead', 'x')))
  expect(until(world, () => bay.lead.errand?.isHanding === true)).toBe(true)
  const caught = lift(bodyOf(bay, x))
  run(world, 5)
  expect([x.got, isAt(bay, bay.lead, 'by:seat:0')]).toEqual([null, true])
  letGo(caught, ground(world), [], world.bays)
  while (!carry(caught, { x: 0, y: 0 }, 1000, ground(world), 0.05));
  land(caught, [], ground(world), false)
  expect(until(world, () => x.got?.kind === 'task')).toBe(true)
  expect(isAt(bay, x, 'seat:0')).toBe(true)
})

test('the advisor wakes in the hand of the person, and dozes off again in the chair', () => {
  const world = newWorld()
  listen(world, floor(at('a', 0)))
  const bay = world.bays[0]!
  run(world, 1)
  expect(bay.awake).toBe(0)
  drag(world, bodyOf(bay, bay.helpers.get('advisor')!), 40, 150)
  expect(bay.awake > 0).toBe(true)
  expect([asleep(world), isAt(bay, bay.helpers.get('advisor')!, 'advisor')]).toEqual([true, true])
})

test('the hand cannot keep somebody whose session closes: the area still empties', () => {
  const world = newWorld()
  listen(world, floor(at('a', 0), at('b', 1)))
  const bay = world.bays[1]!
  const caught = lift(bodyOf(bay, bay.lead))
  listen(world, floor(at('a', 0)))
  let isDown = false
  for (let i = 0; i < 40 && !isDown; i += 1) isDown = carry(caught, { x: 60, y: 40 }, 1000, ground(world), 0.05)
  expect(isDown).toBe(true)
  land(caught, [], ground(world), false)
  run(world, 14)
  expect(world.bays.map(one => one.id)).toEqual(['a'])
})

test('with less motion somebody can still be held, and is back at once', () => {
  const world = newWorld()
  world.isStill = true
  listen(world, floor(at('a', 0)))
  const bay = world.bays[0]!
  const caught = lift(bodyOf(bay, bay.lead))
  step(world, 0.05)
  expect(bay.lead.isSettled).toBe(false)
  letGo(caught, ground(world), [], world.bays)
  carry(caught, { x: 0, y: 0 }, 1000, ground(world), Infinity)
  land(caught, [], ground(world), true)
  step(world, 0.05)
  expect([bay.lead.isSettled, isAt(bay, bay.lead, 'desk')]).toEqual([true, true])
})
