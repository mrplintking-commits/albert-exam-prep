import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { HistoryPage } from './HistoryPage'
import { ictQuestions } from '../data/questions'
import { createTopicAttempt } from '../domain/attempts'
import { completeAttempt } from '../domain/storage'

describe('test history', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('lists completed ICT attempts and links to their full review', () => {
    const base = createTopicAttempt(ictQuestions, 'Networks & IP Addressing', {
      subject: 'ict',
      limit: 3,
      idFactory: () => 'ict-hist-1',
    })
    completeAttempt(localStorage, { ...base, status: 'completed', finishedAt: base.startedAt + 12_000 }, 'ict')

    render(
      <MemoryRouter initialEntries={['/ict/history']}>
        <Routes>
          <Route path="/ict/history" element={<HistoryPage subject="ict" />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByText('История тестов')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Открыть разбор' })).toHaveAttribute('href', '/results/ict-hist-1')
  })
})
