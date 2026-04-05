'use client'

import { motion } from 'framer-motion'

interface QuestionCardProps {
  question: string
  concept: string
  difficulty: number
  questionNumber: number   // 1-based
  totalQuestions: number
}

// Subject-aware background colors per concept group
const CONCEPT_COLORS: Record<string, string> = {
  addition:        'bg-amber-50 border-amber-200',
  subtraction:     'bg-orange-50 border-orange-200',
  counting:        'bg-yellow-50 border-yellow-200',
  comparison:      'bg-lime-50 border-lime-200',
  shapes:          'bg-green-50 border-green-200',
  patterns:        'bg-emerald-50 border-emerald-200',
  phonics:         'bg-sky-50 border-sky-200',
  rhyming:         'bg-blue-50 border-blue-200',
  vocabulary:      'bg-cyan-50 border-cyan-200',
  alphabet:        'bg-indigo-50 border-indigo-200',
  categorization:  'bg-violet-50 border-violet-200',
  sequencing:      'bg-purple-50 border-purple-200',
  problem_solving: 'bg-rose-50 border-rose-200',
  prediction:      'bg-pink-50 border-pink-200',
  observation:     'bg-fuchsia-50 border-fuchsia-200',
}

const DEFAULT_COLOR = 'bg-white border-gray-100'

export default function QuestionCard({
  question,
  concept,
  difficulty,
  questionNumber,
  totalQuestions,
}: QuestionCardProps) {
  const colorClass = CONCEPT_COLORS[concept] ?? DEFAULT_COLOR
  const isEasy = difficulty <= 3

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94, y: 24 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94, y: -24 }}
      transition={{ type: 'spring', stiffness: 340, damping: 28 }}
      className={`${colorClass} border-2 rounded-3xl shadow-lg w-full overflow-hidden`}
    >
      {/* Top accent strip */}
      <div className="h-1.5 bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400" />

      <div className="p-6">
        {/* Meta row */}
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
            {concept.replace(/_/g, ' ')}
          </span>
          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(difficulty, 5) }, (_, i) => (
              <div key={i} className="w-2 h-2 rounded-full bg-indigo-400" />
            ))}
            {Array.from({ length: Math.max(0, 5 - difficulty) }, (_, i) => (
              <div key={i} className="w-2 h-2 rounded-full bg-gray-200" />
            ))}
          </div>
        </div>

        {/* Question text */}
        <motion.p
          key={question}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.12 }}
          className="font-fredoka text-2xl md:text-3xl text-gray-800 text-center
            leading-relaxed min-h-[80px] flex items-center justify-center"
        >
          {question}
        </motion.p>

        {/* Visual hint for very easy questions */}
        {isEasy && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-center text-xs text-gray-400 font-semibold mt-3"
          >
            💡 Tap the best answer below
          </motion.p>
        )}
      </div>
    </motion.div>
  )
}
