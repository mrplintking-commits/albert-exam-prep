import ictTopicData from '../data/ict-topics.json'
import infsecTopicData from '../data/infsec-topics.json'
import calculusTopicData from '../data/calculus-topics.json'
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

export const ICT_TOPICS: TopicDefinition[] = ictTopicData.map((topic) => ({
  id: topic.id,
  label: topic.label,
  storedTopic: topic.storedTopic,
  description: topic.description,
  questionCount: topic.questionCount,
}))

export const INFSEC_TOPICS: TopicDefinition[] = infsecTopicData.map((topic) => ({
  id: topic.id,
  label: topic.label,
  storedTopic: topic.storedTopic,
  description: topic.description,
  questionCount: topic.questionCount,
}))
export const CALCULUS_TOPICS: TopicDefinition[] = calculusTopicData.map((topic) => ({
  id: topic.id,
  label: topic.label,
  storedTopic: topic.storedTopic,
  description: topic.description,
  questionCount: topic.questionCount,
}))

const topicsBySubject: Record<Subject, TopicDefinition[]> = {
  ict: ICT_TOPICS,
  infsec: INFSEC_TOPICS,
  calculus: CALCULUS_TOPICS,
}

export function getTopicsForSubject(subject: Subject): TopicDefinition[] {
  return topicsBySubject[subject]
}

export function getStoredTopic(topic: string, subject: Subject = DEFAULT_SUBJECT): string {
  return getTopicsForSubject(subject).find((item) => item.label === topic || item.storedTopic === topic)?.storedTopic ?? topic
}

export function getDisplayTopic(topic: string): string {
  return [...ICT_TOPICS, ...INFSEC_TOPICS, ...CALCULUS_TOPICS].find((item) => item.storedTopic === topic)?.label ?? topic
}
