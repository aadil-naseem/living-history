// Maps an artwork's `imagePath` to the URL Vite bundles it under, so images
// are part of the build and never fetched from a remote host.
const files = import.meta.glob('./images/**/*.jpg', { eager: true, query: '?url', import: 'default' })

export function imageUrl(imagePath) {
  const url = files['./' + imagePath.replace(/^assets\//, '')]
  if (!url) throw new Error(`No bundled image for ${imagePath}`)
  return url
}
