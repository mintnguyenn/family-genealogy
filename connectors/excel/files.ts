import { removeImages, uploadImage } from '@/app/actions/files'
import type { FileStore } from '@/connectors'
import { localImageUrl } from '@/core/gallery/imagePath'

export const excelFiles: FileStore = {
  upload(bucket, path, file, { contentType }) {
    // A photo read back from a ZIP can have no MIME type.
    return uploadImage(bucket, path, file.slice(0, file.size, contentType))
  },
  remove: removeImages,
  async urls(bucket, files) {
    const urls: Record<string, string> = {}
    for (const { path } of files) {
      const url = localImageUrl(bucket, path)
      if (url) urls[path] = url
    }
    return { urls, expiresAt: Infinity }
  },
  async download(bucket, path) {
    const url = localImageUrl(bucket, path)
    if (!url) return null
    const response = await fetch(url)
    if (response.status === 404) return null
    if (!response.ok) throw new Error('Cannot download photo')
    return response.blob()
  }
}
