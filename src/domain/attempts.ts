import { getDisplayTopic, getStoredTopic } from './topics'
import { groupQuestionsByFamily } from './questions'
import { DEFAULT_SUBJECT, getSubjectMeta } from './subjects'
import type { Attempt, AttemptAnswer, AttemptSummary, Question, Subject } from './types'

export function getCorrectIndices(question: Question): number[] {
  if (Array.isArray(question.correct_indices) && question.correct_indices.length > 0) {
    return [...question.correct_indices].sort((a, b) => a - b)
  }
  return [question.correct_index]
}

export function isMultiChoiceQuestion(question: Question): boolean {
  return getCorrectIndices(question).length > 1
}

export function isAnswerProvided(answer: AttemptAnswer | undefined): boolean {
  if (Array.isArray(answer)) return answer.length > 0
  return answer !== null && answer !== undefined
}

export function isAnswerCorrect(question: Question, answer: AttemptAnswer | undefined): boolean {
  const expected = getCorrectIndices(question)
  if (expected.length > 1) {
    if (!Array.isArray(answer) || answer.length !== expected.length) return false
    const sorted = [...answer].sort((a, b) => a - b)
    return expected.every((value, index) => sorted[index] === value)
  }
  if (Array.isArray(answer)) {
    return answer.length === 1 && answer[0] === expected[0]
  }
  return answer === expected[0]
}

const TOPIC_QUESTION_COUNT = 10

interface AttemptOptions {
  subject?: Subject
  now?: number
  random?: () => number
  idFactory?: () => string
  limit?: number
}

function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `attempt-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const sample = Math.min(0.999999999, Math.max(0, random()))
    const swapIndex = Math.floor(sample * (index + 1))
    ;[result[index], result[swapIndex]] = [result[swapIndex], result[index]]
  }
  return result
}

function randomItem<T>(items: T[], random: () => number): T {
  if (items.length === 0) throw new Error('Недостаточно заданий для теста')
  const sample = Math.min(0.999999999, Math.max(0, random()))
  return items[Math.floor(sample * items.length)]
}

function buildAttempt(
  selected: Question[],
  mode: Attempt['mode'],
  title: string,
  topic: string | null,
  options: AttemptOptions,
): Attempt {
  const now = options.now ?? Date.now()
  const random = options.random ?? Math.random
  const questionIds = selected.map((question) => question.id)
  const optionOrders = Object.fromEntries(selected.map((question) => [
    question.id,
    shuffle(question.options.map((_, index) => index), random),
  ]))

  const subject = options.subject ?? DEFAULT_SUBJECT
  const examDurationMs = getSubjectMeta(subject).examDurationMinutes * 60 * 1_000

  return {
    id: options.idFactory?.() ?? createId(),
    subject,
    mode,
    title,
    topic,
    questionIds,
    optionOrders,
    answers: Object.fromEntries(questionIds.map((id) => [id, null])),
    currentIndex: 0,
    startedAt: now,
    endsAt: mode === 'exam' ? now + examDurationMs : null,
    finishedAt: null,
    hintsUsed: [],
    status: 'active',
  }
}

export function createExamAttempt(questions: Question[], options: AttemptOptions = {}): Attempt {
  const subject = options.subject ?? DEFAULT_SUBJECT
  const count = options.limit ?? getSubjectMeta(subject).examQuestionCount
  const families = groupQuestionsByFamily(questions)
  if (families.size < count) throw new Error(`Для пробного экзамена нужно не менее ${count} семейств`)

  const random = options.random ?? Math.random
  const selected = shuffle([...families.values()], random)
    .slice(0, count)
    .map((family) => randomItem(family, random))

  return buildAttempt(selected, 'exam', 'Пробный экзамен', null, options)
}

export function createVariantAttempt(
  questions: Question[],
  variant: number,
  title: string,
  options: AttemptOptions = {},
): Attempt {
  const selected = questions.filter((question) => question.variant === variant)
  if (selected.length === 0) throw new Error(`В варианте «${title}» нет заданий`)
  return buildAttempt(selected, 'exam', title, null, options)
}

export function createTopicAttempt(questions: Question[], topic: string, options: AttemptOptions = {}): Attempt {
  const requestedCount = options.limit ?? TOPIC_QUESTION_COUNT
  const storedTopic = getStoredTopic(topic, options.subject ?? DEFAULT_SUBJECT)
  const matching = questions.filter((question) => question.topic === storedTopic)
  const families = groupQuestionsByFamily(matching)
  const count = Math.min(requestedCount, matching.length)
  if (count < 1 || matching.length < count) throw new Error(`В теме «${getDisplayTopic(storedTopic)}» меньше ${count} заданий`)

  const random = options.random ?? Math.random
  const selected = shuffle([...families.values()], random)
    .slice(0, count)
    .map((family) => randomItem(family, random))
  const selectedIds = new Set(selected.map((question) => question.id))

  if (selected.length < count) {
    const remaining = shuffle(matching.filter((question) => !selectedIds.has(question.id)), random)
    selected.push(...remaining.slice(0, count - selected.length))
  }

  return buildAttempt(selected, 'topic', getDisplayTopic(storedTopic), storedTopic, options)
}

export function createRetryAttempt(previous: Attempt, questions: Question[], options: AttemptOptions = {}): Attempt | null {
  const byId = new Map(questions.map((question) => [question.id, question]))
  const missed = previous.questionIds
    .filter((id) => {
      const question = byId.get(id)
      return !question || !isAnswerProvided(previous.answers[id]) || !isAnswerCorrect(question, previous.answers[id])
    })
    .map((id) => byId.get(id))
    .filter((question): question is Question => question !== undefined)

  if (missed.length === 0) return null
  const title = previous.topic ? `Повтор ошибок · ${getDisplayTopic(previous.topic)}` : 'Повтор ошибок'
  return buildAttempt(missed, 'retry', title, previous.topic, { ...options, subject: previous.subject })
}

export function gradeAttempt(attempt: Attempt, questionsById: Map<string, Question>): AttemptSummary {
  let correct = 0
  let skipped = 0
  const missedQuestionIds: string[] = []

  for (const id of attempt.questionIds) {
    const question = questionsById.get(id)
    const answer = attempt.answers[id]
    if (!isAnswerProvided(answer)) {
      skipped += 1
      missedQuestionIds.push(id)
    } else if (question && isAnswerCorrect(question, answer)) {
      correct += 1
    } else {
      missedQuestionIds.push(id)
    }
  }

  const total = attempt.questionIds.length
  const incorrect = total - correct - skipped
  const finishedAt = attempt.finishedAt ?? Date.now()

  return {
    attemptId: attempt.id,
    total,
    correct,
    incorrect,
    skipped,
    score: total ? Math.round((correct / total) * 1_000) / 10 : 0,
    elapsedMs: Math.max(0, finishedAt - attempt.startedAt),
    hintCount: new Set(attempt.hintsUsed).size,
    missedQuestionIds,
  }
}

export function isAttemptExpired(attempt: Attempt, now = Date.now()): boolean {
  return attempt.endsAt !== null && now >= attempt.endsAt
}

export function setAnswer(attempt: Attempt, questionId: string, originalOptionIndex: number): Attempt {
  if (!attempt.questionIds.includes(questionId)) throw new Error('Задание не входит в эту попытку')
  const optionCount = attempt.optionOrders[questionId]?.length ?? 0
  if (!Number.isInteger(originalOptionIndex) || originalOptionIndex < 0 || originalOptionIndex >= optionCount) {
    throw new RangeError(`Индекс ответа должен быть от 0 до ${optionCount - 1}`)
  }
  return { ...attempt, answers: { ...attempt.answers, [questionId]: originalOptionIndex } }
}

export function toggleMultiAnswer(attempt: Attempt, questionId: string, originalOptionIndex: number): Attempt {
  if (!attempt.questionIds.includes(questionId)) throw new Error('Задание не входит в эту попытку')
  const optionCount = attempt.optionOrders[questionId]?.length ?? 0
  if (!Number.isInteger(originalOptionIndex) || originalOptionIndex < 0 || originalOptionIndex >= optionCount) {
    throw new RangeError(`Индекс ответа должен быть от 0 до ${optionCount - 1}`)
  }
  const current = attempt.answers[questionId]
  const currentList = Array.isArray(current) ? current : current !== null && current !== undefined ? [current] : []
  const nextList = currentList.includes(originalOptionIndex)
    ? currentList.filter((item) => item !== originalOptionIndex)
    : [...currentList, originalOptionIndex].sort((a, b) => a - b)
  return {
    ...attempt,
    answers: { ...attempt.answers, [questionId]: nextList.length > 0 ? nextList : null },
  }
}

export function setCurrentQuestion(attempt: Attempt, index: number): Attempt {
  if (!Number.isInteger(index) || index < 0 || index >= attempt.questionIds.length) return attempt
  return { ...attempt, currentIndex: index }
}

export function recordHintUse(attempt: Attempt, questionId: string): Attempt {
  if (!attempt.questionIds.includes(questionId) || attempt.hintsUsed.includes(questionId)) return attempt
  return { ...attempt, hintsUsed: [...attempt.hintsUsed, questionId] }
}
