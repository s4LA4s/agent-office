import { expect, test } from 'claude-code/testing'

import { DIALOGUES, LINES, WIDE, bubbleAt, deckOf, inRows } from '../window/lines'

const all = [...Object.values(LINES), ...DIALOGUES].flat()

test('there is enough to say for days, and no line is there twice', () => {
  expect(all.length).toBeGreaterThan(189)
  expect(new Set(all.map(line => line.toLowerCase())).size).toBe(all.length)
})

test('every line fits into a bubble of two rows, in letters that every font has', () => {
  for (const line of all) {
    expect([line, line.length <= 44, /^[ -~]+$/.test(line)]).toEqual([line, true, true])
    const rows = inRows(line).split('\n')
    expect([line, rows.length <= 2, Math.max(...rows.map(row => row.length)) <= WIDE, rows.join(' ')]).toEqual([line, true, true, line])
  }
})

test('nobody hears a line again before all the others of its group were said', () => {
  const next = deckOf(LINES.idle)
  const said = Array.from({ length: LINES.idle.length * 3 }, next)
  for (let i = 0; i + LINES.idle.length <= said.length; i += 1) expect(new Set(said.slice(i, i + LINES.idle.length)).size).toBe(LINES.idle.length)
  expect(said.slice(0, 20)).not.toEqual(LINES.idle.slice(0, 20))
})

const room = { w: 344, top: 0, bottom: 940 }
const size = { w: 156, h: 38 }

test('a bubble is wholly inside the narrow window, wherever the speaker stands', () => {
  for (let x = 0; x <= room.w; x += 4) for (const y of [0, 20, 400, 930, 940]) for (const wasLeft of [true, false]) {
    const at = bubbleAt({ x, y }, size, room, 18, wasLeft)
    expect([x, y, at.x >= 0, at.x + size.w <= room.w, at.y >= room.top, at.y + size.h <= room.bottom]).toEqual([x, y, true, true, true, true])
  }
})

test('a bubble stands beside the head and not above it, where the bubbles of the workers tell how the work goes', () => {
  const { y } = bubbleAt({ x: 100, y: 400 }, size, room, 18, false)
  expect([y, y + size.h]).toEqual([381, 419])
})

test('a bubble does not jump from side to side while the speaker walks', () => {
  let [isLeft, turns] = [false, 0]
  for (let x = 20; x < 330; x += 1) {
    const at = bubbleAt({ x, y: 400 }, size, room, 18, isLeft)
    if (at.isLeft !== isLeft) turns += 1
    isLeft = at.isLeft
  }
  expect(turns).toBe(1)
})
