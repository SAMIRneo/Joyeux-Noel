import { subscribe, getState } from '../core/state.js'

export function createHud(total) {
  const counter = document.querySelector('#hearts-count')
  const soundBtn = document.querySelector('#sound-btn')
  const icon = soundBtn.querySelector('.sound-icon')

  function paint(bump = false) {
    const count = getState().hearts.size
    counter.textContent = `${count}/${total}`
    counter.setAttribute('aria-label', `${count} cœurs sur ${total}`)
    if (bump) {
      counter.classList.remove('is-bumping')
      void counter.offsetWidth
      counter.classList.add('is-bumping')
    }
  }

  function paintSound(on) {
    soundBtn.setAttribute('aria-pressed', String(on))
    soundBtn.setAttribute('aria-label', on ? 'Couper le son' : 'Remettre le son')
    icon.classList.toggle('is-muted', !on)
  }

  subscribe((type, detail) => {
    if (type === 'heart') paint(true)
    if (type === 'sound') paintSound(detail)
    if (type === 'reset') {
      paint()
      paintSound(getState().soundOn)
    }
  })

  paint()
  paintSound(getState().soundOn)

  return { paint, paintSound, soundBtn }
}
