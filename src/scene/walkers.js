import { clamp, smooth } from '../core/utils.js'

const figure = (id) => `
  <g class="walker" id="${id}">
    <ellipse cx="0" cy="0" rx="13" ry="28" fill="var(--walker)" opacity=".92"/>
    <circle cx="0" cy="-34" r="9" fill="var(--walker)"/>
    <path d="M-7 22 L-11 58 M7 22 L11 58" stroke="var(--walker)" stroke-width="7" stroke-linecap="round"/>
    <path d="M-11 -8 L-19 18 M11 -8 L19 18" stroke="var(--walker)" stroke-width="6" stroke-linecap="round"/>
  </g>`

export function createWalkers() {
  const el = document.createElement('div')
  el.className = 'walkers-layer'
  el.innerHTML = `
    <svg class="walkers-svg" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <filter id="walker-soft"><feGaussianBlur stdDeviation="1.4"/></filter>
      </defs>
      <g filter="url(#walker-soft)">
        <path id="holding-hands" d="M-20 -8 L20 -8" fill="none" stroke="var(--walker)" stroke-width="5" stroke-linecap="round"/>
        ${figure('walker-a')}
        ${figure('walker-b')}
      </g>
    </svg>
    <div class="walker-photo" aria-hidden="true"><img alt="" decoding="async" /></div>`

  const svg = el.querySelector('.walkers-svg')
  const photo = el.querySelector('.walker-photo')
  const img = photo.querySelector('img')
  const a = el.querySelector('#walker-a')
  const b = el.querySelector('#walker-b')
  const hands = el.querySelector('#holding-hands')
  let currentSrc = null

  img.addEventListener('load', () => {
    photo.classList.add('is-visible')
    svg.classList.add('is-hidden')
  })
  img.addEventListener('error', () => {
    photo.classList.remove('is-visible')
    svg.classList.remove('is-hidden')
  })

  return {
    el,
    update(progress, split, stopId, index = 0, walking = false) {
      const s = smooth(clamp(split))
      const drift = Math.sin(progress * Math.PI * 2) * 22
      const bob = Math.sin(progress * Math.PI * 26) * 2
      const gap = 20 + s * 54
      const ay = 456 + bob - s * 22
      const by = 456 - bob + s * 22
      a.setAttribute('transform', `translate(${500 + drift - gap} ${ay}) rotate(${s * -4})`)
      b.setAttribute('transform', `translate(${500 + drift + gap} ${by}) rotate(${s * 4})`)
      hands.setAttribute('d', `M${500 + drift - gap + 16} ${ay - 8} L${500 + drift + gap - 16} ${by - 8}`)
      hands.setAttribute('opacity', String(1 - s * 0.45))

      if (stopId) {
        const src = walking
          ? 'img/silhouettes/walk.webp'
          : `img/silhouettes/${stopId}.webp`
        if (src !== currentSrc) {
          currentSrc = src
          photo.classList.remove('is-visible')
          svg.classList.remove('is-hidden')
          img.src = src
          photo.classList.toggle('on-right', index % 2 === 1)
        }
      }
      photo.classList.toggle('is-walking', walking)
      photo.style.setProperty('--drift', `${(drift / 1000) * 28}px`)
      photo.style.setProperty('--lift', `${-s * 3}%`)
    }
  }
}
