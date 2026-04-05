'use client'

import { motion } from 'framer-motion'
import { BadgeId } from '@/lib/types'
import { BADGE_INFO } from '@/lib/gamification'

// All possible badges in display order
const ALL_BADGES: BadgeId[] = [
  'first_star',
  'streak_5',
  'streak_10',
  'daily_goal',
  'level_up',
  'perfect_level',
  'drawing_unlocked',
  'math_master',
  'english_master',
  'logic_master',
  'analytical_master',
]

const BADGE_COLORS: Record<BadgeId, string> = {
  first_star:          'from-yellow-400 to-amber-400',
  streak_5:            'from-orange-400 to-red-400',
  streak_10:           'from-red-500 to-rose-500',
  daily_goal:          'from-emerald-400 to-teal-400',
  level_up:            'from-sky-400 to-blue-500',
  perfect_level:       'from-violet-400 to-purple-500',
  drawing_unlocked:    'from-fuchsia-400 to-pink-400',
  math_master:         'from-amber-400 to-orange-500',
  english_master:      'from-blue-400 to-cyan-400',
  logic_master:        'from-green-400 to-teal-500',
  analytical_master:   'from-purple-400 to-indigo-500',
}

interface BadgesStripProps {
  earnedBadges: BadgeId[]
}

export default function BadgesStrip({ earnedBadges: earned }: BadgesStripProps) {
  const earnedSet = new Set(earned)

  // Show earned first, then locked
  const sorted = [
    ...ALL_BADGES.filter((b) => earnedSet.has(b)),
    ...ALL_BADGES.filter((b) => !earnedSet.has(b)),
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.65 }}
      className="mt-5 px-0"
    >
      <div className="flex items-center justify-between px-4 mb-2.5">
        <h3 className="font-fredoka text-lg text-gray-600">My Badges</h3>
        <span className="text-xs text-gray-400 font-semibold">
          {earned.length} / {ALL_BADGES.length}
        </span>
      </div>

      {/* Horizontal scroll row */}
      <div className="flex gap-3 overflow-x-auto px-4 pb-2 scrollbar-hide"
        style={{ scrollSnapType: 'x mandatory', WebkitOverflowScrolling: 'touch' }}>
        {sorted.map((badge, i) => {
          const info = BADGE_INFO[badge]
          const isEarned = earnedSet.has(badge)
          return (
            <motion.div
              key={badge}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.7 + i * 0.04, type: 'spring', stiffness: 300 }}
              style={{ scrollSnapAlign: 'start' }}
              className="flex-shrink-0 flex flex-col items-center gap-1.5 w-[72px]"
            >
              {/* Badge circle */}
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl
                shadow-md transition-all
                ${isEarned
                  ? `bg-gradient-to-br ${BADGE_COLORS[badge]}`
                  : 'bg-gray-100 grayscale opacity-40'
                }`}>
                {info.emoji}
              </div>
              <span className={`text-center text-[10px] font-bold leading-tight
                ${isEarned ? 'text-gray-600' : 'text-gray-300'}`}>
                {info.label}
              </span>
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}
