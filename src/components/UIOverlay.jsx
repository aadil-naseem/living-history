import { Link } from 'react-router-dom'
import Star from './Star.jsx'

const CONTROLS = [
  ['W A S D', 'Move'],
  ['Mouse', 'Look'],
  ['Shift', 'Run'],
  ['Esc', 'Release mouse'],
]

// Site chrome drawn over a 3D scene. Only the wordmark takes clicks; everything
// else lets them through to the canvas.
export default function UIOverlay({ looking, lookRefused = false, children }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-20 select-none">
      <Link
        to="/"
        className="pointer-events-auto absolute top-6 left-7 flex items-center gap-3 text-parchment transition-colors duration-300 ease-out hover:text-gilt"
      >
        <Star className="h-3.5 w-3.5 text-gilt" />
        <span className="font-display text-sm font-bold tracking-[0.32em] uppercase">Living History</span>
      </Link>

      <div
        className={`absolute inset-x-0 bottom-[18%] flex justify-center transition-opacity duration-500 ease-out ${
          looking ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <p className="flex items-center gap-3 rounded-full bg-void/70 px-6 py-3 text-sm tracking-[0.2em] text-parchment uppercase backdrop-blur-sm">
          <Star className="h-3 w-3 animate-pulse text-gilt" />
          {lookRefused ? 'Use the arrow keys to look around' : 'Click to look around'}
        </p>
      </div>

      {children}

      <dl className="absolute bottom-6 left-7 flex gap-6 text-[11px] tracking-[0.18em] text-ash-light uppercase opacity-80">
        {CONTROLS.map(([key, action]) => (
          <div key={key} className="flex items-baseline gap-2">
            <dt className="text-parchment/80">{key}</dt>
            <dd>{action}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
