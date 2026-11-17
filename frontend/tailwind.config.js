/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cegonha: {
          bg: '#0f172a',        // Slate 900
          surface: '#1e293b',   // Slate 800
          card: '#1e293b',      // Card base
          'card-hover': '#2d3b4e', // Hover suave
          border: '#334155',    // Slate 700
          'border-light': '#475569', // Slate 600
          primary: '#6366f1',   // Indigo 500 (Ação principal)
          'primary-hover': '#4f46e5', // Indigo 600
          teal: '#14b8a6',      // Verde-água / Risco Baixo
          'teal-dark': '#0d9488',
          alert: '#ef4444',     // Vermelho urgente
          'alert-dark': '#b91c1c',
          'alert-bg': '#3b0d0c', // Fundo de alerta escuro
        },
      },
    },
  },
  plugins: [],
};
