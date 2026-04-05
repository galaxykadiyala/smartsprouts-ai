'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Subject, QuestionAttempt, Question } from '@/lib/types'
import { useGameState } from '@/hooks/useGameState'
import { useLearningMemory } from '@/hooks/useLearningMemory'
import { useAdaptiveLearning } from '@/hooks/useAdaptiveLearning'
import { useSound } from '@/hooks/useSound'
import HeartDisplay from '@/components/ui/HeartDisplay'
import QuestionCard from '@/components/game/QuestionCard'
import AnswerOption from '@/components/game/AnswerOption'
import FeedbackOverlay from '@/components/game/FeedbackOverlay'
import TimerBar from '@/components/game/TimerBar'
import GameOverScreen from '@/components/game/GameOverScreen'
import ProgressDots from '@/components/game/ProgressDots'
import StreakToast from '@/components/game/StreakToast'

type ScreenState = 'loading' | 'question' | 'correct' | 'wrong' | 'game_over'

const VALID_SUBJECTS: Subject[] = ['math', 'english', 'logic', 'analytical']
const QUESTIONS_PER_LEVEL = 5
const TIMER_SECONDS = 15

const SUBJECT_CONFIG: Record<Subject, {
  label: string; emoji: string
  gradient: string; lightBg: string; ring: string
}> = {
  math:       { label: 'Math',       emoji: '🔢', gradient: 'from-amber-400 to-orange-500',   lightBg: 'bg-amber-50',   ring: 'ring-amber-300'   },
  english:    { label: 'English',    emoji: '📚', gradient: 'from-sky-400 to-blue-500',        lightBg: 'bg-sky-50',     ring: 'ring-sky-300'     },
  logic:      { label: 'Logic',      emoji: '🧩', gradient: 'from-emerald-400 to-teal-500',   lightBg: 'bg-emerald-50', ring: 'ring-emerald-300' },
  analytical: { label: 'Analytical', emoji: '🔍', gradient: 'from-violet-400 to-purple-500',  lightBg: 'bg-violet-50',  ring: 'ring-violet-300'  },
}

export default function SubjectPage() {
  const params = useParams()
  const router = useRouter()
  const subjectParam = params.subject as string
  const subject = VALID_SUBJECTS.includes(subjectParam as Subject) ? (subjectParam as Subject) : null

  const { session, startSession, answerQuestion }                           = useGameState()
  const { memory, recordAttempt, addStars, addBadges,
          addUnlockedFeatures, levelUp, getWeakConcepts, getStrongConcepts } = useLearningMemory()
  const adaptive = useAdaptiveLearning(memory.subjectProgress[subject ?? 'math']?.currentLevel ?? 1)
  const { playCorrect, playWrong, playCelebration }                         = useSound()

  const [screenState, setScreenState]     = useState<ScreenState>('loading')
  const [currentQuestion, setCurrentQ]   = useState<Question | null>(null)
  const [selectedAnswer, setSelected]    = useState<string | null>(null)
  const [timerKey, setTimerKey]          = useState(0)
  const [timerPaused, setTimerPaused]    = useState(false)

  const questionStartTime = useRef(Date.now())
  const hasAnswered       = useRef(false)
  const mounted           = useRef(false)

  const cfg     = subject ? SUBJECT_CONFIG[subject] : null
  const progress = subject ? memory.subjectProgress[subject] : null

  // ── Context helper ───────────────────────────────────────────────────────────
  const getCtx = useCallback(() => {
    if (!subject) return null
    const weak    = getWeakConcepts(subject)
    const strong  = getStrongConcepts(subject)
    const recent  = memory.attempts.filter((a) => a.subject === subject).slice(-10)
    const avgTime = recent.length ? recent.reduce((s, a) => s + a.timeTaken, 0) / recent.length : 5000
    return { weak, strong, recent, avgTime }
  }, [subject, getWeakConcepts, getStrongConcepts, memory.attempts])

  // ── Show a question (from fetch or prefetch) ─────────────────────────────────
  const showQuestion = useCallback((q: Question) => {
    setCurrentQ(q)
    setSelected(null)
    setTimerKey((k) => k + 1)
    setTimerPaused(false)
    questionStartTime.current = Date.now()
    hasAnswered.current = false
    setScreenState('question')
  }, [])

  // ── Load next question (prefetch cache first, then fetch) ────────────────────
  const loadNext = useCallback(async () => {
    if (!subject) return
    const cached = adaptive.consumePrefetch()
    if (cached) { showQuestion(cached); return }

    setScreenState('loading')
    const ctx = getCtx()
    if (!ctx) return
    const q = await adaptive.fetchNextQuestion(subject, ctx.recent, ctx.weak, ctx.strong, ctx.avgTime)
    if (q) showQuestion(q)
  }, [subject, adaptive, getCtx, showQuestion])

  // ── Mount: start session + fetch first question in parallel ─────────────────
  useEffect(() => {
    if (!subject || mounted.current) return
    mounted.current = true
    const level = memory.subjectProgress[subject].currentLevel
    startSession(subject, level)
    loadNext()
  }, [subject]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Answer handler ───────────────────────────────────────────────────────────
  const handleAnswer = useCallback((answer: string) => {
    if (hasAnswered.current || !currentQuestion || !subject) return
    hasAnswered.current = true
    setTimerPaused(true)
    setSelected(answer)

    const timeTaken = Date.now() - questionStartTime.current
    const isCorrect = answer === currentQuestion.correctAnswer

    const attempt: QuestionAttempt = {
      questionId: currentQuestion.id,
      subject:    currentQuestion.subject,
      concept:    currentQuestion.concept,
      difficulty: currentQuestion.difficulty,
      selectedAnswer: answer,
      isCorrect,
      timeTaken,
      timestamp: Date.now(),
    }

    recordAttempt(attempt)
    const result = answerQuestion(attempt)

    if (isCorrect) {
      playCorrect()
      setScreenState('correct')
      addStars(1)
      if (result.streakBonus.hasBonus) addStars(result.streakBonus.bonusStars)
    } else {
      playWrong()
      setScreenState('wrong')
    }

    const newTotal = memory.totalStars + (isCorrect ? 1 : 0)
    if (newTotal >= 10 && !memory.unlockedFeatures.includes('creative_mode'))  addUnlockedFeatures(['creative_mode'])
    if (newTotal >= 25 && !memory.unlockedFeatures.includes('theme_ocean'))    addUnlockedFeatures(['theme_ocean'])
    if (newTotal >= 50 && !memory.unlockedFeatures.includes('theme_space'))    addUnlockedFeatures(['theme_space'])

    // 🔑 Pre-fetch next question during feedback animation
    const ctx = getCtx()
    if (ctx) adaptive.prefetchNextQuestion(subject, ctx.recent, ctx.weak, ctx.strong, ctx.avgTime)
  }, [currentQuestion, subject, recordAttempt, answerQuestion, playCorrect, playWrong,
      addStars, addUnlockedFeatures, memory, getCtx, adaptive])

  const handleTimerExpire = useCallback(() => {
    if (!hasAnswered.current && screenState === 'question') handleAnswer('__timeout__')
  }, [handleAnswer, screenState])

  // ── After feedback ───────────────────────────────────────────────────────────
  const handleFeedbackComplete = useCallback(() => {
    if (!session) return

    if (session.hearts <= 0) { setScreenState('game_over'); return }

    if (session.questionsInLevel.length >= QUESTIONS_PER_LEVEL) {
      const correct  = session.questionsInLevel.filter((a) => a.isCorrect).length
      const accuracy = Math.round((correct / QUESTIONS_PER_LEVEL) * 100)

      if (accuracy >= 80 && subject) {
        levelUp(subject)
        adaptive.advanceDifficulty(session.questionsInLevel)
        playCelebration()
      }

      const newBadges: string[] = []
      if (memory.totalStars === 0 && session.stars > 0) newBadges.push('first_star')
      if (session.streak >= 5)  newBadges.push('streak_5')
      if (session.streak >= 10) newBadges.push('streak_10')
      if (correct === QUESTIONS_PER_LEVEL) newBadges.push('perfect_level')
      if (newBadges.length > 0) addBadges(newBadges as any)

      router.push(`/level-complete?subject=${subject}&stars=${session.stars}&accuracy=${accuracy}&level=${session.level}`)
      return
    }

    loadNext()
  }, [session, subject, levelUp, adaptive, playCelebration, addStars, addBadges,
      memory, router, loadNext])

  if (!subject || !cfg) {
    return <div className="min-h-screen flex items-center justify-center text-2xl font-fredoka text-gray-600">Invalid subject 😕</div>
  }

  const questionNumber = (session?.questionsInLevel.length ?? 0) + (screenState === 'question' ? 1 : 0)

  return (
    <div className={`min-h-screen flex flex-col ${cfg.lightBg}`}>

      {/* ── Streak toast (portal-like, z-60) ──────────────────────────────────── */}
      <StreakToast streak={session?.streak ?? 0} />

      {/* ════════════════════════════════════════════════════════════════════════
          TOP BAR
      ══════════════════════════════════════════════════════════════════════════ */}
      <div className={`bg-gradient-to-r ${cfg.gradient} px-4 pt-5 pb-4
        shadow-[0_4px_20px_rgba(0,0,0,0.15)]`}>
        <div className="max-w-lg mx-auto">

          {/* Row 1: back / subject title / stars */}
          <div className="flex items-center justify-between mb-3">
            <button
              onClick={() => router.push('/')}
              className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center
                text-white font-bold text-lg active:bg-white/30 transition-colors"
              aria-label="Home"
            >
              ←
            </button>

            <div className="flex items-center gap-2 bg-white/20 rounded-full px-4 py-1.5">
              <span className="text-xl">{cfg.emoji}</span>
              <span className="font-fredoka text-white text-lg">{cfg.label}</span>
              <span className="bg-white/25 rounded-full px-2 py-0.5 text-xs font-bold text-white">
                Lv.{progress?.currentLevel}
              </span>
            </div>

            <div className="flex items-center gap-1.5 bg-white/20 rounded-full px-3 py-1.5">
              <span className="text-base">⭐</span>
              <span className="font-fredoka text-white text-base">{session?.stars ?? 0}</span>
            </div>
          </div>

          {/* Row 2: hearts + streak */}
          <div className="flex items-center justify-between mb-3">
            <HeartDisplay hearts={session?.hearts ?? 3} />

            {/* Streak badge */}
            <AnimatePresence>
              {(session?.streak ?? 0) > 0 && (
                <motion.div
                  key="streak"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                  className={`flex items-center gap-1 rounded-full px-3 py-1
                    font-bold text-white text-sm
                    ${(session?.streak ?? 0) >= 5
                      ? 'bg-orange-500 shadow-[0_0_12px_rgba(251,146,60,0.8)]'
                      : 'bg-white/25'
                    }`}
                >
                  <motion.span
                    animate={(session?.streak ?? 0) >= 5
                      ? { rotate: [0, -10, 10, -6, 0] }
                      : {}}
                    transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
                    className="text-base"
                  >
                    🔥
                  </motion.span>
                  <span className="font-fredoka">{session?.streak}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Row 3: progress dots */}
          <ProgressDots
            total={QUESTIONS_PER_LEVEL}
            attempts={session?.questionsInLevel ?? []}
            current={Math.min(session?.questionsInLevel.length ?? 0, QUESTIONS_PER_LEVEL - 1)}
          />

          {/* Row 4: timer (only during question) */}
          <div className="mt-3 h-2.5">
            {screenState === 'question' && (
              <TimerBar
                key={timerKey}
                duration={TIMER_SECONDS}
                onExpire={handleTimerExpire}
                paused={timerPaused}
              />
            )}
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════════════════════
          CONTENT
      ══════════════════════════════════════════════════════════════════════════ */}
      <div className="flex-1 flex flex-col px-4 pt-5 pb-36 max-w-lg mx-auto w-full">
        <AnimatePresence mode="wait">

          {/* Loading */}
          {screenState === 'loading' && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center flex-1 gap-4"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 0.85, repeat: Infinity, ease: 'linear' }}
                className="text-6xl"
              >
                🌟
              </motion.div>
              <p className="font-fredoka text-xl text-gray-500">
                Getting your question…
              </p>
            </motion.div>
          )}

          {/* Question + Answers */}
          {(screenState === 'question' || screenState === 'correct' || screenState === 'wrong')
            && currentQuestion && (
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="flex flex-col gap-4"
            >
              {/* Question number label */}
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                  Question {questionNumber} of {QUESTIONS_PER_LEVEL}
                </span>
                {/* Difficulty dots — subtle */}
                <div className="flex gap-1">
                  {Array.from({ length: 5 }, (_, i) => (
                    <div key={i} className={`w-1.5 h-1.5 rounded-full transition-colors
                      ${i < currentQuestion.difficulty
                        ? 'bg-indigo-400'
                        : 'bg-gray-200'}`} />
                  ))}
                </div>
              </div>

              {/* Question card */}
              <QuestionCard
                question={currentQuestion.question}
                concept={currentQuestion.concept}
                difficulty={currentQuestion.difficulty}
                questionNumber={questionNumber}
                totalQuestions={QUESTIONS_PER_LEVEL}
              />

              {/* Answer grid — 2 × 2 */}
              <div className="grid grid-cols-2 gap-3 mt-1">
                {currentQuestion.options.map((option, i) => {
                  let state: 'idle' | 'correct' | 'wrong' | 'disabled' = 'idle'
                  if (selectedAnswer !== null) {
                    if (option === currentQuestion.correctAnswer) state = 'correct'
                    else if (option === selectedAnswer)           state = 'wrong'
                    else                                         state = 'disabled'
                  }
                  return (
                    <AnswerOption
                      key={option}
                      option={option}
                      index={i}
                      state={state}
                      onSelect={() => handleAnswer(option)}
                    />
                  )
                })}
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* ════════════════════════════════════════════════════════════════════════
          FEEDBACK BANNER + STARS (non-blocking, slides from bottom)
      ══════════════════════════════════════════════════════════════════════════ */}
      <FeedbackOverlay
        type={screenState === 'correct' ? 'correct' : screenState === 'wrong' ? 'wrong' : null}
        onComplete={handleFeedbackComplete}
        delay={1100}
      />

      {/* ════════════════════════════════════════════════════════════════════════
          GAME OVER
      ══════════════════════════════════════════════════════════════════════════ */}
      {screenState === 'game_over' && session && (
        <GameOverScreen
          stars={session.stars}
          onTryAgain={() => {
            mounted.current = false
            startSession(subject, progress?.currentLevel ?? 1)
            loadNext()
          }}
        />
      )}
    </div>
  )
}
