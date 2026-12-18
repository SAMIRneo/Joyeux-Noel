import { clamp, smooth } from '../core/utils.js'

const curve = (offset) =>
  `M -40 ${468 + offset} C 170 ${392 + offset}, 310 ${524 + offset}, 500 ${456 + offset} S 830 ${398 + offset}, 1040 ${472 + offset}`

export function createThread() {
  const el = document.createElement('div')
  el.className = 'thread-layer'
  el.innerHTML = `
    <svg viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <filter id="thread-blur" x="-10%" y="-30%" width="120%" height="160%">
          <feGaussianBlur stdDeviation="7"/>
        </filter>
      </defs>
      <path class="thread-glow" id="thread-a-glow" d="${curve(0)}" fill="none" stroke="var(--glow)" stroke-width="14" opacity=".28" filter="url(#thread-blur)"/>
      <path class="thread-line" id="thread-a" d="${curve(0)}" fill="none" stroke="var(--glow)" stroke-width="2" opacity=".85"/>
      <path class="thread-glow" id="thread-b-glow" d="${curve(0)}" fill="none" stroke="var(--glow)" stroke-width="14" opacity="0" filter="url(#thread-blur)"/>
      <path class="thread-line" id="thread-b" d="${curve(0)}" fill="none" stroke="var(--glow)" stroke-width="2" opacity="0"/>
      <circle class="thread-spark" id="thread-spark" cx="500" cy="456" r="4" fill="#fff6dd" opacity=".9"/>
    </svg>`

  const a = el.querySelector('#thread-a')
  const aGlow = el.querySelector('#thread-a-glow')
  const b = el.querySelector('#thread-b')
  const bGlow = el.querySelector('#thread-b-glow')
  const spark = el.querySelector('#thread-spark')

  return {
    el,
    update(split, progress) {
      const s = smooth(clamp(split))
      const apart = s * 96
      a.setAttribute('d', curve(-apart * 0.45))
      aGlow.setAttribute('d', curve(-apart * 0.45))
      b.setAttribute('d', curve(apart * 0.55))
      bGlow.setAttribute('d', curve(apart * 0.55))
      b.setAttribute('opacity', String(0.2 + s * 0.65))
      bGlow.setAttribute('opacity', String(s * 0.22))

      const x = 500 + Math.sin(progress * Math.PI * 2) * 26
      const y = 456 - Math.sin(progress * Math.PI * 2) * 8
      spark.setAttribute('cx', String(x))
      spark.setAttribute('cy', String(y))
    }
  }
}
