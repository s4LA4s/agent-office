import { expect, test } from 'claude-code/testing'

import type { Pix } from '../hooks/people/kit'
import { windows } from '../window/room'
import { clockAt, phaseOf, windowsAt } from '../window/sky'
import type { Phase } from '../window/sky'

const PHASES: Phase[] = ['dawn', 'day', 'dusk', 'night']
const at = (hour: number, minute: number) => phaseOf(new Date(2026, 11, 24, hour, minute, 59))
const look = (pix: Pix) => pix.dots.join()

test('the sky outside follows the sun of Vietnam to the minute', () => {
  expect([at(4, 59), at(5, 0), at(6, 59), at(7, 0)]).toEqual(['night', 'dawn', 'dawn', 'day'])
  expect([at(16, 59), at(17, 0), at(18, 29), at(18, 30)]).toEqual(['day', 'dusk', 'dusk', 'night'])
  expect([at(23, 59), at(0, 0), at(12, 0)]).toEqual(['night', 'night', 'day'])
})

test('a clear day is the window that the room always had', () => {
  expect(windowsAt('day', false, 0).dots).toEqual(windows().dots)
})

test('the room stays bright: the frame, the curtains and the sill are the same at every hour', () => {
  const today = windows()
  const isGlass = (x: number, y: number) => x >= 15 && x < 71 && y >= 7 && y < 43
  const isBar = (x: number, y: number) => (x >= 42 && x < 45) || (y >= 24 && y < 27)
  const isCurtain = (x: number, y: number) => y < 27 && (x < 19 - Math.floor((y - 3) / 4) || x > 67 + Math.floor((y - 3) / 4))
  for (const phase of PHASES) for (const isSnowing of [false, true]) for (const beat of [0, 1] as const) for (const moon of [null, 'full', 'orange'] as const) {
    const pix = windowsAt(phase, isSnowing, beat, moon)
    expect([pix.w, pix.h]).toEqual([86, 56])
    const changed = today.dots.flatMap((color, i) => {
      const [x, y] = [i % 86, Math.floor(i / 86)]

      return color !== pix.dots[i] && (!isGlass(x, y) || isBar(x, y) || isCurtain(x, y)) ? [[x, y]] : []
    })
    expect(changed).toEqual([])
  }
})

test('one look out of the window tells the hour and the weather', () => {
  const all = PHASES.flatMap(phase => [look(windowsAt(phase, false, 0)), look(windowsAt(phase, true, 0))])
  expect(new Set(all).size).toBe(8)
})

test('a large moon stands in the evening and at night, and by day the feast changes nothing outside', () => {
  const lookAt = (phase: Phase, moon: 'full' | 'orange' | null) => look(windowsAt(phase, false, 0, moon))
  for (const phase of ['dusk', 'night'] as const) expect(new Set([null, 'full', 'orange'].map(moon => lookAt(phase, moon as 'full' | null))).size).toBe(3)
  for (const phase of ['dawn', 'day'] as const) expect(lookAt(phase, 'full')).toBe(lookAt(phase, null))
})

test('only the stars and the snow move, so the other pictures need no second one', () => {
  const isMoving = (phase: Phase, isSnowing: boolean) => look(windowsAt(phase, isSnowing, 0)) !== look(windowsAt(phase, isSnowing, 1))
  expect(PHASES.map(phase => isMoving(phase, false))).toEqual([false, false, false, true])
  expect(PHASES.map(phase => isMoving(phase, true))).toEqual([true, true, true, true])
})

const [HOUR, MINUTE] = ['#3a2a3f', '#6b4f60'] as const
// How far a hand goes from the middle of the dial: up, right, down, left.
function reach(pix: Pix, color: string) {
  const far = [0, 0, 0, 0]
  pix.dots.forEach((dot, i) => {
    if (dot !== color) return
    const [x, y] = [(i % 28) - 13.5, Math.floor(i / 28) - 13.5]
    for (const [k, way] of [-y, x, y, -x].entries()) far[k] = Math.max(far[k]!, way)
  })

  return far
}
const wayOf = (pix: Pix, color: string) => { const far = reach(pix, color); return ['up', 'right', 'down', 'left'][far.indexOf(Math.max(...far))] }

test('the hands show the time, in the afternoon too', () => {
  for (const [hour, way] of [[3, 'right'], [6, 'down'], [9, 'left'], [15, 'right'], [21, 'left']] as const) {
    const pix = clockAt(hour, 0)
    expect([pix.w, pix.h]).toEqual([28, 28])
    expect([wayOf(pix, HOUR), wayOf(pix, MINUTE)]).toEqual([way, 'up'])
  }
  for (const [minute, way] of [[15, 'right'], [30, 'down'], [45, 'left']] as const) expect(wayOf(clockAt(12, minute), MINUTE)).toBe(way)
  expect(look(clockAt(15, 40))).toBe(look(clockAt(3, 40)))
})

test('the hour hand is the short one and stands between two hours at half past', () => {
  const pix = clockAt(9, 0)
  expect(Math.max(...reach(pix, MINUTE)) - Math.max(...reach(pix, HOUR))).toBeGreaterThan(2)
  const [, right, down] = reach(clockAt(4, 30), HOUR)
  expect(right).toBeGreaterThan(2)
  expect(Math.abs(right! - down!) <= 1).toBe(true)
})
