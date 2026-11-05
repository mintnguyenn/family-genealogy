import type { GalleryItem } from '@/core/types'

export const GALLERY_PAGE_SIZE = 24

export const GALLERY_BUCKET = 'gallery'

/** Thrown when no address could be made for the photos. */
export class GallerySigningError extends Error {
  constructor(detail: string) {
    super('Cannot resolve photos in "gallery": ' + detail)
    this.name = 'GallerySigningError'
  }
}

export interface GalleryPage {
  items: GalleryItem[]
  page: number
  pageCount: number
  total: number
}

// Reads `?page=` (1-based). Anything that is not a positive integer is page 1.
export function parseGalleryPage(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value
  if (!raw || !/^\d+$/.test(raw)) return 1
  const page = Number(raw)
  return Number.isSafeInteger(page) && page > 0 ? page : 1
}

export function getGalleryPageCount(total: number) {
  return Math.max(1, Math.ceil(total / GALLERY_PAGE_SIZE))
}

/** Thrown when the database accepted the delete but removed no row (RLS). */
export class GalleryItemNotDeletedError extends Error {
  constructor() {
    super('Gallery item not deleted')
    this.name = 'GalleryItemNotDeletedError'
  }
}

export interface GalleryItemFields {
  title: string
  description: string | null
  event_date: string | null
}

/** Photos shown in the strip on a member's page. */
export const MEMBER_PHOTOS_SHOWN = 12
