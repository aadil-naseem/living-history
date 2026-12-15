import { useProgress } from '@react-three/drei'
import Star from './Star.jsx'

// The dark veil between scenes, with a progress bar while textures load, so a
// slow connection never shows a blank screen (Brief §8.3).
// `shown` raises the veil; `label` says where the visitor is going.
export default function LoadingScreen({ shown, label, durationMs }) {
  const { active, progress } = useProgress()
  const percent = active ? Math.round(progress) : 100
  return (
    <div
      role="status"
      aria-hidden={!shown}
      className={`pointer-events-none absolute inset-0 z-40 flex flex-col items-center justify-center gap-6 bg-void transition-opacity ease-in-out ${
        shown ? 'opacity-100' : 'opacity-0'
      }`}
      style={{ transitionDuration: `${durationMs}ms` }}
    >
      <Star className="h-7 w-7 animate-[spin_3.2s_ease-in-out_infinite] text-gilt" />
      <p className="font-display text-xl tracking-[0.06em] text-parchment">{label}</p>
      <div className="h-px w-56 overflow-hidden bg-parchment/15">
        <div
          className="h-full bg-gilt transition-[width] duration-300 ease-out"
          style={{ width: `${percent}%` }}
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        />
      </div>
      <p className="text-[11px] tracking-[0.3em] text-ash-light uppercase">{percent}%</p>
    </div>
  )
}
