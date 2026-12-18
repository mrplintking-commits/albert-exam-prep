import { beforeEach, describe, expect, it } from 'vitest'
import { ictQuestions, ictQuestionsById, infsecQuestions, infsecQuestionsById } from '../data/questions'
import { createExamAttempt, createRetryAttempt, createTopicAttempt, getCorrectIndices, gradeAttempt, isMultiChoiceQuestion, setAnswer, toggleMultiAnswer } from './attempts'
import { completeAttempt, loadState, saveActiveAttempt } from './storage'
import { ICT_TOPICS } from './topics'

describe('ICT quiz domain', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('builds a 30-question exam with 5-option shuffled orders', () => {
    const attempt = createExamAttempt(ictQuestions, { subject: 'ict', random: () => 0.42 })
    expect(attempt.subject).toBe('ict')
    expect(attempt.questionIds).toHaveLength(30)
    expect(new Set(attempt.questionIds).size).toBe(30)
    expect(attempt.endsAt).not.toBeNull()
    for (const id of attempt.questionIds) {
      expect(attempt.optionOrders[id]).toHaveLength(5)
    }
  })

  it('builds a 10-question topic attempt for every ICT topic', () => {
    for (const topic of ICT_TOPICS) {
      const attempt = createTopicAttempt(ictQuestions, topic.label, { subject: 'ict' })
      expect(attempt.questionIds).toHaveLength(10)
      expect(attempt.endsAt).toBeNull()
    }
  })

  it('persists, grades, and retries missed 5-option ICT questions', () => {
    const base = createTopicAttempt(ictQuestions, 'Databases & SQL', {
      subject: 'ict',
      limit: 2,
      idFactory: () => 'ict-attempt-1',
    })
    const [firstId, secondId] = base.questionIds
    const first = ictQuestionsById.get(firstId)!
    const second = ictQuestionsById.get(secondId)!
    const wrongIndex = (second.correct_index + 1) % second.options.length

    let updated = setAnswer(base, firstId, first.correct_index)
    updated = setAnswer(updated, secondId, wrongIndex)
    expect(saveActiveAttempt(localStorage, updated, 'ict')).toBe(true)

    const completedState = completeAttempt(localStorage, { ...updated, status: 'completed', finishedAt: updated.startedAt + 5_000 }, 'ict')
    expect(completedState.activeAttempt).toBeNull()
    expect(completedState.history).toHaveLength(1)

    const loaded = loadState(localStorage, 'ict').history[0]
    const summary = gradeAttempt(loaded, ictQuestionsById)
    expect(summary.correct).toBe(1)
    expect(summary.incorrect).toBe(1)
    expect(summary.missedQuestionIds).toEqual([secondId])

    const retry = createRetryAttempt(loaded, ictQuestions, { idFactory: () => 'ict-retry-1' })
    expect(retry?.questionIds).toEqual([secondId])
    expect(retry?.subject).toBe('ict')
  })

  it('persists and grades multi-choice InfoSec questions accurately', () => {
    const multiQuestion = infsecQuestions.find((q) => isMultiChoiceQuestion(q))!
    expect(multiQuestion).toBeDefined()
    const expected = getCorrectIndices(multiQuestion)
    expect(expected.length).toBeGreaterThanOrEqual(2)

    let attempt = createTopicAttempt([multiQuestion], multiQuestion.topic, {
      subject: 'infsec',
      limit: 1,
      idFactory: () => 'infsec-multi-1',
    })
    for (const idx of expected) {
      attempt = toggleMultiAnswer(attempt, multiQuestion.id, idx)
    }
    expect(saveActiveAttempt(localStorage, attempt, 'infsec')).toBe(true)
    completeAttempt(localStorage, { ...attempt, status: 'completed', finishedAt: attempt.startedAt + 3_000 }, 'infsec')

    const loaded = loadState(localStorage, 'infsec').history[0]
    const summary = gradeAttempt(loaded, infsecQuestionsById)
    expect(summary.correct).toBe(1)
    expect(summary.incorrect).toBe(0)
  })
})
