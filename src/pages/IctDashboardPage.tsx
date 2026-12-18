import { ictQuestions } from '../data/questions'
import { getSubjectMeta } from '../domain/subjects'
import { ICT_TOPICS } from '../domain/topics'
import { SubjectDashboardPage } from './SubjectDashboardPage'

export function IctDashboardPage() {
  const meta = getSubjectMeta('ict')
  return (
    <SubjectDashboardPage
      subject="ict"
      title={meta.title}
      description={meta.dashboardDescription}
      historyPath={meta.historyPath}
      questions={ictQuestions}
      topics={ICT_TOPICS}
    />
  )
}
