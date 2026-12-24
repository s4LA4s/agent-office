import type { Room, SessionRecord } from '../types'
import { describeCall } from './describe'
import { agentStarted, agentsListed, blocked, callEnded, callStarted, filesGiven, handedOver, leftOf, limitsRead, newRecord, planChanged, pruned, turnEnded, turnStarted } from './record'

// What the helper of the window found in the logs of the Codex app: see window/codexlog.cs, which writes it, in the order of time.
// id: the call, or the helper that the event is about; agent: the helper that did it, nobody when Codex itself did.
export type CodexEvent =
  | { is: 'turn' | 'end' | 'said'; at: number }
  | { is: 'call'; at: number; id: string; tool: string; file?: string; agent?: string; isAsking?: boolean }
  | { is: 'back'; at: number; id: string; agent?: string }
  | { is: 'ask' | 'gone' | 'again'; at: number; id: string }
  | { is: 'helper'; at: number; id: string; role: string }
  | { is: 'plan'; at: number; steps: [text: string, status: string][] }
  | { is: 'count'; at: number; used: number; size: number; limits: [minutes: number, percent: number, resetsAt: number][] }
  | { is: 'file'; at: number; path: string }
export type CodexRoom = { id: string; name: string; at: number; touched: number; events: CodexEvent[] }
// isOpen: whether the app runs.
export type CodexReport = { isOpen: boolean; rooms: CodexRoom[] }

const SILENT_MS = 60_000
// A command that asked for more rights and brings nothing back for so long most likely waits for the person. codexlog.cs has the same number.
const WAITS_MS = 20_000
const WINDOWS: Record<number, string> = { 300: 'five_hour', 10080: 'seven_day' }

const actOf = (tool: string, file: string | undefined) => {
  if (tool === 'run') return describeCall('Bash', {})
  if (tool === 'edit') return describeCall('Edit', { file_path: file })
  if (tool === 'read') return describeCall('Read', { file_path: file })
  if (tool === 'search') return describeCall('WebSearch', {})

  return describeCall(tool === 'task' ? 'Agent' : tool, {})
}

function after(r: SessionRecord, event: CodexEvent): SessionRecord {
  const { at } = event
  switch (event.is) {
    case 'turn':
      return turnStarted(blocked(r, false, at), at)
    case 'end':
      return turnEnded(blocked(r, false, at), false, at)
    case 'said':
      return blocked(r, false, at)
    case 'ask':
      return blocked(r, true, at)
    case 'call': {
      const act = actOf(event.tool, event.file)

      return act === null ? r : callStarted(r, event.agent, event.id, act, at)
    }
    case 'back':
      return callEnded(event.agent === undefined ? blocked(r, false, at) : r, event.agent, event.id, at)
    case 'helper':
      return handedOver(agentStarted(r, event.id, event.role, at), 'lead', event.id, 'task', at)
    case 'again':
      return agentStarted(r, event.id, 'agent', at)
    case 'gone':
      return agentsListed(r, [{ id: event.id, status: 'completed', tokenCount: 0 }], at, r.agents.filter(one => one.id === event.id))
    case 'plan':
      return planChanged(r, { items: event.steps.map(([content, status]) => ({ content, status })) })
    case 'count':
      return limitsRead({ ...r, left: leftOf(event.used, event.size) }, event.limits.map(([minutes, percent, resetsAt]) => ({ kind: WINDOWS[minutes] ?? `${Math.round(minutes / 60)}h`, percentUsed: percent, resetsAt: new Date(resetsAt).toISOString() })), at)
    case 'file':
      return filesGiven(r, [{ path: event.path, at }])
  }
}

// at: when the helper wrote the report.
export const recordsOf = ({ isOpen, rooms }: CodexReport, at: number, now: number): SessionRecord[] =>
  rooms.map(({ id, name, at: startedAt, touched, events }) => {
    const r = events.reduce(after, newRecord(id, name, startedAt))
    const isBack = (call: string) => events.some(one => one.is === 'back' && one.id === call)
    const isWaiting = events.some(one => one.is === 'call' && one.isAsking === true && now - one.at > WAITS_MS && !isBack(one.id))

    return { ...pruned(isWaiting ? blocked(r, true, now) : r, now), beatAt: isOpen && now - at < SILENT_MS ? now : Math.min(touched, now - SILENT_MS - 1) }
  })

export const asCodex = (room: Room): Room => ({ ...room, app: 'codex', lead: { ...room.lead, name: 'Codex' } })
