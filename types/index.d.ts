export type Icon = 'type' | 'read' | 'search' | 'run' | 'think' | 'wait' | 'hold' | 'done' | 'error' | 'ready' | 'sleep'
export type Act = { icon: Icon; label: string }
export type Doing = Act & { callId: string; endedAt: number | null }
export type Step = { text: string; status: 'pending' | 'in_progress' | 'completed' }

export type Board = { text: string; next: string | null; at: number; marks: Step['status'][] }

// look is the role, tint the salt that sets this person apart from everybody who was there first: see hooks/people/roll.ts.
export type AgentEntry = {
  id: string
  type: string
  look: number
  tint: number
  seat: number
  phase: 'running' | 'waiting' | 'ended'
  calls: Doing[]
  left: number | null
  startedAt: number
  endedAt: number | null
}

export type TaskEntry = {
  id: string
  label: string
  status: 'run' | 'ok' | 'fail'
  startedAt: number
  endedAt: number | null
}

// Something one agent brings to another. The lead is 'lead'; any other is its agent id.
export type Handoff = { id: string; from: string; to: string; kind: 'task' | 'report' | 'note' | 'question' }

// The stronger model that Claude asks for advice. The model is '' while only its calls were seen.
export type Advisor = { model: string; callId: string | null }

// at: when the file last changed. isAgain: it was on the list before that change.
export type Given = { path: string; at: number; isAgain: boolean }

// One window of the account's usage limits. used: 0 to 100. resetsAt: a time in ms, or null when it is not known.
export type Limit = { kind: string; used: number; resetsAt: number | null }

// isStuck: Claude wrapped its turn up and said that it cannot go on without the person.
// isReopened: it had turns before this mod first saw it.
// turnAt: when its last turn started.
// look: the build that the session runs.
// given: the files that Claude sent or linked to in an answer, the latest first.
export type SessionRecord = {
  v: 1
  look?: number
  id: string
  name: string
  startedAt: number
  beatAt: number
  activeAt: number
  turn: 'fresh' | 'working' | 'ended' | 'failed'
  isBlocked: boolean
  isStuck?: boolean
  isReopened?: boolean
  turnAt?: number
  work?: [number, number][]
  calls: Doing[]
  left: number | null
  steps: Step[]
  agents: AgentEntry[]
  tasks: TaskEntry[]
  given: Given[]
  handoffs: (Handoff & { at: number })[]
  advisor: Advisor | null
  limits?: { at: number; windows: Limit[] }
}

export type Figure = {
  id: string
  name: string
  seat: number
  look: number
  tint: number
  act: Act
  left: number | null
}

export type Rack = { id: string; label: string; status: TaskEntry['status'] }

export type FileCard = { key: string; name: string; folder: string; at: number; isAgain: boolean }

// isAway: the app stopped the process of this session; its next message starts it again.
// app: whose session it is, when it is not Claude's.
export type Room = {
  id: string
  name: string
  theme: number
  isLit: boolean
  lead: Figure
  helpers: Figure[]
  waitingSeats: number
  resting: Figure[]
  racks: Rack[]
  moreRacks: number
  agentCount: number
  taskCount: number
  board: Board | null
  files: FileCard[]
  handoffs: Handoff[]
  advisor: Figure
  isAsking: boolean
  isAway: boolean
  turnAt: number
  kit: number | null
  since: number | null
  app?: 'codex'
}

// What one session did in the last day. turns: when each ended, and how long it took; files: when each last changed.
export type Work = { name: string; turns: [number, number][]; files: number[] }
export type Office = { rooms: Room[]; moreRooms: number; limits: Limit[]; work: Work[] }

declare module 'claude-code' {
  interface PluginState {
    'agent-office': { seen: Shaped<Office> }
  }
}
