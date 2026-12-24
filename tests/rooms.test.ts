import { expect, test } from 'claude-code/testing'

import { advisorAsked, advisorSet, agentStarted, agentsListed, blocked, callEnded, callStarted, filesGiven, handedOver, newRecord, planChanged, planWrapped, taskEnded, taskStarted, turnEnded, turnStarted } from '../hooks/record'
import { ROLES, personOf } from '../hooks/people/roll'
import { LOOK, floorOf, officeOf, readRecord } from '../hooks/rooms'
import type { Room, SessionRecord } from '../types'

const T0 = 1_000_000_000
const MIN = 60_000
const working = (id = 's1', at = T0) => turnStarted(newRecord(id, id, at), at)
const ended = (id = 's1', at = T0) => turnEnded(working(id, at), false, at)
const see = (r: SessionRecord, now: number, self = 'me') => officeOf([{ ...r, beatAt: now }], self, now).rooms[0]

test('a broken or older record is skipped and the other rooms still show', () => {
  const good = working()
  for (const bad of [null, 'x', 7, [], {}, { ...good, v: 0 }, { ...good, agents: undefined }, { ...good, tasks: [null] }, { ...good, calls: [{}] }, { ...good, steps: [{ text: 5 }] }, { ...good, startedAt: 'soon' }]) {
    expect(readRecord(bad)).toBe(null)
  }
  expect(readRecord(JSON.parse(JSON.stringify(good)))).toEqual(good)
})

test('after a turn the room stays lit 10 minutes, sleeps, then leaves', () => {
  expect(see(ended(), T0 + 9 * MIN)).toMatchObject({ isLit: true, lead: { act: { icon: 'done', label: 'đã xong' } } })
  expect(see(ended(), T0 + 11 * MIN)).toMatchObject({ isLit: false })
  expect(see(ended(), T0 + 21 * MIN)).toBeUndefined()
})

test('the room of the session that looks never leaves, even before its first turn', () => {
  expect(see(ended('me'), T0 + 90 * MIN)?.isLit).toBe(false)
  expect(see(newRecord('me', 'me', T0), T0)).toMatchObject({ isLit: true, lead: { act: { icon: 'ready', label: 'sẵn sàng' } } })
  expect(see(newRecord('other', 'other', T0), T0)).toBeUndefined()
})

test('the lead says why it stands still', () => {
  const later = T0 + 30 * MIN
  expect(see(agentStarted(ended(), 'a', 'Explore', T0), later)).toMatchObject({ isLit: true, lead: { act: { icon: 'hold', label: 'đợi agent' } } })
  expect(see(blocked(working(), true, T0), later)).toMatchObject({ isLit: true, lead: { act: { icon: 'wait', label: 'chờ bạn!' } } })
  expect(see(turnEnded(working(), true, T0), T0 + MIN)?.lead.act).toEqual({ icon: 'error', label: 'bị lỗi' })
  expect(see(working(), later)).toMatchObject({ isLit: true, lead: { act: { icon: 'think', label: 'đang nghĩ' } } })
})

test('a dev server alone keeps the room but not its lights', () => {
  expect(see(taskStarted(ended(), 't', 'npm run dev', T0), T0 + 50 * MIN)).toMatchObject({ isLit: false, taskCount: 1 })
})

test('a session gone silent for a minute has no room, its own included in others', () => {
  const r = working()
  expect(officeOf([r], 'me', T0 + 59_000).rooms.length).toBe(1)
  expect(officeOf([r], 'me', T0 + 61_000).rooms.length).toBe(0)
})

test('six rooms at most: the latest active and always its own, in opening order', () => {
  const now = T0 + MIN
  const all = Array.from({ length: 8 }, (_, i) => ({ ...working(`s${i}`, T0 + i), activeAt: T0 + i, beatAt: now }))
  const office = officeOf([...all].reverse(), 's0', now)
  expect(office.moreRooms).toBe(2)
  expect(office.rooms.map(room => room.id)).toEqual(['s0', 's3', 's4', 's5', 's6', 's7'])
})

test('three machines at most, a failed one first', () => {
  let r = working()
  for (let i = 0; i < 5; i += 1) r = taskStarted(r, `t${i}`, `task ${i}`, T0 + i)
  const room = see(taskEnded(r, 't4', 'failed', T0 + 9), T0 + 10)
  expect(room?.racks.map(rack => rack.id)).toEqual(['t4', 't0', 't1'])
  expect(room).toMatchObject({ moreRacks: 2, taskCount: 4 })
})

test('a short call stays readable for 3 seconds, then the lead thinks', () => {
  const r = callEnded(callStarted(working(), undefined, 'c', { icon: 'read', label: 'a.ts' }, T0), undefined, 'c', T0 + 100)
  expect(see(r, T0 + 3000)?.lead.act).toEqual({ icon: 'read', label: 'a.ts' })
  expect(see(r, T0 + 3200)?.lead.act.icon).toBe('think')
})

const TYPES = ['Explore', 'Plan', 'general-purpose', 'claude', 'web-fetch', 'code-reviewer', 'x1', 'x2']
const staffed = (id: string) => TYPES.reduce((r, type) => agentStarted(r, `${type}-${id}`, type, T0), working(id))
const peopleOf = (room: Room) => [room.lead, room.advisor, ...room.helpers].map(one => personOf(room.id, one))

// The looks are random, so the colour of the chair is all that says what an agent does.
test('an agent type has one colour in every room, and the common types never share it', () => {
  const colors = ['x', 'y'].map(id => see(staffed(id), T0)!.helpers.map(one => personOf(id, one).role))
  expect(colors[0]).toEqual(colors[1])
  expect(new Set([ROLES[0], ...colors[0]!.slice(0, 6)]).size).toBe(7)
})

test('nobody in a full room can be taken for a neighbour', () => {
  for (const id of ['a', 'b', 'c', 'd', 'e', 'f']) {
    const people = peopleOf(see(staffed(id), T0)!)
    const hats = people.map(one => one.hat).filter(hat => hat !== 'none')
    expect([people.length, new Set(people.map(one => one.kind)).size, new Set(people.map(one => one.outfit)).size, new Set(hats).size]).toEqual([10, 10, 10, hats.length])
  }
})

test('the pane and the window show the same people, also after both load again', () => {
  const r = JSON.parse(JSON.stringify({ ...staffed('s1'), beatAt: T0 }))
  const [pane, long] = [officeOf([r], 's1', T0).rooms[0]!, floorOf([readRecord(r)!], T0 + MIN / 2).rooms[0]!]
  expect(peopleOf(long)).toEqual(peopleOf(pane))
})

// Sessions that opened before the people were random wrote tints 0 to 3 for the shirt.
test('a record from before the random people still opens, and its agents get a face', () => {
  const r = staffed('old')
  const old = readRecord({ ...r, agents: r.agents.map((one, i) => ({ ...one, tint: i % 4 })) })!
  expect(peopleOf(see(old, T0)!).every(one => typeof one.kind === 'string' && one.role !== undefined)).toBe(true)
})

test('helpers past the desks are counted, ended ones rest, at most two', () => {
  let r = working()
  for (let i = 0; i < 12; i += 1) r = agentStarted(r, `a${i}`, 'plugin:Tester', T0)
  const list = r.agents.map((one, i) => ({ id: one.id, status: i < 3 ? 'completed' : 'running', tokenCount: 0 }))
  const room = see(agentsListed(r, list, T0 + 1), T0 + 2)
  expect(room).toMatchObject({ waitingSeats: 1, agentCount: 10 })
  expect([room?.helpers.length, room?.resting.length]).toEqual([8, 2])
  expect(room?.helpers[0]?.name).toBe('Tester')
})

test('the sofa seats the last two to finish, not the last two to start', () => {
  let r = working()
  for (const id of ['a', 'b', 'c']) r = agentStarted(r, id, 'Explore', T0)
  const list = (...done: string[]) => ['a', 'b', 'c'].map(id => ({ id, status: done.includes(id) ? 'completed' : 'running', tokenCount: 0 }))
  r = agentsListed(agentsListed(agentsListed(r, list('b'), T0 + 1), list('b', 'c'), T0 + 2), list('a', 'b', 'c'), T0 + 3)
  expect(see(r, T0 + 4)?.resting.map(one => one.id)).toEqual(['c', 'a'])
})

const plan = (...marks: string[]) => ({ items: marks.map((status, i) => ({ content: `step ${i + 1}`, status })) })
const boardOf = (...marks: string[]) => see(planChanged(working(), plan(...marks)), T0)?.board

test('the board names the step under way, what comes next, and how far the plan is', () => {
  expect(boardOf('completed', 'in_progress', 'pending')).toEqual({ text: 'step 2', next: 'step 3', at: 2, marks: ['completed', 'in_progress', 'pending'] })
  expect(boardOf('pending', 'pending', 'in_progress')).toMatchObject({ text: 'step 3', next: 'step 1', at: 3 })
  expect(boardOf('completed', 'pending')).toMatchObject({ text: 'step 2', next: null, at: 2 })
})

// The person looks at the characters alone: at the desk with a hand up means "come", on the sofa means "done".
test('a turn that says it cannot go on without the person calls until the person answers', () => {
  const stuck = turnEnded(planWrapped(working(), true), false, T0)
  for (const after of [MIN, 90 * MIN]) expect(see(stuck, T0 + after)).toMatchObject({ isLit: true, lead: { act: { icon: 'wait' } } })
  expect(see(planWrapped(working(), true), T0)?.lead.act.icon).toBe('think')
  expect(see(turnStarted(stuck, T0 + MIN), T0 + MIN)?.lead.act.icon).toBe('think')
  expect(see(turnEnded(turnStarted(stuck, T0 + MIN), false, T0 + MIN), T0 + MIN)?.lead.act.icon).toBe('done')
})

test('a turn that wraps up with a question at most is done', () => {
  expect(see(turnEnded(planWrapped(planChanged(working(), plan('completed', 'in_progress')), false), false, T0), T0 + MIN)?.lead.act.icon).toBe('done')
})

test('a turn that leaves steps open calls while the area is lit, then sleeps like any other', () => {
  const open = turnEnded(planChanged(working(), plan('completed', 'in_progress', 'pending')), false, T0)
  expect(see(open, T0 + 9 * MIN)).toMatchObject({ isLit: true, lead: { act: { icon: 'wait' } } })
  expect(see(open, T0 + 11 * MIN)).toMatchObject({ isLit: false, lead: { act: { icon: 'done' } } })
  expect(see(agentStarted(open, 'a', 'Explore', T0), T0 + 9 * MIN)?.lead.act).toEqual({ icon: 'hold', label: 'đợi agent' })
})

test('a record from before wrap-ups were kept still opens, and its ended turn is done', () => {
  const { isStuck: _, ...old } = JSON.parse(JSON.stringify(ended()))
  expect(see(readRecord(old)!, T0 + MIN)?.lead.act.icon).toBe('done')
})

test('a finished plan says so, and no plan leaves the board empty', () => {
  expect(boardOf('completed', 'completed')).toMatchObject({ text: 'Xong cả 2 khâu', next: null, at: 2 })
  expect(see(working(), T0)?.board).toBe(null)
})

// Panes and windows keep pictures of an older build. LOOK tells them apart, so it must rise with every change here.
test('a change in what a picture holds comes with a new LOOK', () => {
  let r = taskStarted(agentStarted(planChanged(working(), plan('in_progress')), 'a', 'Explore', T0), 't', 't', T0)
  r = filesGiven(r, [{ path: 'C:/a.md', at: T0 }])
  const office = officeOf([{ ...r, beatAt: T0, limits: { at: T0, windows: [{ kind: 'five_hour', used: 1, resetsAt: null }] } }], 's1', T0)
  const room = office.rooms[0]!
  const parts = { office, room, lead: room.lead, helper: room.helpers[0]!, rack: room.racks[0]!, board: room.board!, limit: office.limits[0]!, file: room.files[0]! }
  const held = Object.entries(parts).map(([name, part]) => `${name}: ${Object.keys(part).sort().join(' ')}`)
  expect({ LOOK, held }).toEqual({
    LOOK: 43,
    held: [
      'office: limits moreRooms rooms work',
      'room: advisor agentCount board files handoffs helpers id isAsking isAway isLit kit lead moreRacks name racks resting since taskCount theme turnAt waitingSeats',
      'lead: act id left look name seat tint',
      'helper: act id left look name seat tint',
      'rack: id label status',
      'board: at marks next text',
      'limit: kind resetsAt used',
      'file: at folder isAgain key name',
    ],
  })
})

test('the long office holds every open session, new or asleep, in opening order', () => {
  const now = T0 + 300 * MIN
  const all = Array.from({ length: 9 }, (_, i) => ({ ...ended(`s${i}`, T0 + i), beatAt: now }))
  const fresh = { ...newRecord('new', 'new', now), beatAt: now }
  const gone = { ...newRecord('gone', 'gone', now), beatAt: now - 61_000 }
  const floor = floorOf([fresh, gone, ...all].reverse(), now)
  expect(floor.rooms.map(room => room.id)).toEqual([...all.map(one => one.id), 'new'])
  expect(floor.moreRooms).toBe(0)
  expect([floor.rooms[0]?.isLit, floor.rooms.at(-1)?.isLit, floor.rooms.at(-1)?.lead.act.icon]).toEqual([false, true, 'ready'])
})

test('an open session whose work was done long ago gives its room back too', () => {
  const at = (hours: number) => floorOf([{ ...ended(), beatAt: T0 + hours * 60 * MIN }], T0 + hours * 60 * MIN).rooms.length
  expect([at(23), at(25)]).toEqual([1, 0])
})

// The app stops the process of a session that rests for some minutes. The person has not left it.
test('a session that the app stopped keeps its room for a day, and for three days while it has work left', () => {
  const HOUR = 60 * MIN
  const isThere = (r: SessionRecord, hours: number) => floorOf([{ ...r, beatAt: T0 }], T0 + hours * HOUR).rooms.length === 1
  const cutOff = working()
  const open = turnEnded(planChanged(working(), plan('completed', 'pending')), false, T0)
  const done = turnEnded(planChanged(working(), plan('completed', 'completed')), false, T0)
  expect([isThere(done, 23), isThere(done, 25)]).toEqual([true, false])
  for (const r of [cutOff, open, blocked(working(), true, T0)]) expect([isThere(r, 71), isThere(r, 73)]).toEqual([true, false])
})

test('a stopped session shows nothing that still runs, and one cut off at work calls for the person', () => {
  const busy = taskStarted(agentStarted(callStarted(working(), undefined, 'c', { icon: 'type', label: 'a.ts' }, T0), 'a', 'Explore', T0), 't', 'npm run dev', T0)
  const [room] = floorOf([{ ...busy, beatAt: T0 }], T0 + 5 * MIN).rooms
  expect(room).toMatchObject({ isAway: true, helpers: [], racks: [], lead: { act: { icon: 'error' } } })
  expect(floorOf([{ ...busy, beatAt: T0 + 5 * MIN }], T0 + 5 * MIN).rooms[0]).toMatchObject({ isAway: false, lead: { act: { icon: 'type' } } })
})

// The lead tells sessions apart from across the office, and its orange tells that it is Claude.
test('each session has a Claude of its own, always in orange', () => {
  const leads = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map(id => personOf(id, see(working(id), T0)!.lead))
  expect(new Set(leads.map(one => `${one.kind} ${one.outfit} ${one.hat}`)).size).toBe(8)
  expect(new Set(leads.map(one => one.role))).toEqual(new Set([ROLES[0]]))
})

test('a room lists its files by name and folder, each with a key of its own and whether it changed again', () => {
  const r = filesGiven(filesGiven(working(), [{ path: 'C:/work/app/a.ts', at: 5 }]), [{ path: 'C:/work/app/a.ts', at: 9 }, { path: 'C:/work/other/a.ts', at: 7 }])
  const files = see(r, T0)!.files
  expect(files.map(({ key: _, ...file }) => file)).toEqual([
    { name: 'a.ts', folder: 'C:/work/app', at: 9, isAgain: true },
    { name: 'a.ts', folder: 'C:/work/other', at: 7, isAgain: false },
  ])
  expect(files[0]!.key === files[1]!.key).toBe(false)
})

test('a room that waits says since when; one at work does not count its calls', () => {
  expect(see(ended('s1', T0), T0 + MIN)?.since).toBe(T0)
  expect(see(blocked(working(), true, T0 + 5), T0 + MIN)?.since).toBe(T0 + 5)
  expect(see(working(), T0 + MIN)?.since).toBe(null)
})

test('a record of an older build keeps the files it gave, and shows none of those Claude worked on', () => {
  const { given, ...old } = JSON.parse(JSON.stringify(working()))
  expect(see(readRecord({ ...old, files: [{ path: 'C:/a.ts', kind: 'edit', at: T0 }] })!, T0)?.files).toEqual([])
  expect(see(readRecord({ ...old, outputs: ['C:/a/plan.md'] })!, T0)?.files).toMatchObject([{ name: 'plan.md', isAgain: false }])
  expect(readRecord({ ...old, given: [7] })).toBe(null)
})

test('the room tells who brings what to whom, and an older record has no trips', () => {
  const r = handedOver(agentStarted(newRecord('a', 'a', T0), 'x', 'Explore', T0), 'lead', 'x', 'task', T0)
  const [room] = floorOf([r], T0).rooms
  expect(room!.handoffs).toMatchObject([{ from: 'lead', to: 'x', kind: 'task' }])
  const { handoffs: _, ...old } = r
  expect(readRecord(old)?.handoffs).toEqual([])
  expect(readRecord({ ...r, handoffs: [{ from: 1 }] })).toBe(null)
})

test('every room has its advisor, asleep until it is asked, and it never counts as a helper', () => {
  expect(see(working(), T0)).toMatchObject({ isAsking: false, advisor: { id: 'advisor', name: 'Cố vấn', act: { icon: 'sleep' } } })
  expect(see(advisorSet(working(), 'claude-fable-5-2'), T0)?.advisor).toMatchObject({ name: 'Cố vấn Fable', act: { icon: 'sleep' } })
  expect(see(advisorAsked(working(), undefined, 'c', T0), T0)).toMatchObject({ isAsking: true, advisor: { act: { icon: 'think' } }, handoffs: [{ from: 'lead', to: 'advisor', kind: 'question' }] })
})

test('an agent of the advisor type is the one in the chair, whatever its id', () => {
  const agent = handedOver(agentStarted(agentStarted(working(), 'x', 'team:design-advisor', T0), 'y', 'Explore', T0), 'lead', 'x', 'task', T0)
  const room = see(callStarted(agent, 'x', 'c', { icon: 'read', label: 'a.md' }, T0), T0)!
  expect(room).toMatchObject({ isAsking: false, waitingSeats: 0, advisor: { id: 'advisor', act: { icon: 'read' } }, handoffs: [{ from: 'lead', to: 'advisor', kind: 'task' }] })
  expect(room.helpers.map(one => one.id)).toEqual(['y'])
  const over = agentsListed(agent, [{ id: 'x', status: 'completed', tokenCount: 0 }, { id: 'y', status: 'running', tokenCount: 0 }], T0)
  expect(see(over, T0)).toMatchObject({ resting: [], advisor: { act: { icon: 'sleep' } }, handoffs: [{ to: 'advisor' }, { from: 'advisor', to: 'lead', kind: 'report' }] })
  expect(see(agentStarted(working(), 'z', 'advisory-board-reader', T0), T0)?.helpers.length).toBe(1)
})

const heard = (r: SessionRecord, at: number, ...windows: [kind: string, used: number, resetsAt?: number][]): SessionRecord =>
  ({ ...r, limits: { at, windows: windows.map(([kind, used, resetsAt = null]) => ({ kind, used, resetsAt })) } })
const limitsIn = (records: SessionRecord[], now = T0) => {
  const [pane, long] = [officeOf(records, 'me', now).limits, floorOf(records, now).limits]
  expect(pane).toEqual(long)
  return long
}

// Every session has its own reading of the one account.
test('the old reading of an idle session never hides the fresh one of a session at work', () => {
  const [idle, busy] = [heard(ended('idle'), T0 - 50 * MIN, ['five_hour', 12]), heard(working('busy'), T0, ['five_hour', 80])]
  for (const all of [[idle, busy], [busy, idle]]) expect(limitsIn(all)).toEqual([{ kind: 'five_hour', used: 80, resetsAt: null }])
})

test('the limits are known as long as any session has heard them, also one without a room', () => {
  expect(limitsIn([working('new'), heard(ended('gone', T0 - 90 * MIN), T0 - 90 * MIN, ['seven_day', 30])])).toEqual([{ kind: 'seven_day', used: 30, resetsAt: null }])
  expect(limitsIn([working()])).toEqual([])
})

// Nobody may work after a reset, so no response comes to say that the window is empty again.
test('a window past its reset is empty, and the others keep their figures', () => {
  const r = heard(working(), T0, ['five_hour', 95, T0 + MIN], ['seven_day', 30, T0 + 99 * MIN])
  expect(limitsIn([r], T0 + MIN - 1)[0]).toEqual({ kind: 'five_hour', used: 95, resetsAt: T0 + MIN })
  expect(limitsIn([r], T0 + MIN)).toEqual([{ kind: 'five_hour', used: 0, resetsAt: null }, { kind: 'seven_day', used: 30, resetsAt: T0 + 99 * MIN }])
})

test('the limits have a fixed order and whole points, so the board does not change for nothing', () => {
  const r = heard(working(), T0, ['spend_limit', 130.4], ['seven_day', 30.4], ['five_hour', 30.5])
  expect(limitsIn([r]).map(({ kind, used }) => [kind, used])).toEqual([['five_hour', 31], ['seven_day', 30], ['spend_limit', 100]])
})

test('a record from before the limits still reads, and one with broken limits does not', () => {
  const good = heard(working(), T0, ['five_hour', 30.5, T0 + MIN], ['seven_day', 7])
  expect([readRecord(good), readRecord(working())]).toEqual([good, working()])
  const broken = [null, [], {}, { at: T0 }, { at: 'now', windows: [] }, { at: T0, windows: [null] }, { at: T0, windows: [{ kind: 'five_hour', used: '30', resetsAt: null }] }, { at: T0, windows: [{ kind: 'five_hour', used: 30 }] }]
  for (const limits of broken) expect(readRecord({ ...working(), limits })).toBe(null)
})

test('a record from before the advisor still reads', () => {
  const { advisor: _, ...old } = working()
  expect(readRecord(old)?.advisor).toBe(null)
  expect(readRecord({ ...working(), advisor: { model: 7 } })).toBe(null)
})
