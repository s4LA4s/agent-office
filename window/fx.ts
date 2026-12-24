// Small pictures for what happens between the people: what they feel, a scuffle, and what comes by.
import { Pix, bar, slab, tone } from '../hooks/people/brush'
import type { Tone } from '../hooks/people/brush'
import { lay } from './kitparts'
import type { Draw } from './kitparts'
import { shape } from './signs'

export type Emote = 'heart' | 'angry' | 'music' | 'laugh' | 'sweat' | 'coffee' | 'game' | 'water' | 'book' | 'star' | 'coin' | 'rock' | 'paper' | 'scissors' | 'question' | 'idea' | 'gift' | 'pizza' | 'ball' | 'talk' | 'cry' | 'cool'
type Beat = 0 | 1
type Turn = 0 | 1 | 2 | 3

const INK = '#3a2a3f'
const RED = tone('#d8503f', 0.8)
const GOLD = tone('#f0b93f', 0.9)
const FACE = tone('#f4c752', 0.7)
const BLUE = tone('#5b9fc9')
const SKIN = tone('#eab98c', 0.8)
const PAPER = tone('#f6efe2', 0.7)
const KRAFT = tone('#c99a64', 0.8)
const CHEESE = tone('#f2c65a', 0.8)
const CRUST = tone('#c98445')
const SALAMI = tone('#c4483a', 0.7)

const letters = (c: Tone) => ({ d: c.deep, s: c.shade, b: c.base, l: c.light, g: c.glint })
const art = (x: number, y: number, rows: readonly string[], colors: Record<string, string>): Draw => pix => pix.rows(x, y, rows, colors)

// ---- what is in the bubbles

const face: Draw = pix => pix.oval(13, 10.5, 7.5, 7.5, (dx, dy) => (Math.hypot(dx + 0.3, dy + 0.35) < 0.5 ? FACE.light : dx * 0.6 + dy > 0.62 ? FACE.shade : FACE.base))
const on = (x: number, y: number, rows: readonly string[], colors: Record<string, string>): Draw => (_pix, all) => all.rows(x, y, rows, colors)

const HAND = { h: SKIN.base, g: SKIN.light, s: SKIN.shade, k: '#8a4f42' }
const ROCK = ['.ggg.ggg.ggg....', 'ghhhkhhhkhhhkgg.', 'ghhhkhhhkhhhkhhs', 'ghhhkhhhkhhhkhhs', 'ghhhkhhhkhhhkhhs', 'hhhhkhhhkhhhkhhs', 'kkkkkkkkkkkkhhhs', 'gggggggggggkhhhs', 'ghhhhhhhhhhhkhhs', 'ghhhhhhhhhhhkhhs', 'skkkkkkkkkkkhhss', '.hhhhhhhhhhhhss.', '..hhhhhhhhhhss..', '...ssssssssss...']
const FLAT = ['........gg.......', '........ghh.gg...', '....gg..ghh.ghh..', '....ghh.ghh.ghh..', '....ghh.ghh.ghh..', '....ghh.ghh.ghhgg', '....ghhkghhkghhgh', '....ghhkghhkghhhh', 'gg..ghhhhhhhhhhhh', 'ghh.ghhhhhhhhhhhs', '.ghhhhhhhhhhhhhhs', '..ghhhhkkhhhhhhs.', '...hhhhhhkkhhhhs.', '....hhhhhhhhhhs..', '.....hhhhhhhss...', '......ssssss.....']
const VEE = ['gg...........gg.', 'ghh.........ghh.', 'ghhh.......ghhs.', '.ghh.......ghh..', '.ghhh.....ghhs..', '..ghh.....ghh...', '..ghhh...ghhs...', '...ghh...ghh....', '...ghhh.ghhs.gg.', '....ghhhhhhkghhs', '..gggggghhhkhhhs', '.ghhhhhhkhhkhhhs', '.ghhhhhhkhhkhhss', '.skkkkkkhhhhhhs.', '..hhhhhhhhhhss..', '...sssssssss....']

const BIG_STAR = ['.......gg.......', '.......gb.......', '......gbbb......', '......gbbb......', '.....gbbbbb.....', 'gggggbbbbbbbbbss', '.glbbbbbbbbbbss.', '..glbbbbbbbbss..', '...glbbbbbbss...', '...glbbbbbbs....', '...gbbbbbbbbs...', '..glbbbbbbbbs...', '..gbbbbs.sbbbs..', '..gbbs.....sbs..', '..s..........s..']

const PICTURES: Record<Emote, readonly Draw[]> = {
  heart: [art(6, 5, ['..bbb....bbb..', '.bgglb..bbbbb.', 'bglbbbbbbbbbbb', 'bgbbbbbbbbbbbs', 'blbbbbbbbbbbbs', 'bbbbbbbbbbbbbs', '.bbbbbbbbbbbs.', '..bbbbbbbbbs..', '...bbbbbbbs...', '....bbbbbs....', '.....bbbs.....', '......bs......'], letters(RED))],
  angry: [art(5, 3, ['.....bb..bb.....', '.....bb..bs.....', '.....bb..bs.....', '....bbb..bbs....', 'bbbbbb....bbbbbb', 'bbbbs......sssss', '................', '................', '................', '................', 'bbbbb......bbbbb', 'sssbbb....bbssss', '....bbb..bbs....', '.....bb..bs.....', '.....bb..bs.....', '.....ss..ss.....'], letters(RED))],
  music: [art(5, 3, ['......bbbbbbbbbb', '......bbbbbbbbbb', '......bbbbbbbbbb', '......bb......bb', '......bb......bb', '......bb......bb', '......bb......bb', '......bb......bb', '......bb......bb', '..llbbbb..llbbbb', '.lbbbbbb.lbbbbbb', '.bbbbbbs.bbbbbbs', '..bbbbs...bbbbs.'], letters(tone('#7c62a8')))],
  laugh: [face, on(8, 7, ['.kk....kk.', 'k..k..k..k', '..........', '..........', 'kkkkkkkkkk', 'kwwwwwwwwk', 'kmmmmmmmmk', '.kmmttmmk.', '..kkkkkk..'], { k: INK, w: '#ffffff', m: '#7a2f34', t: '#e57f74' })],
  sweat: [face, on(8, 8, ['kk.....kk.', 'kk.....kk.', '..........', '..........', '..........', '.kkkkkkk..', '.kwwwwwk..', '..kkkkk...'], { k: INK, w: '#ffffff' }), art(17, 3, ['..l..', '..b..', '.lbb.', '.gbb.', 'lgbbs', 'gbbbs', 'bbbbs', '.sss.'], letters(BLUE))],
  coffee: [
    pix => { for (let j = 0; j < 9; j += 1) { const cut = Math.floor(j / 4); pix.rect(8 + cut, 10 + j, 10 - 2 * cut, 1, j > 1 && j < 7 ? KRAFT.base : PAPER.base).rect(8 + cut, 10 + j, 2, 1, j > 1 && j < 7 ? KRAFT.light : PAPER.glint).rect(16 - cut, 10 + j, 2, 1, j > 1 && j < 7 ? KRAFT.shade : PAPER.shade) } },
    pix => pix.rect(7, 8, 12, 2, '#6b4a52').rect(8, 7, 10, 1, '#8d6a6c'),
    (_pix, all) => { for (const x of [10, 14]) all.rect(x, 2, 1, 1, '#a99db3').rect(x + 1, 3, 1, 2, '#a99db3').rect(x, 5, 1, 1, '#a99db3') },
  ],
  game: [art(4, 5, ['...llll....llll...', '..lbbbbllllbbbbs..', '.lbbkbbbbbbbbrbbs.', '.lbkkkbbbbbbybgbs.', 'lbbbkbbkbbkbbubbbs', 'lbbbbbbbbbbbbbbbbs', 'lbbbbbbbbbbbbbbbbs', 'bbbbbssssssssbbbbs', 'bbbbs........sbbbs', 'bbbs..........sbbs', '.ss............ss.'], { ...letters(tone('#7a80a8')), k: '#2a2740', r: '#ff8a70', y: '#f7cf5e', g: '#6fe0a4', u: '#8fc8ff' })],
  water: [
    pix => { for (let j = 0; j < 14; j += 1) { const cut = Math.floor(j / 5); pix.rect(7 + cut, 4 + j, 12 - 2 * cut, 1, j < 4 ? '#e6f1f2' : j === 4 ? '#b5e0ee' : BLUE.light).rect(17 - cut, 4 + j, 2, 1, j < 4 ? '#c9dde2' : BLUE.base) } },
    (_pix, all) => all.rect(9, 6, 1, 9, '#ffffff').rect(13, 11, 2, 2, '#c4e8f3').rect(11, 14, 1, 1, '#c4e8f3'),
  ],
  book: [
    pix => pix.rect(8, 15, 13, 3, PAPER.base).rect(8, 16, 13, 1, PAPER.shade),
    pix => slab(pix, 6, 3, 15, 12, tone('#4f86a0'), 0).rect(6, 3, 3, 15, tone('#4f86a0').shade),
    (_pix, all) => all.rect(11, 6, 7, 1, GOLD.light).rect(11, 8, 5, 1, GOLD.light).rect(16, 14, 2, 6, RED.base),
  ],
  star: [art(5, 3, BIG_STAR, letters(GOLD))],
  coin: [(_pix, all) => all.put(coin(0), 6, 3)],
  rock: [art(5, 4, ROCK, HAND)],
  paper: [art(4, 3, FLAT, HAND)],
  scissors: [art(5, 3, VEE, HAND)],
  question: [art(8, 4, ['..lllbbb..', '.lbbbbbbb.', 'lbbb..bbbs', 'lbb....bbs', '.......bbs', '......bbbs', '....bbbbs.', '....bbbs..', '....bbs...', '..........', '....bbs...', '....bbs...', '....sss...'], letters(tone('#3d6fb8')))],
  idea: [
    pix => pix.oval(13, 8.5, 5.5, 5.5, (dx, dy) => (dx + dy > 0.6 ? GOLD.light : '#ffe88a')).rect(11, 13, 4, 1, GOLD.light).rect(9, 6, 2, 3, '#fffdf0'),
    pix => pix.rect(11, 14, 4, 2, '#b9c0cc').rect(11, 16, 4, 1, '#8b90a5').rect(12, 17, 2, 1, '#8b90a5'),
    (_pix, all) => { for (const [x, y, x1, y1] of [[4, 9, 5, 9], [20, 9, 21, 9], [5, 3, 6, 4], [20, 3, 19, 4], [5, 15, 6, 14], [20, 15, 19, 14]] as const) all.line(x, y, x1, y1, GOLD.shade) },
  ],
  gift: [
    pix => slab(pix, 6, 10, 15, 8, RED, 0).rect(12, 10, 3, 8, GOLD.base),
    pix => slab(pix, 5, 7, 17, 4, RED, 0).rect(12, 7, 3, 4, GOLD.light),
    art(8, 3, ['.bb.....bb.', 'b.lb...lb.b', 'bb.bblbb.bb', '.bbbbbbbbb.'], letters(GOLD)),
  ],
  pizza: [art(5, 3, ['....bbbbbbbb....', '..bbllllllbbbb..', '.blllbbbbbbbbbs.', 'bbbssssssssssbbs', '.yyyyyyyyyyyyyy.', '..yyrryyyyyyyz..', '..yrrrryyyrrrz..', '...rrrryyrrrr...', '...yrryyyyrrz...', '....yyyyyyyy....', '....yyyrryyz....', '.....yrrrry.....', '.....yyrryz.....', '......yyyy......', '......yyyz......', '.......yy.......'], { ...letters(CRUST), y: CHEESE.base, z: CHEESE.shade, r: SALAMI.base })],
  ball: [(_pix, all) => all.put(football(0), 6, 3)],
  talk: [on(4, 6, ['kk.....kk.......', 'kk.....kk.......', 'kk.....kk.......', 'kkkkk..kk..kkkk.', 'kk..kk.kk.....kk', 'kk..kk.kk..kkkkk', 'kk..kk.kk.kk..kk', 'kk..kk.kk.kk..kk', 'kkkkk..kk..kkkkk'], { k: INK })],
  cry: [face, on(7, 7, ['kkkk....kkkk', '.tt......tt.', '.tt......tt.', '.tt..kk..tt.', '.tt.kmmk.tt.', '.tt.kmmk.tt.', '.tt.kkkk.tt.', '.tt......tt.', '.tt......tt.', '.uu......uu.'], { k: INK, t: BLUE.light, u: BLUE.base, m: '#7a2f34' })],
  cool: [face, on(4, 7, ['kkkkkkkkkkkkkkkkkk', '..kwkkkk..kwkkkk..', '..kkkkkk..kkkkkk..', '...kkkk....kkkk...', '..................', '..................', '.......k....k.....', '........kkkk......'], { k: INK, w: '#b9c6e6' })],
}

export function emote(name: Emote): Pix {
  return shape(26, 27, false).put(lay(26, 27)(...PICTURES[name])(), 0, 0)
}

// ---- the scuffle

const DUST = tone('#f3eadb', 0.5)
// A puff has a soft line where it lies in front of another one, and only the whole cloud has a dark one.
const puff = (cx: number, cy: number, r: number): Draw => pix => pix.oval(cx, cy, r, r, (dx, dy, _x, y) => {
  const n = dx * 0.5 + dy * 0.85 + (y - 36) / 90

  return Math.hypot(dx, dy) > 1 - 1.2 / r ? (n < 0.1 ? DUST.shade : null) : n < -0.45 ? DUST.glint : n > 0.45 ? '#e4d3c4' : DUST.base
})

const SHIRTS = [tone('#4f86a0'), tone('#b5584a')] as const
const HANDS = [[SKIN, '#8a4f42'], [tone('#b97a4e', 0.8), '#5f3526']] as const
const limb = (i: 0 | 1) => ({ p: SHIRTS[i].base, q: SHIRTS[i].light, r: SHIRTS[i].shade, w: '#fbf4e2', h: HANDS[i][0].base, g: HANDS[i][0].light, s: HANDS[i][0].shade, d: HANDS[i][1], b: '#6b4a52', c: '#8d6a6c', k: '#4a3440' })
const FIST = ['..................ggggg..', '.................ghhhhhs.', '................ghhhhhhhs', 'qqqqqqqqqqqqqqwghhhhhdddd', 'ppppppppppppppwhhhhhhhhhs', 'ppppppppppppppwggggghdddd', 'ppppppppppppppghhhhhdhhhs', 'ppppppppppppppghhhhhdhhhs', 'pppppppppppppphdddddhdddd', 'rrrrrrrrrrrrrrwhhhhhhhhhs', '................hhhhhhhs.', '.................ssssss..']
const PUNCH = ['..gg..gg..gg...', '.ghhdghhdghhdgg.', '.ghhdhhhdhhhdhhs', '.ghhdhhhdhhhdhhs', '.ghhdhhhdhhhdhhs', '.ddddddddddhdhhs', '.gggggggghhdhhhs', '.ghhhhhhhhhdhhs.', '.dddddddddhhhhs.', '..hhhhhhhhhhhs..', '...wwwwwwwwww...', '...qpppppppr....', '...qpppppppr....', '...qpppppppr....', '...qpppppppr....', '...qpppppppr....', '...qpppppppr....', '...qpppppppr....', '...qpppppppr....', '...qpppppppr....']
const KICK = ['....................ccc..', '...................cbbbk.', '...................cbbbbk', '...................cbbbbk', '..................cbbbbbk', 'qqqqqqqqqqqqqwwpwwcbbbbbk', 'pppppppppppppwwpwwbbbbbbk', 'pppppppppppppwwpwwbbbbbbk', 'pppppppppppppwwpwwbbbbbk.', 'rrrrrrrrrrrrrwwpwwbbbbbbk', '...................bbbbbk']
const HEEL = ['.kkkkk.kkkkkkk.', 'kbbbbbbbbbbbbbb', 'cbbbbbbbbbbbbbb', 'cbbbbbbbbbbbbb.', '.cbbbbbbbbbb...', '.wwwwwww.......', '.wwwwwww.......', '.ppppppp.......', '.wwwwwww.......', '.wwwwwww.......', '.qpppppr.......', '.qpppppr.......', '.qpppppr.......', '.qpppppr.......', '.qpppppr.......', '.qpppppr.......', '.qpppppr.......', '.qpppppr.......']

const SPARK = ['...g...', '...b...', 'gglbbbs', '.gbbbs.', '..bbb..', '.gb.bs.', '.s...s.']
const spark = (x: number, y: number): Draw => art(x, y, SPARK, letters(GOLD))
const swirl = (x: number, y: number): Draw => on(x, y, ['..kkkk..', '.k....k.', 'k..kk..k', 'k.k..k.k', 'k.k.kk.k', 'k..k...k', '.k....k.', '..kkkk..'], { k: '#6d5279' })
const sheet = (x: number, y: number): Draw => art(x, y, ['wwwww..', 'wttwss.', 'wwwwwww', 'wttttww', 'wwwwwww', 'wttttww', 'wwwwwww', 'wttwwww'], { w: '#fffdf6', t: '#a99e92', s: PAPER.deep })
const glasses = (x: number, y: number): Draw => on(x, y, ['.kkk...kkk.', 'kwwwk.kwwwk', 'kwwwkkkwwwk', 'kwwwk.kwwwk', '.kkk...kkk.'], { k: INK, w: '#cfe6ee' })
const wisp = (x: number, y: number): Draw => pix => pix.oval(x, y, 3, 3, DUST.base).rect(x - 2, y - 1, 2, 2, DUST.glint)

type Spot = readonly [x: number, y: number]
type Bit = readonly [rows: readonly string[], x: number, y: number, who: 0 | 1, isFlipped?: boolean]
const thrown = ([rows, x, y, who, isFlipped = false]: Bit): Draw => pix => pix.rows(x, y, isFlipped ? rows.map(row => [...row].reverse().join('')) : rows, limb(who))
const SCENES: readonly { bits: readonly Bit[]; roots: readonly Spot[]; sparks: readonly Spot[]; swirls: readonly Spot[]; wisps: readonly Spot[]; lost: Draw }[] = [
  { bits: [[FIST, 61, 14, 0], [KICK, 2, 33, 1, true], [HEEL, 26, 1, 0]], roots: [[60, 22], [28, 41], [32, 24]], sparks: [[8, 14], [79, 42]], swirls: [[42, 36]], wisps: [[5, 57], [82, 56]], lost: sheet(54, 1) },
  { bits: [[PUNCH, 50, 1, 1], [KICK, 61, 32, 0], [FIST, 2, 20, 0, true]], roots: [[57, 25], [60, 40], [28, 28]], sparks: [[26, 2], [78, 17]], swirls: [[36, 42], [2, 42]], wisps: [[81, 53], [12, 11]], lost: glasses(37, 1) },
  { bits: [[FIST, 2, 14, 1, true], [HEEL, 48, 1, 1], [FIST, 61, 33, 0]], roots: [[28, 22], [53, 24], [60, 41]], sparks: [[76, 14], [2, 38]], swirls: [[38, 32]], wisps: [[82, 57], [6, 54]], lost: sheet(33, 1) },
  { bits: [[PUNCH, 24, 1, 0], [KICK, 61, 15, 1], [KICK, 2, 32, 0, true]], roots: [[31, 25], [60, 23], [28, 40]], sparks: [[8, 15], [78, 38]], swirls: [[46, 38], [60, 2]], wisps: [[4, 55], [83, 55]], lost: glasses(42, 2) },
]
// From the back to the front: the middle of a row, how far apart its puffs are, how many there are and their size.
const HEAP = [[18, 13, 3, 9.5], [29, 15, 4, 11], [41, 16, 4, 11.5], [53, 11, 6, 9]] as const

export const CLOUD: { w: 88; h: 64; frames: 4 } = { w: 88, h: 64, frames: 4 }
export function cloud(frame: Turn): Pix {
  const { bits, roots, sparks, swirls, wisps, lost } = SCENES[frame]!
  const heap: Draw = pix => {
    for (const [j, [y, gap, n, r]] of HEAP.entries()) for (let i = 0; i < n; i += 1) {
      const [a, b] = [((i * 3 + j + frame) % 4) - 1.5, ((i + j * 3 + frame * 3) % 4) - 1.5]
      puff(44 + (i - (n - 1) / 2) * gap + a, j < 3 ? y + b : y, r + ((i + j + frame) % 3) * (j < 3 ? 0.7 : 0.3))(pix, pix)
    }
  }

  return lay(CLOUD.w, CLOUD.h)(
    ...wisps.map(([x, y]) => wisp(x, y)),
    heap,
    lost,
    ...bits.map(thrown),
    (_pix, all) => { for (const [x, y] of roots) puff(x, y, 9)(all, all) },
    ...sparks.map(([x, y]) => spark(x, y)),
    ...swirls.map(([x, y]) => swirl(x, y)),
  )()
}

const SMALL_STARS = [
  { rows: ['..b..', 'bbbbb', '.bbb.', '.b.b.'], c: tone('#c79a4e') },
  { rows: ['...g...', '..gbb..', 'ggbbbbs', '.gbbbs.', '.bbsbb.', '.s...s.'], c: tone('#e2ad48') },
  { rows: ['....g....', '...gbb...', 'ggggbbbss', '.glbbbbs.', '..bbbbb..', '.gbbsbbs.', '.bs...bs.'], c: GOLD },
] as const

// Three stars that are all the same, so a third of the way round is the whole of it.
export function dizzy(frame: Turn): Pix {
  const stars = [0, 1, 2].map(i => ((i + frame / 4) / 3) * 2 * Math.PI).map(a => ({ x: 18 + 12.5 * Math.cos(a), y: 6.8 + 3 * Math.sin(a), near: Math.sin(a) })).sort((a, b) => a.near - b.near)

  return lay(36, 14)(...stars.map(({ x, y, near }) => {
    const { rows, c } = SMALL_STARS[near < -0.4 ? 0 : near < 0.4 ? 1 : 2]!

    return art(Math.round(x - rows[0]!.length / 2), Math.round(y - rows.length / 2), rows, letters(c))
  }))()
}

// ---- what comes by

const BOX = tone('#dcc094', 0.55)
const front = (y: number): Draw => pix => pix.rect(1, y, 50, 6, BOX.shade).rect(1, y, 50, 1, BOX.light).rect(1, y + 5, 50, 1, BOX.deep).rect(22, y + 1, 8, 2, BOX.deep)
const slanted = (pix: Pix, y: number, h: number, c: string) => { for (let j = 0; j < h; j += 1) { const cut = Math.floor(((h - 1 - j) * 4) / h); pix.rect(1 + cut, y + j, 50 - 2 * cut, 1, c) } }

export function pizza(isOpen: boolean): Pix {
  if (!isOpen) return lay(52, 24)(
    front(17),
    pix => { slanted(pix, 1, 16, BOX.base); pix.rect(5, 1, 42, 1, BOX.glint) },
    (_pix, all) => all.oval(26, 9, 15, 7, RED.base).rows(18, 4, ['.bbbbbbbbbbbbbb.', 'bbbbbbbbbbbbbbbb', '.yyyyyyyyyyyyyy.', '..yyrryyyyrryy..', '...yrryyyyrry...', '.....yyrryyy....', '......yrryy.....', '.......yyy......', '........y.......'], { b: '#e9a65a', y: '#fbe08a', r: SALAMI.base }),
  )()

  return lay(52, 36)(
    pix => { slab(pix, 4, 1, 44, 15, BOX, 1).rect(7, 3, 1, 12, BOX.shade).rect(44, 3, 1, 12, BOX.deep).rect(8, 3, 36, 1, BOX.shade).oval(20, 9, 4, 2, BOX.shade).oval(31, 11, 3, 1.5, BOX.shade) },
    front(29),
    pix => { slanted(pix, 15, 14, BOX.base); pix.rect(5, 15, 42, 2, BOX.shade) },
    // One slice is gone already.
    pix => pix.oval(26, 22, 20.5, 6.5, (dx, dy) => {
      const [far, a] = [Math.hypot(dx, dy), Math.atan2(dy, dx) / (Math.PI / 3)]
      if (a > 0.1 && a < 1) return null

      return far > 0.84 ? (dy > 0.2 ? CRUST.shade : CRUST.base) : far > 0.74 ? '#f8dc8c' : Math.abs(a - Math.round(a)) * far < 0.045 ? CHEESE.shade : CHEESE.base
    }),
    (_pix, all) => { for (const [x, y] of [[24, 25], [13, 23], [14, 19], [24, 17], [34, 19]] as const) all.rect(x, y, 4, 2, SALAMI.base).rect(x + 1, y - 1, 2, 1, SALAMI.light) },
  )()
}

export function slice(): Pix {
  return lay(14, 12)(art(1, 1, ['.bllllbbbbb.', 'bbbbbbbbbbbs', '.yyyyyyyyyz.', '.yyrryyyyyz.', '..yrryyrry..', '...yyyyrr...', '...yyyyyz...', '....yrry....', '.....yy.....', '.....yz.....'], { ...letters(CRUST), y: CHEESE.base, z: CHEESE.shade, r: SALAMI.base }))()
}

const FUR = tone('#a9a3b0')
export function mouse(frame: Beat): Pix {
  return lay(22, 12)(
    frame === 0 ? art(1, 2, ['t.......', '.t......', '.t......', '..tt....', '....tt..'], { t: '#d99a96' }) : art(1, 4, ['........', '.tt.....', 't..t....', '....ttt.'], { t: '#d99a96' }),
    pix => { for (const x of frame === 0 ? [8, 17] : [10, 14]) pix.rect(x, 9, 2, 2, FUR.shade) },
    art(7, 3, ['.....bbb.....', '..llllllbbb..', '.lbbbbbbbbbb.', 'lbbbbbbbbbbbb', 'bbbbbbbbbbbbb', 'bbbbbbbbbbb..', '.sssssssss...'], letters(FUR)),
    art(13, 1, ['bpp.', 'bppb', '.bb.'], { b: FUR.light, p: '#e9a9a6' }),
    (_pix, all) => all.rect(17, 5, 1, 2, INK).rect(20, 6, 1, 1, '#d8706a'),
  )()
}

const STEEL = tone('#8f97bd', 0.9)
const LAMPS = [['#ffd98a', '#a08a6a'], ['#f7a08c', '#8f6470'], ['#a9f0dc', '#5f8f92']] as const
export function ufo(beat: Beat): Pix {
  return lay(30, 16)(
    pix => pix.oval(15, 6, 6, 5, (dx, dy) => (dx + dy < -0.6 ? '#e4f7f2' : dx > 0.5 ? '#7fb9bd' : '#a5dcd6')),
    (_pix, all) => all.rows(13, 3, ['.gg.', 'gggg', 'kggk', '.gg.'], { g: '#7fb86a', k: INK }),
    pix => pix.oval(15, 8.5, 13.5, 3.6, (dx, dy) => (dy < -0.3 ? STEEL.light : dy > 0.4 ? STEEL.deep : dx > 0.4 ? STEEL.shade : STEEL.base)),
    (_pix, all) => { for (const [i, x] of [4, 9, 14, 19, 24].entries()) all.rect(x, 8, 2, 2, LAMPS[i % 3]![(i + beat) % 2]!) },
  )()
}

const FACES = [
  ['....llll....', '..llbbbbbb..', '.lbbbddbbbs.', '.lbbddddbbs.', 'lbbddbbbbbbs', 'lbbbdddbbbbs', 'lbbbbbdddbbs', 'lbbbbbbddbbs', '.bbbddddbbs.', '.bbbbddbbss.', '..bbbbbsss..', '....ssss....'],
  ['..llll..', '.lbbbbb.', 'lbbddbbs', 'lbdddbbs', 'lbdbbbbs', 'lbddbbbs', 'lbbdddbs', 'lbbbbdbs', 'lbdddbbs', 'bbbddbss', '.bbbbss.', '..ssss..'],
  ['..ssss..', '.sbbbbb.', 'sbbbbbbl', 'sbbllbbl', 'sblbbsbl', 'sblbbsbl', 'sblbbsbl', 'sblbbsbl', 'sbbssbbl', 'sbbbbbbl', '.sbbbbl.', '..ssll..'],
] as const
export function coin(frame: Turn): Pix {
  if (frame === 0) return lay(14, 14)(art(1, 1, FACES[0], letters(GOLD)))()
  if (frame === 2) return lay(14, 14)(pix => pix.rect(6, 1, 2, 12, GOLD.shade).rect(6, 2, 1, 10, GOLD.light))()

  return lay(14, 14)(art(3, 1, FACES[frame === 1 ? 1 : 2], letters(GOLD)))()
}

export function envelope(): Pix {
  const c = tone('#c24a3f')

  return lay(12, 16)(
    pix => slab(pix, 1, 1, 10, 14, c, 0),
    (_pix, all) => all.line(1, 1, 5, 5, c.deep).line(10, 1, 6, 5, c.deep).box(4, 6, 4, 4, GOLD.light, 1),
  )()
}

export function snowball(): Pix {
  return lay(8, 8)(pix => pix.oval(4, 4, 3, 3, (dx, dy) => (dx + dy > 0.5 ? '#c3d3e6' : '#ffffff')))()
}

const LEATHER = [
  ['....wwww....', '..wkwwwwkw..', '.wkkwwwwkkw.', '.kkwwkkwwkk.', 'wwwwkkkkwwww', 'wwwkkkkkkwws', 'wwwwkkkkwwws', 'kwwwkkkkwwsk', '.kwwwwwwwsk.', '.wwwwwwwwss.', '..wwkkkkss..', '....kkkk....'],
  ['....kkkw....', '..wwkkwwww..', '.wwwwwwwwkk.', '.wwwwwkwwkk.', 'kwwwkkkkwwkw', 'kkwwkkkkkwws', 'kkwkkkkkwwws', 'kwwwwkkkwwws', '.wwwwwkwwss.', '.wkkwwwwwkk.', '..kkwwwsks..', '....wsss....'],
] as const
export function football(frame: Beat): Pix {
  return lay(14, 14)(art(1, 1, LEATHER[frame], { w: '#fdf9f2', s: '#d3c9d3', k: '#443648' }))()
}

export function wateringCan(): Pix {
  const c = tone('#6fa08c')
  const loop: Draw = pix => pix.oval(7.5, 10, 6, 7, (dx, dy) => (Math.hypot(dx * 1.45, dy * 1.4) < 1 ? null : dy < -0.4 ? c.light : c.base))

  return lay(26, 20)(
    loop,
    pix => bar(pix, 16, 16, 21, 6, 3, c),
    pix => bar(pix, 18, 3, 24, 6, 2, c),
    pix => slab(pix, 7, 7, 11, 12, c, 0).rect(8, 7, 9, 1, c.deep).rect(7, 15, 11, 1, c.shade),
  )()
}

export function cup(): Pix {
  return lay(12, 12)(
    pix => pix.rect(2, 4, 8, 4, PAPER.base).rect(3, 8, 6, 3, PAPER.base).rect(2, 5, 8, 3, KRAFT.base).rect(3, 8, 6, 1, KRAFT.base).rect(8, 4, 2, 4, KRAFT.shade),
    pix => pix.rect(1, 2, 10, 2, '#6b4a52').rect(2, 1, 8, 1, '#8d6a6c'),
  )()
}
