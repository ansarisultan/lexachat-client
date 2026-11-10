import typography from '@tailwindcss/typography';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ivory: {
          50: '#FCFCFB',
          100: '#F9F8F6',
          200: '#F3F1EE',
          300: '#EBE9E4',
        },
        navy: {
          900: '#0F172A',
          200: '#E2E8F0',
          800: '#1E293B',
          700: '#334155',
          500: '#64748B',
          300: '#CBD5E1',
        },
        cobalt: {
          50: '#EFF6FF',
          100: '#DBEAFE',
          400: '#60A5FA',
          600: '#2563EB',
          700: '#1D4ED8',
        },
        border: {
          DEFAULT: '#E2E8F0',
          subtle: '#F1F5F9',
        },
        'primary-bg': 'rgb(var(--bg-primary) / <alpha-value>)',
        'secondary-bg': 'rgb(var(--bg-secondary) / <alpha-value>)',
        'card-bg': 'rgb(var(--bg-card) / <alpha-value>)',
        'electric-cyan': 'rgb(var(--accent-cyan) / <alpha-value>)',
        'neon-purple': 'rgb(var(--accent-purple) / <alpha-value>)',
        'neon-green': 'rgb(var(--accent-green) / <alpha-value>)',
      },

      /* ✅ ADD THIS */
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out forwards',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'funclexa-border': 'funclexa-border 3.5s ease-in-out infinite',
      },

      /* ✅ ADD THIS */
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-glow': {
          '0%, 100%': {
            boxShadow: '0 0 20px rgba(0, 229, 255, 0.5)',
          },
          '50%': {
            boxShadow: '0 0 40px rgba(0, 229, 255, 0.8)',
          },
        },

        'funclexa-border': {
          '0%': {
            boxShadow:
              '0 0 0 rgba(0,229,255,0), inset 0 0 0 rgba(0,229,255,0)',
          },
          '50%': {
            boxShadow:
              '0 0 20px rgba(0,229,255,0.35), inset 0 0 20px rgba(139,92,246,0.25)',
          },
          '100%': {
            boxShadow:
              '0 0 0 rgba(0,229,255,0), inset 0 0 0 rgba(0,229,255,0)',
          },
        },
      },

      screens: {
        'xs': '475px',
      },
    },
  },
  plugins: [typography],
}
