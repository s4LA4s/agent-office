import { expect, test } from 'claude-code/testing'

import { EN } from '../hooks/english'
import { newRecord, turnStarted } from '../hooks/record'
import { floorOf } from '../hooks/rooms'
import { setTongue, tr, trIfOurs } from '../hooks/tongue'
import { OPTIONS } from '../window/options'
import { agoOf, lengthOf, limitName, statusOf, summaryOf, tipOfRoom } from '../window/words'

const HOUR = 3_600_000
const texts = Object.entries(EN) as [keyof typeof EN, string][]
const VIETNAMESE = /[À-ÖØ-öø-ỹ]/
const valuesIn = (text: string) => [...new Set([...text.matchAll(/\{(\w+)/g)].map(([, name]) => name))].sort()

test('no Vietnamese is left in English, but for the name of the language itself', () => {
  expect(texts.filter(([, english]) => VIETNAMESE.test(english)).map(([text]) => text)).toEqual(['Tiếng Việt'])
})

test('a translation keeps every value of its text', () => {
  for (const [text, english] of texts) expect([text, valuesIn(english)]).toEqual([text, valuesIn(text)])
})

test('one thing and many things read right', () => {
  setTongue('en')
  expect([1, 3].map(n => tr('{n} session cần bạn', { n }))).toEqual(['1 session needs you', '3 sessions need you'])
  setTongue('vi')
  expect([1, 3].map(n => tr('{n} session cần bạn', { n }))).toEqual(['1 session cần bạn', '3 session cần bạn'])
})

// A name comes from outside: it must stay as it is, also when it looks like one of our signs.
test('a value goes in as it is', () => {
  setTongue('en')
  expect(tr('Đã mở {name}', { name: '{name|a|b} $& Sửa lỗi' })).toBe('Opened {name|a|b} $& Sửa lỗi')
})

// The session that writes for the window may have noted what an agent does before the person changed the language.
test('a room is told in the language of now, whatever language its record was made in', () => {
  setTongue('vi')
  const r = { ...turnStarted(newRecord('a', 'Sửa lỗi', 0), 0), beatAt: 0 }
  const seen = () => {
    const [room] = floorOf([r], 1000).rooms
    return [room!.name, room!.lead.act.label, statusOf(room!, 1000).words, tipOfRoom(room!, 1000).state]
  }
  expect(seen()).toEqual(['Sửa lỗi', 'đang nghĩ', 'Đang làm', 'Đang làm · đang nghĩ'])
  setTongue('en')
  expect(seen()).toEqual(['Sửa lỗi', 'thinking', 'Working', 'Working · thinking'])
  expect(summaryOf(floorOf([r], 1000).rooms, 1000)).toMatchObject({ count: '1 session', badge: '1 working' })
})

test('times and limits have their English form', () => {
  setTongue('en')
  expect([agoOf(0), agoOf(5 * 60_000), agoOf(HOUR), agoOf(3 * HOUR)]).toEqual(['just now', '5 min ago', '1 hour ago', '3 hours ago'])
  expect([lengthOf(5 * 60_000), lengthOf(80 * 60_000)]).toEqual(['5m', '1h20'])
  expect([limitName('five_hour'), limitName('other')]).toEqual(['5 hrs', 'other'])
})

test('a text that is not ours stays as it is', () => {
  setTongue('en')
  expect([trIfOurs('đang nghĩ'), trIfOurs('báo cáo.pdf'), trIfOurs('toString')]).toEqual(['thinking', 'báo cáo.pdf', 'toString'])
})

// The names stand in a narrow sheet, and one that is too long is cut off.
test('the options fit their sheet in both languages', () => {
  for (const tongue of ['vi', 'en'] as const) {
    setTongue(tongue)
    for (const { name, options } of OPTIONS) {
      expect([tr(name), tr(name).length <= 8]).toEqual([tr(name), true])
      for (const option of options) for (const [words, most] of [[option.name, 17], ...option.choices.map(([, one]) => [one, 14] as const)] as const) expect([tr(words), tr(words).length <= most]).toEqual([tr(words), true])
    }
  }
})
