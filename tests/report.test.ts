import { expect, test } from 'claude-code/testing'
import { LOOK } from '../hooks/rooms'
import { OLDEST, readingOf } from '../window/report'

const T0 = 1_000_000_000
const NOTHING = { look: 0, at: T0 }

// A session takes a new build only when its next turn ends, so an idle one goes on writing the older data.
test('the office is drawn from an older session when no newer one writes', () => {
  expect(readingOf(LOOK, NOTHING, T0)).toBe('draw')
  expect(readingOf(OLDEST, NOTHING, T0)).toBe('draw')
  expect(readingOf(LOOK - 1, { look: LOOK, at: T0 }, T0 + 61_000)).toBe('draw')
})

test('an older session does not take the picture from a newer one that is alive', () => {
  expect(readingOf(LOOK - 1, { look: LOOK, at: T0 }, T0 + 30_000)).toBe('skip')
})

test('a newer build is loaded, and data too old to draw is told apart from an empty office', () => {
  expect(readingOf(LOOK + 1, NOTHING, T0)).toBe('reload')
  expect(readingOf(OLDEST - 1, NOTHING, T0)).toBe('old')
})
