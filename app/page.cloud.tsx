import FamilyFront from '@/components/home/FamilyFront'
import JsonLd from '@/components/layout/JsonLd'
import { getServerTranslations } from '@/lib/i18n/server'
import { websiteJsonLd } from '@/lib/jsonLd'
import { publicPageMetadata } from '@/lib/metadata'

import config from './config'

export async function generateMetadata() {
  const { t, locale } = await getServerTranslations()
  return publicPageMetadata({
    description: t('landingDescription'),
    path: '/',
    locale
  })
}

export default async function HomePage() {
  const { t, locale } = await getServerTranslations()
  const description = t('landingDescription')
  return (
    <>
      <JsonLd data={websiteJsonLd({ description, locale })} />
      <FamilyFront
        siteName={config.siteName}
        sentence={description}
        actionLabel={t('landingCta')}
        themeLabels={{
          toDark: t('themeToDark'),
          toLight: t('themeToLight')
        }}
      />
    </>
  )
}
