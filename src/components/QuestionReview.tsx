import { useState } from 'react'
import { ChevronDown, CircleCheck, CircleX, Minus } from 'lucide-react'
import { MathContent } from './MathContent'
import { getCorrectIndices, isAnswerCorrect, isAnswerProvided } from '../domain/attempts'
import { getDisplayTopic } from '../domain/topics'
import type { Attempt, Question } from '../domain/types'

export type ReviewStatus = 'correct' | 'incorrect' | 'skipped'

export function QuestionReview({ attempt, question, number }: { attempt: Attempt; question: Question; number: number }) {
  const [open, setOpen] = useState(false)
  const rawSelected = attempt.answers[question.id]
  const selectedIndices = Array.isArray(rawSelected)
    ? rawSelected
    : rawSelected !== null && rawSelected !== undefined ? [rawSelected] : []
  const correctIndices = getCorrectIndices(question)
  const status: ReviewStatus = !isAnswerProvided(rawSelected)
    ? 'skipped'
    : isAnswerCorrect(question, rawSelected) ? 'correct' : 'incorrect'

  const stateColors = {
    correct: 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900 dark:bg-emerald-950/25',
    incorrect: 'border-red-200 bg-red-50/60 dark:border-red-900 dark:bg-red-950/20',
    skipped: 'border-[var(--line)] bg-[var(--surface)]',
  }
  const statusCopy = {
    correct: 'Верно',
    incorrect: 'Ошибка',
    skipped: 'Пропуск',
  }

  return (
    <article className={`overflow-hidden rounded-2xl border ${stateColors[status]}`}>
      <button
        className="flex min-h-[60px] w-full items-center gap-3 px-4 py-3 text-left sm:px-5"
        type="button"
        aria-expanded={open}
        aria-label={`Разбор задания ${number}: ${statusCopy[status]}`}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--surface)] text-[var(--muted)]">
          {status === 'correct' ? <CircleCheck size={18} className="text-emerald-600" aria-hidden="true" /> : status === 'incorrect' ? <CircleX size={18} className="text-red-600" aria-hidden="true" /> : <Minus size={18} aria-hidden="true" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">Задание {number}</span>
          <span className="block truncate text-xs text-[var(--muted)]">{getDisplayTopic(question.topic)}{question.subtopic && question.subtopic !== question.topic ? ` · ${question.subtopic}` : ''}</span>
        </span>
        <span className={`hidden shrink-0 text-xs font-semibold sm:block ${status === 'correct' ? 'text-emerald-700 dark:text-emerald-300' : status === 'incorrect' ? 'text-red-700 dark:text-red-300' : 'text-[var(--muted)]'}`}>{statusCopy[status]}</span>
        <ChevronDown className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} size={18} aria-hidden="true" />
      </button>
      {open && (
        <div className="border-t border-[var(--line)] px-4 pb-5 pt-4 sm:px-5">
          <div className="mb-5 text-sm leading-7">
            <MathContent content={question.question} />
            {question.image && <img className="question-diagram" src={question.image} alt="Иллюстрация к заданию" />}
          </div>
          <div className="space-y-2" aria-label="Все варианты ответа">
            {attempt.optionOrders[question.id].map((optionIndex, displayIndex) => {
              const isCorrect = correctIndices.includes(optionIndex)
              const isSelected = selectedIndices.includes(optionIndex)
              const tone = isCorrect
                ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100'
                : isSelected
                  ? 'border-red-300 bg-red-50 text-red-950 dark:border-red-800 dark:bg-red-950/35 dark:text-red-100'
                  : 'border-[var(--line)] bg-[var(--surface)]'
              return (
                <div className={`flex min-h-12 items-start gap-3 rounded-xl border px-3 py-2.5 text-sm ${tone}`} key={optionIndex}>
                  <span className="grid size-6 shrink-0 place-items-center rounded-md bg-[var(--surface-soft)] text-xs font-bold">{String.fromCharCode(65 + displayIndex)}</span>
                  <span className="min-w-0 flex-1"><MathContent content={question.options[optionIndex]} /></span>
                  {isSelected && <span className="shrink-0 text-xs font-semibold">Ваш ответ</span>}
                  {isCorrect && <span className="shrink-0 text-xs font-semibold">Правильный</span>}
                </div>
              )
            })}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-[var(--surface)] p-3">
              <h3 className="text-xs font-semibold text-[var(--muted)]">Ваш ответ</h3>
              <div className="mt-1 space-y-1 text-sm font-medium">
                {selectedIndices.length === 0
                  ? 'Не дан'
                  : selectedIndices.map((idx) => <MathContent key={idx} content={question.options[idx]} />)}
              </div>
            </div>
            <div className="rounded-xl bg-[var(--surface)] p-3">
              <h3 className="text-xs font-semibold text-[var(--muted)]">Правильный ответ</h3>
              <div className="mt-1 space-y-1 text-sm font-medium">
                {correctIndices.map((idx) => <MathContent key={idx} content={question.options[idx]} />)}
              </div>
            </div>
          </div>
          {question.formula && (
            <div className="mt-3 rounded-xl bg-[var(--surface)] p-3 sm:p-4">
              <h3 className="text-xs font-semibold text-[var(--muted)]">Формула</h3>
              <div className="mt-2 text-sm leading-6"><MathContent content={question.formula} /></div>
            </div>
          )}
          <div className="mt-3 rounded-xl bg-[var(--surface)] p-3 sm:p-4">
            <h3 className="text-xs font-semibold text-[var(--muted)]">Решение</h3>
            <div className="mt-2 text-sm leading-6"><MathContent content={question.solution} /></div>
          </div>
        </div>
      )}
    </article>
  )
}
