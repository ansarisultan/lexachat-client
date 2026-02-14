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
        'primary-bg': 'rgb(var(--bg-primary) / <alpha-value>)',
        'secondary-bg': 'rgb(var(--bg-secondary) / <alpha-value>)',
        'card-bg': 'rgb(var(--bg-card) / <alpha-value>)',
        'electric-cyan': 'rgb(var(--accent-cyan) / <alpha-value>)',
        'neon-purple': 'rgb(var(--accent-purple) / <alpha-value>)',
        'neon-green': 'rgb(var(--accent-green) / <alpha-value>)',
      },

      /* ✅ ADD THIS */
      animation: {
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'funclexa-border': 'funclexa-border 3.5s ease-in-out infinite',
      },

      /* ✅ ADD THIS */
      keyframes: {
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
  plugins: [],
}
