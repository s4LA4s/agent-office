import type { Load, Mood } from '../hooks/people/crowd'
import type { Emote } from './fx'
import type { Season } from './season'
import { isCarried } from './uses'

// What strollers do with each other and with the things around them. Only a play: it tells nothing of the work.
export type Pair = 'talk' | 'joke' | 'five' | 'hug' | 'rps' | 'fight' | 'dance' | 'ball' | 'snow' | 'gift' | 'boo'
export type Solo = 'use' | 'dizzy' | 'eat' | 'busy' | 'feel'
// prop, place: the thing that they are at, and which of its places they have.
// role: who began it; gap: how far to the side the other one is; luck: decides who wins. held: what is in the hands.
export type Act = { what: Pair | Solo; age: number; lasts: number; role: 0 | 1; with: string | null; gap: number; luck: number; emote: Emote | null; load: Load; held: Held | null; prop: string | null; place: number }
export type Held = 'cup' | 'can' | 'slice'
export type Look = { emote: Emote | null; load: Load; mood: Mood; hop: number; aside: number; isHidden: boolean; isDizzy: boolean }
// Something that moves between two of them. way: 0 at the one who began it, 1 at the other; high: above the floor.
export type Toy = { kind: 'cloud' | 'ball' | 'snowball' | 'gift' | 'envelope'; way: number; high: number }

type Dice = () => number
const LASTS: Record<Pair, number> = { talk: 8, joke: 5, five: 2.6, hug: 3.2, rps: 6, fight: 7, dance: 7, ball: 9, snow: 7, gift: 4, boo: 3.4 }
// How far apart they stand for it.
export const APART: Record<Pair, number> = { talk: 14, joke: 14, five: 16, hug: 12, rps: 16, fight: 14, dance: 18, ball: 46, snow: 50, gift: 16, boo: 14 }
const ODDS: Record<Pair, number> = { talk: 34, joke: 12, five: 9, hug: 6, rps: 11, fight: 8, dance: 8, ball: 9, snow: 0, gift: 0, boo: 6 }

// isWild: whether they do more than chat. Christmas brings snowballs and presents, Tet lucky envelopes.
export function pickPair(roll: Dice, isWild: boolean, season: Season | null): Pair {
  if (!isWild) return roll() < 0.75 ? 'talk' : 'joke'
  const odds = { ...ODDS, snow: season === 'noel' ? 12 : 0, gift: season === null ? 0 : 10 }
  const all = Object.entries(odds) as [Pair, number][]
  let at = roll() * all.reduce((sum, [, weight]) => sum + weight, 0)

  return all.find(([, weight]) => (at -= weight) < 0)?.[0] ?? 'talk'
}

const plain: Omit<Act, 'what' | 'lasts'> = { age: 0, role: 0, with: null, gap: 0, luck: 0, emote: null, load: 'none', held: null, prop: null, place: 0 }
export const soloAct = (what: Solo, lasts: number, more: Partial<Act> = {}): Act => ({ ...plain, what, lasts, ...more })
export function pairActs(what: Pair, ids: readonly [string, string], gap: number, roll: Dice): [Act, Act] {
  const luck = roll()
  const both = { ...plain, what, lasts: LASTS[what], luck }

  return [{ ...both, role: 0, with: ids[1], gap }, { ...both, role: 1, with: ids[0], gap: -gap }]
}

const HANDS = ['rock', 'paper', 'scissors'] as const
// Which hand each shows, and who wins: 0, 1, or null when both show the same.
export function handsOf(luck: number): { hands: [Emote, Emote]; winner: 0 | 1 | null } {
  const [a, b] = [Math.floor(luck * 3), Math.floor((luck * 9) % 3)]

  return { hands: [HANDS[a]!, HANDS[b]!], winner: a === b ? null : (a - b + 3) % 3 === 1 ? 0 : 1 }
}

const STILL: Look = { emote: null, load: 'none', mood: 'happy', hop: 0, aside: 0, isHidden: false, isDizzy: false }
const beat = (age: number, seconds: number) => Math.floor(age / seconds) % 2 === 0

const PAIRS: Record<Pair, (act: Act) => Partial<Look>> = {
  talk: ({ age, role, lasts }) => (age > lasts - 1.4 ? { emote: 'laugh' } : { emote: Math.floor(age / 1.7) % 2 === role ? 'talk' : null, hop: Math.floor(age / 1.7) % 2 === role && beat(age, 0.2) ? 0.5 : 0 }),
  joke: ({ age, role }) => (role === 0 ? { emote: age < 2 ? 'talk' : age > 3 ? 'cool' : null } : { emote: age < 2 ? null : 'laugh', hop: age > 2 && beat(age, 0.15) ? 1 : 0 }),
  five: ({ age, role }) => (age < 0.7 ? {} : age < 1.5 ? { load: 'wide', hop: 2, aside: 2 } : { emote: role === 0 ? 'star' : null }),
  hug: ({ age }) => (age < 0.5 ? {} : { aside: 3, emote: age > 0.9 ? 'heart' : null }),
  rps({ age, role, luck }) {
    if (age < 1.8) return { load: 'small', hop: beat(age, 0.3) ? 1 : 0 }
    const { hands, winner } = handsOf(luck)
    if (age < 3.6) return { emote: hands[role] }

    return winner === null ? { emote: 'laugh' } : winner === role ? { emote: 'star', load: 'wide', hop: beat(age, 0.2) ? 2 : 0 } : { emote: 'cry' }
  },
  fight({ age, role, luck }) {
    const isLoser = role === (luck < 0.5 ? 0 : 1)
    if (age < 1) return { emote: 'angry', mood: 'calm', hop: beat(age, 0.12) ? 0.5 : 0 }
    if (age < 4) return { isHidden: true }
    if (age < 5.6) return isLoser ? { isDizzy: true, mood: 'asleep' } : { emote: 'cool' }

    // No hard feelings.
    return { emote: isLoser ? 'laugh' : 'heart', aside: 2 }
  },
  dance: ({ age, role }) => ({ emote: role === 0 ? 'music' : null, load: beat(age + role * 0.25, 0.5) ? 'wide' : 'none', hop: beat(age, 0.25) ? 2 : 0 }),
  ball: ({ age, role }) => ({ hop: wayOf(age, 0.9).to === role && wayOf(age, 0.9).way > 0.8 ? 1.5 : 0, emote: age > 8 ? 'laugh' : null }),
  snow: ({ age, role }) => { const { to, way } = wayOf(age, 1); return way > 0.9 && to === role ? { emote: 'laugh', hop: 2 } : { load: way < 0.2 && to !== role ? 'small' : 'none' } },
  gift: ({ age, role }) => (age < 1 ? { load: role === 0 ? 'small' : 'none', emote: role === 0 ? 'gift' : null } : { load: age > 1.8 && role === 1 ? 'small' : 'none', emote: age > 2 ? (role === 1 ? 'heart' : 'laugh') : null }),
  boo: ({ age, role }) => (role === 0 ? { load: age > 0.6 && age < 1.5 ? 'wide' : 'none', emote: age > 1.5 ? 'laugh' : null } : age > 0.7 ? { hop: age < 1.1 ? 5 : 0, aside: -2, emote: 'sweat' } : {}),
}

// How high they jump on the trampoline, in units: each a bit out of step with the other.
const BOUNCE = { high: 15, seconds: 0.9 }
const bounceOf = ({ age, place }: Act) => Math.abs(Math.sin(((age + place * 0.37) / BOUNCE.seconds) * Math.PI)) * BOUNCE.high * Math.min(1, age / 2)

export function lookOf(act: Act): Look {
  if (isCarried(act)) return { ...STILL, isHidden: true }
  if (act.prop === 'ware/trampoline' && act.place < 2) return { ...STILL, emote: act.emote, load: act.load, hop: bounceOf(act) }
  if (act.what === 'dizzy') return { ...STILL, isDizzy: true, mood: 'asleep' }
  if (act.what in PAIRS) return { ...STILL, ...PAIRS[act.what as Pair](act) }
  const isMoving = act.what !== 'busy' && beat(act.age, 0.45)

  return { ...STILL, emote: act.emote, load: act.load, mood: act.what === 'busy' ? 'calm' : 'happy', hop: isMoving ? 0.5 : 0 }
}

// A thing that goes to and fro. to: who it flies to now.
function wayOf(age: number, seconds: number): { way: number; to: 0 | 1 } {
  const turn = Math.floor(age / seconds)

  return { way: (age % seconds) / seconds, to: turn % 2 === 0 ? 1 : 0 }
}

export function toyOf({ what, age, role, lasts }: Act, season: Season | null): Toy | null {
  if (role === 1) return null
  if (what === 'fight') return age >= 1 && age < 4 ? { kind: 'cloud', way: 0.5, high: 0 } : null
  if (what === 'gift') return age >= 1 && age < 1.8 ? { kind: season === 'tet' ? 'envelope' : 'gift', way: (age - 1) / 0.8, high: 14 } : null
  if ((what !== 'ball' && what !== 'snow') || age > lasts - 1) return null
  const { way, to } = wayOf(age, what === 'ball' ? 0.9 : 1)
  if (what === 'snow' && way < 0.2) return null

  return { kind: what === 'ball' ? 'ball' : 'snowball', way: to === 1 ? way : 1 - way, high: Math.sin(way * Math.PI) * (what === 'ball' ? 9 : 12) + (what === 'ball' ? 0 : 12) }
}
