'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useRef } from 'react'

interface HeartDisplayProps {
  hearts: number
  maxHearts?: number
}

export default function HeartDisplay({ hearts, maxHearts = 3 }: HeartDisplayProps) {
  const prevHearts = useRef(hearts)
  const justLost = hearts < prevHearts.current
  prevHearts.current = hearts

  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: maxHearts }, (_, i) => {
        const filled = i < hearts
        const wasJustLost = justLost && i === hearts  // the heart that just disappeared

        return (
          <AnimatePresence key={i} mode="wait">
            {filled ? (
              <motion.span
                key="full"
                initial={false}
                className="text-2xl leading-none select-none"
              >
                ❤️
              </motion.span>
            ) : (
              <motion.span
                key="empty"
                initial={wasJustLost ? { scale: 1.6, rotate: -15 } : false}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                className="text-2xl leading-none select-none"
              >
                🩶
              </motion.span>
            )}
          </AnimatePresence>
        )
      })}
    </div>
  )
}
