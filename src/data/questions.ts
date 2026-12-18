import ictQuestionData from './ict-questions.json'
import infsecQuestionData from './infsec-questions.json'
import calculusQuestionData from './calculus-questions.json'
import type { Question, Subject } from '../domain/types'

export const ictQuestions = ictQuestionData as Question[]
export const infsecQuestions = infsecQuestionData as Question[]
export const calculusQuestions = calculusQuestionData as Question[]

export const questionsBySubject: Record<Subject, Question[]> = {
  ict: ictQuestions,
  infsec: infsecQuestions,
  calculus: calculusQuestions,
}

export const ictQuestionsById = new Map(ictQuestions.map((question) => [question.id, question]))
export const infsecQuestionsById = new Map(infsecQuestions.map((question) => [question.id, question]))
export const calculusQuestionsById = new Map(calculusQuestions.map((question) => [question.id, question]))

const questionMapsBySubject: Record<Subject, Map<string, Question>> = {
  ict: ictQuestionsById,
  infsec: infsecQuestionsById,
  calculus: calculusQuestionsById,
}

export function getQuestionsForSubject(subject: Subject): Question[] {
  return questionsBySubject[subject]
}

export function getQuestionMapForSubject(subject: Subject): Map<string, Question> {
  return questionMapsBySubject[subject]
}
