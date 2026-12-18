import { escapeHtml } from '../core/utils.js'
import { sound } from './audio.js'

export function createHeartsGallery({ stops, manifest, lightbox }) {
  const overlay = document.querySelector('#hearts-modal')
  const grid = document.querySelector('#hearts-grid')
  const closeButtons = () => Array.from(overlay.querySelectorAll('.hearts-close'))
  let built = false
  let previousFocus = null
  let open = false

  function build() {
    if (built) return
    built = true
    const items = []
    stops.forEach((stop, stopIndex) => {
      stop.photos.forEach((photo, photoIndex) => {
        const entry = manifest?.[stop.id]?.[photo.file]
        if (entry?.thumb) items.push({ stopIndex, photoIndex, photo, entry })
      })
    })

    const shuffled = items.slice().sort(() => Math.random() - 0.5)
    const total = Math.max(72, items.length * 2)
    grid.innerHTML = Array.from({ length: total }, (_, i) => {
      const item = shuffled[i % shuffled.length]
      const x = Math.min(93, (i * 37 + Math.random() * 10) % 100)
      const delay = -(Math.random() * 18).toFixed(2)
      const dur = (9 + Math.random() * 9).toFixed(2)
      const size = Math.round(58 + Math.random() * 72)
      const drift = Math.round((Math.random() - 0.5) * 140)
      const rot = Math.round((Math.random() - 0.5) * 50)
      return `
        <button class="heart-photo" type="button"
          style="--i:${i};--x:${x.toFixed(1)}%;--delay:${delay}s;--dur:${dur}s;--size:${size}px;--drift:${drift}px;--rot:${rot}deg"
          data-stop="${item.stopIndex}" data-photo="${item.photoIndex}"
          aria-label="Voir la photo : ${escapeHtml(item.photo.alt || 'un souvenir')}">
          <img src="${escapeHtml(item.entry.thumb)}" alt="" loading="lazy" decoding="async" />
        </button>`
    }).join('')

    // Sur tactile, on gèle le cœur dès le doigt posé : sinon il bouge sous le doigt.
    grid.addEventListener('pointerdown', (event) => {
      const btn = event.target.closest('.heart-photo')
      if (btn) btn.style.animationPlayState = 'paused'
    })
    grid.addEventListener('pointerup', (event) => {
      const btn = event.target.closest('.heart-photo')
      if (btn) setTimeout(() => { btn.style.animationPlayState = '' }, 80)
    })
    grid.addEventListener('pointercancel', (event) => {
      const btn = event.target.closest('.heart-photo')
      if (btn) btn.style.animationPlayState = ''
    })

    grid.addEventListener('click', (event) => {
      const btn = event.target.closest('.heart-photo')
      if (!btn) return
      const stop = stops[Number(btn.dataset.stop)]
      if (!stop) return
      close()
      lightbox.show(stop, Number(btn.dataset.photo))
    })
  }

  function show() {
    build()
    previousFocus = document.activeElement
    overlay.hidden = false
    document.body.classList.add('overlay-open')
    open = true
    sound.sparkle()
    closeButtons()[0]?.focus({ preventScroll: true })
  }

  function close() {
    if (!open) return
    open = false
    overlay.hidden = true
    document.body.classList.remove('overlay-open')
    if (previousFocus?.focus) previousFocus.focus()
  }

  closeButtons().forEach((btn) => btn.addEventListener('click', close))
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) close()
  })
  document.addEventListener('keydown', (event) => {
    if (open && event.key === 'Escape') close()
  })

  return { show, close, isOpen: () => open }
}
