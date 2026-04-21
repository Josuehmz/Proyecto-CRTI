/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        campo: {
          50:  '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
          950: '#052e16',
        },
        tierra: {
          50:  '#fdfaf0',
          100: '#faefd8',
          200: '#f4d99e',
          300: '#ecbf5c',
          400: '#e4a428',
          500: '#cc8a10',
          600: '#aa6c0c',
          700: '#87510f',
          800: '#6e4013',
          900: '#5b3514',
        },
        crema: '#F8F9F2',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
