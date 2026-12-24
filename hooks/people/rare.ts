// Whoever is met now and then, and the two who come for an event. A picture is kept by its person, so each one is made once.
import type { Person } from './roll'
import type { Text } from '../tongue'

export type RareId = 'ghost' | 'gold' | 'alien' | 'ninja' | 'skeleton' | 'dragon' | 'wizard' | 'snowman' | 'reindeer' | 'lion'
export type Rare = { id: RareId; name: Text; person: Person; when: 'any' | 'night' | 'noel' | 'tet'; odds: number; line: string }

// A spin whose rest by 7 is above 2 keeps the hats of the seasons off.
const PLAIN: Person = { kind: 'small', skin: '#f3c49b', mark: 'plain', hair: 'bald', hairColor: '#33283a', outfit: 'bare', main: '#4a5270', second: '#f4efe2', legs: '#4a5270', hat: 'none', hatColor: '#4a5270', extra: 'none', eyes: 'dot', role: '#e07a45', isOld: false, spin: 10 }

export const RARE: readonly Rare[] = [
  { id: 'ghost', name: 'Bé ma', when: 'night', odds: 5, line: 'Boo! Sorry, is this seat taken?', person: { ...PLAIN, kind: 'ghost', skin: '#e4e8f2', main: '#e4e8f2', extra: 'bowtie', role: '#8a7fc0' } },
  { id: 'gold', name: 'Robot vàng', when: 'any', odds: 1, line: 'All that glitters is overtime.', person: { ...PLAIN, kind: 'box', skin: '#d4b060', main: '#d4b060', outfit: 'gilt', hat: 'shine', role: '#c4504e', legs: '#b08a42' } },
  { id: 'alien', name: 'Người ngoài hành tinh', when: 'night', odds: 3, line: 'Take me to your coffee machine.', person: { ...PLAIN, kind: 'alien', skin: '#a3c496', main: '#a3a6c0', role: '#8a66ac', legs: '#7f82a3' } },
  { id: 'ninja', name: 'Ninja', when: 'any', odds: 5, line: 'You did not see me. Good.', person: { ...PLAIN, outfit: 'ninja', hat: 'hood', main: '#4d5273', legs: '#43476a', role: '#c2524a' } },
  { id: 'skeleton', name: 'Bộ xương', when: 'night', odds: 4, line: 'I skipped lunch for 200 years.', person: { ...PLAIN, kind: 'skeleton', skin: '#ece3cc', main: '#ece3cc', legs: '#ece3cc' } },
  { id: 'dragon', name: 'Rồng con', when: 'any', odds: 3, line: 'I only burn the bad commits.', person: { ...PLAIN, kind: 'dragon', skin: '#5e96a0', main: '#5e96a0', second: '#d3a27a', legs: '#5e96a0', eyes: 'big' } },
  { id: 'wizard', name: 'Phù thủy', when: 'any', odds: 4, line: 'It works. Do not ask me why.', person: { ...PLAIN, isOld: true, outfit: 'robe', mark: 'stars', hat: 'wizard', hatColor: '#4c5c9c', main: '#4c5c9c', legs: '#4c5c9c', hairColor: '#eceaf2', role: '#d8a63e' } },
  { id: 'snowman', name: 'Người tuyết', when: 'noel', odds: 6, line: 'Who turned the heating on?!', person: { ...PLAIN, kind: 'snowman', skin: '#edf1f5', main: '#7d5c45', legs: '#edf1f5', hat: 'tophat', extra: 'scarf', role: '#bf4f48' } },
  { id: 'reindeer', name: 'Tuần lộc', when: 'noel', odds: 6, line: 'My nose is on call tonight.', person: { ...PLAIN, kind: 'reindeer', skin: '#a77850', outfit: 'stripes', main: '#54805f', second: '#f4efe2', legs: '#8a5f44' } },
  { id: 'lion', name: 'Lân con', when: 'tet', odds: 6, line: 'Red envelope first, then I dance.', person: { ...PLAIN, kind: 'lion', skin: '#be4d43', main: '#be4d43', legs: '#dba945', role: '#dba945' } },
]

export const BOSS: Person = { ...PLAIN, kind: 'wide', hairColor: '#54434a', skin: '#eebb95', outfit: 'suit', main: '#474b5f', legs: '#3f4256', role: '#b5473f', extra: 'stern', spin: 3 }
export const COURIER: Person = { ...PLAIN, hair: 'short', skin: '#dba071', outfit: 'jacket', main: '#4fb0a2', hat: 'cap', hatColor: '#4fb0a2', role: '#f0b94a', legs: '#4a5270' }
