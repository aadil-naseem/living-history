import { Link } from 'react-router-dom'
import artworks from '../assets/data/artworks.json'
import zones from '../assets/data/zones.json'
import { imageUrl } from '../assets/images.js'
import Star from './Star.jsx'

function Credit({ art }) {
  return (
    <p className="mt-3 text-[11px] leading-snug text-ash-light">
      {art.attribution.startsWith(art.collection) ? art.attribution : `${art.collection}. ${art.attribution}`}
    </p>
  )
}

// Shown in place of the 3D canvas when the device cannot run WebGL: every
// artwork, flat, with its information (Brief §8.3). Nothing here needs a GPU.
export default function WebGLFallback() {
  const worlds = artworks.filter((art) => art.walkable)
  return (
    <main className="h-full overflow-y-auto bg-void px-6 py-10 text-parchment md:px-14">
      <Link to="/" className="flex items-center gap-3 transition-colors duration-300 ease-out hover:text-gilt">
        <Star className="h-3.5 w-3.5 text-gilt" />
        <span className="font-display text-sm font-bold tracking-[0.32em] uppercase">Living History</span>
      </Link>

      <p className="mt-10 max-w-2xl text-lg leading-relaxed">
        3D view isn&rsquo;t available on this device &mdash; here&rsquo;s the artwork.
      </p>
      <p className="mt-2 max-w-2xl text-sm text-ash-light">
        The walkable worlds need WebGL. On a laptop with hardware acceleration turned on, you can step inside the
        first two works below.
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        {worlds.map((art) => (
          <article key={art.id} className="rounded-sm bg-deep-slate p-5">
            <img src={imageUrl(art.imagePath)} alt={`${art.title}, ${art.artist}`} className="max-h-[70vh] w-full object-contain" />
            <p className="mt-5 text-[11px] tracking-[0.3em] text-ash-light uppercase">
              [ {zones.find((zone) => zone.id === art.zone).direction} ] {art.era}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold">{art.title}</h2>
            <p className="mt-1 text-sm text-parchment/80">
              {art.artist}
              <Star className="mx-2 h-2 w-2 text-ash-light" />
              {art.year}
            </p>
            <p className="mt-4 leading-relaxed">{art.oneLiner}</p>
            <Credit art={art} />
          </article>
        ))}
      </div>

      {zones.map((zone) => (
        <section key={zone.id} className="mt-14">
          <h2 className="flex items-center gap-3 font-display text-xl font-bold tracking-[0.08em] uppercase">
            <span className="font-sans text-[11px] tracking-[0.35em] text-ash-light">[ {zone.direction} ]</span>
            {zone.name}
          </h2>
          <div className="mt-5 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {artworks
              .filter((art) => art.zone === zone.id && !art.walkable)
              .map((art) => (
                <article key={art.id} className="rounded-sm bg-deep-slate p-4">
                  <img
                    src={imageUrl(art.imagePath)}
                    alt={`${art.title}, ${art.artist}`}
                    loading="lazy"
                    className="h-56 w-full object-contain"
                  />
                  <h3 className="mt-4 font-display text-lg leading-tight font-bold">{art.title}</h3>
                  <p className="mt-1 text-xs text-parchment/80">
                    {art.artist}, {art.year}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed">{art.oneLiner}</p>
                  <Credit art={art} />
                </article>
              ))}
          </div>
        </section>
      ))}
    </main>
  )
}
