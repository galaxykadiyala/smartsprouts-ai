'use client'

import { ConceptStats, Subject } from '@/lib/types'

const MASTERY_CONFIG = {
  weak: { label: 'Needs Practice', color: 'bg-red-100 text-red-700 border-red-200', emoji: '🔴' },
  improving: { label: 'Improving', color: 'bg-yellow-100 text-yellow-700 border-yellow-200', emoji: '🟡' },
  strong: { label: 'Strong', color: 'bg-green-100 text-green-700 border-green-200', emoji: '🟢' },
}

const SUBJECT_LABELS: Record<Subject, string> = {
  math: '🔢 Math',
  english: '📚 English',
  logic: '🧩 Logic',
  analytical: '🔍 Analytical',
}

interface ConceptMasteryListProps {
  conceptStats: Record<string, ConceptStats>
}

export default function ConceptMasteryList({ conceptStats }: ConceptMasteryListProps) {
  const concepts = Object.values(conceptStats)

  if (concepts.length === 0) {
    return (
      <div className="text-center text-gray-400 py-8">
        <p>No concepts practiced yet.</p>
        <p className="text-sm">Start playing to see progress here!</p>
      </div>
    )
  }

  // Group by subject
  const bySubject: Record<string, ConceptStats[]> = {}
  concepts.forEach((c) => {
    if (!bySubject[c.subject]) bySubject[c.subject] = []
    bySubject[c.subject].push(c)
  })

  return (
    <div className="space-y-4">
      {Object.entries(bySubject).map(([subject, stats]) => (
        <div key={subject}>
          <h3 className="font-bold text-gray-700 mb-2">
            {SUBJECT_LABELS[subject as Subject] || subject}
          </h3>
          <div className="space-y-2">
            {stats.map((stat) => {
              const masteryConf = MASTERY_CONFIG[stat.mastery]
              return (
                <div
                  key={`${stat.subject}-${stat.concept}`}
                  className={`flex items-center justify-between rounded-xl p-3 border ${masteryConf.color}`}
                >
                  <div>
                    <span className="font-semibold capitalize">
                      {stat.concept.replace(/_/g, ' ')}
                    </span>
                    <div className="text-xs opacity-75 mt-0.5">
                      {stat.attempts} attempts · avg {Math.round(stat.avgResponseTime / 1000)}s
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{stat.accuracy}%</span>
                    <span>{masteryConf.emoji}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
