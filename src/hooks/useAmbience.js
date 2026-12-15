import { useCallback, useEffect, useRef, useState } from 'react'

const KEY = 'living-history:sound'

// One quiet ambient bed per scene, synthesised in the browser: no audio files,
// nothing to license, and the same sound every run. A browser only allows
// sound after the visitor has pressed a key or clicked, so the untouched
// cinematic tour plays in silence.

// Noise from a fixed sequence, so it is the same every time. With `sparks`
// it is silence broken by a few short ticks, for a lamp flame.
function noiseBuffer(context, seconds, seed, sparks = false) {
  const buffer = context.createBuffer(1, Math.floor(context.sampleRate * seconds), context.sampleRate)
  const data = buffer.getChannelData(0)
  let state = seed
  const next = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
  for (let i = 0; i < data.length; i++) {
    const value = next() * 2 - 1
    data[i] = sparks ? (next() > 0.9994 ? value : data[i - 1] * 0.82 || 0) : value
  }
  return buffer
}

function voiceFor(context, scene) {
  const out = context.createGain()
  out.gain.value = 0
  const sources = []
  const tone = (frequency, level) => {
    const oscillator = context.createOscillator()
    oscillator.frequency.value = frequency
    const gain = context.createGain()
    gain.gain.value = level
    oscillator.connect(gain).connect(out)
    oscillator.start()
    sources.push(oscillator)
    return gain
  }
  // Slowly sways a level or a filter, so the bed is never perfectly still.
  const sway = (target, rate, depth) => {
    const oscillator = context.createOscillator()
    oscillator.frequency.value = rate
    const gain = context.createGain()
    gain.gain.value = depth
    oscillator.connect(gain).connect(target)
    oscillator.start()
    sources.push(oscillator)
  }
  const noise = (type, frequency, level, seed, sparks) => {
    const source = context.createBufferSource()
    source.buffer = noiseBuffer(context, 5, seed, sparks)
    source.loop = true
    const filter = context.createBiquadFilter()
    filter.type = type
    filter.frequency.value = frequency
    filter.Q.value = 0.7
    const gain = context.createGain()
    gain.gain.value = level
    source.connect(filter).connect(gain).connect(out)
    source.start()
    sources.push(source)
    return { filter, gain }
  }

  if (scene === 'starry-night') {
    // Night wind, and two high tones that shimmer like the stars.
    const wind = noise('bandpass', 420, 0.085, 3)
    sway(wind.filter.frequency, 0.06, 220)
    sway(wind.gain.gain, 0.11, 0.035)
    sway(tone(587.3, 0.011).gain, 0.13, 0.009)
    sway(tone(880, 0.007).gain, 0.09, 0.006)
    tone(98, 0.028)
  } else if (scene === 'padmapani') {
    // The hush of a rock-cut hall: a low drone, still air, a lamp ticking.
    tone(55, 0.07)
    tone(82.4, 0.038)
    sway(tone(164.8, 0.011).gain, 0.05, 0.009)
    sway(noise('lowpass', 260, 0.045, 11).gain.gain, 0.08, 0.018)
    noise('highpass', 2400, 0.06, 23, true)
  } else {
    // The hub: a warm, open chord, barely there.
    tone(73.4, 0.05)
    tone(110, 0.034)
    sway(tone(146.8, 0.02).gain, 0.07, 0.012)
  }
  return {
    out,
    stop: () => {
      sources.forEach((source) => source.stop())
      out.disconnect()
    },
  }
}

// Plays the bed for `scene` ("hub" or a world's artwork id), cross-fading when
// it changes. Returns whether sound is muted and a function to toggle that;
// the choice is remembered on this device.
export function useAmbience(scene) {
  const [muted, setMuted] = useState(() => {
    try {
      return window.localStorage.getItem(KEY) === 'off'
    } catch {
      return false
    }
  })
  // Counts audio contexts made, so the effects below re-run for a new one.
  const [started, setStarted] = useState(0)
  const audio = useRef(null)

  useEffect(() => {
    const start = () => {
      if (!audio.current) {
        const Context = window.AudioContext ?? window.webkitAudioContext
        if (!Context) return
        const context = new Context()
        const master = context.createGain()
        master.connect(context.destination)
        audio.current = { context, master }
        setStarted((count) => count + 1)
      }
      audio.current.context.resume()
    }
    // Arriving from the landing page's button already counts as a gesture.
    if (navigator.userActivation?.hasBeenActive) start()
    window.addEventListener('keydown', start)
    window.addEventListener('mousedown', start)
    return () => {
      window.removeEventListener('keydown', start)
      window.removeEventListener('mousedown', start)
      audio.current?.context.close()
      audio.current = null
    }
  }, [])

  useEffect(() => {
    const current = audio.current
    if (!started || !current) return
    const { context, master } = current
    const voice = voiceFor(context, scene)
    voice.out.connect(master)
    voice.out.gain.setTargetAtTime(1, context.currentTime, 0.7)
    return () => {
      if (context.state === 'closed') return
      voice.out.gain.setTargetAtTime(0, context.currentTime, 0.4)
      setTimeout(() => context.state !== 'closed' && voice.stop(), 2500)
    }
  }, [scene, started])

  useEffect(() => {
    const current = audio.current
    if (started && current) current.master.gain.setTargetAtTime(muted ? 0 : 1, current.context.currentTime, 0.2)
    try {
      window.localStorage.setItem(KEY, muted ? 'off' : 'on')
    } catch {
      // Storage refused: the choice still applies for this visit.
    }
  }, [muted, started])

  const toggle = useCallback(() => setMuted((was) => !was), [])
  return { muted, toggle }
}
