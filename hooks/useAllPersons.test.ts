import { expect, test } from 'bun:test'

import { forgetPersons } from './useAllPersons'

const rows = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ id: String(i), full_name: `P${i}` }))

test('a replaced tree leaves nobody to pick until the new list is read', () => {
  const persons = rows(3) as Parameters<typeof forgetPersons>[0]['persons']
  expect(forgetPersons({ persons, error: null, loading: false })).toEqual({
    persons: [],
    error: null,
    loading: true
  })
})
