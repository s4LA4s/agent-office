import { expect, test } from 'claude-code/testing'
import { blocked, newRecord, turnEnded, turnStarted } from '../hooks/record'
import { floorOf } from '../hooks/rooms'
import type { SessionRecord } from '../types'
import { inOrder, matches, summaryOf } from '../window/words'

const T0 = 1_000_000_000
const MIN = 60_000
const NOW = T0 + 60 * MIN
const at = (id: string, minutes: number) => turnStarted(newRecord(id, id, T0), T0 + minutes * MIN)
const roomsOf = (...records: SessionRecord[]) => floorOf(records.map(r => ({ ...r, beatAt: NOW })), NOW).rooms
const done = (id: string, minutes: number) => turnEnded(at(id, minutes), false, T0 + minutes * MIN)

test('the list starts with who needs the person, then who works, then the latest one done', () => {
  const rooms = roomsOf(done('old', 5), at('busy', 30), done('rested', 20), blocked(at('asks', 10), true, T0 + 10 * MIN), done('fresh', 58), at('busier', 40))
  expect(inOrder(rooms, NOW).map(room => room.id)).toEqual(['asks', 'busier', 'busy', 'fresh', 'rested', 'old'])
})

test('a name is found without its accents and in any case', () => {
  expect(matches('Dọn dẹp ổ cứng', 'don dep')).toBe(true)
  expect(matches('Bản đồ tính năng', ' BẢN ĐỒ ')).toBe(true)
  expect(matches('Web shop', 'bingo')).toBe(false)
  expect(matches('Web shop', '')).toBe(true)
})

// The button is all that is seen of the list most of the time.
test('the closed list tells how many sessions there are, and first of all who needs the person', () => {
  const asks = blocked(at('asks', 10), true, NOW)
  expect(summaryOf(roomsOf(asks, at('busy', 30), done('d', 5)), NOW)).toEqual({ count: '3 session', tone: 'needs', badge: '1 cần bạn' })
  expect(summaryOf(roomsOf(at('a', 1), at('b', 2), done('d', 5)), NOW)).toEqual({ count: '3 session', tone: 'works', badge: '2 đang làm' })
  expect(summaryOf(roomsOf(done('d', 5)), NOW)).toEqual({ count: '1 session', tone: null, badge: '' })
})
