// The two blocks at the end of the fair: a park in the evening. They follow the path of the other blocks, over a meadow and a brook.
import type { Block, Item } from './fair'
import { JOIN } from './fairart'

const lamp = (x: number, base: number): Item => ({ part: 'parklamp', x, base, half: 5, tall: 44, deep: 4 })
// Whoever sits on a bench is before its back.
const SITS = 9
const bench = (x: number, base: number): Item => ({ part: 'parkbench', x, base, half: 18, tall: 21, deep: 8, sort: base - SITS })
const bush = (part: 'rosebush' | 'bush', x: number, base: number): Item => ({ part, x, base, half: 13, tall: 17, deep: 7 })
const log = (x: number, base: number): Item => ({ part: 'log', x, base, half: 10, tall: 10, deep: 5, sort: base - SITS })
const onBench = (x: number, base: number, by = 8) => [{ x: x - by, base }, { x: x + by, base }]

export const PARK: Block = {
  high: 192,
  bends: [[0, JOIN], [40, 66], [100, 62], [148, 87], [192, JOIN]],
  meadow: { steps: [[54, 38], [45, 37], [61, 149], [52, 147], [113, 183], [121, 182]] },
  pools: [[67, 12, 26, 9, 0.34], [109, 12, 26, 9, 0.34], [122, 116, 50, 13, 0.3], [110, 163, 26, 10, 0.34], [24, 82, 30, 9, 0.28]],
  papers: [],
  lanes: [{ y: 24, via: 76, stops: [62, 78, 94] }, { y: 60, via: 64, stops: [56, 72] }, { y: 92, via: 62, stops: [54, 72] }, { y: 123, via: 74, stops: [62, 78, 156] }, { y: 152, via: 87, stops: [74, 92] }, { y: 185, via: 88, stops: [78, 92, 108] }],
  items: [
    { part: 'picket', x: 31, base: 9, half: 32, tall: 15, deep: 3 }, { part: 'picket', x: 141, base: 9, half: 32, tall: 15, deep: 3 },
    lamp(67, 10), lamp(109, 10), lamp(111, 162),
    bench(24, 34), bush('rosebush', 12, 96), bush('bush', 158, 34),
    { part: 'fir', x: 156, base: 72, half: 14, tall: 52, deep: 5 }, { part: 'fir', x: 100, base: 66, half: 14, tall: 52, deep: 5 },
  ],
  seats: onBench(24, 34),
  homes: [
    { id: 'wheel', x: 123, base: 113, without: { items: [{ part: 'oak', x: 125, base: 113, half: 41, tall: 84, sort: 113 - SITS, deep: 8, foot: 18 }], seats: onBench(125, 113, 12) } },
    { id: 'icecream', x: 21, base: 80, without: { items: [{ part: 'barrow', x: 22, base: 80, half: 20, tall: 25, deep: 8 }] } },
    { id: 'photobooth', x: 22, base: 142, without: { items: [{ part: 'topiary', x: 22, base: 140, half: 15, tall: 44, deep: 8 }] } },
    { id: 'dancepad', x: 144, base: 180, without: { items: [{ part: 'flowerbed', x: 144, base: 172, half: 22, tall: 24, deep: 16 }] } },
    { id: 'trampoline', x: 34, base: 182, without: { mat: { x: 34, y: 156, cloth: 'check' }, items: [{ part: 'hamper', x: 38, base: 172, half: 19, tall: 17, sort: 172 }], seats: [{ x: 14, base: 176 }, { x: 56, base: 178 }] } },
  ],
  hangings: [],
}

const BROOK = 14
export const GARDEN: Block = {
  high: 192,
  bends: [[0, JOIN], [28, 90], [66, 112], [102, 111], [142, 90], [192, JOIN]],
  meadow: { brook: BROOK, steps: [[135, 68], [143, 67], [113, 148], [122, 149]] },
  pools: [[58, 32, 26, 9, 0.32], [118, 32, 26, 9, 0.32], [46, 108, 50, 14, 0.3], [140, 146, 40, 11, 0.28], [56, 186, 32, 8, 0.34]],
  papers: [],
  // The water has only one way over it.
  walls: [{ x0: 0, x1: 66, y0: BROOK - 6, y1: BROOK + 6 }, { x0: 110, x1: 172, y0: BROOK - 6, y1: BROOK + 6 }],
  lanes: [{ y: 38, via: 94, stops: [82, 98, 112] }, { y: 74, via: 111, stops: [102, 120] }, { y: 112, via: 108, stops: [98, 114] }, { y: 154, via: 90, stops: [82, 98, 114] }, { y: 185, via: 88, stops: [76, 92] }],
  items: [
    { part: 'rail', x: 65.5, base: 27, half: 2, tall: 26 }, { part: 'rail', x: 110.5, base: 27, half: 2, tall: 26 },
    lamp(56, 31), lamp(120, 31),
    bush('bush', 20, 32), bush('rosebush', 157, 30), bench(24, 184), lamp(57, 190), bush('rosebush', 158, 88),
  ],
  seats: onBench(24, 184),
  homes: [
    { id: 'carousel', x: 45, base: 107, without: { items: [{ part: 'cherry', x: 45, base: 104, half: 37, tall: 73, deep: 7, foot: 9 }, { ...bench(45, 107), deep: 6 }], seats: onBench(45, 107) } },
    { id: 'telescope', x: 152, base: 64, without: { items: [{ part: 'birdbath', x: 152, base: 62, half: 11, tall: 31, deep: 6 }] } },
    { id: 'swing', x: 139, base: 143, without: { items: [{ part: 'arbour', x: 140, base: 143, half: 26, tall: 53, deep: 9, sort: 143 - SITS }], seats: onBench(140, 143) } },
    { id: 'koi', x: 37, base: 153, without: { items: [{ part: 'flowerrows', x: 37, base: 152, half: 35, tall: 33, deep: 24 }] } },
    { id: 'campfire', x: 139, base: 184, more: { items: [log(115, 183), log(161, 183)], seats: [{ x: 115, base: 183 }, { x: 161, base: 183 }] }, without: { items: [{ part: 'logpile', x: 140, base: 181, half: 18, tall: 23, deep: 8 }] } },
  ],
  hangings: [],
}
