import { expect, test } from 'claude-code/testing'

import { DEFAULTS, LONGEST_HOURS } from '../hooks/settings'
import { OPTIONS, beside, paceOf, readChosen } from '../window/options'
import { todayOf, tipOfBoard } from '../window/words'

const ALL = OPTIONS.flatMap(({ options }) => options)

test('the usual choice of every option is one of its choices, and what was kept wrongly falls back to it', () => {
  for (const { choices, usual } of ALL) expect(choices.some(([value]) => value === usual)).toBe(true)
  const usual = readChosen(null)
  expect(readChosen('{"done":5,"guests":"many","talk":2}')).toEqual({ ...usual, talk: 2 })
  expect([readChosen('broken'), readChosen('null')]).toEqual([usual, usual])
})

// Each picture costs the same, so the pace is what the window costs all day.
test('the office by itself is never faster than what follows the hand, and each choice is dearer than the one before', () => {
  const { choices, usual } = ALL.find(one => one.key === 'pace')!
  const paces = choices.map(([value]) => ({ calm: paceOf(value, false), lively: paceOf(value, true) }))
  for (const { calm, lively } of paces) expect(calm <= lively).toBe(true)
  expect(paces.map(one => one.calm)).toEqual(paces.map(one => one.calm).sort((a, b) => a - b))
  expect(paceOf(usual, false) < paceOf(usual, true)).toBe(true)
})

test('a step at the end of the list changes nothing', () => {
  const option = ALL.find(one => one.key === 'done')!
  expect([beside(option, 24, 1), beside(option, 24, -1), beside(option, 1, -1), beside(option, 168, 1)]).toEqual([72, 12, 1, 168])
})

// The window writes these numbers, and every session reads them: both sides must agree.
test('the times that the person can choose are times that a session accepts', () => {
  for (const key of ['done', 'open'] as const) {
    const { choices, usual } = ALL.find(one => one.key === key)!
    expect(usual).toBe(DEFAULTS[key])
    for (const [hours] of choices) expect(hours > 0 && hours <= LONGEST_HOURS).toBe(true)
  }
})

test('the board counts from midnight of the person, over all sessions, and names the one that worked longest', () => {
  const now = new Date(2026, 11, 24, 15, 0).getTime()
  const at = (hour: number, day = 24) => new Date(2026, 11, day, hour, 0).getTime()
  const MIN = 60_000
  const work = [
    { name: 'A', turns: [[at(23, 23), 60 * MIN], [at(9), 10 * MIN], [at(10), 20 * MIN]] as [number, number][], files: [at(22, 23), at(9)] },
    { name: 'B', turns: [[at(14), 192 * MIN]] as [number, number][], files: [] },
  ]
  expect(todayOf(work, now)).toEqual({ turns: 3, files: 1, ms: 222 * MIN, most: { name: 'B', ms: 192 * MIN } })
  expect(todayOf([], now)).toEqual({ turns: 0, files: 0, ms: 0, most: null })
  expect(tipOfBoard([], todayOf(work, now)).note).toContain('Hôm nay: 3 lượt xong, 3g42 làm việc, 1 file')
  expect(tipOfBoard([], todayOf(work, now)).note).toContain('Lâu nhất: B, 3g12')
})
