'use client'

import { useState, useEffect, useCallback } from 'react'
import { LearningMemory, QuestionAttempt, Subject } from '@/lib/types'
import {
  loadMemory,
  saveMemory,
  recordAttempt as recordAttemptLib,
  getWeakConcepts as getWeakConceptsLib,
  getStrongConcepts as getStrongConceptsLib,
} from '@/lib/learningMemory'

interface UseLearningMemory {
  memory: LearningMemory
  recordAttempt: (attempt: QuestionAttempt) => void
  getWeakConcepts: (subject: Subject) => string[]
  getStrongConcepts: (subject: Subject) => string[]
  addStars: (count: number) => void
  addBadges: (badges: string[]) => void
  addUnlockedFeatures: (features: string[]) => void
  levelUp: (subject: Subject) => void
  resetMemory: () => void
}

const DEFAULT_MEMORY: LearningMemory = {
  attempts: [],
  conceptStats: {},
  subjectProgress: {
    math:       { subject: 'math',       currentLevel: 1, overallAccuracy: 0, totalStars: 0, questionsAnswered: 0 },
    english:    { subject: 'english',    currentLevel: 1, overallAccuracy: 0, totalStars: 0, questionsAnswered: 0 },
    logic:      { subject: 'logic',      currentLevel: 1, overallAccuracy: 0, totalStars: 0, questionsAnswered: 0 },
    analytical: { subject: 'analytical', currentLevel: 1, overallAccuracy: 0, totalStars: 0, questionsAnswered: 0 },
  },
  totalStars: 0,
  badges: [],
  unlockedFeatures: [],
  dailyGoal: { date: '', questionsAnswered: 0, goalMet: false },
  lastPlayed: 0,
}

export function useLearningMemory(): UseLearningMemory {
  // Always start with the static default — matches server-rendered HTML exactly.
  // localStorage is loaded in useEffect (client-only), preventing hydration mismatch.
  const [memory, setMemory] = useState<LearningMemory>(DEFAULT_MEMORY)

  // Load from localStorage on mount
  useEffect(() => {
    const loaded = loadMemory()
    setMemory(loaded)
  }, [])

  const recordAttempt = useCallback((attempt: QuestionAttempt) => {
    setMemory((prev) => {
      const updated = recordAttemptLib(prev, attempt)
      saveMemory(updated)
      return updated
    })
  }, [])

  const addStars = useCallback((count: number) => {
    setMemory((prev) => {
      const updated = {
        ...prev,
        totalStars: prev.totalStars + count,
        subjectProgress: {
          ...prev.subjectProgress,
        },
      }
      saveMemory(updated)
      return updated
    })
  }, [])

  const addBadges = useCallback((badges: string[]) => {
    setMemory((prev) => {
      const badgeSet = new Set(prev.badges)
      badges.forEach((b) => badgeSet.add(b as any))
      const updated = { ...prev, badges: Array.from(badgeSet) as any }
      saveMemory(updated)
      return updated
    })
  }, [])

  const addUnlockedFeatures = useCallback((features: string[]) => {
    setMemory((prev) => {
      const featureSet = new Set(prev.unlockedFeatures)
      features.forEach((f) => featureSet.add(f))
      const updated = { ...prev, unlockedFeatures: Array.from(featureSet) }
      saveMemory(updated)
      return updated
    })
  }, [])

  const levelUp = useCallback((subject: Subject) => {
    setMemory((prev) => {
      const updated = {
        ...prev,
        subjectProgress: {
          ...prev.subjectProgress,
          [subject]: {
            ...prev.subjectProgress[subject],
            currentLevel: prev.subjectProgress[subject].currentLevel + 1,
          },
        },
      }
      saveMemory(updated)
      return updated
    })
  }, [])

  const resetMemory = useCallback(() => {
    const fresh = {
      attempts: [],
      conceptStats: {},
      subjectProgress: {
        math: { subject: 'math' as Subject, currentLevel: 1, overallAccuracy: 0, totalStars: 0, questionsAnswered: 0 },
        english: { subject: 'english' as Subject, currentLevel: 1, overallAccuracy: 0, totalStars: 0, questionsAnswered: 0 },
        logic: { subject: 'logic' as Subject, currentLevel: 1, overallAccuracy: 0, totalStars: 0, questionsAnswered: 0 },
        analytical: { subject: 'analytical' as Subject, currentLevel: 1, overallAccuracy: 0, totalStars: 0, questionsAnswered: 0 },
      },
      totalStars: 0,
      badges: [] as any[],
      unlockedFeatures: [],
      dailyGoal: { date: new Date().toDateString(), questionsAnswered: 0, goalMet: false },
      lastPlayed: Date.now(),
    }
    setMemory(fresh)
    saveMemory(fresh)
  }, [])

  const getWeakConcepts = useCallback(
    (subject: Subject) => getWeakConceptsLib(memory, subject),
    [memory]
  )

  const getStrongConcepts = useCallback(
    (subject: Subject) => getStrongConceptsLib(memory, subject),
    [memory]
  )

  return {
    memory,
    recordAttempt,
    getWeakConcepts,
    getStrongConcepts,
    addStars,
    addBadges,
    addUnlockedFeatures,
    levelUp,
    resetMemory,
  }
}
