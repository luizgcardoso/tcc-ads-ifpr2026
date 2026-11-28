/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        gov: {
          navy: '#071d41',
          blue: '#1351b4',
          'blue-hover': '#0c326f',
          green: '#168821',
          teal: '#0d9488',
          yellow: '#d97706',
          red: '#e52207',
          bg: '#f8fafc',
          border: '#cbd5e1',
        },
      },
    },
  },
  plugins: [],
};
