// What the windows and the clock on the wall show at a time of the day, with the snow of Christmas and the large moons of two other feasts.
import { Pix, edge } from '../hooks/people/brush'
import { FAIR, cloudsIn, crestsAt, dial, framed, hillsIn, skyIn, treeIn, windows } from './room'
import type { Bands, Clouds } from './room'

export type Phase = 'dawn' | 'day' | 'dusk' | 'night'

export function phaseOf(date: Date): Phase {
  const at = date.getHours() * 60 + date.getMinutes()

  return at < 5 * 60 || at >= 18 * 60 + 30 ? 'night' : at < 7 * 60 ? 'dawn' : at < 17 * 60 ? 'day' : 'dusk'
}

type Look = {
  sky: Bands; clouds: Clouds; cloud: string; under: string
  far: string; farRim: string; near: string; nearRim: string
  leaves: string; lit: string; trunk: string
  // On the hills under a low sun.
  shine?: string
}

const PUFFS: Clouds = [[4, 7, 15], [9, 5, 8], [34, 12, 16], [40, 10, 7]]
const STREAKS: Clouds = [[8, 7, 8], [2, 9, 19], [40, 6, 8], [33, 8, 17]]
const VEIL: Clouds = [[8, 10, 6], [3, 12, 14]]

const CLEAR: Record<Exclude<Phase, 'day'>, Look> = {
  dawn: {
    sky: [[5, '#a9bfe0'], [10, '#bfc8e2'], [15, '#d8cde0'], [21, '#edd0d6'], [25, '#f6d7c8'], [36, '#fae0c0']],
    clouds: PUFFS, cloud: '#f3dfe6', under: '#f8cdb8',
    far: '#93aab4', farRim: '#b4b9bd', near: '#64897f', nearRim: '#83a294', leaves: '#4d7a72', lit: '#7f9f8c', trunk: '#5c4a50', shine: '#b9c1b1',
  },
  dusk: {
    sky: [[5, '#8583b8'], [10, '#a68cb8'], [15, '#c897b0'], [21, '#e2a49c'], [25, '#efb287'], [36, '#f4bd80']],
    clouds: STREAKS, cloud: '#9a7aa8', under: '#f0b094',
    far: '#92779c', farRim: '#b58799', near: '#665f84', nearRim: '#80708e', leaves: '#514b70', lit: '#80688a', trunk: '#453750', shine: '#b48797',
  },
  night: {
    sky: [[6, '#3a5592'], [12, '#43629f'], [18, '#4f72ab'], [25, '#5f84b8'], [36, '#7298c4']],
    clouds: VEIL, cloud: '#6080b4', under: '#5676ac',
    far: '#4d6e9c', farRim: '#5b7dab', near: '#365680', nearRim: '#426590', leaves: '#2c4870', lit: '#456a94', trunk: '#263a5a',
  },
}

// Under snow, lit is the snow on the tree.
const SNOWY: Record<Phase, Look> = {
  dawn: {
    sky: [[5, '#a6b4d2'], [10, '#b8bdd6'], [15, '#ccc3d6'], [21, '#dcc7d0'], [25, '#e6cec8'], [36, '#ecd6c6']],
    clouds: PUFFS, cloud: '#dfd3de', under: '#e6c8c2',
    far: '#c6c2d6', farRim: '#d9d0dc', near: '#dcdae8', nearRim: '#f4eaec', leaves: '#5d8580', lit: '#f2e8ec', trunk: '#5c4a50', shine: '#fbf1e6',
  },
  day: {
    sky: [[9, '#93b9d2'], [18, '#a5c6da'], [25, '#b7d2e1'], [36, '#c6dbe6']],
    clouds: FAIR, cloud: '#d3e2eb', under: '#bdd3e0',
    far: '#d6e3ed', farRim: '#e4edf4', near: '#ebf2f7', nearRim: '#ffffff', leaves: '#4f9a6a', lit: '#fbfdfe', trunk: '#7a4a34',
  },
  dusk: {
    sky: [[5, '#827fae'], [10, '#9a86ae'], [15, '#b690aa'], [21, '#cb9ca0'], [25, '#d8a996'], [36, '#e2b794']],
    clouds: STREAKS, cloud: '#967ba4', under: '#dcae9e',
    far: '#a08cb0', farRim: '#b89cb6', near: '#b5a6c6', nearRim: '#d8c0ce', leaves: '#5c567c', lit: '#d4c4d8', trunk: '#453750', shine: '#e8cdca',
  },
  night: {
    sky: [[6, '#3f5a94'], [12, '#4866a0'], [18, '#5475aa'], [25, '#6285b5'], [36, '#7396c0']],
    clouds: VEIL, cloud: '#6484b4', under: '#5877a8',
    far: '#86a2ca', farRim: '#98b2d6', near: '#a3bcdb', nearRim: '#c3d6ea', leaves: '#345680', lit: '#c3d6ea', trunk: '#263a5a',
  },
}

const SUNS = {
  dawn: { y: 28, disc: '#fff8de', halo: '#fdebc8' },
  dusk: { y: 25, disc: '#ffecac', halo: '#f9ce90' },
}
// Between the bar of the window and the tree.
const SUN_X = 35

const sunIn = (view: Pix, { y, disc, halo }: typeof SUNS['dawn']) => view.oval(SUN_X, y, 6, 6, halo).oval(SUN_X, y, 4, 4, disc)

function moonIn(view: Pix) {
  view.oval(45, 8, 4, 4, (_dx, _dy, x, y) => (Math.hypot(x + 0.5 - 47, y + 0.5 - 7) < 3.3 ? null : '#f7efcf'))
}

// Large and round, low over the hills in the evening too: the moon of the Moon Festival, and an orange one with a bat before it.
export type Moon = 'full' | 'orange'
const MOONS: Record<Moon, { halo: string; disc: string; lit: string; spot: string }> = {
  full: { halo: '#f3e2a6', disc: '#fbeebb', lit: '#fffbe6', spot: '#ecd693' },
  orange: { halo: '#c9845c', disc: '#e9a25a', lit: '#f6c07c', spot: '#d1824a' },
}
function largeMoonIn(view: Pix, moon: Moon) {
  const { halo, disc, lit, spot } = MOONS[moon]
  // Every second dot of the halo lets the sky through.
  view.oval(38, 9, 9, 9, (_dx, _dy, x, y) => ((x + y) % 2 === 0 ? halo : null)).oval(38, 9, 7, 7, (dx, dy) => (dx + dy < -0.7 ? lit : disc))
  for (const [x, y, r] of [[40, 6, 1.5], [36, 12, 1.5], [42, 11, 1]] as const) view.oval(x, y, r, r, spot)
  if (moon === 'orange') view.rows(33, 7, ['k..k..k', 'kkkkkkk', '..kkk..'], { k: '#4b3a5c' })
}

const STARS = [[6, 3], [14, 7], [21, 3], [23, 12], [33, 13], [38, 3], [52, 13]] as const
function starsIn(view: Pix, beat: 0 | 1) {
  STARS.forEach(([x, y], i) => view.set(x, y, i % 3 === 0 ? '#a9c0e2' : '#e4ecf8'))
  const [x, y] = STARS[beat === 0 ? 1 : 4]
  view.rect(x - 1, y, 3, 1, '#a9c0e2').rect(x, y - 1, 1, 3, '#a9c0e2').set(x, y, '#ffffff')
}

const HOUSE = ['..rrr..', '.rrrrr.', 'rrrrrrr', '.wwwww.', '.wywyw.', '.wywyw.']
const HUT = ['.rrr.', 'rrrrr', '.wyw.', '.wyw.']
const housesIn = (view: Pix, r: string, w: string) => view.rows(6, 24, HOUSE, { r, w, y: '#ffd98a' }).rows(17, 28, HUT, { r, w, y: '#ffd98a' })

// The snow on the tree, whose top is behind the bar of the window.
const CAP = ['.ssssss.s.', '..ss.sss..', '..s...s...', '..........', '......sss.', '.sss...s..', '..s.......', '....ss....']

const FAR_FLAKES = [[3, 1], [12, 7], [21, 4], [32, 9], [40, 2], [49, 6], [54, 11]] as const
const NEAR_FLAKES = [[3, 3], [22, 7], [35, 1], [51, 11]] as const
// The flakes of a column are two falls apart, so the first picture follows the second as the second follows the first.
function flakesIn(view: Pix, beat: 0 | 1) {
  for (const [x, y] of FAR_FLAKES) for (let j = y - 12 + beat * 6; j < 36; j += 12) view.set(x, j, '#f2f6fb')
  for (const [x, y] of NEAR_FLAKES) for (let j = y - 16 + beat * 8; j < 36; j += 16) view.rect(x + beat, j, 2, 2, '#ffffff')
}

function outside(look: Look, phase: Phase, isSnowing: boolean, beat: 0 | 1, moon: Moon | null): Pix {
  const view = new Pix(56, 36)
  skyIn(view, look.sky)
  const large = phase === 'dusk' || phase === 'night' ? moon : null
  if (phase === 'dawn' || (phase === 'dusk' && large === null)) sunIn(view, SUNS[phase])
  if (phase === 'night' && large === null) moonIn(view)
  if (phase === 'night' && !isSnowing) starsIn(view, beat)
  if (large !== null) largeMoonIn(view, large)
  cloudsIn(view, look.clouds, look.cloud, look.under)
  hillsIn(view, look.far, look.near)
  for (let x = 0; x < 56; x += 1) {
    const [far, near] = crestsAt(x)
    const shine = Math.abs(x + 0.5 - SUN_X) < 5 ? look.shine : undefined
    view.set(x, far, shine ?? look.farRim).set(x, near, shine ?? look.nearRim)
  }
  if (phase === 'night') housesIn(view, isSnowing ? '#dbe7f3' : '#243c62', isSnowing ? '#5a78a4' : '#6785b0')
  treeIn(view, look.leaves, isSnowing ? look.leaves : look.lit, look.trunk)
  if (isSnowing) view.rows(40, 20, CAP, { s: look.lit })
  if (isSnowing) flakesIn(view, beat)

  return view
}

export function windowsAt(phase: Phase, isSnowing: boolean, beat: 0 | 1, moon: Moon | null = null): Pix {
  if (isSnowing) return framed(outside(SNOWY[phase], phase, true, beat, moon))

  return phase === 'day' ? windows() : framed(outside(CLEAR[phase], phase, false, beat, moon))
}

const [HOUR, MINUTE] = ['#3a2a3f', '#6b4f60']

// The middle of the dial is the corner between four dots, so a hand of two dots lies even on both sides of it.
function handIn(pix: Pix, turn: number, long: number, color: string) {
  const [dx, dy] = [Math.sin(turn * 2 * Math.PI), -Math.cos(turn * 2 * Math.PI)]
  const isFlat = Math.abs(dx) > Math.abs(dy)
  const [ahead, aside] = isFlat ? [dx, dy] : [dy, dx]
  for (let i = 0; i < Math.round(long * Math.abs(ahead)); i += 1) {
    // Just under a half, so that every step of a hand at 45 degrees is rounded the same way.
    const [along, off] = [Math.sign(ahead) * (i + 0.5), Math.sign(aside) * Math.round(Math.abs(aside / ahead) * (i + 0.5) - 0.01)]
    for (const k of [-1, 0]) {
      if (isFlat) pix.set(Math.floor(14 + along), 14 + off + k, color)
      else pix.set(14 + off + k, Math.floor(14 + along), color)
    }
  }
}

export function clockAt(hour: number, minute: number): Pix {
  const pix = dial()
  handIn(pix, minute / 60, 9, MINUTE)
  handIn(pix, (hour + minute / 60) / 12, 6, HOUR)
  pix.rect(13, 13, 2, 2, '#d8604a')

  return edge(pix, false)
}
