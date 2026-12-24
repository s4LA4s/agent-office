import { expect, test } from 'claude-code/testing'

import { bust } from '../hooks/people/crowd'
import { ADVISOR_LOOK, hasBareTop, personOf } from '../hooks/people/roll'
import type { Person } from '../hooks/people/roll'
import { DECOR, festive, seasonOf } from '../window/season'
import type { Season } from '../window/season'

const SEASONS: Season[] = ['noel', 'tet']
const on = (year: number, month: number, day: number, hour = 12) => seasonOf(new Date(year, month - 1, day, hour))
const CROWD = Array.from({ length: 400 }, (_, i) => personOf(`room-${i % 40}`, { id: `n${i}`, look: i % ADVISOR_LOOK, tint: 0 }))

test('Christmas is from 10 December to 2 January, both included', () => {
  expect([on(2026, 12, 9, 23), on(2026, 12, 10, 0), on(2026, 12, 25), on(2027, 1, 2, 23), on(2027, 1, 3, 0)]).toEqual([null, 'noel', 'noel', 'noel', null])
})

// The day before the first, the first, the new year itself, the last, the day after the last.
const TETS = [
  [2025, [1, 18], [1, 19], [1, 29], [2, 4], [2, 5]],
  [2026, [2, 6], [2, 7], [2, 17], [2, 23], [2, 24]],
  [2027, [1, 26], [1, 27], [2, 6], [2, 12], [2, 13]],
] as const
for (const [year, ...days] of TETS) test(`Tet ${year} is from the 20th day of the last lunar month to the 7th day of the new year`, () => {
  expect(days.map(([month, day]) => on(year, month, day))).toEqual([null, 'tet', 'tet', 'tet', null])
})

test('a leap month before Tet does not bring the peach tree a month too early', () => {
  // The winter of 2033 has month 11 twice: the 20th day of the second one is 10 January.
  expect([on(2034, 1, 10), on(2034, 2, 7), on(2034, 2, 8), on(2034, 2, 19), on(2034, 2, 25), on(2034, 2, 26)]).toEqual([null, null, 'tet', 'tet', 'tet', null])
})

test('every picture has the size that its place in the room has', () => {
  for (const season of SEASONS) {
    const { tree, gifts, garland, door } = DECOR[season]
    expect([tree(0), tree(1), gifts(), garland(0), door()].map(({ w, h }) => [w, h])).toEqual([[52, 80], [52, 80], [60, 26], [344, 26], [26, 26]])
  }
})

test('a tree and the gifts stand on the floor', () => {
  for (const season of SEASONS) {
    const [tree, gifts] = [DECOR[season].tree(0), DECOR[season].gifts()]
    for (const { w, dots } of [tree, gifts]) expect(dots.slice(-w).some(Boolean)).toBe(true)
    // The foot is in the middle, so the tree stands where its shadow is.
    const foot = tree.dots.slice(-tree.w).flatMap((color, x) => (color ? [x] : []))
    expect(foot[0]! + foot.at(-1)!).toBe(tree.w - 1)
  }
})

test('the lights of Christmas and one red envelope move with the beat', () => {
  for (const picture of [DECOR.noel.tree, DECOR.noel.garland, DECOR.tet.tree]) {
    const [before, after] = [picture(0).dots, picture(1).dots]
    expect(before.some((color, i) => color !== after[i])).toBe(true)
  }
})

// The second half of a garland has the same shape as the first. What the edge cuts off is whole in the middle, so a cut would show as a difference.
test('a garland repeats without a seam', () => {
  for (const season of SEASONS) for (const beat of [0, 1] as const) {
    const pix = DECOR[season].garland(beat)
    const isDrawn = (x: number, y: number) => pix.get((x + pix.w) % pix.w, y) !== null
    const wrong = Array.from({ length: pix.h * 172 }, (_, i) => [i % 172, Math.floor(i / 172)] as const).filter(([x, y]) => isDrawn(x, y) !== isDrawn(x + 172, y))
    expect(wrong).toEqual([])
    // The string goes on: each drawn dot at one edge has a drawn dot beside it at the other edge.
    for (const [x, beside] of [[0, -1], [343, 344]] as const) for (let y = 0; y < pix.h; y += 1) if (isDrawn(x, y)) expect([-1, 0, 1].some(dy => isDrawn(beside, y + dy))).toBe(true)
  }
})

test('the same person in the same season is the same object, because pictures are kept by it', () => {
  for (const season of SEASONS) for (const one of CROWD) expect(festive(one, season) === festive(one, season)).toBe(true)
})

test('about one in three wears the hat of the season, and the others are themselves', () => {
  for (const [season, hat] of [['noel', 'santa'], ['tet', 'khanxep']] as const) {
    const changed = CROWD.filter(one => festive(one, season) !== one)
    expect([changed.length / CROWD.length > 0.25, changed.length / CROWD.length < 0.42]).toEqual([true, true])
    for (const one of changed) expect(festive(one, season)).toEqual({ ...one, hat, hatColor: festive(one, season).hatColor })
  }
  for (const one of CROWD) expect(festive(one, null) === one).toBe(true)
})

test('the old advisor and whoever has ears or a cap on top keep their looks', () => {
  const advisors = Array.from({ length: 30 }, (_, i) => personOf(`room-${i}`, { id: 'advisor', look: ADVISOR_LOOK, tint: 0 }))
  for (const season of SEASONS) for (const one of [...advisors, ...CROWD.filter(({ kind }) => hasBareTop(kind))]) expect(festive(one, season) === one).toBe(true)
})

for (const hat of ['santa', 'khanxep'] as const) test(`the hat "${hat}" is not cut off at the edge of the picture at the desk`, () => {
  const kinds = new Map(CROWD.filter(({ kind }) => !hasBareTop(kind)).map(one => [one.kind, one] as const))
  expect(kinds.size).toBe(13)
  for (const one of kinds.values()) {
    const { w, dots } = bust({ ...one, hat }, 'calm')
    expect(dots.some((color, i) => color !== null && (i < w || i % w === 0 || i % w === w - 1))).toBe(false)
  }
})

test('the new hats change nobody who was there before', () => {
  const words = ({ kind, skin, hair, outfit, main, hat, hatColor, extra, spin }: Person) => [kind, skin, hair, outfit, main, hat, hatColor, extra, spin].join(' ')
  expect([['room', 'lead', 0, 0], ['room', 'a', 1, 0], ['room', 'b', 2, 1], ['hall', 'c', 5, 0], ['hall', 'd', 7, 3], ['hall', 'advisor', 9, 0]].map(([room, id, look, tint]) => words(personOf(String(room), { id: String(id), look: Number(look), tint: Number(tint) })))).toEqual([
    'dino #5f9c74 side tee #8a6350 none #e07a45 none 462',
    'mushroom #a86a5e spiky turtleneck #d98d74 none #3fa796 none 598',
    'small #dba071 bun baba #6f8f6a cap #474b5a none 144',
    'bear #efe9dd afro hoodie #c79a52 bow #c95f7b none 564',
    'small #b97a4e short turtleneck #474b5a viking #8a9c55 moustache 896',
    'dog #cea06b bald robe #8a76c8 none #7fb0cf glasses 811',
  ])
})
