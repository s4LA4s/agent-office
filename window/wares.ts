// What the shop sells for the fair.
import { Pix, ball, bar, hex, hsl, slab, tone } from '../hooks/people/brush'
import type { Tone } from '../hooks/people/brush'
import { speck } from '../hooks/people/kit'
import { GOLD, RED, STRAW, WALNUT, lay } from './kitparts'
import type { Draw } from './kitparts'
import { KOI_STEPS, SWAY, campfire, carouselPicture, dancePad, iceCart, koiPond, photoBooth, swing, telescope, trampoline, wheelPicture } from './parkwares'
import { BRASS, DARK, LEAF, METAL, PAPER, WOOD, between, leafAt } from './room'

export type WareId = 'lava' | 'cattree' | 'fish' | 'gumball' | 'bag' | 'jukebox' | 'claw' | 'popcorn' | 'piano' | 'pool' | 'pingpong' | 'ballpit' | 'statue'
  | 'icecream' | 'campfire' | 'telescope' | 'photobooth' | 'swing' | 'trampoline' | 'koi' | 'dancepad' | 'carousel' | 'wheel'
// 0 and 1 by turns.
type Beat = number
// order, seconds: which of its pictures follow each other and how long each is seen. Without an order it has two, by turns.
// deep: how far back nobody can walk; foot: half of its width at the ground, when that is not all of it, both in units as in fair.ts.
// behind: who is on it stands before its picture, so its place in the depth is that far behind its base.
export type Ware = { w: number; h: number; order?: readonly number[]; seconds?: number; deep?: number; foot?: number; behind?: number; picture(step: number): Pix; front?(step: number): Pix }

const NIGHT = '#2a2440'
const PLUM = tone('#544c69', 0.85)
const CREAM = tone('#efe4cd', 0.7)
const SAGE = tone('#93a98c', 0.8)
const TEAL = tone('#6f9a9c', 0.9)
const BLUE = tone('#6f93a8')
const ROSE = tone('#c08088', 0.9)
const CLOTH = tone('#5f977a', 0.7)
// Balls to chew and balls to jump into have the same colours.
const SWEETS = ['#c4695c', '#dcb35c', '#6f9db0', '#86a873', '#a981a3', '#e6d9bd'].map(color => tone(color, 0.8))

// A round thing, from the top down: half the width of each row.
const turned = (cx: number, y: number, halves: readonly number[], c: Tone, dark = 4): Draw => pix => {
  for (const [j, half] of halves.entries()) pix.rect(cx - half, y + j, half * 2, 1, c.base).rect(cx - half, y + j, Math.min(half, 3), 1, c.light).rect(cx + half - Math.min(half, dark), y + j, Math.min(half, dark), 1, c.shade)
}
const rowsOf = (n: number, half: (j: number) => number) => Array.from({ length: n }, (_, j) => Math.round(half(j)))
// Lays a picture only on what is drawn already.
const inlay = (pix: Pix, art: Pix) => pix.over(0, 0, pix.w, pix.h, (color, x, y) => art.get(x, y) ?? color)
const sweet = (pix: Pix, x: number, y: number, c: Tone) => pix.box(x, y, 5, 5, c.base, 1).rect(x + 1, y + 4, 3, 1, c.shade).rect(x + 4, y + 1, 1, 3, c.shade).rect(x + 1, y + 1, 2, 2, c.light).set(x + 1, y + 1, c.glint)
const twinkle = (all: Pix, x: number, y: number, r: number) => all.rect(x - r, y, 2 * r + 1, 1, '#ffe9a8').rect(x, y - r, 1, 2 * r + 1, '#ffe9a8').rect(x - 1, y - 1, 3, 3, '#fff6d6').set(x, y, '#ffffff')

// ---- lava lamp

const lowStool: Draw = pix => {
  bar(pix, 6, 42, 4, 51, 3, WOOD)
  bar(pix, 17, 42, 19, 51, 3, tone(WOOD.shade))
  pix.rect(6, 46, 12, 1, WOOD.base)
}
const stoolTop: Draw = pix => pix.box(1, 38, 22, 5, WOOD.light, 1).rect(2, 38, 20, 1, WOOD.glint).rect(1, 41, 22, 1, WOOD.shade).rect(2, 42, 20, 1, WOOD.deep)
const lavaGlass = (beat: Beat): Draw => pix => {
  const blob: Tone = { deep: '#cf7a72', shade: '#dc8a6c', base: '#eaa06e', light: '#f4bd86', glint: '#fbdcae' }
  for (const [j, w] of [4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 6, 6, 5].entries()) pix.rect(12 - w, 7 + j, w * 2, 1, j < 5 ? '#6a5890' : j < 11 ? '#7d639a' : j < 16 ? '#93709f' : '#ad7f9e')
  const art = new Pix(24, 52)
  art.oval(12, 28, 7, 3.5, blob.light)
  for (const [x, y, rx, ry] of beat ? ([[12.5, 9.5, 2, 2], [11, 16.5, 3.5, 4], [15.5, 22, 1.5, 1.5]] as const) : ([[11.5, 11.5, 2.5, 2.5], [13, 20, 4, 3.5], [8.5, 17, 1.5, 1.5]] as const)) ball(art, x, y, rx, ry, blob)
  inlay(pix, art).rect(8, 12, 1, 5, '#e4d3e6').rect(7, 17, 1, 5, '#e4d3e6').rect(16, 12, 1, 3, '#a98bb4')
}

// ---- cat tree

const PLUSH = tone('#a6b59a', 0.8)
const post = (x: number, y: number, h: number): Draw => pix => {
  pix.rect(x, y, 8, h, STRAW.base).rect(x, y, 2, h, STRAW.light).rect(x + 5, y, 3, h, STRAW.shade)
  for (let j = y + 2; j < y + h; j += 3) pix.rect(x, j, 8, 1, STRAW.shade).rect(x + 5, j, 3, 1, STRAW.deep)
}
const pad = (x: number, y: number, w: number): Draw => pix => pix.box(x, y, w, 8, PLUSH.light, 2).rect(x + 2, y, w - 4, 1, PLUSH.glint).rect(x, y + 5, w, 2, PLUSH.base).rect(x + 1, y + 7, w - 2, 1, PLUSH.shade).rect(x + w - 3, y + 3, 3, 4, PLUSH.shade)
const catHouse: Draw = pix => {
  slab(pix, 5, 48, 28, 25, PLUSH, 1)
  for (const [x, y] of [[8, 58], [7, 65], [29, 55], [29, 63], [18, 53]] as const) pix.rect(x, y, 2, 1, PLUSH.light)
  pix.rect(5, 49, 28, 2, PLUSH.deep).box(11, 56, 16, 17, NIGHT, 3).rect(11, 53, 4, 5, NIGHT).rect(23, 53, 4, 5, NIGHT).rect(11, 53, 1, 1, PLUSH.base).rect(14, 53, 1, 1, PLUSH.base).rect(23, 53, 1, 1, PLUSH.base).rect(26, 53, 1, 1, PLUSH.shade).rect(13, 69, 12, 4, '#4a3f5c')
}
const pompon = (x: number): Draw => (pix, all) => {
  all.line(20, 12, x, 23, WALNUT.deep)
  ball(pix, x + 0.5, 26, 3, 3, ROSE)
}

// ---- aquarium

const FISH = ['t..lll...', 'tt.bbbbb.', '.tbbwbbkb', '.tbbwbbbb', 'tt.sswss.', 't..ss....']
const swimmer = (pix: Pix, x: number, y: number, c: Tone, isLeft = false) => pix.rows(x, y, isLeft ? FISH.map(row => [...row].reverse().join('')) : FISH, { t: c.shade, l: c.light, b: c.base, s: c.shade, w: '#f4ead2', k: NIGHT })
const weed = (pix: Pix, x: number, top: number, c: Tone, turn: number) => { for (let y = top; y < 35; y += 1) { const at = x + Math.round(1.4 * Math.sin(y / 2.6 + turn)); pix.rect(at, y, 2, 1, c.base).set(at, y, c.light) } }
const cupboard: Draw = pix => {
  for (const x of [6, 60]) pix.rect(x, 60, 6, 4, DARK.deep)
  pix.rect(4, 44, 64, 17, WOOD.base).rect(4, 44, 2, 17, WOOD.light).rect(64, 44, 4, 17, WOOD.shade).rect(4, 60, 64, 1, WOOD.deep)
  for (const x of [8, 37]) pix.rect(x, 47, 26, 11, WOOD.shade).rect(x, 47, 26, 1, WOOD.deep).rect(x, 47, 1, 11, WOOD.deep).rect(x + 1, 57, 25, 1, WOOD.light).rect(x + 25, 48, 1, 10, WOOD.light).rect(x === 8 ? 30 : 39, 51, 2, 3, BRASS.light)
  pix.rect(2, 39, 68, 5, WOOD.light).rect(2, 39, 68, 1, WOOD.glint).rect(2, 43, 68, 1, WOOD.shade)
}
const tank = (beat: Beat): Draw => pix => {
  slab(pix, 5, 3, 62, 38, PLUM, 1).rect(8, 5, 20, 1, PLUM.glint)
  for (const [y, h, color] of [[9, 2, '#c5e0dd'], [11, 6, '#97c3cb'], [17, 8, '#83b2bf'], [25, 12, '#729fb0']] as const) pix.rect(7, y, 58, h, color)
  pix.oval(50, 34, 8, 9, (dx, dy, _x, y) => (y > 35 ? null : dx * dx + (dy - 0.1) ** 2 < 0.22 ? '#3d4a66' : dx + dy < -0.7 ? '#a79fb4' : dx > 0.4 ? '#766e8c' : '#8f86a0'))
  weed(pix, 11, 18, LEAF, beat); weed(pix, 15, 23, SAGE, beat + 1); weed(pix, 60, 20, LEAF, beat + 2); weed(pix, 38, 26, SAGE, beat)
  for (let x = 7; x < 65; x += 1) { const top = 33 + Math.round(Math.sin(x / 7)); pix.rect(x, top, 1, 37 - top, '#dcc79c').set(x, top, '#ecdcb6') }
  for (const [x, y, color] of [[22, 35, '#b98a78'], [31, 35, '#b7a57c'], [44, 35, '#f4ead2'], [58, 35, '#b98a78']] as const) pix.rect(x, y, 2, 1, color)
  swimmer(pix, 20 + beat, 13, tone('#dd8f52'))
  swimmer(pix, 44 - beat, 18, tone('#d9b75c'), true)
  swimmer(pix, 25 - beat, 24, ROSE, true)
  for (const [x, y] of beat ? ([[54, 11], [55, 16], [54, 21]] as const) : ([[55, 13], [54, 18], [55, 23]] as const)) pix.rect(x, y, 2, 2, '#e3f1f1')
  pix.rect(7, 9, 1, 27, '#d6eae9').line(9, 20, 17, 12, '#b5d6d9').line(10, 21, 17, 14, '#b5d6d9')
}

// ---- gumball machine

const globe: Draw = pix => {
  pix.oval(18, 19, 14, 14, '#dbe6e2')
  const art = new Pix(36, 64)
  for (let row = 0; row < 6; row += 1) for (let i = 0; i < 7; i += 1) sweet(art, 2 + i * 5 + (row % 2) * 2, 13 + row * 4, SWEETS[Math.floor(speck(i, row, 4) * 6)]!)
  inlay(pix, art).rect(8, 11, 2, 7, '#ffffff').rect(10, 9, 2, 2, '#ffffff').rect(27, 22, 1, 4, '#f4f8f4')
}
const gumBody: Draw = pix => {
  turned(18, 33, rowsOf(15, j => 9 + j * 0.2), RED)(pix, pix)
  pix.rect(9, 33, 18, 1, RED.glint).rect(6, 46, 24, 2, RED.deep).box(12, 36, 11, 9, METAL.light, 1).rect(13, 44, 9, 1, METAL.shade).rect(16, 37, 3, 5, METAL.deep).rect(14, 39, 7, 1, METAL.deep)
}

// ---- punching bag

const bagStand: Draw = pix => {
  bar(pix, 6, 3, 6, 84, 4, PLUM)
  pix.rect(4, 2, 24, 4, PLUM.base).rect(4, 2, 24, 1, PLUM.glint).rect(4, 5, 24, 1, PLUM.shade)
  bar(pix, 8, 17, 18, 6, 3, PLUM)
}
const bagFoot: Draw = pix => pix.box(2, 80, 36, 8, PLUM.light, 2).rect(4, 80, 32, 1, PLUM.glint).rect(2, 86, 36, 4, PLUM.base).rect(3, 90, 34, 2, PLUM.shade).oval(24, 83, 9, 2.5, PLUM.base)
const punchBag = (beat: Beat): Draw => (pix, all) => {
  const [side, tape] = [beat ? 1 : -1, tone('#e6d9bd', 0.8)]
  const shift = (y: number) => Math.round((side * (y - 6)) / 50)
  for (const x of [-7, 0, 6]) all.line(24, 9, 24 + x + shift(20), 20, METAL.shade)
  all.rect(22, 6, 4, 3, METAL.base).rect(22, 6, 4, 1, METAL.glint)
  for (let y = 20; y < 73; y += 1) {
    const half = 9 - (y === 20 || y === 72 ? 2 : y === 21 || y === 71 ? 1 : 0)
    const c = y < 25 ? PLUM : y > 39 && y < 47 ? tape : RED
    const x = 24 + shift(y)
    pix.rect(x - half, y, half * 2, 1, c.base).rect(x - half, y, 3, 1, c.light).rect(x + half - 5, y, 5, 1, c.shade)
    if (y === 25 || y === 39 || y === 47 || y === 67) pix.rect(x - half, y, half * 2, 1, c.deep)
    if (y > 27 && y < 38) pix.set(x - 5, y, RED.glint)
  }
}

// ---- jukebox

const LAMPS = [['#f0c06a', '#fbe3ae'], ['#d9806c', '#f3b6a4'], ['#7fb8b4', '#c3e2dc']] as const
const jukebox = (beat: Beat): Draw => pix => {
  for (let y = 1; y < 71; y += 1) for (let x = 3; x < 49; x += 1) {
    const [dx, dy] = [x + 0.5 - 26, Math.min(0, y + 0.5 - 24)]
    const far = Math.hypot(dx, dy), deep = 23 - far
    if (deep < 0) continue
    const lamp = LAMPS[(Math.floor(y < 24 ? (Math.atan2(-dy, Math.abs(dx)) / Math.PI) * 6 : (24 - y) / 9) + 30 + beat) % 3]!
    pix.set(x, y, deep < 3 ? (dx + dy < -12 ? WALNUT.light : dx > 12 ? WALNUT.shade : WALNUT.base) : deep < 4 || (deep >= 9 && deep < 10) ? WALNUT.deep : deep < 9 ? (deep > 5 && deep < 7 ? lamp[1] : lamp[0]) : NIGHT)
  }
}
const records: Draw = (_pix, all) => {
  all.oval(26, 23, 9, 9, (dx, dy) => { const d = Math.hypot(dx, dy); return d < 0.2 ? PAPER.base : d < 0.42 ? RED.base : Math.abs(dx - dy) < 0.24 ? '#6d6486' : '#453d5c' })
  all.line(36, 15, 33, 23, METAL.light).rect(35, 13, 3, 3, METAL.glint)
}
const tuneBoard: Draw = pix => {
  pix.rect(13, 34, 26, 5, CREAM.base).rect(13, 34, 26, 1, CREAM.glint).rect(13, 39, 26, 5, CREAM.shade)
  for (const [i, x] of [15, 21, 27, 33].entries()) pix.rect(x, 35, 4, 3, PAPER.glint).rect(x, 35, 4, 1, i % 2 ? BLUE.base : RED.base)
  for (let x = 15; x < 37; x += 3) pix.rect(x, 41, 2, 2, x % 2 ? RED.base : BRASS.base)
}
const grille: Draw = pix => {
  pix.rect(14, 46, 24, 20, RED.deep)
  for (let x = 15; x < 38; x += 4) pix.rect(x, 46, 2, 20, GOLD.base).rect(x, 46, 1, 20, GOLD.light)
  for (const y of [51, 60]) pix.rect(14, y, 24, 1, GOLD.shade)
}
const plinth = (x: number, y: number, w: number, h: number, c: Tone): Draw => pix => pix.rect(x, y, w, h, c.base).rect(x, y, w, 1, c.glint).rect(x, y, 2, h, c.light).rect(x + w - 4, y + 1, 4, h - 1, c.shade).rect(x, y + h - 1, w, 1, c.deep)

// ---- claw machine

const BEAR = ['.ll.....bs.', 'lbbllllbbbs', '.lbbbbbbbs.', 'lbbbbbbbbbs', 'lbkbbbbbkbs', 'lbbbwwwbbbs', 'lbbwwkwwbbs', '.bbbwwwbbs.', '..sssssss..']
const HARE = ['.lb...bb.', '.lp...ps.', '.lp...ps.', '.lb...bs.', '.llbbbbs.', 'lbbbbbbbs', 'lbkbbbkbs', 'lbbbkbbbs', '.bbbbbbs.', '..sssss..']
const FROG = ['.lll..bbb..', 'lwkb..wkbs.', 'lbbbbbbbbbs', 'lbbbbbbbbbs', 'lbkbbbbbkbs', '.bbkkkkkbs.', '..sssssss..']
const CHICK = ['...ll....', '.llbbbb..', 'lbbbbbbs.', 'lbkbbkbs.', 'lbboobbbs', 'bbbbbbbbs', '.bbbbbbs.', '..sssss..']
const plush = (x: number, y: number, rows: readonly string[], color: string): Draw => pix => {
  const c = tone(color, 0.8)
  pix.rows(x, y, rows, { l: c.light, b: c.base, s: c.shade, k: '#3a2a3f', w: '#f4ead2', p: ROSE.light, o: '#d98a4f' })
}
const clawBox: Draw = pix => {
  slab(pix, 4, 12, 48, 80, TEAL, 0).rect(4, 89, 48, 3, TEAL.deep)
  pix.rect(8, 16, 40, 42, NIGHT).rect(9, 17, 38, 41, '#a9bccb').rect(9, 17, 38, 8, '#bccbd5').rect(9, 45, 38, 13, '#8fa3b5').rect(9, 18, 38, 2, METAL.shade).rect(9, 18, 38, 1, METAL.glint)
}
const claw = (beat: Beat): Draw => (pix, all) => {
  const y = 28 + beat * 4
  all.rect(29, 21, 2, y - 21, METAL.deep)
  pix.rect(26, 18, 8, 4, PLUM.base).rect(26, 18, 8, 1, PLUM.glint)
  pix.rect(27, y - 2, 6, 3, METAL.base).rect(27, y - 2, 6, 1, METAL.glint)
  for (const s of [-1, 1]) all.line(29.5 + s * 2, y + 1, 29.5 + s * (beat ? 5 : 4), y + 4, METAL.deep).line(29.5 + s * (beat ? 5 : 4), y + 4, 29.5 + s * (beat ? 3 : 2), y + 7, METAL.deep)
  all.rect(29, y + 1, 2, 5, METAL.shade)
}
const clawSign = (beat: Beat): Draw => pix => {
  const c = tone('#e3c078', 0.8)
  pix.box(2, 1, 52, 13, c.base, 1).rect(3, 1, 50, 1, c.glint).rect(3, 12, 50, 2, c.shade)
  pix.rows(20, 5, ['kkk.k...kkk.k.k', 'k...k...k.k.k.k', 'k...k...kkk.kkk', 'k...k...k.k.kkk', 'kkk.kkk.k.k.k.k'], { k: '#7a4a4c' })
  for (const [i, x] of [6, 10, 14, 39, 43, 47].entries()) pix.rect(x, 6, 2, 3, (i + beat) % 2 ? '#fff3c8' : '#c98a6a')
}
const clawPanel: Draw = pix => {
  pix.rect(1, 58, 54, 5, TEAL.light).rect(1, 58, 54, 1, TEAL.glint).rect(1, 63, 54, 3, TEAL.shade)
  pix.rect(4, 61, 6, 1, TEAL.deep).rect(6, 57, 2, 5, METAL.light).box(4, 53, 6, 5, RED.base, 1).rect(5, 57, 4, 1, RED.shade).rect(5, 54, 2, 1, RED.glint)
  for (const [x, c] of [[30, BRASS], [38, ROSE]] as const) pix.rect(x, 60, 5, 2, c.base).rect(x, 60, 5, 1, c.glint)
}
const chute: Draw = (_pix, all) => {
  all.rect(9, 70, 19, 14, TEAL.deep).rect(10, 71, 17, 12, NIGHT).rect(10, 76, 17, 7, '#55708a').rect(10, 76, 17, 1, '#86a3b5').rect(28, 71, 1, 13, TEAL.light).rect(10, 84, 19, 1, TEAL.light)
  all.rect(35, 70, 11, 9, TEAL.deep).rect(36, 71, 9, 7, METAL.base).rect(36, 71, 9, 1, METAL.glint).rect(40, 73, 1, 4, NIGHT)
  all.rows(37, 81, ['.a.a.', 'aaaaa', 'aaaaa', '.aaa.', '..a..'], { a: ROSE.light })
}

// ---- popcorn cart

const awning: Draw = pix => {
  for (let y = 2; y < 18; y += 1) {
    const half = Math.min(26, 19 + (y - 2) * 0.7)
    for (let x = Math.ceil(28 - half); x < 28 + half; x += 1) {
      const at = Math.min(8.99, ((x + 0.5 - 28 + half) / (2 * half)) * 9)
      const [part, c] = [at - Math.floor(at), Math.floor(at) % 2 ? CREAM : RED]
      if (y > 15 && (part < 0.17 * (y - 15) || part > 1 - 0.17 * (y - 15))) continue
      pix.set(x, y, y === 2 ? c.glint : y === 12 ? c.deep : y > 12 ? (part > 0.7 ? c.deep : c.shade) : part < 0.25 ? c.light : part > 0.8 ? c.shade : c.base)
    }
  }
}
const popBox: Draw = pix => {
  pix.rect(8, 14, 40, 34, '#ecd9a8').rect(11, 14, 34, 10, '#f4e6bf').rect(11, 32, 34, 16, '#dcc288')
  for (const x of [7, 46]) pix.rect(x, 14, 3, 34, BRASS.base).rect(x, 14, 1, 34, BRASS.glint)
}
const KERNEL = ['.gg.', 'ggbb', 'gbbs', '.bs.']
const kernel = (pix: Pix, x: number, y: number) => pix.rows(x, y, KERNEL, { g: '#fdf5dc', b: '#f0dba6', s: '#cfa968' })
const heap: Draw = pix => {
  for (let x = 10; x < 46; x += 1) { const top = Math.round(38 - 5 * Math.sin(((x - 10) / 36) * Math.PI) + speck(x >> 1, 3)); pix.rect(x, top, 1, 48 - top, '#d6b26e') }
  const art = new Pix(56, 84)
  for (let i = 0; i < 90; i += 1) kernel(art, 8 + Math.floor(speck(i, 1) * 36), 32 + Math.floor((i / 90) * 14))
  inlay(pix, art)
}
const kettle = (beat: Beat): Draw => (pix, all) => {
  all.rect(27, 18, 2, 4, METAL.shade)
  pix.rect(20, 21, 16, 3, METAL.light).rect(20, 21, 16, 1, METAL.glint).box(21, 23, 14, 6, METAL.base, 1).rect(31, 23, 4, 5, METAL.shade)
  for (const [x, y] of beat ? ([[15, 24], [38, 28], [14, 31]] as const) : ([[16, 27], [38, 23], [40, 31]] as const)) kernel(all, x, y)
}
const cart: Draw = pix => {
  slab(pix, 6, 52, 44, 17, RED, 0).rect(8, 54, 40, 1, GOLD.base).rect(8, 66, 40, 1, GOLD.base).rect(8, 54, 1, 13, GOLD.base).rect(47, 54, 1, 13, GOLD.base)
  pix.rows(14, 56, ['ccc.ccc.ccc.ccc.ccc.ccc.c..c', 'c.c.c.c.c.c.c...c.c.c.c.cc.c', 'ccc.c.c.ccc.c...c.c.cc..c.cc', 'c...c.c.c...c...c.c.c.c.c..c', 'c...ccc.c...ccc.ccc.c.c.c..c'], { c: CREAM.light })
}
const counter: Draw = pix => pix.rect(4, 47, 48, 3, WOOD.light).rect(4, 47, 48, 1, WOOD.glint).rect(4, 50, 48, 2, WOOD.shade)
const cartWheel = (cx: number): Draw => pix => pix.oval(cx, 73, 11, 11, (dx, dy, x, y) => {
  const d = Math.hypot(dx, dy)

  return d > 0.8 ? (dx + dy < -0.3 ? WOOD.light : dx + dy > 0.5 ? WOOD.shade : WOOD.base) : d < 0.24 ? BRASS.base : x === cx - 1 || x === cx || y === 72 || y === 73 || Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.1 ? WOOD.base : null
})

// ---- piano

const pianoBody: Draw = pix => {
  pix.rect(5, 17, 94, 53, PLUM.base).rect(5, 17, 2, 53, PLUM.light).rect(94, 17, 5, 53, PLUM.shade)
  pix.rect(10, 20, 84, 14, PLUM.shade).rect(10, 20, 84, 1, PLUM.deep).rect(10, 20, 1, 14, PLUM.deep).rect(11, 33, 83, 1, PLUM.light).rect(93, 21, 1, 13, PLUM.light)
  pix.rect(10, 53, 84, 12, PLUM.shade).rect(10, 53, 84, 1, PLUM.deep).rect(10, 53, 1, 12, PLUM.deep).rect(11, 64, 83, 1, PLUM.light).rect(93, 54, 1, 11, PLUM.light).rect(5, 67, 94, 3, PLUM.deep)
  for (const [x, y] of [[14, 30], [18, 30], [76, 30], [80, 30]] as const) pix.line(x, y, x + 6, y - 6, PLUM.base)
}
const pianoLid: Draw = pix => pix.rect(2, 13, 100, 4, PLUM.light).rect(2, 13, 100, 1, PLUM.glint).rect(2, 17, 100, 2, PLUM.shade)
const score: Draw = pix => {
  pix.rect(38, 18, 14, 14, PAPER.base).rect(53, 18, 14, 14, PAPER.base).rect(52, 18, 1, 14, PAPER.deep).rect(50, 18, 2, 14, PAPER.shade).rect(38, 18, 29, 1, PAPER.glint)
  for (const x of [40, 55]) for (const y of [21, 26]) pix.rect(x, y, 9, 1, PAPER.deep).rect(x, y + 2, 9, 1, PAPER.deep)
  for (const [x, y] of [[41, 22], [45, 21], [42, 28], [46, 27], [56, 21], [60, 22], [57, 27], [61, 26]] as const) pix.rect(x, y, 2, 1, NIGHT).set(x + 1, y - 1, NIGHT)
}
const keys: Draw = pix => {
  pix.rect(3, 35, 98, 15, PLUM.base).rect(3, 35, 98, 1, PLUM.glint).rect(3, 36, 1, 13, PLUM.light).rect(97, 36, 4, 13, PLUM.shade).rect(10, 36, 84, 1, RED.base)
  for (let i = 0; i < 21; i += 1) {
    const x = 10 + i * 4
    pix.rect(x, 37, 3, 8, PAPER.base).rect(x + 3, 37, 1, 8, PAPER.deep).rect(x, 45, 4, 1, PAPER.shade)
  }
  for (let i = 0; i < 20; i += 1) if (![2, 6].includes(i % 7)) pix.rect(12 + i * 4, 37, 3, 5, NIGHT).rect(12 + i * 4, 37, 1, 4, PLUM.light)
  pix.rect(3, 46, 98, 1, PLUM.light).rect(3, 49, 98, 1, PLUM.shade)
}
const metronome: Draw = pix => {
  for (const [j, half] of [2, 2, 3, 3, 4, 4, 4, 5, 5, 6, 6].entries()) pix.rect(18 - half, 2 + j, half * 2, 1, WOOD.base).rect(18 - half, 2 + j, 1, 1, WOOD.glint).rect(17 + half, 2 + j, 1, 1, WOOD.shade)
  pix.rect(16, 5, 4, 2, DARK.deep).rect(15, 7, 6, 3, DARK.deep).rect(12, 11, 12, 2, WOOD.light).rect(12, 12, 12, 1, WOOD.shade)
}
const pendulum = (beat: Beat): Draw => (_pix, all) => all.line(beat ? 18 : 17, 9, beat ? 21 : 14, 1, PAPER.glint).rect(beat ? 19 : 15, 3, 2, 2, BRASS.light)
const posy: Draw = pix => {
  for (const [x, y, a] of [[82, 7, -2.2], [88, 7, -0.9], [85, 6, -1.57]] as const) leafAt(pix, x, y, 4, 2, a, LEAF)
  pix.rect(82, 8, 7, 6, CREAM.base).rect(82, 8, 7, 1, CREAM.glint).rect(82, 9, 2, 5, CREAM.light).rect(87, 9, 2, 5, CREAM.shade).rect(82, 11, 7, 1, BLUE.base)
}
const pianoStool: Draw = pix => {
  for (const x of [38, 62]) pix.rect(x, 63, 4, 13, WALNUT.base).rect(x, 63, 1, 13, WALNUT.light).rect(x + 3, 63, 1, 13, WALNUT.shade)
  pix.rect(36, 61, 32, 3, WALNUT.base).rect(36, 61, 32, 1, WALNUT.light).box(35, 53, 34, 8, ROSE.base, 2).rect(37, 53, 30, 1, ROSE.glint).rect(36, 54, 32, 3, ROSE.light).rect(36, 60, 32, 1, ROSE.shade).rect(65, 55, 3, 5, ROSE.shade)
  for (const x of [43, 52, 60]) pix.set(x, 56, ROSE.deep)
}

// ---- pool table

const poolLeg = (x: number): Draw => pix => {
  for (const [y, w, h] of [[60, 14, 4], [64, 10, 7], [71, 12, 5]] as const) pix.rect(x + (14 - w) / 2, y, w, h, DARK.base).rect(x + (14 - w) / 2, y, 2, h, DARK.light).rect(x + (14 - w) / 2 + w - 4, y, 4, h, DARK.shade).rect(x + (14 - w) / 2, y, w, 1, DARK.light)
}
const POCKETS = [[10, 9], [74, 7], [138, 9], [10, 42], [74, 44], [138, 42]] as const
const poolTop: Draw = pix => {
  pix.rect(4, 49, 140, 12, DARK.base).rect(4, 49, 2, 12, DARK.light).rect(138, 49, 6, 12, DARK.shade).rect(4, 49, 140, 1, DARK.deep).rect(4, 60, 140, 1, DARK.deep).rect(10, 52, 60, 6, DARK.shade).rect(78, 52, 60, 6, DARK.shade).rect(10, 57, 60, 1, DARK.light).rect(78, 57, 60, 1, DARK.light)
  pix.box(2, 2, 144, 47, WOOD.base, 3).rect(5, 2, 138, 1, WOOD.glint).rect(2, 5, 1, 40, WOOD.light).rect(4, 47, 140, 1, WOOD.light).rect(4, 48, 140, 1, WOOD.shade)
  pix.rect(8, 7, 132, 37, CLOTH.deep).rect(10, 9, 128, 33, CLOTH.base).rect(10, 9, 128, 3, CLOTH.shade).rect(10, 41, 128, 1, CLOTH.light).rect(10, 9, 2, 33, CLOTH.shade)
  for (let y = 13; y < 41; y += 2) for (let x = 13 + (y % 4); x < 138; x += 4) if (speck(x, y, 2) > 0.5) pix.set(x, y, between(CLOTH.base, CLOTH.light))
  for (const [x, y] of POCKETS) pix.oval(x, y + 0.5, 5, 4.5, DARK.deep).oval(x, y + 1, 4, 3.5, NIGHT)
  for (const x of [26, 42, 58, 90, 106, 122]) pix.rect(x - 1, 4, 2, 1, CREAM.light).rect(x - 1, 45, 2, 1, CREAM.light)
}
const poolBalls: Draw = (_pix, all) => {
  for (const [i, [x, y]] of ([[92, 16], [101, 22], [96, 28], [108, 15], [113, 27], [84, 23], [120, 21], [103, 33], [56, 15]] as const).entries()) sweet(all.rect(x + 1, y + 5, 5, 1, CLOTH.deep).rect(x + 5, y + 2, 1, 3, CLOTH.deep), x, y, i === 7 ? tone('#3d3a50') : SWEETS[i % 5]!)
  sweet(all.rect(51, 32, 5, 1, CLOTH.deep), 50, 27, tone('#f4ead2', 0.7))
  for (let i = 0; i < 34; i += 1) { const [x, y, c] = [15 + i, 37 - Math.floor(i / 4), i < 12 ? WALNUT : STRAW]; all.rect(x, y, 1, 1, c.light).rect(x, y + 1, 1, 1, c.shade).rect(x, y + 2, 1, 1, CLOTH.deep) }
}

// ---- ping-pong table

const pingLeg = (x: number): Draw => pix => pix.rect(x, 49, 4, 20, METAL.base).rect(x, 49, 1, 20, METAL.light).rect(x + 3, 49, 1, 20, METAL.shade).rect(x, 68, 4, 4, PLUM.shade).rect(x, 68, 2, 2, PLUM.light)
const pingFrame: Draw = pix => pix.rect(20, 54, 108, 2, METAL.shade).rect(20, 54, 108, 1, METAL.base)
const pingTop: Draw = pix => {
  const [c, chalk] = [tone('#64859f', 0.8), tone('#e4eaec', 0.6)]
  pix.rect(2, 9, 144, 37, c.base).rect(2, 46, 144, 4, c.shade).rect(2, 49, 144, 1, c.deep)
  pix.rect(2, 9, 144, 1, chalk.base).rect(2, 9, 1, 37, chalk.base).rect(145, 9, 1, 37, chalk.shade).rect(2, 44, 144, 2, chalk.base).rect(3, 26, 142, 1, c.glint)
  pix.rect(3, 10, 142, 1, c.light).rect(77, 10, 4, 34, c.shade)
}
// The net is seen a little from its left side: its foot is on the middle of the table and its tape is up and to the right.
const net: Draw = pix => {
  for (let i = 0; i < 9; i += 1) for (let y = 10 - i; y < 46 - i; y += 1) pix.set(70 + i, y, i > 6 ? (i === 7 ? PAPER.shade : PAPER.glint) : i % 2 && (y + i) % 2 ? '#8b9dac' : '#c3ced3')
  for (const y of [10, 46]) for (let i = 0; i < 9; i += 1) pix.rect(70 + i, y - i - 1, 1, 2, METAL.shade)
  pix.rect(69, 45, 4, 6, METAL.shade).rect(69, 45, 1, 6, METAL.light)
}
const BAT = ['..aaaaa......', '.aabbbbb.....', 'aabbbbbbs....', 'abbbbbbbswwww', 'abbbbbbbsvvvv', '.bbbbbbs.....', '..sssss......']
const bat = (x: number, y: number, c: Tone, isLeft: boolean): Draw => pix => pix.rows(x, y, isLeft ? BAT.map(row => [...row].reverse().join('')) : BAT, { a: c.light, b: c.base, s: c.shade, w: WOOD.light, v: WOOD.shade })

// ---- ball pit

const [PIT, FOAM] = [tone('#8fb0b3', 0.8), tone('#e6d9bd', 0.8)]
// How far a dot is from the middle of the pit: 1 is the edge of a soft square.
const away = (x: number, y: number, rx: number, ry: number) => (Math.abs((x + 0.5 - 68) / rx) ** 3 + Math.abs((y + 0.5 - 27) / ry) ** 3) ** (1 / 3)
const isInside = (x: number, y: number) => away(x, y, 57, 17) <= 1
const pitRim: Draw = pix => {
  for (let y = 0; y < 64; y += 1) for (let x = 0; x < 136; x += 1) {
    const c = Math.floor((x + 0.5 - 68) / 17 + 40.5) % 2 ? FOAM : PIT
    const [outer, inner, isNear] = [away(x, y, 66, 25), away(x, y, 57, 17), y > 26]
    if (inner <= 1) pix.set(x, y, '#5a5570')
    else if (outer <= 1) pix.set(x, y, inner < 1.1 ? (isNear ? c.glint : c.base) : outer > 0.96 && !isNear ? c.glint : c.light)
    else if (isNear && away(x, y - 11, 66, 25) <= 1) pix.set(x, y, away(x, y - 7, 66, 25) <= 1 ? c.base : c.shade)
  }
}
const FLOATS = SWEETS.map(({ base }) => { const [h, s, l] = hsl(base); return { c: tone(hex([h, s * 0.85, l]), 0.8), line: hex([h, s * 0.45, 0.36]) } })
const float = (art: Pix, x: number, y: number, n: number) => ball(art.oval(x, y, 5.6, 5.4, FLOATS[n % 6]!.line), x, y, 4.6, 4.4, FLOATS[n % 6]!.c, { steps: 4 })
const pitBalls = (isFront: boolean): Draw => (_pix, all) => {
  const art = new Pix(136, 64)
  for (let row = isFront ? 4 : 0; row < 6; row += 1) for (let i = 0; i < 14; i += 1) float(art, 6 + i * 10 + (row % 2) * 5 + Math.round(speck(i, row, 6) * 2 - 1), 15 + row * 6 + Math.round(speck(i, row, 8) * 2 - 1), Math.floor(speck(i, row, 11) * 6))
  for (const [x, y, n] of [[34, 19, 0], [62, 18, 2], [92, 20, 1], [111, 24, 3], [22, 28, 4]] as const) if (!isFront) float(art, x, y, n)
  for (const [x, y, n] of [[29, 37, 1], [48, 38, 3], [70, 37, 0], [89, 38, 2], [108, 37, 4]] as const) float(art, x, y, n)
  for (let y = 0; y < 64; y += 1) for (let x = 0; x < 136; x += 1) if (art.get(x, y) && isInside(x, y)) all.set(x, y, art.get(x, y))
}
// The rim is one shape, so the half in front has no line where it leaves the other half.
const pitFront = (): Pix => {
  const pix = pit(pitRim, pitBalls(false))()
  for (let y = 0; y < 64; y += 1) for (let x = 0; x < 136; x += 1) if (y < 27 || (y < 36 && isInside(x, y))) pix.set(x, y, null)

  return pix.put(pit(pitBalls(true))(), 0, 0)
}

// ---- golden robot

const AURUM = tone('#d9a745')
const pedestal: Draw = pix => {
  const c = tone('#cfc6bb', 0.8)
  slab(pix, 10, 58, 28, 20, c, 0)
  slab(pix, 5, 77, 38, 7, c, 0).rect(5, 77, 38, 1, c.glint)
  slab(pix, 7, 53, 34, 6, c, 0).rect(7, 53, 34, 1, c.glint).rect(8, 58, 32, 1, c.deep)
  pix.rect(16, 63, 16, 9, BRASS.shade).rect(16, 63, 16, 1, BRASS.glint).rect(17, 64, 14, 7, BRASS.base).rect(19, 66, 10, 1, BRASS.deep).rect(21, 68, 6, 1, BRASS.deep)
}
const goldBody: Draw = pix => {
  for (const x of [16, 25]) slab(pix, x, 45, 7, 9, AURUM, 1)
  slab(pix, 14, 33, 20, 14, AURUM, 2).rows(21, 37, ['...g...', '..ggg..', 'ggggggg', '.ggggg.', '.gg.gg.'], { g: AURUM.deep })
  for (const x of [9, 34]) slab(pix, x, 34, 5, 12, x === 9 ? AURUM : tone(AURUM.shade), 1)
}
const goldHead: Draw = pix => {
  pix.rect(23, 7, 2, 6, AURUM.shade)
  ball(pix, 24, 5, 3, 3, AURUM, { steps: 4 })
  for (const x of [5, 39]) slab(pix, x, 18, 4, 9, AURUM, 1)
  slab(pix, 8, 11, 32, 22, AURUM, 3).rect(11, 11, 20, 1, AURUM.glint)
}
const visor = (beat: Beat): Draw => (_pix, all) => {
  all.box(12, 15, 24, 13, AURUM.deep, 2).box(13, 16, 22, 11, NIGHT, 1)
  for (const x of [17, 27]) all.rect(x, 18, 4, 6, '#86dfe6').rect(x, 18, 4, 1, '#c8f4f5')
  if (beat) { twinkle(all, 12, 12, 3); twinkle(all, 30, 64, 2) } else { twinkle(all, 35, 13, 2); twinkle(all, 13, 38, 3) }
}

const [cattree, fish, gumball, bag] = [lay(52, 80), lay(72, 64), lay(36, 64), lay(40, 92)]
const [claws, popcorn, piano, pit] = [lay(56, 92), lay(56, 84), lay(104, 76), lay(136, 64)]

const LONG = 26
// Nobody knows when it comes.
const FLASH = [...Array.from({ length: 19 }, () => 0), 1, 0, 1]
export const WARES: Record<WareId, Ware> = {
  lava: { w: 24, h: 52, picture: beat => lay(24, 52)(lowStool, stoolTop, turned(12, 28, [6, 5, 5, 5, 5, 6, 6, 7, 7, 8, 8], METAL), lavaGlass(beat), turned(12, 1, [2, 3, 3, 4, 4, 4], METAL))() },
  cattree: { w: 52, h: 80, picture: beat => cattree(post(35, 9, 64), catHouse, pad(2, 41, 34), pompon(20 + beat), pad(14, 4, 36), pix => pix.rect(4, 73, 44, 7, PLUSH.base).rect(4, 73, 44, 3, PLUSH.light).rect(4, 73, 44, 1, PLUSH.glint).rect(4, 78, 44, 2, PLUSH.shade))() },
  fish: { w: 72, h: 64, picture: beat => fish(cupboard, tank(beat))() },
  gumball: { w: 36, h: 64, picture: () => gumball(turned(18, 46, rowsOf(12, () => 3), METAL, 2), turned(18, 56, [5, 7, 9, 10, 11, 11, 11, 11], RED), gumBody, globe, turned(18, 2, [2, 2, 6, 8, 9], RED))() },
  bag: { w: 40, h: 92, picture: beat => bag(bagFoot, bagStand, punchBag(beat))() },
  jukebox: { w: 52, h: 76, picture: beat => lay(52, 76)(plinth(2, 69, 48, 7, WALNUT), jukebox(beat), records, tuneBoard, grille)() },
  claw: { w: 56, h: 92, picture: beat => claws(clawBox, plush(35, 40, FROG, '#8aa873'), plush(9, 39, HARE, '#e6d3c8'), plush(20, 41, CHICK, '#dfbf6a'), plush(29, 45, BEAR, '#b98a62'), plush(10, 48, BEAR, '#8f9fbd'), plush(38, 47, HARE, '#c99aa2'), plush(21, 49, FROG, '#7fa9a0'), claw(beat), chute, clawPanel, clawSign(beat))() },
  popcorn: { w: 56, h: 84, picture: beat => popcorn(popBox, kettle(beat), heap, cart, counter, awning, cartWheel(15), cartWheel(41))() },
  piano: { w: 104, h: 76, picture: beat => piano(pianoBody, pianoLid, score, keys, metronome, pendulum(beat), posy, pianoStool)() },
  pool: { w: 148, h: 76, deep: LONG, picture: () => lay(148, 76)(poolLeg(8), poolLeg(126), poolTop, poolBalls)() },
  pingpong: { w: 148, h: 72, deep: LONG, picture: () => lay(148, 72)(pingFrame, pingLeg(18), pingLeg(126), pingTop, bat(20, 30, RED, true), bat(112, 15, PLUM, false), net, (_pix, all) => sweet(all.rect(49, 24, 5, 1, '#4a677f'), 48, 19, PAPER))() },
  // The picture has the front too, so the pit is whole when it is drawn alone.
  ballpit: { w: 136, h: 64, deep: LONG, behind: 20, picture: () => pit(pitRim, pitBalls(false), pitBalls(true))(), front: pitFront },
  statue: { w: 48, h: 84, picture: beat => lay(48, 84)(pedestal, goldBody, goldHead, visor(beat))() },
  icecream: { w: 80, h: 98, picture: iceCart },
  campfire: { w: 60, h: 58, deep: 11, order: [0, 1, 2, 3], seconds: 0.17, picture: campfire },
  telescope: { w: 56, h: 78, picture: telescope },
  photobooth: { w: 80, h: 98, deep: 10, order: FLASH, seconds: 0.3, picture: photoBooth },
  swing: { w: 132, h: 98, deep: 10, order: [...SWAY.keys(), ...[...SWAY.keys()].reverse()], seconds: 0.17, picture: swing },
  trampoline: { w: 116, h: 58, deep: 22, behind: 22, order: [0], picture: trampoline },
  koi: { w: 144, h: 72, deep: 28, order: Array.from({ length: KOI_STEPS }, (_, i) => i), seconds: 0.45, picture: koiPond },
  dancepad: { w: 96, h: 100, deep: 18, behind: 17, order: [0, 1, 2, 3], seconds: 0.5, picture: dancePad },
  carousel: { w: 168, h: 160, deep: 26, picture: carouselPicture },
  wheel: { w: 188, h: 206, deep: 13, foot: 34, picture: wheelPicture },
}
