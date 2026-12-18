import { useMemo, useState } from 'react'
import { ArrowLeft, BookOpenCheck, Clock3, Lightbulb, RotateCcw } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { QuestionReview, type ReviewStatus } from '../components/QuestionReview'
import { ScoreRing } from '../components/ScoreRing'
import { getQuestionMapForSubject, getQuestionsForSubject } from '../data/questions'
import { createRetryAttempt, gradeAttempt, isAnswerCorrect, isAnswerProvided, isAttemptExpired } from '../domain/attempts'
import { clearActiveAttempt, completeAttempt, loadState, saveActiveAttempt } from '../domain/storage'
import { getSubjectMeta, SUBJECTS } from '../domain/subjects'
import type { Attempt } from '../domain/types'

type ResultFilter = 'all' | ReviewStatus
const filters: { id: ResultFilter; label: string }[] = [
  { id: 'all', label: 'Все' },
  { id: 'correct', label: 'Верные' },
  { id: 'incorrect', label: 'Ошибки' },
  { id: 'skipped', label: 'Пропуски' },
]

function findAttempt(id: string | undefined): Attempt | null {
  if (!id) return null
  for (const subject of SUBJECTS) {
    const attempt = loadState(window.localStorage, subject).history.find((item) => item.id === id)
    if (attempt) return attempt
  }
  return null
}

function formatElapsed(milliseconds: number): string {
  const seconds = Math.floor(milliseconds / 1_000)
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
}

export function ResultsPage() {
  const { attemptId } = useParams()
  const navigate = useNavigate()
  const attempt = useMemo(() => findAttempt(attemptId), [attemptId])
  const [filter, setFilter] = useState<ResultFilter>('all')
  const [pendingRetry, setPendingRetry] = useState<Attempt | null>(null)
  const [storageError, setStorageError] = useState<string | null>(null)

  if (!attempt) {
    return <main className="page-container py-12"><section className="surface mx-auto max-w-lg rounded-2xl p-6 text-center"><h1 className="text-xl font-semibold">Результат не найден</h1><p className="mt-2 text-sm text-[var(--muted)]">Попытка отсутствует в истории этого браузера.</p><Link className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white" to="/history">Открыть историю</Link></section></main>
  }

  const subjectQuestionsById = getQuestionMapForSubject(attempt.subject)
  const summary = gradeAttempt(attempt, subjectQuestionsById)
  const results = attempt.questionIds.map((id, index) => {
    const question = subjectQuestionsById.get(id)
    const answer = attempt.answers[id]
    const status: ReviewStatus = !isAnswerProvided(answer)
      ? 'skipped'
      : question && isAnswerCorrect(question, answer) ? 'correct' : 'incorrect'
    return { id, index, question, status }
  }).filter((item) => item.question && (filter === 'all' || item.status === filter))

  const startRetry = (replaceAttemptId?: string) => {
    if (replaceAttemptId) clearActiveAttempt(window.localStorage, replaceAttemptId, attempt.subject)
    if (loadState(window.localStorage, attempt.subject).activeAttempt) {
      setStorageError('Другая попытка уже запущена в соседней вкладке. Перейдите к ней и повторите действие.')
      setPendingRetry(null)
      return
    }
    const next = createRetryAttempt(attempt, getQuestionsForSubject(attempt.subject))
    if (!next) return
    if (!saveActiveAttempt(window.localStorage, next, attempt.subject)) {
      setStorageError('Не удалось сохранить повтор. Проверьте доступное место в хранилище браузера.')
      setPendingRetry(null)
      return
    }
    setStorageError(null)
    setPendingRetry(null)
    navigate(`/quiz/${next.id}`)
  }

  const retry = () => {
    const active = loadState(window.localStorage, attempt.subject).activeAttempt
    if (active && isAttemptExpired(active)) {
      const nextState = completeAttempt(window.localStorage, { ...active, status: 'completed', finishedAt: active.endsAt ?? Date.now() }, attempt.subject)
      if (!nextState.history.some((item) => item.id === active.id)) {
        setStorageError('Не удалось сохранить результат завершившегося экзамена. Освободите место и повторите действие.')
        return
      }
      startRetry()
      return
    }
    if (active) {
      setPendingRetry(active)
      return
    }
    startRetry()
  }

  return (
    <main className="page-container py-5 sm:py-8">
      <Link to={getSubjectMeta(attempt.subject).historyPath} className="mb-5 inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-medium text-[var(--muted)] hover:text-blue-700 dark:hover:text-blue-300"><ArrowLeft size={16} aria-hidden="true" /> История тестов</Link>

      {storageError && <p className="mb-4 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-900 dark:border-red-900 dark:bg-red-950/50 dark:text-red-100" role="alert">{storageError}</p>}

      <section className="surface rounded-2xl p-4 sm:p-6" aria-labelledby="result-heading">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:gap-6 sm:text-left">
          <ScoreRing score={summary.score} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-300">{attempt.title}</p>
            <h1 id="result-heading" className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Результат теста</h1>
            <p className="mt-2 text-sm text-[var(--muted)]">{summary.correct} из {summary.total} заданий выполнено верно</p>
            <div className="mt-4 grid w-full grid-cols-3 gap-2 sm:max-w-md">
              <div className="rounded-xl bg-emerald-50 px-2 py-3 text-center dark:bg-emerald-950/40"><div className="text-xl font-bold text-emerald-800 dark:text-emerald-200">{summary.correct}</div><div className="text-[11px] leading-4 text-emerald-800 dark:text-emerald-200">Правильные</div></div>
              <div className="rounded-xl bg-red-50 px-2 py-3 text-center dark:bg-red-950/40"><div className="text-xl font-bold text-red-800 dark:text-red-200">{summary.incorrect}</div><div className="text-[11px] leading-4 text-red-800 dark:text-red-200">Ошибки</div></div>
              <div className="rounded-xl bg-slate-100 px-2 py-3 text-center dark:bg-slate-800"><div className="text-xl font-bold">{summary.skipped}</div><div className="text-[11px] leading-4 text-[var(--muted)]">Пропуски</div></div>
            </div>
            <div className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-[var(--muted)] sm:justify-start">
              <span className="inline-flex items-center gap-1.5"><Clock3 size={14} aria-hidden="true" /> Время: {formatElapsed(summary.elapsedMs)}</span>
              <span className="inline-flex items-center gap-1.5"><Lightbulb size={14} aria-hidden="true" /> Подсказки: {summary.hintCount}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-6" aria-labelledby="review-heading">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="review-heading" className="text-xl font-semibold">Разбор заданий</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">Откройте карточку, чтобы посмотреть решение</p>
          </div>
          <div className="flex max-w-full gap-1 overflow-x-auto rounded-xl bg-[var(--surface-soft)] p-1" role="group" aria-label="Фильтры заданий">
            {filters.map((item) => <button key={item.id} type="button" className={`min-h-11 min-w-11 shrink-0 rounded-lg px-1 text-xs font-semibold transition sm:px-3 ${filter === item.id ? 'bg-[var(--surface)] text-blue-700 shadow-sm dark:text-blue-300' : 'text-[var(--muted)] hover:text-[var(--ink)]'}`} aria-pressed={filter === item.id} onClick={() => setFilter(item.id)}>{item.label}</button>)}
          </div>
        </div>
        <div className="space-y-3">
          {results.map(({ id, index, question }) => <QuestionReview key={id} attempt={attempt} question={question!} number={index + 1} />)}
          {results.length === 0 && <div className="surface rounded-2xl p-6 text-center text-sm text-[var(--muted)]">В этой категории заданий нет.</div>}
        </div>
      </section>

      <nav className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-3" aria-label="Действия после теста">
        {summary.missedQuestionIds.length > 0 && <button className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400 sm:col-span-1" type="button" onClick={retry}><RotateCcw size={16} aria-hidden="true" /> Повторить ошибки</button>}
        <Link className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 text-sm font-semibold hover:border-blue-300" to={getSubjectMeta(attempt.subject).path}><BookOpenCheck size={16} aria-hidden="true" /> Новый тест</Link>
        <Link className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 text-sm font-semibold hover:border-blue-300" to={getSubjectMeta(attempt.subject).homePath}>На главную</Link>
      </nav>

      {pendingRetry && <div className="fixed inset-0 z-40 grid place-items-center bg-slate-950/45 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPendingRetry(null) }}>
        <section className="surface w-full max-w-md rounded-2xl p-5" role="dialog" aria-modal="true" aria-labelledby="retry-replace-title">
          <h2 id="retry-replace-title" className="text-lg font-semibold">Есть незавершённый тест</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">Продолжить «{pendingRetry.title}» или заменить эту попытку повтором ошибок?</p>
          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button className="min-h-11 rounded-xl border border-[var(--line)] px-4 text-sm font-medium" type="button" onClick={() => setPendingRetry(null)}>Остаться здесь</button>
            <button className="min-h-11 rounded-xl border border-[var(--line)] px-4 text-sm font-medium" type="button" onClick={() => navigate(`/quiz/${pendingRetry.id}`)}>Продолжить текущий тест</button>
            <button className="min-h-11 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700" type="button" onClick={() => startRetry(pendingRetry.id)}>Начать повтор ошибок</button>
          </div>
        </section>
      </div>}
    </main>
  )
}
