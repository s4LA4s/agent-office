import { expect, test } from 'claude-code/testing'

import { describeCall, linkedFiles, sentFiles } from '../hooks/describe'
import {
  advisorAnswered, advisorAsked, advisorSet, agentStarted, agentsListed, blocked, callEnded, callStarted, filesGiven, handedOver, limitsRead, movedTo, newRecord, planChanged, planWrapped, pruned,
  taskEnded, taskStarted, tasksListed, turnEnded, turnStarted,
} from '../hooks/record'
import type { Act, SessionRecord } from '../types'

const T0 = 1_000_000
const start = () => newRecord('s1', 'web-shop', T0)
const act = (label: string): Act => ({ icon: 'type', label })
const crowd = (count: number) => {
  let r = start()
  for (let i = 0; i < count; i += 1) r = agentStarted(r, `a${i}`, 'Explore', T0 + i)
  return r
}
const listed = (r: SessionRecord, change: Record<string, string> = {}) =>
  r.agents.map(one => ({ id: one.id, status: change[one.id] ?? 'running', tokenCount: 250_000, contextWindowSize: 1_000_000 }))

test('a file tool shows the file name and never its folder', () => {
  expect(describeCall('Edit', { file_path: 'C:\\secret\\a\\app.tsx' })).toEqual({ icon: 'type', label: 'app.tsx' })
  expect(describeCall('Read', { file_path: '/home/me/README.md' })).toEqual({ icon: 'read', label: 'README.md' })
})

test('a command never leaks its text: its description, or its program alone', () => {
  expect(describeCall('Bash', { command: 'API_KEY=hunter2 curl https://x.y/z?token=abc' })).toEqual({ icon: 'run', label: 'chạy lệnh' })
  expect(describeCall('Bash', { command: 'TOKEN="my secret pass" npm run dev' })).toEqual({ icon: 'run', label: 'chạy lệnh' })
  expect(describeCall('Bash', { command: 'git push origin main' })).toEqual({ icon: 'run', label: 'git' })
  expect(describeCall('Bash', { command: 'npm test', description: 'Run the unit tests' })).toEqual({ icon: 'run', label: 'Run the unit tests' })
  expect(describeCall('PowerShell', { command: '& "C:\\Program Files\\x\\tool.exe" --key abc' })?.label).not.toContain('abc')
  expect(describeCall('Bash', { command: '"$(cat key.txt)"' })?.label).not.toContain('key')
})

test('a label is one clean line of at most 24 characters', () => {
  const label = describeCall('Bash', { description: `line\none\u0007 ${'x'.repeat(60)}` })!.label
  expect([...label].length <= 24).toBe(true)
  expect(/[\u0000-\u001f]/.test(label)).toBe(false)
  expect(label.startsWith('line one')).toBe(true)
})

test('a search says where it looks, not for what', () => {
  expect(describeCall('Grep', { pattern: 'password' })).toEqual({ icon: 'search', label: 'tìm code' })
  expect(describeCall('WebSearch', { query: 'x' })).toEqual({ icon: 'search', label: 'tìm web' })
})

test('the bookkeeping tools of the app are not work to draw', () => {
  expect(describeCall('mcp__ccd_turn__update_plan', {})).toBe(null)
  expect(describeCall('mcp__notion__search_pages', {})).toEqual({ icon: 'type', label: 'search pages' })
})

test('a question to the person stays open when a turn ends or starts beside it', () => {
  const r = blocked(turnStarted(start(), T0), true, T0)
  expect(turnEnded(r, false, T0 + 1).isBlocked).toBe(true)
  expect(turnStarted(r, T0 + 1).isBlocked).toBe(true)
})

// The person follows a character with the eyes, so nothing that happens around it may change it.
test('an agent keeps its looks when others leave, when others come, and when it is called back', () => {
  let r = crowd(3)
  const looksOf = (id: string) => r.agents.filter(one => one.id === id).map(one => [one.look, one.tint])
  const [first, second] = [looksOf('a0'), looksOf('a1')]
  r = agentsListed(r, listed(r, { a0: 'completed' }), T0 + 5)
  for (let i = 0; i < 6; i += 1) r = agentStarted(r, `late${i}`, 'Plan', T0 + 6 + i)
  r = agentStarted(r, 'a0', 'Explore', T0 + 20)
  expect([looksOf('a0'), looksOf('a1')]).toEqual([first, second])
})

test('a finished agent frees its desk and the next one takes the lowest free desk', () => {
  let r = crowd(3)
  r = agentsListed(r, listed(r, { a1: 'completed' }), T0 + 10)
  expect(r.agents.find(one => one.id === 'a1')).toMatchObject({ phase: 'ended', seat: -1, endedAt: T0 + 10 })
  r = agentStarted(r, 'b', 'Plan', T0 + 20)
  expect(r.agents.find(one => one.id === 'b')?.seat).toBe(1)
})

test('the ninth agent waits for a desk and gets one when it frees', () => {
  let r = crowd(9)
  expect(r.agents[8]?.seat).toBe(-1)
  r = agentsListed(r, listed(r, { a4: 'failed' }), T0 + 50)
  expect(r.agents[8]?.seat).toBe(4)
})

test('an agent woken after it ended comes back as itself, once', () => {
  let r = crowd(1)
  r = agentsListed(r, listed(r, { a0: 'completed' }), T0 + 5)
  r = agentStarted(r, 'a0', 'Explore', T0 + 9)
  expect(r.agents.length).toBe(1)
  expect(r.agents[0]).toMatchObject({ phase: 'running', seat: 0, endedAt: null })
  r = agentsListed(r, listed(r, { a0: 'completed' }), T0 + 12)
  r = agentsListed(r, listed(r, { a0: 'running' }), T0 + 13)
  expect(r.agents[0]?.phase).toBe('running')
})

test('an agent held on other work waits at its desk; one no list knows has left', () => {
  let r = crowd(3)
  r = agentsListed(r, listed(r, { a0: 'waiting', a1: 'idle' }).slice(0, 2), T0 + 5)
  expect(r.agents.map(one => one.phase)).toEqual(['waiting', 'waiting', 'ended'])
  expect(r.agents[0]?.left).toBe(75)
})

test('with calls side by side, one that ends does not hide one still running', () => {
  let r = crowd(1)
  for (const who of [undefined, 'a0']) {
    r = callStarted(r, who, 'c1', act('one'), T0 + 1)
    r = callStarted(r, who, 'c2', act('two'), T0 + 2)
  }
  const first = callEnded(callEnded(r, undefined, 'c1', T0 + 3), 'a0', 'c1', T0 + 3)
  expect(first.calls).toEqual([{ ...act('two'), callId: 'c2', endedAt: null }])
  expect(first.agents[0]?.calls).toEqual([{ ...act('two'), callId: 'c2', endedAt: null }])
  const second = callEnded(r, undefined, 'c2', T0 + 3)
  expect(second.calls).toEqual([{ ...act('one'), callId: 'c1', endedAt: null }])
  expect(callEnded(second, undefined, 'c1', T0 + 4).calls).toEqual([{ ...act('one'), callId: 'c1', endedAt: T0 + 4 }])
})

test('a call of an agent nobody announced changes nothing', () => {
  const r = start()
  expect(callStarted(r, 'ghost', 'c', act('x'), T0)).toBe(r)
})

test('a task ends once, by how it ended', () => {
  let r = start()
  for (const id of ['ok', 'bad', 'gone']) r = taskStarted(r, id, id, T0)
  r = taskEnded(taskEnded(taskEnded(r, 'ok', 'completed', T0 + 1), 'bad', 'failed', T0 + 1), 'gone', 'killed', T0 + 1)
  expect(r.tasks.map(one => `${one.id}:${one.status}`)).toEqual(['ok:ok', 'bad:fail'])
  expect(taskEnded(r, 'ok', 'completed', T0 + 9)).toBe(r)
  expect(taskEnded(r, 'an-agent-id', 'completed', T0 + 9)).toBe(r)
})

test('a running task the session no longer has is removed, an ended one stays its time', () => {
  let r = taskStarted(taskStarted(start(), 'a', 'a', T0), 'b', 'b', T0)
  r = taskEnded(r, 'a', 'failed', T0 + 1)
  expect(tasksListed(r, []).tasks.map(one => one.id)).toEqual(['a'])
})

test('the plan follows every way the app reports progress', () => {
  const items = ['one', 'two', 'three'].map((content, i) => ({ content, status: i === 0 ? 'in_progress' : 'pending' }))
  const now = (r: SessionRecord) => r.steps.map(step => step.status[0]).join('')
  let r = planChanged(start(), { items })
  expect(r.steps[0]).toEqual({ text: 'one', status: 'in_progress' })
  r = planChanged(r, { advance: true })
  expect(now(r)).toBe('cip')
  r = planChanged(r, { done: [2], start: 3 })
  expect(now(r)).toBe('cci')
  expect(now(planWrapped(r, false))).toBe('ccc')
  expect(planChanged(r, { items: 'broken' }).steps).toEqual(r.steps)
})

test('ended agents and machines leave after their time', () => {
  let r = taskStarted(taskStarted(crowd(1), 'ok', 'ok', T0), 'bad', 'bad', T0)
  r = agentsListed(r, listed(r, { a0: 'completed' }), T0)
  r = taskEnded(taskEnded(r, 'ok', 'completed', T0), 'bad', 'failed', T0)
  expect(pruned(r, T0 + 19_000)).toBe(r)
  const later = pruned(r, T0 + 21_000)
  expect([later.agents.length, later.tasks.map(one => one.id)]).toEqual([0, ['bad']])
  expect(pruned(later, T0 + 301_000).tasks).toEqual([])
})

test('a turn marks who works and when', () => {
  let r = blocked(turnStarted(start(), T0 + 1), true, T0 + 2)
  expect(r).toMatchObject({ turn: 'working', isBlocked: true, activeAt: T0 + 2 })
  r = turnEnded(blocked(r, false, T0 + 3), false, T0 + 4)
  expect(r).toMatchObject({ turn: 'ended', isBlocked: false, activeAt: T0 + 4, calls: [] })
  expect(turnEnded(r, true, T0 + 5).turn).toBe('failed')
})

test('a wrap-up that waits for the person counts until the next turn, or until the talk is cleared', () => {
  const r = turnEnded(planWrapped(turnStarted(start(), T0), true), false, T0 + 1)
  expect([r, turnStarted(r, T0 + 2), movedTo(r, 's2', T0 + 2), planWrapped(r, false)].map(one => one.isStuck)).toEqual([true, false, false, false])
})

test('a step that waits for the person is not counted as done', () => {
  const r = planChanged(start(), { items: [{ content: 'a', status: 'completed' }, { content: 'b', status: 'in_progress' }] })
  expect([true, false].map(isStuck => planWrapped(r, isStuck).steps.at(-1)?.status)).toEqual(['in_progress', 'completed'])
})

test('a notice that says anything but an ending leaves the machine on', () => {
  const r = taskStarted(start(), 'watch', 'watch', T0)
  expect(taskEnded(r, 'watch', 'event', T0 + 1)).toBe(r)
})

test('a step keeps enough words to be understood', () => {
  const content = 'Tổng hợp lỗi, chênh lệch giữa bản build và tài liệu thiết kế'
  expect(planChanged(start(), { items: [{ content, status: 'pending' }] }).steps[0]?.text).toBe(content)
})

test('only a file that Claude sends is an output, not the ones it works on', () => {
  expect(sentFiles('SendUserFile', { files: ['out/A.png', './b.md', 'D:\\b.pdf'] }, 'C:\\work')).toEqual(['C:/work/out/A.png', 'C:/work/b.md', 'D:/b.pdf'])
  for (const [tool, input] of [['Edit', { file_path: 'C:/a.ts' }], ['Write', { file_path: 'C:/a.md' }], ['Read', { file_path: 'C:/a.md' }], ['SendUserFile', { files: 'x' }]] as const) expect(sentFiles(tool, input, 'C:/w')).toEqual([])
})

test('an answer hands over the files it links to, not the ones it only names', () => {
  const answer = 'Xong [config](conf/lucky.json), [bảng](<D:\\cân bằng (1).xlsx>), [bản sao](D:/x (2).csv) và [lại](conf/lucky.json). Đã sửa `CLAUDE.md`.'
  expect(linkedFiles(answer, 'C:\\work')).toEqual(['C:/work/conf/lucky.json', 'D:/cân bằng (1).xlsx', 'D:/x (2).csv'])
  expect(linkedFiles('[a](my%20file.md) [b](100%.md)', 'C:/w')).toEqual(['C:/w/my file.md', 'C:/w/100%.md'])
})

test('a link to a line of code, a page or a session hands nothing over', () => {
  expect(linkedFiles('[a](src/a.ts:42) [b](src/b.ts:4-9) [c](src/c.ts#L7) [d](https://x.dev/a.md) [e](#local_1) [f](mailto:a@b.c)', 'C:/w')).toEqual([])
})

test('the files given last come first, each once, and a long session forgets the oldest', () => {
  let r = filesGiven(start(), [{ path: 'C:/a/one', at: T0 }, { path: 'C:/a/two', at: T0 }])
  r = filesGiven(r, [{ path: 'C:/a/three', at: T0 + 1 }])
  expect(r.given.map(file => file.path)).toEqual(['C:/a/three', 'C:/a/one', 'C:/a/two'])
  for (let i = 0; i < 60; i += 1) r = filesGiven(r, [{ path: `C:/a/${i}`, at: T0 }])
  expect([r.given.length, r.given[0]?.path]).toEqual([20, 'C:/a/59'])
})

test('each turn that ends well counts once, with the time it took, and yesterday is forgotten', () => {
  const HOUR = 3_600_000
  let r = turnEnded(turnStarted(start(), T0), false, T0 + 5000)
  expect(turnEnded(r, false, T0 + 6000).work).toEqual([[T0 + 5000, 5000]])
  r = turnEnded(turnStarted(r, T0 + HOUR), true, T0 + 2 * HOUR)
  expect(r.work).toEqual([[T0 + 5000, 5000]])
  expect(turnEnded(turnStarted(r, T0 + 170 * HOUR), false, T0 + 171 * HOUR).work).toEqual([[T0 + 171 * HOUR, HOUR]])
})

test('a file given again is an update only when it changed since', () => {
  const first = filesGiven(start(), [{ path: 'C:/a/one', at: T0 }, { path: 'C:/a/two', at: T0 }])
  expect(filesGiven(first, [{ path: 'C:/a/two', at: T0 }]).given).toEqual(first.given)
  expect(filesGiven(first, [{ path: 'C:/a/two', at: T0 + 5 }]).given).toEqual([{ path: 'C:/a/two', at: T0 + 5, isAgain: true }, { path: 'C:/a/one', at: T0, isAgain: false }])
})

const five = (percentUsed: number) => [{ kind: 'five_hour', percentUsed, resetsAt: '2026-12-23T10:00:00Z' }]

test('a reading of the limits is kept with its time, and a reset time nobody can read is not known', () => {
  const list = [...five(41.5), { kind: 'seven_day', percentUsed: 7 }, { kind: 'spend_limit', percentUsed: 3, resetsAt: 'soon' }]
  expect(limitsRead(start(), list, T0 + 1).limits).toEqual({
    at: T0 + 1,
    windows: [{ kind: 'five_hour', used: 41.5, resetsAt: Date.UTC(2026, 11, 23, 10) }, { kind: 'seven_day', used: 7, resetsAt: null }, { kind: 'spend_limit', used: 3, resetsAt: null }],
  })
})

// The newest reading of all sessions wins, so an idle session that repeats old figures must not look like news.
test('the same figures are news only while the session works', () => {
  const r = limitsRead(turnEnded(start(), false, T0), five(40), T0)
  expect(limitsRead(r, five(40), T0 + 9)).toBe(r)
  expect(limitsRead(r, five(41), T0 + 9).limits?.at).toBe(T0 + 9)
  expect(limitsRead(turnStarted(r, T0 + 1), five(40), T0 + 9).limits?.at).toBe(T0 + 9)
})

test('a session that has heard nothing yet keeps what is known', () => {
  const r = limitsRead(turnStarted(start(), T0), five(40), T0)
  expect(limitsRead(r, [], T0 + 9)).toBe(r)
  expect(limitsRead(movedTo(r, 's2', T0 + 9), [], T0 + 9).limits).toEqual(r.limits)
})

const listOf = (...agents: [id: string, status: string, parentId?: string][]) => agents.map(([id, status, parentId]) => ({ id, status, parentId, tokenCount: 0 }))
const trips = (r: SessionRecord) => r.handoffs.map(({ from, to, kind }) => [from, to, kind])

test('an agent that ends brings its report to the one that gave the work', () => {
  const both = agentStarted(agentStarted(start(), 'a', 'Explore', T0), 'b', 'Explore', T0)
  const r = agentsListed(both, listOf(['a', 'completed'], ['b', 'failed', 'a']), T0)
  expect(trips(r)).toEqual([['a', 'lead', 'report'], ['b', 'a', 'report']])
  expect(trips(agentsListed(r, listOf(['a', 'completed'], ['b', 'failed', 'a']), T0 + 1000))).toEqual(trips(r))
})

test('an agent that was stopped has nothing to bring', () => {
  const r = agentsListed(agentStarted(start(), 'a', 'Explore', T0), listOf(['a', 'killed']), T0)
  expect([r.agents[0]!.phase, trips(r)]).toEqual(['ended', []])
})

test('one trip is enough for a message and the restart it causes', () => {
  const r = handedOver(handedOver(start(), 'lead', 'a', 'note', T0), 'lead', 'a', 'task', T0 + 1000)
  expect(trips(r)).toEqual([['lead', 'a', 'note']])
  expect(trips(handedOver(r, 'lead', 'b', 'task', T0 + 1000)).length).toBe(2)
  expect(trips(handedOver(r, 'lead', 'a', 'note', T0 + 10_000)).length).toBe(2)
  expect(trips(handedOver(r, 'a', 'a', 'note', T0)).length).toBe(1)
})

test('an old trip is forgotten, so a window that was hidden does not play it later', () => {
  const r = handedOver(start(), 'lead', 'a', 'task', T0)
  expect(pruned(r, T0 + 29_000)).toBe(r)
  expect(pruned(r, T0 + 30_000).handoffs).toEqual([])
})

test('the advisor comes and goes with the setting, and one known by its calls alone stays', () => {
  const set = advisorSet(start(), 'fable')
  expect([set.advisor?.model, advisorSet(set, 'fable') === set, advisorSet(set, '').advisor]).toEqual(['fable', true, null])
  const flagged = advisorAsked(start(), undefined, 'c1', T0)
  expect(advisorSet(flagged, '').advisor).toEqual({ model: '', callId: 'c1' })
})

test('to ask the advisor is a trip to its seat, and only its own answer ends the talk', () => {
  const r = advisorAsked(advisorSet(start(), 'fable'), undefined, 'c1', T0)
  expect(trips(r)).toEqual([['lead', 'advisor', 'question']])
  expect(advisorAnswered(r, 'other').advisor?.callId).toBe('c1')
  expect(advisorAnswered(r, 'c1').advisor).toEqual({ model: 'fable', callId: null })
  expect(turnEnded(r, false, T0).advisor).toEqual({ model: 'fable', callId: null })
})
