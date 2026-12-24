import { COURIER, RARE } from '../hooks/people/rare'
import { personOf } from '../hooks/people/roll'
import type { Named, Person } from '../hooks/people/roll'
import { personFor, readDirector } from './director'
import type { Director } from './director'
import type { FarFire } from './events'
import type { Guest } from './guests'
import { festive, seasonOf } from './season'
import type { Season } from './season'
import { phaseOf } from './sky'
import type { Phase } from './sky'

// What time it is in the office, and which feast. hour, minute: for the clock on the wall.
// ufo: how far it is on its way over the sky, from 0 to 1. fires: the fireworks behind the windows.
export type Scene = { phase: Phase; season: Season | null; hour: number; minute: number; ufo: number | null; fires: readonly FarFire[] }
const SEASONS: readonly (Season | null)[] = [null, null, 'noel', 'tet', 'halloween', 'trungthu', 'valentine']

// sky: 0 as it is outside, 1 always day. season: 0 by the calendar, 1 none, from 2 on one of the feasts. See options.ts.
export const sceneOf = (date: Date, { sky, season }: { sky: number; season: number }, ufo: number | null = null, fires: readonly FarFire[] = []): Scene => ({
  phase: sky === 1 ? 'day' : phaseOf(date),
  season: season === 0 ? seasonOf(date) : SEASONS[season]!,
  hour: date.getHours(),
  minute: date.getMinutes(),
  ufo,
  fires,
})

let now: Scene = { phase: 'day', season: null, hour: 10, minute: 10, ufo: null, fires: [] }
export const setScene = (scene: Scene) => void (now = scene)
export const scene = () => now

// The person who uses the office sits in its first room, and is the boss who goes round now and then.
// picture: the name of their pictures.
const headFor = ({ name, face }: Director) => ({ name, person: personFor(face), picture: `head-${face}` })
let head = headFor(readDirector(null))
export const setHead = (director: Director) => void (head = headFor(director))
export const headNow = () => head

// A stroller as they are dressed today; somebody special always wears the same.
export function guestOf(guest: Named & Pick<Guest, 'rare' | 'part'>): Person {
  if (guest.part !== null) return guest.part === 'boss' ? head.person : COURIER
  const rare = RARE.find(one => one.id === guest.rare)

  return rare?.person ?? festive(personOf('hall', guest), now.season)
}
