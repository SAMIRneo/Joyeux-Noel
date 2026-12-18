import { clamp, lerp, smooth } from '../core/utils.js'
import { applyPalette, paletteAt, particleTypeAt } from './seasons.js'
import { createDecor } from './decor.js'
import { createThread } from './thread.js'
import { createWalkers } from './walkers.js'
import { Particles } from './particles.js'

const threadValue = (name) => (name === 'apart' ? 1 : 0)

export function createWorld(stops) {
  const root = document.querySelector('#world')
  const stack = document.createElement('div')
  stack.className = 'decor-stack'
  // Le ciel reste au fond ; décor et photos se peignent par-dessus.
  root.insertBefore(stack, root.querySelector('.mist'))

  const thread = createThread()
  const walkers = createWalkers()
  root.appendChild(thread.el)
  root.appendChild(walkers.el)

  const canvas = document.querySelector('#particles')
  const particles = new Particles(canvas)

  const cache = new Map()
  let lastIndex = -1

  function decorAt(index) {
    if (index < 0 || index >= stops.length) return null
    if (!cache.has(index)) {
      const el = createDecor(stops[index].decor)

      // Une photo de fond réelle remplace le décor dessiné dès qu'elle existe.
      const photo = document.createElement('div')
      photo.className = 'decor-photo'
      const img = document.createElement('img')
      img.src = `img/fonds/${stops[index].id}.webp`
      img.alt = ''
      img.loading = 'lazy'
      img.decoding = 'async'
      img.addEventListener('load', () => el.classList.add('has-photo'), { once: true })
      img.addEventListener('error', () => photo.remove(), { once: true })
      photo.appendChild(img)
      el.appendChild(photo)

      cache.set(index, el)
      stack.appendChild(el)
    }
    return cache.get(index)
  }

  function prune(index) {
    for (const [key, el] of cache) {
      if (Math.abs(key - index) > 2) {
        el.remove()
        cache.delete(key)
      }
    }
  }

  function update(progress, dt = 1, contentIndex = null) {
    const scaled = clamp(progress) * (stops.length - 1)
    const i = Math.min(stops.length - 2, Math.floor(scaled))
    const raw = scaled - Math.floor(scaled)
    const t = smooth(raw)

    if (i !== lastIndex) {
      lastIndex = i
      prune(i)
    }

    const current = decorAt(i)
    const next = decorAt(i + 1)
    if (current) current.style.opacity = String(1 - t)
    if (next) next.style.opacity = String(t)

    const palette = paletteAt(progress, stops)
    applyPalette(document.documentElement, palette)

    const from = stops[i].thread
    const to = stops[i + 1]?.thread || from
    const split = lerp(threadValue(from), threadValue(to), t)
    thread.update(split, progress)
    const walkerIndex = contentIndex == null ? i : contentIndex
    const walking = contentIndex != null && Math.abs(progress * (stops.length - 1) - contentIndex) > 0.08
    walkers.update(progress, split, stops[walkerIndex].id, walkerIndex, walking)

    particles.setType(particleTypeAt(progress, stops))
    particles.frame(dt)

    return { palette, split, index: i, fraction: raw }
  }

  return {
    root,
    update,
    particles,
    resize() {
      particles.resize()
    },
    setPaused(value) {
      particles.setPaused(value)
      root.classList.toggle('is-paused', Boolean(value))
    }
  }
}
