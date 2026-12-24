import { expect, test } from 'claude-code/testing'

import { newRecord, turnEnded, turnStarted } from '../hooks/record'
import { floorOf, isGone } from '../hooks/rooms'
import { DEFAULTS, readSettings } from '../hooks/settings'
import type { SessionRecord } from '../types'

const T0 = 1_000_000_000
const HOUR = 3_600_000
const done = (id = 'a') => turnEnded(turnStarted(newRecord(id, id, T0), T0), false, T0)
const cutOff = turnStarted(newRecord('b', 'b', T0), T0)
const isThere = (r: SessionRecord, hours: number, text: string) => floorOf([{ ...r, beatAt: T0 }], T0 + hours * HOUR, readSettings(text)).rooms.length === 1

test('the person sets how long a room stays, apart for a finished session and for one with work left', () => {
  expect([isThere(done(), 0.9, '{"done":1}'), isThere(done(), 1.1, '{"done":1}')]).toEqual([true, false])
  expect([isThere(done(), 100, '{"done":168}'), isThere(cutOff, 100, '{"done":168}')]).toEqual([true, false])
  expect([isThere(cutOff, 100, '{"open":168}'), isThere(cutOff, 30, '{"open":24}')]).toEqual([true, false])
})

test('a file that is missing, broken or odd leaves the usual times', () => {
  for (const text of ['', 'no json', '[]', '{"done":"soon","open":-3}', '{"done":0}']) expect([text, readSettings(text)]).toEqual([text, DEFAULTS])
})

// The person may choose a longer time later: what is only out of sight must still be there then.
test('a room that the times hide is not thrown away', () => {
  const r = { ...done(), beatAt: T0 }
  expect(isThere(r, 48, '{"done":1}')).toBe(false)
  expect([isGone(r, T0 + 48 * HOUR), isGone(r, T0 + 31 * 24 * HOUR)]).toEqual([false, true])
})

test('the character and the decoration that the person chose for a session reach its room', () => {
  const [room] = floorOf([{ ...done(), beatAt: T0 }], T0, readSettings('{"looks":{"a":{"tint":7,"kit":3},"z":{"tint":-1,"kit":99}}}')).rooms
  expect([room!.lead.tint, room!.kit]).toEqual([7, 3])
  const [plain] = floorOf([{ ...done('z'), beatAt: T0 }], T0, readSettings('{"looks":{"a":{"tint":7},"z":{"tint":-1,"kit":99}}}')).rooms
  expect([plain!.lead.tint, plain!.kit]).toEqual([0, null])
})

test('the language and the opening with the app are read as the window writes them, and anything else is as usual', () => {
  expect([readSettings('{"lang":1,"auto":1}').lang, readSettings('{"lang":1,"auto":1}').auto]).toEqual([1, true])
  for (const text of ['{}', '{"lang":7,"auto":7}', '{"lang":"en","auto":"yes"}', '{"lang":0,"auto":0}']) expect([text, readSettings(text).lang, readSettings(text).auto]).toEqual([text, 0, false])
})
