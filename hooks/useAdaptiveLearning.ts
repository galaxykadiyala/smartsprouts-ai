'use client'

import { useState, useCallback, useRef } from 'react'
import { Subject, Question, QuestionAttempt } from '@/lib/types'
import { getNextDifficulty, getAdaptedConcept } from '@/lib/adaptiveLearning'
import { GenerateQuestionRequest } from '@/lib/types'

interface UseAdaptiveLearning {
  currentDifficulty: number
  currentConcept: string | null
  loading: boolean
  error: string | null
  fetchNextQuestion: (
    subject: Subject,
    recentAttempts: QuestionAttempt[],
    weakConcepts: string[],
    strongConcepts: string[],
    avgResponseTime: number
  ) => Promise<Question | null>
  /** Fire-and-forget: fetch silently and cache for instant access later */
  prefetchNextQuestion: (
    subject: Subject,
    recentAttempts: QuestionAttempt[],
    weakConcepts: string[],
    strongConcepts: string[],
    avgResponseTime: number
  ) => void
  /** Returns cached pre-fetched question and clears the cache */
  consumePrefetch: () => Question | null
  advanceDifficulty: (recentAttempts: QuestionAttempt[]) => void
}

let questionCounter = 0

export function useAdaptiveLearning(initialDifficulty = 1): UseAdaptiveLearning {
  const [currentDifficulty, setCurrentDifficulty] = useState(initialDifficulty)
  const [currentConcept, setCurrentConcept] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Pre-fetch cache — stored in refs so they don't trigger re-renders
  const prefetchCache = useRef<Question | null>(null)
  const isPrefetching = useRef(false)

  // ── Core fetch (sets loading state, returns question) ──────────────────────
  const fetchNextQuestion = useCallback(
    async (
      subject: Subject,
      recentAttempts: QuestionAttempt[],
      weakConcepts: string[],
      strongConcepts: string[],
      avgResponseTime: number
    ): Promise<Question | null> => {
      setLoading(true)
      setError(null)

      const concept = getAdaptedConcept(subject, weakConcepts, currentConcept)
      setCurrentConcept(concept)

      const reqBody: GenerateQuestionRequest = {
        subject,
        difficulty: currentDifficulty,
        concept,
        recentAttempts: recentAttempts.slice(-5),
        weakConcepts,
        strongConcepts,
        avgResponseTime,
      }

      try {
        const res = await fetch('/api/generate-question', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(reqBody),
        })

        if (!res.ok) throw new Error(`HTTP ${res.status}`)

        const data = await res.json()
        questionCounter++

        const q: Question = {
          id: `q_${Date.now()}_${questionCounter}`,
          subject,
          concept: data.concept || concept,
          difficulty: data.difficulty || currentDifficulty,
          question: data.question,
          options: data.options,
          correctAnswer: data.correctAnswer,
        }

        setLoading(false)
        return q
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed')
        setLoading(false)
        return null
      }
    },
    [currentDifficulty, currentConcept]
  )

  // ── Silent pre-fetch (no loading state, stores to ref) ────────────────────
  const prefetchNextQuestion = useCallback(
    (
      subject: Subject,
      recentAttempts: QuestionAttempt[],
      weakConcepts: string[],
      strongConcepts: string[],
      avgResponseTime: number
    ): void => {
      // Skip if already prefetching or cache is full
      if (isPrefetching.current || prefetchCache.current) return
      isPrefetching.current = true

      const concept = getAdaptedConcept(subject, weakConcepts, currentConcept)
      const reqBody: GenerateQuestionRequest = {
        subject,
        difficulty: currentDifficulty,
        concept,
        recentAttempts: recentAttempts.slice(-5),
        weakConcepts,
        strongConcepts,
        avgResponseTime,
      }

      fetch('/api/generate-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reqBody),
      })
        .then((r) => r.json())
        .then((data) => {
          questionCounter++
          prefetchCache.current = {
            id: `q_${Date.now()}_${questionCounter}`,
            subject,
            concept: data.concept || concept,
            difficulty: data.difficulty || currentDifficulty,
            question: data.question,
            options: data.options,
            correctAnswer: data.correctAnswer,
          }
        })
        .catch(() => { /* silent */ })
        .finally(() => {
          isPrefetching.current = false
        })
    },
    [currentDifficulty, currentConcept]
  )

  // ── Consume pre-fetched question ──────────────────────────────────────────
  const consumePrefetch = useCallback((): Question | null => {
    const q = prefetchCache.current
    prefetchCache.current = null
    return q
  }, [])

  const advanceDifficulty = useCallback(
    (recentAttempts: QuestionAttempt[]) => {
      setCurrentDifficulty(getNextDifficulty(currentDifficulty, recentAttempts))
    },
    [currentDifficulty]
  )

  return {
    currentDifficulty,
    currentConcept,
    loading,
    error,
    fetchNextQuestion,
    prefetchNextQuestion,
    consumePrefetch,
    advanceDifficulty,
  }
}
