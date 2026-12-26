/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FFFDF9',
          100: '#FAF8F2',
          200: '#F4EFE4',
        },
        forest: {
          700: '#047857',
          800: '#065F46',
          900: '#064E3B',
        },
        emerald: {
          50: '#ECFDF5',
          100: '#D1FAE5',
          200: '#A7F3D0',
          400: '#34D399',
          500: '#10B981',
          600: '#059669',
          700: '#047857',
          800: '#065F46',
          900: '#064E3B',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 18px -2px rgba(6, 78, 59, 0.07), 0 1px 4px rgba(15, 23, 42, 0.04)',
        'card-hover': '0 14px 28px -6px rgba(6, 78, 59, 0.14), 0 4px 12px rgba(15, 23, 42, 0.06)',
        soft: '0 2px 10px rgba(15, 23, 42, 0.05)',
      },
    },
  },
  plugins: [],
};
