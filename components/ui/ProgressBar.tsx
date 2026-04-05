'use client'

interface ProgressBarProps {
  value: number
  max: number
  color?: string
  label?: string
  showPercentage?: boolean
  height?: string
}

export default function ProgressBar({
  value,
  max,
  color = 'bg-gradient-to-r from-purple-400 to-pink-400',
  label,
  showPercentage = false,
  height = 'h-4',
}: ProgressBarProps) {
  const percentage = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0

  return (
    <div className="w-full">
      {(label || showPercentage) && (
        <div className="flex justify-between items-center mb-1">
          {label && <span className="text-sm font-bold text-gray-700">{label}</span>}
          {showPercentage && (
            <span className="text-sm font-bold text-gray-500">{percentage}%</span>
          )}
        </div>
      )}
      <div className={`w-full bg-gray-200 rounded-full overflow-hidden ${height}`}>
        <div
          className={`${height} ${color} rounded-full transition-all duration-500 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}
