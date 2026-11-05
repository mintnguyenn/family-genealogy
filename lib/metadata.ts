import type { Metadata } from 'next'

import config from '@/app/config'
import type { Locale } from '@/lib/i18n/messages'
import { APPLE_TOUCH_ICON, MANIFEST_PATH } from '@/lib/manifest'

const OG_IMAGE = {
  url: '/icon.png',
  width: 512,
  height: 512,
  alt: config.siteName
}

export function publicPageMetadata({
  description,
  path,
  locale
}: {
  description: string
  path?: string
  locale: Locale
}): Metadata {
  return {
    description,
    ...(path ? { alternates: { canonical: path } } : {}),
    openGraph: {
      type: 'website',
      siteName: config.siteName,
      title: config.siteName,
      description,
      ...(path ? { url: path } : {}),
      locale: locale === 'en' ? 'en_US' : 'vi_VN',
      images: [OG_IMAGE]
    },
    twitter: {
      card: 'summary',
      title: config.siteName,
      description,
      images: [OG_IMAGE.url]
    }
  }
}

/**
 * Metadata shared by every page: the site URL, the default title, the web app
 * manifest and the iOS home-screen icon. Pages merge their own metadata on top.
 */
export function rootMetadata({
  description,
  locale
}: {
  description: string
  locale: Locale
}): Metadata {
  return {
    metadataBase: new URL(config.siteUrl),
    applicationName: config.siteName,
    title: { default: config.siteName, template: '%s | SNYT' },
    manifest: MANIFEST_PATH,
    icons: { apple: APPLE_TOUCH_ICON },
    ...publicPageMetadata({ description, locale })
  }
}
