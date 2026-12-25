import type { Act, AgentEntry, Doing, Handoff, SessionRecord, Step, TaskEntry } from '../types'
import { clean } from './describe'
import { newcomerSalt } from './people/roll'

export const SEATS = 8
export const REST_MS = 20_000
export const FAILED_MS = 5 * 60_000
const HANDOFF_MS = 30_000
const SAME_TRIP_MS = 5_000
const LABEL_LENGTH = 24
const LOOKS = 8
const KNOWN = ['Explore', 'Plan', 'general-purpose', 'claude', 'web-fetch', 'code-reviewer']
const NAME_LENGTH = 40
const STEP_LENGTH = 90

export type ListedAgent = { id: string; status: string; tokenCount: number; contextWindowSize?: number; parentId?: string }
export type ReadLimit = { kind: string; percentUsed: number; resetsAt?: string }
export type Situation = { status?: string; isAsking: boolean; live: readonly { id: string; type: string }[] }

export const newRecord = (id: string, name: string, now: number): SessionRecord => ({
  v: 1,
  id,
  name: clean(name, NAME_LENGTH),
  startedAt: now,
  beatAt: now,
  activeAt: now,
  turn: 'fresh',
  isBlocked: false,
  calls: [],
  left: null,
  steps: [],
  agents: [],
  tasks: [],
  given: [],
  handoffs: [],
  advisor: null,
})

export const turnStarted = (r: SessionRecord, now: number): SessionRecord => ({ ...r, turn: 'working', isStuck: false, turnAt: now, activeAt: now })

// The calendar of the window can have been shut for some days.
const WEEK_MS = 7 * 24 * 60 * 60_000
// One entry for each turn that ended well: when, and how long it took. A turn never began before the last one ended.
function workAfter(r: SessionRecord, now: number) {
  if (r.turn !== 'working' || r.turnAt === undefined) return {}
  const before = r.work ?? []
  const start = Math.max(r.turnAt, before.at(-1)?.[0] ?? 0)

  return { work: [...before.filter(([at]) => now - at < WEEK_MS), [now, now - start] as [number, number]] }
}

export const turnEnded = (r: SessionRecord, isFailed: boolean, now: number): SessionRecord => ({
  ...r,
  ...(!isFailed && workAfter(r, now)),
  turn: isFailed ? 'failed' : 'ended',
  calls: [],
  advisor: quiet(r),
  activeAt: now,
})

export const blocked = (r: SessionRecord, isBlocked: boolean, now: number): SessionRecord =>
  r.isBlocked === isBlocked ? r : { ...r, isBlocked, activeAt: now }

export const leftOf = (used: number, size: number | undefined): number | null =>
  size ? Math.max(0, Math.min(100, Math.round((1 - used / size) * 20) * 5)) : null

function started(calls: Doing[], callId: string, act: Act): Doing[] {
  return [...calls.filter(one => one.endedAt === null && one.callId !== callId), { icon: act.icon, label: act.label, callId, endedAt: null }]
}

function finished(calls: Doing[], callId: string, now: number): Doing[] {
  const ending = calls.find(one => one.callId === callId && one.endedAt === null)
  if (ending === undefined) return calls
  const open = calls.filter(one => one !== ending && one.endedAt === null)

  return open.length > 0 ? open : [{ ...ending, endedAt: now }]
}

function withCalls(r: SessionRecord, agentId: string | undefined, now: number, change: (calls: Doing[]) => Doing[]): SessionRecord {
  if (agentId === undefined) return { ...r, calls: change(r.calls), activeAt: now }
  if (!r.agents.some(one => one.id === agentId)) return r

  return { ...r, activeAt: now, agents: r.agents.map(one => (one.id === agentId ? { ...one, calls: change(one.calls) } : one)) }
}

export const callStarted = (r: SessionRecord, agentId: string | undefined, callId: string, act: Act, now: number) =>
  withCalls(r, agentId, now, calls => started(calls, callId, act))

export const callEnded = (r: SessionRecord, agentId: string | undefined, callId: string, now: number) =>
  withCalls(r, agentId, now, calls => finished(calls, callId, now))

function seated(agents: AgentEntry[]): AgentEntry[] {
  const taken = new Set(agents.filter(one => one.phase !== 'ended').map(one => one.seat))

  return agents.map(one => {
    if (one.phase === 'ended') return one.seat === -1 ? one : { ...one, seat: -1 }
    if (one.seat !== -1) return one
    const seat = Array.from({ length: SEATS }, (_, i) => i).find(i => !taken.has(i)) ?? -1
    taken.add(seat)

    return seat === -1 ? one : { ...one, seat }
  })
}

export function hash(text: string): number {
  let sum = 7
  for (const letter of text) sum = (sum * 31 + letter.codePointAt(0)!) >>> 0

  return sum
}

const lookOf = (type: string) => 1 + (KNOWN.includes(type) ? KNOWN.indexOf(type) : hash(type) % LOOKS)

function newcomer(r: SessionRecord, id: string, type: string, now: number): AgentEntry {
  const look = lookOf(type)
  const tint = newcomerSalt(r.id, id, look, r.agents.filter(one => one.phase !== 'ended'))

  return { id, type: clean(type, NAME_LENGTH), look, tint, seat: -1, phase: 'running', calls: [], left: null, startedAt: now, endedAt: null }
}

const awake = (one: AgentEntry): AgentEntry => ({ ...one, phase: 'running', endedAt: null })

export function agentStarted(r: SessionRecord, id: string, type: string, now: number): SessionRecord {
  const isKnown = r.agents.some(one => one.id === id)
  const agents: AgentEntry[] = isKnown
    ? r.agents.map(one => (one.id === id ? awake(one) : one))
    : [...r.agents, newcomer(r, id, type, now)]

  return { ...r, activeAt: now, agents: seated(agents) }
}

// A message to a resting agent also starts it again: that is one trip, not two.
export function handedOver(r: SessionRecord, from: string, to: string, kind: Handoff['kind'], now: number): SessionRecord {
  if (from === to || r.handoffs.some(one => one.from === from && one.to === to && now - one.at < SAME_TRIP_MS)) return r

  return { ...r, handoffs: [...r.handoffs, { id: `${from}>${to}@${now}`, from, to, kind, at: now }] }
}

const quiet = (r: SessionRecord) => (r.advisor === null ? null : { ...r.advisor, callId: null })

// The setting says which model advises. An advisor known by its calls alone (a launch flag) stays without it.
export function advisorSet(r: SessionRecord, model: string): SessionRecord {
  if (model === (r.advisor?.model ?? '')) return r

  return { ...r, advisor: model === '' ? null : { model, callId: r.advisor?.callId ?? null } }
}

export const advisorAsked = (r: SessionRecord, agentId: string | undefined, callId: string, now: number): SessionRecord =>
  handedOver({ ...r, activeAt: now, advisor: { model: r.advisor?.model ?? '', callId } }, agentId ?? 'lead', 'advisor', 'question', now)

export const advisorAnswered = (r: SessionRecord, callId: string): SessionRecord =>
  r.advisor?.callId === callId ? { ...r, advisor: quiet(r) } : r

// Claude waits for the advisor, so its next call means that the talk is over, answered or cut short.
export const advisorLeft = (r: SessionRecord): SessionRecord => (r.advisor?.callId ? { ...r, advisor: quiet(r) } : r)

const PHASES: Record<string, AgentEntry['phase']> = {
  pending: 'running',
  running: 'running',
  waiting: 'waiting',
  idle: 'waiting',
}

// asked: who was here when the list was asked for. Whoever came since then is not on it yet, and has not ended.
export function agentsListed(r: SessionRecord, list: readonly ListedAgent[], now: number, asked: readonly AgentEntry[] = r.agents): SessionRecord {
  let isChanged = false
  const agents = r.agents.map(one => {
    if (!asked.some(other => other.id === one.id)) return one
    const found = list.find(other => other.id === one.id)
    const phase = PHASES[found?.status ?? ''] ?? 'ended'
    const left = found ? leftOf(found.tokenCount, found.contextWindowSize) : one.left
    if (phase === one.phase && left === one.left) return one
    isChanged = true
    if (phase !== 'ended') return { ...one, phase, left, endedAt: null }

    return { ...one, phase, left, calls: [], endedAt: one.endedAt ?? now }
  })

  if (!isChanged) return r
  const before = new Map(r.agents.map(one => [one.id, one.phase]))
  const reporting = agents.filter(one => one.phase === 'ended' && before.get(one.id) !== 'ended')

  return reporting.reduce((all, { id }) => {
    const found = list.find(other => other.id === id)

    return found?.status === 'killed' ? all : handedOver(all, id, found?.parentId ?? 'lead', 'report', now)
  }, { ...r, agents: seated(agents) })
}

export function taskStarted(r: SessionRecord, id: string, label: string, now: number): SessionRecord {
  if (r.tasks.some(one => one.id === id)) return r
  const task: TaskEntry = { id, label: clean(label, LABEL_LENGTH), status: 'run', startedAt: now, endedAt: null }

  return { ...r, activeAt: now, tasks: [...r.tasks, task] }
}

const ENDINGS: Record<string, TaskEntry['status'] | null> = { completed: 'ok', failed: 'fail', killed: null, stopped: null }

export function taskEnded(r: SessionRecord, id: string, status: string, now: number): SessionRecord {
  const outcome = ENDINGS[status]
  if (outcome === undefined || !r.tasks.some(one => one.id === id && one.status === 'run')) return r

  return {
    ...r,
    tasks: r.tasks.flatMap(one => (one.id !== id ? [one] : outcome === null ? [] : [{ ...one, status: outcome, endedAt: now }])),
  }
}

export function tasksListed(r: SessionRecord, liveIds: readonly string[]): SessionRecord {
  const tasks = r.tasks.filter(one => one.status !== 'run' || liveIds.includes(one.id))

  return tasks.length === r.tasks.length ? r : { ...r, tasks }
}

const STATUSES: readonly unknown[] = ['pending', 'in_progress', 'completed']
const isItem = (item: unknown): item is { content: string; status: Step['status'] } =>
  typeof item === 'object' && item !== null && 'content' in item && typeof item.content === 'string' && 'status' in item && STATUSES.includes(item.status)

export function planChanged(r: SessionRecord, input: Record<string, unknown>): SessionRecord {
  if (Array.isArray(input.items)) {
    return { ...r, steps: input.items.filter(isItem).map(item => ({ text: clean(item.content, STEP_LENGTH), status: item.status })) }
  }
  const steps = r.steps.map(step => ({ ...step }))
  if (input.advance === true) {
    const current = steps.find(step => step.status === 'in_progress')
    if (current) current.status = 'completed'
    const next = steps.find(step => step.status === 'pending')
    if (next) next.status = 'in_progress'
  }
  if (Array.isArray(input.done)) {
    for (const n of input.done) {
      const step = steps[Number(n) - 1]
      if (step) step.status = 'completed'
    }
  }
  const chosen = steps[Number(input.start) - 1]
  if (chosen) chosen.status = 'in_progress'

  return { ...r, steps }
}

export const planWrapped = (r: SessionRecord, isStuck: boolean): SessionRecord => ({
  ...r,
  isStuck,
  steps: isStuck ? r.steps : r.steps.map(step => (step.status === 'in_progress' ? { ...step, status: 'completed' } : step)),
})

const FILES = 20

// Files that Claude hands to the person, each with the time of its last change; the latest come first.
export function filesGiven(r: SessionRecord, files: { path: string; at: number }[]): SessionRecord {
  const before = new Map(r.given.map(file => [file.path, file.at]))
  const fresh = files.filter(({ path, at }) => at > (before.get(path) ?? -1)).map(({ path, at }) => ({ path, at, isAgain: before.has(path) }))
  const rest = r.given.filter(({ path }) => !fresh.some(file => file.path === path))

  return { ...r, given: [...fresh, ...rest].slice(0, FILES) }
}

export function pruned(r: SessionRecord, now: number): SessionRecord {
  const agents = r.agents.filter(one => one.endedAt === null || now - one.endedAt < REST_MS)
  const tasks = r.tasks.filter(one => one.endedAt === null || now - one.endedAt < (one.status === 'fail' ? FAILED_MS : REST_MS))

  const handoffs = r.handoffs.filter(one => now - one.at < HANDOFF_MS)
  const isSame = agents.length === r.agents.length && tasks.length === r.tasks.length && handoffs.length === r.handoffs.length

  return isSame ? r : { ...r, agents, tasks, handoffs }
}

export function renamed(r: SessionRecord, name: string, left: number | null): SessionRecord {
  const line = clean(name, NAME_LENGTH)

  return line === r.name && left === r.left ? r : { ...r, name: line, left }
}

// An idle session repeats the figures of its last response, so the same figures are news only while a turn is at work.
export function limitsRead(r: SessionRecord, list: readonly ReadLimit[], now: number): SessionRecord {
  if (list.length === 0) return r
  const windows = list.map(one => ({ kind: one.kind, used: one.percentUsed, resetsAt: Date.parse(one.resetsAt ?? '') || null }))
  const isSame = JSON.stringify(windows) === JSON.stringify(r.limits?.windows)

  return isSame && r.turn !== 'working' ? r : { ...r, limits: { at: now, windows } }
}

export const isLive = (one: { status: string }) => one.status in PHASES

// A session can be busy for its helpers alone, so busy means a lead at work only when nobody else is.
function turnNow(turn: SessionRecord['turn'], { status, live }: Situation): SessionRecord['turn'] {
  if (status === undefined) return turn
  if (status === 'idle') return turn === 'working' ? 'ended' : turn

  return live.length === 0 || turn === 'fresh' ? 'working' : turn
}

export function settled(r: SessionRecord, situation: Situation, now: number): SessionRecord {
  const turn = turnNow(r.turn, situation)
  const isNew = turn === 'working' && r.turn !== 'working'
  const idle: SessionRecord = { ...r, calls: [], advisor: quiet(r), agents: r.agents.map(one => ({ ...one, calls: [] })), turn, ...(isNew && { turnAt: now }), isBlocked: situation.isAsking }

  return situation.live.reduce((all, one) => agentStarted(all, one.id, one.type, now), idle)
}

export const movedTo = (r: SessionRecord, id: string, now: number): SessionRecord => ({
  ...r,
  id,
  steps: [],
  given: [],
  handoffs: [],
  advisor: quiet(r),
  left: null,
  turn: r.turn === 'working' ? 'ended' : r.turn,
  isStuck: false,
  activeAt: now,
})
