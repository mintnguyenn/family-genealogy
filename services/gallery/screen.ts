import type { Connector, Gateway } from '@/connectors'
import type { GalleryPage } from '@/core/gallery/gallery'
import { PERSON_PICKER_PHOTO_FIELDS } from '@/core/members/personColumns'
import type { Person } from '@/core/types'
import { personsRepository } from '@/repositories'

import { loadGalleryPage } from './items'
import { attachGalleryTags } from './tags'

/**
 * One page of the gallery screen: the photos with their addresses and the members tagged
 * in them. Rejects with `GallerySigningError` when no address could be made at all.
 */
export async function loadGalleryScreen(
  connector: Pick<Connector, 'gateway' | 'queries' | 'files'>,
  page: number,
  memberId: string | null
): Promise<GalleryPage> {
  const gallery = await loadGalleryPage(connector, page, memberId)
  return {
    ...gallery,
    items: await attachGalleryTags(connector.gateway, gallery.items)
  }
}

export async function loadGalleryPickers(gateway: Gateway) {
  const persons = await personsRepository(gateway).listByName(
    PERSON_PICKER_PHOTO_FIELDS
  )
  return {
    // These columns are what the pickers read of a member.
    persons: persons as unknown as Person[]
  }
}
