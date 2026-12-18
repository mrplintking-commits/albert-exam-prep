import { kb2615IctQuestions } from '../data/questions'
import { getSubjectMeta } from '../domain/subjects'
import { KB2615_ICT_TOPICS } from '../domain/topics'
import { SubjectDashboardPage } from './SubjectDashboardPage'

export function Kb2615IctDashboardPage() {
  const meta = getSubjectMeta('kb2615-ict')
  return (
    <SubjectDashboardPage
      subject="kb2615-ict"
      title={meta.title}
      description={meta.dashboardDescription}
      historyPath={meta.historyPath}
      questions={kb2615IctQuestions}
      topics={KB2615_ICT_TOPICS}
    />
  )
}
