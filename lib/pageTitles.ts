import type { TranslationKey } from '@/lib/i18n/messages'

/** The translated browser title for each dashboard route. */
export const PAGE_TITLES = {
  '/dashboard': 'dashboard',
  '/dashboard/data': 'backupTitle',
  '/dashboard/events': 'eventsTitle',
  '/dashboard/family': 'familyIntroTitle',
  '/dashboard/gallery': 'galleryTitle',
  '/dashboard/kinship': 'kinshipPageTitle',
  '/dashboard/lineage': 'lineagePageTitle',
  '/dashboard/lineage/book': 'lineageBookTitle',
  '/dashboard/members': 'familyTree',
  '/dashboard/members/detail': 'familyTree',
  '/dashboard/members/edit': 'editMember',
  '/dashboard/members/new': 'newMember',
  '/dashboard/stats': 'statsPageTitle'
} as const satisfies Record<string, TranslationKey>

export type TitledPage = keyof typeof PAGE_TITLES

/** The title of the page at this address; a static file server may add `/` or `.html`. */
export function pageTitleKey(pathname: string): TranslationKey | undefined {
  const route = pathname.replace(/(\/index)?\.html$/, '').replace(/\/+$/, '')
  return Object.hasOwn(PAGE_TITLES, route)
    ? PAGE_TITLES[route as TitledPage]
    : undefined
}
