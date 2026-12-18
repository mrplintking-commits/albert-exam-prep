import { calculusQuestions } from '../data/questions'
import { getSubjectMeta } from '../domain/subjects'
import { CALCULUS_TOPICS } from '../domain/topics'
import { SubjectDashboardPage } from './SubjectDashboardPage'

export function CalculusDashboardPage() {
  const meta = getSubjectMeta('calculus')
  return (
    <SubjectDashboardPage
      subject="calculus"
      title={meta.title}
      description={meta.dashboardDescription}
      historyPath={meta.historyPath}
      questions={calculusQuestions}
      topics={CALCULUS_TOPICS}
    />
  )
}
