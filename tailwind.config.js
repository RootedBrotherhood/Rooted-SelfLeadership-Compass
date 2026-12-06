/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        sand: {
          50: '#FAF8F5',
          100: '#F5F1E8',
          200: '#EBE4D5',
          300: '#DDD2BD',
          400: '#C8B99D',
          500: '#A99677',
        },
        sage: {
          50: '#F4F7F4',
          100: '#E5EDE6',
          200: '#CBDBCF',
          300: '#A6C1AD',
          400: '#7E9F88',
          500: '#5A7D65',
          600: '#43614C',
          700: '#344B3B',
          800: '#2A3B2F',
          900: '#1F2C23',
        },
        earth: {
          50: '#FAF5F2',
          100: '#F3E8E2',
          200: '#E5D2C7',
          300: '#CEB2A1',
          400: '#B08871',
          500: '#8E644D',
          600: '#724F3D',
        },
        moss: {
          light: '#96AA8B',
          DEFAULT: '#6B8261',
          dark: '#4B5E43',
          deep: '#2E4736',
        },
        bark: {
          light: '#4A3B34',
          DEFAULT: '#2C221E',
          dark: '#1C1512',
        },
        deepSlate: '#18221B',
      },
      fontFamily: {
        serif: ['"Source Serif 4"', 'Georgia', 'serif'],
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      // Brücke gegen Fake-Bold; entfällt, wenn alle Screens umgestellt sind (Phase 13).
      fontWeight: {
        semibold: '500',
        bold: '500',
      },
    },
  },
  plugins: [],
}
