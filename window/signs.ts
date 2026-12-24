import { Pix, edge, tone } from '../hooks/people/brush'

const INK = '#3a2a3f'
const CREAM = '#fffaf0'
const RED = { paper: '#e2512f', edge: '#7a2415', foot: '#c23f20' }

export type Sign = 'type' | 'run' | 'search' | 'read' | 'think0' | 'think1' | 'think2' | 'wait' | 'hold' | 'done' | 'error' | 'ready' | 'wake'

// A bubble with its tip at the lower middle.
export function shape(w: number, h: number, isAlert: boolean): Pix {
  const pix = new Pix(w, h)
  const [paper, line, foot] = isAlert ? [RED.paper, RED.edge, RED.foot] : [CREAM, INK, '#eadfc8']
  const [body, middle] = [h - 4, w / 2]
  pix.box(0, 0, w, body, line, 2)
  for (let i = 0; i < 4; i += 1) pix.rect(middle - 4 + i, body + i, 8 - 2 * i, 1, line)
  pix.box(1, 1, w - 2, body - 2, paper, 2)
  for (let i = 0; i < 3; i += 1) pix.rect(middle - 3 + i, body - 1 + i, 6 - 2 * i, 1, paper)

  return pix.rect(3, body - 3, w - 6, 1, foot)
}

const DRAW: Record<Sign, (pix: Pix) => void> = {
  wait: pix => void pix.box(11, 4, 4, 9, '#ffffff', 1).box(11, 15, 4, 4, '#ffffff', 1),
  error(pix) {
    for (let i = 0; i < 3; i += 1) pix.line(7 + i, 5, 16 + i, 16, '#ffffff').line(16 + i, 5, 7 + i, 16, '#ffffff')
  },
  wake(pix) {
    for (const x of [7, 15]) pix.box(x, 4, 4, 9, '#d8412f', 1).rect(x + 1, 5, 1, 6, '#f08a6a').box(x, 15, 4, 4, '#d8412f', 1).set(x + 1, 16, '#f08a6a')
  },
  think0: pix => dots(pix, 0),
  think1: pix => dots(pix, 1),
  think2: pix => dots(pix, 2),
  done(pix) {
    for (let i = 0; i < 3; i += 1) {
      const green = i === 2 ? '#1f7a4e' : '#36b377'
      pix.line(6, 11 + i, 10, 15 + i, green).line(10, 15 + i, 19, 6 + i, green)
    }
  },
  run(pix) {
    pix.box(4, 4, 18, 14, '#2a2740', 1).rect(5, 4, 16, 3, '#57527a').set(6, 5, '#ff7a66').set(8, 5, '#f2c14e').set(10, 5, '#4fd894')
    for (const x of [7, 8]) pix.line(x, 9, x + 3, 12, '#4fd894').line(x + 3, 12, x, 15, '#4fd894')
    pix.rect(13, 15, 6, 1, '#d9f7e6')
  },
  search(pix) {
    pix.oval(11, 9.5, 6.4, 6.4, INK).oval(11, 9.5, 4.6, 4.6, '#9fd8ea').rect(8, 7, 3, 1, '#ffffff').rect(8, 8, 1, 2, '#ffffff')
    ;['#6d432c', '#c9824c', '#8a5638'].forEach((wood, i) => pix.line(15 + i, 13, 19 + i, 17, wood))
  },
  type(pix) {
    ;['#f7d77a', '#f2b93b', '#f2b93b', '#c98a1e'].forEach((yellow, i) => pix.line(8 + i, 14 + (i > 2 ? 1 : 0), 16 + i, 6 + (i > 2 ? 1 : 0), yellow))
    pix.rect(17, 4, 4, 4, '#e98a8a').rect(16, 6, 2, 2, '#b9c0cc').rect(6, 15, 4, 2, '#f3d3a6').rect(5, 17, 2, 2, INK).line(7, 15, 9, 17, '#c9a06a')
  },
  read(pix) {
    pix.box(3, 6, 20, 12, '#a8432f', 1).rect(4, 5, 8, 11, '#fffdf6').rect(14, 5, 8, 11, '#fffdf6').rect(12, 6, 2, 11, '#d8c9ac')
    for (const y of [7, 9, 11, 13]) pix.rect(5, y, 5, 1, '#9a8f86').rect(16, y, 5, 1, '#9a8f86')
  },
  hold(pix) {
    const [wood, sand, glass] = [tone('#a8683e'), '#efb23e', '#dcecf0']
    for (let j = 0; j < 12; j += 1) {
      const half = Math.max(1, Math.abs(j - 5.5) - 0.5)
      pix.rect(13 - half - 1, 5 + j, half * 2 + 2, 1, INK).rect(13 - half, 5 + j, half * 2, 1, glass)
    }
    pix.rect(10, 8, 6, 1, sand).rect(11, 9, 4, 1, sand).rect(12, 10, 2, 3, sand).rect(11, 14, 4, 1, sand).rect(9, 15, 8, 2, sand).rect(9, 16, 8, 1, '#d1922a')
    for (const y of [3, 17]) pix.box(7, y, 12, 2, wood.base, 0).rect(7, y, 12, 1, wood.light).rect(17, y, 2, 2, wood.shade)
  },
  ready(pix) {
    const cup = tone('#7d9db5', 0.8)
    pix.rect(5, 9, 13, 10, INK).rect(17, 10, 4, 7, INK).rect(18, 12, 1, 3, CREAM)
    pix.rect(6, 9, 11, 9, cup.base).rect(6, 9, 11, 2, '#6b4030').rect(6, 11, 2, 7, cup.light).rect(14, 11, 3, 7, cup.shade)
    for (const [x, y] of [[8, 4], [13, 3]] as const) pix.rect(x, y, 1, 2, '#b9aebf').rect(x + 1, y + 2, 1, 2, '#b9aebf').rect(x, y + 4, 1, 1, '#b9aebf')
  },
}

function dots(pix: Pix, lit: number) {
  for (const i of [0, 1, 2]) pix.box(5 + i * 6, i === lit ? 8 : 9, 4, 4, i === lit ? INK : '#c4bac8', 1)
}

export function bubble(sign: Sign): Pix {
  const pix = shape(26, 27, sign === 'wait' || sign === 'error')
  DRAW[sign](pix)

  return pix
}

// What one agent brings to another.
export type Paper = 'task' | 'report' | 'note' | 'question' | 'advice'

const WHITE = tone('#fbf4e2', 0.6)

// A sheet with its upper right corner folded.
function sheet(pix: Pix, isTinted = false) {
  const c = isTinted ? tone('#fdf0c8', 0.6) : WHITE
  pix.rect(3, 2, 16, 20, c.base).rect(3, 2, 1, 20, c.glint).rect(18, 2, 1, 20, c.shade).rect(3, 21, 16, 1, c.shade)
  for (let j = 0; j < 5; j += 1) pix.rect(14, 2 + j, 5, 1, null).rect(14, 2 + j, j + 1, 1, c.deep)
}

const PAPERS: Record<Paper, (pix: Pix) => void> = {
  task(pix) {
    const [board, steel] = [tone('#e0803f'), tone('#a3abbd')]
    pix.box(2, 3, 18, 20, board.base, 1).rect(3, 3, 16, 1, board.light).rect(2, 4, 1, 18, board.light).rect(18, 4, 2, 18, board.shade).rect(3, 22, 16, 1, board.shade)
    pix.rect(4, 6, 14, 14, WHITE.base).rect(4, 6, 1, 14, WHITE.glint)
    for (const y of [9, 12, 15]) pix.rect(6, y, 2, 2, '#e0803f').rect(9, y, 7, 1, '#9a8f86')
    pix.box(7, 1, 8, 5, steel.base, 1).rect(8, 1, 6, 1, steel.glint).rect(10, 2, 2, 1, steel.deep).rect(8, 5, 6, 1, steel.shade)
  },
  report(pix) {
    sheet(pix)
    for (const [y, w] of [[5, 7], [7, 7], [9, 11]] as const) pix.rect(5, y, w, 1, '#a99e92')
    for (let i = 0; i < 3; i += 1) {
      const green = i === 2 ? '#1f7a4e' : '#36b377'
      pix.line(6, 14 + i, 9, 17 + i, green).line(9, 17 + i, 16, 10 + i, green)
    }
  },
  note(pix) {
    pix.box(1, 5, 20, 14, WHITE.base, 1).rect(2, 5, 18, 1, WHITE.glint).rect(2, 18, 18, 1, WHITE.shade)
    pix.line(2, 17, 8, 12, WHITE.shade).line(19, 17, 13, 12, WHITE.shade)
    pix.line(2, 6, 10, 13, WHITE.deep).line(19, 6, 11, 13, WHITE.deep).oval(11, 12.5, 2.6, 2.6, '#d0573f').set(10, 11, '#f0977f')
  },
  question(pix) {
    sheet(pix)
    pix.rows(6, 8, ['.bbbbbb.', 'bbbbbbbb', 'bb....bb', '.....bbb', '...bbbb.', '...bb...', '........', '...bb...', '...bb...'], { b: '#3d6fb8' })
  },
  advice(pix) {
    sheet(pix, true)
    pix.rows(6, 9, ['.....y.....', '....yyy....', '....yyy....', 'lyyyyyyyyyd', '.lyyyyyyyd.', '..lyyyyyd..', '..yyyyyyd..', '..yyy.ddd..', '..y.....d..'], { l: '#f9dc84', y: '#eeb43a', d: '#c98a1e' })
  },
}

export function paper(kind: Paper): Pix {
  const pix = new Pix(22, 24)
  PAPERS[kind](pix)

  return edge(pix, false)
}

export const paperBubble = (kind: Paper): Pix => shape(32, 33, false).put(paper(kind), 5, 2)
