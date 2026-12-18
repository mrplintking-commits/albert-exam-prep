import ictQuestionData from './ict-questions.json'
import infsecQuestionData from './infsec-questions.json'
import calculusQuestionData from './calculus-questions.json'
import kb2615IctQuestionData from './kb2615-ict-questions.json'
import kb2615CalculusQuestionData from './kb2615-calculus-questions.json'
import type { Question, Subject } from '../domain/types'

export const ictQuestions = ictQuestionData as Question[]
export const infsecQuestions = infsecQuestionData as Question[]
export const calculusQuestions = calculusQuestionData as Question[]
export const kb2615IctQuestions = kb2615IctQuestionData as Question[]
export const kb2615CalculusQuestions = kb2615CalculusQuestionData as Question[]

export const questionsBySubject: Record<Subject, Question[]> = {
  ict: ictQuestions,
  infsec: infsecQuestions,
  calculus: calculusQuestions,
  'kb2615-ict': kb2615IctQuestions,
  'kb2615-calculus': kb2615CalculusQuestions,
}

export const ictQuestionsById = new Map(ictQuestions.map((question) => [question.id, question]))
export const infsecQuestionsById = new Map(infsecQuestions.map((question) => [question.id, question]))
export const calculusQuestionsById = new Map(calculusQuestions.map((question) => [question.id, question]))
export const kb2615IctQuestionsById = new Map(kb2615IctQuestions.map((question) => [question.id, question]))
export const kb2615CalculusQuestionsById = new Map(kb2615CalculusQuestions.map((question) => [question.id, question]))

const questionMapsBySubject: Record<Subject, Map<string, Question>> = {
  ict: ictQuestionsById,
  infsec: infsecQuestionsById,
  calculus: calculusQuestionsById,
  'kb2615-ict': kb2615IctQuestionsById,
  'kb2615-calculus': kb2615CalculusQuestionsById,
}

export function getQuestionsForSubject(subject: Subject): Question[] {
  return questionsBySubject[subject]
}

export function getQuestionMapForSubject(subject: Subject): Map<string, Question> {
  return questionMapsBySubject[subject]
}
