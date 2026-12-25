import { expect, test } from 'claude-code/testing'

import type { Work } from '../types'
import { countedOn, dayOf, readDays, sumsOf, weeksOf } from '../window/days'

const MIN = 60_000
const at = (month: number, day: number, hour = 12, minute = 0) => new Date(2026, month - 1, day, hour, minute).getTime()
const work = (...turns: [number, number][]): Work[] => [{ name: 'a', turns, files: [] }]
const none = readDays(null)

test('each turn counts once, however often the window opens or a session tells of it again', () => {
  const [now, turns] = [at(12, 24, 18), [[at(12, 24, 9), 5 * MIN], [at(12, 24, 10), 7 * MIN]] as [number, number][]]
  const once = countedOn(none, work(...turns), now)
  expect(once.days).toEqual({ '2026-12-24': [2, 12 * MIN] })
  const again = countedOn(readDays(JSON.stringify(once)), [...work(...turns), ...work(turns[0]!)], now + MIN)
  expect(again.days).toEqual(once.days)
  expect(countedOn(once, work(...turns, [at(12, 24, 18, 1), MIN]), now + 2 * MIN).days['2026-12-24']).toEqual([3, 13 * MIN])
})

// Somebody who works late sees the turn on the day on which it was done.
test('a turn belongs to the day on which it ended', () => {
  const { days } = countedOn(none, work([at(12, 23, 23, 59), MIN], [at(12, 24, 0, 1), 30 * MIN]), at(12, 24, 8))
  expect(Object.keys(days)).toEqual(['2026-12-23', '2026-12-24'])
})

test('a window that was shut for some days still counts them, because the sessions tell of the last week', () => {
  const { days, counted } = countedOn(none, work([at(12, 19), MIN], [at(12, 21), MIN]), at(12, 25))
  expect([Object.keys(days), counted.length]).toEqual([['2026-12-19', '2026-12-21'], 2])
  // What has left the memory of counted turns is not told of any more either.
  expect(countedOn({ days, counted }, work([at(12, 19), MIN]), at(12, 28)).days).toEqual(days)
})

test('the calendar ends with this week, from Monday to Sunday, and the days to come are not idle days', () => {
  // 24 December 2026 is a Thursday.
  const weeks = weeksOf(none, at(12, 24), 3)
  expect(weeks.map(week => [week.length, week[0]!.day, week[6]!.day])).toEqual([[7, '2026-12-07', '2026-12-13'], [7, '2026-12-14', '2026-12-20'], [7, '2026-12-21', '2026-12-27']])
  expect(weeks[2]!.map(one => one.isAhead)).toEqual([false, false, false, false, true, true, true])
})

test('the colour goes by the longest day, and a day with any work never looks empty', () => {
  const all = countedOn(none, work([at(12, 21), 400 * MIN], [at(12, 22), 200 * MIN], [at(12, 23), MIN]), at(12, 24))
  expect(weeksOf(all, at(12, 24), 1)[0]!.map(one => one.level)).toEqual([4, 2, 1, 0, 0, 0, 0])
})

test('the sums tell of this week, of the longest day and of the longest run of days, also over the end of a month', () => {
  const all = countedOn({ days: { '2026-10-30': [1, MIN], '2026-10-31': [1, MIN], '2026-11-01': [1, MIN], '2026-11-03': [2, 90 * MIN] }, counted: [] }, work([at(12, 21), 5 * MIN], [at(12, 24, 9), 6 * MIN]), at(12, 24))
  const { week, best, run, since } = sumsOf(all, at(12, 24))
  expect([week, dayOf(best!.date), best!.ms, run, dayOf(since!)]).toEqual([{ turns: 2, ms: 11 * MIN }, '2026-11-03', 90 * MIN, 3, '2026-10-30'])
  expect(sumsOf(none, at(12, 24))).toEqual({ week: { turns: 0, ms: 0 }, best: null, run: 0, since: null })
})

test('days that were kept wrongly do not break the calendar', () => {
  for (const text of ['', 'null', '[]', '{"days":{"x":[1,2],"2026-12-24":[1],"2026-12-23":["1",2]},"counted":"no"}']) expect(readDays(text)).toEqual({ days: {}, counted: [] })
})
