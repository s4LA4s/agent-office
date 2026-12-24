import { expect, test } from 'claude-code/testing'

import { KINDS, boxFor, codeFor, isLine, isThere, nearestTo, readPlace, usualZoom, zoomIn } from '../window/places'
import type { Desk, Place } from '../window/places'
import { POD } from '../window/world'

// Screens that people have, without the task bar: small laptop, 16:9, 16:10, large, ultra-wide, 4K at its usual scales, 16:10 laptops with fine dots.
const SCREENS: Record<string, [w: number, h: number, dpr: number]> = {
  laptop: [1366, 728, 1], fullHD: [1920, 1032, 1], wuxga: [1920, 1152, 1], qhd: [2560, 1392, 1], wqxga: [2560, 1552, 1], ultrawide: [3440, 1392, 1],
  uhd100: [3840, 2112, 1], uhd150: [2560, 1392, 1.5], uhd200: [1920, 1032, 2], fine125: [1536, 816, 1.25], fine150: [1707, 1019, 1.5], fine200: [1440, 852, 2],
}
const BAR = 52
const desks = Object.entries(SCREENS).map(([name, [w, h, dpr]]) => ({ name, desk: { free: { w, h }, dpr, bar: BAR } as Desk }))
const places = KINDS.flatMap(({ kind, spots }) => spots.map(([at]): Place => ({ kind, at })))
const pictureOf = ({ w, h }: { w: number; h: number }, dpr: number) => ({ w: w * dpr, h: (h - BAR) * dpr })

test('every place lies in the screen and touches it: a window never hangs in the middle', () => {
  for (const { name, desk } of desks) for (const place of places) {
    const { x, y, w, h } = boxFor(place, desk)
    const touches = [x === 0, y === 0, x + w === desk.free.w, y + h === desk.free.h].filter(Boolean).length
    expect([name, place, x >= 0 && y >= 0 && x + w <= desk.free.w && y + h <= desk.free.h, touches >= (place.kind === 'corner' ? 2 : place.kind === 'full' ? 4 : 3)]).toEqual([name, place, true, true])
  }
})

test('a strip is exactly one area wide, or high enough for one line of areas with a full bench', () => {
  for (const { name, desk } of desks) {
    const zoom = usualZoom(desk.dpr)
    const side = pictureOf(boxFor({ kind: 'strip', at: 'left' }, desk), desk.dpr)
    expect([name, side.w >= POD * zoom, side.w < POD * zoom + 2 * desk.dpr]).toEqual([name, true, true])
    const low = pictureOf(boxFor({ kind: 'strip', at: 'top' }, desk), desk.dpr)
    // The wall (50) and an area with a full bench (134).
    expect([name, low.h >= 184 * zoom]).toEqual([name, true])
  }
})

test('a large window is filled: it shows six areas or more, and grows its picture before it leaves the floor empty', () => {
  const zooms = Object.fromEntries(desks.map(({ name, desk }) => [name, zoomIn(pictureOf(desk.free, desk.dpr), desk.dpr, 3)]))
  for (const { name, desk } of desks) {
    const [zoom, { w, h }] = [zooms[name]!, pictureOf(desk.free, desk.dpr)]
    const seen = Math.floor(w / zoom / POD) * Math.floor((h / zoom - 50) / 86)
    expect([name, seen >= 6]).toEqual([name, true])
    // An area is never smaller than in the strip, and never wider than 690 page pixels.
    expect([name, zoom >= usualZoom(desk.dpr), (zoom * POD) / desk.dpr <= 690]).toEqual([name, true, true])
  }
  // On the usual screens the picture is larger than in the strip.
  expect([zooms.fullHD, zooms.wuxga, zooms.qhd, zooms.wqxga, zooms.uhd200]).toEqual([3, 3, 4, 4, 6])
})

test('more sessions than fit make the picture smaller, until all are seen or it is as small as in the strip', () => {
  const full = pictureOf({ w: 1920, h: 1032 }, 1)
  expect([zoomIn(full, 1, 8), zoomIn(full, 1, 9), zoomIn(full, 1, 60)]).toEqual([3, 2, 2])
})

test('a corner shows the rooms and about four sessions, and leaves most of the screen free', () => {
  for (const { name, desk } of desks) {
    const { w, h } = boxFor({ kind: 'corner', at: 'bottom-right' }, desk)
    const picture = pictureOf({ w, h }, desk.dpr)
    const zoom = zoomIn(picture, desk.dpr, 4)
    const areas = Math.floor(picture.w / zoom / POD) * Math.floor((picture.h / zoom - 50) / 86)
    expect([name, areas >= 4 && areas <= 6, w <= desk.free.w * 0.55, h <= desk.free.h * 0.75]).toEqual([name, true, true, true])
  }
})

test('each place has a code of its own for the helper', () => {
  const desk = desks.find(one => one.name === 'fullHD')!.desk
  const codes = places.map(place => codeFor(place, desk))
  expect(new Set(codes).size).toBe(places.length)
  expect(codes).toEqual(['l344', 'r344', 't428', 'b428', 'L', 'R', 'T', 'B', 'c0x688x676', 'c1x688x676', 'c2x688x676', 'c3x688x676', 'f'])
  expect(places.filter(isLine).map(one => one.at)).toEqual(['top', 'bottom'])
})

test('a window that the person pulls away goes to the nearest place of the same kind', () => {
  expect(nearestTo({ kind: 'strip', at: 'left' }, { x: 0.9, y: 0.1 })).toEqual({ kind: 'strip', at: 'right' })
  expect(nearestTo({ kind: 'strip', at: 'bottom' }, { x: 0.9, y: 0.1 })).toEqual({ kind: 'strip', at: 'top' })
  expect(nearestTo({ kind: 'corner', at: 'top-left' }, { x: 0.9, y: 0.9 })).toEqual({ kind: 'corner', at: 'bottom-right' })
  expect(nearestTo({ kind: 'full', at: 'all' }, { x: 0.9, y: 0.9 })).toEqual({ kind: 'full', at: 'all' })
})

test('a window from the time of the list of sizes keeps its side, and every size of that list has a new place', () => {
  const left = { x: 0.1, y: 0.5 }
  expect(readPlace({ size: 'side' }, left)).toEqual({ kind: 'strip', at: 'left' })
  expect(readPlace({ size: 'edge' }, { x: 0.5, y: 0.8 })).toEqual({ kind: 'strip', at: 'bottom' })
  expect(['tall', 'short', 'two', 'three', 'big', undefined].map(size => readPlace({ size }, left).kind)).toEqual(['strip', 'strip', 'corner', 'corner', 'corner', 'strip'])
  expect(readPlace({ place: { kind: 'half', at: 'top' } }, left)).toEqual({ kind: 'half', at: 'top' })
  expect(readPlace({ place: { kind: 'full', at: 'left' } }, left)).toEqual({ kind: 'strip', at: 'left' })
})

test('the page knows its place also when the helper has taken its half away from the free part', () => {
  const half = { kind: 'half', at: 'left' } as const
  const before = { free: { w: 1920, h: 1032 }, dpr: 1, bar: BAR }
  expect([isThere(half, { w: 960, h: 1032 }, before), isThere(half, { w: 960, h: 1032 }, { ...before, free: { w: 960, h: 1032 } }), isThere(half, { w: 700, h: 1032 }, before)]).toEqual([true, true, false])
})
