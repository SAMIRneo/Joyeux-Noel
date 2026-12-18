import { clamp, escapeHtml } from '../core/utils.js'
import { getState, subscribe } from '../core/state.js'

export function createMap(stops, onGo) {
  const track = document.querySelector('#map-track')
  const nav = document.querySelector('#minimap')

  track.innerHTML = `
    <div class="map-line" aria-hidden="true"></div>
    <div class="map-progress" id="map-progress" aria-hidden="true"></div>
    ${stops
      .map(
        (stop, i) => `<button class="map-dot" type="button" data-index="${i}"
          aria-label="${escapeHtml(stop.month)}" aria-disabled="true">
          <span class="map-dot-core"></span>
          <span class="map-dot-label">${escapeHtml(stop.month)}</span>
        </button>`
      )
      .join('')}`

  const dots = Array.from(track.querySelectorAll('.map-dot'))
  const progressBar = track.querySelector('#map-progress')

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      if (dot.getAttribute('aria-disabled') === 'true') return
      onGo(Number(dot.dataset.index))
    })
  })

  function refresh() {
    const state = getState()
    dots.forEach((dot, i) => {
      const visited = state.visited.has(stops[i].id)
      const unlocked = visited || i === 0
      dot.classList.toggle('is-visited', visited)
      dot.classList.toggle('is-missing', !state.hearts.has(stops[i].id))
      dot.setAttribute('aria-disabled', unlocked ? 'false' : 'true')
      dot.setAttribute('aria-label', `${stops[i].month}${visited ? ' — visité' : ''}${state.hearts.has(stops[i].id) ? '' : ' — cœur non trouvé'}`)
    })
  }

  function setActive(progress) {
    const p = clamp(progress) * (stops.length - 1)
    progressBar.style.height = `${p / (stops.length - 1) * 100}%`
    dots.forEach((dot, i) => dot.classList.toggle('is-current', Math.abs(i - p) < 0.5))
  }

  subscribe((type) => {
    if (type === 'visit' || type === 'heart' || type === 'reset') refresh()
  })
  refresh()

  return { refresh, setActive, element: nav }
}
