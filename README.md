# SmartSprouts AI

An AI-powered learning platform for 6-year-olds covering math, English, logic, and analytical thinking. SmartSprouts adapts question difficulty in real time based on each child's performance and gives parents visibility into progress.

## Features

- **Four subjects**: math, English, logic, and analytical thinking
- **Adaptive learning**: difficulty and concepts adjust based on recent attempts, weak concepts, and response time
- **AI-generated questions**: powered by OpenAI (`gpt-4o-mini`), with an Anthropic (`claude-haiku-4-5`) fallback and a built-in offline question bank if neither API is available
- **Creative mode**: a drawing-based activity
- **Parent dashboard**: track a child's learning progress
- **Gamification**: level-complete celebrations, sound effects, and rewards

## Tech Stack

- [Next.js 14](https://nextjs.org/) (App Router) + React 18 + TypeScript
- Tailwind CSS
- Framer Motion for animations
- OpenAI / Anthropic APIs for question generation

## Getting Started

### Prerequisites

- Node.js 18+
- An OpenAI API key and/or Anthropic API key (optional — the app falls back to a local question bank without them)

### Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the example environment file and add your API keys:

   ```bash
   cp .env.local.example .env.local
   ```

   ```
   OPENAI_API_KEY=your_openai_api_key_here
   ANTHROPIC_API_KEY=your_anthropic_api_key_here
   ```

3. Run the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts

| Command         | Description                     |
| --------------- | -------------------------------- |
| `npm run dev`    | Start the development server     |
| `npm run build`  | Build for production             |
| `npm run start`  | Start the production server      |
| `npm run lint`   | Run ESLint                       |

## How to Use

1. **Home screen** — shows the child's star total, daily goal progress, reward strip, and a "Continue Learning" button that jumps back into the last subject played (or "Start Learning" if it's their first visit).
2. **Pick a subject** — tap one of the four subject cards (Math, English, Logic, Analytical) to start answering AI-generated, age-appropriate multiple-choice questions. Difficulty adapts automatically based on how the child is doing.
3. **Level complete** — after finishing a level's worth of questions, a celebration screen shows stars earned before returning home.
4. **Creative Mode** — tap the Creative Mode card (unlocks after earning enough stars) to open a drawing canvas with color/brush controls and rotating drawing prompts.
5. **Badges & rewards** — earn stars for correct answers and daily goals; badges appear on the home screen as milestones are reached.
6. **Parent Dashboard** — tap "Parent Dashboard" at the bottom of the home screen and enter the PIN (default `1234`, changeable from within the dashboard) to view accuracy stats and concept mastery per subject, adjust reward settings, or reset progress.

## Project Structure

```
app/                    Next.js App Router pages and API routes
  [subject]/             Subject-specific learning pages (math, english, logic, analytical)
  api/generate-question/ AI question generation endpoint (OpenAI -> Anthropic -> fallback bank)
  creative-mode/         Drawing-based activity
  level-complete/        Level completion screen
  parent-dashboard/      Parent-facing progress dashboard
components/             Reusable UI components (dashboard, drawing, game, home, ui)
hooks/                  React hooks (game state, adaptive learning, learning memory, sound)
lib/                    Core logic (adaptive learning, game state, gamification, types)
```

## How Question Generation Works

The `/api/generate-question` route builds a prompt from the child's subject, difficulty, target concept, recent attempts, and weak concepts, then:

1. Tries OpenAI (`gpt-4o-mini`) with a 6-second timeout
2. Falls back to Anthropic (`claude-haiku-4-5`) with a 5-second timeout
3. Falls back to a curated local question bank if both are unavailable or fail
