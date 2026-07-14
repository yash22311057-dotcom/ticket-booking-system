/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        premium: '#FFD700',
        standard: '#E5E7EB',
        booked: '#374151',
        held: '#F59E0B'
      }
    },
  },
  plugins: [],
}