import { expect, test } from 'claude-code/testing'

import { levelOf, pile, pileRing } from '../window/room'
import type { Level } from '../window/room'

const LEVELS: Level[] = [0, 1, 2]
const topOf = (level: Level) => { const { w, dots } = pile(level); return Math.floor(dots.findIndex(color => color !== null) / w) }

test('the pile of files is higher when a session has touched more files', () => {
  expect([1, 2, 3, 9, 10, 20].map(levelOf)).toEqual([0, 0, 1, 1, 2, 2])
  expect(topOf(0)).toBeGreaterThan(topOf(1))
  expect(topOf(1)).toBeGreaterThan(topOf(2))
})

test('the light that says "click me" goes all the way round the pile and is not cut off', () => {
  for (const level of LEVELS) {
    const [paper, ring] = [pile(level), pileRing(level)]
    paper.dots.forEach((color, i) => {
      if (color === null) return
      const [x, y] = [i % paper.w, Math.floor(i / paper.w)]
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) expect(paper.get(x + dx, y + dy) ?? ring.get(x + dx, y + dy)).toBeTruthy()
    })
  }
})
