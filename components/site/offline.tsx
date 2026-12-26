'use client'

import { useState } from 'react'

type Photo = { src: string; alt: string; caption: string; place?: string; tag: 'hobby' | 'travel' }

const PHOTOS: Photo[] = [
  { src: '/images/offline/soccer.png', alt: 'Soccer ball on a grass pitch', caption: 'sunday league', tag: 'hobby' },
  { src: '/images/offline/kyoto.png', alt: 'Temple street in Kyoto', caption: 'kyoto', place: 'japan', tag: 'travel' },
  { src: '/images/offline/skiing.png', alt: 'Skiing down a snowy slope', caption: 'first chair', tag: 'hobby' },
  { src: '/images/offline/lisbon.png', alt: 'Tram on a hilly Lisbon street', caption: 'lisbon', place: 'portugal', tag: 'travel' },
  { src: '/images/offline/running.png', alt: 'Running path at sunrise', caption: 'long run', tag: 'hobby' },
  { src: '/images/offline/banff.png', alt: 'Turquoise lake and mountains in Banff', caption: 'banff', place: 'canada', tag: 'travel' },
]

const TILT = [-4, 3, -2, 5, -3, 2]
const FILTERS = ['all', 'hobby', 'travel'] as const

export function Offline() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('all')
  const shown = PHOTOS.filter((p) => filter === 'all' || p.tag === filter)

  return (
    <section
      id="offline"
      aria-labelledby="offline-heading"
      className="scroll-mt-24 bg-navy px-6 pb-8 pt-24 text-cloud md:px-28 md:pt-32"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="flex max-w-xl flex-col gap-4">
            <h2 id="offline-heading" className="font-display text-5xl font-black uppercase leading-none text-sky md:text-7xl">
              Offline
            </h2>
            <p className="text-pretty text-lg leading-relaxed">
              {"Away from a keyboard you'll find me on a soccer pitch, carving down a ski hill, out on a long run, or somewhere new with a backpack."}
            </p>
          </div>
          <div role="group" aria-label="Filter photos" className="flex gap-2">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={`rounded-full border border-sky/50 px-4 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky ${
                  filter === f ? 'bg-sky text-navy' : 'hover:bg-sky/15'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-8 md:gap-y-12">
          {shown.map((photo) => {
            const tilt = TILT[PHOTOS.indexOf(photo) % TILT.length]
            return (
              <li key={photo.src} className="flex justify-center">
                <figure
                  className="group flex w-full flex-col gap-3 bg-cream p-2.5 pb-4 shadow-[0_18px_30px_-18px_rgba(0,0,0,0.7)] transition-transform duration-300 hover:z-10 hover:-translate-y-2 hover:rotate-0 hover:scale-105 md:p-3 md:pb-5"
                  style={{ rotate: `${tilt}deg` }}
                >
                  <div className="aspect-[4/5] overflow-hidden bg-navy/10">
                    <img src={photo.src} alt={photo.alt} loading="lazy" className="size-full object-cover" />
                  </div>
                  <figcaption className="flex items-baseline justify-between gap-2 px-1 text-ink">
                    <span className="font-display text-lg font-black uppercase leading-none md:text-xl">{photo.caption}</span>
                    {photo.place && <span className="text-xs tracking-widest text-ink/60">{photo.place}</span>}
                  </figcaption>
                </figure>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
