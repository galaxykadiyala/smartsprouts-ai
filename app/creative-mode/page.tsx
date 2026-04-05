'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import DrawingCanvas from '@/components/drawing/DrawingCanvas'
import ColorPicker from '@/components/drawing/ColorPicker'
import BrushControls from '@/components/drawing/BrushControls'

const DRAWING_PROMPTS = [
  'Draw 3 apples 🍎',
  'Draw a big triangle 📐',
  'Draw the letter A ✍️',
  'Draw a happy sun ☀️',
  'Draw a rainbow 🌈',
  'Draw a cat face 🐱',
  'Draw the number 5 🔢',
  'Draw your favorite animal 🐾',
  'Draw a house 🏠',
  'Draw a flower 🌸',
]

export default function CreativeModePage() {
  const router = useRouter()
  const [color, setColor] = useState('#000000')
  const [brushSize, setBrushSize] = useState(12)
  const [isEraser, setIsEraser] = useState(false)
  const [promptIndex, setPromptIndex] = useState(0)
  const [showClearConfirm, setShowClearConfirm] = useState(false)
  const [canvasKey, setCanvasKey] = useState(0)
  const [promptVisible, setPromptVisible] = useState(true)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  // Rotate prompts every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setPromptVisible(false)
      setTimeout(() => {
        setPromptIndex((i) => (i + 1) % DRAWING_PROMPTS.length)
        setPromptVisible(true)
      }, 400)
    }, 30000)
    return () => clearInterval(interval)
  }, [])

  const handleClear = useCallback(() => {
    if (showClearConfirm) {
      setCanvasKey((k) => k + 1)
      setShowClearConfirm(false)
    } else {
      setShowClearConfirm(true)
      setTimeout(() => setShowClearConfirm(false), 3000)
    }
  }, [showClearConfirm])

  const handleEraserToggle = useCallback(() => {
    setIsEraser((e) => !e)
  }, [])

  const handleSave = useCallback(() => {
    const canvas = document.querySelector('canvas') as HTMLCanvasElement
    if (!canvas) return
    const link = document.createElement('a')
    link.download = `smartsprouts-drawing-${Date.now()}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }, [])

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-pink-400 via-purple-400 to-blue-400">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3">
        <button
          onClick={() => router.push('/')}
          className="bg-white/80 rounded-2xl px-4 py-2 font-bold text-gray-700 active:scale-95 transition-transform"
        >
          ← Home
        </button>

        <h1 className="font-fredoka text-2xl text-white drop-shadow">
          🎨 Creative Mode
        </h1>

        <button
          onClick={handleSave}
          className="bg-white/80 rounded-2xl px-4 py-2 font-bold text-gray-700 active:scale-95 transition-transform"
        >
          💾 Save
        </button>
      </div>

      {/* Drawing prompt */}
      <AnimatePresence mode="wait">
        {promptVisible && (
          <motion.div
            key={promptIndex}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="text-center px-4 mb-2"
          >
            <div className="inline-block bg-white/90 rounded-2xl px-5 py-2 shadow-lg">
              <p className="font-fredoka text-xl text-gray-700">
                {DRAWING_PROMPTS[promptIndex]}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Canvas area */}
      <div className="flex-1 px-3 pb-2">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden h-full" style={{ minHeight: 300 }}>
          <DrawingCanvas
            key={canvasKey}
            color={isEraser ? '#ffffff' : color}
            brushSize={brushSize}
            isEraser={isEraser}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="px-4 pb-4 space-y-3">
        {/* Color picker */}
        <div className="bg-white/90 rounded-3xl p-3 shadow-lg">
          <ColorPicker currentColor={color} onColorChange={(c) => { setColor(c); setIsEraser(false) }} />
        </div>

        {/* Brush controls */}
        <div className="bg-white/90 rounded-3xl p-3 shadow-lg">
          <BrushControls
            brushSize={brushSize}
            isEraser={isEraser}
            onBrushSizeChange={setBrushSize}
            onEraserToggle={handleEraserToggle}
            onClear={handleClear}
          />
          {showClearConfirm && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center text-red-500 font-semibold text-sm mt-2"
            >
              Tap Clear again to erase everything! 🗑️
            </motion.p>
          )}
        </div>
      </div>
    </div>
  )
}
