'use client'

import { useEffect, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import TreasureChest from '@/components/ui/TreasureChest'

function LevelCompleteContent() {
  const searchParams = useSearchParams()
  const router = useRouter()

  const subject = searchParams.get('subject') || 'math'
  const stars = parseInt(searchParams.get('stars') || '0', 10)
  const accuracy = parseInt(searchParams.get('accuracy') || '0', 10)
  const level = parseInt(searchParams.get('level') || '1', 10)

  const passed = accuracy >= 80

  useEffect(() => {
    // Fire confetti if passed
    if (passed && typeof window !== 'undefined') {
      import('canvas-confetti').then(({ default: confetti }) => {
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#FFD700', '#FF69B4', '#7B68EE', '#00CED1'],
        })
      })
    }
  }, [passed])

  const getMessage = () => {
    if (accuracy === 100) return "Perfect score! You're a superstar! 🌟"
    if (accuracy >= 80) return "Amazing work! You passed the level! 🎉"
    if (accuracy >= 50) return "Good effort! Keep practicing to level up! 💪"
    return "Don't give up! Every expert was once a beginner! 🌱"
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white/90 backdrop-blur rounded-3xl shadow-2xl p-8 max-w-md w-full text-center"
      >
        {/* Header */}
        <motion.h1
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="font-fredoka text-4xl text-gray-800 mb-2"
        >
          {passed ? 'Level Complete! 🎉' : 'Good Try! 💪'}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-gray-600 font-nunito text-lg mb-6"
        >
          {getMessage()}
        </motion.p>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex justify-around mb-6"
        >
          <div className="text-center">
            <div className="text-4xl font-fredoka text-purple-600">{accuracy}%</div>
            <div className="text-sm text-gray-500 font-semibold">Accuracy</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-fredoka text-yellow-500">{stars}</div>
            <div className="text-sm text-gray-500 font-semibold">Stars Earned</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-fredoka text-blue-500">{level}</div>
            <div className="text-sm text-gray-500 font-semibold">Level</div>
          </div>
        </motion.div>

        {/* Treasure chest */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mb-6"
        >
          <TreasureChest stars={stars} badges={[]} />
        </motion.div>

        {/* Buttons */}
        <div className="flex flex-col gap-3">
          {passed && (
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => router.push(`/${subject}`)}
              className="w-full py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-fredoka text-xl rounded-3xl shadow-lg"
            >
              Next Level 🚀
            </motion.button>
          )}

          {!passed && (
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => router.push(`/${subject}`)}
              className="w-full py-4 bg-gradient-to-r from-orange-400 to-yellow-400 text-white font-fredoka text-xl rounded-3xl shadow-lg"
            >
              Try Again 🔄
            </motion.button>
          )}

          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => router.push('/')}
            className="w-full py-4 bg-gray-100 text-gray-700 font-bold text-lg rounded-3xl"
          >
            Go Home 🏠
          </motion.button>
        </div>
      </motion.div>
    </div>
  )
}

export default function LevelCompletePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center text-white font-fredoka text-2xl">
        Loading...
      </div>
    }>
      <LevelCompleteContent />
    </Suspense>
  )
}
