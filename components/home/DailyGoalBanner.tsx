'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'

interface DailyGoalBannerProps {
  questionsToday: number
  dailyGoal: number
  goalMet: boolean
}

export default function DailyGoalBanner({
  questionsToday,
  dailyGoal,
  goalMet,
}: DailyGoalBannerProps) {
  const [dismissed, setDismissed] = useState(false)
  const remaining = dailyGoal - questionsToday

  // Only show when there's genuine progress but goal not met, and not dismissed
  const shouldShow = !goalMet && questionsToday > 0 && !dismissed

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          initial={{ opacity: 0, height: 0, marginTop: 0 }}
          animate={{ opacity: 1, height: 'auto', marginTop: 12 }}
          exit={{ opacity: 0, height: 0, marginTop: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="mx-4 relative z-10"
        >
          <div className="bg-gradient-to-r from-indigo-500 to-violet-500
            rounded-2xl px-4 py-3 flex items-center gap-3 shadow-[0_4px_20px_rgba(99,102,241,0.35)]">

            {/* Pulsing target icon */}
            <motion.span
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              className="text-2xl flex-shrink-0"
            >
              🎯
            </motion.span>

            {/* Text */}
            <div className="flex-1">
              <p className="font-fredoka text-white text-base leading-tight">
                {remaining === 1
                  ? 'Just 1 more question to finish!'
                  : `${remaining} more questions to hit your goal!`}
              </p>
              {/* Mini progress dots */}
              <div className="flex gap-1 mt-1.5">
                {Array.from({ length: dailyGoal }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${
                      i < questionsToday ? 'bg-white' : 'bg-white/25'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Dismiss */}
            <button
              onClick={() => setDismissed(true)}
              className="text-white/50 hover:text-white/80 transition-colors text-lg
                flex-shrink-0 w-6 h-6 flex items-center justify-center"
              aria-label="Dismiss"
            >
              ×
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
