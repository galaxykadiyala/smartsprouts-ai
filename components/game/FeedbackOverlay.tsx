'use client'

import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { getEncouragement } from './StreakToast'

interface FeedbackOverlayProps {
  type: 'correct' | 'wrong' | null
  onComplete?: () => void
  /** ms before auto-advancing — default 1100 */
  delay?: number
}

// Rotating correct messages
const CORRECT_MESSAGES = [
  { headline: 'Nice!',      sub: 'You got it!',        emoji: '🎉' },
  { headline: 'Correct!',   sub: 'Keep it up!',         emoji: '⭐' },
  { headline: 'Awesome!',   sub: "You're on a roll!",   emoji: '🚀' },
  { headline: 'Perfect!',   sub: 'Super smart!',        emoji: '✨' },
  { headline: 'Yes!',       sub: 'Great thinking!',     emoji: '🧠' },
]

const WRONG_MESSAGES = [
  { headline: 'Almost!',    sub: "You'll get the next one!",   emoji: '💪' },
  { headline: 'Not quite!', sub: 'Keep trying!',               emoji: '🌱' },
  { headline: 'Try again!', sub: "You're getting better!",     emoji: '🎯' },
]

let lastCorrectIdx = -1
let lastWrongIdx   = -1

function pickCorrect() {
  let i; do { i = Math.floor(Math.random() * CORRECT_MESSAGES.length) } while (i === lastCorrectIdx)
  lastCorrectIdx = i; return CORRECT_MESSAGES[i]
}
function pickWrong() {
  let i; do { i = Math.floor(Math.random() * WRONG_MESSAGES.length) } while (i === lastWrongIdx)
  lastWrongIdx = i; return WRONG_MESSAGES[i]
}

export default function FeedbackOverlay({
  type,
  onComplete,
  delay = 1100,
}: FeedbackOverlayProps) {
  const msgRef  = useRef(type === 'correct' ? pickCorrect() : pickWrong())
  const encRef  = useRef(getEncouragement())

  // Recompute message on each new feedback
  useEffect(() => {
    if (type === 'correct') msgRef.current = pickCorrect()
    else if (type === 'wrong') msgRef.current = pickWrong()
  }, [type])

  // Auto-advance timer
  useEffect(() => {
    if (type && onComplete) {
      const t = setTimeout(onComplete, delay)
      return () => clearTimeout(t)
    }
  }, [type, onComplete, delay])

  const msg = msgRef.current

  return (
    <>
      {/* Floating stars — correct only */}
      <AnimatePresence>
        {type === 'correct' && (
          <>
            {[...Array(7)].map((_, i) => (
              <motion.span
                key={`star-${i}`}
                className="fixed text-3xl pointer-events-none z-[55]"
                style={{
                  left:   `${12 + i * 11}%`,
                  bottom: `${28 + (i % 3) * 6}%`,
                }}
                initial={{ y: 0, opacity: 1, scale: 0.6 }}
                animate={{ y: -180, opacity: 0, scale: 1.2 }}
                exit={{}}
                transition={{ duration: 1.1, delay: i * 0.07, ease: 'easeOut' }}
              >
                ⭐
              </motion.span>
            ))}
          </>
        )}
      </AnimatePresence>

      {/* Bottom slide-up banner */}
      <AnimatePresence>
        {type && (
          <motion.div
            key={type}
            initial={{ y: 120, opacity: 0 }}
            animate={{ y: 0,   opacity: 1 }}
            exit={{   y: 120, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="fixed bottom-0 left-0 right-0 z-50 px-4 pb-5"
          >
            <div className={`rounded-3xl px-5 py-4 shadow-2xl
              flex items-center gap-4 border-t-4
              ${type === 'correct'
                ? 'bg-emerald-500 border-emerald-600'
                : 'bg-rose-500    border-rose-600'
              }`}
            >
              {/* Big emoji */}
              <motion.span
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 18, delay: 0.05 }}
                className="text-5xl flex-shrink-0"
              >
                {msg.emoji}
              </motion.span>

              {/* Text */}
              <div>
                <p className="font-fredoka text-2xl text-white leading-none">
                  {msg.headline}
                </p>
                <p className="text-white/80 text-sm font-semibold mt-0.5">
                  {msg.sub}
                </p>
              </div>

              {/* Correct: show random encouragement chip */}
              {type === 'correct' && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.18, type: 'spring', stiffness: 400 }}
                  className="ml-auto bg-white/20 rounded-2xl px-3 py-1.5 flex-shrink-0"
                >
                  <span className="text-white font-bold text-sm">
                    {encRef.current.emoji} {encRef.current.text}
                  </span>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
