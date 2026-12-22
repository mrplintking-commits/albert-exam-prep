import type { Subject, SubjectIcon } from './types'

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
  homePath: string
  path: string
  historyPath: string
  storageKey: string
  icon: SubjectIcon
  available: boolean
  optionsLabel: string
  examQuestionCount: number
  examDurationMinutes: number
  variants?: VariantDefinition[]
}

export const MAIN_SUBJECTS: Subject[] = ['ict', 'infsec', 'calculus']
export const KB2615_SUBJECTS: Subject[] = ['kb2615-ict', 'kb2615-calculus']
export const SUBJECTS: Subject[] = [...MAIN_SUBJECTS, ...KB2615_SUBJECTS]
export const DEFAULT_SUBJECT: Subject = 'ict'

export const SUBJECT_META: Record<Subject, SubjectMeta> = {
  ict: {
    id: 'ict',
    title: 'Информационные технологии (ИКТ)',
    dativeTitle: 'ИКТ',
    description: '144 задания · 8 тем чисто по всем лекциям (Lecture 3–10)',
    dashboardDescription: 'Вопросы в формате экзамена (5 вариантов ответа A–E), составленные и извлечённые исключительно из всех 8 лекций курса ICT (Lecture 3–10): командная строка, таблицы, SQL, системы счисления, кодирование, сети, кибербезопасность и веб.',
    homePath: '/',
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
    homePath: '/',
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
    homePath: '/',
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
  'kb2615-ict': {
    id: 'kb2615-ict',
    title: 'ИКТ (2615КБ)',
    dativeTitle: 'ИКТ (2615КБ)',
    description: '280 заданий · 15 тем по базе Platonus',
    dashboardDescription: 'Полная база из 280 экзаменационных вопросов (5 вариантов A–E) по 15 разделам ИКТ (Platonus) для группы 2615КБ.',
    homePath: '/2615кб',
    path: '/2615kb/ict',
    historyPath: '/2615kb/ict/history',
    storageKey: 'albert:kb2615-ict:state:v1',
    icon: 'ict',
    available: true,
    optionsLabel: '5 вариантов ответа',
    examQuestionCount: 30,
    examDurationMinutes: 45,
  },
  'kb2615-calculus': {
    id: 'kb2615-calculus',
    title: 'Математический анализ (2615КБ)',
    dativeTitle: 'математическому анализу (2615КБ)',
    description: '60 заданий · 6 тем (множества, пределы, производные, интегралы, площади, ряды и ДУ)',
    dashboardDescription: 'Экзаменационные задания по матанализу для группы 2615КБ: множества, пределы, неявные/параметрические производные, касательные, интегралы, площади, ряды и ДУ.',
    homePath: '/2615кб',
    path: '/2615kb/calculus',
    historyPath: '/2615kb/calculus/history',
    storageKey: 'albert:kb2615-calculus:state:v1',
    icon: 'calculus',
    available: true,
    optionsLabel: '5 вариантов ответа',
    examQuestionCount: 25,
    examDurationMinutes: 70,
  },
}

export function getSubjectMeta(subject: Subject): SubjectMeta {
  return SUBJECT_META[subject]
}
