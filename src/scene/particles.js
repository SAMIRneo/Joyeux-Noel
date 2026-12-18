import { reducedMotion } from '../core/utils.js'

const isMobile = () => window.innerWidth < 760
const MAX = () => (isMobile() ? 60 : 120)

function random(a, b) {
  return a + Math.random() * (b - a)
}

export class Particles {
  constructor(canvas) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d', { alpha: true })
    this.items = []
    this.type = 'snow'
    this.paused = reducedMotion()
    this.w = 0
    this.h = 0
    this.dpr = 1
    this.resize()
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.w = window.innerWidth
    this.h = window.innerHeight
    this.canvas.width = Math.round(this.w * this.dpr)
    this.canvas.height = Math.round(this.h * this.dpr)
    this.canvas.style.width = `${this.w}px`
    this.canvas.style.height = `${this.h}px`
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
  }

  setPaused(value) {
    this.paused = Boolean(value)
    if (this.paused) this.clear()
  }

  clear() {
    this.ctx.clearRect(0, 0, this.w, this.h)
  }

  setType(type) {
    if (!type || type === this.type) return
    this.type = type
    for (const item of this.items) item.dead = true
  }

  spawn(type, initial = false) {
    const common = {
      x: random(-20, this.w + 20),
      y: initial ? random(-this.h * 0.2, this.h) : random(-80, -10),
      life: random(0, Math.PI * 2),
      speed: random(0.6, 1.4),
      size: random(1.5, 4),
      dead: false,
      type
    }
    switch (type) {
      case 'leaf':
        return { ...common, vy: random(0.22, 0.55), vx: random(0.15, 0.5), rot: random(0, 6.28), spin: random(-0.02, 0.02) }
      case 'snow':
        return { ...common, vy: random(0.15, 0.45), vx: random(-0.15, 0.15), size: random(1, 3.4) }
      case 'petal':
        return { ...common, vy: random(0.18, 0.4), vx: random(-0.25, 0.25), size: random(2, 5) }
      case 'rain':
        return { ...common, vy: random(5, 9), vx: random(-0.4, -0.1), size: random(6, 14), opacity: 0.24 }
      case 'firefly':
        return { ...common, y: random(this.h * 0.25, this.h), vy: random(-0.08, 0.08), vx: random(-0.2, 0.2), size: random(1, 2.6), life: random(0, 6.28) }
      case 'confetti':
        return { ...common, y: random(-this.h * 0.5, 0), vy: random(1.6, 4.2), vx: random(-0.8, 0.8), size: random(3, 7), rot: random(0, 6.28), spin: random(-0.1, 0.1) }
      default:
        return { ...common, vy: 0.3, vx: 0 }
    }
  }

  burstConfetti(count = 90) {
    if (this.paused) return
    const add = Math.min(count, MAX() * 2)
    for (let i = 0; i < add; i++) {
      const p = this.spawn('confetti')
      p.y = random(-this.h * 0.6, -10)
      this.items.push(p)
    }
  }

  frame(dt = 1) {
    if (this.paused) return
    const target = MAX()
    const active = this.items.filter((p) => !p.dead).length
    if (active < target) {
      const need = Math.min(3, target - active)
      for (let i = 0; i < need; i++) this.items.push(this.spawn(this.type, true))
    }

    this.clear()
    const ctx = this.ctx
    for (const p of this.items) {
      p.life += 0.016 * dt
      if (p.type === 'firefly') {
        p.x += (p.vx + Math.sin(p.life) * 0.35) * dt
        p.y += (p.vy + Math.cos(p.life * 0.7) * 0.25) * dt
      } else {
        p.x += p.vx * dt
        p.y += p.vy * dt
        if (p.type === 'leaf') p.x += Math.sin(p.life * 1.6) * 0.5 * dt
        if (p.rot !== undefined) p.rot += p.spin * dt
      }

      if (p.y > this.h + 30 || p.x < -60 || p.x > this.w + 60) {
        p.dead = true
        continue
      }

      const alpha = p.opacity ?? (p.type === 'firefly' ? 0.35 + 0.65 * Math.abs(Math.sin(p.life * 1.4)) : 0.65)
      ctx.save()
      ctx.translate(p.x, p.y)
      if (p.rot) ctx.rotate(p.rot)

      if (p.type === 'rain') {
        ctx.strokeStyle = `rgba(235,245,255,${alpha})`
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.lineTo(0, p.size)
        ctx.stroke()
      } else if (p.type === 'firefly') {
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size * 7)
        g.addColorStop(0, `rgba(255,238,166,${alpha})`)
        g.addColorStop(1, 'rgba(255,238,166,0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(0, 0, p.size * 7, 0, Math.PI * 2)
        ctx.fill()
      } else if (p.type === 'confetti') {
        ctx.fillStyle = p.rot > 3 ? `rgba(255,220,150,${alpha})` : `rgba(255,250,235,${alpha})`
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66)
      } else {
        const fill =
          p.type === 'petal'
            ? `rgba(255,205,220,${alpha})`
            : p.type === 'leaf'
              ? `rgba(214,150,86,${alpha})`
              : `rgba(245,250,255,${alpha})`
        ctx.fillStyle = fill
        ctx.beginPath()
        ctx.ellipse(0, 0, p.size, p.size * (p.type === 'snow' ? 1 : 0.55), 0, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
    }
    this.items = this.items.filter((p) => !p.dead).slice(-MAX() * 2)
  }
}
