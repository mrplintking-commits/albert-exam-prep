import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { AppShell } from './components/AppShell'
import { AttemptRecovery } from './components/AttemptRecovery'
import { HomePage } from './pages/HomePage'
import { Kb2615HomePage } from './pages/Kb2615HomePage'
import { ThemeProvider } from './state/ThemeProvider'
import { WebAnalytics } from './components/WebAnalytics'

const IctDashboardPage = lazy(() => import('./pages/IctDashboardPage').then((module) => ({ default: module.IctDashboardPage })))
const InfsecDashboardPage = lazy(() => import('./pages/InfsecDashboardPage').then((module) => ({ default: module.InfsecDashboardPage })))
const CalculusDashboardPage = lazy(() => import('./pages/CalculusDashboardPage').then((module) => ({ default: module.CalculusDashboardPage })))
const Kb2615IctDashboardPage = lazy(() => import('./pages/Kb2615IctDashboardPage').then((module) => ({ default: module.Kb2615IctDashboardPage })))
const Kb2615CalculusDashboardPage = lazy(() => import('./pages/Kb2615CalculusDashboardPage').then((module) => ({ default: module.Kb2615CalculusDashboardPage })))
const QuizPage = lazy(() => import('./pages/QuizPage').then((module) => ({ default: module.QuizPage })))
const ResultsPage = lazy(() => import('./pages/ResultsPage').then((module) => ({ default: module.ResultsPage })))
const HistoryPage = lazy(() => import('./pages/HistoryPage').then((module) => ({ default: module.HistoryPage })))

function KeyedQuizPage() {
  const { attemptId } = useParams()
  return <QuizPage key={attemptId} />
}

function PageLoading() {
  return <main className="page-container py-12 text-center text-sm text-[var(--muted)]" aria-busy="true">Открываем раздел…</main>
}

export default function App() {
  return (
    <BrowserRouter>
      <WebAnalytics />
      <ThemeProvider>
        <AttemptRecovery />
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/ict" element={<Suspense fallback={<PageLoading />}><IctDashboardPage /></Suspense>} />
            <Route path="/infsec" element={<Suspense fallback={<PageLoading />}><InfsecDashboardPage /></Suspense>} />
            <Route path="/calculus" element={<Suspense fallback={<PageLoading />}><CalculusDashboardPage /></Suspense>} />
            <Route path="/2615кб" element={<Kb2615HomePage />} />
            <Route path="/2615kb" element={<Kb2615HomePage />} />
            <Route path="/2615kb/ict" element={<Suspense fallback={<PageLoading />}><Kb2615IctDashboardPage /></Suspense>} />
            <Route path="/2615kb/calculus" element={<Suspense fallback={<PageLoading />}><Kb2615CalculusDashboardPage /></Suspense>} />
            <Route path="/2615kb/ict/history" element={<Suspense fallback={<PageLoading />}><HistoryPage subject="kb2615-ict" /></Suspense>} />
            <Route path="/2615kb/calculus/history" element={<Suspense fallback={<PageLoading />}><HistoryPage subject="kb2615-calculus" /></Suspense>} />
            <Route path="/quiz/:attemptId" element={<Suspense fallback={<PageLoading />}><KeyedQuizPage /></Suspense>} />
            <Route path="/results/:attemptId" element={<Suspense fallback={<PageLoading />}><ResultsPage /></Suspense>} />
            <Route path="/history" element={<Suspense fallback={<PageLoading />}><HistoryPage subject="ict" /></Suspense>} />
            <Route path="/ict/history" element={<Suspense fallback={<PageLoading />}><HistoryPage subject="ict" /></Suspense>} />
            <Route path="/infsec/history" element={<Suspense fallback={<PageLoading />}><HistoryPage subject="infsec" /></Suspense>} />
            <Route path="/calculus/history" element={<Suspense fallback={<PageLoading />}><HistoryPage subject="calculus" /></Suspense>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </ThemeProvider>
    </BrowserRouter>
  )
}
