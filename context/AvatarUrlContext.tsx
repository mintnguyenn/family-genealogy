'use client'

import { createContext, useCallback, useContext } from 'react'

import {
  NO_SIGNED_AVATAR_URLS,
  resolveAvatarUrl,
  type SignedAvatarUrls
} from '@/core/members/avatar'

const AvatarUrlContext = createContext<SignedAvatarUrls | null>(null)

export function AvatarUrlProvider({
  signedUrls,
  children
}: {
  signedUrls: SignedAvatarUrls
  children: React.ReactNode
}) {
  return (
    <AvatarUrlContext.Provider value={signedUrls}>
      {children}
    </AvatarUrlContext.Provider>
  )
}

/** Without a batch of addresses, load the image directly from local storage. */
export function useAvatarUrl() {
  const signedUrls = useContext(AvatarUrlContext) ?? NO_SIGNED_AVATAR_URLS
  return useCallback(
    (value: string | null | undefined) => resolveAvatarUrl(value, signedUrls),
    [signedUrls]
  )
}

export function useInAvatarUrlProvider() {
  return useContext(AvatarUrlContext) !== null
}
