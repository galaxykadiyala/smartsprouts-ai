'use client'

import { motion } from 'framer-motion'

type OptionState = 'idle' | 'correct' | 'wrong' | 'disabled'

const OPTION_LABELS = ['A', 'B', 'C', 'D']

// Each slot has a base color palette
const SLOT_STYLES = [
  {
    idle:    'bg-amber-400  shadow-[0_6px_0_#d97706]  border-amber-500',
    hover:   'hover:bg-amber-500',
    label:   'bg-amber-600/30',
  },
  {
    idle:    'bg-sky-400    shadow-[0_6px_0_#0369a1]  border-sky-500',
    hover:   'hover:bg-sky-500',
    label:   'bg-sky-600/30',
  },
  {
    idle:    'bg-emerald-400 shadow-[0_6px_0_#047857] border-emerald-500',
    hover:   'hover:bg-emerald-500',
    label:   'bg-emerald-600/30',
  },
  {
    idle:    'bg-rose-400   shadow-[0_6px_0_#be123c]  border-rose-500',
    hover:   'hover:bg-rose-500',
    label:   'bg-rose-600/30',
  },
]

const STATE_CORRECT  = 'bg-emerald-500 shadow-[0_6px_0_#047857] border-emerald-600'
const STATE_WRONG    = 'bg-red-400     shadow-[0_4px_0_#b91c1c] border-red-500'
const STATE_DISABLED = 'bg-gray-200    shadow-none              border-gray-300 opacity-50'

interface AnswerOptionProps {
  option: string
  index: number
  state: OptionState
  onSelect: () => void
}

export default function AnswerOption({ option, index, state, onSelect }: AnswerOptionProps) {
  const label   = OPTION_LABELS[index] ?? String.fromCharCode(65 + index)
  const slot    = SLOT_STYLES[index % 4]
  const disabled = state !== 'idle'

  let bgClass = `${slot.idle} ${slot.hover}`
  if (state === 'correct')  bgClass = STATE_CORRECT
  if (state === 'wrong')    bgClass = STATE_WRONG
  if (state === 'disabled') bgClass = STATE_DISABLED

  return (
    <motion.button
      onClick={disabled ? undefined : onSelect}
      disabled={disabled}
      className={`relative w-full rounded-3xl border-2 text-white
        flex flex-col items-center justify-center gap-1
        px-3 py-4 min-h-[96px] transition-colors duration-150
        ${bgClass}
        ${!disabled ? 'cursor-pointer active:translate-y-1 active:shadow-none' : 'cursor-default'}
      `}
      /* Tap: push-down effect */
      whileTap={!disabled ? { scale: 0.94, y: 4 } : undefined}
      /* State-change animations */
      animate={
        state === 'correct'
          ? { scale: [1, 1.08, 1.02, 1], transition: { duration: 0.45 } }
          : state === 'wrong'
          ? { x: [-8, 8, -6, 6, -4, 4, 0], transition: { duration: 0.42 } }
          : { scale: 1, x: 0 }
      }
    >
      {/* Letter label — top-left */}
      <span className={`absolute top-2 left-3 ${slot.label}
        w-7 h-7 rounded-xl flex items-center justify-center
        text-xs font-fredoka text-white/90 font-bold`}>
        {label}
      </span>

      {/* Status icon — top-right */}
      {state === 'correct' && (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 600, damping: 18 }}
          className="absolute top-2 right-3 text-lg"
        >
          ✓
        </motion.span>
      )}
      {state === 'wrong' && (
        <span className="absolute top-2 right-3 text-lg">✗</span>
      )}

      {/* Answer text */}
      <span className="font-fredoka text-lg md:text-xl text-center leading-tight
        drop-shadow-sm pt-3 px-2 w-full">
        {option}
      </span>
    </motion.button>
  )
}
