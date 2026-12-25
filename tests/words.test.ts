import { expect, test } from 'claude-code/testing'
import { agentStarted, blocked, newRecord, planChanged, planWrapped, taskStarted, turnEnded, turnStarted } from '../hooks/record'
import { floorOf } from '../hooks/rooms'
import type { SessionRecord } from '../types'
import { agoOf, fileStateOf, isHidden, isListed, shortReset, statusOf, tipOfFigure, tipOfFiles, tipOfLimits, tipOfRoom } from '../window/words'

const T0 = 1_000_000_000
const MIN = 60_000
const see = (r: SessionRecord, after: number) => {
  const { mark, words, more } = statusOf(floorOf([{ ...r, beatAt: T0 + after }], T0 + after).rooms[0]!, T0 + after)

  return [mark, words, more].filter(Boolean).join(' ')
}
const working = () => turnStarted(newRecord('a', 'A', T0), T0)
const plan = (...status: string[]) => ({ items: status.map((one, i) => ({ content: `k${i}`, status: one })) })

test('a finished turn says so at once, and says when', () => {
  const r = turnEnded(planChanged(working(), plan('completed', 'completed')), false, T0)
  expect([see(r, 0), see(r, 3 * MIN)]).toEqual(['✓ Đã xong vừa rồi', '✓ Đã xong 3 phút trước'])
})

test('a turn that stops before its plan is through asks for the person, and later only rests', () => {
  const r = turnEnded(planChanged(working(), plan('completed', 'pending')), false, T0)
  expect([see(r, MIN), see(r, 11 * MIN)]).toEqual(['! Cần bạn 1 phút trước', 'Đang nghỉ xong 11 phút trước'])
})

test('a session that waits for the person, failed, or never started each has its own words', () => {
  expect(see(blocked(working(), true, T0), 2 * MIN)).toBe('! Cần bạn 2 phút trước')
  expect(see(turnEnded(working(), true, T0), 0)).toBe('! Bị lỗi vừa rồi')
  expect(see(newRecord('a', 'A', T0), 0)).toBe('Sẵn sàng')
})

test('a session gone to sleep still tells how long ago it finished', () => {
  expect(see(turnEnded(working(), false, T0), 130 * MIN)).toBe('Đang nghỉ xong 2 giờ trước')
})

test('time is told in whole minutes, then whole hours', () => {
  expect([59_000, MIN, 59 * MIN, 60 * MIN, 179 * MIN].map(agoOf)).toEqual(['vừa rồi', '1 phút trước', '59 phút trước', '1 giờ trước', '2 giờ trước'])
})

test('a session at work tells what it does, and how many agents help it', () => {
  expect(see(working(), 0)).toBe('Đang làm đang nghĩ')
  expect(see(agentStarted(working(), 'x', 'Explore', T0), 0)).toBe('Đang làm đang nghĩ · +1 agent')
})

// The sign holds the name alone, so this is the one place in the window that tells the rest.
test('the card over an area tells its state, the step under way and what runs behind it', () => {
  const steps = { items: [{ content: 'Đọc code', status: 'completed' }, { content: 'Sửa lỗi', status: 'in_progress' }, { content: 'Chạy thử', status: 'pending' }] }
  const busy = taskStarted(planChanged(working(), steps), 't', 'npm run dev', T0)
  const cardAt = (r: SessionRecord, after: number, beat = after) => tipOfRoom(floorOf([{ ...r, beatAt: T0 + beat }], T0 + after).rooms[0]!, T0 + after)
  expect(cardAt(busy, 0)).toEqual({ title: 'A', tone: 'works', state: 'Đang làm · đang nghĩ', marks: ['completed', 'in_progress', 'pending'], step: 'Khâu 2/3: Sửa lỗi', racks: [{ id: 't', label: 'npm run dev', status: 'run' }] })
  const over = turnEnded(planWrapped(planChanged(working(), plan('completed', 'in_progress')), false), false, T0)
  expect(cardAt(over, MIN)).toMatchObject({ tone: 'done', state: 'Đã xong · 1 phút trước', step: 'Xong cả 2 khâu' })
  expect(cardAt(newRecord('a', 'A', T0), 0)).toEqual({ title: 'A', tone: 'done', state: 'Sẵn sàng', racks: [] })
  expect(cardAt(over, 5 * MIN, 0).note).toContain('App đã tạm tắt')
})

test('the card over a character tells what it does and how much of its context is used', () => {
  const [room] = floorOf([{ ...working(), left: 62, beatAt: T0 }], T0).rooms
  expect(tipOfFigure(room!.lead)).toEqual({ title: 'Claude', state: 'đang nghĩ', bars: [{ name: 'Context đã dùng', used: 38, more: '' }] })
  expect(tipOfFigure({ ...room!.lead, left: null })).toEqual({ title: 'Claude', state: 'đang nghĩ' })
})

test('the card over a pile of files tells first what the person has not seen', () => {
  const file = (name: string) => ({ key: name, name, folder: 'C:/a', at: 1, isAgain: false })
  const states: Record<string, 'new' | 'updated' | 'opened'> = { a: 'opened', b: 'new', c: 'updated', d: 'new' }
  expect(tipOfFiles(['a', 'b', 'c', 'd'].map(file), one => states[one.name]!)).toMatchObject({ title: '4 file', state: '2 Mới · 1 Mới update', step: 'Mới nhất: a' })
  expect(tipOfFiles([file('a')], one => states[one.name]!).state).toBe('Đã mở hết')
})

test('the board tells how long a limit still holds, and the day when that is far off', () => {
  const now = new Date(2026, 11, 23, 12, 0).getTime()
  expect([20, 60, 80, 23 * 60 + 59, 43 * 60].map(minutes => shortReset(now + minutes * MIN, now))).toEqual(['20p', '1g00', '1g20', '23g59', 'T6'])
  expect(shortReset(now - MIN, now)).toBe('0p')
})

test('over the board the person reads what the short words mean, also before the first figures', () => {
  const at = new Date(2026, 11, 25, 8, 0).getTime()
  expect(tipOfLimits([{ kind: 'seven_day', used: 23, resetsAt: at }, { kind: 'five_hour', used: 0, resetsAt: null }]).bars).toEqual([
    { name: 'Tuần', used: 23, more: 'làm mới lúc 8:00 T6' },
    { name: '5 giờ', used: 0, more: '' },
  ])
  expect(tipOfLimits([]).note).toContain('Chưa có số liệu')
})

test('a file is new until the person opens it, and calls again when it changed after that', () => {
  const file = { key: 'k', name: 'a.md', folder: 'C:/a', at: 100, isAgain: false }
  expect(fileStateOf(file, undefined)).toBe('new')
  expect(fileStateOf(file, 150)).toBe('opened')
  expect(fileStateOf({ ...file, at: 200, isAgain: true }, 150)).toBe('updated')
  expect(fileStateOf({ ...file, at: 200, isAgain: true }, 250)).toBe('opened')
})

test('a file that the person took off the list comes back only when Claude changes it again', () => {
  const file = { key: 'k', name: 'a.md', folder: 'C:/a', at: 100, isAgain: false }
  expect(isListed(file, undefined)).toBe(true)
  expect(isListed(file, 150)).toBe(false)
  expect(isListed({ ...file, at: 200, isAgain: true }, 150)).toBe(true)
})

test('a room that the person hid stays hidden, whatever its session still does, until the next turn starts', () => {
  const roomAt = (r: SessionRecord, now: number) => floorOf([{ ...r, beatAt: now }], now).rooms[0]!
  const hiddenAt = T0 + MIN
  const [busy, done] = [working(), turnEnded(working(), false, T0 + 5 * MIN)]
  expect(isHidden(roomAt(busy, T0), undefined)).toBe(false)
  for (const r of [busy, done, blocked(busy, true, T0 + 3 * MIN)]) expect(isHidden(roomAt(r, T0 + 6 * MIN), hiddenAt)).toBe(true)
  expect(isHidden(roomAt(turnStarted(done, T0 + 7 * MIN), T0 + 7 * MIN), hiddenAt)).toBe(false)
})

// Whoever knows it in time can finish the task before the app forgets half of it.
test('a session with little context left tells of it in the list and on its sign, from the share that the person chose', () => {
  const room = { ...floorOf([{ ...turnEnded(working(), false, T0 + MIN), left: 15, beatAt: T0 + MIN }], T0 + MIN).rooms[0]! }
  expect([statusOf(room, T0 + MIN, 15).more, statusOf(room, T0 + MIN, 10).more, statusOf(room, T0 + MIN, 0).more]).toEqual(['còn 15% context', 'vừa rồi', 'vừa rồi'])
  expect([tipOfRoom(room, T0 + MIN, 15).note, tipOfRoom(room, T0 + MIN, 10).note]).toEqual([expect.stringContaining('Context còn 15%'), undefined])
  // It still says first of all whether it needs the person.
  expect(statusOf(room, T0 + MIN, 15).words).toBe('Đã xong')
  const unknown = { ...room, lead: { ...room.lead, left: null } }
  expect(statusOf(unknown, T0 + MIN, 25).more).toBe('vừa rồi')
})
