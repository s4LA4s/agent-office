// Decorations of playful places: a castle, sweets, a music studio and a street at night.
import { ball, bar, slab, tone } from '../hooks/people/brush'
import type { Pix, Tone } from '../hooks/people/brush'
import { speck } from '../hooks/people/kit'
import { GOLD, RED, STRAW, WALNUT, cloth, corner, hang, mat, ring, seat, side, weave } from './kitparts'
import type { Draw, Kit } from './kitparts'
import { METAL, WOOD, between } from './room'

const INK = '#2b2536'
const FLAME = { o: '#dd8344', y: '#f3b954', w: '#fdeeb4' }
const CREAM = tone('#eadfc8', 0.7)

// ---- castle

const STONE = tone('#918f97', 0.5)
const ROYAL = tone('#52648f', 0.9)
const CROWN = ['g...g...g', 'gg.ggg.gg', 'ggggggggg', 'gggrgbggg', '.sssssss.']
const LILY = ['...g...', '..ggg..', '..ggg..', 'gg.g.gg', 'g.ggg.g', '.sssss.', '...g...', '..ggg..']

const blocks = (x: number, y: number) => {
  const row = Math.floor((y - 8) / 12), at = x + (row % 2) * 10, [i, j, n] = [at % 20, (y - 8) % 12, speck(Math.floor(at / 20), row, 5)]
  if (j === 11 || i === 19) return between(STONE.shade, STONE.deep)

  return j === 0 || i === 0 ? (n > 0.7 ? STONE.glint : STONE.light) : j === 10 || i === 18 ? between(STONE.base, STONE.shade) : n > 0.7 ? between(STONE.base, STONE.light) : n < 0.25 ? between(STONE.base, STONE.shade) : STONE.base
}

function royal(pix: Pix, c: Tone) {
  ring(pix, 2, GOLD.base, 2)
  ring(pix, 9, GOLD.shade)
  for (let x = 13; x < 112; x += 8) for (const y of [6, 57]) pix.rows(x - 2, y - 1, ['..g..', '.gGg.', '..g..'], { g: GOLD.base, G: GOLD.glint })
  for (let y = 16; y < 52; y += 8) for (const x of [9, 112]) pix.rows(x - 1, y - 2, ['.g.', 'gGg', 'gGg', '.g.'], { g: GOLD.base, G: GOLD.glint })
  weave(pix, c)
  for (const x of [22, 99]) {
    for (let j = 0; j < 20; j += 1) { const half = j < 10 ? 7 : Math.round(7 * Math.sqrt(1 - ((j - 9) / 11) ** 2)); pix.rect(x - half, 24 + j, half * 2 + 1, 1, GOLD.base).rect(x - half + 1, 24 + j, half * 2 - 1, 1, j === 0 ? GOLD.base : ROYAL.base) }
    pix.rows(x - 4, 16, CROWN, { g: GOLD.light, r: RED.light, b: '#8fb3bd', s: GOLD.shade }).rows(x - 3, 27, LILY, { g: GOLD.light, s: GOLD.base })
  }
}

const sword = (from: number, to: number): Draw => pix => {
  const way = Math.sign(to - from)
  bar(pix, from, 10, to - way * 8, 43, 3, METAL)
  bar(pix, to - way * 8, 43, to - way * 4, 48, 2, WALNUT)
  bar(pix, to - way * 12, 45, to - way * 3, 39, 2, GOLD)
  pix.rect(to - way * 3 - 1, 48, 3, 3, GOLD.base).set(to - way * 3 - 1, 48, GOLD.glint)
}
const shield: Draw = pix => {
  const [red, pale] = [tone('#a14a4a'), tone('#e2d5b8', 0.7)]
  for (let j = 0; j < 25; j += 1) {
    const half = j < 11 ? 9 : Math.round(9 * Math.sqrt(1 - ((j - 10) / 15) ** 2))
    for (let i = -half; i <= half; i += 1) {
      const c = i < 0 === j < 12 ? red : pale
      pix.set(27 + i, 15 + j, j < 2 || Math.abs(i) > half - 2 || j > 22 ? (i + j < 6 ? GOLD.light : GOLD.shade) : i > 4 ? c.shade : c.base)
    }
  }
  pix.rect(27, 17, 1, 21, GOLD.base).rect(20, 26, 15, 1, GOLD.base).rows(21, 19, ['..g..', '.ggg.', 'gg.gg', '.sss.', '..g..'], { g: GOLD.light, s: GOLD.base }).rows(29, 19, ['.r.r.', 'rrrrr', '.rrr.', '..r..'], { r: red.base }).rows(21, 29, ['.r.r.', 'rrrrr', '.rrr.', '..r..'], { r: red.base }).rows(29, 28, ['.gg.', 'gggg', '.ss.'], { g: GOLD.light, s: GOLD.base })
}
const torch: Draw = (pix, all) => {
  all.rect(279, 40, 11, 2, INK).rect(279, 36, 2, 10, INK).rect(280, 40, 9, 1, METAL.shade)
  for (let j = 0; j < 21; j += 1) { const half = 3 - Math.floor(j / 9); pix.rect(284 - half, 32 + j, half * 2, 1, WALNUT.base).rect(284 - half, 32 + j, 1, 1, WALNUT.light).rect(284 + half - 1, 32 + j, 1, 1, WALNUT.shade) }
  pix.rect(279, 28, 10, 4, METAL.shade).rect(279, 28, 10, 1, METAL.light).rect(279, 28, 2, 4, METAL.base).rect(280, 32, 8, 1, METAL.deep)
}
const fire = (x: number, y: number): Draw => pix => pix.rows(x, y, ['.....o....', '....oo....', '....ooo...', '.o.oooo.o.', '.oooyoo.oo', '.ooyyooooo', 'oooyyyoyoo', 'ooyyyyyyoo', 'ooyywwyyoo', 'ooyywwwyoo', '.oyywwwyo.', '.ooyywyyo.', '..ooyyoo..'], FLAME)
const banner: Draw = pix => {
  for (let i = 0; i < 18; i += 1) {
    const low = 47 - Math.round(Math.abs(i - 8.5) < 9 ? 6 - Math.abs(i - 8.5) * 0.7 : 0) + 4, fold = i % 6
    pix.rect(296 + i, 11, 1, low - 11, i > 14 ? ROYAL.shade : fold === 0 && i > 0 ? between(ROYAL.base, ROYAL.shade) : i < 2 ? ROYAL.light : ROYAL.base).rect(296 + i, low - 2, 1, 2, GOLD.base)
  }
  pix.rect(298, 12, 1, 33, GOLD.shade).rect(311, 12, 1, 33, GOLD.shade).rows(300, 16, CROWN, { g: GOLD.light, r: RED.light, b: '#e2d5b8', s: GOLD.shade }).rows(301, 25, LILY, { g: GOLD.light, s: GOLD.base })
  pix.rect(294, 9, 22, 2, GOLD.base).rect(294, 9, 22, 1, GOLD.glint)
}

const plinth: Draw = pix => slab(pix, 3, 54, 28, 7, WALNUT, 0).rect(3, 54, 28, 1, WALNUT.glint)
const legs: Draw = pix => {
  for (const x of [9, 19]) {
    pix.rect(x, 38, 6, 14, METAL.base).rect(x, 38, 2, 14, METAL.light).rect(x + 4, 38, 2, 14, METAL.shade).rect(x, 45, 6, 1, METAL.deep)
    ball(pix, x + 3, 42, 3.6, 3, METAL).box(x - 1, 50, 8, 4, METAL.base, 1).rect(x, 50, 5, 1, METAL.light).rect(x - 1, 53, 8, 1, METAL.shade)
  }
}
const skirt: Draw = pix => { for (let j = 0; j < 8; j += 1) { const half = 7 + Math.round(j * 0.35); pix.rect(17 - half, 32 + j, half * 2, 1, j % 3 === 2 ? METAL.shade : METAL.base).rect(17 - half, 32 + j, 3, 1, METAL.light).rect(17 + half - 3, 32 + j, 3, 1, j % 3 === 2 ? METAL.deep : METAL.shade) } }
const chest: Draw = pix => {
  for (let j = 0; j < 16; j += 1) {
    const half = Math.round(9 - Math.max(0, j - 6) * 0.3)
    pix.rect(17 - half, 17 + j, half * 2, 1, METAL.base).rect(17 - half, 17 + j, 3, 1, METAL.light).rect(17 + half - 4, 17 + j, 4, 1, METAL.shade)
  }
  pix.rect(12, 19, 3, 8, METAL.glint).rect(17, 18, 1, 13, METAL.shade).rect(16, 18, 1, 13, METAL.light).rect(10, 31, 14, 2, GOLD.base).rect(10, 31, 14, 1, GOLD.light).rect(15, 30, 4, 4, GOLD.light).rect(16, 31, 2, 2, RED.base)
}
const arms: Draw = pix => {
  bar(pix, 6, 22, 5, 34, 5, METAL)
  pix.rect(3, 28, 5, 1, METAL.deep).box(2, 33, 7, 6, METAL.base, 1).rect(3, 33, 3, 2, METAL.light).rect(3, 36, 5, 1, METAL.shade)
  bar(pix, 27, 22, 29, 29, 5, METAL)
}
const shoulders: Draw = pix => { for (const x of [7, 27]) ball(pix, x, 20, 5.4, 4.6, METAL, { steps: 4 }).rect(x - 4, 23, 8, 1, METAL.shade) }
const helm: Draw = pix => {
  pix.rect(12, 14, 10, 4, METAL.shade)
  ball(pix, 17, 11, 7, 7, METAL, { steps: 4 })
  pix.rect(10, 10, 14, 5, METAL.base).rect(10, 10, 2, 5, METAL.light).rect(21, 10, 3, 5, METAL.shade).rect(11, 11, 12, 2, INK).rect(16, 9, 2, 8, METAL.light).rect(17, 9, 1, 8, METAL.shade)
  for (const x of [13, 15, 19, 21]) pix.set(x, 15, INK)
}
const plume: Draw = pix => {
  const c = tone('#b4504c')
  ball(pix, 4.5, 14, 2.4, 3.4, c); ball(pix, 7, 9, 4, 4.4, c); ball(pix, 12, 5, 5, 3.8, c); ball(pix, 17, 4, 3.4, 2.8, c)
}
const halberd: Draw = pix => {
  bar(pix, 33, 9, 33, 59, 2, WALNUT)
  pix.rows(27, 1, ['.....l......', '.....l......', '....lb......', '....lbs.....', '....lbs.....', '....lbs..l..', '.....b..lls.', 'l....b.lbbs.', 'ls..lblbbbbs', 'lbbsbbbbbbbs', 'lbs..blbbbbs', 'l....b.lbbs.', '.....b..lbs.', '.........s..'], { l: METAL.glint, b: METAL.base, s: METAL.shade })
  pix.rect(31, 15, 3, 2, GOLD.base)
}
const fist: Draw = pix => pix.box(29, 28, 7, 6, METAL.base, 1).rect(30, 28, 4, 1, METAL.light).rect(30, 30, 5, 1, METAL.shade).rect(30, 32, 5, 1, METAL.shade)

const roundCloth: Draw = pix => {
  const c = tone('#75608c', 0.9)
  for (let j = 0; j < 18; j += 1) for (let x = 2; x < 32; x += 1) {
    const wave = Math.sin(x * 0.95), low = 15 + Math.round(wave)
    if (Math.abs(x - 16.5) < 13 + j * 0.13 && j <= low) pix.set(x, 26 + j, j >= low - 1 ? (x % 2 ? GOLD.base : GOLD.light) : wave < -0.5 ? c.shade : x < 7 ? c.light : x > 26 ? c.shade : c.base)
  }
  pix.oval(17, 26.5, 14, 4.4, (dx, dy) => (Math.hypot(dx, dy) > 0.86 ? c.glint : c.light))
}
const crystal: Draw = pix => {
  const c = tone('#8fb0c4', 0.9)
  pix.box(8, 23, 12, 4, GOLD.base, 1).rect(9, 23, 10, 1, GOLD.glint).rect(9, 26, 10, 1, GOLD.shade)
  ball(pix, 14, 13.5, 10, 10, c)
  pix.over(4, 3, 20, 21, (now, x, y) => { const d = Math.hypot(x - 14, y - 15), turn = Math.atan2(y - 15, x - 14) + d * 0.7; return now === GOLD.glint || now === GOLD.base || d > 7 ? now : Math.sin(turn * 2) > 0.35 ? '#d9b7cf' : Math.sin(turn * 2) > -0.1 ? '#b7a5cb' : now })
  pix.rect(9, 7, 3, 2, '#ffffff').rect(8, 9, 2, 3, '#f1f8f8').set(20, 18, c.glint).set(19, 19, c.glint)
}
const candle: Draw = pix => {
  pix.box(24, 25, 9, 3, GOLD.base, 1).rect(25, 25, 7, 1, GOLD.glint)
  pix.rect(26, 15, 5, 11, CREAM.base).rect(26, 15, 1, 11, CREAM.glint).rect(29, 15, 2, 11, CREAM.shade).rect(27, 18, 1, 4, CREAM.glint).rows(26, 7, ['..o..', '..oo.', '.oyo.', '.oyyo', '.oywo', '.oywo', '..yo.', '..k..'], { ...FLAME, k: INK })
}

// ---- sweets

const [PINK, MINT, BUTTER, LILAC] = [tone('#e2a0aa', 0.8), tone('#a5cdb9', 0.8), tone('#ecca86', 0.8), tone('#b8a3cb', 0.8)]
const SWEETS = [PINK, MINT, BUTTER, LILAC]
const WAFER = tone('#d9a868', 0.8)
const CHERRY = tone('#c0504f')

const icing = (pix: Pix, x: number, y: number, n: number, colors = ['#f7edd9', MINT.base, BUTTER.base, CHERRY.base, LILAC.base]) => {
  const [dx, dy] = [[1, 0], [0, 1], [1, 1], [1, -1]][n % 4]!
  for (let i = 0; i < 3; i += 1) pix.set(x + i * dx!, y + i * dy!, colors[n % colors.length]!)
}

// Stripes under the hem of an awning.
const shop = (x: number, y: number, c: Tone) => {
  const [n, i] = [Math.floor((x % 80) / 10), x % 10], isPlain = n % 2 === 1, hem = i < 1 || i > 8 ? 13 : i < 2 || i > 6 ? 15 : 16
  if (y < hem) return isPlain ? '#f9f1e4' : '#dd9ea8'

  return isPlain ? (i === 0 ? c.light : c.base) : n % 4 ? '#cfe0d3' : '#ecc9c9'
}

function biscuit(pix: Pix, c: Tone) {
  for (let x = 3; x < 119; x += 1) for (const s of [0, 1]) if ((x + 1) % 8 > 5) pix.rect(x, s ? 61 : 1, 1, 2, null)
  for (let y = 1; y < 63; y += 1) if ((y + 6) % 8 > 5) pix.rect(3, y, 2, 1, null).rect(117, y, 2, 1, null)
  for (let y = 3; y < 61; y += 1) for (let x = 5; x < 117; x += 1) if (speck(x >> 1, y >> 1, 12) > 0.9) pix.set(x, y, between(c.base, c.shade))
  const wave = (n: number) => 1.6 * Math.sin(n / 3.1) + Math.sin(n / 7)
  for (let y = 6; y < 58; y += 1) for (let x = 8; x < 114; x += 1) {
    const deep = Math.min(x - 11 - wave(y), 110 - x + wave(y + 9), y - 8 - wave(x), 55 - y + wave(x + 5))
    if (deep > 0) pix.set(x, y, deep < 1.2 ? (x + y < 60 || y < 14 ? PINK.glint : PINK.shade) : deep < 3 && y < 20 ? PINK.light : PINK.base)
  }
  for (let j = 0, n = 0; j < 5; j += 1) for (let i = 0; i < 11; i += 1, n += 1) icing(pix, 14 + i * 9 + (j % 2) * 3 + Math.floor(speck(n, 2) * 3), 13 + j * 9 + Math.floor(speck(n, 4) * 3), Math.floor(speck(n, 6) * 20))
}

const sweets: Draw = (pix, all) => {
  const yOf = (x: number) => 1 + 3 * (1 - (((x - 6) % 28) / 14 - 1) ** 2)
  for (let x = 6; x <= 314; x += 1) all.set(x, yOf(x), '#9a6a72')
  for (let x = 20, n = 0; x < 314; x += 28, n += 1) { const c = SWEETS[n % 4]!; pix.rows(x - 7, 4, ['l..........s..', 'bb..llbbb.bs..', 'lbblgwwbbsbbb.', 'bbbblwwbbsbss.', 'bs..bbwws.bb..', 's..........s..'], { l: c.glint, g: '#fffaf0', b: c.base, w: '#f7edd9', s: c.shade }) }
}
const ginger: Draw = pix => {
  const c = tone('#b67c4c')
  ball(pix, 27, 22, 8.5, 7.5, c)
  bar(pix, 15, 32, 39, 32, 6, c); bar(pix, 21, 38, 19, 51, 7, c); bar(pix, 33, 38, 35, 51, 7, c)
  pix.box(20, 28, 14, 17, c.base, 2).rect(20, 30, 2, 12, c.light).rect(31, 30, 3, 13, c.shade).set(27, 45, c.shade)
  const ice = '#f9efdc'
  pix.rows(15, 29, ['.i', 'i.', '.i', 'i.', '.i', 'i.'], { i: ice }).rows(38, 29, ['i.', '.i', 'i.', '.i', 'i.', '.i'], { i: ice }).rows(16, 47, ['.i.i.i.', 'i.i.i..'], { i: ice }).rows(32, 47, ['.i.i.i.', 'i.i.i..'], { i: ice })
  pix.rect(23, 20, 2, 3, INK).rect(29, 20, 2, 3, INK).set(23, 20, ice).set(29, 20, ice).rows(23, 24, ['i.....i', '.iiiii.'], { i: ice }).rect(21, 23, 2, 1, PINK.base).rect(32, 23, 2, 1, PINK.base)
  pix.rows(23, 28, ['rr...rr', 'rrrRrrr', 'rr...rr'], { r: CHERRY.base, R: CHERRY.shade }).rect(26, 33, 2, 2, MINT.light).rect(26, 37, 2, 2, BUTTER.light).rect(26, 41, 2, 2, PINK.light)
}
const doughnut: Draw = pix => {
  const [dough, ice] = [tone('#cf9b5e'), tone('#dc95a4', 0.9)]
  pix.oval(296, 33, 18, 17.5, (dx, dy) => {
    const [d, a] = [Math.hypot(dx, dy), Math.atan2(dy, dx)], rim = 0.87 + 0.05 * Math.sin(a * 7)
    if (d < 0.27) return null

    return d < 0.36 ? (dy < 0 ? ice.deep : ice.light) : d > rim ? (dx + dy > 0.5 ? dough.shade : dx + dy < -0.6 ? dough.light : dough.base) : d > rim - 0.09 && dx + dy > 0.2 ? ice.shade : d > 0.62 && d < 0.72 && dx + dy < -0.7 ? '#f8dfe2' : dx + dy < -0.25 ? ice.light : ice.base
  })
  ;[[285, 27], [291, 21], [298, 19], [305, 25], [308, 32], [306, 39], [299, 44], [291, 43], [284, 37], [289, 32], [302, 30]].forEach(([x, y], n) => icing(pix, x!, y!, n * 3 + 1, ['#f9efdc', '#7fb39f', '#efc56f', '#b04a52', '#8c76a8']))
}

const swirl = (cx: number, cy: number, r: number, colors: readonly Tone[], turns: number): Draw => pix =>
  pix.oval(cx, cy, r, r, (dx, dy) => {
    const d = Math.hypot(dx, dy), at = Math.atan2(dy, dx) / (Math.PI * 2) + 1 + d * turns, c = colors[Math.floor(at * colors.length) % colors.length]!, n = Math.hypot(dx + 0.36, dy + 0.46)

    return n > 1.12 ? c.shade : n < 0.34 ? c.glint : n < 0.5 ? c.light : c.base
  })
const stick: Draw = pix => pix.rect(13, 26, 4, 34, CREAM.base).rect(13, 26, 1, 34, CREAM.glint).rect(15, 26, 2, 34, CREAM.shade)
const bow: Draw = pix => pix.rows(6, 28, ['.bb.......bb..', 'bllb.....lbbb.', 'bbblbgggbbbbs.', 'bbbbbgggbbbss.', 'bbs.sbbbs.bbs.', '.s..bb.bb..s..', '....bs..bs....', '...bb...bb....'], { l: MINT.glint, g: MINT.light, b: MINT.base, s: MINT.shade })
const cane: Draw = pix => {
  const [red, white] = [CHERRY, CREAM]
  const at = (x: number, y: number, along: number, over: number) => { const c = (((along + over * 0.9) % 9) + 9) % 9 < 4 ? red : white; pix.set(x, y, over < 1.2 ? c.light : over > 3.6 ? c.shade : c.base) }
  for (let y = 28; y < 60; y += 1) for (let i = 0; i < 5; i += 1) at(33 + i, y, y - 28 + 13, i)
  for (let y = 19; y < 28; y += 1) for (let x = 22; x < 39; x += 1) { const [dx, dy] = [x + 0.5 - 30.5, y - 27.5], d = Math.hypot(dx, dy); if (d < 7.8 && d > 2.8) at(x, y, 13 - Math.atan2(-dy, dx) * 5, dx > 0 ? d - 2.8 : 7.8 - d) }
  for (let y = 28; y < 32; y += 1) for (let i = 0; i < 5; i += 1) at(23 + i, y, -3 - (y - 28), i)
}
const gumdrop = (cx: number, top: number, w: number, c: Tone): Draw => pix => {
  const tall = 61 - top
  for (let j = 0; j < tall; j += 1) for (let x = Math.ceil(cx - w), half = w * (1 - (1 - (j + 0.8) / tall) ** 2.6) ** 0.5; x < cx + w; x += 1) {
    const i = x + 0.5 - cx
    if (Math.abs(i) < half) pix.set(x, top + j, speck(x, top + j, 3) > 0.86 ? c.glint : i < -half * 0.35 ? c.light : i > half * 0.45 ? c.shade : c.base)
  }
}

const cafe: Draw = pix => {
  const c = tone('#d9b6b0', 0.8)
  pix.rect(15, 32, 4, 10, c.base).rect(15, 32, 1, 10, c.glint).rect(18, 32, 1, 10, c.shade).box(9, 41, 16, 3, c.base, 1).rect(10, 41, 14, 1, c.glint)
  pix.box(2, 29, 30, 4, c.base, 1).rect(3, 29, 28, 1, c.glint).rect(3, 32, 28, 1, c.shade)
  for (let x = 6; x < 28; x += 1) pix.rect(x, 30, 1, x % 4 === 1 || x % 4 === 2 ? 5 : 3, '#f9efdc')
  for (let x = 7; x < 28; x += 4) pix.set(x, 32, PINK.base)
}
const stand: Draw = pix => {
  pix.rect(15, 23, 4, 5, MINT.base).rect(15, 23, 1, 5, MINT.glint).rect(18, 23, 1, 5, MINT.shade).box(11, 27, 12, 3, MINT.base, 1).rect(12, 27, 10, 1, MINT.glint)
  pix.box(2, 20, 30, 3, MINT.light, 1).rect(3, 20, 28, 1, MINT.glint).rect(4, 22, 26, 1, MINT.shade)
}
const cake: Draw = pix => {
  const sponge = tone('#d9a45f')
  pix.rect(6, 9, 22, 11, sponge.base).rect(6, 9, 2, 11, sponge.light).rect(24, 9, 4, 11, sponge.shade).rect(6, 15, 22, 2, '#f9efdc').rect(24, 15, 4, 2, '#dfcdb6')
  pix.box(5, 7, 24, 4, PINK.base, 1).rect(6, 7, 22, 1, PINK.glint)
  for (const [x, h] of [[5, 4], [9, 2], [12, 5], [16, 3], [20, 5], [25, 3]] as const) pix.box(x, 9, 3, h, x > 22 ? PINK.shade : PINK.base, 1).rect(x + 1, 9, 1, h, PINK.light)
  pix.rect(27, 8, 2, 4, PINK.shade)
  for (const x of [7, 23]) pix.box(x, 4, 5, 4, '#f9efdc', 1).rect(x + 3, 5, 2, 3, '#e2cfc0')
}
const cherry: Draw = (pix, all) => { ball(pix, 17.5, 5.5, 3.6, 3.4, CHERRY, { steps: 4 }); all.line(18, 2, 21, 0, '#5f7d4c') }

const macaron = (x: number, y: number, w: number, h: number, c: Tone): Draw => pix => {
  const half = Math.floor((h - 2) / 2)
  pix.box(x, y, w, half + 1, c.base, 2).rect(x + 2, y, w - 5, 1, c.glint).rect(x + 1, y + 1, 2, half - 1, c.light).rect(x + w - 3, y + 1, 3, half - 1, c.shade)
  pix.rect(x + 1, y + half, w - 2, 2, '#f9efdc').rect(x + w - 4, y + half, 3, 2, '#dfcdb6')
  pix.rect(x, y + half + 2, w, h - half - 3, c.base).rect(x, y + half + 2, 2, h - half - 3, c.light).rect(x + w - 3, y + half + 2, 3, h - half - 3, c.shade).rect(x + 1, y + h - 1, w - 2, 1, c.shade)
  for (let i = x + 1; i < x + w - 1; i += 2) pix.set(i, y + half, c.shade)
}
const waferBack: Draw = pix => {
  pix.box(9, 15, 74, 26, WAFER.base, 2)
  for (let x = 9; x < 83; x += 1) for (let y = 15; y < 41; y += 1) { const [i, j] = [(x - 11) % 9, (y - 17) % 8]; if (pix.get(x, y) && x > 10 && x < 81 && y > 16) pix.set(x, y, i === 0 || j === 0 ? WAFER.glint : i === 1 || j === 1 ? WAFER.deep : i === 8 || j === 7 ? WAFER.light : WAFER.shade) }
  pix.rect(11, 15, 70, 1, WAFER.glint).rect(81, 17, 2, 23, WAFER.shade)
}
const creamSeat: Draw = pix => {
  pix.rect(11, 43, 70, 12, WAFER.base).rect(11, 46, 70, 2, '#f9efdc').rect(11, 48, 70, 1, WAFER.deep).rect(11, 51, 70, 2, '#e6d3bd').rect(11, 53, 70, 2, WAFER.shade)
  pix.rect(11, 36, 70, 8, PINK.light).rect(11, 36, 70, 1, PINK.glint).rect(11, 41, 70, 3, PINK.base)
  for (let x = 13, n = 0; x < 78; x += 7, n += 1) { const h = 2 + Math.floor(speck(n, 9) * 5); pix.box(x, 43, 5, h, PINK.base, h > 2 ? 1 : 0).rect(x + 1, 42, 1, h, PINK.light) }
  for (let x = 17, n = 0; x < 74; x += 8, n += 1) icing(pix, x, 38 + (n % 2), n * 2 + 1, ['#f9efdc', '#7fb39f', '#efc56f', '#b04a52', '#8c76a8'])
}
const feet: Draw = pix => { for (const x of [4, 83]) pix.rect(x, 54, 5, 3, WALNUT.shade).rect(x, 54, 2, 3, WALNUT.base) }

// ---- music studio

const foam = (x: number, y: number, c: Tone) => {
  const [i, j] = [(x % 80) % 16, (y - 8) % 16], n = (Math.floor((x % 80) / 16) + Math.floor((y - 8) / 16)) % 2 ? i : j
  if (i === 15 || j === 15) return between(c.shade, c.deep)

  return [between(c.base, c.light), c.base, between(c.base, c.shade), c.shade, c.shade][n % 5]!
}

const NOTE = ['....aaaaa', '....aaaaa', '....a...a', '....a...a', '....a...a', '....a...a', '.aaaa.aaa', 'aaaaaaaaa', 'aaaaaaaaa', '.aaa..aa.']
function piano(pix: Pix, c: Tone) {
  const [white, black] = [tone('#e6ddc8', 0.7), tone('#352f3d')]
  for (const [y, isUp] of [[1, true], [49, false]] as const) {
    pix.rect(3, y, 116, 14, white.base)
    for (let x = 3, n = 0; x < 119; x += 6, n += 1) {
      pix.rect(x + 5, y, 1, 14, '#aaa098')
      if (x < 113 && n % 7 !== 2 && n % 7 !== 6) pix.rect(x + 4, isUp ? y + 6 : y, 3, 8, black.base).rect(x + 4, isUp ? y + 6 : y, 1, 8, black.light)
    }
    pix.rect(3, isUp ? 15 : 47, 116, 2, RED.base)
  }
  weave(pix, c)
  for (const x of [15, 97]) pix.rows(x, 27, NOTE, { a: GOLD.light })
}

const disc = (cx: number, cy: number, r: number, c: Tone, label: Tone): Draw => pix =>
  pix.oval(cx, cy, r, r, (dx, dy, x, y) => {
    const d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), isLit = Math.abs(Math.sin(a - 0.75)) < 0.3 && d > 0.45
    if (d < 0.09) return INK

    return d < 0.38 ? (dx + dy < -0.12 ? label.light : dx + dy > 0.22 ? label.shade : label.base) : d > 0.93 ? c.shade : isLit ? (Math.round(d * r) % 3 === 0 ? c.light : c.glint) : Math.round(d * r) % 3 === 0 ? c.shade : c.base
  })
const waveSign: Draw = (pix, all) => {
  all.rect(284, 4, 1, 6, INK).rect(308, 4, 1, 6, INK)
  pix.box(279, 9, 35, 15, '#6d3a44', 2).box(281, 11, 31, 11, '#e08873', 1).rect(282, 11, 29, 1, '#f7bfa4')
  ;[2, 4, 7, 3, 5, 9, 5, 7, 3, 5, 2].forEach((h, i) => pix.rect(284 + i * 2 + 1, 17 - Math.ceil(h / 2), 1, h, '#fff0cf'))
  pix.box(307, 14, 4, 4, '#fff0cf', 1)
}
const phones: Draw = (pix, all) => {
  const [band, cup] = [tone('#e0d3ba', 0.8), tone('#c9744f')]
  all.rect(295, 24, 3, 4, METAL.shade).rect(295, 24, 1, 4, METAL.light)
  pix.oval(296.5, 41, 14, 13.5, (dx, dy) => (dy > 0.12 || Math.hypot(dx, dy) < 0.76 ? null : dx < -0.1 && dy < -0.2 ? band.light : dx > 0.6 ? band.shade : band.base))
  for (const [x, inner] of [[281, 289], [306, 302]] as const) {
    pix.box(inner, 40, 3, 13, '#4a4352', 1)
    slab(pix, x, 39, 8, 15, cup, 2).rect(x + 2, 43, 3, 6, cup.light)
  }
}

const amp: Draw = pix => {
  const c = tone('#4b4554', 0.9)
  slab(pix, 8, 22, 31, 38, c, 1).rect(11, 25, 25, 32, '#8d7a63').rect(11, 25, 25, 1, GOLD.light).rect(11, 56, 25, 1, GOLD.shade).rect(11, 25, 1, 32, GOLD.light).rect(35, 25, 1, 32, GOLD.shade)
  for (const cy of [33, 49]) pix.oval(26, cy, 7.5, 7.5, (dx, dy) => (Math.hypot(dx, dy) < 0.35 ? '#6d5b4e' : dx + dy < 0 ? '#75644f' : '#7f6c57'))
  pix.over(12, 26, 23, 30, (now, x, y) => ((x + y) % 3 === 0 ? between(now, c.base) : now))
  slab(pix, 7, 9, 33, 13, c, 1).rect(10, 12, 26, 7, GOLD.light).rect(10, 18, 26, 1, GOLD.shade)
  for (let x = 20; x < 33; x += 4) pix.rect(x, 14, 2, 3, INK).set(x, 14, CREAM.base)
  pix.rect(34, 14, 1, 3, '#d8604a').rect(18, 7, 11, 2, c.light).rect(18, 7, 11, 1, c.glint)
}
const guitarNeck: Draw = pix => {
  const maple = tone('#d8b27c', 0.9)
  pix.rect(11, 11, 4, 27, '#6d4838').rect(11, 11, 1, 27, '#8d6248')
  for (let y = 14; y < 36; y += 4) pix.rect(11, y, 4, 1, METAL.light)
  pix.rows(9, 1, ['..lbb...', '.lbbbb..', '.lbbbbb.', '.lbbbbs.', '..bbbbs.', '..lbbbb.', '..lbbbs.', '..lbbs..', '..lbbs..', '..bbbs..'], { l: maple.glint, b: maple.base, s: maple.shade })
  for (const y of [3, 6, 9]) pix.rect(8, y, 2, 1, METAL.light)
}
const guitarBody: Draw = pix => {
  const c = tone('#c4583f')
  pix.rows(2, 32, ['...bb................', '..bbbb........bb.....', '..bbbbb......bbbb....', '..bbbbbb....bbbbb....', '..bbbbbbbbbbbbbbb....', '..bbbbbbbbbbbbbb.....', '...bbbbbbbbbbbbb.....', '...bbbbbbbbbbbb......', '...bbbbbbbbbbbbb.....', '..bbbbbbbbbbbbbbb....', '.bbbbbbbbbbbbbbbbb...', '.bbbbbbbbbbbbbbbbbb..', 'bbbbbbbbbbbbbbbbbbb..', 'bbbbbbbbbbbbbbbbbbb..', 'bbbbbbbbbbbbbbbbbbb..', 'bbbbbbbbbbbbbbbbbbb..', 'bbbbbbbbbbbbbbbbbb...', '.bbbbbbbbbbbbbbbbb...', '..bbbbbbbbbbbbbbb....', '....bbbbbbbbbbb......'], { b: c.base })
  pix.over(2, 32, 21, 20, (now, x, y) => { const n = Math.hypot((x - 8) / 11, (y - 41) / 11); return pix.get(x - 1, y) === null || pix.get(x, y - 1) === null ? c.glint : n > 1.02 ? c.shade : n < 0.5 ? c.light : now })
  pix.rows(8, 35, ['...ww....', '..wwwwww.', '.wwwwwww.', '.wwwwwwww', '..wwwwwww', '..wwwwwww', '.wwwwwwww', '.wwwwwwww', '..wwwwwww', '....wwww.'], { w: CREAM.light })
  pix.rect(11, 32, 4, 6, '#6d4838').rect(11, 32, 1, 6, '#8d6248').rect(10, 39, 6, 2, INK).rect(10, 43, 6, 2, INK).rect(10, 47, 6, 2, METAL.light).rect(10, 48, 6, 1, METAL.shade).rect(17, 46, 2, 2, CREAM.glint)
  for (const x of [11, 14]) pix.rect(x, 34, 1, 13, CREAM.shade)
}
const guitarStand: Draw = pix => {
  bar(pix, 12, 48, 5, 59, 2, METAL); bar(pix, 14, 48, 20, 59, 2, METAL)
  pix.rect(5, 51, 16, 2, METAL.base).rect(5, 51, 16, 1, METAL.light)
}

const cymbalStand: Draw = pix => {
  bar(pix, 23, 7, 27, 34, 2, METAL)
  bar(pix, 27, 34, 22, 43, 2, METAL); bar(pix, 27, 34, 31, 43, 2, METAL); bar(pix, 27, 34, 27, 43, 2, METAL)
}
const cymbal: Draw = pix => {
  const c = tone('#d3a653')
  for (let x = 11; x < 32; x += 1) { const [d, y] = [(x + 0.5 - 21.5) / 10.5, 9 - (x - 21.5) * 0.24], half = 2.6 * Math.sqrt(1 - d * d); for (let j = Math.round(y - half); j <= Math.round(y + half); j += 1) pix.set(x, j, j <= y - half + 1 ? c.glint : j > y + half - 1.4 ? c.shade : d < -0.2 ? c.light : (x + j) % 5 === 0 ? c.light : c.base) }
  pix.box(20, 5, 5, 3, c.light, 1).rect(21, 3, 2, 3, METAL.base)
}
const drum: Draw = pix => {
  const c = tone('#4f8a86')
  for (const x of [3, 21]) pix.rect(x, 34, 2, 10, METAL.base).rect(x, 34, 1, 10, METAL.light)
  pix.rect(12, 38, 2, 6, METAL.shade).rect(2, 22, 23, 17, c.base).rect(2, 22, 4, 17, c.light).rect(19, 22, 6, 17, c.shade).oval(13.5, 38, 11.5, 3.4, METAL.base)
  for (let x = 2; x < 25; x += 1) { const y = Math.round(3.2 * Math.sqrt(Math.max(0, 1 - ((x + 0.5 - 13.5) / 11.5) ** 2))); pix.rect(x, 23, 1, 13 + y, x < 6 ? c.light : x > 18 ? c.shade : c.base).rect(x, 35 + y, 1, 3, x < 8 ? METAL.glint : x > 18 ? METAL.shade : METAL.base).rect(x, 21 + y, 1, 3, x < 8 ? METAL.glint : x > 18 ? METAL.shade : METAL.light) }
  pix.oval(13.5, 21.5, 11.5, 4.2, (dx, dy) => (Math.hypot(dx, dy) > 0.85 ? METAL.glint : dy > 0.2 && dx > 0 ? CREAM.base : CREAM.light))
  for (const [x, y] of [[5, 27], [13, 29], [21, 27]] as const) pix.rect(x, y, 2, 6, METAL.light).rect(x + 1, y, 1, 6, METAL.shade)
}
const sticks: Draw = pix => { bar(pix, 5, 17, 19, 23, 2, STRAW); bar(pix, 20, 17, 7, 23, 2, STRAW) }

// ---- a street at night

const NIGHT = ['#2f3454', '#343a5c', '#3b3f63', '#454468'] as const
const [FAR, NEAR, LIT] = ['#2b2f4b', '#232640', '#d6a860']
const roofs = (x: number, y: number) => {
  const tower = (wide: number, seed: number, low: number, more: number) => { const n = Math.floor(x / wide); return { n, i: x % wide, top: 56 - low - Math.floor(speck(n, seed) * more) } }
  const [a, b] = [tower(16, 21, 14, 18), tower(20, 33, 6, 14)]
  const isWindow = (i: number, j: number, n: number, seed: number, most: number) => i % 5 > 2 && j % 6 > 3 && speck(n * 31 + Math.floor(i / 5), Math.floor(j / 6), seed) > most
  if (y >= b.top && b.i > 0) return y === b.top ? FAR : b.i > 2 && b.i < 18 && isWindow(b.i, y - b.top, b.n, 7, 0.8) ? LIT : NEAR
  if (y >= a.top) return y === a.top ? NIGHT[1] : a.i > 1 && a.i < 14 && isWindow(a.i, y - a.top, a.n, 3, 0.86) ? '#a5865f' : FAR

  return speck(x, y, 17) > 0.996 ? '#8d93b5' : NIGHT[Math.min(3, Math.floor((y - 8) / 9))]!
}

const REFLECTION = ['..aaaaa..', '.aabbbaa.', '.abbbbba.', '.aabbbaa.', '..aaaaa..', '.........', '.aabbbaa.', '...aaaa..', '.........', '.aabbaa..', '.........', '..aabbaa.', '...aaa...', '.........', '.aaaaa...', '.........', '...aaaa..', '.........', '.........', '..aaa....']
function asphalt(pix: Pix, c: Tone) {
  const [dark, water] = [between(c.base, c.shade), tone('#363d5c', 0.6)]
  for (let y = 4; y < 60; y += 1) for (let x = 3; x < 119; x += 1) if (speck(x, y, 6) > 0.95) pix.set(x, y, dark)
  for (const [cx, cy, rx, ry] of [[19, 30, 14, 20], [30, 44, 16, 9], [62, 56.5, 27, 4], [66, 8.5, 26, 4]] as const) pix.oval(cx, cy, rx, ry, water.base)
  pix.over(4, 4, 114, 56, (now, x, y) => (now === water.base && ![c.base, dark].every(one => pix.get(x, y + 1) !== one && pix.get(x + 1, y) !== one) ? water.light : now))
  // What the lamps draw on the wet road.
  for (const [x, y, color] of [[7, 15, '#d9a860'], [20, 26, '#bf7b92']] as const) pix.rows(x, y, REFLECTION, { a: color, b: tone(color).light })
  for (const [x, y, color] of [[46, 54, '#dcab62'], [62, 54, '#c27f95'], [77, 54, '#69a6a6'], [54, 6, '#69a6a6'], [78, 6, '#dcab62']] as const) pix.rect(x - 2, y, 6, 1, color).rect(x - 5, y + 2, 10, 1, color).rect(x - 2, y + 4, 7, 1, color)
  for (let y = 7; y < 56; y += 9) for (let j = 0; j < 5; j += 1) for (let x = 93; x < 115; x += 1) if (speck(x, y + j, 8) > 0.025) pix.set(x, y + j, j === 0 ? '#ddd8d3' : j === 4 ? '#aaa8b5' : '#cac6c7')
  for (const y of [1, 60]) for (let x = 3; x < 119; x += 1) pix.rect(x, y, 1, 3, x % 12 === 2 ? c.deep : '#8b8a98')
}

const cables: Draw = (_pix, all) => {
  for (const [sag, y, color] of [[5, 2, '#17162a'], [8, 1, '#17162a'], [3, 5, '#5a5470']] as const) for (let x = 2; x <= 318; x += 1) all.set(x, y + sag * (1 - (((x - 2) % 79) / 39.5 - 1) ** 2), color)
}
const bird = (x: number, y: number, way: 1 | -1): Draw => pix => { const c = tone('#a88f7d'); const rows = ['..bbb....', '.bkbbb...', 'obbbbbb..', '..wwbbbb.', '..wwwbsss', '...ww....']; pix.rows(x, y, way > 0 ? rows : rows.map(row => [...row].reverse().join('')), { b: c.base, k: INK, o: '#dba357', w: '#e6d9c6', s: c.shade }) }
const bowlSign: Draw = (pix, all) => {
  all.box(5, 17, 46, 39, '#443f5e', 4).box(7, 19, 42, 36, '#5c4c60', 4).rect(8, 17, 40, 2, INK).rect(8, 17, 40, 1, METAL.shade).rect(16, 18, 1, 4, INK).rect(39, 18, 1, 4, INK)
  pix.box(9, 21, 38, 32, '#7a3f4a', 3).box(11, 23, 34, 28, '#f0b567', 2).box(13, 25, 30, 24, '#f9d592', 2)
  pix.rows(17, 27, ['.....s....s....s......', '....s....s....s.......', '....s....s....s.......', '.....s....s....s......', '......s....s....s.....', '.....s....s....s......', '..................kk..', '................kk....', '..nnnnnnnnnnnnkknnn...', '.nynynnyngnnyknynnyn..', 'rrrrrrrrrrrrrrrrrrrrrr', 'RrrrrrrrrrrrrrrrrrrrdR', '.rrwwrrwwrrwwrrwwrrdd.', '.rrrwwrrwwrrwwrrwwrdd.', '..rrrrrrrrrrrrrrrrdd..', '...rrrrrrrrrrrrrrdd...', '.....rrrrrrrrrrdd.....', '......dddddddddd......'], { s: '#d98f55', n: '#fdf3d6', y: '#e2a24d', g: '#7d9a6c', k: '#7a4a3a', r: '#c0564c', R: '#c0564c', d: '#98404a', w: '#f9e3bd' })
}
const moonSign: Draw = (pix, all) => {
  all.box(282, 15, 32, 41, '#363f62', 4).box(284, 17, 28, 38, '#40546f', 4).rect(284, 16, 28, 2, INK).rect(284, 16, 28, 1, METAL.shade)
  pix.box(286, 19, 24, 35, '#33596a', 3).box(288, 21, 20, 31, '#6fb0ad', 2).box(290, 23, 16, 27, '#a5d9cb', 2)
  pix.oval(297.5, 30, 6, 6, '#fbf0c6').oval(300, 28.5, 5, 5, '#a5d9cb').rows(291, 38, ['.wwwwwwww...', '.wccccccwww.', '.wccccccw.w.', '.wccccccw.w.', '.wccccccwww.', '..wwwwww....', '............', 'wwwwwwwwwww.'], { w: '#2f5c69', c: '#8a5a48' })
  pix.set(293, 25, '#fbf0c6').set(303, 33, '#fbf0c6')
}

const cartWheel: Draw = pix => {
  pix.oval(29, 51.5, 8.5, 8.5, (dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.76 ? (dx + dy < 0 ? WOOD.light : WOOD.base) : d < 0.26 ? METAL.light : Math.abs(dx) < 0.1 || Math.abs(dy) < 0.1 || Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.12 ? WOOD.shade : INK })
}
const cartBody: Draw = pix => {
  const c = tone('#4f8086')
  pix.rect(5, 46, 4, 14, WALNUT.base).rect(5, 46, 1, 14, WALNUT.light)
  slab(pix, 3, 31, 34, 17, c, 0).rect(6, 34, 28, 11, c.shade).rect(6, 34, 28, 1, c.deep).rect(6, 34, 1, 11, c.deep).rect(7, 44, 27, 1, c.light)
  pix.rect(1, 28, 38, 4, WOOD.base).rect(1, 28, 38, 1, WOOD.glint).rect(1, 31, 38, 1, WOOD.shade)
  pix.oval(13, 39.5, 5.5, 5, '#f0d596').rows(9, 37, ['rrrrrrrr', '.rrrrrr.', '..rrrr..'], { r: RED.base }).rect(10, 36, 6, 1, '#fdf3d6').rect(23, 36, 8, 1, c.light).rect(23, 39, 6, 1, c.light)
}
const showcase: Draw = pix => {
  pix.rect(4, 13, 18, 15, WALNUT.base).rect(5, 14, 16, 13, '#f3d38c').rect(5, 14, 16, 3, '#fbe9b4')
  pix.rect(5, 20, 16, 1, WALNUT.light)
  for (const [x, w] of [[7, 3], [12, 3], [17, 3]] as const) pix.rect(x + 1, 14, 1, 1, METAL.shade).box(x, 15, w, 5, '#b56a45', 1).rect(x, 16, 1, 2, '#d99a63')
  for (const x of [6, 11, 16]) pix.rect(x, 24, 4, 3, '#eee3cf').rect(x, 23, 4, 1, x === 11 ? '#7d9a6c' : '#e2b04a').rect(x + 3, 24, 1, 3, '#c5b8a6')
}
const potOnCart: Draw = pix => slab(pix, 24, 20, 12, 8, METAL, 1).rect(23, 19, 14, 2, METAL.light).rect(23, 19, 14, 1, METAL.glint).rect(28, 17, 4, 2, METAL.shade)
const steam: Draw = (_pix, all) => { for (const [x, y, w] of [[27, 15, 2], [28, 14, 2], [27, 13, 2], [31, 15, 2], [32, 14, 2], [31, 13, 2]] as const) all.rect(x, y, w, 1, '#f4ecdf') }
const awning: Draw = pix => {
  pix.rect(3, 10, 2, 19, WALNUT.base).rect(36, 10, 2, 19, WALNUT.shade)
  const [red, pale] = [tone('#c0624f'), tone('#ecdfc4', 0.7)]
  for (let x = 1; x < 39; x += 1) {
    const n = Math.floor((x - 1) / 5.5), c = n % 2 ? pale : red, i = (x - 1) % 5.5, top = x < 3 || x > 36 ? 4 : 2
    pix.rect(x, top, 1, 8 - top, c.base).rect(x, top, 1, 1, c.glint).rect(x, 7, 1, 1, c.shade).rect(x, 8, 1, i < 1 || i > 4.4 ? 2 : 4, x > 33 ? c.shade : c.base)
  }
}

const scooterWheels: Draw = (_pix, all) => { for (const cx of [8, 26]) all.oval(cx, 37.5, 6.5, 6.5, (dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.62 ? (d > 0.72 && dx + dy < -0.9 ? '#5a5264' : '#352c3f') : d > 0.4 ? METAL.light : d > 0.22 ? METAL.shade : METAL.glint }) }
const scooter: Draw = pix => {
  const c = tone('#d39a4f')
  bar(pix, 22, 15, 26, 33, 3, c)
  pix.rect(13, 32, 13, 3, c.shade).rect(13, 32, 13, 1, c.light)
  pix.oval(9.5, 31, 8.5, 7, (dx, dy) => (dy > 0.55 ? null : dx + dy < -0.7 ? c.glint : dx < -0.1 && dy < 0.1 ? c.light : dx > 0.55 || dy > 0.35 ? c.shade : c.base))
  pix.oval(26, 35, 7, 5.5, (dx, dy) => (dy > -0.15 ? null : dx < -0.2 ? c.glint : dx > 0.5 ? c.shade : c.light))
  pix.rect(6, 28, 5, 1, c.shade).rect(6, 30, 5, 1, c.shade)
}
const scooterTop: Draw = pix => {
  pix.box(9, 21, 11, 4, '#6d4a48', 1).rect(10, 21, 9, 1, '#96685c')
  pix.rect(17, 14, 8, 2, METAL.shade).rect(16, 14, 3, 2, INK).box(22, 12, 6, 6, '#d39a4f', 1).rect(26, 13, 3, 4, '#fdf0bf').rect(19, 9, 1, 5, METAL.shade).box(17, 6, 5, 4, METAL.light, 1)
}
const box: Draw = pix => {
  const c = tone('#5f97a0')
  slab(pix, 1, 7, 14, 14, c, 1).rect(1, 10, 14, 1, c.shade).rect(2, 7, 12, 1, c.glint).rect(6, 9, 3, 3, METAL.light)
  pix.rows(4, 13, ['wwwwwww', '.wwwww.', '..www..'], { w: '#f9efdc' })
}

export const PLAY: readonly Kit[] = [
  { name: 'Lâu đài', rug: mat('#94434a', 0.7, royal, GOLD.light), sofa: '#5a6b94', screen: cloth('#918f97', 0.5, blocks), hang: hang(sword(9, 48), sword(45, 6), shield, torch, fire(279, 15), banner),
    corner: corner(plinth, legs, skirt, arms, chest, shoulders, helm, plume, halberd, fist), side: side(roundCloth, candle, crystal) },
  { name: 'Kẹo ngọt', rug: mat('#dcae70', 0.7, biscuit), sofa: '#d9909c', seat: { back: seat(waferBack, swirl(24, 29, 9.5, [CHERRY, CREAM, PINK, CREAM, CHERRY, CREAM, PINK, CREAM], 0.25), swirl(68, 29, 9.5, [MINT, CREAM, MINT, CREAM, MINT, CREAM, MINT, CREAM], 0.25)), front: seat(feet, creamSeat, ...[1, 80].flatMap(x => [macaron(x, 45, 12, 10, BUTTER), macaron(x, 35, 12, 10, MINT), macaron(x, 25, 12, 10, LILAC)])) },
    screen: cloth('#f3e6d8', 0.5, shop),
    hang: hang(sweets, ginger, doughnut), corner: corner(stick, swirl(15, 15, 14, [PINK, CREAM, BUTTER, CREAM], 1.1), bow, cane, gumdrop(8, 47, 7, MINT), gumdrop(30, 49, 7, LILAC), gumdrop(19, 52, 6, BUTTER)), side: side(cafe, stand, cake, cherry) },
  { name: 'Phòng thu', rug: mat('#4f4757', 0.6, piano), sofa: '#b06a4a', screen: cloth('#4d5a62', 0.5, foam), hang: hang(disc(20, 23, 13, tone('#3d3645', 0.8), tone('#c9744f')), disc(35, 41, 13, tone('#cda75a', 0.8), tone('#a8504a')), waveSign, phones),
    corner: corner(amp, guitarStand, guitarNeck, guitarBody), side: side(cymbalStand, drum, sticks, cymbal) },
  { name: 'Phố đêm', rug: mat('#4a5068', 0.6, asphalt), sofa: '#a5667a', screen: cloth('#2f3454', 0.6, roofs), hang: hang(cables, bowlSign, moonSign, bird(22, 4, 1), bird(268, 3, -1)),
    corner: corner(cartWheel, cartBody, showcase, potOnCart, awning, steam), side: side(scooterWheels, scooter, scooterTop, box) },
]
