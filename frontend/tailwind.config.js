/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        lime:    { DEFAULT: '#c8f000', dark: '#a3c400' },
        charcoal:{ DEFAULT: '#0d0d0d', 800: '#1a1a1a', 700: '#242424', 600: '#2e2e2e' },
        steel:   '#3a3a3a',
      },
      fontFamily: {
        barlow: ['"Barlow Condensed"', 'sans-serif'],
        inter:  ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
