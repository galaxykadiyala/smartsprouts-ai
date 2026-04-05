'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'

interface FloatingStar {
  id: number
  x: number
}

interface StarAnimationProps {
  trigger: boolean
  count?: number
}

export default function StarAnimation({ trigger, count = 3 }: StarAnimationProps) {
  const [stars, setStars] = useState<FloatingStar[]>([])
  const [nextId, setNextId] = useState(0)

  useEffect(() => {
    if (trigger) {
      const newStars: FloatingStar[] = Array.from({ length: count }, (_, i) => ({
        id: nextId + i,
        x: Math.random() * 80 - 40,
      }))
      setStars((prev) => [...prev, ...newStars])
      setNextId((prev) => prev + count)

      const timeout = setTimeout(() => {
        setStars((prev) => prev.filter((s) => !newStars.find((ns) => ns.id === s.id)))
      }, 1200)

      return () => clearTimeout(timeout)
    }
  }, [trigger]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <AnimatePresence>
        {stars.map((star) => (
          <motion.div
            key={star.id}
            className="absolute bottom-1/2 left-1/2 text-3xl"
            style={{ x: star.x }}
            initial={{ y: 0, opacity: 1, scale: 1 }}
            animate={{ y: -200, opacity: 0, scale: 0.5 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1, ease: 'easeOut' }}
          >
            ⭐
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
