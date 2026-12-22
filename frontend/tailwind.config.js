/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        midnight: { DEFAULT: '#10172B', 50: '#1a2340', 900: '#0a0f1d' },
        gold: { DEFAULT: '#C9A34E', light: '#ddc27a', dark: '#a8852f', pale: '#f3e8c8' },
        burgundy: { DEFAULT: '#421C32', light: '#5a2845', dark: '#2d1222' },
        ivory: { DEFAULT: '#F5F0E6', dark: '#e8dfce' },
        teal: { DEFAULT: '#173F48', light: '#235a66', dark: '#0f2a30' },
        pearl: '#FAFAF8',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['"Source Sans 3"', 'system-ui', 'sans-serif'],
        accent: ['"Cinzel"', 'Georgia', 'serif'],
      },
      boxShadow: {
        premium: '0 20px 60px -15px rgba(16, 23, 43, 0.35)',
        gold: '0 8px 30px -10px rgba(201, 163, 78, 0.45)',
        card: '0 4px 24px -4px rgba(16, 23, 43, 0.12)',
      },
      backgroundImage: {
        'hero-radial': 'radial-gradient(ellipse at 30% 20%, rgba(201,163,78,0.18), transparent 55%), radial-gradient(ellipse at 80% 70%, rgba(23,63,72,0.35), transparent 50%)',
        'gold-shimmer': 'linear-gradient(120deg, #a8852f 0%, #ddc27a 30%, #C9A34E 50%, #f3e8c8 70%, #C9A34E 100%)',
      },
      keyframes: {
        'fade-up': { '0%': { opacity: '0', transform: 'translateY(24px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        'slow-pan': { '0%': { transform: 'scale(1) translate(0,0)' }, '100%': { transform: 'scale(1.08) translate(-2%, -1%)' } },
        'shimmer': { '0%': { backgroundPosition: '0% 50%' }, '100%': { backgroundPosition: '200% 50%' } },
      },
      animation: {
        'fade-up': 'fade-up 0.8s ease-out forwards',
        'slow-pan': 'slow-pan 18s ease-in-out infinite alternate',
        'shimmer': 'shimmer 6s linear infinite',
      },
    },
  },
  plugins: [],
}
