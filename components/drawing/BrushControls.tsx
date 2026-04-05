'use client'

import { motion } from 'framer-motion'

const BRUSH_SIZES = [
  { label: 'S', value: 4 },
  { label: 'M', value: 12 },
  { label: 'L', value: 24 },
]

interface BrushControlsProps {
  brushSize: number
  isEraser: boolean
  onBrushSizeChange: (size: number) => void
  onEraserToggle: () => void
  onClear: () => void
}

export default function BrushControls({
  brushSize,
  isEraser,
  onBrushSizeChange,
  onEraserToggle,
  onClear,
}: BrushControlsProps) {
  return (
    <div className="flex items-center gap-3 flex-wrap justify-center">
      {/* Brush sizes */}
      <div className="flex items-center gap-2 bg-white/80 rounded-2xl px-3 py-2">
        {BRUSH_SIZES.map((bs) => (
          <button
            key={bs.value}
            onClick={() => onBrushSizeChange(bs.value)}
            className={`rounded-full flex items-center justify-center font-bold transition-all
              ${brushSize === bs.value && !isEraser
                ? 'bg-purple-500 text-white'
                : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
              }`}
            style={{ width: 36, height: 36 }}
          >
            {bs.label}
          </button>
        ))}
      </div>

      {/* Eraser */}
      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={onEraserToggle}
        className={`px-4 py-2 rounded-2xl font-bold text-base transition-all
          ${isEraser
            ? 'bg-orange-400 text-white shadow-lg'
            : 'bg-white/80 text-gray-700 hover:bg-white'
          }`}
      >
        🧹 Eraser
      </motion.button>

      {/* Clear */}
      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={onClear}
        className="px-4 py-2 rounded-2xl font-bold text-base bg-red-100 text-red-600 hover:bg-red-200 transition-all"
      >
        🗑️ Clear
      </motion.button>
    </div>
  )
}
