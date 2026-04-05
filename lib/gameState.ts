import { GameSession, Subject, QuestionAttempt } from './types'

export function createSession(subject: Subject, level: number): GameSession {
  return {
    subject,
    level,
    questionsInLevel: [],
    stars: 0,
    hearts: 3,
    streak: 0,
    revisionMode: false,
    focusConcept: null,
  }
}

export function applyCorrectAnswer(session: GameSession): GameSession {
  return {
    ...session,
    stars: session.stars + 1,
    streak: session.streak + 1,
  }
}

export function applyWrongAnswer(session: GameSession): GameSession {
  return {
    ...session,
    hearts: Math.max(0, session.hearts - 1),
    streak: 0,
  }
}

export function addQuestionToSession(
  session: GameSession,
  attempt: QuestionAttempt
): GameSession {
  return {
    ...session,
    questionsInLevel: [...session.questionsInLevel, attempt],
  }
}
