import './style.css'

import { CONFIG } from './config.js'
import stops from './data/stops.json'
import quizData from './data/quiz.json'
import finalData from './data/final.json'

import { $, escapeHtml } from './core/utils.js'
import { isPlaceholder } from './core/placeholders.js'
import { getState, markVisited, markQuiz } from './core/state.js'
import { cinnamoroll } from './ui/cinnamoroll.js'
import { createEffects } from './ui/effects.js'
import { createLightbox } from './ui/lightbox.js'
import { createHeartsGallery } from './ui/hearts.js'
import { sound } from './ui/audio.js'
import {
  setManifest,
  renderHome,
  renderFlowers,
  renderMemories,
  renderLetters,
  renderRecap,
  renderWhy,
  renderFinal
} from './ui/screens.js'

/* =========================================================
   Un cadeau de Noël pour Kalixta ♡
   Tout le contenu modifiable est dans src/config.js et src/data/
   ========================================================= */

let manifest = {}
let entered = ''
let current = 'code'
let quizCurrent = null
let previousFocus = null
let effects
let heartsGallery
let lightbox

const veil = document.createElement('div')
Object.assign(veil.style, {
  position: 'fixed', inset: '0', zIndex: '80', background: '#FFF9FB',
  opacity: '0', pointerEvents: 'none', transition: 'opacity .22s ease'
})
veil.setAttribute('aria-hidden', 'true')
document.body.appendChild(veil)

/* ---------- Navigation ---------- */
function paintCounter() {
  const counter = $('#hud-count')
  if (counter) {
    const count = Math.min(getState().visited.size, stops.length)
    counter.textContent = `${count} / ${stops.length} souvenirs`
  }
}

function go(name) {
  const target = $(`#screen-${name}`)
  if (!target || name === current) return

  previousFocus = null
  veil.style.opacity = '1'
  veil.style.pointerEvents = 'all'

  window.setTimeout(() => {
    $$('.screen').forEach((screen) => {
      screen.classList.remove('is-active', 'is-live')
    })
    target.classList.add('is-active')
    // Les animations de cartes ne jouent que sur l'écran visible.
    window.requestAnimationFrame(() => target.classList.add('is-live'))

    document.body.dataset.screen = name
    document.body.classList.toggle('theme-dark', name === 'why')
    current = name
    markVisited(name)
    paintCounter()
    effects.setMode(name === 'why' ? 'home' : name)
    window.scrollTo({ top: 0, behavior: 'auto' })
    sound.pop()

    veil.style.opacity = '0'
    veil.style.pointerEvents = 'none'
  }, 190)
}

const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector))

/* ---------- Code secret ---------- */
function renderCode() {
  $$('.code-dot').forEach((dot, i) => {
    dot.classList.toggle('is-filled', i < entered.length)
  })
}

function wrongCode() {
  sound.wrong()
  const dots = $('.code-dots')
  if (dots?.animate) {
    dots.animate(
      [
        { transform: 'translateX(0)' },
        { transform: 'translateX(-9px)' },
        { transform: 'translateX(9px)' },
        { transform: 'translateX(-6px)' },
        { transform: 'translateX(6px)' },
        { transform: 'translateX(0)' }
      ],
      { duration: 460, easing: 'ease-in-out' }
    )
  }
  const modal = $('#wrong-modal')
  previousFocus = document.activeElement
  modal.hidden = false
  document.body.classList.add('overlay-open')
  $('#wrong-retry').focus()
  window.setTimeout(() => {
    entered = ''
    renderCode()
  }, 420)
}

function closeWrong() {
  const modal = $('#wrong-modal')
  modal.hidden = true
  document.body.classList.remove('overlay-open')
  if (previousFocus?.focus) previousFocus.focus()
  entered = ''
  renderCode()
}

function pressDigit(digit) {
  if (current !== 'code' || entered.length >= 4) return
  entered += digit
  renderCode()
  sound.tap()
  if (entered.length === 4) window.setTimeout(validateCode, 240)
}

function validateCode() {
  if (entered === CONFIG.secretCode) {
    sound.open()
    effects.burst(window.innerWidth / 2, window.innerHeight / 2, 'heart', 34)
    entered = ''
    renderCode()
    try { sessionStorage.setItem('kalixta:unlocked', '1') } catch { /* stockage indisponible */ }
    window.setTimeout(() => go('home'), 320)
  } else {
    wrongCode()
  }
}

/* ---------- Quiz ---------- */
function openQuiz(id) {
  const quiz = quizData[id]
  if (!quiz) return
  quizCurrent = id
  $('#quiz-title').textContent = quiz.question || ''
  const choices = $('#quiz-choices')
  choices.innerHTML = (quiz.choices || [])
    .map((label, index) => `<button type="button" data-index="${index}">${escapeHtml(label)}</button>`)
    .join('')
  const feedback = $('#quiz-feedback')
  feedback.textContent = ''
  feedback.className = 'quiz-feedback'
  $('#quiz-modal').hidden = false
  document.body.classList.add('overlay-open')
  choices.querySelector('button')?.focus()
}

function closeQuiz() {
  $('#quiz-modal').hidden = true
  document.body.classList.remove('overlay-open')
  quizCurrent = null
}

function chooseAnswer(index) {
  const quiz = quizData[quizCurrent]
  if (!quiz) return
  const feedback = $('#quiz-feedback')
  const buttons = $$('button', $('#quiz-choices'))
  if (index === quiz.answer) {
    feedback.textContent = quiz.success || 'Bonne mémoire ♡'
    feedback.className = 'quiz-feedback is-good'
    buttons.forEach((button, i) => {
      button.disabled = true
      if (i === index) button.classList.add('is-good')
    })
    if (!getState().quizzes.has(quizCurrent)) {
      markQuiz(quizCurrent)
      sound.sparkle()
    }
  } else {
    feedback.textContent = quiz.retry || 'Pas tout à fait, réessaie ♡'
    feedback.className = 'quiz-feedback is-bad'
    const wrong = buttons[index]
    wrong?.classList.add('is-bad')
    window.setTimeout(() => wrong?.classList.remove('is-bad'), 600)
  }
}

/* ---------- Lettre cachée dans le parchemin ---------- */
function openWhyLetter() {
  const letter = CONFIG.whyLetter || {}
  const modal = $('#why-letter-modal')
  $('#why-letter-title').textContent = letter.title || 'Ma lettre pour toi'

  const text = $('#why-letter-text')
  if (isPlaceholder(letter.text)) {
    text.textContent = import.meta.env.DEV
      ? 'Ici, ta lettre… (à écrire dans src/config.js)'
      : 'Cette lettre est encore en train de s’écrire… ♡'
    text.classList.add('is-placeholder')
  } else {
    text.textContent = letter.text
    text.classList.remove('is-placeholder')
  }
  $('#why-letter-sign').textContent = letter.sign || ''

  previousFocus = document.activeElement
  modal.hidden = false
  document.body.classList.add('overlay-open')
  $('#why-letter-close').focus()
  sound.sparkle()
}

function closeWhyLetter() {
  $('#why-letter-modal').hidden = true
  document.body.classList.remove('overlay-open')
  if (previousFocus?.focus) previousFocus.focus()
}

/* ---------- Mise en place ---------- */
async function loadManifest() {
  try {
    const url = new URL('./img/manifest.json', document.baseURI)
    const response = await fetch(url)
    if (response.ok) manifest = await response.json()
  } catch {
    manifest = {}
  }
}

function fillMascots() {
  $('#code-cinnamon').innerHTML = cinnamoroll({ size: 132, hat: true, mood: 'happy' })
  $('#hero-cinnamon').innerHTML = cinnamoroll({ size: 250, hat: true, scarf: true, mood: 'happy', className: 'cinn-hero', delay: 0.1 })
  $('#recap-cinnamon').innerHTML = cinnamoroll({ size: 170, scarf: true, mood: 'happy' })
  $('#wrong-cinnamon').innerHTML = cinnamoroll({ size: 132, hat: true, mood: 'cry' })
}

function fillTexts() {
  $('#code-hint').textContent = CONFIG.codeHint
  $('#welcome-title').textContent = CONFIG.welcome
  $('#welcome-sub').textContent = CONFIG.welcomeSub
  $('#home-from').textContent = CONFIG.from
  $('#recap-sub').textContent = CONFIG.recapSub
  const hudTitle = $('.hud-title')
  if (hudTitle) hudTitle.textContent = `pour ${CONFIG.name}`
}

function buildPages() {
  renderHome($('#menu-grid'), CONFIG)
  renderFlowers($('#flower-content'), CONFIG)
  renderMemories($('#memory-content'), stops, manifest)
  renderLetters($('#letter-content'), CONFIG)

  const timeline = $('#timeline')
  setManifest(manifest)
  renderRecap(timeline, stops, quizData)
  const line = document.createElement('div')
  line.className = 'timeline-line'
  line.setAttribute('aria-hidden', 'true')
  timeline.prepend(line)

  renderWhy($('#why-content'), CONFIG)
  renderFinal($('#final-content'), CONFIG, finalData)
}

function observeMonths() {
  const cards = $$('.month-card')
  if (!('IntersectionObserver' in window)) {
    cards.forEach((card) => card.classList.add('is-visible'))
    return
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return
      entry.target.classList.add('is-visible')
      observer.unobserve(entry.target)
    })
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' })
  cards.forEach((card) => observer.observe(card))
}

function bindEvents(lightbox) {
  // Code
  $('#code-pad').addEventListener('click', (event) => {
    const button = event.target.closest('button')
    if (!button) return
    if (button.hasAttribute('data-clear')) {
      entered = entered.slice(0, -1)
      renderCode()
    } else if (button.hasAttribute('data-enter')) {
      validateCode()
    } else if (button.dataset.digit) {
      pressDigit(button.dataset.digit)
    }
  })
  $('#wrong-retry').addEventListener('click', closeWrong)
  $('#wrong-modal').addEventListener('click', (event) => {
    if (event.target.id === 'wrong-modal') closeWrong()
  })
  document.addEventListener('keydown', (event) => {
    if (current !== 'code' || !$('#wrong-modal').hidden) return
    if (/^[0-9]$/.test(event.key)) pressDigit(event.key)
    else if (event.key === 'Backspace') {
      entered = entered.slice(0, -1)
      renderCode()
    } else if (event.key === 'Enter') validateCode()
  })

  // Navigation
  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-go]')
    if (button) go(button.dataset.go)
  })
  $('#home-btn').addEventListener('click', () => go('home'))

  // Galerie des souvenirs en cœurs (remplace l'ancien bouton son)
  sound.setEnabled(getState().soundOn)
  $('#hearts-btn').addEventListener('click', () => heartsGallery.show())

  // « Tenez… j'ai ça pour vous » → la seconde image
  $('#why-speech').addEventListener('click', () => {
    $('#why-chapter-1').hidden = true
    const second = $('#why-chapter-2')
    second.hidden = false
    second.classList.remove('is-entering')
    void second.offsetWidth
    second.classList.add('is-entering')
    sound.sparkle()
    second.scrollIntoView({ behavior: 'smooth', block: 'start' })
    $('#parchment-open').focus({ preventScroll: true })
  })
  $('#why-back').addEventListener('click', () => {
    $('#why-chapter-2').hidden = true
    const first = $('#why-chapter-1')
    first.hidden = false
    first.classList.remove('is-entering')
    void first.offsetWidth
    first.classList.add('is-entering')
    first.scrollIntoView({ behavior: 'smooth', block: 'start' })
    $('#why-speech').focus({ preventScroll: true })
  })

  // Parchemin du mage → lettre
  $('#parchment-open').addEventListener('click', openWhyLetter)
  $('#why-letter-close').addEventListener('click', closeWhyLetter)
  $('#why-letter-modal').addEventListener('click', (event) => {
    if (event.target.id === 'why-letter-modal') closeWhyLetter()
  })
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !$('#why-letter-modal').hidden) closeWhyLetter()
  })

  // Lettres
  $('#letter-content').addEventListener('click', (event) => {
    const toggle = event.target.closest('.letter-toggle')
    if (!toggle) return
    const card = toggle.closest('.letter-card')
    const open = !card.classList.contains('is-open')
    card.classList.toggle('is-open', open)
    toggle.setAttribute('aria-expanded', String(open))
    if (open) sound.sparkle()
  })

  // Photos (souvenirs + récap)
  $('#memory-content').addEventListener('click', (event) => {
    const photo = event.target.closest('.polaroid')
    if (photo) lightbox.show(stops[Number(photo.dataset.stop)], Number(photo.dataset.photo))
  })
  $('#timeline').addEventListener('click', (event) => {
    const photo = event.target.closest('.month-photo')
    if (photo) {
      lightbox.show(stops[Number(photo.dataset.stop)], Number(photo.dataset.photo))
      return
    }
    const quiz = event.target.closest('.quiz-open')
    if (quiz) openQuiz(quiz.dataset.quiz)
  })

  // Quiz
  $('#quiz-choices').addEventListener('click', (event) => {
    const button = event.target.closest('button[data-index]')
    if (button) chooseAnswer(Number(button.dataset.index))
  })
  $('#quiz-close').addEventListener('click', closeQuiz)
  $('#quiz-modal').addEventListener('click', (event) => {
    if (event.target.id === 'quiz-modal') closeQuiz()
  })
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !$('#quiz-modal').hidden) closeQuiz()
  })

  // Réponse finale
  $('#final-content').addEventListener('click', (event) => {
    if (!event.target.closest('[data-yes]')) return
    const message = $('#final-answer-message')
    if (message) message.hidden = false
    effects.burst(window.innerWidth / 2, window.innerHeight / 2, 'confetti', 44)
    sound.open()
  })
}

async function init() {
  effects = createEffects($('#fx-canvas'))
  await loadManifest()

  fillMascots()
  fillTexts()
  buildPages()
  observeMonths()

  lightbox = createLightbox(manifest)
  heartsGallery = createHeartsGallery({ stops, manifest, lightbox })
  bindEvents(lightbox)

  document.body.dataset.screen = 'code'
  $('.screen-code').classList.add('is-live')
  effects.setMode('code')
  paintCounter()

  // Le code n'est demandé qu'une fois par session.
  let unlocked = false
  try { unlocked = sessionStorage.getItem('kalixta:unlocked') === '1' } catch { /* ignore */ }
  if (unlocked) go('home')
}

init()
