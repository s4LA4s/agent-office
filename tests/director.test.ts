import { expect, test } from 'claude-code/testing'

import { BOSS } from '../hooks/people/rare'
import { NAME_MOST, SPECIAL, cleanName, personFor, readDirector } from '../window/director'

test('the director keeps the name and the character of the person', () => {
  expect(readDirector(JSON.stringify({ name: 'Phượng', face: 'dragon' }))).toEqual({ name: 'Phượng', face: 'dragon' })
  expect(readDirector(JSON.stringify({ name: 'Phượng', face: 42 }))).toEqual({ name: 'Phượng', face: 42 })
})

test('before a choice, or when what was kept makes no sense, the usual boss sits there without a name', () => {
  for (const text of [null, 'x', 'null', '{"face":"nobody"}', '{"face":-6}', '{"name":7,"face":1.5}']) {
    expect(readDirector(text)).toEqual({ name: '', face: 'boss' })
    expect(personFor(readDirector(text).face)).toBe(BOSS)
  }
})

// The room is narrow: a longer name would run over the walls.
test('a name fits over the head, counts letters with marks as one, and keeps its spaces while it is typed', () => {
  expect([...cleanName('Nguyễn Trần Đặng Phương Thảo')].length).toBe(NAME_MOST)
  expect([cleanName('  Anh   Sếp '), cleanName('')]).toEqual(['Anh Sếp ', ''])
  expect(readDirector(JSON.stringify({ name: 'Anh Sếp ', face: 'boss' })).name).toBe('Anh Sếp')
})

test('every character of the office can be the director: each special one once, and any of the crowd', () => {
  expect(new Set(SPECIAL.map(one => one.id)).size).toBe(SPECIAL.length)
  expect(new Set(SPECIAL.map(one => one.person)).size).toBe(SPECIAL.length)
  const kinds = new Set(Array.from({ length: 300 }, (_, face) => personFor(face).kind))
  expect(kinds.size).toBeGreaterThan(15)
})
