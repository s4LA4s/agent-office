import { dayOf, sumsOf, weeksOf } from './days'
import type { Day, Days } from './days'
import { make } from './dom'
import { explain } from './tips'
import { lengthOf } from './words'
import { spoken, tr } from '../hooks/tongue'

const WEEKS = 17
const say = (date: Date, how: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(spoken() === 'en' ? 'en-GB' : 'vi-VN', how).format(date)
const SHORT = { day: 'numeric', month: 'numeric' } as const
// T2 in Vietnamese, Mon in English.
const weekdayOf = (date: Date) => say(date, { weekday: spoken() === 'en' ? 'short' : 'narrow' })

// The calendar of what was done: a square for each day, a column for each week.
export function newCalendar(root: HTMLElement) {
  let drawn = ''

  function square({ date, turns, ms, level, isAhead }: Day, today: string): HTMLElement {
    const node = make('i', isAhead ? 'is-ahead' : `is-${level}`)
    if (isAhead) return node
    if (dayOf(date) === today) node.classList.add('is-today')
    const day = say(date, { weekday: 'long', ...SHORT })
    const words = turns === 0 ? tr('{day}: không có việc nào', { day }) : tr('{day}: {turns} lượt xong, {time} làm việc', { day, turns, time: lengthOf(ms) })
    node.setAttribute('role', 'img')
    node.setAttribute('aria-label', words)
    explain(node, () => ({ title: words }))

    return node
  }

  return {
    draw(all: Days, now: number) {
      const today = dayOf(new Date(now))
      const key = JSON.stringify([all.days, today])
      if (key === drawn) return
      drawn = key
      const weeks = weeksOf(all, now, WEEKS)
      const { week, best, run, since } = sumsOf(all, now)
      const [months, days, squares, scale, sums] = [make('div', 'months'), make('div', 'weekdays'), make('div', 'squares'), make('p', 'scale'), make('dl')]
      // A month stands over its first whole week.
      weeks.forEach(([first], i) => {
        const isNew = i === 0 ? first!.date.getDate() < 15 : first!.date.getMonth() !== weeks[i - 1]![0]!.date.getMonth()
        months.append(make('span', '', isNew ? say(first!.date, { month: 'short' }) : ''))
      })
      for (const [i, { date }] of weeks[0]!.entries()) days.append(make('span', '', i % 2 === 0 ? weekdayOf(date) : ''))
      squares.append(...weeks.flat().map(one => square(one, today)))
      scale.append(tr('Ít hơn'), ...[0, 1, 2, 3, 4].map(level => make('i', `is-${level}`)), tr('Nhiều hơn'))
      const rows: [string, string][] = [
        [tr('Tuần này'), tr('{turns} lượt xong · {time}', { turns: week.turns, time: lengthOf(week.ms) })],
        [tr('Ngày nhiều nhất'), best === null ? '–' : `${say(best.date, SHORT)} · ${lengthOf(best.ms)}`],
        [tr('Chuỗi ngày dài nhất'), tr('{n} ngày', { n: run })],
      ]
      for (const [name, value] of rows) sums.append(make('dt', '', name), make('dd', '', value))
      const calendar = make('div', 'calendar')
      calendar.append(months, days, squares)
      root.replaceChildren(make('h3', '', tr('{n} tuần gần đây', { n: WEEKS })), calendar, scale, sums, ...(since === null ? [] : [make('small', '', tr('Lịch ghi từ ngày {day}. Giờ của các session chạy cùng lúc được cộng lại.', { day: say(since, SHORT) }))]))
    },
  }
}
