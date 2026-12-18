import { kb2615CalculusQuestions } from '../data/questions'
import { getSubjectMeta } from '../domain/subjects'
import { KB2615_CALCULUS_TOPICS } from '../domain/topics'
import { SubjectDashboardPage } from './SubjectDashboardPage'

export function Kb2615CalculusDashboardPage() {
  const meta = getSubjectMeta('kb2615-calculus')
  return (
    <SubjectDashboardPage
      subject="kb2615-calculus"
      title={meta.title}
      description={meta.dashboardDescription}
      historyPath={meta.historyPath}
      questions={kb2615CalculusQuestions}
      topics={KB2615_CALCULUS_TOPICS}
    />
  )
}
