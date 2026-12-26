import { memo } from 'react'

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rand = mulberry32(42)
const STARS = Array.from({ length: 170 }, () => {
  const sparkle = rand() < 0.16
  return {
    left: rand() * 100,
    top: rand() * 100,
    size: sparkle ? 10 + rand() * 10 : 1 + rand() * 2.2,
    sparkle,
    duration: 2 + rand() * 4,
    delay: -rand() * 6,
  }
})

const SHOOTERS = [
  { left: 78, top: 8, delay: 1.5, duration: 8 },
  { left: 92, top: 30, delay: 5, duration: 11 },
  { left: 60, top: 4, delay: 8.5, duration: 13 },
]

export const Starfield = memo(function Starfield() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {SHOOTERS.map((s, i) => (
        <span
          key={`shoot-${i}`}
          className="animate-shooting-star absolute h-0.5 w-40 origin-left rounded-full"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            background: 'linear-gradient(to right, var(--cream), transparent)',
            animationDelay: `${s.delay}s`,
            ['--shoot-duration' as string]: `${s.duration}s`,
          }}
        />
      ))}
      {STARS.map((star, i) =>
        star.sparkle ? (
          <span
            key={i}
            className="animate-twinkle absolute leading-none text-cream"
            style={{
              left: `${star.left}%`,
              top: `${star.top}%`,
              fontSize: star.size,
              animationDelay: `${star.delay}s`,
              ['--twinkle-duration' as string]: `${star.duration}s`,
            }}
          >
            {'\u2726'}
          </span>
        ) : (
          <span
            key={i}
            className="animate-twinkle absolute rounded-full bg-cream"
            style={{
              left: `${star.left}%`,
              top: `${star.top}%`,
              width: star.size,
              height: star.size,
              animationDelay: `${star.delay}s`,
              ['--twinkle-duration' as string]: `${star.duration}s`,
            }}
          />
        ),
      )}
    </div>
  )
})
