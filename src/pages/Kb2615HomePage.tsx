import { ArrowRight, History } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SubjectCard } from '../components/SubjectCard'
import { KB2615_SUBJECTS, SUBJECT_META } from '../domain/subjects'

export function Kb2615HomePage() {
  const subjects = KB2615_SUBJECTS.map((id) => {
    const meta = SUBJECT_META[id]
    return {
      title: meta.title,
      description: meta.description,
      href: meta.available ? meta.path : undefined,
      available: meta.available,
      icon: meta.icon,
    }
  })

  return (
    <main className="page-container py-8 sm:py-12">
      <section className="mb-8 sm:mb-10">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-blue-700 dark:text-blue-300">Группа 2615КБ</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">ALBERT · 2615КБ</h1>
        <p className="mt-1 text-sm font-medium text-[var(--muted)]">Подготовка к экзаменам</p>
        <h2 className="mt-5 max-w-3xl text-2xl font-semibold tracking-tight sm:text-3xl">Готовься к сессии в своём темпе</h2>
        <p className="mt-3 max-w-2xl text-base leading-7 text-[var(--muted)]">Отдельная база вопросов по ИКТ и математическому анализу для группы 2615КБ. Результаты сохраняются на этом устройстве.</p>
      </section>
      <section aria-label="Предметы 2615КБ" className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {subjects.map((subject) => <SubjectCard key={subject.title} {...subject} />)}
      </section>
      <div className="mt-7 flex flex-wrap items-center gap-3">
        <Link className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 text-sm font-medium transition hover:border-blue-300 hover:text-blue-700 dark:hover:text-blue-300" to="/2615kb/ict/history">
          <History size={17} aria-hidden="true" /> История по ИКТ
        </Link>
        <Link className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 text-sm font-medium transition hover:border-blue-300 hover:text-blue-700 dark:hover:text-blue-300" to="/2615kb/calculus/history">
          <History size={17} aria-hidden="true" /> История по матанализу
        </Link>
        <Link className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-medium text-blue-700 dark:text-blue-300" to="/2615kb/ict">
          Перейти к ИКТ <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </main>
  )
}
