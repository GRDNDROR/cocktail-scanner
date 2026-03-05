/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: '#0F1B2D',
        card: '#1A2B42',
        gold: '#D4A853',
        teal: '#4ECDC4',
        primary: '#F0EAD6',
        secondary: '#8899AA',
        whiskey: '#C17F3A',
        gin: '#4A90D9',
        rum: '#8B4513',
        vodka: '#E8E8E8',
        'tequila-green': '#78C43B',
        mezcal: '#9B59B6',
        vermouth: '#E74C3C',
        'bitters-orange': '#F39C12',
        liqueur: '#FF69B4',
      },
      fontFamily: {
        display: ['Playfair Display', 'serif'],
        body: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
