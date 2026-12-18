import type { Attempt, PersistedState, Subject, Theme } from './types'
import { DEFAULT_SUBJECT, getSubjectMeta } from './subjects'
import { trackAttemptCompleted } from '../analytics'

export const STORAGE_KEY = getSubjectMeta('ict').storageKey
export const INFSEC_STORAGE_KEY = getSubjectMeta('infsec').storageKey
export const CALCULUS_STORAGE_KEY = getSubjectMeta('calculus').storageKey

export function getStorageKeyForSubject(subject: Subject = DEFAULT_SUBJECT): string {
  return getSubjectMeta(subject).storageKey
}

export function createEmptyState(): PersistedState {
  return { version: 1, theme: 'light', activeAttempt: null, history: [] }
}

function isAttempt(value: unknown, subject: Subject = DEFAULT_SUBJECT): value is Attempt {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
  const attempt = value as Partial<Attempt>
  if (typeof attempt.id !== 'string' || !attempt.id
    || !['exam', 'topic', 'retry'].includes(attempt.mode ?? '')
    || !['active', 'completed'].includes(attempt.status ?? '')
    || typeof attempt.title !== 'string'
    || (attempt.subject !== undefined && attempt.subject !== subject)
    || !(attempt.topic === null || typeof attempt.topic === 'string')
    || !Array.isArray(attempt.questionIds)
    || attempt.questionIds.length === 0
    || !attempt.questionIds.every((id) => typeof id === 'string' && id.length > 0)
    || new Set(attempt.questionIds).size !== attempt.questionIds.length
    || !Number.isInteger(attempt.currentIndex)
    || (attempt.currentIndex ?? -1) < 0
    || (attempt.currentIndex ?? -1) >= attempt.questionIds.length
    || !Number.isFinite(attempt.startedAt)
    || !(attempt.endsAt === null || (typeof attempt.endsAt === 'number' && Number.isFinite(attempt.endsAt)))
    || !(attempt.finishedAt === null || (typeof attempt.finishedAt === 'number' && Number.isFinite(attempt.finishedAt)))
    || !Array.isArray(attempt.hintsUsed)
    || !attempt.hintsUsed.every((id) => typeof id === 'string' && attempt.questionIds!.includes(id))
    || typeof attempt.answers !== 'object' || attempt.answers === null || Array.isArray(attempt.answers)
    || typeof attempt.optionOrders !== 'object' || attempt.optionOrders === null || Array.isArray(attempt.optionOrders)) return false

  return attempt.questionIds.every((id) => {
    const order = attempt.optionOrders![id]
    const answer = attempt.answers![id]
    const validOrder = Array.isArray(order)
      && order.length >= 2 && order.length <= 8
      && order.every((index) => Number.isInteger(index) && index >= 0 && index < order.length)
      && new Set(order).size === order.length
    if (!validOrder) return false
    if (answer === null) return true
    if (Array.isArray(answer)) {
      return answer.every((index) => Number.isInteger(index) && index >= 0 && index < order.length)
        && new Set(answer).size === answer.length
    }
    return Number.isInteger(answer) && answer >= 0 && answer < order.length
  })
}

function stateForSubject(storage: Storage, subject: Subject): PersistedState {
  const state = createEmptyState()
  return subject === DEFAULT_SUBJECT ? state : { ...state, theme: loadState(storage, DEFAULT_SUBJECT).theme }
}

function withSubject(attempt: Attempt, subject: Subject): Attempt {
  return { ...attempt, subject: attempt.subject ?? subject }
}

export function loadState(storage: Storage, subject: Subject = DEFAULT_SUBJECT): PersistedState {
  try {
    const raw = storage.getItem(getStorageKeyForSubject(subject))
    if (!raw) return stateForSubject(storage, subject)
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) return stateForSubject(storage, subject)
    const value = parsed as Partial<PersistedState>
    if (value.version !== 1) return stateForSubject(storage, subject)

    return {
      version: 1,
      theme: subject === DEFAULT_SUBJECT ? value.theme === 'dark' ? 'dark' : 'light' : loadState(storage, DEFAULT_SUBJECT).theme,
      activeAttempt: isAttempt(value.activeAttempt, subject) && value.activeAttempt.status === 'active'
        ? withSubject(value.activeAttempt, subject)
        : null,
      history: Array.isArray(value.history)
        ? value.history.filter((item) => isAttempt(item, subject) && item.status === 'completed').map((item) => withSubject(item, subject))
        : [],
    }
  } catch {
    return stateForSubject(storage, subject)
  }
}

export function saveState(storage: Storage, state: PersistedState, subject: Subject = DEFAULT_SUBJECT): boolean {
  try {
    const theme = subject === DEFAULT_SUBJECT ? state.theme : loadState(storage, DEFAULT_SUBJECT).theme
    const value = {
      ...state,
      theme,
      activeAttempt: state.activeAttempt ? withSubject(state.activeAttempt, subject) : null,
      history: state.history.map((attempt) => withSubject(attempt, subject)),
    }
    storage.setItem(getStorageKeyForSubject(subject), JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function saveActiveAttempt(storage: Storage, attempt: Attempt, subject: Subject = attempt.subject ?? DEFAULT_SUBJECT): boolean {
  if (attempt.subject && attempt.subject !== subject) return false
  const state = loadState(storage, subject)
  if (attempt.status !== 'active' || (state.activeAttempt && state.activeAttempt.id !== attempt.id)) return false
  return saveState(storage, { ...state, activeAttempt: withSubject(attempt, subject) }, subject)
}

export function updateActiveAttempt(storage: Storage, attemptId: string, update: (latest: Attempt) => Attempt, subject: Subject = DEFAULT_SUBJECT): { attempt: Attempt; saved: boolean } | null {
  const state = loadState(storage, subject)
  const active = state.activeAttempt
  if (!active || active.id !== attemptId || active.status !== 'active') return null
  const nextAttempt = update(active)
  if (nextAttempt.id !== attemptId || nextAttempt.status !== 'active') return null
  return { attempt: nextAttempt, saved: saveState(storage, { ...state, activeAttempt: nextAttempt }, subject) }
}

export function loadActiveAttempt(storage: Storage, subject: Subject = DEFAULT_SUBJECT): Attempt | null {
  return loadState(storage, subject).activeAttempt
}

export function completeAttempt(storage: Storage, completed: Attempt, subject: Subject = completed.subject ?? DEFAULT_SUBJECT): PersistedState {
  const state = loadState(storage, subject)
  const exists = state.history.some((item) => item.id === completed.id)
  const normalized = withSubject({ ...completed, status: 'completed', finishedAt: completed.finishedAt ?? Date.now() }, subject)
  const next: PersistedState = {
    ...state,
    activeAttempt: state.activeAttempt?.id === completed.id ? null : state.activeAttempt,
    history: exists ? state.history : [normalized, ...state.history],
  }
  const saved = saveState(storage, next, subject)
  if (!saved) return state
  if (!exists) trackAttemptCompleted(normalized)
  return next
}

export function clearActiveAttempt(storage: Storage, attemptId?: string, subject: Subject = DEFAULT_SUBJECT): PersistedState {
  const state = loadState(storage, subject)
  if (attemptId && state.activeAttempt?.id !== attemptId) return state
  const next = { ...state, activeAttempt: null }
  return saveState(storage, next, subject) ? next : state
}

export function saveTheme(storage: Storage, theme: Theme): PersistedState {
  const state = loadState(storage, DEFAULT_SUBJECT)
  const next = { ...state, theme }
  return saveState(storage, next, DEFAULT_SUBJECT) ? next : state
}
