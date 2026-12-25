import { expect, test } from 'claude-code/testing'

import { isNewer, versionOf } from '../window/news'

test('a version is newer by its numbers and not by its letters', () => {
  expect([isNewer('1.10.0', '1.9.2'), isNewer('2.0.0', '1.99.99'), isNewer('1.4.1', '1.4.0')]).toEqual([true, true, true])
  // Whoever has a version that is not out yet is told nothing.
  expect([isNewer('1.4.0', '1.4.0'), isNewer('1.3.9', '1.4.0'), isNewer('1.4.0', '1.10.0')]).toEqual([false, false, false])
})

// The answer comes from outside and goes into a link: only a plain version gets through.
test('nothing but a plain version is taken from the answer', () => {
  expect(['v1.4.0', '1.4.0', 'v1.4.0-beta', '1.4', 'v1.4.0/../x', '', null, 4].map(versionOf)).toEqual(['1.4.0', '1.4.0', null, null, null, null, null, null])
})
