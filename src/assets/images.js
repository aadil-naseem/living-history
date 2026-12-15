// Maps data paths to the URLs Vite bundles the files under, so every image is
// part of the build and never fetched from a remote host.
const images = import.meta.glob('./images/**/*.jpg', { eager: true, query: '?url', import: 'default' })
const textures = import.meta.glob('./textures/**/*.jpg', { eager: true, query: '?url', import: 'default' })

// An artwork's `imagePath`, for example "assets/images/west/starry-night.jpg".
export function imageUrl(imagePath) {
  const url = images['./' + imagePath.replace(/^assets\//, '')]
  if (!url) throw new Error(`No bundled image for ${imagePath}`)
  return url
}

// A world texture by its path under assets/textures, for example "starry-night/sky.jpg".
export function textureUrl(path) {
  const url = textures[`./textures/${path}`]
  if (!url) throw new Error(`No bundled texture for ${path}`)
  return url
}
