import type { ReactNode } from 'react'

const clamp = (v: number) => Math.min(1, Math.max(0, v))

function H({ children }: { children: ReactNode }) {
  return <strong className="font-semibold text-pink">{children}</strong>
}

const PARAGRAPHS: ReactNode[] = [
  <>
    I study <H>computer science</H> at the <H>University of Waterloo</H>, with a particular interest in{' '}
    <H>artificial intelligence</H> and <H>machine learning</H>. I also enjoy <H>mathematics</H>, specifically
    statistics, combinatorics, and proofs.
  </>,
  <>
    Currently, I am part of a University of Toronto <H>research project team</H> using ML to predict
    pharmaceutical time-to-listing. At Waterloo, I am a <H>Developer</H> on the <H>UW Blueprint</H> design
    team, which builds software for nonprofits, and <H>Events Executive</H> for the Waterloo{' '}
    <H>Ski and Snowboard Club</H>.
  </>,
  <>
    Previously, I was a <H>Software Engineer Intern at RBC</H> for 2 consecutive summers and a{' '}
    <H>Research Assistant</H> at the University of Toronto, where I co-authored an open-source programming
    e-book.
  </>,
  <>Outside of work, I love playing soccer, skiing, running, and travelling the world :)</>,
]

export function About({ reveal, exit }: { reveal: number; exit: number }) {
  const visible = reveal > 0 && exit < 1

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      aria-hidden={!visible}
      className="absolute inset-0 z-10 flex items-center justify-between gap-12 px-6 pt-20 md:px-28 lg:pr-36"
      style={{
        opacity: 1 - exit,
        transform: `scale(${1 - exit * 0.08})`,
        pointerEvents: visible ? 'auto' : 'none',
        visibility: visible ? 'visible' : 'hidden',
      }}
    >
      <div className="flex max-w-3xl flex-col gap-6 md:gap-8">
        <h2
          id="about-heading"
          className="font-display text-6xl font-black uppercase leading-none text-pink md:text-8xl"
          style={{
            opacity: clamp(reveal * 2),
            transform: `translateY(${(1 - clamp(reveal * 2)) * 24}px)`,
          }}
        >
          About me
        </h2>
        {PARAGRAPHS.map((paragraph, i) => {
          const t = clamp((reveal - 0.15 - i * 0.15) / 0.35)
          return (
            <p
              key={i}
              className="text-pretty text-base leading-relaxed text-cream md:text-xl"
              style={{ opacity: t, transform: `translateY(${(1 - t) * 18}px)` }}
            >
              {paragraph}
            </p>
          )
        })}
      </div>

      <figure
        className="hidden w-[clamp(14rem,22vw,20rem)] shrink-0 flex-col gap-3 lg:flex"
        style={{
          opacity: clamp((reveal - 0.3) / 0.4),
          transform: `translateY(${(1 - clamp((reveal - 0.3) / 0.4)) * 30}px) rotate(3deg)`,
        }}
      >
        <div className="flex aspect-[4/5] items-center justify-center rounded-[2rem] border-2 border-dashed border-pink/50 bg-pink/5">
          {/* Replace this placeholder with <img src="/images/kyra.jpg" alt="Kyra Ma" className="size-full rounded-[2rem] object-cover" /> */}
          <span className="px-6 text-center text-sm tracking-widest text-pink/70">photo coming soon</span>
        </div>
        <figcaption className="text-center text-xs tracking-widest text-pink/70">{'// kyra, earthside'}</figcaption>
      </figure>
    </section>
  )
}
