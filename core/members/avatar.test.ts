import { describe, expect, test } from 'bun:test'

import {
  getAvatarStoragePath,
  NO_SIGNED_AVATAR_URLS,
  resolveAvatarUrl
} from './avatar'

describe('local avatar paths', () => {
  test('a workbook can hold a bare file name or its original upload URL', () => {
    for (const value of ['p1_an.jpg', '/uploads/avatars/p1_an.jpg']) {
      expect(getAvatarStoragePath(value)).toBe('p1_an.jpg')
      expect(resolveAvatarUrl(value, NO_SIGNED_AVATAR_URLS)).toBe(
        '/uploads/avatars/p1_an.jpg'
      )
    }
  })

  test('remote URLs, traversal and invalid names never produce a URL', () => {
    for (const value of [
      null,
      '',
      'https://example.com/a.png',
      '//a.png',
      '../secret.jpg',
      'x\\a.jpg',
      'x.svg',
      'CON.png',
      '/uploads/gallery/p.png'
    ])
      expect(resolveAvatarUrl(value, NO_SIGNED_AVATAR_URLS)).toBeNull()
  })
})
