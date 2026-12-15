import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import artworks from '../assets/data/artworks.json'
import credits from '../assets/data/credits.json'
import zones from '../assets/data/zones.json'
import ajantaPoster from '../assets/hero/ajanta.jpg'
import ajantaFilm from '../assets/hero/ajanta.webm'
import hubStill from '../assets/hero/hub.jpg'
import starryPoster from '../assets/hero/starry-night.jpg'
import starryFilm from '../assets/hero/starry-night.webm'
import DesktopNotice from '../components/DesktopNotice.jsx'
import Star from '../components/Star.jsx'

// The two worlds, filmed from inside the build itself, take turns behind the
// headline: Van Gogh's sky, then the Ajanta cave, each given equal time.
const REELS = [
  { id: 'starry-night', film: starryFilm, poster: starryPoster, caption: 'The Starry Night, 1889' },
  { id: 'padmapani', film: ajantaFilm, poster: ajantaPoster, caption: 'Ajanta, Cave 1, c. 450–490 CE' },
]
const REEL_SECONDS = 9
const directionOf = (id) => zones.find((zone) => zone.id === artworks.find((art) => art.id === id).zone).direction

const SPARKLES = [
  [8, 22, 0],
  [19, 64, 3.5],
  [33, 14, 7],
  [47, 78, 1.5],
  [61, 30, 9],
  [72, 60, 5],
  [86, 18, 11],
  [93, 72, 2.5],
]

function Backdrop({ showing }) {
  const films = useRef([])
  // Each reel starts from its beginning as it fades in, so it never visibly loops.
  useEffect(() => {
    const film = films.current[showing]
    if (!film) return
    film.currentTime = 0
    film.play().catch(() => {
      // Autoplay refused: the poster still shows, and still drifts.
    })
  }, [showing])
  return (
    <div className="absolute inset-0 animate-ken-burns">
      {REELS.map((reel, i) => (
        <video
          key={reel.id}
          ref={(node) => (films.current[i] = node)}
          src={reel.film}
          poster={reel.poster}
          muted
          playsInline
          loop
          preload="auto"
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[2200ms] ease-in-out ${
            i === showing ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ))}
    </div>
  )
}

const PREVIEWS = [
  {
    kicker: '[ hub ]',
    title: 'A compass, not a corridor',
    image: hubStill,
    text: 'Four eras stand at the four points of a compass. Walk north to Rome, east to Egypt, south to India, west to the Renaissance.',
  },
  {
    kicker: '[ W ]',
    title: 'Under Van Gogh’s sky',
    image: starryPoster,
    text: 'The sky overhead is the painting’s own paint, and it moves: every brushstroke drifts along the swirl it belongs to.',
  },
  {
    kicker: '[ S ]',
    title: 'Into the cave at Ajanta',
    image: ajantaPoster,
    text: 'Carry a lamp into a rock-cut hall and watch frescoes painted fifteen centuries ago come out of the dark.',
  },
]

function Credits() {
  return (
    <section className="mx-auto max-w-6xl px-6 pb-20 md:px-10">
      <h2 className="flex items-center gap-3 text-[11px] tracking-[0.3em] text-ash-light uppercase">
        <Star className="h-2.5 w-2.5 text-gilt" />
        Sources and credits
      </h2>
      <p className="mt-4 max-w-3xl text-sm leading-relaxed text-parchment/85">
        Every image is in the public domain or openly licensed, and is credited here. The worlds are built from the
        artworks themselves. We used AI to help us build this fast; nothing in the experience calls an AI model. It is
        all real-time 3D, running in your browser.
      </p>
      <ul className="mt-8 grid gap-x-10 gap-y-4 text-[12px] leading-snug text-ash-light sm:grid-cols-2 lg:grid-cols-3">
        {artworks.map((art) => (
          <li key={art.id}>
            <a href={art.sourceUrl} target="_blank" rel="noreferrer" className="text-parchment transition-colors duration-300 ease-out hover:text-gilt">
              {art.title}
            </a>
            <br />
            {art.artist}, {art.year}. {art.attribution}
          </li>
        ))}
        {credits.map((credit) => (
          <li key={credit.sourceUrl}>
            <a href={credit.sourceUrl} target="_blank" rel="noreferrer" className="text-parchment transition-colors duration-300 ease-out hover:text-gilt">
              {credit.title}
            </a>
            <br />
            {credit.use}. Photo: {credit.author}, {credit.license}, via Wikimedia Commons.
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function Hero() {
  const [showing, setShowing] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setShowing((i) => (i + 1) % REELS.length), REEL_SECONDS * 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <main className="h-full overflow-x-hidden overflow-y-auto bg-void text-parchment">
      <section className="relative flex h-full min-h-[640px] flex-col overflow-hidden">
        <Backdrop showing={showing} />
        {/* Scrims: the footage stays visible in the middle, the type stays legible at the edges. */}
        <div className="absolute inset-0 bg-void/15" />
        <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-void/80 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-void via-void/45 to-transparent" />
        {SPARKLES.map(([left, top, delay]) => (
          <Star
            key={left}
            className="absolute h-2.5 w-2.5 animate-drift text-parchment"
            style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${delay}s` }}
          />
        ))}

        <header className="relative z-10 flex items-start justify-between gap-6 px-7 pt-6">
          <p className="flex items-center gap-3">
            <Star className="h-3.5 w-3.5 text-gilt" />
            <span className="font-display text-sm font-bold tracking-[0.32em] uppercase">Living History</span>
          </p>
          <p className="max-w-[16rem] text-right text-[11px] leading-relaxed tracking-[0.28em] text-parchment/75 uppercase">
            {zones.length} eras. {artworks.length} works.
            <br />
            {REELS.length} worlds you can walk into.
          </p>
        </header>

        <div className="relative z-10 flex flex-1 flex-col items-center justify-center pb-10 text-center">
          <h1 className="animate-rise">
            {/* Sized from the page width so the whole word always fits, with a margin either side. */}
            <span className="block font-hero text-[min(13.4vw,32vh)] leading-[0.86] font-black tracking-[-0.045em] whitespace-nowrap uppercase">
              Step inside
            </span>
            <span className="mt-[1vw] block font-display text-[min(5.2vw,12.5vh)] leading-none font-medium italic">
              art history.
            </span>
          </h1>
          <p
            className="mt-7 max-w-2xl animate-rise px-6 text-base leading-relaxed text-parchment/90 md:text-lg"
            style={{ animationDelay: '0.25s' }}
          >
            From Van Gogh&rsquo;s sky to the frescoes of Ajanta: walk through the artworks the world forgot, and the
            ones it never stopped loving.
          </p>
          <div className="mt-8 animate-rise px-6" style={{ animationDelay: '0.45s' }}>
            <Link
              to="/world"
              className="needs-keyboard inline-block rounded-sm bg-gilt px-9 py-4 text-sm font-semibold tracking-[0.22em] text-void uppercase transition-transform duration-300 ease-enter hover:scale-[1.04]"
            >
              Enter the World &rarr;
            </Link>
            <DesktopNotice className="no-keyboard mx-auto max-w-md" />
          </div>
        </div>

        <footer className="relative z-10 flex items-end justify-between gap-6 px-7 pb-6 text-[11px] tracking-[0.28em] text-parchment/75 uppercase">
          <p key={showing} className="animate-rise">
            [ {directionOf(REELS[showing].id)} ] {REELS[showing].caption}
          </p>
          <p className="text-right">Scroll to see inside &darr;</p>
        </footer>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20 md:px-10">
        <p className="max-w-3xl font-display text-2xl leading-snug md:text-3xl">
          Built to prove that bringing forgotten art back to life is finally possible, and fast.
        </p>
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {PREVIEWS.map((preview) => (
            <article key={preview.title} className="group">
              <div className="overflow-hidden rounded-sm">
                <img
                  src={preview.image}
                  alt=""
                  loading="lazy"
                  className="aspect-video w-full object-cover transition-transform duration-700 ease-enter group-hover:scale-[1.03]"
                />
              </div>
              <p className="mt-5 text-[11px] tracking-[0.3em] text-ash-light uppercase">{preview.kicker}</p>
              <h2 className="mt-2 font-display text-xl font-bold">{preview.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-parchment/85">{preview.text}</p>
            </article>
          ))}
        </div>
        <p className="mt-12 flex items-center gap-3 text-sm text-parchment/85">
          <Star className="h-3 w-3 shrink-0 text-gilt" />
          No keyboard to hand? Leave it alone for ten seconds and the experience gives you the tour itself.
        </p>
      </section>

      <Credits />
    </main>
  )
}
