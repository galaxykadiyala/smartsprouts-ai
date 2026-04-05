'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'
import { BADGE_INFO } from '@/lib/gamification'
import { BadgeId } from '@/lib/types'

interface TreasureChestProps {
  stars: number
  badges?: BadgeId[]
  onAnimationComplete?: () => void
}

export default function TreasureChest({ stars, badges = [], onAnimationComplete }: TreasureChestProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [showRewards, setShowRewards] = useState(false)

  useEffect(() => {
    const t1 = setTimeout(() => setIsOpen(true), 500)
    const t2 = setTimeout(() => {
      setShowRewards(true)
      onAnimationComplete?.()
    }, 1200)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex flex-col items-center gap-4">
      <motion.div
        className="text-8xl cursor-pointer select-none"
        animate={isOpen ? {
          scale: [1, 1.3, 1.1],
          rotate: [0, -10, 10, -5, 5, 0],
        } : {}}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        onClick={() => !isOpen && setIsOpen(true)}
      >
        {isOpen ? '📦' : '🪙'}
      </motion.div>

      <AnimatePresence>
        {showRewards && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="flex flex-col items-center gap-3"
          >
            {stars > 0 && (
              <motion.div
                className="flex items-center gap-2 text-yellow-500 font-fredoka text-3xl"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                {'⭐'.repeat(Math.min(stars, 3))}
                <span className="text-2xl text-gray-700">+{stars} Stars!</span>
              </motion.div>
            )}

            {badges.map((badgeId, index) => (
              <motion.div
                key={badgeId}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + index * 0.15 }}
                className="flex items-center gap-2 bg-yellow-100 border-2 border-yellow-400 rounded-2xl px-4 py-2"
              >
                <span className="text-2xl">{BADGE_INFO[badgeId].emoji}</span>
                <div>
                  <div className="font-bold text-gray-800">{BADGE_INFO[badgeId].label}</div>
                  <div className="text-sm text-gray-600">{BADGE_INFO[badgeId].description}</div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
