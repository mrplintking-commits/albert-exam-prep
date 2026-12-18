import { ChevronRight } from 'lucide-react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { loadState } from '../domain/storage'
import { getSubjectMeta, SUBJECTS } from '../domain/subjects'
import type { Subject } from '../domain/types'
import { ThemeToggle } from './ThemeToggle'

export function AppShell() {
  const location = useLocation()
  const attemptId = location.pathname.match(/^\/(?:quiz|results)\/([^/]+)/)?.[1]
  const attemptSubject = attemptId
    ? SUBJECTS.find((subject) => {
      const state = loadState(window.localStorage, subject)
      return state.activeAttempt?.id === attemptId || state.history.some((attempt) => attempt.id === attemptId)
    })
    : undefined

  const decodedPath = (() => {
    try { return decodeURIComponent(location.pathname) } catch { return location.pathname }
  })()
  const pathSubject: Subject | undefined = SUBJECTS.find((subject) => decodedPath.startsWith(getSubjectMeta(subject).path))
  const resolvedSubject = pathSubject ?? (decodedPath.startsWith('/history') ? 'ict' : attemptSubject)
  const isKb2615 = decodedPath.startsWith('/2615кб') || decodedPath.startsWith('/2615kb') || resolvedSubject?.startsWith('kb2615-')
  const sectionSubject = resolvedSubject ? getSubjectMeta(resolvedSubject).title : isKb2615 ? '2615КБ' : null
  const homePath = isKb2615 ? '/2615кб' : '/'

  return (
    <div className="app-shell flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-[var(--line)] bg-[var(--surface)]/95 backdrop-blur">
        <div className="page-container flex h-[68px] items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Link aria-label="Главная" className="flex min-h-11 items-center gap-2 rounded-xl pr-1" to={homePath}>
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-blue-600 text-base font-bold text-white dark:bg-blue-500" aria-hidden="true">A</span>
              <span className="text-base font-semibold tracking-tight">ALBERT</span>
            </Link>
            {sectionSubject && (
              <span className="hidden items-center gap-1 truncate text-sm text-[var(--muted)] sm:flex" aria-label={`Раздел ${sectionSubject}`}>
                <ChevronRight size={15} className="shrink-0" aria-hidden="true" /> <span className="truncate">{sectionSubject}</span>
              </span>
            )}
          </div>
          <ThemeToggle />
        </div>
      </header>
      <Outlet />
      <footer className="page-container mt-auto border-t border-[var(--line)] py-6 text-center text-xs text-[var(--muted)]">
        ALBERT · Все результаты сохраняются на этом устройстве
      </footer>
    </div>
  )
}
