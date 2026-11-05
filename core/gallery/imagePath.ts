// Existing workbooks can hold /uploads/<bucket>/<file>. New rows store just the file.
export function localImageUrl(bucket: string, path: string | null | undefined) {
  if (
    (bucket !== 'avatars' && bucket !== 'gallery') ||
    typeof path !== 'string'
  )
    return null
  const prefix = 'uploads/' + bucket + '/'
  const value = path.trim().replace(/^\//, '')
  const file = value.startsWith(prefix) ? value.slice(prefix.length) : value
  if (
    !/^[a-z0-9_-]{1,250}\.(?:png|jpe?g|gif|webp)$/i.test(file) ||
    /^(?:con|prn|aux|nul|com[0-9]|lpt[0-9])\./i.test(file)
  )
    return null
  return '/' + prefix + file
}
