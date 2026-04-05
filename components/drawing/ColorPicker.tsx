'use client'

const COLORS = [
  '#000000', '#ffffff', '#ef4444', '#f97316',
  '#eab308', '#22c55e', '#3b82f6', '#8b5cf6',
  '#ec4899', '#06b6d4', '#84cc16', '#a78bfa',
]

interface ColorPickerProps {
  currentColor: string
  onColorChange: (color: string) => void
}

export default function ColorPicker({ currentColor, onColorChange }: ColorPickerProps) {
  return (
    <div className="flex flex-wrap gap-2 justify-center">
      {COLORS.map((color) => (
        <button
          key={color}
          onClick={() => onColorChange(color)}
          className={`w-9 h-9 rounded-full border-4 transition-transform active:scale-90
            ${currentColor === color ? 'border-gray-800 scale-110' : 'border-gray-300'}`}
          style={{ backgroundColor: color }}
          title={color}
        />
      ))}
    </div>
  )
}
