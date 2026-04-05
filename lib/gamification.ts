import { QuestionAttempt, LearningMemory, GameSession, BadgeId } from './types'

export const BADGE_INFO: Record<
  BadgeId,
  { label: string; emoji: string; description: string }
> = {
  first_star: {
    label: 'First Star',
    emoji: '⭐',
    description: 'Earned your very first star!',
  },
  streak_5: {
    label: 'Hot Streak',
    emoji: '🔥',
    description: '5 correct answers in a row!',
  },
  streak_10: {
    label: 'Super Streak',
    emoji: '🌟',
    description: '10 correct answers in a row!',
  },
  level_up: {
    label: 'Level Up!',
    emoji: '🚀',
    description: 'Completed a level and moved up!',
  },
  daily_goal: {
    label: 'Daily Champion',
    emoji: '🏆',
    description: 'Completed your daily goal!',
  },
  drawing_unlocked: {
    label: 'Artist',
    emoji: '🎨',
    description: 'Unlocked Creative Mode!',
  },
  perfect_level: {
    label: 'Perfect!',
    emoji: '💎',
    description: 'Got all 5 questions right in a level!',
  },
  math_master: {
    label: 'Math Master',
    emoji: '🔢',
    description: 'Mastered all math concepts!',
  },
  english_master: {
    label: 'Word Wizard',
    emoji: '📚',
    description: 'Mastered all English concepts!',
  },
  logic_master: {
    label: 'Logic Legend',
    emoji: '🧩',
    description: 'Mastered all logic concepts!',
  },
  analytical_master: {
    label: 'Think Tank',
    emoji: '🔍',
    description: 'Mastered all analytical concepts!',
  },
}

export function calculateLevelResult(attempts: QuestionAttempt[]): {
  passed: boolean
  accuracy: number
  stars: number
  message: string
} {
  const total = attempts.length
  if (total === 0) {
    return { passed: false, accuracy: 0, stars: 0, message: 'No questions answered' }
  }

  const correct = attempts.filter((a) => a.isCorrect).length
  const accuracy = Math.round((correct / total) * 100)

  if (accuracy >= 80) {
    return {
      passed: true,
      accuracy,
      stars: correct === total ? 3 : 3,
      message:
        correct === total
          ? 'Perfect! Amazing job! 🌟'
          : 'Great work! You passed! 🎉',
    }
  } else if (accuracy >= 50) {
    return {
      passed: false,
      accuracy,
      stars: 2,
      message: 'Good effort! Let\'s try again to get even better! 💪',
    }
  } else {
    return {
      passed: false,
      accuracy,
      stars: 1,
      message: 'Keep practicing! You\'ll get it! 🌱',
    }
  }
}

export function checkStreakBonus(streak: number): {
  hasBonus: boolean
  bonusStars: number
} {
  if (streak > 0 && streak % 5 === 0) {
    return { hasBonus: true, bonusStars: 2 }
  }
  return { hasBonus: false, bonusStars: 0 }
}

export function checkBadgeUnlocks(
  memory: LearningMemory,
  session: GameSession
): BadgeId[] {
  const newBadges: BadgeId[] = []
  const existing = new Set(memory.badges)

  // First star
  if (!existing.has('first_star') && memory.totalStars >= 1) {
    newBadges.push('first_star')
  }

  // Streak badges
  if (!existing.has('streak_5') && session.streak >= 5) {
    newBadges.push('streak_5')
  }
  if (!existing.has('streak_10') && session.streak >= 10) {
    newBadges.push('streak_10')
  }

  // Level up
  if (!existing.has('level_up') && memory.subjectProgress[session.subject].currentLevel > 1) {
    newBadges.push('level_up')
  }

  // Daily goal
  if (!existing.has('daily_goal') && memory.dailyGoal.goalMet) {
    newBadges.push('daily_goal')
  }

  // Drawing unlocked
  if (
    !existing.has('drawing_unlocked') &&
    memory.unlockedFeatures.includes('creative_mode')
  ) {
    newBadges.push('drawing_unlocked')
  }

  // Perfect level (5/5 questions correct)
  if (!existing.has('perfect_level') && session.questionsInLevel.length === 5) {
    const allCorrect = session.questionsInLevel.every((a) => a.isCorrect)
    if (allCorrect) {
      newBadges.push('perfect_level')
    }
  }

  return newBadges
}

export function checkUnlockables(memory: LearningMemory): string[] {
  const newUnlocks: string[] = []
  const existing = new Set(memory.unlockedFeatures)

  if (!existing.has('creative_mode') && memory.totalStars >= 10) {
    newUnlocks.push('creative_mode')
  }
  if (!existing.has('theme_ocean') && memory.totalStars >= 25) {
    newUnlocks.push('theme_ocean')
  }
  if (!existing.has('theme_space') && memory.totalStars >= 50) {
    newUnlocks.push('theme_space')
  }

  return newUnlocks
}
