import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        fredoka: ['Fredoka One', 'cursive'],
        nunito: ['Nunito', 'sans-serif'],
      },
      animation: {
        'star-burst': 'star-burst 0.5s ease-out',
        'shake': 'shake 0.5s ease-in-out',
        'float-up': 'float-up 1s ease-out forwards',
        'bounce-in': 'bounce-in 0.6s cubic-bezier(0.68,-0.55,0.265,1.55)',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'chest-open': 'chest-open 0.8s ease-out',
      },
    },
  },
  plugins: [
    // scrollbar-hide utility
    function ({ addUtilities }: { addUtilities: (u: Record<string, Record<string, string>>) => void }) {
      addUtilities({
        '.scrollbar-hide': {
          '-ms-overflow-style': 'none',
          'scrollbar-width': 'none',
        },
        '.scrollbar-hide::-webkit-scrollbar': {
          display: 'none',
        },
      })
    },
  ],
}
export default config
