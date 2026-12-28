import { expect, mock, test } from 'claude-code/testing'

import { bust } from '../hooks/people/crowd'
import { personOf } from '../hooks/people/roll'
import { LOOK } from '../hooks/rooms'
import type { SessionRecord } from '../types'

const PANE = {
  plugin: 'agent-office', component: 'Pane', requestId: 'agent-office', surface: 'desktop',
  props: { title: 'x', isFocused: false, bodyColumns: 80, placement: 'dock', scroll: { offset: 0, bodyRows: 40 }, view: {} },
} as const

type World = {
  id: string
  surfaces: string[]
  kept: Map<string, unknown>
  isLocked: boolean
  opened: number
  seat: string | undefined
  agents: { id: string; type?: string; status: string }[]
  status: string
  ran: (tool: string) => unknown
  files: Map<string, string>
  changed: Record<string, number>
  turns: number
  started: string[][]
  exitCode: number
  exitOf?: (program: string) => number
  toasts: string[]
  settings: Record<string, unknown>
  limits: { kind: string; percentUsed: number; resetsAt?: string }[]
  // Something that happens once, while the engine answers this call.
  during: Record<string, () => Promise<unknown>>
  stuckDeletes: number
  calls: Record<string, number>
  // What the person chose in the window.
  chosen: string
}

async function open($: any, on: any, change: Partial<World> = {}) {
  const world: World = { id: 's1', surfaces: ['desktop'], kept: new Map(), isLocked: false, opened: 0, seat: undefined, agents: [], status: 'idle', ran: () => ({ result: {} }), files: new Map(), started: [], exitCode: 0, toasts: [], settings: {}, limits: [], changed: {}, turns: 0, during: {}, stuckDeletes: 0, calls: {}, chosen: '', ...change }
  const clock = mock.clock(on, { now: 1_000_000 })
  const heard = async (name: string) => {
    world.calls[name] = (world.calls[name] ?? 0) + 1
    const run = world.during[name]
    delete world.during[name]
    await run?.()
  }
  on('store.get', async (_: unknown, e: any) => (await heard('store.get'), { value: world.kept.get(e.key) }))
  on('store.keys', () => ({ value: [...world.kept.keys()] }))
  on('store.delete', (_: unknown, e: any) => {
    if ((world.stuckDeletes -= 1) >= 0) throw new Error('ELOCKED')
    world.kept.delete(e.key)
    return { value: undefined }
  })
  on('store.set', (_: unknown, e: any) => {
    if (world.isLocked) throw new Error('ELOCKED')
    world.kept.set(e.key, JSON.parse(JSON.stringify(e.value)))
    return { value: undefined }
  })
  on('settings.read', () => ({ value: world.settings }))
  on('session.turns', () => ({ value: world.turns }))
  on('session.id', () => ({ value: world.id }))
  on('session.surfaces', () => ({ value: world.surfaces }))
  on('session.info', async () => (await heard('session.info'), { value: { transcriptPath: 'C:\\u\\.claude\\projects\\p\\s1.jsonl', state: { status: world.status } } }))
  on('session.usage', () => ({ value: { startedAt: 0, context: { window: 100, percent: 40 }, rateLimits: world.limits } }))
  on('session.cwd', () => ({ value: 'C:\\work\\web-shop' }))
  on('fs.list', (_: unknown, e: any) => ({ value: e.path.replaceAll('\\', '/').endsWith('/.claude/sessions') ? [{ name: '1.key', kind: 'file', size: 1 }, { name: '9.json', kind: 'file', size: 9 }] : [] }))
  on('fs.read', (_: unknown, e: any) => ({ value: e.path.endsWith('9.json') ? JSON.stringify({ sessionId: 's1', name: 'Cửa hàng' }) : e.path.endsWith('settings.json') ? world.chosen : 'not json' }))
  on('fs.stat', (_: unknown, e: any) => {
    const mtimeMs = world.changed[e.path.replaceAll('\\', '/')]
    if (mtimeMs === undefined) throw new Error('ENOENT')
    return { value: { kind: 'file', size: 1, mtimeMs } }
  })
  on('fs.write', (_: unknown, e: any) => (world.files.set(e.path.replaceAll('\\', '/'), e.data ?? e.text ?? e.content), { value: undefined }))
  on('process.run', (_: unknown, e: any) => (world.started.push([...e.argv]), { value: { exitCode: world.exitOf?.(e.argv[0]) ?? world.exitCode, stdout: '', stderr: '' } }))
  on('ui.toast', (_: unknown, e: any) => (world.toasts.push(JSON.stringify(e)), { value: undefined }))
  on('agent.list', async () => {
    const list = world.agents
    await heard('agent.list')
    return { value: list.map(one => ({ tokenCount: 10, contextWindowSize: 100, ...one })) }
  })
  on('command.register', () => ({ value: { command: 'office' } }))
  on('ui.open', (_: unknown, e: any) => ((world.opened += 1), (world.seat = e.placement), { value: { isPlaced: true } }))
  on('ui.close', () => ({ value: undefined }))
  on('session.start', (_: unknown, e: any) => ({ cwd: e.cwd }))
  on('session.end', (_: unknown, e: any) => ({ sessionId: e.sessionId }))
  on('agent.spawn', (_: unknown, e: any) => ({ model: 'm', agentId: e.description === 'second' ? 'a2' : 'a1' }))
  on('tool.call', (_: unknown, e: any) => world.ran(e.tool))
  on('session.state', (_: unknown, e: any) => ({ status: e.status }))
  on('turn.start', (_: unknown, e: any) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: '' }))
  await $.session.start({ cwd: '/', surface: null, isInteractive: false })
  await clock.advance(1000)
  const mine = () => world.kept.get(`room:${world.id}`) as SessionRecord
  return { world, clock, mine }
}

test('a session in the desktop app opens the pane and shares its room', async ($: any, on: any) => {
  const { world, mine } = await open($, on)
  expect([world.opened, world.seat]).toEqual([1, undefined])
  expect(mine()).toMatchObject({ id: 's1', name: 'Cửa hàng', turn: 'fresh' })
})

test('a session outside the desktop app leaves no trace', async ($: any, on: any) => {
  const { world, clock } = await open($, on, { surfaces: ['terminal'] })
  await clock.advance(5000)
  expect([world.opened, world.kept.size]).toEqual([0, 0])
})

test('/office opens the pane again, now and in the sessions after', async ($: any, on: any) => {
  const { world } = await open($, on, { kept: new Map([['isPaneWanted', false]]) })
  await $.command.run({ command: 'office', args: '' })
  expect([world.opened, world.seat, world.kept.get('isPaneWanted')]).toEqual([1, undefined, true])
})

test('a pane the person closed stays closed in a new session', async ($: any, on: any) => {
  const { world, mine } = await open($, on, { kept: new Map([['isPaneWanted', false]]) })
  expect(world.opened).toBe(0)
  expect(mine().id).toBe('s1')
})

const row = (block: object, agentId?: string) => ({
  message: { type: 'type' in block && block.type === 'tool_use' ? 'assistant' : 'user', content: [block] },
  door: 'type' in block && block.type === 'tool_use' ? 'response' : 'tool-result', origin: { kind: 'model', model: 'm' }, uuid: 'u', agentId,
})
const uses = (id: string, name: string, input: object) => ({ type: 'tool_use', id, name, input })
const answers = (id: string) => ({ type: 'tool_result', tool_use_id: id, content: 'secret file text' })

test('work is shared: the lead, a helper, a machine and the plan', async ($: any, on: any) => {
  const { world, clock, mine } = await open($, on)
  world.ran = tool => ({ result: tool === 'Bash' ? { backgroundTaskId: 'b1' } : {} })
  world.agents = [{ id: 'a1', status: 'running' }]
  await $.turn.start({ text: 'secret prompt', turnId: 't' })
  await $.agent.spawn({ prompt: 'secret order', description: 'd', subagentType: 'Explore' })
  await $.session.append(row(uses('c1', 'Read', { file_path: 'C:\\x\\hidden\\a.ts' }), 'a1'))
  await $.tool.call({ tool: 'Bash', command: 'TOKEN=hunter2 npm run dev', description: 'Start the dev server', run_in_background: true })
  await $.session.append(row(uses('c2', 'mcp__ccd_turn__update_plan', { items: [{ content: 'one', status: 'in_progress' }] })))
  await clock.advance(1000)
  expect(mine()).toMatchObject({
    turn: 'working',
    agents: [{ id: 'a1', type: 'Explore', seat: 0, phase: 'running', left: 90, calls: [{ label: 'a.ts' }] }],
    tasks: [{ id: 'b1', label: 'Start the dev server', status: 'run' }],
    steps: [{ text: 'one', status: 'in_progress' }],
  })
  expect(/secret|hunter2/.test(JSON.stringify([...world.kept]))).toBe(false)
})

test('only a wrap-up of Claude itself that says it is blocked calls the person, and the next turn ends that', async ($: any, on: any) => {
  const { clock, mine } = await open($, on)
  const wraps = async (input: object, agentId?: string) => {
    await $.turn.start({ text: '', turnId: 't' })
    await $.session.append(row(uses('w', 'mcp__ccd_turn__wrap_up', input), agentId))
    await $.turn.complete({ reason: 'answer', answer: '', turnId: 't' })
    await clock.advance(1000)

    return mine().isStuck
  }
  expect([await wraps({ blocked: true, ask: 'secret' }), await wraps({ ask: 'secret' }), await wraps({ blocked: true }, 'a1')]).toEqual([true, false, false])
  expect(JSON.stringify(mine()).includes('secret')).toBe(false)
})

test('a background task ends by its notice, and only by a real one', async ($: any, on: any) => {
  const { clock, mine } = await open($, on, { ran: () => ({ result: { backgroundTaskId: 'b1' } }) })
  const notice = (status: string) => ({ message: { type: 'user', role: 'user', content: [{ type: 'text', text: `<task-notification><task-id>b1</task-id><status>${status}</status></task-notification>` }] }, uuid: 'u' })
  await $.tool.call({ tool: 'Bash', command: 'x', run_in_background: true })
  await $.session.append({ ...notice('failed'), door: 'tool-result', origin: { kind: 'tool', tool: 'Bash' } })
  await clock.advance(1000)
  expect(mine().tasks[0]?.status).toBe('run')
  await $.session.append({ ...notice('failed'), door: 'queue', origin: { kind: 'engine' } })
  await clock.advance(1000)
  expect(mine().tasks[0]?.status).toBe('fail')
})

test('a locked store never touches the work, and the room is shared once it opens', async ($: any, on: any) => {
  const { world, clock, mine } = await open($, on, { ran: () => ({ result: { ok: 1 } }) })
  world.isLocked = true
  await $.turn.start({ text: '', turnId: 't' })
  expect(await $.tool.call({ tool: 'Read', file_path: 'a.ts' })).toMatchObject({ result: { ok: 1 } })
  await clock.advance(3000)
  expect(mine().turn).toBe('fresh')
  world.isLocked = false
  await clock.advance(1000)
  expect(mine().turn).toBe('working')
})

test('a call shows from the row that asks for it to the row that answers it', async ($: any, on: any) => {
  const { clock, mine } = await open($, on)
  await $.session.append(row(uses('c1', 'WebFetch', { url: 'https://x.y/secret' })))
  await clock.advance(1000)
  expect(mine().calls).toMatchObject([{ label: 'tìm web', endedAt: null }])
  await $.session.append(row(answers('c1')))
  await clock.advance(1000)
  expect(mine().calls[0]?.endedAt === null).toBe(false)
  expect(JSON.stringify(mine()).includes('secret')).toBe(false)
})

test('an idle session ends a turn whose end was never heard', async ($: any, on: any) => {
  const { clock, mine } = await open($, on)
  await $.turn.start({ text: '', turnId: 't' })
  await $.session.state({ status: 'idle' })
  await clock.advance(1000)
  expect(mine().turn).toBe('ended')
})

test('a reload finds its helpers and does not take their work for the lead', async ($: any, on: any) => {
  const kept = { v: 1, id: 's1', name: 'x', startedAt: 5, beatAt: 5, activeAt: 5, turn: 'ended', isBlocked: false, calls: [{ icon: 'run', label: 'old', callId: 'z', endedAt: null }], left: null, steps: [], agents: [], tasks: [] }
  const { mine } = await open($, on, { status: 'busy', agents: [{ id: 'a1', type: 'Plan', status: 'running' }], kept: new Map<string, unknown>([['room:s1', kept]]) })
  expect(mine()).toMatchObject({ turn: 'ended', startedAt: 5, calls: [], agents: [{ id: 'a1', type: 'Plan', phase: 'running' }] })
})

test('a mod loaded in the middle of a turn shows the lead at work', async ($: any, on: any) => {
  const { mine } = await open($, on, { status: 'busy' })
  expect(mine().turn).toBe('working')
})

test('an agent of a workflow, which no list names, gets no desk', async ($: any, on: any) => {
  const { clock, mine } = await open($, on)
  await $.agent.spawn({ prompt: '', description: 'd', subagentType: 'Explore', workflow: { runId: 'wf_1', agentIndex: 1 } })
  await clock.advance(1000)
  expect(mine().agents).toEqual([])
})

for (const reason of ['clear', 'resume'])
test(`after a ${reason} the room lives on in its place, with what still runs`, async ($: any, on: any) => {
  const { world, clock, mine } = await open($, on, { ran: () => ({ result: { backgroundTaskId: 'b1' } }) })
  const { startedAt } = mine()
  await $.turn.start({ text: '', turnId: 't' })
  await $.tool.call({ tool: 'Bash', command: 'npm run dev' })
  await $.turn.complete({ reason: 'answer', answer: '', turnId: 't' })
  await clock.advance(5000)
  await $.session.end({ reason, sessionId: 's1' })
  world.id = 's2'
  await clock.advance(2000)
  expect([...world.kept.keys()].filter(key => key.startsWith('room:'))).toEqual(['room:s2'])
  expect(mine()).toMatchObject({ id: 's2', startedAt, turn: 'ended', tasks: [{ id: 'b1', status: 'run' }] })
})

for (const reason of ['other', 'unload'] as const)
  test(`a session that ends (${reason}) leaves its room as it was last, for the app stops sessions that only rest`, async ($: any, on: any) => {
    const { clock, mine } = await open($, on)
    await $.turn.start({ text: '', turnId: 't' })
    await clock.advance(1000)
    await $.turn.complete({ reason: 'answer', answer: '', turnId: 't' })
    await $.session.end({ reason, sessionId: 's1' })
    expect(mine()?.turn).toBe('ended')
  })

test('a quiet room is shared again only every 20 seconds', async ($: any, on: any) => {
  const { clock, mine } = await open($, on)
  await clock.advance(6000)
  const first = mine().beatAt
  await clock.advance(10_000)
  expect(mine().beatAt).toBe(first)
  await clock.advance(12_000)
  expect(mine().beatAt > first).toBe(true)
})

test('the pane draws every room, skips a broken one, and redraws only on change', async ($: any, on: any) => {
  let writes = 0
  on('state.set', (_: unknown, e: any, next: any) => ((writes += 1), next(e)))
  const other = { v: 1, id: 's9', name: 'game-server', startedAt: 1, beatAt: 1_000_000, activeAt: 1_000_000, turn: 'working', isBlocked: true, calls: [], left: null, steps: [], agents: [], tasks: [] }
  const { clock } = await open($, on, { kept: new Map<string, unknown>([['room:s9', other], ['room:bad', { v: 1 }]]) })
  const ui = await $.ui.mount(PANE)
  await clock.advance(3000)
  const texts = (await ui.findAll({ type: 'Text' })).map((one: any) => one.text)
  for (const words of ['game-server', 'Cửa hàng', 'cần bạn', '1 session cần bạn']) expect(texts).toContain(words)
  const before = writes
  await clock.advance(10_000)
  expect(writes).toBe(before)
  await ui.unmount()
})

const FILE = 'C:/u/.claude/agent-office/office.js'
const neighbour = (change: object) => ({ v: 1, id: 's9', name: 'game-server', startedAt: 1, beatAt: 1_000_000, activeAt: 1_000_000, turn: 'working', isBlocked: false, calls: [], left: null, steps: [], agents: [], tasks: [], ...change })
const reportIn = (world: World) => JSON.parse(/^showOffice\((.*)\)\n$/.exec(world.files.get(FILE)!)![1]!)

test('nothing is written for a window nobody asked for', async ($: any, on: any) => {
  const { world, clock } = await open($, on)
  await $.turn.start({ text: '', turnId: 't' })
  await clock.advance(8000)
  expect(world.files.size).toBe(0)
})

test('the button opens a window of its own that reads every room at work', async ($: any, on: any) => {
  const { world, clock } = await open($, on, { kept: new Map<string, unknown>([['room:s9', neighbour({ startedAt: 2_000_000 })]]) })
  const ui = await $.ui.mount(PANE)
  await $.turn.start({ text: '', turnId: 't' })
  await clock.advance(3000)
  await ui.press({ key: 'window' })
  await clock.advance(3000)
  expect(world.kept.get('isWindowWanted')).toBe(true)
  const [program, ...rest] = world.started[0]!
  expect([program, world.started.length]).toEqual(['powershell', 1])
  expect(rest.at(-5)!.endsWith('/window/frame.ps1')).toBe(true)
  expect(rest.at(-3)!.startsWith('file:///')).toBe(true)
  expect(rest.at(-3)).toContain('/window/index.html#file:///C:/u/.claude/agent-office/office.js')
  expect(rest.at(-1)).toBe('C:/u/.claude/agent-office/office.js')
  expect(reportIn(world).office.rooms.map((room: any) => room.id)).toEqual(['s1', 's9'])
  await ui.unmount()
})

test('/office alone opens the window: no press on the button is needed', async ($: any, on: any) => {
  const { world, clock } = await open($, on)
  const answer = await $.command.run({ command: 'office', args: '' })
  await clock.advance(3000)
  expect(world.started.map(([program, ...rest]) => [program, rest.some(one => one.endsWith('/window/frame.ps1')), rest.at(-1)])).toEqual([['powershell', true, FILE]])
  expect([world.kept.get('isWindowWanted'), world.files.has(FILE)]).toEqual([true, true])
  expect(answer.text).toBe('Đã mở văn phòng ở cửa sổ riêng.')
})

test('/office does not say that the window is open when nothing could open it', async ($: any, on: any) => {
  const { world } = await open($, on, { exitCode: 1 })
  const answer = await $.command.run({ command: 'office', args: '' })
  expect(answer.text).toBe('Không mở được Edge')
  expect(world.toasts.join()).toContain('index.html')
})

test('one session writes for all: the first opened, or the next once it is gone', async ($: any, on: any) => {
  const { world, clock } = await open($, on, { kept: new Map<string, unknown>([['isWindowWanted', true], ['room:s9', neighbour({ look: LOOK })]]) })
  await $.turn.start({ text: '', turnId: 't' })
  await clock.advance(6000)
  expect(world.files.size).toBe(0)
  await clock.advance(40_000)
  expect(reportIn(world).office.rooms.map((room: any) => room.id)).toEqual(['s9', 's1'])
})

// The person clicks an old session in the sidebar by mistake, or only to read it.
test('an old session that is only opened gets no room until it works; a new one gets it at once', async ($: any, on: any) => {
  const { world, clock } = await open($, on, { turns: 12, kept: new Map<string, unknown>([['isWindowWanted', true]]) })
  const rooms = () => reportIn(world).office.rooms.map((room: any) => room.id)
  await clock.advance(6000)
  expect(rooms()).toEqual([])
  await $.turn.start({ text: '', turnId: 't' })
  await clock.advance(3000)
  expect(rooms()).toEqual(['s1'])
  await $.turn.complete({ reason: 'answer', answer: '', turnId: 't' })
  await clock.advance(3000)
  expect(rooms()).toEqual(['s1'])
})

test('an open session without a room keeps its record, for others may not throw it away', async ($: any, on: any) => {
  const { world, clock } = await open($, on, { kept: new Map<string, unknown>([['isWindowWanted', true], ['room:s9', neighbour({ turn: 'fresh', isReopened: true })]]) })
  await clock.advance(6000)
  expect(world.kept.has('room:s9')).toBe(true)
  expect(reportIn(world).office.rooms.map((room: any) => room.id)).toEqual(['s1'])
})

test('a session that takes a new build while nobody looks at it stays in the office', async ($: any, on: any) => {
  const { clock, mine } = await open($, on, { surfaces: [], kept: new Map<string, unknown>([['room:s1', neighbour({ id: 's1', look: LOOK - 1 })]]) })
  await clock.advance(25_000)
  expect([mine().look, mine().beatAt > 1_015_000]).toEqual([LOOK, true])
})

test('the newest build writes, even when a session of an older one was opened first', async ($: any, on: any) => {
  const { world, clock } = await open($, on, { kept: new Map<string, unknown>([['isWindowWanted', true], ['room:s8', neighbour({ id: 's8' })], ['room:s9', neighbour({ look: LOOK - 1 })]]) })
  await clock.advance(6000)
  expect(reportIn(world).look).toBe(LOOK)
  expect(reportIn(world).office.rooms.length).toBe(3)
})

test('a session of an older build leaves the writing to a newer one', async ($: any, on: any) => {
  const { world, clock } = await open($, on, { kept: new Map<string, unknown>([['isWindowWanted', true], ['room:s9', neighbour({ look: LOOK + 1, startedAt: 2_000_000 })]]) })
  await clock.advance(6000)
  expect(world.files.size).toBe(0)
})

test('the window hears from a quiet office often enough to know it is alive', async ($: any, on: any) => {
  const { world, clock } = await open($, on, { kept: new Map<string, unknown>([['isWindowWanted', true]]) })
  await $.turn.start({ text: '', turnId: 't' })
  await clock.advance(8000)
  const first = reportIn(world).at
  await clock.advance(25_000)
  expect(reportIn(world).at - first >= 15_000).toBe(true)
})

test('the window gets the limits of the session that heard them last, while it works and after', async ($: any, on: any) => {
  const old = neighbour({ startedAt: 2_000_000, limits: { at: 5, windows: [{ kind: 'five_hour', used: 3, resetsAt: null }] } })
  const { world, clock, mine } = await open($, on, { kept: new Map<string, unknown>([['isWindowWanted', true], ['room:s9', old]]) })
  await clock.advance(6000)
  expect(reportIn(world).office.limits).toEqual([{ kind: 'five_hour', used: 3, resetsAt: null }])
  await $.turn.start({ text: '', turnId: 't' })
  world.limits = [{ kind: 'five_hour', percentUsed: 41.6, resetsAt: new Date(20_000_000).toISOString() }]
  await clock.advance(8000)
  expect(reportIn(world).office.limits).toEqual([{ kind: 'five_hour', used: 42, resetsAt: 20_000_000 }])
  await $.turn.complete({ reason: 'answer', answer: '', turnId: 't' })
  await clock.advance(1000)
  const { at } = mine().limits!
  await clock.advance(30_000)
  expect(mine().limits?.at).toBe(at)
})

test('without the helper the window still opens, only plain', async ($: any, on: any) => {
  const { world, clock } = await open($, on)
  world.exitOf = program => (program === 'powershell' ? 1 : 0)
  const ui = await $.ui.mount(PANE)
  await clock.advance(3000)
  await ui.press({ key: 'window' })
  expect(world.started.map(([program]) => program)).toEqual(['powershell', 'cmd'])
  expect(world.started[1]!.at(-1)!.startsWith('--app=file:///')).toBe(true)
  expect(world.toasts.length).toBe(0)
  await ui.unmount()
})

test('a window that cannot open says so', async ($: any, on: any) => {
  const { world, clock } = await open($, on, { exitCode: 1 })
  const ui = await $.ui.mount(PANE)
  await clock.advance(3000)
  await ui.press({ key: 'window' })
  expect(world.toasts.join()).toContain('index.html')
  await ui.unmount()
})

test('the pane holds no picture that a change of work would load again', async ($: any, on: any) => {
  const { clock } = await open($, on)
  const ui = await $.ui.mount(PANE)
  const pictures = async () => (await ui.findAll({ type: 'Svg' })).map((one: any) => one.props.source)
  await clock.advance(3000)
  const before = await pictures()
  await $.turn.start({ text: '', turnId: 't' })
  await $.session.append(row(uses('c1', 'Edit', { file_path: 'a.ts' })))
  await $.session.state({ status: 'waiting', waitingFor: 'input needed' })
  await clock.advance(5000)
  expect(before.length).toBe(1)
  expect(await pictures()).toEqual(before)
  expect(await ui.find({ type: 'Text', text: /cần bạn/ })).toBeDefined()
  await ui.unmount()
})

test('the pane shows the Claude of this session, the same one as the window', async ($: any, on: any) => {
  const { clock } = await open($, on)
  const ui = await $.ui.mount(PANE)
  await clock.advance(3000)
  const [picture] = (await ui.findAll({ type: 'Svg' })).map((one: any) => one.props.source)
  const { dots, w } = bust(personOf('s1', { id: 'lead', look: 0, tint: 0 }), 'calm')
  const colors = new Set(dots.slice(0, w * 35).filter(color => color !== null))
  expect(new Set([...picture.matchAll(/fill="([^"]+)"/g)].map(match => match[1]))).toEqual(colors)
  await ui.unmount()
})

test('what a pane kept from an older build is dropped, never drawn', async ($: any, on: any) => {
  on('state.get', () => ({ value: { value: { shape: 'office-3', value: { rooms: [{ id: 'x' }], moreRooms: 0 } }, version: 1 } }))
  const ui = await $.ui.mount(PANE)
  expect(await ui.find({ type: 'Text', text: /Đang mở cửa/ })).toBeDefined()
  await ui.unmount()
})

test('a file that is sent is listed once it went out; one that Claude only works on never is', async ($: any, on: any) => {
  const { world, clock, mine } = await open($, on)
  world.changed = { 'C:/work/a.ts': 1_000_500, 'C:/work/a.png': 5, 'C:/work/no.png': 5 }
  await $.session.append(row(uses('c0', 'Edit', { file_path: 'C:\\work\\a.ts', old_string: 'secret', new_string: 'secret' })))
  await $.session.append(row(answers('c0')))
  await $.session.append(row(uses('c1', 'SendUserFile', { files: ['C:\\work\\a.png'] })))
  await clock.advance(1000)
  expect(mine().given).toEqual([])
  await $.session.append(row(answers('c1')))
  await $.session.append(row(uses('c2', 'SendUserFile', { files: ['C:\\work\\no.png'] })))
  await $.session.append(row({ ...answers('c2'), is_error: true }))
  await clock.advance(1000)
  expect(mine().given).toEqual([{ path: 'C:/work/a.png', at: 5, isAgain: false }])
  expect(JSON.stringify(mine()).includes('secret')).toBe(false)
})

test('the files that an answer links to are given when this session made or changed them', async ($: any, on: any) => {
  const { world, clock, mine } = await open($, on)
  world.changed = { 'C:/work/web-shop/new.json': 1_000_500, 'C:/work/web-shop/old.md': 999_000 }
  const answer = '[new](new.json) [old](old.md) [gone](gone.md)'
  await $.turn.complete({ reason: 'answer', answer, turnId: 'h', agentId: 'a1' })
  await clock.advance(1000)
  expect(mine().given).toEqual([])
  await $.turn.complete({ reason: 'answer', answer, turnId: 't' })
  await clock.advance(1000)
  expect(mine().given).toEqual([{ path: 'C:/work/web-shop/new.json', at: 1_000_500, isAgain: false }])
})

test('a listed file is an update when a turn of Claude changed it, not when the person saved it in between', async ($: any, on: any) => {
  const { world, clock, mine } = await open($, on)
  const path = 'C:/work/web-shop/plan.xlsx'
  const turn = async (answer: string, savedAt?: number) => {
    await $.turn.start({ text: '', turnId: 't' })
    if (savedAt !== undefined) world.changed[path] = savedAt
    await clock.advance(2000)
    await $.turn.complete({ reason: 'answer', answer, turnId: 't' })
    await clock.advance(1000)
  }
  await turn('[plan](plan.xlsx)', 1_002_000)
  world.changed[path] = 1_004_500
  await clock.advance(3000)
  await turn('[plan](plan.xlsx)')
  expect(mine().given).toEqual([{ path, at: 1_002_000, isAgain: false }])
  await turn('Xong.', 1_011_000)
  expect(mine().given).toEqual([{ path, at: 1_011_000, isAgain: true }])
})

test('work that changes hands is shared as trips, without a word of what was said', async ($: any, on: any) => {
  const sent = { isDelivered: true as boolean }
  on('session.send', () => (sent.isDelivered ? { isDelivered: true } : { isDelivered: false, reason: 'nobody' }))
  const { world, clock, mine } = await open($, on)
  const trips = () => mine().handoffs.map(({ from, to, kind }) => [from, to, kind])
  world.agents = [{ id: 'a1', name: 'scout', status: 'running' } as any]
  await $.agent.spawn({ prompt: 'secret order', description: 'secret title', subagentType: 'Explore' })
  await clock.advance(1000)
  expect(trips()).toEqual([['lead', 'a1', 'task']])
  await clock.advance(6000)
  await $.session.send({ to: 'scout', text: 'secret word' })
  await clock.advance(1000)
  expect(trips()).toEqual([['lead', 'a1', 'task'], ['lead', 'a1', 'note']])
  await clock.advance(6000)
  await $.session.send({ to: 'another session', text: 'secret word' })
  sent.isDelivered = false
  await $.session.send({ to: 'scout', text: 'secret word' })
  await clock.advance(1000)
  expect(trips().length).toBe(2)
  expect(/secret/.test(JSON.stringify([...world.kept]))).toBe(false)
})

test('the advisor of the settings is shown, and its calls are read from the rows', async ($: any, on: any) => {
  const settings: Record<string, unknown> = { advisorModel: 'fable' }
  const { clock, mine } = await open($, on, { settings } as any)
  await clock.advance(5000)
  expect(mine().advisor).toEqual({ model: 'fable', callId: null })
  await $.session.append({ ...row({ type: 'server_tool_use', id: 'v1', name: 'advisor', input: {} }), door: 'response' })
  await clock.advance(1000)
  expect([mine().advisor?.callId, mine().handoffs.map(one => one.to)]).toEqual(['v1', ['advisor']])
  await $.session.append({ ...row({ type: 'advisor_tool_result', tool_use_id: 'v1', content: { type: 'advisor_result', text: 'secret advice' } }), door: 'response' })
  delete settings.advisorModel
  await clock.advance(1000)
  expect([mine().advisor?.callId, /secret/.test(JSON.stringify(mine()))]).toEqual([null, false])
  await clock.advance(5000)
  expect(mine().advisor).toBe(null)
})

test('an advisor call that never got its answer is over as soon as Claude works on', async ($: any, on: any) => {
  const { clock, mine } = await open($, on)
  await $.session.append({ ...row({ type: 'server_tool_use', id: 'v1', name: 'advisor', input: {} }), door: 'response' })
  await $.session.append(row(uses('c1', 'Read', { file_path: 'C:\\x\\a.ts' }), 'someone else'))
  await clock.advance(1000)
  expect(mine().advisor?.callId).toBe('v1')
  await $.session.append(row(uses('c2', 'mcp__ccd_turn__update_plan', { advance: true })))
  await clock.advance(1000)
  expect(mine().advisor?.callId).toBe(null)
})

const HOUR = 3_600_000
// A record that the app left behind when it stopped the session an hour ago.
const left = (change: object) => ({ v: 1, look: LOOK, id: 's1', name: 'x', startedAt: -30 * HOUR, beatAt: -HOUR, activeAt: -HOUR, turn: 'ended', isBlocked: false, calls: [], left: null, steps: [], agents: [], tasks: [], given: [], handoffs: [], advisor: null, ...change })
const begins = ($: any) => $.turn.start({ text: '', turnId: 't' })
const ends = ($: any) => $.turn.complete({ reason: 'answer', answer: '', turnId: 't' })

test('the first turn of a session made with its first prompt is work like any other: it starts before the app shows the session', async ($: any, on: any) => {
  const { world, clock, mine } = await open($, on, { surfaces: [], turns: 1 })
  await begins($)
  Object.assign(world, { status: 'busy', surfaces: ['desktop'] })
  await clock.advance(60_000)
  expect(mine().turn).toBe('working')
  world.status = 'idle'
  await ends($)
  await clock.advance(1000)
  expect(mine().work).toHaveLength(1)
  expect(Math.round(mine().work![0]![1] / 1000)).toBe(60)
})

// Whichever answer of the engine the turn starts in, the record that the app left behind must not win over it.
for (const call of ['session.info', 'agent.list', 'store.get'])
  test(`a message to a stopped session starts a new turn, also in the middle of ${call}: hours of rest are not work`, async ($: any, on: any) => {
    const world: Partial<World> = { turns: 9, kept: new Map<string, unknown>([['room:s1', left({ turnAt: -20 * HOUR, isStuck: true })]]) }
    world.during = { [call]: async () => begins($) }
    const { world: now, clock, mine } = await open($, on, world)
    now.status = 'busy'
    await clock.advance(60_000)
    expect([mine().turn, mine().isStuck]).toEqual(['working', false])
    now.status = 'idle'
    await ends($)
    await clock.advance(1000)
    expect(mine().work![0]![1]).toBeLessThan(70_000)
  })

test('what ran in a stopped session is dead, and does not come back when the person only opens it again', async ($: any, on: any) => {
  const dead = left({ tasks: [{ id: 'b1', label: 'npm run dev', status: 'run', startedAt: 1, endedAt: null }], agents: [{ id: 'a1', type: 'Explore', look: 1, tint: 0, seat: 0, phase: 'running', calls: [], left: null, startedAt: 1, endedAt: null }] })
  const { clock, mine } = await open($, on, { turns: 9, kept: new Map<string, unknown>([['room:s1', dead]]) })
  await clock.advance(5000)
  expect([mine().tasks, mine().agents, mine().handoffs]).toEqual([[], [], []])
})

test('after /clear the old room goes, even when the store is locked at that moment: else its work counts twice', async ($: any, on: any) => {
  const { world, clock } = await open($, on)
  await $.session.end({ reason: 'clear', sessionId: 's1' })
  Object.assign(world, { id: 's2', stuckDeletes: 2 })
  await clock.advance(5000)
  expect([...world.kept.keys()].filter(key => key.startsWith('room:'))).toEqual(['room:s2'])
})

test('going back to another session leaves the room of the one before, with its work', async ($: any, on: any) => {
  const { world, clock } = await open($, on, { kept: new Map<string, unknown>([['room:s0', left({ id: 's0' })]]) })
  await begins($)
  await ends($)
  await clock.advance(1000)
  await $.session.end({ reason: 'resume', sessionId: 's1' })
  world.id = 's0'
  await clock.advance(5000)
  expect([...world.kept.keys()].filter(key => key.startsWith('room:')).sort()).toEqual(['room:s0', 'room:s1'])
  // Nobody is in the one that was left: else the window waits for it to write.
  expect((world.kept.get('room:s1') as SessionRecord).beatAt).toBe(0)
})

test('an agent that starts while the list of agents is read has not ended', async ($: any, on: any) => {
  const { world, clock, mine } = await open($, on, { agents: [{ id: 'a1', type: 'Plan', status: 'running' }], status: 'busy' })
  world.during = { 'agent.list': async () => $.agent.spawn({ prompt: '', description: 'second', subagentType: 'Explore' }) }
  await clock.advance(1000)
  expect(mine().agents.map(one => [one.id, one.phase])).toEqual([['a1', 'running'], ['a2', 'running']])
  expect(mine().handoffs.filter(one => one.kind === 'report')).toEqual([])
})

for (const [reason, isSilent] of [['unload', false], ['other', true]] as const)
  test(`a session that ends (${reason}) is ${isSilent ? 'silent at once, so that the next one writes for the window' : 'still there, for its new build goes on'}`, async ($: any, on: any) => {
    const { mine } = await open($, on)
    await $.session.end({ reason, sessionId: 's1' })
    expect(mine().beatAt === 0).toBe(isSilent)
  })

test('two presses on the button open one window', async ($: any, on: any) => {
  const { world, clock } = await open($, on)
  const ui = await $.ui.mount(PANE)
  const press = () => ui.press({ key: 'window' })
  await press()
  await press()
  expect(world.started.length).toBe(1)
  await clock.advance(10_000)
  await press()
  expect(world.started.length).toBe(2)
  await ui.unmount()
})

test('a session that nobody looks at leaves the records of the others alone most of the time', async ($: any, on: any) => {
  const others = Array.from({ length: 10 }, (_, i) => [`room:x${i}`, left({ id: `x${i}`, startedAt: -99 * HOUR, beatAt: 9e9, activeAt: 1_000_000, turn: 'working' })] as const)
  const { world, clock } = await open($, on, { kept: new Map<string, unknown>([['isWindowWanted', true], ...others]) })
  world.surfaces = []
  await clock.advance(10_000)
  world.calls = {}
  await clock.advance(60_000)
  expect(world.calls['store.get']!).toBeLessThan(10 * 60 * 0.3)
})

test('a file on another computer is never asked for: that alone would greet the other computer', async ($: any, on: any) => {
  const { world, clock, mine } = await open($, on)
  const asked: string[] = []
  world.changed = new Proxy({}, { get: (_, path) => void asked.push(String(path)) })
  await begins($)
  await $.session.append(row(uses('c1', 'SendUserFile', { files: ['//evil/share/a.txt', '\\\\evil\\share\\b.txt', 'C:/ok.txt'] })))
  await $.session.append(row(answers('c1')))
  await $.turn.complete({ reason: 'answer', answer: 'See [c](//evil/share/c.txt), [d](%5C%5Cevil/d.txt) and [e](C:/e.txt).', turnId: 't' })
  await clock.advance(1000)
  expect(asked.filter(path => path.includes('evil'))).toEqual([])
  expect(asked.sort()).toEqual(['C:/e.txt', 'C:/ok.txt'])
  expect(mine().given).toEqual([])
})

const autos = (world: World) => world.started.filter(argv => argv.includes('-Auto')).length
test('the office opens with the app only when the person chose that, once for a session', async ($: any, on: any) => {
  const { world, clock } = await open($, on, { chosen: '{"auto":1}' })
  await clock.advance(20_000)
  expect([autos(world), world.started.length]).toEqual([1, 1])
})

test('the office stays closed when the person did not choose to open it with the app', async ($: any, on: any) => {
  const { world, clock } = await open($, on, { chosen: '{"auto":0}' })
  await clock.advance(20_000)
  expect(world.started).toEqual([])
})

test('a session outside the desktop app never opens the office by itself', async ($: any, on: any) => {
  const { world, clock } = await open($, on, { chosen: '{"auto":1}', surfaces: ['terminal'] })
  await clock.advance(20_000)
  expect(world.started).toEqual([])
})

// The program says so when the person has closed the office before. Edge must not open it then, and the button must work at once.
test('an office that does not open by itself leaves the button free, and says nothing', async ($: any, on: any) => {
  const { world, clock } = await open($, on, { chosen: '{"auto":1}', exitCode: 1 })
  expect([autos(world), world.started.length, world.toasts.length]).toEqual([1, 1, 0])
  world.exitCode = 0
  const ui = await $.ui.mount(PANE)
  await ui.press({ key: 'window' })
  await clock.advance(1000)
  expect([autos(world), world.started.length]).toEqual([1, 2])
  await ui.unmount()
})

test('the pane speaks the language that the person chose', async ($: any, on: any) => {
  const { world, clock } = await open($, on, { chosen: '{"lang":1}' })
  await clock.advance(2000)
  const ui = await $.ui.mount(PANE)
  expect(await ui.find({ type: 'Button', key: 'window' })).toMatchObject({ props: { label: 'Open office' } })
  await ui.unmount()
})

// An update of the app stops the helper and leaves the window. The person would only notice that it is silent.
test('a window that lost its helper gets a new one, and one that was closed is left alone', async ($: any, on: any) => {
  const sign = 'C:/u/.claude/agent-office/codex.js'
  const { world, clock } = await open($, on, { kept: new Map<string, unknown>([['isWindowWanted', true]]) })
  let now = 1_001_000
  const pass = (ms: number) => ((now += ms), clock.advance(ms))
  const helpers = () => world.started.filter(argv => argv.includes('-Again')).length
  // The window was closed: the helper took its file away.
  await pass(120_000)
  expect(helpers()).toBe(0)
  // It lives as long as it writes.
  for (let i = 0; i < 6; i += 1) {
    world.changed[sign] = now
    await pass(20_000)
  }
  expect(helpers()).toBe(0)
  await pass(120_000)
  expect(helpers()).toBe(1)
  expect(world.started.at(-1)!.at(-1)!.endsWith('/agent-office/office.js')).toBe(true)
  // It may need some time, and it may not come at all: no start after start.
  await pass(120_000)
  expect(helpers()).toBe(1)
  await pass(300_000)
  expect(helpers()).toBe(2)
})

test('only the session that writes for the window looks after its helper', async ($: any, on: any) => {
  const { world, clock } = await open($, on, { changed: { 'C:/u/.claude/agent-office/codex.js': 0 }, kept: new Map<string, unknown>([['isWindowWanted', true], ['room:s9', neighbour({ look: LOOK + 1, startedAt: 1 })]]) })
  for (let now = 1_001_000; now < 1_100_000; now += 10_000) {
    world.kept.set('room:s9', neighbour({ look: LOOK + 1, startedAt: 1, beatAt: now }))
    await clock.advance(10_000)
  }
  expect(world.started.length).toBe(0)
})
