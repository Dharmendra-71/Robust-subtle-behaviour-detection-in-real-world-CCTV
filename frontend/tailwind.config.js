/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        security: {
          50: '#F0FDF4',
          100: '#DCFCE7',
          500: '#10B981',
          600: '#059669',
          900: '#064E3B',
          950: '#022C22',
        },
        surface: {
          DEFAULT: '#0F172A',
          elevated: '#1E293B',
        }
      },
      boxShadow: {
        'green': '0 0 20px rgba(16, 185, 129, 0.15)',
        'green-glow': '0 0 30px rgba(16, 185, 129, 0.25)',
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
      },
      animation: {
        'pulse-green': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'alert-blink': 'alert-blink 1.5s infinite',
      },
      keyframes: {
        'alert-blink': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.5' },
        }
      }
    },
  },
  plugins: [],
}
