import { getState } from '../core/state.js'

export function createHeart(stops, onCollect, getIndex) {
  const root = document.querySelector('#world')
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = 'floating-heart'
  btn.setAttribute('aria-label', 'Collecter un cœur')
  btn.innerHTML = `<span class="heart-shape" aria-hidden="true"></span><span class="heart-glow" aria-hidden="true"></span>`
  root.appendChild(btn)

  let current = -1
  let timer = null

  function clearTimer() {
    if (timer) window.clearTimeout(timer)
    timer = null
  }

  function hide() {
    clearTimer()
    btn.classList.remove('is-visible', 'is-pulsing')
    btn.setAttribute('aria-hidden', 'true')
    btn.tabIndex = -1
  }

  function setActive(index) {
    clearTimer()
    if (index === current) return
    current = index
    const stop = stops[index]
    if (!stop) return hide()

    if (getState().hearts.has(stop.id)) return hide()

    btn.style.left = `${stop.heart.x * 100}%`
    btn.style.top = `${stop.heart.y * 100}%`
    btn.setAttribute('aria-label', `Collecter le cœur de ${stop.month}`)
    btn.setAttribute('aria-hidden', 'false')
    btn.tabIndex = 0
    btn.classList.add('is-visible')
    btn.classList.remove('is-pulsing', 'is-collected')
    timer = window.setTimeout(() => {
      if (!btn.classList.contains('is-collected')) btn.classList.add('is-pulsing')
    }, 8000)
  }

  function collect(index) {
    const stop = stops[index]
    if (!stop || getState().hearts.has(stop.id)) return false
    btn.classList.add('is-collected')
    btn.classList.remove('is-pulsing')
    onCollect(stop.id, index)
    window.setTimeout(() => hide(), 520)
    return true
  }

  // On relit la position au moment du tap : le cœur collecté est toujours
  // celui du mois réellement visible, même si les animations sont en retard.
  btn.addEventListener('click', () => collect(getIndex ? getIndex() : current))

  return { setActive, collect, hide, refresh: () => setActive(-1) }
}
