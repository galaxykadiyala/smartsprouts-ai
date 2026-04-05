'use client'

import { motion, useAnimation } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

interface TimerBarProps {
  duration: number   // seconds
  onExpire: () => void
  paused?: boolean
}

export default function TimerBar({ duration, onExpire, paused = false }: TimerBarProps) {
  const controls  = useAnimation()
  const expiredRef = useRef(false)
  const timerRef  = useRef<ReturnType<typeof setTimeout> | null>(null)
  const startRef  = useRef(Date.now())
  const [pct, setPct] = useState(100)        // drives color only

  useEffect(() => {
    expiredRef.current = false
    startRef.current = Date.now()
    setPct(100)

    if (!paused) {
      controls.start({
        scaleX: 0,
        transition: { duration, ease: 'linear' },
      })

      // Update color percentage every 250 ms
      const colorInterval = setInterval(() => {
        const elapsed = (Date.now() - startRef.current) / 1000
        setPct(Math.max(0, 100 - (elapsed / duration) * 100))
      }, 250)

      timerRef.current = setTimeout(() => {
        clearInterval(colorInterval)
        if (!expiredRef.current) {
          expiredRef.current = true
          onExpire()
        }
      }, duration * 1000)

      return () => {
        clearInterval(colorInterval)
        if (timerRef.current) clearTimeout(timerRef.current)
        expiredRef.current = true
      }
    } else {
      controls.stop()
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [duration, paused]) // eslint-disable-line react-hooks/exhaustive-deps

  // Color: green → amber → red based on remaining %
  const barColor =
    pct > 60 ? '#34d399'   // emerald
    : pct > 30 ? '#fbbf24' // amber
    : '#f87171'            // red

  return (
    <div className="w-full h-2.5 bg-white/25 rounded-full overflow-hidden">
      <motion.div
        className="h-full rounded-full origin-left"
        style={{ background: barColor }}
        animate={controls}
        initial={{ scaleX: 1 }}
        transition={{ duration: 0.25 }} // for color transitions
      />
    </div>
  )
}
