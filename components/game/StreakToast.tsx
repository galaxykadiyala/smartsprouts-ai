'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface StreakToastProps {
  streak: number
}

const STREAK_MESSAGES: Record<number, { text: string; emoji: string; color: string }> = {
  3:  { text: '3 in a row!',    emoji: '🔥',    color: 'from-orange-400 to-amber-400'  },
  5:  { text: 'On fire! 5!',    emoji: '🔥🔥',  color: 'from-orange-500 to-red-500'    },
  7:  { text: 'Unstoppable!',   emoji: '⚡',    color: 'from-yellow-400 to-orange-500'  },
  10: { text: '10 in a row!!! Amazing!', emoji: '🌟', color: 'from-violet-500 to-pink-500' },
}

const ENCOURAGEMENTS = [
  { text: 'Great job!',     emoji: '🎉' },
  { text: 'Keep going!',    emoji: '💪' },
  { text: "You're smart!",  emoji: '🧠' },
  { text: 'Awesome!',       emoji: '⭐' },
  { text: 'Brilliant!',     emoji: '✨' },
]

let lastEncouragement = -1

export function getEncouragement() {
  let idx
  do { idx = Math.floor(Math.random() * ENCOURAGEMENTS.length) }
  while (idx === lastEncouragement)
  lastEncouragement = idx
  return ENCOURAGEMENTS[idx]
}

export default function StreakToast({ streak }: StreakToastProps) {
  const [visible, setVisible] = useState(false)
  const [lastShown, setLastShown] = useState(0)

  const milestones = Object.keys(STREAK_MESSAGES).map(Number)
  const milestone = milestones.find((m) => m === streak)

  useEffect(() => {
    if (milestone && milestone !== lastShown) {
      setVisible(true)
      setLastShown(milestone)
      const t = setTimeout(() => setVisible(false), 2200)
      return () => clearTimeout(t)
    }
  }, [streak, milestone, lastShown])

  const msg = milestone ? STREAK_MESSAGES[milestone] : null

  return (
    <AnimatePresence>
      {visible && msg && (
        <motion.div
          key={`streak-${milestone}`}
          initial={{ scale: 0.6, opacity: 0, y: -20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.8, opacity: 0, y: -10 }}
          transition={{ type: 'spring', stiffness: 500, damping: 22 }}
          className="fixed top-20 left-1/2 -translate-x-1/2 z-[60] pointer-events-none"
        >
          <div className={`bg-gradient-to-r ${msg.color}
            rounded-3xl px-6 py-3 shadow-2xl flex items-center gap-2`}>
            <span className="text-2xl">{msg.emoji}</span>
            <span className="font-fredoka text-xl text-white drop-shadow">
              {msg.text}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
