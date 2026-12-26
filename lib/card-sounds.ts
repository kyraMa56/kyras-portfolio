'use client'

let ctx: AudioContext | null = null
let noise: AudioBuffer | null = null
let enabled = true
let tapWindow = 0
let tapsInWindow = 0
const listeners = new Set<(on: boolean) => void>()

if (typeof window !== 'undefined') {
  enabled = window.localStorage.getItem('kyra-sound') !== 'off'
}

export function unlockAudio() {
  if (typeof window === 'undefined') return
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AC) return
    ctx = new AC()
  }
  if (ctx.state === 'suspended') void ctx.resume()
}

export const isSoundOn = () => enabled

export function setSoundOn(on: boolean) {
  enabled = on
  window.localStorage.setItem('kyra-sound', on ? 'on' : 'off')
  if (on) unlockAudio()
  listeners.forEach((fn) => fn(on))
}

export function onSoundChange(fn: (on: boolean) => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

function ready() {
  if (!enabled || !ctx || ctx.state !== 'running') return null
  if (!noise) {
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  return ctx
}

type Burst = { at: number; dur: number; freq: number; q: number; gain: number; sweepTo?: number; attack?: number }

function burst(c: AudioContext, { at, dur, freq, q, gain, sweepTo, attack = 0.002 }: Burst) {
  const src = c.createBufferSource()
  src.buffer = noise
  src.playbackRate.value = 0.8 + Math.random() * 0.4
  const filter = c.createBiquadFilter()
  filter.type = 'bandpass'
  filter.Q.value = q
  filter.frequency.setValueAtTime(freq, at)
  if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, at + dur)
  const amp = c.createGain()
  amp.gain.setValueAtTime(0.0001, at)
  amp.gain.exponentialRampToValueAtTime(gain, at + attack)
  amp.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  src.connect(filter).connect(amp).connect(c.destination)
  src.start(at, Math.random() * 0.5, dur + 0.05)
}

export const cardSounds = {
  deal(count: number) {
    const c = ready()
    if (!c) return
    const t = c.currentTime
    for (let i = 0; i < count; i++) {
      burst(c, { at: t + i * 0.028 + Math.random() * 0.008, dur: 0.03, freq: 2600 + Math.random() * 1800, q: 1.4, gain: 0.09 })
    }
  },
  flick(power: number) {
    const c = ready()
    if (!c) return
    const t = c.currentTime
    burst(c, { at: t, dur: 0.22, freq: 700, sweepTo: 3200, q: 0.8, gain: 0.12 * Math.min(1.3, power), attack: 0.03 })
    for (let i = 0; i < 6; i++) {
      burst(c, { at: t + 0.02 + i * 0.018, dur: 0.025, freq: 3000 + Math.random() * 1500, q: 1.6, gain: 0.07 })
    }
  },
  tap(intensity: number) {
    const c = ready()
    if (!c) return
    const now = performance.now()
    if (now - tapWindow > 40) {
      tapWindow = now
      tapsInWindow = 0
    }
    if (++tapsInWindow > 3) return
    const v = Math.min(1, Math.max(0.05, intensity))
    burst(c, { at: c.currentTime, dur: 0.035 + v * 0.03, freq: 1400 + Math.random() * 1600, q: 0.9, gain: 0.04 + v * 0.2 })
  },
  whoosh() {
    const c = ready()
    if (!c) return
    const t = c.currentTime
    burst(c, { at: t, dur: 1.4, freq: 300, sweepTo: 2400, q: 1.2, gain: 0.14, attack: 0.5 })
    for (let i = 0; i < 18; i++) {
      burst(c, { at: t + 0.1 + i * 0.05 + Math.random() * 0.03, dur: 0.03, freq: 2400 + Math.random() * 2400, q: 1.5, gain: 0.05 })
    }
  },
}
