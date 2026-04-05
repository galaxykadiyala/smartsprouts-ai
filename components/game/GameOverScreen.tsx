'use client'

import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'

interface GameOverScreenProps {
  stars: number
  onTryAgain: () => void
}

export default function GameOverScreen({ stars, onTryAgain }: GameOverScreenProps) {
  const router = useRouter()

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <motion.div
        className="bg-white rounded-3xl shadow-2xl p-8 mx-4 max-w-sm w-full text-center"
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      >
        <motion.div
          className="text-7xl mb-4"
          animate={{ rotate: [-10, 10, -10, 10, 0] }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          💔
        </motion.div>

        <h2 className="font-fredoka text-3xl text-gray-800 mb-2">
          Oh no!
        </h2>
        <p className="text-gray-600 font-nunito text-lg mb-4">
          You ran out of hearts! But that&apos;s okay — practice makes perfect! 🌟
        </p>

        {stars > 0 && (
          <div className="bg-yellow-50 rounded-2xl p-3 mb-6">
            <p className="text-yellow-700 font-bold">
              You earned {stars} ⭐ this session!
            </p>
          </div>
        )}

        <div className="flex flex-col gap-3">
          <motion.button
            onClick={onTryAgain}
            whileTap={{ scale: 0.97 }}
            className="w-full py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-fredoka text-xl rounded-3xl shadow-lg"
          >
            Try Again 💪
          </motion.button>

          <motion.button
            onClick={() => router.push('/')}
            whileTap={{ scale: 0.97 }}
            className="w-full py-4 bg-gray-100 text-gray-700 font-bold text-lg rounded-3xl"
          >
            Go Home 🏠
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  )
}
