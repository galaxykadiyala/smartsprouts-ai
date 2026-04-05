'use client'

import { useEffect, useState } from 'react'
import ProgressBar from './ProgressBar'
import { RewardSettings } from '@/lib/types'

interface ParentRewardBarProps {
  totalStars: number
}

const DEFAULT_SETTINGS: RewardSettings = {
  smallRewardThreshold: 50,
  bigRewardThreshold: 100,
  smallRewardLabel: 'Small Treat 🍦',
  bigRewardLabel: 'Big Reward 🎁',
}

export default function ParentRewardBar({ totalStars }: ParentRewardBarProps) {
  const [settings, setSettings] = useState<RewardSettings>(DEFAULT_SETTINGS)

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      const raw = localStorage.getItem('smartsprouts_rewards')
      if (raw) {
        setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(raw) })
      }
    } catch {
      // ignore
    }
  }, [])

  const nextThreshold =
    totalStars < settings.smallRewardThreshold
      ? settings.smallRewardThreshold
      : settings.bigRewardThreshold

  const nextLabel =
    totalStars < settings.smallRewardThreshold
      ? settings.smallRewardLabel
      : totalStars < settings.bigRewardThreshold
        ? settings.bigRewardLabel
        : '🏆 All rewards earned!'

  const progressValue = Math.min(totalStars, nextThreshold)
  const isComplete = totalStars >= settings.bigRewardThreshold

  if (isComplete) {
    return (
      <div className="bg-white/80 rounded-2xl p-3 text-center">
        <p className="font-bold text-yellow-600">🏆 All rewards earned! Amazing job!</p>
      </div>
    )
  }

  return (
    <div className="bg-white/80 rounded-2xl p-3">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-bold text-gray-600">⭐ {totalStars} stars</span>
        <span className="text-sm font-semibold text-purple-600">{nextLabel}</span>
      </div>
      <ProgressBar
        value={progressValue}
        max={nextThreshold}
        color="bg-gradient-to-r from-yellow-400 to-orange-400"
        showPercentage
        height="h-3"
      />
      <p className="text-xs text-gray-500 mt-1 text-center">
        {nextThreshold - totalStars} more stars to unlock!
      </p>
    </div>
  )
}
