// Decorations of far places: space, the deep sea, a camp and a house in Japan.
import { Pix, ball, bar, slab, tone } from '../hooks/people/brush'
import type { Tone } from '../hooks/people/brush'
import { speck } from '../hooks/people/kit'
import { LEAF, METAL, PAPER, between } from './room'
import { GOLD, RED, WALNUT, cloth, corner, hang, mat, ring, seat, side, weave } from './kitparts'
import type { Draw, Kit } from './kitparts'

const NIGHT = '#241f38'
const IVORY = tone('#e6dfd0', 0.8)
const FIR = tone('#4f7a5e', 0.8)
const BARK = tone('#8a624a', 0.8)
const PINE = tone('#d3a878', 0.7)
const CEDAR = tone('#744538')

// ---- space

function pad(pix: Pix, c: Tone) {
  const [line, lamp] = ['#c9ccd6', '#f0c27a']
  const far = (x: number, y: number) => Math.hypot((x + 0.5 - 61) / 50, (y + 0.5 - 32) / 24)
  weave(pix, c)
  pix.over(3, 1, 116, 62, (now, x, y) => { const d = far(x, y); return d > 0.93 && d < 1 ? line : d < 0.93 && d > 0.84 ? c.shade : now })
  for (const s of [-1, 1]) for (const by of [0, 7]) for (let j = -5; j <= 5; j += 1) pix.rect(61 + s * (29 + by + Math.abs(j)) - (s < 0 ? 2 : 0), 32 + j, 2, 1, by === 7 ? lamp : c.light)
  ring(pix, 3, c.shade)
  for (let y = 0; y < 66; y += 1) for (let x = 0; x < 122; x += 1) if (Math.min(x - 3, 118 - x) + Math.min(y - 1, 62 - y) < 11) pix.set(x, y, null)
  for (const x of [23, 42, 61, 80, 99]) for (const y of [4, 58]) pix.rect(x - 2, y, 3, 2, lamp).set(x - 2, y, '#fdebc0')
  for (const x of [6, 113]) for (const y of [20, 32, 44]) pix.rect(x, y - 1, 3, 2, lamp).set(x, y - 1, '#fdebc0')
}

const porthole: Draw = pix => {
  pix.oval(25, 30, 18, 18, (dx, dy) => { const d = Math.hypot(dx, dy); return d < 0.7 ? '#2c3358' : d < 0.77 ? METAL.deep : dx + dy < -0.7 || d < 0.83 ? METAL.light : dx + dy > 0.75 ? METAL.shade : METAL.base })
  for (let i = 0; i < 8; i += 1) { const a = ((i + 0.5) * Math.PI) / 4; pix.rect(24.4 + 15.6 * Math.cos(a), 29.4 + 15.6 * Math.sin(a), 2, 2, METAL.deep).set(24.4 + 15.6 * Math.cos(a), 29.4 + 15.6 * Math.sin(a), METAL.glint) }
  for (const [x, y, color] of [[17, 22, '#e8e4d4'], [31, 20, '#a9b3d8'], [35, 27, '#e8e4d4'], [15, 34, '#a9b3d8'], [32, 38, '#a9b3d8'], [21, 40, '#e8e4d4']] as const) pix.set(x, y, color)
}
const planet: Draw = (_pix, all) => {
  const [c, ringOf] = [tone('#d59a72'), tone('#d9c18c')]
  const orbit = (from: number, to: number) => { for (let a = from; a < to; a += 0.03) for (const [r, color] of [[11.4, ringOf.light], [9.9, ringOf.shade]] as const) { const [u, v] = [r * Math.cos(a), r * 0.26 * Math.sin(a)]; all.set(24.5 + u * 0.95 + v * 0.3, 29.5 - u * 0.3 + v * 0.95, color) } }
  orbit(Math.PI, 2 * Math.PI)
  ball(all, 25, 30, 6.5, 6.5, c)
  for (const [dy, color] of [[-2, c.light], [2, c.shade]] as const) for (let x = 20; x < 30; x += 1) all.set(x, 30 + dy - Math.round((x - 25) * 0.3), color)
  orbit(0, Math.PI)
}
const strings: Draw = (_pix, all) => { for (const [x, y] of [[283, 38], [295, 18], [308, 44]] as const) all.line(x, 5, x, y, '#a9aec4') }
const wing = (x: number): Draw => pix => {
  const c = tone('#5a78a8')
  pix.rect(x, 20, 11, 15, c.base).rect(x, 20, 11, 1, c.glint)
  for (let j = 24; j < 35; j += 5) pix.rect(x, j, 11, 1, c.deep)
  pix.rect(x + 3, 21, 1, 14, c.shade).rect(x + 7, 21, 1, 14, c.shade).rect(x, 34, 11, 1, c.shade).rect(x + 1, 21, 1, 2, c.glint).rect(x + 5, 26, 1, 2, c.light)
}
const probe: Draw = pix => {
  pix.rect(287, 26, 17, 2, METAL.shade)
  slab(pix, 290, 17, 10, 19, GOLD, 1).rect(291, 23, 8, 1, GOLD.shade).rect(291, 29, 8, 1, GOLD.shade).rect(292, 19, 3, 2, GOLD.glint).rect(292, 25, 3, 2, NIGHT).rect(292, 25, 1, 1, '#9fd6d6')
}
const dish: Draw = pix => {
  pix.oval(295, 36, 8, 7, (dx, dy) => (dy < 0.05 ? null : dx < -0.4 ? IVORY.glint : dx > 0.3 ? IVORY.shade : IVORY.base)).rect(287, 36, 16, 1, IVORY.glint).rect(294, 43, 2, 3, METAL.base).rect(294, 46, 2, 2, RED.light)
}
const STAR = ['...a...', '...a...', 'aaabaaa', '.abbba.', '..aba..', '.aa.aa.', '.a...a.']
const star = (x: number, y: number): Draw => pix => pix.rows(x, y, STAR, { a: '#e9c06f', b: '#fbe3a4' })

const gantry: Draw = pix => {
  const c = tone('#8b93ab')
  pix.rect(29, 9, 7, 45, '#575e7c')
  for (let y = 11; y < 52; y += 9) for (let i = 0; i < 6; i += 1) pix.rect(29 + i, y + i, 1, 2, c.light).rect(34 - i, y + i, 1, 1, c.shade).rect(29, y + 7, 6, 1, c.base)
  pix.rect(28, 8, 2, 46, c.light).rect(35, 8, 2, 46, c.shade).rect(27, 6, 11, 3, c.base).rect(27, 6, 11, 1, c.glint).rect(32, 2, 1, 4, c.shade).rect(31, 1, 3, 2, '#e08a6a')
  for (const y of [18, 34]) pix.rect(22, y, 7, 2, c.light).rect(22, y + 1, 7, 1, c.deep)
}
const fins: Draw = pix => {
  for (let j = 0; j < 18; j += 1) { const out = Math.round(1 + 7 * Math.min(1, j / 11) ** 1.4), y = 33 + j; pix.rect(9 - out, y, out + 1, 1, RED.base).set(9 - out, y, RED.light).rect(24, y, out + 1, 1, RED.shade).set(24 + out, y, RED.deep) }
  pix.rect(1, 49, 4, 4, RED.shade).rect(29, 49, 4, 4, RED.deep)
}
const hull: Draw = pix => {
  for (let j = 0; j < 46; j += 1) {
    const half = Math.round(j < 18 ? 7.6 * Math.sin((Math.min(1, (j + 1.5) / 18) * Math.PI) / 2) : j < 34 ? 7.6 : 7.6 - (j - 34) * 0.24)
    const c = j < 11 || (j > 36 && j < 40) ? RED : IVORY
    pix.rect(17 - half, 3 + j, half * 2, 1, c.base).rect(17 - half, 3 + j, Math.min(3, half), 1, c.light).rect(17 + half - 3, 3 + j, 3, 1, c.shade).rect(17 + half - 1, 3 + j, 1, 1, c.deep)
  }
  pix.rect(16, 1, 2, 2, METAL.light).rect(11, 6 + 8, 12, 1, RED.deep).rect(12, 49, 10, 3, METAL.shade).rect(12, 49, 10, 1, METAL.base)
  pix.oval(17, 22, 4.5, 4.5, METAL.shade).oval(17, 22, 3.2, 3.2, '#6f9fb4').rect(15, 20, 2, 1, '#d8eef0').rect(15, 21, 1, 1, '#d8eef0')
  pix.rect(10, 31, 14, 1, IVORY.shade).rect(12, 33, 1, 4, IVORY.shade).rect(16, 37, 2, 15, RED.shade).rect(16, 37, 1, 15, RED.light)
}
const launchPad: Draw = pix => slab(pix, 1, 53, 38, 7, tone('#6d7590'), 1).rect(2, 57, 36, 1, '#4c5370').rect(4, 55, 3, 1, '#f0c27a').rect(33, 55, 3, 1, '#f0c27a').rect(13, 55, 14, 2, GOLD.base).rect(13, 55, 14, 1, GOLD.light)

const moon: Draw = pix => {
  const c = tone('#b7b2ad', 0.8)
  pix.oval(17, 41, 17, 4.6, (_dx, dy, x, y) => (y > 43 ? null : dy < -0.5 ? c.light : speck(x >> 1, y, 6) > 0.8 ? c.shade : c.base)).rect(3, 41, 5, 1, c.deep).rect(4, 42, 4, 1, c.glint).rect(22, 42, 6, 1, c.shade)
}
const roverBody: Draw = pix => {
  pix.rect(8, 13, 2, 9, METAL.base)
  pix.oval(8.5, 8.5, 6, 6, (dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.74 ? IVORY.light : dx + dy < -0.2 ? IVORY.deep : IVORY.shade }).rect(8, 8, 1, 1, METAL.deep).rect(7, 7, 2, 2, RED.light)
  pix.rect(23, 11, 3, 13, METAL.base).rect(23, 11, 1, 13, METAL.light)
}
const deck: Draw = pix => {
  const c = tone('#5a78a8')
  slab(pix, 4, 25, 26, 8, IVORY, 1).rect(5, 30, 24, 3, GOLD.base).rect(5, 30, 24, 1, GOLD.light).rect(8, 32, 3, 1, GOLD.shade).rect(17, 31, 3, 1, GOLD.shade).rect(24, 27, 3, 2, RED.base).rect(7, 27, 5, 2, METAL.base)
  pix.rect(2, 21, 20, 4, c.base).rect(2, 21, 20, 1, c.glint).rect(2, 24, 20, 1, c.deep)
  for (let x = 6; x < 22; x += 5) pix.rect(x, 21, 1, 4, c.shade)
}
const eyes: Draw = pix => {
  slab(pix, 17, 3, 15, 9, IVORY, 1).rect(18, 10, 13, 1, IVORY.shade)
  for (const x of [19, 25]) pix.box(x, 4, 5, 5, NIGHT, 1).rect(x + 1, 5, 2, 2, '#8fc4d2').set(x + 1, 5, '#e6f5f2')
}
const tyres: Draw = pix => {
  for (const x of [6.5, 17, 27.5]) pix.oval(x, 36.5, 4.6, 4.6, (dx, dy) => { const d = Math.hypot(dx, dy); return d < 0.38 ? METAL.light : d < 0.56 ? '#565068' : dx + dy < -0.6 ? '#7a748c' : '#443d54' })
}

// ---- the deep sea

function whirl(pix: Pix, c: Tone) {
  const foam = '#dfe8da'
  pix.over(3, 1, 116, 62, (_now, x, y) => {
    const [u, v] = [(x + 0.5 - 61) / 58, (y + 0.5 - 32) / 31]
    const d = Math.hypot(u, v), turn = (((Math.atan2(v, u) / (Math.PI * 2)) * 5 + d * 3.1) % 1 + 1) % 1

    return d > 0.86 ? c.base : turn < 0.12 ? foam : turn < 0.45 ? c.light : turn < 0.75 ? c.base : c.shade
  })
  for (let y = 0; y < 66; y += 1) for (let x = 0; x < 122; x += 1) {
    const [u, v] = [(x + 0.5 - 61) / 58, (y + 0.5 - 32) / 31]
    const d = Math.hypot(u, v) + 0.045 * (1 - Math.abs(Math.sin(Math.atan2(v, u) * 9)))
    if (d > 1) pix.set(x, y, null); else if (d > 0.93) pix.set(x, y, foam)
  }
}

const BUBBLE = ['.aa.', 'ab.a', 'a..a', '.aa.']
const waves = (x: number, y: number, c: Tone) => {
  const down = y - 8 + Math.round(2 * Math.sin((x * Math.PI) / 20)), band = Math.floor(down / 11)
  // None behind the jellyfish, where they would look like a part of it.
  if (x < 280) for (const [bx, by] of [[55, 11], [61, 47], [66, 43], [6, 44]] as const) { const dot = BUBBLE[y - by]?.[(x % 80) - bx]; if (dot === 'a' || dot === 'b') return dot === 'a' ? c.glint : '#cfe3dc' }

  return down % 11 === 0 && band > 0 ? (band < 3 ? c.light : c.base) : down % 11 === 1 && band > 0 && band < 3 ? between(c.base, c.light) : band < 1 ? between(c.light, c.base) : band < 3 ? c.base : c.shade
}

const COPPER = tone('#c2965a')
const diver: Draw = pix => {
  pix.rect(22, 9, 6, 4, COPPER.shade).rect(22, 9, 6, 1, COPPER.glint)
  ball(pix, 25, 26, 15.5, 14.5, COPPER, { steps: 4 })
  for (const s of [-1, 1]) pix.oval(25 + s * 14, 27, 3, 5.5, (dx, dy) => (Math.hypot(dx, dy) > 0.6 ? COPPER.deep : '#4f7f8c'))
}
const glassEye: Draw = pix => {
  pix.oval(25, 27, 9, 9, (dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.78 ? (dx + dy < -0.8 ? COPPER.glint : dx + dy > 0.6 ? COPPER.shade : COPPER.light) : dx + dy > 0.4 ? '#35586a' : '#4a7686' })
  pix.rect(24, 21, 2, 12, COPPER.base).rect(19, 26, 12, 2, COPPER.base).rect(21, 23, 2, 2, '#cfe6e2').set(22, 24, '#4a7686')
}
const collar: Draw = pix => {
  for (let j = 0; j < 11; j += 1) { const half = Math.round(11 + Math.min(6, j * 1.1)); pix.rect(25 - half, 40 + j, half * 2, 1, j < 2 ? COPPER.light : j > 8 ? COPPER.shade : COPPER.base).rect(25 + half - 5, 40 + j, 5, 1, COPPER.shade) }
  for (const x of [12, 18, 24, 30, 36]) pix.rect(x, 46, 2, 2, COPPER.deep).set(x, 46, COPPER.glint)
}

const JELLY = tone('#d5a0b8', 0.9)
const tentacles: Draw = (_pix, all) => {
  for (const [i, x] of [284, 289, 302, 307].entries()) for (let j = 0; j < 21 - (i % 2) * 5; j += 1) { const at = x + Math.round(1.5 * Math.sin(j / 2.8 + i * 1.7)); all.rect(at, 31 + j, 2, 1, j > 12 ? JELLY.shade : JELLY.base).set(at, 31 + j, j > 12 ? JELLY.base : JELLY.glint) }
}
const arms: Draw = pix => { for (let j = 0; j < 17; j += 1) { const half = Math.round(5 - j * 0.26); pix.rect(296 - half + Math.round(1.3 * Math.sin(j / 2.2)), 30 + j, half * 2, 1, j % 4 < 2 ? '#f3d3c8' : '#e3b0bb') } }
const bell: Draw = (pix, all) => {
  all.rect(296, 5, 1, 9, '#3f4a5e')
  pix.oval(296.5, 29, 16, 15, (dx, dy) => { const d = Math.hypot(dx, dy + 0.1); return dy > 0.05 ? null : d < 0.42 ? '#fff1cf' : d < 0.66 ? '#f7d9c4' : dx < -0.3 && d < 0.86 ? JELLY.glint : dx > 0.5 ? JELLY.shade : JELLY.base })
  for (let x = 281; x < 312; x += 1) pix.rect(x, 29, 1, (x - 281) % 6 < 4 ? 3 : 1, (x - 281) % 6 < 1 ? JELLY.shade : JELLY.light)
  pix.rect(294, 13, 5, 2, GOLD.base).rect(294, 13, 5, 1, GOLD.light)
  for (const [x, y] of [[288, 22], [304, 21], [291, 17]] as const) pix.rect(x, y, 2, 2, '#fff1cf')
}

const kelp = (x0: number, top: number, turn: number, c: Tone): Draw => pix => {
  for (let y = 57; y >= top; y -= 1) {
    const x = Math.round(x0 + 2.2 * Math.sin(y / 4.6 + turn)), half = y - top < 3 ? 0 : y - top < 7 ? 1 : 2
    pix.rect(x - half, y, half + 1, 1, c.light).rect(x, y, half + 1, 1, c.base).set(x + half, y, c.shade)
  }
}
const amphora: Draw = pix => {
  const c = tone('#bd7f5c')
  for (const s of [-1, 1]) for (let i = 0; i <= 14; i += 1) { const a = (i / 14) * Math.PI; pix.rect(20 + s * (4 + 5.5 * Math.sin(a)) - 1, 18 + i * 0.85, 2, 2, s < 0 ? c.light : c.shade) }
  for (let j = 0; j < 40; j += 1) {
    const half = Math.round(j < 3 ? 5 : j < 12 ? 3.2 : j < 20 ? 3.2 + 6.4 * Math.sin(((j - 11) / 9) * (Math.PI / 2)) : 9.6 - ((j - 20) / 20) ** 1.5 * 6.5)
    const c2 = j > 21 && j < 27 ? tone('#e0c79c', 0.8) : c
    pix.rect(20 - half, 16 + j, half * 2, 1, c2.base).rect(20 - half, 16 + j, 2, 1, c2.light).rect(20 + half - 3, 16 + j, 3, 1, c2.shade)
  }
  pix.rect(15, 16, 10, 1, c.glint).rect(16, 19, 8, 1, c.deep).rows(12, 39, ['.kk..kk..kk..kk.', 'k..kk..kk..kk..k'], { k: '#7d4a40' }).rect(14, 47, 2, 2, IVORY.base).set(16, 49, IVORY.base).set(13, 46, IVORY.shade)
}
const coral = (dots: readonly (readonly [number, number, number, number])[], c: Tone): Draw => pix => { for (const [a, b, x, y] of dots) { bar(pix, a, b, x, y, 3, c); pix.rect(x - 1, y - 1, 3, 2, c.light) } }
const tube = (x: number, y: number, w: number): Draw => pix => {
  const c = tone('#a587ab', 0.9)
  pix.rect(x, y, w, 59 - y, c.base).rect(x, y, 2, 59 - y, c.light).rect(x + w - 2, y, 2, 59 - y, c.shade).rect(x, y, w, 2, c.glint).rect(x + 1, y + 1, w - 2, 1, c.deep)
}
const seabed: Draw = pix => {
  const c = tone('#d8c49a', 0.7)
  pix.oval(20, 60, 19.5, 6, (_dx, dy, x, y) => (dy < -0.7 ? c.light : speck(x, y, 4) > 0.86 ? c.shade : c.base)).rows(16, 56, ['.aaa.', 'abaca', 'aaaca'], { a: '#e8dccb', b: '#fff6e6', c: '#c3a99a' })
}

const chestLid: Draw = pix => {
  for (let j = 0; j < 17; j += 1) { const cut = Math.max(0, 5 - j * 1.4); pix.rect(2 + cut, 7 + j, 30 - 2 * cut, 1, j < 3 ? WALNUT.light : '#4a2f36') }
  for (const x of [5, 26]) pix.rect(x, 7, 3, 17, GOLD.shade).rect(x, 7, 3, 3, GOLD.light)
  pix.rect(6, 7, 22, 1, WALNUT.glint)
}
const hoard: Draw = pix => {
  const c = tone('#dcae54')
  pix.oval(16, 28, 14, 9, (dx, dy, x, y) => { const n = speck(x >> 1, y >> 1, 5); return dy > 0.2 ? null : n > 0.72 ? c.glint : n < 0.25 ? c.shade : dx > 0.5 ? c.shade : c.base })
  pix.rows(7, 20, ['.rr.', 'rRRr', '.rr.'], { r: '#b5545e', R: '#eba6a2' }).rows(13, 18, ['.gg.', 'gGgg', '.gg.'], { g: '#5a9a90', G: '#b9e2d2' })
  for (const [x, y] of [[4, 24], [7, 25], [10, 25], [13, 24], [16, 25]] as const) pix.rect(x, y, 2, 2, '#f4ebdd').set(x + 1, y + 1, '#cdbdb6')
}
const ARM = ['....aaaaa....', '..aabbbbbb...', '.aabbbbbbbb..', '.abbbbbbbbbs.', 'aabbs...pbbs.', 'abbs.....bbbs', 'abbs.aap.pbbs', 'abbs.abs.bbbs', '.bbbsbbs.pbbs', '.sbbbbs..bbbs', '..sssss..pbbs', '........abbbs', '........pbbbs', '.......abbbbs', '.......pbbbbs', '.......bbbbbs', '......abbbbbs', '......pbbbbbs', '......bbbbbbs', '......bbbbbbs']
const tentacle: Draw = pix => { const c = tone('#a0688c'); pix.rows(19, 2, ARM, { a: c.light, b: c.base, s: c.shade, p: '#ecc6cf' }) }
const chest: Draw = pix => {
  slab(pix, 1, 26, 32, 18, WALNUT, 0).rect(1, 26, 32, 2, WALNUT.glint).rect(2, 33, 30, 1, WALNUT.shade).rect(2, 38, 30, 1, WALNUT.shade)
  for (const x of [4, 26]) pix.rect(x, 26, 4, 18, GOLD.base).rect(x, 26, 1, 18, GOLD.light).rect(x + 3, 26, 1, 18, GOLD.shade).rect(x + 1, 29, 1, 1, GOLD.deep).rect(x + 1, 40, 1, 1, GOLD.deep)
  pix.rect(1, 42, 32, 2, GOLD.shade).box(13, 27, 8, 8, GOLD.light, 1).rect(14, 34, 6, 1, GOLD.shade).rect(16, 29, 2, 2, NIGHT).rect(16, 31, 2, 2, NIGHT)
}
const starfish: Draw = pix => pix.rows(8, 33, ['.....a.....', '....aab....', '....aab....', 'aaaaacbbbbb', '.aacaaacbb.', '..aaacabb..', '..aacbcbb..', '.aaab.abbb.', '.aa.....bb.'], { a: '#e39a72', b: '#c97556', c: '#f7d9b0' })

const PEARL = tone('#dcaba0', 0.7)
const ribbed = (i: number, isInside: boolean) => (i < 0.12 ? PEARL.deep : i < 0.42 ? (isInside ? PEARL.glint : PEARL.light) : i > 0.78 ? PEARL.shade : isInside ? PEARL.light : PEARL.base)
const shellBack: Draw = pix => pix.oval(46, 47, 41, 34, (dx, dy) => {
  const at = ((Math.atan2(dy, dx) / Math.PI + 1.0001) * 11) % 1, d = Math.hypot(dx, dy)
  return dy > -0.05 || d > 0.92 + 0.08 * Math.sin(at * Math.PI) ? null : ribbed(at, d < 0.72)
})
const pearl: Draw = pix => ball(pix, 17, 30, 6.5, 6.5, tone('#e2dbe0', 0.7), { steps: 4 })
const shellFront: Draw = pix => {
  for (let y = 38; y < 61; y += 1) for (let x = 3; x < 89; x += 1) {
    const [dx, dy] = [(x + 0.5 - 46) / 43, (y - 37) / 23.5]
    const at = ((dx / (1 - 0.3 * dy) + 2) * 5.5) % 1
    if (Math.abs(dx) ** 2.4 + dy ** 2.4 < 0.88 + 0.14 * Math.sin(at * Math.PI)) pix.set(x, y, dy > 0.8 && at > 0.12 ? PEARL.shade : ribbed(at, false))
  }
}
const velvet: Draw = pix => {
  const c = tone('#8f6f9a')
  slab(pix, 6, 35, 80, 9, c, 3).rect(9, 35, 74, 1, c.glint).rect(9, 36, 74, 2, c.light).rect(45, 36, 2, 7, c.shade)
}

// ---- a camp

const DUSK = ['#6f6d92', '#85779a', '#a0849b', '#bb9298', '#d1a392', '#dfb592'] as const
const firs = (x: number, wide: number, tall: number, seed: number) => {
  const i = Math.floor(x / wide), at = Math.abs((x % wide) - wide / 2 + 0.5) / (wide / 2)
  return tall * (0.72 + 0.28 * speck(i, seed)) * (1 - at)
}
const dusk = cloth(DUSK[0], 0.4, (x, y) => {
  const step = (y - 8) / 6.4, band = Math.floor(step), up = 56 - y
  const far = 13 + 3 * Math.sin(x / 26) + 2 * Math.sin(x / 11)
  const [near, back] = [6 + firs(x + 5, 16, 17, 3) - (y % 4 === 0 ? 1.4 : 0), 9 + firs(x, 10, 15, 8) - (y % 3 === 0 ? 1 : 0)]
  if (up <= near) return y % 4 === 3 ? '#4a6457' : '#40594f'
  if (up <= back) return '#5c7468'
  if (up <= far + 5) return '#8d8296'

  return DUSK[Math.min(5, step - band > 0.72 && (x + y) % 2 ? band + 1 : band)]!
})

function picnic(pix: Pix, c: Tone) {
  const [red, cream] = [tone('#b7655a', 0.7), tone('#e9dfc8', 0.6)]
  const grass = (x: number, y: number) => speck(x >> 1, y, 9)
  pix.over(3, 1, 116, 62, (now, x, y) => (grass(x, y) > 0.8 ? c.light : grass(x, y) < 0.16 ? c.shade : now))
  for (let y = 1; y < 63; y += 1) for (const s of [0, 1]) { const cut = Math.floor(speck(s, y >> 1, 3) * 4); pix.rect(s ? 119 - cut : 3, y, cut, 1, null) }
  for (let x = 3; x < 119; x += 1) for (const s of [0, 1]) { const cut = Math.floor(speck(x >> 1, s, 5) * 3); pix.rect(x, s ? 63 - cut : 1, 1, cut, null) }
  for (let y = 7; y < 57; y += 1) for (let x = 11; x < 111; x += 1) {
    const [i, j] = [Math.floor((x - 11) / 5) % 2, Math.floor((y - 7) / 5) % 2]
    pix.set(x, y, i + j === 0 ? red.base : i + j === 1 ? between('#d39a8b', red.base) : cream.base)
  }
  for (const [x, y] of [[6, 14], [5, 44], [114, 24], [113, 52], [30, 3], [92, 59]] as const) pix.rows(x - 1, y - 1, ['.w.', 'wyw', '.w.'], { w: '#f4ecd8', y: '#e0b050' })
}

const trail: Draw = (pix, all) => {
  all.line(25, 5, 17, 13, '#b39a74').line(25, 5, 33, 13, '#b39a74').rect(24, 4, 3, 2, GOLD.shade)
  bar(pix, 25, 11, 25, 52, 4, BARK)
}
const arrow = (y: number, dir: 1 | -1, c: Tone): Draw => pix => {
  for (let j = 0; j < 12; j += 1) {
    const tip = Math.round(6 - Math.abs(j - 5.5)), [x0, x1] = dir > 0 ? [9, 35 + tip] : [15 - tip, 41]
    pix.rect(x0, y + j, x1 - x0, 1, j === 0 ? c.glint : j < 3 ? c.light : j > 9 ? c.shade : c.base)
  }
  pix.rect(11, y + 7, 9, 1, c.shade).rect(28, y + 3, 8, 1, c.base).rect(24, y + 1, 2, 1, METAL.shade)
}
const signs: Draw = (_pix, all) => {
  all.rows(12, 16, ['....k......', '...k.k..k..', '..k...kk.k.', '.k.....k..k', 'k.......k..'], { k: '#6b4436' }).rect(26, 17, 9, 1, '#6b4436').rect(26, 19, 6, 1, '#6b4436')
  all.rect(17, 34, 8, 1, '#6b4436').rect(17, 36, 11, 1, '#6b4436').rows(32, 32, ['..k..', '.kkk.', '..k..', '.kkk.', 'kkkkk', '..k..'], { k: '#5f7a5c' })
}
const bedroll: Draw = pix => {
  const c = tone('#6f93a0')
  pix.box(281, 13, 30, 9, c.base, 2).rect(283, 13, 26, 1, c.glint).rect(283, 14, 26, 1, c.light).rect(283, 20, 26, 2, c.shade).oval(284, 17.5, 3.5, 4.5, c.light).oval(284, 17.5, 2, 2.8, c.shade).oval(284, 17.5, 1, 1.4, c.light)
  pix.rect(290, 13, 2, 9, WALNUT.base).rect(302, 13, 2, 9, WALNUT.base)
}
const satchel: Draw = (pix, all) => {
  const c = tone('#7f8a58')
  all.rect(295, 5, 3, 2, GOLD.shade).rect(296, 7, 1, 7, GOLD.shade)
  slab(pix, 280, 31, 5, 14, c, 1)
  slab(pix, 308, 31, 5, 14, c, 1)
  slab(pix, 284, 20, 25, 31, c, 3)
}
const pocket: Draw = pix => {
  const [c, strap] = [tone('#7f8a58'), WALNUT]
  slab(pix, 287, 37, 19, 12, tone('#8f9a64'), 2).rect(288, 40, 17, 1, c.shade).rect(295, 41, 3, 3, GOLD.light)
  pix.box(284, 21, 25, 12, tone('#8f9a64').base, 3).rect(287, 21, 19, 1, c.glint).rect(286, 31, 21, 1, c.deep)
  for (const x of [289, 301]) pix.rect(x, 21, 3, 14, strap.base).rect(x, 21, 1, 14, strap.light).rect(x, 31, 3, 2, GOLD.light)
}

const logBack: Draw = pix => {
  for (const x of [16, 70]) pix.rect(x, 18, 6, 24, BARK.shade).rect(x, 18, 2, 24, BARK.base)
  for (let j = 0; j < 12; j += 1) pix.rect(8, 17 + j, 76, 1, j < 1 ? BARK.glint : j < 4 ? BARK.light : j > 8 ? BARK.shade : BARK.base)
  for (let i = 0; i < 9; i += 1) pix.rect(13 + i * 8 + (i % 2) * 3, 20 + ((i * 5) % 7), 5, 1, BARK.shade)
  for (const x of [8, 84]) pix.oval(x, 23, 3.6, 6, PINE.light).oval(x, 23, 2, 3.8, PINE.shade).oval(x, 23, 1, 2, PINE.light)
}
const logFront: Draw = pix => {
  for (const x of [15, 67]) pix.rect(x, 48, 10, 10, BARK.shade).rect(x, 48, 3, 10, BARK.base).rect(x, 50, 10, 1, BARK.deep)
  for (let j = 0; j < 17; j += 1) { const cut = j < 5 ? 0 : Math.round(((j - 5) / 12) ** 2.4 * 7); pix.rect(4 + cut, 35 + j, 84 - 2 * cut, 1, j < 1 ? PINE.glint : j < 4 ? PINE.light : j === 4 ? PINE.shade : j < 7 ? BARK.light : j > 13 ? BARK.shade : BARK.base) }
  pix.rect(12, 37, 22, 1, PINE.base).rect(46, 36, 30, 1, PINE.base).rect(38, 38, 15, 1, PINE.base)
  for (let i = 0; i < 10; i += 1) pix.rect(9 + i * 8, 42 + ((i * 7) % 6), 4 + (i % 3), 1, BARK.shade).rect(12 + i * 8, 44 + ((i * 5) % 5), 3, 1, BARK.light)
}
const plaid: Draw = pix => {
  const [c, line] = [tone('#a8574e'), '#e2cfa4']
  pix.rect(72, 34, 13, 15, c.base).rect(72, 34, 13, 4, c.light)
  for (const x of [75, 81]) pix.rect(x, 34, 1, 15, line)
  for (const y of [36, 41, 46]) pix.rect(72, y, 13, 1, line)
  for (let x = 72; x < 85; x += 2) pix.rect(x, 49, 1, 2, line)
}

const firTree = (cx: number, top: number, end: number, wide: number, c: Tone): Draw => pix => {
  pix.rect(cx - 2, end - 2, 4, 8, BARK.shade)
  for (let y = top; y < end; y += 1) {
    const at = (y - top) / (end - top), saw = ((y - top) % 8) / 8
    const half = Math.max(1, Math.round(wide * (0.16 + 0.7 * at) * (0.62 + 0.38 * saw)))
    for (let x = -half; x < half; x += 1) pix.set(cx + x, y, saw > 0.82 ? c.deep : saw < 0.2 && x < 0 ? c.light : x > half * 0.4 ? c.shade : speck(cx + x, y >> 1, 2) > 0.8 ? c.light : c.base)
  }
}
const tent: Draw = pix => {
  const [c, glow] = [tone('#c4744f'), ['#ffe9b0', '#f8d28a', '#e8ac62']]
  for (let j = 0; j < 35; j += 1) {
    const half = 1 + j * 0.51, open = Math.max(0, (j - 8) * 0.34), y = 25 + j
    for (let x = Math.ceil(-half); x < half; x += 1) {
      const d = Math.abs(x + 0.5)
      pix.set(19 + x, y, d < open ? glow[Math.min(2, Math.floor(Math.hypot(x + 0.5, (j - 24) * 0.7) / 4.6))]! : d < open + 3 && j > 9 ? (x < 0 ? c.glint : c.light) : x < 0 ? (x < -half + 2 ? c.light : c.base) : c.shade)
    }
  }
  pix.rect(18, 22, 2, 4, PINE.base).rect(13, 34 + 21, 13, 5, '#7f9aa0').rect(13, 55, 13, 1, '#b5c8c4').rect(13, 56, 4, 3, '#e9dfc8').rect(23, 57, 3, 3, '#5f7a86')
  pix.rect(18, 38, 1, 4, '#8a5a42').rect(17, 42, 3, 1, NIGHT).rect(17, 43, 3, 4, '#fffdf0').rect(17, 47, 3, 1, NIGHT)
}
const pegged: Draw = (_pix, all) => {
  for (const [x, y] of [[3, 58], [8, 59], [30, 59], [35, 58], [37, 59]] as const) all.set(x, y, FIR.base).set(x + 1, y - 1, FIR.light).set(x + 2, y, FIR.shade)
}

const stump: Draw = pix => {
  for (let j = 0; j < 17; j += 1) { const half = j < 12 ? 13 : 13 + (j - 12) * 0.6; pix.rect(17 - half, 27 + j, half * 2, 1, BARK.base).rect(17 - half, 27 + j, 3, 1, BARK.light).rect(17 + half - 6, 27 + j, 6, 1, BARK.shade) }
  for (const [x, y, h] of [[8, 33, 8], [12, 35, 6], [16, 33, 5], [19, 36, 8], [24, 33, 6], [27, 36, 7]] as const) pix.rect(x, y, 1, h, BARK.deep)
  pix.oval(17, 28, 14, 4.6, PINE.shade).oval(17, 27.5, 13, 4, PINE.light).oval(17, 27.5, 9, 2.7, PINE.base).oval(17, 27.5, 7.6, 2, PINE.light)
}
const kettle: Draw = pix => {
  const c = tone('#5f89a0')
  for (let a = 0; a <= 24; a += 1) { const w = Math.PI + (a / 24) * Math.PI; pix.rect(13.4 + 7 * Math.cos(w), 14 + 10 * Math.sin(w), 2, 2, a < 12 ? WALNUT.light : WALNUT.base) }
  bar(pix, 21, 22, 27, 15, 3, c)
  pix.rect(25, 13, 4, 2, c.light)
  pix.oval(14, 20, 8.6, 7.6, (dx, dy) => (dy > 0.8 ? c.deep : dx + dy * 0.5 < -0.5 ? c.light : dx > 0.42 ? c.shade : c.base)).rect(11, 12, 6, 2, c.light).rect(10, 14, 8, 1, c.deep).rect(13, 10, 2, 2, GOLD.light)
  for (const [x, y] of [[11, 19], [15, 21], [13, 24], [18, 18], [9, 22]] as const) pix.set(x, y, c.glint)
}
const mug: Draw = pix => pix.rect(28, 25, 4, 5, IVORY.shade).rect(28, 26, 2, 3, null).rect(22, 23, 7, 8, IVORY.base).rect(22, 23, 1, 8, IVORY.glint).rect(27, 24, 2, 7, IVORY.shade).rect(22, 23, 7, 1, RED.base).rect(23, 24, 4, 1, '#6b4436')
const steam: Draw = (_pix, all) => { for (const [x, y] of [[29, 11], [30, 10], [30, 9], [29, 8], [28, 7], [28, 6], [29, 5], [30, 4], [30, 3]] as const) all.rect(x, y, 2, 1, y < 6 ? '#efe6d4' : '#fbf6ea') }

// ---- a house in Japan

const shoji = cloth('#ece5d3', 0.5, (x, y, c) => {
  const [door, i] = [Math.floor((x % 80) / 40), (x + 38) % 40]
  const wood = tone('#8b6750', 0.7)
  if (i === 0 || i === 39) return wood.shade
  if (i === 1 || i === 2 || i > 36) return i === 1 ? wood.light : wood.base
  if (y < 11 || y > 45) return y === 10 || y === 46 ? wood.light : y > 46 && y < 54 && i > 4 && i < 35 ? (y === 47 ? wood.shade : wood.light) : wood.base
  if (Math.abs(i - (door ? 34 : 5)) < 1 && y > 27 && y < 32) return '#5c4038'

  return i % 12 === 7 || y % 9 === 1 ? between(wood.light, wood.base) : i % 12 === 8 || y % 9 === 2 ? between(c.base, c.shade) : c.base
})

function tatami(pix: Pix, c: Tone) {
  const [hem, spot, dark] = [tone('#53604f'), '#a99a62', between(c.base, c.shade)]
  for (let y = 1; y < 63; y += 1) for (let x = 3; x < 119; x += 1) {
    const isSide = x < 33 || x > 88
    if ((isSide ? x : y) % 2) pix.set(x, y, isSide || x % 9 ? dark : c.base)
    if (isSide && y % 9 === 0) pix.set(x, y, between(dark, c.shade))
  }
  for (const x of [3, 29, 33, 85, 89, 115]) pix.rect(x, 1, 4, 62, hem.base)
  for (const x of [33, 89]) pix.rect(x - 1, 1, 1, 62, hem.shade)
  pix.rect(37, 30, 48, 4, hem.base).rect(37, 32, 48, 1, hem.shade).rect(37, 1, 48, 3, hem.base).rect(37, 60, 48, 3, hem.base)
  for (const x of [4, 30, 34, 86, 90, 116]) for (let y = 4; y < 62; y += 6) pix.rect(x, y, 2, 2, spot)
}

const scrollRope: Draw = (_pix, all) => all.line(25, 5, 16, 11, '#6f5a4a').line(25, 5, 34, 11, '#6f5a4a').rect(24, 4, 3, 2, GOLD.shade)
const scroll: Draw = pix => {
  const c = tone('#6a7f86', 0.8)
  pix.rect(14, 11, 23, 38, c.base).rect(14, 11, 1, 38, c.light).rect(35, 11, 2, 38, c.shade)
  for (const [x, y] of [[17, 14], [23, 14], [29, 14], [20, 45], [26, 45], [32, 45], [33, 14], [16, 45]] as const) pix.set(x, y, GOLD.light).set(x + 1, y + 1, GOLD.light)
  pix.rect(16, 17, 18, 26, GOLD.base).rect(17, 18, 16, 24, PAPER.base).rect(31, 18, 2, 24, PAPER.shade)
  for (const [y, h] of [[10, 3], [48, 4]] as const) pix.rect(11, y, 29, h, CEDAR.base).rect(11, y, 29, 1, CEDAR.light).rect(11, y, 2, h, '#3f2b2c').rect(38, y, 2, h, '#3f2b2c')
}
const fuji: Draw = (_pix, all) => {
  all.oval(28, 24, 3, 3, '#c5655a')
  for (let j = 0; j < 11; j += 1) { const half = Math.round(1.6 + j * 0.72); for (let x = Math.max(17, 24 - half); x < Math.min(33, 24 + half); x += 1) all.set(x, 26 + j, j < 3 || (j === 3 && x % 3) || (j === 4 && x % 3 === 1) ? '#f7f3ea' : x > 24 + half * 0.3 ? '#66758a' : '#8496a6') }
  all.rect(17, 37, 16, 1, '#a9b3b0').rect(19, 39, 9, 1, '#b8bdb5').rect(18, 20, 1, 5, '#4a4350').rect(18, 28, 2, 2, '#c5655a')
}
const fan: Draw = pix => {
  const [red, rib] = [tone('#b5584f'), tone('#c9a06a')]
  for (let y = 14; y < 50; y += 1) for (let x = 274; x < 315; x += 1) {
    const [dx, dy] = [x + 0.5 - 294, 45 - y - 0.5], r = Math.hypot(dx, dy), a = Math.atan2(dy, dx) / Math.PI
    if (r > 25 || a < 0.21 || a > 0.79 || dy < 0) continue
    const fold = Math.floor((a - 0.21) * 24), isLit = fold % 2 === 0
    if (r < 11) { if (r < 4 || fold % 2) pix.set(x, y, isLit ? rib.light : rib.shade); continue }
    const isMoon = Math.hypot(dx - 5, dy - 18) < 4.4
    pix.set(x, y, r > 23.6 ? GOLD.light : r < 12.4 ? GOLD.base : isMoon ? (isLit ? '#f7ead0' : '#e6d3b0') : isLit ? red.light : red.base)
  }
  pix.rect(293, 42, 3, 3, GOLD.light).rect(294, 45, 1, 3, RED.shade).rect(293, 47, 3, 4, RED.base).rect(293, 47, 1, 4, RED.light)
}

const frameBack: Draw = pix => {
  pix.rect(6, 17, 80, 4, CEDAR.light).rect(6, 17, 80, 1, CEDAR.glint).rect(6, 20, 80, 1, CEDAR.shade).rect(7, 21, 78, 20, CEDAR.deep)
  for (let x = 7; x < 85; x += 7) pix.rect(x, 21, 3, 20, CEDAR.base).rect(x, 21, 1, 20, CEDAR.light)
}
const INDIGO = tone('#55648f')
const cushion = (x: number, y: number, w: number, h: number): Draw => pix => slab(pix, x, y, w, h, INDIGO, 2)
const stitches = (x: number, y: number, w: number, h: number): Draw => (_pix, all) => {
  for (let j = y + 4, n = 0; j < y + h - 3; j += 4, n += 1) for (let i = x + 4 + (n % 2) * 3; i < x + w - 5; i += 6) all.rect(i, j, 3, 1, INDIGO.glint).rect(i + 1, j - 1, 1, 3, INDIGO.glint)
}
const frameFront: Draw = pix => {
  for (const x of [7, 78]) pix.rect(x, 48, 7, 9, CEDAR.shade).rect(x, 48, 2, 9, CEDAR.base)
  pix.rect(4, 44, 84, 6, CEDAR.base).rect(4, 44, 84, 1, CEDAR.glint).rect(4, 49, 84, 1, CEDAR.deep).rect(20, 46, 22, 1, CEDAR.shade).rect(52, 47, 18, 1, CEDAR.shade)
}
const futon = (x: number): Draw => pix => slab(pix, x, 35, 39, 10, INDIGO, 2).rect(x + 2, 35, 35, 1, INDIGO.glint).rect(x + 2, 36, 35, 2, INDIGO.light)
const roundPad: Draw = pix => ball(pix, 19, 32, 8, 7, tone('#b5655a'))

const plinth: Draw = pix => {
  const c = CEDAR
  for (const [x, s] of [[8, -1], [29, 1]] as const) pix.rect(x, 41, 3, 17, c.base).rect(x, 41, 1, 17, c.light).rect(x + s, 57, 3, 3, c.shade)
  pix.rect(11, 41, 18, 4, c.shade).rect(12, 45, 3, 1, c.shade).rect(25, 45, 3, 1, c.shade).rect(10, 53, 20, 2, c.base).rect(10, 53, 20, 1, c.light)
  slab(pix, 5, 38, 30, 4, c, 0).rect(5, 38, 30, 1, c.glint)
}
const dishPot: Draw = pix => {
  const c = tone('#5f7f98')
  for (let j = 0; j < 8; j += 1) { const half = j < 2 ? 12 : Math.round(11 - (j - 2) * 0.6); pix.rect(20 - half, 29 + j, half * 2, 1, j === 0 ? c.glint : c.base).rect(20 - half, 29 + j, 2, 1, c.light).rect(20 + half - 4, 29 + j, 4, 1, c.shade) }
  pix.rect(9, 31, 22, 1, c.deep).rect(12, 37, 3, 1, c.deep).rect(25, 37, 3, 1, c.deep).rect(11, 28, 18, 1, LEAF.shade).rect(13, 27, 6, 1, LEAF.base).rect(24, 27, 3, 1, LEAF.base)
}
const bentTrunk: Draw = pix => { for (const [a, b, x, y, w] of [[18, 28, 14, 22, 5], [14, 22, 21, 16, 4], [21, 16, 25, 9, 3], [15, 21, 7, 17, 2], [22, 15, 32, 19, 2]] as const) bar(pix, a, b, x, y, w, BARK) }
const cloudOf = (cx: number, cy: number, rx: number, ry: number): Draw => pix => {
  const c = tone('#55855c', 0.9)
  const puff = (x0: number, y0: number, wide: number, high: number) => pix.oval(x0, y0, wide, high, (_dx, _dy, x, y) => { const [at, n] = [(y + 0.5 - cy) / ry, speck(x, y >> 1, 11)]; return at > 0.6 ? c.deep : at < -0.3 && n > 0.35 ? c.glint : at > 0.2 ? (n > 0.8 ? c.base : c.shade) : n > 0.7 ? c.light : n < 0.12 ? c.shade : c.base })
  puff(cx - rx * 0.5, cy + ry * 0.2, rx * 0.55, ry * 0.8)
  puff(cx + rx * 0.5, cy + ry * 0.25, rx * 0.55, ry * 0.75)
  puff(cx - rx * 0.05, cy - ry * 0.05, rx * 0.6, ry * 0.98)
}

const tansu: Draw = pix => {
  const iron = '#4a3f4c'
  slab(pix, 2, 29, 30, 15, CEDAR, 0).rect(1, 27, 32, 3, CEDAR.light).rect(1, 27, 32, 1, CEDAR.glint).rect(1, 30, 32, 1, CEDAR.deep)
  pix.rect(4, 32, 26, 5, CEDAR.light).rect(5, 33, 25, 4, CEDAR.base).rect(4, 38, 12, 5, CEDAR.light).rect(5, 39, 11, 4, CEDAR.base).rect(18, 38, 12, 5, CEDAR.light).rect(19, 39, 11, 4, CEDAR.base)
  for (const [x, y] of [[14, 33], [8, 40], [22, 40]] as const) pix.rect(x, y, 5, 1, iron).rect(x, y + 1, 1, 1, iron).rect(x + 4, y + 1, 1, 1, iron).rect(x + 1, y + 2, 3, 1, GOLD.base)
  for (const x of [2, 29]) for (const y of [31, 41]) pix.rect(x, y, 3, 3, iron)
}
const FUR = tone('#f0e9db', 0.7)
const catBody: Draw = pix => {
  slab(pix, 5, 24, 24, 4, tone('#8a5f86'), 1)
  pix.box(2, 5, 6, 10, FUR.base, 1).rect(3, 14, 6, 4, FUR.base).rect(4, 17, 7, 4, FUR.base).rect(2, 7, 1, 7, FUR.glint).rect(4, 5, 1, 2, FUR.shade).rect(6, 5, 1, 2, FUR.shade).rect(3, 10, 4, 1, '#dd8f86')
  pix.box(7, 14, 19, 11, FUR.base, 2).rect(23, 16, 3, 8, FUR.shade).rect(5, 19, 2, 2, FUR.shade).rect(10, 23, 5, 2, FUR.light).rect(15, 23, 1, 2, FUR.shade)
}
const catHead: Draw = pix => {
  for (const x of [9, 22]) pix.rect(x, 3, 4, 5, FUR.base).set(x, 3, null).set(x + 3, 3, null).rect(x + 1, 5, 2, 2, '#dd8f86')
  pix.box(8, 6, 19, 11, FUR.base, 2).rect(10, 6, 15, 1, FUR.glint).rect(24, 8, 3, 7, FUR.shade).rect(20, 6, 5, 3, '#d59a5c').rect(13, 6, 3, 2, '#7a6470')
}
const catFace: Draw = (_pix, all) => {
  const dark = '#4a3440'
  all.rows(11, 10, ['.kk.....kk.', 'k..k...k..k'], { k: dark }).rect(16, 12, 2, 1, '#cf7f78').rows(14, 13, ['k.kk.k', '.k..k.'], { k: dark }).rect(10, 13, 2, 1, '#e9b3a4').rect(22, 13, 2, 1, '#e9b3a4')
}
const catCoin: Draw = (pix, all) => {
  all.rect(10, 17, 15, 2, RED.base).rect(10, 17, 5, 1, RED.light)
  pix.box(20, 18, 7, 9, '#e3bb62', 2).rect(21, 20, 1, 5, '#f8e2a2').rect(23, 20, 1, 5, '#a87a3c').oval(14, 19.5, 2.4, 2.4, '#efc75f').set(13, 18, '#fbe9ae').set(14, 20, GOLD.deep)
}

export const AFAR: readonly Kit[] = [
  { name: 'Vũ trụ', rug: mat('#5a6282', 0.6, pad), sofa: '#c08062',
    screen: cloth('#4c5674', 0.5, (x, y, c) => { const i = (x + 38) % 40; return i === 39 || y === 44 ? c.deep : i === 0 || y === 45 ? c.light : y > 45 ? (y > 48 && y < 52 && i > 16 && i < 22 ? (x % 80 < 40 ? '#e0b070' : '#7fb0b8') : c.shade) : (y === 12 || y === 40) && i % 6 === 4 ? c.glint : (y === 13 || y === 41) && i % 6 === 4 ? c.deep : c.base }),
    hang: hang(porthole, planet, strings, wing(278), wing(302), dish, probe, star(280, 38), star(305, 42)), corner: corner(gantry, fins, hull, launchPad), side: side(moon, roverBody, deck, eyes, tyres) },
  { name: 'Đại dương', rug: mat('#74a5a8', 0.7, whirl), sofa: '#c98f86', seat: { back: seat(shellBack, pearl), front: seat(shellFront, velvet) },
    screen: cloth('#3f7384', 0.5, waves),
    hang: hang(diver, glassEye, collar, tentacles, arms, bell), corner: corner(kelp(12, 2, 1, FIR), kelp(29, 5, 2.6, FIR), kelp(5, 14, 3, LEAF), kelp(34, 17, 0.4, LEAF), amphora, coral([[7, 58, 7, 40], [7, 50, 2, 43], [8, 47, 12, 41]], tone('#cf7a6c')), tube(27, 41, 5), tube(32, 45, 6), tube(24, 49, 6), seabed), side: side(chestLid, tentacle, hoard, chest, starfish) },
  { name: 'Cắm trại', rug: mat('#8fa56e', 0.6, picnic), sofa: '#a9784f', seat: { back: seat(logBack), front: seat(logFront, plaid) }, screen: dusk,
    hang: hang(trail, arrow(14, 1, PINE), arrow(29, -1, tone('#c08d62', 0.8)), signs, satchel, bedroll, pocket), corner: corner(firTree(27, 1, 44, 13, FIR), tent, pegged), side: side(stump, kettle, mug, steam) },
  { name: 'Nhà Nhật', rug: mat('#bcb98a', 0.6, tatami), sofa: '#55648f', seat: { back: seat(frameBack, cushion(10, 20, 35, 18), cushion(47, 20, 35, 18), stitches(10, 20, 35, 16), stitches(47, 20, 35, 16), roundPad), front: seat(frameFront, futon(7), futon(46)) }, screen: shoji,
    hang: hang(scrollRope, scroll, fuji, fan), corner: corner(plinth, bentTrunk, dishPot, cloudOf(32, 18, 7, 4), cloudOf(8, 15, 7.5, 4.5), cloudOf(24, 7, 10, 5.5)), leaves: { corner: ['#55855c', '#77a06c', '#3f6a50'] }, side: side(tansu, catBody, catHead, catFace, catCoin) },
]
