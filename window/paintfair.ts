import type { Pix } from '../hooks/people/brush'
import { body, bust } from '../hooks/people/crowd'
import { RARE } from '../hooks/people/rare'
import { personOf } from '../hooks/people/roll'
import type { Person } from '../hooks/people/roll'
import { BLOCKS } from './fair'
import type { BlockId, Fair, Figure, Item, Part, Role } from './fair'
import * as art from './fairart'
import type { Guest } from './guests'
import { beat, isBlinking, paintEmote, shadow, swayed } from './paint'
import type { Thing } from './paint'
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
}
// These have more steps than the blink of their lamps.
const MOVING: Partial<Record<Part, { steps: (step: number) => Pix; order: readonly number[]; seconds: number }>> = {
  striker: { steps: step => art.striker(step as 0 | 1 | 2), order: [0, 0, 0, 1, 2, 2, 1, 0, 0, 1, 1, 0], seconds: 0.3 },
  speaker: { steps: step => art.speaker(step as Beat), order: [0, 1], seconds: 0.25 },
  pond: { steps: step => art.duckPond(step as Beat), order: [0, 1], seconds: 0.9 },
}

const staff = (seed: number): Person => personOf(`nook${seed}`, { id: `g${seed}`, look: (String(seed).length + seed) % 9, tint: (seed * 37) % 97 })
const STAFF: Record<Role, Person> = { seller: staff(88), teller: RARE.find(one => one.id === 'wizard')!.person, cook: staff(68), singer: staff(35), clerk: staff(54), poser: staff(4) }

// Each picture is made once. The one with its lamps the other way is made of the first.
const made = new Map<string, Pix>()
function pictureOf(item: Item, step: number): Pix {
  const { part, color } = item
  const name = `${part}/${color}/${step}`
  const known = made.get(name)
  if (known !== undefined) return known
  const moving = MOVING[part]
  const pix = moving ? moving.steps(step) : part === 'table' ? art.table(color!) : part === 'stool' ? art.stool(color!) : step === 0 ? STILL[part]!() : art.blinked(pictureOf(item, 0))
  made.set(name, pix)

  return pix
}

function landOf(id: BlockId): Pix {
  const { high, bends, pools, papers } = BLOCKS[id]
  const land = made.get(id) ?? art.land(POD, high, bends, pools, papers)
  made.set(id, land)

  return land
}
// Makes the pictures one by one before they are seen: all at once, on the first way down, the window would stand still for half a second.
export function* preparing({ blocks, items }: Fair): Generator<Pix> {
  for (const { id } of blocks) yield landOf(id)
  for (const item of items) for (const step of [0, 1]) yield pictureOf(item, step)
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

// What people can stand before and behind. top, bottom: how much of the office is seen. pointed: something of the shop with an arrow over it.
export function fairThings(ctx: Ctx, fair: Fair, guests: readonly Guest[], top: number, bottom: number, time: number, pointed: WareId | null = null): Thing[] {
  const isSeen = (base: number, tall: number) => base > top && base - tall < bottom
  const step: Beat = beat(time, 0.5) ? 0 : 1
  // Flat on the ground, under everybody.
  for (const { x, y } of fair.dances) if (isSeen(y + 30, 30)) stamp(ctx, `fair-dance-${step}`, () => art.danceFloor(step), x - 33.5, y)
  const items = fair.items.filter(one => isSeen(one.base, one.tall + 6)).flatMap(item => {
    const things: Thing[] = [{ y: item.sort ?? item.base, draw: () => paintItem(ctx, item, time) }]
    const puff = (Math.floor(time / STEAM.seconds) % 3) as 0 | 1 | 2
    if (item.part === 'food') things.push({ y: item.base + 1, draw: () => stamp(ctx, `fair-steam-${puff}`, () => art.steam(puff), item.x - STEAM.x - 7.5, item.base - STEAM.up - 15) })

    return things
  })
  const wares = fair.wares.filter(one => isSeen(one.base, one.tall)).flatMap(({ id, x, base, half, tall }) => {
    const { picture, front } = WARES[id]
    const now: Beat = beat(time + x * 0.01, 0.6) ? 0 : 1
    const show = (name: string, make: (step: Beat) => Pix) => () => swayed(`ware/${id}`, time, () => stamp(ctx, `${name}-${id}-${now}`, () => make(now), x - half, base - tall))

    return [{ y: front ? base - 20 : base, draw: show('ware', picture) }, ...(front ? [{ y: base, draw: show('front', front) }] : [])]
  })
  const hangings = fair.hangings.filter(({ line }) => isSeen(Math.max(line[1], line[3]) + 26, 40)).map(({ id, line, n, first = 0, y, isFlags }) => {
    const at = art.cornerOf(line)
    const now: Beat = beat(time + y * 0.017, 1.1) ? 0 : 1

    return { y, draw: () => stamp(ctx, `fair-string-${id}-${isFlags ? 0 : now}`, () => (isFlags ? art.bunting(line, n) : art.lanterns(line, n, first, now)), at.x, at.y) }
  })

  const found = fair.wares.filter(one => one.id === pointed).map(({ x, base, tall }) => ({ y: Infinity, draw: () => stamp(ctx, 'fair-arrow', art.arrow, x - 9, base - tall - 21 + (beat(time, 0.35) ? 0 : 2)) }))

  return [...items, ...wares, ...found, ...hangings, ...fair.figures.filter(one => isSeen(one.y, 50)).flatMap(one => figureThing(ctx, one, time)), ...rallyThings(ctx, fair, guests, time)]
}

// The ground, and what lies flat on it.
export function paintFairGround(ctx: Ctx, fair: Fair, from: number, to: number, top: number, bottom: number) {
  if (fair.top > bottom) return
  tile(ctx, 'fair-earth', art.earth, fair.top, from, to, Math.max(fair.top, top), bottom)
  for (const { id, x, y } of fair.blocks) {
    if (y < bottom && y + BLOCKS[id].high > top) stamp(ctx, `fair-land-${id}`, () => landOf(id), x, y)
  }
  // Below the last block of a column its path goes on as far as one can see.
  for (const last of fair.blocks.filter(({ id, x, y }) => !fair.blocks.some(one => one.x === x && one.y === y + BLOCKS[id].high))) {
    const { high, bends } = BLOCKS[last.id]
    for (let y = last.y + high; y < bottom; y += TAIL) stamp(ctx, `fair-tail-${last.id}`, () => art.land(POD, TAIL, bends.slice(-1).map(([, x]) => [0, x]), [], []), last.x, y)
  }
  tile(ctx, 'fair-sill', art.sill, fair.top - 1, from, to, fair.top - 1, fair.top + 2)
  for (const { x, y } of fair.mats) stamp(ctx, 'fair-mat', art.mat, x - 37, y)
  for (const { x, base, half, deep } of [...fair.items, ...fair.wares.map(one => ({ ...one, deep: 1 }))]) if (deep !== undefined) shadow(ctx, x, base, half * 2 - 4)
}
