import { useState } from 'react'
import { ArrowRight, CheckCircle2, Clock3, FileSpreadsheet, History, RotateCcw, ShieldCheck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { createExamAttempt, createTopicAttempt, createVariantAttempt, gradeAttempt, isAttemptExpired } from '../domain/attempts'
import { clearActiveAttempt, completeAttempt, loadActiveAttempt, loadState, saveActiveAttempt } from '../domain/storage'
import { getSubjectMeta, type VariantDefinition } from '../domain/subjects'
import type { Attempt, Question, Subject } from '../domain/types'
import type { TopicDefinition } from '../domain/topics'

interface SubjectDashboardPageProps {
  subject: Subject
  title: string
  description: string
  historyPath: string
  questions: Question[]
  topics: TopicDefinition[]
}

type PendingLaunch =
  | { kind: 'exam' }
  | { kind: 'topic'; topic: string }
  | { kind: 'variant'; variant: VariantDefinition }

export function SubjectDashboardPage({
  subject,
  title,
  description,
  historyPath,
  questions,
  topics,
}: SubjectDashboardPageProps) {
  const navigate = useNavigate()
  const meta = getSubjectMeta(subject)
  const [activeAttempt, setActiveAttempt] = useState<Attempt | null>(() => loadActiveAttempt(window.localStorage, subject))
  const [pendingLaunch, setPendingLaunch] = useState<PendingLaunch | undefined>(undefined)
  const [storageError, setStorageError] = useState<string | null>(null)
  const history = loadState(window.localStorage, subject).history
  const questionMap = new Map(questions.map((q) => [q.id, q]))

  const launch = (target: PendingLaunch) => {
    const options = { subject }
    const attempt = target.kind === 'exam'
      ? createExamAttempt(questions, options)
      : target.kind === 'variant'
        ? createVariantAttempt(questions, target.variant.id, target.variant.label, options)
        : createTopicAttempt(questions, target.topic, options)

    if (!saveActiveAttempt(window.localStorage, attempt, subject)) {
      setStorageError('Не удалось сохранить новую попытку. Проверьте доступное место в хранилище браузера.')
      setActiveAttempt(loadActiveAttempt(window.localStorage, subject))
      return
    }
    setStorageError(null)
    setActiveAttempt(attempt)
    setPendingLaunch(undefined)
    navigate(`/quiz/${attempt.id}`)
  }

  const requestStart = (target: PendingLaunch) => {
    const active = loadActiveAttempt(window.localStorage, subject)
    if (active && isAttemptExpired(active)) {
      const result = completeAttempt(window.localStorage, {
        ...active,
        status: 'completed',
        finishedAt: active.endsAt ?? Date.now(),
      }, subject)
      if (result.history.some((item) => item.id === active.id)) {
        navigate(`/results/${active.id}`)
      } else {
        setStorageError('Не удалось сохранить результат завершившегося экзамена. Освободите место в хранилище браузера.')
      }
      setActiveAttempt(loadActiveAttempt(window.localStorage, subject))
      return
    }
    if (active) {
      setActiveAttempt(active)
      setPendingLaunch(target)
      return
    }
    launch(target)
  }

  return (
    <main className="page-container py-6 sm:py-9">
      <div className="mb-5 flex items-center gap-2 text-sm text-[var(--muted)]">
        <Link className="inline-flex min-h-11 items-center hover:text-blue-700 dark:hover:text-blue-300" to={meta.homePath}>Главная</Link>
        <span aria-hidden="true">/</span><span className="font-medium text-[var(--ink)]">{title}</span>
      </div>

      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-blue-700 dark:text-blue-300">Предмет</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">{description}</p>
        </div>
        <Link className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 text-sm font-medium hover:border-blue-300" to={historyPath}>
          <History size={16} aria-hidden="true" /> История тестов
        </Link>
      </div>

      {activeAttempt && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 dark:border-blue-900 dark:bg-blue-950/50">
          <div className="flex items-center gap-2 text-sm font-medium text-blue-900 dark:text-blue-100">
            <RotateCcw size={17} aria-hidden="true" /> Есть незавершённый тест: {activeAttempt.title}
          </div>
          <Link className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400" to={`/quiz/${activeAttempt.id}`}>
            Продолжить <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      )}

      {storageError && <p className="mb-5 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-900 dark:border-red-900 dark:bg-red-950/50 dark:text-red-100" role="alert">{storageError}</p>}

      {meta.variants && meta.variants.length > 0 && (
        <section className="surface mb-5 rounded-2xl p-5 sm:p-6" aria-labelledby="variants-heading">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 id="variants-heading" className="text-xl font-semibold">Экзаменационные варианты</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Каждый вариант — отдельный билет из {meta.examQuestionCount} заданий на {meta.examDurationMinutes} минут. Решай по очереди и разбирай ошибки.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {meta.variants.map((variant) => {
              const lastAttempt = history.find((item) => item.title === variant.label)
              const lastSummary = lastAttempt ? gradeAttempt(lastAttempt, questionMap) : null
              return (
                <button
                  key={variant.id}
                  className="soft-surface group flex flex-col justify-between gap-3 rounded-xl p-4 text-left transition hover:border-blue-300 hover:bg-blue-50 dark:hover:border-blue-800 dark:hover:bg-blue-950/40"
                  type="button"
                  onClick={() => requestStart({ kind: 'variant', variant })}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-base font-semibold">
                        <FileSpreadsheet size={17} className="text-blue-700 dark:text-blue-300" aria-hidden="true" />
                        {variant.label}
                      </span>
                      {lastSummary && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                          <CheckCircle2 size={12} aria-hidden="true" /> {lastSummary.correct}/{lastSummary.total}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs leading-5 text-[var(--muted)]">{variant.description}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1 text-xs font-medium text-blue-700 dark:text-blue-300">
                    <span>{meta.examQuestionCount} заданий · {meta.examDurationMinutes} мин</span>
                    <span className="inline-flex items-center gap-1 font-semibold">
                      {lastSummary ? 'Решить снова' : 'Начать'} <ArrowRight size={14} aria-hidden="true" />
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </section>
      )}

      <section className="surface mb-5 rounded-2xl p-5 sm:p-6" aria-labelledby="exam-heading">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
              <ShieldCheck size={23} aria-hidden="true" />
            </span>
            <div>
              <h2 id="exam-heading" className="text-xl font-semibold">Пробный экзамен</h2>
              <p className="mt-1 max-w-xl text-sm leading-6 text-[var(--muted)]">Полная тренировка в экзаменационном формате со случайными заданиями из всей базы.</p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-[var(--muted)]">
                <span className="rounded-full bg-[var(--surface-soft)] px-3 py-1.5">{meta.examQuestionCount} заданий</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-soft)] px-3 py-1.5"><Clock3 size={13} /> {meta.examDurationMinutes} минут</span>
                <span className="rounded-full bg-[var(--surface-soft)] px-3 py-1.5">{meta.optionsLabel}</span>
              </div>
            </div>
          </div>
          <button className="min-h-11 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400" type="button" onClick={() => requestStart({ kind: 'exam' })}>
            Начать тест
          </button>
        </div>
      </section>

      <section className="surface rounded-2xl p-5 sm:p-6" aria-labelledby="topics-heading">
        <div className="mb-4">
          <h2 id="topics-heading" className="text-xl font-semibold">Тесты по темам</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">До 10 заданий без таймера</p>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {topics.map((topic) => (
            <button key={topic.id} className="soft-surface group flex min-h-[90px] items-center justify-between gap-3 rounded-xl p-4 text-left transition hover:border-blue-300 hover:bg-blue-50 dark:hover:border-blue-800 dark:hover:bg-blue-950/40" type="button" onClick={() => requestStart({ kind: 'topic', topic: topic.label })}>
              <span>
                <span className="block text-sm font-semibold">{topic.label}</span>
                <span className="mt-1 block text-xs leading-5 text-[var(--muted)]">{topic.description}</span>
                {topic.questionCount != null && <span className="mt-2 block text-xs font-medium text-blue-700 dark:text-blue-300">{topic.questionCount} заданий в базе</span>}
              </span>
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[var(--surface)] text-blue-700 dark:text-blue-300">
                <ArrowRight size={16} aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {pendingLaunch !== undefined && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-slate-950/45 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPendingLaunch(undefined) }}>
          <section className="surface w-full max-w-md rounded-2xl p-5" role="dialog" aria-modal="true" aria-labelledby="replace-title">
            <h2 id="replace-title" className="text-lg font-semibold">Есть незавершённый тест</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">Можно вернуться к нему или завершить без результата и начать другой тест.</p>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button className="min-h-11 rounded-xl border border-[var(--line)] px-4 text-sm font-medium" type="button" onClick={() => setPendingLaunch(undefined)}>Остаться в текущем</button>
              <Link className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--line)] px-4 text-sm font-medium" to={`/quiz/${activeAttempt?.id}`} onClick={() => setPendingLaunch(undefined)}>Продолжить</Link>
              <button className="min-h-11 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700" type="button" onClick={() => {
                if (activeAttempt) clearActiveAttempt(window.localStorage, activeAttempt.id, subject)
                launch(pendingLaunch)
              }}>Начать новый тест</button>
            </div>
          </section>
        </div>
      )}
    </main>
  )
}
