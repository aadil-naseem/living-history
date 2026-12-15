import { CanvasTexture } from 'three'

// A soft-edged white rectangle, made once and tinted wherever it is used.
let texture
export function getGlowTexture() {
  if (texture) return texture
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')
  ctx.filter = 'blur(22px)'
  ctx.fillStyle = '#fff'
  ctx.fillRect(48, 48, 160, 160)
  texture = new CanvasTexture(canvas)
  return texture
}
