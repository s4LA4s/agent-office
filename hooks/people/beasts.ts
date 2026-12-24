// The kinds of the second roll: a head that one knows by its silhouette, and what hangs behind the body.
import { ball, bar, slab, t } from './brush'
import type { Pix } from './brush'
import { INK, PINK, STEEL, WHITE, arch, eyes, geo, layer, shape } from './parts'
import type { All, Geo, Own } from './parts'
import type { Beast } from './roll'

export const BEAST_GEO: Record<Beast, Geo> = {
  penguin: geo(20, 18, 22, 17, 4, 4, 11, 8, 4, 13), fox: geo(24, 16, 14, 13, 7, 3, 9, 7, 5, 13), pig: geo(22, 18, 22, 16, 5, 4, 11, 7, 6, 12), capybara: geo(20, 19, 24, 17, 5, 3, 11, 6, 5, 14),
  shark: geo(24, 19, 18, 13, 6, 4, 9, 6, 7, 13), axolotl: geo(26, 16, 15, 13, 6, 2, 9, 8, 8, 12), toaster: geo(26, 17, 16, 12, 7, 0, 8, 6, 4, 12), teapot: geo(24, 19, 14, 11, 6, 2, 8, 8, 5, 13),
}
const SNOW = t('#f6ecda', 0.6), GILL = t('#d0697c', 0.9), CRUST = t('#b47a42', 0.8), ORANGE = t('#e39a3e', 0.9)
// Dark fur gives white eyes; on a light face they are dark again.
const onLight = (all: All): All => ({ ...all, p: { ...all.p, skin: '#ffffff' } })
const cheeks = (b: Pix, cx: number, y: number, out: number, c = t(PINK, 0.8).base) => b.rect(cx - out - 1, y, 3, 1, c).rect(cx + out - 2, y, 3, 1, c)
const spot = (b: Pix, x: number, y: number, r: number, c: string) => b.oval(x, y, r, r * 0.8, (_a, _b, i, k) => (b.get(i, k) ? c : null))

export const BEASTS: Record<Beast, Own> = {
  penguin: {
    head: (pix, all, cx, top, mood) => layer(pix, b => {
      const { p, g, s } = all, my = top + g.mouth
      ball(b, cx, top + g.hh / 2, g.hw / 2, g.hh / 2, s, { flat: 0.9 })
      if (p.mark !== 'plain') for (const x of [-1, 1]) spot(b, cx + x * 8.5, top + 12, 2.6, '#e2ab4a')
      b.oval(cx - 3.8, top + 9.5, 4.4, 4.8, SNOW.base).oval(cx + 3.8, top + 9.5, 4.4, 4.8, SNOW.base).oval(cx, top + 13, 6.4, 4.2, SNOW.base).rect(cx - 4, top + 16, 8, 1, SNOW.shade)
      eyes(b, onLight(all), cx, top + g.eye, mood)
      b.rect(cx - 2, my - 1, 4, 1, ORANGE.light).rect(cx - 3, my, 6, 1, ORANGE.base).rect(cx - 2, my + 1, 4, 1, ORANGE.shade)
    }),
  },
  fox: {
    back: (pix, { g, s }, cx, neck, hasLegs) => { if (hasLegs) layer(pix, b => { const end = neck + g.bh; bar(b, cx + 5, end - 1, cx + 12, end, 4, s); ball(b, cx + 15, end - 5, 4.6, 7, s); b.oval(cx + 15, end - 10, 3.4, 3.6, SNOW.base) }) },
    head: (pix, all, cx, top, mood) => {
      const { g, s } = all
      layer(pix, b => {
        for (let j = 0; j < 11; j += 1) { const w = Math.min(8, 1 + j), from = 11 - Math.max(0, 4 - j) * 0.5; for (const x of [-1, 1]) { const at = Math.round(x < 0 ? cx - from : cx + from - w); b.rect(at, top - 8 + j, w, 1, j < 3 ? s.deep : x < 0 ? s.light : s.base); if (j > 4) b.rect(x < 0 ? at + 2 : at + w - 5, top - 8 + j, 3, 1, s.deep) } }
        const half = [7, 10, 11, 12, 12, 12, 12, 13, 13, 12, 10, 8, 7, 5, 4, 3]
        shape(b, cx, top, g.hh, j => half[j]!, s)
        for (let j = 7; j < g.hh; j += 1) { const from = [9, 8, 6, 5, 4, 3, 2, 0, 0][j - 7]!, w = half[j]! - from; b.rect(cx - half[j]!, top + j, w, 1, SNOW.base).rect(cx + from, top + j, w, 1, SNOW.shade) }
        eyes(b, all, cx, top + g.eye, mood)
        b.rect(cx - 2, top + 12, 4, 2, INK).set(cx - 1, top + 12, '#8a82a0').rect(cx - 1, top + 14, 2, 1, INK)
      })
    },
  },
  pig: {
    back: (pix, { g, s }, cx, neck, hasLegs) => { if (hasLegs) layer(pix, b => { const y = neck + g.bh - 5; bar(b, cx + 9, y, cx + 16, y - 1, 2, s); bar(b, cx + 17, y - 1, cx + 17, y - 5, 2, s); b.rect(cx + 14, y - 6, 3, 2, s.light) }) },
    head: (pix, all, cx, top, mood) => {
      const { p, g, s } = all, nose = t(s.shade, 0.8)
      layer(pix, b => { ball(b, cx, top + g.hh / 2, g.hw / 2, g.hh / 2, s, { flat: 0.9 }); if (p.mark === 'patch' || p.mark === 'spots') spot(b, cx + 7, top + 5, 4.4, s.shade); eyes(b, all, cx, top + g.eye, mood); cheeks(b, cx, top + 12, 9); b.rect(cx - 2, top + 16, 4, 1, s.deep).oval(cx, top + g.mouth, 6, 4, nose.deep); ball(b, cx, top + g.mouth, 5, 3.2, nose); b.rect(cx - 3, top + g.mouth - 1, 2, 2, nose.deep).rect(cx + 1, top + g.mouth - 1, 2, 2, nose.deep) })
      layer(pix, b => { for (const x of [-1, 1]) ['lll....', 'llbbb..', '.lbbpb.', '.lbppp.', '..bpp..', '..bp...', '...p...'].forEach((row, j) => [...row].forEach((dot, i) => { if (dot !== '.') b.set(x < 0 ? cx - 12 + i : cx + 11 - i, top - 4 + j, dot === 'l' ? s.light : dot === 'p' ? nose.base : s.base) })) })
    },
  },
  capybara: {
    head: (pix, all, cx, top, mood) => {
      const { p, g, s } = all, y = top + g.eye
      layer(pix, b => { for (const x of [-4, 6]) b.box(cx + x, top - 2, 5, 6, s.base, 1).rect(cx + x + 1, top - 2, 2, 1, s.light).rect(cx + x + 2, top, 2, 3, s.deep) })
      layer(pix, b => {
        slab(b, cx - 8, top, 18, g.hh - 1, s, 3); slab(b, cx - 14, top + 7, 18, 12, s, 2)
        b.box(cx - 14, top + 7, 7, 8, s.shade, 1).rect(cx - 13, top + 7, 5, 1, s.base).rect(cx - 13, top + 9, 2, 2, INK).rect(cx - 9, top + 9, 1, 2, INK).rect(cx - 13, top + 15, 10, 1, s.deep).set(cx - 3, top + 14, s.deep)
        for (const [x, j] of [[5, 12], [6, 5], [3, 15], [-1, 2]] as const) b.rect(cx + x, top + j, 2, 1, s.shade)
        eyes(b, all, cx, y, mood)
        // Nothing can hurry it.
        if (mood === 'calm') for (const x of [cx - g.gap, cx + g.gap]) b.rect(x - 2, y - 1, 5, 2, s.shade).rect(x - 2, y + 1, 5, 1, s.deep)
      })
      if (p.hat === 'none' && p.spin % 3 > 0) layer(pix, b => { ball(b, cx + 2, top - 4, 4.6, 4.2, ORANGE); b.rect(cx + 2, top - 9, 1, 2, '#6b5138').rect(cx + 3, top - 9, 3, 1, '#7d9c58') })
    },
  },
  shark: {
    back: (pix, { g, s }, cx, neck, hasLegs) => { if (hasLegs) layer(pix, b => { const end = neck + g.bh; bar(b, cx + 7, end - 2, cx + 15, end - 4, 4, s); bar(b, cx + 15, end - 4, cx + 20, end - 13, 3, s); bar(b, cx + 15, end - 4, cx + 19, end + 1, 3, s) }) },
    head: (pix, all, cx, top, mood) => {
      const { g, s } = all
      layer(pix, b => ['.......bbs', '.....lbbs.', '....lbbb..', '...lbbbb..', '..lbbbbb..', '..lbbbbbs.', '.lbbbbbbs.', '.lbbbbbbbs', 'lbbbbbbbbs', 'lbbbbbbbbs'].forEach((row, j) => b.rows(cx - 5, top - 8 + j, [row], { l: s.light, b: s.base, s: s.shade })))
      layer(pix, b => {
        shape(b, cx, top, g.hh, j => (j > g.hh - 4 ? [12, 11, 9][j - g.hh + 3]! : arch(9, 12)(j)), s); b.rect(cx - 6, top, 6, 1, s.light).rect(cx - 8, top + 2, 4, 1, s.glint)
        b.oval(cx, top + 17, 10.5, 7, (_x, _y, i, j) => (b.get(i, j) ? (i > cx + 7 ? SNOW.shade : SNOW.base) : null))
        eyes(b, all, cx, top + g.eye, mood)
        for (const [j, k] of [7, 7, 6, 4].entries()) b.rect(cx - k, top + g.mouth - 1 + j, k * 2, 1, '#7c3a48')
        b.rect(cx - 8, top + g.mouth - 2, 1, 2, SNOW.deep).rect(cx + 7, top + g.mouth - 2, 1, 2, SNOW.deep).rect(cx - 2, top + g.mouth + 2, 4, 1, '#c46a72')
        for (let i = -7; i < 7; i += 3) b.rect(cx + i, top + g.mouth - 1, 2, 1, '#ffffff').set(cx + i + (i < 0 ? 0 : 1), top + g.mouth, '#ffffff')
        for (const x of [-11, 10]) b.rect(cx + x, top + 11, 1, 2, s.deep).rect(cx + x, top + 14, 1, 2, s.deep)
      })
    },
  },
  axolotl: {
    back: (pix, { g, s }, cx, neck, hasLegs) => { if (hasLegs) layer(pix, b => { const end = neck + g.bh; for (let i = 0; i < 14; i += 1) b.rect(cx + 6 + i, end - 7 + Math.floor(i / 4), 1, Math.max(3, 9 - Math.floor(i / 2)), s.base).rect(cx + 6 + i, end - 7 + Math.floor(i / 4), 1, 2, GILL.light) }) },
    head: (pix, all, cx, top, mood) => {
      const { p, g, s } = all, my = top + g.mouth
      for (const x of [-1, 1]) for (const [y0, x1, y1] of [[12, 18, 14], [8, 20, 6], [4, 17, -2]] as const) layer(pix, b => { bar(b, cx + x * 11, top + y0, cx + x * x1, top + y1, 4, GILL); b.rect(cx + x * x1 - 1, top + y1 - 1, 3, 3, GILL.light) })
      layer(pix, b => {
        ball(b, cx, top + g.hh / 2, g.hw / 2, g.hh / 2, s, { flat: 0.9 }); if (p.mark !== 'plain') for (const [i, j] of [[-3, 2], [0, 4], [3, 2], [-6, 3], [6, 4]] as const) b.rect(cx + i, top + j, 1, 1, s.deep)
        eyes(b, all, cx, top + g.eye, mood); cheeks(b, cx, top + 12, 9, GILL.light)
        b.rect(cx - 4, my, 8, 1, s.deep).set(cx - 5, my - 1, s.deep).set(cx + 4, my - 1, s.deep)
      })
    },
  },
  toaster: {
    head: (pix, all, cx, top, mood) => {
      const { g, s, a } = all, x0 = cx - g.hw / 2, up = mood === 'happy' ? 2 : 0
      // Two slices, one behind the other.
      for (const [x, y] of [[cx - 4, top - 9 - up], [cx - 11, top - 6 - up]] as const) layer(pix, b => {
        b.box(x, y, 16, 6, CRUST.base, 2).rect(x + 1, y + 5, 14, 9, CRUST.base).rect(x + 1, y + 1, 1, 4, CRUST.light).rect(x + 2, y, 5, 1, CRUST.light).rect(x + 7, y, 2, 1, null).rect(x + 13, y + 3, 2, 9, CRUST.shade)
        b.box(x + 2, y + 2, 12, 4, '#ecca92', 1).rect(x + 3, y + 5, 10, 8, '#ecca92').rect(x + 5, y + 3, 1, 1, CRUST.light).rect(x + 10, y + 4, 1, 1, CRUST.light)
      })
      layer(pix, b => { slab(b, x0 + g.hw - 1, top + 6, 5, 4, a, 1) })
      layer(pix, b => {
        slab(b, x0, top, g.hw, g.hh, s, 4); b.rect(x0, top + 9, g.hw, g.hh - 11, s.base).rect(x0, top + 9, 1, 5, s.light).rect(x0 + g.hw - 3, top + 9, 3, 5, s.shade)
        b.rect(cx - 9, top + 1, 18, 1, s.deep).rect(x0, top + g.hh - 3, g.hw, 3, STEEL.base).rect(x0, top + g.hh - 3, g.hw, 1, STEEL.light).rect(x0, top + g.hh - 1, g.hw, 1, STEEL.shade)
        b.box(cx - 9, top + 4, 18, 9, '#232738', 2); eyes(b, all, cx, top + g.eye - 1, mood)
        for (let i = -7; i < 7; i += 3) b.rect(cx + i, top + 11, 2, 1, '#d9703e')
      })
    },
  },
  teapot: {
    head: (pix, all, cx, top, mood) => {
      const { p, g, s, a } = all, y = top + g.eye, my = top + g.mouth
      layer(pix, b => { bar(b, cx - 9, top + 15, cx - 16, top + 8, 6, s); bar(b, cx - 16, top + 8, cx - 18, top + 4, 4, s); b.rect(cx - 21, top + 3, 6, 2, s.light) })
      layer(pix, b => { b.oval(cx + 13, top + 10, 7, 6.5, (dx, dy) => (Math.hypot(dx, dy) < 0.55 ? null : dy < -0.2 ? s.light : dx > 0.4 ? s.shade : s.base)) })
      layer(pix, b => { ball(b, cx, top - 4, 2.8, 2.6, a) })
      layer(pix, b => { ball(b, cx, top + 3, 8, 5.5, s, { flat: 0.9 }) })
      layer(pix, b => {
        ball(b, cx, top + 11, g.hw / 2, 8.4, s, { flat: 0.9 }); b.rect(cx - 8, top + 4, 16, 1, s.deep)
        if (p.mark === 'stripes') b.over(cx - 12, top + 16, 24, 2, () => a.base); if (p.mark === 'spots') for (const x of [-9, -4, 1, 6]) spot(b, cx + x + 1, top + 17, 1.4, a.base)
        if (p.mark === 'patch') b.rows(cx + 6, top + 13, ['.a.', 'awa', '.a.'], { a: a.base, w: WHITE })
        eyes(b, all, cx, y, mood); cheeks(b, cx, y + 5, 8); b.rect(cx - 2, my, 4, 1, s.deep).set(cx - 3, my - 1, s.deep).set(cx + 2, my - 1, s.deep)
      })
    },
  },
}
