// What only the rare ones and the director have: four kinds, and clothes and hats that nobody rolls.
import { ball, bar, slab, t } from './brush'
import type { Pix, Tone } from './brush'
import { skirt } from './costumes'
import { BLOOM, GOLD, INK, WHITE, arch, eyes, gaze, geo, layer, shape, stride } from './parts'
import type { Costume, Geo, Headgear, Own } from './parts'
import type { Hat, Outfit, Stranger } from './roll'

const COAL = t('#3a3547', 0.8), BRASS = t('#c08c4a', 0.9), GILD = t('#d9ac52', 0.8), FUR = t('#f3ecdd', 0.6), ICING = '#fbf1df', STRAW = t('#d6bd7a', 0.8)
const MANE = [t('#d98da6', 0.8), t('#a08fce', 0.8), t('#7db3bf', 0.8)] as const
// A collar that stands up on both sides of the head.
const wings = (pix: Pix, cx: number, y: number, h: number, wide: number, out: Tone, lining: Tone) => layer(pix, b => { for (let j = 0; j < h; j += 1) { const far = Math.round(wide - j * 0.62), w = Math.min(far, 2 + j * 3); b.rect(cx - far, y + j, w, 1, lining.base).rect(cx + far - w, y + j, w, 1, lining.shade).rect(cx - far, y + j, 2, 1, out.light).rect(cx + far - 2, y + j, 2, 1, out.shade) } })
const topRow = (g: Geo, neck: number) => neck - g.hh + g.sink

export const STRANGER_GEO: Record<Stranger, Geo> = {
  mummy: geo(20, 18, 15, 13, 7, 3, 10, 7, 5, 13), unicorn: geo(20, 18, 16, 13, 7, 3, 10, 6, 5, 14), gingerbread: geo(22, 18, 16, 13, 7, 3, 10, 7, 5, 13), pumpkin: geo(28, 19, 14, 13, 7, 3, 10, 7, 6, 12),
}
// Bandages: each one runs a little uphill or downhill.
const wrap = (b: Pix, x: number, y: number, w: number, h: number, c: Tone, step = 4) => { for (let k = 1; k * step < h + 2; k += 1) for (let i = 0; i < w; i += 1) { const j = y + k * step + Math.round((i / w - 0.5) * (k % 2 ? 3 : -2)); if (j < y + h && b.get(x + i, j)) b.set(x + i, j, i > w * 0.6 ? c.deep : c.shade) } }

export const STRANGERS: Record<Stranger, Own> = {
  mummy: {
    legs: (pix, { s }, cx, base, frame) => { for (const x of [-1, 1]) layer(pix, b => { const up = stride(frame, x), at = cx + x * 4 - 3; slab(b, at, base - 9, 6, 7 - up, s, 0); slab(b, at - 1, base - 3 - up, 8, 3, s, 1); wrap(b, at, base - 9, 6, 6 - up, s, 3) }, true) },
    trunk: (pix, { g, s }, cx, neck) => layer(pix, b => { slab(b, Math.round(cx - g.bw / 2), neck, g.bw, g.bh, s, 3); wrap(b, Math.round(cx - g.bw / 2), neck, g.bw, g.bh, s, 3) }, true),
    head: (pix, all, cx, top, mood) => {
      const { g, s } = all, y = top + g.eye
      layer(pix, b => { bar(b, cx + 7, top + 4, cx + 14, top + 5, 4, s); bar(b, cx + 14, top + 5, cx + 16, top + 13, 3, s) })
      layer(pix, b => {
        shape(b, cx, top, g.hh, j => (j > g.hh - 3 ? 9 - (j - g.hh + 2) * 2 : arch(8, 10)(j)), s); b.rect(cx - 6, top + 1, 6, 1, s.glint); wrap(b, cx - 10, top, 20, g.hh, s)
        b.box(cx - 9, y - 2, 18, 8, '#43384c', 1); gaze(b, cx, y, g.gap - 1, mood, '#f2d987'); if (mood === 'calm') b.set(cx - g.gap, y, '#fff6d8').set(cx + g.gap - 2, y, '#fff6d8')
      })
    },
  },
  unicorn: {
    back: (pix, { g }, cx, neck, hasLegs) => { if (hasLegs) for (const [i, [x, y, rx, ry]] of ([[14, -5, 3.6, 3.6], [18, -1, 3.8, 4], [18, 4, 3.2, 3]] as const).entries()) layer(pix, b => ball(b, cx + x, neck + g.bh + y, rx, ry, MANE[i]!)) },
    head: (pix, all, cx, top, mood) => {
      const { g, s } = all, nose = t('#e3bcc4', 0.7), y = top + g.eye
      for (const [i, [x, j, rx, ry]] of ([[10, 15, 4.2, 4.4], [11, 9, 5, 5], [8, 3, 6, 5]] as const).entries()) layer(pix, b => ball(b, cx + x, top + j, rx, ry, MANE[2 - i]!))
      layer(pix, b => { for (let j = 0; j < 8; j += 1) b.rect(cx + 3 - (j >> 2), top - 5 + j, 1 + Math.min(4, j), 1, j > 3 ? s.shade : s.base).set(cx + 3 - (j >> 2), top - 5 + j, s.light); b.rect(cx + 4, top - 1, 2, 3, BLOOM) })
      layer(pix, b => {
        slab(b, cx - 9, top, 18, g.hh - 2, s, 4); slab(b, cx - 13, top + 9, 16, 9, nose, 3)
        b.rect(cx - 11, top + 11, 2, 2, nose.deep).rect(cx - 10, top + 15, 8, 1, nose.deep).set(cx - 2, top + 14, nose.deep); eyes(b, all, cx, y, mood)
        if (mood === 'calm') b.set(cx - g.gap - 3, y, INK).set(cx + g.gap + 2, y, INK)
        b.rect(cx + 4, y + 6, 3, 1, BLOOM)
      })
      layer(pix, b => { ball(b, cx + 1, top + 1, 5, 3.4, MANE[0]!) })
      layer(pix, b => { for (let j = 0; j < 12; j += 1) b.rect(Math.round(cx - 6 + j * 0.25), top - 11 + j, 1 + Math.floor(j / 3), 1, j % 3 === 2 ? GILD.shade : GILD.light) })
    },
  },
  gingerbread: {
    legs: (pix, { s }, cx, base, frame) => { for (const x of [-1, 1]) layer(pix, b => { const up = stride(frame, x), at = cx + x * 4 - 4; slab(b, at, base - 9, 8, 9 - up, s, 2); b.rect(at, base - 9, 8, 2, s.base); for (let i = 0; i < 8; i += 1) b.set(at + i, base - 4 - up - (i % 2), ICING) }, true) },
    trunk: (pix, { g, s }, cx, neck) => layer(pix, b => {
      slab(b, cx - g.bw / 2, neck, g.bw, g.bh, s, 3)
      for (const [j, c] of [[6, '#c4504c'], [10, '#6f9b58']] as const) b.box(cx - 1, neck + j, 3, 3, c, 0).set(cx - 1, neck + j, '#ffffff')
      for (let j = 3; j < g.bh; j += 1) b.set(cx - 7 + (j % 2), neck + j, ICING).set(cx + 6 - (j % 2), neck + j, ICING)
    }, true),
    head: (pix, all, cx, top, mood) => layer(pix, b => {
      const { g, s } = all, y = top + g.eye, my = top + g.mouth
      ball(b, cx, top + g.hh / 2, g.hw / 2, g.hh / 2, s, { flat: 0.85 })
      for (let i = -8; i < 6; i += 1) b.rect(cx + i, top + 3 + [0, 1, 2, 1][(i + 8) % 4]! + Math.floor(Math.abs(i + 1) / 4), 1, 1, ICING)
      // Somebody was hungry.
      for (const [x, j, r] of [[9, 1, 4.6], [12, 6, 3]] as const) for (let k = -5; k < 6; k += 1) for (let i = -5; i < 6; i += 1) if (Math.hypot(i, k) < r) b.set(cx + x + i, top + j + k, null)
      if (mood === 'calm') for (const x of [cx - g.gap, cx + g.gap]) b.box(x - 2, y, 4, 4, ICING, 1).rect(x - 1, y + 1, 2, 2, INK); else gaze(b, cx, y, g.gap, mood, ICING)
      b.rect(cx - 9, y + 5, 3, 2, BLOOM).rect(cx + 6, y + 5, 3, 2, BLOOM).rect(cx - 3, my, 6, 1, ICING).set(cx - 4, my - 1, ICING).set(cx + 3, my - 1, ICING)
    }),
  },
  pumpkin: {
    head: (pix, all, cx, top, mood) => {
      const { g, s } = all, y = top + g.eye, glow = mood === 'asleep' ? '#9c4a30' : '#f8d978', vine = t('#77905a', 0.9)
      layer(pix, b => { for (let i = -8; i < 8; i += 1) b.rect(cx + i, top + g.hh - 3, 1, 5 + [0, 2, 1, 3][(i + 8) % 4]!, i % 3 ? STRAW.base : STRAW.light) })
      layer(pix, b => { bar(b, cx, top + 2, cx + 1, top - 3, 5, vine); bar(b, cx + 1, top - 3, cx + 5, top - 6, 3, vine) })
      layer(pix, b => { b.rows(cx - 12, top - 4, ['..ll....', '.llbbb..', 'llbbbbbb', '..bbbbss', '....ss..'], { l: vine.light, b: vine.base, s: vine.shade }) })
      layer(pix, b => {
        ball(b, cx, top + 10, g.hw / 2, 9.5, s, { flat: 0.9 })
        for (const x of [-10, -5, 5, 10]) for (let j = 1; j < 18; j += 1) { const at = cx + Math.round(x * Math.sqrt(1 - ((j - 9) / 10) ** 2)) - (x < 0 ? 1 : 0); if (b.get(at, top + 1 + j)) b.set(at, top + 1 + j, x > 5 ? s.deep : s.shade) }
        if (mood === 'calm') for (const x of [cx - g.gap, cx + g.gap]) for (const [j, k] of [1, 1, 2, 3, 3].entries()) b.rect(x - k, y - 3 + j, k * 2, 1, glow).set(x - k, y - 3 + j, s.deep); else for (const x of [cx - g.gap, cx + g.gap]) for (let i = -3; i < 3; i += 1) b.rect(x + i, y + (mood === 'happy' ? 1 : 2) + (mood === 'happy' ? 1 : -1) * [1, 0, 0, 0, 0, 1][i + 3]!, 1, 2, glow)
        b.rect(cx - 1, y + 2, 2, 2, glow).set(cx - 1, y + 2, s.deep).rows(cx - 8, top + g.mouth, ['gg............gg', 'gggg..gggg..gggg', '.gggggggggggggg.', '...gggg..gggg...'], { g: glow })
      })
    },
  },
}

const JEWEL = ['.g.', 'gag', '.g.']
export const FINERY: Partial<Record<Outfit, Costume>> = {
  cape: {
    back: (pix, { g, m, a }, cx, neck) => {
      layer(pix, b => { for (let j = 0; j < g.bh + 4; j += 1) { const half = g.bw / 2 + 4 + j * 0.3, x = Math.round(cx - half), w = Math.round(half * 2); b.rect(x, neck + j, w, 1, a.shade).rect(x, neck + j, 3, 1, m.light).rect(x + 1, neck + j, 2, 1, m.base).rect(x + w - 3, neck + j, 3, 1, m.shade) } })
      wings(pix, cx, neck - 9, 14, 19, m, a)
    },
    trunk: ({ all: { g, m, a }, b, on, cx, c0, low }) => { on(cx - 4, c0, 8, g.bh, WHITE); on(cx - 5, low - 5, 10, 5, a.base); on(cx + 2, low - 5, 3, 5, a.shade); on(cx - 1, low - 4, 2, 1, GOLD); on(cx - 1, low - 2, 2, 1, GOLD); on(cx + 4, c0, 1, g.bh, m.deep); on(cx - 5, c0, 1, g.bh, m.deep); b.rows(cx - 1, c0 + 2, JEWEL, { g: GOLD, a: a.base }) },
    // His teeth.
    front: (pix, { g }, cx, _chin, neck) => { const y = topRow(g, neck) + g.mouth + 1; pix.rect(cx - 2, y, 1, 2, '#ffffff').rect(cx + 1, y, 1, 2, '#ffffff') },
  },
  armour: {
    legs: ({ m }) => m,
    leg: (b, { a }, x, y, w, h) => { for (let j = 1; j < h - 1; j += 3) b.rect(x, y + j, w, 1, a.base) },
    // His sword at the hip: the grip is at the left, the end of the sheath at the right.
    back: (pix, _all, cx, neck, hasLegs) => { if (hasLegs) layer(pix, b => { bar(b, cx - 13, neck + 3, cx + 20, neck + 14, 3, t('#7a3f48', 0.9)); b.rect(cx + 18, neck + 12, 3, 4, GILD.shade) }); layer(pix, b => { bar(b, cx - 21, neck, cx - 13, neck + 3, 3, t('#5a5674', 0.9)); for (const i of [0, 3, 6]) b.set(cx - 20 + i, neck + 1 + (i >> 2), '#efe3c8') }); layer(pix, b => b.rect(cx - 14, neck, 2, 7, GILD.base).rect(cx - 14, neck, 2, 2, GILD.light)) },
    trunk: ({ all: { g, m, a }, on, cx, c0, neck, L, low }) => { for (let j = g.sink; j < g.bh; j += 3) { on(L, neck + j + 2, g.bw, 1, m.deep); for (let i = 1; i < g.bw; i += 3) on(L + i, neck + j, 1, 2, a.base) } on(cx - 4, c0, 8, 3, GILD.base); on(cx - 4, c0, 8, 1, GILD.light); on(cx - 1, c0 + 1, 2, 1, a.base); on(L, low - 4, g.bw, 2, '#efe3c8') },
    front: (pix, { g, m, a }, cx, _chin, neck) => { for (const x of [-1, 1]) layer(pix, b => { const at = Math.round(cx + x * (g.bw / 2 + 2)) - 3; slab(b, at, neck + 2, 6, 8, m, 1); for (const j of [4, 7]) b.rect(at, neck + j, 6, 1, a.base) }) },
  },
  captain: {
    back: (pix, { m }, cx, neck) => layer(pix, b => b.box(cx - 10, neck - 3, 20, 8, m.shade, 2)),
    trunk: ({ all: { g, m, a }, on, cx, c0, neck, L, low }) => {
      on(cx - 4, c0, 8, g.bh, WHITE); on(cx + 1, c0, 3, g.bh, '#ded6c8'); for (const x of [cx - 5, cx + 4]) on(x, neck, 1, g.bh, GILD.base)
      for (let j = 1; j < g.bh; j += 3) on(cx - 7, c0 + j, 1, 1, GILD.light), on(cx + 6, c0 + j, 1, 1, GILD.light)
      on(L, low - 4, g.bw, 3, '#4a3433'); on(cx - 2, low - 5, 4, 4, GILD.light); on(cx - 1, low - 4, 2, 2, '#4a3433'); on(L, low - 6, g.bw, 1, a.base); on(L, neck, 1, g.bh, m.light)
    },
    skirt: (pix, { g, m }, cx, low) => skirt(pix, low, b => { for (const x of [-1, 1]) b.rect(x < 0 ? cx - g.bw / 2 - 1 : cx + 3, low - 1, g.bw / 2 - 2, 5, x < 0 ? m.base : m.shade).rect(x < 0 ? cx - g.bw / 2 - 1 : cx + 3, low + 3, g.bw / 2 - 2, 1, GILD.base) }),
  },
  diving: {
    legs: ({ m }) => m,
    foot: () => t('#6d6878', 0.8),
    back: (pix, _all, cx, neck) => layer(pix, b => { const c = t('#8f4a46', 0.9); bar(b, cx + 9, neck - 9, cx + 17, neck - 7, 3, c); bar(b, cx + 17, neck - 7, cx + 18, neck + 5, 3, c); bar(b, cx + 18, neck + 5, cx + 8, neck + 9, 3, c) }),
    trunk: ({ all: { g, m }, on, cx, c0, L, low }) => { on(L, c0, g.bw, 4, BRASS.base); on(L, c0, g.bw, 1, BRASS.light); on(L, c0 + 4, g.bw, 1, BRASS.deep); for (let i = 1; i < g.bw; i += 4) on(L + i, c0 + 2, 1, 1, BRASS.glint); on(L, low - 3, g.bw, 2, '#5b4640'); for (const x of [-5, -1, 3]) on(cx + x, low - 4, 3, 4, '#8b90a0'), on(cx + x, low - 4, 3, 1, '#b3b8c6'); on(cx, c0 + 5, 1, 2, m.deep) },
    front: (pix, _all, cx, chin) => layer(pix, b => slab(b, cx - 9, chin - 1, 18, 4, BRASS, 1)),
  },
  sleigh: {
    legs: ({ m }) => m,
    foot: () => COAL,
    back: (pix, _all, cx, neck) => { const c = t('#a98660', 0.9); layer(pix, b => { b.rect(cx + 9, neck - 17, 6, 8, '#6f9b72').rect(cx + 11, neck - 17, 2, 8, '#e8c25a') }); layer(pix, b => { ball(b, cx + 14, neck + 1, 9, 10, c); b.rect(cx + 8, neck - 10, 11, 4, c.base).rect(cx + 8, neck - 10, 11, 1, c.light).rect(cx + 9, neck - 6, 9, 1, '#e8c25a') }) },
    trunk: ({ all: { g, m }, b, on, cx, c0, L, low }) => { on(cx - 2, c0, 4, g.bh, FUR.base); on(cx + 1, c0, 1, g.bh, FUR.shade); on(L, low - 6, g.bw, 4, COAL.base); b.rect(cx - 3, low - 7, 6, 6, GILD.light).rect(cx - 1, low - 5, 2, 2, COAL.base); on(L - 1, low - 2, g.bw + 2, 2, FUR.base); on(L, c0, 1, 4, m.light) },
  },
  farm: {
    legs: ({ s }) => s, foot: ({ s }) => s,
    leg: (b, { m }, x, y, w, h) => b.rect(x - 1, y, w + 2, Math.max(2, h - 3), m.base).rect(x - 1, y + Math.max(2, h - 3) - 1, w + 2, 1, m.light),
    trunk: ({ all: { g, m, n, s }, on, collar, cx, c0, L, low }) => { collar(s.base, 6, 3); on(cx, c0 + 2, 1, g.bh, m.deep); for (let j = 3; j < g.bh; j += 3) on(cx - 1, c0 + j, 2, 1, m.glint); on(cx + 2, low - 4, 3, 3, n.base); on(cx + 2, low - 4, 3, 1, n.light); on(L, low - 1, g.bw, 1, m.deep) },
  },
  mandarin: {
    foot: () => COAL,
    trunk: ({ all: { g, m }, on, collar, cx, c0, neck, L }) => { collar(GILD.light, 12, 3); on(L, neck, 1, g.bh, m.light); for (const [x, j] of [[-9, 7], [8, 7], [-8, 13], [7, 13]] as const) on(cx + x - 1, neck + j, 3, 1, GILD.base), on(cx + x, neck + j - 1, 1, 3, GILD.base); on(L, neck + g.bh - 3, g.bw, 2, '#6f9f8a'); on(L, c0 + 3, 1, 1, m.light) },
    skirt: (pix, { g, m }, cx, low, base) => skirt(pix, low, b => { const w = g.bw - 2, x = cx - w / 2; b.rect(x, low - 1, w, base - low - 1, m.base).rect(x, low - 1, 2, base - low - 1, m.light).rect(x + w - 4, low - 1, 4, base - low - 1, m.shade).rect(cx, low, 1, base - low - 2, m.deep).rect(x, base - 4, w, 2, GILD.base).rect(x, base - 4, w / 2, 1, GILD.light) }),
    front: (pix, { g }, cx, chin, neck) => {
      const my = topRow(g, neck) + g.mouth
      layer(pix, b => { for (let j = 0; j < 9; j += 1) { const k = Math.max(1, 4 - j * 0.4); b.rect(Math.round(cx - k), my + 2 + j, Math.round(k * 2), 1, j ? COAL.base : COAL.light).rect(Math.round(cx + k) - 1, my + 2 + j, 1, 1, COAL.shade) } })
      for (const x of [-1, 1]) for (const [i, j] of [[1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 1], [7, 2], [7, 3], [7, 4]] as const) pix.rect(x < 0 ? cx - i - 1 : cx + i, my - 2 + j, 1, 2, COAL.base)
      // A boat of gold.
      layer(pix, b => b.rows(cx - 8, chin + 7, ['.....llll.....', 'l...llbbbb...b', 'llllbbbbbbbbbb', '.lbbbbbbbbbbs.', '..lbbbbbbbss..', '...ssssssss...'].map(row => ` ${row}`), { l: GILD.glint, b: GILD.base, s: GILD.shade }))
    },
  },
  toga: {
    legs: ({ s }) => s, foot: ({ s }) => s, sleeve: ({ s }) => s,
    back: (pix, _all, cx, neck) => {
      for (const x of [-1, 1]) layer(pix, b => { for (let i = 0; i < 18; i += 1) { const at = x < 0 ? cx - 5 - i : cx + 4 + i, high = neck + (i < 12 ? 3 - i * 1.1 : -10 + (i - 12) * 1.2), low = neck + 10 - i * 0.45 - [0, 1, 3, 1][i % 4]!; b.rect(at, Math.round(high), 1, Math.max(3, Math.round(low - high)), i % 4 === 2 ? FUR.shade : x < 0 ? FUR.light : FUR.base) } })
      // His bow hangs on his back.
      layer(pix, b => { for (let j = 0; j < 17; j += 1) b.rect(cx + 11 + Math.round(5 * Math.sin((Math.PI * j) / 16)), neck - 2 + j, 2, 1, j > 6 && j < 10 ? '#c4586a' : j < 8 ? '#c99a5c' : '#a87a48') }); pix.rect(cx + 11, neck - 1, 1, 15, '#8a6a4a')
    },
    trunk: ({ all: { g, s, a }, on, cx, c0, neck, L, low }) => { for (let j = 0; j < 7; j += 1) on(cx - 1 + j, neck + j, 12, 1, s.base); on(cx + 4, c0 + 3, 4, 1, s.shade); on(L, low - 3, g.bw, 1, GILD.base); on(cx - 3, low - 4, 2, 2, a.base); on(cx, low - 4, 2, 2, a.base); on(cx - 2, low - 3, 3, 2, a.base) },
    skirt: (pix, { g, m }, cx, low) => skirt(pix, low, b => { const w = g.bw + 2; b.rect(cx - w / 2, low - 1, w, 4, m.base).rect(cx - w / 2, low - 1, 2, 4, m.light); for (let i = 3; i < w; i += 3) b.rect(cx - w / 2 + i, low, 1, 3, m.shade) }),
  },
  moon: {
    legs: ({ m }) => m,
    back: (pix, _all, cx, neck) => layer(pix, b => { const c = t('#eedda6', 0.5); ball(b, cx, neck - 10, 18, 18, c, { flat: 0.8 }); for (const [x, y, r] of [[-13, -14, 2.4], [12, -17, 3], [14, -6, 2], [-14, -4, 1.8]] as const) b.oval(cx + x, neck + y, r, r * 0.8, c.shade) }),
    trunk: ({ all: { g, m, n, a }, b, on, cx, c0, neck, L, low }) => {
      for (let j = Math.floor(g.bh * 0.5); j < g.bh; j += 1) b.rect(L - 1, neck + j, 1, 1, m.light).rect(L + g.bw, neck + j, 1, 1, m.shade)
      for (let j = 0; j < 6; j += 1) on(cx - 5 + j, c0 + j, 2, 1, n.base), on(cx + 3 - j, c0 + j, 2, 1, n.shade); on(L, low - 5, g.bw, 3, a.base); on(L, low - 5, g.bw / 2, 1, a.light); on(cx + 1, low - 5, 2, 5, a.shade)
    },
    skirt: (pix, { g, m, n }, cx, low, base) => skirt(pix, low, b => { const w = g.bw + 4, x = cx - w / 2; b.rect(x, low - 1, w, base - low - 1, m.base).rect(x, low - 1, 2, base - low - 1, m.light).rect(x + w - 3, low - 1, 3, base - low - 1, m.shade).rect(x, base - 4, w, 2, n.base) }),
  },
  cook: {
    leg: (b, { p }, x, y, w, h) => { const c = t(p.legs, 0.8); for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) if ((i >> 1) % 2 === (j >> 1) % 2) b.set(x + i, y + j, c.light) },
    trunk: ({ all: { g, m }, on, cx, c0, neck, L, low }) => { on(cx + 5, c0, 1, g.bh, m.deep); for (let j = 3; j < g.bh - 6; j += 3) for (const x of [-4, 2]) on(cx + x, c0 + j, 2, 1, '#7d6a72'); on(L + 1, low - 6, g.bw - 2, 6, m.light); on(L + 1, low - 6, g.bw - 2, 1, m.deep); on(L + 7, neck + 6, 3, 1, m.shade) },
    front: (pix, { a }, cx, chin) => layer(pix, b => { b.box(cx - 7, chin, 14, 4, a.base, 1).rect(cx - 6, chin, 7, 1, a.light).rect(cx - 2, chin + 3, 4, 2, a.shade).rect(cx - 4, chin + 4, 3, 4, a.base).rect(cx + 1, chin + 4, 3, 3, a.shade) }),
  },
  leather: {
    trunk: ({ all: { g, m }, on, cx, c0, L, low }) => { for (let j = 0; j < g.bh; j += 1) on(cx + 2 - j * 0.2, c0 + j, 1, 1, '#d9d3c4'); on(L + 1, c0 + 5, 4, 1, m.deep); on(cx + 3, c0 + 5, 3, 1, m.deep); on(L, low - 2, g.bw, 2, m.deep); on(L + 1, c0 + 3, 4, 1, GILD.light) },
    front: (pix, _all, cx, chin) => layer(pix, b => { for (const x of [-9, -5, 5, 9]) ball(b, cx + x, chin + 2, 3.4, 3, FUR); b.rect(cx - 8, chin, 16, 3, FUR.base) }),
  },
  tweed: {
    trunk: ({ all: { g, m, n, a }, b, on, cx, c0, neck, L, low }) => {
      const thread = t(m.base, 0.5).shade; b.over(L, neck, g.bw, g.bh, (c, x, y) => (c === m.base && (x + y) % 4 === 0 ? thread : c))
      for (let j = 0; j < 8; j += 1) { const k = 4 - j * 0.45; on(cx - k, c0 + j, k * 2, 1, j > 3 ? n.shade : WHITE); on(cx - k - 1, c0 + j, 1, 1, m.deep); on(cx + k, c0 + j, 1, 1, m.deep) }
      on(cx - 1, c0 + 10, 1, 1, GOLD); on(cx + 3, c0 + 6, 3, 1, m.deep); on(cx + 4, c0 + 4, 1, 2, a.light); on(L, low - 1, g.bw, 1, m.deep)
    },
    front: (pix, { a }, cx, chin) => { layer(pix, b => b.rect(cx - 5, chin - 1, 10, 3, WHITE)); layer(pix, b => b.rows(cx - 5, chin, ['ll......bb', 'lll.dd.bbs', 'lllbddbbss', 'll..dd..ss'], { l: a.light, b: a.base, s: a.shade, d: a.deep })) },
  },
  stage: {
    legs: ({ m }) => m, foot: ({ m }) => m,
    leg: (b, { a }, x, y, w, h) => { for (let j = 0; j < h; j += 2) b.rect(x + w - 2, y + j, 1, 1, a.base) },
    back: (pix, { m, a }, cx, neck) => wings(pix, cx, neck - 5, 10, 16, m, a),
    trunk: ({ all: { g, s, m, a }, on, cx, c0, neck, L, low }) => { for (let j = 0; j < 6; j += 1) { const k = 4 - j * 0.6; on(cx - k, c0 + j, k * 2, 1, s.base) } on(cx - 1, c0 + 2, 2, 2, GILD.light); for (let j = 1; j < g.bh; j += 2) on(L + 1 + (j % 4 === 1 ? 1 : 0), neck + j, 1, 1, a.base), on(L + g.bw - 2 - (j % 4 === 1 ? 1 : 0), neck + j, 1, 1, a.base); on(L, low - 3, g.bw, 2, GILD.base); on(cx - 2, low - 4, 4, 4, GILD.light); on(cx - 1, low - 3, 2, 2, a.base); on(L, low - 1, g.bw, 1, m.shade) },
    front: (pix, { g, s }, cx, _chin, neck, mood) => {
      const y = topRow(g, neck) + g.mouth
      // His glasses hide the eyes, so the mouth has to tell how he is.
      if (mood !== 'calm') pix.rect(cx - 3, y - 1, 6, 2, s.base); if (mood === 'happy') pix.box(cx - 2, y - 1, 6, 4, '#7c3a48', 1).rect(cx, y + 1, 3, 1, BLOOM); if (mood === 'asleep') pix.rect(cx, y, 2, 2, s.deep)
      pix.line(cx - 12, y - 3, cx - 8, y + 1, COAL.base); layer(pix, b => { ball(b, cx - 6, y + 2, 2, 2, COAL) })
    },
  },
}

export const REGALIA: Partial<Record<Hat, Headgear>> = {
  // Black hair, combed back, with a point over the forehead.
  sleek: (b, { all: { p, g }, cx, top }) => { const h = t(p.hairColor, 0.9), r = g.hw / 2 + 1; b.box(cx - r, top - 3, r * 2, 6, h.base, 3).rect(cx - r + 4, top - 3, r, 1, h.glint).rect(cx - 5, top - 1, 1, 3, h.light).rect(cx + 1, top - 1, 1, 3, h.light).rect(cx - r, top + 1, 3, 9, h.base).rect(cx + r - 3, top + 1, 3, 9, h.shade); for (const [j, k] of [6, 4, 2, 1].entries()) b.rect(cx - k, top + 3 + j, k * 2, 1, h.base) },
  kabuto: (b, { pix, all: { a }, cx, top, c }) => {
    for (const x of [-1, 1]) layer(pix, q => { for (let j = 0; j < 10; j += 1) { const w = 5 + Math.floor(j / 3), at = x < 0 ? cx - 11 - w : cx + 11; q.rect(at, top + 2 + j, w, 1, j % 3 === 2 ? a.base : x < 0 ? c.light : c.base) } })
    layer(pix, q => { for (const x of [-1, 1]) for (let j = 0; j < 14; j += 1) { const out = 3 + 9 * Math.sin((j / 13) * 1.5); q.rect(Math.round(x < 0 ? cx - out - 2 : cx + out), top - 3 - j, j > 11 ? 2 : 3, 1, x < 0 ? GILD.light : GILD.base) } })
    b.box(cx - 12, top - 6, 24, 10, c.base, 4).rect(cx - 7, top - 5, 8, 1, c.glint).rect(cx + 8, top - 3, 4, 6, c.shade); for (const x of [-7, 6]) b.rect(cx + x, top - 5, 1, 7, c.deep); slab(b, cx - 13, top + 3, 26, 2, a, 0); b.box(cx - 3, top - 4, 6, 6, GILD.base, 1).rect(cx - 2, top - 4, 3, 1, GILD.glint).rect(cx - 1, top - 2, 2, 2, a.base)
  },
  // The pirate's hat of a captain: gold on the rim and a plume. A patch lies over one eye.
  admiral: (b, { pix, all: { g, a }, cx, top, c }) => {
    const y = top + g.eye
    pix.line(cx - 7, y, cx + 11, top + 3, INK).box(cx - 8, y - 1, 6, 6, INK, 1).rect(cx - 7, y, 2, 1, '#5a5068').rect(cx + 11, y + 6, 2, 2, GILD.light)
    layer(pix, q => { for (let i = 0; i < 15; i += 1) q.rect(cx + 3 + i, Math.round(top - 11 - 5 * Math.sin((i / 14) * 2.4) + i * 0.25), 1, 4 + (i % 3 === 1 ? 1 : 0), i % 4 === 3 ? a.shade : i < 7 ? a.light : a.base) })
    for (let i = -18; i < 18; i += 1) { const far = Math.abs(i + 0.5) / 18, high = Math.round(top - 10 + 7 * far ** 1.8), low = Math.round(top + 3 - 4 * far ** 2.4); b.rect(cx + i, high, 1, low - high, i > 7 ? c.shade : c.base).rect(cx + i, high, 1, 2, i < 4 ? GILD.light : GILD.base) }
    b.rect(cx - 11, top - 4, 5, 1, c.light).rows(cx - 4, top - 6, ['.wwwwww.', 'wwwwwwww', 'wkkwwkkw', 'wwwwwwww', '..wkkw..', '..wwww..'], { w: '#efe7d6', k: INK })
  },
  // The face looks out of a round window. The glass shines.
  helmet: (b, { pix, cx, top }) => {
    pix.line(cx - 7, top + 7, cx - 4, top + 4, '#eaf4f2').line(cx - 7, top + 8, cx - 3, top + 4, '#eaf4f2').set(cx - 7, top + 10, '#eaf4f2')
    layer(pix, q => slab(q, cx - 3, top - 8, 6, 6, BRASS, 1))
    ball(b, cx, top + 8.5, 14.5, 13.5, BRASS, { steps: 4 })
    b.oval(cx, top + 10, 11, 9.5, BRASS.shade).oval(cx, top + 10, 10, 8.5, BRASS.light); for (const [x, y] of [[-10, 5], [9, 5], [-10, 14], [9, 14], [-1, 1], [-1, 18]] as const) b.rect(cx + x, top + y, 2, 2, BRASS.deep)
    for (let j = 0; j < 20; j += 1) for (let i = -12; i < 12; i += 1) if (((i + 0.5) / 8.4) ** 2 + ((j + 0.5 - 10) / 7) ** 2 < 1) b.set(cx + i, top + j, null)
    for (const x of [-14, 12]) b.rect(cx + x, top + 7, 2, 6, '#46607a').rect(cx + x, top + 7, 1, 3, '#7f9fb5')
  },
  leaf: (b, { pix, cx, top }) => {
    const c = t('#739a54', 0.9)
    layer(pix, q => bar(q, cx + 8, top - 5, cx + 14, top - 11, 2, t('#8a7a4e')))
    for (let i = -18; i < 16; i += 1) { const far = (i + 1) / 17, high = Math.round(top - 7 + 8 * Math.abs(far) ** 2.2), low = Math.round(top + 3 + (i < -10 ? (i + 10) * -0.35 : 0) - (i > 8 ? (i - 8) * 0.4 : 0)); b.rect(cx + i, high, 1, Math.max(1, low - high), i > 5 ? c.shade : c.base).rect(cx + i, high, 1, 2, i < 6 ? c.light : c.base) }
    for (let i = -16; i < 12; i += 1) { b.set(cx + i, Math.round(top - 1 + Math.max(0, -i - 6) * 0.3 - Math.max(0, i) * 0.3), c.glint); if (i % 6 === 0 && i > -14) for (let j = 1; j < 4; j += 1) b.over(cx + i - j, top - 1 - j, 1, 1, () => c.glint).over(cx + i - j, top - 1 + j, 1, 1, () => c.shade) }
  },
  mandarin: (b, { pix, cx, top }) => {
    for (const x of [-1, 1]) layer(pix, q => { const at = x < 0 ? cx - 23 : cx + 11; q.box(at, top - 3, 12, 5, COAL.base, 1).rect(at + 1, top - 3, 10, 1, GILD.base).rect(at + (x < 0 ? 1 : 8), top - 1, 3, 2, GILD.shade) })
    layer(pix, q => { q.box(cx - 8, top - 11, 16, 10, COAL.base, 3).rect(cx - 5, top - 11, 10, 1, GILD.light).rect(cx + 5, top - 8, 3, 7, COAL.shade).rect(cx - 5, top - 9, 1, 5, COAL.light) })
    b.box(cx - 12, top - 5, 24, 9, COAL.base, 2).rect(cx - 10, top - 5, 20, 1, COAL.glint).rect(cx - 12, top + 2, 24, 2, GILD.base).rect(cx - 12, top + 2, 12, 1, GILD.light).box(cx - 3, top - 5, 6, 6, GILD.base, 1).rect(cx - 1, top - 3, 2, 2, '#c4504c')
  },
  curls: (b, { all: { p }, cx, top }) => { const h = t(p.hairColor, 0.8); for (const [x, y, r] of [[-10, 7, 3.4], [10, 7, 3.4], [-9, 2, 4], [9, 2, 4], [5, -1, 4.4], [-5, -1, 4.4], [0, -2, 4.6]] as const) ball(b, cx + x, top + y, r, r, h); for (const x of [-6, -1, 4]) b.rect(cx + x, top + 2, 3, 2, h.base) },
  goggles: (b, { cx, top, c }) => {
    b.box(cx - 12, top - 4, 24, 9, c.base, 4).rect(cx - 7, top - 4, 8, 1, c.glint).rect(cx + 8, top - 1, 4, 6, c.shade).rect(cx - 13, top + 3, 4, 11, c.base).rect(cx - 13, top + 3, 1, 11, c.light).rect(cx + 9, top + 3, 4, 11, c.shade).rect(cx - 12, top + 11, 2, 2, GOLD).rect(cx + 10, top + 11, 2, 2, GOLD)
    b.rect(cx - 12, top - 1, 24, 2, '#4a3f48'); for (const x of [-9, 1]) b.box(cx + x, top - 3, 8, 7, GILD.base, 2).box(cx + x + 1, top - 2, 6, 5, '#8fc0c8', 1).rect(cx + x + 2, top - 2, 2, 2, '#e4f4f2')
  },
  // No comb has ever won here.
  wild: (b, { pix, all: { p, g }, cx, top }) => {
    const h = t(p.hairColor, 0.7), r = g.hw / 2, my = top + g.mouth
    layer(pix, q => q.rect(cx - 4, my - 3, 8, 1, h.light).rect(cx - 6, my - 2, 12, 2, h.base).rect(cx - 6, my, 3, 1, h.base).rect(cx + 3, my, 3, 1, h.shade))
    for (const [x, y, k] of [[-r - 2, 6, 3.4], [r + 2, 6, 3.4], [-r - 1, 0, 4], [r + 1, 0, 4], [-4, -4, 4.2], [4, -4, 4.2]] as const) ball(b, cx + x, top + y, k, k * 0.9, h)
    for (const [x, y] of [[-r - 5, -4], [-6, -10], [1, -9], [7, -9], [r + 4, -4], [-r - 7, 3], [r + 6, 3]] as const) b.rect(cx + x, top + y, 2, 2, h.light)
  },
  quiff: (b, { all: { p, g }, cx, top }) => {
    const h = t(p.hairColor, 0.9), r = g.hw / 2 + 1
    b.box(cx - r, top - 3, r * 2, 5, h.base, 2).rect(cx - r, top + 1, 3, 9, h.base).rect(cx + r - 3, top + 1, 3, 9, h.shade)
    ball(b, cx - 2, top - 5, 11, 6.4, h, { flat: 0.9 }); ball(b, cx + 7, top - 2, 6, 4.4, h, { flat: 0.9 })
    for (const [y, from, w] of [[-7, -8, 9], [-5, -5, 10], [-3, -2, 9]] as const) b.rect(cx + from, top + y, w, 1, h.glint).set(cx + from - 1, top + y + 1, h.glint)
  },
}
