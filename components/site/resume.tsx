'use client'

import { useEffect, useRef, useState } from 'react'
import { branches, skillRows, type ResumeBranch } from '@/lib/resume'

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const VB_W = 1200
const VB_H = 400
const NODES = {
  root: { x: 600, y: 78, label: 'root' },
  right: { x: 820, y: 200, label: 'root.right' },
  experience: { x: 200, y: VB_H, label: '' },
  education: { x: 600, y: VB_H, label: '' },
  achievements: { x: 1000, y: VB_H, label: '' },
}

const curve = (a: { x: number; y: number }, b: { x: number; y: number }, bend = 0.55) => {
  const dy = b.y - a.y
  return `M${a.x},${a.y} C${a.x},${a.y + dy * bend} ${b.x},${b.y - dy * bend} ${b.x},${b.y}`
}

const EDGES = [
  { d: `M600,0 C602,26 597,52 ${NODES.root.x},${NODES.root.y}`, width: 12, at: 0 },
  { d: curve(NODES.root, NODES.experience), width: 8, at: 0.15, tag: 'left', tx: 360, ty: 170 },
  { d: curve(NODES.root, NODES.right), width: 8, at: 0.15, tag: 'right', tx: 730, ty: 118 },
  { d: curve(NODES.right, NODES.education), width: 6, at: 0.4, tag: 'left', tx: 680, ty: 280 },
  { d: curve(NODES.right, NODES.achievements), width: 6, at: 0.4, tag: 'right', tx: 940, ty: 270 },
]

const ROOTLETS = (() => {
  const rand = mulberry32(7)
  const out: { d: string; width: number }[] = []
  const grow = (x: number, y: number, angle: number, len: number, width: number, depth: number) => {
    if (depth === 0 || len < 8) return
    const ex = x + Math.cos(angle) * len
    const ey = y + Math.sin(angle) * len
    const mx = (x + ex) / 2 + (rand() - 0.5) * len * 0.35
    const my = (y + ey) / 2 + (rand() - 0.5) * len * 0.2
    out.push({ d: `M${x.toFixed(1)},${y.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`, width })
    const kids = rand() < 0.7 ? 2 : 1
    for (let k = 0; k < kids; k++) {
      grow(ex, ey, angle + (rand() - 0.5) * 1.1, len * (0.55 + rand() * 0.2), width * 0.65, depth - 1)
    }
  }
  for (let i = 0; i < 16; i++) {
    const side = i % 2 === 0 ? -1 : 1
    const angle = Math.PI / 2 + side * (0.35 + rand() * 1.0)
    grow(600 + side * rand() * 6, 4 + rand() * 30, angle, 40 + rand() * 70, 2.6, 4)
  }
  return out
})()

function RootStroke({ d, width, grow }: { d: string; width: number; grow: number }) {
  const style = { ['--grow' as string]: grow }
  return (
    <g style={style}>
      <path d={d} pathLength={1} className="root-draw" fill="none" stroke="#21160e" strokeOpacity={0.55} strokeWidth={width + 4} strokeLinecap="round" vectorEffect="non-scaling-stroke" transform="translate(2,3)" />
      <path d={d} pathLength={1} className="root-draw" fill="none" stroke="var(--root)" strokeWidth={width} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <path d={d} pathLength={1} className="root-draw" fill="none" stroke="#ecd9b6" strokeOpacity={0.7} strokeWidth={Math.max(1, width * 0.28)} strokeLinecap="round" vectorEffect="non-scaling-stroke" transform="translate(-1.5,-1)" />
    </g>
  )
}

function RootFilter({ id }: { id: string }) {
  return (
    <defs>
      <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="5" />
      </filter>
    </defs>
  )
}

function BinaryTree({ grow }: { grow: number }) {
  const g = (at: number, span = 0.35) => clamp01((grow - at) / span)
  const pct = (v: number, total: number) => `${(v / total) * 100}%`
  return (
    <div className="relative hidden h-[clamp(18rem,30vw,26rem)] md:block" aria-hidden="true">
      <svg viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
        <RootFilter id="root-rough" />
        <g filter="url(#root-rough)">
          {ROOTLETS.map((r, i) => (
            <RootStroke key={i} d={r.d} width={r.width} grow={g(0, 0.3)} />
          ))}
          {EDGES.map((e) => (
            <RootStroke key={e.d} d={e.d} width={e.width} grow={g(e.at)} />
          ))}
        </g>
      </svg>
      {EDGES.filter((e) => e.tag).map((e) => (
        <span
          key={e.d}
          className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-soil/80 px-2 py-0.5 text-xs tracking-widest text-root transition-opacity duration-500"
          style={{ left: pct(e.tx!, VB_W), top: pct(e.ty!, VB_H), opacity: g(e.at + 0.15, 0.2) }}
        >
          .{e.tag}
        </span>
      ))}
      {[NODES.root, NODES.right].map((n, i) => (
        <span
          key={n.label}
          className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 transition-opacity duration-500"
          style={{ left: pct(n.x, VB_W), top: pct(n.y, VB_H), opacity: g(i === 0 ? 0.1 : 0.45, 0.15) }}
        >
          <span className="size-4 rounded-full border-2 border-soil bg-pink shadow-[0_0_0_4px_rgba(239,114,164,0.25)]" />
          <span className="absolute left-7 whitespace-nowrap text-xs tracking-widest text-root">{n.label}</span>
        </span>
      ))}
    </div>
  )
}

function Twig() {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 24" className="absolute -left-px top-5 h-6 w-10 overflow-visible">
      <path d="M0,0 C6,14 20,16 40,14" fill="none" stroke="var(--root)" strokeWidth={3} strokeLinecap="round" />
      <path d="M14,12 C16,18 12,22 10,26" fill="none" stroke="var(--root)" strokeOpacity={0.6} strokeWidth={1.4} strokeLinecap="round" />
    </svg>
  )
}

function Branch({ branch, grow }: { branch: ResumeBranch; grow: number }) {
  const n = branch.items.length
  return (
    <div className="relative flex flex-col gap-6 px-5 pb-20 md:px-6">
      <svg aria-hidden="true" viewBox="0 0 100 1000" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full overflow-visible">
        <RootFilter id={`rough-${branch.key}`} />
        <g filter={`url(#rough-${branch.key})`}>
          <RootStroke
            d="M50,0 C50,40 12,40 9,110 C6,260 12,380 8,520 C4,660 12,780 8,900 C6,950 12,975 22,1000"
            width={6}
            grow={grow}
          />
        </g>
      </svg>

      <header className="relative flex flex-col items-center gap-2 pb-6 pt-2 text-center">
        <span aria-hidden="true" className="size-4 rounded-full border-2 border-soil bg-pink shadow-[0_0_0_4px_rgba(239,114,164,0.25)]" />
        <h3 className="rounded-full bg-soil px-3 font-display text-4xl font-black uppercase leading-none text-pink md:text-5xl">
          {branch.label}
        </h3>
        <p className="rounded-full bg-soil px-2 text-xs tracking-widest text-root">{branch.path}</p>
      </header>

      <ol className="relative ml-[calc(8%-1px)] flex flex-col gap-5">
        {branch.items.map((item, i) => {
          const shown = clamp01((grow - (0.12 + (i / n) * 0.7)) / 0.12)
          return (
            <li
              key={item.title}
              className="relative pl-10 transition-[opacity,transform] duration-500"
              style={{ opacity: shown, transform: `translateY(${(1 - shown) * 16}px)` }}
            >
              <Twig />
              <article className="group flex flex-col gap-2 rounded-2xl border border-root/25 bg-cream/[0.05] p-5 transition-colors hover:border-root/60 hover:bg-cream/10">
                <div className="flex items-start justify-between gap-3">
                  <h4 className="text-balance font-display text-2xl font-black uppercase leading-none text-cream">{item.title}</h4>
                  <span className="shrink-0 rounded-full border border-root/40 px-2 py-0.5 text-xs tracking-wide text-root">
                    {item.when}
                  </span>
                </div>
                <p className="text-sm font-semibold text-pink">{item.org}</p>
                <p className="text-pretty text-sm leading-relaxed text-cream/80">{item.detail}</p>
              </article>
            </li>
          )
        })}
        <li aria-hidden="true" className="pl-10 pt-6 text-xs tracking-widest text-root/60" style={{ opacity: clamp01((grow - 0.85) / 0.1) }}>
          {'-> null'}
        </li>
      </ol>
    </div>
  )
}

function Bedrock() {
  const rand = mulberry32(21)
  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="relative scroll-mt-24 bg-slate px-4 pb-24 pt-10 md:px-14"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h2 id="skills-heading" className="font-display text-6xl font-black uppercase leading-none text-cream md:text-7xl">
            Skills
          </h2>
          <p className="text-sm tracking-widest text-mortar">{'// bedrock: everything else is built on top of this'}</p>
        </div>
        <div className="flex flex-col gap-2 rounded-3xl bg-mortar p-2 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)] md:gap-2.5 md:p-2.5">
          {skillRows.map((row) => (
            <ul key={row.label} aria-label={row.label} className="flex flex-wrap gap-2 md:gap-2.5">
              <li className="relative flex grow-0 items-center overflow-hidden rounded-xl px-4 py-4 text-sm tracking-widest text-ink">
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-[url(/images/stone.png)] bg-[length:380px]"
                  style={{ backgroundPosition: `${rand() * 100}% ${rand() * 100}%`, filter: 'sepia(0.5) brightness(0.95)' }}
                />
                <span className="relative">{row.label}</span>
              </li>
              {row.skills.map((skill) => (
                <li
                  key={skill}
                  className="relative flex min-w-28 grow items-center justify-center overflow-hidden rounded-xl px-5 py-4 shadow-[inset_0_-4px_0_rgba(0,0,0,0.25),inset_0_2px_0_rgba(255,255,255,0.12)] transition-transform duration-300 hover:-translate-y-1 hover:-rotate-1"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-[url(/images/stone.png)] bg-[length:420px]"
                    style={{
                      backgroundPosition: `${rand() * 100}% ${rand() * 100}%`,
                      filter: `brightness(${(0.42 + rand() * 0.16).toFixed(2)}) contrast(1.15)`,
                    }}
                  />
                  <span className="relative font-display text-xl font-black uppercase leading-none text-cream md:text-2xl">
                    {skill}
                  </span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Resume() {
  const treeRef = useRef<HTMLDivElement>(null)
  const colRefs = useRef<(HTMLDivElement | null)[]>([])
  const [grow, setGrow] = useState({ tree: 0, cols: branches.map(() => 0) })

  useEffect(() => {
    let raf = 0
    const progress = (el: Element | null, lead = 0.85) => {
      if (!el) return 0
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      return clamp01((vh * lead - r.top) / Math.max(1, r.height * 0.8))
    }
    const update = () => {
      raf = 0
      const next = { tree: progress(treeRef.current, 0.95), cols: colRefs.current.map((c) => progress(c)) }
      setGrow((prev) =>
        Math.abs(prev.tree - next.tree) < 0.004 && prev.cols.every((v, i) => Math.abs(v - next.cols[i]) < 0.004) ? prev : next,
      )
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <>
      <section
        id="resume"
        aria-labelledby="resume-heading"
        className="relative -mt-[7vw] scroll-mt-0 text-cream"
        style={{ background: 'linear-gradient(to bottom, transparent 0, transparent 20vw, var(--soil) 20vw)' }}
      >
        <img
          src="/images/sprout.png"
          alt=""
          aria-hidden="true"
          className="animate-sway pointer-events-none absolute left-1/2 top-[14.2vw] z-10 w-[clamp(7rem,13vw,12rem)] -translate-x-1/2 -translate-y-full"
        />
        <img
          src="/images/meadow-soil.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none block h-auto w-full select-none"
          style={{
            maskImage: 'linear-gradient(to bottom, transparent 0, #000 7vw)',
            WebkitMaskImage: 'linear-gradient(to bottom, transparent 0, #000 7vw)',
          }}
        />

        <div className="relative mx-auto -mt-[27.5vw] max-w-6xl">
          <div ref={treeRef} className="relative">
            <BinaryTree grow={grow.tree} />
            <div className="flex flex-col gap-2 px-5 pt-10 md:absolute md:left-6 md:top-[30%] md:max-w-56 md:px-0 md:pt-0">
              <h2 id="resume-heading" className="font-display text-6xl font-black uppercase leading-none text-cream md:text-7xl">
                Resume
              </h2>
              <p className="text-pretty text-sm leading-relaxed text-root">
                {'a binary tree, grown from the ground up. scroll to let it take root.'}
              </p>
            </div>
          </div>

          <div className="grid gap-4 pt-10 md:grid-cols-3 md:gap-0 md:pt-0">
            {branches.map((branch, i) => (
              <div
                key={branch.key}
                ref={(el) => {
                  colRefs.current[i] = el
                }}
              >
                <Branch branch={branch} grow={grow.cols[i] ?? 0} />
              </div>
            ))}
          </div>
        </div>
      </section>
      <div
        aria-hidden="true"
        className="relative -my-px"
        style={{ background: 'linear-gradient(to bottom, var(--soil) 35%, var(--slate) 75%)' }}
      >
        <img
          src="/images/gravel.png"
          alt=""
          className="pointer-events-none block h-auto w-full select-none"
          style={{
            maskImage: 'linear-gradient(to bottom, transparent 0, #000 24%, #000 84%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, transparent 0, #000 24%, #000 84%, transparent 100%)',
          }}
        />
      </div>
      <Bedrock />
    </>
  )
}
