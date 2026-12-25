import type { Act, AgentEntry, Board, Doing, FileCard, Figure, Given, Handoff, Limit, Office, Room, SessionRecord, Step, TaskEntry, Work } from '../types'
import { clean } from './describe'
import { ADVISOR_LOOK, advisorSalt } from './people/roll'
import { REST_MS, hash } from './record'
import { DEFAULTS, LONGEST_HOURS } from './settings'
import type { Settings } from './settings'
import { tr, trIfOurs } from './tongue'
import type { Text } from './tongue'

// Raise it when Office changes shape, or when the window's page changes: panes then drop what they kept, and an open window loads its page again.
export const LOOK = 48
const DARK_MS = 10 * 60_000
const GONE_MS = 20 * 60_000
const SILENT_MS = 60_000
const HOUR_MS = 60 * 60_000
const LINGER_MS = 3_000
const MAX_ROOMS = 6
const MAX_RACKS = 3
const SOFA = 2
const THEMES = 4
const LIMITS = ['seven_day', 'five_hour']

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const isTime = (value: unknown) => value === null || typeof value === 'number'
const every = (value: unknown, check: (one: Record<string, unknown>) => boolean) =>
  Array.isArray(value) && value.every(one => isObject(one) && check(one))
const isCall = (one: Record<string, unknown>) => typeof one.icon === 'string' && typeof one.label === 'string' && isTime(one.endedAt)

export function readRecord(value: unknown): SessionRecord | null {
  const isGood =
    isObject(value) &&
    value.v === 1 &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.turn === 'string' &&
    [value.startedAt, value.beatAt, value.activeAt].every(time => typeof time === 'number') &&
    isTime(value.left) &&
    every(value.calls, isCall) &&
    every(value.steps, one => typeof one.text === 'string' && typeof one.status === 'string') &&
    every(value.tasks, one => typeof one.id === 'string' && typeof one.label === 'string' && typeof one.status === 'string' && isTime(one.endedAt)) &&
    every(
      value.agents,
      one => typeof one.id === 'string' && typeof one.type === 'string' && [one.seat, one.look, one.tint].every(part => typeof part === 'number') && typeof one.phase === 'string' && isTime(one.left) && isTime(one.endedAt) && every(one.calls, isCall),
    )

  if (!isGood) return null
  // A session that still runs an older build lists its files as plain paths.
  const older = Array.isArray(value.outputs) ? value.outputs.map(path => ({ path, at: 0, isAgain: false })) : []
  const { given = older, handoffs = [], advisor = null, limits, look, work } = value
  const areGood =
    (look === undefined || typeof look === 'number') &&
    (work === undefined || (Array.isArray(work) && work.every(one => Array.isArray(one) && one.length === 2 && one.every(part => typeof part === 'number')))) &&
    every(given, one => typeof one.path === 'string' && typeof one.at === 'number' && typeof one.isAgain === 'boolean') &&
    every(handoffs, one => [one.id, one.from, one.to, one.kind].every(part => typeof part === 'string') && typeof one.at === 'number') &&
    (advisor === null || (isObject(advisor) && typeof advisor.model === 'string')) &&
    (limits === undefined ||
      (isObject(limits) && typeof limits.at === 'number' && every(limits.windows, one => typeof one.kind === 'string' && typeof one.used === 'number' && isTime(one.resetsAt))))

  return areGood ? ({ ...value, given, handoffs, advisor } as unknown as SessionRecord) : null
}

const THINKING = { icon: 'think', label: 'đang nghĩ' satisfies Text } as const

function busyAct(calls: Doing[], now: number): Act {
  const last = calls.at(-1)
  const isFresh = last !== undefined && (last.endedAt === null || now - last.endedAt <= LINGER_MS)

  return isFresh ? { icon: last.icon, label: last.label } : THINKING
}

const WAITING = { icon: 'wait', label: 'chờ bạn!' satisfies Text } as const
const needsPerson = (r: SessionRecord) => r.isBlocked || (r.turn === 'ended' && r.isStuck === true)

function leadAct(r: SessionRecord, isHelped: boolean, isLit: boolean, now: number): Act {
  if (needsPerson(r)) return WAITING
  if (r.turn === 'working') return busyAct(r.calls, now)
  if (r.turn === 'failed') return { icon: 'error', label: 'bị lỗi' satisfies Text }
  if (isHelped) return { icon: 'hold', label: 'đợi agent' satisfies Text }
  if (r.turn === 'fresh') return { icon: 'ready', label: 'sẵn sàng' satisfies Text }

  return isLit && r.steps.some(step => step.status !== 'completed') ? WAITING : { icon: 'done', label: 'đã xong' satisfies Text }
}

// A record keeps the words of its session; they are said in the language of the person only when a room is shown.
const spokenAct = (act: Act): Act => ({ ...act, label: trIfOurs(act.label) })

function figureOf(one: AgentEntry, now: number): Figure {
  const act: Act =
    one.phase === 'ended' ? { icon: 'done', label: 'xong' satisfies Text } : one.phase === 'waiting' ? { icon: 'hold', label: 'đang đợi' satisfies Text } : busyAct(one.calls, now)

  return { id: one.id, name: clean(one.type.split(':').pop()!, 15), seat: one.seat, look: one.look, tint: one.tint, act: spokenAct(act), left: one.left }
}

// An agent type made for advice ("advisor", "design-advisor") is the same person as the advisor that Claude Code has built in.
const isAdvisor = (one: AgentEntry) => /\badvis[oe]r\b/i.test(one.type)

function advisorOf(r: SessionRecord, now: number): Figure {
  const agent = r.agents.findLast(one => isAdvisor(one) && one.phase !== 'ended')
  const model = /fable|opus|sonnet|haiku/i.exec(r.advisor?.model ?? '')?.[0].toLowerCase() ?? ''
  const own: Act = r.advisor?.callId ? { icon: 'think', label: 'đang góp ý' satisfies Text } : { icon: 'sleep', label: 'đang ngủ gật' satisfies Text }

  return {
    id: 'advisor',
    name: tr('Cố vấn {model}', { model: `${model.charAt(0).toUpperCase()}${model.slice(1)}` }).trim(),
    seat: -1,
    look: ADVISOR_LOOK,
    tint: advisorSalt(r.id),
    act: spokenAct(agent ? busyAct(agent.calls, now) : own),
    left: agent?.left ?? null,
  }
}

// Whoever advises, the one in the wing chair is meant.
function tripsOf(r: SessionRecord): Handoff[] {
  const advisors = r.agents.filter(isAdvisor).map(one => one.id)
  const nameOf = (id: string) => (advisors.includes(id) ? 'advisor' : id)

  return r.handoffs.map(({ id, from, to, kind }) => ({ id, from: nameOf(from), to: nameOf(to), kind })).filter(one => one.from !== one.to)
}

function boardOf(steps: Step[]): Board | null {
  if (steps.length === 0) return null
  const marks = steps.map(step => step.status)
  const active = marks.indexOf('in_progress')
  const current = active === -1 ? marks.indexOf('pending') : active
  if (current === -1) return { text: tr('Xong cả {n} khâu', { n: steps.length }), next: null, at: steps.length, marks }
  const next = steps.find((step, i) => step.status === 'pending' && i !== current)

  return { text: steps[current]!.text, next: next?.text ?? null, at: current + 1, marks }
}

const URGENCY: Record<TaskEntry['status'], number> = { fail: 0, run: 1, ok: 2 }

function cardOf({ path, at, isAgain }: Given): FileCard {
  const cut = path.lastIndexOf('/')

  return { key: `${hash(path).toString(36)}${path.length.toString(36)}`, name: path.slice(cut + 1), folder: path.slice(0, cut), at, isAgain }
}

export const isAway = (r: SessionRecord, now: number) => now - r.beatAt > SILENT_MS
const hasWorkLeft = (r: SessionRecord) => needsPerson(r) || r.turn !== 'ended' || r.steps.some(step => step.status !== 'completed')

// The app stops the process of a session that rests for some minutes, but the person has not left it: the room goes by the work, not by the process.
// A session without work here has a room only while it is open and new. An old one may have been opened by mistake.
const hasRoom = (r: SessionRecord, now: number, { done, open }: Settings) =>
  r.turn === 'fresh' ? !isAway(r, now) && r.isReopened !== true : now - r.activeAt < (hasWorkLeft(r) ? open : done) * HOUR_MS
// A room that is only out of sight can come back when the person chooses a longer time.
export const isGone = (r: SessionRecord, now: number) => isAway(r, now) && (r.turn === 'fresh' || now - r.activeAt > LONGEST_HOURS * HOUR_MS)

// Nothing runs in a stopped session. One that was cut off at work needs the person to go on.
export const stopped = (r: SessionRecord): SessionRecord => ({ ...r, calls: [], agents: [], tasks: [], turn: r.turn === 'working' ? 'failed' : r.turn })

function roomOf(known: SessionRecord, now: number, { looks }: Settings): Room {
  const look = looks[known.id]
  const r = isAway(known, now) ? stopped(known) : known
  const live = r.agents.filter(one => one.phase !== 'ended')
  const isLit = needsPerson(r) || r.turn === 'working' || live.length > 0 || now - r.activeAt < DARK_MS
  const tasks = [...r.tasks].sort((a, b) => URGENCY[a.status] - URGENCY[b.status] || a.startedAt - b.startedAt)

  return {
    id: r.id,
    name: r.name,
    theme: hash(r.id) % THEMES,
    kit: look?.kit ?? null,
    isLit,
    lead: { id: 'lead', name: 'Claude', seat: -1, look: 0, tint: look?.tint ?? 0, act: spokenAct(leadAct(r, live.length > 0, isLit, now)), left: r.left },
    helpers: live.filter(one => one.seat !== -1 && !isAdvisor(one)).sort((a, b) => a.seat - b.seat).map(one => figureOf(one, now)),
    waitingSeats: live.filter(one => one.seat === -1 && !isAdvisor(one)).length,
    resting: r.agents
      .filter(one => !isAdvisor(one) && one.phase === 'ended' && one.endedAt !== null && now - one.endedAt < REST_MS)
      .sort((a, b) => a.endedAt! - b.endedAt!)
      .slice(-SOFA)
      .map(one => figureOf(one, now)),
    racks: tasks.slice(0, MAX_RACKS).map(({ id, label, status }) => ({ id, label, status })),
    moreRacks: Math.max(0, tasks.length - MAX_RACKS),
    agentCount: 1 + live.length,
    taskCount: tasks.filter(one => one.status === 'run').length,
    board: boardOf(r.steps),
    files: r.given.map(cardOf),
    handoffs: tripsOf(r),
    advisor: advisorOf(r, now),
    isAsking: r.advisor?.callId != null,
    isAway: r !== known,
    turnAt: r.turnAt ?? 0,
    since: r.turn === 'working' && !r.isBlocked ? null : r.activeAt,
  }
}

function isPresent(r: SessionRecord, now: number): boolean {
  if (now - r.beatAt > SILENT_MS) return false
  if (needsPerson(r) || r.turn === 'working') return true
  if (r.agents.some(one => one.phase !== 'ended') || r.tasks.some(one => one.status === 'run')) return true

  return r.turn !== 'fresh' && now - r.activeAt < GONE_MS
}

// The limits are the account's, so the latest reading of any session counts for all.
function limitsOf(records: readonly SessionRecord[], now: number): Limit[] {
  const [latest] = records.flatMap(r => r.limits ?? []).sort((a, b) => b.at - a.at)
  const windows = [...(latest?.windows ?? [])].sort((a, b) => LIMITS.indexOf(b.kind) - LIMITS.indexOf(a.kind))

  return windows.map(({ kind, used, resetsAt }) =>
    resetsAt !== null && resetsAt <= now ? { kind, used: 0, resetsAt: null } : { kind, used: Math.min(100, Math.round(used)), resetsAt },
  )
}

// What the sessions did in the last week, also those without a room: the window counts what was on each day.
const WEEK_MS = 7 * 24 * HOUR_MS
const workOf = (records: readonly SessionRecord[], now: number): Work[] =>
  records.flatMap(({ name, work = [], given }) => {
    const turns = work.filter(([at]) => now - at < WEEK_MS)

    return turns.length === 0 ? [] : [{ name, turns, files: given.map(file => file.at).filter(at => now - at < WEEK_MS) }]
  })

export function officeOf(records: readonly SessionRecord[], selfId: string, now: number, settings = DEFAULTS): Office {
  const present = records
    .filter(r => r.id === selfId || isPresent(r, now))
    .sort((a, b) => Number(b.id === selfId) - Number(a.id === selfId) || b.activeAt - a.activeAt)

  return {
    rooms: present.slice(0, MAX_ROOMS).sort((a, b) => a.startedAt - b.startedAt).map(r => roomOf(r, now, settings)),
    moreRooms: Math.max(0, present.length - MAX_ROOMS),
    limits: limitsOf(records, now),
    work: [],
  }
}

// The long office has space for every session with work, asleep and stopped ones too.
export const floorOf = (records: readonly SessionRecord[], now: number, settings = DEFAULTS): Office => ({
  rooms: records
    .filter(r => hasRoom(r, now, settings))
    .sort((a, b) => a.startedAt - b.startedAt || (a.id < b.id ? -1 : 1))
    .map(r => roomOf(r, now, settings)),
  moreRooms: 0,
  limits: limitsOf(records, now),
  work: workOf(records, now),
})

export type Mood = 'needs' | 'works' | 'done' | 'asleep'

export function moodOf({ isLit, lead }: Room): Mood {
  if (lead.act.icon === 'wait' || lead.act.icon === 'error') return 'needs'
  if (!isLit) return 'asleep'

  return lead.act.icon === 'done' || lead.act.icon === 'ready' ? 'done' : 'works'
}

const WORDS: Record<Mood, Text> = { needs: 'cần bạn', works: 'đang làm', done: 'đã xong', asleep: 'đang nghỉ' }

export const wordsOf = (room: Room) => (room.lead.act.icon === 'ready' || room.lead.act.icon === 'error' ? room.lead.act.label : tr(WORDS[moodOf(room)]))
