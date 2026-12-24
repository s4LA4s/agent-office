// What all painters of people share: the measures and the colours of a figure, its eyes, and shapes with an outline of their own.
import { Pix, edge, hsl, t } from './brush'
import type { Tone } from './brush'
import { isPerson, isRobot } from './roll'
import type { Person } from './roll'

export type Mood = 'calm' | 'happy' | 'asleep'

// hw x hh is the head, bw x bh the body; sink: how far the chin covers the body; show: how much of the body stands above a desk.
// eye, mouth: rows below the top of the head; gap: from the middle to the middle of an eye.
export type Geo = { hw: number; hh: number; bw: number; bh: number; leg: number; sink: number; show: number; eye: number; gap: number; mouth: number }
export const geo = (hw: number, hh: number, bw: number, bh: number, leg: number, sink: number, show: number, eye: number, gap: number, mouth: number): Geo => ({ hw, hh, bw, bh, leg, sink, show, eye, gap, mouth })
export const INK = '#2c2338', PINK = '#e88f8f', STEEL = t('#97a1b2', 0.9), GOLD = '#c9962e', WHITE = '#fbf8f0', LED = '#a8fff0', BLOOM = t(PINK, 0.8).base

// s is the skin or the fur, m the main colour of the clothes, n their second one, a the colour of the role.
export type All = { p: Person; g: Geo; s: Tone; m: Tone; n: Tone; a: Tone }

// Some kinds have parts of their own in place of the common ones.
export type Own = {
  head: (pix: Pix, all: All, cx: number, top: number, mood: Mood) => void
  back?: (pix: Pix, all: All, cx: number, neck: number, hasLegs: boolean) => void
  legs?: (pix: Pix, all: All, cx: number, base: number, frame: 0 | 1) => void
  trunk?: (pix: Pix, all: All, cx: number, neck: number) => void
  lap?: (pix: Pix, all: All) => void
}
export const layer = (pix: Pix, draw: (b: Pix) => void, isOpen = false) => { const b = new Pix(pix.w, pix.h); draw(b); pix.put(edge(b, isOpen), 0, 0) }
// A free shape, lit from the left: half says how far row j goes to each side.
export function shape(b: Pix, cx: number, y: number, h: number, half: (j: number) => number, c: Tone) {
  for (let j = 0; j < h; j += 1) { const k = half(j), x = Math.round(cx - k), w = Math.round(k * 2); b.rect(x, y + j, w, 1, c.base); if (w > 7) b.rect(x, y + j, 2, 1, c.light).rect(x + w - 3, y + j, 3, 1, c.shade) }
}
export const arch = (r: number, wide: number) => (j: number) => (j < r ? wide * Math.sqrt(1 - ((r - j - 0.5) / r) ** 2) : wide)
export const stride = (frame: 0 | 1, side: number) => (frame === 1 && side > 0 ? 2 : 0)

export function eyes(b: Pix, all: All, cx: number, y: number, mood: Mood) {
  const { p, g } = all, isDark = !isRobot(p.kind) && !isPerson(p.kind) && hsl(p.skin)[2] < 0.38, ink = isRobot(p.kind) ? LED : isDark && mood !== 'calm' ? '#17101f' : INK, look = isRobot(p.kind) ? 'dot' : isDark || p.kind === 'frog' ? 'wide' : p.eyes
  if (p.kind === 'column') { b.oval(cx, y + 2.5, 5, 5, '#232738'); if (mood === 'asleep') b.rect(cx - 3, y + 3, 6, 1, ink); else if (mood === 'happy') b.rect(cx - 3, y + 2, 6, 1, ink).set(cx - 4, y + 3, ink).set(cx + 3, y + 3, ink); else b.oval(cx, y + 2.5, 3, 3, ink).rect(cx - 1, y + 2, 2, 2, '#232738').set(cx - 2, y + 1, '#ffffff'); return }
  for (const side of [-1, 1]) {
    const x = cx + side * g.gap
    if (mood === 'asleep') b.set(x - 2, y + 2, ink).rect(x - 1, y + 3, 2, 1, ink).set(x + 1, y + 2, ink)
    else if (mood === 'happy') b.set(x - 2, y + 2, ink).rect(x - 1, y + 1, 2, 1, ink).set(x + 1, y + 2, ink)
    else if (look === 'dot') b.rect(x - 1, y, 2, 4, ink)
    else if (look === 'big') b.box(x - 2, y - 1, 4, 5, ink, 1).set(x - 1, y, '#ffffff')
    else b.box(x - 2, y - 1, 5, 5, '#ffffff', 1).rect(x, y, 2, 3, INK)
  }
}
// The same looks in another colour, for whoever has holes, lights or icing in place of eyes.
export function gaze(b: Pix, cx: number, y: number, gap: number, mood: Mood, ink: string) {
  for (const x of [cx - gap, cx + gap]) if (mood === 'calm') b.rect(x - 1, y, 2, 4, ink); else for (let i = -2; i < 2; i += 1) b.rect(x + i, y + (mood === 'happy' ? 1 : 3) + (i === -2 || i === 1 ? (mood === 'happy' ? 1 : -1) : 0), 1, 1, ink)
}

// The body while its clothes are drawn: L is its left side, c0 the row below the chin, low the row below the body; `on` colours only what is body.
export type Cut = { all: All; b: Pix; cx: number; neck: number; c0: number; L: number; low: number; on: (x: number, y: number, w: number, h: number, c: string) => void; collar: (c: string, w?: number, h?: number) => void }
export type Costume = {
  trunk: (cut: Cut) => void
  back?: (pix: Pix, all: All, cx: number, neck: number, hasLegs: boolean) => void
  // Over the legs of whoever stands.
  skirt?: (pix: Pix, all: All, cx: number, low: number, base: number) => void
  // Over the chin.
  front?: (pix: Pix, all: All, cx: number, chin: number, neck: number, mood: Mood) => void
  sleeve?: (all: All) => Tone
  legs?: (all: All) => Tone
  foot?: (all: All) => Tone
  // What is on the cloth of one leg.
  leg?: (b: Pix, all: All, x: number, y: number, w: number, h: number) => void
}
// top is the row where the head begins, w the width of a hat that fits it, and x its left side. b gets one outline round all.
export type Headgear = (b: Pix, at: { pix: Pix; all: All; cx: number; top: number; w: number; x: number; c: Tone; frame: 0 | 1 }) => void
