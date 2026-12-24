// The painter of a random crowd: every kind has its own measures, and clothes, hats and extras hang on the same points.
import { Pix, ball, bar, edge, hsl, slab, t } from './brush'
import type { Tone } from './brush'
import { isPerson, isRobot } from './roll'
import type { Kind, Person } from './roll'

export type Mood = 'calm' | 'happy' | 'asleep'

// hw x hh is the head, bw x bh the body; sink: how far the chin covers the body; show: how much of the body stands above a desk.
// eye, mouth: rows below the top of the head; gap: from the middle to the middle of an eye.
type Geo = { hw: number; hh: number; bw: number; bh: number; leg: number; sink: number; show: number; eye: number; gap: number; mouth: number }
const geo = (hw: number, hh: number, bw: number, bh: number, leg: number, sink: number, show: number, eye: number, gap: number, mouth: number): Geo => ({ hw, hh, bw, bh, leg, sink, show, eye, gap, mouth })
const GEO: Record<Kind, Geo> = {
  small: geo(22, 18, 14, 13, 7, 3, 10, 8, 5, 14), tall: geo(16, 16, 14, 20, 9, -2, 11, 6, 4, 12), wide: geo(20, 16, 26, 17, 7, 3, 12, 6, 5, 12), kid: geo(20, 17, 12, 9, 5, 2, 7, 8, 5, 13),
  box: geo(24, 16, 20, 12, 7, 0, 8, 5, 5, 12), dome: geo(24, 15, 24, 15, 3, 1, 9, 6, 5, 12), column: geo(13, 13, 13, 22, 5, 0, 13, 4, 0, 11), tv: geo(26, 18, 9, 12, 10, 0, 7, 6, 5, 11),
  cat: geo(24, 16, 14, 13, 7, 3, 9, 6, 6, 11), dog: geo(20, 17, 16, 13, 7, 3, 9, 6, 5, 12), bear: geo(22, 18, 26, 19, 6, 4, 13, 6, 5, 12), rabbit: geo(18, 16, 14, 13, 7, 3, 9, 6, 5, 11),
  frog: geo(28, 13, 20, 14, 6, 2, 9, -2, 8, 7), bird: geo(20, 16, 22, 17, 5, 5, 11, 6, 5, 11), octopus: geo(26, 21, 15, 8, 6, 2, 7, 11, 5, 16), elephant: geo(18, 17, 24, 18, 6, 3, 11, 6, 5, 13),
  dino: geo(20, 17, 18, 15, 7, 3, 10, 5, 5, 13), mushroom: geo(16, 11, 14, 11, 6, 1, 8, 3, 4, 8), cactus: geo(16, 16, 16, 13, 4, 1, 9, 6, 4, 11),
  ghost: geo(22, 18, 22, 10, 11, 3, 10, 7, 5, 12), alien: geo(28, 21, 12, 13, 7, 3, 9, 8, 7, 17), skeleton: geo(20, 18, 17, 13, 7, 1, 10, 7, 5, 14), dragon: geo(22, 17, 18, 14, 6, 3, 10, 5, 6, 12),
  snowman: geo(20, 18, 22, 13, 11, 3, 9, 5, 4, 13), reindeer: geo(18, 18, 16, 14, 7, 3, 10, 6, 5, 13), lion: geo(28, 21, 20, 13, 7, 4, 9, 9, 6, 16),
}
const INK = '#2c2338', PINK = '#e88f8f', STEEL = t('#97a1b2', 0.9), GOLD = '#c9962e', WHITE = '#fbf8f0', LED = '#a8fff0', GILT = t('#caa252', 0.95)

// Some clothes have a colour of their own.
const CLOTHES: Partial<Record<Person['outfit'], string>> = { labcoat: '#eceff2', space: '#eceff2', hivis: '#cfdc58', baba: '#4a4258' }
// s is the skin or the fur, m the main colour of the clothes, n their second one, a the colour of the role.
const dressed = (p: Person) => ({ p, g: GEO[p.kind], s: t(p.kind === 'mushroom' ? '#f0dfc0' : p.skin, 0.85), m: t(CLOTHES[p.outfit] ?? p.main, 0.9), n: t(p.second, 0.7), a: t(p.role, 0.9) })
type All = ReturnType<typeof dressed>
const metalOf = (p: Person) => (p.outfit === 'gilt' ? GILT : STEEL)
const topOf = (g: Geo, neck: number) => neck - g.hh + g.sink

// ---- behind the body
function behind(pix: Pix, all: All, cx: number, neck: number, hasLegs: boolean) {
  const { p, g, s, m, a } = all, top = topOf(g, neck), end = neck + g.bh, put = (b: Pix, isOpen = false) => pix.put(edge(b, isOpen), 0, 0), L = Math.round(cx - g.bw / 2)
  if (hasLegs && ['cat', 'dog', 'dino', 'elephant'].includes(p.kind)) { const b = new Pix(pix.w, pix.h); if (p.kind === 'cat') { bar(b, cx + 5, end - 2, cx + 12, end - 5, 3, s); bar(b, cx + 12, end - 5, cx + 13, end - 14, 3, s) } else if (p.kind === 'dog') bar(b, cx + 6, end - 4, cx + 12, end - 11, 4, s); else if (p.kind === 'dino') for (let i = 0; i < 15; i += 1) b.rect(cx + 6 + i, end - 5 + Math.floor(i / 3), 1, Math.max(2, 8 - Math.floor(i / 2)), i > 9 ? s.shade : s.base); else bar(b, cx + 10, end - 8, cx + 15, end - 3, 2, s); put(b) }
  if (p.outfit === 'hero') { const b = new Pix(pix.w, pix.h); for (let j = 0; j < g.bh + 3; j += 1) { const half = g.bw / 2 + 3 + j * 0.22; b.rect(Math.round(cx - half), neck + 1 + j, Math.round(half * 2), 1, j % 7 === 6 ? a.shade : a.base) } put(b) }
  if (p.outfit === 'hoodie') { const b = new Pix(pix.w, pix.h), w = Math.max(g.bw, Math.min(g.hw + 4, g.bw + 8)); b.box(Math.round(cx - w / 2), neck - 4, w, 11, m.shade, 3).rect(Math.round(cx - w / 2) + 3, neck - 4, w - 6, 1, m.light); put(b) }
  OWN[p.kind]?.back?.(pix, all, cx, neck, hasLegs)
  if (p.outfit === 'ninja') { const b = new Pix(pix.w, pix.h); bar(b, cx - 20, neck - 13, cx - 10, neck - 1, 3, t('#6a5560', 0.8)); bar(b, cx - 18, neck - 4, cx - 11, neck - 10, 2, t(GOLD)); put(b) }
  if (p.extra === 'straps') { const b = new Pix(pix.w, pix.h); slab(b, L - 3, neck + 1, g.bw + 6, Math.min(14, g.bh - 1), a, 3); put(b) }
  if (!isPerson(p.kind)) return
  const h = t(p.hairColor, 0.8), b = new Pix(pix.w, pix.h), isFree = p.hat === 'none' || p.hat === 'bow' || p.hat === 'flower' || p.hat === 'headphones'
  if (p.hair === 'long') b.box(Math.round(cx - g.hw / 2) - 2, top + 1, g.hw + 4, g.hh + 7, h.base, 4).rect(Math.round(cx + g.hw / 2) - 2, top + 5, 3, g.hh, h.shade)
  if (p.hair === 'afro' && isFree) ball(b, cx, top + 5, g.hw / 2 + 5, 11, h)
  if (p.hair === 'tails') for (const x of [-1, 1]) ball(b, cx + x * (g.hw / 2 + 3), top + 9, 4, 7, h)
  if (p.hair === 'bun' && isFree) ball(b, cx, top - 3, 5, 4.4, h)
  put(b)
}

// ---- legs
function legs(pix: Pix, all: All, cx: number, base: number, frame: 0 | 1) {
  const own = OWN[all.p.kind]?.legs; if (own) { own(pix, all, cx, base, frame); return }
  const { p, g, s, m } = all, b = new Pix(pix.w, pix.h), top = base - g.leg - 2, cloth = t(p.legs, 0.8)
  const up = (side: number) => (frame === 1 && side > 0 ? 2 : 0)
  if (p.kind === 'octopus') { for (const [i, x] of [-9, -3, 3, 9].entries()) { const h = (i + frame) % 2 ? 1 : 0; bar(b, cx + x * 0.6, top - 1, cx + x, base - 3 - h, 5, s); b.rect(cx + x + (x < 0 ? -4 : 0), base - 3 - h, 5, 3, s.base).set(cx + x, base - 1 - h, s.light) } }
  else if (p.kind === 'cactus') { const c = t('#c9774f'); b.box(cx - 9, top - 1, 18, 3, c.light, 0).rect(cx - 8, top + 2, 16, 4, c.base).rect(cx + 4, top + 2, 4, 4, c.shade).rect(cx - 7, base - 1, 14, 1, c.deep) }
  else if (p.kind === 'dome') { const c = t('#454b5e', 0.7); slab(b, cx - 12, base - 6, 24, 6, c, 3); for (let i = frame * 2; i < 22; i += 5) b.rect(cx - 10 + i, base - 6, 2, 1, c.glint).rect(cx - 10 + i, base - 1, 2, 1, c.glint) }
  else if (p.kind === 'column') { const c = t('#454b5e', 0.7); slab(b, cx - 2, top, 4, 4, STEEL, 0); ball(b, cx, base - 3.6, 4.6, 3.8, c); b.rect(cx - 1, base - 5, 2, 2, STEEL.glint) }
  else if (isRobot(p.kind)) for (const x of [-1, 1]) { const at = cx + x * Math.max(4, g.bw / 2 - 4), thin = p.kind === 'tv' ? 2 : 3, k = metalOf(p); b.rect(Math.round(at) - 1, top, thin, g.leg - up(x), k.shade).rect(Math.round(at) - 1, top, 1, g.leg - up(x), k.light); slab(b, Math.round(at) - 3, base - 3 - up(x), 7, 3, t(p.skin, 0.8), 1) }
  else if (p.kind === 'bird') for (const x of [-4, 4]) { const c = t('#e08a3a'); b.rect(cx + x - 1, top, 2, g.leg + 1 - up(x), c.base).rect(cx + x - 3, base - 2 - up(x), 6, 2, c.light) }
  else for (const x of [-1, 1]) {
    const w = g.bw > 20 ? 8 : g.bw > 13 ? 6 : 5, at = Math.round(cx + x * (g.bw / 2 - w / 2 - 0.5) - w / 2), bare = p.outfit === 'dress' || p.kind === 'elephant' || p.kind === 'mushroom', shoe = isPerson(p.kind) ? t('#4a3a44', 0.7) : s
    slab(b, at, top, w, g.leg - up(x), bare ? s : p.outfit === 'overalls' || p.outfit === 'space' || p.outfit === 'tracksuit' || p.outfit === 'baba' ? m : cloth, 0)
    slab(b, at - 1, base - 3 - up(x), w + (p.kind === 'frog' ? 4 : 2), 3, shoe, 1)
  }
  pix.put(edge(b, true), 0, 0)
}

// ---- the body and its clothes
function torso(pix: Pix, all: All, cx: number, neck: number) {
  const own = OWN[all.p.kind]?.trunk; if (own) { own(pix, all, cx, neck); return }
  const { p, g, s, m, n, a } = all, b = new Pix(pix.w, pix.h), L = Math.round(cx - g.bw / 2), low = neck + g.bh, c0 = neck + Math.max(0, g.sink), shirt = p.outfit === 'overalls' || p.outfit === 'apron' ? n : m
  const isRound = ['bear', 'elephant', 'bird'].includes(p.kind)
  if (isRound) { ball(b, cx, neck + g.bh / 2 + 1, g.bw / 2, g.bh / 2 + 2, shirt, { flat: 0.9 }); b.rect(0, low, pix.w, pix.h - low, null) } else slab(b, L, neck, g.bw, g.bh, shirt, isRobot(p.kind) ? 1 : 3)
  if (p.outfit === 'dress' || p.outfit === 'robe') for (let j = Math.floor(g.bh * 0.5); j < g.bh; j += 1) { const more = Math.floor((j - g.bh * 0.5) * 0.7); b.rect(L - more, neck + j, more, 1, m.light).rect(L + g.bw, neck + j, more, 1, m.shade) }
  const on = (x: number, y: number, w: number, h: number, c: string) => b.over(Math.round(x), Math.round(y), Math.round(w), Math.round(h), () => c)
  const collar = (c: string, w = 8, h = 4) => { for (let j = 0; j < h; j += 1) { const k = w - j * (w / h); on(cx - k / 2, c0 + j, k, 1, c) } }
  switch (p.outfit) {
    case 'tee': { collar(s.shade, 8, 2); const y = c0 + 4; const mark = p.spin % 4; if (mark === 0) { on(cx - 3, y, 2, 2, a.base); on(cx + 1, y, 2, 2, a.base); on(cx - 3, y + 1, 6, 2, a.base); on(cx - 2, y + 3, 4, 1, a.base); on(cx - 1, y + 4, 2, 1, a.base) } else if (mark === 1) { on(cx - 1, y - 1, 2, 6, a.base); on(cx - 3, y + 1, 6, 2, a.base) } else if (mark === 2) { on(L, y, g.bw, 3, a.base) } else on(cx - 2, y, 4, 4, a.base); break }
    case 'stripes': for (let j = 2; j < g.bh; j += 4) { on(L - 1, neck + j, g.bw + 2, 2, n.base); on(L + g.bw - 3, neck + j, 4, 2, n.shade) } collar(s.shade, 8, 2); break
    case 'hoodie': collar(m.deep, 10, 3); on(cx - 3, c0 + 2, 1, 5, a.light); on(cx + 2, c0 + 2, 1, 4, a.light); on(cx - 5, low - 5, 10, 1, m.shade); on(cx - 5, low - 5, 1, 5, m.shade); on(cx + 4, low - 5, 1, 5, m.shade); break
    case 'suit': collar(WHITE, 10, 8); on(cx - 1, c0, 2, 7, a.base); on(cx - 1, c0, 2, 1, a.shade); for (let j = 0; j < 8; j += 1) { const k = 5 - j * 0.62; on(cx - k - 1.5, c0 + j, 1.6, 1, m.deep); on(cx + k, c0 + j, 1.6, 1, m.deep) } on(cx - 1, c0 + 9, 1, 1, GOLD); on(cx + 3, c0 + 3, 3, 1, a.light); break
    case 'overalls': on(cx - 6, neck, 3, 9, m.base); on(cx + 3, neck, 3, 9, m.shade); on(cx - 6, c0 + 4, 12, g.bh, m.base); on(cx + 3, c0 + 4, 3, g.bh, m.shade); on(L, neck + g.bh * 0.62, g.bw, g.bh, m.base); on(cx - 6, c0 + 4, 3, 2, GOLD); on(cx + 3, c0 + 4, 3, 2, GOLD); on(cx - 2, c0 + 6, 4, 3, m.light); break
    case 'flannel': b.over(L - 1, neck, g.bw + 2, g.bh, (c, x, y) => { const v = (x - L) % 6 < 2, h = (y - neck) % 6 < 2; return v && h ? m.deep : v || h ? m.shade : (x - L) % 6 === 3 || (y - neck) % 6 === 4 ? a.light : c }); collar(n.base, 8, 4); on(cx - 0.5, c0 + 3, 1, g.bh, m.deep); break
    case 'hivis': on(cx - 3, c0, 6, g.bh, n.base); on(cx - 6, neck, 2, g.bh, WHITE); on(cx + 4, neck, 2, g.bh, WHITE); on(L - 1, neck + g.bh * 0.6, g.bw + 2, 2, WHITE); on(cx - 1, c0, 1, g.bh, m.deep); break
    case 'tracksuit': on(cx - 0.5, c0, 1, g.bh, WHITE); on(L, neck, 3, g.bh, a.base); on(L + g.bw - 3, neck, 3, g.bh, a.shade); on(L + 3, c0 + 5, g.bw - 6, 1, WHITE); collar(m.deep, 8, 2); break
    case 'apron': on(cx - 4, neck, 1, 9, a.base); on(cx + 3, neck, 1, 9, a.base); on(cx - 5, c0 + 3, 10, g.bh, a.base); on(L + 1, neck + g.bh * 0.6, g.bw - 2, g.bh, a.base); on(cx - 3, c0 + 6, 6, 1, a.deep); on(cx + 3, c0 + 4, 2, g.bh, a.shade); break
    case 'hawaii': for (let j = 1; j < g.bh; j += 5) for (let i = (j % 2) * 3 + 1; i < g.bw; i += 6) { on(L + i, neck + j, 3, 1, n.base); on(L + i + 1, neck + j - 1, 1, 3, n.base); on(L + i + 1, neck + j, 1, 1, a.base) } collar(s.base, 8, 5); break
    case 'labcoat': collar(t(p.main).base, 9, 7); on(cx - 0.5, c0 + 6, 1, g.bh, m.deep); for (let j = 0; j < 6; j += 1) { on(cx - 5.5 + j * 0.6, c0 + j, 1, 1, m.deep); on(cx + 4.5 - j * 0.6, c0 + j, 1, 1, m.deep) } on(cx + 3, c0 + 5, 4, 1, m.shade); on(cx + 4, c0 + 3, 1, 3, a.base); break
    case 'dress': on(cx - 5, c0, 4, 2, WHITE); on(cx + 1, c0, 4, 2, WHITE); on(L - 6, neck + g.bh * 0.5, g.bw + 12, 2, a.base); for (let j = 3; j < g.bh; j += 4) for (let i = (j % 8 === 3 ? 1 : 4); i < g.bw; i += 6) on(L + i, neck + j, 1, 1, n.base); break
    case 'baba': on(cx - 0.5, c0, 1, g.bh, m.deep); for (let j = 2; j < g.bh; j += 3) on(cx, c0 + j, 1, 1, m.glint); break
    case 'hero': on(cx - 4, c0 + 2, 8, 5, GOLD); on(cx - 3, c0 + 3, 6, 3, a.base); on(cx - 1, c0 + 3, 2, 3, WHITE); on(L, low - 4, g.bw, 2, GOLD); break
    case 'space': on(cx - 5, c0 + 4, 10, 5, m.shade); on(cx - 4, c0 + 5, 2, 2, '#d8503a'); on(cx - 1, c0 + 5, 2, 2, '#4f9ad8'); on(cx + 2, c0 + 5, 2, 2, '#58b868'); on(L, neck + 1, 2, g.bh, a.base); on(L + g.bw - 2, neck + 1, 2, g.bh, a.shade); break
    case 'robe': for (let j = 0; j < g.bh; j += 1) { const k = 4 - j * 0.45; if (k > 0) on(cx - k, c0 + j, k * 2, 1, '#efe8dc') } for (let j = 0; j < g.bh; j += 1) on(cx + 3 - j * 0.6, c0 + j, 2, 1, m.glint); on(L - 6, neck + g.bh * 0.7, g.bw + 12, 2, GOLD); break
    case 'gilt': for (let j = 0; j < g.bh; j += 1) { on(L + 7 - j * 0.5, neck + j, 3, 1, m.glint); on(L + 12 - j * 0.5, neck + j, 1, 1, m.light) } b.over(cx + 1, c0 + 3, 7, 6, (c, x, y) => (['.aa.aa.', 'aaaaaab', 'aaaaaab', '.aaaab.', '..aab..', '...b...'][y - c0 - 3]![x - cx - 1] === '.' ? c : a.base)); on(cx + 2, c0 + 4, 1, 1, a.glint); break
    case 'ninja': for (let j = 0; j < 7; j += 1) { on(cx - 5 + j * 0.8, c0 + j, 2, 1, m.light); on(cx + 3 - j * 0.8, c0 + j, 2, 1, m.deep) } on(L, low - 5, g.bw, 3, a.base); on(L, low - 3, g.bw, 1, a.shade); on(cx - 2, low - 5, 4, 3, a.light); break
    case 'jacket': collar(WHITE, 7, 2); on(cx - 4, c0, 2, 3, m.shade); on(cx + 2, c0, 2, 3, m.deep); on(cx - 0.5, c0 + 2, 1, g.bh, m.deep); on(L, low - 2, g.bw, 2, m.shade); on(cx + 2, c0 + 4, 4, 1, a.shade); on(cx + 2, c0 + 5, 3, 1, a.light); on(cx + 3, c0 + 6, 1, 1, a.light); break
    default: break
  }
  if (p.extra === 'straps') { on(L + 2, neck, 3, g.bh * 0.8, a.base); on(L + g.bw - 5, neck, 3, g.bh * 0.8, a.shade) }
  if (p.outfit === 'hero') on(L, neck, g.bw, 2, a.base)
  if (p.mark === 'stars') for (const [x, y] of [[-5, 8], [4, 5], [-1, 11]] as const) { on(cx + x - 1, neck + y, 3, 1, '#efc65a'); on(cx + x, neck + y - 1, 1, 3, '#efc65a') }
  pix.put(edge(b, true), 0, 0)
}
const isBareArm = (p: Person) => ['tee', 'hawaii', 'dress', 'hivis'].includes(p.outfit)
const sleeve = (all: All) => (isRobot(all.p.kind) ? metalOf(all.p) : all.p.outfit === 'overalls' || all.p.outfit === 'apron' ? all.n : isBareArm(all.p) ? all.s : all.m)
function palm(b: Pix, all: All, x: number, y: number) {
  const { p, s } = all
  const k = metalOf(p)
  if (p.kind === 'skeleton') { b.rect(x - 2, y - 2, 5, 3, s.base).rect(x - 2, y - 2, 5, 1, s.light); for (const [i, c] of [s.light, s.base, s.shade].entries()) b.rect(x - 2 + i * 2, y + 1, 1, 2, c); return }
  if (isRobot(p.kind)) b.rect(x - 3, y - 2, 6, 2, k.base).rect(x - 3, y, 2, 3, k.light).rect(x + 1, y, 2, 3, k.shade)
  else slab(b, x - 3, y - 2, 6, 5, p.outfit === 'space' ? t('#d6dbe2', 0.7) : p.kind === 'snowman' ? all.a : s, 1)
}
function arm(pix: Pix, all: All, pts: readonly (readonly [number, number])[], hasPalm = true) {
  const b = new Pix(pix.w, pix.h), c = sleeve(all), w = all.p.kind === 'skeleton' ? 2 : ['column', 'tv', 'snowman', 'alien'].includes(all.p.kind) ? 3 : 4
  for (let i = 1; i < pts.length; i += 1) bar(b, ...pts[i - 1]!, ...pts[i]!, w, c)
  if (isBareArm(all.p) || isRobot(all.p.kind)) { const [x, y] = pts[0]!, [x1, y1] = pts[1]!, k = all.m; bar(b, x, y, Math.round(x + (x1 - x) * 0.4), Math.round(y + (y1 - y) * 0.4), w + 1, k) }
  if (hasPalm) palm(b, all, ...(pts[pts.length - 1]! as [number, number]))
  pix.put(edge(b, false), 0, 0)
}

// ---- the head
function eyes(b: Pix, all: All, cx: number, y: number, mood: Mood) {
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
function head(pix: Pix, all: All, cx: number, neck: number, mood: Mood) {
  const { p, g, s } = all, top = topOf(g, neck), x0 = Math.round(cx - g.hw / 2), b = new Pix(pix.w, pix.h), y = top + g.eye, my = top + g.mouth, lip = isRobot(p.kind) ? LED : s.deep
  const put = (q: Pix, isOpen = false) => pix.put(edge(q, isOpen), 0, 0), own = OWN[p.kind]; if (own) { own.head(pix, all, cx, top, mood); return }
  const smile = (c = lip, w = 2) => b.rect(cx - w, my, w * 2, 1, c).set(cx - w - 1, my - 1, c).set(cx + w, my - 1, c)
  const spots = (list: readonly (readonly [number, number, number])[], c: string) => list.forEach(([x, j, r]) => b.oval(cx + x, top + j, r, r * 0.8, (_a, _b, i, k) => (b.get(i, k) ? c : null)))
  if (isPerson(p.kind)) {
    if (g.sink < 0) b.rect(cx - 4, neck - 5, 8, 7, s.base).rect(cx - 4, neck - 3, 8, 1, s.shade).rect(cx + 2, neck - 3, 2, 4, s.shade)
    b.rect(x0 - 2, y + 1, 3, 4, s.base).rect(x0 + g.hw - 1, y + 1, 3, 4, s.shade); slab(b, x0, top, g.hw, g.hh, s, p.kind === 'wide' ? 3 : 4)
    eyes(b, all, cx, y, mood); if (p.spin % 3) b.rect(cx - g.gap - 3, y + 5, 3, 1, t(PINK).base).rect(cx + g.gap, y + 5, 3, 1, t(PINK).base); if (p.spin % 5 < 2) smile(); else if (p.spin % 5 < 4) b.rect(cx - 2, my, 4, 1, lip); else b.rect(cx - 1, my - 1, 3, 2, '#8a3f45')
    if (p.spin % 7 === 0) for (const x of [-6, -4, 4, 6]) b.set(cx + x, y + 4, s.deep)
  } else if (p.kind === 'cat') {
    for (const x of [-1, 1]) for (let j = 0; j < 8; j += 1) b.rect(x < 0 ? x0 + 1 : x0 + g.hw - 2 - j, top - 5 + j, j + 1, 1, j > 3 && j < 7 ? (x < 0 && j > 4 ? s.base : s.base) : s.base)
    b.rect(x0 + 2, top - 1, 2, 3, PINK).rect(x0 + g.hw - 4, top - 1, 2, 3, PINK); ball(b, cx, top + g.hh / 2, g.hw / 2, g.hh / 2, s, { flat: 0.9 })
    if (p.mark === 'stripes') for (const x of [-4, 0, 4]) b.rect(cx + x - 1, top, 2, x ? 3 : 4, s.shade); if (p.mark === 'patch') spots([[7, 5, 5]], '#e08a45'); if (p.mark === 'spots') spots([[-7, 4, 4], [8, 9, 3]], s.shade)
    b.oval(cx, my, 4.6, 3, s.glint).rect(cx - 1, my - 2, 2, 1, PINK).set(cx - 2, my, s.deep).set(cx + 1, my, s.deep).rect(cx - 1, my - 1, 2, 1, s.deep); eyes(b, all, cx, y, mood)
  } else if (p.kind === 'dog') {
    slab(b, x0, top, g.hw, g.hh, s, 4); if (p.mark !== 'plain') spots([[6, 6, 5]], s.shade); eyes(b, all, cx, y, mood)
    slab(b, cx - 5, my - 3, 10, 7, t(s.glint, 0.6), 2); b.rect(cx - 2, my - 3, 4, 3, INK).set(cx - 1, my - 3, '#8a82a0').rect(cx - 0, my, 1, 2, s.deep); if (mood === 'happy' || p.spin % 3 === 0) b.rect(cx - 1, my + 2, 3, 3, '#e0707a')
  } else if (p.kind === 'bear') {
    for (const x of [-1, 1]) ball(b, cx + x * 8, top + 1, 4.4, 4.2, s).oval(cx + x * 8, top + 1.6, 2, 2, s.shade)
    ball(b, cx, top + g.hh / 2, g.hw / 2, g.hh / 2 + 0.5, s, { flat: 0.9 }); b.oval(cx, my, 5.6, 4.2, s.glint).box(cx - 2, my - 3, 4, 3, INK, 0).rect(cx, my, 1, 2, INK).rect(cx - 2, my + 2, 4, 1, INK); eyes(b, all, cx, y, mood)
  } else if (p.kind === 'rabbit') {
    const isLop = p.spin % 3 === 0
    for (const x of [-1, 1]) { const bent = isLop && x > 0; if (bent) { slab(b, cx + 3, top - 7, 5, 9, s, 1); slab(b, cx + 5, top - 7, 9, 5, s, 2) } else { slab(b, cx + x * 5 - 3, top - 12, 6, 15, s, 2); b.rect(cx + x * 5 - 1, top - 9, 2, 10, PINK) } }
    ball(b, cx, top + g.hh / 2, g.hw / 2, g.hh / 2, s, { flat: 0.9 }); b.oval(cx, my, 4.4, 3, s.glint).rect(cx - 1, my - 2, 2, 1, PINK).rect(cx - 1, my + 1, 2, 2, '#ffffff').rect(cx - 2, my, 4, 1, s.deep); eyes(b, all, cx, y, mood)
  } else if (p.kind === 'frog') {
    for (const x of [-1, 1]) ball(b, cx + x * 8, top - 0.5, 4.8, 4.8, s); ball(b, cx, top + g.hh / 2, g.hw / 2, g.hh / 2, s, { flat: 0.9 }); b.oval(cx, top + g.hh - 2, 10, 3, s.glint); eyes(b, all, cx, y, mood)
    b.rect(cx - 8, my, 16, 1, s.deep).set(cx - 9, my - 1, s.deep).set(cx + 8, my - 1, s.deep).set(cx - 2, top + 4, s.deep).set(cx + 1, top + 4, s.deep); if (p.mark !== 'plain') spots([[-3, 2, 1.8], [2, 3, 1.4]], s.shade)
  } else if (p.kind === 'bird') {
    if (p.spin % 3 !== 1 && p.hat === 'none') b.rect(cx - 2, top - 4, 2, 6, s.shade).rect(cx, top - 5, 2, 7, s.base).rect(cx + 2, top - 3, 2, 5, s.shade)
    ball(b, cx, top + g.hh / 2, g.hw / 2, g.hh / 2 + 1, s, { flat: 0.9 }); if (p.mark !== 'plain') b.oval(cx, my, 7, 5, s.glint); eyes(b, all, cx, y, mood)
    const beak = t('#f0a63a'); if (p.spin % 2) { slab(b, cx - 5, my - 2, 10, 4, beak, 1); b.rect(cx - 4, my, 8, 1, beak.deep) } else for (let j = 0; j < 5; j += 1) b.rect(cx - 3 + Math.floor(j / 1.5), my - 2 + j, Math.max(1, 6 - Math.floor(j / 1.5) * 2), 1, j < 1 ? beak.light : j > 2 ? beak.shade : beak.base)
  } else if (p.kind === 'octopus') {
    b.oval(cx, top + 10.5, g.hw / 2, 11, (dx, dy) => (Math.hypot(dx + 0.36, dy + 0.46) < 0.45 ? s.light : Math.hypot(dx + 0.36, dy + 0.46) > 1.15 ? s.shade : s.base)); spots([[-6, 4, 2.4], [1, 2.5, 1.8], [7, 6, 2]], s.shade); eyes(b, all, cx, y, mood); b.rect(cx - 8, y + 4, 3, 1, PINK).rect(cx + 5, y + 4, 3, 1, PINK).box(cx - 2, my - 1, 4, 3, s.deep, 1)
  } else if (p.kind === 'elephant') {
    for (const x of [-1, 1]) { ball(b, cx + x * 13, top + 8, 7, 8, s).oval(cx + x * 13, top + 9, 4, 5, t(PINK, 0.8).base) }
    ball(b, cx, top + g.hh / 2, g.hw / 2 + 1, g.hh / 2, s, { flat: 0.9 }); eyes(b, all, cx, y, mood); put(b)
    const q = new Pix(pix.w, pix.h); bar(q, cx, top + 9, cx, top + 19, 6, s); bar(q, cx, top + 20, cx + 5, top + 21, 5, s); for (const j of [12, 15, 18]) q.rect(cx - 3, top + j, 5, 1, s.shade); put(q); return
  } else if (p.kind === 'dino') {
    for (const [x, h] of [[-7, 4], [-2, 6], [3, 5]] as const) for (let j = 0; j < h; j += 1) b.rect(cx + x + Math.floor((h - j) / 2), top - h + 1 + j, Math.max(1, 5 - Math.floor(((h - j) * 5) / h)), 2, '#e8a24a')
    slab(b, x0 + 1, top, g.hw - 1, g.hh, s, 4); slab(b, x0 - 5, top + 7, 17, g.hh - 7, s, 3); b.rect(x0 - 4, my, 15, 1, s.deep); for (const x of [-3, 1, 5, 9]) b.rect(x0 + x, my + 1, 2, 2, '#ffffff'); b.rect(x0 - 2, top + 9, 2, 1, s.deep); eyes(b, all, cx, y, mood)
  } else if (p.kind === 'mushroom') {
    const f = t('#f6ead0', 0.7), cap = t(p.skin); slab(b, x0, top - 2, g.hw, g.hh + 2, f, 2); eyes(b, { ...all, p: { ...p, skin: '#f6ead0' } }, cx, y, mood); b.rect(cx - 7, y + 4, 2, 1, PINK).rect(cx + 5, y + 4, 2, 1, PINK).rect(cx - 1, my, 3, 1, f.deep); put(b, true)
    const q = new Pix(pix.w, pix.h); q.oval(cx, top + 2, 15, 13, (dx, dy) => (dy > 0.05 ? null : Math.hypot(dx + 0.36, dy + 0.6) < 0.4 ? cap.light : dx > 0.5 ? cap.shade : cap.base)).rect(cx - 13, top + 2, 26, 1, cap.deep); for (const [x, j, w] of [[-9, -4, 4], [-2, -8, 5], [6, -4, 4]] as const) q.box(cx + x, top + j, w, 3, WHITE, 1); put(q); return
  } else if (p.kind === 'cactus') {
    slab(b, x0, top, g.hw, g.hh + 2, s, 5); for (const [x, j] of [[-5, 3], [4, 4], [-6, 10], [5, 11], [0, 2]] as const) b.set(cx + x, top + j, WHITE); eyes(b, all, cx, y, mood); smile(s.deep); if (p.hat === 'none' && !p.isOld) b.oval(cx + 1, top - 1, 3.4, 2.6, '#e87a9a').rect(cx, top - 2, 2, 2, '#f6d05a')
  } else {
    const c = s, plate = (r: number) => { b.box(x0, top, g.hw, g.hh, c.base, r).box(x0 + 1, top, g.hw - 2, 3, c.light, Math.min(r, 2)).rect(x0 + g.hw - 4, top + r, 4, g.hh - 2 * r, c.shade).rect(x0 + r, top + g.hh - 2, g.hw - 2 * r, 2, c.shade) }
    if (p.kind === 'box') { b.rect(cx - 1, top - 6, 2, 7, '#6a6478').oval(cx, top - 6, 2.6, 2.6, all.a.base).rect(x0 - 2, top + 5, 3, 6, metalOf(p).base).rect(x0 + g.hw - 1, top + 5, 3, 6, metalOf(p).shade); plate(2); b.box(x0 + 3, top + 4, g.hw - 6, 8, '#232738', 2); if (p.spin % 2) b.rect(cx - 5, top + 13, 10, 1, c.deep); else for (let i = -4; i < 5; i += 2) b.rect(cx + i, top + 13, 1, 2, c.deep) }
    if (p.kind === 'dome') { b.oval(cx, top + g.hh, g.hw / 2, g.hh, (dx, dy) => (dy > 0 ? null : Math.hypot(dx + 0.4, dy + 0.65) < 0.35 ? c.light : dx > 0.55 ? c.shade : c.base)).rect(x0, top + g.hh - 1, g.hw, 2, c.deep).box(cx - 9, top + 4, 18, 8, '#232738', 3).rect(cx - 6, top + 5, 4, 1, '#5a6280').rect(cx - 1, top - 3, 2, 4, STEEL.base).rect(cx - 3, top - 4, 6, 2, all.a.base) }
    if (p.kind === 'column') { plate(3); b.rect(x0 - 2, top + 4, 2, 5, STEEL.light).rect(x0 + g.hw, top + 4, 2, 5, STEEL.shade) }
    if (p.kind === 'tv') { b.line(cx - 1, top, cx - 7, top - 7, '#5a5468').line(cx, top, cx - 6, top - 7, '#5a5468').line(cx + 1, top, cx + 6, top - 6, '#5a5468').line(cx + 2, top, cx + 7, top - 6, '#5a5468').rect(cx - 8, top - 8, 3, 3, all.a.base).rect(cx + 6, top - 7, 3, 3, all.a.base); plate(3); b.box(x0 + 3, top + 3, 16, 12, '#26304a', 2).rect(x0 + 5, top + 4, 4, 1, '#5a6a92').rect(x0 + 21, top + 5, 3, 3, all.a.base).rect(x0 + 21, top + 10, 3, 1, c.deep).rect(x0 + 21, top + 12, 3, 1, c.deep); const at = { ...all, g: { ...g, gap: 4 } }; eyes(b, at, cx - 2, y - 1, mood); b.rect(cx - 4, my + 1, 4, 1, LED).set(cx - 5, my, LED).set(cx, my, LED) } else eyes(b, all, cx, y, mood)
  }
  put(b)
}
function hair(pix: Pix, all: All, cx: number, neck: number) {
  const { p, g } = all; if (!isPerson(p.kind) || p.hair === 'bald') { if (p.hair === 'bald' && isPerson(p.kind)) pix.rect(cx - g.hw / 2 + 4, topOf(g, neck) + 2, 5, 1, t(p.skin).glint); return }
  const h = t(p.hairColor, 0.8), b = new Pix(pix.w, pix.h), top = topOf(g, neck), x0 = Math.round(cx - g.hw / 2), deep = Math.max(3, g.eye - 3)
  b.box(x0 - 1, top - 2, g.hw + 2, deep + 2, h.base, 3).rect(x0 + 3, top - 2, g.hw * 0.4, 1, h.glint).rect(x0 + 2, top - 1, g.hw * 0.5, 1, h.light).rect(x0 + g.hw - 3, top + 1, 4, deep - 1, h.shade)
  b.rect(x0 - 1, top + deep - 1, 3, 4, h.base).rect(x0 + g.hw - 2, top + deep - 1, 3, 4, h.shade)
  if (p.hair === 'short') for (let i = 3; i < g.hw - 4; i += 4) b.rect(x0 + i, top + deep, 2, 1, h.base)
  if (p.hair === 'side') for (let i = 0; i < g.hw - 6; i += 1) b.rect(x0 + 2 + i, top + deep, 1, Math.max(0, 3 - Math.floor(i / 4)), h.base)
  if (p.hair === 'bob' || p.hair === 'long' || p.hair === 'tails') { b.rect(x0 + 2, top + deep, g.hw - 4, 1, h.base); if (p.hair === 'bob') b.box(x0 - 3, top + 2, 5, g.hh - 3, h.base, 1).box(x0 + g.hw - 2, top + 2, 5, g.hh - 3, h.shade, 1) }
  if (p.hair === 'spiky' && p.hat === 'none') for (let i = 0; i < 4; i += 1) for (let j = 0; j < 5; j += 1) b.rect(x0 + i * (g.hw / 4) + Math.floor(j / 2) + 1, top - 2 - j, Math.max(1, 5 - j), 1, i > 2 ? h.shade : h.base)
  pix.put(edge(b, false), 0, 0)
}
function beard(pix: Pix, all: All, cx: number, neck: number) {
  const { p, g } = all; if (p.extra !== 'beard' && !p.isOld) return
  const h = t(p.isOld ? '#eceaf2' : p.hairColor, 0.7), b = new Pix(pix.w, pix.h), my = topOf(g, neck) + g.mouth, half = Math.min(9, g.hw / 2 - 1)
  for (let j = 0; j < (p.isOld ? 10 : 7); j += 1) { const k = half - Math.max(0, j - 2) * (p.isOld ? 1 : 1.4); if (k > 0) b.rect(Math.round(cx - k), my - 1 + j, Math.round(k * 2), 1, j === 0 ? h.light : h.base).rect(Math.round(cx + k) - 2, my - 1 + j, 2, 1, h.shade) }
  b.rect(cx - 2, my + 1, 4, 1, '#a8606a').rect(cx - 6, my - 2, 5, 2, h.light).rect(cx + 1, my - 2, 5, 2, h.light); pix.put(edge(b, false), 0, 0)
}

// ---- the rare ones: each kind has parts of its own in place of the common ones
type Own = {
  head: (pix: Pix, all: All, cx: number, top: number, mood: Mood) => void
  back?: (pix: Pix, all: All, cx: number, neck: number, hasLegs: boolean) => void
  legs?: (pix: Pix, all: All, cx: number, base: number, frame: 0 | 1) => void
  trunk?: (pix: Pix, all: All, cx: number, neck: number) => void
  lap?: (pix: Pix, all: All) => void
}
const layer = (pix: Pix, draw: (b: Pix) => void, isOpen = false) => { const b = new Pix(pix.w, pix.h); draw(b); pix.put(edge(b, isOpen), 0, 0) }
// A free shape, lit from the left: half says how far row j goes to each side.
function shape(b: Pix, cx: number, y: number, h: number, half: (j: number) => number, c: Tone) {
  for (let j = 0; j < h; j += 1) { const k = half(j), x = Math.round(cx - k), w = Math.round(k * 2); b.rect(x, y + j, w, 1, c.base); if (w > 7) b.rect(x, y + j, 2, 1, c.light).rect(x + w - 3, y + j, 3, 1, c.shade) }
}
const arch = (r: number, wide: number) => (j: number) => (j < r ? wide * Math.sqrt(1 - ((r - j - 0.5) / r) ** 2) : wide)
const COAL = t('#3a3547', 0.8), IVORY = t('#efe3c8', 0.75), BLOOM = t(PINK, 0.8).base
const stride = (frame: 0 | 1, side: number) => (frame === 1 && side > 0 ? 2 : 0)

const OWN: Partial<Record<Kind, Own>> = {
  ghost: {
    // It floats: the hem is in the air, and its waves move with the step.
    legs: (pix, { s }, cx, base, frame) => layer(pix, b => { for (let i = 0; i < 26; i += 1) { const wave = [2, 0, 0, 0, 0, 2, 4, 3][(i + frame * 4) % 8]!, c = i < 2 ? s.light : i > 21 || wave > 2 ? s.shade : s.base; b.rect(cx - 13 + i, base - 11, 1, 9 - wave, c) } }),
    trunk: (pix, { g, s }, cx, neck) => layer(pix, b => { shape(b, cx, neck, g.bh, j => 11 + j * 0.15, s); b.rect(cx - 5, neck + 8, 1, 2, s.shade).rect(cx + 3, neck + 8, 1, 2, s.shade) }, true),
    head: (pix, all, cx, top, mood) => layer(pix, b => {
      const { g, s } = all, y = top + g.eye; shape(b, cx, top, g.hh, arch(10, 11), s); b.rect(cx - 5, top, 6, 1, s.light).rect(cx - 7, top + 2, 4, 1, s.glint).rect(cx - 8, top + 3, 2, 3, s.glint)
      if (mood === 'calm') for (const x of [cx - g.gap, cx + g.gap]) b.box(x - 2, y - 2, 4, 7, INK, 1).set(x - 1, y - 1, '#ffffff'); else eyes(b, all, cx, y, mood)
      b.rect(cx - 9, y + 5, 3, 2, BLOOM).rect(cx + 6, y + 5, 3, 2, BLOOM)
      if (mood === 'happy') b.rect(cx - 3, top + g.mouth, 6, 1, '#6a4a6c').rect(cx - 2, top + g.mouth + 1, 4, 1, '#6a4a6c').rect(cx - 1, top + g.mouth + 2, 2, 1, BLOOM); else b.box(cx - 1, top + g.mouth, 3, 3, '#6a4a6c', 0)
    }, true),
    lap: (pix, { s }) => { for (let i = 0; i < 22; i += 1) { const wave = [2, 0, 0, 0, 0, 2, 3, 3][i % 8]!; pix.rect(9 + i, 0, 1, 10 - wave, i < 2 ? s.light : i > 18 || wave > 2 ? s.shade : s.base) } },
  },
  alien: {
    trunk: (pix, { g, m, a }, cx, neck) => layer(pix, b => { slab(b, cx - g.bw / 2, neck, g.bw, g.bh, m, 2); b.rect(cx - g.bw / 2, neck + g.bh - 4, g.bw, 2, a.base).rect(cx - 1, neck + g.bh - 4, 2, 2, a.glint); b.rect(cx - 6, neck + 3, 12, 1, m.glint).rect(cx - 1, neck + 5, 2, 2, a.glint) }, true),
    head: (pix, all, cx, top, mood) => {
      const { g, s, a } = all, y = top + g.eye
      layer(pix, b => { for (const x of [-1, 1]) { b.line(cx + x * 4, top + 1, cx + x * 7, top - 5, s.shade).line(cx + x * 4 + 1, top + 1, cx + x * 7 + 1, top - 5, s.shade); ball(b, cx + x * 7.5, top - 6, 2.4, 2.4, a) } })
      layer(pix, b => {
        shape(b, cx, top, g.hh, j => (j < 9 ? arch(9, 14)(j) : 14 - (j - 8) ** 1.35 * 0.3), s); b.rect(cx - 7, top, 9, 1, s.light).rect(cx - 9, top + 2, 5, 1, s.glint).rect(cx - 10, top + 3, 2, 2, s.glint)
        const eye = ['.kkk....', 'kwwkkk..', 'kwkkkkk.', '.kkkkkkk', '..kkkkkk', '...kkkk.']
        if (mood === 'calm') eye.forEach((row, j) => [...row].forEach((dot, i) => { if (dot !== '.') b.set(cx - 11 + i, y - 1 + j, dot === 'k' ? INK : '#ffffff').set(cx + 10 - i, y - 1 + j, dot === 'w' && i === 1 ? '#8a86a8' : INK) })); else for (const x of [-7, 7]) for (let i = -3; i < 4; i += 1) b.rect(cx + x + i - (x > 0 ? 1 : 0), y + 2 + (mood === 'happy' ? 1 : -1) * Math.floor(Math.abs(i) / 1.6), 1, 2, INK)
        b.rect(cx - 2, top + g.mouth, 4, 1, s.deep); if (mood === 'happy') b.set(cx - 3, top + g.mouth - 1, s.deep).set(cx + 2, top + g.mouth - 1, s.deep)
      })
    },
  },
  skeleton: {
    legs: (pix, { s }, cx, base, frame) => { for (const x of [-1, 1]) layer(pix, b => { const up = stride(frame, x), at = cx + x * 4 - 1; b.rect(at, base - 10, 2, 8 - up, s.base).rect(at + 1, base - 10, 1, 8 - up, s.shade).rect(at - 1, base - 7 - (up >> 1), 4, 2, s.light); slab(b, at - (x < 0 ? 3 : 1), base - 3 - up, 6, 3, s, 1) }, true) },
    trunk: (pix, { g, s }, cx, neck) => layer(pix, b => {
      b.box(cx - 6, neck + 1, 12, g.bh - 4, COAL.shade, 2).rect(cx - 1, neck - 2, 2, g.bh + 1, s.shade)
      for (const [j, k] of [[1, 6], [4, 6], [7, 5]] as const) b.rect(cx - k, neck + j, k * 2, 2, s.base).rect(cx - k, neck + j, k, 1, s.light).rect(cx + k - 2, neck + j, 2, 2, s.shade).rect(cx - 1, neck + j, 2, 2, s.glint)
      b.box(cx - 5, neck + g.bh - 3, 10, 3, s.base, 1).rect(cx - 4, neck + g.bh - 3, 5, 1, s.light)
    }, true),
    head: (pix, all, cx, top, mood) => layer(pix, b => {
      const { g, s } = all, y = top + g.eye; b.box(cx - 6, top + 11, 12, 7, s.base, 1).rect(cx + 3, top + 12, 3, 5, s.shade); shape(b, cx, top, 13, j => (j > 11 ? 9 : arch(8, 10)(j)), s); b.rect(cx - 5, top, 6, 1, s.light).rect(cx - 7, top + 2, 4, 1, s.glint).rect(cx - 7, top + 3, 2, 2, s.glint)
      for (const x of [cx - g.gap, cx + g.gap]) { b.box(x - 3, y - 2, 6, 6, COAL.base, 1); if (mood === 'calm') b.rect(x - 1, y, 2, 2, '#ffffff'); else for (let i = -2; i < 2; i += 1) b.set(x + i, y + (mood === 'happy' ? (i === -2 || i === 1 ? 1 : 0) : i === -2 || i === 1 ? 1 : 2), '#ffffff') }
      b.rect(cx - 1, top + 11, 2, 2, COAL.base).rect(cx - 5, top + g.mouth, 10, 1, s.deep); for (const x of [-3, 0, 3]) b.rect(cx + x - (x > 0 ? 1 : 0), top + g.mouth, 1, 3, s.deep)
    }),
  },
  dragon: {
    back: (pix, { g, s, n }, cx, neck, hasLegs) => {
      layer(pix, b => { for (const x of [-1, 1]) for (let i = 0; i < 16; i += 1) {
        const at = x < 0 ? cx - 8 - i : cx + 7 + i, high = neck + (i < 7 ? 1 - i * 1.4 : -9 + (i - 7) * 0.6), low = neck + 11 - i * 0.7 - 3 * Math.abs(Math.sin((i / 16) * Math.PI * 3))
        b.rect(at, Math.round(high), 1, Math.max(3, Math.round(low - high)), i % 5 === 4 ? n.deep : x < 0 ? n.base : n.shade).rect(at, Math.round(high), 1, 2, x < 0 ? s.light : s.base)
      } })
      if (hasLegs) layer(pix, b => { const end = neck + g.bh; bar(b, cx + 6, end - 1, cx + 15, end + 1, 4, s); bar(b, cx + 15, end + 1, cx + 18, end - 4, 3, s); b.rows(cx + 15, end - 9, ['...n..', '..nnn.', '.nnnnn', '..nnn.'], { n: n.base }) })
    },
    trunk: (pix, { g, s }, cx, neck) => layer(pix, b => { slab(b, cx - g.bw / 2, neck, g.bw, g.bh, s, 4); const belly = t('#ecd6a2', 0.7); b.box(cx - 5, neck + 2, 10, g.bh - 2, belly.base, 2); for (let j = 5; j < g.bh; j += 3) b.rect(cx - 5, neck + j, 10, 1, belly.shade) }, true),
    head: (pix, all, cx, top, mood) => {
      const { g, s, n } = all, y = top + g.eye
      layer(pix, b => { for (const x of [-1, 1]) { bar(b, cx + x * 6, top + 2, cx + x * 8, top - 3, 4, IVORY); bar(b, cx + x * 8, top - 3, cx + x * 7, top - 7, 2, IVORY); for (let i = 0; i < 5; i += 1) b.rect(x < 0 ? cx - 12 - i : cx + 11 + i, top + 7 - (i >> 1), 1, 5 - i, x < 0 ? s.light : s.base) } b.rect(cx - 1, top - 4, 2, 6, n.base).rect(cx - 2, top - 2, 4, 3, n.base) })
      layer(pix, b => {
        slab(b, cx - g.hw / 2, top, g.hw, g.hh, s, 5); const nose = t('#ecd6a2', 0.7); slab(b, cx - 8, top + 9, 16, 8, nose, 3); b.rect(cx - 4, top + 10, 2, 2, nose.deep).rect(cx + 2, top + 10, 2, 2, nose.deep).rect(cx - 6, top + 13, 12, 1, nose.deep).set(cx - 7, top + 12, nose.deep).set(cx + 6, top + 12, nose.deep)
        b.rect(cx - 5, top + 14, 2, 2, '#ffffff').rect(cx + 3, top + 14, 2, 2, '#ffffff'); eyes(b, all, cx, y, mood)
      })
    },
  },
  snowman: {
    legs: (pix, { s }, cx, base, frame) => layer(pix, b => { ball(b, cx, base - 7 + frame, 14, 8 - frame, s, { flat: 0.9 }); b.rect(0, base, pix.w, 3, null).rect(cx - 1, base - 6, 2, 2, COAL.base).set(cx - 1, base - 6, COAL.glint) }, true),
    trunk: (pix, { g, s }, cx, neck) => layer(pix, b => { ball(b, cx, neck + g.bh / 2, g.bw / 2, g.bh / 2 + 1, s, { flat: 0.9 }); b.rect(cx - 1, neck + 9, 2, 2, COAL.base).set(cx - 1, neck + 9, COAL.glint) }),
    head: (pix, all, cx, top, mood) => {
      const { g, s } = all, y = top + g.eye
      layer(pix, b => { ball(b, cx, top + g.hh / 2, g.hw / 2, g.hh / 2, s, { flat: 0.9 }); eyes(b, all, cx, y, mood); for (const [x, j] of [[-5, 0], [-3, 1], [-1, 2], [1, 2], [3, 1], [5, 0]] as const) b.rect(cx + x - (x > 0 ? 1 : 0), top + g.mouth + j, 1, 1, COAL.base); b.rect(cx - 8, y + 5, 2, 1, BLOOM).rect(cx + 6, y + 5, 2, 1, BLOOM) })
      layer(pix, b => { const c = t('#e08a42', 0.9); b.rect(cx - 1, y + 5, 3, 3, c.base).rect(cx - 5, y + 6, 4, 2, c.base).rect(cx - 8, y + 7, 3, 1, c.base).rect(cx - 1, y + 5, 3, 1, c.light).rect(cx - 5, y + 6, 4, 1, c.light) })
    },
    lap: (pix, { s }) => { ball(pix, 20, 7, 13, 7, s, { flat: 0.9 }); pix.rect(0, 11, 40, 1, null) },
  },
  reindeer: {
    head: (pix, all, cx, top, mood) => {
      const { g, s } = all, y = top + g.eye, horn = t('#b28d62', 0.8)
      layer(pix, b => { for (const x of [-1, 1]) { bar(b, cx + x * 4, top + 2, cx + x * 9, top - 6, 3, horn); bar(b, cx + x * 9, top - 6, cx + x * 8, top - 11, 2, horn); bar(b, cx + x * 8, top - 4, cx + x * 14, top - 7, 2, horn); bar(b, cx + x * 14, top - 7, cx + x * 14, top - 9, 2, horn) } })
      layer(pix, b => { for (const x of [-1, 1]) { bar(b, cx + x * 7, top + 5, cx + x * 14, top + 4, 4, s); b.rect(x < 0 ? cx - 13 : cx + 9, top + 5, 4, 1, BLOOM) } })
      layer(pix, b => { ball(b, cx, top + g.hh / 2, g.hw / 2 + 0.5, g.hh / 2, s, { flat: 0.9 }); b.rect(cx - 3, top, 2, 3, s.deep).rect(cx - 1, top, 2, 4, s.shade).rect(cx + 1, top, 2, 2, s.deep).oval(cx, top + 13.5, 6.4, 4.6, t('#ecdcc0').base); eyes(b, all, cx, y, mood); b.rect(cx - 2, top + 16, 4, 1, s.deep) })
      layer(pix, b => ball(b, cx, top + 12, 3.6, 3, t('#cc4c42'), { steps: 4 }))
    },
  },
  lion: {
    legs: (pix, { m, a }, cx, base, frame) => { for (const x of [-1, 1]) layer(pix, b => { const up = stride(frame, x), at = cx + x * 6 - 4; slab(b, at, base - 9, 8, 7 - up, a, 0); b.rect(at - 1, base - 5 - up, 10, 3, IVORY.base).rect(at + 6, base - 5 - up, 3, 3, IVORY.shade); slab(b, at - 1, base - 2 - up, 10, 2, m, 0) }, true) },
    trunk: (pix, { g, m, a }, cx, neck) => layer(pix, b => { const L = cx - g.bw / 2; slab(b, L, neck, g.bw, g.bh, m, 3); for (let i = 0; i < g.bw; i += 1) b.rect(L + i, neck + g.bh - 5, 1, 1 + [0, 1, 2, 2, 1][i % 5]!, i > 15 ? a.shade : a.base) }, true),
    head: (pix, all, cx, top, mood) => {
      const { g, m, a } = all, y = top + g.eye
      layer(pix, b => { for (let i = 0; i < 10; i += 1) { const r = Math.PI * (-0.12 + (i * 1.24) / 9); ball(b, cx + 14 * Math.cos(r), top + 11 + 9 * Math.sin(r), 4, 4, IVORY) } })
      layer(pix, b => { for (const x of [-1, 1]) { ball(b, cx + x * 12, top + 2, 4.4, 4.4, m); b.rect(cx + x * 13 - 1, top + 1, 2, 3, BLOOM) } })
      layer(pix, b => {
        ball(b, cx, top + 10.5, 13.5, 10.5, m, { flat: 0.9 }); b.rect(cx - 12, y + 5, 3, 2, a.base).rect(cx + 9, y + 5, 3, 2, a.base)
        b.box(cx - 7, top + 15, 14, 5, '#5f2a36', 1).rect(cx - 6, top + 15, 12, 2, '#ffffff').rect(cx - 2, top + 18, 4, 1, BLOOM); for (let i = 0; i < 20; i += 1) b.rect(cx - 10 + i, top + 13 - (i < 3 || i > 16 ? 1 : 0), 1, 2 + (i % 2), i > 13 ? IVORY.shade : IVORY.base)
      })
      layer(pix, b => { for (const x of [cx - g.gap, cx + g.gap]) { b.oval(x, y, 5, 5, a.base).oval(x, y, 4, 4, mood === 'asleep' ? m.light : '#ffffff'); if (mood === 'calm') b.box(x - 2, y - 2, 4, 5, INK, 1).set(x - 1, y - 1, '#ffffff'); else for (let i = -3; i < 3; i += 1) b.rect(x + i, y + (mood === 'happy' ? -1 : 1) + (mood === 'happy' ? 1 : -1) * [1, 0, 0, 0, 0, 1][i + 3]!, 1, 2, INK) } })
      layer(pix, b => { for (const x of [-1, 1]) for (let i = 0; i < 11; i += 1) b.rect(x < 0 ? cx - 3 - i : cx + 2 + i, y - [6, 7, 8, 8, 8, 8, 7, 7, 6, 5, 4][i]!, 1, i % 3 === 2 ? 4 : 3, x < 0 ? IVORY.light : i > 6 ? IVORY.shade : IVORY.base) })
      layer(pix, b => { ball(b, cx, top + 12, 3, 2.4, t('#dd9aa0', 0.8)); for (let j = 0; j < 8; j += 1) b.rect(cx - 1 - (j >> 2), top - 5 + j, 2 + (j >> 2) * 2, 1, j % 3 === 2 ? a.shade : a.light); b.rect(cx - 2, top + 3, 4, 3, '#cfe3e4').rect(cx - 2, top + 3, 2, 1, '#ffffff') })
    },
  },
}
// A cloth round the whole head: only the eyes are free. The knot of the band is at the right.
function hood(b: Pix, all: All, cx: number, top: number) {
  const { g, m, a } = all, x = Math.round(cx - g.hw / 2) - 1, y = top + g.eye
  slab(b, x, top - 3, g.hw + 2, g.hh + 4, m, 4); b.rect(x + 6, top - 2, 6, 1, m.glint).rect(cx - 9, y - 2, 18, 7, null)
  b.rect(x, top + 1, g.hw + 2, 3, a.base).rect(x, top + 1, 12, 1, a.light).rect(x + g.hw - 1, top + 1, 3, 3, a.shade); bar(b, cx + 12, top + 2, cx + 19, top - 1, 3, a); bar(b, cx + 12, top + 3, cx + 18, top + 7, 3, a)
}
function cone(b: Pix, all: All, cx: number, top: number) {
  const c = t(all.p.hatColor, 0.9), star = '#efc65a'
  for (let j = 0; j < 15; j += 1) { const half = 1.2 + j * 0.62, mid = cx + Math.max(0, 7 - j) * 0.9, x = Math.round(mid - half), w = Math.round(half * 2); b.rect(x, top - 14 + j, w, 1, c.base).rect(x, top - 14 + j, Math.max(1, Math.round(w * 0.3)), 1, c.light).rect(x + w - Math.round(w * 0.25), top - 14 + j, Math.round(w * 0.25), 1, c.shade) }
  b.rect(cx - 9, top - 1, 18, 2, all.a.base).rect(cx + 5, top - 1, 4, 2, all.a.shade); slab(b, cx - 17, top + 1, 34, 3, c, 1)
  for (const [x, y] of [[-2, -5], [5, -3]] as const) b.rect(cx + x - 1, top + y, 3, 1, star).rect(cx + x, top + y - 1, 1, 3, star)
}
// Polished metal: a band of light over the face, and two sparks.
function shine(pix: Pix, cx: number, top: number) {
  for (const [x, y, r] of [[-16, 0, 3], [18, 9, 2]] as const) layer(pix, b => b.rect(cx + x - r, top + y, r * 2 + 1, 1, '#fff3c0').rect(cx + x, top + y - r, 1, r * 2 + 1, '#fff3c0').rect(cx + x - 1, top + y - 1, 3, 3, '#fff3c0'))
  for (let j = 0; j < 3; j += 1) pix.rect(cx - 5 - j, top + j, 4, 1, GILT.glint)
}
// Bald on top, brows that meet, and a moustache that he is proud of; his watch hangs on a chain.
function stern(pix: Pix, all: All, cx: number, top: number) {
  const { p, g, s } = all, h = t(p.hairColor, 0.7), y = top + g.eye, my = top + g.mouth + 1, r = g.hw / 2
  layer(pix, b => b.box(cx - 8, top - 2, 16, 5, s.base, 2).rect(cx - 6, top - 2, 9, 1, s.light).rect(cx - 5, top - 1, 4, 1, s.glint).rect(cx + 4, top - 1, 3, 3, s.shade), true)
  layer(pix, b => b.box(cx - r - 2, top + 1, 4, 6, h.base, 1).box(cx + r - 2, top + 1, 4, 6, h.shade, 1))
  for (let i = 0; i < 7; i += 1) for (const x of [cx - 9 + i, cx + 8 - i]) pix.rect(x, y - 4 + (i >> 1), 1, 2, h.deep)
  layer(pix, b => b.rect(cx - 4, my - 3, 8, 1, h.light).rect(cx - 6, my - 2, 12, 2, h.base).rect(cx - 8, my - 1, 5, 2, h.base).rect(cx + 3, my - 1, 5, 2, h.shade).rect(cx - 9, my - 2, 1, 2, h.light).rect(cx + 8, my - 2, 1, 2, h.shade))
  for (const [i, j] of [0, 1, 2, 2, 2, 1, 0].entries()) pix.rect(cx - 9 + i, top + g.hh + 7 + j, 1, 1, '#e3bd62')
}

// ---- hats and extras
function hat(pix: Pix, all: All, cx: number, neck: number) {
  const { p, g, a } = all; if (p.hat === 'none') return
  const b = new Pix(pix.w, pix.h), top = topOf(g, neck), c = t(p.hatColor, 0.9), w = Math.min(24, p.kind === 'cat' ? g.hw - 9 : p.kind === 'bear' ? g.hw - 5 : g.hw) + (isPerson(p.kind) ? 2 : 0), x = Math.round(cx - w / 2)
  if (p.hat === 'beanie') { b.box(x, top - 5, w, 9, c.base, 4).rect(x + 4, top - 4, w * 0.35, 1, c.glint).rect(x + w - 4, top - 2, 3, 5, c.shade); slab(b, x - 1, top + 1, w + 2, 4, c, 1); for (let i = 1; i < w; i += 3) b.rect(x + i, top + 2, 1, 2, c.shade); ball(b, cx, top - 6, 3, 2.6, t(WHITE, 0.5)) }
  if (p.hat === 'cap') { b.box(x, top - 4, w, 8, c.base, 3).rect(x + 3, top - 4, w * 0.4, 1, c.glint).rect(x + w - 4, top - 2, 3, 5, c.shade).rect(cx - 2, top - 2, 4, 4, WHITE); slab(b, x - 4, top + 3, Math.round(w * 0.75), 3, t(c.shade, 0.8), 1) }
  if (p.hat === 'nonla') { const k = t('#e6c98a'), half = Math.max(13, g.hw / 2 + 4); for (let j = 0; j < 11; j += 1) { const r = 1 + (j / 10) * half; b.rect(Math.round(cx - r), top - 7 + j, Math.round(r * 2), 1, j % 3 === 2 ? k.shade : k.base).rect(Math.round(cx - r), top - 7 + j, Math.round(r * 0.7), 1, j % 3 === 2 ? k.base : k.light) } b.rect(Math.round(cx - half) - 1, top + 4, Math.round(half * 2) + 2, 1, k.deep) }
  if (p.hat === 'headphones') { const k = t(p.role, 0.9), y = top + Math.max(3, g.eye) - 2, e = Math.round(g.hw / 2) + (p.kind === 'elephant' ? 1 : 0); b.box(cx - e - 1, top - 3, e * 2 + 2, 3, '#4a4658', 1).rect(cx - e - 2, top - 1, 2, y - top + 1, '#4a4658').rect(cx + e, top - 1, 2, y - top + 1, '#4a4658'); slab(b, cx - e - 4, y, 5, 8, k, 1); slab(b, cx + e - 1, y, 5, 8, k, 1) }
  if (p.hat === 'tophat') { const k = t('#4a4458', 0.8), v = Math.min(w - 4, 14); slab(b, Math.round(cx - v / 2), top - 9, v, 11, k, 1); b.rect(Math.round(cx - v / 2), top - 2, v, 3, a.base); slab(b, Math.round(cx - v / 2) - 4, top + 1, v + 8, 2, k, 0) }
  if (p.hat === 'hardhat') { const k = t(p.spin % 2 ? '#f0c23e' : '#f2f0e8', 0.8); b.box(x, top - 5, w, 9, k.base, 4).rect(x + 4, top - 4, w * 0.35, 1, k.glint).rect(x + w - 4, top - 2, 3, 5, k.shade).rect(cx - 2, top - 6, 4, 8, k.light); slab(b, x - 2, top + 3, w + 4, 2, k, 0) }
  if (p.hat === 'beret') { ball(b, cx - 2, top, w / 2 + 2, 4.6, c); b.rect(cx - 3, top - 6, 2, 3, c.deep) }
  if (p.hat === 'bow') { const y = top - (p.kind === 'frog' ? 1 : 0); for (const s of [-1, 1]) for (let i = 1; i < 6; i += 1) b.rect(cx + 5 + s * i, y - Math.ceil(i * 0.7), 1, Math.ceil(i * 0.7) * 2, s < 0 ? a.light : a.base); b.rect(cx + 4, y - 1, 3, 3, a.shade) }
  if (p.hat === 'chef') { const k = t('#f8f6f0', 0.5); for (const i of [-5, 0, 5]) ball(b, cx + i, top - 6, 5, 4.4, k); slab(b, cx - 7, top - 4, 14, 6, k, 0) }
  if (p.hat === 'party') { for (let j = 0; j < 11; j += 1) { const r = 0.6 + j * 0.55; b.rect(Math.round(cx - r), top - 9 + j, Math.max(1, Math.round(r * 2)), 1, j % 4 < 2 ? a.base : WHITE) } b.oval(cx, top - 9, 2, 2, '#f6d05a') }
  if (p.hat === 'crown') { const k = t('#efc04a'), v = Math.min(w - 4, 16), at = Math.round(cx - v / 2); b.rect(at, top - 2, v, 4, k.base).rect(at, top + 1, v, 1, k.shade); for (const i of [0, v / 2 - 1.5, v - 3]) b.rect(Math.round(at + i), top - 5, 3, 4, k.light).set(Math.round(at + i) + 1, top - 6, k.glint); b.rect(cx - 1, top - 1, 2, 2, '#d8503a').rect(at + 2, top - 1, 1, 2, a.base).rect(at + v - 3, top - 1, 1, 2, a.base) }
  if (p.hat === 'viking') { const k = t('#a4adbd', 0.9), horn = t('#f1e6cc', 0.7); for (const s of [-1, 1]) { bar(b, cx + s * (w / 2 - 1), top, cx + s * (w / 2 + 3), top - 2, 4, horn); bar(b, cx + s * (w / 2 + 3), top - 2, cx + s * (w / 2 + 4), top - 8, 3, horn) } b.box(x, top - 5, w, 9, k.base, 4).rect(x + 4, top - 4, w * 0.3, 1, k.glint).rect(cx - 1, top - 5, 3, 8, k.shade).rect(x - 1, top + 2, w + 2, 2, '#c9962e') }
  if (p.hat === 'flower') { const [fx, fy] = [cx + g.hw / 2 - 4, top + 1]; for (const [i, j] of [[-2, 0], [2, 0], [0, -2], [0, 2]] as const) b.oval(fx + i, fy + j, 1.8, 1.8, WHITE); b.oval(fx, fy, 1.4, 1.4, '#f0b93a') }
  // The tip falls to the right side, with the bobble at its end.
  if (p.hat === 'santa') { const fur = t('#f3ecdd', 0.6); for (let j = 0; j < 11; j += 1) { const half = (w / 2) * (0.2 + 0.8 * Math.sqrt(j / 10)), mid = cx + (10 - j) * 0.45; b.rect(Math.round(mid - half), top - 9 + j, Math.round(half * 2), 1, c.base).rect(Math.round(mid - half), top - 9 + j, Math.round(half * 0.7), 1, c.light).rect(Math.round(mid + half) - 4, top - 9 + j, 4, 1, c.shade) } bar(b, cx + 5, top - 7, x + w, top - 3, 4, c); slab(b, x - 1, top, w + 2, 4, fur, 1); ball(b, x + w + 1, top - 1, 3, 3, fur) }
  // A ring of folds, open at the top; the folds of both sides meet at the middle of the forehead.
  if (p.hat === 'khanxep') { const l = x - 1, v = w + 2; b.box(l, top - 6, v, 10, c.base, 3).rect(l + 3, top - 6, v - 6, 1, c.light).rect(l + 4, top - 5, v - 8, 2, c.deep).rect(l + 3, top - 3, v - 6, 1, GOLD); for (let i = 1; i < v - 1; i += 1) { const y = top - 2 + Math.min(2, Math.floor(Math.abs(l + i + 0.5 - cx) / 2.5)), isLit = i < v * 0.45; for (const j of [0, 3]) if (y + j < top + 4) b.over(l + i, y + j, 1, 1, () => c.deep).over(l + i, y + j + 1, 1, 1, () => (isLit ? c.light : c.base)) } b.over(l + v - 3, top - 3, 3, 7, now => (now === c.base || now === c.light ? c.shade : now)) }
  if (p.hat === 'hood') hood(b, all, cx, top)
  if (p.hat === 'wizard') cone(b, all, cx, top)
  if (p.hat === 'shine') shine(pix, cx, top)
  pix.put(edge(b, false), 0, 0)
}
function extra(pix: Pix, all: All, cx: number, neck: number, mood: Mood) {
  const { p, g, a } = all, top = topOf(g, neck), y = top + g.eye, chin = Math.max(top + g.hh - 1, neck), b = new Pix(pix.w, pix.h), w = Math.min(g.bw + 2, g.hw), x = Math.round(cx - w / 2)
  if (p.extra === 'glasses') { const c = p.isOld ? GOLD : '#4a3a4e'; for (const side of [-1, 1]) { const q = cx + side * g.gap; pix.rect(q - 3, y - 2, 6, 1, c).rect(q - 3, y + 4, 6, 1, c).rect(q - 4, y - 1, 1, 5, c).rect(q + 3, y - 1, 1, 5, c) } pix.rect(cx - g.gap + 4, y, Math.max(1, g.gap * 2 - 8), 1, c) }
  if (p.extra === 'shades') { for (const s of [-1, 1]) pix.box(cx + s * g.gap - 4, y - 1, 8, 5, '#2a2636', 1).rect(cx + s * g.gap - 2, y, 2, 1, '#8a86a8'); pix.rect(cx - 1, y, 2, 1, '#2a2636') }
  if (p.extra === 'moustache') { const c = isPerson(p.kind) && p.hair !== 'bald' ? t(p.hairColor).base : '#4a3530', my = top + g.mouth; pix.rect(cx - 5, my - 2, 10, 2, c).rect(cx - 6, my - 1, 2, 2, c).rect(cx + 4, my - 1, 2, 2, c) }
  if (p.extra === 'stern') stern(pix, all, cx, top)
  if (p.extra === 'bowtie') { for (const s of [-1, 1]) for (let i = 1; i < 6; i += 1) b.rect(cx + s * i - (s < 0 ? 1 : 0), chin + 2 - Math.ceil(i * 0.55), 1, Math.ceil(i * 0.55) * 2, s < 0 ? a.light : a.base); b.rect(cx - 1, chin + 1, 2, 2, a.deep) }
  if (p.extra === 'scarf' || p.outfit === 'baba') { const isCheck = p.outfit === 'baba'; slab(b, x, chin, w, 5, isCheck ? t('#f4efe2', 0.6) : a, 1); slab(b, cx + 2, chin + 3, 5, 8, isCheck ? t('#f4efe2', 0.6) : a, 0); if (isCheck) b.over(x, chin, w + 4, 12, (c, i, j) => ((i + j) % 4 < 2 ? c : '#3d3a48')); else b.rect(cx + 2, chin + 9, 5, 1, a.light) }
  if (p.outfit === 'turtleneck') { slab(b, Math.round(cx - w / 2) + 1, chin, w - 2, 4, all.m, 1); for (let i = 2; i < w - 3; i += 2) b.rect(Math.round(cx - w / 2) + 1 + i, chin + 1, 1, 2, all.m.shade) }
  if (p.outfit === 'space') { slab(b, x - 1, chin, w + 2, 4, STEEL, 1); b.rect(x + 1, chin + 1, w - 2, 1, '#d8503a') }
  pix.put(edge(b, false), 0, 0)
}
export type Load = 'none' | 'wide' | 'small'
type Pose = { base?: number; frame?: 0 | 1; load?: Load | 'hidden'; reach?: number; tilt?: number; dip?: number }
// How far from the middle the hands hold a load: a desk is wide, a sheet of paper is small.
const SPREAD = { wide: 18, small: 10 }

// A desk or a seat hides the arms; whoever stands lets them hang, or lifts them to the row where the load rests.
function figure(pix: Pix, all: All, cx: number, neck: number, mood: Mood, { base, frame = 0, load = 'hidden', reach = 0, tilt = 0, dip = 0 }: Pose = {}) {
  const { g } = all, half = g.bw / 2
  behind(pix, all, cx, neck, base !== undefined); if (base !== undefined) legs(pix, all, cx, base, frame)
  torso(pix, all, cx, neck)
  if (load === 'none') { const len = Math.min(12, g.bh - 2); for (const s of [-1, 1]) arm(pix, all, [[Math.round(cx + s * (half + 0.5)), neck + 3], [Math.round(cx + s * (half + 2)), neck + 3 + len + (frame && s > 0 ? -2 : 0)]]) }
  if (load === 'wide' || load === 'small') { const out = load === 'wide' ? SPREAD.wide : Math.min(18, Math.round(Math.max(half, g.hw / 2)) + 4); for (const s of [-1, 1]) arm(pix, all, [[Math.round(cx + s * half), neck + 4], [cx + s * out, Math.round((neck + reach) / 2) + 2], [cx + s * SPREAD[load], reach + 3]], false) }
  const [hx, hy] = [cx + tilt, neck + Math.abs(tilt) + dip]
  head(pix, all, hx, hy, mood); hair(pix, all, hx, hy); beard(pix, all, hx, hy); extra(pix, all, hx, hy, mood); hat(pix, all, hx, hy)
}
const shoe = ({ p, s }: All) => (isPerson(p.kind) ? t('#4a3a44', 0.7) : s)

const HIDDEN = 35
// The upper part of someone at a desk or on a sofa. Whoever is too tall for the picture sits lower.
export function bust(p: Person, mood: Mood): Pix {
  const all = dressed(p), room = 20, tall = new Pix(74, 62 + room), pix = new Pix(74, 62)
  figure(tall, all, 37, HIDDEN + room - all.g.show, mood)
  const top = Math.floor(tall.dots.findIndex(Boolean) / tall.w)

  return pix.put(tall, 0, Math.max(1 - top, -room))
}
export function knees(p: Person): Pix {
  const all = dressed(p), pix = new Pix(40, 12), own = OWN[p.kind]?.lap; if (own) { own(pix, all); return edge(pix) }
  for (const s of [-1, 1]) { slab(pix, 20 + s * 5 - 3, 1, 6, 6, t(p.legs, 0.8), 1); slab(pix, 20 + s * 5 - 4, 6, 8, 3, shoe(all), 1) }

  return edge(pix)
}
export function hand(p: Person, isRight: boolean): Pix {
  const all = dressed(p), pix = new Pix(20, 12)
  slab(pix, isRight ? 11 : 4, 3, 5, 5, sleeve(all), 1); palm(pix, all, 10, 5)

  return edge(pix)
}
export function raised(p: Person): Pix {
  const pix = new Pix(24, 36)
  arm(pix, dressed(p), [[5, 29], [11, 20], [11, 11]])

  return pix
}
const standing = (pix: Pix, all: All, frame: 0 | 1, load: Load, mood: Mood, reach = 0) => figure(pix, all, 37, 88 - all.g.leg - all.g.bh, mood, { base: 88, frame, load, reach })
const lifts = new WeakMap<Person, number>()
// A load rests on whatever is highest: hair, ears, a hat or an antenna.
export function liftOf(p: Person): number {
  const known = lifts.get(p)
  if (known !== undefined) return known
  const pix = new Pix(74, 88)
  standing(pix, dressed(p), 0, 'none', 'calm')
  const lift = Math.floor(pix.dots.findIndex(Boolean) / pix.w)
  lifts.set(p, lift)

  return lift
}
export function body(p: Person, frame: 0 | 1, load: Load, mood: Mood): Pix {
  const pix = new Pix(74, 88)
  standing(pix, dressed(p), frame, load, mood, load === 'none' ? 0 : liftOf(p))

  return pix
}
export function grip(p: Person, load: 'wide' | 'small'): Pix {
  const all = dressed(p), pix = new Pix(74, 88)
  for (const s of [-1, 1]) palm(pix, all, 37 + s * SPREAD[load], liftOf(p))

  return edge(pix)
}
export function dozer(p: Person, pose: 'awake' | 'asleep' | 'nod'): Pix {
  const all = dressed(p), pix = new Pix(50, 66), feet = new Pix(50, 66), isAwake = pose === 'awake'
  figure(pix, all, 25, isAwake ? 33 : 39, isAwake ? 'calm' : 'asleep', { tilt: isAwake ? 0 : -2, dip: pose === 'nod' ? 1 : 0 })
  for (const s of [-1, 1]) slab(feet, 25 + s * 5 - 4, 57, 8, 4, shoe(all), 1)

  return pix.put(edge(feet), 0, 0)
}
export function paws(p: Person, isAwake: boolean): Pix {
  const all = dressed(p), pix = new Pix(50, 66)
  for (const s of [-1, 1]) palm(pix, all, 25 + s * (isAwake ? 12 : 13), isAwake ? 42 : 35)

  return edge(pix)
}
