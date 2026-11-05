'use server'

import { randomUUID } from 'node:crypto'
import { mkdir, rename, unlink, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'

import { localImageUrl } from '@/core/gallery/imagePath'
import { validateImageFile } from '@/core/gallery/imageUpload'
import { getIsAdmin } from '@/lib/auth'
import { familyWorkbookPath, readFamilyWorkbook } from '@/lib/excel'

export async function uploadImage(bucket: string, path: string, file: Blob) {
  if (!(await getIsAdmin())) throw new Error('Access denied')
  const url = localImageUrl(bucket, path)
  if (!url || !(file instanceof Blob)) throw new Error('Invalid upload')
  const image = await validateImageFile(file)
  if (
    !image.ok ||
    !url
      .toLowerCase()
      .replace(/\.jpeg$/, '.jpg')
      .endsWith('.' + image.extension)
  )
    throw new Error('Invalid image or extension')

  const target = join(dirname(familyWorkbookPath()), url)
  const folder = dirname(target)
  await mkdir(/* turbopackIgnore: true */ folder, { recursive: true })
  const bytes = Buffer.from(await file.arrayBuffer())
  if (bucket === 'gallery') {
    await writeFile(/* turbopackIgnore: true */ target, bytes, { flag: 'wx' })
    return
  }
  // Avatars can be replaced in place. Keep the old file until its replacement is complete.
  const temporary = join(folder, randomUUID() + '.tmp')
  try {
    await writeFile(/* turbopackIgnore: true */ temporary, bytes, {
      flag: 'wx'
    })
    await rename(/* turbopackIgnore: true */ temporary, target)
  } finally {
    await unlink(/* turbopackIgnore: true */ temporary).catch(() => {})
  }
}

export async function removeImages(bucket: string, paths: readonly string[]) {
  if (!(await getIsAdmin())) throw new Error('Access denied')
  const urls = paths.map((path) => {
    const url = localImageUrl(bucket, path)
    if (!url) throw new Error('Invalid image path')
    return url
  })
  const data = await readFamilyWorkbook()
  const used = new Set([
    ...data.persons.map((row) => localImageUrl('avatars', row.avatar_url)),
    ...data.gallery_items.map((row) => localImageUrl('gallery', row.image_url))
  ])
  for (const url of urls) {
    if (used.has(url)) continue
    await unlink(
      /* turbopackIgnore: true */ join(dirname(familyWorkbookPath()), url)
    ).catch((error: NodeJS.ErrnoException) => {
      if (error.code !== 'ENOENT') throw error
    })
  }
}
