/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#0A2540',
          dark: '#061A2A',
          light: '#0F3A5A',
        },
        accent: {
          DEFAULT: '#00C2A8',
          dark: '#009B87',
          light: '#33D1BF',
        },
        emergency: {
          DEFAULT: '#E74C3C',
          dark: '#C0392B',
          light: '#EC7063',
        },
      },
      keyframes: {
        pulse: {
          '0%, 100%': {
            opacity: '1',
            transform: 'scale(1)',
          },
          '50%': {
            opacity: '0.8',
            transform: 'scale(1.05)',
          },
        },
        'pulse-emergency': {
          '0%, 100%': {
            opacity: '1',
            boxShadow: '0 0 0 0 rgba(231, 76, 60, 0.7)',
          },
          '50%': {
            opacity: '1',
            boxShadow: '0 0 0 20px rgba(231, 76, 60, 0)',
          },
        },
      },
      animation: {
        pulse: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'pulse-emergency': 'pulse-emergency 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
}

