import { imageUrl } from '../assets/images.js'

// The painting itself, laid over the world it became (key P). It cross-fades,
// like a veil lifting, never a hard cut (03_DESIGN.md §7.3).
export default function PaintingViewToggle({ art, open }) {
  return (
    <div
      aria-hidden={!open}
      className={`absolute inset-0 z-30 flex flex-col items-center justify-center gap-5 bg-void/90 p-10 transition-opacity duration-700 ease-in-out ${
        open ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      <img
        src={imageUrl(art.imagePath)}
        alt={`${art.title}, ${art.artist}`}
        className={`max-h-[78%] max-w-full object-contain shadow-2xl transition-transform duration-700 ease-enter ${
          open ? 'scale-100' : 'scale-[0.97]'
        }`}
      />
      <p className="text-center text-[11px] tracking-[0.3em] text-ash-light uppercase">
        <span className="text-parchment">{art.title}</span> &nbsp;·&nbsp; {art.artist}, {art.year} &nbsp;·&nbsp; Press P
        to step back inside
      </p>
    </div>
  )
}
