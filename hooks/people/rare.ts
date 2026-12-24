// Whoever is met now and then, and the two who come for an event. A picture is kept by its person, so each one is made once.
import type { Person } from './roll'
import type { Text } from '../tongue'

export type RareId = 'ghost' | 'gold' | 'alien' | 'ninja' | 'skeleton' | 'dragon' | 'wizard' | 'snowman' | 'reindeer' | 'lion'
  | 'mummy' | 'vampire' | 'unicorn' | 'samurai' | 'captain' | 'diver' | 'santa' | 'gingerbread' | 'jaderabbit' | 'cuoi' | 'pumpkin' | 'wealth' | 'cupid'
export type Rare = { id: RareId; name: Text; person: Person; when: 'any' | 'night' | 'noel' | 'tet' | 'halloween' | 'trungthu' | 'valentine'; odds: number; line: string }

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
  { id: 'mummy', name: 'Xác ướp', when: 'night', odds: 4, line: 'I am all wrapped up in this bug.', person: { ...PLAIN, kind: 'mummy', skin: '#ded2b4', main: '#ded2b4', legs: '#ded2b4' } },
  { id: 'vampire', name: 'Ma cà rồng', when: 'night', odds: 4, line: 'I only work in dark mode.', person: { ...PLAIN, skin: '#ddd3da', hairColor: '#3a3344', outfit: 'cape', main: '#4a4360', legs: '#3f3a50', hat: 'sleek', role: '#a8434a' } },
  { id: 'unicorn', name: 'Kỳ lân', when: 'any', odds: 3, line: 'I was only a startup last year.', person: { ...PLAIN, kind: 'unicorn', skin: '#ebe5ee', outfit: 'hoodie', main: '#8478b4', legs: '#5f6b8a', role: '#e8b4c0', eyes: 'big' } },
  { id: 'samurai', name: 'Samurai', when: 'any', odds: 4, line: 'One cut, and the bug was two.', person: { ...PLAIN, outfit: 'armour', main: '#4c5270', legs: '#4c5270', hat: 'kabuto', hatColor: '#4c5270', role: '#b5483f' } },
  { id: 'captain', name: 'Thuyền trưởng', when: 'any', odds: 4, line: 'Arr! X marks the bug.', person: { ...PLAIN, hair: 'short', hairColor: '#94523a', outfit: 'captain', main: '#86404a', legs: '#4a4458', hat: 'admiral', hatColor: '#45405a', extra: 'beard', role: '#b5483f' } },
  { id: 'diver', name: 'Thợ lặn', when: 'any', odds: 4, line: 'I am deep in the legacy code.', person: { ...PLAIN, outfit: 'diving', main: '#b8a27c', legs: '#b8a27c', hat: 'helmet' } },
  { id: 'santa', name: 'Ông già Noel', when: 'noel', odds: 5, line: 'I read your code. Naughty list!', person: { ...PLAIN, kind: 'wide', isOld: true, outfit: 'sleigh', main: '#b0443e', legs: '#b0443e', hat: 'santa', hatColor: '#b0443e', hairColor: '#eceaf2', role: '#b0443e' } },
  { id: 'gingerbread', name: 'Bánh gừng', when: 'noel', odds: 6, line: 'Accept all cookies? Not me!', person: { ...PLAIN, kind: 'gingerbread', skin: '#b57a45', main: '#b57a45', legs: '#b57a45', extra: 'bowtie', role: '#b8483f' } },
  { id: 'jaderabbit', name: 'Thỏ ngọc', when: 'trungthu', odds: 6, line: 'The wifi on the moon is slow.', person: { ...PLAIN, kind: 'rabbit', skin: '#e6ede2', outfit: 'moon', main: '#86b39c', second: '#f4efe2', legs: '#86b39c', role: '#c9685c', eyes: 'big' } },
  { id: 'cuoi', name: 'Chú Cuội', when: 'trungthu', odds: 6, line: 'My tree flew off, with me on it.', person: { ...PLAIN, kind: 'kid', skin: '#dba071', hair: 'short', outfit: 'farm', main: '#7d5743', second: '#c2a06c', legs: '#7d5743', hat: 'leaf', role: '#c2a06c' } },
  { id: 'pumpkin', name: 'Đầu bí ngô', when: 'halloween', odds: 6, line: 'My head is empty. It helps.', person: { ...PLAIN, kind: 'pumpkin', skin: '#d5843f', outfit: 'flannel', main: '#6d5c88', legs: '#4c4a60', role: '#d9a05a' } },
  { id: 'wealth', name: 'Thần Tài', when: 'tet', odds: 6, line: 'May your builds be rich in green.', person: { ...PLAIN, kind: 'wide', hairColor: '#3a3340', outfit: 'mandarin', main: '#b0443e', legs: '#b0443e', hat: 'mandarin', role: '#d9ac52' } },
  { id: 'cupid', name: 'Thần tình yêu', when: 'valentine', odds: 6, line: 'I shot two branches. They merged!', person: { ...PLAIN, kind: 'kid', skin: '#fbdcc0', hairColor: '#dcb765', outfit: 'toga', main: '#f0e9da', legs: '#fbdcc0', hat: 'curls', role: '#c4586a' } },
]

export const BOSS: Person = { ...PLAIN, kind: 'wide', hairColor: '#54434a', skin: '#eebb95', outfit: 'suit', main: '#474b5f', legs: '#3f4256', role: '#b5473f', extra: 'stern', spin: 3 }
export const COURIER: Person = { ...PLAIN, hair: 'short', skin: '#dba071', outfit: 'jacket', main: '#4fb0a2', hat: 'cap', hatColor: '#4fb0a2', role: '#f0b94a', legs: '#4a5270' }

// They work nowhere: only the person who uses the office can be one of them.
export const CHEF: Person = { ...PLAIN, kind: 'wide', hair: 'short', hairColor: '#5a3a2a', outfit: 'cook', main: '#eceae4', legs: '#5f6478', hat: 'chef', extra: 'moustache', role: '#b8483f' }
export const PILOT: Person = { ...PLAIN, outfit: 'leather', main: '#8a5f45', legs: '#6b6a58', hat: 'goggles', hatColor: '#7a5140', extra: 'scarf', role: '#e6dac0' }
export const PROFESSOR: Person = { ...PLAIN, kind: 'tall', hairColor: '#dcdde4', outfit: 'tweed', main: '#8f7f62', second: '#c2a06c', legs: '#5d5a68', hat: 'wild', extra: 'glasses', role: '#a8504a' }
export const SINGER: Person = { ...PLAIN, hairColor: '#3a3344', outfit: 'stage', main: '#ebe3d2', legs: '#ebe3d2', hat: 'quiff', extra: 'shades', role: '#b8504f' }
