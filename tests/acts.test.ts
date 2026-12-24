import { expect, test } from 'claude-code/testing'

import { APART, handsOf, lookOf, pairActs, pickPair, soloAct, toyOf } from '../window/acts'
import type { Act, Pair } from '../window/acts'
import { isCarried } from '../window/uses'

const diceOf = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const ALL = Object.keys(APART) as Pair[]
const at = (act: Act, age: number): Act => ({ ...act, age })

test('without the wild plays they only chat; snow and presents come with their feast', () => {
  const many = (isWild: boolean, season: 'noel' | 'tet' | null) => { const roll = diceOf(5); return new Set(Array.from({ length: 2000 }, () => pickPair(roll, isWild, season))) }
  expect([...many(false, 'noel')].sort()).toEqual(['joke', 'talk'])
  expect([...many(true, null)].sort()).toEqual(ALL.filter(one => one !== 'snow' && one !== 'gift').sort())
  expect([many(true, 'noel').has('snow'), many(true, 'tet').has('snow'), many(true, 'tet').has('gift')]).toEqual([true, false, true])
})

test('scissors beat paper, paper beats rock, rock beats scissors', () => {
  const beats: Record<string, string> = { scissors: 'paper', paper: 'rock', rock: 'scissors' }
  const seen = new Set<string>()
  for (let luck = 0; luck < 1; luck += 0.01) {
    const { hands: [a, b], winner } = handsOf(luck)
    seen.add(`${a} ${b}`)
    expect([a, b, winner]).toEqual([a, b, a === b ? null : beats[a] === b ? 0 : 1])
  }
  expect(seen.size).toBe(9)
})

test('in a fight both vanish in one cloud, one of them ends dizzy, and they part as friends', () => {
  const [a, b] = pairActs('fight', ['x', 'y'], 14, diceOf(9))
  for (let age = 0; age < a.lasts; age += 0.1) {
    const [one, two, toy] = [lookOf(at(a, age)), lookOf(at(b, age)), toyOf(at(a, age), null)]
    expect([age, one.isHidden === two.isHidden, one.isHidden === (toy?.kind === 'cloud'), one.isDizzy && two.isDizzy]).toEqual([age, true, true, false])
  }
  expect([lookOf(at(a, 5)).isDizzy !== lookOf(at(b, 5)).isDizzy, [lookOf(at(a, 6.5)).emote, lookOf(at(b, 6.5)).emote].sort()]).toEqual([true, ['heart', 'laugh']])
})

test('a ball goes from one to the other and back, and never leaves the line between them', () => {
  const [a, b] = pairActs('ball', ['x', 'y'], 46, diceOf(3))
  const ways = Array.from({ length: 70 }, (_, i) => toyOf(at(a, i / 10), null)!.way)
  expect([Math.min(...ways) < 0.1, Math.max(...ways) > 0.85, ways.every(way => way >= 0 && way <= 1), toyOf(at(b, 1), null)]).toEqual([true, true, true, null])
})

test('every play shows something, on both sides, and ends', () => {
  for (const what of ALL) {
    const acts = pairActs(what, ['x', 'y'], APART[what], diceOf(7))
    for (const act of acts) {
      const looks = Array.from({ length: Math.floor(act.lasts * 10) }, (_, i) => JSON.stringify(lookOf(at(act, i / 10))))
      expect([what, act.role, new Set(looks).size > 1]).toEqual([what, act.role, true])
    }
    expect([what, acts[0].gap, acts[1].gap, acts[0].with, acts[1].with]).toEqual([what, APART[what], -APART[what], 'y', 'x'])
  }
  expect(lookOf(soloAct('use', 5, { emote: 'coffee', load: 'small' }))).toMatchObject({ emote: 'coffee', load: 'small', isHidden: false })
})

test('who rides is painted by the ride and not where it began; who looks on stays there', () => {
  const on = (prop: string, place: number) => soloAct('use', 20, { emote: 'star', prop, place })
  for (const id of ['ware/wheel', 'ware/carousel', 'ware/swing']) expect([id, isCarried(on(id, 0)), lookOf(on(id, 1))]).toMatchObject([id, true, { isHidden: true, emote: null }])
  expect([isCarried(on('ware/wheel', 3)), lookOf(on('ware/wheel', 3)).isHidden, isCarried(on('ware/pool', 0)), isCarried(null)]).toEqual([false, false, false, false])
})

test('on the trampoline they jump high and come down again; who looks on does not', () => {
  const hops = (place: number) => Array.from({ length: 60 }, (_, i) => lookOf(at(soloAct('use', 20, { prop: 'ware/trampoline', place }), 3 + i / 30)).hop)
  expect([Math.max(...hops(0)) > 12, Math.min(...hops(0)) < 2, Math.max(...hops(2)) < 1]).toEqual([true, true, true])
})
