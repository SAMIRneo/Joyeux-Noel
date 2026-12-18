import { asset } from './utils.js'

const SEASON_CUTOFF = {
  autumn: 430,
  winter: 320,
  spring: 640,
  summer: 780
}

let started = false
let ctx = null
let master = null
let filter = null
let oscillators = []
let timer = null
let fileElement = null
let soundOn = true

function makeGenerated() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext
  if (!AudioCtx) return false
  ctx = new AudioCtx()

  master = ctx.createGain()
  master.gain.value = 0.0001
  master.connect(ctx.destination)

  filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = SEASON_CUTOFF.autumn
  filter.Q.value = 0.5
  filter.connect(master)

  const base = [110, 164.81, 220, 329.63]
  oscillators = base.map((freq, i) => {
    const osc = ctx.createOscillator()
    osc.type = i === 0 ? 'sine' : 'triangle'
    osc.frequency.value = freq
    osc.detune.value = i % 2 === 0 ? -4 : 5
    const gain = ctx.createGain()
    gain.gain.value = i === 0 ? 0.13 : 0.035
    osc.connect(gain).connect(filter)
    osc.start()
    return osc
  })

  const lfo = ctx.createOscillator()
  lfo.frequency.value = 0.045
  const lfoGain = ctx.createGain()
  lfoGain.gain.value = 70
  lfo.connect(lfoGain).connect(filter.frequency)
  lfo.start()

  const notes = [440, 493.88, 587.33, 659.25, 783.99]
  timer = window.setInterval(() => {
    if (!ctx || ctx.state !== 'running' || !soundOn) return
    const freq = notes[Math.floor(Math.random() * notes.length)]
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    const now = ctx.currentTime
    osc.type = 'sine'
    osc.frequency.value = freq
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.06, now + 0.04)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4)
    osc.connect(gain).connect(filter)
    osc.start(now)
    osc.stop(now + 2.5)
  }, 7000)

  return true
}

async function tryFile(url) {
  const el = new Audio()
  el.loop = true
  el.preload = 'auto'
  el.src = url
  const ok = await new Promise((resolve) => {
    let done = false
    const finish = (value) => {
      if (done) return
      done = true
      resolve(value)
    }
    el.addEventListener('loadedmetadata', () => finish(true), { once: true })
    el.addEventListener('error', () => finish(false), { once: true })
    window.setTimeout(() => finish(false), 2500)
  })
  if (!ok) {
    el.removeAttribute('src')
    return false
  }
  el.volume = 0
  fileElement = el
  return true
}

export async function startAudio(initialSoundOn = true) {
  if (started) return
  started = true
  soundOn = initialSoundOn

  let usedFile = false
  try {
    usedFile = await tryFile(asset('audio/ambiance.mp3'))
  } catch {
    usedFile = false
  }
  if (!usedFile) makeGenerated()

  applySound(soundOn)
}

export function applySound(on) {
  soundOn = Boolean(on)
  if (fileElement) {
    const target = soundOn ? 0.16 : 0
    const step = () => {
      const next = fileElement.volume + (target - fileElement.volume) * 0.18
      fileElement.volume = Math.abs(target - next) < 0.005 ? target : next
      if (fileElement.volume !== target) window.requestAnimationFrame(step)
    }
    if (soundOn && fileElement.paused) fileElement.play().catch(() => {})
    step()
    return
  }
  if (!ctx || !master) return
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  master.gain.cancelScheduledValues(ctx.currentTime)
  master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), ctx.currentTime)
  master.gain.exponentialRampToValueAtTime(soundOn ? 0.13 : 0.0001, ctx.currentTime + 0.5)
}

export function setSeason(season) {
  if (!ctx || !filter || !SEASON_CUTOFF[season]) return
  filter.frequency.setTargetAtTime(SEASON_CUTOFF[season], ctx.currentTime, 1.6)
}

export function disposeAudio() {
  if (timer) window.clearInterval(timer)
  oscillators.forEach((osc) => {
    try {
      osc.stop()
    } catch {
      /* déjà arrêté */
    }
  })
  if (ctx) ctx.close().catch(() => {})
  ctx = null
}
