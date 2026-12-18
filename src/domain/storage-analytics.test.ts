import { beforeEach, describe, expect, it, vi } from 'vitest'
import { trackAttemptCompleted } from '../analytics'
import { completeAttempt, saveActiveAttempt } from './storage'
import type { Attempt } from './types'

vi.mock('../analytics', () => ({ trackAttemptCompleted: vi.fn() }))

const attempt: Attempt = {
  id: 'local-attempt', subject: 'ict', mode: 'topic', title: 'Тест', topic: null,
  questionIds: ['ICT-001'], optionOrders: { 'ICT-001': [0, 1, 2, 3, 4] },
  answers: { 'ICT-001': 0 }, currentIndex: 0, startedAt: 1, endsAt: null,
  finishedAt: null, hintsUsed: [], status: 'active',
}

describe('completion analytics', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  it('tracks a saved completion once, including on repeated calls', () => {
    saveActiveAttempt(localStorage, attempt, attempt.subject)
    const completed = { ...attempt, status: 'completed' as const, finishedAt: 2 }
    completeAttempt(localStorage, completed, attempt.subject)
    completeAttempt(localStorage, completed, attempt.subject)
    expect(trackAttemptCompleted).toHaveBeenCalledTimes(1)
    expect(trackAttemptCompleted).toHaveBeenCalledWith(completed)
  })

  it('does not track when saving fails', () => {
    const storage = { ...localStorage, setItem: () => { throw new Error('Storage full') } } as Storage
    completeAttempt(storage, { ...attempt, status: 'completed', finishedAt: 2 }, attempt.subject)
    expect(trackAttemptCompleted).not.toHaveBeenCalled()
  })
})
