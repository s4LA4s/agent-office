import { moodOf } from '../hooks/rooms'
import type { Figure, FileCard, Limit, Room, Step, Work } from '../types'
import { tr } from '../hooks/tongue'
import type { Text } from '../hooks/tongue'

const MINUTE = 60_000

export function agoOf(ms: number): string {
  const minutes = Math.floor(ms / MINUTE)
  if (minutes < 1) return tr('vừa rồi')

  return minutes < 60 ? tr('{n} phút trước', { n: minutes }) : tr('{n} giờ trước', { n: Math.floor(minutes / 60) })
}

export type FileState = 'new' | 'updated' | 'opened'
export const FILE_WORDS: Record<FileState, Text> = { new: 'Mới', updated: 'Mới update', opened: 'Đã mở' }

export function fileStateOf({ at, isAgain }: FileCard, openedAt: number | undefined): FileState {
  if (openedAt !== undefined && openedAt >= at) return 'opened'

  return isAgain ? 'updated' : 'new'
}

// A file that the person took off the list stays away until it changes again.
export const isListed = ({ at }: FileCard, removedAt: number | undefined) => removedAt === undefined || at > removedAt

// A room that the person hid comes back with the next turn of its session, whatever it still does until then.
export const isHidden = ({ turnAt }: Room, hiddenAt: number | undefined) => hiddenAt !== undefined && turnAt <= hiddenAt

export type Tone = 'works' | 'needs' | 'done' | 'rest'
export type Status = { tone: Tone; mark: string; words: string; more: string }

// What a glance at an area must tell: its state in a word or two, and since when, or what it works on now.
// low: from how much free context on the person wants to know of it, in percent; 0 for never. What it returns is how much is left then.
export const lowOf = ({ lead: { left } }: Room, low: number): number | null => (left !== null && left <= low && low > 0 ? left : null)

// A session that runs out of context tells of that in place of when or what.
export function statusOf(room: Room, now: number, low = 0): Status {
  const left = lowOf(room, low)
  const status = moodStatus(room, now)

  return left === null ? status : { ...status, more: tr('còn {n}% context', { n: left }) }
}

function moodStatus(room: Room, now: number): Status {
  const { act } = room.lead
  const ago = room.since === null ? '' : agoOf(now - room.since)
  const mood = moodOf(room)
  if (mood === 'needs') return { tone: 'needs', mark: '!', words: tr(act.icon === 'error' ? 'Bị lỗi' : 'Cần bạn'), more: ago }
  if (mood === 'works') return { tone: 'works', mark: '', words: tr('Đang làm'), more: room.agentCount > 1 ? `${act.label} · ${tr('+{n} agent', { n: room.agentCount - 1 })}` : act.label }
  if (act.icon === 'ready') return { tone: mood === 'asleep' ? 'rest' : 'done', mark: '', words: tr(mood === 'asleep' ? 'Đang nghỉ' : 'Sẵn sàng'), more: '' }
  if (mood === 'asleep') return { tone: 'rest', mark: '', words: tr('Đang nghỉ'), more: tr('xong {ago}', { ago }) }

  return { tone: 'done', mark: '✓', words: tr('Đã xong'), more: ago }
}

const URGENCY: Tone[] = ['needs', 'works', 'done', 'rest']

// Who needs the person comes first, then who works, then the one that did something last.
export function inOrder(rooms: readonly Room[], now: number): Room[] {
  const urgency = (room: Room) => URGENCY.indexOf(statusOf(room, now).tone)
  const time = (room: Room) => room.since ?? room.turnAt

  return [...rooms].sort((a, b) => urgency(a) - urgency(b) || time(b) - time(a))
}

const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd').replaceAll('Đ', 'D').toLowerCase()
export const matches = (name: string, wanted: string) => plain(name).includes(plain(wanted.trim()))

export function summaryOf(rooms: readonly Room[], now: number): { count: string; tone: Tone | null; badge: string } {
  const count = tr('{n} session', { n: rooms.length })
  const countOf = (tone: Tone) => rooms.filter(room => statusOf(room, now).tone === tone).length
  const [needing, working] = [countOf('needs'), countOf('works')]
  if (needing > 0) return { count, tone: 'needs', badge: tr('{n} cần bạn', { n: needing }) }

  return working > 0 ? { count, tone: 'works', badge: tr('{n} đang làm', { n: working }) } : { count, tone: null, badge: '' }
}

export const appOf = ({ app }: Room) => (app === 'codex' ? 'Codex' : 'Claude')
export const howOf = (room: Room) => tr('Bấm để mở trong {app}. Chuột phải để trang trí.', { app: appOf(room) })

// What a tooltip shows: see tips.ts. marks: the steps of a plan, one block each.
export type Tip = {
  title: string
  tone?: Tone
  state?: string
  marks?: Step['status'][]
  step?: string
  racks?: Room['racks']
  bars?: { name: string; used: number; more: string }[]
  note?: string
}

// What the sign leaves out.
export function tipOfRoom(room: Room, now: number, low = 0): Tip {
  const { tone, words, more } = statusOf(room, now)
  const left = lowOf(room, low)
  const notes = [...(left === null ? [] : [tr('Context còn {n}%. Khi hết, {app} tự nén hội thoại và quên bớt chi tiết. Nên chốt việc đang làm, hoặc mở session mới.', { n: left, app: appOf(room) })]), ...(room.isAway ? [tr('App đã tạm tắt session này. Nhắn tiếp là nó chạy lại.')] : [])]
  const { board, racks } = room
  const isOpen = board?.marks.some(mark => mark !== 'completed')

  return {
    title: room.name,
    tone,
    state: more ? `${words} · ${more}` : words,
    ...(board && { marks: board.marks, step: isOpen ? tr('Khâu {at}/{all}: {text}', { at: board.at, all: board.marks.length, text: board.text }) : board.text }),
    racks,
    ...(notes.length > 0 && { note: notes.join('\n') }),
  }
}

export const tipOfFigure = ({ name, act, left }: Figure): Tip => ({
  title: name,
  state: act.label,
  ...(left !== null && { bars: [{ name: tr('Context đã dùng'), used: 100 - left, more: '' }] }),
})

// waiting: the names of the sessions that need the person; met: how many of all characters they know.
export function tipOfSuite(id: 'director' | 'shop' | 'library', { waiting, coins, met, all }: { waiting: readonly string[]; coins: number; met: number; all: number }): Tip {
  if (id === 'shop') return { title: tr('Shop'), state: tr('Bạn có {n} xu', { n: coins }), note: tr('Bấm để mua đồ cho hội chợ, hoặc gọi pizza') }
  if (id === 'library') return { title: tr('Thư viện'), state: tr('Đã gặp {met}/{all} khách', { met, all }), note: tr('Bấm để mở sổ khách và lịch') }
  if (waiting.length === 0) return { title: tr('Phòng giám đốc'), state: tr('Chưa có session nào cần bạn'), note: tr('Bấm để đặt tên và chọn nhân vật của bạn') }

  return { title: tr('Phòng giám đốc'), tone: 'needs', state: tr('{n} session cần bạn', { n: waiting.length }), step: waiting.join('\n'), note: tr('Bấm để tới, bấm nữa để sang session kế. Chuột phải để đổi tên và nhân vật.') }
}

export function tipOfFiles(files: readonly FileCard[], stateOf: (file: FileCard) => FileState): Tip {
  const unseen = (['new', 'updated'] as const).map(state => ({ state, count: files.filter(file => stateOf(file) === state).length })).filter(({ count }) => count > 0)

  return {
    title: tr('{n} file', { n: files.length }),
    tone: unseen.length > 0 ? 'works' : 'rest',
    state: unseen.length > 0 ? unseen.map(({ state, count }) => `${count} ${tr(FILE_WORDS[state])}`).join(' · ') : tr('Đã mở hết'),
    step: tr('Mới nhất: {name}', { name: files[0]?.name ?? '' }),
    note: tr('Bấm để xem danh sách'),
  }
}

const LIMITS: Record<string, Text> = { five_hour: '5 giờ', seven_day: 'Tuần', spend_limit: 'Chi phí' }
export const limitName = (kind: string) => { const name = LIMITS[kind]; return name === undefined ? kind : tr(name) }

const DAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'] as const
const dayOf = (at: Date) => tr(DAYS[at.getDay()]!)
const clock = (at: Date) => `${at.getHours()}:${String(at.getMinutes()).padStart(2, '0')}`

const spanOf = (minutes: number) => (minutes < 60 ? tr('{n}p', { n: minutes }) : tr('{h}g{m}', { h: Math.floor(minutes / 60), m: String(minutes % 60).padStart(2, '0') }))

// On the board: how long until the limit starts again, or on which day when that is far off.
export function shortReset(resetsAt: number, now: number): string {
  const minutes = Math.max(0, Math.ceil((resetsAt - now) / MINUTE))
  if (minutes >= 24 * 60) return dayOf(new Date(resetsAt))

  return spanOf(minutes)
}

export function tipOfLimits(limits: readonly Limit[], title = tr('Hạn mức token của tài khoản')): Tip {
  if (limits.length === 0) return { title, note: tr('Chưa có số liệu, sẽ có sau lượt trả lời tới') }

  return {
    title,
    bars: limits.map(({ kind, used, resetsAt }) => {
      const at = resetsAt === null ? null : new Date(resetsAt)

      return { name: limitName(kind), used, more: at === null ? '' : tr('làm mới lúc {time} {day}', { time: clock(at), day: dayOf(at) }) }
    }),
  }
}

// What was done since midnight, in all sessions.
export type Today = { turns: number; files: number; ms: number; most: { name: string; ms: number } | null }
export function todayOf(work: readonly Work[], now: number): Today {
  const start = new Date(now).setHours(0, 0, 0, 0)
  const each = work.map(({ name, turns, files }) => {
    const own = turns.filter(([at]) => at >= start)

    return { name, turns: own.length, files: files.filter(at => at >= start).length, ms: own.reduce((sum, [, ms]) => sum + ms, 0) }
  })
  const sum = (part: 'turns' | 'files' | 'ms') => each.reduce((all, one) => all + one[part], 0)
  const [most] = each.filter(one => one.ms > 0).sort((a, b) => b.ms - a.ms)

  return { turns: sum('turns'), files: sum('files'), ms: sum('ms'), most: most === undefined ? null : { name: most.name, ms: most.ms } }
}

export function lengthOf(ms: number): string {
  const minutes = Math.round(ms / MINUTE)

  return spanOf(minutes)
}

export function tipOfBoard(limits: readonly Limit[], { turns, files, ms, most }: Today, title?: string): Tip {
  const tip = tipOfLimits(limits, title)
  const day = [tr('Hôm nay: {turns} lượt xong, {time} làm việc, {files} file', { turns, time: lengthOf(ms), files }), ...(most === null ? [] : [tr('Lâu nhất: {name}, {time}', { name: most.name, time: lengthOf(most.ms) })])].join('\n')

  return { ...tip, note: [tip.note, day].filter(Boolean).join('\n') }
}

// The colour of a gauge: green while there is room, then amber, then red.
export const gaugeColor = (used: number) => (used >= 90 ? '#ff6b57' : used >= 70 ? '#ffc24a' : '#5fe0a0')
