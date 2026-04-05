'use client'

import { motion } from 'framer-motion'
import { BADGE_INFO } from '@/lib/gamification'
import { BadgeId } from '@/lib/types'

interface BadgeDisplayProps {
  badges: BadgeId[]
  showAll?: boolean
}

export default function BadgeDisplay({ badges, showAll = false }: BadgeDisplayProps) {
  const displayBadges = showAll
    ? (Object.keys(BADGE_INFO) as BadgeId[])
    : badges

  return (
    <div className="flex flex-wrap gap-2">
      {displayBadges.map((badgeId, index) => {
        const earned = badges.includes(badgeId)
        const info = BADGE_INFO[badgeId]

        return (
          <motion.div
            key={badgeId}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-bold
              ${earned
                ? 'bg-gradient-to-r from-yellow-400 to-orange-400 text-white shadow-md'
                : 'bg-gray-200 text-gray-400 opacity-50'
              }`}
            title={info.description}
          >
            <span>{info.emoji}</span>
            <span>{info.label}</span>
          </motion.div>
        )
      })}
    </div>
  )
}
