'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useLearningMemory } from '@/hooks/useLearningMemory'
import AccuracyStats from '@/components/dashboard/AccuracyStats'
import ConceptMasteryList from '@/components/dashboard/ConceptMasteryList'
import RewardSettings from '@/components/dashboard/RewardSettings'
import BadgeDisplay from '@/components/ui/BadgeDisplay'
import { Subject } from '@/lib/types'

const PIN_KEY = 'smartsprouts_parent_pin'
const DEFAULT_PIN = '1234'

function getStoredPin(): string {
  if (typeof window === 'undefined') return DEFAULT_PIN
  try {
    return localStorage.getItem(PIN_KEY) || DEFAULT_PIN
  } catch {
    return DEFAULT_PIN
  }
}

export default function ParentDashboard() {
  const router = useRouter()
  const { memory, resetMemory } = useLearningMemory()
  const [unlocked, setUnlocked] = useState(false)
  const [pin, setPin] = useState('')
  const [pinError, setPinError] = useState(false)
  const [showReset, setShowReset] = useState(false)
  const [changePin, setChangePin] = useState(false)
  const [newPin, setNewPin] = useState('')
  const [pinSaved, setPinSaved] = useState(false)

  const handlePinSubmit = () => {
    const stored = getStoredPin()
    if (pin === stored) {
      setUnlocked(true)
      setPinError(false)
    } else {
      setPinError(true)
      setPin('')
    }
  }

  const handlePinKey = (digit: string) => {
    if (pin.length < 4) {
      const newPin = pin + digit
      setPin(newPin)
      if (newPin.length === 4) {
        setTimeout(() => {
          const stored = getStoredPin()
          if (newPin === stored) {
            setUnlocked(true)
            setPinError(false)
          } else {
            setPinError(true)
            setPin('')
          }
        }, 100)
      }
    }
  }

  const handleSavePin = () => {
    if (newPin.length === 4) {
      if (typeof window !== 'undefined') {
        localStorage.setItem(PIN_KEY, newPin)
      }
      setPinSaved(true)
      setChangePin(false)
      setNewPin('')
      setTimeout(() => setPinSaved(false), 2000)
    }
  }

  const daysPlayed = (() => {
    if (memory.attempts.length === 0) return 0
    const days = new Set(
      memory.attempts.map((a) => new Date(a.timestamp).toDateString())
    )
    return days.size
  })()

  if (!unlocked) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white/90 rounded-3xl shadow-2xl p-8 max-w-sm w-full text-center"
        >
          <div className="text-5xl mb-4">🔐</div>
          <h1 className="font-fredoka text-3xl text-gray-800 mb-2">Parent Dashboard</h1>
          <p className="text-gray-500 mb-6">Enter your 4-digit PIN to continue</p>
          <p className="text-gray-400 text-sm mb-4">(Default PIN: 1234)</p>

          {/* PIN display */}
          <div className="flex justify-center gap-3 mb-6">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center text-2xl font-bold
                  ${i < pin.length
                    ? 'bg-purple-100 border-purple-400 text-purple-700'
                    : 'bg-gray-100 border-gray-300'
                  } ${pinError ? 'border-red-400 bg-red-50' : ''}`}
              >
                {i < pin.length ? '●' : ''}
              </div>
            ))}
          </div>

          {pinError && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-red-500 font-semibold mb-3"
            >
              Incorrect PIN. Try again!
            </motion.p>
          )}

          {/* Number pad */}
          <div className="grid grid-cols-3 gap-3">
            {['1','2','3','4','5','6','7','8','9','','0','⌫'].map((d, i) => (
              <button
                key={i}
                onClick={() => {
                  if (d === '⌫') setPin((p) => p.slice(0, -1))
                  else if (d) handlePinKey(d)
                }}
                disabled={!d}
                className={`h-14 rounded-2xl font-fredoka text-2xl transition-all active:scale-95
                  ${d
                    ? 'bg-gray-100 hover:bg-gray-200 text-gray-700 shadow-sm'
                    : 'opacity-0 cursor-default'
                  }`}
              >
                {d}
              </button>
            ))}
          </div>

          <button
            onClick={() => router.push('/')}
            className="mt-4 text-gray-400 text-sm underline"
          >
            ← Back to Home
          </button>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-white/90 backdrop-blur shadow-sm px-4 py-4 flex items-center justify-between">
        <button
          onClick={() => router.push('/')}
          className="font-bold text-gray-600 flex items-center gap-1"
        >
          ← Home
        </button>
        <h1 className="font-fredoka text-2xl text-gray-800">📊 Parent Dashboard</h1>
        <button
          onClick={() => setUnlocked(false)}
          className="text-sm text-gray-500 underline"
        >
          Lock
        </button>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Overview */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/90 rounded-3xl shadow-lg p-5"
        >
          <h2 className="font-fredoka text-xl text-gray-700 mb-4">📈 Overview</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-yellow-50 rounded-2xl p-4 text-center">
              <div className="text-3xl font-fredoka text-yellow-600">{memory.totalStars}</div>
              <div className="text-sm text-gray-500 font-semibold">Total Stars ⭐</div>
            </div>
            <div className="bg-purple-50 rounded-2xl p-4 text-center">
              <div className="text-3xl font-fredoka text-purple-600">{memory.badges.length}</div>
              <div className="text-sm text-gray-500 font-semibold">Badges Earned 🏅</div>
            </div>
            <div className="bg-blue-50 rounded-2xl p-4 text-center">
              <div className="text-3xl font-fredoka text-blue-600">{daysPlayed}</div>
              <div className="text-sm text-gray-500 font-semibold">Days Played 📅</div>
            </div>
            <div className="bg-green-50 rounded-2xl p-4 text-center">
              <div className="text-3xl font-fredoka text-green-600">{memory.attempts.length}</div>
              <div className="text-sm text-gray-500 font-semibold">Questions Answered 📝</div>
            </div>
          </div>

          {/* Daily goal */}
          <div className={`mt-4 rounded-2xl p-3 text-center font-semibold
            ${memory.dailyGoal.goalMet ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
            {memory.dailyGoal.goalMet
              ? '✅ Daily goal completed today!'
              : `📅 Today: ${memory.dailyGoal.questionsAnswered}/10 questions`
            }
          </div>
        </motion.section>

        {/* Accuracy per subject */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/90 rounded-3xl shadow-lg p-5"
        >
          <h2 className="font-fredoka text-xl text-gray-700 mb-4">🎯 Subject Progress</h2>
          <AccuracyStats subjectProgress={memory.subjectProgress} />
        </motion.section>

        {/* Response time */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-white/90 rounded-3xl shadow-lg p-5"
        >
          <h2 className="font-fredoka text-xl text-gray-700 mb-4">⏱️ Response Times</h2>
          {(['math', 'english', 'logic', 'analytical'] as Subject[]).map((subject) => {
            const subjectAttempts = memory.attempts.filter((a) => a.subject === subject)
            if (subjectAttempts.length === 0) return null
            const avgTime = Math.round(
              subjectAttempts.reduce((s, a) => s + a.timeTaken, 0) /
                subjectAttempts.length / 1000
            )
            const barWidth = Math.min(100, (avgTime / 15) * 100)
            return (
              <div key={subject} className="mb-3">
                <div className="flex justify-between text-sm font-semibold text-gray-600 mb-1">
                  <span className="capitalize">{subject}</span>
                  <span>{avgTime}s avg</span>
                </div>
                <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all
                      ${avgTime <= 5 ? 'bg-green-400' : avgTime <= 10 ? 'bg-yellow-400' : 'bg-orange-400'}`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
              </div>
            )
          })}
          {memory.attempts.length === 0 && (
            <p className="text-gray-400 text-center">No data yet. Start playing!</p>
          )}
        </motion.section>

        {/* Concept mastery */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/90 rounded-3xl shadow-lg p-5"
        >
          <h2 className="font-fredoka text-xl text-gray-700 mb-4">🧠 Concept Mastery</h2>
          <ConceptMasteryList conceptStats={memory.conceptStats} />
        </motion.section>

        {/* Badges */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="bg-white/90 rounded-3xl shadow-lg p-5"
        >
          <h2 className="font-fredoka text-xl text-gray-700 mb-4">🏅 Badges</h2>
          <BadgeDisplay badges={memory.badges} showAll />
        </motion.section>

        {/* Reward Settings */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <RewardSettings />
        </motion.section>

        {/* Change PIN */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="bg-white/90 rounded-3xl shadow-lg p-5"
        >
          <h2 className="font-fredoka text-xl text-gray-700 mb-3">🔐 Change PIN</h2>
          {!changePin ? (
            <button
              onClick={() => setChangePin(true)}
              className="w-full py-3 border-2 border-gray-200 rounded-2xl font-semibold text-gray-600 hover:bg-gray-50"
            >
              Change Parent PIN
            </button>
          ) : (
            <div className="space-y-3">
              <input
                type="password"
                maxLength={4}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter new 4-digit PIN"
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-center font-fredoka text-2xl tracking-widest focus:border-purple-400 outline-none"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleSavePin}
                  disabled={newPin.length !== 4}
                  className="flex-1 py-3 bg-purple-500 text-white rounded-2xl font-bold disabled:opacity-50"
                >
                  {pinSaved ? '✓ Saved!' : 'Save PIN'}
                </button>
                <button
                  onClick={() => { setChangePin(false); setNewPin('') }}
                  className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-2xl font-bold"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </motion.section>

        {/* Reset progress */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white/90 rounded-3xl shadow-lg p-5"
        >
          <h2 className="font-fredoka text-xl text-red-500 mb-3">⚠️ Reset Progress</h2>
          <p className="text-gray-500 text-sm mb-3">
            This will permanently delete all learning data, stars, and badges.
          </p>
          {!showReset ? (
            <button
              onClick={() => setShowReset(true)}
              className="w-full py-3 border-2 border-red-300 text-red-500 rounded-2xl font-bold hover:bg-red-50 transition-colors"
            >
              Reset All Progress
            </button>
          ) : (
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-2"
              >
                <p className="text-red-600 font-bold text-center">Are you sure? This cannot be undone!</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      resetMemory()
                      setShowReset(false)
                      router.push('/')
                    }}
                    className="flex-1 py-3 bg-red-500 text-white rounded-2xl font-bold"
                  >
                    Yes, Reset
                  </button>
                  <button
                    onClick={() => setShowReset(false)}
                    className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-2xl font-bold"
                  >
                    Cancel
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </motion.section>
      </div>
    </div>
  )
}
