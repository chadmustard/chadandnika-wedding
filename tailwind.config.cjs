/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      // Ominous Obsidian (DESIGN.md §3).
      colors: {
        ob: {
          page: '#070708',
          bg: '#0C0D10',
          surface: '#101114',
          raised: '#16171B',
          ink: '#F7F1E4',
          kicker: '#E4D6B8',
          muted: '#A39C8E',
          gold: '#D4B370',
          'gold-soft': '#B89A5E',
          rose: '#D98C7A',
        },
      },
      fontFamily: {
        display: ['var(--font-parisienne)', 'Parisienne', 'Georgia', 'cursive'],
        sans: ['var(--font-spectral)', 'Spectral', 'Georgia', 'serif'],
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'ken-burns': {
          '0%': { transform: 'scale(1)' },
          '100%': { transform: 'scale(1.06)' },
        },
        'draw-line': {
          '0%': { strokeDashoffset: '1' },
          '100%': { strokeDashoffset: '0' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.8s ease-out both',
        'ken-burns': 'ken-burns 18s ease-out forwards',
        'draw-line': 'draw-line 1.2s ease-out both',
      },
    },
  },
  plugins: [],
};
