import { reducedMotion } from '../core/utils.js'

export function createIntro(onStart) {
  const overlay = document.querySelector('#intro')
  const button = document.querySelector('#start-btn')
  let started = false

  function start() {
    if (started) return
    started = true
    overlay.classList.add('is-leaving')
    const finish = () => {
      overlay.hidden = true
      overlay.remove()
      onStart?.()
    }
    if (reducedMotion()) finish()
    else window.setTimeout(finish, 850)
  }

  // Si la photo de fond est présente, elle remplace le fond bleu.
  const bg = document.querySelector('#intro-bg')
  if (bg) {
    const useBg = () => overlay.classList.add('has-bg')
    if (bg.complete && bg.naturalWidth > 0) useBg()
    else bg.addEventListener('load', useBg, { once: true })
  }

  // Si la photo d'accueil est présente, on l'utilise telle quelle à la place du dessin.
  const scene = document.querySelector('#intro-scene')
  const photo = document.querySelector('#intro-photo')
  if (photo) {
    const usePhoto = () => scene?.classList.add('has-intro-photo')
    if (photo.complete && photo.naturalWidth > 0) usePhoto()
    else photo.addEventListener('load', usePhoto, { once: true })
  }

  // La bulle est cliquable : le texte n'apparaît qu'au tap.
  const speech = document.querySelector('#santa-speech')
  if (speech) {
    const closed = speech.querySelector('.speech-closed')
    const open = speech.querySelector('.speech-open')
    speech.addEventListener('click', () => {
      const expanded = speech.getAttribute('aria-expanded') === 'true'
      speech.setAttribute('aria-expanded', String(!expanded))
      closed.hidden = !expanded
      open.hidden = expanded
    })
  }

  button.addEventListener('click', start)
  document.addEventListener('keydown', (event) => {
    if (!started && event.key === 'Enter') {
      event.preventDefault()
      start()
    }
  })

  return { start, isStarted: () => started, overlay }
}
