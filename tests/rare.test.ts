import { expect, test } from 'claude-code/testing'

import { body, bust, grip, hand, knees, liftOf, raised } from '../hooks/people/crowd'
import type { Pix } from '../hooks/people/kit'
import { BOSS, CHEF, COURIER, PILOT, PROFESSOR, RARE, SINGER } from '../hooks/people/rare'
import { personOf } from '../hooks/people/roll'
import type { Person } from '../hooks/people/roll'
import { festive } from '../window/season'

const CAST: readonly (readonly [name: string, person: Person])[] = [...RARE.map(({ id, person }) => [id, person] as const), ['boss', BOSS], ['courier', COURIER], ['chef', CHEF], ['pilot', PILOT], ['professor', PROFESSOR], ['singer', SINGER]]
const sum = ({ dots }: Pix) => { let a = 2166136261; for (const c of dots.join()) a = Math.imul(a ^ c.charCodeAt(0), 16777619); return a >>> 0 }

test('there are 23 to collect, and no two can be taken for each other', () => {
  expect(RARE.length).toBe(23)
  for (const words of [RARE.map(one => one.id), RARE.map(one => one.name), RARE.map(one => one.line)]) expect(new Set(words).size).toBe(23)
  expect(new Set(CAST.map(([, person]) => sum(body(person, 0, 'none', 'calm')))).size).toBe(29)
})

test('what a rare one says fits its balloon', () => {
  for (const { line } of RARE) expect(line.length > 0 && line.length <= 34).toBe(true)
})

test('each comes at its own time, and nobody is as rare as the golden robot', () => {
  const at = (when: string) => RARE.filter(one => one.when === when).map(one => one.id)
  expect([at('night'), at('any')]).toEqual([['ghost', 'alien', 'skeleton', 'mummy', 'vampire'], ['gold', 'ninja', 'dragon', 'wizard', 'unicorn', 'samurai', 'captain', 'diver']])
  expect([at('noel'), at('tet'), at('halloween'), at('trungthu'), at('valentine')]).toEqual([['snowman', 'reindeer', 'santa', 'gingerbread'], ['lion', 'wealth'], ['pumpkin'], ['jaderabbit', 'cuoi'], ['cupid']])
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
  for (const season of ['noel', 'tet', 'halloween', 'trungthu', 'valentine'] as const) for (const [, person] of CAST) expect(festive(person, season) === person).toBe(true)
})

// One of each kind, with the sums of its dots, as they were before the rare ones and the second roll came.
const BEFORE = [
  [0, 'tall #b97a4e labcoat #474b5a none none 641', 399807193, 1389317508],
  [1, 'wide #b97a4e hero #474b5a beanie none 73', 2330882168, 1993136247],
  [2, 'bear #9a6a47 hoodie #4f8a88 none none 456', 2954512620, 4100279300],
  [10, 'tv #d8cfbf stripes #6f8f6a none none 857', 3874782871, 3092897814],
  [30, 'cat #a08a78 dress #4f8a88 hardhat none 243', 1507387174, 1014341711],
  [5, 'bird #e8e4da suit #4d587a flower glasses 490', 3525698383, 3048509186],
  [54, 'cactus #6fa35f hoodie #d9c08a none none 703', 2602400945, 4064864719],
  [57, 'dome #d8b98b space #c79a52 none none 274', 1209380669, 1242200254],
  [13, 'column #8e9bb0 overalls #4d587a none none 80', 1554327249, 3849286648],
  [18, 'elephant #b7a6a8 overalls #7fb0cf none straps 555', 1389637457, 2500918417],
  [19, 'rabbit #a9a3b3 robe #8a76c8 none glasses 93', 4110871458, 972071295],
  [21, 'small #96603f hoodie #a95f78 hardhat none 512', 4088736204, 3936000678],
  [37, 'kid #f3c49b turtleneck #474b5a crown none 70', 2646651020, 185870178],
  [36, 'box #a9b2c0 suit #b8604f none straps 7', 811236547, 2395359740],
  [60, 'dog #6d6672 hero #8a9c55 none bowtie 542', 1064915627, 1562744274],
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
