import { LOOK } from '../hooks/rooms'

export const SILENT_MS = 60_000
// The first build whose data this page can still draw.
export const OLDEST = 22

export type Heard = { look: number; at: number }

// What to do with data that a session wrote. A session takes a new build only when its next turn ends,
// so for a while the data may come from an older build than the page, or from both in turn.
export function readingOf(look: number, last: Heard, now: number): 'reload' | 'skip' | 'old' | 'draw' {
  if (look > LOOK) return 'reload'
  if (look < last.look && now - last.at < SILENT_MS) return 'skip'

  return look < OLDEST ? 'old' : 'draw'
}
