'use client'

import { MapPin } from 'lucide-react'

export const STOPS = ['hi', 'about', 'projects', 'resume', 'skills', 'offline', 'say hi'] as const
export type Stop = (typeof STOPS)[number]

type DepthGaugeProps = { active: Stop; color: string; onJump: (stop: Stop) => void }

const GAP = 28

export function DepthGauge({ active, color, onJump }: DepthGaugeProps) {
  const activeIndex = STOPS.indexOf(active)
  return (
    <nav
      aria-label="Page sections"
      className="fixed right-4 top-1/2 z-50 hidden -translate-y-1/2 transition-colors duration-500 lg:block"
      style={{ color }}
    >
      <ol className="relative flex flex-col items-end" style={{ gap: GAP - 12 }}>
        <span aria-hidden="true" className="absolute bottom-1 right-[5px] top-1 w-px bg-current opacity-25" />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-0.5 top-0 flex items-center gap-1 transition-transform duration-500 ease-[cubic-bezier(.34,1.56,.64,1)]"
          style={{ transform: `translateY(${activeIndex * GAP - 22}px)` }}
        >
          <span className="whitespace-nowrap rounded-full bg-current px-2 py-0.5 text-[10px] tracking-widest">
            <span className="mix-blend-difference text-cream">you are here</span>
          </span>
          <MapPin className="size-4 animate-bounce fill-current" style={{ animationDuration: '1.6s' }} />
        </span>
        {STOPS.map((stop, i) => {
          const isActive = i === activeIndex
          return (
            <li key={stop}>
              <button
                type="button"
                onClick={() => onJump(stop)}
                aria-current={isActive ? 'step' : undefined}
                className="group flex items-center gap-3 rounded-full text-xs tracking-widest focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
              >
                <span
                  className={`transition-opacity duration-300 ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-70 group-focus-visible:opacity-70'}`}
                >
                  {stop}
                </span>
                <span
                  aria-hidden="true"
                  className={`relative block size-3 rounded-full border border-current transition-all duration-300 ${
                    isActive ? 'bg-current' : 'opacity-50 group-hover:opacity-100'
                  }`}
                />
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
