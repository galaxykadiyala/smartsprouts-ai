'use client'

import { useCallback, useRef } from 'react'

interface UseSound {
  playCorrect: () => void
  playWrong: () => void
  playCelebration: () => void
  playTreasure: () => void
}

export function useSound(): UseSound {
  const audioContextRef = useRef<AudioContext | null>(null)

  const getAudioContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null
    if (!audioContextRef.current) {
      try {
        audioContextRef.current = new (window.AudioContext ||
          (window as any).webkitAudioContext)()
      } catch {
        return null
      }
    }
    return audioContextRef.current
  }, [])

  const playTone = useCallback(
    (
      frequency: number,
      startTime: number,
      duration: number,
      gainValue: number,
      type: OscillatorType = 'sine',
      ctx: AudioContext
    ) => {
      const oscillator = ctx.createOscillator()
      const gainNode = ctx.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(ctx.destination)

      oscillator.type = type
      oscillator.frequency.setValueAtTime(frequency, startTime)
      gainNode.gain.setValueAtTime(gainValue, startTime)
      gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration)

      oscillator.start(startTime)
      oscillator.stop(startTime + duration)
    },
    []
  )

  const playCorrect = useCallback(() => {
    const ctx = getAudioContext()
    if (!ctx) return

    // C-E-G ascending sweep
    const now = ctx.currentTime
    playTone(523.25, now, 0.15, 0.3, 'sine', ctx) // C5
    playTone(659.25, now + 0.1, 0.15, 0.3, 'sine', ctx) // E5
    playTone(783.99, now + 0.2, 0.25, 0.3, 'sine', ctx) // G5
  }, [getAudioContext, playTone])

  const playWrong = useCallback(() => {
    const ctx = getAudioContext()
    if (!ctx) return

    // Descending buzz
    const now = ctx.currentTime
    playTone(300, now, 0.1, 0.2, 'sawtooth', ctx)
    playTone(250, now + 0.1, 0.1, 0.2, 'sawtooth', ctx)
    playTone(200, now + 0.2, 0.2, 0.2, 'sawtooth', ctx)
  }, [getAudioContext, playTone])

  const playCelebration = useCallback(() => {
    const ctx = getAudioContext()
    if (!ctx) return

    // Fanfare
    const now = ctx.currentTime
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5]
    notes.forEach((freq, i) => {
      playTone(freq, now + i * 0.12, 0.15, 0.25, 'sine', ctx)
    })
  }, [getAudioContext, playTone])

  const playTreasure = useCallback(() => {
    const ctx = getAudioContext()
    if (!ctx) return

    // Magical shimmer - arpeggiated high notes
    const now = ctx.currentTime
    const shimmerNotes = [1046.5, 1318.5, 1567.98, 2093, 1567.98, 2093, 1318.5, 1046.5]
    shimmerNotes.forEach((freq, i) => {
      playTone(freq, now + i * 0.08, 0.1, 0.15, 'sine', ctx)
    })
  }, [getAudioContext, playTone])

  return { playCorrect, playWrong, playCelebration, playTreasure }
}
