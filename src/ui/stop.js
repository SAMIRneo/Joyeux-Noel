import { escapeHtml, pad } from '../core/utils.js'
import { fillText } from '../core/placeholders.js'

function polaroid(stop, photo, index, manifest) {
  const entry = manifest?.[stop.id]?.[photo.file]
  // Pas de cadre vide : on n'affiche que les photos réellement disponibles.
  if (!entry) return ''

  const focus = photo.focus || '50% 50%'
  return `<button class="polaroid" type="button" data-photo="${index}" aria-label="Ouvrir la photo : ${escapeHtml(photo.alt || 'photo du mois')}">
    <span class="polaroid-image"><img src="${escapeHtml(entry.thumb)}" alt="${escapeHtml(photo.alt || '')}" loading="lazy" decoding="async" style="object-position:${escapeHtml(focus)}" /></span>
    <span class="polaroid-caption">${pad(index + 1)}</span>
  </button>`
}

export function renderStops({ stops, manifest, quizData }) {
  const container = document.querySelector('#stops')
  container.innerHTML = stops
    .map((stop, index) => {
      const photos = stop.photos
        .map((photo, p) => polaroid(stop, photo, p, manifest))
        .filter(Boolean)
        .join('')

      const facts = stop.facts?.length
        ? `<ul class="stop-facts">${stop.facts.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul>`
        : ''

      const quiz = stop.quiz && quizData[stop.quiz]
        ? `<button class="quiz-open" type="button" data-quiz="${escapeHtml(stop.quiz)}">
             <span class="quiz-dot" aria-hidden="true"></span>
             Un petit souvenir…
           </button>`
        : ''

      return `
      <section class="stop" id="stop-${escapeHtml(stop.id)}" data-index="${index}" aria-label="${escapeHtml(stop.month)}">
        <div class="stop-card">
          <div class="stop-heading">
            <p class="stop-month">${escapeHtml(stop.month)}</p>
            <h2 class="stop-title">${escapeHtml(stop.month.split(' ')[0])}</h2>
            ${facts}
          </div>
          ${photos ? `<div class="polaroids">${photos}</div>` : ''}
          <div class="stop-text" data-text-slot></div>
          ${quiz}
        </div>
        <div class="between" aria-hidden="true"><span class="between-line"></span></div>
      </section>`
    })
    .join('')

  stops.forEach((stop, index) => {
    const section = container.querySelector(`[data-index="${index}"]`)
    const slot = section.querySelector('[data-text-slot]')
    fillText(slot, stop.text)
  })
}
