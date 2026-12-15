import { useCallback, useState } from 'react'

const KEY = 'living-history:quality'
export const QUALITIES = ['low', 'high']

function stored() {
  try {
    const value = window.localStorage.getItem(KEY)
    return QUALITIES.includes(value) ? value : null
  } catch {
    return null
  }
}

// The Low/High quality setting. A visitor's own choice is remembered on this
// device; `lower()` drops to Low for this visit only, and only when they have
// not chosen for themselves. It is what a struggling frame rate calls.
export function useQualitySetting() {
  const [quality, setQuality] = useState(() => stored() ?? 'high')
  const choose = useCallback((value) => {
    setQuality(value)
    try {
      window.localStorage.setItem(KEY, value)
    } catch {
      // Private browsing can refuse storage; the setting still applies for this visit.
    }
  }, [])
  const lower = useCallback(() => {
    if (!stored()) setQuality('low')
  }, [])
  return { quality, choose, lower }
}
