import { RARE } from '../hooks/people/rare'
import type { Common } from '../hooks/people/roll'
import type { Work } from '../types'
import type { EventKind } from './events'
import { WARES } from './wares'
import type { WareId } from './wares'
import type { Text } from '../hooks/tongue'

// ---- the balance of the game. All numbers are here.
// A turn that ends well brings `turn` coins and one more for each minute of work, but never more than `most`.
export const PAY = { start: 100, turn: 10, minute: 1, most: 40, met: 10, rare: 100 }
export const GOODS: readonly { id: WareId; name: Text; price: number; about: Text }[] = [
  { id: 'lava', name: 'Đèn dung nham', price: 120, about: 'Khách đứng ngắm rồi nảy ra ý tưởng' },
  { id: 'gumball', name: 'Máy kẹo', price: 180, about: 'Ai đi ngang cũng xin một viên' },
  { id: 'cattree', name: 'Nhà cây cho mèo', price: 250, about: 'Mèo có chỗ ngủ trưa' },
  { id: 'fish', name: 'Bể cá', price: 300, about: 'Chỗ để thư giãn' },
  { id: 'bag', name: 'Bao cát', price: 350, about: 'Xả giận sau khi test lỗi' },
  { id: 'icecream', name: 'Xe kem', price: 380, about: 'Ba vị, hết vani rồi' },
  { id: 'popcorn', name: 'Xe bỏng ngô', price: 400, about: 'Thơm cả sảnh' },
  { id: 'campfire', name: 'Lửa trại', price: 450, about: 'Nướng kẹo dẻo' },
  { id: 'telescope', name: 'Kính thiên văn', price: 500, about: 'Tìm lỗi trên mặt trăng' },
  { id: 'jukebox', name: 'Máy nghe nhạc', price: 600, about: 'Khách nhảy trước máy' },
  { id: 'photobooth', name: 'Buồng chụp ảnh', price: 650, about: 'Bốn kiểu mặt xấu' },
  { id: 'swing', name: 'Xích đu', price: 700, about: 'Hai người đu đưa' },
  { id: 'claw', name: 'Máy gắp thú', price: 800, about: 'Suýt được rồi' },
  { id: 'trampoline', name: 'Bạt nhún', price: 850, about: 'Nhảy cao tới nóc lều' },
  { id: 'koi', name: 'Hồ cá koi', price: 900, about: 'Khách ngồi cho cá ăn' },
  { id: 'pingpong', name: 'Bàn bóng bàn', price: 1000, about: 'Hai người chơi' },
  { id: 'dancepad', name: 'Máy nhảy', price: 1100, about: 'Trái, phải, lên, xuống' },
  { id: 'piano', name: 'Đàn piano', price: 1200, about: 'Có khách biết đàn thật' },
  { id: 'ballpit', name: 'Bể bóng', price: 1500, about: 'Nhảy vào nghịch' },
  { id: 'pool', name: 'Bàn bi-a', price: 1800, about: 'Hai người chơi' },
  { id: 'carousel', name: 'Ngựa gỗ', price: 2400, about: 'Quay mãi không chóng mặt' },
  { id: 'wheel', name: 'Vòng quay', price: 3000, about: 'Ngắm cả hội chợ từ trên cao' },
  { id: 'statue', name: 'Tượng robot vàng', price: 4000, about: 'Để khoe' },
]
export const TREATS: readonly { id: EventKind; name: Text; price: number }[] = [
  { id: 'blackout', name: 'Cúp điện', price: 10 },
  { id: 'mouse', name: 'Thả chuột', price: 15 },
  { id: 'boss', name: 'Đi kiểm tra', price: 20 },
  { id: 'conga', name: 'Rồng rắn', price: 30 },
  { id: 'penguins', name: 'Đoàn cánh cụt', price: 35 },
  { id: 'pizza', name: 'Gọi pizza', price: 40 },
  { id: 'lion', name: 'Múa lân', price: 45 },
  { id: 'fireworks', name: 'Bắn pháo hoa', price: 50 },
  { id: 'ufo', name: 'Gọi UFO', price: 60 },
]

// paid: the turns that brought coins already, by the time they ended; stored: goods that are not on show; met: how often each character was met.
export type Purse = { coins: number; paid: number[]; owned: WareId[]; stored: WareId[]; met: Record<string, number> }
const DAY_MS = 24 * 60 * 60_000

export function readPurse(text: string | null): Purse {
  let kept: Partial<Purse> = {}
  try {
    kept = JSON.parse(text ?? '{}') ?? {}
  } catch {
    // Nothing that can be read was kept.
  }
  const wares = (value: unknown) => (Array.isArray(value) ? [...new Set(value.filter((id): id is WareId => id in WARES))] : [])

  return {
    coins: typeof kept.coins === 'number' && kept.coins >= 0 ? Math.floor(kept.coins) : PAY.start,
    paid: Array.isArray(kept.paid) ? kept.paid.filter(at => typeof at === 'number') : [],
    owned: wares(kept.owned), stored: wares(kept.stored),
    met: Object.fromEntries(Object.entries(kept.met ?? {}).filter(([, times]) => typeof times === 'number')),
  }
}

// Each turn is paid once, also when the window opens late or loads again. won: what came in now, by session.
export function payFor(purse: Purse, work: readonly Work[], now: number): { purse: Purse; won: { name: string; coins: number }[] } {
  const paid = new Set(purse.paid)
  const won = work.flatMap(({ name, turns }) => {
    const fresh = turns.filter(([at]) => !paid.has(at) && now - at < DAY_MS)
    for (const [at] of fresh) paid.add(at)
    const coins = fresh.reduce((sum, [, ms]) => sum + Math.min(PAY.most, PAY.turn + PAY.minute * Math.floor(ms / 60_000)), 0)

    return coins > 0 ? [{ name, coins }] : []
  })
  if (won.length === 0) return { purse, won }

  return { won, purse: { ...purse, coins: purse.coins + won.reduce((sum, { coins }) => sum + coins, 0), paid: [...paid].filter(at => now - at < 2 * DAY_MS) } }
}

export const priceOf = (id: WareId) => GOODS.find(one => one.id === id)!.price
export const buy = (purse: Purse, id: WareId): Purse | null => (purse.owned.includes(id) || purse.coins < priceOf(id) ? null : { ...purse, coins: purse.coins - priceOf(id), owned: [...purse.owned, id] })
export const spend = (purse: Purse, price: number): Purse | null => (purse.coins < price ? null : { ...purse, coins: purse.coins - price })
export const store = (purse: Purse, id: WareId): Purse => ({ ...purse, stored: purse.stored.includes(id) ? purse.stored.filter(one => one !== id) : [...purse.stored, id] })

// Something of the shop that is on show, at its home in the fair: see fair.ts.
export type Placed = { id: WareId; x: number; base: number; half: number; tall: number }

// ---- the book of everybody who can be met.
const KINDS: Record<Common, Text> = {
  small: 'Dân văn phòng', tall: 'Người cao', wide: 'Người tròn', kid: 'Nhóc', box: 'Robot hộp', dome: 'Robot vòm', column: 'Robot cột', tv: 'Robot tivi', cat: 'Mèo', dog: 'Chó', bear: 'Gấu', rabbit: 'Thỏ', frog: 'Ếch', bird: 'Chim',
  octopus: 'Bạch tuộc', elephant: 'Voi', dino: 'Khủng long', mushroom: 'Nấm', cactus: 'Xương rồng',
  penguin: 'Cánh cụt', fox: 'Cáo', pig: 'Heo', capybara: 'Capybara', shark: 'Cá mập', axolotl: 'Kỳ nhông', toaster: 'Máy nướng bánh', teapot: 'Ấm trà',
}
const WHEN = { any: 'Hiếm', night: 'Chỉ ban đêm', noel: 'Chỉ dịp Noel', tet: 'Chỉ dịp Tết', halloween: 'Chỉ dịp Halloween', trungthu: 'Chỉ dịp Trung thu', valentine: 'Chỉ dịp Valentine' } as const
export type Entry = { id: string; name: Text; isRare: boolean; hint: Text }
export const BOOK: readonly Entry[] = [...Object.entries(KINDS).map(([id, name]) => ({ id, name, isRare: false, hint: 'Khách thường' as const })), ...RARE.map(({ id, name, when }) => ({ id, name, isRare: true, hint: WHEN[when] }))]

// The first time brings coins.
export function meet(purse: Purse, id: string): { purse: Purse; entry: Entry; coins: number } | null {
  const entry = BOOK.find(one => one.id === id)
  if (entry === undefined) return null
  const coins = (purse.met[id] ?? 0) > 0 ? 0 : entry.isRare ? PAY.rare : PAY.met

  return { entry, coins, purse: { ...purse, coins: purse.coins + coins, met: { ...purse.met, [id]: (purse.met[id] ?? 0) + 1 } } }
}
