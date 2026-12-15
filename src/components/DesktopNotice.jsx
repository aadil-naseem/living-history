import Star from './Star.jsx'

// Shown on phones and tablets in place of anything that needs a keyboard, so
// the site says so plainly and never fails silently (Brief §7.3).
export default function DesktopNotice({ className = '' }) {
  return (
    <div className={`rounded-sm border border-parchment/20 bg-void/75 px-6 py-5 text-center backdrop-blur-sm ${className}`}>
      <p className="flex items-center justify-center gap-2 text-[11px] tracking-[0.3em] text-ash-light uppercase">
        <Star className="h-2.5 w-2.5 text-gilt" />
        Desktop only
      </p>
      <p className="mt-3 text-base leading-relaxed text-parchment">
        You walk through Living History with a keyboard and mouse. Open this page on a laptop or desktop to step
        inside.
      </p>
    </div>
  )
}
