import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Office, Room, SessionRecord, Step } from '../types'
import { describeCall, linkedFiles, sentFiles } from './describe'
import { bust } from './people/crowd'
import { personOf } from './people/roll'
import type { Person } from './people/roll'
import {
  advisorAnswered, advisorAsked, advisorLeft, advisorSet, agentStarted, agentsListed, blocked, callEnded, callStarted, filesGiven, handedOver, isLive, leftOf, limitsRead, movedTo, newRecord, planChanged, planWrapped,
  pruned, renamed, settled, taskEnded, taskStarted, tasksListed, turnEnded, turnStarted,
} from './record'
import { LOOK, floorOf, isAway, isGone, moodOf, officeOf, readRecord, stopped, wordsOf } from './rooms'
import type { Mood } from './rooms'
import { DEFAULTS, readSettings } from './settings'
import { setTongue, tr } from './tongue'

const PANE = 'agent-office'
const WANTED = 'isPaneWanted'
const WINDOW = 'isWindowWanted'
const ROOM = 'room:'
const TICK_MS = 1000
const BEAT_MS = 20_000
const ALIVE_MS = 30_000
const DRAW_MS = 1500
const SLOW_TICKS = 5
// Edge needs some seconds before its window can be told from others: a second press must not open a second one.
const OPENING_MS = 6000
const NOBODY: Office = { rooms: [], moreRooms: 0, limits: [], work: [] }
const seen = atom({ plugin: 'agent-office', key: 'seen' } as const, NOBODY, { shape: `office-${LOOK}` })

let now = 0
let ticks = 0
let record: SessionRecord | null = null
let shared: SessionRecord | null = null
let sharedAt = 0
let drawn = ''
let drawnAt = 0
let home = ''
let folder = ''
const sending = new Map<string, string[]>()
// Until a turn starts here, no file counts as changed by it.
let turnAt = Infinity
// A turn can start before the record is there, and even before the first look at the clock.
let isTurnOn = false
// Rooms that another session has taken over. A locked store keeps one here until it can go.
const taken = new Set<string>()
let nameFile = ''
let isWriter = false
let openedAt = -Infinity
let settings = DEFAULTS
// Sessions that rest change rarely, so their records are read less often.
const resting = new Map<string, SessionRecord>()
let reported = ''
let reportedAt = 0
let isWindowWanted = false
let isInApp = false
let isPaneOpen = false
let isTicking = false
let isOver = false

const change = (next: (r: SessionRecord) => SessionRecord) => {
  if (record !== null) record = next(record)
}

// What the person chose, as the helper of the window wrote it down.
async function learn($: EngineInterface) {
  settings = home === '' ? DEFAULTS : readSettings(await $.fs.read(`${home}/agent-office/settings.json`).catch(() => ''))
  setTongue(settings.lang === 1 ? 'en' : 'vi')
}

async function openPane($: EngineInterface) {
  isPaneOpen = true
  await $.ui.open({ id: PANE, title: tr('Phòng làm việc') })
}

function homeOf(transcriptPath: string): string {
  const path = transcriptPath.replaceAll('\\', '/')

  return path.slice(0, Math.max(0, path.lastIndexOf('/projects/')))
}

async function nameOf($: EngineInterface, id: string): Promise<string | null> {
  const known = nameFile
  nameFile = ''
  const name = known === '' ? null : await nameIn($, id, [{ name: known }])

  return name ?? nameIn($, id)
}

// files: where to look for the session, all of them unless its own is known.
async function nameIn($: EngineInterface, id: string, only?: { name: string }[]): Promise<string | null> {
  if (home !== '') {
    const files = only ?? (await $.fs.list(`${home}/sessions`).catch(() => []))
    for (const file of files.filter(one => one.name.endsWith('.json'))) {
      try {
        const session: unknown = JSON.parse(await $.fs.read(`${home}/sessions/${file.name}`))
        if (typeof session !== 'object' || session === null || !('sessionId' in session) || session.sessionId !== id) continue
        nameFile = file.name
        if ('name' in session && typeof session.name === 'string' && session.name.trim() !== '') return session.name
      } catch {
        continue
      }
    }
  }

  return null
}

const folderOf = (cwd: string) => cwd.split(/[\\/]/).pop() || 'session'
const isAsking = (state: { status: string; waitingFor?: string }) => state.status === 'waiting' && state.waitingFor !== 'dialog open'

async function moveIn($: EngineInterface, id: string) {
  const old = record
  const { state, transcriptPath } = await $.session.info()
  home = homeOf(transcriptPath)
  folder = await $.session.cwd()
  const live = (await $.agent.list()).filter(isLive)
  const name = (await nameOf($, id)) ?? folderOf(folder)
  const kept = readRecord(await $.store.get(ROOM + id))
  const known = kept !== null && isAway(kept, now) ? stopped(kept) : kept
  const base = known ?? (old === null ? { ...newRecord(id, name, now), isReopened: (await $.session.turns()) > 0 } : movedTo(old, id, now))
  record = renamed(settled(base, { status: state?.status, isAsking: state !== undefined && isAsking(state), live }, now), name, base.left)
  if (isTurnOn) {
    turnAt ||= now
    record = turnStarted(record, turnAt)
  }
  // A new build in the middle of a turn knows only from the record when that turn began.
  if (record.turn === 'working' && turnAt === Infinity) turnAt = record.turnAt ?? now
  shared = null
  if (old === null) return
  // After /clear the room goes on under a new id. A session that was there before has its own room, and the one that was left for it is silent from now on.
  if (kept === null || old.turn === 'fresh') taken.add(old.id)
  else await save($, old, 0).catch(() => undefined)
}

const save = ($: EngineInterface, r: SessionRecord, beatAt = now) => $.store.set(ROOM + r.id, { ...r, look: LOOK, beatAt })

async function share($: EngineInterface) {
  const current = record
  if (current === null || isOver || (current === shared && now - sharedAt < BEAT_MS)) return
  await save($, current)
  shared = current
  sharedAt = now
}

async function keepUp($: EngineInterface) {
  const id = await $.session.id()
  if (record?.id !== id) await moveIn($, id)
  for (const gone of taken) {
    await $.store.delete(ROOM + gone)
    taken.delete(gone)
  }
  if (record !== null && record.agents.length > 0) {
    const asked = record.agents
    const list = await $.agent.list()
    change(r => agentsListed(r, list, now, asked))
  }
  if (ticks % SLOW_TICKS === 0) {
    const { context, rateLimits } = await $.session.usage()
    const name = await nameOf($, id)
    isWindowWanted = (await $.store.get(WINDOW)) === true
    await learn($)
    const advisor = await $.settings.read({ key: 'advisorModel' })
    change(r => advisorSet(r, typeof advisor === 'string' ? advisor : ''))
    change(r => renamed(r, name ?? r.name, context.percent === undefined ? null : leftOf(context.percent, 100)))
    change(r => limitsRead(r, rateLimits, now))
  }
  change(r => pruned(r, now))
}

async function everyone($: EngineInterface, own: SessionRecord): Promise<SessionRecord[]> {
  const records: SessionRecord[] = [{ ...own, look: LOOK, beatAt: now }]
  for (const key of (await $.store.keys()).filter(one => one.startsWith(ROOM) && one !== ROOM + own.id)) {
    const other = (ticks % SLOW_TICKS === 0 ? undefined : resting.get(key)) ?? readRecord(await $.store.get(key))
    if (other !== null && isAway(other, now)) resting.set(key, other)
    else resting.delete(key)
    if (other !== null && !isGone(other, now)) records.push(other)
    else await $.store.delete(key)
  }

  return records
}

async function look($: EngineInterface, own: SessionRecord, records: SessionRecord[]) {
  if (now - drawnAt < DRAW_MS) return
  const office = officeOf(records, own.id, now, settings)
  const picture = JSON.stringify(office)
  if (picture === drawn) return
  drawn = picture
  drawnAt = now
  await update($, seen, () => office)
}

const fileOf = () => `${home}/agent-office/office.js`

// The window reads one file. Of the sessions with the newest build, the one opened first writes it for all; when it falls silent, the next one does.
async function report($: EngineInterface, own: SessionRecord, records: SessionRecord[]) {
  if (home === '' || now - reportedAt < DRAW_MS) return
  const alive = records.filter(one => now - one.beatAt < ALIVE_MS)
  const newest = Math.max(...alive.map(one => one.look ?? 0))
  const [writer] = alive.filter(one => one.look === newest).sort((a, b) => a.startedAt - b.startedAt || (a.id < b.id ? -1 : 1))
  isWriter = writer?.id === own.id
  if (!isWriter) return
  const office = floorOf(records, now, settings)
  const picture = JSON.stringify(office)
  if (picture === reported && now - reportedAt < BEAT_MS) return
  await $.fs.write(fileOf(), `showOffice(${JSON.stringify({ look: LOOK, at: now, office })})\n`)
  reported = picture
  reportedAt = now
}

const urlOf = (path: string) => `file:///${encodeURI(path.replaceAll('\\', '/').replace(/^\/+/, ''))}`

// isAuto: with the app and not by the person. Then the program (frame.ps1) opens it only once for each run of the app, so that it stays closed when the person has closed it.
async function openWindow($: EngineInterface, isAuto = false): Promise<boolean> {
  if (now - openedAt < OPENING_MS) return true
  openedAt = now
  isWindowWanted = true
  await $.store.set(WINDOW, true).catch(() => undefined)
  const pages = `${$.plugin.root.replaceAll('\\', '/')}/window`
  const url = `${urlOf(`${pages}/index.html`)}#${urlOf(fileOf())}`
  const start = async (argv: string[]) => (await $.process.run(argv).catch(() => null))?.exitCode === 0
  const isOpen = await start(['powershell', '-NoProfile', '-File', `${pages}/frame.ps1`, '-Url', url, '-Data', fileOf(), ...(isAuto ? ['-Auto'] : [])])
  // Nothing opened by itself: a press on the button now is no second one.
  if (isAuto && !isOpen) openedAt = -Infinity
  if (isOpen || isAuto) return isOpen
  if (await start(['cmd', '/c', 'start', '', 'msedge', `--app=${url}`])) return true
  $.ui.toast(tr('Không mở được Edge. Bạn mở tệp này bằng trình duyệt: {url}', { url }))

  return false
}

// The helper of the window writes codex.js at least every 20 seconds, and takes it away when it goes because the window was closed.
// So an old one was left by a helper that was stopped from outside, as an update of the app does it: the window still stands there, without sounds, and opens no file.
const LOST_MS = 90_000
const AGAIN_MS = 5 * 60_000
let revivedAt = -Infinity
async function revive($: EngineInterface) {
  if (now - revivedAt < AGAIN_MS) return
  const sign = await $.fs.stat(fileOf().replace(/office\.js$/, 'codex.js')).catch(() => null)
  if (sign?.kind !== 'file' || now - sign.mtimeMs < LOST_MS) return
  revivedAt = now
  await $.process.run(['powershell', '-NoProfile', '-File', `${$.plugin.root.replaceAll('\\', '/')}/window/frame.ps1`, '-Again', '-Data', fileOf()]).catch(() => null)
}

async function tick($: EngineInterface) {
  if (isTicking || isOver) return
  isTicking = true
  try {
    now = await $.clock.now()
    // A session that nobody looks at has no surface. After a reload its record tells that the app showed it before.
    if (!isInApp && ((await $.session.surfaces()).includes('desktop') || readRecord(await $.store.get(ROOM + (await $.session.id()))) !== null)) {
      isInApp = true
      if ((await $.store.get(WANTED)) !== false) await openPane($)
      if (settings.auto) void openWindow($, true)
    }
    if (isInApp) {
      await keepUp($)
      // The records of the others matter to the one who writes for the window, and to a pane that somebody looks at.
      const isSeen = isPaneOpen && (await $.session.surfaces()).length > 0
      if (record !== null && (isSeen || (isWindowWanted && (isWriter || ticks % SLOW_TICKS === 0)))) {
        const records = await everyone($, record)
        if (isSeen) await look($, record, records)
        if (isWindowWanted) await report($, record, records)
        if (isWindowWanted && isWriter && home !== '' && ticks % SLOW_TICKS === 0) await revive($)
      }
      await share($)
    }
  } catch {
    // A locked store or a busy engine: the next tick tries again.
  } finally {
    ticks += 1
    isTicking = false
  }
}

const noticeOf = (text: string) => ({ id: /<task-id>([^<]+)</.exec(text)?.[1], status: /<status>([^<]+)</.exec(text)?.[1] })

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null

function noteCall(agentId: string | undefined, block: Record<string, unknown>) {
  const { type, id, name, input, tool_use_id: answered } = block
  if (type === 'server_tool_use' && name === 'advisor' && typeof id === 'string') change(r => advisorAsked(r, agentId, id, now))
  if (type === 'advisor_tool_result' && typeof answered === 'string') change(r => advisorAnswered(r, answered))
  if (type !== 'tool_use' || typeof id !== 'string' || typeof name !== 'string' || !isObject(input)) return
  if (agentId === undefined) {
    change(advisorLeft)
    if (name === 'mcp__ccd_turn__update_plan') change(r => planChanged(r, input))
    if (name === 'mcp__ccd_turn__wrap_up') change(r => planWrapped(r, input.blocked === true))
  }
  const act = describeCall(name, input)
  if (act !== null) change(r => callStarted(r, agentId, id, act, now))
  const files = sentFiles(name, input, folder)
  if (files.length > 0) sending.set(id, files)
}

function noteAnswer($: EngineInterface, agentId: string | undefined, block: Record<string, unknown>) {
  const { tool_use_id: id, is_error: isError } = block
  if (typeof id !== 'string') return
  change(r => callEnded(r, agentId, id, now))
  const files = sending.get(id)
  if (files !== undefined && isError !== true) void give($, files.map(path => ({ path, since: 0 })))
  sending.delete(id)
}

// Hands over those of the files that changed at or after their time.
async function give($: EngineInterface, files: { path: string; since: number }[]) {
  const found = await Promise.all(
    files.map(async ({ path, since }) => {
      const stat = await $.fs.stat(path).catch(() => null)

      return stat?.kind === 'file' && stat.mtimeMs >= since ? [{ path, at: stat.mtimeMs }] : []
    }),
  )
  change(r => filesGiven(r, found.flat()))
}

// An answer also links to files that were there before: only what this session made or changed is given.
// A file on the list is new again when this turn changed it. What the person saved between two turns is not Claude's work.
function noteFiles($: EngineInterface, answer: string) {
  if (record === null) return
  const { given, startedAt } = record
  const links = linkedFiles(answer, folder).filter(path => !given.some(file => file.path === path))
  void give($, [...links.map(path => ({ path, since: startedAt })), ...given.map(({ path }) => ({ path, since: turnAt }))])
}

function noteTask<Ran>(call: { tool: string }, ran: Ran): Ran {
  const result = isObject(ran) && isObject(ran.result) ? ran.result : {}
  const id = result.backgroundTaskId ?? (call.tool === 'Monitor' ? result.taskId : undefined)
  const act = describeCall(call.tool, { ...call })
  if (typeof id === 'string' && act !== null) change(r => taskStarted(r, id, act.label, now))

  return ran
}

const INKS: Record<Mood, string> = { needs: '#e5604f', works: '#3aa876', done: '#6b9ae0', asleep: '#8a8494' }
const MARKS: Record<Step['status'], string> = { completed: '#3aa876', in_progress: '#e8794a', pending: '#7d778a' }

const FACE = { width: 42, height: 45, floor: 35 }
const faces = new WeakMap<Person, string>()

// The lead as the window shows it: head and shoulders, in square dots, at the lower edge of the picture.
function faceOf({ id, lead }: Room): string {
  const person = personOf(id, lead)
  const old = faces.get(person)
  if (old !== undefined) return old
  const { w, dots } = bust(person, 'calm')
  const seen = dots.slice(0, w * FACE.floor)
  const columns = seen.flatMap((color, i) => (color === null ? [] : i % w))
  const [left, right] = [Math.min(...columns), Math.max(...columns) + 1]
  const paths = new Map<string, string>()
  for (let i = 0; i < seen.length; ) {
    const color = seen[i]!
    let end = i + 1
    while (seen[end] === color && end % w !== 0) end += 1
    if (color !== null) paths.set(color, `${paths.get(color) ?? ''}M${i % w} ${Math.floor(i / w)}h${end - i}v1h${i - end}z`)
    i = end
  }
  const drawn = [...paths].map(([color, d]) => `<path d="${d}" fill="${color}"/>`).join('')
  const face = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${Math.round((left + right - FACE.width) / 2)} ${FACE.floor - FACE.height} ${FACE.width} ${FACE.height}" width="${FACE.width}" height="${FACE.height}" shape-rendering="crispEdges">${drawn}</svg>`
  faces.set(person, face)

  return face
}

function detailOf(room: Room): string {
  const helpers = room.helpers.map(one => `${one.name}: ${one.act.label}`)
  const waiting = room.waitingSeats > 0 ? [`+${room.waitingSeats} agent`] : []
  const parts = [room.lead.act.label, ...helpers, ...waiting, ...room.racks.map(rack => `▪ ${rack.label}${rack.status === 'fail' ? ` ${tr('(lỗi)')}` : ''}`)]

  return parts.join(' · ')
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    home = await $.session.info().then(({ transcriptPath }) => homeOf(transcriptPath), () => '')
    await learn($)
    await $.command.register({ name: 'office', description: tr('Mở phòng làm việc của các agent') })
    $.clock.every(TICK_MS, () => tick($))
    void tick($)

    return next(e)
  })

  on('session.end', async ($, e, next) => {
    isOver = e.reason !== 'clear' && e.reason !== 'resume'
    // The app stops sessions that rest, and a new build of this mod unloads the old one. The room stays, as it was last.
    // Only a new build takes over at once; any other end leaves nobody at work.
    const saved = isOver && record !== null ? save($, record, e.reason === 'unload' ? now : 0).catch(() => undefined) : undefined
    const ended = await next(e)
    await saved

    return ended
  })

  on('session.state', ($, e, next) => {
    change(r => blocked(r, isAsking(e), now))
    if (e.status === 'idle') isTurnOn = false
    if (e.status === 'idle') change(r => (r.turn === 'working' ? turnEnded(r, false, now) : r))

    return next(e)
  })

  on('turn.start', ($, e, next) => {
    if (e.agentId === undefined) {
      isTurnOn = true
      turnAt = now
      change(r => turnStarted(r, now))
    }

    return next(e)
  })

  on('turn.complete', ($, e, next) => {
    if (e.agentId === undefined) {
      isTurnOn = false
      change(r => turnEnded(r, e.reason === 'error' || e.reason === 'refusal', now))
      noteFiles($, e.answer)
    }

    return next(e)
  })

  on('agent.spawn', async ($, e, next) => {
    const made = await next(e)
    const id = 'agentId' in made ? made.agentId : undefined
    if (id !== undefined && e.workflow === undefined) change(r => handedOver(agentStarted(r, id, e.subagentType, now), e.parentAgentId ?? 'lead', id, 'task', now))

    return made
  })

  on('session.send', async ($, e, next) => {
    const sent = await next(e)
    if (sent.isDelivered && record !== null) {
      const to = e.to === 'main' ? 'lead' : (await $.agent.list()).find(one => one.id === e.to || one.name === e.to || one.teammateId === e.to)?.id
      if (to !== undefined) change(r => handedOver(r, e.agentId ?? 'lead', to, 'note', now))
    }

    return sent
  })

  // Only the tools that can start a background task: hooking a web or MCP tool slows it down.
  on('tool.call', { tool: 'Bash' }, async ($, e, next) => noteTask(e, await next(e)))
  on('tool.call', { tool: 'PowerShell' }, async ($, e, next) => noteTask(e, await next(e)))
  on('tool.call', { tool: 'Monitor' }, async ($, e, next) => noteTask(e, await next(e)))

  on('session.append', ($, e, next) => {
    for (const block of e.message.content) {
      if (e.door === 'response') noteCall(e.agentId, block)
      if (e.door === 'tool-result') noteAnswer($, e.agentId, block)
      if (e.door === 'queue' || e.origin.kind === 'task-notification') {
        const { id, status } = noticeOf(typeof block.text === 'string' ? block.text : '')
        if (id !== undefined && status !== undefined) change(r => taskEnded(r, id, status, now))
      }
    }

    return next(e)
  })

  on('classic.Stop', ($, e, next) => {
    const live = e.background_tasks?.map(task => task.id)
    if (live !== undefined) change(r => tasksListed(r, live))

    return next(e)
  })

  on('ui.close', async ($, e, next) => {
    if (e.id === PANE) {
      isPaneOpen = false
      if (e.origin.kind === 'person') await $.store.set(WANTED, false).catch(() => undefined)
    }

    return next(e)
  })

  on('command.run', { command: 'office' }, async $ => {
    await openPane($)
    await $.store.set(WANTED, true).catch(() => undefined)

    return { text: (await openWindow($)) ? tr('Đã mở văn phòng ở cửa sổ riêng.') : tr('Không mở được {name}', { name: 'Edge' }) }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e, next) => {
    if (e.surface !== 'desktop') return next(e)

    isPaneOpen = true
    const { Box, Button, Svg, Text } = $.ui.resolve(e)
    const { rooms, moreRooms } = await read($, seen)
    const calling = rooms.filter(room => moodOf(room) === 'needs').length

    return (
      <Box flexDirection="column" gap="sm">
        <Box justifyContent="space-between" alignItems="center" gap="sm">
          <Text bold>{calling > 0 ? tr('{n} session cần bạn', { n: calling }) : tr('{n} session', { n: rooms.length + moreRooms })}</Text>
          <Button key="window" variant="primary" label={tr('Mở văn phòng')} onPress={() => openWindow($)} />
        </Box>
        {rooms.length === 0 && <Text dimColor>{tr('Đang mở cửa văn phòng…')}</Text>}
        {rooms.map(room => (
          <Box key={room.id} gap="md" paddingX="sm" paddingY="xs" borderStyle="round" borderColor={moodOf(room) === 'needs' ? INKS.needs : 'promptBorder'}>
            <Svg source={faceOf(room)} alt={room.name} width={FACE.width} height={FACE.height} />
            <Box flexDirection="column" flexGrow={1} gap="xs">
              <Box justifyContent="space-between" gap="sm">
                <Text bold wrap="truncate-end">{room.name}</Text>
                <Text color={INKS[moodOf(room)]}>{wordsOf(room)}</Text>
              </Box>
              <Text dimColor={room.board === null}>{room.board?.text ?? tr('chưa có kế hoạch')}</Text>
              {room.board !== null && (
                <Box gap={0.4}>
                  {room.board.marks.map(mark => (
                    <Box flexGrow={1} height={0.25} backgroundColor={MARKS[mark]} />
                  ))}
                </Box>
              )}
              <Text dimColor wrap="truncate-end">{detailOf(room)}</Text>
            </Box>
          </Box>
        ))}
        {moreRooms > 0 && <Text dimColor>{tr('+{n} session khác trong văn phòng', { n: moreRooms })}</Text>}
      </Box>
    )
  })
}
