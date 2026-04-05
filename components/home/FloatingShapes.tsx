'use client'

import { motion } from 'framer-motion'

// Purely decorative background — very low opacity, pointer-events none
const SHAPES = [
  { size: 320, x: '-10%', y: '-8%',  color: '#818cf8', delay: 0,    duration: 18 }, // indigo top-left
  { size: 240, x: '72%',  y: '-4%',  color: '#f472b6', delay: 3,    duration: 22 }, // pink top-right
  { size: 200, x: '60%',  y: '38%',  color: '#34d399', delay: 5,    duration: 20 }, // emerald mid-right
  { size: 280, x: '-6%',  y: '45%',  color: '#fbbf24', delay: 2,    duration: 25 }, // amber mid-left
  { size: 180, x: '30%',  y: '72%',  color: '#a78bfa', delay: 6,    duration: 17 }, // violet bottom-center
  { size: 150, x: '80%',  y: '78%',  color: '#38bdf8', delay: 1,    duration: 23 }, // sky bottom-right
]

export default function FloatingShapes() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 overflow-hidden pointer-events-none z-0"
    >
      {SHAPES.map((s, i) => (
        <motion.div
          key={i}
          style={{
            position: 'absolute',
            left: s.x,
            top: s.y,
            width: s.size,
            height: s.size,
            borderRadius: '50%',
            background: s.color,
            opacity: 0.07,
            filter: 'blur(60px)',
          }}
          animate={{
            y: [0, -24, 0, 16, 0],
            x: [0, 10, -6, 4, 0],
            scale: [1, 1.06, 0.97, 1.03, 1],
          }}
          transition={{
            duration: s.duration,
            delay: s.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  )
}
