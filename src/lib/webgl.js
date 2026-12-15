// Whether this device can draw the 3D scenes at all. `?webgl=off` in the
// address forces the answer to no, to check the fallback page on any machine.
export function webglAvailable() {
  if (new URLSearchParams(window.location.search).get('webgl') === 'off') return false
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'))
  } catch {
    return false
  }
}
