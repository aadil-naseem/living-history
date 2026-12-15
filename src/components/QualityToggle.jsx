import { QUALITIES } from '../hooks/useQualitySetting.js'

// Low turns off particles and extra lights and renders at a lower resolution,
// for a laptop that struggles (Brief §8.3).
export default function QualityToggle({ quality, onChange }) {
  return (
    <div role="group" aria-label="Quality" className="pointer-events-auto flex items-center gap-2 text-[11px] tracking-[0.28em] uppercase">
      <span className="text-parchment/75">Quality</span>
      <div className="flex overflow-hidden rounded-sm border border-gilt/70">
        {QUALITIES.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={quality === option}
            onClick={() => onChange(option)}
            className={`px-3 py-1.5 tracking-[0.28em] uppercase transition-colors duration-300 ease-out ${
              quality === option ? 'bg-gilt text-void' : 'bg-void/50 text-gilt hover:bg-gilt/20'
            }`}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  )
}
