import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, CheckSquare, Clock3, Flag, ListChecks, Square } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ConfirmFinishDialog } from '../components/ConfirmFinishDialog'
import { HintPanel } from '../components/HintPanel'
import { MathContent } from '../components/MathContent'
import { QuestionNavigator } from '../components/QuestionNavigator'
import { completeAttempt, getStorageKeyForSubject, loadState, updateActiveAttempt } from '../domain/storage'
import { DEFAULT_SUBJECT, getSubjectMeta, SUBJECTS } from '../domain/subjects'
import { getDisplayTopic } from '../domain/topics'
import { getCorrectIndices, isAnswerProvided, isAttemptExpired, isMultiChoiceQuestion, recordHintUse, setAnswer, setCurrentQuestion, toggleMultiAnswer } from '../domain/attempts'
import type { Attempt } from '../domain/types'
import { getQuestionMapForSubject } from '../data/questions'
import { getHintPresentation } from '../domain/hint-policy'

function findAttempt(attemptId: string | undefined): Attempt | null {
  if (!attemptId) return null
  for (const subject of SUBJECTS) {
    const state = loadState(window.localStorage, subject)
    if (state.activeAttempt?.id === attemptId) return state.activeAttempt
    const completed = state.history.find((attempt) => attempt.id === attemptId)
    if (completed) return completed
  }
  return null
}

function formatClock(milliseconds: number): string {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1_000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function QuizPage() {
  const { attemptId } = useParams()
  const navigate = useNavigate()
  const [attempt, setAttempt] = useState<Attempt | null>(() => findAttempt(attemptId))
  const [now, setNow] = useState(() => Date.now())
  const [hintOpen, setHintOpen] = useState(false)
  const [finishOpen, setFinishOpen] = useState(false)
  const [storageError, setStorageError] = useState<string | null>(null)
  const completedId = useRef<string | null>(null)

  const finishAttempt = useCallback((source: Attempt, finishedAt = Date.now()) => {
    if (completedId.current === source.id || source.status === 'completed') return
    const subject = source.subject
    const latest = loadState(window.localStorage, subject).activeAttempt
    if (!latest || latest.id !== source.id) {
      const savedResult = findAttempt(source.id)
      setAttempt(savedResult)
      return
    }
    const finalTime = latest.endsAt !== null && finishedAt >= latest.endsAt ? latest.endsAt : finishedAt
    const completed: Attempt = { ...latest, status: 'completed', finishedAt: finalTime }
    const nextState = completeAttempt(window.localStorage, completed, subject)
    const saved = nextState.history.find((item) => item.id === source.id)
    if (!saved) {
      setStorageError('Не удалось сохранить результат. Освободите место в хранилище браузера и повторите сохранение.')
      return
    }
    completedId.current = source.id
    setStorageError(null)
    setAttempt(saved)
    setFinishOpen(false)
    navigate(`/results/${source.id}`, { replace: true })
  }, [navigate])

  useEffect(() => {
    if (!attempt || attempt.status === 'completed') return
    if (attempt.endsAt === null) return
    const timer = window.setInterval(() => setNow(Date.now()), 1_000)
    return () => window.clearInterval(timer)
  }, [attempt])

  useEffect(() => {
    if (!attempt || attempt.status === 'completed' || storageError || !isAttemptExpired(attempt, now)) return
    const timer = window.setTimeout(() => finishAttempt(attempt, attempt.endsAt ?? now), 0)
    return () => window.clearTimeout(timer)
  }, [attempt, finishAttempt, now, storageError])

  useEffect(() => {
    if (attempt?.status === 'completed') {
      navigate(`/results/${attempt.id}`, { replace: true })
      return
    }
  }, [attempt, navigate])

  useEffect(() => {
    const syncFromAnotherTab = (event: StorageEvent) => {
      if (event.key !== null && event.key !== getStorageKeyForSubject(attempt?.subject ?? DEFAULT_SUBJECT)) return
      const subject = attempt?.subject ?? DEFAULT_SUBJECT
      const state = loadState(window.localStorage, subject)
      const latest = state.activeAttempt?.id === attempt?.id
        ? state.activeAttempt
        : state.history.find((item) => item.id === attempt?.id) ?? null
      setAttempt(latest)
    }
    window.addEventListener('storage', syncFromAnotherTab)
    return () => window.removeEventListener('storage', syncFromAnotherTab)
  }, [attempt?.id, attempt?.subject])

  const currentQuestionId = attempt?.questionIds[attempt.currentIndex]
  const questionMap = getQuestionMapForSubject(attempt?.subject ?? DEFAULT_SUBJECT)
  const question = currentQuestionId ? questionMap.get(currentQuestionId) : undefined
  const answeredCount = attempt?.questionIds.filter((id) => isAnswerProvided(attempt.answers[id])).length ?? 0
  const unansweredCount = (attempt?.questionIds.length ?? 0) - answeredCount
  const optionOrder = currentQuestionId ? attempt?.optionOrders[currentQuestionId] ?? question?.options.map((_, index) => index) ?? [] : []
  const displayTitle = attempt?.topic ? getDisplayTopic(attempt.topic) : getSubjectMeta(attempt?.subject ?? DEFAULT_SUBJECT).title
  const progress = attempt ? (answeredCount / attempt.questionIds.length) * 100 : 0
  const remaining = attempt?.endsAt === null || !attempt ? null : attempt.endsAt - now

  const changeAttempt = (update: (current: Attempt) => Attempt) => {
    if (!attempt) return
    const latest = loadState(window.localStorage, attempt.subject).activeAttempt
    if (!latest || latest.id !== attempt.id) {
      setAttempt(findAttempt(attempt.id))
      return
    }
    if (isAttemptExpired(latest)) {
      finishAttempt(latest, latest.endsAt ?? Date.now())
      return
    }
    const result = updateActiveAttempt(window.localStorage, latest.id, update, attempt.subject)
    if (!result) {
      setAttempt(findAttempt(attempt.id))
      return
    }
    setAttempt(result.attempt)
    setStorageError(result.saved ? null : 'Не удалось сохранить прогресс. Освободите место в хранилище браузера.')
  }

  const chooseAnswer = (originalIndex: number) => {
    if (!attempt || !currentQuestionId || !question) return
    if (isMultiChoiceQuestion(question)) {
      changeAttempt((current) => toggleMultiAnswer(current, currentQuestionId, originalIndex))
    } else {
      changeAttempt((current) => setAnswer(current, currentQuestionId, originalIndex))
    }
  }

  const moveTo = (index: number) => {
    changeAttempt((current) => setCurrentQuestion(current, index))
    setHintOpen(false)
  }

  const toggleHint = () => {
    if (!attempt || !currentQuestionId || !question) return
    if (!hintOpen) {
      changeAttempt((current) => recordHintUse(current, currentQuestionId))
    }
    setHintOpen((open) => !open)
  }

  const requestFinish = () => {
    if (!attempt) return
    const latest = loadState(window.localStorage, attempt.subject).activeAttempt
    if (!latest || latest.id !== attempt.id) {
      setAttempt(findAttempt(attempt.id))
      return
    }
    if (isAttemptExpired(latest)) {
      finishAttempt(latest, latest.endsAt ?? Date.now())
      return
    }
    setFinishOpen(true)
  }

  const answeredLabel = `${answeredCount} из ${attempt?.questionIds.length ?? 0} отвечено`

  if (!attempt) {
    return (
      <main className="page-container py-12">
        <section className="surface mx-auto max-w-lg rounded-2xl p-6 text-center">
          <h1 className="text-xl font-semibold">Попытка не найдена</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">Возможно, она была очищена в настройках браузера.</p>
          <Link className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white" to="/">На главную</Link>
        </section>
      </main>
    )
  }

  if (attempt.status === 'completed') return null
  if (!question || !currentQuestionId) return <main className="page-container py-12">Не удалось загрузить задание.</main>

  return (
    <main className="quiz-bottom-space page-container py-4 sm:py-6">
      <header className="sticky top-[68px] z-10 -mx-3 mb-4 border-y border-[var(--line)] bg-[var(--surface)]/95 px-3 py-3 backdrop-blur sm:static sm:mx-0 sm:mb-6 sm:rounded-2xl sm:border sm:p-4">
        {storageError && <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-900 dark:border-red-900 dark:bg-red-950/50 dark:text-red-100" role="alert">
          <span>{storageError}</span>
          {loadState(window.localStorage, attempt.subject).activeAttempt?.id === attempt.id && <button className="min-h-11 shrink-0 rounded-lg border border-red-300 px-3 font-semibold dark:border-red-800" type="button" onClick={() => finishAttempt(loadState(window.localStorage, attempt.subject).activeAttempt!)}>Повторить сохранение</button>}
        </div>}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[var(--muted)]">{attempt.title}</p>
            <h1 className="truncate text-lg font-semibold sm:text-xl">{displayTitle}</h1>
          </div>
          {remaining !== null && (
            <div className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-3 font-mono text-lg font-bold tabular-nums ${remaining <= 5 * 60_000 ? 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-200' : 'bg-blue-50 text-blue-800 dark:bg-blue-950 dark:text-blue-100'}`} aria-label={`Осталось ${formatClock(remaining)}`}>
              <Clock3 size={18} aria-hidden="true" /> {formatClock(remaining)}
            </div>
          )}
        </div>
        <div className="mt-3 flex items-center justify-between gap-3 text-xs text-[var(--muted)]">
          <span>Задание {attempt.currentIndex + 1} из {attempt.questionIds.length}</span>
          <span>{answeredLabel}</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800" role="progressbar" aria-label="Прогресс теста" aria-valuemin={0} aria-valuemax={attempt.questionIds.length} aria-valuenow={answeredCount}>
          <div className="h-full rounded-full bg-blue-600 transition-all dark:bg-blue-400" style={{ width: `${progress}%` }} />
        </div>
      </header>

      <details className="surface mb-4 rounded-xl p-3 lg:hidden">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-semibold">
          <ListChecks size={17} aria-hidden="true" /> Номера заданий <span className="text-sm font-normal text-[var(--muted)]">({answeredLabel})</span>
        </summary>
        <div className="pt-3"><QuestionNavigator attempt={attempt} compact onNavigate={moveTo} /></div>
      </details>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_250px]">
        <section className="surface min-w-0 rounded-2xl p-4 sm:p-6" aria-labelledby="question-heading">
          <div className="mb-4 flex items-center justify-between gap-3 text-xs font-medium text-[var(--muted)]">
            <span>{question.subtopic || getDisplayTopic(question.topic)}</span>
            {attempt.mode === 'exam' && <span className="inline-flex items-center gap-1"><Flag size={13} aria-hidden="true" /> Пробный экзамен</span>}
          </div>
          <h2 id="question-heading" className="mb-4 text-lg font-semibold leading-7 sm:text-xl">Задание {attempt.currentIndex + 1}</h2>
          <div className="mb-6 rounded-xl bg-[var(--surface-soft)] p-4 text-base leading-7 sm:p-5">
            <MathContent content={question.question} />
            {question.image && <img className="question-diagram" src={question.image} alt="Иллюстрация к заданию" />}
          </div>
          {(() => {
            const isMulti = isMultiChoiceQuestion(question)
            const requiredCount = getCorrectIndices(question).length
            const rawAnswer = attempt.answers[currentQuestionId]
            const selectedCount = Array.isArray(rawAnswer) ? rawAnswer.length : rawAnswer != null ? 1 : 0
            const tooManySelected = isMulti && selectedCount > requiredCount
            return (
              <>
                {isMulti && (
                  <div className={`mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${tooManySelected ? 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200' : 'border-blue-200 bg-blue-50/80 text-blue-800 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200'}`}>
                    <span>Несколько вариантов ответа · Выберите ровно {requiredCount}</span>
                    <span>
                      Выбрано {selectedCount} из {requiredCount}
                      {tooManySelected ? ' (снимите лишний)' : ''}
                    </span>
                  </div>
                )}
                <div className="space-y-3" role="group" aria-label="Варианты ответа">
                  {optionOrder.map((originalIndex, displayIndex) => {
                    const selected = Array.isArray(rawAnswer)
                      ? rawAnswer.includes(originalIndex)
                      : rawAnswer === originalIndex
                    const letter = String.fromCharCode(65 + displayIndex)
                    return (
                      <button
                        key={`${originalIndex}-${displayIndex}`}
                        className={`flex min-h-[60px] w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition sm:min-h-[66px] ${selected ? 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-300 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-100 dark:ring-emerald-800' : 'border-[var(--line)] bg-[var(--surface)] hover:border-blue-300 hover:bg-blue-50/50 dark:hover:border-blue-800 dark:hover:bg-blue-950/30'}`}
                        type="button"
                        aria-label={`Выбрать вариант ${letter}: ${accessibleOptionText(question.options[originalIndex])}`}
                        aria-pressed={selected}
                        data-selected={selected}
                        onClick={() => chooseAnswer(originalIndex)}
                      >
                        <span className={`grid size-8 shrink-0 place-items-center rounded-lg text-sm font-bold ${selected ? 'bg-emerald-600 text-white dark:bg-emerald-700' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}>{letter}</span>
                        <span className="min-w-0 flex-1"><MathContent content={question.options[originalIndex]} /></span>
                        {isMulti
                          ? selected
                            ? <CheckSquare size={18} className="shrink-0 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
                            : <Square size={18} className="shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
                          : selected && <Check size={17} className="shrink-0 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />}
                      </button>
                    )
                  })}
                </div>
              </>
            )
          })()}

          <HintPanel {...getHintPresentation(question)} open={hintOpen} onToggle={toggleHint} />

          <div className="quiz-mobile-footer surface mt-6 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2 rounded-2xl p-2 sm:static sm:mt-7 sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none">
            <button className="inline-flex h-11 min-h-11 shrink-0 items-center justify-center gap-1 rounded-xl border border-[var(--line)] px-1 text-[11px] font-semibold disabled:cursor-not-allowed disabled:opacity-45 min-[360px]:gap-2 min-[360px]:px-2 min-[360px]:text-xs min-[400px]:text-sm" type="button" disabled={attempt.currentIndex === 0} onClick={() => moveTo(attempt.currentIndex - 1)}>
              <ArrowLeft size={18} aria-hidden="true" /> Назад
            </button>
            <div className="quiz-mobile-actions flex min-w-0 items-center justify-end gap-1">
              <button className="inline-flex h-11 min-h-11 shrink-0 items-center justify-center rounded-xl px-1 text-[10px] font-semibold text-red-700 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-950 min-[360px]:px-2 min-[360px]:text-xs min-[400px]:text-sm" type="button" onClick={requestFinish}>Завершить тест</button>
              <button className="inline-flex h-11 min-h-11 shrink-0 items-center justify-center gap-1 rounded-xl bg-blue-600 px-1 text-[11px] font-semibold text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400 min-[360px]:gap-2 min-[360px]:px-2 min-[360px]:text-xs min-[400px]:text-sm" type="button" onClick={() => attempt.currentIndex < attempt.questionIds.length - 1 ? moveTo(attempt.currentIndex + 1) : requestFinish()}>
                {attempt.currentIndex < attempt.questionIds.length - 1 ? <>Далее <ArrowRight size={18} aria-hidden="true" /></> : 'К завершению'}
              </button>
            </div>
          </div>
        </section>

        <aside className="surface hidden h-fit rounded-2xl p-4 lg:block">
          <h2 className="mb-4 text-sm font-semibold">Все задания</h2>
          <QuestionNavigator attempt={attempt} onNavigate={moveTo} />
          <div className="mt-4 space-y-2 border-t border-[var(--line)] pt-4 text-xs text-[var(--muted)]">
            <p><span className="mr-2 inline-block size-2.5 rounded-full bg-slate-300 align-middle" />Не отвечено</p>
            <p><span className="mr-2 inline-block size-2.5 rounded-full bg-emerald-500 align-middle" />Ответ выбран</p>
            <p><span className="mr-2 inline-block size-2.5 rounded-full bg-blue-600 align-middle" />Текущий вопрос</p>
          </div>
        </aside>
      </div>

      {finishOpen && <ConfirmFinishDialog unanswered={unansweredCount} onCancel={() => setFinishOpen(false)} onConfirm={() => finishAttempt(attempt)} />}
    </main>
  )
}

function accessibleOptionText(value: string): string {
  return value
    .replace(/\\frac\s*\{([^{}]+)\}\s*\{([^{}]+)\}/g, '$1 делить на $2')
    .replace(/\\(?:cdot|times)/g, ' умножить на ')
    .replace(/\\pi\b/g, ' пи ')
    .replace(/\\(tan|cot|sin|cos|sec|csc)\b/g, ' $1 ')
    .replace(/\\(?:int|sum|sqrt)\b/g, ' ')
    .replace(/\\[a-zA-Z]+/g, ' ')
    .replace(/[${}_^]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}
