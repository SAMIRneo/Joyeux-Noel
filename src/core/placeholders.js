export const PLACEHOLDER = 'TEXTE_A_ECRIRE_PAR_ILANE'

export function isPlaceholder(value) {
  return !value || !String(value).trim() || String(value).trim() === PLACEHOLDER
}

export function hasText(value) {
  return !isPlaceholder(value)
}

/**
 * Remplit un élément avec un texte d'Ilane.
 * En production, un texte absent ne crée aucun nœud : la scène reste belle.
 * En développement, une phrase en pointillés signale l'emplacement.
 */
export function fillText(element, value, devHint = 'Ici, ton texte…') {
  if (!element) return false
  if (isPlaceholder(value)) {
    if (import.meta.env.DEV) {
      element.textContent = devHint
      element.classList.add('is-placeholder')
      return true
    }
    element.remove()
    return false
  }
  element.textContent = String(value)
  element.classList.add('has-text')
  return true
}

export function fillHtml(element, value, devHint = 'Ici, ton texte…') {
  if (!element) return false
  if (isPlaceholder(value)) {
    if (import.meta.env.DEV) {
      element.textContent = devHint
      element.classList.add('is-placeholder')
      return true
    }
    element.remove()
    return false
  }
  element.textContent = String(value)
  element.classList.add('has-text')
  return true
}
