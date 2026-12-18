// Petites notes douces jouées par le navigateur, sans fichier audio externe.
// Le son reste coupé jusqu'au premier geste de l'utilisateur.

let ctx = null
let enabled = true

function context() {
  if (!ctx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext
    if (!AudioContext) return null
    ctx = new AudioContext()
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function note(freq, when = 0, duration = 0.35, gain = 0.05, type = 'sine') {
  if (!enabled) return
  const ac = context()
  if (!ac) return
  const t = ac.currentTime + when
  const osc = ac.createOscillator()
  const vol = ac.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t)
  vol.gain.setValueAtTime(0.0001, t)
  vol.gain.exponentialRampToValueAtTime(gain, t + 0.02)
  vol.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  osc.connect(vol).connect(ac.destination)
  osc.start(t)
  osc.stop(t + duration + 0.02)
}

export const sound = {
  tap() { note(740, 0, 0.16, 0.035); note(980, 0.05, 0.18, 0.022) },
  pop() { note(523.25, 0, 0.22, 0.04); note(659.25, 0.08, 0.26, 0.03) },
  wrong() { note(330, 0, 0.18, 0.04); note(262, 0.11, 0.3, 0.035) },
  open() {
    ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => note(f, i * 0.09, 0.4, 0.035))
  },
  sparkle() {
    ;[880, 1174.66, 1567.98].forEach((f, i) => note(f, i * 0.06, 0.3, 0.022))
  },
  setEnabled(value) { enabled = value; if (value) context() },
  isEnabled() { return enabled }
}
