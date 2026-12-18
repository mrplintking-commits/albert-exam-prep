import { describe, expect, it } from 'vitest'
import { ictQuestions } from '../data/questions'
import { getHintPresentation } from './hint-policy'

describe('hint presentation', () => {
  it('returns non-empty hint text for every ICT question', () => {
    for (const question of ictQuestions) {
      const presentation = getHintPresentation(question)
      expect(presentation.hint.trim().length).toBeGreaterThan(0)
    }
  })
})
