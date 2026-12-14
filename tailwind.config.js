/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        khan: {
          navy: '#0b2149',
          'navy-dark': '#071530',
          'navy-light': '#12336e',
          blue: '#1865f2',
          'blue-hover': '#1453c7',
          'blue-light': '#e8f0fe',
          'blue-soft': '#d2e3fc',
          green: '#00a60e',
          'green-dark': '#00820b',
          'green-light': '#e6f7e9',
          'green-soft': '#cbf0d1',
          amber: '#e27a00',
          'amber-hover': '#c26900',
          'amber-light': '#fef7e6',
          'amber-soft': '#fed7aa',
          red: '#d92938',
          'red-light': '#fde8ea',
          purple: '#6b38fb',
          'purple-light': '#f3e8ff',
          bg: '#f8fafc',
          border: '#e2e8f0',
        }
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        'khan': '0 1px 3px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.04)',
        'khan-md': '0 4px 6px -1px rgba(0, 0, 0, 0.08), 0 2px 4px -1px rgba(0, 0, 0, 0.04)',
        'khan-lg': '0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -2px rgba(0, 0, 0, 0.03)',
      }
    },
  },
  plugins: [],
}
