/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary:   'var(--bg-primary)',
        secondary: 'var(--bg-secondary)',
        card:      'var(--bg-card)',
        border:    'var(--bg-border)',
        white:     'var(--text-main)',
        slate: {
          300: 'var(--text-slate-300)',
          400: 'var(--text-slate-400)',
          500: 'var(--text-slate-500)',
          600: 'var(--text-slate-600)',
        },
        green:  { DEFAULT: '#22c55e', dim: 'var(--color-green-dim)' },
        red:    { DEFAULT: '#ef4444', dim: 'var(--color-red-dim)' },
        yellow: { DEFAULT: '#f59e0b', dim: 'var(--color-yellow-dim)' },
        blue:   { DEFAULT: '#3b82f6', dim: 'var(--color-blue-dim)' },
        purple: { DEFAULT: '#8b5cf6', dim: '#4c1d95' },
      },
      fontFamily: { sans: ['Inter', 'sans-serif'] },
    },
  },
  plugins: [],
}
