import { expect, test } from 'claude-code/testing'

import { hsl } from '../hooks/people/brush'
import { body } from '../hooks/people/crowd'
import type { Pix } from '../hooks/people/kit'
import { ADVISOR_LOOK, personOf } from '../hooks/people/roll'
import { CLOUD, cloud, coin, cup, dizzy, emote, envelope, football, mouse, pizza, slice, snowball, ufo, wateringCan } from '../window/fx'
import type { Emote } from '../window/fx'
import { drum, legs, lionBody, lionHead, penguin } from '../window/parade'
import { bubble, shape } from '../window/signs'
import type { Sign } from '../window/signs'

const EMOTES: Emote[] = ['heart', 'angry', 'music', 'laugh', 'sweat', 'coffee', 'game', 'water', 'book', 'star', 'coin', 'rock', 'paper', 'scissors', 'question', 'idea', 'gift', 'pizza', 'ball', 'talk', 'cry', 'cool']
const CALM: Sign[] = ['type', 'run', 'search', 'read', 'think0', 'think1', 'think2', 'hold', 'done', 'ready', 'wake']
const TURNS = [0, 1, 2, 3] as const
const BEATS = [0, 1] as const

const THINGS: Record<string, { size: [number, number]; frames: Pix[] }> = {
  cloud: { size: [CLOUD.w, CLOUD.h], frames: TURNS.map(cloud) },
  dizzy: { size: [36, 14], frames: TURNS.map(dizzy) },
  'closed pizza box': { size: [52, 24], frames: [pizza(false)] },
  'open pizza box': { size: [52, 36], frames: [pizza(true)] },
  slice: { size: [14, 12], frames: [slice()] },
  mouse: { size: [22, 12], frames: BEATS.map(mouse) },
  ufo: { size: [30, 16], frames: BEATS.map(ufo) },
  coin: { size: [14, 14], frames: TURNS.map(coin) },
  envelope: { size: [12, 16], frames: [envelope()] },
  snowball: { size: [8, 8], frames: [snowball()] },
  football: { size: [14, 14], frames: BEATS.map(football) },
  'watering can': { size: [26, 20], frames: [wateringCan()] },
  cup: { size: [12, 12], frames: [cup()] },
  'head of the lion': { size: [56, 58], frames: [lionHead(false, false), lionHead(true, false), lionHead(false, true), lionHead(true, true)] },
  'body of the lion': { size: [124, 48], frames: TURNS.map(lionBody) },
  drum: { size: [36, 27], frames: BEATS.map(drum) },
  'penguin that walks': { size: [18, 22], frames: (['a', 'b', 'still'] as const).map(penguin) },
  'penguin on its belly': { size: [28, 15], frames: [penguin('slide')] },
}
const look = (pix: Pix) => pix.dots.join()
const columns = ({ w, dots }: Pix) => { const xs = dots.flatMap((color, i) => (color ? [i % w] : [])); return [Math.min(...xs), Math.max(...xs)] as const }

test('every picture has the size that was asked for', () => {
  expect(CLOUD).toEqual({ w: 88, h: 64, frames: 4 })
  for (const { size, frames } of Object.values(THINGS)) for (const { w, h } of frames) expect([w, h]).toEqual(size)
})

test('no two frames of a thing are the same, so it moves', () => {
  for (const { frames } of Object.values(THINGS)) expect(new Set(frames.map(look)).size).toBe(frames.length)
})

// Each shape has a dark line around it. Paint at the edge of a picture would mean that its line is cut off.
for (const [name, { frames }] of Object.entries(THINGS)) test(`the ${name} is not cut off at the edge`, () => {
  for (const { w, h, dots } of frames) {
    const rim = dots.filter((color, i) => color && (i < w || i >= w * (h - 1) || i % w === 0 || i % w === w - 1))
    expect(rim.filter(color => hsl(color!)[2] > 0.22)).toEqual([])
  }
})

test('an emote is a calm status bubble with another picture in it', () => {
  const empty = shape(26, 27, false)
  const [ink, cream] = [empty.get(13, 0), empty.get(13, 1)]
  for (const pix of [...EMOTES.map(emote), ...CALM.map(bubble)]) {
    expect([pix.w, pix.h]).toEqual([empty.w, empty.h])
    for (let y = 0; y < pix.h; y += 1) for (let x = 0; x < pix.w; x += 1) {
      const at = empty.get(x, y)
      // The frame and the tip are the same, and the picture leaves one dot of cream inside the frame.
      const isFrame = at === null || at === ink || y > 21 || [[-1, 0], [1, 0], [0, -1], [0, 1]].some(([dx, dy]) => empty.get(x + dx!, y + dy!) === ink)
      if (isFrame && pix.get(x, y) !== at) throw new Error(`${x},${y} is ${pix.get(x, y)} and not ${at}`)
    }
    expect(pix.dots.filter(color => color === cream).length > 100).toBe(true)
  }
})

test('nobody can take an emote for another one or for a status', () => {
  const [emotes, signs] = [EMOTES.map(emote), CALM.map(bubble)]
  const apart = (a: Pix, b: Pix) => a.dots.filter((color, i) => color !== b.dots[i]).length
  for (const [i, one] of emotes.entries()) for (const other of [...emotes.slice(i + 1), ...signs]) expect(apart(one, other) > 60).toBe(true)
})

test('the cloud hides both of those who fight, whoever they are', () => {
  const clouds = TURNS.map(cloud)
  for (let i = 0; i < 8; i += 1) {
    const one = body(personOf(`room-${i}`, { id: `n${i}`, look: i % ADVISOR_LOOK, tint: 0 }), 0, 'none', 'calm')
    const all = one.dots.flatMap((color, at) => (color ? [[at % one.w, Math.floor(at / one.w)] as const] : []))
    for (const dust of clouds) for (const side of [-14, 14]) {
      const hidden = all.filter(([x, y]) => dust.get(x + (CLOUD.w - one.w) / 2 + side, y + CLOUD.h - one.h) !== null)
      expect(hidden.length / all.length > 0.85).toBe(true)
    }
  }
})

test('the stars over a head are larger in front than behind', () => {
  for (const turn of TURNS) {
    const { w, h, dots } = dizzy(turn)
    const half = (w * h) / 2
    expect(dots.slice(half).filter(Boolean).length > dots.slice(0, half).filter(Boolean).length).toBe(true)
  }
})

test('the pizza box stays where it is when it opens', () => {
  const [shut, open] = [pizza(false), pizza(true)]
  expect(open.dots.slice(-7 * open.w)).toEqual(shut.dots.slice(-7 * shut.w))
})

test('the coin turns round its middle: narrower, an edge, and wider again', () => {
  const sides = TURNS.map(turn => columns(coin(turn)))
  for (const [left, right] of sides) expect(left + right).toBe(13)
  const [front, half, thin, back] = sides.map(([left, right]) => right - left + 1) as [number, number, number, number]
  expect([front, front > half, half > thin, back]).toEqual([14, true, true, half])
})

test('only the lights of the saucer change', () => {
  const [before, after] = [ufo(0), ufo(1)]
  const rows = new Set(before.dots.flatMap((color, i) => (color !== after.dots[i] ? [Math.floor(i / before.w)] : [])))
  expect([...rows]).toEqual([8, 9])
})

test('what lies or runs on the floor reaches the last row', () => {
  for (const { w, dots } of [pizza(false), pizza(true), mouse(0), mouse(1), football(0), football(1), wateringCan(), cup(), legs(0, 0), legs(1, 0), legs(2, 1), penguin('a'), penguin('b'), penguin('slide')]) expect(dots.slice(-w).some(Boolean)).toBe(true)
})
