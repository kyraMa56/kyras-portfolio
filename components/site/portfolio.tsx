'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { About } from './about'
import { Footer } from './footer'
import { HeroCards } from './hero-cards'
import { DepthGauge, type Stop } from './depth-gauge'
import { Nav, themeColor, type NavTheme } from './nav'
import { Offline } from './offline'
import { Projects } from './projects'
import { Resume } from './resume'
import { Starfield } from './starfield'

type Zone = 'footer' | 'stone' | 'soil' | null
const SECTION_IDS: Partial<Record<Stop, string>> = {
  projects: 'projects',
  resume: 'resume',
  skills: 'skills',
  offline: 'offline',
  'say hi': 'contact',
}

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (t: number) => t * t * (3 - 2 * t)
const PINK = [239, 114, 164]
const SPACE = [0, 0, 0]
const ABOUT_POINT = 0.42

export function Portfolio() {
  const stageRef = useRef<HTMLDivElement>(null)
  const [p, setP] = useState(0)
  const [zone, setZone] = useState<Zone>(null)
  const [section, setSection] = useState<Stop | null>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const el = stageRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const total = rect.height - window.innerHeight
      setP(clamp(-rect.top / total))
      const topOf = (id: string) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity
      const under = (id: string) => topOf(id) < 60
      setZone(under('site-footer') ? 'footer' : under('skills') ? 'stone' : under('resume') ? 'soil' : null)
      const mid = window.innerHeight * 0.5
      setScrolled(window.scrollY > 40)
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      setSection(
        atBottom || topOf('contact') < mid
          ? 'say hi'
          : topOf('offline') < mid
            ? 'offline'
            : topOf('skills') < mid
            ? 'skills'
            : topOf('resume') < mid
              ? 'resume'
              : topOf('projects') < mid
                ? 'projects'
                : null,
      )
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    const onResize = () => {
      setSize({ w: window.innerWidth, h: window.innerHeight })
      onScroll()
    }
    onResize()
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  const scrollToStage = useCallback((point: number) => {
    const el = stageRef.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + point * (el.offsetHeight - window.innerHeight), behavior: 'smooth' })
  }, [])

  const scrollToId = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }, [])
  const scrollToProjects = useCallback(() => scrollToId('projects'), [scrollToId])

  const jump = useCallback(
    (stop: Stop) => {
      if (stop === 'hi') window.scrollTo({ top: 0, behavior: 'smooth' })
      else if (stop === 'about') scrollToStage(ABOUT_POINT)
      else scrollToId(SECTION_IDS[stop]!)
    },
    [scrollToId, scrollToStage],
  )

  const onCleared = useCallback(() => {
    if (window.scrollY < 40) scrollToStage(ABOUT_POINT)
  }, [scrollToStage])

  const dissolve = clamp(p / 0.24)
  const space = smooth(clamp((p - 0.1) / 0.16))
  const aboutReveal = clamp((p - 0.24) / 0.14)
  const aboutExit = clamp((p - 0.58) / 0.08)
  const earthIn = clamp((p - 0.22) / 0.1)
  const zoom = clamp((p - 0.6) / 0.3)
  const skyFade = clamp((p - 0.84) / 0.08)

  const background = `rgb(${PINK.map((c, i) => Math.round(c + (SPACE[i] - c) * space)).join(',')})`

  const theme: NavTheme = zone ?? (p > 0.88 ? 'sky' : space > 0.5 ? 'space' : 'pink')
  const activeStop: Stop = section ?? (p < 0.18 ? 'hi' : p < 0.84 ? 'about' : 'projects')

  const mobile = size.w > 0 && size.w < 768
  const earthSize = mobile ? 92 : 160
  const startX = size.w - (mobile ? 20 : 48) - earthSize / 2
  const startY = (mobile ? 76 : 104) + earthSize / 2
  const move = smooth(clamp(zoom * 1.7))
  const cx = startX + (size.w / 2 - startX) * move
  const cy = startY + (size.h / 2 - startY) * move
  const maxScale = (Math.hypot(size.w, size.h) * 1.4) / earthSize
  const scale = Math.exp(Math.log(Math.max(1, maxScale)) * smooth(zoom) ** 1.6)

  return (
    <>
      <Nav
        theme={theme}
        solid={scrolled}
        onTop={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        onAbout={() => scrollToStage(ABOUT_POINT)}
        onProjects={scrollToProjects}
        onResume={() => scrollToId('resume')}
      />
      <DepthGauge active={activeStop} color={themeColor[theme]} onJump={jump} />
      <main>
        <div ref={stageRef} className="relative h-[600vh]">
          <div className="sticky top-0 h-svh overflow-hidden" style={{ background }}>
            <div
              className="absolute inset-0"
              style={{
                opacity: space * (1 - skyFade),
                transform: `scale(${1 + smooth(zoom) * 1.8})`,
              }}
            >
              <Starfield />
            </div>

            <About reveal={aboutReveal} exit={aboutExit} />

            <HeroCards dissolve={dissolve} onCleared={onCleared} />

            {size.w > 0 && (
              <button
                type="button"
                onClick={scrollToProjects}
                aria-label="Fly down to Earth to see my projects"
                tabIndex={earthIn > 0.5 ? 0 : -1}
                className="absolute left-0 top-0 z-30 overflow-hidden rounded-full will-change-transform focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink"
                style={{
                  width: earthSize,
                  height: earthSize,
                  opacity: earthIn,
                  pointerEvents: earthIn > 0.5 && zoom < 0.2 ? 'auto' : 'none',
                  transform: `translate3d(${cx - earthSize / 2}px, ${cy - earthSize / 2}px, 0) scale(${scale}) rotate(${p * 40}deg)`,
                }}
              >
                <img src="/images/earth.png" alt="" className="size-full scale-[1.26] object-cover" />
              </button>
            )}

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-40 bg-sky"
              style={{ opacity: skyFade }}
            />
          </div>
        </div>

        <Projects />
        <Resume />
      </main>
      <div id="site-footer">
        <Offline />
        <Footer />
      </div>
    </>
  )
}
