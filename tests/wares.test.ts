import { expect, test } from 'claude-code/testing'

import { hsl } from '../hooks/people/brush'
import { WARES } from '../window/wares'
import type { Ware, WareId } from '../window/wares'

const IDS = Object.keys(WARES) as WareId[]
const BEATS = [0, 1] as const
const SIZES: Record<WareId, [w: number, h: number]> = {
  lava: [24, 52], cattree: [52, 80], fish: [72, 64], gumball: [36, 64], bag: [40, 92], jukebox: [52, 76], claw: [56, 92],
  popcorn: [56, 84], piano: [104, 76], pool: [148, 76], pingpong: [148, 72], ballpit: [136, 64], statue: [48, 84],
  icecream: [80, 98], campfire: [60, 58], telescope: [56, 78], photobooth: [80, 98], swing: [132, 98], trampoline: [116, 58], koi: [144, 72], dancepad: [96, 100], carousel: [168, 160], wheel: [188, 206],
}
const MOVING: WareId[] = ['lava', 'cattree', 'fish', 'bag', 'jukebox', 'claw', 'popcorn', 'piano', 'statue', 'icecream', 'campfire', 'photobooth', 'swing', 'trampoline', 'koi', 'dancepad', 'carousel', 'wheel']
// The large rides take long to draw, and most tests look at all wares.
const made = new Map<string, ReturnType<Ware['picture']>>()
const pictureOf = (id: WareId, beat: 0 | 1) => {
  const picture = made.get(`${id}/${beat}`) ?? WARES[id].picture(beat)
  made.set(`${id}/${beat}`, picture)

  return picture
}
const wordsOf = ({ dots }: { dots: readonly (string | null)[] }) => dots.map(color => color ?? '-').join(' ')
const drawn = (row: readonly (string | null)[]) => row.flatMap((color, x) => (color ? [x] : []))

test('the shop has the twenty-three goods, each as large as its place on the floor', () => {
  expect(Object.fromEntries(IDS.map(id => [id, [WARES[id].w, WARES[id].h]]))).toEqual(SIZES)
  for (const id of IDS) for (const beat of BEATS) {
    const { w, h } = pictureOf(id, beat)
    expect([id, w, h]).toEqual([id, ...SIZES[id]])
  }
})

test('every ware stands on the last row, in the middle, so its shadow is under it', () => {
  for (const id of IDS) for (const beat of BEATS) {
    const { w, dots } = pictureOf(id, beat)
    const foot = drawn(dots.slice(-w))
    expect([id, foot[0]! + foot.at(-1)!]).toEqual([id, w - 1])
  }
})

// Every shape has a dark line round it. Where the picture cuts a shape off, the paint of the shape is at the edge in place of its line.
test('no ware is cut off at its sides or its top', () => {
  for (const id of IDS) for (const beat of BEATS) {
    const { w, dots } = pictureOf(id, beat)
    const cut = dots.flatMap((color, i) => (color !== null && (i < w || i % w === 0 || i % w === w - 1) && Math.abs(hsl(color)[2] - 0.2) > 0.01 ? [[i % w, Math.floor(i / w), color]] : []))
    expect([id, cut]).toEqual([id, []])
  }
})

test('no two wares look the same', () => {
  expect(new Set(IDS.map(id => wordsOf(pictureOf(id, 0)))).size).toBe(IDS.length)
})

test('what is alive moves with the beat, and everything else is still', () => {
  expect(IDS.filter(id => wordsOf(pictureOf(id, 0)) !== wordsOf(pictureOf(id, 1)))).toEqual(MOVING)
})

test('nothing walks: the foot has the same shape at both beats', () => {
  for (const id of IDS) {
    const [before, after] = BEATS.map(beat => { const { w, dots } = pictureOf(id, beat); return dots.slice(-8 * w).map(color => (color ? 'x' : '.')).join('') })
    expect([id, before]).toEqual([id, after])
  }
})

test('the punching bag swings by one or two dots', () => {
  const right = BEATS.map(beat => { const { w, dots } = pictureOf('bag', beat); return drawn(dots.slice(60 * w, 61 * w)).at(-1)! })
  expect([1, 2]).toContain(right[1]! - right[0]!)
})

test('only the ball pit has a front, of the same size as its picture', () => {
  expect(IDS.filter(id => 'front' in WARES[id])).toEqual(['ballpit'])
  const front = WARES.ballpit.front!(0)
  expect([front.w, front.h]).toEqual(SIZES.ballpit)
})

test('the front of the ball pit hides the legs of whoever is in it, and leaves the head free', () => {
  const { front }: Ware = WARES.ballpit
  const { w, h, dots } = front!(0)
  // The widest body is 40 dots, and it can be anywhere between the two ends of the pit.
  const holes = dots.flatMap((color, i) => (color === null && Math.floor(i / w) >= 38 && Math.floor(i / w) < h - 8 && i % w >= 20 && i % w < w - 20 ? [[i % w, Math.floor(i / w)]] : []))
  expect(holes).toEqual([])
  expect(drawn(dots.slice(0, 27 * w))).toEqual([])
})

test('with nobody in it, the front of the ball pit changes nothing', () => {
  for (const beat of BEATS) {
    const picture = pictureOf('ballpit', beat)
    const before = wordsOf(picture)
    expect(wordsOf(picture.put(WARES.ballpit.front!(beat), 0, 0)) === before).toBe(true)
  }
})
