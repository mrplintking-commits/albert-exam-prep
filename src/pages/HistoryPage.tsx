import { ArrowLeft, ArrowRight, Clock3, History } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getQuestionMapForSubject } from '../data/questions'
import { gradeAttempt } from '../domain/attempts'
import { loadState } from '../domain/storage'
import { DEFAULT_SUBJECT, getSubjectMeta } from '../domain/subjects'
import { getDisplayTopic } from '../domain/topics'
import type { Subject } from '../domain/types'

function formatElapsed(milliseconds: number): string {
  const seconds = Math.floor(milliseconds / 1_000)
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
}

function formatDate(timestamp: number): string {
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(timestamp))
}

export function HistoryPage({ subject = DEFAULT_SUBJECT }: { subject?: Subject }) {
  const history = loadState(window.localStorage, subject).history
  const meta = getSubjectMeta(subject)
  const title = meta.title
  const subjectCase = meta.dativeTitle
  const subjectPath = meta.path
  const questionsById = getQuestionMapForSubject(subject)

  return (
    <main className="page-container py-5 sm:py-8">
      <Link to={subjectPath} className="mb-5 inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-medium text-[var(--muted)] hover:text-blue-700 dark:hover:text-blue-300"><ArrowLeft size={16} aria-hidden="true" /> К {subjectCase}</Link>
      <div className="mb-5 flex items-end justify-between gap-3">
        <div><p className="text-xs font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-300">{title}</p><h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">История тестов</h1></div>
        <span className="hidden size-11 place-items-center rounded-xl bg-[var(--surface)] text-blue-700 dark:text-blue-300 sm:grid"><History size={20} aria-hidden="true" /></span>
      </div>

      {history.length === 0 ? (
        <section className="surface rounded-2xl p-6 text-center sm:p-10">
          <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-[var(--surface-soft)] text-blue-700 dark:text-blue-300"><History size={22} aria-hidden="true" /></div>
          <h2 className="mt-4 text-lg font-semibold">Завершённых тестов пока нет</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">После первого теста здесь появятся результаты и история попыток.</p>
          <Link className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700" to={subjectPath}>К {subjectCase} <ArrowRight size={15} aria-hidden="true" /></Link>
        </section>
      ) : (
        <section className="space-y-3" aria-label="Завершённые попытки">
          {history.map((attempt) => {
            const summary = gradeAttempt(attempt, questionsById)
            return (
              <article className="surface flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5" key={attempt.id}>
                <div className="min-w-0">
                  <p className="text-xs text-[var(--muted)]">{formatDate(attempt.finishedAt ?? attempt.startedAt)}</p>
                  <h2 className="mt-1 truncate text-base font-semibold">{attempt.mode === 'exam' ? 'Пробный экзамен' : attempt.mode === 'retry' ? 'Повтор ошибок' : 'Тематический тест'}</h2>
                  {attempt.topic && <p className="mt-1 text-xs text-[var(--muted)]">Тема: {getDisplayTopic(attempt.topic)}</p>}
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--muted)]">
                    <span>{summary.score.toLocaleString('ru-RU')} баллов</span>
                    <span>{summary.correct} из {summary.total} верно</span>
                    <span className="inline-flex items-center gap-1"><Clock3 size={13} aria-hidden="true" />{formatElapsed(summary.elapsedMs)}</span>
                  </div>
                </div>
                <Link className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-[var(--line)] px-4 text-sm font-semibold hover:border-blue-300 hover:text-blue-700 dark:hover:text-blue-300" to={`/results/${attempt.id}`} aria-label="Открыть разбор">Открыть разбор <ArrowRight size={15} aria-hidden="true" /></Link>
              </article>
            )
          })}
        </section>
      )}
    </main>
  )
}
