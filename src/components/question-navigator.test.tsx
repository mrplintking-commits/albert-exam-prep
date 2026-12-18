import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { QuestionNavigator } from './QuestionNavigator'
import { createTopicAttempt } from '../domain/attempts'
import { ictQuestions } from '../data/questions'

describe('touch targets on the question navigator', () => {
  it('keeps question buttons at least 44px wide on phones', () => {
    const attempt = createTopicAttempt(ictQuestions, 'Command Line & File Systems', { limit: 10, subject: 'ict' })
    render(<QuestionNavigator attempt={attempt} onNavigate={() => {}} compact />)

    expect(screen.getByRole('button', { name: 'Мобильная панель: Перейти к заданию 1' })).toHaveClass('size-11')
  })
})
