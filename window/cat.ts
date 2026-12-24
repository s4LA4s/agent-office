import { STRIP, wayTo } from './guests'
import type { Floor } from './guests'
import { advance } from './world'
import type { Spot } from './world'

// Where the cat gets up into a bed, and where it lies then.
export type Bed = Spot & { on: Spot }
// The office cat. prey: a dot of light or a mouse; joy: for how long it still purrs; puzzled: for how long it still wonders where the prey went.
export type Cat = Spot & { path: Spot[]; pause: number; isFacingLeft: boolean; joy: number; puzzled: number; isHunting: boolean; looksAt: number; bed: Bed | null; isInBed: boolean }
export const newCat = (): Cat => ({ x: 60, y: STRIP, path: [], pause: 2, isFacingLeft: false, joy: 0, puzzled: 0, isHunting: false, looksAt: 0, bed: null, isInBed: false })

const PACE = { stroll: 26, home: 80, hunt: 96 }
const CATCH = 5
const LOOK = 0.25
const NAP = 0.3

type Dice = () => number
const homeOf = (floor: Floor, x: number) => ({ x: Math.max(floor.from + 8, Math.min(floor.to - 8, x)), y: STRIP })

function getUp(cat: Cat) {
  if (cat.isInBed) Object.assign(cat, { x: cat.bed!.x, y: cat.bed!.y })
  Object.assign(cat, { bed: null, isInBed: false })
}

// seen: the part of the wall in the window; beds: where the cat can sleep now.
export function live(cat: Cat, floor: Floor, seconds: number, seen: { from: number; to: number }, prey: Spot | null, beds: readonly Bed[], roll: Dice = Math.random) {
  // In the hand of the person it has no bed any more.
  if (cat.pause === Infinity) return void Object.assign(cat, { bed: null, isInBed: false })
  cat.joy = Math.max(0, cat.joy - seconds)
  if (prey !== null) return hunt(cat, floor, seconds, prey)
  if (cat.isHunting) Object.assign(cat, { isHunting: false, puzzled: 2.2, path: [], pause: 2.2 })
  cat.puzzled = Math.max(0, cat.puzzled - seconds)
  if (cat.joy > 0) return
  // A bed can be put away, or move with its area.
  if (cat.isInBed && !beds.some(one => Math.hypot(one.x - cat.bed!.x, one.y - cat.bed!.y) < 1)) cat.pause = 0.01
  if (cat.pause > 0) {
    cat.pause -= seconds
    if (cat.pause > 0) return
    getUp(cat)
    if (cat.path.length > 0) return
    if (cat.y !== STRIP) return void (cat.path = wayTo(floor, cat, homeOf(floor, cat.x)))
    if (cat.x < seen.from - 20 || cat.x > seen.to + 20) cat.x = seen.from - 16
    cat.bed = roll() < NAP ? (beds[Math.floor(roll() * beds.length)] ?? null) : null
    cat.path = cat.bed !== null ? wayTo(floor, cat, cat.bed) : [{ x: seen.from + roll() * (seen.to - seen.from), y: STRIP }]

    return
  }
  // The strip along the wall is its place. From anywhere else it runs back.
  advance(cat, cat.path, (cat.y === STRIP ? PACE.stroll : PACE.home) * seconds)
  if (cat.path.length > 0) return
  if (cat.bed !== null) Object.assign(cat, cat.bed.on, { isInBed: true })
  cat.pause = cat.isInBed ? 18 + roll() * 20 : 3 + roll() * 9
}

function hunt(cat: Cat, floor: Floor, seconds: number, prey: Spot) {
  getUp(cat)
  Object.assign(cat, { isHunting: true, pause: 0, puzzled: 0 })
  cat.looksAt -= seconds
  if (Math.hypot(prey.x - cat.x, prey.y - cat.y) < CATCH) return void (cat.path = [])
  // As long as the prey stays where it is, the way to it stays too: a new choice at each look can lead to and fro for ever.
  const goal = cat.path.at(-1)
  if (goal === undefined || (cat.looksAt <= 0 && Math.hypot(goal.x - prey.x, goal.y - prey.y) > CATCH)) {
    cat.looksAt = LOOK
    cat.path = wayTo(floor, cat, prey)
  }
  advance(cat, cat.path, PACE.hunt * seconds)
}
