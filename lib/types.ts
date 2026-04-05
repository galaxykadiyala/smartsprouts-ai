export type Subject = 'math' | 'english' | 'logic' | 'analytical'
export type MasteryLevel = 'weak' | 'improving' | 'strong'
export type BadgeId =
  | 'first_star'
  | 'streak_5'
  | 'streak_10'
  | 'level_up'
  | 'daily_goal'
  | 'drawing_unlocked'
  | 'perfect_level'
  | 'math_master'
  | 'english_master'
  | 'logic_master'
  | 'analytical_master'

export interface Question {
  id: string
  subject: Subject
  concept: string
  difficulty: number // 1–10
  question: string
  options: string[]
  correctAnswer: string
}

export interface QuestionAttempt {
  questionId: string
  subject: Subject
  concept: string
  difficulty: number
  selectedAnswer: string
  isCorrect: boolean
  timeTaken: number // milliseconds
  timestamp: number
}

export interface ConceptStats {
  concept: string
  subject: Subject
  accuracy: number // 0–100
  avgResponseTime: number // ms
  attempts: number
  mastery: MasteryLevel
}

export interface SubjectProgress {
  subject: Subject
  currentLevel: number
  overallAccuracy: number
  totalStars: number
  questionsAnswered: number
}

export interface GameSession {
  subject: Subject
  level: number
  questionsInLevel: QuestionAttempt[] // current level attempts (max 5)
  stars: number
  hearts: number
  streak: number
  revisionMode: boolean
  focusConcept: string | null
}

export interface LearningMemory {
  attempts: QuestionAttempt[]
  conceptStats: Record<string, ConceptStats>
  subjectProgress: Record<Subject, SubjectProgress>
  totalStars: number
  badges: BadgeId[]
  unlockedFeatures: string[]
  dailyGoal: { date: string; questionsAnswered: number; goalMet: boolean }
  lastPlayed: number
}

export interface RewardSettings {
  smallRewardThreshold: number // default 50 stars
  bigRewardThreshold: number // default 100 stars
  smallRewardLabel: string
  bigRewardLabel: string
}

export interface GenerateQuestionRequest {
  subject: Subject
  difficulty: number
  concept?: string
  recentAttempts: QuestionAttempt[]
  weakConcepts: string[]
  strongConcepts: string[]
  avgResponseTime: number
}

export interface GenerateQuestionResponse {
  question: string
  options: string[]
  correctAnswer: string
  concept: string
  difficulty: number
}
