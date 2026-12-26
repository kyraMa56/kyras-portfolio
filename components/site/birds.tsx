const BIRDS = [
  { top: 8, size: 34, duration: 26, delay: -4, flap: 0.6, opacity: 0.85 },
  { top: 14, size: 22, duration: 32, delay: -18, flap: 0.5, opacity: 0.55 },
  { top: 22, size: 40, duration: 22, delay: -11, flap: 0.75, opacity: 0.9 },
  { top: 5, size: 18, duration: 38, delay: -27, flap: 0.45, opacity: 0.4 },
  { top: 30, size: 26, duration: 29, delay: -2, flap: 0.55, opacity: 0.6 },
  { top: 18, size: 16, duration: 41, delay: -33, flap: 0.4, opacity: 0.35 },
  { top: 11, size: 28, duration: 24, delay: -15, flap: 0.65, opacity: 0.7 },
]

export function Birds() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {BIRDS.map((bird, i) => (
        <div
          key={i}
          className="animate-bird-fly absolute left-0"
          style={{
            top: `${bird.top}%`,
            opacity: bird.opacity,
            animationDelay: `${bird.delay}s`,
            ['--fly-duration' as string]: `${bird.duration}s`,
          }}
        >
          <svg
            viewBox="0 0 40 20"
            width={bird.size}
            height={bird.size / 2}
            className="animate-bird-flap text-navy"
            style={{ ['--flap-duration' as string]: `${bird.flap}s`, animationDelay: `${-i * 0.13}s` }}
          >
            <path
              d="M2 12 Q 11 2 20 11 Q 29 2 38 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      ))}
    </div>
  )
}
