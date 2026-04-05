'use client'

import { SubjectProgress, Subject } from '@/lib/types'
import ProgressBar from '@/components/ui/ProgressBar'

const SUBJECT_CONFIG: Record<Subject, { label: string; emoji: string; color: string }> = {
  math: { label: 'Math', emoji: '🔢', color: 'bg-gradient-to-r from-yellow-400 to-orange-400' },
  english: { label: 'English', emoji: '📚', color: 'bg-gradient-to-r from-blue-400 to-cyan-400' },
  logic: { label: 'Logic', emoji: '🧩', color: 'bg-gradient-to-r from-green-400 to-teal-400' },
  analytical: { label: 'Analytical', emoji: '🔍', color: 'bg-gradient-to-r from-purple-400 to-pink-400' },
}

interface AccuracyStatsProps {
  subjectProgress: Record<Subject, SubjectProgress>
}

export default function AccuracyStats({ subjectProgress }: AccuracyStatsProps) {
  return (
    <div className="space-y-4">
      {(Object.keys(SUBJECT_CONFIG) as Subject[]).map((subject) => {
        const progress = subjectProgress[subject]
        const config = SUBJECT_CONFIG[subject]

        return (
          <div key={subject} className="bg-white rounded-2xl p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">{config.emoji}</span>
              <h3 className="font-bold text-gray-700 text-lg">{config.label}</h3>
              <span className="ml-auto text-sm text-gray-500">
                Level {progress.currentLevel}
              </span>
            </div>

            <ProgressBar
              value={progress.overallAccuracy}
              max={100}
              color={config.color}
              label="Accuracy"
              showPercentage
              height="h-4"
            />

            <div className="flex justify-between mt-2 text-sm text-gray-500">
              <span>⭐ {progress.totalStars} stars</span>
              <span>{progress.questionsAnswered} questions answered</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
