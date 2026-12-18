// Neige douce, cœurs flottants, étincelles et petites explosions de joie.
// Tout est dessiné sur un seul canvas, derrière le contenu.

const COLORS = ['#FF9EBE', '#FF6B9D', '#FFD6E7', '#FFD93D', '#A8E6CF', '#FFFFFF']

const MODES = {
  code: { snow: 46, heart: 8, spark: 10, petal: 0 },
  home: { snow: 14, heart: 15, spark: 14, petal: 0 },
  flowers: { snow: 8, heart: 10, spark: 10, petal: 22 },
  memories: { snow: 10, heart: 8, spark: 14, petal: 0 },
  letters: { snow: 12, heart: 14, spark: 10, petal: 0 },
  recap: { snow: 54, heart: 10, spark: 16, petal: 0 },
  final: { snow: 26, heart: 18, spark: 20, petal: 8 }
}

export function createEffects(canvas) {
  const ctx = canvas.getContext('2d')
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let width = 0
  let height = 0
  let dpr = 1
  let particles = []
  let mode = 'code'
  let running = true
  let lastTrail = 0

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1)
    width = window.innerWidth
    height = window.innerHeight
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  function spawn(type, fromTop = true) {
    const size = type === 'snow' ? 1.4 + Math.random() * 3.2
      : type === 'heart' ? 7 + Math.random() * 9
        : type === 'petal' ? 5 + Math.random() * 7
          : 1.5 + Math.random() * 2.5

    return {
      type,
      x: Math.random() * width,
      y: fromTop ? -20 - Math.random() * height : Math.random() * height,
      r: size,
      vy: type === 'snow' ? 0.28 + Math.random() * 0.65
        : type === 'heart' ? -(0.22 + Math.random() * 0.45)
          : type === 'petal' ? 0.35 + Math.random() * 0.6
            : -(0.12 + Math.random() * 0.3),
      vx: (Math.random() - 0.5) * (type === 'snow' ? 0.35 : 0.5),
      sway: 0.4 + Math.random() * 1.2,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.02,
      alpha: type === 'snow' ? 0.35 + Math.random() * 0.5 : 0.32 + Math.random() * 0.5,
      color: type === 'heart' || type === 'petal' ? COLORS[Math.floor(Math.random() * 4)] : '#FFFFFF',
      life: 1,
      decay: 0,
      gravity: 0
    }
  }

  function fill(target) {
    const cfg = MODES[mode] || MODES.home
    const wanted = reduced ? Math.round((cfg[target] || 0) * 0.25) : (cfg[target] || 0)
    const current = particles.filter((p) => p.type === target && p.decay === 0)
    if (current.length < wanted) {
      for (let i = current.length; i < wanted; i++) particles.push(spawn(target, false))
    } else if (current.length > wanted) {
      let excess = current.length - wanted
      particles = particles.filter((p) => {
        if (excess > 0 && p.type === target && p.decay === 0) {
          excess--
          return false
        }
        return true
      })
    }
  }

  function setMode(next) {
    mode = next
    fill('snow')
    fill('heart')
    fill('spark')
    fill('petal')
  }

  function drawHeart(x, y, r, rot, color, alpha) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(rot)
    ctx.scale(r / 10, r / 10)
    ctx.globalAlpha = alpha
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(0, 4)
    ctx.bezierCurveTo(-13, -5, -9, -14, 0, -7)
    ctx.bezierCurveTo(9, -14, 13, -5, 0, 4)
    ctx.fill()
    ctx.restore()
  }

  function drawSpark(x, y, r, rot, alpha, color) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(rot)
    ctx.globalAlpha = alpha
    ctx.fillStyle = color
    ctx.beginPath()
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2
      const dx = Math.cos(a) * r * 2.4
      const dy = Math.sin(a) * r * 2.4
      ctx.lineTo(dx, dy)
      ctx.lineTo(Math.cos(a + Math.PI / 4) * r * 0.55, Math.sin(a + Math.PI / 4) * r * 0.55)
    }
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }

  function drawPetal(x, y, r, rot, alpha, color) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(rot)
    ctx.globalAlpha = alpha
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.ellipse(0, 0, r, r * 0.55, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  function burst(x, y, kind = 'heart', count = 26) {
    if (reduced) count = Math.min(count, 8)
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4
      const speed = 1.6 + Math.random() * 4.2
      particles.push({
        type: kind,
        x, y,
        r: kind === 'confetti' ? 4 + Math.random() * 5 : 7 + Math.random() * 8,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed - 1.4,
        sway: 0,
        phase: 0,
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.18,
        alpha: 1,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        life: 1,
        decay: 0.008 + Math.random() * 0.01,
        gravity: 0.07 + Math.random() * 0.05
      })
    }
  }

  function draw(now) {
    if (!running) return
    ctx.clearRect(0, 0, width, height)

    for (const p of particles) {
      p.phase += 0.01
      p.x += p.vx + Math.sin(p.phase) * p.sway * 0.35
      p.y += p.vy
      p.rot += p.spin
      if (p.gravity) {
        p.vy += p.gravity
        p.vx *= 0.99
      }
      if (p.decay) {
        p.life -= p.decay
        p.alpha = Math.max(0, p.life)
      }

      if (p.type === 'heart' || p.type === 'confetti') {
        if (p.type === 'confetti') {
          ctx.save()
          ctx.translate(p.x, p.y)
          ctx.rotate(p.rot)
          ctx.globalAlpha = Math.max(0, p.life)
          ctx.fillStyle = p.color
          ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 0.7)
          ctx.restore()
        } else {
          drawHeart(p.x, p.y, p.r, p.rot, p.color, Math.max(0, p.life))
        }
      } else if (p.type === 'petal') {
        drawPetal(p.x, p.y, p.r, p.rot, p.alpha, p.color)
      } else if (p.type === 'spark') {
        drawSpark(p.x, p.y, p.r, p.rot, p.alpha * (0.6 + 0.4 * Math.sin(p.phase * 2.2)), '#FFD93D')
      } else {
        ctx.globalAlpha = p.alpha
        ctx.fillStyle = '#FFFFFF'
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
        if (p.r > 2.6) {
          ctx.globalAlpha = p.alpha * 0.5
          drawSpark(p.x, p.y, p.r * 0.9, p.rot, p.alpha * 0.7, '#FFFFFF')
        }
      }

      const out = p.y > height + 30 || p.y < -60 || p.x < -60 || p.x > width + 60 || p.life <= 0
      const settled = p.decay === 0 && ((p.vy > 0 && p.y > height + 30) || (p.vy < 0 && p.y < -40))
      if (out || settled) {
        const index = particles.indexOf(p)
        if (index >= 0) particles.splice(index, 1)
        if (p.decay === 0) particles.push(spawn(p.type, p.vy > 0))
      }
    }
    ctx.globalAlpha = 1
    requestAnimationFrame(draw)
  }

  function onPointerMove(event) {
    if (reduced) return
    const now = performance.now()
    if (now - lastTrail < 55) return
    lastTrail = now
    if (Math.random() < 0.45) {
      const p = spawn('heart', false)
      p.x = event.clientX + (Math.random() - 0.5) * 16
      p.y = event.clientY + (Math.random() - 0.5) * 16
      p.r = 4 + Math.random() * 5
      p.alpha = 0.55
      p.vx *= 0.3
      p.vy = -0.6 - Math.random() * 0.6
      particles.push(p)
    }
  }

  resize()
  setMode('code')
  window.addEventListener('resize', resize)
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  document.addEventListener('visibilitychange', () => {
    running = !document.hidden
    if (running) requestAnimationFrame(draw)
  })
  requestAnimationFrame(draw)

  return { setMode, burst, resize }
}
