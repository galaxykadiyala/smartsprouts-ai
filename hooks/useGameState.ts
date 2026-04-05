'use client'

import { useState, useCallback } from 'react'
import { GameSession, Subject, QuestionAttempt } from '@/lib/types'
import {
  createSession,
  applyCorrectAnswer,
  applyWrongAnswer,
  addQuestionToSession,
} from '@/lib/gameState'
import { checkStreakBonus } from '@/lib/gamification'

interface AnswerResult {
  isCorrect: boolean
  streakBonus: { hasBonus: boolean; bonusStars: number }
  levelComplete: boolean
  gameOver: boolean
}

interface UseGameState {
  session: GameSession | null
  startSession: (subject: Subject, level: number) => void
  answerQuestion: (attempt: QuestionAttempt) => AnswerResult
  resetSession: () => void
  awardBonusStars: (stars: number) => void
}

const QUESTIONS_PER_LEVEL = 5

export function useGameState(): UseGameState {
  const [session, setSession] = useState<GameSession | null>(null)

  const startSession = useCallback((subject: Subject, level: number) => {
    setSession(createSession(subject, level))
  }, [])

  const answerQuestion = useCallback(
    (attempt: QuestionAttempt): AnswerResult => {
      if (!session) {
        return {
          isCorrect: false,
          streakBonus: { hasBonus: false, bonusStars: 0 },
          levelComplete: false,
          gameOver: false,
        }
      }

      let updatedSession: GameSession

      if (attempt.isCorrect) {
        updatedSession = applyCorrectAnswer(session)
      } else {
        updatedSession = applyWrongAnswer(session)
      }

      updatedSession = addQuestionToSession(updatedSession, attempt)

      const streakBonus = attempt.isCorrect
        ? checkStreakBonus(updatedSession.streak)
        : { hasBonus: false, bonusStars: 0 }

      if (streakBonus.hasBonus) {
        updatedSession = { ...updatedSession, stars: updatedSession.stars + streakBonus.bonusStars }
      }

      const levelComplete =
        updatedSession.questionsInLevel.length >= QUESTIONS_PER_LEVEL
      const gameOver = updatedSession.hearts === 0

      setSession(updatedSession)

      return {
        isCorrect: attempt.isCorrect,
        streakBonus,
        levelComplete,
        gameOver,
      }
    },
    [session]
  )

  const resetSession = useCallback(() => {
    setSession(null)
  }, [])

  const awardBonusStars = useCallback((stars: number) => {
    setSession((prev) =>
      prev ? { ...prev, stars: prev.stars + stars } : prev
    )
  }, [])

  return { session, startSession, answerQuestion, resetSession, awardBonusStars }
}
