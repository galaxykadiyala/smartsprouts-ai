import { Subject, QuestionAttempt, ConceptStats } from './types'

export const SUBJECT_CONCEPTS: Record<Subject, string[]> = {
  math: [
    'addition',
    'subtraction',
    'counting',
    'comparison',
    'shapes',
    'patterns',
    'multiplication_intro',
  ],
  english: [
    'phonics',
    'sight_words',
    'vocabulary',
    'rhyming',
    'sentence_building',
    'alphabet',
  ],
  logic: ['patterns', 'sorting', 'categorization', 'cause_effect', 'sequencing'],
  analytical: [
    'observation',
    'comparison',
    'prediction',
    'classification',
    'problem_solving',
  ],
}

export function getNextDifficulty(
  currentDifficulty: number,
  recentAttempts: QuestionAttempt[]
): number {
  const last5 = recentAttempts.slice(-5)
  if (last5.length === 0) return currentDifficulty

  const correctCount = last5.filter((a) => a.isCorrect).length
  const accuracy = (correctCount / last5.length) * 100
  const avgTime =
    last5.reduce((sum, a) => sum + a.timeTaken, 0) / last5.length
  const FAST_THRESHOLD = 5000 // 5 seconds

  let newDifficulty = currentDifficulty

  if (accuracy >= 80) {
    if (avgTime < FAST_THRESHOLD) {
      newDifficulty = currentDifficulty + 1 // too easy, speed up
    } else {
      newDifficulty = currentDifficulty // doing well but taking time
    }
  } else if (accuracy >= 50) {
    newDifficulty = currentDifficulty // in the zone
  } else {
    newDifficulty = currentDifficulty - 1 // struggling
  }

  return Math.min(10, Math.max(1, newDifficulty))
}

export function shouldTriggerRevision(conceptStats: ConceptStats): boolean {
  return conceptStats.accuracy < 60 && conceptStats.attempts >= 3
}

export function getAdaptedConcept(
  subject: Subject,
  weakConcepts: string[],
  currentConcept: string | null
): string {
  const concepts = SUBJECT_CONCEPTS[subject]

  // Prioritize weak concepts
  if (weakConcepts.length > 0) {
    // Pick a weak concept different from the current one if possible
    const otherWeak = weakConcepts.filter((c) => c !== currentConcept)
    if (otherWeak.length > 0) {
      return otherWeak[Math.floor(Math.random() * otherWeak.length)]
    }
    return weakConcepts[0]
  }

  // Cycle through defaults
  if (!currentConcept) {
    return concepts[0]
  }
  const idx = concepts.indexOf(currentConcept)
  if (idx === -1 || idx === concepts.length - 1) {
    return concepts[0]
  }
  return concepts[idx + 1]
}
