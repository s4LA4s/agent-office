import { expect, test } from 'claude-code/testing'

import { newRecord, taskStarted, turnStarted } from '../hooks/record'
import { floorOf as officeOf } from '../hooks/rooms'
import type { SessionRecord } from '../types'
import { SHAKE, fall, leavesOf, propAt, propsOf, shake, swayOf } from '../window/props'
import { POD, listen, newWorld, step } from '../window/world'

const T0 = 1_000_000_000
const at = (id: string) => turnStarted(newRecord(id, id, T0), T0)
const diceOf = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
function propsIn(...records: SessionRecord[]) {
  const world = newWorld()
  world.across = POD
  listen(world, officeOf(records.map(r => ({ ...r, beatAt: T0 })), T0), T0)
  step(world, 0.1)
  const last = world.rows.at(-1)!

  return propsOf(world.bays, { rows: world.rows, from: 0, to: POD, end: last.y + last.height + 6 })
}

test('a click finds the thing in front, and nothing on the bare floor', () => {
  const props = propsIn(at('a'))
  const sofa = props.find(one => one.id === 'a/sofa')!
  expect(propAt(props, { x: sofa.x, y: sofa.base - 5 })?.id).toBe('a/sofa')
  expect(propAt(props, { x: 86, y: 83 })).toBe(undefined)
  // The corner stands behind the sofa: where both are, the person sees the sofa.
  const corner = props.find(one => one.id === 'a/corner')!
  expect(propAt(props, { x: corner.x, y: corner.base - 1 })?.id).toBe('a/sofa')
  expect(propAt(props, { x: corner.x, y: corner.base - 20 })?.id).toBe('a/corner')
})

test('servers stand where the plant was, so the corner has one or the other', () => {
  const idsOf = (r: SessionRecord) => propsIn(r).map(one => one.id).filter(id => /corner|rack/.test(id))
  expect(idsOf(at('a'))).toEqual(['a/corner'])
  expect(idsOf(taskStarted(at('a'), 't', 'npm', T0))).toEqual(['a/rack:0'])
})

test('a thing shakes lightly for a moment, to both sides, and only the one that was clicked', () => {
  shake('a/sofa', 10)
  const moves = Array.from({ length: 30 }, (_, i) => swayOf('a/sofa', 10 + (i * SHAKE) / 30))
  expect([Math.max(...moves) > 0, Math.min(...moves) < 0, Math.max(...moves.map(Math.abs)) <= 1]).toEqual([true, true, true])
  expect([swayOf('a/sofa', 10 + SHAKE), swayOf('a/desk', 10.1)]).toEqual([0, 0])
})

test('only a plant loses leaves; they come down beside it, lie there for five seconds and are gone', () => {
  const props = propsIn(at('a'))
  expect(leavesOf(props.find(one => one.id === 'a/sofa')!, diceOf(3))).toEqual([])
  const plant = props.find(one => one.leaves !== undefined)!
  let leaves = leavesOf(plant, diceOf(3))
  expect(leaves.length).toBeGreaterThan(3)
  const lying = new Map(leaves.map(leaf => [leaf.id, 0]))
  let last = 0
  for (let t = 0; t < 12 && leaves.length > 0; t += 0.05) {
    leaves = fall(leaves, 0.05)
    for (const leaf of leaves) {
      expect([Math.abs(leaf.x - plant.x) < plant.half + 12, leaf.y <= leaf.floorY]).toEqual([true, true])
      expect(leaf.floorY).toBeLessThan(leaf.front + 0.01)
      if (leaf.y === leaf.floorY) lying.set(leaf.id, lying.get(leaf.id)! + 0.05)
    }
    last = t
  }
  for (const time of lying.values()) expect(Math.abs(time - 5)).toBeLessThan(0.2)
  expect(last).toBeLessThan(8)
})
