'use client'

import { motion } from 'framer-motion'
import { SubjectProgress } from '@/lib/types'

interface SubjectCardProps {
  id: string
  label: string
  emoji: string
  description: string
  iconGradient: string
  accentColor: string
  progress: SubjectProgress
  index: number
  isLastPlayed: boolean
  onClick: () => void
}

export default function SubjectCard({
  label,
  emoji,
  description,
  iconGradient,
  accentColor,
  progress,
  index,
  isLastPlayed,
  onClick,
}: SubjectCardProps) {
  const isNew = progress.questionsAnswered === 0
  // Progress within the current level: 0–5 questions
  const doneInLevel = progress.questionsAnswered % 5
  const levelPct = isNew ? 0 : doneInLevel === 0 ? 100 : (doneInLevel / 5) * 100
  const accuracyPct = Math.round(progress.overallAccuracy)

  return (
    <motion.button
      initial={{ opacity: 0, scale: 0.88, y: 14 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{
        delay: 0.18 + index * 0.07,
        type: 'spring',
        stiffness: 280,
        damping: 22,
      }}
      whileHover={{ scale: 1.03, y: -2 }}
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      className="bg-white rounded-3xl card-shadow p-4 text-left flex flex-col gap-3
        min-h-[172px] transition-shadow duration-200 focus:outline-none
        hover:shadow-[0_8px_32px_rgba(99,102,241,0.18)] relative overflow-hidden"
    >
      {/* "Last played" or "New" badge */}
      {(isLastPlayed || isNew) && (
        <motion.div
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 + index * 0.07 }}
          className={`absolute top-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded-full
            ${isNew
              ? 'bg-emerald-100 text-emerald-600 border border-emerald-200'
              : 'bg-indigo-100 text-indigo-600 border border-indigo-200'
            }`}
        >
          {isNew ? '🆕 New' : '▶ Resume'}
        </motion.div>
      )}

      {/* Icon with subtle bounce animation on last-played */}
      <motion.div
        animate={isLastPlayed ? { y: [0, -3, 0] } : {}}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${iconGradient}
          flex items-center justify-center text-3xl shadow-md flex-shrink-0`}
      >
        {emoji}
      </motion.div>

      {/* Subject name + description */}
      <div>
        <h2 className="font-fredoka text-xl text-gray-800 leading-none">{label}</h2>
        <p className="text-xs text-gray-400 font-semibold mt-0.5">{description}</p>
      </div>

      {/* Level + Stars */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${accentColor}`}>
          Lv. {progress.currentLevel}
        </span>
        <span className="text-xs font-bold text-yellow-500 flex items-center gap-0.5">
          ⭐ {progress.totalStars}
        </span>
        {accuracyPct > 0 && (
          <span className="text-xs font-semibold text-gray-300 ml-auto">
            {accuracyPct}%
          </span>
        )}
      </div>

      {/* Level progress bar */}
      <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden mt-auto">
        <motion.div
          className={`h-full rounded-full bg-gradient-to-r ${iconGradient}`}
          initial={{ width: 0 }}
          animate={{ width: `${levelPct}%` }}
          transition={{ duration: 0.85, delay: 0.35 + index * 0.07, ease: 'easeOut' }}
        />
      </div>
    </motion.button>
  )
}
