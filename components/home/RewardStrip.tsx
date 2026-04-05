'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { RewardSettings } from '@/lib/types'

const DEFAULT: RewardSettings = {
  smallRewardThreshold: 50,
  bigRewardThreshold: 100,
  smallRewardLabel: 'Small Treat 🍦',
  bigRewardLabel: 'Big Reward 🎁',
}

interface RewardStripProps {
  totalStars: number
}

export default function RewardStrip({ totalStars }: RewardStripProps) {
  const [settings, setSettings] = useState<RewardSettings>(DEFAULT)

  useEffect(() => {
    try {
      const raw = localStorage.getItem('smartsprouts_rewards')
      if (raw) setSettings({ ...DEFAULT, ...JSON.parse(raw) })
    } catch { /* ignore */ }
  }, [])

  const allDone = totalStars >= settings.bigRewardThreshold
  const onSmall = totalStars < settings.smallRewardThreshold
  const threshold = onSmall ? settings.smallRewardThreshold : settings.bigRewardThreshold
  const label = onSmall ? settings.smallRewardLabel : settings.bigRewardLabel
  const pct = Math.min(100, Math.round((Math.min(totalStars, threshold) / threshold) * 100))
  const starsLeft = Math.max(0, threshold - totalStars)
  const isClose = pct >= 75

  if (allDone) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mx-4 mt-4 bg-gradient-to-r from-yellow-400 to-orange-400
          rounded-3xl p-4 shadow-lg text-white text-center font-bold"
      >
        🏆 All rewards earned — you&apos;re a champion!
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.38 }}
      className="mx-4 mt-4 bg-white rounded-3xl card-shadow p-4 relative z-10 overflow-hidden"
    >
      {/* Subtle shimmer background when close to goal */}
      {isClose && (
        <div className="absolute inset-0 animate-shimmer pointer-events-none opacity-30
          bg-gradient-to-r from-transparent via-yellow-100 to-transparent" />
      )}

      {/* Top row — star count + reward label */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1.5">
          <motion.span
            animate={{ rotate: [0, 12, -12, 0] }}
            transition={{ duration: 2, repeat: Infinity, delay: 1 }}
            className="text-xl"
          >
            ⭐
          </motion.span>
          <span className="font-fredoka text-2xl text-yellow-500 tabular-nums">
            {totalStars}
          </span>
          <span className="text-xs text-gray-400 font-semibold ml-0.5">stars</span>
        </div>

        {/* Pulsing gift icon + label */}
        <motion.div
          animate={{ scale: isClose ? [1, 1.08, 1] : 1 }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          className="flex items-center gap-1.5 bg-amber-50 border border-amber-100
            rounded-full px-3 py-1.5"
        >
          <motion.span
            animate={{ rotate: isClose ? [0, -10, 10, -6, 0] : 0 }}
            transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
            className="text-lg"
          >
            🎁
          </motion.span>
          <span className="text-xs font-bold text-amber-600 max-w-[90px] truncate">
            {label}
          </span>
        </motion.div>
      </div>

      {/* Progress track */}
      <div className="relative h-6 bg-gray-100 rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${
            isClose
              ? 'bg-gradient-to-r from-yellow-400 via-orange-400 to-amber-400 animate-reward-glow'
              : 'bg-gradient-to-r from-yellow-400 to-orange-400'
          }`}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1.1, delay: 0.55, ease: 'easeOut' }}
        />

        {/* Percentage label inside bar (when wide enough) */}
        {pct > 20 && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.3 }}
            className="absolute inset-0 flex items-center justify-center
              text-xs font-bold text-white drop-shadow"
            style={{ paddingLeft: `${Math.min(pct - 4, 80)}%` }}
          >
            {/* intentionally blank — percentage shown below */}
          </motion.span>
        )}

        {/* Shimmer sweep */}
        <div className="absolute inset-0 rounded-full animate-shimmer pointer-events-none opacity-60" />
      </div>

      {/* Bottom caption */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9 }}
        className="text-center text-xs font-semibold mt-2.5"
      >
        {isClose ? (
          <span className="text-orange-500">
            🎁 Almost there! <strong>{starsLeft}</strong> stars to unlock your surprise!
          </span>
        ) : (
          <span className="text-gray-400">
            ✨ <strong className="text-indigo-500">{starsLeft}</strong> more stars to unlock {label}
          </span>
        )}
      </motion.p>

      {/* Percentage badge */}
      <div className="absolute top-3.5 right-[calc(100%-var(--pct))] hidden">
        {/* spacer */}
      </div>
    </motion.div>
  )
}
