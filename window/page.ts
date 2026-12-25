import { RARE } from '../hooks/people/rare'
import { floorOf, moodOf } from '../hooks/rooms'
import type { Look } from '../hooks/settings'
import type { Figure, FileCard, Limit, Office, Room, Work } from '../types'
import { newCard, newList } from './cards'
import type { Card } from './cards'
import { newBadge } from './badge'
import { addOptions } from './chooser'
import { live, newCat } from './cat'
import type { Bed } from './cat'
import { readDirector } from './director'
import { make, reword } from './dom'
import { byItself, possible, runEvent, startEvent, wonder } from './events'
import { EDGE, fairHeight, fairOf } from './fair'
import type { EventKind, Happening } from './events'
import { STRIP, stroll } from './guests'
import type { Floor, Guest } from './guests'
import { bodiesOf, bodyAt, carry, isShaken, land, landingY, letGo, lift, mouthOf, seatUnder, spotOfBody } from './hands'
import type { Body, Caught } from './hands'
import { DIALOGUES, LINES, MEOW, bubbleAt, deckOf, inRows } from './lines'
import { BOARD, DAYS, GAIN, TOP, boxOf, gainOf, leafOf, mouseOf, paintAway, paintBay, paintBayGround, paintBoard, paintCat, paintDark, paintDirectorName, paintDays, paintDust, paintGuests, paintHall, paintHeld, paintLaser, paintLounge, paintLoungeGround, paintMark, paintOwnScreen, paintScreen, paintSuite, paintSuiteEdge, paintSuiteGround, pileBox, shadow, sitterOf } from './paint'
import { keepIn, kept, newMemory } from './memory'
import { OPTIONS, paceOf, readChosen } from './options'
import type { Option } from './options'
import { boxFor, codeFor, isLine, isThere, nearestTo, readPlace, usualZoom, zoomIn } from './places'
import type { Desk, Place } from './places'
import { fairThings, paintFairGround, preparing } from './paintfair'
import { farAway, paintFires } from './paintfire'
import { paradeOf } from './paintparade'
import { newPlacer } from './placer'
import { fall, isShaking, leavesOf, propAt, propsOf, shake } from './props'
import type { Leaf } from './props'
import { SILENT_MS, readingOf } from './report'
import type { Heard } from './report'
import { newBook, newShop } from './nook'
import { guestOf, scene, sceneOf, setHead, setScene } from './scene'
import { BOOK, TREATS, buy, meet, payFor, readPurse, spend, store } from './shop'
import type { Purse } from './shop'
import type { WareId } from './wares'
import { asCodex, recordsOf } from '../hooks/codex'
import type { CodexReport } from '../hooks/codex'
import { DEFAULTS } from '../hooks/settings'
import { newSessions } from './sessions'
import { seatsOf, solidsOf } from './solids'
import type { Ground } from './solids'
import { forget, newLayer, setStage } from './stage'
import { FRAME, ROOMS, callerAfter, roomAt, suiteBox, suiteProps } from './suite'
import type { SuiteId } from './suite'
import { newTabs } from './tabs'
import { newCalendar } from './calendar'
import { countedOn, readDays, sumsOf, weeksOf } from './days'
import { EVERY, LATEST, isNewer, releaseOf, versionOf } from './news'
import { version } from '../.claude-plugin/plugin.json'
import { newSupport } from './support'
import { explain, newTips } from './tips'
import { usesOf } from './uses'
import { newWardrobe } from './wardrobe'
import { lengthOf as spanOf, lowOf, fileStateOf, howOf, isHidden, isListed, statusOf, tipOfFigure, tipOfBoard, tipOfFiles, tipOfRoom, tipOfSuite, todayOf } from './words'
import type { Tip } from './words'
import { BAND, LEAD_DESK, POD, advance, everyone, isAway, isHeld, listen, modeOf, needOf, newWorld, step, turned, zoomFor } from './world'
import type { Bay, Dust, Spot } from './world'
import { setTongue, spoken, tr, trIfOurs } from '../hooks/tongue'
import type { Text } from '../hooks/tongue'

type Report = { look?: number; at: number; office: Office }

declare global {
  interface Window {
    showOffice: (report: Report) => void
    showCodex: (at: number, report: CodexReport) => void
    fileOpened: (words: string, how: string) => void
  }
}

const POLL_MS = 1000
const QUIET_MS = 8000
const NOBODY: Office = { rooms: [], moreRooms: 0, limits: [], work: [] }
// The sign on the partition of an area, in page pixels at a zoom of 2. It grows with the picture.
const SIGN = { height: 25, letter: 13, edge: 8, most: 1.8 }
// A window a few pixels narrower than an area still counts as wide enough: its edges are bare floor.
const SLACK = 4

const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const canvas = byId<HTMLCanvasElement>('view')
const ctx = canvas.getContext('2d')!
const board = byId('cards')
const air = byId('air')
const lifted = byId<HTMLCanvasElement>('lifted')
const panel = byId('files')
const told = byId('told')
const note = byId('note')
const tips = newTips(byId('tip'))
for (const button of document.querySelectorAll('nav [aria-label]')) if (button instanceof HTMLButtonElement) explain(button, () => ({ title: button.getAttribute('aria-label')! }))
const drawer = byId('drawer')
const toggle = byId<HTMLButtonElement>('sessions')
const calls = { before: byId<HTMLButtonElement>('before'), after: byId<HTMLButtonElement>('after') }
const file = location.hash.slice(1)
const besideIt = (name: string) => file.replace(/office\.js$/, name)

const grip = byId('grip')
const pin = byId('top')
const sizer = byId('size')
const menu = byId('options')
const tools = document.querySelector('nav')!
const closet = byId('wardrobe')
const shopSheet = byId('store')
const bookSheet = byId('shelves')
const daySheet = byId('days')
const headSheet = byId('director')
const supportSheet = byId('support')
const sheets = [menu, closet, shopSheet, bookSheet, daySheet, headSheet, supportSheet]


const KEPT = 'agent-office'
// Where the middle of the window is on its screen: 0 is the left or upper end of the free part, and 1 the other one.
function middleNow() {
  const { availLeft = 0, availTop = 0, availWidth, availHeight } = screen as Screen & { availLeft?: number; availTop?: number }

  return { x: (screenX + outerWidth / 2 - availLeft) / availWidth, y: (screenY + outerHeight / 2 - availTop) / availHeight }
}
const settings = { place: readPlace({}, middleNow()), isTop: false }
try {
  const old = JSON.parse(kept(KEPT) ?? '{}')
  Object.assign(settings, { place: readPlace(old, middleNow()), isTop: old.isTop === true })
} catch {
  // Nothing that can be read was kept.
}
const keep = () => keepIn(KEPT, settings)

const OPTIONS_KEPT = 'agent-office-options'
const chosen = readChosen(kept(OPTIONS_KEPT))
setTongue(chosen.lang === 1 ? 'en' : 'vi')
document.documentElement.lang = spoken()
if (spoken() !== 'vi') reword(trIfOurs)
const CROWDS = [0, 0.5, 1, 1.6]

// The three rooms at the head of the office take the place of one area.
const world = Object.assign(newWorld(), { aside: POD })
const lessMotion = matchMedia('(prefers-reduced-motion: reduce)')
// Areas in one line are seen by moving sideways; areas in rows by moving down.
const view = { isRows: false, zoom: 4, width: 0, height: 0, along: 0, x: 0, y: 0, sign: 1, dpr: 1 }
// left: what the wheel has asked for and the picture has not moved yet.
const camera = { at: 0, goal: null as number | null, left: 0 }
const cat = newCat()
const PURSE_KEPT = 'agent-office-purse'
let purse = readPurse(kept(PURSE_KEPT))
// Coins that rise from an area, after its session has brought them in.
let gains: (Spot & { age: number; coins: number })[] = []
let happening: Happening | null = null
const PAUSES = [200, 200, 70]
let nextEventAt = 60 + Math.random() * 90
// While the button is down on bare floor, a dot of light is there for the cat.
let isLaserOn = false
let guests: Guest[] = []
let limits: readonly Limit[] = []
let codexLimits: readonly Limit[] = []
let heard: Heard = { look: 0, at: Date.now() }
let touchedAt = 0
let pointer: Spot | null = null
let follow: string | null = null

const rowOfBay = (bay: Bay) => world.rows[bay.row] ?? { y: 0, height: needOf(bay) }
// The first row begins with the wall above it, the others with a strip of the row before.
const MARGIN = 6
const startOf = (bay: Bay) => (!view.isRows ? bay.spot.x : bay.row === 0 ? 0 : bay.spot.y + TOP - MARGIN)
const lengthOf = (bay: Bay) => (view.isRows ? rowOfBay(bay).height + (bay.row === 0 ? TOP : MARGIN) : bay.size)
const totalOf = () => Math.max(view.isRows ? TOP + (world.rows[0]?.height ?? 0) : 0, ...world.bays.map(bay => startOf(bay) + lengthOf(bay)))
// In rows the rooms stand at the end of the first one. In one line they keep to the right edge of the window, over whatever is behind them.
const suiteNow = () => (view.isRows ? { x: world.across! - POD, y: 0, isOver: false } : { x: camera.at + view.along, y: 0, isOver: totalOf() > view.along })
const centred = (from: number, length: number) => from + length / 2 - view.along / 2
// Rows are read from the top, so an area comes to the top there; in one line it comes to the middle.
const goalOf = (bay: Bay, length: number) => limit(view.isRows || length > view.along ? startOf(bay) : centred(startOf(bay), length))

// The way down goes on to the end of the fair.
const belowOf = () => (world.rows.length === 0 ? 0 : TOP + endOf() + EDGE + fairHeight(Math.max(view.width, widestOf())) - totalOf())

function limit(at: number): number {
  const total = totalOf()
  if (view.isRows) return Math.max(0, Math.min(total + belowOf() - view.along, at))
  if (total <= view.along) return centred(0, total)

  return Math.max(-view.along * 0.25, Math.min(total - view.along * 0.75, at))
}

// The heights of an area without helpers and of one with a full bench.
const QUIET = 86
const BUSY = 134
const deskNow = (): Desk => ({ free: { w: screen.availWidth, h: screen.availHeight }, dpr: devicePixelRatio || 1, bar: tools.offsetHeight })
// How high the shared floor below the last row is.
const LOUNGE = 126

// At a new scale the areas take their new size at once; they slide only when the office itself changes.
let scaled = ''
function fit() {
  const box = canvas.getBoundingClientRect()
  view.dpr = devicePixelRatio || 1
  // Setting a canvas size wipes it, so only a real change may do that.
  const size = { width: Math.round(box.width * view.dpr), height: Math.round(box.height * view.dpr) }
  if (canvas.width !== size.width) canvas.width = size.width
  if (canvas.height !== size.height) canvas.height = size.height
  const { place } = settings
  view.isRows = !isLine(place)
  const tall = TOP + Math.max(BUSY, world.rows[0]?.height ?? 0)
  const most = zoomFor(view.isRows ? size.width / (POD - SLACK) : size.height / (tall + 4))
  view.zoom = Math.min(most, place.kind === 'strip' ? usualZoom(view.dpr) : zoomIn({ w: size.width, h: size.height }, view.dpr, world.bays.filter(bay => !bay.isLeaving).length))
  view.width = size.width / view.zoom
  view.height = size.height / view.zoom
  view.along = view.isRows ? view.height : Math.max(POD, view.width - POD)
  document.body.style.setProperty('--suite', view.isRows ? '' : `${Math.round((POD * view.zoom) / view.dpr)}px`)
  const columns = Math.max(1, Math.floor((view.width + SLACK) / POD))
  world.across = view.isRows ? columns * POD : null
  view.sign = Math.max(1, Math.min(SIGN.most, view.zoom / view.dpr / 2))
  const scale = [view.isRows, view.zoom, columns].join()
  if (scale !== scaled) {
    world.rows = []
    guests = []
    happening = null
    if (caught?.body.kind === 'guest') caught = null
    air.style.fontSize = `${TALK.letter * view.sign}px`
    for (const bay of world.bays) if (bay.size > 1 && !bay.isLeaving) Object.assign(bay, { size: POD, isPlaced: false })
    board.style.setProperty('--sign', `${SIGN.height * view.sign}px`)
    board.style.setProperty('--letter', `${SIGN.letter * view.sign}px`)
  }
  scaled = scale
  document.body.classList.toggle('is-rows', view.isRows)
}

const widestOf = () => Math.max(POD, world.across ?? 0, ...world.bays.map(bay => bay.spot.x + bay.size))

// Where the picture begins: the areas stand in the middle of a wide window, and a single line in the middle of its height.
function place() {
  if (view.isRows) {
    view.x = Math.max(-SLACK / 2, Math.floor((view.width - widestOf()) / 2))
    view.y = TOP - camera.at

    return
  }
  const free = view.height - TOP - (world.rows[0]?.height ?? QUIET)
  view.x = -camera.at
  // The shared floor below comes first; only what is left after it is split above and below.
  view.y = TOP + Math.floor(free > 0 ? Math.max(0, free - LOUNGE) / 2 : free)
}

function goTo(id: string, isUser = true) {
  const bay = world.bays.find(one => one.id === id)
  if (!bay) return
  if (isUser) touchedAt = performance.now()
  follow = id
  camera.left = 0
  camera.goal = goalOf(bay, view.isRows ? lengthOf(bay) : POD)
  if (world.isStill) camera.at = camera.goal
}

const isInView = (bay: Bay) => startOf(bay) + lengthOf(bay) * 0.6 > camera.at && startOf(bay) + lengthOf(bay) * 0.4 < camera.at + view.along

function currentId(): string | undefined {
  const chosen = world.bays.find(bay => bay.id === follow)
  if (chosen && (camera.goal !== null || isInView(chosen))) return chosen.id
  const middle = { x: (view.isRows ? view.width : view.along) / 2 - view.x, y: view.height / 2 - view.y }
  const far = (bay: Bay) => Math.hypot(bay.spot.x + bay.size / 2 - middle.x, view.isRows ? bay.spot.y + rowOfBay(bay).height / 2 - middle.y : 0)

  return [...world.bays].sort((a, b) => far(a) - far(b))[0]?.id
}

function moveCamera(seconds: number) {
  if (follow !== null && camera.goal !== null) {
    const bay = world.bays.find(one => one.id === follow)
    if (bay) camera.goal = goalOf(bay, lengthOf(bay))
  }
  if (camera.goal !== null) {
    camera.at += (camera.goal - camera.at) * (1 - Math.exp(-6 * seconds))
    if (Math.abs(camera.goal - camera.at) < 0.1 && world.bays.every(bay => Math.abs(bay.size - POD) < 0.1)) {
      camera.at = camera.goal
      camera.goal = null
    }

    return
  }
  const by = world.isStill ? camera.left : camera.left * (1 - Math.exp(-16 * seconds))
  camera.left -= by
  camera.at = limit(camera.at + by)
}

// The cat sleeps in its tree, or on the desk of a Claude: beside the computer, where it is most in the way.
function bedsNow(floor: Floor): Bed[] {
  const trees = (floor.fair?.wares ?? []).filter(one => one.id === 'cattree').map(({ x, base }) => ({ x, y: base + 4, on: { x: x + 2.5, y: base - 36.5 } }))
  const desks = world.bays.filter(bay => bay.lead.isSettled && !bay.isLeaving && isInView(bay)).map(bay => {
    const [x, y] = [bay.spot.x + turned(bay, LEAD_DESK.x + 12), bay.spot.y + LEAD_DESK.base]

    return { x, y: y + 6, on: { x, y: y - 14 } }
  })

  return [...trees, ...desks]
}
function moveCat(seconds: number) {
  const floor = floorNow()
  live(cat, floor, seconds, { from: -view.x, to: view.width - view.x }, isLaserOn ? handNow() : (happening?.mouse ?? null), bedsNow(floor))
  wonder(happening, cat)
}

// Now and then something happens in the office, or the person calls for it.
function call(kind: EventKind) {
  happening = startEvent(kind, guests, floorNow())
  drawNook()
}
// In one line of areas the shared floor can lie below the window: what happens there would be seen by nobody.
const ON_SHARED: readonly EventKind[] = ['pizza', 'conga', 'lion', 'penguins']
const ableNow = () => possible(floorNow()).filter(kind => view.isRows || view.height > TOP + endOf() + 90 || !ON_SHARED.includes(kind))
function direct(seconds: number) {
  gains = gains.map(one => ({ ...one, age: one.age + seconds })).filter(one => one.age < GAIN)
  if (happening !== null) {
    if (runEvent(happening, guests, floorNow(), seconds)) return
    happening = null
    nextEventAt = world.time + PAUSES[chosen.events]! * (0.6 + Math.random())
    drawNook()
  }
  if (world.time < nextEventAt || chosen.events === 0) return
  const kind = byItself(ableNow(), scene())
  if (kind !== null) call(kind)
}

const endOf = () => {
  const last = world.rows.at(-1)

  return last === undefined ? 0 : last.y + last.height + (view.isRows ? 6 : 24)
}

// The fair is below the shared floor, which a single line of areas has no room for.
const fairOn = (ground: Ground) => (view.isRows ? fairOf(purse, ground) : null)

// The floor that people stroll on: every area, and the sides of a wide window.
function floorNow(): Floor {
  const widest = widestOf()
  const side = Math.max(0, ((view.isRows ? view.width : view.along) - widest) / 2)
  const rooms = suiteNow()

  const calls = world.bays.flatMap(bay => {
    const mode = modeOf(bay)

    return mode === null ? [] : [{ id: bay.id, mode, lane: bay.row, from: bay.spot.x, to: bay.spot.x + POD, at: bay.spot.x + turned(bay, mode === 'dance' ? 133 : 44) }]
  })
  const isTaken = (lane: number, x: number) => {
    if (lane === 0 && !rooms.isOver && x > rooms.x && x < rooms.x + POD) return true
    const bay = world.bays.find(one => one.row === lane && x >= one.spot.x && x < one.spot.x + POD)
    const at = bay === undefined ? 0 : turned(bay, x - bay.spot.x)

    return (at > 8 && at < 66) || (at > 76 && at < 114) || (at > 118 && at < 146)
  }

  const ground = { rows: world.rows, from: -side, to: widest + side + (view.isRows || rooms.isOver ? 0 : POD), end: endOf() }
  const fair = fairOn(ground)

  const props = [...propsOf(world.bays, ground, fair), ...(rooms.isOver ? [] : suiteProps(rooms))]

  return { ...ground, calls, isTaken, solids: [...solidsOf(world.bays, ground), ...(rooms.isOver ? [] : [suiteBox(rooms)]), ...(fair?.solids ?? [])], seats: [...seatsOf(world.bays, ground), ...(fair?.seats ?? [])], fair, crowd: CROWDS[chosen.guests]!, uses: usesOf(props, world.bays), ...(!rooms.isOver && { shut: { from: rooms.x, to: rooms.x + POD } }), season: scene().season, isNight: scene().phase === 'night', isWild: chosen.wild === 1 }
}

const scenery = newLayer()
const LIGHTS = 0.7

function paint() {
  place()
  const today = sceneOf(new Date(), chosen, happening?.kind === 'ufo' ? happening.age / happening.lasts : null, happening !== null && view.y > 20 ? farAway(happening.fires) : [])
  if (today.season !== scene().season) forget()
  setScene(today)
  const { zoom, x: left, y: top, width, height } = view
  const moveOn = (on: CanvasRenderingContext2D, x: number, y: number) => setStage(on, zoom, Math.round((left + x) * zoom), Math.round((top + y) * zoom))
  const move = (x: number, y: number) => moveOn(ctx, x, y)
  ctx.imageSmoothingEnabled = false
  const floor = floorNow()
  const { fair = null } = floor
  const isSeen = (y: number, tall: number) => y + tall > -top && y - 4 < height - top
  const paintScreens = (on: CanvasRenderingContext2D, isInRow: (row: number) => boolean) => {
    moveOn(on, 0, 0)
    world.rows.forEach((row, i) => {
      if (!isInRow(i) || !isSeen(row.y, BAND)) return
      const standing = world.bays.filter(bay => bay.row === i)
      paintScreen(on, -left - 1, width - left + 1, row.y, [...new Set(standing.flatMap(bay => [bay.spot.x, bay.spot.x + bay.size]))].sort((a, b) => a - b))
    })
    for (const bay of world.bays) {
      if (!isInRow(bay.row) || !isSeen(bay.spot.y, BAND)) continue
      moveOn(on, bay.spot.x, bay.spot.y)
      paintOwnScreen(on, bay)
    }
  }
  const rooms = suiteNow()
  // Beside the rooms, or left of them when they stand over the areas.
  const besideRooms = (on: CanvasRenderingContext2D, draw: () => void) => {
    const [from, to] = [Math.round((left + rooms.x + FRAME.x) * zoom), Math.round((left + rooms.x + FRAME.x + FRAME.w) * zoom)]
    on.save()
    on.setTransform(1, 0, 0, 1, 0, 0)
    on.beginPath()
    on.rect(0, 0, from, on.canvas.height)
    if (!rooms.isOver) on.rect(to, 0, Math.max(0, on.canvas.width - to), on.canvas.height)
    on.clip()
    draw()
    on.restore()
  }
  const plates = { shop: tr('{n} xu', { n: purse.coins }), library: `${metNow()}/${BOOK.length}` }
  const page = pageNow()
  const counted = page === 'today' ? todayOf(work, Date.now()) : page === 'codex' ? codexLimits : limits
  const squares = weeksOf(days, Date.now(), DAYS.weeks)
  const standing = world.bays.map(({ spot, size, kit, isMirrored, built, room, row }) => [spot, size, kit, isMirrored, [...built], room.racks.length, row])
  // Whatever stands still, and nobody can stand behind. The lights of a feast change on the same beat as in paint.ts.
  const key = JSON.stringify([zoom, Math.round(left * zoom), Math.round(top * zoom), today, Math.floor(world.time / LIGHTS) % 2, isShaking(world.time) ? world.time : 0, page, codexLimits.length > 0, counted, squares, world.rows, standing, purse.owned, purse.stored, rooms, plates])
  scenery(ctx, key, on => {
    moveOn(on, 0, 0)
    paintHall(on, -left - 1, width - left + 1, -top, height - top, world.time)
    paintBoard(on, counted, page === 'today' || codexLimits.length === 0 ? null : page === 'codex' ? 'Codex' : 'Claude', Date.now())
    paintDays(on, squares)
    paintScreens(on, row => row > 0)
    moveOn(on, 0, 0)
    if (world.rows.length > 0) paintLoungeGround(on, -left - 1, width - left + 1, floor.end, height - top, world.time)
    if (world.rows.length > 0 && fair) paintFairGround(on, fair, -left - 1, width - left + 1, -top, height - top)
    const paintGrounds = () => {
      for (const bay of world.bays) {
        moveOn(on, bay.spot.x, bay.spot.y)
        paintBayGround(on, bay, rowOfBay(bay).height - needOf(bay))
      }
    }
    if (rooms.isOver) besideRooms(on, paintGrounds)
    else paintGrounds()
    moveOn(on, rooms.x, rooms.y)
    paintSuiteGround(on, plates)
  })
  move(0, 0)
  const extras = [...world.bays.flatMap(bay => everyone(bay).filter(who => who.seat !== null).map(who => sitterOf(ctx, bay, who, world.time))), ...leaves.map(leaf => leafOf(ctx, leaf)), ...gains.map(gain => gainOf(ctx, gain)), ...(happening?.box ? [boxOf(ctx, happening.box)] : []), ...(happening?.mouse ? [mouseOf(ctx, happening.mouse, world.time)] : []), ...paradeOf(ctx, happening, world.time)]
  const near = guests.filter(one => !isHeld(one) && one.x > -left - 12 && one.x < width - left + 12)
  paintGuests(ctx, near.filter(one => one.y < -2), extras.filter(one => one.y < -2), world.time)
  // Those by the wall stand behind the first partition.
  besideRooms(ctx, () => paintScreens(ctx, row => row === 0))
  move(rooms.x, rooms.y)
  paintSuiteEdge(ctx)
  const waiting = callers().length
  const isOut = guests.some(one => one.part === 'boss')
  paintSuite(ctx, { waiting, isOut, hot: openRoom() ?? roomHere() ?? null }, world.time)
  move(0, 0)
  if (world.rows.length > 0) paintLounge(ctx, -left - 1, width - left + 1, floor.end, height - top, near.filter(one => one.y >= floor.end && one.y < height - top + 50), extras.filter(one => one.y >= floor.end), fair && isSeen(fair.top - 10, fair.low) ? fairThings(ctx, fair, guests, -top, height - top, world.time, pointed !== null && world.time < pointed.until ? pointed.id : null) : [], world.time)
  // The cat keeps to the strip along the wall, where it is in nobody's way.
  const showCat = () => {
    const feeling = cat.joy > 0 ? 'heart' : cat.puzzled > 0 ? 'question' : null
    paintCat(ctx, cat.x, cat.y, cat.pause <= 0 && cat.joy <= 0, cat.isFacingLeft, world.time, feeling)
  }
  const isCatHere = !world.isStill && !isHeld(cat)
  if (isCatHere && cat.y <= STRIP) showCat()
  const isBetween = ({ y }: Spot) => y >= -2 && y < floor.end
  const paintAreas = () => {
    const loose = new Set(near.filter(isBetween))
    const looseExtras = new Set(extras.filter(isBetween))
    for (const bay of world.bays) {
      const row = rowOfBay(bay)
      const isHere = ({ x, y }: Spot) => x >= bay.spot.x && x < bay.spot.x + POD && y >= bay.spot.y && y < bay.spot.y + row.height
      const here = [...loose].filter(isHere)
      const extrasHere = [...looseExtras].filter(isHere)
      for (const one of here) loose.delete(one)
      for (const one of extrasHere) looseExtras.delete(one)
      if (!isSeen(bay.spot.y, row.height) || bay.spot.x + POD < -left - 4 || bay.spot.x > width - left) continue
      move(bay.spot.x, bay.spot.y)
      paintBay(ctx, bay, world.time, row.height - needOf(bay), here, extrasHere, hot === bay.id)
    }
    move(0, 0)
    paintGuests(ctx, [...loose], [...looseExtras], world.time)
  }
  if (rooms.isOver) besideRooms(ctx, paintAreas)
  else paintAreas()
  if (isCatHere && cat.y > STRIP) showCat()
  for (const bay of world.bays) {
    for (const who of everyone(bay).filter(one => isAway(one) && one.seat === null && !isHeld(one))) {
      move(bay.spot.x, bay.spot.y)
      paintAway(ctx, bay, who, world.time)
    }
  }
  move(0, 0)
  move(rooms.x, rooms.y)
  if (!isOut) paintDirectorName(ctx)
  move(0, 0)
  if (happening?.kind === 'fireworks' && fair) paintFires(ctx, happening, { left: floor.from, top: fair.top }, -left - 1, width - left + 1, height - top)
  if (isLaserOn) paintLaser(ctx, handNow(), world.time)
  if (happening?.kind === 'blackout') {
    const lamps = [...near, ...world.bays.filter(bay => bay.lead.isSettled).map(bay => ({ x: bay.spot.x + turned(bay, bay.lead.x), y: bay.spot.y + bay.lead.y }))]
    paintDark(ctx, -left - 1, width - left + 1, -top - 1, height - top + 1, lamps, happening.age, happening.lasts)
  }
  // The call is seen in the dark too.
  if (waiting > 0) {
    move(rooms.x, rooms.y)
    paintMark(ctx, waiting, world.time)
    move(0, 0)
  }
  if (caught !== null) {
    // The shadow lies on the seat that they would come down on.
    const seat = caught.floorY === null ? seatUnder(caught, floor, guests, world.bays) : caught.seat
    if (seat === null) shadow(ctx, caught.x, caught.floorY ?? landingY(floor, caught), 12)
    else shadow(ctx, seat.x, seat.y - 6, 14)
  }
  paintDust(ctx, dust)
  placeCards()
  showLifted()
}

// ---- play: everybody in the office can be picked up with the mouse, and now and then somebody says something.
// The one in the hand has a small canvas of its own, above the signs of the areas. The feet stand at foot.
const AIR = { w: 72, h: 84, foot: { x: 36, y: 80 } }
const TALK = { letter: 11, seconds: 4, least: 9, more: 11, gap: 9, call: 26 }
// The board on the wall has two pages. It turns by itself, and a click turns it for a while.
const PAGES = { limits: 9, today: 5, held: 10 }
let work: Work[] = []
type Page = 'claude' | 'codex' | 'today'
let turnedPage: { page: Page; at: number } = { page: 'claude', at: -Infinity }
// Claude and Codex have limits of their own. Whoever is not used has no page.
function pagesNow(): Page[] {
  const apps: Page[] = [...(limits.length > 0 || codexLimits.length === 0 ? (['claude'] as const) : []), ...(codexLimits.length > 0 ? (['codex'] as const) : [])]

  return chosen.board === 1 ? apps : chosen.board === 2 ? ['today'] : [...apps, 'today']
}
function pageNow(): Page {
  const pages = pagesNow()
  if (world.time - turnedPage.at < PAGES.held && pages.includes(turnedPage.page)) return turnedPage.page
  let left = world.time % pages.reduce((sum, page) => sum + (page === 'today' ? PAGES.today : PAGES.limits), 0)

  return pages.find(page => (left -= page === 'today' ? PAGES.today : PAGES.limits) < 0) ?? pages[0]!
}

let caught: Caught | null = null
let dust: Dust[] = []
let leaves: Leaf[] = []
// Where the mouse let somebody go. Until it moves on, no tooltip covers the landing.
let droppedAt: Spot | null = null

function handNow() {
  const { x, y } = pointer ?? { x: 0, y: 0 }
  const inside = (at: number, length: number) => Math.max(0, Math.min(length, (at * view.dpr) / view.zoom))

  return { x: inside(x, view.width) - view.x, y: inside(y, view.height) - view.y }
}

// Whatever is behind the rooms cannot be reached.
const isBehindRooms = () => suiteNow().isOver && roomHere() !== undefined
const underHand = () => (pointer === null || isBehindRooms() ? undefined : bodyAt(bodiesOf(world.bays, guests, world.isStill ? null : cat), handNow()))

let caughtAt = 0
// Whoever is picked up is met, which goes into the book.
function greet(guest: Guest) {
  if (guest.part !== null) return
  const known = meet(purse, guest.rare ?? guestOf(guest).kind)
  if (known === null) return
  keepPurse(known.purse)
  if (known.coins > 0) say(tr(known.entry.isRare ? 'Khách hiếm! Lần đầu gặp {name}: +{n} xu' : 'Lần đầu gặp {name}: +{n} xu', { name: tr(known.entry.name), n: known.coins }), 4)
}

function pickUp(body: Body) {
  if (caught !== null) putDown(caught)
  caught = lift(body)
  caughtAt = world.time
  if (body.kind === 'guest') greet(body.who)
  speak(talks.shout, body, body.kind === 'cat' ? MEOW.held : (body.kind === 'guest' && RARE.find(one => one.id === body.who.rare)?.line) || next.held())
}

const roomHere = () => (pointer === null || isMenuOpen() ? undefined : roomAt(suiteNow(), handNow()))
const propHere = () => (pointer === null ? undefined : propAt(propsOf(world.bays, floorNow(), floorNow().fair), handNow()))
const boothHere = () => isSupported && !isMenuOpen() && propHere()?.id.startsWith('fair/donate') === true
const LEAVES_MOST = 80
function knock() {
  const prop = propHere()
  if (world.isStill) return
  isLaserOn = prop === undefined
  if (prop === undefined) return
  shake(prop.id, world.time)
  leaves = [...leaves, ...leavesOf(prop)].slice(-LEAVES_MOST)
}

function openHand() {
  isLaserOn = false
  if (caught !== null) letGo(caught, floorNow(), guests, world.bays)
}

function putDown(one: Caught) {
  land(one, guests, floorNow(), world.isStill)
  // A short click on the cat is a stroke over its back.
  const isStroke = one.body.kind === 'cat' && world.time - caughtAt < 0.6
  if (isStroke) cat.joy = 3
  if (!world.isStill) dust.push({ x: one.x, y: one.y, age: 0 })
  speak(talks.shout, one.body, one.body.kind === 'cat' ? (isStroke ? MEOW.purr : MEOW.dropped) : one.flight !== null ? next.thrown() : isShaken(one) ? next.dizzy() : next.dropped())
  caught = null
  droppedAt = pointer
}

function moveHand(seconds: number) {
  leaves = fall(leaves, seconds)
  dust = dust.map(one => ({ ...one, age: one.age + seconds })).filter(one => one.age < 0.6)
  if (caught === null) return
  place()
  if (carry(caught, handNow(), view.height - view.y - 2, floorNow(), world.isStill && caught.floorY !== null ? Infinity : seconds)) putDown(caught)
}

function showLifted() {
  if (lifted.hidden !== (caught === null)) lifted.hidden = caught === null
  if (caught === null) return
  const { zoom, dpr } = view
  const [w, h] = [Math.round(AIR.w * zoom), Math.round(AIR.h * zoom)]
  if (lifted.width !== w || lifted.height !== h) Object.assign(lifted, { width: w, height: h })
  lifted.style.width = `${w / dpr}px`
  lifted.style.transform = `translate(${Math.round((view.x + caught.x - AIR.foot.x) * zoom) / dpr}px, ${Math.round((view.y + caught.y - AIR.foot.y) * zoom) / dpr}px)`
  const above = lifted.getContext('2d')!
  above.setTransform(1, 0, 0, 1, 0, 0)
  above.clearRect(0, 0, w, h)
  setStage(above, zoom, AIR.foot.x * zoom, AIR.foot.y * zoom)
  const isWriggling = !world.isStill && (caught.floorY === null || caught.flight !== null)
  paintHeld(above, caught.body, world.isStill ? 0 : caught.swing, isWriggling && world.time % 0.24 < 0.12 ? 1 : 0, caught.flight !== null && world.time % 0.3 < 0.15)
}

const isMenuOpen = () => [panel, ...sheets].some(one => !one.hidden) || sessions.isOpen()

function showHand() {
  const cursor = caught?.floorY === null ? 'grabbing' : isMenuOpen() ? '' : underHand() ? 'grab' : roomHere() || signHere() || isOnBoard() || isOnDays() || boothHere() || (!world.isStill && propHere()) ? 'pointer' : ''
  if (canvas.style.cursor !== cursor) canvas.style.cursor = cursor
}

type Talk = { node: HTMLElement; body: Body | null; until: number; size: { w: number; h: number }; isLeft: boolean }
const talkIn = (id: string): Talk => ({ node: byId(id), body: null, until: 0, size: { w: 0, h: 0 }, isLeft: false })
// One bubble for the strollers, who speak one at a time, and one for whoever is in the hand or was dropped just now.
const talks = { chat: talkIn('chat'), shout: talkIn('shout') }
const next = { idle: deckOf(LINES.idle), party: deckOf(LINES.party), alarm: deckOf(LINES.alarm), held: deckOf(LINES.held), dropped: deckOf(LINES.dropped), thrown: deckOf(LINES.thrown), dizzy: deckOf(LINES.dizzy) }
let talkAt = 5

function speak(talk: Talk, body: Body, words: string) {
  if (talks.chat.body?.who === body.who) hush(talks.chat)
  talk.node.textContent = inRows(words)
  talk.node.hidden = false
  Object.assign(talk, { body, until: world.time + TALK.seconds, size: { w: talk.node.offsetWidth, h: talk.node.offsetHeight } })
}

function hush(talk: Talk) {
  talk.body = null
  talk.node.hidden = true
}

// In page pixels.
function headOf(body: Body) {
  const { x, y } = caught?.body.who === body.who ? caught : spotOfBody(body)
  const unit = view.zoom / view.dpr

  return { x: (view.x + x) * unit, y: (view.y + y - mouthOf(body)) * unit }
}

function roomForTalk() {
  const bar = (button: HTMLElement) => (view.isRows && !button.hidden ? TALK.call : 0)
  const unit = view.zoom / view.dpr

  return { w: (view.isRows ? view.width : view.along) * unit, top: bar(calls.before), bottom: view.height * unit - bar(calls.after) }
}

const isIn = ({ x, y }: Spot, room: ReturnType<typeof roomForTalk>) => x > 0 && x < room.w && y > room.top && y < room.bottom

const pauseForTalk = () => (TALK.least + Math.random() * TALK.more) * (chosen.talk === 2 ? 0.4 : 1)
let answer: { who: Guest; line: string } | null = null

// The strollers by the wall are silent: a bubble beside them would hide the board with the limits.
function chatter() {
  if (world.time < talkAt || chosen.talk === 0) return
  const room = roomForTalk()
  if (answer !== null) {
    const { who, line } = answer
    answer = null
    if (guests.includes(who) && who.act !== null) speak(talks.chat, { kind: 'guest', who }, line)
    talkAt = world.time + TALK.seconds + pauseForTalk()

    return
  }
  // Two who have just begun to chat are heard first.
  const first = guests.find(one => one.act?.what === 'talk' && one.act.role === 0 && one.act.age < 1.5 && isIn(headOf({ kind: 'guest', who: one }), room))
  const second = guests.find(one => one.id === first?.act?.with)
  if (first && second) {
    const [question, line] = DIALOGUES[Math.floor(Math.random() * DIALOGUES.length)]!
    speak(talks.chat, { kind: 'guest', who: first }, question)
    answer = { who: second, line }
    talkAt = world.time + TALK.seconds

    return
  }
  const able = guests.filter(one => one.pause <= 0 && one.act === null && one.y > 0 && one !== talks.shout.body?.who && isIn(headOf({ kind: 'guest', who: one }), room))
  const who = able[Math.floor(Math.random() * able.length)]
  if (who === undefined) return
  speak(talks.chat, { kind: 'guest', who }, next[who.duty === null ? 'idle' : who.duty.mode === 'dance' ? 'party' : 'alarm']())
  talkAt = world.time + pauseForTalk()
}

function placeTalks() {
  const room = roomForTalk()
  for (const talk of [talks.chat, talks.shout]) {
    const { body, node, size } = talk
    if (body === null) continue
    const head = headOf(body)
    if (world.time > talk.until || (body.kind === 'guest' && !guests.includes(body.who)) || !isIn(head, room)) {
      hush(talk)
      continue
    }
    const { x, y, isLeft, tail } = bubbleAt(head, size, room, (TALK.gap * view.zoom) / view.dpr, talk.isLeft)
    talk.isLeft = isLeft
    const [transform, kind, tip] = [`translate(${x}px, ${y}px)`, isLeft ? 'talk is-left' : 'talk', `${tail}px`]
    if (node.style.transform !== transform) node.style.transform = transform
    if (node.className !== kind) node.className = kind
    if (node.style.getPropertyValue('--tail') !== tip) node.style.setProperty('--tail', tip)
  }
}

const cards = new Map<string, Card>()
// The area whose pile of files the person points at.
let hot: string | null = null

function placeCards() {
  const { zoom, dpr, sign } = view
  const unit = zoom / dpr
  for (const [id, { root, pile }] of cards) {
    if (world.bays.some(bay => bay.id === id)) continue
    root.remove()
    pile.remove()
    cards.delete(id)
  }
  for (const bay of world.bays) {
    let card = cards.get(bay.id)
    if (card === undefined) {
      card = newCard(() => showFiles(bay.id))
      cards.set(bay.id, card)
      board.append(card.root, card.pile)
      const { pile } = card
      pile.onpointerenter = pile.onfocus = () => (hot = bay.id)
      pile.onpointerleave = pile.onblur = () => (hot = hot === bay.id ? null : hot)
    }
    const { style } = card.root
    const height = SIGN.height * sign
    const x = Math.round((view.x + bay.spot.x + SIGN.edge) * zoom) / dpr
    const top = Math.round((view.y + bay.spot.y) * zoom) / dpr
    const y = Math.round(top + (BAND * unit - height) / 2)
    const width = Math.round((bay.size - 2 * SIGN.edge) * unit)
    const [transform, wide, clear] = [`translate(${x}px, ${y}px)`, `${width}px`, bay.isLeaving ? '0.4' : '1']
    if (style.transform !== transform) style.transform = transform
    if (style.width !== wide) style.width = wide
    if (style.opacity !== clear) style.opacity = clear
    card.fill(bay.room, bay.kit, Math.round((POD - 2 * SIGN.edge) * unit), SIGN.letter * sign, lowOf(bay.room, chosen.context))
    card.run(world.isStill ? 0 : world.time)
    const { style: spot } = card.pile
    const box = pileBox(bay)
    const [corner, w, h] = [`translate(${Math.round((view.x + bay.spot.x + box.x) * unit)}px, ${Math.round((view.y + bay.spot.y + box.y) * unit)}px)`, `${box.w * unit}px`, `${box.h * unit}px`]
    if (spot.transform !== corner) spot.transform = corner
    if (spot.width !== w) Object.assign(spot, { width: w, height: h })
    if (!bay.built.has('rug')) card.pile.hidden = true
  }
  const rooms = suiteNow()
  const covered = rooms.isOver ? `inset(0 calc(100% - ${Math.round((view.x + rooms.x + FRAME.x) * unit)}px) 0 0)` : ''
  if (board.style.clipPath !== covered) board.style.clipPath = covered
  for (const { id, x, button } of doors) {
    const place = `translate(${Math.round((view.x + rooms.x + x - 25) * unit)}px, ${Math.round((view.y + rooms.y + FRAME.y) * unit)}px)`
    if (button.style.transform !== place) Object.assign(button.style, { transform: place, width: `${50 * unit}px`, height: `${FRAME.h * unit}px` })
    const { title, state } = tipOfRoomAt(id)
    const words = `${title}. ${state}`
    if (button.getAttribute('aria-label') !== words) button.setAttribute('aria-label', words)
  }
  if (listed !== null) fileList.run(world.isStill ? 0 : world.time - listedAt)
  if (!closet.hidden) wardrobe.run(world.isStill ? 0 : world.time)
}

const opened = newMemory('agent-office-opened')
const removed = newMemory('agent-office-removed')
const hidden = newMemory('agent-office-cleared')

const stateOf = (file: FileCard) => fileStateOf(file, opened.at(file.key))

let listed: string | null = null
let listedAt = 0
const fileList = newList(panel, openFile, removeFiles, () => showFiles(null))
function showFiles(id: string | null) {
  if (id !== listed) listedAt = world.time
  const bay = world.bays.find(bay => bay.id === id && bay.room.files.length > 0)
  listed = bay === undefined ? null : id
  panel.hidden = bay === undefined
  if (bay) fileList.fill(bay.room, bay.kit, stateOf)
}

function removeFiles(files: readonly FileCard[]) {
  for (const { key } of files) removed.note(key)
  show(shown, '')
  say(files.length === 1 ? tr('Đã bỏ {name} khỏi danh sách. File trên máy vẫn còn.', { name: files[0]!.name }) : tr('Đã bỏ {n} file khỏi danh sách. File trên máy vẫn còn.', { n: files.length }), 4)
}

let saying = 0
function say(words: string, seconds: number) {
  clearTimeout(saying)
  told.textContent = words
  saying = window.setTimeout(() => (told.textContent = ''), seconds * 1000)
}

// The page can open and keep nothing outside itself. It asks the helper (frame.ps1) through its title, one thing at a time, and the helper answers in opened.js.
const ANSWER_MS = 6000
const noHelper = () => tr('Bấm “Mở văn phòng” trong Claude một lần, rồi thử lại.')
type Ask = { words: string; at: number; told: (how: string | null) => void }
const asks: Ask[] = []
let askCount = 0

// told: what to do with the answer; null when nobody answers.
function ask(verb: 'file' | 'open' | 'codex' | 'set' | 'look', about: string, told: Ask['told'] = () => {}) {
  askCount += 1
  asks.push({ words: `${Date.now().toString(36)}${askCount}.${verb}.${about}`, at: 0, told })
  if (asks.length === 1) sendAsk()
}
function sendAsk() {
  const [first] = asks
  showTitle()
  if (first === undefined) return
  first.at = Date.now()
  listenForAnswer(first)
}
function endAsk(how: string | null) {
  const first = asks.shift()
  first?.told(how)
  sendAsk()
}
function listenForAnswer(one: Ask) {
  if (asks[0] !== one) return
  if (Date.now() - one.at > ANSWER_MS) return endAsk(null)
  run(besideIt('opened.js'))
  setTimeout(() => listenForAnswer(one), 300)
}
window.fileOpened = (words, how) => {
  if (asks[0]?.words === words) endAsk(how)
}

const ANSWERS: Record<string, Text> = {
  shown: 'Đã mở {name}',
  select: 'Đã chỉ ra trong thư mục: {name}',
  folder: 'File không còn ở đó. Đã mở thư mục của {name}',
  gone: 'Không còn thấy {name}',
  failed: 'Không mở được {name}',
}
function openFile({ key, name }: FileCard) {
  showFiles(null)
  say(tr('Đang mở {name}…', { name }), ANSWER_MS / 1000)
  ask('file', key, how => {
    if (how === null) return say(`${tr('Chưa mở được {name}.', { name })} ${noHelper()}`, 10)
    if (how === 'shown' || how === 'select') opened.note(key)
    say(tr(ANSWERS[how] ?? 'Không mở được {name}', { name }), 4)
  })
}

function openSession({ id, name, app: whose }: Room) {
  const app = whose === 'codex' ? 'Codex' : 'Claude'
  const hex = id.replaceAll('-', '')
  if (!/^[0-9a-f]{32}$/.test(hex)) return
  say(tr('Đang mở {name} trong {app}…', { name, app }), ANSWER_MS / 1000)
  ask(whose === 'codex' ? 'codex' : 'open', hex, how => {
    if (how === null) say(`${tr('Chưa mở được {name}.', { name })} ${noHelper()}`, 10)
    else if (how === 'shown') say(tr('Đã mở {name} trong {app}.', { name, app }), 3)
    else say(tr('Không thấy {name} trong app {app}.', { name, app }), 6)
  })
}

const FRESH_MS = 5 * 60_000
const seen = new Map<string, number | null>()

// Off screen, an area that waits for the person or has just finished calls from the edge.
function showCalls() {
  for (const bay of world.bays) if (isInView(bay)) seen.set(bay.id, bay.room.since)
  const isDone = ({ id, room }: Bay) => room.lead.act.icon === 'done' && room.since !== null && Date.now() - room.since < FRESH_MS && seen.get(id) !== room.since
  const isNeeding = (bay: Bay) => moodOf(bay.room) === 'needs'
  const calling = world.bays.filter(bay => (isNeeding(bay) || isDone(bay)) && !bay.isLeaving && !isInView(bay))
  const firstOf = (bays: Bay[]) => bays.find(isNeeding) ?? bays[0]
  const before = firstOf(calling.filter(bay => startOf(bay) < camera.at).reverse())
  const after = firstOf(calling.filter(bay => startOf(bay) > camera.at))
  for (const [side, bay] of [['before', before], ['after', after]] as const) {
    const button = calls[side]
    button.hidden = bay === undefined
    if (bay === undefined) continue
    const arrow = side === 'before' ? (view.isRows ? '▲' : '◀') : view.isRows ? '▼' : '▶'
    const words = `${arrow} ${statusOf(bay.room, Date.now()).words}: ${bay.room.name}`
    if (button.textContent !== words) button.textContent = words
    button.classList.toggle('is-done', !isNeeding(bay))
    button.onclick = () => goTo(bay.id)
  }
}


// The area under the mouse, and the place in it as its paths know it.
function bayHere(): { bay: Bay; spot: Spot } | undefined {
  if (pointer === null) return undefined
  const { x, y } = handNow()
  const bay = world.bays.find(one => !one.isLeaving && x >= one.spot.x && x < one.spot.x + one.size && y >= one.spot.y - 3 && y < one.spot.y + rowOfBay(one).height - 3)

  return bay && { bay, spot: { x: turned(bay, x - bay.spot.x), y: y - bay.spot.y } }
}
const isOnSign = ({ y }: Spot) => y < BAND + 2
function isOver(board: Spot & { w: number; h: number }): boolean {
  const { x, y } = handNow()

  return pointer !== null && x > board.x && x < board.x + board.w && y > board.y && y < board.y + board.h
}
const isOnBoard = () => isOver(BOARD)
const isOnDays = () => isOver(DAYS)
const signHere = () => {
  const here = bayHere()

  return here !== undefined && isOnSign(here.spot) ? here.bay : undefined
}

function tipHere(): { tip: Tip; x: number; y: number } | null {
  if (isMenuOpen()) return null
  const files = world.bays.find(bay => bay.id === hot)?.room.files ?? []
  if (hot !== null && files.length > 0) {
    const at = cards.get(hot)!.pile.getBoundingClientRect()

    return { tip: tipOfFiles(files, stateOf), x: at.right + 8, y: at.top + 18 }
  }
  if (pointer === null || pointer === droppedAt || caught !== null) return null
  const under = (tip: Tip) => ({ tip, x: pointer!.x + 16, y: pointer!.y + 18 })
  const room = roomHere()
  if (room !== undefined) return under(tipOfRoomAt(room))
  if (boothHere()) return under({ title: 'Donate me', note: tr('Bấm để xem cách ủng hộ') })
  if (isOnBoard()) return under(pageNow() === 'codex' ? tipOfBoard(codexLimits, todayOf(work, Date.now()), tr('Hạn mức token của Codex')) : tipOfBoard(limits, todayOf(work, Date.now())))
  if (isOnDays()) {
    const { turns, ms } = sumsOf(days, Date.now()).week

    return under({ title: tr('Lịch làm việc'), state: tr('Tuần này: {turns} lượt xong, {time} làm việc', { turns, time: spanOf(ms) }), note: tr('Bấm để phóng to') })
  }
  const here = bayHere()
  if (here === undefined) return null
  const { bay, spot } = here
  const who = [bay.lead, ...bay.helpers.values()].find(one => Math.abs(one.x - spot.x) < 12 && spot.y < one.y + 12 && spot.y > one.y - 32)
  if (who) return under(tipOfFigure(who.figure))

  if (!isOnSign(spot)) return null
  const tip = tipOfRoom(bay.room, Date.now(), chosen.context)

  return under({ ...tip, note: [tip.note, howOf(bay.room)].filter(Boolean).join('\n') })
}

const sessions = newSessions(drawer, toggle, {
  go: goTo,
  start: openSession,
  low: () => chosen.context,
  hide(id) {
    hidden.note(id)
    show(shown, noneOpen())
  },
  bring(id) {
    hidden.forget(id)
    show(shown, noneOpen())
  },
})

// Unseen letters at the end of the title tell the helper beside this window (frame.ps1) what the person chose.
const SIGNS = { ours: '\u2063', top: '\u2061', ask: '\u2064', dock: '\u206A', pull: '\u206B' }
const unseen = (words: string) => [...words].map(letter => letter.charCodeAt(0).toString(2).padStart(7, '0')).join('').replaceAll('0', '\u200B').replaceAll('1', '\u200C')

let isPulled = false
function showTitle() {
  const count = world.bays.filter(bay => !bay.isLeaving).length
  const words = count === 0 ? tr('Phòng làm việc') : `${tr('Phòng làm việc')} · ${tr('{n} session', { n: count })}`
  const title = `${words}${SIGNS.ours}${settings.isTop ? SIGNS.top : ''}${isPulled ? SIGNS.pull : ''}${SIGNS.dock}${unseen(codeFor(settings.place, deskNow()))}${asks[0] ? SIGNS.ask + unseen(asks[0].words) : ''}`
  if (document.title !== title) document.title = title
}

function showPin() {
  pin.setAttribute('aria-pressed', String(settings.isTop))
  showTitle()
}

let current: string | undefined
function markCurrent() {
  const id = currentId()
  if (id === current) return
  current = id
  sessions.mark(id)
}

// The character and the decoration that the person chose. They show at once here, and reach the sessions through the settings file.
const LOOKS_KEPT = 'agent-office-looks'
const looks: Record<string, Look> = JSON.parse(kept(LOOKS_KEPT) ?? '{}')
function dressedUp(room: Room): Room {
  const look = looks[room.id]

  return look === undefined ? room : { ...room, kit: look.kit, lead: { ...room.lead, tint: look.tint ?? 0 } }
}
const notKept = (how: string | null) => how !== 'shown' && say(`${tr('Chưa lưu được cho mọi session.')} ${noHelper()}`, 8)
const wardrobe = newWardrobe(closet, (id, look) => {
  looks[id] = look
  keepIn(LOOKS_KEPT, looks)
  show(shown, noneOpen())
  const tint = look.tint === null ? 'xxxx' : String(look.tint).padStart(4, '0')
  ask('look', `${id.replaceAll('-', '')}${tint}${look.kit?.toString(16) ?? 'x'}`, notKept)
}, () => (closet.hidden = true))
function openWardrobe(bay: Bay) {
  closeMenus()
  closet.hidden = false
  wardrobe.show(bay.room, bay.kit, looks[bay.id] ?? { tint: bay.room.lead.tint === 0 ? null : bay.room.lead.tint, kit: bay.room.kit ?? null })
}

const DIRECTOR_KEPT = 'agent-office-director'
let director = readDirector(kept(DIRECTOR_KEPT))
setHead(director)
const badge = newBadge(byId('badge'), next => {
  // On a tour through the office the old pictures of the director would stay.
  if (next.face !== director.face) forget()
  director = next
  keepIn(DIRECTOR_KEPT, director)
  setHead(director)
})
function chooseDirector() {
  closeMenus()
  headSheet.hidden = false
  badge.show(director)
}

// ---- the booth at the fair where one can thank the author. It opens only when there is a way to do so: see support.ts.
let isSupported = false
function openSupport() {
  closeMenus()
  supportSheet.hidden = false
}
byId('support-shut').onclick = closeMenus

// ---- the three rooms: a call to the person, the shop and the book
const callers = () => world.bays.filter(bay => !bay.isLeaving && moodOf(bay.room) === 'needs')
const metNow = () => BOOK.filter(({ id }) => purse.met[id]).length
const openRoom = (): SuiteId | undefined => (!shopSheet.hidden ? 'shop' : !bookSheet.hidden ? 'library' : undefined)
const tipOfRoomAt = (id: SuiteId) => tipOfSuite(id, { waiting: callers().map(bay => bay.room.name), coins: purse.coins, met: metNow(), all: BOOK.length })
let answered: string | null = null
function enter(id: SuiteId) {
  if (id !== 'director') {
    closeMenus()
    ;(id === 'shop' ? shopSheet : bookSheet).hidden = false

    return drawNook()
  }
  const bay = callerAfter(callers(), answered)
  if (bay === undefined) return chooseDirector()
  answered = bay.id
  goTo(bay.id)
  openSession(bay.room)
}
const doors = ROOMS.map(({ id, x }) => ({ id, x, button: byId(`room-${id}`) }))
for (const { id, button } of doors) button.onclick = () => enter(id)
for (const id of ['store-shut', 'shelves-shut', 'days-shut', 'director-shut']) byId(id).onclick = closeMenus

// Goes to something of the shop at the fair, and points at it for a while: each has a home of its own there, not the next free place.
const POINTS = 8
let pointed: { id: WareId; until: number } | null = null
function showWare(id: WareId) {
  const ware = floorNow().fair?.wares.find(one => one.id === id)
  if (ware === undefined) return
  closeMenus()
  touchedAt = performance.now()
  follow = null
  camera.left = 0
  camera.goal = limit(TOP + ware.base - ware.tall / 2 - view.along / 2)
  if (world.isStill) camera.at = camera.goal
  pointed = { id, until: world.time + POINTS }
}
const shop = newShop(byId('shop'), {
  buy(id) {
    const next = buy(purse, id)
    if (next === null) return
    keepPurse(next)
    if (view.isRows) return showWare(id)
    closeMenus()
    say(tr('Đã mua. Hội chợ không hiện khi cửa sổ là dải trên hoặc dưới.'), 5)
  },
  store(id) {
    keepPurse(store(purse, id))
    if (view.isRows && !purse.stored.includes(id)) showWare(id)
  },
  find: showWare,
  call(kind) {
    const next = spend(purse, TREATS.find(one => one.id === kind)!.price)
    if (next === null || happening !== null) return
    keepPurse(next)
    call(kind)
    closeMenus()
  },
})
const book = newBook(byId('book'))
const calendar = newCalendar(byId('squares'))
function openDays() {
  closeMenus()
  daySheet.hidden = false
  calendar.draw(days, Date.now())
}
function drawNook() {
  byId('coins').textContent = tr('{n} xu', { n: purse.coins })
  if (!shopSheet.hidden) shop.draw(purse, happening === null && !world.isStill ? ableNow() : [])
  if (!bookSheet.hidden) book.draw(purse)
}
function keepPurse(next: Purse) {
  purse = next
  keepIn(PURSE_KEPT, purse)
  drawNook()
}
const DAYS_KEPT = 'agent-office-days'
let days = readDays(kept(DAYS_KEPT))
function countDays() {
  const next = countedOn(days, work, Date.now())
  if (next === days) return
  days = next
  keepIn(DAYS_KEPT, days)
  if (!daySheet.hidden) calendar.draw(days, Date.now())
}
// Finished turns bring coins, each once. They rise from the area of their session.
function earn() {
  const { purse: next, won } = payFor(purse, work, Date.now())
  if (won.length === 0) return
  keepPurse(next)
  for (const { name, coins } of won) {
    const bay = world.bays.find(one => one.room.name === name)
    if (bay) gains.push({ x: bay.spot.x + turned(bay, 65), y: bay.spot.y + 40, age: 0, coins })
  }
}

// Says once when a session has little context left, and again only after there was more of it. What was low when the window opened stands on the sign anyway.
const EASED = 10
const told4low = new Set<string>()
function tellLow(rooms: readonly Room[], isFirst: boolean) {
  for (const room of rooms) {
    const left = lowOf(room, chosen.context)
    if (left === null) {
      if ((room.lead.left ?? 0) >= chosen.context + EASED) told4low.delete(room.id)
      continue
    }
    if (!told4low.has(room.id) && !isFirst && !room.isAway) say(tr('{name} sắp hết context: còn {n}%', { name: room.name, n: left }), 10)
    told4low.add(room.id)
  }
}

const noneOpen = () => tr('Chưa có session nào đang mở.')
let shown = NOBODY
function show(whole: Office, words: string) {
  shown = whole
  const away = whole.rooms.filter(room => isHidden(room, hidden.at(room.id)))
  const here = whole.rooms.filter(room => !away.includes(room))
  const office = { ...whole, rooms: here.map(room => ({ ...dressedUp(room), files: room.files.filter(file => isListed(file, removed.at(file.key))) })) }
  const known = new Set(world.bays.map(bay => bay.id))
  const isFirst = !world.isOpen
  limits = office.limits
  work = whole.work ?? []
  earn()
  countDays()
  tellLow(here, isFirst)
  listen(world, office)
  if (!callers().some(bay => bay.id === answered)) answered = null
  if (chosen.party === 0) for (const bay of world.bays) bay.party = 0
  note.textContent = office.rooms.length > 0 ? '' : away.length > 0 ? tr('Mọi session đều đang được ẩn.') : words
  showTitle()
  sessions.fill(office.rooms, away)
  if (listed !== null) showFiles(listed)
  current = undefined
  fit()
  if (isFirst) {
    camera.at = limit(0)

    return
  }
  const newest = office.rooms.filter(room => !known.has(room.id)).at(-1)
  if (newest && performance.now() - touchedAt > QUIET_MS) goTo(newest.id, false)
}

// ---- two sources: a session of Claude writes for all of them, and the helper of the window reads what the Codex app does.
let claude: { office: Office; words: string } | null = null
let codex: { at: number; report: CodexReport } | null = null
function refresh() {
  const now = Date.now()
  const others = codex === null || chosen.codex === 0 ? NOBODY : floorOf(recordsOf(codex.report, codex.at, now), now, { ...DEFAULTS, done: chosen.done, open: chosen.open })
  const { office, words } = claude ?? { office: NOBODY, words: noneOpen() }
  codexLimits = others.limits
  show({ ...office, rooms: [...office.rooms, ...others.rooms.map(asCodex)], work: [...(office.work ?? []), ...others.work] }, words)
}
window.showCodex = (at, report) => (codex = { at, report })

let pictures: Iterator<unknown> | null = null
function prepare() {
  pictures ??= floorNow().fair ? preparing(floorNow().fair!) : null
  if (pictures?.next().done !== true) setTimeout(prepare, 150)
}
setTimeout(prepare, 1500)

window.showOffice = ({ look = 1, at, office }) => {
  const reading = readingOf(look, heard, Date.now())
  if (reading === 'reload') location.reload()
  if (reading === 'reload' || reading === 'skip') return
  heard = { look, at }
  if (reading === 'old') claude = { office: NOBODY, words: tr('Các session đang mở còn chạy bản cũ. Hãy nhắn một câu ở một session để nó lên bản mới.') }
  else if (Date.now() - at < SILENT_MS) claude = { office, words: noneOpen() }
  else return
  refresh()
}

// A docked window takes a strip of the screen and gives it back a moment after it leaves: then the other sizes have their room again.
let free = ''
function watchScreen() {
  const now = [screen.availWidth, screen.availHeight].join()
  if (now === free) return
  free = now
  showTitle()
  takeSoon()
}

// The person can pull the window to another end of the screen. The helper lays it at the nearest place there, and the page learns from where it is which one that was.
let pulledAt = Infinity
function watchPlace() {
  if (performance.now() - pulledAt < PULLED_MS) return
  pulledAt = Infinity
  setPlace(nearestTo(settings.place, middleNow()))
}

function poll() {
  watchScreen()
  if (pulledAt < Infinity) watchPlace()
  // Claude comes first when both are there; without Claude the window goes by itself.
  if (Date.now() - heard.at > SILENT_MS) claude = null
  if (claude === null && performance.now() > POLL_MS) refresh()
  run(besideIt('codex.js'))
  run(file)
}

function run(url: string) {
  const script = document.createElement('script')
  // In the order in which they were asked for.
  script.async = false
  script.src = `${url}?${Date.now()}`
  script.onload = script.onerror = () => script.remove()
  document.head.append(script)
}

// The picture follows the hand of the person faster than it moves by itself.
const isLively = () => caught !== null || isLaserOn || camera.goal !== null || Math.abs(camera.left) > 0.5
// A frame is asked for shortly before it is due: a page that asks at each beat of the screen works at each beat, also when it draws nothing.
const EARLY_MS = 9

let drawnAt = 0
function frame(time: number) {
  setTimeout(() => requestAnimationFrame(frame), Math.max(0, time + 1000 / paceOf(chosen.pace, isLively()) - EARLY_MS - performance.now()))
  const seconds = Math.min(0.1, (time - drawnAt) / 1000)
  drawnAt = time
  world.isStill = lessMotion.matches
  step(world, seconds)
  moveCamera(seconds)
  if (!world.isStill) moveCat(seconds)
  if (!world.isStill || guests.length === 0) guests = stroll(guests, floorNow(), world.isStill ? 0 : seconds)
  if (world.isStill) {
    gains = []
    happening = null
  } else direct(seconds)
  moveHand(seconds)
  paint()
  showCalls()
  chatter()
  placeTalks()
  showHand()
  tips.show(tipHere())
  markCurrent()
}

function closeMenus() {
  showFiles(null)
  showOptions(false)
  sessions.open(false)
  for (const sheet of sheets) sheet.hidden = true
}
toggle.onclick = () => {
  const isOpening = !sessions.isOpen()
  closeMenus()
  sessions.open(isOpening)
}

function follows(event: MouseEvent) {
  const box = canvas.getBoundingClientRect()
  pointer = { x: event.clientX - box.left, y: event.clientY - box.top }
}
canvas.addEventListener('pointerdown', event => {
  const wasOpen = isMenuOpen()
  closeMenus()
  if (wasOpen || event.button !== 0 || !event.isPrimary) return
  follows(event)
  // Also when the button comes up outside the picture, or outside the window.
  canvas.setPointerCapture(event.pointerId)
  const body = underHand()
  if (body === undefined) {
    const room = roomAt(suiteNow(), handNow())
    const bay = signHere()
    if (room !== undefined) enter(room)
    else if (bay !== undefined) openSession(bay.room)
    else if (isOnDays()) openDays()
    else if (isOnBoard()) turnedPage = { page: pagesNow()[(pagesNow().indexOf(pageNow()) + 1) % pagesNow().length]!, at: world.time }
    else if (boothHere()) openSupport()
    else knock()

    return
  }
  pickUp(body)
})
canvas.addEventListener('contextmenu', event => {
  event.preventDefault()
  follows(event)
  const room = roomAt(suiteNow(), handNow())
  const here = bayHere()
  if (room === 'director') chooseDirector()
  else if (room === undefined && here !== undefined) openWardrobe(here.bay)
})
canvas.addEventListener('pointermove', event => {
  follows(event)
  if (event.buttons === 0) openHand()
})
// The button is up, also outside the window, or the system took the pointer away. Edge does not send the last one each time.
for (const end of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(end, openHand)
canvas.addEventListener('pointerleave', () => (pointer = null))
// The wheel is the only way to look around. With Ctrl it would change the zoom of the browser, which blurs the picture.
byId('hall').addEventListener(
  'wheel',
  event => {
    if ([panel, drawer, ...sheets].some(one => one.contains(event.target as Node))) return
    event.preventDefault()
    if (event.ctrlKey) return
    const lines = event.deltaMode === 1 ? 32 : 1
    touchedAt = performance.now()
    follow = null
    camera.goal = null
    camera.left += ((Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY) * lines * view.dpr) / view.zoom
  },
  { passive: false },
)
addEventListener('wheel', event => event.ctrlKey && event.preventDefault(), { passive: false })
addEventListener('keydown', event => {
  if (event.ctrlKey && ['+', '-', '=', '0'].includes(event.key)) event.preventDefault()
  if (event.key === 'Escape') {
    closeMenus()
    return
  }
  if (event.target instanceof HTMLInputElement) return
  if (event.key === '/') {
    event.preventDefault()
    toggle.click()
  }
  if (!event.key.startsWith('Arrow') || world.bays.length === 0 || isMenuOpen()) return
  event.preventDefault()
  const next = beside(event.key)
  if (next) goTo(next.id)
})

function beside(key: string): Bay | undefined {
  const index = world.bays.findIndex(bay => bay.id === currentId())
  const from = world.bays[index]
  const by = key === 'ArrowRight' || key === 'ArrowDown' ? 1 : -1
  if (from === undefined || !view.isRows || key === 'ArrowLeft' || key === 'ArrowRight') return world.bays[index + by]
  const row = world.bays.filter(bay => bay.row === from.row + by)

  return row.sort((a, b) => Math.abs(a.spot.x - from.spot.x) - Math.abs(b.spot.x - from.spot.x))[0]
}

function refit(isUser = false) {
  openHand()
  const id = currentId()
  fit()
  step(world, 0)
  if (id !== undefined) goTo(id, isUser)
  if (camera.goal !== null) camera.at = camera.goal
  if (world.isOpen) paint()
}

// ---- the place of the window. The helper (frame.ps1) lays it there; only when it does not, the page does what it can.
const DOCKED_MS = 1500
const PULLED_MS = 2500
let settling = 0
function takeSoon() {
  clearTimeout(settling)
  settling = window.setTimeout(takePlace, DOCKED_MS)
}
function takePlace() {
  const desk = deskNow()
  if (isThere(settings.place, { w: innerWidth, h: innerHeight }, desk)) return
  const { x, y, w, h } = boxFor(settings.place, desk)
  const { availLeft = 0, availTop = 0 } = screen as Screen & { availLeft?: number; availTop?: number }
  resizeTo(Math.min(desk.free.w, w + outerWidth - innerWidth), Math.min(desk.free.h, h + outerHeight - innerHeight))
  moveTo(availLeft + x, availTop + y)
}
addEventListener('resize', takeSoon)

function setPlace(place: Place) {
  settings.place = place
  keep()
  showTitle()
}
const pageOf = newTabs(byId('tabs'), byId('pages'), OPTIONS)
const placer = newPlacer(pageOf('window'), place => {
  setPlace(place)
  placer.draw(place, deskNow())
  takeSoon()
  refit(true)
})
function changeOption(option: Option, value: number) {
  chosen[option.key] = value
  keepIn(OPTIONS_KEPT, chosen)
  // The page says each text once, when it makes it: so for another language it begins again.
  const told = (how: string | null) => (option.key === 'lang' && how === 'shown' ? location.reload() : notKept(how))
  if (option.isShared) ask('set', `${option.key}${value}`, told)
  // Without motion nobody walks in or out.
  if (option.key === 'guests' && world.isStill) guests = []
  if (option.key === 'party' && value === 0) for (const bay of world.bays) bay.party = 0
  if (option.key === 'news') {
    // Who turns it on wants to know now.
    askAt = 0
    showNews()
    void askNews()
  }
  if (option.key === 'context') show(shown, noneOpen())
}
for (const { id, options } of OPTIONS) addOptions(pageOf(id), options, chosen, changeOption)
newSupport(byId('thanks'), () => {
  if (isSupported) return
  isSupported = true
  const button = Object.assign(make('button', 'wide', 'Donate me'), { type: 'button', onclick: openSupport })
  pageOf('general').append(button)
})

// ---- a newer version. The window asks GitHub only when the person has turned this on, and not more often than twice a day.
const NEWS_KEPT = 'agent-office-news'
const newsNode = Object.assign(make('a', 'wide news'), { target: '_blank', rel: 'noreferrer', hidden: true })
pageOf('general').prepend(newsNode)
let news: { at: number; version: string | null } = { at: 0, version: null }
try {
  const { at, version: found } = JSON.parse(kept(NEWS_KEPT) ?? '{}') ?? {}
  news = { at: typeof at === 'number' ? at : 0, version: versionOf(found) }
} catch {
  // Nothing that can be read was kept.
}
function showNews() {
  const found = chosen.news === 1 && news.version !== null && isNewer(news.version, version) ? news.version : null
  newsNode.hidden = found === null
  sizer.classList.toggle('has-news', found !== null)
  if (found === null) return
  newsNode.href = releaseOf(found)
  newsNode.textContent = tr('Có bản {version} · Xem có gì mới', { version: found })
}
let askAt = news.at + EVERY.asked
async function askNews() {
  if (chosen.news !== 1 || Date.now() < askAt) return
  askAt = Date.now() + EVERY.failed
  try {
    const answer = await fetch(LATEST, { credentials: 'omit', referrerPolicy: 'no-referrer' })
    const found = versionOf((await answer.json()).tag_name)
    if (found === null) return
    const isFresh = found !== news.version && isNewer(found, version)
    news = { at: Date.now(), version: found }
    askAt = news.at + EVERY.asked
    keepIn(NEWS_KEPT, news)
    showNews()
    if (isFresh) say(tr('Có bản {version}. Mở Tùy chọn để xem.', { version: found }), 10)
  } catch {
    // No way out to the network: it asks again later.
  }
}
showNews()
void askNews()
setInterval(() => void askNews(), EVERY.failed)

function showOptions(isOpen: boolean) {
  menu.hidden = !isOpen
  sizer.setAttribute('aria-expanded', String(isOpen))
  if (isOpen) placer.draw(settings.place, deskNow())
}
byId('options-shut').onclick = () => showOptions(false)
sizer.onclick = () => {
  const isOpening = menu.hidden
  closeMenus()
  showOptions(isOpening)
}

new ResizeObserver(() => refit()).observe(canvas)
pin.onclick = () => {
  settings.isTop = !settings.isTop
  keep()
  showPin()
}

// Without its frame the window is moved by this handle. The helper moves it: a browser keeps a page on the screen where it is.
function pullWindow(isHeld: boolean) {
  if (isPulled && !isHeld) pulledAt = performance.now()
  isPulled = isHeld
  showTitle()
}
grip.addEventListener('pointerdown', event => {
  grip.setPointerCapture(event.pointerId)
  pullWindow(true)
})
for (const end of ['pointerup', 'pointercancel', 'lostpointercapture']) grip.addEventListener(end, () => pullWindow(false))
byId('shut').onclick = () => close()

keep()
showPin()
fit()
takeSoon()
if (file.startsWith('file:///') && file.endsWith('/agent-office/office.js')) {
  poll()
  setInterval(poll, POLL_MS)
  requestAnimationFrame(frame)
} else {
  note.textContent = tr('Hãy mở cửa sổ này bằng nút "Mở văn phòng" trong pane agent-office.')
}
