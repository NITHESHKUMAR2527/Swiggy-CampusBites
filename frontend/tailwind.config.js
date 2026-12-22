/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#FFF7ED',
          100: '#FFEDD5',
          200: '#FED7AA',
          300: '#FDBA74',
          400: '#FB923C',
          500: '#FC8019',
          600: '#EA580C',
          700: '#C2410C',
        },
        charcoal: {
          900: '#16181D',
          800: '#1F232B',
          700: '#282C3F',
          600: '#3D4152',
          500: '#535665',
          400: '#686B78',
        },
        surface: {
          warm: '#F7F5F2',
          card: '#FFFFFF',
          muted: '#F1EFEA',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px -10px rgba(28, 30, 33, 0.08)',
        card: '0 2px 14px -2px rgba(28, 30, 33, 0.06)',
        glow: '0 10px 28px -8px rgba(252, 128, 25, 0.45)',
      },
    },
  },
  plugins: [],
};
