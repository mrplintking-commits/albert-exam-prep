import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { isAttemptExpired } from '../domain/attempts'
import { completeAttempt, loadActiveAttempt } from '../domain/storage'
import { DEFAULT_SUBJECT, getSubjectMeta, SUBJECTS } from '../domain/subjects'
import type { Subject } from '../domain/types'

export function AttemptRecovery() {
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const recoverExpiredAttempt = () => {
      const routeAttemptId = location.pathname.match(/^\/quiz\/([^/]+)/)?.[1]
      const routeAttemptSubject = routeAttemptId
        ? SUBJECTS.find((subject) => loadActiveAttempt(window.localStorage, subject)?.id === routeAttemptId)
        : undefined
      const pathSubject = SUBJECTS.find((subject) => location.pathname.startsWith(getSubjectMeta(subject).path))
      const currentSubject: Subject = routeAttemptSubject ?? pathSubject ?? DEFAULT_SUBJECT

      for (const subject of SUBJECTS) {
        const attempt = loadActiveAttempt(window.localStorage, subject)
        if (!attempt || !isAttemptExpired(attempt)) continue
        const next = completeAttempt(window.localStorage, {
          ...attempt,
          status: 'completed',
          finishedAt: attempt.endsAt ?? Date.now(),
        }, subject)
        if (subject !== currentSubject) continue
        if (!next.history.some((item) => item.id === attempt.id)) {
          navigate(`/quiz/${attempt.id}`, { replace: true })
          return
        }
        navigate(`/results/${attempt.id}`, { replace: true })
        return
      }
    }

    recoverExpiredAttempt()
    const timer = window.setInterval(recoverExpiredAttempt, 1_000)
    window.addEventListener('focus', recoverExpiredAttempt)
    window.addEventListener('pageshow', recoverExpiredAttempt)
    document.addEventListener('visibilitychange', recoverExpiredAttempt)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', recoverExpiredAttempt)
      window.removeEventListener('pageshow', recoverExpiredAttempt)
      document.removeEventListener('visibilitychange', recoverExpiredAttempt)
    }
  }, [location.pathname, navigate])

  return null
}
