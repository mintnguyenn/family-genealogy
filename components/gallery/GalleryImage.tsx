import { ImageOffIcon } from '@homielab/vui-react/icons'
import Image from 'next/image'
import { useState } from 'react'

import type { GalleryItem } from '@/core/types'
import { useI18n } from '@/lib/i18n/useI18n'

interface GalleryImageProps {
  item: Pick<GalleryItem, 'title' | 'image_url'>
  width: number
  height: number
  className?: string
  loading?: 'lazy' | 'eager'
}

export default function GalleryImage({
  item,
  width,
  height,
  className,
  loading
}: GalleryImageProps) {
  const { t } = useI18n()
  const [failedUrl, setFailedUrl] = useState<string>()

  if (!item.image_url || failedUrl === item.image_url) {
    return (
      <div
        role='img'
        aria-label={`${item.title}: ${t('galleryImageUnavailable')}`}
        className='flex aspect-4/3 h-full w-full flex-col items-center justify-center gap-2 bg-fill p-4 text-center text-sm text-ink-muted'>
        <ImageOffIcon className='size-6' aria-hidden='true' />
        {t('galleryImageUnavailable')}
      </div>
    )
  }

  return (
    <Image
      unoptimized
      src={item.image_url}
      alt={item.title}
      width={width}
      height={height}
      className={className}
      loading={loading}
      onError={() => setFailedUrl(item.image_url)}
    />
  )
}
