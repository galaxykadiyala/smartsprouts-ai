import { NextRequest, NextResponse } from 'next/server'
import { GenerateQuestionRequest, GenerateQuestionResponse, Subject } from '@/lib/types'

// ─── Singleton OpenAI client (instantiated once per server process) ────────────
import OpenAI from 'openai'
const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null

// ─── Fallback bank ─────────────────────────────────────────────────────────────
const FALLBACK_QUESTIONS: Record<Subject, GenerateQuestionResponse[]> = {
  math: [
    { question: "What is 2 + 3? 🍎🍎 + 🍎🍎🍎", options: ["3","4","5","6"], correctAnswer: "5", concept: "addition", difficulty: 1 },
    { question: "Count the stars: ⭐⭐⭐⭐", options: ["3","4","5","2"], correctAnswer: "4", concept: "counting", difficulty: 1 },
    { question: "Which number is bigger? 7 or 5?", options: ["7","5","Both same","Neither"], correctAnswer: "7", concept: "comparison", difficulty: 2 },
    { question: "What is 4 + 2? 🍭🍭🍭🍭 + 🍭🍭", options: ["5","6","7","8"], correctAnswer: "6", concept: "addition", difficulty: 1 },
    { question: "How many 🐶 are here? 🐶🐶🐶🐶🐶", options: ["3","4","5","6"], correctAnswer: "5", concept: "counting", difficulty: 1 },
    { question: "What shape has 3 sides? 📐", options: ["Circle","Square","Triangle","Rectangle"], correctAnswer: "Triangle", concept: "shapes", difficulty: 2 },
    { question: "What is 10 - 4? 🎈🎈🎈🎈🎈🎈🎈🎈🎈🎈", options: ["5","6","7","8"], correctAnswer: "6", concept: "subtraction", difficulty: 2 },
    { question: "How many sides does a square have?", options: ["3","4","5","6"], correctAnswer: "4", concept: "shapes", difficulty: 1 },
  ],
  english: [
    { question: "Which word rhymes with CAT? 🐱", options: ["Dog","Hat","Sun","Tree"], correctAnswer: "Hat", concept: "rhyming", difficulty: 1 },
    { question: "What letter does 🍎 APPLE start with?", options: ["B","C","A","D"], correctAnswer: "A", concept: "phonics", difficulty: 1 },
    { question: "Which word is a color? 🎨", options: ["Run","Blue","Jump","Fast"], correctAnswer: "Blue", concept: "vocabulary", difficulty: 2 },
    { question: "What letter does 🐘 ELEPHANT start with?", options: ["A","B","E","I"], correctAnswer: "E", concept: "phonics", difficulty: 1 },
    { question: "Which word rhymes with DOG? 🐕", options: ["Cat","Frog","Bird","Fish"], correctAnswer: "Frog", concept: "rhyming", difficulty: 1 },
    { question: "Which of these is an animal? 🐾", options: ["Apple","Lion","Blue","Run"], correctAnswer: "Lion", concept: "vocabulary", difficulty: 1 },
    { question: "What letter comes after B? 🔤", options: ["A","C","D","E"], correctAnswer: "C", concept: "alphabet", difficulty: 1 },
    { question: "Which word rhymes with SUN? ☀️", options: ["Moon","Star","Fun","Cloud"], correctAnswer: "Fun", concept: "rhyming", difficulty: 1 },
  ],
  logic: [
    { question: "What comes next? 🔴🔵🔴🔵__", options: ["🟡","🔴","🟢","🔵"], correctAnswer: "🔴", concept: "patterns", difficulty: 2 },
    { question: "Which one does NOT belong? 🐶🐱🌸🐰", options: ["🐶","🐱","🌸","🐰"], correctAnswer: "🌸", concept: "categorization", difficulty: 2 },
    { question: "What comes next? 1, 2, 3, __", options: ["5","4","6","2"], correctAnswer: "4", concept: "sequencing", difficulty: 1 },
    { question: "Which group does 🍎 belong to?", options: ["Animals","Fruits","Vehicles","Colors"], correctAnswer: "Fruits", concept: "categorization", difficulty: 1 },
    { question: "What comes next? ⬛⬜⬛⬜__", options: ["⬛","🔴","⬜","🔵"], correctAnswer: "⬛", concept: "patterns", difficulty: 2 },
    { question: "First we wake up, then we ___. What comes next?", options: ["Sleep","Eat breakfast","Go to bed","Dream"], correctAnswer: "Eat breakfast", concept: "sequencing", difficulty: 1 },
    { question: "Which one is the odd one out? 🚗🚕🚙🍕", options: ["🚗","🚕","🚙","🍕"], correctAnswer: "🍕", concept: "categorization", difficulty: 1 },
  ],
  analytical: [
    { question: "You have 5 cookies 🍪 and eat 2. How many are left?", options: ["2","3","4","5"], correctAnswer: "3", concept: "problem_solving", difficulty: 3 },
    { question: "A ball rolls down a hill ⚽. What will happen?", options: ["It floats up","It stops moving","It keeps rolling down","It changes color"], correctAnswer: "It keeps rolling down", concept: "prediction", difficulty: 2 },
    { question: "Which is the biggest? 🐘🐭🐕", options: ["Mouse 🐭","Dog 🐕","Elephant 🐘","All same"], correctAnswer: "Elephant 🐘", concept: "comparison", difficulty: 1 },
    { question: "If it is raining 🌧️, what should you bring outside?", options: ["Sunglasses","An umbrella ☂️","A swimsuit","Nothing"], correctAnswer: "An umbrella ☂️", concept: "problem_solving", difficulty: 2 },
    { question: "You have 3 red 🔴 and 2 blue 🔵 balls. How many balls total?", options: ["3","4","5","6"], correctAnswer: "5", concept: "observation", difficulty: 2 },
  ],
}

function getFallback(subject: Subject): GenerateQuestionResponse {
  const list = FALLBACK_QUESTIONS[subject]
  return list[Math.floor(Math.random() * list.length)]
}

// ─── Build prompt ──────────────────────────────────────────────────────────────
function buildPrompt(body: GenerateQuestionRequest): { system: string; user: string } {
  const { subject, difficulty, concept, recentAttempts, weakConcepts, avgResponseTime } = body

  const recent = recentAttempts
    .slice(-3)
    .map((a) => `"${a.concept}" (${a.isCorrect ? '✓' : '✗'})`)
    .join(', ')

  const system = `You are a fun teacher for 6-year-olds. Generate ONE multiple-choice question about ${subject}.
Rules: age-appropriate, concept="${concept || 'general'}", difficulty=${difficulty}/10, use emojis, avoid repeating recent questions.
Respond with ONLY this JSON (no extra text):
{"question":"...","options":["A","B","C","D"],"correctAnswer":"exact option text","concept":"${concept || 'general'}","difficulty":${difficulty}}`

  const user = `Weak concepts: ${weakConcepts.join(', ') || 'none'}
Avg response time: ${Math.round((avgResponseTime || 5000) / 1000)}s
Recent: ${recent || 'none'}
Generate a fresh question!`

  return { system, user }
}

// ─── Route handler ─────────────────────────────────────────────────────────────
export async function POST(request: NextRequest) {
  let body: GenerateQuestionRequest
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid body' }, { status: 400 })
  }

  const subject = body.subject as Subject

  // ── OpenAI (primary, 6 s hard timeout) ──────────────────────────────────────
  if (openai) {
    try {
      const { system, user } = buildPrompt(body)
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 6000)

      const completion = await openai.chat.completions.create(
        {
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: user },
          ],
          response_format: { type: 'json_object' },
          max_tokens: 200,
          temperature: 0.75,
        },
        { signal: controller.signal }
      )
      clearTimeout(timer)

      const content = completion.choices[0]?.message?.content
      if (content) {
        const parsed = JSON.parse(content) as GenerateQuestionResponse
        if (parsed.question && Array.isArray(parsed.options) && parsed.correctAnswer) {
          return NextResponse.json(parsed)
        }
      }
    } catch (err: unknown) {
      // AbortError = timed out → fall through to fallback immediately
      if (err instanceof Error && err.name !== 'AbortError') {
        console.error('OpenAI error:', err.message)
      }
    }
  }

  // ── Anthropic HTTP fallback (5 s timeout) ────────────────────────────────────
  if (process.env.ANTHROPIC_API_KEY) {
    try {
      const { system, user } = buildPrompt(body)
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 5000)

      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env.ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-haiku-4-5',
          max_tokens: 200,
          system,
          messages: [{ role: 'user', content: user }],
        }),
        signal: controller.signal,
      })
      clearTimeout(timer)

      if (res.ok) {
        const data = await res.json()
        const text: string = data.content?.[0]?.text ?? ''
        const match = text.match(/\{[\s\S]*\}/)
        if (match) {
          const parsed = JSON.parse(match[0]) as GenerateQuestionResponse
          if (parsed.question && parsed.options && parsed.correctAnswer) {
            return NextResponse.json(parsed)
          }
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name !== 'AbortError') {
        console.error('Anthropic error:', err.message)
      }
    }
  }

  // ── Instant local fallback ───────────────────────────────────────────────────
  return NextResponse.json(getFallback(subject))
}
