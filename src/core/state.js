const KEY = 'kalixta:v1'

const defaults = () => ({
  hearts: [],
  visited: [],
  quizzes: [],
  soundOn: true
})

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaults()
    const parsed = JSON.parse(raw)
    return {
      hearts: Array.isArray(parsed.hearts) ? parsed.hearts : [],
      visited: Array.isArray(parsed.visited) ? parsed.visited : [],
      quizzes: Array.isArray(parsed.quizzes) ? parsed.quizzes : [],
      soundOn: parsed.soundOn !== false
    }
  } catch {
    return defaults()
  }
}

const data = load()
const listeners = new Set()

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(data))
  } catch {
    /* navigation privée ou quota : le site reste utilisable en mémoire */
  }
}

function emit(type, detail) {
  for (const fn of listeners) fn(type, detail)
}

export function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function getState() {
  return {
    hearts: new Set(data.hearts),
    visited: new Set(data.visited),
    quizzes: new Set(data.quizzes),
    soundOn: data.soundOn
  }
}

export function collectHeart(id) {
  if (data.hearts.includes(id)) return false
  data.hearts.push(id)
  persist()
  emit('heart', id)
  return true
}

export function markVisited(id) {
  if (data.visited.includes(id)) return false
  data.visited.push(id)
  persist()
  emit('visit', id)
  return true
}

export function markQuiz(id) {
  if (data.quizzes.includes(id)) return false
  data.quizzes.push(id)
  persist()
  emit('quiz', id)
  return true
}

export function setSound(on) {
  data.soundOn = Boolean(on)
  persist()
  emit('sound', data.soundOn)
}

export function isUnlocked(total) {
  return data.hearts.length >= total
}

export function missingHearts(ids) {
  return ids.filter((id) => !data.hearts.includes(id))
}

export function resetAll() {
  Object.assign(data, defaults())
  persist()
  emit('reset', null)
}
