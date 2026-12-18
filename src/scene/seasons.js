import { clamp, lerp, smooth } from '../core/utils.js'

const PALETTES = {
  autumn: {
    skyTop: [30, 30, 42],
    skyBottom: [176, 116, 68],
    glow: [255, 196, 122],
    accent: [222, 148, 86],
    ground: [40, 34, 36],
    mist: [172, 132, 104],
    particle: 'leaf',
    dark: true
  },
  winter: {
    skyTop: [8, 14, 34],
    skyBottom: [42, 64, 104],
    glow: [255, 214, 152],
    accent: [226, 186, 138],
    ground: [18, 26, 44],
    mist: [96, 116, 150],
    particle: 'snow',
    dark: true
  },
  spring: {
    skyTop: [86, 142, 182],
    skyBottom: [226, 208, 198],
    glow: [255, 232, 194],
    accent: [236, 166, 184],
    ground: [52, 84, 62],
    mist: [202, 220, 208],
    particle: 'petal',
    dark: false
  },
  summer: {
    skyTop: [16, 32, 70],
    skyBottom: [228, 168, 104],
    glow: [255, 224, 156],
    accent: [248, 192, 116],
    ground: [26, 38, 46],
    mist: [178, 156, 136],
    particle: 'firefly',
    dark: true
  }
}

const KEYS = ['skyTop', 'skyBottom', 'glow', 'accent', 'ground', 'mist']

const rgb = (c, a = 1) =>
  `rgba(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])}, ${a})`

function mixColors(a, b, t) {
  const out = {}
  for (const key of KEYS) {
    out[key] = [
      lerp(a[key][0], b[key][0], t),
      lerp(a[key][1], b[key][1], t),
      lerp(a[key][2], b[key][2], t)
    ]
  }
  out.dark = t < 0.5 ? a.dark : b.dark
  return out
}

export function paletteAt(progress, stops) {
  const scaled = clamp(progress) * (stops.length - 1)
  const i = Math.min(stops.length - 2, Math.floor(scaled))
  const t = smooth(scaled - i)
  const a = PALETTES[stops[i].season] || PALETTES.autumn
  const b = PALETTES[stops[i + 1].season] || a
  return mixColors(a, b, t)
}

export function paletteBySeason(season) {
  return PALETTES[season] || PALETTES.autumn
}

export function applyPalette(element, palette, extra = {}) {
  element.style.setProperty('--sky-top', rgb(palette.skyTop))
  element.style.setProperty('--sky-bottom', rgb(palette.skyBottom))
  element.style.setProperty('--glow', rgb(palette.glow))
  element.style.setProperty('--accent', rgb(palette.accent))
  element.style.setProperty('--ground', rgb(palette.ground))
  element.style.setProperty('--mist', rgb(palette.mist))
  // Les fonds sont des photos : on garde un texte clair partout, avec un
  // voile sombre local, plutôt qu'un texte noir illisible sur certaines images.
  element.style.setProperty('--ink', '#fff8ef')
  element.style.setProperty('--ink-soft', 'rgba(255, 248, 239, 0.78)')
  element.style.setProperty('--scrim', 'rgba(8, 12, 24, 0.58)')
  element.style.setProperty('--light-intensity', String(extra.light ?? 0.55))
}

export function particleTypeAt(progress, stops) {
  const scaled = clamp(progress) * (stops.length - 1)
  const i = Math.min(stops.length - 1, Math.round(scaled))
  const season = stops[i].season
  if (season === 'spring' && stops[i].decor === 'sacrecoeur') return 'rain'
  return PALETTES[season].particle
}

export { rgb }
