'use client'

import { RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { cardSounds, isSoundOn, onSoundChange, setSoundOn, unlockAudio } from '@/lib/card-sounds'

type LetterMode = 'letter' | 'tower' | 'fallen'
type Suit = '♥' | '♦' | '♣' | '♠'
type CardKind = 'face' | 'back' | 'flat'
type Card = {
  id: string
  kind: CardKind
  suit: Suit
  w: number
  h: number
  delay: number
  x: number
  y: number
  r: number
  vx: number
  vy: number
  vr: number
  moving: boolean
  wakeAt: number
  lastTap: number
  rest: number
}
type Tower = { cards: Card[]; box: { left: number; top: number; right: number; bottom: number } }

const WORDS = ['HI,', 'IM', 'KYRA']
const SUITS: Suit[] = ['♥', '♠', '♦', '♣']
const TEXT_GLYPH = '\uFE0E'
const GRAVITY = 2600
const LEAN = (17 * Math.PI) / 180

type Slot = { char: string; word: number; cardable: boolean }
const SLOTS: Slot[] = WORDS.flatMap((word, w) => [...word].map((char) => ({ char, word: w, cardable: char !== ',' })))
const CARDABLE = SLOTS.map((s, i) => (s.cardable ? i : -1)).filter((i) => i >= 0)

const isRed = (suit: Suit) => suit === '♥' || suit === '♦'
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

function buildTower(letter: number, cx: number, baseY: number, F: number): Tower {
  const w = 0.1 * F
  const h = 0.16 * F
  const tentPitch = 0.25 * F
  const tentH = h * Math.cos(LEAN)
  const flatT = 0.022 * F
  const lean = (h / 2) * Math.sin(LEAN) + w * 0.32
  const cards: Card[] = []
  let order = 0
  const add = (kind: CardKind, x: number, y: number, r: number, cw: number, ch: number) => {
    cards.push({
      id: `${letter}-${cards.length}`,
      kind,
      suit: SUITS[(letter + cards.length) % SUITS.length],
      w: cw,
      h: ch,
      delay: order++ * 28,
      x,
      y,
      r,
      vx: 0,
      vy: 0,
      vr: 0,
      moving: false,
      wakeAt: 0,
      lastTap: 0,
      rest: 0,
    })
  }

  const levels = 3
  let floorY = baseY
  for (let level = 0; level < levels; level++) {
    const tents = levels - level
    const rowStart = cx - ((tents - 1) * tentPitch) / 2
    for (let t = 0; t < tents; t++) {
      const ax = rowStart + t * tentPitch
      const cy = floorY - tentH / 2
      const kindL: CardKind = (letter + t + level) % 3 === 0 ? 'back' : 'face'
      const kindR: CardKind = (letter + t + level) % 3 === 1 ? 'back' : 'face'
      add(kindL, ax - lean, cy, 17, w, h)
      add(kindR, ax + lean, cy, -17, w, h)
    }
    floorY -= tentH
    if (level < levels - 1) {
      for (let t = 0; t < tents - 1; t++) {
        const fx = rowStart + (t + 0.5) * tentPitch
        add('flat', fx, floorY - flatT / 2, 0, tentPitch * 0.96, flatT)
      }
      floorY -= flatT
    }
  }

  const half = (tentPitch * levels) / 2
  return {
    cards,
    box: { left: cx - half, right: cx + half, top: floorY - 0.04 * F, bottom: baseY + 0.02 * F },
  }
}

function MiniCard({ card }: { card: Card }) {
  if (card.kind === 'flat') {
    return <div className="size-full rounded-[1px] bg-cream shadow-[0_1px_1px_rgba(80,10,40,0.35)]" />
  }
  if (card.kind === 'back') {
    return (
      <div className="size-full rounded-[12%/8%] bg-cream p-[9%] shadow-[0_1px_2px_rgba(80,10,40,0.35)]">
        <div className="card-back size-full rounded-[10%/7%]" />
      </div>
    )
  }
  return (
    <div
      className="flex size-full items-center justify-center rounded-[12%/8%] bg-cream leading-none shadow-[0_1px_2px_rgba(80,10,40,0.35)]"
      style={{ color: isRed(card.suit) ? 'var(--raspberry)' : 'var(--ink)', fontSize: card.w * 0.62 }}
    >
      {card.suit + TEXT_GLYPH}
    </div>
  )
}
type WhirlItem = {
  kind: CardKind | 'glyph'
  char: string
  suit: Suit
  x: number
  y: number
  w: number
  h: number
  r0: number
  baseline: number
  delay: number
  dir: number
  spin: number
  flips: number
  boost: number
  buildAt: number
  toppleAt: number
  whirlAt: number
  standing: boolean
  height: number
}
type Whirl = { items: WhirlItem[]; cx: number; cy: number; font: string; suitFont: string; colors: Record<string, string> }

type HeroCardsProps = { dissolve: number; onCleared: () => void }

const DEG = Math.PI / 180
const SUBSTEPS = 3
const smooth = (t: number) => t * t * (3 - 2 * t)
const PLANES = [
  [0, -1],
  [1, 0],
  [-1, 0],
] as const

function stepCard(c: Card, dt: number, W: number, floorY: number) {
  const I = (c.w * c.w + c.h * c.h) / 12
  let impact = 0
  let grounded = false
  let w = c.vr * DEG
  let a = c.r * DEG
  const h = dt / SUBSTEPS

  for (let s = 0; s < SUBSTEPS; s++) {
    c.vy += GRAVITY * h
    c.vx *= 1 - Math.min(1, 0.6 * h)
    c.vy *= 1 - Math.min(1, 0.25 * h)
    w *= 1 - Math.min(1, 1.1 * h)
    c.x += c.vx * h
    c.y += c.vy * h
    a += w * h

    const cos = Math.cos(a)
    const sin = Math.sin(a)
    for (const [nx, ny] of PLANES) {
      let best = 0
      let brx = 0
      let bry = 0
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          const lx = (sx * c.w) / 2
          const ly = (sy * c.h) / 2
          const rx = cos * lx - sin * ly
          const ry = sin * lx + cos * ly
          const depth = ny !== 0 ? c.y + ry - floorY : nx > 0 ? -(c.x + rx) : c.x + rx - W
          if (depth > best) {
            best = depth
            brx = rx
            bry = ry
          }
        }
      }
      if (best <= 0) continue
      c.x += nx * best
      c.y += ny * best
      const vn = (c.vx - w * bry) * nx + (c.vy + w * brx) * ny
      if (vn >= 0) continue
      const rn = brx * ny - bry * nx
      const e = vn < -260 ? 0.3 : 0
      const j = (-(1 + e) * vn) / (1 + (rn * rn) / I)
      c.vx += j * nx
      c.vy += j * ny
      w += (rn * j) / I
      const tx = -ny
      const ty = nx
      const vt = (c.vx - w * bry) * tx + (c.vy + w * brx) * ty
      const rt = brx * ty - bry * tx
      const jt = clamp(-vt / (1 + (rt * rt) / I), -0.55 * j, 0.55 * j)
      c.vx += jt * tx
      c.vy += jt * ty
      w += (rt * jt) / I
      if (ny !== 0) {
        grounded = true
        impact = Math.max(impact, -vn)
      }
    }
  }

  c.vr = w / DEG
  c.r = a / DEG
  return { impact, grounded }
}

export function HeroCards({ dissolve, onCleared }: HeroCardsProps) {
  const [modes, setModes] = useState<LetterMode[]>(() => SLOTS.map(() => 'letter'))
  const [towers, setTowers] = useState<Record<number, Tower>>({})
  const [dusting, setDusting] = useState(false)
  const [cleared, setCleared] = useState(false)
  const [soundOn, setSoundOnState] = useState(true)
  const modesRef = useRef(modes)
  const towersRef = useRef(towers)
  const layerRef = useRef<HTMLDivElement>(null)
  const slotRefs = useRef<(HTMLSpanElement | null)[]>([])
  const cardEls = useRef(new Map<string, HTMLDivElement>())
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const whirlRef = useRef<Whirl | null>(null)
  const whooshedRef = useRef(false)
  const cuesRef = useRef({ deal: false, topple: false })
  const pointer = useRef({ x: 0, y: 0, vx: 0, vy: 0, t: 0 })
  const rafRef = useRef(0)
  const lastScrollRef = useRef(-Infinity)
  const onClearedRef = useRef(onCleared)

  modesRef.current = modes
  towersRef.current = towers
  onClearedRef.current = onCleared

  useEffect(() => {
    setSoundOnState(isSoundOn())
    const off = onSoundChange(setSoundOnState)
    const unlock = () => unlockAudio()
    window.addEventListener('pointerdown', unlock)
    window.addEventListener('keydown', unlock)
    return () => {
      off()
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])

  const place = (card: Card) => {
    const el = cardEls.current.get(card.id)
    if (el) el.style.transform = `translate3d(${card.x - card.w / 2}px, ${card.y - card.h / 2}px, 0) rotate(${card.r}deg)`
  }

  const setMode = useCallback((i: number, mode: LetterMode) => {
    setModes((prev) => {
      if (prev[i] === mode) return prev
      const next = [...prev]
      next[i] = mode
      modesRef.current = next
      return next
    })
  }, [])

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const p = pointer.current
      const now = performance.now()
      const dt = Math.max(1, now - p.t) / 1000
      p.vx = p.vx * 0.6 + ((e.clientX - p.x) / dt) * 0.4
      p.vy = p.vy * 0.6 + ((e.clientY - p.y) / dt) * 0.4
      p.x = e.clientX
      p.y = e.clientY
      p.t = now
    }
    const onScroll = () => {
      lastScrollRef.current = performance.now()
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('wheel', onScroll, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('wheel', onScroll)
    }
  }, [])

  const isScrolling = () => window.scrollY > 4 || performance.now() - lastScrollRef.current < 400

  const knockRef = useRef<(i: number, dir: number, power: number) => void>(() => {})

  const step = useCallback(
    (last: number) => (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000)
      const layer = layerRef.current
      const W = layer?.clientWidth ?? window.innerWidth
      const H = layer?.clientHeight ?? window.innerHeight
      const floorY = H - 6
      let active = false

      for (const [key, tower] of Object.entries(towersRef.current)) {
        if (modesRef.current[Number(key)] !== 'fallen') continue
        for (const c of tower.cards) {
          if (!c.moving) continue
          active = true
          if (now < c.wakeAt) continue

          const { impact, grounded } = stepCard(c, dt, W, floorY)
          if (impact > 200 && now - c.lastTap > 80) {
            c.lastTap = now
            cardSounds.tap(impact / 1500)
          }

          const speed = Math.hypot(c.vx, c.vy)
          if (grounded && speed < 14 && Math.abs(c.vr) < 14) {
            c.rest += dt
            if (c.rest > 0.3) {
              c.moving = false
              c.vx = c.vy = c.vr = 0
            }
          } else c.rest = 0

          if (speed > 420) {
            for (const [otherKey, other] of Object.entries(towersRef.current)) {
              const oi = Number(otherKey)
              if (modesRef.current[oi] !== 'tower') continue
              const b = other.box
              if (c.x > b.left && c.x < b.right && c.y > b.top && c.y < b.bottom) {
                knockRef.current(oi, Math.sign(c.vx) || 1, clamp(speed / 1400, 0.5, 1.2))
              }
            }
          }
          place(c)
        }
      }

      rafRef.current = active ? requestAnimationFrame(step(now)) : 0
    },
    [],
  )

  const startLoop = useCallback(() => {
    if (!rafRef.current) rafRef.current = requestAnimationFrame(step(performance.now()))
  }, [step])

  useEffect(() => () => cancelAnimationFrame(rafRef.current), [])

  const knock = useCallback(
    (i: number, dir: number, power: number) => {
      const tower = towersRef.current[i]
      if (!tower || modesRef.current[i] !== 'tower') return
      const p = pointer.current
      const now = performance.now()
      const baseVx = clamp(p.vx * 0.45, -1600, 1600)
      const span = tower.box.bottom - tower.box.top
      for (const c of tower.cards) {
        const height = clamp((tower.box.bottom - c.y) / span, 0, 1)
        c.vx = (baseVx * (0.5 + Math.random() * 0.5) + dir * (120 + Math.random() * 220)) * power * (0.45 + height)
        c.vy = (-120 - Math.random() * 260 - height * 340) * power
        c.vr = dir * (120 + Math.random() * 380) * (0.5 + height)
        c.moving = true
        c.rest = 0
        c.wakeAt = now + (1 - height) * 70 + Math.random() * 30
      }
      cardSounds.flick(power)
      setMode(i, 'fallen')
      startLoop()
    },
    [setMode, startLoop],
  )
  knockRef.current = knock

  const deal = (i: number) => {
    if (!SLOTS[i].cardable || modesRef.current[i] !== 'letter') return
    const slot = slotRefs.current[i]
    const layer = layerRef.current
    if (!slot || !layer) return
    const sr = slot.getBoundingClientRect()
    const lr = layer.getBoundingClientRect()
    const F = parseFloat(getComputedStyle(slot).fontSize)
    const tower = buildTower(i, sr.left + sr.width / 2 - lr.left, sr.top - lr.top + sr.height * 0.84, F)
    cardSounds.deal(tower.cards.length)
    setTowers((prev) => {
      const next = { ...prev, [i]: tower }
      towersRef.current = next
      return next
    })
    setMode(i, 'tower')
  }

  const onTowerMove = (i: number) => {
    if (modesRef.current[i] !== 'tower') return
    const { vx, vy } = pointer.current
    if (Math.hypot(vx, vy) > 650) knock(i, Math.sign(vx) || 1, clamp(Math.hypot(vx, vy) / 1600, 0.7, 1.3))
  }

  const reshuffle = useCallback(() => {
    cancelAnimationFrame(rafRef.current)
    rafRef.current = 0
    towersRef.current = {}
    setTowers({})
    const next = SLOTS.map(() => 'letter' as LetterMode)
    modesRef.current = next
    setModes(next)
    setCleared(false)
  }, [])

  const allFallen = CARDABLE.every((i) => modes[i] === 'fallen')
  useEffect(() => {
    if (!allFallen || cleared) return
    const t = window.setTimeout(() => {
      setCleared(true)
      onClearedRef.current()
    }, 1600)
    return () => window.clearTimeout(t)
  }, [allFallen, cleared])

  useEffect(() => {
    let lastW = window.innerWidth
    const onResize = () => {
      whirlRef.current = null
      if (window.innerWidth !== lastW) {
        lastW = window.innerWidth
        reshuffle()
      }
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [reshuffle])

  const capture = useCallback((): Whirl | null => {
    const canvas = canvasRef.current
    if (!canvas) return null
    const box = canvas.getBoundingClientRect()
    const css = getComputedStyle(document.documentElement)
    const colors = {
      cream: css.getPropertyValue('--cream').trim() || '#fbf3e4',
      raspberry: css.getPropertyValue('--raspberry').trim() || '#a8234d',
      ink: css.getPropertyValue('--ink').trim() || '#2a1a22',
      pink: css.getPropertyValue('--pink').trim() || '#f5b8cc',
    }
    const measure = document.createElement('canvas').getContext('2d')
    const items: WhirlItem[] = []
    let font = ''
    let suitFont = 'sans-serif'

    const toppleBase = 0.34
    const pushCards = (i: number, cards: Card[], built: boolean, standing: boolean, bottom: number, span: number) => {
      const towerDir = i % 2 === 0 ? 1 : -1
      cards.forEach((c, k) => {
        const height = clamp((bottom - c.y) / span, 0, 1)
        const toppleAt = standing ? toppleBase + (1 - height) * 0.035 + Math.random() * 0.02 : 0
        items.push({
          kind: c.kind,
          char: '',
          suit: c.suit,
          x: c.x,
          y: c.y,
          w: c.w,
          h: c.h,
          r0: c.r * DEG,
          baseline: 0,
          delay: 0,
          dir: Math.random() < 0.75 ? towerDir : -towerDir,
          spin: (Math.random() < 0.5 ? -1 : 1) * (3 + Math.random() * 5),
          flips: 1 + Math.floor(Math.random() * 4),
          boost: 80 + Math.random() * 160,
          buildAt: built ? 0.03 + k * 0.007 + (i / SLOTS.length) * 0.07 : -1,
          toppleAt,
          whirlAt: (standing ? toppleAt + 0.12 : 0.36) + (k % 5) * 0.012 + Math.random() * 0.03,
          standing,
          height,
        })
      })
    }

    SLOTS.forEach((slot, i) => {
      const el = slotRefs.current[i]
      if (!el) return
      if (modesRef.current[i] === 'letter') {
        if (slot.cardable) {
          const rect = el.getBoundingClientRect()
          const F = parseFloat(getComputedStyle(el).fontSize)
          const tower = buildTower(i, rect.left - box.left + rect.width / 2, rect.top - box.top + rect.height * 0.84, F)
          pushCards(i, tower.cards, true, true, tower.box.bottom, tower.box.bottom - tower.box.top)
        }
        const cs = getComputedStyle(el)
        const rect = el.getBoundingClientRect()
        font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
        suitFont = cs.fontFamily
        let baseline = 0
        if (measure) {
          measure.font = font
          const m = measure.measureText(slot.char)
          const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize)
          baseline = (lh - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent - rect.height / 2
        }
        items.push({
          kind: 'glyph',
          char: slot.char,
          suit: '♥',
          x: rect.left - box.left + rect.width / 2,
          y: rect.top - box.top + rect.height / 2,
          w: rect.width,
          h: rect.height,
          r0: 0,
          baseline,
          delay: 0.02 + (i / SLOTS.length) * 0.07,
          dir: 1,
          spin: 0,
          flips: 0,
          boost: 0,
          buildAt: -1,
          toppleAt: 0,
          whirlAt: 1,
          standing: false,
          height: 0,
        })
        return
      }
      const tower = towersRef.current[i]
      if (!tower) return
      pushCards(i, tower.cards, false, modesRef.current[i] === 'tower', tower.box.bottom, tower.box.bottom - tower.box.top)
    })

    return { items, cx: box.width / 2, cy: box.height * 0.46, font, suitFont, colors }
  }, [])

  const draw = useCallback((d: number) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const cw = canvas.clientWidth
    const ch = canvas.clientHeight
    if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
      canvas.width = Math.round(cw * dpr)
      canvas.height = Math.round(ch * dpr)
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, cw, ch)
    const whirl = whirlRef.current
    if (!whirl || d <= 0) return
    const { cx, cy, colors } = whirl

    for (const it of whirl.items) {
      let x = it.x
      let y = it.y
      let rot = it.r0
      let scale = 1
      let flip = 1
      let alpha = 1

      if (it.kind === 'glyph') {
        const g = smooth(clamp((d - it.delay) / 0.1, 0, 1))
        y = it.y - g * it.h * 0.12
        scale = 1 - g * 0.08
        alpha = 1 - g
      }

      if (it.kind !== 'glyph' && it.buildAt >= 0) {
        const b = clamp((d - it.buildAt) / 0.08, 0, 1)
        if (b <= 0) continue
        const land = 1 - (1 - b) * (1 - b) * (1 - b)
        y -= (1 - land) * it.h * 1.6
        rot += (1 - land) * it.dir * 0.5
        alpha = clamp(b * 2.5, 0, 1)
      }

      if (it.kind !== 'glyph' && it.standing) {
        const u = clamp((d - it.toppleAt) / 0.14, 0, 1)
        const fall = u * u
        const drop = (1 - it.height) * 0.3 + 0.7
        x += it.dir * fall * it.h * (0.4 + it.height * 1.1)
        y += fall * it.h * (0.3 + it.height * 1.4) * drop
        rot += it.dir * fall * (0.9 + it.height * 1.2)
      }

      if (it.kind !== 'glyph' && d > it.whirlAt) {
        const v = clamp((d - it.whirlAt) / Math.max(0.05, 0.97 - it.whirlAt), 0, 1)
        const e = smooth(v)
        const dx = x - cx
        const dy = y - cy
        const r1 = Math.hypot(dx, dy)
        const a1 = Math.atan2(dy, dx)
        const angle = a1 - Math.PI * 2.4 * e
        const radius = r1 * Math.pow(1 - e, 1.15) + Math.sin(Math.PI * e) * it.boost
        x = cx + Math.cos(angle) * radius
        y = cy + Math.sin(angle) * radius * 0.82
        rot += it.spin * Math.PI * e
        scale = 1 - 0.88 * e * e
        flip = it.flips ? Math.cos(it.flips * Math.PI * e) : 1
        alpha = 1 - smooth(clamp((v - 0.72) / 0.28, 0, 1))
      }
      if (alpha <= 0.01) continue

      ctx.save()
      ctx.globalAlpha = alpha
      ctx.translate(x, y)
      ctx.rotate(rot)
      const sx = Math.abs(flip) < 0.04 ? 0.04 * Math.sign(flip || 1) : flip
      ctx.scale(scale * sx, scale)

      if (it.kind === 'glyph') {
        ctx.font = whirl.font
        ctx.fillStyle = colors.raspberry
        ctx.textAlign = 'center'
        ctx.textBaseline = 'alphabetic'
        ctx.fillText(it.char, 0, it.baseline)
      } else {
        const showBack = it.kind === 'back' || flip < 0
        ctx.shadowColor = 'rgba(80,10,40,0.28)'
        ctx.shadowBlur = 3
        ctx.shadowOffsetY = 1
        ctx.fillStyle = colors.cream
        ctx.beginPath()
        ctx.roundRect(-it.w / 2, -it.h / 2, it.w, it.h, Math.min(it.w, it.h) * 0.12)
        ctx.fill()
        ctx.shadowColor = 'transparent'
        if (it.kind !== 'flat') {
          if (showBack) {
            ctx.fillStyle = colors.raspberry
            ctx.fillRect(-it.w * 0.41, -it.h * 0.42, it.w * 0.82, it.h * 0.84)
            ctx.strokeStyle = colors.pink
            ctx.lineWidth = 0.6
            ctx.strokeRect(-it.w * 0.3, -it.h * 0.32, it.w * 0.6, it.h * 0.64)
          } else {
            ctx.fillStyle = isRed(it.suit) ? colors.raspberry : colors.ink
            ctx.font = `${it.w * 0.62}px ${whirl.suitFont}`
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle'
            ctx.fillText(it.suit + TEXT_GLYPH, 0, 0)
          }
        }
      }
      ctx.restore()
    }
  }, [])

  useEffect(() => {
    if (dissolve <= 0) {
      whirlRef.current = null
      whooshedRef.current = false
      cuesRef.current = { deal: false, topple: false }
      setDusting(false)
      draw(0)
      return
    }
    if (!whirlRef.current) {
      whirlRef.current = capture()
      setDusting(true)
    }
    const cues = cuesRef.current
    if (!cues.deal && dissolve > 0.03) {
      cues.deal = true
      cardSounds.deal(24)
    }
    if (!cues.topple && dissolve > 0.35) {
      cues.topple = true
      cardSounds.flick(1.2)
    }
    if (!whooshedRef.current && dissolve > 0.5) {
      whooshedRef.current = true
      cardSounds.whoosh()
    }
    draw(dissolve)
  }, [dissolve, capture, draw])

  const fallenCount = CARDABLE.filter((i) => modes[i] === 'fallen').length
  const anyDealt = modes.some((m) => m !== 'letter')

  return (
    <div ref={layerRef} className="absolute inset-0 z-20" style={{ pointerEvents: dissolve > 0 ? 'none' : 'auto' }}>
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />

      <div className="absolute inset-0" style={{ opacity: dusting ? 0 : 1 }}>
        <div className="flex size-full items-center justify-center px-4">
          <h1 className="sr-only">{"Hi, I'm Kyra"}</h1>
          <div
            aria-hidden="true"
            className="flex select-none flex-wrap justify-center gap-x-[0.32em] font-display text-[clamp(5rem,15vw,15rem)] font-black leading-none text-raspberry"
          >
            {WORDS.map((word, w) => (
              <span key={word} className="flex whitespace-nowrap">
                {SLOTS.map((slot, i) =>
                  slot.word !== w ? null : (
                    <span
                      key={i}
                      ref={(el) => {
                        slotRefs.current[i] = el
                      }}
                      className={`inline-block leading-none transition-opacity duration-150 ${
                        slot.cardable ? 'cursor-pointer' : ''
                      } ${modes[i] === 'letter' ? '' : 'opacity-0'}`}
                      onPointerEnter={(e) => {
                        if (e.pointerType === 'mouse' && !isScrolling()) deal(i)
                      }}
                      onClick={() => deal(i)}
                    >
                      {slot.char}
                    </span>
                  ),
                )}
              </span>
            ))}
          </div>
        </div>

        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {Object.entries(towers).map(([key, tower]) => {
            const i = Number(key)
            const b = tower.box
            return (
              <div key={key}>
                {modes[i] === 'tower' && (
                  <div
                    className="pointer-events-auto absolute cursor-grab touch-none"
                    style={{ left: b.left, top: b.top, width: b.right - b.left, height: b.bottom - b.top }}
                    onPointerMove={() => onTowerMove(i)}
                    onClick={(e) => {
                      const r = e.currentTarget.getBoundingClientRect()
                      knock(i, e.clientX < r.left + r.width / 2 ? 1 : -1, 1)
                    }}
                  />
                )}
                {tower.cards.map((c) => (
                  <div
                    key={c.id}
                    ref={(el) => {
                      if (el) {
                        cardEls.current.set(c.id, el)
                        place(c)
                      } else cardEls.current.delete(c.id)
                    }}
                    className="absolute left-0 top-0 will-change-transform"
                    style={{ width: c.w, height: c.h }}
                  >
                    <div className="animate-card-drop size-full" style={{ animationDelay: `${c.delay}ms` }}>
                      <MiniCard card={c} />
                    </div>
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      </div>

      <div
        className="absolute inset-x-0 bottom-8 flex flex-col items-center gap-3 px-6 text-center text-sm text-raspberry md:text-base"
        style={{ opacity: dusting ? 0 : 1 }}
      >
        {anyDealt && (
          <div className="flex items-center gap-4">
            <span className="tabular-nums" aria-live="polite">
              {allFallen ? 'all down! liftoff...' : `${fallenCount} / ${CARDABLE.length} towers down`}
            </span>
            <button
              type="button"
              onClick={reshuffle}
              className="inline-flex items-center gap-2 rounded-full border border-raspberry/40 px-4 py-2 transition-colors hover:bg-raspberry hover:text-pink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-raspberry"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              rebuild
            </button>
          </div>
        )}
        <button
          type="button"
          onClick={() => setSoundOn(!soundOn)}
          aria-pressed={soundOn}
          className="pointer-events-auto absolute bottom-0 left-6 inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm transition-colors hover:bg-raspberry/10 focus-visible:outline-2 focus-visible:outline-raspberry"
        >
          {soundOn ? <Volume2 className="size-4" aria-hidden="true" /> : <VolumeX className="size-4" aria-hidden="true" />}
          <span>sound {soundOn ? 'on' : 'off'}</span>
        </button>
        <p className="animate-hint-bob text-pretty">
          hover a letter to build a card tower {'\u00B7'} flick or click to knock it down {'\u00B7'} or just scroll
        </p>
      </div>
    </div>
  )
}
