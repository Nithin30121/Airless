/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#04070E',
        space: '#070C17',
        panel: '#0B1322',
        card: '#0F182B',
        line: '#1B2A44',
        telemetry: {
          cyan: '#22D3EE',
          blue: '#38BDF8',
          nominal: '#10B981',
          warn: '#F59E0B',
          critical: '#EF4444',
          violet: '#A78BFA',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Space Grotesk', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Consolas', 'monospace'],
      },
      boxShadow: {
        'glow-cyan': '0 0 20px -4px rgba(34, 211, 238, 0.35)',
        'glow-green': '0 0 18px -4px rgba(16, 185, 129, 0.38)',
        'glow-amber': '0 0 18px -4px rgba(245, 158, 11, 0.38)',
        'glow-red': '0 0 20px -4px rgba(239, 68, 68, 0.45)',
      },
    },
  },
  plugins: [],
};
