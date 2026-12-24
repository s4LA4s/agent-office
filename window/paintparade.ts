import { body } from '../hooks/people/crowd'
import { LION, aheadOf, lionAt } from './events'
import type { Happening, Troupe } from './events'
import { beat, paintEmote, shadow } from './paint'
import type { Extra, Thing } from './paint'
import { DRUMMER, drum, legs, lionBody, lionHead, penguin } from './parade'
import { stamp } from './stage'

// What goes along the shared floor: the lion with its drum, and the penguins.
type Ctx = CanvasRenderingContext2D

// How far behind the middle of the head the dancers go.
const DANCERS = [0, 29, 48] as const
const turnAt = (time: number, seconds: number) => (Math.floor(time / seconds) % 4) as 0 | 1 | 2 | 3

function lionThings(ctx: Ctx, { way, age }: Happening, { x: at, y }: Troupe, time: number): Thing[] {
  const { isWalking, hopAt, up, aside, isOpen, isBlinking } = lionAt(age)
  const isLeft = way === -1
  // Pictures look to the right. from: where the left edge of one is from the middle of the head, for a picture so wide.
  const leftOf = (from: number, wide: number) => aheadOf({ way }, at + from + (isLeft ? wide : 0))
  const middle = (behind: number) => aheadOf({ way }, at - behind)
  const step = isWalking ? (beat(age, 0.15) ? 0 : 1) : 0
  const turn = turnAt(time, isWalking ? 0.14 : 0.3)
  const drums = beat(time, isWalking ? 0.2 : 0.13) ? 0 : 1
  const things: Thing[] = [{ y, draw: () => {
    shadow(ctx, middle(30), y, 74)
    for (const [i, behind] of DANCERS.entries()) stamp(ctx, `lion-legs-${i}-${(step + i) % 2}`, () => legs(i as 0 | 1 | 2, ((step + i) % 2) as 0 | 1), leftOf(-behind - 7, 14), y - 11 - hopAt(i * 0.12), isLeft)
    stamp(ctx, `lion-body-${turn}`, () => lionBody(turn), leftOf(-60, 62), y - 24 - (hopAt(0.05) + hopAt(0.2)) / 2, isLeft)
    stamp(ctx, `lion-head-${isOpen}-${isBlinking}`, () => lionHead(isOpen, isBlinking), leftOf(-14 + aside, 28), y - 31 - up - hopAt(0) - (isWalking && beat(age, 0.15) ? 0.5 : 0), isLeft)
  } }]
  const x = middle(LION.drummer)
  things.push({ y, draw: () => {
    shadow(ctx, x, y, 13)
    stamp(ctx, `drummer-${step}`, () => body(DRUMMER, step, 'none', 'happy'), x - 18.5, y - 44 - (drums === 0 ? 0.5 : 0), isLeft)
    stamp(ctx, `drum-${drums}`, () => drum(drums), x - 9, y - 14.5, isLeft)
  } })
  if (time % 5 < 3) things.push({ y: y + 30, draw: () => paintEmote(ctx, 'music', x, y - 34) })

  return things
}

export function paradeOf(ctx: Ctx, event: Happening | null, time: number): Extra[] {
  if (event === null) return []
  const { troupe, birds, way } = event
  const isLeft = way === -1
  const extras: Extra[] = birds.map(({ x: at, y, does, isHurrying }, i) => {
    const x = aheadOf(event, at)
    const pose = does === 'walk' ? (beat(time + i * 0.11, isHurrying ? 0.09 : 0.17) ? 'a' : 'b') : does

    return { x, y, things: (dx, dy) => [{ y: y - dy, draw: () => {
      const wide = does === 'slide' ? 14 : 9
      shadow(ctx, x - dx, y - dy, wide - 2)
      stamp(ctx, `penguin-${pose}`, () => penguin(pose), x - dx - wide / 2, y - dy - (does === 'slide' ? 7.5 : 11) - (pose === 'b' ? 0.5 : 0), isLeft)
    } }] }
  })
  if (troupe !== null) extras.push({ x: aheadOf(event, troupe.x), y: troupe.y, things: () => lionThings(ctx, event, troupe, time) })

  return extras
}
