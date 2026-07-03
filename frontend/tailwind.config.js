/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        amethyst: {
          DEFAULT: '#9649CB',
          50: '#F5EBFB',
          100: '#EAD6F6',
          300: '#C596E3',
          500: '#9649CB',
          700: '#6E2F98',
          900: '#3F1A57',
        },
        periwinkle: {
          DEFAULT: '#B0BBF3',
          50: '#F4F5FE',
          100: '#E4E7FC',
          300: '#C7CFF7',
          500: '#B0BBF3',
          700: '#7E8EDC',
          900: '#4A57A3',
        },
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #9649CB 0%, #B0BBF3 100%)',
      },
    },
  },
  plugins: [],
};
