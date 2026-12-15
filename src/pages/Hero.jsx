import { Link } from 'react-router-dom'

// Placeholder until Phase 8 builds the real hero.
export default function Hero() {
  return (
    <main className="flex h-full flex-col items-center justify-center gap-6 bg-void px-6 text-center">
      <h1 className="font-display text-6xl font-black text-parchment">Step inside art history.</h1>
      <p className="max-w-xl text-ash-light">
        From Van Gogh&rsquo;s sky to the frescoes of Ajanta.
      </p>
      <Link
        to="/world"
        className="rounded-sm bg-gilt px-6 py-3 font-medium text-void transition-transform duration-300 ease-enter hover:scale-[1.03]"
      >
        Enter the World &rarr;
      </Link>
    </main>
  )
}
