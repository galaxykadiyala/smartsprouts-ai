'use client'

import { motion } from 'framer-motion'

interface CreativeModeCardProps {
  unlocked: boolean
  totalStars: number
  onClick: () => void
}

const UNLOCK_AT = 10

// Floating emojis that appear even when locked
const FLOATERS = ['🎨', '🖌️', '🌈', '✏️', '🖍️']

export default function CreativeModeCard({ unlocked, totalStars, onClick }: CreativeModeCardProps) {
  const pct = Math.min(100, Math.round((totalStars / UNLOCK_AT) * 100))
  const starsLeft = Math.max(0, UNLOCK_AT - totalStars)

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.42 }}
      whileTap={unlocked ? { scale: 0.97 } : undefined}
      onClick={unlocked ? onClick : undefined}
      className={`relative overflow-hidden rounded-3xl card-shadow
        ${unlocked ? 'cursor-pointer' : 'cursor-default'}`}
    >
      {/* Main gradient background */}
      <div className="bg-gradient-to-r from-fuchsia-500 via-pink-500 to-rose-400 p-5
        flex items-center gap-4 min-h-[96px]">

        {/* Floating decorative orbs in background */}
        <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full bg-white/10 blur-sm" />
        <div className="absolute -bottom-6 right-12 w-20 h-20 rounded-full bg-white/10" />
        <div className="absolute top-2 right-32 w-10 h-10 rounded-full bg-yellow-300/20" />

        {/* Floating emoji floaters — always animate, locked = low opacity */}
        {FLOATERS.map((emoji, i) => (
          <motion.span
            key={i}
            className={`absolute text-lg select-none pointer-events-none
              ${unlocked ? 'opacity-25' : 'opacity-10'}`}
            style={{
              right: `${8 + i * 14}%`,
              top: i % 2 === 0 ? '10%' : '55%',
            }}
            animate={{
              y: [0, -8, 0, 6, 0],
              rotate: [0, 10, -8, 4, 0],
            }}
            transition={{
              duration: 3 + i * 0.7,
              delay: i * 0.4,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            {emoji}
          </motion.span>
        ))}

        {/* Icon */}
        <motion.div
          animate={unlocked
            ? { rotate: [0, -6, 6, -4, 0] }
            : { scale: [1, 1.05, 1] }
          }
          transition={{
            duration: unlocked ? 3 : 2,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 1,
          }}
          className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center
            text-4xl flex-shrink-0 backdrop-blur-sm border border-white/20 shadow-inner"
        >
          {unlocked ? '🎨' : '🔒'}
        </motion.div>

        {/* Text block */}
        <div className="flex-1 relative z-10">
          <h3 className="font-fredoka text-2xl text-white drop-shadow leading-tight">
            Creative Mode
          </h3>
          {unlocked ? (
            <p className="text-white/85 text-sm font-semibold mt-0.5">
              Draw, trace &amp; create freely!
            </p>
          ) : (
            <>
              <p className="text-white/85 text-sm font-semibold mt-0.5">
                🔓 Unlock at ⭐ {UNLOCK_AT}
              </p>
              {/* Unlock progress */}
              <div className="mt-2 h-1.5 bg-white/20 rounded-full overflow-hidden w-full max-w-[140px]">
                <motion.div
                  className="h-full bg-white rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.9, delay: 0.65, ease: 'easeOut' }}
                />
              </div>
              <p className="text-white/60 text-xs mt-1 font-semibold">
                {starsLeft > 0 ? `${starsLeft} stars away!` : 'Almost unlocked!'}
              </p>
            </>
          )}
        </div>

        {/* Open button when unlocked */}
        {unlocked && (
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex-shrink-0"
          >
            <span className="bg-white/25 backdrop-blur-sm rounded-2xl px-4 py-2.5
              text-white font-bold text-sm border border-white/30
              flex items-center gap-1.5 shadow-sm">
              Open <span>▶</span>
            </span>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}
