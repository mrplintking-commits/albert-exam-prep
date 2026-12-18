import type { Subject } from './types'

export interface VariantDefinition {
  id: number
  label: string
  description: string
}

export interface SubjectMeta {
  id: Subject
  title: string
  dativeTitle: string
  description: string
  dashboardDescription: string
  path: string
  historyPath: string
  storageKey: string
  icon: Subject
  available: boolean
  optionsLabel: string
  examQuestionCount: number
  examDurationMinutes: number
  variants?: VariantDefinition[]
}

export const SUBJECTS: Subject[] = ['ict', 'infsec', 'calculus']
export const DEFAULT_SUBJECT: Subject = 'ict'

export const SUBJECT_META: Record<Subject, SubjectMeta> = {
  ict: {
    id: 'ict',
    title: 'Информационные технологии (ИКТ)',
    dativeTitle: 'ИКТ',
    description: '172 задания · 8 тем по всем лекциям и вариантам сессии',
    dashboardDescription: 'Вопросы в формате экзамена (5 вариантов ответа A–E) по всем 8 лекциям курса ICT: командная строка, таблицы, SQL, системы счисления, кодирование, сети, кибербезопасность и веб.',
    path: '/ict',
    historyPath: '/ict/history',
    storageKey: 'albert:ict:state:v1',
    icon: 'ict',
    available: true,
    optionsLabel: '5 вариантов ответа',
    examQuestionCount: 30,
    examDurationMinutes: 45,
  },
  infsec: {
    id: 'infsec',
    title: 'Информационная безопасность',
    dativeTitle: 'информационной безопасности',
    description: '158 заданий · 7 чекпоинтов (1 или 2–3 варианта ответа, без сопоставлений)',
    dashboardDescription: 'Экзаменационные вопросы по 7 чекпоинтам Cisco Cybersecurity: одиночный и множественный выбор (2–3 ответа), 30 вопросов из всех тем.',
    path: '/infsec',
    historyPath: '/infsec/history',
    storageKey: 'albert:infsec:state:v1',
    icon: 'infsec',
    available: true,
    optionsLabel: '1 или 2–3 правильных ответа',
    examQuestionCount: 30,
    examDurationMinutes: 45,
  },
  calculus: {
    id: 'calculus',
    title: 'Математический анализ',
    dativeTitle: 'математическому анализу',
    description: '3 варианта по 25 заданий (70 мин) · 75 заданий по 5 темам',
    dashboardDescription: 'Экзаменационный формат: 3 отдельных варианта по 25 заданий на 70 минут, а также случайный пробный экзамен и тесты по темам.',
    path: '/calculus',
    historyPath: '/calculus/history',
    storageKey: 'albert:calculus:state:v1',
    icon: 'calculus',
    available: true,
    optionsLabel: '5 вариантов ответа',
    examQuestionCount: 25,
    examDurationMinutes: 70,
    variants: [
      { id: 1, label: 'Вариант 1', description: 'Sample paper + 5 типовых заданий' },
      { id: 2, label: 'Вариант 2', description: '25 новых заданий по всем темам' },
      { id: 3, label: 'Вариант 3', description: '25 новых заданий по всем темам' },
    ],
  },
}

export function getSubjectMeta(subject: Subject): SubjectMeta {
  return SUBJECT_META[subject]
}
