/**
 * Décors en couches, dessinés en SVG et colorés par les variables CSS de saison.
 * Rendu volontairement photographique : brume, flou de profondeur, lumière chaude.
 * Aucune image distante, aucun people recognizable.
 */

const wrap = (id, content) => `
<svg class="decor-svg" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs>
    <linearGradient id="${id}-hill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="var(--mist)" stop-opacity="0.38"/>
      <stop offset="1" stop-color="var(--ground)" stop-opacity="0.9"/>
    </linearGradient>
    <linearGradient id="${id}-front" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="var(--ground)" stop-opacity="0.45"/>
      <stop offset="1" stop-color="var(--ground)" stop-opacity="1"/>
    </linearGradient>
    <radialGradient id="${id}-halo">
      <stop offset="0" stop-color="var(--glow)" stop-opacity="0.85"/>
      <stop offset="0.4" stop-color="var(--glow)" stop-opacity="0.25"/>
      <stop offset="1" stop-color="var(--glow)" stop-opacity="0"/>
    </radialGradient>
    <filter id="${id}-soft" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="10"/>
    </filter>
    <radialGradient id="${id}-lamp">
      <stop offset="0" stop-color="var(--glow)" stop-opacity=".7"/>
      <stop offset="1" stop-color="var(--glow)" stop-opacity="0"/>
    </radialGradient>
    <filter id="${id}-win"><feGaussianBlur stdDeviation="14"/></filter>
  </defs>
  ${content}
</svg>`

const hills = (id, y = 340) => `
  <path d="M0 ${y + 40} Q 160 ${y - 55}, 320 ${y + 10} T 640 ${y - 25} T 1000 ${y + 20} L1000 600 L0 600Z" fill="url(#${id}-hill)" opacity=".8"/>
  <path d="M0 ${y + 95} Q 220 ${y + 20}, 430 ${y + 80} T 1000 ${y + 55} L1000 600 L0 600Z" fill="var(--ground)" opacity=".55" filter="url(#${id}-soft)"/>`

const skyline = (id, seed = 0) => {
  const buildings = [
    [40, 250, 70], [125, 210, 55], [195, 275, 62], [270, 230, 48], [330, 290, 70],
    [415, 205, 58], [490, 260, 66], [570, 225, 52], [640, 285, 74], [730, 235, 56],
    [800, 265, 62], [880, 215, 58], [950, 270, 60]
  ]
  return `<g opacity=".5" filter="url(#${id}-soft)">${buildings
    .map(([x, y, w], i) => `<rect x="${x + (seed % 9)}" y="${y + ((i * 7 + seed) % 30)}" width="${w}" height="${600 - y}" fill="var(--ground)"/>`)
    .join('')}</g>`
}

const tree = (x, y, s = 1) => `
  <g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-4 0 L-3 -60 L3 -60 L4 0Z" fill="var(--ground)" opacity=".9"/>
    <ellipse cx="0" cy="-78" rx="42" ry="52" fill="var(--ground)" opacity=".78"/>
    <ellipse cx="-22" cy="-60" rx="30" ry="34" fill="var(--ground)" opacity=".7"/>
    <ellipse cx="24" cy="-64" rx="28" ry="32" fill="var(--ground)" opacity=".7"/>
  </g>`

const lamp = (x, y, id) => `
  <g transform="translate(${x} ${y})">
    <circle cx="0" cy="-8" r="58" fill="url(#${id}-lamp)"/>
    <path d="M0 0 L0 -118" stroke="var(--ground)" stroke-width="4"/>
    <path d="M-12 -118 Q0 -140 12 -118Z" fill="var(--glow)" opacity=".9"/>
    <circle cx="0" cy="-112" r="9" fill="var(--glow)"/>
  </g>`

const ferris = (cx, cy, r) => {
  const spokes = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r
    return `<line x1="0" y1="0" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--glow)" stroke-width="1.4" opacity=".65"/>
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="var(--glow)" opacity=".92"/>`
  }).join('')
  return `<g transform="translate(${cx} ${cy})">
    <circle r="${r}" fill="none" stroke="var(--glow)" stroke-width="2" opacity=".55"/>
    ${spokes}
    <circle r="9" fill="var(--glow)"/>
    <path d="M-46 0 L-18 130 M46 0 L18 130" stroke="var(--ground)" stroke-width="6"/>
  </g>`
}

const eiffel = (x, base, h) => {
  const w = h * 0.28
  return `<g transform="translate(${x} ${base})">
    <path d="M${-w} 0 Q${-w * 0.55} ${-h * 0.42} ${-w * 0.12} ${-h} L${w * 0.12} ${-h} Q${w * 0.55} ${-h * 0.42} ${w} 0Z" fill="var(--ground)" opacity=".96"/>
    <path d="M${-w * 0.62} ${-h * 0.36} Q0 ${-h * 0.5} ${w * 0.62} ${-h * 0.36}" fill="none" stroke="var(--glow)" stroke-width="3" opacity=".5"/>
    <path d="M${-w * 0.3} ${-h * 0.7} Q0 ${-h * 0.78} ${w * 0.3} ${-h * 0.7}" fill="none" stroke="var(--glow)" stroke-width="2.5" opacity=".55"/>
    <rect x="${-w * 0.2}" y="${-h * 1.06}" width="${w * 0.4}" height="${h * 0.07}" fill="var(--glow)" opacity=".95"/>
  </g>`
}

const bridge = (y) => `
  <g>
    <path d="M0 ${y} Q250 ${y - 70} 500 ${y} T1000 ${y}" fill="none" stroke="var(--ground)" stroke-width="16" opacity=".9"/>
    <path d="M0 ${y} Q250 ${y - 70} 500 ${y} T1000 ${y}" fill="none" stroke="var(--glow)" stroke-width="2" opacity=".6"/>
    ${Array.from({ length: 14 }, (_, i) => `<circle cx="${i * 72 + 20}" cy="${y - 22 + Math.sin(i * 0.9) * 9}" r="3" fill="var(--glow)" opacity=".9"/>`).join('')}
    <path d="M0 ${y + 130} Q250 ${y + 60} 500 ${y + 130} T1000 ${y + 130}" fill="none" stroke="var(--glow)" stroke-width="2" opacity=".16"/>
  </g>`

const sacre = (x, y, s = 1) => `
  <g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-140 0 L-110 -120 Q-100 -175 -40 -190 L-30 -235 Q0 -265 30 -235 L40 -190 Q100 -175 110 -120 L140 0Z" fill="var(--ground)" opacity=".95"/>
    <path d="M-30 -235 Q0 -275 30 -235" fill="none" stroke="var(--glow)" stroke-width="3" opacity=".6"/>
    <circle cx="0" cy="-150" r="13" fill="var(--glow)" opacity=".8"/>
    <rect x="-70" y="-70" width="16" height="38" fill="var(--glow)" opacity=".45"/>
    <rect x="54" y="-70" width="16" height="38" fill="var(--glow)" opacity=".45"/>
  </g>`

const pine = (x, y, s = 1) => `
  <g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-5 0 L-3 -40 L3 -40 L5 0Z" fill="#1b2b24" opacity=".95"/>
    <path d="M0 -150 L-46 -70 L-26 -70 L-56 -28 L-30 -28 L-62 6 L62 6 L30 -28 L56 -28 L26 -70 L46 -70Z" fill="#20382c"/>
    <path d="M0 -150 L-20 -100 L20 -100Z" fill="#2b4a38"/>
    ${Array.from({ length: 11 }, (_, i) => {
      const yy = -16 - i * 12
      const xx = (i % 2 === 0 ? -1 : 1) * (14 + (i % 3) * 12)
      return `<circle cx="${xx}" cy="${yy}" r="2.5" fill="var(--glow)" opacity=".85"/>`
    }).join('')}
    <circle cx="0" cy="-158" r="7" fill="var(--glow)"/>
  </g>`

const cake = (x, y) => `
  <g transform="translate(${x} ${y})">
    <ellipse cx="0" cy="6" rx="96" ry="18" fill="var(--ground)" opacity=".5"/>
    <rect x="-78" y="-62" width="156" height="62" rx="8" fill="var(--glow)" opacity=".42"/>
    <rect x="-78" y="-62" width="156" height="16" rx="8" fill="var(--glow)" opacity=".78"/>
    ${[-48, -24, 0, 24, 48].map((dx) => `<rect x="${dx - 2}" y="-86" width="4" height="22" fill="var(--glow)" opacity=".9"/><circle cx="${dx}" cy="-90" r="4" fill="#fff3c4"/>`).join('')}
  </g>`

const pumpkin = (x, y, s = 1) => `
  <g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="0" rx="30" ry="22" fill="#b4602a" opacity=".9"/>
    <ellipse cx="-12" cy="0" rx="16" ry="21" fill="#d4752f" opacity=".7"/>
    <ellipse cx="12" cy="0" rx="16" ry="21" fill="#d4752f" opacity=".7"/>
    <path d="M0 -20 L0 -30" stroke="#4c5b2a" stroke-width="4"/>
  </g>`

const windowGlow = (x, y, w = 90, h = 120, id) => `
  <g transform="translate(${x} ${y})">
    <rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="var(--glow)" opacity=".22" filter="url(#${id}-win)"/>
    <rect x="${-w / 2 + 4}" y="${-h + 4}" width="${w - 8}" height="${h - 8}" fill="var(--glow)" opacity=".58"/>
    <path d="M0 ${-h + 4} L0 ${-4} M${-w / 2 + 4} ${-h / 2} L${w / 2 - 4} ${-h / 2}" stroke="var(--ground)" stroke-width="4" opacity=".7"/>
  </g>`

const garland = (y, count = 12) => `
  <path d="M0 ${y} Q500 ${y + 70} 1000 ${y}" fill="none" stroke="var(--glow)" stroke-width="1.5" opacity=".45"/>
  ${Array.from({ length: count }, (_, i) => {
    const x = (i + 0.5) * (1000 / count)
    const yy = y + 34 + Math.sin((i / count) * Math.PI) * 18
    return `<circle cx="${x}" cy="${yy}" r="4" fill="var(--glow)" opacity=".9"/>`
  }).join('')}`

const neon = (x, y, id) => `
  <g transform="translate(${x} ${y})">
    <rect x="-46" y="-34" width="92" height="42" rx="5" fill="var(--glow)" opacity=".18" filter="url(#${id}-win)"/>
    <path d="M-30 -18 L-16 -18 L-16 2 L-30 2Z M-8 -18 Q10 -22 10 -8 Q10 2 -8 2" fill="none" stroke="var(--glow)" stroke-width="3" opacity=".8"/>
  </g>`

const SCENES = {
  school: {
    far: (id) => `${skyline(id, 3)}${hills(id, 370)}${tree(120, 540, 0.9)}${tree(880, 548, 1)}${lamp(600, 470, id)}`,
    near: (id) => `${tree(-20, 640, 1.5)}${tree(1010, 650, 1.4)}<path d="M0 560 Q500 540 1000 565 L1000 600 L0 600Z" fill="var(--ground)"/>`
  },
  city: {
    far: (id) => `${skyline(id, 7)}${hills(id, 390)}${lamp(180, 500, id)}${lamp(760, 500, id)}`,
    near: (id) => `${lamp(80, 620, id)}${lamp(940, 630, id)}<path d="M0 580 Q500 560 1000 585 L1000 600 L0 600Z" fill="var(--ground)"/>`
  },
  tuileries: {
    far: (id) => `${skyline(id, 2)}${hills(id, 380)}${ferris(760, 320, 118)}${tree(180, 520, 0.8)}`,
    near: (id) => `${tree(60, 660, 1.3)}${tree(940, 660, 1.3)}<path d="M0 585 Q500 565 1000 590 L1000 600 L0 600Z" fill="var(--ground)"/>`
  },
  window: {
    far: (id) => `${skyline(id, 11)}${hills(id, 410)}`,
    near: (id) => `${windowGlow(250, 430, 120, 170, id)}${windowGlow(720, 400, 96, 140, id)}<path d="M0 585 L1000 585 L1000 600 L0 600Z" fill="var(--ground)"/>`
  },
  roses: {
    far: (id) => `${hills(id, 400)}<ellipse cx="500" cy="430" rx="420" ry="90" fill="url(#${id}-halo)" opacity=".5"/>`,
    near: (id) => `${Array.from({ length: 9 }, (_, i) => `<circle cx="${90 + i * 110}" cy="${560 + (i % 2) * 18}" r="${16 + (i % 3) * 5}" fill="var(--glow)" opacity=".65"/>`).join('')}`
  },
  flowers: {
    far: (id) => `${hills(id, 390)}<path d="M250 540 Q500 300 750 540" fill="none" stroke="var(--glow)" stroke-width="2.5" opacity=".55"/><ellipse cx="500" cy="430" rx="300" ry="120" fill="url(#${id}-halo)" opacity=".35"/>`,
    near: (id) => `${Array.from({ length: 16 }, (_, i) => `<circle cx="${30 + i * 62}" cy="${570 + (i % 3) * 12}" r="5" fill="var(--glow)" opacity=".7"/>`).join('')}`
  },
  seine: {
    far: (id) => `${skyline(id, 5)}${bridge(360)}${hills(id, 430)}`,
    near: (id) => `<path d="M0 540 Q500 520 1000 545 L1000 600 L0 600Z" fill="var(--ground)"/>${Array.from({ length: 12 }, (_, i) => `<rect x="${i * 90}" y="${560}" width="46" height="2" fill="var(--glow)" opacity=".25"/>`).join('')}`
  },
  sacrecoeur: {
    far: (id) => `${skyline(id, 4)}${sacre(500, 470, 1.1)}${hills(id, 470)}`,
    near: (id) => `<path d="M0 580 Q500 560 1000 585 L1000 600 L0 600Z" fill="var(--ground)"/>${Array.from({ length: 20 }, (_, i) => `<line x1="${i * 54}" y1="0" x2="${i * 54 - 26}" y2="150" stroke="var(--mist)" stroke-width="1" opacity=".18"/>`).join('')}`
  },
  party: {
    far: (id) => `${hills(id, 420)}<ellipse cx="500" cy="420" rx="380" ry="150" fill="url(#${id}-halo)" opacity=".42"/>`,
    near: (id) => `${cake(500, 545)}<path d="M0 580 L1000 580 L1000 600 L0 600Z" fill="var(--ground)"/>`
  },
  eiffel: {
    far: (id) => `${skyline(id, 8)}${eiffel(690, 520, 330)}${hills(id, 470)}`,
    near: (id) => `${Array.from({ length: 7 }, (_, i) => `<circle cx="${120 + i * 130}" cy="${110 + (i % 3) * 55}" r="${3 + (i % 3)}" fill="var(--glow)" opacity=".8"/>`).join('')}<path d="M0 585 Q500 565 1000 590 L1000 600 L0 600Z" fill="var(--ground)"/>`
  },
  fireflies: {
    far: (id) => `${skyline(id, 6)}${hills(id, 410)}${tree(140, 530, 0.85)}${tree(860, 535, 0.9)}`,
    near: (id) => `${tree(-10, 660, 1.5)}${tree(1005, 665, 1.5)}<path d="M0 585 Q500 565 1000 590 L1000 600 L0 600Z" fill="var(--ground)"/>`
  },
  golden: {
    far: (id) => `${skyline(id, 9)}${hills(id, 375)}${tree(220, 530, 0.8)}${tree(780, 535, 0.85)}`,
    near: (id) => `${tree(40, 660, 1.4)}${tree(960, 660, 1.4)}<path d="M0 580 Q500 560 1000 585 L1000 600 L0 600Z" fill="var(--ground)"/>`
  },
  halloween: {
    far: (id) => `${skyline(id, 1)}${eiffel(820, 500, 230)}${hills(id, 440)}`,
    near: (id) => `${pumpkin(180, 570, 1.2)}${pumpkin(300, 585, 0.8)}${pumpkin(700, 578, 1)}${pumpkin(830, 590, 0.7)}`
  },
  restaurant: {
    far: (id) => `${skyline(id, 12)}${hills(id, 420)}`,
    near: (id) => `${neon(160, 400, id)}${neon(760, 370, id)}${windowGlow(450, 460, 130, 150, id)}<path d="M0 580 L1000 580 L1000 600 L0 600Z" fill="var(--ground)"/>`
  },
  christmas: {
    far: (id) => `${skyline(id, 10)}${hills(id, 400)}${garland(180)}${garland(300)}`,
    near: (id) => `${pine(500, 600, 1.15)}${pine(120, 640, 0.7)}${pine(880, 645, 0.75)}`
  }
}

// Petits objets de fond, propres au thème de chaque mois. Ils restent discrets :
// une seule chose mémorable par scène, le reste habite l'arrière-plan.
const PROPS = {
  school: {
    far: () => `
      <g opacity=".45">
        ${Array.from({ length: 4 }, (_, i) => {
          const x = 110 + i * 190
          return `<rect x="${x}" y="470" width="96" height="4" fill="var(--ground)"/>
                  <rect x="${x + 5}" y="474" width="4" height="42" fill="var(--ground)"/>
                  <rect x="${x + 87}" y="474" width="4" height="42" fill="var(--ground)"/>
                  <rect x="${x + 18}" y="452" width="60" height="18" fill="var(--ground)" opacity=".7"/>`
        }).join('')}
      </g>
      <rect x="56" y="296" width="130" height="74" fill="var(--ground)" opacity=".38"/>
      <rect x="62" y="302" width="118" height="62" fill="var(--mist)" opacity=".16"/>
      <path d="M80 336 L120 336 M80 348 L156 348 M80 360 L138 360" stroke="var(--glow)" stroke-width="1.5" opacity=".22"/>`
  },
  city: {
    far: (id) => `
      <rect x="80" y="330" width="120" height="34" fill="var(--ground)" opacity=".72"/>
      <rect x="86" y="336" width="108" height="22" fill="var(--glow)" opacity=".14"/>
      ${Array.from({ length: 5 }, (_, i) => `<circle cx="${100 + i * 22}" cy="347" r="3" fill="var(--glow)" opacity=".75"/>`).join('')}
      <circle cx="830" cy="452" r="22" fill="none" stroke="var(--glow)" stroke-width="2" opacity=".35"/>
      <circle cx="830" cy="452" r="5" fill="var(--glow)" opacity=".45"/>
      ${Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2
        return `<circle cx="${(830 + Math.cos(a) * 15).toFixed(1)}" cy="${(452 + Math.sin(a) * 15).toFixed(1)}" r="2" fill="var(--glow)" opacity=".35"/>`
      }).join('')}`
  },
  tuileries: {
    far: () => `
      <rect x="120" y="498" width="120" height="10" fill="var(--ground)" opacity=".8"/>
      <rect x="126" y="508" width="6" height="34" fill="var(--ground)" opacity=".8"/>
      <rect x="228" y="508" width="6" height="34" fill="var(--ground)" opacity=".8"/>
      <rect x="126" y="480" width="108" height="8" fill="var(--ground)" opacity=".75"/>
      <ellipse cx="430" cy="470" rx="26" ry="34" fill="var(--glow)" opacity=".2"/>
      <circle cx="430" cy="448" r="2" fill="var(--glow)" opacity=".7"/>
      <path d="M430 448 L430 480" stroke="var(--glow)" stroke-width="1" opacity=".5"/>
      <rect x="880" y="470" width="70" height="12" fill="var(--ground)" opacity=".6"/>`
  },
  window: {
    near: (id) => `
      ${windowGlow(430, 392, 70, 96, id)}
      ${windowGlow(600, 372, 60, 82, id)}
      <path d="M0 130 L0 420 M1000 130 L1000 420" stroke="var(--ground)" stroke-width="14" opacity=".6"/>
      <g fill="var(--glow)" opacity=".7">
        <rect x="340" y="90" width="2" height="2"/><rect x="372" y="120" width="1" height="1"/>
        <rect x="650" y="84" width="2" height="2"/><rect x="700" y="140" width="1" height="1"/>
      </g>`
  },
  roses: {
    near: () => `
      <g fill="var(--glow)">
        ${Array.from({ length: 7 }, (_, i) => `<circle cx="${140 + i * 120}" cy="${548 + (i % 2) * 14}" r="${13 + (i % 3) * 4}" opacity=".62"/>
          <circle cx="${140 + i * 120}" cy="${548 + (i % 2) * 14}" r="${6 + (i % 2) * 2}" opacity=".85"/>`).join('')}
      </g>
      <path d="M0 580 Q500 552 1000 580" fill="none" stroke="var(--ground)" stroke-width="3" opacity=".7"/>`
  },
  flowers: {
    far: () => `
      ${Array.from({ length: 9 }, (_, i) => `<rect x="${210 + i * 70}" y="${330 - Math.sin(i / 8 * Math.PI) * 90}" width="5" height="5" fill="var(--glow)" opacity=".8" transform="rotate(45 ${212 + i * 70} ${332 - Math.sin(i / 8 * Math.PI) * 90})"/>`).join('')}`
  },
  seine: {
    far: () => `
      <path d="M300 500 Q330 470 360 500 L370 516 L290 516Z" fill="var(--ground)" opacity=".85"/>
      <path d="M330 470 L330 430 L334 430 L336 470" fill="var(--ground)" opacity=".85"/>
      <circle cx="150" cy="430" r="4" fill="var(--glow)" opacity=".8"/>
      <circle cx="850" cy="430" r="4" fill="var(--glow)" opacity=".8"/>`
  },
  sacrecoeur: {
    near: () => `
      <path d="M620 180 Q700 120 780 180" fill="none" stroke="var(--glow)" stroke-width="3" opacity=".28"/>
      <path d="M632 190 Q700 136 768 190" fill="none" stroke="var(--accent)" stroke-width="3" opacity=".22"/>
      <path d="M180 500 Q210 430 240 500" fill="var(--ground)" opacity=".7"/>
      <path d="M210 500 L210 540" stroke="var(--ground)" stroke-width="3" opacity=".7"/>`
  },
  party: {
    near: () => `
      <rect x="250" y="548" width="34" height="30" fill="var(--accent)" opacity=".7"/>
      <rect x="250" y="540" width="34" height="8" fill="var(--glow)" opacity=".6"/>
      <rect x="716" y="552" width="30" height="26" fill="var(--accent)" opacity=".6"/>
      <rect x="716" y="544" width="30" height="8" fill="var(--glow)" opacity=".5"/>
      ${Array.from({ length: 5 }, (_, i) => `<circle cx="${180 + i * 165}" cy="${470 + (i % 2) * 30}" r="12" fill="var(--glow)" opacity=".26"/>
        <path d="M${180 + i * 165} 482 L${180 + i * 165} 560" stroke="var(--glow)" stroke-width="1" opacity=".3"/>`).join('')}`
  },
  eiffel: {
    far: () => `
      ${Array.from({ length: 3 }, (_, i) => {
        const cx = 180 + i * 300
        const cy = 150 + (i % 2) * 60
        return `<g opacity=".75">${Array.from({ length: 10 }, (_, j) => {
          const a = (j / 10) * Math.PI * 2
          return `<path d="M${cx} ${cy} L${(cx + Math.cos(a) * 42).toFixed(1)} ${(cy + Math.sin(a) * 42).toFixed(1)}" stroke="var(--glow)" stroke-width="1.5"/>`
        }).join('')}<circle cx="${cx}" cy="${cy}" r="3" fill="var(--glow)"/></g>`
      }).join('')}`
  },
  fireflies: {
    near: () => `
      <rect x="150" y="540" width="160" height="18" fill="var(--ground)" opacity=".75"/>
      <rect x="156" y="534" width="148" height="6" fill="var(--accent)" opacity=".3"/>
      <rect x="690" y="540" width="160" height="18" fill="var(--ground)" opacity=".75"/>
      <rect x="696" y="534" width="148" height="6" fill="var(--accent)" opacity=".3"/>
      <circle cx="500" cy="520" r="9" fill="var(--glow)" opacity=".55"/>
      <path d="M500 529 L500 548" stroke="var(--ground)" stroke-width="3" opacity=".7"/>`
  },
  golden: {
    near: () => `
      <rect x="200" y="546" width="60" height="26" fill="var(--ground)" opacity=".75"/>
      <rect x="206" y="538" width="48" height="10" fill="var(--accent)" opacity=".45"/>
      <rect x="740" y="552" width="44" height="22" fill="var(--ground)" opacity=".7"/>
      <rect x="744" y="544" width="36" height="10" fill="var(--glow)" opacity=".3"/>
      ${Array.from({ length: 6 }, (_, i) => `<ellipse cx="${120 + i * 150}" cy="${520 + (i % 3) * 16}" rx="8" ry="4" fill="var(--accent)" opacity=".5" transform="rotate(${i * 20} ${120 + i * 150} ${520 + (i % 3) * 16})"/>`).join('')}`
  },
  halloween: {
    far: () => `
      <g fill="var(--ground)" opacity=".7">
        <path d="M260 120 Q280 108 300 120 L296 138 L284 132 L272 138Z"/>
        <path d="M700 96 Q720 84 740 96 L736 114 L724 108 L712 114Z"/>
        <path d="M520 150 Q540 138 560 150 L556 168 L544 162 L532 168Z"/>
      </g>
      <path d="M40 40 L40 150 M40 40 Q120 40 150 90 M40 70 Q90 70 120 110" fill="none" stroke="var(--mist)" stroke-width="1" opacity=".25"/>
      <g fill="var(--glow)" opacity=".6">
        <circle cx="470" cy="556" r="4"/><circle cx="530" cy="562" r="3"/>
      </g>`
  },
  restaurant: {
    near: (id) => `
      <rect x="120" y="430" width="30" height="40" fill="var(--glow)" opacity=".22" filter="url(#${id}-win)"/>
      <rect x="126" y="436" width="18" height="28" fill="var(--glow)" opacity=".5"/>
      <rect x="820" y="410" width="30" height="40" fill="var(--glow)" opacity=".2" filter="url(#${id}-win)"/>
      <path d="M300 556 Q320 540 340 556Z" fill="var(--ground)" opacity=".7"/>
      <path d="M660 556 Q680 540 700 556Z" fill="var(--ground)" opacity=".7"/>
      ${Array.from({ length: 4 }, (_, i) => `<path d="M${310 + i * 120} 540 Q${316 + i * 120} 524 ${322 + i * 120} 540" fill="none" stroke="var(--mist)" stroke-width="1.5" opacity=".3"/>`).join('')}`
  },
  christmas: {
    near: () => `
      <rect x="280" y="558" width="32" height="28" fill="#8e3b32" opacity=".8"/>
      <rect x="280" y="550" width="32" height="8" fill="var(--glow)" opacity=".6"/>
      <rect x="688" y="562" width="28" height="24" fill="#3f6b4a" opacity=".8"/>
      <rect x="688" y="554" width="28" height="8" fill="var(--glow)" opacity=".55"/>
      <path d="M60 500 Q70 480 80 500" fill="none" stroke="var(--glow)" stroke-width="4" opacity=".6"/>
      <path d="M920 500 Q930 480 940 500" fill="none" stroke="var(--glow)" stroke-width="4" opacity=".6"/>
      ${Array.from({ length: 12 }, (_, i) => `<circle cx="${120 + i * 70}" cy="${250 + (i % 3) * 40}" r="2.5" fill="var(--glow)" opacity=".65"/>`).join('')}`
  }
}

let counter = 0

export function createDecor(type) {
  const scene = SCENES[type] || SCENES.school
  const props = PROPS[type] || {}
  const id = `decor-${++counter}`
  const far = wrap(`${id}-f`, scene.far(`${id}-f`) + (props.far ? props.far(`${id}-f`) : ''))
  const near = wrap(`${id}-n`, scene.near(`${id}-n`) + (props.near ? props.near(`${id}-n`) : ''))
  const el = document.createElement('div')
  el.className = 'decor-group'
  el.innerHTML = `
    <div class="decor-far">${far}</div>
    <div class="decor-near">${near}</div>`
  return el
}
