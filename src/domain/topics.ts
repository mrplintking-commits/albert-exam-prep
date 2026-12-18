import ictTopicData from '../data/ict-topics.json'
import infsecTopicData from '../data/infsec-topics.json'
import calculusTopicData from '../data/calculus-topics.json'
import kb2615IctTopicData from '../data/kb2615-ict-topics.json'
import kb2615CalculusTopicData from '../data/kb2615-calculus-topics.json'
import { DEFAULT_SUBJECT } from './subjects'
import type { Subject } from './types'

export interface TopicDefinition {
  id: string
  label: string
  storedTopic: string
  description: string
  questionCount?: number
  uniqueFamilyCount?: number
}

const mapTopics = (data: typeof ictTopicData): TopicDefinition[] =>
  data.map((topic) => ({
    id: topic.id,
    label: topic.label,
    storedTopic: topic.storedTopic,
    description: topic.description,
    questionCount: topic.questionCount,
  }))

export const ICT_TOPICS: TopicDefinition[] = mapTopics(ictTopicData)
export const INFSEC_TOPICS: TopicDefinition[] = mapTopics(infsecTopicData)
export const CALCULUS_TOPICS: TopicDefinition[] = mapTopics(calculusTopicData)
export const KB2615_ICT_TOPICS: TopicDefinition[] = mapTopics(kb2615IctTopicData)
export const KB2615_CALCULUS_TOPICS: TopicDefinition[] = mapTopics(kb2615CalculusTopicData)

const topicsBySubject: Record<Subject, TopicDefinition[]> = {
  ict: ICT_TOPICS,
  infsec: INFSEC_TOPICS,
  calculus: CALCULUS_TOPICS,
  'kb2615-ict': KB2615_ICT_TOPICS,
  'kb2615-calculus': KB2615_CALCULUS_TOPICS,
}

export function getTopicsForSubject(subject: Subject): TopicDefinition[] {
  return topicsBySubject[subject]
}

export function getStoredTopic(topic: string, subject: Subject = DEFAULT_SUBJECT): string {
  return getTopicsForSubject(subject).find((item) => item.label === topic || item.storedTopic === topic)?.storedTopic ?? topic
}

export function getDisplayTopic(topic: string): string {
  return [
    ...ICT_TOPICS,
    ...INFSEC_TOPICS,
    ...CALCULUS_TOPICS,
    ...KB2615_ICT_TOPICS,
    ...KB2615_CALCULUS_TOPICS,
  ].find((item) => item.storedTopic === topic)?.label ?? topic
}
