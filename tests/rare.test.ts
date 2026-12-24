import { expect, test } from 'claude-code/testing'

import { body, bust, grip, hand, knees, liftOf, raised } from '../hooks/people/crowd'
import type { Pix } from '../hooks/people/kit'
import { BOSS, COURIER, RARE } from '../hooks/people/rare'
import { personOf } from '../hooks/people/roll'
import type { Person } from '../hooks/people/roll'
import { festive } from '../window/season'

const CAST: readonly (readonly [name: string, person: Person])[] = [...RARE.map(({ id, person }) => [id, person] as const), ['boss', BOSS], ['courier', COURIER]]
const sum = ({ dots }: Pix) => { let a = 2166136261; for (const c of dots.join()) a = Math.imul(a ^ c.charCodeAt(0), 16777619); return a >>> 0 }

test('there are ten to collect, and no two can be taken for each other', () => {
  expect(RARE.length).toBe(10)
  for (const words of [RARE.map(one => one.id), RARE.map(one => one.name), RARE.map(one => one.line)]) expect(new Set(words).size).toBe(10)
  expect(new Set(CAST.map(([, person]) => sum(body(person, 0, 'none', 'calm')))).size).toBe(12)
})

test('what a rare one says fits its balloon', () => {
  for (const { line } of RARE) expect(line.length > 0 && line.length <= 34).toBe(true)
})

test('each comes at its own time, and nobody is as rare as the golden robot', () => {
  const at = (when: string) => RARE.filter(one => one.when === when).map(one => one.id)
  expect([at('night'), at('noel'), at('tet'), at('any')]).toEqual([['ghost', 'alien', 'skeleton'], ['snowman', 'reindeer'], ['lion'], ['gold', 'ninja', 'dragon', 'wizard']])
  const gold = RARE.find(one => one.id === 'gold')!.odds
  expect(gold).toBeGreaterThan(0)
  for (const { id, odds } of RARE) if (id !== 'gold') expect(odds).toBeGreaterThan(gold)
})

// The feet of someone who stands are at the lower edge, and the lap goes on under the body: nothing else may touch an edge.
const isCut = ({ w, h, dots }: Pix, open: 'none' | 'top' | 'low' = 'none') =>
  dots.some((color, i) => color !== null && (i % w === 0 || i % w === w - 1 || (open !== 'top' && i < w) || (open !== 'low' && i >= w * (h - 1))))

for (const [name, person] of CAST) test(`the ${name} is whole in every picture that the window draws`, () => {
  for (const frame of [0, 1] as const) for (const load of ['none', 'wide', 'small'] as const) expect([load, isCut(body(person, frame, load, 'calm'), 'low')]).toEqual([load, false])
  const busts = (['calm', 'happy', 'asleep'] as const).map(mood => bust(person, mood))
  expect(busts.map(pix => isCut(pix))).toEqual([false, false, false])
  // The face changes with the mood.
  expect(new Set(busts.map(sum)).size).toBe(3)
  expect(isCut(knees(person), 'top')).toBe(false)
  for (const pix of [grip(person, 'wide'), grip(person, 'small'), hand(person, true), hand(person, false), raised(person)]) expect([pix.dots.some(Boolean), isCut(pix)]).toEqual([true, false])
  // A load on the head needs some place above it.
  expect(liftOf(person)).toBeGreaterThan(20)
})

test('the hats of the seasons do not hide who it is', () => {
  for (const season of ['noel', 'tet'] as const) for (const [, person] of CAST) expect(festive(person, season) === person).toBe(true)
})

// One of each kind, with the sums of its dots, as they were before the rare ones came.
const BEFORE = [
  [0, 'tall #b97a4e labcoat #474b5a none none 641', 399807193, 1389317508],
  [1, 'wide #b97a4e hero #474b5a beanie none 73', 2330882168, 1993136247],
  [2, 'bear #9a6a47 hoodie #4f8a88 none none 456', 2954512620, 4100279300],
  [3, 'tv #d8cfbf tracksuit #a95f78 none straps 809', 2085278131, 1742380855],
  [4, 'cat #4d4759 labcoat #c79a52 cap none 799', 3810602775, 2785108131],
  [5, 'bird #e8e4da suit #4d587a flower glasses 490', 3525698383, 3048509186],
  [7, 'cactus #4f8f6d dress #c79a52 none none 43', 4227992341, 3192680490],
  [12, 'dome #b8bec9 labcoat #4f8a88 beanie none 28', 4059338946, 916371432],
  [13, 'column #8e9bb0 overalls #4d587a none none 80', 1554327249, 3849286648],
  [18, 'elephant #b7a6a8 overalls #7fb0cf none straps 555', 1389637457, 2500918417],
  [19, 'rabbit #a9a3b3 robe #8a76c8 none glasses 93', 4110871458, 972071295],
  [21, 'small #96603f hoodie #a95f78 hardhat none 512', 4088736204, 3936000678],
  [26, 'kid #96603f hoodie #4d587a none none 458', 365117387, 2189060516],
  [36, 'box #a9b2c0 suit #b8604f none straps 7', 811236547, 2395359740],
  [45, 'dog #8a5f44 labcoat #d9c08a flower none 909', 1472270971, 111190031],
  [50, 'frog #b3b84f stripes #6f8f6a none straps 883', 3277668533, 572016347],
  [56, 'mushroom #b98a52 tee #474b5a none scarf 645', 1730343054, 453551795],
  [67, 'octopus #8f86c4 flannel #d9c08a cap none 328', 2659714214, 1408262468],
  [81, 'dino #a0a852 overalls #7fb0cf headphones bowtie 800', 2043950589, 2679201457],
] as const
for (const half of [0, 1]) test(`the rare ones change nobody of the crowd, not by one dot (${half + 1} of 2)`, () => {
  for (const [i, words, standing, sitting] of BEFORE.filter((_, n) => n % 2 === half)) {
    const person = personOf('hall', { id: `g${i}`, look: i % 10, tint: i })
    const { kind, skin, outfit, main, hat, extra, spin } = person
    expect([[kind, skin, outfit, main, hat, extra, spin].join(' '), sum(body(person, 1, 'wide', 'calm')), sum(bust(person, 'happy'))]).toEqual([words, standing, sitting])
  }
})
