const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)

export function lightness(hex) {
  const rgb = channels(hex)
  return (Math.max(...rgb) + Math.min(...rgb)) / 2
}

// Picks the one color from an artwork's own palette to use for its glow and
// card accent: the most vivid entry, leaning lighter, because a glow in a
// near-black tone cannot be seen. Monochrome works get their lightest tone.
export function pickAccent(palette) {
  const visible = palette.filter((hex) => lightness(hex) >= 0.25)
  let best = null
  let bestScore = -1
  for (const hex of visible.length ? visible : palette) {
    const rgb = channels(hex)
    const score = Math.max(...rgb) - Math.min(...rgb) + lightness(hex) * 0.3
    if (score > bestScore) {
      best = hex
      bestScore = score
    }
  }
  return best
}
