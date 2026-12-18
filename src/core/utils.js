export const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v))
export const lerp = (a, b, t) => a + (b - a) * t
export const smooth = (t) => {
  const x = clamp(t)
  return x * x * (3 - 2 * x)
}
export const pad = (n) => String(n).padStart(2, '0')

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const $ = (selector, scope = document) => scope.querySelector(selector)
export const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector))

export const asset = (relative) => new URL(relative, document.baseURI).href

export function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function oncePerStop(key, action) {
  const doneKey = `seen:${key}`
  let done = false
  try {
    done = sessionStorage.getItem(doneKey) === '1'
  } catch {
    /* stockage indisponible : on rejoue l'animation, sans gravité */
  }
  return () => {
    if (done) return
    done = true
    try {
      sessionStorage.setItem(doneKey, '1')
    } catch {
      /* ignore */
    }
    action()
  }
}
