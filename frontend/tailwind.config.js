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
          DEFAULT: '#5835e5',
          dark: '#4526be',
          light: '#7655f8',
        },
        shyvora: {
          purple: '#6b3ce9',
          violet: '#894ff5',
          lilac: '#f4f1fd',
          sky: '#edf5ff',
          mint: '#eef9f5',
          sage: '#eef7f0',
        },
        secondary: '#f8fafc',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        script: ['"Caveat"', 'cursive'],
      }
    },
  },
  plugins: [],
}
