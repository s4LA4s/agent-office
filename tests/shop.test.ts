import { expect, test } from 'claude-code/testing'

import { BOOK, GOODS, PAY, TREATS, buy, meet, payFor, priceOf, readPurse, spend, store } from '../window/shop'
import { WARES } from '../window/wares'

const NOW = 1_000_000_000_000
const MIN = 60_000
const work = (...turns: [number, number][]) => [{ name: 'A', turns, files: [] }]

test('each turn is paid once, by its length, and a very long one is not worth more than the most', () => {
  const start = readPurse(null)
  const first = payFor(start, work([NOW - 5 * MIN, 3 * MIN], [NOW - MIN, 500 * MIN]), NOW)
  expect([first.won, first.purse.coins]).toEqual([[{ name: 'A', coins: PAY.turn + 3 + PAY.most }], PAY.start + PAY.turn + 3 + PAY.most])
  // The window loads again: the same turns are still in the report.
  const again = payFor(readPurse(JSON.stringify(first.purse)), work([NOW - 5 * MIN, 3 * MIN], [NOW - MIN, 500 * MIN], [NOW, 0]), NOW)
  expect([again.won, again.purse.coins - first.purse.coins]).toEqual([[{ name: 'A', coins: PAY.turn }], PAY.turn])
})

test('nothing can be bought without the coins, or twice, and the coins never go below nothing', () => {
  const poor = { ...readPurse(null), coins: priceOf('fish') - 1 }
  expect([buy(poor, 'fish'), spend(poor, poor.coins + 1)]).toEqual([null, null])
  const rich = buy({ ...poor, coins: priceOf('fish') }, 'fish')!
  expect([rich.coins, rich.owned, buy({ ...rich, coins: 9999 }, 'fish')]).toEqual([0, ['fish'], null])
})

test('every ware has a price and a name of its own, dearer ones come later, and some days of work reach the last', () => {
  expect(GOODS.map(one => one.id).sort()).toEqual(Object.keys(WARES).sort())
  expect(new Set(GOODS.map(one => one.name)).size).toBe(GOODS.length)
  expect(GOODS.map(one => one.price)).toEqual(GOODS.map(one => one.price).sort((a, b) => a - b))
  expect(GOODS[0]!.price).toBeLessThan(PAY.start + 5 * PAY.turn)
  expect(TREATS.every(({ price }) => price < GOODS[0]!.price)).toBe(true)
  expect(TREATS.map(one => one.price)).toEqual(TREATS.map(one => one.price).sort((a, b) => a - b))
})

test('what is put away and brought out again is still owned', () => {
  const purse = { ...readPurse(null), owned: GOODS.map(one => one.id) }
  expect(store(purse, 'pool')).toMatchObject({ owned: purse.owned, stored: ['pool'] })
  expect(store(store(purse, 'pool'), 'pool').stored).toEqual([])
})

test('the first meeting is worth something, a rare one more, and the book knows everybody', () => {
  const start = readPurse(null)
  const [frog, ghost] = [meet(start, 'frog')!, meet(start, 'ghost')!]
  expect([frog.coins, ghost.coins, meet(frog.purse, 'frog')!.coins, meet(frog.purse, 'frog')!.purse.met.frog, meet(start, 'nobody')]).toEqual([PAY.met, PAY.rare, 0, 2, null])
  expect([BOOK.length, new Set(BOOK.map(one => one.id)).size, new Set(BOOK.map(one => one.name)).size]).toEqual([50, 50, 50])
})

test('a purse that was kept wrongly does not break the shop', () => {
  for (const text of ['x', 'null', '{"coins":-5,"owned":["yacht","fish","fish"],"met":{"frog":"often"}}']) {
    const purse = readPurse(text)
    expect([purse.coins, purse.met, purse.owned.length < 2]).toEqual([PAY.start, {}, true])
  }
})
