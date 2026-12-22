import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MathContent } from '../components/MathContent'
import { calculusQuestions, ictQuestions, infsecQuestions, kb2615CalculusQuestions, kb2615IctQuestions } from './questions'
import { CALCULUS_TOPICS, ICT_TOPICS, INFSEC_TOPICS, KB2615_CALCULUS_TOPICS, KB2615_ICT_TOPICS } from '../domain/topics'
import { getCorrectIndices } from '../domain/attempts'

describe('prepared ICT question bank', () => {
  it('loads all 144 unique lecture-based ICT questions with 5 valid options each', () => {
    expect(ictQuestions).toHaveLength(144)
    expect(new Set(ictQuestions.map((q) => q.id)).size).toBe(144)
    expect(ictQuestions.every((q) => (q.source ?? '').startsWith('Lecture:'))).toBe(true)

    for (const question of ictQuestions) {
      expect(question.options).toHaveLength(5)
      expect(question.correct_index).toBeGreaterThanOrEqual(0)
      expect(question.correct_index).toBeLessThan(5)
      expect(question.question.trim().length).toBeGreaterThan(0)
      expect(question.solution.trim().length).toBeGreaterThan(0)
    }
  })

  it('matches all 8 ICT topic counts exactly', () => {
    expect(ICT_TOPICS).toHaveLength(8)
    const totalFromTopics = ICT_TOPICS.reduce((sum, topic) => sum + (topic.questionCount ?? 0), 0)
    expect(totalFromTopics).toBe(ictQuestions.length)

    for (const topic of ICT_TOPICS) {
      const matching = ictQuestions.filter((q) => q.topic === topic.storedTopic)
      expect(matching).toHaveLength(topic.questionCount ?? 0)
      expect(matching.length).toBeGreaterThanOrEqual(10)
    }
  })

  it('renders every ICT question, option, formula, hint, and solution without KaTeX errors', () => {
    for (const question of ictQuestions) {
      const texts = [question.question, ...question.options, question.hint, question.formula, question.solution].filter(Boolean)
      for (const text of texts) {
        const { container, unmount } = render(<MathContent content={text} />)
        expect(container.querySelector('.math-error')).toBeNull()
        unmount()
      }
    }
  })
})

describe('prepared Calculus question bank', () => {
  it('loads all 75 unique Calculus questions with 5 valid options and 25 per variant', () => {
    expect(calculusQuestions).toHaveLength(75)
    expect(new Set(calculusQuestions.map((q) => q.id)).size).toBe(75)

    for (const variant of [1, 2, 3]) {
      expect(calculusQuestions.filter((q) => q.variant === variant)).toHaveLength(25)
    }

    for (const question of calculusQuestions) {
      expect(question.options).toHaveLength(5)
      expect(question.correct_index).toBeGreaterThanOrEqual(0)
      expect(question.correct_index).toBeLessThan(5)
      expect(question.question.trim().length).toBeGreaterThan(0)
      expect(question.solution.trim().length).toBeGreaterThan(0)
    }
  })

  it('matches all 5 Calculus topic counts exactly', () => {
    expect(CALCULUS_TOPICS).toHaveLength(5)
    const totalFromTopics = CALCULUS_TOPICS.reduce((sum, topic) => sum + (topic.questionCount ?? 0), 0)
    expect(totalFromTopics).toBe(calculusQuestions.length)

    for (const topic of CALCULUS_TOPICS) {
      const matching = calculusQuestions.filter((q) => q.topic === topic.storedTopic)
      expect(matching).toHaveLength(topic.questionCount ?? 0)
      expect(matching.length).toBeGreaterThanOrEqual(10)
    }
  })

  it('renders every Calculus question, option, formula, hint, and solution without KaTeX errors', () => {
    for (const question of calculusQuestions) {
      const texts = [question.question, ...question.options, question.hint, question.formula, question.solution].filter(Boolean)
      for (const text of texts) {
        const { container, unmount } = render(<MathContent content={text} />)
        expect(container.querySelector('.math-error')).toBeNull()
        unmount()
      }
    }
  })
})

describe('prepared InfoSec question bank', () => {
  it('loads all 158 unique InfoSec questions with valid single or multi-choice answers', () => {
    expect(infsecQuestions).toHaveLength(158)
    expect(new Set(infsecQuestions.map((q) => q.id)).size).toBe(158)

    for (const question of infsecQuestions) {
      expect(question.options.length).toBeGreaterThanOrEqual(2)
      const correct = getCorrectIndices(question)
      expect(correct.length).toBeGreaterThanOrEqual(1)
      expect(correct.length).toBeLessThanOrEqual(3)
      for (const idx of correct) {
        expect(idx).toBeGreaterThanOrEqual(0)
        expect(idx).toBeLessThan(question.options.length)
      }
    }
  })

  it('matches all 7 InfoSec checkpoint topic counts exactly', () => {
    expect(INFSEC_TOPICS).toHaveLength(7)
    const totalFromTopics = INFSEC_TOPICS.reduce((sum, topic) => sum + (topic.questionCount ?? 0), 0)
    expect(totalFromTopics).toBe(infsecQuestions.length)

    for (const topic of INFSEC_TOPICS) {
      const matching = infsecQuestions.filter((q) => q.topic === topic.storedTopic)
      expect(matching).toHaveLength(topic.questionCount ?? 0)
      expect(matching.length).toBeGreaterThanOrEqual(10)
    }
  })

  it('renders every InfoSec question, option, hint, and solution without KaTeX errors', () => {
    for (const question of infsecQuestions) {
      const texts = [question.question, ...question.options, question.hint, question.formula, question.solution].filter(Boolean)
      for (const text of texts) {
        const { container, unmount } = render(<MathContent content={text} />)
        expect(container.querySelector('.math-error')).toBeNull()
        unmount()
      }
    }
  })
})

describe('prepared 2615КБ question banks', () => {
  it('loads all 280 ICT (2615КБ) and 60 Calculus (2615КБ) questions with valid topics', () => {
    expect(kb2615IctQuestions).toHaveLength(280)
    expect(new Set(kb2615IctQuestions.map((q) => q.id)).size).toBe(280)
    expect(KB2615_ICT_TOPICS).toHaveLength(15)
    expect(KB2615_ICT_TOPICS.reduce((sum, t) => sum + (t.questionCount ?? 0), 0)).toBe(280)

    expect(kb2615CalculusQuestions).toHaveLength(60)
    expect(new Set(kb2615CalculusQuestions.map((q) => q.id)).size).toBe(60)
    expect(KB2615_CALCULUS_TOPICS).toHaveLength(6)
    expect(KB2615_CALCULUS_TOPICS.reduce((sum, t) => sum + (t.questionCount ?? 0), 0)).toBe(60)
  })

  it('renders every 2615КБ ICT and Calculus question without KaTeX errors', () => {
    for (const question of [...kb2615IctQuestions, ...kb2615CalculusQuestions]) {
      const texts = [question.question, ...question.options, question.hint, question.formula, question.solution].filter(Boolean)
      for (const text of texts) {
        const { container, unmount } = render(<MathContent content={text} />)
        expect(container.querySelector('.math-error')).toBeNull()
        unmount()
      }
    }
  })
})
