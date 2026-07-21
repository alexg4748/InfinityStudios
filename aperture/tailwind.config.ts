import type { Config } from 'tailwindcss';

// Instrument-panel palette. Dark ink ground, warm off-white ink, two
// horizon-coded accents: warm amber for fast/live, cool teal for slow/structural.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#0d1014', // page ground
          800: '#12161c', // panel
          700: '#1a1f27', // raised panel / borders
          600: '#272d38', // hairlines
        },
        paper: {
          DEFAULT: '#e9e4d8', // primary warm off-white text
          dim: '#a7a294', // muted labels
          faint: '#6d6a60', // footnotes
        },
        fast: {
          DEFAULT: '#f0a63d', // warm amber — live / news moving now
          dim: '#7a5220',
        },
        slow: {
          DEFAULT: '#4fcbbd', // cool teal — structural / building over weeks
          dim: '#255c56',
        },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
        grotesk: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        serif: ['"Newsreader"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
} satisfies Config;
