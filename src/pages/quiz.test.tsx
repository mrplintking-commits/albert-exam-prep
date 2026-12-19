import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { QuizPage } from './QuizPage'
import { ictQuestions, infsecQuestions, infsecQuestionsById } from '../data/questions'
import { createTopicAttempt, gradeAttempt } from '../domain/attempts'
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

  it('allows selecting multiple options on InfoSec multi_choice questions and grades them correctly', async () => {
    const user = userEvent.setup()
    const multiQuestion = infsecQuestions.find((q) => q.id === 'INFSEC-004')!
    const attempt = createTopicAttempt([multiQuestion], multiQuestion.topic, {
      subject: 'infsec',
      limit: 1,
      idFactory: () => 'infsec-multi-1',
    })
    saveActiveAttempt(localStorage, attempt, 'infsec')

    render(
      <MemoryRouter initialEntries={['/quiz/infsec-multi-1']}>
        <Routes>
          <Route path="/quiz/:attemptId" element={<QuizPage />} />
          <Route path="/results/:attemptId" element={<div>Результаты</div>} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByText(/Несколько вариантов ответа/i)).toBeInTheDocument()
    expect(screen.getByText(/Выбрано 0 из 3/i)).toBeInTheDocument()

    const optionOrder = attempt.optionOrders[multiQuestion.id]
    const optionButtons = screen.getByRole('group', { name: 'Варианты ответа' }).querySelectorAll('button')
    expect(optionButtons).toHaveLength(6)

    for (const correctIdx of multiQuestion.correct_indices!) {
      const displayIdx = optionOrder.indexOf(correctIdx)
      await user.click(optionButtons[displayIdx])
    }

    expect(screen.getByText(/Выбрано 3 из 3/i)).toBeInTheDocument()
    for (const correctIdx of multiQuestion.correct_indices!) {
      const displayIdx = optionOrder.indexOf(correctIdx)
      expect(optionButtons[displayIdx]).toHaveAttribute('aria-pressed', 'true')
      expect(optionButtons[displayIdx]).toHaveAttribute('data-selected', 'true')
    }

    const saved = loadState(localStorage, 'infsec').activeAttempt
    expect(saved?.answers[multiQuestion.id]).toEqual(multiQuestion.correct_indices)

    await user.click(screen.getByRole('button', { name: /Завершить тест/i }))
    await user.click(screen.getByRole('button', { name: 'Завершить сейчас' }))
    const completed = loadState(localStorage, 'infsec').history[0]
    expect(gradeAttempt(completed, infsecQuestionsById).correct).toBe(1)
  })
})
