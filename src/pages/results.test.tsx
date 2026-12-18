import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { ResultsPage } from './ResultsPage'
import { ictQuestions, ictQuestionsById } from '../data/questions'
import { createTopicAttempt, setAnswer } from '../domain/attempts'
import { completeAttempt, loadState } from '../domain/storage'

describe('results and review', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('shows the score, reviews an ICT question, and starts a retry for mistakes', async () => {
    const user = userEvent.setup()
    const base = createTopicAttempt(ictQuestions, 'Web Technologies, Web Security & E-mail', {
      subject: 'ict',
      limit: 2,
      idFactory: () => 'ict-res-1',
    })
    const [firstId, secondId] = base.questionIds
    const first = ictQuestionsById.get(firstId)!
    const second = ictQuestionsById.get(secondId)!
    let attempt = setAnswer(base, firstId, first.correct_index)
    attempt = setAnswer(attempt, secondId, (second.correct_index + 1) % second.options.length)
    completeAttempt(localStorage, { ...attempt, status: 'completed', finishedAt: attempt.startedAt + 10_000 }, 'ict')

    render(
      <MemoryRouter initialEntries={['/results/ict-res-1']}>
        <Routes>
          <Route path="/results/:attemptId" element={<ResultsPage />} />
          <Route path="/quiz/:attemptId" element={<div>Повтор ошибок</div>} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByText('1 из 2 заданий выполнено верно')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Повторить ошибки/ }))
    expect(screen.getByText('Повтор ошибок')).toBeInTheDocument()
    expect(loadState(localStorage, 'ict').activeAttempt?.questionIds).toEqual([secondId])
  })
})
