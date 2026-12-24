import { expect, test } from 'claude-code/testing'

import { body, bust, dozer, hand, knees, liftOf, paws, raised } from '../hooks/people/crowd'
import type { Pix } from '../hooks/people/kit'
import { ADVISOR_LOOK, ROLES, advisorSalt, isPerson, isRobot, newcomerSalt, personOf } from '../hooks/people/roll'
import type { Kind, Person } from '../hooks/people/roll'

const ROOMS = Array.from({ length: 60 }, (_, i) => `room-${i}`)
const leadOf = (room: string) => personOf(room, { id: 'lead', look: 0, tint: 0 })
const advisorOf = (room: string) => personOf(room, { id: 'advisor', look: ADVISOR_LOOK, tint: advisorSalt(room) })

test('one agent is one person for ever: nothing but its room, its name, its role and its salt decides', () => {
  const figure = { id: 'agent-1', look: 1, tint: 2 }
  const before = { ...personOf('room', figure) }
  // More people than the memory holds, so that this one is drawn again.
  for (let i = 0; i < 1000; i += 1) personOf('other', { id: `x${i}`, look: 1, tint: 0 })
  expect(personOf('room', figure)).toEqual(before)
})

test('a picture may be kept by its person, because the same figure gives the same object', () => {
  expect(personOf('room', { id: 'a', look: 1, tint: 0 }) === personOf('room', { id: 'a', look: 1, tint: 0 })).toBe(true)
})

test('a newcomer is unlike everybody who is there, even as the twelfth agent', () => {
  for (const room of ROOMS.slice(0, 8)) {
    const present: { id: string; look: number; tint: number }[] = []
    for (let i = 0; i < 12; i += 1) present.push({ id: `a${i}`, look: 1 + (i % 8), tint: newcomerSalt(room, `a${i}`, 1 + (i % 8), present) })
    const people = [leadOf(room), advisorOf(room), ...present.map(one => personOf(room, one))]
    expect([new Set(people.map(one => one.kind)).size, new Set(people.map(one => one.outfit)).size]).toEqual([14, 14])
  }
})

test('the person knows the old advisor by the same marks in every room, whatever animal he is', () => {
  for (const room of ROOMS) {
    expect(advisorOf(room)).toMatchObject({ isOld: true, outfit: 'robe', extra: 'glasses', hat: 'none', hairColor: '#eceaf2', role: ROLES[ADVISOR_LOOK] })
    expect(advisorOf(room).kind === leadOf(room).kind).toBe(false)
  }
  expect(new Set(ROOMS.map(room => advisorOf(room).kind)).size > 3).toBe(true)
})

test('people, machines and animals are all common, as the person asked', () => {
  const kinds = ROOMS.flatMap(room => Array.from({ length: 20 }, (_, i) => personOf(room, { id: `n${i}`, look: 1, tint: 0 }).kind))
  const share = (is: (kind: Kind) => boolean) => kinds.filter(is).length / kinds.length
  const [people, robots] = [share(isPerson), share(isRobot)]
  expect([people > 0.25, robots > 0.12, 1 - people - robots > 0.35, new Set(kinds).size]).toEqual([true, true, true, 19])
})

const isCut = ({ w, h, dots }: Pix, isStanding: boolean) =>
  dots.some((color, i) => color !== null && (i % w === 0 || i % w === w - 1 || (i < w && !isStanding && h > 12) || (!isStanding && i >= w * (h - 1))))

// One of each kind, and one with each hat: a picture takes some time to draw here.
const tryOut = (() => {
  const found = new Map<string, Person>()
  for (const room of ROOMS) for (let i = 0; i < 20; i += 1) {
    const person = personOf(room, { id: `n${i}`, look: i % 9, tint: 0 })
    if (!found.has(person.kind)) found.set(person.kind, person)
    else if (person.hat !== 'none' && !found.has(person.hat)) found.set(person.hat, person)
  }

  return [...found.values()]
})()

// Several tests, because one that draws everything runs into the time limit of a busy machine.
test('no hat or ear is cut off at the edge of the picture at the desk', () => {
  for (const p of tryOut) expect(isCut(bust(p, 'calm'), false)).toBe(false)
})
test('no hand or knee is cut off at the edge of its picture', () => {
  for (const p of tryOut) for (const pix of [hand(p, true), raised(p), knees(p)]) expect(isCut(pix, false)).toBe(false)
})
for (const half of [0, 1]) test(`nobody who walks with a load is cut off at the edge of the picture (${half + 1} of 2)`, () => {
  for (const p of tryOut.filter((_, i) => i % 2 === half)) expect(isCut(body(p, 1, 'wide', 'happy'), true)).toBe(false)
})

test('the old advisor fits the wing chair, awake and asleep', () => {
  for (const room of ROOMS.slice(0, 8)) for (const pose of ['awake', 'nod'] as const) expect(isCut(dozer(advisorOf(room), pose), false) || isCut(paws(advisorOf(room), pose === 'awake'), false)).toBe(false)
})

test('a load rests above the head, so it never hides who carries it', () => {
  for (const p of tryOut) {
    const { w, dots } = body(p, 0, 'none', 'calm')
    expect(liftOf(p) <= Math.floor(dots.findIndex(color => color !== null) / w)).toBe(true)
  }
})
