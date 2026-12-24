// The clothes and hats of the second roll, and the hats of three feasts. They hang on the points of every kind, as the common ones do.
import { Pix, edge, slab, t } from './brush'
import type { Tone } from './brush'
import { GOLD, INK, PINK, WHITE, layer } from './parts'
import type { Costume, Headgear } from './parts'
import type { Hat, Outfit } from './roll'

const SILK = t('#ece2cf', 0.7), RUBBER = t('#4f7f8c', 0.8)
// A skirt that goes on from the body: no line lies between the two.
export function skirt(pix: Pix, low: number, draw: (b: Pix) => void) { const b = new Pix(pix.w, pix.h); draw(b); pix.put(edge(b, true).rect(0, 0, pix.w, low, null), 0, 0) }
const NUMBERS = [['.bb', 'bbb', '.bb', '.bb', '.bb', 'bbbb'], ['bbbbb', 'bbbbb', '...bb', '..bb.', '.bb..', '.bb..'], ['.bbb.', 'bb.bb', '.bbbb', '...bb', 'bb.bb', '.bbb.'], ['b..bbb', 'b..b.b', 'b..b.b', 'b..b.b', 'b..b.b', 'b..bbb']]

export const COSTUMES: Partial<Record<Outfit, Costume>> = {
  aodai: {
    legs: () => SILK,
    trunk: ({ all: { m, n, a }, on, cx, c0, neck, L, low }) => {
      // The seam goes from the collar to the arm.
      on(cx - 4, c0, 8, 2, m.light); on(cx - 4, c0 + 2, 8, 1, m.deep); for (let i = 0; i < 5; i += 1) on(cx + 3 + i, c0 + 2 + i, 1, 1, m.deep)
      for (const [x, y] of [[-3, 5], [0, 7]] as const) on(cx + x - 1, c0 + y, 3, 1, n.base), on(cx + x, c0 + y - 1, 1, 3, n.base), on(cx + x, c0 + y, 1, 1, a.base)
      on(L, neck + 3, 1, low - neck, m.light)
    },
    skirt: (pix, { g, m, n, a }, cx, low, base) => skirt(pix, low, b => {
      const w = Math.max(8, g.bw - 5), x = Math.round(cx - w / 2), h = base - low - 3
      for (let j = -1; j < h; j += 1) b.rect(x, low + j, w, 1, j === h - 1 ? m.shade : m.base).rect(x, low + j, 1, 1, m.light).rect(x + w - 2, low + j, 2, 1, m.shade)
      b.rect(cx - 3, low + h - 4, 3, 1, n.base).rect(cx - 2, low + h - 5, 1, 3, n.base).set(cx - 2, low + h - 4, a.base)
    }),
    // Whoever has a neck wears the collar round it.
    front: (pix, { g, m }, cx, _chin, neck) => { if (g.sink < 0) layer(pix, b => { b.rect(cx - 5, neck - 3, 10, 4, m.base).rect(cx - 5, neck - 3, 10, 1, m.light).rect(cx + 2, neck - 2, 3, 3, m.shade) }) },
  },
  raincoat: {
    legs: ({ m }) => m,
    foot: () => RUBBER,
    back: (pix, { g, m }, cx, neck) => layer(pix, b => { const w = Math.max(g.bw, Math.min(g.hw + 6, g.bw + 10)), x = Math.round(cx - w / 2); b.box(x, neck - 5, w, 12, m.shade, 3).rect(x + 3, neck - 5, w - 6, 1, m.light).rect(x + 1, neck - 3, 2, 5, m.base) }),
    trunk: ({ all: { g, m }, b, on, collar, cx, c0, neck, L, low }) => {
      for (let j = Math.floor(g.bh * 0.55); j < g.bh; j += 1) b.rect(L - 1, neck + j, 1, 1, m.light).rect(L + g.bw, neck + j, 1, 1, m.shade)
      collar(m.deep, 9, 3); on(cx, c0 + 2, 1, g.bh, m.deep); on(L - 1, low - 1, g.bw + 2, 1, m.shade)
      for (let j = 3; j < g.bh - g.sink; j += 3) on(cx - 2, c0 + j, 2, 1, WHITE)
      for (const x of [L + 1, L + g.bw - 5]) on(x, low - 5, 4, 1, m.deep), on(x, low - 4, 4, 1, m.light)
    },
  },
  jersey: {
    legs: ({ s }) => s,
    leg: (b, { m, n }, x, y, w, h) => b.rect(x, y, w, Math.max(2, h - 4), m.shade).rect(x, y, 1, Math.max(2, h - 4), n.base).rect(x, y + h - 1, w, 1, n.base),
    trunk: ({ all: { p, g, m, n, a }, b, on, collar, cx, c0, neck, L, low }) => {
      on(L, neck, 2, g.bh, n.base); on(L + g.bw - 2, neck, 2, g.bh, n.shade); collar(a.base, 8, 2); on(L, low - 1, g.bw, 1, m.deep)
      const rows = NUMBERS[p.spin % NUMBERS.length]!, x = Math.round(cx - rows[1]!.length / 2), y = Math.min(c0 + 3, low - 7)
      rows.forEach((row, j) => [...row].forEach((dot, i) => { if (dot === 'b' && b.get(x + i, y + j)) b.set(x + i, y + j, n.base) }))
    },
  },
  sweater: {
    trunk: ({ all: { g, m, n, a }, b, on, cx, c0, neck, L, low }) => {
      const loop = t(m.base, 0.45).shade; b.over(L - 1, neck, g.bw + 2, g.bh, (c, x, y) => ((x + (y % 4 < 2 ? 0 : 1)) % 3 === 0 && c === m.base ? loop : c))
      const y = Math.min(c0 + 4, low - 7)
      for (let i = -1; i < g.bw + 1; i += 1) { const j = Math.abs(((i + 40 - Math.floor(g.bw / 2)) % 6) - 3); on(L + i, y + j, 1, 2, n.base); if (j === 0) on(L + i, y + 3, 1, 1, a.light) }
      for (let i = -1; i < g.bw + 1; i += 1) on(L + i, low - 2, 1, 2, i % 2 ? m.shade : m.light)
      on(cx - 4, c0, 8, 2, m.light); for (let i = -4; i < 4; i += 2) on(cx + i, c0, 1, 2, m.shade)
    },
  },
  pyjamas: {
    legs: ({ m }) => m,
    leg: (b, { n }, x, y, w, h) => { for (let i = 1; i < w; i += 3) b.rect(x + i, y, 1, h, n.base) },
    trunk: ({ all: { g, m, n, s }, b, on, collar, cx, c0, neck, L, low }) => {
      b.over(L - 1, neck, g.bw + 2, g.bh, (c, x) => ((x - cx + 60) % 3 === 1 ? (c === m.shade ? n.shade : n.base) : c))
      collar(s.base, 7, 4); for (let j = 0; j < 5; j += 1) on(cx - 5 + j * 0.9, c0 + j, 2, 1, n.light), on(cx + 3 - j * 0.9, c0 + j, 2, 1, n.shade)
      on(cx - 1, c0 + 5, 2, g.bh, m.base); for (let j = 6; j < g.bh; j += 3) on(cx - 1, c0 + j, 2, 1, WHITE)
      on(L + g.bw - 6, c0 + 5, 4, 4, m.base); on(L + g.bw - 6, c0 + 5, 4, 1, n.light); on(L, low - 1, g.bw, 1, m.deep)
    },
  },
  denim: {
    trunk: ({ all: { p, g, m, n, a, s }, on, collar, cx, c0, neck, L, low }) => {
      on(cx - 3, c0, 6, g.bh, n.base); on(cx + 1, c0, 2, g.bh, n.shade); collar(s.base, 6, 2)
      if (p.spin % 2) on(cx - 2, c0 + 5, 4, 2, a.base); else on(cx - 1, c0 + 4, 2, 4, a.base)
      for (const [x, c] of [[cx - 5, m.light], [cx + 3, m.shade]] as const) on(x, c0 + 1, 2, 3, c)
      on(cx - 4, c0 + 2, 1, g.bh, m.deep); on(cx + 3, c0 + 2, 1, g.bh, m.deep)
      for (const x of [L + 1, cx + 5]) if (g.bw > 13) on(x, c0 + 5, 3, 1, m.deep), on(x, c0 + 6, 3, 1, m.light)
      for (const x of [L, cx + 4]) on(x, low - 2, cx - 4 - L, 1, '#d2a45c')
    },
  },
}

// Ears, horns and hair may stand beside a band, but not beside a cap.
const band = (b: Pix, cx: number, top: number, w: number, c: Tone) => { for (let i = 0; i < w; i += 1) { const far = Math.abs(i + 0.5 - w / 2) / (w / 2); b.rect(Math.round(cx - w / 2) + i, top - 2 + Math.round(3 * far ** 3), 1, 2, i < w * 0.4 ? c.light : i > w * 0.75 ? c.shade : c.base) } }
const HEART = ['.bb..bb.', 'bllbbbbs', 'blbbbbbs', 'bbbbbbss', '.bbbbss.', '..bbss..', '...ss...']

export const HEADGEAR: Partial<Record<Hat, Headgear>> = {
  // A hat with two points: the front brim stands up, with the skull on it.
  pirate: (b, { cx, top }) => {
    const c = t('#45405a', 0.8), rim = t('#d9c08a', 0.7)
    for (let i = -16; i < 16; i += 1) { const far = Math.abs(i + 0.5) / 16, high = Math.round(top - 9 + 7 * far ** 1.8), low = Math.round(top + 3 - 3 * far ** 2.4); b.rect(cx + i, high, 1, low - high, i < -4 ? c.base : i > 6 ? c.shade : c.base).rect(cx + i, high, 1, 1, i < 4 ? rim.light : rim.base) }
    b.rect(cx - 9, top - 5, 5, 1, c.light).rows(cx - 4, top - 6, ['.wwwwww.', 'wwwwwwww', 'wkkwwkkw', 'wwwwwwww', '..wkkw..', '..wwww..'], { w: '#efe7d6', k: INK })
  },
  cowboy: (b, { pix, all: { a }, cx, top }) => {
    const c = t('#a9794c', 0.9)
    layer(pix, q => { for (let j = 0; j < 10; j += 1) { const half = 6 + j * 0.25; q.rect(Math.round(cx - half), top - 8 + j, Math.round(half * 2), 1, c.base).rect(Math.round(cx - half), top - 8 + j, 3, 1, c.light).rect(Math.round(cx + half) - 4, top - 8 + j, 4, 1, c.shade) } q.rect(cx - 2, top - 8, 4, 1, null).rect(cx - 1, top - 7, 2, 3, c.shade).rect(cx - 8, top - 1, 16, 2, a.base).rect(cx + 4, top - 1, 4, 2, a.shade) })
    for (let i = -18; i < 18; i += 1) { const far = Math.abs(i + 0.5) / 18, y = Math.round(top + 2 - 5 * far ** 3); b.rect(cx + i, y, 1, 2, i < 2 ? c.light : c.base).set(cx + i, y + 1, c.shade) }
  },
  propeller: (b, { pix, all: { a }, cx, top, w, x, c, frame }) => {
    b.box(x, top - 4, w, 8, c.base, 3).rect(x + 3, top - 4, w * 0.3, 1, c.glint).rect(x + w - 4, top - 2, 4, 6, c.shade).rect(cx - 3, top - 4, 6, 8, WHITE).rect(cx + 2, top - 4, 1, 8, '#d9d3c4').rect(x - 1, top + 2, w + 2, 2, a.base).rect(x + w - 4, top + 2, 5, 2, a.shade)
    layer(pix, q => { q.rect(cx - 1, top - 8, 2, 4, GOLD); const far = frame ? 6 : 10; q.box(cx - far, top - 10, far, 3, '#cf5a4e', 1).box(cx, top - 10, far, 3, '#5b86b8', 1).rect(cx - 1, top - 10, 2, 3, '#e8c25a') })
  },
  bucket: (b, { all: { a }, cx, top, w, c }) => {
    const half = w / 2 - 1
    for (let j = 0; j < 7; j += 1) { const k = half - 2 + j * 0.35; b.rect(Math.round(cx - k), top - 6 + j, Math.round(k * 2), 1, c.base).rect(Math.round(cx - k), top - 6 + j, 3, 1, c.light).rect(Math.round(cx + k) - 4, top - 6 + j, 4, 1, c.shade) }
    b.rect(cx - half + 1, top - 6, half, 1, c.light).rect(cx - half - 1, top - 1, half * 2 + 2, 1, a.base === c.base ? c.deep : a.base)
    for (let j = 0; j < 4; j += 1) { const k = half + 1 + j * 0.9; b.rect(Math.round(cx - k), top + j, Math.round(k * 2), 1, j === 3 ? c.shade : j % 2 ? c.base : c.light).rect(Math.round(cx + k) - 5, top + j, 5, 1, c.shade) }
  },
  sprout: (b, { all: { p }, cx, top }) => {
    const c = t('#7fa552', 0.9)
    b.rect(cx - 1, top - 6, 2, 8, c.shade).rows(cx - 9, top - 12, ['..lll.......bb...', '.lllll....bbbbbb.', 'lllbbbb..bbbbbbbb', '.lbbbbbbbbbbssss.', '..bbbbbssbssss...', '....bbbss.ss.....'], { l: c.light, b: c.base, s: c.shade })
    if (p.spin % 2) b.oval(cx, top - 12, 2.4, 2.4, t(PINK, 0.8).base).rect(cx - 1, top - 13, 1, 1, WHITE)
  },
  graduate: (_b, { pix, cx, top, w, x }) => {
    const c = t('#4a4a66', 0.9)
    layer(pix, q => q.box(x, top - 4, w, 7, c.shade, 1).rect(x, top + 1, w, 2, c.base).rect(x, top + 1, w * 0.4, 1, c.light))
    layer(pix, q => { for (let j = 0; j < 9; j += 1) { const k = 18 - Math.abs(j - 4) * 4; q.rect(cx - k, top - 11 + j, k * 2, 1, j < 4 ? c.light : c.base).rect(cx - k, top - 11 + j, 3, 1, c.light) } })
    layer(pix, q => { q.line(cx, top - 7, cx + 13, top - 6, '#dcae4c').rect(cx + 12, top - 6, 2, 8, '#dcae4c').rect(cx + 11, top + 1, 4, 4, '#dcae4c').rect(cx + 14, top + 1, 1, 4, GOLD).rect(cx - 1, top - 8, 2, 2, '#dcae4c') })
  },

  witch: (b, { pix, cx, top, c }) => {
    layer(pix, q => {
      for (let j = 0; j < 16; j += 1) { const half = 1.4 + j * 0.56, mid = cx + (j < 7 ? (7 - j) * 1.1 : 0), at = Math.round(mid - half), wide = Math.round(half * 2); q.rect(at, top - 14 + j, wide, 1, c.base).rect(at, top - 14 + j, Math.max(1, Math.round(wide * 0.3)), 1, c.light).rect(at + wide - Math.round(wide * 0.28), top - 14 + j, Math.round(wide * 0.28), 1, c.shade) }
      q.rect(cx + 8, top - 13, 3, 2, c.base).rect(cx - 9, top - 2, 18, 3, '#d5843c').rect(cx + 5, top - 2, 4, 3, '#b0662e').box(cx - 3, top - 3, 6, 5, '#e8c25a', 0).rect(cx - 1, top - 1, 2, 1, '#8a5a34')
    })
    for (let i = -18; i < 18; i += 1) { const far = Math.abs(i + 0.5) / 18; b.rect(cx + i, Math.round(top + 1 + 2 * far ** 2), 1, far > 0.9 ? 1 : 2, i < -6 ? c.light : i > 8 ? c.shade : c.base) }
  },
  bunny: (b, { pix, cx, top, w, c }) => {
    for (const x of [-1, 1]) layer(pix, q => { slab(q, cx + x * 5 - 3, top - 14, 6, 15, c, 2); q.rect(cx + x * 5 - 1, top - 11, 2, 10, PINK) })
    band(b, cx, top, w, t('#c98d8f', 0.8))
  },
  hearts: (b, { pix, cx, top, w, c }) => {
    for (const x of [-1, 1]) layer(pix, q => { for (let j = 0; j < 5; j += 1) q.rect(cx + x * (5 + (j >> 1)) + (j % 2 ? 0 : -1), top - 3 - j, 2, 1, '#b9b3c4'); q.rows(cx + x * 8 - 4, top - 13, HEART, { b: c.base, l: c.glint, s: c.shade }) })
    band(b, cx, top, w, c)
  },
}
