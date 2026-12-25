import type { Pix } from '../hooks/people/kit'
import { body, bust, dozer, grip, hand, knees, liftOf, paws, raised } from '../hooks/people/crowd'
import type { Load, Mood } from '../hooks/people/crowd'
import { personOf } from '../hooks/people/roll'
import type { Person } from '../hooks/people/roll'
import { moodOf } from '../hooks/rooms'
import type { Figure, Icon, Limit } from '../types'
import { SEAT } from './guests'
import { lookOf, toyOf } from './acts'
import type { Held, Toy } from './acts'
import { CLOUD, cloud, coin, cup, dizzy, emote, envelope, football, mouse, pizza, slice, snowball, ufo, wateringCan } from './fx'
import type { Emote } from './fx'
import type { Guest } from './guests'
import type { Body } from './hands'
import { KITS, alarmBoard, dayBoard, discoBall, limitBoard } from './kits'
import * as room from './room'
import type { Paper, Sign } from './room'
import { canvasOf, nudged, stamp, stretch, tile } from './stage'
import { gaugeColor, lengthOf, limitName, shortReset } from './words'
import type { Today } from './words'
import { FOOT, IN_LOUNGE, LIES, SPARE, STANDS, TREE, alongWall, idOf, swayOf } from './props'
import type { Leaf, StandName } from './props'
import type { Day } from './days'
import { paintFar } from './paintfire'
import { guestOf, headNow, scene } from './scene'
import { DESK, FRAME, ROOMS } from './suite'
import type { SuiteId } from './suite'
import { BEACON, KEEPER, LIBRARIAN, beacon, bigMark, directorChair, directorDesk, readingDesk, shopCounter, suite } from './suiteart'
import { DECOR } from './season'
import { clockAt, windowsAt } from './sky'
import { CORNER } from './solids'
import { ADVISOR, BAND, LEAD_DESK, PARTY, POD, deskOf, isAway, isHeld, needOf, spotOf, stopOf, turned } from './world'
import type { Bay, Dust, Item, Spot, Walker } from './world'
import { tr } from '../hooks/tongue'

type Ctx = CanvasRenderingContext2D

const INK = '#3a2a3f'
const WALL = { plain: '#f4e8cf', beam: '#b98a5e', height: 38 }
const GLOWS: Partial<Record<Icon, string>> = { run: '#ffb35c', type: '#7db4ff', search: '#5fe3cf', think: '#d9dcf0', wait: '#d9dcf0' }
// The screen of the partition is this much higher than the place where it stands.
const RISE = 6
const LONGEST = 300
// The files of an area lie on its rug, to the left of the desk. The page lays a button over this box.
const PILE = { x: 12.5, y: 48, w: 18, h: 25 }
export const pileBox = (bay: Bay) => ({ ...PILE, x: bay.isMirrored ? POD - PILE.x - PILE.w : PILE.x })
// How much of the hall is above the first partition: the one wall, and a strip of floor in front of it.
export const TOP = 50
const FACE = "'Cascadia Mono', Consolas, monospace"

const fill = (ctx: Ctx, color: string, x: number, y: number, w: number, h: number) => {
  ctx.fillStyle = color
  ctx.fillRect(x, y, w, h)
}

const type = (ctx: Ctx, size: number, color: string, align: CanvasTextAlign = 'left') => {
  ctx.font = `600 ${size}px ${FACE}`
  ctx.fillStyle = color
  ctx.textAlign = align
}

export const beat = (time: number, seconds: number) => Math.floor(time / seconds) % 2 === 0

export function shadow(ctx: Ctx, x: number, y: number, w: number) {
  fill(ctx, 'rgba(58,42,63,.26)', x - w / 2, y - 0.5, w, 1)
  fill(ctx, 'rgba(58,42,63,.13)', x - w / 2 + 1.5, y + 0.5, w - 2, 1)
}

// Whatever was clicked a moment ago shakes a little.
export const swayed = (id: string, time: number, draw: () => void) => nudged(swayOf(id, time), draw)

// The windows and the clock show the real time, and the lights of a feast change on a slow beat.
function pictureOf(name: StandName, time: number): [string, () => Pix] {
  const { phase, season, hour, minute } = scene()
  const step = beat(time, 0.7) ? 0 : 1
  if (name === 'windows') return [`windows-${phase}-${season}-${step}`, () => windowsAt(phase, season === 'noel', step, season === 'trungthu' ? 'full' : season === 'halloween' ? 'orange' : null)]
  if (name === 'clock') return [`clock-${hour % 12}-${minute}`, () => clockAt(hour, minute)]

  return [name, room[name]]
}

// It passes behind the bars and the curtains: only the free glass shows it.
const PANES = [[10.5, 3.5, 10.5, 8.5], [22.5, 3.5, 9.5, 8.5], [10.5, 13.5, 10.5, 8], [22.5, 13.5, 9.5, 8]] as const
function behindPanes(ctx: Ctx, left: number, top: number, draw: () => void) {
  for (const [dx, dy, w, h] of PANES) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(left + dx, top + dy, w, h)
    ctx.clip()
    draw()
    ctx.restore()
  }
}
function paintUfo(ctx: Ctx, left: number, top: number, way: number, time: number) {
  const step = beat(time, 0.2) ? 0 : 1
  const x = left - 8 + way * 50
  behindPanes(ctx, left, top, () => stamp(ctx, `ufo-${step}`, () => ufo(step), x, top + 8 + Math.sin(way * 9) * 2.5))
}

// x: the middle of the picture, base: the floor under it.
function stand(ctx: Ctx, name: StandName, x: number, base: number, id: string, time: number) {
  const [w, h] = STANDS[name]
  const [picture, make] = pictureOf(name, time)
  swayed(id, time, () => stamp(ctx, picture, make, x - w / 4, base - h / 2))
  const { ufo: way, fires, phase } = scene()
  if (name === 'windows' && way !== null) paintUfo(ctx, x - w / 4, base - h / 2, way, time)
  if (name === 'windows' && fires.length > 0) behindPanes(ctx, x - w / 4, base - h / 2, () => paintFar(ctx, fires, x - w / 4, base - h / 2, phase === 'day'))
}

// One floor for everyone. y = 0 is where the first partition stands; nothing above seen or below bottom is drawn.
export function paintHall(ctx: Ctx, from: number, to: number, seen: number, bottom: number, time: number) {
  tile(ctx, 'floor', room.floor, FOOT, from, to, Math.max(seen, FOOT), bottom)
  if (seen < FOOT) paintWall(ctx, from, to, seen, time)
}

function paintWall(ctx: Ctx, from: number, to: number, seen: number, time: number) {
  const top = FOOT - WALL.height
  if (seen < top) {
    fill(ctx, WALL.plain, from, seen, to - from, top - seen)
    fill(ctx, WALL.beam, from, top - 2, to - from, 2)
  }
  tile(ctx, 'wall', room.wall, top, from, to, top, FOOT)
  for (let turn = Math.floor(from / POD); turn * POD < to; turn += 1) {
    for (const one of alongWall(turn)) stand(ctx, one[0], turn * POD + one[1], one[2], idOf(`wall/${turn}`, one), time)
    const { season } = scene()
    if (season === null) continue
    const step = beat(time, 0.7) ? 0 : 1
    if (turn === 0) stamp(ctx, `door-${season}`, DECOR[season].door, 11.5, FOOT - 31)
    stamp(ctx, `garland-${season}-${step}`, () => DECOR[season].garland(step), turn * POD, top)
  }
}

export function paintCat(ctx: Ctx, x: number, y: number, isWalking: boolean, isLeft: boolean, time: number, feeling: Emote | null = null) {
  if (feeling !== null) paintEmote(ctx, feeling, x, y - 11)
  const pose = isWalking ? (beat(time, 0.16) ? 'a' : 'b') : 'asleep'
  shadow(ctx, x, y, 14)
  stamp(ctx, `cat-${pose}`, () => room.cat(pose), x - 9.5, y - 12, isLeft)
}

// The low partition behind a row, with an opening at each seam where people come and go.
export function paintScreen(ctx: Ctx, from: number, to: number, y: number, seams: readonly number[]) {
  const [left, right] = [Math.floor(from / POD) * POD, Math.ceil(to / POD) * POD]
  const open = [...new Set([...seams, ...Array.from({ length: (right - left) / POD + 1 }, (_, i) => left + i * POD).filter(x => x < Math.min(...seams) || x > Math.max(...seams))])].sort((a, b) => a - b)
  open.slice(1).forEach((end, i) => {
    const [x, w] = [open[i]! + RISE, end - open[i]! - 2 * RISE]
    for (let at = 0; at < w; at += LONGEST) {
      const wide = Math.min(LONGEST, w - at)
      fill(ctx, 'rgba(30,18,40,.2)', x + at, y + BAND + RISE, wide, 3)
      stretch(ctx, 'screen', room.screen, 6, x + at, y - RISE, wide)
    }
  })
}

export type Thing = { y: number; draw: () => void }
const inOrder = (things: Thing[]) => things.sort((a, b) => a.y - b.y).forEach(({ draw }) => draw())

export const isBlinking = (time: number, x: number) => (time + x * 0.71) % 4.3 < 0.13

// Somebody of an area on a seat where the person put them, on the floor of the hall.
type Sitter = Spot & Dressed & { isChair: boolean }
// Something on the floor of the hall that is drawn among the furniture of whatever area it is in. dx, dy: where that area begins.
export type Extra = Spot & { things: (dx: number, dy: number) => Thing[] }
export const sitterOf = (ctx: Ctx, bay: Bay, who: Walker, time: number): Extra => {
  const spot = { x: bay.spot.x + turned(bay, who.x), y: bay.spot.y + who.y }

  return { ...spot, things: (dx, dy) => sitterThings(ctx, { ...dressed(bay, who.figure), x: spot.x - dx, y: spot.y - dy, isChair: who.seat?.isChair === true }, time) }
}

const extraAt = (x: number, y: number, draw: (x: number, y: number) => void, lift = 0): Extra => ({ x, y, things: (dx, dy) => [{ y: y - dy + lift, draw: () => draw(x - dx, y - dy) }] })
export const boxOf = (ctx: Ctx, { x, y, isOpen }: Spot & { isOpen: boolean }): Extra => extraAt(x, y, (x, y) => {
  shadow(ctx, x, y, 27)
  stamp(ctx, `pizza-${isOpen}`, () => pizza(isOpen), x - 13, y - (isOpen ? 18 : 12))
})
export const mouseOf = (ctx: Ctx, { x, y, isFacingLeft }: Spot & { isFacingLeft: boolean }, time: number): Extra => extraAt(x, y, (x, y) => {
  const step = beat(time, 0.08) ? 0 : 1
  stamp(ctx, `mouse-${step}`, () => mouse(step), x - 5.5, y - 6, isFacingLeft)
})
// Coins that a session has just brought in, on their way up.
export const gainOf = (ctx: Ctx, { x, y, age, coins }: Spot & { age: number; coins: number }): Extra => extraAt(x, y, (x, y) => {
  const [turn, high] = [turnAt(age, 0.12), y - 12 * Math.min(1, age)]
  ctx.globalAlpha = Math.min(1, (GAIN - age) * 2)
  stamp(ctx, `coin-${turn}`, () => coin(turn), x - 14, high - 7)
  type(ctx, 10, INK)
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]] as const) ctx.fillText(`+${coins}`, x - 4 + dx, high + dy)
  type(ctx, 10, '#ffd15c')
  ctx.fillText(`+${coins}`, x - 4, high)
  ctx.globalAlpha = 1
}, 60)
export const GAIN = 2.6

// ---- the three rooms at the head of the office. Their walls and signs belong to the scenery.
const GLOWING: Record<SuiteId, string> = { director: '#ffb35c', shop: '#ff7ab8', library: '#7fe08a' }
// How much of a small plate its words can take.
const PLATE = 25
export function paintSuiteGround(ctx: Ctx, plates: Partial<Record<SuiteId, string>>) {
  stamp(ctx, 'suite', suite, FRAME.x, FRAME.y)
  ctx.shadowBlur = 6
  for (const { id, name, x } of ROOMS) {
    ctx.shadowColor = GLOWING[id]
    type(ctx, 6, '#fff6e4', 'center')
    ctx.fillText(tr(name), x, FRAME.y + 10.6)
    type(ctx, 4.5, GLOWING[id], 'center')
    // Many coins make long words: they are squeezed to the width of the plate.
    ctx.fillText(plates[id] ?? '', x, FRAME.y + 21.1, PLATE)
  }
  ctx.shadowBlur = 0
}

// The upper edge of the wall once more: it hides the feet of those who stand behind it.
export function paintSuiteEdge(ctx: Ctx) {
  ctx.save()
  ctx.beginPath()
  ctx.rect(FRAME.x, FRAME.y, FRAME.w, 3)
  ctx.clip()
  stamp(ctx, 'suite', suite, FRAME.x, FRAME.y)
  ctx.restore()
}

// waiting: how many sessions need the person; isOut: the director goes round the office; hot: the room that the person looks at.
export function paintSuite(ctx: Ctx, { waiting, isOut, hot }: { waiting: number; isOut: boolean; hot: SuiteId | null }, time: number) {
  const step = beat(time, 0.6) ? 0 : 1
  const head = headNow()
  const people = { director: isOut ? null : { name: head.picture, person: head.person }, shop: { name: 'keeper', person: KEEPER }, library: { name: 'librarian', person: LIBRARIAN } }
  const front = { director: directorDesk, shop: () => shopCounter(step), library: () => readingDesk(step) }
  // The dark lamp is a part of the wall.
  if (waiting > 0) {
    const light = beat(time, 0.4) ? 1 : 2
    stamp(ctx, `beacon-${light}`, () => beacon(light), FRAME.x + BEACON.x / 2, FRAME.y + BEACON.y / 2)
  }
  for (const { id, x } of ROOMS) {
    const [left, top, who] = [x - 25, DESK - 35, people[id]]
    if (id === 'director') stamp(ctx, 'director-chair', directorChair, left, top)
    // A shopkeeper smiles at everybody.
    const mood: Mood = isBlinking(time, x) ? 'asleep' : hot === id || id === 'shop' ? 'happy' : 'calm'
    if (who) stamp(ctx, `${who.name}-bust-${mood}`, () => bust(who.person, mood), left + 6.5, top + (beat(time + x * 0.37, 0.8) ? 0 : 0.5))
    stamp(ctx, `suite-${id}-${id === 'director' ? 0 : step}`, front[id], left, top)
    if (who) for (const isRight of [false, true]) stamp(ctx, `${who.name}-hand-${isRight}`, () => hand(who.person, isRight), left + (isRight ? 28.5 : 11.5), top + 19)
  }
}

// The name of the director, over the head: x is the middle, low the lower edge.
const TAG = { letter: 5, edge: 2, h: 6.5 }
function paintName(ctx: Ctx, name: string, x: number, low: number) {
  if (name === '') return
  type(ctx, TAG.letter, '#ffe9a8', 'center')
  const w = Math.ceil(ctx.measureText(name).width) + 2 * TAG.edge
  fill(ctx, 'rgba(29,23,51,.88)', Math.round(x - w / 2), low - TAG.h, w, TAG.h)
  ctx.fillStyle = '#ffe9a8'
  ctx.fillText(name, x, low - 1.8)
}
export const paintDirectorName = (ctx: Ctx) => paintName(ctx, headNow().name, ROOMS[0]!.x, DESK - 32)

// The call to the person, over everybody.
export function paintMark(ctx: Ctx, waiting: number, time: number) {
  const step = beat(time, 0.35) ? 0 : 1
  const [x, y] = [ROOMS[0]!.x, DESK - 38 - step * 1.5]
  stamp(ctx, `big-mark-${step}`, () => bigMark(step), x - 10, y - 23)
  if (waiting < 2) return
  fill(ctx, INK, x + 5, y - 10, 10, 9)
  fill(ctx, '#ffe9a8', x + 6, y - 9, 8, 7)
  type(ctx, 6, INK, 'center')
  ctx.fillText(String(Math.min(9, waiting)), x + 10, y - 3.2)
}

export function paintLaser(ctx: Ctx, { x, y }: Spot, time: number) {
  const glow = beat(time, 0.1) ? 0.35 : 0.22
  fill(ctx, `rgba(255,60,50,${glow})`, x - 2.5, y - 1.5, 5, 3)
  fill(ctx, `rgba(255,60,50,${glow})`, x - 1.5, y - 2.5, 3, 5)
  fill(ctx, '#ff4a3d', x - 1, y - 1, 2, 2)
  fill(ctx, '#ffd9d2', x - 0.5, y - 0.5, 0.5, 0.5)
}

// The light goes out: only round the people, who have small lamps, something is left to see.
const LAMP = [[27, 0.35], [21, 0.5], [15, 0.8]] as const
let night: { dark: HTMLCanvasElement; lamp: HTMLCanvasElement } | null = null
function lampOf(): HTMLCanvasElement {
  const picture = canvasOf(56, 56)
  const on = picture.getContext('2d')!
  for (const [r, strength] of LAMP) {
    on.fillStyle = `rgba(0,0,0,${strength})`
    for (let dy = -r; dy < r; dy += 1) {
      const half = Math.round(Math.sqrt(r * r - (dy + 0.5) ** 2))
      on.fillRect(28 - half, 28 + dy, half * 2, 1)
    }
  }

  return picture
}
export function paintDark(ctx: Ctx, from: number, to: number, top: number, low: number, lamps: readonly Spot[], age: number, lasts: number) {
  const isFlickering = age < 0.5 || age > lasts - 0.5
  if (isFlickering && beat(age, 0.09)) return
  night ??= { dark: canvasOf(1, 1), lamp: lampOf() }
  const { dark, lamp } = night
  Object.assign(dark, { width: Math.ceil(to - from), height: Math.ceil(low - top) })
  const on = dark.getContext('2d')!
  on.fillStyle = 'rgba(20,18,48,.84)'
  on.fillRect(0, 0, dark.width, dark.height)
  on.globalCompositeOperation = 'destination-out'
  for (const { x, y } of lamps) on.drawImage(lamp, Math.round(x - from - 28), Math.round(y - top - 42))
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(dark, from, top, dark.width, dark.height)
  ctx.imageSmoothingEnabled = true
}

// On the way down a leaf turns over and over; on the floor it lies flat, and fades at the end.
export const leafOf = (ctx: Ctx, { x, y, floorY, front, age, lies, color }: Leaf): Extra => ({ x, y: floorY, things: (dx, dy) => [{ y: front - dy, draw: () => {
  const [left, top] = [Math.round((x - dx) * 2) / 2, Math.round((y - dy) * 2) / 2]
  const isEdge = lies === 0 && Math.floor(age * 7) % 2 === 0
  ctx.globalAlpha = Math.min(1, (LIES - lies) * 2)
  if (isEdge) fill(ctx, color, left - 0.5, top - 2.5, 1.5, 3)
  else {
    fill(ctx, 'rgba(58,42,63,.3)', left - 1.5, top + 0.5, 3.5, 0.5)
    fill(ctx, color, left - 2, top - 0.5, 4, 1)
    fill(ctx, color, left - 1, top - 1, 2.5, 0.5)
  }
  ctx.globalAlpha = 1
} }] })

// Between the back and the front of a sofa, or between a chair and its table, which hides the knees.
function sitterThings(ctx: Ctx, { x, y, person, name, isChair }: Sitter, time: number): Thing[] {
  const seat = y - SEAT - 5
  const mood: Mood = isBlinking(time, x) ? 'asleep' : 'happy'
  const top: Thing = { y: seat - 7, draw: () => stamp(ctx, `${name}-bust-${mood}`, () => bust(person, mood), x - 18.5, seat - 28.5 - (beat(time + x * 0.37, 0.9) ? 0.5 : 0)) }
  if (isChair) return [top]

  return [top, { y: seat + 1, draw: () => stamp(ctx, `${name}-knees`, () => knees(person), x - 10, seat - 12.5) }]
}

// What shows how somebody feels is drawn over whoever stands beside them.
const HIGH = 30
const TURNS = 4
const turnAt = (time: number, seconds: number) => (Math.floor(time / seconds) % TURNS) as 0 | 1 | 2 | 3
const headOf = (person: Person, y: number) => y - 44 + liftOf(person) / 2
const paintStars = (ctx: Ctx, x: number, y: number, time: number) => { const turn = turnAt(time, 0.13); stamp(ctx, `dizzy-${turn}`, () => dizzy(turn), x - 9, y - 4) }
export const paintEmote = (ctx: Ctx, name: Emote, x: number, y: number) => stamp(ctx, `emote-${name}`, () => emote(name), x - 6.5, y - 14)
const HELD: Record<Held, { make: () => Pix; w: number; h: number }> = { cup: { make: cup, w: 12, h: 12 }, can: { make: wateringCan, w: 26, h: 20 }, slice: { make: slice, w: 14, h: 12 } }

function actThings(ctx: Ctx, guest: Guest, person: Person, x: number, y: number, time: number): Thing[] {
  const act = guest.act!
  const { emote: feeling, load, mood, hop, aside, isHidden, isDizzy } = lookOf(act)
  const at = x + Math.sign(act.gap) * aside
  const top = y - 44 - hop
  const things: Thing[] = []
  if (!isHidden) things.push({ y, draw: () => {
    shadow(ctx, at, y, 12)
    stamp(ctx, `${guest.id}-body-0-${load}-${mood}`, () => body(person, 0, load, mood), at - 18.5, top, guest.isFacingLeft)
    if (act.held !== null) {
      const { make, w, h } = HELD[act.held]
      stamp(ctx, `held-${act.held}`, make, at + (guest.isFacingLeft ? -7 : 7) - w / 4, top + 33 - h / 2, guest.isFacingLeft)
    }
    if (load === 'small') stamp(ctx, `${guest.id}-grip-small`, () => grip(person, 'small'), at - 18.5, top, guest.isFacingLeft)
  } })
  if (feeling !== null) things.push({ y: y + HIGH, draw: () => paintEmote(ctx, feeling, at, headOf(person, y) - hop) })
  if (isDizzy) things.push({ y: y + HIGH, draw: () => paintStars(ctx, at, headOf(person, y), time) })
  const toy = toyOf(act, scene().season)
  if (toy !== null) things.push({ y: y + 1, draw: () => paintToy(ctx, toy, x + act.gap * toy.way, y, time) })

  return things
}

function paintToy(ctx: Ctx, { kind, high }: Toy, x: number, y: number, time: number) {
  if (kind === 'cloud') {
    const turn = turnAt(time, 0.11)

    return stamp(ctx, `cloud-${turn}`, () => cloud(turn), x - CLOUD.w / 4, y - CLOUD.h / 2 + 1)
  }
  if (kind !== 'envelope' && kind !== 'gift') shadow(ctx, x, y, 5)
  const step = beat(time, 0.15) ? 0 : 1
  if (kind === 'ball') stamp(ctx, `football-${step}`, () => football(step), x - 3.5, y - 7 - high)
  if (kind === 'snowball') stamp(ctx, 'snowball', snowball, x - 2, y - 4 - high)
  if (kind === 'envelope') stamp(ctx, 'envelope', envelope, x - 3, y - 8 - high)
  if (kind === 'gift') {
    fill(ctx, INK, x - 4, y - 8 - high, 8, 7)
    fill(ctx, '#c9543c', x - 3.5, y - 7.5 - high, 7, 6)
    fill(ctx, '#ffd15c', x - 0.5, y - 7.5 - high, 1, 6)
    fill(ctx, '#ffd15c', x - 3.5, y - 5.5 - high, 7, 1)
  }
}

// dx, dy: where the area that is drawn begins on the floor.
function guestThings(ctx: Ctx, guests: readonly Guest[], time: number, dx = 0, dy = 0): Thing[] {
  return guests.flatMap((guest, i) => {
    const person = guestOf(guest)
    const [x, y] = [guest.x - dx, guest.y - dy]
    const beatOf = time * (guest.pace / 20) + i * 0.37
    if (guest.isSitting) {
      const things = sitterThings(ctx, { x, y, person, name: guest.id, isChair: guest.seat?.isChair === true }, time)
      const feeling = guest.act?.emote ?? null
      if (guest.act?.what === 'dizzy') things.push({ y: y + HIGH, draw: () => paintStars(ctx, x, y - 22, time) })
      else if (feeling !== null) things.push({ y: y + HIGH, draw: () => paintEmote(ctx, feeling, x, y - 21) })

      return things
    }
    if (guest.act !== null) return actThings(ctx, guest, person, x, y, time)
    const isWalking = guest.path.length > 0 && guest.pause <= 0
    if (guest.duty !== null) return [{ y, draw: () => paintOnDuty(ctx, guest, person, x, y, isWalking, time, i) }]
    const frame = isWalking && beat(beatOf, 0.2) ? 1 : 0
    const mood: Mood = isBlinking(time, i) ? 'asleep' : guest.chat !== null && !isWalking ? 'happy' : 'calm'
    const hop = isWalking ? (frame === 0 ? 0.5 : 0) : guest.chat !== null && beat(time + i * 0.5, 0.45) ? 0.5 : 0

    const walker = { y, draw: () => {
      shadow(ctx, x, y, 12)
      stamp(ctx, `${guest.id}-body-${frame}-${mood}`, () => body(person, frame, 'none', mood), x - 18.5, y - 44 - hop, guest.isFacingLeft)
    } }

    return guest.part === 'boss' ? [walker, { y: y + HIGH, draw: () => paintName(ctx, headNow().name, x, headOf(person, y)) }] : [walker]
  })
}

// Dancers throw their arms up on every other beat; the others carry the red board to where the person is needed.
function paintOnDuty(ctx: Ctx, { id, duty, isFacingLeft }: Guest, person: Person, x: number, y: number, isWalking: boolean, time: number, i: number) {
  const isDancing = duty?.mode === 'dance'
  const isUp = isDancing && !isWalking && beat(time + (i % 2) * 0.25, 0.25)
  const load: Load = isDancing ? (isUp ? 'wide' : 'none') : 'small'
  const frame = isWalking ? (beat(time + i * 0.07, 0.1) ? 1 : 0) : isDancing && !isUp ? 1 : 0
  const isLeft = isDancing && !isWalking ? beat(time + i, 1) : isFacingLeft
  const top = y - 44 - (isUp ? 2 : isWalking && frame === 0 ? 1 : 0)
  shadow(ctx, x, y, 12)
  stamp(ctx, `${id}-body-${frame}-${load}-happy`, () => body(person, frame, load, 'happy'), x - 18.5, top, isLeft)
  if (isDancing) return
  stamp(ctx, 'alarm-board', alarmBoard, x - 6.5, top + liftOf(person) / 2 - 18)
  stamp(ctx, `${id}-grip`, () => grip(person, 'small'), x - 18.5, top, isLeft)
}

export const paintGuests = (ctx: Ctx, guests: readonly Guest[], extras: readonly Extra[], time: number) => inOrder([...guestThings(ctx, guests, time), ...extras.flatMap(one => one.things(0, 0))])

// Below the last row the floor belongs to everyone: shelves, plants and a table to meet at.

// What nobody can stand behind: it belongs to the scenery.
export function paintLoungeGround(ctx: Ctx, from: number, to: number, y: number, bottom: number, time: number) {
  if (y > bottom) return
  const first = Math.floor(from / POD) * POD
  paintScreen(ctx, from, to, y, [first])
  for (let x = first; x < to; x += POD) {
    for (const [at, base, w] of [[22, 47, 14], [88, 47, 14], [142, 60, 43], [52, 98, 33], [92, 98, 33]] as const) shadow(ctx, x + at, y + base, w)
    for (const one of IN_LOUNGE) {
      const { season } = scene()
      const id = idOf(`lounge/${x}`, one)
      // In a feast its tree takes the place of one plant.
      if (season === null || one !== IN_LOUNGE[TREE]) stand(ctx, one[0], x + one[1], y + one[2], id, time)
      else {
        const step = beat(time, 0.7) ? 0 : 1
        swayed(id, time, () => stamp(ctx, `tree-${season}-${step}`, () => DECOR[season].tree(step), x + one[1] - 13, y + one[2] - 40))
        stamp(ctx, `gifts-${season}-${step}`, () => DECOR[season].gifts(step), x + one[1] - 15, y + one[2] - 8)
      }
    }
  }
}

export function paintLounge(ctx: Ctx, from: number, to: number, y: number, bottom: number, guests: readonly Guest[], extras: readonly Extra[], fair: readonly Thing[], time: number) {
  if (y > bottom) return
  const things = [...fair, ...guestThings(ctx, guests, time), ...extras.flatMap(one => one.things(0, 0))]
  for (let x = Math.floor(from / POD) * POD; x < to; x += POD) {
    things.push({ y: y + 47, draw: () => swayed(`lounge/${x}/sofa`, time, () => stamp(ctx, 'sofa-back', room.sofaBack, x + 119, y + 29)) })
    things.push({ y: y + 58, draw: () => swayed(`lounge/${x}/sofa`, time, () => stamp(ctx, 'sofa-front', room.sofaFront, x + 119, y + 29)) })
    for (const at of [52, 92]) {
      const spot = [x + at - 18.5, y + 62] as const
      const id = `lounge/${x}/table:${at}`
      things.push({ y: y + 80, draw: () => swayed(id, time, () => stamp(ctx, 'plain-chair', room.plainChair, ...spot)) })
      things.push({ y: y + 97, draw: () => swayed(id, time, () => {
        stamp(ctx, 'desk', room.desk, ...spot)
        if (at === 52) stamp(ctx, 'mug-white', () => room.mug('#e9e4d8'), ...spot)
        else stamp(ctx, 'book', room.book, ...spot)
      }) })
    }
  }
  inOrder(things)
}

// Where the plant, the cooler or the servers of an area stand: clear of the sign on the partition.
const CORNER_BASE = 51
const cornerOf = (bay: Bay, i: number) => turned(bay, CORNER.x - i * CORNER.step)

function paintRacks(ctx: Ctx, bay: Bay, time: number) {
  bay.room.racks.forEach((rack, i) => {
    const x = cornerOf(bay, i)
    const step = rack.status === 'run' && beat(time + i * 0.17, 0.45) ? 1 : 0
    swayed(`${bay.id}/rack:${i}`, time, () => stamp(ctx, `server-${rack.status}-${step}`, () => room.server(rack.status, step), x - 7, CORNER_BASE - 25))
    if (rack.status !== 'fail') return
    for (const shift of [0, 0.7]) {
      const age = ((time + shift) % 1.4) / 1.4
      ctx.globalAlpha = 1 - age
      fill(ctx, '#8d8899', x - 4 + shift * 6, CORNER_BASE - 29 - age * 8, 3, 3)
      ctx.globalAlpha = 1
    }
  })
}

// ---- people. A picture is kept under the name of who wears it.
type Dressed = { person: Person; name: string }
const dressed = (bay: Bay, figure: Figure): Dressed => ({ person: personOf(bay.id, figure), name: `${bay.id}/${figure.id}/${figure.tint}` })

function paintSnore(ctx: Ctx, x: number, y: number, time: number) {
  for (let i = 0; i < 3; i += 1) {
    const age = ((time + i * 0.8) % 2.4) / 2.4
    ctx.globalAlpha = 1 - age
    type(ctx, 6 + i, '#6b6480')
    ctx.fillText('z', x + i * 4, y - i * 4 - age * 8)
    ctx.globalAlpha = 1
  }
}

// x: the middle, y: where the top of a bubble is.
function chip(ctx: Ctx, x: number, y: number, icon: Icon | 'wake', time: number) {
  const isAlert = icon === 'wait' || icon === 'error' || icon === 'wake'
  const sign: Sign = icon === 'think' ? (`think${Math.floor(time * 2.5) % 3}` as Sign) : icon === 'sleep' ? 'hold' : icon
  stamp(ctx, `bubble-${sign}`, () => room.bubble(sign), x - 6.5, isAlert && beat(time, icon === 'wake' ? 0.16 : 0.4) ? y - 1 : y)
}

const paperChip = (ctx: Ctx, x: number, y: number, kind: Paper) => stamp(ctx, `paper-bubble-${kind}`, () => room.paperBubble(kind), x - 8, y - 3)

// The advisor dozes in the wing chair until someone shakes it.
const floorLampOf = (bay: Bay) => turned(bay, ADVISOR.x) + (bay.isMirrored ? -18 : 18)
function paintAdvisor(ctx: Ctx, bay: Bay, x: number, who: Walker | undefined, caller: Walker | undefined, time: number) {
  const isAwake = bay.awake > 0
  const isShaking = caller !== undefined && !isAwake && beat(time, 0.08)
  const spot = [x - 12.5 + (isShaking ? 1 : 0), 43] as const
  stamp(ctx, 'wing-back', room.wingBack, ...spot)
  if (who) {
    const { person, name } = dressed(bay, who.figure)
    const pose = isAwake ? 'awake' : time % 3.4 < 1.7 ? 'asleep' : 'nod'
    stamp(ctx, `${name}-${pose}`, () => dozer(person, pose), ...spot)
  }
  stamp(ctx, 'wing-front', room.wingFront, ...spot)
  if (who) {
    const { person, name } = dressed(bay, who.figure)
    if (isAwake && caller === undefined) stamp(ctx, 'tome', room.tome, ...spot)
    stamp(ctx, `${name}-paws-${isAwake}`, () => paws(person, isAwake), ...spot)
  }
  const isLight = who !== undefined && isAwake
  swayed(`${bay.id}/lamp`, time, () => stamp(ctx, `lamp-${isLight}`, () => room.lamp(isLight), floorLampOf(bay) - 7, 48))
}

// Behind the desk first; what is returned goes on top of it.
function paintSeated(ctx: Ctx, bay: Bay, who: Walker, spot: Spot, time: number) {
  const { icon } = who.figure.act
  const { person, name } = dressed(bay, who.figure)
  const { x, y } = spot
  const isTyping = icon === 'type' || icon === 'run' || icon === 'search'
  const tap = isTyping && beat(time + x, 0.15) ? 0.5 : 0
  const nod = beat(time + x * 0.37, 0.8) ? 0 : 0.5
  const mood: Mood = isBlinking(time, x) ? 'asleep' : 'calm'
  stamp(ctx, `chair-${person.role}`, () => room.chair(person.role), x, y)
  stamp(ctx, `${name}-bust-${mood}`, () => bust(person, mood), x, y + nod)

  return () => {
    stamp(ctx, `mug-${person.role}`, () => room.mug(person.role), x, y)
    const glow = GLOWS[icon] ?? null
    if (icon === 'read') stamp(ctx, 'book', room.book, x, y)
    else stamp(ctx, `laptop-${glow}`, () => room.laptop(glow), x, y)
    stamp(ctx, `${name}-hand-left`, () => hand(person, false), x + 5, y + 19 - tap)
    if (icon === 'wait') stamp(ctx, `${name}-raised`, () => raised(person), x + 21, y + 4 - (beat(time, 0.35) ? 1 : 0))
    else stamp(ctx, `${name}-hand-right`, () => hand(person, true), x + 22, y + 19 - (isTyping ? 0.5 - tap : 0))
  }
}

const LOADS: Record<Item, { make: () => ReturnType<typeof room.load>; w: number; h: number }> = {
  desk: { make: room.load, w: 66, h: 42 },
  chair: { make: room.wingLoad, w: 50, h: 66 },
  laptop: { make: room.shutLoad, w: 32, h: 12 },
  rug: { make: room.roll, w: 56, h: 16 },
}
// How far a paper is on its way to the other pair of hands: 0 still with the first, 1 there.
function wayOf({ errand, pause }: Walker): number {
  if (errand === null || !errand.isHanding) return 0
  const wait = errand.to === 'advisor' ? 1.5 : 0.25

  return Math.max(0, Math.min(1, (stopOf(errand) - pause - wait) / 0.45))
}

const loadOf = (who: Walker): Load => (who.errand !== null && wayOf(who) < 0.5 ? 'small' : who.carry === null ? 'none' : 'wide')

function paintWalker(ctx: Ctx, bay: Bay, who: Walker, time: number) {
  const { person, name } = dressed(bay, who.figure)
  const isRunning = who.isAstray || (who.errand !== null && !who.errand.isHanding)
  const isStanding = who.isSettled || who.errand?.isHanding === true || who.pause > 0 || who.path.length + who.back.length === 0
  const isFirst = isStanding || beat(time, isRunning ? 0.09 : 0.14)
  const [x, y] = [who.x - 18.5, who.y - 44 - (!who.isSettled && isFirst ? 0.5 : 0) - (isRunning && isFirst && !isStanding ? 0.5 : 0)]
  const load = loadOf(who)
  const mood: Mood = load !== 'none' ? 'happy' : isBlinking(time, who.goal.length) ? 'asleep' : 'calm'
  const frame = isFirst ? 0 : 1
  shadow(ctx, who.x, who.y, 12)
  if (who.daze > 0) paintStars(ctx, who.x, headOf(person, who.y), time)
  stamp(ctx, `${name}-body-${frame}-${load}-${mood}`, () => body(person, frame, load, mood), x, y, who.isFacingLeft)
  if (load === 'none') return
  const rest = y + liftOf(person) / 2
  if (who.carry !== null) {
    const { make, w, h } = LOADS[who.carry]
    stamp(ctx, `load-${who.carry}`, make, who.x - w / 4, rest - h / 2)
  }
  // The sheet itself is drawn by paintPaper, above everything.
  stamp(ctx, `${name}-grip-${load}`, () => grip(person, load), x, y, who.isFacingLeft)
}

// The paper goes from one pair of hands to the other in the middle of the stop.
function paintPaper(ctx: Ctx, bay: Bay, who: Walker, to: Walker | undefined) {
  if (who.errand === null) return
  const { kind } = who.errand
  const way = to ? wayOf(who) : 0
  if (way === 1 && who.errand.to === 'advisor') return
  const from = { x: who.x, y: who.y - 44 + liftOf(personOf(bay.id, who.figure)) / 2 - 11 }
  const end = to ? { x: to.x, y: to.y - 16 } : from
  stamp(ctx, `paper-${kind}`, () => room.paper(kind), from.x + (end.x - from.x) * way - 5.5, from.y + (end.y - from.y) * way - Math.sin(way * Math.PI) * 9)
}

// Somebody on the way back through the areas of others.
export function paintAway(ctx: Ctx, bay: Bay, who: Walker, time: number) {
  const seen = asDrawn(bay, who)
  paintWalker(ctx, bay, seen, time)
  paintPaper(ctx, bay, seen, undefined)
}

// Somebody in the hand of the person: the feet hang at 0, 0. The swing moves one slice after the other, so that every dot stays square.
const SLICE = 4
// isTurned: the other way round, as somebody who tumbles through the air.
export function paintHeld(ctx: Ctx, held: Body, swing: number, frame: 0 | 1, isTurned = false) {
  const pose = frame === 0 ? 'a' : 'b'
  if (held.kind === 'cat') return stamp(ctx, `cat-${pose}`, () => room.cat(pose), swing / 2 - 9.5, -12, held.who.isFacingLeft)
  const isGuest = held.kind === 'guest'
  const { person, name } = isGuest ? { person: guestOf(held.who), name: held.who.id } : dressed(held.bay, held.who.figure)
  const isLeft = (isGuest ? held.who.isFacingLeft : held.who.isFacingLeft !== held.bay.isMirrored) !== isTurned
  for (let y = 0; y < 44; y += SLICE) {
    const off = Math.round(swing * (y / 44) ** 1.5 * 2) / 2
    ctx.save()
    ctx.beginPath()
    ctx.rect(-32, y - 44, 64, SLICE)
    ctx.clip()
    stamp(ctx, `${name}-body-${frame}-wide-happy`, () => body(person, frame, 'wide', 'happy'), off - 18.5, -44, isLeft)
    ctx.restore()
  }
  const top = liftOf(person) / 2 - 44
  if (isGuest && held.who.duty !== null && held.who.duty.mode !== 'dance') stamp(ctx, 'alarm-board', alarmBoard, -6.5, top - 18)
  if (isGuest || held.who.carry === null) return
  const { make, w, h } = LOADS[held.who.carry]
  stamp(ctx, `load-${held.who.carry}`, make, -w / 4, top - h / 2)
}

const SOFA = { x: 142, y: 46, seat: 65 }

function paintResting(ctx: Ctx, bay: Bay, who: Walker, isAsleep: boolean, time: number) {
  const { person, name } = dressed(bay, who.figure)
  const mood: Mood = isAsleep ? 'asleep' : 'happy'
  stamp(ctx, `${name}-bust-${mood}`, () => bust(person, mood), who.x - 18.5, SOFA.seat - 17.5 - (bay.party > 0 && beat(time, 0.25) ? 1.5 : 0))

  return () => stamp(ctx, `${name}-knees`, () => knees(person), who.x - 10, SOFA.seat - 1.5)
}

// A line of light round the pile, and it rises under the mouse: this is a thing to click.
function paintPile(ctx: Ctx, bay: Bay, isHot: boolean) {
  const level = room.levelOf(bay.room.files.length)
  const { x } = pileBox(bay)
  const y = PILE.y - (isHot ? 1.5 : 0)
  shadow(ctx, x + PILE.w / 2, PILE.y + PILE.h - 1, 13)
  ctx.globalAlpha = isHot ? 1 : 0.8
  stamp(ctx, `pile-ring-${level}`, () => room.pileRing(level), x, y)
  ctx.globalAlpha = 1
  stamp(ctx, `pile-${level}`, () => room.pile(level), x, y)
}

// ---- the party. The colours change twice a second on one beat for the whole office, which is slow enough for everybody's eyes.
const COLORS = ['#ff5fa8', '#4fd8ff', '#ffd24a', '#8cf06a', '#b18cff']
const colorAt = (time: number, i: number) => COLORS[(Math.floor(time * 2) + i) % COLORS.length]!

// Dusk over the area first; then coloured light, which only ever makes it brighter.
function paintLights(ctx: Ctx, bay: Bay, time: number) {
  const [strength, x, top, low] = [Math.min(1, bay.party), 70, BAND + RISE, needOf(bay) - 6]
  ctx.globalCompositeOperation = 'multiply'
  ctx.globalAlpha = 0.8 * strength
  fill(ctx, '#8f7fd6', 0, top, POD, low - top)
  ctx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 5; i += 1) {
    const [at, y] = [86 + 74 * Math.sin(time * 0.9 + i * 1.7), 62 + 16 * Math.sin(time * 1.3 + i * 2.3)]
    ctx.globalAlpha = 0.42 * strength
    for (const [w, dy, h] of [[12, -6, 2], [20, -4, 2], [24, -2, 4], [20, 2, 2], [12, 4, 2]] as const) fill(ctx, colorAt(time, i), Math.round(at) - w / 2, Math.round(y) + dy, w, h)
    ctx.globalAlpha = 0.16 * strength
    ctx.beginPath()
    ctx.moveTo(x, 40)
    ctx.lineTo(at - 11, y)
    ctx.lineTo(at + 11, y)
    ctx.fill()
  }
  ctx.globalCompositeOperation = 'source-over'
  for (let i = 0; i < 30; i += 1) {
    const fall = ((PARTY - bay.party) * (13 + (i % 5) * 3) + i * 29) % (low - top)
    ctx.globalAlpha = strength
    fill(ctx, COLORS[i % 5]!, (i * 53 + 6 * Math.sin(time * 2 + i) + POD) % POD, top + fall, 1.5, beat(time + i * 0.2, 0.3) ? 1.5 : 0.5)
  }
  ctx.globalAlpha = 1
  const step = beat(time, 0.5) ? 0 : 1
  stamp(ctx, `disco-ball-${step}`, () => discoBall(step), x - 7, top - 1)
}

// The partition of one area with its own cloth, and what hangs on it beside the sign.
export function paintOwnScreen(ctx: Ctx, bay: Bay) {
  const kit = KITS[bay.kit]!
  stretch(ctx, `screen-${bay.kit}`, kit.screen, 6, RISE, -RISE, bay.size - 2 * RISE)
  if (bay.built.has('rug') && bay.size > POD - 1) stamp(ctx, `hang-${bay.kit}`, kit.hang, RISE, -RISE)
}

// ---- the board on the wall with the limits of the account
const isLimits = (page: readonly Limit[] | Today): page is readonly Limit[] => Array.isArray(page)
export const BOARD = { x: 81, y: -49, w: 50, h: 22 }

// whose: a small plate under the board, when there are limits of more than one app.
export function paintBoard(ctx: Ctx, page: readonly Limit[] | Today, whose: string | null, now: number) {
  if (whose !== null) {
    fill(ctx, '#120d22', BOARD.x + 14, BOARD.y + BOARD.h - 1, 22, 7)
    fill(ctx, '#3a3150', BOARD.x + 14.5, BOARD.y + BOARD.h - 1, 21, 6.5)
    type(ctx, 4.5, '#ffe9a8', 'center')
    ctx.fillText(whose, BOARD.x + 25, BOARD.y + BOARD.h + 4)
  }
  stamp(ctx, 'limit-board', limitBoard, BOARD.x, BOARD.y)
  if (!isLimits(page)) return paintToday(ctx, page)
  const rows = page.slice(0, 2)
  if (rows.length === 0) {
    type(ctx, 5, '#7f8bb0', 'center')
    ctx.fillText(tr('chưa có số liệu'), BOARD.x + 25, BOARD.y + 13)
  }
  rows.forEach(({ kind, used, resetsAt }, i) => {
    const y = BOARD.y + (rows.length === 1 ? 7 : 3.5) + i * 8
    const color = gaugeColor(used)
    type(ctx, 5, '#dfe6ff')
    ctx.fillText(limitName(kind), BOARD.x + 4, y + 4)
    type(ctx, 5, color, 'right')
    ctx.fillText(`${used}%${resetsAt === null ? '' : ` ${shortReset(resetsAt, now)}`}`, BOARD.x + 46, y + 4)
    fill(ctx, '#2f3560', BOARD.x + 4, y + 5.5, 42, 1.5)
    fill(ctx, color, BOARD.x + 4, y + 5.5, (42 * Math.min(100, used)) / 100, 1.5)
  })
}

// The calendar of what was done, small on the wall: a square for each day, a column for each week. The colours are those of the large one in index.html.
export const DAYS = { x: 134, y: -50, w: 36, h: 14, weeks: 16 }
const DAY_COLORS = ['#322b4a', '#35594f', '#3f8465', '#58b884', '#a5ecb9'] as const
export function paintDays(ctx: Ctx, weeks: readonly (readonly Day[])[]) {
  stamp(ctx, 'day-board', dayBoard, DAYS.x, DAYS.y)
  weeks.forEach((week, i) => week.forEach(({ level, isAhead }, j) => {
    if (!isAhead) fill(ctx, DAY_COLORS[level], DAYS.x + 2.5 + i * 2, DAYS.y + 2 + j * 1.5, 1.5, 1)
  }))
}

function paintToday(ctx: Ctx, { turns, files, ms }: Today) {
  const rows = [[tr('Hôm nay'), lengthOf(ms), '#ffc24a'], [`✓${turns}`, tr('{n} file', { n: files }), '#5fe0a0']] as const
  rows.forEach(([left, right, color], i) => {
    const y = BOARD.y + 8.5 + i * 8
    type(ctx, 5, i === 0 ? '#dfe6ff' : color)
    ctx.fillText(left, BOARD.x + 4, y)
    type(ctx, 5, color, 'right')
    ctx.fillText(right, BOARD.x + 46, y)
  })
}

// The paths think of every area the same way round; in the picture a mirrored one is turned.
const asDrawn = (bay: Bay, who: Walker): Walker => (bay.isMirrored ? { ...who, x: turned(bay, who.x), isFacingLeft: !who.isFacingLeft } : who)

export function paintDust(ctx: Ctx, dust: readonly Dust[]) {
  for (const { x, y, age } of dust) {
    ctx.globalAlpha = 1 - age / 0.6
    for (const [dx, dy] of [[-1, 0], [1, 0], [-0.7, -0.6], [0.7, -0.6]] as const) fill(ctx, '#f6ecd8', x + dx * (8 + age * 26) - 2, y + dy * (4 + age * 18) - 2, 4, 4)
    ctx.globalAlpha = 1
  }
}

const desksOf = (bay: Bay) => [
  { item: 'desk', goal: 'desk', ...LEAD_DESK },
  ...[...bay.built].filter(item => item.startsWith('desk:')).map(item => ({ item, goal: `seat:${item.slice(5)}`, ...deskOf(Number(item.slice(5))) })),
].filter(({ item }) => bay.built.has(item))

// The rug of an area, and the shadows of what stands there: they belong to the scenery. spare: how much lower the row goes than this area needs.
export function paintBayGround(ctx: Ctx, bay: Bay, spare: number) {
  if (bay.built.has('rug')) {
    stamp(ctx, `rug-${bay.kit}`, KITS[bay.kit]!.rug, turned(bay, LEAD_DESK.x) - 30.5, 46)
    shadow(ctx, turned(bay, SOFA.x), 77, 43)
    shadow(ctx, turned(bay, 109), 47, 12)
    if (bay.room.racks.length === 0) shadow(ctx, cornerOf(bay, 0), CORNER_BASE, 13)
    if (spare > 44) for (const x of [60, 112]) shadow(ctx, x, needOf(bay) + spare - 8, 11)
  }
  bay.room.racks.forEach((_, i) => shadow(ctx, cornerOf(bay, i), CORNER_BASE, 12))
  if (bay.built.has('chair')) {
    shadow(ctx, turned(bay, ADVISOR.x), 76, 22)
    shadow(ctx, floorLampOf(bay), 75, 9)
  }
  for (const { x, base } of desksOf(bay)) shadow(ctx, turned(bay, x), base + 1, 33)
}

export function paintBay(ctx: Ctx, bay: Bay, time: number, spare: number, guests: readonly Guest[], extras: readonly Extra[], isPileHot: boolean) {
  const people = [bay.lead, ...bay.helpers.values()].map(who => asDrawn(bay, who))
  const advisorX = turned(bay, ADVISOR.x)
  const sofaX = turned(bay, SOFA.x)
  const kit = KITS[bay.kit]!
  const things = guestThings(ctx, guests, time, bay.spot.x, bay.spot.y)
  for (const one of extras) things.push(...one.things(bay.spot.x, bay.spot.y))
  const add = (y: number, draw: () => void) => things.push({ y, draw })
  const chips: (() => void)[] = []
  const isAsleep = moodOf(bay.room) === 'asleep'

  if (bay.built.has('rug')) {
    add(58, () => swayed(`${bay.id}/sofa`, time, () => stamp(ctx, `sofa-back-${bay.kit}`, () => kit.seat?.back() ?? room.sofaBack(kit.sofa), sofaX - 23, SOFA.y)))
    add(76, () => swayed(`${bay.id}/sofa`, time, () => stamp(ctx, `sofa-front-${bay.kit}`, () => kit.seat?.front() ?? room.sofaFront(kit.sofa), sofaX - 23, SOFA.y)))
    add(47, () => swayed(`${bay.id}/side`, time, () => stamp(ctx, `side-${bay.kit}`, kit.side, turned(bay, 109) - 8.5, 25)))
    if (bay.room.files.length > 0) add(71, () => paintPile(ctx, bay, isPileHot))
    if (bay.room.racks.length === 0) add(CORNER_BASE, () => swayed(`${bay.id}/corner`, time, () => stamp(ctx, `corner-${bay.kit}`, kit.corner, cornerOf(bay, 0) - 10, CORNER_BASE - 30)))
    if (spare > 44) {
      const base = needOf(bay) + spare - 8
      add(base, () => SPARE.forEach(one => stand(ctx, one[0], one[1], base, idOf(`${bay.id}/spare`, one), time)))
    }
  }
  if (bay.room.racks.length > 0) add(CORNER_BASE, () => paintRacks(ctx, bay, time))

  const seated = new Set<Walker>()
  const isSeated = (who: Walker) => who.isSettled && who.jobs.length === 0
  if (bay.built.has('chair')) {
    const who = people.find(one => one.goal === 'advisor' && isSeated(one))
    const caller = people.find(one => one.errand?.isHanding === true && one.errand.to === 'advisor')
    add(62, () => swayed(`${bay.id}/advisor`, time, () => paintAdvisor(ctx, bay, advisorX, who, caller, time)))
    if (who) {
      seated.add(who)
      const { icon } = who.figure.act
      if (who.got) chips.push(() => paperChip(ctx, advisorX, 28, who.got!.kind))
      else if (bay.awake === 0) chips.push(() => paintSnore(ctx, advisorX - 4, 42, time))
      else if (caller || icon !== 'sleep') chips.push(() => chip(ctx, advisorX, 28, caller ? 'think' : icon, time))
    }
    if (caller && bay.awake === 0) chips.push(() => chip(ctx, caller.x, caller.y - 56, 'wake', time))
  }
  for (const { item, goal, base, ...one } of desksOf(bay)) {
    const x = turned(bay, one.x)
    const who = people.find(one => one.goal === goal && isSeated(one))
    const spot = { x: x - 18.5, y: base - 35 }
    if (who) seated.add(who)
    if (!who) add(base - 20, () => swayed(`${bay.id}/${item}`, time, () => stamp(ctx, 'plain-chair', room.plainChair, spot.x, spot.y)))
    add(base - 10, () => swayed(`${bay.id}/${item}`, time, () => {
      const finish = who && paintSeated(ctx, bay, who, spot, time)
      stamp(ctx, 'desk', room.desk, spot.x, spot.y)
      if (finish) finish()
      else if (item !== 'desk' || bay.built.has('laptop')) stamp(ctx, 'shut', room.shut, spot.x, spot.y)
    }))
    if (who) chips.push(() => (who.got ? paperChip(ctx, x, base - 47, who.got.kind) : chip(ctx, x, base - 47, who.figure.act.icon, time)))
  }
  // How the work of somebody stands is read at the own place, also while the person plays with them.
  const homeOf = ({ home }: Walker) => ({ x: turned(bay, spotOf(bay, home).x), y: spotOf(bay, home).y })
  for (const who of people.filter(one => one.isAstray && one.home !== 'door')) {
    const [{ x, y }, isOnSofa] = [homeOf(who), who.home.startsWith('sofa')]
    const top = y - (isOnSofa ? 37 : who.home === 'advisor' ? 38 : 35)
    const icon = isOnSofa ? 'done' : who.figure.act.icon
    if (who.got) chips.push(() => paperChip(ctx, x, top, who.got!.kind))
    else if (isOnSofa ? !isAsleep : icon !== 'sleep') chips.push(() => chip(ctx, x, top, icon, time))
  }
  for (const who of people) {
    if (isHeld(who) || who.seat !== null || isAway(who)) continue
    if (seated.has(who) || (who.isLeaving && who.isSettled && who.goal === 'door')) continue
    const isResting = who.isSettled && who.goal.startsWith('sofa')
    if (isResting && who.goal !== 'sofa:2' && bay.built.has('rug')) {
      let finish = () => {}
      add(70, () => (finish = paintResting(ctx, bay, who, isAsleep, time)))
      add(77, () => finish())
      if (who.got) chips.push(() => paperChip(ctx, who.x, 33, who.got!.kind))
      else if (!isAsleep) chips.push(() => chip(ctx, who.x, 33, 'done', time))
      continue
    }
    add(who.y, () => paintWalker(ctx, bay, who, time))
    const above = who.y - 44 + liftOf(personOf(bay.id, who.figure)) / 2 - 14
    if (who.got && !who.isAstray) chips.push(() => paperChip(ctx, who.x, above, who.got!.kind))
    else if (isResting && bay.room.isLit) chips.push(() => chip(ctx, who.x, above, 'done', time))
    if (who.errand) chips.push(() => paintPaper(ctx, bay, who, people.find(one => one.figure.id === who.errand?.to)))
  }
  inOrder(things)

  if (bay.party > 0) paintLights(ctx, bay, time)
  paintDust(ctx, bay.dust.map(one => ({ ...one, x: turned(bay, one.x) })))
  for (const draw of chips) draw()
  if (bay.room.waitingSeats > 0) {
    fill(ctx, INK, 77, 80, 18, 11)
    fill(ctx, '#ffe9a8', 78, 81, 16, 9)
    type(ctx, 7, INK, 'center')
    ctx.fillText(`+${bay.room.waitingSeats}`, 86, 88)
  }
  const sleeper = people[0]!.isAstray ? homeOf(people[0]!) : people[0]!
  if (isAsleep && bay.built.has('rug')) paintSnore(ctx, sleeper.x, sleeper.y - 28, time)
}
