// Who works here: a character is drawn from a seed, so the same seed is the same character for ever.
import { hex, hsl } from './tone'
const KINDS = { small: 10, tall: 9, wide: 9, kid: 7, box: 5, dome: 5, column: 5, tv: 5, cat: 6, dog: 5, bear: 5, rabbit: 4, frog: 4, bird: 5, octopus: 4, elephant: 3, dino: 3, mushroom: 3, cactus: 3 }
const OUTFITS = { tee: 8, stripes: 7, hoodie: 9, suit: 8, overalls: 8, turtleneck: 6, flannel: 7, hivis: 5, tracksuit: 7, apron: 5, hawaii: 7, labcoat: 5, dress: 5, baba: 4, hero: 4, space: 3 }
const HATS = { none: 36, beanie: 7, cap: 7, nonla: 6, headphones: 7, tophat: 4, hardhat: 5, beret: 5, bow: 5, chef: 4, party: 3, crown: 3, viking: 3, flower: 5 }
const EXTRAS = { none: 45, glasses: 12, shades: 4, moustache: 6, beard: 5, bowtie: 6, straps: 8, scarf: 8 }
const HAIRS = { short: 6, side: 6, bob: 5, long: 5, afro: 3, bun: 4, spiky: 4, tails: 4, bald: 1 }
// What stands beside a list by name is never rolled: only the rare ones and the seasons have it.
export type Common = keyof typeof KINDS
export type Kind = Common | 'ghost' | 'alien' | 'skeleton' | 'dragon' | 'snowman' | 'reindeer' | 'lion'
export type Outfit = keyof typeof OUTFITS | 'robe' | 'bare' | 'gilt' | 'ninja' | 'jacket'
export type Hat = keyof typeof HATS | 'santa' | 'khanxep' | 'hood' | 'wizard' | 'shine'
export type Extra = keyof typeof EXTRAS | 'stern'
export type Hair = keyof typeof HAIRS
export type Person = { kind: Kind; skin: string; mark: string; hair: Hair; hairColor: string; outfit: Outfit; main: string; second: string; legs: string; hat: Hat; hatColor: string; extra: Extra; eyes: 'dot' | 'big' | 'wide'; role: string; isOld: boolean; spin: number }

const SKIN = ['#fbdcc0', '#f3c49b', '#dba071', '#b97a4e', '#96603f', '#7d4d35'], HAIR = ['#33283a', '#5a3a2a', '#8f5a34', '#c98a3c', '#e6c56e', '#b5482f', '#8f93a5', '#bd8a9c', '#6d8f98']
const FUR: Partial<Record<Kind, readonly string[]>> = {
  box: ['#a9b2c0', '#d8d4c8', '#8fa7b8', '#c9a27a'], dome: ['#b8bec9', '#d9b98a', '#9db5a5', '#c98f86'], column: ['#c2c8d2', '#8e9bb0', '#d6c49a'], tv: ['#b98a5c', '#d8cfbf', '#7f8a99', '#c47a6a'],
  cat: ['#d99a5e', '#8d93a3', '#f3ece0', '#4d4759', '#b98e66', '#a08a78'], dog: ['#d0a068', '#f0e4d0', '#8a5f44', '#6d6672', '#b88a5a'], bear: ['#9a6a47', '#6b4b3a', '#efe9dd', '#c79a68', '#7d6a62'], rabbit: ['#f4ece4', '#b9a390', '#a9a3b3', '#a87e5c', '#d0ab84'],
  frog: ['#7fb45a', '#5a9d78', '#b3b84f', '#d08a4a'], bird: ['#f1cd5a', '#7fb0cf', '#e8e4da', '#d98a7a', '#6f8f6a'], octopus: ['#d9828a', '#8f86c4', '#e09a62', '#5fa3a8'], elephant: ['#9aa3b5', '#b7a6a8', '#7f8ea6'], dino: ['#7fae62', '#5f9c74', '#a0a852'],
  mushroom: ['#b8584c', '#b98a52', '#8a6f5a', '#a86a5e'], cactus: ['#6fa35f', '#4f8f6d'],
}
const CLOTH = ['#b8604f', '#6f8f6a', '#5f7da0', '#c79a52', '#4d587a', '#8a6350', '#4f8a88', '#a95f78', '#474b5a', '#8a9c55', '#d98d74', '#7fb0cf', '#d9c08a'], PLAIN = ['#f4efe2', '#e9d9b8', '#3f4254', '#dfe5ea'], LEGS = ['#4a5270', '#5d4a44', '#6f7686', '#3f4050', '#8a7a5e']

type Dice = () => number
function dice(seed: string): Dice {
  let a = 2166136261
  for (const c of seed) a = Math.imul(a ^ c.charCodeAt(0), 16777619)
  return () => { a = (a + 0x6d2b79f5) | 0; let v = Math.imul(a ^ (a >>> 15), 1 | a); v = (v + Math.imul(v ^ (v >>> 7), 61 | v)) ^ v; return ((v ^ (v >>> 14)) >>> 0) / 4294967296 }
}
const oneOf = <T>(roll: Dice, list: readonly T[]) => list[Math.floor(roll() * list.length)]!
const weighed = <T extends string>(roll: Dice, list: Record<T, number>, ok: (name: T) => boolean = () => true) => { const all = (Object.entries(list) as [T, number][]).filter(([name]) => ok(name)); let at = roll() * all.reduce((sum, [, w]) => sum + w, 0); for (const [name, w] of all) if ((at -= w) < 0) return name; return all[0]![0] }
const rgb = (c: string) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))
const apart = (a: string, b: string) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]!))
// Only the colour of a role is loud.
const muted = (c: string) => { const [h, s, l] = hsl(c); return hex([h, Math.min(s, 0.5), l]) }
const isPale = (c: string) => hsl(c)[2] > 0.6
export const isPerson = (kind: Kind) => ['small', 'tall', 'wide', 'kid'].includes(kind)
export const isRobot = (kind: Kind) => ['box', 'dome', 'column', 'tv'].includes(kind)
// What grows on top leaves no place for a hat.
export const hasBareTop = (kind: Kind) => ['rabbit', 'mushroom', 'frog', 'box', 'tv', 'dino'].includes(kind)

function fits(p: Pick<Person, 'kind' | 'outfit' | 'hat' | 'hair'>, extra: Extra) {
  if (extra === 'none' || extra === 'straps') return true
  if (extra === 'glasses' || extra === 'shades') return !['frog', 'dino', 'cactus', 'dome', 'column', 'box', 'tv'].includes(p.kind)
  if (extra === 'beard') return isPerson(p.kind) && p.kind !== 'kid' && ['short', 'side', 'bald', 'spiky'].includes(p.hair)
  if (extra === 'moustache') return ['small', 'tall', 'wide', 'bear', 'dog', 'cactus'].includes(p.kind)
  return !['suit', 'turtleneck', 'space', 'hoodie', 'baba', 'labcoat'].includes(p.outfit)
}
function draw(seed: string, role: string, isOld = false): Person {
  const roll = dice(seed)
  const kind = weighed(roll, KINDS, name => !isOld || ['small', 'tall', 'wide', 'box', 'cat', 'dog', 'bear', 'rabbit'].includes(name))
  const skins = isPerson(kind) ? SKIN : FUR[kind]!.filter(c => apart(c, role) > 70), fur = oneOf(roll, skins.length ? skins : FUR[kind]!), skin = isPerson(kind) ? fur : muted(fur)
  // A white animal in white clothes is one white blob.
  const isWhite = !isPerson(kind) && hsl(skin)[2] > 0.85
  const hat = isOld ? 'none' : weighed(roll, HATS, name => name === 'none' || (!(isWhite && ['chef', 'hardhat'].includes(name)) && (!hasBareTop(kind) || name === 'headphones' && kind !== 'mushroom' && kind !== 'frog' || name === 'bow')))
  const outfit = isOld ? 'robe' : weighed(roll, OUTFITS, name => !(isWhite && ['labcoat', 'space'].includes(name)))
  const main = oneOf(roll, CLOTH.filter(c => apart(c, skin) > 60 && apart(c, role) > 55))
  const second = oneOf(roll, PLAIN.filter(c => isPale(c) !== isPale(main)).concat(isPale(main) ? [] : ['#f4efe2']))
  const hair = isOld ? oneOf(roll, ['bald', 'side'] as const) : weighed(roll, HAIRS)
  return {
    kind, hat, outfit, skin, main: isOld ? '#8a76c8' : main, second, role, isOld, mark: oneOf(roll, ['plain', 'spots', 'stripes', 'patch']), hair, hairColor: isOld ? '#eceaf2' : oneOf(roll, HAIR.filter(c => apart(c, skin) > 75)),
    legs: oneOf(roll, LEGS.filter(c => apart(c, main) > 40)), hatColor: roll() < 0.6 ? role : oneOf(roll, CLOTH.filter(c => apart(c, main) > 60)), extra: isOld ? 'glasses' : weighed(roll, EXTRAS, name => fits({ kind, outfit, hat, hair }, name)), eyes: oneOf(roll, isPerson(kind) ? ['dot', 'dot', 'big'] as const : ['dot', 'dot', 'big', 'wide'] as const), spin: Math.floor(roll() * 1000),
  }
}

// The colour of a role, by the look of a figure: Claude, Explore, Plan, general-purpose, claude, web-fetch, code-reviewer, two for all other types, and the advisor.
export const ROLES = ['#e07a45', '#3fa796', '#5b8bd0', '#e0b341', '#b5573c', '#c95f7b', '#6f9b4f', '#9a7b5f', '#5f6b8a', '#6d5aa6'] as const
export const ADVISOR_LOOK = ROLES.length - 1

export type Named = { id: string; look: number; tint: number }
const MEMORY = 400
const known = new Map<string, Person>()

// look is the role; tint is the salt that made the person differ from everybody who was there first.
export function personOf(roomId: string, { id, look, tint }: Named): Person {
  const key = `${roomId}/${id}/${tint}/${look}`
  const old = known.get(key)
  if (old !== undefined) return old
  if (known.size >= MEMORY) known.clear()
  const person = draw(`${roomId}/${id}/${tint}`, ROLES[look] ?? ROLES[0], look === ADVISOR_LOOK)
  known.set(key, person)

  return person
}

const isAlike = (a: Person, b: Person) => a.kind === b.kind || a.outfit === b.outfit || (a.hat === b.hat && a.hat !== 'none')
const TRIES = 400

function saltFor(roomId: string, id: string, look: number, others: readonly Person[]): number {
  for (let tint = 0; tint < TRIES; tint += 1) if (!others.some(one => isAlike(one, personOf(roomId, { id, look, tint })))) return tint

  return TRIES
}

const leadOf = (roomId: string) => personOf(roomId, { id: 'lead', look: 0, tint: 0 })
export const advisorSalt = (roomId: string) => saltFor(roomId, 'advisor', ADVISOR_LOOK, [leadOf(roomId)])

// The salt of someone who comes in while the others are there already.
export const newcomerSalt = (roomId: string, id: string, look: number, present: readonly Named[]) =>
  saltFor(roomId, id, look, [leadOf(roomId), personOf(roomId, { id: 'advisor', look: ADVISOR_LOOK, tint: advisorSalt(roomId) }), ...present.map(one => personOf(roomId, one))])
