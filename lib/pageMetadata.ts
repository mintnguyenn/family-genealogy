import type { Metadata } from 'next'

import type { TranslationKey } from '@/lib/i18n/messages'
import { getServerTranslations } from '@/lib/i18n/server'
import { PAGE_TITLES, type TitledPage } from '@/lib/pageTitles'

export function pageMetadata(
  page: TitledPage,
  { description }: { description?: TranslationKey } = {}
) {
  return async (): Promise<Metadata> => {
    const { t } = await getServerTranslations()
    return {
      title: t(PAGE_TITLES[page]),
      ...(description ? { description: t(description) } : {})
    }
  }
}
