import { expect, test } from 'claude-code/testing'

import { heightOf, routeTo } from '../window/guests'
import type { Floor } from '../window/guests'
import { isBlocked, seatsOf, solidsOf } from '../window/solids'
import { DESK, FRAME, ROOMS, callerAfter, roomAt, suiteBox, suiteProps } from '../window/suite'
import { usesOf } from '../window/uses'
import { POD } from '../window/world'
import type { Bay } from '../window/world'

const calling = (id: string, since: number) => ({ id, room: { since } }) as unknown as Bay

test('the mark leads to whoever waits longest, then to the next one, and round again', () => {
  const all = [calling('young', 300), calling('old', 100), calling('middle', 200)]
  const seen: string[] = []
  let last: string | null = null
  for (let i = 0; i < 4; i += 1) seen.push((last = callerAfter(all, last)!.id))
  expect(seen).toEqual(['old', 'middle', 'young', 'old'])
  // The one it led to last was answered meanwhile: the longest wait counts again.
  expect(callerAfter(all.slice(0, 2), 'middle')!.id).toBe('old')
  expect(callerAfter([], 'old')).toBe(undefined)
})

test('the three rooms lie side by side in the width of one area, and each place in the block belongs to its room', () => {
  const at = { x: POD, y: 0 }
  expect(FRAME.x * 2 + FRAME.w).toBe(POD)
  expect(ROOMS.map(({ x }) => roomAt(at, { x: POD + x, y: DESK }))).toEqual(['director', 'shop', 'library'])
  expect([roomAt(at, { x: POD - 20, y: 40 }), roomAt(at, { x: POD + 86, y: 85 }), roomAt(at, { x: POD + 86, y: -20 })]).toEqual([undefined, undefined, undefined])
  for (let x = FRAME.x + 2; x < POD - FRAME.x - 2; x += 1) expect([x, roomAt(at, { x: POD + x, y: 20 }) !== undefined]).toEqual([x, true])
})

test('strollers pass before the rooms, and take an opening that the rooms leave free', () => {
  const ground = { rows: [{ y: 0, height: 86 }, { y: 86, height: 86 }], from: 0, to: 3 * POD, end: 178 }
  // In one line of areas the rooms stand anywhere, here over the opening at 2 areas.
  const at = { x: 1.6 * POD, y: 0 }
  const floor: Floor = { ...ground, calls: [], isTaken: () => false, solids: [...solidsOf([], ground), suiteBox(at)], seats: seatsOf([], ground), crowd: 1, uses: [], season: null, isNight: false, isWild: true, shut: { from: at.x, to: at.x + POD } }
  let from = { x: 2 * POD, y: heightOf(floor, 0) }
  for (const point of routeTo(floor, from, [{ lane: -1, x: 2 * POD, dy: 0 }])) {
    const to = { x: point.x, y: heightOf(floor, point.lane) + point.dy }
    for (let i = 0; i <= 20; i += 1) {
      const spot = { x: from.x + ((to.x - from.x) * i) / 20, y: from.y + ((to.y - from.y) * i) / 20 }
      expect([spot, isBlocked([suiteBox(at)], spot)]).toEqual([spot, false])
    }
    from = to
  }
  expect(from.y).toBe(heightOf(floor, -1))
})

test('a stroller can visit every room, and stands before it, beside whoever works there', () => {
  const uses = usesOf(suiteProps({ x: 0, y: 0 }), [])
  expect(uses.map(one => one.id)).toEqual(['suite/director', 'suite/shop', 'suite/library'])
  for (const { places, prop } of uses) for (const { x, y } of places) expect([isBlocked([suiteBox({ x: 0, y: 0 })], { x, y }), Math.abs(x - prop.x) > 10]).toEqual([false, true])
})
