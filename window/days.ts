import type { Work } from '../types'

// What was done on each day, for the calendar. The sessions tell only of the last week, so the window counts on by itself.
// days: how many turns ended well on that day, and how long they took together; counted: the turns of the last week that are in it already, by when they ended.
export type Days = { days: Record<string, readonly [turns: number, ms: number]>; counted: readonly number[] }
export type Day = { day: string; date: Date; turns: number; ms: number; level: 0 | 1 | 2 | 3 | 4; isAhead: boolean }

const DAY_MS = 24 * 60 * 60_000
const COUNTED_MS = 8 * DAY_MS
const KEPT = 400

export const dayOf = (date: Date) => [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(part => String(part).padStart(2, '0')).join('-')
// By the calendar and not by hours: a day can have 23 or 25 of them.
const onward = (date: Date, by: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + by)
const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value >= 0

export function readDays(text: string | null): Days {
  try {
    const { days = {}, counted = [] } = JSON.parse(text ?? '{}') ?? {}

    return {
      days: Object.fromEntries(Object.entries(days).filter((one): one is [string, [number, number]] => /^\d{4}-\d\d-\d\d$/.test(one[0]) && Array.isArray(one[1]) && one[1].length === 2 && one[1].every(isNumber))),
      counted: Array.isArray(counted) ? counted.filter(isNumber) : [],
    }
  } catch {
    return { days: {}, counted: [] }
  }
}

// Each turn counts once, on the day on which it ended. The same days come back when nothing is new.
export function countedOn(before: Days, work: readonly Work[], now: number): Days {
  const seen = new Set(before.counted)
  const fresh = work.flatMap(({ turns }) => turns).filter(([at]) => !seen.has(at) && now - at < COUNTED_MS)
  if (fresh.length === 0) return before
  const days = { ...before.days }
  for (const [at, ms] of fresh) {
    if (seen.has(at)) continue
    seen.add(at)
    const day = dayOf(new Date(at))
    const [turns, all] = days[day] ?? [0, 0]
    days[day] = [turns + 1, all + ms]
  }

  return { days: Object.fromEntries(Object.entries(days).sort(([a], [b]) => (a < b ? -1 : 1)).slice(-KEPT)), counted: [...seen].filter(at => now - at < COUNTED_MS) }
}

const monday = (date: Date) => onward(date, -((date.getDay() + 6) % 7))

// The last weeks, each from Monday to Sunday. The colour of a day tells how it stands to the longest one of them.
export function weeksOf({ days }: Days, now: number, count: number): Day[][] {
  const today = onward(new Date(now), 0)
  const first = onward(monday(today), -7 * (count - 1))
  const all = Array.from({ length: count * 7 }, (_, i) => {
    const date = onward(first, i)
    const [turns, ms] = days[dayOf(date)] ?? [0, 0]

    return { day: dayOf(date), date, turns, ms, isAhead: date > today }
  })
  const most = Math.max(1, ...all.map(({ ms }) => ms))

  return Array.from({ length: count }, (_, i) => all.slice(i * 7, i * 7 + 7).map(one => ({ ...one, level: (one.turns === 0 ? 0 : Math.max(1, Math.ceil((one.ms / most) * 4))) as Day['level'] })))
}

export type Sums = { week: { turns: number; ms: number }; best: { date: Date; ms: number } | null; run: number; since: Date | null }
export function sumsOf(all: Days, now: number): Sums {
  const list = Object.entries(all.days).filter(([, [turns]]) => turns > 0).map(([day, [turns, ms]]) => ({ day, date: new Date(`${day}T00:00`), turns, ms }))
  const [week = []] = weeksOf(all, now, 1)
  let [run, longest, before] = [0, 0, '']
  for (const { day, date } of list) {
    run = dayOf(onward(date, -1)) === before ? run + 1 : 1
    longest = Math.max(longest, run)
    before = day
  }
  const best = list.reduce<(typeof list)[number] | null>((most, one) => (most === null || one.ms > most.ms ? one : most), null)

  return { week: { turns: week.reduce((sum, one) => sum + one.turns, 0), ms: week.reduce((sum, one) => sum + one.ms, 0) }, best: best && { date: best.date, ms: best.ms }, run: longest, since: list[0]?.date ?? null }
}
