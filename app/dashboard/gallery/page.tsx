import { stat } from 'node:fs/promises'

import { Suspense } from 'react'

import GalleryView from '@/components/gallery/GalleryView'
import { galleryPdfPath, galleryPdfUrl } from '@/lib/galleryPdf'
import { pageMetadata } from '@/lib/pageMetadata'

export const generateMetadata = pageMetadata('/dashboard/gallery', {
  description: 'galleryDescription'
})

// The page loads its data in the browser (components/gallery/GalleryView.tsx).
export default async function GalleryPage() {
  const hasPdf = await stat(/* turbopackIgnore: true */ galleryPdfPath()).then(
    (info) => info.isFile() && info.size > 0,
    (error: NodeJS.ErrnoException) => {
      if (error.code === 'ENOENT') return false
      throw error
    }
  )
  return (
    <Suspense fallback={null}>
      <GalleryView pdfUrl={hasPdf ? galleryPdfUrl : null} />
    </Suspense>
  )
}
