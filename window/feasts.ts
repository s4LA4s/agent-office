// The pictures of three more feasts: Halloween, the Moon Festival of Vietnam, and Valentine's Day. season.ts says when they are.
import { Pix, ball, bar, slab, tone } from '../hooks/people/brush'
import type { Tone } from '../hooks/people/brush'
import { speck } from '../hooks/people/kit'
import { RED, WALNUT, lay, pot } from './kitparts'
import type { Draw } from './kitparts'
import type { Beat, Decor } from './season'

const tree = lay(52, 80)
const gifts = lay(60, 26)
const garland = lay(344, 26)
const door = lay(26, 26)

// The nails are beside the clock and the middle of the door, and nothing but the string crosses the seam.
export const [NAILS, MIDDLES] = [[56, 142, 228, 314], [13, 99, 185, 271]]
export const swag = (x: number, high: number, sag: number) => high + sag * (1 - ((((x + 30) % 86) / 86) * 2 - 1) ** 2)
const string = (c: Tone, knot: string): Draw => (_pix, all) => { for (let x = 0; x < 344; x += 1) all.rect(x, Math.round(swag(x, 1, 6)), 1, 1, c.shade).set(x, Math.round(swag(x, 1, 6)) + 1, x % 4 ? c.base : knot) }
// How low the string hangs there.
const lowAt = (x: number) => Math.round(swag(x, 1, 6)) + 1
// Both halves of a garland have the same shapes, so what hangs at one place hangs half a garland further too.
const twice = (xs: readonly number[], i: number, hang: (x: number) => Draw): Draw[] => [0, 1].map(k => hang(xs[i + 2 * k]!))

const INK = '#3a2a3f'
const letters = (c: Tone) => ({ d: c.deep, s: c.shade, b: c.base, l: c.light, g: c.glint })
const art = (x: number, y: number, rows: readonly string[], colors: Record<string, string>): Draw => pix => pix.rows(x, y, rows, colors)
const flat = (x: number, y: number, rows: readonly string[], colors: Record<string, string>): Draw => (_pix, all) => all.rows(x, y, rows, colors)
// Rows that are the same on both sides: the last letter of each is the middle.
const both = (...rows: string[]) => rows.map(row => row + [...row].slice(0, -1).reverse().join(''))
const hung = (x: number, y: number, long: number, color = WALNUT.shade): Draw => (_pix, all) => all.rect(x, y, 1, long, color)

type Way = readonly (readonly [x: number, y: number, w: number])[]
// Wood that bends and gets thinner: lit along the side that looks to the top left.
const limb = (c: Tone, ...ways: Way[]): Draw => pix => {
  for (const way of ways) for (const [i, [x0, y0, w0]] of way.slice(0, -1).entries()) {
    const [x1, y1, w1] = way[i + 1]!
    const long = Math.hypot(x1 - x0, y1 - y0)
    const side = [(y1 - y0) / long, (x0 - x1) / long] as const
    const turn = side[0] * 0.75 + side[1] * 0.65 < 0 ? 1 : -1
    for (let k = 0; k <= long * 2; k += 1) {
      const at = k / (long * 2)
      const [x, y, r] = [x0 + (x1 - x0) * at, y0 + (y1 - y0) * at, (w0 + (w1 - w0) * at) / 2]
      for (let j = Math.floor(y - r); j <= y + r; j += 1) for (let n = Math.floor(x - r); n <= x + r; n += 1) {
        const [dx, dy] = [n + 0.5 - x, j + 0.5 - y]
        if (Math.hypot(dx, dy) > r + 0.2) continue
        const off = ((dx * side[0] + dy * side[1]) * turn) / Math.max(r, 1)
        pix.set(n, j, off > 0.35 ? c.light : off < -0.3 ? c.shade : c.base)
      }
    }
  }
}
// A mass of leaves with a loose edge, lit from above.
const leafage = (c: Tone, seed: number, ...parts: readonly (readonly [cx: number, cy: number, rx: number, ry: number])[]): Draw => pix => {
  for (const [cx, cy, rx, ry] of parts) pix.oval(cx, cy, rx, ry, (dx, dy, x, y) => {
    const n = dx * 0.5 + dy + (speck(x >> 1, y >> 1, seed) - 0.5) * 0.7

    return Math.hypot(dx, dy) > 0.82 && speck(x >> 1, y >> 1, seed + 1) > 0.55 ? null : n < -0.72 ? c.glint : n < -0.28 ? c.light : n > 0.62 ? c.deep : n > 0.2 ? c.shade : c.base
  })
}

// ---- Halloween

const BARK = tone('#6f5560')
const PUMPKIN = tone('#cf8540')
const RUST = tone('#b5653f')
const IRON = tone('#5a5470', 0.8)
const BAT = tone('#66527c', 0.8)
const SHEET = tone('#e4dcea', 0.6)
const GLOW = [{ y: '#ffe08a', o: '#fff4cc' }, { y: '#f0b45c', o: '#f7cd80' }] as const

const crooked = limb(BARK,
  [[26, 70, 12], [25, 58, 8], [21, 48, 7], [25, 38, 6], [31, 28, 5], [28, 18, 3.5], [31, 9, 2.5], [36, 5, 1.6], [39, 8, 1.4]],
  [[22, 49, 5], [14, 44, 4], [9, 36, 3], [10, 28, 2.4], [5, 22, 1.8], [2, 24, 1.4]],
  [[10, 29, 2], [15, 23, 1.6], [14, 19, 1.4]],
  [[27, 36, 4.5], [36, 34, 4], [43, 29, 3], [42, 21, 2.4], [47, 14, 1.8], [50, 15, 1.4]],
  [[43, 28, 2], [48, 27, 1.6]],
  [[29, 20, 2.6], [23, 16, 2], [21, 11, 1.4]],
)
const hollow: Draw = (_pix, all) => all.rows(22, 45, ['.kk.', 'kkkk', 'kkkk', '.kk.'], { k: BARK.deep })
const lastLeaves: Draw = pix => {
  for (const [x, y, c] of [[3, 25, PUMPKIN], [13, 16, RUST], [47, 28, RUST], [38, 10, PUMPKIN], [20, 8, RUST]] as const) pix.rows(x, y, ['bl.', 'sbl', '.sb'], letters(c))
}
const kettle: Draw = pix => {
  for (const [j, half] of [13, 13, 11, 12, 13, 14, 14, 14, 14, 13, 13, 12, 11, 9].entries()) pix.rect(26 - half, 64 + j, half * 2, 1, IRON.base).rect(26 - half, 64 + j, 3, 1, IRON.light).rect(26 + half - 5, 64 + j, 5, 1, IRON.shade)
  pix.rect(13, 64, 26, 1, IRON.glint).rect(15, 66, 22, 1, IRON.deep).rect(15, 70, 1, 4, IRON.glint).rect(16, 77, 4, 3, IRON.shade).rect(32, 77, 4, 3, IRON.deep)
}
const FACE = ['....y.....y....', '...yyy...yyy...', '..yyyyy.yyyyy..', '...............', '...............', '.y...........y.', '.yyyoo.y.ooyyy.', '..yyooooooooy..', '....yy.oo.yy...']
const GRIN = ['.yy...yy.', '.yy...yy.', '.........', 'y..y.y..y', 'yyyoooyyy', '.yyoooyy.']
// The ribs run from the stem down, closer at the sides.
const pumpkin = (cx: number, cy: number, rx: number, ry: number): Draw => pix => {
  pix.oval(cx, cy, rx, ry, (dx, dy) => {
    const rib = (Math.asin(Math.max(-1, Math.min(1, dx / Math.sqrt(1.03 - dy * dy)))) / Math.PI) * 5 + 2.5
    const part = rib - Math.floor(rib)

    return dy > 0.72 || dx + dy > 1.05 ? PUMPKIN.deep : part > 0.8 || dx + dy > 0.72 ? PUMPKIN.shade : part < 0.42 && dx + dy < -0.05 && dy < 0.2 ? (dx + dy < -0.62 ? PUMPKIN.glint : PUMPKIN.light) : PUMPKIN.base
  })
}
const stem = (x: number, y: number): Draw => art(x, y, ['.gb.', '.bb.', 'gbbs', 'bbss'], { ...letters(tone('#71804f')) })
// Each hole has a dark rim, where one sees how thick the skin is.
const carved = (x: number, y: number, rows: readonly string[], beat: number): Draw => (_pix, all) => {
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) rows.forEach((row, j) => [...row].forEach((dot, i) => dot !== '.' && all.set(x + i + dx, y + j + dy, '#74382a')))
  all.rows(x, y, rows, GLOW[beat % 2]!)
}
// An iron lantern on a hook, with a candle in it.
const lantern = (x: number, y: number, beat: number): Draw[] => {
  const isOn = beat % 2 === 0

  return [
    hung(x + 4, y - 4, 4, IRON.deep),
    art(x, y, ['...gg....', '..gbbs...', '.gbbbbs..', 'lbbbbbbbs', '.........', '.........', '.........', '.........', '.........', '.........', 'lbbbbbbbs'], letters(IRON)),
    pix => pix.rect(x + 1, y + 4, 7, 6, isOn ? '#f6c066' : '#cf8a48').rect(x + 1, y + 4, 1, 6, IRON.base).rect(x + 7, y + 4, 1, 6, IRON.shade).rect(x + 3, y + 5, 3, 5, isOn ? '#ffe08a' : '#e2a558').rect(x + 4, y + 6, 1, 3, isOn ? '#fffbe8' : '#ffdf94'),
  ]
}
const owl = (x: number, y: number, beat: Beat): Draw[] => [
  art(x, y, ['.bb.......bb.', '.bbb.bbb.bbb.', 'lbbbbbbbbbbbs', 'lbbbbbbbbbbbs', 'lbbbbbbbbbbbs', 'lbbbbbbbbbbbs', 'lbbcccccccbss', 'lbccdcdcdccbs', 'lbcccccccccbs', '.bcdcdcdcdcs.', '.lbcccccccbs.', '..bbccccbbs..'], { ...letters(tone('#96704f')), c: '#d9bd92', d: '#a9835c' }),
  flat(x + 1, y + 2, beat === 0 ? ['.eee...eee.', 'eekke.eekke', 'eekkekeekke', '.eeekkkeee.', '.....k.....'] : ['.eee...eee.', 'ekkee.ekkee', 'ekkeekekkee', '.eeekkkeee.', '.....k.....'], { e: '#f6e6b4', k: INK }),
  flat(x + 3, y + 12, ['kk...kk'], { k: '#c98a45' }),
  flat(x + 5, y + 4, ['.oo.', '.oo.'], { o: '#d98a45' }),
]
const WINGS = [both('.b.......', '.bb......', '.bbb..b..', 'bbbbb.bb.', 'bbbbbbbbb', '.b.bbbbbb', '....bbbbb', '......bb.', '.......b.'), both('......b..', '......bb.', '..bbbbbbb', '.bbbbbbbb', 'bbbbbbbbb', 'bbb.bbbbb', 'bb....bb.', 'b......b.', '.........')]
const bat = (cx: number, y: number, beat: number): Draw[] => [
  pix => pix.rows(cx - 8, y, WINGS[beat % 2]!, letters(BAT)).over(cx - 8, y, 17, 9, (now, x, j) => (pix.get(x, j - 1) === null && x < cx + 4 ? BAT.light : x > cx + 4 ? BAT.shade : now)),
  flat(cx - 2, y + 4, ['e...e', '..m..'], { e: '#ffe08a', m: '#e7a7ae' }),
]

const sweets: Draw[] = [
  ...([[50, 6, '#e0b04e'], [53, 11, '#7f9fb0'], [45, 11, '#b78bb0'], [49, 13, '#86a86a']] as const).map(([x, y, color]): Draw => pix => ball(pix.rows(x - 5, y - 1, ['b........s', 'bb......ss', 'b........s'], letters(tone(color))), x, y, 3, 2.6, tone(color), { steps: 4 })),
  art(39, 1, ['..www..', '.wrrww.', 'wrwwwrw', 'wwwrwrw', 'wrrwwrw', '.wwrrw.', '..www..', '...p...', '...p...', '...p...', '...p...'], { w: '#f3e8d8', r: '#c4585c', p: '#e8dcc6' }),
  pix => { for (const [j, half] of [10, 10, 10, 10, 9, 9, 8, 7, 6, 6].entries()) pix.rect(49 - half, 15 + j + (j > 8 ? 1 : 0), half * 2, 1, BAT.base).rect(49 - half, 15 + j + (j > 8 ? 1 : 0), 2, 1, BAT.light).rect(49 + half - 4, 15 + j + (j > 8 ? 1 : 0), 4, 1, BAT.shade); pix.rect(39, 15, 20, 1, BAT.glint).rect(43, 24, 12, 2, BAT.shade) },
  flat(44, 18, ['..y..y..y', '.y..y..y.'], { y: '#e0b04e' }),
]

const ghost = (cx: number, y: number, beat: Beat): Draw[] => [
  hung(cx, y - 1, 2, BAT.deep),
  pix => {
    pix.oval(cx + 0.5, y + 7, 7, 6.5, SHEET.base).rect(cx - 6, y + 7, 14, 9, SHEET.base).rows(cx - 6, y + 16, [beat === 0 ? 'bbbb.bbbbb.bbb' : 'bbb.bbbbb.bbbb', beat === 0 ? '.bb...bbb...b.' : '.b...bbb...bb.'], { b: SHEET.base })
    pix.over(cx - 7, y, 16, 19, (_c, x, j) => (x > cx + 5 || j > y + 15 ? SHEET.shade : x < cx - 3 && j < y + 8 ? SHEET.glint : SHEET.base))
  },
  flat(cx - 3, y + 6, ['kk...kk', 'kk...kk', '.......', 'p.kkk.p', '..kmk..', '...k...'], { k: INK, p: '#e3aeb8', m: '#c97a84' }),
]
const bulb = (x: number, i: number, beat: number): Draw => (_pix, all) => {
  const y = lowAt(x)
  all.box(x - 1, y, 4, 5, BAT.deep, 1).rect(x, y + 1, 2, 3, ['#f0a860', '#b79ad0'][i % 2]!).rect(x, y + 1, 2, 2, (i + beat) % 2 ? ['#ffdf94', '#e3cdf2'][i % 2]! : ['#d98a45', '#9578b4'][i % 2]!)
}

const web: Draw = (_pix, all) => {
  const [cx, cy, thread] = [12.5, 12.5, '#fbf6f4']
  const end = (angle: number, r: number) => [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r] as const
  for (let i = 0; i < 8; i += 1) {
    const [a, b] = [(i / 8) * 2 * Math.PI, ((i + 1) / 8) * 2 * Math.PI]
    all.line(cx, cy, ...end(a, 12.4), thread)
    // Each thread sags a little towards the middle.
    for (const r of [6.5, 11]) { const middle = end((a + b) / 2, r * 0.8); all.line(...end(a, r), ...middle, thread).line(...middle, ...end(b, r), thread) }
  }
}
const spider: Draw[] = [
  flat(5, 12, ['..k.........k..', '.k.k.......k.k.', 'k...k.....k...k', '...............', '..kk.......kk..', '.k...........k.', 'k.............k', '...k.......k...', '..k.........k..'], { k: BAT.deep }),
  pix => ball(pix, 12.5, 16.5, 4.6, 4.2, BAT),
  flat(10, 14, ['ww.ww', 'wk.wk', '.....', 'pk.kp', '..k..'], { w: '#fbf6ee', k: INK, p: '#e7a7ae' }),
]

const HALLOWEEN: Decor = {
  tree: beat => tree(crooked, kettle, hollow, lastLeaves, ...lantern(5, 48, beat), ...lantern(39, 39, beat + 1), ...lantern(11, 30, beat + 1), ...owl(33, 21, beat), ...bat(9, 1 + beat, beat))(),
  gifts: beat => gifts(pumpkin(14.5, 15, 14, 10.5), stem(12, 1), carved(7, 9, FACE, beat), ...sweets, pumpkin(32.5, 18.5, 8.5, 7), stem(30, 8), carved(28, 15, GRIN, beat + 1))(),
  garland: beat => garland(
    string(BAT, BAT.light),
    ...NAILS.flatMap((x, i) => [bulb(x + 21, i, beat), bulb((x + 65) % 344, i, beat)]),
    ...NAILS.flatMap((x, i) => (i % 2 ? ghost(x, 4, beat) : [hung(x, 2, 3, BAT.deep), pumpkin(x + 0.5, 14, 9.5, 8), stem(x - 2, 3), carved(x - 4, 11, GRIN, beat)])),
    ...MIDDLES.flatMap((x, i) => bat(x, lowAt(x) - 1, beat + i)),
  )(),
  door: door(web, ...spider),
}

// ---- the Moon Festival

const BANYAN = tone('#6f9156', 0.9)
const TRUNK = tone('#8a6a52')
const CLAY = tone('#b3694c')
const FILM = tone('#cf5648', 0.9)
const SUN = tone('#e6b450', 0.9)
const JADE = tone('#6fa58c', 0.8)
const ROSE = tone('#cf8c92', 0.7)
const CARP = tone('#dd7f42', 0.9)
const CRUST = tone('#c98d4a')
const CHINA = tone('#dfe6e4', 0.6)
const WOOL = tone('#f1e6d6', 0.6)

// A star of paper on bamboo sticks: every arm has a lit side and a dark one.
const starIn = (cx: number, cy: number, r: number, c: Tone): Draw => pix => {
  for (let y = Math.floor(cy - r); y <= cy + r; y += 1) for (let x = Math.floor(cx - r); x <= cx + r; x += 1) {
    const [dx, dy] = [x + 0.5 - cx, y + 0.5 - cy]
    const turn = ((Math.atan2(dx, -dy) / (2 * Math.PI)) * 5 + 5.5) % 1
    const near = Math.abs(turn - 0.5) * 2
    // The edge goes straight from the tip of an arm to the corner between two of them.
    const a = near * (Math.PI / 5)
    if (Math.hypot(dx, dy) * (Math.cos(a) + 1.6 * Math.sin(a)) > r) continue
    pix.set(x, y, turn < 0.5 ? c.light : c.shade)
  }
  pix.rect(cx - 1, cy - 1, 2, 2, SUN.glint)
}
const hoop = (cx: number, cy: number, r: number, c: Tone): Draw => pix => {
  for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y += 1) for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x += 1) {
    const far = Math.hypot(x + 0.5 - cx, y + 0.5 - cy)
    if (Math.abs(far - r) < 0.9) pix.set(x, y, x + y < cx + cy - 4 ? c.light : x + y > cx + cy + 5 ? c.shade : c.base)
  }
}
const fringe = (x: number, y: number, c: Tone, long = 4): Draw => (_pix, all) => all.rect(x, y, 1, long, c.light).rect(x + 1, y, 1, long + 1, c.base).rect(x + 2, y, 1, long, c.shade)
const starLantern = (cx: number, cy: number, r: number, c: Tone, ring: Tone): Draw[] => [fringe(cx - r * 0.7 - 1.5, cy + r * 0.8, ring), fringe(cx + r * 0.7 - 1.5, cy + r * 0.8, ring), hoop(cx, cy, r, ring), starIn(cx, cy, r + 0.6, c)]
// A carp of paper that swims to the left.
const carp = (x: number, y: number): Draw[] => [
  art(x, y, ['.....ss........', '....sbbs.....ll', '..llbbbbbs..lbb', '.lbblblblbslbbs', 'lbbbblblblbbbs.', 'lbbblblblbsbbs.', '.cccbbbbbs.sbbs', '..cccccss...sbb', '.....ss......ss'], { ...letters(CARP), c: '#f3dcb0' }),
  flat(x + 2, y + 3, ['wk'], { w: '#fff6e0', k: INK }),
  fringe(x + 5, y + 9, SUN, 2),
]
const roundLantern = (cx: number, y: number, c: Tone, isSmall = false): Draw[] => {
  const [rx, ry] = isSmall ? [4.5, 4] : [8, 6.5]
  const middle = y + 2 + ry

  return [
    pix => { ball(pix, cx + 0.5, middle, rx, ry, c); for (let j = Math.ceil(middle - ry) + 2; j < middle + ry - 1; j += 2) pix.over(cx - rx, j, rx * 2 + 1, 1, now => (now === c.light ? c.base : now === c.base ? c.shade : c.deep)) },
    pix => pix.rect(cx - (isSmall ? 1 : 3), y, isSmall ? 3 : 7, 2, SUN.base).rect(cx - (isSmall ? 1 : 3), y, isSmall ? 3 : 7, 1, SUN.light).rect(cx - (isSmall ? 1 : 2), y + 2 * ry + 2, isSmall ? 3 : 5, isSmall ? 1 : 2, SUN.shade),
    fringe(cx - 1, y + 2 * ry + (isSmall ? 3 : 4), c, isSmall ? 2 : 4),
  ]
}

const banyan = limb(TRUNK,
  [[18, 70, 3.5], [21, 62, 3.5], [23, 50, 4.5], [18, 40, 4], [12, 32, 3]],
  [[34, 70, 3.5], [31, 62, 3.5], [29, 50, 4.5], [35, 40, 4], [41, 32, 3]],
  [[26, 70, 8], [26, 58, 6.5], [26, 44, 6], [26, 30, 5]],
)
const airRoots: Draw = (_pix, all) => { for (const [x, y, long] of [[17, 40, 9], [36, 40, 7], [33, 40, 16]] as const) all.rect(x, y, 1, long, TRUNK.shade).set(x, y + long, TRUNK.base) }
const sprigs: Draw = (_pix, all) => {
  for (const [x, y] of [[9, 20], [16, 12], [24, 6], [33, 10], [21, 22], [29, 19], [12, 29], [38, 20], [44, 27], [33, 29], [22, 32], [4, 27], [42, 14]] as const) all.rows(x, y, ['.gl', 'gl.', 'l..'], { g: BANYAN.glint, l: BANYAN.light })
  for (const [x, y] of [[13, 24], [27, 27], [36, 25], [19, 17], [31, 15], [46, 22], [7, 32], [40, 34]] as const) all.rows(x, y, ['s..', 'ss.', '.s.'], { s: BANYAN.deep })
}
const moonPot: Draw = (pix, all) => {
  pot(26, 65, 30, 15, CLAY, 0.28)(pix, all)
  pix.rows(18, 71, ['.yy......y......', 'yy...y.......y..', 'yy......y..y....', '.yy.........y...'], { y: SUN.light })
}

// The mask of the lion dance, small enough for a child.
const lionFace: Draw[] = [
  pix => { for (let i = 0; i < 12; i += 1) { const a = (i / 12) * 2 * Math.PI; ball(pix, 11.5 + Math.cos(a) * 8.5, 14 + Math.sin(a) * 7.5, 2.8, 2.8, WOOL) } },
  pix => ball(pix, 11.5, 13, 9, 8, FILM),
  pix => pix.rows(8, 1, ['...g...', '..gbs..', '.gbbbs.', '.gbbbs.', '..bbs..'], letters(JADE)),
  flat(3, 7, ['..www.....www..', '.wwwww...wwwww.', 'ww...........ww'], { w: '#fbf4e2' }),
  pix => { for (const x of [7.5, 15.5]) pix.oval(x, 12, 3.2, 3.2, '#fbf4e2') },
  flat(7, 11, ['kk.....kk', 'kk.....kk'], { k: INK }),
  pix => pix.rows(9, 13, ['.lbb.', 'lbbbs', 'bdbds'], letters(JADE)),
  pix => pix.rows(3, 17, ['.lbbbbbbbbbbbbbs.', '.bmmwmmmmmmmwmms.', '..mmmmrrrrrmmmm..', '..bmmmrrrrrmmms..', '...lbbbbbbbbbs...'], { ...letters(SUN), m: '#7a2f34', w: '#fbf4e2', r: ROSE.base }),
  pix => pix.rows(5, 22, ['wwwwwwwwwwwww', 'wwwswwwwswwws', '.wws.wwws.ws.'], { w: '#fbf4e2', s: CHINA.shade }),
]
const mooncake = (x: number, y: number): Draw => pix => {
  pix.oval(x + 6.5, y + 3, 6.5, 3, CRUST.light).rect(x, y + 3, 13, 4, CRUST.base).oval(x + 6.5, y + 7, 6.5, 2.5, CRUST.shade).oval(x + 6.5, y + 3, 6.5, 3, (dx, dy) => (Math.hypot(dx, dy) > 0.78 ? CRUST.glint : CRUST.light))
  for (let i = 1; i < 13; i += 3) pix.rect(x + i, y + 5, 1, 4, CRUST.shade)
  pix.rows(x + 4, y + 1, ['.d.d.', 'd.d.d', '.d.d.'], { d: CRUST.shade })
}
const cutCake: Draw[] = [art(37, 13, ['..lllll..', 'lllllllll', 'bbbbbbbbb', 'bffyyffbs', 'bfyyyyfbs', 'bffyyffbs', '.bbbbbbs.'], { ...letters(CRUST), f: '#7a4f3f', y: '#f0b64a' })]
const dish: Draw = pix => pix.rect(20, 21, 30, 2, RED.base).rect(20, 21, 30, 1, SUN.light).rect(23, 23, 24, 1, RED.shade).rect(25, 24, 20, 2, RED.base).rect(25, 24, 20, 1, SUN.base)
const teapot: Draw[] = [
  pix => bar(pix, 21, 6, 25, 11, 2, CHINA),
  pix => pix.oval(38, 9, 4, 4, (dx, dy) => (Math.hypot(dx, dy) < 0.55 ? null : CHINA.shade)),
  pix => ball(pix, 31, 9.5, 6.5, 5.5, CHINA),
  pix => pix.rect(28, 3, 7, 2, CHINA.base).rect(28, 3, 4, 1, CHINA.glint).rect(30, 1, 2, 2, tone('#5f87a6').base),
  flat(28, 8, ['.u.u..', 'u.u.u.', '.u.u.u', '..u.u.'], { u: '#5f87a6' }),
]
const pomelo: Draw[] = [
  pix => ball(pix, 53, 17.5, 6.5, 8, tone('#b3b55c', 0.9), { steps: 4 }),
  pix => pix.rows(51, 6, ['..g.', '.gb.', 'gbbs', 'k...'], { ...letters(BANYAN), k: TRUNK.base }),
]

const moonDisc: Draw = pix => {
  const c = tone('#f0d58c', 0.6)
  pix.oval(13, 13, 12, 12, (dx, dy) => (dx + dy > 0.95 ? '#e6c47c' : dx + dy < -0.7 ? '#fdf3cc' : c.base))
  for (const [x, y, r] of [[19, 7, 2], [5, 8, 1.5], [22, 13, 1.5]] as const) pix.oval(x, y, r, r, '#e6c47c')
}
const jadeRabbit: Draw[] = [
  art(5, 5, ['.ww..ww......', '.wpw.wpw.....', '.wpw.wpw.....', '..wwwwww.....', '.wwwwwwww....', '.wwkwwkww....', '.wwwppwww....', '..wwwwwws....', '..wwwwwwwww..', '.wwwwwwwwww..', '.wwwwwwws....', 'wwwwwwwws....', 'wwwwwwwws....', '.wwww.wwww...'], { w: '#fbf7ef', p: '#e7b0b6', k: INK, s: '#d8d0dc' }),
  art(14, 7, ['ll', 'lb', 'lb', 'lb', 'lb', 'bb'], letters(tone('#a9825c'))),
  art(12, 14, ['gggggg', 'lbbbbs', '.lbbs.', '.lbbs.', 'lbbbbs'], letters(JADE)),
]
const mist: Draw = pix => pix.rows(1, 19, ['.....ww.................', '...wwwwww......www......', '.wwwwwwwwwww.wwwwwwww...', 'wwwwwwwwwwwwwwwwwwwwwww.', '.vvvvvvvvvvvvvvvvvvvvv..'], { w: '#e3eaf0', v: '#bccad8' })

const TRUNGTHU: Decor = {
  tree: beat => tree(banyan, moonPot, airRoots, leafage(BANYAN, 7, [40, 25, 11, 10], [12, 25, 11, 10], [26, 28, 13, 10], [35, 14, 12, 9], [17, 14, 12, 9], [26, 9, 13, 8]), sprigs,
    hung(9, 34, 5, RED.shade), ...starLantern(9.5, 46, 7.5, FILM, SUN), hung(43, 33, 9 + beat, RED.shade), ...carp(36, 41 + beat), ...roundLantern(41, 20, SUN, true), ...roundLantern(23, 6 + beat, FILM, true), ...roundLantern(26, 24, ROSE, true), ...roundLantern(10, 14 + beat, CARP, true))(),
  gifts: () => gifts(...teapot, ...pomelo, dish, mooncake(23, 12), ...cutCake, ...lionFace)(),
  garland: beat => garland(
    string(RED, SUN.light),
    ...NAILS.flatMap((x, i) => (i % 2 ? roundLantern(x, 2, i === 1 ? CARP : ROSE) : starLantern(x + 0.5, 11.5, 8, i ? SUN : FILM, i ? FILM : SUN))),
    ...MIDDLES.flatMap((x, i) => (i % 2 ? roundLantern(x, lowAt(x), i === 1 ? JADE : SUN, true) : roundLantern(x, lowAt(x), i ? ROSE : FILM, true))),
    ...[0, 1].flatMap(k => twice(MIDDLES, k, x => (_pix, all) => { for (const [i, dx] of [21, 65].entries()) all.rows(x + dx - 2, lowAt(x + dx), (i + k + beat) % 2 ? ['abb', 'abb', 'ab.', '.b.'] : ['abb', 'abb', '.bb', '.b.'], { a: [JADE.light, SUN.light, ROSE.light][(i + k) % 3]!, b: [JADE.base, SUN.base, ROSE.base][(i + k) % 3]! }) })),
  )(),
  door: door(moonDisc, mist, ...jadeRabbit),
}

// ---- Valentine's Day

const BLUSH = tone('#e2a0aa', 0.8)
const PINK = tone('#d67f8f', 0.9)
const CRIMSON = tone('#b8485a', 0.9)
const LETTER = tone('#f1e4d2', 0.7)
const LOVE = [CRIMSON, PINK, BLUSH, tone('#cb6276', 0.9)] as const
const TEDDY = tone('#b58860', 0.9)
const COCOA = tone('#7a4f3f')

const HEARTS = {
  small: ['gl.bb', 'lbbbb', 'bbbbs', '.bbs.', '..s..'],
  middle: ['.ll...bb.', 'lgglbbbbb', 'lglbbbbbs', 'lbbbbbbbs', '.bbbbbbs.', '..bbbbs..', '...bbs...', '....s....'],
  big: ['..lll....bbb..', '.lgglb..bbbbs.', 'lggllbbbbbbbbs', 'lglbbbbbbbbbbs', 'lbbbbbbbbbbbbs', 'lbbbbbbbbbbbbs', '.bbbbbbbbbbbs.', '..bbbbbbbbbs..', '...bbbbbbbs...', '....bbbbbs....', '.....bbbs.....', '......ss......'],
} as const
const heart = (x: number, y: number, size: keyof typeof HEARTS, c: Tone): Draw => art(x, y, HEARTS[size], letters(c))
const inHeart = (u: number, v: number) => (u * u + v * v - 1) ** 3 - u * u * v ** 3 <= 0

// Leaves in the shape of hearts, which together have the shape of a large one.
const inCrown = (x: number, y: number) => y < 14 ? Math.min(Math.hypot(x - 14.5, y - 14), Math.hypot(x - 37.5, y - 14)) < 12.5 : Math.abs(x - 26) < Math.min(24 - (y - 14) * 0.1, (45 - y) * 0.98)
const LEAFLET = ['.gl.bb.', 'glbbbbs', 'lbbbbbs', '.bbbbs.', '..bbs..', '...s...']
const loving: Draw = pix => {
  for (let y = 0; y < 50; y += 1) for (let x = 0; x < 52; x += 1) if (inCrown(x + 0.5, y + 0.5)) pix.set(x, y, y > 30 || x > 40 ? CRIMSON.deep : CRIMSON.shade)
  for (let row = 0; row < 9; row += 1) for (let i = 0; i < 8; i += 1) {
    const [x, y] = [i * 8 - 6 + (row % 2) * 4, 1 + row * 5]
    if (!inCrown(x + 3.5, y + 2.5) || x > 44) continue
    const n = (x + y * 1.3 - 45) / 50 + (speck(i, row, 9) - 0.5) * 0.9
    pix.rows(x, y, LEAFLET, letters(n < -0.35 ? BLUSH : n < 0.02 ? PINK : n < 0.35 ? LOVE[3] : CRIMSON))
  }
}
const slender = limb(tone('#9a6f58'), [[26, 70, 6], [25, 58, 5], [27, 48, 4.5], [26, 38, 4]], [[27, 51, 3], [35, 40, 2.5]], [[26, 53, 3], [16, 40, 2.5]])
const letter = (x: number, y: number, long: number, c: Tone): Draw[] => [
  hung(x + 5, y - long, long, CRIMSON.shade),
  pix => slab(pix, x, y, 11, 8, LETTER, 0),
  (_pix, all) => all.line(x, y, x + 4, y + 4, LETTER.deep).line(x + 10, y, x + 6, y + 4, LETTER.deep).rows(x + 3, y + 2, ['bb.bb', 'bbbbb', '.bbb.', '..b..'], { b: c.base }),
]
const lovePot: Draw = (pix, all) => {
  pot(26, 65, 24, 15, LETTER, 0.18)(pix, all)
  for (const x of [17, 23, 29]) pix.rows(x, 71, ['r.r', 'rrr', '.r.'], { r: CRIMSON.base })
}

const bear: Draw[] = [
  pix => { for (const x of [4.5, 16.5]) ball(pix, x, 4.5, 3.5, 3.5, TEDDY).oval(x, 5, 1.6, 1.6, '#e0b996') },
  pix => ball(pix, 10.5, 18, 7.5, 6.5, TEDDY),
  pix => pix.oval(10.5, 18.5, 4, 4, '#d9b48c'),
  pix => { ball(pix, 3.5, 17, 2.5, 4, TEDDY); ball(pix, 17.5, 17, 2.5, 4, TEDDY) },
  pix => ball(pix, 10.5, 9, 8, 6.5, TEDDY),
  pix => { for (const x of [4.5, 16.5]) ball(pix, x, 23, 4, 3, TEDDY).oval(x, 23.3, 2, 1.6, '#e0b996') },
  flat(5, 8, ['.k.......k.', '.k.......k.', 'p..eeeee..p', '..eekkkee..', '..eeekeee..', '...eeeee...'], { k: INK, e: '#ecd2ae', p: '#dd9a8c' }),
  pix => pix.rows(6, 14, ['bb..l..bb', 'bbblblbbs', 'bbb.b.bbs', 'b.......s'], letters(CRIMSON)),
]
const roseGlass: Draw[] = [
  pix => pix.rect(27, 9, 1, 14, BANYAN.shade).rows(28, 10, ['.gg', 'gbb', 'bb.'], letters(BANYAN)).rows(24, 12, ['gg.', '.bb'], letters(BANYAN)),
  art(23, 0, ['..lll.b..', '.lgbbbbb.', 'lgbssbbbs', 'lbsddsbbs', 'lbsdbsbbs', 'bbbssbbs.', '.bbbbbss.', '..bbsss..'], letters(CRIMSON)),
  pix => { for (let j = 0; j < 11; j += 1) { const cut = Math.floor(j / 5); pix.rect(23 + cut, 15 + j, 9 - 2 * cut, 1, j < 4 ? '#dbe7e8' : '#b5d3da').rect(23 + cut, 15 + j, 1, 1, '#f3fafa').rect(31 - cut, 15 + j, 1, 1, '#93b4bf') } pix.rect(27, 16, 1, 8, BANYAN.light) },
]
const chocolates: Draw[] = [
  pix => { for (let y = 0; y < 22; y += 1) for (let x = 34; x < 60; x += 1) if (inHeart((x + 0.5 - 47) / 10, (11.5 - y) / 8.6)) pix.set(x, y, x + y < 46 ? CRIMSON.glint : x + y < 52 ? CRIMSON.light : x + y > 62 ? CRIMSON.shade : CRIMSON.base) },
  flat(42, 6, ['.bb...ll..', 'lbbl.lbbl.', 'bbblblbbb.', '.bbbdbbb..', '..bb.bb...', '.bb...bb..'], letters(SUN)),
  pix => { for (let j = 0; j < 9; j += 1) { const cut = Math.floor((8 - j) / 3); pix.rect(35 + cut, 13 + j, 24 - 2 * cut, 1, LETTER.shade) } pix.rect(34, 21, 26, 5, CRIMSON.base).rect(34, 21, 26, 1, CRIMSON.light).rect(34, 25, 26, 1, CRIMSON.shade).rect(56, 21, 4, 5, CRIMSON.shade) },
  (_pix, all) => { for (const [i, [x, y]] of ([[38, 13], [44, 13], [50, 13], [37, 17], [43, 17], [49, 17], [54, 17]] as const).entries()) { const c = i % 3 === 1 ? tone('#e6d3b4', 0.8) : i % 3 === 2 ? tone('#a5694c') : COCOA; if (x < 54) all.box(x, y, 5, 4, c.shade, 1).rect(x + 1, y, 3, 2, c.light).set(x + 1, y, c.glint); else all.box(x - 1, y, 4, 4, c.shade, 1).rect(x, y, 2, 2, c.light) } },
]

// Roses side by side along the line of a heart.
const roses: Draw[] = [
  pix => { for (const [x, y] of [[5, 2], [18, 2], [1, 10], [22, 10], [6, 18], [18, 17], [12, 23], [11, 5]] as const) pix.rows(x, y, ['.gb', 'gbb', 'bbs'], letters(BANYAN)) },
  ...Array.from({ length: 13 }, (_, i): Draw => {
    const a = ((i + 0.5) / 13) * 2 * Math.PI
    const [x, y] = [13 + 10.2 * Math.sin(a) ** 3, 11.6 - 0.66 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]

    return art(Math.round(x - 2.5), Math.round(y - 2.5), ['.lb..', 'lgsb.', 'bsdbs', 'bbsbs', '.bss.'], letters(LOVE[(i * 3) % 4]!))
  }),
]

const VALENTINE: Decor = {
  tree: beat => tree(slender, lovePot, ...letter(2, 40, 17, CRIMSON), ...letter(39, 38 + beat, 15 + beat, PINK), ...letter(12, 53, 7, CRIMSON), loving)(),
  gifts: () => gifts(...chocolates, ...bear, ...roseGlass)(),
  garland: beat => garland(
    string(CRIMSON, BLUSH.glint),
    ...NAILS.flatMap((x, i) => [hung(x, 2, 2 + beat, CRIMSON.shade), heart(x - 7, 4 + beat, 'big', i % 2 ? PINK : CRIMSON)]),
    ...MIDDLES.flatMap((x, i) => [heart(x - 4, lowAt(x) + 1, 'middle', i % 2 ? CRIMSON : BLUSH), ...[21, 64].map((dx, k) => heart(x + dx - 2, lowAt(x + dx) + (k + beat) % 2, 'small', LOVE[(i + k * 2) % 4]!))]),
  )(),
  door: door(...roses),
}

export const FEASTS = { halloween: HALLOWEEN, trungthu: TRUNGTHU, valentine: VALENTINE }
