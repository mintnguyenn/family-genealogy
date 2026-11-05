import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'

import { AvatarUrlProvider, useAvatarUrl } from '@/context/AvatarUrlContext'
import type { SignedAvatarUrls } from '@/core/members/avatar'

const SIGNED = '/uploads/avatars/p1_an.jpg?v=1'

function Shown({ avatar }: { avatar: string }) {
  return <>{useAvatarUrl()(avatar) ?? 'placeholder'}</>
}

const shown = (signed: Record<string, string>) => {
  const signedUrls: SignedAvatarUrls = {
    urls: signed,
    expiresAt: Date.now() + 60 * 60 * 1000
  }
  return renderToStaticMarkup(
    <AvatarUrlProvider signedUrls={signedUrls}>
      <Shown avatar='p1_an.jpg' />
    </AvatarUrlProvider>
  ).replaceAll('&amp;', '&')
}

describe('a list of avatars', () => {
  test('a photo that already has its address keeps it', () => {
    expect(shown({ 'p1_an.jpg': SIGNED })).toBe(SIGNED)
  })

  test('a photo without a loaded address uses its local path', () => {
    expect(shown({})).toBe('/uploads/avatars/p1_an.jpg')
  })
})
