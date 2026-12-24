import type { Load } from '../hooks/people/crowd'
import type { Act, Held } from './acts'
import type { Emote } from './fx'
import type { Prop } from './props'
import type { Bay, Spot } from './world'

// How long the two that go round take for one turn, in seconds: who gets in below or in front gets out there too.
export const TURNS = { wheel: 34, carousel: 19 }

// What strollers can do with a thing: where they stand for it, and what is seen of it. Two can play at a table, and others look on.
// isDance: they move as those who dance with each other do. isRide: the thing carries them, and the fair paints them there: see rides.ts. lasts: how many seconds it takes, when that is always the same.
type How = { emote: Emote; load?: Load; held?: Held; isDance?: boolean; isRide?: boolean; lasts?: number }
export type Place = Spot & { isFacingLeft: boolean; isWatching: boolean }
export type Use = Required<Omit<How, 'held' | 'isRide' | 'lasts'>> & Pick<How, 'lasts'> & { id: string; held: Held | null; places: Place[]; prop: Prop }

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
  icecream: { emote: 'heart', held: 'cup' }, campfire: { emote: 'laugh' }, telescope: { emote: 'idea' }, photobooth: { emote: 'laugh', load: 'wide' }, swing: { emote: 'heart', isRide: true, lasts: 24 }, trampoline: { emote: 'laugh', load: 'wide' },
  koi: { emote: 'heart' }, dancepad: { emote: 'music', isDance: true }, carousel: { emote: 'laugh', isRide: true, lasts: 2 * TURNS.carousel }, wheel: { emote: 'cool', isRide: true, lasts: TURNS.wheel },
  barrow: WATER, flowerbed: WATER, flowerrows: WATER, topiary: { emote: 'laugh' }, birdbath: { emote: 'heart' }, cherry: { emote: 'heart' },
}
// The corner and the side table of each decoration, in the order of KITS.
const KITS: readonly { corner: How; side: How }[] = [
  { corner: WATER, side: { emote: 'music' } }, { corner: DRINK, side: { emote: 'cool' } }, { corner: READ, side: { emote: 'question' } }, { corner: WATER, side: WATER },
  { corner: { emote: 'game' }, side: DRINK }, { corner: { emote: 'cool' }, side: { emote: 'ball' } }, { corner: { emote: 'idea' }, side: { emote: 'gift' } }, { corner: WATER, side: WATER },
  { corner: { emote: 'cool' }, side: { emote: 'question' } }, { corner: { emote: 'idea' }, side: { emote: 'heart' } }, { corner: { emote: 'cool' }, side: DRINK }, { corner: WATER, side: { emote: 'coin' } },
  { corner: { emote: 'cool' }, side: { emote: 'star' } }, { corner: { emote: 'heart' }, side: { emote: 'heart' } }, { corner: { emote: 'music' }, side: { emote: 'music', isDance: true } }, { corner: DRINK, side: { emote: 'cool' } },
]
// Whether somebody is carried now. Who only looks on is not.
export const isCarried = (act: Act | null): boolean => act?.prop != null && THINGS[partOf(act.prop)]?.isRide === true && PLACES[partOf(act.prop)]?.[act.place]?.[3] !== true
// Where they stand for a thing of the fair: from its middle and its base, and which way they look. The first ones play, a true at the end stands for who looks on.
// Behind a table, so that nobody is cut by the edge of a narrow window.
const PLACES: Record<string, readonly (readonly [x: number, y: number, isFacingLeft: boolean, isWatching?: true])[]> = {
  fish: [[27, 6, true]], bunch: [[9, 21, true]], snacks: [[-32, 13, false]], popcorn: [[-21, 5, false], [-35, 9, false, true]], gumball: [[-9, 10, false]], lava: [[-15, 4, false]], crystal: [[-15, 4, false]], tent: [[2, 15, false]],
  claw: [[22, 6, true]], canbooth: [[-10, 13, false]], bag: [[19, 4, true], [33, 8, true, true]], striker: [[24, 2, true], [39, 4, true, true]],
  food: [[-11, 8, false], [9, 9, true]], pingpong: [[-26, -27, false], [26, -27, true], [-52, -7, false, true], [-42, 4, false, true]], jukebox: [[-22, 5, false]], speaker: [[-22, 5, false]],
  piano: [[-24, 14, false], [-3, 15, false, true]], dance: [[-22, -16, false], [8, -14, true], [-7, -5, false], [23, -5, true]],
  pool: [[-26, -27, false], [26, -27, true], [47, -4, true, true], [58, 6, true, true]], pond: [[-15, -25, false], [15, -25, true]], donate: [[-25, 5, false]], cattree: [[-5, 9, false]],
  ballpit: [[-13, -8, false], [13, -8, true], [-47, 4, false, true]], statue: [[22, 6, true]], photo: [[25, 7, true]],
  icecream: [[27, 6, true], [42, 10, true, true]], campfire: [[-10, -14, false], [10, -14, true]], telescope: [[-16, 4, false]], photobooth: [[28, 6, true], [42, 10, true, true]], swing: [[-9, -4, false], [9, -4, true]],
  trampoline: [[-10, -11, false], [11, -10, true], [36, 4, true, true]], koi: [[-15, -26, false], [9, -26, true]], dancepad: [[-11.5, -7, false], [11.5, -7, true], [-35, 4, false, true]],
  carousel: [[-12, 6, false], [4, 6, true], [20, 6, true], [48, 8, true, true]], wheel: [[-16, 7, false], [0, 7, false], [16, 7, true], [-38, 9, false, true]],
  barrow: [[27, 5, true]], flowerbed: [[-28, 4, false]], flowerrows: [[41, 4, true]], topiary: [[23, 5, true]], cherry: [[27, 8, true]],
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
