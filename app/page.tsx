'use client'

import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { useLearningMemory } from '@/hooks/useLearningMemory'
import { Subject } from '@/lib/types'
import FloatingShapes from '@/components/home/FloatingShapes'
import HeroHeader from '@/components/home/HeroHeader'
import DailyGoalBanner from '@/components/home/DailyGoalBanner'
import RewardStrip from '@/components/home/RewardStrip'
import SubjectCard from '@/components/home/SubjectCard'
import CreativeModeCard from '@/components/home/CreativeModeCard'
import BadgesStrip from '@/components/home/BadgesStrip'

// ─── Subject config ────────────────────────────────────────────────────────────
const SUBJECTS: {
  id: Subject
  label: string
  emoji: string
  description: string
  iconGradient: string
  accentColor: string
}[] = [
  {
    id: 'math',
    label: 'Math',
    emoji: '🔢',
    description: 'Numbers & Shapes',
    iconGradient: 'from-amber-400 to-orange-500',
    accentColor: 'bg-amber-100 text-amber-700',
  },
  {
    id: 'english',
    label: 'English',
    emoji: '📚',
    description: 'Words & Sounds',
    iconGradient: 'from-sky-400 to-blue-500',
    accentColor: 'bg-sky-100 text-sky-700',
  },
  {
    id: 'logic',
    label: 'Logic',
    emoji: '🧩',
    description: 'Patterns & Sorting',
    iconGradient: 'from-emerald-400 to-teal-500',
    accentColor: 'bg-emerald-100 text-emerald-700',
  },
  {
    id: 'analytical',
    label: 'Analytical',
    emoji: '🔍',
    description: 'Think & Explore',
    iconGradient: 'from-violet-400 to-purple-500',
    accentColor: 'bg-violet-100 text-violet-700',
  },
]

// ─── Subject metadata for label lookup ────────────────────────────────────────
const SUBJECT_META = Object.fromEntries(SUBJECTS.map((s) => [s.id, s])) as Record<
  Subject,
  (typeof SUBJECTS)[0]
>

// ─── Component ─────────────────────────────────────────────────────────────────
export default function HomePage() {
  const router = useRouter()
  const { memory } = useLearningMemory()

  const creativeUnlocked = memory.unlockedFeatures.includes('creative_mode')

  // Last played subject
  const lastSubject: Subject | null =
    memory.attempts.length > 0
      ? memory.attempts[memory.attempts.length - 1].subject
      : null

  // Contextual continue button label
  const continueLabel = (() => {
    if (!lastSubject) return { main: 'Start Learning', sub: 'Pick any subject below!' }
    const prog = memory.subjectProgress[lastSubject]
    const doneInLevel = prog.questionsAnswered % 5
    const left = doneInLevel === 0 ? 5 : 5 - doneInLevel
    const meta = SUBJECT_META[lastSubject]
    return {
      main: `Continue ${meta.label} ${meta.emoji}`,
      sub: `${left} question${left !== 1 ? 's' : ''} left in level ${prog.currentLevel}`,
    }
  })()

  // Derive current session streak from recent consecutive correct attempts
  const streak = (() => {
    let s = 0
    for (let i = memory.attempts.length - 1; i >= 0; i--) {
      if (memory.attempts[i].isCorrect) s++
      else break
    }
    return s
  })()

  return (
    <div className="relative min-h-screen pb-14">
      {/* ── Animated background shapes ──────────────────── */}
      <FloatingShapes />

      {/* ── Fixed star chip ─────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.15 }}
        className="fixed top-5 right-5 z-50 flex items-center gap-1.5
          bg-white/90 backdrop-blur-md rounded-full px-3.5 py-1.5
          shadow-[0_2px_16px_rgba(0,0,0,0.1)] border border-white/80"
      >
        <motion.span
          animate={{ rotate: [0, 15, -10, 0] }}
          transition={{ duration: 2.5, repeat: Infinity, delay: 2 }}
          className="text-lg"
        >
          ⭐
        </motion.span>
        <span className="font-fredoka text-lg text-yellow-500 tabular-nums">
          {memory.totalStars}
        </span>
      </motion.div>

      {/* ── Scrollable content ──────────────────────────── */}
      <main className="relative z-10 max-w-2xl mx-auto">

        {/* 1 · Hero */}
        <HeroHeader
          streak={streak}
          totalStars={memory.totalStars}
          questionsToday={memory.dailyGoal.questionsAnswered}
          dailyGoal={10}
          goalMet={memory.dailyGoal.goalMet}
          lastSubject={lastSubject}
        />

        {/* 2 · Daily goal banner (dismissible, shows when in-progress) */}
        <DailyGoalBanner
          questionsToday={memory.dailyGoal.questionsAnswered}
          dailyGoal={10}
          goalMet={memory.dailyGoal.goalMet}
        />

        {/* 3 · Reward progress strip */}
        <RewardStrip totalStars={memory.totalStars} />

        {/* 4 · Continue Learning CTA */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.46 }}
          className="px-4 mt-4"
        >
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => router.push(lastSubject ? `/${lastSubject}` : '/math')}
            className="w-full bg-gradient-to-r from-indigo-500 to-violet-500
              text-white rounded-3xl py-4 px-6
              shadow-[0_6px_28px_rgba(99,102,241,0.45)]
              flex items-center justify-between gap-3
              transition-shadow duration-200
              hover:shadow-[0_8px_36px_rgba(99,102,241,0.55)]"
          >
            <div className="flex items-center gap-3">
              {/* Play icon with pulse ring */}
              <div className="relative">
                <motion.div
                  animate={{ scale: [1, 1.5], opacity: [0.4, 0] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut' }}
                  className="absolute inset-0 rounded-full bg-white/40"
                />
                <div className="w-10 h-10 rounded-full bg-white/20 border border-white/30
                  flex items-center justify-center text-xl relative">
                  ▶
                </div>
              </div>
              <div className="text-left">
                <p className="font-fredoka text-xl leading-tight">{continueLabel.main}</p>
                <p className="text-white/70 text-xs font-semibold">{continueLabel.sub}</p>
              </div>
            </div>
            <span className="text-white/60 text-xl">›</span>
          </motion.button>
        </motion.div>

        {/* 5 · Creative Mode (moved above subject grid) */}
        <div className="px-4 mt-4">
          <CreativeModeCard
            unlocked={creativeUnlocked}
            totalStars={memory.totalStars}
            onClick={() => router.push('/creative-mode')}
          />
        </div>

        {/* 6 · Subject cards */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.48 }}
          className="px-4 mt-5 flex items-center justify-between mb-3"
        >
          <h2 className="font-fredoka text-xl text-gray-500 tracking-wide">Subjects</h2>
          <span className="text-xs text-gray-400 font-semibold bg-gray-100 rounded-full px-2.5 py-1">
            Tap to play
          </span>
        </motion.div>

        <div className="px-4 grid grid-cols-2 gap-3.5">
          {SUBJECTS.map((s, i) => (
            <SubjectCard
              key={s.id}
              id={s.id}
              label={s.label}
              emoji={s.emoji}
              description={s.description}
              iconGradient={s.iconGradient}
              accentColor={s.accentColor}
              progress={memory.subjectProgress[s.id]}
              index={i}
              isLastPlayed={lastSubject === s.id}
              onClick={() => router.push(`/${s.id}`)}
            />
          ))}
        </div>

        {/* 7 · Badges strip */}
        <BadgesStrip earnedBadges={memory.badges} />

        {/* 8 · Parent dashboard */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.0 }}
          className="text-center mt-8 pb-2"
        >
          <button
            onClick={() => router.push('/parent-dashboard')}
            className="text-gray-400 text-sm font-semibold hover:text-gray-600
              transition-colors flex items-center gap-1.5 mx-auto"
          >
            <span>👨‍👩‍👧</span> Parent Dashboard
          </button>
        </motion.div>
      </main>
    </div>
  )
}
