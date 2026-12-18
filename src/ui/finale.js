import { escapeHtml } from '../core/utils.js'
import { fillText, hasText } from '../core/placeholders.js'
import { getState, missingHearts } from '../core/state.js'

export function createFinale({ stops, finalData, onReplay, onConfetti }) {
  const overlay = document.querySelector('#finale')
  const inner = document.querySelector('#finale-inner')
  let previousFocus = null
  let isOpen = false

  function constellation() {
    const points = stops.map((stop, i) => {
      const x = stop.heart.x * 1000
      const y = stop.heart.y * 600
      return { x, y, i }
    })
    const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(0)} ${p.y.toFixed(0)}`).join(' ')
    return `
      <svg class="constellation" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <path d="${line}" fill="none" stroke="var(--glow)" stroke-width="1.5" opacity=".4"/>
        ${points
          .map(
            (p) => `<g class="constellation-heart" style="--delay:${p.i * 70}ms" transform="translate(${p.x.toFixed(0)} ${p.y.toFixed(0)})">
              <path d="M0 8 C-18 -4 -14 -18 0 -10 C14 -18 18 -4 0 8Z" fill="var(--glow)"/>
            </g>`
          )
          .join('')}
      </svg>`
  }

  function lockedMarkup() {
    const missing = missingHearts(stops.map((s) => s.id))
    const missingNames = stops
      .filter((s) => missing.includes(s.id))
      .map((s) => s.month)
      .join(' · ')
    return `
      <div class="finale-card finale-locked">
        <p class="finale-eyebrow">Décembre 2026</p>
        <h2 class="finale-title">Noël se prépare</h2>
        <p class="finale-message">${escapeHtml(finalData.locked || '')}</p>
        <p class="finale-missing">Encore : ${escapeHtml(missingNames)}</p>
        <button class="btn" type="button" data-action="close">Retour au parcours</button>
      </div>`
  }

  function unlockedMarkup() {
    const letterVisible = hasText(finalData.letter?.text) || import.meta.env.DEV
    const giftVisible = hasText(finalData.gift?.text) || import.meta.env.DEV
    const questionVisible = hasText(finalData.question?.text) || import.meta.env.DEV

    const letter = letterVisible
      ? `<button class="envelope" type="button" data-action="letter">
           <span class="envelope-flap" aria-hidden="true"></span>
           <span class="envelope-body" aria-hidden="true"></span>
           <span class="envelope-label">${escapeHtml(finalData.letter?.title || 'Ma lettre pour toi')}</span>
         </button>
         <div class="letter-panel" id="letter-panel" hidden>
           <p class="letter-text" data-text-slot-letter></p>
         </div>`
      : ''

    const gift = giftVisible
      ? `<button class="gift-coupon" type="button" data-action="gift">
           <span class="gift-title">${escapeHtml(finalData.gift?.title || 'Ton cadeau')}</span>
           <span class="gift-hint">${escapeHtml(finalData.gift?.placeholder || 'Ton cadeau t’attend…')}</span>
         </button>
         <div class="gift-panel" id="gift-panel" hidden><p data-text-slot-gift></p></div>`
      : ''

    const question = questionVisible
      ? `<div class="final-question">
           <p class="question-text" data-text-slot-question></p>
           <div class="question-actions">
             <button class="btn" type="button" data-action="yes">${escapeHtml(finalData.question?.yes || 'Oui')}</button>
             <button class="btn btn-primary" type="button" data-action="ofcourse">${escapeHtml(finalData.question?.ofCourse || 'Évidemment oui')}</button>
           </div>
         </div>`
      : `<div class="final-question"><div class="question-actions"><button class="btn" type="button" data-action="yes">Oui</button></div></div>`

    return `
      <div class="finale-card finale-unlocked">
        <p class="finale-eyebrow">${escapeHtml(finalData.finalTitle || 'Noël 2026')}</p>
        <h2 class="finale-title">Notre année</h2>
        ${constellation()}
        <div class="finale-actions">
          ${letter}
          ${gift}
        </div>
        ${question}
        <button class="btn btn-quiet" type="button" data-action="replay">${escapeHtml(finalData.replay || 'Revoir notre année')}</button>
      </div>`
  }

  function fullMapMarkup() {
    return `
      <div class="finale-card finale-map">
        <p class="finale-eyebrow">Octobre 2025 — Décembre 2026</p>
        <h2 class="finale-title">Le parcours complet</h2>
        <svg class="full-map" viewBox="0 0 100 320" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <path d="M50 6 L50 314" fill="none" stroke="var(--glow)" stroke-width=".8" opacity=".5"/>
          ${stops
            .map(
              (stop, i) => `<g transform="translate(50 ${8 + i * 20.5})">
                <circle r="${i === stops.length - 1 ? 5 : 3}" fill="var(--glow)"/>
                <text x="9" y="1.4" fill="var(--ink)" font-size="4">${escapeHtml(stop.month)}</text>
              </g>`
            )
            .join('')}
        </svg>
        <button class="btn" type="button" data-action="replay">${escapeHtml(finalData.replay || 'Revoir notre année')}</button>
      </div>`
  }

  function bindButtons() {
    inner.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.action
        if (action === 'close') close()
        else if (action === 'replay') {
          close()
          onReplay?.()
        } else if (action === 'letter') {
          const panel = inner.querySelector('#letter-panel')
          panel.hidden = !panel.hidden
          btn.classList.toggle('is-open', !panel.hidden)
        } else if (action === 'gift') {
          const panel = inner.querySelector('#gift-panel')
          panel.hidden = !panel.hidden
          btn.classList.toggle('is-open', !panel.hidden)
        } else if (action === 'yes' || action === 'ofcourse') {
          onConfetti?.()
          inner.innerHTML = fullMapMarkup()
          bindButtons()
          inner.querySelector('[data-action="replay"]')?.focus()
        }
      })
    })

    fillText(inner.querySelector('[data-text-slot-letter]'), finalData.letter?.text)
    fillText(inner.querySelector('[data-text-slot-gift]'), finalData.gift?.text)
    fillText(inner.querySelector('[data-text-slot-question]'), finalData.question?.text)
  }

  function open() {
    previousFocus = document.activeElement
    const unlocked = getState().hearts.size >= stops.length
    inner.innerHTML = unlocked ? unlockedMarkup() : lockedMarkup()
    overlay.hidden = false
    document.body.classList.add('overlay-open')
    isOpen = true
    bindButtons()
    inner.querySelector('button')?.focus()
  }

  function close() {
    overlay.hidden = true
    document.body.classList.remove('overlay-open')
    isOpen = false
    if (previousFocus?.focus) previousFocus.focus()
  }

  overlay.addEventListener('click', (event) => {
    if (event.target === overlay && !inner.querySelector('.finale-locked')) close()
  })
  document.addEventListener('keydown', (event) => {
    if (isOpen && event.key === 'Escape') {
      event.preventDefault()
      close()
    }
  })

  return { open, close, isOpen: () => isOpen }
}
