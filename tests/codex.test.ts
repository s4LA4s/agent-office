import { expect, test } from 'claude-code/testing'

import { asCodex, recordsOf } from '../hooks/codex'
import type { CodexEvent, CodexRoom } from '../hooks/codex'
import { floorOf, moodOf } from '../hooks/rooms'
import { DEFAULTS } from '../hooks/settings'
import { howOf } from '../window/words'

const T0 = 1_000_000_000
const SECOND = 1000
const room = (...events: CodexEvent[]): CodexRoom => ({ id: '01a2a711-a013-7c92-b5d0-2fc9583c8034', name: 'Web shop', at: T0, touched: events.at(-1)?.at ?? T0, events })
const seen = (events: CodexEvent[], now: number, isOpen = true) => floorOf(recordsOf({ isOpen, rooms: [room(...events)] }, now, now), now).rooms.map(asCodex)[0]!
const at = (seconds: number) => T0 + seconds * SECOND

test('a turn of Codex is work, and its end is a finished task', () => {
  expect(moodOf(seen([{ is: 'turn', at: at(0) }], at(5)))).toBe('works')
  const done = seen([{ is: 'turn', at: at(0) }, { is: 'end', at: at(30) }], at(31))
  expect([moodOf(done), done.app, done.lead.name, done.lead.act.icon]).toEqual(['done', 'codex', 'Codex', 'done'])
})

test('what Codex works on is seen as with Claude: a command, a file, a search', () => {
  const calls: [string, string | undefined, string, string][] = [['run', undefined, 'run', 'chạy lệnh'], ['edit', 'index.html', 'type', 'index.html'], ['read', undefined, 'read', 'file'], ['search', undefined, 'search', 'tìm web'], ['mcp__figma__get_file', undefined, 'type', 'get file']]
  for (const [tool, file, icon, label] of calls) expect(seen([{ is: 'turn', at: at(0) }, { is: 'call', at: at(1), id: 'c', tool, ...(file && { file }) }], at(2)).lead.act).toEqual({ icon, label })
})

test('a question to the person calls them until it is answered', () => {
  const asked: CodexEvent[] = [{ is: 'turn', at: at(0) }, { is: 'ask', at: at(3), id: 'q' }]
  expect(moodOf(seen(asked, at(60)))).toBe('needs')
  expect(moodOf(seen([...asked, { is: 'back', at: at(70), id: 'q' }], at(71)))).toBe('works')
  expect(moodOf(seen([...asked, { is: 'said', at: at(70) }], at(71)))).toBe('works')
})

// A wrong alarm is worse than a late one: most commands with more rights are approved by Codex itself within seconds.
test('a command that asked for more rights calls the person only when it brings nothing back for a while', () => {
  const asked: CodexEvent[] = [{ is: 'turn', at: at(0) }, { is: 'call', at: at(1), id: 'c', tool: 'run', isAsking: true }]
  expect([moodOf(seen(asked, at(15))), moodOf(seen(asked, at(40)))]).toEqual(['works', 'needs'])
  expect(moodOf(seen([...asked, { is: 'back', at: at(16), id: 'c' }], at(40)))).toBe('works')
  expect(moodOf(seen([{ is: 'turn', at: at(0) }, { is: 'call', at: at(1), id: 'c', tool: 'run' }], at(400)))).toBe('works')
})

test('helpers sit in the room of their session, and go when they are done', () => {
  const begun: CodexEvent[] = [{ is: 'turn', at: at(0) }, { is: 'helper', at: at(1), id: 'h1', role: 'explorer' }, { is: 'helper', at: at(2), id: 'h2', role: 'worker' }, { is: 'call', at: at(3), id: 'c', tool: 'run', agent: 'h1' }]
  const busy = seen(begun, at(4))
  expect(busy.helpers.map(one => [one.name, one.act.icon])).toEqual([['explorer', 'run'], ['worker', 'think']])
  expect(seen([...begun, { is: 'gone', at: at(5), id: 'h1' }], at(6)).helpers.map(one => one.id)).toEqual(['h2'])
  expect(seen([...begun, { is: 'gone', at: at(5), id: 'h1' }, { is: 'again', at: at(8), id: 'h1' }], at(9)).helpers.length).toBe(2)
})

test('the plan, the files and the free context are the ones of Codex', () => {
  const one = seen([{ is: 'turn', at: at(0) }, { is: 'plan', at: at(1), steps: [['look', 'completed'], ['write', 'in_progress'], ['check', 'pending']] }, { is: 'count', at: at(2), used: 64_600, size: 258_400, limits: [] }, { is: 'file', at: at(3), path: 'C:/work/a.md' }], at(4))
  expect(one.board).toEqual({ text: 'write', next: 'check', at: 2, marks: ['completed', 'in_progress', 'pending'] })
  expect([one.lead.left, one.files.map(file => file.name)]).toEqual([75, ['a.md']])
})

test('the limits of Codex have the names that the board knows', () => {
  const now = at(10)
  const { limits } = floorOf(recordsOf({ isOpen: true, rooms: [room({ is: 'turn', at: at(0) }, { is: 'count', at: at(1), used: 1, size: 10, limits: [[300, 12.4, at(9000)], [10080, 82, at(90000)]] })] }, now, now), now)
  expect(limits).toEqual([{ kind: 'five_hour', used: 12, resetsAt: at(9000) }, { kind: 'seven_day', used: 82, resetsAt: at(90000) }])
})

// The app was closed in the middle of a turn: nobody works there any more, whatever the log says last.
test('a session whose app is closed is not at work', () => {
  const cut = seen([{ is: 'turn', at: at(0) }], at(30), false)
  expect([moodOf(cut), cut.isAway]).toEqual(['needs', true])
  expect(moodOf(seen([{ is: 'turn', at: at(0) }, { is: 'end', at: at(5) }], at(3600), false))).toBe('asleep')
})

test('a room of Codex leaves after the time that the person chose, as those of Claude', () => {
  const now = at(5 * 3600)
  const records = recordsOf({ isOpen: true, rooms: [room({ is: 'turn', at: at(0) }, { is: 'end', at: at(5) })] }, now, now)
  expect([floorOf(records, now, { ...DEFAULTS, done: 4 }).rooms.length, floorOf(records, now, { ...DEFAULTS, done: 12 }).rooms.length]).toEqual([0, 1])
})

test('the card says which app a press opens', () => {
  const codex = seen([{ is: 'turn', at: at(0) }], at(1))
  expect([howOf(codex), howOf({ ...codex, app: undefined })].map(words => /Codex|Claude/.exec(words)![0])).toEqual(['Codex', 'Claude'])
})
