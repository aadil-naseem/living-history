import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8')
const tokens = Object.fromEntries(
  [...css.matchAll(/--color-([a-z-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2].toLowerCase()]),
)

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

test('UI palette matches 03_DESIGN.md §3', () => {
  assert.deepEqual(tokens, {
    void: '#0b0a08',
    parchment: '#f3efe3',
    gilt: '#c79f5f',
    ember: '#9e2a2b',
    'deep-slate': '#1d2b2e',
    ash: '#7a756c',
    'ash-light': '#9a948a',
  })
})

test('text colors stay readable on both UI surfaces', () => {
  const pairs = [
    ['parchment', 'void'],
    ['parchment', 'deep-slate'],
    ['ash-light', 'void'],
    ['ash-light', 'deep-slate'],
    ['void', 'gilt'],
  ]
  for (const [fg, bg] of pairs) {
    const ratio = contrast(tokens[fg], tokens[bg])
    assert.ok(ratio >= 4.5, `${fg} on ${bg} is ${ratio.toFixed(2)}:1`)
  }
})

test('report measured ratios', (t) => {
  for (const [fg, bg] of [
    ['ash', 'void'],
    ['ash', 'deep-slate'],
    ['ash-light', 'void'],
    ['ash-light', 'deep-slate'],
  ]) {
    t.diagnostic(`${fg} on ${bg}: ${contrast(tokens[fg], tokens[bg]).toFixed(2)}:1`)
  }
})
