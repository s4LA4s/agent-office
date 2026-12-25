import type { Text } from '../hooks/tongue'

export type Key = 'done' | 'open' | 'sound' | 'party' | 'wild' | 'events' | 'guests' | 'talk' | 'sky' | 'season' | 'board' | 'pace' | 'lang' | 'auto' | 'codex' | 'context' | 'news' | 'notify'
// isShared: the sessions or the helper need it too, so it also goes into the settings file (hooks/settings.ts, frame.ps1).
export type Option = { key: Key; name: Text; choices: readonly (readonly [value: number, words: Text])[]; usual: number; isShared?: boolean }
const OFF_ON = [[0, 'Tắt'], [1, 'Bật']] as const

// The options stand behind tabs, a few on each: all at once would be too many to find one. The first tab also has the place of the window.
export const OPTIONS: readonly { id: string; name: Text; options: readonly Option[] }[] = [
  { id: 'window', name: 'Cửa sổ', options: [
    { key: 'pace', name: 'Chuyển động', choices: [[0, 'Tiết kiệm'], [1, 'Tự động'], [2, 'Mượt nhất']], usual: 1 },
  ] },
  { id: 'guests', name: 'Khách', options: [
    { key: 'guests', name: 'Khách đi dạo', choices: [[0, 'Không'], [1, 'Ít'], [2, 'Vừa'], [3, 'Đông']], usual: 2 },
    { key: 'talk', name: 'Khách trò chuyện', choices: [[0, 'Tắt'], [1, 'Thỉnh thoảng'], [2, 'Nhiều']], usual: 1 },
    { key: 'wild', name: 'Khách nghịch nhau', choices: OFF_ON, usual: 1 },
    { key: 'events', name: 'Chuyện bất ngờ', choices: [[0, 'Tắt'], [1, 'Thỉnh thoảng'], [2, 'Nhiều']], usual: 1 },
  ] },
  { id: 'scene', name: 'Cảnh', options: [
    { key: 'sky', name: 'Ngoài cửa sổ', choices: [[0, 'Theo giờ thật'], [1, 'Luôn là ngày']], usual: 0 },
    { key: 'season', name: 'Trang trí mùa', choices: [[0, 'Tự động'], [1, 'Tắt'], [2, 'Noel'], [3, 'Tết'], [4, 'Halloween'], [5, 'Trung thu'], [6, 'Valentine']], usual: 0 },
    { key: 'board', name: 'Bảng trên tường', choices: [[0, 'Luân phiên'], [1, 'Hạn mức'], [2, 'Hôm nay']], usual: 0 },
    { key: 'party', name: 'Tiệc khi xong', choices: OFF_ON, usual: 1 },
  ] },
  { id: 'general', name: 'Chung', options: [
    { key: 'lang', name: 'Ngôn ngữ', choices: [[0, 'Tiếng Việt'], [1, 'English']], usual: 0, isShared: true },
    { key: 'auto', name: 'Tự mở cùng Claude', choices: OFF_ON, usual: 0, isShared: true },
    { key: 'codex', name: 'Phòng Codex', choices: OFF_ON, usual: 1, isShared: true },
    { key: 'sound', name: 'Âm báo', choices: OFF_ON, usual: 1, isShared: true },
    { key: 'notify', name: 'Thông báo Windows', choices: [[0, 'Tắt'], [1, 'Nhắc lại'], [2, 'Báo ngay']], usual: 1, isShared: true },
    { key: 'context', name: 'Báo hết context', choices: [[0, 'Tắt'], [10, 'Khi còn 10%'], [15, 'Khi còn 15%'], [25, 'Khi còn 25%']], usual: 15 },
    { key: 'done', name: 'Phòng đã xong', choices: [[1, 'Giữ 1 giờ'], [4, 'Giữ 4 giờ'], [12, 'Giữ 12 giờ'], [24, 'Giữ 1 ngày'], [72, 'Giữ 3 ngày'], [168, 'Giữ 7 ngày']], usual: 24, isShared: true },
    { key: 'open', name: 'Phòng còn việc', choices: [[24, 'Giữ 1 ngày'], [72, 'Giữ 3 ngày'], [168, 'Giữ 7 ngày']], usual: 72, isShared: true },
    { key: 'news', name: 'Báo có bản mới', choices: OFF_ON, usual: 0 },
  ] },
]
const ALL = OPTIONS.flatMap(({ options }) => options)
export type Chosen = Record<Key, number>

// Pictures a second. Each one costs the same, whatever is in it. The office by itself needs fewer than something that follows the hand.
const PACES = [{ calm: 12, lively: 20 }, { calm: 20, lively: 30 }, { calm: 30, lively: 30 }] as const
export const paceOf = (chosen: number, isLively: boolean): number => PACES[chosen]![isLively ? 'lively' : 'calm']

// What is not one of the choices any more falls back to the usual one.
export function readChosen(text: string | null): Chosen {
  let kept: Record<string, unknown> = {}
  try {
    kept = JSON.parse(text ?? '{}') ?? {}
  } catch {
    // Nothing that can be read was kept.
  }

  return Object.fromEntries(ALL.map(({ key, choices, usual }) => [key, choices.some(([value]) => value === kept[key]) ? kept[key] : usual])) as Chosen
}

// The choice beside the present one, or the same at the end of the list.
export function beside({ choices }: Option, value: number, by: 1 | -1): number {
  const at = choices.findIndex(([one]) => one === value)

  return (choices[at + by] ?? choices[at])![0]
}
