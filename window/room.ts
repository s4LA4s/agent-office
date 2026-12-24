// The cosy room: every picture of it, one dot to one pixel at a zoom of 2.
import { Pix, edge, hex, hsl, tone } from '../hooks/people/brush'
import type { Tone } from '../hooks/people/brush'
import { speck } from '../hooks/people/kit'

export { bubble, paper, paperBubble } from './signs'
export type { Paper, Sign } from './signs'

export const WOOD = tone('#c9824c')
export const DARK = tone('#9c5a36')
const RAIL = tone('#b98a5e')
const SOFA = '#5f8aa6'
const PAD = tone('#e6b95a')
export const METAL = tone('#a3abbd', 0.9)
export const LEAF = tone('#5aa85f')
const POT = tone('#c9704c')
export const BRASS = tone('#e2b04a')
const VIOLET = tone('#6a569c')
export const PAPER = tone('#fbf4e2', 0.6)
const CURTAIN = tone('#c96f5a')
const BOARDS = ['#e6d6b4', '#e1cfaa', '#eadcbe'] as const
const RUGS = ['#8fb39a', '#8f9cc9', '#cf9f68', '#c98a8a', '#82a7ad', '#aba37e'] as const
export const SPINES = ['#b5483a', '#e6b95a', '#5f8aa6', '#6f9b5a', '#d9d3e4', '#8a5a7a', '#d98a5f', '#3f7d6e', '#e9d8b0', '#4d5a8a'] as const

const lighter = (color: string, by: number) => {
  const [h, s, l] = hsl(color)

  return hex([h, s, l + by])
}
export const between = (a: string, b: string) => {
  const [h, s, l] = hsl(a)

  return hex([h, s, (l * 2 + hsl(b)[2]) / 3])
}

// ---- the hall

export function floor(): Pix {
  const [w, h, long, high] = [640, 200, 64, 10]
  const pix = new Pix(w, h)
  for (let y = 0; y < h; y += 1) {
    const row = Math.floor(y / high)
    // Steps of 29 keep the joints of two rows apart, those of the last and the first row too.
    const shift = (row * 29) % long
    const j = y % high
    for (let x = 0; x < w; x += 1) {
      const plank = Math.floor((x + shift) / long) % (w / long)
      const tint = speck(plank, row, 5)
      const i = (x + shift) % long
      const bright = j === 0 ? 0.022 : j === high - 1 ? -0.06 : i === 0 ? -0.05 : i === 1 ? 0.015 : 0
      const grain = (j === 3 || j === 6) && speck(Math.floor(x / 10), row * 3 + j, 9) > 0.8 ? -0.018 : 0
      const board = tint < 0.33 ? BOARDS[0] : tint < 0.7 ? BOARDS[1] : BOARDS[2]
      pix.set(x, y, bright || grain ? lighter(board, bright + grain) : board)
    }
  }

  return pix
}

export function wall(): Pix {
  const [w, h, panels] = [688, 76, 28]
  const pix = new Pix(w, h)
  const [plain, panel] = [tone('#f4e8cf', 0.5), tone('#e4cfa9', 0.6)]
  pix.rect(0, 0, w, h, plain.base)
  const speckled = between(plain.base, plain.shade)
  for (let y = 0; y < 6; y += 1) for (let x = y % 2; x < w; x += 2) pix.set(x, y, speckled)
  pix.rect(0, 46, w, 4, RAIL.base).rect(0, 46, w, 1, RAIL.glint).rect(0, 49, w, 1, RAIL.shade).rect(0, 50, w, 20, panel.base).rect(0, 50, w, 1, panel.shade)
  for (let i = 0; i < panels; i += 1) {
    const x = 2 + Math.round((i * w) / panels)
    pix.rect(x, 53, 20, 14, panel.light).rect(x, 53, 20, 1, panel.shade).rect(x, 53, 1, 14, panel.shade).rect(x + 1, 66, 19, 1, panel.glint).rect(x + 19, 54, 1, 13, panel.glint)
  }

  return pix.rect(0, 70, w, 6, RAIL.shade).rect(0, 70, w, 1, RAIL.light).rect(0, 75, w, 1, RAIL.deep)
}

export function frames(): Pix {
  const pix = new Pix(50, 30)
  pix.box(1, 1, 24, 28, DARK.base, 1).rect(2, 1, 22, 1, DARK.light).rect(4, 4, 18, 22, '#f6ecd6').rect(6, 6, 14, 18, '#9fc9b4').rect(6, 17, 14, 7, '#5f9a7a').oval(15, 11, 3, 3, '#f2b95a').rect(6, 20, 6, 4, '#3f7d6e')
  pix.box(29, 7, 20, 18, DARK.base, 1).rect(30, 7, 18, 1, DARK.light).rect(32, 10, 14, 12, '#f6ecd6').rect(35, 15, 3, 5, '#d8604a').rect(39, 12, 3, 8, '#e6b95a').rect(43, 17, 2, 3, '#5f8aa6')

  return edge(pix, false)
}

// The two ends are whole posts of 6 columns; what is between them can be cut anywhere.
export function screen(): Pix {
  const [w, h] = [640, 62]
  const pix = new Pix(w, h)
  const cloth = tone('#7f9aa0', 0.7)
  pix.rect(1, 8, w - 2, 48, cloth.base)
  for (let y = 9; y < 55; y += 1) for (let x = 1 + ((y * 2 + 3) % 4); x < w - 1; x += 4) pix.set(x, y, cloth.light)
  pix.rect(1, 8, w - 2, 1, cloth.shade)
  for (let x = 80; x < w; x += 80) pix.rect(x, 8, 3, 48, WOOD.shade).rect(x, 8, 1, 48, WOOD.light)
  for (const x of [1, w - 5]) pix.rect(x, 8, 4, 48, WOOD.base).rect(x, 8, 1, 48, WOOD.light).rect(x + 3, 8, 1, 48, WOOD.shade)
  pix.rect(5, 9, 1, 47, cloth.shade).rect(w - 6, 9, 1, 47, cloth.shade)
  pix.rect(1, 1, w - 2, 5, WOOD.light).rect(1, 1, w - 2, 1, WOOD.glint).rect(1, 6, w - 2, 2, WOOD.shade)
  pix.rect(1, 56, w - 2, 6, WOOD.shade).rect(1, 56, w - 2, 1, WOOD.light).rect(1, 60, w - 2, 2, WOOD.deep)

  return edge(pix)
}

export function rug(kind: number): Pix {
  const pix = new Pix(122, 66)
  const c = tone(RUGS[kind % RUGS.length]!, 0.8)
  pix.rect(3, 1, 116, 62, c.base).rect(3, 1, 116, 2, c.light).rect(3, 61, 116, 2, c.shade)
  pix.rect(7, 5, 108, 1, c.glint).rect(7, 58, 108, 1, c.glint).rect(7, 5, 1, 54, c.glint).rect(114, 5, 1, 54, c.glint).rect(10, 8, 102, 48, c.light).rect(12, 10, 98, 44, c.base)
  for (let x = 14; x < 108; x += 8) for (const y of [13, 49]) pix.rows(x, y, ['..d..', '.dDd.', '..d..'], { d: c.glint, D: c.deep })
  for (let y = 1; y < 63; y += 3) pix.rect(0, y, 3, 1, c.glint).rect(119, y, 3, 1, c.glint)
  const weave = between(c.base, c.shade)
  for (let y = 4; y < 60; y += 2) for (let x = 4 + (y % 4); x < 118; x += 4) if (pix.get(x, y) === c.base) pix.set(x, y, weave)

  return pix
}

export function roll(): Pix {
  const pix = new Pix(56, 16)
  const c = tone('#b9836c')
  pix.rect(4, 2, 42, 12, c.base).rect(4, 2, 42, 2, c.light).rect(4, 3, 30, 1, c.glint).rect(4, 11, 42, 3, c.shade)
  for (const x of [10, 13, 36, 39]) pix.rect(x, 2, 1, 12, c.glint)
  pix.oval(46, 8, 7, 6.4, c.light).oval(46, 8, 5.4, 4.8, c.shade).oval(46, 8, 4, 3.4, c.light).oval(46, 8, 2.4, 1.8, c.deep)
  for (const x of [20, 28]) pix.rect(x, 2, 2, 12, '#efe2c4').rect(x, 11, 2, 3, '#cdbb95')
  edge(pix, false)
  for (let y = 3; y < 13; y += 3) pix.rect(0, y, 3, 1, c.glint)

  return pix
}

// ---- a desk and what is on it: all 74 x 72, laid over each other

const place = () => new Pix(74, 72)

function table(pix: Pix, x: number, y: number) {
  pix.box(x, y, 64, 21, WOOD.light, 1)
  for (let j = 2; j < 20; j += 6) for (let i = 2; i < 62; i += 1) if (speck(Math.floor(i / 7), j, 3) > 0.25) pix.set(x + i, y + j + (speck(Math.floor(i / 11), j) > 0.6 ? 1 : 0), WOOD.base)
  pix.rect(x + 1, y, 62, 1, WOOD.glint).rect(x, y + 1, 1, 19, WOOD.glint).rect(x + 63, y + 1, 1, 19, WOOD.base)
  pix.rect(x, y + 20, 64, 1, WOOD.glint).rect(x, y + 21, 64, 1, WOOD.base).rect(x + 1, y + 22, 62, 2, WOOD.deep)
  pix.rect(x + 1, y + 24, 62, 12, WOOD.shade).rect(x + 1, y + 24, 2, 12, WOOD.base).rect(x + 60, y + 24, 3, 12, WOOD.deep)
  for (const at of [x + 5, x + 34]) {
    pix.rect(at, y + 25, 25, 1, WOOD.deep).rect(at, y + 25, 1, 9, WOOD.deep).rect(at + 1, y + 33, 24, 1, WOOD.base).rect(at + 24, y + 26, 1, 8, WOOD.base)
    pix.rect(at + 10, y + 29, 6, 2, BRASS.base).rect(at + 10, y + 29, 5, 1, BRASS.glint).rect(at + 10, y + 31, 6, 1, WOOD.deep)
  }
  pix.rect(x + 2, y + 36, 60, 2, DARK.deep)
}

export function chair(color: string): Pix {
  const [pix, c] = [place(), tone(color)]
  pix.box(16, 8, 42, 28, c.base, 4).rect(17, 13, 2, 20, c.light).rect(20, 8, 34, 2, c.light).rect(52, 12, 6, 22, c.shade)

  return edge(pix)
}

export function plainChair(): Pix {
  const [pix, c] = [place(), tone('#5a6480')]
  pix.box(21, 14, 32, 22, c.base, 3).rect(22, 17, 2, 15, c.light).rect(24, 14, 24, 1, c.light).rect(47, 17, 6, 17, c.shade)

  return edge(pix)
}

export function desk(): Pix {
  const pix = place()
  table(pix, 5, 34)
  pix.box(9, 38, 11, 13, WOOD.base, 0).rect(8, 37, 11, 13, PAPER.base).rect(10, 40, 6, 1, PAPER.deep).rect(10, 42, 7, 1, PAPER.deep).rect(10, 44, 5, 1, PAPER.deep)

  return edge(pix)
}

// The shadow falls on the desk, so the outline must not run round it.
function shaded(pix: Pix, x: number, y: number, w: number): Pix {
  edge(pix)
  for (let j = 0; j < 2; j += 1) for (let i = x; i < x + w; i += 1) if (!pix.get(i, y + j)) pix.set(i, y + j, WOOD.base)

  return pix
}

export function laptop(glow: string | null): Pix {
  const [pix, x, y] = [place(), 23, 31]
  pix.box(x, y, 28, 17, METAL.base, 1).rect(x, y + 1, 1, 15, METAL.light).rect(x + 1, y + 1, 26, 1, METAL.light).rect(x + 26, y + 2, 2, 14, METAL.shade).rect(x + 1, y + 15, 26, 1, METAL.shade).rect(x + 1, y + 16, 26, 1, METAL.deep)
  pix.rect(x + 1, y, 26, 1, glow ?? METAL.glint).rect(x + 12, y + 7, 4, 4, glow ?? METAL.light).set(x + 12, y + 7, '#ffffff').set(x + 15, y + 6, METAL.light)

  return shaded(pix, x + 2, y + 17, 29)
}

const lid = (pix: Pix, x: number, y: number) => pix.box(x, y, 28, 6, METAL.base, 1).rect(x + 1, y, 26, 1, METAL.glint).rect(x + 1, y + 5, 26, 1, METAL.shade).rect(x + 12, y + 2, 4, 2, METAL.light)
export const shut = (): Pix => shaded(lid(place(), 23, 39), 25, 45, 28)

export function book(): Pix {
  const [pix, x, y] = [place(), 21, 28]
  const cover = tone('#b5483a')
  pix.box(x, y + 1, 32, 15, cover.base, 1).rect(x + 1, y + 15, 30, 1, cover.deep)
  pix.rect(x + 2, y, 13, 14, PAPER.base).rect(x + 17, y, 13, 14, PAPER.base).rect(x + 15, y + 1, 2, 14, PAPER.deep).rect(x + 13, y, 2, 14, PAPER.shade).rect(x + 2, y, 12, 1, PAPER.glint).rect(x + 17, y, 12, 1, PAPER.glint)
  for (let j = 3; j < 12; j += 2) pix.rect(x + 4, y + j, 5 + ((j * 3) % 4), 1, PAPER.deep).rect(x + 19, y + j, 5 + ((j * 5) % 4), 1, PAPER.deep)

  return edge(pix)
}

function cup(pix: Pix, x: number, y: number, color: string) {
  const c = tone(color, 0.8)
  pix.rect(x + 7, y + 3, 2, 1, c.shade).rect(x + 8, y + 4, 1, 2, c.shade).rect(x + 7, y + 6, 2, 1, c.shade)

  return pix.box(x, y, 7, 9, c.base, 1).rect(x + 1, y, 5, 2, c.glint).rect(x + 2, y + 1, 3, 1, '#6b4030').rect(x + 5, y + 2, 2, 6, c.shade).rect(x + 1, y + 3, 1, 4, c.glint)
}

export const mug = (color: string): Pix => edge(cup(place(), 56, 37, color))

// ---- what somebody carries: the lower edge is the last row of the picture

export function load(): Pix {
  const pix = new Pix(66, 42)
  table(pix, 1, 3)

  return edge(pix, false)
}

export function shutLoad(): Pix {
  const pix = lid(new Pix(32, 12), 2, 3)
  pix.box(1, 9, 30, 2, METAL.shade, 0).rect(1, 9, 30, 1, METAL.light)

  return edge(pix, false)
}

// ---- the sofa: both 92 x 62

export function sofaBack(color = SOFA): Pix {
  const [pix, y, c] = [new Pix(92, 62), 16, tone(color)]
  pix.box(8, y, 76, 24, c.shade, 3)
  for (const x of [11, 47]) pix.box(x, y + 1, 34, 20, c.base, 3).rect(x + 3, y + 1, 26, 2, c.light).rect(x + 1, y + 4, 1, 12, c.light).rect(x + 29, y + 4, 4, 15, c.shade).rect(x + 3, y + 18, 28, 2, c.shade).set(x + 16, y + 10, c.deep).set(x + 17, y + 11, c.light)
  pix.box(15, y + 7, 17, 14, PAD.base, 2).rect(17, y + 7, 12, 1, PAD.glint).rect(16, y + 9, 1, 9, PAD.light).rect(29, y + 9, 3, 11, PAD.shade).rect(20, y + 11, 7, 1, PAD.shade).rect(20, y + 14, 7, 1, PAD.shade)

  return edge(pix)
}

export function sofaFront(color = SOFA): Pix {
  const [pix, y, c] = [new Pix(92, 62), 16, tone(color)]
  pix.rect(10, y + 20, 72, 6, c.light).rect(10, y + 20, 72, 1, c.glint).rect(10, y + 26, 72, 7, c.base).rect(10, y + 33, 72, 3, c.shade).rect(76, y + 21, 6, 15, c.shade).rect(45, y + 20, 2, 16, c.deep).rect(10, y + 36, 72, 2, c.deep)
  for (const x of [2, 80]) pix.box(x, y + 8, 11, 30, c.base, 3).rect(x + 3, y + 8, 5, 2, c.light).rect(x + 1, y + 11, 2, 22, c.light).rect(x + 8, y + 11, 3, 25, c.shade).rect(x + 2, y + 35, 8, 3, c.deep)
  for (const x of [5, 83]) pix.rect(x, y + 38, 5, 3, DARK.shade).rect(x, y + 38, 2, 3, DARK.base)

  return edge(pix)
}

// ---- the wing chair of the advisor: all 50 x 66

const wing = () => new Pix(50, 66)

function wingBehind(pix: Pix): Pix {
  const y = 6
  pix.box(8, y + 1, 34, 44, VIOLET.base, 4).rect(13, y, 24, 2, VIOLET.light).box(12, y + 4, 26, 34, VIOLET.shade, 3)
  pix.box(4, y + 10, 8, 26, VIOLET.base, 2).rect(5, y + 12, 1, 20, VIOLET.light).box(38, y + 10, 8, 26, VIOLET.shade, 2)
  for (const [x, j] of [[17, 8], [31, 8], [24, 12]] as const) pix.rect(x, y + j, 2, 2, BRASS.base).set(x, y + j, BRASS.glint)

  return pix.rect(13, y + 1, 24, 1, BRASS.base).rect(14, y + 1, 12, 1, BRASS.glint)
}

const wingSeat = (pix: Pix): Pix => pix.rect(12, 44, 26, 5, VIOLET.light).rect(12, 49, 26, 11, VIOLET.shade).rect(12, 44, 26, 1, VIOLET.glint)

function wingArms(pix: Pix): Pix {
  const y = 6
  for (const [x, light, base, shade] of [[3, VIOLET.light, VIOLET.base, VIOLET.shade], [37, VIOLET.base, VIOLET.shade, VIOLET.deep]] as const) {
    pix.box(x, y + 28, 10, 26, base, 3).rect(x + 3, y + 28, 5, 2, light).rect(x + 1, y + 31, 1, 20, light).rect(x + 7, y + 31, 3, 22, shade)
    pix.rect(x + 3, y + 31, 4, 1, BRASS.base).box(x + 3, y + 33, 4, 4, shade, 1)
  }
  for (const x of [6, 40]) pix.rect(x, y + 54, 4, 4, DARK.deep).rect(x, y + 54, 1, 4, DARK.base)

  return pix
}

export const wingBack = (): Pix => edge(wingBehind(wing())).put(edge(wingSeat(wing())), 0, 0)
export const wingFront = (): Pix => edge(wingArms(wing()))
export const wingLoad = (): Pix => edge(wingArms(wingSeat(wingBehind(wing()))), false).put(wingBack(), 0, 0).put(wingFront(), 0, 0)

export function tome(): Pix {
  const [pix, y] = [wing(), 36]
  const cover = tone('#7a3d52')
  pix.box(14, y + 1, 22, 12, cover.base, 1).rect(15, y, 9, 11, PAPER.base).rect(26, y, 9, 11, PAPER.base).rect(24, y + 1, 2, 11, PAPER.deep)
  for (let j = 3; j < 10; j += 2) pix.rect(17, y + j, 5, 1, PAPER.deep).rect(28, y + j, 5, 1, PAPER.deep)

  return edge(pix, false)
}

export function lamp(isOn: boolean): Pix {
  const pix = new Pix(28, 54)
  const cloth = tone(isOn ? '#f4cd6a' : '#b39a6a')
  for (let j = 0; j < 15; j += 1) {
    const half = 5 + Math.round(j * 0.42)
    pix.rect(14 - half, 2 + j, half * 2, 1, cloth.base).rect(14 - half, 2 + j, 3, 1, isOn ? '#fff3c2' : cloth.light).rect(14 + half - 4, 2 + j, 4, 1, cloth.shade)
  }
  pix.rect(9, 2, 10, 1, cloth.glint).rect(3, 16, 22, 1, cloth.deep).rect(13, 17, 2, 9, BRASS.shade).rect(13, 17, 1, 9, BRASS.light).box(9, 25, 10, 3, BRASS.base, 1)
  pix.box(2, 28, 24, 5, WOOD.light, 1).rect(3, 28, 22, 1, WOOD.glint).rect(2, 32, 24, 1, WOOD.shade)
  pix.rect(12, 33, 4, 13, WOOD.shade).rect(12, 33, 1, 13, WOOD.light).line(12, 45, 6, 50, WOOD.shade).line(15, 45, 21, 50, WOOD.deep).line(12, 46, 7, 51, WOOD.shade).line(15, 46, 20, 51, WOOD.deep)
  pix.rect(18, 25, 7, 3, '#b5483a').rect(18, 25, 7, 1, '#d9705c').rect(19, 23, 6, 2, '#5f8aa6')

  return edge(pix)
}

// ---- what stands around

const LIGHTS = { yellow: '#f2c14e', green: '#4fd894', red: '#ff6b57' }

export function server(status: 'run' | 'ok' | 'fail', beat: 0 | 1): Pix {
  const pix = new Pix(28, 50)
  const box = tone('#4b5270', 0.8)
  pix.box(2, 2, 24, 8, box.light, 1).rect(3, 2, 22, 1, box.glint).rect(2, 9, 24, 39, box.shade).rect(3, 10, 1, 37, box.light).rect(23, 10, 3, 38, box.deep)
  for (let i = 0; i < 5; i += 1) {
    const y = 12 + i * 7
    const lit = (side: number) => (status === 'ok' ? LIGHTS.green : status === 'fail' ? LIGHTS.red : (i + side + beat) % 2 === 0 ? LIGHTS.green : LIGHTS.yellow)
    pix.rect(5, y, 17, 5, '#23263a').rect(5, y, 17, 1, box.base).rect(7, y + 2, 7, 1, '#3f4561').rect(7, y + 3, 5, 1, '#3f4561').rect(16, y + 2, 2, 2, lit(0)).rect(19, y + 2, 2, 2, lit(1))
  }
  pix.rect(8, 4, 12, 1, box.shade).rect(8, 6, 12, 1, box.shade).rect(3, 47, 22, 1, box.deep)

  return edge(pix)
}

export function leafAt(pix: Pix, cx: number, cy: number, long: number, wide: number, angle: number, c: Tone, isBack = false) {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
  for (let y = -long; y <= long; y += 1) for (let x = -long; x <= long; x += 1) {
    const [u, v] = [x * cos + y * sin, y * cos - x * sin]
    const taper = wide * (1 - 0.35 * Math.max(0, u / long))
    if ((u / long) ** 2 + (v / taper) ** 2 > 1) continue
    pix.set(cx + x, cy + y, isBack || Math.abs(v) < 0.55 ? c.shade : v < 0 === cos >= 0 ? c.light : c.base)
  }
}

export function plant(): Pix {
  const pix = new Pix(36, 46)
  const back = tone(LEAF.shade)
  for (const [x, y, a] of [[18, 12, -1.57], [9, 16, -2.5], [27, 16, -0.6]] as const) leafAt(pix, x, y, 9, 4, a, back, true)
  for (const [x, y, a, l] of [[13, 11, -1.95, 8], [23, 10, -1.2, 8], [7, 22, -2.95, 7], [29, 22, -0.2, 7], [18, 18, -1.57, 8], [11, 26, 2.7, 6], [25, 26, 0.5, 6]] as const) leafAt(pix, x, y, l, 3.6, a, LEAF)
  const vase = new Pix(36, 46)
  for (let j = 0; j < 13; j += 1) {
    const half = 8 - Math.floor(j / 4.5)
    vase.rect(18 - half, 31 + j, half * 2, 1, POT.base).rect(18 - half, 31 + j, 3, 1, POT.light).rect(18 + half - 4, 31 + j, 4, 1, POT.shade)
  }
  vase.box(8, 28, 20, 4, POT.light, 1).rect(9, 28, 18, 1, POT.glint).rect(9, 32, 18, 1, POT.deep).rect(24, 29, 4, 3, POT.base).rect(12, 37, 11, 1, POT.glint)
  edge(pix, false).put(edge(vase), 0, 0)
  for (const [x, y, a] of [[10, 30, 2.6], [26, 30, 0.55]] as const) leafAt(pix, x, y, 5, 3, a, LEAF)

  return pix
}

export function cooler(): Pix {
  const pix = new Pix(26, 52)
  const [water, white] = [tone('#8fc9e0', 0.8), tone('#e9e6dc', 0.8)]
  pix.box(5, 1, 16, 18, water.base, 3).rect(8, 1, 10, 2, water.light).rect(7, 4, 2, 12, '#e8f7fc').rect(17, 4, 3, 13, water.shade).rect(6, 8, 14, 1, water.light).rect(9, 12, 2, 2, '#e8f7fc').rect(13, 10, 1, 1, '#e8f7fc').rect(9, 18, 8, 3, water.shade)
  pix.box(3, 20, 20, 30, white.base, 2).rect(5, 20, 16, 2, white.glint).rect(4, 23, 1, 24, white.glint).rect(19, 22, 4, 28, white.shade)
  pix.box(6, 25, 13, 11, white.shade, 1).rect(7, 26, 11, 9, white.deep).rect(9, 26, 2, 3, '#4d7fd0').rect(14, 26, 2, 3, '#d8604a').rect(8, 33, 9, 1, white.light).rect(9, 30, 3, 3, '#fffaf0')
  pix.rect(7, 40, 11, 1, white.shade).rect(7, 43, 11, 1, white.shade).rect(4, 48, 18, 2, white.deep)

  return edge(pix)
}

export function shelf(): Pix {
  const pix = new Pix(46, 56)
  pix.box(1, 1, 44, 6, WOOD.light, 1).rect(2, 1, 42, 1, WOOD.glint).rect(2, 6, 42, 1, WOOD.shade)
  pix.rect(3, 7, 40, 46, DARK.deep).rect(3, 7, 3, 46, WOOD.base).rect(3, 7, 1, 46, WOOD.light).rect(40, 7, 3, 46, WOOD.shade)
  let n = 0
  for (const [y, tall] of [[7, 13], [23, 13], [39, 11]] as const) {
    pix.rect(6, y, 34, 2, '#2a1c2e')
    const base = y + tall + 1
    for (let x = 7; x < 36; n += 1) {
      const [w, h, c] = [3 + ((n * 7) % 3), tall - 2 - ((n * 5) % 4), tone(SPINES[n % 10]!, 0.9)]
      if (n % 9 === 5 && x < 30) {
        for (let k = 0; k < 3; k += 1) {
          const flat = tone(SPINES[(n + k) % 10]!)
          pix.rect(x, base - 3 * (k + 1), 9 - k, 3, flat.base).rect(x, base - 3 * (k + 1), 9 - k, 1, flat.light)
        }
        x += 10
      } else if (n % 8 === 3) x += 3
      else {
        pix.rect(x, base - h, w, h, c.base).rect(x, base - h, 1, h, c.light).rect(x + w - 1, base - h, 1, h, c.shade).rect(x + 1, base - h + 2, w - 1, 1, c.glint)
        x += w
      }
    }
    pix.rect(6, base, 34, 2, WOOD.light).rect(6, base + 1, 34, 1, WOOD.shade)
  }
  pix.rect(3, 52, 40, 2, WOOD.shade)

  return edge(pix)
}

export function coffee(): Pix {
  const pix = new Pix(72, 64)
  const [top, steel, black] = [tone('#e8dcc4', 0.8), tone('#8d93a6', 0.9), tone('#3d3a50', 0.7)]
  pix.rect(3, 32, 66, 9, top.base).rect(3, 32, 66, 1, top.glint).rect(3, 40, 66, 2, top.shade).rect(4, 42, 64, 2, DARK.deep).rect(4, 44, 64, 17, DARK.base).rect(4, 44, 2, 17, DARK.light).rect(63, 44, 5, 17, DARK.shade).rect(4, 60, 64, 2, DARK.deep)
  for (const x of [8, 28, 48]) pix.rect(x, 46, 16, 12, DARK.shade).rect(x, 46, 16, 1, DARK.deep).rect(x, 46, 1, 12, DARK.deep).rect(x + 1, 57, 15, 1, DARK.light).rect(x + 15, 47, 1, 11, DARK.light).rect(x + 7, 49, 2, 2, BRASS.base)
  pix.box(8, 6, 30, 30, black.base, 2).rect(10, 6, 26, 2, black.glint).rect(9, 9, 1, 24, black.light).rect(33, 8, 5, 28, black.shade).rect(11, 10, 21, 6, steel.base).rect(11, 10, 21, 1, steel.glint).rect(13, 12, 3, 3, '#f6f2e8').set(14, 13, '#d8412f').rect(19, 12, 2, 2, '#4fd894').rect(23, 12, 2, 2, '#f2c14e').rect(27, 12, 3, 2, steel.deep)
  pix.rect(12, 18, 19, 13, '#241f33').rect(15, 18, 5, 3, steel.base).rect(24, 18, 5, 3, steel.base).rect(17, 21, 1, 2, steel.light).rect(26, 21, 1, 2, steel.light).rect(14, 25, 6, 5, '#fffaf0').rect(18, 25, 2, 5, '#dcd3c0').rect(11, 31, 21, 2, steel.shade)
  cup(pix, 43, 25, '#d9705c')
  cup(pix, 53, 25, '#f1ead8')
  pix.box(61, 20, 7, 13, '#c4dfe2', 1).rect(62, 24, 5, 8, '#7a4a34').rect(61, 19, 7, 2, WOOD.base).rect(62, 22, 1, 8, '#ffffff')

  return edge(pix)
}

export function door(): Pix {
  const pix = new Pix(48, 68)
  const glass = tone('#a9d6e5', 0.8)
  pix.rect(1, 1, 46, 67, RAIL.base).rect(1, 1, 46, 1, RAIL.glint).rect(1, 1, 2, 67, RAIL.light).rect(44, 1, 3, 67, RAIL.shade).rect(5, 5, 38, 63, RAIL.deep)
  pix.rect(6, 6, 36, 62, DARK.base).rect(6, 6, 36, 1, DARK.light).rect(6, 6, 1, 62, DARK.light).rect(39, 6, 3, 62, DARK.shade)
  pix.rect(10, 10, 26, 22, DARK.deep).rect(11, 11, 24, 20, glass.base).rect(22, 11, 2, 20, DARK.base).rect(11, 20, 24, 2, DARK.base).line(12, 18, 19, 11, '#eefafd').line(13, 18, 20, 11, '#eefafd').line(25, 29, 32, 22, '#eefafd')
  for (const x of [10, 24]) pix.rect(x, 38, 12, 24, DARK.shade).rect(x, 38, 12, 1, DARK.deep).rect(x, 38, 1, 24, DARK.deep).rect(x + 1, 61, 11, 1, DARK.light).rect(x + 11, 39, 1, 23, DARK.light)
  pix.box(36, 34, 5, 5, BRASS.base, 1).set(37, 35, BRASS.glint).rect(37, 39, 3, 1, DARK.deep)

  return edge(pix)
}

// ---- the window: what is seen through the glass is a picture of 56 x 36

export type Bands = readonly (readonly [end: number, color: string])[]
export function skyIn(view: Pix, bands: Bands) {
  let from = 0
  for (const [end, color] of bands) {
    view.rect(0, from, 56, end - from, color)
    from = end
  }
}

export type Clouds = readonly (readonly [x: number, y: number, w: number])[]
export const FAIR: Clouds = [[5, 5, 14], [8, 3, 8], [35, 8, 14], [39, 6, 7]]
export function cloudsIn(view: Pix, clouds: Clouds, top: string, under: string) {
  for (const [x, y, w] of clouds) view.rect(x, y, w, 3, top).rect(x + 1, y + 3, w - 3, 1, under)
}

// The first row of the far and of the nearer hill in a column of the glass.
export const crestsAt = (x: number) => [29 - Math.round(4 + 2.5 * Math.sin(x / 9)), 36 - Math.round(7 + 3 * Math.sin(x / 13 + 2))] as const
export function hillsIn(view: Pix, far: string, near: string) {
  for (let x = 0; x < 56; x += 1) {
    const [top, nearer] = crestsAt(x)
    view.rect(x, top, 1, 36 - top, far).rect(x, nearer, 1, 36 - nearer, near)
  }
}

export const treeIn = (view: Pix, leaves: string, lit: string, trunk: string) => view.oval(45, 23, 5, 6, leaves).oval(43, 21, 2.5, 3, lit).rect(44, 28, 2, 5, trunk)

export function framed(view: Pix): Pix {
  const pix = new Pix(86, 56)
  pix.rect(12, 4, 62, 42, PAPER.base).rect(12, 4, 62, 1, PAPER.glint).rect(12, 4, 1, 42, PAPER.glint).rect(72, 4, 2, 42, PAPER.shade).put(view, 15, 7)
  pix.rect(42, 7, 3, 36, PAPER.base).rect(44, 7, 1, 36, PAPER.shade).rect(15, 24, 56, 2, PAPER.base).rect(15, 26, 56, 1, PAPER.shade)
  for (const [x, isRight] of [[5, false], [68, true]] as const) for (let j = 0; j < 42; j += 1) {
    const w = j < 24 ? 14 - Math.floor(j / 4) : 8 + Math.floor((j - 24) / 5)
    const left = isRight ? x + 13 - w : x
    for (let i = 0; i < w; i += 1) pix.set(left + i, 3 + j, (i + (isRight ? 1 : 0)) % 4 === 0 ? CURTAIN.shade : i % 4 === 1 ? CURTAIN.light : CURTAIN.base)
    if (j === 23 || j === 24) pix.rect(left, 3 + j, w, 1, BRASS.base)
  }
  pix.rect(2, 1, 82, 3, DARK.base).rect(2, 1, 82, 1, DARK.light).rect(1, 0, 3, 5, BRASS.base).rect(82, 0, 3, 5, BRASS.base)
  pix.rect(9, 46, 68, 4, WOOD.light).rect(9, 46, 68, 1, WOOD.glint).rect(9, 50, 68, 2, WOOD.shade)

  return edge(pix, false)
}

export function windows(): Pix {
  const view = new Pix(56, 36)
  skyIn(view, [[9, '#7fc0e4'], [18, '#98cfe9'], [25, '#b6e0ee'], [36, '#cfeaf0']])
  cloudsIn(view, FAIR, '#f7fcfd', '#d9eef4')
  hillsIn(view, '#9ccfa0', '#6fb274')
  treeIn(view, '#4f9a5a', '#7cc276', '#7a4a34')

  return framed(view)
}

export function dial(): Pix {
  const pix = new Pix(28, 28)
  pix.oval(14, 14, 12.4, 12.4, WOOD.shade).oval(13.5, 13.5, 11.9, 11.9, WOOD.base).oval(14, 14, 10, 10, '#fffaf0')
  pix.over(4, 4, 20, 20, (c, x, y) => (c === '#fffaf0' && x + y > 34 ? '#ebe1cc' : c)).rect(5, 5, 3, 1, WOOD.glint)
  for (const [x, y] of [[13, 5], [13, 21], [5, 13], [21, 13]] as const) pix.rect(x, y, 2, 2, '#7a5a48')

  return pix
}

export function clock(): Pix {
  const pix = dial()
  pix.rect(13, 8, 2, 7, '#3a2a3f').rect(13, 13, 6, 2, '#3a2a3f').rect(13, 13, 2, 2, '#d8604a')

  return edge(pix, false)
}

// ---- the office cat, which looks to the right

const [FUR, CREAM, EYE] = [tone('#e59a52'), '#fbe6c4', '#2c2338']

export function cat(pose: 'a' | 'b' | 'asleep'): Pix {
  const pix = new Pix(38, 24)
  if (pose === 'asleep') return curled(pix)
  const [isFirst, lift] = [pose === 'a', pose === 'b' ? 1 : 0]
  for (const x of isFirst ? [11, 23] : [7, 27]) pix.rect(x, 18, 3, 4, FUR.shade)
  pix.box(6, 9 - lift, 22, 11, FUR.base, 4).rect(9, 9 - lift, 14, 2, FUR.light).rect(8, 17 - lift, 19, 3, FUR.shade)
  for (const x of [11, 15, 19]) pix.rect(x, 9 - lift, 2, 5, FUR.shade)
  const tip = isFirst ? 2 : 3
  for (const i of [0, 1]) pix.line(6, 15 + i, tip, 11 + i, FUR.base).rect(tip + i, 6, 1, 6, i === 0 ? FUR.base : FUR.light)
  pix.rect(tip, 5, 2, 2, CREAM)
  for (const x of isFirst ? [6, 25] : [11, 21]) pix.rect(x, 18, 3, 5, FUR.base).rect(x, 22, 3, 1, CREAM)
  const y = 2 - lift
  pix.box(22, y + 3, 13, 12, FUR.base, 2).rect(23, y, 3, 4, FUR.base).rect(31, y, 3, 4, FUR.base).rect(24, y + 1, 1, 2, '#f2a7a0').rect(32, y + 1, 1, 2, '#f2a7a0').rect(24, y + 3, 8, 1, FUR.light).rect(27, y + 3, 1, 3, FUR.shade).rect(29, y + 3, 1, 3, FUR.shade)
  pix.box(25, y + 10, 8, 5, CREAM, 1).rect(25, y + 7, 2, 3, EYE).rect(31, y + 7, 2, 3, EYE).set(25, y + 7, '#ffffff').set(31, y + 7, '#ffffff').rect(28, y + 10, 2, 1, '#d8706a')

  return edge(pix)
}

function curled(pix: Pix): Pix {
  pix.oval(17, 17, 14, 7.5, (dx, dy) => (dx * 0.5 + dy > 0.45 ? FUR.shade : dx * 0.4 + dy < -0.5 ? FUR.light : FUR.base)).rect(0, 23, 38, 1, null)
  for (const x of [10, 14, 18]) pix.rect(x, 11, 2, 4, FUR.shade)
  const [head, tail] = [new Pix(38, 24), new Pix(38, 24)]
  head.box(21, 11, 13, 11, FUR.base, 2).rect(22, 8, 3, 4, FUR.base).rect(30, 8, 3, 4, FUR.base).rect(23, 9, 1, 2, '#f2a7a0').rect(31, 9, 1, 2, '#f2a7a0').rect(23, 11, 8, 1, FUR.light).rect(26, 11, 1, 3, FUR.shade).rect(28, 11, 1, 3, FUR.shade)
  head.box(24, 17, 8, 4, CREAM, 1).rect(23, 16, 3, 1, EYE).rect(29, 16, 3, 1, EYE).rect(27, 17, 2, 1, '#d8706a')
  tail.box(6, 19, 19, 4, FUR.base, 1).rect(7, 19, 15, 1, FUR.light).rect(22, 19, 3, 4, CREAM)

  return edge(pix).put(edge(head, false), 0, 0).put(edge(tail), 0, 0)
}

export type Level = 0 | 1 | 2
export const levelOf = (files: number): Level => (files < 3 ? 0 : files < 10 ? 1 : 2)

// The files of a session as a pile of paper on the floor, higher for more files. 36 x 50 with room for the ring.
export function pile(level: Level): Pix {
  const pix = new Pix(36, 50)
  const sheet = tone('#f4ead2', 0.7)
  const folders = ['#c98a4a', '#6f93a8', '#b5685a', '#7f9f78'].map(color => tone(color, 0.8))
  const layers = [4, 6, 9][level]!
  for (let i = 0; i < layers; i += 1) {
    const [x, y] = [6 + [0, 1, -1, 2, 0, 1, -1, 0, 1][i]!, 43 - i * 3]
    const c = i % 3 === 1 ? folders[Math.floor(i / 3) % 4]! : sheet
    pix.rect(x, y, 23, 3, c.base).rect(x, y, 23, 1, c.light).rect(x, y + 2, 23, 1, c.shade).rect(x + 20, y, 3, 3, c.shade)
  }
  const [x, y] = [6, 43 - layers * 3 - 8]
  pix.rect(x, y, 23, 11, sheet.base).rect(x, y, 23, 1, sheet.glint).rect(x, y, 1, 11, sheet.glint).rect(x, y + 10, 23, 1, sheet.shade)
  pix.rect(x + 3, y + 2, 9, 2, '#b5483a')
  for (const j of [5, 7]) pix.rect(x + 3, y + j, 17 - j, 1, sheet.deep)
  pix.rect(x + 16, y + 2, 4, 4, '#7fb0a0')

  return edge(pix)
}

// A line of light outside the pile: white at the paper, gold around it.
export function pileRing(level: Level): Pix {
  const shape = pile(level)
  const pix = new Pix(shape.w, shape.h)
  for (let y = 0; y < pix.h; y += 1) for (let x = 0; x < pix.w; x += 1) {
    if (shape.get(x, y)) continue
    const isWithin = (far: number) => [-2, -1, 0, 1, 2].some(dx => [-2, -1, 0, 1, 2].some(dy => Math.abs(dx) + Math.abs(dy) <= far && shape.get(x + dx, y + dy)))
    if (isWithin(3)) pix.set(x, y, isWithin(1) ? '#fffbe8' : '#ffb923')
  }

  return pix
}
