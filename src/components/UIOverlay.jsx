import { Link } from 'react-router-dom'
import Star from './Star.jsx'

const HUB_CONTROLS = [
  ['W A S D', 'Move'],
  ['Mouse', 'Look'],
  ['Shift', 'Run'],
  ['Esc', 'Release mouse'],
]
const WORLD_CONTROLS = [...HUB_CONTROLS.slice(0, 3), ['P', 'See the painting'], ['Esc', 'Release mouse']]

// Site chrome drawn over a 3D scene. Only the wordmark and the return button
// take clicks; everything else lets them through to the canvas.
// `world` is the artwork whose world the visitor is inside, or null in the hub.
export default function UIOverlay({ looking, lookRefused = false, world = null, zone = null, onReturn, children }) {
  const controls = world ? WORLD_CONTROLS : HUB_CONTROLS
  return (
    <div className="pointer-events-none absolute inset-0 z-20 select-none">
      {/* Inside a world the art is bright; a scrim keeps the chrome legible without tinting the view's centre. */}
      {world && (
        <>
          <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-void/80 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-void/85 to-transparent" />
        </>
      )}
      <Link
        to="/"
        className="pointer-events-auto absolute top-6 left-7 flex items-center gap-3 text-parchment transition-colors duration-300 ease-out hover:text-gilt"
      >
        <Star className="h-3.5 w-3.5 text-gilt" />
        <span className="font-display text-sm font-bold tracking-[0.32em] uppercase">Living History</span>
      </Link>

      {world && (
        <div className="absolute top-6 right-7 flex flex-col items-end gap-3 text-right">
          <p className="text-[11px] leading-relaxed tracking-[0.28em] text-parchment/75 uppercase">
            [ {zone?.direction} ] <span className="text-parchment">{world.title}</span>
            <br />
            {world.artist}, {world.year}
          </p>
          <button
            type="button"
            onClick={onReturn}
            className="pointer-events-auto rounded-sm border border-gilt/70 px-4 py-2 text-[11px] tracking-[0.28em] text-gilt uppercase transition-colors duration-300 ease-out hover:bg-gilt hover:text-void"
          >
            Return to the hub
          </button>
        </div>
      )}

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

      <dl className="absolute right-7 bottom-6 left-7 flex flex-wrap gap-x-6 gap-y-1 text-[11px] tracking-[0.18em] whitespace-nowrap text-ash-light uppercase">
        {controls.map(([key, action]) => (
          <div key={key} className="flex items-baseline gap-2">
            <dt className="text-parchment">{key}</dt>
            <dd>{action}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
