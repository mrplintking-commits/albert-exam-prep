import { infsecQuestions } from '../data/questions'
import { getSubjectMeta } from '../domain/subjects'
import { INFSEC_TOPICS } from '../domain/topics'
import { SubjectDashboardPage } from './SubjectDashboardPage'

export function InfsecDashboardPage() {
  const meta = getSubjectMeta('infsec')
  return (
    <SubjectDashboardPage
      subject="infsec"
      title={meta.title}
      description={meta.dashboardDescription}
      historyPath={meta.historyPath}
      questions={infsecQuestions}
      topics={INFSEC_TOPICS}
    />
  )
}
