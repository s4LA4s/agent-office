import { bust } from '../hooks/people/crowd'
import { BOSS, CHEF, COURIER, PILOT, PROFESSOR, RARE, SINGER } from '../hooks/people/rare'
import { personOf } from '../hooks/people/roll'
import type { Person } from '../hooks/people/roll'
import { KEEPER, LIBRARIAN } from './suiteart'
import type { Text } from '../hooks/tongue'

// The person who uses the office, as they want to be seen: the character sits in the first room and carries the name over the head.
// face: one of the special characters by its name, or anybody of the crowd by a number.
export type Director = { name: string; face: string | number }
export const NAME_MOST = 16
export const SPECIAL: readonly { id: string; name: Text; person: Person }[] = [
  { id: 'boss', name: 'Sếp ria mép', person: BOSS },
  { id: 'courier', name: 'Shipper', person: COURIER },
  { id: 'keeper', name: 'Mèo bán hàng', person: KEEPER },
  { id: 'librarian', name: 'Cú thủ thư', person: LIBRARIAN },
  { id: 'chef', name: 'Đầu bếp', person: CHEF },
  { id: 'pilot', name: 'Phi công', person: PILOT },
  { id: 'professor', name: 'Giáo sư', person: PROFESSOR },
  { id: 'singer', name: 'Ca sĩ', person: SINGER },
  ...RARE.map(({ id, name, person }) => ({ id, name, person })),
]
const CROWD = 10_000

export const cleanName = (name: string) => [...name.replace(/\s+/g, ' ').trimStart()].slice(0, NAME_MOST).join('')

export function readDirector(text: string | null): Director {
  let kept: Partial<Record<keyof Director, unknown>> = {}
  try {
    kept = JSON.parse(text ?? '{}') ?? {}
  } catch {
    // Nothing that can be read was kept.
  }
  const { name, face } = kept
  const isKnown = SPECIAL.some(({ id }) => id === face) || (typeof face === 'number' && Number.isInteger(face) && face >= 0 && face < CROWD)

  return { name: typeof name === 'string' ? cleanName(name).trimEnd() : '', face: isKnown ? (face as string | number) : 'boss' }
}

export const personFor = (face: Director['face']): Person =>
  SPECIAL.find(({ id }) => id === face)?.person ?? personOf('director', { id: 'lead', look: 0, tint: Number(face) })

export const faceOf = (face: Director['face']) => bust(personFor(face), 'happy')
