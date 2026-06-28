export interface Attempt {
  id: string
  completedAt: number
  durationMs: number
  correct: number
  total: number
}

export const BASIC_KEY = "phase1-quiz-history"
export const ADVANCED_KEY = "phase1-quiz-advanced-history"

export function loadHistory(key: string = BASIC_KEY): Attempt[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return []
    const parsed = JSON.parse(raw) as Attempt[]
    if (!Array.isArray(parsed)) return []
    return parsed
  } catch {
    return []
  }
}

export function saveAttempt(attempt: Attempt, key: string = BASIC_KEY): Attempt[] {
  const history = loadHistory(key)
  const next = [attempt, ...history].slice(0, 20)
  try {
    window.localStorage.setItem(key, JSON.stringify(next))
  } catch {
    // ignore quota / privacy mode
  }
  return next
}

export function clearHistory(key: string = BASIC_KEY) {
  try {
    window.localStorage.removeItem(key)
  } catch {
    // ignore
  }
}

export function formatDuration(ms: number): string {
  const totalSec = Math.max(0, Math.round(ms / 1000))
  const m = Math.floor(totalSec / 60)
  const s = totalSec % 60
  if (m === 0) return `${s}s`
  return `${m}m ${String(s).padStart(2, "0")}s`
}

export function formatRelative(ts: number): string {
  const diff = Date.now() - ts
  const sec = Math.round(diff / 1000)
  if (sec < 60) return "just now"
  const min = Math.round(sec / 60)
  if (min < 60) return `${min}m ago`
  const hr = Math.round(min / 60)
  if (hr < 24) return `${hr}h ago`
  const day = Math.round(hr / 24)
  if (day < 7) return `${day}d ago`
  return new Date(ts).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  })
}
