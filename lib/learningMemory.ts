import {
  LearningMemory,
  QuestionAttempt,
  ConceptStats,
  SubjectProgress,
  Subject,
  MasteryLevel,
} from './types'

const STORAGE_KEY = 'smartsprouts_memory'
const DAILY_GOAL = 10

export function initMemory(): LearningMemory {
  const defaultSubjectProgress = (subject: Subject): SubjectProgress => ({
    subject,
    currentLevel: 1,
    overallAccuracy: 0,
    totalStars: 0,
    questionsAnswered: 0,
  })

  return {
    attempts: [],
    conceptStats: {},
    subjectProgress: {
      math: defaultSubjectProgress('math'),
      english: defaultSubjectProgress('english'),
      logic: defaultSubjectProgress('logic'),
      analytical: defaultSubjectProgress('analytical'),
    },
    totalStars: 0,
    badges: [],
    unlockedFeatures: [],
    dailyGoal: {
      date: new Date().toDateString(),
      questionsAnswered: 0,
      goalMet: false,
    },
    lastPlayed: Date.now(),
  }
}

export function loadMemory(): LearningMemory {
  if (typeof window === 'undefined') return initMemory()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initMemory()
    const parsed = JSON.parse(raw) as LearningMemory
    // Ensure all subjects exist
    const subjects: Subject[] = ['math', 'english', 'logic', 'analytical']
    for (const subject of subjects) {
      if (!parsed.subjectProgress[subject]) {
        parsed.subjectProgress[subject] = {
          subject,
          currentLevel: 1,
          overallAccuracy: 0,
          totalStars: 0,
          questionsAnswered: 0,
        }
      }
    }
    return parsed
  } catch {
    return initMemory()
  }
}

export function saveMemory(memory: LearningMemory): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memory))
  } catch {
    // localStorage might be full or unavailable
  }
}

export function updateConceptMastery(stats: ConceptStats): ConceptStats {
  let mastery: MasteryLevel
  if (stats.accuracy >= 80) {
    mastery = 'strong'
  } else if (stats.accuracy >= 60) {
    mastery = 'improving'
  } else {
    mastery = 'weak'
  }
  return { ...stats, mastery }
}

export function recordAttempt(
  memory: LearningMemory,
  attempt: QuestionAttempt
): LearningMemory {
  const newMemory = { ...memory }

  // Add attempt
  newMemory.attempts = [...memory.attempts, attempt]

  // Update concept stats (rolling last 10)
  const conceptKey = `${attempt.subject}:${attempt.concept}`
  const existing = memory.conceptStats[conceptKey]
  const allConceptAttempts = newMemory.attempts
    .filter((a) => a.subject === attempt.subject && a.concept === attempt.concept)
    .slice(-10)

  const correctCount = allConceptAttempts.filter((a) => a.isCorrect).length
  const accuracy = Math.round((correctCount / allConceptAttempts.length) * 100)
  const avgResponseTime = Math.round(
    allConceptAttempts.reduce((sum, a) => sum + a.timeTaken, 0) /
      allConceptAttempts.length
  )

  const updatedStats: ConceptStats = {
    concept: attempt.concept,
    subject: attempt.subject,
    accuracy,
    avgResponseTime,
    attempts: allConceptAttempts.length,
    mastery: existing?.mastery ?? 'weak',
  }

  newMemory.conceptStats = {
    ...memory.conceptStats,
    [conceptKey]: updateConceptMastery(updatedStats),
  }

  // Update subject progress
  const subjectAttempts = newMemory.attempts.filter(
    (a) => a.subject === attempt.subject
  )
  const subjectCorrect = subjectAttempts.filter((a) => a.isCorrect).length
  const subjectAccuracy =
    subjectAttempts.length > 0
      ? Math.round((subjectCorrect / subjectAttempts.length) * 100)
      : 0

  newMemory.subjectProgress = {
    ...memory.subjectProgress,
    [attempt.subject]: {
      ...memory.subjectProgress[attempt.subject],
      overallAccuracy: subjectAccuracy,
      questionsAnswered: subjectAttempts.length,
    },
  }

  // Check daily goal
  const today = new Date().toDateString()
  const dailyGoal = memory.dailyGoal.date === today ? memory.dailyGoal : {
    date: today,
    questionsAnswered: 0,
    goalMet: false,
  }

  const newQuestionsToday = dailyGoal.questionsAnswered + 1
  newMemory.dailyGoal = {
    date: today,
    questionsAnswered: newQuestionsToday,
    goalMet: newQuestionsToday >= DAILY_GOAL,
  }

  newMemory.lastPlayed = Date.now()

  return newMemory
}

export function getWeakConcepts(
  memory: LearningMemory,
  subject: Subject
): string[] {
  return Object.values(memory.conceptStats)
    .filter(
      (s) => s.subject === subject && s.accuracy < 60 && s.attempts >= 2
    )
    .map((s) => s.concept)
}

export function getStrongConcepts(
  memory: LearningMemory,
  subject: Subject
): string[] {
  return Object.values(memory.conceptStats)
    .filter((s) => s.subject === subject && s.accuracy > 80)
    .map((s) => s.concept)
}
