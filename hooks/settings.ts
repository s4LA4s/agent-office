// What the person chose in the window for all sessions. The window's helper writes it to one file, and every session reads it there.
export type Look = { tint: number | null; kit: number | null }
// done, open: for how many hours a room stays after the last work of its session, when that is finished and when work is left.
// lang: 0 Vietnamese, 1 English. auto: whether the office opens by itself with the app.
export type Settings = { done: number; open: number; lang: 0 | 1; auto: boolean; looks: Record<string, Look> }
export const DEFAULTS: Settings = { done: 24, open: 72, lang: 0, auto: false, looks: {} }

export const LONGEST_HOURS = 7 * 24
const KITS = 16
const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const hours = (value: unknown, usual: number) => (typeof value === 'number' && value > 0 && value <= LONGEST_HOURS ? value : usual)
const whole = (value: unknown, limit: number) => (typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < limit ? value : null)

export function readSettings(text: string): Settings {
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch {
    return DEFAULTS
  }
  if (!isObject(value)) return DEFAULTS
  const looks = Object.entries(isObject(value.looks) ? value.looks : {}).map(([id, look]) => [id, isObject(look) ? { tint: whole(look.tint, 10_000), kit: whole(look.kit, KITS) } : { tint: null, kit: null }] as const)

  return { done: hours(value.done, DEFAULTS.done), open: hours(value.open, DEFAULTS.open), lang: value.lang === 1 ? 1 : 0, auto: value.auto === 1, looks: Object.fromEntries(looks) }
}
