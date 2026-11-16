/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#F2F7F4',
          100: '#E1EDE6',
          200: '#C2DBCB',
          300: '#9BC3AA',
          400: '#6FA784',
          500: '#4A8C64',
          600: '#38704F',
          700: '#2A543B',
          800: '#1D3B2A',
          900: '#14291E',
          950: '#0B1711',
        },
        sage: {
          50: '#F6F8F6',
          100: '#EAF0EA',
          200: '#D7E3D7',
          300: '#BCD0BC',
          400: '#9BB59B',
          500: '#7E9C7E',
          600: '#628062',
          700: '#4D654D',
          800: '#3A4C3A',
          900: '#283428',
        },
        ivory: {
          50: '#FCFBF9',
          100: '#F9F7F2',
          200: '#F2EDE2',
          300: '#E8E0CE',
          400: '#DBD0B8',
          500: '#CABE9F',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 2px 15px -3px rgba(20, 41, 30, 0.05), 0 4px 6px -2px rgba(20, 41, 30, 0.03)',
        'glass': '0 8px 30px rgba(20, 41, 30, 0.07)',
        'elevated': '0 20px 25px -5px rgba(20, 41, 30, 0.08), 0 10px 10px -5px rgba(20, 41, 30, 0.03)',
      }
    },
  },
  plugins: [],
}
