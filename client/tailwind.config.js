/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        forest: '#1B4332',
        deepForest: '#0D261C',
        leaf: '#2E7D32',
        mint: '#DFF3E3',
        softMint: '#A5D6A7',
        cream: '#FAFDF7',
        beige: '#F4EFE6',
        earth: '#6D4C41',
        ink: '#21312A',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
