import { expect, test } from 'claude-code/testing'

import { body, bust, dozer, hand, knees, liftOf, paws, raised } from '../hooks/people/crowd'
import type { Pix } from '../hooks/people/kit'
import { ADVISOR_LOOK, ROLES, advisorSalt, hasBareTop, isPerson, isRobot, newcomerSalt, personOf } from '../hooks/people/roll'
import type { Kind, Person } from '../hooks/people/roll'

const ROOMS = Array.from({ length: 60 }, (_, i) => `room-${i}`)
const leadOf = (room: string) => personOf(room, { id: 'lead', look: 0, tint: 0 })
const advisorOf = (room: string) => personOf(room, { id: 'advisor', look: ADVISOR_LOOK, tint: advisorSalt(room) })

test('one agent is one person for ever: nothing but its room, its name, its role and its salt decides', () => {
  const figure = { id: 'agent-1', look: 1, tint: 2 }
  const before = { ...personOf('room', figure) }
  // More people than the memory holds, so that this one is drawn again.
  for (let i = 0; i < 1000; i += 1) personOf('other', { id: `x${i}`, look: 1, tint: 0 })
  expect(personOf('room', figure)).toEqual(before)
})

test('a picture may be kept by its person, because the same figure gives the same object', () => {
  expect(personOf('room', { id: 'a', look: 1, tint: 0 }) === personOf('room', { id: 'a', look: 1, tint: 0 })).toBe(true)
})

test('a newcomer is unlike everybody who is there, even as the twelfth agent', () => {
  for (const room of ROOMS.slice(0, 8)) {
    const present: { id: string; look: number; tint: number }[] = []
    for (let i = 0; i < 12; i += 1) present.push({ id: `a${i}`, look: 1 + (i % 8), tint: newcomerSalt(room, `a${i}`, 1 + (i % 8), present) })
    const people = [leadOf(room), advisorOf(room), ...present.map(one => personOf(room, one))]
    expect([new Set(people.map(one => one.kind)).size, new Set(people.map(one => one.outfit)).size]).toEqual([14, 14])
  }
})

test('the person knows the old advisor by the same marks in every room, whatever animal he is', () => {
  for (const room of ROOMS) {
    expect(advisorOf(room)).toMatchObject({ isOld: true, outfit: 'robe', extra: 'glasses', hat: 'none', hairColor: '#eceaf2', role: ROLES[ADVISOR_LOOK] })
    expect(advisorOf(room).kind === leadOf(room).kind).toBe(false)
  }
  expect(new Set(ROOMS.map(room => advisorOf(room).kind)).size > 3).toBe(true)
})

test('people, machines and animals are all common, as the person asked', () => {
  const kinds = ROOMS.flatMap(room => Array.from({ length: 20 }, (_, i) => personOf(room, { id: `n${i}`, look: 1, tint: 0 }).kind))
  const share = (is: (kind: Kind) => boolean) => kinds.filter(is).length / kinds.length
  const [people, robots] = [share(isPerson), share(isRobot)]
  expect([people > 0.25, robots > 0.12, 1 - people - robots > 0.35, new Set(kinds).size]).toEqual([true, true, true, 27])
})

// The first 300 characters by a sum over all that they are, from the time when there was only one roll.
const KNOWN = `
  1osqs2l 1ynbt8d t6ucad zb42mk 1lewpjc lwoxcr 1wxcc5q 15t7tvd zfq2ur k6t67h hd50zb h933i6 1e2je3m 1rcuwpe v4a5fx fk1zmx ofshpy zlmw2i 59jire hwzbv2 1pitwud m93ln5 79tvol 1vv0dpx xdd83e
  1g821ph kly2u6 ctgnuo 1sfk849 uvo8cq 1wxoxim 1mfxmst b188j9 1u1zw5 1k6b5h9 1qlaus7 10scrvv 1w6dxk3 xxplhb 132e8il r2ehxl 9moghx 16e06wh 1subsd4 1dt3ebx vvyp5h 1gnr2d 1tgo5j9 1nlqsh4 1tb43go
  1s8ejug gqqmzi t8t8x9 49r1kn 1125p58 1rhhvvw t8bwtu ktd93i 1h3ket4 8mitkz lvkif3 1pz5tky xu1ylj 6wcsdy sbbfuf 8iwi27 126up8n 82fa3m q4hlc 94ska7 1q0pm1e 9hr422 1ac74tm dfj2l 1vpop91
  13sclbk 1qvlc6t jhibu0 1l97h58 ro3e2u evc646 vn2bgy 1ioq1ad 1c5yf03 16dp5v9 1ewuso6 15zoqde wvl0md zb0xkv 1e0d416 w64b13 rv64hg 18dq5li htiohd addiv5 10oj76d 1unbpuz 4itw5k mj0lvi 1elyh1t
  1hiwow2 10clqom n64xxw 1bhou10 1ch3anc 1e1glto 1b0rihy ji3ils 1854pxn zdrg67 13xmzg3 4og2md kxe377 1inybp3 p3lb58 fyzxu4 xmi544 1pdg7kl 1scxlro 13u4spm pw37mn 139ov9e 1qyn4zv ceduh5 193qgw1
  196l9n3 m52v5f 1bscsw 1ol2u4 m9fu8h d943tc w8a3s6 48bvo6 196ng11 12tpt3v 69hv7o 1fnx4mf v3t2k8 1twal9v 18gtwpp nvvyzf zmbnul 1opksfc 76lb8p 1knsfkw 1pn3jpp 4qg8sh 14doxtb newx2l ui2d6h
  1wkilos 1beaq0t w0waz7 10tx47c 1ymwujq 73gthw 1syspbl 1907p6n 18qspd3 1jhtr7k n0i23u 1qgy5si hdth2b 3f9xg2 11wqxqh 12pult0 1seljc9 eucpls uywcbw 1wmmelq jrdbkq yfj5wz 1oghmcl 1wl2n8h 14arpnl
  j83j9o 1955m0g ye4po3 14kf9tj etw2lc t9jeez 1tva14c zecplx q7rj3x 8ns4u3 17txq6y 4gqrn2 16ko60a 1qxuk18 bn9144 1mv164n 1i76qva 17tpegy id87f2 1plmg0k 1nr9fmc 1ksh2su 7v4f7e be5vvk 1k5w00d
  1bn9yfo 15d2jlq 19q9cge ryb9ku 1153sgx juqb46 1mq0l0t 8avwnx pz9ogp 1rlcnul zt6yae 1fi17jc 131vffg 1b14fnw o0kf84 106ur76 i3bc2f 11sy6en 1b3c34l 5cf0d6 ave7qy 1mkn5j7 sleehs 5pv632 1pirath
  1gcu7zm q23lca 15clqgf 18nesqr 7699df xpa50d 1jel0tm apx12e dxc4oi 1ffz9th 16v9cof 12dzbi6 1wcmwhg k4cax3 11kpvxp 1chz58c vd1wt1 1i7lypn lgkpjh 1brtquq 1nlydu7 1i9qa41 okyzut b1r0xz 15gd2lz
  s70sy4 ed266m 1i9ys86 48004v 1ro46n1 1hdwpna 8vfz40 3x86dt 10d036p 17rr98j dcd0mb ui44d3 1gwi3ud oakzoi 11x0cfd 14kxlvh sxv3r0 1xmi3e0 1wvv8kl v1yxhx nnl3d 16dqpt9 62qegd 1quu297 1pmnrxs
  6meopx 1r3jpdo jrp9h7 1pc6abn 10f7q75 1gg900n fwe446 13yqd58 1uc1wao 1gnes1t pnn1qy 1xqdvkn jy8o2r whqke 1ou4wgy 1r44o9o l5y1tu 1ba25vj 17rtqnv 65clfg 1373qt1 154ewi3 2tpp1d zg25wx 4wp16v
`
const sumOf = (person: Person) => {
  let a = 2166136261
  for (const c of Object.entries(person).sort(([one], [other]) => (one < other ? -1 : 1)).map(pair => pair.join('=')).join(' ')) a = Math.imul(a ^ c.charCodeAt(0), 16777619)

  return (a >>> 0).toString(36)
}
const SECOND = ['penguin', 'fox', 'pig', 'capybara', 'shark', 'axolotl', 'toaster', 'teapot', 'aodai', 'raincoat', 'jersey', 'sweater', 'pyjamas', 'denim', 'pirate', 'cowboy', 'propeller', 'bucket', 'sprout', 'graduate']
const hasSecond = ({ kind, outfit, hat }: Person) => [kind, outfit, hat].some(name => SECOND.includes(name))
const crowd = (n: number) => Array.from({ length: n }, (_, i) => personOf(`room-${i % 40}`, { id: `n${i}`, look: i % 9, tint: i % 5 }))

test('who got nothing of the second roll is the one that the person knows, to the last colour', () => {
  const sums = KNOWN.trim().split(/\s+/)
  const people = crowd(sums.length)
  expect(people.flatMap((person, i) => (!hasSecond(person) && sumOf(person) !== sums[i] ? [i] : []))).toEqual([])
  const share = people.filter(hasSecond).length / people.length
  expect([share > 0.28, share < 0.45]).toEqual([true, true])
})

test('the second roll gives all that it has, and only what goes together', () => {
  const people = crowd(1500)
  expect(SECOND.filter(name => !people.some(({ kind, outfit, hat }) => [kind, outfit, hat].includes(name as never)))).toEqual([])
  const rgb = (color: string) => [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16))
  for (const { kind, skin, main, hat } of people.filter(one => SECOND.includes(one.kind))) {
    expect(Math.hypot(...rgb(skin).map((v, i) => v - rgb(main)[i]!))).toBeGreaterThan(50)
    if (hasBareTop(kind)) expect(['none', 'bow', 'headphones']).toContain(hat)
  }
})

const isCut = ({ w, h, dots }: Pix, isStanding: boolean) =>
  dots.some((color, i) => color !== null && (i % w === 0 || i % w === w - 1 || (i < w && !isStanding && h > 12) || (!isStanding && i >= w * (h - 1))))

// One of each kind, and one with each hat: a picture takes some time to draw here.
const tryOut = (() => {
  const found = new Map<string, Person>()
  for (const room of ROOMS) for (let i = 0; i < 20; i += 1) {
    const person = personOf(room, { id: `n${i}`, look: i % 9, tint: 0 })
    if (!found.has(person.kind)) found.set(person.kind, person)
    else if (person.hat !== 'none' && !found.has(person.hat)) found.set(person.hat, person)
  }

  return [...found.values()]
})()

// Several tests, because one that draws everything runs into the time limit of a busy machine.
test('no hat or ear is cut off at the edge of the picture at the desk', () => {
  for (const p of tryOut) expect(isCut(bust(p, 'calm'), false)).toBe(false)
})
test('no hand or knee is cut off at the edge of its picture', () => {
  for (const p of tryOut) for (const pix of [hand(p, true), raised(p), knees(p)]) expect(isCut(pix, false)).toBe(false)
})
for (const half of [0, 1]) test(`nobody who walks with a load is cut off at the edge of the picture (${half + 1} of 2)`, () => {
  for (const p of tryOut.filter((_, i) => i % 2 === half)) expect(isCut(body(p, 1, 'wide', 'happy'), true)).toBe(false)
})

test('the old advisor fits the wing chair, awake and asleep', () => {
  for (const room of ROOMS.slice(0, 8)) for (const pose of ['awake', 'nod'] as const) expect(isCut(dozer(advisorOf(room), pose), false) || isCut(paws(advisorOf(room), pose === 'awake'), false)).toBe(false)
})

test('a load rests above the head, so it never hides who carries it', () => {
  for (const p of tryOut) {
    const { w, dots } = body(p, 0, 'none', 'calm')
    expect(liftOf(p) <= Math.floor(dots.findIndex(color => color !== null) / w)).toBe(true)
  }
})
