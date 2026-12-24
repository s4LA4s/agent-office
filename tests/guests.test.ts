import { expect, test } from 'claude-code/testing'

import { SEAT, crowdFor, dropGuest, heightOf, landingOf, liftGuest, stroll } from '../window/guests'
import type { Call, Floor, Guest } from '../window/guests'
import { bodiesOf, bodyAt } from '../window/hands'
import { seatsOf, solidsOf } from '../window/solids'
import { POD } from '../window/world'

const KEPT = [[8, 66], [76, 114], [118, 146]] as const
const isTaken = (_: number, x: number) => KEPT.some(([from, to]) => x % POD > from && x % POD < to)
const floorOf = (heights: number[], columns = 1, calls: Call[] = []): Floor => {
  const rows = heights.map((height, i) => ({ y: heights.slice(0, i).reduce((sum, one) => sum + one, 0), height }))
  const ground = { rows, from: 0, to: columns * POD, end: heights.reduce((sum, one) => sum + one, 0) + 6 }

  return { ...ground, calls, isTaken, solids: solidsOf([], ground), seats: seatsOf([], ground), crowd: 1, uses: [], season: null, isNight: false, isWild: true }
}
// The same dice at every run, so that a failure can be seen again.
const diceOf = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const watch = (floor: Floor, seconds: number, seed: number, look: (guests: Guest[]) => void = () => {}, start: Guest[] = []) => {
  const roll = diceOf(seed)
  let guests = start
  for (let t = 0; t < seconds; t += 0.1) look((guests = stroll(guests, floor, 0.1, roll)))
  return guests
}

test('the office is full the moment the window opens, and stays full while people come and go', () => {
  const floor = floorOf([86, 134], 2)
  const first = stroll([], floor, 0, diceOf(7))
  expect(first.length).toBe(crowdFor(floor))
  expect(first.length).toBeGreaterThan(14)
  let least = Infinity
  const later = watch(floor, 400, 7, guests => (least = Math.min(least, guests.length)))
  expect(least).toBeGreaterThan(crowdFor(floor) - 5)
  expect(later.some(one => first.every(old => old.id !== one.id))).toBe(true)
})

test('nobody stops in front of Claude, the advisor or the files: the first two tell how the work stands, and the files are there to click', () => {
  const floor = floorOf([86, 134], 2)
  const waits = new Map<string, number>()
  watch(floor, 300, 11, guests => {
    for (const one of guests) waits.set(one.id, one.path.length === 0 && one.at.lane >= 0 && one.at.lane < floor.rows.length && isTaken(one.at.lane, one.at.x) ? (waits.get(one.id) ?? 0) + 0.1 : 0)
    expect(Math.max(...waits.values())).toBeLessThan(0.35)
  })
})

test('people go from row to row through the openings, never through a partition', () => {
  const floor = floorOf([86, 134], 2)
  let crossings = 0
  watch(floor, 300, 3, guests => {
    for (const { x, y } of guests) for (const row of floor.rows) {
      // A partition stands on the floor from here to here; the lane before it ends just above.
      if (y < row.y + 2 || y > row.y + 22) continue
      crossings += 1
      expect(Math.min(...[0, 1, 2].map(i => Math.abs(x - i * POD)))).toBeLessThan(6)
    }
  })
  expect(crossings).toBeGreaterThan(100)
})

test('they sit on the shared sofa only, because the sofa of an area is for agents that rest', () => {
  const floor = floorOf([86])
  let sat = 0
  watch(floor, 300, 5, guests => {
    for (const one of guests.filter(guest => guest.isSitting)) {
      sat += 1
      expect([one.at.lane, one.at.dy]).toEqual([floor.rows.length, SEAT])
    }
  })
  expect(sat).toBeGreaterThan(50)
})

test('when a session closes, the people of its row walk on instead of standing in the air', () => {
  const before = watch(floorOf([86, 86, 86]), 20, 9)
  const floor = floorOf([86])
  const after = watch(floor, 60, 9, () => {}, before)
  expect(after.length).toBeLessThan(before.length)
  for (const one of after.filter(guest => guest.path.length === 0)) expect(Math.abs(one.y - heightOf(floor, one.at.lane) - one.at.dy)).toBeLessThan(2.1)
})

test('an office without a session is empty', () => expect(stroll([], floorOf([]), 0.1, diceOf(1))).toEqual([]))

const call = (mode: Call['mode'], lane = 0): Call => ({ id: `area${lane}`, mode, lane, from: 0, to: POD, at: mode === 'dance' ? 133 : 44 })
const crewOf = (guests: Guest[]) => guests.filter(one => one.duty !== null)

test('when a task is done, people come to that area and dance there, not on Claude', () => {
  const floor = floorOf([86, 86], 1, [call('dance', 1)])
  const crew = crewOf(watch(floor, 9, 21, () => {}, watch(floorOf([86, 86]), 5, 21)))
  expect(crew.length).toBe(4)
  for (const one of crew) expect([one.at.lane, one.path.length, Math.abs(one.x - 133) > 13]).toEqual([1, 0, true])
  expect(new Set(crew.map(one => one.x)).size).toBe(4)
})

test('when Claude needs the person, one runner with the sign covers the whole lane and does not stop', () => {
  const floor = floorOf([86, 86], 1, [call('run')])
  const start = watch(floor, 8, 4, () => {}, watch(floorOf([86, 86]), 5, 4))
  const seen: number[] = []
  // At the end of the lane the runner needs one step to turn round.
  let [still, longest] = [0, 0]
  watch(floor, 12, 4, guests => {
    expect(crewOf(guests).length).toBe(1)
    for (const one of crewOf(guests)) seen.push(one.x)
    still = crewOf(guests).every(one => one.path.length === 0) ? still + 1 : 0
    longest = Math.max(longest, still)
  }, start)
  expect([Math.min(...seen) < 20, Math.max(...seen) > POD - 20, longest]).toEqual([true, true, 1])
})

test('a call that lasts ends in somebody who stands still, so that it does not wear anybody out', () => {
  const running = watch(floorOf([86], 1, [call('run')]), 10, 8)
  const standing = watch(floorOf([86], 1, [call('stand')]), 10, 8, () => {}, running)
  const places = crewOf(standing).map(one => one.x)
  expect(places.length).toBe(1)
  expect(crewOf(watch(floorOf([86], 1, [call('stand')]), 20, 9, () => {}, standing)).map(one => one.x)).toEqual(places)
})

test('when it is over, everybody strolls on', () => {
  const party = watch(floorOf([86], 1, [call('dance')]), 10, 13)
  expect(crewOf(party).length).toBe(4)
  expect(crewOf(watch(floorOf([86]), 0.2, 13, () => {}, party))).toEqual([])
})

// Where the partitions of a floor stand, the one before the shared floor too.
const screensOf = (floor: Floor) => [...floor.rows.map(row => row.y), floor.end]
const isInScreen = (floor: Floor, { x, y }: { x: number; y: number }) => screensOf(floor).some(at => y > at + 2 && y < at + 22) && Math.min(...[0, 1, 2].map(i => Math.abs(x - i * POD))) >= 6

test('a stroller who was dropped anywhere walks on by the lanes and the openings: a drop must not teach people to walk through partitions', () => {
  const floor = floorOf([86, 134], 2)
  const roll = diceOf(17)
  let guests = watch(floor, 3, 17)
  const walked: boolean[] = []
  for (let y = -40; y < 380; y += 30) {
    const one = guests.find(guest => guest.duty === null && guest.stay > 20)!
    liftGuest(one)
    const x = 9 + ((y + 40) * 7) % 320
    // Alone: beside somebody they would stay for a chat.
    dropGuest(one, [one], floor, { x, y: landingOf(floor, y).y }, roll)
    const seen: { x: number; y: number }[] = []
    for (let t = 0; t < 18; t += 0.1) {
      guests = stroll(guests, floor, 0.1, roll)
      seen.push({ x: one.x, y: one.y })
    }
    expect(seen.filter(spot => isInScreen(floor, spot))).toEqual([])
    walked.push(seen.some(spot => Math.hypot(spot.x - x, spot.y - seen[0]!.y) > 20))
  }
  // One or the other finds a place, or company, close by.
  expect(walked.filter(Boolean).length).toBeGreaterThan(walked.length * 0.7)
})

test('whoever is let go over a partition comes down on the nearer side of it, never on top', () => {
  const floor = floorOf([86, 134], 1)
  for (let y = -7; y < 400; y += 1) {
    const { y: down } = landingOf(floor, y)
    expect([y, screensOf(floor).some(at => down > at - 2 && down < at + 24), Math.abs(down - y) < 14]).toEqual([y, false, true])
  }
})

test('a click that picks somebody up for a moment does not send them to another area', () => {
  const floor = floorOf([86, 134], 1)
  // Held by the head, the feet of Claude at the desk hang a bit over the next partition; those of a stroller by the wall over the first.
  expect(landingOf(floor, 93, 8).lane).toBe(0)
  expect(landingOf(floor, -5, 8).lane).toBe(-1)
})

test('nobody is moved by the office, or joined for a chat, while the person holds them', () => {
  const floor = floorOf([86, 86])
  const guests = watch(floor, 4, 31)
  const one = guests[0]!
  liftGuest(one)
  const spot = { x: one.x, y: one.y }
  watch(floor, 60, 31, all => expect([all.includes(one), { x: one.x, y: one.y }, all.some(other => other.chat === one.id)]).toEqual([true, spot, false]), guests)
})

test('a dancer who was dropped goes back to the party', () => {
  const floor = floorOf([86, 86], 1, [call('dance', 1)])
  const guests = watch(floor, 9, 21)
  const one = crewOf(guests)[0]!
  liftGuest(one)
  dropGuest(one, guests, floor, { x: 90, y: landingOf(floor, 230).y }, diceOf(5))
  watch(floor, 12, 21, () => {}, guests)
  expect([one.duty?.mode, one.at.lane, one.path.length]).toEqual(['dance', 1, 0])
})

test('the hand takes the one in front, because that is the one the person sees there', () => {
  const guests = watch(floorOf([86]), 1, 3).slice(0, 2)
  const [behind, before] = guests as [Guest, Guest]
  Object.assign(behind, { x: 50, y: 70, isSitting: false })
  Object.assign(before, { x: 54, y: 82, isSitting: false })
  const bodies = bodiesOf([], guests, null)
  expect(bodyAt(bodies, { x: 52, y: 70 })?.who).toBe(before)
  expect(bodyAt(bodies, { x: 100, y: 70 })).toBe(undefined)
  liftGuest(before)
  expect(bodyAt(bodiesOf([], guests, null), { x: 52, y: 70 })?.who).toBe(behind)
})

// Lets time pass until somebody stands about and somebody else can be taken to them.
function pairIn(floor: Floor, seed: number): { guests: Guest[]; friend: Guest; one: Guest } {
  const roll = diceOf(seed)
  let guests = watch(floor, 2, seed)
  for (;;) {
    guests = stroll(guests, floor, 0.1, roll)
    const friend = guests.find(one => one.path.length === 0 && one.act === null && one.chat === null && one.wish === null && one.rest > 1 && one.stay > 30 && !one.isSitting && !one.isLeaving && one.x > 40)
    const one = guests.find(guest => guest !== friend && guest.act === null && guest.chat === null && !guest.isLeaving && guest.stay > 30)
    if (friend && one) return { guests, friend, one }
  }
}

test('somebody who is put down beside another one plays with them, both at the same play', () => {
  const floor = floorOf([86, 86], 2)
  const roll = diceOf(12)
  const { friend, one, ...start } = pairIn(floor, 12)
  let { guests } = start
  liftGuest(one)
  dropGuest(one, guests, floor, { x: friend.x + 12, y: friend.y }, roll)
  let both = 0
  for (let t = 0; t < 14; t += 0.1) {
    guests = stroll(guests, floor, 0.1, roll)
    if (one.act === null || friend.act === null) continue
    both += 0.1
    expect([one.act.what, one.act.with, friend.act.with, one.act.role !== friend.act.role, one.isFacingLeft !== friend.isFacingLeft]).toEqual([friend.act.what, friend.id, one.id, true, true])
  }
  expect(both).toBeGreaterThan(2)
})

test('a play ends for both when the person takes one of them away', () => {
  const floor = floorOf([86, 86], 2)
  const roll = diceOf(12)
  const { friend, one, ...start } = pairIn(floor, 12)
  let { guests } = start
  dropGuest(one, guests, floor, { x: friend.x + 12, y: friend.y }, roll)
  for (let t = 0; t < 14 && friend.act === null; t += 0.1) guests = stroll(guests, floor, 0.1, roll)
  expect(friend.act).not.toBe(null)
  liftGuest(one)
  guests = stroll(guests, floor, 0.1, roll)
  expect([friend.act, friend.chat]).toEqual([null, null])
})

// The one place where the crowd shows who may come when.
test('somebody special comes seldom, one at a time, and only at their time', () => {
  const seen = new Set<string>()
  for (let seed = 1; seed < 24; seed += 1) {
    const guests = watch({ ...floorOf([86]), isNight: false, season: null }, 0.1, seed * 77)
    const rare = guests.flatMap(one => one.rare ?? [])
    expect(rare.length).toBeLessThan(2)
    for (const id of rare) seen.add(id)
  }
  expect([seen.size > 1, ['ghost', 'alien', 'skeleton', 'snowman', 'reindeer', 'lion'].some(id => seen.has(id))]).toEqual([true, false])
})

test('nobody goes away while a friend is on the way to them', () => {
  const floor = floorOf([86, 86], 2)
  const roll = diceOf(3)
  let guests: Guest[] = []
  let alone = 0
  for (let t = 0; t < 600; t += 0.1) {
    guests = stroll(guests, floor, 0.1, roll)
    for (const one of guests) if (one.isLeaving && one.part === null && guests.some(other => other.id === one.chat && other.chat === one.id)) alone += 1
  }
  expect(alone).toBe(0)
})
