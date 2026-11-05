import { localImageUrl } from '@/core/gallery/imagePath'

/** Local workbooks store the upload URL or just the file name. */
export function getAvatarStoragePath(value: string | null | undefined) {
  return (
    localImageUrl('avatars', value)?.slice('/uploads/avatars/'.length) ?? null
  )
}

/** Addresses loaded by a screen in a single call to the file store. */
export interface SignedAvatarUrls {
  urls: Record<string, string>
  expiresAt: number
}

export const NO_SIGNED_AVATAR_URLS: SignedAvatarUrls = {
  urls: {},
  expiresAt: 0
}

export function resolveAvatarUrl(
  value: string | null | undefined,
  signed: SignedAvatarUrls
) {
  const path = getAvatarStoragePath(value)
  if (!path) return null
  return signed.urls[path] ?? localImageUrl('avatars', path)
}
