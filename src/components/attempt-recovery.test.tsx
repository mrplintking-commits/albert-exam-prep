import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AttemptRecovery } from './AttemptRecovery'
import { ictQuestions } from '../data/questions'
import { createExamAttempt } from '../domain/attempts'
import { loadState, saveActiveAttempt } from '../domain/storage'

describe('expired attempt recovery', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('completes an expired ICT exam and redirects to results', () => {
    const expired = createExamAttempt(ictQuestions, {
      subject: 'ict',
      now: Date.now() - 60 * 60_000,
      idFactory: () => 'expired-ict',
    })
    saveActiveAttempt(localStorage, expired, 'ict')

    render(
      <MemoryRouter initialEntries={['/quiz/expired-ict']}>
        <AttemptRecovery />
        <Routes>
          <Route path="/quiz/:attemptId" element={<div>Quiz</div>} />
          <Route path="/results/:attemptId" element={<div>Results page</div>} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByText('Results page')).toBeInTheDocument()
    const state = loadState(localStorage, 'ict')
    expect(state.activeAttempt).toBeNull()
    expect(state.history.some((item) => item.id === 'expired-ict')).toBe(true)
  })
})
