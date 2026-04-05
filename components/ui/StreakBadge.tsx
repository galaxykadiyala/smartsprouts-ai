'use client'

import { motion } from 'framer-motion'

interface StreakBadgeProps {
  streak: number
}

export default function StreakBadge({ streak }: StreakBadgeProps) {
  if (streak === 0) return null

  const isHot = streak >= 5

  return (
    <motion.div
      className={`flex items-center gap-1 px-3 py-1 rounded-full font-bold text-white
        ${isHot
          ? 'bg-gradient-to-r from-orange-400 to-red-500 shadow-lg'
          : 'bg-gradient-to-r from-yellow-400 to-orange-400'
        }`}
      animate={isHot ? {
        boxShadow: [
          '0 0 5px rgba(251,146,60,0.5)',
          '0 0 20px rgba(251,146,60,0.9)',
          '0 0 5px rgba(251,146,60,0.5)',
        ],
      } : {}}
      transition={{ duration: 2, repeat: Infinity }}
    >
      <span className="text-lg">🔥</span>
      <span className="text-base font-fredoka">{streak}</span>
    </motion.div>
  )
}
