import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'

import { localImageUrl } from '@/core/gallery/imagePath'
import { detectImageType } from '@/core/gallery/imageUpload'
import { familyWorkbookPath } from '@/lib/excel'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ category: string; filename: string }> }
) {
  const { category, filename } = await params
  const url = localImageUrl(category, filename)
  if (!url) return new Response(null, { status: 404 })
  try {
    const bytes = await readFile(
      /* turbopackIgnore: true */ join(dirname(familyWorkbookPath()), url)
    )
    const type = detectImageType(bytes)
    if (!type) return new Response(null, { status: 404 })
    return new Response(bytes, {
      headers: {
        'Content-Type': type,
        'Cache-Control': 'private, no-cache'
      }
    })
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT')
      return new Response(null, { status: 404 })
    throw error
  }
}
