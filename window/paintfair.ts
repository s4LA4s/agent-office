import { Pix } from '../hooks/people/brush'
import { body, bust } from '../hooks/people/crowd'
import { speck } from '../hooks/people/kit'
import { RARE } from '../hooks/people/rare'
import { personOf } from '../hooks/people/roll'
import type { Person } from '../hooks/people/roll'
import { lookOf } from './acts'
import { BLOCKS } from './fair'
import type { Fair, Figure, Item, Part, Role } from './fair'
import * as art from './fairart'
import { once } from './fairart'
import type { Guest } from './guests'
import { beat, isBlinking, paintEmote, shadow, swayed } from './paint'
import type { Thing } from './paint'
import * as green from './parkart'
import { PARTS } from './parkwares'
import { paintCarousel, paintSwingers, paintWheel } from './rides'
import type { Placed } from './shop'
import { stamp, tile } from './stage'
import { WARES } from './wares'
import type { WareId } from './wares'
import { POD } from './world'

type Ctx = CanvasRenderingContext2D
type Beat = 0 | 1
const LAMPS = 0.7
const TAIL = 72

const canBooth = () => art.gameBooth().put(art.cans(), 10, 48)
// The clerk looks out of the window of the booth: only where its light is.
const [WINDOW, LIGHT] = [{ x: 18, y: 37, w: 40, h: 23 }, ['#e8b56c', '#c98d55']]
const donateBooth = () => {
  const booth = art.donateBooth()
  const clerk = bust(STAFF.clerk, 'happy')

  return booth.over(WINDOW.x, WINDOW.y, WINDOW.w, WINDOW.h, (color, x, y) => (LIGHT.includes(color) ? (clerk.get(x - 1, y - 27) ?? color) : color))
}

const STILL: Partial<Record<Part, () => Pix>> = {
  arch: art.arch, fishbooth: () => art.fishBooth(false), fishshut: () => art.fishBooth(true), snacks: art.snackStall, bunch: art.bunch, fruit: art.fruitCrate, crate: art.plainCrate, booth: art.gameBooth, canbooth: canBooth, tent: art.starTent, crystal: art.crystal,
  foodback: art.foodBack, food: art.foodFront, stage: art.stageBack, mic: art.micStand, trio: art.trio, donate: donateBooth, crates: art.crates, lampcrate: art.lampCrate, bigtop: art.bigTop, spread: art.spread, photo: art.photoBoard,
  parklamp: green.parkLamp, parkbench: green.parkBench, picket: green.picket, rail: green.rail, bush: () => green.bush('honey'), rosebush: () => green.bush('rose'), fir: green.fir, oak: green.oak, cherry: green.cherry,
  barrow: green.barrow, topiary: green.topiary, flowerbed: green.flowerBed, hamper: green.hamper, arbour: green.arbour, flowerrows: green.flowerRows, logpile: green.logPile, log: green.log, birdbath: green.birdBath,
}
// These have more steps than the blink of their lamps.
const MOVING: Partial<Record<Part, { steps: (step: number) => Pix; order: readonly number[]; seconds: number }>> = {
  striker: { steps: step => art.striker(step as 0 | 1 | 2), order: [0, 0, 0, 1, 2, 2, 1, 0, 0, 1, 1, 0], seconds: 0.3 },
  speaker: { steps: step => art.speaker(step as Beat), order: [0, 1], seconds: 0.25 },
  pond: { steps: step => art.duckPond(step as Beat), order: [0, 1], seconds: 0.9 },
}

const staff = (seed: number): Person => personOf(`nook${seed}`, { id: `g${seed}`, look: (String(seed).length + seed) % 9, tint: (seed * 37) % 97 })
const STAFF: Record<Role, Person> = { seller: staff(88), teller: RARE.find(one => one.id === 'wizard')!.person, cook: staff(68), singer: staff(35), clerk: staff(54), poser: staff(4) }

// The one with its lamps the other way is made of the first.
function pictureOf({ part, color }: Pick<Item, 'part' | 'color'>, step: number): Pix {
  const moving = MOVING[part]

  return once(`${part}/${color}/${step}`, () => (moving ? moving.steps(step) : part === 'table' ? art.table(color!) : part === 'stool' ? art.stool(color!) : step === 0 ? STILL[part]!() : art.blinked(pictureOf({ part, color }, 0))))
}
const wareOf = (id: WareId, step: number) => once(`ware/${id}/${step}`, () => WARES[id].picture(step))

const isMeadow = ({ blocks }: Fair, x: number, isAt: (y: number, high: number) => boolean) => blocks.some(one => one.x === x && BLOCKS[one.id].meadow !== undefined && isAt(one.y, BLOCKS[one.id].high))
const liesAt = (fair: Fair, x: number, y: number): green.Lies => ({ x: x - fair.left, y: y - fair.top, isBelow: y === fair.top || isMeadow(fair, x, (at, high) => at + high === y), isBeside: isMeadow(fair, x - POD, at => at === y) })
// The ground of a block, with its name and its left upper corner.
function landOf(fair: Fair, { id, x, y }: Fair['blocks'][number]): { name: string; make: () => Pix; x: number; y: number } {
  const { high, bends, pools, papers, meadow } = BLOCKS[id]
  if (meadow === undefined) return { name: `fair-land-${id}`, make: () => once(id, () => art.land(POD, high, bends, pools, papers)), x, y }
  const lies = liesAt(fair, x, y), name = `fair-land-${id}-${Object.values(lies).join()}`

  return { name, make: () => once(name, () => green.meadow(POD, high, bends, pools, meadow, lies)), x: x - (lies.isBeside ? 0 : green.RAGGED.side), y: y - (lies.isBelow ? 0 : green.RAGGED.top) }
}
// Makes the pictures one by one before they are seen: all at once, on the first way down, the window would stand still for half a second.
export function* preparing(fair: Fair): Generator<Pix> {
  for (const block of fair.blocks) yield landOf(fair, block).make()
  const kinds = new Map(fair.items.map(one => [`${one.part}/${one.color}`, one]))
  for (const item of kinds.values()) for (const step of new Set(MOVING[item.part]?.order ?? [0, 1])) yield pictureOf(item, step)
  for (const { id } of fair.wares) {
    if (id === 'wheel' || id === 'carousel') for (const [name, make] of PARTS[id]) yield once(name, make)
    else for (const step of new Set(WARES[id].order ?? [0, 1])) yield wareOf(id, step)
  }
}

function paintItem(ctx: Ctx, item: Fair['items'][number], time: number) {
  const { part, color, x, base, id } = item
  const moving = MOVING[part]
  const step = moving ? moving.order[Math.floor(time / moving.seconds) % moving.order.length]! : beat(time + x * 0.013, LAMPS) ? 0 : 1
  const pix = pictureOf(item, step)
  // Balloons sway a little.
  const by = (part === 'bunch' || part === 'trio') && beat(time, 0.9) ? 0.5 : 0
  swayed(id, time, () => stamp(ctx, `fair-${part}-${color}-${step}`, () => pix, x - pix.w / 4 + by, base - pix.h / 2))
}

const STEAM = { x: 15, up: 28, seconds: 0.45 }

function figureThing(ctx: Ctx, { role, x, y, hop = 0 }: Figure, time: number): Thing[] {
  if (role === 'clerk') return []
  const mood = isBlinking(time, x) ? 'asleep' : 'happy'
  const isUp = role === 'singer' && beat(time, 0.5)
  const load = role === 'seller' || isUp ? 'wide' : 'none'
  const up = hop + (role === 'singer' && beat(time, 0.25) ? 1 : 0)
  const things: Thing[] = [{ y, draw: () => {
    if (hop === 0) shadow(ctx, x, y, 12)
    stamp(ctx, `staff-${role}-${load}-${mood}`, () => body(STAFF[role], 0, load, mood), x - 18.5, y - 44 - up)
  } }]
  // The song has a pause now and then.
  if (role === 'singer' && time % 14 < 8) things.push({ y: y + 30, draw: () => paintEmote(ctx, 'music', x, y - 34) })

  return things
}

// The ball of the table tennis goes to and fro as long as two are there.
const RALLY = { reach: 24, over: -19, high: 7, seconds: 0.55 }
function rallyThings(ctx: Ctx, { wares }: Fair, guests: readonly Guest[], time: number): Thing[] {
  const table = wares.find(one => one.id === 'pingpong')
  const players = guests.filter(one => one.act?.prop === 'ware/pingpong' && one.act.place < 2)
  if (table === undefined || players.length < 2) return []
  const turn = Math.floor(time / RALLY.seconds)
  const way = (time % RALLY.seconds) / RALLY.seconds
  const at = turn % 2 === 0 ? way : 1 - way

  return [{ y: table.base + 0.5, draw: () => {
    ctx.fillStyle = '#fffbe8'
    ctx.fillRect(table.x + (at * 2 - 1) * RALLY.reach, table.base + RALLY.over - Math.sin(way * Math.PI) * RALLY.high, 1.5, 1.5)
  } }]
}

// Somebody has just come down on the trampoline: how high they are then.
const LOW = 3
function wareThings(ctx: Ctx, ware: Placed, guests: readonly Guest[], time: number): Thing[] {
  const { id, x, base, half, tall } = ware
  const { front, order = [0, 1], seconds = 0.6, behind = 0 } = WARES[id]
  const isDown = id === 'trampoline' && guests.some(({ act }) => act?.prop === 'ware/trampoline' && act.place < 2 && lookOf(act).hop < LOW)
  const now = isDown ? 1 : order[Math.floor((time + x * 0.01) / seconds) % order.length]!
  const show = (draw: () => void) => () => swayed(`ware/${id}`, time, draw)
  const whole = () => stamp(ctx, `ware-${id}-${now}`, () => wareOf(id, now), x - half, base - tall)
  if (id === 'wheel') return [{ y: base, draw: show(() => paintWheel(ctx, ware, guests, time)) }]
  if (id === 'carousel') return [{ y: base, draw: show(() => paintCarousel(ctx, ware, guests, time)) }]
  if (id === 'swing') return [{ y: base, draw: show(() => { whole(); paintSwingers(ctx, ware, guests, now) }) }]

  return [{ y: base - behind, draw: show(whole) }, ...(front ? [{ y: base, draw: show(() => stamp(ctx, `front-${id}-${now}`, () => front(now), x - half, base - tall)) }] : [])]
}

// The light of the fire on the grass round it.
const SHINE = [[44, 15], [32, 11], [20, 7]] as const
function paintShine(ctx: Ctx, { x, base }: Placed, time: number) {
  ctx.globalAlpha = beat(time, 0.4) ? 0.16 : 0.13
  for (const [rx, ry] of SHINE) stamp(ctx, `fair-shine-${rx}`, () => new Pix(rx * 4, ry * 4).oval(rx * 2, ry * 2, rx * 2, ry * 2, '#ffb45e'), x - rx, base - 4 - ry)
  ctx.globalAlpha = 1
}

// Small lights over the meadow: they come and go, and never fly far.
const FLIES = 7
function flyThings(ctx: Ctx, { blocks }: Fair, time: number, isSeen: (base: number, tall: number) => boolean): Thing[] {
  return blocks.filter(({ id }) => BLOCKS[id].meadow).flatMap(({ id, x, y }) => Array.from({ length: FLIES }, (_, i) => {
    const at = (seed: number) => speck(i, seed, id.length)
    const [left, top] = [x + 8 + at(1) * 156 + Math.sin(time * 0.31 + i * 2) * 9, y + 20 + at(2) * 160 + Math.sin(time * 0.47 + i * 3) * 6]
    const shine = Math.sin(time * (0.6 + at(3) * 0.5) + i * 1.7)

    return { y: top + 12, left, top, shine }
  })).filter(({ top, shine }) => shine > 0 && isSeen(top, 4)).map(({ y, left, top, shine }) => ({ y, draw: () => {
    ctx.fillStyle = `rgba(255,230,150,${(Math.min(1, shine * 2) * 0.22).toFixed(2)})`
    ctx.fillRect(Math.round(left * 2) / 2 - 1, Math.round(top * 2) / 2 - 1, 3, 3)
    ctx.fillStyle = `rgba(255,240,180,${Math.min(1, shine * 2).toFixed(2)})`
    ctx.fillRect(Math.round(left * 2) / 2, Math.round(top * 2) / 2, 1, 1)
  } }))
}

// What people can stand before and behind. top, bottom: how much of the office is seen. pointed: something of the shop with an arrow over it.
export function fairThings(ctx: Ctx, fair: Fair, guests: readonly Guest[], top: number, bottom: number, time: number, pointed: WareId | null = null): Thing[] {
  const isSeen = (base: number, tall: number) => base > top && base - tall < bottom
  const step: Beat = beat(time, 0.5) ? 0 : 1
  // Flat on the ground, under everybody.
  for (const { x, y } of fair.dances) if (isSeen(y + 30, 30)) stamp(ctx, `fair-dance-${step}`, () => art.danceFloor(step), x - 33.5, y)
  for (const ware of fair.wares) if (ware.id === 'campfire' && isSeen(ware.base + 12, 40)) paintShine(ctx, ware, time)
  const items = fair.items.filter(one => isSeen(one.base, one.tall + 6)).flatMap(item => {
    const things: Thing[] = [{ y: item.sort ?? item.base, draw: () => paintItem(ctx, item, time) }]
    const puff = (Math.floor(time / STEAM.seconds) % 3) as 0 | 1 | 2
    if (item.part === 'food') things.push({ y: item.base + 1, draw: () => stamp(ctx, `fair-steam-${puff}`, () => art.steam(puff), item.x - STEAM.x - 7.5, item.base - STEAM.up - 15) })

    return things
  })
  const wares = fair.wares.filter(one => isSeen(one.base, one.tall)).flatMap(ware => wareThings(ctx, ware, guests, time))
  const hangings = fair.hangings.filter(({ line }) => isSeen(Math.max(line[1], line[3]) + 26, 40)).map(({ id, line, n, first = 0, y, isFlags }) => {
    const at = art.cornerOf(line)
    const now: Beat = beat(time + y * 0.017, 1.1) ? 0 : 1

    return { y, draw: () => stamp(ctx, `fair-string-${id}-${isFlags ? 0 : now}`, () => (isFlags ? art.bunting(line, n) : art.lanterns(line, n, first, now)), at.x, at.y) }
  })

  const found = fair.wares.filter(one => one.id === pointed).map(({ x, base, tall }) => ({ y: Infinity, draw: () => stamp(ctx, 'fair-arrow', art.arrow, x - 9, base - tall - 21 + (beat(time, 0.35) ? 0 : 2)) }))

  return [...items, ...wares, ...found, ...hangings, ...fair.figures.filter(one => isSeen(one.y, 50)).flatMap(one => figureThing(ctx, one, time)), ...rallyThings(ctx, fair, guests, time), ...flyThings(ctx, fair, time, isSeen)]
}

// The ground, and what lies flat on it.
export function paintFairGround(ctx: Ctx, fair: Fair, from: number, to: number, top: number, bottom: number) {
  if (fair.top > bottom) return
  tile(ctx, 'fair-earth', art.earth, fair.top, from, to, Math.max(fair.top, top), bottom)
  const paintLand = (block: Fair['blocks'][number]) => {
    const { name, make, x, y } = landOf(fair, block)
    const { high, bends, meadow } = BLOCKS[block.id]
    const low = block.y + high
    if (y < bottom && low > top) stamp(ctx, name, make, x, y)
    if (fair.blocks.some(one => one.x === block.x && one.y === low)) return
    // Below the last block of a column its path goes on as far as one can see.
    const on = bends.slice(-1).map(([, at]) => [0, at] as const)
    for (let at = low; at < bottom; at += TAIL) stamp(ctx, `fair-tail-${block.id}`, () => (meadow ? green.meadow(POD, TAIL, on, [], {}, { ...liesAt(fair, block.x, low), isBeside: false }) : art.land(POD, TAIL, on, [], [])), block.x - (meadow ? green.RAGGED.side : 0), at)
  }
  // The edges of a meadow lie on the ground beside it.
  const isGreen = ({ id }: Fair['blocks'][number]) => BLOCKS[id].meadow !== undefined
  fair.blocks.filter(one => !isGreen(one)).forEach(paintLand)
  fair.blocks.filter(isGreen).forEach(paintLand)
  tile(ctx, 'fair-sill', art.sill, fair.top - 1, from, to, fair.top - 1, fair.top + 2)
  for (const { x, y, cloth } of fair.mats) cloth ? stamp(ctx, 'fair-cloth', green.checkCloth, x - 29, y) : stamp(ctx, 'fair-mat', art.mat, x - 37, y)
  for (const { x, base, half, deep, foot = half } of [...fair.items, ...fair.wares.map(one => ({ ...one, deep: 1, foot: WARES[one.id].foot }))]) if (deep !== undefined) shadow(ctx, x, base, foot * 2 - 4)
}
