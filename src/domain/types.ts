export interface Question {
  id: string
  parent_id?: string | null
  source: string
  variant?: number
  type: string
  topic: string
  subtopic: string
  duplicate_group_id?: string | null
  difficulty?: number | string
  image?: string
  question: string
  options: string[]
  correct_index: number
  correct_indices?: number[]
  hint: string
  formula: string
  solution: string
  verification_status: string
}

export type AttemptMode = 'exam' | 'topic' | 'retry'
export type AttemptStatus = 'active' | 'completed'
export type Subject = 'ict' | 'infsec' | 'calculus' | 'kb2615-ict' | 'kb2615-calculus'
export type SubjectIcon = 'ict' | 'infsec' | 'calculus'

export type AttemptAnswer = number | number[] | null

export interface Attempt {
  id: string
  subject: Subject
  mode: AttemptMode
  title: string
  topic: string | null
  questionIds: string[]
  optionOrders: Record<string, number[]>
  answers: Record<string, AttemptAnswer>
  currentIndex: number
  startedAt: number
  endsAt: number | null
  finishedAt: number | null
  hintsUsed: string[]
  status: AttemptStatus
}

export interface AttemptSummary {
  attemptId: string
  total: number
  correct: number
  incorrect: number
  skipped: number
  score: number
  elapsedMs: number
  hintCount: number
  missedQuestionIds: string[]
}

export type Theme = 'light' | 'dark'

export interface PersistedState {
  version: 1
  theme: Theme
  activeAttempt: Attempt | null
  history: Attempt[]
}
