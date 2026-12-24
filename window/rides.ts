// The things of the park that carry people: a wheel, a carousel and a swing. The first two are made of layers, and whoever rides is between them.
import { body, bust, knees } from '../hooks/people/crowd'
import type { Guest } from './guests'
import { CABIN, HORSE, SWAY, WHEEL, cabinsAt, horseOf, horsesAt, manned, part, rimCorner, roofAt, spokesAt } from './parkwares'
import type { Mount } from './parkwares'
import { guestOf } from './scene'
import type { Placed } from './shop'
import { stamp } from './stage'
import { TURNS, isCarried } from './uses'

type Ctx = CanvasRenderingContext2D

// ---- who rides where

const taken = new Map<string, number>()
// Each gets the free place that is nearest when they come, and keeps it to the end. far: how far each place is from where one gets in.
function placed(thing: string, guests: readonly Guest[], far: readonly number[]): Map<number, Guest> {
  const riders = guests.filter(one => one.act?.prop === thing && isCarried(one.act))
  const isHere = (key: string) => key.startsWith(`${thing} `)
  for (const key of taken.keys()) if (isHere(key) && !riders.some(one => key === `${thing} ${one.id}`)) taken.delete(key)
  for (const { id } of riders) {
    if (taken.has(`${thing} ${id}`)) continue
    const used = [...taken].filter(([key]) => isHere(key)).map(([, n]) => n)
    const free = far.map((_, n) => n).filter(n => !used.includes(n)).sort((a, b) => far[a]! - far[b]!)
    if (free[0] !== undefined) taken.set(`${thing} ${id}`, free[0])
  }

  return new Map(riders.flatMap(one => { const n = taken.get(`${thing} ${one.id}`); return n === undefined ? [] : [[n, one] as const] }))
}

// ---- on the ground of the fair. x: the middle of the thing, base: the floor under it.

type Corner = { ctx: Ctx; left: number; top: number }
const cornerOf = (ctx: Ctx, { x, half, base, tall }: Placed): Corner => ({ ctx, left: x - half, top: base - tall })
// x, y: in dots of the whole picture.
const show = ({ ctx, left, top }: Corner, name: string, x: number, y: number, isFlipped = false) => stamp(ctx, name, () => part(name), left + x / 2, top + y / 2, isFlipped)

export function paintWheel(ctx: Ctx, ware: Placed, guests: readonly Guest[], time: number) {
  const at = cornerOf(ctx, ware), turn = time / TURNS.wheel
  const cabins = cabinsAt(turn)
  const riders = placed('ware/wheel', guests, cabins.map(({ y }) => -y))
  show(at, 'wheel-legs', 0, 0)
  show(at, `wheel-rim-${spokesAt(turn)}`, WHEEL.cx - rimCorner, WHEEL.cy - rimCorner)
  show(at, 'wheel-hub', WHEEL.cx - 18, WHEEL.cy - 18)
  show(at, 'wheel-gate', 0, 0)
  for (const { n, x, y } of cabins) {
    const rider = riders.get(n), spot = [x - CABIN.w / 2, y - CABIN.pin] as const
    if (rider === undefined) show(at, `cabin-${n}`, ...spot)
    else stamp(ctx, `cabin-${n}-${rider.id}`, () => manned(n, bust(guestOf(rider), 'happy')), at.left + spot[0] / 2, at.top + spot[1] / 2)
  }
}

export function paintCarousel(ctx: Ctx, ware: Placed, guests: readonly Guest[], time: number) {
  const at = cornerOf(ctx, ware), turn = time / TURNS.carousel, step = roofAt(turn)
  const horses = horsesAt(turn)
  const riders = placed('ware/carousel', guests, [...horses].sort((a, b) => a.n - b.n).map(({ floor }) => -floor))
  const mount = (one: Mount) => {
    const rider = riders.get(one.n), name = horseOf(one), { w } = part(name)
    show(at, 'carousel-pole', one.x - 2, one.floor - 84)
    // The horse hides the legs.
    if (rider !== undefined) stamp(ctx, `${rider.id}-body-0-none-happy`, () => body(guestOf(rider), 0, 'none', 'happy'), at.left + one.x / 2 - 18.5, at.top + (one.y - HORSE.h + HORSE.back) / 2 - 36, one.isLeft)
    show(at, name, one.x - w / 2, one.y - HORSE.h, one.isLeft)
  }
  show(at, 'carousel-floor', 0, 0)
  horses.filter(one => one.isLeft).forEach(mount)
  show(at, `carousel-column-${step}`, 0, 0)
  horses.filter(one => !one.isLeft).forEach(mount)
  show(at, `carousel-roof-${step}`, 0, 0)
}

const BENCH = { apart: 9, up: 3 }
// Who sits on the swing goes to and fro with it. step: that of its picture.
export function paintSwingers(ctx: Ctx, { x, base }: Placed, guests: readonly Guest[], step: number) {
  for (const guest of guests.filter(one => one.act?.prop === 'ware/swing' && isCarried(one.act))) {
    const at = x + (guest.act!.place === 0 ? -1 : 1) * BENCH.apart + SWAY[step]! / 2, person = guestOf(guest)
    stamp(ctx, `${guest.id}-bust-happy`, () => bust(person, 'happy'), at - 18.5, base - BENCH.up - 28.5)
    stamp(ctx, `${guest.id}-knees`, () => knees(person), at - 10, base - BENCH.up - 12.5)
  }
}
