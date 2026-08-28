/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          'SF Pro Display',
          'SF Pro Text',
          'PingFang SC',
          'HarmonyOS Sans SC',
          'Microsoft YaHei',
          'system-ui',
          'sans-serif',
        ],
      },
      colors: {
        accent: 'var(--accent)',
        accent2: 'var(--accent-2)',
        ink: {
          0: '#05060a',
          1: '#0a0c13',
          2: '#10131c',
          3: '#171b26',
        },
      },
      boxShadow: {
        glass: '0 24px 60px -20px rgba(0,0,0,.75), inset 0 1px 0 0 rgba(255,255,255,.07)',
        glow: '0 0 0 1px var(--accent-soft), 0 18px 60px -18px var(--accent-glow)',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.75rem',
      },
      keyframes: {
        float: {
          '0%,100%': { transform: 'translateY(0) rotate(0deg)' },
          '50%': { transform: 'translateY(-18px) rotate(3deg)' },
        },
        aurora: {
          '0%,100%': { transform: 'translate3d(0,0,0) scale(1)' },
          '33%': { transform: 'translate3d(6%,-8%,0) scale(1.12)' },
          '66%': { transform: 'translate3d(-6%,6%,0) scale(.94)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(.9)', opacity: '.7' },
          '100%': { transform: 'scale(1.6)', opacity: '0' },
        },
        drift: {
          '0%': { transform: 'translateY(0px)' },
          '100%': { transform: 'translateY(-1200px)' },
        },
      },
      animation: {
        float: 'float 9s ease-in-out infinite',
        aurora: 'aurora 22s ease-in-out infinite',
        shimmer: 'shimmer 2.4s linear infinite',
        'pulse-ring': 'pulse-ring 2.4s cubic-bezier(.24,.86,.36,1) infinite',
        drift: 'drift 26s linear infinite',
      },
    },
  },
  plugins: [],
};
