'use client'

import { useState, useEffect } from 'react'
import { RewardSettings as RewardSettingsType } from '@/lib/types'

const DEFAULT_SETTINGS: RewardSettingsType = {
  smallRewardThreshold: 50,
  bigRewardThreshold: 100,
  smallRewardLabel: 'Small Treat 🍦',
  bigRewardLabel: 'Big Reward 🎁',
}

export default function RewardSettings() {
  const [settings, setSettings] = useState<RewardSettingsType>(DEFAULT_SETTINGS)
  const [saved, setSaved] = useState(false)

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

  const handleSave = () => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('smartsprouts_rewards', JSON.stringify(settings))
        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
      } catch {
        // ignore
      }
    }
  }

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm">
      <h3 className="font-bold text-gray-700 text-lg mb-4">🎁 Reward Settings</h3>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-600 mb-1">
            Small Reward Label
          </label>
          <input
            type="text"
            value={settings.smallRewardLabel}
            onChange={(e) => setSettings((s) => ({ ...s, smallRewardLabel: e.target.value }))}
            className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 font-nunito focus:border-purple-400 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-600 mb-1">
            Stars needed for small reward
          </label>
          <input
            type="number"
            min={1}
            max={500}
            value={settings.smallRewardThreshold}
            onChange={(e) => setSettings((s) => ({ ...s, smallRewardThreshold: Number(e.target.value) }))}
            className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 font-nunito focus:border-purple-400 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-600 mb-1">
            Big Reward Label
          </label>
          <input
            type="text"
            value={settings.bigRewardLabel}
            onChange={(e) => setSettings((s) => ({ ...s, bigRewardLabel: e.target.value }))}
            className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 font-nunito focus:border-purple-400 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-600 mb-1">
            Stars needed for big reward
          </label>
          <input
            type="number"
            min={1}
            max={1000}
            value={settings.bigRewardThreshold}
            onChange={(e) => setSettings((s) => ({ ...s, bigRewardThreshold: Number(e.target.value) }))}
            className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 font-nunito focus:border-purple-400 outline-none"
          />
        </div>

        <button
          onClick={handleSave}
          className={`w-full py-3 rounded-2xl font-bold text-white transition-all
            ${saved
              ? 'bg-green-500'
              : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90'
            }`}
        >
          {saved ? '✓ Saved!' : 'Save Settings'}
        </button>
      </div>
    </div>
  )
}
