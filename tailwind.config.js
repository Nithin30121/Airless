/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#F3F4F6',
        space: '#FFFFFF',
        panel: '#FFFFFF',
        card: '#F8FAFC',
        line: '#CBD5E1',
        accent: {
          DEFAULT: '#DC2626',
          dark: '#B91C1C',
          soft: '#FEF2F2',
          border: '#FCA5A5',
        },
        telemetry: {
          cyan: '#0369A1',
          blue: '#1D4ED8',
          nominal: '#15803D',
          warn: '#B45309',
          critical: '#DC2626',
          violet: '#6D28D9',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Consolas', 'monospace'],
      },
      boxShadow: {
        'glow-cyan': '0 1px 2px rgba(15, 23, 42, 0.06)',
        'glow-green': '0 1px 2px rgba(21, 128, 61, 0.14)',
        'glow-amber': '0 1px 2px rgba(180, 83, 9, 0.14)',
        'glow-red': '0 1px 3px rgba(220, 38, 38, 0.22)',
      },
    },
  },
  plugins: [],
};
