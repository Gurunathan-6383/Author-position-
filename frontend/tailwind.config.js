/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Dark neutral scale built around #171717
        navy: {
          DEFAULT: '#171717',
          50: '#F5F5F6',
          100: '#E9E9EB',
          200: '#D5D5D9',
          300: '#B4B4BB',
          400: '#8A8A93',
          500: '#62626B',
          600: '#45454C',
          700: '#303035',
          800: '#1F1F23',
          900: '#101012',
        },
        // Royal purple scale built around #A66BFF
        royal: {
          DEFAULT: '#A66BFF',
          50: '#F7F1FF',
          100: '#EFE3FF',
          200: '#E0CBFF',
          300: '#CBA8FF',
          400: '#B98AFF',
          500: '#A66BFF',
          600: '#8F4BEA',
          700: '#7736C9',
          800: '#622DA5',
          900: '#4E2583',
        },
        light: '#171717',
        card: '#242229',
        ink: '#D1D1D1',
        muted: '#B8B8B8',
        line: '#45404D',
        gold: '#FFF21A',
        sun: '#FFF21A',
      },
      fontFamily: {
        sans: ['Manrope', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'Cambria', 'serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(23, 23, 23, 0.04), 0 18px 40px -24px rgba(166, 107, 255, 0.32)',
        lift: '0 4px 10px rgba(23, 23, 23, 0.05), 0 30px 60px -28px rgba(166, 107, 255, 0.45)',
        ring: '0 0 0 4px rgba(166, 107, 255, 0.18)',
        sun: '0 12px 28px -14px rgba(255, 242, 26, 0.85)',
      },
      backgroundImage: {
        'navy-fade': 'linear-gradient(135deg, #171717 0%, #1E1B24 50%, #2B1E44 100%)',
        'royal-fade': 'linear-gradient(135deg, #A66BFF 0%, #7736C9 100%)',
        'sun-fade': 'linear-gradient(135deg, #FFF21A 0%, #FFD91A 100%)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.97) translateY(8px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(24px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.5s ease-out both',
        'fade-in': 'fadeIn 0.4s ease-out both',
        'scale-in': 'scaleIn 0.22s ease-out both',
        'slide-in': 'slideInRight 0.28s ease-out both',
        shimmer: 'shimmer 1.4s linear infinite',
      },
    },
  },
  plugins: [],
};
