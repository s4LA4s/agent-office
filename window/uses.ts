import type { Load } from '../hooks/people/crowd'
import type { Held } from './acts'
import type { Emote } from './fx'
import type { Prop } from './props'
import type { Bay, Spot } from './world'

// What strollers can do with a thing: where they stand for it, and what is seen of it. Two can play at a table, and others look on.
// isDance: they move as those who dance with each other do.
type How = { emote: Emote; load?: Load; held?: Held; isDance?: boolean }
export type Place = Spot & { isFacingLeft: boolean; isWatching: boolean }
export type Use = Required<Omit<How, 'held'>> & { id: string; held: Held | null; places: Place[]; prop: Prop }

const READ: How = { emote: 'book', load: 'small' }
const DRINK: How = { emote: 'coffee', held: 'cup' }
const WATER: How = { emote: 'water', held: 'can' }
const THINGS: Record<string, How> = {
  coffee: DRINK, cooler: { ...DRINK, emote: 'water' }, shelf: READ, plant: WATER, rack: { emote: 'sweat' },
  director: { emote: 'sweat' }, shop: { emote: 'coin' }, library: READ,
  lava: { emote: 'idea' }, cattree: { emote: 'heart' }, fish: { emote: 'heart' }, gumball: { emote: 'star' }, bag: { emote: 'angry', load: 'wide' }, jukebox: { emote: 'music', isDance: true }, claw: { emote: 'game' },
  popcorn: { emote: 'star', held: 'cup' }, piano: { emote: 'music' }, pool: { emote: 'ball' }, pingpong: { emote: 'ball' }, ballpit: { emote: 'laugh', load: 'wide' }, statue: { emote: 'cool' },
  bunch: { emote: 'heart' }, snacks: { emote: 'coin' }, canbooth: { emote: 'star', load: 'wide' }, tent: { emote: 'question' }, crystal: { emote: 'idea' }, striker: { emote: 'star', load: 'wide' }, food: { emote: 'coffee', held: 'cup' },
  speaker: { emote: 'music', isDance: true }, pond: { emote: 'laugh', load: 'wide' }, donate: { emote: 'coin' }, photo: { emote: 'laugh' }, dance: { emote: 'music', isDance: true },
}
// The corner and the side table of each decoration, in the order of KITS.
const KITS: readonly { corner: How; side: How }[] = [
  { corner: WATER, side: { emote: 'music' } }, { corner: DRINK, side: { emote: 'cool' } }, { corner: READ, side: { emote: 'question' } }, { corner: WATER, side: WATER },
  { corner: { emote: 'game' }, side: DRINK }, { corner: { emote: 'cool' }, side: { emote: 'ball' } }, { corner: { emote: 'idea' }, side: { emote: 'gift' } }, { corner: WATER, side: WATER },
]
// Where they stand for a thing of the fair: from its middle and its base, and which way they look. The first ones play, a true at the end stands for who looks on.
// Behind a table, so that nobody is cut by the edge of a narrow window.
const PLACES: Record<string, readonly (readonly [x: number, y: number, isFacingLeft: boolean, isWatching?: true])[]> = {
  fish: [[27, 6, true]], bunch: [[9, 21, true]], snacks: [[-32, 13, false]], popcorn: [[-21, 5, false], [-35, 9, false, true]], gumball: [[-9, 10, false]], lava: [[-15, 4, false]], crystal: [[-15, 4, false]], tent: [[2, 15, false]],
  claw: [[22, 6, true]], canbooth: [[-10, 13, false]], bag: [[19, 4, true], [33, 8, true, true]], striker: [[24, 2, true], [39, 4, true, true]],
  food: [[-11, 8, false], [9, 9, true]], pingpong: [[-26, -27, false], [26, -27, true], [-52, -7, false, true], [-42, 4, false, true]], jukebox: [[-22, 5, false]], speaker: [[-22, 5, false]],
  piano: [[-24, 14, false], [-3, 15, false, true]], dance: [[-22, -16, false], [8, -14, true], [-7, -5, false], [23, -5, true]],
  pool: [[-26, -27, false], [26, -27, true], [47, -4, true, true], [58, 6, true, true]], pond: [[-15, -25, false], [15, -25, true]], donate: [[-25, 5, false]], cattree: [[-5, 9, false]],
  ballpit: [[-13, -8, false], [13, -8, true], [-47, 4, false, true]], statue: [[22, 6, true]], photo: [[25, 7, true]],
}

const partOf = (id: string) => id.slice(id.lastIndexOf('/') + 1).split(':')[0]!

function placesOf({ x, half, base }: Prop, part: string): Place[] {
  const places = PLACES[part]
  if (places !== undefined) return places.map(([dx, dy, isFacingLeft, isWatching = false]) => ({ x: x + dx, y: base + dy, isFacingLeft, isWatching }))

  // A step to the side, so that the thing can still be seen.
  return [{ x: x - half / 2 - 3, y: base < 0 ? -4 : base + 3.5, isFacingLeft: false, isWatching: false }]
}

export function usesOf(props: readonly Prop[], bays: readonly Bay[]): Use[] {
  return props.flatMap(prop => {
    const part = partOf(prop.id)
    const bay = bays.find(one => prop.id.startsWith(`${one.id}/`))
    const how = part === 'corner' || part === 'side' ? bay && KITS[bay.kit]![part] : THINGS[part]

    return how === undefined ? [] : [{ load: 'none' as const, held: null, isDance: false, ...how, id: prop.id, prop, places: placesOf(prop, part) }]
  })
}

// The thing that somebody whose feet hang here is held over.
export const useAt = (uses: readonly Use[], { x, y }: Spot): Use | undefined =>
  uses.filter(({ prop }) => Math.abs(x - prop.x) <= prop.half + 4 && y >= prop.base - prop.tall && y <= prop.base + 6).sort((a, b) => a.prop.base - b.prop.base).at(-1)
