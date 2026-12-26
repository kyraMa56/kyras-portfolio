'use client'

import { ArrowLeft, ArrowRight, BookOpen, Brain, ChartLine, Handshake, MountainSnow, Shapes } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { projects, type Project } from '@/lib/projects'
import { Birds } from './birds'

const ICONS = {
  brain: Brain,
  handshake: Handshake,
  book: BookOpen,
  chart: ChartLine,
  mountain: MountainSnow,
  shapes: Shapes,
} as const

const N = projects.length
const STEP = (Math.PI * 2) / N
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

function ProjectCardBody({ project, compact = false }: { project: Project; compact?: boolean }) {
  const Icon = ICONS[project.icon]
  return (
    <div className="flex size-full flex-col justify-between gap-6 p-6 text-left md:p-9">
      <div className="flex items-start justify-between gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-sky text-navy md:size-14">
          <Icon className="size-6" aria-hidden="true" />
        </span>
        <span className="text-sm tracking-wide">{project.year}</span>
      </div>
      <div className="flex flex-col gap-3">
        <h3
          className={`text-balance font-display font-black uppercase leading-[0.95] ${
            compact ? 'text-3xl md:text-4xl' : 'text-3xl md:text-5xl'
          }`}
        >
          {project.title}
        </h3>
        <p className="text-pretty text-base leading-relaxed">{project.blurb}</p>
        <ul className="flex flex-wrap gap-2 pt-1" aria-label="Tools">
          {project.tags.map((tag) => (
            <li key={tag} className="rounded-full border border-navy/30 px-3 py-1 text-sm">
              {tag}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function Carousel({ onExpand }: { onExpand: () => void }) {
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([])
  const angle = useRef(0)
  const target = useRef(0)
  const paused = useRef(false)
  const drag = useRef<{ x: number; start: number; moved: boolean } | null>(null)
  const dragMoved = useRef(false)
  const [front, setFront] = useState(0)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let last = performance.now()
    let lastFront = -1

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (!paused.current && !drag.current && !reduced) target.current += dt * 0.22
      angle.current += (target.current - angle.current) * Math.min(1, dt * 6)

      const R = Math.min(window.innerWidth * 0.44, 660)
      let best = 0
      let bestCos = -2
      cardRefs.current.forEach((el, i) => {
        if (!el) return
        const theta = i * STEP - angle.current
        const c = Math.cos(theta)
        const s = Math.sin(theta)
        const depth = (c + 1) / 2
        const scale = 0.55 + 0.45 * depth ** 1.4
        const opacity = c < -0.4 ? 0 : clamp01((c + 0.4) / 0.4) * (0.55 + 0.45 * depth ** 3)
        el.style.transform = `translate(-50%, -50%) translate3d(${s * R}px, ${(1 - c) * 42}px, 0) scale(${scale})`
        el.style.opacity = String(opacity)
        el.style.zIndex = String(Math.round(c * 100) + 100)
        el.style.pointerEvents = opacity < 0.1 ? 'none' : 'auto'
        if (c > bestCos) {
          bestCos = c
          best = i
        }
      })
      if (best !== lastFront) {
        lastFront = best
        setFront(best)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const nudge = (dir: 1 | -1) => {
    target.current = Math.round(target.current / STEP) * STEP + dir * STEP
  }

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Projects"
        className="relative h-[min(58vh,31rem)] w-full cursor-grab touch-pan-y active:cursor-grabbing"
        onPointerEnter={() => (paused.current = true)}
        onPointerLeave={() => (paused.current = false)}
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, start: target.current, moved: false }
          dragMoved.current = false
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (!d) return
          const dx = e.clientX - d.x
          if (Math.abs(dx) > 6) {
            d.moved = true
            dragMoved.current = true
            if (!e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.setPointerCapture(e.pointerId)
          }
          const R = Math.min(window.innerWidth * 0.44, 660)
          target.current = d.start - dx / R
        }}
        onPointerUp={() => {
          if (drag.current?.moved) target.current = Math.round(target.current / STEP) * STEP
          drag.current = null
        }}
        onPointerCancel={() => (drag.current = null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') nudge(1)
          if (e.key === 'ArrowLeft') nudge(-1)
        }}
      >
        {projects.map((project, i) => (
          <button
            key={project.title}
            ref={(el) => {
              cardRefs.current[i] = el
            }}
            type="button"
            tabIndex={i === front ? 0 : -1}
            aria-label={`${project.title}. Show all projects`}
            aria-hidden={i !== front}
            onClick={() => {
              if (!dragMoved.current) onExpand()
            }}
            className="absolute left-1/2 top-1/2 h-[min(52vh,28rem)] w-[min(82vw,38rem)] select-none overflow-hidden rounded-[2.5rem] bg-cloud/90 text-navy shadow-[0_20px_60px_-30px_rgba(44,95,158,0.6)] backdrop-blur-sm will-change-transform focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-navy md:rounded-[3.5rem]"
          >
            <ProjectCardBody project={project} />
          </button>
        ))}
      </div>

      <div className="flex items-center gap-6 text-navy">
        <button
          type="button"
          onClick={() => nudge(-1)}
          aria-label="Previous project"
          className="flex size-10 items-center justify-center rounded-full border border-navy/30 transition-colors hover:bg-navy hover:text-cloud focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onExpand}
          className="rounded-sm text-lg underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy"
        >
          click to expand
        </button>
        <button
          type="button"
          onClick={() => nudge(1)}
          aria-label="Next project"
          className="flex size-10 items-center justify-center rounded-full border border-navy/30 transition-colors hover:bg-navy hover:text-cloud focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
      <p className="sr-only" aria-live="polite">
        Showing {projects[front].title}
      </p>
    </div>
  )
}

function ProjectGrid({ onCollapse }: { onCollapse: () => void }) {
  return (
    <div className="flex w-full max-w-6xl flex-col items-center gap-8">
      <ul className="grid w-full gap-5 md:grid-cols-2 md:gap-8">
        {projects.map((project, i) => (
          <li
            key={project.title}
            className="animate-in fade-in slide-in-from-bottom-8 fill-mode-both min-h-64 overflow-hidden rounded-[2rem] bg-cloud/85 text-navy backdrop-blur-sm duration-500 md:rounded-[2.5rem]"
            style={{ animationDelay: `${i * 70}ms` }}
          >
            <ProjectCardBody project={project} compact />
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={onCollapse}
        className="rounded-full bg-navy px-6 py-3 text-lg text-cloud transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy"
      >
        back to the carousel
      </button>
    </div>
  )
}

export function Projects() {
  const [expanded, setExpanded] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)

  const toggle = (next: boolean) => {
    setExpanded(next)
    requestAnimationFrame(() => {
      headingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  return (
    <section id="projects" aria-labelledby="projects-heading" className="relative isolate overflow-hidden bg-sky text-navy">
      <Birds />
      <div className="relative z-10 flex min-h-svh flex-col items-center gap-8 px-5 pb-[clamp(12rem,30vw,26rem)] pt-24 md:gap-10 md:pt-32">
        <h2
          id="projects-heading"
          ref={headingRef}
          className="scroll-mt-24 font-display text-6xl font-black uppercase leading-none md:text-8xl"
        >
          Projects
        </h2>
        {expanded ? <ProjectGrid onCollapse={() => toggle(false)} /> : <Carousel onExpand={() => toggle(true)} />}
      </div>
      <img
        src="/images/hills.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-0 h-[clamp(16rem,42vw,42rem)] w-full object-cover object-bottom"
        style={{
          maskImage: 'linear-gradient(to bottom, transparent 0%, black 40%)',
          WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 40%)',
        }}
      />
    </section>
  )
}
