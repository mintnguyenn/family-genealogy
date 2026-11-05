import { describe, expect, test } from 'bun:test'

import { areValidExtras } from '@/utils/backupExtras'

describe('family settings in backups', () => {
  test('validates the shape of an import file', () => {
    expect(areValidExtras({})).toBe(true)
    expect(
      areValidExtras({
        family_settings: { introduction: 'Lời giới thiệu', kinship_terms: {} }
      })
    ).toBe(true)
    expect(areValidExtras({ family_settings: [] })).toBe(false)
    expect(areValidExtras({ family_settings: { introduction: 5 } })).toBe(false)
  })
})
