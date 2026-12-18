import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { QuizPage } from './QuizPage'
import { ictQuestions } from '../data/questions'
import { createTopicAttempt } from '../domain/attempts'
import { loadState, saveActiveAttempt } from '../domain/storage'

describe('shared quiz runner', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('renders 5 options, records an answer, and completes the ICT quiz', async () => {
    const user = userEvent.setup()
    const attempt = createTopicAttempt(ictQuestions, 'Command Line & File Systems', {
      subject: 'ict',
      limit: 2,
      idFactory: () => 'ict-quiz-1',
    })
    saveActiveAttempt(localStorage, attempt, 'ict')

    render(
      <MemoryRouter initialEntries={['/quiz/ict-quiz-1']}>
        <Routes>
          <Route path="/quiz/:attemptId" element={<QuizPage />} />
          <Route path="/results/:attemptId" element={<div>Результаты</div>} />
        </Routes>
      </MemoryRouter>,
    )

    const optionButtons = screen.getByRole('group', { name: 'Варианты ответа' }).querySelectorAll('button')
    expect(optionButtons).toHaveLength(5)

    await user.click(optionButtons[0])
    const saved = loadState(localStorage, 'ict').activeAttempt
    expect(saved?.answers[attempt.questionIds[0]]).not.toBeNull()

    await user.click(screen.getByRole('button', { name: /Завершить тест/i }))
    await user.click(screen.getByRole('button', { name: 'Завершить сейчас' }))
    expect(screen.getByText('Результаты')).toBeInTheDocument()
    expect(loadState(localStorage, 'ict').history).toHaveLength(1)
  })
})
