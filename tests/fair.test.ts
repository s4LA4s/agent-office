import { expect, test } from 'claude-code/testing'

import { BLOCKS, EDGE, fairHeight, fairOf, plan } from '../window/fair'
import type { Fair } from '../window/fair'
import { SEAT, dropGuest, heightOf, landingOf, liftGuest, pointAt, stroll, wayTo } from '../window/guests'
import type { Floor, Guest } from '../window/guests'
import { propsOf } from '../window/props'
import { GOODS, readPurse } from '../window/shop'
import type { Purse } from '../window/shop'
import { seatsOf, solidsOf } from '../window/solids'
import type { Box } from '../window/solids'
import { usesOf } from '../window/uses'
import type { WareId } from '../window/wares'
import { POD } from '../window/world'

const ALL = GOODS.map(one => one.id)
const purseOf = (...owned: WareId[]): Purse => ({ ...readPurse(null), owned })
const diceOf = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const STATES: [string, WareId[]][] = [['nothing', []], ['three things', ['popcorn', 'claw', 'ballpit']], ['everything', ALL]]

function floorOf(columns: number, purse: Purse, rows = 2): Floor & { fair: Fair } {
  const list = Array.from({ length: rows }, (_, i) => ({ y: i * 100, height: 86 }))
  const ground = { rows: list, from: 0, to: columns * POD, end: rows * 100 }
  const fair = fairOf(purse, ground)

  return { ...ground, calls: [], isTaken: () => false, solids: [...solidsOf([], ground), ...fair.solids], seats: [...seatsOf([], ground), ...fair.seats], crowd: 1, uses: usesOf(propsOf([], ground, fair), []), season: null, isNight: false, isWild: true, fair }
}
const isInside = (boxes: readonly Box[], { x, y }: { x: number; y: number }) => boxes.some(({ x0, x1, y0, y1 }) => x > x0 - 3 && x < x1 + 3 && y > y0 && y < y1)

test('every thing of the shop has one home at the fair, however wide the window is, and stands in the window', () => {
  for (const columns of [1, 2, 3, 4, 5, 7]) {
    const { wares, items, low, top } = floorOf(columns, purseOf(...ALL)).fair
    expect(wares.map(one => one.id).sort()).toEqual([...ALL].sort())
    for (const { id, x, half, base } of [...wares, ...items]) expect([columns, id, x - half >= -2, x + half <= columns * POD + 2, base > top && base < low]).toEqual([columns, id, true, true, true])
    expect(low - top).toBe(fairHeight(columns * POD))
  }
})

// A meadow has no lower edge: bare earth below it would begin with a straight cut.
test('every block but the tables is there once, the columns are of similar height, and only meadow follows a meadow', () => {
  for (let columns = 1; columns < 9; columns += 1) {
    const all = plan(columns)
    expect(all.flat().filter(id => id !== 'tables' && id !== 'lawn').sort()).toEqual(['entrance', 'garden', 'park', 'stage', 'tent'])
    const highs = all.map(ids => ids.reduce((sum, id) => sum + BLOCKS[id].high, 0))
    expect([columns, all.length, Math.min(...highs) / Math.max(...highs) > 0.6]).toEqual([columns, columns, true])
    for (const ids of all) for (const [i, id] of ids.entries()) if (BLOCKS[id].meadow && ids[i + 1]) expect([columns, id, BLOCKS[ids[i + 1]!].meadow !== undefined]).toEqual([columns, id, true])
  }
})

// The person asked why there was brown and green side by side: below the first blocks the grass and the earth meet at one line at most.
test('the ground of the fair is no patchwork', () => {
  const first = Math.max(...(['entrance', 'stage', 'tent'] as const).map(id => BLOCKS[id].high))
  for (let columns = 1; columns < 9; columns += 1) for (let y = first + 1; y < fairHeight(columns * POD); y += 6) {
    // Below its last block a column goes on as that block.
    const greens = plan(columns).map(ids => { let low = 0; return BLOCKS[ids.find(id => (low += BLOCKS[id].high) > y) ?? ids.at(-1)!].meadow !== undefined })
    expect([columns, y, greens.filter((isGreen, i) => i > 0 && isGreen !== greens[i - 1]).length <= 1]).toEqual([columns, y, true])
  }
})

// The person sees the fair long before everything is bought: no home may be a bare spot.
test('in the home of a thing that is not on show stands something else, and it goes when the thing comes', () => {
  const partsOf = (purse: Purse) => floorOf(1, purse).fair.items.map(one => `${one.part} at ${one.x}`)
  for (const id of ALL) {
    const [without, shown, stored] = [purseOf(), purseOf(id), { ...purseOf(id), stored: [id] }].map(partsOf)
    expect([id, shown!.join() !== without!.join(), without!.length > 0]).toEqual([id, true, true])
    expect(stored).toEqual(without)
  }
})

for (const columns of [1, 2, 3, 4, 5])
  for (const [name, owned] of STATES)
    test(`in ${columns} column(s) with ${name} every place at the fair can be stood on`, () => {
      const floor = floorOf(columns, purseOf(...owned))
      const { lanes, solids } = floor.fair
      for (const lane of lanes) for (const x of [lane.via, ...lane.stops]) expect([x, lane.y, isInside(solids, { x, y: lane.y })]).toEqual([x, lane.y, false])
      for (const { id, places } of floor.uses.filter(one => one.prop.base > floor.fair.top)) for (const place of places) {
        // Those in the pit, those behind a table, and those who are on a thing, stand where the thing is.
        if (/ballpit|pool|pingpong|pond|swing|trampoline|koi|dancepad/.test(id)) continue
        expect([id, place.x, isInside(solids, place)]).toEqual([id, place.x, false])
      }
      // At this height below its lane a point would be a seat on the sofa.
      for (const spot of [...floor.uses.flatMap(one => one.places), ...floor.fair.seats.map(one => one.out)]) if (spot.y > floor.fair.top) expect(pointAt(floor, spot).dy).not.toBe(SEAT)
    })

for (const columns of [1, 2, 4])
  for (const [name, owned] of STATES)
    test(`in ${columns} column(s) with ${name} a free way leads from the office to every place and every seat`, () => {
      const floor = floorOf(columns, purseOf(...owned))
      const start = { x: 98, y: heightOf(floor, 3) }
      const goals = [...floor.uses.filter(one => one.prop.base > floor.fair.top).flatMap(one => one.places.map(({ x, y }) => ({ id: one.id, x, y }))), ...floor.fair.seats.map(one => ({ id: one.id, ...one.out }))]
      for (const goal of goals) {
        // Who has a place in a thing goes in: only that thing is no obstacle then.
        const others = floor.solids.filter(box => !isInside([box], goal))
        let from = start
        for (const to of wayTo(floor, start, goal)) {
          const steps = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y))
          for (let i = 0; i <= steps; i += 1) {
            const at = { x: from.x + ((to.x - from.x) * i) / (steps || 1), y: from.y + ((to.y - from.y) * i) / (steps || 1) }
            if (isInside(others, at)) throw new Error(`${goal.id} from ${start.x}: at ${at.x.toFixed(1)}, ${(at.y - floor.fair.top).toFixed(1)}`)
          }
          from = to
        }
        expect([goal.id, from.x, from.y]).toEqual([goal.id, goal.x, goal.y])
      }
    })

for (const columns of [1, 2, 3])
  test(`in ${columns} column(s) people come to the fair, play there, and walk round what stands in their way`, () => {
    const floor = floorOf(columns, purseOf('pool', 'jukebox', 'popcorn', 'ballpit', 'claw', 'wheel', 'koi', 'campfire', 'trampoline'))
    const roll = diceOf(11 + columns)
    let guests: Guest[] = []
    let [steps, there, busy, seated] = [0, 0, 0, 0]
    for (let t = 0; t < 90; t += 0.1) {
      guests = stroll(guests, floor, 0.1, roll)
      for (const one of guests) {
        if (one.y < floor.fair.top) continue
        there += 1
        if (one.seat !== null) seated += 1
        if (one.act !== null) busy += 1
        // Whoever goes to a place in a thing, or comes from it, crosses it.
        const goal = one.path.at(-1) ?? one.at
        if (one.seat !== null || one.act !== null || one.path.length < 2 || one.pause > 0 || isInside(floor.solids, { x: goal.x, y: heightOf(floor, goal.lane) + goal.dy })) continue
        steps += 1
        const isAtPlace = floor.uses.some(use => use.places.some(place => Math.hypot(place.x - one.x, place.y - one.y) < 32)) || floor.seats.some(seat => Math.hypot(seat.x - one.x, seat.y - one.y) < 14)
        if (isInside(floor.fair.solids, one) && !isAtPlace) throw new Error(`${one.id} at ${one.x.toFixed(1)}, ${(one.y - floor.fair.top).toFixed(1)}`)
      }
    }
    expect(steps).toBeGreaterThan(300)
    expect(there / 900).toBeGreaterThan(6)
    expect(busy / there).toBeGreaterThan(0.2)
    expect(seated).toBeGreaterThan(100)
  })

test('a game draws two who play, and nobody takes the place of another', () => {
  const floor = floorOf(1, purseOf('pool'))
  const roll = diceOf(3)
  let guests: Guest[] = []
  let most = 0
  for (let t = 0; t < 150; t += 0.1) {
    guests = stroll(guests, floor, 0.1, roll)
    const places = guests.filter(one => one.act?.prop === 'ware/pool').map(one => one.act!.place)
    expect(new Set(places).size).toBe(places.length)
    most = Math.max(most, places.length)
  }
  expect(most).toBeGreaterThan(2)
})

// The numbers of the lanes must not move when a session opens: everybody at the fair would run up to the office.
test('who is at the fair stays there when a row of areas is added', () => {
  const purse = purseOf('pool')
  const roll = diceOf(9)
  let guests: Guest[] = []
  for (let t = 0; t < 20; t += 0.1) guests = stroll(guests, floorOf(1, purse, 2), 0.1, roll)
  const before = guests.filter(one => one.y > floorOf(1, purse, 2).fair.top && one.act !== null).map(one => one.id)
  expect(before.length).toBeGreaterThan(1)
  const after = floorOf(1, purse, 3)
  guests = stroll(guests, after, 0.1, roll)
  for (const id of before) expect([id, guests.find(one => one.id === id)!.at.lane >= 1000]).toEqual([id, true])
})

test('who is let go over a booth of the fair comes down there and finds the way out', () => {
  const floor = floorOf(1, purseOf(...ALL))
  const roll = diceOf(5)
  let guests = stroll([], floor, 0.1, roll)
  const one = guests.find(guest => !guest.isLeaving && guest.stay > 40)!
  for (const [x, y] of [[27, 44], [132, 250], [42, 330]] as const) {
    const spot = { x, y: floor.end + EDGE + y }
    liftGuest(one)
    dropGuest(one, guests, floor, { x, y: landingOf(floor, spot.y, 0, x).y }, roll)
    for (let t = 0; t < 25 && (one.path.length > 0 || one.pause > 0); t += 0.1) guests = stroll(guests, floor, 0.1, roll)
    expect([x, y, one.path.length]).toEqual([x, y, 0])
    Object.assign(one, { act: null, wish: null, chat: null, seat: null, isSitting: false })
  }
})
