import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { HomePage } from '../pages/HomePage'
import { IctDashboardPage } from '../pages/IctDashboardPage'
import { CalculusDashboardPage } from '../pages/CalculusDashboardPage'
import { ictQuestions } from '../data/questions'
import { createTopicAttempt } from '../domain/attempts'
import { loadState, saveActiveAttempt } from '../domain/storage'

describe('ALBERT home and ICT dashboard', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('shows ALBERT branding and the three subjects on the home page', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { level: 1, name: 'ALBERT' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Информационные технологии \(ИКТ\)/ })).toHaveAttribute('href', '/ict')
    expect(screen.getByText('Информационная безопасность')).toBeInTheDocument()
    expect(screen.getByText('Математический анализ')).toBeInTheDocument()
  })

  it('starts an ICT exam attempt and navigates to the quiz page', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/ict']}>
        <Routes>
          <Route path="/ict" element={<IctDashboardPage />} />
          <Route path="/quiz/:attemptId" element={<div>Экран теста</div>} />
        </Routes>
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: 'Начать тест' }))
    expect(screen.getByText('Экран теста')).toBeInTheDocument()
    expect(loadState(localStorage, 'ict').activeAttempt?.questionIds).toHaveLength(30)
  })

  it('shows a resume banner when an active ICT attempt exists', () => {
    const active = createTopicAttempt(ictQuestions, 'Databases & SQL', { subject: 'ict', idFactory: () => 'active-ict' })
    saveActiveAttempt(localStorage, active, 'ict')

    render(
      <MemoryRouter initialEntries={['/ict']}>
        <IctDashboardPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: /Продолжить/ })).toHaveAttribute('href', '/quiz/active-ict')
  })

  it('starts a 25-question, 70-minute Calculus variant from the dashboard', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/calculus']}>
        <Routes>
          <Route path="/calculus" element={<CalculusDashboardPage />} />
          <Route path="/quiz/:attemptId" element={<div>Экран матанализа</div>} />
        </Routes>
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: /Вариант 1/ }))
    expect(screen.getByText('Экран матанализа')).toBeInTheDocument()
    const attempt = loadState(localStorage, 'calculus').activeAttempt!
    expect(attempt.title).toBe('Вариант 1')
    expect(attempt.questionIds).toHaveLength(25)
    expect(attempt.endsAt! - attempt.startedAt).toBe(70 * 60_000)
  })
})
