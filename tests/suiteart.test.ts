import { expect, test } from 'claude-code/testing'

import { hsl } from '../hooks/people/brush'
import type { Pix } from '../hooks/people/brush'
import { bust } from '../hooks/people/crowd'
import { BOSS, COURIER } from '../hooks/people/rare'
import { BEACON, KEEPER, LIBRARIAN, SUITE, beacon, bigMark, directorChair, directorDesk, readingDesk, shopCounter, suite } from '../window/suiteart'

const BEATS = [0, 1] as const
const MIDDLES = [55, 160, 265]
const [FRAME, SEAT, TOP] = [[100, 70], 13, 34]
const sizeOf = ({ w, h }: Pix) => [w, h]
const wordsOf = ({ dots }: Pix) => dots.map(color => color ?? '-').join(' ')
const cut = (pix: Pix, x: number, y: number, w: number, h: number) => Array.from({ length: w * h }, (_, i) => pix.get(x + (i % w), y + Math.floor(i / w)))
const apart = (a: Pix, b: Pix) => a.dots.filter((color, i) => color !== b.dots[i]).length
const SEATS = [
  { who: 'the director', person: BOSS, desk: directorDesk },
  { who: 'the shopkeeper', person: KEEPER, desk: () => shopCounter(0) },
  { who: 'the librarian', person: LIBRARIAN, desk: () => readingDesk(0) },
]

test('the block and its pieces have the sizes that the program lays out', () => {
  expect(sizeOf(suite())).toEqual([SUITE.w, SUITE.h])
  expect([SUITE.w, SUITE.h]).toEqual([320, 164])
  for (const beat of BEATS) expect([shopCounter(beat), readingDesk(beat), bigMark(beat)].map(sizeOf)).toEqual([FRAME, FRAME, [40, 46]])
  expect([directorChair(), directorDesk()].map(sizeOf)).toEqual([FRAME, FRAME])
  for (const step of [0, 1, 2] as const) expect(sizeOf(beacon(step))).toEqual([BEACON.w, BEACON.h])
})

test('the block has no hole, so the floor of the office does not shine through', () => {
  expect(suite().dots.filter(color => color === null)).toEqual([])
})

test('the plates are dark and empty where the program writes', () => {
  const pix = suite()
  const inside = (x: number, y: number, w: number, h: number) => [...new Set(cut(pix, x + 2, y + 2, w - 4, h - 4))]
  for (const middle of MIDDLES) expect([middle, inside(middle - 42, 7, 84, 20)]).toEqual([middle, ['#1d1733']])
  for (const middle of MIDDLES.slice(1)) expect([middle, inside(middle - 28, 32, 56, 14)]).toEqual([middle, ['#1d1733']])
})

test('the wall behind the big sign stays calm: no dot is much lighter or darker than the others', () => {
  const light = cut(suite(), 33, 28, 45, 36).map(color => hsl(color!)[2])
  expect(Math.max(...light) - Math.min(...light)).toBeLessThan(0.45)
})

test('a desk leaves the head free and hides the rest of the body', () => {
  for (const { who, person, desk } of SEATS) {
    const [front, body] = [desk(), bust(person, 'calm')]
    const seen = (from: number, to: number) => body.dots.flatMap((color, i) => { const [x, y] = [SEAT + (i % body.w), Math.floor(i / body.w)]; return color && y >= from && y < to && front.get(x, y) === null ? [[x, y]] : [] })
    const all = body.dots.filter((color, i) => color && Math.floor(i / body.w) < TOP - 1).length
    expect([who, seen(0, TOP - 1).length]).toEqual([who, all])
    expect([who, seen(TOP, body.h)]).toEqual([who, []])
  }
})

test('every desk stands on the last row, in the middle of its room', () => {
  for (const { who, desk } of SEATS) {
    const foot = cut(desk(), 0, 69, 100, 1).flatMap((color, x) => (color ? [x] : []))
    expect([who, foot[0]! + foot.at(-1)!]).toEqual([who, 99])
  }
})

test('the beats differ, but by so little that nothing jumps', () => {
  for (const draw of [shopCounter, readingDesk]) {
    const changed = apart(draw(0), draw(1))
    expect(changed).toBeGreaterThan(3)
    expect(changed).toBeLessThan(150)
  }
  expect(wordsOf(bigMark(0)) === wordsOf(bigMark(1))).toBe(false)
  const shape = (pix: Pix) => pix.dots.map(color => (color ? 'x' : '.')).join('')
  expect(shape(bigMark(0)) === shape(bigMark(1))).toBe(true)
})

test('the lamp hangs in the picture already, dark, and each step looks different', () => {
  const [pix, dark] = [suite(), beacon(0)]
  const wrong = dark.dots.filter((color, i) => color && pix.get(BEACON.x + (i % dark.w), BEACON.y + Math.floor(i / dark.w)) !== color)
  expect(wrong).toEqual([])
  expect(new Set(([0, 1, 2] as const).map(step => wordsOf(beacon(step)))).size).toBe(3)
})

test('the light of the lamp never falls on the name or on the big sign', () => {
  for (const step of [1, 2] as const) {
    const lit = beacon(step)
    const over = lit.dots.flatMap((color, i) => { const [x, y] = [BEACON.x + (i % lit.w), BEACON.y + Math.floor(i / lit.w)]; return color && (y < 27 || x > 34) ? [[x, y]] : [] })
    expect([step, over]).toEqual([step, []])
  }
})

test('the same call gives the same picture', () => {
  expect(wordsOf(suite()) === wordsOf(suite())).toBe(true)
  for (const { who, desk } of SEATS) expect([who, wordsOf(desk()) === wordsOf(desk())]).toEqual([who, true])
})

test('the two at the desks are nobody else, and they keep their own heads in every season', () => {
  const all = [BOSS, COURIER, KEEPER, LIBRARIAN]
  expect(new Set(all.map(person => person.kind)).size).toBe(4)
  for (const person of [KEEPER, LIBRARIAN]) expect(person.spin % 7).toBeGreaterThan(2)
})
