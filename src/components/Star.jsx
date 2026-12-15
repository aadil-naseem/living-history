// The four-point star: the one recurring accent glyph (03_DESIGN.md §6).
export default function Star({ className = '', style }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`inline-block fill-current ${className}`} style={style}>
      <path d="M12 0c.6 7 5 11.4 12 12-7 .6-11.4 5-12 12-.6-7-5-11.4-12-12 7-.6 11.4-5 12-12z" />
    </svg>
  )
}
