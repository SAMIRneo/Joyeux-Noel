import { escapeHtml } from '../core/utils.js'

export function createLightbox(manifest) {
  const overlay = document.querySelector('#lightbox')
  const stage = document.querySelector('#lb-stage')
  const counter = document.querySelector('#lb-counter')
  const closeBtn = document.querySelector('#lb-close')
  const prevBtn = document.querySelector('#lb-prev')
  const nextBtn = document.querySelector('#lb-next')

  let group = []
  let index = 0
  let previousFocus = null
  let open = false
  let pointerStart = null

  function render() {
    if (!group.length) return
    const photo = group[index]
    const key = photo.file
    const entry = manifest?.[photoGroupId]?.[key]
    const src = entry?.full || entry?.thumb || ''
    stage.innerHTML = src
      ? `<img class="lb-image" src="${escapeHtml(src)}" alt="${escapeHtml(photo.alt || '')}" draggable="false" />`
      : `<p class="lb-missing">Cette photo sera ajoutée bientôt.</p>`
    counter.textContent = `${index + 1} / ${group.length}`
    prevBtn.hidden = group.length < 2
    nextBtn.hidden = group.length < 2
  }

  let photoGroupId = ''

  function step(delta) {
    if (group.length < 2) return
    index = (index + delta + group.length) % group.length
    render()
    preload((index + delta + group.length) % group.length)
  }

  function preload(target) {
    const entry = manifest?.[photoGroupId]?.[group[target]?.file]
    if (!entry?.full) return
    const img = new Image()
    img.src = entry.full
  }

  function onKey(event) {
    if (!open) return
    if (event.key === 'Escape') {
      event.preventDefault()
      close()
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      step(1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      step(-1)
    } else if (event.key === 'Tab') {
      const focusables = [closeBtn, prevBtn, nextBtn].filter((el) => !el.hidden)
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
  }

  function onPointerDown(event) {
    if (!open || event.target.closest('button')) return
    pointerStart = { x: event.clientX, y: event.clientY }
  }

  function onPointerUp(event) {
    if (!open) return
    // Un appui sur les boutons (fermer / flèches) ne doit pas être pris
    // pour un tap sur le fond, sinon la navigation ferme la galerie sur mobile.
    if (event.target.closest('button')) {
      pointerStart = null
      return
    }
    if (!pointerStart) return
    const dx = event.clientX - pointerStart.x
    const dy = event.clientY - pointerStart.y
    pointerStart = null
    if (Math.abs(dy) > 80 && Math.abs(dy) > Math.abs(dx)) {
      close()
    } else if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      step(dx < 0 ? 1 : -1)
    } else if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
      close()
    }
  }

  function show(stop, clickedIndex) {
    const clicked = stop.photos[clickedIndex]
    photoGroupId = stop.id
    group = clicked?.pair
      ? stop.photos.filter((p) => p.pair === clicked.pair)
      : stop.photos
    index = Math.max(0, group.findIndex((p) => p === clicked))
    previousFocus = document.activeElement
    open = true
    overlay.hidden = false
    document.body.classList.add('overlay-open')
    render()
    closeBtn.focus()
  }

  function close() {
    if (!open) return
    open = false
    overlay.hidden = true
    document.body.classList.remove('overlay-open')
    stage.innerHTML = ''
    if (previousFocus?.focus) previousFocus.focus()
  }

  closeBtn.addEventListener('click', close)
  prevBtn.addEventListener('click', () => step(-1))
  nextBtn.addEventListener('click', () => step(1))
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) close()
  })
  overlay.addEventListener('pointerdown', onPointerDown)
  overlay.addEventListener('pointerup', onPointerUp)
  overlay.addEventListener('pointercancel', () => {
    pointerStart = null
  })
  document.addEventListener('keydown', onKey)

  return { show, close, isOpen: () => open }
}
