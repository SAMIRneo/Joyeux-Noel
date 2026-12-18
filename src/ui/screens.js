import { escapeHtml, pad } from '../core/utils.js'
import { fillText } from '../core/placeholders.js'
import { cinnamoroll } from './cinnamoroll.js'

const SEASON_STICKER = {
  winter: '❄️',
  spring: '🌸',
  summer: '☀️',
  autumn: '🍂'
}

const MONTH_ICONS = ['🍂', '🌙', '🎄', '✨', '🌹', '💐', '🌅', '⛪', '🎂', '🎆', '🌿', '🍁', '🎃', '🍜', '🎁']

export function renderHome(container, config) {
  const items = [
    { go: 'flowers', icon: '💐', title: 'Flowers for you', sub: 'Ton bouquet préféré ♡' },
    { go: 'recap', icon: '📖', title: 'Récap de notre année', sub: 'Notre histoire, mois par mois' },
    { go: 'letters', icon: '💌', title: 'Lettre d’amour et cadeaux', sub: 'Des mots et des surprises' }
  ]

  container.innerHTML = items.map((item, i) => `
    <button class="menu-card ${item.featured ? 'is-featured' : ''}" type="button" data-go="${item.go}" style="--i:${i}">
      <span class="menu-icon" aria-hidden="true">${item.icon}</span>
      <span class="menu-text">
        <strong>${escapeHtml(item.title)}</strong>
        <small>${escapeHtml(item.sub)}</small>
      </span>
      <span class="menu-arrow" aria-hidden="true">♡</span>
    </button>
  `).join('')
}

export function renderFlowers(container, config) {
  container.innerHTML = `
    <div class="flower-stage">
      <div class="flower-glow" aria-hidden="true"></div>
      <img class="bouquet bouquet-photo" src="img/bouquet.webp"
        alt="Un bouquet de roses orange et rouges, de pivoines roses et de petites fleurs lilas, enveloppé dans un papier kraft"
        loading="lazy" />
      <div class="float-note note-one"><span>je t'aime</span><i>♡</i></div>
      <div class="float-note note-two"><span>I love you</span><i>✦</i></div>
      <div class="float-note note-three"><span>je t'aime de tout mon âme</span><i>♥</i></div>
      <div class="float-note note-four"><span>I love you more</span><i>❄</i></div>
      <div class="float-note note-five"><span>je t'aime toujours</span><i>✿</i></div>
      <div class="float-note note-six"><span>I love you so much</span><i>♡</i></div>
      <div class="float-note note-seven"><span>mon amour</span><i>♥</i></div>
      <div class="float-note note-eight"><span>my love</span><i>✦</i></div>
      <div class="float-note note-nine"><span>je t'aime pour toujours</span><i>♡</i></div>
      <div class="float-note note-ten"><span>I love you forever</span><i>✦</i></div>
    </div>
    <p class="flower-caption">${escapeHtml(config.flowerNote)}</p>
  `
}

export function renderMemories(container, stops, manifest) {
  const photos = []
  stops.forEach((stop, stopIndex) => {
    stop.photos.forEach((photo, photoIndex) => {
      const entry = manifest?.[stop.id]?.[photo.file]
      if (entry?.thumb) photos.push({ stop, stopIndex, photo, photoIndex, entry })
    })
  })

  container.innerHTML = `
    <p class="grid-intro">${photos.length} petits instants volés au temps… clicke sur une photo pour la voir en grand. ♡</p>
    <div class="memory-grid">
      ${photos.map((item, i) => `
        <button class="polaroid" type="button" data-stop="${item.stopIndex}" data-photo="${item.photoIndex}" style="--i:${i % 12};--tilt:${((i % 5) - 2) * 1.4}deg" aria-label="Ouvrir la photo : ${escapeHtml(item.photo.alt || 'souvenir')}">
          <span class="polaroid-img"><img src="${escapeHtml(item.entry.thumb)}" alt="${escapeHtml(item.photo.alt || '')}" loading="lazy" decoding="async"/></span>
          <span class="polaroid-cap">${escapeHtml(item.stop.month)}</span>
        </button>`).join('')}
    </div>`
}

export function renderLetters(container, config) {
  container.innerHTML = `
    <div class="letter-stage" id="letter-stage">
      <img src="img/pere-noel.jpg" alt="Le Père Noël tenant la lettre de Kalixta et une boîte de sushis, devant le sapin" loading="lazy" />
      <button class="letter-hotspot" type="button" id="letter-hotspot" aria-label="Ouvrir la lettre">
        <span>Ouvrir la lettre ✦</span>
      </button>
    </div>
    <p class="letter-stage-hint">Clique sur la lettre que tient le Père Noël ♡</p>
    <div class="letter-reveal" id="letter-reveal" hidden>
      <p class="letter-reveal-text">${escapeHtml(config.whyLetter?.text || '')}</p>
      <p class="letter-sign">Avec tout mon amour, ${escapeHtml(config.from)} ♡</p>
    </div>
  `

  const stage = container.querySelector('#letter-stage')
  const hint = container.querySelector('.letter-stage-hint')
  const reveal = container.querySelector('#letter-reveal')
  container.querySelector('#letter-hotspot')?.addEventListener('click', () => {
    stage.hidden = true
    hint.hidden = true
    reveal.hidden = false
    window.scrollTo({ top: 0, behavior: 'instant' })
  })
}

export function renderRecap(container, stops, quizData) {
  container.innerHTML = stops.map((stop, index) => {
    const entries = stop.photos
      .map((photo) => ({ photo, entry: manifestEntry(stop.id, photo.file) }))
      .filter((item) => item.entry?.thumb)
      .slice(0, 4)

    const photos = entries.map((item, i) => `
      <button class="month-photo" type="button" data-stop="${index}" data-photo="${stop.photos.indexOf(item.photo)}" aria-label="Ouvrir la photo : ${escapeHtml(item.photo.alt || 'souvenir')}">
        <img src="${escapeHtml(item.entry.thumb)}" alt="${escapeHtml(item.photo.alt || '')}" loading="lazy" decoding="async"/>
        <span class="month-photo-num">${pad(i + 1)}</span>
      </button>`).join('')

    const facts = (stop.facts || []).map((fact) => `<span class="fact">${escapeHtml(fact)}</span>`).join('')
    const quiz = stop.quiz && quizData[stop.quiz]
      ? `<button class="quiz-open" type="button" data-quiz="${escapeHtml(stop.quiz)}"><span aria-hidden="true">✦</span> Un petit souvenir…</button>`
      : ''

    return `
      <article class="month-card season-${escapeHtml(stop.season)}" data-month="${index}" style="--month-delay:${(index % 3) * 0.08}s">
        <div class="month-fond" style="background-image:url('img/fonds/${escapeHtml(stop.id)}.webp')" aria-hidden="true"></div>
        <div class="month-dot" aria-hidden="true">${SEASON_STICKER[stop.season] || '♡'}</div>
        <div class="month-inner">
          <header class="month-head">
            <span class="month-index">${pad(index + 1)} / ${pad(stops.length)}</span>
            <h2>${escapeHtml(stop.month)}</h2>
            <span class="month-sticker" aria-hidden="true">${MONTH_ICONS[index] || '♡'}</span>
          </header>
          ${facts ? `<div class="month-facts">${facts}</div>` : ''}
          ${photos ? `<div class="month-photos count-${entries.length}">${photos}</div>` : ''}
          <p class="month-text">${escapeHtml(stop.text)}</p>
          ${quiz}
        </div>
      </article>`
  }).join('')
}

// Le manifest est injecté ici pour éviter de le passer partout.
let manifestRef = null
export function setManifest(manifest) { manifestRef = manifest }
function manifestEntry(stopId, file) { return manifestRef?.[stopId]?.[file] }

export function renderWhy(container, config) {
  const speech = config.whySpeech || 'Tenez… j’ai ça pour vous.'
  container.innerHTML = `
    <div class="why-scene">
      <div class="why-mist" aria-hidden="true"></div>

      <section class="why-chapter" id="why-chapter-1">
        <figure class="why-art-frame">
          <img src="img/why-fond.webp"
            alt="La déesse blonde en robe blanche tend un parchemin, entourée de colombes, dans un paysage fleuri devant un temple antique"
            loading="lazy" />
        </figure>
        <button class="why-speech" id="why-speech" type="button">
          « ${escapeHtml(speech)} » ✦
        </button>
      </section>

      <section class="why-chapter" id="why-chapter-2" hidden>
        <figure class="why-art-frame">
          <img src="img/why-mage.webp"
            alt="La déesse, assise sur un banc de pierre, tient le parchemin qu’un jeune mage encapuchonné, appuyé sur son bâton, lui présente"
            loading="lazy" />
          <button class="parchment-hotspot" id="parchment-open" type="button" aria-haspopup="dialog">
            <span>Ouvrir la lettre ✦</span>
          </button>
          <figcaption>Le parchemin cache une lettre… clique dessus ♡</figcaption>
        </figure>
        <button class="why-back" id="why-back" type="button">← revoir la première image</button>
      </section>

      <p class="why-whisper">« Il paraît que même les sorts les plus puissants ne valent pas un seul de tes sourires. »</p>
    </div>
  `
}

export function renderFinal(container, config, finalData) {
  const question = finalData.question?.text && !String(finalData.question.text).startsWith('TEXTE_')
    ? finalData.question.text
    : config.finalQuestion

  container.innerHTML = `
    <div class="final-card">
      <div class="final-cinnamon">${cinnamoroll({ size: 190, hat: true, scarf: true, mood: 'happy', className: 'cinn-final', delay: 0.2 })}</div>
      <p class="final-eyebrow">Notre premier vrai Noël ensemble</p>
      <h1>${escapeHtml(finalData.finalTitle || 'Noël 2026')}</h1>
      <div class="final-letter" data-final-slot></div>
      <div class="final-question">
        <p>${escapeHtml(question)}</p>
        <div class="final-answers">
          <button class="btn btn-yes" type="button" data-yes>${escapeHtml(finalData.question?.yes || 'Oui')}</button>
          <button class="btn btn-yes btn-of-course" type="button" data-yes>${escapeHtml(finalData.question?.ofCourse || 'Évidemment oui')}</button>
        </div>
      </div>
      <p class="final-answer-message" id="final-answer-message" hidden>Je savais bien que tu dirais ça. Je t’aime plus que tout. ♡</p>
      <button class="btn btn-ghost" type="button" data-go="recap">${escapeHtml(finalData.replay || 'Revoir notre année')}</button>
    </div>`
  fillText(container.querySelector('[data-final-slot]'), finalData.letter?.text, '')
}
