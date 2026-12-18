import { escapeHtml } from '../core/utils.js'
import { getState, markQuiz } from '../core/state.js'

export function createQuiz(quizData, onDone) {
  const overlay = document.createElement('div')
  overlay.className = 'overlay overlay-quiz'
  overlay.id = 'quiz-overlay'
  overlay.setAttribute('role', 'dialog')
  overlay.setAttribute('aria-modal', 'true')
  overlay.setAttribute('aria-label', 'Petit souvenir')
  overlay.hidden = true
  overlay.innerHTML = `
    <div class="quiz-card">
      <p class="quiz-eyebrow">Un petit souvenir</p>
      <h2 class="quiz-question" id="quiz-question"></h2>
      <div class="quiz-choices" id="quiz-choices"></div>
      <p class="quiz-feedback" id="quiz-feedback" aria-live="polite"></p>
      <button class="btn btn-quiz-close" id="quiz-close" type="button" hidden>Continuer la balade</button>
    </div>`
  document.body.appendChild(overlay)

  const questionEl = overlay.querySelector('#quiz-question')
  const choicesEl = overlay.querySelector('#quiz-choices')
  const feedbackEl = overlay.querySelector('#quiz-feedback')
  const closeBtn = overlay.querySelector('#quiz-close')

  let currentId = null
  let previousFocus = null

  function close() {
    overlay.hidden = true
    document.body.classList.remove('overlay-open')
    if (previousFocus?.focus) previousFocus.focus()
  }

  function choose(index, quiz) {
    const choice = choicesEl.children[index]
    if (index === quiz.answer) {
      feedbackEl.textContent = quiz.success || 'Bonne réponse.'
      feedbackEl.className = 'quiz-feedback is-success'
      Array.from(choicesEl.children).forEach((el, i) => {
        el.disabled = true
        if (i === index) el.classList.add('is-right')
      })
      closeBtn.hidden = false
      closeBtn.focus()
      if (!getState().quizzes.has(currentId)) {
        markQuiz(currentId)
        onDone?.(currentId)
      }
    } else {
      feedbackEl.textContent = quiz.retry || 'Pas tout à fait — tu peux réessayer.'
      feedbackEl.className = 'quiz-feedback is-retry'
      if (choice) choice.classList.add('is-wrong')
      window.setTimeout(() => choice?.classList.remove('is-wrong'), 600)
    }
  }

  function open(id) {
    const quiz = quizData[id]
    if (!quiz) return
    currentId = id
    previousFocus = document.activeElement
    questionEl.textContent = quiz.question || ''
    choicesEl.innerHTML = (quiz.choices || [])
      .map(
        (label, i) =>
          `<button class="quiz-choice" type="button" data-index="${i}">${escapeHtml(label)}</button>`
      )
      .join('')
    Array.from(choicesEl.children).forEach((el, i) => {
      el.addEventListener('click', () => choose(i, quiz))
    })
    feedbackEl.textContent = ''
    feedbackEl.className = 'quiz-feedback'
    closeBtn.hidden = true
    overlay.hidden = false
    document.body.classList.add('overlay-open')
    choicesEl.querySelector('button')?.focus()
  }

  closeBtn.addEventListener('click', close)
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay && closeBtn.hidden === false) close()
  })
  document.addEventListener('keydown', (event) => {
    if (overlay.hidden) return
    if (event.key === 'Escape' && closeBtn.hidden === false) {
      event.preventDefault()
      close()
    }
  })

  return { open, close, isOpen: () => !overlay.hidden }
}
