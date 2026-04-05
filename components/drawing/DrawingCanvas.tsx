'use client'

import { useRef, useEffect, useCallback } from 'react'

interface DrawingCanvasProps {
  color: string
  brushSize: number
  isEraser: boolean
  onDraw?: () => void
}

export default function DrawingCanvas({ color, brushSize, isEraser, onDraw }: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const isDrawing = useRef(false)
  const lastPos = useRef<{ x: number; y: number } | null>(null)

  const getPos = (e: MouseEvent | TouchEvent | PointerEvent, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height

    if ('touches' in e && e.touches.length > 0) {
      return {
        x: (e.touches[0].clientX - rect.left) * scaleX,
        y: (e.touches[0].clientY - rect.top) * scaleY,
      }
    }
    if ('clientX' in e) {
      return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY,
      }
    }
    return { x: 0, y: 0 }
  }

  const getPressure = (e: PointerEvent): number => {
    return e.pressure > 0 ? e.pressure : 1
  }

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, from: { x: number; y: number }, to: { x: number; y: number }, pressure = 1) => {
      ctx.globalCompositeOperation = isEraser ? 'destination-out' : 'source-over'
      ctx.strokeStyle = isEraser ? 'rgba(0,0,0,1)' : color
      ctx.lineWidth = brushSize * pressure
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'

      ctx.beginPath()
      ctx.moveTo(from.x, from.y)
      ctx.lineTo(to.x, to.y)
      ctx.stroke()
    },
    [color, brushSize, isEraser]
  )

  // Set up canvas once
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    // White background
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }, [])

  // Pointer events (supports Apple Pencil pressure)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const handlePointerDown = (e: PointerEvent) => {
      e.preventDefault()
      isDrawing.current = true
      lastPos.current = getPos(e, canvas)
      canvas.setPointerCapture(e.pointerId)
    }

    const handlePointerMove = (e: PointerEvent) => {
      if (!isDrawing.current || !lastPos.current) return
      e.preventDefault()
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      const currentPos = getPos(e, canvas)
      const pressure = getPressure(e)
      draw(ctx, lastPos.current, currentPos, pressure)
      lastPos.current = currentPos
      onDraw?.()
    }

    const handlePointerUp = () => {
      isDrawing.current = false
      lastPos.current = null
    }

    canvas.addEventListener('pointerdown', handlePointerDown, { passive: false })
    canvas.addEventListener('pointermove', handlePointerMove, { passive: false })
    canvas.addEventListener('pointerup', handlePointerUp)
    canvas.addEventListener('pointerleave', handlePointerUp)

    return () => {
      canvas.removeEventListener('pointerdown', handlePointerDown)
      canvas.removeEventListener('pointermove', handlePointerMove)
      canvas.removeEventListener('pointerup', handlePointerUp)
      canvas.removeEventListener('pointerleave', handlePointerUp)
    }
  }, [draw, onDraw])

  return (
    <canvas
      ref={canvasRef}
      width={1200}
      height={800}
      className="w-full h-full rounded-2xl cursor-crosshair bg-white"
      style={{ touchAction: 'none' }}
    />
  )
}
