'use client'

import { motion } from 'framer-motion'
import { QuestionAttempt } from '@/lib/types'

interface ProgressDotsProps {
  total: number
  attempts: QuestionAttempt[]   // completed answers so far
  current: number               // 0-based index of active question
}

export default function ProgressDots({ total, attempts, current }: ProgressDotsProps) {
  return (
    <div className="flex items-center justify-center gap-2">
      {Array.from({ length: total }, (_, i) => {
        const attempt = attempts[i]
        const isActive = i === current
        const isDone = i < attempts.length

        return (
          <motion.div
            key={i}
            initial={false}
            animate={{
              scale: isActive ? 1.25 : 1,
              opacity: i > current ? 0.35 : 1,
            }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            className="relative"
          >
            {isDone ? (
              // Completed dot — shows correct (green) or wrong (red)
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                className={`w-7 h-7 rounded-full flex items-center justify-center text-sm
                  ${attempt?.isCorrect
                    ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]'
                    : 'bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.6)]'
                  }`}
              >
                {attempt?.isCorrect ? '✓' : '✗'}
              </motion.div>
            ) : isActive ? (
              // Active dot — pulsing ring
              <div className="relative w-7 h-7">
                <motion.div
                  animate={{ scale: [1, 1.5], opacity: [0.6, 0] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                  className="absolute inset-0 rounded-full bg-indigo-400"
                />
                <div className="w-7 h-7 rounded-full bg-indigo-500 border-2 border-white shadow-md" />
              </div>
            ) : (
              // Future dot — empty
              <div className="w-7 h-7 rounded-full bg-white/40 border-2 border-white/60" />
            )}
          </motion.div>
        )
      })}
    </div>
  )
}
