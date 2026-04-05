'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Subject } from '@/lib/types'

interface HeroHeaderProps {
  streak: number
  totalStars: number
  questionsToday: number
  dailyGoal: number
  goalMet: boolean
  lastSubject: Subject | null
}

interface ContextMessage {
  greeting: string
  headline: string
  sub: string
}

function buildMessage(
  streak: number,
  totalStars: number,
  questionsToday: number,
  goalMet: boolean,
): ContextMessage {
  // Priority order: streak > goal met > near-goal > first-time > default
  if (goalMet) {
    return {
      greeting: 'Amazing work 🏆',
      headline: 'Daily goal crushed!',
      sub: "You're a champion — come back tomorrow!",
    }
  }
  if (streak >= 10) {
    return {
      greeting: `${streak} in a row 🔥🔥`,
      headline: "You're unstoppable!",
      sub: 'Keep that streak alive!',
    }
  }
  if (streak >= 5) {
    return {
      greeting: `🔥 ${streak} streak!`,
      headline: "You're on fire, champ!",
      sub: `${streak} correct answers in a row — wow!`,
    }
  }
  if (questionsToday === 0 && totalStars === 0) {
    return {
      greeting: 'Hey champ 👋',
      headline: "Let's grow your brain!",
      sub: 'Pick a subject and start learning',
    }
  }
  if (questionsToday === 0 && totalStars > 0) {
    return {
      greeting: `Welcome back! ⭐`,
      headline: "Ready to keep going?",
      sub: `You've earned ${totalStars} stars so far — amazing!`,
    }
  }
  if (questionsToday >= 7) {
    return {
      greeting: 'Almost there 💪',
      headline: 'Finish strong today!',
      sub: `${10 - questionsToday} more questions to hit your goal!`,
    }
  }
  if (questionsToday >= 3) {
    return {
      greeting: "Good going 👏",
      headline: "You're in the zone!",
      sub: `${questionsToday} questions done today — keep it up!`,
    }
  }
  return {
    greeting: 'Hey champ 👋',
    headline: "Let's grow your brain today!",
    sub: 'Tap a subject below to start',
  }
}

export default function HeroHeader({
  streak,
  totalStars,
  questionsToday,
  dailyGoal,
  goalMet,
}: HeroHeaderProps) {
  const msg = buildMessage(streak, totalStars, questionsToday, goalMet)

  return (
    <motion.div
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="text-center pt-10 pb-1 px-6 relative z-10"
    >
      {/* App logo row */}
      <div className="flex items-center justify-center gap-2 mb-3">
        <span className="inline-block animate-soft-float text-3xl">🌱</span>
        <span className="font-fredoka text-2xl text-indigo-600 tracking-wide">SmartSprouts</span>
      </div>

      {/* Dynamic greeting — animates when it changes */}
      <AnimatePresence mode="wait">
        <motion.div
          key={msg.greeting}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35 }}
        >
          <p className="font-nunito text-sm font-bold text-indigo-400 tracking-widest uppercase mb-1">
            {msg.greeting}
          </p>
          <h1 className="font-fredoka text-4xl md:text-5xl text-indigo-800 leading-tight">
            {msg.headline}
          </h1>
          <p className="font-nunito text-sm font-semibold text-indigo-400 mt-1.5">
            {msg.sub}
          </p>
        </motion.div>
      </AnimatePresence>

      {/* Daily goal pill */}
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.3, type: 'spring', stiffness: 320 }}
        className="inline-flex items-center gap-2 mt-4"
      >
        {goalMet ? (
          <span className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-700
            border border-emerald-200 rounded-full px-4 py-1.5 text-sm font-bold shadow-sm">
            ✅ Daily goal complete!
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 bg-white/80 text-indigo-600
            border border-indigo-100 rounded-full px-4 py-1.5 text-sm font-bold shadow-sm
            backdrop-blur-sm">
            🎯 {questionsToday} / {dailyGoal} today
          </span>
        )}
      </motion.div>
    </motion.div>
  )
}
