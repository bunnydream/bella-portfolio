/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        display: ['"Bebas Neue"', 'Impact', 'sans-serif'],
      },
      colors: {
        cream: '#FAF7F2',
        ink: '#1A1A1A',
        blush: '#F2C4CE',
        sage: '#9CAF88',
        sand: '#E8DED2',
        rust: '#C4623A',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'float-slow': 'float 8s ease-in-out infinite',
        'float-slower': 'float 10s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px) rotate(var(--tw-rotate))' },
          '50%': { transform: 'translateY(-12px) rotate(var(--tw-rotate))' },
        }
      }
    },
  },
  plugins: [],
}

