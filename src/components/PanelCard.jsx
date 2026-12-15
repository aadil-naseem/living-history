import { useState } from 'react'
import Star from './Star.jsx'

// The info card for the artwork a visitor is facing. `active` is
// { art, zone, accent }, or null when they face none; the last one stays
// mounted while the card eases out.
export default function PanelCard({ active }) {
  const [shown, setShown] = useState(active)
  if (active && active !== shown) setShown(active)
  const card = active ?? shown
  if (!card) return null
  const { art, zone, accent } = card

  return (
    <aside
      aria-hidden={!active}
      className={`absolute right-7 bottom-16 w-[min(26rem,calc(100%-3.5rem))] rounded-sm border-l-2 bg-deep-slate/95 p-6 backdrop-blur-sm transition-all duration-500 ease-enter ${
        active ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
      }`}
      style={{ borderColor: accent, boxShadow: `0 0 60px -18px ${accent}` }}
    >
      <p className="flex items-center gap-2 text-[11px] tracking-[0.3em] text-ash-light uppercase">
        <span>[ {zone.direction} ]</span>
        <span>{art.era}</span>
      </p>
      <h2 className="mt-3 font-display text-2xl leading-tight font-bold text-parchment">{art.title}</h2>
      <p className="mt-1 text-sm text-parchment/80">
        {art.artist}
        <Star className="mx-2 h-2 w-2 text-ash-light" />
        {art.year}
      </p>
      <p className="mt-4 text-[15px] leading-relaxed text-parchment">{art.oneLiner}</p>
      <div className="mt-5 flex items-center gap-1.5">
        {art.palette.map((hex) => (
          <span key={hex} className="h-3.5 w-3.5 rounded-full ring-1 ring-parchment/15" style={{ backgroundColor: hex }} />
        ))}
        <span className="ml-2 text-[10px] tracking-[0.25em] text-ash-light uppercase">Its own palette</span>
      </div>
      <p className="mt-4 border-t border-parchment/10 pt-3 text-[11px] leading-snug text-ash-light">
        {art.attribution.startsWith(art.collection) ? art.attribution : `${art.collection}. ${art.attribution}`}
      </p>
    </aside>
  )
}
