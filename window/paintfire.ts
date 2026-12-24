import { tone } from '../hooks/people/brush'
import type { Tone } from '../hooks/people/brush'
import { FIRE } from './events'
import type { FarFire, Fire, Happening } from './events'
import type { Spot } from './world'

// Fireworks over the fair, and the same ones small and far away behind the windows of the hall.
type Ctx = CanvasRenderingContext2D

// The colours of the lanterns of the fair, as light.
const HUES = ['#f3c667', '#ee9d62', '#ea9aa2', '#83cbbd', '#93bce0', '#c3a5dd'].map(color => tone(color, 0.7))
const EMBER = tone('#f0c878', 0.7)

type Spark = Spot & { size: number }
type Rings = readonly (readonly [far: number, n: number, turn: number])[]
const RINGS: Rings = [[1, 20, 0], [0.68, 14, 0.2], [0.36, 8, 0.1]]
const FEW: Rings = [[1, 8, 0], [0.45, 4, 0.4]]
// They fly out fast, slow down and sink. at: from 0 to 1; wide: how far the first ring goes.
function sparksAt(at: number, wide: number, isWillow: boolean, rings: Rings): Spark[] {
  const out = (1 - (1 - Math.min(1, at * 1.6)) ** 3) * wide
  const sinks = (isWillow ? 1 : 0.5) * wide * at * at
  const size = at < 0.2 ? 3 : at < 0.5 ? 2.5 : at < 0.75 ? 2 : 1.5

  return rings.flatMap(([far, n, turn]) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 2 * Math.PI + turn

    return { x: Math.cos(a) * far * out, y: Math.sin(a) * far * out * 0.94 + sinks, size: far === 1 ? size : size - 0.5 }
  }))
}
// Every dot lies on the grid of the pictures around it.
const dot = (ctx: Ctx, { x, y }: Spot, size: number) => ctx.fillRect(Math.round((x - size / 2) * 2) / 2, Math.round((y - size / 2) * 2) / 2, size, size)
const upAt = (age: number) => 1 - (1 - Math.min(1, age / FIRE.rise)) ** 2
const fadeAt = (at: number) => Math.max(0, Math.min(1, (1 - at) / 0.5))

function paintRocket(ctx: Ctx, { age, hue }: Fire, c: Tone, x: number, y: number) {
  for (let i = 8; i >= 0; i -= 1) {
    const up = upAt(Math.max(0, age - i * 0.04))
    ctx.globalAlpha = (1 - i / 9) * Math.min(1, age * 6)
    ctx.fillStyle = i === 0 ? '#fff6d8' : i < 4 ? c.glint : c.base
    dot(ctx, { x: x + Math.sin(up * 7 + hue) * 1.5 * (1 - up), y: y + FIRE.high * (1 - up) }, i === 0 ? 2 : i < 4 ? 1.5 : 1)
  }
}

function paintBurst(ctx: Ctx, { age, isWillow }: Fire, c: Tone, x: number, y: number) {
  const at = (age - FIRE.rise) / FIRE.burst
  // A soft light in it, which only fades.
  ctx.fillStyle = c.light
  for (const [r, strength] of [[1.15, 0.1], [0.75, 0.1], [0.4, 0.14]] as const) {
    ctx.globalAlpha = strength * (1 - at)
    ctx.beginPath()
    ctx.arc(x, y, FIRE.wide * r * (0.6 + 0.4 * Math.min(1, at * 4)), 0, 2 * Math.PI)
    ctx.fill()
  }
  for (const late of isWillow ? [0.2, 0.16, 0.12, 0.08, 0.04, 0] : [0.09, 0.06, 0.03, 0]) {
    if (at < late) continue
    ctx.globalAlpha = fadeAt(at) * (late === 0 ? 1 : 0.6 - late * 2)
    ctx.fillStyle = late > 0 ? c.base : at < 0.3 ? c.glint : c.light
    for (const spark of sparksAt(at - late, FIRE.wide, isWillow, RINGS)) dot(ctx, { x: x + spark.x, y: y + spark.y }, late === 0 ? spark.size : Math.max(1, spark.size - 1))
  }
}

// The fair gets a little darker for as long as they last, so that they shine. from, to, bottom: what is seen of it.
const DUSK = { color: '29,24,56', strength: 0.36, edge: 24 }
export function paintFires(ctx: Ctx, { fires, age, lasts }: Pick<Happening, 'fires' | 'age' | 'lasts'>, { left, top }: { left: number; top: number }, from: number, to: number, bottom: number) {
  const dusk = DUSK.strength * Math.max(0, Math.min(1, age, lasts - age))
  const shade = ctx.createLinearGradient(0, top - DUSK.edge, 0, top + DUSK.edge)
  shade.addColorStop(0, `rgba(${DUSK.color},0)`)
  shade.addColorStop(1, `rgba(${DUSK.color},${dusk})`)
  ctx.fillStyle = shade
  if (bottom > top - DUSK.edge) ctx.fillRect(from, top - DUSK.edge, to - from, bottom - top + DUSK.edge)
  for (const one of fires) (one.age < FIRE.rise ? paintRocket : paintBurst)(ctx, one, one.isWillow ? EMBER : HUES[one.hue]!, left + one.x, top + one.y)
  ctx.globalAlpha = 1
}

const STEPS = 8
export const farAway = (fires: readonly Fire[]): FarFire[] => fires.map(({ sky, age, hue }) => ({ x: Math.round(sky.x * 20) / 2, y: Math.round(sky.y * 10) / 2, step: Math.floor(age * STEPS), hue }))
// Against the bright sky of the day they have deeper colours.
export function paintFar(ctx: Ctx, fires: readonly FarFire[], left: number, top: number, isDay: boolean) {
  for (const { x, y, step, hue } of fires) {
    const age = step / STEPS
    const c = HUES[hue]!
    const middle = { x: left + 13 + x * 1.7, y: top + 6 + y }
    ctx.globalAlpha = 1
    ctx.fillStyle = isDay ? c.shade : c.light
    if (age < FIRE.rise) {
      dot(ctx, { x: middle.x, y: middle.y + 14 * (1 - upAt(age)) }, 1)
      continue
    }
    const at = (age - FIRE.rise) / FIRE.burst
    ctx.globalAlpha = fadeAt(at)
    if (at > 0.4) ctx.fillStyle = c.base
    for (const spark of sparksAt(at, 5, false, FEW)) dot(ctx, { x: middle.x + spark.x, y: middle.y + spark.y }, isDay || spark.size > 2 ? 1 : 0.5)
  }
  ctx.globalAlpha = 1
}
