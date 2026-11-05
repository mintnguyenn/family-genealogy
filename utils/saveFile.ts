/** Download a backup, export or calendar in the browser. */
export async function saveFile(blob: Blob, name: string): Promise<boolean> {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
  return true
}
